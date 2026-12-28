import { type Chart, chartOf } from './chart';
import { type Exploration, type ExploreOptions, explore, keyOf } from './explore';
import { hintEntries } from './hints';
import { type Heard, type Length, lengthOf } from './length';
import { conclusionOf, inNotebook, topicOf } from './notes';
import { wordsOf } from './phrase';
import { clocksFor, hotspotsFor, newGame, regionsFor } from './rules';
import type { Action, Conclusion, Flags, GameDef, GameState } from './types';

/**
 * Reads a whole game and tells what a person would have to play for days to notice. What is certainly wrong is among the
 * `faults`. Everything else is a number or a list to look at: only a person can tell whether it is good.
 */
export interface Review {
  /** The usual level, or each of them. */
  charts: Record<string, Chart>;
  states: number;
  /** The fewest things that have to be done to come to the end. */
  shortest: number;
  faults: string[];
  /** What was tried, by kinds, and how much of it ended in a reply that many other things get as well. */
  tries: Record<string, { all: number; shared: number }>;
  /**
   * The places and things where most tries end in a shared reply, and how many of all of them. That is lazy in one place
   * and meant in another, such as the many parts of one beast, so only a person can tell.
   */
  sharedAt: [where: string, shared: number, all: number][];
  /** The replies that were heard most, and for how many different things. */
  commonest: [string, number][];
  /** Longer than a line should be. */
  long: string[];
  /** Phrases that are banned, or written in two ways. */
  wording: string[];
  /** Beside the way to the end. Not wrong, but each should be there for a reason. */
  beside: string[];
  /** How many words the player can meet. */
  words: number;
  /** What is heard on the shortest way, and by somebody who also looks at everything. Not there if there is no way. */
  length?: Length;
}

export interface ReviewOptions<F extends Flags> extends Omit<ExploreOptions<F>, 'from' | 'each'> {
  /** Begins here instead of a new game. */
  from?: GameState<F>;
  /** Letters in a reply before it is too long, and in a line that tells what happens. */
  longest?: number;
  longestEvent?: number;
  /** Phrases that no reply may have. Without this the ones that say nothing, in English. */
  banned?: RegExp;
  /** For how many different things a reply may be heard before it counts as shared. */
  share?: number;
}

const BANNED =
  /\b(does not|doesn.t|did not|didn.t|will not|won.t|cannot|can.t) (seem to )?work\b|\bnothing happens\b|\bI can.t do that\b|\bthat.s no use\b|\bthat is no use\b/i;
/** The same mark in two shapes. */
const SHAPES: [string, RegExp, RegExp][] = [
  ['three dots', /\.\.\./, /…/],
  ['apostrophes', /\p{L}'\p{L}/u, /\p{L}’\p{L}/u],
  ['quotation marks', /"/, /[“”«»]/],
  ['dashes', / - /, / [–—] /],
];

/** What was tried, whatever came of it. Undefined for what is no try: an answer, a step, a clock. */
function tried(action: Action, talk: string): [kind: string, what: string] | undefined {
  switch (action.type) {
    case 'click':
      return ['click', action.hotspot];
    case 'verb':
      return [action.verb, action.hotspot];
    case 'handle':
      return [action.verb, action.item];
    case 'look':
      return ['look', action.item];
    case 'use':
      return ['use', `${action.item} on ${action.hotspot}`];
    case 'combine':
      return ['combine', [action.item, action.on].sort().join(' with ')];
    case 'conclude':
      return ['conclude', action.of.join(' and ')];
    case 'ask':
      return ['ask', `${talk} about ${action.note}`];
    case 'present':
      return ['show', `${action.item} to ${talk}`];
    default:
      return undefined;
  }
}

/** Every thing that an action needs. */
const itemsIn = (action: Action): string[] => {
  if (action.type === 'use' || action.type === 'present' || action.type === 'handle') return [action.item];
  return action.type === 'combine' ? [action.item, action.on] : [];
};

const nameOf = <F extends Flags>({ of, makes }: Conclusion<F>): string =>
  `${of.join(' + ')}${makes === undefined ? '' : ` = ${makes}`}`;

const missing = (what: string, all: Iterable<string>, met: ReadonlySet<string>): string[] =>
  [...all].filter((one) => !met.has(one)).map((one) => `${what} ${one}`);

/** The same talks, but they tell every time that the lines of a question are asked for. */
const listened = <F extends Flags>(
  talks: GameDef<F>['talks'],
  heard: (node: string) => void,
): GameDef<F>['talks'] =>
  talks &&
  Object.fromEntries(
    Object.entries(talks).map(([id, { nodes, ...talk }]) => [
      id,
      {
        ...talk,
        nodes: Object.fromEntries(
          Object.entries(nodes).map(([name, { lines, ...node }]) => [
            name,
            {
              ...node,
              lines: (state: Readonly<GameState<F>>) => {
                heard(`${id}/${name}`);
                return typeof lines === 'function' ? lines(state) : (lines ?? []);
              },
            },
          ]),
        ),
      },
    ]),
  );

export function review<F extends Flags>(
  def: GameDef<F>,
  goal: (state: Readonly<GameState<F>>) => boolean = def.over ??
    (() => {
      throw new Error('Nobody knows where the story ends: give a goal, or `over` in the game');
    }),
  { from, longest = 150, longestEvent = 115, banned = BANNED, share = 3, ...options }: ReviewOptions<F> = {},
): Review {
  /** By the reply, every different thing that gets it. */
  const heard = new Map<string, Set<string>>();
  const replies = new Map<string, { kind: string; said: Set<string> }>();
  const worked = new Set<string>();
  const asked = new Set<string>();
  const met = { spots: new Set<string>(), views: new Set<string>(), nodes: new Set<string>() };
  const happened = { recipes: new Set<string>(), conclusions: new Set<string>(), regions: new Set<string>() };
  const ran = { clocks: new Set<string>(), actions: new Set<string>() };
  const got = { items: new Set<string>(), notes: new Set<string>(), signs: new Set<string>() };
  const puzzles = { open: new Set<string>(), done: new Set<string>() };
  const each: ExploreOptions<F>['each'] = (before, action, effects, after, others) => {
    // A reply that everything gets is no use of the thing. In a talk the picture changes also without any.
    const isChanged = () => keyOf(before) !== keyOf(after);
    if (action.type === 'present') {
      if (topicOf(def, before, 'show', action.item) || isChanged()) worked.add(action.item);
    } else if (effects.some((e) => e.type === 'show')) for (const item of itemsIn(action)) worked.add(item);
    if (action.type === 'ask' && (topicOf(def, before, 'ask', action.note) || isChanged()))
      asked.add(action.note);
    if (action.type === 'conclude' && conclusionOf(def, before, ...action.of))
      for (const id of action.of) asked.add(id);
    const one = tried(action, before.talk?.id ?? '');
    if (!one) return;
    const [kind, what] = one;
    const key = `${kind}: ${what}`;
    const { said } = replies.get(key) ?? { said: new Set<string>() };
    replies.set(key, { kind, said });
    for (const line of [...effects.flatMap((e) => (e.type === 'say' ? [e.line] : [])), ...others]) {
      const text = wordsOf(line.text);
      said.add(text);
      heard.set(text, (heard.get(text) ?? new Set()).add(key));
    }
  };

  const levels = from ? [''] : Object.keys(def.levels ?? { '': 0 });
  const faults = new Set<string>();
  const charts: Record<string, Chart> = {};
  const all = { spoken: new Set<string>(), events: new Set<string>(), cues: new Set<string>() };
  const papers = new Set<string>();
  const rewards = new Set<string>();
  let states = 0;
  let shortest = Number.POSITIVE_INFINITY;
  let length: Length | undefined;
  let withoutHint = 0;
  let stuck: GameState<F> | undefined;
  /** What is there from the beginning, and has not to be found. */
  const carried = new Set<string>();
  // What somebody says before a talk is over leaves no state behind in which it is open.
  const heeded: GameDef<F> = {
    ...def,
    talks: listened(def.talks, (node) => met.nodes.add(node)),
    recipes: def.recipes?.map((recipe) => ({
      ...recipe,
      run: (turn) => {
        happened.recipes.add(recipe.of.join(' + '));
        recipe.run(turn);
      },
    })),
    conclusions: def.conclusions?.map((conclusion) => ({
      ...conclusion,
      run: (turn) => {
        happened.conclusions.add(nameOf(conclusion));
        conclusion.run(turn);
      },
    })),
  };
  for (const level of levels) {
    const begin = from ?? newGame(def, level || undefined).state;
    for (const item of begin.items) carried.add(item);
    const found: Exploration<F> = explore(heeded, goal, { ...options, from: [begin], each });
    const where = level && `${level}: `;
    // What the opening says is heard only when a game begins, and not by a machine that begins after it.
    if (!from)
      for (const e of newGame(heeded, level || undefined).effects) {
        if (e.type === 'say') all[e.line.apart ? 'events' : 'spoken'].add(wordsOf(e.line.text));
        if (e.type === 'cue') all.cues.add(e.name);
        if (e.type === 'read') papers.add(e.paper);
      }
    charts[level] = chartOf(found, goal);
    states += found.states;
    if (!found.shortest) faults.add(`${where}nobody can come to the end`);
    else {
      if (found.shortest.length < shortest)
        length = lengthOf(
          def,
          found.shortest,
          from ? { state: from, effects: [] } : newGame(def, level || undefined),
        );
      shortest = Math.min(shortest, found.shortest.length);
      if (found.deadEnds.length > 0)
        faults.add(
          `${where}${found.deadEnds.length} dead end${found.deadEnds.length > 1 ? 's' : ''}, the first in ${placeOf(found.deadEnds[0])}`,
        );
    }
    for (const { action } of found.silent) faults.add(`${where}no answer at all: ${JSON.stringify(action)}`);
    for (const text of found.spoken) all.spoken.add(text);
    for (const text of found.events) all.events.add(text);
    for (const cue of found.cues) all.cues.add(cue);
    for (const paper of found.papers) papers.add(paper);
    for (const reward of found.rewards) rewards.add(reward);
    for (const state of found.visited) {
      met.views.add(state.view);
      if (state.talk) met.nodes.add(`${state.talk.id}/${state.talk.node}`);
      if (state.puzzle !== null) puzzles.open.add(state.puzzle);
      for (const [id, { done }] of Object.entries(state.puzzles)) if (done) puzzles.done.add(id);
      for (const item of state.had) got.items.add(item);
      for (const id of state.notes) got.notes.add(id);
      for (const id of Object.keys(state.signs)) got.signs.add(id);
      for (const { id } of hotspotsFor(def, state)) met.spots.add(id);
      for (const { id } of regionsFor(def, state)) happened.regions.add(id);
      for (const [id] of clocksFor(def, state)) ran.clocks.add(id);
      for (const [id, { when }] of Object.entries(def.actions ?? {}))
        if (when === undefined || when(state)) ran.actions.add(id);
      if (!goal(state) && !hintEntries(def, state).some(({ solved }) => !solved)) {
        withoutHint++;
        stuck ??= state;
      }
    }
  }

  const {
    talks = {},
    items,
    notes = {},
    signs = {},
    papers: written = {},
    rewards: given = {},
    conclusions = [],
  } = def;
  for (const fault of [
    ...missing('never seen:', new Set(def.hotspots.map(({ id }) => id)), met.spots),
    ...missing('never carried:', Object.keys(items), got.items),
    ...missing('never found out:', Object.keys(notes), got.notes),
    ...missing('never seen: the sign', Object.keys(signs), got.signs),
    ...missing('never opened: the puzzle', Object.keys(def.puzzles ?? {}), puzzles.open),
    ...missing('never read:', Object.keys(written), papers),
    ...missing('never earned:', Object.keys(given), rewards),
    ...missing(
      'never made: what comes of',
      (def.recipes ?? []).map(({ of }) => of.join(' + ')),
      happened.recipes,
    ),
    ...missing('never concluded:', conclusions.map(nameOf), happened.conclusions),
    ...missing('never there: the region', new Set((def.regions ?? []).map(({ id }) => id)), happened.regions),
    ...missing('never runs: the clock', Object.keys(def.clocks ?? {}), ran.clocks),
    ...missing('never possible:', Object.keys(def.actions ?? {}), ran.actions),
    ...missing(
      'never said:',
      Object.entries(talks).flatMap(([id, { nodes }]) => Object.keys(nodes).map((node) => `${id}/${node}`)),
      met.nodes,
    ),
  ])
    faults.add(fault);

  const lines = [...all.spoken, ...all.events];
  const plain = [...all.spoken].filter((text) => !all.events.has(text));
  const shared = new Set([...heard].filter(([, by]) => by.size > share).map(([text]) => text));
  const tries: Review['tries'] = {};
  const places = new Map<string, { all: number; shared: number }>();
  for (const [key, { kind, said }] of replies) {
    const of = tries[kind] ?? { all: 0, shared: 0 };
    tries[kind] = of;
    of.all++;
    const same = said.size === 0 || [...said].every((text) => shared.has(text));
    if (same) of.shared++;
    if (kind !== 'use' && kind !== 'show') continue;
    const where = key.slice(key.lastIndexOf(kind === 'use' ? ' on ' : ' to ') + 4);
    const at = places.get(where) ?? { all: 0, shared: 0 };
    places.set(where, { all: at.all + 1, shared: at.shared + (same ? 1 : 0) });
  }
  const needed = new Set(
    Object.values(charts).flatMap(({ steps }) =>
      steps.filter((step) => step.needed).flatMap(({ facts }) => facts),
    ),
  );
  // Those that lead somewhere, or belong into a story with gaps.
  const isWanted = new Set([
    ...conclusions.flatMap(({ of }) => of),
    ...Object.values(def.puzzles ?? {}).flatMap((puzzle) =>
      'gaps' in puzzle && !puzzle.signs ? Object.values(puzzle.answer).flat() : [],
    ),
  ]);
  return {
    charts,
    states,
    shortest: Number.isFinite(shortest) ? shortest : 0,
    faults: [...faults],
    tries,
    sharedAt: [...places]
      .map(([where, { shared, all }]): [string, number, number] => [where, shared, all])
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12),
    commonest: [...heard]
      .map(([text, by]): [string, number] => [text, by.size])
      .filter(([, count]) => count > share)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12),
    long: [
      ...plain.filter((text) => text.length > longest),
      ...[...all.events].filter((text) => text.length > longestEvent),
    ],
    wording: [
      ...lines.filter((text) => banned.test(text)).map((text) => `banned: ${text}`),
      ...SHAPES.filter(([, a, b]) => lines.some((t) => a.test(t)) && lines.some((t) => b.test(t))).map(
        ([name]) => `${name} are written in two ways`,
      ),
    ],
    beside: [
      ...Object.keys(items)
        .filter((item) => got.items.has(item) && !worked.has(item))
        .map((item) => `item ${item} is never used for anything`),
      ...Object.keys(items)
        .filter((item) => worked.has(item) && !carried.has(item) && !needed.has(`item ${item}`))
        .map((item) => `item ${item} is not needed, or there is another way`),
      ...Object.keys(notes)
        .filter((id) => got.notes.has(id) && inNotebook(def, id) && !asked.has(id) && !isWanted.has(id))
        .map((id) => `note ${id} is never used for anything`),
      ...missing('never solved, only passed by or left: the puzzle', puzzles.open, puzzles.done),
      ...(def.hints.length > 0 && withoutHint > 0
        ? [`in ${withoutHint} of ${states} states no hint is open, the first in ${placeOf(stuck)}`]
        : []),
    ],
    words: lines.join(' ').split(/\s+/).filter(Boolean).length,
    ...(length && { length }),
  };
}

const placeOf = <F extends Flags>(state?: GameState<F>): string =>
  state
    ? `${state.view}, with ${state.items.join(', ') || 'nothing'}, ${JSON.stringify(state.flags)}`
    : 'nowhere';

const spoken = ({ lines, words, minutes }: Heard): string =>
  `${words} words in ${lines} lines, ${minutes < 10 ? minutes.toFixed(1) : Math.round(minutes)} minutes`;

/** The review for a person to read. */
export function written({
  charts,
  states,
  shortest,
  faults,
  tries,
  sharedAt,
  commonest,
  long,
  wording,
  beside,
  words,
  length,
}: Review): string {
  const list = (title: string, all: string[], none?: string) =>
    all.length > 0
      ? [`${title} (${all.length})`, ...all.map((one) => `  - ${one}`), '']
      : none
        ? [none, '']
        : [];
  const share = (n: number, of: number) => `${Math.round((100 * n) / Math.max(of, 1))} %`;
  const sum = Object.values(tries).reduce((a, b) => ({ all: a.all + b.all, shared: a.shared + b.shared }), {
    all: 0,
    shared: 0,
  });
  return [
    `${states} states, ${words} words, at least ${shortest} things to do`,
    ...Object.entries(charts).map(
      ([level, { steps, long: chain, wide }]) =>
        `${level && `${level}: `}${steps.filter((s) => s.needed).length} steps to the end, ${chain} of them one after another, side by side: ${wide.join(' ')}`,
    ),
    ...(length
      ? [
          `Straight to the end: ${spoken(length.straight)}`,
          `With a look at everything on the way, and every question: ${spoken(length.curious)}`,
          'That is the text alone, at the pace at which it goes on by itself. Walking, watching and thinking come on top.',
        ]
      : []),
    '',
    ...list('WRONG', faults, 'Nothing is certainly wrong.'),
    `Tries that end in a reply shared by many: ${share(sum.shared, sum.all)} of ${sum.all}`,
    ...Object.entries(tries).map(([kind, { all, shared }]) => `  - ${kind}: ${share(shared, all)} of ${all}`),
    '',
    ...list(
      'Where they are, of the tries with a thing',
      sharedAt.map(([where, count, of]) => `${where}: ${count} of ${of}`),
    ),
    ...list(
      'Replies heard most',
      commonest.map(([text, count]) => `${count} times: ${text}`),
    ),
    ...list('Long lines', long),
    ...list('Wording', wording),
    ...list('Beside the way', beside),
  ].join('\n');
}
