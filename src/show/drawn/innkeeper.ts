import type { DollOf } from '../../engine/core/doll';
import { breeches, rolledSleeves, shirt } from '../../engine/core/doll-clothes';
import { GROWN, grownFace, ringOfCurls, sized } from '../../engine/core/doll-grown';
import { hands } from '../../engine/core/doll-wear';
import { dollFigure } from '../../engine/view/doll';

/** The Innkeeper: short and very round, with rolled up sleeves and an apron over his belly. */
const [SKIN, RUST] = ['#efb493', '#b5723b'];
/** Short legs, a large head, and so short a neck that the second chin lies on the collar. */
const BUILD = { ...sized(GROWN, 160, 1.3), hip: 75, knee: 40.5, shoulder: 121, neck: 127, tall: 154 };
const SIZE = 1.1;
const doll: DollOf = {
  build: BUILD,
  arms: 13,
  dressed: (bones, now) => [
    ...shirt(bones, {
      colour: RUST,
      collar: RUST,
      reach: 12,
      chest: 17,
      waist: 20.5,
      hem: 21,
      belly: 26,
      high: 15,
      apron: { colour: '#fbf8ee', band: '#e2d3a8', half: 11, top: 30, tied: 2 },
    }),
    ...rolledSleeves(bones, { colour: RUST, skin: SKIN }),
    grownFace(
      bones,
      {
        skin: SKIN,
        eyes: '#5b3a22',
        brows: '#5a3a26',
        lips: '#a4503f',
        blush: '#e58c70',
        shade: '#dd9b79',
        size: SIZE,
        plump: true,
      },
      now,
    ),
    ringOfCurls(bones, { colour: '#6e4a33', size: SIZE }),
    ...breeches(bones, { breeches: '#6d6459', boots: '#4a372a', soles: '#33261d', wide: 1.2 }),
    ...hands(bones, { colour: SKIN, size: 1.08 }),
  ],
};

export const innkeeperDoll = () => dollFigure({ ...doll, tall: 318, density: 3 });
