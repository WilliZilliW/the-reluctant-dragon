import { type Doll, type DollPart, pairOf } from '../../engine/core/doll';
import { beastly, treads, WHOLE } from '../../engine/core/doll-beast';
import {
  bowed,
  cone,
  egg,
  type Frame,
  joined,
  melt,
  melted,
  on,
  plus,
  type Solid,
  seenFrom,
  shared,
  type Vec,
} from '../../engine/core/solid';
import { beastFigure } from '../../engine/view/doll';

/**
 * The badger who is a princess: a lace curtain with ferns over the head and the back. It is open in front, as in the chosen
 * painting, so that the face, the chest and the forelegs are seen.
 */
interface BadgerLook {
  lace: string;
  fern: string;
  edge: string;
  face: string;
  stripe: string;
  fur: string;
  feet: string;
  claws: string;
  tail: string;
}

function badger(look: BadgerLook, { step, sits }: { step?: number; sits?: true } = {}): Doll {
  // The back, from the tail to the shoulders. A curtain falls from it straight down to the ground on both sides and behind.
  const back: [Vec, number][] = sits
    ? [
        [[0, 16, -20], 15],
        [[0, 21, -9], 15.5],
        [[0, 29, 2], 14.5],
        [[0, 35, 11], 13],
      ]
    : [
        [[0, 24, -25], 14.5],
        [[0, 27.5, -9], 16],
        [[0, 28, 9], 15.5],
        [[0, 27, 23], 14],
      ];
  const over: Solid[] = back.map(([at, r]) => cone(at, [at[0], -8, at[2] * 1.04], r, r * 1.1));
  const along = back
    .slice(1)
    .map(([at, r], i) => cone((back[i] as [Vec, number])[0], at, (back[i] as [Vec, number])[1], r));
  const hangs = melt(8, over[0] as Solid, ...over.slice(1), ...along);
  // Along the hem, round the ends of the body too, so that all scallops are of one breadth.
  const [last, first] = sits ? [-20, 11] : [-25, 23];
  const along2 = (x: number, z: number): number => {
    const at = Math.min(Math.max(z, last), first);
    return at + 15 * Math.atan2(z - at, Math.abs(x));
  };
  const lobe = (x: number, z: number): number => Math.abs(Math.sin((Math.PI * along2(x, z)) / 7.4));
  // Whoever sits has the hem on the ground behind, and only the forepaws look out.
  const hangsTo = (z: number): number => (sits ? 2 + 4.6 * Math.min(Math.max((z - 6) / 12, 0), 1) : 6.4);
  const hem = (x: number, z: number): number => hangsTo(z) - 2 * lobe(x, z);
  // From the back of the head down to behind the foreleg.
  const [low, high] = sits ? [3, 13] : [9, 27];
  const opens = (y: number): number => {
    const v = Math.min(Math.max((y - 4) / (sits ? 36 : 28), 0), 1);
    return low + (high - low) * v ** 1.5 - 0.7 * Math.abs(Math.sin(y * 0.6));
  };
  const ferns: [number, number][] = sits
    ? [
        [-26, 9],
        [-15, 20],
        [-9, 9],
        [-2, 23],
      ]
    : [
        [-29, 17],
        [-17, 26],
        [-7, 15],
        [5, 25],
      ];
  const fern = (x: number, y: number, z: number): boolean =>
    Math.abs(x) > 5 &&
    ferns.some(([fz, fy]) => {
      const v = (y - fy + 6) / 12;
      if (v < 0 || v > 1) return false;
      // A bent stem with leaves on both sides that are longest below the middle, and a bare end.
      const u = z - fz - 2.4 * v * v;
      if (Math.abs(u) < 0.3) return true;
      const leaf = Math.max(v - 0.16, 0) / 0.84;
      const reach = 3.6 * Math.min(leaf * 5, 1) * (1 - leaf) ** 0.75;
      const row = ((((y - fy - Math.abs(u) * 0.55) / 1.55) % 1) + 1) % 1;
      return leaf > 0 && Math.abs(u) < reach && row < 0.36;
    });
  const neck: Vec = sits ? [0, 45, 15] : [0, 34, 29];
  const head: Frame = { at: neck, turn: bowed(sits ? 6 : 12) };
  const skull = melt(3, egg([0, 3, 8], [9.6, 8.8, 11]), cone([0, 1.2, 14], [0, -1.6, 27], 6.6, 3.6));
  const hood = melt(3, (x, y, z) => skull(x, y, z) - 1.4, cone([0, 2, 4], [0, -13, -2], 10.4, 13));
  const edge = (y: number) => 9.5 - (y > 2 ? 0.1 : -0.5) * (y - 2) - 1 * Math.abs(Math.sin(y * 0.5));
  const cap = on(
    head,
    shared(
      hood,
      (_x, y, z) => z - edge(y),
      (_x, y) => -9 - y,
    ),
  );
  const parts: DollPart[] = [
    {
      id: 'curtain',
      colour: look.lace,
      folds: sits ? 99 : 9,
      solid: (x, y, z) => melted(Math.max(hangs(x, y, z), hem(x, z) - y, z - opens(y)), cap(x, y, z), 4),
      frame: WHOLE,
      drawn: (x, y, z) => {
        const [, up, ahead] = seenFrom(head, [x, y, z]);
        if (Math.abs(ahead - edge(up) + 1.7) < 0.3 && cap(x, y, z) < 0.5) return look.edge;
        if (cap(x, y, z) > 1 && Math.abs(z - opens(y) + 1.9) < 0.3) return look.edge;
        return Math.abs(y - hem(x, z) - 1.7) < 0.3 ? look.edge : fern(x, y, z) ? look.fern : undefined;
      },
    },
    // Under the hem it is dark, so that the scallops of the farther side do not show between those of the nearer one.
    {
      id: 'under',
      colour: '#8f897c',
      folds: 99,
      solid: (x, y, z) =>
        Math.max(hangs(x, y, z) + 1.6, hangsTo(z) - (sits ? -1.6 : 1.9) - y, y - 14, z - opens(y) + 1.5),
    },
    {
      id: 'chest',
      colour: look.fur,
      folds: 99,
      solid: sits
        ? melt(5, cone([0, 14, 2], [0, 33, 9], 12.5, 11), cone([0, 30, 10], neck, 11, 8))
        : melt(5, cone([0, 20, 4], [0, 23, 24], 12, 11.5), cone([0, 26, 24], neck, 10.5, 8)),
    },
    {
      id: 'head',
      head: true,
      colour: look.face,
      frame: head,
      solid: on(head, skull),
      drawn: (x, y, z) => {
        const across = Math.abs(x);
        const eye = Math.hypot((z - 17) / 1.7, (y - 3.6) / 1.35);
        if (across > 2.6 && eye < 1.25)
          return eye > 0.98 ? look.face : Math.hypot(z - 17.1, y - 3.6) < 0.75 ? '#120c08' : '#8a5426';
        // From beside the nose over the eye to the ear: a narrow end in front, and broader behind.
        const [middle, half] = [3.6 - (z - 17) * 0.22, 3.1 - (z - 17) * 0.16];
        if (across > 1.6 && Math.abs(y - middle) < half && z < 26) return look.stripe;
        return z > 13 && Math.abs(y + 3.4 - (z - 20) * -0.05) < 0.3 ? '#4a3a30' : undefined;
      },
    },
    {
      id: 'ears',
      head: true,
      colour: look.fur,
      solid: on(head, joined(egg([7.4, 8, 9], [2, 3, 2.6]), egg([-7.4, 8, 9], [2, 3, 2.6]))),
    },
    { id: 'nose', head: true, colour: '#231d1b', solid: on(head, egg([0, -0.6, 30], [2.7, 2.2, 2.2])) },
    {
      id: 'tail',
      colour: look.tail,
      solid: sits ? cone([0, 9, -33], [0, 6, -46], 4.4, 3) : cone([0, 23, -35], [0, 17, -49], 4.6, 3),
    },
  ];
  const lifts = (offset: number) =>
    step === undefined ? { ahead: 0, up: 0 } : treads(step / 4 + offset, 13, 3.4);
  const paws: [Vec, 'right' | 'left', string][] = [];
  pairOf((i, side, name) => {
    const [fore, hind] = [lifts(i ? 0.75 : 0.25), lifts(i ? 0 : 0.5)];
    paws.push([[side * 7, 2.4 + fore.up, (sits ? 18 : 24) + fore.ahead], name, 'fore']);
    if (!sits) paws.push([[side * 8, 2.4 + hind.up, -23 + hind.ahead], name, 'hind']);
    return 0;
  });
  for (const [at, leg, which] of paws) {
    parts.push({
      id: `${leg}-${which}`,
      leg,
      colour: look.feet,
      solid: melt(
        1.5,
        egg(at, [4.3, 2.8, 5.6]),
        which === 'fore'
          ? cone(plus(at, [0, 1, -1.5]), [Math.sign(at[0]) * 7, sits ? 24 : 20, sits ? 11 : 21], 3.8, 5.6)
          : cone(plus(at, [0, 1, -1.5]), [at[0] * 0.7, 9, at[2] * 0.9 - 2], 3.4, 3.4),
      ),
    });
    parts.push({
      id: `${leg}-${which}-claws`,
      leg,
      colour: look.claws,
      solid: joined(
        ...[-2.7, -0.9, 0.9, 2.7].map((x) =>
          cone(plus(at, [x, -0.6, 4.4]), plus(at, [x * 1.05, -1.7, 6.9]), 0.7, 0.3),
        ),
      ),
    });
  }
  return beastly(parts);
}
const LOOK = {
  lace: '#f7f3e8',
  fern: '#b9a482',
  edge: '#cdbfa6',
  face: '#fbf8f0',
  stripe: '#2f2b2b',
  fur: '#77706c',
  feet: '#4a4442',
  claws: '#e9dfc8',
  tail: '#96938d',
};
const reach = { left: 66, right: 66, up: 62, down: 12 };
const positions = {
  rest: () => badger(LOOK),
  'walk-1': () => badger(LOOK, { step: 0 }),
  'walk-2': () => badger(LOOK, { step: 1 }),
  'walk-3': () => badger(LOOK, { step: 2 }),
  'walk-4': () => badger(LOOK, { step: 3 }),
  sits: () => badger(LOOK, { sits: true }),
};

/** As she stands, for whoever draws her into something else. */
export const princessStands = { doll: () => badger(LOOK), reach };

export const princessDoll = () =>
  beastFigure({
    tall: 92,
    high: 46,
    density: 4,
    positions,
    reach,
    faces: 'left',
    sides: ['other'],
    walk: { steps: 4, ms: 700, stride: 13 / 0.62 },
    moves: { sits: { ms: 1000, loop: true, shows: ['sits'] } },
  });
