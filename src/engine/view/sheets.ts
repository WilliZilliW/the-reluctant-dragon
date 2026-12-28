import { type Lying, largestScale, layOutSheets, type SheetSize } from '../core/sheet';
import type { DrawnPuppet } from './figures';

/** One drawing on a sheet, and everybody who uses it: `ann/torso/plain`, or `ann@front/torso/plain` from the front. */
export interface SheetPart {
  names: string[];
  at: [x: number, y: number];
  /** The size of the drawing. On the sheet it is this times `scale`. */
  size: [w: number, h: number];
}

/** A sheet of loose parts, as it is written into a file. */
export interface Sheet {
  size: [w: number, h: number];
  scale: number;
  parts: SheetPart[];
}

interface Piece {
  names: string[];
  canvas: HTMLCanvasElement;
}

/** Too small for anybody but the game itself to draw, unless a game says something else. */
export const FACE = /^(eyes|mouth|brows|nose|lids)$/;

/** Every drawing of these figures from every side, each only once. */
export function piecesOf(figures: Record<string, DrawnPuppet>, leave: RegExp = FACE): Piece[] {
  const found = new Map<string, Piece>();
  const collect = (who: string, puppet: DrawnPuppet) => {
    for (const { id, drawings } of puppet.parts) {
      if (leave.test(id)) continue;
      for (const [shows, { source }] of Object.entries(drawings)) {
        if (!(source instanceof HTMLCanvasElement)) throw new Error(`${who}/${id}/${shows} is not a canvas`);
        const look = source.toDataURL();
        const piece = found.get(look) ?? { names: [], canvas: source };
        piece.names.push(`${who}/${id}/${shows}`);
        found.set(look, piece);
      }
    }
    if (puppet.sides?.front) collect(`${who}@front`, puppet.sides.front);
    if (puppet.sides?.back) collect(`${who}@back`, puppet.sides.back);
  };
  for (const [who, puppet] of Object.entries(figures)) collect(who, puppet);
  return [...found.values()];
}

const canvasOf = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  ctx.imageSmoothingQuality = 'high';
  return [canvas, ctx];
};

export interface DrawnSheet {
  sheet: Sheet;
  /** The parts on paper, to be painted over, and the same without paper, for cutting them out again. */
  picture: HTMLCanvasElement;
  mask: HTMLCanvasElement;
}

/** Draws all parts of some figures on sheets. They are as large as they fit on so many sheets. */
export function drawSheets(
  figures: Record<string, DrawnPuppet>,
  size: SheetSize,
  { sheets = 1, paper = '#e9e2d0', leave = FACE }: { sheets?: number; paper?: string; leave?: RegExp } = {},
): DrawnSheet[] {
  const pieces = piecesOf(figures, leave);
  const sizes = pieces.map(({ canvas }) => ({ w: canvas.width, h: canvas.height }));
  const scale = largestScale(sizes, size, sheets, 1.5);
  const lying = layOutSheets(sizes, size, scale);
  return Array.from({ length: Math.max(0, ...lying.map(({ sheet }) => sheet + 1)) }, (_, i) => {
    const [mask, ctx] = canvasOf(size.w, size.h);
    const parts: SheetPart[] = [];
    pieces.forEach(({ canvas, names }, n) => {
      const { sheet, at } = lying[n] as Lying;
      if (sheet !== i) return;
      ctx.drawImage(canvas, at[0], at[1], canvas.width * scale, canvas.height * scale);
      parts.push({ names, at, size: [canvas.width, canvas.height] });
    });
    const [picture, on] = canvasOf(size.w, size.h);
    on.fillStyle = paper;
    on.fillRect(0, 0, size.w, size.h);
    on.drawImage(mask, 0, 0);
    return { sheet: { size: [size.w, size.h], scale, parts }, picture, mask };
  });
}

/**
 * Exchanges drawings of figures for those on finished sheets. The joints stay where they are, and whatever is on no
 * sheet, such as the face, stays drawn. A sheet that came back larger than it went out is that much sharper.
 */
export function withSheets(
  figures: Record<string, DrawnPuppet>,
  sheets: Record<string, Sheet>,
  images: Record<string, HTMLImageElement | HTMLCanvasElement>,
): Record<string, DrawnPuppet> {
  for (const [name, { size, scale, parts }] of Object.entries(sheets)) {
    const image = images[name];
    if (!image) throw new Error(`The sheet ${name} is missing`);
    const wide = 'naturalWidth' in image ? image.naturalWidth : image.width;
    const larger = wide / size[0];
    for (const { names, at, size: drawn } of parts) {
      const by = scale * larger;
      const [canvas, ctx] = canvasOf(Math.round(drawn[0] * by), Math.round(drawn[1] * by));
      ctx.drawImage(image, -at[0] * larger, -at[1] * larger);
      for (const full of names) {
        const [who = '', id, shows = ''] = full.split('/');
        const [person = '', side] = who.split('@');
        const puppet = figures[person];
        const seen = side === 'front' || side === 'back' ? puppet?.sides?.[side] : puppet;
        const part = seen?.parts.find((one) => one.id === id);
        const old = part?.drawings[shows];
        if (!part || !old) throw new Error(`${full} is on the sheet ${name}, but nobody has such a part`);
        part.drawings[shows] = {
          source: canvas,
          joint: [old.joint[0] * by, old.joint[1] * by],
          density: (old.density ?? 1) * by,
        };
      }
    }
  }
  return figures;
}
