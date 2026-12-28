import { type Drawing, layOut, type Move, type Pose, type Puppet, poseAt, together } from './puppet';

/**
 * Figures that are drawn frame by frame, one whole drawing for every position. A figure with joints shows the positions,
 * somebody paints them, and what comes out moves like the first one, only in as many steps as there are drawings.
 *
 * The head is drawn apart, once for every mood and every position of the mouth, and is put on the body in all of its
 * positions. So somebody can be cross and speak in the middle of a step, and it takes a few heads instead of a whole body
 * for each of them.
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
  /** With shut eyes. */
  shut?: boolean;
  side?: 'front' | 'back';
}

export interface FilmOf {
  /** How many drawings of each move. A walk needs eight, a gesture two or three. */
  moves?: Record<string, number>;
  /** Moods out of those of the figure. Each is a head of its own. */
  moods?: string[];
  /** Drawings of the mouth that take turns when somebody speaks, in every mood. Two are enough. */
  mouths?: string[];
  /** How many drawings of the walk from the front and from behind. None without this. */
  sides?: { front?: number; back?: number };
}

/** The part that is drawn apart, with everything that hangs on it. */
export const HEAD = 'head';

/** The names of the head and of all that hangs on it. */
export function headParts({ parts }: Puppet): Set<string> {
  const found = new Set(parts.some(({ id }) => id === HEAD) ? [HEAD] : []);
  for (let before = -1; before !== found.size; ) {
    before = found.size;
    for (const { id, parent } of parts) if (parent !== undefined && found.has(parent)) found.add(id);
  }
  return found;
}

/** The head alone, with its joint where the ground of the whole figure is. */
export function headOf<Source>(puppet: Puppet<Source>): Puppet<Source> {
  const mine = headParts(puppet);
  const only = (pose: Pose = {}): Pose =>
    Object.fromEntries(
      Object.entries(pose)
        .filter(([id]) => mine.has(id))
        // How it is held is not a matter of the drawing.
        .map(([id, bend]) => (id === HEAD ? [id, { ...bend, turn: 0, x: 0, y: 0 }] : [id, bend])),
    );
  const { talk, blink, moods = {} } = puppet;
  return {
    tall: puppet.tall,
    ...(puppet.faces && { faces: puppet.faces }),
    parts: puppet.parts
      .filter(({ id }) => mine.has(id))
      .map((part) => (part.id === HEAD ? { ...part, parent: undefined, at: [0, 0], turn: 0 } : part)),
    moves: { rest: { ms: 1000, loop: true, frames: [[0, {}]] } },
    moods: Object.fromEntries(Object.entries(moods).map(([mood, pose]) => [mood, only(pose)])),
    ...(talk && mine.has(talk.part) && { talk }),
    ...(blink && { blink: only(blink) }),
  };
}

/** The heads of a figure, in the order in which they are painted. The first one is the one at rest. */
export function facesOf(puppet: Puppet, { moods = [], mouths = [] }: FilmOf): Shot[] {
  if (moods.length === 0 && mouths.length === 0) return [];
  if (!headParts(puppet).has(HEAD)) throw new Error('Moods and mouths need a part with the name `head`');
  const strange = moods.filter((mood) => !puppet.moods?.[mood]);
  if (strange.length > 0) throw new Error(`No mood ${strange.join(', ')}`);
  const twice = [...moods, ...mouths, SHUT].find((word, i, all) => all.indexOf(word) !== i);
  if (twice) throw new Error(`Two faces with the name ${twice}`);
  return [undefined, ...moods].flatMap((mood) => {
    const face: Shot = { name: mood ? `rest~${mood}` : 'rest', move: 'rest', at: 0, ...(mood && { mood }) };
    return [
      face,
      ...mouths.map((mouth) => ({ ...face, name: `${face.name}~${mouth}`, mouth })),
      ...(puppet.blink ? [{ ...face, name: `${face.name}~${SHUT}`, shut: true }] : []),
    ];
  });
}
/** Not `shut`: that is what many call a shut mouth. */
const SHUT = 'blink';

/** The one moment that shows best what a move is. */
const momentOf = ({ loop, at, stays }: Move): number => (loop ? 0 : (at ?? (stays ? 1 : 0.5)));

/** The positions of the body, in the order in which they are painted. */
export function shotsOf(puppet: Puppet, { moves = {}, sides = {} }: FilmOf): Shot[] {
  const many = (name: string, count: number, move: Move, side?: 'front' | 'back'): Shot[] => {
    // A move that goes round ends where it begins, and one that stays has to show how it ends.
    const last = move.loop ? count : Math.max(count - 1, 1);
    return Array.from({ length: count }, (_, i) => ({
      name: count === 1 ? name : `${name}-${i + 1}`,
      move: name,
      at: count === 1 ? momentOf(move) : i / last,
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

/**
 * A position as somebody writes it who wants to look at it: `sits`, `walk-3`, `rest~cross~a`, `rest~blink`, `walk-2/back`.
 * The number is one out of as many as `count` says.
 */
export function shotNamed(puppet: Puppet, text: string, count: Record<string, number> = {}): Shot {
  const [front = '', side] = text.split('/');
  if (side !== undefined && side !== 'front' && side !== 'back') throw new Error(`No side ${side}`);
  const [first = 'rest', ...words] = front.split('~');
  const [move, number] = puppet.moves[first] ? [first] : first.split(/-(?=\d+$)/);
  const one = move ? puppet.moves[move] : undefined;
  if (!move || !one) throw new Error(`No move ${first}. There are ${Object.keys(puppet.moves).join(', ')}`);
  const many = count[move] ?? 8;
  const at = number ? (Number(number) - 1) / (one.loop ? many : Math.max(many - 1, 1)) : momentOf(one);
  const mood = words.find((word) => puppet.moods?.[word]);
  const mouth = words.find((word) => word !== mood && word !== SHUT);
  return {
    name: front,
    move,
    at: Math.min(at, 1),
    ...(mood && { mood }),
    ...(mouth && { mouth }),
    ...(words.includes(SHUT) && { shut: true }),
    ...(side && { side }),
  };
}

/** How the figure with joints stands in a drawing. */
export function poseOf(
  puppet: Puppet,
  { move, at, mood, mouth, shut, side }: Shot,
): { seen: Puppet; pose: Pose } {
  const seen = (side && puppet.sides?.[side]) ?? puppet;
  const one = seen.moves[move] ?? puppet.moves[move];
  if (!one) throw new Error(`No move ${move}`);
  const { talk } = seen;
  return {
    seen,
    pose: together(
      poseAt(one, one.ms * at),
      mood === undefined ? undefined : seen.moods?.[mood],
      mouth === undefined || !talk ? undefined : mouthOf(talk, mouth),
      shut ? seen.blink : undefined,
    ),
  };
}

/** Where the head is in one position, measured from the ground between the feet, and how it is turned. */
export function headIn(puppet: Puppet, shot: Shot): { at: [number, number]; turn: number } | undefined {
  const { seen, pose } = poseOf(puppet, shot);
  if (!headParts(seen).has(HEAD)) return undefined;
  const { x, y, turn } = layOut(seen, pose).find(({ id }) => id === HEAD) as {
    x: number;
    y: number;
    turn: number;
  };
  return { at: [x, y], turn };
}

export const BODY = 'body';

/**
 * A figure out of its drawings. It has the times, the steps and the size of the one that showed the positions. If there are
 * heads, the drawings of the body from the side have none, and tell with `holds` where it goes.
 */
export function filmed<Source>(
  puppet: Puppet,
  shots: Shot[],
  drawings: (shot: Shot) => Drawing<Source> | undefined,
  heads: Record<string, Drawing<Source>> = {},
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
    const plain = mine.filter(({ name }) => drawn[name]);
    const faces = side ? {} : heads;
    const neck = drawn[plain[0]?.name ?? '']?.holds?.[HEAD]?.at[1] ?? 0;
    const moves: Record<string, Move> = {};
    for (const name of new Set(plain.map(({ move }) => move))) {
      const { frames: _, flows: __, ...move } = (from.moves[name] ?? puppet.moves[name]) as Move;
      const all = plain.filter((shot) => shot.move === name);
      moves[name] =
        name === 'rest'
          ? breathing(all[0]?.name ?? 'rest', neck)
          : { ...move, frames: stepsOf(all, move.loop) };
    }
    const words = new Set(Object.keys(faces).flatMap((name) => name.split('~').slice(1)));
    const moods = Object.entries(from.moods ?? {}).filter(([mood]) => words.has(mood));
    const spoken = new Set([...words].filter((word) => word !== SHUT && !from.moods?.[word]));
    const mouths = from.talk ? mouthNames(from.talk, spoken) : [];
    return {
      parts: [
        ...(words.size > 0 || faces.rest
          ? [
              {
                id: HEAD,
                parent: BODY,
                at: [0, 0] as [number, number],
                front: 0,
                drawings: faces,
                shows: 'rest',
              },
            ]
          : []),
        // In front of the head: a collar goes round the neck, and a hand can be before the mouth.
        { id: BODY, at: [0, 0], front: 1, drawings: drawn, shows: plain[0]?.name },
      ],
      tall: from.tall,
      ...(from.faces && { faces: from.faces }),
      ...(from.stride && { stride: from.stride }),
      ...(from.lands && { lands: from.lands }),
      moves,
      ...(moods.length > 0 && {
        moods: Object.fromEntries(
          moods.map(([mood, pose]) => [mood, { [HEAD]: { adds: [mood], turn: pose[HEAD]?.turn ?? 0 } }]),
        ),
      }),
      // The shut mouth is the drawing without a word.
      ...(mouths.length > 0 && { talk: { part: HEAD, adds: [...mouths, ''] } }),
      ...(words.has(SHUT) && { blink: { [HEAD]: { adds: [SHUT] } } }),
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

type Talk = NonNullable<Puppet['talk']>;

/** A jaw has no drawings with names. `a` is as far open as it goes, and any other mouth is half open. */
const mouthOf = (talk: Talk, mouth: string): Pose => ({
  [talk.part]:
    'turns' in talk ? { turn: Math.max(...talk.turns) * (mouth === 'a' ? 1 : 0.5) } : { shows: mouth },
});

/** The mouths in the order in which they take turns, out of those that have been drawn. */
function mouthNames(talk: Talk, has: Set<string>): string[] {
  if (!('turns' in talk)) return ('shows' in talk ? talk.shows : talk.adds).filter((mouth) => has.has(mouth));
  const others = [...has].filter((mouth) => mouth !== 'a');
  return talk.turns.flatMap((turn, i) =>
    turn > Math.max(...talk.turns) * 0.7 && has.has('a')
      ? ['a']
      : turn > 0
        ? (others[i % others.length] ?? [])
        : [],
  );
}

/** Whoever is drawn once still breathes. */
const breathing = (shows: string, neck: number): Move => ({
  ms: 3600,
  loop: true,
  frames: [
    [0, { [BODY]: { shows } }],
    [
      0.5,
      {
        [BODY]: { shows, tall: 1.006, wide: 0.998 },
        // The head goes up with the shoulders.
        ...(neck !== 0 && { [HEAD]: { y: neck * 0.006 } }),
      },
    ],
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
