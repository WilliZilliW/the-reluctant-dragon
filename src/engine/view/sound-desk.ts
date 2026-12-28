import type { Settings } from '../core/settings';
import { type Music, MusicDesk, unplayable } from './music';

type Bus = 'ambience' | 'effects' | 'music' | 'speech';

export interface SoundFile {
  /** The same sound in different formats. The first one the browser can play is used. */
  urls: string[];
  /** Which volume it follows. Music comes from the net while it plays, and is asked for with `music` of the game. */
  bus?: Bus;
  gain?: number;
  /** Seconds from one place where this music may go over into another to the next, a bar or a phrase. At once without. */
  bar?: number;
  /** What it sounds like. Shown to players who want that, every time that it begins. */
  words?: string;
}

/** Somebody is speaking. */
export interface Voice {
  /** How long it takes. */
  ms: number;
  /** How loud it is right now, 0 to 1, for the mouth. */
  level: () => number;
  stop: () => void;
}

export interface PlayOptions {
  gain?: number;
  /** -1 is left, 1 is right. */
  pan?: number;
  rate?: number;
  /** Seconds from now. */
  delay?: number;
}

interface Loop {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

/** Voices that are kept, so that saying something again needs no net. */
const VOICES = 40;
/** Milliseconds that a line waits for its voice. */
const PATIENCE = 1200;
/** Milliseconds that the game waits for the browser to allow sound. It may want another click for that. */
const ALLOWED = 300;

/** Loads and plays sounds. The game works without any of them. */
export class SoundDesk {
  private context?: AudioContext;
  private buses?: Record<Bus | 'master' | 'under', GainNode> & { soften: BiquadFilterNode };
  private music?: MusicDesk;
  private wantedMusic?: Music;
  /** Voices by their files. Only the last ones are kept. */
  private readonly voices = new Map<string, Promise<AudioBuffer | undefined>>();
  private readonly buffers = new Map<string, AudioBuffer>();
  private readonly loops = new Map<string, Loop>();
  private wantedLoops: Partial<Record<string, number>> = {};
  /** Whether a sound is left out now, because the player has skipped what it belongs to. */
  passedOver?: () => boolean;

  constructor(
    private readonly files: Record<string, SoundFile>,
    private settings: Settings,
    /** How loud music and the background stay while somebody speaks. */
    private readonly under = 0.45,
    /** Tells in words what is heard. */
    private readonly describe: (words: string) => void = () => {},
  ) {
    // A button of a gamepad may not be enough for the browser. Then the next click or key is.
    for (const type of ['pointerup', 'keydown'])
      window.addEventListener(type, () => {
        if (this.context?.state !== 'suspended' || document.hidden) return;
        this.music?.unlock();
        void this.context.resume();
      });
    // Nobody wants to hear a game that is not in sight.
    document.addEventListener('visibilitychange', () => {
      if (!this.context) return;
      if (document.hidden) {
        this.music?.pause();
        this.context.suspend();
      } else {
        this.context.resume();
        this.music?.resume();
      }
    });
  }

  /** Browsers allow sound only after a click or a key, so call this from one. */
  async unlock(): Promise<void> {
    if (!this.context) {
      const context = new AudioContext();
      const limiter = new DynamicsCompressorNode(context, { threshold: -8, ratio: 12, attack: 0.002 });
      const soften = new BiquadFilterNode(context, { type: 'lowpass', frequency: 20_000 });
      const master = new GainNode(context);
      const ambience = new GainNode(context);
      const effects = new GainNode(context);
      const music = new GainNode(context);
      const speech = new GainNode(context);
      const under = new GainNode(context);
      ambience.connect(under);
      music.connect(under).connect(master);
      speech.connect(master);
      effects.connect(soften).connect(master);
      master.connect(limiter).connect(context.destination);
      this.context = context;
      // What was wished for while nothing could be heard.
      context.addEventListener('statechange', () => {
        if (context.state === 'running') this.setMusic(this.wantedMusic);
      });
      this.buses = { master, ambience, effects, music, speech, under, soften };
      if (Object.values(this.files).some(({ bus }) => bus === 'music'))
        this.music = new MusicDesk(context, music, (name) => this.files[name]);
      this.apply(this.settings);
    }
    this.music?.unlock();
    await Promise.race([this.context.resume(), new Promise((late) => window.setTimeout(late, ALLOWED))]);
    this.setMusic(this.wantedMusic);
  }

  async load(progress?: (done: number, all: number) => void): Promise<void> {
    const names = Object.keys(this.files).filter((name) => this.files[name]?.bus !== 'music');
    let done = 0;
    await Promise.all(
      names.map(async (name) => {
        await this.loadOne(name).catch((error) => console.warn(`Sound not loaded: ${name}`, error));
        progress?.(++done, names.length);
      }),
    );
    this.setLoops(this.wantedLoops);
  }

  apply(settings: Settings): void {
    this.settings = settings;
    if (!this.buses || !this.context) return;
    const now = this.context.currentTime;
    this.buses.master.gain.setTargetAtTime(settings.volume, now, 0.05);
    this.buses.ambience.gain.setTargetAtTime(settings.ambience, now, 0.05);
    this.buses.effects.gain.setTargetAtTime(settings.effects * (settings.soft ? 0.7 : 1), now, 0.05);
    this.buses.music.gain.setTargetAtTime(settings.music, now, 0.05);
    this.buses.speech.gain.setTargetAtTime(settings.speech, now, 0.05);
    this.buses.soften.frequency.setTargetAtTime(settings.soft ? 2600 : 20_000, now, 0.05);
  }

  /** Length in seconds, 0 if the sound is not there. */
  play(name: string, options: PlayOptions = {}): number {
    if (this.passedOver?.()) return 0;
    const { words } = this.files[name] ?? {};
    if (words) this.describe(words);
    const buffer = this.buffers.get(name);
    if (!buffer || !this.context || !this.buses) return 0;
    const { gain = 1, pan = 0, rate = 1, delay = 0 } = options;
    const file = this.files[name];
    const source = new AudioBufferSourceNode(this.context, { buffer, playbackRate: rate });
    source
      .connect(new GainNode(this.context, { gain: gain * (file?.gain ?? 1) }))
      .connect(new StereoPannerNode(this.context, { pan }))
      .connect(this.buses[file?.bus ?? 'effects']);
    source.start(this.context.currentTime + delay);
    return delay + buffer.duration / rate;
  }

  /** The music that should be heard, or none. The same one goes on. */
  setMusic(music: Music | undefined): void {
    this.wantedMusic = music;
    if (!this.music || this.context?.state === 'suspended') return;
    const words = music && music.name !== this.music.playing && this.files[music.name]?.words;
    if (words) this.describe(words);
    this.music.play(music);
  }

  /** Gets a voice before it is needed. */
  prepare(urls: string[]): Promise<AudioBuffer | undefined> {
    const key = urls.join(' ');
    const known = this.voices.get(key);
    if (known) return known;
    const coming = this.fetched(urls).catch((error) => {
      console.warn('The voice could not be loaded', error);
      return undefined;
    });
    this.voices.set(key, coming);
    for (const old of this.voices.keys()) {
      if (this.voices.size <= VOICES) break;
      this.voices.delete(old);
    }
    return coming;
  }

  /** Somebody says something, and the music goes lower meanwhile. Nothing if there is no sound now. */
  async speak(urls: string[]): Promise<Voice | undefined> {
    if (!this.context || !this.buses || this.context.state !== 'running') return undefined;
    // Text without a voice is better than waiting for one.
    const buffer = await Promise.race([
      this.prepare(urls),
      new Promise<undefined>((late) => window.setTimeout(late, PATIENCE)),
    ]);
    if (!buffer) return undefined;
    const { context } = this;
    const source = new AudioBufferSourceNode(context, { buffer });
    const listener = new AnalyserNode(context, { fftSize: 512 });
    source.connect(listener).connect(this.buses.speech);
    this.lower(this.under);
    source.start();
    const wave = new Float32Array(listener.fftSize);
    let over = false;
    const stop = () => {
      if (over) return;
      over = true;
      source.stop();
      this.lower(1);
    };
    source.addEventListener('ended', stop);
    return {
      ms: buffer.duration * 1000,
      level: () => {
        if (over) return 0;
        listener.getFloatTimeDomainData(wave);
        return Math.min(Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length) * 4, 1);
      },
      stop,
    };
  }

  private lower(to: number): void {
    if (this.context)
      this.buses?.under.gain.setTargetAtTime(to, this.context.currentTime, to < 1 ? 0.08 : 0.35);
  }

  /** Makes all background sounds quieter for a while. 0 is silence, 1 is normal. */
  hush(level: number, seconds: number): void {
    if (!this.context || !this.buses) return;
    const { ambience } = this.buses;
    ambience.gain.setTargetAtTime(this.settings.ambience * level, this.context.currentTime, seconds / 3);
  }

  /** Says which loops should be heard and how loud. All others fade out. */
  setLoops(wanted: Partial<Record<string, number>>, seconds = 1.2): void {
    this.wantedLoops = wanted;
    if (!this.context || !this.buses) return;
    const now = this.context.currentTime;
    for (const [name, loop] of this.loops) {
      if (wanted[name]) continue;
      loop.gain.gain.cancelScheduledValues(now);
      loop.gain.gain.setTargetAtTime(0, now, seconds / 3);
      loop.source.stop(now + seconds * 2);
      this.loops.delete(name);
    }
    for (const [name, level = 0] of Object.entries(wanted)) {
      const buffer = this.buffers.get(name);
      if (!buffer || level <= 0) continue;
      let loop = this.loops.get(name);
      if (!loop) {
        const { words } = this.files[name] ?? {};
        if (words) this.describe(words);
        const source = new AudioBufferSourceNode(this.context, { buffer, loop: true });
        const gain = new GainNode(this.context, { gain: 0 });
        source.connect(gain).connect(this.buses[this.files[name]?.bus ?? 'ambience']);
        source.start(now, Math.random() * buffer.duration);
        loop = { source, gain };
        this.loops.set(name, loop);
      }
      loop.gain.gain.cancelScheduledValues(now);
      loop.gain.gain.setTargetAtTime(level * (this.files[name]?.gain ?? 1), now, seconds / 3);
    }
  }

  private async loadOne(name: string): Promise<void> {
    this.buffers.set(name, await this.fetched(this.files[name]?.urls ?? []));
  }

  /** The first of the files that the browser can play. */
  private async fetched(urls: string[]): Promise<AudioBuffer> {
    const probe = new Audio();
    let failure: unknown;
    for (const url of urls) {
      if (unplayable(url, probe)) continue;
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${response.status} ${url}`);
        const context = this.context ?? new OfflineAudioContext(1, 1, 48_000);
        return await context.decodeAudioData(await response.arrayBuffer());
      } catch (error) {
        failure = error;
      }
    }
    throw failure ?? new Error('No files');
  }
}
