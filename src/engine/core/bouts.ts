import type { Flags, Handler, Line, Lines, TalkDef, TalkNode, TalkOption, Text, Topic } from './types';

/**
 * Conversations that are won or lost. They are written as ordinary ones, so everything else works in them as it does in
 * any other: the game can look at them, translate them and explore them. Nothing in them depends on luck.
 */

export interface DuelDef<F extends Flags = Flags> {
  /** What the other one says, one after another, and round again. */
  theirs: {
    line: string | Line;
    /** The notes that answer it. */
    right: string | string[];
    /** Notes that the hero learns by hearing it. */
    teaches?: string[];
  }[];
  /** All notes that can be used as an answer. Only those that the player has found out are offered. */
  answers: string[];
  /** What anybody can say who knows nothing better. It never helps, so that everybody can lose. */
  weak: { text: Text<F>; lines?: Lines<F> }[];
  /**
   * What the hero can begin with, by the names of the notes, for a quarrel in which whoever has won the last turn begins
   * the next one. `held` when the other one has an answer to it.
   */
  mine?: Record<string, { reply: string | Line; held?: boolean; teaches?: string[] }>;
  /** What the hero says to let the other one begin. Needed with `mine`. */
  waits?: Text<F>;
  /** What is said after a turn that the hero has won or lost. They are gone through one after another. */
  good?: (string | Line)[];
  bad?: (string | Line)[];
  /** How many turns the hero has to win, and how many lost ones end it. 3 and 3 without this. */
  need?: number;
  most?: number;
  /** The conversation is over by then. */
  won: Handler<F>;
  lost: Handler<F>;
}

/** How a duel stands: who begins, which of `theirs` comes, and how many turns each has won. */
type Stand = { mine: boolean; at: number; won: number; lost: number };
const nameOf = ({ mine, at, won, lost }: Stand): string => `${mine ? 'mine' : 'theirs'}-${at}-${won}-${lost}`;

/** A quarrel, a bargain or a game of wits that is won with what has been learned from others. */
export function duel<F extends Flags>(def: DuelDef<F>, label: (note: string) => Text<F>): TalkDef<F> {
  const { theirs, answers, weak, mine, waits, good = [], bad = [], need = 3, most = 3 } = def;
  if (theirs.length === 0 || weak.length === 0)
    throw new Error('A duel needs something to answer, and a way to lose');
  if (mine && waits === undefined) throw new Error('A duel with `mine` needs `waits`');
  const strange = theirs.flatMap(({ right }) => right).filter((note) => !answers.includes(note));
  if (strange.length > 0) throw new Error(`Not among the answers: ${strange.join(', ')}`);
  const nodes: Record<string, TalkNode<F>> = {};
  const open: Stand[] = [{ mine: false, at: 0, won: 0, lost: 0 }];

  /** What comes after a turn. The conversation is over when there is nothing after it. */
  const after = (
    from: Stand,
    wins: boolean,
    said: (string | Line)[],
    teaches: string[],
  ): Partial<TalkOption<F>> => {
    const { won, lost } = from;
    const next: Stand = {
      mine: wins && mine !== undefined,
      // What the hero begins with takes none of theirs away.
      at: from.mine ? from.at : (from.at + 1) % theirs.length,
      won: won + (wins ? 1 : 0),
      lost: lost + (wins ? 0 : 1),
    };
    const words = wins ? good[won % Math.max(good.length, 1)] : bad[lost % Math.max(bad.length, 1)];
    const over = next.won >= need || next.lost >= most;
    if (!over && !nodes[nameOf(next)]) open.push(next);
    return {
      run: (turn) => {
        turn.say(...said, ...(words === undefined ? [] : [words]));
        turn.note(...teaches);
        if (over) (wins ? def.won : def.lost)(turn);
      },
      ...(over ? {} : { next: nameOf(next) }),
    };
  };

  for (const from of open) {
    const name = nameOf(from);
    if (nodes[name]) continue;
    // It is there from now on, so that nobody comes here twice.
    const node: TalkNode<F> = {};
    nodes[name] = node;
    if (from.mine && mine) {
      node.options = [
        ...Object.entries(mine).map(
          ([note, { reply, held = false, teaches = [] }]): TalkOption<F> => ({
            id: `mine-${note}`,
            once: 'talk',
            text: label(note),
            when: ({ notes }) => notes.includes(note),
            ...after(from, !held, [reply], teaches),
          }),
        ),
        { text: waits as Text<F>, next: nameOf({ ...from, mine: false }) },
      ];
      open.push({ ...from, mine: false });
      continue;
    }
    const { line, right, teaches = [] } = theirs[from.at] as DuelDef<F>['theirs'][number];
    node.lines = [line];
    node.options = [
      ...answers.map(
        (note): TalkOption<F> => ({
          text: label(note),
          when: ({ notes }) => notes.includes(note),
          ...after(from, [right].flat().includes(note), [], teaches),
        }),
      ),
      ...weak.map(({ text, lines }): TalkOption<F> => ({ text, lines, ...after(from, false, [], teaches) })),
    ];
  }
  return { start: nameOf({ mine: false, at: 0, won: 0, lost: 0 }), nodes };
}

export interface TestimonyDef<F extends Flags = Flags> {
  /** What the witness says, a sentence at a time. */
  says: {
    line: string | Line;
    /** What comes out when the hero asks more about it. */
    press?: Topic<F>;
    /** Notes and items that show that it is not true, and what happens then. The conversation is over unless it leads on. */
    lie?: { notes?: Record<string, Topic<F>>; items?: Record<string, Topic<F>> };
  }[];
  /** The words on the answers: ask more about this, hear the next sentence, hear the one before, stop. */
  words: { press: Text<F>; next: Text<F>; before: Text<F>; stop?: Text<F> };
  /** The reply when something is shown that proves nothing here. `at` is the number of the sentence, from 0. */
  wrong: (turn: Parameters<Handler<F>>[0], what: { note?: string; item?: string }, at: number) => void;
}

/** A witness who does not tell the truth. The player hears it as often as they like, and shows what proves the lie. */
export function testimony<F extends Flags>({ says, words, wrong }: TestimonyDef<F>): TalkDef<F> {
  if (says.length === 0) throw new Error('A witness has to say something');
  const over = (topics: Record<string, Topic<F>> = {}): Record<string, Topic<F>> =>
    Object.fromEntries(
      Object.entries(topics).map(([id, topic]) => [
        id,
        topic.next === undefined && topic.into === undefined ? { over: true, ...topic } : topic,
      ]),
    );
  const nodes = says.map(({ line, press, lie }, at): [string, TalkNode<F>] => [
    `says-${at}`,
    {
      lines: [line],
      options: [
        ...(press ? [{ text: words.press, stay: !press.over, ...press }] : []),
        ...(says.length > 1 ? [{ text: words.next, next: `says-${(at + 1) % says.length}` }] : []),
        ...(at > 0 ? [{ text: words.before, next: `says-${at - 1}` }] : []),
        ...(words.stop === undefined ? [] : [{ text: words.stop }]),
      ],
      ask: over(lie?.notes),
      askAny: (turn, note) => wrong(turn, { note }, at),
      show: over(lie?.items),
      showAny: (turn, item) => wrong(turn, { item }, at),
    },
  ]);
  return { start: 'says-0', nodes: Object.fromEntries(nodes) };
}
