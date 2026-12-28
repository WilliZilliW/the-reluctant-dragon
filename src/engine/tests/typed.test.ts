import { expect, test } from 'vitest';
import { newGame, perform } from '../core/rules';
import { type Lexicon, understand } from '../core/typed';
import type { GameDef } from '../core/types';
import { WORDS } from '../view/words';

type Flags = { open: boolean };
const area = { x: 0, y: 0, w: 100, h: 100 };
const spot = (id: string, label: string, more: object = {}) => ({
  id,
  view: 'room',
  area,
  label,
  kind: 'act' as const,
  click: () => {},
  ...more,
});
const game: GameDef<Flags> = {
  id: 'typed',
  version: 1,
  start: () => ({
    view: 'room',
    variant: 'day',
    flags: { open: false },
    items: ['key', 'rope', 'hook', 'cup'],
  }),
  verbs: {
    look: { label: 'Look at' },
    smell: { label: 'Smell', also: 'sniff' },
    push: { label: 'Push', other: (t) => t.say('It does not move.') },
  },
  hotspots: [
    spot('door', 'red door', { verbs: { look: () => {}, smell: () => {} }, does: 'Unlock' }),
    spot('gate', 'yard door'),
    spot('coin', 'silver coin', { kind: 'take', also: 'money' }),
    spot('ann', 'old Ann', { person: true, also: 'woman|lady' }),
  ],
  items: {
    key: { name: 'door key', look: () => {} },
    rope: { name: 'rope', look: () => {}, use: { hook: () => {} } },
    hook: { name: 'iron hook', look: () => {} },
    cup: { name: 'cup', look: () => {}, verbs: { smell: () => {} } },
  },
  hints: [],
  useAnything: () => {},
};
const lexicon = {
  look: WORDS.typeLook,
  take: WORDS.typeTake,
  go: WORDS.typeGo,
  use: WORDS.typeUse,
  act: WORDS.typeAct,
  skip: WORDS.typeSkip,
} satisfies Lexicon;
const { state } = newGame(game);
const reads = (text: string) => understand(game, state, text, lexicon);
const click = (hotspot: string) => ({ action: { type: 'click', hotspot } });

test.each([
  ['open the red door', click('door')],
  ['Unlock red door!', click('door')],
  ['red', click('door')],
  ['talk to Ann', click('ann')],
  ['please talk to the old lady', click('ann')],
  ['go to the yard', click('gate')],
  ['take the coin', click('coin')],
  ['pick up the money', click('coin')],
  ['look at the red door', { action: { type: 'verb', verb: 'look', hotspot: 'door' } }],
  ['examine yard door', click('gate')],
  ['sniff the red door', { action: { type: 'verb', verb: 'smell', hotspot: 'door' } }],
  ['push Ann', { action: { type: 'verb', verb: 'push', hotspot: 'ann' } }],
  ['look at the cup', { action: { type: 'look', item: 'cup' } }],
  ['cup', { action: { type: 'look', item: 'cup' } }],
  ['smell the cup', { action: { type: 'handle', verb: 'smell', item: 'cup' } }],
  ['use the rope', { hold: 'rope' }],
  ['use the door key on the red door', { action: { type: 'use', item: 'key', hotspot: 'door' } }],
  ['unlock the red door with the key', { action: { type: 'use', item: 'key', hotspot: 'door' } }],
  ['give the cup to Ann', { action: { type: 'use', item: 'cup', hotspot: 'ann' } }],
  ['tie the rope to the hook', { action: { type: 'combine', item: 'rope', on: 'hook' } }],
  ['use the rope with the cup', { not: 'cup' }],
  ['look around', { around: true }],
  ['take Ann', { not: 'old Ann' }],
  ['smell Ann', { not: 'old Ann' }],
  ['dance with Ann', { unknown: 'dance' }],
  ['look at the moon', { unknown: 'moon' }],
  ['', { unknown: '' }],
])('%s', (text, meant) => {
  expect(reads(text)).toEqual(meant);
});

test('it asks which one is meant', () => {
  expect(reads('open the door')).toEqual({ which: ['door key', 'red door', 'yard door'] });
});

test('the names and the words are those of the language of the player', () => {
  const finnish: Record<string, string> = {
    'red door': 'punainen ovi',
    'Look at': 'Katso',
    'door key': 'avain',
  };
  const words = { ...lexicon, act: 'avaa|sulje', use: 'käytä', skip: 'se|tuo' };
  const say = (text: string) => finnish[text] ?? text;
  expect(understand(game, state, 'Avaa ovi', words, say)).toEqual(click('door'));
  expect(understand(game, state, 'katso punainen ovi', words, say)).toEqual({
    action: { type: 'verb', verb: 'look', hotspot: 'door' },
  });
  expect(understand(game, state, 'KAYTA avain punainen ovi', words, say)).toEqual({
    action: { type: 'use', item: 'key', hotspot: 'door' },
  });
});

test('whatever is understood can be done', () => {
  for (const text of [
    'open the red door',
    'push Ann',
    'smell the cup',
    'give the cup to Ann',
    'tie rope to hook',
  ]) {
    const meant = reads(text);
    expect('action' in meant, text).toBe(true);
    if ('action' in meant) expect(() => perform(game, state, meant.action)).not.toThrow();
  }
});
