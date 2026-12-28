import { headIn, shotsOf } from '../../core/film';
import { type Drawn, jobsOf } from '../../view/art-plan';
import type { DrawnPuppet } from '../../view/figures';
import { cutFilms, cutItems, cutPlaces, cutSheets, type Out, png } from './cutting';
import { filmsOf, finishedPlace, H, itemsOf, likePaper, placeOf, plan, sheetsOf, thingsOf, W } from './drawn';
import { contact } from './looks';
import { type Box, canvasOf } from './paint-over';

/**
 * The part of `tools/art.mjs` that needs a canvas. What is made waits in `window.made` until the tool has written it down.
 */

/** Everything that whoever paints needs. */
async function sources(): Promise<Record<string, string>> {
  const made: Record<string, string> = {};
  const names: Record<string, string[]> = {};
  const notes: string[] = [];
  for (const [name, sheet] of Object.entries(plan.sheets ?? {})) {
    names[name] = [];
    for (const { name: one, picture, mask } of sheetsOf(name, sheet)) {
      made[`sources/sheet-${one}.png`] = png(picture);
      made[`sources/mask-${one}.png`] = png(mask);
      names[name].push(one);
    }
  }
  for (const name of Object.keys(plan.places ?? {})) {
    made[`sources/place-${name}.png`] = png(placeOf(name).whole([W, H]));
  }
  const tooPale = (what: string, mask: HTMLCanvasElement) => {
    const share = likePaper(mask);
    if (share > 0.15)
      notes.push(
        `${what} has nearly the colour of the paper in ${Math.round(share * 100)} % of it, and that is cut away. Draw it darker, or give the plan another \`paper\``,
      );
  };
  const things: Record<string, string[][]> = {};
  for (const name of Object.keys(plan.places ?? {})) {
    const rounds = thingsOf(name);
    if (rounds.length === 0) continue;
    const base = await finishedPlace(name);
    if (!base) {
      notes.push(`${name} has things that are drawn into its painting. Paint it, and run \`sources\` again`);
      continue;
    }
    rounds.forEach(({ draw }, i) => {
      const drawnInto = canvasOf(W, H, (ctx) => {
        ctx.drawImage(base, 0, 0, W, H);
        draw(ctx);
      });
      made[`sources/things-${name}-${i + 1}.png`] = png(drawnInto);
    });
    things[name] = rounds.map(({ ids }) => ids);
  }
  const items = itemsOf().map(({ ids, boxes, picture, mask }, i) => {
    made[`sources/items-${i + 1}.png`] = png(picture);
    ids.forEach((id, n) => {
      const { x, y, w, h } = boxes[n] as Box;
      const alone = canvasOf(w, h, (ctx) => ctx.drawImage(mask, -x, -y));
      tooPale(`The thing ${id}`, alone);
    });
    return ids;
  });
  for (const [name, puppet] of Object.entries(plan.figures ?? {}))
    made[`sources/figure-${name}.png`] = png(contact(puppet));
  const films: Record<string, string[]> = {};
  const heads: NonNullable<Drawn['heads']> = {};
  for (const [name, film] of Object.entries(plan.films ?? {})) {
    const { look, films: all, heads: faces } = await filmsOf(name, film);
    for (const { name: one, drawn } of [look, ...all, ...faces])
      made[`sources/film-${one}.png`] = png(drawn.picture);
    tooPale(`The figure ${name}`, look.drawn.mask);
    if (all.length === 0)
      notes.push(
        `${name} is first painted from all sides, and that goes into every other sheet. Paint it, and run \`sources\` again`,
      );
    films[name] = all.map((one) => one.name);
    heads[name] = faces.map(({ name: one, drawn }) => ({
      name: one,
      faces: drawn.film.shots.map(({ shot }) => shot),
      size: drawn.film.size,
    }));
  }
  if (notes.length > 0) made.notes = JSON.stringify(notes);
  made['jobs.json'] = JSON.stringify(jobsOf(plan, { sheets: names, films, heads, things, items }), null, 1);
  return made;
}

/** Cuts the paintings, and tells what does not look as it was asked for. */
async function cut(): Promise<Record<string, string>> {
  const out: Out = { made: {}, cut: { sheets: {}, places: {} }, notes: [] };
  await cutSheets(out);
  await cutFilms(out);
  await cutItems(out);
  await cutPlaces(out);
  return { ...out.made, cut: `${JSON.stringify(out.cut)}\n`, notes: JSON.stringify(out.notes) };
}

/** For the check: where the heads are in the drawings. */
const headsOf = (name: string) => {
  const puppet = plan.figures?.[name] as DrawnPuppet;
  return shotsOf(puppet, plan.films?.[name] ?? {}).map((shot) => headIn(puppet, shot));
};

Object.assign(window, {
  headsOf,
  sources,
  cut,
  made: {},
  out: { cut: plan.cut, out: plan.out, folder: plan.folder },
});
document.title = 'ready';
