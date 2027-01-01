import { CHILD, type DollOf } from '../../engine/core/doll';
import { gown, shoes } from '../../engine/core/doll-clothes';
import { plaits, sized, smoothHair } from '../../engine/core/doll-grown';
import { face, hands, sleeves } from '../../engine/core/doll-wear';
import { dollFigure } from '../../engine/view/doll';

/** Charlotte: nine years old, with two long plaits with yellow bows, in a dress of old rose with a white pinafore. */
const [ROSE, CREAM] = ['#cf8d92', '#f6efdc'];
export const SKIN = '#f3cdb0';
const BUILD = sized(CHILD, 130, 0.96);
const SIZE = 1.04;
const HAIR = { colour: '#a9512b', strands: '#7d3517' };
export const charlotte: DollOf = {
  build: BUILD,
  arms: 4,
  steps: 0.7,
  dressed: (bones, now) => [
    ...gown(bones, {
      colour: ROSE,
      collar: CREAM,
      waist: 9.2,
      hem: 19,
      chest: 9.8,
      high: 9,
      off: 13,
      bust: 0,
      childlike: true,
      apron: { colour: '#fbf9f2', band: '#e4dcc4', half: 7.6, bib: 11, ends: 0.88, tied: true },
    }),
    face(
      bones,
      {
        skin: SKIN,
        eyes: '#4f7d4a',
        brows: '#7d3f22',
        lips: '#b8604f',
        blush: '#eeb298',
        shade: '#e3b493',
        nose: '#bd8a6c',
        size: 1.06,
        open: 1.16,
        round: true,
      },
      now,
    ),
    ...smoothHair(bones, { ...HAIR, size: SIZE }),
    ...plaits(bones, { colour: HAIR.colour, bows: '#e9c23f', long: 23 }),
    ...sleeves(bones, { colour: ROSE, cuff: CREAM, wide: 3.9 }),
    ...hands(bones, { colour: SKIN, size: 0.8 }),
    ...shoes(bones, { colour: '#6f4a30', stockings: '#e9e2d0', soles: '#3d291b', size: 0.8 }),
  ],
};

export const charlotteDoll = () => dollFigure({ ...charlotte, tall: 260, density: 3 });
