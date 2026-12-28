import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { apart } from '../core/apart';
import { emphasis } from '../core/emphasis';
import { explore } from '../core/explore';
import { hintEntries } from '../core/hints';
import { readingTime } from '../core/length';
import { person } from '../core/person';
import {
  canCombine,
  hotspotsFor,
  newGame,
  perform,
  possibleActions,
  talkOptions,
  triedOptions,
} from '../core/rules';
import { type SaveStore, saveSlot } from '../core/save';
import { DEFAULT_SETTINGS, loadSettings, storeSettings } from '../core/settings';
import type { Action, GameState, Turn } from '../core/types';
import type { Presentation } from '../play';
import { missingOnStage } from '../view/staged';
import { hardToHit } from '../view/targets';
import { type RoomFlags, room } from './room/room';

function memory(): SaveStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

function stateAfter(...actions: Action[]): GameState<RoomFlags> {
  return actions.reduce((state, a) => perform(room, state, a).state, newGame(room).state);
}

const click = (hotspot: string): Action => ({ type: 'click', hotspot });
const toCoin = [click('lamp'), click('chest'), click('lock'), click('coin')];

describe('rules', () => {
  it('starts with the opening lines', () => {
    expect(newGame(room).effects.map((e) => e.type)).toEqual(['say', 'say']);
  });

  it('never changes the old state', () => {
    const before = newGame(room).state;
    const copy = structuredClone(before);
    perform(room, before, click('lamp'));
    expect(before).toEqual(copy);
  });

  it('shows a change before the line that comes after it', () => {
    const { effects } = perform(room, newGame(room).state, click('lamp'));
    expect(effects.map((e) => e.type)).toEqual(['show', 'cue', 'say']);
    expect(effects[0]).toMatchObject({ state: { variant: 'night', flags: { lamp: true } } });
  });

  it('shows a hotspot only in its view, variant and situation', () => {
    const ids = (s: GameState<RoomFlags>) => hotspotsFor(room, s).map((h) => h.id);
    expect(ids(stateAfter())).toEqual(['lamp', 'chest', 'guard']);
    expect(ids(stateAfter(click('lamp')))).toEqual(['lamp', 'chest']);
    expect(ids(stateAfter(click('chest')))).toEqual(['lock']);
  });

  it('gives varied replies in order and stays on the last one', () => {
    let state = stateAfter(click('chest'));
    const lines = [1, 2, 3].map(() => {
      const result = perform(room, state, click('lock'));
      state = result.state;
      return result.effects.find((e) => e.type === 'say')?.line.text;
    });
    expect(lines).toEqual(['Shut.', lines[1], lines[1]]);
  });

  it('marks what matters, so that it is not taken for one more reply', () => {
    const lamp = room.hotspots.find((h) => h.id === 'lamp');
    if (!lamp) throw new Error('No lamp');
    const spoken = {
      ...room,
      hotspots: [
        {
          ...lamp,
          click: (turn: Parameters<typeof lamp.click>[0]) => {
            turn.vary('lamp', [['Dust.', apart('It is warm.')]]);
            turn.tell('Somebody was here.');
          },
        },
      ],
    };
    expect(perform(spoken, newGame(room).state, click('lamp')).effects).toEqual([
      { type: 'say', line: { text: 'Dust.' } },
      { type: 'say', line: { text: 'It is warm.', apart: true } },
      { type: 'say', line: { text: 'Somebody was here.', apart: true } },
    ]);
  });

  it('says why an item cannot be used now', () => {
    const night = stateAfter(...toCoin);
    const result = perform(room, night, { type: 'look', item: 'coin' });
    expect(result.effects).toEqual([{ type: 'say', line: { text: 'Too dark to find it in the pocket.' } }]);
  });

  it('refuses actions that are not available', () => {
    expect(() => perform(room, stateAfter(), click('coin'))).toThrow('not available');
    expect(() => perform(room, stateAfter(), { type: 'look', item: 'coin' })).toThrow('not carried');
    expect(() => perform(room, stateAfter(), { type: 'do', name: 'back' })).toThrow('not available');
  });
});

describe('conversations', () => {
  it('offers only options that fit the situation', () => {
    const talking = stateAfter(click('guard'));
    expect(talkOptions(room, talking).map((o) => o.text)).toHaveLength(3);
    const later = stateAfter(
      click('lamp'),
      click('chest'),
      click('lock'),
      { type: 'do', name: 'back' },
      click('lamp'),
      click('guard'),
    );
    expect(talkOptions(room, later).map((o) => o.text)).toEqual(['May I leave?', 'Nothing.']);
  });

  it('follows the options and ends', () => {
    const asked = stateAfter(click('guard'), { type: 'choose', option: 1 });
    expect(asked.talk).toEqual({ id: 'guard', node: 'chest' });
    expect(perform(room, asked, { type: 'choose', option: 0 }).state.talk).toBeNull();
  });
});

describe('answers that have been tried', () => {
  const guard = click('guard');
  const choose = (option: number): Action => ({ type: 'choose', option });
  const again = (def: typeof room) => {
    let { state } = newGame(def);
    for (const action of [guard, choose(1), choose(0), guard]) state = perform(def, state, action).state;
    return state;
  };

  it('are marked if the game wants that', () => {
    const def = { ...room, marksTried: true };
    expect(triedOptions(def, again(def))).toEqual([false, true, false]);
    // An option that is no longer there does not move the marks of the others.
    const open = { ...again(def), flags: { ...again(def).flags, chest: 'open' as const } };
    expect(triedOptions(def, open)).toEqual([false, false]);
  });

  it('leave no trace otherwise', () => {
    expect(triedOptions(room, again(room))).toEqual([]);
    expect(again(room).counts).toEqual({});
  });
});

describe('two carried items', () => {
  const thing = (name: string) => ({ name, look: () => {} });
  const both: GameState<RoomFlags> = { ...newGame(room).state, items: ['coin', 'glue', 'hat'] };
  const def = {
    ...room,
    items: {
      ...room.items,
      glue: { ...thing('glue'), use: { coin: (turn: Turn<RoomFlags>) => turn.say('It sticks.') } },
      hat: thing('hat'),
    },
  };
  const said = (item: string, on: string, variant = 'day') =>
    perform(def, { ...both, variant }, { type: 'combine', item, on }).effects.map((e) =>
      e.type === 'say' ? e.line.text : '',
    );

  it('have a reply, whichever is in the hand', () => {
    expect(said('coin', 'glue')).toEqual(['It sticks.']);
    expect(said('glue', 'coin')).toEqual(['It sticks.']);
  });

  it('cannot be combined when one of them cannot be used', () => {
    expect(said('glue', 'coin', 'night')).toEqual(['Too dark to find it in the pocket.']);
  });

  it('are used on each other only when they are meant to be', () => {
    const pairs = possibleActions(def, both).flatMap((a) =>
      a.type === 'combine' ? [`${a.item}+${a.on}`] : [],
    );
    expect(pairs).toEqual(['coin+glue', 'glue+coin']);
    expect([canCombine(def, both, 'glue', 'coin'), canCombine(def, both, 'hat', 'glue')]).toEqual([
      true,
      false,
    ]);
    expect(() => perform(def, both, { type: 'combine', item: 'hat', on: 'glue' })).toThrow('combined');
    expect(() => perform(def, both, { type: 'combine', item: 'glue', on: 'glue' })).toThrow('combined');
  });
});

describe('explore', () => {
  const result = explore(room, (s) => s.flags.free);

  it('finds no dead ends and no silent actions', () => {
    expect(result.deadEnds).toEqual([]);
    expect(result.silent).toEqual([]);
  });

  it('finds the way out', () => {
    expect(result.shortest?.at(-1)).toEqual(click('door'));
  });

  it('notices a dead end', () => {
    const broken = structuredCloneDef();
    const chest = broken.hotspots.find((h) => h.id === 'coin');
    if (chest) chest.click = (turn) => turn.set({ coin: 'taken' });
    expect(explore(broken, (s) => s.flags.free).deadEnds.length).toBeGreaterThan(0);
  });

  function structuredCloneDef() {
    return { ...room, hotspots: room.hotspots.map((h) => ({ ...h })) };
  }
});

describe('hints', () => {
  it('shows only problems the player has met', () => {
    expect(hintEntries(room, stateAfter())).toEqual([]);
    expect(hintEntries(room, stateAfter(click('chest'))).map((h) => h.id)).toEqual(['chest']);
  });

  it('gives one line at a time and marks the answer', () => {
    const hint: Action = { type: 'hint', topic: 'chest' };
    const [entry] = hintEntries(room, stateAfter(click('chest'), hint, hint));
    expect(entry?.shown).toHaveLength(2);
    expect(entry?.nextIsAnswer).toBe(true);
    const [done] = hintEntries(room, stateAfter(click('chest'), hint, hint, hint, hint));
    expect(done?.shown).toHaveLength(3);
    expect(done?.more).toBe(false);
  });
});

describe('saves', () => {
  it('comes back exactly as it was', () => {
    const slot = saveSlot(room, memory());
    const state = stateAfter(...toCoin);
    slot.write(state);
    expect(slot.read()).toEqual(state);
  });

  it('updates an old save', () => {
    const store = memory();
    const { met: _, ...old } = stateAfter(click('lamp')).flags;
    const file = { game: room.id, version: 1, state: { ...stateAfter(click('lamp')), flags: old } };
    store.setItem('test-room.save.auto', JSON.stringify(file));
    expect(saveSlot(room, store).read()?.flags).toMatchObject({ lamp: true, met: false });
  });

  it.each([
    ['broken text', '{'],
    ['another game', JSON.stringify({ game: 'other', version: 2, state: stateAfter() })],
    ['a newer version', JSON.stringify({ game: room.id, version: 9, state: stateAfter() })],
    ['a missing part', JSON.stringify({ game: room.id, version: 2, state: { view: 'room' } })],
    [
      'an unknown item',
      JSON.stringify({ game: room.id, version: 2, state: { ...stateAfter(), items: ['sword'] } }),
    ],
  ])('refuses %s but keeps a copy', (_, raw) => {
    const store = memory();
    store.setItem('test-room.save.auto', raw);
    expect(saveSlot(room, store).read()).toBeUndefined();
    expect(store.data.get('test-room.save.auto.unreadable')).toBe(raw);
  });

  it('plays on when storage is switched off', () => {
    const fail = () => {
      throw new Error('denied');
    };
    const slot = saveSlot(room, { getItem: fail, setItem: fail, removeItem: fail });
    expect(slot.write(stateAfter())).toBe(false);
    expect(slot.read()).toBeUndefined();
    expect(() => slot.clear()).not.toThrow();
  });
});

describe('settings', () => {
  it('are remembered, and nonsense is ignored', () => {
    const store = memory();
    storeSettings('x', store, { ...DEFAULT_SETTINGS, soft: true, volume: 0.3 });
    expect(loadSettings('x', store)).toMatchObject({ soft: true, volume: 0.3 });
    store.setItem('x.settings', JSON.stringify({ volume: 7, soft: 'yes', textSize: 3, captions: false }));
    expect(loadSettings('x', store)).toEqual({ ...DEFAULT_SETTINGS, captions: false });
  });
});

describe('hotspots', () => {
  const { visited } = explore(room, (s) => s.flags.free);

  it('are easy to hit in the test room', () => expect(hardToHit(room, visited)).toEqual([]));

  it('are reported when they are small, outside or covered', () => {
    const lamp = room.hotspots.find((h) => h.id === 'lamp');
    if (!lamp) throw new Error('No lamp');
    const at = (id: string, x: number, y: number, size: number) => ({
      ...lamp,
      id,
      area: { x, y, w: size, h: size },
    });
    const spots = [
      at('tiny', 100, 100, 40),
      at('gone', 1900, 100, 100),
      at('under', 600, 600, 100),
      at('over', 590, 590, 200),
      at('behind the buttons', 1700, 975, 100),
    ];
    expect(hardToHit({ ...room, hotspots: spots }, [newGame(room).state])).toEqual([
      'tiny is only 40 x 40',
      'gone is outside',
      'under is mostly covered: 0 square units free',
      'behind the buttons is mostly covered: 0 square units free',
    ]);
  });
});

describe('the stage and the rules', () => {
  const lamp = room.hotspots.find((h) => h.id === 'lamp') as (typeof room.hotspots)[number];
  const here = (id: string, on: string, stand?: { x: number; y: number; move?: string }) => ({
    ...lamp,
    id,
    on,
    stand,
    area: { x: -90, y: -300, w: 180, h: 300 },
  });
  const def = {
    ...room,
    hotspots: [
      here('hat', 'ghost'),
      here('other', 'other', { x: 300, y: 200 }),
      here('friend', 'friend', { x: 300, y: 900, move: 'swims' }),
    ],
  };
  const show: Presentation<RoomFlags> = {
    title: 'Stage',
    hero: 'hero',
    bodies: { hero: person(), nobody: person() },
    floor: () => ({
      area: [
        [0, 1080],
        [0, 700],
        [1920, 700],
        [1920, 1080],
      ],
    }),
    cast: () => [
      { id: 'hero', x: 1000, y: 900 },
      { id: 'friend', x: 712, y: 892, follows: { who: 'cat' } },
      { id: 'other', x: 720, y: 900 },
    ],
    loops: () => ({ rain: 1 }),
    cues: { storm: () => {} },
  };
  const visited = [newGame(def).state];

  it('are compared, and everything that is missing is told', () => {
    expect(missingOnStage(def, show, { visited, cues: new Set(['thunder']) }).sort()).toEqual(
      [
        'friend follows cat, who is not in room',
        'hat follows ghost, who is not in room',
        'hero: no move swims',
        'nobody has made the cue thunder',
        'other: the hero can not stand at 300, 200 in room',
        'the body of nobody is never seen',
        'the cue storm is never seen',
        'there is no sound rain, for the background of room',
      ].sort(),
    );
  });

  it('tell of a line without its sound, and take a sound for a cue', () => {
    const found = { visited, cues: new Set(['thunder']), sounds: new Set(['splash', 'thunder']) };
    const cover = { view: 'room', cast: [{ id: 'hero', x: 100, y: 900, move: 'flies' }] };
    const told = missingOnStage(def, { ...show, sounds: { thunder: { urls: [] } }, cover }, found);
    expect(told).toContain('there is no sound splash, for a line');
    expect(told).toContain('hero: no move flies');
    expect(told.filter((one) => one.includes('thunder'))).toEqual([]);
  });

  it('may be partly outside the picture with somebody who is, if enough of them is left', () => {
    const at = (x: number): typeof show => ({ ...show, cast: () => [{ id: 'friend', x, y: 900 }] });
    expect(hardToHit(def, visited, at(0))).toEqual([]);
    expect(hardToHit(def, visited, at(-500))).toEqual([expect.stringMatching(/^friend is outside/)]);
  });

  it('tell who stands so far behind somebody else that nobody can click them', () => {
    expect(hardToHit(def, visited, show)).toEqual([expect.stringMatching(/^friend is mostly covered/)]);
    expect(hardToHit(def, visited)).toEqual([]);
  });
});

describe('the engine stands alone', () => {
  const root = resolve(import.meta.dirname, '..');
  const files = ['play.ts', 'engine.css', ...['core', 'view'].flatMap((folder) => within(folder))];

  function within(folder: string): string[] {
    return readdirSync(join(root, folder), { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.(ts|css)$/.test(f))
      .map((f) => join(folder, f));
  }

  it('has files to check', () => expect(files.length).toBeGreaterThan(10));

  it.each(files)('%s imports nothing from outside', (file) => {
    const text = readFileSync(join(root, file), 'utf8');
    for (const [, named, bare, loaded] of text.matchAll(
      /^(?:import|export)\b[^'"=(]*?\bfrom\s*['"]([^'"]+)['"]|^import\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]/gm,
    )) {
      const target = named ?? bare ?? loaded ?? '';
      if (target === 'phaser') continue;
      expect(target.startsWith('.')).toBe(true);
      // Neither above the engine nor into its tests and tools.
      expect(files.map((f) => f.replace(/\.ts$/, ''))).toContain(
        relative(root, resolve(root, file, '..', target)),
      );
    }
  });
});

describe('text that goes on by itself', () => {
  it('leaves ample time to read', () => {
    // Fifteen letters in a second is an ordinary speed for subtitles.
    for (const text of ['No.', 'x'.repeat(60), 'x'.repeat(200)])
      expect(readingTime(text)).toBeGreaterThan(1000 + (text.length / 15) * 960);
  });
});

describe('emphasis', () => {
  it('finds the words between stars, and leaves other stars alone', () => {
    expect(emphasis('I *am* a tree.')).toEqual(['I ', 'am', ' a tree.']);
    expect(emphasis('*Klaus.* You must *not at all* go.')).toEqual([
      '',
      'Klaus.',
      ' You must ',
      'not at all',
      ' go.',
    ]);
    expect(emphasis('2 * 3 * 4, and 5*')).toEqual(['2 * 3 * 4, and 5*']);
    expect(emphasis('Nothing here.')).toEqual(['Nothing here.']);
  });
});

describe('what a presentation is made of', () => {
  it('can be loaded without a browser, so that the tests of a game can look at it', async () => {
    const { painted } = await import('../view/painted');
    const { plainLook } = await import('../view/look');
    await import('../view/plain');
    await import('../view/staged');
    expect(painted).toBeTypeOf('function');
    expect(plainLook().passes).toEqual(['picture']);
  });
});
