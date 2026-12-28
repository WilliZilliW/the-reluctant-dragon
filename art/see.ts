import { poseOf, type Shot } from '../src/engine/core/film';
import type { ArtPlan } from '../src/engine/view/art-plan';
import type { DrawnPuppet } from '../src/engine/view/figures';
import { stamp } from '../src/engine/view/plain';
import type { Chosen } from '../src/show/looks';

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
    const { figures } = (await import('../src/show/figures')) as {
      figures: () => Record<string, DrawnPuppet>;
    };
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
          words.map((word) =>
            word === 'shut' ? ['shut', true] : puppet.moods?.[word] ? ['mood', word] : ['mouth', word],
          ),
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
    downsInTheEvening().forEach(draw);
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
  /** Cuts the paintings of one look for the game: `cut full`. */
  cut: async (id: string) => {
    const { plan } = (await import(`./plan-${id}.ts`)) as { plan: ArtPlan };
    const { SHEETS, drawn } = await import('./scene');
    const { boundsOf, canvasOf, cutOut, inSize, larger, recoloured } = await import(
      '../src/engine/tools/art/paint-over'
    );
    const { loadImage } = await import('../src/engine/view/painted');
    const made: Record<string, string> = {};
    const whole = (canvas: HTMLCanvasElement) => canvas.toDataURL('image/webp', 0.9);
    const painting = async (name: string) => {
      try {
        const image = await loadImage(`/${plan.folder}/paintings/place-${name}.webp`);
        return inSize(image, image.width, image.height);
      } catch {
        return undefined;
      }
    };
    const cut: Chosen = { sheets: {}, places: {}, figures: {} };
    const place = await painting('downs');
    if (place) {
      const drawing = canvasOf(place.width, place.height, (ctx) => {
        ctx.scale(place.width / 1920, place.height / 1080);
        for (const paint of plan.places?.downs?.draw ?? []) {
          ctx.save();
          paint(ctx);
          ctx.restore();
        }
      });
      const by = plan.places?.downs?.keep ?? 0.35;
      made['out/place-downs.webp'] = whole(larger(recoloured(place, drawing, 60, by), 1920, 1080));
      cut.places.downs = { size: [1920, 1080], layers: {} };
    }
    for (const [sheet, all] of Object.entries(SHEETS)) {
      const raw = await painting(sheet);
      if (!raw) continue;
      const k = raw.width / 1920;
      for (const one of all) {
        const mask = canvasOf(raw.width, raw.height, (ctx) => {
          ctx.scale(k, raw.height / 1080);
          drawn(one)(ctx);
        });
        const [x, y, w, h] = boundsOf(mask) as [number, number, number, number];
        const spare = 12;
        const [left, top] = [Math.max(x - spare, 0), Math.max(y - spare, 0)];
        const box = {
          x: left,
          y: top,
          w: Math.min(x + w + spare, raw.width) - left,
          h: Math.min(y + h + spare, raw.height) - top,
        };
        const { canvas } = cutOut(raw, mask, box);
        const density = one.by * k;
        if (one.who === 'pot') {
          made['out/thing-downs-pot.webp'] = whole(canvas);
          // Its middle is drawn at 1003, 770.
          const at: [number, number] = [1003 + (left / k - one.x) / one.by, 770 + (top / k - one.y) / one.by];
          if (cut.places.downs)
            cut.places.downs.things = {
              pot: {
                box: [at[0], at[1], box.w / density, box.h / density].map(Math.round) as Box,
                foot: 815,
              },
            };
          continue;
        }
        const side = one.side ?? 'side';
        made[`out/${one.who}-${side}.webp`] = whole(canvas);
        cut.figures[one.who] = {
          ...cut.figures[one.who],
          [side]: { size: [box.w, box.h], joint: [one.x * k - left, one.y * k - top], density },
        };
      }
    }
    made.cut = `${JSON.stringify(cut, null, 2)}\n`;
    return made;
  },
};
type Box = [number, number, number, number];
export type See = typeof see;
Object.assign(window, { see });
document.title = 'ready';
