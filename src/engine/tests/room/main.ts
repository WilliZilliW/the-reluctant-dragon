import { play } from '../../play';
import { type Paint, plainLook } from '../../view/picture';
import '../../engine.css';
import { room } from './room';

const rect =
  (colour: string, x: number, y: number, w: number, h: number): Paint =>
  (ctx) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
  };

const coin = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="#d8b04a"/></svg>',
)}`;

const running = await play(
  room,
  {
    title: 'Test room',
    tagline: 'Not a game.',
    warnings: ['There is nothing to be afraid of here.'],
    startLabel: 'Start',
    continueLabel: 'Continue',
    icons: { coin },
    sounds: {},
    loops: () => ({}),
    cues: {
      click: async (stage) => {
        stage.describe('Click');
        await stage.wait(1500);
      },
    },
    journal: () => ({ title: 'What is here', paragraphs: ['A room, a chest, a guard and a lamp.'] }),
    journalTitle: 'Notes',
    hintsTitle: 'Help',
    hintsIntro: 'One step at a time.',
    // `?record` is a version that others try out.
    record: new URLSearchParams(location.search).has('record'),
    arts: ['#', '##'].map((name, i) => ({
      look: { ...plainLook(), id: `plain-${i}`, name: `Look ${name}` },
      load: async () => {},
      paint: (s) => {
        const night = s.variant === 'night';
        const wall = night ? '#22304a' : i === 0 ? '#8fa7a0' : '#a79a8f';
        const passes = {
          picture: [
            rect(wall, 0, 0, 1920, 820),
            rect(night ? '#141c2c' : '#6b5a48', 0, 820, 1920, 260),
            ...(s.view === 'room'
              ? [
                  rect(night ? '#ffe9a0' : '#d8d8d8', 200, 200, 160, 120),
                  rect('#555', 265, 320, 30, 180),
                  rect('#7a4a24', 700, 560, 360, 260),
                  ...(night ? [] : [rect('#3b5a86', 1380, 300, 200, 520)]),
                  rect(s.flags.coin === 'given' ? '#f4f4f4' : '#4c3826', 1680, 240, 200, 580),
                ]
              : [
                  rect('#7a4a24', 460, 280, 1000, 620),
                  rect(s.flags.chest === 'open' ? '#1a0f06' : '#c9a24b', 860, 480, 200, 200),
                  ...(s.flags.chest === 'open' && s.flags.coin === 'chest'
                    ? [rect('#d8b04a', 920, 540, 80, 80)]
                    : []),
                ]),
          ],
        };
        return { key: JSON.stringify([i, s.view, s.variant, s.flags]), passes };
      },
    })),
  },
  document.querySelector('#app') as HTMLElement,
);

// tools/checks.mjs looks at the state through this.
Object.assign(window, { running });
