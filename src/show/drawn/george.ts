import { type DollOf, type Stance, sitsOnTheGround, stands } from '../../engine/core/doll';
import { steelArms, steelLegs, tabard } from '../../engine/core/doll-armour';
import { fallingHair, GROWN, grownFace } from '../../engine/core/doll-grown';
import { hands } from '../../engine/core/doll-wear';
import { dollFigure } from '../../engine/view/doll';

/** St George: a tired and polite young man in plain steel that he has slept in, a cream tabard, and a list in his belt. */
const [SKIN, STEEL] = [
  '#f2cfb2',
  { steel: '#a9b2ba', darker: '#87919a', leather: '#7a5233', boots: '#8a5a38' },
];
export const george: DollOf = {
  build: GROWN,
  dressed: (bones, now) => [
    ...tabard(bones, STEEL, {
      colour: '#f1ead8',
      belt: '#7a5233',
      buckle: '#c79a3e',
      list: { colour: '#fbf6e4', ink: '#75808a' },
      seam: '#b9ab8c',
    }),
    grownFace(
      bones,
      { skin: SKIN, eyes: '#3f6280', brows: '#a87c30', lips: '#a9604e', shade: '#dfb794', kind: 5 },
      now,
    ),
    fallingHair(bones, { colour: '#d8b060', strands: '#a07a30' }),
    ...steelLegs(bones, STEEL),
    ...steelArms(bones, STEEL),
    ...hands(bones, { colour: SKIN, size: 1.08 }),
  ],
};
const still = stands(GROWN);
const low = sitsOnTheGround(GROWN);
/** He sits more upright than a boy, with the right arm on his knee. */
export const seated: Stance = {
  ...low,
  hips: [0, 9.8, -15],
  lean: -26,
  nod: 18,
  ankles: [
    [-18, 7.8, 52],
    [26, 7.8, 74],
  ],
  arms: [
    {
      wrist: [-16, 49, 16],
      elbow: [-0.5, -1, 0],
      hand: [
        [0.1, -0.5, 0.85],
        [0, -1, -0.4],
      ],
    },
    {
      wrist: [4, 6.5, -54],
      elbow: [0.6, 0, -1],
      hand: [
        [0.1, -0.1, -1],
        [0, -1, 0],
      ],
    },
  ],
};
const stances: Record<string, Stance> = {
  bows: {
    ...still,
    lean: 27,
    nod: -8,
    hips: [0, GROWN.hip - 0.4, -5],
    arms: [
      {
        wrist: [-9.5, 121, 24.5],
        elbow: [-1, -0.7, -0.2],
        hand: [
          [1, 0.2, -0.1],
          [0, 0.5, -1],
        ],
      },
      [-4, 2, 8],
    ],
  },
  starts: {
    ...still,
    lean: -6,
    nod: -4,
    hips: [0, GROWN.hip - 1.6, -1],
    ankles: [
      [-13, GROWN.ankle, -3],
      [13, GROWN.ankle, 3],
    ],
    arms: [
      {
        wrist: [-21, 128, 25],
        elbow: [-1, -1, -0.4],
        hand: [
          [-0.1, 0.95, 0.25],
          [0.1, -0.2, 1],
        ],
      },
      {
        wrist: [31, 134, 30],
        elbow: [0.8, -1, -0.4],
        hand: [
          [0.1, 0.95, 0.25],
          [-0.1, -0.2, 1],
        ],
      },
    ],
  },
  sits: seated,
};

export const georgeDoll = () =>
  dollFigure({
    ...george,
    tall: 368,
    density: 3,
    moves: {
      bows: { ms: 1500, stances: [stances.bows as Stance] },
      starts: { ms: 900, stances: [stances.starts as Stance] },
      sits: { ms: 1000, loop: true, farther: 1, stances: [stances.sits as Stance] },
    },
  });
