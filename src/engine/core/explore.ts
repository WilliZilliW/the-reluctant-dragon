import { wordsOf } from './phrase';
import { newGame, perform, possibleActions, rewardsIn, wrongFillings } from './rules';
import type { Action, Effect, Flags, GameDef, GameState, Line } from './types';

/** One thing that can be done in a state, and where it leads: a place in the list of visited states. */
export interface Way {
  to: number;
  action: Action;
}

export interface Exploration<F extends Flags> {
  states: number;
  actions: number;
  /** States from which the goal can no longer be reached. Must be empty. */
  deadEnds: GameState<F>[];
  /** Actions that gave the player no answer at all. Must be empty. */
  silent: { state: GameState<F>; action: Action }[];
  /** The shortest way to the goal. */
  shortest: Action[] | undefined;
  /** Every line of text that was spoken. */
  spoken: Set<string>;
  /** Those of them that tell what happens, and stand apart from the replies. */
  events: Set<string>;
  /** Every cue that was played. */
  cues: Set<string>;
  /** Every sound that stands beside a line. */
  sounds: Set<string>;
  /** What was spoken and by whom, as it is written in the game, for the tables of other languages. See `core/texts.ts`. */
  texts: Set<string>;
  /** Everything that was read, and every reward that was earned. What is missing here can never be seen. */
  papers: Set<string>;
  rewards: Set<string>;
  visited: GameState<F>[];
  /**
   * Where one gets from each of the visited states. If several things lead from one to the same other one, only the first
   * of them is there.
   */
  ways: () => Way[][];
}

export interface ExploreOptions<F extends Flags> {
  limit?: number;
  /**
   * Where to begin, instead of a new game at every level. A long game can so be explored one chapter at a time, and a
   * game with `levels` one level at a time.
   */
  from?: GameState<F>[];
  /** States in which nothing more is tried. They are still among the visited ones. */
  until?: (state: Readonly<GameState<F>>) => boolean;
  /**
   * Flags and notes that nothing depends on. States that differ only in them count as one, which keeps a game in which
   * much can be found out in any order small enough to be tried. If something does depend on one, it is not found.
   */
  aside?: string[];
  /** What is not tried, such as `({ type }) => type === 'pass'` for a way on which every puzzle is solved. */
  leave?: (action: Action) => boolean;
  /** Is told of everything that is tried, and what came of it. `others` is what varied replies say another time. */
  each?: (
    before: GameState<F>,
    action: Action,
    effects: Effect<F>[],
    after: GameState<F>,
    others: Line[],
  ) => void;
}

interface Visit<F extends Flags> {
  state: GameState<F>;
  /** Some things happen only when the same is done `times` times. */
  from?: { key: string; action: Action; times: number };
  /** The states it leads to, and by what. */
  next: Map<string, Action>;
}

/**
 * Tries every action in every order. Varied replies and hints do not count as different states,
 * so rules must never depend on them.
 */
export function explore<F extends Flags>(
  def: GameDef<F>,
  goal: (state: Readonly<GameState<F>>) => boolean = def.over ?? noEnd,
  { limit = 200_000, from, until, aside = [], leave, each }: ExploreOptions<F> = {},
): Exploration<F> {
  const levels = Object.keys(def.levels ?? {});
  const starts = from
    ? from.map((state) => ({ state, effects: [] }))
    : levels.length > 0
      ? levels.map((level) => newGame(def, level))
      : [newGame(def)];
  const visits = new Map<string, Visit<F>>();
  const ignored = new Set(aside);
  const queue: string[] = [];
  const spoken = new Set<string>();
  const events = new Set<string>();
  const cues = new Set<string>();
  const sounds = new Set<string>();
  const texts = new Set<string>();
  const papers = new Set<string>();
  const rewards = new Set<string>();
  const silent: Exploration<F>['silent'] = [];
  let actions = 0;

  const say = ({ apart, text, speaker, sound }: Line) => {
    (apart ? events : spoken).add(wordsOf(text));
    texts.add(text);
    if (speaker !== undefined) texts.add(speaker);
    if (sound !== undefined) sounds.add(sound);
  };
  const note = ({ effects, others = [] }: { effects: Effect<F>[]; others?: Line[] }) => {
    for (const line of others) say(line);
    for (const e of effects) {
      if (e.type === 'say') say(e.line);
      if (e.type === 'read') papers.add(e.paper);
      if (e.type === 'cue') cues.add(e.name);
    }
  };
  const add = (state: GameState<F>, from?: Visit<F>['from']) => {
    for (const id of rewardsIn(def, state)) rewards.add(id);
    const key = keyOf(state, ignored);
    if (!visits.has(key)) {
      if (visits.size >= limit)
        throw new Error(
          `More than ${limit} states. ${multipliers(
            [...visits.values()].map((visit) => visit.state),
            aside,
          )}`,
        );
      visits.set(key, { state, from, next: new Map() });
      queue.push(key);
    }
    return key;
  };

  for (const start of starts) {
    note(start);
    add(start.state);
  }
  /** Wrong words in gaps that have been tried. They are only heard, and lead nowhere. */
  const misfits = new Set<string>();
  for (let i = 0; i < queue.length; i++) {
    const key = queue[i] as string;
    const visit = visits.get(key) as Visit<F>;
    if (until?.(visit.state)) continue;
    for (const action of possibleActions(def, visit.state)) {
      if (leave?.(action)) continue;
      let { state } = visit;
      let at = key;
      for (let times = 1; times <= AGAIN; times++) {
        actions++;
        const before = state;
        const result = perform(def, before, action);
        note(result);
        each?.(before, action, result.effects, result.state, result.others ?? []);
        const to = add(result.state, { key, action, times });
        if (to === at && isSilent(before, result)) silent.push({ state: before, action });
        at = to;
        if (!visit.next.has(to)) visit.next.set(to, action);
        state = result.state;
        // The reply can depend on how often a puzzle has been tried in vain. That makes no other state, so it is heard here.
        if (!before.puzzle || triesOf(state, before.puzzle) <= triesOf(before, before.puzzle)) break;
        if (state.puzzle !== before.puzzle) break;
      }
    }
    for (const action of wrongFillings(def, visit.state)) {
      const filling = `${visit.state.puzzle} ${JSON.stringify(action)}`;
      if (misfits.has(filling)) continue;
      misfits.add(filling);
      const result = perform(def, visit.state, action);
      note(result);
      each?.(visit.state, action, result.effects, result.state, result.others ?? []);
    }
  }

  const good = new Set<string>();
  const before = new Map<string, string[]>();
  for (const [key, visit] of visits) {
    for (const next of visit.next.keys()) {
      const known = before.get(next);
      if (known) known.push(key);
      else before.set(next, [key]);
    }
    if (goal(visit.state)) good.add(key);
  }
  const spread = [...good];
  while (spread.length > 0) {
    for (const key of before.get(spread.pop() as string) ?? []) {
      if (!good.has(key)) {
        good.add(key);
        spread.push(key);
      }
    }
  }

  const goalKey = queue.find((key) => goal((visits.get(key) as Visit<F>).state));
  return {
    states: visits.size,
    actions,
    deadEnds: [...visits].filter(([key]) => !good.has(key)).map(([, v]) => v.state),
    silent,
    shortest: goalKey === undefined ? undefined : pathTo(visits, goalKey),
    spoken: new Set([...spoken, ...events]),
    events,
    cues,
    sounds,
    texts,
    papers,
    rewards,
    visited: [...visits.values()].map((v) => v.state),
    ways: () => {
      const at = new Map([...visits.keys()].map((key, i) => [key, i]));
      return [...visits.values()].map(({ next }) =>
        [...next].map(([key, action]) => ({ to: at.get(key) as number, action })),
      );
    },
  };
}

/** How often the same wrong try is made. The way past a puzzle is offered long before. */
const AGAIN = 6;
const triesOf = <F extends Flags>({ puzzles }: GameState<F>, id: string): number => puzzles[id]?.tried ?? 0;

/** Nothing is said, heard or read, and all is as it was. */
function isSilent<F extends Flags>(
  before: GameState<F>,
  { state, effects }: { state: GameState<F>; effects: Effect<F>[] },
): boolean {
  if (effects.length === 0) return true;
  if (effects.some(({ type }) => type !== 'show')) return false;
  const seen = ({ counts, hints, ...rest }: GameState<F>) => JSON.stringify(rest);
  return seen(before) === seen(state);
}

/** How many states are looked at to find out why there are so many. */
const SAMPLE = 20_000;

/**
 * What makes the most states, for whoever has too many of them. Something that is still carried or known long after it was
 * needed has everything that follows tried once with it and once without.
 */
function multipliers<F extends Flags>(all: GameState<F>[], aside: string[]): string {
  // Those that were found last: what is left over from earlier is in them.
  const states = all.slice(-SAMPLE);
  const count = (keys: string[]) => new Set(keys).size;
  const whole = count(states.map((state) => keyOf(state, new Set(aside))));
  const without = (change: (state: GameState<F>) => GameState<F>, ignored: string[] = []) =>
    whole / count(states.map((state) => keyOf(change(state), new Set([...aside, ...ignored]))));
  const names = (of: (state: GameState<F>) => string[]) => [...new Set(states.flatMap(of))];
  const found = [
    ...Object.keys(states[0]?.flags ?? {})
      .filter((flag) => !aside.includes(flag))
      .map((flag) => [`the flag ${flag}`, without((state) => state, [flag])] as const),
    ...names(({ notes }) => notes)
      .filter((id) => !aside.includes(id))
      .map((id) => [`the note ${id}`, without((state) => state, [id])] as const),
    ...names(({ had, items }) => [...had, ...items]).map((id) => {
      const leave = (list: string[]) => list.filter((one) => one !== id);
      return [
        `carrying ${id}, now or before`,
        without((state) => ({ ...state, items: leave(state.items), had: leave(state.had) })),
      ] as const;
    }),
  ]
    .filter(([, times]) => times > 1.2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([what, times]) => `${what} (${times.toFixed(1)} times as many)`);
  return found.length > 0
    ? `What makes the most of them: ${found.join(', ')}. What nobody needs any more can be taken away at the end of its chapter, and what nothing depends on can go into \`aside\``
    : 'No single thing makes the most of them. Explore one chapter at a time, with `from` and `until`';
}

/** Everything counts as a dead end if nobody has told where the story ends, so it has to be told. */
const noEnd = (): never => {
  throw new Error('Nobody knows where the story ends: give a goal, or `over` in the game');
};

function pathTo<F extends Flags>(visits: Map<string, Visit<F>>, key: string): Action[] {
  const path: Action[] = [];
  for (let visit = visits.get(key); visit?.from; visit = visits.get(visit.from.key)) {
    const { action, times } = visit.from;
    path.unshift(...Array<Action>(times).fill(action));
  }
  return path;
}

/** The same whatever order it was put together in. */
const sorted = (value: unknown): string =>
  JSON.stringify(value, (_, inside) =>
    Array.isArray(inside)
      ? [...inside].sort()
      : inside !== null && typeof inside === 'object'
        ? Object.fromEntries(Object.entries(inside).sort(([a], [b]) => (a < b ? -1 : 1)))
        : inside,
  );

const NONE: string[] = [];
const idsOf = (all: object): string[] => {
  for (const _ in all) return Object.keys(all).sort();
  return NONE;
};

/** All that makes a difference in a state, in one line. What is in the same line is the same state. */
export function keyOf<F extends Flags>(
  state: Readonly<GameState<F>>,
  aside: ReadonlySet<string> = new Set(),
): string {
  const { view, variant, items, amounts, had, boxes, box, talk, flags } = state;
  // Turns copy the flags in one piece, so they are always in the same order.
  const parts: unknown[] = [view, variant, items.length > 1 ? [...items].sort() : items[0]];
  // Millions of states are asked for their key, and most of them have hardly anything of all this.
  for (const item of idsOf(amounts)) parts.push(item, amounts[item]);
  const lost = had.length > 0 ? had.filter((item) => !items.includes(item)) : NONE;
  parts.push('had', ...(lost.length > 1 ? lost.sort() : lost), 'box', box);
  for (const id in boxes) {
    parts.push('in');
    for (const item of idsOf(boxes[id] ?? {})) parts.push(item, boxes[id]?.[item]);
  }
  if (state.seen.length > 0) parts.push('seen', ...[...state.seen].sort());
  if (state.hero !== null) parts.push('hero', state.hero, sorted(state.others));
  parts.push(talk?.id, talk?.node);
  if (talk?.given || talk?.back) parts.push(sorted(talk.given), sorted(talk.back));
  // How a puzzle stands in the middle of it makes no difference to anything else.
  const done = idsOf(state.puzzles).filter((id) => state.puzzles[id]?.done);
  if (state.puzzle !== null || done.length > 0) parts.push('puzzle', state.puzzle, ...done);
  if (state.given.length > 0) parts.push('given', ...[...state.given].sort());
  if (state.notes.length > 0) {
    const notes = state.notes.filter((id) => !aside.has(id));
    if (notes.length > 0) parts.push('notes', ...notes.sort());
  }
  if (state.level !== null) parts.push('level', state.level);
  if (state.mark) parts.push('mark', sorted(state.mark));
  const signs = idsOf(state.signs);
  if (signs.length > 0) parts.push('signs', ...signs.map((id) => id + (state.signs[id]?.known ? '!' : '')));
  for (const name in flags) if (!aside.has(name)) parts.push(flags[name]);
  return parts.join('|');
}
