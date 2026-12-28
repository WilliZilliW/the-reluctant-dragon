import { apartFrom, type Lab, toLab } from '../../core/colour';
import type { DrawnPuppet } from '../../view/figures';
import { fromFilm, SPARE } from '../../view/films';
import type { Cut } from '../../view/painted';
import { type Sheet, withSheets } from '../../view/sheets';
import {
  type Bounds,
  boundsOf,
  filmsOf,
  finishedPlace,
  itemsOf,
  painting,
  paper,
  placeOf,
  plan,
  ROUND,
  sheetsOf,
  thingsOf,
  W,
} from './drawn';
import { contact, fourWays } from './looks';
import {
  type Box,
  blurred,
  type Ctx,
  canvasOf,
  cutOut,
  edged,
  inSize,
  inside,
  larger,
  lookAt,
  recoloured,
  sameLight,
} from './paint-over';

/** What comes out: files by their names, where everything lies, and what somebody should look at. */
export interface Out {
  made: Record<string, string>;
  cut: Cut;
  notes: string[];
}

const PAPER = toLab(
  ...([1, 3, 5].map((i) => Number.parseInt(paper.slice(i, i + 2), 16)) as [number, number, number]),
);
export const png = (canvas: HTMLCanvasElement) => canvas.toDataURL('image/png');
const webp = (canvas: HTMLCanvasElement) => canvas.toDataURL('image/webp', 0.86);

/** A figure whose drawings can be exchanged without touching those of the plan. */
const copyOf = ({ parts, sides, ...rest }: DrawnPuppet): DrawnPuppet => ({
  ...rest,
  parts: parts.map((part) => ({ ...part, drawings: { ...part.drawings } })),
  ...(sides && {
    sides: {
      ...(sides.front && { front: copyOf(sides.front) }),
      ...(sides.back && { back: copyOf(sides.back) }),
    },
  }),
});

/** Figures in parts. */
export async function cutSheets({ made, cut, notes }: Out): Promise<void> {
  const colours = new Map<string, { name: string; drawn: Lab; painted: Lab }[]>();
  const images: Record<string, HTMLCanvasElement> = {};
  for (const [key, planned] of Object.entries(plan.sheets ?? {}))
    for (const { name, sheet, picture, mask: small } of sheetsOf(key, planned)) {
      const raw = await painting(`sheet-${name}`);
      if (!raw) {
        notes.push(`sheet-${name} is not painted yet`);
        continue;
      }
      const { width: w, height: h } = raw;
      const [mask, drawing] = [inSize(small, w, h), inSize(picture, w, h)];
      const by = w / W;
      const moved: string[] = [];
      const done = recoloured(inside(raw, mask), inside(drawing, mask), 9 * by, planned.keep ?? 0.85);
      for (const { names, at, size } of sheet.parts) {
        const [x, y, wide, high] = [at[0], at[1], size[0] * sheet.scale, size[1] * sheet.scale].map((n) =>
          Math.round(n * by),
        ) as [number, number, number, number];
        const box = { x, y, w: wide, h: high };
        const { bare, spilt, drawn } = lookAt(box, raw, drawing, mask, PAPER);
        const after = lookAt(box, done, drawing, mask, PAPER).painted;
        const [first = ''] = names;
        if (bare > 0.12) notes.push(`${first}: ${Math.round(bare * 100)} % of it is still bare paper`);
        if (spilt > 0.4) moved.push(first);
        const apart = Math.round(apartFrom(drawn, after));
        if (apart > 15) notes.push(`${first}: another colour than in the drawing, ${apart} apart`);
        for (const full of names) {
          const [who = '', id = ''] = full.split('/');
          const same = `${who.split('@')[0]} ${id.replace(/^(near|far)-/, '')}`;
          colours.set(same, [...(colours.get(same) ?? []), { name: full, drawn, painted: after }]);
        }
      }
      const finished = canvasOf(w, h, (ctx) => {
        ctx.drawImage(edged(mask, by), 0, 0);
        ctx.globalCompositeOperation = 'source-in';
        ctx.drawImage(done, 0, 0);
      });
      if (moved.length > 0)
        notes.push(`sheet-${name}: a shadow, or an outline that has moved, round ${moved.join(', ')}`);
      images[name] = finished;
      cut.sheets[name] = sheet;
      made[`out/sheet-${name}.webp`] = webp(finished);
    }
  // The same part of the same person from another side, or on another sheet, has to have the same colour.
  for (const [who, parts] of colours)
    for (const [i, one] of parts.entries())
      for (const other of parts.slice(i + 1)) {
        const more = apartFrom(one.painted, other.painted) - apartFrom(one.drawn, other.drawn);
        if (more > 9)
          notes.push(`${who} is not the same in ${one.name} and ${other.name}: ${Math.round(more)} apart`);
      }
  const figures = Object.fromEntries(
    Object.entries(plan.figures ?? {}).map(([name, one]) => [name, copyOf(one)]),
  );
  withSheets(figures, cut.sheets as Record<string, Sheet>, images);
  for (const name of new Set(Object.values(plan.sheets ?? {}).flatMap(({ who }) => who)))
    made[`look/figure-${name}.png`] = png(contact(figures[name] as DrawnPuppet));
}

/** Figures that are painted whole in every position. */
export async function cutFilms({ made, cut, notes }: Out): Promise<void> {
  for (const [key, planned] of Object.entries(plan.films ?? {})) {
    const [mine, sheets]: [NonNullable<Cut['films']>[string], HTMLCanvasElement[]] = [[], []];
    for (const { name, drawn } of filmsOf(key, planned).slice(1)) {
      const raw = await painting(`film-${name}`);
      if (!raw) {
        notes.push(`film-${name} is not painted yet`);
        continue;
      }
      const { width: w, height: h } = raw;
      const by = w / W;
      const mask = inSize(drawn.mask, w, h);
      const finished = canvasOf(w, h);
      const shots = drawn.film.shots.map((one) => {
        const box = {
          x: Math.round((one.at[0] - SPARE) * by),
          y: Math.round((one.at[1] - SPARE) * by),
          w: Math.round((one.size[0] + 2 * SPARE) * by),
          h: Math.round((one.size[1] + 2 * SPARE) * by),
        };
        const { canvas, painted, drawn: was } = cutOut(raw, mask, box);
        (finished.getContext('2d') as Ctx).drawImage(canvas, box.x, box.y);
        const [tall, should] = [painted[1] - painted[0], was[1] - was[0]];
        if (Math.abs(tall / should - 1) > 0.06)
          notes.push(
            `${name} ${one.shot.name}: ${Math.round((tall / should) * 100)} % as high as the drawing`,
          );
        // It stands where its own feet are.
        const lower = (painted[1] - was[1]) / by;
        return { ...one, foot: [one.foot[0], one.foot[1] + lower] as [number, number] };
      });
      mine.push({ name: `film-${name}`, film: { ...drawn.film, shots } });
      sheets.push(finished);
      made[`out/film-${name}.webp`] = webp(finished);
    }
    if (mine.length === 0) continue;
    cut.films = { ...cut.films, [key]: mine };
    const puppet = fromFilm(
      plan.figures?.[key] as DrawnPuppet,
      mine.map(({ film }) => film),
      sheets,
    );
    made[`look/film-${key}.png`] = png(contact(puppet));
  }
}

/** Carried things, each in the middle of a square. */
export async function cutItems({ made, cut, notes }: Out): Promise<void> {
  for (const [i, { ids, boxes, mask: small }] of itemsOf().entries()) {
    const raw = await painting(`items-${i + 1}`);
    if (!raw) {
      notes.push(`items-${i + 1} is not painted yet`);
      continue;
    }
    const by = raw.width / W;
    const mask = inSize(small, raw.width, raw.height);
    ids.forEach((id, n) => {
      const { x, y, w, h } = boxes[n] as Box;
      const { canvas } = cutOut(raw, mask, {
        x: Math.round(x * by),
        y: Math.round(y * by),
        w: Math.floor(w * by),
        h: Math.floor(h * by),
      });
      const round = boundsOf(canvas);
      if (!round) {
        notes.push(`item ${id} is not there`);
        return;
      }
      // In the middle of a square, as large as it goes.
      const [left, top, wide, high] = round;
      const side = Math.max(wide, high) * 1.06;
      made[`out/item-${id}.webp`] = webp(
        canvasOf(side, side, (ctx) =>
          ctx.drawImage(canvas, (side - wide) / 2 - left, (side - high) / 2 - top),
        ),
      );
      cut.items = [...(cut.items ?? []), id];
    });
  }
}

/** Places, with what stands in front and what comes and goes. */
export async function cutPlaces({ made, cut, notes }: Out): Promise<void> {
  for (const name of Object.keys(plan.places ?? {})) {
    const { layers, drawn, whole, w, h } = placeOf(name);
    const base = await finishedPlace(name);
    if (!base) {
      notes.push(`place-${name} is not painted yet`);
      continue;
    }
    const big = larger(base, w, h);
    made[`out/place-${name}.webp`] = webp(big);
    const place: Cut['places'][string] = { size: [w, h], layers: {} };
    cut.places[name] = place;
    for (const { id, paint, foot, near, speed } of layers) {
      const mask = drawn(paint, [w, h]);
      const box = boundsOf(mask);
      if (!box) throw new Error(`The layer ${id} of ${name} is empty`);
      made[`out/layer-${name}-${id}.webp`] = webp(pieceOf(big, edged(mask, 0.8), box));
      place.layers[id] = {
        box,
        foot,
        ...(near !== undefined && { near }),
        ...(speed !== undefined && { speed }),
      };
    }
    made[`look/place-${name}.png`] = png(fourWays(whole([base.width, base.height]), big));
    for (const [i, { ids, draw, bounds }] of thingsOf(name).entries()) {
      const more = await painting(`things-${name}-${i + 1}`);
      if (!more) {
        notes.push(`things-${name}-${i + 1} is not painted yet: ${ids.join(', ')}`);
        continue;
      }
      const mask = canvasOf(base.width, base.height, draw);
      // The rest of the picture may have come out a little lighter or darker than it was.
      const even = sameLight(more, base, mask);
      const [large, alone] = [larger(even, w, h), inSize(mask, w, h)];
      for (const [id, [x, y, wide, high]] of bounds) {
        const box: Bounds = [x - ROUND, y - ROUND, wide + 2 * ROUND, high + 2 * ROUND];
        made[`out/thing-${name}-${id}.webp`] = webp(pieceOf(large, wider(alone), box));
        place.things = { ...place.things, [id]: { box, foot: plan.places?.[name]?.things?.[id]?.foot ?? 0 } };
      }
      const asked = canvasOf(base.width, base.height, (ctx) => {
        ctx.drawImage(base, 0, 0);
        draw(ctx);
      });
      made[`look/things-${name}-${i + 1}.png`] = png(fourWays(asked, even));
    }
  }
}

/** What is under a mask, in a box. */
const pieceOf = (picture: HTMLCanvasElement, mask: HTMLCanvasElement, [x, y, w, h]: Bounds) =>
  canvasOf(w, h, (ctx) => {
    ctx.drawImage(mask, -x, -y);
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(picture, -x, -y);
  });

/** The outline with something of what is round it, which fades away: there lie the shadow and the light of a thing. */
const wider = (mask: HTMLCanvasElement): HTMLCanvasElement =>
  blurred(
    canvasOf(mask.width, mask.height, (ctx) => {
      ctx.drawImage(mask, 0, 0);
      for (let turn = 0; turn < 16; turn++)
        ctx.drawImage(
          mask,
          Math.cos((turn * Math.PI) / 8) * ROUND * 0.5,
          Math.sin((turn * Math.PI) / 8) * ROUND * 0.5,
        );
    }),
    ROUND * 0.22,
  );
