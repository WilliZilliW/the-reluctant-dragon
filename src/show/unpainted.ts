import type { ArtPlan } from '../engine/view/art-plan';
import type { Paint, Picture } from '../engine/view/look';
import type { State } from '../game/state';

/*
 * PLACEHOLDER. A place or a thing that is not painted yet is seen as the drawing that is to be painted over. This file goes
 * when every place and every thing is in full.json.
 */

/** It draws its figures at once, which only a browser can. */
let plan: ArtPlan | undefined;
export async function fetchDrawings(): Promise<void> {
  plan ??= (await import('../../art/plan')).plan;
}

const STAGE = { x: 0, y: 0, w: 1920, h: 1080 };

const apart = (paints: Paint[]): Paint[] =>
  paints.map((paint) => (ctx) => {
    ctx.save();
    paint(ctx);
    ctx.restore();
  });

const pictures = new Map<string, Picture>();

/** The drawing of a place, with the things in it that are there now. */
export function drawingOf(
  place: string,
  state: State,
  shows: (state: State, thing: string) => boolean,
): Picture | undefined {
  const of = plan?.places?.[place];
  if (!of) return undefined;
  const things = Object.entries(of.things ?? {}).filter(([id]) => shows(state, id));
  const key = ['drawing', place, ...things.map(([id]) => id)].join(' ');
  const known = pictures.get(key);
  if (known) return known;
  const behind = things.filter(([, { foot }]) => !foot).flatMap(([, { paint }]) => paint);
  const standing = [
    ...(of.layers ?? []).map(({ id, paint, foot }) => ({ id, paint, foot })),
    ...things.flatMap(([id, { paint, foot }]) => (foot ? [{ id, paint, foot }] : [])),
  ];
  const made: Picture = {
    key,
    passes: { picture: apart([...of.draw, ...behind]) },
    layers: standing.map(({ id, paint, foot }) => ({
      id,
      key: `drawing ${place} ${id}`,
      box: STAGE,
      foot,
      paint: apart(paint),
    })),
  };
  pictures.set(key, made);
  return made;
}

const icons = new Map<string, string>();

/** The drawing of a carried thing, as the address of a picture. */
export function drawnIcon(id: string): string {
  const known = icons.get(id);
  if (known !== undefined) return known;
  if (!plan) return '';
  const { paint = [], size: [w, h] = [200, 200] } = plan?.items?.[id] ?? {};
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) for (const one of apart(paint)) one(ctx);
  const address = canvas.toDataURL('image/png');
  icons.set(id, address);
  return address;
}
