import {
  inSource,
  isSolvable,
  type Lying,
  layPiece,
  liesRight,
  piecesOf,
  turnDial,
  wordsFor,
} from '../core/puzzle';
import { standOf } from '../core/rules';
import type {
  DialDef,
  Flags,
  GameState,
  NoteDef,
  PieceDef,
  Plain,
  PuzzleDef,
  PuzzleState,
  Text,
} from '../core/types';
import { el } from './dom';
import { dragFrom } from './drag';
import { gapsBoard } from './gaps-board';
import { keysBoard } from './keys-board';
import type { Tongue } from './tongue';

export interface BoardEvents {
  /** Something has been moved, and this is how it stands now. */
  arrange: (at: Plain) => void;
  /** The player says that it is ready. */
  ready: (at?: Plain) => void;
  pass: () => void;
  leave: () => void;
  sound: (name: string | undefined) => void;
  /** The address of a picture, by its name. */
  icon: (name: string) => string;
  /** What is in the hand of the player: the address of its picture. */
  hold: (icon: string | undefined) => void;
  point: (label: string | undefined) => void;
  /** Nothing has to be done in time. */
  noHurry: () => boolean;
  /** The player uses keys now, and not the mouse. */
  byKeyboard: () => boolean;
}

/** What a game needs to draw a puzzle that only it has. */
export interface OwnBoard {
  /** The player has moved something. The puzzle is over as soon as it is right, or when `ready` is called. */
  arrange: (at: Plain) => void;
  ready: () => void;
  /** The text in the language of the player. */
  say: (text: string) => string;
  icon: (name: string) => string;
  sound: (name: string) => void;
  noHurry: () => boolean;
}

/** Draws a puzzle of its own once, and then shows how it stands each time that something has moved. */
export type DrawPuzzle = (board: OwnBoard) => { root: HTMLElement; show: (at: Plain) => void };

export interface Drawn {
  root: HTMLElement;
  show: (at: Plain) => void;
  /** What stands below the table, and not on it. */
  below?: HTMLElement;
  /** Does what the button with this number does, from 1. */
  press?: (number: number) => void;
  /** Called in every frame, with the milliseconds since the one before. */
  step?: (ms: number) => void;
  /** Lets go of what is in the hand. False if there is nothing. */
  letGo?: () => boolean;
}

/** What the parts of a puzzle need that are drawn elsewhere. */
export interface Kit<F extends Flags> {
  events: BoardEvents;
  tongue: Tongue;
  say: (text: Text<F>) => string;
  /** How it stands now. */
  stand: () => PuzzleState;
  state: () => Readonly<GameState<F>>;
  /**
   * Something that is known, or a sign: what it is called, ready for the page, and its picture. `form` is one of those
   * that the table of a language has for it.
   */
  known: (id: string, form?: string) => { label: string; kind: string; picture?: string };
  /** The words that can be put into gaps now. */
  offered: () => string[];
  /** Tells something to those who can not see it. */
  tell: (text: string) => void;
}

/** Tries in vain, and seconds, after which a way past a puzzle is offered. */
const PATIENCE = { tries: 3, seconds: 120 };
/** Whoever fills gaps thinks for longer, and finds out more on the way. */
const PATIENCE_FOR_GAPS = { tries: 12, seconds: 600 };
/** How long a letter that has been written wrong is seen to be so. */
const SHAKES = 500;
/** How far two fingers have to roll for one step, in pixels. A step of a wheel is further than that. */
const ROLL = 50;

/** The puzzle that is open: a table in the middle of the picture. The lines that are said come below it. */
export class PuzzleBoard<F extends Flags> {
  readonly root = el('div', { class: 'puzzle-board', hidden: true });
  private open?: string;
  private drawn?: Drawn;
  private state?: Readonly<GameState<F>>;
  /** How long each puzzle has been open, in seconds. */
  private readonly spent = new Map<string, number>();
  private passing?: HTMLButtonElement;
  /** Tells in words what has moved, for those who can not see it. */
  private readonly told = el('p', { class: 'told', role: 'status' });
  /** The place of the keyboard. */
  private place?: HTMLElement;
  /** Somebody who can not write needs a way past a word. */
  private noLetters = false;
  /** What has been looked up in a register, by the names of the notes. */
  private readonly lookedUp = new Set<string>();

  constructor(
    private readonly puzzles: Record<string, PuzzleDef<F>>,
    private readonly own: Record<string, DrawPuzzle>,
    private readonly events: BoardEvents,
    private readonly tongue: Tongue,
    private readonly notes: Record<string, NoteDef<F>> = {},
  ) {
    this.root.addEventListener('focusin', ({ target }) => {
      this.place = target as HTMLElement;
    });
    // Beside it: out of the hand first, and then away from it.
    this.root.addEventListener('click', ({ target }) => {
      if (target === this.root && !this.letGo()) this.events.leave();
    });
  }

  render(state: Readonly<GameState<F>>, byKeyboard: boolean, anew = false): void {
    this.state = state;
    const id = state.puzzle ?? undefined;
    // Somebody is talking to the player. The puzzle waits.
    this.root.toggleAttribute('inert', state.talk !== null);
    if (id !== this.open || anew) {
      this.drawn?.letGo?.();
      this.open = id;
      this.root.hidden = id === undefined;
      this.root.replaceChildren();
      this.drawn = undefined;
      this.place = undefined;
      if (id === undefined) return;
      this.draw(id, byKeyboard);
    }
    if (id === undefined) return;
    this.drawn?.show(standOf(state, id, this.puzzle).at);
    this.offerPass();
    // While something is said nothing here can be chosen, and the browser forgets what was.
    if (state.talk) return;
    if ((byKeyboard || this.isWritten) && !this.root.contains(document.activeElement))
      this.place?.focus({ preventScroll: true });
  }

  /** Another game begins. Nothing in it has been tried yet. */
  forget(): void {
    this.spent.clear();
    this.lookedUp.clear();
  }

  /** Called in every frame while the player can do something here. */
  step(ms: number): void {
    if (this.open === undefined) return;
    if (this.isDone) return;
    this.spent.set(this.open, (this.spent.get(this.open) ?? 0) + ms / 1000);
    this.drawn?.step?.(ms);
    this.offerPass();
  }

  /** The player uses something that has no letters. */
  withoutLetters(): void {
    this.noLetters = true;
    if (this.open !== undefined) this.offerPass();
  }

  /** A number on the keyboard. False if it means nothing here. */
  press(number: number): boolean {
    if (this.isDone) return false;
    this.drawn?.press?.(number);
    return this.drawn?.press !== undefined;
  }

  /** Lets go of a piece in the hand. False if there is none. */
  letGo(): boolean {
    return this.drawn?.letGo?.() ?? false;
  }

  /** Shows that it is solved, before it goes away. */
  async celebrate(at: Plain, wait: (ms: number) => Promise<void>): Promise<void> {
    this.drawn?.letGo?.();
    this.drawn?.show(at);
    this.root.classList.add('solved');
    this.events.sound(this.puzzle.sounds?.solved);
    this.told.textContent = this.tongue.word('puzzleSolved');
    await wait(900);
    this.root.classList.remove('solved');
  }

  /** Shows that it was not right. */
  refuse(): void {
    this.events.sound(this.puzzle.sounds?.wrong);
    this.root.classList.add('wrong');
    window.setTimeout(() => this.root.classList.remove('wrong'), SHAKES);
  }

  private get puzzle(): PuzzleDef<F> {
    return this.puzzles[this.open as string] as PuzzleDef<F>;
  }

  /** It has been solved before, and is only looked at. */
  private get isDone(): boolean {
    return this.open !== undefined && this.state?.puzzles[this.open]?.done === true;
  }

  /** The player writes something in it. */
  private get isWritten(): boolean {
    return 'word' in this.puzzle || 'finds' in this.puzzle;
  }

  private get kit(): Kit<F> {
    const { events, tongue, puzzle, notes } = this;
    const id = this.open as string;
    const state = () => this.state as Readonly<GameState<F>>;
    const signs = 'gaps' in puzzle && puzzle.signs;
    return {
      events,
      tongue,
      state,
      say: (text) => this.say(text),
      stand: () => standOf(state(), id, puzzle),
      known: (one, form) => {
        if (signs) return { label: `<${one}>`, kind: '' };
        const { label = one, picture, kind = '' } = notes[one] ?? {};
        const name = typeof label === 'function' ? label(state()) : label;
        return { label: tongue.form(name, form), kind, picture: picture && events.icon(picture) };
      },
      offered: () => wordsFor(puzzle, notes, state()),
      tell: (text) => {
        this.told.textContent = tongue.plain(text);
      },
    };
  }

  private say(text: Text<F>): string {
    return this.tongue.say(typeof text === 'function' ? text(this.state as GameState<F>) : text);
  }

  /** Whoever is stuck for long, or has tried often, can go on without it. */
  private offerPass(): void {
    const id = this.open as string;
    // Nobody has to get past something that is never solved, or has been.
    if (!isSolvable(this.puzzle) || this.isDone) return;
    const usual = 'gaps' in this.puzzle ? PATIENCE_FOR_GAPS : PATIENCE;
    const { tries, seconds } = { ...usual, ...this.puzzle.patience };
    const tried = this.state?.puzzles[id]?.tried ?? 0;
    const now =
      tried >= tries || (this.spent.get(id) ?? 0) >= seconds || ('word' in this.puzzle && this.noLetters);
    if (this.passing?.hidden && now) this.passing.hidden = false;
  }

  private draw(id: string, byKeyboard: boolean): void {
    const { puzzle, tongue, events } = this;
    const { word } = tongue;
    const { title, text, kind = '', size, picture, tries, pass } = puzzle;
    const { isDone } = this;
    this.told.textContent = isDone ? word('puzzleSolved') : '';
    this.drawn = this.drawInside(id);
    const table = el('div', { class: 'table', inert: isDone }, this.drawn.root);
    if (size) {
      table.classList.add('sized');
      table.style.setProperty('--w', String(size.w));
      table.style.setProperty('--h', String(size.h));
    }
    if (picture) table.prepend(el('img', { class: 'behind', src: events.icon(picture), alt: '' }));
    this.passing = el(
      'button',
      { type: 'button', class: 'pass', hidden: true, click: events.pass },
      pass === undefined ? word('passPuzzle') : this.say(pass),
    );
    // A word has a button of its own beside it, and one that has to be quick has it below it.
    const ready =
      'own' in puzzle || 'dials' in puzzle || 'pieces' in puzzle || 'gaps' in puzzle ? tries : undefined;
    const box = el(
      'div',
      {
        class: `puzzle ${kind}`,
        role: 'dialog',
        'aria-label': this.say(title),
      },
      el('h2', {}, this.say(title)),
      text !== undefined && el('p', { class: 'text' }, ...tongue.write(this.say(text))),
      table,
      !isDone && this.drawn.below,
      !isDone &&
        el(
          'div',
          { class: 'below' },
          ready !== undefined &&
            el(
              'button',
              { type: 'button', class: 'main ready', click: () => events.ready() },
              this.say(ready),
            ),
          this.passing,
        ),
      this.told,
      el(
        'button',
        { type: 'button', class: 'close', 'aria-label': word('leavePuzzle'), click: events.leave },
        '×',
      ),
    );
    this.root.replaceChildren(box);
    const first = box.querySelector<HTMLElement>(
      isDone ? '.close' : '.table :is(button, input):not(:disabled)',
    );
    if (byKeyboard || this.isWritten) first?.focus({ preventScroll: true });
    this.place = first ?? undefined;
  }

  private drawInside(id: string): Drawn {
    const { puzzle } = this;
    if ('dials' in puzzle) return this.drawDials(puzzle.dials);
    if ('pieces' in puzzle) return this.drawPieces();
    if ('word' in puzzle || 'finds' in puzzle) return this.drawWord();
    if ('gaps' in puzzle) return gapsBoard(this.kit, puzzle);
    if ('keys' in puzzle) return keysBoard(this.kit, puzzle);
    if ('timing' in puzzle) return this.drawTiming(puzzle.timing);
    const draw = this.own[id];
    if (!draw) throw new Error(`Nobody draws this puzzle: ${id}`);
    const { arrange, ready, icon, sound, noHurry } = this.events;
    return draw({ arrange, ready: () => ready(), icon, sound, noHurry, say: this.tongue.say });
  }

  // Dials

  private drawDials(dials: DialDef<F>[]): Drawn {
    let at: number[] = [];
    const { word } = this.tongue;
    const { sounds } = this.puzzle;
    const names = dials.map(({ label }, i) =>
      label === undefined ? word('dial', { number: i + 1 }) : this.say(label),
    );
    const nameOf = (dial: number, face: number): string => {
      const shown = dials[dial]?.faces[face] ?? '';
      return typeof shown === 'string' ? this.tongue.say(shown) : this.say(shown.shows);
    };
    const turn = (dial: number, step: number) => {
      const next = turnDial(dials, at, dial, step);
      this.events.sound(sounds?.move);
      const moved = next.flatMap((face, i) => (face === at[i] ? [] : [`${names[i]}: ${nameOf(i, face)}`]));
      this.told.textContent = moved.join(', ');
      this.events.arrange(next);
    };
    let rolled = 0;
    const faces = dials.map((dial, i) => {
      const face = el('button', {
        type: 'button',
        class: 'face',
        click: () => turn(i, 1),
        contextmenu: (event: MouseEvent) => {
          event.preventDefault();
          event.stopPropagation();
          turn(i, -1);
        },
        keydown: (event: KeyboardEvent) => {
          if (event.key !== 'Enter' || !event.shiftKey) return;
          event.preventDefault();
          event.stopPropagation();
          turn(i, -1);
        },
        wheel: (event: WheelEvent) => {
          event.preventDefault();
          // A wheel comes in large steps, and two fingers in very many small ones.
          rolled = Math.sign(event.deltaY) === Math.sign(rolled) ? rolled + event.deltaY : event.deltaY;
          const far = event.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? ROLL : 1;
          if (Math.abs(rolled) < far) return;
          turn(i, rolled > 0 ? 1 : -1);
          rolled = 0;
        },
        pointerenter: () => this.events.point(names[i]),
        pointerleave: () => this.events.point(undefined),
      });
      if (dial.x !== undefined && dial.y !== undefined)
        placed(face, dial.x, dial.y, dial.w ?? 110, dial.h ?? 110);
      return face;
    });
    const step = (dial: number, by: 1 | -1) =>
      el('button', {
        type: 'button',
        class: by > 0 ? 'step next' : 'step before',
        'aria-label': word(by > 0 ? 'turnOn' : 'turnBack', { dial: names[dial] ?? '' }),
        click: () => turn(dial, by),
      });
    const loose = dials.every(({ x }) => x === undefined);
    const root = loose
      ? el(
          'div',
          { class: 'dials' },
          ...faces.map((face, i) =>
            // With two faces there is only one way to turn it.
            el(
              'div',
              { class: 'dial', role: 'group', 'aria-label': names[i] ?? '' },
              ...((dials[i]?.faces.length ?? 0) > 2 ? [step(i, -1), face, step(i, 1)] : [face]),
            ),
          ),
        )
      : el('div', { class: 'on-table' }, ...faces);
    return {
      root,
      show: (now) => {
        const before = at;
        at = now as number[];
        for (const [i, face] of faces.entries()) {
          const shown = dials[i]?.faces[at[i] ?? 0] ?? '';
          face.setAttribute('aria-label', `${names[i]}: ${nameOf(i, at[i] ?? 0)}`);
          if (before[i] === at[i]) continue;
          face.replaceChildren(
            typeof shown === 'string'
              ? el('span', {}, this.tongue.say(shown))
              : el('img', { src: this.events.icon(shown.picture), alt: '', draggable: 'false' }),
          );
        }
      },
    };
  }

  // Pieces

  private drawPieces(): Drawn {
    const puzzle = this.puzzle as Extract<PuzzleDef<F>, { pieces: unknown }>;
    const { places, sounds } = puzzle;
    const { word } = this.tongue;
    const { events } = this;
    let at: Lying = {};
    let held: string | undefined;
    const spare = Object.keys(places).filter((place) => places[place]?.many);
    const nameOf = (one: string) => this.say(puzzle.pieces[one]?.label ?? one);
    const nameOfPlace = (place: string) => {
      const { label } = places[place] ?? {};
      return label === undefined
        ? word('place', { number: Object.keys(places).indexOf(place) + 1 })
        : this.say(label);
    };
    const settled = (one: string) => puzzle.keeps === true && liesRight(puzzle, at, one);
    const hold = (one: string | undefined) => {
      held = one;
      events.hold(one === undefined ? undefined : events.icon(puzzle.pieces[one]?.picture ?? ''));
      turner.hidden = one === undefined || !puzzle.pieces[one]?.turns;
      for (const [other, button] of buttons) button.setAttribute('aria-pressed', String(other === one));
      root.classList.toggle('holding', one !== undefined);
    };
    const move = (next: Lying, one: string) => {
      const before = settled(one);
      const old = at;
      at = next;
      const right = puzzle.keeps && !before && settled(one);
      events.sound((right && sounds?.right) || sounds?.move);
      const { in: place, turn = 0 } = next[one] ?? {};
      const { turns } = puzzle.pieces[one] ?? {};
      this.told.textContent = [
        `${nameOf(one)}: ${place === undefined ? word('looseHere') : nameOfPlace(place)}`,
        ...(turns ? [word('turned', { turn: (turn % turns) + 1, turns })] : []),
        ...(right ? [word('fits')] : []),
      ].join(', ');
      at = old;
      events.arrange(next as Plain);
    };
    const lay = (one: string, place: string | undefined) => {
      hold(undefined);
      if (settled(one) || at[one]?.in === place) return;
      // What is right already is in nobody's way, and stays. So does what can not be taken.
      const fixed = Object.keys(at).filter((other) => settled(other) || puzzle.pieces[other]?.stays);
      const next = layPiece(at, one, place, spare, fixed);
      if (next !== at) move(next, one);
    };
    const turn = (one: string, step = 1) => {
      const { turns } = puzzle.pieces[one] ?? {};
      if (!turns || settled(one)) return;
      const now = at[one] ?? {};
      move({ ...at, [one]: { ...now, turn: ((now.turn ?? 0) + step + turns) % turns } }, one);
    };
    const click = (one: string) => {
      const { stays } = puzzle.pieces[one] ?? {};
      if (held !== undefined && held !== one) {
        const place = at[one]?.in;
        if (place !== undefined) lay(held, place);
        else hold(stays ? undefined : one);
      } else if (stays) turn(one);
      else if (held === one) hold(undefined);
      else if (!settled(one)) hold(one);
    };
    /** Where something is let go: on a place, on a piece that lies in one, or beside all of them. */
    const placeOf = (on: Element | null): string | undefined => {
      const place = on?.closest('[data-place]')?.getAttribute('data-place');
      const piece = on?.closest('[data-piece]')?.getAttribute('data-piece');
      return place ?? (piece ? at[piece]?.in : undefined) ?? undefined;
    };
    const slots = Object.entries(places).map(([place, { x, y, w = 110, h = 110 }]) =>
      placed(
        el('button', {
          type: 'button',
          class: 'place',
          'data-place': place,
          'aria-label': nameOfPlace(place),
          click: () => held !== undefined && lay(held, place),
          pointerenter: () => events.point(places[place]?.label === undefined ? '' : nameOfPlace(place)),
          pointerleave: () => events.point(undefined),
        }),
        x,
        y,
        w,
        h,
      ),
    );
    const buttons = new Map(
      piecesOf(puzzle, this.state as GameState<F>).map((one) => {
        const { picture, w, h, stays } = puzzle.pieces[one] as PieceDef<F>;
        const button = placed(
          el(
            'button',
            {
              type: 'button',
              class: 'piece',
              'data-piece': one,
              click: () => click(one),
              contextmenu: (event: MouseEvent) => {
                event.preventDefault();
                event.stopPropagation();
                turn(one);
              },
              keydown: (event: KeyboardEvent) => {
                if (event.key !== 'Enter' || !event.shiftKey) return;
                event.preventDefault();
                event.stopPropagation();
                turn(one);
              },
              pointerdown: (event: PointerEvent) => {
                if (stays || settled(one)) return;
                dragFrom(
                  event,
                  () => hold(one),
                  (on) => {
                    if (on && root.contains(on)) lay(one, placeOf(on));
                    else hold(undefined);
                  },
                );
              },
              pointerenter: () => events.point(nameOf(one)),
              pointerleave: () => events.point(undefined),
            },
            el('img', { src: events.icon(picture), alt: '', draggable: 'false' }),
          ),
          0,
          0,
          w,
          h,
        );
        return [one, button] as const;
      }),
    );
    const turner = el(
      'button',
      { type: 'button', class: 'main turner', hidden: true, click: () => held !== undefined && turn(held) },
      word('turnIt'),
    );
    const root = el(
      'div',
      {
        class: 'on-table',
        click: ({ target }: MouseEvent) => {
          // Beside everything: it lies loose again.
          if (target === root && held !== undefined) lay(held, undefined);
        },
      },
      ...slots,
      ...buttons.values(),
      turner,
    );
    return {
      root,
      letGo: () => {
        if (held === undefined) return false;
        hold(undefined);
        return true;
      },
      show: (now) => {
        at = now as Lying;
        const among: Record<string, number> = {};
        for (const [one, button] of buttons) {
          const { x = 0, y = 0, turns } = puzzle.pieces[one] as PieceDef<F>;
          const { in: place, turn = 0 } = at[one] ?? {};
          const spot = place === undefined ? undefined : places[place];
          const nth = place === undefined ? 0 : (among[place] ?? 0);
          if (place !== undefined) among[place] = nth + 1;
          // Several in one place lie a little beside each other.
          const aside = spot?.many ? nth * 34 : 0;
          button.style.setProperty('--x', String((spot?.x ?? x) + aside));
          button.style.setProperty('--y', String((spot?.y ?? y) + aside / 3));
          button.style.setProperty('--turn', turns ? `${(360 / turns) * turn}deg` : '0deg');
          button.classList.toggle('lies', place !== undefined);
          button.classList.toggle('right', settled(one));
          button.setAttribute(
            'aria-label',
            [
              nameOf(one),
              ...(place === undefined ? [] : [nameOfPlace(place)]),
              ...(turns ? [word('turned', { turn: (turn % turns) + 1, turns })] : []),
              ...(settled(one) ? [word('fits')] : []),
            ].join(', '),
          );
        }
        if (held !== undefined && settled(held)) hold(undefined);
      },
    };
  }

  // A word

  private drawWord(): Drawn {
    const { puzzle, events, tongue } = this;
    const id = this.open as string;
    const finds = 'finds' in puzzle;
    const label =
      puzzle.tries === undefined ? tongue.word(finds ? 'lookUp' : 'writeIt') : this.say(puzzle.tries);
    /** What can be looked up without writing it. */
    const chips = el('div', { class: 'bank' });
    const offer = () => {
      const { notes = [] } = this.state ?? {};
      const kinds = finds ? (puzzle.offers ?? []) : [];
      const all = notes.filter((one) => kinds.includes(this.notes[one]?.kind ?? ''));
      if (all.length === chips.childElementCount) return;
      chips.replaceChildren(
        ...all.map((one) => {
          const name = this.notes[one]?.label ?? one;
          const source = typeof name === 'function' ? name(this.state as GameState<F>) : name;
          const key = `${id}:${one}`;
          const chip = el(
            'button',
            {
              type: 'button',
              class: this.lookedUp.has(key) ? 'chip tried' : 'chip',
              'data-word': one,
              click: () => {
                this.lookedUp.add(key);
                chip.classList.add('tried');
                events.ready(source);
              },
            },
            ...tongue.write(tongue.say(source)),
          );
          return chip;
        }),
      );
    };
    const input = el('input', {
      type: 'text',
      class: 'letters',
      'aria-label': this.say(puzzle.text ?? puzzle.title),
      autocomplete: 'off',
      autocapitalize: 'none',
      spellcheck: 'false',
      enterkeyhint: 'done',
      maxlength: '60',
    });
    const root = el(
      'form',
      {
        class: 'writes',
        submit: (event: SubmitEvent) => {
          event.preventDefault();
          if (input.value.trim() === '') {
            input.focus();
            return;
          }
          events.ready(inSource(puzzle, input.value, tongue.say, this.state as GameState<F>));
          // The next thing can be looked up at once.
          if (finds) input.value = '';
        },
      },
      input,
      el('button', { type: 'submit', class: 'main ready' }, label),
    );
    return {
      root: finds ? el('div', { class: 'finds' }, root, chips) : root,
      show: (at) => {
        if (finds) offer();
        else if (document.activeElement !== input || input.value === '') input.value = String(at ?? '');
      },
    };
  }

  // To and fro

  private drawTiming({
    ms,
    from,
    to,
    times = 1,
  }: {
    ms: number;
    from: number;
    to: number;
    times?: number;
  }): Drawn {
    const { puzzle, events } = this;
    let hits = 0;
    let time = 0;
    let was = false;
    const mark = el('div', { class: 'mark' });
    const zone = el('div', { class: 'zone' });
    zone.style.left = `${from * 100}%`;
    zone.style.width = `${(to - from) * 100}%`;
    const count = el('p', { class: 'hits', hidden: times < 2 });
    /** Where it is now: there and back again, 0 to 1. */
    const now = () => {
      const part = (time / ms) % 2;
      return part < 1 ? part : 2 - part;
    };
    const stop = () => {
      const at = now();
      if (at < from || at > to) {
        events.ready(hits);
        return;
      }
      if (hits + 1 >= times) events.ready(hits + 1);
      else {
        events.sound(puzzle.sounds?.right);
        this.told.textContent = this.tongue.word('hits', { count: hits + 1, all: times });
        events.arrange(hits + 1);
      }
    };
    const root = el(
      'div',
      { class: 'timing' },
      el('div', { class: 'track', 'aria-hidden': 'true' }, zone, mark),
      count,
      el(
        'button',
        { type: 'button', class: 'main ready', click: stop },
        puzzle.tries === undefined ? this.tongue.word('now') : this.say(puzzle.tries),
      ),
    );
    return {
      root,
      show: (at) => {
        hits = Number(at);
        count.textContent = this.tongue.word('hits', { count: hits, all: times });
      },
      step: (by) => {
        const middle = (from + to) / 2;
        // Without a hurry it waits where it has to be stopped.
        if (events.noHurry() && Math.abs(now() - middle) <= Math.max(by / ms, 0.01)) time = middle * ms;
        else time = (time + by) % (2 * ms);
        const inside = now() >= from && now() <= to;
        // It is heard as well as seen.
        if (inside && !was) events.sound(puzzle.sounds?.move);
        was = inside;
        mark.style.left = `${now() * 100}%`;
        root.classList.toggle('inside', inside);
      },
    };
  }
}

/** Puts something on the table with its middle here, in units of the stage. */
function placed<E extends HTMLElement>(element: E, x: number, y: number, w: number, h: number): E {
  for (const [name, value] of Object.entries({ x, y, w, h }))
    element.style.setProperty(`--${name}`, String(value));
  return element;
}
