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
    area: box(1000, 240, 370, 210),
    label: 'the inn',
    kind: 'look',
    click: (turn) =>
      turn.say(
        'Dark, and shut. The innkeeper’s gone to bed happy. He sold forty pies. He says it was sixty.',
      ),
  },
  {
    id: 'night bell',
    view: 'village',
    variants: ['night'],
    area: box(180, 50, 186, 330),
    label: 'church tower',
    kind: 'look',
    click: (turn) => turn.say('It’s struck eleven. Everybody heard it.'),
  },
  {
    id: 'banner',
    view: 'village',
    variants: ['night'],
    area: box(1254, 84, 446, 132),
    label: 'the innkeeper’s new sign',
    kind: 'look',
    click: (turn) =>
      turn.say(
        '“HERE LAYS THE DRAGON WHAT WAS SLAYED.”',
        happens('I read it aloud. In his sleep, the dragon puts one ear flat, as if it hurt.'),
      ),
  },
  {
    id: 'night table',
    view: 'village',
    variants: ['night'],
    area: box(668, 486, 276, 122),
    label: 'what is left of the banquet',
    kind: 'look',
    click: (turn) => turn.say('Crumbs, somebody’s hat, and one hen, who isn’t going to be counted tonight.'),
  },
  {
    id: 'sleeper',
    view: 'village',
    variants: ['night'],
    on: 'dragon',
    area: box(-520, -330, 900, 340),
    stand: { x: 780, y: 732, face: 'right' },
    label: 'the dragon, asleep',
    kind: 'act',
    person: true,
    click: (turn) => turn.talk('asleep'),
    use: { poem: (turn) => turn.talk('wrong word') },
    verbs: {
      look: (turn) =>
        turn.say(
          'He’s asleep right across the road, from the trough to the church wall. He’s smiling. There’s gravy on him.',
        ),
    },
  },
  {
    id: 'night george',
    view: 'village',
    variants: ['night'],
    on: 'george',
    area: body(180, 380),
    stand: { x: 620, y: 732, face: 'left' },
    label: 'St George',
    kind: 'act',
    person: true,
    click: (turn) => turn.talk('watch'),
  },
  {
    id: 'light',
    view: 'village',
    variants: ['night'],
    area: box(1772, 246, 148, 140),
    label: 'one light',
    kind: 'look',
    click: (turn) =>
      turn.vary('light', [
        'There’s one light up there. That’s our window. My mother’s sitting up.',
        'I could climb over him and go home. But you don’t leave a friend in the road.',
      ]),
  },
];

const watch: Talk = {
  start: 'nobody left',
  nodes: {
    'nobody left': {
      lines: [
        george(
          'I have never been at one of these to the end before. Three people asked me whether I had eaten.',
        ),
      ],
      options: [
        {
          text: 'Can’t you wake him?',
          lines: [
            'Can’t you wake him?',
            george('I shook him by the shoulder. He said “How kind”, and moved up.'),
          ],
          stay: true,
        },
        {
          text: 'Has he said anything at all?',
          lines: [
            'Has he said anything at all?',
            george('Once. I had said to myself, “Now there is only him and me.”'),
            george('“*He and I,*” he said, as clear as anything. And then he was gone again.'),
          ],
          stay: true,
        },
        {
          text: 'You were very good today.',
          lines: [
            'You were very good today.',
            george(
              'I was so afraid that I should hit him. Do you know, he thanked me? Lying there. Out of the corner of his mouth.',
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
          lines: ['Good night.', dragon('Good night.'), happens('He said that in his sleep.')],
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
            happens('He smiles, and sleeps deeper than before.'),
            'That was the right word. He could sleep through right words till Christmas.',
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
  turn.set({ sleep: 'one eye' });
  turn.cue('wakes');
  turn.say(happens('One eye is open.'));
  turn.set({ sleep: 'awake' });
  turn.say(
    dragon('*Clover.* It is *clover!* Who says a thing like that in the middle of the… What time is it?'),
    george('Past eleven.'),
    dragon('And you are still *up?* Because of me? What must your mother think?', { mood: 'sad' }),
  );
  turn.set({ sleep: 'up' });
  turn.say(
    happens('He gets up, one end after the other.'),
    dragon('Then we shall see *you* home. No, no. I have always wanted to see somebody home.'),
    dragon('Good night!'),
  );
  turn.cue('shutter');
  turn.say(
    happens('He says it to the whole street, quite softly. A window opens.'),
    charlotte('Good night, dragon! Good night!'),
    voice('Good night!'),
    another('Night, then!'),
    dragon('I have lost *count.*', { mood: 'glad' }),
    george('I ought to ride on tonight.', { mood: 'sad' }),
    'My mother says you’re to stay to breakfast.',
    george('Did she say that?'),
    'She will.',
  );
  home(turn);
}

export const nightTalks = { watch, asleep, 'wrong word': verse };
