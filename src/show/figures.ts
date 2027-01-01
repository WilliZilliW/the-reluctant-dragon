import type { DrawnPuppet } from '../engine/view/figures';
import { boyDoll } from './drawn/boy';
import { charlotteDoll } from './drawn/charlotte';
import { bowingDoll, dragonDoll } from './drawn/dragon';
import { fatherDoll } from './drawn/father';
import { georgeDoll } from './drawn/george';
import { henDoll } from './drawn/hen';
import { horseDoll } from './drawn/horse';
import { innkeeperDoll } from './drawn/innkeeper';
import { knightDoll } from './drawn/knight';
import { motherDoll } from './drawn/mother';
import { princessDoll } from './drawn/princess';
import { shouldersDoll } from './drawn/shoulders';

/** Everybody who is painted: a doll with a body for each, which shows the painter every position. */
export const figures = (): Record<string, DrawnPuppet> => ({
  boy: boyDoll(),
  mother: motherDoll(),
  father: fatherDoll(),
  george: georgeDoll(),
  innkeeper: innkeeperDoll(),
  charlotte: charlotteDoll(),
  dragon: dragonDoll(),
  bowing: bowingDoll(),
  horse: horseDoll(),
  knight: knightDoll(),
  princess: princessDoll(),
  hen: henDoll(),
  shoulders: shouldersDoll(),
});
