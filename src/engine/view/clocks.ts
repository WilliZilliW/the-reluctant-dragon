import { clocksFor } from '../core/rules';
import type { Flags, GameDef, GameState } from '../core/types';

/** Counts the time of the clocks of a game. Whoever owns it does not call `step` while the game stands still. */
export class Clocks<F extends Flags> {
  private readonly left = new Map<string, number>();

  constructor(private readonly def: GameDef<F>) {}

  /** The clock whose time is up, if any. */
  step(state: Readonly<GameState<F>>, ms: number): string | undefined {
    const running = clocksFor(this.def, state);
    for (const id of this.left.keys()) if (!running.some(([name]) => name === id)) this.left.delete(id);
    for (const [id, { ms: time }] of running) {
      const [least, most] = typeof time === 'number' ? [time, time] : time;
      const left = (this.left.get(id) ?? least + Math.random() * (most - least)) - ms;
      this.left.set(id, left);
      if (left > 0) continue;
      this.left.delete(id);
      return id;
    }
    return undefined;
  }

  /** In a new game or an opened one all of them begin anew. */
  clear(): void {
    this.left.clear();
  }
}
