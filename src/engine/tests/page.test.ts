import { describe, expect, it } from 'vitest';
import { explore } from '../core/explore';
import { keyOf, meantBy, withKey } from '../core/keys';
import { newGame, pagesOf, perform, rewardsIn } from '../core/rules';
import { sealed, unsealed } from '../core/save';
import { DEFAULT_SETTINGS, loadSettings, storeSettings } from '../core/settings';
import { textsOf } from '../core/texts';
import type { GameDef } from '../core/types';

type Flags = { torn: boolean };
const def: GameDef<Flags> = {
  id: 'papers',
  version: 2,
  start: () => ({ view: 'room', variant: 'day', flags: { torn: false } }),
  items: {},
  hints: [],
  useAnything: (t) => t.say('No.'),
  hotspots: [
    {
      id: 'note',
      view: 'room',
      area: { x: 0, y: 0, w: 100, h: 100 },
      label: 'Note',
      kind: 'look',
      click: (t) => {
        t.read('note');
        t.say('Odd.');
        t.set({ torn: true });
      },
    },
  ],
  papers: {
    note: {
      title: 'A note',
      pages: [
        'Dear you,',
        { text: ({ flags }) => (flags.torn ? '' : 'the rest.'), picture: 'seal' },
        () => '',
      ],
    },
  },
  rewards: { torn: { title: 'Oh no', text: 'Tear a note.', secret: true, when: ({ flags }) => flags.torn } },
};

describe('something to read', () => {
  it('comes in its turn, and leaves out pages that say nothing', () => {
    const { state } = newGame(def);
    const { effects, state: after } = perform(def, state, { type: 'click', hotspot: 'note' });
    expect(effects.map((e) => e.type)).toEqual(['read', 'say', 'show']);
    const note = def.papers?.note;
    if (!note) throw new Error('No note');
    expect(pagesOf(note, state).map((p) => p.text)).toEqual(['Dear you,', 'the rest.']);
    expect(pagesOf(note, after)).toEqual([{ text: 'Dear you,' }, { picture: 'seal' }]);
  });

  it('is counted when every order is played, and is there for those who translate', () => {
    const { papers, rewards, visited, texts } = explore(def, ({ flags }) => flags.torn);
    expect([[...papers], [...rewards]]).toEqual([['note'], ['torn']]);
    expect([...textsOf(def, visited, texts)].sort()).toEqual(
      ['A note', 'Dear you,', 'Note', 'Odd.', 'Oh no', 'Tear a note.', 'the rest.'].sort(),
    );
  });
});

it('rewards follow from the state', () => {
  const { state } = newGame(def);
  expect(rewardsIn(def, state)).toEqual([]);
  expect(rewardsIn(def, { ...state, flags: { torn: true } })).toEqual(['torn']);
});

describe('a save as a file', () => {
  const { state } = newGame(def);
  it('opens as it was', () => expect(unsealed(def, sealed(def, state))).toEqual(state));
  it('is refused if it is something else', () => {
    expect(unsealed(def, 'hello')).toBeUndefined();
    expect(unsealed({ ...def, id: 'other' }, sealed(def, state))).toBeUndefined();
    expect(unsealed(def, sealed(def, state).replace('"room"', '7'))).toBeUndefined();
  });
});

describe('keys', () => {
  it('can be changed, and nothing is left without one', () => {
    const changed = withKey('reveal', 'J', {}) ?? {};
    expect(changed).toEqual({ reveal: 'j', journal: 'h' });
    expect([meantBy('j', changed), meantBy('H', changed), keyOf('look', changed)]).toEqual([
      'reveal',
      'journal',
      'l',
    ]);
    expect(withKey('reveal', 'h', changed)).toEqual({});
  });
  it('never take one that always does the same', () => {
    for (const key of ['Enter', 'Escape', ' ', 'ArrowUp', '1', 'Tab', 'Shift'])
      expect(withKey('reveal', key, {})).toBeUndefined();
  });
});

describe('settings', () => {
  const data = new Map<string, string>();
  const store = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
  it('are kept, and those that make no sense are left out', () => {
    const mine = {
      ...DEFAULT_SETTINGS,
      language: 'fi',
      textSize: 2,
      textTime: 2.5,
      keys: { reveal: 'x' },
    } as const;
    storeSettings('a', store, mine);
    expect(loadSettings('a', store)).toEqual(mine);
    data.set(
      'a.settings',
      JSON.stringify({ textSize: 7, music: 3, keys: { reveal: 4 }, language: 5, speech: 0.5 }),
    );
    expect(loadSettings('a', store)).toEqual({ ...DEFAULT_SETTINGS, speech: 0.5 });
  });
});
