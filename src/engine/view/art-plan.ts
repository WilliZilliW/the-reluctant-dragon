import type { FilmOf, Shot } from '../core/film';
import type { DrawnPuppet } from './figures';
import type { Layer } from './layers';
import type { Paint } from './look';

/** What a painter gets of one place: a drawing to paint over, and words. */
export interface PlacePlan {
  /** What is in it, as one would tell somebody who has to paint it. */
  words: string;
  light?: string;
  /** Draws it, with everything that stands in it. Figures are left out. */
  draw: Paint[];
  /** What stands in front of the figures. It is cut out of the picture with the outline that is drawn here. */
  layers?: Omit<Layer, 'key' | 'box'>[];
  size?: [w: number, h: number];
  /**
   * What comes and goes. The place is painted without it. Then `sources` draws it into the finished painting, it is painted
   * there, and only it is cut out. The best names are those of the hotspots.
   */
  things?: Record<string, ThingPlan>;
  seed?: number;
  /** Other pictures for the painter to look at, from the folder of the look: `paintings/place-hall.webp`. */
  like?: string[];
  /** 0 to 1: how far the broad colours go back to those of the drawing. 0.35 without this. */
  keep?: number;
}

/** Something in a place that is not always there, or that changes: what can be taken, a door that has been opened. */
export interface ThingPlan {
  /** What it is. `an old iron horseshoe on a nail over the door` */
  words: string;
  paint: Paint[];
  /** Where it meets the ground, if figures can go behind it. It is a part of the picture behind them without this. */
  foot?: number;
}

/** Something that can be carried, as it is seen in the pocket. */
export interface ItemPlan {
  words: string;
  paint: Paint[];
  /** The size of the drawing. 200 x 200 without this. */
  size?: [w: number, h: number];
}

export interface SheetPlan {
  /** The names of the figures whose parts are on it. */
  who: string[];
  words: string;
  /** On how many sheets, if one makes the parts too small. */
  sheets?: number;
  seed?: number;
  like?: string[];
  /** 0.85 without this: people wear the same clothes on every sheet. */
  keep?: number;
}

export type Side = 'side' | 'front' | 'back';
export type Detail = string | { words: string; seen: Side[] };

/** A figure that is painted anew in every position, instead of being put together from parts. */
export interface FilmPlan extends FilmOf {
  /** Who it is: age, build, hair, clothes from head to foot. The same words for every sheet. */
  words: string;
  /**
   * What must be the same in every position, one by one, with its number, its place and its colour: `three brass buttons
   * down the front of the jacket`. Whoever paints is asked to take care of each. All of them have to be in the drawing too:
   * what is only told comes out differently every time. `seen` tells from which sides, if not from all: a pocket on the chest
   * is seen from the side and from the front. Without it a painter puts one on the back as well.
   */
  details?: Detail[];
  /**
   * What the face has, one by one: `freckles on both cheeks`, `large round eyes with black pupils`, `the smooth round cheeks of
   * a child`. It is told with the details, and once more with every single expression. What is not told there gets lost
   * there: freckles go, the eyes change their colour and a child grows old.
   */
  face?: string[];
  /** An animal, or anything else that wears nothing: a horse, a dragon. The painter is told so. */
  bare?: boolean;
  /**
   * What somebody is made of who is not of flesh and blood: `rough bark with deep cracks, twigs for fingers and a crown of
   * small leaves`, `dented tin plates with rivets`. A painter who is asked for anatomy gives a tree muscles.
   */
  made?: string;
  /** On how many sheets. As few as it takes to be sharp on the screen without this. */
  sheets?: number;
  seed?: number;
}

/**
 * Everything that is painted for one look of a game. `tools/art.mjs` draws it, whoever paints paints over it, and the same
 * tool cuts it out for the game.
 */
export interface ArtPlan {
  /** Where the work is kept, in the game: `art/gouache`. */
  folder: string;
  /** Where the finished pictures go, to be served with the game: `public/art/gouache`. */
  out: string;
  /** The file that tells the game where everything is: `src/show/gouache.json`. */
  cut: string;
  /** The manner, in the same words for every picture: with what it is painted, how the lines and the edges are. */
  style: string;
  /**
   * The light in the places, such as `warm evening light from the left`. A place can have its own. People and loose things are
   * painted in even light, because they go from one place to the next, and `tint` of a floor gives them its colour.
   */
  light?: string;
  /** The colour that the loose parts lie on. It must not be a colour of any of them. */
  paper?: string;
  /** The size of what is painted. Models want multiples of 16. */
  size?: [w: number, h: number];
  figures?: Record<string, DrawnPuppet>;
  sheets?: Record<string, SheetPlan>;
  places?: Record<string, PlacePlan>;
  items?: Record<string, ItemPlan>;
  /** By the name of the figure whose joints show the positions. */
  films?: Record<string, FilmPlan>;
  /**
   * How the moods of the game's own look, for whoever paints the faces: `frosty: 'cold and offended, with half-shut eyes and
   * the corners of the mouth down'`. The moods that every ready body has are told already.
   */
  feelings?: Record<string, string>;
  /** The parts of figures that the game goes on drawing itself. The parts of the face without this. */
  leave?: RegExp;
}

/** What is asked of whoever paints: one picture. */
export interface Job {
  out: string;
  images: string[];
  prompt: string;
  w: number;
  h: number;
  seed: number;
}

/** What has been drawn for the painter, by the name in the plan. */
export interface Drawn {
  /** The names of the sheets. */
  sheets?: Record<string, string[]>;
  /** What is on the first sheet of somebody who is painted whole. */
  looks?: Record<string, Shot[]>;
  /** Their sheets, once there is a painting of the figure from all sides that goes into them. */
  films?: Record<string, string[]>;
  /** Their faces, once there is that painting: each is a picture of its own, painted from the head in it. */
  heads?: Record<string, { name: string; face: Shot }[]>;
  /** For every place, the things on each of its further pictures. Only when the place itself has been painted. */
  things?: Record<string, string[][]>;
  /** The things on each sheet of carried ones. */
  items?: string[][];
}

/** The moods of the ready bodies, as one has to tell them to somebody who paints. The other names are used as they are. */
const FEELINGS: Record<string, string> = {
  glad: 'glad, with a warm smile',
  merry: 'laughing heartily, with half-shut eyes and a broad grin',
  cross: 'angry, with the brows pulled down and together, a hard look and the corners of the mouth down',
  sad: 'sad, with the inner ends of the brows raised, lowered eyes and the corners of the mouth down',
  afraid: 'terrified, with eyes wide open, raised brows and a small round mouth',
  amazed: 'astonished, with eyes wide open, brows high up and a round mouth',
  sly: 'sly, with a crooked smile, narrowed eyes and one raised brow',
  proud: 'proud and haughty, with lowered lids, raised brows and pressed lips',
};
const feeling = (mood: string, own?: Record<string, string>): string => own?.[mood] ?? FEELINGS[mood] ?? mood;

const MOUTHS: Record<string, string> = {
  a: 'The mouth is wide open, as in the middle of a loud word.',
  o: 'The mouth is open, small and round, as when somebody says "oh".',
  e: 'The mouth is half open, so that the teeth are seen.',
};

/** How large the picture of one face is. */
export const CLOSE = 512;

/** What is different in one face from the calm one. */
function faceIn({ mood, mouth, shut }: Shot, own?: Record<string, string>): string {
  const feels = mood ? `Now it is ${feeling(mood, own)}. That is seen from far away.` : 'It is still calm.';
  if (shut) return `${feels} Both eyes are shut.`;
  if (mouth === undefined) return `${feels} The mouth is ${mood === 'merry' ? 'as wide as that' : 'shut'}.`;
  return `${feels} It speaks. ${MOUTHS[mouth] ?? `The mouth is as in ${mouth}.`}`;
}

const count = ['no', 'one', 'two', 'three', 'four', 'five'];
const viewOf = ({ side, name }: Shot): string => {
  if (side) return side === 'front' ? 'from the front' : 'from behind';
  if (name !== 'rest') return 'from the same side once more in another position';
  return 'from the side with the face turned a little towards us, so that both eyes are seen';
};

const detailWords = (detail: Detail): string => (typeof detail === 'string' ? detail : detail.words);
const FROM: Record<Side, string> = { side: 'from the side', front: 'from the front', back: 'from behind' };
/** A detail as it is told to whoever paints a picture on which the figure is seen from these sides. */
function detailFor(detail: Detail, sides: Side[]): string[] {
  if (typeof detail === 'string' || detail.seen.length === 3) return [detailWords(detail)];
  const seen = detail.seen.filter((side) => sides.includes(side));
  if (seen.length === 0) return [];
  return [`${detail.words}, which is seen only ${seen.map((side) => FROM[side]).join(' and ')}`];
}

/** What the face has goes on being there in every expression. Whoever hears of the eyes opens them, so shut ones are not told. */
function faceStill(face: string[], shut?: boolean): string {
  const told = shut ? face.filter((words) => !/\beyes?\b/i.test(words)) : face;
  return told.length === 0
    ? ''
    : ` Take great care of what this face has. Each of these is still there, in the same place and just as clear: ${told.join('; ')}.`;
}

/** More letters than this, and the end is not read: this painter takes 512 pieces of words, of a good four letters each. */
const MOST = 2150;
/** The pictures whose words are too long for the painter. What is cut off is the end, and nobody is told. */
export const wordsTooLong = (jobs: Job[]): string[] =>
  jobs
    .filter(({ prompt }) => prompt.length > MOST)
    .map(({ out, prompt }) => `${out}: ${prompt.length} letters, and a painter reads about ${MOST}`);

/**
 * Words that a painter is known to take the wrong way. What is named is painted, also after `no`: `no pocket on the chest`
 * brought a pocket on the chest. And a comparison is painted as it stands: `a head like that of a horse` brought a mane.
 */
export function wordsToThinkOf({
  style,
  places = {},
  sheets = {},
  items = {},
  films = {},
}: ArtPlan): string[] {
  const all: [where: string, words: string][] = [
    ['style', style],
    ...Object.entries(places).flatMap(([name, { words, things = {} }]): [string, string][] => [
      [name, words],
      ...Object.entries(things).map(([id, thing]): [string, string] => [`${name}, ${id}`, thing.words]),
    ]),
    ...Object.entries({ ...sheets, ...items }).map(([name, { words }]): [string, string] => [name, words]),
    ...Object.entries(films).flatMap(([name, { words, face = [], details = [] }]) =>
      [words, ...face, ...details.map(detailWords)].map((some): [string, string] => [name, some]),
    ),
  ];
  return all.flatMap(([where, words]) =>
    words.split(/[.;,:]\s*/).flatMap((part) => {
      if (/\b(no|not|never|without|nothing|nobody|none)\b/i.test(part))
        return [`${where}: "${part}". What is named is painted. Say what is there instead`];
      if (/\b(like (a|an|that|those|the)|as if)\b/i.test(part))
        return [`${where}: "${part}". A comparison is painted as it stands. Describe the thing itself`];
      return [];
    }),
  );
}

/** The words for a painter who paints over a drawing and must not move anything in it. */
export function jobsOf(
  plan: ArtPlan,
  { sheets = {}, looks = {}, films = {}, heads = {}, things = {}, items = [] }: Drawn,
): Job[] {
  const [w, h] = plan.size ?? [1344, 752];
  const jobs: Job[] = [];
  const manner = (like: string[]) =>
    like.length > 0 ? ' It is painted by the same hand and with the same colours as the other picture.' : '';
  const even = ', in soft even light';
  for (const [name, { words, light = plan.light, seed = 4, like = [] }] of Object.entries(plan.places ?? {}))
    jobs.push({
      out: `paintings/place-${name}.webp`,
      images: [`sources/place-${name}.png`, ...like],
      prompt: `Repaint this picture as ${plan.style}${light ? `, in ${light}` : ''}. ${words}${manner(like)} Keep the composition and every single thing exactly where it is, with the same size, shape and colour.`,
      w,
      h,
      seed,
    });
  for (const [name, rounds] of Object.entries(things)) {
    const { things: all = {}, seed = 4 } = plan.places?.[name] ?? {};
    rounds.forEach((ids, i) => {
      const words = ids.map((id) => all[id]?.words).join(', ');
      jobs.push({
        out: `paintings/things-${name}-${i + 1}.webp`,
        images: [`sources/things-${name}-${i + 1}.png`],
        prompt: `Finish this ${plan.style}. Something in it is still only a flat simple shape without any paint on it: ${words}. Repaint it with visible brushwork and all the detail of its material, brightly lit on the side where the light comes from, dark on the other side, and with a shadow on what it stands on. It keeps its place, size and outline. Everything else is finished already and stays exactly as it is.`,
        w,
        h,
        seed,
      });
    });
  }
  items.forEach((ids, i) => {
    const words = ids.map((id) => plan.items?.[id]?.words).join('; ');
    jobs.push({
      out: `paintings/items-${i + 1}.webp`,
      images: [`sources/items-${i + 1}.png`],
      prompt: `Repaint these separate things as ${plan.style}${even}. From left to right, row by row: ${words}. Keep every one exactly where it is, with the same outline, size and colour. The background stays plain empty paper of one even colour.`,
      w,
      h,
      seed: 4,
    });
  });
  for (const [name, { words, seed = 4, like = [] }] of Object.entries(plan.sheets ?? {}))
    for (const one of sheets[name] ?? [])
      jobs.push({
        out: `paintings/sheet-${one}.webp`,
        images: [`sources/sheet-${one}.png`, ...like],
        prompt: `Repaint these loose pieces of paper puppets as ${plan.style}${even}. ${words}${manner(like)} Keep every single piece exactly where it is, with the same outline, size and colour. The background stays plain empty paper of one even colour.`,
        w,
        h,
        seed,
      });
  const still =
    'Keep every position, the direction in which each one looks, the size and the place exactly as they are. There are exactly as many figures as in the drawing. The background stays one flat even colour from edge to edge, clean and empty, also between the feet and right under the soles.';
  for (const [name, { words, details = [], face: has = [], bare, made, seed = 4 }] of Object.entries(
    plan.films ?? {},
  )) {
    const same = made
      ? 'exactly the same shape, face, marks, things worn and colours'
      : bare
        ? 'exactly the same head, body, skin, marks and colours'
        : 'exactly the same clothes, with the same pockets, buttons, seams and colours wherever that side shows them, and the same hair, face and shoes';
    const alive = made
      ? `real substance: ${made}`
      : bare
        ? 'real anatomy, with muscles under the skin'
        : 'real anatomy, hands, folds of cloth and hair';
    const first = looks[name] ?? [];
    const sides = first.map(({ side }): Side => side ?? 'side');
    const told = [...has, ...details].flatMap((detail) =>
      detailFor(detail, sides.length > 0 ? sides : ['side', 'front', 'back']),
    );
    const care =
      told.length > 0
        ? ` Take great care of the details. Each of these is there wherever that side of the figure is seen, and always looks the same: ${told.join('; ')}.`
        : '';
    const film = (one: string, prompt: string) =>
      jobs.push({
        out: `paintings/film-${one}.webp`,
        images: [`sources/film-${one}.png`],
        prompt: `${prompt} ${still}`,
        w,
        h,
        seed,
      });
    film(
      `${name}-look`,
      `Repaint these simple dolls as ${plan.style}${even}. One and the same figure is seen ${first.length === 1 ? 'once' : `${count[first.length] ?? first.length} times`}: ${first.map(viewOf).join(', then ')}. Every one of them has ${same}. ${words}${care} Give the simple shapes ${alive}.`,
    );
    for (const one of films[name] ?? [])
      film(
        one,
        `One and the same figure is seen in several positions, like the pictures of a film. The first one is finished, and the others are only simple flat dolls. Paint every doll as well, as ${plan.style}${even}, with ${alive}, so that it is the same one as the finished one, with ${same}. ${made ? 'Everything that is drawn on a doll is painted there, in the same place and of the same size.' : bare ? 'Every spike, spot and claw that is drawn on a doll is painted there, in the same place and of the same size.' : 'Every pocket, button, collar and cuff that is drawn on a doll is painted there, in the same place and of the same size, and the cloth between them is plain.'} ${words}${care}`,
      );
    // The calm one is the finished head itself. Whoever paints it once more paints somebody else.
    // What is told about the whole figure is not told here: whoever hears of shoes paints them, and the head becomes small.
    for (const { name: one, face } of (heads[name] ?? []).filter((head) => head.face.name !== 'rest'))
      jobs.push({
        out: `paintings/film-${one}.webp`,
        images: [`sources/film-${name}-face.png`],
        prompt: `Change only the expression of this face. ${faceIn(face, plan.feelings)} It is the very same one as in the picture, and just as old.${faceStill(has, face.shut)}${face.shut ? '' : ' The eyes are painted in the same simple way as in the picture, large and of the same colour.'} Everything else stays exactly as it is and as it is painted: ${made ? 'the nose, everything that is worn, the surface and its colour' : `${bare ? 'the nose, the ears' : 'the hair, the nose, the ears, the clothes'}, the smoothness and the colour of the skin`}, the outline, the size and the place of the head. It is seen from just as near: the head and the shoulders fill the picture, and nothing below them is in it. The background stays empty.`,
        w: CLOSE,
        h: CLOSE,
        seed,
      });
  }
  return jobs;
}
