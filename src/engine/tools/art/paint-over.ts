import { apartFrom, fromLab, type Lab, toLab } from '../../core/colour';

/** What is done to a painting before it is cut: pixels in, pixels out. */

export type Ctx = CanvasRenderingContext2D;

export function canvasOf(w: number, h: number, draw?: (ctx: Ctx) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w);
  canvas.height = Math.round(h);
  const ctx = canvas.getContext('2d', { willReadFrequently: true }) as Ctx;
  ctx.imageSmoothingQuality = 'high';
  draw?.(ctx);
  return canvas;
}

export const pixelsOf = (canvas: HTMLCanvasElement): Uint8ClampedArray =>
  (canvas.getContext('2d') as Ctx).getImageData(0, 0, canvas.width, canvas.height).data;

export const inSize = (image: CanvasImageSource, w: number, h: number): HTMLCanvasElement =>
  canvasOf(w, h, (ctx) => ctx.drawImage(image, 0, 0, w, h));

/** Only what is inside the outline. What is not there has no weight when it is blurred. */
export const inside = (image: HTMLCanvasElement, mask: HTMLCanvasElement): HTMLCanvasElement =>
  canvasOf(image.width, image.height, (ctx) => {
    ctx.drawImage(mask, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(image, 0, 0);
  });

export const blurred = (image: HTMLCanvasElement, by: number): HTMLCanvasElement =>
  canvasOf(image.width, image.height, (ctx) => {
    ctx.filter = `blur(${by}px)`;
    // Without this the edge of the picture would grow dark.
    ctx.drawImage(image, 0, 0);
  });

export const labAt = (pixels: Uint8ClampedArray, i: number): Lab =>
  toLab(pixels[i] as number, pixels[i + 1] as number, pixels[i + 2] as number);

/**
 * Painters have favourite colours. In broad strokes the colours go back to those of the drawing, by `keep` of the way,
 * and everything finer than `spread` stays as it was painted.
 */
export function recoloured(
  painting: HTMLCanvasElement,
  drawing: HTMLCanvasElement,
  spread: number,
  keep: number,
): HTMLCanvasElement {
  const { width, height } = painting;
  return canvasOf(width, height, (ctx) => {
    ctx.drawImage(painting, 0, 0);
    const data = ctx.getImageData(0, 0, width, height);
    const [broad, goal] = [painting, drawing].map((one) => pixelsOf(blurred(one, spread))) as [
      Uint8ClampedArray,
      Uint8ClampedArray,
    ];
    for (let i = 0; i < data.data.length; i += 4) {
      if (data.data[i + 3] === 0) continue;
      const [now, there, wanted] = [labAt(data.data, i), labAt(broad, i), labAt(goal, i)];
      const by = [keep * 0.65, keep, keep];
      const [r, g, b] = fromLab(
        now.map((c, n) => c + ((wanted[n] ?? 0) - (there[n] ?? 0)) * (by[n] ?? 0)) as Lab,
      );
      data.data[i] = r;
      data.data[i + 1] = g;
      data.data[i + 2] = b;
    }
    ctx.putImageData(data, 0, 0);
  });
}

/** The outline a little further in and softer, so that no paper is left round what is cut out. */
export function edged(mask: HTMLCanvasElement, by = 1): HTMLCanvasElement {
  const { width, height } = mask;
  const soft = pixelsOf(blurred(mask, by));
  return canvasOf(width, height, (ctx) => {
    const data = ctx.createImageData(width, height);
    for (let i = 3; i < data.data.length; i += 4)
      data.data[i] = Math.min(Math.max(((soft[i] as number) / 255 - 0.45) / 0.5, 0), 1) * 255;
    ctx.putImageData(data, 0, 0);
  });
}

/** The smallest box round everything that is drawn. */
export function boundsOf(canvas: HTMLCanvasElement): [number, number, number, number] | undefined {
  const pixels = pixelsOf(canvas);
  const { width, height } = canvas;
  let [left, top, right, bottom] = [width, height, -1, -1];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if ((pixels[(y * width + x) * 4 + 3] as number) > 5) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = y;
      }
  return right < 0 ? undefined : [left, top, right - left + 1, bottom - top + 1];
}

/** To the size at which it is shown. What gets soft on the way is sharpened a little. */
export function larger(image: HTMLCanvasElement, w: number, h: number, sharpen = 0.6): HTMLCanvasElement {
  const big = inSize(image, w, h);
  if (w <= image.width) return big;
  const soft = pixelsOf(blurred(big, 1.6));
  return canvasOf(w, h, (ctx) => {
    ctx.drawImage(big, 0, 0);
    const data = ctx.getImageData(0, 0, big.width, big.height);
    // The outermost pixels have nothing beside them to be compared with.
    for (let i = 0; i < data.data.length; i++)
      if (i % 4 !== 3 && soft[i - (i % 4) + 3] === 255)
        data.data[i] = (data.data[i] as number) + ((data.data[i] as number) - (soft[i] as number)) * sharpen;
    ctx.putImageData(data, 0, 0);
  });
}

export interface PartLook {
  /** The colour on the average, in the drawing and in the painting. */
  drawn: Lab;
  painted: Lab;
  /** The part of it that is still bare paper, and how much of what is just outside has been painted. */
  bare: number;
  spilt: number;
}

/** Compares one part of a sheet with what was asked for. */
export function lookAt(
  box: { x: number; y: number; w: number; h: number },
  painting: HTMLCanvasElement,
  drawing: HTMLCanvasElement,
  mask: HTMLCanvasElement,
  paper: Lab,
): PartLook {
  // A little more than the part itself, to see what is round it.
  const edge = 6;
  const [x, y] = [Math.max(box.x - edge, 0), Math.max(box.y - edge, 0)];
  const [w, h] = [box.w + 2 * edge, box.h + 2 * edge];
  const take = (canvas: HTMLCanvasElement) => (canvas.getContext('2d') as Ctx).getImageData(x, y, w, h).data;
  const [was, is, there] = [take(drawing), take(painting), take(mask)];
  const near = pixelsOf(
    blurred(
      canvasOf(w, h, (ctx) => ctx.drawImage(mask, -x, -y)),
      2,
    ),
  );
  const [drawn, painted]: [Lab, Lab] = [
    [0, 0, 0],
    [0, 0, 0],
  ];
  let [count, bare, around, spilt] = [0, 0, 0, 0];
  for (let i = 0; i < is.length; i += 4) {
    const solid = there[i + 3] as number;
    if (solid > 230) {
      const [a, b] = [labAt(was, i), labAt(is, i)];
      for (const n of [0, 1, 2] as const) {
        drawn[n] += a[n];
        painted[n] += b[n];
      }
      count++;
      if (apartFrom(b, paper) < 7 && apartFrom(a, paper) > 14) bare++;
    } else if (solid === 0 && (near[i + 3] as number) > 4 && (near[i + 3] as number) < 60) {
      around++;
      if (apartFrom(labAt(is, i), paper) > 20) spilt++;
    }
  }
  const mean = (sum: Lab): Lab => sum.map((c) => c / Math.max(count, 1)) as Lab;
  return {
    drawn: mean(drawn),
    painted: mean(painted),
    bare: bare / Math.max(count, 1),
    spilt: spilt / Math.max(around, 1),
  };
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The colour of the bare paper round something, as it came out. Painters do not keep to the exact one. */
function paperRound(pixels: Uint8ClampedArray, mask: Uint8ClampedArray): Lab {
  const found: Lab[] = [];
  for (let i = 0; i < pixels.length; i += 4 * 7)
    if ((mask[i + 3] as number) === 0) found.push(labAt(pixels, i));
  const middle = (n: 0 | 1 | 2): number => {
    const sorted = found.map((c) => c[n]).sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)] ?? 0;
  };
  return [middle(0), middle(1), middle(2)];
}

/** All pixels that hang together with one of `from` and are `like` it. */
export function flood(
  w: number,
  h: number,
  from: Iterable<number>,
  like: (i: number) => boolean,
): Uint8Array {
  const reached = new Uint8Array(w * h);
  const next: number[] = [];
  const visit = (i: number) => {
    if (reached[i] || !like(i)) return;
    reached[i] = 1;
    next.push(i);
  };
  for (const i of from) visit(i);
  for (let i = next.pop(); i !== undefined; i = next.pop()) {
    const x = i % w;
    if (x > 0) visit(i - 1);
    if (x < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i < w * (h - 1)) visit(i + w);
  }
  return reached;
}

/**
 * One spot: the pixels that hang together with this one and are `like` it. They are marked in `seen`, and what is marked
 * there already does not belong to it. There are thousands of small ones in a painting, so nothing here may look at the
 * whole picture.
 */
function spotAt(
  w: number,
  h: number,
  from: number,
  seen: Uint8Array,
  like: (i: number) => boolean,
): number[] {
  const spot: number[] = [];
  const visit = (i: number) => {
    if (seen[i] || !like(i)) return;
    seen[i] = 1;
    spot.push(i);
  };
  visit(from);
  for (let n = 0; n < spot.length; n++) {
    const i = spot[n] as number;
    const x = i % w;
    if (x > 0) visit(i - 1);
    if (x < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i < w * (h - 1)) visit(i + w);
  }
  return spot;
}

export interface CutOut {
  canvas: HTMLCanvasElement;
  /** The lowest and the highest row with something in it, in the painting and in the drawing. */
  painted: [top: number, bottom: number];
  drawn: [top: number, bottom: number];
  /** How much of the drawing has something painted on it. Little: it was painted over another drawing. */
  covered: number;
}

/**
 * How far something was moved on its paper, in pixels. Loose figures are painted a little beside where they were drawn, and
 * one that is cut out there loses an arm and jumps in the game. Nothing if it lies as well where it was drawn. `far` is how
 * far it is looked for: not as far as the next one.
 */
export function movedBy(
  painting: HTMLCanvasElement,
  mask: HTMLCanvasElement,
  { x, y, w, h }: Box,
  far: number,
): [across: number, down: number] {
  /** How well the drawing lies on the painting, both made `by` times as large, for every way to move it. */
  const search = (by: number, around: [number, number], reach: [across: number, down: number]) => {
    const [wide, high] = [Math.round(painting.width * by), Math.round(painting.height * by)];
    const small = (of: HTMLCanvasElement) =>
      pixelsOf(canvasOf(wide, high, (ctx) => ctx.drawImage(of, 0, 0, wide, high)));
    const [pixels, drawn] = [small(painting), small(mask)];
    const paper = paperRound(pixels, drawn);
    const inked = Uint8Array.from({ length: wide * high }, (_, i) =>
      Number(apartFrom(labAt(pixels, i * 4), paper) > 13),
    );
    // The room round it can reach over the edge of the paper. What was drawn can not.
    let [left, top, right, bottom] = [wide, high, 0, 0];
    for (let row = Math.max(Math.round(y * by), 0); row < Math.min(Math.round((y + h) * by), high); row++)
      for (let at = Math.max(Math.round(x * by), 0); at < Math.min(Math.round((x + w) * by), wide); at++)
        if ((drawn[(row * wide + at) * 4 + 3] as number) > 128) {
          [left, top] = [Math.min(left, at), Math.min(top, row)];
          [right, bottom] = [Math.max(right, at + 1), Math.max(bottom, row + 1)];
        }
    // What is painted beside the drawing counts too, so a little more than the drawing is looked at.
    const round = Math.ceil(12 * by);
    // What is painted where something was drawn counts, and what is painted beside it counts against it.
    const fits = (dx: number, dy: number) => {
      let sum = 0;
      for (let row = Math.max(top - round, 0, -dy); row < Math.min(bottom + round, high, high - dy); row++)
        for (
          let column = Math.max(left - round, 0, -dx);
          column < Math.min(right + round, wide, wide - dx);
          column++
        )
          if (inked[(row + dy) * wide + column + dx])
            sum += (drawn[(row * wide + column) * 4 + 3] as number) > 128 ? 1 : -0.5;
      return sum;
    };
    const still = fits(0, 0);
    const middle = around.map((at) => Math.round(at * by)) as [number, number];
    const [across, down] = reach.map((at) => Math.ceil(at * by)) as [number, number];
    let [best, most] = [middle, fits(...middle)];
    for (let dy = middle[1] - down; dy <= middle[1] + down; dy++)
      for (let dx = middle[0] - across; dx <= middle[0] + across; dx++) {
        if (left + dx < 0 || right + dx > wide || top + dy < 0 || bottom + dy > high) continue;
        const sum = fits(dx, dy);
        if (sum > most) [best, most] = [[dx, dy], sum];
      }
    return { best: best.map((at) => at / by) as [number, number], better: most > still * 1.02 + 4 };
  };
  const rough = Math.min(1, 120 / Math.max(w, h));
  const first = search(rough, [0, 0], [far, far / 3]);
  if (!first.better) return [0, 0];
  const near = 1.5 / rough;
  const { best, better } = search(1, first.best, [near, near]);
  return better ? best : [0, 0];
}

/** The width of a brush that finds its way round a figure, but not into it through a gap in the outline. In pixels, halved. */
const BRUSH = 4;

/**
 * What has been taken for paper and is not: a shining forehead has the colour of the paper, and a gap of a pixel in the
 * outline lets it run out. So wherever there is room for a brush, but no way for the brush to get there, and something was
 * drawn, that is part of the figure.
 */
function leaks(w: number, h: number, outside: Uint8Array, drawn: (i: number) => boolean): number[] {
  const disc: [number, number][] = [];
  for (let y = -BRUSH; y <= BRUSH; y++)
    for (let x = -BRUSH; x <= BRUSH; x++) if (x * x + y * y <= BRUSH * BRUSH) disc.push([x, y]);
  const round = (i: number, each: (n: number) => boolean) => {
    const [x, y] = [i % w, Math.floor(i / w)];
    return disc.every(([dx, dy]) => {
      const [nx, ny] = [x + dx, y + dy];
      return nx < 0 || ny < 0 || nx >= w || ny >= h || each(ny * w + nx);
    });
  };
  const room = Uint8Array.from(outside, (is, i) => Number(is === 1 && round(i, (n) => outside[n] === 1)));
  const edge = Array.from({ length: w * h }, (_, i) => i).filter(
    (i) => i % w === 0 || i % w === w - 1 || i < w || i >= w * (h - 1),
  );
  const seen = flood(w, h, edge, (i) => room[i] === 1);
  const found: number[] = [];
  for (let i = 0; i < room.length; i++) {
    if (!room[i] || seen[i]) continue;
    const pocket = spotAt(w, h, i, seen, (n) => room[n] === 1);
    // A window between an arm and the body has a narrow way in too, but there nothing was drawn.
    if (pocket.filter(drawn).length < pocket.length * 0.8) continue;
    const whole = new Set<number>();
    for (const n of pocket)
      round(n, (at) => {
        whole.add(at);
        return true;
      });
    found.push(...whole);
  }
  return found;
}

/**
 * Cuts a whole figure out of its paper. Its outline is that of the painting and not that of the drawing: hair, folds and
 * coats go their own way. Whatever does not hang together with it, such as the hand of the next one, stays behind.
 *
 * `stands` is for somebody with feet. Painters like to put a grey shadow under them, whatever they are told, and in the game
 * the figure has a shadow of its own.
 */
export function cutOut(
  painting: HTMLCanvasElement,
  mask: HTMLCanvasElement,
  { x, y, w, h }: Box,
  stands = false,
): CutOut {
  const take = (from: HTMLCanvasElement) => (from.getContext('2d') as Ctx).getImageData(x, y, w, h).data;
  const [pixels, drawing] = [take(painting), take(mask)];
  const near = pixelsOf(
    blurred(
      canvasOf(w, h, (ctx) => ctx.drawImage(mask, -x, -y)),
      6,
    ),
  );
  const paper = paperRound(pixels, near);
  const far = new Float32Array(w * h);
  for (let i = 0; i < far.length; i++) far[i] = apartFrom(labAt(pixels, i * 4), paper);
  const distance = (i: number): number => far[i] as number;
  const edge = Array.from({ length: w * h }, (_, i) => i).filter(
    (i) => i % w === 0 || i % w === w - 1 || i < w || i >= w * (h - 1),
  );
  // The white of an eye is nearly paper. Well inside the drawing only what is paper for certain counts as such.
  const deep = pixelsOf(
    blurred(
      canvasOf(w, h, (ctx) => ctx.drawImage(mask, -x, -y)),
      2,
    ),
  );
  const isPaper = (i: number) => distance(i) < ((deep[i * 4 + 3] as number) > 200 ? 3 : 13);
  const outside = flood(w, h, edge, isPaper);
  for (const i of leaks(w, h, outside, (at) => (drawing[at * 4 + 3] as number) > 128)) outside[i] = 0;
  // Between the legs and under an arm there is paper as well, but not where the drawing has something.
  const seen = new Uint8Array(outside);
  for (let i = 0; i < seen.length; i++) {
    if (seen[i] || distance(i) >= 6) continue;
    const hole = spotAt(w, h, i, seen, isPaper);
    const covered = hole.filter((n) => (drawing[n * 4 + 3] as number) > 128).length;
    if (hole.length > 40 && covered < hole.length * 0.5) for (const n of hole) outside[n] = 1;
  }
  if (stands) {
    let [top, bottom] = [h, 0];
    for (let i = 0; i < w * h; i++)
      if ((drawing[i * 4 + 3] as number) > 128)
        [top, bottom] = [Math.min(top, Math.floor(i / w)), Math.floor(i / w)];
    const low = (bottom - (bottom - top) * 0.12) * w;
    /** Pale and without a colour of its own, where nothing was drawn. The outline of a shoe is dark and stops it. */
    const isShadow = (i: number) => {
      if (i < low || (drawing[i * 4 + 3] as number) > 128) return false;
      const [light, a, b] = labAt(pixels, i * 4);
      return light > 42 && light < paper[0] && Math.hypot(a, b) < 18;
    };
    const around = Array.from({ length: w * h }, (_, i) => i).filter((i) => outside[i]);
    outside.set(flood(w, h, around, (i) => outside[i] === 1 || isShadow(i)));
  }
  // Only what hangs together with something that was drawn.
  const drawnAt = Array.from({ length: w * h }, (_, i) => i).filter(
    (i) => (drawing[i * 4 + 3] as number) > 200,
  );
  const mine = flood(w, h, drawnAt, (i) => !outside[i]);
  const soft = pixelsOf(
    blurred(
      canvasOf(w, h, (ctx) => {
        const data = ctx.createImageData(w, h);
        mine.forEach((is, i) => {
          data.data[i * 4 + 3] = is ? 255 : 0;
        });
        ctx.putImageData(data, 0, 0);
      }),
      0.8,
    ),
  );
  const rows = (alpha: (i: number) => number): [number, number] => {
    let [top, bottom] = [h, -1];
    for (let i = 0; i < w * h; i++)
      if (alpha(i) > 128) [top, bottom] = [Math.min(top, Math.floor(i / w)), Math.floor(i / w)];
    return [top, bottom];
  };
  const canvas = canvasOf(w, h, (ctx) => {
    const data = ctx.createImageData(w, h);
    const [pr, pg, pb] = fromLab(paper);
    for (let i = 0; i < w * h; i++) {
      const alpha = Math.min(Math.max(((soft[i * 4 + 3] as number) / 255 - 0.4) / 0.5, 0), 1);
      if (alpha === 0) continue;
      // The colour of an edge is half paper. What is under it is asked for.
      const pure = Math.max(alpha, 0.35);
      for (const [n, p] of [pr, pg, pb].entries())
        data.data[i * 4 + n] = ((pixels[i * 4 + n] as number) - (1 - pure) * p) / pure;
      data.data[i * 4 + 3] = alpha * 255;
    }
    ctx.putImageData(data, 0, 0);
  });
  return {
    canvas,
    covered: drawnAt.filter((i) => mine[i]).length / Math.max(drawnAt.length, 1),
    painted: rows((i) => (mine[i] ? 255 : 0)),
    drawn: rows((i) => drawing[i * 4 + 3] as number),
  };
}

/** Where a painting has something else than its drawing: light in the dark, or the other way round. The largest first. */
export function strangers(painting: HTMLCanvasElement, drawing: HTMLCanvasElement): (Box & { by: number })[] {
  // Small is enough, and what matters is broad.
  const [w, h] = [336, Math.round((336 * painting.height) / painting.width)];
  const [is, was] = [painting, drawing].map((one) => {
    const small = inSize(one, w, h);
    const [fine, broad] = [pixelsOf(blurred(small, 2)), pixelsOf(blurred(small, 26))];
    return Float32Array.from({ length: w * h }, (_, i) => labAt(fine, i * 4)[0] - labAt(broad, i * 4)[0]);
  }) as [Float32Array, Float32Array];
  const by = is.map((light, i) => Math.abs(light - (was[i] as number)));
  const found: (Box & { by: number })[] = [];
  const seen = new Uint8Array(w * h);
  for (let i = 0; i < by.length; i++) {
    if (seen[i] || (by[i] as number) < 22) continue;
    const spot = flood(w, h, [i], (n) => (by[n] as number) >= 16);
    let [left, top, right, bottom, count, most] = [w, h, 0, 0, 0, 0];
    spot.forEach((there, n) => {
      if (!there) return;
      seen[n] = 1;
      count++;
      most = Math.max(most, by[n] as number);
      left = Math.min(left, n % w);
      right = Math.max(right, n % w);
      top = Math.min(top, Math.floor(n / w));
      bottom = Math.max(bottom, Math.floor(n / w));
    });
    if (count > 30)
      found.push({
        x: left / w,
        y: top / h,
        w: (right - left + 1) / w,
        h: (bottom - top + 1) / h,
        by: most * count,
      });
  }
  return found.sort((a, b) => b.by - a.by).slice(0, 8);
}

/** The same painting twice should be equally light where nothing was changed. Brings the second one to the first. */
export function sameLight(
  painting: HTMLCanvasElement,
  before: HTMLCanvasElement,
  changed: HTMLCanvasElement,
): HTMLCanvasElement {
  const { width, height } = before;
  const now = inSize(painting, width, height);
  const [a, b, mask] = [pixelsOf(now), pixelsOf(before), pixelsOf(blurred(changed, 8))];
  const by: Lab = [0, 0, 0];
  let count = 0;
  for (let i = 0; i < a.length; i += 4 * 11) {
    if ((mask[i + 3] as number) > 0) continue;
    const [one, other] = [labAt(a, i), labAt(b, i)];
    for (const n of [0, 1, 2] as const) by[n] += other[n] - one[n];
    count++;
  }
  return canvasOf(width, height, (ctx) => {
    ctx.drawImage(now, 0, 0);
    const data = ctx.getImageData(0, 0, width, height);
    for (let i = 0; i < data.data.length; i += 4) {
      const lab = labAt(data.data, i).map((c, n) => c + (by[n] ?? 0) / Math.max(count, 1)) as Lab;
      const [r, g, blue] = fromLab(lab);
      data.data[i] = r;
      data.data[i + 1] = g;
      data.data[i + 2] = blue;
    }
    ctx.putImageData(data, 0, 0);
  });
}
