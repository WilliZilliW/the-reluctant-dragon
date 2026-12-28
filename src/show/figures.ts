import type { DrawnPuppet } from '../engine/view/figures';
import { dressed } from '../engine/view/plain';
import { boyBody, boySkin } from './drawn/boy';
import { dragonBody, dragonInRed, dragonSkin } from './drawn/dragon';

/** Everybody who is painted, as they were drawn for the painter. */
export const figures = (): Record<string, DrawnPuppet> => ({
  boy: dressed(boyBody, boySkin, 3),
  dragon: dressed(dragonBody, dragonSkin, 2),
  'dragon in red': dressed(dragonInRed, dragonSkin, 2),
});
