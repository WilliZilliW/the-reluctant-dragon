import { struck } from './scenes';
import {
  body,
  box,
  charlotte,
  crossed,
  type Doing,
  during,
  george,
  type Hotspot,
  happens,
  keeper,
  type State,
  type Talk,
} from './state';

const daytime = during(2, 3);
const flagged = during(2);
/** There is still something to be made that smokes. */
const needsStraw = ({ flags }: State): boolean => flags.part === 3 && flags.heap !== 'ready';

/** The street before the inn, on the afternoon when St George has come. */
export const village: Hotspot[] = [
  {
    id: 'tower',
    view: 'village',
    when: daytime,
    area: box(190, 60, 170, 330),
    stand: { x: 280, y: 850, face: 'back' },
    label: 'church tower',
    kind: 'look',
    click: (turn) =>
      turn.vary('tower', [
        'The church bell. It hangs where it always hung. One can see it from here, if one looks. Nobody has looked.',
        'An owl lives behind the bell. She has not been swallowed either.',
      ]),
  },
  {
    id: 'rope',
    view: 'village',
    when: daytime,
    area: box(370, 180, 100, 260),
    stand: { x: 430, y: 840, face: 'back' },
    label: 'bell rope',
    kind: 'act',
    click: (turn) => {
      const { bell, niece } = turn.state.flags;
      if (bell) turn.say('It is still swinging a little, and has a leaf on it.');
      else if (niece) {
        turn.say(
          charlotte('Is that where it’s tied up? Stand still. No, stiller. Don’t you ever eat anything?'),
          happens('She climbs on my shoulders.'),
        );
        ring(turn);
      } else
        turn.vary('rope', [
          'The ringer has tied it up, so that nobody rings it by mistake, and gone to bed like my father. I can nearly reach it.',
          'I jump. Nearly does not ring. It would take somebody with a longer neck.',
        ]);
    },
    use: {
      garland: (turn) => {
        if (turn.state.flags.bell) {
          turn.say('It has been rung. If I do it twice they’ll think that it’s a wedding.');
          return;
        }
        turn.drop('garland');
        turn.cue('horse comes');
        turn.say(
          'I throw it. At the third go it stays up there: a bell rope with leaves on.',
          happens(
            'St George’s horse has been watching. He comes across the street, and puts up his neck, and pulls.',
          ),
        );
        ring(turn);
      },
    },
  },
  {
    id: 'curtain',
    view: 'village',
    when: ({ flags, had }) => daytime({ flags } as State) && !had.includes('lace'),
    area: box(960, 130, 190, 190),
    stand: { x: 1040, y: 825, face: 'back' },
    label: 'lace curtain',
    kind: 'take',
    click: (turn) => {
      if (turn.state.flags.part === 2) {
        turn.say(
          'White lace, in the best window of the inn. It is there so that one can see that they have some.',
        );
        return;
      }
      turn.say(charlotte('Do you want the curtain? You can have it. I’ve looked through it long enough.'));
      turn.give('lace');
      turn.say(happens('She reaches in through the window and pulls. It comes down with a sigh.'));
    },
  },
  {
    id: 'garland',
    view: 'village',
    when: flagged,
    area: box(640, 330, 300, 90),
    stand: { x: 780, y: 825, face: 'back' },
    label: 'green garlands',
    kind: 'take',
    click: (turn) => {
      if (turn.state.flags.bell) turn.say('There is a piece missing from it, and a horse who knows why.');
      else if (turn.has('garland')) turn.say('I have one. I am not getting married.');
      else {
        turn.give('garland');
        turn.say('Oak leaves, all along the front of the inn. I take an arm’s length. The horse saw me.');
      }
    },
  },
  {
    id: 'pies',
    view: 'village',
    when: daytime,
    area: box(690, 580, 230, 130),
    stand: { x: 780, y: 850, face: 'back' },
    label: 'forty pies',
    kind: 'look',
    click: (turn) => {
      turn.vary('pies', [
        [
          'Forty pies in four rows. It smells so good that the flags have stopped moving.',
          keeper('Those are for *after!* And they are a penny!'),
        ],
        'Thirty-nine. One place in the third row is empty, and has crumbs in it.',
      ]);
    },
  },
  {
    id: 'stable',
    view: 'village',
    when: flagged,
    area: box(1470, 330, 210, 220),
    stand: { x: 1560, y: 860, face: 'back' },
    label: ({ flags }) => (flags.niece ? 'stable' : 'somebody in the stable'),
    kind: 'act',
    click: (turn) => {
      if (turn.state.flags.niece)
        turn.say('Straw, a trough, and a box in the corner with somebody asleep in it.');
      else turn.talk('eaten');
    },
    use: {
      poem: (turn) => {
        if (turn.state.flags.niece)
          turn.say('I read it to whoever is in the box. He turns over at the rhyme.');
        else comesOut(turn);
      },
    },
    verbs: {
      look: (turn) =>
        turn.say(
          turn.state.flags.niece
            ? 'It is quiet in there now. Somebody is snoring, but not a person.'
            : 'I can see a nose, two plaits and a pie.',
        ),
    },
  },
  {
    id: 'box',
    view: 'village',
    when: ({ flags, had }) => flags.part === 3 && !had.includes('badger'),
    area: box(1470, 360, 210, 190),
    stand: { x: 1560, y: 860, face: 'back' },
    label: 'box in the stable',
    kind: 'look',
    click: (turn) =>
      turn.vary('box', [
        'A badger, in a box with a lock on it. He is asleep. It is the middle of the day, so he is quite right.',
        'On the lid it says: *Second Half.* The innkeeper has the key round his neck.',
      ]),
  },
  {
    id: 'straw',
    view: 'village',
    when: daytime,
    area: box(1690, 640, 170, 130),
    stand: { x: 1680, y: 860, face: 'right' },
    label: 'dry straw',
    kind: 'take',
    click: (turn) => {
      if (!needsStraw(turn.state)) turn.say('Straw, for the stable. It is so dry that it whispers.');
      else if (turn.has('straw')) turn.say('My arms are full of it already. It is going down my neck.');
      else {
        turn.give('straw');
        turn.say('An armful of straw, dry as a sermon. It would burn if one only looked at it.');
      }
    },
  },
  {
    id: 'trough',
    view: 'village',
    when: daytime,
    area: box(1450, 720, 190, 110),
    stand: { x: 1540, y: 880, face: 'back' },
    label: 'horse trough',
    kind: 'look',
    click: (turn) =>
      turn.vary('trough', [
        'Water. The flags are in it as well, upside down, and look better.',
        'A hen is drinking from the other side. We nod.',
      ]),
    use: {
      straw: (turn) => {
        turn.swap('straw', 'wetstraw');
        turn.say(
          'In, and round, and out again. Now it’s wet straw. My father would say something, but he’s in bed.',
        );
      },
    },
  },
  {
    id: 'nosebag',
    view: 'village',
    when: flagged,
    area: box(1340, 380, 110, 140),
    stand: { x: 1420, y: 860, face: 'back' },
    label: 'nosebag with oats',
    kind: 'take',
    click: (turn) => {
      if (turn.state.flags.hens !== 'loose')
        turn.say('Oats. The hens think so too, and have remembered where they hang.');
      else if (turn.has('oats')) turn.say('I have a pocketful. More would be stealing.');
      else {
        turn.give('oats');
        turn.say(
          'I take a pocketful. The horse does not mind. He has had oats all his life, and is looking at the garlands.',
        );
      }
    },
  },
  {
    id: 'horse',
    view: 'village',
    when: flagged,
    on: 'horse',
    area: box(-230, -360, 430, 370),
    stand: { x: 1040, y: 880, face: 'right' },
    label: 'St George’s horse',
    kind: 'look',
    click: (turn) =>
      turn.vary('horse', [
        [
          'White, and very tall.',
          george(
            'Mind your collar, if it is green. He eats anything that is green. I used to have a laurel wreath.',
          ),
        ],
        'He has finished the innkeeper’s window box. Now he looks at the garlands, but they hang too high for his manners.',
      ]),
    use: {
      garland: (turn) => {
        turn.drop('garland');
        turn.say(
          happens('He eats it from one end to the other, like a letter.'),
          'And he looks at me to see how it goes on. It’s lucky that there is more.',
        );
      },
    },
  },
  {
    id: 'helmet',
    view: 'village',
    when: daytime,
    area: box(560, 700, 120, 100),
    stand: { x: 700, y: 850, face: 'left' },
    label: ({ flags }) => (flags.hens === 'seven' ? 'hen in a helmet' : 'St George’s helmet'),
    kind: 'act',
    click: (turn) => {
      const { hens } = turn.state.flags;
      if (hens === 'loose') {
        turn.vary('helmet', [
          'It lies on the bench, the wrong way up. There is a hen in it. She looks at me as if I had not knocked.',
          'She is still in there. She has made herself comfortable. I don’t think that he knows.',
        ]);
        return;
      }
      if (hens === 'seven') {
        turn.say(
          turn.state.flags.part === 2
            ? 'She has stayed. St George says that he can do without it until tomorrow.'
            : 'He has gone up the hill without it. He did not want to ask her to get up.',
        );
        return;
      }
      turn.set({ hens: 'seven' });
      turn.say(
        'Seven.',
        happens('The hen in the helmet stands up to be counted. There is an egg under her.'),
        george('So *that* is why it was warm.', { move: 'starts' }),
        keeper('She… That one’s only visiting!'),
        george('Seven hens, then. And one to come. Thank you.'),
      );
      struck(turn);
    },
  },
  {
    id: 'hens',
    view: 'village',
    when: daytime,
    area: box(700, 850, 330, 100),
    stand: { x: 660, y: 900, face: 'right' },
    label: 'hens',
    kind: 'look',
    click: (turn) => {
      const { hens, part } = turn.state.flags;
      if (hens === 'loose')
        turn.vary('hens', [
          'One, two, three, two again… They won’t stand still. It is like counting soup.',
          'I get five, and then I get nine. They ought to do something all at the same time. Dinner, for example.',
        ]);
      else if (hens === 'six')
        turn.say('Six, and not one more. But somebody clucked, and it was none of these.');
      else
        turn.say(
          part === 2
            ? 'Six here, and one on the bench. Not one of them has been eaten like a pea.'
            : 'They have gone back to not standing still. One feels that it was a great effort for them.',
        );
    },
    use: {
      oats: (turn) => {
        turn.drop('oats');
        turn.set({ hens: 'six' });
        turn.say(
          happens('All at once they are standing in a row, heads down, like people at a counter.'),
          'One, two, three, four, five, six.',
          keeper('Six! Ha! And the *seventh?* Where’s the seventh? Gone! Like a pea!'),
          george('One hen is still a hen. I am sorry.'),
          happens('Somewhere quite near something says *tock*.'),
        );
      },
    },
  },
  {
    id: 'keeper',
    view: 'village',
    when: daytime,
    on: 'keeper',
    area: body(190, 340),
    stand: { x: 1100, y: 880, face: 'left' },
    label: 'the innkeeper',
    kind: 'act',
    person: true,
    click: (turn) => turn.talk(turn.state.flags.part === 2 ? 'keeper' : 'half'),
    verbs: {
      look: (turn) =>
        turn.say(
          turn.state.flags.part === 2
            ? 'He is as round as his pies, and today he is nearly as warm.'
            : 'He is counting tomorrow’s pennies. There is a small key round his neck.',
        ),
    },
  },
  {
    id: 'george',
    view: 'village',
    when: flagged,
    on: 'george',
    area: body(180, 380),
    stand: { x: 640, y: 880, face: 'left' },
    label: 'St George',
    kind: 'act',
    person: true,
    click: (turn) => turn.talk('list'),
    verbs: {
      look: (turn) =>
        turn.vary('sits', [
          'St George. He is quite young, and looks as if he had slept in the armour. He has a list, and a short pencil.',
          'Everybody walks past him a second time. Nobody has asked him whether he would like to sit in the shade.',
        ]),
    },
  },
  {
    id: 'charlotte',
    view: 'village',
    when: ({ flags }) => flags.niece && (flags.part === 2 || flags.part === 3),
    on: 'charlotte',
    area: body(150, 270),
    stand: { x: 1120, y: 930, face: 'right' },
    label: 'Charlotte',
    kind: 'act',
    person: true,
    click: (turn) => turn.talk('charlotte'),
    verbs: { look: (turn) => turn.say('Charlotte. She has crumbs on her, and two hundred questions.') },
  },
  {
    id: 'home from the village',
    view: 'village',
    when: daytime,
    area: box(20, 420, 150, 330),
    stand: { x: 160, y: 860, face: 'left' },
    label: 'Home',
    kind: 'go',
    way: 'left',
    click: (turn) => turn.go({ view: 'cottage' }),
  },
  {
    id: 'to the hill',
    view: 'village',
    when: daytime,
    area: box(1700, 330, 200, 270),
    stand: { x: 1800, y: 850, face: 'right' },
    label: 'Up the hill',
    kind: 'go',
    way: 'right',
    click: (turn) => turn.go({ view: 'downs' }),
  },
];

/** The bell is there, and everybody can hear that it is. */
function ring(turn: Doing): void {
  turn.set({ bell: true });
  turn.cue('bell');
  turn.say(
    keeper('SWALLOWED, I TELL YOU! NOT A SOUND!'),
    george('WHAT?'),
    keeper('I SAID NOT A SOUND! SINCE TUESDAY!'),
    happens('It rings four times more. Then one can hear the innkeeper again, but he has stopped.'),
    george('One bell. In very good health.'),
  );
  struck(turn);
}

const list: Talk = {
  start: 'pencil',
  nodes: {
    pencil: {
      lines: ({ flags }) => [
        george(
          [
            'Good afternoon. Is there anything that I ought to know?',
            'Good afternoon. My list has got shorter. I don’t think that this has ever happened before.',
            'Only one left. I hardly dare to turn the page.',
          ][crossed(flags)] ?? '',
        ),
      ],
      options: [
        {
          text: 'He’s a *good* dragon.',
          lines: [
            'He’s a *good* dragon.',
            george(
              'I believe you. But I also believed the gentleman with the pies. I can only go by what I see and hear.',
            ),
          ],
          stay: true,
        },
        {
          text: 'What’s on your list?',
          lines: ({ flags }) => [
            'What’s on your list?',
            george(
              `${[
                flags.hens === 'seven' ? '' : flags.hens === 'six' ? 'One hen.' : 'Seven hens.',
                flags.bell ? '' : 'One church bell.',
                flags.niece ? '' : 'One niece.',
              ]
                .filter(Boolean)
                .join(' ')} If I saw them alive and well, I could cross them out.`,
            ),
          ],
          stay: true,
        },
        {
          text: 'Couldn’t you just go away?',
          lines: [
            'Couldn’t you just go away?',
            george('They would only send for somebody else. I ought to tell you that I am the nice one.'),
          ],
          stay: true,
        },
        {
          text: 'Could you reach that bell rope?',
          when: ({ flags }) => !flags.bell,
          lines: [
            'Could you reach that bell rope?',
            george(
              'I could. But if I ring it, it is St George ringing for help. The next village would send two more.',
            ),
          ],
          stay: true,
        },
        { text: 'I’ll show you.', lines: ['I’ll show you.', george('Please do. I am in no hurry at all.')] },
      ],
    },
  },
};

const keeperTalk: Talk = {
  start: 'big',
  nodes: {
    big: {
      lines: ({ flags }) => [
        keeper(
          [
            'Big as the church, he is! Bigger! He looked down on it!',
            'So he’s left us *one* thing! He’ll be back for it! They always are!',
            'Two, then! But the *third!* Think of the third!',
          ][crossed(flags)] ?? '',
        ),
      ],
      options: [
        {
          text: 'Aren’t those your hens?',
          when: ({ flags }) => flags.hens === 'loose',
          lines: [
            'Aren’t those your hens?',
            keeper('Those are the ones he left! I had seven! You count them, if they’ll let you!'),
          ],
          stay: true,
        },
        {
          text: 'The bell is up there in the tower.',
          when: ({ flags }) => !flags.bell,
          lines: [
            'The bell is up there in the tower.',
            keeper('Do you *hear* it?'),
            'No.',
            keeper('There you are, then!'),
          ],
          stay: true,
        },
        {
          text: 'Where is Charlotte?',
          when: ({ flags }) => !flags.niece,
          lines: [
            'Where is Charlotte?',
            keeper('Eaten! On Tuesday! In her good shoes!'),
            keeper('And you’re not to go and look in the stable!'),
          ],
          stay: true,
        },
        {
          text: 'What if there isn’t a fight?',
          lines: ['What if there isn’t a fight?', keeper('Forty pies, young man.'), keeper('*Forty.*')],
          stay: true,
        },
        {
          text: 'I have to go.',
          lines: ['I have to go.', keeper('Go! Run! While you’ve still got legs to do it with!')],
        },
      ],
    },
  },
};

const eaten: Talk = {
  start: 'not here',
  nodes: {
    'not here': {
      lines: [charlotte('I’m not here. I’ve been eaten.')],
      options: [
        {
          text: 'You don’t look eaten.',
          lines: [
            'You don’t look eaten.',
            charlotte('It was on Tuesday. I get a pie a day for it, as long as I stay in here.'),
          ],
          stay: true,
        },
        {
          text: 'Come out and show St George.',
          lines: [
            'Come out and show St George.',
            charlotte(
              'And then what? No more pies. And is there a dragon at all? Has anybody *looked*, or did they only run?',
            ),
          ],
          stay: true,
        },
        {
          text: 'I know him. He’s a friend of mine.',
          lines: [
            'I know him. He’s a friend of mine.',
            charlotte(
              'Everybody knows somebody. Does he say anything? Have you got anything of his? Can I see it?',
            ),
          ],
          stay: true,
        },
        {
          text: 'I’ll come back.',
          lines: ['I’ll come back.', charlotte('Bring something to drink. Pies are dry.')],
        },
      ],
    },
  },
};

/** She has read the poem, and believes it. */
function comesOut(turn: Doing): void {
  turn.set({ niece: true });
  turn.say(
    happens('She reads it with her finger.'),
    charlotte('“Up to here in *clover*.” Did he do that with a claw?'),
    'With one.',
    charlotte(
      'If they’d made him up, it would be bones. Nobody makes up clover. Can I meet him? Does he mind questions?',
    ),
    'Nobody has asked him anything for four hundred years.',
    charlotte('Hold my pie.'),
    happens('She climbs over the half-door and goes straight across the street.'),
    george('Are you the niece?'),
    charlotte('Yes. Is that a real spear? Is it heavy? Do you *have* to do it?'),
    george('I am more pleased to see you than I can say.', { mood: 'glad' }),
    keeper('That’s another one! I’ve got lots of them!'),
    charlotte('He’s got one.'),
  );
  struck(turn);
}

const charlotteTalk: Talk = {
  start: 'questions',
  nodes: {
    questions: {
      lines: ({ flags }) => [
        charlotte(
          flags.part === 2
            ? 'When can I see him? Is he blue? Somebody said blue. How far does he go on at the back?'
            : 'Is it true that they’re *talking?* What about? Can’t one go up now?',
        ),
      ],
      options: [
        {
          text: 'Soon. St George has to see the rest first.',
          when: ({ flags }) => flags.part === 2,
          lines: ({ flags }) => [
            'Soon. St George has to see the rest first.',
            charlotte(
              flags.bell
                ? 'The hens? He counts them every night. It’s always seven. He’s ever so disappointed.'
                : 'The bell? That’s only tied up. I could reach it, if I stood on somebody.',
            ),
          ],
        },
        {
          text: 'Would you like to be a Princess?',
          when: ({ flags }) => flags.part === 3 && !flags.princess,
          lines: [
            'Would you like to be a Princess?',
            charlotte('What does she do?'),
            'She sits on a stone and is captive.',
            charlotte('No, thank you. I’ve got a place in the front row. And I’m *not* a captive.'),
            charlotte('There’s only one captive in this village, and he’s asleep in the stable.'),
          ],
          stay: true,
        },
        {
          text: 'How does one get round your uncle?',
          when: ({ flags }) => flags.part === 3,
          lines: [
            'How does one get round your uncle?',
            charlotte(
              'Haven’t you noticed? He’ll believe anything, so long as it’s bad enough. If it’s all right, he goes and looks.',
            ),
          ],
          stay: true,
        },
        {
          text: 'You can meet him tomorrow. Afterwards.',
          when: ({ flags }) => flags.part === 3,
          lines: [
            'You can meet him tomorrow. Afterwards.',
            charlotte('After *what?* Nobody’s going to be hurt, are they?'),
            'No. But don’t tell anybody.',
            happens('She looks at me for a long time. Then she winks, with both eyes.'),
          ],
          stay: true,
        },
        {
          text: 'I have to go.',
          when: ({ flags }) => flags.part === 3,
          lines: ['I have to go.', charlotte('Where? Why? Is it far?')],
        },
      ],
    },
  },
};

/** The innkeeper has a captive, and the key. He gives nothing to whoever asks nicely, and everything to a dreadful tale. */
const half: Talk = {
  start: 'tomorrow',
  nodes: {
    tomorrow: {
      lines: ({ had }) => [
        keeper(
          had.includes('badger')
            ? 'Has he had it? Did he say anything? Did he ask for *me?*'
            : 'Tomorrow at eleven! They’re coming from three parishes! I’ve told them that it’ll be dreadful!',
        ),
      ],
      options: [
        {
          text: 'What is that badger for?',
          when: ({ had }) => !had.includes('badger'),
          lines: [
            'What is that badger for?',
            keeper('He’s the second half! First the dragon, then the badger and my two dogs!'),
            'What does the badger do?',
            keeper('He loses.'),
          ],
          stay: true,
        },
        {
          text: 'Could I have the badger, please?',
          when: ({ had }) => !had.includes('badger'),
          lines: [
            'Could I have the badger, please?',
            keeper('*Have* him? Do you know what I’ve paid for the dogs?'),
          ],
          stay: true,
        },
        {
          text: 'He’d rather go home, you know.',
          when: ({ had }) => !had.includes('badger'),
          lines: [
            'He’d rather go home, you know.',
            keeper('And I’d rather be a duke! We can’t all have what we like!'),
          ],
          stay: true,
        },
        {
          text: 'The dragon has asked for somebody.',
          when: ({ had }) => !had.includes('badger'),
          lines: [
            'The dragon has asked for somebody.',
            keeper('Asked? For who?'),
            'He wants to have them by him, for tomorrow.',
          ],
          next: 'for who',
        },
        {
          text: 'He was very pleased.',
          when: ({ had }) => had.includes('badger'),
          lines: ['He was very pleased.', keeper('Pleased! Dreadful! Tell him that I’ve gone thin!')],
        },
        {
          text: 'I have to go.',
          when: ({ had }) => !had.includes('badger'),
          lines: ['I have to go.', keeper('A penny a pie! Tell your mother!')],
        },
      ],
    },
    'for who': {
      options: [
        {
          text: 'For a Princess.',
          lines: [
            'For a Princess.',
            keeper('We haven’t got one! We’ve got a niece, and she says she won’t!'),
          ],
          stay: true,
        },
        {
          text: 'For somebody brave.',
          lines: [
            'For somebody brave.',
            keeper('Well, that’s not me! And I’ve got a note for it from the doctor!'),
          ],
          stay: true,
        },
        {
          text: 'He didn’t give a name. He said “round”.',
          run: (turn) => {
            turn.say(
              happens('The innkeeper looks down at himself. It takes him a while to get to the end.'),
              keeper('There’s rounder than me.', { mood: 'afraid' }),
              keeper('The *badger’s* round! Take him! Here’s the key! Tell him it’s from all of us!'),
            );
            turn.give('badger');
            turn.say(
              'He is warm, and heavier than he looks, and he goes on sleeping, with his nose in my sleeve.',
            );
          },
        },
      ],
    },
  },
};

export const villageTalks = { list, keeper: keeperTalk, eaten, charlotte: charlotteTalk, half };
