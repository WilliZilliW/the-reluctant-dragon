import { describe, expect, it } from 'vitest';
import { explore } from '../core/explore';
import { canCombine, drawn, newGame, perform, possibleActions, verbsFor } from '../core/rules';
import { type SaveStore, saveSlot } from '../core/save';
import type { Action, GameDef, GameState } from '../core/types';
import { hardToHit } from '../view/targets';
import { Tongue } from '../view/tongue';
import { type WorkshopFlags, workshop } from './room/workshop';

type State = GameState<WorkshopFlags>;

const start = newGame(workshop).state;
const stateAfter = (...actions: Action[]): State =>
  actions.reduce((state, action) => perform(workshop, state, action).state, start);
const said = (state: State, action: Action) =>
  perform(workshop, state, action).effects.flatMap((e) => (e.type === 'say' ? [e.line.text] : []));

const click = (hotspot: string): Action => ({ type: 'click', hotspot });
const combine = (item: string, on: string): Action => ({ type: 'combine', item, on });

describe('recipes', () => {
  it('make something out of three things, whichever is used on which', () => {
    for (const [item, on] of [
      ['oil', 'wick'],
      ['cup', 'oil'],
      ['wick', 'cup'],
    ] as const)
      expect(stateAfter(combine(item, on)).items.toSorted()).toEqual(['lamp', 'match']);
  });

  it('put what comes of them where the thing was that the other one was used on', () => {
    expect(stateAfter(combine('oil', 'cup')).items).toEqual(['match', 'lamp']);
    expect(stateAfter(combine('cup', 'oil')).items).toEqual(['lamp', 'match']);
  });

  it('can be too early, and say so', () => {
    const open = stateAfter(combine('oil', 'cup'), click('box'));
    expect(said(open, combine('match', 'lamp'))).toEqual(['Not beside an open box of shavings.']);
    expect(perform(workshop, open, combine('match', 'lamp')).state.items).toEqual(open.items);
    const shut = perform(workshop, open, click('box')).state;
    expect(said(shut, combine('match', 'lamp'))).toEqual(['It burns.']);
  });

  it('do not exist while a part is missing and nothing is said about it', () => {
    const def: GameDef<WorkshopFlags> = {
      ...workshop,
      start: () => ({ ...workshop.start(), items: ['oil', 'wick'] }),
    };
    const { state } = newGame(def);
    expect(canCombine(def, state, 'oil', 'wick')).toBe(false);
    expect(possibleActions(def, state).some((a) => a.type === 'combine')).toBe(false);
  });

  it('keep what is not used up, and use up as many as they need', () => {
    const def: GameDef<WorkshopFlags> = {
      ...workshop,
      start: () => ({ ...workshop.start(), items: ['wick', 'match'] }),
      opening: (turn) => turn.give('coin', 3),
      recipes: [
        { of: ['coin', 'match'], makes: 'ring', keeps: ['match'], needs: { coin: 3 }, run: () => {} },
        { of: ['coin', 'wick'], makes: 'spring', needs: { coin: 2 }, run: () => {} },
      ],
    };
    const { state } = newGame(def);
    // All three are gone, so the ring takes their place.
    expect(perform(def, state, combine('match', 'coin')).state).toMatchObject({
      items: ['wick', 'match', 'ring'],
      amounts: {},
    });
    // One coin is left and stays where it was.
    expect(perform(def, state, combine('wick', 'coin')).state.items).toEqual(['spring', 'match', 'coin']);
  });
});

describe('amounts', () => {
  const rich = stateAfter(click('shelf'));

  it('are counted, and go down', () => {
    expect(rich.amounts).toEqual({ coin: 3 });
    const poorer = perform(workshop, rich, { type: 'use', item: 'coin', hotspot: 'mate' }).state;
    expect(poorer.items).toContain('coin');
    expect(poorer.amounts).toEqual({});
    expect(said(poorer, { type: 'use', item: 'coin', hotspot: 'mate' })).toEqual([
      'Two of them, or nothing.',
    ]);
  });

  it('are not kept for things that are there only once', () => {
    const def: GameDef<WorkshopFlags> = {
      ...workshop,
      opening: (turn) => {
        turn.give('ring', 5);
        turn.give('ring');
      },
    };
    const { state } = newGame(def);
    expect([state.items.filter((i) => i === 'ring').length, state.amounts]).toEqual([1, {}]);
  });
});

describe('verbs', () => {
  it('are offered in the order of the game', () => {
    const box = workshop.hotspots.find((h) => h.id === 'box');
    expect(verbsFor(workshop, start, box ?? {}).map((v) => v.label)).toEqual(['Look at', 'Push', 'Smell']);
  });

  it('that have no other reply are offered only where there is something to do', () => {
    const def: GameDef<WorkshopFlags> = { ...workshop, verbs: { smell: { label: 'Smell' } } };
    const verbs = possibleActions(def, start).filter((a) => a.type === 'handle' || a.type === 'verb');
    // The box can be looked at also when looking is not in the list.
    expect(verbs).toEqual([
      { type: 'verb', verb: 'look', hotspot: 'box' },
      { type: 'handle', verb: 'smell', item: 'cup' },
    ]);
    expect(() => perform(def, start, { type: 'verb', verb: 'smell', hotspot: 'box' })).toThrow('smell');
  });

  it('have replies of their own, and one for everything else', () => {
    const look = (hotspot: string) => said(start, { type: 'verb', verb: 'look', hotspot });
    expect([look('box'), look('shelf')]).toEqual([['Made of oak.'], ['Just a shelf.']]);
    const smell = (item: string) => said(start, { type: 'handle', verb: 'smell', item });
    expect([smell('cup'), smell('oil')]).toEqual([['Coffee, long ago.'], ['Dust.']]);
  });
});

describe('a thing used where it does nothing', () => {
  it('is answered by the place, then by the thing, then by the game', () => {
    const use = (item: string, hotspot: string) => said(start, { type: 'use', item, hotspot });
    expect(use('oil', 'box')).toEqual(['It does not go into the box.']);
    // The box leaves the cup to the cup.
    expect(use('cup', 'box')).toEqual(['There is nothing to pour on the box.']);
    expect(use('oil', 'shelf')).toEqual(['No use for the oil there, says the shelf.']);
  });
});

describe('containers', () => {
  const open = stateAfter(click('drawer'));
  const act = (state: State, ...actions: Action[]) =>
    actions.reduce((now, action) => perform(workshop, now, action).state, state);

  it('leave nothing else to do while one is open', () => {
    expect(new Set(possibleActions(workshop, open).map((a) => a.type))).toEqual(
      new Set(['take', 'put', 'look', 'shut']),
    );
    expect(act(open, { type: 'shut' }).box).toBeNull();
  });

  it('give all there is of a thing, and take it back', () => {
    const taken = act(open, { type: 'take', item: 'nut' });
    expect([taken.items.at(-1), taken.amounts.nut, taken.boxes.drawer]).toEqual(['nut', 2, { note: 1 }]);
    const back = act(taken, { type: 'put', item: 'nut' });
    expect([back.items, back.amounts, back.boxes.drawer]).toEqual([start.items, {}, { nut: 2, note: 1 }]);
    // A look at what lies in there.
    expect(said(open, { type: 'look', item: 'note' })).toEqual(['It says: put things back.']);
  });

  it('can be full, and can refuse something', () => {
    expect(said(open, { type: 'put', item: 'oil' })).toEqual(['It would leak.']);
    const full = act(open, { type: 'put', item: 'cup' });
    expect(said(full, { type: 'put', item: 'wick' })).toEqual(['The drawer is full.']);
  });

  it('can not fill the pockets above what they hold', () => {
    const heavy = act(start, click('shelf'), click('drawer'), { type: 'take', item: 'nut' });
    expect(heavy.items.length).toBe(11);
    expect(said(heavy, { type: 'take', item: 'note' })).toEqual(['My pockets are full.']);
    const def = { ...workshop, start: () => ({ ...workshop.start(), items: Object.keys(workshop.items) }) };
    expect(() => perform(def, newGame(def).state, click('shelf'))).not.toThrow();
  });
});

describe('what was ever carried', () => {
  it('is known when it is gone', () => {
    const lit = stateAfter(combine('oil', 'cup'));
    expect([lit.had.includes('wick'), lit.had.includes('lamp'), lit.had.includes('ring')]).toEqual([
      true,
      true,
      false,
    ]);
  });
});

describe('varied replies', () => {
  const run = (mode: 'stay' | 'again' | 'chance', times: number) => {
    const def: GameDef<WorkshopFlags> = {
      ...workshop,
      useAnything: (turn) => turn.vary('x', ['a', 'b', 'c', 'd'], mode),
    };
    let { state } = newGame(def);
    return Array.from({ length: times }, () => {
      const result = perform(def, state, { type: 'use', item: 'oil', hotspot: 'shelf' });
      state = result.state;
      return result.effects.flatMap((e) => (e.type === 'say' ? [e.line.text] : [])).join();
    }).join('');
  };

  it('stay on the last one, or begin again', () => {
    expect([run('stay', 6), run('again', 6)]).toEqual(['abcddd', 'abcdab']);
  });

  it('come by lot, all of them before any comes again, and never the same twice in a row', () => {
    const drawnReplies = run('chance', 40);
    for (let i = 0; i < 40; i += 4) expect([...drawnReplies.slice(i, i + 4)].sort().join('')).toBe('abcd');
    expect(drawnReplies).not.toMatch(/(.)\1/);
    expect(new Set(drawnReplies.match(/..../g)).size).toBeGreaterThan(3);
    for (const of of [1, 2, 3, 5]) {
      const all = Array.from({ length: 60 }, (_, i) => drawn(`y${of}`, i, of));
      expect(new Set(all).size).toBe(of);
      if (of > 1) expect(all.some((n, i) => n === all[i + 1])).toBe(false);
    }
  });
});

describe('a save from an earlier version', () => {
  it('gets what it lacks, and keeps what it has', () => {
    const data = new Map<string, string>();
    const store: SaveStore = {
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => void data.set(k, v),
      removeItem: (k) => void data.delete(k),
    };
    const slot = saveSlot(workshop, store);
    slot.write(stateAfter(click('shelf')));
    const key = [...data.keys()][0] as string;
    const file = JSON.parse(data.get(key) as string);
    for (const name of ['amounts', 'had', 'boxes', 'box']) delete file.state[name];
    delete file.state.flags.paid;
    data.set(key, JSON.stringify(file));
    const read = slot.read();
    expect(read).toMatchObject({
      flags: { shelf: 'bare', paid: false },
      amounts: {},
      boxes: { drawer: { nut: 2, note: 1 } },
      box: null,
    });
    expect(read?.had).toEqual(read?.items);
  });
});

describe('the workshop', () => {
  it('can always be finished, and always answers', () => {
    // Without the drawer, which holds any three things in any order.
    const def = { ...workshop, hotspots: workshop.hotspots.filter((h) => h.id !== 'drawer') };
    const result = explore(def, (s) => s.flags.lit);
    expect(result.deadEnds).toEqual([]);
    expect(result.silent).toEqual([]);
    expect(hardToHit(workshop, result.visited)).toEqual([]);
  });
});

it('puts names into the words of the engine', () => {
  const tongue = new Tongue({ giveTo: 'Give {item} to: {on}' });
  expect(tongue.word('giveTo', { item: 'coin', on: 'Mate' })).toBe('Give coin to: Mate');
});
