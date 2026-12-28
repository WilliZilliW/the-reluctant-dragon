/**
 * Music out of notes that are written as text. A tune is a few voices, each with an instrument, and the same tune can be
 * played on others: so a place has its own sound and the story one melody.
 *
 *     { beat: 96, voices: { melody: { on: 'flute', notes: 'g4 a4 b4/2 | d5 b4 g4/2' }, low: { on: 'plucked bass', notes: 'g2/2 d2/2 | g2/4' } } }
 *
 * A note is its name and its height, `c4` in the middle, `f#3`, `bb4`. `/2` is two beats long, `/0.5` half a one, `/1.5` one
 * and a half. Without it, it is as long as the one before. `c4+e4+g4` sounds together, `-` is a rest, `|` is only for the
 * eye, though a bar with a wrong number of beats is told. `!` after a note makes it louder, `?` softer.
 */
import {
  band,
  type Chance,
  chance,
  drift,
  faded,
  inRoom,
  layered,
  long,
  louder,
  noise,
  put,
  RATE,
  type Room,
  ringing,
  type Stereo,
  shaped,
  silence,
  swell,
  type Wave,
} from './synth';

const { PI, sin, exp, min, max } = Math;
const TURN = 2 * PI;

const STEPS: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

/** The height of a note in hertz: `a4` is 440. */
export function hertz(name: string): number {
  const [, letter = '', sign = '', octave = ''] = /^([a-g])(#|b)?(-?\d)$/.exec(name) ?? [];
  const step = STEPS[letter];
  if (step === undefined) throw new Error(`"${name}" is not a note. Notes look like c4, f#3 or bb4`);
  return (
    440 * 2 ** ((step + (sign === '#' ? 1 : sign === 'b' ? -1 : 0) - 9 + (Number(octave) - 4) * 12) / 12)
  );
}

export interface Note {
  /** Which beat it begins on. */
  at: number;
  beats: number;
  /** What sounds together. */
  hz: number[];
  gain: number;
}

export interface Read {
  notes: Note[];
  beats: number;
  /** How many beats every written bar has. */
  bars: number[];
}

export function readNotes(text: string): Read {
  const notes: Note[] = [];
  const bars: number[] = [];
  let [at, beats, bar] = [0, 1, 0];
  for (const word of text.trim().split(/\s+/)) {
    if (word === '|') {
      bars.push(at - bar);
      bar = at;
      continue;
    }
    const [, what = '', , length, force] = /^([^/!?]+)(\/([\d.]+))?([!?])?$/.exec(word) ?? [];
    if (!what) throw new Error(`"${word}" can not be read as a note`);
    if (length) beats = Number(length);
    if (!(beats > 0)) throw new Error(`"${word}" has no length`);
    if (what !== '-')
      notes.push({
        at,
        beats,
        hz: what.split('+').map(hertz),
        gain: force === '!' ? 1.35 : force === '?' ? 0.65 : 1,
      });
    at += beats;
  }
  if (at > bar) bars.push(at - bar);
  return { notes, beats: at, bars };
}

/** What a struck or plucked string does: every overtone dies on its own, the high ones first. */
const string = (hz: number, seconds: number, tones: number, dark: number, life: number, bend = 0): Wave => {
  const out = silence(seconds);
  for (let n = 1; n <= tones; n++) {
    // A stiff string is a little too high in its overtones. That is what makes a piano a piano.
    const f = hz * n * Math.sqrt(1 + bend * n * n);
    if (f > 16_000) break;
    const [gain, time] = [1 / n ** dark, life / (1 + n * 0.55) / (hz / 220) ** 0.45];
    const turn = (TURN * f) / RATE;
    for (let i = 0; i < out.length; i++)
      out[i] = (out[i] as number) + gain * sin(turn * i) * exp(-i / RATE / time);
  }
  return out;
};

/** What is blown or bowed goes on as long as the note, and shakes a little once it stands. */
const held = (
  hz: number,
  seconds: number,
  by: Chance,
  {
    tones,
    start = 0.05,
    end = 0.09,
    shake = 0.004,
    pace = 5.2,
    air = 0,
  }: { tones: number[]; start?: number; end?: number; shake?: number; pace?: number; air?: number },
): Wave => {
  const slow = drift(3, by);
  const breath = air ? band(noise(seconds + end, by), hz * 0.9, hz * 4) : undefined;
  let phase = by() * TURN;
  return faded(
    shaped(seconds + end, (t) => {
      const wide = min(t / 0.5, 1);
      phase += (TURN * hz * (1 + shake * wide * sin(TURN * pace * t) + 0.0012 * slow(t))) / RATE;
      let x = 0;
      for (let n = 0; n < tones.length; n++)
        if (hz * (n + 1) < 16_000) x += (tones[n] as number) * sin(phase * (n + 1));
      const i = Math.round(t * RATE);
      return (x * (0.92 + 0.08 * slow(t + 9)) +
        air * (breath?.[i] ?? 0) * (0.5 + 2 * exp(-t / 0.04))) as number;
    }),
    start,
    end,
  );
};

/** An instrument takes the height, how long the note is held, and gives what is heard, with whatever rings on. */
export type Instrument = (hz: number, seconds: number, by: Chance) => Wave;

const cut = (wave: Wave, seconds: number, after: number): Wave =>
  faded(wave.slice(0, long(seconds + after)), 0.001, after);

export const INSTRUMENTS = {
  piano: (hz, seconds) => cut(string(hz, seconds + 0.4, 12, 1.25, 1.5, 0.0004), seconds, 0.3),
  /** A piano that nobody has tuned: two strings that do not agree. */
  'old piano': (hz, seconds) => {
    const [one, two] = [
      string(hz, seconds + 0.4, 10, 1.05, 1.1, 0.0007),
      string(hz * 1.0055, seconds + 0.4, 10, 1.05, 1.1, 0.0007),
    ];
    return cut(
      one.map((x, i) => (x + (two[i] as number)) * 0.6),
      seconds,
      0.25,
    );
  },
  harpsichord: (hz, seconds) => louder(cut(string(hz, seconds + 0.3, 22, 0.55, 1.1), seconds, 0.12), 0.5),
  guitar: (hz, seconds) => cut(string(hz, seconds + 0.8, 14, 1.05, 1), seconds, 0.6),
  harp: (hz, seconds) => faded(string(hz, seconds + 1.6, 9, 1.5, 1.4), 0.002, 0.8),
  'plucked bass': (hz, seconds) => louder(cut(string(hz, seconds + 0.3, 8, 1.3, 0.55), seconds, 0.15), 1.2),
  /** Short and dry, as strings that are plucked with a finger in an orchestra. */
  pizzicato: (hz) => faded(string(hz, 0.7, 9, 1.25, 0.24), 0.002, 0.2),
  flute: (hz, seconds, by) =>
    held(hz, seconds, by, { tones: [1, 0.32, 0.12, 0.04], start: 0.06, shake: 0.005, air: 0.09 }),
  clarinet: (hz, seconds, by) =>
    held(hz, seconds, by, {
      tones: [1, 0.05, 0.62, 0.05, 0.36, 0.06, 0.2, 0.05, 0.1],
      shake: 0.0015,
      air: 0.02,
    }),
  oboe: (hz, seconds, by) =>
    louder(
      held(hz, seconds, by, {
        tones: [0.5, 0.9, 1, 0.7, 0.42, 0.3, 0.2, 0.14, 0.1],
        start: 0.04,
        shake: 0.004,
      }),
      0.6,
    ),
  bassoon: (hz, seconds, by) =>
    louder(
      held(hz, seconds, by, {
        tones: [0.55, 0.9, 1, 0.75, 0.5, 0.3, 0.22, 0.2, 0.14, 0.1],
        start: 0.035,
        end: 0.06,
        shake: 0.002,
      }),
      0.7,
    ),
  /** Brass from far away: the overtones come after the tone itself. */
  horn: (hz, seconds, by) => {
    const [soft, bright] = [
      held(hz, seconds, by, { tones: [1, 0.5, 0.25, 0.1], start: 0.09, shake: 0.001 }),
      held(hz, seconds, by, { tones: [0, 0.4, 0.5, 0.45, 0.35, 0.25, 0.18, 0.1], start: 0.2, shake: 0.001 }),
    ];
    return soft.map((x, i) => x + 0.45 * (bright[i] as number));
  },
  /** Several who bow together and never quite agree. */
  strings: (hz, seconds, by) => {
    const all = [0.9965, 1, 1.0038, 1.0012].map((off) =>
      held(hz * off, seconds, by, {
        tones: Array.from({ length: 14 }, (_, n) => 1 / (n + 1) ** 1.15),
        start: 0.14,
        end: 0.25,
        shake: 0.0035,
        pace: by.between(4.8, 5.8),
      }),
    );
    return (all[0] as Wave).map(
      (x, i) => (x + (all[1]?.[i] ?? 0) + (all[2]?.[i] ?? 0) + (all[3]?.[i] ?? 0)) * 0.3,
    );
  },
  fiddle: (hz, seconds, by) =>
    louder(
      held(hz, seconds, by, {
        tones: Array.from({ length: 16 }, (_, n) => (n % 3 === 1 ? 0.7 : 1) / (n + 1) ** 0.95),
        start: 0.05,
        shake: 0.006,
        air: 0.03,
      }),
      0.5,
    ),
  organ: (hz, seconds, by) =>
    louder(
      held(hz, seconds, by, {
        tones: [1, 0.7, 0.3, 0.45, 0, 0.15, 0, 0.22],
        start: 0.03,
        end: 0.12,
        shake: 0,
      }),
      0.6,
    ),
  accordion: (hz, seconds, by) => {
    const reed = [1, 0.8, 0.62, 0.5, 0.36, 0.28, 0.2, 0.15, 0.1];
    const [one, two] = [1, 1.007].map((off) =>
      held(hz * off, seconds, by, { tones: reed, start: 0.05, shake: 0 }),
    ) as [Wave, Wave];
    return one.map((x, i) => (x + (two[i] as number)) * 0.32);
  },
  'music box': (hz) =>
    faded(
      ringing(
        Float64Array.from({ length: long(1.8) }, (_, i) => (i === 0 ? 1 : 0)),
        [hz * 2, hz * 5.4, hz * 11.1],
        [0.5, 0.12, 0.05],
        [1, 0.3, 0.12],
      ),
      0.001,
      0.4,
    ),
  bells: (hz) =>
    faded(
      ringing(
        Float64Array.from({ length: long(3) }, (_, i) => (i === 0 ? 1 : 0)),
        [1, 2, 2.76, 5.4].map((n) => n * hz),
        [1, 0.6, 0.35, 0.12],
        [1, 0.4, 0.45, 0.2],
      ),
      0.001,
      0.6,
    ),
  /** A wooden bar that is struck. */
  marimba: (hz) =>
    faded(
      ringing(
        Float64Array.from({ length: long(0.9) }, (_, i) => (i === 0 ? 1 : 0)),
        [hz, hz * 3.93, hz * 9.2],
        [0.26 / (hz / 260) ** 0.5, 0.07, 0.03],
        [1, 0.3, 0.12],
      ),
      0.001,
      0.2,
    ),
  /** A drum. The height of the note is that of the skin: c2 is large, c4 small. */
  drum: (hz, _, by) => {
    let phase = 0;
    const hiss = band(noise(0.6, by), hz * 2, hz * 14);
    return shaped(0.6, (t) => {
      phase += (TURN * hz * (1 + 0.6 * exp(-t * 45))) / RATE;
      return (
        sin(phase) * exp(-t / (12 / hz + 0.05)) + (hiss[Math.round(t * RATE)] ?? 0) * 0.35 * exp(-t / 0.02)
      );
    });
  },
  /** Something that is shaken: only the length of a breath, whatever the note. */
  shaker: (_, __, by) => swell(band(noise(0.12, by), 4500, 12_000), (__, part) => sin(PI * part) ** 2 * 0.5),
} satisfies Record<string, Instrument>;

export type InstrumentName = keyof typeof INSTRUMENTS;

export interface Part {
  on: InstrumentName | Instrument;
  notes: string;
  gain?: number;
  /** From the left (-1) to the right (1). */
  pan?: number;
  /** How much of its length a note is held: 0.5 is short and light, 1 is bound to the next. */
  hold?: number;
}

export interface Tune {
  /** Beats a minute. */
  beat: number;
  /** Beats in a bar. Every bar that is written is checked against it. The first may be shorter. */
  bar?: number;
  voices: Record<string, Part>;
  room?: Room;
  /** How much late and early the players are, in seconds. 0 is a machine. */
  human?: number;
  /** Swings: the second half of a beat comes later. 0 is even, 0.33 is a dance. */
  swing?: number;
  /** It ends, and does not go round. */
  once?: boolean;
  seed?: number;
}

/** What is wrong with a tune as it is written, in words. */
export function tuneProblems(tune: Tune): string[] {
  const problems: string[] = [];
  const lengths = new Map<string, number>();
  for (const [name, { notes }] of Object.entries(tune.voices)) {
    let read: Read;
    try {
      read = readNotes(notes);
    } catch (e) {
      problems.push(`${name}: ${(e as Error).message}`);
      continue;
    }
    lengths.set(name, read.beats);
    if (tune.bar)
      read.bars.forEach((beats, i) => {
        if (Math.abs(beats - (tune.bar as number)) > 0.01 && !(i === 0 && beats < (tune.bar as number)))
          problems.push(`${name}: bar ${i + 1} has ${beats} beats and not ${tune.bar}`);
      });
  }
  const longest = max(0, ...lengths.values());
  // A short voice goes round under the others, but only if it comes out even.
  for (const [name, beats] of lengths)
    if (Math.abs(longest / beats - Math.round(longest / beats)) > 0.01)
      problems.push(`${name} is ${beats} beats long, and the longest voice ${longest}`);
  return problems;
}

/** Seconds from one bar to the next, for `bar` of the sound file: music goes over into other music only there. */
export const barOf = ({ beat, bar = 4 }: Tune): number => (bar * 60) / beat;

export const secondsOf = (tune: Tune): number =>
  (max(...Object.values(tune.voices).map(({ notes }) => readNotes(notes).beats)) * 60) / tune.beat;

/** Plays a tune. One that goes round has what rings on at the end laid over its beginning. */
export function played(tune: Tune): Stereo {
  const {
    beat,
    voices,
    human = 0.008,
    swing = 0,
    once = false,
    seed = 1,
    room = { length: 1.1, wet: 0.16 },
  } = tune;
  const second = 60 / beat;
  const whole = secondsOf(tune);
  const tail = 3;
  const parts = Object.values(voices).map(({ on, notes, gain = 1, pan = 0, hold = 0.92 }, n) => {
    const by = chance(seed * 101 + n);
    const play: Instrument = typeof on === 'function' ? on : INSTRUMENTS[on];
    const out = silence(whole + tail);
    const { notes: all, beats } = readNotes(notes);
    for (let round = 0; round * beats * second < whole - 0.01; round++)
      for (const note of all) {
        const late = note.at % 1 >= 0.49 && note.at % 1 <= 0.51 ? swing / 2 : 0;
        const at = (note.at + late + round * beats) * second + by() * human;
        for (const hz of note.hz)
          put(
            out,
            play(hz, max(0.05, note.beats * second * hold), by),
            at,
            note.gain * gain * by.between(0.93, 1) * 0.4,
          );
      }
    return inRoom(out, by, { ...room, pan });
  });
  const all = layered(...parts);
  if (once) return all.map((wave) => faded(wave.slice(0, long(whole + tail)), 0.001, 1)) as Stereo;
  const n = long(whole);
  return all.map((wave) => {
    const out = wave.slice(0, n);
    for (let i = n; i < wave.length; i++) out[i % n] = (out[i % n] as number) + (wave[i] as number);
    return out;
  }) as Stereo;
}
