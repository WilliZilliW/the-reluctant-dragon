import { play } from '../../play';
import type { Layer } from '../../view/layers';
import { type Paint, plainLook } from '../../view/picture';
import '../../engine.css';
import { FLOOR, yard } from './yard';
import { bucket, filmedLike, framed, jointed } from './yard-puppet';

const rect =
  (colour: string, x: number, y: number, w: number, h: number): Paint =>
  (ctx) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
  };

const icon = (inside: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none" stroke="#ddd" stroke-width="4">${inside}</svg>`,
  )}`;

const pillar = (colour: string): Layer => ({
  id: 'pillar',
  key: colour,
  foot: 850,
  box: { x: 880, y: 180, w: 160, h: 680 },
  paint: [rect(colour, 890, 180, 140, 660), rect(colour, 880, 800, 160, 60)],
});

/** The front of the well. What is inside it is hidden until it comes up. */
const well: Layer = {
  id: 'well',
  key: 'well',
  foot: 720,
  box: { x: 120, y: 460, w: 260, h: 260 },
  paint: [rect('#777', 120, 460, 260, 260)],
};
/** The drawings of both looks, made once. */
// `?film`: the second look is made of whole drawings from a sheet.
const whole = new URLSearchParams(location.search).has('film') ? filmedLike : framed;
const puppets = [jointed, whole].map((make) => ({
  walker: make('#a04a3a', '#e8c39a'),
  keeper: make('#3b5a86', '#d9b48c'),
  bucket,
}));

const running = await play(
  yard,
  {
    title: 'Test yard',
    tagline: 'Somebody walks here.',
    warnings: [],
    startLabel: 'Start',
    continueLabel: 'Continue',
    icons: {
      string: icon('<path d="M6 30C14 4 22 40 34 10"/>'),
      nail: icon('<path d="M8 12h12M14 12v14l14 8"/>'),
      hook: icon('<path d="M20 4v20a8 8 0 1 1-14-4"/>'),
      // What has happened to a thing is seen in its picture.
      apple: ({ flags }) =>
        icon(
          flags.bitten
            ? '<path d="M27 14C20 8 8 12 8 23s8 14 12 14 12-3 12-10c-8-2-9-9-5-13zM20 12V4"/>'
            : '<path d="M20 12c-6-4-12 1-12 11s8 14 12 14 12-4 12-14-6-15-12-11zM20 12V4"/>',
        ),
    },
    sounds: {},
    loops: () => ({}),
    cues: {
      bucket: async (stage) => {
        await stage.move('walker', 'wave');
        await stage.glide('bucket', { x: 250, y: 462 }, { ms: 600, pace: (t) => t * t * (3 - 2 * t) });
        await stage.walk('keeper', { x: 640, y: 780 }, 'left');
      },
    },
    journal: () => ({ title: 'What is here', paragraphs: ['A yard, a well and a gate.'] }),
    hintsTitle: 'Help',
    hintsIntro: 'One step at a time.',
    goals: ({ flags, view }) => [
      {
        text: 'Get out of the yard',
        done: view === 'field' || flags.ended,
        steps: [
          { text: 'Make a hook', done: flags.hook },
          { text: 'Get the bucket', done: flags.keeper === 'well' },
        ],
      },
      ...(view === 'field' || flags.ended ? [{ text: 'Sit down', done: flags.ended }] : []),
    ],
    hero: 'walker',
    floor: () => FLOOR,
    cast: ({ view, flags }, from) => [
      view === 'yard'
        ? { id: 'walker', x: from === 'field' ? 1700 : 500, y: from === 'field' ? 760 : 900 }
        : { id: 'walker', x: 260, y: 780 },
      ...(view === 'yard'
        ? [
            {
              id: 'keeper',
              name: 'Keeper',
              faces: 'left' as const,
              ...(flags.keeper === 'gate' ? { x: 1500, y: 780 } : { x: 640, y: 780, mood: 'glad' }),
            },
            { id: 'bucket', x: 250, y: flags.keeper === 'gate' ? 640 : 462, scale: 1, foot: 710 },
          ]
        : []),
    ],
    settings: ['effects', 'textSize', 'autoText', 'stillCamera'],
    arts: ['#', '##'].map((name, i) => ({
      look: { ...plainLook(), id: `yard-${i}`, name: `Look ${name}` },
      load: async () => {},
      puppets: () => puppets[i] ?? {},
      paint: ({ view }) => ({
        key: `${i}-${view}`,
        passes: {
          picture: [
            rect(i === 0 ? '#9fb7c4' : '#c4b79f', 0, 0, 1920, 680),
            rect(i === 0 ? '#7f9a5a' : '#9a8a5a', 0, 680, 1920, 400),
            ...(view === 'yard'
              ? [rect('#7a4a24', 1640, 300, 200, 400)]
              : [rect('#7a4a24', 100, 300, 200, 400), rect('#888', 1300, 640, 260, 200)]),
          ],
        },
        layers: view === 'yard' ? [well, pillar(i === 0 ? '#5d5148' : '#48515d')] : [],
      }),
    })),
  },
  document.querySelector('#app') as HTMLElement,
);

// tools/checks.mjs looks at the state through this.
Object.assign(window, { running });
