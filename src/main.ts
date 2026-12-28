import './engine/engine.css';
import './style.css';
import { play } from './engine/play';
import { game } from './game/game';
import { arts } from './show/looks';
import { presentation } from './show/presentation';

// The looks are not in the presentation, because the tests read that, and Phaser can not be loaded without a browser.
const running = await play(game, { ...presentation, arts }, document.querySelector('#app') as HTMLElement);

// The tools play the published game too, and look at its state through this.
Object.assign(window, { running });
