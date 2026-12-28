import { type Drawing, type Move, type Pose, type Puppet, poseAt, together } from './puppet';

/**
 * Figures that are drawn frame by frame, one whole drawing for every position. A figure with joints shows the positions,
 * somebody paints them, and what comes out moves like the first one, only in as many steps as there are drawings.
 */
export interface Shot {
  /** `rest`, `walk-3`, and with a mood and a mouth `rest~angry~open`. */
  name: string;
  move: string;
  /** The moment in the move, 0 to 1. */
  at: number;
  /** A mood, and a position of the mouth, out of those of the figure. */
  mood?: string;
  mouth?: string;
  side?: 'front' | 'back';
}

export interface FilmOf {
  /** How many drawings of each move. A walk needs eight, a gesture two or three. */
  moves?: Record<string, number>;
  /** Moods in the resting position, and in other positions of one drawing if they are named: `sits`. */
  moods?: string[];
  /** Drawings of the mouth that take turns when somebody speaks, in every mood. */
  mouths?: string[];
  /** The moves in which somebody has moods and speaks. Only `rest` without this. */
  faces?: string[];
  /** How many drawings of the walk from the front and from behind. None without this. */
  sides?: { front?: number; back?: number };
}

/** All the drawings of a figure, in the order in which they are painted. */
export function shotsOf(
  puppet: Puppet,
  { moves = {}, moods = [], mouths = [], faces = ['rest'], sides = {} }: FilmOf,
): Shot[] {
  const many = (name: string, count: number, move: Move, side?: 'front' | 'back'): Shot[] => {
    // A move that goes round ends where it begins, and one that stays has to show how it ends.
    const last = move.loop ? count : Math.max(count - 1, 1);
    return Array.from({ length: count }, (_, i) => ({
      name: count === 1 ? name : `${name}-${i + 1}`,
      move: name,
      at: count === 1 ? (move.loop ? 0 : (move.at ?? (move.stays ? 1 : 0.5))) : i / last,
      ...(side && { side }),
    }));
  };
  const moveOf = (from: Puppet | undefined, name: string): Move => {
    const move = from?.moves[name] ?? puppet.moves[name];
    if (!move) throw new Error(`No move ${name}`);
    return move;
  };
  const shots = Object.entries({ rest: 1, ...moves }).flatMap(([name, count]) =>
    many(name, count, moveOf(puppet, name)),
  );
  const strange = moods.filter((mood) => !puppet.moods?.[mood]);
  if (strange.length > 0) throw new Error(`No mood ${strange.join(', ')}`);
  const seen = shots.filter(({ name }) => faces.includes(name));
  if (seen.length < faces.length)
    throw new Error(
      `Faces only in moves of one drawing: ${faces.filter((f) => !seen.some((s) => s.name === f))}`,
    );
  const withMouths = (shot: Shot): Shot[] =>
    mouths.map((mouth) => ({ ...shot, name: `${shot.name}~${mouth}`, mouth }));
  shots.push(
    ...seen.flatMap(withMouths),
    ...seen.flatMap((shot) =>
      moods.flatMap((mood) => {
        const moody = { ...shot, name: `${shot.name}~${mood}`, mood };
        return [moody, ...withMouths(moody)];
      }),
    ),
  );
  for (const side of ['front', 'back'] as const) {
    const [from, count] = [puppet.sides?.[side], sides[side]];
    if (count === undefined) continue;
    if (!from) throw new Error(`Nobody has drawn it from the side ${side}`);
    shots.push(
      ...many('rest', 1, moveOf(from, 'rest'), side),
      ...(count > 0 ? many('walk', count, moveOf(from, 'walk'), side) : []),
    );
  }
  return shots;
}

/** How the figure with joints stands in a drawing. */
export function poseOf(puppet: Puppet, { move, at, mood, mouth, side }: Shot): { seen: Puppet; pose: Pose } {
  const seen = (side && puppet.sides?.[side]) ?? puppet;
  const one = seen.moves[move] ?? puppet.moves[move];
  if (!one) throw new Error(`No move ${move}`);
  const { talk } = seen;
  return {
    seen,
    pose: together(
      poseAt(one, one.ms * at),
      mood === undefined ? undefined : seen.moods?.[mood],
      mouth === undefined || !talk ? undefined : { [talk.part]: { shows: mouth } },
    ),
  };
}

export const BODY = 'body';

/** A figure out of its drawings. It has the times, the steps and the size of the one that showed the positions. */
export function filmed<Source>(
  puppet: Puppet,
  shots: Shot[],
  drawings: (shot: Shot) => Drawing<Source> | undefined,
): Puppet<Source> {
  const made = (side: 'front' | 'back' | undefined): Puppet<Source> | undefined => {
    const from = (side ? puppet.sides?.[side] : puppet) ?? puppet;
    const mine = shots.filter((shot) => shot.side === side);
    const drawn = Object.fromEntries(
      mine.flatMap((shot) => {
        const drawing = drawings(shot);
        return drawing ? [[shot.name, drawing]] : [];
      }),
    );
    if (Object.keys(drawn).length === 0) return undefined;
    const plain = mine.filter(
      ({ mood, mouth, name }) => mood === undefined && mouth === undefined && drawn[name],
    );
    const moves: Record<string, Move> = {};
    for (const name of new Set(plain.map(({ move }) => move))) {
      const { frames: _, flows: __, ...move } = (from.moves[name] ?? puppet.moves[name]) as Move;
      const all = plain.filter((shot) => shot.move === name);
      moves[name] =
        name === 'rest' ? breathing(all[0]?.name ?? 'rest') : { ...move, frames: stepsOf(all, move.loop) };
    }
    const words = (of: 'mood' | 'mouth') => [...new Set(mine.flatMap((shot) => shot[of] ?? []))];
    const [moods, mouths] = [words('mood'), words('mouth')];
    return {
      parts: [{ id: BODY, at: [0, 0], drawings: drawn, shows: plain[0]?.name }],
      tall: from.tall,
      ...(from.faces && { faces: from.faces }),
      ...(from.stride && { stride: from.stride }),
      ...(from.lands && { lands: from.lands }),
      moves,
      ...(moods.length > 0 && {
        moods: Object.fromEntries(moods.map((mood) => [mood, { [BODY]: { adds: [mood] } }])),
      }),
      // The shut mouth is the drawing without a word.
      ...(mouths.length > 0 && { talk: { part: BODY, adds: [...mouths, ''] } }),
    };
  };
  const whole = made(undefined);
  if (!whole) throw new Error('A figure needs at least one drawing from the side');
  const [front, back] = [made('front'), made('back')];
  const idles = puppet.idles?.moves.filter((name) => whole.moves[name]) ?? [];
  return {
    ...whole,
    ...((front || back) && { sides: { ...(front && { front }), ...(back && { back }) } }),
    ...(puppet.idles && idles.length > 0 && { idles: { ...puppet.idles, moves: idles } }),
  };
}

/** Whoever is drawn once still breathes. */
const breathing = (shows: string): Move => ({
  ms: 3600,
  loop: true,
  frames: [
    [0, { [BODY]: { shows } }],
    [0.5, { [BODY]: { shows, tall: 1.006, wide: 0.998 } }],
    [1, { [BODY]: { shows } }],
  ],
});

/** Every drawing is seen until the middle between it and the next one, so that none is seen for a moment only. */
function stepsOf(shots: Shot[], loop = false): [number, Pose][] {
  const at = (i: number): number => shots[i]?.at ?? 1;
  const frames = shots.map((shot, i): [number, Pose] => [
    loop || i === 0 ? at(i) : (at(i - 1) + at(i)) / 2,
    { [BODY]: { shows: shot.name } },
  ]);
  const last = frames.at(-1) as [number, Pose];
  return [...frames, [1, last[1]]];
}
