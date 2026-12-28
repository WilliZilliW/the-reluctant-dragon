import { BEASTS, BIRDS, beast, bird } from '../../engine/core/animals';
import { type Body, eachBone } from '../../engine/core/body';
import { riding } from '../../engine/core/ride';
import type { DrawBone } from '../../engine/view/plain';
import { type Ctx, fern, INK, inside, line, shape } from './pen';
import { peopleBodies, peopleSkins } from './people';

/** The horse of St George, with him and without him, the seven hens, and a badger who is a princess. */

type Point = [x: number, y: number];
/** Goes softly between points that are parts of a box, and back to the first one. */
function soft(w: number, h: number, points: Point[]): string {
  const at = (i: number): Point => {
    const [x, y] = points[(i + points.length) % points.length] as Point;
    return [x * w, y * h];
  };
  const middle = (i: number): Point => {
    const [a, b] = [at(i), at(i + 1)];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  return `M${middle(-1).join(' ')} ${points.map((_, i) => `Q${at(i).join(' ')} ${middle(i).join(' ')}`).join(' ')} Z`;
}

/** The far legs are a little darker. */
const FAR = 'rgb(30 20 40 / 22%)';
const partly = (id: string) => ({
  far: id.startsWith('far-'),
  name: id.replace(/^(near|far)-/, '').replace(/^(hind|fore)-/, ''),
});

function eye(ctx: Ctx, w: number, h: number, shows: string, size: number, colour = '#4a3320'): void {
  const [x, y] = [w / 2, h / 2];
  if (shows === 'shut') {
    line(ctx, `M${x - size} ${y} Q${x} ${y + size * 0.8} ${x + size} ${y}`, 2);
    return;
  }
  const open = size * (shows === 'half' ? 0.5 : shows === 'wide' ? 1.15 : 0.85);
  const all = `M${x - size} ${y} Q${x} ${y - open * 1.6} ${x + size} ${y} Q${x} ${y + open * 1.3} ${x - size} ${y} Z`;
  shape(ctx, all, '#fdf8ea', 0);
  inside(ctx, all, () =>
    shape(ctx, `M${x} ${y - size * 0.62} a${size * 0.6} ${size * 0.62} 0 1 0 0.1 0 Z`, colour, 0),
  );
  shape(
    ctx,
    `M${x + size * 0.2} ${y - size * 0.4} a${size * 0.16} ${size * 0.16} 0 1 0 0.1 0 Z`,
    '#ffffff',
    0,
  );
  line(ctx, `M${x - size} ${y} Q${x} ${y - open * 1.6} ${x + size} ${y}`, 2.2);
}

const HORSE = { ...BEASTS.horse, tall: 300, deep: 0.44, neck: 0.46 };
const COAT = '#ece7da';
const GREY = '#b9b4a8';
const MANE = '#a39c8f';
const LEATHER = '#7a5233';

const horseSkin: DrawBone = (ctx, { id, box }, shows) => {
  const { w, h, joint } = box;
  const { far, name } = partly(id);
  const leg = (d: string, colour: string, width = 2.4) => {
    shape(ctx, d, colour, width);
    if (far) shape(ctx, d, FAR, 0);
  };
  switch (name) {
    case 'thigh': {
      const hind = id.includes('hind');
      leg(
        hind
          ? soft(w, h, [
              [0.1, -0.02],
              [0.9, -0.02],
              [1.02, 0.3],
              [0.84, 0.7],
              [0.74, 1],
              [0.3, 1.02],
              [0.12, 0.66],
              [-0.06, 0.3],
            ])
          : soft(w, h, [
              [0.12, 0],
              [0.88, 0],
              [0.98, 0.3],
              [0.8, 0.7],
              [0.76, 1.02],
              [0.24, 1.02],
              [0.16, 0.7],
              [0.02, 0.3],
            ]),
        COAT,
      );
      return;
    }
    case 'shin':
      leg(
        soft(w, h, [
          [0.04, 0],
          [0.96, 0],
          [0.94, 0.2],
          [0.76, 0.5],
          [0.84, 1.02],
          [0.16, 1.02],
          [0.22, 0.5],
          [0.04, 0.2],
        ]),
        COAT,
      );
      return;
    case 'foot':
      // Long hair over the hoof.
      leg(
        `M${w * 0.1} ${h * 0.1} L${w * 0.62} ${h * 0.06} L${w * 0.94} ${h * 0.86} L${w * 0.02} ${h * 0.86} Z`,
        '#57504a',
      );
      leg(
        `M${w * 0.06} ${-h * 0.1} L${w * 0.7} ${-h * 0.1} C${w * 0.8} ${h * 0.2} ${w * 0.8} ${h * 0.36} ${w * 0.72} ${h * 0.42} L${w * 0.5} ${h * 0.32} L${w * 0.3} ${h * 0.46} L${w * 0.14} ${h * 0.34} L${-w * 0.02} ${h * 0.44} Z`,
        '#f6f2e6',
        2,
      );
      return;
    case 'tail':
      shape(
        ctx,
        `M${w * 0.1} ${w * 0.3} C${w * 0.2} -4 ${w * 0.8} -4 ${w * 0.95} ${w * 0.3} C${w * 1.3} ${h * 0.5} ${w * 1.3} ${h * 0.8} ${w * 1.1} ${h} L${-w * 0.2} ${h} C${-w * 0.4} ${h * 0.7} ${-w * 0.2} ${h * 0.4} ${w * 0.1} ${w * 0.3} Z`,
        MANE,
        0,
      );
      line(
        ctx,
        `M${w * 0.95} ${w * 0.3} C${w * 1.3} ${h * 0.5} ${w * 1.3} ${h * 0.8} ${w * 1.1} ${h} M${-w * 0.2} ${h} C${-w * 0.4} ${h * 0.7} ${-w * 0.2} ${h * 0.4} ${w * 0.1} ${w * 0.3}`,
        2.2,
      );
      line(
        ctx,
        `M${w * 0.4} ${h * 0.2} C${w * 0.3} ${h * 0.5} ${w * 0.4} ${h * 0.8} ${w * 0.3} ${h}`,
        1.4,
        '#6e685e',
      );
      return;
    case 'tail-end':
      shape(
        ctx,
        `M${-w * 0.1} ${w * 0.1} C${-w * 0.4} ${h * 0.5} ${-w * 0.2} ${h * 0.8} ${w * 0.1} ${h * 1.06} L${w * 0.36} ${h * 0.92} L${w * 0.5} ${h * 1.12} L${w * 0.72} ${h * 0.9} L${w * 0.9} ${h * 1.02} C${w * 1.2} ${h * 0.7} ${w * 1.3} ${h * 0.4} ${w * 1.04} ${w * 0.1} Z`,
        MANE,
        0,
      );
      line(
        ctx,
        `M${-w * 0.1} ${w * 0.1} C${-w * 0.4} ${h * 0.5} ${-w * 0.2} ${h * 0.8} ${w * 0.1} ${h * 1.06} L${w * 0.36} ${h * 0.92} L${w * 0.5} ${h * 1.12} L${w * 0.72} ${h * 0.9} L${w * 0.9} ${h * 1.02} C${w * 1.2} ${h * 0.7} ${w * 1.3} ${h * 0.4} ${w * 1.04} ${w * 0.1}`,
        2.2,
      );
      line(
        ctx,
        `M${w * 0.4} 4 C${w * 0.3} ${h * 0.4} ${w * 0.5} ${h * 0.7} ${w * 0.4} ${h * 0.9}`,
        1.4,
        '#6e685e',
      );
      return;
    case 'neck': {
      const all = soft(w, h, [
        [0.14, 0.02],
        [0.8, 0],
        [0.86, 0.4],
        [1.12, 0.92],
        [0.7, 1.06],
        [-0.1, 1.04],
        [-0.02, 0.5],
      ]);
      shape(ctx, all, COAT, 2.6);
      // The mane falls over the neck on this side.
      const mane = `M${w * 0.42} ${-h * 0.02} C${-w * 0.1} ${-h * 0.02} ${-w * 0.16} ${h * 0.4} ${-w * 0.18} ${h * 0.86} L${w * 0.02} ${h * 0.78} L${w * 0.12} ${h * 0.92} L${w * 0.22} ${h * 0.7} L${w * 0.38} ${h * 0.76} L${w * 0.36} ${h * 0.5} L${w * 0.5} ${h * 0.5} L${w * 0.44} ${h * 0.26} L${w * 0.62} ${h * 0.2} Z`;
      shape(ctx, mane, MANE, 2.2);
      line(
        ctx,
        `M${w * 0.3} ${h * 0.06} C${w * 0.06} ${h * 0.2} ${w * 0.02} ${h * 0.5} ${w * 0.02} ${h * 0.74} M${w * 0.42} ${h * 0.08} C${w * 0.24} ${h * 0.2} ${w * 0.22} ${h * 0.44} ${w * 0.24} ${h * 0.64}`,
        1.4,
        '#6e685e',
      );
      return;
    }
    case 'body': {
      const all = soft(w, h, [
        [0.06, 0.08],
        [0.32, 0.03],
        [0.56, 0.1],
        [0.84, 0],
        [1.0, 0.4],
        [0.9, 0.92],
        [0.52, 1.06],
        [0.16, 0.86],
        [-0.03, 0.46],
      ]);
      shape(ctx, all, COAT, 0);
      inside(ctx, all, () => {
        shape(
          ctx,
          soft(w, h, [
            [-0.1, 0.8],
            [0.3, 0.84],
            [0.6, 0.9],
            [1.1, 0.7],
            [1.1, 1.3],
            [-0.1, 1.3],
          ]),
          GREY,
          0,
        );
        // A few pale spots, as grey horses have.
        for (const [x, y] of [
          [0.14, 0.3],
          [0.2, 0.44],
          [0.12, 0.52],
          [0.26, 0.28],
          [0.24, 0.6],
        ] as const)
          shape(ctx, `M${x * w} ${y * h} a7 6 0 1 0 0.1 0 Z`, '#f8f5ec', 0);
      });
      line(ctx, all, 2.6);
      // A blanket, and a saddle on it.
      const blanket = `M${w * 0.36} ${h * 0.02} L${w * 0.68} ${h * 0.03} L${w * 0.71} ${h * 0.6} L${w * 0.35} ${h * 0.6} Z`;
      shape(ctx, blanket, '#5a7a58', 2.4);
      line(ctx, `M${w * 0.365} ${h * 0.52} L${w * 0.7} ${h * 0.52}`, 4, '#e6c25e');
      shape(
        ctx,
        `M${w * 0.38} ${-h * 0.1} C${w * 0.42} ${h * 0.06} ${w * 0.56} ${h * 0.06} ${w * 0.62} ${-h * 0.12} C${w * 0.66} ${-h * 0.12} ${w * 0.67} ${h * 0.04} ${w * 0.64} ${h * 0.12} C${w * 0.62} ${h * 0.34} ${w * 0.5} ${h * 0.4} ${w * 0.44} ${h * 0.3} C${w * 0.38} ${h * 0.2} ${w * 0.34} ${-h * 0.02} ${w * 0.38} ${-h * 0.1} Z`,
        LEATHER,
        2.4,
      );
      line(ctx, `M${w * 0.53} ${h * 0.34} V${h * 0.98}`, 6, LEATHER);
      line(
        ctx,
        `M${w * 0.7} ${h * 0.2} C${w * 0.84} ${h * 0.26} ${w * 0.92} ${h * 0.4} ${w * 0.95} ${h * 0.56}`,
        6,
        LEATHER,
      );
      return;
    }
    case 'jaw':
      shape(
        ctx,
        soft(w, h, [
          [0, 0],
          [0.9, 0.1],
          [0.92, 0.6],
          [0.4, 1],
          [0, 0.8],
        ]),
        GREY,
        2,
      );
      return;
    case 'head': {
      const all = soft(w, h, [
        [0, 0.0],
        [0.34, -0.02],
        [0.66, 0.24],
        [0.94, 0.42],
        [1.02, 0.72],
        [0.9, 1],
        [0.6, 0.9],
        [0.24, 1.1],
        [-0.06, 0.62],
      ]);
      shape(ctx, all, COAT, 0);
      inside(ctx, all, () => {
        shape(
          ctx,
          soft(w, h, [
            [0.8, 0.2],
            [1.2, 0.4],
            [1.2, 1.2],
            [0.8, 1.2],
            [0.74, 0.7],
          ]),
          '#c9b3a8',
          0,
        );
      });
      line(ctx, all, 2.6);
      shape(ctx, `M${w * 0.9} ${h * 0.56} a${w * 0.03} ${w * 0.022} 0.4 1 0 0.1 0 Z`, INK, 0);
      line(ctx, `M${w * 0.96} ${h * 0.84} Q${w * 0.88} ${h * 0.86} ${w * 0.78} ${h * 0.78}`, 1.8);
      // The bridle.
      line(
        ctx,
        `M${w * 0.7} ${h * 0.22} C${w * 0.66} ${h * 0.5} ${w * 0.68} ${h * 0.7} ${w * 0.72} ${h * 0.94} M${w * 0.69} ${h * 0.62} L${w * 0.14} ${h * 0.42} M${w * 0.16} ${-h * 0.02} C${w * 0.1} ${h * 0.4} ${w * 0.12} ${h * 0.7} ${w * 0.2} ${h * 1.0}`,
        4,
        LEATHER,
      );
      shape(ctx, `M${w * 0.69} ${h * 0.56} a5 5 0 1 0 0.1 0 Z`, '#c79a3e', 1.6);
      // The forelock.
      shape(
        ctx,
        `M${w * 0.06} ${-h * 0.04} C${w * 0.2} ${-h * 0.16} ${w * 0.36} ${h * 0.02} ${w * 0.4} ${h * 0.24} L${w * 0.3} ${h * 0.18} L${w * 0.28} ${h * 0.32} L${w * 0.18} ${h * 0.14} Z`,
        MANE,
        2,
      );
      return;
    }
    case 'eyes':
      eye(ctx, w, h, shows, w * 0.3);
      line(ctx, `M${w * 0.2} ${h * 0.24} Q${w * 0.5} ${h * 0.06} ${w * 0.82} ${h * 0.28}`, 1.5, '#8d877b');
      return;
    case 'ears':
      shape(
        ctx,
        `M${w * 0.5} ${-h * 0.15} C${w * 1.05} ${h * 0.3} ${w} ${h * 0.8} ${w * 0.8} ${h} L${w * 0.2} ${h} C${w * 0.05} ${h * 0.7} ${w * 0.1} ${h * 0.3} ${w * 0.5} ${-h * 0.15} Z`,
        COAT,
        2.2,
      );
      shape(
        ctx,
        `M${w * 0.5} ${h * 0.14} C${w * 0.76} ${h * 0.4} ${w * 0.74} ${h * 0.7} ${w * 0.62} ${h * 0.86} L${w * 0.42} ${h * 0.86} C${w * 0.3} ${h * 0.6} ${w * 0.36} ${h * 0.4} ${w * 0.5} ${h * 0.14} Z`,
        '#d9b8ae',
        0,
      );
      return;
    default:
      shape(ctx, `M0 0 h${joint[0]} v${joint[1]} Z`, COAT, 0);
  }
};

/** His spear stands on its end as long as he rides, and is lowered when he points with it. */
const spear = (ctx: Ctx, along: boolean) => {
  ctx.save();
  // The hand of a rider looks forward. So up is to the right of it.
  if (!along) ctx.rotate(-Math.PI / 2 - 0.12);
  line(ctx, 'M0 -190 V250', 9.5);
  line(ctx, 'M0 -190 V250', 5.5, '#c39a62');
  shape(ctx, 'M0 304 C-10 288 -12 270 -5 250 L5 250 C12 270 10 288 0 304 Z', '#c6cdd2', 2.2);
  line(ctx, 'M0 296 V256', 1.4, '#75808a');
  shape(ctx, 'M-5 236 L-30 226 L-26 214 L-34 202 L-5 206 Z', '#e6c25e', 2);
  ctx.restore();
};

const knightSkin: DrawBone = (ctx, bone, shows, view) => {
  const { id, box } = bone;
  if (!id.startsWith('rider-')) {
    horseSkin(ctx, bone, shows, view);
    return;
  }
  if (id === 'rider-near-hand') {
    ctx.save();
    ctx.translate(...box.joint);
    ctx.translate(0, 12);
    spear(ctx, shows === 'point');
    ctx.restore();
  }
  peopleSkins.george?.(ctx, { ...bone, id: id.slice(6) }, id.endsWith('hand') ? 'fist' : shows, view);
};

const HEN = { ...BIRDS.hen, tall: 84 };
const henSkin: DrawBone = (ctx, { id, box }, shows) => {
  const { w, h } = box;
  const { far, name } = partly(id);
  switch (name) {
    case 'body':
      shape(
        ctx,
        soft(w, h, [
          [0.08, -0.1],
          [0.4, 0.18],
          [0.8, -0.02],
          [1.04, 0.5],
          [0.8, 1.02],
          [0.4, 1.06],
          [0.06, 0.7],
          [-0.04, 0.2],
        ]),
        '#b0683c',
        2.2,
      );
      line(
        ctx,
        `M${w * 0.55} ${h * 0.8} q${w * 0.1} ${h * 0.1} ${w * 0.2} 0 M${w * 0.4} ${h * 0.9} q${w * 0.1} ${h * 0.1} ${w * 0.2} 0`,
        1.5,
        '#74401f',
      );
      return;
    case 'wing':
      shape(
        ctx,
        soft(w, h, [
          [0, 0.3],
          [0.6, -0.04],
          [1.02, 0.2],
          [0.9, 0.9],
          [0.4, 1.02],
          [0.1, 0.7],
        ]),
        far ? '#7d4424' : '#94532c',
        2,
      );
      line(
        ctx,
        `M${w * 0.2} ${h * 0.6} L${w * 0.5} ${h * 0.5} M${w * 0.34} ${h * 0.78} L${w * 0.62} ${h * 0.64}`,
        1.4,
        '#5e3218',
      );
      return;
    case 'tail':
      shape(
        ctx,
        soft(w, h, [
          [-0.05, -0.05],
          [0.4, 0.1],
          [1, 0.2],
          [1.02, 0.8],
          [0.6, 0.9],
          [0.1, 0.8],
          [0.2, 0.4],
        ]),
        '#74401f',
        2,
      );
      return;
    case 'neck':
      shape(
        ctx,
        soft(w, h, [
          [0.1, 0],
          [0.9, 0],
          [1, 0.5],
          [1.2, 1],
          [-0.2, 1],
          [0, 0.5],
        ]),
        '#b8703a',
        0,
      );
      line(
        ctx,
        `M${w * 0.06} ${h * 0.1} L${-w * 0.02} ${h * 0.86} M${w * 0.94} ${h * 0.1} L${w * 1.04} ${h * 0.86}`,
        2,
      );
      line(
        ctx,
        `M${w * 0.3} ${h * 0.4} l3 5 M${w * 0.6} ${h * 0.34} l3 5 M${w * 0.44} ${h * 0.62} l3 5`,
        1.4,
        '#74401f',
      );
      return;
    case 'head':
      shape(
        ctx,
        `M${w * 0.24} ${h * 0.12} C${w * 0.14} ${-h * 0.3} ${w * 0.4} ${-h * 0.36} ${w * 0.46} ${-h * 0.12} C${w * 0.5} ${-h * 0.4} ${w * 0.76} ${-h * 0.34} ${w * 0.72} ${-h * 0.06} C${w * 0.96} ${-h * 0.2} ${w} ${h * 0.04} ${w * 0.8} ${h * 0.2} Z`,
        '#d9713a',
        1.8,
      );
      shape(
        ctx,
        soft(w, h, [
          [0.1, 0.05],
          [0.9, 0.05],
          [1.04, 0.5],
          [0.9, 1],
          [0.1, 1],
          [-0.04, 0.5],
        ]),
        '#b8703a',
        2,
      );
      shape(
        ctx,
        `M${w * 0.74} ${h * 0.76} C${w * 1.0} ${h * 0.9} ${w * 0.94} ${h * 1.3} ${w * 0.76} ${h * 1.26} C${w * 0.6} ${h * 1.2} ${w * 0.62} ${h * 0.86} ${w * 0.74} ${h * 0.76} Z`,
        '#d9713a',
        1.6,
      );
      return;
    case 'beak':
    case 'jaw':
      shape(ctx, `M0 0 L${w} ${h * 0.5} L0 ${h} Z`, '#e0a63c', 1.6);
      return;
    case 'eyes':
      if (shows === 'shut') line(ctx, `M${w * 0.25} ${h * 0.5} h${w * 0.5}`, 1.8);
      else {
        shape(
          ctx,
          `M${w * 0.5} ${h * 0.5 - w * 0.24} a${w * 0.24} ${w * 0.24} 0 1 0 0.1 0 Z`,
          '#f3dc96',
          1.2,
        );
        shape(ctx, `M${w * 0.54} ${h * 0.5 - w * 0.12} a${w * 0.12} ${w * 0.12} 0 1 0 0.1 0 Z`, INK, 0);
      }
      return;
    case 'thigh':
      shape(
        ctx,
        soft(w, h, [
          [0, 0],
          [1, 0],
          [0.9, 0.6],
          [0.6, 1],
          [0.4, 1],
          [0.1, 0.6],
        ]),
        far ? '#7d4424' : '#94532c',
        1.8,
      );
      return;
    case 'shin':
      line(ctx, `M${w / 2} ${w / 2} V${h - w / 2}`, 5.4);
      line(ctx, `M${w / 2} ${w / 2} V${h - w / 2}`, 2.8, far ? '#b98328' : '#e0a63c');
      return;
    default: {
      const d = `M${w * 0.4} ${h * 0.1} L${w * 0.98} ${h * 0.86} M${w * 0.4} ${h * 0.1} L${w * 0.6} ${h * 0.94} M${w * 0.4} ${h * 0.1} L${w * 0.02} ${h * 0.8}`;
      line(ctx, d, 4.8);
      line(ctx, d, 2.4, far ? '#b98328' : '#e0a63c');
    }
  }
};

/** Under the lace curtain: a striped nose, four short grey legs, and nothing else that one could swear to. */
const PRINCESS = {
  tall: 100,
  long: 1.16,
  deep: 0.62,
  legs: 0.4,
  neck: 0.2,
  leans: 72,
  head: 0.56,
  skull: 0.62,
  ears: 0.2,
  tail: 0.24,
  raised: 60,
  curl: 10,
  limb: 0.17,
};
const LACE = '#f6f1e2';

const princessSkin: DrawBone = (ctx, { id, box }, shows) => {
  const { w, h } = box;
  const { far, name } = partly(id);
  switch (name) {
    case 'thigh':
    case 'shin': {
      const d = soft(w, h, [
        [0, 0],
        [1, 0],
        [0.94, 0.5],
        [0.86, 1],
        [0.14, 1],
        [0.06, 0.5],
      ]);
      shape(ctx, d, '#5d5955', 2);
      if (far) shape(ctx, d, FAR, 0);
      return;
    }
    case 'foot':
      shape(
        ctx,
        soft(w, h, [
          [0, 0.2],
          [0.6, 0],
          [1.02, 0.6],
          [0.9, 0.96],
          [0.04, 0.96],
        ]),
        '#35312f',
        2,
      );
      line(ctx, `M${w * 0.98} ${h * 0.8} l6 3 M${w * 0.84} ${h * 0.86} l6 4`, 2, '#efe3c8');
      return;
    case 'tail':
      shape(
        ctx,
        soft(w, h, [
          [0, 0],
          [1, 0],
          [1.1, 0.6],
          [0.8, 1],
          [0.2, 1],
          [-0.1, 0.6],
        ]),
        '#8d8a84',
        2,
      );
      return;
    case 'tail-end':
      return;
    case 'neck':
      // Under the curtain.
      return;
    case 'body': {
      // It hangs over him nearly down to the ground, in scallops.
      const low = h * 1.14;
      let edge = '';
      for (let i = 0; i < 8; i++) edge += ` q${-w * 0.0675} ${h * 0.13} ${-w * 0.135} 0`;
      const all = `M${w * 0.02} ${h * 0.14} C${w * 0.3} ${-h * 0.14} ${w * 0.7} ${-h * 0.14} ${w * 0.96} ${h * 0.04} C${w * 1.06} ${h * 0.4} ${w * 1.05} ${h * 0.9} ${w * 1.04} ${low}${edge} C${-w * 0.08} ${h * 0.8} ${-w * 0.06} ${h * 0.4} ${w * 0.02} ${h * 0.14} Z`;
      shape(ctx, all, LACE, 0);
      inside(ctx, all, () => {
        for (const [x, y, turn] of [
          [0.16, 0.86, -0.2],
          [0.38, 0.66, 0.1],
          [0.6, 0.92, -0.1],
          [0.8, 0.6, 0.2],
          [0.94, 1.0, 0],
        ] as const)
          fern(ctx, w * x, h * y, h * 0.42, turn);
        line(ctx, `M${-w * 0.1} ${low - h * 0.06} H${w * 1.1}`, 1.6, '#c9bfa8');
        line(
          ctx,
          `M${w * 0.28} ${h * 0.1} C${w * 0.24} ${h * 0.5} ${w * 0.26} ${h * 0.9} ${w * 0.24} ${low} M${w * 0.7} ${h * 0.05} C${w * 0.72} ${h * 0.5} ${w * 0.7} ${h * 0.9} ${w * 0.72} ${low}`,
          1.3,
          '#c9bfa8',
        );
      });
      line(ctx, all, 2.3);
      return;
    }
    case 'jaw':
      shape(
        ctx,
        soft(w, h, [
          [0, 0],
          [0.9, 0.1],
          [0.9, 0.7],
          [0.4, 1],
          [0, 0.8],
        ]),
        '#efe9dc',
        1.8,
      );
      return;
    case 'head': {
      const all = soft(w, h, [
        [0, 0.02],
        [0.36, -0.04],
        [0.7, 0.28],
        [0.98, 0.5],
        [1.0, 0.86],
        [0.6, 1.0],
        [0.2, 1.06],
        [-0.06, 0.6],
      ]);
      shape(ctx, all, '#f3eee0', 0);
      inside(ctx, all, () =>
        shape(
          ctx,
          `M${-w * 0.1} ${h * 0.2} C${w * 0.3} ${h * 0.12} ${w * 0.6} ${h * 0.4} ${w * 0.86} ${h * 0.6} L${w * 0.84} ${h * 0.78} C${w * 0.6} ${h * 0.74} ${w * 0.3} ${h * 0.7} ${-w * 0.1} ${h * 0.74} Z`,
          '#2b2628',
          0,
        ),
      );
      line(ctx, all, 2.2);
      shape(ctx, `M${w * 0.95} ${h * 0.46} a${w * 0.07} ${w * 0.06} 0 1 0 0.1 0 Z`, INK, 0);
      // The curtain comes down over the back of the head, and has a garland of small flowers.
      const hood = `M${-w * 0.16} ${-h * 0.06} C${w * 0.1} ${-h * 0.34} ${w * 0.4} ${-h * 0.16} ${w * 0.46} ${h * 0.06} C${w * 0.36} ${h * 0.4} ${w * 0.3} ${h * 0.8} ${w * 0.32} ${h * 1.2} L${-w * 0.36} ${h * 1.3} C${-w * 0.3} ${h * 0.7} ${-w * 0.3} ${h * 0.2} ${-w * 0.16} ${-h * 0.06} Z`;
      shape(ctx, hood, LACE, 2.2);
      fern(ctx, w * 0.02, h * 1.1, h * 0.8, 0.1);
      line(
        ctx,
        `M${w * 0.4} ${h * 0.12} C${w * 0.3} ${h * 0.5} ${w * 0.24} ${h * 0.8} ${w * 0.26} ${h * 1.16}`,
        1.4,
        '#c9bfa8',
      );
      return;
    }
    case 'eyes':
      if (shows === 'shut')
        line(ctx, `M${w * 0.28} ${h * 0.5} q${w * 0.22} ${h * 0.2} ${w * 0.44} 0`, 2, '#f3eee0');
      else {
        shape(
          ctx,
          `M${w * 0.5} ${h * 0.34} a${w * 0.16} ${w * 0.16} 0 1 0 0.1 0 Z`,
          '#1d1a17',
          1.4,
          '#f3eee0',
        );
        shape(ctx, `M${w * 0.54} ${h * 0.4} a2 2 0 1 0 0.1 0 Z`, '#ffffff', 0);
      }
      return;
    default:
      // The ears are under it.
      return;
  }
};

const roomy = (body: Body, room: number): Body => eachBone(body, (bone) => ({ ...bone, room }));

export const beastBodies: Record<string, Body> = {
  horse: roomy(beast(HORSE), 30),
  knight: eachBone(riding(peopleBodies.george as Body, beast(HORSE)), (bone) => ({
    ...bone,
    room: bone.id === 'rider-near-hand' ? 330 : 46,
  })),
  // The curtain hangs over the legs on both sides.
  princess: eachBone(roomy(beast(PRINCESS), 26), (bone) =>
    /near-.*(thigh|shin|foot)/.test(bone.id) ? { ...bone, front: 7.2 } : bone,
  ),
  hen: roomy(bird(HEN), 14),
};
export const beastSkins: Record<string, DrawBone> = {
  horse: horseSkin,
  knight: knightSkin,
  princess: princessSkin,
  hen: henSkin,
};
