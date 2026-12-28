import { describe, expect, it } from 'vitest';
import { heroesFor, newGame, perform, possibleActions, situation } from '../core/rules';
import { sealed, unsealed } from '../core/save';
import type { Action, GameState, Handler, PuzzleDef } from '../core/types';
import {
  be,
  carrying,
  choose,
  click,
  go,
  make,
  type Small,
  type SmallDef,
  said,
  say,
  spot,
  thing,
} from './small';

/** Where two things that work alone meet each other. */

const two = { ann: { name: 'Ann', view: 'hall' }, bob: { name: 'Bob', view: 'meadow' } };
const withPuzzle = (puzzle: PuzzleDef<Small>, more: Partial<SmallDef> = {}) =>
  make({ hotspots: [spot('p', 'hall', (t) => t.puzzle('p'))], puzzles: { p: puzzle }, ...more });

describe('a conversation inside another one', () => {
  const nested = (run: Handler<Small>, more: Partial<SmallDef> = {}) =>
    make({
      hotspots: [
        spot('mate', 'hall', (t) => {
          t.mark();
          t.talk('outer');
        }),
      ],
      heroes: two,
      talks: {
        outer: {
          start: 'q',
          nodes: { q: { lines: ['Outer?'], options: [{ text: 'In', into: 'inner' }, { text: 'Bye' }] } },
        },
        inner: {
          start: 'q',
          nodes: {
            q: {
              lines: ['Inner?'],
              options: [
                { text: 'X', run },
                { text: 'Round', into: 'outer' },
              ],
            },
          },
        },
      },
      ...more,
    });
  const answered = (run: Handler<Small>) => go(nested(run), click('mate'), choose(0), choose(0));

  it('goes back to the outer one when it is over', () => {
    expect(answered(say('Well.')).talk).toEqual({ id: 'outer', node: 'q' });
  });

  it('is over for good when the story goes back, when somebody else is played, and in another place', () => {
    expect(answered((t) => t.rewind()).talk).toBeNull();
    const bob = answered((t) => t.become('bob'));
    expect([bob.hero, bob.talk]).toEqual(['bob', null]);
    const away = answered((t) => t.go({ view: 'cellar' }));
    expect([away.view, away.talk]).toEqual(['cellar', null]);
  });

  it('does not grow when two of them lead into each other', () => {
    const def = nested(say('Well.'));
    const once = go(def, click('mate'), choose(0), choose(1));
    expect(once.talk).toEqual({ id: 'outer', node: 'q' });
    expect(go(def, click('mate'), choose(0), choose(1), choose(0))).toEqual(
      go(def, click('mate'), choose(0)),
    );
  });

  it('that stays at a question is over as well when the story goes back', () => {
    const def = make({
      hotspots: [
        spot('mate', 'hall', (t) => {
          t.mark();
          t.talk('one');
        }),
      ],
      talks: {
        one: {
          start: 'q',
          nodes: { q: { options: [{ text: 'X', stay: true, run: (t) => t.rewind() }, { text: 'Bye' }] } },
        },
      },
    });
    expect(go(def, click('mate'), choose(0)).talk).toBeNull();
  });
});

describe('several heroes', () => {
  it('leave what they have come to behind them, but not unseen', () => {
    const def = make({
      hotspots: [
        spot('trap', 'hall', (t) => {
          t.go({ view: 'cellar' });
          t.become('bob');
        }),
      ],
      heroes: two,
      places: {
        cellar: { first: say('The cellar, for the first time.') },
        meadow: { first: say('Flowers as far as one can see.'), enter: (t, from) => t.say(`From ${from}.`) },
      },
    });
    const state = newGame(def).state;
    expect(said(def, state, click('trap'))).toEqual([
      'The cellar, for the first time.',
      'Flowers as far as one can see.',
      'From undefined.',
    ]);
    const back = go(def, click('trap'), be('ann'));
    expect([back.view, said(def, back, be('bob'))]).toEqual(['cellar', []]);
  });

  it('do not take an open puzzle over', () => {
    const def = withPuzzle(
      { title: 'Phone', finds: { bob: (t) => t.become('bob') }, wrong: say('No.') },
      { heroes: two },
    );
    const state = go(def, click('p'), { type: 'try', at: 'bob' });
    expect([state.hero, state.view, state.puzzle]).toEqual(['bob', 'meadow', null]);
  });

  it('who have no time of their own share one, beside somebody who has', () => {
    const def = make({
      heroes: { ...two, cat: { name: 'Cat', view: 'roof', variant: 'night' } },
      hotspots: [
        spot('clock', 'hall', (t) => t.go({ variant: 'evening' })),
        spot('late', 'roof', (t) => t.go({ variant: 'midnight' })),
      ],
    });
    const time = (...actions: Parameters<typeof go>[1][]) => go(def, ...actions).variant;
    expect(time(be('cat'))).toBe('night');
    expect(time(be('cat'), be('bob'))).toBe('day');
    expect(time(click('clock'), be('cat'), be('bob'))).toBe('evening');
    expect(time(click('clock'), be('bob'), be('cat'), click('late'), be('ann'), be('cat'))).toBe('midnight');
  });

  it('have their things, also the one who begins, and in shared pockets all of them', () => {
    const items = { rope: thing('rope'), coin: thing('coin') };
    const heroes = { ann: { ...two.ann, items: ['rope'] }, bob: { ...two.bob, items: ['coin'] } };
    const { state } = newGame(make({ items, heroes }));
    expect([state.items, state.had, go(make({ items, heroes }), be('bob')).items]).toEqual([
      ['rope'],
      ['rope'],
      ['coin'],
    ]);
    const shared = make({ items, heroes, sharedPockets: true });
    expect(newGame(shared).state.items).toEqual(['rope', 'coin']);
    expect(go(shared, be('bob'), be('ann')).items).toEqual(['rope', 'coin']);
  });

  it('can be told in a situation, and so can one container of many', () => {
    const def = make({
      heroes: two,
      items: { nut: thing('nut') },
      containers: { box: { label: 'Box' }, shelf: { label: 'Shelf' } },
      hotspots: [spot('shelf', 'meadow', (t) => t.open('shelf'))],
      situations: { out: { hero: 'bob', items: ['nut'], boxes: { box: {} } } },
    });
    const state = situation(def, 'out');
    expect([state.view, heroesFor(def, state)]).toEqual(['meadow', ['ann']]);
    expect(perform(def, state, be('ann')).state.view).toBe('hall');
    const open = perform(def, state, click('shelf')).state;
    expect(perform(def, open, { type: 'put', item: 'nut' }).state.boxes.shelf).toEqual({ nut: 1 });
  });
});

describe('a place', () => {
  const arena = (first: Handler<Small>) =>
    make({
      heroes: two,
      hotspots: [
        spot('in', 'hall', (t) => {
          t.mark();
          t.go({ view: 'arena' });
        }),
      ],
      places: { arena: { first, enter: say('The crowd cheers.') } },
    });

  it('is entered only by whoever is still there after the first time', () => {
    const back = arena((t) => {
      t.say('You fall.');
      t.rewind();
    });
    expect(said(back, newGame(back).state, click('in'))).toEqual(['You fall.']);
    const other = arena((t) => {
      t.say('The gate shuts.');
      t.become('bob');
    });
    expect(said(other, newGame(other).state, click('in'))).toEqual(['The gate shuts.']);
  });

  it('leaves an open chest behind', () => {
    const def = make({
      items: { ring: thing('ring') },
      containers: { chest: { label: 'Chest', holds: { ring: 1 }, taken: (t) => t.go({ view: 'cellar' }) } },
      hotspots: [spot('chest', 'hall', (t) => t.open('chest'))],
    });
    const state = go(def, click('chest'), { type: 'take', item: 'ring' });
    expect([state.view, state.box, state.items]).toEqual(['cellar', null, ['ring']]);
  });
});

describe('things', () => {
  it('that are made while the pockets are full get the reply for that, and nothing is used up', () => {
    const def = make({
      start: carrying('mould'),
      opening: (t) => t.give('coin', 5),
      items: { coin: thing('coin', { many: true }), mould: thing('mould'), ring: thing('ring') },
      carries: { most: 2, full: say('My pockets are full.') },
      recipes: [
        { of: ['coin', 'mould'], makes: 'ring', keeps: ['mould'], needs: { coin: 2 }, run: say('A ring.') },
      ],
    });
    const { state } = newGame(def);
    const melt = { type: 'combine', item: 'coin', on: 'mould' } as const;
    expect(said(def, state, melt)).toEqual(['My pockets are full.']);
    expect(perform(def, state, melt).state.amounts).toEqual({ coin: 5 });
  });

  it('that are made of themselves are there whichever is used on which', () => {
    const def = make({
      start: carrying('knife', 'stone'),
      items: { knife: thing('knife'), stone: thing('stone') },
      recipes: [{ of: ['knife', 'stone'], makes: 'knife', run: say('Sharp.') }],
    });
    for (const [item, on] of [
      ['knife', 'stone'],
      ['stone', 'knife'],
    ] as const)
      expect(go(def, { type: 'combine', item, on }).items).toEqual(['knife']);
  });

  it('have to be taken out of a chest before they are used, and come out one by one if they are not counted', () => {
    const def = make({
      start: carrying('oil'),
      items: { oil: thing('oil', { use: { nut: say('Shiny.') } }), nut: thing('nut') },
      containers: { chest: { label: 'Chest', holds: { nut: 3 } } },
      hotspots: [spot('chest', 'hall', (t) => t.open('chest'))],
    });
    const open = go(def, click('chest'));
    expect(() => perform(def, open, { type: 'combine', item: 'oil', on: 'nut' })).toThrow('not carried');
    expect(perform(def, open, { type: 'take', item: 'nut' }).state.boxes.chest).toEqual({ nut: 2 });
  });
});

describe('two notes', () => {
  const notes = { a: { label: 'a' }, b: { label: 'b' }, early: { label: 'early' }, late: { label: 'late' } };
  const conclude: Action = { type: 'conclude', of: ['a', 'b'] };

  it('can lead to one thing now and to another later', () => {
    const def = make({
      notes,
      opening: (t) => t.note('a', 'b'),
      hotspots: [spot('wait', 'hall', (t) => t.set({ a: true }))],
      conclusions: [
        { of: ['a', 'b'], when: ({ flags }) => !flags.a, makes: 'early', run: say('Early.') },
        { of: ['b', 'a'], when: ({ flags }) => flags.a, makes: 'late', run: say('Late.') },
      ],
    });
    const state = go(def, conclude, click('wait'));
    expect(said(def, state, conclude)).toEqual(['Late.']);
    expect(possibleActions(def, go(def, conclude, click('wait'), conclude))).not.toContainEqual(conclude);
  });

  it('lead there again when the story has gone back, because what came of it is lost', () => {
    const def = make({
      notes,
      hotspots: [
        spot('start', 'hall', (t) => {
          t.note('a', 'b');
          t.mark();
        }),
        spot('fail', 'hall', (t) => t.rewind()),
        spot('told', 'hall', (t) => t.note('early')),
      ],
      conclusions: [{ of: ['a', 'b'], makes: 'early', run: (t) => t.set({ a: true }) }],
    });
    const back = go(def, click('start'), conclude, click('fail'));
    expect([back.flags.a, back.notes]).toEqual([false, ['a', 'b', 'early']]);
    const again = perform(def, back, conclude).state;
    expect(again.flags.a).toBe(true);
    expect(possibleActions(def, again)).not.toContainEqual(conclude);
    // Somebody who has been told needs not find it out.
    expect(possibleActions(def, go(def, click('start'), click('told')))).not.toContainEqual(conclude);
  });
});

describe('a puzzle', () => {
  const register = (first: string, other: string): PuzzleDef<Small> => ({
    title: 'Register',
    finds: { [first]: say('A sailor.'), [other]: say('The thief.') },
    wrong: say('Nobody.'),
  });

  it('finds the word that was written before one that it only looks like', () => {
    const def = withPuzzle(register('Marta Holm', 'Marta Holt'));
    const at = go(def, click('p'));
    expect(said(def, at, { type: 'try', at: 'marta holt' })).toEqual(['The thief.']);
    expect(said(def, at, { type: 'try', at: 'marta holl' })).toEqual(['A sailor.']);
    const word = withPuzzle({
      title: 'Password',
      word: 'carver',
      others: { carter: say('That is his brother.') },
      solved: say('Open.'),
      wrong: say('No.'),
    });
    expect(said(word, go(word, click('p')), { type: 'try', at: 'carter' })).toEqual(['That is his brother.']);
    expect(said(word, go(word, click('p')), { type: 'try', at: 'carve' })).toEqual(['Open.']);
  });

  it('that opens by itself has room for other numbers', () => {
    const faces = ['0', '1', '2'];
    const def = withPuzzle({
      title: 'Lock',
      dials: [{ faces }, { faces }],
      answer: [1, 2],
      solved: say('Open.'),
      others: { '2 2': say('A drawer springs out.') },
    });
    const at = go(def, click('p'));
    expect(said(def, at, { type: 'arrange', at: [2, 2] })).toEqual(['A drawer springs out.']);
    expect(said(def, at, { type: 'arrange', at: [1, 2] })).toEqual(['Open.']);
  });

  const story = (more: object): SmallDef =>
    withPuzzle(
      {
        title: 'What happened',
        story: ['{one} and {two}'],
        gaps: { one: {}, two: {} },
        answer: { one: 'a', two: 'b' },
        locks: 1,
        wrong: (t, tried) => t.say(`Wrong ${tried}.`),
        solved: say('Right.'),
        ...more,
      } as PuzzleDef<Small>,
      { notes: { a: { label: 'a' }, b: { label: 'b' } }, opening: (t) => t.note('a', 'b') },
    );

  it('with a button tells nothing before it is pressed', () => {
    const def = story({ tries: 'Send it' });
    const half = go(def, click('p'), { type: 'arrange', at: { one: 'a', two: 'a' } });
    expect([half.puzzles.p?.locked, half.puzzles.p?.tried]).toEqual([undefined, undefined]);
    expect(said(def, half, { type: 'try' })).toEqual(['Wrong 1.']);
    expect(perform(def, half, { type: 'try' }).state.puzzles.p).toMatchObject({ locked: ['one'], tried: 1 });
    const keys = withPuzzle({
      title: 'Bells',
      keys: { lo: { label: 'lo' }, hi: { label: 'hi' } },
      answer: ['lo', 'hi'],
      tries: 'Ring',
      wrong: say('No.'),
      solved: say('Open.'),
    });
    const rung = go(keys, click('p'), { type: 'arrange', at: ['lo', 'hi'] });
    expect([rung.puzzle, said(keys, rung, { type: 'try' })]).toEqual(['p', ['Open.']]);
  });

  it('without a button tells every time that all gaps are filled and something is wrong', () => {
    const def = story({});
    const at = go(def, click('p'));
    expect(said(def, at, { type: 'arrange', at: { one: 'b', two: 'a' } })).toEqual(['Wrong 1.']);
    expect(said(def, at, { type: 'arrange', at: { one: 'b' } })).toEqual([]);
  });

  it('that has been solved is only looked at, unless it is shut again', () => {
    const lock = (anew: boolean) =>
      withPuzzle(
        { title: 'Lock', dials: [{ faces: ['0', '1', '2'] }], answer: [1], solved: (t) => t.give('coin') },
        {
          items: { coin: thing('coin', { many: true }) },
          hotspots: [spot('p', 'hall', (t) => t.puzzle('p', anew))],
        },
      );
    const turn = (at: number): Action => ({ type: 'arrange', at: [at] });
    const often = [click('p'), turn(1), click('p'), turn(2), turn(1)];
    const seen = go(lock(false), ...often);
    expect([seen.amounts.coin ?? 1, seen.puzzle, seen.puzzles.p?.at]).toEqual([1, 'p', [1]]);
    expect(possibleActions(lock(false), seen)).toEqual([{ type: 'leave' }]);
    expect(go(lock(true), ...often).amounts.coin).toBe(2);
  });
});

describe('a save of an earlier version', () => {
  const first = make({
    items: { ring: thing('ring') },
    containers: { chest: { label: 'Chest', holds: { ring: 1 } } },
    hotspots: [spot('chest', 'hall', (t) => t.open('chest')), spot('mark', 'hall', (t) => t.mark())],
  });
  const read = (def: SmallDef, text: string) => unsealed(def, text) as GameState<Small>;

  it('with an open chest that is no longer there is not lost', () => {
    const text = sealed(first, go(first, click('chest')));
    const next = { ...first, containers: { trunk: { label: 'Trunk', holds: { ring: 1 } } } };
    const { box, boxes } = read(next, text);
    expect([box, boxes]).toEqual([null, { trunk: { ring: 1 } }]);
  });

  it('gets new facts and containers also in the place where the story can go back to', () => {
    type Next = Small & { coins: number };
    const next = {
      ...first,
      start: () => ({ view: 'hall', variant: 'day', flags: { a: false, n: 0, coins: 3 } }),
      containers: { ...first.containers, desk: { label: 'Desk', holds: { ring: 1 } } },
      hotspots: [spot('back', 'hall', (t) => t.rewind())],
    } as SmallDef;
    const back = perform(next, read(next, sealed(first, go(first, click('mark')))), click('back')).state;
    expect([(back.flags as Next).coins, back.boxes.desk]).toEqual([3, { ring: 1 }]);
  });

  it('meets new heroes, also one who is now the first', () => {
    const before = make({
      heroes: { bob: { name: 'Bob', view: 'hall' }, cat: { name: 'Cat', view: 'roof' } },
    });
    const now = make({ heroes: { ann: { name: 'Ann', view: 'hall' }, ...before.heroes } });
    const state = read(now, sealed(before, newGame(before).state));
    expect([state.hero, heroesFor(now, state)]).toEqual(['bob', ['ann', 'cat']]);
  });

  it('forgets how a puzzle stood that is of another kind now, and things that are gone from a chest', () => {
    const word = withPuzzle({ title: 'L', word: 'lamp', solved: say('Yes.'), wrong: say('No.') });
    const text = sealed(word, go(word, click('p'), { type: 'try', at: 'oil' }));
    const keys = withPuzzle({
      title: 'L',
      keys: { a: { label: 'a' } },
      answer: ['a'],
      tries: 'Ring',
      solved: say('Yes.'),
      wrong: say('No.'),
    });
    expect(said(keys, read(keys, text), { type: 'try' })).toEqual(['No.']);
    const coins = {
      ...first,
      items: { coin: thing('coin') },
      containers: { chest: { label: 'Chest', holds: { coin: 1 } } },
    };
    expect(read(coins, sealed(first, go(first, click('chest')))).boxes).toEqual({ chest: {} });
  });

  it('that is damaged does not break the game', () => {
    const def = make({ heroes: two, hotspots: [spot('x', 'hall', say('x'))] });
    const text = sealed(def, { ...newGame(def).state, others: { bob: {} } } as unknown as GameState<Small>);
    expect(said(def, read(def, text), be('bob'))).toEqual([]);
  });
});

it('shows no more than there is to see when an answer is given', () => {
  const def = make({
    hotspots: [spot('mate', 'hall', (t) => t.talk('m'))],
    talks: {
      m: {
        start: 'q',
        nodes: {
          q: {
            lines: ['Yes?'],
            options: [
              { text: 'Next', next: 'r' },
              {
                text: 'Go',
                run: (t) => {
                  t.set({ a: true });
                  t.say('Off.');
                },
              },
            ],
          },
          r: { lines: ['Well.'], options: [{ text: 'Bye' }] },
        },
      },
    },
  });
  const kinds = (option: number) =>
    perform(def, go(def, click('mate')), choose(option)).effects.map(({ type }) => type);
  expect([kinds(0), kinds(1)]).toEqual([
    ['show', 'say'],
    ['show', 'say'],
  ]);
});
