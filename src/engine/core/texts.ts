import { explore } from './explore';
import { gapsIn, keysOf, phrase, type Texts } from './phrase';
import { GAP } from './puzzle';
import { hotspotsFor, newGame, pagesOf, talkOptions } from './rules';
import type { Action, Flags, GameDef, GameState, Text } from './types';

/**
 * For the tables of other languages: every text of the rules of a game that the player can meet in these states. `spoken`
 * is `texts` of `explore`. What stands only in the `Presentation`, like the title and the journal, is not among them.
 */
export function textsOf<F extends Flags>(
  def: GameDef<F>,
  states: Iterable<Readonly<GameState<F>>>,
  spoken: Iterable<string> = [],
): Set<string> {
  const all = new Set(spoken);
  const always = [
    ...Object.values(def.verbs ?? {}).flatMap(({ label, also }) => [label, also]),
    ...Object.values(def.containers ?? {}).map(({ label }) => label),
    ...Object.values(def.heroes ?? {}).map(({ name }) => name),
    ...Object.values(def.papers ?? {}).map(({ title }) => title),
    ...Object.values(def.rewards ?? {}).flatMap(({ title, text }) => [title, text]),
    ...Object.values(def.notes ?? {}).flatMap(({ label, text }) => [label, text]),
    ...Object.values(def.signs ?? {}).flatMap(({ means, shows }) => [means, shows]),
    ...Object.values(def.levels ?? {}).flatMap(({ title, text }) => [title, text]),
  ];
  for (const state of states) {
    const add = (text: Text<F> | undefined) => {
      if (text !== undefined) all.add(typeof text === 'function' ? text(state) : text);
    };
    for (const text of always) add(text);
    for (const { label, does, also } of hotspotsFor(def, state)) {
      add(label);
      add(does);
      add(also);
    }
    for (const item of state.items) {
      add(def.items[item]?.name);
      add(def.items[item]?.also);
    }
    for (const { text } of talkOptions(def, state)) add(text);
    for (const puzzle of Object.values(def.puzzles ?? {})) {
      for (const text of [puzzle.title, puzzle.text, puzzle.tries, puzzle.pass]) add(text);
      if ('word' in puzzle) add(puzzle.word);
      if ('word' in puzzle || 'finds' in puzzle)
        for (const words of Object.keys('finds' in puzzle ? puzzle.finds : (puzzle.others ?? {}))) add(words);
      if ('keys' in puzzle) for (const { label } of Object.values(puzzle.keys)) add(label);
      if ('gaps' in puzzle) {
        for (const { label } of Object.values(puzzle.gaps)) add(label);
        for (const text of puzzle.story ?? []) add(text);
      }
      if ('dials' in puzzle)
        for (const { label, faces } of puzzle.dials) {
          add(label);
          for (const face of faces)
            if (typeof face !== 'string') add(face.shows);
            // A letter or a number is the same everywhere.
            else if (/\p{L}{2}/u.test(face)) add(face);
        }
      if ('pieces' in puzzle)
        for (const { label } of [...Object.values(puzzle.pieces), ...Object.values(puzzle.places)])
          add(label);
    }
    for (const paper of Object.values(def.papers ?? {}))
      for (const { text, shows } of pagesOf(paper, state))
        for (const one of [text, shows]) if (one) all.add(one);
  }
  for (const { title, lines } of def.hints) for (const text of [title, ...lines]) all.add(text);
  all.delete('');
  return all;
}

/** What the screen shows besides the rules. It is a part of `Presentation`, and that can be given as it is. */
export interface Shown<F extends Flags> {
  title: string;
  tagline?: string;
  warnings?: string[];
  startLabel?: string;
  continueLabel?: string;
  arts?: { look: { name: string } }[];
  sounds?: Record<string, { words?: string }>;
  journal?: (state: Readonly<GameState<F>>) => {
    title: string;
    paragraphs: string[];
    margin?: string[];
    footer?: string;
    action?: { label: string };
  };
  journalTitle?: string;
  hintsTitle?: string;
  hintsIntro?: string;
  goals?: (state: Readonly<GameState<F>>) => { text: string; steps?: { text: string }[] }[];
  goalsTitle?: string;
  notebook?: { title?: string; kinds?: Record<string, string> };
  words?: Partial<Record<string, string>>;
  saves?: { title?: (state: Readonly<GameState<F>>) => string };
  recap?: (state: Readonly<GameState<F>>) => string | string[];
  ending?: (state: Readonly<GameState<F>>) => { title?: string; text?: string | string[]; shows?: string };
  credits?: { heading?: string; lines: string[] }[];
  inPictures?: string[];
}

/** One text of the game, and what whoever translates it has to know. */
export interface Entry {
  text: string;
  /** Where it is met: `yard, gate`, or what it is: `names`, `hints`. */
  at: string;
  /** Who says it. `an answer` is what the player can choose to say. */
  who?: string;
  /** What it is about, by the name in the rules: the carried thing that was used, the verb, what was asked about. */
  about?: string;
}

export interface Script {
  entries: Entry[];
  /** The texts as they are shown, with names in their places. `untranslated` wants these: they tell which forms are needed. */
  needed: Set<string>;
}

/**
 * Everything that has to be translated, in the order in which it belongs together: whatever is said in one place about one
 * thing stands side by side, with the names of those who say it. A text that is met in several places stands in the first.
 */
export function scriptOf<F extends Flags>(def: GameDef<F>, show?: Shown<F>, limit?: number): Script {
  const all = new Map<string, Entry>();
  const needed = new Set<string>();
  const add = (at: string, text: string | undefined, who?: string, about?: string) => {
    // Three dots, or a number, are the same everywhere.
    if (!text || !/\p{L}/u.test(text)) return;
    needed.add(text);
    for (const key of keysOf(text))
      if (/\p{L}/u.test(key) && !all.has(key))
        all.set(key, {
          text: key,
          at,
          ...(who !== undefined && { who }),
          ...(about !== undefined && { about }),
        });
  };
  if (show) {
    const { title, tagline, warnings = [], startLabel, continueLabel } = show;
    for (const text of [title, tagline, ...warnings, startLabel, continueLabel])
      add('the opening screen', text);
  }

  // What is said, by the place and the thing with which it began.
  const said = new Map<string, [text: string, who?: string, about?: string][]>();
  for (const level of def.levels ? Object.keys(def.levels) : [undefined]) {
    const { effects, others = [] } = newGame(def, level);
    for (const line of [...effects.flatMap((e) => (e.type === 'say' ? [e.line] : [])), ...others])
      add('the beginning', line.text, line.speaker);
  }
  const { visited } = explore(def, undefined, {
    ...(limit !== undefined && { limit }),
    each: (before, action, effects, _after, others) => {
      const at = placeOf(before, action);
      const lines = said.get(at) ?? [];
      said.set(at, lines);
      for (const line of [...effects.flatMap((e) => (e.type === 'say' ? [e.line] : [])), ...others])
        lines.push([line.text, line.speaker, aboutOf(action)]);
    },
  });
  const answers = new Set<string>();
  for (const state of visited)
    for (const { text } of talkOptions(def, state)) {
      const answer = typeof text === 'function' ? text(state) : text;
      answers.add(answer);
      const at = `${state.view}, talk ${state.talk?.id ?? ''}`.trim();
      const lines = said.get(at) ?? [];
      said.set(at, lines);
      lines.push([answer]);
    }
  const views = [...new Set(visited.map(({ view }) => view))];
  const places = [...said.keys()].sort((a, b) => views.indexOf(viewOf(a)) - views.indexOf(viewOf(b)));
  for (const at of places)
    for (const [text, who, about] of said.get(at) ?? [])
      add(at, text, answers.has(text) ? 'an answer' : who, about);
  // Names and labels come after the lines, so that whoever translates knows by then what they are.
  const speakers = new Set([...said.values()].flat().map(([, who]) => who));
  for (const who of speakers) add('who speaks', who);
  for (const text of textsOf(def, visited)) add('names, pages and hints', text);
  for (const text of filledStories(def, visited)) needed.add(text);

  if (show) {
    for (const state of visited) {
      const page = show.journal?.(state);
      for (const text of [page?.title, ...(page?.paragraphs ?? []), ...(page?.margin ?? [])])
        add('the journal', text);
      for (const text of [page?.footer, page?.action?.label]) add('the journal', text);
      for (const { text, steps = [] } of show.goals?.(state) ?? [])
        for (const one of [text, ...steps.map((step) => step.text)]) add('goals', one);
      add('saved games', show.saves?.title?.(state));
      for (const text of [show.recap?.(state) ?? []].flat()) add('what has happened', text);
      if (def.over?.(state)) {
        const end = show.ending?.(state);
        for (const text of [end?.title, ...[end?.text ?? []].flat(), end?.shows]) add('the end', text);
      }
    }
    const { arts = [], sounds = {}, notebook, words = {}, credits = [] } = show;
    const titles = [show.journalTitle, show.goalsTitle, show.hintsTitle, show.hintsIntro, notebook?.title];
    for (const text of [...titles, ...Object.values(notebook?.kinds ?? {})]) add('titles', text);
    if (arts.length > 1) for (const { look } of arts) add('looks', look.name);
    for (const sound of Object.values(sounds)) add('sounds', sound.words);
    for (const text of Object.values(words)) add('words of the engine', text);
    for (const text of show.inPictures ?? []) add('in pictures', text);
    for (const { heading, lines } of credits)
      for (const text of [heading, ...lines]) add('who made it', text);
  }
  return { entries: [...all.values()], needed };
}

/**
 * The stories with gaps, with each of the words in each of the gaps. In another language the gaps can ask for forms, and
 * then every word that fits needs them, also those that are wrong there.
 */
function filledStories<F extends Flags>(def: GameDef<F>, states: Readonly<GameState<F>>[]): Set<string> {
  const all = new Set<string>();
  const say = (text: Text<F>, state: Readonly<GameState<F>>) =>
    typeof text === 'function' ? text(state) : text;
  for (const state of states) {
    const puzzle = state.puzzle === null ? undefined : def.puzzles?.[state.puzzle];
    if (!puzzle || !('gaps' in puzzle) || puzzle.signs) continue;
    for (const one of puzzle.story ?? []) {
      const line = say(one, state);
      const gaps = [...line.matchAll(GAP)].map(([, gap]) => gap as string);
      const words = gaps.map((gap) =>
        Object.values(def.notes ?? {})
          .filter(({ kind = '' }) => puzzle.gaps[gap]?.kinds?.includes(kind) ?? true)
          .map(({ label }) => say(label, state)),
      );
      for (let n = 0; n < Math.max(0, ...words.map(({ length }) => length)); n++)
        all.add(
          phrase(line, Object.fromEntries(gaps.map((gap, i) => [gap, words[i]?.[n] ?? words[i]?.[0] ?? '']))),
        );
    }
  }
  return all;
}

const viewOf = (at: string): string => at.split(', ')[0] as string;

/** The place where something was done, and with what. */
function placeOf<F extends Flags>(
  { view, talk, box, puzzle }: Readonly<GameState<F>>,
  action: Action,
): string {
  const thing =
    'hotspot' in action
      ? action.hotspot
      : 'item' in action
        ? action.item
        : talk
          ? `talk ${talk.id}`
          : (puzzle ?? box ?? action.type);
  // What is said about a carried thing is said everywhere.
  const everywhere = action.type === 'look' || action.type === 'handle' || action.type === 'combine';
  return `${everywhere ? 'carried' : view}, ${thing}`;
}

/** What was used, asked about or done there. The thing itself stands in the name of the place already. */
function aboutOf(action: Action): string | undefined {
  if (action.type === 'use' || action.type === 'present') return action.item;
  if (action.type === 'combine') return action.on;
  if (action.type === 'ask') return action.note;
  return 'verb' in action ? action.verb : undefined;
}

const wordsIn = (text: string): Set<string> => new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
/** How many of the words of two texts are the same, 0 to 1. */
function alike(one: string, other: string): number {
  const [a, b] = [wordsIn(one), wordsIn(other)];
  if (a.size + b.size === 0) return 0;
  return (2 * [...a].filter((word) => b.has(word)).length) / (a.size + b.size);
}
/** From this on, a text is an earlier one that has been changed. */
const CHANGED = 0.6;

const NOBODY = 'Nobody with a name, or the hero';
const noteOn = ({ who, about }: Entry): string =>
  [who, about && `about ${about}`].filter(Boolean).join(', ') || NOBODY;

/**
 * The file with the table of a language, in the order of the script. What `before` has stays as it is, and what is not
 * translated yet is empty. Above a text that has changed stands how it was and how that was translated.
 */
export function tableOf(
  script: Entry[],
  before: Texts = {},
  { from = '../engine/core/phrase', clean = false }: { from?: string; clean?: boolean } = {},
): string {
  const now = new Set(script.map(({ text }) => text));
  const gone = Object.entries(before).filter(([text, found]) => !now.has(text) && found !== '');
  const quoted = (value: unknown) => JSON.stringify(value);
  const lines: string[] = [];
  let [place, told] = ['', NOBODY];
  for (const entry of script) {
    if (entry.at !== place) {
      lines.push('', `  // ---- ${entry.at}`);
      place = entry.at;
      told = NOBODY;
    }
    if (noteOn(entry) !== told) lines.push(`  // ${noteOn(entry)}:`);
    told = noteOn(entry);
    const found = before[entry.text];
    if (!found) {
      const [old] = gone
        .map(([text, was]) => ({ text, was, by: alike(text, entry.text) }))
        .filter(({ by }) => by >= CHANGED)
        .sort((a, b) => b.by - a.by);
      if (old) lines.push(`  // It was ${quoted(old.text)}, and that is ${quoted(old.was)}`);
    }
    lines.push(`  ${quoted(entry.text)}: ${quoted(found ?? '')},`);
  }
  if (gone.length > 0 && !clean) {
    lines.push('', '  // ---- no longer in the game. `--clean` leaves these out');
    for (const [text, found] of gone) lines.push(`  ${quoted(text)}: ${quoted(found)},`);
  }
  return [
    `import type { Texts } from '${from}';`,
    '',
    '/**',
    ' * Every text of the game beside itself in another language. `tools/texts.mjs` writes this file again and keeps what is',
    " * translated. What is empty is not translated yet. A name can have forms: `{ name: 'lamppu', all: 'lampulle' }`.",
    ' */',
    'export const texts: Texts = {',
    ...lines.slice(1),
    '};',
    '',
  ].join('\n');
}

/** Signs at the beginning of a line that mean something in what `readingOf` writes. */
const MEANS = /^(## |\/\/ |= |"|\{")/;

/**
 * Only the translation, to be read without the first language beside it, or to be written: a line for each text, below the
 * name of its place. What is not translated yet stands there in the first language, after `= `. `filledFrom` takes the same
 * back. Forms are written as `{"name": "lamppu", "all": "lampulle"}`.
 */
export function readingOf(script: Entry[], table: Texts = {}): string {
  const lines: string[] = [];
  let [place, told] = ['', NOBODY];
  for (const entry of script) {
    if (entry.at !== place) {
      lines.push(...(place ? [''] : []), `## ${entry.at}`);
      [place, told] = [entry.at, NOBODY];
    }
    if (noteOn(entry) !== told) lines.push(`// ${noteOn(entry)}`);
    told = noteOn(entry);
    const found = table[entry.text];
    const line = typeof found === 'object' ? JSON.stringify(found) : (found ?? '').replaceAll('\n', '\\n');
    if (!found) lines.push(`= ${entry.text.replaceAll('\n', '\\n')}`);
    else lines.push(typeof found === 'string' && MEANS.test(found) ? JSON.stringify(found) : line);
  }
  return `${lines.join('\n')}\n`;
}

/**
 * The table with what stands in `written`, in the way of `readingOf`. It can be a part of the places, but each of them has a
 * line for every text, so that one that was forgotten does not move all that come after it. A line that begins with `= `
 * leaves the text as it was.
 */
export function filledFrom(script: Entry[], written: string, before: Texts = {}): Texts {
  const places = new Map<string, string[]>();
  let at: string[] | undefined;
  for (const line of written.split(/\r?\n/)) {
    if (line.startsWith('## ')) {
      const name = line.slice(3).trim();
      if (places.has(name)) throw new Error(`"${name}" stands there twice`);
      at = [];
      places.set(name, at);
    } else if (line.trim() && !line.startsWith('// ')) {
      if (!at) throw new Error(`This stands below no place: ${line}`);
      at.push(line);
    }
  }
  const table = { ...before };
  const wrong: string[] = [];
  for (const [name, lines] of places) {
    const entries = script.filter((entry) => entry.at === name);
    if (entries.length === 0) wrong.push(`There is no place "${name}"`);
    else if (entries.length !== lines.length)
      wrong.push(`"${name}" has ${entries.length} texts, and here are ${lines.length} lines`);
    else
      entries.forEach(({ text }, i) => {
        const line = lines[i] as string;
        if (line.startsWith('= ')) return;
        table[text] = /^("|\{")/.test(line) ? JSON.parse(line) : line.replaceAll('\\n', '\n');
      });
  }
  if (wrong.length > 0) throw new Error(wrong.join('\n'));
  return table;
}

/** For tests: what is missing or wrong in the table of a language. Must be empty before it is offered to players. */
export const untranslated = (texts: Texts, needed: Iterable<string>): string[] => gapsIn(texts, needed);
