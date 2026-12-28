import { apart } from './apart';
import {
  againConclusion,
  anyTopic,
  conclusionOf,
  conclusionsFor,
  signsIn,
  spentConclusion,
  topicKey,
  topicOf,
  topicsFor,
} from './notes';
import {
  beginOf,
  type Filled,
  fillGap,
  gapsNow,
  isRight,
  isSolvable,
  isTried,
  lockedNow,
  longest,
  otherOf,
  othersOf,
  solutionOf,
  wordsFor,
} from './puzzle';
import type {
  Absent,
  Action,
  ClockDef,
  ContainerDef,
  Effect,
  Flags,
  GameDef,
  GameState,
  Handler,
  HotspotDef,
  Line,
  Lines,
  OpenTalk,
  PaperDef,
  Plain,
  PuzzleDef,
  PuzzleState,
  Recipe,
  RegionDef,
  Reply,
  TalkNode,
  TalkOption,
  Text,
  Turn,
} from './types';

export interface Result<F extends Flags> {
  state: GameState<F>;
  effects: Effect<F>[];
  /** What `vary` would say another time. For whoever collects or reads all texts. */
  others?: Line[];
}

/** `level` is one of the `levels` of the game. The first one without this. */
export function newGame<F extends Flags>(def: GameDef<F>, level?: string): Result<F> {
  const levels = Object.keys(def.levels ?? {});
  if (level !== undefined && !levels.includes(level)) throw new Error(`Unknown level: ${level}`);
  const hard = level ?? levels[0] ?? null;
  const start = def.start(hard);
  const { items, ...cast } = castOf(def, start);
  const state: GameState<F> = {
    view: start.view,
    variant: start.variant,
    flags: { ...start.flags },
    items,
    amounts: {},
    had: [...items],
    boxes: boxesOf(def),
    box: null,
    seen: [],
    given: [],
    notes: [],
    signs: {},
    level: hard,
    mark: null,
    ...cast,
    talk: null,
    puzzle: null,
    puzzles: {},
    counts: {},
    hints: {},
  };
  return run(def, state, (turn) => {
    turn.arrive(undefined);
    def.opening?.(turn);
  });
}

/** Whether some of the heroes live at a time of their own. The others share theirs. */
const manyTimes = <F extends Flags>({ heroes = {} }: GameDef<F>): boolean =>
  Object.values(heroes).some(({ variant }) => variant !== undefined);

/** All whom the player can be, as they are in the beginning. */
export const absentAtFirst = <F extends Flags>(
  def: GameDef<F>,
  start: { variant: string },
): Record<string, Absent> =>
  Object.fromEntries(
    Object.entries(def.heroes ?? {}).map(([id, { view, variant = start.variant, items = [] }]) => [
      id,
      {
        view,
        ...(manyTimes(def) ? { variant } : {}),
        items: def.sharedPockets ? [] : [...items],
        amounts: {},
      },
    ]),
  );

/**
 * Who the player is when the game begins, what they carry, and where the others are. The first one is the one in the view
 * of `start`.
 */
export function castOf<F extends Flags>(
  def: GameDef<F>,
  start: { view: string; variant: string; items?: string[] },
): Pick<GameState<F>, 'hero' | 'others' | 'items'> {
  const all = Object.entries(def.heroes ?? {});
  const hero = all.find(([, { view }]) => view === start.view)?.[0] ?? all[0]?.[0] ?? null;
  const { [hero as string]: _, ...others } = absentAtFirst(def, start);
  const own = all.filter(([id]) => def.sharedPockets || id === hero).flatMap(([, { items = [] }]) => items);
  return { hero, others, items: [...new Set([...(start.items ?? []), ...own])] };
}

const isHere = <F extends Flags>(
  there: { view: string; variants?: string[]; when?: (state: Readonly<GameState<F>>) => boolean },
  state: Readonly<GameState<F>>,
): boolean =>
  there.view === state.view &&
  (there.variants === undefined || there.variants.includes(state.variant)) &&
  (there.when === undefined || there.when(state));

/** Parts of the ground where something happens now. */
export const regionsFor = <F extends Flags>(def: GameDef<F>, state: Readonly<GameState<F>>): RegionDef<F>[] =>
  (def.regions ?? []).filter((region) => isHere(region, state));

/** Clocks that are running, if nothing else is going on. */
export const clocksFor = <F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
): [string, ClockDef<F>][] => Object.entries(def.clocks ?? {}).filter(([, clock]) => clock.when(state));

/** Those whom the player can become now. */
export const heroesFor = <F extends Flags>(def: GameDef<F>, state: Readonly<GameState<F>>): string[] =>
  Object.entries(def.heroes ?? {})
    .filter(([id, hero]) => id !== state.hero && (hero.when === undefined || hero.when(state)))
    .map(([id]) => id);

/** What is in the containers when the game begins. */
export const boxesOf = <F extends Flags>(def: GameDef<F>): GameState<F>['boxes'] =>
  Object.fromEntries(Object.entries(def.containers ?? {}).map(([id, { holds }]) => [id, { ...holds }]));

/** Hotspots that exist right now. */
export function hotspotsFor<F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
): HotspotDef<F>[] {
  return def.hotspots.filter((h) => isHere(h, state));
}

/** Options the player can choose in the open conversation. */
export function talkOptions<F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
): TalkOption<F>[] {
  if (!state.talk) return [];
  const { talk } = state;
  const node = def.talks?.[talk.id]?.nodes[talk.node];
  return (node?.options ?? []).filter((o) => {
    if (o.when && !o.when(state)) return false;
    if (!o.once) return true;
    const key = onceKey(def, talk, o);
    return !(o.once === 'ever' ? state.given : (talk.given ?? [])).includes(key);
  });
}

/** Whether there is anything that the player can say, ask or show. Otherwise the conversation is over. */
export function canAnswer<F extends Flags>(def: GameDef<F>, state: Readonly<GameState<F>>): boolean {
  if (talkOptions(def, state).length > 0) return true;
  const { notes, items } = topicsFor(def, state);
  return notes.length + items.length > 0;
}

/** For notes and items that are offered in the open conversation, those that the player has tried there before. */
export function triedTopics<F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
): { notes: string[]; items: string[] } {
  const { talk } = state;
  if (!def.marksTried || !talk) return { notes: [], items: [] };
  const { notes, items } = topicsFor(def, state);
  const tried = (kind: 'ask' | 'show') => (id: string) =>
    (state.counts[`tried:${topicKey(talk, kind, id)}`] ?? 0) > 0;
  return { notes: notes.filter(tried('ask')), items: items.filter(tried('show')) };
}

/** What happens now if the player does not answer, if anything. */
export function silenceOf<F extends Flags>(
  def: GameDef<F>,
  { talk }: Readonly<GameState<F>>,
): TalkNode<F>['silence'] {
  return talk ? def.talks?.[talk.id]?.nodes[talk.node]?.silence : undefined;
}

const onceKey = <F extends Flags>(def: GameDef<F>, talk: OpenTalk, option: TalkOption<F>): string =>
  option.id === undefined
    ? `${talk.id}/${talk.node}/${optionIndex(def, talk, option)}`
    : `${talk.id}/${option.id}`;

/** For every option of the open conversation, whether the player has chosen it before. */
export function triedOptions<F extends Flags>(def: GameDef<F>, state: Readonly<GameState<F>>): boolean[] {
  const { talk } = state;
  if (!def.marksTried || !talk) return [];
  return talkOptions(def, state).map(
    (option) => (state.counts[triedKey(talk, optionIndex(def, talk, option))] ?? 0) > 0,
  );
}

const triedKey = (talk: OpenTalk, option: number): string => `tried:${talk.id}/${talk.node}/${option}`;

/** The pages of something to read, as they are now. */
export function pagesOf<F extends Flags>(
  { pages }: PaperDef<F>,
  state: Readonly<GameState<F>>,
): { text?: string; picture?: string; shows?: string }[] {
  const now = (text: Text<F> | undefined) =>
    text === undefined ? undefined : textOf(text, state) || undefined;
  return pages
    .map((page) =>
      typeof page === 'object'
        ? { text: now(page.text), picture: page.picture, shows: now(page.shows) }
        : { text: now(page) },
    )
    .filter(({ text, picture }) => text !== undefined || picture !== undefined);
}

/** What the player has earned in this state, by the names in `rewards`. */
export const rewardsIn = <F extends Flags>(def: GameDef<F>, state: Readonly<GameState<F>>): string[] =>
  Object.entries(def.rewards ?? {}).flatMap(([id, { when }]) => (when(state) ? [id] : []));

const textOf = <F extends Flags>(
  text: string | ((state: Readonly<GameState<F>>) => string),
  state: Readonly<GameState<F>>,
): string => (typeof text === 'function' ? text(state) : text);

const countOf = <F extends Flags>(state: Readonly<GameState<F>>, item: string): number =>
  state.items.includes(item) ? (state.amounts[item] ?? 1) : 0;

/** What happens when one carried thing is used on another. Undefined if the two have nothing to do with each other. */
function pairOf<F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
  item: string,
  on: string,
): Handler<F> | undefined {
  if (item === on) return undefined;
  const own = def.items[on]?.use?.[item] ?? def.items[item]?.use?.[on];
  if (own) return own;
  const both = (def.recipes ?? []).filter(({ of }) => of.includes(item) && of.includes(on));
  const missing = ({ of, needs }: Recipe<F>) =>
    of.filter((part) => countOf(state, part) < (needs?.[part] ?? 1));
  const ready = both.find((r) => missing(r).length === 0 && (r.when === undefined || r.when(state)));
  if (ready) return (turn) => cook(def, turn, ready, item, on);
  const early = both.find((r) => r.early);
  return early && ((turn) => early.early?.(turn, missing(early)));
}

/** Uses up the parts of a recipe and puts what comes of them where one of them was. */
function cook<F extends Flags>(
  def: GameDef<F>,
  turn: Turn<F>,
  recipe: Recipe<F>,
  item: string,
  on: string,
): void {
  const { of, makes, keeps = [], needs = {} } = recipe;
  const used = of.filter((part) => !keeps.includes(part));
  const goes = (part: string) => used.includes(part) && turn.count(part) <= (needs[part] ?? 1);
  const place = makes === undefined ? undefined : [on, item, ...used].find(goes);
  if (makes !== undefined && place === undefined && !turn.has(makes) && !turn.hasRoom) {
    def.carries?.full(turn);
    return;
  }
  // The last one of the thing whose place it takes goes away in the swap.
  for (const part of used) turn.drop(part, (needs[part] ?? 1) - (part === place ? 1 : 0));
  if (makes !== undefined) {
    if (place === undefined) turn.give(makes);
    else turn.swap(place, makes);
  }
  recipe.run(turn);
}

/** Only things that are meant for each other can be used on each other. */
export const canCombine = <F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
  item: string,
  on: string,
): boolean => pairOf(def, state, item, on) !== undefined;

/** What can be done with something besides the sensible thing, with the words for it, in the order of the game. */
export function verbsFor<F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
  on: { verbs?: Record<string, Handler<F>> },
): { verb: string; label: string }[] {
  const all = Object.entries(def.verbs ?? {});
  // The right button looks also in a game that has no list of verbs.
  if (!def.verbs?.look && on.verbs?.look) all.unshift(['look', { label: '' }]);
  return all
    .filter(([verb, { other, when }]) => (on.verbs?.[verb] || other) && (when === undefined || when(state)))
    .map(([verb, { label }]) => ({ verb, label: textOf(label, state) }));
}

/** Every action the player could take now. */
export function possibleActions<F extends Flags>(def: GameDef<F>, state: Readonly<GameState<F>>): Action[] {
  if (state.talk) {
    return [
      ...talkOptions(def, state).map((_, option): Action => ({ type: 'choose', option })),
      ...topicsFor(def, state).notes.map((note): Action => ({ type: 'ask', note })),
      ...topicsFor(def, state).items.map((item): Action => ({ type: 'present', item })),
      ...(silenceOf(def, state) ? [{ type: 'silence' } as const] : []),
    ];
  }
  if (state.puzzle !== null) {
    const [id, puzzle] = openPuzzle(def, state);
    if (state.puzzles[id]?.done) return [{ type: 'leave' }];
    const at = solutionOf(puzzle, state);
    const tried = isTried(puzzle);
    return [
      ...(at === undefined ? [] : [{ type: tried ? 'try' : 'arrange', at } as Action]),
      // Not tried in vain in every way there is. One is enough to hear the reply.
      ...(tried ? [{ type: 'try', at: beginOf(puzzle) } as const] : []),
      ...othersOf(puzzle).map((other): Action => ({ type: tried ? 'try' : 'arrange', at: other })),
      ...(!tried && puzzle.wrong ? inVain(def, puzzle, state) : []).map(
        (at): Action => ({ type: 'arrange', at }),
      ),
      ...(isSolvable(puzzle) ? [{ type: 'pass' } as const] : []),
      { type: 'leave' },
    ];
  }
  if (state.box !== null) {
    const inside = Object.keys(state.boxes[state.box] ?? {});
    return [
      ...inside.map((item): Action => ({ type: 'take', item })),
      ...state.items.map((item): Action => ({ type: 'put', item })),
      ...[...inside, ...state.items].map((item): Action => ({ type: 'look', item })),
      { type: 'shut' },
    ];
  }
  const spots = hotspotsFor(def, state);
  return [
    ...spots.map((h): Action => ({ type: 'click', hotspot: h.id })),
    ...spots.flatMap((h) =>
      verbsFor(def, state, h).map(({ verb }): Action => ({ type: 'verb', verb, hotspot: h.id })),
    ),
    ...state.items.flatMap((item) => [
      { type: 'look', item } as Action,
      ...verbsFor(def, state, def.items[item] ?? {})
        .filter(({ verb }) => verb !== 'look')
        .map(({ verb }): Action => ({ type: 'handle', verb, item })),
      ...spots.map((h): Action => ({ type: 'use', item, hotspot: h.id })),
      ...state.items
        .filter((on) => canCombine(def, state, item, on))
        .map((on): Action => ({ type: 'combine', item, on })),
    ]),
    ...Object.entries(def.actions ?? {})
      .filter(([, a]) => a.when === undefined || a.when(state))
      .map(([name]): Action => ({ type: 'do', name })),
    ...regionsFor(def, state).flatMap(({ id: region, on, off }): Action[] => [
      ...(on ? [{ type: 'step', region } as const] : []),
      ...(off ? [{ type: 'step', region, off: true } as const] : []),
    ]),
    ...clocksFor(def, state).map(([clock]): Action => ({ type: 'tick', clock })),
    ...conclusionsFor(def, state).map((of): Action => ({ type: 'conclude', of })),
    ...heroesFor(def, state).map((hero): Action => ({ type: 'become', hero })),
  ];
}

/** What is not right in a puzzle that looks by itself whether it is, to hear the reply. */
function inVain<F extends Flags>(
  def: GameDef<F>,
  puzzle: PuzzleDef<F>,
  state: Readonly<GameState<F>>,
): Plain[] {
  if ('keys' in puzzle) return [noTune(puzzle, state)];
  if (!('gaps' in puzzle)) return [];
  const words = wordsFor(puzzle, def.notes, state);
  const gaps = Object.keys(puzzle.answer);
  const right = (solutionOf(puzzle, state) ?? {}) as Filled;
  for (const gap of gaps)
    for (const word of words) {
      const at: Filled = Object.fromEntries(gaps.map((one) => [one, right[one] ?? word]));
      at[gap] = word;
      if (gapsNow(puzzle, at).wrong > 0) return [at];
    }
  return [];
}

/**
 * Every single wrong word in every gap of the puzzle that is open, and then two gaps that are wrong, three, and so on.
 * Each may have a reply of its own.
 * They are no `possibleActions`, because each leaves the puzzle standing in another way, and nothing depends on that.
 */
export function wrongFillings<F extends Flags>(def: GameDef<F>, state: Readonly<GameState<F>>): Action[] {
  const puzzle = state.puzzle === null ? undefined : def.puzzles?.[state.puzzle];
  if (!puzzle || !('gaps' in puzzle) || !puzzle.wrong || state.puzzles[state.puzzle as string]?.done)
    return [];
  const words = wordsFor(puzzle, def.notes, state);
  const gaps = Object.keys(puzzle.answer);
  const right = (solutionOf(puzzle, state) ?? {}) as Filled;
  const type = isTried(puzzle) ? 'try' : 'arrange';
  const isWrong = (gap: string, word: string) => ![puzzle.answer[gap] ?? []].flat().includes(word);
  const single = gaps.flatMap((gap) =>
    words.map(
      (word): Filled => ({
        ...Object.fromEntries(gaps.map((one) => [one, right[one] ?? word])),
        [gap]: word,
      }),
    ),
  );
  const several = gaps.map((_, n): Filled => {
    const filled = gaps.map((gap, i) => [gap, i > n ? right[gap] : words.find((one) => isWrong(gap, one))]);
    return Object.fromEntries(filled.filter(([, word]) => word !== undefined));
  });
  return [...single, ...several]
    .filter((at) => gapsNow(puzzle, at).wrong > 0)
    .map((at): Action => ({ type, at }));
}

/** A tune that leads nowhere, to hear the reply. */
function noTune<F extends Flags>(puzzle: PuzzleDef<F>, state: Readonly<GameState<F>>): string[] {
  if (!('keys' in puzzle)) return [];
  const all = Object.keys(puzzle.keys);
  const length = longest(puzzle, state);
  // Counted up like a number, with the keys for digits, until one is found that nobody has thought of.
  for (let n = 0; n < all.length ** length; n++) {
    const tune = Array.from(
      { length },
      (_, i) => all[Math.floor(n / all.length ** i) % all.length] as string,
    );
    const begins = tune.map((_, i) => tune.slice(0, i + 1));
    if (!begins.some((one) => isRight(puzzle, one, state) || otherOf(puzzle, one))) return tune;
  }
  return [];
}

/** Applies one action. The old state is never changed. */
export function perform<F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
  action: Action,
): Result<F> {
  if (action.type === 'hint') return showHint(def, state, action.topic);
  if (action.type === 'guess') return guess(def, state, action.sign, action.text);
  return run(def, state, (turn) => {
    act(def, turn, action);
    turn.settle();
    def.after?.(turn, action);
  });
}

function act<F extends Flags>(def: GameDef<F>, turn: Turn<F>, action: Action): void {
  const { state } = turn;
  switch (action.type) {
    case 'click':
      findHotspot(def, state, action.hotspot).click(turn);
      return;
    case 'use': {
      const hotspot = findHotspot(def, state, action.hotspot);
      const item = findCarried(def, state, action.item);
      const blocked = item.blocked?.(state);
      const own = blocked ?? hotspot.use?.[action.item];
      if (own) own(turn);
      // From the nearest to the farthest: the place, the thing, and then the game.
      else if (hotspot.useAny && hotspot.useAny(turn, action.item) !== false) return;
      else if (item.useAny && item.useAny(turn, hotspot) !== false) return;
      else def.useAnything(turn, action.item, hotspot);
      return;
    }
    case 'verb': {
      const { verb } = action;
      const { id, verbs, label } = findHotspot(def, state, action.hotspot);
      const own = verbs?.[verb];
      const { other, when } = def.verbs?.[verb] ?? {};
      if (when && !when(state)) throw new Error(`Not possible now: ${verb}`);
      if (own) own(turn);
      else if (other) other(turn, { label: textOf(label, state), hotspot: id });
      else throw new Error(`Nothing to ${verb}: ${id}`);
      return;
    }
    case 'handle': {
      const { verb } = action;
      const { verbs, name, blocked } = findCarried(def, state, action.item);
      const own = blocked?.(state) ?? verbs?.[verb];
      const { other, when } = def.verbs?.[verb] ?? {};
      if (when && !when(state)) throw new Error(`Not possible now: ${verb}`);
      if (own) own(turn);
      else if (other) other(turn, { label: textOf(name, state), item: action.item });
      else throw new Error(`Nothing to ${verb}: ${action.item}`);
      return;
    }
    case 'combine': {
      const { item, on } = action;
      const [held, other] = [findCarried(def, state, item), findCarried(def, state, on)];
      const blocked = held.blocked?.(state) ?? other.blocked?.(state);
      const reply = pairOf(def, state, item, on);
      if (!reply) throw new Error(`Cannot be combined: ${item}, ${on}`);
      (blocked ?? reply)(turn);
      return;
    }
    case 'look': {
      const item = findItem(def, state, action.item);
      (item.blocked?.(state) ?? item.look)(turn);
      return;
    }
    case 'put': {
      const [id, box] = openBox(def, state);
      const item = findCarried(def, state, action.item);
      const kinds = Object.keys(state.boxes[id] ?? {});
      const full = box.room !== undefined && !kinds.includes(action.item) && kinds.length >= box.room;
      const refused =
        item.blocked?.(state) ?? box.refuses?.(action.item, state) ?? (full ? box.full : undefined);
      if (refused) refused(turn);
      else if (full) throw new Error(`Nothing is said when it is full: ${id}`);
      else {
        turn.put(action.item, id);
        box.put?.(turn, action.item);
      }
      return;
    }
    case 'take': {
      const [id, box] = openBox(def, state);
      if (!state.boxes[id]?.[action.item]) throw new Error(`Not in there: ${action.item}`);
      const full = turn.hasRoom || turn.has(action.item) ? undefined : def.carries?.full;
      const refused = box.refuses?.(action.item, state) ?? full;
      if (refused) refused(turn);
      else {
        turn.take(action.item, id);
        box.taken?.(turn, action.item);
      }
      return;
    }
    case 'shut': {
      const [, box] = openBox(def, state);
      turn.shut();
      box.shut?.(turn);
      return;
    }
    case 'step': {
      const region = regionsFor(def, state).find(({ id }) => id === action.region);
      const happens = action.off ? region?.off : region?.on;
      if (!happens) throw new Error(`Nothing happens there: ${action.region}`);
      happens(turn);
      return;
    }
    case 'tick': {
      const clock = clocksFor(def, state).find(([id]) => id === action.clock);
      if (!clock) throw new Error(`Clock not running: ${action.clock}`);
      clock[1].run(turn);
      return;
    }
    case 'become': {
      if (!heroesFor(def, state).includes(action.hero)) throw new Error(`Not possible now: ${action.hero}`);
      turn.become(action.hero);
      return;
    }
    case 'do': {
      const named = def.actions?.[action.name];
      if (!named || (named.when && !named.when(state))) {
        throw new Error(`Action not available: ${action.name}`);
      }
      named.run(turn);
      return;
    }
    case 'choose': {
      const option = talkOptions(def, state)[action.option];
      const talk = state.talk;
      if (!option || !talk) throw new Error(`No such option: ${action.option}`);
      choose(def, turn as TurnRunner<F>, talk, option);
      return;
    }
    case 'ask':
    case 'present': {
      const kind = action.type === 'ask' ? 'ask' : 'show';
      const id = action.type === 'ask' ? action.note : action.item;
      const { notes, items } = topicsFor(def, state);
      const { talk } = state;
      if (!talk || !(kind === 'ask' ? notes : items).includes(id)) throw new Error(`Not offered now: ${id}`);
      bringUp(def, turn as TurnRunner<F>, talk, kind, id);
      return;
    }
    case 'conclude': {
      const [one, other] = action.of;
      const follows = conclusionOf(def, state, one, other);
      if (!follows) {
        if (!def.noConclusion || ![one, other].every((id) => turn.knows(id)))
          throw new Error(`Nothing follows from: ${one}, ${other}`);
        def.noConclusion(turn, one, other);
        return;
      }
      const { makes, drops = [], run: then } = follows;
      (turn as TurnRunner<F>).spend(spentConclusion(follows));
      if (makes !== undefined) turn.note(makes);
      turn.forget(...drops);
      then(turn);
      return;
    }
    case 'silence': {
      const silence = silenceOf(def, state);
      const { talk } = state;
      if (!silence || !talk) throw new Error('Nobody waits for an answer');
      const runner = turn as TurnRunner<F>;
      runner.endTalk();
      const { breaks } = runner;
      silence.run?.(turn);
      if (runner.goesOn(breaks)) return;
      if (silence.next) runner.enter(def, { ...talk, node: silence.next });
      else runner.goBack(def, talk);
      return;
    }
    case 'arrange': {
      const [id, puzzle] = openPuzzle(def, state);
      if (!turn.solved(id)) arrange(turn as TurnRunner<F>, id, puzzle, action.at);
      return;
    }
    case 'try': {
      const [id, puzzle] = openPuzzle(def, state);
      const runner = turn as TurnRunner<F>;
      if (turn.solved(id)) return;
      const at = action.at ?? standOf(state, id, puzzle).at;
      if (isRight(puzzle, at, state)) {
        runner.arrange(id, { at });
        finish(turn, id, puzzle.solved);
        return;
      }
      const other = otherOf(puzzle, at);
      if (other) {
        runner.arrange(id, { at });
        other(turn);
      } else refuse(runner, id, puzzle, at);
      return;
    }
    case 'pass': {
      const [id, puzzle] = openPuzzle(def, state);
      if (!isSolvable(puzzle)) throw new Error(`There is nothing to pass by: ${id}`);
      if (turn.solved(id)) return;
      finish(turn, id, puzzle.passed ?? puzzle.solved);
      return;
    }
    case 'leave':
      openPuzzle(def, state);
      (turn as TurnRunner<F>).leave();
      return;
    case 'hint':
    case 'guess':
      return;
  }
}

/** Something in an open puzzle has been moved. Some of them are over as soon as they stand right. */
function arrange<F extends Flags>(turn: TurnRunner<F>, id: string, puzzle: PuzzleDef<F>, at: Plain): void {
  const { state } = turn;
  if ('gaps' in puzzle) {
    const { at: before, locked = [], tried = 0 } = standOf(state, id, puzzle);
    // What is known to be right stays.
    let now = at as Filled;
    for (const gap of locked) now = fillGap(now, gap, (before as Filled)[gap], []);
    const { full, wrong } = gapsNow(puzzle, now);
    if (isTried(puzzle)) {
      turn.arrange(id, { at: now });
      return;
    }
    const inVain = JSON.stringify(now) !== JSON.stringify(before) && full && wrong > 0;
    turn.arrange(id, {
      at: now,
      locked: lockedNow(puzzle, now, locked),
      tried: tried + (inVain ? 1 : 0),
    });
    if (wrong === 0) finish(turn, id, puzzle.solved);
    else if (inVain) puzzle.wrong?.(turn, tried + 1, now);
    return;
  }
  if ('keys' in puzzle && !isTried(puzzle)) {
    const other = otherOf(puzzle, at);
    turn.arrange(id, { at });
    if (isRight(puzzle, at, state)) finish(turn, id, puzzle.solved);
    else if (other) {
      turn.arrange(id, { at: [] });
      other(turn);
    } else if ((at as string[]).length >= longest(puzzle, state)) refuse(turn, id, puzzle, at, []);
    return;
  }
  turn.arrange(id, { at });
  if (isTried(puzzle)) return;
  if (isRight(puzzle, at, state)) finish(turn, id, puzzle.solved);
  else otherOf(puzzle, at)?.(turn);
}

/** It was not right. */
function refuse<F extends Flags>(
  turn: TurnRunner<F>,
  id: string,
  puzzle: PuzzleDef<F>,
  at: Plain,
  after: Plain = at,
): void {
  if (!puzzle.wrong && !('keys' in puzzle)) throw new Error(`Nothing is said when it is wrong: ${id}`);
  const { tried: before = 0, locked = [] } = standOf(turn.state, id, puzzle);
  const tried = before + 1;
  turn.arrange(id, {
    at: after,
    tried,
    ...('gaps' in puzzle ? { locked: lockedNow(puzzle, at as Filled, locked) } : {}),
  });
  puzzle.wrong?.(turn, tried, at);
}

/** The player asks about something or shows it. */
function bringUp<F extends Flags>(
  def: GameDef<F>,
  turn: TurnRunner<F>,
  open: OpenTalk,
  kind: 'ask' | 'show',
  id: string,
): void {
  const { state } = turn;
  const key = topicKey(open, kind, id);
  const topic = topicOf(def, state, kind, id);
  const any = anyTopic(def, state, kind, id);
  if (def.marksTried) turn.remember(`tried:${key}`);
  if (topic?.once === 'ever') turn.spend(key);
  const talk = topic?.once === 'talk' ? { ...open, given: [...(open.given ?? []), key] } : open;
  turn.endTalk();
  if (!topic) any?.(turn);
  turn.say(...linesOf(topic?.lines, turn.state));
  const { breaks } = turn;
  topic?.run?.(turn);
  if (turn.goesOn(breaks)) return;
  if (topic?.into) turn.into(def, topic.into, talk);
  else if (topic?.next) turn.enter(def, { ...talk, node: topic.next });
  else if (topic?.over) turn.goBack(def, talk);
  else turn.resume(def, talk);
}

function startOf<F extends Flags>(def: GameDef<F>, id: string): string {
  const { start } = def.talks?.[id] ?? {};
  if (start === undefined) throw new Error(`Unknown conversation: ${id}`);
  return start;
}

/** The player writes down what a sign may mean. */
function guess<F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
  sign: string,
  text: string,
): Result<F> {
  if (!def.signs?.[sign] || !state.signs[sign]) throw new Error(`Not seen yet: ${sign}`);
  const { guess: _, ...before } = state.signs[sign];
  const words = text.trim();
  const next = clone(state);
  next.signs[sign] = words === '' ? before : { ...before, guess: words };
  return { state: next, effects: [] };
}

function optionIndex<F extends Flags>(def: GameDef<F>, talk: OpenTalk, option: TalkOption<F>): number {
  return (def.talks?.[talk.id]?.nodes[talk.node]?.options ?? []).indexOf(option);
}

function choose<F extends Flags>(
  def: GameDef<F>,
  turn: TurnRunner<F>,
  open: OpenTalk,
  option: TalkOption<F>,
): void {
  if (def.marksTried) turn.remember(triedKey(open, optionIndex(def, open, option)));
  const key = onceKey(def, open, option);
  if (option.once === 'ever') turn.spend(key);
  const talk = option.once === 'talk' ? { ...open, given: [...(open.given ?? []), key] } : open;
  const aloud = option.lines ?? (def.saysAnswers ? [textOf(option.text, turn.state)] : []);
  turn.endTalk();
  turn.say(...linesOf(aloud, turn.state));
  const { breaks } = turn;
  option.run?.(turn);
  if (turn.goesOn(breaks)) return;
  if (option.into) turn.into(def, option.into, talk);
  else if (option.next) turn.enter(def, { ...talk, node: option.next });
  else if (option.stay) turn.resume(def, talk);
  else turn.goBack(def, talk);
}

const linesOf = <F extends Flags>(
  lines: Lines<F> | undefined,
  state: Readonly<GameState<F>>,
): (string | Line)[] => (typeof lines === 'function' ? lines(state) : (lines ?? []));

function showHint<F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
  topicId: string,
): Result<F> {
  const topic = def.hints.find((t) => t.id === topicId);
  if (!topic) throw new Error(`No such hint topic: ${topicId}`);
  const shown = Math.min((state.hints[topicId] ?? 0) + 1, topic.lines.length);
  const next = { ...clone(state), hints: { ...state.hints, [topicId]: shown } };
  return { state: next, effects: [] };
}

function findHotspot<F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
  id: string,
): HotspotDef<F> {
  const hotspot = hotspotsFor(def, state).find((h) => h.id === id);
  if (!hotspot) throw new Error(`Hotspot not available: ${id}`);
  return hotspot;
}

/** Something that is carried, or that lies in the open container. */
function findItem<F extends Flags>(def: GameDef<F>, state: Readonly<GameState<F>>, id: string) {
  const item = def.items[id];
  const there = state.items.includes(id) || (state.box !== null && state.boxes[state.box]?.[id]);
  if (!item || !there) throw new Error(`Item not carried: ${id}`);
  return item;
}

/** Something has to be in the hand before it can be used. */
function findCarried<F extends Flags>(def: GameDef<F>, state: Readonly<GameState<F>>, id: string) {
  if (!state.items.includes(id)) throw new Error(`Item not carried: ${id}`);
  return findItem(def, state, id);
}

function openBox<F extends Flags>(
  def: GameDef<F>,
  { box }: Readonly<GameState<F>>,
): [string, ContainerDef<F>] {
  const found = box === null ? undefined : def.containers?.[box];
  if (box === null || !found) throw new Error('No container is open');
  return [box, found];
}

function openPuzzle<F extends Flags>(
  def: GameDef<F>,
  { puzzle }: Readonly<GameState<F>>,
): [string, PuzzleDef<F>] {
  const found = puzzle === null ? undefined : def.puzzles?.[puzzle];
  if (puzzle === null || !found) throw new Error('No puzzle is open');
  return [puzzle, found];
}

/** The state of one of the `situations` of a game. */
export function situation<F extends Flags>(def: GameDef<F>, name: string): GameState<F> {
  const told = def.situations?.[name];
  if (!told) throw new Error(`Unknown situation: ${name}`);
  const { state } = newGame(def, told.level ?? undefined);
  const hero = told.hero ?? state.hero;
  const everybody: Record<string, Absent> = { ...absentAtFirst(def, state), ...state.others, ...told.others };
  const { [hero as string]: self, ...others } = everybody;
  // Whoever begins is somewhere else than at home in a game that says so in `start`.
  const now =
    hero === state.hero || !self ? state : { ...state, ...self, variant: self.variant ?? state.variant };
  const items = told.items ?? now.items;
  const view = told.view ?? now.view;
  return {
    ...now,
    talk: null,
    // Whoever carries something has had it.
    had: [...new Set([...state.had, ...items])],
    seen: def.places ? [...new Set([...state.seen, view])] : [],
    ...told,
    hero,
    others,
    boxes: { ...state.boxes, ...told.boxes },
    flags: { ...state.flags, ...told.flags },
  };
}

/** How a puzzle stands now, also if nobody has touched it yet. */
export const standOf = <F extends Flags>(
  state: Readonly<GameState<F>>,
  id: string,
  puzzle: PuzzleDef<F>,
): PuzzleState => state.puzzles[id] ?? { at: beginOf(puzzle) };

function finish<F extends Flags>(turn: Turn<F>, id: string, then: Handler<F> | undefined): void {
  const runner = turn as TurnRunner<F>;
  runner.solve(id);
  runner.leave();
  then?.(turn);
}

function run<F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
  body: (turn: TurnRunner<F>) => void,
): Result<F> {
  const turn = new TurnRunner(def, clone(state));
  body(turn);
  return turn.finish();
}

/** Most games have none of these, and `explore` copies millions of states. */
function eachCopied<T>(all: Readonly<Record<string, T>>, copy: (one: T) => T): Record<string, T> {
  const copies: Record<string, T> = {};
  for (const id in all) copies[id] = copy(all[id] as T);
  return copies;
}

function clone<F extends Flags>(state: Readonly<GameState<F>>): GameState<F> {
  return {
    ...state,
    flags: { ...state.flags },
    items: [...state.items],
    amounts: { ...state.amounts },
    had: [...state.had],
    boxes: eachCopied(state.boxes, (inside) => ({ ...inside })),
    seen: [...state.seen],
    others: eachCopied(state.others, (one) => ({
      ...one,
      items: [...one.items],
      amounts: { ...one.amounts },
    })),
    talk: state.talk && structuredClone(state.talk),
    puzzles: { ...state.puzzles },
    given: [...state.given],
    notes: [...state.notes],
    signs: eachCopied(state.signs, (sign) => ({ ...sign })),
    // Never changed, only made anew.
    mark: state.mark,
    counts: { ...state.counts },
    hints: { ...state.hints },
  };
}

/**
 * By lot, and still the same every time: the same action in the same state always gives the same result. Goes through
 * all of them before any comes again, and never gives the last one of a round first in the next.
 */
export function drawn(id: string, count: number, of: number): number {
  if (of < 3) return count % of;
  const order = (round: number): number[] => {
    let seed = [...`${id}/${round}`].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) | 0, 17);
    const all = Array.from({ length: of }, (_, i) => i);
    for (let i = of - 1; i > 0; i--) {
      seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 1;
      const j = (seed >>> 0) % (i + 1);
      [all[i], all[j]] = [all[j] as number, all[i] as number];
    }
    return all;
  };
  const round = Math.floor(count / of);
  const now = order(round);
  // Two rounds never meet in the same one. The last of a round is never moved, because the next one looks at it.
  if (round > 0 && order(round - 1).at(-1) === now[0])
    [now[0], now[1]] = [now[1] as number, now[0] as number];
  return now[count % of] as number;
}

class TurnRunner<F extends Flags> implements Turn<F> {
  private current: GameState<F>;
  private effects: Effect<F>[] = [];
  private readonly others: Line[] = [];
  /** True when the screen does not show the current state yet. */
  private stale = false;
  /** The place that has been come to in this turn, and where from. What happens there is still to come. */
  private arrived?: { from?: string };
  /** How many answers have given themselves in this turn. */
  private alone = 0;
  /** The old place is being left, or the new one is made ready in the dark. */
  private between?: 'leave' | 'before';
  /** How often everything has broken off: the player is somebody else now, or back where they were before. */
  breaks = 0;
  /** How often the player has got to see another view. */
  private moves = 0;

  constructor(
    private readonly def: GameDef<F>,
    state: GameState<F>,
  ) {
    this.current = state;
  }

  get state(): Readonly<GameState<F>> {
    return this.current;
  }

  /** What an answer did has led somewhere by itself: into another conversation, or to another hero. */
  goesOn(breaks: number): boolean {
    return this.current.talk !== null || this.breaks > breaks;
  }

  set(changes: Partial<F>): void {
    this.current.flags = { ...this.current.flags, ...changes };
    this.stale = true;
  }

  give(item: string, count = 1): void {
    this.known(item);
    const { items } = this.current;
    const before = this.count(item);
    if (before === 0) {
      if (!this.hasRoom) throw new Error(`No room for: ${item}`);
      items.push(item);
    }
    this.number(item, before + count);
  }

  get hasRoom(): boolean {
    const most = this.def.carries?.most;
    return most === undefined || this.current.items.length < most;
  }

  had(item: string): boolean {
    return this.current.had.includes(item);
  }

  note(...notes: string[]): void {
    for (const id of notes) {
      if (!this.def.notes?.[id]) throw new Error(`Unknown note: ${id}`);
      if (!this.knows(id)) this.current.notes.push(id);
    }
    this.stale = true;
  }

  knows(note: string): boolean {
    return this.current.notes.includes(note);
  }

  forget(...notes: string[]): void {
    this.current.notes = this.current.notes.filter((id) => !notes.includes(id));
    this.stale = true;
  }

  sees(...signs: string[]): void {
    for (const id of signs) {
      if (!this.def.signs?.[id]) throw new Error(`Unknown sign: ${id}`);
      if (this.current.signs[id]) continue;
      this.current.signs[id] = {};
      this.stale = true;
    }
  }

  explain(...signs: string[]): void {
    this.sees(...signs);
    for (const id of signs) this.current.signs[id] = { ...this.current.signs[id], known: true };
    this.stale = true;
  }

  mark(): void {
    const { notes, signs, counts, hints, level, mark, ...others } = clone(this.current);
    this.current.mark = others;
  }

  unmark(): void {
    this.current.mark = null;
  }

  rewind(...keeps: (keyof F)[]): void {
    const { mark, flags, notes, signs, counts, hints, level } = this.current;
    if (!mark) throw new Error('There is nothing to go back to');
    const kept = Object.fromEntries(keeps.map((name) => [name, flags[name]])) as Partial<F>;
    const learned = { notes, signs, counts, hints, level, mark };
    const back = clone({ ...mark, ...learned } as GameState<F>);
    const lost = this.current.given.filter((key) => !back.given.includes(key));
    this.current = { ...back, flags: { ...back.flags, ...kept } };
    // What followed from two notes is known, but not what else came of it. So it can be found once more.
    for (const key of this.def.conclusions?.map(spentConclusion) ?? [])
      if (lost.includes(key)) this.spend(againConclusion(key));
    this.arrived = undefined;
    this.breaks++;
    this.moves++;
    this.stale = true;
  }

  open(container: string): void {
    if (!this.def.containers?.[container]) throw new Error(`Unknown container: ${container}`);
    this.current.box = container;
    this.stale = true;
  }

  shut(): void {
    this.current.box = null;
    this.current.puzzle = null;
    this.stale = true;
  }

  put(item: string, container: string, count = this.count(item)): void {
    if (count < 1 || count > this.count(item)) throw new Error(`Not that many carried: ${item}`);
    const inside = this.inside(container);
    inside[item] = (inside[item] ?? 0) + count;
    this.drop(item, count);
  }

  take(item: string, container: string, count = this.whole(item, container)): void {
    const inside = this.inside(container);
    const left = (inside[item] ?? 0) - count;
    if (count < 1 || left < 0) throw new Error(`Not that many in there: ${item}`);
    if (left > 0) inside[item] = left;
    else delete inside[item];
    this.give(item, count);
  }

  /** All that there are in it. Of what is not carried in numbers only one. */
  private whole(item: string, container: string): number {
    const { [item]: all = 0 } = this.inside(container);
    return this.def.items[item]?.many ? all : Math.min(all, 1);
  }

  private inside(container: string): Record<string, number> {
    const inside = this.current.boxes[container];
    if (!inside) throw new Error(`Unknown container: ${container}`);
    return inside;
  }

  drop(item: string, count = Number.POSITIVE_INFINITY): void {
    this.number(item, this.count(item) - count);
  }

  swap(item: string, by: string): void {
    this.known(by);
    const { items } = this.current;
    const at = items.indexOf(item);
    if (at < 0) throw new Error(`Item not carried: ${item}`);
    if (item === by) return;
    // Where it was, or beside the others of its kind if there are more of them.
    const before = this.count(by);
    if (before === 0) {
      const beside = this.count(item) > 1;
      if (beside && !this.hasRoom) throw new Error(`No room for: ${by}`);
      items.splice(beside ? at + 1 : at, 0, by);
    }
    this.number(by, before + 1);
    this.drop(item, 1);
  }

  count(item: string): number {
    return countOf(this.current, item);
  }

  /** Sets how many there are. With none left the thing is gone. */
  private number(item: string, count: number): void {
    const { [item]: _, ...others } = this.current.amounts;
    const many = this.def.items[item]?.many && count > 1;
    this.current.amounts = many ? { ...others, [item]: count } : others;
    if (count > 0 && !this.had(item)) this.current.had.push(item);
    if (count < 1) this.current.items = this.current.items.filter((i) => i !== item);
    this.stale = true;
  }

  private known(item: string): void {
    if (!this.def.items[item]) throw new Error(`Unknown item: ${item}`);
  }

  has(item: string): boolean {
    return this.current.items.includes(item);
  }

  go(place: { view?: string; variant?: string }): void {
    if (this.between) throw new Error('One place at a time: nobody can go anywhere while they are leaving');
    const { view: from } = this.current;
    const { view = from, variant = this.current.variant } = place;
    if (view !== from) {
      this.between = 'leave';
      this.def.places?.[from]?.leave?.(this, view);
      this.between = undefined;
    }
    this.current.view = view;
    this.current.variant = variant;
    this.stale = true;
    if (view === from) return;
    // Nobody takes an open lock or an open chest along.
    this.current.puzzle = null;
    this.current.box = null;
    this.moves++;
    this.arrive(from);
  }

  /** Makes the place ready before it is seen. What happens there comes when the turn is otherwise over. */
  arrive(from: string | undefined): void {
    const place = this.def.places?.[this.current.view];
    this.arrived = { from };
    if (!place?.before) return;
    this.between = 'before';
    place.before(this, from);
    this.between = undefined;
  }

  /** What happens in the place that has been come to. It may take the hero on to the next one. */
  settle(): void {
    for (let times = 0; this.arrived; times++) {
      if (times > 20) throw new Error(`The hero is sent on without end from: ${this.current.view}`);
      const { from } = this.arrived;
      const { view } = this.current;
      const place = this.def.places?.[view];
      const first = !this.current.seen.includes(view);
      this.arrived = undefined;
      if (this.def.places && first) this.current.seen.push(view);
      const { moves } = this;
      if (first) place?.first?.(this);
      // It may have ended with the hero somewhere else, or with another hero.
      if (this.moves === moves) place?.enter?.(this, from);
    }
  }

  visited(view: string): boolean {
    return this.current.seen.includes(view);
  }

  where(hero: string): string {
    const view = hero === this.current.hero ? this.current.view : this.current.others[hero]?.view;
    if (view === undefined) throw new Error(`Unknown hero: ${hero}`);
    return view;
  }

  become(hero: string): void {
    const { def } = this;
    if (hero === this.current.hero) return;
    if (this.between) throw new Error('Nobody becomes somebody else while they are leaving');
    // What happens where this one has just come to belongs to them.
    this.settle();
    const { current } = this;
    const next = current.others[hero];
    if (!next || current.hero === null) throw new Error(`Unknown hero: ${hero}`);
    const { [hero]: _, ...others } = current.others;
    const pockets = def.sharedPockets ? { items: [], amounts: {} } : current;
    others[current.hero] = {
      view: current.view,
      ...(next.variant === undefined ? {} : { variant: current.variant }),
      items: pockets.items,
      amounts: pockets.amounts,
    };
    // Time passes for all who have none of their own.
    if (next.variant !== undefined && def.heroes?.[current.hero]?.variant === undefined)
      for (const [id, other] of Object.entries(others))
        if (def.heroes?.[id]?.variant === undefined) others[id] = { ...other, variant: current.variant };
    current.others = others;
    current.hero = hero;
    current.view = next.view;
    if (next.variant !== undefined) current.variant = next.variant;
    if (!def.sharedPockets) {
      current.items = next.items;
      current.amounts = next.amounts;
    }
    for (const item of current.items) if (!this.had(item)) current.had.push(item);
    current.talk = null;
    current.box = null;
    current.puzzle = null;
    this.breaks++;
    this.moves++;
    this.stale = true;
    // Where the player has never been, it is as when a game begins.
    if (def.places && !current.seen.includes(current.view)) this.arrive(undefined);
    def.heroes?.[hero]?.begin?.(this);
  }

  hand(item: string, hero: string, count = this.count(item)): boolean {
    if (count < 1 || count > this.count(item)) throw new Error(`Not that many carried: ${item}`);
    if (hero === this.current.hero) throw new Error(`${hero} can not hand anything to themselves`);
    const other = this.current.others[hero];
    if (!other) throw new Error(`Unknown hero: ${hero}`);
    if (this.def.sharedPockets) return true;
    const most = this.def.carries?.most;
    const has = other.items.includes(item) ? (other.amounts[item] ?? 1) : 0;
    if (has === 0 && most !== undefined && other.items.length >= most) return false;
    this.drop(item, count);
    if (has === 0) other.items.push(item);
    if (this.def.items[item]?.many && has + count > 1) other.amounts[item] = has + count;
    return true;
  }

  say(...lines: (string | Line)[]): void {
    if (this.between === 'before') throw new Error('Nothing can be said before the place is seen');
    if (lines.length === 0) return;
    for (const line of lines) this.sees(...signsIn(this.def, typeof line === 'string' ? line : line.text));
    this.show();
    for (const line of lines) {
      this.effects.push({ type: 'say', line: typeof line === 'string' ? { text: line } : line });
    }
  }

  tell(...lines: string[]): void {
    this.say(...lines.map(apart));
  }

  vary(id: string, replies: Reply[], after: 'stay' | 'again' | 'chance' = 'stay'): void {
    const count = this.current.counts[id] ?? 0;
    const at = { stay: Math.min(count, replies.length - 1), again: count % replies.length }[after as 'stay'];
    const reply = replies[at ?? drawn(id, count, replies.length)];
    this.current.counts[id] = count + 1;
    for (const other of replies)
      if (other !== reply)
        for (const line of [other].flat()) this.others.push(typeof line === 'string' ? { text: line } : line);
    if (reply !== undefined) this.say(...(Array.isArray(reply) ? reply : [reply]));
  }

  /** Counts something that no rule depends on. */
  remember(key: string): void {
    this.current.counts[key] = (this.current.counts[key] ?? 0) + 1;
  }

  read(paper: string): void {
    const def = this.def.papers?.[paper];
    if (!def) throw new Error(`Unknown paper: ${paper}`);
    if (this.def.signs)
      for (const { text = '' } of pagesOf(def, this.current)) this.sees(...signsIn(this.def, text));
    this.show();
    this.effects.push({ type: 'read', paper });
  }

  puzzle(id: string, anew = false): void {
    if (!this.def.puzzles?.[id]) throw new Error(`Unknown puzzle: ${id}`);
    if (anew) delete this.current.puzzles[id];
    this.current.puzzle = id;
    this.stale = true;
    const puzzle = this.def.puzzles[id];
    const { text = '' } = puzzle;
    for (const one of [text, ...('gaps' in puzzle ? (puzzle.story ?? []) : [])])
      this.sees(...signsIn(this.def, textOf(one, this.current)));
  }

  solved(puzzle: string): boolean {
    return this.current.puzzles[puzzle]?.done === true;
  }

  /** It is done. Whoever has put signs where they belong, or has gone past it, knows them now. */
  solve(id: string): void {
    const puzzle = this.def.puzzles?.[id];
    this.arrange(id, { done: true });
    if (puzzle && 'gaps' in puzzle && puzzle.signs) this.explain(...Object.values(puzzle.answer).flat());
  }

  arrange(id: string, changes: Partial<PuzzleState>): void {
    const puzzle = this.def.puzzles?.[id] as PuzzleDef<F>;
    this.current.puzzles[id] = { ...standOf(this.current, id, puzzle), ...changes };
    this.stale = true;
  }

  leave(): void {
    this.current.puzzle = null;
    this.stale = true;
  }

  cue(name: string): void {
    this.show();
    this.effects.push({ type: 'cue', name });
  }

  talk(id: string): void {
    const talk = this.def.talks?.[id];
    if (!talk) throw new Error(`Unknown conversation: ${id}`);
    this.enter(this.def, { id, node: talk.start });
  }

  /** Goes to a question: says what belongs to it, and then the answers are there. */
  enter(def: GameDef<F>, talk: OpenTalk): void {
    const found = def.talks?.[talk.id]?.nodes[talk.node];
    if (!found) throw new Error(`Unknown conversation node: ${talk.id}/${talk.node}`);
    this.current.talk = talk;
    // Nobody is left with a question that has no answers.
    const over = !canAnswer(def, this.current);
    if (over) this.current.talk = null;
    this.stale = true;
    this.say(...linesOf(found.lines, this.current));
    if (over) this.goBack(def, talk);
    else this.giveOnly(def);
  }

  /** Begins a conversation in the middle of another one, which goes on afterwards. */
  into(def: GameDef<F>, id: string, from: OpenTalk): void {
    let [back, at]: [OpenTalk | undefined, string | undefined] = [from, this.current.view];
    // Whoever comes back to a conversation that they are in already begins that one anew, and is not in it twice.
    for (let one: OpenTalk | undefined = from; one; one = one.back) if (one.id === id) ({ back, at } = one);
    this.enter(def, { id, node: startOf(def, id), ...(back && { back, at }) });
  }

  /** This conversation is over. The one around it goes on, unless the hero has gone somewhere else in between. */
  goBack(def: GameDef<F>, { back, at }: OpenTalk): void {
    this.resume(def, at === this.current.view ? back : undefined);
  }

  /** Goes on with an earlier question without saying it again, or with the one before it if all has been said. */
  resume(def: GameDef<F>, talk: OpenTalk | undefined): void {
    if (talk || this.current.talk) this.stale = true;
    this.current.talk = talk ?? null;
    if (!talk) return;
    if (!canAnswer(def, this.current)) this.goBack(def, talk);
    else this.giveOnly(def);
  }

  /** In a game that wants it, the only answer that is left gives itself. */
  private giveOnly(def: GameDef<F>): void {
    const { talk } = this.current;
    if (!def.givesOnlyAnswer || !talk) return;
    const [only, ...others] = talkOptions(def, this.current);
    const { notes, items } = topicsFor(def, this.current);
    if (!only || others.length + notes.length + items.length > 0) return;
    if (++this.alone > 50)
      throw new Error(`The conversation goes round without end: ${talk.id}/${talk.node}`);
    choose(def, this, talk, only);
  }

  /** An answer that can not be given again. */
  spend(key: string): void {
    if (!this.current.given.includes(key)) this.current.given.push(key);
  }

  endTalk(): void {
    this.current.talk = null;
    this.stale = true;
  }

  finish(): Result<F> {
    this.settle();
    if (this.def.signs)
      for (const { text } of talkOptions(this.def, this.current))
        this.sees(...signsIn(this.def, textOf(text, this.current)));
    this.show();
    return { state: clone(this.current), effects: this.effects, others: this.others };
  }

  private show(): void {
    if (!this.stale || this.between === 'before') return;
    this.stale = false;
    this.effects.push({ type: 'show', state: clone(this.current) });
  }
}
