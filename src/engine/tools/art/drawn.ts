import { type Shot, shotsOf } from '../../core/film';
import type { ArtPlan, FilmPlan, SheetPlan } from '../../view/art-plan';
import type { DrawnPuppet } from '../../view/figures';
import { type DrawnFilm, drawFilm } from '../../view/films';
import { loadImage } from '../../view/painted';
import { drawSheets, FACE } from '../../view/sheets';
import { type Box, type Ctx, canvasOf, inSize, pixelsOf, recoloured } from './paint-over';

/** Everything in the plan, drawn for whoever paints. The address says which plan: `?plan=/art/plan.ts`. */
export const plan = (await import(/* @vite-ignore */ new URLSearchParams(location.search).get('plan') ?? ''))
  .plan as ArtPlan;
if (!plan) throw new Error('The module has to export `plan`');
export const [W, H] = plan.size ?? [1344, 752];
export const paper = plan.paper ?? '#e9e2d0';

export type Bounds = [x: number, y: number, w: number, h: number];

/** Units round a thing that are taken along with it, for its shadow and its light. */
export const ROUND = 14;

export const chosen = (who: string[]): Record<string, DrawnPuppet> =>
  Object.fromEntries(
    who.map((name) => {
      const puppet = plan.figures?.[name];
      if (!puppet) throw new Error(`No figure ${name}`);
      return [name, puppet];
    }),
  );

export function sheetsOf(name: string, { who, sheets = 1 }: SheetPlan) {
  const drawn = drawSheets(chosen(who), { w: W, h: H }, { sheets, paper, leave: plan.leave ?? FACE });
  return drawn.map((one, i) => ({ ...one, name: drawn.length > 1 ? `${name}-${i + 1}` : name }));
}

/** The sheets of a film: one with the figure from all sides, for the painter to go by, and those with its positions. */
export function filmsOf(name: string, { sheets, ...of }: FilmPlan): { name: string; drawn: DrawnFilm }[] {
  const puppet = plan.figures?.[name];
  if (!puppet) throw new Error(`No figure ${name}`);
  const size = { w: W, h: H };
  const { front, back } = puppet.sides ?? {};
  const look: Shot[] = [
    { name: 'rest', move: 'rest', at: 0 },
    ...(front ? [{ name: 'rest', move: 'rest', at: 0, side: 'front' } as const] : []),
    ...(back ? [{ name: 'rest', move: 'rest', at: 0, side: 'back' } as const] : []),
  ];
  const shots = shotsOf(puppet, of);
  let films = drawFilm(puppet, shots, size, { sheets: sheets ?? 1, paper });
  // On the stage one unit is one pixel, or more in a large window.
  if (sheets === undefined)
    for (let n = 2; n < 9 && (films[0] as DrawnFilm).film.scale < 0.95; n++)
      films = drawFilm(puppet, shots, size, { sheets: n, paper });
  return [
    { name: `${name}-look`, drawn: drawFilm(puppet, look, size, { paper })[0] as DrawnFilm },
    ...films.map((drawn, i) => ({ name: `${name}-${i + 1}`, drawn })),
  ];
}

export const placeOf = (name: string) => {
  const place = plan.places?.[name];
  if (!place) throw new Error(`No place ${name}`);
  const [w, h] = place.size ?? [1920, 1080];
  const draw = (paints: ((ctx: Ctx) => void)[], [wide, high]: [number, number]) =>
    canvasOf(wide, high, (ctx) => {
      ctx.scale(wide / w, high / h);
      for (const paint of paints) {
        ctx.save();
        paint(ctx);
        ctx.restore();
      }
    });
  const { layers = [] } = place;
  // With what stands in front as well: it is cut out of the same painting, so that the light is the same.
  const whole = (size: [number, number]) =>
    draw([...place.draw, ...layers.flatMap(({ paint }) => paint)], size);
  return { ...place, w, h, layers, drawn: draw, whole };
};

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

/**
 * The things of a place, in as few further pictures as it takes. Those that are in the same spot, such as an open door and
 * a shut one, are never in the same picture.
 */
export function thingsOf(
  name: string,
): { ids: string[]; draw: (ctx: Ctx) => void; bounds: Map<string, Bounds> }[] {
  const { things = {}, w, h, drawn } = placeOf(name);
  const rounds: { ids: string[]; bounds: Map<string, Bounds> }[] = [];
  for (const [id, { paint }] of Object.entries(things)) {
    const box = boundsOf(drawn(paint, [w, h]));
    if (!box) throw new Error(`The thing ${id} of ${name} is empty`);
    const [x, y, wide, high] = box;
    const free = ({ bounds }: { bounds: Map<string, Bounds> }) =>
      [...bounds.values()].every(
        ([ox, oy, ow, oh]) =>
          x > ox + ow + ROUND * 2 ||
          ox > x + wide + ROUND * 2 ||
          y > oy + oh + ROUND * 2 ||
          oy > y + high + ROUND * 2,
      );
    const round: (typeof rounds)[number] = rounds.find(free) ?? { ids: [], bounds: new Map() };
    if (round.ids.length === 0) rounds.push(round);
    round.ids.push(id);
    round.bounds.set(id, box);
  }
  return rounds.map((round) => ({
    ...round,
    draw: (ctx) => {
      const all = drawn(
        round.ids.flatMap((id) => things[id]?.paint ?? []),
        [ctx.canvas.width, ctx.canvas.height],
      );
      ctx.drawImage(all, 0, 0);
    },
  }));
}

/** Carried things on sheets, in a grid. */
export function itemsOf(): {
  ids: string[];
  boxes: Box[];
  picture: HTMLCanvasElement;
  mask: HTMLCanvasElement;
}[] {
  const all = Object.entries(plan.items ?? {});
  const [across, down] = [5, 3];
  const [cw, ch] = [W / across, H / down];
  return Array.from({ length: Math.ceil(all.length / (across * down)) }, (_, n) => {
    const some = all.slice(n * across * down, (n + 1) * across * down);
    const boxes = some.map((_one, i) => ({
      x: Math.round((i % across) * cw),
      y: Math.round(Math.floor(i / across) * ch),
      w: Math.floor(cw),
      h: Math.floor(ch),
    }));
    const mask = canvasOf(W, H, (ctx) =>
      some.forEach(([, { paint, size: [w, h] = [200, 200] }], i) => {
        const box = boxes[i] as Box;
        const by = Math.min((cw - 50) / w, (ch - 50) / h);
        ctx.save();
        ctx.translate(box.x + (cw - w * by) / 2, box.y + (ch - h * by) / 2);
        ctx.scale(by, by);
        for (const one of paint) {
          ctx.save();
          one(ctx);
          ctx.restore();
        }
        ctx.restore();
      }),
    );
    const picture = canvasOf(W, H, (ctx) => {
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(mask, 0, 0);
    });
    return { ids: some.map(([id]) => id), boxes, picture, mask };
  });
}

export const painting = async (name: string): Promise<HTMLCanvasElement | undefined> => {
  const { given } = window as unknown as { given?: Record<string, string> };
  const address = given ? given[name] : `/${plan.folder}/paintings/${name}.webp`;
  if (!address) return undefined;
  const found = await fetch(address, { method: 'HEAD' });
  // The server answers with its own page for what is not there.
  if (!found.ok || !found.headers.get('content-type')?.startsWith('image/')) return undefined;
  const image = await loadImage(address);
  return inSize(image, image.naturalWidth, image.naturalHeight);
};

/** The painting of a place with its broad colours brought back towards those of the drawing. Everything goes by this one. */
export async function finishedPlace(name: string): Promise<HTMLCanvasElement | undefined> {
  const raw = await painting(`place-${name}`);
  if (!raw) return undefined;
  const { whole, keep = 0.35 } = placeOf(name);
  return recoloured(raw, whole([raw.width, raw.height]), (60 * raw.width) / W, keep);
}
