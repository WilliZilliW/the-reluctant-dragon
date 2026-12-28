import type { Body } from '../engine/core/body';
import type { DrawnPuppet } from '../engine/view/figures';
import type { DrawBone } from '../engine/view/plain';
import { dressed } from '../engine/view/plain';
import { beastBodies, beastSkins } from './drawn/beasts';
import { boyBody, boySkin } from './drawn/boy';
import { dragonBody, dragonInRed, dragonSkin } from './drawn/dragon';
import { peopleBodies, peopleSkins } from './drawn/people';

const all = (bodies: Record<string, Body>, skins: Record<string, DrawBone>): Record<string, DrawnPuppet> =>
  Object.fromEntries(
    Object.entries(bodies).map(([name, body]) => [name, dressed(body, skins[name] as DrawBone, 3)]),
  );

/** Everybody who is painted, as they were drawn for the painter. */
export const figures = (): Record<string, DrawnPuppet> => ({
  boy: dressed(boyBody, boySkin, 3),
  dragon: dressed(dragonBody, dragonSkin, 2),
  'dragon in red': dressed(dragonInRed, dragonSkin, 2),
  ...all(peopleBodies, peopleSkins),
  ...all(beastBodies, beastSkins),
});
