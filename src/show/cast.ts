import { BEASTS, BIRDS, beast, bird } from '../engine/core/animals';
import type { Body } from '../engine/core/body';
import { person } from '../engine/core/person';
import { riding } from '../engine/core/ride';
import type { Cast } from '../engine/view/figures';
import type { Colours } from '../engine/view/plain';
import type { Facts, State } from '../game/state';
import { dragonBody, dragonBowing, dragonInRed } from './dragon-body';

/** Who is where, and how they are built. */

const HORSE = { ...BEASTS.horse, tall: 300 };

export const bodies: Record<string, Body> = {
  boy: person({ tall: 280, heads: 4.2, legs: 0.44, wide: 0.26 }),
  mother: person({ tall: 340, heads: 5.4, gown: true, wide: 0.3 }),
  father: person({ tall: 352, heads: 5.8, wide: 0.29 }),
  george: person({ tall: 368, heads: 5.9 }),
  innkeeper: person({ tall: 318, heads: 4.4, wide: 0.44 }),
  charlotte: person({ tall: 260, heads: 4.5, gown: true }),
  dragon: dragonBody,
  'dragon in red': dragonInRed,
  horse: beast(HORSE),
  // The bow of the dragon, and Charlotte on the shoulders of the Boy: see `drawn/`. Nobody is built like that.
  bowing: dragonBowing,
  shoulders: person({ tall: 352, heads: 5.4 }),
  knight: riding(person({ tall: 330, heads: 5.9 }), beast(HORSE)),
  // The badger, in the lace curtain.
  princess: beast({ ...BEASTS.pig, tall: 92, tail: 0.3 }),
  hen: bird({ ...BIRDS.hen, tall: 84 }),
};

/** What the words say about them has to be seen before there are pictures: a blue dragon, a white horse. */
export const colours: Record<string, Partial<Colours>> = {
  boy: { skin: '#e8c39a', coat: '#7d8a4a', legs: '#6b5138', hair: '#b98a4a' },
  mother: { skin: '#e3b48f', coat: '#56708c', hair: '#8a5a34' },
  father: { skin: '#d9a57c', coat: '#7d8f5a', legs: '#5b4a3a', hair: '#8f7d68' },
  george: { skin: '#f0cdb0', coat: '#b9bfc4', legs: '#8b949c', hair: '#d8b25c' },
  innkeeper: { skin: '#e8a98a', coat: '#a8623a', legs: '#4f4438', hair: '#6a4a34' },
  charlotte: { skin: '#edc3a0', coat: '#c98a94', hair: '#a5522c' },
  dragon: { coat: '#3f86a8' },
  'dragon in red': { coat: '#3f86a8' },
  bowing: { coat: '#3f86a8' },
  shoulders: { skin: '#e8c39a', coat: '#7d8a4a', legs: '#6b5138', hair: '#a5522c' },
  horse: { coat: '#e6e1d6' },
  knight: {
    coat: '#e6e1d6',
    rider: { skin: '#f0cdb0', coat: '#b9bfc4', legs: '#8b949c', hair: '#d8b25c' },
  },
  princess: { coat: '#f3efe4' },
  hen: { coat: '#a65f38' },
};

type Where = Partial<Cast> & { x: number; y: number };
const boy = (at: Where): Cast => ({ id: 'boy', ...at });
const mother = (at: Where): Cast => ({ id: 'mother', name: 'Mother', ...at });
const george = (at: Where): Cast => ({ id: 'george', name: 'St George', ...at });
const charlotte = (at: Where): Cast => ({ id: 'charlotte', name: 'Charlotte', ...at });
const innkeeper = (at: Where): Cast => ({ id: 'keeper', puppet: 'innkeeper', name: 'Innkeeper', ...at });
/** As soon as the flannel is round his neck he is another figure. */
const dragon = ({ red }: Facts, at: Where): Cast => ({
  id: 'dragon',
  name: 'Dragon',
  faces: 'left',
  ...(red && { puppet: 'dragon in red' }),
  ...at,
});

/** On the stone, unless she is told to be somewhere else. */
const princess = (at: Partial<Cast> = {}): Cast => ({
  id: 'princess',
  x: 700,
  y: 612,
  foot: 720,
  scale: 0.9,
  faces: 'left',
  move: 'sits',
  ...at,
});

function inCottage({ flags }: State, from?: string): Cast[] {
  if (flags.part === 6)
    return [
      // Beside the loaf on the table: in front of it, it was a collar round his neck.
      boy({ x: 860, y: 758, faces: 'right' }),
      { id: 'father', name: 'Father', x: 420, y: 745, faces: 'right' },
      mother({ x: 1100, y: 745, faces: 'left', mood: 'glad' }),
      george({ x: 1420, y: 760, faces: 'left', mood: 'glad' }),
    ];
  return [
    boy({
      x: from === 'downs' ? 1690 : from === 'village' ? 230 : 860,
      y: 758,
      faces: from === 'downs' ? 'left' : 'right',
    }),
    mother({ x: 1100, y: 745, faces: 'left' }),
  ];
}

/** The opening screen. There is no fourth round in the first part of the story, so the game is never like this. */
export const ON_COVER = { met: true, round: 4 } satisfies Partial<Facts>;

function onHill({ flags, variant }: State): Cast[] {
  if (variant === 'fight') return atFight(flags);
  if (flags.part === 1 && flags.round === ON_COVER.round)
    return [
      boy({ x: 905, y: 735, faces: 'left', move: 'sits' }),
      dragon(flags, { x: 1372, y: 750, scale: 0.92, mood: 'glad' }),
    ];
  const lies = dragon(flags, { x: 1372, y: 750, scale: 0.92, mood: flags.fed ? 'glad' : 'hungry' });
  if (flags.part < 3) return [boy({ x: 300, y: 760, faces: 'right' }), lies];
  // The evening before the fight all three of them sit in the clover.
  const together = variant === 'evening';
  return [
    boy(together ? { x: 850, y: 700, faces: 'left', move: 'sits' } : { x: 300, y: 760, faces: 'right' }),
    lies,
    george(together ? { x: 430, y: 752, faces: 'right', move: 'sits' } : { x: 505, y: 750, faces: 'right' }),
    { id: 'horse', x: 800, y: 566, scale: 0.42, foot: 566, faces: 'left', move: 'grazes' },
    ...(flags.princess ? [princess()] : []),
  ];
}

/** St George's place on the morning of the fight. He comes back to it from every gallop. */
export const KNIGHT = { x: 1090, y: 740 };

/** In the cave, where one sees no more of him than his head, and halfway out of it. */
export const IN_CAVE = { x: 2136, y: 674 };
export const HALF_OUT = { x: 1940, y: 674 };

function inFight(flags: Facts): Cast {
  const { round, trouble, low } = flags;
  // So far behind St George that the lance goes in front of him, and before the edge of the cave.
  if (round > 1)
    return dragon(flags, {
      x: 1800,
      y: 750,
      scale: 0.9,
      foot: 735,
      ...(round === 3 && trouble
        ? { puppet: 'bowing' }
        : { move: round === 4 ? 'sleeps' : low ? 'low' : 'stands' }),
    });
  const behind = { scale: 0.8, foot: 674 };
  return low
    ? dragon(flags, { ...HALF_OUT, ...behind, move: 'low' })
    : dragon(flags, { ...IN_CAVE, ...behind, mood: 'afraid', move: trouble ? 'trembles' : 'peeps' });
}

function atFight(flags: Facts): Cast[] {
  const { round, trouble } = flags;
  return [
    boy({ x: 930, y: 758, faces: 'right' }),
    mother({ x: 320, y: 770, faces: 'right' }),
    charlotte({ x: 545, y: 742, faces: 'right' }),
    innkeeper({ x: 430, y: 760, faces: 'right' }),
    {
      id: 'knight',
      name: 'St George',
      ...KNIGHT,
      faces: 'right',
    },
    // On the way to the pies she comes round the sheep. Nearer to the people they would all stand in front of her.
    princess(
      round === 2 && trouble
        ? { walks: true, x: 822, y: 806, foot: 806, scale: 1, move: 'rest' }
        : { walks: true },
    ),
    inFight(flags),
  ];
}

/** So high up that what is said does not stand over their heads. */
const HENS: [x: number, y: number][] = [
  [722, 716],
  [792, 752],
  [858, 722],
  [916, 756],
  [972, 726],
  [1030, 750],
];

/** On the day of the feast they are at the haystack: there is more to say in the street, and it would stand over them. */
const AT_THE_HAY: [x: number, y: number][] = [
  [1766, 742],
  [1772, 790],
  [1810, 734],
  [1832, 782],
  [1868, 746],
  [1888, 792],
];

/** Six in the street. The seventh sits in the helmet. */
const hens = ({ hens: how, part }: Facts): Cast[] =>
  (part === 3 ? AT_THE_HAY : HENS).map(([x, y], n): Cast => {
    const hen = { id: `hen${n}`, puppet: 'hen' };
    const [here, there] = n % 2 ? (['left', 'right'] as const) : (['right', 'left'] as const);
    if (how === 'six') return { ...hen, x: 702 + n * 66, y: 752, faces: 'left', move: 'pecks', walks: true };
    return {
      ...hen,
      x,
      y,
      faces: here,
      byChance: true,
      does: [
        { move: 'pecks' },
        { walk: part === 3 ? { x: x + 14 - 7 * n, y } : { x: x + 70 - 28 * n, y: 712 + ((n * 23) % 46) } },
        { wait: [400, 2400] },
        { walk: { x, y } },
        { look: there },
      ],
    };
  });

const AT_NIGHT = { deep: 'sleeps', 'one eye': 'one eye', awake: 'rest', up: 'stands' } as const;

function inStreet({ flags }: State, from?: string): Cast[] {
  if (flags.part >= 5)
    return [
      boy({ x: 740, y: 732, faces: 'right' }),
      george({ x: 480, y: 742, faces: 'right' }),
      // As large as on the hill. Standing up he would not fit under the edge of the picture otherwise.
      dragon(flags, { x: 1400, y: 758, scale: 0.9, move: AT_NIGHT[flags.sleep] }),
    ];
  const early = flags.part === 2;
  return [
    boy({
      x: from === 'downs' ? 1700 : 230,
      y: 758,
      faces: from === 'downs' ? 'left' : 'right',
      // The two of them are one picture, where he stands.
      ...(flags.up && { puppet: 'shoulders', faces: 'right' }),
    }),
    innkeeper({ x: 945, y: 715, faces: 'left' }),
    ...(flags.up
      ? []
      : [
          // Behind the half-door for as long as she has been eaten.
          !flags.niece
            ? charlotte({ x: 1580, y: 512, scale: 0.75, foot: 600, faces: 'left' })
            : early
              ? // Between the bell rope and St George, so that she hides neither of them nor the Boy.
                charlotte({ x: 385, y: 748, faces: 'right', walks: true })
              : charlotte({ x: 1230, y: 704, faces: 'left', walks: true }),
        ]),
    ...hens(flags),
    ...(early
      ? [
          george({ x: 470, y: 745, faces: 'right' }),
          { id: 'horse', x: 1275, y: 705, scale: 0.9, faces: 'left' as const },
        ]
      : []),
  ];
}

export const cast = (state: State, from?: string): Cast[] =>
  state.view === 'cottage'
    ? inCottage(state, from)
    : state.view === 'downs'
      ? onHill(state)
      : inStreet(state, from);
