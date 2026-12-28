import { describe, expect, it } from 'vitest';
import { explore } from '../core/explore';
import { newGame, perform, possibleActions, silenceOf, talkOptions } from '../core/rules';
import { type SaveStore, saveSlot } from '../core/save';
import type { Action, GameDef, GameState, TalkDef } from '../core/types';

type Flags = { paid: number; asked: boolean };

const talking = (nodes: TalkDef<Flags>['nodes'], more: Partial<GameDef<Flags>> = {}): GameDef<Flags> => ({
  id: 'talking',
  version: 1,
  start: () => ({ view: 'room', variant: 'day', flags: { paid: 0, asked: false } }),
  items: {},
  hints: [],
  useAnything: (t) => t.say('No.'),
  hotspots: [
    {
      id: 'mate',
      view: 'room',
      area: { x: 0, y: 0, w: 100, h: 100 },
      label: 'Mate',
      kind: 'act',
      click: (t) => t.talk('mate'),
    },
  ],
  ...more,
  talks: { mate: { start: 'hello', nodes }, ...more.talks },
});

/** Plays: the first answer is 0. Gives what is said, and what can be answered afterwards. */
function playing(def: GameDef<Flags>) {
  let { state } = newGame(def);
  const go = (action: Action) => {
    const result = perform(def, state, action);
    state = result.state;
    return result.effects.flatMap((e) => (e.type === 'say' ? [e.line.text] : []));
  };
  return {
    click: () => go({ type: 'click', hotspot: 'mate' }),
    say: (option: number) => go({ type: 'choose', option }),
    wait: () => go({ type: 'silence' }),
    answers: () =>
      talkOptions(def, state).map((o) => (typeof o.text === 'function' ? o.text(state) : o.text)),
    state: () => state,
  };
}

const line = (text: string) => ({ text });

describe('answers', () => {
  it('can be there once in a conversation, or once for good', () => {
    const game = playing(
      talking({
        hello: {
          lines: ['What?'],
          options: [
            { text: 'Name?', once: 'talk', lines: ['Bob.'], stay: true },
            { text: 'Secret?', once: 'ever', lines: ['Never again.'], stay: true },
            { text: 'Bye.' },
          ],
        },
      }),
    );
    expect(game.click()).toEqual(['What?']);
    // The question is not asked again, only the answers come back.
    expect(game.say(0)).toEqual(['Bob.']);
    expect(game.say(0)).toEqual(['Never again.']);
    expect(game.answers()).toEqual(['Bye.']);
    game.say(0);
    game.click();
    expect(game.answers()).toEqual(['Name?', 'Bye.']);
    expect(game.state().given).toEqual(['mate/hello/1']);
  });

  it('keep their names when their order changes', () => {
    const secret = { text: 'Secret?', once: 'ever', id: 'secret', stay: true } as const;
    const bye = { text: 'Bye.' };
    const store = memory();
    const before = talking({ hello: { options: [secret, bye] } });
    const game = playing(before);
    game.click();
    game.say(0);
    saveSlot(before, store).write(game.state());
    const after = talking({ hello: { options: [bye, { text: 'New' }, secret] } });
    const state = saveSlot(after, store).read() as GameState<Flags>;
    expect(talkOptions(after, state).map((o) => o.text)).toEqual(['Bye.', 'New']);
  });

  it('never leave the player with a question that has none', () => {
    const def = talking({
      hello: { lines: ['Yes?'], options: [{ text: 'Once.', once: 'ever', lines: ['Said.'], stay: true }] },
    });
    const game = playing(def);
    game.click();
    expect(game.say(0)).toEqual(['Said.']);
    expect(game.state().talk).toBeNull();
    // Later the mate only says what belongs to the question.
    expect(game.click()).toEqual(['Yes?']);
    expect(game.state().talk).toBeNull();
    const { deadEnds, silent } = explore(def, ({ given }) => given.length === 1);
    expect([deadEnds, silent]).toEqual([[], []]);
  });

  it('and lines can depend on what has happened', () => {
    const game = playing(
      talking({
        hello: {
          lines: ({ flags }) => [`Paid: ${flags.paid}.`],
          options: [
            {
              text: ({ flags }) => `Pay ${flags.paid + 1}`,
              run: (t) => t.set({ paid: t.state.flags.paid + 1 }),
              next: 'hello',
            },
            { text: 'Bye.' },
          ],
        },
      }),
    );
    expect(game.click()).toEqual(['Paid: 0.']);
    expect(game.answers()[0]).toBe('Pay 1');
    expect(game.say(0)).toEqual(['Paid: 1.']);
    expect(game.answers()[0]).toBe('Pay 2');
  });
});

describe('what is said aloud', () => {
  it('is the answer, other words, or nothing', () => {
    const game = playing(
      talking(
        {
          hello: {
            options: [
              { text: 'Polite', lines: ['Would you be so kind?'], stay: true },
              { text: 'Wait', lines: [], stay: true },
              { text: 'Bye.' },
            ],
          },
        },
        { saysAnswers: true },
      ),
    );
    game.click();
    expect(game.say(0)).toEqual(['Would you be so kind?']);
    expect(game.say(1)).toEqual([]);
    expect(game.say(2)).toEqual(['Bye.']);
  });
});

describe('one conversation inside another', () => {
  const def = talking(
    {
      hello: {
        lines: ['What?'],
        options: [{ text: 'The weather?', into: 'weather', once: 'talk' }, { text: 'Bye.' }],
      },
    },
    {
      talks: {
        weather: {
          start: 'now',
          nodes: {
            now: { lines: ['Rain.'], options: [{ text: 'And tomorrow?', next: 'then' }, { text: 'Oh.' }] },
            // biome-ignore lint/suspicious/noThenProperty: a node may be called anything.
            then: { lines: ['More rain.'] },
          },
        },
      },
    },
  );

  it('comes back to where it was', () => {
    const game = playing(def);
    game.click();
    expect(game.say(0)).toEqual(['Rain.']);
    expect(game.say(0)).toEqual(['More rain.']);
    expect(game.answers()).toEqual(['Bye.']);
    game.say(0);
    expect(game.state().talk).toBeNull();
  });

  it('is saved in the middle, and left if it is there no more', () => {
    const store = memory();
    const game = playing(def);
    game.click();
    game.say(0);
    saveSlot(def, store).write(game.state());
    expect(saveSlot(def, store).read()).toEqual(game.state());
    const without = talking({ hello: { options: [{ text: 'Bye.' }] } });
    expect(saveSlot(without, store).read()?.talk).toBeNull();
  });
});

describe('the only answer that is left', () => {
  it('gives itself in a game that wants it', () => {
    const nodes: TalkDef<Flags>['nodes'] = {
      hello: {
        lines: ['What?'],
        options: [
          { text: 'Secret?', once: 'ever', lines: [line('Psst.')], stay: true },
          { text: 'Bye.', lines: ['Bye.'] },
        ],
      },
    };
    const game = playing(talking(nodes, { givesOnlyAnswer: true }));
    game.click();
    expect(game.say(0)).toEqual(['Psst.', 'Bye.']);
    expect(game.state().talk).toBeNull();
    expect(game.click()).toEqual(['What?', 'Bye.']);
  });

  it('tells about a conversation that would go on for ever', () => {
    const round = talking(
      { hello: { options: [{ text: 'Again', next: 'hello' }] } },
      { givesOnlyAnswer: true },
    );
    expect(() => playing(round).click()).toThrow('goes round without end');
  });
});

describe('nobody answers', () => {
  it('has a reply of its own, which is also tried when every order is played', () => {
    const def = talking({
      hello: {
        lines: ['Quick!'],
        silence: { ms: 5000, run: (t) => t.set({ asked: true }), next: 'late' },
        options: [{ text: 'Here.', next: 'fine' }],
      },
      late: { lines: ['Too late.'] },
      fine: { lines: ['Fine.'] },
    });
    const game = playing(def);
    game.click();
    expect(silenceOf(def, game.state())?.ms).toBe(5000);
    expect(possibleActions(def, game.state())).toContainEqual({ type: 'silence' });
    expect(game.wait()).toEqual(['Too late.']);
    expect(game.state().flags.asked).toBe(true);
    expect([...explore(def, ({ flags }) => flags.asked).spoken]).toEqual(['Quick!', 'Fine.', 'Too late.']);
  });
});

function memory(): SaveStore {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}
