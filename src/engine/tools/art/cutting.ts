import { apartFrom, type Lab } from '../../core/colour';
import { headIn, headOf, poseOf, type Shot } from '../../core/film';
import type { DrawnPuppet } from '../../view/figures';
import { drawFilm, fromFilm, keyOf } from '../../view/films';
import type { Cut } from '../../view/painted';
import { stamp } from '../../view/plain';
import { type Sheet, withSheets } from '../../view/sheets';
import {
  type Bounds,
  faceName,
  filmsOf,
  finishedPlace,
  H,
  itemsOf,
  PAPER,
  painting,
  placeOf,
  plan,
  ROUND,
  sheetsOf,
  shotsOn,
  thingsOf,
  W,
} from './drawn';
import { evened, type Stuffs, stuffsOf } from './even';
import { oneHead } from './faces';
import { fitted, inTwo, type Piece } from './heads';
import { contact, everyFace, fourWays } from './looks';
import {
  type Box,
  blurred,
  boundsOf,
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
import { comparedParts, type Position, sideBySide } from './same';

/** What comes out: files by their names, where everything lies, and what somebody should look at. */
export interface Out {
  made: Record<string, string>;
  cut: Cut;
  notes: string[];
}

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

type Sheets = NonNullable<Cut['films']>[string];
type FilmsOf = Awaited<ReturnType<typeof filmsOf>>;

/**
 * The faces of somebody. Each was painted from the same head, and yet a lock of hair or the tip of the nose comes out a
 * little different. So all of them are the calm one, and only what makes the face is taken from the others: the brows, the
 * eyes and the mouth, with the skin round them.
 */
async function facesIn(key: string, puppet: DrawnPuppet, { faces, close }: FilmsOf, notes: string[]) {
  if (!close) return undefined;
  const found: { face: Shot; piece: Piece }[] = [];
  for (const face of faces) {
    const name = `film-${faceName(key, face)}`;
    // The calm one is the finished head out of the first painting. Whoever paints it once more paints somebody else.
    const raw = found.length === 0 ? close.picture : await painting(name);
    if (!raw) {
      notes.push(`${name} is not painted yet`);
      continue;
    }
    const [w, h] = [raw.width, raw.height];
    const by = w / close.picture.width;
    const [joint, density] = [close.joint.map((at) => at * by) as [number, number], close.density * by];
    const { seen, pose } = poseOf(puppet, close.shot);
    const mask = canvasOf(w, h, (ctx) => stamp(ctx, seen as DrawnPuppet, pose, ...joint, density));
    const { canvas } = cutOut(raw, mask, { x: 0, y: 0, w, h });
    const piece: Piece = { source: canvas, joint, density };
    const calm = found[0]?.piece;
    // The ground is far below the picture, so the neck is what they are laid on each other by.
    const neck = (headIn(puppet, close.shot)?.at ?? [0, 0]).map(
      (at, n) => (joint[n] as number) + at * density,
    );
    const byNeck = (one: Piece): Piece => ({ ...one, joint: neck as [number, number] });
    const fit = calm && fitted(byNeck(calm), byNeck(piece));
    if (fit && fit.apart > 20) notes.push(`${name} does not look like the same person`);
    // The painter moves a head a little.
    if (fit) piece.joint = joint.map((at, n) => at - (fit.by[n] as number) * density) as [number, number];
    found.push({ face, piece });
  }
  const { heads, same } = oneHead(puppet, close.shot, found);
  for (const [one, other] of same) notes.push(`${key}: the faces ${one} and ${other} look the same`);
  const layOutOn = (n: number) =>
    drawFilm(
      headOf(puppet) as DrawnPuppet,
      found.map(({ face }) => face),
      { w: W, h: H },
      { sheets: n },
    );
  let laid = layOutOn(1);
  for (let n = 2; n < 9 && (laid[0]?.film.scale ?? 0) < 1.9; n++) laid = layOutOn(n);
  const sheets = laid.map(({ film }) =>
    canvasOf(W, H, (ctx) => {
      for (const { shot, at, foot } of film.shots) {
        const { source, joint, density } = heads.get(shot.name) as Piece;
        ctx.save();
        ctx.translate(at[0] + foot[0], at[1] + foot[1]);
        ctx.scale(film.scale / density, film.scale / density);
        ctx.drawImage(source, -joint[0], -joint[1]);
        ctx.restore();
      }
    }),
  );
  const mine: Sheets = laid.map(({ film }, i) => ({
    name: `film-${key}-face-${i + 1}`,
    film: { ...film, heads: true },
  }));
  return { mine, sheets, rest: heads.get('rest') as Piece };
}

/** Figures that are painted whole in every position. */
export async function cutFilms({ made, cut, notes }: Out): Promise<void> {
  for (const [key, planned] of Object.entries(plan.films ?? {})) {
    const puppet = plan.figures?.[key] as DrawnPuppet;
    const [mine, sheets]: [Sheets, HTMLCanvasElement[]] = [[], []];
    const all = await filmsOf(key, planned);
    const { look, films } = all;
    // The first painting is what all the others should be like.
    const positions: Position[] = all.first.map(({ shot, piece }) => ({
      name: `look ${shot.side ?? ''}`,
      shot,
      piece,
    }));
    // What is only seen from the front or from behind has its colour from there.
    const stuffs: Stuffs = new Map(
      [...all.first].reverse().flatMap(({ shot, piece }) => [...stuffsOf(puppet, shot, piece)]),
    );
    const done = new Set<string>();
    if (films.length === 0) notes.push(`film-${look.name} is not painted yet`);
    const faces = await facesIn(key, puppet, all, notes);
    // How large the painted heads are beside the painted bodies.
    let size: number | undefined;
    for (const { name, drawn } of films) {
      const raw = await painting(`film-${name}`);
      if (!raw) {
        notes.push(`film-${name} is not painted yet`);
        continue;
      }
      const finished = canvasOf(raw.width, raw.height);
      const onto = finished.getContext('2d') as Ctx;
      // The finished one stands on every sheet beside the others, and is needed once.
      const fresh = shotsOn(raw, drawn).filter(({ one }) => !done.has(keyOf(one.shot)));
      const shots = fresh.map(({ one, box, piece: found, tall, covered }) => {
        done.add(keyOf(one.shot));
        const { canvas, apart } = evened(puppet, one.shot, found, stuffs);
        const piece = { ...found, source: canvas };
        const where = `${name} ${[one.shot.name, one.shot.side].filter(Boolean).join(' ')}`;
        if (covered < 0.8)
          notes.push(
            `${where}: only ${Math.round(covered * 100)} % of the drawing is painted. Has the drawing been changed after it?`,
          );
        else if (Math.abs(tall - 1) > 0.06)
          notes.push(`${where}: ${Math.round(tall * 100)} % as high as the drawing`);
        for (const { drawn, by, evened: done } of apart)
          notes.push(
            done
              ? `${where}: what is drawn in ${drawn} was painted ${by} apart from the first painting. It is evened`
              : `${where}: what is drawn in ${drawn} is something else in the painting, ${by} apart. Is it still there?`,
          );
        positions.push({ name: keyOf(one.shot), shot: one.shot, piece });
        const two = faces && !one.shot.side && inTwo(puppet, one.shot, piece);
        if (!two) {
          onto.drawImage(canvas, box.x, box.y);
          return one;
        }
        onto.drawImage(two.body, box.x, box.y);
        const fit = fitted(two.head, faces.rest, two.turn, size === undefined ? SIZES : [size]);
        size ??= fit.size;
        if (fit.apart > 25) notes.push(`${where}: the head is not that of the faces`);
        const at = two.at.map((units, n) => Number((units + (fit.by[n] as number)).toFixed(2)));
        return { ...one, head: { at: at as [number, number], turn: Number(two.turn.toFixed(2)) } };
      });
      mine.push({ name: `film-${name}`, film: { ...drawn.film, shots } });
      sheets.push(finished);
    }
    if (mine.length === 0) continue;
    for (const { name, film } of faces?.mine ?? [])
      mine.push({ name, film: { ...film, scale: film.scale / (size ?? 1) } });
    sheets.push(...(faces?.sheets ?? []));
    mine.forEach(({ name }, i) => {
      made[`out/${name}.webp`] = webp(sheets[i] as HTMLCanvasElement);
    });
    cut.films = { ...cut.films, [key]: mine };
    const figure = fromFilm(
      puppet,
      mine.map(({ film }) => film),
      sheets,
    );
    made[`look/film-${key}.png`] = png(contact(figure));
    const parts = comparedParts(puppet, positions);
    made[`look/same-${key}.png`] = png(sideBySide(parts));
    for (const { part, name, changed } of [...parts.values()].flat())
      for (const { how } of changed)
        notes.push(
          `${key} ${name}: ${how === 'lost' ? 'the others have something that is not' : 'something is'} on ${part} ${how === 'lost' ? 'here' : 'that the others do not have'}`,
        );
    if (faces) made[`look/faces-${key}.png`] = png(everyFace(figure));
  }
}

/** Painters make a head larger or smaller on a sheet with nothing but heads. */
const SIZES = Array.from({ length: 13 }, (_, i) => 0.82 + i * 0.03);

/** Carried things, each in the middle of a square. */
export async function cutItems({ made, cut, notes }: Out): Promise<void> {
  for (const [i, { ids, boxes, mask: small }] of itemsOf().entries()) {
    const raw = await painting(`items-${i + 1}`);
    if (!raw) {
      notes.push(`items-${i + 1} is not painted yet`);
      cut.open?.push(...ids.map((id) => `item-${id}`));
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
      cut.open?.push(`place-${name}`);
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
        cut.open?.push(...ids.map((id) => `thing-${name}-${id}`));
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
