import type { Doll, DollPart, Pair } from '../../engine/core/doll';
import { beastly } from '../../engine/core/doll-beast';
import type { Feeling } from '../../engine/core/person';
import {
  between,
  both,
  bowed,
  cone,
  cross,
  dot,
  egg,
  type Frame,
  from,
  joined,
  long,
  melt,
  melted,
  minus,
  on,
  plus,
  type Solid,
  shared,
  swung,
  times,
  unit,
  type Vec,
} from '../../engine/core/solid';
import { type BeastFigure, beastFigure } from '../../engine/view/doll';

/**
 * The dragon, out of the book: “as big as four cart-horses”, deep-blue scales “shading off to a tender sort o’ green below”,
 * pointed ears, spikes, a long tail with a spike at its end. No wings, no horns, and he never stands on two legs. His body is
 * told as one line from the end of the tail to the head, with how thick he is at each place. A centimetre here is five of his.
 */
const LOOK = {
  skin: '#2f6690',
  belly: '#a9cfa6',
  crest: '#e0ad4f',
  ear: '#dd9a94',
  eye: '#fbf7ea',
  iris: '#d9921e',
  lid: '#27567c',
  claw: '#f3e7cb',
  mouth: '#7b2a2a',
  tongue: '#d9777a',
  scarf: '#c8372f',
  fold: '#8f211d',
  ink: '#24303c',
};
const reach = { left: 205, right: 205, up: 236, down: 14 };
const deep = 230;

type Ring = readonly [y: number, z: number, r: number, x?: number];
/** From the end of the tail to the head: the middle of the body, and how thick it is there. */
interface Pose {
  tail: Ring[];
  trunk: Ring[];
  neck: Ring[];
  /** `ears`: where the tips of the farther and the nearer one are, if they do not lie back over the neck. */
  head: {
    at: Vec;
    down: number;
    ears?: Pair<Vec> /** So far from the middle of it there are no plates. */;
    bare?: number;
  };
  fore: Pair<Limb>;
  hind: Pair<Limb>;
  now?: Feeling;
}
interface Limb {
  top: Vec;
  joint: Vec;
  foot: Vec;
  /** Which way the foot points down from level, in degrees. */
  hangs?: number;
}
const pair = (of: (side: -1 | 1) => Limb): Pair<Limb> => [of(-1), of(1)];

const HEAD_AT: Vec = [0, 101, 58];
const LIES: Pose = {
  tail: [
    [52, -103, 3.6],
    [53, -117, 5],
    [48, -129, 6],
    [35, -133, 7.6],
    [20, -122, 9.6],
    [12, -101, 12],
    [16, -80, 16],
  ],
  trunk: [
    [23, -60, 22],
    [26, -20, 26],
    [28, 24, 26],
  ],
  neck: [
    [43, 38, 22],
    [66, 45, 17],
    [85, 48, 13.6],
    [98, 52, 12.4],
  ],
  head: { at: HEAD_AT, down: 7 },
  // The shoulder is high, the elbow behind it on the ground, and the forearm lies before him.
  fore: pair((s) => ({ top: [s * 13, 31, 35], joint: [s * 19, 9.5, 17], foot: [s * 15, 5.4, 66] })),
  hind: pair((s) => ({
    top: [s * 13, 26, -66],
    joint: [s * 21, 12, -42],
    foot: [s * 23, 5.4, -30],
  })),
};
const UP = 37;
const higher = (rings: Ring[], by: number): Ring[] => rings.map(([y, z, r]) => [y + by, z, r]);
const STANDS: Pose = {
  tail: [
    [7, -176, 3.6],
    [8, -160, 4.6],
    [13, -142, 6.4],
    [23, -124, 8.6],
    [36, -106, 11.4],
    [49, -86, 15],
  ],
  trunk: higher(LIES.trunk, UP),
  neck: higher(LIES.neck, UP),
  head: { at: plus(HEAD_AT, [0, UP, 0]), down: 7 },
  fore: pair((s) => ({ top: [s * 13, 58, 26], joint: [s * 15, 30, 18], foot: [s * 15, 5.4, 26 + s * 4] })),
  hind: pair((s) => ({
    top: [s * 12, 60, -62],
    joint: [s * 16, 34, -44],
    foot: [s * 16, 5.4, -50 + s * 7],
  })),
};
/** He bows as one bows at court: the chest goes down, and the chin lies on it, and on the flannel. */
const BOWS: Pose = {
  ...STANDS,
  trunk: [
    [60, -60, 22],
    [56, -20, 26],
    [48, 24, 26],
  ],
  // The neck comes a little towards us, so that the head is before the flannel and not beside it. The nearer ear hangs over
  // what would still be seen of it.
  neck: [
    [61, 41, 22],
    [78, 50, 18, 6],
    [86, 58, 15, 13],
    [81, 66, 13, 19],
  ],
  head: {
    at: [20, 76, 70],
    down: 110,
    bare: 27,
    ears: [
      [-17, 23, -37],
      [22, -24, 24],
    ],
  },
  fore: pair((s) => ({ top: [s * 13, 40, 32], joint: [s * 19, 10, 24], foot: [s * 17, 5.4, 65 + s * 9] })),
};
/** The front of the body goes up round the hips. */
const HIPS: Vec = [0, 46, -58];
const RISE: Frame = { at: HIPS, turn: bowed(-44) };
const round = (point: Vec): Vec => from(RISE, minus(point, HIPS));
const risen = (rings: Ring[]): Ring[] =>
  rings.map(([y, z, r]) => {
    const [, up, ahead] = round([0, y, z]);
    return [up, ahead, r];
  });
const REARS: Pose = (() => {
  const trunk = risen(higher(LIES.trunk, 20));
  const [cy, cz] = trunk[2] as Ring;
  return {
    tail: [
      [6, -178, 3.6],
      [6, -163, 4.6],
      [7, -146, 6.4],
      [10, -128, 8.6],
      [17, -109, 11.4],
      [28, -90, 15],
    ],
    trunk,
    neck: [
      [cy + 20, cz + 5, 21],
      [cy + 42, cz + 6, 16.5],
      [cy + 59, cz + 9, 13.4],
      [cy + 72, cz + 13, 12.2],
    ],
    head: { at: [0, cy + 75, cz + 18], down: 4 },
    now: { mouth: 'a' },
    fore: pair((s) => ({
      top: [s * 16, cy + 2, cz + 10],
      joint: [s * 17, cy - 14, cz + 30],
      foot: [s * 14, cy - 27 + s * 3, cz + 40 + s * 3],
      hangs: 62,
    })),
    hind: pair((s) => ({
      top: [s * 13, 44, -58],
      joint: [s * 19, 27, -34],
      foot: [s * 18, 5.4, -42 + s * 8],
    })),
  };
})();
const SLEEPS: Pose = {
  ...LIES,
  neck: [
    [30, 42, 21],
    [24, 60, 17],
    [18, 76, 13.6],
    [16, 88, 12.2],
  ],
  head: { at: [0, 15.5, 97], down: -3 },
  now: { eyes: 'shut' },
  fore: pair((s) => ({ top: [s * 13, 28, 32], joint: [s * 22, 9.5, 24], foot: [s * 28, 5.4, 66] })),
};

const FINE = 5;
function dragon(lies: Pose, { scarf = true, turned = 70 } = {}, feels: Feeling = {}): Doll {
  const now: Feeling = { ...lies.now, ...feels };
  // The farther foot is always the one that is ahead, so that both are seen.
  const ahead = ([right, left]: Pair<Limb>): Pair<Limb> =>
    turned > 0
      ? [right, left]
      : [
          { ...right, foot: [right.foot[0], left.foot[1], left.foot[2]] },
          { ...left, foot: [left.foot[0], right.foot[1], right.foot[2]] },
        ];
  const pose: Pose = { ...lies, fore: ahead(lies.fore), hind: ahead(lies.hind) };
  const given = [...pose.tail, ...pose.trunk, ...pose.neck];
  // One smooth line through all of them.
  const rings = given
    .slice(1)
    .flatMap((to, i): Ring[] => {
      const [a, b, c, d] = [
        given[Math.max(i - 1, 0)],
        given[i],
        to,
        given[Math.min(i + 2, given.length - 1)],
      ] as [Ring, Ring, Ring, Ring];
      return Array.from({ length: FINE }, (_, n) => {
        const t = n / FINE;
        const by = (k: 0 | 1 | 2): number =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * t +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t ** 2 +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
        return [by(0), by(1), by(2)];
      });
    })
    .concat([given[given.length - 1] as Ring]);
  const at = ([y, z, , x = 0]: Ring): Vec => [x, y, z];
  const axis = rings.map(at);
  /** To the belly, at every ring: across the way of the body. */
  const downs = axis
    .map((_, i) => {
      const way = unit(minus(axis[Math.min(i + 1, axis.length - 1)] as Vec, axis[Math.max(i - 1, 0)] as Vec));
      return unit(cross(way, [1, 0, 0]));
    })
    .map((d) => times(d, -1));
  const place = (point: Vec): { i: number; t: number; far: Vec; r: number; down: Vec } => {
    let best = { i: 0, t: 0, far: [0, 0, 0] as Vec, r: 1, down: [0, -1, 0] as Vec };
    let least = 1e9;
    for (let i = 0; i < axis.length - 1; i++) {
      const [a, b] = [axis[i] as Vec, axis[i + 1] as Vec];
      const way = minus(b, a);
      const t = Math.min(Math.max(dot(minus(point, a), way) / dot(way, way), 0), 1);
      const far = minus(point, plus(a, way, t));
      const r = (rings[i] as Ring)[2] * (1 - t) + (rings[i + 1] as Ring)[2] * t;
      const d = long(far) - r;
      if (d < least) {
        least = d;
        best = { i, t, far, r, down: unit(plus(times(downs[i] as Vec, 1 - t), downs[i + 1] as Vec, t)) };
      }
    }
    return best;
  };
  /** Which way the belly is, as told by all that is near, so that the edge of the pale side has no steps. */
  const belly = (point: Vec): Vec => {
    let sum: Vec = [0, 0, 0];
    axis.forEach((one, i) => {
      sum = plus(sum, downs[i] as Vec, Math.exp(-((long(minus(point, one)) / 13) ** 2)));
    });
    return unit(sum);
  };
  const narrow = 0.84;
  const links = rings
    .slice(1)
    .map((ring, i): Solid => cone(at(rings[i] as Ring), at(ring), (rings[i] as Ring)[2], ring[2]));
  const chain: Solid = (x, y, z) => {
    let far = 1e9;
    for (const link of links) far = Math.min(far, link(x / narrow, y, z));
    return far * 0.9;
  };
  // The belly is round between the forelegs and the thighs.
  const [, middle, chest] = pose.trunk.map(([y, z, r]) => egg([0, y, z], [r * 0.86, r, r * 1.25])) as [
    Solid,
    Solid,
    Solid,
  ];
  const swell = melt(10, middle, chest);
  const smooth: Solid = (x, y, z) => melted(chain(x, y, z), swell(x, y, z), 8);
  const parts: DollPart[] = [
    {
      id: 'body',
      one: 'skin',
      colour: LOOK.skin,
      solid: smooth,
      folds: 1.5,
      frame: {
        at: [0, 0, 0],
        turn: [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
      },
      drawn: (x, y, z) => {
        const { i, t, far, r } = place([x, y, z]);
        // Under the chest it comes up high, and towards the hind leg it goes down in one bow.
        const along = (i + t - pose.tail.length * FINE) / (pose.trunk.length * FINE);
        const edge = 0.42 + 0.3 * Math.sin(Math.PI * Math.min(Math.max(1 - along, 0), 1)) ** 2;
        return dot(far, belly([x, y, z])) / r > edge ? LOOK.belly : undefined;
      },
    },
  ];
  // ——— the end of the tail
  const [end, next] = [axis[0] as Vec, axis[1] as Vec];
  const tipWay = unit(minus(end, next));
  parts.push({
    id: 'tip',
    colour: LOOK.crest,
    solid: melt(
      1.5,
      egg(plus(end, tipWay, 1), [4, 4, 4]),
      cone(plus(end, tipWay, 2), plus(end, tipWay, 19), 4.4, 0.5),
    ),
  });
  // ——— the crest: from the tail to the back of the head
  const spikes: Solid[] = [];
  /** They stand as far from each other as the skin is long, and not the bones: inside a bend there is room for fewer. */
  let last: Vec | undefined;
  for (let i = 0; i < axis.length - 1; i++) {
    const [a, b] = [axis[i] as Vec, axis[i + 1] as Vec];
    for (let n = 0; n < 8; n++) {
      const t = n / 8;
      if (i + t < 2) continue;
      const up = times(unit(plus(times(downs[i] as Vec, 1 - t), downs[i + 1] as Vec, t)), -1);
      const r = (rings[i] as Ring)[2] * (1 - t) + (rings[i + 1] as Ring)[2] * t;
      const size = Math.min(2.6 + r * 0.42, 10);
      let foot = plus(between(a, b, t), up, r * 0.8);
      while (smooth(...foot) < -1) foot = plus(foot, up, 0.5);
      if (last && long(minus(foot, last)) < size * 1.2) continue;
      // Between the ears they look like horns.
      if (long(minus(foot, pose.head.at)) < (pose.head.bare ?? 0)) continue;
      const back = unit(minus(a, b));
      // Where the neck rises out of the back there is no room for one.
      if (smooth(...plus(plus(foot, up, size), back, size * 0.42)) < size * 0.6) continue;
      last = foot;
      const flat: Frame = { at: foot, turn: [unit(cross(up, back)), up, back] };
      spikes.push(
        on(flat, (x, y, z) => 0.6 * cone([0, -1, 0], [0, size, size * 0.42], size * 0.5, 0.3)(x * 2.4, y, z)),
      );
    }
  }
  parts.push({ id: 'crest', colour: LOOK.crest, solid: joined(...spikes), folds: 2 });
  // ——— the legs
  // They are part of the body, and only their lower edges are drawn: a leg with a line all round it is a ball on his side.
  const paw = (leg: 'right' | 'left', id: string, { foot, hangs = 0 }: Limb) => {
    // The toes point outwards a little, and the outer ones are shorter, so that each of them is seen.
    const out = leg === 'left' ? 1 : -1;
    const frame: Frame = { at: foot, turn: both(swung(out * 20), bowed(hangs)) };
    const toes = [-1, 0, 1].map((n) => ({ x: n * 5.2, z: 10.5 - Math.abs(n) * 1.5 - (n === out ? 1.6 : 0) }));
    parts.push({
      id: `${leg}-${id}-paw`,
      one: 'skin',
      leg,
      colour: LOOK.skin,
      folds: 1.4,
      solid: on(
        frame,
        joined(
          melt(3, egg([0, 0.8, 0], [8.4, 5.8, 8.6]), egg([0, 1.5, 4], [7.6, 5, 6])),
          ...toes.map(({ x, z }) => cone([x * 0.7, 0, 3], [x, -1.5, z], 3.6, 3.5)),
        ),
      ),
    });
    parts.push({
      id: `${leg}-${id}-claws`,
      leg,
      colour: LOOK.claw,
      solid: on(
        frame,
        joined(...toes.map(({ x, z }) => cone([x, -0.8, z + 2], [x * 1.08, -4, z + 7], 1.8, 0.3))),
      ),
    });
  };
  pose.fore.forEach((limb, i) => {
    const leg = i ? 'left' : 'right';
    const wrist = from({ at: limb.foot, turn: bowed(limb.hangs ?? 0) }, [0, 3, -4]);
    parts.push({
      id: `${leg}-fore`,
      one: 'skin',
      leg,
      colour: LOOK.skin,
      folds: 1.1,
      solid: melt(4, cone(limb.top, limb.joint, 14, 9.5), cone(limb.joint, wrist, 9.4, 6.8)),
    });
    paw(leg, 'fore', limb);
  });
  pose.hind.forEach((limb, i) => {
    const leg = i ? 'left' : 'right';
    const wrist = plus(limb.foot, [0, 4, -4]);
    parts.push({
      id: `${leg}-hind`,
      one: 'skin',
      leg,
      colour: LOOK.skin,
      folds: 1.1,
      solid: melt(4, cone(limb.top, limb.joint, 18, 11), cone(limb.joint, wrist, 9.5, 7)),
    });
    paw(leg, 'hind', limb);
  });
  // ——— the head, turned a little more towards us than the body
  const aside = turned > 0 ? -1 : 1;
  const head: Frame = { at: pose.head.at, turn: both(swung(aside * 24), bowed(pose.head.down)) };
  const upper = melt(
    5,
    egg([0, 1, 0], [12, 13, 14]),
    cone([0, -1.5, 10], [0, -3, 33], 9.4, 7),
    egg([0, -1.6, 34], [7.8, 6.2, 6.6]),
  );
  const opens = { a: 20, o: 14, e: 11 }[now.mouth ?? ''] ?? 0;
  const hinge: Frame = { at: from(head, [0, -8, 4]), turn: both(head.turn, bowed(opens)) };
  const jaw = on(hinge, melt(3, egg([0, 0, 2], [10, 6, 11]), cone([0, -1, 8], [0, -1.6, 32], 6.8, 5.2)));
  parts.push({ id: 'jaw', head: true, colour: LOOK.belly, solid: jaw, folds: 5 });
  if (opens)
    parts.push(
      { id: 'mouth', head: true, colour: LOOK.mouth, solid: on(head, melt(2, egg([0, -9, 10], [7, 5, 12]))) },
      {
        id: 'tongue',
        head: true,
        colour: LOOK.tongue,
        solid: on(hinge, cone([0, 3.4, 8], [0, 3.8, 25], 3.6, 3)),
      },
    );
  parts.push({
    id: 'head',
    one: 'skin',
    head: true,
    colour: LOOK.skin,
    solid: on(
      head,
      shared(upper, (_x, y, z) => -7.4 - y - Math.max(z - 30, 0) * 0.12),
    ),
    folds: 6,
    frame: head,
    drawn: (x, y, z) => {
      const across = Math.abs(x);
      if (across > 2 && Math.hypot((z - 36.5) / 2.5, (y - 1) / 1.9) < 1) return LOOK.ink;
      // The pale lip, up to the corner of a mouth that smiles.
      return y < -4.4 - Math.max(8 - z, 0) * 0.5 && z > -2 ? LOOK.belly : undefined;
    },
  });
  const eyes = [-1, 1].map((s) => egg([s * 8, 4.6, 12.8], [4.4, 4.6, 6.4]));
  parts.push({
    id: 'eyes',
    head: true,
    colour: LOOK.eye,
    frame: head,
    solid: on(head, joined(...eyes)),
    drawn: (x, y, z) => {
      // With one eye shut it is the nearer one: whoever sees him open it sees that there are two of him now.
      if (now.eyes === 'shut' || (now.eyes === 'wink' && x * aside > 0))
        return Math.abs(y - 2.2 - 0.036 * (z - 12.6) ** 2) < 0.45 ? LOOK.ink : LOOK.lid;
      const [ez, ey] = [z - 15.2, y - 4.3];
      // Higher at the nose than outside: the other way round he frowns.
      const lid =
        7.4 - 0.055 * (z - 14) ** 2 + 0.13 * (z - 14) + ({ half: -2.2, wide: 1.2 }[now.eyes ?? ''] ?? 0);
      if (y > lid) return Math.abs(y - lid) < 0.5 ? LOOK.ink : LOOK.lid;
      if (y < 1.8) return Math.abs(y - 1.8) < 0.4 ? LOOK.ink : LOOK.lid;
      return Math.hypot(ez, ey) < 1.25 ? LOOK.ink : Math.hypot(ez, ey) < 3.1 ? LOOK.iris : undefined;
    },
  });
  parts.push({
    id: 'tooth',
    head: true,
    colour: '#fffdf4',
    solid: on(
      head,
      joined(
        cone([-6.6, -7, 29], [-6.9, -10.6, 29.6], 1.3, 0.3),
        cone([6.6, -7, 29], [6.9, -10.6, 29.6], 1.3, 0.3),
      ),
    ),
  });
  // Each ear is a leaf that is hollow to its own side and a little to the front. The farther one is turned to us, so that its pink is seen too.
  const ears = [-1, 1].map((s): { solid: Solid; frame: Frame } => {
    const root: Vec = [s * 8, 9, -4];
    const tip: Vec = pose.head.ears?.[s === aside ? 1 : 0] ?? [s * 17, 23, -37];
    const way = unit(minus(tip, root));
    const outside = unit(
      cross(way, s === aside * -1 ? unit([-s * 0.75, 0.1, 0.6]) : unit([s * 0.85, 0.05, 0.5])),
    );
    const face = unit(cross(outside, way));
    const frame: Frame = { at: root, turn: [outside, way, face] };
    const length = long(minus(tip, root));
    return {
      frame,
      solid: on(frame, (x, y, z) => {
        const t = y / length;
        const wide =
          t < 0 ? 4 : 4 + 6.2 * Math.sin(Math.PI * Math.min(t, 1) ** 0.75) * (1 - 0.35 * t) - 4 * t;
        const flat = Math.abs(z + (x * x) / 26) - 1.5;
        return Math.max(flat, (Math.abs(x) - wide) * 0.7, -2 - y, (y - length) * 0.8);
      }),
    };
  });
  ears.forEach(({ solid, frame }, i) => {
    const length = 40;
    parts.push({
      id: `ear-${i}`,
      head: true,
      colour: LOOK.skin,
      folds: 2,
      solid: on(head, solid),
      frame: { at: from(head, frame.at), turn: both(head.turn, frame.turn) },
      drawn: (x, y, z) => {
        const t = y / length;
        const wide =
          4 + 6.2 * Math.sin(Math.PI * Math.min(Math.max(t, 0), 1) ** 0.75) * (1 - 0.35 * t) - 4 * t;
        return z + (x * x) / 26 > 0.6 && Math.abs(x) < wide - 2 && y > 3 && y < length - 5
          ? LOOK.ear
          : undefined;
      },
    });
  });
  // ——— the scarf: round the lower neck, with a knot behind
  if (scarf) {
    const first = (pose.tail.length + pose.trunk.length) * FINE;
    const [low, high] = [axis[first] as Vec, axis[first + FINE] as Vec];
    const way = unit(minus(high, low));
    const length = long(minus(high, low));
    const along = (x: number, y: number, z: number): number => dot(minus([x, y, z], low), way);
    parts.push({
      id: 'scarf',
      colour: LOOK.scarf,
      folds: 99,
      frame: {
        at: [0, 0, 0],
        turn: [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
      },
      solid: (x, y, z) => {
        const t = along(x, y, z);
        const [ra, rb] = [(rings[first] as Ring)[2], (rings[first + FINE] as Ring)[2]];
        const r = ra + (rb - ra) * Math.min(Math.max(t / length, 0), 1.3);
        const p = minus([x, y, z], plus(low, way, t));
        return (
          Math.max(
            Math.hypot(p[0] / narrow, p[1], p[2]) - r - 2.4,
            -t - 0 + 1 - length * 0.12,
            t - length * 0.98,
          ) * 0.8
        );
      },
      drawn: (x, y, z) =>
        Math.abs((((along(x, y, z) / length) * 4 + 0.4) % 1) - 0.5) < 0.05 ? LOOK.fold : undefined,
    });
    const up = times(downs[first + FINE] as Vec, -1);
    const knot = plus(plus(low, way, length * 0.72), up, 18);
    const [one, two] = [plus(plus(knot, up, 9), way, -13), plus(plus(knot, up, 15), way, -4)];
    const ribbon = (to: Vec): Solid => {
      const y = unit(minus(to, knot));
      const f: Frame = { at: knot, turn: [[1, 0, 0], y, unit(cross([1, 0, 0], y))] };
      const l = long(minus(to, knot));
      return on(
        f,
        (x, py, z) => Math.max(Math.abs(x) - 1.6, Math.abs(z) - 2.4 - py * 0.24, -py, py - l) * 0.8,
      );
    };
    parts.push(
      { id: 'scarf-ends', colour: LOOK.scarf, solid: joined(ribbon(one), ribbon(two)) },
      { id: 'knot', colour: LOOK.scarf, solid: egg(knot, [5, 5, 5]) },
    );
  }
  return {
    ...beastly(parts),
    bones: { body: { at: [0, 0, 0], turn: head.turn }, head } as unknown as Doll['bones'],
  };
}
const of =
  (pose: Pose, scarf = true) =>
  (turned: number, now: Feeling): Doll =>
    dragon(pose, { scarf, turned }, now);

const held = { ms: 1000, loop: true, shows: ['red-rest'] };
/** He is always seen looking to the left, and further from the side than anybody else: he is so long. */
const same = {
  faces: 'left',
  sides: [],
  turned: 70,
  // He fills a whole page, where a unit is about one pixel.
  density: 1,
  tall: 640,
  high: 130,
  reach,
  deep,
  speaks: ['a', 'e'],
  feels: {
    glad: { eyes: 'half', head: -4 },
    // He keeps one eye shut until supper.
    hungry: { eyes: 'wink' },
    afraid: { eyes: 'wide', head: -4 },
    sad: { eyes: 'half', head: 6 },
  },
} satisfies Partial<BeastFigure>;
/** As he lies in the grass, for whoever draws him into a place. */
export const dragonLies = {
  doll: () => of(LIES, false)(same.turned * -1, {}),
  reach,
  deep,
  turned: -same.turned,
};
export const dragonDoll = () =>
  beastFigure({
    ...same,
    positions: {
      rest: of(LIES, false),
      // With the flannel round his neck. Nobody ever sees him stand without it.
      'red-rest': of(LIES),
      'red-stands': of(STANDS),
      'red-rears': of(REARS),
      'red-sleeps': of(SLEEPS),
    },
    moves: {
      'red-rest': held,
      'red-stands': { ...held, shows: ['red-stands'] },
      'red-rears': { ...held, shows: ['red-rears'] },
      'red-sleeps': { ...held, shows: ['red-sleeps'] },
    },
  });

/**
 * The bow, which is a figure of its own. In every other position his head is the same painting, turned round the joint of the
 * neck. Here it is seen from above, and lies before the neck, so it is painted together with the rest of him.
 */
export const bowingDoll = () => {
  const { speaks: _, feels: __, ...whole } = same;
  return beastFigure({ ...whole, positions: { rest: of(BOWS) } });
};
