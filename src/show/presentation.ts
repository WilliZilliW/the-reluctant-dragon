import { BEASTS, BIRDS, beast, bird } from '../engine/core/animals';
import { person } from '../engine/core/person';
import { riding } from '../engine/core/ride';
import type { Floor } from '../engine/core/walk';
import type { Goal, Presentation } from '../engine/play';
import type { Cast } from '../engine/view/figures';
import { arranged, crossed, type Facts, type State } from '../game/state';
import { cues } from './cues';

/** The ground is a strip along the lower edge, the same in all three places. */
const ground: Floor = {
  area: [
    [60, 960],
    [60, 815],
    [1860, 815],
    [1860, 960],
  ],
  far: { y: 815, scale: 0.95 },
  near: { y: 960, scale: 1.06 },
};

const HORSE = { ...BEASTS.horse, tall: 300 };

function inCottage({ flags }: State, from?: string): Cast[] {
  if (flags.part === 6)
    return [
      { id: 'boy', x: 800, y: 900, faces: 'right' },
      { id: 'father', name: 'Father', x: 420, y: 850, faces: 'right' },
      { id: 'mother', name: 'Mother', x: 1100, y: 850, faces: 'left', mood: 'glad' },
      { id: 'george', name: 'St George', x: 1420, y: 870, faces: 'left', mood: 'glad' },
    ];
  return [
    {
      id: 'boy',
      x: from === 'downs' ? 1690 : from === 'village' ? 230 : 800,
      y: 900,
      faces: from === 'downs' ? 'left' : 'right',
    },
    { id: 'mother', name: 'Mother', x: 1100, y: 850, faces: 'left' },
  ];
}

function onHill({ flags, variant }: State): Cast[] {
  if (variant === 'fight') return atFight(flags);
  return [
    { id: 'boy', x: 300, y: 900, faces: 'right' },
    {
      id: 'dragon',
      name: 'Dragon',
      x: 1500,
      y: 815,
      faces: 'left',
      move: 'lies',
      mood: flags.fed ? 'glad' : undefined,
    },
    ...(flags.part === 3
      ? ([
          { id: 'george', name: 'St George', x: 600, y: 880, faces: 'right' },
          { id: 'horse', x: 620, y: 500, scale: 0.5, foot: 500, faces: 'left', move: 'grazes' },
        ] satisfies Cast[])
      : []),
    ...(flags.princess
      ? [
          {
            id: 'princess',
            puppet: 'badger',
            x: 840,
            y: 625,
            foot: 780,
            scale: 0.9,
            faces: 'left' as const,
            move: 'sits',
          },
        ]
      : []),
  ];
}

function atFight({ round, trouble }: Facts): Cast[] {
  const strays = round === 2 && trouble;
  return [
    { id: 'boy', x: 1010, y: 940, faces: 'right' },
    { id: 'mother', name: 'Mother', x: 420, y: 930, faces: 'right' },
    { id: 'charlotte', name: 'Charlotte', x: 545, y: 940, faces: 'right' },
    { id: 'keeper', name: 'Innkeeper', x: 680, y: 950, faces: 'right' },
    {
      id: 'knight',
      name: 'St George',
      x: 1150,
      y: 815,
      faces: 'right',
      mood: round === 1 ? 'afraid' : undefined,
    },
    {
      id: 'princess',
      puppet: 'badger',
      faces: 'left',
      walks: true,
      ...(strays
        ? { x: 850, y: 900, move: 'rest' }
        : { x: 840, y: 625, foot: 780, scale: 0.9, move: 'sits' }),
    },
    // In the first round one sees no more of him than has come out of the cave.
    round < 2
      ? {
          id: 'dragon',
          name: 'Dragon',
          x: 1990,
          y: 700,
          scale: 0.8,
          foot: 700,
          faces: 'left',
          move: 'lies',
          mood: 'afraid',
        }
      : {
          id: 'dragon',
          name: 'Dragon',
          x: 1560,
          y: 815,
          scale: 0.95,
          faces: 'left',
          move: round === 4 ? 'lies' : 'rest',
        },
  ];
}

/** Six in the street. The seventh sits in the helmet. */
function hens({ hens: how }: Facts): Cast[] {
  return [0, 1, 2, 3, 4, 5].map((n): Cast => {
    const id = `hen${n}`;
    if (how === 'six')
      return { id, puppet: 'hen', x: 710 + n * 62, y: 930, faces: 'left', move: 'pecks', walks: true };
    const [x, y] = [
      [730, 880],
      [800, 930],
      [860, 890],
      [920, 940],
      [970, 895],
      [1010, 935],
    ][n] as [number, number];
    return {
      id,
      puppet: 'hen',
      x,
      y,
      faces: n % 2 ? 'left' : 'right',
      byChance: true,
      does: [
        { move: 'pecks' },
        { walk: { x: x + 70 - 28 * n, y: 885 + ((n * 23) % 50) } },
        { wait: [400, 2400] },
        { walk: { x, y } },
        { look: n % 2 ? 'right' : 'left' },
      ],
    };
  });
}

function inStreet({ flags }: State, from?: string): Cast[] {
  if (flags.part === 5)
    return [
      { id: 'boy', x: 800, y: 930, faces: 'right' },
      { id: 'george', name: 'St George', x: 480, y: 870, faces: 'right' },
      { id: 'dragon', name: 'Dragon', x: 1420, y: 870, faces: 'left', move: 'lies', mood: 'glad' },
    ];
  return [
    { id: 'boy', x: from === 'downs' ? 1700 : 230, y: 920, faces: from === 'downs' ? 'left' : 'right' },
    { id: 'keeper', name: 'Innkeeper', x: 990, y: 830, faces: flags.part === 2 ? 'left' : 'front' },
    // Behind the half-door as long as she has been eaten.
    flags.niece
      ? {
          id: 'charlotte',
          name: 'Charlotte',
          walks: true,
          ...(flags.part === 2
            ? { x: 310, y: 900, faces: 'right' as const }
            : { x: 1230, y: 890, faces: 'left' as const }),
        }
      : { id: 'charlotte', name: 'Charlotte', x: 1575, y: 640, scale: 0.8, foot: 640, faces: 'left' },
    ...hens(flags),
    ...(flags.part === 2
      ? ([
          { id: 'george', name: 'St George', x: 470, y: 860, faces: 'right' },
          { id: 'horse', x: 1230, y: 815, scale: 0.9, faces: 'left' },
        ] satisfies Cast[])
      : []),
  ];
}

const goals = ({ flags }: State): Goal[] => {
  const { part } = flags;
  const all: Goal[] = [{ text: 'Find out what Father saw on the hill', done: flags.met }];
  if (flags.met) all.push({ text: 'Get the dragon some supper', done: flags.fed });
  if (flags.fed) all.push({ text: 'Find three words for the dragon’s poem', done: flags.poem });
  if (part >= 2)
    all.push({
      text: 'Let St George see and hear that it isn’t so',
      done: crossed(flags) === 3,
      steps: [
        { text: 'Seven hens, eaten like peas', done: flags.hens === 'seven' },
        { text: 'The church bell, swallowed', done: flags.bell },
        { text: 'The niece, on Tuesday', done: flags.niece },
      ],
    });
  if (part >= 3)
    all.push({
      text: 'Get everything for a fight that hurts nobody',
      done: arranged(flags) === 3,
      steps: [
        { text: 'Smoke', done: flags.heap === 'ready' },
        { text: 'A place that doesn’t hurt, and something red round it', done: flags.red },
        { text: 'A Princess', done: flags.princess },
      ],
    });
  if (part >= 4)
    all.push({
      text:
        [
          '',
          'The people can see too much',
          'The people want to know what it is about',
          'The people find it too polite',
        ][flags.round] || 'Give the people their fight',
      done: part > 4 || flags.round === 4,
    });
  if (part >= 5) all.push({ text: 'Get the dragon out of the road, and home', done: part > 5 });
  return all;
};

/**
 * How the game looks and is laid out. It has no pictures yet, so the engine draws everything itself, and `bodies` tells how
 * those are built who move.
 */
export const presentation: Presentation<Facts> = {
  title: 'The Reluctant Dragon',
  tagline: 'After the story by Kenneth Grahame',
  bodies: {
    boy: person({ tall: 262, heads: 4.7 }),
    mother: person({ tall: 340, heads: 5.4, gown: true, wide: 0.3 }),
    father: person({ tall: 372, heads: 5.8, wide: 0.29 }),
    george: person({ tall: 368, heads: 5.9 }),
    keeper: person({ tall: 318, heads: 4.4, wide: 0.44 }),
    charlotte: person({ tall: 252, heads: 4.5, gown: true }),
    dragon: beast({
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
    }),
    horse: beast(HORSE),
    knight: riding(person({ tall: 330, heads: 5.9 }), beast(HORSE)),
    badger: beast({ ...BEASTS.pig, tall: 92, tail: 0.3 }),
    hen: bird({ ...BIRDS.hen }),
  },
  hero: 'boy',
  cast: (state, from) =>
    state.view === 'cottage'
      ? inCottage(state, from)
      : state.view === 'downs'
        ? onHill(state)
        : inStreet(state, from),
  floor: () => ground,
  textAt: 'bottom',
  speakers: {
    '': { colour: '#f6ead0' },
    Dragon: { colour: '#9fd0f5' },
    'St George': { colour: '#fff3b8' },
    Mother: { colour: '#f7b3a4' },
    Father: { colour: '#d8cfae' },
    Innkeeper: { colour: '#f8bd75' },
    Charlotte: { colour: '#f7cbe6' },
    'A voice': { colour: '#cfe0c4' },
    'Another voice': { colour: '#c0d2e6' },
    Everybody: { colour: '#ffffff' },
  },
  cues,
  goals,
  ending: () => ({
    text: [
      'St George stayed to breakfast, and then to dinner, and then there was a wall to be mended. The next place is still waiting, and it is still raining there.',
      'The dragon comes down every Tuesday to read. The innkeeper has sold sixty pies, or forty.',
      'The badger was not hurt. He has kept the lace.',
    ],
    stays: true,
  }),
  credits: [
    {
      heading: 'The story',
      lines: ['After “The Reluctant Dragon” by Kenneth Grahame, from “Dream Days”, 1898.'],
    },
    { heading: 'Pictures and sounds', lines: ['None yet. What is seen is drawn by the engine.'] },
  ],
};
