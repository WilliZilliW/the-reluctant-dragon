import { poseOf, type Shot } from '../src/engine/core/film';
import type { DrawnPuppet } from '../src/engine/view/figures';
import { stamp } from '../src/engine/view/plain';

/** Pages to look at while one draws. `art/see.mjs` opens them and writes a picture. */
const canvas = (w: number, h: number, colour = '#e9e2d0'): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const one = document.createElement('canvas');
  one.width = w;
  one.height = h;
  const ctx = one.getContext('2d') as CanvasRenderingContext2D;
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, w, h);
  return [one, ctx];
};

const see = {
  /** One figure in some positions: `rest`, `walk@0.3`, `rest~glad~a`, `rest/front`. */
  figure: async (name: string, positions: string, scale = '1', wide = '1200', high = '700') => {
    const { figures } = (await import('../src/show/figures')) as { figures: () => Record<string, DrawnPuppet> };
    const puppet = figures()[name];
    if (!puppet) throw new Error(`Nobody is called ${name}`);
    const all = positions.split(',');
    const [w, h, by] = [Number(wide), Number(high), Number(scale)];
    const [one, ctx] = canvas(w * all.length, h);
    all.forEach((position, i) => {
      const [rest = '', side] = position.split('/');
      const [move = '', ...words] = rest.split('~');
      const [what = 'rest', at = '0'] = move.split('@');
      const shot: Shot = {
        name: position,
        move: what,
        at: Number(at),
        ...(side && { side: side as 'front' }),
        ...Object.fromEntries(
          words.map((word) => (word === 'shut' ? ['shut', true] : puppet.moods?.[word] ? ['mood', word] : ['mouth', word])),
        ),
      };
      const { seen, pose } = poseOf(puppet, shot);
      ctx.strokeStyle = '#b5a98f';
      ctx.beginPath();
      ctx.moveTo(w * i, h - 60);
      ctx.lineTo(w * (i + 1), h - 60);
      ctx.stroke();
      stamp(ctx, seen as DrawnPuppet, pose, w * (i + 0.5), h - 60, by);
    });
    return one.toDataURL('image/png');
    },
  /** The hill, with who stands on it and where the words lie. `place downs people words` */
  place: async (_name: string, ...with_: string[]) => {
    const { downsInTheEvening, pot } = await import('../src/show/drawn/downs');
    const { figures } = await import('../src/show/figures');
    const [one, ctx] = canvas(1920, 1080);
    const draw = (paint: (c: CanvasRenderingContext2D) => void) => {
      ctx.save();
      paint(ctx);
      ctx.restore();
    };
    downsInTheEvening.forEach(draw);
    if (with_.includes('people')) {
      const { boy, dragon } = figures();
      for (const [who, x, y, by, flip] of [
        [dragon, 1390, 750, 0.92, true],
        [boy, 890, 752, 1, false],
      ] as const) {
        const { seen, pose } = poseOf(who as DrawnPuppet, { name: 'rest', move: 'rest', at: 0 });
        ctx.save();
        ctx.translate(x, y);
        if (flip) ctx.scale(-1, 1);
        stamp(ctx, seen as DrawnPuppet, pose, 0, 0, by);
        ctx.restore();
      }
      draw(pot);
    }
    if (with_.includes('words')) {
      ctx.fillStyle = 'rgb(30 26 34 / 70%)';
      ctx.fillRect(340, 548, 1240, 400);
    }
    return one.toDataURL('image/png');
  },
};
export type See = typeof see;
Object.assign(window, { see });
document.title = 'ready';
