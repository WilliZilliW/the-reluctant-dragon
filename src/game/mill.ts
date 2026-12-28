import type { Hotspot, Talk } from './state';

/** The second place. Two things have to be done here, and it does not matter which one comes first. */
export const mill: Hotspot[] = [
  {
    id: 'miller',
    view: 'mill',
    on: 'miller',
    area: { x: -90, y: -340, w: 180, h: 340 },
    stand: { x: 1080, y: 900, face: 'right' },
    label: 'Miller',
    kind: 'act',
    person: true,
    click: (turn) => turn.talk('miller'),
    use: {
      torn: (turn) =>
        turn.say({
          speaker: 'Miller',
          text: 'I could fill that all day. So could you, from the floor.',
          mood: 'sly',
        }),
      sack: (turn) => {
        if (turn.state.flags.dog === 'asleep')
          return turn.say({
            speaker: 'Miller',
            text: 'With pleasure. The flour is under the dog.',
            move: 'points',
          });
        turn.swap('sack', 'flour');
        turn.say({ speaker: 'Miller', text: 'There. Full to the stitches.', mood: 'glad', move: 'gives' });
      },
    },
    useAny: (turn) =>
      turn.say({ speaker: 'Miller', text: 'I can grind it, but you will not like what comes out.' }),
  },
  {
    id: 'dog',
    view: 'mill',
    on: 'dog',
    when: ({ flags }) => flags.dog === 'asleep',
    area: { x: -130, y: -130, w: 260, h: 140 },
    stand: { x: 1280, y: 960, face: 'right' },
    label: 'Dog on the flour bin',
    kind: 'act',
    click: (turn) => turn.talk('dog'),
    useAny: (turn) => turn.say('One eye opens, looks at it, and closes again. I have been judged.'),
  },
  {
    id: 'kennel',
    view: 'mill',
    area: { x: 1680, y: 640, w: 210, h: 190 },
    stand: { x: 1640, y: 900, face: 'right' },
    label: 'Kennel',
    kind: 'look',
    click: (turn) => {
      turn.set({ named: true });
      turn.say('Over the opening somebody has painted "Admiral". The dog has a rank. I do not.');
    },
  },
  {
    id: 'hay',
    view: 'mill',
    area: { x: 330, y: 560, w: 330, h: 230 },
    stand: { x: 520, y: 850, face: 'back' },
    label: 'Haystack',
    kind: 'act',
    click: (turn) =>
      turn.state.flags.needle
        ? turn.say('Only hay now. It must feel lighter.')
        : turn.vary('hay', [
            'There is a needle in there. There always is. The question is where.',
            'I could look through it straw by straw. I could also learn to like being hungry.',
            'Needles are iron. Hay is not. That ought to be worth something.',
          ]),
    use: {
      horseshoe: (turn) => {
        if (turn.state.flags.needle) return turn.say('It has given all it had.');
        turn.set({ needle: true });
        turn.give('needle');
        turn.say('Tick. One needle, one haystack, four seconds. Nobody will ever believe me.');
      },
    },
  },
  {
    id: 'sails',
    view: 'mill',
    area: { x: 820, y: 90, w: 420, h: 380 },
    stand: { x: 980, y: 850, face: 'back' },
    label: 'Sails',
    kind: 'look',
    click: (turn) => turn.say('They go round and round and get paid by the sack.'),
  },
  {
    id: 'to-square',
    view: 'mill',
    area: { x: 20, y: 430, w: 210, h: 390 },
    stand: { x: 160, y: 880, face: 'left' },
    label: 'To the square',
    kind: 'go',
    way: 'left',
    click: (turn) => turn.go({ view: 'square' }),
  },
];

export const miller: Talk = {
  start: 'hello',
  nodes: {
    hello: {
      lines: [{ speaker: 'Miller', text: 'Mind the sails. They do not mind you.' }],
      options: [
        {
          text: ({ flags }) => (flags.dog === 'asleep' ? 'Can I have some flour?' : 'About that flour.'),
          lines: ({ flags }) =>
            flags.dog === 'asleep'
              ? [
                  {
                    speaker: 'Miller',
                    text: 'If you can get at it. The dog sleeps on the lid.',
                    move: 'points',
                  },
                  {
                    speaker: 'Miller',
                    text: 'He only gets up for his name, and I bought him second-hand.',
                    mood: 'sad',
                  },
                ]
              : [{ speaker: 'Miller', text: 'Give me something to put it in. Something without a hole.' }],
          stay: true,
        },
        { text: 'I will mind them.', lines: [] },
      ],
    },
  },
};

export const dog: Talk = {
  start: 'asleep',
  nodes: {
    asleep: {
      lines: ['He is asleep the way other people are employed.'],
      options: [
        { text: '"Good boy!"', lines: ['Nothing. He knows.'], stay: true },
        { text: '"Dinner!"', lines: ['An ear moves. It has been lied to before.'], stay: true },
        {
          text: '"Admiral!"',
          when: ({ flags }) => flags.named,
          run: (turn) => {
            turn.set({ dog: 'gone' });
            turn.say('He is on his feet at once, and off to inspect something.');
          },
        },
        { text: 'Let him sleep.', lines: [] },
      ],
    },
  },
};
