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

const hens: Omit<Hotspot, 'area'> = {
  id: 'hens',
  view: 'village',
  on: 'hen2',
  stand: { x: 1120, y: 772 },
  label: 'hens',
  kind: 'look',
  click: (turn) => {
    const { hens, part } = turn.state.flags;
    if (hens === 'loose')
      turn.vary('hens', [
        'One, two, three, two again… They won’t stand still. It’s like counting soup.',
        'I make it five, and then I make it nine. If only they’d all do the same thing at once. Dinner, for instance.',
      ]);
    else if (hens === 'six')
      turn.say('Six, and not one more. But somebody clucked, and it wasn’t any of these.');
    else
      turn.say(
        part === 2
          ? 'Six here, and one on the bench. Nobody’s been eaten like a pea.'
          : 'They’ve gone back to not standing still.',
      );
  },
  use: {
    oats: (turn) => {
      turn.drop('oats');
      turn.set({ hens: 'six' });
      turn.say(
        happens('All at once they’re standing in a row, heads down, like people at a counter.'),
        'One, two, three, four, five, six.',
        keeper('Six! Ha! And the *seventh?* Where’s the seventh? Gone! Like a pea!'),
        george('One hen is still a hen. I am sorry.'),
      );
      turn.cue('tock');
      turn.say(happens('Somewhere quite near something says *tock*.'));
    },
  },
};

const niece: Omit<Hotspot, 'when'> = {
  id: 'charlotte',
  view: 'village',
  on: 'charlotte',
  area: body(116, 274),
  label: 'Charlotte',
  kind: 'act',
  person: true,
  click: (turn) => turn.talk('charlotte'),
  verbs: {
    look: (turn) => turn.say('Charlotte. She’s got crumbs down her front, and two hundred questions.'),
  },
};

/** The street before the inn, on the afternoon when St George has come. */
export const village: Hotspot[] = [
  {
    id: 'tower',
    view: 'village',
    when: daytime,
    area: box(180, 50, 186, 222),
    stand: { x: 240, y: 725, face: 'back' },
    label: 'church tower',
    kind: 'look',
    click: (turn) =>
      turn.vary('tower', [
        'The church bell, hanging where it always hung. You can see it from here, if you look. Nobody has looked.',
        'An owl lives behind the bell. She hasn’t been swallowed either.',
      ]),
  },
  {
    id: 'rope',
    view: 'village',
    when: daytime,
    area: box(274, 282, 94, 194),
    stand: { x: 300, y: 725, face: 'back' },
    label: 'bell rope',
    kind: 'act',
    click: (turn) => {
      const { bell, niece } = turn.state.flags;
      if (bell) turn.say('It’s still swinging a little.');
      else if (niece) {
        turn.say(
          charlotte('Is that where it’s tied up? Stand still. No, stiller. Are you always this wobbly?'),
        );
        turn.cue('turns round');
        turn.set({ up: true });
        turn.say(happens('She climbs on my shoulders.'));
        ring(turn);
      } else
        turn.vary('rope', [
          'The ringer’s tied it up out of reach, and gone to bed, like my father. I can *nearly* reach it.',
          'I jump. Nearly doesn’t ring. It wants somebody with a longer neck.',
        ]);
    },
    use: {
      garland: (turn) => {
        if (turn.state.flags.bell) {
          turn.say('It’s been rung. If I do it twice they’ll think it’s a wedding.');
          return;
        }
        turn.drop('garland');
        turn.say('I throw it. At the third go it stays up: a bell rope with leaves on.');
        turn.cue('horse comes');
        turn.say(
          happens(
            'St George’s horse has been watching. He comes across the street, puts up his neck, and pulls.',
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
    area: box(1008, 254, 186, 200),
    stand: { x: 1090, y: 725, face: 'back' },
    label: 'lace curtain',
    kind: 'take',
    click: (turn) => {
      if (turn.state.flags.part === 2) {
        turn.say(
          'White lace, in the best window of the inn. It’s there so that everybody can see they’ve got some.',
        );
        return;
      }
      turn.say(
        charlotte('Do you want the curtain? You can have it. I’ve been looking through it since Tuesday.'),
      );
      turn.cue('cloth');
      turn.give('lace');
      turn.say(happens('She reaches in through the window and pulls. It comes down with a sigh.'));
    },
  },
  {
    id: 'garland',
    view: 'village',
    when: flagged,
    area: box(640, 208, 340, 104),
    stand: { x: 800, y: 725, face: 'back' },
    label: 'green garlands',
    kind: 'take',
    click: (turn) => {
      if (turn.state.flags.bell)
        turn.say('There’s a piece missing, and I know a horse who’d like to know where it went.');
      else if (turn.has('garland')) turn.say('One’s enough. I’m not getting married.');
      else {
        turn.cue('leaves');
        turn.give('garland');
        turn.say(
          'Oak leaves, all along the front of the inn. I take an arm’s length. The horse is watching my hands.',
        );
      }
    },
  },
  {
    id: 'pies',
    view: 'village',
    when: daytime,
    area: box(668, 494, 276, 112),
    stand: { x: 806, y: 735, face: 'back' },
    label: 'forty pies',
    kind: 'look',
    click: (turn) => {
      turn.vary('pies', [
        [
          'Forty pies, in four rows. I count them twice, for the smell.',
          keeper('Those are for *after!* And they’re a penny!'),
        ],
        'Thirty-nine. There’s a gap in the third row, with crumbs in it.',
      ]);
    },
  },
  {
    id: 'stable',
    view: 'village',
    when: flagged,
    area: box(1470, 250, 288, 214),
    stand: { x: 1560, y: 760, face: 'back' },
    label: ({ flags }) => (flags.niece ? 'stable' : 'somebody in the stable'),
    kind: 'act',
    click: (turn) => {
      if (turn.state.flags.niece) turn.say('Straw, and a box in the corner with somebody asleep in it.');
      else turn.talk('eaten');
    },
    use: {
      poem: (turn) => {
        if (turn.state.flags.niece)
          turn.say('I read it to whoever’s in the box. He turns over at the rhyme.');
        else comesOut(turn);
      },
    },
    verbs: {
      look: (turn) =>
        turn.say(
          turn.state.flags.niece
            ? 'It’s quiet in there now. Somebody’s snoring, but it isn’t a person.'
            : 'I can see a nose, two plaits and a pie.',
        ),
    },
  },
  {
    id: 'box',
    view: 'village',
    when: ({ flags, had }) => flags.part === 3 && !had.includes('badger'),
    area: box(1470, 330, 216, 150),
    stand: { x: 1560, y: 760, face: 'back' },
    label: 'box in the stable',
    kind: 'look',
    click: (turn) =>
      turn.vary('box', [
        'A badger, in a box with a lock on it. He’s asleep. It’s the middle of the day, so he’s quite right.',
        'On the lid it says *SECOND HALF.* The innkeeper’s got the key round his neck.',
      ]),
  },
  {
    id: 'straw',
    view: 'village',
    when: daytime,
    area: box(1674, 548, 138, 124),
    stand: { x: 1690, y: 755, face: 'right' },
    label: 'dry straw',
    kind: 'take',
    click: (turn) => {
      if (!needsStraw(turn.state)) turn.say('Straw, for the stable. It’s so dry that it whispers.');
      else if (turn.has('straw')) turn.say('My arms are full of it already. So is my collar.');
      else {
        turn.cue('leaves');
        turn.give('straw');
        turn.say('An armful of straw, as dry as a sermon. It would burn if you looked at it.');
      }
    },
  },
  {
    id: 'trough',
    view: 'village',
    when: daytime,
    area: box(1442, 612, 220, 116),
    stand: { x: 1540, y: 775, face: 'back' },
    label: 'horse trough',
    kind: 'look',
    click: (turn) =>
      turn.vary('trough', [
        'Water. The flags are in it too, upside down. They look better.',
        'A hen is drinking from the other side. We nod.',
      ]),
    use: {
      straw: (turn) => {
        turn.cue('dips');
        turn.swap('straw', 'wetstraw');
        turn.say(
          'In, and round, and out again. Now it’s wet straw. My father would have something to say, but he’s in bed.',
        );
      },
    },
  },
  {
    id: 'nosebag',
    view: 'village',
    when: flagged,
    area: box(1356, 338, 92, 122),
    stand: { x: 1400, y: 755, face: 'back' },
    label: 'nosebag with oats',
    kind: 'take',
    click: (turn) => {
      if (turn.state.flags.hens !== 'loose') turn.say('Oats. The hens have remembered where they hang.');
      else if (turn.has('oats')) turn.say('I’ve got a pocketful. Two would be stealing.');
      else {
        turn.give('oats');
        turn.say('I take a pocketful. The horse doesn’t mind. He’s looking at the garlands.');
      }
    },
  },
  {
    id: 'horse',
    view: 'village',
    when: flagged,
    on: 'horse',
    area: box(-182, -394, 322, 402),
    stand: { x: 1040, y: 770, face: 'right' },
    label: 'St George’s horse',
    kind: 'look',
    click: (turn) =>
      turn.vary('horse', [
        [
          'White, and very tall.',
          george('Mind your collar, if it’s green. He eats anything green. I used to have a laurel wreath.'),
        ],
        'He’s finished the innkeeper’s window box. Now he’s looking at the garlands. He could reach them, but he’s been told.',
      ]),
    use: {
      garland: (turn) => {
        turn.drop('garland');
        turn.cue('munches');
        turn.say(
          happens('He starts at one end, and goes on till he comes to my hand.'),
          'Well, he likes it. It’s lucky there’s more.',
        );
      },
    },
  },
  {
    id: 'helmet',
    view: 'village',
    when: daytime,
    area: box(522, 500, 98, 116),
    stand: { x: 690, y: 745, face: 'left' },
    label: ({ flags }) => (flags.hens === 'seven' ? 'hen in a helmet' : 'St George’s helmet'),
    kind: 'act',
    click: (turn) => {
      const { hens } = turn.state.flags;
      if (hens === 'loose') {
        turn.vary('helmet', [
          'It’s on the bench, the wrong way up. There’s a hen in it. She looks at me as if I hadn’t knocked.',
          'She’s still in there. I don’t think he knows.',
        ]);
        return;
      }
      if (hens === 'seven') {
        turn.say(
          turn.state.flags.part === 2
            ? 'She’s stayed. St George says he can do without it till tomorrow.'
            : 'He’s gone up the hill without it. He didn’t like to ask her to get up.',
        );
        return;
      }
      turn.set({ hens: 'seven' });
      turn.say(
        'Seven.',
        happens('The hen in the helmet stands up to be counted. There’s an egg under her.'),
        george('So *that* is why it was warm.', { move: 'starts' }),
        keeper('She… That one’s only visiting!'),
        george('Seven hens, then. And one to come. Thank you.'),
      );
      struck(turn);
    },
  },
  // Wherever they are: one of those in the middle has the place of all of them.
  { ...hens, when: flagged, area: box(-180, -92, 412, 136) },
  // On the day of the feast they are at the haystack, close together.
  { ...hens, when: during(3), area: box(-78, -86, 188, 152) },
  {
    id: 'keeper',
    view: 'village',
    when: daytime,
    on: 'keeper',
    area: body(150, 336),
    // High up in the street: with five answers and five things to carry the text comes up to their knees.
    stand: { x: 1100, y: 716, face: 'left' },
    label: 'the innkeeper',
    kind: 'act',
    person: true,
    click: (turn) => turn.talk(turn.state.flags.part === 2 ? 'keeper' : 'half'),
    verbs: {
      look: (turn) =>
        turn.say(
          turn.state.flags.part === 2
            ? 'He’s as round as his pies, and today he’s nearly as hot.'
            : 'He’s counting tomorrow’s pennies. There’s a small key round his neck.',
        ),
    },
  },
  {
    id: 'george',
    view: 'village',
    when: flagged,
    on: 'george',
    area: body(130, 384),
    stand: { x: 640, y: 758, face: 'left' },
    label: 'St George',
    kind: 'act',
    person: true,
    click: (turn) => turn.talk('list'),
    verbs: {
      look: (turn) =>
        turn.vary('sits', [
          'St George. He’s quite young, and he looks as if he’d slept in the armour. He’s got a list, and a very short pencil.',
          'Everybody walks past him twice, to look. It’s hot in the sun, and nobody’s said so to him.',
        ]),
    },
  },
  // Beside St George, and the next day before the inn.
  {
    ...niece,
    when: ({ flags }) => flags.niece && flags.part === 2 && !flags.up,
    stand: { x: 250, y: 752, face: 'right' },
  },
  {
    ...niece,
    when: ({ flags }) => flags.niece && flags.part === 3,
    stand: { x: 1120, y: 716, face: 'right' },
  },
  {
    id: 'home from the village',
    view: 'village',
    when: daytime,
    area: box(0, 500, 160, 260),
    stand: { x: 150, y: 750, face: 'left' },
    label: 'Home',
    kind: 'go',
    way: 'left',
    click: (turn) => {
      turn.cue('door');
      turn.go({ view: 'cottage' });
    },
  },
  {
    id: 'to the hill',
    view: 'village',
    when: daytime,
    area: box(1764, 250, 156, 276),
    stand: { x: 1810, y: 745, face: 'right' },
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
    happens('It rings four times more. Then you can hear the innkeeper again, but he’s stopped.'),
    george('One bell. In very good health.'),
  );
  turn.set({ up: false });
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
            'Good afternoon. My list has got shorter. That has never happened before.',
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
              'I believe you. But I believed the gentleman with the pies, too. I can only go by what I see and hear.',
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
            george('They would only send for somebody else. I am told that I am the nice one.'),
          ],
          stay: true,
        },
        {
          text: 'Could you reach that bell rope?',
          when: ({ flags }) => !flags.bell,
          lines: [
            'Could you reach that bell rope?',
            george(
              'I could. But then it would be St George ringing for help, and the next village would send two more.',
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
              'And then what? No more pies. And is there a dragon at all? Did anybody *look*, or did they just run?',
            ),
          ],
          stay: true,
        },
        {
          text: 'I know him. He’s a friend of mine.',
          lines: [
            'I know him. He’s a friend of mine.',
            charlotte('What does he say, then? Have you got anything of his? Can I see it?'),
          ],
          stay: true,
        },
        {
          text: 'I’ll come back.',
          lines: ['I’ll come back.', charlotte('Bring something to drink, will you? Pies are dry.')],
        },
      ],
    },
  },
};

/** She has read the poem, and believes it. */
function comesOut(turn: Doing): void {
  turn.say(
    happens('She reads it with her finger.'),
    charlotte('“Up to here in *clover*.” Did he do that with a claw?'),
    'With one.',
    charlotte(
      'If they’d made him up, it’d be bones. Nobody makes up *clover.* Can I meet him? Does he mind questions?',
    ),
    'He’s been waiting for some.',
  );
  turn.set({ niece: true });
  turn.say(
    happens('She climbs over the half-door and goes straight across the street.'),
    george('Are you the niece?'),
    charlotte('Yes. Is that a real spear? Is it heavy? Do you *have* to do it?'),
    george('I am more pleased to see you than I can say.', { mood: 'glad' }),
    keeper('That’s another one! I’ve got dozens!'),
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
            : 'Is it true that they’re *talking?* What about? Can’t I go up now?',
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
            charlotte('Haven’t you noticed? He’ll believe anything, as long as it’s *dreadful.*'),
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
            : 'Tomorrow at eleven! They’re coming from three parishes! I’ve told them it’ll be dreadful!',
        ),
      ],
      options: [
        {
          text: 'What is that badger for?',
          when: ({ had }) => !had.includes('badger'),
          lines: [
            'What is that badger for?',
            keeper('He’s the second half! First the dragon, then the badger against my two dogs!'),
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
            'He’d like the company. Before tomorrow.',
          ],
          next: 'for who',
        },
        {
          text: 'He was very pleased.',
          when: ({ had }) => had.includes('badger'),
          lines: ['He was very pleased.', keeper('Pleased! Dreadful! Tell him I’ve gone thin!')],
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
          lines: ['For somebody brave.', keeper('Well, that’s not me! I’ve got a note from the doctor!')],
          stay: true,
        },
        {
          text: 'He didn’t give a name. He said “round”.',
          run: (turn) => {
            turn.say(
              happens('The innkeeper looks down at himself. It takes a while.'),
              keeper('There’s rounder than me.', { mood: 'afraid' }),
              keeper('The *badger’s* round! Take him! Here’s the key! Tell him it’s from all of us!'),
            );
            turn.give('badger');
            turn.say(
              'He’s warm, and heavier than he looks, and he goes on sleeping, with his nose up my sleeve.',
            );
          },
        },
      ],
    },
  },
};

export const villageTalks = { list, keeper: keeperTalk, eaten, charlotte: charlotteTalk, half };
