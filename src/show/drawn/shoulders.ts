import { type Bones, bonesOf, CHILD, type DollPart, type Stance } from '../../engine/core/doll';
import { fist } from '../../engine/core/doll-armour';
import { FEELS, type Feeling } from '../../engine/core/person';
import {
  behind,
  cone,
  egg,
  joined,
  melt,
  minus,
  on,
  type Solid,
  shared,
  unit,
  type Vec,
} from '../../engine/core/solid';
import { beastFigure } from '../../engine/view/doll';
import { boy, SKIN as HIS } from './boy';
import { charlotte, SKIN as HERS } from './charlotte';

/**
 * Charlotte on the shoulders of the Boy, with the end of the bell rope in her farther hand. They are the same two dolls as
 * when each of them stands in the street. Only her skirt is another one: that of `gown` hangs down to the ground.
 */
const STANDS: Stance = {
  hips: [0, CHILD.hip - 0.6, -3],
  lean: 8,
  look: -14,
  nod: -14,
  ankles: [
    [-8.5, CHILD.ankle, -6],
    [8.5, CHILD.ankle, 7],
  ],
  outwards: [-10, 10],
  // One hand on each of her ankles.
  arms: [
    { wrist: [-13, 84, 22], elbow: [-1, -0.9, -0.3] },
    { wrist: [13, 84, 22], elbow: [1, -0.9, -0.3] },
  ],
};
const SEAT: Vec = [0, 112, -15];
const SITS: Stance = {
  hips: SEAT,
  lean: 4,
  look: -10,
  nod: -16,
  ankles: [
    [-10, 81, 20],
    [10, 81, 20],
  ],
  toes: [-14, -14],
  outwards: [-8, 8],
  arms: [
    // In his hair.
    {
      wrist: [-10, 141, 2],
      elbow: [-1, 0.4, -0.9],
      hand: [
        [0.35, -0.25, 0.9],
        [0.3, -1, -0.1],
      ],
    },
    { wrist: [11, 173, 4], elbow: [1, 0, 0.5] },
  ],
};

function both(now: Feeling) {
  const below = bonesOf(boy.build, STANDS);
  const above = bonesOf(charlotte.build, SITS);
  const { body, legs } = above;
  /** Her skirt lies over her thighs, down to the knees, and a little of it hangs behind. */
  const [right, left] = legs.map(({ from: hip, bend: knee }) =>
    shared(cone(hip, knee, 7.6, 7), behind(knee, unit(minus(knee, hip)))),
  ) as [Solid, Solid];
  const lap = melt(2, right, left, on(body, egg([0, 1, -1], [11, 8, 8.6])));
  /** Of the dress from `gown` what is over the hips. */
  const bodice = on(body, (_x, y) => 1 - y);
  const over = (x: number, y: number, z: number) =>
    Math.max(lap(x, y, z) - 0.8, SEAT[1] + 1.5 - y, z - 6, SEAT[2] + 2 - z, Math.abs(x) - 11);
  const hers = charlotte.dressed(above, { ...FEELS.glad, ...now }).map((part): DollPart => {
    if (part.id === 'dress') return { ...part, solid: melt(1.5, shared(part.solid, bodice), lap) };
    if (part.id === 'apron') return { ...part, solid: joined(shared(part.solid, bodice), over) };
    return part;
  });
  const shin = ({ legs }: Bones, i: 0 | 1) => unit(minus(legs[i].bend, legs[i].end));
  const grips = [
    fist(below, 0, shin(above, 0), { colour: HIS }),
    fist(below, 1, shin(above, 1), { colour: HIS }),
  ];
  const pulls = fist(above, 1, [0, 1, 0.1], { colour: HERS, size: 0.9 });
  return {
    bones: below,
    parts: [
      ...[...hers.filter(({ id }) => id !== 'left-hand'), pulls.part].map(
        // Her farther leg is as light as the nearer one: it is not behind it.
        ({ head: _, leg: _leg, ...part }) => ({
          ...part,
          id: `hers-${part.id}`,
          ...(part.one && { one: `hers-${part.one}` }),
          ...(part.sewnOn && { sewnOn: `hers-${part.sewnOn}` }),
          frame: part.frame ?? body,
        }),
      ),
      ...[
        ...boy.dressed(below, now).filter(({ id }) => !/hand$/.test(id)),
        ...grips.map(({ part }) => part),
      ].map(({ head: _, ...part }) => part),
    ],
  };
}

export const shouldersDoll = () =>
  beastFigure({
    tall: 360,
    high: 180,
    density: 2.5,
    positions: { rest: (_turned, now) => both(now) },
    reach: { left: 40, right: 50, up: 190, down: 12 },
    deep: 60,
    sides: [],
  });
