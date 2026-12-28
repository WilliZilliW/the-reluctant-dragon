import type { GameDef } from '../../core/types';
import type { Floor } from '../../core/walk';

/**
 * A yard with somebody who walks in it. Shows everything the engine can do with figures, and the parts that a game can
 * leave out: a list of goals, things used on each other and answers that have been tried. Nothing here is from any
 * real game. `npm run dev` and /tests/room/yard.html opens it.
 */
export type YardFlags = {
  /** The other one stands at the gate, or has gone to the well. */
  keeper: 'gate' | 'well';
  hook: boolean;
  /** Seen in the picture of the apple. */
  bitten: boolean;
  ended: boolean;
};

export const FLOOR: Floor = {
  area: [
    [60, 700],
    [1860, 700],
    [1860, 1000],
    [60, 1000],
  ],
  // The foot of the pillar.
  blocks: [
    [
      [880, 780],
      [1040, 780],
      [1040, 860],
      [880, 860],
    ],
  ],
  far: { y: 700, scale: 0.7 },
  near: { y: 1000, scale: 1 },
};

export const yard: GameDef<YardFlags> = {
  id: 'test-yard',
  version: 1,
  start: () => ({
    view: 'yard',
    variant: 'day',
    flags: { keeper: 'gate', hook: false, bitten: false, ended: false },
    items: ['string', 'nail', 'apple'],
  }),
  marksTried: true,
  hotspots: [
    {
      id: 'gate',
      view: 'yard',
      area: { x: 1640, y: 300, w: 200, h: 400 },
      stand: { x: 1700, y: 730 },
      label: 'Gate',
      kind: 'go',
      click: (turn) => {
        if (turn.state.flags.keeper === 'gate')
          return turn.say({ speaker: 'Keeper', text: 'Not while I stand here.', mood: 'cross' });
        turn.go({ view: 'field' });
      },
    },
    {
      id: 'well',
      view: 'yard',
      area: { x: 120, y: 460, w: 260, h: 260 },
      stand: { x: 420, y: 760, face: 'left' },
      label: 'Well',
      kind: 'act',
      click: (turn) => turn.say('Deep. There is a bucket down there.'),
      use: {
        hook: (turn) => {
          turn.drop('hook');
          turn.cue('bucket');
          turn.set({ keeper: 'well' });
          turn.say({ speaker: 'Keeper', text: 'My bucket!', mood: 'glad', move: 'wave' });
        },
      },
    },
    {
      id: 'keeper',
      view: 'yard',
      on: 'keeper',
      area: { x: -80, y: -330, w: 160, h: 330 },
      stand: { x: 1330, y: 800 },
      label: 'Keeper',
      kind: 'act',
      click: (turn) => turn.talk('keeper'),
    },
    {
      id: 'field-gate',
      view: 'field',
      area: { x: 100, y: 300, w: 200, h: 400 },
      stand: { x: 240, y: 730 },
      label: 'Gate',
      kind: 'go',
      click: (turn) => turn.go({ view: 'yard' }),
    },
    {
      id: 'stone',
      view: 'field',
      area: { x: 1300, y: 640, w: 260, h: 200 },
      stand: { x: 1240, y: 860 },
      label: 'Stone',
      kind: 'act',
      click: (turn) => {
        turn.set({ ended: true });
        turn.say({ text: 'A place to sit down.', mood: 'glad' });
      },
    },
  ],
  items: {
    string: {
      name: 'string',
      look: (turn) => turn.say('A long string.'),
      use: {
        nail: (turn) => {
          turn.drop('nail');
          turn.drop('string');
          turn.give('hook');
          turn.set({ hook: true });
          turn.say('A hook on a string.');
        },
      },
    },
    nail: { name: 'bent nail', look: (turn) => turn.say('Bent.') },
    hook: { name: 'hook', look: (turn) => turn.say('It hooks things.') },
    apple: {
      name: ({ flags }) => (flags.bitten ? 'bitten apple' : 'apple'),
      look: (turn) => {
        turn.set({ bitten: true });
        turn.say('Sour.');
      },
    },
  },
  talks: {
    keeper: {
      start: 'hello',
      nodes: {
        hello: {
          lines: [
            { speaker: 'Keeper', text: 'What do you want?', mood: 'cross', others: { walker: 'glad' } },
          ],
          options: [
            { text: 'To go out.', next: 'out' },
            { text: 'To know the time.', next: 'time' },
            { text: 'Nothing.' },
          ],
        },
        out: {
          lines: [{ speaker: 'Keeper', text: 'Find my bucket first. It is in the well.' }],
        },
        time: { lines: [{ speaker: 'Keeper', text: '*Late*.' }] },
      },
    },
  },
  hints: [
    {
      id: 'bucket',
      title: 'The bucket is out of reach',
      open: () => true,
      solved: (s) => s.flags.keeper === 'well',
      lines: ['What could be let down?', 'Something with a hook.', 'Use the nail on the string.'],
    },
  ],
  useAnything: (turn, item, hotspot) =>
    turn.say(`The ${item} has nothing to do with a ${String(hotspot.id)}.`),
};
