import { describe, expect, it } from 'vitest';
import { explore } from '../../core/explore';
import { review } from '../../core/review';
import { missingOnStage } from '../../view/staged';
import { hardToHit } from '../../view/targets';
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

  it('has targets that can be hit', () => {
    expect(hardToHit(game, all.visited, presentation)).toEqual([]);
  });

  it('has everybody and everything on the stage that the story asks for', () => {
    expect(missingOnStage(game, presentation, all)).toEqual([]);
  });
});
