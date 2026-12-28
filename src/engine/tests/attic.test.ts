import { expect, test } from 'vitest';
import { explore } from '../core/explore';
import {
  beginOf,
  isRight,
  layPiece,
  liesRight,
  puzzleFaults,
  sameWord,
  solutionOf,
  turnDial,
} from '../core/puzzle';
import { newGame, perform, possibleActions, situation } from '../core/rules';
import { saveSlot } from '../core/save';
import { textsOf } from '../core/texts';
import type { Action, GameState, PuzzleDef } from '../core/types';
import { toldAs } from '../view/maker';
import { hardToHit, puzzlesTooSmall } from '../view/targets';
import { type AtticFlags, attic, puzzles } from './room/attic';

type State = GameState<AtticFlags>;
const all = Object.entries(puzzles);
const begin = newGame(attic).state;
const after = (state: State, ...actions: Action[]): State =>
  actions.reduce((now, action) => perform(attic, now, action).state, state);
const said = (state: State, action: Action) =>
  perform(attic, state, action).effects.flatMap((e) => (e.type === 'say' ? [e.line.text] : []));
const at = (id: string) => after(begin, { type: 'click', hotspot: id });

test('every puzzle can be solved, and none is solved from the beginning', () => {
  const states = [begin, { ...begin, flags: { ...begin.flags, found: true } }];
  expect(puzzleFaults(puzzles, states)).toEqual([]);
  expect(puzzlesTooSmall(puzzles)).toEqual([]);
});

test('mistakes in puzzles are found', () => {
  const { solved } = puzzles.chest as PuzzleDef<AtticFlags>;
  const dials = (more: Partial<PuzzleDef<AtticFlags>>) =>
    ({ title: 'x', solved, dials: [{ faces: ['a', 'b'] }], answer: [1], ...more }) as PuzzleDef<AtticFlags>;
  const piece = { label: 'p', picture: 'p', w: 100, h: 100, x: 100, y: 100 };
  const wrong: Record<string, PuzzleDef<AtticFlags>> = {
    ready: dials({ answer: [0] } as never),
    faces: dials({ answer: [5] } as never),
    // Two dials that always turn together can never be different.
    joined: dials({
      dials: [
        { faces: ['a', 'b'], turns: { 1: 1 } },
        { faces: ['a', 'b'], turns: { 0: 1 } },
      ],
      answer: [0, 1],
    } as never),
    full: {
      title: 'x',
      solved,
      size: { w: 300, h: 300 },
      pieces: { one: piece, two: { ...piece, w: 20, x: 5 } },
      places: { here: { x: 100, y: 100 } },
      answer: { one: 'here', two: 'here' },
    },
    lost: {
      title: 'x',
      solved,
      pieces: { one: { ...piece, begin: { in: 'nowhere' } } },
      places: { here: { x: 100, y: 100 } },
      answer: { one: 'there', two: 'here' },
    },
  };
  const faults = puzzleFaults(wrong, [begin]).join('\n');
  for (const words of [
    'ready is solved from the beginning',
    'faces: the answer has faces that the dials have not',
    'joined: the dials can not be turned to the answer',
    'full: the pieces have no room where they belong',
    'lost: there is no place there',
    'lost: there is no piece two',
    'lost: one begins in a place that is not there',
  ])
    expect(faults).toContain(words);
  const small = puzzlesTooSmall(wrong).join('\n');
  expect(small).toContain('full: two is only 20 x 100');
  expect(small).toContain('lost needs a size');
});

test('a dial goes round, and takes with it those that are joined to it', () => {
  const dials = [{ faces: ['a', 'b', 'c'], turns: { 1: -1 } }, { faces: ['x', 'y'] }];
  expect(turnDial(dials, [2, 0], 0, 1)).toEqual([0, 1]);
  expect(turnDial(dials, [0, 1], 0, -1)).toEqual([2, 0]);
  expect(turnDial(dials, [0, 0], 1, 1)).toEqual([0, 1]);
});

test('a word is right in every way of writing it, and one slip does not matter in a long one', () => {
  for (const right of [
    'towel',
    ' Towel ',
    'TOWEL!',
    'the towel',
    'a towel',
    'towle',
    'towl',
    'towell',
    'tawel',
  ])
    expect(sameWord(right, 'towel'), right).toBe(true);
  for (const wrong of ['', '  ', 'tower bell', 'owl', 'towns', 'water'])
    expect(sameWord(wrong, 'towel'), wrong).toBe(false);
  expect(sameWord('LANTERN', 'lamp|lantern')).toBe(true);
  // In a short word, and in a number, every sign counts.
  expect(sameWord('cat', 'car')).toBe(false);
  expect(sameWord('17451', '17450')).toBe(false);
  expect(sameWord('17 450', '17450')).toBe(true);
  // Letters of other languages, and accents that somebody left out.
  expect(sameWord('Ääni', 'ääni')).toBe(true);
  expect(sameWord('café', 'cafe')).toBe(true);
  expect(sameWord('луна', 'Луна')).toBe(true);
});

test('a piece changes places with the one that was there, but not where there is room for many', () => {
  const now = { a: { in: 'x' }, b: { in: 'y', turn: 1 }, c: {} };
  expect(layPiece(now, 'a', 'y', [])).toEqual({ a: { in: 'y', turn: 0 }, b: { in: 'x', turn: 1 }, c: {} });
  expect(layPiece(now, 'c', 'x', [])).toEqual({
    a: { turn: undefined },
    b: { in: 'y', turn: 1 },
    c: { in: 'x', turn: 0 },
  });
  expect(layPiece(now, 'c', 'x', ['x'])).toEqual({ ...now, c: { in: 'x', turn: 0 } });
  expect(layPiece(now, 'b', undefined, [])).toEqual({ ...now, b: { turn: 1 } });
});

test('a piece belongs somewhere only the right way up', () => {
  const picture = puzzles.picture as PuzzleDef<AtticFlags>;
  expect(liesRight(picture, { moon: { in: 'b', turn: 0 } }, 'moon')).toBe(true);
  expect(liesRight(picture, { moon: { in: 'b', turn: 4 } }, 'moon')).toBe(true);
  expect(liesRight(picture, { moon: { in: 'b', turn: 1 } }, 'moon')).toBe(false);
  expect(liesRight(picture, { moon: { in: 'a', turn: 0 } }, 'moon')).toBe(false);
  // A piece that nobody has found yet is missing.
  expect(solutionOf(picture, begin)).toBeUndefined();
});

test('what the player tries is answered, and it stands as it was after leaving it', () => {
  const lock = at('chest');
  expect(lock.puzzle).toBe('chest');
  const turned = after(lock, { type: 'arrange', at: [7, 4, 0] });
  expect(said(turned, { type: 'try' })).toEqual(['It does not open.']);
  const again = after(turned, { type: 'try' }, { type: 'leave' }, { type: 'click', hotspot: 'chest' });
  expect(again.puzzles.chest).toEqual({ at: [7, 4, 0], tried: 1 });
  expect(said(again, { type: 'try' })).toEqual(['It still does not open.']);
  const open = after(again, { type: 'arrange', at: [7, 4, 7] });
  expect(open.puzzle).toBe('chest');
  const done = after(open, { type: 'try' });
  expect(done).toMatchObject({ puzzle: null, flags: { open: 1 }, puzzles: { chest: { done: true } } });
  // It can be looked at again.
  const looked = after(done, { type: 'click', hotspot: 'chest' });
  expect([looked.puzzle, possibleActions(attic, looked)]).toEqual(['chest', [{ type: 'leave' }]]);
});

test('what needs no trying opens by itself, and what is written is told to the game', () => {
  const levers = after(at('levers'), { type: 'arrange', at: [1, 1, 0, 1] });
  expect(levers.puzzle).toBe('levers');
  expect(after(levers, { type: 'arrange', at: [1, 1, 1, 1] })).toMatchObject({
    puzzle: null,
    flags: { open: 1 },
  });
  expect(said(at('door'), { type: 'try', at: 'water' })).toEqual(['Water is wet already.']);
  expect(said(at('door'), { type: 'try', at: 'A Towel' })).toEqual(['The door opens.']);
});

test('there is a way past everything', () => {
  for (const [id] of all) {
    const past = after(at(id), { type: 'pass' });
    expect(past, id).toMatchObject({ puzzle: null, flags: { past: 1 }, puzzles: { [id]: { done: true } } });
  }
});

test('nothing else can be done while a puzzle is open', () => {
  for (const [id, puzzle] of all) {
    const types = possibleActions(attic, at(id)).map(({ type }) => type);
    expect(new Set(types).size === types.length || types.filter((t) => t === 'try').length === 2, id).toBe(
      true,
    );
    expect(types).toContain('leave');
    expect(types.every((t) => ['arrange', 'try', 'pass', 'leave'].includes(t))).toBe(true);
    expect(isRight(puzzle, beginOf(puzzle), begin)).toBe(false);
  }
});

test('all of it is explored without a state for every way in which a puzzle can stand', () => {
  const few = {
    ...attic,
    hotspots: attic.hotspots.filter(({ id }) => ['chest', 'picture', 'door', 'corner'].includes(id)),
  };
  const found = explore(few, ({ flags }) => flags.open + flags.past === 3);
  expect(found.deadEnds).toEqual([]);
  expect(found.silent.filter(({ action }) => action.type !== 'arrange' && action.type !== 'leave')).toEqual(
    [],
  );
  expect(found.states).toBeLessThan(200);
  expect(found.spoken).toContain('It does not open.');
  expect(hardToHit(attic, found.visited)).toEqual([]);
  const texts = textsOf(attic, found.visited, found.texts);
  for (const words of [
    'A lock with three rings',
    'middle ring',
    'up',
    'corner with a tree',
    'towel|a cloth',
    'Pull',
  ])
    expect(texts, words).toContain(words);
  expect(texts).not.toContain('7');
});

test('a saved game keeps how puzzles stand, and one without them opens', () => {
  const kept = new Map<string, string>();
  const store = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
  };
  const slot = saveSlot(attic, store);
  const state = after(at('chest'), { type: 'arrange', at: [7, 0, 0] });
  slot.write(state);
  expect(slot.read()).toEqual(state);
  const { puzzle: _, puzzles: __, ...old } = begin;
  slot.write(old as State);
  expect(slot.read()).toEqual(begin);
  slot.write({ ...state, puzzle: 'gone' });
  expect(slot.read()?.puzzle).toBeNull();
});

test('a situation is a whole game that differs from a new one only in what is told', () => {
  const state = situation(attic, 'almost done');
  expect(state).toMatchObject({
    view: 'attic',
    flags: { open: 7, past: 0, found: true },
    items: [],
    had: ['string'],
  });
  expect(possibleActions(attic, after(state, { type: 'click', hotspot: 'chest' }))).toEqual([
    { type: 'leave' },
  ]);
  expect(toldAs(attic, state)).toEqual(attic.situations?.['almost done']);
  expect(() => situation(attic, 'nowhere')).toThrow();
});
