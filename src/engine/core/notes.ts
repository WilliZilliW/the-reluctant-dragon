import type { Conclusion, Flags, GameDef, GameState, Handler, OpenTalk, TalkNode, Topic } from './types';

/** What the player knows: what they can ask about, what follows from it, and signs that have to be learned. */

type State<F extends Flags> = Readonly<GameState<F>>;

const nodeOf = <F extends Flags>(def: GameDef<F>, talk: OpenTalk | null): TalkNode<F> | undefined =>
  talk ? def.talks?.[talk.id]?.nodes[talk.node] : undefined;

/** A subject counts as used in the whole conversation, whatever question it was asked at. */
export const topicKey = (talk: OpenTalk, kind: 'ask' | 'show', id: string): string =>
  `${talk.id}/${kind}:${id}`;

/** What is said about a note or a thing now, if anything special. */
export function topicOf<F extends Flags>(
  def: GameDef<F>,
  state: State<F>,
  kind: 'ask' | 'show',
  id: string,
): Topic<F> | undefined {
  const topic = nodeOf(def, state.talk)?.[kind]?.[id];
  return topic?.when && !topic.when(state) ? undefined : topic;
}

/** What can be asked about and shown in the open conversation. */
export function topicsFor<F extends Flags>(
  def: GameDef<F>,
  state: State<F>,
): { notes: string[]; items: string[] } {
  const { talk } = state;
  const node = nodeOf(def, talk);
  if (!node || !talk) return { notes: [], items: [] };
  const offered = (kind: 'ask' | 'show', id: string, any: boolean): boolean => {
    const topic = topicOf(def, state, kind, id);
    if (!topic) return any;
    if (!topic.once) return true;
    return !(topic.once === 'ever' ? state.given : (talk.given ?? [])).includes(topicKey(talk, kind, id));
  };
  const asks = node.ask !== undefined || node.askAny !== undefined;
  const shows = node.show !== undefined || node.showAny !== undefined;
  return {
    notes: asks
      ? state.notes.filter((id) => offered('ask', id, node.askAny !== undefined && !def.notes?.[id]?.quiet))
      : [],
    items: shows ? state.items.filter((id) => offered('show', id, node.showAny !== undefined)) : [],
  };
}

/** Whether a note stands in the notebook. Words that only fill gaps do not. */
export const inNotebook = <F extends Flags>({ notes = {} }: GameDef<F>, id: string): boolean =>
  notes[id] !== undefined && !(notes[id].quiet && notes[id].text === undefined);

/** Two notes can lead to more than one thing, at different times. */
export const spentConclusion = <F extends Flags>({ of, makes = '' }: Conclusion<F>): string =>
  `concluded:${[...of].sort().join()}>${makes}`;

/** What followed was lost when the story went back. It can be found again although it is known. */
export const againConclusion = (key: string): string => `again:${key}`;

/** What follows from two notes now. Nothing if it has been found out already. */
export function conclusionOf<F extends Flags>(
  def: GameDef<F>,
  state: State<F>,
  one: string,
  other: string,
): Conclusion<F> | undefined {
  if (one === other) return undefined;
  return def.conclusions?.find((conclusion) => {
    const { of, makes, when } = conclusion;
    const key = spentConclusion(conclusion);
    const isKnown = makes !== undefined && state.notes.includes(makes);
    return (
      of.includes(one) &&
      of.includes(other) &&
      of.every((id) => state.notes.includes(id)) &&
      !state.given.includes(key) &&
      (!isKnown || state.given.includes(againConclusion(key))) &&
      (when === undefined || when(state))
    );
  });
}

/** Whether two notes can be put together: they lead to something, or the game has a reply for those that do not. */
export const canConclude = <F extends Flags>(
  def: GameDef<F>,
  state: State<F>,
  one: string,
  other: string,
): boolean =>
  one !== other &&
  (conclusionOf(def, state, one, other) !== undefined || def.noConclusion !== undefined) &&
  [one, other].every((id) => state.notes.includes(id));

/** Every pair that leads somewhere, and one that does not, to hear the reply. For whoever tries everything. */
export function conclusionsFor<F extends Flags>(def: GameDef<F>, state: State<F>): [string, string][] {
  if (!def.conclusions && !def.noConclusion) return [];
  const good: [string, string][] = [];
  let bad: [string, string] | undefined;
  for (const [i, one] of state.notes.entries())
    for (const other of state.notes.slice(i + 1)) {
      if (conclusionOf(def, state, one, other)) good.push([one, other]);
      else if (def.noConclusion) bad ??= [one, other];
    }
  return bad ? [...good, bad] : good;
}

/** A sign in a text: `<door>`. */
const SIGN = /<([\w-]+)>/g;

/** The signs in a text, in their order. Whatever else stands in such brackets is only text. */
export const signsIn = <F extends Flags>(def: Pick<GameDef<F>, 'signs'>, text: string): string[] =>
  def.signs === undefined
    ? []
    : [...text.matchAll(SIGN)].map(([, id]) => id as string).filter((id) => def.signs?.[id]);

/** The pieces of a text in order: words, and the names of signs in every other place. */
export function splitSigns(text: string, known: (id: string) => boolean): string[] {
  const pieces: string[] = [''];
  let from = 0;
  for (const found of text.matchAll(SIGN)) {
    if (!known(found[1] as string)) continue;
    pieces[pieces.length - 1] += text.slice(from, found.index);
    pieces.push(found[1] as string, '');
    from = found.index + found[0].length;
  }
  pieces[pieces.length - 1] += text.slice(from);
  return pieces;
}

/** For tests: names that are not there, and notes that nobody can use for anything. Must be empty. */
export function noteFaults<F extends Flags>(def: GameDef<F>): string[] {
  const faults: string[] = [];
  const { notes = {}, conclusions = [], talks = {}, items, puzzles = {}, signs = {} } = def;
  const need = (id: string, where: string) => {
    if (!notes[id]) faults.push(`there is no note ${id}: ${where}`);
  };
  const drawn = conclusions.map(spentConclusion);
  for (const [i, { of, makes, drops = [] }] of conclusions.entries()) {
    if (new Set(of).size < 2) faults.push(`a conclusion needs two notes: ${of.join(', ')}`);
    if (drawn.indexOf(drawn[i] as string) < i)
      faults.push(`only the first of two conclusions is ever drawn: ${of.join(', ')}`);
    for (const id of [...of, ...(makes === undefined ? [] : [makes]), ...drops]) need(id, 'a conclusion');
    for (const id of of) if (notes[id] && !inNotebook(def, id)) faults.push(`${id} is not in the notebook`);
  }
  for (const [talk, { nodes }] of Object.entries(talks))
    for (const [node, { ask = {}, show = {} }] of Object.entries(nodes)) {
      for (const id of Object.keys(ask)) need(id, `${talk}/${node}`);
      for (const id of Object.keys(show))
        if (!items[id]) faults.push(`there is no item ${id}: ${talk}/${node}`);
    }
  for (const [id, puzzle] of Object.entries(puzzles))
    if ('gaps' in puzzle)
      for (const word of new Set(Object.values(puzzle.answer).flat())) {
        if (puzzle.signs ? !signs[word] : !notes[word]) faults.push(`there is no word ${word}: ${id}`);
        const kind = notes[word]?.kind ?? '';
        if (puzzle.signs) continue;
        for (const [gap, words] of Object.entries(puzzle.answer)) {
          const { kinds } = puzzle.gaps[gap] ?? {};
          if ([words].flat().includes(word) && kinds && !kinds.includes(kind))
            faults.push(`${word} is not offered for ${gap}: ${id}`);
        }
      }
  return faults;
}

/** What a handler of a topic falls back to when there is no topic of its own. */
export const anyTopic = <F extends Flags>(
  def: GameDef<F>,
  state: State<F>,
  kind: 'ask' | 'show',
  id: string,
): Handler<F> | undefined => {
  const node = nodeOf(def, state.talk);
  const any = kind === 'ask' ? node?.askAny : node?.showAny;
  return any && ((turn) => any(turn, id));
};
