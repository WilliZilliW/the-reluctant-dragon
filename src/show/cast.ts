import { BEASTS, BIRDS, beast, bird } from '../engine/core/animals';
import type { Body } from '../engine/core/body';
import { person } from '../engine/core/person';
import type { Pose } from '../engine/core/puppet';
import { riding } from '../engine/core/ride';
import type { Cast } from '../engine/view/figures';
import type { Facts, State } from '../game/state';

/** Who is where, and how they are built. */

const HORSE = { ...BEASTS.horse, tall: 300 };

/** The dragon: long and heavy, on four legs, and the only animal here that sleeps. */
function dragonBody(): Body {
  const body = beast({
    tall: 300,
    long: 1.55,
    deep: 0.5,
    legs: 0.52,
    neck: 0.72,
    leans: 38,
    head: 0.52,
    skull: 0.5,
    ears: 0.36,
    tail: 1.15,
    raised: 42,
    curl: -9,
    limb: 0.15,
  });
  const lying: Pose = body.moves.lies?.frames.at(-1)?.[1] ?? {};
  const asleep = (neck: number, up: number): Pose => ({
    ...lying,
    body: { ...lying.body, y: (lying.body?.y ?? 0) - up },
    neck: { turn: neck },
    head: { turn: 6 - neck },
    ears: { turn: -20 },
    eyes: { shows: 'shut' },
  });
  const sleeps = {
    ms: 5200,
    loop: true,
    frames: [
      [0, asleep(88, 0)],
      [0.45, asleep(84, 5)],
      [1, asleep(88, 0)],
    ] as [number, Pose][],
  };
  return { ...body, moves: { ...body.moves, sleeps } };
}

export const bodies: Record<string, Body> = {
  boy: person({ tall: 262, heads: 4.7 }),
  mother: person({ tall: 340, heads: 5.4, gown: true, wide: 0.3 }),
  father: person({ tall: 372, heads: 5.8, wide: 0.29 }),
  george: person({ tall: 368, heads: 5.9 }),
  innkeeper: person({ tall: 318, heads: 4.4, wide: 0.44 }),
  charlotte: person({ tall: 252, heads: 4.5, gown: true }),
  // The engine makes the colours out of the names for as long as there are no drawings. This one gives blue.
  poet: dragonBody(),
  horse: beast(HORSE),
  knight: riding(person({ tall: 330, heads: 5.9 }), beast(HORSE)),
  badger: beast({ ...BEASTS.pig, tall: 92, tail: 0.3 }),
  hen: bird({ ...BIRDS.hen, tall: 84 }),
};

type Where = Partial<Cast> & { x: number; y: number };
const boy = (at: Where): Cast => ({ id: 'boy', ...at });
const mother = (at: Where): Cast => ({ id: 'mother', name: 'Mother', ...at });
const george = (at: Where): Cast => ({ id: 'george', name: 'St George', ...at });
const charlotte = (at: Where): Cast => ({ id: 'charlotte', name: 'Charlotte', ...at });
const innkeeper = (at: Where): Cast => ({ id: 'keeper', puppet: 'innkeeper', name: 'Innkeeper', ...at });
const dragon = (at: Where): Cast => ({ id: 'dragon', puppet: 'poet', name: 'Dragon', faces: 'left', ...at });

/** On the stone, unless she is told to be somewhere else. */
const princess = (at: Partial<Cast> = {}): Cast => ({
  id: 'princess',
  puppet: 'badger',
  x: 830,
  y: 625,
  foot: 780,
  scale: 0.9,
  faces: 'left',
  move: 'sits',
  ...at,
});

function inCottage({ flags }: State, from?: string): Cast[] {
  if (flags.part === 6)
    return [
      boy({ x: 800, y: 900, faces: 'right' }),
      { id: 'father', name: 'Father', x: 420, y: 850, faces: 'right' },
      mother({ x: 1100, y: 850, faces: 'left', mood: 'glad' }),
      george({ x: 1420, y: 870, faces: 'left', mood: 'glad' }),
    ];
  return [
    boy({
      x: from === 'downs' ? 1690 : from === 'village' ? 230 : 800,
      y: 900,
      faces: from === 'downs' ? 'left' : 'right',
    }),
    mother({ x: 1100, y: 850, faces: 'left' }),
  ];
}

function onHill({ flags, variant }: State): Cast[] {
  if (variant === 'fight') return atFight(flags);
  const lies = dragon({ x: 1440, y: 815, move: 'lies', mood: flags.fed ? 'glad' : undefined });
  if (flags.part < 3) return [boy({ x: 300, y: 900, faces: 'right' }), lies];
  // The evening before the fight all three of them sit in the clover.
  const together = variant === 'evening';
  return [
    boy(together ? { x: 960, y: 930, faces: 'left', move: 'sits' } : { x: 300, y: 900, faces: 'right' }),
    lies,
    george(together ? { x: 750, y: 920, faces: 'right', move: 'sits' } : { x: 600, y: 880, faces: 'right' }),
    { id: 'horse', x: 620, y: 500, scale: 0.5, foot: 500, faces: 'left', move: 'grazes' },
    // Until she sits on the stone she waits outside the picture, because somebody who comes later would have no body.
    princess(flags.princess ? {} : { x: -600 }),
  ];
}

function atFight({ round, trouble }: Facts): Cast[] {
  return [
    boy({ x: 990, y: 945, faces: 'right' }),
    mother({ x: 420, y: 930, faces: 'right' }),
    charlotte({ x: 545, y: 940, faces: 'right' }),
    innkeeper({ x: 670, y: 950, faces: 'right' }),
    {
      id: 'knight',
      name: 'St George',
      x: 1080,
      y: 815,
      faces: 'right',
      mood: round === 1 ? 'afraid' : undefined,
    },
    princess(
      round === 2 && trouble
        ? { walks: true, x: 850, y: 900, foot: 900, scale: 1, move: 'rest' }
        : { walks: true },
    ),
    // In the first round one sees no more of him than has come out of the cave.
    round < 2
      ? dragon({ x: 1990, y: 700, scale: 0.8, foot: 700, move: 'lies', mood: 'afraid' })
      : dragon({ x: 1730, y: 815, scale: 0.95, move: round === 4 ? 'sleeps' : 'rest' }),
  ];
}

const HENS: [x: number, y: number][] = [
  [730, 880],
  [800, 930],
  [860, 890],
  [920, 940],
  [970, 895],
  [1010, 935],
];

/** Six in the street. The seventh sits in the helmet. */
const hens = ({ hens: how }: Facts): Cast[] =>
  HENS.map(([x, y], n): Cast => {
    const hen = { id: `hen${n}`, puppet: 'hen' };
    const [here, there] = n % 2 ? (['left', 'right'] as const) : (['right', 'left'] as const);
    if (how === 'six') return { ...hen, x: 710 + n * 62, y: 930, faces: 'left', move: 'pecks', walks: true };
    return {
      ...hen,
      x,
      y,
      faces: here,
      byChance: true,
      does: [
        { move: 'pecks' },
        { walk: { x: x + 70 - 28 * n, y: 885 + ((n * 23) % 50) } },
        { wait: [400, 2400] },
        { walk: { x, y } },
        { look: there },
      ],
    };
  });

function inStreet({ flags }: State, from?: string): Cast[] {
  if (flags.part >= 5)
    return [
      boy({ x: 800, y: 930, faces: 'right' }),
      george({ x: 480, y: 870, faces: 'right' }),
      dragon({ x: 1400, y: 870, move: 'sleeps' }),
    ];
  const early = flags.part === 2;
  return [
    boy({ x: from === 'downs' ? 1700 : 230, y: 920, faces: from === 'downs' ? 'left' : 'right' }),
    innkeeper({ x: 975, y: 830, faces: early ? 'left' : 'front' }),
    // Behind the half-door for as long as she has been eaten.
    !flags.niece
      ? charlotte({ x: 1580, y: 690, scale: 0.75, foot: 690, faces: 'left' })
      : early
        ? charlotte({ x: 310, y: 900, faces: 'right', walks: true })
        : charlotte({ x: 1230, y: 890, faces: 'left', walks: true }),
    ...hens(flags),
    ...(early
      ? [
          george({ x: 470, y: 860, faces: 'right' }),
          { id: 'horse', x: 1275, y: 815, scale: 0.9, faces: 'left' as const },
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
