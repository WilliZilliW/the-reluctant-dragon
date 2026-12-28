import { jobsOf } from '../../view/art-plan';
import { cutFilms, cutItems, cutPlaces, cutSheets, type Out, png } from './cutting';
import { filmsOf, finishedPlace, H, itemsOf, placeOf, plan, sheetsOf, thingsOf, W } from './drawn';
import { contact } from './looks';
import { canvasOf } from './paint-over';

/**
 * The part of `tools/art.mjs` that needs a canvas. What is made waits in `window.made` until the tool has written it down.
 */

/** Everything that whoever paints needs. */
async function sources(): Promise<Record<string, string>> {
  const made: Record<string, string> = {};
  const names: Record<string, string[]> = {};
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
  const things: Record<string, string[][]> = {};
  for (const name of Object.keys(plan.places ?? {})) {
    const rounds = thingsOf(name);
    if (rounds.length === 0) continue;
    const base = await finishedPlace(name);
    if (!base) {
      made.notes = JSON.stringify([
        ...JSON.parse(made.notes ?? '[]'),
        `${name} has things that are drawn into its painting. Paint it, and run \`sources\` again`,
      ]);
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
  const items = itemsOf().map(({ ids, picture }, i) => {
    made[`sources/items-${i + 1}.png`] = png(picture);
    return ids;
  });
  for (const [name, puppet] of Object.entries(plan.figures ?? {}))
    made[`sources/figure-${name}.png`] = png(contact(puppet));
  const films: Record<string, string[]> = {};
  for (const [name, film] of Object.entries(plan.films ?? {})) {
    const all = filmsOf(name, film);
    for (const { name: one, drawn } of all) made[`sources/film-${one}.png`] = png(drawn.picture);
    films[name] = all.slice(1).map((one) => one.name);
  }
  made['jobs.json'] = JSON.stringify(jobsOf(plan, { sheets: names, films, things, items }), null, 1);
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

Object.assign(window, { sources, cut, made: {}, out: { cut: plan.cut, out: plan.out, folder: plan.folder } });
document.title = 'ready';
