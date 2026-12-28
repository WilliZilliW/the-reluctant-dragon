import { body, box, during, father, george, type Hotspot, happens, mother, type Talk } from './state';

/** Home: Father under his quilt, Mother at the hearth, and whatever one needs, if one can say what for. */
export const cottage: Hotspot[] = [
  {
    id: 'shelf',
    view: 'cottage',
    area: box(330, 220, 250, 200),
    stand: { x: 600, y: 850, face: 'left' },
    label: 'bookshelf',
    kind: 'look',
    click: (turn) =>
      turn.vary('shelf', [
        'Natural history on the left, fairy tales on the right. After today a few of them will have to move over.',
        'I have read them all. It is a great help to know what a thing is before one meets it.',
      ]),
    verbs: {
      look: (turn) =>
        turn.say('Most of them are borrowed. The parson says that I may bring them back when I am old.'),
    },
  },
  {
    id: 'window',
    view: 'cottage',
    area: box(720, 210, 240, 230),
    stand: { x: 800, y: 830, face: 'back' },
    label: 'window',
    kind: 'look',
    click: (turn) => {
      const { part } = turn.state.flags;
      if (part === 1)
        turn.say(
          'The hill, with the sun going down behind it. It has a longer outline than it had last week.',
        );
      else if (part === 2)
        turn.say(
          'Flags, all the way down to the inn. I count nine. My father counts none, because he does not look.',
        );
      else if (part === 3)
        turn.say(
          'Two of them are sitting up there now, a long one and a short one. The short one is listening.',
        );
      else turn.say('There is an eye in the window. It is looking at the bookshelf.');
    },
    verbs: {
      look: (turn) =>
        turn.say(
          turn.state.flags.part === 6
            ? 'It fills the window from side to side. It shuts, very slowly, and opens again.'
            : 'My mother cleans it every Saturday, so that she can see who is late.',
        ),
    },
  },
  {
    id: 'hearth',
    view: 'cottage',
    area: box(1230, 330, 300, 380),
    stand: { x: 1240, y: 825, face: 'right' },
    label: 'hearth',
    kind: 'look',
    click: (turn) => {
      const { part, heap } = turn.state.flags;
      if (part === 1)
        turn.say(
          turn.had('supper')
            ? 'The fire is nearly out. My mother says that it may go to bed, but we may not.'
            : 'Mutton stew. There is always some left over, and my mother always knows who is to have it.',
        );
      else if (part === 6) turn.say('She has put the kettle on again. For five, she says, and a bucket.');
      else if (heap === 'ready' || turn.had('bracken'))
        turn.say('Now that the wet bracken is gone, one can see the kettle. It was there all the time.');
      else
        turn.vary('hearth', [
          'She is burning wet bracken. There is no flame at all, only smoke. One cannot see the kettle.',
          'Wet bracken on a good dry fire. I have lost sight of my mother twice.',
        ]);
    },
    verbs: {
      look: (turn) =>
        turn.say(
          turn.state.flags.part === 1 || turn.had('bracken')
            ? 'There is a hook for the kettle, and a hook for my father’s hat. The hat has a quiet week.'
            : 'Somewhere in there my mother is telling the kettle what she thinks of it.',
        ),
    },
  },
  {
    id: 'flannel',
    view: 'cottage',
    when: ({ flags, had }) => (flags.part === 2 || flags.part === 3) && !had.includes('flannel'),
    area: box(1010, 230, 170, 210),
    stand: { x: 1060, y: 825, face: 'back' },
    label: 'red flannel petticoat',
    kind: 'take',
    click: (turn) => {
      const { part, place } = turn.state.flags;
      if (part === 2) {
        turn.say('My mother’s red flannel petticoat, hung up to dry. We do not mention it.');
        return;
      }
      turn.say(mother('And what do you want with my good flannel?'));
      if (!place) {
        turn.say('I don’t know yet where it goes.', mother('Then it stays where it is until you do.'));
        return;
      }
      turn.say(
        'It’s for my friend. To go round his neck.',
        mother('A sore throat! With a neck like that! And you stand there and say nothing!', {
          move: 'starts',
        }),
      );
      turn.give('flannel');
      turn.say('I have not told her anything that isn’t true. She did the rest herself.');
    },
    verbs: {
      look: (turn) =>
        turn.say(
          'It is the reddest thing in the village. Nobody in the village knows that, except the three of us.',
        ),
    },
  },
  {
    id: 'bracken',
    view: 'cottage',
    when: ({ flags, had }) => (flags.part === 2 || flags.part === 3) && !had.includes('bracken'),
    area: box(1540, 640, 130, 130),
    stand: { x: 1500, y: 860, face: 'right' },
    label: 'wet bracken',
    kind: 'take',
    click: (turn) => {
      if (turn.state.flags.part === 2) {
        turn.say(
          'Bracken for the fire. It came in out of the rain this morning, and brought most of it along.',
        );
        return;
      }
      turn.say(
        'May I have some of the bracken?',
        mother('Take it, take it! It won’t burn. All that it does is smoke.'),
      );
      turn.give('bracken');
    },
    verbs: { look: (turn) => turn.say('It drips. A beetle has moved out of it and is waiting by the wall.') },
  },
  {
    id: 'father',
    view: 'cottage',
    when: ({ flags }) => flags.part !== 6,
    area: box(290, 540, 420, 250),
    stand: { x: 640, y: 880, face: 'left' },
    label: 'Father, under a quilt',
    kind: 'act',
    click: (turn) => turn.talk('father'),
    verbs: {
      look: (turn) =>
        turn.vary('boots', [
          'A quilt with a pair of boots at the end of it. My father is somewhere in between.',
          'The boots are his good ones. He says that one never knows.',
        ]),
    },
  },
  {
    id: 'mother',
    view: 'cottage',
    on: 'mother',
    area: body(190, 350),
    stand: { x: 900, y: 860, face: 'right' },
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
            mother('Has he eaten? I know that there was a banquet. I asked whether he has *eaten*.'),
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
        turn.say(mother('Is that still here? It was hot when I gave it to you.'));
        return;
      }
      if (fed) {
        turn.say(
          mother('Did he eat it all? Well, then.'),
          mother('I don’t say that he isn’t nice. I say that we don’t know his people.'),
        );
        return;
      }
      if (!heard && !met) {
        turn.say(
          mother(
            'Ask your father what he saw. He has been telling it to the pillow all day, and the pillow won’t say.',
          ),
        );
        return;
      }
      if (!heard) turn.say('There is a dragon on the hill. He hasn’t had any supper.');
      turn.say(
        mother(
          heard
            ? 'All alone up there. Has he eaten? Has anybody *asked* him?'
            : 'And you left him there without?',
        ),
        mother('It’s only what we had ourselves. Hold it straight, and don’t let him wait.', {
          move: 'gives',
        }),
      );
      turn.give('supper');
      turn.say(happens('She ties a cloth round the pot. It is hot, and heavy, and it smells of mutton.'));
    },
    verbs: {
      look: (turn) =>
        turn.vary('mother', [
          'My mother. She is not afraid of anything that has not eaten yet.',
          'She never says dragon. She says “your friend”, and looks at his plate.',
        ]),
    },
  },
  {
    id: 'awake',
    view: 'cottage',
    variants: ['night'],
    on: 'father',
    area: body(190, 380),
    stand: { x: 640, y: 880, face: 'left' },
    label: 'Father',
    kind: 'act',
    person: true,
    click: (turn) =>
      turn.vary(
        'awake',
        [
          father('Nice evening.'),
          father('I’ve told him about the ewe with the bad foot. He asked how she was.'),
        ],
        'again',
      ),
    verbs: { look: (turn) => turn.say('He is standing up. He is taller than I remembered.') },
  },
  {
    id: 'guest',
    view: 'cottage',
    variants: ['night'],
    on: 'george',
    area: body(190, 380),
    stand: { x: 1250, y: 880, face: 'right' },
    label: 'St George',
    kind: 'act',
    person: true,
    click: (turn) =>
      turn.vary(
        'guest',
        [
          george('She has asked me whether I take one egg or two. Nobody has ever left that to me.'),
          george('I looked it up. The rules say nothing at all about breakfast.'),
        ],
        'again',
      ),
    verbs: { look: (turn) => turn.say('He has taken his boots off, and put them beside my father’s.') },
  },
  {
    id: 'up',
    view: 'cottage',
    when: during(1, 2, 3),
    area: box(1690, 300, 200, 480),
    stand: { x: 1720, y: 850, face: 'right' },
    label: 'Up the hill',
    kind: 'go',
    way: 'right',
    click: (turn) => turn.go({ view: 'downs' }),
    verbs: {
      look: (turn) =>
        turn.say('The door to the hill. My mother has put the bolt on, on the side where we are.'),
    },
  },
  {
    id: 'down',
    view: 'cottage',
    when: during(2, 3),
    area: box(40, 300, 190, 480),
    stand: { x: 200, y: 850, face: 'left' },
    label: 'Down to the village',
    kind: 'go',
    way: 'left',
    click: (turn) => turn.go({ view: 'village' }),
    verbs: {
      look: (turn) =>
        turn.say('The door to the road. One can hear the innkeeper from here, if one doesn’t want to.'),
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
              father('Big as four cart-horses. Sat before the cave, looking at the view.'),
              father('It wished me a good evening.'),
              'And what did you say?',
              father('I said it on the way down.'),
              'But that’s only a *dragon*.',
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
          text: 'Whom did you tell about him?',
          when: ({ flags }) => flags.part === 2,
          lines: ['Whom did you tell about him?', father('Nobody. Only the baker.'), 'That *is* everybody.'],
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
