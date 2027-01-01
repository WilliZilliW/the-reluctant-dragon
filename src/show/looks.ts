import type { Move, Pose } from '../engine/core/puppet';
import type { Art } from '../engine/play';
import type { DrawnPuppet } from '../engine/view/figures';
import type { Layer } from '../engine/view/layers';
import type { Picture } from '../engine/view/look';
import { type Cut, iconsOf, painted } from '../engine/view/painted';
import { game } from '../game/game';
import type { Facts, State } from '../game/state';
import { figures } from './figures';
import full from './full.json';
import { letters } from './sign';

const cut = full as unknown as Cut;
const folder = `${import.meta.env.BASE_URL}art/full/`;

/** The hill, the cottage and the street are painted once for every light they are seen in. */
export function pictureOf({ view, variant, flags: { part } }: State): string {
  if (view === 'downs') {
    if (variant === 'fight') return 'downs-morning';
    return part === 1 || variant === 'evening' ? 'downs' : 'downs-day';
  }
  if (view === 'cottage') return part === 1 ? 'cottage' : part === 6 ? 'cottage-night' : 'cottage-day';
  return part >= 5 ? 'village-night' : 'village';
}

/** One painted position of a body, how far the head is lifted from there in degrees, and what the face does meanwhile. */
const seen = (shows: string, lifted = 0, ...face: string[]): Pose => ({
  body: { shows },
  head: { turn: lifted, ...(face.length > 0 && { adds: face }) },
});

/** A little to one side of there. */
const beside = ({ body, head }: Pose, x: number): Pose => ({ body: { ...body, x }, ...(head && { head }) });

/**
 * On his hind legs he is taller than the picture. So he comes a step nearer, out from under the button in the corner, and
 * is a little smaller than on all fours. The joint of the neck is where it is painted, and has to come down with the rest.
 */
const REARS = { size: 0.85, step: { x: -110, y: 50 }, neck: { x: -85, y: -885 } };
function reared(lifted: number): Pose {
  const { size, step, neck } = REARS;
  const { body, head } = seen('red-rears', lifted, 'afraid', 'a');
  return {
    body: { ...body, wide: size, tall: size, ...step },
    head: { ...head, wide: size, tall: size, x: neck.x * (size - 1), y: neck.y * (size - 1) },
  };
}

/** What the dragon does, put together out of the few positions in which he is painted. He looks to the left. */
export function acting(puppet: DrawnPuppet, inRed: boolean): DrawnPuppet {
  const rest = inRed ? 'red-rest' : 'rest';
  const move = (ms: number, frames: [number, Pose][], more: Partial<Move> = {}): Move => ({
    ms,
    ...more,
    frames,
  });
  const breath = (shows: string, ...face: string[]): Move => {
    const calm = seen(shows, 0, ...face);
    return move(
      4800,
      [
        [0, calm],
        [0.45, { ...calm, body: { shows, tall: 1.006, wide: 0.999 } }],
        [1, calm],
      ],
      { loop: true },
    );
  };
  return {
    ...puppet,
    moves: {
      ...puppet.moves,
      rest: breath(rest),
      nods: move(1100, [
        [0, seen(rest)],
        [0.25, seen(rest, -9)],
        [0.5, seen(rest, 2)],
        [0.75, seen(rest, -7)],
        [1, seen(rest)],
      ]),
      starts: move(900, [
        [0, seen(rest, 0, 'afraid')],
        [0.15, seen(rest, 11, 'afraid')],
        [0.7, seen(rest, 9, 'afraid')],
        [1, seen(rest)],
      ]),
      shakes: move(1200, [
        [0, seen(rest, 0, 'glad', 'a')],
        [0.14, seen(rest, 8, 'glad', 'a')],
        [0.32, seen(rest, 1, 'glad', 'a')],
        [0.5, seen(rest, 8, 'glad', 'a')],
        [0.68, seen(rest, 1, 'glad', 'a')],
        [0.84, seen(rest, 5, 'glad')],
        [1, seen(rest, 0, 'glad')],
      ]),
      ...(inRed && {
        stands: breath('red-stands'),
        // From one position to the next at once: while they change, his size would be seen to change as well.
        rears: move(1700, [
          [0, seen('red-stands')],
          [0.12, seen('red-stands')],
          [0.121, reared(0)],
          [0.45, reared(5)],
          [0.799, reared(0)],
          [0.8, seen('red-stands')],
          [1, seen('red-stands')],
        ]),
        // From the bow, as soon as there are cheers.
        lifts: move(
          1100,
          [
            [0, seen('red-stands', -9)],
            [0.3, seen('red-stands', -9)],
            [0.75, seen('red-stands', 8)],
            [1, seen('red-stands', 4)],
          ],
          { stays: true },
        ),
        // His head comes up from the ground, and then the rest of him.
        rises: move(
          1300,
          [
            [0, seen('red-sleeps')],
            [0.2, seen('red-rest', 6)],
            [0.6, seen('red-rest', -6)],
            [0.7, seen('red-stands')],
            [1, seen('red-stands', -3)],
          ],
          { stays: true },
        ),
        sleeps: breath('red-sleeps', 'blink'),
        // With his head on the ground, and awake: in the mouth of the cave, and at night with one eye on the banner.
        peeps: breath('red-sleeps', 'afraid'),
        low: breath('red-sleeps'),
        // So many people. He shakes, and holds his breath, and shakes again.
        trembles: move(
          2600,
          [0, 4, -4, 4, -4, 3, -3, 0, 0].map((x, i, { length }): [number, Pose] => [
            i === length - 1 ? 1 : i * 0.045,
            beside(seen('red-sleeps', 0, 'afraid'), x),
          ]),
          { loop: true },
        ),
        'one eye': breath('red-sleeps', 'hungry'),
      }),
    },
  };
}

/** Whoever is painted in one piece, and breathes, sways or pulls with all of it. The feet stay where they are. */
const whole = (ms: number, frames: [at: number, turn: number, tall: number][], loop = false): Move => ({
  ms,
  ...(loop && { loop }),
  frames: frames.map(([at, turn, tall]) => [at, { body: { shows: 'rest', turn, tall, wide: 2 - tall } }]),
});
const bowing = (puppet: DrawnPuppet): DrawnPuppet => ({
  ...puppet,
  moves: {
    rest: whole(
      4800,
      [
        [0, 0, 1],
        [0.45, 0, 1.006],
        [1, 0, 1],
      ],
      true,
    ),
  },
});
/** She says it herself: he is always this wobbly. At every stroke of the bell they go down with the rope. */
const wobbly = (puppet: DrawnPuppet): DrawnPuppet => ({
  ...puppet,
  moves: {
    rest: whole(
      2600,
      [
        [0, 0, 1],
        [0.2, 0.7, 1],
        [0.45, -0.3, 0.998],
        [0.7, 0.5, 1],
        [1, 0, 1],
      ],
      true,
    ),
    pulls: whole(900, [
      [0, 0, 1],
      [0.25, 0.4, 0.965],
      [0.5, 0.2, 0.97],
      [1, 0, 1],
    ]),
  },
});

/** The lance stays where it has gone in for as long as it is talked about. */
function striking(knight: DrawnPuppet): DrawnPuppet {
  const { points } = knight.moves;
  return points ? { ...knight, moves: { ...knight.moves, strikes: { ...points, stays: true } } } : knight;
}

const watercolour = painted<Facts>({
  id: 'full',
  name: 'Watercolour',
  cut,
  folder,
  figures,
  game,
  picture: pictureOf,
  shows: isSeen,
  // The picture stands still when the mouse moves. That it went with the mouse was tiring.
  look: { lean: [0, 0] },
  drawings: async () => (await import('../../art/plan')).plan,
});

/** Whether something is there now that comes and goes. It follows what can be clicked there and what is said about it. */
function isSeen({ view, variant, flags, had, talk }: State, thing: string): boolean {
  const { part, heap, round, fed, niece } = flags;
  const later = part === 2 || part === 3;
  const fight = variant === 'fight';
  if (view === 'cottage')
    switch (thing) {
      case 'flannel':
        return later && !had.includes('flannel');
      // Mother burns the same bracken that lies there, and stops when it is gone.
      case 'bracken':
      case 'smoke':
        return later && !had.includes('bracken');
      case 'flags':
        return part === 2;
      case 'two':
        return part === 3;
      default:
        return false;
    }
  if (view === 'village')
    switch (thing) {
      case 'banner':
      case 'left over':
        return variant === 'night';
      case 'pies':
      case 'helmet':
        return variant !== 'night';
      case 'curtain':
        return later && !had.includes('lace');
      case 'garlands':
        return later;
      case 'garland piece':
        return later && !had.includes('garland');
      case 'nosebag':
        return part === 2;
      case 'box':
        return later && niece && !had.includes('badger');
      default:
        return false;
    }
  switch (thing) {
    case 'sheep':
      return !fight;
    case 'pot':
      return fed && part === 1;
    // The spark makes it, while they talk about the fight.
    case 'spot':
      return part === 3 && heap === 'bare' && talk?.id !== 'persuade';
    case 'straw':
      return heap === 'straw';
    case 'ready':
      return heap === 'ready' && (!fight || round < 2);
    case 'spear':
      return part === 3;
    case 'crowd':
      return round !== 2 && round !== 4;
    case 'their hats':
      return round < 2;
    // The parson has found his hat again. It is not his.
    case 'his hat':
      return round === 3;
    case 'crowd behind':
    case 'crowd up':
    case 'hats in the air':
      return round === 2 || round === 4;
    case 'smoke':
      return round === 2;
    case 'smoke near':
      return round === 2;
    case 'haze':
    case 'curl':
    case 'pie':
      return round >= 3;
    default:
      return false;
  }
}

/**
 * How far below the top of their flight the two hats are. They are thrown by a cue, and nobody sees them before and
 * afterwards: hats that hang in the sky for a whole round are no hats.
 */
const GONE = -500;
export const flight = { below: GONE, over: () => (flight.below = GONE) };
const flown = new WeakMap<Layer, Layer>();
function thrown(layer: Layer): Layer {
  const known = flown.get(layer);
  if (known || !layer.id.endsWith('hats in the air') || !layer.box) return known ?? layer;
  const { box } = layer;
  const made: Layer = {
    ...layer,
    box: {
      ...box,
      get y() {
        return box.y + flight.below;
      },
    },
    paint: layer.paint.map((paint) => (ctx) => {
      ctx.translate(0, flight.below);
      paint(ctx);
    }),
  };
  flown.set(layer, made);
  return made;
}

/** The sign of the last night, with its words in the language of the player. */
const signed = new Map<string, Picture>();

let people: Record<string, DrawnPuppet> | undefined;
export const arts: Art<Facts>[] = [
  {
    ...watercolour,
    paint: (state, changes, spoken) => {
      const picture = watercolour.paint(state, changes, spoken);
      if (picture && isSeen(state, 'hats in the air'))
        return { ...picture, ...(picture.layers && { layers: picture.layers.map(thrown) }) };
      if (!picture || !isSeen(state, 'banner')) return picture;
      const key = `${picture.key} ${spoken.language}`;
      const known = signed.get(key);
      if (known) return known;
      const [first = []] = Object.values(picture.passes);
      const made = {
        ...picture,
        key,
        passes: { ...picture.passes, picture: [...first, letters(spoken.say)] },
      };
      signed.set(key, made);
      return made;
    },
    puppets: () => {
      if (people) return people;
      const all = watercolour.puppets?.() ?? {};
      const { dragon, knight, bowing: bow, shoulders } = all;
      if (!dragon) return all;
      people = cut.films?.dragon
        ? {
            ...all,
            dragon: acting(dragon, false),
            'dragon in red': acting(dragon, true),
            ...(knight && { knight: striking(knight) }),
            ...(bow && { bowing: bowing(bow) }),
            ...(shoulders && { shoulders: wobbly(shoulders) }),
          }
        : all;
      return people;
    },
  },
];

export const icons = iconsOf(cut, folder);
