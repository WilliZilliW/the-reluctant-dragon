import { type Pose, poseAt } from '../../core/puppet';
import type { DrawnPuppet } from '../../view/figures';
import { stamp } from '../../view/plain';
import { canvasOf, strangers } from './paint-over';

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
