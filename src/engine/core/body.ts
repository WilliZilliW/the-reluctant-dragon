import { type Move, missingIn, type Pose, type Puppet } from './puppet';

/**
 * Bodies that can already move. A game draws the parts, or lets them be drawn plain until it has its own, and gets
 * somebody who walks, points, bows and falls. All of them look to the right.
 *
 * The feet are put on the ground first and the legs are bent to reach them, so nobody slides over the floor. Everything
 * is measured in parts of the whole height, so the same movements fit a tall thin person and a small fat one.
 */

/** A part that still has to be drawn, in a box of this size with the joint at this place in it. */
export interface Bone {
  id: string;
  parent?: string;
  at: [number, number];
  turn?: number;
  front?: number;
  box: { w: number; h: number; joint: [number, number] };
  /** How far round the box something may stick out of it: a long nose, a hat, a bag, the skirts of a coat. */
  room?: number;
  /** The drawings that it needs. The first one is seen when nothing says anything else. */
  shows: string[];
}

export interface Body extends Omit<Puppet, 'parts' | 'sides'> {
  bones: Bone[];
  sides?: { front?: Body; back?: Body };
}

/** The same body with other bones, from every side: a longer box for a coat, `room` for a hat. */
export function eachBone(body: Body, change: (bone: Bone) => Bone): Body {
  const { bones, sides } = body;
  const { front, back } = sides ?? {};
  return {
    ...body,
    bones: bones.map(change),
    ...(sides && {
      sides: {
        ...(front && { front: eachBone(front, change) }),
        ...(back && { back: eachBone(back, change) }),
      },
    }),
  };
}

const { sin, cos, atan2, acos, hypot, PI, min, max, round } = Math;
const RAD = PI / 180;
export const wave = (t: number) => sin(2 * PI * t);
const ease = (t: number) => t * t * (3 - 2 * t);
export const within = (t: number, low = 0, high = 1) => min(max(t, low), high);
const between = (a: number, b: number, t: number) => a + (b - a) * t;
export const neat = (n: number) => round(n * 100) / 100 || 0;

export interface Leg {
  /** The names of thigh, shin and foot. */
  ids: [string, string, string];
  thigh: number;
  shin: number;
  /** From the ground to the ankle, and from the ankle to the ball of the foot. */
  ankle: number;
  ball: number;
  /** The joint in the middle points backwards, as in the hind legs of animals. */
  back?: boolean;
}

/**
 * Bends a leg so that its ankle comes to a place, measured from the hip: x forward, y down. `pitch` is how far the toes
 * point down, in degrees. A place that is too far away is not quite reached.
 */
export function reach({ ids, thigh, shin, back }: Leg, x: number, y: number, pitch: number, drop = 0): Pose {
  const far = within(hypot(x, y), Math.abs(thigh - shin) + 0.01, thigh + shin);
  const line = atan2(x, y);
  const corner = (one: number, other: number) =>
    acos(within((one ** 2 + far ** 2 - other ** 2) / (2 * one * far), -1));
  // Somebody who sits has the joint on the ground, and the foot comes forward by as much as is left.
  if (back && y < thigh && far < thigh + shin) {
    const low = shin - (thigh ** 2 - y ** 2) ** 0.5;
    if (x > low) return reach({ ids, thigh, shin, back, ankle: 0, ball: 0 }, low, y, pitch, drop);
  }
  const side = back ? -1 : 1;
  const [upper, lower] = [line + side * corner(thigh, shin), line - side * corner(shin, thigh)];
  // A turn goes clockwise, so forward is negative for everything that hangs down.
  return {
    [ids[0]]: { turn: neat(-upper / RAD), y: neat(drop) },
    [ids[1]]: { turn: neat((upper - lower) / RAD) },
    [ids[2]]: { turn: neat(pitch + lower / RAD) },
  };
}

export interface Gait {
  /** From the ground to the hip. As much as a straight leg without this. */
  height?: number;
  legs: { leg: Leg; phase: number }[];
  /** How far one round of steps goes, and the part of it in which a foot is on the ground. */
  stride: number;
  duty: number;
  /** How high the feet are lifted. */
  lift: number;
  /** How far the hips go up and down for whoever runs. */
  bob?: number;
  /** How much of what it can the body comes up over a straight leg, 0 to 1, for whoever walks. */
  rolls?: number;
  /** How far the toes point down when the foot leaves the ground, and up when it comes down again. */
  push?: number;
  heel?: number;
  /** Everything sinks by this much, for whoever creeps. */
  low?: number;
}

/** Where the ankle is at a moment of a round, from below the hip and from the ground up. */
export function ankleAt({ stride, duty, lift, push = 38, heel = 16 }: Gait, { ankle, ball }: Leg, t: number) {
  const reached = (stride * duty) / 2;
  const onGround = (at: number) => {
    const p = at < 0.12 ? -heel * (1 - at / 0.12) : at > 0.6 ? push * ease((at - 0.6) / 0.4) : 0;
    const planted = reached * (1 - 2 * at);
    // The ball of the foot stays where it is while the heel comes up.
    const up = max(p, 0) * RAD;
    return { x: planted + ball - ball * cos(up) + ankle * sin(up), y: ball * sin(up) + ankle * cos(up), p };
  };
  if (t < duty) return onGround(t / duty);
  const [from, to] = [onGround(1), onGround(0)];
  const u = (t - duty) / (1 - duty);
  return {
    x: between(from.x, to.x, ease(u)),
    y: between(from.y, to.y, u) + lift * sin(PI * u) ** 0.6,
    p: between(from.p, to.p, ease(within(u * 1.35))),
  };
}

export const FRAMES = 16;

/**
 * Positions of the legs for a whole round of steps, and how far the hips are below their place at every moment. The hips
 * are only as high as the legs can reach.
 */
export function steps(gait: Gait): { poses: Pose[]; drops: number[] } {
  const { legs, bob = 0, rolls, low = 0 } = gait;
  const first = (legs[0] as { leg: Leg }).leg;
  const { height = first.thigh + first.shin + first.ankle } = gait;
  const times = Array.from({ length: FRAMES + 1 }, (_, i) => i / FRAMES);
  const feet = times.map((t) => legs.map(({ leg, phase }) => ankleAt(gait, leg, (t + phase) % 1)));
  /** How far the hips have to come down so that every foot on the ground is reached. */
  const needed = times.map((t, i) =>
    max(
      0,
      ...legs.map(({ leg, phase }, n) => {
        const { x, y } = (feet[i] as { x: number; y: number }[])[n] as { x: number; y: number };
        const long = (leg.thigh + leg.shin) * 0.998;
        return (t + phase) % 1 < gait.duty ? height - y - max(long ** 2 - x ** 2, 0) ** 0.5 : 0;
      }),
    ),
  );
  const most = max(...needed);
  // Whoever walks rolls over a leg that is nearly straight, and whoever runs falls and springs up again.
  const wanted = needed.map((need, i) =>
    rolls === undefined
      ? most + bob * (0.5 + 0.5 * cos(2 * PI * ((times[i] as number) - 0.1) * 2))
      : need + (1 - rolls) * (most - need),
  );
  const at = (i: number) => wanted[(i + FRAMES) % FRAMES] as number;
  const drops = needed.map((need, i) => low + max(need, (at(i - 1) + 2 * at(i) + at(i + 1)) / 4));
  const poses = times.map((_, i) =>
    Object.assign(
      {},
      ...legs.map(({ leg }, n) => {
        const { x, y, p } = (feet[i] as { x: number; y: number; p: number }[])[n] as {
          x: number;
          y: number;
          p: number;
        };
        const drop = drops[i] as number;
        return reach(leg, x, height - drop - y, p, drop);
      }),
    ),
  );
  return { poses, drops };
}

/** The same at the end as at the beginning, so that it goes round without a jump. */
export const rounds = (ms: number, poses: Pose[], more: Partial<Move> = {}): Move => ({
  ms,
  loop: true,
  flows: true,
  frames: poses.map((pose, i) => [i / (poses.length - 1), pose]),
  ...more,
});

/** What a missing number means: a size is whole, and everything else is where it was. */
const usual = (key: string) => (key === 'tall' || key === 'wide' ? 1 : 0);

/** Somewhere between two descriptions of a position. Names do not mix: the first one holds until the second is there. */
export function blend(a: unknown, b: unknown, t: number, key = ''): unknown {
  if (typeof a === 'string' || typeof b === 'string') return a;
  if (typeof a === 'number' || typeof b === 'number')
    return between((a as number) ?? usual(key), (b as number) ?? usual(key), t);
  if (Array.isArray(a) || Array.isArray(b)) {
    const [one, other] = [(a as unknown[]) ?? [], (b as unknown[]) ?? []];
    return Array.from({ length: max(one.length, other.length) }, (_, i) =>
      blend(one[i] ?? 0, other[i] ?? 0, t),
    );
  }
  if (a === undefined && b === undefined) return undefined;
  const [one, other] = [(a ?? {}) as Record<string, unknown>, (b ?? {}) as Record<string, unknown>];
  return Object.fromEntries(
    [...new Set([...Object.keys(one), ...Object.keys(other)])].map((name) => [
      name,
      blend(one[name], other[name], t, name),
    ]),
  );
}

/**
 * Turns a few described positions into many, so that the legs are bent anew on the way from one to the next. Turning
 * them evenly instead would push the feet through the floor.
 */
export function played<A extends object>(
  { frames, ...told }: Omit<Move, 'frames'> & { frames: [number, A][] },
  act: (position: A) => Pose,
): Move {
  const STEPS = 5;
  const all = frames.flatMap(([at, a], i): [number, Pose][] => {
    const next = frames[i + 1];
    if (!next) return [[at, act(a)]];
    return Array.from({ length: STEPS }, (_, n) => {
      const t = n / STEPS;
      return [
        neat(between(at, next[0], t) * 100) / 100,
        act(n === 0 ? a : (blend(a, next[1], ease(t)) as A)),
      ];
    });
  });
  return { ...told, flows: true, frames: all };
}

/** Moves that are counted from the way in which somebody stands, instead of from parts that hang straight down. */
export function fromStanding(
  stands: Pose,
  bones: Bone[],
  moves: Record<string, Move>,
): { bones: Bone[]; moves: Record<string, Move> } {
  const turned = (id: string) => stands[id]?.turn ?? 0;
  const less = (pose: Pose): Pose =>
    Object.fromEntries(
      Object.entries(pose).map(([id, bend]) => [
        id,
        bend.turn === undefined ? bend : { ...bend, turn: neat(bend.turn - turned(id)) },
      ]),
    );
  return {
    bones: bones.map((bone) => (turned(bone.id) === 0 ? bone : { ...bone, turn: turned(bone.id) })),
    moves: Object.fromEntries(
      Object.entries(moves).map(([name, move]) => [
        name,
        { ...move, frames: move.frames.map(([at, pose]): [number, Pose] => [at, less(pose)]) },
      ]),
    ),
  };
}

export const over = (...poses: Pose[]): Pose => {
  const sum: Pose = {};
  for (const pose of poses) for (const [id, bend] of Object.entries(pose)) sum[id] = { ...sum[id], ...bend };
  return sum;
};

/** A box with the joint in the middle. */
export const box = (w: number, h: number): Bone['box'] => ({ w, h, joint: [w / 2, h / 2] });

/** The same with drawings that are only names, for whoever wants to know where everything is and not what it looks like. */
export function undrawn({ bones, sides, ...rest }: Body): Puppet<string> {
  return {
    ...rest,
    parts: bones.map(({ box, shows, ...part }) => ({
      ...part,
      drawings: Object.fromEntries(shows.map((name) => [name, { source: name, joint: box.joint }])),
    })),
    ...(sides && {
      sides: {
        ...(sides.front && { front: undrawn(sides.front) }),
        ...(sides.back && { back: undrawn(sides.back) }),
      },
    }),
  };
}

/** For tests: what a body is asked for and does not have. `moves` are the names of those that the game uses. */
export function missingInBody(body: Body, moves: string[] = []): string[] {
  return [
    ...missingIn(undrawn(body)),
    ...moves.filter((move) => !body.moves[move]).map((move) => `no move ${move}`),
  ];
}
