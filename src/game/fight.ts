import type { Line } from '../engine/core/types';
import { night } from './scenes';
import {
  another,
  body,
  box,
  charlotte,
  type Doing,
  dragon,
  everybody,
  type Facts,
  george,
  type Hotspot,
  happens,
  keeper,
  mother,
  OUTLINE,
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
        another('I said I’m not going to be the *first.*'),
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
      [voice('I can still see everything!'), 'They can see too much. We’ve got something for that.'],
    ]);
  if (round === 2)
    turn.vary('reason', [
      [
        voice('Very nice. What’s it *about?*'),
        another('Yes, what have they got against each other? They looked quite friendly.'),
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
        'It has to look as if it did. They want to see something *red.*',
      ],
    ]);
}

/** The Boy gives the sign, and the dragon sees how many people there are. */
function begin(turn: Doing): void {
  turn.say('Now!');
  turn.cue('peers');
  turn.say(
    happens(
      'No spark. A nose and one eye come out of the cave. The eye goes from one end of the crowd to the other.',
    ),
    dragon('There are so *many* of them.', { mood: 'afraid' }),
  );
  turn.cue('hides');
  turn.set({ trouble: true });
  turn.say(happens('The nose goes in again.'));
}

/** He has looked at the Boy and at nobody else. Everything changes while the smoke hides it, and then his head goes up. */
function smoke(turn: Doing): void {
  turn.say(
    dragon('It is only that the straw… the straw does ti… does tick…'),
    happens('He sneezes. There’s a spark in it, and it falls just where it should.'),
  );
  turn.cue('smoke');
  turn.set({ round: 2, trouble: false });
  turn.say(
    happens('White smoke rolls down the hill, over the rugs, the baskets and the parson.'),
    dragon('I BEG YOUR PARDON!'),
  );
  turn.cue('roar');
  turn.say('In all that smoke, it sounds very like a roar.');
  turn.cue('ooh');
  turn.say(everybody('OOOH!'));
  turn.cue('rises');
  turn.set({ low: false });
  turn.say(happens('At that his head goes up, and up. I never knew he had so much neck.'));
  turn.cue('charge');
  turn.say(
    happens('St George gallops past, shouting. The dragon rears up. Somebody drops a pie.'),
    voice('*That’s* more like it!'),
  );
  shout(turn);
}

/** Everybody sees the Princess. She smells the pies. */
function unveil(turn: Doing): void {
  turn.say(
    'Oh, look! The poor Princess!',
    happens('Everybody turns round. My mother gets out her handkerchief.'),
    keeper('So *that’s* what he’s after!'),
  );
  turn.set({ trouble: true });
  turn.say(
    happens('Then the Princess smells the pies. She climbs down, and walks off towards them on all fours.'),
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
    happens('She climbs up at once, and bends low over the pie, and her shoulders shake.'),
    another('Look how she *cries!*'),
    george('Release that lady, sir!'),
    dragon('With pleasure.'),
    happens('It is very quiet on the hill.'),
    george('You are to say no.'),
    dragon('Oh! No. I’m so sorry. *No.*'),
  );
  turn.cue('charge');
  turn.say(
    happens(
      'St George gallops up the hill and down again. Then each of them waits for the other to go first.',
    ),
  );
  shout(turn);
}

/** The red is there, and cannot be seen. He bows to whoever comes, and does not rear. */
function chin(turn: Doing): void {
  turn.say('I point at my own neck. St George nods, and lowers his spear, and comes.');
  turn.set({ trouble: true });
  turn.cue('gallops past');
  turn.say(
    happens('And gallops past.'),
    george('I can’t *see* it!'),
    happens(
      'The dragon’s bowing, with his chin on his chest. It’s very good manners, and it’s right on top of the flannel.',
    ),
  );
}

/** The people have shouted for him. His head goes up, and there it is, as red as anything on this hill. */
function strike(turn: Doing, seen: Line): void {
  turn.set({ trouble: false });
  turn.cue('head up');
  turn.say(seen);
  turn.cue('charge');
  turn.cue('strike');
  turn.say(happens('The spear goes in at one fold of the flannel and out at the next, like a needle.'));
  turn.cue('draws back');
  turn.set({ round: 4 });
  turn.cue('falls');
  turn.say(happens('The dragon turns round twice, to get comfortable, and falls down dead.'));
  turn.cue('hats');
  turn.say(
    everybody('OH!'),
    mother('That’s my good *petticoat!*'),
    happens('They can hear her in all three parishes.'),
    keeper('And who did he eat, this monster? My hens! Our bell! And who would he have eaten *next?*'),
    dragon('*Whom,*'),
    happens('says the dragon, dead, without opening his eyes.'),
    george('That was his last word.'),
    voice('Take his head off, then!'),
    george('Not today. It is very well where it is.'),
    keeper('Wait! That’s never a Princess! That’s my *badger!*'),
    george('I have rescued her. Nobody may lay a hand on her now. The rules are strict about it.'),
    happens('The Princess finishes her pie, and goes home through the bracken, in lace.'),
    charlotte('Can he come to dinner? Can he sit by me? *Can* he?'),
  );
  night(turn);
}

/** With his chin on the flannel, until somebody makes him look up. */
const bows = at(3, true);

/** The dragon, in all three rounds. */
const inFight: Hotspot = {
  id: 'fight dragon',
  view: 'downs',
  variants: ['fight'],
  on: 'dragon',
  area: OUTLINE.stands,
  label: 'the dragon',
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
            'He doesn’t hear me. He only hears the people. When *they* shouted “Oooh”, his head went up by itself.',
          ),
        ],
        'He bows to the left, and he bows to the right. He’d hold his head up if they were shouting for *him.*',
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
};

/** In the second round and at the end they are on their feet. */
const standing = ({ round }: Facts): boolean => round === 2 || round === 4;
const people = {
  label: 'everybody',
  kind: 'act',
  click: shout,
  verbs: {
    look: (turn) =>
      turn.say(
        'Three parishes, on rugs. The parson’s brought field glasses. My father’s sheep have got the second row.',
      ),
  },
} satisfies Partial<Hotspot>;

/** What St George is to hit. */
const red: Omit<Hotspot, 'when' | 'area'> = {
  id: 'spare place',
  view: 'downs',
  variants: ['fight'],
  on: 'dragon',
  label: 'red flannel',
  kind: 'act',
  click: (turn) => {
    const { round, trouble } = turn.state.flags;
    if (round === 2) turn.say(george('Already? They have only just opened the baskets.'));
    else if (trouble)
      turn.say('It’s there, under the chin. I can’t lift it. He weighs as much as the church.');
    else chin(turn);
  },
};

export const fight: Hotspot[] = [
  {
    id: 'crowd',
    view: 'downs',
    variants: ['fight'],
    area: box(0, 552, 264, 448),
    when: ({ flags }) => !standing(flags),
    ...people,
  },
  {
    id: 'crowd',
    view: 'downs',
    variants: ['fight'],
    area: box(0, 400, 290, 600),
    when: ({ flags }) => standing(flags),
    ...people,
  },
  // The children, and the sheep of the second row.
  { id: 'second row', view: 'downs', variants: ['fight'], area: box(264, 776, 506, 224), ...people },
  {
    id: 'fight mother',
    view: 'downs',
    variants: ['fight'],
    on: 'mother',
    area: body(130, 360),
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
        );
        strike(
          turn,
          happens('He can’t hear me. He can hear my mother. Everybody can. His head goes up, and up.'),
        );
      } else if (round === 1)
        turn.say(mother('Has he had any breakfast? He looks pale. I mean *both* of them.'));
      else if (round === 2)
        turn.say(
          mother(
            trouble
              ? 'That girl’s had nothing to eat today. I can see it from here.'
              : 'They ought not to shout so, in this damp.',
          ),
        );
      else turn.say(mother('He’s not holding his head up. That’ll be the throat.'));
    },
  },
  {
    id: 'fight charlotte',
    view: 'downs',
    variants: ['fight'],
    on: 'charlotte',
    area: body(116, 274),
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
          happens('Nobody breathes. Then somebody at the back thinks it must be allowed.'),
        );
        turn.cue('hurrah');
        turn.say(everybody('HURRAH FOR THE DRAGON!'));
        strike(turn, happens('He looks round to see who they mean. Then his head goes up, and up.'));
      } else if (round === 1)
        turn.say(charlotte('Is that him, in there? Why doesn’t he come? Would *you* come?'));
      else if (round === 2)
        turn.say(
          trouble
            ? charlotte('Quick! What does she like?')
            : charlotte('They *like* each other. Can’t they fall out about something?'),
        );
      else
        turn.say(
          charlotte(
            'He’s so *polite!* Isn’t there going to be anything red? There’s got to be something red!',
          ),
        );
    },
  },
  {
    id: 'basket',
    view: 'downs',
    variants: ['fight'],
    on: 'keeper',
    area: body(150, 336),
    label: 'the innkeeper and his pies',
    kind: 'act',
    person: true,
    click: (turn) => {
      const { round, trouble } = turn.state.flags;
      if (round === 2 && trouble && !turn.has('pie')) {
        turn.say(
          'A pie for the Princess, please.',
          keeper('For the poor lady? Take it! Take it! …I’ll put it on your mother’s bill.'),
        );
        turn.give('pie');
      } else if (turn.has('pie')) turn.say(keeper('She’s coming *here!* Why is she coming *here?*'));
      else
        turn.vary('sells', [
          keeper('Pies! A penny! Twopence, if there’s blood!'),
          'He’s sold eleven. He keeps looking at the dragon the way a farmer looks at the sky.',
        ]);
    },
  },
  {
    id: 'captive',
    view: 'downs',
    variants: ['fight'],
    area: {
      points: [
        [557, 610],
        [580, 582],
        [638, 570],
        [638, 502],
        [765, 502],
        [770, 575],
        [835, 580],
        [850, 610],
        [846, 690],
        [800, 714],
        [690, 728],
        [565, 706],
      ],
    },
    label: ({ flags }) => (flags.round === 2 && flags.trouble ? 'the stone' : 'the Princess on the stone'),
    kind: 'act',
    click: (turn) => {
      const { round, trouble } = turn.state.flags;
      if (round === 1)
        turn.say('They’re grumbling that they can see too much. I’d only be showing them more.');
      else if (round === 2 && !trouble) unveil(turn);
      else if (round === 2)
        turn.say(
          'The stone’s empty. She’s halfway to the pies. If I carried her back, everybody would see her feet.',
        );
      else turn.say('She’s got to the crust. From behind, it breaks your heart.');
    },
    use: {
      pie: (turn) => {
        turn.say('I put the pie on the stone, where the wind will take it to her.');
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
    area: box(-96, -106, 180, 116),
    label: 'the Princess, on all fours',
    kind: 'act',
    click: (turn) =>
      turn.vary('runaway', [
        'I call her. She doesn’t know that she’s a Princess, and goes on.',
        'I can’t carry her. They’d see a boy with a badger. She’ll go where the pies are, and nowhere else.',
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
    area: box(1600, 815, 270, 120),
    label: ({ flags }) => (flags.round === 1 ? 'straw and wet leaves' : 'smoke'),
    kind: 'act',
    click: (turn) => {
      const { round, trouble } = turn.state.flags;
      if (round > 1)
        turn.say('It smokes like my mother’s kitchen. The parson’s found his hat again. It isn’t his.');
      else if (trouble)
        turn.say('Everything’s there but the spark. The spark’s at the back of the cave, trembling.');
      else begin(turn);
    },
  },
  // Only his head is out of the cave at first.
  {
    ...inFight,
    id: 'dragon in the cave',
    when: at(1),
    area: box(-620, -325, 312, 345),
    label: 'the dragon, in the cave',
  },
  { ...inFight, when: (state) => state.flags.round > 1 && !bows(state) },
  { ...inFight, when: bows, area: OUTLINE.bows },
  {
    id: 'fight george',
    view: 'downs',
    variants: ['fight'],
    on: 'knight',
    area: OUTLINE.rides,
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
        turn.say(george('I see nothing but chin. I won’t aim at a chin. Can’t somebody make him look up?'));
      else
        turn.say(
          george(
            'He has said “after you” four times. What shall I *do?* I was brought up like that as well.',
          ),
        );
    },
  },
  // All of it that is round his neck, and the bow.
  { ...red, when: (state) => state.flags.round > 1 && !bows(state), area: box(-286, -540, 264, 204) },
  // What looks out between his ear and his back.
  { ...red, when: bows, area: box(-196, -482, 160, 210) },
];

/** The first evening once more: one listens to the other, and there is nobody else. */
function recite(turn: Doing): void {
  if (!turn.state.flags.trouble) {
    begin(turn);
    return;
  }
  turn.say('“The sun goes down, the rooks go over…”', dragon('…and I am up to here in clover.'));
  turn.cue('comes out');
  turn.set({ low: true });
  turn.say(
    happens('With every line he comes a little further out. By the moon he’s got his chin on the grass.'),
  );
  smoke(turn);
}

const fright: Talk = {
  start: 'so many',
  nodes: {
    'so many': {
      lines: [
        dragon(
          'I thought that I should like people. I find that I like *some* people. I had not pictured all of them at once.',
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
            happens('There’s a little less of him to be seen.'),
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
            turn.say(dragon('Only at you?'), 'As if I’d brought supper.');
            turn.cue('comes out');
            turn.set({ low: true });
            turn.say(
              happens('He comes out of the cave, one foot at a time, and doesn’t look anywhere else.'),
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
