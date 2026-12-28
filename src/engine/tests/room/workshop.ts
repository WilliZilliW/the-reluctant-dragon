import type { GameDef } from '../../core/types';

/**
 * A bench full of things. Shows what can be done with things and places: recipes, amounts, verbs, and replies from the
 * nearest to the farthest. Nothing here is from any real game. `npm run dev` and /tests/room/workshop.html opens it,
 * with `?verbs=menu` or `?verbs=bar` for the other ways to offer verbs.
 */
export type WorkshopFlags = { lid: 'shut' | 'open'; shelf: 'full' | 'bare'; lit: boolean; paid: boolean };

export const workshop: GameDef<WorkshopFlags> = {
  id: 'test-workshop',
  version: 1,
  start: () => ({
    view: 'workshop',
    variant: 'day',
    flags: { lid: 'shut', shelf: 'full', lit: false, paid: false },
    items: ['oil', 'wick', 'match', 'cup'],
  }),
  verbs: {
    look: { label: 'Look at', other: (turn, { label }) => turn.say(`Just a ${label.toLowerCase()}.`) },
    push: { label: 'Push', other: (turn, { label }) => turn.say(`The ${label.toLowerCase()} stays.`) },
    // In a bar every verb is offered for everything.
    smell: { label: 'Smell', other: (turn) => turn.vary('smell', ['Dust.', 'Still dust.'], 'again') },
  },
  hotspots: [
    {
      id: 'box',
      view: 'workshop',
      area: { x: 300, y: 420, w: 300, h: 240 },
      label: 'Box',
      kind: 'act',
      does: ({ flags }) => (flags.lid === 'shut' ? 'Open' : 'Shut'),
      click: (turn) => {
        const { lid } = turn.state.flags;
        turn.set({ lid: lid === 'shut' ? 'open' : 'shut' });
        turn.say(lid === 'shut' ? 'It opens.' : 'It shuts.');
      },
      verbs: { look: (turn) => turn.say('Made of oak.') },
      useAny: (turn, item) => (item === 'cup' ? false : turn.say('It does not go into the box.')),
    },
    {
      id: 'shelf',
      view: 'workshop',
      area: { x: 900, y: 200, w: 360, h: 260 },
      label: 'Shelf',
      kind: 'act',
      does: 'Take from',
      click: (turn) => {
        if (turn.state.flags.shelf === 'bare') return turn.say('Bare.');
        // Everything at once, so there has to be room for all of it.
        if (turn.state.items.length > 5) return turn.say('Where would I put all that?');
        turn.set({ shelf: 'bare' });
        for (const item of ['bolt', 'spring', 'cork', 'ring', 'chalk']) turn.give(item);
        turn.give('coin', 3);
        turn.say('All kinds of things.');
      },
    },
    {
      id: 'drawer',
      view: 'workshop',
      area: { x: 760, y: 560, w: 480, h: 180 },
      label: 'Drawer',
      kind: 'act',
      does: 'Open',
      click: (turn) => turn.open('drawer'),
    },
    {
      id: 'mate',
      view: 'workshop',
      area: { x: 1500, y: 300, w: 200, h: 460 },
      label: 'Mate',
      kind: 'act',
      does: 'Talk to',
      person: true,
      click: (turn) =>
        turn.vary('mate', ['Busy.', 'Very busy.', 'You see how busy I am.', 'Work, work.'], 'chance'),
      use: {
        coin: (turn) => {
          if (turn.count('coin') < 2) return turn.say({ speaker: 'Mate', text: 'Two of them, or nothing.' });
          turn.drop('coin', 2);
          turn.set({ paid: true });
          turn.say({ speaker: 'Mate', text: 'Two is right.' });
        },
      },
    },
  ],
  items: {
    oil: { name: 'oil', look: (turn) => turn.say('Lamp oil.') },
    wick: { name: 'wick', look: (turn) => turn.say('Dry.') },
    match: { name: 'match', look: (turn) => turn.say('It burns once.') },
    cup: {
      name: 'cup',
      look: (turn) => turn.say('A cup.'),
      verbs: { smell: (turn) => turn.say('Coffee, long ago.') },
      useAny: (turn, on) => turn.say(`There is nothing to pour on the ${on.id}.`),
    },
    lamp: { name: 'lamp', look: (turn) => turn.say('It wants a match.') },
    light: { name: 'burning lamp', look: (turn) => turn.say('Warm.') },
    coin: {
      name: ({ amounts }) => ((amounts.coin ?? 1) > 1 ? 'coins' : 'coin'),
      many: true,
      look: (turn) => turn.say(`I have ${turn.count('coin')}.`),
    },
    nut: { name: 'nut', many: true, look: (turn) => turn.say('A nut.') },
    note: { name: 'note', look: (turn) => turn.say('It says: put things back.') },
    bolt: { name: 'bolt', look: (turn) => turn.say('A bolt.') },
    spring: { name: 'spring', look: (turn) => turn.say('A spring.') },
    cork: { name: 'cork', look: (turn) => turn.say('A cork.') },
    ring: { name: 'ring', look: (turn) => turn.say('A ring.') },
    chalk: { name: 'chalk', look: (turn) => turn.say('Chalk.') },
  },
  carries: { most: 11, full: (turn) => turn.say('My pockets are full.') },
  containers: {
    drawer: {
      label: 'Drawer',
      holds: { nut: 2, note: 1 },
      room: 3,
      full: (turn) => turn.say('The drawer is full.'),
      refuses: (item) => (item === 'oil' ? (turn) => turn.say('It would leak.') : undefined),
      taken: (turn, item) => {
        if (item === 'note') turn.say('A note under the nuts.');
      },
      shut: (turn) => turn.say('It creaks.'),
    },
  },
  recipes: [
    {
      // Three things at once: any of them on any other, as soon as all are there.
      of: ['oil', 'wick', 'cup'],
      makes: 'lamp',
      run: (turn) => turn.say('That makes a lamp.'),
    },
    {
      of: ['lamp', 'match'],
      makes: 'light',
      when: ({ flags }) => flags.lid === 'shut',
      early: (turn) => turn.say('Not beside an open box of shavings.'),
      run: (turn) => {
        turn.set({ lit: true });
        turn.say('It burns.');
      },
    },
  ],
  hints: [
    {
      id: 'lamp',
      title: 'It is dark in the corner',
      open: () => true,
      solved: (s) => s.flags.lit,
      lines: ['What does a lamp need?', 'Oil, a wick and something to hold them.', 'And then a match.'],
    },
  ],
  useAnything: (turn, item, hotspot) => turn.say(`No use for the ${item} there, says the ${hotspot.id}.`),
};
