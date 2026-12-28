import type { ArtPlan } from './art-plan';
import type { Layer } from './layers';
import type { Paint, Picture } from './look';
import { STAGE_HEIGHT, STAGE_WIDTH } from './stage-size';

/**
 * What is drawn for the painter in `art/plan.ts`, seen in the game until it has been painted. A painting takes minutes and
 * a game is played long before all of them are there: a drawing tells more than the areas of what can be clicked.
 */
export interface Drawings {
  fetch: () => Promise<void>;
  /** A whole place, with those of its things that are there now. */
  place: (name: string, seen: (thing: string) => boolean) => Omit<Picture, 'key'> & { name: string };
  has: (place: string) => boolean;
  /** The things of a place in the order of the plan. */
  things: (place: string) => string[];
  thing: (place: string, id: string) => { paint: Paint[]; layer?: Layer };
  /** A carried thing, as the address of a picture. Nothing if the plan has none, or is not here yet. */
  icon: (id: string) => string | undefined;
}

/** Each of them leaves the canvas as it was, so that what is moved or cut out in one does not reach the next. */
const apart = (paints: Paint[]): Paint[] =>
  paints.map((paint) => (ctx) => {
    ctx.save();
    paint(ctx);
    ctx.restore();
  });

export function drawingsOf(plan: () => Promise<ArtPlan>): Drawings {
  let here: ArtPlan | undefined;
  const placeOf = (name: string) => here?.places?.[name];
  const sizeOf = (name: string) => {
    const [w, h] = placeOf(name)?.size ?? [STAGE_WIDTH, STAGE_HEIGHT];
    return { w, h };
  };
  const icons = new Map<string, string | undefined>();
  const draw = (id: string): string | undefined => {
    const item = here?.items?.[id];
    if (!item) return undefined;
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = item.size ?? [200, 200];
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    for (const paint of apart(item.paint)) paint(ctx);
    return canvas.toDataURL('image/png');
  };
  const drawings: Drawings = {
    fetch: async () => {
      here ??= await plan();
    },
    has: (name) => placeOf(name) !== undefined,
    things: (name) => Object.keys(placeOf(name)?.things ?? {}),
    thing: (name, id) => {
      const { paint = [], foot } = placeOf(name)?.things?.[id] ?? {};
      if (!foot) return { paint: apart(paint) };
      const box = { x: 0, y: 0, ...sizeOf(name) };
      return { paint: [], layer: { id, key: `drawing ${name} ${id}`, box, foot, paint: apart(paint) } };
    },
    place: (name, seen) => {
      const { draw: whole = [], layers = [] } = placeOf(name) ?? {};
      const size = sizeOf(name);
      const ids = drawings.things(name).filter(seen);
      const things = ids.map((id) => drawings.thing(name, id));
      return {
        name: [name, ...ids].join(' '),
        size,
        passes: { picture: [...apart(whole), ...things.flatMap(({ paint }) => paint)] },
        layers: [
          ...layers.map((layer) => ({
            ...layer,
            key: `drawing ${name} ${layer.id}`,
            box: { x: 0, y: 0, ...size },
            paint: apart(layer.paint),
          })),
          ...things.flatMap(({ layer }) => (layer ? [layer] : [])),
        ],
      };
    },
    icon: (id) => {
      if (!here) return undefined;
      if (!icons.has(id)) icons.set(id, draw(id));
      return icons.get(id);
    },
  };
  return drawings;
}
