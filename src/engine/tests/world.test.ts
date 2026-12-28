import { describe, expect, it } from 'vitest';
import { explore } from '../core/explore';
import { hardToHit } from '../view/targets';
import { STREET, TOWER, world } from './room/world';

describe('the test world', () => {
  const { deadEnds, silent, visited, spoken } = explore(
    world,
    ({ flags }) => flags.letter && flags.rang > 0,
    {
      // The counters only grow, so nothing new comes after the second time.
      until: ({ flags }) => flags.mud > 1 || flags.rang > 1,
      limit: 60_000,
    },
  );

  it('has no dead ends, and everything in it is found', () => {
    expect(deadEnds.filter(({ flags }) => flags.mud < 2 && flags.rang < 2)).toEqual([]);
    expect(silent).toEqual([]);
    expect(new Set(visited.map(({ view }) => view))).toEqual(new Set(['street', 'tower', 'gallery', 'map']));
    expect([...spoken]).toEqual(expect.arrayContaining(['In from the street.', 'The street ends here.']));
  });

  it('has nothing that is hard to hit, also where a place is larger than the screen', () => {
    const sizes = { street: STREET, tower: TOWER, gallery: { w: 3840, h: 1080 } };
    expect(hardToHit(world, visited, { sizes })).toEqual([]);
    expect(hardToHit(world, visited)).toContain('tower-door is outside');
  });
});
