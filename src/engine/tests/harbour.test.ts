import { expect, test } from 'vitest';
import { duel } from '../core/bouts';
import { explore } from '../core/explore';
import { canConclude, noteFaults, splitSigns, topicsFor } from '../core/notes';
import { gapsIn, pretend } from '../core/phrase';
import {
  type Filled,
  fillGap,
  gapsNow,
  inSource,
  isTried,
  lockedNow,
  puzzleFaults,
  rightGaps,
  solutionOf,
  wordsFor,
} from '../core/puzzle';
import { newGame, perform, possibleActions, talkOptions, triedTopics, verbsFor } from '../core/rules';
import { sealed, unsealed } from '../core/save';
import { textsOf } from '../core/texts';
import type { Action, GameDef, GameState } from '../core/types';
import { type HarbourFlags, harbour, puzzles } from './room/harbour';

type State = GameState<HarbourFlags>;
/** Goes through actions one after another. */
const after = (actions: Action[], from: State = newGame(harbour).state, def = harbour): State =>
  actions.reduce((state, action) => perform(def, state, action).state, from);
const click = (hotspot: string): Action => ({ type: 'click', hotspot });
const said = (state: State, action: Action, def = harbour): string[] =>
  perform(def, state, action).effects.flatMap((e) => (e.type === 'say' ? [e.line.text] : []));
/** The same harbour with only some of the places. The whole of it has too many orders to try them all. */
const only = (...ids: string[]): GameDef<HarbourFlags> => ({
  ...harbour,
  hotspots: harbour.hotspots.filter(({ id }) => ids.includes(id)),
});
const gaps = (id: string) => {
  const puzzle = puzzles[id];
  if (!puzzle || !('gaps' in puzzle)) throw new Error(id);
  return puzzle;
};

test.each([
  ['the witness', ['mara', 'boots'], (s: State) => s.flags.done > 0],
  ['the quarrel', ['odd'], (s: State) => s.flags.gate],
  ['the report', ['mara', 'register', 'report'], (s: State) => s.puzzles.report?.done === true],
  [
    'the signs and the names',
    ['wall', 'signs', 'crew'],
    (s: State) => s.puzzles.crew?.done === true && s.puzzles.signs?.done === true,
  ],
  ['the bells and the jetty', ['bells', 'jetty'], (s: State) => s.puzzles.bells?.done === true],
] as [string, string[], (s: State) => boolean][])('nobody gets stuck: %s', (_, places, goal) => {
  const def = only(...places);
  const seen = explore(def, goal);
  expect(seen.deadEnds).toEqual([]);
  expect(seen.silent.map(({ action }) => action)).toEqual([]);
  expect(puzzleFaults(puzzles, seen.visited.slice(-200))).toEqual([]);
  expect(new Set(seen.visited.map(({ level }) => level))).toEqual(new Set(['usual', 'light']));
});

test('what nothing depends on makes no new states', () => {
  const def = only('odd');
  const goal = (s: State) => s.flags.gate;
  const all = explore(def, goal);
  const fewer = explore(def, goal, { aside: ['rope', 'falls', 'paid'] });
  expect(fewer.states).toBe(all.states);
  const jetty = only('jetty', 'boots');
  const count = (aside: string[]) => explore(jetty, () => true, { aside }).states;
  expect(count(['rope', 'falls', 'wet'])).toBeLessThan(count([]));
});

test('mistakes in notes, gaps and tunes are found', () => {
  expect(noteFaults(harbour)).toEqual([]);
  expect(
    noteFaults({
      ...harbour,
      conclusions: [{ of: ['wet', 'nobody'], run: () => {} }],
      talks: { one: { start: 'a', nodes: { a: { ask: { nothing: {} }, show: { spoon: {} } } } } },
      puzzles: { report: { ...gaps('report'), answer: { who: 'lamp', what: 'spoon' } } },
    }),
  ).toEqual([
    'there is no note nobody: a conclusion',
    'there is no note nothing: one/a',
    'there is no item spoon: one/a',
    'lamp is not offered for who: report',
    'there is no word spoon: report',
    'spoon is not offered for what: report',
  ]);
  const { state } = newGame(harbour);
  const faults = puzzleFaults<HarbourFlags>(
    {
      tune: {
        title: '',
        keys: { a: { label: 'a' } },
        answer: ['a', 'a'],
        others: { a: () => {}, 'a b': () => {} },
        solved: () => {},
      },
      silent: { title: '', keys: { a: { label: 'a' } } },
      story: { title: '', story: ['{who} and {whom}'], gaps: { who: {}, when: {} }, answer: { who: 'mara' } },
    },
    [state],
  );
  expect(faults).toEqual([
    'tune: there is no key b',
    'tune: a a begins like a',
    'tune: a b begins like a',
    'silent: nothing can be played on it',
    'story: nothing happens when it is solved',
    'story: nothing belongs into when',
    'story: when is nowhere to be seen',
    'story: there is no gap whom',
  ]);
});

test('what is found out is known once, and stays in the order in which it was', () => {
  const state = after([click('boots'), click('boots'), click('mara')]);
  expect(state.notes).toEqual(['wet', 'mara']);
});

test('people can be asked about what is known, and shown what is carried', () => {
  const open = after([click('boots'), click('mara')]);
  expect(topicsFor(harbour, open)).toEqual({ notes: ['wet', 'mara'], items: ['coin'] });
  // Nothing of it is there for people who have no use for it.
  expect(said(open, { type: 'ask', note: 'mara' })).toEqual(['I know nothing about that.']);
  // The same question goes on, and the note looks used.
  const asked = after([{ type: 'ask', note: 'mara' }], open);
  expect(asked.talk?.node).toBe('hub');
  expect(triedTopics(harbour, asked)).toEqual({ notes: ['mara'], items: [] });
  // A subject can lead to another question.
  expect(after([{ type: 'ask', note: 'wet' }], open).talk?.node).toBe('boots');
  // Something is over after it.
  const paid = after([{ type: 'present', item: 'coin' }], open);
  expect(paid.talk).toBeNull();
  expect(paid.items).toEqual([]);
  expect(() => perform(harbour, open, { type: 'ask', note: 'odd' })).toThrow('Not offered now: odd');
});

test('a subject that can be asked about once is not there again', () => {
  const open = after([click('mara'), { type: 'choose', option: 0 }]);
  expect(topicsFor(harbour, open).notes).toEqual(['mara', 'odd']);
  const asked = after([{ type: 'ask', note: 'odd' }], open);
  expect(topicsFor(harbour, asked).notes).toEqual(['mara']);
  // Not in the next conversation either.
  const last = talkOptions(harbour, asked).length - 1;
  expect(topicsFor(harbour, after([{ type: 'choose', option: last }, click('mara')], asked)).notes).toEqual([
    'mara',
  ]);
});

test('without a reply for everything only what leads somewhere is offered', () => {
  const { askAny, showAny, ...hub } = harbour.talks?.mara?.nodes.hub ?? {};
  const def = { ...harbour, talks: { ...harbour.talks, mara: { start: 'hub', nodes: { hub } } } };
  const open = after([click('boots'), click('mara')], newGame(def).state, def);
  expect(topicsFor(def, open).notes).toEqual(['wet']);
  // A question with nothing but subjects is a question as well, and is over when they are used up.
  const bare = {
    ...def,
    talks: {
      ...def.talks,
      mara: { start: 'hub', nodes: { hub: { ask: { wet: { once: 'talk' as const, lines: ['No.'] } } } } },
    },
  };
  const asked = after([click('boots'), click('mara')], newGame(bare).state, bare);
  expect(asked.talk?.id).toBe('mara');
  expect(after([{ type: 'ask', note: 'wet' }], asked, bare).talk).toBeNull();
});

test('something follows from two notes, once', () => {
  const state: State = { ...newGame(harbour).state, notes: ['tide', 'mara', 'wet'] };
  expect(canConclude(harbour, state, 'wet', 'wet')).toBe(false);
  expect(said(state, { type: 'conclude', of: ['mara', 'wet'] })).toEqual([
    'One has nothing to do with the other.',
  ]);
  const after1 = perform(harbour, state, { type: 'conclude', of: ['wet', 'tide'] }).state;
  expect(after1.notes).toContain('boat');
  expect(said(after1, { type: 'conclude', of: ['tide', 'wet'] })).toEqual([
    'One has nothing to do with the other.',
  ]);
  // Without a reply for the others, only those that lead somewhere can be put together.
  const { noConclusion, ...strict } = harbour;
  expect(canConclude(strict, state, 'mara', 'wet')).toBe(false);
  expect(canConclude(strict, state, 'tide', 'wet')).toBe(true);
  expect(() => perform(strict, state, { type: 'conclude', of: ['mara', 'wet'] })).toThrow('Nothing follows');
});

test('gaps count as right only with the right word, and two that ask for the same each need their own', () => {
  const report = gaps('report');
  expect(gapsNow(report, {})).toEqual({ full: false, wrong: 4 });
  const both: Filled = { who: 'pilot', what: 'lamp', witness: 'odd', other: 'odd' };
  expect(rightGaps(report, both)).toEqual(['who', 'what', 'witness']);
  expect(gapsNow(report, both)).toEqual({ full: true, wrong: 1 });
  expect(gapsNow(report, { ...both, other: 'mara' })).toEqual({ full: true, wrong: 0 });
  expect(fillGap(both, 'who', undefined, [])).not.toHaveProperty('who');
  expect(fillGap(both, 'who', 'mara', ['who'])).toBe(both);
});

test('only words that have been found out are offered for gaps', () => {
  const state: State = { ...newGame(harbour).state, notes: ['wet', 'mara', 'lamp'], signs: { sea: {} } };
  expect(wordsFor(gaps('report'), harbour.notes, state)).toEqual(['mara', 'lamp']);
  expect(wordsFor(gaps('crew'), harbour.notes, state)).toEqual(['mara']);
  expect(wordsFor(gaps('signs'), harbour.notes, state)).toEqual(['sea']);
});

test('names are confirmed two at a time, and stay', () => {
  const crew = gaps('crew');
  expect(lockedNow(crew, { hat: 'pilot' }, [])).toEqual([]);
  expect(lockedNow(crew, { hat: 'pilot', oars: 'odd', net: 'odd' }, [])).toEqual(['hat', 'net']);
  const light = after([click('crew')], newGame(harbour, 'light').state);
  const two = after([{ type: 'arrange', at: { hat: 'pilot', oars: 'mara' } }], light);
  expect(two.puzzles.crew?.locked).toEqual(['hat', 'oars']);
  // Nobody can take them out again, and the last one needs no partner.
  const three = after([{ type: 'arrange', at: { net: 'odd' } }], two);
  expect(three.puzzles.crew?.done).toBe(true);
  expect(three.puzzle).toBeNull();
});

test('a story that is told wrong is counted as a try only when it has changed', () => {
  const state = after([click('report')], {
    ...newGame(harbour, 'light').state,
    notes: ['mara', 'odd', 'pilot', 'lamp'],
  });
  const wrong: Filled = { who: 'mara', what: 'lamp', witness: 'pilot', other: 'odd' };
  const once = after([{ type: 'arrange', at: wrong }], state);
  expect(once.puzzles.report?.tried).toBe(1);
  expect(after([{ type: 'arrange', at: wrong }], once).puzzles.report?.tried).toBe(1);
  expect(after([{ type: 'arrange', at: { who: 'mara' } }], once).puzzles.report?.tried).toBe(1);
});

test('signs are seen when they are read, guessed at, and known when they stand where they belong', () => {
  const seen = after([click('wall')]);
  expect(Object.keys(seen.signs)).toEqual(['sea', 'door', 'sun']);
  const guessed = after([{ type: 'guess', sign: 'sea', text: ' water ' }], seen);
  expect(guessed.signs.sea).toEqual({ guess: 'water' });
  expect(after([{ type: 'guess', sign: 'sea', text: '' }], guessed).signs.sea).toEqual({});
  const known = after(
    [click('signs'), { type: 'arrange', at: { sea: 'sea', door: 'door', sun: 'sun' } }],
    guessed,
  );
  expect(known.signs.sea).toEqual({ guess: 'water', known: true });
  expect(known.puzzles.signs?.done).toBe(true);
  // Whoever goes past it knows them as well.
  expect(after([click('signs'), { type: 'pass' }], seen).signs.sun).toEqual({ known: true });
  expect(() => perform(harbour, newGame(harbour).state, { type: 'guess', sign: 'sea', text: 'x' })).toThrow();
});

test('signs in a text are found, and other brackets are only text', () => {
  const known = (id: string) => id in (harbour.signs ?? {});
  expect(splitSigns('It says <sea> <door>.', known)).toEqual(['It says ', 'sea', ' ', 'door', '.']);
  expect(splitSigns('2 < 3 > <spoon>', known)).toEqual(['2 < 3 > <spoon>']);
});

test('a tune is compared when it is long enough, and another one leads elsewhere', () => {
  const open = after([click('bells')]);
  const play = (...at: string[]): Action => ({ type: 'arrange', at });
  expect(said(open, play('high', 'low'))).toEqual([]);
  const wrong = perform(harbour, open, play('high', 'low', 'low', 'low'));
  expect(wrong.state.puzzles.bells).toEqual({ at: [], tried: 1 });
  expect(said(open, play('low', 'middle', 'high'))).toEqual([
    'Somebody far away answers with the same three.',
  ]);
  expect(after([play('low', 'middle', 'high')], open).puzzles.bells).toEqual({ at: [] });
  expect(after([play('high', 'low', 'low', 'middle')], open).puzzles.bells?.done).toBe(true);
});

test('a register can be asked as often as one likes, and nobody can go past it', () => {
  const open = after([click('register')]);
  const look = (at: string): Action => ({ type: 'try', at });
  expect(said(open, look('The Pilot'))).toEqual(['*Pilot. Signed for one lamp.*']);
  expect(said(open, look('spoon'))).toEqual(['There is no such name in it.']);
  const asked = after([look('pilot'), look('gull')], open);
  expect(asked.puzzle).toBe('register');
  expect(asked.notes).toEqual(['lamp']);
  // What is read in it can have signs in it.
  expect(asked.signs).toEqual({ sea: {} });
  expect(possibleActions(harbour, open).some(({ type }) => type === 'pass')).toBe(false);
  expect(() => perform(harbour, open, { type: 'pass' })).toThrow();
});

test('a quarrel is lost without the right words, and won with them', () => {
  const answer = (text: string) => (state: State) => {
    const option = talkOptions(harbour, state).findIndex((one) => one.text === text);
    if (option < 0) throw new Error(`Not offered: ${text}`);
    return perform(harbour, state, { type: 'choose', option }).state;
  };
  const texts = (state: State) => talkOptions(harbour, state).map(({ text }) => text);
  let state = after([click('odd')]);
  expect(texts(state)).toEqual(['Oh yes?', 'So are you!']);
  // Whoever listens learns something also by losing.
  state = answer('Oh yes?')(state);
  expect(state.notes).toEqual(['net']);
  state = answer('I have seen better holes in a net.')(state);
  expect(state.talk?.node).toBe('mine-0-1-1');
  // What the other one has an answer to teaches that answer.
  state = answer('I have seen better holes in a net.')(state);
  expect(state.notes).toEqual(['net', 'gull']);
  expect(state.talk).toBeNull();
  expect(state.flags.gate).toBe(false);
  state = after([click('odd')], state);
  state = answer('Even the gulls are quieter.')(state);
  state = answer('Go on, then.')(state);
  state = answer('I have seen better holes in a net.')(state);
  expect(state.flags.gate).toBe(true);
  expect(state.talk).toBeNull();
});

test('a duel that can not work is told to whoever writes it', () => {
  const none = { theirs: [], answers: [], weak: [], won: () => {}, lost: () => {} };
  expect(() => duel(none, (n) => n)).toThrow('A duel needs');
  expect(() =>
    duel({ ...none, theirs: [{ line: 'x', right: 'y' }], weak: [{ text: 'z' }], mine: {} }, (n) => n),
  ).toThrow('waits');
});

test('a lie is found with the note that proves it', () => {
  const state: State = { ...newGame(harbour).state, notes: ['mara', 'wet', 'boat'] };
  const open = after([click('mara'), { type: 'choose', option: 1 }], state);
  expect(open.talk?.id).toBe('witness');
  expect(said(open, { type: 'ask', note: 'boat' })).toEqual(['What does that prove?']);
  expect(said(open, { type: 'present', item: 'coin' })).toEqual(['What does that prove?']);
  const second = after([{ type: 'choose', option: 0 }], open);
  expect(second.talk?.node).toBe('says-1');
  // Asking more about it tells something, and the sentence stays.
  const pressed = after([{ type: 'choose', option: 0 }], second);
  expect(pressed.notes).toContain('tide');
  expect(pressed.talk?.node).toBe('says-1');
  const proved = after([{ type: 'ask', note: 'boat' }], second);
  expect(proved.notes).toContain('pilot');
  // Back in the conversation from which it began.
  expect(proved.talk?.id).toBe('mara');
});

test('the story goes back to before a mistake, and what was learned stays', () => {
  const state = after([click('jetty')]);
  expect(state.flags).toMatchObject({ paid: false, falls: 1 });
  expect(state.notes).toEqual(['rope']);
  expect(state.mark).toBeNull();
  // Over several actions, and through a save.
  const def: GameDef<HarbourFlags> = {
    ...harbour,
    actions: {
      mark: { run: (t) => t.mark() },
      wrong: {
        run: (t) => {
          t.drop('coin');
          t.note('wet');
          t.set({ paid: true });
          t.vary('x', ['a', 'b']);
        },
      },
      back: { run: (t) => t.rewind() },
    },
  };
  const act = (name: string): Action => ({ type: 'do', name });
  const wrong = after([act('mark'), act('wrong')], newGame(def).state, def);
  const opened = unsealed(def, sealed(def, wrong)) as State;
  expect(opened).toEqual(wrong);
  const back = after([act('back')], opened, def);
  expect(back.items).toEqual(['coin']);
  expect(back.flags.paid).toBe(false);
  expect(back.notes).toEqual(['wet']);
  expect(back.counts).toEqual({ x: 1 });
  // Once more, as often as it takes.
  expect(after([act('wrong'), act('back')], back, def).items).toEqual(['coin']);
  expect(() => after([act('back')], newGame(def).state, def)).toThrow('nothing to go back to');
});

test('how hard it is belongs to the game that was begun', () => {
  expect(newGame(harbour).state.level).toBe('usual');
  const light = newGame(harbour, 'light').state;
  expect(light.notes).toEqual(['mara', 'odd', 'pilot']);
  expect(unsealed(harbour, sealed(harbour, light))?.level).toBe('light');
  expect(() => newGame(harbour, 'hard')).toThrow('Unknown level: hard');
});

test('a verb can depend on who or what is there', () => {
  const wall = harbour.hotspots.find(({ id }) => id === 'wall');
  const { state } = newGame(harbour);
  expect(verbsFor(harbour, state, wall ?? {})).toEqual([]);
  expect(verbsFor(harbour, { ...state, notes: ['mara'] }, wall ?? {})).toHaveLength(1);
  expect(() => perform(harbour, state, { type: 'verb', verb: 'row', hotspot: 'wall' })).toThrow(
    'Not possible now',
  );
});

test('a save from before there were notes opens, and loses only what the game no longer has', () => {
  const { notes, signs, level, mark, ...old } = newGame(harbour).state;
  const opened = unsealed(harbour, sealed(harbour, old as State));
  expect(opened).toMatchObject({ notes: [], signs: {}, level: 'usual', mark: null });
  const gone = { ...newGame(harbour).state, notes: ['mara', 'spoon'] };
  expect(unsealed(harbour, sealed(harbour, gone))?.notes).toEqual(['mara']);
  expect(unsealed(harbour, sealed(harbour, { ...gone, level: 'hard' }))).toBeUndefined();
});

test('all texts of it reach the tables of other languages', () => {
  const texts = textsOf(harbour, [after([click('boots'), click('mara')])]);
  for (const text of [
    'wet boots',
    'They stand behind the door.',
    '{who} took {what}.',
    'high bell',
    'sea',
    'Light',
    'two long strokes',
    'who took it',
    'mara|rowing boat',
  ])
    expect(texts).toContain(text);
  expect(gapsIn({ '{who} took {what}.': '{who} vei.' }, ['{who} took {what}.'])).toEqual([]);
});

test('what somebody writes in another language finds the same thing', () => {
  const state = newGame(harbour).state;
  const { register } = puzzles;
  if (!register) throw new Error('register');
  const finnish: Record<string, string> = {
    'the pilot|pilot|a pilot': 'luotsi|luotsin',
    'mara|rowing boat': 'Maaru|soutuvene',
  };
  const say = (text: string) => finnish[text] ?? text;
  expect(inSource(register, ' Luotsin ', say, state)).toBe('the pilot');
  expect(inSource(register, 'maaru', say, state)).toBe('mara');
  // The words of the source are understood too.
  const asked = inSource(register, 'pilot', say, state);
  expect(said({ ...state, puzzle: 'register' }, { type: 'try', at: asked })).toEqual([
    '*Pilot. Signed for one lamp.*',
  ]);
  expect(inSource(register, 'spoon', say, state)).toBe('spoon');
});

test('a conclusion can only be drawn from notes that stand in the notebook', () => {
  const { notes = {}, conclusions = [] } = harbour;
  const hidden = { ...harbour, notes: { ...notes, wet: { label: 'wet boots', quiet: true } }, conclusions };
  expect(noteFaults(hidden)).toEqual(['wet is not in the notebook']);
});

test('strange letters leave the names of signs and gaps alone', () => {
  expect(pretend('It says <sea>, and {who} saw it.')).toMatch(/<sea>.*\{who\}/);
  expect(pretend('It says <sea>.')).not.toContain('says');
});

test('whoever makes the game can solve every puzzle from the panel, once it can be solved', () => {
  const known = { ...newGame(harbour).state, notes: Object.keys(harbour.notes ?? {}) };
  known.signs = Object.fromEntries(Object.keys(harbour.signs ?? {}).map((id) => [id, {}]));
  for (const [id, puzzle] of Object.entries(puzzles)) {
    const state = { ...known, puzzle: id };
    const at = solutionOf(puzzle, state);
    if (id === 'register') {
      expect(at).toBeUndefined();
      continue;
    }
    if (at === undefined) throw new Error(id);
    const { state: then } = perform(harbour, state, { type: isTried(puzzle) ? 'try' : 'arrange', at });
    expect(then.puzzles[id]?.done, id).toBe(true);
  }
});
