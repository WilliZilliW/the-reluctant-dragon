import { apartFrom, type Lab } from '../../core/colour';
import { HEAD, headParts, poseOf, type Shot } from '../../core/film';
import { type Laid, layOut } from '../../core/puppet';
import type { DrawnPuppet } from '../../view/figures';
import { farFrom, type Piece } from './heads';
import { blurred, type Ctx, canvasOf, labAt, pixelsOf } from './paint-over';

/**
 * Whether somebody has the same details in every position. Each is painted by itself, so a pocket goes and a nose grows.
 * Here every part is turned upright, so that one and the same part of all positions lies side by side, and the odd one out
 * is seen. The tool finds what is large and clear, and the eye the rest.
 */

/** One place on a part where a painting has something else than the others. */
export interface Changed {
  part: string;
  /** Most of the others have something there that this one has not, or it has something that they have not. */
  how: 'lost' | 'new';
  /** Where, in pixels of the upright picture of the part. */
  box: [x: number, y: number, w: number, h: number];
}

/** One part of one position, turned upright. */
export interface Upright {
  /** The name of the part, with the side it is seen from and the drawing it shows. */
  part: string;
  name: string;
  picture: HTMLCanvasElement;
  changed: Changed[];
}

export interface Position {
  name: string;
  shot: Shot;
  piece: Piece;
}

/** What a part looks like at each point: a colour, `null` for nothing, and `undefined` where something may hide it. */
type Seen = (Lab | null | undefined)[];

/** A figure of any size is looked at as if it were this high, in pixels. */
const HIGH = 440;
/** Hair and folds go this much further than the drawing. */
const MARGIN = 14;
/** The painter does not put a sleeve exactly where it was drawn, so this near another part nothing is certain. */
const UNSURE = 5;
/** A fold or a button may move by this much. */
const LOOSE = 7;
/** What is smaller than a square with this side is not told. */
const SMALL = 7;
/** Colours that are further apart than this are two things, and not only another light on the same one. */
const OTHER = 17;

/** Puts whatever is drawn with it where a part lies. */
function lie(ctx: Ctx, { x, y, turn, wide, tall }: Laid, [jx, jy]: [number, number], density: number): void {
  ctx.translate(jx + x * density, jy + y * density);
  ctx.rotate((turn * Math.PI) / 180);
  ctx.scale(wide * density, tall * density);
}

/** Every part of one position by itself: how it looks, and what is known of it. */
function apart(
  puppet: DrawnPuppet,
  { shot, piece }: Position,
): { part: string; picture: HTMLCanvasElement; seen: Seen }[] {
  const { seen, pose } = poseOf(puppet, shot) as {
    seen: DrawnPuppet;
    pose: ReturnType<typeof poseOf>['pose'];
  };
  const by = HIGH / puppet.tall;
  const [w, h] = [piece.source.width, piece.source.height].map((side) =>
    Math.ceil((side * by) / piece.density),
  ) as [number, number];
  const joint = piece.joint.map((at) => (at * by) / piece.density) as [number, number];
  const small = canvasOf(w, h, (ctx) => ctx.drawImage(piece.source, 0, 0, w, h));
  const laid = layOut(seen, pose);
  const drawingOf = ({ id, shows }: Laid) => seen.parts.find((part) => part.id === id)?.drawings[shows];
  const outline = (which: (one: Laid) => boolean) =>
    canvasOf(w, h, (ctx) => {
      for (const one of laid) {
        const drawing = which(one) && drawingOf(one);
        if (!drawing) continue;
        const { source, joint: own, density = 1 } = drawing;
        ctx.save();
        lie(ctx, one, joint, by);
        ctx.scale(1 / density, 1 / density);
        ctx.drawImage(source, -own[0], -own[1]);
        ctx.restore();
      }
    });
  // A head is one part, with whatever is in the face.
  const face = headParts(seen);
  return laid.flatMap((one, n) => {
    const drawing = drawingOf(one);
    if (!drawing || (face.has(one.id) && one.id !== HEAD)) return [];
    const mine = (other: Laid) => other === one || (one.id === HEAD && face.has(other.id));
    // In front of it is what is drawn later. What is behind it can still be painted over its edge.
    const front = farFrom(outline((other) => !mine(other) && laid.indexOf(other) > n));
    const behind = farFrom(outline((other) => !mine(other) && laid.indexOf(other) < n));
    const own = farFrom(outline(mine));
    const { source, joint: at, density: fine = 1 } = drawing;
    const [wide, high] = [source.width, source.height].map((side) =>
      Math.ceil((side / fine) * by + 2 * MARGIN),
    ) as [number, number];
    const upright = (of: HTMLCanvasElement) =>
      canvasOf(wide, high, (ctx) => {
        ctx.translate((at[0] / fine) * by + MARGIN, (at[1] / fine) * by + MARGIN);
        ctx.scale(1 / one.wide, 1 / one.tall);
        ctx.rotate((-one.turn * Math.PI) / 180);
        ctx.drawImage(of, -joint[0] - one.x * by, -joint[1] - one.y * by);
      });
    const sure = pixelsOf(
      upright(
        canvasOf(w, h, (ctx) => {
          const data = ctx.createImageData(w, h);
          for (let i = 0; i < w * h; i++) {
            const inside = own[i] === 0;
            const free =
              (front[i] as number) > UNSURE &&
              (inside || (behind[i] as number) > UNSURE) &&
              (own[i] as number) < MARGIN;
            data.data[i * 4 + 3] = free ? 255 : 0;
          }
          ctx.putImageData(data, 0, 0);
        }),
      ),
    );
    const picture = upright(small);
    const pixels = pixelsOf(blurred(picture, 1));
    return [
      {
        part: [one.id, one.shows === 'plain' ? '' : one.shows, shot.side ?? ''].filter(Boolean).join(' '),
        picture,
        seen: Array.from({ length: wide * high }, (_, i) => {
          if ((sure[i * 4 + 3] as number) < 200) return undefined;
          return (pixels[i * 4 + 3] as number) > 128 ? labAt(pixels, i * 4) : null;
        }),
      },
    ];
  });
}

const meanOf = (seen: Seen): Lab => {
  const known = seen.filter((one): one is Lab => !!one);
  return [0, 1, 2].map(
    (n) => known.reduce((sum, one) => sum + (one[n] as number), 0) / Math.max(known.length, 1),
  ) as Lab;
};

/** Near to far, so that whatever has not moved is found at once. */
const ROUND: [x: number, y: number][] = Array.from(
  { length: (2 * LOOSE + 1) ** 2 },
  (_, i): [number, number] => [(i % (2 * LOOSE + 1)) - LOOSE, Math.floor(i / (2 * LOOSE + 1)) - LOOSE],
)
  .filter(([x, y]) => Math.hypot(x, y) <= LOOSE)
  .sort((a, b) => Math.hypot(...a) - Math.hypot(...b));

/** Whether what `from` has at each point is somewhere near in `to`. 1 if it is not, and 2 if nobody can tell. */
function missing(from: Seen, to: Seen, w: number): Uint8Array {
  const [a, b] = [meanOf(from), meanOf(to)];
  // One position may be a little darker than another one.
  const shift = a.map((one, n) => (b[n] as number) - one) as Lab;
  const h = from.length / w;
  return Uint8Array.from(from, (one, i) => {
    if (one === undefined || to[i] === undefined) return 2;
    const goal = one && (one.map((c, n) => c + (shift[n] as number)) as Lab);
    const [x, y] = [i % w, Math.floor(i / w)];
    for (const [dx, dy] of ROUND) {
      if (x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= h) continue;
      const other = to[(y + dy) * w + x + dx];
      if (goal === null ? !other : other && apartFrom(goal, other) < OTHER) return 0;
    }
    return 1;
  });
}

/** What hangs together, as boxes. What is thin or small is left out. */
function spots(of: Uint8Array, w: number): Changed['box'][] {
  const done = new Uint8Array(of.length);
  const found: Changed['box'][] = [];
  for (let i = 0; i < of.length; i++) {
    if (!of[i] || done[i]) continue;
    const [open, spot] = [[i], [] as number[]];
    done[i] = 1;
    for (let at = open.pop(); at !== undefined; at = open.pop()) {
      spot.push(at);
      for (const next of [at % w > 0 ? at - 1 : -1, at % w < w - 1 ? at + 1 : -1, at - w, at + w])
        if (of[next] && !done[next]) {
          done[next] = 1;
          open.push(next);
        }
    }
    if (spot.length < SMALL ** 2) continue;
    const [xs, ys] = [spot.map((at) => at % w), spot.map((at) => Math.floor(at / w))];
    const [left, top] = [Math.min(...xs), Math.min(...ys)];
    found.push([left, top, Math.max(...xs) - left + 1, Math.max(...ys) - top + 1]);
  }
  return found;
}

/** Where something has gone there is something else now, such as the bare coat, and that need not be told as well. */
const oneEach = (all: Changed[]): Changed[] =>
  all.filter(
    ({ how, box: [x, y, w, h] }) =>
      how === 'lost' ||
      !all.some(
        ({ how: other, box: [ox, oy, ow, oh] }) =>
          other === 'lost' && x < ox + ow && ox < x + w && y < oy + oh && oy < y + h,
      ),
  );

/** Every part of every position upright, and what is different in one of them from most of the others. */
export function comparedParts(puppet: DrawnPuppet, positions: Position[]): Map<string, Upright[]> {
  const all = positions.map((one) => ({ name: one.name, parts: apart(puppet, one) }));
  const names = [...new Set(all.flatMap(({ parts }) => parts.map(({ part }) => part)))];
  return new Map(
    names.flatMap((part): [string, Upright[]][] => {
      const row = all.flatMap(({ name, parts }) => {
        const one = parts.find((other) => other.part === part);
        return one ? [{ name, ...one }] : [];
      });
      const most = Math.max(...row.map(({ seen }) => seen.filter(Boolean).length));
      // Of whom hardly anything is seen, there is nothing to say.
      const known = row.filter(({ seen }) => seen.filter(Boolean).length > most * 0.2);
      if (known.length < 2 || most < 100) return [];
      const w = (known[0] as (typeof known)[number]).picture.width;
      const against = known.map((one) =>
        known.map((other) => (one === other ? undefined : missing(one.seen, other.seen, w))),
      );
      return [
        [
          part,
          known.map(({ name, picture }, me): Upright => {
            const others = known.map((_, i) => i).filter((i) => i !== me);
            const vote = (of: (other: number) => Uint8Array | undefined) => {
              const votes = others.map(of) as Uint8Array[];
              return Uint8Array.from(votes[0] as Uint8Array, (_, i) => {
                const [no, yes] = [0, 1].map((what) => votes.filter((one) => one[i] === what).length) as [
                  number,
                  number,
                ];
                return yes > no ? 1 : 0;
              });
            };
            return {
              part,
              name,
              picture,
              changed: oneEach([
                ...spots(
                  vote((other) => against[other]?.[me]),
                  w,
                ).map((box) => ({ part, how: 'lost' as const, box })),
                ...spots(
                  vote((other) => against[me]?.[other]),
                  w,
                ).map((box) => ({ part, how: 'new' as const, box })),
              ]),
            };
          }),
        ],
      ];
    }),
  );
}

/**
 * All positions side by side, one part in a row, each turned upright. Red frames stand round what one of them has lost, and
 * yellow ones round what only that one has.
 */
export function sideBySide(rows: Map<string, Upright[]>): HTMLCanvasElement {
  const by = 1.5;
  const all = [...rows];
  const highs = all.map(([, row]) => Math.max(...row.map(({ picture }) => picture.height)) * by + 44);
  const wide = Math.max(...all.map(([, row]) => row.length * ((row[0] as Upright).picture.width * by + 10)));
  return canvasOf(
    wide,
    highs.reduce((sum, high) => sum + high, 0),
    (ctx) => {
      ctx.fillStyle = '#b9b2a4';
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.lineWidth = 2;
      let top = 0;
      all.forEach(([part, row], y) => {
        ctx.fillStyle = '#2a2622';
        ctx.font = 'bold 15px sans-serif';
        ctx.fillText(part, 6, top + 15);
        ctx.font = '13px sans-serif';
        row.forEach(({ name, picture, changed }, x) => {
          const left = x * (picture.width * by + 10) + 5;
          ctx.fillStyle = '#2a2622';
          ctx.fillText(name, left, top + 32);
          ctx.drawImage(picture, left, top + 38, picture.width * by, picture.height * by);
          for (const { how, box } of changed) {
            ctx.strokeStyle = how === 'lost' ? '#e0103a' : '#ffd400';
            ctx.strokeRect(left + box[0] * by, top + 38 + box[1] * by, box[2] * by, box[3] * by);
          }
        });
        top += highs[y] as number;
      });
    },
  );
}
