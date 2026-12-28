import {
  ankleAt,
  type Body,
  type Bone,
  box,
  FRAMES,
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
import type { Bend, Move, Pose } from './puppet';

const { cos, max, PI } = Math;

export interface PersonShape {
  /** Units from the ground to the top of the head. */
  tall?: number;
  /** How many heads high somebody is: 7 is natural, 5 is drawn, 3.5 is a child or a joke. */
  heads?: number;
  /** The legs, as a part of the height. */
  legs?: number;
  /** The body from side to side, as a part of the height. */
  wide?: number;
  /** In a long gown, robe or skirt. The legs are not seen, only the tips of the feet. */
  gown?: boolean;
  /** Tells how somebody walks: 1 is ordinary, less is careful, more is proud. */
  step?: number;
  /** What only this one does, or does in another way than everybody: a yawn, a salute, a very deep bow. */
  acts?: Record<string, ActMove>;
  /** What only this one feels, or shows in another way than everybody: smug, sleepy, a very cold anger. */
  feels?: Record<string, Feeling>;
}

/** A feeling, as it is seen in a face. */
export interface Feeling {
  /** How high the brows are: 1 is as high as they go, and -1 is right over the eyes. */
  brows?: number;
  /** How the brows slant, in degrees: more is angrier, and less than 0 is worried. */
  slant?: number;
  mouth?: string;
  eyes?: string;
  /** How the head is held, in degrees: more looks down, and less than 0 is haughty. */
  head?: number;
}

/** What an arm does: how far forward the upper arm goes, how far the elbow and the wrist are bent, in degrees. */
type Arm = [upper: number, elbow: number, wrist?: number];

/** A position in the words of whoever plays it. Lengths are parts of the leg. */
export interface Act {
  /** The hips are lower, and forward. */
  drop?: number;
  shift?: number;
  lean?: number;
  head?: number;
  near?: Arm;
  far?: Arm;
  /** How far in front of the hips the feet are. Where they stand without this. */
  feet?: [near: number, far: number];
  /** Feet in the air, as parts of the leg. */
  up?: [near: number, far: number];
  nearHand?: string;
  farHand?: string;
  /** How far the legs lie on the ground in front, 0 to 1. Only a gown has to know. */
  out?: number;
  /** Seen from the front, the lower arms go out to the sides and not across the body. */
  open?: boolean;
  /** Anything else, by the names of the parts. */
  and?: Pose;
}

/** A move told in positions, each with its moment from 0 to 1. What is between them follows by itself. */
export type ActMove = Omit<Move, 'frames'> & { frames: [at: number, act: Act][] };

const HANDS = ['open', 'fist', 'point'];
export const EYES = ['open', 'shut', 'wide', 'half'];
export const MOUTHS = ['plain', 'smile', 'frown', 'grin', 'small', 'a', 'o', 'e'];

/** Feelings, for everybody with brows, eyes and a mouth. Up is negative. */
function moodsFor(
  face: number,
  view: 'side' | 'front',
  own: Record<string, Feeling> = {},
): Record<string, Pose> {
  const mood = (y: number, turn: number, mouth: string, eyes = 'open', head = 0): Pose => ({
    brows: { y: neat(y * face), ...(view === 'side' && { turn }) },
    mouth: { shows: mouth },
    ...(eyes !== 'open' && { eyes: { shows: eyes } }),
    ...(head !== 0 && { head: { turn: head } }),
  });
  return {
    glad: mood(-0.05, -4, 'smile'),
    merry: mood(-0.08, -6, 'grin', 'half', -3),
    cross: mood(0.06, 14, 'frown', 'half', 3),
    sad: mood(-0.02, -14, 'frown', 'half', 8),
    afraid: mood(-0.1, -12, 'o', 'wide', -4),
    amazed: mood(-0.14, 0, 'o', 'wide', -3),
    sly: mood(0.03, 8, 'smile', 'half', 4),
    proud: mood(-0.07, 2, 'small', 'half', -8),
    ...Object.fromEntries(
      Object.entries(own).map(([name, { brows = 0, slant = 0, mouth = 'plain', eyes, head }]) => [
        name,
        mood(brows * (brows > 0 ? -0.14 : -0.06), slant, mouth, eyes, head),
      ]),
    ),
  };
}

/** Somebody on two legs, seen from the side, from the front and from behind. */
export function person(shape: PersonShape = {}): Body {
  const {
    tall = 330,
    heads = 5.2,
    legs = 0.47,
    wide = 0.27,
    gown = false,
    step = 1,
    acts: own,
    feels,
  } = shape;
  const size = {
    head: tall / heads,
    leg: tall * legs,
    ankle: tall * 0.045,
    foot: tall * 0.14,
    wide: tall * wide,
    limb: tall * 0.075,
    upper: tall * 0.165,
    fore: tall * 0.15,
    hand: tall * 0.075,
  };
  const torso = tall - size.leg - size.head * 0.92;
  const thigh = (size.leg - size.ankle) * 0.5;
  const shin = size.leg - size.ankle - thigh;
  const leg = (side: 'near' | 'far'): Leg => ({
    ids: [`${side}-thigh`, `${side}-shin`, `${side}-foot`],
    thigh,
    shin,
    ankle: size.ankle,
    ball: size.foot * 0.55,
  });
  const [near, far] = [leg('near'), leg('far')];

  const bones = (view: 'side' | 'front' | 'back'): Bone[] => {
    const flat = view !== 'side';
    const apart = flat ? size.wide * 0.24 : tall * 0.012;
    const shoulder = flat ? size.wide * 0.5 : tall * 0.015;
    const { limb } = size;
    const long = (length: number, w: number): Bone['box'] => ({ w, h: length + w, joint: [w / 2, w / 2] });
    const oneLeg = (side: 'near' | 'far', x: number): Bone[] =>
      gown
        ? []
        : [
            { id: `${side}-thigh`, at: [x, -size.leg], box: long(thigh, limb * 1.25), shows: ['plain'] },
            {
              id: `${side}-shin`,
              parent: `${side}-thigh`,
              at: [0, thigh],
              box: long(shin, limb),
              shows: ['plain'],
            },
            foot(side, `${side}-shin`, [0, shin]),
          ];
    const foot = (side: string, parent: string | undefined, at: [number, number]): Bone => ({
      id: `${side}-foot`,
      parent,
      at,
      box: flat
        ? { w: limb * 1.35, h: size.ankle * 1.6, joint: [limb * 0.675, size.ankle * 0.6] }
        : { w: size.foot, h: size.ankle * 1.6, joint: [size.foot * 0.3, size.ankle * 0.6] },
      shows: ['plain'],
    });
    const oneArm = (side: 'near' | 'far', x: number): Bone[] => [
      {
        id: `${side}-arm`,
        parent: 'body',
        at: [x, -torso + limb * 0.75],
        box: long(size.upper, limb),
        shows: ['plain'],
      },
      {
        id: `${side}-forearm`,
        parent: `${side}-arm`,
        at: [0, size.upper],
        box: long(size.fore, limb * 0.85),
        shows: ['plain'],
      },
      {
        id: `${side}-hand`,
        parent: `${side}-forearm`,
        at: [0, size.fore],
        box: { w: size.hand * 1.3, h: size.hand * 1.4, joint: [size.hand * 0.65, size.hand * 0.2] },
        shows: HANDS,
      },
    ];
    const { head } = size;
    const forward = view === 'side' ? head * 0.17 : 0;
    const face: Bone[] =
      view === 'back'
        ? []
        : [
            {
              id: 'eyes',
              parent: 'head',
              at: [forward, -head * 0.5],
              box: box(head * 0.62, head * 0.26),
              shows: EYES,
            },
            {
              id: 'brows',
              parent: 'head',
              at: [forward, -head * 0.69],
              box: box(head * 0.66, head * 0.16),
              shows: ['plain'],
            },
            {
              id: 'mouth',
              parent: 'head',
              at: [forward, -head * 0.23],
              box: box(head * 0.44, head * 0.3),
              shows: MOUTHS,
            },
          ];
    const skirt: Bone[] = gown
      ? [
          foot('far', undefined, [flat ? apart : tall * 0.05, -size.ankle]),
          foot('near', undefined, [flat ? -apart : -tall * 0.05, -size.ankle]),
          {
            id: 'skirt',
            at: [0, -size.leg],
            box: { w: size.wide * 1.7, h: size.leg + limb * 0.4, joint: [size.wide * 0.85, limb * 0.6] },
            shows: ['plain'],
          },
        ]
      : [];
    return [
      ...(flat ? [] : oneArm('far', shoulder)),
      ...oneLeg('far', apart),
      ...oneLeg('near', -apart),
      ...skirt,
      ...(flat && view === 'back' ? [...oneArm('far', shoulder), ...oneArm('near', -shoulder)] : []),
      {
        id: 'body',
        at: [0, -size.leg],
        box: {
          w: size.wide * (flat ? 1.15 : 1),
          h: torso + limb * 0.9,
          joint: [(size.wide * (flat ? 1.15 : 1)) / 2, torso],
        },
        shows: ['plain'],
      },
      {
        id: 'head',
        parent: 'body',
        at: [view === 'side' ? tall * 0.012 : 0, -torso + head * 0.06],
        box: { w: head * 1.15, h: head * 1.12, joint: [head * 0.575, head * 1.04] },
        shows: ['plain'],
      },
      ...face,
      ...(flat && view !== 'back' ? [...oneArm('far', shoulder), ...oneArm('near', -shoulder)] : []),
      ...(flat ? [] : oneArm('near', -shoulder)),
    ];
  };

  /** A gown hangs down, and goes along with the legs of somebody who sits on the ground or lies. */
  const skirtFrom = (x: number, down: number, feet: number, drop: number, out: number): Bend => {
    const wide = 1 - 0.56 * out;
    const hip = size.leg - down;
    const [ax, ay] = [(feet - x) * out, hip - size.wide * 0.85 * wide * out];
    return {
      x: neat(x),
      y: neat(down),
      turn: neat((-Math.atan2(ax, Math.max(ay, size.leg * 0.02)) * 180) / Math.PI),
      tall: neat(out === 0 ? 1 - drop * 0.95 : Math.hypot(ax, ay) / size.leg),
      wide: neat(wide),
    };
  };

  /** From the words of an actor to the turns of the parts. */
  const side = ({
    drop = 0,
    shift = 0,
    lean = 0,
    head = 0,
    near: n,
    far: f,
    feet,
    up,
    nearHand,
    farHand,
    out = 0,
    and = {},
  }: Act): Pose => {
    const down = drop * size.leg;
    const x = shift * size.leg;
    const moved = drop !== 0 || shift !== 0 || feet !== undefined || up !== undefined;
    const [fn, ff] = feet ?? [0, 0];
    const legsTo = (one: Leg, foot: number, raised: number): Pose => {
      if (gown) return { [one.ids[2]]: { x: neat(foot * size.leg), y: neat(-raised * size.leg) } };
      const pose = reach(one, foot * size.leg - x, size.leg - down - size.ankle - raised * size.leg, 0, down);
      return { ...pose, [one.ids[0]]: { ...pose[one.ids[0]], x: neat(x) } };
    };
    const arm = (name: 'near' | 'far', bent: Arm | undefined, hand: string | undefined): Pose =>
      bent === undefined && hand === undefined
        ? {}
        : {
            [`${name}-arm`]: { turn: -(bent?.[0] ?? 0) },
            [`${name}-forearm`]: { turn: -(bent?.[1] ?? 0) },
            [`${name}-hand`]: { turn: -(bent?.[2] ?? 0), ...(hand && { shows: hand }) },
          };
    return over(
      moved ? { ...legsTo(near, fn, up?.[0] ?? 0), ...legsTo(far, ff, up?.[1] ?? 0) } : {},
      gown && moved ? { skirt: skirtFrom(x, down, ((fn + ff) / 2) * size.leg, drop, out) } : {},
      { body: { turn: lean, x: neat(x), y: neat(down) }, ...(head !== 0 && { head: { turn: head } }) },
      arm('near', n, nearHand),
      arm('far', f, farHand),
      and,
    );
  };

  /** The same seen from the front or from behind: arms go out to the sides, and somebody who leans gets shorter. */
  const flat =
    (view: 'front' | 'back') =>
    ({ drop = 0, lean = 0, head = 0, near: n, far: f, nearHand, farHand, and = {}, open }: Act): Pose => {
      const down = drop * size.leg;
      const bend = Math.abs(lean) / 90;
      const arm = (
        name: 'near' | 'far',
        out: 1 | -1,
        bent: Arm | undefined,
        hand: string | undefined,
      ): Pose => {
        if (bent === undefined && hand === undefined) return {};
        const [upper, elbow, wrist = 0] = bent ?? [0, 0];
        // What goes forward is seen as shorter, and what goes up is seen as up.
        const raised = upper > 95;
        return {
          [`${name}-arm`]: { turn: neat(out * (raised ? upper : upper * 0.45)) },
          [`${name}-forearm`]: { turn: neat(out * (raised || open ? elbow : -elbow * 1.15)) },
          [`${name}-hand`]: { turn: neat(out * -wrist), ...(hand && { shows: hand }) },
        };
      };
      const short = within(1 - drop, 0.3);
      const folded = (name: 'near' | 'far'): Pose => ({
        [`${name}-thigh`]: { y: neat(down), tall: neat(short) },
        [`${name}-shin`]: { y: neat(-thigh * (1 - short)), tall: neat(short) },
        [`${name}-foot`]: { y: neat(-shin * (1 - short)) },
      });
      const known = new Set(bones(view).map(({ id }) => id));
      return over(
        drop === 0
          ? {}
          : gown
            ? { skirt: { y: neat(down), tall: neat(short) } }
            : { ...folded('near'), ...folded('far') },
        { body: { y: neat(down), tall: neat(1 - bend * 0.5) } },
        {
          head: { y: neat(torso * bend * 0.5), ...(head !== 0 && { tall: neat(1 - Math.abs(head) / 200) }) },
        },
        arm('near', 1, n, nearHand),
        arm('far', -1, f, farHand),
        Object.fromEntries(Object.entries(and).filter(([id]) => known.has(id) && !/arm|hand/.test(id))),
      );
    };

  const flatOut = (breath: number, eyes?: string): Act => ({
    drop: 0.76,
    shift: -0.5,
    lean: -88,
    head: 6,
    near: [4 + 3 * breath, 12],
    far: [2 + 3 * breath, 10],
    feet: [0.45, 0.41],
    out: 1,
    and: { body: { wide: 1 + 0.035 * breath }, ...(eyes && { eyes: { shows: eyes } }) },
  });
  const acts: Record<string, ActMove> = {
    // A whole breath, and never quite still.
    rest: {
      ms: 3600,
      loop: true,
      frames: [
        [0, {}],
        [
          0.45,
          {
            near: [-2, 3],
            far: [2, 2],
            and: { body: { tall: 1.022 }, head: { y: neat(-tall * 0.005), turn: -0.6 } },
          },
        ],
        [1, {}],
      ],
    },
    // First a little the other way, then the thing itself, and then it settles.
    says: {
      ms: 1500,
      frames: [
        [0, {}],
        [0.12, { near: [-6, 4] }],
        [0.38, { near: [30, 62, 18], head: 2, lean: 1 }],
        [0.68, { near: [26, 54, -6], head: -1 }],
        [1, {}],
      ],
    },
    explains: {
      ms: 1900,
      frames: [
        [0, {}],
        [0.25, { near: [28, 66, 22], far: [24, 60, 18], lean: 2 }],
        [0.5, { open: true, near: [34, 48, -12], far: [18, 70, 10], head: 3 }],
        [0.75, { near: [24, 62, 14], far: [28, 52, -8] }],
        [1, {}],
      ],
    },
    points: {
      ms: 1500,
      at: 0.4,
      frames: [
        [0, {}],
        [0.14, { near: [-14, 28], lean: -2, nearHand: 'fist' }],
        [0.4, { near: [84, 4], lean: 4, head: -2, nearHand: 'point' }],
        [0.75, { near: [80, 6], lean: 3, nearHand: 'point' }],
        [1, {}],
      ],
    },
    gives: {
      ms: 1300,
      at: 0.5,
      frames: [
        [0, {}],
        [0.16, { near: [6, 60], nearHand: 'fist' }],
        [0.5, { near: [62, 24, -14], lean: 6, feet: [0.1, -0.08] }],
        [0.68, { near: [58, 26, -14], lean: 5, feet: [0.1, -0.08] }],
        [1, {}],
      ],
    },
    takes: {
      ms: 1000,
      at: 0.5,
      frames: [
        [0, {}],
        [0.14, { near: [-10, 20], lean: -1 }],
        [0.5, { near: [74, 8], lean: 9, feet: [0.12, -0.1] }],
        [0.62, { near: [66, 24], lean: 6, feet: [0.12, -0.1], nearHand: 'fist' }],
        [1, { nearHand: 'fist' }],
      ],
    },
    takesLow: {
      ms: 1500,
      at: 0.52,
      frames: [
        [0, {}],
        [0.12, { lean: -3 }],
        [
          0.52,
          { drop: 0.42, shift: -0.12, lean: 52, head: -18, near: [44, 6], far: [-8, 26], feet: [0.16, -0.2] },
        ],
        [
          0.62,
          {
            drop: 0.42,
            shift: -0.12,
            lean: 50,
            head: -14,
            near: [42, 14],
            far: [-8, 26],
            feet: [0.16, -0.2],
            nearHand: 'fist',
          },
        ],
        [1, { nearHand: 'fist' }],
      ],
    },
    takesHigh: {
      ms: 1300,
      at: 0.5,
      frames: [
        [0, {}],
        [0.16, { drop: 0.06, near: [-8, 20], feet: [0, 0] }],
        [0.5, { near: [146, 8], lean: -3, head: -16 }],
        [0.64, { near: [140, 20], lean: -2, head: -12, nearHand: 'fist' }],
        [1, { nearHand: 'fist' }],
      ],
    },
    uses: {
      ms: 1500,
      at: 0.6,
      frames: [
        [0, {}],
        [0.25, { near: [48, 48], far: [36, 56], lean: 6, head: 6 }],
        [0.45, { near: [56, 34, 16], far: [40, 50], lean: 8, head: 8 }],
        [0.65, { near: [48, 48, -12], far: [38, 54], lean: 7, head: 8 }],
        [1, {}],
      ],
    },
    thinks: {
      ms: 2400,
      frames: [
        [0, {}],
        [0.2, { near: [44, 118, 12], far: [22, 88], head: 6, nearHand: 'fist' }],
        [0.5, { near: [46, 121, 12], far: [22, 88], head: 9, nearHand: 'fist' }],
        [0.82, { near: [44, 118, 12], far: [22, 88], head: 2, nearHand: 'fist' }],
        [1, {}],
      ],
    },
    shrugs: {
      ms: 1300,
      frames: [
        [0, {}],
        [0.12, { near: [-4, 8], far: [4, 6] }],
        [
          0.4,
          {
            open: true,
            near: [22, 82, -34],
            far: [18, 78, -30],
            head: -5,
            lean: -2,
            and: {
              'near-arm': { turn: -22, y: neat(-tall * 0.02) },
              'far-arm': { turn: -18, y: neat(-tall * 0.02) },
            },
          },
        ],
        [0.65, { open: true, near: [24, 80, -34], far: [20, 76, -30], head: 4, lean: -2 }],
        [1, {}],
      ],
    },
    waves: {
      ms: 1700,
      frames: [
        [0, {}],
        [0.2, { near: [112, 52] }],
        [0.35, { near: [114, 88] }],
        [0.5, { near: [112, 50] }],
        [0.65, { near: [114, 88] }],
        [0.8, { near: [112, 54] }],
        [1, {}],
      ],
    },
    bows: {
      ms: 1900,
      at: 0.45,
      frames: [
        [0, {}],
        [0.1, { lean: -4, head: -4 }],
        [0.45, { lean: 48, head: 16, near: [26, 74], far: [-30, 8], feet: [0.06, -0.12] }],
        [0.65, { lean: 48, head: 16, near: [26, 74], far: [-30, 8], feet: [0.06, -0.12] }],
        [1, {}],
      ],
    },
    nods: {
      ms: 900,
      frames: [
        [0, {}],
        [0.25, { head: 13 }],
        [0.5, { head: 2 }],
        [0.72, { head: 10 }],
        [1, {}],
      ],
    },
    refuses: {
      ms: 1100,
      frames: [
        [0, {}],
        [0.2, { and: { head: { x: neat(-tall * 0.018), wide: 0.82, turn: -3 } } }],
        [0.4, { and: { head: { x: neat(tall * 0.014), wide: 1, turn: 3 } } }],
        [0.6, { and: { head: { x: neat(-tall * 0.018), wide: 0.82, turn: -3 } } }],
        [0.8, { and: { head: { x: neat(tall * 0.012), wide: 1, turn: 2 } } }],
        [1, {}],
      ],
    },
    starts: {
      ms: 1100,
      frames: [
        [0, {}],
        [0.08, { drop: 0.07, lean: 4, feet: [0, 0] }],
        [
          0.2,
          {
            lean: -14,
            head: -8,
            near: [44, 96, -30],
            far: [30, 100, -30],
            feet: [0.12, -0.24],
            shift: -0.08,
            drop: 0.03,
          },
        ],
        [
          0.6,
          {
            lean: -9,
            head: -4,
            near: [36, 88, -20],
            far: [26, 92, -20],
            feet: [0.12, -0.24],
            shift: -0.08,
            drop: 0.05,
          },
        ],
        [1, {}],
      ],
    },
    laughs: {
      ms: 1800,
      frames: [
        [0, {}],
        [0.15, { lean: -9, head: -14, near: [16, 78], far: [12, 74] }],
        [0.28, { lean: -4, head: -8, near: [14, 84], far: [12, 78], drop: 0.02 }],
        [0.41, { lean: -10, head: -15, near: [16, 78], far: [12, 74] }],
        [0.54, { lean: -4, head: -8, near: [14, 84], far: [12, 78], drop: 0.02 }],
        [0.68, { lean: -9, head: -13, near: [16, 78], far: [12, 74] }],
        [1, {}],
      ],
    },
    sighs: {
      ms: 2200,
      frames: [
        [0, {}],
        [0.3, { lean: -3, head: -5, and: { body: { turn: -3, tall: 1.03 } } }],
        [0.62, { lean: 9, head: 14, near: [-4, 4], far: [-2, 4], drop: 0.02 }],
        [0.8, { lean: 8, head: 13, near: [-4, 4], far: [-2, 4], drop: 0.02 }],
        [1, {}],
      ],
    },
    scratches: {
      ms: 1700,
      frames: [
        [0, {}],
        [0.22, { far: [158, 104], head: 6 }],
        [0.36, { far: [162, 94], head: 7 }],
        [0.5, { far: [158, 104], head: 6 }],
        [0.64, { far: [162, 94], head: 7 }],
        [0.78, { far: [158, 104], head: 6 }],
        [1, {}],
      ],
    },
    pushes: {
      ms: 1700,
      at: 0.6,
      frames: [
        [0, {}],
        [0.2, { lean: 6, near: [58, 52], far: [54, 56], feet: [0.14, -0.24], drop: 0.05 }],
        [
          0.6,
          { lean: 24, near: [72, 12], far: [68, 16], feet: [0.14, -0.4], drop: 0.12, shift: 0.1, head: -10 },
        ],
        [
          0.75,
          { lean: 24, near: [72, 12], far: [68, 16], feet: [0.14, -0.4], drop: 0.12, shift: 0.1, head: -10 },
        ],
        [1, {}],
      ],
    },
    climbs: {
      ms: 1300,
      loop: true,
      frames: [
        [
          0,
          {
            near: [164, 8],
            far: [112, 66],
            feet: [0.18, 0.12],
            up: [0.42, 0.06],
            drop: 0.04,
            lean: 4,
            head: -14,
          },
        ],
        [
          0.5,
          {
            near: [112, 66],
            far: [164, 8],
            feet: [0.12, 0.18],
            up: [0.06, 0.42],
            drop: 0.04,
            lean: 4,
            head: -14,
          },
        ],
        [
          1,
          {
            near: [164, 8],
            far: [112, 66],
            feet: [0.18, 0.12],
            up: [0.42, 0.06],
            drop: 0.04,
            lean: 4,
            head: -14,
          },
        ],
      ],
    },
    sits: {
      ms: 1000,
      stays: true,
      frames: [
        [0, {}],
        [0.2, { lean: 10, drop: 0.05, feet: [0.06, 0.02] }],
        [0.75, { drop: 0.5, shift: -0.34, lean: 16, near: [34, 42], far: [30, 46], feet: [0.14, 0.08] }],
        [1, { drop: 0.52, shift: -0.34, lean: -2, near: [26, 48], far: [22, 52], feet: [0.14, 0.08] }],
      ],
    },
    // On one knee, the other foot in front.
    kneels: {
      ms: 1000,
      stays: true,
      frames: [
        [0, {}],
        [0.4, { lean: 14, drop: 0.2, near: [14, 14], far: [18, 20], feet: [-0.34, 0.3], up: [0.02, 0] }],
        [1, { lean: 4, drop: 0.5, near: [10, 36], far: [24, 44], feet: [-0.44, 0.38], head: 4 }],
      ],
    },
    // On the back, with the arms beside the body.
    lies: {
      ms: 1900,
      stays: true,
      frames: [
        [0, {}],
        [0.12, { lean: 10, drop: 0.05, feet: [0.06, 0.02] }],
        [
          0.45,
          { drop: 0.74, shift: -0.4, lean: 12, near: [-10, 20], far: [20, 40], feet: [0.2, 0.12], out: 0.35 },
        ],
        [
          0.6,
          {
            drop: 0.76,
            shift: -0.46,
            lean: -4,
            near: [-24, 16],
            far: [-10, 20],
            feet: [0.42, 0.36],
            out: 0.95,
          },
        ],
        [1, flatOut(0)],
      ],
    },
    sleeps: {
      ms: 4600,
      loop: true,
      frames: [
        [0, flatOut(0, 'shut')],
        [0.42, flatOut(1, 'shut')],
        [1, flatOut(0, 'shut')],
      ],
    },
    falls: {
      ms: 900,
      stays: true,
      frames: [
        [0, {}],
        [0.15, { lean: -16, near: [70, 30], far: [60, 40], feet: [0.2, 0.1], shift: -0.1, drop: 0.04 }],
        [
          0.6,
          {
            drop: 0.7,
            shift: -0.5,
            lean: -62,
            head: 26,
            near: [130, 20],
            far: [110, 30],
            feet: [0.32, 0.22],
            up: [0.3, 0.18],
            out: 0.5,
          },
        ],
        [
          0.75,
          {
            drop: 0.78,
            shift: -0.5,
            lean: -82,
            head: 8,
            near: [150, 10],
            far: [120, 20],
            feet: [0.4, 0.3],
            up: [0.02, 0],
            out: 1,
          },
        ],
        [
          1,
          {
            drop: 0.78,
            shift: -0.5,
            lean: -80,
            head: 4,
            near: [140, 14],
            far: [118, 24],
            feet: [0.4, 0.3],
            out: 1,
          },
        ],
      ],
    },
  };

  Object.assign(acts, own);

  /** Steps, with arms that go against the legs and come a little later the further out they are. */
  const goes = (
    ms: number,
    gait: Omit<Gait, 'legs'>,
    { swing, elbow, lean, tiptoe = false }: { swing: number; elbow: number; lean: number; tiptoe?: boolean },
  ): Move => {
    const { poses, drops } = steps({
      ...gait,
      legs: [
        { leg: near, phase: 0 },
        { leg: far, phase: 0.5 },
      ],
    });
    return rounds(
      ms,
      poses.map((pose, i): Pose => {
        const t = i / FRAMES;
        const arm = (name: string, phase: number): Pose => {
          // The arm is back when the leg of its side is in front.
          const forward = -cos(2 * PI * (t + phase));
          const later = -cos(2 * PI * (t + phase - 0.09));
          const last = -cos(2 * PI * (t + phase - 0.17));
          return tiptoe
            ? {
                [`${name}-arm`]: { turn: neat(-34 - 6 * forward) },
                [`${name}-forearm`]: { turn: neat(-88 - 8 * later) },
                [`${name}-hand`]: { turn: neat(46 + 12 * last) },
              }
            : {
                [`${name}-arm`]: { turn: neat(-swing * forward) },
                [`${name}-forearm`]: { turn: neat(-elbow - elbow * 0.75 * later) },
                [`${name}-hand`]: { turn: neat(-7 * last) },
              };
        };
        const feet: Pose = gown
          ? Object.fromEntries(
              (
                [
                  ['near', 0],
                  ['far', 0.5],
                ] as const
              ).map(([name, phase]) => {
                const turn = (t + phase) % 1;
                const { x, y } = ankleAt({ ...gait, legs: [] }, near, turn);
                return [`${name}-foot`, { x: neat(x * 0.7), y: neat(-(y - size.ankle) * 0.4) }];
              }),
            )
          : pose;
        const drop = drops[i] as number;
        return over(
          feet,
          gown
            ? {
                skirt: {
                  y: neat(drop),
                  turn: neat(1.6 * wave(t - 0.1)),
                  wide: neat(1.02 + 0.03 * wave(2 * t)),
                },
              }
            : {},
          {
            body: { y: neat(drop), turn: neat(lean + 1.2 * wave(2 * t)) },
            head: { turn: neat(-lean * 0.7 + 1.6 * wave(2 * t - 0.16)) },
          },
          arm('near', 0),
          arm('far', 0.5),
        );
      }),
    );
  };
  const long = (part: number) => size.leg * part;
  const walk = { stride: long(1.28 * step), duty: 0.6, lift: long(0.06), rolls: 0.7 };
  const sideMoves: Record<string, Move> = {
    walk: goes(980, walk, { swing: 21 * step, elbow: 14, lean: 2.5 }),
    run: goes(
      620,
      { stride: long(2.3), duty: 0.4, lift: long(0.26), bob: long(0.1), push: 52 },
      { swing: 44, elbow: 68, lean: 13 },
    ),
    sneaks: goes(
      1900,
      { stride: long(1.1), duty: 0.62, lift: long(0.3), bob: long(0.05), low: long(0.14) },
      { swing: 0, elbow: 0, lean: 15, tiptoe: true },
    ),
  };
  /** Towards the player, or away: the feet come up in turns and the hips go from side to side. */
  const goesFlat = (ms: number, lift: number): Move =>
    rounds(
      ms,
      Array.from({ length: FRAMES + 1 }, (_, i): Pose => {
        const t = i / FRAMES;
        const oneLeg = (name: string, phase: number): Pose => {
          const up = max(0, wave(t + phase)) ** 1.3;
          const short = 1 - lift * up;
          return gown
            ? { [`${name}-foot`]: { y: neat(-size.ankle * 0.8 * up) } }
            : {
                [`${name}-thigh`]: { tall: neat(short) },
                [`${name}-shin`]: { y: neat(-thigh * (1 - short)), tall: neat(1 - lift * 1.3 * up) },
                [`${name}-foot`]: { y: neat(-shin * lift * 1.3 * up), tall: neat(1 + 0.25 * up) },
              };
        };
        const arm = (name: string, phase: number, out: number): Pose => {
          const forward = wave(t + phase);
          return {
            [`${name}-arm`]: { turn: neat(out * (3 + 2 * forward)), tall: neat(1 - 0.05 * (1 + forward)) },
            [`${name}-forearm`]: {
              turn: neat(-out * (5 + 7 * max(0, forward))),
              y: neat(-size.upper * 0.05 * (1 + forward)),
              tall: neat(1 - 0.09 * (1 + forward)),
            },
            [`${name}-hand`]: { y: neat(-size.fore * 0.09 * (1 + forward)) },
          };
        };
        return over(
          oneLeg('near', 0),
          oneLeg('far', 0.5),
          gown ? { skirt: { turn: neat(1.4 * wave(t)), x: neat(tall * 0.006 * wave(t)) } } : {},
          {
            body: {
              x: neat(tall * 0.009 * wave(t + 0.5)),
              y: neat(tall * 0.006 * cos(4 * PI * t)),
              turn: neat(1.5 * wave(t)),
            },
            head: { turn: neat(-1.8 * wave(t - 0.05)) },
          },
          arm('near', 0.5, 1),
          arm('far', 0, -1),
        );
      }),
    );

  const all = (act: (a: Act) => Pose): Record<string, Move> =>
    Object.fromEntries(Object.entries(acts).map(([name, told]) => [name, played(told, act)]));
  const same = {
    tall,
    stride: walk.stride,
    lands: [0, 0.5],
    idles: { moves: ['nods', 'sighs', 'scratches'], every: [9000, 22000] as [number, number] },
  };
  const talk = { part: 'mouth', shows: ['a', 'plain', 'o', 'e', 'small', 'a', 'e'] };
  const blink = { eyes: { shows: 'shut' } };
  const seen = (view: 'front' | 'back'): Body => {
    const act = flat(view);
    return {
      ...same,
      bones: bones(view),
      moves: {
        ...all(act),
        walk: goesFlat(980, 0.12),
        run: goesFlat(620, 0.26),
        sneaks: goesFlat(1900, 0.2),
      },
      ...(view === 'front' && { talk, blink, moods: moodsFor(size.head, 'front', feels) }),
    };
  };
  return {
    ...same,
    bones: bones('side'),
    moves: { ...all(side), ...sideMoves },
    talk,
    blink,
    moods: moodsFor(size.head, 'side', feels),
    sides: { front: seen('front'), back: seen('back') },
  };
}
