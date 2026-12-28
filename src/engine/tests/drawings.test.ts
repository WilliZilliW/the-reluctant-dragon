import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { newGame } from '../core/rules';
import type { Art } from '../play';
import type { ArtPlan } from '../view/art-plan';
import { type Drafts, filledIn } from '../view/draft';
import { type Cut, painted } from '../view/painted';
import { make, type Small, thing } from './small';

/** What is not painted yet is seen as it was drawn for whoever paints. */
const def = make({ items: { coin: thing('a coin') } });
const state = newGame(def).state;
const plan = (): ArtPlan => ({
  folder: '',
  out: '',
  cut: '',
  style: 'an ink drawing',
  places: {
    hall: {
      words: 'A hall.',
      draw: [() => {}],
      layers: [{ id: 'pillar', foot: 900, paint: [() => {}] }],
      things: {
        coin: { words: 'a coin', paint: [() => {}] },
        chest: { words: 'a chest', paint: [() => {}], foot: 700 },
      },
    },
  },
});
const lookOf = (cut: Cut, seen: string[]) => {
  const fetched = vi.fn(async () => plan());
  const art = painted({
    id: 'ink',
    name: 'Ink',
    cut,
    folder: '',
    picture: () => 'hall',
    shows: (_, thing) => seen.includes(thing),
    drawings: fetched,
  });
  const paint = () => art.paint(state, undefined, { language: 'en', say: (text) => text });
  return { art, fetched, paint };
};
const load = (art: Art<Small>) => art.load(state, () => {});

beforeEach(() => {
  vi.stubGlobal(
    'Image',
    class {
      decode = async () => {};
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

it('shows the drawing of a place with what is there now', async () => {
  const seen = ['coin', 'chest'];
  const { art, fetched, paint } = lookOf({ sheets: {}, places: {} }, seen);
  // Before anything is loaded the engine draws the place itself.
  expect(paint()).toBeUndefined();
  await load(art);
  await load(art);
  expect(fetched).toHaveBeenCalledTimes(1);
  const all = paint();
  expect(all).toMatchObject({ unpainted: true, size: { w: 1920, h: 1080 } });
  expect(all?.passes.picture).toHaveLength(2);
  expect(all?.layers?.map(({ id, foot }) => [id, foot])).toEqual([
    ['pillar', 900],
    ['chest', 700],
  ]);
  expect(paint()).toBe(all);
  seen.length = 0;
  const empty = paint();
  expect(empty?.passes.picture).toHaveLength(1);
  expect(empty?.key).not.toBe(all?.key);
});

it('draws only what is missing into a place that has been painted', async () => {
  const place = { size: [1920, 1080] as [number, number], layers: {}, things: {} };
  const { art, paint } = lookOf({ sheets: {}, places: { hall: place }, open: ['thing-hall-coin'] }, ['coin']);
  await load(art);
  expect(paint()).toMatchObject({ unpainted: true });
  expect(paint()?.passes.picture).toHaveLength(2);
});

it('does not fetch the plan of a game that is painted', async () => {
  const place = { size: [1920, 1080] as [number, number], layers: {} };
  const { art, fetched, paint } = lookOf({ sheets: {}, places: { hall: place } }, []);
  await load(art);
  expect(fetched).not.toHaveBeenCalled();
  expect(paint()).not.toHaveProperty('unpainted');
});

it('is told as something without a picture of its own', async () => {
  const { art } = lookOf({ sheets: {}, places: {} }, []);
  const drafts: Drafts = new Set();
  const show = filledIn(def, { title: 'Small', arts: [{ ...art, icon: (id) => `drawn ${id}` }] }, drafts);
  await show.arts[0]?.load(state, () => {});
  show.arts[0]?.paint(state, undefined, { language: 'en', say: (text) => text });
  expect([...drafts]).toEqual([`place ${state.view}`]);
  for (const [id, icon] of Object.entries(show.icons ?? {}))
    expect(typeof icon === 'function' && icon(state)).toBe(`drawn ${id}`);
});
