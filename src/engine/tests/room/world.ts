import type { GameDef, GameState, Turn } from '../../core/types';
import type { Floor } from '../../core/walk';

/**
 * A street that is wider than the screen, a tower that is higher, and a gallery without anybody in it. Shows what the
 * engine can do with places and people. Nothing here is from any real game. `npm run dev` and /tests/room/world.html
 * opens it.
 */
export type WorldFlags = {
  mud: number;
  rang: number;
  /** The bell rings by itself. */
  bell: boolean;
  /** The key to being the other one. */
  met: boolean;
  letter: boolean;
  /** Where the hero was when the map was opened. */
  mapFrom: string;
};

export const STREET = { w: 4800, h: 1080 };
export const TOWER = { w: 1920, h: 2160 };

export const FLOORS: Record<string, Floor> = {
  street: {
    area: [
      [60, 720],
      [4740, 720],
      [4740, 1000],
      [60, 1000],
    ],
    far: { y: 720, scale: 0.75 },
    near: { y: 1000, scale: 1 },
    // Under the arch it is dark.
    lights: [
      {
        area: [
          [3300, 700],
          [3800, 700],
          [3800, 1010],
          [3300, 1010],
        ],
        tint: 0x5a6a90,
      },
    ],
  },
  tower: {
    area: [
      [300, 1900],
      [1620, 1900],
      [1620, 2080],
      [300, 2080],
    ],
  },
};

/** The places on the map, and where they are on it. */
export const MAP: Record<string, { label: string; x: number; y: number }> = {
  street: { label: 'Street', x: 700, y: 620 },
  tower: { label: 'Tower', x: 1050, y: 380 },
  gallery: { label: 'Gallery', x: 1350, y: 640 },
};

const box = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });

export const world: GameDef<WorldFlags> = {
  id: 'test-world',
  version: 1,
  start: () => ({
    view: 'street',
    variant: 'day',
    flags: { mud: 0, rang: 0, bell: false, met: false, letter: false, mapFrom: '' },
    items: ['letter', 'map'],
  }),
  heroes: {
    ann: { name: 'Ann', view: 'street', when: ({ view }) => view !== 'map' },
    ben: {
      name: 'Ben',
      view: 'tower',
      items: ['lamp'],
      when: ({ flags, view }) => flags.met && view !== 'map',
      begin: (turn) => turn.vary('ben', ['It is high up here.', []]),
    },
  },
  places: {
    tower: { first: (turn) => turn.say('What a lot of steps.') },
    gallery: { enter: (turn, from) => turn.say(`In from the ${from}.`) },
  },
  regions: [
    {
      id: 'mud',
      view: 'street',
      area: box(1500, 700, 220, 320),
      passes: true,
      on: (turn) => {
        turn.set({ mud: turn.state.flags.mud + 1 });
        turn.say('Squelch.');
      },
    },
    {
      id: 'edge',
      view: 'street',
      area: box(4500, 700, 260, 320),
      when: ({ flags }) => flags.mud > 0,
      on: (turn) => turn.say('The street ends here.'),
    },
  ],
  clocks: {
    bell: {
      when: ({ flags }) => flags.bell,
      ms: [500, 700],
      run: (turn) => {
        turn.set({ rang: turn.state.flags.rang + 1, bell: false });
        turn.say('The bell rings by itself.');
      },
    },
  },
  actions: {
    back: {
      when: ({ view }) => view === 'map',
      run: (turn) => turn.go({ view: turn.state.flags.mapFrom }),
    },
  },
  hotspots: [
    // A map is a place like any other. What has not been seen is not on it yet.
    ...Object.entries(MAP).map(([view, { label, x, y }]) => ({
      id: `map-${view}`,
      view: 'map',
      when: ({ seen }: Readonly<GameState<WorldFlags>>) => seen.includes(view),
      area: box(x - 110, y - 90, 220, 180),
      label: ({ flags }: Readonly<GameState<WorldFlags>>) =>
        flags.mapFrom === view ? `${label}. You are here` : label,
      kind: 'go' as const,
      click: (turn: Turn<WorldFlags>) => turn.go({ view }),
    })),
    {
      id: 'post',
      view: 'street',
      area: box(860, 460, 120, 280),
      stand: { x: 820, y: 780, face: 'right', move: 'reach' },
      label: 'Post box',
      kind: 'act',
      click: (turn) => {
        turn.set({ bell: true });
        turn.say('It is empty, and something begins to tick.');
      },
      verbs: { look: (turn) => turn.say('A box for post.') },
    },
    {
      id: 'tower-door',
      view: 'street',
      area: box(2300, 380, 220, 360),
      stand: { x: 2410, y: 770, face: 'back' },
      label: 'Tower',
      kind: 'go',
      way: 'up',
      click: (turn) => turn.go({ view: 'tower' }),
    },
    {
      id: 'seller',
      view: 'street',
      on: 'seller',
      person: true,
      area: box(-80, -330, 160, 330),
      stand: { x: 2900, y: 860 },
      label: 'Seller',
      kind: 'act',
      click: (turn) => {
        turn.set({ met: true });
        turn.say({ speaker: 'Seller', text: 'Ben is up in the tower.' });
      },
      use: {
        letter: (turn) => {
          if (turn.state.hero === 'ben') return turn.say({ speaker: 'Seller', text: 'But it is yours.' });
          turn.hand('letter', 'ben');
          turn.set({ letter: true });
          turn.say({ speaker: 'Seller', text: 'I shall take it to Ben.' });
        },
      },
    },
    {
      id: 'gallery-door',
      view: 'street',
      area: box(4560, 380, 200, 360),
      stand: { x: 4460, y: 800, face: 'right' },
      label: 'Gallery',
      kind: 'go',
      click: (turn) => turn.go({ view: 'gallery' }),
    },
    {
      id: 'down',
      view: 'tower',
      area: box(860, 1980, 200, 160),
      stand: { x: 960, y: 1990, face: 'front' },
      label: 'Street',
      kind: 'go',
      way: 'down',
      click: (turn) => turn.go({ view: 'street' }),
    },
    {
      id: 'bell',
      view: 'tower',
      area: box(860, 160, 200, 200),
      label: 'Bell',
      kind: 'act',
      click: (turn) => {
        turn.cue('bell');
        turn.say('It is up there.');
      },
    },
    {
      id: 'out',
      view: 'gallery',
      area: box(80, 420, 200, 400),
      label: 'Street',
      kind: 'go',
      way: 'left',
      click: (turn) => turn.go({ view: 'street' }),
    },
    {
      id: 'picture',
      view: 'gallery',
      area: box(3300, 300, 300, 300),
      label: 'Last picture',
      kind: 'act',
      click: (turn) => turn.say('A small picture of a large street.'),
    },
  ],
  items: {
    letter: { name: 'letter', look: (turn) => turn.say('To Ben.') },
    map: {
      name: 'map',
      look: (turn) => {
        const { view, flags } = turn.state;
        // Looked at once more, it is put away.
        if (view === 'map') return turn.go({ view: flags.mapFrom });
        turn.set({ mapFrom: view });
        turn.go({ view: 'map' });
      },
    },
    lamp: { name: 'lamp', look: (turn) => turn.say('A lamp.') },
  },
  hints: [],
  useAnything: (turn) => turn.say('Nothing comes of it.'),
};
