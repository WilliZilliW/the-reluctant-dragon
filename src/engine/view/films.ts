import { filmed, HEAD, poseOf, type Shot } from '../core/film';
import type { Drawing } from '../core/puppet';
import { largestScale, layOutSheets, type SheetSize, spread } from '../core/sheet';
import type { DrawnPuppet } from './figures';
import { stamp } from './plain';
import type { DrawnSheet } from './sheets';

/** One drawing of a figure on a sheet of them. */
export interface FilmShot {
  shot: Shot;
  at: [x: number, y: number];
  size: [w: number, h: number];
  /** The point on the ground between the feet, measured from `at`. */
  foot: [x: number, y: number];
  /** Where the head goes, in units measured from the ground between the feet, if it has a drawing of its own. */
  head?: { at: [x: number, y: number]; turn: number };
}

/** A sheet with whole figures in several positions, as it is written into a file. */
export interface Film {
  size: [w: number, h: number];
  /** Pixels for one unit of the figure. */
  scale: number;
  shots: FilmShot[];
  /** They are the heads of the figure, and `foot` is the joint of the neck. */
  heads?: true;
}

export interface DrawnFilm extends Omit<DrawnSheet, 'sheet'> {
  film: Film;
  /** The figures alone, without the paper: what the painting is compared with. */
  dolls: HTMLCanvasElement;
}

type Box = [left: number, top: number, right: number, bottom: number];

const canvasOf = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  ctx.imageSmoothingQuality = 'high';
  return [canvas, ctx];
};

/** How far the figure reaches in one position, measured from the ground between its feet, in units. */
function reachOf(puppet: DrawnPuppet, shot: Shot): Box {
  const { seen, pose } = poseOf(puppet, shot);
  const half = Math.ceil(puppet.tall * 0.8);
  // Small is enough to measure, and quicker.
  const by = Math.min(1, 200 / puppet.tall);
  const side = Math.ceil(half * 2 * by);
  const [, ctx] = canvasOf(side, side);
  stamp(ctx, seen as DrawnPuppet, pose, side / 2, side * 0.8, by);
  const { data } = ctx.getImageData(0, 0, side, side);
  let [left, top, right, bottom] = [side, side, -1, -1];
  for (let i = 3; i < data.length; i += 4)
    if ((data[i] as number) > 20) {
      const [x, y] = [((i - 3) / 4) % side, Math.floor((i - 3) / 4 / side)];
      [left, top, right, bottom] = [
        Math.min(left, x),
        Math.min(top, y),
        Math.max(right, x),
        Math.max(bottom, y),
      ];
    }
  if (right < 0) throw new Error(`Nothing is seen in ${shot.name}`);
  return [
    (left - 1 - side / 2) / by,
    (top - 1 - side * 0.8) / by,
    (right + 2 - side / 2) / by,
    (bottom + 2 - side * 0.8) / by,
  ];
}

export const keyOf = ({ name, side }: Shot): string => name + (side ?? '');

/**
 * Draws a figure in many positions on sheets, to be painted over. All stand on the same line in their row.
 *
 * `worn` is the same figure with other drawings, such as those of its first painting, and is what the painter gets to see.
 * `painted` has positions that need not be put together, by `keyOf`. The outlines are still those of `puppet`. `most` is how many pixels a unit gets if there is room.
 */
export function drawFilm(
  puppet: DrawnPuppet,
  shots: Shot[],
  size: SheetSize,
  {
    sheets = 1,
    paper = '#e9e2d0',
    worn = puppet,
    painted = new Map(),
    most = 2,
  }: {
    sheets?: number;
    paper?: string;
    worn?: DrawnPuppet;
    painted?: Map<string, Drawing<HTMLCanvasElement>>;
    most?: number;
  } = {},
): DrawnFilm[] {
  // Whatever has been painted already can be larger than the drawing.
  const reaches = shots.map((shot): Box => {
    const [a, b] = [reachOf(puppet, shot), reachOf(worn, shot)];
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
  });
  const [top, bottom] = [Math.min(...reaches.map((r) => r[1])), Math.max(...reaches.map((r) => r[3]))];
  const pieces = reaches.map(([left, , right]) => ({ w: right - left, h: bottom - top }));
  // Room between them for hair, hats and coats that are larger than the drawing.
  const paperSize = { gap: 28, ...size, inOrder: true };
  const scale = largestScale(pieces, paperSize, sheets, most);
  const lying = spread(layOutSheets(pieces, paperSize, scale), pieces, paperSize, scale);
  return Array.from({ length: Math.max(...lying.map(({ sheet }) => sheet)) + 1 }, (_, i) => {
    const [mask, ctx] = canvasOf(size.w, size.h);
    const [picture, on] = canvasOf(size.w, size.h);
    on.fillStyle = paper;
    on.fillRect(0, 0, size.w, size.h);
    const [dolls, plainly] = canvasOf(size.w, size.h);
    const placed = lying.flatMap(({ sheet, at }, n): FilmShot[] => {
      if (sheet !== i) return [];
      const shot = shots[n] as Shot;
      const { w, h } = pieces[n] as { w: number; h: number };
      const foot: [number, number] = [-(reaches[n] as Box)[0] * scale, -top * scale];
      const { seen, pose } = poseOf(puppet, shot);
      const ground: [number, number] = [at[0] + foot[0], at[1] + foot[1]];
      stamp(ctx, seen as DrawnPuppet, pose, ...ground, scale);
      const ready = painted.get(keyOf(shot));
      if (ready) {
        const by = scale / (ready.density ?? 1);
        const [x, y] = [ground[0] - ready.joint[0] * by, ground[1] - ready.joint[1] * by];
        plainly.drawImage(ready.source, x, y, ready.source.width * by, ready.source.height * by);
      } else stamp(plainly, poseOf(worn, shot).seen as DrawnPuppet, pose, ...ground, scale);
      return [{ shot, at, size: [Math.ceil(w * scale), Math.ceil(h * scale)], foot }];
    });
    on.drawImage(dolls, 0, 0);
    return { film: { size: [size.w, size.h], scale, shots: placed }, picture, mask, dolls };
  });
}

/** How far round its place a drawing may reach, in pixels of the sheet: half of the gap. */
export const SPARE = 14;

/** A figure out of finished sheets. `puppet` is the one that showed the positions. */
export function fromFilm(
  puppet: DrawnPuppet,
  films: Film[],
  images: (HTMLImageElement | HTMLCanvasElement)[],
): DrawnPuppet {
  const drawings = (heads: boolean) =>
    new Map(
      films.flatMap((film, i) =>
        (film.heads ?? false) === heads
          ? film.shots.map((one) => [keyOf(one.shot), { film, one, image: images[i] }] as const)
          : [],
      ),
    );
  const cutOut = (found: { film: Film; one: FilmShot; image?: HTMLImageElement | HTMLCanvasElement }) => {
    const { film, one, image } = found;
    if (!image) return undefined;
    const larger = ('naturalWidth' in image ? image.naturalWidth : image.width) / film.size[0];
    const [w, h] = one.size.map((side) => Math.round((side + 2 * SPARE) * larger)) as [number, number];
    const [source, ctx] = canvasOf(w, h);
    ctx.drawImage(image, -(one.at[0] - SPARE) * larger, -(one.at[1] - SPARE) * larger);
    return {
      source,
      joint: [(one.foot[0] + SPARE) * larger, (one.foot[1] + SPARE) * larger],
      density: film.scale * larger,
      ...(one.head && { holds: { [HEAD]: one.head } }),
    } satisfies Drawing<HTMLCanvasElement>;
  };
  const [placed, heads] = [drawings(false), drawings(true)];
  const shots = [...placed.values()].map(({ one }) => one.shot);
  return filmed<HTMLImageElement | HTMLCanvasElement>(
    puppet,
    shots,
    (shot) => {
      const found = placed.get(keyOf(shot));
      return found && cutOut(found);
    },
    Object.fromEntries(
      [...heads.values()].flatMap((found) => {
        const drawing = cutOut(found);
        return drawing ? [[found.one.shot.name, drawing]] : [];
      }),
    ),
  );
}
