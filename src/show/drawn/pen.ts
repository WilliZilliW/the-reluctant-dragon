import type { Paint } from '../../engine/view/look';

/** The few strokes that everything is drawn with that a painter paints over. */
export type Ctx = CanvasRenderingContext2D;

export const INK = '#2e2a30';
export const BROWN = '#4a3a30';

/** A shape out of the letters of an SVG path, filled, and with a line round it. */
export function shape(ctx: Ctx, d: string, colour: string, line = 2.4, ink = INK): void {
  const path = new Path2D(d);
  ctx.fillStyle = colour;
  ctx.fill(path);
  if (line > 0) stroke(ctx, path, line, ink);
}

/** Only a line. */
export function line(ctx: Ctx, d: string, width = 2, ink = INK): void {
  stroke(ctx, new Path2D(d), width, ink);
}

function stroke(ctx: Ctx, path: Path2D, width: number, ink: string): void {
  ctx.strokeStyle = ink;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(path);
}

/** Whatever is drawn in it stays inside a shape. */
export function inside(ctx: Ctx, d: string, draw: () => void): void {
  ctx.save();
  ctx.clip(new Path2D(d));
  draw();
  ctx.restore();
}

/** The same numbers every time, so that the drawing is always the same. */
export function dice(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
}

export function flat(
  ctx: Ctx,
  d: string,
  from: [number, number, string],
  to: [number, number, string],
): void {
  const colours = ctx.createLinearGradient(from[0], from[1], to[0], to[1]);
  colours.addColorStop(0, from[2]);
  colours.addColorStop(1, to[2]);
  ctx.fillStyle = colours;
  ctx.fill(new Path2D(d));
}

/** Without a hard edge, or the painter makes a piece of paper of it. */
export function softly(ctx: Ctx, by: number, draw: () => void): void {
  ctx.save();
  ctx.filter = `blur(${by}px)`;
  draw();
  ctx.restore();
}

/** A round tree or bush. No two are the same, and its foot is in the grass and not on a line. */
export function bush(ctx: Ctx, x: number, y: number, r: number, light: string, dark: string, ink = 0): void {
  const roll = dice(Math.round(Math.abs(x) * 31 + y * 17 + r) + 1);
  const by = () => r * (0.82 + roll() * 0.36);
  const [a, b, c, e, f] = [by(), by(), by(), by(), by()] as [number, number, number, number, number];
  const top = `M${x - r} ${y} C${x - a * 1.3} ${y - b * 0.7} ${x - c * 0.8} ${y - a * 1.4} ${x - e * 0.2} ${y - a * 1.3} C${x + c * 0.3} ${y - e * 1.8} ${x + f * 1.1} ${y - b * 1.2} ${x + r} ${y - f * 0.6} C${x + b * 1.3} ${y - a * 0.2} ${x + r} ${y + r * 0.1} ${x + r * 0.8} ${y}`;
  const d = `${top} C${x + r * 0.4} ${y + r * 0.13} ${x - r * 0.5} ${y + r * 0.16} ${x - r} ${y} Z`;
  shape(ctx, d, light, 0);
  inside(ctx, d, () => {
    shape(
      ctx,
      `M${x + r * 0.1} ${y - r * 2} C${x + c * 0.5} ${y - r} ${x} ${y - e * 0.4} ${x - r} ${y - r * 0.1} L${x + r * 2} ${y + r} L${x + r * 2} ${y - r * 2} Z`,
      dark,
      0,
    );
  });
  if (ink <= 0) return;
  line(ctx, top, ink, BROWN);
  for (let i = 0; i < 9; i++) {
    const at = x + (roll() * 2.2 - 1.1) * r;
    line(
      ctx,
      `M${at} ${y + r * 0.16} q-1 ${-r * 0.16} ${(roll() - 0.5) * r * 0.24} ${-r * (0.2 + roll() * 0.16)}`,
      ink,
      i % 2 ? light : dark,
    );
  }
}

/** Another light on the same ground. */
export const lit =
  (filter: string, paints: Paint[]): Paint =>
  (ctx) => {
    const { width, height } = ctx.canvas;
    const apart = document.createElement('canvas');
    apart.width = width;
    apart.height = height;
    const on = apart.getContext('2d') as Ctx;
    on.setTransform(ctx.getTransform());
    for (const paint of paints) {
      on.save();
      paint(on);
      on.restore();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.filter = filter;
    ctx.drawImage(apart, 0, 0);
  };

export const OAK = '#7a5233';
export const OAK_DARK = '#54361f';
export const OAK_LIGHT = '#a87a4c';

/** A piece of wood with its grain. */
export function plank(ctx: Ctx, x: number, y: number, w: number, h: number, colour = OAK, width = 2.4): void {
  const d = `M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`;
  shape(ctx, d, colour, 0);
  inside(ctx, d, () => {
    const roll = dice(Math.round(x * 7 + y * 13 + w));
    const along = w > h;
    const long = along ? w : h;
    for (let i = 0; i < Math.max(2, (along ? h : w) / 11); i++) {
      const at = roll() * (along ? h : w);
      const from = roll() * long * 0.5;
      const to = from + long * (0.3 + roll() * 0.5);
      const bend = (roll() - 0.5) * 6;
      line(
        ctx,
        along
          ? `M${x + from} ${y + at} Q${x + (from + to) / 2} ${y + at + bend} ${x + to} ${y + at}`
          : `M${x + at} ${y + from} Q${x + at + bend} ${y + (from + to) / 2} ${x + at} ${y + to}`,
        1.2,
        'rgb(50 30 16 / 45%)',
      );
    }
  });
  if (width > 0) line(ctx, d, width);
}

/** A leaf of fern, as it is on the curtain of lace. */
export const fern = (
  ctx: Ctx,
  x: number,
  y: number,
  long: number,
  turn: number,
  colour = '#aeb7a6',
  width = 1.3,
) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  let d = `M0 0 V${-long}`;
  for (let i = 1; i < 6; i++) {
    const at = -(long * i) / 6;
    const out = long * 0.26 * (1 - i / 8);
    d += ` M0 ${at} l${-out} ${-out * 0.7} M0 ${at} l${out} ${-out * 0.7}`;
  }
  line(ctx, d, width, colour);
  ctx.restore();
};

/** Smoke that rolls along: many soft clouds, grey below and light above, and the wind has torn its edge. */
export function billows(
  ctx: Ctx,
  puffs: [x: number, y: number, r: number][],
  under: string,
  over: string,
  /** How soft the rims are: less for something small. */
  soft = 1,
): void {
  softly(ctx, 13 * soft, () => {
    for (const [x, y, r] of puffs) {
      ctx.fillStyle = under;
      ctx.beginPath();
      ctx.ellipse(x, y + r * 0.2, r * 1.4, r * 0.86, 0, 0, 7);
      ctx.fill();
    }
  });
  softly(ctx, 9 * soft, () => {
    const roll = dice(37);
    for (const [x, y, r] of puffs) {
      ctx.fillStyle = over;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        const [dx, dy, by] = [(roll() - 0.6) * r * 1.3, -r * (0.1 + roll() * 0.4), 0.34 + roll() * 0.34];
        ctx.ellipse(x + dx, y + dy, r * by * 1.25, r * by * 0.8, 0, 0, 7);
        ctx.fill();
      }
    }
  });
}

/** Smoke that goes up from a chimney or a heap: narrow and dense below, wide and nearly nothing above. */
export function smokeFrom(ctx: Ctx, x: number, y: number, high: number, wide: number, seed = 3): void {
  const roll = dice(seed);
  const turn = roll() * 6;
  softly(ctx, Math.max(1, wide * 0.09), () => {
    const COUNT = Math.round(high / Math.max(1.5, wide * 0.1));
    for (let i = 0; i < COUNT; i++) {
      const t = i / COUNT;
      const r = wide * (0.13 + 0.37 * t);
      const out = Math.sin(turn + t * 5) * wide * 0.5 * t + (roll() - 0.5) * r * 0.5;
      ctx.fillStyle = `rgb(${i % 3 ? '244 244 242' : '214 216 220'} / ${Math.round(34 * (1 - t) ** 1.3)}%)`;
      ctx.beginPath();
      ctx.ellipse(x + out, y - high * t, r, r * 0.8, 0, 0, 7);
      ctx.fill();
    }
  });
}

/** A frond of bracken that grows from one point, bends over another and hangs down to a third. */
export function bracken(
  ctx: Ctx,
  [ax, ay]: [number, number],
  [bx, by]: [number, number],
  [cx, cy]: [number, number],
  wide: number,
  colour: string,
  ink = '#22351f',
): void {
  const at = (t: number) =>
    [
      (1 - t) ** 2 * ax + 2 * t * (1 - t) * bx + t * t * cx,
      (1 - t) ** 2 * ay + 2 * t * (1 - t) * by + t * t * cy,
    ] as const;
  const COUNT = 13;
  for (let i = 1; i <= COUNT; i++) {
    const t = i / (COUNT + 1);
    const [[x, y], [nx, ny]] = [at(t), at(t + 0.02)];
    const along = Math.atan2(ny - y, nx - x);
    // Widest a little above the foot, and nothing at the tip.
    const long = wide * Math.min(t * 5, 1) * (1 - t * 0.86);
    for (const side of [1, -1]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(along + side * 1.05);
      shape(
        ctx,
        `M0 -2 C${long * 0.3} ${-long * 0.2} ${long * 0.75} ${-long * 0.13} ${long} 0 C${long * 0.7} ${long * 0.13} ${long * 0.3} ${long * 0.18} 0 2 Z`,
        colour,
        1.1,
        ink,
      );
      ctx.restore();
    }
  }
  line(ctx, `M${ax} ${ay} Q${bx} ${by} ${cx} ${cy}`, 2, '#5a4326');
}

/**
 * A loose heap of straw on a spot of the ground: every straw slides down from the top, and those at the edge stick out. Light
 * ones lie over dark ones, and none has a line round it: with one they are noodles.
 */
export function strawOn(
  ctx: Ctx,
  [x, y]: readonly [number, number],
  wide: number,
  high: number,
  count = 520,
): void {
  // Smaller than the heap, so that nothing is seen of it but the ends of the straws.
  const at = (dx: number, dy: number) => `${x + dx * 0.88 * wide} ${y + dy * 0.94 * high}`;
  shape(
    ctx,
    `M${at(-116, 0.02)} C${at(-96, -0.17)} ${at(-84, -0.49)} ${at(-56, -0.66)} C${at(-40, -0.9)} ${at(-14, -0.86)} ${at(2, -1)} C${at(26, -0.98)} ${at(34, -0.76)} ${at(58, -0.61)} C${at(84, -0.49)} ${at(92, -0.15)} ${at(118, 0.02)} C${at(60, 0.12)} ${at(-60, 0.12)} ${at(-116, 0.02)} Z`,
    '#a97f33',
    0,
  );
  const roll = dice(61);
  const uneven = dice(17);
  for (let i = 0; i < count; i++) {
    // From behind to the front, so that the lower ones lie over the upper ones.
    const t = (i + roll()) / count;
    const out = (14 + 98 * t ** 0.8) * wide;
    const side = roll() * 2 - 1;
    const [px, py] = [x + side * out, y - high * (1 - t) + Math.abs(side) * 9 * (1 - t)];
    const long = 22 + roll() * 26;
    const turn = Math.PI / 2 - side * 1 + (roll() - 0.5) * 1.2;
    // It lies on the ground in a bow, nearest to us in the middle, and no two straws end at the same height.
    const ends = y + 3 + 13 * (1 - side * side) * wide + (uneven() - 0.5) * 12;
    const [ex, ey] = [px + Math.cos(turn) * long, Math.min(py + Math.sin(turn) * long * 0.62, ends)];
    line(
      ctx,
      `M${px} ${py} Q${(px + ex) / 2 + side * 5} ${(py + ey) / 2 - 5} ${ex} ${ey}`,
      1.5 + roll() * 0.9,
      ['#7d5a22', '#f3d98a', '#d9b050', '#94702c', '#ecc968', '#c08f35'][i % 6] as string,
    );
  }
}
