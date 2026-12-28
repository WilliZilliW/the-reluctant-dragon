/** Where a piece lies on a sheet: which sheet, and its upper left corner there. */
export interface Lying {
  sheet: number;
  at: [x: number, y: number];
}

export interface SheetSize {
  w: number;
  h: number;
  /** Empty paper round every piece. A brush does not stop exactly at the line. */
  gap?: number;
  /** One after the other, as the pictures of a film. Without this the highest come first, which takes less paper. */
  inOrder?: boolean;
}

/**
 * Lays pieces in rows on as few sheets as it takes. They keep the size that they have, times `scale`: whoever paints a
 * piece smaller loses its face. The order of what comes back is that of the pieces.
 */
export function layOutSheets(
  pieces: { w: number; h: number }[],
  { w: wide, h: high, gap = 16, inOrder = false }: SheetSize,
  scale = 1,
): Lying[] {
  const lying: Lying[] = [];
  const order = pieces.map((_, i) => i);
  if (!inOrder) order.sort((a, b) => (pieces[b]?.h ?? 0) - (pieces[a]?.h ?? 0));
  let [sheet, x, y, row] = [0, gap, gap, 0];
  for (const i of order) {
    const { w, h } = pieces[i] as { w: number; h: number };
    const [mine, tall] = [Math.ceil(w * scale), Math.ceil(h * scale)];
    if (mine + 2 * gap > wide || tall + 2 * gap > high)
      throw new Error(`A piece of ${mine} x ${tall} does not fit on a sheet of ${wide} x ${high}`);
    if (x + mine + gap > wide) [x, y, row] = [gap, y + row + gap, 0];
    if (y + tall + gap > high) [sheet, x, y, row] = [sheet + 1, gap, gap, 0];
    lying[i] = { sheet, at: [x, y] };
    x += mine + gap;
    row = Math.max(row, tall);
  }
  return lying;
}

/**
 * Moves the pieces of every row apart, so that they fill it. Where a painter finds an empty corner, they like to add
 * somebody.
 */
export function spread(
  lying: Lying[],
  pieces: { w: number }[],
  { w: wide, gap = 16 }: SheetSize,
  scale = 1,
): Lying[] {
  return lying.map(({ sheet, at: [x, y] }) => {
    const row = lying.flatMap((one, i) =>
      one.sheet === sheet && one.at[1] === y
        ? [{ x: one.at[0], w: Math.ceil((pieces[i]?.w ?? 0) * scale) }]
        : [],
    );
    const free = wide - gap - Math.max(...row.map((one) => one.x + one.w));
    const before = row.filter((one) => one.x < x).length;
    return { sheet, at: [Math.round(x + (free * (before + 0.5)) / row.length), y] };
  });
}

/** The largest scale, up to `most`, at which the pieces fit on so many sheets. */
export function largestScale(
  pieces: { w: number; h: number }[],
  size: SheetSize,
  sheets = 1,
  most = 1,
): number {
  for (let scale = most; scale > 0.05; scale -= 0.01) {
    const [wide, high] = [size.w, size.h].map((side) => side - 2 * (size.gap ?? 16)) as [number, number];
    if (pieces.some(({ w, h }) => Math.ceil(w * scale) > wide || Math.ceil(h * scale) > high)) continue;
    if (layOutSheets(pieces, size, scale).every(({ sheet }) => sheet < sheets))
      return Number(scale.toFixed(2));
  }
  throw new Error('The pieces do not fit');
}
