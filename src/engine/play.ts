import type { Body } from './core/body';
import { hintEntries } from './core/hints';
import { type KeyName, keyOf, meantBy } from './core/keys';
import { readingTime } from './core/length';
import { canConclude, inNotebook, topicsFor } from './core/notes';
import { otherOf } from './core/puzzle';
import { Recorder } from './core/record';
import {
  canCombine,
  heroesFor,
  hotspotsFor,
  newGame,
  pagesOf,
  perform,
  possibleActions,
  type Result,
  regionsFor,
  rewardsIn,
  silenceOf,
  situation,
  talkOptions,
  triedOptions,
  triedTopics,
  verbsFor,
} from './core/rules';
import type { SaveStore } from './core/save';
import { loadSettings, type Settings, storeSettings } from './core/settings';
import { type Understood, understand } from './core/typed';
import type {
  Action,
  Effect,
  Faces,
  Flags,
  GameDef,
  GameState,
  HotspotDef,
  Line,
  Plain,
  RegionDef,
  Text,
} from './core/types';
import { alongAll, type Floor, nearest, onFloor, type Spot, within } from './core/walk';
import type { Camera, Shot } from './view/camera';
import { Captions, SAME_CLICK, type Shown, type TextPlace, type Topics } from './view/captions';
import { Clocks } from './view/clocks';
import { ContainerBox } from './view/container-box';
import { Cursor } from './view/cursor';
import { Curtain, type Passing } from './view/curtain';
import { el } from './view/dom';
import { DRAFT, type Drafts, filledIn, type WholeArt, type WholePresentation } from './view/draft';
import { type Cast, type DrawnPuppet, type Figures, type Glide, speakingTime } from './view/figures';
import { Fingers, turnPhone } from './view/fingers';
import { HeroesBar } from './view/heroes-bar';
import { boundsOf, HotspotLayer, type PointedAt } from './view/hotspots';
import { type CarriedItem, carriedItems, type Icon, InventoryBar } from './view/inventory-bar';
import { type Goal, type JournalPage, journal } from './view/journal';
import type { Music } from './view/music';
import { Notebook, type NoteCard, type SignCard } from './view/notebook';
import { Notices } from './view/notices';
import { Overhead } from './view/overhead';
import { namesOf, type PadPress, Pads } from './view/pad';
import { Panels } from './view/panel';
import { paper } from './view/paper';
import { createPictureGame, type Look, type Picture, type PictureScene } from './view/picture';
import type { Colours } from './view/plain';
import { type DrawPuzzle, PuzzleBoard } from './view/puzzle-board';
import { type SavedGame, savesPage, sureButton } from './view/saves-page';
import { afterSeen } from './view/seen';
import { ALL_KEYS, keyName, settingsForm } from './view/settings-form';
import { Shelf, saveAs } from './view/shelf';
import { SoundDesk, type SoundFile, type Voice } from './view/sound-desk';
import { fitStage } from './view/stage-size';
import { type Direction, nudge, ownArrows, stepOn, stepTo } from './view/steer';
import { type Language, type Sign, Tongue } from './view/tongue';
import { VerbBar } from './view/verb-bar';
import { type MenuChoice, VerbMenu } from './view/verb-menu';
import type { Words } from './view/words';
import { WriteLine } from './view/write-line';

export type { TextPlace } from './view/captions';
export type { Goal, JournalPage } from './view/journal';
export type { Music } from './view/music';
export type { Language } from './view/tongue';

/** What a cue can use to put on its show. */
export interface Stage<F extends Flags> {
  picture: PictureScene;
  /** Everybody who can move. */
  figures: Figures;
  /** Looks somewhere, comes nearer, shakes. After the show it goes back to the hero by itself. */
  camera: Camera;
  /** Starts a move of a figure and waits until it is over, unless the player has clicked to skip. */
  move: (figure: string, name: string) => Promise<void>;
  /** Somebody walks somewhere. A click takes them there at once. */
  walk: (figure: string, to: Spot, faces?: Faces) => Promise<void>;
  /** Somebody moves without minding the floor: climbs, jumps, falls or leaves. A click takes them there at once. */
  glide: (figure: string, to: Spot, how: Glide) => Promise<void>;
  sound: SoundDesk;
  settings: Readonly<Settings>;
  /** The state that is on the screen now. */
  state: Readonly<GameState<F>>;
  /**
   * Shows the current state with something changed only in the picture, for example a door that is
   * open for a moment. The next real change of state forgets it.
   */
  repaint: (changes: Record<string, string | number>, ms: number) => Promise<void>;
  /** Describes a sound in words, if the player wants that. */
  describe: (text: string) => void;
  /** A text as it is in the language of the player, for a cue that writes something itself. */
  say: (text: string) => string;
  /** Waits, unless the player has clicked to skip. */
  wait: (ms: number) => Promise<void>;
  readonly skipped: boolean;
  root: HTMLElement;
}

export type Cue<F extends Flags> = (stage: Stage<F>) => Promise<void> | void;

/**
 * For words that are drawn into a picture, such as a sign over a door. The `language` belongs into the `key` of such a
 * picture, so that it is drawn anew when the player takes another one, and the words into `inPictures`.
 */
export interface Spoken {
  language: string;
  say: (text: string) => string;
}

export interface Art<F extends Flags> {
  look: Look;
  /** Loads the pictures that this state needs. Asking again costs nothing when they are here. */
  load: (state: Readonly<GameState<F>>, progress: (part: number) => void) => Promise<void>;
  /** Loads what will be needed later, once the player has begun. */
  ahead?: () => Promise<void>;
  /** A place that has no picture yet gives nothing, and the engine draws it from what can be clicked in it. */
  paint: (
    state: Readonly<GameState<F>>,
    changes: Record<string, string | number> | undefined,
    spoken: Spoken,
  ) => Picture | undefined;
  /**
   * How the figures of the cast look here. Asked for every time that pictures have been loaded, so it has to give the
   * same object again if nothing has changed.
   */
  puppets?: () => Record<string, DrawnPuppet>;
  /** The address of a drawing of a carried thing that has no picture in `icons` yet. The engine draws one without this. */
  icon?: (id: string) => string | undefined;
}

/** How somebody who speaks is shown. */
export interface Speaker {
  /** Of the name in the box, and of the whole text over the head and at the bottom. */
  colour?: string;
  /** Beside the text in the box. It may change with the mood of the line. */
  portrait?: string | ((mood: string | undefined) => string);
}

/** How the game is saved, besides that it saves itself after everything the player does. */
export interface Saves<F extends Flags> {
  /** How many places there are for saving by hand. None without this. */
  slots?: number;
  /** What a saved game is called, for example by the place in which the hero is. */
  title?: (state: Readonly<GameState<F>>) => string;
}

/** What is behind the words on the opening screen. */
export interface Cover<F extends Flags> {
  /** The address of a picture. */
  picture?: string;
  /** Or a place of the game with whoever is in it, as alive as in the game. */
  view?: string;
  variant?: string;
  /** What is different there from the beginning of the game. */
  flags?: Partial<F>;
  /** Who is there and what they do, if it is not what `cast` gives for this place. */
  cast?: Cast[];
  /** Where the words stand, so that they leave free what is worth seeing. On the left if nothing is said. */
  words?: 'left' | 'right';
}

export interface Presentation<F extends Flags> {
  title: string;
  tagline?: string;
  /**
   * A picture for the opening screen, large behind the title and a few things to choose from. The settings are then one
   * click away. Without it the words stand in a box in the dark, and the settings are open.
   */
  cover?: Cover<F>;
  warnings?: string[];
  startLabel?: string;
  continueLabel?: string;
  /**
   * The first one is used unless the player has chosen another. Without any, the engine draws everything itself, so that
   * a game can be played before it has pictures.
   */
  arts?: Art<F>[];
  /** How those are built who have no drawings yet, by the names of the puppets. A person without this. */
  bodies?: Record<string, Body>;
  /**
   * The colours in which the engine draws them until then, by the same names. Whatever is left out it chooses itself. A
   * puzzle about somebody in a red coat needs this, or it can not be solved without pictures.
   */
  colours?: Record<string, Partial<Colours>>;
  /** Pictures of what can be carried. One that depends on the state shows what has happened to the thing. */
  icons?: Record<string, Icon<F>>;
  sounds?: Record<string, SoundFile>;
  /** Background sounds and their levels. */
  loops?: (state: Readonly<GameState<F>>) => Partial<Record<string, number>>;
  /** The music of this state. The same one goes on from place to place, and another one comes softly. */
  music?: (state: Readonly<GameState<F>>) => string | Music | undefined;
  /** The files in which a line is said aloud, in the order in which they are tried. Not every line needs one. */
  voices?: (line: Line, language: string) => string[] | undefined;
  /** How loud music and the background stay while somebody speaks, 0 to 1. */
  underVoices?: number;
  /** The sounds of a foot that comes down here, by their names. One of them is taken by lot. */
  steps?: (state: Readonly<GameState<F>>, at: Spot, figure: string) => string | string[] | undefined;
  /** The shows. One that is only a sound needs none: `turn.cue` takes the name of the sound as well. */
  cues?: Record<string, Cue<F>>;
  /** Called whenever a state is about to be shown. */
  follow?: (state: Readonly<GameState<F>>) => void;
  /** How many milliseconds a new place takes to come out of the dark. Normally only a moment. */
  arrival?: (from: Readonly<GameState<F>>, to: Readonly<GameState<F>>) => number | undefined;
  /** How one place gives way to another. Through a short darkness without this. `arrival` gives the time. */
  passing?: (from: Readonly<GameState<F>>, to: Readonly<GameState<F>>) => Passing | undefined;
  /** From where and how near a place is seen. What is left out follows the hero in a wide place. */
  camera?: (state: Readonly<GameState<F>>) => Shot | undefined;
  journal?: (state: Readonly<GameState<F>>) => JournalPage;
  /** What this game calls its journal. Used on the button and as the name of the panel. */
  journalTitle?: string;
  hintsTitle?: string;
  hintsIntro?: string;
  /**
   * What the player is trying to do, in the order it came up. The first one that is not done stands in the corner of
   * the picture, and the whole list is in the journal.
   */
  goals?: (state: Readonly<GameState<F>>) => Goal[];
  goalsTitle?: string;
  /**
   * How the notebook looks, in a game with `notes` or `signs`. `kinds` has the headings above the kinds of notes, in the
   * order in which they come. With `tells: false` the player is not told when something new stands in it: the button
   * only shows it.
   */
  notebook?: { title?: string; kinds?: Record<string, string>; tells?: boolean };
  /**
   * The figure that the player moves. It also says the lines that have no speaker. In a game with several `heroes` it is
   * the figure with the name of the one who the player is.
   */
  hero?: Text<F>;
  /** Where lines are written. In a box without this. */
  textAt?: TextPlace | ((line: Line, state: Readonly<GameState<F>>) => TextPlace);
  /**
   * From three answers on they stand in two columns, so that a long list does not reach up to the faces of those who talk.
   * Without this each stands below the one before.
   */
  answersBeside?: boolean;
  /** Colours and portraits of those who speak, by the names in the lines. That of the hero is ''. */
  speakers?: Record<string, Speaker>;
  /** With `false` no name stands beside the cursor, as in a game without words. Whoever can not see hears them still. */
  names?: boolean;
  /** How those `puzzles` look that only this game has. */
  puzzles?: Record<string, DrawPuzzle>;
  /** Pictures of the heroes, for the buttons with which the player becomes another one. */
  portraits?: Record<string, Icon<F>>;
  /**
   * Who is where. Somebody who has walked stays there until this gives them another place than before. `from` is the
   * view from which the player came into this one.
   */
  cast?: (state: Readonly<GameState<F>>, from?: string) => Cast[];
  /** Where the hero can walk now, and how large figures are. Without one they stay where they are. */
  floor?: (state: Readonly<GameState<F>>) => Floor | undefined;
  /** The settings that this game has use for. Without a list, those that follow from what is in it. */
  settings?: (keyof Settings)[];
  /**
   * How `verbs` of the game are offered.
   * - `button`, the usual one: the left button does the sensible thing, and the right one looks. If more can be done, it
   *   opens a small menu.
   * - `menu`: the left button opens the menu as well, with the sensible thing first. A double click takes it at once.
   * - `bar`: all of them are in sight. One is taken first, and then a thing. Every verb needs a reply for everything.
   */
  verbs?: 'button' | 'menu' | 'bar';
  /** There is also a line in which the player can write what to do. Its words are `type...` in `words`. */
  typing?: boolean;
  /** How many carried things are in sight at a time. The rest is behind arrows. */
  pocket?: number;
  /** The words of the engine that this game says in its own way. */
  words?: Partial<Words>;
  /** The languages of the game. The first one is that in which it is written. */
  languages?: Language[];
  /** Words that only pictures show. `tools/texts.mjs` puts them into the table of a language with everything else. */
  inPictures?: string[];
  saves?: Saves<F>;
  /**
   * For a version that others try out. What the player does is written down on their own computer, and they can send it as
   * a file from the settings, with something they want to say. `tools/record.mjs` tells from the files where people got
   * stuck. The opening screen says that this is so.
   */
  record?: boolean;
  /** What has happened until now. Shown to somebody who comes back after half a day or more. */
  recap?: (state: Readonly<GameState<F>>) => string | string[];
  /**
   * The last page. It comes when the story is `over` and the player has clicked the last line away, and again when they go
   * on with a game that has ended. Without it the game stays where its last line has left it.
   */
  ending?: (state: Readonly<GameState<F>>) => Ending;
  /**
   * Who has made it, and what in it is from others and under which licence. Under the ending, and behind a button on the
   * opening screen.
   */
  credits?: Credit[];
}

export interface Ending {
  /** "The End" if nothing is said. */
  title?: string;
  /** What became of everybody. A paragraph each. */
  text?: string | string[];
  /** The address of a picture, and what it shows, for those who do not see it. */
  picture?: string;
  shows?: string;
  /** The player may shut the page and stay in the last place for a while. */
  stays?: boolean;
}

export interface Credit {
  /** "Pictures", "Music". */
  heading?: string;
  /** A line each. An address in it can be clicked. */
  lines: string[];
}

/** Things in sight in the bar, unless the game says otherwise. */
const POCKET = 8;
type Point = { x: number; y: number };

/** A cue with this name opens the journal. */
export const OPEN_JOURNAL = 'journal';
/** How long a cue plays before a click can skip it. The player may still be clicking through the text before it. */
const CUE_BEGINS = 700;
/** Milliseconds in which a line that matters can not be clicked away, so that nobody loses it before seeing it. */
const SEEN = 900;
/** How long the camera takes back to the hero when something has been shown. */
const CAMERA = 420;
/** How long another place takes to come, when it does not come out of the dark. */
const PASSES = 480;
/** How many times the name also tells that the right button does something. */
const RIGHT = 4;
/** How far ahead of the hero a stick that is pushed to the edge points. */
const PUSH = 520;
/** How many times the cursor also says in words that a click moves the text on. */
const TOLD = 5;
/** Milliseconds from the end of a voice to the next line. */
const BREATH = 350;
/** How far a scene has to go on so that skipping all of it is offered, in things that take time. */
const SCENE = 3;
/** Milliseconds in which a second Escape skips the scene. */
const AGAIN = 4000;
/** Milliseconds that a game waits for its sounds before it begins without them. */
const SOUNDS = 15_000;
/** Somebody who comes back after this many milliseconds is told what has happened. */
const AWAY = 12 * 60 * 60 * 1000;
/** An action with this name is offered as a button that leaves a close-up. */
export const BACK = 'back';

export interface Running<F extends Flags> {
  readonly state: GameState<F>;
  readonly busy: boolean;
  /** The hero is on the way somewhere. */
  readonly walking: boolean;
  /** The hero is there at once. */
  hurry: () => void;
  act: (action: Action) => Promise<void>;
  /** Shows every text in strange letters and longer than it is, to find what does not fit or has no translation. */
  pretend: (on: boolean) => Promise<void>;
  picture: PictureScene;
  /** What has been on the screen without a picture of its own: `place hall`, `figure ann`, `thing key`. */
  readonly drafts: ReadonlySet<string>;
}

export async function play<F extends Flags>(
  def: GameDef<F>,
  show: Presentation<F>,
  parent: HTMLElement,
  store: SaveStore = ownStore(),
): Promise<Running<F>> {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const settings = loadSettings(def.id, store, { stillCamera: calm });
  const canvas = el('div', { class: 'canvas' });
  const picture = await createPictureGame(canvas);
  const drafts: Drafts = new Set();
  return new Player(def, filledIn(def, show, drafts), parent, canvas, picture, store, settings, drafts);
}

/** Where the browser keeps things. If it does not let the page keep anything, they are there until the page is closed. */
function ownStore(): SaveStore {
  try {
    return window.localStorage;
  } catch {
    const kept = new Map<string, string>();
    return {
      getItem: (key) => kept.get(key) ?? null,
      setItem: (key, value) => void kept.set(key, value),
      removeItem: (key) => void kept.delete(key),
    };
  }
}

interface Way {
  hotspot?: string;
  /** What is to be used there. */
  held?: string;
  verb?: string;
  /** Goes on there after something on the way. */
  again?: () => void;
}

class Player<F extends Flags> implements Running<F> {
  state: GameState<F>;
  private working = false;
  /** Where the hero is going: a hotspot, or a place on the floor. */
  private way?: Way;
  /** The view from which the player came into this one. */
  private from?: string;
  private puppets?: Record<string, DrawnPuppet>;
  private readonly shelf: Shelf<F>;
  private readonly record?: Recorder<F>;
  private readonly sound: SoundDesk;
  private readonly stage = el('div', { class: 'stage' });
  private readonly hud = el('div', { class: 'hud', hidden: true });
  private readonly shield = el('div', { class: 'shield', hidden: true });
  private readonly captions = new Captions((text) => this.tongue.write(text));
  private readonly cursor: Cursor;
  private readonly tongue: Tongue;
  private readonly notices = new Notices();
  private readonly panels: Panels;
  private readonly hotspots: HotspotLayer;
  private readonly inventory: InventoryBar;
  private readonly menu = new VerbMenu();
  private readonly box: ContainerBox;
  private readonly board?: PuzzleBoard<F>;
  private readonly line?: WriteLine;
  /** The player uses the keyboard now, and not the mouse. */
  private byKeyboard = false;
  private readonly verbBar?: VerbBar;
  private readonly heroes: HeroesBar;
  private readonly curtain: Curtain;
  private readonly overhead: Overhead;
  private readonly clocks: Clocks<F>;
  /** Those who stand still because of the player. */
  private readonly attended: { pointed?: string; sought?: string } = {};
  /** Parts of the ground on which the hero stands. */
  private readonly inside = new Set<string>();
  /** Where the hero was in the last frame. */
  private trod?: Spot;
  /** Where the heroes were when the player became somebody else. */
  private readonly left = new Map<string, Spot & { view: string; faces: Faces }>();
  /** Ends what the hero does with the hands before the thing happens. */
  private reached?: () => void;
  private rightTold = 0;
  private readonly backButton: HTMLButtonElement;
  private readonly lookButton: HTMLButtonElement;
  /** Only text: the whole list is behind the button of the journal. */
  private readonly goalLine = el('div', { class: 'goal', 'aria-live': 'polite', hidden: true });
  private art: WholeArt<F>;
  private soundLoading?: Promise<void>;
  /** Whoever is speaking aloud. */
  private voice?: Voice;
  /** All that is left of the scene is skipped. */
  private skipsAll = false;
  /** Until when a second Escape skips the scene. */
  private skipAsked = 0;
  private readonly skipButton: HTMLButtonElement;
  /** How long nobody has answered, in milliseconds. */
  private unanswered = 0;
  private readonly earnedHere = new Set<string>();
  private recited = 0;
  private askTimer = 0;
  /** The player has been told that nothing can be saved. */
  private toldNoSave = false;
  private readonly fingers: Fingers;
  /** What is written on the buttons of the gamepad, once one has been used. */
  private pad?: Record<string, string>;
  /** Writes the names of the buttons again, in the language that is spoken now. */
  private readonly relabel: (() => void)[] = [];
  /** Tells the panel for makers that something has changed. */
  private changed?: () => void;
  /** Makes the page that is open anew. */
  private redraw?: () => void;
  private shown: GameState<F>;
  /** What a click cuts short. More than one thing can be going on at the same time. */
  private readonly skips = new Set<() => void>();
  private skipped = false;
  /** When the player last moved something on, and the moment before which clicks do nothing. */
  private moved = 0;
  private deaf = 0;
  /** When the last show ended and answers could be given. */
  private ended = 0;
  /** The last click or key of the player during a show, also one that did nothing. A key has no place. */
  private pressed: { time: number; at?: Point } = { time: 0 };
  private told = 0;
  /** The moment before which the last line stays. */
  private stays = 0;
  private started = false;
  /** The notes that the player has been told of, and those in the notebook that nobody has looked at yet. */
  private toldOf = new Set<string>();
  private readonly fresh = new Set<string>();
  private notesButton?: HTMLButtonElement;
  /** How hard the next game is to be. */
  private level?: string;
  private readonly said: Line[] = [];

  constructor(
    private readonly def: GameDef<F>,
    private readonly show: WholePresentation<F>,
    parent: HTMLElement,
    canvas: HTMLElement,
    readonly picture: PictureScene,
    private readonly store: SaveStore,
    private settings: Settings,
    readonly drafts: Drafts,
  ) {
    this.shelf = new Shelf(def, store, show.saves?.slots ?? 0);
    if (show.record) this.record = new Recorder(def, store);
    this.tongue = new Tongue(show.words, show.languages);
    const { say, word } = this.tongue;
    this.sound = new SoundDesk(show.sounds ?? {}, settings, show.underVoices, (words) =>
      this.captions.describe(say(words)),
    );
    this.art = this.savedArt();
    this.state = newGame(def).state;
    this.shown = this.state;

    if (def.signs) this.tongue.sign = (id) => this.signOf(id);
    this.cursor = new Cursor(this.stage, (text) => this.tongue.write(text));
    this.panels = new Panels(
      () => [this.hotspots.root as unknown as HTMLElement, this.hud, this.captions.root],
      () => word('close'),
    );
    this.hotspots = new HotspotLayer({
      choose: (id, at) => this.choose(id, at),
      other: (id, at) => this.askWhat(id, at),
      miss: (x, y) => this.stroll(x, y),
      drive: (x, y) => this.drive(x, y),
      figure: (id) => this.picture.figures.placeOf(id),
      point: (spot) => this.pointAt(spot),
      say: (text) => this.tongue.plain(say(text)),
    });
    const point = (label?: string) => this.cursor.set(label ? 'act' : 'idle', label);
    this.inventory = new InventoryBar(
      {
        hold: (item) => {
          if (item) this.verbBar?.take(undefined);
          this.cursor.hold(item?.icon);
          // A finger does not hover, so it would never see the name.
          this.cursor.set('idle', item && this.cursor.finger ? say(item.name) : '');
        },
        look: (id) => this.act({ type: 'look', item: id }),
        other: (id, at) => this.handle(id, at),
        fits: (item, on) => canCombine(def, this.state, item, on),
        combine: (item, on) => this.act({ type: 'combine', item, on }),
        letGo: (on) => {
          const id = on?.closest('.hotspot')?.getAttribute('data-id');
          const { held } = this.inventory;
          if (id) this.approach(id);
          else if (held && on?.closest('.container-box')) {
            this.inventory.hold(undefined);
            this.act({ type: 'put', item: held.id });
          }
        },
        point: (label, name) => {
          const verb = this.verbOf(this.verbBar?.taken);
          const box = this.boxLabel();
          if (name !== undefined && box && !this.inventory.held)
            point(word('putIn', { item: name, on: box }));
          else point(name !== undefined && verb ? word('verbOn', { verb, on: name }) : label);
        },
        instead: (item) => {
          const verb = this.verbBar?.taken;
          if (this.state.box !== null)
            return () => {
              this.inventory.hold(undefined);
              this.act({ type: 'put', item });
            };
          if (!verb) return undefined;
          return () => {
            this.verbBar?.take(undefined);
            this.act(verb === 'look' ? { type: 'look', item } : { type: 'handle', verb, item });
          };
        },
      },
      this.tongue,
      show.pocket ?? POCKET,
    );
    this.box = new ContainerBox(
      {
        take: (item) => this.act({ type: 'take', item }),
        look: (item) => this.act({ type: 'look', item }),
        shut: () => this.act({ type: 'shut' }),
        drag: (item) => this.cursor.hold(item?.icon),
        point,
      },
      this.tongue,
    );
    if (def.puzzles)
      this.board = new PuzzleBoard(
        def.puzzles,
        show.puzzles ?? {},
        {
          arrange: (at) => this.act({ type: 'arrange', at }),
          ready: (at) => this.act({ type: 'try', at }),
          pass: () => this.act({ type: 'pass' }),
          leave: () => this.act({ type: 'leave' }),
          sound: (name) => name !== undefined && this.sound.play(name),
          icon: (name) => this.iconOf(name) ?? '',
          hold: (icon) => this.cursor.hold(icon),
          point,
          noHurry: () => this.settings.noHurry,
          byKeyboard: () => this.byKeyboard,
        },
        this.tongue,
        def.notes,
      );
    if (show.typing)
      this.line = new WriteLine(
        {
          write: (text) => this.write(text),
          around: () => [...new Set(hotspotsFor(def, this.state).map(({ label }) => this.now(label)))],
          nameOf: (item) => this.now(def.items[item]?.name ?? item),
        },
        this.tongue,
      );
    if (show.verbs === 'bar') {
      const mute = Object.entries(def.verbs ?? {}).filter(([, { other }]) => !other);
      // A bar offers every verb for everything, and the player always gets an answer.
      if (mute.length > 0)
        throw new Error(`Verbs in a bar need \`other\`: ${mute.map(([v]) => v).join(', ')}`);
      this.verbBar = new VerbBar({
        point,
        take: (verb) => {
          if (verb && this.inventory.held) this.inventory.hold(undefined);
        },
      });
    }
    this.heroes = new HeroesBar(
      { become: (hero) => this.become(hero), point },
      (name) => word('become', { name }),
      say,
    );
    this.curtain = new Curtain(picture, canvas);
    this.clocks = new Clocks(def);
    this.overhead = new Overhead((id) => {
      const at = picture.figures.placeOf(id);
      return at && this.toPixels({ x: at.x, y: at.y - at.tall * 1.04 });
    });
    picture.figures.mutter = (id, text) => {
      // Behind a page nobody can read it, and on the opening screen it would be in the way.
      if (this.panels.open) return;
      this.overhead.say(id, say(text), (speakingTime(text) + 1600) * this.settings.textTime);
    };
    picture.figures.trodden = (id) => this.stepOn(id);
    this.backButton = this.hudButton(
      () => word('back'),
      'back',
      () => this.act({ type: 'do', name: BACK }),
    );
    this.lookButton = this.hudButton(
      () => word('lookButton', { look: this.art.look.name, key: this.keyFor('look') }),
      'look',
      () => this.nextArt(),
    );
    if (this.hasNotebook)
      this.notesButton = this.hudButton(
        () => word('notesButton', { notes: this.notebookTitle, key: this.keyFor('notes') }),
        'notes',
        () => this.openNotebook(),
      );
    this.skipButton = el(
      'button',
      { type: 'button', class: 'skip', hidden: true, click: () => this.skipScene() },
      word('skipScene'),
    );
    this.hud.append(
      ...(this.verbBar ? [this.verbBar.root] : []),
      this.box.root,
      ...(this.line ? [this.line.root] : []),
      ...(this.board ? [this.board.root] : []),
      this.inventory.root,
      el(
        'div',
        { class: 'buttons' },
        this.backButton,
        this.hudButton(
          () => word('reveal', { key: this.keyFor('reveal') }),
          'reveal',
          () => this.reveal(),
        ),
        ...(this.notesButton ? [this.notesButton] : []),
        ...(this.hasJournal
          ? [
              this.hudButton(
                () => word('journalAndHints', { journal: this.journalTitle, key: this.keyFor('journal') }),
                'journal',
                () => this.openJournal(),
              ),
            ]
          : []),
        this.hudButton(
          () => word('settingsButton'),
          'settings',
          () => this.openSettings(),
        ),
      ),
      this.lookButton,
      ...(def.heroes ? [this.heroes.root] : []),
      ...(show.goals ? [this.goalLine] : []),
    );
    this.stage.append(
      canvas,
      this.curtain.root,
      this.overhead.root,
      this.hotspots.root as unknown as HTMLElement,
      this.hud,
      this.shield,
      this.captions.root,
      this.skipButton,
      this.menu.root,
      this.panels.root,
      this.notices.root,
    );
    const turn = turnPhone();
    this.relabel.push(() => {
      turn.textContent = word('turnPhone');
    });
    parent.replaceChildren(this.stage, turn, this.cursor.root);
    this.shield.addEventListener('click', ({ clientX, clientY }) => this.moveOn({ x: clientX, y: clientY }));
    // The right button belongs to the game. Where there is nothing else for it, it empties the hand.
    this.stage.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      this.emptyHand();
    });
    for (const type of ['keydown', 'pointerdown'])
      window.addEventListener(
        type,
        () => {
          this.byKeyboard = type === 'keydown';
          document.documentElement.classList.toggle('by-keys', this.byKeyboard);
        },
        { capture: true },
      );
    const walks = () => this.free && this.hero !== undefined && this.picture.figures.floor !== undefined;
    this.fingers = new Fingers(this.stage, {
      asksFirst: () => this.settings.touchNames && show.names !== false,
      tell: (id) => this.hotspots.tell(id),
      walks,
      first: () => {
        const both = this.settings.touchNames && show.names !== false;
        this.notices.tell(both ? `${word('fingerFirst')} ${word('fingerHelp')}` : word('fingerHelp'), {
          ms: 15_000,
        });
      },
    });
    new Pads({
      press: (name) => this.press(name),
      walks,
      walk: (way) => {
        if (!way) this.stopWalking();
        const at = this.hero === undefined ? undefined : picture.figures.placeOf(this.hero);
        if (way && at) this.drive(at.x + way.x * PUSH, at.y + way.y * PUSH);
      },
      look: (way) => {
        picture.camera.pointer = way && 0.5 + way.x / 2;
      },
      first: (id) => {
        this.pad = namesOf(id);
        this.notices.tell(word('padHelp', this.pad), { ms: 15_000 });
        this.board?.withoutLetters();
      },
    });
    window.addEventListener('keydown', (event) => this.key(event));
    window.addEventListener('resize', () => this.fit());
    window.addEventListener('pointermove', (event) => this.look(event));
    this.fit();
    this.applySettings();
    this.lookButton.hidden = show.arts.length < 2;
    this.changeLanguage();
    picture.camera.target = () => {
      const at = this.hero === undefined ? undefined : picture.figures.placeOf(this.hero);
      return at && { x: at.x, y: at.y - at.tall * 0.6 };
    };
    picture.onFrame = (ms) => this.live(ms);
    this.openTitle();
    // What helps whoever makes the game. `begin=` and the name of a situation in the address begin from there.
    // A finished game has none of this in it: the build leaves the whole block out.
    if (import.meta.env.DEV) {
      void import('./view/maker').then(({ Maker }) => {
        const { def, show, stage } = this;
        const maker = new Maker<F>({
          def,
          stage,
          sounds: Object.keys(show.sounds ?? {}),
          cues: Object.keys(show.cues ?? {}),
          state: () => this.state,
          put: (state) => this.jump(state),
          act: (action) => this.act(action),
          pretend: (on) => this.pretend(on),
          sound: (name) => this.sound.play(name),
          cue: (name) => this.perform(this.state, [{ type: 'cue', name }]),
          floor: () => this.picture.figures.floor,
          drafts: () => this.drafts,
          box: () => this.picture.camera.box,
        });
        this.changed = () => maker.draw();
        const name = new URLSearchParams(window.location.search).get('begin');
        if (name !== null) void this.jump(situation(def, name));
      });
    }
  }

  /** Into another state at once, whatever is going on. */
  private async jump(state: GameState<F>): Promise<void> {
    while (this.working) {
      this.skipScene();
      this.panels.close();
      await pause(30);
    }
    this.stopWalking();
    this.quiet();
    this.captions.clear();
    this.redraw = undefined;
    this.panels.close();
    await this.open(state);
  }

  // Playing

  /** Something is going on, and the player cannot do anything new before it is over. */
  get busy(): boolean {
    return this.working || this.walking;
  }

  get walking(): boolean {
    return this.way !== undefined;
  }

  hurry(): void {
    const { hero, way } = this;
    if (!way || hero === undefined) return;
    if (this.reached) {
      this.reached();
      return;
    }
    // Nobody jumps over a place where something happens.
    const { figures } = this.picture;
    const met = this.firstOn(figures.ahead(hero));
    if (!met) figures.hurry(hero);
    else {
      figures.place(hero, met.spot);
      this.tread(met.region, way);
    }
  }

  /** The figure of the player. */
  private get hero(): string | undefined {
    const { hero } = this.show;
    return (typeof hero === 'function' ? hero(this.shown) : hero) ?? this.shown.hero ?? undefined;
  }

  /** Nothing is being shown or chosen, and no page is open. The world lives its own life. */
  private get free(): boolean {
    const { state } = this;
    if (!this.started || this.working || this.panels.open) return false;
    return !state.talk && state.box === null && state.puzzle === null;
  }

  /** What goes on in every frame. */
  private live(ms: number): void {
    const { picture, hotspots, free } = this;
    const { figures, camera } = picture;
    figures.free = free;
    hotspots.look(camera.box);
    if (!figures.empty) hotspots.follow();
    this.overhead.step(this.panels.open ? 0 : ms);
    this.captions.step();
    this.waitForAnswer(ms);
    if (!this.working && !this.panels.open && !document.hidden) this.board?.step(ms);
    if (!free) return;
    this.feelGround();
    if (this.walking || this.working || this.menu.open || this.captions.reading) return;
    const clock = this.clocks.step(this.state, ms);
    if (clock !== undefined) this.act({ type: 'tick', clock });
  }

  /** Counts the time for an answer, if there is a hurry. */
  private waitForAnswer(ms: number): void {
    const silence = this.working || !this.started ? undefined : silenceOf(this.def, this.state);
    if (!silence || this.settings.noHurry || this.panels.open || document.hidden) return;
    // Everybody has the time to read what there is to choose from.
    const answers = this.answers.join(' ');
    const most = Math.max(silence.ms, readingTime(answers)) * this.settings.textTime;
    this.unanswered += ms;
    this.captions.timeLeft(1 - this.unanswered / most);
    if (this.unanswered >= most) this.act({ type: 'silence' });
  }

  /** What can be answered now, in the language of the player. */
  private get answers(): string[] {
    const { state } = this;
    return talkOptions(this.def, state).map(({ text }) =>
      this.tongue.say(typeof text === 'function' ? text(state) : text),
    );
  }

  /** Finds out where the hero has stepped. Only what the player has walked to counts. */
  private feelGround(): void {
    const { way, hero } = this;
    const regions = regionsFor(this.def, this.state);
    if (regions.length === 0 && this.inside.size === 0) return;
    const { figures } = this.picture;
    const now = hero === undefined ? undefined : figures.placeOf(hero);
    const before = this.trod;
    this.trod = now && { x: now.x, y: now.y };
    // On a slow computer the hero comes far between two frames, but not over anything narrow without stepping on it.
    const met = way && before && now ? this.firstOn(alongAll(before, [now])) : undefined;
    if (way && met && hero !== undefined) {
      figures.place(hero, met.spot);
      this.trod = met.spot;
      this.tread(met.region, way);
      return;
    }
    for (const region of regions) {
      const on = now !== undefined && within(region.area, now);
      if (on === this.inside.has(region.id)) continue;
      if (way) {
        this.tread(region, way, !on);
        return;
      }
      if (on) this.inside.add(region.id);
      else this.inside.delete(region.id);
    }
    for (const id of this.inside) if (!regions.some((region) => region.id === id)) this.inside.delete(id);
  }

  /** The first place on a way where something happens. */
  private firstOn(spots: Spot[]): { spot: Spot; region: RegionDef<F> } | undefined {
    const regions = regionsFor(this.def, this.state).filter(({ id, on }) => on && !this.inside.has(id));
    if (regions.length === 0) return undefined;
    for (const spot of spots) {
      const region = regions.find(({ area }) => within(area, spot));
      if (region) return { spot, region };
    }
    return undefined;
  }

  /** Steps on a part of the ground or off it. */
  private async tread(region: RegionDef<F>, way: Way, off = false): Promise<void> {
    if (off) this.inside.delete(region.id);
    else this.inside.add(region.id);
    if (off ? !region.off : !region.on) return;
    const { view } = this.state;
    await this.act({ type: 'step', region: region.id, ...(off ? { off } : {}) });
    // Whoever comes away from the ground here is there no more.
    if (region.passes && this.state.view === view && this.free) way.again?.();
  }

  private async become(hero: string): Promise<void> {
    if (this.working || !this.started) return;
    const { hero: figure } = this;
    const at = figure === undefined ? undefined : this.picture.figures.placeOf(figure);
    if (figure !== undefined && at)
      this.left.set(figure, { x: at.x, y: at.y, faces: at.faces, view: this.state.view });
    await this.act({ type: 'become', hero });
  }

  async act(action: Action): Promise<void> {
    if (this.working || !this.started) return;
    this.stopWalking();
    this.quiet();
    const result = perform(this.def, this.state, action);
    this.record?.did(action);
    if (this.state.puzzle !== null && (await this.playPuzzle(this.state.puzzle, action, result))) return;
    if (action.type === 'choose' || action.type === 'silence') this.captions.choose([], () => {});
    await this.perform(result.state, result.effects);
  }

  /** What is seen of a puzzle before anything else. True if that was all. */
  private async playPuzzle(id: string, action: Action, { state, effects }: Result<F>): Promise<boolean> {
    const { board } = this;
    if (action.type !== 'arrange' && action.type !== 'try') return false;
    if (state.puzzles[id]?.done) {
      this.setBusy(true);
      await board?.celebrate(state.puzzles[id].at, (ms) => pause(ms));
      return false;
    }
    const triedBefore = this.state.puzzles[id]?.tried ?? 0;
    if (
      action.type === 'try'
        ? this.wasWrong(id, action.at, state)
        : (state.puzzles[id]?.tried ?? 0) > triedBefore
    )
      board?.refuse();
    // Most moves change nothing else, and the next one can come at once.
    const { view, variant } = this.shown;
    const flags = Object.entries(state.flags).every(([name, value]) => this.shown.flags[name] === value);
    const same = flags && state.view === view && state.variant === variant && state.puzzle === id;
    if (!same || effects.some(({ type }) => type !== 'show')) return false;
    this.state = state;
    this.shown = state;
    this.keep(state);
    this.renderHud(state);
    this.reward(state);
    return true;
  }

  /** What has been found in a register is not a mistake, and neither is what leads somewhere else. */
  private wasWrong(id: string, at: Plain | undefined, state: GameState<F>): boolean {
    const puzzle = this.def.puzzles?.[id];
    if (!puzzle || !('finds' in puzzle || puzzle.others)) return true;
    return otherOf(puzzle, at ?? state.puzzles[id]?.at ?? null) === undefined;
  }

  private async perform(state: GameState<F>, effects: Effect<F>[]): Promise<void> {
    const ends = this.hasEnded(state) && !this.hasEnded(this.state);
    this.state = state;
    // Saved before the show, so that closing the page in the middle loses nothing.
    this.keep(state);
    this.unanswered = 0;
    this.setBusy(true);
    this.prepareVoices(effects);
    // What takes time and what can be skipped, from here to the end.
    const long = effects.filter(({ type }) => type === 'say' || type === 'cue').length;
    try {
      for (const [i, effect] of effects.entries()) {
        // The last line stays on the screen without waiting for a click.
        const last = effects.slice(i + 1).every((later) => later.type === 'show');
        this.skipButton.hidden = this.skipsAll || last || long < SCENE;
        try {
          if (effect.type === 'show') await this.showState(effect.state);
          else if (effect.type === 'say') await this.sayLine(effect.line, last && !state.talk && !ends);
          else if (effect.type === 'read') await this.readPaper(effect.paper);
          else await this.playCue(effect.name);
        } catch (error) {
          // The rest of the story is worth more than this part of it.
          console.error('A part of a scene broke off', effect, error);
        }
      }
      const { camera } = this.picture;
      if (camera.held) await camera.release(this.skipsAll ? 0 : CAMERA);
      if (this.skipsAll) await this.unveil();
      // The second half of a double click must not reach the picture and wipe out the last line.
      await pause(Math.max(this.moved + SAME_CLICK, this.stays) - performance.now());
    } finally {
      this.skipsAll = false;
      this.stage.classList.remove('skipping');
      this.skipButton.hidden = true;
      this.askedToSkip(false);
      this.shown = state;
      this.ended = performance.now();
      this.setBusy(false);
      this.refresh();
      this.reward(state);
    }
    if (ends) this.tellEnd(state);
  }

  /** The story is over, and the game has a last page for it. */
  private hasEnded(state: GameState<F>): boolean {
    return this.show.ending !== undefined && this.def.over?.(state) === true;
  }

  private tellEnd(state: GameState<F>): void {
    const { show } = this;
    const { say, word, write } = this.tongue;
    this.openPanel(
      word('theEnd'),
      'ending-panel',
      () => {
        const { title, text = [], picture, shows = '', stays } = show.ending?.(state) ?? {};
        const main = el(
          'button',
          {
            type: 'button',
            class: 'main',
            click: () => {
              this.panels.close();
              this.backToTitle();
            },
          },
          word('toTitle'),
        );
        requestAnimationFrame(() => main.focus({ preventScroll: true }));
        return el(
          'div',
          { class: 'sheet' },
          el('h2', {}, title === undefined ? word('theEnd') : say(title)),
          picture !== undefined && el('img', { src: picture, alt: say(shows) }),
          ...[text].flat().map((one) => el('p', {}, ...write(say(one)))),
          el(
            'div',
            { class: 'start' },
            main,
            stays &&
              el('button', { type: 'button', class: 'stay', click: () => this.panels.close() }, word('stay')),
          ),
          this.creditList(),
        );
      },
      show.ending?.(state).stays === true,
    );
  }

  /** Who has made it. */
  private creditList(): HTMLElement | false {
    const { credits = [] } = this.show;
    if (credits.length === 0) return false;
    const { say } = this.tongue;
    return el(
      'section',
      { class: 'credits' },
      ...credits.flatMap(({ heading, lines }) => [
        heading !== undefined && el('h3', {}, say(heading)),
        ...lines.map((line) => el('p', {}, ...linked(say(line)))),
      ]),
    );
  }

  /** Saves the game by itself, and tells once if that is not possible. */
  private keep(state: GameState<F>): void {
    if (this.shelf.auto.write(state) || this.toldNoSave) return;
    this.toldNoSave = true;
    this.notices.tell(this.tongue.word('cannotSave'), { kind: 'trouble', ms: 15_000 });
  }

  /** The rest of the scene happens without being seen, up to where the player can do something again. */
  private skipScene(): void {
    if (!this.working || this.skipsAll) return;
    this.skipsAll = true;
    this.skipButton.hidden = true;
    // Many pictures one after another would only flicker.
    this.stage.classList.add('skipping');
    this.deaf = 0;
    this.skipped = true;
    this.voice?.stop();
    this.panels.close();
    if (!this.captions.advance()) this.cutShort();
  }

  /** Lets the last picture of a skipped scene come out of the dark. */
  private async unveil(): Promise<void> {
    this.stage.classList.remove('skipping');
    this.picture.figures.settleDown();
    await pause(200);
  }

  /** Escape during a scene. The first one only tells what the second one does. */
  private askToSkip(): void {
    if (this.skipButton.hidden) {
      this.moveOn();
      return;
    }
    const now = performance.now();
    if (now < this.skipAsked) {
      this.skipScene();
      return;
    }
    this.skipAsked = now + AGAIN;
    this.askedToSkip(true);
  }

  /** The button says for a while that Escape does it. It is never so in the next scene. */
  private askedToSkip(on: boolean): void {
    window.clearTimeout(this.askTimer);
    if (on) this.askTimer = window.setTimeout(() => this.askedToSkip(false), AGAIN);
    else this.skipAsked = 0;
    this.skipButton.textContent = this.tongue.word(on ? 'skipAgain' : 'skipScene');
    this.skipButton.classList.toggle('asks', on);
  }

  /** The address of one of the `icons`, as it is now. */
  private iconOf(name: string, state: Readonly<GameState<F>> = this.state): string | undefined {
    const icon = this.show.icons?.[name];
    return typeof icon === 'function' ? icon(state) : icon;
  }

  /** Something to read lies on top of everything until the player puts it away. */
  private async readPaper(id: string): Promise<void> {
    const def = this.def.papers?.[id];
    if (!def || this.skipsAll) return;
    const { say } = this.tongue;
    const { shown } = this;
    const title = typeof def.title === 'function' ? def.title(shown) : def.title;
    this.captions.clear();
    await new Promise<void>((done) => {
      const draw = () =>
        paper(
          {
            title: title && say(title),
            kind: def.kind,
            pages: pagesOf(def, shown).map((page) => ({
              text: page.text && say(page.text),
              picture: page.picture && this.iconOf(page.picture, shown),
              shows: page.shows && say(page.shows),
            })),
          },
          this.tongue,
          () => this.panels.close(),
        );
      this.panels.show({
        label: say(title ?? this.tongue.word('journal')),
        className: 'paper-panel',
        body: draw(),
        onClose: () => {
          this.moved = performance.now();
          this.setBusy(true);
          done();
        },
      });
    });
  }

  /** Whatever has been earned is told once, and is kept also when the player begins anew. */
  private reward(state: GameState<F>): void {
    this.tellNews(state);
    const { rewards } = this.def;
    if (!rewards) return;
    const had = this.earned;
    const all = [...new Set([...had, ...rewardsIn(this.def, state)])];
    if (all.length === had.length) return;
    for (const id of all) this.earnedHere.add(id);
    try {
      this.store.setItem(`${this.def.id}.rewards`, JSON.stringify(all));
    } catch {}
    for (const id of all.slice(had.length)) {
      const title = rewards[id]?.title;
      this.notices.tell(
        this.tongue.word('newReward', { title: (typeof title === 'function' ? title(state) : title) ?? id }),
        { kind: 'reward', picture: this.iconOf(id, state) ?? '' },
      );
    }
  }

  /** The names of the rewards that the player has, the first one first. */
  private get earned(): string[] {
    let kept: unknown;
    try {
      kept = JSON.parse(this.store.getItem(`${this.def.id}.rewards`) ?? '[]');
    } catch {}
    const all: string[] = [...(Array.isArray(kept) ? kept : []), ...this.earnedHere];
    return [...new Set(all)].filter((id) => this.def.rewards?.[id]);
  }

  private async showState(state: GameState<F>): Promise<void> {
    const before = this.shown;
    this.shown = state;
    this.renderHud(state);
    this.hear(state);
    const next = this.paint(state);
    if (before.view === state.view && before.variant === state.variant) {
      this.show.follow?.(state);
      const ms = this.skipsAll ? 0 : 220;
      await Promise.all([this.picture.show(next, ms), this.arrange(state, ms, false)]);
      return;
    }
    // Somebody else has been there all the time, and has not come from anywhere.
    if (before.hero !== state.hero) this.from = undefined;
    else if (before.view !== state.view) this.from = before.view;
    this.inside.clear();
    this.trod = undefined;
    this.overhead.clear();
    const passing = this.skipsAll ? 'cut' : (this.show.passing?.(before, state) ?? 'dark');
    const ms = this.show.arrival?.(before, state) ?? (passing === 'dark' ? 220 : PASSES);
    // What lets the old place be seen while the new one comes has to have the new one first.
    if (passing !== 'dark') await this.fetch(state);
    const hurry = () => this.curtain.hurry();
    this.skips.add(hurry);
    await this.curtain.pass(passing, ms, async () => {
      if (passing === 'dark') await this.fetch(state);
      this.show.follow?.(state);
      await this.picture.show(next, 0);
      await this.arrange(state, 0, before.view !== state.view);
    });
    this.skips.delete(hurry);
  }

  /** The background sounds and the music of a state. */
  private hear(state: GameState<F>): void {
    this.sound.setLoops(this.show.loops?.(state) ?? {});
    if (!this.show.music) return;
    const music = this.show.music(state);
    this.sound.setMusic(typeof music === 'string' ? { name: music } : music);
  }

  /** A foot of somebody comes down on the ground. */
  private stepOn(id: string): void {
    const at = this.picture.figures.placeOf(id);
    if (!at || !this.show.steps) return;
    const sounds = this.show.steps(this.shown, at, id);
    const all = typeof sounds === 'string' ? [sounds] : (sounds ?? []);
    const name = all[Math.floor(Math.random() * all.length)];
    if (name === undefined) return;
    const { x, w } = this.picture.camera.box;
    const side = ((at.x - x) / w) * 2 - 1;
    // Whoever is far away or out of the picture is heard less. No two steps sound the same.
    const near = Math.min(at.scale, 1.2) * Math.max(1 - Math.max(Math.abs(side) - 1, 0) * 2, 0);
    this.sound.play(name, {
      gain: near * (id === this.hero ? 1 : 0.6) * (0.85 + Math.random() * 0.3),
      pan: Math.min(Math.max(side * 0.7, -1), 1),
      rate: 0.94 + Math.random() * 0.12,
    });
  }

  /** Gives the figures the drawings that have been loaded by now. */
  private dress(art: WholeArt<F>): void {
    const puppets = art.puppets?.();
    if (!puppets || puppets === this.puppets) return;
    this.puppets = puppets;
    this.picture.figures.setPuppets(puppets);
  }

  /** Waits in the dark until the pictures of a new place are here. Normally they were loaded long ago. */
  private async fetch(state: GameState<F>): Promise<void> {
    const { word } = this.tongue;
    let part = 0;
    let waiting = false;
    const tell = () => {
      if (waiting)
        this.cursor.wait(part > 0 ? word('loadingPart', { part: Math.round(part * 100) }) : word('loading'));
    };
    const slow = window.setTimeout(() => {
      waiting = true;
      tell();
    }, 400);
    for (let tries = 1; ; tries++) {
      try {
        await this.art.load(state, (now) => {
          part = now;
          tell();
        });
        break;
      } catch (error) {
        console.warn('The pictures could not be loaded', error);
        waiting = false;
        this.cursor.wait(word('slowLoading'));
        await pause(Math.min(tries * 2000, 10_000));
      }
    }
    window.clearTimeout(slow);
    this.cursor.wait(undefined);
    this.dress(this.art);
  }

  /** Puts everybody in the places that a state gives them. */
  private async arrange(state: GameState<F>, ms: number, cut: boolean, others?: Cast[]): Promise<void> {
    const { figures, camera } = this.picture;
    camera.wish = this.show.camera?.(state);
    const cast = others ?? this.show.cast?.(state, this.from);
    if (cast) {
      this.dress(this.art);
      figures.floor = this.show.floor?.(state);
      const all = figures.cast(cast, ms, cut);
      const { hero } = this;
      const left = hero === undefined ? undefined : this.left.get(hero);
      if (hero !== undefined && left) {
        this.left.delete(hero);
        if (cut && left.view === state.view) figures.place(hero, left, left.faces);
      }
      if (!cut) await all;
    }
    if (cut) camera.cut();
    this.hotspots.look(camera.box);
    this.hotspots.follow();
  }

  /** Moves the mouth of whoever says a line, and gives everybody the faces that go with it. */
  private express(line: Line): string | undefined {
    const { figures } = this.picture;
    if (!this.show.cast || line.apart) return undefined;
    const speaker = line.speaker === undefined ? this.hero : figures.speaker(line.speaker);
    for (const [id, mood] of Object.entries(line.others ?? {})) figures.mood(id, mood);
    if (speaker === undefined) return undefined;
    if (line.mood !== undefined) figures.mood(speaker, line.mood);
    if (line.move !== undefined) figures.play(speaker, line.move);
    figures.speak(speaker, this.voice?.ms ?? speakingTime(line.text), this.voice?.level);
    return speaker;
  }

  /** Makes room for the next thing: no text, and ordinary faces. */
  private quiet(): void {
    this.voice?.stop();
    this.voice = undefined;
    this.captions.clear();
    this.picture.figures.calmDown();
  }

  /** The voices of a scene are asked for when it begins, so that they are here in time. */
  private prepareVoices(effects: Effect<F>[]): void {
    if (!this.show.voices) return;
    for (const effect of effects) {
      const files = effect.type === 'say' ? this.show.voices(effect.line, this.tongue.id) : undefined;
      if (files) this.sound.prepare(files);
    }
  }

  /** A line in the language of the player, and where and how it is written. */
  private shownAs(line: Line, speaker: string | undefined): Shown {
    const { show, shown, settings, voice } = this;
    const { say } = this.tongue;
    const { textAt = 'box', icons = {} } = show;
    const picture = line.picture === undefined ? undefined : icons[line.picture];
    const about = show.speakers?.[line.speaker ?? ''];
    const { figures } = this.picture;
    // Somebody who hears a voice needs no longer than it takes, unless they want to read in peace.
    const read = readingTime(say(line.text)) * settings.textTime;
    const ms = voice ? Math.max(voice.ms + BREATH, settings.textTime > 1 ? read : 0) : read;
    const silent = voice !== undefined && !settings.subtitles;
    return {
      line: { ...line, text: say(line.text), speaker: line.speaker && say(line.speaker) },
      place: typeof textAt === 'function' ? textAt(line, shown) : textAt,
      colour: line.apart ? undefined : about?.colour,
      portrait: typeof about?.portrait === 'function' ? about.portrait(line.mood) : about?.portrait,
      picture: typeof picture === 'function' ? picture(shown) : picture,
      head: () => {
        const at = speaker === undefined ? undefined : figures.placeOf(speaker);
        return at && this.toPixels({ x: at.x, y: at.y - at.tall * 1.05 });
      },
      // With nothing to read there is nothing to wait for either.
      ms: settings.autoText || silent ? ms : undefined,
      silent,
    };
  }

  private async sayLine(line: Line, last: boolean): Promise<void> {
    this.said.push(line);
    if (this.said.length > 60) this.said.shift();
    this.voice?.stop();
    this.voice = undefined;
    const files = this.skipsAll ? undefined : this.show.voices?.(line, this.tongue.id);
    if (files) this.voice = await this.sound.speak(files);
    // The player may have skipped everything while the voice was on its way.
    if (this.skipsAll) {
      this.voice?.stop();
      this.voice = undefined;
    }
    const speaker = this.express(line);
    const shown = this.shownAs(line, speaker);
    if (line.sound !== undefined && !this.skipsAll) this.sound.play(line.sound);
    if (last) {
      this.captions.leave(shown);
      if (line.apart) this.stays = performance.now() + SEEN;
      return;
    }
    if (this.skipsAll) return;
    // On a slow computer the line is seen a good while later than it was written: in the frame before the second one.
    this.deaf = Number.POSITIVE_INFINITY;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        this.deaf = performance.now() + SAME_CLICK;
      }),
    );
    this.cursor.wait(this.told++ < TOLD ? this.tongue.word('goOn') : '');
    await this.captions.say(shown);
    this.cursor.wait(undefined);
    this.voice?.stop();
    this.voice = undefined;
    if (speaker !== undefined) this.picture.figures.speak(speaker, 0);
  }

  private async playCue(name: string): Promise<void> {
    if (name === OPEN_JOURNAL) {
      if (!this.skipsAll) this.openJournal();
      return;
    }
    const cue = this.show.cues?.[name];
    if (!cue && this.show.sounds?.[name]) {
      if (!this.skipsAll) this.sound.play(name);
      return;
    }
    if (!cue) {
      console.warn(`No such cue: ${name}`);
      return;
    }
    this.skipped = this.skipsAll;
    this.deaf = performance.now() + CUE_BEGINS;
    this.captions.clear();
    const player = this;
    const { figures } = this.picture;
    const arrive = async (figure: string, there: Promise<boolean>) => {
      const hurry = () => figures.hurry(figure);
      if (this.skipped) hurry();
      else this.skips.add(hurry);
      await there;
      this.skips.delete(hurry);
    };
    // All that was still to come would be heard at once. Of what a click has cut short the first sound is enough.
    let after = 0;
    this.sound.passedOver = () => this.skipsAll || (this.skipped && after++ > 0);
    this.picture.hurry(this.skipped);
    const shown = async () =>
      cue({
        picture: this.picture,
        figures,
        camera: this.picture.camera,
        move: (figure, move) => this.wait(figures.play(figure, move)),
        walk: (figure, to, faces) => arrive(figure, figures.walk(figure, to, faces)),
        glide: (figure, to, how) => arrive(figure, figures.glide(figure, to, how)),
        sound: this.sound,
        settings: this.settings,
        state: this.shown,
        root: this.stage,
        repaint: (changes, ms) => this.picture.show(this.paint(this.shown, changes), ms),
        describe: (text) => this.captions.describe(this.tongue.say(text)),
        say: this.tongue.say,
        wait: (ms) => this.wait(ms),
        get skipped() {
          return player.skipped;
        },
      });
    try {
      await shown();
    } finally {
      this.sound.passedOver = undefined;
      this.picture.hurry(false);
    }
  }

  private wait(ms: number): Promise<void> {
    if (this.skipped || ms <= 0) return Promise.resolve();
    return new Promise((done) => {
      const finish = () => {
        window.clearTimeout(timer);
        this.skips.delete(finish);
        done();
      };
      const timer = window.setTimeout(finish, ms);
      this.skips.add(finish);
    });
  }

  /** A click or a key while something is being shown. */
  private moveOn(at?: Point): void {
    const time = performance.now();
    this.pressed = { time, at };
    if (time < this.deaf) return;
    this.moved = time;
    this.deaf = time + SAME_CLICK;
    if (this.captions.advance()) return;
    this.skipped = true;
    this.cutShort();
  }

  /** All that is going on now ends at once. */
  private cutShort(): void {
    // Pictures and the camera only in a cue: whoever hurries from place to place still sees one come after the other.
    if (this.sound.passedOver) this.picture.hurry(true);
    for (const end of [...this.skips]) end();
  }

  /** Puts back what is in the hand, or the verb that has been taken. */
  private emptyHand(): void {
    this.board?.letGo();
    this.verbBar?.take(undefined);
    if (this.inventory.held) this.inventory.hold(undefined);
  }

  /** What a verb is called now. */
  private verbOf(verb: string | undefined): string | undefined {
    if (verb === undefined) return undefined;
    const label = this.def.verbs?.[verb]?.label;
    if (label === undefined) return this.tongue.word('look');
    return this.tongue.say(typeof label === 'function' ? label(this.state) : label);
  }

  /** What the open container is called. */
  private boxLabel(): string | undefined {
    const label = this.shown.box === null ? undefined : this.def.containers?.[this.shown.box]?.label;
    return typeof label === 'function' ? label(this.shown) : label;
  }

  private hotspot(id: string): HotspotDef<F> | undefined {
    return hotspotsFor(this.def, this.state).find((h) => h.id === id);
  }

  /** Somebody who goes about stands still while the hero comes to them, or the player is about to click them. */
  private attend(why: 'pointed' | 'sought', on?: string): void {
    const before = this.attended[why];
    this.attended[why] = on;
    const { figures } = this.picture;
    for (const id of new Set([before, on]))
      if (id !== undefined && id !== this.hero) figures.wait(id, Object.values(this.attended).includes(id));
  }

  /** The words beside the cursor: what a click would do. */
  private pointAt(spot: PointedAt | undefined): void {
    this.attend('pointed', spot && this.hotspot(spot.id)?.on);
    this.picture.camera.glance(spot?.keyboard ? spot : undefined);
    if (!spot) {
      this.cursor.set('idle');
      return;
    }
    const { held } = this.inventory;
    const verb = this.verbOf(this.verbBar?.taken);
    const hotspot = this.hotspot(spot.id);
    const { say, word } = this.tongue;
    const use = hotspot?.person ? 'giveTo' : 'useOn';
    // Players forget the right button, so the name tells about it the first times.
    const other = !held && !verb && !spot.keyboard && hotspot && this.rightDoes(hotspot);
    const on = other
      ? word(this.cursor.finger ? 'alsoHold' : 'alsoRight', { on: spot.label, verb: other })
      : say(spot.label);
    const label = held
      ? word(use, { item: held.name, on: spot.label })
      : verb
        ? word('verbOn', { verb, on: spot.label })
        : on;
    const wordless = this.show.names === false && !spot.keyboard;
    this.cursor.set(
      held || verb ? 'act' : spot.kind,
      wordless ? '' : label,
      spot.keyboard ? this.toPixels(spot) : undefined,
      spot.way,
    );
  }

  /** What the right button does here, if the player has not been told often enough. */
  private rightDoes(hotspot: HotspotDef<F>): string | undefined {
    if ((this.show.verbs ?? 'button') !== 'button' || this.rightTold >= RIGHT) return undefined;
    const [first] = verbsFor(this.def, this.state, hotspot);
    if (!first) return undefined;
    this.rightTold++;
    return this.verbOf(first.verb);
  }

  /**
   * Somebody who hurries the text on with many clicks has not meant the one that comes just after the end of it. A
   * click in another place is meant.
   */
  private hurried(at: Point): boolean {
    const { time, at: before } = this.pressed;
    if (performance.now() > this.ended + SAME_CLICK || time < this.ended - 2 * SAME_CLICK) return false;
    if (!before || this.byKeyboard) return !before && this.byKeyboard;
    return Math.hypot(at.x - before.x, at.y - before.y) < 40;
  }

  /** The left button. Does what is in the hand, what has been taken from the bar, or the sensible thing. */
  private choose(id: string, at: Point): void {
    if (this.working || !this.started || this.hurried(at)) return;
    const hotspot = this.hotspot(id);
    const verb = this.verbBar?.taken;
    this.verbBar?.take(undefined);
    const ask = this.show.verbs === 'menu' && !this.inventory.held && this.way?.hotspot !== id;
    if (!hotspot || !ask || hotspot.kind === 'go') this.approach(id, verb);
    else this.ask(hotspot, at, true);
  }

  /** The right button on a place. */
  private askWhat(id: string, at: Point): void {
    if (this.working || !this.started) return;
    this.rightTold = RIGHT;
    const hotspot = this.hotspot(id);
    if (this.inventory.held || this.verbBar?.taken) this.emptyHand();
    else if (hotspot) this.ask(hotspot, at, false);
  }

  /** Offers what can be done to a place. If there is only one thing, it is done at once. */
  private ask(hotspot: HotspotDef<F>, at: Point, sensible: boolean): void {
    const { does } = hotspot;
    const { say, word } = this.tongue;
    const own = typeof does === 'function' ? does(this.state) : does;
    const sensibly = own === undefined ? word('sensible') : say(own);
    this.offer(hotspot.label, at, [
      ...(sensible ? [{ label: sensibly, pick: () => this.approach(hotspot.id) }] : []),
      ...verbsFor(this.def, this.state, hotspot).map(({ verb }) => ({
        label: this.verbOf(verb) ?? verb,
        verb,
        pick: () => this.approach(hotspot.id, verb),
      })),
    ]);
  }

  /** The right button on a carried thing. A look is always possible. */
  /** A text of the game that may depend on the state, in the language of the player. */
  private now(text: Text<F>): string {
    return this.tongue.say(typeof text === 'function' ? text(this.state) : text);
  }

  /** Does what the player has written, if it is clear what that is. */
  private write(text: string): Understood {
    const { word, say, forms } = this.tongue;
    const { state } = this;
    const lexicon = {
      look: word('typeLook'),
      take: word('typeTake'),
      go: word('typeGo'),
      use: word('typeUse'),
      act: word('typeAct'),
      skip: word('typeSkip'),
    };
    if (state.talk || state.box !== null || state.puzzle !== null || this.working) return { unknown: text };
    const meant = understand(this.def, state, text, lexicon, say, forms);
    const hold = (item: string) =>
      this.inventory.hold(carriedItems(this.def, state, this.show.icons ?? {}).find(({ id }) => id === item));
    if ('hold' in meant) hold(meant.hold);
    if (!('action' in meant)) return meant;
    const { action } = meant;
    this.inventory.hold(undefined);
    if (action.type === 'use') hold(action.item);
    // The hero walks there first, as after a click.
    if (action.type === 'click' || action.type === 'use') this.approach(action.hotspot);
    else if (action.type === 'verb') this.approach(action.hotspot, action.verb);
    else this.act(action);
    return meant;
  }

  private handle(item: string, at: Point): void {
    if (this.working || !this.started) return;
    const def = this.def.items[item];
    if (!def) return;
    const others = verbsFor(this.def, this.state, def).filter(({ verb }) => verb !== 'look');
    this.offer(def.name, at, [
      {
        label: this.verbOf('look') ?? this.tongue.word('look'),
        verb: 'look',
        pick: () => this.act({ type: 'look', item }),
      },
      ...others.map(({ verb, label }) => ({
        label: this.tongue.say(label),
        verb,
        pick: () => this.act({ type: 'handle', verb, item }),
      })),
    ]);
  }

  private offer(name: Text<F>, at: Point, choices: MenuChoice[]): void {
    if (choices.length < 2) {
      choices[0]?.pick();
      return;
    }
    this.stopWalking();
    this.quiet();
    this.cursor.set('idle');
    const { left, top } = this.stage.getBoundingClientRect();
    const label = typeof name === 'function' ? name(this.state) : name;
    this.menu.show(this.tongue.say(label), choices, { x: at.x - left, y: at.y - top });
  }

  /** The hero goes to a hotspot and does something there. A second click takes them there at once. */
  private async approach(id: string, verb?: string, kept?: CarriedItem): Promise<void> {
    if (this.working || !this.started) return;
    const hotspot = this.hotspot(id);
    if (!hotspot) return;
    const held = kept ?? this.inventory.held;
    // What has been taken in the hand on the way is meant to be used.
    const isSame = this.way?.hotspot === id && this.way.verb === verb && (!held || this.way.held === held.id);
    if (isSame && verb !== 'look') {
      this.hurry();
      return;
    }
    this.inventory.hold(undefined);
    if (verb === 'look') {
      // One sees from afar.
      this.stopWalking();
      this.faceTo(hotspot);
      await this.act({ type: 'verb', verb, hotspot: id });
      return;
    }
    const { on } = hotspot;
    // Somebody who does things by themselves waits for the hero.
    this.attend('sought', on);
    const way: Way = { hotspot: id, verb, held: held?.id, again: () => this.approach(id, verb, held) };
    const arrived = (await this.walkTo(hotspot, way)) && (await this.reach(hotspot, way));
    if (this.attended.sought === on) this.attend('sought');
    // Something may have happened on the way.
    if (!arrived || this.working || !this.hotspot(id)) return;
    if (held && !this.state.items.includes(held.id)) return;
    if (held) await this.act({ type: 'use', item: held.id, hotspot: id });
    else await this.act(verb ? { type: 'verb', verb, hotspot: id } : { type: 'click', hotspot: id });
  }

  /** True when the hero is where something is done, or when there is nobody who walks. */
  private async walkTo(hotspot: HotspotDef<F>, way: Way): Promise<boolean> {
    const { hero } = this;
    const { figures } = this.picture;
    const { stand, on } = hotspot;
    if (hero === undefined || !figures.has(hero) || on === hero) return true;
    const arrived = !stand || !figures.floor || (await this.go(stand, way));
    if (arrived) this.faceTo(hotspot);
    return arrived;
  }

  /** The hero stretches out a hand, or whatever the thing needs. False if something else came between. */
  private async reach({ stand }: HotspotDef<F>, way: Way): Promise<boolean> {
    const { hero } = this;
    const { figures } = this.picture;
    if (!stand?.move || hero === undefined || !figures.has(hero)) return true;
    figures.play(hero, stand.move);
    this.way = way;
    await new Promise<void>((done) => {
      const timer = window.setTimeout(done, figures.touch(hero, stand.move as string));
      this.reached = () => {
        window.clearTimeout(timer);
        done();
      };
    });
    this.reached = undefined;
    const still = this.way === way;
    if (still) this.way = undefined;
    return still;
  }

  private faceTo({ stand, on, area }: HotspotDef<F>): void {
    const { hero } = this;
    const { figures } = this.picture;
    if (hero === undefined || !figures.has(hero) || on === hero) return;
    const place = on === undefined ? undefined : figures.placeOf(on);
    const box = boundsOf(area);
    if (stand?.face) figures.place(hero, {}, stand.face);
    else figures.face(hero, place ? place.x : box.x + box.w / 2);
  }

  /** A click on nothing. The hero walks there, if it is a place where feet can be. */
  private async stroll(x: number, y: number): Promise<void> {
    if (this.working || !this.started) return;
    if (this.state.box !== null) {
      await this.act({ type: 'shut' });
      return;
    }
    if (this.state.puzzle !== null) {
      if (!this.board?.letGo()) await this.act({ type: 'leave' });
      return;
    }
    const { floor } = this.picture.figures;
    const onIt = floor !== undefined && this.hero !== undefined && onFloor(floor, { x, y });
    if (this.way && (this.way.hotspot !== undefined || !onIt)) this.hurry();
    else if (onIt && !this.state.talk) await this.go({ x, y }, this.wayTo({ x, y }));
    else {
      const at = this.toPixels({ x, y });
      const { left, top } = this.stage.getBoundingClientRect();
      this.cursor.ring(left + at.x, top + at.y);
      this.record?.missed(x, y);
    }
  }

  private wayTo(to: Spot): Way {
    return { again: () => this.go(to, this.wayTo(to)) };
  }

  /** The button is held down on the ground: the hero goes after the pointer. */
  private drive(x: number, y: number): void {
    const { floor } = this.picture.figures;
    if (!this.free || !floor || this.hero === undefined) return;
    // In a still picture one step is seen before the next one begins.
    if (this.picture.figures.jumping(this.hero)) return;
    const to = nearest(floor, { x, y });
    const at = this.picture.figures.placeOf(this.hero);
    // The further away the pointer is, the more hurry there is.
    const hurry = Math.min(Math.max((at ? Math.hypot(at.x - x, at.y - y) : 0) / 350, 1), 2);
    this.go(to, this.wayTo(to), this.picture.figures.paceOf(this.hero) * hurry);
  }

  private async go(to: Spot, way: Way, pace?: number): Promise<boolean> {
    const { hero } = this;
    if (hero === undefined) return true;
    const { figures } = this.picture;
    // Walking on somewhere else is one walk, so the old one is not stopped first.
    this.reached?.();
    this.picture.camera.glance();
    this.quiet();
    this.way = way;
    const met = this.picture.calm ? this.firstOn(figures.plan(hero, to)) : undefined;
    const arrived = await figures.walk(hero, met?.spot ?? to, undefined, pace);
    if (met && this.way === way) {
      this.tread(met.region, way);
      return false;
    }
    // Somebody who has been sent somewhere else on the way has a new goal by now.
    if (this.way === way) this.way = undefined;
    this.hotspots.follow();
    return arrived;
  }

  private stopWalking(): void {
    if (!this.way || this.hero === undefined) return;
    this.way = undefined;
    this.reached?.();
    this.picture.figures.stop(this.hero);
  }

  // Screen

  private setBusy(busy: boolean): void {
    if (busy && !this.working) this.inventory.keepPlace();
    this.working = busy;
    this.shield.hidden = !busy;
    this.hotspots.setActive(!busy && !this.panels.open);
    this.hud.toggleAttribute('inert', busy || this.panels.open);
    if (busy) this.cursor.set('idle');
  }

  private refresh(): void {
    const { state } = this;
    this.changed?.();
    this.renderHud(state);
    const away = state.talk || state.box !== null || state.puzzle !== null;
    if (this.hotspots.render(away ? [] : hotspotsFor(this.def, state), state)) this.fingers.forget();
    this.inventory.backToPlace();
    this.captions.choose(
      this.answers,
      (option) => this.answer({ type: 'choose', option }, this.answers[option]),
      triedOptions(this.def, state),
      this.topics(state),
      this.show.names === false,
    );
  }

  private answer(action: Action, text = ''): void {
    // Somebody who hurries the text on with many clicks must not give an answer that they have not seen.
    if (this.working || performance.now() < this.ended + SAME_CLICK) return;
    this.captions.answered(text);
    this.act(action);
  }

  /** What can be asked about, and what can be shown, in the conversation that is open. */
  private topics(state: GameState<F>): Topics[] {
    if (!state.talk) return [];
    const { def, show, tongue } = this;
    const { notes, items } = topicsFor(def, state);
    const tried = triedTopics(def, state);
    const carried = new Map(carriedItems(def, state, show.icons ?? {}).map((item) => [item.id, item]));
    const noteOf = (id: string) => this.now(def.notes?.[id]?.label ?? id);
    const itemOf = (id: string) => tongue.say(carried.get(id)?.name ?? id);
    return [
      {
        kind: 'ask',
        label: tongue.word('askAbout'),
        pick: (note) => this.answer({ type: 'ask', note }, noteOf(note)),
        all: notes.map((id) => {
          const { picture } = def.notes?.[id] ?? {};
          const icon = picture && this.iconOf(picture, state);
          return { id, label: noteOf(id), picture: icon, tried: tried.notes.includes(id) };
        }),
      },
      {
        kind: 'present',
        label: tongue.word('showThem'),
        pick: (item) => this.answer({ type: 'present', item }, itemOf(item)),
        all: items.map((id) => ({
          id,
          label: itemOf(id),
          picture: carried.get(id)?.icon || undefined,
          tried: tried.items.includes(id),
        })),
      },
    ];
  }

  // What has been found out

  private get hasNotebook(): boolean {
    const { notes = {}, signs } = this.def;
    return signs !== undefined || Object.keys(notes).some((id) => inNotebook(this.def, id));
  }

  private get notebookTitle(): string {
    const title = this.show.notebook?.title;
    return title === undefined ? this.tongue.word('notes') : this.tongue.say(title);
  }

  /** A sign as the player knows it now. */
  private signOf(id: string): Sign | undefined {
    const sign = this.def.signs?.[id];
    if (!sign) return undefined;
    const { word } = this.tongue;
    const { guess = '', known = false } = this.state.signs[id] ?? {};
    const [shows, means] = [this.now(sign.shows), this.now(sign.means)];
    return {
      picture: this.iconOf(sign.picture) ?? '',
      label: known
        ? word('signKnown', { sign: shows, means })
        : guess === ''
          ? shows
          : word('signGuessed', { sign: shows, guess }),
      below: known ? means : guess,
      known,
    };
  }

  /** Something new stands in the notebook. */
  private tellNews(state: GameState<F>): void {
    const { def } = this;
    const news = state.notes.filter((id) => !this.toldOf.has(id) && inNotebook(def, id));
    this.toldOf = new Set(state.notes);
    for (const id of news) this.fresh.add(id);
    for (const id of this.fresh) if (!state.notes.includes(id)) this.fresh.delete(id);
    this.notesButton?.classList.toggle('new', this.fresh.size > 0);
    const loud = news.filter((id) => !def.notes?.[id]?.quiet);
    if (loud.length === 0 || this.show.notebook?.tells === false || this.panels.open) return;
    const names = loud.map((id) => this.now(def.notes?.[id]?.label ?? id));
    this.notices.tell(this.tongue.plain(this.tongue.word('newNote', { notes: names.join(', ') })), {
      kind: 'news',
      ms: 4500,
    });
  }

  private openNotebook(): void {
    if (this.panels.open || !this.hasNotebook || this.notesButton?.hidden) return;
    const { def, show, tongue } = this;
    let book: Notebook | undefined;
    /** What is new stays marked until the notebook is put away. */
    const fresh = new Set(this.fresh);
    this.fresh.clear();
    const kinds = show.notebook?.kinds ?? {};
    const contents = () => {
      const { state } = this;
      const all = state.notes.filter((id) => inNotebook(def, id));
      const kindOf = (id: string) => def.notes?.[id]?.kind ?? '';
      const order = [...new Set([...Object.keys(kinds), ...all.map(kindOf)])];
      const card = (id: string): NoteCard => {
        const { label = id, text, picture } = def.notes?.[id] ?? {};
        return {
          id,
          label: this.now(label),
          text: text === undefined ? undefined : this.now(text),
          picture: picture && this.iconOf(picture),
          fresh: fresh.has(id),
        };
      };
      return {
        title: this.notebookTitle,
        groups: order.flatMap((kind) => {
          const notes = all.filter((id) => kindOf(id) === kind).map(card);
          const title = kinds[kind];
          return notes.length === 0 ? [] : [{ title: title && tongue.say(title), notes }];
        }),
        signs: Object.entries(state.signs).flatMap(([id, { guess = '', known }]): SignCard[] => {
          const sign = def.signs?.[id];
          if (!sign) return [];
          const means = known ? this.now(sign.means) : undefined;
          return [{ id, shows: this.now(sign.shows), guess, means }];
        }),
        concludes: all.length > 1 && (def.conclusions !== undefined || def.noConclusion !== undefined),
      };
    };
    this.openPanel(this.notebookTitle, 'notebook-panel', (redraw) => {
      book ??= new Notebook(
        {
          contents,
          conclude: (one, other) => this.conclude(one, other, fresh),
          guess: (sign, text) => {
            this.state = perform(def, this.state, { type: 'guess', sign, text }).state;
            this.record?.did({ type: 'guess', sign, text });
            this.shown = this.state;
            this.keep(this.state);
          },
          hold: (icon) => this.cursor.hold(icon),
        },
        tongue,
        redraw,
      );
      return book.draw();
    });
    // What is learned here is told here, and signs in the picture are seen as they are known now.
    this.notesButton?.classList.remove('new');
  }

  /**
   * Puts two notes together. What is said about it stands in the notebook, so that the player can go on there. Only if
   * more happens than that, the notebook is put away and it is seen.
   */
  private conclude(one: string, other: string, fresh: Set<string>): Line[] | undefined {
    const { def } = this;
    if (!canConclude(def, this.state, one, other)) return undefined;
    const action: Action = { type: 'conclude', of: [one, other] };
    const { state, effects } = perform(def, this.state, action);
    this.record?.did(action);
    const { shown } = this;
    const stays = (['view', 'variant', 'talk', 'puzzle', 'box', 'hero'] as const).every(
      (what) => JSON.stringify(state[what]) === JSON.stringify(shown[what]),
    );
    if (!stays || effects.some(({ type }) => type !== 'say' && type !== 'show')) {
      this.panels.close();
      void this.act(action);
      return [];
    }
    for (const id of state.notes) if (!this.state.notes.includes(id)) fresh.add(id);
    const lines = effects.flatMap((effect) => (effect.type === 'say' ? [effect.line] : []));
    this.said.push(...lines);
    this.state = state;
    this.keep(state);
    void this.showState(state).then(() => this.working || this.refresh());
    this.reward(state);
    this.fresh.clear();
    this.notesButton?.classList.remove('new');
    void this.recite(lines);
    return lines;
  }

  /** Lets voices say what stands on a page, one after another. */
  private async recite(lines: Line[]): Promise<void> {
    this.voice?.stop();
    this.voice = undefined;
    const time = ++this.recited;
    for (const line of lines) {
      const files = this.show.voices?.(line, this.tongue.id);
      const voice = files && (await this.sound.speak(files));
      if (!voice) continue;
      // Something else is being told, or the page has been put away.
      if (time !== this.recited || !this.panels.open) {
        voice.stop();
        return;
      }
      this.voice = voice;
      await new Promise<void>((done) => afterSeen(voice.ms + BREATH, done));
      if (this.voice !== voice || !this.panels.open) return;
    }
  }

  private renderHud(state: GameState<F>): void {
    const carried = carriedItems(this.def, state, this.show.icons ?? {});
    this.inventory.render(carried);
    const inside = state.box === null ? {} : (state.boxes[state.box] ?? {});
    this.box.render(
      this.boxLabel(),
      carriedItems(
        this.def,
        { ...state, items: Object.keys(inside), amounts: inside },
        this.show.icons ?? {},
      ),
      this.byKeyboard,
    );
    this.board?.render(state, this.byKeyboard);
    this.line?.render();
    this.stage.classList.toggle('puzzling', state.puzzle !== null);
    // Nobody wonders about an empty notebook.
    if (this.notesButton)
      this.notesButton.hidden =
        !state.notes.some((id) => inNotebook(this.def, id)) && Object.keys(state.signs).length === 0;
    this.verbBar?.render(
      this.tongue.word('whatToDo'),
      Object.keys(this.def.verbs ?? {}).map((verb) => ({ verb, label: this.verbOf(verb) ?? verb })),
    );
    // Text stands above the carried things as soon as they reach it, and above the verbs.
    this.captions.root.classList.toggle('lifted', carried.length > 3);
    this.captions.root.classList.toggle('over-verbs', this.verbBar !== undefined);
    this.captions.root.classList.toggle('beside', this.show.answersBeside === true);
    this.backButton.hidden = !possibleActions(this.def, state).some(
      (a) => a.type === 'do' && a.name === BACK,
    );
    this.heroes.render(this.heroChoices(state));
    const next = this.show.goals?.(state).find((g) => !g.done)?.text;
    const goal = next === undefined ? undefined : this.tongue.say(next);
    if (goal !== undefined && goal !== this.goalLine.textContent) {
      this.goalLine.textContent = goal;
      // It comes in anew, so that the change is seen.
      this.goalLine.classList.remove('new');
      void this.goalLine.offsetWidth;
      this.goalLine.classList.add('new');
    }
    this.goalLine.hidden = goal === undefined;
  }

  /** The others whom the player can become. */
  private heroChoices(state: GameState<F>): { id: string; name: string; icon?: string }[] {
    if (state.talk || state.box !== null || state.puzzle !== null) return [];
    return heroesFor(this.def, state).map((id) => {
      const name = this.def.heroes?.[id]?.name ?? id;
      const icon = this.show.portraits?.[id];
      return {
        id,
        name: typeof name === 'function' ? name(state) : name,
        icon: typeof icon === 'function' ? icon(state) : icon,
      };
    });
  }

  private hudButton(label: () => string, name: string, click: () => void): HTMLButtonElement {
    const button = el('button', {
      type: 'button',
      class: `hud-button hud-${name}`,
      click,
      pointerenter: () => this.cursor.set('act', label()),
      pointerleave: () => this.cursor.set('idle'),
    });
    this.relabel.push(() => button.setAttribute('aria-label', label()));
    return button;
  }

  /** How the key for something is written. */
  private keyFor(name: KeyName): string {
    return keyName(keyOf(name, this.settings.keys));
  }

  private reveal(on = !this.stage.classList.contains('revealing')): void {
    this.stage.classList.toggle('revealing', on);
    this.hotspots.revealAll(on);
  }

  private fit(): void {
    const box = fitStage(window.innerWidth, window.innerHeight);
    Object.assign(this.stage.style, {
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
    });
    document.documentElement.style.setProperty('--u', `${box.unit}px`);
  }

  /** From a place in the picture to a place on the stage. */
  private toPixels(point: { x: number; y: number }): { x: number; y: number } {
    const { width, height } = fitStage(window.innerWidth, window.innerHeight);
    const { x, y, w, h } = this.picture.camera.box;
    return { x: ((point.x - x) / w) * width, y: ((point.y - y) / h) * height };
  }

  private look(event: PointerEvent): void {
    // Over a button at the edge the player wants the button, and not what is beyond the edge.
    const free = event.target instanceof Element && event.target.closest('.hotspots, .canvas') !== null;
    const { left, width } = this.stage.getBoundingClientRect();
    this.picture.camera.pointer =
      free && event.pointerType !== 'touch' ? (event.clientX - left) / width : undefined;
    if (this.settings.stillCamera) return;
    this.picture.panTo(
      (event.clientX / window.innerWidth - 0.5) * 2,
      (event.clientY / window.innerHeight - 0.5) * 2,
    );
  }

  private key(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const { key, target } = event;
    // Whoever writes a word writes it, and does nothing else.
    if (writes(target) && key !== 'Escape' && !/^Arrow(Up|Down)$/.test(key)) return;
    const arrow = /^Arrow(Left|Right|Up|Down)$/.exec(key)?.[1]?.toLowerCase() as Direction | undefined;
    if (this.panels.open) {
      if (key === 'Escape') this.panels.dismiss();
      else if (arrow) this.steer(arrow, event);
      else if (meantBy(key, this.settings.keys) === 'fullscreen') this.fillScreen();
      return;
    }
    if (this.working) {
      if (event.repeat) return;
      if (key === 'Enter' || key === ' ') {
        // On the button that skips everything it does that.
        if (target === this.skipButton) return;
        event.preventDefault();
        this.moveOn();
      } else if (key === 'Escape') this.askToSkip();
      return;
    }
    const meant = meantBy(key, this.settings.keys);
    if (meant === 'fullscreen') this.fillScreen();
    if (!this.started) return;
    // The key itself is not written, not even on the page that it opens.
    if (meant !== undefined) event.preventDefault();
    if (arrow) this.steer(arrow, event);
    else if (key === 'Escape') {
      if (this.menu.open) this.menu.close();
      else if (this.state.box !== null) this.act({ type: 'shut' });
      else if (this.state.puzzle !== null && !this.state.talk) {
        if (!this.board?.letGo()) this.act({ type: 'leave' });
      } else if (this.inventory.held || this.verbBar?.taken) this.emptyHand();
      else if (!this.backButton.hidden) this.act({ type: 'do', name: BACK });
      else this.openSettings();
    } else if (meant === 'reveal') this.reveal();
    else if (meant === 'journal') this.openJournal();
    else if (meant === 'notes') this.openNotebook();
    else if (meant === 'look') this.nextArt();
    else if (meant === 'settings') this.openSettings();
    else if (meant === 'write' && this.line) this.line.focus();
    else if (meant === 'next' || meant === 'previous')
      stepOn(meant === 'next' ? 1 : -1, this.hotspots.root, this.middle);
    else if (this.state.puzzle !== null && !this.state.talk && /^[1-9]$/.test(key))
      this.board?.press(Number(key));
    else if (this.def.heroes && /^[1-9]$/.test(key)) {
      const hero = Object.keys(this.def.heroes)[Number(key) - 1];
      if (hero !== undefined && heroesFor(this.def, this.state).includes(hero) && !this.state.talk)
        this.become(hero);
    }
  }

  /** Where to begin when nothing has been chosen yet: beside the hero, or in the middle. In pixels of the window. */
  private get middle(): Point {
    const { left, top, width, height } = this.stage.getBoundingClientRect();
    const at = this.hero === undefined ? undefined : this.picture.figures.placeOf(this.hero);
    const { x, y } = at ? this.toPixels({ x: at.x, y: at.y - at.tall / 2 }) : { x: width / 2, y: height / 2 };
    return { x: left + x, y: top + y };
  }

  /** The arrows go to the nearest thing in their direction, in whatever is uppermost. */
  private steer(direction: Direction, event: KeyboardEvent): void {
    if (event.isTrusted && ownArrows(document.activeElement)) return;
    const root = this.panels.open ? this.panels.root : this.stage;
    if (stepTo(direction, root, this.middle)) event.preventDefault();
  }

  /** A button of a gamepad does what a key does. The browser itself knows only real keys, so the rest is done here. */
  private press(name: PadPress): void {
    const arrows = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };
    const named = { ...arrows, does: 'Enter', other: 'Enter', back: 'Escape' };
    const on = document.activeElement ?? document.body;
    if ((name === 'left' || name === 'right') && nudge(on, name === 'left' ? -1 : 1)) return;
    const key =
      name in named ? named[name as keyof typeof named] : keyOf(name as KeyName, this.settings.keys);
    const event = new KeyboardEvent('keydown', {
      key,
      shiftKey: name === 'other',
      bubbles: true,
      cancelable: true,
    });
    on.dispatchEvent(event);
    if (event.defaultPrevented) return;
    if (name === 'up' || name === 'down')
      on.closest('.sheet, .book, .page')?.scrollBy({ top: name === 'up' ? -120 : 120 });
    if (name !== 'does') return;
    if (on instanceof HTMLElement && on !== document.body) on.click();
    else if (this.started && !this.working) stepTo('right', this.stage, this.middle);
  }

  // Settings and art

  private paint(state: GameState<F>, changes?: Record<string, string | number>): Picture {
    const { id: language, say } = this.tongue;
    const picture = this.art.paint(state, changes, { language, say });
    // Words without a box can not be read on the boxes of a place that has no picture yet.
    this.stage.classList.toggle('drafted', picture.key.startsWith(DRAFT));
    return picture;
  }

  private applySettings(): void {
    const { settings } = this;
    const root = document.documentElement;
    root.style.setProperty('--text', String(settings.textSize));
    root.classList.toggle('plain-text', settings.plainText);
    root.classList.toggle('system-cursor', settings.systemCursor);
    this.captions.soundsOn = settings.captions;
    root.classList.toggle('text-back', settings.textBack);
    root.classList.toggle('still', settings.stillCamera);
    this.sound.apply(settings);
    this.picture.calm = settings.stillCamera;
    if (settings.stillCamera) this.picture.panTo(0, 0);
    for (const write of this.relabel) write();
  }

  private changeSettings(changes: Partial<Settings>): void {
    this.settings = { ...this.settings, ...changes };
    storeSettings(this.def.id, this.store, this.settings);
    this.applySettings();
    if (changes.language !== undefined) this.changeLanguage();
  }

  /** Takes the language that the player has chosen, or reads, into use. All that is on the screen changes with it. */
  private async changeLanguage(): Promise<void> {
    const { tongue, stage } = this;
    const language = tongue.best(this.settings.language, navigator.languages);
    if (!language) return;
    try {
      await tongue.use(language);
    } catch (error) {
      console.error('The language could not be loaded', error);
    }
    stage.lang = tongue.id;
    this.cursor.root.lang = tongue.id;
    for (const text of [
      this.captions.root,
      this.panels.root,
      this.menu.root,
      this.notices.root,
      this.cursor.root,
    ])
      text.dir = tongue.leftwards ? 'rtl' : 'ltr';
    document.title = tongue.say(this.show.title);
    this.skipButton.textContent = tongue.word('skipScene');
    for (const write of this.relabel) write();
    if (this.started && !this.working) {
      this.refresh();
      this.picture.show(this.paint(this.shown), 0);
    }
    this.board?.render(this.shown, false, true);
    // The page is made anew, and the player stays on the choice they made.
    const on = document.activeElement?.getAttribute('name');
    this.redraw?.();
    if (on) this.panels.root.querySelector<HTMLElement>(`[name="${on}"]:checked`)?.focus();
  }

  pretend(on: boolean): Promise<void> {
    this.tongue.pretended = on;
    return this.changeLanguage();
  }

  /** The keys that do something in this game. */
  private get usedKeys(): KeyName[] {
    return ALL_KEYS.filter((name) => {
      if (name === 'journal') return this.hasJournal;
      if (name === 'notes') return this.hasNotebook;
      if (name === 'look') return this.show.arts.length > 1;
      if (name === 'write') return this.line !== undefined;
      if (name === 'fullscreen') return document.fullscreenEnabled === true;
      return true;
    });
  }

  private fillScreen(): void {
    if (!document.fullscreenEnabled) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  }

  private settingsList(short: boolean, folded = false): HTMLElement {
    return settingsForm({
      short,
      folded,
      settings: this.settings,
      change: (changes) => this.changeSettings(changes),
      only: this.offered,
      tongue: this.tongue,
      keys: this.usedKeys,
      pad: this.pad && this.tongue.word('padHelp', this.pad),
    });
  }

  private savedArt(): WholeArt<F> {
    let saved: string | null = null;
    try {
      saved = this.store.getItem(`${this.def.id}.look`);
    } catch {}
    const art = this.show.arts.find((a) => a.look.id === saved) ?? this.show.arts[0];
    if (!art) throw new Error('A game needs at least one art');
    return art;
  }

  private async useArt(
    art: WholeArt<F>,
    state: GameState<F>,
    progress: (part: number) => void = () => {},
  ): Promise<void> {
    await art.load(state, progress);
    this.art = art;
    this.picture.setLook(art.look);
    this.dress(art);
    this.stage.dataset.look = art.look.id;
    for (const write of this.relabel) write();
    this.lookButton.textContent = this.tongue.say(art.look.name);
    if (this.started) await this.picture.show(this.paint(this.shown), 0);
  }

  private async nextArt(): Promise<void> {
    if (this.working || this.show.arts.length < 2) return;
    this.stopWalking();
    const next = this.show.arts[
      (this.show.arts.indexOf(this.art) + 1) % this.show.arts.length
    ] as WholeArt<F>;
    this.setBusy(true);
    try {
      // The old look stays until the new one is here, so that a slow line never leaves the dark.
      await next.load(this.shown, (part) => {
        this.lookButton.textContent = `${this.tongue.say(next.look.name)} ${Math.round(part * 100)} %`;
      });
      await this.picture.darken(1, 150);
      await this.useArt(next, this.shown);
      try {
        this.store.setItem(`${this.def.id}.look`, next.look.id);
      } catch {}
      await this.picture.darken(0, 250);
    } catch (error) {
      console.error(error);
      await this.picture.darken(0, 0);
      this.lookButton.textContent = this.tongue.word('lookFailed', { look: next.look.name });
    } finally {
      this.setBusy(false);
    }
  }

  // Pages

  private openTitle(): void {
    const { show } = this;
    const { say, word } = this.tongue;
    const { cover } = show;
    const saved = this.shelf.auto.read();
    const away = Date.now() - (this.shelf.auto.savedAt()?.getTime() ?? Date.now());
    /** The pictures are here, are on their way, or can not be had. */
    let ready = false;
    let failed = false;
    let part = 0;
    const status = el('p', { class: 'loading', 'aria-live': 'polite' });
    const tell = () => {
      status.textContent = failed
        ? word('loadingFailed')
        : ready
          ? ''
          : part > 0
            ? word('loadingPart', { part: Math.round(part * 100) })
            : word('loading');
    };
    const progress = (now: number) => {
      part = now;
      if (!ready) tell();
    };
    let beginning = false;
    const begin = async (state: GameState<F> | undefined, after = 0) => {
      if (beginning) return;
      beginning = true;
      // The click that starts the game also allows sound.
      await this.sound.unlock().catch(() => {});
      this.soundLoading ??= this.sound.load();
      // On a slow line the game begins without some of them. They come while it goes on.
      await Promise.race([this.soundLoading, pause(SOUNDS)]);
      // Somebody who starts over may need other pictures than the saved game.
      ready = false;
      failed = false;
      try {
        await this.art.load(state ?? newGame(this.def, this.level).state, progress);
      } catch (error) {
        console.error('The pictures could not be loaded', error);
        // The button is still there, and can be tried again.
        ready = true;
        failed = true;
        beginning = false;
        this.redraw?.();
        return;
      }
      this.redraw = undefined;
      title.close();
      this.start(state);
      if (state && after > AWAY && !this.hasEnded(state)) this.tellBefore(state);
    };
    const draw = () => {
      const start = el(
        'button',
        { type: 'button', class: 'main', disabled: !ready },
        show.startLabel ? say(show.startLabel) : word('start'),
      );
      const resume = el(
        'button',
        { type: 'button', class: 'main', disabled: !ready },
        show.continueLabel ? say(show.continueLabel) : word('goOnFromSave'),
      );
      start.addEventListener('click', () => {
        if (!saved || start.classList.contains('sure')) begin(undefined);
        else {
          start.classList.add('sure');
          start.textContent = word('sureToStart');
        }
      });
      resume.addEventListener('click', () => begin(saved, away));
      tell();
      const begins = el('div', { class: 'start' }, saved && resume, start, status);
      const settings = this.settingsList(true, cover !== undefined);
      return el(
        'div',
        { class: 'sheet' },
        el('h1', {}, say(show.title)),
        show.tagline && el('p', { class: 'tagline' }, say(show.tagline)),
        show.warnings?.length &&
          el('div', { class: 'warnings' }, ...show.warnings.map((w) => el('p', {}, say(w)))),
        this.record && el('p', { class: 'record-told' }, word('recordTold')),
        this.levelList(),
        // Over a picture what one came for is first, and nothing has to stay in sight at the bottom of a long list.
        cover ? begins : settings,
        this.savedGames(undefined, (state) => begin(state), ready),
        cover ? settings : begins,
        show.credits?.length &&
          el('details', { class: 'who-made-it' }, el('summary', {}, word('credits')), this.creditList()),
      );
    };
    let sheet = draw();
    this.redraw = () => {
      const { scrollTop } = sheet;
      const open = [...sheet.querySelectorAll('details[open]')].map(({ className }) => className);
      const at = document.activeElement;
      const [name, value] = [at?.getAttribute('name'), at?.getAttribute('value')];
      const next = draw();
      for (const details of next.querySelectorAll('details'))
        if (open.includes(details.className)) details.open = true;
      sheet.replaceWith(next);
      sheet = next;
      sheet.scrollTop = scrollTop;
      if (name === 'language')
        sheet
          .querySelector<HTMLElement>(`[name="${name}"][value="${value}"]`)
          ?.focus({ preventScroll: true });
    };
    const title = this.panels.show({
      label: say(show.title),
      className: `title-screen${cover ? ` covered words-${cover.words ?? 'left'}` : ''}`,
      closable: false,
      body: cover?.picture
        ? el('div', {}, el('img', { class: 'cover', src: cover.picture, alt: '' }), sheet)
        : sheet,
    });
    this.useArt(this.art, saved ?? this.state, progress).then(
      () => {
        ready = true;
        this.redraw?.();
        sheet.querySelector<HTMLElement>('.start .main')?.focus({ preventScroll: true });
        if (cover?.view !== undefined)
          this.showCover(cover).catch((error) => console.warn('The cover could not be shown', error));
      },
      (error) => {
        console.error(error);
        failed = true;
        tell();
      },
    );
  }

  /** Shows a place of the game behind the opening screen. Whoever is faster than it begins without it. */
  private async showCover({ view = '', variant, flags, cast }: Cover<F>): Promise<void> {
    const { state } = newGame(this.def, this.level);
    const there: GameState<F> = {
      ...state,
      view,
      variant: variant ?? state.variant,
      flags: { ...state.flags, ...flags },
    };
    await this.art.load(there, () => {});
    if (this.started) return;
    this.shown = there;
    this.arrange(there, 0, true, cast);
    await this.picture.show(this.paint(there), 0);
  }

  /** How hard a new game is to be, if the player can choose. */
  private levelList(): HTMLElement | false {
    const levels = Object.entries(this.def.levels ?? {});
    if (levels.length < 2) return false;
    const { word } = this.tongue;
    this.level ??= levels[0]?.[0];
    return el(
      'fieldset',
      { class: 'levels' },
      el('legend', {}, word('levels')),
      ...levels.map(([id, { title, text }]) =>
        el(
          'label',
          {},
          el('input', {
            type: 'radio',
            name: 'level',
            value: id,
            checked: id === this.level,
            change: () => {
              this.level = id;
            },
          }),
          el('span', {}, this.now(title), text !== undefined && el('small', {}, this.now(text))),
        ),
      ),
    );
  }

  /** Somebody who comes back after a while may not remember where they were. */
  private tellBefore(state: GameState<F>): void {
    const told = this.show.recap?.(state);
    if (told === undefined || told.length === 0) return;
    const { say, word } = this.tongue;
    const go = el(
      'button',
      { type: 'button', class: 'main', autofocus: true, click: () => this.panels.close() },
      word('goOn'),
    );
    this.openPanel(word('before'), 'recap-panel', () =>
      el(
        'div',
        { class: 'sheet' },
        el('h2', {}, word('before')),
        ...[told].flat().map((text) => el('p', {}, ...this.tongue.write(say(text)))),
        go,
      ),
    );
  }

  /**
   * The places for games that are saved by hand, and the way to files. `now` is the game that is going on. On the opening
   * screen there is none.
   */
  private savedGames(
    now: GameState<F> | undefined,
    open: (state: GameState<F>) => void,
    ready = true,
  ): HTMLElement {
    const { shelf, tongue } = this;
    const { word } = tongue;
    const root = el('div', { class: 'saved-games' });
    const draw = () => {
      const all = shelf.all;
      const title = (state: GameState<F>) => tongue.say(this.show.saves?.title?.(state) ?? '');
      const games = all.map(
        ({ number, state, at, picture }): SavedGame => ({
          number,
          at,
          picture,
          title: state && title(state),
        }),
      );
      const list = savesPage(
        now ? games : games.filter((game) => game.title !== undefined),
        {
          save: now && ((number) => this.saveByHand(number, now).then(draw)),
          open: (number) => {
            const { state } = all[number - 1] ?? {};
            if (state && ready) open(state);
          },
          erase: (number) => {
            shelf.erase(number);
            draw();
          },
        },
        tongue,
      );
      const fromFile = async () => {
        const state = await shelf.fromFile();
        if (state) open(state);
        else if (state === null) this.notices.tell(word('notAGame'), { kind: 'trouble' });
      };
      const some = list.children.length > 0;
      root.replaceChildren(
        ...(some ? [el('details', { open: now !== undefined }, el('summary', {}, word('saves')), list)] : []),
        el(
          'div',
          { class: 'files' },
          now &&
            el(
              'button',
              { type: 'button', class: 'to-file', click: () => shelf.toFile(now) },
              word('toFile'),
            ),
          now
            ? sureButton(word('fromFile'), word('sure'), fromFile, 'from-file')
            : el('button', { type: 'button', class: 'from-file', click: fromFile }, word('fromFile')),
        ),
      );
    };
    draw();
    return root;
  }

  /** Puts the game in one of the places, with a small picture of what is on the screen. */
  private async saveByHand(number: number, state: GameState<F>): Promise<void> {
    if (!this.shelf.write(number, state, await this.picture.snapshot(320)))
      this.notices.tell(this.tongue.word('cannotSaveHere'), { kind: 'trouble', ms: 12_000 });
  }

  private start(saved: GameState<F> | undefined): void {
    this.started = true;
    this.unanswered = 0;
    this.board?.forget();
    this.inside.clear();
    this.left.clear();
    this.from = undefined;
    this.said.length = 0;
    this.captions.forget();
    this.fresh.clear();
    this.toldOf = new Set(saved?.notes);
    this.clocks.clear();
    this.hud.hidden = false;
    this.art.ahead?.().catch((error) => console.warn('Not loaded ahead of time', error));
    if (saved) {
      this.record?.begin(saved, 'saved');
      this.state = saved;
      this.shown = saved;
      this.show.follow?.(saved);
      this.keep(saved);
      this.hear(saved);
      this.picture.show(this.paint(saved), 0);
      this.arrange(saved, 0, true);
      this.setBusy(false);
      this.refresh();
      if (this.hasEnded(saved)) this.tellEnd(saved);
      return;
    }
    const first = newGame(this.def, this.level);
    this.record?.begin(first.state, 'new');
    this.shown = first.state;
    this.renderHud(first.state);
    this.show.follow?.(first.state);
    this.hear(first.state);
    this.picture.show(this.paint(first.state), 0);
    this.arrange(first.state, 0, true);
    this.perform(first.state, first.effects);
  }

  /** The settings that this game has use for: its own list, or what follows from what it has in it. */
  private get offered(): (keyof Settings)[] {
    const { show, def } = this;
    const buses = new Set(Object.values(show.sounds ?? {}).map(({ bus = 'effects' }) => bus));
    const loud = buses.size > 0 || show.voices !== undefined;
    const style = getComputedStyle(document.documentElement);
    const font = (name: string) => style.getPropertyValue(name).trim();
    const handwriting = [font('--font-hand'), font('--font-margin')].some((f) => f !== font('--font-text'));
    const hurry =
      Object.values(def.talks ?? {}).some(({ nodes }) => Object.values(nodes).some((n) => n.silence)) ||
      Object.values(def.puzzles ?? {}).some((puzzle) => 'timing' in puzzle);
    const on = (query: string) => window.matchMedia(query).matches;
    const all: [keyof Settings, boolean][] = [
      ['language', this.tongue.all.length > 1],
      ['soft', loud],
      ['subtitles', show.voices !== undefined],
      ['captions', loud],
      ['autoText', true],
      ['textTime', true],
      ['textBack', true],
      ['stillCamera', true],
      ['plainText', handwriting],
      ['systemCursor', true],
      ['textSize', true],
      ['volume', loud],
      ['speech', show.voices !== undefined],
      ['music', buses.has('music')],
      ['ambience', buses.has('ambience')],
      ['effects', buses.has('effects')],
      ['noHurry', hurry],
      ['touchNames', navigator.maxTouchPoints > 0 && show.names !== false],
      // Somebody with nothing but fingers has no keys to change.
      ['keys', !(on('(any-pointer: coarse)') && !on('(any-pointer: fine)'))],
    ];
    const own = show.settings;
    return all.flatMap(([name, used]) => ((own ? own.includes(name) : used) ? [name] : []));
  }

  private openSettings(): void {
    if (this.panels.open) return;
    const { say, word } = this.tongue;
    this.openPanel(word('settings'), 'settings-panel', () => {
      const log = this.said.map((l) =>
        el('p', {}, l.speaker && `${say(l.speaker)}: `, ...this.tongue.write(say(l.text))),
      );
      // Whoever saves by hand does it often, and changes the settings once.
      const first = this.shelf.places > 0;
      const game = el(
        'section',
        { class: 'the-game' },
        el(first ? 'h2' : 'h3', {}, word('theGame')),
        this.savedGames(this.state, (state) => {
          this.panels.close();
          this.open(state);
        }),
        el(
          'div',
          { class: 'files' },
          document.fullscreenEnabled &&
            el(
              'button',
              { type: 'button', class: 'full-screen', click: () => this.fillScreen() },
              word('fullscreen'),
            ),
          el(
            'button',
            {
              type: 'button',
              class: 'to-title',
              click: () => {
                this.panels.close();
                this.backToTitle();
              },
            },
            word('toTitle'),
          ),
        ),
      );
      return el(
        'div',
        { class: 'sheet' },
        first && game,
        el('h2', {}, word('settings')),
        this.settingsList(false),
        log.length > 0 && el('details', {}, el('summary', {}, word('readAgain')), ...log.reverse()),
        this.def.rewards && this.rewardList(this.def.rewards),
        !first && game,
        this.record && this.recordPart(this.record),
      );
    });
  }

  /** Where somebody who tries the game out says what they think, and gets the file they can send. */
  private recordPart(record: Recorder<F>): HTMLElement {
    const { word } = this.tongue;
    const text = el('textarea', { rows: '3', 'aria-label': word('remark') });
    const file = () => {
      record.remark(text.value);
      text.value = '';
      saveAs(record.file, `${this.def.id}-played.json`);
    };
    return el(
      'section',
      { class: 'record' },
      el('h3', {}, word('record')),
      el('p', {}, word('recordHelp')),
      el('label', {}, el('span', {}, word('remark')), text),
      el(
        'div',
        { class: 'files' },
        el('button', { type: 'button', class: 'record-file', click: file }, word('recordFile')),
        sureButton(word('recordErase'), word('sure'), () => record.clear(), 'record-erase'),
      ),
    );
  }

  /** Goes on with another game that has been saved. */
  private async open(state: GameState<F>): Promise<void> {
    this.setBusy(true);
    await this.picture.darken(1, 150);
    await this.fetch(state);
    this.start(state);
    await this.picture.darken(0, 250);
  }

  /** The game has saved itself, so nothing is lost. */
  private backToTitle(): void {
    this.stopWalking();
    this.quiet();
    this.captions.choose([], () => {});
    this.started = false;
    this.hud.hidden = true;
    this.hotspots.render([], this.state);
    this.sound.setLoops({});
    this.sound.setMusic(undefined);
    this.openTitle();
  }

  private rewardList(rewards: NonNullable<GameDef<F>['rewards']>): HTMLElement {
    const { say, word } = this.tongue;
    const { earned } = this;
    const text = (one: Text<F>) => say(typeof one === 'function' ? one(this.state) : one);
    const all = Object.entries(rewards);
    return el(
      'details',
      { class: 'rewards' },
      el('summary', {}, word('rewards', { count: earned.length, all: all.length })),
      el(
        'ul',
        {},
        ...all.map(([id, reward]) => {
          const has = earned.includes(id);
          const icon = this.iconOf(id);
          const hidden = reward.secret && !has;
          return el(
            'li',
            { class: has ? 'earned' : '', 'data-reward': id },
            icon && el('img', { src: icon, alt: '' }),
            el(
              'span',
              {},
              el('b', {}, hidden ? word('secret') : text(reward.title)),
              !hidden && el('small', {}, text(reward.text)),
            ),
          );
        }),
      ),
    );
  }

  /** Without a page of its own the journal has the goals and the hints. */
  private get hasJournal(): boolean {
    return this.show.journal !== undefined || this.show.goals !== undefined || this.def.hints.length > 0;
  }

  private get journalTitle(): string {
    const { journalTitle } = this.show;
    return journalTitle ? this.tongue.say(journalTitle) : this.tongue.word('journal');
  }

  private openJournal(): void {
    if (this.panels.open || !this.hasJournal) return;
    const { say, word } = this.tongue;
    const { show, def } = this;
    this.openPanel(this.journalTitle, 'journal-panel', (redraw) => {
      const page: JournalPage = show.journal?.(this.state) ?? {
        title: show.journalTitle ?? word('journal'),
        paragraphs: [],
      };
      const { action } = page;
      const canAct =
        action && possibleActions(def, this.state).some((a) => a.type === 'do' && a.name === action.name);
      return journal(
        {
          page,
          written: show.journal !== undefined || show.goals !== undefined,
          goals: show.goals?.(this.state) ?? [],
          goalsTitle: show.goalsTitle ? say(show.goalsTitle) : word('toDo'),
          hasHints: def.hints.length > 0,
          hints: hintEntries(def, this.state),
          hintsTitle: show.hintsTitle ? say(show.hintsTitle) : word('hints'),
          hintsIntro: show.hintsIntro,
          act: canAct
            ? () => {
                this.panels.close();
                this.act({ type: 'do', name: action.name });
              }
            : undefined,
          ask: (topic) => {
            this.state = perform(def, this.state, { type: 'hint', topic }).state;
            this.record?.hinted(topic);
            this.keep(this.state);
            redraw();
            // The button that was pressed is gone. The keyboard goes on from the next one of the same hint, or from the
            // way out.
            const { root } = this.panels;
            const next = root.querySelector<HTMLElement>(`.hint[data-id="${CSS.escape(topic)}"] button`);
            (next ?? root.querySelector<HTMLElement>('.close'))?.focus({ preventScroll: true });
          },
        },
        this.tongue,
      );
    });
  }

  /** Opens a page. `draw` makes what is on it, again when something in it has changed. */
  private openPanel(
    label: string,
    className: string,
    draw: (redraw: () => void) => HTMLElement,
    closable = true,
  ): void {
    this.stopWalking();
    this.quiet();
    this.inventory.hold(undefined);
    const again = () => {
      const { scrollTop } = body;
      const next = draw(again);
      body.replaceWith(next);
      body = next;
      body.scrollTop = scrollTop;
    };
    let body = draw(again);
    this.redraw = again;
    this.panels.show({
      label,
      className,
      closable,
      body,
      onClose: () => {
        // The next page may be there already.
        if (this.redraw === again) this.redraw = undefined;
        this.setBusy(this.working);
      },
    });
  }
}

/** A text in which every address can be clicked. */
function linked(text: string): (string | HTMLElement)[] {
  return text
    .split(/(https?:\/\/[^\s)]+[^\s).,;])/)
    .map((part, i) =>
      i % 2 === 1
        ? el('a', { href: part, target: '_blank', rel: 'noopener' }, part.replace(/^https?:\/\//, ''))
        : part,
    );
}

/** Whether somebody is writing here. */
const writes = (on: EventTarget | null): boolean =>
  on instanceof HTMLTextAreaElement || (on instanceof HTMLInputElement && on.type === 'text');

const pause = (ms: number): Promise<void> =>
  ms > 0 ? new Promise((done) => window.setTimeout(done, ms)) : Promise.resolve();
