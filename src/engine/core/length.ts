import { wordsOf } from './phrase';
import { newGame, perform, possibleActions } from './rules';
import type { Action, Effect, Flags, GameDef, GameState } from './types';

/** Milliseconds that are enough to read a text without hurry, also for someone who reads a foreign language. */
export const readingTime = (text: string): number => 1500 + 65 * text.length;

/** What somebody hears on one way through a game. */
export interface Heard {
  lines: number;
  words: number;
  /** As long as the text is seen if nobody clicks it away. Walking, watching and thinking come on top of it. */
  minutes: number;
}

export interface Length {
  /** Somebody who knows the answers and does nothing else. */
  straight: Heard;
  /**
   * Somebody who also clicks everything once wherever the way goes through, looks at everything and asks everything. Wrong
   * tries with things are not in it.
   */
  curious: Heard;
}

/** For how long a talk is followed away from the way: enough for any real one, and an end for one that goes round. */
const ANSWERS = 400;

/** How much there is to hear along a way through the game, such as the shortest one that `explore` has found. */
export function lengthOf<F extends Flags>(
  def: GameDef<F>,
  way: Action[],
  begin: { state: GameState<F>; effects: Effect<F>[] } = newGame(def),
): Length {
  const straight: string[] = [];
  const beside = new Set<string>();
  const said = (effects: Effect<F>[]): string[] =>
    effects.flatMap((e) => (e.type === 'say' ? [wordsOf(e.line.text)] : []));

  /** Everything that can be asked from here on, each answer once. */
  const askAll = (from: GameState<F>) => {
    const queue = [from];
    const met = new Set<string>();
    for (let i = 0; i < queue.length && i < ANSWERS; i++) {
      const state = queue[i] as GameState<F>;
      for (const action of possibleActions(def, state)) {
        if (action.type !== 'choose' && action.type !== 'ask') continue;
        const after = perform(def, state, action);
        for (const text of said(after.effects)) beside.add(text);
        const { talk } = after.state;
        const key = `${talk?.id} ${talk?.node} ${JSON.stringify(after.state.flags)}`;
        if (!talk || met.has(key)) continue;
        met.add(key);
        queue.push(after.state);
      }
    }
  };
  /** Everything that is in sight here. */
  const lookRound = (state: GameState<F>) => {
    if (state.talk) return askAll(state);
    for (const action of possibleActions(def, state)) {
      if (!['click', 'verb', 'look', 'handle'].includes(action.type)) continue;
      const after = perform(def, state, action);
      for (const text of said(after.effects)) beside.add(text);
      if (after.state.talk) askAll(after.state);
    }
  };

  straight.push(...said(begin.effects));
  let { state } = begin;
  for (const action of way) {
    lookRound(state);
    const after = perform(def, state, action);
    straight.push(...said(after.effects));
    state = after.state;
  }
  return {
    straight: sum(straight),
    curious: sum([...straight, ...[...beside].filter((one) => !straight.includes(one))]),
  };
}

const sum = (lines: string[]): Heard => ({
  lines: lines.length,
  words: lines.join(' ').split(/\s+/).filter(Boolean).length,
  minutes: lines.reduce((all, text) => all + readingTime(text), 0) / 60_000,
});
