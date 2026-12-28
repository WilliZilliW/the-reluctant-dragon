import { describe, expect, it } from 'vitest';
import type { GameDef, GameState } from '../core/types';
import { Clocks } from '../view/clocks';

type Flags = { on: boolean };
const def = {
  clocks: {
    drip: { when: ({ flags }: GameState<Flags>) => flags.on, ms: [1000, 2000], run: () => {} },
  },
} as unknown as GameDef<Flags>;
const state = (on: boolean) => ({ flags: { on } }) as GameState<Flags>;

/** How much time passes until something happens. */
function until(clocks: Clocks<Flags>, most = 5000): number {
  for (let ms = 100; ms <= most; ms += 100) if (clocks.step(state(true), 100)) return ms;
  return Number.POSITIVE_INFINITY;
}

describe('clocks', () => {
  it('run out between the shortest and the longest time, again and again', () => {
    const clocks = new Clocks(def);
    for (let i = 0; i < 50; i++) {
      const ms = until(clocks);
      expect(ms).toBeGreaterThanOrEqual(1000);
      expect(ms).toBeLessThanOrEqual(2000);
    }
  });

  it('begin anew when they have stood still for a while', () => {
    const clocks = new Clocks(def);
    for (let i = 0; i < 9; i++) expect(clocks.step(state(true), 100)).toBeUndefined();
    expect(clocks.step(state(false), 100)).toBeUndefined();
    expect(until(clocks)).toBeGreaterThanOrEqual(1000);
  });
});
