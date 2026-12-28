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
      if (!known || !turn.state.flags.fed) turn.say(first);
      else later(turn);
    } else later(turn);
  };

const says =
  (...all: string[]): Does =>
  (turn) =>
    turn.vary(`downs ${all[0]}`, all);

/** The hill in the first three parts: the dragon, the view, and later St George. */
export const downs: Hotspot[] = [
  {
    id: 'sky',
    view: 'downs',
    when: early,
    area: box(560, 70, 300, 220),
    label: ({ flags }) => (flags.part === 1 ? 'evening sky' : 'sky'),
    kind: 'look',
    click: (turn) =>
      finds(
        'moon',
        'The sun is nearly gone. On the other side the moon is coming up, and has not told anybody.',
        says(
          turn.state.flags.part === 1
            ? 'The moon is up. It is looking at the sheep, and seems to have got to nine.'
            : 'Blue, and nothing in it but rooks. They go over in the evening. Now they are only going about.',
        ),
      )(turn),
  },
  {
    id: 'vale',
    view: 'downs',
    when: early,
    area: box(60, 300, 400, 170),
    label: 'the vale',
    kind: 'look',
    click: finds(
      'chimneys',
      'Our village, very small. Forty chimneys, and a supper under every one of them.',
      says(
        'The village has flags on. From up here it looks like washing.',
        'One can see everything that they do down there. He says that it is better than a book, but without a plot.',
      ),
    ),
  },
  {
    id: 'cave',
    view: 'downs',
    when: early,
    area: box(1560, 250, 300, 260),
    stand: { x: 1700, y: 860, face: 'back' },
    label: 'cave',
    kind: 'look',
    click: says(
      'It goes in a long way. It smells of stone, and of somebody who has been by himself.',
      'He says that he has a very good echo in there, but that it never begins.',
    ),
  },
  {
    id: 'sheep',
    view: 'downs',
    when: early,
    area: box(330, 500, 250, 130),
    stand: { x: 420, y: 825, face: 'back' },
    label: 'my father’s sheep',
    kind: 'look',
    click: finds(
      'sheep',
      'My father’s sheep. They have sat down in a half circle, as if somebody had told them that there will be a reading.',
      says(
        'They have moved closer to him. At night they sleep along his side, where it is warm.',
        'All there. He counts them for my father now. He says that it is no trouble, and quite like verse.',
      ),
    ),
  },
  {
    id: 'stone',
    view: 'downs',
    when: early,
    area: box(700, 600, 260, 170),
    stand: { x: 840, y: 860, face: 'back' },
    label: ({ flags }) => (flags.princess ? 'the Princess' : 'big flat stone'),
    kind: 'look',
    click: (turn) => {
      if (turn.state.flags.princess)
        turn.vary('sits', [
          'White lace, a drooping head, and rather a long nose. From the back row she would break your heart.',
          'She has not said a word since noon. It suits her.',
        ]);
      else
        finds(
          'giants',
          'A big flat stone. People say that giants put it there, and then went away to look for another.',
          says('It is as high as a table. If anybody sat on it, one would see them from everywhere.'),
        )(turn);
    },
    use: {
      badger: (turn) =>
        turn.say(
          'A badger on a stone. He looks like a badger on a stone.',
          george(
            'He is very like an aunt of mine. But I can’t rescue an aunt. The rules are narrow about it.',
          ),
          'I take him down again. He has not noticed that he was up.',
        ),
      lace: (turn) =>
        turn.say(
          'A stone in lace.',
          happens('St George takes off his hat to it, comes closer, and puts it on again.'),
        ),
      princess: (turn) => {
        turn.drop('princess');
        turn.set({ princess: true });
        turn.say(
          happens('I set her on the stone. Her head goes down at once, as if with sorrow.'),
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
    area: box(1040, 850, 330, 100),
    stand: { x: 980, y: 910, face: 'right' },
    label: 'clover',
    kind: 'look',
    click: finds(
      'clover',
      'Clover. He is lying in it up to the elbows, and hasn’t noticed, because of the view.',
      says(
        'Up to here in clover. I shall never be able to see it again without the rest of the poem.',
        'There is one with four leaves. I leave it where he will find it.',
      ),
    ),
  },
  {
    id: 'heap',
    view: 'downs',
    when: during(3),
    area: box(1640, 810, 220, 120),
    stand: { x: 1580, y: 910, face: 'right' },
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
        turn.say('His fire was here. It is as big as a penny. Nobody ever ran away from a penny.');
      else if (heap === 'ready')
        turn.say('Dry below and wet on top. One spark, and nobody up here will see his own feet.');
      else {
        turn.set({ heap: 'bare' });
        turn.say('Shall we try it?', dragon('Stand back a little. Not that it matters.'));
        turn.cue('flash');
        turn.say(
          happens('It burns beautifully. It takes about as long as it takes to say so.'),
          george('Very pretty. Was there meant to be any smoke?'),
          'Now I need new straw, and something that burns worse.',
        );
      }
    },
    use: {
      straw: (turn) => {
        if (turn.state.flags.heap === 'straw') {
          turn.say('There is enough straw. More of the same only makes it over sooner.');
          return;
        }
        turn.drop('straw');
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
    stand: { x: 620, y: 840, face: 'back' },
    label: 'St George’s horse',
    kind: 'look',
    click: (turn) =>
      turn.vary('horse up here', [
        'He has found the juniper that St George practises on. There is less to aim at every hour.',
        'He eats, and looks at the dragon, and eats. I think that he takes him for a hedge.',
      ]),
  },
  {
    id: 'dragon',
    view: 'downs',
    when: early,
    on: 'dragon',
    area: box(-520, -330, 900, 340),
    stand: { x: 890, y: 880, face: 'right' },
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
            'Four legs, a long tail with spikes to it, and scales as blue as the inside of a shell. No wings. He walked.',
            'He has crossed his paws. One can see that nobody has ever told him to look dreadful.',
          ]);
        else if (red)
          turn.say(
            'My mother’s flannel goes twice round. It makes him look dreadful, and also well cared for.',
          );
        else
          turn.say(
            'He lies so that he can see the path. When somebody comes up it, his tail knows it first.',
          );
      },
    },
    use: {
      supper: (turn) => {
        turn.drop('supper');
        turn.set({ fed: true, met: true });
        turn.note('mutton');
        turn.say(
          happens('He eats it politely, and very fast, and washes the pot in the dew.'),
          happens('Then he opens the other eye.'),
          dragon('*That* was a supper. Now there are two of me.', { mood: 'glad' }),
          dragon(
            'One would like to do something in return. I could read to you. It is called *Lines Written Lying Down.*',
          ),
          'Is it long?',
          dragon(
            'Four lines. I have been at it for about four hundred years. It still has three holes in it.',
          ),
          dragon(
            'I have the rhymes. It is the *things* that I cannot find. If you see one lying about, do tell me.',
          ),
        );
      },
      flannel: (turn) => {
        if (!turn.state.flags.place) {
          turn.say('Round what? There is a great deal of him, and most of it is ticklish.');
          return;
        }
        turn.drop('flannel');
        turn.set({ red: true });
        turn.say(
          happens('Twice round the neck, and tied at the back. The spare place is as red as a letter box.'),
          dragon('How warm it is. Is it always like this, to have a mother?', { mood: 'glad' }),
          george('I can see it from here. I believe that I could see it from Wales.'),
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
    stand: { x: 720, y: 920, face: 'left' },
    click: (turn) => turn.talk('plans'),
    verbs: {
      look: (turn) =>
        turn.vary('george', [
          'He has put his spear down in the grass, a good way off, so as not to be rude.',
          'He sits very straight, even in clover. Nobody has ever told him that he may lean.',
        ]),
    },
  },
  {
    id: 'home',
    view: 'downs',
    when: early,
    area: box(20, 520, 200, 200),
    stand: { x: 130, y: 830, face: 'left' },
    label: 'Home',
    kind: 'go',
    way: 'left',
    click: (turn) => turn.go({ view: 'cottage' }),
  },
  {
    id: 'to the village',
    view: 'downs',
    when: during(2, 3),
    area: box(20, 760, 250, 150),
    stand: { x: 180, y: 890, face: 'left' },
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
    turn.say(
      what === 'bracken' ? 'We try it with the bracken alone.' : 'We try it with the wet straw alone.',
      happens('The spark says *tss*.'),
      dragon('I don’t think that it wants to.'),
      'I pick it up again. It would need something under it that is in a better mood.',
    );
    return;
  }
  for (const item of ['bracken', 'wetstraw', 'straw']) if (turn.has(item)) turn.drop(item);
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
    area,
    stand: { x: stand[0], y: stand[1], face: 'right' },
    label,
    kind: 'act',
    click,
  });
  return [
    zone('nose', 'his nose', box(860, 470, 110, 100), [830, 860], (turn) => {
      turn.cue('sneeze');
      turn.say(
        happens('He sneezes. Something small and hot goes past my ear.'),
        dragon('I beg your pardon! That is how I do it, you know. It comes of being tickled.'),
      );
    }),
    zone('foreleg', 'behind his foreleg', box(1100, 700, 130, 130), [1080, 880], (turn) => {
      turn.cue('giggles');
      turn.say(
        dragon('…so that a sonnet, properly *speahahahaha!*'),
        happens('He giggles, and the hill giggles with him. Down in the vale somebody takes in the washing.'),
      );
    }),
    zone('belly', 'his belly', box(1250, 640, 150, 120), [1280, 880], (turn) => {
      turn.cue('giggles');
      turn.say(
        happens('He stops in the middle of a word, rolls over on his back, and has to be waited for.'),
        dragon('Not there. *Please* not there. I have a sonnet to finish.'),
      );
    }),
    zone('tail', 'his tail', box(1450, 560, 180, 130), [1500, 880], (turn) =>
      turn.say(
        happens('The tail gets up and goes and lies down somewhere else.'),
        dragon('Did you startle it? It lives such a long way off. It gets very little news.'),
      ),
    ),
    zone('neck', 'the folds of his neck', box(990, 480, 120, 130), [900, 860], (turn) => {
      turn.set({ place: true });
      turn.say(
        dragon(
          '…and then one might ask what became of the rooks. They went over, but over *what?* Nobody asks…',
        ),
        happens('I pinch harder. He has got to the fourth rook.'),
        george('There?'),
        'There. One could hang a hat on it.',
        dragon('Hang what on what?'),
        george(
          'Splendid. Now I only have to *see* it. At a gallop one sees very little. If it were red, it would do for both.',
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
      dragon('And it has been some time. About four hundred years.'),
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
            dragon('Good evening! There, you see how easy it is. The last gentleman ran.', { mood: 'glad' }),
            'That was my father.',
            dragon('He has a very good stride.'),
          ],
          run: oneEye,
        },
        {
          text: 'I haven’t brought anything to throw.',
          lines: [
            'I haven’t brought anything to throw.',
            dragon('Nothing at all? Well, well. It is a beginning.'),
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
            : 'Do ask me something. I shall answer with half of my mind. The other half is at supper.',
        ),
      ],
      options: [
        {
          text: 'What are you doing up here?',
          lines: [
            'What are you doing up here?',
            dragon('Looking! Down there one has a great deal of rock, and nobody to remark on it to.'),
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
          text: 'I’ll see what there is at home.',
          lines: ['I’ll see what there is at home.', dragon('Would you? Only if they have done with it.')],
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
        dragon('But it is late, and you will be wanted. Good night, then.'),
        dragon(
          'Down there I always said good night. It seemed polite. One gets out of the way of being answered.',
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
              happens('He looks as if I had given him something, and he did not know where to put it.'),
              happens('He says it twice more while I am going down the hill. I answer both times.'),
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
        dragon('It is you! I said to the sheep that it would be you. What are they hanging out down there?'),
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
              'From *visitors?* I have hidden for four hundred years. I was very good at it. I don’t recommend it.',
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
            george('Then they would send for somebody else. And he would not have read the poem.'),
          ],
          stay: true,
        },
        {
          text: 'It needn’t be a real one.',
          once: 'talk',
          lines: [
            'It needn’t be a real one.',
            george('Nobody has to be hurt. I have often thought that nobody has to be hurt.'),
            dragon(
              'Then why go to the trouble at all? One could sit here, and not be hurt, just as we are now.',
            ),
          ],
          stay: true,
        },
        {
          text: 'There’ll be a banquet afterwards.',
          run: (turn) => {
            turn.say(
              dragon('With people?'),
              'With everybody.',
              dragon('Everybody. And would they stay for a bit? When they had finished eating?'),
              'If somebody reads to them.',
              dragon('Where would he like me to stand?', { mood: 'glad' }),
              george(
                'But it has to *look* like something. I have done this for years. I know what they come for.',
              ),
              george('They want smoke. They want to see something red. And there ought to be a Princess.'),
              'Is that all?',
              george('I can bring the spear.'),
              dragon('I could do a little fire. I have not done it since I was small.'),
            );
            turn.cue('spark');
            turn.say(
              happens(
                'He holds his breath until his ears go dark. Out comes one spark, and burns a spot in the grass.',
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
            'That is one of them. You are quick. I usually have to do it with a flag and a drum.',
            'Only one more. I had not thought that it could be done.',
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
            george('Ask somebody who burns the wrong thing every day.'),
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
                    'I practise, but at a gallop one sees very little. This morning I have speared a juniper, twice.',
                  ),
                  george(
                    'If there were something red round the place, I could aim, and they would have their red.',
                  ),
                ]
              : [
                  'About something red.',
                  george(
                    'First I have to know where to put the spear. It must be somewhere where he would not notice it.',
                  ),
                  george(
                    'I have asked him. He says that he would notice it everywhere, but that he has not looked.',
                  ),
                ],
          stay: true,
        },
        {
          text: 'About the Princess.',
          when: ({ flags }) => !flags.princess,
          lines: ['About the Princess.', george('It is the being captive that counts. The rest is lace.')],
          stay: true,
        },
        {
          text: 'Have you done many of these?',
          lines: [
            'Have you done many of these?',
            george('Eleven. Nine had gone when I came, and one was a cow.'),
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
            'You find us in the middle of a rhyme for “George”. There is only “gorge”, and he does not.',
            'How it all comes together! I have asked him to sit nearer. He was sitting very far from the sheep.',
            'He has asked me to call him George. I have asked him to call me whatever he likes.',
          ][arranged(flags)] ?? '',
        ),
      ],
      options: [
        {
          text: 'Where would you notice it least?',
          when: ({ flags }) => !flags.place,
          lines: [
            'Where would you notice it least?',
            dragon('If I had noticed, I should know. You had better try. I shall go on talking.'),
            dragon('If I stop, it was the wrong place.'),
          ],
          stay: true,
        },
        {
          text: 'Have you got more than one spark?',
          when: ({ flags }) => flags.heap !== 'ready',
          lines: [
            'Have you got more than one spark?',
            dragon('Two, on Sundays. But one can’t have everything on a Sunday.'),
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
            dragon('He listens to the *end.* Do you know how rare that is?', { mood: 'glad' }),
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
              george('I don’t believe that anybody has ever asked me to stay.', { mood: 'sad' }),
              happens('The rooks go over. Nobody asks over what.'),
              dragon('It is a large hill.'),
              dragon('I only mention it.'),
              happens('St George looks at the hill for a long time, as if it had said something.'),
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
