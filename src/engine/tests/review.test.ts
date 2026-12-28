import { describe, expect, it } from 'vitest';
import { chartOf, mermaid, told } from '../core/chart';
import { explore } from '../core/explore';
import { lengthOf } from '../core/length';
import { review, written } from '../core/review';
import type { GameDef, HotspotDef } from '../core/types';

type F = { door: boolean; lamp: boolean; bell: boolean; out: boolean };
const spot = (id: string, more: Partial<HotspotDef<F>>): HotspotDef<F> => ({
  id,
  view: 'room',
  area: { x: 0, y: 0, w: 100, h: 100 },
  label: id,
  kind: 'act',
  click: (t) => t.say(`This is the ${id}.`),
  ...more,
});

/** A key opens the door, a lamp lights the way, and a bell only rings. */
const game: GameDef<F> = {
  id: 'review',
  version: 1,
  start: () => ({
    view: 'room',
    variant: 'day',
    flags: { door: false, lamp: false, bell: false, out: false },
  }),
  over: ({ flags }) => flags.out,
  hotspots: [
    spot('drawer', {
      click: (t) => {
        if (!t.had('key')) t.give('key');
        t.say('The drawer is empty now.');
      },
    }),
    spot('door', {
      use: {
        key: (t) => {
          t.drop('key');
          t.set({ door: true });
          t.say('It opens.');
        },
      },
    }),
    spot('lamp', {
      click: (t) => {
        t.set({ lamp: true });
        t.say('It is light.');
      },
    }),
    spot('bell', {
      click: (t) => {
        t.set({ bell: true });
        if (!t.had('feather')) t.give('feather');
        t.say('It rings.');
      },
    }),
    spot('way', {
      when: ({ flags }) => flags.door && flags.lamp,
      click: (t) => {
        t.set({ out: true });
        t.say('Out!');
      },
    }),
    spot('window', { when: () => false }),
  ],
  items: {
    key: { name: 'key', look: (t) => t.say('A key.') },
    feather: { name: 'feather', look: (t) => t.say('A feather.') },
    coin: { name: 'coin', look: (t) => t.say('A coin.') },
  },
  hints: [],
  useAnything: (t) => t.say('That does not work.'),
};

describe('the chart', () => {
  const { steps, long, wide } = chartOf(explore(game), (s) => s.flags.out);
  const at = (fact: string) => steps.findIndex(({ facts }) => facts.includes(fact));

  it('tells what has to happen before what', () => {
    expect(steps[at('door')]?.needs).toEqual([at('item key')]);
    expect(steps[at('the end')]?.needs).toEqual([at('lamp'), at('door')].sort((a, b) => a - b));
    expect(steps[at('the end')]?.facts).toEqual(['out', 'the end']);
    expect([long, wide]).toEqual([3, [2, 1, 1]]);
  });

  it('knows what nobody needs', () => {
    expect(steps.filter(({ needed }) => !needed).map(({ facts }) => facts)).toEqual([
      ['item feather', 'bell'],
    ]);
  });

  it('is drawn with and without the rest', () => {
    const drawn = mermaid({ steps, long, wide });
    expect(drawn).toContain('door<br><i>key on door</i>');
    expect(drawn).not.toContain('bell');
    expect(mermaid({ steps, long, wide }, { all: true })).toContain('bell');
  });

  it('tells everything that can be done in a few words', () => {
    expect(told({ type: 'use', item: 'key', hotspot: 'door' })).toBe('key on door');
    expect(told({ type: 'tick', clock: 'rain' })).toBe('tick rain');
  });
});

describe('the review', () => {
  const found = review(game);

  it('finds what is certainly wrong', () => {
    expect(found.faults).toEqual(['never seen: window', 'never carried: coin']);
  });

  it('counts the replies that many things share', () => {
    // The key fits only the door and is gone before the way is there. The feather fits nothing.
    expect(found.tries.use).toEqual({ all: 9, shared: 8 });
    expect(found.commonest[0]).toEqual(['That does not work.', 8]);
    expect(found.wording).toEqual(['banned: That does not work.']);
    // The key has a reply of its own at the door.
    expect(found.sharedAt).toContainEqual(['door', 1, 2]);
    expect(found.sharedAt).toContainEqual(['lamp', 2, 2]);
  });

  it('tells how long the text takes, on the way and with a look at everything beside it', () => {
    expect(found.length?.straight).toMatchObject({ lines: 4, words: 5 + 2 + 3 + 1 });
    // Beside it are what the door and the bell say, and the look at the key.
    expect(found.length?.curious).toMatchObject({ lines: 7, words: 11 + 4 + 2 + 2 });
    expect(found.length?.curious.minutes).toBeGreaterThan(found.length?.straight.minutes ?? 9);
    expect(written(found)).toContain('Straight to the end: 11 words in 4 lines, 0.2 minutes');
  });

  it('follows every question of a talk once, also of one that goes round', () => {
    const round: GameDef<F> = {
      ...game,
      hotspots: [...game.hotspots, spot('neighbour', { click: (t) => t.talk('neighbour') })],
      talks: {
        neighbour: {
          start: 'hello',
          nodes: {
            hello: {
              lines: ['Yes?'],
              options: [{ text: 'And the weather?', next: 'weather' }, { text: 'Goodbye.' }],
            },
            weather: { lines: ['It rains.'], options: [{ text: 'Really?', next: 'hello' }] },
          },
        },
      },
    };
    const { curious, straight } = lengthOf(round, explore(round).shortest ?? []);
    expect(straight.words).toBe(11);
    expect(curious.words).toBe(11 + 4 + 2 + 2 + 1 + 2);
  });

  it('tells what makes too many states', () => {
    expect(() => explore(game, undefined, { limit: 12 })).toThrow(/More than 12 states.*the flag/);
  });

  it('leaves out what it is told to', () => {
    expect(explore(game, undefined, { leave: ({ type }) => type === 'use' }).shortest).toBeUndefined();
  });

  it('tells what is not needed', () => {
    expect(found.beside).toEqual(['item feather is never used for anything']);
  });

  it('knows what is said as a talk ends, and what is never said', () => {
    const talks: GameDef<F> = {
      ...game,
      hotspots: [
        ...game.hotspots,
        spot('neighbour', { when: ({ flags }) => !flags.bell, click: (t) => t.talk('neighbour') }),
      ],
      talks: {
        neighbour: {
          start: 'hello',
          nodes: {
            hello: { lines: ['Yes?'], options: [{ text: 'Goodbye.', next: 'bye' }] },
            bye: { lines: ['Goodbye.'] },
            lost: { lines: ['Nobody hears this.'] },
          },
        },
      },
    };
    expect(review(talks).faults).toEqual([
      'never seen: window',
      'never carried: coin',
      'never said: neighbour/lost',
    ]);
  });

  it('is written for people', () => {
    const text = written(found);
    expect(text).toContain('WRONG (2)');
    expect(text).toContain('use: 89 % of 9');
  });

  it('wants to know where the story ends', () => {
    expect(() => review({ ...game, over: undefined })).toThrow('where the story ends');
    expect(review({ ...game, over: undefined }, (s) => s.flags.door).shortest).toBe(2);
  });

  it('finds dead ends and what is said in two ways', () => {
    const trap: GameDef<F> = {
      ...game,
      hotspots: game.hotspots.map((h) =>
        h.id === 'bell'
          ? spot('bell', {
              click: (t) => {
                t.drop('key');
                t.say('Oh… the key is gone.');
                t.say('Well...');
              },
            })
          : h,
      ),
    };
    const { faults, wording } = review(trap);
    expect(faults.some((fault) => /^\d+ dead ends?, the first in room/.test(fault))).toBe(true);
    expect(wording).toContain('three dots are written in two ways');
  });
});
