import { BEASTS, beast } from '../../../core/animals';
import { person } from '../../../core/person';
import type { Floor } from '../../../core/walk';
import type { Presentation } from '../../../play';
import type { Cast } from '../../../view/figures';
import type { Facts, State } from '../game/state';

/** The ground of a place: where one can walk, and how large somebody is near and far. */
const ground: Floor = {
  area: [
    [60, 1050],
    [60, 800],
    [1860, 800],
    [1860, 1050],
  ],
  far: { y: 800, scale: 0.92 },
  near: { y: 1050, scale: 1.12 },
};

/** Who is where. The hero walks from wherever they came in. */
function cast({ view, flags }: State, from?: string): Cast[] {
  if (view === 'square')
    return [
      { id: 'hero', x: from === 'mill' ? 1720 : 1150, y: 920, faces: 'left' },
      { id: 'baker', name: 'Baker', x: 690, y: 850, faces: 'right', mood: flags.fed ? 'glad' : 'sad' },
    ];
  return [
    { id: 'hero', x: 200, y: 920, faces: 'right' },
    { id: 'miller', name: 'Miller', x: 1230, y: 860, faces: 'left' },
    flags.dog === 'asleep'
      ? { id: 'dog', x: 1450, y: 900, faces: 'left', move: 'lies' }
      : { id: 'dog', x: 1780, y: 990, faces: 'right', walks: true },
  ];
}

/**
 * How the game looks and is laid out. Without `arts` and `icons` the engine draws everything itself, and `bodies` tells
 * how those are built who have no drawings yet. Every feature is described in `Presentation` in src/engine/play.ts.
 */
export const presentation: Presentation<Facts> = {
  title: 'My Adventure',
  tagline: 'A small story to begin from',
  ending: () => ({
    text: 'The baker bakes until it is dark. The dog has found another sack to sleep on.',
    stays: true,
  }),
  // Who made it, and everything from CREDITS.md whose licence asks to be named.
  credits: [{ lines: ['Made with Phaser, https://phaser.io'] }],
  bodies: {
    hero: person({ heads: 5.4 }),
    baker: person({ gown: true, wide: 0.32, heads: 4.8 }),
    miller: person({ tall: 350, wide: 0.34, heads: 5.6 }),
    dog: beast({ tall: 120, ...BEASTS.dog }),
  },
  hero: 'hero',
  cast,
  floor: () => ground,
  goals: ({ flags, had }) => [
    { text: 'Get some bread', done: flags.fed || flags.asked },
    {
      text: 'Bring the baker a sack of flour',
      done: flags.fed,
      steps: [
        { text: 'Mend the sack', done: had.includes('sack') },
        { text: 'Get the dog off the flour', done: flags.dog === 'gone' },
      ],
    },
  ],
};
