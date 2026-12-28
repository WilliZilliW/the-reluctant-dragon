import {
  type Body,
  type Bone,
  box,
  FRAMES,
  fromStanding,
  type Gait,
  type Leg,
  neat,
  over,
  played,
  reach,
  rounds,
  steps,
  wave,
  within,
} from './body';
import type { Move, Pose } from './puppet';

const { cos, max, PI } = Math;

export interface BeastShape {
  /** Units from the ground to the top of the back. */
  tall?: number;
  /** From the chest to the hips, as a part of that. */
  long?: number;
  /** How thick the body is, and how long the legs are, the same way. */
  deep?: number;
  legs?: number;
  /** The neck: how long, and how many degrees it leans forward from straight up. */
  neck?: number;
  leans?: number;
  /** The head from the back of it to the nose. */
  head?: number;
  /** How high the head is, as a part of its length: 0.5 for a horse, nearly 1 for a cat. */
  skull?: number;
  /** The ears, as a part of the head, and horns if there are any. */
  ears?: number;
  horns?: number;
  tail?: number;
  /** How far up the tail is, in degrees from hanging down, and how much its end curls. */
  raised?: number;
  curl?: number;
  /** How thick a leg is. */
  limb?: number;
  /** How long the wings are, as a part of the height, for whoever has four legs and flies all the same. */
  wings?: number;
}

/** Shapes to begin with. Any number can be changed. */
export const BEASTS = {
  horse: {
    long: 0.84,
    deep: 0.42,
    legs: 0.62,
    neck: 0.5,
    leans: 40,
    head: 0.42,
    skull: 0.5,
    ears: 0.26,
    tail: 0.55,
    raised: 20,
    curl: -14,
    limb: 0.1,
  },
  bull: {
    long: 0.98,
    deep: 0.56,
    legs: 0.5,
    neck: 0.3,
    leans: 76,
    head: 0.38,
    skull: 0.66,
    ears: 0.24,
    horns: 0.55,
    tail: 0.6,
    raised: 14,
    curl: -10,
    limb: 0.13,
  },
  dog: {
    long: 0.88,
    deep: 0.4,
    legs: 0.62,
    neck: 0.3,
    leans: 34,
    head: 0.46,
    skull: 0.68,
    ears: 0.42,
    tail: 0.5,
    raised: 122,
    curl: 24,
    limb: 0.12,
  },
  cat: {
    long: 1.04,
    deep: 0.4,
    legs: 0.6,
    neck: 0.26,
    leans: 44,
    head: 0.44,
    skull: 0.92,
    ears: 0.36,
    tail: 0.95,
    raised: 128,
    curl: 46,
    limb: 0.12,
  },
  pig: {
    long: 1.12,
    deep: 0.62,
    legs: 0.42,
    neck: 0.22,
    leans: 82,
    head: 0.46,
    skull: 0.76,
    ears: 0.34,
    tail: 0.24,
    raised: 96,
    curl: 110,
    limb: 0.15,
  },
  dragon: {
    long: 1.3,
    deep: 0.46,
    legs: 0.5,
    neck: 0.7,
    leans: 34,
    head: 0.56,
    skull: 0.48,
    ears: 0.26,
    horns: 0.42,
    tail: 1.1,
    raised: 62,
    curl: 14,
    limb: 0.14,
    wings: 1.4,
  },
} satisfies Record<string, BeastShape>;

/** Somebody on four legs, seen from the side. */
export function beast(shape: BeastShape = {}): Body {
  const {
    tall = 240,
    long = 1,
    deep = 0.42,
    legs = 0.6,
    neck = 0.4,
    leans = 45,
    head = 0.42,
    skull = 0.6,
    ears = 0.34,
    horns = 0,
    tail = 0.5,
    raised = 18,
    curl = -12,
    limb = 0.11,
    wings = 0,
  } = shape;
  const size = {
    leg: tall * legs,
    long: tall * long,
    deep: tall * deep,
    neck: tall * neck,
    head: tall * head,
    limb: tall * limb,
    ankle: tall * legs * 0.12,
    foot: tall * limb * 1.5,
  };
  const reachable = size.leg - size.ankle;
  const leg = (name: string, back: boolean): Leg => ({
    ids: [`${name}-thigh`, `${name}-shin`, `${name}-foot`],
    // Standing, the legs are a little bent, so there is something left for a long step.
    thigh: reachable * (back ? 0.54 : 0.53),
    shin: reachable * (back ? 0.54 : 0.5),
    ankle: size.ankle,
    ball: size.foot * 0.58,
    back,
  });
  const all = {
    'near-hind': leg('near-hind', true),
    'near-fore': leg('near-fore', false),
    'far-hind': leg('far-hind', true),
    'far-fore': leg('far-fore', false),
  };
  type Name = keyof typeof all;
  const NAMES = Object.keys(all) as Name[];
  const hip = size.long * 0.42;
  const high = size.head * skull;

  const oneLeg = (name: Name): Bone[] => {
    const { thigh, shin } = all[name];
    const hind = name.endsWith('hind');
    const x = (hind ? -hip : hip) + (name.startsWith('far') ? size.limb * 0.45 : 0);
    const thick = size.limb * (hind ? 1.7 : 1.35);
    return [
      {
        id: `${name}-thigh`,
        at: [x, -size.leg],
        box: { w: thick, h: thigh + size.limb, joint: [thick / 2, size.limb / 2] },
        shows: ['plain'],
      },
      {
        id: `${name}-shin`,
        parent: `${name}-thigh`,
        at: [0, thigh],
        box: { w: size.limb, h: shin + size.limb, joint: [size.limb / 2, size.limb / 2] },
        shows: ['plain'],
      },
      {
        id: `${name}-foot`,
        parent: `${name}-shin`,
        at: [0, shin],
        box: { w: size.foot, h: size.ankle * 1.5, joint: [size.foot * 0.38, size.ankle * 0.5] },
        shows: ['plain'],
      },
    ];
  };
  // The body hangs on its middle, over the legs.
  const middle: [number, number] = [0, -size.leg - size.deep * 0.35];
  const wing = (name: string, front: number): Bone[] =>
    wings > 0
      ? [
          {
            id: `${name}-wing`,
            parent: 'body',
            at: [size.long * 0.26, -size.deep * 0.3],
            front,
            box: {
              w: tall * wings,
              h: tall * wings * 0.5,
              joint: [tall * wings * 0.94, tall * wings * 0.12],
            },
            shows: ['folded', 'spread'],
          },
        ]
      : [];
  const bones: Bone[] = [
    ...wing('far', -1),
    ...oneLeg('far-hind'),
    ...oneLeg('far-fore'),
    {
      id: 'tail',
      parent: 'body',
      at: [-size.long * 0.56, -size.deep * 0.24],
      box: {
        w: size.limb * 0.9,
        h: tall * tail * 0.5 + size.limb * 0.9,
        joint: [size.limb * 0.45, size.limb * 0.45],
      },
      shows: ['plain'],
    },
    {
      id: 'tail-end',
      parent: 'tail',
      at: [0, tall * tail * 0.5],
      box: {
        w: size.limb * 1.1,
        h: tall * tail * 0.5 + size.limb * 0.9,
        joint: [size.limb * 0.55, size.limb * 0.45],
      },
      shows: ['plain'],
    },
    {
      id: 'neck',
      parent: 'body',
      at: [size.long * 0.46, -size.deep * 0.12],
      front: 7.5,
      box: {
        w: size.deep * 0.75,
        h: size.neck + size.deep * 0.5,
        joint: [size.deep * 0.375, size.neck + size.deep * 0.25],
      },
      shows: ['plain'],
    },
    { id: 'body', at: middle, front: 8, box: box(size.long * 1.25, size.deep * 1.08), shows: ['plain'] },
    {
      id: 'jaw',
      parent: 'head',
      at: [size.head * 0.14, high * 0.2],
      front: 8.5,
      box: { w: size.head * 0.6, h: high * 0.4, joint: [size.head * 0.06, high * 0.08] },
      shows: ['plain'],
    },
    {
      id: 'head',
      parent: 'neck',
      at: [0, -size.neck],
      front: 9,
      box: { w: size.head * 1.1, h: high, joint: [size.head * 0.3, high * 0.5] },
      shows: ['plain'],
    },
    {
      id: 'eyes',
      parent: 'head',
      at: [size.head * (0.12 + 0.18 * skull), -high * 0.14],
      front: 9.2,
      box: box(size.head * 0.26, size.head * 0.24),
      shows: ['open', 'shut', 'wide', 'half'],
    },
    {
      id: 'ears',
      parent: 'head',
      at: [-size.head * 0.06, -high * 0.36],
      front: 9.3,
      box: {
        w: size.head * ears * 0.8,
        h: size.head * ears,
        joint: [size.head * ears * 0.4, size.head * ears * 0.88],
      },
      shows: ['plain'],
    },
    ...(horns > 0
      ? [
          {
            id: 'horns',
            parent: 'head',
            at: [size.head * 0.08, -high * 0.42] as [number, number],
            front: 9.4,
            box: {
              w: size.head * horns,
              h: size.head * horns * 0.8,
              joint: [size.head * horns * 0.14, size.head * horns * 0.72] as [number, number],
            },
            shows: ['plain'],
          },
        ]
      : []),
    ...oneLeg('near-hind').map((bone) => ({ ...bone, front: 10 })),
    ...oneLeg('near-fore').map((bone) => ({ ...bone, front: 10 })),
    ...wing('near', 11),
  ];

  interface Act {
    /** Lower in front and behind, as parts of the leg. */
    fore?: number;
    hind?: number;
    neck?: number;
    head?: number;
    jaw?: number;
    ears?: number;
    tail?: number;
    eyes?: string;
    /** Degrees that the wings are raised. They are spread when there is a number. */
    wings?: number;
    /** A leg somewhere else than under the body: forward and up, as parts of the leg. */
    lifts?: Partial<Record<Name, [forward: number, up: number]>>;
  }
  /** The head keeps its direction in a neck that is bent, so it is turned back by as much. */
  const stands = -8;
  const act = ({
    fore = 0,
    hind = 0,
    neck: n = 0,
    head: h = 0,
    jaw = 0,
    ears = 0,
    tail: t = 0,
    eyes,
    wings: raise,
    lifts = {},
  }: Act): Pose => {
    const oneWing = (name: string, less: number): Pose =>
      raise === undefined ? {} : { [`${name}-wing`]: { shows: 'spread', turn: neat(raise * less - tilt) } };
    const [f, b] = [fore * size.leg, hind * size.leg];
    const tilt = Math.atan2(f - b, 2 * hip) / (PI / 180);
    return over(
      ...NAMES.map((name) => {
        const down = name.endsWith('hind') ? b : f;
        const [x, up] = lifts[name] ?? [0, 0];
        return reach(all[name], x * size.leg, size.leg - down - size.ankle - up * size.leg, up * 60, down);
      }),
      {
        body: { y: neat((f + b) / 2), turn: neat(tilt) },
        neck: { turn: neat(leans + n - tilt) },
        head: { turn: neat(-leans - n + h - stands) },
        jaw: { turn: jaw },
        ears: { turn: ears },
        tail: { turn: neat(raised + t - tilt) },
        'tail-end': { turn: neat(curl + t * 0.7) },
        ...(eyes && { eyes: { shows: eyes } }),
      },
      oneWing('near', 1),
      oneWing('far', 0.86),
    );
  };

  const goes = (
    ms: number,
    gait: Omit<Gait, 'legs'>,
    phases: Record<Name, number>,
    nod: number,
    stretch = 0,
  ): Move => {
    const { poses, drops } = steps({
      ...gait,
      height: size.leg,
      push: 46,
      heel: 6,
      legs: NAMES.map((name) => ({ leg: all[name], phase: phases[name] })),
    });
    return rounds(
      ms,
      poses.map((pose, i) => {
        const t = i / FRAMES;
        const drop = drops[i] as number;
        const beat = wave(2 * t);
        return over(pose, {
          body: { y: neat(drop), turn: neat(0.8 * beat) },
          neck: { turn: neat(leans + stretch + nod * beat) },
          head: { turn: neat(-leans - stretch - stands - nod * 0.6 * wave(2 * t - 0.12)) },
          ears: { turn: neat(-4 * wave(2 * t - 0.2)) },
          tail: { turn: neat(raised + stretch * 0.9 + 6 * wave(t) + 3 * wave(2 * t)) },
          'tail-end': { turn: neat(curl + 10 * wave(t - 0.16) + 4 * wave(2 * t - 0.2)) },
        });
      }),
    );
  };
  const part = (n: number) => size.leg * n;
  const walk = { stride: part(1.35), duty: 0.65, lift: part(0.12), rolls: 0.6 };
  /** Everything is measured from the way it stands, so a move that says nothing about a part leaves it there. */
  const told = (ms: number, frames: [number, Act][], more: Partial<Move> = {}): Move =>
    played({ ...more, ms, frames }, act);
  const down = within(leans + 78, 0, 128) - leans;
  const lying: Act = {
    fore: 0.7,
    hind: 0.7,
    neck: 4,
    tail: 30,
    lifts: {
      'near-hind': [0.34, 0],
      'far-hind': [0.34, 0],
      'near-fore': [0.86, 0],
      'far-fore': [0.82, 0],
    },
  };
  /** How far the neck bends until the chin of somebody who lies is on the ground. */
  const shoulder = size.leg * 0.3 + size.deep * 0.47;
  const chin = Math.acos(within((high * 0.5 - shoulder) / size.neck, -0.7, 1)) / (PI / 180) - leans;
  const asleep = (up: number): Act => ({
    ...lying,
    fore: 0.7 - up * 0.02,
    hind: 0.7 - up * 0.02,
    neck: chin - up * 2,
    head: -4,
    tail: 24,
    ears: -20,
    eyes: 'shut',
  });
  /** In the air, with the legs under it. */
  const above = (up: number, raise: number, more: Act = {}): Act => ({
    fore: -up,
    hind: -up * 0.92,
    neck: 10,
    head: 4,
    tail: 26,
    wings: raise,
    lifts: {
      'near-hind': [-0.34, up + 0.12],
      'far-hind': [-0.28, up + 0.16],
      'near-fore': [0.12, up + 0.36],
      'far-fore': [0.18, up + 0.4],
    },
    ...more,
  });

  return {
    tall: tall + size.neck * 0.8,
    stride: walk.stride,
    // Hind, fore, hind, fore: as most animals walk.
    lands: [0, 0.25, 0.5, 0.75],
    ...fromStanding(act({}), bones, {
      walk: goes(1200, walk, { 'near-hind': 0, 'near-fore': 0.75, 'far-hind': 0.5, 'far-fore': 0.25 }, 3),
      // The legs that are across from each other go together.
      trot: goes(
        700,
        { stride: part(1.8), duty: 0.46, lift: part(0.2), bob: part(0.05) },
        { 'near-hind': 0, 'far-fore': 0.02, 'far-hind': 0.5, 'near-fore': 0.52 },
        2,
      ),
      run: goes(
        480,
        { stride: part(3), duty: 0.3, lift: part(0.3), bob: part(0.1) },
        { 'near-hind': 0, 'far-hind': 0.9, 'near-fore': 0.6, 'far-fore': 0.48 },
        6,
        14,
      ),
      rest: told(
        4200,
        [
          [0, {}],
          [0.2, { neck: 1.5, tail: 10 }],
          [0.45, { neck: 2, head: 1, tail: -8, ears: 6 }],
          [0.7, { neck: 1, tail: 9 }],
          [1, {}],
        ],
        { loop: true },
      ),
      grazes: told(
        3200,
        [
          [0, { neck: down, head: 26 }],
          [0.25, { neck: down - 3, head: 22, jaw: 10 }],
          [0.5, { neck: down, head: 26, ears: 8 }],
          [0.75, { neck: down - 3, head: 23, jaw: 10, tail: 14 }],
          [1, { neck: down, head: 26 }],
        ],
        { loop: true },
      ),
      eats: told(
        1800,
        [
          [0, {}],
          [0.3, { neck: down, head: 24, jaw: 16 }],
          [0.4, { neck: down - 2, head: 20, jaw: 2 }],
          [0.65, { neck: 6, jaw: 12 }],
          [0.75, { neck: 4, jaw: 0 }],
          [0.85, { neck: 4, jaw: 10 }],
          [1, {}],
        ],
        { at: 0.4 },
      ),
      sniffs: told(1900, [
        [0, {}],
        [0.3, { neck: 34, head: -6 }],
        [0.42, { neck: 36, head: -12, ears: -8 }],
        [0.54, { neck: 34, head: -4 }],
        [0.68, { neck: 36, head: -12, ears: -8 }],
        [1, {}],
      ]),
      nods: told(1100, [
        [0, {}],
        [0.25, { neck: 10, head: 14 }],
        [0.5, { neck: -3, head: -6 }],
        [0.72, { neck: 7, head: 10 }],
        [1, {}],
      ]),
      shakes: told(900, [
        [0, {}],
        [0.15, { neck: 8, head: 10, ears: 40 }],
        [0.32, { neck: 4, head: -10, ears: -40 }],
        [0.49, { neck: 8, head: 10, ears: 40 }],
        [0.66, { neck: 4, head: -8, ears: -30 }],
        [1, {}],
      ]),
      calls: told(
        1500,
        [
          [0, {}],
          [0.15, { neck: 6, head: 6 }],
          [0.35, { neck: -8, head: -24, jaw: 26, ears: -16, eyes: 'shut' }],
          [0.7, { neck: -6, head: -22, jaw: 22, ears: -16, eyes: 'shut' }],
          [1, {}],
        ],
        { at: 0.3 },
      ),
      rears: told(1700, [
        [0, {}],
        [0.12, { fore: 0.12, neck: 8, ears: -10 }],
        [
          0.36,
          {
            fore: -0.8,
            hind: 0.14,
            neck: -16,
            head: -6,
            jaw: 18,
            ears: -24,
            tail: -10,
            eyes: 'wide',
            lifts: { 'near-fore': [0.42, 0.95], 'far-fore': [0.62, 1.2] },
          },
        ],
        [
          0.6,
          {
            fore: -0.74,
            hind: 0.14,
            neck: -12,
            head: -2,
            jaw: 10,
            ears: -24,
            tail: -14,
            eyes: 'wide',
            lifts: { 'near-fore': [0.6, 1.14], 'far-fore': [0.4, 0.9] },
          },
        ],
        [0.8, { fore: 0.16, neck: 12, ears: -10 }],
        [1, {}],
      ]),
      starts: told(900, [
        [0, {}],
        [0.2, { fore: -0.02, hind: 0.12, neck: -18, head: -10, ears: 22, tail: -30, eyes: 'wide' }],
        [0.6, { hind: 0.08, neck: -14, head: -6, ears: 18, tail: -20, eyes: 'wide' }],
        [1, {}],
      ]),
      paws: told(1500, [
        [0, { neck: 26, head: 24 }],
        [0.2, { neck: 28, head: 28, lifts: { 'near-fore': [0.22, 0.24] } }],
        [0.36, { neck: 30, head: 30, lifts: { 'near-fore': [-0.26, 0.02] } }],
        [0.55, { neck: 28, head: 28, lifts: { 'near-fore': [0.22, 0.24] } }],
        [0.72, { neck: 30, head: 30, lifts: { 'near-fore': [-0.26, 0.02] } }],
        [1, { neck: 26, head: 24 }],
      ]),
      butts: told(
        900,
        [
          [0, {}],
          [0.25, { hind: 0.08, neck: -6, head: 16 }],
          [0.5, { fore: 0.12, neck: 34, head: 40, tail: -30 }],
          [0.65, { fore: 0.06, neck: 10, head: 8 }],
          [1, {}],
        ],
        { at: 0.5 },
      ),
      sits: told(
        1100,
        [
          [0, {}],
          [0.3, { hind: 0.2, neck: 6 }],
          [
            1,
            {
              hind: 0.62,
              neck: -16,
              head: -2,
              tail: 26,
              lifts: { 'near-hind': [0.3, 0], 'far-hind': [0.3, 0] },
            },
          ],
        ],
        { stays: true },
      ),
      lies: told(
        1700,
        [
          [0, {}],
          [0.4, { fore: 0.45, hind: 0.1, neck: 10 }],
          [
            0.75,
            { fore: 0.62, hind: 0.5, neck: 6, lifts: { 'near-hind': [0.24, 0], 'far-hind': [0.24, 0] } },
          ],
          [1, lying],
        ],
        { stays: true },
      ),
      sleeps: told(
        4800,
        [
          [0, asleep(0)],
          [0.45, asleep(1)],
          [1, asleep(0)],
        ],
        { loop: true },
      ),
      ...(wings > 0 && {
        flaps: told(1500, [
          [0, {}],
          [0.15, { fore: 0.08, hind: 0.08 }],
          [0.32, { fore: -0.02, neck: -8, wings: 70 }],
          [0.5, { neck: -4, wings: -14 }],
          [0.68, { fore: -0.02, neck: -8, wings: 64 }],
          [0.84, { wings: 6 }],
          [1, {}],
        ]),
        flies: rounds(
          900,
          Array.from({ length: FRAMES + 1 }, (_, i) => {
            const t = i / FRAMES;
            // It comes up when the wings go down.
            return act(
              above(0.95 - 0.09 * wave(t + 0.2), 26 + 46 * cos(2 * PI * t), { tail: 24 + 5 * wave(t) }),
            );
          }),
        ),
      }),
    }),
    moods: {
      glad: { ears: { turn: -4 }, tail: { turn: 16 }, eyes: { shows: 'half' } },
      cross: { ears: { turn: -46 }, neck: { turn: 14 }, head: { turn: 10 }, eyes: { shows: 'half' } },
      sad: {
        ears: { turn: -30 },
        neck: { turn: 20 },
        head: { turn: 6 },
        tail: { turn: -12 },
        eyes: { shows: 'half' },
      },
      afraid: { ears: { turn: -52 }, neck: { turn: -8 }, tail: { turn: -18 }, eyes: { shows: 'wide' } },
      amazed: { ears: { turn: 12 }, neck: { turn: -6 }, eyes: { shows: 'wide' } },
    },
    talk: { part: 'jaw', turns: [15, 5, 20, 0, 11, 2] },
    blink: { eyes: { shows: 'shut' } },
    idles: { moves: ['shakes', 'sniffs'], every: [7000, 18000] },
  };
}

export interface BirdShape {
  /** Units from the ground to the top of the head. */
  tall?: number;
  /** The body from the breast to the tail, the legs and the neck, as parts of that. */
  body?: number;
  legs?: number;
  neck?: number;
  head?: number;
  beak?: number;
  tail?: number;
  /** How upright it stands, in degrees: 10 for a duck, 60 for an owl. */
  upright?: number;
}

export const BIRDS = {
  hen: { body: 0.72, legs: 0.26, neck: 0.3, head: 0.2, beak: 0.1, tail: 0.34, upright: 18 },
  crow: { body: 0.78, legs: 0.2, neck: 0.12, head: 0.28, beak: 0.2, tail: 0.4, upright: 30 },
  owl: { body: 0.66, legs: 0.18, neck: 0.02, head: 0.44, beak: 0.08, tail: 0.14, upright: 60 },
  goose: { body: 0.62, legs: 0.2, neck: 0.44, head: 0.17, beak: 0.13, tail: 0.18, upright: 14 },
  heron: { body: 0.36, legs: 0.42, neck: 0.36, head: 0.12, beak: 0.2, tail: 0.14, upright: 34 },
} satisfies Record<string, BirdShape>;

/** Somebody with wings, on two legs that bend backwards. */
export function bird(shape: BirdShape = {}): Body {
  const {
    tall = 120,
    body = 0.7,
    legs = 0.24,
    neck = 0.2,
    head = 0.24,
    beak = 0.14,
    tail = 0.35,
    upright = 25,
  } = shape;
  const size = {
    long: tall * body,
    deep: tall * body * 0.58,
    leg: tall * legs,
    neck: tall * neck,
    head: tall * head,
    beak: tall * beak,
    limb: tall * 0.045,
    ankle: tall * 0.02,
    foot: tall * 0.16,
  };
  // The hip is inside the body, so there is more leg than one sees.
  const hip = size.leg + size.deep * 0.3;
  const leg = (name: string): Leg => ({
    ids: [`${name}-thigh`, `${name}-shin`, `${name}-foot`],
    thigh: (hip - size.ankle) * 0.53,
    shin: (hip - size.ankle) * 0.53,
    ankle: size.ankle,
    ball: size.foot * 0.64,
    back: true,
  });
  const [near, far] = [leg('near'), leg('far')];
  const bony = (length: number): Bone['box'] => ({
    w: size.limb,
    h: length + size.limb,
    joint: [size.limb / 2, size.limb / 2],
  });
  const oneLeg = ({ ids, thigh, shin }: Leg, x: number): Bone[] => [
    { id: ids[0], at: [x, -hip], box: bony(thigh), shows: ['plain'] },
    { id: ids[1], parent: ids[0], at: [0, thigh], box: bony(shin), shows: ['plain'] },
    {
      id: ids[2],
      parent: ids[1],
      at: [0, shin],
      box: { w: size.foot, h: size.ankle * 2.4, joint: [size.foot * 0.3, size.ankle * 1.2] },
      shows: ['plain'],
    },
  ];
  const wing = (name: string): Bone => ({
    id: `${name}-wing`,
    parent: 'body',
    at: [size.long * 0.2, -size.deep * 0.2],
    box: { w: size.long * 0.95, h: size.deep * 0.75, joint: [size.long * 0.86, size.deep * 0.2] },
    shows: ['folded', 'spread'],
  });
  const bones: Bone[] = [
    wing('far'),
    ...oneLeg(far, size.limb),
    ...oneLeg(near, 0),
    {
      id: 'tail',
      parent: 'body',
      at: [-size.long * 0.42, 0],
      box: { w: tall * tail, h: size.deep * 0.4, joint: [tall * tail * 0.92, size.deep * 0.2] },
      shows: ['plain'],
    },
    {
      id: 'neck',
      parent: 'body',
      at: [size.long * 0.34, -size.deep * 0.12],
      box: {
        w: size.head * 0.8,
        h: size.neck + size.head * 0.7,
        joint: [size.head * 0.4, size.neck + size.head * 0.35],
      },
      shows: ['plain'],
    },
    { id: 'body', at: [0, -hip - size.deep * 0.1], box: box(size.long * 1.05, size.deep), shows: ['plain'] },
    {
      id: 'beak',
      parent: 'head',
      at: [size.head * 0.42, 0],
      box: { w: size.beak * 1.1, h: size.beak * 0.8, joint: [size.beak * 0.1, size.beak * 0.4] },
      shows: ['shut', 'open'],
    },
    {
      id: 'head',
      parent: 'neck',
      at: [0, -size.neck],
      box: box(size.head, size.head * 0.95),
      shows: ['plain'],
    },
    {
      id: 'eyes',
      parent: 'head',
      at: [size.head * 0.14, -size.head * 0.08],
      box: box(size.head * 0.3, size.head * 0.3),
      shows: ['open', 'shut', 'wide', 'half'],
    },
    wing('near'),
  ];

  interface Act {
    lean?: number;
    neck?: number;
    head?: number;
    beak?: string;
    /** Degrees that the wings are raised. They are spread when there is a number. */
    wings?: number;
    tail?: number;
    drop?: number;
    /** Off the ground, as a part of the height. */
    up?: number;
    eyes?: string;
  }
  const rise = 18;
  const act = ({
    lean = 0,
    neck: n = 0,
    head: h = 0,
    beak: b,
    wings,
    tail: t = 0,
    drop = 0,
    up = 0,
    eyes,
  }: Act): Pose => {
    const turn = -upright + lean;
    const [down, air] = [drop * hip, up * tall];
    const legsAt = (one: Leg): Pose => {
      const pose = reach(
        one,
        air > 0 ? -size.leg * 0.5 : 0,
        hip - down - size.ankle - (air > 0 ? hip * 0.2 : 0),
        air > 0 ? 50 : 0,
        down - air,
      );
      return pose;
    };
    const wing = (name: string, less: number): Pose =>
      wings === undefined ? {} : { [`${name}-wing`]: { shows: 'spread', turn: neat(wings * less - turn) } };
    return over(legsAt(near), legsAt(far), {
      body: { turn, y: neat(down - air) },
      neck: { turn: neat(rise + n - turn) },
      head: { turn: neat(-rise - n + h) },
      tail: { turn: t },
      ...(b && { beak: { shows: b } }),
      ...(eyes && { eyes: { shows: eyes } }),
      ...wing('near', 1),
      ...wing('far', 0.86),
    });
  };
  const told = (ms: number, frames: [number, Act][], more: Partial<Move> = {}): Move =>
    played({ ...more, ms, frames }, act);
  const stride = hip * 1.5;
  const walk = steps({
    legs: [
      { leg: near, phase: 0 },
      { leg: far, phase: 0.5 },
    ],
    height: hip,
    stride,
    duty: 0.6,
    lift: hip * 0.22,
    rolls: 0.5,
    push: 40,
    heel: 4,
  });
  const flap = (t: number, high: number, low: number) => low + (high - low) * (0.5 + 0.5 * cos(2 * PI * t));
  const reaches = size.neck + size.long * 0.35;
  const ground = within((hip / max(reaches, 1)) * 100, 70, 150);
  return {
    tall,
    stride,
    lands: [0, 0.5],
    ...fromStanding(act({}), bones, {
      // The head stays behind in the air and then catches up, twice in a round.
      walk: rounds(
        760,
        walk.poses.map((pose, i) => {
          const t = ((i / FRAMES) * 2) % 1;
          const behind = t < 0.65 ? t / 0.65 : 1 - (t - 0.65) / 0.35;
          const n = 12 - 26 * behind;
          return over(pose, {
            body: { y: neat(walk.drops[i] as number), turn: -upright },
            neck: { turn: neat(rise + n + upright) },
            head: { turn: neat(-rise - n) },
            tail: { turn: neat(3 * wave(i / FRAMES)) },
          });
        }),
      ),
      flies: rounds(
        420,
        Array.from({ length: FRAMES + 1 }, (_, i) => {
          const t = i / FRAMES;
          return act({
            lean: upright - 6,
            neck: 40,
            head: -6,
            wings: flap(t, 74, -52),
            up: 0.3 - 0.035 * wave(t + 0.2),
            tail: 4 * wave(t),
          });
        }),
      ),
      rest: told(
        3000,
        [
          [0, {}],
          [0.3, { neck: 3, head: -2 }],
          [0.6, { neck: -2, head: 3, tail: 3 }],
          [1, {}],
        ],
        { loop: true },
      ),
      pecks: told(
        1500,
        [
          [0, {}],
          [0.2, { lean: 34, neck: ground * 0.7, head: 20 }],
          [0.3, { lean: 40, neck: ground, head: 24 }],
          [0.42, { lean: 34, neck: ground * 0.75, head: 20, beak: 'open' }],
          [0.54, { lean: 40, neck: ground, head: 24 }],
          [0.7, { lean: 20, neck: 30, head: 6 }],
          [1, {}],
        ],
        { at: 0.3 },
      ),
      nods: told(800, [
        [0, {}],
        [0.25, { neck: 16, head: 14 }],
        [0.5, {}],
        [0.72, { neck: 12, head: 12 }],
        [1, {}],
      ]),
      calls: told(
        1300,
        [
          [0, {}],
          [0.15, { lean: 8, neck: 6 }],
          [0.35, { lean: -8, neck: -12, head: -16, beak: 'open', tail: 10 }],
          [0.7, { lean: -6, neck: -10, head: -14, beak: 'open', tail: 8 }],
          [1, {}],
        ],
        { at: 0.3 },
      ),
      flaps: told(1100, [
        [0, {}],
        [0.14, { lean: 6, drop: 0.1 }],
        [0.28, { lean: -10, wings: 66 }],
        [0.42, { lean: -4, wings: -24 }],
        [0.56, { lean: -10, wings: 62 }],
        [0.7, { lean: -4, wings: -20 }],
        [0.82, { wings: 20 }],
        [1, {}],
      ]),
      hops: told(620, [
        [0, {}],
        [0.2, { drop: 0.22, lean: 8 }],
        [0.5, { up: 0.14, lean: -4 }],
        [0.78, { drop: 0.18, lean: 6 }],
        [1, {}],
      ]),
      looks: told(1500, [
        [0, {}],
        [0.12, { head: -22, neck: -4 }],
        [0.45, { head: -22, neck: -4 }],
        [0.55, { head: 16, neck: 6 }],
        [0.88, { head: 16, neck: 6 }],
        [1, {}],
      ]),
      sleeps: told(
        4200,
        [
          [0, { drop: 0.1, lean: 3, neck: -20, head: 34, eyes: 'shut' }],
          [0.45, { drop: 0.08, lean: 2, neck: -18, head: 32, eyes: 'shut' }],
          [1, { drop: 0.1, lean: 3, neck: -20, head: 34, eyes: 'shut' }],
        ],
        { loop: true },
      ),
      starts: told(900, [
        [0, {}],
        [0.15, { drop: 0.2, eyes: 'wide' }],
        [0.35, { up: 0.1, wings: 60, lean: -14, beak: 'open', eyes: 'wide' }],
        [0.55, { up: 0.04, wings: -20, lean: -10, beak: 'open', eyes: 'wide' }],
        [0.75, { neck: -10, eyes: 'wide' }],
        [1, {}],
      ]),
    }),
    moods: {
      glad: { tail: { turn: 10 }, eyes: { shows: 'half' } },
      cross: { neck: { turn: 14 }, head: { turn: 4 }, eyes: { shows: 'half' }, tail: { turn: -8 } },
      sad: { neck: { turn: 12 }, head: { turn: 12 }, eyes: { shows: 'half' }, tail: { turn: -12 } },
      afraid: { neck: { turn: -14 }, eyes: { shows: 'wide' } },
      amazed: { neck: { turn: -8 }, head: { turn: -6 }, eyes: { shows: 'wide' } },
    },
    talk: { part: 'beak', shows: ['open', 'shut'] },
    blink: { eyes: { shows: 'shut' } },
    idles: { moves: ['looks', 'flaps', 'nods'], every: [4000, 12000] },
  };
}
