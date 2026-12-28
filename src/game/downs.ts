import { morning, settled } from './scenes';
import {
  arranged,
  body,
  box,
  type Does,
  type Doing,
  dragon,
  during,
  george,
  type Hotspot,
  happens,
  type State,
  type Talk,
} from './state';

const early = during(1, 2, 3);
/** Everything is arranged one thing after another, and while the right place is not found yet the dragon can be touched. */
const searching = ({ flags }: State): boolean => flags.part === 3 && !flags.place;

/** A thing on the hill that is also a word for the poem. */
const finds =
  (word: string, first: string, later: Does): Does =>
  (turn) => {
    if (turn.state.flags.part === 1) {
      const known = turn.knows(word);
      turn.note(word);
      if (known && turn.state.flags.fed) later(turn);
      else {
        turn.say(first);
        if (turn.state.flags.fed)
          turn.vary('kept', ['That’s a *thing.* I’ll keep the word for him.', 'I’ll keep that word, too.']);
      }
    } else later(turn);
  };

const says =
  (...all: string[]): Does =>
  (turn) =>
    turn.vary(`downs ${all[0]}`, all);

/** The outline of him as he lies there, measured from the middle of him at his full size. */
const HIM: [number, number][] = [
  [-516, -462],
  [-505, -375],
  [-342, -375],
  [-310, -207],
  [-315, -87],
  [-391, -5],
  [-65, 16],
  [185, 38],
  [380, 43],
  [560, 22],
  [571, -250],
  [446, -272],
  [380, -228],
  [272, -272],
  [-65, -272],
  [-207, -457],
  [-179, -609],
  [-283, -641],
  [-391, -560],
];

/** The hill in the first three parts: the dragon, the view, and later St George. */
export const downs: Hotspot[] = [
  {
    id: 'sky',
    view: 'downs',
    when: early,
    // Over his head, which it must not cover.
    area: {
      points: [
        [250, 40],
        [1880, 40],
        [1880, 240],
        [1560, 240],
        [1310, 300],
        [1250, 290],
        [1235, 160],
        [1130, 150],
        [1020, 225],
        [900, 290],
        [250, 290],
      ],
    },
    label: ({ flags }) => (flags.part === 1 ? 'evening sky' : 'sky'),
    kind: 'look',
    click: (turn) =>
      finds(
        'moon',
        'The sun’s nearly gone. On the other side the moon’s coming up. Nobody else has noticed.',
        says(
          turn.state.flags.part === 1
            ? 'The moon’s up. It’s looking at the sheep, and seems to have got to nine.'
            : 'Blue, with rooks in it. They go over in the evening. Just now they’re only going about.',
        ),
      )(turn),
  },
  {
    id: 'vale',
    view: 'downs',
    when: early,
    area: box(190, 325, 460, 190),
    label: 'the vale',
    kind: 'look',
    click: finds(
      'chimneys',
      'Our village, very small. Forty chimneys, and a supper under every one.',
      says(
        'The village has its flags out. From up here it looks like washing.',
        'You can see everything they do down there. He says it’s as good as a book, only without a plot.',
      ),
    ),
  },
  {
    id: 'cave',
    view: 'downs',
    when: early,
    // What is seen of it above his back.
    area: {
      points: [
        [1500, 475],
        [1530, 390],
        [1610, 325],
        [1720, 300],
        [1840, 325],
        [1905, 420],
        [1905, 500],
        [1790, 500],
        [1745, 535],
        [1690, 515],
        [1590, 485],
      ],
    },
    stand: { x: 1440, y: 806, face: 'right' },
    label: 'cave',
    kind: 'look',
    click: says(
      'It goes in a long way. It smells of stone, and of somebody who’s been on his own.',
      'He says there’s a very good echo in there, but it never starts.',
    ),
  },
  {
    id: 'sheep',
    view: 'downs',
    when: early,
    area: box(215, 555, 320, 155),
    stand: { x: 380, y: 750, face: 'back' },
    label: 'my father’s sheep',
    kind: 'look',
    click: (turn) => {
      turn.cue('baa');
      finds(
        'sheep',
        'My father’s sheep. They’ve sat down in a half circle, as if somebody had promised them a reading.',
        says(
          'They’ve moved closer to him. At night they sleep along his side, where it’s warm.',
          'All there. He counts them for my father now. He says it’s no trouble. It scans.',
        ),
      )(turn);
    },
  },
  {
    id: 'stone',
    view: 'downs',
    when: early,
    area: box(560, 570, 275, 145),
    stand: { x: 700, y: 750, face: 'back' },
    label: ({ flags }) => (flags.princess ? 'the Princess' : 'big flat stone'),
    kind: 'look',
    click: (turn) => {
      if (turn.state.flags.princess)
        turn.vary('sits', [
          'From the front she’s a badger in a curtain. From the back row she’ll break your heart.',
          'She hasn’t said a word since noon. She’s very good at it.',
        ]);
      else
        finds(
          'giants',
          'A big flat stone. They say giants put it there, and then went off to look for another.',
          says('It’s as high as a table. If you put anybody up there, you’d see them from everywhere.'),
        )(turn);
    },
    use: {
      badger: (turn) =>
        turn.say(
          'A badger on a stone. He looks exactly like a badger on a stone.',
          george(
            'He is very like an aunt of mine. But I can’t rescue an aunt. The rules are strict about it.',
          ),
          'I take him down again. He never noticed he was up.',
        ),
      lace: (turn) =>
        turn.say(
          'A stone in lace.',
          happens('St George bows to it. Then he comes closer, and straightens up again.'),
        ),
      princess: (turn) => {
        turn.drop('princess');
        turn.set({ princess: true });
        turn.say(
          happens('I set her on the stone. Her head goes down at once, as if in sorrow.'),
          george('Madam.', { move: 'bows' }),
          dragon('Is she staying long? What does one give her to eat?'),
        );
        settled(turn);
      },
    },
  },
  {
    id: 'clover',
    view: 'downs',
    when: early,
    area: box(1000, 790, 400, 95),
    stand: { x: 940, y: 806, face: 'right' },
    label: 'clover',
    kind: 'look',
    click: finds(
      'clover',
      'Clover. He’s lying in it up to the elbows, and hasn’t noticed, because of the view.',
      says(
        'Up to here in clover. I’ll never see it again without the rest of the poem.',
        'There’s one with four leaves. I leave it where he’ll find it.',
      ),
    ),
  },
  {
    id: 'heap',
    view: 'downs',
    // It is not there before he has shown what he can do.
    when: ({ flags, talk }) => flags.part === 3 && talk?.id !== 'persuade',
    area: box(1600, 815, 270, 120),
    stand: { x: 1540, y: 806, face: 'right' },
    label: ({ flags }) =>
      flags.heap === 'bare'
        ? 'small black spot'
        : flags.heap === 'straw'
          ? 'heap of straw'
          : 'heap of straw and wet leaves',
    kind: 'act',
    click: (turn) => {
      const { heap } = turn.state.flags;
      if (heap === 'bare')
        turn.say(
          'This is where the spark came down. It’s as big as a penny. Nobody ever ran away from a penny.',
        );
      else if (heap === 'ready')
        turn.say('Dry below and wet on top. One spark, and nobody up here will see their own feet.');
      else {
        turn.set({ heap: 'bare' });
        turn.say('Shall we try it?', dragon('Stand back a little. Not that it matters.'));
        turn.cue('flash');
        turn.say(
          happens('It burns beautifully. It’s all over before I can say so.'),
          george('Very pretty. Was there meant to be any smoke?'),
          'So I need new straw, and something that burns *worse.*',
        );
      }
    },
    use: {
      straw: (turn) => {
        if (turn.state.flags.heap === 'straw') {
          turn.say('That’s enough straw. More of the same would only be over sooner.');
          return;
        }
        turn.drop('straw');
        turn.cue('leaves');
        turn.set({ heap: 'straw' });
        turn.say('Dry straw, a good armful, right on the spot.');
      },
      bracken: (turn) => onTop(turn, 'bracken'),
      wetstraw: (turn) => onTop(turn, 'wetstraw'),
    },
  },
  {
    id: 'horse up here',
    view: 'downs',
    when: during(3),
    on: 'horse',
    area: box(-230, -360, 430, 370),
    stand: { x: 640, y: 750, face: 'back' },
    label: 'St George’s horse',
    kind: 'look',
    click: (turn) =>
      turn.vary('horse up here', [
        'He’s found the juniper that St George practises on. There’s less to aim at every hour.',
        'He eats, and looks at the dragon, and eats. I think he takes him for a hedge.',
      ]),
  },
  {
    id: 'dragon',
    view: 'downs',
    when: early,
    on: 'dragon',
    area: { points: HIM },
    // Not nearer: when he bows his head, his snout comes down as far as 840.
    stand: { x: 745, y: 750, face: 'right' },
    label: 'the dragon',
    kind: 'act',
    person: true,
    click: (turn) => {
      const { part, fed } = turn.state.flags;
      if (part === 1 && fed) {
        turn.vary('verses', [
          dragon('Shall we? Read it as if you meant it.'),
          dragon('Once more, then. I am listening with everything.'),
        ]);
        turn.puzzle('verses');
      } else turn.talk(part === 1 ? 'hungry' : part === 2 ? 'visitors' : 'dragon');
    },
    verbs: {
      look: (turn) => {
        const { part, red } = turn.state.flags;
        if (part === 1)
          turn.vary('dragon', [
            'Four legs, a long tail, and scales as blue as the inside of a shell. No wings. He walked.',
            'He’s crossed his paws. I don’t think he knows that he’s supposed to look dreadful.',
          ]);
        else if (red)
          turn.say('My mother’s flannel, twice round. He looks dreadful, and very well looked after.');
        else turn.say('He’s lying where he can see the path. When somebody comes, his tail knows first.');
      },
    },
    use: {
      supper: (turn) => {
        turn.drop('supper');
        turn.set({ fed: true, met: true });
        turn.note('mutton');
        turn.cue('eats');
        turn.say(
          happens('He eats it very politely, and very fast, and washes the pot in the dew.'),
          happens('Then he opens the other eye.'),
          dragon('*That* was a supper. Now there are two of me.', { mood: 'glad' }),
          dragon(
            'One would like to do something in return. I could read to you. It is called *Lines Written Lying Down.*',
          ),
          'Is it long?',
          dragon('Four lines. I began it before there was a church. It still has three holes in it.'),
          dragon(
            'I have the rhymes. It is the *things* that I cannot find. If you should see one lying about, do tell me.',
          ),
        );
      },
      flannel: (turn) => {
        if (!turn.state.flags.place) {
          turn.say('Round what? There’s a great deal of him, and most of it’s ticklish.');
          return;
        }
        turn.drop('flannel');
        turn.cue('cloth');
        turn.set({ red: true });
        turn.say(
          happens('Twice round the neck, and tied at the back. The spare place is as red as a pillar box.'),
          dragon('How warm it is! Is it always like this, having a mother?', { mood: 'glad' }),
          george('I can see it from here. I could see it from Wales.'),
        );
        settled(turn);
      },
    },
  },
  ...zones(),
  {
    id: 'george up here',
    view: 'downs',
    when: during(3),
    on: 'george',
    area: body(180, 380),
    label: 'St George',
    kind: 'act',
    person: true,
    stand: { x: 650, y: 758, face: 'left' },
    click: (turn) => turn.talk('plans'),
    verbs: {
      look: (turn) =>
        turn.vary('george', [
          'He’s put his spear down in the grass, a good way off, so as not to be rude.',
          'He stands very straight, even in clover. I think it’s the armour. He’d be a comfortable person without it.',
        ]),
    },
  },
  {
    id: 'home',
    view: 'downs',
    when: early,
    area: box(10, 480, 200, 175),
    stand: { x: 130, y: 700, face: 'left' },
    label: 'Home',
    kind: 'go',
    way: 'left',
    click: (turn) => {
      turn.cue('door');
      turn.go({ view: 'cottage' });
    },
  },
  {
    id: 'to the village',
    view: 'downs',
    when: during(2, 3),
    area: box(0, 705, 260, 215),
    stand: { x: 150, y: 806, face: 'left' },
    label: 'Down to the village',
    kind: 'go',
    way: 'down',
    click: (turn) => turn.go({ view: 'village' }),
  },
];

/** Something wet that is laid where he had his fire. */
function onTop(turn: Doing, what: 'bracken' | 'wetstraw'): void {
  const { heap } = turn.state.flags;
  if (heap === 'bare') {
    turn.say(what === 'bracken' ? 'We try it with just the bracken.' : 'We try it with just the wet straw.');
    turn.cue('spark');
    turn.say(
      happens('The spark says *tss*.'),
      dragon('I don’t think it wants to.'),
      'I pick it up again. It needs something under it that’s in a better mood.',
    );
    return;
  }
  for (const item of ['bracken', 'wetstraw', 'straw']) if (turn.has(item)) turn.drop(item);
  turn.cue('leaves');
  turn.set({ heap: 'ready' });
  turn.say(
    what === 'bracken'
      ? 'Dry straw below, and wet bracken on top.'
      : 'Dry straw below, and wet straw on top.',
    dragon('Shall I?'),
    george('Better not. It is never as good the second time.'),
  );
  settled(turn);
}

/** He goes on talking while one looks for the place where he does not notice it. */
function zones(): Hotspot[] {
  const zone = (
    id: string,
    label: string,
    area: ReturnType<typeof box>,
    stand: [number, number],
    click: Does,
  ): Hotspot => ({
    id,
    view: 'downs',
    when: searching,
    on: 'dragon',
    area,
    stand: { x: stand[0], y: stand[1], face: 'right' },
    label,
    kind: 'act',
    click,
  });
  return [
    zone('nose', 'his nose', box(-527, -478, 141, 120), [878, 750], (turn) => {
      turn.cue('sneeze');
      turn.say(
        happens('He sneezes. Something small and hot goes past my ear.'),
        dragon('I beg your pardon! That is how it is done, you know. It comes of being tickled.'),
      );
    }),
    zone('foreleg', 'behind his foreleg', box(-87, -120, 130, 125), [1240, 806], (turn) => {
      turn.cue('giggles');
      turn.say(
        dragon('…so that a rook, properly *speahahahaha!*'),
        happens('He giggles, and the hill giggles with him. Down in the vale somebody takes in the washing.'),
      );
    }),
    zone('belly', 'his belly', box(54, -120, 130, 125), [1420, 806], (turn) => {
      turn.cue('giggles');
      turn.say(
        happens('He stops in the middle of a word, rolls over on his back, and we have to wait for him.'),
        dragon('Not there. *Please* not there. Where was I? Rooks.'),
      );
    }),
    zone('tail', 'his tail', box(402, -250, 174, 283), [1660, 806], (turn) =>
      turn.say(
        happens('The tail gets up and goes and lies down somewhere else.'),
        dragon('Did you startle it? It lives such a long way off. It hears so little.'),
      ),
    ),
    zone('neck', 'the folds of his neck', box(-293, -272, 196, 152), [1080, 806], (turn) => {
      turn.set({ place: true });
      turn.say(
        dragon(
          '…and then one might ask what became of the rooks. They went over, but over *what?* Nobody asks…',
        ),
        happens('I pinch harder. He has got to the fourth rook.'),
        george('There?'),
        'There. You could hang a hat on it.',
        dragon('Hang what on what?'),
        george(
          'Splendid. Now I only have to *see* it. One sees so little at a gallop. If there were something red round it, that would do for both.',
        ),
      );
    }),
  ];
}

/** He says what is missing, unless he can smell it. */
const oneEye: Does = (turn) => {
  if (turn.has('supper'))
    turn.say(
      dragon('Forgive me, I keep one eye shut until supper. I am no company before… Is that *mutton?*'),
    );
  else
    turn.say(
      dragon('Forgive me, I keep one eye shut until supper. I am no company before supper.'),
      dragon('It has been some time now. About four hundred years.'),
    );
};

/** The first words. He keeps one eye shut, so that one can see what is missing. */
const first: Talk = {
  start: 'who',
  nodes: {
    who: {
      options: [
        {
          text: 'Good evening. I’m the shepherd’s boy.',
          lines: [
            'Good evening. I’m the shepherd’s boy.',
            dragon('Good evening! There, you see how easy it is? The last gentleman ran.', { mood: 'glad' }),
            'That was my father.',
            dragon('He has a very good stride.'),
          ],
          run: oneEye,
        },
        {
          text: 'I haven’t brought anything to throw.',
          lines: [
            'I haven’t brought anything to throw.',
            dragon('Nothing at all? Well! That is a beginning.'),
          ],
          run: oneEye,
        },
      ],
    },
  },
};

const hungry: Talk = {
  start: 'half a mind',
  nodes: {
    'half a mind': {
      lines: ({ items }) => [
        dragon(
          items.includes('supper')
            ? 'I don’t want to say anything about the pot. I only mention that there is one.'
            : 'Do ask me something. I shall answer with half my mind. The other half is at supper.',
        ),
      ],
      options: [
        {
          text: 'What are you doing up here?',
          lines: [
            'What are you doing up here?',
            dragon('Looking! Inside there is a great deal of rock, and nobody to remark on it to.'),
          ],
          stay: true,
        },
        {
          text: 'Are you going to eat the sheep?',
          lines: [
            'Are you going to eat the sheep?',
            dragon('Eat *them?* But we have been introduced!', { mood: 'afraid' }),
          ],
          stay: true,
        },
        {
          text: 'Can you breathe fire?',
          lines: ['Can you breathe fire?', dragon('Not before supper.')],
          stay: true,
        },
        {
          text: 'I was just coming to the pot.',
          when: ({ items }) => items.includes('supper'),
          lines: ['I was just coming to the pot.', dragon('There is no hurry. I am hardly looking at it.')],
        },
        {
          text: 'I’ll see what there is at home.',
          when: ({ items }) => !items.includes('supper'),
          lines: ['I’ll see what there is at home.', dragon('Would you? Only if nobody wants it.')],
        },
      ],
    },
  },
};

const goodnight: Talk = {
  start: 'late',
  nodes: {
    late: {
      lines: [
        dragon('But it is late, and you will be wanted at home. Good night, then.'),
        dragon(
          'I always said good night, in there. It seemed polite. One gets out of the way of being answered.',
          { mood: 'sad' },
        ),
      ],
      options: [
        {
          text: 'Was there nobody there at all?',
          once: 'talk',
          lines: [
            'Was there nobody there at all?',
            dragon('There was the echo. We did not get on. It always had to have the last word.'),
          ],
          stay: true,
        },
        {
          text: 'Good night, dragon.',
          run: (turn) => {
            turn.say(
              happens('He looks as if I’d given him something, and he didn’t know where to put it.'),
              happens('He says it twice more while I’m going down the hill. I answer both times.'),
            );
            turn.set({ part: 2 });
            turn.go({ view: 'village', variant: 'day' });
          },
        },
      ],
    },
  },
};

const visitors: Talk = {
  start: 'hello',
  nodes: {
    hello: {
      lines: [
        dragon('It is you! I told the sheep that it would be you. What are they hanging out down there?'),
      ],
      options: [
        {
          text: 'Flags. They’ve sent for St George.',
          lines: [
            'Flags. They’ve sent for St George.',
            dragon('How kind of them! Who is he?'),
            'He’s come to fight you.',
            dragon('To *what?*', { mood: 'afraid', move: 'starts' }),
          ],
          next: 'what now',
        },
      ],
    },
    'what now': {
      options: [
        {
          text: 'You could fight him.',
          lines: [
            'You could fight him.',
            dragon('I would do almost anything to oblige you. This is what the “almost” is for.'),
          ],
          stay: true,
        },
        {
          text: 'You could hide.',
          lines: [
            'You could hide.',
            dragon(
              'From *visitors?* I have done nothing else for four hundred years. I was very good at it. I don’t recommend it.',
            ),
          ],
          stay: true,
        },
        {
          text: 'You could go away.',
          lines: [
            'You could go away.',
            dragon('But I have only just been said good night to.', { mood: 'sad' }),
          ],
          stay: true,
        },
        {
          text: 'I’ll arrange something.',
          lines: [
            'I’ll arrange something.',
            dragon('Would you? You arrange so well. You arranged the supper.', { mood: 'glad' }),
          ],
        },
      ],
    },
  },
};

/** St George and the dragon have met. Both of them would rather not, and the Boy has to find what makes it worth while. */
const persuade: Talk = {
  start: 'pity',
  nodes: {
    pity: {
      options: [
        {
          text: 'It would be a great honour.',
          once: 'talk',
          lines: ['It would be a great honour.', dragon('I had one of those once. It got damp.')],
          stay: true,
        },
        {
          text: 'Can’t you both just say no?',
          once: 'talk',
          lines: [
            'Can’t you both just say no?',
            george('Then they would send for somebody else. And *he* would not have read the poem.'),
          ],
          stay: true,
        },
        {
          text: 'It needn’t be a real one.',
          once: 'talk',
          lines: [
            'It needn’t be a real one.',
            george(
              'I have always thought that nobody need be hurt. It is not a thing one can say in armour.',
            ),
            dragon('Then why go to the trouble? One could sit here and not be hurt, as we are doing now.'),
          ],
          stay: true,
        },
        {
          text: 'There’ll be a banquet afterwards.',
          run: (turn) => {
            turn.say(
              dragon('With people?'),
              'With everybody.',
              dragon('*Everybody.* And would they stay for a bit? When they had finished eating?'),
              'If somebody reads to them.',
              dragon('Where would he like me to stand?', { mood: 'glad' }),
              george('But it has to *look* like something. I know what they come for.'),
              george('They want smoke. They want to see something red. And there ought to be a Princess.'),
              'Is that all?',
              george('I can bring the spear.'),
              dragon('I could do a little fire. I have not done it since I was small.'),
            );
            turn.cue('spark');
            turn.say(
              happens(
                'He holds his breath till his ears go dark. Out comes one spark, and burns a spot in the grass.',
              ),
              dragon('There. It was never my best subject.'),
            );
          },
        },
      ],
    },
  },
};

const plans: Talk = {
  start: 'what else',
  nodes: {
    'what else': {
      lines: ({ flags }) => [
        george(
          [
            'Smoke, something red, a Princess. I am sorry to be a trouble.',
            'That is one of them. You are quick! Mostly I have to make do with a flag and a drum.',
            'Only one more. I never thought that it could be done.',
          ][arranged(flags)] ?? '',
        ),
      ],
      options: [
        {
          text: 'About the smoke.',
          when: ({ flags }) => flags.heap !== 'ready',
          lines: [
            'About the smoke.',
            george('People feel cheated without it. One spark is enough, if it falls on the right thing.'),
            george('Somebody must know. There is always one house in a village with a chimney that smokes.'),
          ],
          stay: true,
        },
        {
          text: 'About something red.',
          when: ({ flags }) => !flags.red,
          lines: ({ flags }) =>
            flags.place
              ? [
                  'About something red.',
                  george(
                    'I practise, but one sees so little at a gallop. This morning I speared a juniper. It had done nothing.',
                  ),
                  george(
                    'If there were something red round the place, I could aim, and they would have their red.',
                  ),
                ]
              : [
                  'About something red.',
                  george(
                    'First I must know where to put the spear. It has to be somewhere that he wouldn’t notice.',
                  ),
                  george(
                    'I have asked him. He thinks that he would notice it everywhere, but he has never tried.',
                  ),
                ],
          stay: true,
        },
        {
          text: 'About the Princess.',
          when: ({ flags }) => !flags.princess,
          lines: ['About the Princess.', george('It is being a captive that counts. The rest is lace.')],
          stay: true,
        },
        {
          text: 'Have you done many of these?',
          lines: [
            'Have you done many of these?',
            george('Eleven. Nine had left before I came, and one was a cow.'),
            'And the last one?',
            george('We write to each other.'),
          ],
          stay: true,
        },
        {
          text: 'I’ll go and look.',
          lines: ['I’ll go and look.', george('Do. We are quite comfortable. He is telling me about rhyme.')],
        },
      ],
    },
  },
};

const dragonTalk: Talk = {
  start: 'company',
  nodes: {
    company: {
      lines: ({ flags }) => [
        dragon(
          [
            'We are looking for a rhyme for “George”. There is only “gorge”, and he never does.',
            'How it all comes together! I have asked him to stand nearer. He was so far from the sheep.',
            'He has asked me to call him George. I have asked him to call me anything he likes.',
          ][arranged(flags)] ?? '',
        ),
      ],
      options: [
        {
          text: 'Where would you notice it least?',
          when: ({ flags }) => !flags.place,
          lines: [
            'Where would you notice it least?',
            dragon(
              'If I had noticed, I should know. You had better pinch me here and there. I shall go on talking.',
            ),
            dragon('If I stop, it was the wrong place.'),
          ],
          stay: true,
        },
        {
          text: 'Have you got more than one spark?',
          when: ({ flags }) => flags.heap !== 'ready',
          lines: [
            'Have you got more than one spark?',
            dragon('Two, on a good day. I should not like to promise a good day.'),
          ],
          stay: true,
        },
        {
          text: 'There has to be a Princess.',
          when: ({ flags }) => !flags.princess,
          lines: ['There has to be a Princess.', dragon('I have never had one. Do they mind being read to?')],
          stay: true,
        },
        {
          text: 'Do you like him?',
          lines: [
            'Do you like him?',
            dragon('He listens right to the *end.* Do you know how rare that is?', { mood: 'glad' }),
            dragon('I do hope that he won’t fall off. It is a very high horse.'),
          ],
          stay: true,
        },
        {
          text: 'I’ll be back.',
          lines: ['I’ll be back.', dragon('We shall be here. *We!* What a nice word that is.')],
        },
      ],
    },
  },
};

/** The evening before. Everything is there, and nobody goes home at once. */
const evening: Talk = {
  start: 'afterwards',
  nodes: {
    afterwards: {
      options: [
        {
          text: 'Where do you ride to?',
          once: 'talk',
          lines: ['Where do you ride to?', george('To the next place. It is usually raining there.')],
          stay: true,
        },
        {
          text: 'Don’t they ask you to stay?',
          run: (turn) => {
            turn.say(
              george('People are so very pleased to see me *come*.', { mood: 'sad' }),
              george('I don’t believe anybody has ever asked me to stay.', { mood: 'sad' }),
              happens('The rooks go over. Nobody asks over what.'),
              dragon('It is a large hill.'),
              dragon('I only mention it.'),
              happens('St George looks at the hill for a long time.'),
              'I have to go home.',
              dragon('Good night.'),
              'Good night.',
              george('Good night.'),
              happens('The dragon counts under his breath.'),
              dragon('*Two!* In one evening.', { mood: 'glad' }),
            );
            turn.set({ part: 4, round: 1 });
            turn.go({ variant: 'fight' });
            morning(turn);
          },
        },
      ],
    },
  },
};

export const downsTalks = {
  first,
  hungry,
  goodnight,
  visitors,
  persuade,
  plans,
  dragon: dragonTalk,
  evening,
};
