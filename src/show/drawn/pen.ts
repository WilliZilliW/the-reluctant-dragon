/** The few strokes that everything is drawn with that a painter paints over. */
export type Ctx = CanvasRenderingContext2D;

export const INK = '#2e2a30';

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
