import type { GameDef } from '../../core/types';

/**
 * A small room with nothing from any real game. It exists to show that the engine works with other
 * content, and to test every part of it. `npm run dev` opens it at /tests/room/.
 */
export type RoomFlags = {
  chest: 'locked' | 'open';
  coin: 'chest' | 'taken' | 'given';
  lamp: boolean;
  met: boolean;
  free: boolean;
};

export const room: GameDef<RoomFlags> = {
  id: 'test-room',
  version: 2,
  start: () => ({
    view: 'room',
    variant: 'day',
    flags: { chest: 'locked', coin: 'chest', lamp: false, met: false, free: false },
  }),
  opening: (turn) => turn.say('A plain room.', 'It exists for testing.'),
  hotspots: [
    {
      id: 'lamp',
      view: 'room',
      area: { x: 200, y: 200, w: 160, h: 300 },
      label: (s) => (s.variant === 'day' ? 'Lamp, off' : 'Lamp, on'),
      kind: 'act',
      click: (turn) => {
        turn.set({ lamp: true });
        turn.go({ variant: turn.state.variant === 'day' ? 'night' : 'day' });
        turn.cue('click');
        turn.say('Day and night take turns.');
      },
    },
    {
      id: 'chest',
      view: 'room',
      area: { x: 700, y: 560, w: 360, h: 260 },
      label: 'Chest',
      kind: 'go',
      click: (turn) => turn.go({ view: 'chest' }),
    },
    {
      id: 'guard',
      view: 'room',
      variants: ['day'],
      area: {
        points: [
          [1400, 300],
          [1560, 300],
          [1620, 820],
          [1340, 820],
        ],
      },
      label: 'Guard',
      kind: 'act',
      click: (turn) => {
        turn.set({ met: true });
        turn.talk('guard');
      },
      use: {
        coin: (turn) => {
          turn.drop('coin');
          turn.set({ coin: 'given', met: true });
          turn.say({ speaker: 'Guard', text: 'Thank you. The door is open.' });
        },
      },
    },
    {
      id: 'door',
      view: 'room',
      when: (s) => s.flags.coin === 'given',
      area: { x: 1680, y: 240, w: 200, h: 580 },
      label: 'Door',
      kind: 'go',
      click: (turn) => {
        turn.set({ free: true });
        turn.tell('Something falls shut behind you.');
        turn.say('Outside.', 'It is as plain as the room.');
      },
    },
    {
      id: 'lock',
      view: 'chest',
      when: (s) => s.flags.chest === 'locked',
      area: { x: 860, y: 480, w: 200, h: 200 },
      label: 'Lock',
      kind: 'act',
      click: (turn) => {
        if (turn.state.variant === 'night') {
          turn.set({ chest: 'open' });
          turn.say('It opens at night.');
        } else {
          turn.vary('lock', ['Shut.', 'Still shut. There is a moon on the lock.']);
        }
      },
    },
    {
      id: 'coin',
      view: 'chest',
      when: (s) => s.flags.chest === 'open' && s.flags.coin === 'chest',
      area: { x: 860, y: 480, w: 200, h: 200 },
      label: 'Coin',
      kind: 'take',
      click: (turn) => {
        turn.set({ coin: 'taken' });
        turn.give('coin');
        turn.say('A coin.');
      },
    },
  ],
  items: {
    coin: {
      name: 'coin',
      look: (turn) => turn.say('It has a guard on it.'),
      blocked: (s) =>
        s.variant === 'night' ? (turn) => turn.say('Too dark to find it in the pocket.') : undefined,
    },
  },
  talks: {
    guard: {
      start: 'hello',
      nodes: {
        hello: {
          lines: [{ speaker: 'Guard', text: 'Yes?' }],
          options: [
            { text: 'May I leave?', next: 'price' },
            { text: 'Is there a chest?', when: (s) => s.flags.chest === 'locked', next: 'chest' },
            { text: 'Nothing.', run: (turn) => turn.say({ speaker: 'Guard', text: 'Good.' }) },
          ],
        },
        price: { lines: [{ speaker: 'Guard', text: 'For a coin.' }] },
        chest: {
          lines: [{ speaker: 'Guard', text: 'It opens at night.' }],
          options: [{ text: 'Thanks.', next: 'price' }],
        },
      },
    },
  },
  hints: [
    {
      id: 'chest',
      title: 'The chest is locked',
      open: (s) => s.view === 'chest' || s.flags.chest === 'open',
      solved: (s) => s.flags.chest === 'open',
      lines: ['Look at the lock.', 'The moon is a clue.', 'Turn the lamp, then open the chest at night.'],
    },
    {
      id: 'guard',
      title: 'The guard wants something',
      open: (s) => s.flags.met,
      solved: (s) => s.flags.coin === 'given',
      lines: ['Ask what it costs.', 'Bring the coin from the chest.'],
    },
  ],
  actions: {
    back: { when: (s) => s.view !== 'room', run: (turn) => turn.go({ view: 'room' }) },
  },
  useAnything: (turn, _item, hotspot) => turn.say(`Nobody pays for a ${String(hotspot.id)}.`),
  migrate: (state, from) => {
    if (from !== 1) return undefined;
    const old = state as { flags: Partial<RoomFlags> };
    return { ...(state as object), flags: { ...old.flags, met: false } } as never;
  },
};
