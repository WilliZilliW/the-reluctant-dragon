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
  cut: async (id: string, from = 'paintings') => {
    const { plan } = (await import(`./plan-${id}.ts`)) as { plan: ArtPlan };
    const { sheetsOf, drawn, MENDED } = await import('./scene');
    const { boundsOf, canvasOf, cutOut, inSize, larger, movedBy, recoloured } = await import(
      '../src/engine/tools/art/paint-over'
    );
    const { loadImage } = await import('../src/engine/view/painted');
    const made: Record<string, string> = {};
    const whole = (canvas: HTMLCanvasElement) => canvas.toDataURL('image/webp', 0.9);
    const painting = async (name: string) => {
      try {
        const image = await loadImage(`/${plan.folder}/${from}/place-${name}.webp`);
        const found = inSize(image, image.width, image.height);
        const ctx = found.getContext('2d');
        if (ctx && from === 'paintings') MENDED[`${id} ${name}`]?.(ctx);
        return found;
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
    for (const [sheet, all] of Object.entries(sheetsOf(id))) {
      const raw = await painting(sheet);
      if (!raw) continue;
      const k = raw.width / 1920;
      for (const asked of all) {
        const maskOf = (one: typeof asked) =>
          canvasOf(raw.width, raw.height, (ctx) => {
            ctx.scale(k, raw.height / 1080);
            drawn(one)(ctx);
          });
        const first = maskOf(asked);
        const [bx, by, bw, bh] = boundsOf(first) as Box;
        // Loose figures are painted a little beside where they were drawn.
        const moved = movedBy(raw, first, { x: bx, y: by, w: bw, h: bh }, Math.min(bw, bh) * 0.5);
        const one = { ...asked, x: asked.x + moved[0] / k, y: asked.y + moved[1] / k };
        const mask = maskOf(one);
        const [x, y, w, h] = boundsOf(mask) as [number, number, number, number];
        const spare = 12;
        const [left, top] = [Math.max(x - spare, 0), Math.max(y - spare, 0)];
        const box = {
          x: left,
          y: top,
          w: Math.min(x + w + spare, raw.width) - left,
          h: Math.min(y + h + spare, raw.height) - top,
        };
        const alone = canvasOf(raw.width, raw.height, (ctx) => {
          ctx.drawImage(raw, 0, 0);
          if (!one.within) return;
          const others = new Path2D('M0 0 H1344 V752 H0 Z');
          others.addPath(new Path2D(one.within));

          ctx.fillStyle = '#f7f3ea';
          ctx.fill(others, 'evenodd');
        });
        const { canvas } = cutOut(alone, mask, box, one.who !== 'pot');
        if (one.who === 'boy') noShadow(canvas);
        tidy(canvas, alone, mask, box.x, box.y, one.who === 'dragon' ? 5 : 0);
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

/** The grey hatching that painters put under feet, also between two shoes. Whoever wears brown boots has no grey there. */
function noShadow(cut: HTMLCanvasElement): void {
  const ctx = cut.getContext('2d') as CanvasRenderingContext2D;
  const top = Math.floor(cut.height * 0.915);
  const data = ctx.getImageData(0, top, cut.width, cut.height - top);
  for (let i = 0; i < data.data.length; i += 4) {
    const [r, g, b] = [data.data[i] as number, data.data[i + 1] as number, data.data[i + 2] as number];
    const grey = Math.max(r, g, b) - Math.min(r, g, b);
    if (Math.max(r, g, b) > 82 && grey < 34) data.data[i + 3] = 0;
  }
  ctx.putImageData(data, 0, top);
}

/**
 * Takes away what is far from the drawing, like the sleeve of the next one. With `leaks` it also gives back what was cut
 * out of the middle: a light spot on a forehead has the colour of the paper, and a gap in the pen line lets it out. What
 * is outside must then have room for a brush of that many pixels on its way in.
 */
function tidy(
  cut: HTMLCanvasElement,
  raw: HTMLCanvasElement,
  mask: HTMLCanvasElement,
  x: number,
  y: number,
  leaks: number,
): void {
  const { width: w, height: h } = cut;
  const dataOf = (one: HTMLCanvasElement) =>
    (one.getContext('2d') as CanvasRenderingContext2D).getImageData(0, 0, w, h);
  const layer = (blur: number, draw: (ctx: CanvasRenderingContext2D) => void) => {
    const [soft, ctx] = canvas(w, h);
    ctx.clearRect(0, 0, w, h);
    if (blur > 0) ctx.filter = `blur(${blur}px)`;
    draw(ctx);
    return dataOf(soft).data;
  };
  const data = dataOf(cut);
  const { data: d } = data;
  const near = layer(9, (ctx) => ctx.drawImage(mask, -x, -y));
  for (let i = 3; i < d.length; i += 4) d[i] = (d[i] as number) * Math.min((near[i] as number) / 14, 1);
  if (leaks > 0) {
    const disc: [number, number][] = [];
    for (let dy = -leaks; dy <= leaks; dy++)
      for (let dx = -leaks; dx <= leaks; dx++) if (dx * dx + dy * dy <= leaks * leaks) disc.push([dx, dy]);
    const solid = (px: number, py: number) =>
      px >= 0 && py >= 0 && px < w && py < h && (d[(py * w + px) * 4 + 3] as number) > 128;
    const fits = (px: number, py: number) => disc.every(([dx, dy]) => !solid(px + dx, py + dy));
    const been = new Uint8Array(w * h);
    const outside = new Uint8Array(w * h);
    const todo: [number, number][] = [];
    const go = (px: number, py: number) => {
      if (px < 0 || py < 0 || px >= w || py >= h || been[py * w + px]) return;
      been[py * w + px] = 1;
      if (fits(px, py)) todo.push([px, py]);
    };
    for (let px = 0; px < w; px++) for (const py of [0, h - 1]) go(px, py);
    for (let py = 0; py < h; py++) for (const px of [0, w - 1]) go(px, py);
    for (let at = todo.pop(); at; at = todo.pop()) {
      const [px, py] = at;
      for (const [dx, dy] of disc)
        if (px + dx >= 0 && py + dy >= 0 && px + dx < w && py + dy < h) outside[(py + dy) * w + px + dx] = 1;
      go(px + 1, py);
      go(px - 1, py);
      go(px, py + 1);
      go(px, py - 1);
    }
    const [inner, ctx] = canvas(w, h);
    const shape = ctx.createImageData(w, h);
    outside.forEach((is, i) => {
      shape.data[i * 4 + 3] = is ? 0 : 255;
    });
    ctx.putImageData(shape, 0, 0);
    const whole = layer(0.8, (to) => to.drawImage(inner, 0, 0));
    const painted = layer(0, (to) => to.drawImage(raw, -x, -y));
    for (let i = 0; i < d.length; i += 4) {
      const want = Math.min(Math.max(((whole[i + 3] as number) / 255 - 0.4) / 0.5, 0), 1) * 255;
      if (want <= (d[i + 3] as number) + 8) continue;
      for (const n of [0, 1, 2]) d[i + n] = painted[i + n] as number;
      d[i + 3] = want;
    }
  }
  (cut.getContext('2d') as CanvasRenderingContext2D).putImageData(data, 0, 0);
}
type Box = [number, number, number, number];
export type See = typeof see;
Object.assign(window, { see });
document.title = 'ready';
