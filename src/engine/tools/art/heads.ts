import { apartFrom, type Lab } from '../../core/colour';
import { headIn, headParts, poseOf, type Shot } from '../../core/film';
import type { DrawnPuppet } from '../../view/figures';
import { stamp } from '../../view/plain';
import { blurred, boundsOf, canvasOf, labAt, pixelsOf } from './paint-over';

/**
 * A painted figure is cut in two at the neck, so that every one of its faces can be put on every one of its positions. The
 * painter moves things a little, so where the head goes is looked up in the painting and not in the drawing.
 */

/** Something that has been cut out, and the point in it that is the joint. */
export interface Piece {
  source: HTMLCanvasElement;
  joint: [x: number, y: number];
  /** Pixels for one unit. */
  density: number;
}

/** How far every pixel is from the nearest one with something in it. */
export function farFrom(canvas: HTMLCanvasElement): Float32Array {
  const { width: w, height: h } = canvas;
  const pixels = pixelsOf(canvas);
  const far = Float32Array.from({ length: w * h }, (_, i) => ((pixels[i * 4 + 3] as number) > 128 ? 0 : 1e6));
  const look = (i: number, x: number, y: number, way: 1 | -1) => {
    const from = (dx: number, dy: number, more: number) => {
      if (x + dx < 0 || x + dx >= w || y + dy < 0 || y + dy >= h) return;
      far[i] = Math.min(far[i] as number, (far[i + dy * w + dx] as number) + more);
    };
    from(-way, 0, 1);
    from(0, -way, 1);
    from(-way, -way, Math.SQRT2);
    from(way, -way, Math.SQRT2);
  };
  for (let i = 0; i < far.length; i++) look(i, i % w, Math.floor(i / w), 1);
  for (let i = far.length - 1; i >= 0; i--) look(i, i % w, Math.floor(i / w), -1);
  return far;
}

/** The head and the rest of a painted figure. A hand before the face stays with the rest. Nothing for whoever has no head. */
export function inTwo(
  puppet: DrawnPuppet,
  shot: Shot,
  { source, joint, density }: Piece,
): { head: Piece; body: HTMLCanvasElement; turn: number; at: [number, number] } | undefined {
  const held = headIn(puppet, shot);
  if (!held) return undefined;
  const { width: w, height: h } = source;
  const { seen, pose } = poseOf(puppet, shot);
  const mine = headParts(seen);
  const [head, rest] = [true, false].map((which) =>
    farFrom(
      canvasOf(w, h, (ctx) =>
        stamp(ctx, seen as DrawnPuppet, pose, ...joint, density, (part) =>
          mine.has(part) === which ? 'source-over' : 'destination-out',
        ),
      ),
    ),
  ) as [Float32Array, Float32Array];
  const neck: [number, number] = [joint[0] + held.at[0] * density, joint[1] + held.at[1] * density];
  const angle = (held.turn * Math.PI) / 180;
  const belongs = canvasOf(w, h, (ctx) => {
    const data = ctx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      // Whatever is below the joint is the collar, also where the drawing has the neck in front of it.
      const [dx, dy] = [(i % w) - neck[0], Math.floor(i / w) - neck[1]];
      const above = dx * Math.sin(angle) - dy * Math.cos(angle);
      data.data[i * 4 + 3] = above > 0 && (head[i] as number) < (rest[i] as number) ? 255 : 0;
    }
    ctx.putImageData(data, 0, 0);
  });
  const soft = pixelsOf(blurred(belongs, 1));
  const share = (part: (soft: number) => number) =>
    canvasOf(w, h, (ctx) => {
      ctx.drawImage(source, 0, 0);
      const data = ctx.getImageData(0, 0, w, h);
      for (let i = 3; i < data.data.length; i += 4)
        data.data[i] = (data.data[i] as number) * part((soft[i] as number) / 255);
      ctx.putImageData(data, 0, 0);
    });
  return {
    // It lies behind the rest, and reaches a little under it.
    head: { source: share((part) => (part > 0.02 ? 1 : 0)), joint: neck, density },
    body: share((part) => 1 - part),
    ...held,
  };
}

/** A piece on a small square, with its joint always at the same point. */
function seenAt(
  { source, joint, density }: Piece,
  side: number,
  by: number,
  turn: number,
): (Lab | undefined)[] {
  const pixels = pixelsOf(
    canvasOf(side, side, (ctx) => {
      ctx.translate(side / 2, side * 0.8);
      ctx.rotate((turn * Math.PI) / 180);
      ctx.scale(by / density, by / density);
      ctx.drawImage(source, -joint[0], -joint[1]);
    }),
  );
  return Array.from({ length: side * side }, (_, i) =>
    (pixels[i * 4 + 3] as number) > 128 ? labAt(pixels, i * 4) : undefined,
  );
}

/** What is only in one of them counts as much as two colours that have nothing to do with each other. */
const STRANGE = 60;

/** How far two pictures are from each other when the second one is moved. */
function apart(
  goal: (Lab | undefined)[],
  one: (Lab | undefined)[],
  side: number,
  dx: number,
  dy: number,
): number {
  let [sum, count] = [0, 0];
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const [fx, fy] = [x - dx, y - dy];
      const a = goal[y * side + x];
      const b = fx < 0 || fy < 0 || fx >= side || fy >= side ? undefined : one[fy * side + fx];
      if (!a && !b) continue;
      count++;
      sum += a && b ? Math.min(apartFrom(a, b), STRANGE) : STRANGE;
    }
  return sum / Math.max(count, 1);
}

export interface Fit {
  /** How far it has to be moved, in units. */
  by: [x: number, y: number];
  /** How much larger it has to be. */
  size: number;
  /** What is still different. 0 is the same, and more than 25 is somebody else. */
  apart: number;
}

/** Where one painting of a head fits best on another one of the same head. */
export function fitted(goal: Piece, one: Piece, turn = 0, sizes: number[] = [1]): Fit {
  const bounds = boundsOf(goal.source);
  if (!bounds) throw new Error('There is no head');
  const tall = Math.max(bounds[2], bounds[3]) / goal.density;
  let best: Fit = { by: [0, 0], size: 1, apart: Number.POSITIVE_INFINITY };
  // First roughly and far, and then exactly.
  for (const [side, reach, all] of [
    [56, 9, sizes],
    [180, 5, undefined],
  ] as const) {
    const by = (side * 0.6) / tall;
    const target = seenAt(goal, side, by, 0);
    const from = best;
    for (const size of all ?? [from.size]) {
      const piece = seenAt({ ...one, density: one.density / size }, side, by, turn);
      const [cx, cy] = from.by.map((units) => Math.round(units * by)) as [number, number];
      for (let dy = cy - reach; dy <= cy + reach; dy++)
        for (let dx = cx - reach; dx <= cx + reach; dx++) {
          const now = apart(target, piece, side, dx, dy);
          if (now < best.apart || (all === undefined && best === from))
            best = { by: [dx / by, dy / by], size, apart: now };
        }
    }
  }
  return best;
}
