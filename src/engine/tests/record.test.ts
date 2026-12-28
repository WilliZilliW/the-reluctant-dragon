import { describe, expect, it } from 'vitest';
import { type PlayRecord, Recorder, readRecords, writtenReport } from '../core/record';
import { newGame, perform } from '../core/rules';
import type { SaveStore } from '../core/save';
import type { Action, GameState } from '../core/types';
import { type RoomFlags, room } from './room/room';

const shelf = (room = Number.POSITIVE_INFINITY): SaveStore & { all: Map<string, string> } => {
  const all = new Map<string, string>();
  return {
    all,
    getItem: (key) => all.get(key) ?? null,
    setItem: (key, value) => {
      if (value.length > room) throw new Error('full');
      all.set(key, value);
    },
    removeItem: (key) => void all.delete(key),
  };
};
const click = (hotspot: string): Action => ({ type: 'click', hotspot });

describe('what a player does is written down', () => {
  it('in order, with the time since the beginning', () => {
    let now = 5000;
    const record = new Recorder(room, shelf(), () => now);
    record.begin(newGame(room).state, 'new');
    now = 9000;
    record.did(click('lamp'));
    record.missed(100.4, 200.6);
    record.remark('  Dark. ');
    record.remark('  ');
    const { game, version, entries } = JSON.parse(record.file) as PlayRecord;
    expect([game, version]).toEqual([room.id, room.version]);
    expect(entries.slice(1)).toEqual([
      { at: 4000, do: click('lamp') },
      { at: 4000, miss: [100, 201] },
      { at: 4000, remark: 'Dark.' },
    ]);
  });

  it('and goes on after the page has been closed, in pieces', () => {
    const store = shelf();
    let now = 0;
    const first = new Recorder(room, store, () => now);
    for (let i = 0; i < 150; i++) first.did(click('lamp'));
    now = 1000;
    const second = new Recorder(room, store, () => now);
    for (let i = 0; i < 80; i++) second.did(click('door'));
    const { entries } = JSON.parse(second.file) as PlayRecord;
    expect(entries.length).toBe(230);
    expect(entries.at(-1)).toEqual({ at: 1000, do: click('door') });
    expect(store.all.size).toBe(4);
    second.clear();
    expect([store.all.size, JSON.parse(second.file).entries]).toEqual([0, []]);
  });

  it('and a browser without room for it does not stop the game', () => {
    const record = new Recorder(room, shelf(10));
    expect(() => record.did(click('lamp'))).not.toThrow();
  });
});

/** Somebody who does these things, with the seconds before each. */
function played(...steps: [seconds: number, what: Action | { hint: string } | { miss: [number, number] }][]) {
  let state: GameState<RoomFlags> = newGame(room).state;
  let at = 0;
  const entries: PlayRecord<RoomFlags>['entries'] = [{ at, begin: 'new', state }];
  for (const [seconds, what] of steps) {
    at += seconds * 1000;
    if ('type' in what) {
      entries.push({ at, do: what });
      state = perform(room, state, what).state;
    } else entries.push({ at, ...what });
  }
  return { game: room.id, version: room.version, entries };
}

describe('what players did tells', () => {
  const chest: [number, Action][] = [
    [10, click('chest')],
    [5, click('lock')],
  ];
  const one = played(...chest, [100, { hint: 'chest' }], [150, click('lock')], [20, { miss: [500, 500] }]);
  const other = played(...chest, [4, { miss: [510, 490] }], [4000, click('lock')]);

  it('where they got stuck, with what and how long', () => {
    const { stuck, players, problems } = readRecords(room, [one, other]);
    expect(players.map(({ end, hints }) => [end, hints])).toEqual([
      ['stopped in chest', 1],
      ['stopped in chest', 0],
    ]);
    // Whoever is away for an hour is not stuck for an hour.
    expect(stuck.map(({ player, minutes }) => [player, minutes])).toEqual([
      [2, 5.3],
      [1, 4.8],
    ]);
    expect(stuck[1]).toMatchObject({ places: ['room', 'chest'], open: ['The chest is locked'] });
    expect(stuck[1]?.tries).toEqual([
      ['lock', 2],
      ['chest', 1],
    ]);
    expect(problems).toMatchObject([{ title: 'The chest is locked', met: 2, solved: 0, hints: 1 }]);
  });

  it('where they expected something', () => {
    expect(readRecords(room, [one, other]).misses).toEqual([
      { place: 'chest', at: [505, 495], clicks: 2, players: 2 },
    ]);
  });

  it('and goes on when the game has changed since', () => {
    const old = { ...one, entries: [...one.entries, { at: 1e6, do: click('stove') }] };
    const report = readRecords(room, [old, { ...other, game: 'another' }]);
    expect(report.players.length).toBe(1);
    expect(report.lost.length).toBe(2);
    expect(writtenReport(report)).toContain('## Could not be followed');
  });
});
