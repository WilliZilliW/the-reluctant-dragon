import { canCombine, hotspotsFor, verbsFor } from './rules';
import type { Action, Flags, GameDef, GameState, Text } from './types';

/**
 * Words with which things are done, in the language of the player. Those that mean the same have a line between them:
 * `look at|examine`.
 */
export interface Lexicon {
  look: string;
  take: string;
  go: string;
  /** With one thing or with two. */
  use: string;
  /** What else means that the sensible thing is done: opening, pushing, talking. */
  act: string;
  /** Words that say nothing. */
  skip: string;
}

export type Understood =
  | { action: Action }
  /** A carried thing is taken in the hand: "use the rope" does not tell on what. */
  | { hold: string }
  /** Everything that is here is told. */
  | { around: true }
  /** Not understood: the word, or the names between which there is a choice. */
  | { unknown: string }
  | { which: string[] }
  /** Understood, but it can not be done with this. */
  | { not: string };

interface Thing {
  hotspot?: string;
  item?: string;
  name: string;
  ways: string[][];
}

const wordsIn = (text: string): string[] =>
  text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== '');

const waysOf = (text: string, skip: Set<string>): string[][] =>
  text
    .split('|')
    .map((way) => wordsIn(way).filter((word) => !skip.has(word)))
    .filter((way) => way.length > 0);

/** Where a row of words begins in another one. -1 if it is not there. */
const findIn = (words: string[], row: string[], from = 0): number => {
  for (let i = from; i + row.length <= words.length; i++)
    if (row.every((word, j) => words[i + j] === word)) return i;
  return -1;
};

/**
 * Finds out what somebody means who writes what to do, among the things that are here and carried now. Things are known
 * by their names, by any one word of a name if only one thing has it, and by `also`.
 */
export function understand<F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
  text: string,
  lexicon: Lexicon,
  say: (text: string) => string = (same) => same,
  /** All forms of a name in the language of the player: nobody writes `take lamp` where a lamp is taken in another form. */
  forms: (name: string) => string[] = (name) => [say(name)],
): Understood {
  const textOf = (one: Text<F> | undefined = '') => (typeof one === 'function' ? one(state) : one);
  const now = (one: Text<F> | undefined) => (one === undefined ? '' : say(textOf(one)));
  const skip = new Set(lexicon.skip.split('|').flatMap(wordsIn));
  const words = wordsIn(text).filter((word) => !skip.has(word));
  if (words.length === 0) return { unknown: text.trim() };

  const thing = (
    called: Text<F> | undefined,
    also: Text<F> | undefined,
    is: { hotspot?: string; item?: string },
  ): Thing => ({
    ...is,
    name: now(called),
    ways: [
      ...forms(textOf(called)).flatMap((name) => waysOf(name.replaceAll('|', ' '), skip)),
      ...waysOf(now(also), skip),
    ],
  });
  const things: Thing[] = [
    ...state.items.map((item) => thing(def.items[item]?.name, def.items[item]?.also, { item })),
    ...hotspotsFor(def, state).map((h) => thing(h.label, h.also, { hotspot: h.id })),
  ];

  // What is done stands first, and the longest way of saying it counts.
  type Verb = { kind: keyof Omit<Lexicon, 'skip'> } | { verb: string };
  const verbs: [Verb, string[]][] = [
    ...Object.entries(def.verbs ?? {}).flatMap(([verb, { label, also }]) =>
      [...waysOf(now(label), skip), ...waysOf(now(also), skip)].map((way): [Verb, string[]] => [
        verb === 'look' ? { kind: 'look' } : { verb },
        way,
      ]),
    ),
    ...(['look', 'take', 'go', 'use', 'act'] as const).flatMap((kind) =>
      waysOf(lexicon[kind], skip).map((way): [Verb, string[]] => [{ kind }, way]),
    ),
  ];
  // A hotspot can have a word of its own for the sensible thing.
  for (const h of hotspotsFor(def, state))
    for (const way of waysOf(now(h.does), skip)) verbs.push([{ kind: 'act' }, way]);
  const said = verbs
    .filter(([, way]) => findIn(words.slice(0, way.length), way) === 0)
    .sort((a, b) => b[1].length - a[1].length)[0];
  const rest = said ? words.slice(said[1].length) : words;
  const verb = said?.[0];

  const found = thingsIn(rest, things);
  if ('which' in found) return found;
  const [first, second] = found.things;
  if (!first) {
    if (verb && 'kind' in verb && verb.kind === 'look' && rest.length === 0) return { around: true };
    return { unknown: rest.join(' ') || text.trim() };
  }
  // Something has been written before the thing, and nobody knows it.
  if (!said && found.at > 0) return { unknown: words.slice(0, found.at).join(' ') };

  if (second) {
    const item = first.item ?? second.item;
    const other = first.item ? second : first;
    if (item === undefined) return { not: second.name };
    if (other.hotspot !== undefined) return { action: { type: 'use', item, hotspot: other.hotspot } };
    const on = other.item as string;
    return canCombine(def, state, item, on) ? { action: { type: 'combine', item, on } } : { not: other.name };
  }
  if (first.item !== undefined) {
    const { item } = first;
    if (!verb || ('kind' in verb && verb.kind === 'look')) return { action: { type: 'look', item } };
    if ('kind' in verb)
      return verb.kind === 'use' || verb.kind === 'act' ? { hold: item } : { not: first.name };
    const can = verbsFor(def, state, def.items[item] ?? {}).some((one) => one.verb === verb.verb);
    return can ? { action: { type: 'handle', verb: verb.verb, item } } : { not: first.name };
  }
  const spot = hotspotsFor(def, state).find(({ id }) => id === first.hotspot);
  if (!spot) return { unknown: rest.join(' ') };
  const hotspot = spot.id;
  const click: Understood = { action: { type: 'click', hotspot } };
  if (!verb) return click;
  const wanted = 'verb' in verb ? verb.verb : verb.kind === 'look' ? 'look' : undefined;
  if (wanted !== undefined) {
    if (verbsFor(def, state, spot).some((one) => one.verb === wanted))
      return { action: { type: 'verb', verb: wanted, hotspot } };
    // What there is only to look at is looked at with a click.
    return wanted === 'look' ? click : { not: first.name };
  }
  const kind = 'kind' in verb ? verb.kind : 'act';
  if (kind === 'take' && spot.kind !== 'take') return { not: first.name };
  return click;
}

/** The things that are named, in the order in which they are. Every word belongs to only one of them. */
function thingsIn(words: string[], things: Thing[]): { things: Thing[]; at: number } | { which: string[] } {
  const found: { at: number; thing: Thing }[] = [];
  const left: (string | undefined)[] = [...words];
  const take = (thing: Thing, at: number, count: number) => {
    found.push({ at, thing });
    left.fill(undefined, at, at + count);
  };
  // Whole names first, the longest ones before the others: "door key" is not the door.
  const whole = things
    .flatMap((thing) => thing.ways.map((way) => ({ thing, way })))
    .sort((a, b) => b.way.length - a.way.length);
  for (const { thing, way } of whole) {
    const at = findIn(left as string[], way);
    if (at < 0 || found.some((f) => f.thing === thing)) continue;
    const same = whole.filter((w) => w.thing !== thing && w.way.join() === way.join());
    if (same.length > 0)
      return { which: [...new Set([thing, ...same.map((w) => w.thing)].map((t) => t.name))] };
    take(thing, at, way.length);
  }
  // Then single words out of a name.
  for (const [at, word] of left.entries()) {
    if (word === undefined) continue;
    const some = things.filter(
      (thing) => thing.ways.some((way) => way.includes(word)) && !found.some((f) => f.thing === thing),
    );
    if (some.length > 1) return { which: some.map(({ name }) => name) };
    if (some[0]) take(some[0], at, 1);
  }
  found.sort((a, b) => a.at - b.at);
  return { things: found.map(({ thing }) => thing), at: found[0]?.at ?? 0 };
}
