import { newGame, perform } from '../core/rules';
import type { Action, GameDef, GameState, Handler, HotspotDef, ItemDef } from '../core/types';

/** The smallest game in which something can be tried, for tests that need no more than one or two things of their own. */
export type Small = { a: boolean; n: number };
export type SmallDef = GameDef<Small>;

export const say =
  (text: string): Handler<Small> =>
  (t) =>
    t.say(text);

export const spot = (
  id: string,
  view: string,
  click: Handler<Small>,
  more: Partial<HotspotDef<Small>> = {},
): HotspotDef<Small> => ({
  id,
  view,
  area: { x: 0, y: 0, w: 100, h: 100 },
  label: id,
  kind: 'act',
  click,
  ...more,
});

export const thing = (name: string, more: Partial<ItemDef<Small>> = {}): ItemDef<Small> => ({
  name,
  look: say(name),
  ...more,
});

export const make = (more: Partial<SmallDef> = {}): SmallDef => ({
  id: 'small',
  version: 1,
  start: () => ({ view: 'hall', variant: 'day', flags: { a: false, n: 0 } }),
  items: {},
  hints: [],
  hotspots: [],
  useAnything: say('No.'),
  ...more,
});

/** With these things in the pocket from the beginning. */
export const carrying =
  (...items: string[]): SmallDef['start'] =>
  () => ({ view: 'hall', variant: 'day', flags: { a: false, n: 0 }, items });

export const click = (hotspot: string): Action => ({ type: 'click', hotspot });
export const choose = (option: number): Action => ({ type: 'choose', option });
export const be = (hero: string): Action => ({ type: 'become', hero });

/** How everything stands after these actions. */
export const go = (def: SmallDef, ...actions: Action[]): GameState<Small> =>
  actions.reduce((state, action) => perform(def, state, action).state, newGame(def).state);

/** What is said when this is done. */
export const said = (def: SmallDef, state: GameState<Small>, action: Action): string[] =>
  perform(def, state, action).effects.flatMap((e) => (e.type === 'say' ? [e.line.text] : []));
