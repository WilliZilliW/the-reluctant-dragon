/**
 * Figures made of flat parts with joints, like puppets of paper. The same format holds figures that are drawn frame by
 * frame: then a part has many drawings and a move changes them. Only numbers here, no screen.
 */

/** One drawing of one part. `source` is whatever the screen can show. */
export interface Drawing<Source = unknown> {
  source: Source;
  /** The point that stays where it is when the part turns, in pixels of the drawing. */
  joint: [number, number];
  /** Pixels for one unit. More than one makes a drawing sharp in a window larger than the stage. */
  density?: number;
  /**
   * For figures that are drawn frame by frame: where a part that hangs on this one is as long as this drawing is seen, and
   * how it is turned. The head in every position of a walk. By the name of the part, instead of its own `at`.
   */
  holds?: Record<string, { at: [number, number]; turn?: number }>;
}

export interface Part<Source = unknown> {
  id: string;
  /** The part that this one hangs on. Without one it is measured from the ground between the feet. */
  parent?: string;
  /** Where the joint is, measured from the joint of the parent. Up is negative. */
  at: [number, number];
  /** How it is turned when nothing bends it, in degrees. Moves and moods are counted from there. */
  turn?: number;
  /** Larger numbers are in front. Without one the parts lie in the order of the list. */
  front?: number;
  drawings: Record<string, Drawing<Source>>;
  /** The drawing that is seen when nothing says anything else. The first one without this. */
  shows?: string;
  /**
   * The name of another part, for lids and lips that have to fit every face. The drawings come in sets, one for every
   * drawing of that part, and are named `drawing/name`. Moves and moods use only the name. What a set does not have is
   * not seen, and nothing is seen before something asks for it.
   */
  of?: string;
}

/** What is different from the resting position in one part. Turns are in degrees, clockwise. */
export interface Bend {
  turn?: number;
  x?: number;
  y?: number;
  /** 1 is the normal size. Does not reach the parts that hang on this one. */
  wide?: number;
  tall?: number;
  /** The name of a drawing. An empty one hides the part. */
  shows?: string;
  /**
   * For figures that are drawn frame by frame, where a face is not a part of its own: words for a more exact drawing of
   * what is seen. `walk-3` with `angry` and `open` is the drawing `walk-3~angry~open`. If there is none, the last words
   * are given up first.
   */
  adds?: string[];
}

export type Pose = Record<string, Bend>;

export interface Move {
  /** How long it takes. For a walk, the time of two steps at an ordinary speed. */
  ms: number;
  /** Goes on until something else begins. */
  loop?: boolean;
  /**
   * Goes through its positions without a stop at each of them, as a walk does. Without this it comes to rest in every
   * one, as somebody does who points, and then nods.
   */
  flows?: boolean;
  /** Stays in the last position when it is over, instead of going back to rest. */
  stays?: boolean;
  /** The moment from 0 to 1 at which it does what it is for: the hand is there. When it is over, without this. */
  at?: number;
  /** Positions at moments from 0 to 1. Between them the figure moves softly. */
  frames: [at: number, pose: Pose][];
}

export interface Puppet<Source = unknown> {
  parts: Part<Source>[];
  /** Height in units, for example for a place above the head. */
  tall: number;
  /** The way it looks in the drawings. Right without this. */
  faces?: 'left' | 'right';
  /** `rest` is what it does when nothing happens, `walk` is used for walking. The other names are the game's own. */
  moves: Record<string, Move>;
  /** Faces for feelings. Any names. */
  moods?: Record<string, Pose>;
  /** The drawings that take turns in one part while the figure speaks, or how far a jaw is turned, in degrees. */
  talk?:
    | { part: string; shows: string[] }
    | { part: string; adds: string[] }
    | { part: string; turns: number[] };
  /** Shown for a moment every now and then. */
  blink?: Pose;
  /** How far two steps take it, in units. */
  stride?: number;
  /** When in them a foot comes down, 0 to 1, for the sound of the steps. At the beginning and in the middle without this. */
  lands?: number[];
  /** The same figure seen from the front and from behind. Without one, it is seen from the side it last looked to. */
  sides?: { front?: Puppet<Source>; back?: Puppet<Source> };
  /** Small movements by chance while nothing happens. */
  idles?: Idles;
}

export interface Idles {
  /** The names of moves. Never the same one twice in a row if there are others. */
  moves: string[];
  /** The shortest and the longest time between them, in milliseconds. */
  every: [number, number];
}

/** A part in its place. x and y are the joint, measured from the ground between the feet. */
export interface Laid {
  id: string;
  shows: string;
  x: number;
  y: number;
  turn: number;
  wide: number;
  tall: number;
}

/** The position in the middle of a move. */
export function poseAt(move: Move, ms: number): Pose {
  const time = move.loop ? (ms / move.ms) % 1 : Math.min(ms / move.ms, 1);
  const { frames } = move;
  const after = frames.findIndex(([at]) => at > time);
  const to = after === -1 ? frames.at(-1) : frames[after];
  const from = after === -1 ? to : after === 0 ? to : frames[after - 1];
  if (!from || !to) return {};
  const length = to[0] - from[0];
  const part = length > 0 ? (time - from[0]) / length : 1;
  return mix(from[1], to[1], move.flows ? part : part * part * (3 - 2 * part));
}

/** Somewhere between two positions. Drawings do not mix: the first one is seen until the second one is reached. */
export function mix(from: Pose, to: Pose, part: number): Pose {
  if (part <= 0) return from;
  if (part >= 1) return to;
  const pose: Pose = {};
  for (const id of new Set([...Object.keys(from), ...Object.keys(to)])) {
    const [a, b] = [from[id] ?? {}, to[id] ?? {}];
    const between = (name: 'turn' | 'x' | 'y' | 'wide' | 'tall', rest: number) => {
      const start = a[name] ?? rest;
      return start + ((b[name] ?? rest) - start) * part;
    };
    pose[id] = {
      turn: between('turn', 0),
      x: between('x', 0),
      y: between('y', 0),
      wide: between('wide', 1),
      tall: between('tall', 1),
    };
    if (a.shows !== undefined) pose[id].shows = a.shows;
    if (a.adds) pose[id].adds = a.adds;
  }
  return pose;
}

/** Positions on top of each other: turns add up, and the last one decides which drawing is seen. */
export function together(...poses: (Pose | undefined)[]): Pose {
  const sum: Pose = {};
  for (const pose of poses) {
    for (const [id, bend] of Object.entries(pose ?? {})) {
      const old = sum[id] ?? {};
      sum[id] = {
        turn: (old.turn ?? 0) + (bend.turn ?? 0),
        x: (old.x ?? 0) + (bend.x ?? 0),
        y: (old.y ?? 0) + (bend.y ?? 0),
        wide: (old.wide ?? 1) * (bend.wide ?? 1),
        tall: (old.tall ?? 1) * (bend.tall ?? 1),
      };
      const shows = bend.shows ?? old.shows;
      if (shows !== undefined) sum[id].shows = shows;
      const adds = [...(old.adds ?? []), ...(bend.adds ?? [])];
      if (adds.length > 0) sum[id].adds = adds;
    }
  }
  return sum;
}

/** The most exact drawing that there is for some words. */
function exact(drawings: Record<string, unknown>, shows: string, adds: string[]): string {
  // All words, then without the last ones, and then the later words without the first ones.
  for (let first = 0; first < adds.length; first++)
    for (let last = adds.length; last > first; last--) {
      const name = [shows, ...adds.slice(first, last)].join('~');
      if (drawings[name]) return name;
    }
  return shows;
}

/** Puts every part in its place, from the back to the front. */
export function layOut(puppet: Puppet, pose: Pose): Laid[] {
  const places = new Map<string, Laid>();
  const showsOf = (id: string): string => {
    const part = puppet.parts.find((p) => p.id === id);
    if (!part) throw new Error(`Unknown part: ${id}`);
    return pose[id]?.shows ?? part.shows ?? Object.keys(part.drawings)[0] ?? '';
  };
  const place = (part: Part): Laid => {
    const known = places.get(part.id);
    if (known) return known;
    const bend = pose[part.id] ?? {};
    const parent = part.parent === undefined ? undefined : puppet.parts.find((p) => p.id === part.parent);
    if (part.parent !== undefined && !parent) throw new Error(`Unknown part: ${part.parent}`);
    const base = parent ? place(parent) : { x: 0, y: 0, turn: 0, shows: '' };
    const held = parent?.drawings[base.shows]?.holds?.[part.id];
    const at = held?.at ?? part.at;
    const angle = (base.turn * Math.PI) / 180;
    const [dx, dy] = [at[0] + (bend.x ?? 0), at[1] + (bend.y ?? 0)];
    const shows = bend.shows ?? part.shows;
    const seen = part.of
      ? `${showsOf(part.of)}/${shows ?? ''}`
      : (shows ?? Object.keys(part.drawings)[0] ?? '');
    const laid = {
      id: part.id,
      shows: bend.adds ? exact(part.drawings, seen, bend.adds) : seen,
      x: base.x + dx * Math.cos(angle) - dy * Math.sin(angle),
      y: base.y + dx * Math.sin(angle) + dy * Math.cos(angle),
      turn: base.turn + (part.turn ?? 0) + (held?.turn ?? 0) + (bend.turn ?? 0),
      wide: bend.wide ?? 1,
      tall: bend.tall ?? 1,
    };
    places.set(part.id, laid);
    return laid;
  };
  return puppet.parts
    .map((part, i) => ({ laid: place(part), front: part.front ?? i, i }))
    .sort((a, b) => a.front - b.front || a.i - b.i)
    .map(({ laid }) => laid);
}

/** The positions that take turns while somebody speaks. */
export const mouthsOf = (talk: NonNullable<Puppet['talk']>): Pose[] =>
  'shows' in talk
    ? talk.shows.map((shows) => ({ [talk.part]: { shows } }))
    : 'turns' in talk
      ? talk.turns.map((turn) => ({ [talk.part]: { turn } }))
      : talk.adds.map((word) => ({ [talk.part]: { adds: [word] } }));

/** For tests: names of parts, drawings and moves that a puppet uses but does not have. */
export function missingIn(puppet: Puppet): string[] {
  const { sides = {}, idles } = puppet;
  return [
    ...missingInOne(puppet),
    ...(idles?.moves ?? []).filter((move) => !puppet.moves[move]).map((move) => `idles: no move ${move}`),
    ...Object.entries(sides).flatMap(([side, other]) =>
      other ? missingIn(other).map((problem) => `${side}: ${problem}`) : [],
    ),
  ];
}

function missingInOne(puppet: Puppet): string[] {
  const parts = new Map(puppet.parts.map((p) => [p.id, p]));
  const poses: [string, Pose][] = [
    ...Object.entries(puppet.moves).flatMap(([name, move]) =>
      move.frames.map(([, pose]): [string, Pose] => [`move ${name}`, pose]),
    ),
    ...Object.entries(puppet.moods ?? {}).map(([name, pose]): [string, Pose] => [`mood ${name}`, pose]),
    ['blink', puppet.blink ?? {}],
    ...(puppet.talk ? mouthsOf(puppet.talk).map((bend): [string, Pose] => ['talk', bend]) : []),
  ];
  const problems = poses.flatMap(([where, pose]) =>
    Object.entries(pose).flatMap(([id, { shows, adds = [] }]) => {
      const part = parts.get(id);
      if (!part) return [`${where}: no part ${id}`];
      const words = new Set(['', ...Object.keys(part.drawings).flatMap((name) => name.split('~').slice(1))]);
      const unknown = adds.filter((word) => !words.has(word));
      if (unknown.length > 0) return unknown.map((word) => `${where}: no drawing with ${word} in ${id}`);
      const known = part.of
        ? Object.keys(part.drawings).some((name) => name.endsWith(`/${shows}`))
        : shows && part.drawings[shows];
      return shows && !known ? [`${where}: no drawing ${shows} in ${id}`] : [];
    }),
  );
  return [...new Set(problems)];
}
