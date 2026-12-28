import type { GameDef, PuzzleDef } from '../../core/types';

/**
 * An attic full of puzzles, one of every kind. Shows what the engine can do with things that are turned, laid, written
 * and stopped in time. Nothing here is from any real game. `npm run dev` and /tests/room/attic.html opens it, and
 * `?typing` behind the address brings a line for writing what to do.
 */
export type AtticFlags = { open: number; past: number; found: boolean };

const box = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
const NUMBERS = [...'0123456789'];
const LEVER = [
  { picture: 'down', shows: 'down' },
  { picture: 'up', shows: 'up' },
];
const more = (what: string): Pick<PuzzleDef<AtticFlags>, 'solved' | 'passed' | 'sounds'> => ({
  solved: (t) => {
    t.set({ open: t.state.flags.open + 1 });
    t.say(what);
  },
  passed: (t) => {
    t.set({ past: t.state.flags.past + 1 });
    t.say('You find another way.');
  },
  sounds: { move: 'click', right: 'snap', wrong: 'knock', solved: 'chime' },
});

export const puzzles: Record<string, PuzzleDef<AtticFlags>> = {
  // It opens only when somebody pulls at it.
  chest: {
    title: 'A lock with three rings',
    text: 'Somebody has scratched into the lid: *Seven, four, seven.*',
    dials: [{ faces: NUMBERS }, { faces: NUMBERS, label: 'middle ring' }, { faces: NUMBERS }],
    answer: [7, 4, 7],
    tries: 'Pull',
    wrong: (t, tried) => t.say(tried > 1 ? 'It still does not open.' : 'It does not open.'),
    patience: { tries: 2 },
    ...more('The lid comes up.'),
  },
  // Every lever moves the ones beside it. It opens by itself.
  levers: {
    title: 'Four levers',
    size: { w: 900, h: 360 },
    dials: [0, 1, 2, 3].map((i) => ({
      faces: LEVER,
      x: 130 + i * 210,
      y: 180,
      w: 150,
      h: 260,
      turns: Object.fromEntries([i - 1, i + 1].filter((n) => n >= 0 && n < 4).map((n) => [n, 1])),
    })),
    answer: [1, 1, 1, 1],
    ...more('Something falls into its place in the wall.'),
  },
  // Pieces that are carried to their places and turned. What is right stays.
  picture: {
    title: 'A torn picture',
    size: { w: 1300, h: 560 },
    pieces: {
      roof: { label: 'corner with a roof', picture: 'roof', w: 200, h: 200, x: 820, y: 150, turns: 4 },
      moon: {
        label: 'corner with the moon',
        picture: 'moon',
        w: 200,
        h: 200,
        x: 1120,
        y: 180,
        turns: 4,
        begin: { turn: 1 },
      },
      door: {
        label: 'corner with a door',
        picture: 'door',
        w: 200,
        h: 200,
        x: 900,
        y: 410,
        begin: { turn: 3 },
        turns: 4,
      },
      tree: {
        label: 'corner with a tree',
        picture: 'tree',
        w: 200,
        h: 200,
        x: 1160,
        y: 420,
        when: ({ flags }) => flags.found,
      },
    },
    places: {
      a: { x: 200, y: 180, w: 200, h: 200 },
      b: { x: 402, y: 180, w: 200, h: 200 },
      c: { x: 200, y: 382, w: 200, h: 200 },
      d: { x: 402, y: 382, w: 200, h: 200 },
    },
    answer: { roof: 'a', moon: 'b', door: 'c', tree: 'd' },
    keeps: true,
    ...more('It is a picture of this tower.'),
  },
  // Pipes that stay where they are and only turn.
  pipes: {
    title: 'Pipes',
    size: { w: 800, h: 300 },
    pieces: Object.fromEntries(
      [0, 1, 2].map((i) => [
        `pipe${i}`,
        {
          label: 'pipe',
          picture: i === 1 ? 'straight' : 'bend',
          w: 180,
          h: 180,
          turns: i === 1 ? 2 : 4,
          stays: true,
          begin: { in: `at${i}`, turn: 1 },
        },
      ]),
    ),
    places: Object.fromEntries(
      [0, 1, 2].map((i) => [`at${i}`, { x: 200 + i * 200, y: 150, w: 190, h: 190 }]),
    ),
    answer: { pipe0: 'at0', pipe1: 'at1', pipe2: 'at2' },
    ...more('Water runs through them.'),
  },
  // Things to sort. A drawer takes any number of them.
  drawers: {
    title: 'Two drawers',
    text: 'What is sharp to the left, what is soft to the right.',
    size: { w: 1200, h: 460 },
    pieces: {
      needle: { label: 'needle', picture: 'needle', w: 110, h: 110, x: 600, y: 80 },
      feather: { label: 'feather', picture: 'feather', w: 110, h: 110, x: 600, y: 220 },
      wool: { label: 'wool', picture: 'wool', w: 110, h: 110, x: 600, y: 360 },
    },
    places: {
      left: { x: 260, y: 230, w: 400, h: 260, label: 'left drawer', many: true },
      right: { x: 940, y: 230, w: 400, h: 260, label: 'right drawer', many: true },
    },
    answer: { needle: 'left', feather: 'right', wool: 'right' },
    ...more('Everything is where it should be.'),
  },
  // Several words are right, and one slip of the pen does not matter.
  door: {
    title: 'A door that listens',
    text: 'What gets wetter the more it dries?',
    word: 'towel|a cloth',
    wrong: (t, _, at) => t.say(at === 'water' ? 'Water is wet already.' : 'The door says nothing.'),
    ...more('The door opens.'),
  },
  pump: {
    title: 'An old pump',
    text: 'Pull when the needle is in the bright part.',
    timing: { ms: 1600, from: 0.55, to: 0.8, times: 2 },
    tries: 'Pull the handle',
    wrong: (t) => t.say('It only sighs.'),
    ...more('Water comes.'),
  },
  // What this one looks like is in `attic-main.ts`.
  lamps: {
    title: 'Nine lamps',
    text: 'All of them have to burn.',
    size: { w: 420, h: 420 },
    own: {
      begin: [1, 1, 1, 1, 1, 1, 1, 0, 1],
      answer: Array(9).fill(1),
      right: (at) => (at as number[]).every((lamp) => lamp === 1),
    },
    ...more('How bright it is now.'),
  },
};

const doors = Object.keys(puzzles);

export const attic: GameDef<AtticFlags> = {
  id: 'test-attic',
  version: 1,
  start: () => ({
    view: 'attic',
    variant: 'day',
    flags: { open: 0, past: 0, found: false },
    items: ['string'],
  }),
  situations: {
    'almost done': {
      flags: { open: 7, found: true },
      puzzles: { chest: { at: [7, 4, 7], done: true } },
      items: [],
    },
  },
  items: {
    string: { name: 'string', also: 'cord|twine', look: (t) => t.say('It is as long as it was.') },
  },
  puzzles,
  hotspots: [
    ...doors.map((id, i) => ({
      id,
      view: 'attic',
      area: box(140 + (i % 4) * 430, 200 + Math.floor(i / 4) * 330, 300, 220),
      label: id,
      kind: 'act' as const,
      click: (t: Parameters<GameDef<AtticFlags>['useAnything']>[0]) =>
        // One that has been solved can still be looked at.
        t.solved(id) && id !== 'chest' ? t.say('That is done.') : t.puzzle(id),
    })),
    {
      id: 'corner',
      view: 'attic',
      area: box(800, 880, 320, 130),
      label: 'something under the floor',
      also: 'paper|corner|loose board',
      kind: 'take',
      when: ({ flags }) => !flags.found,
      click: (t) => {
        t.set({ found: true });
        t.say('A torn corner of a picture.');
      },
    },
  ],
  hints: [
    {
      id: 'chest',
      title: 'The chest',
      open: () => true,
      solved: ({ puzzles: done }) => done.chest?.done === true,
      lines: ['Read what is on the lid.', 'Seven, four, seven.'],
    },
  ],
  useAnything: (t) => t.say('Not with that.'),
};
