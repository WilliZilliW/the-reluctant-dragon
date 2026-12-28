import { apartFrom, toLab } from '../../core/colour';
import { facesOf, headOf, type Shot, shotsOf } from '../../core/film';
import type { ArtPlan, FilmPlan, SheetPlan } from '../../view/art-plan';
import type { DrawnPuppet } from '../../view/figures';
import { type DrawnFilm, drawFilm, keyOf, SPARE } from '../../view/films';
import { loadImage } from '../../view/painted';
import { drawSheets, FACE } from '../../view/sheets';
import { inTwo, type Piece } from './heads';
import { type Box, boundsOf, type Ctx, canvasOf, cutOut, inSize, pixelsOf, recoloured } from './paint-over';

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

/** Every position on a painted sheet, cut out of it. */
export function shotsOn(raw: HTMLCanvasElement, { film, mask: small }: DrawnFilm) {
  const by = raw.width / film.size[0];
  const mask = inSize(small, raw.width, raw.height);
  return film.shots.map((one) => {
    const box = {
      x: Math.round((one.at[0] - SPARE) * by),
      y: Math.round((one.at[1] - SPARE) * by),
      w: Math.round((one.size[0] + 2 * SPARE) * by),
      h: Math.round((one.size[1] + 2 * SPARE) * by),
    };
    const { canvas, painted, drawn, covered } = cutOut(raw, mask, box);
    // It stands where its own feet are. Heads are compared with each other instead.
    const foot: [number, number] = [one.foot[0], one.foot[1] + (film.heads ? 0 : painted[1] - drawn[1]) / by];
    const tall = (painted[1] - painted[0]) / (drawn[1] - drawn[0]);
    const piece: Piece = {
      source: canvas,
      joint: [(foot[0] + SPARE) * by, (foot[1] + SPARE) * by],
      density: film.scale * by,
    };
    return { one: { ...one, foot }, box, canvas, piece, tall, covered };
  });
}

interface Named {
  name: string;
  drawn: DrawnFilm;
}

/**
 * What is painted of somebody who is drawn whole in every position: first one sheet with them from all sides. When there
 * is a painting of that, also the sheets with their positions and those with their faces, in which what is known from the
 * first one is finished already.
 */
export async function filmsOf(
  name: string,
  { sheets, ...of }: FilmPlan,
): Promise<{ look: Named; films: Named[]; heads: Named[] }> {
  const puppet = plan.figures?.[name];
  if (!puppet) throw new Error(`No figure ${name}`);
  const size = { w: W, h: H };
  const { front, back } = puppet.sides ?? {};
  const still: Shot = { name: 'rest', move: 'rest', at: 0 };
  const all: Shot[] = [
    still,
    ...(front ? [{ ...still, side: 'front' } as const] : []),
    ...(back ? [{ ...still, side: 'back' } as const] : []),
  ];
  const look = { name: `${name}-look`, drawn: drawFilm(puppet, all, size, { paper })[0] as DrawnFilm };
  const raw = await painting(`film-${look.name}`);
  if (!raw) return { look, films: [], heads: [] };
  const finished = new Map(
    shotsOn(raw, look.drawn).map(({ one, piece }): [string, Piece] => [keyOf(one.shot), piece]),
  );
  const shots = shotsOf(puppet, of);
  const drawBodies = (n: number) => drawFilm(puppet, shots, size, { sheets: n, paper, finished });
  let films = drawBodies(sheets ?? 1);
  // As few sheets as it takes. On the stage one unit is one pixel, or more in a large window.
  if (sheets === undefined)
    for (let n = 2; n < 9 && (films[0] as DrawnFilm).film.scale < 0.95; n++) films = drawBodies(n);
  const head = inTwo(puppet, still, finished.get(keyOf(still)) as Piece)?.head;
  return {
    look,
    films: films.map((drawn, i) => ({ name: `${name}-${i + 1}`, drawn })),
    heads: head ? headsOf(name, facesOf(puppet, of), head) : [],
  };
}

/** A part of the size is enough for a few heads, and is painted in half the time. In steps of 16, as models want it. */
const SMALL = { w: Math.round((W * 0.76) / 16) * 16, h: Math.round((H * 0.76) / 16) * 16 };

/**
 * One sheet for every mood, with the finished head beside those that have to be painted. Whoever paints many moods at once
 * mixes them up.
 */
function headsOf(name: string, faces: Shot[], head: Piece): Named[] {
  const puppet = headOf(plan.figures?.[name] as DrawnPuppet);
  const [still] = faces;
  if (!still) return [];
  return [...new Set(faces.map(({ mood }) => mood))].map((mood) => {
    const mine = faces.filter((face) => face.mood === mood);
    const [drawn] = drawFilm(puppet, mood ? [still, ...mine] : mine, SMALL, {
      paper,
      finished: new Map([[keyOf(still), head]]),
      most: 4,
    });
    const { film } = drawn as DrawnFilm;
    film.heads = true;
    return { name: [name, 'face', mood].filter(Boolean).join('-'), drawn: drawn as DrawnFilm };
  });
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

export const PAPER = toLab(
  ...([1, 3, 5].map((i) => Number.parseInt(paper.slice(i, i + 2), 16)) as [number, number, number]),
);

/** How much of what is drawn has the colour of the paper. It would be cut away with it. */
export function likePaper(mask: HTMLCanvasElement): number {
  const pixels = pixelsOf(mask);
  let [same, all] = [0, 0];
  for (let i = 0; i < pixels.length; i += 4) {
    if ((pixels[i + 3] as number) < 200) continue;
    all++;
    if (apartFrom(toLab(pixels[i] as number, pixels[i + 1] as number, pixels[i + 2] as number), PAPER) < 9)
      same++;
  }
  return same / Math.max(all, 1);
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

/** So many carried things go on one sheet, and still have some detail. */
const MOST = 15;
const cell = (across: number, count: number) => Math.min(W / across, H / Math.ceil(count / across));

/** Carried things on sheets, in a grid. */
export function itemsOf(): {
  ids: string[];
  boxes: Box[];
  picture: HTMLCanvasElement;
  mask: HTMLCanvasElement;
}[] {
  const all = Object.entries(plan.items ?? {});
  return Array.from({ length: Math.ceil(all.length / MOST) }, (_, n) => {
    const some = all.slice(n * MOST, (n + 1) * MOST);
    // As large as they go.
    const across = Array.from({ length: some.length }, (_one, i) => i + 1).reduce((best, wide) =>
      cell(wide, some.length) > cell(best, some.length) ? wide : best,
    );
    const [cw, ch] = [W / across, H / Math.ceil(some.length / across)];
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
