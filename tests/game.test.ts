import { describe, expect, it } from 'vitest';
import { missingInBody } from '../src/engine/core/body';
import { explore } from '../src/engine/core/explore';
import { person } from '../src/engine/core/person';
import { review } from '../src/engine/core/review';
import { hotspotsFor, perform, situation } from '../src/engine/core/rules';
import type { Action } from '../src/engine/core/types';
import { onFloor } from '../src/engine/core/walk';
import { hardToHit } from '../src/engine/view/targets';
import { game } from '../src/game/game';
import type { State } from '../src/game/state';
import { written } from '../src/game/wrong';
import { cues } from '../src/show/cues';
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
    const { boy = person(), ...others } = presentation.bodies ?? {};
    expect(
      missingInBody(
        boy,
        game.hotspots.flatMap(({ stand }) => stand?.move ?? []),
      ),
    ).toEqual([]);
    for (const body of Object.values(others)) expect(missingInBody(body)).toEqual([]);
  });

  it('has somebody in the picture for every place that follows somebody', () => {
    for (const state of all.visited) {
      const there = new Set(presentation.cast?.(state).map(({ id }) => id));
      for (const { id, on } of hotspotsFor(game, state))
        if (on) expect(there.has(on), `${id} follows ${on}, who is not there in ${state.variant}`).toBe(true);
    }
  });

  it('shows every cue that the story asks for', () => {
    for (const cue of all.cues) expect(Object.keys(cues)).toContain(cue);
    for (const cue of Object.keys(cues)) expect([...all.cues]).toContain(cue);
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
    for (const mend of [{ type: 'use', item: 'poem', hotspot: 'fight dragon' }] as Action[])
      expect(does('fight', { type: 'click', hotspot: 'fight heap' }, mend).flags.round).toBe(2);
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
});
