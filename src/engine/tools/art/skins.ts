import { apartFrom, fromLab, type Lab } from '../../core/colour';
import { HEAD, headParts, poseOf, type Shot } from '../../core/film';
import { type Laid, layOut, type Pose } from '../../core/puppet';
import type { DrawnPuppet } from '../../view/figures';
import { stamp } from '../../view/plain';
import { farFrom, type Piece } from './heads';
import { blurred, type Ctx, canvasOf, labAt, pixelsOf } from './paint-over';

/**
 * A figure is painted once, and then cut into its parts and put into every other position like a puppet of paper. That is
 * what the painter gets to paint over. So a pocket, a nose and a lock of hair come from one and the same picture
 * everywhere, instead of being thought of anew each time.
 */

type Drawings = DrawnPuppet['parts'][number]['drawings'];
type Drawing = Drawings[string];

/** Units round a part that may belong to it as well: hair and folds go further than the drawing. */
const MARGIN = 20;

const across = ({ source }: Drawing): [number, number] => [source.width, source.height];

/** Puts whatever is drawn with it where a part lies. */
function lie(ctx: Ctx, { x, y, turn, wide, tall }: Laid, [jx, jy]: [number, number], density: number): void {
  ctx.setTransform(1, 0, 0, 1, jx + x * density, jy + y * density);
  ctx.rotate((turn * Math.PI) / 180);
  ctx.scale(wide * density, tall * density);
}

/** For every pixel the nearest one that has something, or -1 if none has. */
function nearestOf(w: number, h: number, has: (i: number) => boolean): Int32Array {
  const from = Int32Array.from({ length: w * h }, (_, i) => (has(i) ? i : -1));
  const far = (i: number, x: number, y: number) =>
    i < 0 ? Number.POSITIVE_INFINITY : ((i % w) - x) ** 2 + (Math.floor(i / w) - y) ** 2;
  const look = (i: number, steps: [number, number][]) => {
    const [x, y] = [i % w, Math.floor(i / w)];
    let best = from[i] as number;
    for (const [dx, dy] of steps) {
      if (x + dx < 0 || x + dx >= w || y + dy < 0 || y + dy >= h) continue;
      const other = from[i + dy * w + dx] as number;
      if (far(other, x, y) < far(best, x, y)) best = other;
    }
    from[i] = best;
  };
  const back: [number, number][] = [
    [-1, 0],
    [0, -1],
    [-1, -1],
    [1, -1],
  ];
  const on = back.map(([x, y]): [number, number] => [-x, -y]);
  for (let round = 0; round < 2; round++) {
    for (let i = 0; i < from.length; i++) look(i, back);
    for (let i = from.length - 1; i >= 0; i--) look(i, on);
  }
  return from;
}

/** Which part the drawing has at every pixel of a picture of this size, by its number. -1 where there is none. */
function ownersOf(
  seen: DrawnPuppet,
  laid: Laid[],
  joint: [number, number],
  density: number,
  w: number,
  h: number,
): Int16Array {
  const owner = new Int16Array(w * h).fill(-1);
  // A head is one piece, with whatever is in the face.
  const face = headParts(seen);
  const head = laid.findIndex(({ id }) => id === HEAD);
  laid.forEach((one, n) => {
    const drawing = seen.parts.find(({ id }) => id === one.id)?.drawings[one.shows];
    if (!drawing) return;
    const alone = pixelsOf(
      canvasOf(w, h, (ctx) => {
        lie(ctx, one, joint, density);
        ctx.scale(1 / (drawing.density ?? 1), 1 / (drawing.density ?? 1));
        ctx.drawImage(drawing.source, -drawing.joint[0], -drawing.joint[1]);
      }),
    );
    for (let i = 0; i < owner.length; i++)
      if ((alone[i * 4 + 3] as number) > 128) owner[i] = face.has(one.id) ? head : n;
  });
  return owner;
}

/** How far a painter may be from the drawing where two parts meet, in units of a figure that is 400 high. */
const BAND = 9;

/**
 * Which part is painted at every pixel. The painter does not put a sleeve exactly where the drawing has it, so near the
 * place where two parts meet the border goes along the lines in the painting.
 */
function partsIn(seen: DrawnPuppet, laid: Laid[], { source, joint, density }: Piece): Int16Array {
  const { width: w, height: h } = source;
  const pixels = pixelsOf(source);
  const there = (i: number) => (pixels[i * 4 + 3] as number) > 128;
  const drawn = ownersOf(seen, laid, joint, density, w, h);
  const near = nearestOf(w, h, (i) => (drawn[i] as number) >= 0);
  const owner = Int16Array.from({ length: w * h }, (_, i) =>
    there(i) && (near[i] as number) >= 0 ? (drawn[near[i] as number] as number) : -1,
  );
  // Whatever is well inside a part is certain. The rest goes to the one that is reached without crossing a line.
  const borders = nearestOf(w, h, (i) =>
    [i % w > 0 ? i - 1 : i, i % w < w - 1 ? i + 1 : i, i - w, i + w].some(
      (next) => owner[i] !== -1 && (owner[next] ?? -1) !== -1 && owner[next] !== owner[i],
    ),
  );
  const band = ((BAND * seen.tall) / 400) * density;
  const deep = Uint8Array.from({ length: w * h }, (_, i) => {
    const border = borders[i] as number;
    if (border < 0) return 1;
    return ((border % w) - (i % w)) ** 2 + (Math.floor(border / w) - Math.floor(i / w)) ** 2 > band ** 2
      ? 1
      : 0;
  });
  // A narrow part has nothing that is so far from its neighbours, and is left as it was drawn.
  const certain = new Set<number>();
  deep.forEach((is, i) => {
    if (is) certain.add(owner[i] as number);
  });
  const cost = new Float32Array(w * h).fill(Number.POSITIVE_INFINITY);
  const waiting: number[][] = [];
  const put = (i: number, far: number) => {
    cost[i] = far;
    const step = Math.floor(far);
    waiting[step] ??= [];
    (waiting[step] as number[]).push(i);
  };
  const labs = Array.from({ length: w * h }, (_, i) => (there(i) ? labAt(pixels, i * 4) : undefined));
  owner.forEach((mine, i) => {
    if (mine >= 0 && (deep[i] || !certain.has(mine))) put(i, 0);
  });
  for (let step = 0; step < waiting.length; step++)
    for (const i of waiting[step] ?? []) {
      if (Math.floor(cost[i] as number) !== step) continue;
      for (const next of [i % w > 0 ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w]) {
        const [from, to] = [labs[i], labs[next]];
        if (!from || !to) continue;
        const far = (cost[i] as number) + 1 + apartFrom(from, to) * 0.8;
        if (far >= (cost[next] as number)) continue;
        owner[next] = owner[i] as number;
        put(next, far);
      }
    }
  return owner;
}

/** A part as it lies by itself, with what is known of it. */
interface Skin {
  canvas: HTMLCanvasElement;
  joint: [number, number];
  density: number;
  /** Where the painting has shown it. */
  known: Uint8Array;
  /** Where the drawing has it. */
  drawn: Uint8Array;
  /** Where something in front of it hides it. Where nothing does and it is not there, there is nothing. */
  hidden: Uint8Array;
  share: number;
  /** How good it is: how much of it is seen, and how much of its outline has paper round it and not other parts. */
  good: number;
}

/** As much of a part as this beside something that lies on it belongs to that: its line and its shadow. In units. */
const SHADE = 2.6;

const has = (canvas: HTMLCanvasElement): Uint8Array => {
  const pixels = pixelsOf(canvas);
  return Uint8Array.from({ length: canvas.width * canvas.height }, (_, i) =>
    (pixels[i * 4 + 3] as number) > 128 ? 1 : 0,
  );
};

/** One part cut out of a painted figure and turned back to how it lies by itself. */
function skinOf(drawing: Drawing, one: Laid, piece: Piece, owner: Int16Array, n: number): Skin {
  const { density: fine = 1 } = drawing;
  const { density } = piece;
  const [w, h] = across(drawing).map((side) => Math.ceil((side / fine + 2 * MARGIN) * density)) as [
    number,
    number,
  ];
  const joint = drawing.joint.map((at) => (at / fine + MARGIN) * density) as [number, number];
  const back = (picture: HTMLCanvasElement) =>
    canvasOf(w, h, (ctx) => {
      ctx.translate(...joint);
      ctx.scale(1 / one.wide, 1 / one.tall);
      ctx.rotate((-one.turn * Math.PI) / 180);
      ctx.drawImage(picture, -piece.joint[0] - one.x * density, -piece.joint[1] - one.y * density);
    });
  const { width: wide, height: high } = piece.source;
  const where = (is: (mine: number) => boolean) =>
    canvasOf(wide, high, (ctx) => {
      const data = ctx.createImageData(wide, high);
      for (let i = 0; i < owner.length; i++) if (is(owner[i] as number)) data.data[i * 4 + 3] = 255;
      ctx.putImageData(data, 0, 0);
    });
  const front = where((mine) => mine > n);
  const beside = farFrom(front);
  // Without the teeth that the border between two parts has.
  const mine = pixelsOf(
    blurred(
      where((one) => one === n),
      0.8 * density,
    ),
  );
  const canvas = back(
    canvasOf(wide, high, (ctx) => {
      ctx.drawImage(piece.source, 0, 0);
      const data = ctx.getImageData(0, 0, wide, high);
      for (let i = 0; i < owner.length; i++) {
        // Beside the paper the outline is that of the painting.
        const own = owner[i] === n || (mine[i * 4 + 3] as number) > 128;
        const lost = (beside[i] as number) < SHADE * density || (mine[i * 4 + 3] as number) < 100;
        if (!own || lost) data.data[i * 4 + 3] = 0;
      }
      ctx.putImageData(data, 0, 0);
    }),
  );
  const drawn = has(
    canvasOf(w, h, (ctx) => {
      ctx.translate(...joint);
      ctx.scale(density / fine, density / fine);
      ctx.drawImage(drawing.source, -drawing.joint[0], -drawing.joint[1]);
    }),
  );
  const known = has(canvas);
  const covered = back(
    canvasOf(wide, high, (ctx) => {
      const data = ctx.createImageData(wide, high);
      beside.forEach((far, i) => {
        data.data[i * 4 + 3] = far < SHADE * density + 1 ? 255 : 0;
      });
      ctx.putImageData(data, 0, 0);
    }),
  );
  // The painter does not keep to the line, so what has been taken away belongs to it as well.
  const own = has(back(where((one) => one === n)));
  const hidden = has(covered).map((is, i) => (is && (drawn[i] || own[i]) && !known[i] ? 1 : 0));
  const count = (of: Uint8Array) => of.reduce((sum, is) => sum + is, 0);
  const all = count(known) + count(hidden);
  const share = count(known) / Math.max(all, 1);
  let [free, border] = [0, 0];
  owner.forEach((one, i) => {
    if (one !== n) return;
    for (const next of [i - 1, i + 1, i - wide, i + wide]) {
      if (owner[next] === n) continue;
      border++;
      if ((owner[next] ?? -1) < 0) free++;
    }
  });
  const good = share * (0.5 + (0.5 * free) / Math.max(border, 1));
  return { canvas, joint, density, known, drawn, hidden, share, good };
}

const meanOf = (pixels: Uint8ClampedArray, where: (i: number) => boolean): Lab | undefined => {
  const sum: Lab = [0, 0, 0];
  let count = 0;
  for (let i = 0; i < pixels.length / 4; i++) {
    if (!where(i)) continue;
    labAt(pixels, i * 4).forEach((c, n) => {
      sum[n] = (sum[n] as number) + c;
    });
    count++;
  }
  return count > 0 ? (sum.map((c) => c / count) as Lab) : undefined;
};

/** Everything a little lighter, darker or of another colour. */
function shifted(canvas: HTMLCanvasElement, by: Lab): HTMLCanvasElement {
  const pixels = pixelsOf(canvas);
  return canvasOf(canvas.width, canvas.height, (ctx) => {
    const data = ctx.createImageData(canvas.width, canvas.height);
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] === 0) continue;
      const lab = labAt(pixels, i).map((c, n) => c + (by[n] as number)) as Lab;
      fromLab(lab).forEach((c, n) => {
        data.data[i + n] = c;
      });
      data.data[i + 3] = pixels[i + 3] as number;
    }
    ctx.putImageData(data, 0, 0);
  });
}

/** What is hidden of one skin, from another one of the same shape. */
function added(skin: Skin, other: Skin, by: Lab = [0, 0, 0]): Skin {
  if (other.canvas.width !== skin.canvas.width || other.canvas.height !== skin.canvas.height) return skin;
  const from = pixelsOf(shifted(other.canvas, by));
  const known = Uint8Array.from(skin.known);
  const hidden = Uint8Array.from(skin.hidden);
  const canvas = canvasOf(skin.canvas.width, skin.canvas.height, (ctx) => {
    ctx.drawImage(skin.canvas, 0, 0);
    const data = ctx.getImageData(0, 0, skin.canvas.width, skin.canvas.height);
    for (let i = 0; i < known.length; i++) {
      if (!hidden[i] || other.hidden[i]) continue;
      hidden[i] = 0;
      if (!other.known[i]) continue;
      for (const n of [0, 1, 2, 3]) data.data[i * 4 + n] = from[i * 4 + n] as number;
      known[i] = 1;
    }
    ctx.putImageData(data, 0, 0);
  });
  const count = (of: Uint8Array) => of.reduce((sum, is) => sum + is, 0);
  return { ...skin, canvas, known, hidden, share: count(known) / Math.max(count(known) + count(hidden), 1) };
}

/** What nobody has seen gets the colour of what is round it. */
function filled({ canvas, known, hidden }: Skin, tall: number): HTMLCanvasElement {
  return coloured(canvas, (i) => hidden[i] === 1 && known[i] === 0, tall);
}

/** `where` a picture has nothing, it gets the colours round that place, softly. `tall` is the height of the figure in pixels. */
function coloured(canvas: HTMLCanvasElement, where: (i: number) => boolean, tall: number): HTMLCanvasElement {
  const { width: w, height: h } = canvas;
  const pixels = pixelsOf(canvas);
  const missing: number[] = [];
  for (let i = 0; i < w * h; i++) if (where(i)) missing.push(i);
  if (missing.length === 0) return canvas;
  // The very edge is a line, or half of the paper.
  const depth = farFrom(
    canvasOf(w, h, (ctx) => {
      const data = ctx.createImageData(w, h);
      for (let i = 0; i < w * h; i++) data.data[i * 4 + 3] = (pixels[i * 4 + 3] as number) > 128 ? 0 : 255;
      ctx.putImageData(data, 0, 0);
    }),
  );
  const colours = new Map<number, [number, number, number]>();
  // First from near by, and from further away only where nothing is near.
  for (const [line, reach] of [
    [0.009, 0.012],
    [0.009, 0.03],
    [0.004, 0.07],
    [0, 0.15],
  ] as const) {
    const left = missing.filter((i) => !colours.has(i));
    if (left.length === 0) break;
    const pure = canvasOf(w, h, (ctx) => {
      const data = ctx.createImageData(w, h);
      for (let i = 0; i < w * h; i++) {
        if ((depth[i] as number) <= line * tall) continue;
        for (const n of [0, 1, 2, 3]) data.data[i * 4 + n] = pixels[i * 4 + n] as number;
      }
      ctx.putImageData(data, 0, 0);
    });
    // With what is seen through multiplied out, a soft picture is the mean of what is there.
    const soft = pixelsOf(blurred(pure, reach * tall));
    for (const i of left)
      if ((soft[i * 4 + 3] as number) > 20)
        colours.set(i, [0, 1, 2].map((n) => soft[i * 4 + n] as number) as [number, number, number]);
  }
  return canvasOf(w, h, (ctx) => {
    const data = ctx.createImageData(w, h);
    data.data.set(pixels);
    for (const [i, colour] of colours) {
      colour.forEach((c, n) => {
        data.data[i * 4 + n] = c;
      });
      data.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(data, 0, 0);
  });
}

/**
 * Closes the gaps at the joints of figures that have been put together. Only where the drawing has something, so that one
 * still sees through between two legs.
 */
export function closed(
  figures: HTMLCanvasElement,
  drawing: HTMLCanvasElement,
  tall: number,
): HTMLCanvasElement {
  const { width: w, height: h } = figures;
  const [is, was] = [has(figures), has(drawing)];
  const reach = tall * 0.022;
  const only = (which: (i: number) => boolean) =>
    canvasOf(w, h, (ctx) => {
      const data = ctx.createImageData(w, h);
      for (let i = 0; i < w * h; i++) data.data[i * 4 + 3] = which(i) ? 255 : 0;
      ctx.putImageData(data, 0, 0);
    });
  const from = farFrom(only((i) => is[i] === 1));
  const back = farFrom(only((i) => (from[i] as number) > reach));
  return coloured(figures, (i) => !is[i] && was[i] === 1 && (back[i] as number) > reach, tall);
}

const twinOf = (id: string): string =>
  id.replace(/\b(near|far)-/, (_, side) => (side === 'near' ? 'far-' : 'near-'));

type Painted = { shot: Shot; piece: Piece };

/**
 * The one of several paintings of a head in which the eyes, the brows and the mouth are most where the drawing has them. A
 * painter turns one head a little further than another, and one in which an eye is behind the nose can not show a feeling.
 */
export function bestHead(puppet: DrawnPuppet, painted: Painted[]): Painted | undefined {
  const side = 64;
  const middle: [number, number] = [side / 2, side * 0.85];
  const light = (picture: HTMLCanvasElement) => {
    const pixels = pixelsOf(blurred(picture, 0.8));
    return Float32Array.from({ length: side * side }, (_, i) => labAt(pixels, i * 4)[0]);
  };
  const alike = ({ shot, piece }: Painted): number => {
    const { seen, pose } = poseOf(puppet, shot) as { seen: DrawnPuppet; pose: Pose };
    const laid = layOut(seen, pose);
    const face = headParts(seen);
    const head = laid.find(({ id }) => id === HEAD);
    if (!head) return 0;
    // Both heads upright, with the neck at the same point.
    const by = (side * 0.75) / (seen.tall / 4);
    const upright = (draw: (ctx: Ctx) => void) =>
      canvasOf(side, side, (ctx) => {
        ctx.translate(...middle);
        ctx.rotate((-head.turn * Math.PI) / 180);
        ctx.scale(by, by);
        ctx.translate(-head.x, -head.y);
        draw(ctx);
      });
    const doll = (only: (part: string) => boolean) =>
      upright((ctx) =>
        stamp(
          ctx,
          { ...seen, parts: seen.parts.map((part) => (only(part.id) ? part : { ...part, drawings: {} })) },
          pose,
          0,
          0,
        ),
      );
    const spots = pixelsOf(doll((id) => face.has(id) && id !== HEAD));
    const was = light(doll((id) => face.has(id)));
    const is = light(
      upright((ctx) => {
        ctx.scale(1 / piece.density, 1 / piece.density);
        ctx.drawImage(piece.source, -piece.joint[0], -piece.joint[1]);
      }),
    );
    let best = -1;
    for (let dy = -5; dy <= 5; dy++)
      for (let dx = -5; dx <= 5; dx++) {
        const pairs: [number, number][] = [];
        for (let i = 0; i < side * side; i++) {
          const [x, y] = [(i % side) + dx, Math.floor(i / side) + dy];
          if ((spots[i * 4 + 3] as number) < 60 || x < 0 || y < 0 || x >= side || y >= side) continue;
          pairs.push([was[i] as number, is[y * side + x] as number]);
        }
        const mean = (n: 0 | 1) => pairs.reduce((sum, pair) => sum + pair[n], 0) / Math.max(pairs.length, 1);
        const [a, b] = [mean(0), mean(1)];
        let [both, first, second] = [0, 0, 0];
        for (const [x, y] of pairs) {
          both += (x - a) * (y - b);
          first += (x - a) ** 2;
          second += (y - b) ** 2;
        }
        best = Math.max(best, both / Math.max(Math.sqrt(first * second), 1));
      }
    return best;
  };
  const all = painted.map((one) => ({ one, alike: alike(one) }));
  return all.sort((a, b) => b.alike - a.alike)[0]?.one;
}

/** Where the parts of a figure are in its paintings. */
function skinsOf(puppet: DrawnPuppet, painted: Painted[]): Map<string, Skin> {
  const found = new Map<string, Skin[]>();
  const head = bestHead(puppet, painted);
  for (const { shot, piece } of painted) {
    const { seen, pose } = poseOf(puppet, shot) as { seen: DrawnPuppet; pose: Pose };
    const laid = layOut(seen, pose);
    const owner = partsIn(seen, laid, piece);
    const face = headParts(seen);
    laid.forEach((one, n) => {
      const drawing = seen.parts.find(({ id }) => id === one.id)?.drawings[one.shows];
      // Two heads are never quite the same, so all of it comes from one of them.
      if (!drawing || (face.has(one.id) && (one.id !== HEAD || piece !== head?.piece))) return;
      const key = `${one.id}/${one.shows}`;
      const skin = skinOf(drawing, one, piece, owner, n);
      found.set(key, [...(found.get(key) ?? []), skin]);
    });
  }
  // The one in which most of it is seen, with what is hidden there out of the others.
  return new Map(
    [...found].map(([key, all]) => [
      key,
      all.sort((a, b) => b.good - a.good).reduce((best, other) => added(best, other)),
    ]),
  );
}

/** The same figure from one side, with every part out of the paintings of it. */
function dressedIn(puppet: DrawnPuppet, painted: Painted[]): DrawnPuppet {
  const skins = skinsOf(puppet, painted);
  const side = painted[0]?.shot.side;
  const seen = (side && puppet.sides?.[side]) ?? puppet;
  const face = headParts(seen);
  const headShows = [...skins.keys()].find((key) => key.startsWith(`${HEAD}/`))?.slice(HEAD.length + 1);
  const flat = (one: Drawing, where?: Uint8Array) => {
    const { source } = one;
    const pixels = pixelsOf(canvasOf(source.width, source.height, (ctx) => ctx.drawImage(source, 0, 0)));
    return meanOf(pixels, (i) => (pixels[i * 4 + 3] as number) > 200 && (!where || where[i] === 1));
  };
  return {
    ...seen,
    parts: seen.parts.map((part) => {
      // The eyes, the brows and the mouth are in the painting of the head.
      if (face.has(part.id) && part.id !== HEAD && skins.has(`${HEAD}/${headShows}`))
        return { ...part, drawings: {} };
      const drawings = Object.entries(part.drawings).map(([name, drawing]): [string, Drawing] => {
        let skin = skins.get(`${part.id}/${name}`);
        const other = seen.parts.find(({ id }) => id === twinOf(part.id) && id !== part.id)?.drawings[name];
        const twin = skins.get(`${twinOf(part.id)}/${name}`);
        // An arm behind the back looks like the one in front of it, only darker.
        if (skin && twin && other && skin.share < 0.5 && twin.share > skin.share) {
          const [one, two] = [skin, twin];
          const alike = one.canvas.width === two.canvas.width && one.canvas.height === two.canvas.height;
          const both = (i: number) => alike && one.known[i] === 1 && two.known[i] === 1;
          const enough = one.known.reduce((sum, _, i) => sum + (both(i) ? 1 : 0), 0) > 60;
          const [mine, its] = enough
            ? [meanOf(pixelsOf(one.canvas), both), meanOf(pixelsOf(two.canvas), both)]
            : [flat(drawing), flat(other)];
          skin = added(
            one,
            two,
            mine && its ? (mine.map((c, n) => c - (its[n] as number)) as Lab) : undefined,
          );
        }
        if (skin && skin.share > 0.02) {
          const { joint, density } = skin;
          return [name, { ...drawing, source: filled(skin, puppet.tall * density), joint, density }];
        }
        // Another drawing of the same hand gets at least its colour.
        const known = Object.keys(part.drawings).find((id) => skins.has(`${part.id}/${id}`));
        const like = known === undefined ? undefined : skins.get(`${part.id}/${known}`);
        if (!like || known === undefined || like.share < 0.02) return [name, drawing];
        const [is, was] = [
          meanOf(pixelsOf(like.canvas), (i) => like.known[i] === 1),
          flat(part.drawings[known] as Drawing),
        ];
        if (!is || !was) return [name, drawing];
        const plain = canvasOf(...across(drawing), (ctx) => ctx.drawImage(drawing.source, 0, 0));
        return [
          name,
          { ...drawing, source: shifted(plain, is.map((c, n) => c - (was[n] as number)) as Lab) },
        ];
      });
      return { ...part, drawings: Object.fromEntries(drawings) };
    }),
  };
}

/** The figure cut out of its first paintings, from every side that has been painted. */
export function wearing(puppet: DrawnPuppet, painted: Painted[]): DrawnPuppet {
  const from = (side?: 'front' | 'back') => painted.filter(({ shot }) => shot.side === side);
  const { front, back } = puppet.sides ?? {};
  const whole = from().length > 0 ? dressedIn(puppet, from()) : puppet;
  if (!puppet.sides) return whole;
  return {
    ...whole,
    sides: {
      ...(front && { front: from('front').length > 0 ? dressedIn(puppet, from('front')) : front }),
      ...(back && { back: from('back').length > 0 ? dressedIn(puppet, from('back')) : back }),
    },
  };
}

/**
 * The position in which most is seen of what is hidden at rest, such as the side of a coat behind the arm. It is painted
 * together with the first one, so that nobody has to guess what is there.
 */
export function mostHidden(puppet: DrawnPuppet, rest: Shot, shots: Shot[]): Shot | undefined {
  const by = Math.min(1, 160 / puppet.tall);
  const side = Math.ceil(puppet.tall * 1.8 * by);
  const joint: [number, number] = [side / 2, side * 0.85];
  const seenIn = (shot: Shot): Map<string, Uint8Array> => {
    const { seen, pose } = poseOf(puppet, shot) as {
      seen: DrawnPuppet;
      pose: Pose;
    };
    const laid = layOut(seen, pose);
    const owner = ownersOf(seen, laid, joint, by, side, side);
    const whole = canvasOf(side, side, (ctx) => ctx.fillRect(0, 0, side, side));
    return new Map(
      laid.flatMap((one, n) => {
        const drawing = seen.parts.find(({ id }) => id === one.id)?.drawings[one.shows];
        if (!drawing || headParts(seen).has(one.id)) return [];
        const { known, drawn } = skinOf(drawing, one, { source: whole, joint, density: by }, owner, n);
        return [[`${one.id}/${one.shows}`, known.map((is, i) => (is && drawn[i] ? 1 : 0))]];
      }),
    );
  };
  const before = seenIn(rest);
  let best: { shot?: Shot; more: number } = { more: side * side * 0.004 };
  for (const shot of shots) {
    if (shot.side || shot.name === rest.name) continue;
    let more = 0;
    for (const [key, now] of seenIn(shot)) {
      const known = before.get(key);
      // Only what is the same drawing: a hand that points is another one.
      if (known) more += now.reduce((sum, is, i) => sum + (is && !known[i] ? 1 : 0), 0);
    }
    if (more > best.more) best = { shot, more };
  }
  return best.shot;
}

/** One place on a figure where a painting is not like the first one. */
export interface Changed {
  part: string;
  /** What was there is gone, or something is there that was not. */
  how: 'lost' | 'new';
  /** How much of the part it is, 0 to 1. */
  share: number;
  /** The side of a square as large as it, in units of a figure that is 400 high. */
  side: number;
  /** Where, in pixels of the picture. */
  box: [x: number, y: number, w: number, h: number];
}

/** The painter may move a fold by this much, in units of a figure that is 400 high. */
const LOOSE = 7;
/** What is smaller than a button is not told, in the same units. */
const SMALL = 5;
/** Colours that are further apart than this are two different things, and not only another light on the same one. */
const OTHER = 19;

/**
 * Goes through a painted position part by part and compares it with the figure that was put together from the first
 * painting: `was` is that one, in the same place. Both ways: what has gone, and what has come.
 */
export function changedIn(puppet: DrawnPuppet, shot: Shot, is: Piece, was: HTMLCanvasElement): Changed[] {
  const { seen, pose } = poseOf(puppet, shot) as {
    seen: DrawnPuppet;
    pose: Pose;
  };
  const laid = layOut(seen, pose);
  // Small is enough, and what matters is not the brushwork.
  const by = Math.min(1, 1 / is.density);
  const [w, h] = [Math.ceil(is.source.width * by), Math.ceil(is.source.height * by)];
  const joint = is.joint.map((at) => at * by) as [number, number];
  const owner = ownersOf(seen, laid, joint, is.density * by, w, h);
  const small = (of: HTMLCanvasElement) =>
    pixelsOf(
      blurred(
        canvasOf(w, h, (ctx) => ctx.drawImage(of, 0, 0, w, h)),
        1.2,
      ),
    );
  const [now, before] = [small(is.source), small(was)];
  const labs = [now, before].map((pixels) =>
    Array.from({ length: w * h }, (_, i) =>
      (pixels[i * 4 + 3] as number) > 140 ? labAt(pixels, i * 4) : undefined,
    ),
  ) as [(Lab | undefined)[], (Lab | undefined)[]];
  const reach = Math.max(2, Math.round((LOOSE * puppet.tall * is.density * by) / 400));
  const sizes = new Map<number, number>();
  for (const n of owner) if (n >= 0) sizes.set(n, (sizes.get(n) ?? 0) + 1);
  const found: Changed[] = [];
  for (const [how, from, to] of [
    ['lost', labs[1], labs[0]],
    ['new', labs[0], labs[1]],
  ] as const) {
    const strange = Uint8Array.from({ length: w * h }, (_, i) => {
      const goal = from[i];
      if ((owner[i] as number) < 0 || !goal) return 0;
      const [x, y] = [i % w, Math.floor(i / w)];
      for (let dy = -reach; dy <= reach; dy++)
        for (let dx = -reach; dx <= reach; dx++) {
          if (x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= h) continue;
          const other = to[(y + dy) * w + x + dx];
          if (other && apartFrom(goal, other) < OTHER) return 0;
        }
      return 1;
    });
    // What hangs together on one part is one thing.
    const done = new Uint8Array(w * h);
    for (let i = 0; i < strange.length; i++) {
      if (!strange[i] || done[i]) continue;
      const part = owner[i] as number;
      const [open, spot] = [[i], [] as number[]];
      done[i] = 1;
      for (let at = open.pop(); at !== undefined; at = open.pop()) {
        spot.push(at);
        for (const next of [at - 1, at + 1, at - w, at + w])
          if (strange[next] && !done[next] && owner[next] === part) {
            done[next] = 1;
            open.push(next);
          }
      }
      const share = spot.length / Math.max(sizes.get(part) ?? 1, 1);
      const side = (Math.sqrt(spot.length) / (is.density * by)) * (400 / puppet.tall);
      if (side < SMALL) continue;
      const [xs, ys] = [spot.map((at) => at % w), spot.map((at) => Math.floor(at / w))];
      const [left, top] = [Math.min(...xs), Math.min(...ys)];
      const box = [left, top, Math.max(...xs) - left + 1, Math.max(...ys) - top + 1].map((side) => side / by);
      found.push({ part: laid[part]?.id ?? '', how, share, side, box: box as Changed['box'] });
    }
  }
  return found.sort((a, b) => b.side - a.side);
}
