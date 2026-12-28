import type { Flags, GameDef, GameState } from './types';

export interface HintEntry {
  id: string;
  title: string;
  solved: boolean;
  /** Lines the player has already asked for. */
  shown: string[];
  more: boolean;
  /** True when the next line gives the whole answer. */
  nextIsAnswer: boolean;
}

/** The problems the player has met, unsolved ones first. */
export function hintEntries<F extends Flags>(def: GameDef<F>, state: Readonly<GameState<F>>): HintEntry[] {
  return def.hints
    .filter((topic) => topic.open(state) || topic.solved(state))
    .map((topic) => {
      const shown = state.hints[topic.id] ?? 0;
      const solved = topic.solved(state);
      return {
        id: topic.id,
        title: topic.title,
        solved,
        shown: topic.lines.slice(0, shown),
        more: !solved && shown < topic.lines.length,
        nextIsAnswer: shown === topic.lines.length - 1,
      };
    })
    .sort((a, b) => Number(a.solved) - Number(b.solved));
}
