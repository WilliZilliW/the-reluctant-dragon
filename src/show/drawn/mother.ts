import { type DollOf, type Stance, stands } from '../../engine/core/doll';
import { gown, shoes } from '../../engine/core/doll-clothes';
import { GROWN, grownFace, linenCap, sized } from '../../engine/core/doll-grown';
import { hands, sleeves } from '../../engine/core/doll-wear';
import { dollFigure } from '../../engine/view/doll';

/** The Mother: about fifty, sturdy and quick, in a blue dress, with a patch on her apron and her sleeves in cream cuffs. */
const [SKIN, BLUE, LINEN] = ['#e8bd97', '#5b7da3', '#efe5cb'];
const BUILD = sized(GROWN, 170, 0.97);
const SIZE = 0.96;
const doll: DollOf = {
  build: BUILD,
  dressed: (bones, now) => [
    ...gown(bones, {
      colour: BLUE,
      collar: '#fbf8ee',
      apron: { colour: LINEN, band: '#d8c9a0', patch: { colour: '#9db4cf', at: [4.5, 36] } },
    }),
    grownFace(
      bones,
      {
        skin: SKIN,
        eyes: '#6a4326',
        brows: '#6d4524',
        lips: '#a5533f',
        lines: '#cb9a72',
        shade: '#d3a47c',
        kind: 3,
        size: SIZE,
      },
      now,
    ),
    ...linenCap(bones, { colour: '#fbf8ee', hair: '#84664b', size: SIZE }),
    ...sleeves(bones, { colour: BLUE, cuff: LINEN, wide: 4.6 }),
    ...hands(bones, { colour: SKIN, size: 0.95 }),
    ...shoes(bones, { colour: '#5a3d2a', stockings: '#8b8478' }),
  ],
};
const still = stands(BUILD);
const stances: Record<string, Stance> = {
  starts: {
    ...still,
    lean: -6,
    nod: -3,
    arms: [
      {
        wrist: [-17, 124, 19],
        elbow: [-0.7, -1, -0.2],
        hand: [
          [0.25, 0.95, 0.1],
          [0.15, -0.15, 1],
        ],
      },
      {
        wrist: [17, 124, 19],
        elbow: [0.7, -1, -0.2],
        hand: [
          [-0.25, 0.95, 0.1],
          [-0.15, -0.15, 1],
        ],
      },
    ],
  },
  gives: {
    ...still,
    lean: 8,
    nod: 6,
    arms: [
      {
        wrist: [-9, 104, 35],
        elbow: [-0.7, -1, -0.3],
        hand: [
          [0.1, 0.05, 1],
          [0.1, 1, 0],
        ],
      },
      [-16, -8, 8],
    ],
  },
};

export const motherDoll = () =>
  dollFigure({
    ...doll,
    tall: 340,
    density: 3,
    moves: {
      starts: { ms: 900, stances: [stances.starts as Stance] },
      gives: { ms: 1200, stances: [stances.gives as Stance] },
    },
  });
