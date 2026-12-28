import { play } from '../../play';
import { type Paint, plainLook } from '../../view/look';
import '../../engine.css';
import { harbour } from './harbour';
import { thud, tone, tune } from './tones';

/** A word that is a part of the picture. The checks read on the page which one was drawn. */
const sign =
  (word: string): Paint =>
  (ctx) => {
    ctx.fillStyle = '#e6dcc8';
    ctx.font = '60px serif';
    ctx.fillText(word, 860, 110);
    document.body.dataset.sign = word;
  };
const rect =
  (colour: string, x: number, y: number, w: number, h: number): Paint =>
  (ctx) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
  };
const icon = (inside: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none" stroke="#e6dcc8" stroke-width="2.4" stroke-linecap="round">${inside}</svg>`,
  )}`;
const face = (more: string) =>
  icon(`<circle cx="20" cy="17" r="9"/><path d="M6 39c2-10 26-10 28 0M17 16v1M23 16v1M17 21h6"/>${more}`);
const bell = (gain: number, hertz: number): string =>
  tone(0.9, (t) => Math.sin(2 * Math.PI * hertz * t) * Math.exp(-t * 5) * gain);

const places = harbour.hotspots.map(({ area }) => area as { x: number; y: number; w: number; h: number });
const asked = new URLSearchParams(location.search);
const running = await play(
  harbour,
  {
    title: 'Test harbour',
    tagline: 'Things to find out.',
    icons: {
      coin: icon('<circle cx="20" cy="20" r="12" fill="#a8803c"/><path d="M20 14v12"/>'),
      mara: face('<path d="M10 14c2-12 18-12 20 0"/>'),
      odd: face('<path d="M14 25c2 6 10 6 12 0"/>'),
      pilot: face('<path d="M8 11h24M13 11l2-7h10l2 7"/>'),
      waves: icon('<path d="M3 14c6-7 8 7 14 0s8 7 14 0 6 3 6 3M3 27c6-7 8 7 14 0s8 7 14 0 6 3 6 3"/>'),
      door: icon('<path d="M10 37V6h20v31M4 37h32M25 21v3"/>'),
      sun: icon(
        '<circle cx="20" cy="20" r="7"/><path d="M20 4v5M20 31v5M4 20h5M31 20h5M9 9l3 3M28 28l3 3M9 31l3-3M28 12l3-3"/>',
      ),
      'sign-sea': icon('<path d="M6 14h28M6 26h28" stroke-width="4"/>'),
      'sign-door': icon(
        '<circle cx="20" cy="20" r="14" stroke-width="3"/><path d="M20 10v20" stroke-width="4"/>',
      ),
      'sign-sun': icon(
        '<path d="M8 8l24 24M32 8L8 32" stroke-width="4"/><circle cx="20" cy="6" r="2" fill="#e6dcc8"/>',
      ),
    },
    notebook: { kinds: { people: 'People', things: 'Things' } },
    textAt: asked.has('column') ? 'column' : undefined,
    names: !asked.has('wordless'),
    sounds: {
      low: { urls: [bell(0.4, 262)] },
      middle: { urls: [bell(0.4, 330)] },
      high: { urls: [bell(0.4, 392)] },
      thud: { urls: [thud(90)], words: 'a dull knock' },
      chime: { urls: [tune([392, 523], 0.25)] },
    },
    cues: { splash: ({ wait }) => wait(200) },
    inPictures: ['Harbour'],
    languages: asked.has('tongues')
      ? [
          { id: 'en', name: 'English' },
          {
            id: 'fi',
            name: 'suomi',
            texts: {
              // The words have the forms that the gaps ask for.
              'the pilot': { name: 'luotsi', from: 'luotsilta' },
              'the lamp': { name: 'lamppu', first: 'Lamppu' },
              'the pilot|pilot|a pilot': 'luotsi',
              '*Pilot. Signed for one lamp.*': '*Luotsi. Kuitannut yhden lampun.*',
              '{who} took {what}.': '{what:first} hävisi {who:from}.',
              'It says: <sea> <door>. And below it: <sun>.': 'Siinä lukee: <sea> <door>. Ja alla: <sun>.',
              sea: 'meri',
              Harbour: 'Satama',
            },
          },
        ]
      : undefined,
    arts: [
      {
        look: plainLook(),
        load: async () => {},
        paint: ({ flags }, _, { language, say }) => ({
          key: `${flags.falls} ${flags.gate} ${language}`,
          passes: {
            picture: [
              rect('#22303a', 0, 0, 1920, 760),
              rect('#1a2a3a', 0, 760, 1920, 320),
              ...places.map(({ x, y, w, h }) => rect('#4a5a64', x, y, w, h)),
              ...(flags.falls ? [rect('#1a2a3a', 960, 480, 260, 200)] : []),
              ...(asked.has('tongues') ? [sign(say('Harbour'))] : []),
            ],
          },
        }),
      },
    ],
  },
  document.querySelector('#app') as HTMLElement,
);

// The browser tools look at the state of the game through this.
Object.assign(window, { running });
