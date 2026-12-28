import { HEAD } from '../../core/film';
import { layOut, mouthsOf, type Pose, poseAt, together } from '../../core/puppet';
import type { DrawnPuppet } from '../../view/figures';
import { stamp } from '../../view/plain';
import { canvasOf, strangers } from './paint-over';
import type { Changed } from './skins';

/** Pages to look at. No tool sees whether a picture is good. */

/** One figure in many positions, from every side and in every mood, to see whether it is the same person everywhere. */
export function contact(puppet: DrawnPuppet): HTMLCanvasElement {
  const moves = ['rest', 'walk', 'points', 'bows', 'sits', 'eats', 'flies', 'lies'].filter(
    (name) => puppet.moves[name],
  );
  const poses: [DrawnPuppet, Pose][] = [
    ...moves.map((name): [DrawnPuppet, Pose] => {
      const move = puppet.moves[name] as DrawnPuppet['moves'][string];
      return [puppet, poseAt(move, name === 'rest' ? 0 : move.ms * (move.at ?? (move.stays ? 1 : 0.3)))];
    }),
    ...Object.values(puppet.sides ?? {}).map((side): [DrawnPuppet, Pose] => [side, {}]),
    ...Object.values(puppet.moods ?? {}).map((mood): [DrawnPuppet, Pose] => [puppet, mood]),
  ];
  const [across, tall] = [8, 340];
  const wide = 220;
  return canvasOf(across * wide, Math.ceil(poses.length / across) * (tall + 40), (ctx) => {
    ctx.fillStyle = '#b9b2a4';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    poses.forEach(([seen, pose], i) => {
      const scale = Math.min(tall / Math.max(seen.tall, 1), 1.6);
      stamp(
        ctx,
        seen,
        pose,
        (i % across) * wide + wide / 2,
        (Math.floor(i / across) + 1) * (tall + 40) - 24,
        scale,
      );
    });
  });
}

/** Every face as large as it goes, one mood in a row: at rest, with every position of the mouth, and with shut eyes. */
export function everyFace(puppet: DrawnPuppet): HTMLCanvasElement {
  const rest = poseAt(puppet.moves.rest as DrawnPuppet['moves'][string], 0);
  const head = layOut(puppet, rest).find(({ id }) => id === HEAD);
  if (!head) throw new Error('It has no head of its own');
  const rows = [undefined, ...Object.values(puppet.moods ?? {})];
  // The same mouth can come several times when somebody speaks, and the last one is the shut one.
  const mouths = puppet.talk ? mouthsOf(puppet.talk).slice(0, -1) : [];
  const same = (a: Pose, b: Pose) => JSON.stringify(a) === JSON.stringify(b);
  const across: (Pose | undefined)[] = [
    undefined,
    ...mouths.filter((mouth, i) => mouths.findIndex((other) => same(mouth, other)) === i),
    ...(puppet.blink ? [puppet.blink] : []),
  ];
  const side = 300;
  // From the neck up to the hair, and a little of the shoulders.
  const scale = (side * 0.72) / (puppet.tall + head.y);
  return canvasOf(across.length * side, rows.length * side, (ctx) => {
    ctx.fillStyle = '#b9b2a4';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    rows.forEach((mood, y) => {
      across.forEach((mouth, x) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x * side, y * side, side, side);
        ctx.clip();
        const ground: [number, number] = [
          (x + 0.5) * side - head.x * scale,
          (y + 0.82) * side - head.y * scale,
        ];
        stamp(ctx, puppet, together(rest, mood, mouth), ...ground, scale);
        ctx.restore();
      });
    });
  });
}

/** One painted position beside the figure that was put together from the first painting. */
export interface Compared {
  name: string;
  is: HTMLCanvasElement;
  was: HTMLCanvasElement;
  changed: Changed[];
}

/**
 * Every position twice: how it was put together from the first painting, and what the painter has made of it. Red frames
 * stand round what is gone, and yellow ones round what is new.
 */
export function sameEverywhere(all: Compared[]): HTMLCanvasElement {
  const across = 4;
  const [wide, tall] = [2, 1].map((pair) =>
    Math.max(...all.map(({ is }) => (pair === 2 ? is.width : is.height))),
  ) as [number, number];
  return canvasOf(across * wide * 2, Math.ceil(all.length / across) * (tall + 30), (ctx) => {
    ctx.fillStyle = '#b9b2a4';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.font = '20px sans-serif';
    ctx.lineWidth = 2;
    all.forEach(({ name, is, was, changed }, i) => {
      const [left, top] = [(i % across) * wide * 2, Math.floor(i / across) * (tall + 30) + 30];
      ctx.fillStyle = '#2a2622';
      ctx.fillText(name, left + 8, top - 8);
      for (const [n, picture] of [was, is].entries()) {
        ctx.drawImage(picture, left + n * wide, top);
        for (const { how, box } of changed) {
          ctx.strokeStyle = how === 'lost' ? '#e0103a' : '#ffd400';
          ctx.strokeRect(left + n * wide + box[0], top + box[1], box[2], box[3]);
        }
      }
    });
  });
}

/**
 * The drawing with a frame where the painting has something else, the painting, the same in grey, and as somebody sees it
 * who does not look closely.
 */
export function fourWays(drawing: HTMLCanvasElement, picture: HTMLCanvasElement): HTMLCanvasElement {
  const [w, h] = [picture.width / 2, picture.height / 2];
  return canvasOf(w * 2, h * 2, (ctx) => {
    const ways = ['none', 'none', 'grayscale(1)', 'grayscale(1) blur(9px)'];
    for (const [i, filter] of ways.entries()) {
      ctx.filter = filter;
      ctx.drawImage(i === 0 ? drawing : picture, (i % 2) * w, Math.floor(i / 2) * h, w, h);
    }
    ctx.filter = 'none';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ff2a6d';
    for (const { x, y, w: wide, h: high } of strangers(picture, drawing))
      for (const left of [0, w]) ctx.strokeRect(left + x * w, y * h, wide * w, high * h);
  });
}
