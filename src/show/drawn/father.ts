import type { DollOf } from '../../engine/core/doll';
import { breeches, shirt } from '../../engine/core/doll-clothes';
import { beard, croppedHair, GROWN, grownFace, sized } from '../../engine/core/doll-grown';
import { hands, sleeves } from '../../engine/core/doll-wear';
import { dollFigure } from '../../engine/view/doll';

/** The Father: a shepherd of about fifty, lean and quiet, in a waistcoat of sheepskin over a green shirt. */
const [SKIN, GREEN, HAIR] = ['#d9a077', '#7d8f5a', { colour: '#8f7d68', strands: '#6a5a49' }];
const BUILD = sized(GROWN, 176, 0.97);
const SIZE = 0.97;
const doll: DollOf = {
  build: BUILD,
  arms: 1.5,
  dressed: (bones, now) => [
    ...shirt(bones, {
      colour: GREEN,
      reach: 17,
      hem: 16.8,
      collar: GREEN,
      belt: '#6b452b',
      buckle: '#c79a3e',
      waistcoat: { colour: '#efe3c6', reach: -10 },
    }),
    grownFace(
      bones,
      {
        skin: SKIN,
        eyes: '#3d2a1c',
        brows: '#6f5f4e',
        lips: '#9c5a48',
        shade: '#c08a63',
        size: SIZE,
      },
      now,
    ),
    croppedHair(bones, { ...HAIR, size: SIZE }),
    beard(bones, { ...HAIR, size: SIZE }, now),
    ...breeches(bones, { breeches: '#806548', boots: '#5b3d28', soles: '#3f2a1b', wide: 0.9 }),
    ...sleeves(bones, { colour: GREEN, cuff: '#efe3c6', wide: 5 }),
    ...hands(bones, { colour: SKIN, size: 1.05 }),
  ],
};

export const fatherDoll = () => dollFigure({ ...doll, tall: 352, density: 3 });
