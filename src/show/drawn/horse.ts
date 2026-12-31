import { beastly, type HorseStance, horse, horseWalks, reins } from '../../engine/core/doll-beast';
import { beastFigure } from '../../engine/view/doll';

/** The horse of St George: big, calm and white, with a grey mane, a green blanket and a brown saddle. */
export const LOOK = {
  coat: '#ece7da',
  mane: '#a39c8f',
  nose: '#cfb6ab',
  hoof: '#57504a',
  hair: '#f8f5ec',
  eyes: '#5b3a22',
  blanket: '#5a7a58',
  stripe: '#e6c25e',
  leather: '#7a5233',
  brass: '#c79a3e',
  spots: '#faf8f1',
};
const horseReach = { left: 150, right: 150, up: 222, down: 26 };
const alone = (stance?: HorseStance) => {
  const one = horse(LOOK, stance);
  return beastly([...one.parts, reins(one, undefined, LOOK.leather)], one.body);
};
const positions = {
  rest: () => alone(),
  'walk-1': () => alone(horseWalks(0)),
  'walk-2': () => alone(horseWalks(1)),
  'walk-3': () => alone(horseWalks(2)),
  'walk-4': () => alone(horseWalks(3)),
  grazes: () => alone({ poll: [0, 62, 109], hangs: 78 }),
};

/** He is only ever seen looking to the left, so he is painted in no other way. */
export const horseDoll = () =>
  beastFigure({
    tall: 400,
    high: 200,
    density: 3,
    positions,
    reach: horseReach,
    deep: 130,
    faces: 'left',
    sides: [],
    walk: HORSE_WALK,
    moves: { grazes: { ms: 1000, loop: true, shows: ['grazes'] } },
  });
/** A foot is on the ground for 62 parts of a hundred, and goes back by 52 centimetres in them. */
export const HORSE_WALK = { steps: 4, ms: 1300, stride: 52 / 0.62 };
