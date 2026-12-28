import '../../engine.css';
import './style.css';
import { play } from '../../play';
import { game } from './game/game';
import { presentation } from './show/presentation';

const running = await play(game, presentation, document.querySelector('#app') as HTMLElement);

// The tools play the published game too, and look at its state through this.
Object.assign(window, { running });
