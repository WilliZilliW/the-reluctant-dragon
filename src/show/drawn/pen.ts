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

/** A round tree or bush. */
export function bush(ctx: Ctx, x: number, y: number, r: number, light: string, dark: string, ink = 0): void {
  const d = `M${x - r} ${y} C${x - r * 1.3} ${y - r * 0.7} ${x - r * 0.8} ${y - r * 1.4} ${x - r * 0.2} ${y - r * 1.3} C${x + r * 0.3} ${y - r * 1.8} ${x + r * 1.1} ${y - r * 1.2} ${x + r} ${y - r * 0.6} C${x + r * 1.3} ${y - r * 0.2} ${x + r} ${y + r * 0.1} ${x + r * 0.8} ${y} Z`;
  shape(ctx, d, light, 0);
  inside(ctx, d, () => {
    shape(
      ctx,
      `M${x + r * 0.1} ${y - r * 2} C${x + r * 0.5} ${y - r} ${x} ${y - r * 0.4} ${x - r} ${y - r * 0.1} L${x + r * 2} ${y + r} L${x + r * 2} ${y - r * 2} Z`,
      dark,
      0,
    );
  });
  if (ink > 0) line(ctx, d, ink, BROWN);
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
