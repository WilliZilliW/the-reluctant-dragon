import { play } from '../../play';
import { type Paint, plainLook } from '../../view/picture';
import type { DrawPuzzle } from '../../view/puzzle-board';
import '../../engine.css';
import './attic.css';
import { attic, puzzles } from './attic';
import { thud, tone } from './tones';

const rect =
  (colour: string, x: number, y: number, w: number, h: number): Paint =>
  (ctx) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
  };
const icon = (inside: string, size = 40) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" fill="none" stroke="#ddd" stroke-width="3">${inside}</svg>`,
  )}`;
const card = (inside: string) =>
  icon(`<rect width="40" height="40" fill="#d8c7a0" stroke="none"/><g stroke="#4a3626">${inside}</g>`);

/** A puzzle that only this game has: every lamp turns the ones beside it on or off as well. */
const lamps: DrawPuzzle = ({ arrange, say, sound }) => {
  let at: number[] = [];
  const press = (i: number) => {
    const beside = (j: number) =>
      i === j || (Math.abs(i - j) === 1 && Math.floor(i / 3) === Math.floor(j / 3)) || Math.abs(i - j) === 3;
    sound('click');
    arrange(at.map((lamp, j) => (beside(j) ? 1 - lamp : lamp)));
  };
  const buttons = Array.from({ length: 9 }, (_, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.addEventListener('click', () => press(i));
    return button;
  });
  const root = document.createElement('div');
  root.className = 'lamps';
  root.append(...buttons);
  return {
    root,
    show: (now) => {
      at = now as number[];
      for (const [i, button] of buttons.entries()) {
        button.classList.toggle('lit', at[i] === 1);
        button.setAttribute('aria-label', `${say('lamp')} ${i + 1}: ${say(at[i] ? 'burns' : 'dark')}`);
      }
    },
  };
};

const names = Object.keys(puzzles);
const running = await play(
  attic,
  {
    title: 'Test attic',
    tagline: 'Things to turn, to lay and to write.',
    icons: {
      string: icon('<path d="M6 30C14 4 22 40 34 10"/>'),
      down: icon('<path d="M12 4h16v32H12zM20 20v14" /><circle cx="20" cy="33" r="4" fill="#c66"/>'),
      up: icon('<path d="M12 4h16v32H12zM20 20V6"/><circle cx="20" cy="7" r="4" fill="#6c6"/>'),
      roof: card('<path d="M4 38L36 8v30"/>'),
      moon: card('<path d="M24 8a10 10 0 1 0 8 16A12 12 0 0 1 24 8zM4 8l0 30"/>'),
      door: card('<path d="M14 36V14h16v22M36 2v36"/>'),
      tree: card('<path d="M20 38V18M20 22l-10-8M20 24l10-10M4 2v36"/>'),
      straight: icon('<path d="M0 20h40" stroke-width="12"/>'),
      bend: icon('<path d="M0 20h20v20" stroke-width="12"/>'),
      needle: icon('<path d="M6 34L34 6M30 6h4v4"/>'),
      feather: icon('<path d="M6 34C10 12 22 6 34 6c0 12-6 22-22 24"/>'),
      wool: icon('<circle cx="20" cy="20" r="13"/><path d="M9 14c8 0 18 4 22 12M12 30c2-10 8-18 18-20"/>'),
    },
    typing: new URLSearchParams(location.search).has('typing'),
    puzzles: { lamps },
    sounds: {
      click: { urls: [thud(300)] },
      snap: { urls: [thud(500)] },
      knock: { urls: [thud(90)], words: 'a dull knock' },
      chime: { urls: [tone(0.6, (t) => Math.sin(t * 5200) * Math.exp(-t * 5) * 0.4)] },
    },
    arts: [
      {
        look: plainLook(),
        load: async () => {},
        paint: ({ puzzles: at, flags }) => ({
          key: `${names.filter((id) => at[id]?.done).join()} ${flags.found}`,
          passes: {
            picture: [
              rect('#2b2622', 0, 0, 1920, 860),
              rect('#4a3a2a', 0, 860, 1920, 220),
              ...names.map((id, i) =>
                rect(
                  at[id]?.done ? '#7a9a5a' : '#6a5a7a',
                  140 + (i % 4) * 430,
                  200 + Math.floor(i / 4) * 330,
                  300,
                  220,
                ),
              ),
              ...(flags.found ? [] : [rect('#d8c7a0', 800, 900, 320, 60)]),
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
