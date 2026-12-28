import { apartFrom, fromLab, type Lab } from '../../core/colour';
import { headIn, poseOf, type Shot } from '../../core/film';
import type { DrawnPuppet } from '../../view/figures';
import { stamp } from '../../view/plain';
import { farFrom, inTwo, type Piece } from './heads';
import { blurred, canvasOf, labAt, pixelsOf } from './paint-over';

/** A painted face, laid on the calm one of the same size. */
interface Found {
  face: Shot;
  piece: Piece;
}

type Point = [x: number, y: number];
type Weight = (i: number) => number;

/** From this distance on, two colours of a face are not the same any more. */
const OTHER = 7;

/** So much of the head has to look different at least, or nobody sees that it is another face. */
const LITTLE = 0.004;

/**
 * Puts the faces of somebody together. `heads` are the heads alone, upright and with the neck at their joint, by the name of
 * the face. They differ in what the drawing changes in a face, and in nothing else. `same` are those that nobody can tell
 * from each other.
 */
export function oneHead(
  puppet: DrawnPuppet,
  shot: Shot,
  found: Found[],
): { heads: Map<string, Piece>; same: [string, string][] } {
  const [calm] = found as [Found];
  const { source, joint, density } = calm.piece;
  const { width: w, height: h } = source;
  const held = headIn(puppet, shot) as { at: Point; turn: number };
  const high = (puppet.tall + held.at[1]) * density;

  const dolls = new Map(
    found.map(({ face }) => {
      const { mood, mouth, shut } = face;
      const { seen, pose } = poseOf(puppet, { ...shot, mood, mouth, shut });
      // A mood holds the head in its own way. That is not in the painting.
      const { head } = poseOf(puppet, shot).pose;
      const same = {
        ...pose,
        head: { ...pose.head, turn: head?.turn ?? 0, x: head?.x ?? 0, y: head?.y ?? 0 },
      };
      return [
        face.name,
        pixelsOf(canvasOf(w, h, (ctx) => stamp(ctx, seen as DrawnPuppet, same, ...joint, density))),
      ] as const;
    }),
  );
  /** Where two drawings of the face are different. */
  const changes = (one: string, other: string): Uint8Array | undefined => {
    const [a, b] = [dolls.get(one), dolls.get(other)];
    if (!a || !b) return undefined;
    return Uint8Array.from({ length: w * h }, (_, i) =>
      Math.abs((a[i * 4 + 3] as number) - (b[i * 4 + 3] as number)) > 100 ||
      ((a[i * 4 + 3] as number) > 128 && apartFrom(labAt(a, i * 4), labAt(b, i * 4)) > 12)
        ? 1
        : 0,
    );
  };
  const all = new Uint8Array(w * h);
  // The middle of everything that moves in one way: the mouth when somebody speaks, and the eyes when they are shut.
  const middleOf = (which: ({ mouth, shut }: Shot) => boolean): Point | undefined => {
    let [x, y, count] = [0, 0, 0];
    for (const { face } of found) {
      if (!which(face)) continue;
      changes(silent(face), face.name)?.forEach((is, i) => {
        if (!is) return;
        x += i % w;
        y += Math.floor(i / w);
        count++;
      });
    }
    return count > 0 ? [x / count, y / count] : undefined;
  };
  for (const { face } of found)
    changes('rest', face.name)?.forEach((is, i) => {
      if (is) all[i] = 1;
    });
  const mouth = middleOf(({ mouth: open }) => open !== undefined);
  const eyes = middleOf(({ shut }) => shut === true);
  const far = farFrom(
    canvasOf(w, h, (ctx) => {
      const data = ctx.createImageData(w, h);
      all.forEach((is, i) => {
        data.data[i * 4 + 3] = is ? 255 : 0;
      });
      ctx.putImageData(data, 0, 0);
    }),
  );
  /** A painter does not put an eye exactly where the drawing has it. */
  const inFace: Weight = (i) => ((far[i] as number) < high * 0.13 ? 1 : 0);
  /** Of a mouth that speaks only what is nearer to the mouth than to the eyes, and of shut eyes the other half. */
  const near = (mine: Point | undefined, other: Point | undefined): Weight => {
    if (!mine || !other) return inFace;
    const to = (i: number, [x, y]: Point) => Math.hypot((i % w) - x, Math.floor(i / w) - y);
    return (i) => (to(i, mine) < to(i, other) ? inFace(i) : 0);
  };

  const done = new Map<string, HTMLCanvasElement>([[calm.face.name, source]]);
  for (const { face, piece } of found.slice(1)) {
    const over = pixelsOf(
      canvasOf(w, h, (ctx) =>
        ctx.drawImage(piece.source, joint[0] - piece.joint[0], joint[1] - piece.joint[1]),
      ),
    );
    const base = done.get(silent(face)) ?? source;
    const where =
      silent(face) === face.name || !done.has(silent(face))
        ? inFace
        : face.shut
          ? near(eyes, mouth)
          : near(mouth, eyes);
    done.set(face.name, patched(base, over, where, high));
  }

  const same: [string, string][] = [];
  const seen = [...done].map(([name, canvas]) => [name, pixelsOf(blurred(canvas, 1.5))] as const);
  for (const [i, [name, a]] of seen.entries())
    for (const [other, b] of seen.slice(i + 1)) {
      let count = 0;
      for (let n = 0; n < w * h; n++)
        if (inFace(n) && apartFrom(labAt(a, n * 4), labAt(b, n * 4)) > OTHER * 1.5) count++;
      if (count < LITTLE * high * high) same.push([name, other]);
    }

  const heads = new Map(
    [...done].flatMap(([name, canvas]) => {
      const two = inTwo(puppet, shot, { source: canvas, joint, density });
      return two ? [[name, upright(two.head, two.turn)] as const] : [];
    }),
  );
  return { heads, same };
}

/** The face of the same mood that says nothing. */
const silent = ({ mood }: Shot): string => (mood ? `rest~${mood}` : 'rest');

function upright({ source, joint, density }: Piece, turn: number): Piece {
  const { width: w, height: h } = source;
  return {
    source: canvasOf(w, h, (ctx) => {
      ctx.translate(...joint);
      ctx.rotate((-turn * Math.PI) / 180);
      ctx.drawImage(source, -joint[0], -joint[1]);
    }),
    joint,
    density,
  };
}

/** `base` with what another painting of the same head has there instead, and only `where` a face can change. */
function patched(
  base: HTMLCanvasElement,
  over: Uint8ClampedArray,
  where: Weight,
  high: number,
): HTMLCanvasElement {
  const { width: w, height: h } = base;
  const [under, soft] = [pixelsOf(base), softly(over, w, h)];
  const before = softly(under, w, h);
  // The whole face may have come out a little lighter or darker.
  const shift: Lab = [0, 0, 0];
  let count = 0;
  for (let i = 0; i < w * h; i++) {
    if (!where(i) || (under[i * 4 + 3] as number) < 250 || (over[i * 4 + 3] as number) < 250) continue;
    const [a, b] = [labAt(before, i * 4), labAt(soft, i * 4)];
    if (apartFrom(a, b) > OTHER * 1.6) continue;
    for (const n of [0, 1, 2] as const) shift[n] += a[n] - b[n];
    count++;
  }
  const lighter = shift.map((sum) => sum / Math.max(count, 1)) as Lab;
  const evenly = (pixels: Uint8ClampedArray, i: number) =>
    labAt(pixels, i).map((c, n) => c + (lighter[n] as number)) as Lab;
  const different = canvasOf(w, h, (ctx) => {
    const data = ctx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      if (!where(i)) continue;
      const edge = Math.abs((under[i * 4 + 3] as number) - (over[i * 4 + 3] as number)) > 100;
      const colour =
        (under[i * 4 + 3] as number) > 128 && apartFrom(labAt(before, i * 4), evenly(soft, i * 4)) > OTHER;
      data.data[i * 4 + 3] = edge || colour ? 255 : 0;
    }
    ctx.putImageData(data, 0, 0);
  });
  const room = high * 0.035;
  const share = pixelsOf(
    blurred(
      canvasOf(w, h, (ctx) => {
        const data = ctx.createImageData(w, h);
        farFrom(different).forEach((distance, i) => {
          data.data[i * 4 + 3] = distance < room ? 255 : 0;
        });
        ctx.putImageData(data, 0, 0);
      }),
      room * 0.5,
    ),
  );
  return canvasOf(w, h, (ctx) => {
    const data = ctx.createImageData(w, h);
    for (let i = 0; i < share.length; i += 4) {
      const part = (share[i + 3] as number) / 255;
      const [lower, upper] = [(under[i + 3] as number) * (1 - part), (over[i + 3] as number) * part];
      if (lower + upper === 0) continue;
      fromLab(evenly(over, i)).forEach((c, n) => {
        data.data[i + n] = ((under[i + n] as number) * lower + c * upper) / (lower + upper);
      });
      data.data[i + 3] = lower + upper;
    }
    ctx.putImageData(data, 0, 0);
  });
}

const softly = (pixels: Uint8ClampedArray, w: number, h: number): Uint8ClampedArray =>
  pixelsOf(
    blurred(
      canvasOf(w, h, (ctx) => {
        const data = ctx.createImageData(w, h);
        data.data.set(pixels);
        ctx.putImageData(data, 0, 0);
      }),
      1.2,
    ),
  );
