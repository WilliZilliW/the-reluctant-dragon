import { bonesOf, type Stance } from '../../engine/core/doll';
import { fist, spear } from '../../engine/core/doll-armour';
import { HORSE_RUNS, type Horse, type HorseStance, horse, reins } from '../../engine/core/doll-beast';
import { GROWN } from '../../engine/core/doll-grown';
import { FEELS, type Feeling } from '../../engine/core/person';
import { from, out, type Vec } from '../../engine/core/solid';
import { beastFigure } from '../../engine/view/doll';
import { george } from './george';
import { LOOK } from './horse';

/** St George on his horse, with the reins in his left hand and the spear in his right one. */
const reach = { left: 175, right: 215, up: 345, down: 30 };
const deep = 150;
const SKIN = '#f2cfb2';
function rides(
  turned: number,
  stance: HorseStance,
  now: Feeling,
  { lean = 1, points = false, ahead = -0.04, aside = -0.16, runs = false } = {},
) {
  const under: Horse = horse(LOOK, stance);
  const at = (x: number, y: number, z: number): Vec => from(under.body, [x, y - 108, z]);
  const seat: Stance = {
    hips: at(0, 151, -5),
    lean: lean - (stance.rises ?? 0) * 0.5,
    nod: 2,
    // His face is turned as far towards us as it is when he stands on the ground.
    look: turned < 0 ? 24 : -24,
    ankles: [at(-31, runs ? 96 : 91, 2), at(31, runs ? 96 : 91, 2)],
    toes: [4, 4],
    outwards: [-12, 12],
    knees: [
      [-0.5, 0.2, 1],
      [0.5, 0.2, 1],
    ],
    arms: [
      points
        ? { wrist: at(-27, 196, 43), elbow: [-1, 0.25, -0.2] }
        : { wrist: at(runs ? -38 : -42, 184, runs ? 35 : 29), elbow: [-0.8, -1, -0.5] },
      { wrist: at(5, 165, 29), elbow: [1, -0.8, -0.4] },
    ],
  };
  const bones = bonesOf(GROWN, seat);
  const way: Vec = points ? out(under.body.turn, [0.03, 0.11, 1]) : [aside, 1, ahead];
  const right = fist(bones, 0, way, { colour: SKIN, size: 1.05 });
  const left = fist(bones, 1, [0.5, 1, 0.2], { colour: SKIN, size: 1.05 });
  const man = george.dressed(bones, now).filter(({ id }) => !/hand$/.test(id));
  return {
    bones: { ...bones, body: under.body },
    parts: [
      // Whatever is told as seen from his own body keeps its place.
      // It is his head that speaks, and that of the horse belongs to its body.
      ...under.parts.map(({ head: _, ...part }) => ({ ...part, id: `horse-${part.id}` })),
      ...man.map((part) => ({ ...part, frame: part.frame ?? bones.body })),
      right.part,
      left.part,
      ...spear(right.at, way, {
        wood: '#c39a62',
        steel: '#c6cdd2',
        flag: '#e6c25e',
        ...(points ? { behind: 96, before: 106 } : ahead > 0.3 && { behind: 62 }),
      }),
      reins(under, left.at, LOOK.leather),
    ],
  };
}
/** The leg on the farther side goes first, so that all four are seen from either side. */
const leads = (stance: HorseStance, turned: number): HorseStance => {
  const [a, b, c, d] = stance.hooves as NonNullable<HorseStance['hooves']>;
  return turned < 0 ? { ...stance, hooves: [b, a, d, c] } : stance;
};
const positions = {
  rest: (turned: number, now: Feeling) => rides(turned, {}, now),
  points: (turned: number, now: Feeling) =>
    rides(turned, { poll: [0, 172, 103], hangs: 54 }, now, { points: true }),
  ...Object.fromEntries(
    HORSE_RUNS.map((stance, i) => [
      `run-${i + 1}`,
      (turned: number, now: Feeling) =>
        rides(turned, leads(stance, turned), now, { lean: 14, ahead: 1.05, aside: 0.05, runs: true }),
    ]),
  ),
};

export const knightDoll = () =>
  beastFigure({
    tall: 600,
    high: 300,
    density: 2.5,
    positions,
    reach,
    deep,
    sides: ['other'],
    speaks: ['a', 'e'],
    feels: { afraid: FEELS.afraid as Feeling },
    moves: {
      run: { ms: 640, loop: true, flows: true, shows: ['run-1', 'run-2', 'run-3', 'run-4'] },
      points: { ms: 900, shows: ['points'] },
    },
  });
