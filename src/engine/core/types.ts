/**
 * The vocabulary of the engine: rooms with hotspots, things to carry, conversations and hints.
 * Nothing in the engine knows which game it is running.
 */

export type FlagValue = boolean | number | string;
export type Flags = Record<string, FlagValue>;

/** Everything that is saved. Plain data only. */
export interface GameState<F extends Flags = Flags> {
  /** The picture on screen: a room or a close-up. */
  view: string;
  /** Which version of the pictures is shown, for example a time of day. */
  variant: string;
  /** Facts about the world. All rules depend on these. */
  flags: F;
  /** What the player carries, in the order it was picked up. */
  items: string[];
  /** How many there are of what is carried in numbers. What is not here is carried once. */
  amounts: Record<string, number>;
  /** Everything that has ever been carried, also what is gone by now. */
  had: string[];
  /** What is in the containers, and how many of each. */
  boxes: Record<string, Record<string, number>>;
  /** The container that is open, if any. */
  box: string | null;
  /** The views that have been entered, in a game that has `places`. */
  seen: string[];
  /** Who the player is now, in a game that has `heroes`. */
  hero: string | null;
  /** Where the other heroes are, and what they carry. */
  others: Record<string, Absent>;
  /** The open conversation, if any. */
  talk: OpenTalk | null;
  /** The puzzle that is open, if any. */
  puzzle: string | null;
  /** How the puzzles stand that somebody has touched. */
  puzzles: Record<string, PuzzleState>;
  /** Answers that can be given only once, and have been. */
  given: string[];
  /** What the player has found out, in that order. */
  notes: string[];
  /** The signs of an unknown writing that have been seen. */
  signs: Record<string, SignState>;
  /** How hard it is, in a game that has `levels`. Chosen when the game begins. */
  level: string | null;
  /** Where `turn.rewind` goes back to. */
  mark: Marked<F> | null;
  /** How often a varied reply has been given. Never used by rules. */
  counts: Record<string, number>;
  /** How many hint lines have been shown for each topic. */
  hints: Record<string, number>;
}

/** What stays as it is when the story goes back: what the player knows, and how they have played. */
type Learned = 'notes' | 'signs' | 'counts' | 'hints' | 'level' | 'mark';
export type Marked<F extends Flags = Flags> = Omit<GameState<F>, Learned>;

export interface SignState {
  /** What the player takes it for. */
  guess?: string;
  /** The game has told what it means. */
  known?: boolean;
}

export interface OpenTalk {
  id: string;
  node: string;
  /** Answers that have been given in this conversation, of those that are there once in it. */
  given?: string[];
  /** The conversation that goes on when this one is over. */
  back?: OpenTalk;
  /** The view in which that was, for it does not follow the hero to another one. */
  at?: string;
}

/** Areas are given in stage units, see `view/stage-size.ts`. */
export type Area = { x: number; y: number; w: number; h: number } | { points: [number, number][] };

/** Where the hero stands while doing something. They walk there first, if the game has somebody who walks. */
export interface Stand {
  x: number;
  y: number;
  /** Which way they look. Towards the hotspot without this. */
  face?: Faces;
  /** What the hero does there: the name of a move. The thing happens at its moment `at`, or when it is over. */
  move?: string;
}

/** Front is towards the player. A figure that has no drawings for a side is seen from the nearest one it has. */
export type Faces = 'left' | 'right' | 'front' | 'back';

export type HotspotKind = 'look' | 'act' | 'take' | 'go' | 'back';

export type Text<F extends Flags> = string | ((state: Readonly<GameState<F>>) => string);

export type Handler<F extends Flags> = (turn: Turn<F>) => void;

export interface HotspotDef<F extends Flags = Flags> {
  id: string;
  view: string;
  /** Leave out if the hotspot is the same in every variant. */
  variants?: string[];
  when?: (state: Readonly<GameState<F>>) => boolean;
  area: Area;
  /**
   * The name of a figure that this belongs to. The area is then measured from the feet of the figure at its full
   * size, and follows it. It lies under all hotspots that follow nobody, so that it never covers one. Of two figures the
   * one in front is clicked, and of several hotspots on one figure the later one in the list.
   */
  on?: string;
  stand?: Stand;
  label: Text<F>;
  /** Other names of it, for whoever writes what to do: `lamp|lantern`. */
  also?: Text<F>;
  kind: HotspotKind;
  /** The sensible thing to do here. */
  click: Handler<F>;
  /** What that is called where a menu shows it: "Open". */
  does?: Text<F>;
  /**
   * Other things to do here, by the names in `verbs` of the game. `look` is what the right button does, in every game
   * and without walking there.
   */
  verbs?: Record<string, Handler<F>>;
  /** Replies for a carried item used here. */
  use?: Record<string, Handler<F>>;
  /** The reply for every other item. Returns false to leave it to the item, or to the game. */
  useAny?: (turn: Turn<F>, item: string) => unknown;
  /** Things are given to a person. They are used on everything else. */
  person?: boolean;
  /** The direction of the arrow of an exit. To the right without this. */
  way?: 'left' | 'right' | 'up' | 'down';
}

/** A hero that the player is not at the moment. */
export interface Absent {
  view: string;
  /** Only in a game in which every hero has a variant of their own. */
  variant?: string;
  items: string[];
  amounts: Record<string, number>;
}

/** Somebody whom the player can be. */
export interface HeroDef<F extends Flags = Flags> {
  name: Text<F>;
  /**
   * Where they are when the game begins. The one who begins is where `start` says. When somebody is played for the first
   * time in a place where the player has never been, it is come to as in the beginning of a game.
   */
  view: string;
  /** For heroes who live at different times or under different lights. All who have none share one. */
  variant?: string;
  items?: string[];
  /** Whether the player can choose them now. Always without this. */
  when?: (state: Readonly<GameState<F>>) => boolean;
  /** What happens when the player becomes them. */
  begin?: Handler<F>;
}

/** What happens when somebody comes to a view or leaves it. Opening a saved game is neither. */
export interface PlaceDef<F extends Flags = Flags> {
  /** Every time, before it is seen: things are put in their places here. Nothing can be said yet. */
  before?: (turn: Turn<F>, from?: string) => void;
  /** Only the first time, when it is on the screen and what brought the hero here has been said. */
  first?: Handler<F>;
  /** Every time, when it is on the screen, and after `first`. */
  enter?: (turn: Turn<F>, from?: string) => void;
  /** While the old one is still on the screen. */
  leave?: (turn: Turn<F>, to: string) => void;
}

/**
 * A part of the ground where something happens when the hero steps on it. The rules do not know where anybody stands,
 * so in tests it can happen at any time when the region is there.
 */
export interface RegionDef<F extends Flags = Flags> {
  id: string;
  view: string;
  variants?: string[];
  when?: (state: Readonly<GameState<F>>) => boolean;
  area: Area;
  /** The hero stops there, and this happens. */
  on?: Handler<F>;
  off?: Handler<F>;
  /** The hero goes on afterwards to where they were going. */
  passes?: boolean;
}

/**
 * Something that happens by itself after a while. The clock stands still while something is shown, a page is open or
 * nobody looks at the game, and begins anew when `when` has been false in between. Not for puzzles: nobody should lose
 * anything by being slow.
 */
export interface ClockDef<F extends Flags = Flags> {
  when: (state: Readonly<GameState<F>>) => boolean;
  /** Milliseconds, or the shortest and the longest time. */
  ms: number | [number, number];
  run: Handler<F>;
}

/** Something that can be done with a place, a person or a carried thing. */
export interface VerbDef<F extends Flags = Flags> {
  /** As it stands before a name: "Push" or "Look at". */
  label: Text<F>;
  /** Other words for it, for whoever writes what to do: `shove|press`. */
  also?: Text<F>;
  /** Whether it can be done now, for example only while somebody who knows how is with the hero. */
  when?: (state: Readonly<GameState<F>>) => boolean;
  /** The reply where there is no other. Without one, the verb is offered only where there is something to do. */
  other?: (turn: Turn<F>, on: { label: string; hotspot?: string; item?: string }) => void;
}

/** Something that things are put into and taken out of: a chest, a shelf, the floor of a room. */
export interface ContainerDef<F extends Flags = Flags> {
  label: Text<F>;
  /** What is in it when the game begins. */
  holds?: Record<string, number>;
  /** How many kinds of things fit. Any number without this. */
  room?: number;
  /** If this returns a handler, the thing stays where it is and the handler tells why. */
  refuses?: (item: string, state: Readonly<GameState<F>>) => Handler<F> | undefined;
  /** What else happens when something has been put in or taken out, or when it is shut. */
  put?: (turn: Turn<F>, item: string) => void;
  taken?: (turn: Turn<F>, item: string) => void;
  shut?: Handler<F>;
  /** The reply when nothing more fits. Needed where there is `room`. */
  full?: Handler<F>;
}

/** Things that become something else together. */
export interface Recipe<F extends Flags = Flags> {
  /** Two things or more. It does not matter which one is used on which. */
  of: string[];
  /** What comes of them. It takes the place of the thing that the other one was used on. */
  makes?: string;
  /** Those of them that are not used up. */
  keeps?: string[];
  /** How many are used up of something that is carried in numbers. One of each without this. */
  needs?: Record<string, number>;
  /** More that has to be true. */
  when?: (state: Readonly<GameState<F>>) => boolean;
  /** What is said, and what else happens. The things have changed by then. */
  run: Handler<F>;
  /**
   * The reply when the two belong together but it is too early: something is missing, or `when` is not true. Without
   * this they have nothing to do with each other until then.
   */
  early?: (turn: Turn<F>, missing: string[]) => void;
}

export interface ItemDef<F extends Flags = Flags> {
  name: Text<F>;
  /** Other names of it, for whoever writes what to do: `lamp|lantern`. */
  also?: Text<F>;
  look: Handler<F>;
  /**
   * What happens when another carried item is used on this one. It does not matter which of the two is in the hand. Only
   * things that are named here or in `recipes` can be used on each other.
   */
  use?: Record<string, Handler<F>>;
  /** The reply when this is used on a place that has none of its own. Returns false to leave it to the game. */
  useAny?: (turn: Turn<F>, hotspot: HotspotDef<F>) => unknown;
  /** Other things to do with it, by the names in `verbs` of the game. */
  verbs?: Record<string, Handler<F>>;
  /** Several of these can be carried, and they are counted. */
  many?: boolean;
  /** If this returns a handler, the item cannot be used now and the handler says why. */
  blocked?: (state: Readonly<GameState<F>>) => Handler<F> | undefined;
}

/** What is said, or what is said now. */
export type Lines<F extends Flags = Flags> =
  (string | Line)[] | ((state: Readonly<GameState<F>>) => (string | Line)[]);

export interface TalkOption<F extends Flags = Flags> {
  text: Text<F>;
  when?: (state: Readonly<GameState<F>>) => boolean;
  /** Can be given only once: in this conversation, or for good. */
  once?: 'talk' | 'ever';
  /** A name of its own for `once`, so that saves still know it when the order of the answers changes. */
  id?: string;
  /**
   * What is said when it is chosen, before anything else. In a game with `saysAnswers` it takes the place of the text of
   * the answer. An empty list means that nothing is said aloud.
   */
  lines?: Lines<F>;
  run?: Handler<F>;
  /** The next node. Without this, `stay` and `into` the conversation is over. */
  next?: string;
  /** The same answers again, without the lines of the node. For asking about one thing after another. */
  stay?: boolean;
  /** Another conversation. When it is over, this one goes on with the same answers. */
  into?: string;
}

/** What somebody says about a note or a thing. Afterwards the same question is open again, unless it leads elsewhere. */
export interface Topic<F extends Flags = Flags>
  extends Pick<TalkOption<F>, 'when' | 'once' | 'lines' | 'run' | 'next' | 'into'> {
  /** The conversation is over after it. */
  over?: boolean;
}

export interface TalkNode<F extends Flags = Flags> {
  /** Without lines it is only a choice, for example of what to do. */
  lines?: Lines<F>;
  options?: TalkOption<F>[];
  /** What can be asked about, by the names of the notes. Only what the player has found out is offered. */
  ask?: Record<string, Topic<F>>;
  /** The reply for every other note. Without this only those that have one of their own are offered. */
  askAny?: (turn: Turn<F>, note: string) => void;
  /** What can be shown, by the names of the items. Only what is carried is offered. */
  show?: Record<string, Topic<F>>;
  showAny?: (turn: Turn<F>, item: string) => void;
  /**
   * What happens when nobody answers in time. The clock begins when the answers are there. The player can turn it off, so
   * nothing may be found only by saying nothing.
   */
  silence?: { ms: number; run?: Handler<F>; next?: string };
}

export type TalkDef<F extends Flags = Flags> = { start: string; nodes: Record<string, TalkNode<F>> };

export interface HintTopic<F extends Flags = Flags> {
  id: string;
  title: string;
  /** Has the player met this problem? */
  open: (state: Readonly<GameState<F>>) => boolean;
  solved: (state: Readonly<GameState<F>>) => boolean;
  /** From a gentle nudge to the exact answer. The last line is the answer. */
  lines: string[];
}

export interface Line {
  text: string;
  speaker?: string;
  /** Something happens. Shown in a form of its own, so that it is not taken for one more reply to a click. */
  apart?: boolean;
  /** How the speaker looks while saying this: the name of a mood of the figure. */
  mood?: string;
  /** What the speaker does while saying this: the name of a move of the figure. */
  move?: string;
  /** How others look while this is said, by the names of the figures. */
  others?: Record<string, string>;
  /** What is heard with it: the name of one of the `sounds`. */
  sound?: string;
  /**
   * A picture that says the same: the name of one of the `icons`. In a game without words the text is only for those who
   * can not see it.
   */
  picture?: string;
}

/** Something that the player has found out: a name, a word, a fact. It is not carried, and can not be lost. */
export interface NoteDef<F extends Flags = Flags> {
  label: Text<F>;
  /** What is written about it in the notebook. */
  text?: Text<F>;
  /** The name of one of the `icons`. */
  picture?: string;
  /** What it belongs to: `people`, `places`. Notes stand together by this, and gaps ask for it. */
  kind?: string;
  /**
   * It is not offered to people who have nothing to say about it, nobody is told of it, and without a `text` it is not
   * in the notebook. For words that only fill gaps.
   */
  quiet?: boolean;
}

/** What follows from what the player has found out. */
export interface Conclusion<F extends Flags = Flags> {
  /** Two notes or more. Any two of them lead to it, once all of them are known. */
  of: string[];
  /** The note that comes of them. */
  makes?: string;
  /** Those that are no longer needed. All of them stay without this. */
  drops?: string[];
  when?: (state: Readonly<GameState<F>>) => boolean;
  run: Handler<F>;
}

/** A sign of a writing that the player has to learn to read. In a text it stands as `<name>`. */
export interface SignDef<F extends Flags = Flags> {
  /** The name of one of the `icons`. */
  picture: string;
  /** What it looks like, for those who can not see it. */
  shows: Text<F>;
  /** What it means. */
  means: Text<F>;
}

/** Something to read: a letter, a book, a notice on a wall. */
export interface PaperDef<F extends Flags = Flags> {
  /** What it is. Stands above the first page. */
  title?: Text<F>;
  /** One page after another. Those that say nothing now are not there. */
  pages: (Text<F> | PaperPage<F>)[];
  /** The look, for the style sheet of the game: `class="paper letter"`. */
  kind?: string;
}

export interface PaperPage<F extends Flags = Flags> {
  text?: Text<F>;
  /** The name of one of the `icons`, and what is in it, for those who can not see it. */
  picture?: string;
  shows?: Text<F>;
}

/** Whatever can be written into a save. */
export type Plain = string | number | boolean | null | Plain[] | { [name: string]: Plain };

export interface PuzzleState {
  at: Plain;
  /** How often it has been tried in vain. */
  tried?: number;
  done?: boolean;
  /** The gaps that are known to be filled right. */
  locked?: string[];
}

interface PuzzleBase<F extends Flags> {
  /** What it is. */
  title: Text<F>;
  /** What stands above it: what is asked, or what is written on the lid. */
  text?: Text<F>;
  /** The look, for the style sheet of the game: `class="puzzle chest"`. */
  kind?: string;
  /** What lies behind it: the name of one of the `icons`. It is as large as `size`. */
  picture?: string;
  /** The size of the table, in units of the stage. Needed when anything on it has a place. */
  size?: { w: number; h: number };
  /**
   * What stands on the button with which the player says that it is ready: "Pull the handle". Without this it opens by
   * itself when it stands right. A word and a quick reaction always have one.
   */
  tries?: Text<F>;
  /** What happens when it is solved. It is shut by then. Needed by all that can be solved. */
  solved?: Handler<F>;
  /**
   * What else leads somewhere without solving it: another number on the telephone, another tune. A word as it is written,
   * the numbers of the faces of the dials, or the names of the keys: `lamp|lantern`, `0 4 2`, `low high low`. A story with
   * gaps can not have them: if a wrong word is what is wanted, let the player choose it in a talk.
   */
  others?: Record<string, Handler<F>>;
  /**
   * The reply when it was not right. Needed where the player says that it is ready. `tried` tells how often. In a story
   * with gaps and no button it comes every time that all of them are filled and something is wrong.
   */
  wrong?: (turn: Turn<F>, tried: number, at: Plain) => void;
  /** What stands on the button that goes past it, and what happens then. The same as when it is solved without this. */
  pass?: Text<F>;
  passed?: Handler<F>;
  /** When the way past is offered: after so many tries in vain, or so many seconds. 3 and 120 without this. */
  patience?: { tries?: number; seconds?: number };
  /** What is heard: names of the `sounds`. */
  sounds?: { move?: string; right?: string; wrong?: string; solved?: string };
}

/** Something that can be turned to one of its faces: a number of a lock, a lever, a switch, a hand of a clock. */
export interface DialDef<F extends Flags = Flags> {
  /** Letters, numbers or words, or pictures out of the `icons`, and what they show for those who can not see it. */
  faces: (string | { picture: string; shows: Text<F> })[];
  /** Which face is seen first. The first one without this. */
  begin?: number;
  label?: Text<F>;
  /** Others that turn with it, by their numbers, and how far: `{ 2: 1 }`. */
  turns?: Record<number, number>;
  /** The middle of it on the table, and its size. Without this they stand in a row. */
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}

export interface PieceDef<F extends Flags = Flags> {
  label: Text<F>;
  /** The name of one of the `icons`. */
  picture: string;
  w: number;
  h: number;
  /** The middle of it while it lies loose. Not needed for one that `stays` where it is. */
  x?: number;
  y?: number;
  /** It can be turned, and has gone round after so many steps: 4 for quarters. The picture is the right way up. */
  turns?: number;
  /** It can not be taken from where it is, but a click turns it. */
  stays?: boolean;
  /** Where it is in the beginning, and how it lies there. */
  begin?: { in?: string; turn?: number };
  /** Whether it is there now. */
  when?: (state: Readonly<GameState<F>>) => boolean;
}

/** A place in a text or on a picture where a word belongs. */
export interface GapDef<F extends Flags = Flags> {
  /** What is asked, for those who can not see where it is: "who took it". */
  label?: Text<F>;
  /** The kinds of notes that fit. All of them without this. */
  kinds?: string[];
  /** A drawing to which the word belongs: the name of one of the `icons`. */
  picture?: string;
}

/** Something that is played or pressed one after another. */
export interface KeyDef<F extends Flags = Flags> {
  label: Text<F>;
  /** The name of one of the `sounds`. Which one it was is always seen as well. */
  sound?: string;
  picture?: string;
  /** The middle of it on the table, and its size. Without this they stand in a row. */
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}

/** Small games inside the game. There is always a way past one, and nothing in it has to be dragged or done quickly. */
export type PuzzleDef<F extends Flags = Flags> = PuzzleBase<F> &
  (
    | { dials: DialDef<F>[]; answer: number[] | ((state: Readonly<GameState<F>>) => number[]) }
    /** The word that has to be written. More than one is right: `lamp|lantern`. A language can have others. */
    | { word: Text<F> }
    | {
        pieces: Record<string, PieceDef<F>>;
        /** Where they can be laid. A place holds one piece, unless it has `many`. */
        places: Record<
          string,
          { x: number; y: number; w?: number; h?: number; label?: Text<F>; many?: boolean }
        >;
        /**
         * Where every piece belongs: a place, or any of several. All that are named here are needed. A piece that is
         * not may be anywhere.
         */
        answer: Record<string, string | string[]>;
        /** A piece that lies right stays there and is seen to be right. */
        keeps?: boolean;
      }
    /** Something goes to and fro, and is stopped between `from` and `to`, 0 to 1. `ms` is one way across. */
    | { timing: { ms: number; from: number; to: number; times?: number } }
    /**
     * What happened, told with gaps in it. The words are what the player has found out. `answer` tells what belongs in
     * each: a note, or any of several. When several gaps have the same list, each of its words is needed once.
     */
    | {
        gaps: Record<string, GapDef<F>>;
        answer: Record<string, string | string[]>;
        /** The text, a paragraph each, with the names of the gaps in braces: `{who} took the {what}.` */
        story?: Text<F>[];
        /** The words are the signs that have been seen. Those in the answer are known when it is solved. */
        signs?: boolean;
        /** It is told when no more than so many are wrong. 2 without this, 0 for never. */
        few?: number;
        /** As soon as so many more are right, they are seen to be right and stay. Never without this. */
        locks?: number;
      }
    /** A puzzle that only this game has. What it looks like is in `puzzles` of the `Presentation`. */
    | {
        own: {
          begin: Plain;
          answer: Plain;
          right: (at: Plain, state: Readonly<GameState<F>>) => boolean;
        };
      }
    /**
     * An instrument, a row of bells, buttons. A tune is over when it is as long as the one that is asked for. Without an
     * `answer` it is only for `others`, and is never solved.
     */
    | {
        keys: Record<string, KeyDef<F>>;
        answer?: string[] | ((state: Readonly<GameState<F>>) => string[]);
        /** There is a button that plays it once more. For those who have heard it before. */
        again?: boolean;
      }
    /**
     * A place to look things up: a register, a telephone exchange, a library. What has to be written, `lamp|lantern`, and
     * what is found. It is never solved. `wrong` is the reply when nothing is found.
     */
    | {
        finds: Record<string, Handler<F>>;
        /** Kinds of notes that can be chosen instead of being written. */
        offers?: string[];
      }
  );

/** Something that is given for finding or doing something out of the ordinary. It changes nothing in the game. */
export interface RewardDef<F extends Flags = Flags> {
  title: Text<F>;
  text: Text<F>;
  /** Nobody knows what it is for before having it. */
  secret?: boolean;
  /** Looked at after everything that the player does. What has been given once is never taken away. */
  when: (state: Readonly<GameState<F>>) => boolean;
}

/** What a varied reply says: one line, or several after each other. */
export type Reply = string | Line | (string | Line)[];

/** How a game stands somewhere in the story. */
export type Situation<F extends Flags = Flags> = Partial<Omit<GameState<F>, 'flags'>> & {
  flags?: Partial<F>;
};

export interface GameDef<F extends Flags = Flags> {
  id: string;
  /** Raise this when a change makes old saves wrong, and handle the old ones in `migrate`. */
  version: number;
  /** `level` is how hard it is, in a game that has `levels`. */
  start: (level?: string | null) => { view: string; variant: string; flags: F; items?: string[] };
  /**
   * How hard it can be, chosen when a new game begins. The first one is the usual one. The rules look at `state.level`.
   */
  levels?: Record<string, { title: Text<F>; text?: Text<F> }>;
  /** What happens when a new game begins. */
  opening?: Handler<F>;
  /**
   * Whether the story has come to its end. Then the last page comes, if the game has an `ending`. The tools that try the
   * game, read it and draw its chart need it too.
   */
  over?: (state: Readonly<GameState<F>>) => boolean;
  /**
   * Places in the story by name, for whoever makes the game: the beginning of a chapter, or what is hard to get to. Told
   * is only what is different from a new game. Used in tests, with `situation`, and in the panel for makers.
   */
  situations?: Record<string, Situation<F>>;
  hotspots: HotspotDef<F>[];
  items: Record<string, ItemDef<F>>;
  /** What happens on coming and going, by the names of the views. */
  places?: Record<string, PlaceDef<F>>;
  /** Parts of the ground where something happens. */
  regions?: RegionDef<F>[];
  /** What happens by itself. */
  clocks?: Record<string, ClockDef<F>>;
  /** For a game with several heroes. `start` tells who begins. Each has a place and pockets of their own. */
  heroes?: Record<string, HeroDef<F>>;
  /** All heroes carry the same things: in the beginning those of all of them. */
  sharedPockets?: boolean;
  /** Carried things that become something else together. For anything out of the ordinary there is `use` of an item. */
  recipes?: Recipe<F>[];
  /** What the player can find out. There is a notebook as soon as a game has some. */
  notes?: Record<string, NoteDef<F>>;
  /** What follows from two of them. Only notes that are named here lead to something. */
  conclusions?: Conclusion<F>[];
  /** The reply for two notes that have nothing to do with each other. Without this they can not be put together at all. */
  noConclusion?: (turn: Turn<F>, one: string, other: string) => void;
  /** A writing that nobody explains. */
  signs?: Record<string, SignDef<F>>;
  /** Things are put into these and taken out of them, once `turn.open` has opened one. */
  containers?: Record<string, ContainerDef<F>>;
  /**
   * For a game in which not everything can be carried at once. Giving more than that is a mistake in the game, so look
   * at `turn.hasRoom` first. Out of a container nothing more can be taken, and `full` is the reply.
   */
  carries?: { most: number; full: Handler<F> };
  /** What can be done besides the sensible thing, in the order in which it is offered. */
  verbs?: Record<string, VerbDef<F>>;
  talks?: Record<string, TalkDef<F>>;
  /** What `turn.read` opens. */
  papers?: Record<string, PaperDef<F>>;
  /** What `turn.puzzle` opens. */
  puzzles?: Record<string, PuzzleDef<F>>;
  rewards?: Record<string, RewardDef<F>>;
  hints: HintTopic<F>[];
  /** Things the player can do that are not hotspots, for example buttons on a panel. */
  actions?: Record<string, { when?: (state: Readonly<GameState<F>>) => boolean; run: Handler<F> }>;
  /** The reply when an item has no reply of its own on a hotspot. */
  useAnything: (turn: Turn<F>, item: string, hotspot: HotspotDef<F>) => void;
  /** Answers that have been given are remembered, so that the screen can show which ones are new. */
  marksTried?: boolean;
  /** What is chosen in a conversation is also said aloud by the hero, unless the answer has `lines`. */
  saysAnswers?: boolean;
  /** The only answer that is left is given by itself. */
  givesOnlyAnswer?: boolean;
  /** Runs after every player action. The place for events that follow progress. */
  after?: (turn: Turn<F>, action: Action) => void;
  migrate?: (state: unknown, fromVersion: number) => GameState<F> | undefined;
}

export type Action =
  | { type: 'click'; hotspot: string }
  | { type: 'use'; item: string; hotspot: string }
  | { type: 'combine'; item: string; on: string }
  | { type: 'look'; item: string }
  | { type: 'verb'; verb: string; hotspot: string }
  | { type: 'handle'; verb: string; item: string }
  | { type: 'put'; item: string }
  | { type: 'take'; item: string }
  | { type: 'shut' }
  | { type: 'become'; hero: string }
  | { type: 'step'; region: string; off?: boolean }
  | { type: 'tick'; clock: string }
  | { type: 'do'; name: string }
  | { type: 'choose'; option: number }
  | { type: 'silence' }
  /** In a conversation: about something that is known, or a thing that is carried. */
  | { type: 'ask'; note: string }
  | { type: 'present'; item: string }
  | { type: 'conclude'; of: [string, string] }
  /** What the player takes a sign for. Nothing for nothing. */
  | { type: 'guess'; sign: string; text: string }
  /** The puzzle that is open: something in it is moved, it is tried, passed by, or left as it is. */
  | { type: 'arrange'; at: Plain }
  | { type: 'try'; at?: Plain }
  | { type: 'pass' }
  | { type: 'leave' }
  | { type: 'hint'; topic: string };

/** What the screen should do, in order. */
export type Effect<F extends Flags = Flags> =
  | { type: 'show'; state: GameState<F> }
  | { type: 'say'; line: Line }
  | { type: 'cue'; name: string }
  | { type: 'read'; paper: string };

/** What a handler can do. Changes apply at once and are shown in order. */
export interface Turn<F extends Flags = Flags> {
  readonly state: Readonly<GameState<F>>;
  set(changes: Partial<F>): void;
  /** One more, or as many as told. Something that is not carried in numbers is there only once. */
  give(item: string, count?: number): void;
  /** All of them, or as many as told. */
  drop(item: string, count?: number): void;
  /** Something becomes something else, in the same place. */
  swap(item: string, by: string): void;
  has(item: string): boolean;
  count(item: string): number;
  /** Whether it has ever been carried, also if it is gone by now. */
  had(item: string): boolean;
  /** False when nothing more can be carried, in a game that has `carries`. */
  readonly hasRoom: boolean;
  /** The player finds something out. */
  note(...notes: string[]): void;
  /** Whether it has been found out. */
  knows(note: string): boolean;
  /** Takes something out of the notebook that turned out to be wrong or is no longer needed. */
  forget(...notes: string[]): void;
  /** Signs are seen. Those in a text that is said or read are seen without this. */
  sees(...signs: string[]): void;
  /** The meaning of signs is told. */
  explain(...signs: string[]): void;
  /** Remembers how everything stands, for `rewind`. There is only one such place, the last one. */
  mark(): void;
  /**
   * Back to where `mark` was. What the player has found out stays, and so do these facts. Nothing happens on the way: what
   * is seen and said about it is for the game. The place can be gone back to again, until `unmark`. A conclusion that was
   * drawn since then is known, but what else came of it is lost: the player can draw it once more.
   */
  rewind(...keeps: (keyof F)[]): void;
  unmark(): void;
  /** Shows what is in a container. The player puts things in and takes them out until it is shut. */
  open(container: string): void;
  /** Shuts the container or the puzzle that is open. */
  shut(): void;
  /** From the pocket into a container, all of them or as many as told. */
  put(item: string, container: string, count?: number): void;
  /** From a container into the pocket. */
  take(item: string, container: string, count?: number): void;
  /** The player is somebody else from now on. */
  become(hero: string): void;
  /** Into the pocket of another hero, all of them or as many as told. False if there is no room for it. */
  hand(item: string, hero: string, count?: number): boolean;
  /** The view in which a hero is. */
  where(hero: string): string;
  /** Whether the player has been in a view, in a game that has `places`. */
  visited(view: string): boolean;
  go(place: { view?: string; variant?: string }): void;
  say(...lines: (string | Line)[]): void;
  /** Like `say`, for what happens in the story, as against what a click tells about a thing. */
  tell(...lines: string[]): void;
  /**
   * Gives the next reply of a list each time. After the last one it stays there, begins again, or, with `chance`, takes
   * them all along by lot, never the same one twice in a row.
   */
  vary(id: string, replies: Reply[], after?: 'stay' | 'again' | 'chance'): void;
  /** Opens something to read. What comes after it waits until the player has put it away. */
  read(paper: string): void;
  /**
   * Opens a puzzle. The player can leave it and come back, and it stands as it was. One that has been solved can only be
   * looked at, unless it is `anew`: a lock that somebody has shut again.
   */
  puzzle(id: string, anew?: boolean): void;
  /** Whether a puzzle has been solved, or passed by. */
  solved(puzzle: string): boolean;
  /** Asks the presentation to play a sound or an animation by name. */
  cue(name: string): void;
  talk(id: string): void;
}
