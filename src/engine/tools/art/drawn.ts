import { apartFrom, toLab } from '../../core/colour';
import { facesOf, headIn, headOf, type Shot, shotsOf } from '../../core/film';
import { type ArtPlan, CLOSE, type FilmPlan, type SheetPlan } from '../../view/art-plan';
import type { DrawnPuppet } from '../../view/figures';
import { type DrawnFilm, drawFilm, keyOf, reachOf, SPARE } from '../../view/films';
import { loadImage } from '../../view/painted';
import { drawSheets, FACE } from '../../view/sheets';
import type { Piece } from './heads';
import {
  type Box,
  boundsOf,
  type Ctx,
  canvasOf,
  cutOut,
  inSize,
  movedBy,
  pixelsOf,
  recoloured,
} from './paint-over';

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

/** How far round every drawing on a sheet is nothing else. A painted hand can be larger than the drawn one. */
function roomIn({ film }: DrawnFilm): number {
  let least = 60;
  for (const [i, { at, size }] of film.shots.entries())
    for (const other of film.shots.slice(i + 1)) {
      const across = Math.max(other.at[0] - at[0] - size[0], at[0] - other.at[0] - other.size[0]);
      const down = Math.max(other.at[1] - at[1] - size[1], at[1] - other.at[1] - other.size[1]);
      least = Math.min(least, Math.max(across, down) / 2);
    }
  return Math.max(SPARE, Math.floor(least));
}

/** Every position on a painted sheet, cut out of it. */
export function shotsOn(raw: HTMLCanvasElement, { film, mask: small }: DrawnFilm, spare = SPARE) {
  const by = raw.width / film.size[0];
  const mask = inSize(small, raw.width, raw.height);
  return film.shots.map((one) => {
    const box = {
      x: Math.round((one.at[0] - spare) * by),
      y: Math.round((one.at[1] - spare) * by),
      w: Math.round((one.size[0] + 2 * spare) * by),
      h: Math.round((one.size[1] + 2 * spare) * by),
    };
    const moved = film.heads ? ([0, 0] as const) : movedBy(raw, mask, box, Math.min(box.w, box.h) * 0.5);
    // The paper with the drawing goes along, so that the two lie on each other again.
    const [there, along] = moved.some(Boolean)
      ? [
          { ...box, x: box.x + moved[0], y: box.y + moved[1] },
          canvasOf(mask.width, mask.height, (ctx) => ctx.drawImage(mask, moved[0], moved[1])),
        ]
      : [box, mask];
    const { canvas, painted, drawn, covered } = cutOut(raw, along, there, !film.heads);
    // It stands where its own feet are. Heads are compared with each other instead.
    const foot: [number, number] = [one.foot[0], one.foot[1] + (film.heads ? 0 : painted[1] - drawn[1]) / by];
    const tall = (painted[1] - painted[0]) / (drawn[1] - drawn[0]);
    const piece: Piece = {
      source: canvas,
      joint: [(foot[0] + spare) * by, (foot[1] + spare) * by],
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
 * is a painting of that, also the sheets with their positions, a few large ones on each beside a finished one, and its
 * head, from which every face is painted.
 */
export async function filmsOf(
  name: string,
  { sheets, ...of }: FilmPlan,
): Promise<{
  look: Named;
  first: { shot: Shot; piece: Piece }[];
  films: Named[];
  faces: Shot[];
  close?: Close;
}> {
  const puppet = plan.figures?.[name];
  if (!puppet) throw new Error(`No figure ${name}`);
  const size = { w: W, h: H };
  const { front, back } = puppet.sides ?? {};
  const still: Shot = { name: 'rest', move: 'rest', at: 0 };
  const shots = shotsOf(puppet, of);
  const all: Shot[] = [
    still,
    ...(front ? [{ ...still, side: 'front' } as const] : []),
    ...(back ? [{ ...still, side: 'back' } as const] : []),
  ];
  const look = { name: `${name}-look`, drawn: drawFilm(puppet, all, size, { paper })[0] as DrawnFilm };
  const raw = await painting(`film-${look.name}`);
  if (!raw) return { look, first: [], films: [], faces: [] };
  const painted = shotsOn(raw, look.drawn, roomIn(look.drawn)).map(({ one, piece }) => ({
    shot: one.shot,
    piece,
  }));
  const faces = facesOf(puppet, of);
  const best = painted.find(({ shot }) => !shot.side);
  const ready = new Map(painted.map(({ shot, piece }) => [keyOf(shot), piece]));
  const drawBodies = (n: number) => drawFilm(puppet, shots, size, { sheets: n, paper, painted: ready });
  let films = drawBodies(sheets ?? 1);
  // Large enough for hands, buttons and pockets: what is only a few pixels large, a painter paints as they please.
  const large = look.drawn.film.scale * 0.9;
  if (sheets === undefined)
    for (let n = 2; n < 30 && (films[0] as DrawnFilm).film.scale < large; n++) films = drawBodies(n);
  return {
    look,
    first: painted,
    films: films.map((drawn, i) => ({ name: `${name}-${i + 1}`, drawn })),
    faces,
    ...(faces.length > 0 && { close: closeOf(puppet, best, of.bare || !!of.made, of.made ? 1.2 : 1.5) }),
  };
}

/** The head out of the first painting with its shoulders, large. Every face of somebody is painted from this picture. */
export interface Close {
  /** The position in that painting. */
  shot: Shot;
  /** What the painter gets to see. */
  picture: HTMLCanvasElement;
  /** Where the ground between the feet is in it, and how many pixels a unit has. */
  joint: [x: number, y: number];
  density: number;
}

/** `whole` measures the head, however large it is, and `room` is how much more than that is seen. */
function closeOf(
  puppet: DrawnPuppet,
  best: { shot: Shot; piece: Piece } | undefined,
  whole: boolean | undefined,
  room: number,
): Close | undefined {
  const held = best && headIn(puppet, best.shot);
  if (!best || !held) return undefined;
  const high = puppet.tall + held.at[1];
  // The head of an animal is not on top of its neck but before it, and that of a tree has a crown, so it has to be measured.
  const [left, top, right, bottom] = whole
    ? reachOf(headOf(puppet) as DrawnPuppet, { name: 'rest', move: 'rest', at: 0 })
    : [-high * 0.5, -high, high * 0.5, high * 0.16];
  // The hair, the nose and the shoulders are seen, and there is paper round them.
  const density = CLOSE / (whole ? Math.max(right - left, bottom - top) * room : high * 1.9);
  const angle = (held.turn * Math.PI) / 180;
  const [across, up] = [(left + right) / 2, -(top + bottom) / 2];
  const middle = [
    held.at[0] + Math.cos(angle) * across + Math.sin(angle) * up,
    held.at[1] + Math.sin(angle) * across - Math.cos(angle) * up,
  ];
  const joint = middle.map((at) => CLOSE / 2 - at * density) as [number, number];
  const { source, joint: feet, density: fine } = best.piece;
  const picture = canvasOf(CLOSE, CLOSE, (ctx) => {
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, CLOSE, CLOSE);
    ctx.translate(...joint);
    ctx.scale(density / fine, density / fine);
    ctx.drawImage(source, -feet[0], -feet[1]);
  });
  return { shot: best.shot, picture, joint, density };
}

/** `ann-face`, and for the others `ann-face-cross-a`. */
export const faceName = (name: string, { name: face }: Shot): string =>
  [name, 'face', ...face.split('~').slice(1)].join('-');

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
