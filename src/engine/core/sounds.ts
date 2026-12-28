/**
 * Ready sounds of what is met in most stories, calculated with `synth.ts`. Each of them takes the chance that makes it a
 * little different every time, and a few words about what it is like. Nobody has recorded them, so nobody owns them.
 * What only one game needs, the game makes of the same pieces.
 */
import {
  band,
  type Chance,
  drift,
  dying,
  faded,
  inRoom,
  layered,
  long,
  looped,
  louder,
  mixed,
  mouthed,
  noise,
  put,
  RATE,
  type Room,
  ringing,
  type Stereo,
  scattered,
  shaped,
  silence,
  swell,
  throat,
  tone,
  VOWELS,
  type Wave,
} from './synth';

const { PI, sin, exp, min, max, abs, floor } = Math;

// What things are made of, when something strikes them.

const strike = (seconds: number, length: number, by: Chance): Wave => {
  const out = silence(length);
  const n = long(seconds);
  for (let i = 0; i < n; i++) out[i] = by.bell() * sin((PI * i) / n) ** 2;
  return out;
};
const near = (hz: number[], by: Chance, much = 0.04) => hz.map((f) => f * by.between(1 - much, 1 + much));

/** Something of wood that is struck. `size` 0.3 is a latch, 1 a box, 2 a door, 4 a gate. */
export const wood = (by: Chance, size = 1, length = 0.5): Wave =>
  ringing(
    strike(0.004, length, by),
    near(
      [1, 1.58, 2.24, 2.92, 3.7, 4.9].map((n) => (n * 210) / size),
      by,
    ),
    [1, 2, 3, 4, 5, 6].map((n) => (0.07 * size ** 0.5) / n ** 0.6),
    [1, 2, 3, 4, 5, 6].map((n) => 1 / n ** 0.8),
  );

/** Iron, brass, a bell. `ring` is how long it sings, in seconds: 0.05 for a latch, 0.3 for a pan, 2.5 for a church bell. */
export const metal = (by: Chance, size = 1, ring = 0.22, length = min(ring * 5 + 0.2, 8)): Wave =>
  ringing(
    strike(0.0015, length, by),
    near(
      [1, 2.76, 5.4, 8.93, 11.3].map((n) => (n * 640) / size),
      by,
      0.02,
    ),
    [1, 2, 3, 4, 5].map((n) => ring / n ** 0.7),
    [1, 0.8, 0.6, 0.35, 0.2],
  );

/** Glass and china that is touched, without breaking. */
export const glassy = (by: Chance, size = 1, ring = 0.18): Wave =>
  ringing(
    strike(0.0008, ring * 6 + 0.1, by),
    near(
      [1, 2.32, 4.25, 6.63].map((n) => (n * 1900) / size),
      by,
      0.02,
    ),
    [1, 2, 3, 4].map((n) => ring / n),
    [1, 0.7, 0.4, 0.2],
  );

export const stone = (by: Chance, size = 1, length = 0.6): Wave => {
  const low = ringing(
    strike(0.006, length, by),
    [62, 118, 190].map((f) => f / size),
    [0.05, 0.035, 0.02],
    [1.4, 0.8, 0.5],
  );
  const most = low.reduce((m, x) => max(m, abs(x)), 0);
  return mixed(length, [low], [dying(band(noise(length, by), 900, 5200), 0.018), 0, 0.12 * most]);
};

/** Something soft and heavy: a sack, a body in the grass, a book on a bed. */
export const thud = (by: Chance, size = 1): Wave =>
  mixed(
    0.6,
    [
      swell(
        tone(0.6, (t) => (70 * exp(-t * 9) + 45) / size ** 0.4),
        (t) => exp(-t / (0.07 * size)),
      ),
    ],
    [dying(band(noise(0.4, by), 120, 900 / size), 0.03), 0, 0.5],
  );

/** Something that is dragged. `grain` tells how rough: 60 for wood, 130 for stone, 200 for iron. */
export function drag(by: Chance, seconds: number, low = 300, high = 3000, grain = 90): Wave {
  const [hiss, rough, rumble] = [
    band(noise(seconds, by), low, high),
    band(noise(seconds, by), 8, grain),
    band(noise(seconds, by), 40, 140),
  ];
  return faded(
    shaped(
      seconds,
      (t, part) =>
        ((hiss[Math.round(t * RATE)] ?? 0) * (0.25 + abs(rough[Math.round(t * RATE)] ?? 0) * 2.2) +
          (rumble[Math.round(t * RATE)] ?? 0) * 1.6) *
        sin(PI * part) ** 0.5,
    ),
    0.03,
    0.08,
  );
}

/** Wood or leather that sticks and slips: doors, floors, beds, saddles. The rate is how many slips a second, from and to. */
export function creak(
  by: Chance,
  seconds: number,
  rate: [from: number, to: number] = [28, 60],
  size = 1,
): Wave {
  const slips = silence(seconds);
  const [path, shake, force] = [drift(2.2, by), drift(60, by), drift(3, by)];
  let phase = 0;
  for (let i = 0; i < slips.length; i++) {
    const t = i / RATE;
    const before = floor(phase);
    phase += (rate[0] + (rate[1] - rate[0]) * (path(t) * 0.5 + 0.5)) * (1 + 0.3 * shake(t)) * (1 / RATE);
    if (floor(phase) > before) slips[i] = by.between(0.4, 1);
  }
  const body = ringing(
    slips,
    near(
      [190, 340, 520, 810, 1240, 1900].map((f) => f / size),
      by,
      0.05,
    ),
    [0.03, 0.024, 0.018, 0.012, 0.008, 0.005],
    [1, 0.9, 0.8, 0.5, 0.35, 0.2],
  );
  return faded(
    swell(body, (t) => min(1, max(0.05, force(t) * 0.6 + 0.6))),
    0.08,
    0.2,
  );
}

const puff = (by: Chance, seconds: number, low: number, high: number, sharp = 2): Wave =>
  swell(band(noise(seconds, by), low, high), (_, part) => sin(PI * part) ** sharp);

const spark = (by: Chance, low: number, high: number, time: number): Wave =>
  dying(band(noise(0.05, by), low, high), time);

/** A room by its name, for those who do not want to think of seconds. */
export const ROOMS = {
  outside: { wet: 0, length: 0.01 },
  room: { length: 0.45, wet: 0.14, bright: 2600 },
  hall: { length: 1.6, wet: 0.3, bright: 3200 },
  cellar: { length: 1, wet: 0.35, bright: 1800 },
  church: { length: 3.2, wet: 0.4, bright: 3600 },
} satisfies Record<string, Room>;
export type RoomName = keyof typeof ROOMS;

export const FLOORS = ['wood', 'stone', 'grass', 'gravel', 'snow', 'mud'] as const;

/** One step of one foot. */
export function step(by: Chance, floor: (typeof FLOORS)[number] = 'wood', weight = 1): Wave {
  // The most of it at once, and the last grains fall back afterwards.
  const press = (count: number, low: number, high: number, time: number, gain: number) => {
    const out = silence(0.4);
    for (let i = 0; i < count; i++) {
      const at = by() ** 2.2;
      put(out, spark(by, low, high, time), at * 0.3, by.between(0.1, 1) * gain * (1 - 0.8 * at));
    }
    return out;
  };
  const heel = louder(thud(by, 0.7 * weight), 0.5);
  if (floor === 'wood')
    return mixed(0.6, [wood(by, 1.9 * weight)], [wood(by, 1.4 * weight, 0.4), 0.11, 0.45], [heel, 0, 0.3]);
  if (floor === 'stone') return mixed(0.6, [stone(by, 0.8 * weight)], [stone(by, 0.45, 0.3), 0.1, 0.5]);
  if (floor === 'grass')
    return mixed(0.6, [heel], [puff(by, 0.2, 1800, 7000), 0.01, 0.12], [press(20, 2500, 9000, 0.004, 0.2)]);
  if (floor === 'gravel')
    return mixed(0.6, [heel], [press(60, 1100, 7000, 0.006, 0.9)], [stone(by, 0.3, 0.2), 0.02, 0.2]);
  if (floor === 'snow') return mixed(0.6, [heel, 0, 0.6], [press(90, 500, 2600, 0.012, 0.5)]);
  return mixed(
    0.6,
    [heel],
    [puff(by, 0.16, 200, 1100, 1), 0.02, 0.6],
    [puff(by, 0.09, 500, 2400, 3), 0.2, 0.5],
  );
}

const placed = (by: Chance, wave: Wave, room: RoomName = 'room', pan = 0): Stereo =>
  inRoom(wave, by, { ...ROOMS[room], pan });

// Animals and people. None of them says a word.

/** A call: the height of the voice on its way, and what the mouth does. */
export function call(
  by: Chance,
  seconds: number,
  hz: (part: number) => number,
  vowel: keyof typeof VOWELS = 'a',
  { size = 1, breath = 0.06, rough = 0 }: { size?: number; breath?: number; rough?: number } = {},
): Wave {
  const raw = throat(seconds, (_, part) => hz(part), by, breath);
  const shaken = rough ? swell(raw, (t) => 1 - rough / 2 + (rough / 2) * sin(2 * PI * 37 * t)) : raw;
  return faded(louder(mouthed(shaken, vowel, size), 1), min(0.05, seconds / 5), min(0.18, seconds / 3));
}

const curve =
  (...points: number[]) =>
  (part: number) => {
    const x = min(max(part, 0), 0.9999) * (points.length - 1);
    const i = floor(x);
    const f = (x - i) ** 2 * (3 - 2 * (x - i));
    return (points[i] as number) * (1 - f) + (points[i + 1] as number) * f;
  };

const twitter = (by: Chance, base: number): Wave => {
  const out = silence(1.1);
  let at = 0;
  for (let i = 0; i < by.between(3, 8); i++) {
    const [length, from, to] = [by.between(0.05, 0.13), by.between(0.85, 1.2), by.between(0.85, 1.25)];
    put(
      out,
      swell(
        tone(length, (_, part) => base * curve(from, to, from * 0.96)(part), [1, 0.08]),
        (_, part) => sin(PI * part) ** 1.5,
      ),
      at,
      by.between(0.5, 1),
    );
    at += length + by.between(0.02, 0.1);
  }
  return out;
};

const caw = (by: Chance, height = 1): Wave => {
  const cords = tone(
    0.42,
    (_, part) => 520 * height * (1 - 0.16 * part),
    [1, 0.66, 0.52, 0.43, 0.38, 0.34, 0.3, 0.28],
  );
  return faded(
    band(
      cords.map((x) => x + 0.7 * by.bell()),
      700,
      2300,
    ).map((x, i) => x * (0.6 + 0.4 * sin((2 * PI * 68 * i) / RATE))),
    0.03,
    0.16,
  );
};

/** What one of these sounds may be told. Everything can be left out. */
export interface Told {
  room?: RoomName;
  /** 1 is ordinary, 0.3 is small, 3 is large. */
  size?: number;
  floor?: (typeof FLOORS)[number];
  /** How many: steps, knocks, strokes of a bell. */
  count?: number;
  /** From the left (-1) to the right (1). */
  pan?: number;
}

/** Sounds that are heard once. */
export const ONCE = {
  /** Somebody walks. */
  steps: (by, { floor, room = 'room', count = 4, size = 1, pan }) => {
    const out = silence(count * 0.56 + 0.4);
    for (let i = 0; i < count; i++)
      put(
        out,
        step(by, floor, size),
        i * 0.56 + by.between(0, 0.03),
        by.between(0.8, 1) * (i % 2 ? 0.92 : 1),
      );
    return placed(by, out, room, pan);
  },
  knock: (by, { count = 3, size = 1, room, pan }) => {
    const out = silence(count * 0.24 + 0.6);
    for (let i = 0; i < count; i++) put(out, wood(by, 1.9 * size), i * 0.24, i ? 0.85 : 1);
    return placed(by, out, room, pan);
  },
  'door opens': (by, { size = 1, room, pan }) =>
    placed(
      by,
      mixed(
        1.9,
        [metal(by, 1.1, 0.05), 0, 0.7],
        [wood(by, 1.2), 0.01, 0.6],
        [creak(by, 1.2, [24, 70], 1.1 * size), 0.18, 0.7],
        [puff(by, 1.3, 100, 500, 1), 0.2, 0.05],
      ),
      room,
      pan,
    ),
  'door shuts': (by, { size = 1, room, pan }) =>
    placed(
      by,
      mixed(
        1.5,
        [creak(by, 0.35, [50, 90], 1.1 * size), 0, 0.35],
        [wood(by, 2.4 * size, 0.8), 0.36, 1.4],
        [thud(by, 1.4 * size), 0.36, 0.8],
        [metal(by, 1.2, 0.05), 0.41, 0.5],
      ),
      room,
      pan,
    ),
  locked: (by, { room, pan }) =>
    placed(
      by,
      mixed(
        0.9,
        ...[0, 0.13, 0.24].flatMap((at, i): [Wave, number, number][] => [
          [wood(by, 1.2), at, [1, 0.7, 0.85][i] as number],
          [metal(by, 1, 0.04), at + 0.006, 0.35],
        ]),
      ),
      room,
      pan,
    ),
  unlock: (by, { room, pan }) =>
    placed(
      by,
      mixed(
        1.1,
        [metal(by, 0.8, 0.03), 0, 0.4],
        [metal(by, 1.2, 0.07), 0.42, 0.9],
        [wood(by, 1.1), 0.425, 0.9],
      ),
      room,
      pan,
    ),
  drawer: (by, { size = 1, room, pan }) =>
    placed(
      by,
      mixed(1, [drag(by, 0.42, 250, 1900, 60), 0, 0.3], [wood(by, 1.3 * size), 0.42, 0.9]),
      room,
      pan,
    ),
  drag: (by, { size = 1, room, pan }) =>
    placed(
      by,
      mixed(1.6, [drag(by, 1.1, 250 / size, 2400, 70), 0, 0.5], [wood(by, 2 * size), 1.1, 0.7]),
      room,
      pan,
    ),
  thud: (by, { size = 1, room, pan }) => placed(by, thud(by, 1.5 * size), room, pan),
  crash: (by, { size = 1, room = 'room', pan }) => {
    const out = mixed(
      2.4,
      [wood(by, 3 * size, 1), 0, 1.6],
      [thud(by, 2 * size), 0, 1],
      [metal(by, 1.4, 0.25), 0.05, 0.7],
    );
    for (let i = 0; i < 14; i++)
      put(
        out,
        i % 3 ? wood(by, by.between(0.4, 1.6)) : metal(by, by.between(0.5, 1.3), 0.09),
        by() ** 2 * 1.4,
        by.between(0.15, 0.7),
      );
    return placed(by, out, room, pan);
  },
  'glass breaks': (by, { room, pan }) =>
    placed(
      by,
      mixed(
        1.8,
        [dying(band(noise(0.09, by), 1500, 12_000), 0.012)],
        [
          scattered(
            1.5,
            46,
            by,
            () => glassy(by, by.between(0.3, 1), by.between(0.01, 0.07)),
            () => by.between(0.05, 0.6),
          ),
        ],
      ),
      room,
      pan,
    ),
  glass: (by, { size = 1, room, pan }) => placed(by, glassy(by, size), room, pan),
  stone: (by, { size = 1, room, pan }) => placed(by, stone(by, size), room, pan),
  metal: (by, { size = 1, room, pan }) => placed(by, metal(by, size, 0.16), room, pan),
  coins: (by, { count = 5, room, pan }) => {
    const out = silence(count * 0.07 + 0.8);
    for (let i = 0; i < count; i++)
      put(out, metal(by, by.between(0.16, 0.22), 0.09), i * 0.07 + by.between(0, 0.05), by.between(0.4, 1));
    return placed(by, out, room, pan);
  },
  paper: (by, { room, pan }) =>
    placed(
      by,
      mixed(
        0.9,
        ...[0, 0.26, 0.45].map((at, i): [Wave, number, number] => [
          scattered(0.36, 130, by, () => spark(by, 1800, 11_000, 0.0022)),
          at,
          [1, 0.5, 0.8][i] as number,
        ]),
      ),
      room,
      pan,
    ),
  cloth: (by, { room, pan }) =>
    placed(
      by,
      mixed(0.7, [puff(by, 0.3, 500, 3800), 0, 0.6], [puff(by, 0.36, 300, 2600), 0.24, 0.8]),
      room,
      pan,
    ),
  whoosh: (by, { size = 1, room = 'outside', pan }) =>
    placed(by, mixed(0.7, [puff(by, 0.45 * size ** 0.5, 300 / size, 1800 / size, 3)]), room, pan),
  splash: (by, { size = 1, room = 'outside', pan }) =>
    placed(
      by,
      mixed(
        1.5,
        [dying(band(noise(0.7, by), 300 / size, 5000), 0.14 * size), 0, 0.9],
        [
          scattered(
            1.2,
            40,
            by,
            () => drop(by, by.between(0.6, 1.8)),
            () => by.between(0.05, 0.5) ** 1.5,
          ),
        ],
      ),
      room,
      pan,
    ),
  /** Somebody eats or bites. */
  bite: (by, { room, pan }) =>
    placed(
      by,
      mixed(
        1.3,
        ...[0, 0.42, 0.75].map((at, i): [Wave, number, number] => [
          scattered(0.12, i ? 12 : 26, by, () => spark(by, 600, 5200, 0.006)),
          at,
          [1, 0.4, 0.35][i] as number,
        ]),
      ),
      room,
      pan,
    ),
  bell: (by, { size = 1, count = 1, room = 'outside', pan }) => {
    // A bell sounds a third above what it is made of, and its lowest tone lasts longest.
    const ring = 2.2 * size ** 0.7;
    const out = silence(count * 1.9 * size ** 0.4 + ring * 2);
    for (let i = 0; i < count; i++)
      put(
        out,
        ringing(
          strike(0.002, ring * 3, by),
          [0.5, 1, 1.2, 1.5, 2, 2.67, 3.01].map((n) => (n * 520) / size),
          [1.3, 0.8, 0.6, 0.4, 0.35, 0.16, 0.12].map((n) => n * ring),
          [0.5, 1, 0.8, 0.4, 0.9, 0.4, 0.3],
        ),
        i * 1.9 * size ** 0.4,
      );
    return placed(by, out, room, pan);
  },
  thunder: (by, { size = 1 }) => {
    const roll = drift(5, by);
    const low = band(noise(6, by), 28, 170 / size ** 0.3);
    return inRoom(
      mixed(
        6,
        [swell(low, (t) => min(t / 0.05, 1) * exp(-t / 1.8) * (0.7 + 0.5 * roll(t)))],
        [dying(band(noise(1, by), 200, 2600), 0.12), 0.02, 0.35],
      ),
      by,
      { length: 3, wet: 0.35, bright: 400 },
    );
  },
  /** Something that nobody has a name for: light, sleep, enchantment. */
  magic: (by, { room = 'hall', pan }) => {
    const out = silence(1.9);
    for (const [i, n] of [0, 4, 7, 11, 14, 19, 23].entries())
      put(out, glassy(by, 2.4 / 2 ** (n / 12), 0.34), i * 0.075, 0.4 + i * 0.07);
    return placed(by, out, room, pan);
  },
  'all right': (by, { room, pan }) =>
    placed(by, mixed(1.2, [bar(523, 0.5), 0, 0.8], [bar(784, 0.7), 0.13, 1]), room, pan),
  'not that': (by, { room, pan }) =>
    placed(by, mixed(0.8, [wood(by, 1.4), 0, 0.9], [wood(by, 1.8), 0.15, 0.8]), room, pan),
  bird: (by, { size = 1, room = 'outside', pan }) => placed(by, twitter(by, 3200 / size), room, pan),
  crow: (by, { size = 1, count = 2, room = 'outside', pan }) => {
    const out = silence(count * 0.55 + 0.1);
    for (let i = 0; i < count; i++) put(out, caw(by, by.between(0.96, 1.04) / size), i * 0.55);
    return placed(by, out, room, pan);
  },
  owl: (by, { size = 1, room = 'outside', pan }) => {
    const hoot = (seconds: number) =>
      swell(
        tone(seconds, (_, part) => (370 / size) * curve(0.94, 1, 0.95)(part), [1, 0.12, 0.05]),
        (_, part) => sin(PI * part) ** 0.8,
      );
    return placed(
      by,
      mixed(2.6, [hoot(0.42), 0, 0.9], [hoot(0.12), 1.1, 0.5], [hoot(0.75), 1.32, 1]),
      room,
      pan,
    );
  },
  hen: (by, { size = 1, count = 4, room = 'outside', pan }) => {
    const out = silence(count * 0.26 + 0.7);
    for (let i = 0; i < count; i++) {
      const last = i === count - 1;
      const cluck = call(
        by,
        last ? 0.4 : 0.09,
        (p) => (last ? curve(480, 820, 700) : curve(520, 420))(p) / size,
        'a',
        { size: 0.62 * size, rough: 0.3 },
      );
      put(out, cluck, i * 0.26, last ? 1 : 0.7);
    }
    return placed(by, out, room, pan);
  },
  cock: (by, { size = 1, room = 'outside', pan }) =>
    placed(
      by,
      mixed(
        2.6,
        ...(
          [
            [0.16, 0, 560, 640],
            [0.14, 0.24, 700, 760],
            [0.24, 0.44, 800, 900],
            [1.2, 0.74, 980, 560],
          ] as const
        ).map(([seconds, at, from, to]): [Wave, number] => [
          call(by, seconds, (p) => curve(from, (from + to) / 1.9, to)(p) / size, 'a', {
            size: 0.6 * size,
            rough: 0.25,
          }),
          at,
        ]),
      ),
      room,
      pan,
    ),
  cat: (by, { size = 1, room, pan }) =>
    placed(
      by,
      call(by, 0.75, (p) => curve(520, 780, 700, 480)(p) / size, 'e', { size: 0.6 * size }),
      room,
      pan,
    ),
  dog: (by, { size = 1, count = 2, room = 'outside', pan }) => {
    const out = silence(count * 0.34 + 0.3);
    for (let i = 0; i < count; i++)
      put(
        out,
        call(by, 0.17, (p) => curve(330, 460, 240)(p) / size, 'a', {
          size: 0.95 * size ** 0.6,
          breath: 0.35,
          rough: 0.5,
        }),
        i * 0.34,
      );
    return placed(by, out, room, pan);
  },
  cow: (by, { size = 1, room = 'outside', pan }) =>
    placed(
      by,
      call(by, 1.7, (p) => curve(95, 140, 132, 88)(p) / size, 'u', { size: 1.5, rough: 0.2 }),
      room,
      pan,
    ),
  sheep: (by, { size = 1, room = 'outside', pan }) =>
    placed(
      by,
      swell(
        call(by, 0.85, (p) => curve(330, 350, 300)(p) / size, 'e', { size: 0.95 }),
        (t) => 0.58 + 0.42 * sin(2 * PI * 11 * t),
      ),
      room,
      pan,
    ),
  horse: (by, { size = 1, room = 'outside', pan }) => {
    const shake = drift(9, by);
    return placed(
      by,
      swell(
        call(
          by,
          1.5,
          (p) => (curve(620, 1050, 820, 420, 260)(p) * (1 + 0.1 * sin(2 * PI * 13 * p * 1.5))) / size,
          'e',
          { size: 0.9, breath: 0.25 },
        ),
        (t) => 0.8 + 0.2 * shake(t),
      ),
      room,
      pan,
    );
  },
  hoofs: (by, { count = 6, floor = 'stone', room = 'outside', pan }) => {
    const out = silence(count * 0.24 + 0.5);
    for (let i = 0; i < count; i++)
      put(
        out,
        mixed(0.5, [wood(by, 0.7), 0, 0.6], [step(by, floor, 1.5), 0, 0.8]),
        i * 0.24 + (i % 2) * 0.04,
        i % 2 ? 0.8 : 1,
      );
    return placed(by, out, room, pan);
  },
  /** A deep voice that wants to be left alone. */
  growl: (by, { size = 1, room, pan }) =>
    placed(
      by,
      call(by, 1.4, (p) => curve(70, 88, 62)(p) / size ** 0.5, 'o', {
        size: 1.3 * size ** 0.5,
        breath: 0.4,
        rough: 0.8,
      }),
      room,
      pan,
    ),
  sneeze: (by, { size = 1, room, pan }) =>
    placed(
      by,
      mixed(
        1.3,
        [call(by, 0.4, (p) => curve(180, 260)(p) / size, 'a', { size, breath: 0.5 }), 0, 0.4],
        [dying(band(noise(0.5, by), 700 / size, 6500 / size), 0.09), 0.52, 1.1],
        [call(by, 0.26, (p) => curve(300, 150)(p) / size, 'u', { size, breath: 0.4 }), 0.5, 0.8],
      ),
      room,
      pan,
    ),
  snore: (by, { size = 1, room, pan }) =>
    placed(
      by,
      mixed(
        3,
        [
          call(by, 1.2, (p) => curve(46, 62, 50)(p) / size ** 0.4, 'o', {
            size: 1.1 * size ** 0.5,
            breath: 0.9,
            rough: 0.6,
          }),
        ],
        [puff(by, 1.1, 300, 1500), 1.6, 0.22],
      ),
      room,
      pan,
    ),
} satisfies Record<string, (by: Chance, told: Told) => Stereo>;

const drop = (by: Chance, height = 1): Wave =>
  swell(
    tone(0.09, (_, part) => 900 * height * (1 + 0.9 * part)),
    (t) => exp(-t / 0.018),
  ).map((x) => x * by.between(0.98, 1));

const bar = (hz: number, ring: number): Wave => {
  const out = silence(ring * 1.6);
  for (const [n, gain, life] of [
    [1, 1, 1],
    [3.93, 0.25, 0.25],
    [9.2, 0.08, 0.1],
  ] as const)
    for (let i = 0; i < out.length; i++)
      out[i] =
        (out[i] as number) + gain * sin((2 * PI * hz * n * i) / RATE) * exp(-i / RATE / (life * ring * 0.45));
  return faded(out, 0.002, 0.1);
};

const sides = (one: (side: number) => Wave): Stereo => [one(0), one(1)];
/** Something that happens now and then, somewhere between left and right. */
const nowAndThen = (
  seconds: number,
  count: number,
  by: Chance,
  one: () => Wave,
  gain: [number, number],
  bright = 9000,
): Stereo => {
  const out: Stereo = [silence(seconds), silence(seconds)];
  for (let i = 0; i < count; i++) {
    const [at, pan, g] = [
      ((i + by()) / count) * (seconds - 3) + 0.5,
      by.between(0.2, 0.8),
      by.between(...gain),
    ];
    const heard = bright < 9000 ? band(one(), 60, bright) : one();
    put(out[0], heard, at, g * (1 - pan));
    put(out[1], heard, at + 0.0004, g * pan);
  }
  return out;
};

/** Sounds that go on in the background. They go round without a seam. */
export const ALWAYS = {
  wind: (by, { size = 1 }) => {
    const gust = drift(0.45, by);
    return looped(
      sides(() => {
        const own = drift(0.8, by);
        const [low, whistle] = [band(noise(26, by), 60, 260), band(noise(26, by), 380, 620, 3)];
        return low.map((x, i) => {
          const t = i / RATE;
          const g = gust(t) * 0.5 + 0.55;
          return (
            (x * 1.3 + (whistle[i] as number) * max(g - 0.55, 0) * 2.4 * size) *
            min(max(g + own(t) * 0.2, 0.08), 1.3)
          );
        });
      }),
      2,
    );
  },
  rain: (by, { size = 1 }) =>
    looped(
      sides(() => {
        const hiss = band(noise(16, by), 900, 9000);
        const near = scattered(16, 700, by, () => spark(by, 1500, 8000, 0.003));
        return mixed(
          16,
          [hiss, 0, 0.32 * size],
          [near, 0, 1],
          [scattered(16, 60, by, () => drop(by, by.between(0.5, 1.4))), 0, 0.22],
        );
      }),
      1.5,
    ),
  fire: (by, { size = 1 }) => {
    const flicker = drift(3, by);
    const low = band(noise(18, by), 70, 420);
    const out = low.map((x, i) => x * (0.35 + 0.12 * flicker(i / RATE)) * size);
    for (let i = 0; i < 95; i++)
      put(
        out,
        spark(by, 900, 7000, by.between(0.0015, 0.008)),
        by.between(0.2, 17.6),
        0.5 * min((1 - by()) ** -0.45 - 0.75, 2.6),
      );
    return looped(inRoom(out, by, { length: 0.35, wet: 0.1 }), 1);
  },
  stream: (by, { size = 1 }) =>
    looped(
      sides(() => {
        const wave = drift(1.3, by);
        const hiss = band(noise(16, by), 350 / size, 2600 / size);
        return mixed(
          16,
          [hiss.map((x, i) => x * (0.3 + 0.08 * wave(i / RATE)))],
          [scattered(16, 520, by, () => drop(by, by.between(0.35, 1.1) / size)), 0, 0.55],
        );
      }),
      1.5,
    ),
  sea: (by, { size = 1 }) =>
    looped(
      sides((side) => {
        const hiss = band(noise(30, by), 120, 3600);
        const deep = band(noise(30, by), 35, 160);
        return hiss.map((x, i) => {
          const t = i / RATE + side * 0.25;
          const wave =
            (0.5 + 0.5 * sin((2 * PI * t) / 9.3)) ** 3 + 0.6 * (0.5 + 0.5 * sin((2 * PI * t) / 6.7 + 2)) ** 3;
          return (x * (0.12 + 0.6 * wave) + (deep[i] as number) * (0.3 + wave)) * size;
        });
      }),
      3,
    ),
  /** A day outside, with birds. */
  birds: (by, { size = 1 }) =>
    looped(
      layered(
        sides(() => louder(band(noise(26, by), 180, 900), 0.05)),
        nowAndThen(26, 22, by, () => twitter(by, by.between(2600, 4600) / size), [0.05, 0.3]),
      ),
      2,
    ),
  /** Crickets and the night. */
  night: (by, { size = 1 }) =>
    looped(
      layered(
        sides(() => louder(band(noise(20, by), 90, 500), 0.05)),
        sides((side) => {
          const [hz, pace] = [4100 + side * 260, 2.3 + side * 0.17];
          return shaped(20, (t) => {
            const chirp = (t * pace) % 1;
            return chirp < 0.32
              ? 0.1 * size * sin(2 * PI * hz * t) * abs(sin(2 * PI * 32 * t)) * sin((PI * chirp) / 0.32)
              : 0;
          });
        }),
        nowAndThen(20, 2, by, () => ONCE.owl(by, {})[0], [0.05, 0.1], 900),
      ),
      1.5,
    ),
  /** Many people who talk, without a word that could be understood. */
  crowd: (by, { size = 1 }) => {
    const people = Array.from({ length: Math.round(16 * size) }, () => {
      const [height, pan] = [by() < 0.5 ? by.between(95, 140) : by.between(180, 250), by.between(0.15, 0.85)];
      const out = silence(18);
      let at = by.between(0, 1.5);
      while (at < 17.5) {
        const length = by.between(0.09, 0.26);
        const vowel = (Object.keys(VOWELS) as (keyof typeof VOWELS)[])[floor(by() * 5)] ?? 'a';
        const [a, b] = [by.between(0.9, 1.25), by.between(0.8, 1.1)];
        put(
          out,
          call(by, length, (p) => height * curve(a, b)(p), vowel, {
            size: height > 170 ? 0.85 : 1.05,
            breath: 0.12,
          }),
          at,
          by.between(0.4, 1),
        );
        at += length + (by() < 0.14 ? by.between(0.4, 2.2) : by.between(0.01, 0.07));
      }
      return [louder(out, 1 - pan), louder(out, pan)] as Stereo;
    });
    return looped(
      layered(...people).map((wave) =>
        inRoom(band(wave, 120, 2200), by, { length: 0.9, wet: 0.3 })[0].slice(0, long(18)),
      ) as Stereo,
      1.5,
    );
  },
  clock: (by, { size = 1 }) => {
    const out = silence(2);
    for (const [at, larger] of [
      [0, 0.34],
      [1, 0.4],
    ] as const) {
      put(out, wood(by, larger * size, 0.3), at);
      put(out, wood(by, 2.6 * size, 0.45), at + 0.004, 0.5);
      put(out, metal(by, 0.6 * size, 0.05), at, 0.12);
    }
    // The echo of the end belongs to the beginning.
    return inRoom(out, by, ROOMS.room).map((wave) => {
      const round = wave.slice(0, out.length);
      for (let i = out.length; i < wave.length; i++)
        round[i - out.length] = (round[i - out.length] as number) + (wave[i] as number);
      return round;
    }) as Stereo;
  },
  /** Water that drips in a large dark place. */
  drips: (by, { size = 1 }) => {
    const out = silence(17);
    for (let i = 0; i < 9 * size; i++)
      put(out, drop(by, by.between(0.7, 1.3)), by.between(0, 14), by.between(0.3, 1));
    return looped(
      inRoom(out, by, { length: 2.4, wet: 0.6, bright: 4200 }).map((wave) =>
        wave.slice(0, long(17)),
      ) as Stereo,
      1.5,
    );
  },
  /** The air in a large empty place. More felt than heard. */
  hollow: (by, { size = 1 }) => {
    const swing = drift(0.3, by);
    return looped(
      sides((side) => {
        const air = band(noise(20, by), 70 / size, 260 / size, 1.6);
        const low = tone(20, (41 + side * 0.11) / size ** 0.3, [0.5, 0.1, 0.12]);
        return air.map((x, i) => (x + (low[i] as number)) * (0.8 + 0.2 * swing(i / RATE)));
      }),
      2,
    );
  },
} satisfies Record<string, (by: Chance, told: Told) => Stereo>;

export type OnceName = keyof typeof ONCE;
export type AlwaysName = keyof typeof ALWAYS;

/** A ready sound by its name. */
export const ready = (name: OnceName | AlwaysName, by: Chance, told: Told = {}): Stereo =>
  (name in ONCE ? ONCE[name as OnceName] : ALWAYS[name as AlwaysName])(by, told);
