import { home } from './scenes';
import {
  another,
  body,
  box,
  charlotte,
  type Doing,
  dragon,
  george,
  type Hotspot,
  happens,
  type Talk,
  voice,
} from './state';

/** The street after the banquet. He is asleep across it, and only a wrong word can wake a poet. */
export const nightStreet: Hotspot[] = [
  {
    id: 'night inn',
    view: 'village',
    variants: ['night'],
    area: box(900, 130, 270, 190),
    label: 'the inn',
    kind: 'look',
    click: (turn) =>
      turn.say(
        'Dark, and shut. The innkeeper has gone to bed happy. He has sold forty pies, and tells people that it was sixty.',
      ),
  },
  {
    id: 'night bell',
    view: 'village',
    variants: ['night'],
    area: box(190, 60, 170, 330),
    label: 'church tower',
    kind: 'look',
    click: (turn) => turn.say('It has struck eleven, and nobody has said that it hasn’t.'),
  },
  {
    id: 'banner',
    view: 'village',
    variants: ['night'],
    area: box(1250, 200, 420, 130),
    label: 'the innkeeper’s new sign',
    kind: 'look',
    click: (turn) =>
      turn.say(
        '“HERE LAYS THE DRAGON WHAT WAS SLAYED.”',
        happens('I have read it aloud. In his sleep the dragon puts one ear flat, as if it hurt.'),
      ),
  },
  {
    id: 'night table',
    view: 'village',
    variants: ['night'],
    area: box(560, 620, 260, 140),
    label: 'what is left of the banquet',
    kind: 'look',
    click: (turn) =>
      turn.say(
        'Crumbs, a hat, and one hen, who is not going to be counted tonight. Under the table somebody has left some lace.',
      ),
  },
  {
    id: 'sleeper',
    view: 'village',
    variants: ['night'],
    on: 'dragon',
    area: box(-520, -330, 900, 340),
    stand: { x: 830, y: 890, face: 'right' },
    label: 'the dragon, asleep',
    kind: 'act',
    person: true,
    click: (turn) => turn.talk('asleep'),
    use: { poem: (turn) => turn.talk('wrong word') },
    verbs: {
      look: (turn) =>
        turn.say(
          'He sleeps across the whole road, from the pump to the church wall. He is smiling, and has gravy on him.',
        ),
    },
  },
  {
    id: 'night george',
    view: 'village',
    variants: ['night'],
    on: 'george',
    area: body(180, 380),
    stand: { x: 620, y: 880, face: 'left' },
    label: 'St George',
    kind: 'act',
    person: true,
    click: (turn) => turn.talk('watch'),
  },
  {
    id: 'light',
    view: 'village',
    variants: ['night'],
    area: box(1700, 330, 200, 270),
    stand: { x: 1700, y: 900, face: 'right' },
    label: 'one light',
    kind: 'look',
    click: (turn) =>
      turn.vary('light', [
        'Up there is one light, in our window. My mother is sitting up.',
        'I could climb over him and go home. But one doesn’t leave a friend in the road. Not one who says good night.',
      ]),
  },
];

const watch: Talk = {
  start: 'nobody left',
  nodes: {
    'nobody left': {
      lines: [
        george(
          'I have never been at one of these to the end before. Three people have asked me whether I had eaten.',
        ),
      ],
      options: [
        {
          text: 'Can’t you wake him?',
          lines: [
            'Can’t you wake him?',
            george('I have shaken him by both shoulders. He said “How kind”, and moved up.'),
          ],
          stay: true,
        },
        {
          text: 'Has he said anything at all?',
          lines: [
            'Has he said anything at all?',
            george('Once. I had said to myself, “Now there is only him and me.”'),
            george('“*He and I,*” he said. As clear as anything. And then he was gone again.'),
          ],
          stay: true,
        },
        {
          text: 'You were very good today.',
          lines: [
            'You were very good today.',
            george(
              'I was so afraid that I should hit him. Do you know that he thanked me? Lying there. Out of the corner of his mouth.',
            ),
          ],
          stay: true,
        },
        {
          text: 'I’ll think of something.',
          lines: ['I’ll think of something.', george('You always do. I had noticed.')],
        },
      ],
    },
  },
};

const asleep: Talk = {
  start: 'breathes',
  nodes: {
    breathes: {
      options: [
        {
          text: 'Wake up!',
          lines: [
            'Wake up!',
            dragon('I am quite awake. It is *delightful.* Do go on.'),
            happens('He is fast asleep.'),
          ],
          stay: true,
        },
        {
          text: 'There’s breakfast.',
          lines: ['There’s breakfast.', happens('He smiles, and moves over a little, to make room for it.')],
          stay: true,
        },
        {
          text: 'I pull at his tail.',
          lines: [happens('The tail takes my hand, quite kindly, and keeps it for a while.')],
          stay: true,
        },
        {
          text: 'Good night.',
          lines: [
            'Good night.',
            dragon('Good night.'),
            happens('He said that in his sleep. He never leaves one out now.'),
          ],
          stay: true,
        },
        {
          text: 'I let him sleep.',
          lines: ['He breathes in, and the shutters open. He breathes out, and they shut.'],
        },
      ],
    },
  },
};

/** What stands in the poem does not wake him. What does not stand in it does. */
const verse: Talk = {
  start: 'up to here',
  nodes: {
    'up to here': {
      lines: ['“The sun goes down, the rooks go over, and I am up to here in…”'],
      options: [
        {
          text: '“…clover.”',
          lines: [
            '“…clover.”',
            happens('He smiles, and says it after me without a sound, and sleeps deeper than before.'),
            'That was right. It would have to be something that he can’t bear.',
          ],
        },
        { text: '“…cabbage.”', lines: ['“…cabbage.”', dragon('*Cabbage?*')], run: (turn) => wakes(turn) },
        { text: '“…uncles.”', lines: ['“…uncles.”', dragon('*Uncles?* Whose?')], run: (turn) => wakes(turn) },
        {
          text: '“…boots.”',
          lines: ['“…boots.”', dragon('*Boots?* In *June?*')],
          run: (turn) => wakes(turn),
        },
      ],
    },
  },
};

function wakes(turn: Doing): void {
  turn.cue('wakes');
  turn.say(
    happens('One eye is open.'),
    dragon('*Clover.* It is *clover.* Who says a thing like that, in the middle of the… What time is it?'),
    george('Past eleven.'),
    dragon('And the child is *up?* Because of me? What must his mother think?', { mood: 'sad' }),
    happens('He gets up, all of him, one end after the other.'),
    dragon(
      'We are going to see you home. No, no. *I* have been seen home for four hundred years. By nobody. It is your turn.',
    ),
    dragon('Good night!'),
    happens('He says it to the whole street, quite softly. A window opens.'),
    charlotte('Good night, dragon! Good night!'),
    voice('Good night!'),
    another('Night, then!'),
    dragon('I have lost count.', { mood: 'glad' }),
    george('I ought to ride on tonight.', { mood: 'sad' }),
    'My mother says that you’re to stay to breakfast.',
    george('Did she say that?'),
    'She will.',
  );
  home(turn);
}

export const nightTalks = { watch, asleep, 'wrong word': verse };
