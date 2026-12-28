import { hotspotsFor } from '../core/rules';
import type { Flags, GameDef, GameState } from '../core/types';
import type { Art } from '../play';
import type { ArtPlan } from './art-plan';
import { drawingsOf } from './drawings';
import type { DrawnPuppet } from './figures';
import { type Film, fromFilm } from './films';
import type { Layer } from './layers';
import { groundedLook, type Look, type Picture, plainLook } from './look';
import { type Sheet, withSheets } from './sheets';

/** What `tools/art.mjs cut` writes beside the pictures: where everything lies in them. */
export interface Cut {
  sheets: Record<string, Sheet>;
  places: Record<
    string,
    {
      size: [w: number, h: number];
      layers: Record<string, { box: Box; foot: number; near?: number; speed?: number }>;
      /** What comes and goes. */
      things?: Record<string, { box: Box; foot: number }>;
    }
  >;
  /** Carried things that have a picture. */
  items?: string[];
  /** The sheets of every figure that is painted whole. */
  films?: Record<string, { name: string; film: Film }[]>;
  /** What is in the plan and has no painting yet: `place-yard`, `thing-yard-key`, `item-key`. */
  open?: string[];
}
type Box = [x: number, y: number, w: number, h: number];

export interface Painted<F extends Flags> {
  id: string;
  /** The name of the look, for a game that lets the player choose. */
  name: string;
  cut: Cut;
  /** Where the pictures are, with a slash at the end: `${import.meta.env.BASE_URL}art/gouache/`. */
  folder: string;
  /** The figures as they were drawn for the sheets. Whatever is not on a sheet stays so. Asked for once. */
  figures?: () => Record<string, DrawnPuppet>;
  /** Which picture a place has now. The name of the view without this. */
  picture?: (state: Readonly<GameState<F>>) => string;
  /**
   * Whether something that comes and goes is seen now. Without this it is seen as long as the hotspot of the same name can
   * be clicked, for which `game` is needed.
   */
  shows?: (state: Readonly<GameState<F>>, thing: string) => boolean;
  game?: GameDef<F>;
  /**
   * Fetches the plan of the paintings, with an `import` that happens only then. Places, things and carried things that
   * are not painted yet are then seen as they were drawn for the painter. The engine draws them from what can be clicked
   * without this. It is not fetched any more when everything is painted. A game may only `import()` its plan and never
   * import it at the top of a file, because a plan draws its figures at once, and tests have nothing to draw on.
   */
  drawings?: () => Promise<ArtPlan>;
  look?: Partial<Look>;
}

/** The pictures of carried things, for `icons` in the presentation. */
export const iconsOf = ({ items = [] }: Cut, folder: string): Record<string, string> =>
  Object.fromEntries(items.map((id) => [id, `${folder}item-${id}.webp`]));

export async function loadImage(address: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = address;
  try {
    await image.decode();
  } catch {
    throw new Error(`The picture ${address} can not be opened`);
  }
  return image;
}

/**
 * A look made of finished pictures: places with what stands in front, and figures cut out of sheets. A place without a
 * picture is drawn by the engine. The figures are loaded first, and the places when somebody goes there.
 */
export function painted<F extends Flags>(of: Painted<F>): Art<F> {
  const { cut, folder, figures, picture = ({ view }) => view } = of;
  const images = new Map<string, Promise<HTMLImageElement>>();
  const here = new Map<string, HTMLImageElement>();
  const load = (name: string) => {
    const known = images.get(name);
    if (known) return known;
    const coming = loadImage(`${folder}${name}.webp`).then((image) => {
      here.set(name, image);
      return image;
    });
    images.set(name, coming);
    // Whoever tries again after the connection was lost gets a new try.
    coming.catch(() => images.delete(name));
    return coming;
  };
  const partsOf = (place: string) => [
    `place-${place}`,
    ...Object.keys(cut.places[place]?.layers ?? {}).map((id) => `layer-${place}-${id}`),
    ...Object.keys(cut.places[place]?.things ?? {}).map((id) => `thing-${place}-${id}`),
  ];
  const image = (name: string) => here.get(name) as HTMLImageElement;
  const drawings = of.drawings && drawingsOf(of.drawings);
  const shows =
    of.shows ??
    ((state: Readonly<GameState<F>>, thing: string) =>
      of.game === undefined || hotspotsFor(of.game, state).some(({ id }) => id === thing));
  let puppets: Record<string, DrawnPuppet> | undefined;
  const dressed = (): Record<string, DrawnPuppet> => {
    const drawn = figures?.() ?? {};
    withSheets(
      drawn,
      cut.sheets,
      Object.fromEntries(Object.keys(cut.sheets).map((name) => [name, image(`sheet-${name}`)])),
    );
    for (const [name, sheets] of films) {
      const puppet = drawn[name];
      if (!puppet) throw new Error(`Nobody has the positions of ${name}`);
      drawn[name] = fromFilm(
        puppet,
        sheets.map(({ film }) => film),
        sheets.map((sheet) => image(sheet.name)),
      );
    }
    return drawn;
  };
  const layerOf = (
    place: string,
    name: string,
    { box, foot, near, speed }: Cut['places'][string]['layers'][string],
  ): Layer => ({
    id: name,
    key: `${of.id} ${place} ${name}`,
    box: { x: box[0], y: box[1], w: box[2], h: box[3] },
    foot,
    ...(near !== undefined && { near }),
    ...(speed !== undefined && { speed }),
    paint: [(ctx) => ctx.drawImage(image(name), ...box)],
  });
  const pictures = new Map<string, Picture>();
  const make = (place: string, state: Readonly<GameState<F>>): Picture => {
    const { size, layers, things = {} } = cut.places[place] as Cut['places'][string];
    const seen = Object.entries(things).filter(([id]) => shows(state, id));
    // The place is painted, and something that comes and goes in it is not yet.
    const drawn = (drawings?.things(place) ?? []).filter((id) => !things[id] && shows(state, id));
    const name = [place, ...seen.map(([id]) => id), ...drawn].join(' ');
    const known = pictures.get(name);
    if (known) return known;
    const [w, h] = size;
    const more = drawn.flatMap((id) => drawings?.thing(place, id) ?? []);
    const made: Picture = {
      key: `${of.id} ${name}`,
      ...(drawn.length > 0 && { unpainted: true }),
      size: { w, h },
      passes: {
        picture: [
          (ctx) => ctx.drawImage(image(`place-${place}`), 0, 0, w, h),
          ...seen.flatMap(([id, { box, foot }]) =>
            foot > 0
              ? []
              : [(ctx: CanvasRenderingContext2D) => ctx.drawImage(image(`thing-${place}-${id}`), ...box)],
          ),
          ...more.flatMap(({ paint }) => paint),
        ],
      },
      layers: [
        ...Object.entries(layers).map(([id, layer]) => layerOf(place, `layer-${place}-${id}`, layer)),
        ...seen.flatMap(([id, thing]) =>
          thing.foot > 0 ? [layerOf(place, `thing-${place}-${id}`, thing)] : [],
        ),
        ...more.flatMap(({ layer }) => (layer ? [layer] : [])),
      ],
    };
    pictures.set(name, made);
    return made;
  };
  /** The drawing for the painter. */
  const drawing = (place: string, state: Readonly<GameState<F>>): Picture | undefined => {
    if (!drawings?.has(place)) return undefined;
    const { name, ...picture } = drawings.place(place, (thing) => shows(state, thing));
    const known = pictures.get(name);
    if (known) return known;
    const made = { ...picture, key: `${of.id} ${name}`, unpainted: true };
    pictures.set(name, made);
    return made;
  };
  const films = Object.entries(cut.films ?? {});
  // A look with a ground of its own knows how that moves. Large square pixels would shimmer.
  const still = of.look?.fragment !== undefined || of.look?.pixels === true;
  const names = [
    ...Object.keys(cut.sheets).map((name) => `sheet-${name}`),
    ...films.flatMap(([, sheets]) => sheets.map(({ name }) => name)),
  ];
  return {
    look: {
      ...(still ? { ...plainLook(), lean: [0, 0] } : groundedLook(of.look?.lean)),
      ...of.look,
      id: of.id,
      name: of.name,
    },
    load: async (state, progress) => {
      const place = picture(state);
      const wanted = [...(puppets ? [] : names), ...(cut.places[place] ? partsOf(place) : [])];
      let done = 0;
      await Promise.all([
        ...wanted.map(async (name) => {
          await load(name);
          progress(++done / wanted.length);
        }),
        cut.open?.length || !cut.places[place] ? drawings?.fetch() : undefined,
      ]);
      puppets ??= dressed();
      progress(1);
    },
    // Nobody waits at a door for a picture that could have been fetched before.
    ahead: async () => {
      for (const place of Object.keys(cut.places)) await Promise.all(partsOf(place).map(load));
    },
    puppets: () => puppets ?? {},
    paint: (state) => {
      const place = picture(state);
      return cut.places[place] ? make(place, state) : drawing(place, state);
    },
    icon: (id) => drawings?.icon(id),
  };
}
