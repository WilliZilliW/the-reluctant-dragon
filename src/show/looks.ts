import type { Art } from '../engine/play';
import type { DrawnPuppet } from '../engine/view/figures';
import { plainLook } from '../engine/view/look';
import { type Cut, loadImage, painted } from '../engine/view/painted';
import { dressed } from '../engine/view/plain';
import type { Facts } from '../game/state';
import { figures } from './figures';
import flat from './flat.json';
import full from './full.json';
import paper from './paper.json';

/**
 * Three looks to choose from. Only the hill in the evening is painted, and the Boy and the dragon are one painting for each
 * side: they slide instead of walking, and their mouths stay shut. Everything else is still drawn by the engine.
 */
const SIDES = ['side', 'front', 'back'] as const;
type SideName = (typeof SIDES)[number];
interface Whole {
  size: [w: number, h: number];
  /** Where its feet are, in pixels. */
  joint: [x: number, y: number];
  /** Pixels for one unit of the figure at its full size. */
  density: number;
}
/** What `art/see.mjs cut` writes. */
export type Chosen = Cut & { figures: Record<string, Partial<Record<SideName, Whole>>> };

/** The shadow that somebody throws on the grass: where it is, and how wide and high. */
const SHADOWS: Record<string, [x: number, y: number, w: number, h: number]> = {
  boy: [-34, 0, 210, 34],
  dragon: [-40, 10, 1150, 90],
};

/** Somebody who is one painting for each side and does nothing. */
function still(name: string, sides: Partial<Record<SideName, { of: Whole; image: HTMLImageElement }>>) {
  const { tall = 300, moves = {} } = figures()[name] ?? {};
  const one = (side: SideName): DrawnPuppet | undefined => {
    const found = sides[side];
    if (!found) return undefined;
    const { size, joint, density } = found.of;
    const [x, y, w, h] = SHADOWS[name] ?? [0, 0, 160, 30];
    const nothing = Object.fromEntries(Object.keys(moves).map((move) => [move, { ms: 400, frames: [] }]));
    return dressed(
      {
        tall,
        moves: { ...nothing, rest: { ms: 1000, frames: [] } },
        bones: [
          { id: 'shadow', at: [0, 0], box: { w, h, joint: [w / 2 - x, h / 2 - y] }, shows: ['shadow'] },
          {
            id: 'whole',
            at: [0, 0],
            box: {
              w: size[0] / density,
              h: size[1] / density,
              joint: [joint[0] / density, joint[1] / density],
            },
            shows: ['whole'],
          },
        ],
      },
      (ctx, { id, box }) => {
        if (id === 'whole') {
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(found.image, 0, 0, box.w, box.h);
          return;
        }
        ctx.scale(box.w / 2, box.h / 2);
        ctx.translate(1, 1);
        const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        soft.addColorStop(0, 'rgb(38 44 40 / 62%)');
        soft.addColorStop(0.55, 'rgb(38 44 40 / 40%)');
        soft.addColorStop(1, 'rgb(38 44 40 / 0%)');
        ctx.fillStyle = soft;
        ctx.fillRect(-1, -1, 2, 2);
      },
      Math.max(1, density),
    );
  };
  const side = one('side');
  if (!side) throw new Error(`Nobody has painted ${name}`);
  const [front, back] = [one('front'), one('back')];
  return { ...side, sides: { ...(front && { front }), ...(back && { back }) } };
}

function look(id: string, name: string, cut: Chosen): Art<Facts> {
  const folder = `${import.meta.env.BASE_URL}art/${id}/`;
  const people = new Map<string, DrawnPuppet>();
  const art = painted<Facts>({
    id,
    name,
    cut,
    folder,
    // The hill is one picture that stands still, so nobody may slide on it when the pointer moves.
    look: { lean: [0, 0] },
    // Only the evening of the first day is there. The fight and the days have their own light.
    picture: ({ view, flags }) => (view === 'downs' && flags.part === 1 ? 'downs' : `${view} by day`),
    shows: ({ flags }, thing) => thing === 'pot' && flags.fed,
    figures: () => ({ ...figures(), ...Object.fromEntries(people) }),
  });
  return {
    ...art,
    load: async (state, progress) => {
      for (const [who, sides] of Object.entries(cut.figures)) {
        if (people.has(who)) continue;
        const all = await Promise.all(
          SIDES.flatMap((side) => {
            const of = sides[side];
            return of
              ? [loadImage(`${folder}${who}-${side}.webp`).then((image) => [side, { of, image }] as const)]
              : [];
          }),
        );
        people.set(who, still(who, Object.fromEntries(all)));
      }
      await art.load(state, progress);
    },
  };
}

/** What has been drawn for the painters, as it is. */
let drawn: Record<string, DrawnPuppet> | undefined;
const drawing: Art<Facts> = {
  look: { ...plainLook(), id: 'drawing', name: 'Drawing' },
  load: async () => {},
  paint: () => undefined,
  puppets: () => {
    drawn ??= figures();
    return drawn;
  },
};

export const arts: Art<Facts>[] = [
  look('paper', 'Much paper', paper as unknown as Chosen),
  look('flat', 'Flat and firm', flat as unknown as Chosen),
  look('full', 'Full', full as unknown as Chosen),
  drawing,
];
