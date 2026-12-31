import type { Move, Pose } from '../engine/core/puppet';
import type { Art } from '../engine/play';
import type { DrawnPuppet } from '../engine/view/figures';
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

/** What the dragon does, put together out of the few positions in which he is painted. He looks to the left. */
function acting(puppet: DrawnPuppet, inRed: boolean): DrawnPuppet {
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
        rears: move(1700, [
          [0, seen('red-stands')],
          [0.12, seen('red-rears', 0, 'afraid', 'a')],
          [0.45, seen('red-rears', 5, 'afraid', 'a')],
          [0.8, seen('red-stands')],
          [1, seen('red-stands')],
        ]),
        sleeps: breath('red-sleeps', 'blink'),
        // With his head on the ground, and awake: in the mouth of the cave, and at night with one eye on the banner.
        peeps: breath('red-sleeps', 'afraid'),
        'one eye': breath('red-sleeps', 'hungry'),
      }),
    },
  };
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

/** The sign of the last night, with its words in the language of the player. */
const signed = new Map<string, Picture>();

let people: Record<string, DrawnPuppet> | undefined;
export const arts: Art<Facts>[] = [
  {
    ...watercolour,
    paint: (state, changes, spoken) => {
      const picture = watercolour.paint(state, changes, spoken);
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
      const { dragon } = all;
      if (!dragon) return all;
      people = cut.films?.dragon
        ? { ...all, dragon: acting(dragon, false), 'dragon in red': acting(dragon, true) }
        : all;
      return people;
    },
  },
];

export const icons = iconsOf(cut, folder);
