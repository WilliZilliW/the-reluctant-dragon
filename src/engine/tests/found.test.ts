import { describe, expect, it } from 'vitest';
import { undrawn } from '../core/body';
import { duel } from '../core/bouts';
import { explore } from '../core/explore';
import { shotNamed, shotsOf } from '../core/film';
import { noteFaults } from '../core/notes';
import { person } from '../core/person';
import { layPiece, puzzleFaults, rightGaps } from '../core/puzzle';
import { type Entry, Recorder, readRecords } from '../core/record';
import { fileOf, momentsIn } from '../core/recordings';
import { review } from '../core/review';
import { newGame, perform, possibleActions } from '../core/rules';
import { soundJobs } from '../core/sound-plan';
import { RATE } from '../core/synth';
import type { Action, PuzzleDef } from '../core/types';
import { carrying, choose, click, go, make, type Small, type SmallDef, say, spot, thing } from './small';

/** The tools that look for mistakes: that they find them, and find none where there are none. */

const withPuzzle = (puzzle: PuzzleDef<Small>, more: Partial<SmallDef> = {}) =>
  make({ hotspots: [spot('p', 'hall', (t) => t.puzzle('p'))], puzzles: { p: puzzle }, ...more });

describe('puzzleFaults tells', () => {
  const faults = (puzzle: PuzzleDef<Small>) => {
    const def = withPuzzle(puzzle);
    return puzzleFaults(def.puzzles ?? {}, [newGame(def).state]);
  };
  const solved = say('Open.');
  const wrong = say('No.');

  it('what stands in `others` and can never be reached', () => {
    const faces = ['0', '1'];
    const others = { '0 7': wrong, '1 1': wrong, '1': wrong, '0 1': wrong };
    const dials: PuzzleDef<Small> = {
      title: 'Lock',
      dials: [{ faces }, { faces }],
      answer: [1, 1],
      solved,
      others,
    };
    expect(faults(dials)).toEqual([
      'p: the dials can not show 1',
      'p: the dials can not show 0 7',
      'p: 1 1 is the answer, and never one of the `others`',
    ]);
    const word: PuzzleDef<Small> = {
      title: 'Word',
      word: 'lamp|light',
      solved,
      wrong,
      others: { Light: wrong },
    };
    expect(faults(word)).toEqual(['p: Light is there twice, and only the first one is ever found']);
  });

  it('pieces that nobody can take and that lie in the way, or in the wrong place', () => {
    const piece = { label: 'a', picture: 'a', w: 1, h: 1 };
    const table = {
      title: 'Pipes',
      size: { w: 9, h: 9 },
      places: { x: { x: 1, y: 1 }, y: { x: 2, y: 2 } },
      solved,
    };
    const a = { ...piece, stays: true, begin: { in: 'x' } };
    expect(faults({ ...table, pieces: { a }, answer: { a: 'y' } })).toContain(
      'p: a can not be taken from where it is, and that is not where it belongs',
    );
    const pieces = { a: { ...piece, x: 3, y: 3 }, stone: a };
    expect(faults({ ...table, pieces, answer: { a: 'x' } })).toEqual([
      'p: the pieces have no room where they belong',
    ]);
    expect(faults({ ...table, pieces, answer: { a: 'y' } })).toEqual([]);
    expect(faults({ ...table, pieces, answer: { a: 'y' }, others: { y: wrong } })).toEqual([
      'p: `others` are for words, numbers and tunes only',
    ]);
  });

  it('a moment that never comes', () => {
    expect(faults({ title: 'T', timing: { ms: 1000, from: 0.7, to: 0.3 }, solved, wrong })).toEqual([
      'p: there is no moment between 0.7 and 0.3',
    ]);
  });
});

describe('a table with pieces', () => {
  it('keeps what can not be taken where it is', () => {
    const at = { valve: { in: 'x', turn: 1 }, pipe: { turn: 0 } };
    expect(layPiece(at, 'pipe', 'x', [], ['valve'])).toBe(at);
    expect(layPiece(at, 'pipe', 'x', ['x'], ['valve'])).toEqual({ ...at, pipe: { in: 'x', turn: 0 } });
  });

  it('of words takes the same list in another order for the same list', () => {
    const gaps = { gaps: { one: {}, two: {} }, answer: { one: ['a', 'b'], two: ['b', 'a'] } };
    expect(rightGaps(gaps as unknown as Parameters<typeof rightGaps>[0], { one: 'a', two: 'a' })).toEqual([
      'one',
    ]);
  });
});

describe('noteFaults and duels tell', () => {
  it('what can never be concluded', () => {
    const def = make({
      notes: { a: { label: 'a' }, b: { label: 'b' }, c: { label: 'c' } },
      conclusions: [
        { of: ['a'], makes: 'c', run: say('c') },
        { of: ['a', 'b'], makes: 'c', run: say('c') },
        { of: ['b', 'a'], makes: 'c', run: say('c again') },
      ],
    });
    expect(noteFaults(def)).toEqual([
      'a conclusion needs two notes: a',
      'only the first of two conclusions is ever drawn: b, a',
    ]);
  });

  it('that the right answer is not among the answers', () => {
    const theirs = [{ line: 'You dog!', right: 'cow' }];
    const def = { theirs, answers: ['caw'], weak: [{ text: 'Oh.' }], won: say('w'), lost: say('l') };
    expect(() => duel<Small>(def, (note) => note)).toThrow('Not among the answers: cow');
  });
});

describe('explore', () => {
  it('hears what is said at the second and the third wrong try, and what comes of it', () => {
    const def = withPuzzle({
      title: 'Word',
      word: 'lamp',
      solved: say('Yes.'),
      wrong: (t, tried) => {
        if (tried === 3) t.set({ a: true });
        t.say(['First.', 'Second.', 'Third.'][Math.min(tried, 3) - 1] as string);
      },
    });
    const { spoken, visited, shortest } = explore(def, ({ flags }) => flags.a);
    expect([...spoken]).toEqual(['Yes.', 'First.', 'Second.', 'Third.']);
    expect(visited.some(({ flags }) => flags.a)).toBe(true);
    // The way that it tells can be gone.
    expect(go(def, ...(shortest ?? [])).flags.a).toBe(true);
  });

  it('hears what is said about a story whose gaps are filled wrong', () => {
    const def = withPuzzle(
      {
        title: 'Story',
        story: ['{one} {two}'],
        gaps: { one: {}, two: {} },
        answer: { one: 'a', two: 'b' },
        solved: say('Right.'),
        wrong: say('That can not be.'),
      },
      { notes: { a: { label: 'a' }, b: { label: 'b' } }, opening: (t) => t.note('a', 'b') },
    );
    expect(explore(def, () => true).spoken).toContain('That can not be.');
  });

  it('tells of what says nothing and changes nothing, also when the screen is drawn again for it', () => {
    const def = make({
      hotspots: [spot('lamp', 'hall', (t) => t.set({ a: true })), spot('mate', 'hall', (t) => t.talk('m'))],
      talks: { m: { start: 'q', nodes: { q: { options: [{ text: 'Hm', stay: true }, { text: 'Bye' }] } } } },
    });
    const { silent } = explore(def, ({ flags }) => flags.a);
    expect(silent.map(({ state, action }) => [state.flags.a, action])).toEqual([
      [true, click('lamp')],
      [false, choose(0)],
      [true, choose(0)],
    ]);
  });
});

describe('review', () => {
  const over: SmallDef['over'] = ({ flags }) => flags.a;
  const end = spot('end', 'hall', (t) => {
    t.set({ a: true });
    t.say('End.');
  });

  it('hears and reads what is there only in the opening', () => {
    const talked = make({
      over,
      hotspots: [end],
      opening: (t) => {
        t.talk('intro');
        t.read('letter');
      },
      papers: { letter: { pages: ['Dear friend.'] } },
      talks: { intro: { start: 'q', nodes: { q: { lines: ['Once upon a time.'] } } } },
    });
    expect(review(talked).faults).toEqual([]);
  });

  it('does not take a reply that everything gets for a use', () => {
    const def = make({
      over,
      start: carrying('ring', 'key'),
      items: { ring: thing('ring'), key: thing('key') },
      notes: { x: { label: 'x' }, y: { label: 'y' }, z: { label: 'z' } },
      opening: (t) => t.note('x', 'y', 'z'),
      noConclusion: say('Nothing.'),
      hotspots: [end, spot('mate', 'hall', (t) => t.talk('m'))],
      talks: {
        m: {
          start: 'q',
          nodes: {
            q: {
              options: [{ text: 'Bye' }],
              ask: { z: { lines: ['Oh, that.'] } },
              askAny: say('No idea.'),
              show: { key: { lines: ['My key!'] } },
              showAny: say('Nice.'),
            },
          },
        },
      },
    });
    expect(review(def).beside.filter((one) => one.includes('never used'))).toEqual([
      'item ring is never used for anything',
      'note x is never used for anything',
      'note y is never used for anything',
    ]);
  });

  it('tells what never happens', () => {
    const def = make({
      over,
      start: carrying('ring'),
      items: { ring: thing('ring') },
      notes: { x: { label: 'x' }, y: { label: 'y' } },
      opening: (t) => t.note('x', 'y'),
      hotspots: [end],
      recipes: [{ of: ['ring', 'rign'], run: say('never') }],
      conclusions: [{ of: ['x', 'y'], when: () => false, run: say('never') }],
      regions: [{ id: 'mud', view: 'hal', area: { x: 0, y: 0, w: 1, h: 1 }, on: say('never') }],
      clocks: { bell: { when: () => false, ms: 1000, run: say('never') } },
      actions: { wave: { when: () => false, run: say('never') } },
    });
    expect(review(def).faults).toEqual([
      'never made: what comes of ring + rign',
      'never concluded: x + y',
      'never there: the region mud',
      'never runs: the clock bell',
      'never possible: wave',
    ]);
  });
});

describe('a record of how somebody played', () => {
  const def = make({
    over: ({ flags }) => flags.a,
    hints: [{ id: 'h', title: 'Out', open: () => true, solved: ({ flags }) => flags.a, lines: ['x'] }],
    items: { coin: thing('coin', { many: true }) },
    hotspots: [
      spot('one', 'hall', (t) => t.set({ n: t.state.flags.n + 1 })),
      spot('end', 'hall', (t) => t.set({ a: true })),
      spot('purse', 'hall', (t) => t.give('coin', 5)),
      spot('beggar', 'hall', say('Please.'), { use: { coin: (t) => t.drop('coin', 1) } }),
    ],
  });
  const { state } = newGame(def);
  const read = (...entries: Entry<Small>[]) => readRecords(def, [{ game: def.id, version: 1, entries }]);

  it('does not count the night between two evenings', () => {
    const { stuck, players } = read(
      { at: 0, begin: 'new', state },
      { at: 1000, do: click('one') },
      { at: 86_400_000, begin: 'saved', state: perform(def, state, click('one')).state },
      { at: 86_402_000, do: click('one') },
    );
    expect([stuck, players[0]?.minutes]).toEqual([[], 0.1]);
  });

  it('knows whoever has come to the end, and where somebody gave up, also before a new beginning', () => {
    const begin = { begin: 'new', state } as const;
    expect(
      read({ at: 0, ...begin }, { at: 1000, do: click('end') }, { at: 2000, ...begin }).players[0]?.end,
    ).toBe('played to the end');
    const tries = [1, 2, 3, 4].map((minute) => ({ at: minute * 60_000, do: click('beggar') }));
    const { stuck } = read(
      { at: 0, ...begin },
      ...tries,
      { at: 241_000, ...begin },
      { at: 242_000, do: click('one') },
    );
    expect(stuck.map(({ minutes }) => minutes)).toEqual([4]);
  });

  it('does not say that one coin out of five changes nothing', () => {
    const rich = perform(def, state, click('purse')).state;
    const pay: Action = { type: 'use', item: 'coin', hotspot: 'beggar' };
    const entries: Entry<Small>[] = [
      { at: 0, begin: 'saved', state: rich },
      { at: 1000, do: pay },
    ];
    const record = { game: def.id, version: 1, entries };
    expect(readRecords(def, [record, record]).wrong).toEqual([]);
  });

  it('is whole also when there is no room left to write it down', () => {
    let isFull = false;
    const all = new Map<string, string>();
    const recorder = new Recorder(
      def,
      {
        getItem: (key) => all.get(key) ?? null,
        setItem: (key, value) => {
          if (isFull) throw new Error('full');
          all.set(key, value);
        },
        removeItem: (key) => void all.delete(key),
      },
      () => 0,
    );
    for (let i = 0; i < 330; i++) {
      isFull = i >= 90;
      recorder.did(click('one'));
    }
    expect(JSON.parse(recorder.file).entries).toHaveLength(330);
  });
});

it('a move that stays is looked at as it ends, as it is painted', () => {
  const man = undrawn(person());
  const staying = Object.keys(man.moves).filter((name) => man.moves[name]?.stays && !man.moves[name]?.at);
  expect(staying).not.toEqual([]);
  for (const name of staying)
    expect(shotNamed(man, name).at).toBe(
      shotsOf(man, { moves: { [name]: 1 } }).find((s) => s.name === name)?.at,
    );
});

describe('recordings', () => {
  it('can be long, and have a per cent sign in their name', () => {
    const side = new Float64Array(25 * 60 * RATE).fill(0.1);
    expect(momentsIn([side, side])).toHaveLength(1);
    const wool = { page: '', title: '', by: '', licence: 'CC0', file: '100% wool.wav' } as const;
    expect(fileOf(wool, ['100% wool.wav'])).toBe('100% wool.wav');
  });

  it('are there whole without cuts, and never under the name of a tune', () => {
    const is = { page: 'https://example.org', title: 't', by: 'b', licence: 'CC0', file: 'x.wav' } as const;
    const plan = { out: '', made: '', sounds: { step: { is, cuts: [] } } };
    expect(soundJobs(plan).map(({ name }) => name)).toEqual(['step']);
    expect(() => soundJobs({ ...plan, music: { step: { is } } })).toThrow('a piece of music: step');
  });
});

it('nothing can be done in a game with nothing in it', () => {
  expect(possibleActions(make(), newGame(make()).state)).toEqual([]);
});
