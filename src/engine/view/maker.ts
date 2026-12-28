import type { Lying } from '../core/puzzle';
import { isTried, solutionOf } from '../core/puzzle';
import { hotspotsFor, regionsFor, situation } from '../core/rules';
import type { Action, Area, Flags, FlagValue, GameDef, GameState } from '../core/types';
import type { Floor } from '../core/walk';
import { el, svgEl } from './dom';

/** What the panel for makers sees of a game that is running. */
export interface Making<F extends Flags> {
  def: GameDef<F>;
  stage: HTMLElement;
  sounds: string[];
  cues: string[];
  state: () => GameState<F>;
  /** Shows the game in another state at once. */
  put: (state: GameState<F>) => Promise<void>;
  act: (action: Action) => Promise<void>;
  pretend: (on: boolean) => void;
  sound: (name: string) => void;
  cue: (name: string) => void;
  floor: () => Floor | undefined;
  /** What the engine has drawn itself so far, because the game has no picture of it. */
  drafts: () => ReadonlySet<string>;
  /** The part of the picture that is seen. */
  box: () => { x: number; y: number; w: number; h: number };
}

const STYLE = `
.maker { position: fixed; inset-inline-end: 0; top: 0; z-index: 5; box-sizing: border-box; width: 330px;
  max-height: 100%; overflow: auto; padding: 10px 12px; background: rgb(16 22 30 / 94%); color: #dfe7ee;
  font: 13px/1.45 system-ui, sans-serif; text-align: start; user-select: text; }
.maker.left { inset-inline-end: auto; left: 0; }
.maker summary { padding: 4px 0; font-weight: 600; }
.maker label { display: flex; gap: 8px; align-items: center; min-height: 24px; }
.maker label span { flex: 1; overflow-wrap: anywhere; }
.maker :is(input:not([type="checkbox"]), select) { box-sizing: border-box; width: 150px; padding: 2px 5px;
  background: #0b1016; border: 1px solid #45566a; color: inherit; font: inherit; }
.maker button { padding: 2px 8px; margin: 2px 4px 2px 0; background: #24303d; border: 1px solid #45566a;
  border-radius: 4px; color: inherit; font: inherit; }
.maker p { margin: 4px 0; }
.maker-drawing { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.maker-drawing text { font: 22px system-ui, sans-serif; fill: #fff; paint-order: stroke; stroke: #000; stroke-width: 5px; }
`;

/** What is different from a new game, as it is written in `situations`. */
export function toldAs<F extends Flags>(def: GameDef<F>, state: GameState<F>): Partial<GameState<F>> {
  const plain = situation({ ...def, situations: { new: {} } }, 'new');
  const flags = Object.fromEntries(
    Object.entries(state.flags).filter(([name, value]) => plain.flags[name] !== value),
  );
  const keys = Object.keys(state) as (keyof GameState<F>)[];
  const others = keys.filter(
    (key) =>
      !['flags', 'counts', 'hints', 'had', 'talk'].includes(key) &&
      JSON.stringify(state[key]) !== JSON.stringify(plain[key]),
  );
  return {
    ...Object.fromEntries(others.map((key) => [key, state[key]])),
    ...(Object.keys(flags).length > 0 ? { flags } : {}),
  } as Partial<GameState<F>>;
}

const EYES = { 'in grey': 'grayscale(1)', 'out of focus': 'grayscale(1) blur(8px)' };

const pointsOf = (area: Area): string =>
  'points' in area
    ? area.points.map((p) => p.join()).join(' ')
    : `${area.x},${area.y} ${area.x + area.w},${area.y} ${area.x + area.w},${area.y + area.h} ${area.x},${area.y + area.h}`;

/**
 * A panel for whoever makes the game: goes anywhere, changes any fact, gives anything, begins from a named situation,
 * and shows where everything is. It is only there while the game is being made, and F2 opens it.
 */
export class Maker<F extends Flags> {
  readonly root = el('aside', { class: 'maker', hidden: true });
  private readonly drawing = svgEl('svg', { class: 'maker-drawing', preserveAspectRatio: 'none' });
  private readonly where = el('p');
  private readonly shows = new Set<string>();
  private readonly shut = new Set(['Sounds', 'Shows', 'Without a picture']);

  constructor(private readonly game: Making<F>) {
    document.head.append(el('style', {}, STYLE));
    document.body.append(this.root);
    game.stage.append(this.drawing);
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'F2') {
          event.preventDefault();
          this.root.hidden = !this.root.hidden;
          this.draw();
          return;
        }
        // What is written here is not for the game.
        if (this.root.contains(event.target as Node)) event.stopImmediatePropagation();
      },
      { capture: true },
    );
    window.addEventListener('pointermove', (event) => {
      const { left, top, width, height } = game.stage.getBoundingClientRect();
      const { x, y, w, h } = game.box();
      const at = [x + ((event.clientX - left) / width) * w, y + ((event.clientY - top) / height) * h];
      this.where.textContent = `${game.state().view}, ${game.state().variant}: ${at.map(Math.round).join(', ')}`;
    });
    const step = () => {
      this.follow();
      requestAnimationFrame(step);
    };
    step();
  }

  /** The game has gone on. */
  draw(): void {
    if (this.root.hidden) return;
    // Whoever writes something here goes on writing.
    if (
      this.root.contains(document.activeElement) &&
      document.activeElement?.matches('input:not([type="checkbox"])')
    )
      return;
    const { def, sounds, cues } = this.game;
    const state = this.game.state();
    const { scrollTop } = this.root;
    const change = (changes: Partial<GameState<F>>) =>
      this.game.put({ ...state, talk: null, box: null, puzzle: null, ...changes });
    const button = (label: string, click: () => void) => el('button', { type: 'button', click }, label);
    const views = [
      ...new Set([state.view, ...def.hotspots.map(({ view }) => view), ...Object.keys(def.places ?? {})]),
    ];
    const variants = [...new Set([state.variant, ...def.hotspots.flatMap(({ variants = [] }) => variants)])];
    const choice = (label: string, all: string[], now: string, pick: (one: string) => void) =>
      el(
        'label',
        {},
        el('span', {}, label),
        el(
          'select',
          { 'aria-label': label, change: ({ target }: Event) => pick((target as HTMLSelectElement).value) },
          ...all.map((one) => el('option', { value: one, selected: one === now }, one)),
        ),
      );
    const check = (label: string, on: boolean, change: (on: boolean) => void) =>
      el(
        'label',
        {},
        el('input', {
          type: 'checkbox',
          checked: on,
          name: label,
          change: ({ target }: Event) => change((target as HTMLInputElement).checked),
        }),
        el('span', {}, label),
      );
    const flag = ([name, value]: [string, FlagValue]) => {
      const set = (to: FlagValue) => change({ flags: { ...state.flags, [name]: to } });
      if (typeof value === 'boolean') return check(name, value, set);
      return el(
        'label',
        {},
        el('span', {}, name),
        el('input', {
          type: typeof value === 'number' ? 'number' : 'text',
          name,
          value: String(value),
          change: ({ target }: Event) => {
            const { value: to } = target as HTMLInputElement;
            (target as HTMLInputElement).blur();
            set(typeof value === 'number' ? Number(to) : to);
          },
        }),
      );
    };
    const part = (title: string, ...inside: (Node | false)[]) =>
      inside.length > 0 &&
      el(
        'details',
        {
          open: !this.shut.has(title),
          toggle: ({ target }: Event) => {
            if ((target as HTMLDetailsElement).open) this.shut.delete(title);
            else this.shut.add(title);
          },
        },
        el('summary', {}, title),
        ...inside,
      );
    const open = state.puzzle === null ? undefined : def.puzzles?.[state.puzzle];
    const answer = open && solutionOf(open, state);
    this.root.replaceChildren(
      ...[
        this.where,
        button('To the other side', () => this.root.classList.toggle('left')),
        part(
          'Situations',
          ...Object.keys(def.situations ?? {}).map((name) =>
            button(name, () => this.game.put(situation(def, name))),
          ),
          button('Copy this one', () => this.copy(state)),
        ),
        part(
          'Place',
          choice('view', views, state.view, (view) => change({ view })),
          def.levels !== undefined &&
            choice('level', Object.keys(def.levels), state.level ?? '', (level) => change({ level })),
          variants.length > 1 && choice('variant', variants, state.variant, (variant) => change({ variant })),
        ),
        part('Facts', ...Object.entries(state.flags).map(flag)),
        part(
          'Carried',
          ...Object.keys(def.items).map((item) =>
            check(item, state.items.includes(item), (on) =>
              change({
                items: on ? [...state.items, item] : state.items.filter((one) => one !== item),
                had: [...new Set([...state.had, item])],
              }),
            ),
          ),
        ),
        part(
          'Known',
          ...Object.keys(def.notes ?? {}).map((note) =>
            check(note, state.notes.includes(note), (on) =>
              change({ notes: on ? [...state.notes, note] : state.notes.filter((one) => one !== note) }),
            ),
          ),
          ...Object.keys(def.signs ?? {}).map((sign) =>
            check(`sign ${sign}`, state.signs[sign]?.known === true, (known) =>
              change({ signs: { ...state.signs, [sign]: { ...state.signs[sign], known } } }),
            ),
          ),
        ),
        part(
          'Puzzles',
          ...(open && answer !== undefined
            ? [
                button('Solve this one', () =>
                  this.game.act(
                    isTried(open) ? { type: 'try', at: answer } : { type: 'arrange', at: answer as Lying },
                  ),
                ),
              ]
            : []),
          ...Object.keys(def.puzzles ?? {}).map((puzzle) =>
            button(puzzle, () => {
              // One that has been solved could only be looked at.
              const { [puzzle]: was, ...others } = state.puzzles;
              change({ puzzle, puzzles: was?.done ? others : state.puzzles });
            }),
          ),
        ),
        part(
          'Talks',
          ...Object.entries(def.talks ?? {}).map(([id, { start }]) =>
            button(id, () => change({ talk: { id, node: start } })),
          ),
        ),
        part(
          'Drawn on the picture',
          ...['hotspots', 'floor', 'regions', 'where the hero stands'].map((what) =>
            check(what, this.shows.has(what), (on) => {
              if (on) this.shows.add(what);
              else this.shows.delete(what);
            }),
          ),
          // What matters has to stand out by light and shape, and not only by its colour.
          ...Object.entries(EYES).map(([what, filter]) =>
            check(what, this.eyes === filter, (on) => {
              this.eyes = on ? filter : '';
              const canvas = this.game.stage.querySelector<HTMLElement>('.canvas');
              if (canvas) canvas.style.filter = this.eyes;
              this.draw();
            }),
          ),
          check('pretended language', this.pretends, (on) => {
            this.pretends = on;
            this.game.pretend(on);
          }),
        ),
        part('Without a picture', ...[...this.game.drafts()].sort().map((name) => el('p', {}, name))),
        part('Sounds', ...sounds.map((name) => button(name, () => this.game.sound(name)))),
        part('Shows', ...cues.map((name) => button(name, () => this.game.cue(name)))),
      ].filter((one): one is Exclude<typeof one, false> => one !== false),
    );
    this.root.scrollTop = scrollTop;
  }

  private pretends = false;
  private eyes = '';

  /** For `situations` of the game: what is different here from a new game. */
  private copy(state: GameState<F>): void {
    const text = JSON.stringify(toldAs(this.game.def, state), null, 2);
    console.info(text);
    navigator.clipboard?.writeText(text).catch(() => {});
    this.where.textContent = 'Copied. It is in the console as well.';
  }

  /** Draws outlines on the picture. They follow the camera and whoever walks. */
  private follow(): void {
    const { game, drawing, shows } = this;
    if (this.root.hidden || shows.size === 0) {
      if (drawing.childElementCount > 0) drawing.replaceChildren();
      return;
    }
    const { x, y, w, h } = game.box();
    drawing.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
    const state = game.state();
    const drawn: SVGElement[] = [];
    const outline = (points: string, stroke: string, name?: string) => {
      drawn.push(svgEl('polygon', { points, fill: `${stroke}22`, stroke, 'stroke-width': 3 }));
      const [first = '0,0'] = points.split(' ');
      const [tx = 0, ty = 0] = first.split(',').map(Number);
      if (name === undefined) return;
      const text = svgEl('text', { x: tx + 6, y: ty + 24 });
      text.textContent = name;
      drawn.push(text);
    };
    const floor = game.floor();
    if (shows.has('floor') && floor) {
      outline(floor.area.map((p) => p.join()).join(' '), '#66ccff');
      for (const block of floor.blocks ?? []) outline(block.map((p) => p.join()).join(' '), '#ff8866');
    }
    if (shows.has('regions'))
      for (const region of regionsFor(game.def, state)) outline(pointsOf(region.area), '#cc88ff', region.id);
    const frame = game.stage.getBoundingClientRect();
    for (const spot of hotspotsFor(game.def, state)) {
      if (shows.has('hotspots')) {
        if (spot.on === undefined) outline(pointsOf(spot.area), '#ffdd55', spot.id);
        else {
          // One that follows a figure is wherever it is now.
          const b = game.stage
            .querySelector(`.hotspots [data-id="${CSS.escape(spot.id)}"]`)
            ?.getBoundingClientRect();
          if (b)
            outline(
              pointsOf({
                x: x + ((b.x - frame.x) / frame.width) * w,
                y: y + ((b.y - frame.y) / frame.height) * h,
                w: (b.width / frame.width) * w,
                h: (b.height / frame.height) * h,
              }),
              '#ffdd55',
              spot.id,
            );
        }
      }
      if (shows.has('where the hero stands') && spot.stand) {
        const { x: sx, y: sy } = spot.stand;
        drawn.push(
          svgEl('path', {
            d: `M${sx - 14} ${sy}h28M${sx} ${sy - 14}v28`,
            stroke: '#77ff99',
            'stroke-width': 4,
          }),
        );
        const text = svgEl('text', { x: sx + 16, y: sy + 8 });
        text.textContent = spot.id;
        drawn.push(text);
      }
    }
    drawing.replaceChildren(...drawn);
  }
}
