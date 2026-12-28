import { describe, expect, it } from 'vitest';
import { explore } from '../core/explore';
import { clocksFor, heroesFor, newGame, perform, possibleActions } from '../core/rules';
import { type SaveStore, saveSlot } from '../core/save';
import type { Action, Effect, GameDef, GameState, Turn } from '../core/types';

type Flags = { door: boolean; rang: boolean; mud: boolean };

const base = {
  id: 'places',
  version: 1,
  start: () => ({ view: 'hall', variant: 'day', flags: { door: false, rang: false, mud: false } }),
  items: {
    coin: { name: 'coin', look: (t) => t.say('A coin.'), many: true },
    rope: { name: 'rope', look: (t) => t.say('A rope.') },
  },
  hints: [],
  useAnything: (t) => t.say('No.'),
  hotspots: [
    {
      id: 'to-meadow',
      view: 'hall',
      area: { x: 0, y: 0, w: 100, h: 100 },
      label: 'Meadow',
      kind: 'go',
      click: (t) => {
        t.go({ view: 'meadow' });
        t.say('Out.');
      },
    },
    {
      id: 'to-hall',
      view: 'meadow',
      area: { x: 0, y: 0, w: 100, h: 100 },
      label: 'Hall',
      kind: 'go',
      click: (t) => t.go({ view: 'hall' }),
    },
  ],
} satisfies GameDef<Flags>;

const said = (effects: Effect<Flags>[]): string[] =>
  effects.map((e) =>
    e.type === 'say'
      ? e.line.text
      : e.type === 'show'
        ? `[${e.state.view}]`
        : e.type === 'cue'
          ? e.name
          : e.paper,
  );

function playing(def: GameDef<Flags>, state = newGame(def).state) {
  const at = { state };
  return {
    at,
    do: (action: Action) => {
      const result = perform(def, at.state, action);
      at.state = result.state;
      return said(result.effects);
    },
  };
}

const click = (hotspot: string): Action => ({ type: 'click', hotspot });

describe('coming and going', () => {
  const def: GameDef<Flags> = {
    ...base,
    places: {
      hall: { leave: (t, to) => t.say(`Leaving for the ${to}.`) },
      meadow: {
        before: (t, from) => t.set({ door: from === 'hall' }),
        first: (t) => t.say('Never seen before.'),
        enter: (t, from) => t.say(`From the ${from}.`),
      },
    },
  };

  it('happens in order, and the first time only once', () => {
    const game = playing(def);
    const out = ['Leaving for the meadow.', '[meadow]', 'Out.'];
    expect(game.do(click('to-meadow'))).toEqual([...out, 'Never seen before.', 'From the hall.']);
    expect(game.do(click('to-hall'))).toEqual(['[hall]']);
    expect(game.do(click('to-meadow'))).toEqual([...out, 'From the hall.']);
  });

  it('has everything ready before the place is seen', () => {
    const { state } = newGame(def);
    const { effects } = perform(def, state, click('to-meadow'));
    const shows = effects.flatMap((e) => (e.type === 'show' ? [e.state.flags.door] : []));
    expect(shows).toEqual([true]);
  });

  it('knows where the hero has been', () => {
    const game = playing(def);
    expect(game.at.state.seen).toEqual(['hall']);
    game.do(click('to-meadow'));
    expect(game.at.state.seen).toEqual(['hall', 'meadow']);
  });

  it('happens in the place where the game begins, after the opening', () => {
    const begun = newGame({
      ...def,
      opening: (t) => t.say('Once.'),
      places: { hall: { first: (t) => t.say('The hall.') } },
    });
    expect(said(begun.effects)).toEqual(['Once.', 'The hall.']);
  });

  it('does not happen in a place that is only passed through', () => {
    const through: GameDef<Flags> = {
      ...def,
      places: {
        meadow: { enter: (t) => t.go({ view: 'cellar' }) },
        cellar: { enter: (t, from) => t.say(`Fell from the ${from}.`) },
      },
    };
    const game = playing(through);
    expect(game.do(click('to-meadow'))).toEqual(['[meadow]', 'Out.', '[cellar]', 'Fell from the meadow.']);
  });

  it('says what is wrong with a game that goes round for ever', () => {
    const round: GameDef<Flags> = {
      ...def,
      places: {
        hall: { enter: (t) => t.go({ view: 'meadow' }) },
        meadow: { enter: (t) => t.go({ view: 'hall' }) },
      },
    };
    expect(() => newGame(round)).toThrow('without end');
  });

  it('says nothing in the dark, and goes nowhere while leaving', () => {
    const early = { ...def, places: { meadow: { before: (t) => t.say('Hm.') } } } as GameDef<Flags>;
    expect(() => playing(early).do(click('to-meadow'))).toThrow('before the place is seen');
    const away = { ...def, places: { hall: { leave: (t) => t.go({ view: 'x' }) } } } as GameDef<Flags>;
    expect(() => playing(away).do(click('to-meadow'))).toThrow('One place at a time');
  });

  it('is not needed: a game without it remembers no places', () => {
    const game = playing(base);
    game.do(click('to-meadow'));
    expect(game.at.state.seen).toEqual([]);
  });
});

describe('what happens by itself', () => {
  const def: GameDef<Flags> = {
    ...base,
    regions: [
      {
        id: 'mud',
        view: 'meadow',
        when: ({ flags }) => !flags.mud,
        area: { x: 0, y: 800, w: 100, h: 100 },
        on: (t) => {
          t.set({ mud: true });
          t.say('Squelch.');
        },
        off: (t) => t.say('Dry again.'),
      },
    ],
    clocks: {
      bell: {
        when: ({ flags, view }) => !flags.rang && view === 'hall',
        ms: [1000, 2000],
        run: (t) => {
          t.set({ rang: true });
          t.say('Ding.');
        },
      },
    },
  };

  it('only where and when it can', () => {
    const game = playing(def);
    expect(clocksFor(def, game.at.state).map(([id]) => id)).toEqual(['bell']);
    expect(() => game.do({ type: 'step', region: 'mud' })).toThrow('Nothing happens there');
    expect(game.do({ type: 'tick', clock: 'bell' })).toEqual(['[hall]', 'Ding.']);
    expect(() => game.do({ type: 'tick', clock: 'bell' })).toThrow('not running');
    game.do(click('to-meadow'));
    expect(game.do({ type: 'step', region: 'mud', off: true })).toEqual(['Dry again.']);
    expect(game.do({ type: 'step', region: 'mud' })).toEqual(['[meadow]', 'Squelch.']);
  });

  it('is tried in every order like everything else', () => {
    const { deadEnds, silent, spoken } = explore(def, ({ flags }) => flags.mud && flags.rang);
    expect(deadEnds).toEqual([]);
    expect(silent).toEqual([]);
    expect([...spoken]).toEqual(expect.arrayContaining(['Ding.', 'Squelch.', 'Dry again.']));
  });
});

describe('several heroes', () => {
  const def: GameDef<Flags> = {
    ...base,
    start: () => ({ ...base.start(), items: ['rope'] }),
    heroes: {
      ann: { name: 'Ann', view: 'hall' },
      bob: {
        name: 'Bob',
        view: 'meadow',
        items: ['coin'],
        when: ({ flags }) => !flags.mud,
        begin: (t) => t.say('Bob here.'),
      },
    },
    actions: {
      pay: { run: (t) => void (t.hand('coin', 'ann') && t.say(`Ann is in the ${t.where('ann')}.`)) },
      coins: { run: (t) => t.give('coin', 4) },
    },
  };

  it('begins with the one who is where the game begins', () => {
    const { state } = newGame(def);
    expect(state.hero).toBe('ann');
    expect(state.others).toEqual({ bob: { view: 'meadow', items: ['coin'], amounts: {} } });
    expect(heroesFor(def, state)).toEqual(['bob']);
  });

  it('gives each a place and pockets of their own', () => {
    const game = playing(def);
    expect(game.do({ type: 'become', hero: 'bob' })).toEqual(['[meadow]', 'Bob here.']);
    expect(game.at.state).toMatchObject({ view: 'meadow', items: ['coin'], had: ['rope', 'coin'] });
    game.do({ type: 'do', name: 'coins' });
    game.do(click('to-hall'));
    expect(game.do({ type: 'do', name: 'pay' }).at(-1)).toBe('Ann is in the hall.');
    expect(game.at.state.items).toEqual([]);
    game.do({ type: 'become', hero: 'ann' });
    expect(game.at.state).toMatchObject({ view: 'hall', items: ['rope', 'coin'], amounts: { coin: 5 } });
    expect(game.at.state.others.bob).toEqual({ view: 'hall', items: [], amounts: {} });
  });

  it('gives nothing to somebody with full pockets', () => {
    const small = playing({ ...def, carries: { most: 1, full: (t) => t.say('Full.') } });
    small.do({ type: 'become', hero: 'bob' });
    small.do({ type: 'do', name: 'pay' });
    expect(small.at.state.items).toEqual(['coin']);
  });

  it('can share the pockets, and have a time of their own', () => {
    const shared = playing({ ...def, sharedPockets: true });
    shared.do({ type: 'become', hero: 'bob' });
    expect(shared.at.state.items).toEqual(['rope', 'coin']);
    const heroes = { ...def.heroes, cat: { name: 'Cat', view: 'meadow', variant: 'night' } };
    const ages = playing({ ...def, heroes } as GameDef<Flags>);
    ages.do({ type: 'become', hero: 'cat' });
    expect(ages.at.state.variant).toBe('night');
    ages.do({ type: 'become', hero: 'ann' });
    expect(ages.at.state).toMatchObject({ view: 'hall', variant: 'day' });
  });

  it('lets nobody be chosen who can not be', () => {
    const { state } = newGame(def);
    const muddy: GameState<Flags> = { ...state, flags: { ...state.flags, mud: true } };
    expect(possibleActions(def, muddy).filter((a) => a.type === 'become')).toEqual([]);
    expect(() => perform(def, muddy, { type: 'become', hero: 'bob' })).toThrow('Not possible now');
  });

  it('is saved, and an old save gets the heroes that have come since', () => {
    const store = new Map<string, string>();
    const local: SaveStore = {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => void store.set(key, value),
      removeItem: (key) => void store.delete(key),
    };
    const game = playing(def);
    game.do({ type: 'become', hero: 'bob' });
    saveSlot(def, local).write(game.at.state);
    expect(saveSlot(def, local).read()).toEqual(game.at.state);
    const { hero: _h, others: _o, seen: _s, ...old } = newGame(base).state;
    saveSlot(def, local).write(old as GameState<Flags>);
    expect(saveSlot(def, local).read()).toMatchObject({ hero: 'ann', others: { bob: { view: 'meadow' } } });
  });

  it('is tried in every order', () => {
    const pay = {
      when: ({ hero, items }: Readonly<GameState<Flags>>) => hero === 'bob' && items.includes('coin'),
      run: (t: Turn<Flags>) => void (t.hand('coin', 'ann') && t.say('Here.')),
    };
    const { deadEnds, silent, visited } = explore({ ...def, actions: { pay } }, ({ hero, items }) =>
      hero === 'ann' ? items.length === 2 : false,
    );
    expect(deadEnds).toEqual([]);
    expect(silent).toEqual([]);
    expect(new Set(visited.map(({ hero, view }) => `${hero} ${view}`)).size).toBe(4);
  });
});
