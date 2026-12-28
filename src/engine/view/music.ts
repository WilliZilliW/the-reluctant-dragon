/** What is played, and how. */
export interface Music {
  /** The name of one of the `sounds` with the bus `music`. */
  name: string;
  gain?: number;
  /** Seconds in which it comes, while what was there before goes. */
  seconds?: number;
  /** Goes on from where it was the last time instead of beginning anew. */
  goesOn?: boolean;
  /** Goes on from where the one before it is, for the same tune on other instruments. Both have to be as long. */
  along?: boolean;
  /** Plays only once, and then there is silence. */
  once?: boolean;
}

interface Deck {
  element: HTMLAudioElement;
  gain: GainNode;
  now?: string;
}

/** Seconds until the next place in a tune where it may go over into another. So `near` to it is near enough. */
export function untilBar(at: number, bar: number | undefined, near = 0.05): number {
  if (bar === undefined || bar <= 0) return 0;
  const left = bar - (at % bar);
  // Just missed, or just there: both sound right.
  return left < near || bar - left < near ? 0 : left;
}

/** A tenth of a second of silence. Safari lets a page play what has once been played in a click. */
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const KINDS: Record<string, string> = {
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  ogg: 'audio/ogg',
  opus: 'audio/ogg; codecs=opus',
  webm: 'audio/webm',
  wav: 'audio/wav',
  flac: 'audio/flac',
};

/** Whether the browser says that it can not play a file. Without an ending nobody knows, so it is tried. */
export function unplayable(url: string, probe: Pick<HTMLAudioElement, 'canPlayType'>): boolean {
  const kind = KINDS[url.split(/[?#]/)[0]?.split('.').pop()?.toLowerCase() ?? ''];
  return kind !== undefined && probe.canPlayType(kind) === '';
}

/**
 * Music comes from the net while it plays, because a few minutes of it would take far more memory than a
 * picture does. There are two of everything, so that one piece can go while the next one comes.
 */
export class MusicDesk {
  private readonly decks: Deck[];
  private at = 0;
  private wanted?: Music;
  /** What is on the way out only from the next bar on is still this. */
  private heard?: Music;
  private waits?: number;
  private readonly places = new Map<string, number>();

  constructor(
    private readonly context: AudioContext,
    out: AudioNode,
    private readonly files: (name: string) => { urls: string[]; gain?: number; bar?: number } | undefined,
  ) {
    this.decks = [0, 1].map(() => {
      const element = new Audio();
      element.preload = 'auto';
      const gain = new GainNode(context, { gain: 0 });
      new MediaElementAudioSourceNode(context, { mediaElement: element }).connect(gain).connect(out);
      return { element, gain };
    });
  }

  /** Has to be called from a click. */
  unlock(): void {
    for (const { element, now } of this.decks) {
      if (now !== undefined) continue;
      element.src = SILENCE;
      element.play().catch(() => {});
    }
  }

  get playing(): string | undefined {
    return this.wanted?.name;
  }

  play(music: Music | undefined): void {
    this.wanted = music;
    window.clearTimeout(this.waits);
    if (music?.name === this.heard?.name) this.change();
    else this.changeAtBar();
  }

  /**
   * A busy computer is late, or the tune itself has stood still for a moment. So where it is gets looked at again when the
   * time is up, but not for ever: a change beside the bar is better than none.
   */
  private changeAtBar(tries = 3, near?: number): void {
    const { element } = this.decks[this.at] as Deck;
    const bar = this.heard && this.files(this.heard.name)?.bar;
    const left = element.paused || tries === 0 ? 0 : untilBar(element.currentTime, bar, near);
    if (left > 0) this.waits = window.setTimeout(() => this.changeAtBar(tries - 1, 0.12), left * 1000);
    else this.change();
  }

  /** What is wanted takes the place of what is heard. */
  private change(): void {
    const [music, before] = [this.wanted, this.heard];
    this.heard = music;
    const { seconds = 2 } = music ?? before ?? {};
    const old = this.decks[this.at] as Deck;
    if (music && music.name === before?.name) {
      // The same goes on, only as loud as it is wanted now.
      this.fade(old, this.level(music), seconds);
      return;
    }
    if (before) this.leave(old, before.name, seconds);
    if (!music) return;
    const file = this.files(music.name);
    if (!file) {
      console.warn(`No such music: ${music.name}`);
      return;
    }
    this.at = 1 - this.at;
    const deck = this.decks[this.at] as Deck;
    deck.now = music.name;
    deck.element.loop = !music.once;
    // The next one begins from nothing, also if this one was still on its way out.
    deck.gain.gain.cancelScheduledValues(this.context.currentTime);
    deck.gain.gain.setValueAtTime(0, this.context.currentTime);
    this.begin(
      deck,
      music,
      file.urls.filter((url) => !unplayable(url, deck.element)),
      before ? seconds : 0.4,
      music.along && before ? old.element : undefined,
    );
  }

  /** Nobody is looking at the page. */
  pause(): void {
    window.clearTimeout(this.waits);
    for (const { element } of this.decks) element.pause();
  }

  resume(): void {
    if (this.wanted?.name !== this.heard?.name) {
      this.change();
      return;
    }
    const { wanted } = this;
    const deck = this.decks[this.at] as Deck;
    if (!wanted || deck.now !== wanted.name || deck.element.ended) return;
    // It may have been stopped before it was heard at all.
    deck.element.play().then(
      () => this.wanted === wanted && this.fade(deck, this.level(wanted), 0.4),
      () => {},
    );
  }

  private level({ name, gain = 1 }: Music): number {
    return gain * (this.files(name)?.gain ?? 1);
  }

  /** `beside` is what plays the same tune now, on other instruments. */
  private begin(
    deck: Deck,
    music: Music,
    [url, ...others]: string[],
    seconds: number,
    beside?: HTMLAudioElement,
  ): void {
    if (url === undefined) {
      console.warn(`The music can not be played: ${music.name}`);
      return;
    }
    const { element } = deck;
    const still = () => deck.now === music.name && this.wanted?.name === music.name;
    element.src = url;
    // The one beside it may have faded away before the new one has come. The tune goes on all the same.
    const [begun, place] = [performance.now(), beside?.currentTime ?? 0];
    const right =
      beside && (() => (beside.paused ? place + (performance.now() - begun) / 1000 : beside.currentTime));
    const from = () => right?.() ?? (music.goesOn ? this.places.get(music.name) : undefined) ?? 0;
    if (from() > 0)
      element.addEventListener(
        'loadedmetadata',
        () => {
          // The next piece in the same place begins at its own beginning.
          if (still()) element.currentTime = from() % element.duration;
        },
        { once: true },
      );
    element
      .play()
      .then(() => {
        if (!still()) return;
        if (right) this.catchUp(element, right, still);
        this.fade(deck, this.level(music), seconds);
      })
      .catch((error: DOMException) => {
        // Another piece has come in between, or the page is hidden.
        if (!still() || error.name === 'AbortError') return;
        this.begin(deck, music, others, seconds, beside);
      });
  }

  /**
   * A slow computer needs a moment to begin, and is late by as much. While the new instruments can hardly be heard they take
   * the right place, and `ahead` makes up for the time that going there takes. `right` tells where that is now.
   */
  private catchUp(
    element: HTMLAudioElement,
    right: () => number,
    still: () => boolean,
    ahead = 0,
    tries = 3,
  ): void {
    const { duration } = element;
    const apart = right() - element.currentTime;
    // One of them may have begun its next round.
    const late = apart - Math.round(apart / duration) * duration;
    if (!still() || tries === 0 || Math.abs(late) < 0.05) return;
    const more = tries === 3 ? 0 : ahead + late;
    element.addEventListener('seeked', () => this.catchUp(element, right, still, more, tries - 1), {
      once: true,
    });
    element.currentTime = (right() + more + duration) % duration;
  }

  private leave(deck: Deck, name: string, seconds: number): void {
    const { element } = deck;
    this.places.set(name, element.currentTime);
    deck.now = undefined;
    this.fade(deck, 0, seconds);
    window.setTimeout(() => deck.now === undefined && element.pause(), seconds * 1000 + 100);
  }

  private fade({ gain }: Deck, to: number, seconds: number): void {
    const now = this.context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(to, now + Math.max(seconds, 0.02));
  }
}
