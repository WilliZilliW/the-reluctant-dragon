import type { DialDef, Flags, GameState, Handler, Plain, PuzzleDef, Text } from './types';

/** Where every piece lies: the place, or nowhere yet, and how many steps it has been turned. */
export type Lying = Record<string, { in?: string; turn?: number }>;
/** The word in every gap that has been filled. */
export type Filled = Record<string, string>;
type Gaps<F extends Flags> = Extract<PuzzleDef<F>, { gaps: unknown }>;
type Keys<F extends Flags> = Extract<PuzzleDef<F>, { keys: unknown }>;

type State<F extends Flags> = Readonly<GameState<F>>;

const now = <F extends Flags>(text: Text<F>, state: State<F>): string =>
  typeof text === 'function' ? text(state) : text;

/** What can be written in more than one way is given with a line between them: `lamp|lantern`. */
const ways = (words: string): string[] => words.split('|').map((one) => one.trim());

/** The letters and the numbers of a word, without accents, capitals and whatever stands between them. */
const bare = (word: string): string =>
  word
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');

/** Whether one letter is wrong, missing, too many, or two of them have changed places. */
function slip(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [restA, restB] = [a.slice(i), b.slice(i)];
  if (restA.length > restB.length) return restA.slice(1) === restB;
  if (restA.length < restB.length) return restB.slice(1) === restA;
  if (restA.slice(1) === restB.slice(1)) return true;
  return restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2);
}

/**
 * Whether somebody has written what was meant. Capitals, accents, spaces and an article do not matter, and in a word of
 * five letters or more one mistake does not either, unless it has to be `exact`. In numbers every one of them counts.
 */
export function sameWord(written: string, words: string, exact = false): boolean {
  const plain = bare(written);
  if (plain === '') return false;
  const without = bare(written.trim().replace(/^(the|an?|der|die|das|le|la|les|el|los|las|il)\s+/i, ''));
  return ways(words).some((word) => {
    const right = bare(word);
    if (plain === right || without === right) return true;
    if (exact) return false;
    return right.length >= 5 && !/\p{N}/u.test(right) && (slip(plain, right) || slip(without, right));
  });
}

/**
 * Which of all these words somebody has written. One that is there as it was written comes before one that it only looks
 * like, or the second of two names that differ in one letter could never be found.
 */
export const meantOf = (
  written: string,
  all: readonly string[],
  say = (text: string) => text,
): string | undefined =>
  all.find((words) => sameWord(written, say(words), true)) ??
  all.find((words) => sameWord(written, say(words)));

/** Every word that leads somewhere, with the answer first. */
const wordsOf = <F extends Flags>(puzzle: PuzzleDef<F>, state: State<F>): string[] => [
  ...('word' in puzzle ? [now(puzzle.word, state)] : []),
  ...Object.keys(('finds' in puzzle ? puzzle.finds : puzzle.others) ?? {}),
];

/**
 * What the player has written, in the words in which the game was written. `say` gives a text in the language of the
 * player. What is written in the language of the game is understood as well.
 */
export function inSource<F extends Flags>(
  puzzle: PuzzleDef<F>,
  written: string,
  say: (text: string) => string,
  state: State<F>,
): string {
  const meant = meantOf(written, wordsOf(puzzle, state), say);
  return meant === undefined ? written : (ways(meant)[0] as string);
}

/** Turns one dial, and with it those that are joined to it. */
export function turnDial<F extends Flags>(
  dials: DialDef<F>[],
  at: readonly number[],
  dial: number,
  step: number,
): number[] {
  const next = [...at];
  const turn = (which: number, by: number) => {
    const faces = dials[which]?.faces.length ?? 1;
    next[which] = ((((next[which] ?? 0) + by) % faces) + faces) % faces;
  };
  turn(dial, step);
  for (const [other, by] of Object.entries(dials[dial]?.turns ?? {})) turn(Number(other), by * step);
  return next;
}

/** How a puzzle stands before anybody has touched it. */
export function beginOf<F extends Flags>(puzzle: PuzzleDef<F>): Plain {
  if ('dials' in puzzle) return puzzle.dials.map(({ begin = 0 }) => begin);
  if ('pieces' in puzzle)
    return Object.fromEntries(
      Object.entries(puzzle.pieces).map(([id, { begin }]) => [
        id,
        { ...(begin?.in === undefined ? {} : { in: begin.in }), turn: begin?.turn ?? 0 },
      ]),
    );
  if ('word' in puzzle || 'finds' in puzzle) return '';
  if ('keys' in puzzle) return [];
  if ('gaps' in puzzle) return {};
  return 'timing' in puzzle ? 0 : puzzle.own.begin;
}

/** Whether a puzzle can stand like this. One in a save may have been of another kind in an earlier version. */
export function canStand<F extends Flags>(puzzle: PuzzleDef<F>, at: unknown): boolean {
  const isRecord = typeof at === 'object' && at !== null && !Array.isArray(at);
  if ('dials' in puzzle)
    return (
      Array.isArray(at) &&
      at.length === puzzle.dials.length &&
      puzzle.dials.every(({ faces }, i) => faces[at[i]] !== undefined)
    );
  if ('keys' in puzzle)
    return Array.isArray(at) && at.every((key) => typeof key === 'string' && puzzle.keys[key]);
  if ('word' in puzzle || 'finds' in puzzle) return typeof at === 'string';
  if ('timing' in puzzle) return typeof at === 'number';
  if ('gaps' in puzzle)
    return isRecord && Object.values(at as object).every((word) => typeof word === 'string');
  if ('pieces' in puzzle)
    return isRecord && Object.values(at as object).every((one) => typeof one === 'object' && one !== null);
  return typeof at === typeof puzzle.own.begin && Array.isArray(at) === Array.isArray(puzzle.own.begin);
}

/** The pieces that there are now. Some of them may still have to be found. */
export const piecesOf = <F extends Flags>(puzzle: PuzzleDef<F>, state: State<F>): string[] =>
  'pieces' in puzzle
    ? Object.entries(puzzle.pieces)
        .filter(([, { when }]) => when === undefined || when(state))
        .map(([id]) => id)
    : [];

const answersOf = <F extends Flags>(puzzle: PuzzleDef<F>, state: State<F>): number[] =>
  'dials' in puzzle ? (typeof puzzle.answer === 'function' ? puzzle.answer(state) : puzzle.answer) : [];

/** The words that can fill gaps now: what the player has found out, or the signs that have been seen. */
export function wordsFor<F extends Flags>(puzzle: PuzzleDef<F>, notes: Notes<F>, state: State<F>): string[] {
  if (!('gaps' in puzzle)) return [];
  if (puzzle.signs) return Object.keys(state.signs);
  const kinds = Object.values(puzzle.gaps).map((gap) => gap.kinds);
  return state.notes.filter((id) =>
    kinds.some((some) => some === undefined || some.includes(notes?.[id]?.kind ?? '')),
  );
}

type Notes<F extends Flags> = Record<string, { kind?: string; label: Text<F> }> | undefined;

/** Which gaps have the right word in them. Where several ask for the same words, each word counts once. */
export function rightGaps<F extends Flags>(puzzle: Gaps<F>, at: Filled): string[] {
  const used = new Set<string>();
  return Object.entries(puzzle.answer)
    .filter(([gap, words]) => {
      const word = at[gap];
      const all = [words].flat();
      if (word === undefined || !all.includes(word)) return false;
      const list = (one: string | string[]) => [one].flat().sort().join();
      const alike = Object.values(puzzle.answer).filter((others) => list(others) === list(words));
      if (alike.length > all.length || all.length === 1) return true;
      const key = `${list(words)}/${word}`;
      if (used.has(key)) return false;
      used.add(key);
      return true;
    })
    .map(([gap]) => gap);
}

/** How the gaps stand: whether all are filled, and how many are wrong or empty. */
export function gapsNow<F extends Flags>(puzzle: Gaps<F>, at: Filled): { full: boolean; wrong: number } {
  const all = Object.keys(puzzle.answer);
  return {
    full: all.every((gap) => at[gap] !== undefined),
    wrong: all.length - rightGaps(puzzle, at).length,
  };
}

/** Puts a word into a gap, or takes it out. A gap that is known to be right stays as it is. */
export function fillGap(
  at: Filled,
  gap: string,
  word: string | undefined,
  locked: readonly string[],
): Filled {
  if (locked.includes(gap)) return at;
  const { [gap]: _, ...others } = at;
  return word === undefined ? others : { ...others, [gap]: word };
}

/** The gaps that are known to be right after this. So many more have to be right at the same time. */
export function lockedNow<F extends Flags>(puzzle: Gaps<F>, at: Filled, locked: readonly string[]): string[] {
  const right = rightGaps(puzzle, at);
  const more = right.filter((gap) => !locked.includes(gap));
  const enough = puzzle.locks !== undefined && more.length >= puzzle.locks;
  return enough || right.length === Object.keys(puzzle.answer).length ? [...locked, ...more] : [...locked];
}

const tuneOf = <F extends Flags>(puzzle: Keys<F>, state: State<F>): string[] | undefined =>
  typeof puzzle.answer === 'function' ? puzzle.answer(state) : puzzle.answer;

/** How long a tune can get before it is over. */
export const longest = <F extends Flags>(puzzle: Keys<F>, state: State<F>): number =>
  Math.max(
    0,
    ...[tuneOf(puzzle, state) ?? [], ...Object.keys(puzzle.others ?? {}).map((one) => one.split(' '))].map(
      ({ length }) => length,
    ),
  );

/** What the player has found that does not solve it: another word, number or tune. */
export function otherOf<F extends Flags>(puzzle: PuzzleDef<F>, at: Plain): Handler<F> | undefined {
  const { others = {} } = puzzle;
  if (typeof at === 'string') {
    const all = 'finds' in puzzle ? puzzle.finds : others;
    return all[meantOf(at, Object.keys(all)) ?? ''];
  }
  return Array.isArray(at) ? others[at.join(' ')] : undefined;
}

/** All that leads somewhere besides the answer, as it stands then. For whoever tries everything. */
export function othersOf<F extends Flags>(puzzle: PuzzleDef<F>): Plain[] {
  const all = Object.keys('finds' in puzzle ? puzzle.finds : (puzzle.others ?? {}));
  if ('keys' in puzzle) return all.map((tune) => tune.split(' '));
  if ('dials' in puzzle) return all.map((faces) => faces.split(' ').map(Number));
  return all.map((words) => ways(words)[0] as string);
}

/** Whether it can be solved at all. Some are only there to look things up. */
export const isSolvable = <F extends Flags>(puzzle: PuzzleDef<F>): boolean =>
  !('finds' in puzzle) && !('keys' in puzzle && puzzle.answer === undefined);

/** Whether a piece lies where it belongs, and the right way up. */
export function liesRight<F extends Flags>(puzzle: PuzzleDef<F>, at: Plain, id: string): boolean {
  if (!('pieces' in puzzle)) return false;
  const lying = (at as Lying)[id];
  const { turns = 1 } = puzzle.pieces[id] ?? {};
  if (lying?.in === undefined || (lying.turn ?? 0) % turns !== 0) return false;
  return [puzzle.answer[id] ?? []].flat().includes(lying.in);
}

/** Whether a puzzle stands as it should. */
export function isRight<F extends Flags>(puzzle: PuzzleDef<F>, at: Plain, state: State<F>): boolean {
  if ('dials' in puzzle) return answersOf(puzzle, state).every((face, i) => (at as number[])[i] === face);
  if ('word' in puzzle)
    return typeof at === 'string' && meantOf(at, wordsOf(puzzle, state)) === now(puzzle.word, state);
  if ('timing' in puzzle) return Number(at) >= (puzzle.timing.times ?? 1);
  if ('own' in puzzle) return puzzle.own.right(at, state);
  if ('finds' in puzzle) return false;
  if ('keys' in puzzle) return tuneOf(puzzle, state)?.join(' ') === (at as string[]).join(' ');
  if ('gaps' in puzzle) return gapsNow(puzzle, at as Filled).wrong === 0;
  const there = piecesOf(puzzle, state);
  return Object.keys(puzzle.answer).every((id) => there.includes(id) && liesRight(puzzle, at, id));
}

/** How a puzzle stands when it is solved. Undefined if it can not be solved yet, because a piece is missing. */
export function solutionOf<F extends Flags>(puzzle: PuzzleDef<F>, state: State<F>): Plain | undefined {
  if ('dials' in puzzle) return answersOf(puzzle, state);
  if ('word' in puzzle) return ways(now(puzzle.word, state))[0];
  if ('timing' in puzzle) return puzzle.timing.times ?? 1;
  if ('own' in puzzle) return puzzle.own.answer;
  if ('finds' in puzzle) return undefined;
  if ('keys' in puzzle) return tuneOf(puzzle, state);
  if ('gaps' in puzzle) return filled(puzzle, state);
  const there = piecesOf(puzzle, state);
  const wanted = Object.keys(puzzle.answer);
  if (!wanted.every((id) => there.includes(id))) return undefined;
  /** Finds room for the rest of them, one after another. */
  const lay = (at: number, taken: string[]): Lying | undefined => {
    const id = wanted.filter((one) => !puzzle.pieces[one]?.stays)[at];
    if (id === undefined) return {};
    for (const place of [puzzle.answer[id] ?? []].flat()) {
      if (taken.includes(place)) continue;
      const rest = lay(at + 1, puzzle.places[place]?.many ? taken : [...taken, place]);
      if (rest) return { ...rest, [id]: { in: place, turn: 0 } };
    }
    return undefined;
  };
  // What can not be taken lies where it began, in the way of others or not. It can still be turned.
  const fixed = Object.fromEntries(
    Object.entries(beginOf(puzzle) as Lying)
      .filter(([id]) => puzzle.pieces[id]?.stays && there.includes(id))
      .map(([id, lying]) => [id, wanted.includes(id) ? { ...lying, turn: 0 } : lying]),
  );
  if (wanted.some((id) => fixed[id] && !liesRight(puzzle, fixed, id))) return undefined;
  const taken = Object.values(fixed).flatMap(({ in: place }) =>
    place === undefined || puzzle.places[place]?.many ? [] : [place],
  );
  const lying = lay(0, taken);
  if (lying === undefined) return undefined;
  for (const id of there) lying[id] ??= {};
  return { ...lying, ...fixed };
}

/** All gaps with a right word in them. Undefined if one of the words has not been found yet. */
function filled<F extends Flags>(puzzle: Gaps<F>, state: State<F>): Filled | undefined {
  const known = puzzle.signs ? Object.keys(state.signs) : state.notes;
  let at: Filled = {};
  for (const [gap, words] of Object.entries(puzzle.answer)) {
    const word = [words]
      .flat()
      .find((one) => known.includes(one) && rightGaps(puzzle, { ...at, [gap]: one }).includes(gap));
    if (word === undefined) return undefined;
    at = { ...at, [gap]: word };
  }
  return at;
}

/** Whether the player says when it is ready. Otherwise a puzzle opens as soon as it stands right. */
export const isTried = <F extends Flags>(puzzle: PuzzleDef<F>): boolean =>
  'word' in puzzle || 'finds' in puzzle || 'timing' in puzzle || puzzle.tries !== undefined;

/**
 * Lays a piece in a place. What was there before goes where this one came from, and what is `fixed` there lets nobody in.
 * A place that is `spare` takes any number of pieces.
 */
export function layPiece(
  at: Lying,
  id: string,
  place: string | undefined,
  spare: readonly string[],
  fixed: readonly string[] = [],
): Lying {
  const from = at[id]?.in;
  const full = place !== undefined && !spare.includes(place);
  if (full && fixed.some((other) => other !== id && at[other]?.in === place)) return at;
  const next = { ...at };
  // A place that takes any number of pieces is not in the way of anybody.
  if (place !== undefined && !spare.includes(place))
    for (const [other, { in: there, turn }] of Object.entries(at))
      if (other !== id && there === place)
        next[other] = { ...(from === undefined ? {} : { in: from }), turn };
  next[id] = { ...(place === undefined ? {} : { in: place }), turn: at[id]?.turn ?? 0 };
  return next;
}

/** For tests: puzzles that can not be solved, or that are solved before they begin. Must be empty. */
export function puzzleFaults<F extends Flags>(
  puzzles: Record<string, PuzzleDef<F>>,
  states: Iterable<State<F>>,
): string[] {
  const faults = new Set<string>();
  for (const state of states)
    for (const [id, puzzle] of Object.entries(puzzles)) {
      if (isRight(puzzle, beginOf(puzzle), state)) faults.add(`${id} is solved from the beginning`);
      if (isSolvable(puzzle) && !puzzle.solved) faults.add(`${id}: nothing happens when it is solved`);
      if (isTried(puzzle) && !puzzle.wrong) faults.add(`${id}: nothing is said when it is wrong`);
      if ('keys' in puzzle) for (const fault of tuneFaults(puzzle, state)) faults.add(`${id}: ${fault}`);
      if ('gaps' in puzzle) for (const fault of gapFaults(puzzle, state)) faults.add(`${id}: ${fault}`);
      for (const fault of otherFaults(puzzle, state)) faults.add(`${id}: ${fault}`);
      if ('timing' in puzzle && !(puzzle.timing.from < puzzle.timing.to))
        faults.add(`${id}: there is no moment between ${puzzle.timing.from} and ${puzzle.timing.to}`);
      const answer = solutionOf(puzzle, state);
      const { places } = 'pieces' in puzzle ? puzzle : {};
      if (answer === undefined && places) {
        const all = 'pieces' in puzzle ? Object.keys(puzzle.answer) : [];
        if (all.every((one) => piecesOf(puzzle, state).includes(one)))
          faults.add(`${id}: the pieces have no room where they belong`);
      }
      if (answer !== undefined && !isRight(puzzle, answer, state))
        faults.add(`${id}: its answer is not right`);
      if ('dials' in puzzle) {
        const right = answersOf(puzzle, state);
        if (right.length !== puzzle.dials.length || right.some((face, i) => !puzzle.dials[i]?.faces[face]))
          faults.add(`${id}: the answer has faces that the dials have not`);
        else if (!canTurnTo(puzzle.dials, beginOf(puzzle) as number[], right))
          faults.add(`${id}: the dials can not be turned to the answer`);
      }
      if ('pieces' in puzzle) {
        for (const [one, places] of Object.entries(puzzle.answer)) {
          if (!puzzle.pieces[one]) faults.add(`${id}: there is no piece ${one}`);
          for (const place of [places].flat())
            if (!puzzle.places[place]) faults.add(`${id}: there is no place ${place}`);
        }
        for (const [one, { begin, stays }] of Object.entries(puzzle.pieces)) {
          if (stays && puzzle.answer[one] && ![puzzle.answer[one]].flat().includes(begin?.in ?? ''))
            faults.add(`${id}: ${one} can not be taken from where it is, and that is not where it belongs`);
          if (begin?.in !== undefined && !puzzle.places[begin.in])
            faults.add(`${id}: ${one} begins in a place that is not there`);
        }
      }
    }
  return [...faults];
}

/** What leads somewhere besides the answer, and never can. */
function otherFaults<F extends Flags>(puzzle: PuzzleDef<F>, state: State<F>): string[] {
  const all = Object.keys(('finds' in puzzle ? puzzle.finds : puzzle.others) ?? {});
  if (all.length === 0) return [];
  if ('pieces' in puzzle || 'timing' in puzzle) return ['`others` are for words, numbers and tunes only'];
  if ('dials' in puzzle) {
    const right = answersOf(puzzle, state).join(' ');
    return all.flatMap((faces) => {
      const at = faces.split(' ').map(Number);
      const there = at.length === puzzle.dials.length && at.every((face, i) => puzzle.dials[i]?.faces[face]);
      if (!there) return [`the dials can not show ${faces}`];
      return faces === right ? [`${faces} is the answer, and never one of the \`others\``] : [];
    });
  }
  if (!('word' in puzzle || 'finds' in puzzle)) return [];
  const words = wordsOf(puzzle, state);
  return words.flatMap((one, i) =>
    words.slice(0, i).some((before) => ways(one).every((way) => sameWord(way, before, true)))
      ? [`${one} is there twice, and only the first one is ever found`]
      : [],
  );
}

/** A tune that begins like a shorter one can never be played to its end. */
function tuneFaults<F extends Flags>(puzzle: Keys<F>, state: State<F>): string[] {
  const own = tuneOf(puzzle, state);
  const all = [...(own ? [own.join(' ')] : []), ...Object.keys(puzzle.others ?? {})];
  return [
    ...(all.length === 0 ? ['nothing can be played on it'] : []),
    ...all.flatMap((tune) =>
      tune.split(' ').flatMap((key) => (puzzle.keys[key] ? [] : [`there is no key ${key}`])),
    ),
    ...all.flatMap((tune, i) =>
      all.flatMap((other, j) =>
        i !== j && `${other} `.startsWith(`${tune} `) ? [`${other} begins like ${tune}`] : [],
      ),
    ),
  ];
}

function gapFaults<F extends Flags>(puzzle: Gaps<F>, state: State<F>): string[] {
  const { gaps, answer, story } = puzzle;
  const names = story?.flatMap((text) =>
    [...now(text, state).matchAll(GAP)].map(([, name]) => name as string),
  );
  const pictured = Object.keys(gaps).filter((gap) => gaps[gap]?.picture !== undefined);
  return [
    ...(puzzle.others ? ['a story with gaps can not have `others`'] : []),
    ...Object.keys(answer).flatMap((gap) => (gaps[gap] ? [] : [`there is no gap ${gap}`])),
    ...Object.keys(gaps).flatMap((gap) => [
      ...(answer[gap] === undefined ? [`nothing belongs into ${gap}`] : []),
      ...(names?.includes(gap) || pictured.includes(gap) ? [] : [`${gap} is nowhere to be seen`]),
    ]),
    ...(names ?? []).flatMap((name) => (gaps[name] ? [] : [`there is no gap ${name}`])),
  ];
}

/** A gap in the text of a story. */
export const GAP = /\{(\w+)\}/g;
/** The same in a translation, which can ask for a form of the word: `{lies:in}`. */
export const FORMED_GAP = /\{(\w+)(?::(\w+))?\}/g;

/** Dials that turn others do not reach everything. Tries all ways of turning, up to a number that a game can have. */
function canTurnTo<F extends Flags>(dials: DialDef<F>[], from: number[], to: number[]): boolean {
  if (dials.every(({ turns }) => turns === undefined)) return true;
  const seen = new Set([from.join()]);
  const queue = [from];
  for (const at of queue) {
    if (at.join() === to.join()) return true;
    if (seen.size > 200_000) return true;
    for (const dial of dials.keys()) {
      const next = turnDial(dials, at, dial, 1);
      if (seen.has(next.join())) continue;
      seen.add(next.join());
      queue.push(next);
    }
  }
  return false;
}
