import { apartFrom, type Lab } from '../../core/colour';
import { headIn, headParts, poseOf, type Shot } from '../../core/film';
import type { DrawnPuppet } from '../../view/figures';
import { stamp } from '../../view/plain';
import { blurred, boundsOf, canvasOf, flood, labAt, pixelsOf } from './paint-over';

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
  // Once down and once up. This runs over millions of points, so it is written out.
  const nearer = (i: number, from: number, more: number) => {
    const one = (far[from] as number) + more;
    if (one < (far[i] as number)) far[i] = one;
  };
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i++) {
      if (far[i] === 0) continue;
      if (x > 0) nearer(i, i - 1, 1);
      if (y === 0) continue;
      nearer(i, i - w, 1);
      if (x > 0) nearer(i, i - w - 1, Math.SQRT2);
      if (x < w - 1) nearer(i, i - w + 1, Math.SQRT2);
    }
  for (let y = h - 1, i = w * h - 1; y >= 0; y--)
    for (let x = w - 1; x >= 0; x--, i--) {
      if (far[i] === 0) continue;
      if (x < w - 1) nearer(i, i + 1, 1);
      if (y === h - 1) continue;
      nearer(i, i + w, 1);
      if (x < w - 1) nearer(i, i + w + 1, Math.SQRT2);
      if (x > 0) nearer(i, i + w - 1, Math.SQRT2);
    }
  return far;
}

/** A painted collar can stand this much higher than the drawn one, as a part of the height of the figure. */
const COLLAR = 0.05;
/** As far as this from the neck it is looked up which colours the head has there, and which the clothes. */
const ROUND_NECK = 0.1;

/**
 * Which points round the neck belong to the head. The drawing alone does not tell: a painter lets the collar stand higher,
 * and a piece of it would nod with the head and leave a gap in the coat. So where both are near, the colour decides: that of
 * what is surely head, or that of what is surely not. Where both have the same one, as a tree has, the drawing decides.
 */
function byColour(
  pixels: Uint8ClampedArray,
  [w, h]: [number, number],
  [head, rest]: [Float32Array, Float32Array],
  above: (i: number) => number,
  toNeck: (i: number) => number,
  tall: number,
): Uint8Array {
  const [room, round] = [COLLAR * tall, ROUND_NECK * tall];
  const full = (i: number) => (pixels[i * 4 + 3] as number) > 128;
  const isUnsure = (i: number) =>
    above(i) > 0 && (head[i] as number) < room && (rest[i] as number) < room && full(i);
  const counts = [new Map<string, number>(), new Map<string, number>()] as const;
  const all = [0, 0] as [number, number];
  const cellOf = (i: number) => labAt(pixels, i * 4).map((c) => Math.round(c / 7));
  const near: number[] = [];
  for (let i = 0; i < w * h; i++) {
    if (!full(i) || toNeck(i) > round) continue;
    if (isUnsure(i)) {
      near.push(i);
      continue;
    }
    const which = above(i) > 0 && (head[i] as number) < (rest[i] as number) ? 0 : 1;
    // Only what the drawing has there as well is certain.
    if (((which === 0 ? head : rest)[i] as number) > 0) continue;
    const cell = cellOf(i).join();
    counts[which].set(cell, (counts[which].get(cell) ?? 0) + 1);
    all[which]++;
  }
  const belongs = Uint8Array.from({ length: w * h }, (_, i) =>
    Number(above(i) > 0 && (head[i] as number) < (rest[i] as number)),
  );
  if (all[0] < 50 || all[1] < 50) return belongs;
  /** How much of the head, or of the rest, has about this colour. */
  const partOf = (which: 0 | 1, [a, b, c]: number[]) => {
    let sum = 0;
    for (const x of [-1, 0, 1])
      for (const y of [-1, 0, 1])
        for (const z of [-1, 0, 1])
          sum += counts[which].get(`${(a as number) + x},${(b as number) + y},${(c as number) + z}`) ?? 0;
    return sum / all[which] + 0.002;
  };
  const says = new Float32Array(w * h);
  for (const i of near) {
    const cell = cellOf(i);
    const colour = Math.log(partOf(0, cell) / partOf(1, cell));
    says[i] = colour + (((rest[i] as number) - (head[i] as number)) / room) * 1.2;
  }
  // One point alone can be anything. So those round it are asked too.
  const wide = Math.max(Math.round(tall * 0.006), 1);
  const isNear = new Set(near);
  const ofHead = new Uint8Array(belongs);
  for (const i of near) {
    let sum = 0;
    for (let y = -wide; y <= wide; y++)
      for (let x = -wide; x <= wide; x++) if (isNear.has(i + y * w + x)) sum += says[i + y * w + x] as number;
    ofHead[i] = Number(sum > 0);
  }
  // Whatever does not hang together with its own side is a light on the cloth, or a shadow on the skin.
  const sure = (which: number) =>
    (function* () {
      for (let i = 0; i < w * h; i++) if (full(i) && !isNear.has(i) && belongs[i] === which) yield i;
    })();
  const [mine, others] = [1, 0].map((which) =>
    flood(w, h, sure(which), (i) => full(i) && ofHead[i] === which),
  ) as [Uint8Array, Uint8Array];
  for (const i of near) {
    if (ofHead[i] && !mine[i]) ofHead[i] = 0;
    else if (!ofHead[i] && !others[i]) ofHead[i] = 1;
  }
  return ofHead;
}

/** So far a head goes on under the clothes, as a part of the height of the figure. Whoever nods shows no gap then. */
const UNDER = 0.015;

/** A head that goes on under the rest of the figure, with the colours that it has at its edge. */
function reaching(head: HTMLCanvasElement, whole: HTMLCanvasElement, far: number): HTMLCanvasElement {
  const { width: w, height: h } = head;
  const covered = pixelsOf(whole);
  return canvasOf(w, h, (ctx) => {
    ctx.drawImage(head, 0, 0);
    const data = ctx.getImageData(0, 0, w, h);
    const to = data.data;
    const has = (i: number) => (to[i * 4 + 3] as number) > 200;
    let edge = Array.from({ length: w * h }, (_, i) => i).filter(has);
    for (let step = 0; step < far && edge.length > 0; step++) {
      const next: number[] = [];
      for (const i of edge)
        for (const n of [i % w > 0 ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w]) {
          if (n < 0 || n >= w * h || has(n) || (covered[n * 4 + 3] as number) < 250) continue;
          to.set(to.subarray(i * 4, i * 4 + 4), n * 4);
          to[n * 4 + 3] = 255;
          next.push(n);
        }
      edge = next;
    }
    ctx.putImageData(data, 0, 0);
  });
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
  const from = (i: number): [number, number] => [(i % w) - neck[0], Math.floor(i / w) - neck[1]];
  // Whatever is below the joint is the collar, also where the drawing has the neck in front of it.
  const above = (i: number) => {
    const [dx, dy] = from(i);
    return dx * Math.sin(angle) - dy * Math.cos(angle);
  };
  const toNeck = (i: number) => Math.hypot(...from(i));
  const mineOf = byColour(pixelsOf(source), [w, h], [head, rest], above, toNeck, puppet.tall * density);
  const belongs = canvasOf(w, h, (ctx) => {
    const data = ctx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) data.data[i * 4 + 3] = mineOf[i] ? 255 : 0;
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
    head: {
      source: reaching(
        share((part) => (part > 0.5 ? 1 : 0)),
        source,
        UNDER * puppet.tall * density,
      ),
      joint: neck,
      density,
    },
    // Solid up to the edge, or one looks through both of them there.
    body: share((part) => Math.min((1 - part) * 2, 1)),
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
