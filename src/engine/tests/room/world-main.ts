import { play } from '../../play';
import type { Layer } from '../../view/layers';
import { type Paint, plainLook } from '../../view/picture';
import '../../engine.css';
import { FLOORS, MAP, STREET, TOWER, world } from './world';
import { turning } from './yard-puppet';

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

/** Fronts of buildings with windows, so that a movement along them can be seen. */
const fronts = (colour: string, top: number, every: number, w: number): Paint[] =>
  Array.from({ length: Math.ceil(w / every) }, (_, i) => [
    rect(colour, i * every, top + (i % 3) * 40, every - 40, 720 - top),
    rect('#f2d58a', i * every + 60, top + 150, 60, 80),
    rect('#f2d58a', i * every + 180, top + 150, 60, 80),
  ]).flat();

/** Posts right in front of the eyes, which go by faster than the street. */
const posts: Layer = {
  id: 'posts',
  key: 'posts',
  foot: 1200,
  speed: 1.4,
  box: { x: 0, y: 0, w: 4096, h: 1080 },
  paint: Array.from({ length: 4 }, (_, i) => rect('#1c1a18', 700 + i * 1000, 0, 60, 1080)),
};
/** Hills far away, which hardly move. */
const hills: Layer = {
  id: 'hills',
  key: 'hills',
  foot: 0,
  speed: 0.3,
  box: { x: 0, y: 200, w: 3000, h: 420 },
  paint: [
    (ctx) => {
      ctx.fillStyle = '#6f8a94';
      ctx.beginPath();
      ctx.moveTo(0, 620);
      for (let x = 0; x <= 3000; x += 20) ctx.lineTo(x, 380 + Math.sin(x / 190) * 90);
      ctx.lineTo(3000, 620);
      ctx.fill();
    },
  ],
};
const row: Layer = {
  id: 'row',
  key: 'row',
  foot: 1,
  box: { x: 0, y: 0, w: STREET.w, h: 760 },
  paint: [...fronts('#8a5a44', 420, 420, STREET.w), rect('#33343c', 3300, 200, 500, 520)],
};

const portrait = (coat: string) =>
  icon(`<circle cx="20" cy="15" r="8" fill="#e8c39a"/><path d="M5 40c0-20 30-20 30 0" fill="${coat}"/>`);

const puppets = {
  ann: turning('#a04a3a', '#e8c39a'),
  ben: turning('#3f7a4a', '#d9b48c'),
  seller: turning('#3b5a86', '#d9b48c'),
  dog: turning('#6a5a3a', '#8a7a5a'),
};
const query = new URLSearchParams(location.search);
const gallery = { w: 3840, h: 1080 };

const running = await play(
  world,
  {
    title: 'Test world',
    tagline: 'Places that are larger than the screen.',
    warnings: [],
    startLabel: 'Start',
    continueLabel: 'Continue',
    icons: {
      letter: icon('<path d="M4 10h32v20H4zM4 10l16 12 16-12"/>'),
      map: icon('<path d="M4 9l10-4 12 5 10-4v26l-10 4-12-5-10 4zM14 5v26M26 10v26"/>'),
      lamp: icon('<path d="M20 4v8M10 24a10 10 0 0 1 20 0zM16 30h8"/>'),
    },
    portraits: { ann: portrait('#a04a3a'), ben: portrait('#3f7a4a') },
    sounds: {},
    loops: () => ({}),
    cues: {
      bell: async ({ camera, wait }) => {
        await camera.look({ x: 960, y: 260, zoom: 2 }, 700);
        camera.shake(14, 500);
        await wait(300);
      },
    },
    journal: () => ({ title: 'What is here', paragraphs: ['A street, a tower and a gallery.'] }),
    hintsTitle: 'Help',
    hintsIntro: 'One step at a time.',
    hero: ({ hero }) => hero ?? 'ann',
    floor: ({ view }) => FLOORS[view],
    cast: ({ view, hero }, from) => {
      if (view === 'tower')
        return [{ id: 'ben', x: 700, y: 2000 }, ...(hero === 'ann' ? [{ id: 'ann', x: 960, y: 1990 }] : [])];
      if (view !== 'street') return [];
      const [x, y] = from === 'tower' ? [2410, 770] : from === 'gallery' ? [4460, 800] : [600, 900];
      return [
        { id: hero ?? 'ann', x, y },
        { id: 'dog', x: x - 200, y: y + 20, scale: 0.5, follows: { who: hero ?? 'ann', near: 200 } },
        {
          id: 'seller',
          name: 'Seller',
          x: 3000,
          y: 860,
          solid: 60,
          faces: 'left',
          does: [
            { mutter: ['Fresh news.', 'Old news.'] },
            { walk: { x: 3500, y: 860 } },
            { wait: 400 },
            { look: 'front' },
            { move: 'wave' },
            { walk: { x: 3000, y: 860 }, faces: 'left' },
            { wait: [300, 600] },
          ],
        },
      ];
    },
    passing: (from, to) => {
      if (from.hero !== to.hero) return 'circle';
      if (from.view === 'map' || to.view === 'map') return 'mix';
      if (to.view === 'tower') return 'up';
      if (from.view === 'tower') return 'down';
      if (to.view === 'gallery') return 'right';
      return 'mix';
    },
    settings: ['effects', 'textSize', 'autoText', 'stillCamera'],
    arts: [
      {
        look: { ...plainLook(), id: 'world', name: 'Plain', pixels: query.has('pixels') },
        load: async (_, progress) => {
          if (!query.has('slow')) return;
          for (let i = 1; i <= 10; i++) {
            await new Promise((done) => setTimeout(done, 150));
            progress(i / 10);
          }
        },
        puppets: () => puppets,
        paint: ({ view, seen, flags }) => {
          if (view === 'map')
            return {
              key: `map-${seen.length}-${flags.mapFrom}`,
              passes: {
                picture: [
                  rect('#c9b48a', 0, 0, 1920, 1080),
                  rect('#e6d6ae', 300, 140, 1320, 760),
                  ...Object.entries(MAP)
                    .filter(([place]) => seen.includes(place))
                    .map(([place, { x, y }]) =>
                      rect(place === flags.mapFrom ? '#b03a2e' : '#7a6a52', x - 60, y - 50, 120, 100),
                    ),
                ],
              },
            };
          if (view === 'street')
            return {
              key: view,
              size: STREET,
              passes: {
                picture: [rect('#a9c4cf', 0, 0, STREET.w, 720), rect('#8f8a80', 0, 720, STREET.w, 360)],
              },
              layers: [
                hills,
                row,
                {
                  id: 'things',
                  key: 'things',
                  foot: 2,
                  box: { x: 0, y: 360, w: STREET.w, h: 720 },
                  paint: [
                    rect('#b03a2e', 860, 460, 120, 280),
                    rect('#5a4632', 1500, 720, 220, 290),
                    rect('#4c3a28', 2300, 380, 220, 360),
                    rect('#4c3a28', 4560, 380, 200, 360),
                  ],
                },
                posts,
              ],
            };
          if (view === 'tower')
            return {
              key: view,
              size: TOWER,
              passes: {
                picture: [
                  rect('#c4b79f', 0, 0, TOWER.w, TOWER.h),
                  ...Array.from({ length: 20 }, (_, i) => rect('#a89a80', 0, i * 108, TOWER.w, 6)),
                  rect('#7a6a52', 0, 1890, TOWER.w, 270),
                  rect('#c8a43a', 860, 160, 200, 200),
                  rect('#33291c', 860, 1980, 200, 160),
                ],
              },
            };
          return {
            key: view,
            size: gallery,
            passes: {
              picture: [
                rect('#5a3f4a', 0, 0, gallery.w, 820),
                rect('#3a2a22', 0, 820, gallery.w, 260),
                rect('#241a14', 80, 420, 200, 400),
                ...Array.from({ length: 7 }, (_, i) => rect('#d8c08a', 500 + i * 400, 300, 300, 300)),
              ],
            },
          };
        },
      },
    ],
  },
  document.querySelector('#app') as HTMLElement,
);

// tools/checks.mjs looks at the state through this.
Object.assign(window, { running });
