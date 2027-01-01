import { BEASTS, beast } from '../engine/core/animals';
import type { Body, Bone } from '../engine/core/body';
import { type Move, type Pose, poseAt, together } from '../engine/core/puppet';

/**
 * The dragon, out of the book: “as big as four cart-horses”, deep-blue scales “shading off to a tender sort o’ green below”,
 * pointed ears, spikes, a long tail with a spike at its end. No wings, no horns, and he never stands on two legs.
 */
const SIZE = { tall: 390, neck: 0.92, head: 0.68, tail: 0.86 };
/** One of the three pieces of the tail. */
const TAIL = SIZE.tall * SIZE.tail * 0.5;

/** The red flannel round his neck. */
const FLANNEL = 'flannel';

/** Every drawing needs more room than the plain ones of the engine. */
const ROOM = 90;
const roomFor = (id: string) => (id === 'ears' ? ROOM + 70 : ROOM);
const roomy = (bone: Bone, dx: number): Bone => ({
  ...bone,
  at: bone.parent ? bone.at : [bone.at[0] + dx, bone.at[1]],
  box: {
    w: bone.box.w + 2 * roomFor(bone.id),
    h: bone.box.h + 2 * roomFor(bone.id),
    joint: [bone.box.joint[0] + roomFor(bone.id), bone.box.joint[1] + roomFor(bone.id)],
  },
  ...(bone.id === 'neck' && { front: 8.2 }),
  ...(bone.id === 'flannel' && { front: 8.4 }),
});

const built = beast({
  ...BEASTS.dragon,
  ...SIZE,
  long: 1.24,
  deep: 0.54,
  legs: 0.45,
  leans: 22,
  skull: 0.5,
  ears: 0.4,
  horns: 0,
  wings: 0,
  limb: 0.18,
  raised: 40,
  curl: 26,
});

/** Room for a tail that lies on the ground and rolls up at its end, measured from the middle of the body. */
const roundTail = { w: 480, h: 360, joint: [480, 170] as [number, number] };

/** The tail is longer than the two pieces of the engine: a third one with the spike hangs on them. */
const end = built.bones.find(({ id }) => id === 'tail-end') as Bone;
const bones: Bone[] = built.bones.flatMap((bone) => {
  if (bone.id === 'tail-end') return [];
  // Two pairs of the same red flannel petticoat, sewn together, go round his neck where he feels nothing.
  if (bone.id === 'neck')
    return [bone, { ...bone, id: FLANNEL, parent: 'neck', at: [0, 0], turn: 0, shows: ['', 'on'] }];
  if (bone.id !== 'tail') return [bone];
  return [
    { ...end, id: 'tail-tip', parent: 'tail-end', at: [0, TAIL], turn: 24 },
    end,
    bone,
    { ...bone, id: 'tail-curled', at: [0, 0], turn: 0, box: roundTail, shows: ['', 'curled'] },
  ];
});

const TAILS = ['tail', 'tail-end', 'tail-tip', 'tail-curled'];

/** Lying is what he does. The far paw lies a little further out, so that one sees both. */
const lies: Pose = together(built.moves.lies?.frames.at(-1)?.[1], {
  neck: { turn: -2 },
  head: { turn: 10 },
  // The one that hangs is put away, and the one that is rolled up comes out.
  tail: { shows: '' },
  'tail-end': { shows: '' },
  'tail-tip': { shows: '' },
  'tail-curled': { shows: 'curled' },
  'near-fore-shin': { turn: -6 },
  'near-fore-foot': { turn: 14 },
});

const from = (ms: number, frames: [number, Pose][], more: Partial<Move> = {}): Move => ({
  ms,
  flows: true,
  ...more,
  frames: frames.map(([at, pose]) => [at, together(lies, pose)]),
});

const plain: Body = {
  ...built,
  // More than he is high: the engine looks for the whole head, and for the tail, within this.
  tall: 760,
  bones: bones.map((bone) =>
    roomy(bone.id === 'eyes' ? { ...bone, shows: [...bone.shows, 'wink'] } : bone, -60),
  ),
  moves: {
    ...built.moves,
    stands: built.moves.rest as Move,
    rest: from(
      5200,
      [
        [0, {}],
        [0.3, { neck: { turn: 1.2 }, 'tail-curled': { turn: 3 } }],
        [0.55, { neck: { turn: 1.6 }, head: { turn: 1 }, 'tail-curled': { turn: -2 }, ears: { turn: 5 } }],
        [0.8, { neck: { turn: 0.8 }, 'tail-curled': { turn: 2 } }],
        [1, {}],
      ],
      { loop: true },
    ),
    sleeps: {
      ...(built.moves.sleeps as Move),
      frames: (built.moves.sleeps as Move).frames.map(([at, pose]) => [
        at,
        { ...pose, ...Object.fromEntries(TAILS.map((id) => [id, lies[id] ?? {}])) },
      ]),
    },
    nods: from(1100, [
      [0, {}],
      [0.25, { neck: { turn: 5 }, head: { turn: 12 } }],
      [0.5, { neck: { turn: -2 }, head: { turn: -5 } }],
      [0.72, { neck: { turn: 3 }, head: { turn: 9 } }],
      [1, {}],
    ]),
    starts: from(900, [
      [0, {}],
      [0.2, { neck: { turn: -12 }, head: { turn: -8 }, ears: { turn: 20 }, eyes: { shows: 'wide' } }],
      [0.6, { neck: { turn: -9 }, head: { turn: -5 }, ears: { turn: 14 }, eyes: { shows: 'wide' } }],
      [1, {}],
    ]),
    shakes: from(1200, [
      [0, {}],
      [0.15, { neck: { turn: -6 }, head: { turn: -14 }, jaw: { turn: 14 }, eyes: { shows: 'shut' } }],
      [0.35, { neck: { turn: 2 }, head: { turn: -6 }, jaw: { turn: 8 }, eyes: { shows: 'shut' } }],
      [0.55, { neck: { turn: -6 }, head: { turn: -14 }, jaw: { turn: 14 }, eyes: { shows: 'shut' } }],
      [0.75, { neck: { turn: 1 }, head: { turn: -6 }, jaw: { turn: 8 }, eyes: { shows: 'shut' } }],
      [1, {}],
    ]),
  },
  moods: {
    ...built.moods,
    // He keeps one eye shut until supper.
    hungry: { eyes: { shows: 'wink' } },
    glad: { ears: { turn: 8 }, head: { turn: -4 }, 'tail-curled': { turn: 5 }, eyes: { shows: 'open' } },
  },
  idles: { moves: ['nods'], every: [9000, 20000] },
};

/** One moment of a move, for as long as it is asked for. */
const held = (name: string, at: number, more: Pose = {}): Move => ({
  ms: 900,
  stays: true,
  frames: [[0, together(poseAt(plain.moves[name] as Move, (plain.moves[name] as Move).ms * at), more)]],
});

/** The positions in which he is painted. What he does is put together out of them in `films.ts`. */
const POSITIONS: Record<string, Move> = {
  down: held('nods', 0.25),
  back: held('starts', 0.2),
  laughs: held('shakes', 0.15),
  // Flat on the ground, with his chin on it, and wide awake.
  peeps: held('sleeps', 0, { eyes: { shows: 'open' } }),
  // The same with one eye open, when somebody has said a wrong word.
  'one eye': held('sleeps', 0, { eyes: { shows: 'wink' } }),
  // The same in the fight: so many people, and then only one of them.
  trembles: held('sleeps', 0, { eyes: { shows: 'open' } }),
  low: held('sleeps', 0, { eyes: { shows: 'open' } }),
  rises: held('rest', 0),
};
const red: Pose = { [FLANNEL]: { shows: 'on' } };
/** The same with the flannel round his neck. */
const IN_RED: Record<string, Move> = {
  'red-rest': held('rest', 0, red),
  'red-down': held('nods', 0.25, red),
  'red-back': held('starts', 0.2, red),
  'red-stands': held('stands', 0, red),
  'red-rears': held('rears', 0.36, red),
  'red-sleeps': held('sleeps', 0, red),
};

export const dragonBody: Body = { ...plain, moves: { ...plain.moves, ...POSITIONS, ...IN_RED } };

/** With the flannel in everything he does, as long as he is not painted. */
export const dragonInRed: Body = {
  ...plain,
  moves: Object.fromEntries(
    Object.entries({ ...plain.moves, ...POSITIONS }).map(([name, move]) => [
      name,
      { ...move, frames: move.frames.map(([at, pose]): [number, Pose] => [at, together(pose, red)]) },
    ]),
  ),
};
/** With his chin on his chest, and on the flannel. */
export const dragonBowing: Body = {
  ...plain,
  moves: { ...plain.moves, rest: held('stands', 0, { ...red, neck: { turn: 40 }, head: { turn: 50 } }) },
};
