/**
 * Sounds out of nothing but arithmetic: no recordings, no licences. Everything here takes and gives waves, numbers from
 * about -1 to 1, 48 000 of them for a second. What it is that is heard is decided by what is struck, blown or rubbed, and
 * by the body that rings with it. Ready sounds made of these are in `sounds.ts`, and music in `tune.ts`.
 */
export const RATE = 48_000;
/** One channel. */
export type Wave = Float64Array;
/** What is heard on the left and on the right. */
export type Stereo = [left: Wave, right: Wave];

const { PI, sin, cos, exp, sqrt, abs, max, min, floor, ceil, round, tanh } = Math;
const TURN = 2 * PI;

/** Numbers by chance that are the same every time: a sound must not change because it was made again. */
export interface Chance {
  /** From 0 to 1. */
  (): number;
  between: (low: number, high: number) => number;
  /** Around 0, mostly between -1 and 1. */
  bell: () => number;
}

export function chance(seed = 1): Chance {
  let state = seed >>> 0 || 1;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Object.assign(next, {
    between: (low: number, high: number) => low + (high - low) * next(),
    bell: () => sqrt(-2 * Math.log(1 - next())) * cos(TURN * next()),
  });
}

export const long = (seconds: number): number => max(1, round(seconds * RATE));

/** A wave by its formula. `t` is in seconds and `part` goes from 0 to 1. */
export function shaped(seconds: number, of: (t: number, part: number) => number): Wave {
  const n = long(seconds);
  return Float64Array.from({ length: n }, (_, i) => of(i / RATE, i / n));
}

export const noise = (seconds: number, by: Chance): Wave =>
  Float64Array.from({ length: long(seconds) }, by.bell);

/** A tone whose height may change on the way. `overtones` are how loud the first, the second and so on are. */
export function tone(
  seconds: number,
  hz: number | ((t: number, part: number) => number),
  overtones: number[] = [1],
): Wave {
  let phase = 0;
  return shaped(seconds, (t, part) => {
    const now = typeof hz === 'number' ? hz : hz(t, part);
    phase += (TURN * now) / RATE;
    return overtones.reduce(
      (sum, gain, i) => (now * (i + 1) < 20_000 ? sum + gain * sin(phase * (i + 1)) : sum),
      0,
    );
  });
}

/** Louder and softer. The formula gives the gain. */
export const swell = (wave: Wave, by: (t: number, part: number) => number): Wave =>
  wave.map((x, i) => x * by(i / RATE, i / wave.length));

export const louder = (wave: Wave, by: number): Wave => wave.map((x) => x * by);

/** Dies away. `time` is how long it takes to about a third. */
export const dying = (wave: Wave, time: number): Wave => swell(wave, (t) => exp(-t / time));

/** Comes up and goes down softly at the ends, in seconds. Without it a click is heard. */
export function faded(wave: Wave, start = 0.005, end = 0.05): Wave {
  const [a, b] = [long(start), long(end)];
  const n = wave.length;
  return wave.map((x, i) => x * min(1, i / a) * min(1, (n - 1 - i) / b) ** 2);
}

/** Lays one wave on another, from a moment on. What does not fit is left out. */
export function put(target: Wave, wave: Wave, at: number, gain = 1): Wave {
  const from = round(at * RATE);
  const end = min(wave.length, target.length - from);
  for (let i = max(0, -from); i < end; i++)
    target[from + i] = (target[from + i] as number) + (wave[i] as number) * gain;
  return target;
}

export const silence = (seconds: number): Wave => new Float64Array(long(seconds));

/** Several at once: each with its moment and its gain. */
export function mixed(seconds: number, ...parts: [wave: Wave, at?: number, gain?: number][]): Wave {
  const out = silence(seconds);
  for (const [wave, at = 0, gain = 1] of parts) put(out, wave, at, gain);
  return out;
}

/** A slow curve by chance between about -1 and 1, for gusts, unsteady hands and voices. */
export function drift(perSecond: number, by: Chance): (t: number) => number {
  const points: number[] = [];
  const at = (i: number) => {
    while (points.length <= i) points.push(by.between(-1, 1));
    return points[i] as number;
  };
  return (t) => {
    const x = max(t, 0) * perSecond;
    const i = floor(x);
    const f = (x - i) ** 2 * (3 - 2 * (x - i));
    return at(i) * (1 - f) + at(i + 1) * f;
  };
}

/** The transform of Fourier, in place. The length must be a power of two. `back` undoes it. */
export function fourier(re: Float64Array, im: Float64Array, back = false): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const r = re[i] as number;
      const m = im[i] as number;
      re[i] = re[j] as number;
      im[i] = im[j] as number;
      re[j] = r;
      im[j] = m;
    }
  }
  // Written plainly: this loop is where nearly all the time goes.
  const [wr, wi] = [new Float64Array(n / 2), new Float64Array(n / 2)];
  for (let k = 0; k < n / 2; k++) {
    wr[k] = cos((TURN * k) / n);
    wi[k] = (back ? 1 : -1) * sin((TURN * k) / n);
  }
  for (let size = 2; size <= n; size *= 2) {
    const half = size / 2;
    const every = n / size;
    for (let i = 0; i < n; i += size)
      for (let k = 0, a = i, b = i + half; k < half; k++, a++, b++) {
        const cr = wr[k * every] as number;
        const ci = wi[k * every] as number;
        const br = re[b] as number;
        const bi = im[b] as number;
        const xr = br * cr - bi * ci;
        const xi = br * ci + bi * cr;
        const ar = re[a] as number;
        const ai = im[a] as number;
        re[b] = ar - xr;
        im[b] = ai - xi;
        re[a] = ar + xr;
        im[a] = ai + xi;
      }
  }
  if (back)
    for (let i = 0; i < n; i++) {
      re[i] = (re[i] as number) / n;
      im[i] = (im[i] as number) / n;
    }
}

const power = (n: number) => 2 ** ceil(Math.log2(n));

/** Changes how loud every frequency is. */
function weighed(wave: Wave, gain: (hz: number) => number): Wave {
  const n = power(wave.length);
  const [re, im] = [new Float64Array(n), new Float64Array(n)];
  re.set(wave);
  fourier(re, im);
  for (let i = 0; i < n; i++) {
    const g = gain((min(i, n - i) * RATE) / n);
    re[i] = (re[i] as number) * g;
    im[i] = (im[i] as number) * g;
  }
  fourier(re, im, true);
  return re.slice(0, wave.length);
}

/** Keeps what is between two frequencies, with soft edges. A larger `steep` makes a whistle out of a hiss. */
export const band = (wave: Wave, low: number, high: number, steep = 1): Wave =>
  weighed(
    wave,
    (hz) =>
      1 / sqrt((1 + (low / max(hz, 1e-3)) ** (4 * steep)) * (1 + (max(hz, 1e-3) / high) ** (4 * steep))),
  );

/** The same slower and lower, or faster and higher with a `rate` above 1. */
export function slowed(wave: Wave, rate: number): Wave {
  // What would be too high to be heard comes back as a whistle, so it goes first.
  const from = rate > 1 ? band(wave, 0, RATE / 2.2 / rate, 3) : wave;
  const at = (i: number) => from[min(max(i, 0), from.length - 1)] as number;
  return Float64Array.from({ length: max(1, floor(wave.length / rate)) }, (_, i) => {
    const n = floor(i * rate);
    const t = i * rate - n;
    const [a, b, c, d] = [at(n - 1), at(n), at(n + 1), at(n + 2)];
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  });
}

/** Every moment of one wave starts the other one again: a room, or a body that is struck. */
export function through(wave: Wave, body: Wave, length = wave.length + body.length): Wave {
  const n = power(wave.length + body.length);
  const [ar, ai, br, bi] = Array.from({ length: 4 }, () => new Float64Array(n)) as [Wave, Wave, Wave, Wave];
  ar.set(wave);
  br.set(body);
  fourier(ar, ai);
  fourier(br, bi);
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [ar[i], ai[i], br[i], bi[i]] as [number, number, number, number];
    ar[i] = a * c - b * d;
    ai[i] = a * d + b * c;
  }
  fourier(ar, ai, true);
  return ar.slice(0, length);
}

/**
 * A body that rings: its tones, how long each of them lasts, and how loud it is. This is what makes a knock sound like wood,
 * iron or glass. `struck` is how it is hit.
 */
export function ringing(struck: Wave, hz: number[], lasts: number[], gains: number[]): Wave {
  const body = silence(min(struck.length / RATE, max(...lasts) * 9));
  hz.forEach((f, n) => {
    const [life, gain] = [lasts[n] ?? 0.05, gains[n] ?? 0];
    for (let i = 0; i < body.length; i++)
      body[i] = (body[i] as number) + gain * sin((TURN * f * i) / RATE) * exp(-i / RATE / life);
  });
  return through(struck, body, struck.length);
}

/** Vowels: what the mouth does to a voice. The first three places where it rings, in hertz. */
export const VOWELS = {
  a: [800, 1200, 2600],
  e: [450, 1900, 2600],
  i: [300, 2250, 3000],
  o: [450, 800, 2600],
  u: [320, 700, 2500],
} as const;

/** The sound of a throat, shaped by a mouth. `size` is 1 for a grown person, more for whatever is larger. */
export const mouthed = (throat: Wave, vowel: keyof typeof VOWELS, size = 1): Wave => {
  const places = VOWELS[vowel].map((hz) => hz / size);
  return weighed(throat, (hz) =>
    places.reduce((sum, f, n) => sum + [1, 0.6, 0.25][n]! / (1 + ((hz - f) / (60 + f * 0.09)) ** 2), 0.02),
  );
};

/** The buzz of vocal cords, before the mouth. */
export function throat(
  seconds: number,
  hz: (t: number, part: number) => number,
  by: Chance,
  breath = 0.06,
): Wave {
  const shake = drift(24, by);
  let phase = 0;
  return shaped(seconds, (t, part) => {
    phase = (phase + (hz(t, part) * (1 + 0.012 * shake(t))) / RATE) % 1;
    // Opens slowly and shuts at once, as cords do.
    const open = phase < 0.6 ? sin((PI * phase) / 0.6) ** 2 * (0.4 + phase) : 0;
    return (open - 0.29) * 2 + by.bell() * breath;
  });
}

export interface Room {
  /** How long it takes until the echo is gone, in seconds. */
  length?: number;
  /** How much of it is heard. */
  wet?: number;
  /** What is above this does not come back from the walls: 1000 for curtains and earth, 5000 for stone and tiles. */
  bright?: number;
  /** From the left (-1) to the right (1). */
  pan?: number;
}

/** Puts a sound into a room, and gives what both ears hear there. */
export function inRoom(
  wave: Wave,
  by: Chance,
  { length = 0.7, wet = 0.22, bright = 2600, pan = 0 }: Room = {},
): Stereo {
  const tail = length * 1.6;
  const dry = mixed(wave.length / RATE + tail, [wave]);
  return [-1, 1].map((side) => {
    const near = sqrt((1 + side * pan) / 2) * Math.SQRT2;
    if (wet === 0) return louder(dry, near);
    const wall = band(
      shaped(tail, (t) => (t < 0.006 ? 0 : by.bell() * exp((-t * 6.9) / length))),
      120,
      bright,
    );
    const strength = sqrt(wall.reduce((sum, x) => sum + x * x, 0));
    const echo = through(wave, wall, dry.length);
    return dry.map((x, i) => x * near + ((echo[i] as number) * wet * 3) / strength);
  }) as Stereo;
}

export const open = (wave: Wave, by: Chance, pan = 0): Stereo =>
  inRoom(wave, by, { wet: 0, length: 0.01, pan });

/** Many small sounds by chance: drops, sparks, leaves, feet of a crowd. */
export function scattered(
  seconds: number,
  count: number,
  by: Chance,
  one: (part: number) => Wave,
  gain: () => number = () => by.between(0.15, 1),
): Wave {
  const out = silence(seconds);
  for (let i = 0; i < count; i++) {
    const at = by.between(0, 1);
    put(out, one(at), at * seconds, gain());
  }
  return out;
}

/** Mixes the end into the beginning, so that it can go round without a seam. It gets shorter by as much. */
export function looped([left, right]: Stereo, overlap = 1): Stereo {
  return [left, right].map((wave) => {
    const n = min(long(overlap), floor(wave.length / 3));
    return Float64Array.from({ length: wave.length - n }, (_, i) => {
      if (i >= n) return wave[i] as number;
      const t = ((i / n) * PI) / 2;
      return (wave[wave.length - n + i] as number) * cos(t) + (wave[i] as number) * sin(t);
    });
  }) as Stereo;
}

export const both = (stereo: Stereo, change: (wave: Wave) => Wave): Stereo => stereo.map(change) as Stereo;

/** Lays several over each other. The longest tells how long it is. */
export function layered(...parts: Stereo[]): Stereo {
  const seconds = max(...parts.map(([left]) => left.length)) / RATE;
  return [0, 1].map((side) => mixed(seconds, ...parts.map((part): [Wave] => [part[side] as Wave]))) as Stereo;
}

/** The highest point, in decibels under the loudest there is. */
export const peakOf = (stereo: Stereo): number =>
  20 * Math.log10(max(1e-9, ...stereo.map((wave) => wave.reduce((most, x) => max(most, abs(x)), 0))));

/**
 * How loud it is for people, in LUFS, as EBU R 128 measures it: what is high counts more and what is very low less, and
 * silence does not count.
 */
export function loudnessOf(stereo: Stereo): number {
  const heard = stereo.map((wave) =>
    // The two filters of ITU-R BS.1770, by their gains.
    weighed(wave, (hz) => {
      const shelf = 10 ** (4 / (1 + (1681 / max(hz, 1)) ** 2.8) / 20);
      return shelf / sqrt(1 + (38 / max(hz, 1)) ** 4);
    }),
  );
  const [block, step] = [long(0.4), long(0.1)];
  const n = (heard[0] as Wave).length;
  const blocks: number[] = [];
  for (let from = 0; from === 0 || from + block <= n; from += step) {
    let sum = 0;
    const end = min(from + block, n);
    for (const wave of heard) for (let i = from; i < end; i++) sum += (wave[i] as number) ** 2;
    blocks.push(sum / block);
  }
  const level = (power: number) => -0.691 + 10 * Math.log10(max(power, 1e-12));
  const mean = (some: number[]) => some.reduce((a, b) => a + b, 0) / max(some.length, 1);
  const loud = blocks.filter((power) => level(power) > -70);
  const gate = level(mean(loud)) - 10;
  return level(mean(loud.filter((power) => level(power) > gate)));
}

/** Brings a sound to a loudness, but never over the peak, in decibels. */
export function levelled(stereo: Stereo, lufs: number, peak = -1.5): Stereo {
  const by = min(lufs - loudnessOf(stereo), peak - peakOf(stereo));
  return both(stereo, (wave) => louder(wave, 10 ** (by / 20)));
}

/** Presses what is too loud softly together, as an old loudspeaker does. */
export const pressed = (wave: Wave, by = 1): Wave => wave.map((x) => tanh(x * by) / tanh(max(by, 1e-3)));

/** A file that every program can open. */
export function wavOf([left, right]: Stereo): Uint8Array {
  const n = left.length;
  const data = new DataView(new ArrayBuffer(44 + n * 4));
  const word = (at: number, text: string) => {
    for (const [i, c] of [...text].entries()) data.setUint8(at + i, c.charCodeAt(0));
  };
  word(0, 'RIFF');
  data.setUint32(4, 36 + n * 4, true);
  word(8, 'WAVEfmt ');
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, 2, true);
  data.setUint32(24, RATE, true);
  data.setUint32(28, RATE * 4, true);
  data.setUint16(32, 4, true);
  data.setUint16(34, 16, true);
  word(36, 'data');
  data.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++)
    for (const [side, wave] of [left, right].entries())
      data.setInt16(44 + i * 4 + side * 2, min(max(wave[i] as number, -1), 1) * 32_767, true);
  return new Uint8Array(data.buffer);
}
