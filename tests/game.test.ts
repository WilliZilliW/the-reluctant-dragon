import { describe, expect, it } from 'vitest';
import { missingInBody } from '../src/engine/core/body';
import { explore } from '../src/engine/core/explore';
import { person } from '../src/engine/core/person';
import { review } from '../src/engine/core/review';
import { onFloor } from '../src/engine/core/walk';
import { hardToHit } from '../src/engine/view/targets';
import { game } from '../src/game/game';
import { presentation } from '../src/show/presentation';

describe('the game', () => {
  const all = explore(game);

  it('can be finished from everywhere, and answers everything', () => {
    expect(all.shortest).toBeDefined();
    expect(all.deadEnds).toEqual([]);
    expect(all.silent.map(({ action }) => action)).toEqual([]);
  });

  it('has nothing in it that is certainly wrong', () => {
    expect(review(game).faults).toEqual([]);
  });

  it('has targets that can be hit, and stands beside them', () => {
    expect(hardToHit(game, all.visited)).toEqual([]);
    for (const state of all.visited) {
      const floor = presentation.floor?.(state);
      for (const { id, view, stand } of game.hotspots)
        if (floor && stand && view === state.view)
          expect(onFloor(floor, stand), `the hero can not stand at ${id}`).toBe(true);
    }
  });

  it('has bodies that can do everything they are asked to', () => {
    const { hero = person(), ...others } = presentation.bodies ?? {};
    expect(
      missingInBody(
        hero,
        game.hotspots.flatMap(({ stand }) => stand?.move ?? []),
      ),
    ).toEqual([]);
    for (const body of Object.values(others)) expect(missingInBody(body)).toEqual([]);
  });
});
