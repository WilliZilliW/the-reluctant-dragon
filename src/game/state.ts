import type {
  Area,
  GameDef,
  GameState,
  Handler,
  HotspotDef,
  ItemDef,
  Line,
  PuzzleDef,
  TalkDef,
  Turn,
} from '../engine/core/types';

/**
 * The parts of the story. 1 the evening of the supper, 2 St George has come, 3 everything is arranged, 4 the fight, 5 the
 * way home, 6 the end.
 */
export type Part = 1 | 2 | 3 | 4 | 5 | 6;

/** Everything that the story remembers, besides where the Boy is and what he carries. */
export type Facts = {
  part: Part;

  /** Father has told what he saw. */
  heard: boolean;
  /** The Boy and the dragon have met, and the dragon has had his supper. */
  met: boolean;
  fed: boolean;
  /** The three gaps are filled. */
  poem: boolean;

  /** The hens run about, six of them have been counted, or the seventh has been found as well. */
  hens: 'loose' | 'six' | 'seven';
  /** The church bell has been heard. */
  bell: boolean;
  /** Charlotte has come out of the stable. */
  niece: boolean;

  /** What lies on the black spot before the cave. */
  heap: 'bare' | 'straw' | 'ready';
  /** The place where the dragon notices nothing has been found, and there is something red round it. */
  place: boolean;
  red: boolean;
  /** The badger sits on the stone in lace. */
  princess: boolean;

  /** What the crowd wants to see in the fight: smoke, a reason, something red. 4 when the dragon lies there. */
  round: 0 | 1 | 2 | 3 | 4;
  /** Something has gone wrong in this round, and has to be mended. */
  trouble: boolean;
  /** Late at night in the street: he sleeps, one eye is open, his head is up, all of him is up. */
  sleep: 'deep' | 'one eye' | 'awake' | 'up';
};

export const start = {
  view: 'cottage',
  variant: 'evening',
  flags: {
    part: 1,
    heard: false,
    met: false,
    fed: false,
    poem: false,
    hens: 'loose',
    bell: false,
    niece: false,
    heap: 'bare',
    place: false,
    red: false,
    princess: false,
    round: 0,
    trouble: false,
    sleep: 'deep',
  } satisfies Facts as Facts,
};

export type State = Readonly<GameState<Facts>>;
export type Doing = Turn<Facts>;
export type Does = Handler<Facts>;
export type Hotspot = HotspotDef<Facts>;
export type Item = ItemDef<Facts>;
export type Talk = TalkDef<Facts>;
export type Puzzle = PuzzleDef<Facts>;
export type Game = GameDef<Facts>;

export const box = (x: number, y: number, w: number, h: number): Area => ({ x, y, w, h });

/** A place that follows somebody. Measured from their feet, at their full size. */
export const body = (w: number, h: number): Area => ({ x: -w / 2, y: -h, w, h: h + 10 });

/** Who says something. The Boy says what nobody else does. */
const says =
  (speaker: string) =>
  (text: string, look: Partial<Omit<Line, 'text' | 'speaker'>> = {}): Line => ({ speaker, text, ...look });

export const dragon = says('Dragon');
export const george = says('St George');
export const mother = says('Mother');
export const father = says('Father');
export const keeper = says('Innkeeper');
export const charlotte = says('Charlotte');
/** Somebody among the people on the grass, and all of them. */
export const voice = says('A voice');
export const another = says('Another voice');
export const everybody = says('Everybody');

/** What happens, as against what somebody says. */
export const happens = (text: string): Line => ({ text, apart: true });

/** Whether this part of the story is one of these. */
export const during =
  (...parts: Part[]) =>
  ({ flags }: State): boolean =>
    parts.includes(flags.part);

/** How many of the three stories have been shown to be stories. */
export const crossed = ({ hens, bell, niece }: Facts): number =>
  [hens === 'seven', bell, niece].filter(Boolean).length;

/** How many of the three things for the fight are there. */
export const arranged = ({ heap, red, princess }: Facts): number =>
  [heap === 'ready', red, princess].filter(Boolean).length;
