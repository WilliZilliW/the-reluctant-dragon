import { BEASTS, beast } from '../../engine/core/animals';
import type { Body, Bone } from '../../engine/core/body';
import { type Move, type Pose, poseAt, together } from '../../engine/core/puppet';
import type { DrawBone } from '../../engine/view/plain';
import { type Ctx, INK, inside, line, shape } from './pen';

/**
 * The dragon, out of the book: “as big as four cart-horses”, deep-blue scales “shading off to a tender sort o’ green below”,
 * pointed ears, spikes, a long tail with a spike at its end. No wings, no horns, and he never stands on two legs.
 */
const SIZE = { tall: 390, neck: 0.92, head: 0.68, tail: 0.86 };
/** One of the three pieces of the tail. */
const TAIL = SIZE.tall * SIZE.tail * 0.5;

/** The red flannel round his neck. */
const FLANNEL = 'flannel';

/** Every drawing needs more room than the plain ones of the engine. */
const ROOM = 90;
const roomFor = (id: string) => (id === 'ears' ? ROOM + 70 : ROOM);
const roomy = (bone: Bone, dx: number): Bone => ({
  ...bone,
  at: bone.parent ? bone.at : [bone.at[0] + dx, bone.at[1]],
  box: {
    w: bone.box.w + 2 * roomFor(bone.id),
    h: bone.box.h + 2 * roomFor(bone.id),
    joint: [bone.box.joint[0] + roomFor(bone.id), bone.box.joint[1] + roomFor(bone.id)],
  },
  ...(bone.id === 'neck' && { front: 8.2 }),
  ...(bone.id === 'flannel' && { front: 8.4 }),
});

const built = beast({
  ...BEASTS.dragon,
  ...SIZE,
  long: 1.24,
  deep: 0.54,
  legs: 0.45,
  leans: 22,
  skull: 0.5,
  ears: 0.4,
  horns: 0,
  wings: 0,
  limb: 0.18,
  raised: 40,
  curl: 26,
});

/** Room for a tail that lies on the ground and rolls up at its end, measured from the middle of the body. */
const roundTail = { w: 480, h: 360, joint: [480, 170] as [number, number] };

/** The tail is longer than the two pieces of the engine: a third one with the spike hangs on them. */
const end = built.bones.find(({ id }) => id === 'tail-end') as Bone;
const bones: Bone[] = built.bones.flatMap((bone) => {
  if (bone.id === 'tail-end') return [];
  // Two pairs of the same red flannel petticoat, sewn together, go round his neck where he feels nothing.
  if (bone.id === 'neck')
    return [bone, { ...bone, id: FLANNEL, parent: 'neck', at: [0, 0], turn: 0, shows: ['', 'on'] }];
  if (bone.id !== 'tail') return [bone];
  return [
    { ...end, id: 'tail-tip', parent: 'tail-end', at: [0, TAIL], turn: 24 },
    end,
    bone,
    { ...bone, id: 'tail-curled', at: [0, 0], turn: 0, box: roundTail, shows: ['', 'curled'] },
  ];
});

const TAILS = ['tail', 'tail-end', 'tail-tip', 'tail-curled'];

/** Lying is what he does. The far paw lies a little further out, so that one sees both. */
const lies: Pose = together(built.moves.lies?.frames.at(-1)?.[1], {
  neck: { turn: -2 },
  head: { turn: 10 },
  // The one that hangs is put away, and the one that is rolled up comes out.
  tail: { shows: '' },
  'tail-end': { shows: '' },
  'tail-tip': { shows: '' },
  'tail-curled': { shows: 'curled' },
  'near-fore-shin': { turn: -6 },
  'near-fore-foot': { turn: 14 },
});

const from = (ms: number, frames: [number, Pose][], more: Partial<Move> = {}): Move => ({
  ms,
  flows: true,
  ...more,
  frames: frames.map(([at, pose]) => [at, together(lies, pose)]),
});

const plain: Body = {
  ...built,
  // More than he is high: the engine looks for the whole head, and for the tail, within this.
  tall: 760,
  bones: bones.map((bone) =>
    roomy(bone.id === 'eyes' ? { ...bone, shows: [...bone.shows, 'wink'] } : bone, -60),
  ),
  moves: {
    ...built.moves,
    stands: built.moves.rest as Move,
    rest: from(
      5200,
      [
        [0, {}],
        [0.3, { neck: { turn: 1.2 }, 'tail-curled': { turn: 3 } }],
        [0.55, { neck: { turn: 1.6 }, head: { turn: 1 }, 'tail-curled': { turn: -2 }, ears: { turn: 5 } }],
        [0.8, { neck: { turn: 0.8 }, 'tail-curled': { turn: 2 } }],
        [1, {}],
      ],
      { loop: true },
    ),
    sleeps: {
      ...(built.moves.sleeps as Move),
      frames: (built.moves.sleeps as Move).frames.map(([at, pose]) => [
        at,
        { ...pose, ...Object.fromEntries(TAILS.map((id) => [id, lies[id] ?? {}])) },
      ]),
    },
    nods: from(1100, [
      [0, {}],
      [0.25, { neck: { turn: 5 }, head: { turn: 12 } }],
      [0.5, { neck: { turn: -2 }, head: { turn: -5 } }],
      [0.72, { neck: { turn: 3 }, head: { turn: 9 } }],
      [1, {}],
    ]),
    starts: from(900, [
      [0, {}],
      [0.2, { neck: { turn: -12 }, head: { turn: -8 }, ears: { turn: 20 }, eyes: { shows: 'wide' } }],
      [0.6, { neck: { turn: -9 }, head: { turn: -5 }, ears: { turn: 14 }, eyes: { shows: 'wide' } }],
      [1, {}],
    ]),
    shakes: from(1200, [
      [0, {}],
      [0.15, { neck: { turn: -6 }, head: { turn: -14 }, jaw: { turn: 14 }, eyes: { shows: 'shut' } }],
      [0.35, { neck: { turn: 2 }, head: { turn: -6 }, jaw: { turn: 8 }, eyes: { shows: 'shut' } }],
      [0.55, { neck: { turn: -6 }, head: { turn: -14 }, jaw: { turn: 14 }, eyes: { shows: 'shut' } }],
      [0.75, { neck: { turn: 1 }, head: { turn: -6 }, jaw: { turn: 8 }, eyes: { shows: 'shut' } }],
      [1, {}],
    ]),
  },
  moods: {
    ...built.moods,
    // He keeps one eye shut until supper.
    hungry: { eyes: { shows: 'wink' } },
    glad: { ears: { turn: 8 }, head: { turn: -4 }, 'tail-curled': { turn: 5 }, eyes: { shows: 'open' } },
  },
  idles: { moves: ['nods'], every: [9000, 20000] },
};

/** One moment of a move, for as long as it is asked for. */
const held = (name: string, at: number, more: Pose = {}): Move => ({
  ms: 900,
  stays: true,
  frames: [[0, together(poseAt(plain.moves[name] as Move, (plain.moves[name] as Move).ms * at), more)]],
});

/** The positions in which he is painted. What he does is put together out of them in `films.ts`. */
const POSITIONS: Record<string, Move> = {
  down: held('nods', 0.25),
  back: held('starts', 0.2),
  laughs: held('shakes', 0.15),
  // Flat on the ground, with his chin on it, and wide awake.
  peeps: held('sleeps', 0, { eyes: { shows: 'open' } }),
  // The same with one eye open, when somebody has said a wrong word.
  'one eye': held('sleeps', 0, { eyes: { shows: 'wink' } }),
};
const red: Pose = { [FLANNEL]: { shows: 'on' } };
/** The same with the flannel round his neck. */
const IN_RED: Record<string, Move> = {
  'red-rest': held('rest', 0, red),
  'red-down': held('nods', 0.25, red),
  'red-back': held('starts', 0.2, red),
  'red-stands': held('stands', 0, red),
  'red-rears': held('rears', 0.36, red),
  'red-sleeps': held('sleeps', 0, red),
};

export const dragonBody: Body = { ...plain, moves: { ...plain.moves, ...POSITIONS, ...IN_RED } };

/** With the flannel in everything he does, as long as he is not painted. */
export const dragonInRed: Body = {
  ...plain,
  moves: Object.fromEntries(
    Object.entries({ ...plain.moves, ...POSITIONS }).map(([name, move]) => [
      name,
      { ...move, frames: move.frames.map(([at, pose]): [number, Pose] => [at, together(pose, red)]) },
    ]),
  ),
};

const BLUE = '#2f6690';
const DEEP = '#234a70';
const GREEN = '#9cc4a2';
const PALE = '#c3dcb8';
const SPIKE = '#d9b36a';
const CLAW = '#e8dcc0';

/** Small triangles along a line, from large to small or the other way. `out` is the side to which they point. */
function spikes(ctx: Ctx, points: [x: number, y: number][], sizes: [number, number], out: 1 | -1): void {
  points.slice(0, -1).forEach(([x, y], i) => {
    const [nx, ny] = points[i + 1] as [number, number];
    const size = sizes[0] + ((sizes[1] - sizes[0]) * i) / Math.max(points.length - 2, 1);
    const [dx, dy] = [nx - x, ny - y];
    const long = Math.hypot(dx, dy);
    const [ux, uy] = [(out * dy) / long, (-out * dx) / long];
    const tip = [x + dx * 0.72 + ux * size, y + dy * 0.72 + uy * size];
    shape(
      ctx,
      `M${x} ${y} Q${x + dx * 0.3 + ux * size * 0.7} ${y + dy * 0.3 + uy * size * 0.7} ${tip[0]} ${tip[1]} Q${x + dx * 0.8} ${y + dy * 0.8} ${nx} ${ny} Z`,
      SPIKE,
      2,
    );
  });
}

/** A few rows of scales, as a pen would hint at them. */
function scales(ctx: Ctx, x: number, y: number, across: number, down: number, size = 17, ink = DEEP): void {
  for (let row = 0; row < down; row++)
    for (let i = 0; i < across; i++) {
      const [sx, sy] = [x + i * size + (row % 2) * size * 0.5, y + row * size * 0.72];
      line(ctx, `M${sx} ${sy} q${size / 2} ${size * 0.62} ${size} 0`, 1.6, ink);
    }
}

const claws = (ctx: Ctx, x: number, y: number, size = 1): void => {
  for (const [dx, dy] of [
    [0, -9],
    [5, 1],
    [-1, 10],
  ] as const)
    shape(
      ctx,
      `M${x + dx} ${y + dy - 5 * size} q${17 * size} ${2 * size} ${22 * size} ${11 * size} q${-14 * size} ${-1 * size} ${-22 * size} ${-1 * size} Z`,
      CLAW,
      1.8,
    );
};

/** An ear: scales outside, pink inside, and three ribs that hold it. */
function fin(ctx: Ctx, colour: string): void {
  const all =
    'M12 -24 C-24 -54 -90 -58 -148 -30 C-128 -22 -116 -12 -108 2 C-92 -6 -76 -2 -62 14 C-48 6 -30 12 -8 22 C12 16 22 -8 12 -24 Z';
  shape(ctx, all, colour, 2.8);
  shape(
    ctx,
    'M-6 -18 C-36 -40 -88 -44 -128 -30 C-116 -22 -108 -14 -102 -8 C-88 -14 -74 -12 -58 2 C-44 -4 -28 0 -10 8 C0 2 2 -10 -6 -18 Z',
    '#d79a8a',
    1.6,
  );
  line(
    ctx,
    'M-4 -10 C-40 -30 -84 -38 -124 -30 M-4 -6 C-34 -18 -70 -20 -100 -10 M-6 0 C-22 -8 -40 -8 -57 0',
    2,
    '#a8665c',
  );
}

/** One eye, with the heavy lid of somebody who has lain down for four hundred years. */
function eye(ctx: Ctx, shows: string): void {
  if (shows === 'shut') {
    shape(ctx, 'M-32 6 C-24 -28 20 -30 32 2 C18 20 -16 22 -32 6 Z', '#4b80a2', 2.4);
    line(ctx, 'M-32 6 C-16 20 16 20 32 2 M-20 13 l-6 9 M2 18 l0 10 M21 12 l6 8', 3);
    return;
  }
  const wide = shows === 'wide';
  const white = wide
    ? 'M-30 4 C-24 -30 22 -34 31 -2 C20 20 -18 22 -30 4 Z'
    : 'M-29 6 C-20 -20 16 -24 29 0 C18 18 -16 20 -29 6 Z';
  shape(ctx, white, '#fbf4dc', 3);
  inside(ctx, white, () => {
    ctx.fillStyle = '#b0772c';
    ctx.beginPath();
    ctx.arc(6, 2, 16, 0, 7);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(8, 3, wide ? 6 : 8, 10, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(12, -2, 3.4, 0, 7);
    ctx.fill();
  });
  const low = shows === 'half' ? 6 : wide ? -24 : -13;
  shape(ctx, `M-35 8 C-28 -34 22 -38 35 1 C22 ${low} -12 ${low} -35 8 Z`, '#4b80a2', 2.6);
}

type Point = [x: number, y: number];

/** The tail as it lies on the ground: thick at the back of him, along the ground, and rolled up at the end. */
function curl(ctx: Ctx, top: string, below: string): void {
  const way: [Point, Point, Point, Point][] = [
    [
      [-196, -34],
      [-286, -8],
      [-316, 88],
      [-392, 92],
    ],
    [
      [-392, 92],
      [-486, 100],
      [-528, 30],
      [-508, -44],
    ],
    [
      [-508, -44],
      [-494, -96],
      [-440, -128],
      [-388, -118],
    ],
  ];
  const middle: { at: Point; normal: Point; half: number }[] = [];
  way.forEach(([a, b, c, d], n) => {
    for (let i = n === 0 ? 0 : 1; i <= 24; i++) {
      const [t, u] = [i / 24, 1 - i / 24];
      const on = (k: 0 | 1) => a[k] * u ** 3 + 3 * b[k] * t * u * u + 3 * c[k] * t * t * u + d[k] * t ** 3;
      const goes = (k: 0 | 1) =>
        3 * (b[k] - a[k]) * u * u + 6 * (c[k] - b[k]) * t * u + 3 * (d[k] - c[k]) * t * t;
      const [dx, dy] = [goes(0), goes(1)];
      const long = Math.hypot(dx, dy) || 1;
      const part = (n + t) / way.length;
      middle.push({
        at: [on(0), on(1)],
        normal: [-dy / long, dx / long],
        half: 84 * (1 - part) ** 1.15 + 10,
      });
    }
  });
  const side = (out: number): Point[] =>
    middle.map(({ at, normal, half }) => [at[0] + normal[0] * half * out, at[1] + normal[1] * half * out]);
  const path = (points: Point[]) =>
    points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  // The spikes are above, on the right hand of whoever goes from him to the end of it.
  const [back, front] = [side(1), side(-1)];
  const all = `${path([...back, ...front.toReversed()])} Z`;
  const last = middle.at(-1) as (typeof middle)[number];
  ctx.save();
  ctx.translate(...last.at);
  ctx.rotate(Math.atan2(-last.normal[0], last.normal[1]));
  shape(ctx, 'M-12 -16 C18 -34 46 -14 78 2 C46 22 18 32 -12 16 Z', SPIKE, 2.8);
  ctx.restore();
  shape(ctx, all, top, 0);
  inside(ctx, all, () => {
    // The green begins where the leg hides it.
    const lower = middle.map(({ at, normal, half }, i): Point => {
      const out = -0.35 - 0.65 * Math.max(0, 1 - i / 16);
      return [at[0] + normal[0] * half * out, at[1] + normal[1] * half * out];
    });
    shape(ctx, `${path([...lower, ...front.toReversed()])} Z`, below, 0);
    for (let i = 3; i < middle.length; i += 2) {
      const { at, normal, half } = middle[i] as (typeof middle)[number];
      for (const out of [-0.1, 0.25, 0.6]) {
        const [x, y] = [at[0] + normal[0] * half * out, at[1] + normal[1] * half * out];
        line(ctx, `M${x - 6} ${y} q6 9 12 0`, 1.6, DEEP);
      }
    }
  });
  spikes(
    ctx,
    back.filter((_, i) => i % 5 === 0 && i > 4 && i < 46),
    [34, 16],
    -1,
  );
  line(ctx, path(back), 3);
  line(ctx, path(front), 3);
}

/** Goes from one width to another, with the back on the left and nothing drawn across where the next piece begins. */
function tailPiece(ctx: Ctx, top: string, below: string, [a, b]: [number, number], many: number): void {
  const left = `M${-a} -10 C${-a} ${TAIL * 0.4} ${-b} ${TAIL * 0.7} ${-b} ${TAIL}`;
  const right = `M${b} ${TAIL} C${b} ${TAIL * 0.7} ${a} ${TAIL * 0.4} ${a} -10`;
  const all = `${left} C${-b} ${TAIL + b * 1.2} ${b} ${TAIL + b * 1.2} ${b} ${TAIL} ${right.replace(/^M\S+ \S+ /, '')} C${a} ${-a * 0.9} ${-a} ${-a * 0.9} ${-a} -10 Z`;
  shape(ctx, all, top, 0);
  inside(ctx, all, () => {
    shape(
      ctx,
      `M${a * 0.4} ${-a} C${a * 0.4} ${TAIL * 0.4} ${b * 0.4} ${TAIL * 0.7} ${b * 0.4} ${TAIL + b * 2} L100 ${TAIL + b * 2} L100 ${-a} Z`,
      below,
      0,
    );
    scales(ctx, -a + 8, -a * 0.3, Math.max(2, Math.round((a * 1.3) / 15)), Math.round(TAIL / 11), 15);
  });
  const edge = Array.from({ length: many + 1 }, (_, i): [number, number] => {
    const t = i / many;
    const at = (from: number, one: number, two: number, to: number) =>
      from * (1 - t) ** 3 + 3 * one * t * (1 - t) ** 2 + 3 * two * t * t * (1 - t) + to * t ** 3;
    return [at(-a, -a, -b, -b), at(-10, TAIL * 0.4, TAIL * 0.7, TAIL)];
  });
  spikes(ctx, edge, [14 + a * 0.28, 14 + b * 0.28], -1);
  line(ctx, left, 3);
  line(ctx, right, 3);
}

/** Draws every part measured from its joint. */
export const dragonSkin: DrawBone = (ctx, { id, box }, shows) => {
  ctx.translate(...box.joint);
  const far = id.startsWith('far-');
  const [top, below] = far ? ['#27547a', '#86ad92'] : [BLUE, GREEN];
  const leg = SIZE.tall * 0.46;
  const name = id.replace(/^(near|far)-/, '');
  switch (name) {
    case 'body': {
      // The middle of the body is the joint. The chest is on the right, and there is a hump over the shoulders.
      const all =
        'M-304 24 C-316 -44 -286 -104 -216 -124 C-140 -144 -60 -118 14 -120 C84 -122 130 -152 196 -146 C268 -138 308 -92 310 -26 C312 44 286 104 214 118 C120 130 -80 126 -200 122 C-270 118 -300 80 -304 24 Z';
      shape(ctx, all, top, 0);
      inside(ctx, all, () => {
        shape(ctx, 'M-330 84 C-200 54 60 66 180 44 C250 28 290 -10 316 -70 L340 140 L-330 140 Z', below, 0);
        shape(ctx, 'M-330 108 C-180 88 60 98 200 78 C256 62 296 30 320 -20 L340 140 L-330 140 Z', PALE, 0);
        scales(ctx, -270, -88, 15, 5);
        scales(ctx, 0, -90, 13, 7);
        scales(ctx, -200, -16, 12, 3);
        for (let i = 0; i < 9; i++) line(ctx, `M${-170 + i * 36} 92 q-8 14 -2 34`, 1.8, '#7fae8c');
      });
      spikes(
        ctx,
        [
          [-296, -52],
          [-268, -92],
          [-226, -120],
          [-178, -132],
          [-128, -131],
          [-78, -125],
          [-28, -120],
          [22, -120],
          [72, -128],
          [120, -141],
          [170, -147],
        ],
        [22, 40],
        1,
      );
      // Where the neck begins there is no line.
      line(
        ctx,
        'M200 -146 C130 -152 84 -122 14 -120 C-60 -118 -140 -144 -216 -124 C-286 -104 -316 -44 -304 24 C-300 80 -270 118 -200 122 C-80 126 120 130 214 118 C262 110 290 78 302 40',
        3,
      );
      return;
    }
    case 'neck': {
      // It goes up from the joint, bends back a little and then forward again.
      const start = 'M-128 26 C-134 -10 -128 -40 -112 -78';
      const left = 'C-90 -128 -58 -188 -58 -242 C-58 -262 -64 -280 -66 -300 C-70 -344 -40 -384 0 -386';
      const right = 'C44 -386 62 -350 54 -308 C42 -248 72 -190 102 -128 C134 -60 128 26 88 86';
      const all = `${start} ${left} ${right} C20 120 -110 100 -128 26 Z`;
      shape(ctx, all, top, 0);
      inside(ctx, all, () => {
        shape(
          ctx,
          'M66 -400 L22 -330 C2 -250 32 -180 58 -114 C80 -50 76 30 20 130 L170 130 L170 -400 Z',
          below,
          0,
        );
        shape(ctx, 'M70 -330 C46 -260 66 -190 92 -128 C116 -60 110 30 70 110 L170 130 L170 -330 Z', PALE, 0);
        for (let i = 0; i < 12; i++) {
          const [y, x] = [-318 + i * 33, 18 + 46 * Math.sin((i * 0.8 + 0.4) * 0.33)];
          line(ctx, `M${x - 4} ${y} q30 18 90 0`, 2, '#6b9a7c');
        }
        scales(ctx, -62, -310, 4, 7, 15);
        scales(ctx, -88, -170, 8, 14, 16);
        // The folds, where one could hang a hat.
        line(ctx, 'M-88 -76 C-50 -44 30 -44 92 -88', 3, DEEP);
        line(ctx, 'M-106 -34 C-56 2 40 0 108 -50', 3, DEEP);
        line(ctx, 'M-96 12 C-50 44 44 40 108 -6', 3, DEEP);
      });
      spikes(
        ctx,
        [
          [-112, -80],
          [-92, -122],
          [-74, -164],
          [-65, -206],
          [-63, -248],
          [-66, -290],
          [-64, -330],
        ],
        [42, 26],
        1,
      );
      line(ctx, `M-112 -78 ${left}`, 3);
      line(ctx, `M0 -386 ${right}`, 3);
      return;
    }
    case FLANNEL: {
      if (shows !== 'on') return;
      // The ends first: they hang down behind him from the knot.
      shape(
        ctx,
        'M-84 -214 C-112 -200 -140 -176 -150 -128 C-136 -120 -118 -122 -106 -132 C-104 -160 -92 -184 -72 -200 Z',
        '#a32f29',
        2.8,
      );
      shape(
        ctx,
        'M-80 -210 C-124 -214 -166 -196 -190 -156 C-180 -142 -164 -136 -150 -140 C-136 -164 -112 -182 -76 -190 Z',
        '#b83a31',
        2.8,
      );
      const under =
        'M-94 -164 C-60 -128 40 -126 104 -168 C116 -150 124 -132 126 -112 C60 -68 -54 -66 -116 -108 C-114 -130 -106 -148 -94 -164 Z';
      const over =
        'M-76 -232 C-40 -196 24 -192 66 -226 C84 -206 98 -186 106 -164 C44 -120 -52 -118 -98 -158 C-94 -184 -86 -210 -76 -232 Z';
      for (const [d, colour] of [
        [under, '#b83a31'],
        [over, '#c9443a'],
      ] as const) {
        shape(ctx, d, colour, 0);
        inside(ctx, d, () => {
          line(ctx, 'M-96 -146 C-40 -106 50 -106 116 -150 M-112 -124 C-50 -84 60 -84 124 -128', 4, '#8c241f');
          line(ctx, 'M-82 -206 C-40 -168 36 -164 84 -204 M-92 -182 C-44 -142 44 -140 98 -182', 4, '#8c241f');
        });
        line(ctx, d, 3);
      }
      // The knot at the back.
      shape(
        ctx,
        'M-104 -206 C-112 -230 -84 -244 -66 -230 C-54 -216 -58 -192 -76 -186 C-92 -182 -102 -190 -104 -206 Z',
        '#b83a31',
        2.8,
      );
      line(ctx, 'M-96 -212 q12 4 26 -8 M-92 -200 q12 4 26 -4', 2.2, '#8c241f');
      return;
    }
    case 'jaw': {
      // What is seen of the mouth when it opens. The head hides it when it is shut.
      shape(ctx, 'M-14 0 L146 4 L136 -30 L-6 -26 Z', '#5c1f1a', 0);
      shape(ctx, 'M10 2 C50 -14 100 -14 132 2 Z', '#c9706a', 0);
      const all =
        'M-26 -14 C36 -4 96 0 158 -2 C174 2 174 18 156 24 C106 38 36 42 -10 30 C-34 20 -38 0 -26 -14 Z';
      shape(ctx, all, below, 2.8);
      line(ctx, 'M14 32 q30 8 62 4', 1.8, '#6b9a7c');
      return;
    }
    case 'head': {
      // Long and scaly, heavy at the back and round at the nose. The forehead is smooth: a brow that stood out over it was painted as a horn.
      const all =
        'M-72 14 C-86 -36 -58 -80 -10 -86 C26 -90 52 -76 82 -56 C116 -38 150 -48 178 -36 C208 -22 214 8 196 24 C176 38 136 32 96 36 C48 42 8 58 -28 54 C-56 50 -68 36 -72 14 Z';
      shape(ctx, all, top, 0);
      inside(ctx, all, () => {
        shape(ctx, 'M-80 70 C-44 32 22 30 80 16 C126 6 170 16 222 10 L222 90 L-80 90 Z', below, 0);
        scales(ctx, -58, -50, 3, 5, 15);
        scales(ctx, 84, -34, 4, 2, 13);
        line(ctx, 'M-38 48 C-22 22 -24 2 -42 -14', 2.2);
      });
      line(ctx, all, 3);
      // The mouth goes up at its end, which looks like a smile.
      line(ctx, 'M204 18 C160 30 108 22 66 28 C46 31 28 26 18 10', 3);
      // One tooth looks out.
      shape(ctx, 'M170 24 l6 13 l7 -14 Z', '#fbf4dc', 1.8);
      shape(ctx, 'M166 -22 C174 -32 192 -26 191 -14 C188 -4 172 -6 166 -22 Z', INK, 0);
      line(ctx, 'M156 -28 C166 -46 194 -42 202 -20', 2.4);
      spikes(
        ctx,
        [
          [-74, -18],
          [-66, -48],
          [-44, -72],
          [-16, -86],
          [10, -88],
          [32, -82],
        ],
        [28, 16],
        1,
      );
      return;
    }
    case 'ears': {
      // Long and pointed, laid back, and like the fins of a fish: an ear like that of a horse makes a donkey of him,
      // and one that shows no inside becomes a horn. The far one first.
      ctx.save();
      ctx.translate(34, -10);
      ctx.rotate(0.3);
      ctx.scale(0.92, 0.92);
      fin(ctx, '#27547a');
      ctx.restore();
      fin(ctx, top);
      return;
    }
    case 'eyes': {
      const near = shows === 'wink' ? 'shut' : shows;
      // Of the far eye one sees no more than what looks over the nose.
      ctx.save();
      ctx.translate(36, -34);
      ctx.scale(0.6, 0.72);
      eye(ctx, shows === 'wink' ? 'open' : shows);
      ctx.restore();
      eye(ctx, near);
      return;
    }
    case 'tail': {
      tailPiece(ctx, top, below, [78, 50], 6);
      return;
    }
    case 'tail-curled': {
      if (shows === 'curled') curl(ctx, top, below);
      return;
    }
    case 'tail-end': {
      tailPiece(ctx, top, below, [50, 29], 6);
      return;
    }
    case 'tail-tip': {
      // The spike at the end.
      shape(
        ctx,
        `M-13 ${TAIL - 34} C-28 ${TAIL} -20 ${TAIL + 34} 4 ${TAIL + 70} C22 ${TAIL + 30} 28 ${TAIL} 13 ${TAIL - 34} Z`,
        SPIKE,
        2.8,
      );
      tailPiece(ctx, top, below, [29, 13], 6);
      return;
    }
    case 'hind-thigh': {
      const all =
        'M-58 -52 C-14 -92 62 -78 82 -22 C96 26 66 76 38 106 C18 122 -16 120 -32 98 C-64 60 -92 -10 -58 -52 Z';
      shape(ctx, all, top, 0);
      inside(ctx, all, () => {
        scales(ctx, -50, -46, 8, 9, 16);
        shape(ctx, 'M34 120 C60 90 84 50 92 10 L120 130 Z', below, 0);
      });
      line(ctx, all, 3);
      return;
    }
    case 'hind-shin': {
      // Nothing is drawn across where the thigh begins.
      const all =
        'M-32 -8 C-30 -34 28 -34 32 -6 C36 34 28 66 22 96 C12 110 -14 110 -22 96 C-28 66 -36 34 -32 -8 Z';
      shape(ctx, all, top, 0);
      line(ctx, 'M32 -6 C36 34 28 66 22 96 M-22 96 C-28 66 -36 34 -32 -8', 2.8);
      return;
    }
    case 'fore-thigh': {
      const all =
        'M-52 -34 C-30 -74 40 -74 56 -26 C66 16 46 62 32 92 C18 108 -14 108 -26 92 C-42 58 -66 10 -52 -34 Z';
      shape(ctx, all, top, 0);
      inside(ctx, all, () => scales(ctx, -44, -40, 7, 9, 15));
      line(ctx, all, 3);
      return;
    }
    case 'fore-shin': {
      const all =
        'M-31 -4 C-32 -34 28 -36 32 -6 C36 30 26 62 24 88 C14 102 -14 102 -23 88 C-26 60 -32 30 -31 -4 Z';
      shape(ctx, all, top, 0);
      inside(ctx, all, () => {
        shape(ctx, 'M14 -40 C18 20 14 60 8 110 L50 110 L50 -40 Z', below, 0);
        scales(ctx, -26, -6, 3, 8, 13);
      });
      line(ctx, 'M32 6 C36 34 26 62 24 88 M-23 88 C-26 60 -32 30 -31 6', 2.8);
      return;
    }
    case 'hind-foot':
    case 'fore-foot': {
      const sole = leg * 0.12;
      claws(ctx, 52, sole - 14, 1.05);
      shape(
        ctx,
        `M-24 -16 C-10 -34 24 -30 44 -14 C62 -4 68 ${sole - 6} 58 ${sole} L-22 ${sole} C-36 ${sole - 6} -36 -4 -24 -16 Z`,
        top,
        2.8,
      );
      line(ctx, `M34 -4 q12 6 16 ${sole - 2} M22 -2 q10 8 12 ${sole - 2}`, 2.2);
      return;
    }
  }
};
