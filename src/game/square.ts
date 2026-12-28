import type { Hotspot, Talk } from './state';

/** The first place: what is wrong, and two of the things that are needed. */
export const square: Hotspot[] = [
  {
    id: 'baker',
    view: 'square',
    // It belongs to a figure, and goes where the figure goes. The area is measured from the feet.
    on: 'baker',
    area: { x: -90, y: -340, w: 180, h: 340 },
    stand: { x: 830, y: 880, face: 'left' },
    label: 'Baker',
    kind: 'act',
    person: true,
    click: (turn) => turn.talk('baker'),
    use: {
      torn: (turn) =>
        turn.say({ speaker: 'Baker', text: 'Yes, that is the one. The hole is the big round part.' }),
      sack: (turn) =>
        turn.say({
          speaker: 'Baker',
          text: 'Lovely stitching. Now put something in it, dear.',
          mood: 'glad',
        }),
      flour: (turn) => {
        turn.drop('flour');
        turn.set({ fed: true });
        turn.say(
          {
            speaker: 'Baker',
            text: 'Flour! Sit down. Do not touch anything.',
            mood: 'merry',
            move: 'explains',
          },
          'An hour later there is bread. It is the best thing that has happened since yesterday.',
        );
      },
    },
    useAny: (turn, item) =>
      turn.vary(
        `baker ${item}`,
        [
          { speaker: 'Baker', text: 'I bake bread. I do not bake that.' },
          { speaker: 'Baker', text: 'I would have to put it on the menu, and then where would we be?' },
        ],
        'again',
      ),
  },
  {
    id: 'oven',
    view: 'square',
    area: { x: 250, y: 470, w: 300, h: 300 },
    stand: { x: 470, y: 830 },
    label: 'Oven',
    kind: 'look',
    click: (turn) =>
      turn.state.flags.fed
        ? turn.say('Warm at last. We have both been waiting for this.')
        : turn.say('Cold. It looks as hungry as I am.'),
  },
  {
    id: 'horseshoe',
    view: 'square',
    when: ({ flags }) => !flags.magnet,
    area: { x: 960, y: 300, w: 110, h: 110 },
    stand: { x: 1010, y: 800, face: 'back', move: 'takesHigh' },
    label: 'Horseshoe over the door',
    kind: 'take',
    click: (turn) => {
      turn.set({ magnet: true });
      turn.give('horseshoe');
      turn.say('It does not want to let go of its nails. A magnetic horseshoe. Lucky for somebody.');
    },
  },
  {
    id: 'door',
    view: 'square',
    area: { x: 900, y: 440, w: 230, h: 330 },
    stand: { x: 1010, y: 800, face: 'back' },
    label: "The smith's door",
    kind: 'look',
    click: (turn) => turn.say('A note says: "Gone fishing. If it is on fire, it is meant to be."'),
  },
  {
    id: 'kite',
    view: 'square',
    area: { x: 1290, y: 160, w: 210, h: 190 },
    stand: { x: 1390, y: 800, face: 'back', move: 'takesHigh' },
    label: ({ flags }) => (flags.string ? 'Kite' : 'Kite with a long string'),
    kind: 'act',
    click: (turn) => {
      if (turn.state.flags.string) return turn.say('It is staying up there out of spite.');
      turn.set({ string: true });
      turn.give('string');
      turn.say('The kite keeps the tree. I get the string. Everybody is happy except one child.');
    },
  },
  {
    id: 'to-mill',
    view: 'square',
    area: { x: 1690, y: 430, w: 210, h: 390 },
    stand: { x: 1760, y: 880, face: 'right' },
    label: 'To the mill',
    kind: 'go',
    way: 'right',
    click: (turn) => turn.go({ view: 'mill' }),
  },
];

export const baker: Talk = {
  start: 'hello',
  nodes: {
    hello: {
      lines: ({ flags }) =>
        flags.asked
          ? [{ speaker: 'Baker', text: 'Any flour yet?' }]
          : [
              {
                speaker: 'Baker',
                text: 'No bread today. No bread yesterday either, but today I mind more.',
                mood: 'sad',
              },
            ],
      options: [
        {
          text: 'Why is there no bread?',
          when: ({ flags }) => !flags.asked,
          lines: [
            {
              speaker: 'Baker',
              text: 'No flour. The miller has flour, and I have a sack with a hole in it.',
              move: 'shrugs',
            },
            {
              speaker: 'Baker',
              text: 'Bring it back full, and the first loaf is yours.',
              mood: 'glad',
              move: 'gives',
            },
          ],
          run: (turn) => {
            turn.set({ asked: true });
            turn.give('torn');
          },
        },
        {
          text: 'What do I need to mend a sack?',
          when: ({ flags, items }) => flags.asked && items.includes('torn'),
          lines: [{ speaker: 'Baker', text: 'A needle and a string, like everybody. Or a smaller hole.' }],
          stay: true,
        },
        { text: 'I will think about it.', lines: [{ speaker: 'Baker', text: 'Think near some flour.' }] },
      ],
    },
  },
};
