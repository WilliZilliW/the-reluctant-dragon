import '../../engine.css';
import type { GameDef } from '../../core/types';
import { play } from '../../play';

/**
 * The smallest game there is: one place, one thing to click. Whatever it does not use must not be seen in it. The
 * example in README.md is the same.
 */
type Flags = { lit: boolean };

const game: GameDef<Flags> = {
  id: 'my-game',
  version: 1,
  start: () => ({ view: 'room', variant: 'day', flags: { lit: false } }),
  hotspots: [
    {
      id: 'lamp',
      view: 'room',
      area: { x: 200, y: 200, w: 160, h: 300 },
      label: 'Lamp',
      kind: 'act',
      click: (turn) => {
        turn.set({ lit: true });
        turn.say('That is better.');
      },
    },
  ],
  items: {},
  hints: [],
  useAnything: (turn) => turn.say('Not with that.'),
};

const running = await play(game, { title: 'My game' }, document.querySelector('#app') as HTMLElement);

// The browser tools look at the state of the game through this.
Object.assign(window, { running });
