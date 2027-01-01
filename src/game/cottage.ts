import { body, box, during, father, george, type Hotspot, happens, mother, type Talk } from './state';

/** Home: Father under his quilt, Mother at the hearth, and whatever one needs, if one can say what for. */
export const cottage: Hotspot[] = [
  {
    id: 'shelf',
    view: 'cottage',
    area: box(290, 150, 275, 225),
    stand: { x: 560, y: 750, face: 'left' },
    label: 'bookshelf',
    kind: 'look',
    click: (turn) =>
      turn.vary('shelf', [
        'Natural history on the left, fairy tales on the right. After today a few of them will have to change sides.',
        'I’ve read them all. It’s a great help to know what a thing is before you meet it.',
      ]),
    verbs: {
      look: (turn) =>
        turn.say('Most of them are borrowed. The parson says I can bring them back when I’m old.'),
    },
  },
  {
    id: 'window',
    view: 'cottage',
    area: box(724, 160, 262, 240),
    stand: { x: 860, y: 725, face: 'back' },
    label: 'window',
    kind: 'look',
    click: (turn) => {
      const { part } = turn.state.flags;
      if (part === 1)
        turn.say('The hill, with the sun going down behind it. It’s longer than it was last week.');
      else if (part === 2)
        turn.say(
          'Flags, all the way down to the inn. I make it nine. My father won’t look, so he makes it none.',
        );
      else if (part === 3)
        turn.say(
          'There are two of them up there now, a long one and a short one. The short one is listening.',
        );
      else turn.say('There’s an eye in the window. It’s reading the bookshelf.');
    },
    verbs: {
      look: (turn) =>
        turn.say(
          turn.state.flags.part === 6
            ? 'It fills the window from side to side. It winks.'
            : 'My mother cleans it every Saturday, so that she can see who’s late.',
        ),
    },
  },
  {
    id: 'hearth',
    view: 'cottage',
    area: box(1200, 236, 330, 460),
    stand: { x: 1240, y: 740, face: 'right' },
    label: 'hearth',
    kind: 'look',
    click: (turn) => {
      const { part, heap } = turn.state.flags;
      if (part === 1)
        turn.say(
          turn.had('supper')
            ? 'The fire’s nearly out. My mother’s waiting up for the pot.'
            : 'Mutton stew. There’s always some left over, and my mother always knows who for.',
        );
      else if (part === 6) turn.say('She’s put the kettle on again. For five, she says, and a bucket.');
      else if (heap === 'ready' || turn.had('bracken'))
        turn.say('Now that the wet bracken’s gone, you can see the kettle. It was there all the time.');
      else
        turn.vary('hearth', [
          'She’s burning wet bracken. There’s no flame at all, only smoke. You can’t see the kettle.',
          'Wet bracken on a good dry fire. I’ve lost sight of my mother twice.',
        ]);
    },
    verbs: {
      look: (turn) =>
        turn.say(
          turn.state.flags.part === 1 || turn.had('bracken')
            ? 'A hook for the kettle, and a hook for my father’s hat. The hat’s having a quiet week.'
            : 'Somewhere in there my mother is telling the kettle what she thinks of it.',
        ),
    },
  },
  {
    id: 'flannel',
    view: 'cottage',
    when: ({ flags, had }) => (flags.part === 2 || flags.part === 3) && !had.includes('flannel'),
    area: box(1006, 188, 164, 188),
    stand: { x: 1060, y: 725, face: 'back' },
    label: 'red flannel petticoat',
    kind: 'take',
    click: (turn) => {
      const { part, place } = turn.state.flags;
      if (part === 2) {
        turn.say('My mother’s red flannel petticoat, hung up to dry. We don’t mention it.');
        return;
      }
      turn.say(mother('And what do you want with my good flannel?'));
      if (!place) {
        turn.say('I don’t know where it goes yet.', mother('Then it stays where it is till you do.'));
        return;
      }
      turn.say(
        'It’s for my friend. To go round his neck.',
        mother('A sore throat! With a neck like that! And you stand there and say nothing!', {
          move: 'starts',
        }),
      );
      turn.cue('cloth');
      turn.give('flannel');
      turn.say('I haven’t told her anything that isn’t true. She did the rest herself.');
    },
    verbs: {
      look: (turn) => turn.say('It’s the reddest thing in three parishes, and only three people know.'),
    },
  },
  {
    id: 'bracken',
    view: 'cottage',
    when: ({ flags, had }) => (flags.part === 2 || flags.part === 3) && !had.includes('bracken'),
    area: box(1534, 568, 150, 146),
    stand: { x: 1500, y: 750, face: 'right' },
    label: 'wet bracken',
    kind: 'take',
    click: (turn) => {
      if (turn.state.flags.part === 2) {
        turn.say(
          'Bracken for the fire. It came in out of the rain this morning, and brought most of the rain along.',
        );
        return;
      }
      turn.say(
        'May I have some of the bracken?',
        mother('Take it, take it! It won’t burn. All it does is smoke.'),
      );
      turn.cue('leaves');
      turn.give('bracken');
    },
    verbs: {
      look: (turn) =>
        turn.say('It’s dripping. A beetle has moved out, and is waiting by the wall till it’s over.'),
    },
  },
  {
    id: 'father',
    view: 'cottage',
    when: ({ flags }) => flags.part !== 6,
    area: box(268, 452, 404, 244),
    stand: { x: 640, y: 770, face: 'left' },
    label: 'Father, under a quilt',
    kind: 'act',
    click: (turn) => turn.talk('father'),
    verbs: {
      look: (turn) =>
        turn.vary('boots', [
          'A quilt, with a pair of boots at one end. My father’s in there somewhere.',
          'He’s got his good boots on. He says you never know.',
        ]),
    },
  },
  {
    id: 'mother',
    view: 'cottage',
    on: 'mother',
    area: body(140, 360),
    stand: { x: 900, y: 758, face: 'right' },
    label: 'Mother',
    kind: 'act',
    person: true,
    click: (turn) => {
      const { part, heard, met, fed } = turn.state.flags;
      if (part === 6) {
        turn.vary(
          'mother late',
          [
            mother('Sit down, all of you. Those who can.'),
            mother('Has he eaten? I know there was a banquet. I asked if he’s *eaten*.'),
          ],
          'again',
        );
        return;
      }
      if (part > 1) {
        turn.talk('mother');
        return;
      }
      if (turn.has('supper')) {
        turn.say(mother('Is that still here? It was hot when I gave it you.'));
        return;
      }
      if (fed) {
        turn.say(
          mother('Did he eat it all? Well, then.'),
          mother('I don’t say he isn’t nice. I say we don’t know his people.'),
        );
        return;
      }
      if (!heard && !met) {
        turn.say(
          mother(
            'Ask your father what he saw. He’s been telling it to the pillow all day, and the pillow won’t say.',
          ),
        );
        return;
      }
      if (!heard) turn.say('There’s a dragon on the hill. He hasn’t had any supper.');
      turn.say(
        mother(
          heard ? 'All alone up there. Has he eaten? Has anybody *asked* him?' : 'And you *left* him there?',
        ),
        mother('It’s only what we had ourselves. Hold it straight, and don’t keep him waiting.', {
          move: 'gives',
        }),
      );
      turn.cue('pot');
      turn.give('supper');
      turn.say(happens('She ties a cloth round the pot. It’s hot, and heavy, and smells of mutton.'));
    },
    verbs: {
      look: (turn) =>
        turn.vary('mother', [
          'My mother. She isn’t afraid of anybody who hasn’t had his supper.',
          'She never says dragon. She says “your friend”.',
        ]),
    },
  },
  {
    id: 'awake',
    view: 'cottage',
    variants: ['night'],
    on: 'father',
    area: body(140, 384),
    stand: { x: 640, y: 758, face: 'left' },
    label: 'Father',
    kind: 'act',
    person: true,
    click: (turn) =>
      turn.vary(
        'awake',
        [father('Nice evening.'), father('Told him about the ewe with the bad foot. He asked how she was.')],
        'again',
      ),
    verbs: { look: (turn) => turn.say('He’s standing up. He’s taller than I remembered.') },
  },
  {
    id: 'guest',
    view: 'cottage',
    variants: ['night'],
    on: 'george',
    area: body(140, 384),
    stand: { x: 1250, y: 758, face: 'right' },
    label: 'St George',
    kind: 'act',
    person: true,
    click: (turn) =>
      turn.vary(
        'guest',
        [
          george('She has asked me whether I take one egg or two. I had to sit down for a moment.'),
          george('I have looked it up. There is no rule about breakfast at all.'),
        ],
        'again',
      ),
    verbs: { look: (turn) => turn.say('He’s taken his boots off, and put them next to my father’s.') },
  },
  {
    id: 'up',
    view: 'cottage',
    when: during(1, 2, 3),
    area: box(1666, 214, 248, 446),
    stand: { x: 1720, y: 745, face: 'right' },
    label: 'Up the hill',
    kind: 'go',
    way: 'right',
    click: (turn) => {
      turn.cue('door');
      turn.go({ view: 'downs' });
    },
    verbs: {
      look: (turn) =>
        turn.say(
          'The door to the hill. There’s a bolt on it. Nobody has shot it, in case somebody wants to come in.',
        ),
    },
  },
  {
    id: 'down',
    view: 'cottage',
    when: during(2, 3),
    area: box(14, 224, 242, 438),
    stand: { x: 200, y: 745, face: 'left' },
    label: 'Down to the village',
    kind: 'go',
    way: 'left',
    click: (turn) => {
      turn.cue('door');
      turn.go({ view: 'village' });
    },
    verbs: {
      look: (turn) =>
        turn.say('The door to the road. You can hear the innkeeper from here, whether you want to or not.'),
    },
  },
];

const fatherTalk: Talk = {
  start: 'boots',
  nodes: {
    boots: {
      lines: ({ flags, had }) => {
        if (flags.part === 1) return [father(flags.heard ? 'Is it shut?' : 'Shut the door.')];
        if (flags.part === 2) return [father('What’s all that noise?')];
        return [
          father(
            had.includes('flannel') ? 'Your mother’s cold, and won’t say why.' : 'Is he still up there?',
          ),
        ];
      },
      options: [
        {
          text: 'What did you see up there?',
          when: ({ flags }) => flags.part === 1 && !flags.heard,
          run: (turn) => {
            turn.set({ heard: true });
            turn.say(
              father('Scales.'),
              father('Big as the barn. Sat there by the cave, looking at the view.'),
              father('He wished me a good evening.'),
              'And what did you say?',
              father('I said it on the way down.'),
              'Scales, and good manners? Then he’s a *dragon*. I’ve got him on the shelf.',
              mother('All alone up there? And has he eaten?', { mood: 'sad' }),
            );
          },
          stay: true,
        },
        {
          text: 'Did he do anything to you?',
          when: ({ flags }) => flags.part === 1 && flags.heard,
          lines: [
            'Did he do anything to you?',
            father(
              'I’ve nothing against him. I’ve nothing against the sea, either. I don’t go and stand in it.',
            ),
          ],
          stay: true,
        },
        {
          text: 'What about your sheep?',
          when: ({ flags }) => flags.part === 1,
          lines: [
            'What about your sheep?',
            father('Still up there. *Listening* to him. That shows you what sheep know.'),
          ],
          stay: true,
        },
        {
          text: 'I’ll go up and have a look.',
          when: ({ flags }) => flags.part === 1,
          lines: ['I’ll go up and have a look.', father('I don’t hold with it.'), father('Take your scarf.')],
        },
        {
          text: 'Who did you tell about him?',
          when: ({ flags }) => flags.part === 2,
          lines: ['Who did you tell about him?', father('Nobody. Only the baker.'), 'That *is* everybody.'],
          stay: true,
        },
        {
          text: 'They’ve sent for St George.',
          when: ({ flags }) => flags.part === 2,
          lines: [
            'They’ve sent for St George.',
            father('Did he look at the sheep? You can tell a man by how he looks at sheep.'),
          ],
          stay: true,
        },
        {
          text: 'How do you make a fire that smokes?',
          when: ({ flags }) => flags.part === 3 && flags.heap !== 'ready',
          lines: [
            'How do you make a fire that smokes?',
            father('Dry below. Wet on top.'),
            father('They’ll see it on the next hill. Why?'),
            'It’s for a friend.',
            father('I don’t hold with it. Mind your eyebrows.'),
          ],
          stay: true,
        },
        {
          text: 'He says good evening to you.',
          when: ({ flags }) => flags.part === 3,
          lines: [
            'He says good evening to you.',
            father('Does he.'),
            happens('Nothing moves under the quilt for some time.'),
            father('He never heard mine, then.'),
          ],
          stay: true,
        },
        {
          text: 'I have to go.',
          when: ({ flags }) => flags.part > 1,
          lines: ['I have to go.', father('Shut the door.')],
        },
      ],
    },
  },
};

const motherTalk: Talk = {
  start: 'kettle',
  nodes: {
    kettle: {
      lines: ({ flags, had }) => {
        if (flags.part === 2) return [mother('There you are. Have you eaten? What are all those flags for?')];
        if (flags.red) return [mother('How is his poor throat?')];
        if (had.includes('flannel'))
          return [mother('Twice round, and tie it at the back. Why are you still here?')];
        return [mother('Your friend has company, I see. Have they had anything hot?')];
      },
      options: [
        {
          text: 'For St George. He’s to fight the dragon.',
          when: ({ flags }) => flags.part === 2,
          lines: [
            'For St George. He’s to fight the dragon.',
            mother('Not on an empty stomach, I hope?'),
            mother('Neither of them.'),
          ],
          stay: true,
        },
        {
          text: 'Do you think he’s dangerous?',
          when: ({ flags }) => flags.part === 2,
          lines: ['Do you think he’s dangerous?', mother('He sent the pot back washed.')],
          stay: true,
        },
        {
          text: 'What’s all this smoke?',
          when: ({ flags, had }) => flags.part === 3 && !had.includes('bracken'),
          lines: [
            'What’s all this smoke?',
            mother('That’s the bracken. It’s wet. It does nothing but sulk and smoke.'),
          ],
          stay: true,
        },
        {
          text: 'Would you like to be a Princess?',
          when: ({ flags }) => flags.part === 3 && !flags.princess,
          lines: ['Would you like to be a Princess?', mother('On a washing day?')],
          stay: true,
        },
        {
          text: 'Will you come tomorrow?',
          when: ({ flags }) => flags.part === 3,
          lines: [
            'Will you come tomorrow?',
            mother('I shall sit in front. If anybody is hurt I want to see who did it.'),
            mother('That goes for both of them.'),
          ],
          stay: true,
        },
        {
          text: 'I’ll be home in time.',
          lines: [
            'I’ll be home in time.',
            mother('You’ll be home when you’re home, and I shall be sitting up.'),
          ],
        },
      ],
    },
  },
};

export const cottageTalks = { father: fatherTalk, mother: motherTalk };
