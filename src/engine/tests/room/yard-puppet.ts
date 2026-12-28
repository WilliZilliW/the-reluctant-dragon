import { facesOf, headIn, headOf, headParts, shotsOf } from '../../core/film';
import type { Drawing } from '../../core/puppet';
import type { DrawnPuppet } from '../../view/figures';
import { drawFilm, fromFilm } from '../../view/films';

/** Draws one part. The joint is given in units, and the drawing is twice as large so that it stays sharp. */
function part(
  w: number,
  h: number,
  joint: [number, number],
  paint: (ctx: CanvasRenderingContext2D) => void,
): Drawing<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = w * 2;
  canvas.height = h * 2;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.scale(2, 2);
  paint(ctx);
  return { source: canvas, joint: [joint[0] * 2, joint[1] * 2], density: 2 };
}

function rounded(
  ctx: CanvasRenderingContext2D,
  colour: string,
  box: [number, number, number, number],
  r: number,
) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(...box, r);
  ctx.fill();
}

const limb = (colour: string, length: number) =>
  part(26, length, [13, 10], (ctx) => rounded(ctx, colour, [2, 0, 22, length], 11));

/** `smile` is how far the corners of the mouth go up. */
const mouth = (smile: number, open = 0) =>
  part(40, 30, [20, 15], (ctx) => {
    ctx.strokeStyle = '#311';
    ctx.fillStyle = '#311';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, 15 - smile);
    ctx.quadraticCurveTo(20, 15 + smile, 32, 15 - smile);
    if (open > 0) {
      ctx.quadraticCurveTo(20, 15 + smile + open * 2, 8, 15 - smile);
      ctx.fill();
    }
    ctx.stroke();
  });

/** Things can move as well. This one has a single part. */
export const bucket: DrawnPuppet = {
  tall: 70,
  parts: [
    {
      id: 'all',
      at: [0, 0],
      drawings: { plain: part(80, 70, [40, 70], (ctx) => rounded(ctx, '#c9a24b', [5, 0, 70, 70], 12)) },
    },
  ],
  moves: { rest: { ms: 1000, loop: true, frames: [[0, {}]] } },
};

/** A figure of paper: every limb is a part of its own, and a walk only turns them. */
export const jointed = (coat: string, skin: string): DrawnPuppet => ({
  tall: 330,
  stride: 190,
  parts: [
    { id: 'far-leg', at: [12, -130], drawings: { plain: limb('#333', 140) } },
    { id: 'far-arm', parent: 'body', at: [20, -130], drawings: { plain: limb(coat, 120) } },
    { id: 'near-leg', at: [-12, -130], drawings: { plain: limb('#444', 140) } },
    {
      id: 'body',
      at: [0, -120],
      drawings: { plain: part(90, 160, [45, 150], (ctx) => rounded(ctx, coat, [5, 0, 80, 160], 30)) },
    },
    {
      id: 'head',
      parent: 'body',
      at: [0, -146],
      drawings: { plain: part(90, 90, [45, 82], (ctx) => rounded(ctx, skin, [5, 0, 80, 88], 38)) },
    },
    {
      id: 'eyes',
      parent: 'head',
      at: [14, -48],
      drawings: {
        open: part(50, 20, [25, 10], (ctx) => {
          rounded(ctx, '#111', [8, 2, 9, 16], 4);
          rounded(ctx, '#111', [32, 2, 9, 16], 4);
        }),
        shut: part(50, 20, [25, 10], (ctx) => {
          rounded(ctx, '#111', [6, 9, 13, 4], 2);
          rounded(ctx, '#111', [30, 9, 13, 4], 2);
        }),
      },
    },
    {
      id: 'brows',
      parent: 'head',
      at: [14, -66],
      drawings: { plain: part(50, 10, [25, 5], (ctx) => rounded(ctx, '#311', [4, 2, 42, 5], 2)) },
    },
    {
      id: 'mouth',
      parent: 'head',
      at: [14, -22],
      drawings: { plain: mouth(1), smile: mouth(6), frown: mouth(-6), a: mouth(1, 6), o: mouth(3, 9) },
    },
    { id: 'near-arm', parent: 'body', at: [-20, -130], drawings: { plain: limb(coat, 120) } },
  ],
  moves: {
    rest: {
      ms: 2600,
      loop: true,
      frames: [
        [0, {}],
        [0.5, { body: { y: -3 }, 'near-arm': { turn: 3 } }],
        [1, {}],
      ],
    },
    walk: {
      ms: 700,
      loop: true,
      frames: [
        [
          0,
          {
            'near-leg': { turn: -26 },
            'far-leg': { turn: 26 },
            'near-arm': { turn: 24 },
            'far-arm': { turn: -24 },
          },
        ],
        [0.25, { body: { y: -6 } }],
        [
          0.5,
          {
            'near-leg': { turn: 26 },
            'far-leg': { turn: -26 },
            'near-arm': { turn: -24 },
            'far-arm': { turn: 24 },
          },
        ],
        [0.75, { body: { y: -6 } }],
        [
          1,
          {
            'near-leg': { turn: -26 },
            'far-leg': { turn: 26 },
            'near-arm': { turn: 24 },
            'far-arm': { turn: -24 },
          },
        ],
      ],
    },
    wave: {
      ms: 1200,
      frames: [
        [0, {}],
        [0.25, { 'near-arm': { turn: 150 } }],
        [0.5, { 'near-arm': { turn: 190 } }],
        [0.75, { 'near-arm': { turn: 150 } }],
        [1, {}],
      ],
    },
  },
  moods: {
    glad: { mouth: { shows: 'smile' }, brows: { y: -5 } },
    cross: { mouth: { shows: 'frown' }, brows: { y: 5, turn: 8 } },
  },
  talk: { part: 'mouth', shows: ['a', 'plain', 'o', 'smile'] },
  blink: { eyes: { shows: 'shut' } },
});

/** The same figure in whole drawings that nobody has painted over, as `tools/art.mjs` lays them out. */
export function filmedLike(coat: string, skin: string): DrawnPuppet {
  const puppet = jointed(coat, skin);
  const of = { moves: { walk: 8, wave: 4 }, moods: ['glad', 'cross'], mouths: ['a', 'o'] };
  const size = { w: 1344, h: 752 };
  const above = headParts(puppet);
  const headless: DrawnPuppet = {
    ...puppet,
    parts: puppet.parts.map((one) => (above.has(one.id) ? { ...one, drawings: {} } : one)),
  };
  const bodies = drawFilm(headless, shotsOf(puppet, of), size, { sheets: 2 });
  for (const { film } of bodies) for (const one of film.shots) one.head = headIn(puppet, one.shot);
  const heads = drawFilm(headOf(puppet), facesOf(puppet, of), size);
  for (const { film } of heads) film.heads = true;
  const all = [...bodies, ...heads];
  return fromFilm(
    puppet,
    all.map(({ film }) => film),
    all.map(({ mask }) => mask),
  );
}

/** The same figure drawn frame by frame: one part that changes its drawing. */
export function framed(coat: string, skin: string): DrawnPuppet {
  const whole = (lift: number, face: string) =>
    part(120, 340, [60, 330], (ctx) => {
      rounded(ctx, '#444', [28, 190 - lift, 26, 140], 10);
      rounded(ctx, '#333', [66, 190 + lift - 12, 26, 140 - Math.max(lift, 0)], 10);
      rounded(ctx, coat, [16, 70, 88, 150], 30);
      rounded(ctx, skin, [20, 0, 80, 84], 38);
      ctx.fillStyle = '#111';
      ctx.font = '40px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(face, 66, 54);
    });
  /** Lids that lie on the eyes of every face. This one has them a little higher when it smiles. */
  const lids = (y: number) => part(120, 340, [60, 330], (ctx) => rounded(ctx, '#411', [46, y, 12, 26], 5));
  return {
    tall: 330,
    stride: 190,
    parts: [
      {
        id: 'all',
        at: [0, 0],
        drawings: {
          plain: whole(0, ':|'),
          smile: whole(0, ':)'),
          frown: whole(0, ':('),
          talks: whole(0, ':o'),
          left: whole(14, ':|'),
          right: whole(-14, ':|'),
        },
      },
      {
        id: 'lids',
        of: 'all',
        at: [0, 0],
        drawings: {
          'plain/shut': lids(30),
          'talks/shut': lids(30),
          'frown/shut': lids(30),
          'smile/shut': lids(27),
        },
      },
    ],
    moves: {
      rest: { ms: 1000, loop: true, frames: [[0, {}]] },
      walk: {
        ms: 700,
        loop: true,
        frames: [
          [0, { all: { shows: 'left' } }],
          [0.25, { all: { shows: 'plain' } }],
          [0.5, { all: { shows: 'right' } }],
          [0.75, { all: { shows: 'plain' } }],
          [1, { all: { shows: 'left' } }],
        ],
      },
      wave: {
        ms: 900,
        frames: [
          [0, {}],
          [0.3, { all: { turn: -8 } }],
          [0.7, { all: { turn: 8 } }],
          [1, {}],
        ],
      },
    },
    moods: { glad: { all: { shows: 'smile' } }, cross: { all: { shows: 'frown' } } },
    talk: { part: 'all', shows: ['talks', 'plain'] },
    blink: { lids: { shows: 'shut' } },
  };
}

/** The figure of paper, seen from three sides, with hands that take something and feet that do not keep still. */
export function turning(coat: string, skin: string): DrawnPuppet {
  const side = jointed(coat, skin);
  const reach: DrawnPuppet['moves'][string] = {
    ms: 700,
    at: 0.5,
    frames: [
      [0, {}],
      [0.5, { 'near-arm': { turn: -95 }, body: { turn: 6 } }],
      [1, {}],
    ],
  };
  const nod: DrawnPuppet['moves'][string] = {
    ms: 600,
    frames: [
      [0, {}],
      [0.5, { head: { turn: 10 } }],
      [1, {}],
    ],
  };
  const moves = { ...side.moves, reach, nod };
  const FACE = ['eyes', 'brows', 'mouth'];
  /** The arms hang on both sides when somebody is seen from the front. */
  const across: Record<string, number> = { 'near-arm': -44, 'far-arm': 44, 'near-leg': -18, 'far-leg': 18 };
  const from = (parts: DrawnPuppet['parts']): DrawnPuppet => ({
    ...side,
    moves,
    parts: parts.map((p) => ({ ...p, at: [across[p.id] ?? 0, p.at[1]] })),
  });
  const {
    talk: _,
    blink: __,
    moods: ___,
    ...behind
  } = from(side.parts.filter(({ id }) => !FACE.includes(id)));
  return {
    ...side,
    moves,
    sides: { front: from(side.parts), back: behind },
    idles: { moves: ['nod'], every: [900, 1600] },
  };
}
