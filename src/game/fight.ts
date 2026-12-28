import { night } from './scenes';
import {
  another,
  body,
  box,
  charlotte,
  type Doing,
  dragon,
  everybody,
  george,
  type Hotspot,
  happens,
  keeper,
  mother,
  type State,
  type Talk,
  voice,
} from './state';

/**
 * The fight. Three times the crowd is not satisfied, and shouts something that has to be understood: it can see too much,
 * it does not know what the two have against each other, and they are too polite. Each time the right thing is there, and
 * each time something goes wrong with it that has to be mended on the spot. Nothing can be lost.
 */

const at =
  (round: 1 | 2 | 3, trouble?: boolean) =>
  ({ flags }: State): boolean =>
    flags.round === round && (trouble === undefined || flags.trouble === trouble);

/** What the crowd wants, in its own words. */
function shout(turn: Doing): void {
  const { round, trouble } = turn.state.flags;
  if (trouble) {
    if (round === 1)
      turn.say(voice('Is he in there at all?'), another('He’s behind. I can see a bit. It’s shaking.'));
    if (round === 2) turn.say(voice('Where’s she off to?'), another('Poor thing. It’s the heat.'));
    if (round === 3)
      turn.vary('begin', [
        [
          'Couldn’t you cheer for the dragon a little?',
          voice('For the *dragon?* Nobody cheers for the dragon.'),
          another('I wouldn’t mind. But I’m not going to be the first.'),
        ],
        another('I said that I’m not going to be the *first.*'),
      ]);
    return;
  }
  if (round === 1)
    turn.vary('all of it', [
      [
        voice('I can see everything!'),
        another('So can I! It’s only a hill!'),
        voice('My aunt saw a proper one once. She couldn’t see her own hand.'),
      ],
      [voice('I can still see everything!'), 'They can see too much. That is a thing that one can help.'],
    ]);
  if (round === 2)
    turn.vary('reason', [
      [
        voice('Very nice. What’s it *about?*'),
        another('Yes, what have they got against each other?'),
        voice('They looked quite friendly to me.'),
      ],
      [
        another('I don’t like to see two gentlemen fall out over nothing.'),
        'They need somebody to fall out over.',
      ],
    ]);
  if (round === 3)
    turn.vary('polite', [
      [
        voice('Did he say *sorry* just now?'),
        another('He said “after you”. I heard him.'),
        voice('It’s more like a christening. I went to one where there was more blood.'),
      ],
      [
        voice('Now they’re asking each other whether it hurt!'),
        'It has to look as if it did. They would believe anything, as long as it was red.',
      ],
    ]);
}

/** The Boy gives the sign, and the dragon sees how many people there are. */
function begin(turn: Doing): void {
  turn.set({ trouble: true });
  turn.cue('hides');
  turn.say(
    'Now!',
    happens(
      'No spark. Out of the cave come a nose and one eye, and the eye goes from one end of the crowd to the other.',
    ),
    dragon('There are so *many* of them.', { mood: 'afraid' }),
    happens('The nose goes in again.'),
  );
}

/** He has looked at the Boy and at nobody else. */
function smoke(turn: Doing): void {
  turn.set({ round: 2, trouble: false });
  turn.say(
    dragon('It is only that the straw… the straw does t… does ti…'),
    happens('He sneezes. There is a spark in it, and it falls just where it should.'),
  );
  turn.cue('smoke');
  turn.say(
    happens('White smoke rolls down the hill, over the rugs, the baskets and the parson.'),
    dragon('I BEG YOUR PARDON!'),
    'In so much smoke it sounds very like a roar.',
    everybody('OOOH!'),
    happens('At that his head comes up. I never knew that there was so much neck.'),
  );
  turn.cue('charge');
  turn.say(
    happens(
      'St George gallops past, shouting. The dragon rears up. The ground shakes, and somebody drops a pie.',
    ),
    voice('*That’s* more like it!'),
  );
  shout(turn);
}

/** Everybody sees the Princess. She smells the pies. */
function unveil(turn: Doing): void {
  turn.set({ trouble: true });
  turn.say(
    'Oh, look! The poor Princess!',
    happens('Everybody turns round, and sees her at the same moment. My mother gets out her handkerchief.'),
    keeper('So *that’s* what he’s after!'),
    happens('Then the Princess puts up her nose. The wind comes from the pies.'),
  );
  turn.say(
    happens('She climbs down from the stone, and walks off towards them on all fours.'),
    voice('What’s the matter with her?'),
    charlotte('She’s fainting!'),
    charlotte('Some people do it like that.'),
  );
}

/** With a pie on the stone she is a captive again. */
function fallOut(turn: Doing): void {
  turn.drop('pie');
  turn.set({ round: 3, trouble: false });
  turn.say(
    happens('She turns round at once, climbs up, bends low over the pie, and her shoulders shake.'),
    another('Look how she *cries!*'),
    george('Release that lady, sir!'),
    dragon('With pleasure.'),
    happens('It is very quiet on the hill.'),
    george('You are to say no.'),
    dragon('Oh! No. I’m so sorry. *No.*'),
  );
  turn.cue('charge');
  turn.say(
    happens('St George gallops up the hill and down again. Each of them waits for the other to go first.'),
  );
  shout(turn);
}

/** The red is there, and cannot be seen. */
function chin(turn: Doing): void {
  turn.set({ trouble: true });
  turn.say('I point at my own neck. St George nods, and lowers his spear, and comes.');
  turn.cue('charge');
  turn.say(
    happens('And gallops past.'),
    george('I can’t *see* it!'),
    happens(
      'The dragon has his chin on his chest. He is bowing. It is good manners, and it is right on top of the flannel.',
    ),
  );
}

/** His head is up, and there it is, as red as anything on this hill. */
function strike(turn: Doing): void {
  turn.cue('charge');
  turn.say(happens('St George comes down the hill as if he meant it.'));
  turn.cue('strike');
  turn.set({ round: 4, trouble: false });
  turn.say(
    happens('The spear goes through the flannel, in at one fold and out at the next, like a needle.'),
    happens('The dragon turns round twice, in order to lie well, and falls down dead.'),
    everybody('OH!'),
    mother('That’s my good *petticoat!*'),
    happens('One can hear it in all three parishes.'),
    keeper('And who did he eat, this monster? My hens! Our bell! And who would he have eaten *next?*'),
    dragon('*Whom,*'),
    happens('says the dragon, dead, without opening his eyes.'),
    george('That was his last word.'),
    voice('Take his head off, then!'),
    george('Not today. It is very well where it is. He is sorry, and he will not do it again.'),
    keeper('Wait! That’s never a Princess! That’s my *badger!*'),
    george(
      'I have rescued her before four hundred people. Nobody may lay a hand on her now. The rules are narrow about it.',
    ),
    happens('The Princess finishes her pie, and goes home through the bracken, in lace.'),
    charlotte('Can he come to dinner? Can he sit by me? *Can* he?'),
  );
  night(turn);
}

export const fight: Hotspot[] = [
  {
    id: 'crowd',
    view: 'downs',
    variants: ['fight'],
    area: box(30, 630, 300, 280),
    label: 'everybody',
    kind: 'act',
    click: shout,
    verbs: {
      look: (turn) =>
        turn.say(
          'Three parishes, on rugs. The parson has brought field glasses. My father’s sheep have the second row.',
        ),
    },
  },
  {
    id: 'fight mother',
    view: 'downs',
    variants: ['fight'],
    on: 'mother',
    area: body(180, 350),
    label: 'Mother',
    kind: 'act',
    person: true,
    click: (turn) => {
      const { round, trouble } = turn.state.flags;
      if (round === 3 && trouble) {
        turn.say(
          'He won’t lift his chin.',
          mother('With that throat? I should think not!'),
          happens('She stands up.'),
          mother('CHIN UP, DEAR! AND KEEP IT WARM!'),
          happens('He can’t hear me. He can hear my mother. Everybody can. His head goes up, and up.'),
        );
        strike(turn);
      } else if (round === 1)
        turn.say(mother('Has he had any breakfast? He looks pale. I mean *both* of them.'));
      else if (round === 2)
        turn.say(
          mother(
            trouble
              ? 'That girl hasn’t eaten anything today. One can see it from here.'
              : 'They ought not to shout so, in this damp.',
          ),
        );
      else turn.say(mother('He is holding himself very badly. That’s the throat.'));
    },
  },
  {
    id: 'fight charlotte',
    view: 'downs',
    variants: ['fight'],
    on: 'charlotte',
    area: body(150, 270),
    label: 'Charlotte',
    kind: 'act',
    person: true,
    click: (turn) => {
      const { round, trouble } = turn.state.flags;
      if (round === 3 && trouble) {
        turn.say(
          'Would you begin?',
          charlotte('I’ve wanted to all day!'),
          charlotte('HURRAH FOR THE DRAGON!'),
          happens('Nobody breathes. Then somebody at the back thinks that it must be allowed.'),
          everybody('HURRAH FOR THE DRAGON!'),
          happens('He looks round to see whom they mean. Then his head goes up, and up.'),
        );
        strike(turn);
      } else if (round === 1)
        turn.say(charlotte('Is that him, in there? Why doesn’t he come? Would *you* come?'));
      else if (round === 2)
        turn.say(
          trouble
            ? charlotte('Quick! What does she like?')
            : charlotte('They like each other. One can see it. Can’t they fall out about something?'),
        );
      else turn.say(charlotte('He’s so *polite!* They’ll want to see something red in a minute. People do.'));
    },
  },
  {
    id: 'basket',
    view: 'downs',
    variants: ['fight'],
    on: 'keeper',
    area: body(190, 340),
    label: 'the innkeeper and his pies',
    kind: 'act',
    person: true,
    click: (turn) => {
      const { round, trouble } = turn.state.flags;
      if (round === 2 && trouble && !turn.has('pie')) {
        turn.say(
          'A pie for the Princess, please.',
          keeper('For the poor lady? Take it! Take it! …And I’ll put it on your mother’s bill.'),
        );
        turn.give('pie');
      } else if (turn.has('pie')) turn.say(keeper('She’s coming *here!* Why is she coming *here?*'));
      else
        turn.vary('sells', [
          keeper('Pies! A penny! Twopence, if there’s blood!'),
          'He has sold eleven. He looks at the dragon as one looks at the weather.',
        ]);
    },
  },
  {
    id: 'captive',
    view: 'downs',
    variants: ['fight'],
    area: box(700, 600, 260, 170),
    label: ({ flags }) => (flags.round === 2 && flags.trouble ? 'the stone' : 'the Princess on the stone'),
    kind: 'act',
    click: (turn) => {
      const { round, trouble } = turn.state.flags;
      if (round === 1)
        turn.say(
          'The Princess? Nobody is looking at her. They are complaining that they can see too much, and I would only show them more.',
        );
      else if (round === 2 && !trouble) unveil(turn);
      else if (round === 2)
        turn.say(
          'An empty stone. She is half way to the baskets. If I carried her back, everybody would see her feet.',
        );
      else turn.say('She has got to the crust. From behind it breaks one’s heart.');
    },
    use: {
      pie: (turn) => {
        turn.say('I put the pie on the stone, up wind.');
        fallOut(turn);
      },
    },
  },
  {
    id: 'runaway',
    view: 'downs',
    variants: ['fight'],
    when: at(2, true),
    on: 'princess',
    area: box(-140, -110, 280, 120),
    label: 'the Princess, on all fours',
    kind: 'act',
    click: (turn) =>
      turn.vary('runaway', [
        'I call her. She does not know that she is a Princess, and goes on.',
        'I can’t carry her. Then everybody would see a boy with a badger. She knows where she wants to go. It is where the pies are.',
      ]),
    use: {
      pie: (turn) => {
        turn.say(
          'I hold it under her nose, and walk backwards to the stone. She comes along as if we were at a dance.',
        );
        fallOut(turn);
      },
    },
  },
  {
    id: 'fight heap',
    view: 'downs',
    variants: ['fight'],
    area: box(1640, 810, 220, 120),
    label: ({ flags }) => (flags.round === 1 ? 'straw and wet leaves' : 'smoke'),
    kind: 'act',
    click: (turn) => {
      const { round, trouble } = turn.state.flags;
      if (round > 1)
        turn.say(
          'It smokes like my mother’s kitchen. The parson has found his hat again, and it is not his.',
        );
      else if (trouble)
        turn.say('Everything is there but the spark, and the spark is at the back of the cave, trembling.');
      else begin(turn);
    },
  },
  {
    id: 'fight dragon',
    view: 'downs',
    variants: ['fight'],
    on: 'dragon',
    area: box(-380, -420, 700, 430),
    label: ({ flags }) => (flags.round === 1 ? 'the dragon, in the cave' : 'the dragon'),
    kind: 'act',
    person: true,
    click: (turn) => {
      const { round, trouble } = turn.state.flags;
      if (round === 1 && trouble) turn.talk('fright');
      else if (round === 1) begin(turn);
      else if (round === 2)
        turn.say(
          trouble
            ? dragon('Is she not staying? We had hardly begun.')
            : dragon('How am I doing? They ask what it is about. I should rather like to know that, too.'),
        );
      else if (trouble)
        turn.vary('chin up', [
          [
            'Chin up!',
            happens(
              'He does not hear me. He hears nothing now but the people. When they shouted “Oooh”, his head went up by itself.',
            ),
          ],
          'He bows to the left, and he bows to the right. He would hold his head up if they were shouting for *him*.',
        ]);
      else
        turn.say(
          dragon(
            'I nearly hit him! I said that I was sorry, but I don’t know if he heard. Would you ask him?',
            { mood: 'sad' },
          ),
        );
    },
    use: {
      poem: (turn) => {
        if (turn.state.flags.round === 1) recite(turn);
        else
          turn.say(
            dragon('*Now?* Oh, may I? …No. You are right. Afterwards. When they are sitting down.', {
              mood: 'glad',
            }),
          );
      },
    },
  },
  {
    id: 'spare place',
    view: 'downs',
    variants: ['fight'],
    when: ({ flags }) => flags.round > 1,
    on: 'dragon',
    area: box(-430, -430, 130, 130),
    label: 'red flannel',
    kind: 'act',
    click: (turn) => {
      const { round, trouble } = turn.state.flags;
      if (round === 2) turn.say(george('Already? They have only just opened the baskets.'));
      else if (trouble)
        turn.say(
          'It is there, under the chin. One would have to lift him, and he weighs as much as the church.',
        );
      else chin(turn);
    },
  },
  {
    id: 'fight george',
    view: 'downs',
    variants: ['fight'],
    on: 'knight',
    area: box(-240, -480, 460, 490),
    label: 'St George',
    kind: 'act',
    person: true,
    click: (turn) => {
      const { round, trouble } = turn.state.flags;
      if (round === 1)
        turn.say(
          george(
            trouble
              ? 'He is frightened, poor fellow. I know what it’s like. One must look at *one* person, and forget the others.'
              : 'I don’t like to begin without him.',
          ),
        );
      else if (round === 2)
        turn.say(
          george(
            trouble
              ? 'I can’t very well rescue somebody who is leaving.'
              : 'They want to know why. They always do. I have never had a good answer.',
          ),
        );
      else if (trouble)
        turn.say(george('I see a chin. I won’t aim at a chin. Can’t somebody make him look up?'));
      else
        turn.say(
          george(
            'He has said “after you” four times. What shall I *do?* I was brought up like that as well.',
          ),
        );
    },
  },
];

/** The first evening once more: one listens to the other, and there is nobody else. */
function recite(turn: Doing): void {
  if (!turn.state.flags.trouble) {
    begin(turn);
    return;
  }
  turn.say(
    '“The sun goes down, the rooks go over…”',
    dragon('…and I am up to here in clover.'),
    happens('With every line he comes forward a little. At the moon he is standing in front of the cave.'),
  );
  smoke(turn);
}

const fright: Talk = {
  start: 'so many',
  nodes: {
    'so many': {
      lines: [
        dragon(
          'I had thought that I should like people. I find that I like *some* people. I had not pictured all of them at once.',
          {
            mood: 'afraid',
          },
        ),
      ],
      options: [
        {
          text: 'Think of the banquet!',
          lines: [
            'Think of the banquet!',
            dragon('With all of *these?*'),
            happens('One sees a little less of him.'),
          ],
          stay: true,
        },
        {
          text: 'They’re only people.',
          lines: [
            'They’re only people.',
            dragon('That is just what you said to them about me. Did it help?'),
          ],
          stay: true,
        },
        {
          text: 'Shall I send them home?',
          lines: [
            'Shall I send them home?',
            dragon('When they have come all the way up here? With *baskets?* Oh, no. One couldn’t.'),
          ],
          stay: true,
        },
        {
          text: 'Don’t look at them. Look at me.',
          run: (turn) => {
            turn.say(
              dragon('Only at you?'),
              'As if I had brought supper.',
              happens(
                'He looks at me. He comes out of the cave, one foot at a time, and doesn’t look anywhere else.',
              ),
            );
            smoke(turn);
          },
        },
        { text: 'Wait there.', lines: ['Wait there.', dragon('With pleasure.')] },
      ],
    },
  },
};

export const fightTalks = { fright };
