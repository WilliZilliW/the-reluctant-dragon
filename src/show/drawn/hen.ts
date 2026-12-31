import { hen } from '../../engine/core/doll-beast';
import { beastFigure } from '../../engine/view/doll';

/** A plump brown hen. There are seven of her. */
const LOOK = { body: '#b0683c', wings: '#7d4424', comb: '#d2502e', legs: '#e0a93a' };
/** One that sits in something: her legs are under her. */
export const henSits = (asleep = false) => {
  const doll = hen({ ...LOOK, ...(asleep && { eyes: '#5f3018' }) });
  return { ...doll, parts: doll.parts.filter(({ id }) => !/thigh|foot/.test(id)) };
};
export const HEN_REACH = { left: 32, right: 32, up: 48, down: 8 };
const positions = {
  rest: () => hen(LOOK),
  'walk-1': () => hen(LOOK, { step: 0 }),
  'walk-2': () => hen(LOOK, { step: 1 }),
  'walk-3': () => hen(LOOK, { step: 2 }),
  'walk-4': () => hen(LOOK, { step: 3 }),
  pecks: () => hen(LOOK, { pecks: true }),
};

export const henDoll = () =>
  beastFigure({
    tall: 84,
    high: 42,
    density: 4,
    positions,
    reach: HEN_REACH,
    sides: ['other'],
    walk: { steps: 4, ms: 520, stride: 11 / 0.6 },
    moves: { pecks: { ms: 900, shows: ['rest', 'pecks', 'rest'] } },
  });
