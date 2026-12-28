import { play } from '../../play';
import { type Paint, plainLook } from '../../view/picture';
import '../../engine.css';
import { workshop } from './workshop';

const rect =
  (colour: string, x: number, y: number, w: number, h: number): Paint =>
  (ctx) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
  };

const icon = (inside: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none" stroke="#ddd" stroke-width="3">${inside}</svg>`,
  )}`;

const verbs = new URLSearchParams(location.search).get('verbs');

const running = await play(
  workshop,
  {
    title: 'Test workshop',
    tagline: 'Things, and what can be done with them.',
    warnings: [],
    startLabel: 'Start',
    continueLabel: 'Continue',
    icons: {
      oil: icon('<path d="M14 6h12v8l6 6v14H8V20l6-6z"/>'),
      wick: icon('<path d="M20 4c-8 8 8 12 0 20s0 8 0 12"/>'),
      match: icon('<path d="M8 32L28 12"/><circle cx="30" cy="10" r="4"/>'),
      cup: icon('<path d="M8 10h18v20H8zM26 14h8v10h-8"/>'),
      lamp: icon('<path d="M10 20h20l4 14H6zM20 20V8"/>'),
      light: icon(
        '<path d="M10 20h20l4 14H6z"/><path d="M20 18c-6-6 0-8 0-14 4 6 6 10 0 14z" stroke="#fc6"/>',
      ),
      coin: icon('<circle cx="20" cy="20" r="13"/><circle cx="20" cy="20" r="7"/>'),
      bolt: icon('<path d="M12 6h16v8H12zM17 14v20h6V14"/>'),
      spring: icon('<path d="M10 6l20 6-20 6 20 6-20 6 20 6"/>'),
      cork: icon('<path d="M12 8h16l-3 24H15z"/>'),
      nut: icon('<path d="M20 6l12 7v14l-12 7-12-7V13z"/><circle cx="20" cy="20" r="5"/>'),
      note: icon('<path d="M10 6h20v28H10zM15 14h10M15 20h10M15 26h6"/>'),
      ring: icon('<circle cx="20" cy="22" r="11"/><path d="M15 8h10l-5 5z"/>'),
      chalk: icon('<path d="M8 28L26 10l6 6-18 18z"/>'),
    },
    sounds: {},
    loops: () => ({}),
    cues: {},
    journal: () => ({ title: 'What is here', paragraphs: ['A box, a shelf and a mate.'] }),
    hintsTitle: 'Help',
    hintsIntro: 'One step at a time.',
    settings: ['effects', 'textSize', 'autoText', 'stillCamera'],
    verbs: verbs === 'menu' || verbs === 'bar' ? verbs : 'button',
    pocket: 6,
    words: { useOn: 'Try {item} on: {on}' },
    arts: [
      {
        look: { ...plainLook(), id: 'workshop', name: 'Plain' },
        load: async () => {},
        paint: ({ flags }) => ({
          key: `${flags.lid}-${flags.shelf}-${flags.lit}`,
          passes: {
            picture: [
              rect(flags.lit ? '#c9a878' : '#8c7a66', 0, 0, 1920, 1080),
              rect('#5a4632', 0, 760, 1920, 320),
              rect('#7a4a24', 300, flags.lid === 'open' ? 480 : 420, 300, flags.lid === 'open' ? 180 : 240),
              rect('#4c3a28', 900, 430, 360, 30),
              ...(flags.shelf === 'full' ? [rect('#99a', 940, 330, 280, 100)] : []),
              rect('#6a4a30', 760, 560, 480, 180),
              rect('#c8a860', 970, 640, 60, 20),
              rect('#3b5a86', 1500, 300, 200, 460),
            ],
          },
          layers: [],
        }),
      },
    ],
  },
  document.querySelector('#app') as HTMLElement,
);

// tools/checks.mjs looks at the state through this.
Object.assign(window, { running });
