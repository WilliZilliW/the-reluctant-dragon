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
  /** He has come out of the cave, and his head is still near the ground. Only while the smoke rolls down the hill. */
  low: boolean;
  /** Charlotte sits on the shoulders of the Boy. Only while she rings the bell. */
  up: boolean;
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
    low: false,
    up: false,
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

/**
 * The outlines of the dragon as he is painted, lying with his head up, bowing, standing, and with his head on the ground,
 * and of St George on his horse. Measured like `body`. A test tells when a painting no longer lies inside.
 */
export const OUTLINE = {
  lies: {
    points: [
      [-436, -466],
      [-290, -610],
      [-205, -650],
      [-175, -628],
      [-80, -645],
      [-74, -625],
      [-170, -505],
      [-110, -400],
      [-90, -340],
      [-45, -318],
      [200, -320],
      [350, -276],
      [460, -300],
      [550, -314],
      [612, -294],
      [645, -257],
      [662, -175],
      [605, -72],
      [490, 5],
      [145, 23],
      [-315, 23],
      [-430, 2],
      [-285, -120],
      [-300, -350],
      [-340, -388],
      [-410, -384],
    ],
  },
  bows: {
    points: [
      [-492, -532],
      [-352, -484],
      [-345, -556],
      [-270, -570],
      [-180, -566],
      [-70, -508],
      [28, -500],
      [146, -520],
      [290, -510],
      [396, -474],
      [490, -378],
      [640, -204],
      [910, -88],
      [922, -43],
      [645, -40],
      [328, -188],
      [306, -157],
      [356, -47],
      [285, 12],
      [81, -10],
      [125, -85],
      [112, -138],
      [-25, -103],
      [-16, -31],
      [-52, 12],
      [-454, 10],
      [-466, -34],
      [-404, -72],
      [-235, -112],
      [-235, -165],
      [-302, -192],
      [-368, -345],
      [-450, -408],
    ],
  },
  stands: {
    points: [
      [-410, -647],
      [-259, -796],
      [-178, -835],
      [-149, -812],
      [-52, -828],
      [-48, -810],
      [-150, -690],
      [-108, -610],
      [-95, -560],
      [-28, -540],
      [20, -505],
      [140, -505],
      [330, -442],
      [640, -130],
      [847, -57],
      [756, -23],
      [535, -58],
      [303, -173],
      [300, -59],
      [263, 8],
      [68, 8],
      [68, -160],
      [-3, -130],
      [-45, 8],
      [-150, 13],
      [-260, -4],
      [-180, -87],
      [-174, -159],
      [-268, -286],
      [-285, -404],
      [-276, -534],
      [-311, -572],
      [-382, -568],
    ],
  },
  sleeps: {
    points: [
      [-597, -77],
      [-438, -198],
      [-354, -230],
      [-312, -296],
      [-228, -304],
      [-166, -328],
      [-49, -338],
      [106, -335],
      [216, -315],
      [339, -280],
      [452, -308],
      [557, -319],
      [611, -297],
      [654, -242],
      [663, -182],
      [633, -107],
      [571, -41],
      [499, 2],
      [127, 20],
      [-259, 28],
      [-400, 10],
      [-562, 21],
      [-594, -4],
    ],
  },
  rides: {
    points: [
      [-68, -660],
      [-52, -660],
      [-22, -530],
      [26, -480],
      [52, -400],
      [90, -365],
      [139, -396],
      [182, -388],
      [192, -262],
      [110, -171],
      [104, 8],
      [-114, 8],
      [-153, -103],
      [-147, -251],
      [-62, -340],
      [-62, -400],
      [-66, -556],
      [-94, -590],
    ],
  },
} satisfies Record<string, Area>;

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
