import { describe, expect, it } from 'vitest';
import { explore } from '../src/engine/core/explore';
import { review } from '../src/engine/core/review';
import { hotspotsFor, perform, situation } from '../src/engine/core/rules';
import { scriptOf, untranslated } from '../src/engine/core/texts';
import type { Action } from '../src/engine/core/types';
import { missingOnStage } from '../src/engine/view/staged';
import { hardToHit } from '../src/engine/view/targets';
import { game } from '../src/game/game';
import type { State } from '../src/game/state';
import { written } from '../src/game/wrong';
import { presentation } from '../src/show/presentation';
import { texts } from '../src/texts/fi';

describe('the game', () => {
  const all = explore(game);

  it('can be finished from everywhere, and answers everything', () => {
    expect(all.shortest).toBeDefined();
    expect(all.deadEnds).toEqual([]);
    expect(all.silent.map(({ action }) => action)).toEqual([]);
  });

  it('has nothing in it that is certainly wrong', () => {
    expect(review(game).faults).toEqual([]);
    // The computer may be busy with a painting.
  }, 60_000);

  it('has targets that can be hit', () => {
    expect(hardToHit(game, all.visited, presentation)).toEqual([]);
  });

  it('has everybody and everything on the stage that the story asks for', () => {
    // Charlotte is on the shoulders of the Boy only while something happens, and nobody can click then.
    const ringing = [...all.visited].filter(
      ({ view, flags }) => view === 'village' && flags.niece && !flags.bell,
    );
    const up = ringing.map((state) => ({ ...state, flags: { ...state.flags, up: true } }));
    expect(up.length).toBeGreaterThan(0);
    const visited = [...all.visited, ...up];
    expect(missingOnStage(game, presentation, { ...all, visited })).toEqual([]);
  });

  it('stands still when the mouse moves', () => {
    expect(presentation.arts?.map(({ look }) => look?.lean)).toEqual([[0, 0]]);
  });

  it('says every reply that is written for a wrong try somewhere', () => {
    const heard = new Set<string>();
    for (const state of all.visited)
      for (const item of state.items)
        for (const { id } of hotspotsFor(game, state)) heard.add(`${item} on ${id}`);
    const own = new Set(
      game.hotspots.flatMap(({ id, use }) => Object.keys(use ?? {}).map((item) => `${item} on ${id}`)),
    );
    const never = Object.entries(written)
      .flatMap(([item, places]) => Object.keys(places).map((id) => `${item} on ${id}`))
      .filter((one) => !heard.has(one) || own.has(one));
    expect(never).toEqual([]);
  });

  /** Whether one can get out of this part of the story by doing these things, in this order. */
  const does = (from: string, ...actions: Action[]): State =>
    actions.reduce((state: State, action) => perform(game, state, action).state, situation(game, from));

  it('rings the bell in two ways', () => {
    expect(
      does(
        'afternoon',
        { type: 'click', hotspot: 'garland' },
        { type: 'use', item: 'garland', hotspot: 'rope' },
      ).flags.bell,
    ).toBe(true);
    expect(
      does('afternoon', { type: 'use', item: 'poem', hotspot: 'stable' }, { type: 'click', hotspot: 'rope' })
        .flags.bell,
    ).toBe(true);
  });

  it('mends each round of the fight in two ways', () => {
    const sign: Action = { type: 'click', hotspot: 'fight heap' };
    expect(
      does('fight', sign, { type: 'use', item: 'poem', hotspot: 'dragon in the cave' }).flags.round,
    ).toBe(2);
    expect(
      does('fight', sign, { type: 'click', hotspot: 'dragon in the cave' }, { type: 'choose', option: 3 })
        .flags.round,
    ).toBe(2);
    const pie: Action[] = [
      { type: 'click', hotspot: 'captive' },
      { type: 'click', hotspot: 'basket' },
    ];
    for (const hotspot of ['captive', 'runaway'])
      expect(does('reason', ...pie, { type: 'use', item: 'pie', hotspot }).flags.round).toBe(3);
    for (const hotspot of ['fight charlotte', 'fight mother'])
      expect(
        does('polite', { type: 'click', hotspot: 'spare place' }, { type: 'click', hotspot }).flags.part,
      ).toBe(5);
  });

  it('says everything in Finnish too', () => {
    expect(untranslated(texts, scriptOf(game, presentation).needed)).toEqual([]);
  }, 60_000);
});
