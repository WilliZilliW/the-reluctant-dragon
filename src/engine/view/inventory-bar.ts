import type { Flags, GameDef, GameState } from '../core/types';
import { el, keyed } from './dom';
import { dragFrom } from './drag';
import type { Tongue } from './tongue';

/** The picture of a carried thing. It may depend on what has been done to the thing. */
export type Icon<F extends Flags> = string | ((state: Readonly<GameState<F>>) => string);

export interface CarriedItem {
  id: string;
  name: string;
  icon: string;
  blocked: boolean;
  count: number;
}

export function carriedItems<F extends Flags>(
  def: GameDef<F>,
  state: Readonly<GameState<F>>,
  icons: Record<string, Icon<F>>,
): CarriedItem[] {
  return state.items.flatMap((id) => {
    const item = def.items[id];
    if (!item) return [];
    const icon = icons[id] ?? '';
    return {
      id,
      name: typeof item.name === 'function' ? item.name(state) : item.name,
      icon: typeof icon === 'function' ? icon(state) : icon,
      blocked: item.blocked?.(state) !== undefined,
      count: state.amounts[id] ?? 1,
    };
  });
}

/** The name of a carried thing, and how many there are. */
export const nameOf = ({ name, count }: CarriedItem, { say, word }: Tongue): string =>
  count > 1 ? word('amount', { item: name, count }) : say(name);

export interface InventoryEvents {
  hold: (item: CarriedItem | undefined) => void;
  look: (id: string) => void;
  /** The right button, or what stands for it. The place is in pixels of the window. */
  other: (id: string, at: { x: number; y: number }) => void;
  /** Whether two things are meant to be used on each other. */
  fits: (item: string, on: string) => boolean;
  combine: (item: string, on: string) => void;
  /** The thing in the hand has been let go over this. */
  letGo: (on: Element | null) => void;
  /** What stands beside the cursor. With a name alone, that of the thing comes with it. */
  point: (label: string | undefined, name?: string) => void;
  /** What a click means now instead of taking the thing in the hand, if anything. */
  instead: (id: string) => (() => void) | undefined;
}

/** A movement that began then, and is not to begin again. */
const goingOn = (since: number): string => `animation-delay: ${Math.round(since - performance.now())}ms`;

/**
 * Click an item to hold it, click it again to look at it. A click on another one uses the two on each other if they are
 * meant for that, and takes the other one in the hand if they are not. A thing can also be dragged where it is to be
 * used. Let go anywhere else, it goes back into the pocket.
 */
export class InventoryBar {
  private readonly row = el('div', { class: 'row' });
  private readonly before: HTMLButtonElement;
  private readonly after: HTMLButtonElement;
  readonly root: HTMLElement;
  private items: CarriedItem[] = [];
  /** The first one in sight, when there are more than fit. */
  private first = 0;
  /** What has come in or changed, and when: the bar is made anew all the time, and a movement goes on in the next one. */
  private readonly news = new Map<string, { how: 'new' | 'changed'; since: number }>();
  held: CarriedItem | undefined;
  private dragging = false;

  constructor(
    private readonly events: InventoryEvents,
    private readonly tongue: Tongue,
    /** How many fit in sight. */
    private readonly room: number,
  ) {
    const arrow = (label: 'moreBefore' | 'moreAfter', step: number) =>
      el('button', {
        type: 'button',
        class: `more-items ${step < 0 ? 'before' : 'after'}`,
        hidden: true,
        click: () => this.scroll(step * (this.room - 1)),
        pointerenter: () => this.events.point(this.tongue.word(label)),
        pointerleave: () => this.events.point(undefined),
      });
    this.before = arrow('moreBefore', -1);
    this.after = arrow('moreAfter', 1);
    this.root = el(
      'div',
      {
        class: 'inventory',
        role: 'toolbar',
        wheel: (event: WheelEvent) => this.scroll(Math.sign(event.deltaY || event.deltaX)),
      },
      this.before,
      this.row,
      this.after,
    );
  }

  render(items: CarriedItem[]): void {
    const { word } = this.tongue;
    this.root.setAttribute('aria-label', word('carried'));
    this.before.setAttribute('aria-label', word('moreBefore'));
    this.after.setAttribute('aria-label', word('moreAfter'));
    const old = new Map(this.items.map((item) => [item.id, item]));
    // Something new comes in, and something that has another picture than before draws the eye to it.
    let fresh: string | undefined;
    for (const { id, icon, count } of items) {
      const last = old.get(id);
      if (last?.icon === icon && last.count === count) continue;
      this.news.set(id, { how: last ? 'changed' : 'new', since: performance.now() });
      fresh = id;
    }
    this.items = items;
    if (fresh !== undefined && old.size > 0) this.show(items.findIndex((i) => i.id === fresh));
    this.draw();
    if (this.held && !items.some((i) => i.id === this.held?.id && !i.blocked)) this.hold(undefined);
  }

  /** Brings a thing into sight. */
  private show(at: number): void {
    this.first = Math.min(Math.max(this.first, at - this.room + 1), at);
  }

  private scroll(step: number): void {
    const before = this.first;
    this.first += step;
    this.draw();
    if (this.first !== before) this.events.point(undefined);
  }

  private draw(): void {
    const { items, room } = this;
    const last = Math.max(items.length - room, 0);
    this.first = Math.min(Math.max(this.first, 0), last);
    for (const [arrow, any] of [
      [this.before, this.first > 0],
      [this.after, this.first < last],
    ] as const) {
      arrow.hidden = last === 0;
      // An arrow that leads nowhere stays in its place, so that the things do not jump.
      arrow.setAttribute('aria-disabled', String(!any));
    }
    this.row.replaceChildren(...items.slice(this.first, this.first + room).map((item) => this.button(item)));
    this.root.classList.toggle('empty', items.length === 0);
  }

  private button(item: CarriedItem): HTMLElement {
    const news = this.news.get(item.id);
    return el(
      'button',
      {
        type: 'button',
        class: `item${item.blocked ? ' blocked' : ''}${news ? ` ${news.how}` : ''}`,
        style: news ? goingOn(news.since) : '',
        'data-id': item.id,
        'aria-label': nameOf(item, this.tongue),
        'aria-pressed': String(this.held?.id === item.id),
        click: () => this.pick(item),
        contextmenu: (event: MouseEvent) => {
          event.preventDefault();
          event.stopPropagation();
          this.other(item, event);
        },
        keydown: (event: KeyboardEvent) => {
          if (event.key !== 'Enter' || !event.shiftKey) return;
          event.preventDefault();
          event.stopPropagation();
          this.other(item, event);
        },
        pointerdown: (event: PointerEvent) => this.press(item, event),
        pointerenter: () => this.events.point(...this.labelFor(item)),
        pointerleave: () => this.events.point(undefined),
      },
      el('img', { src: item.icon, alt: '', draggable: 'false' }),
      item.count > 1 && el('span', { class: 'count', 'aria-hidden': 'true' }, String(item.count)),
    );
  }

  hold(item: CarriedItem | undefined): void {
    this.held = item;
    for (const button of this.row.children) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-id') === item?.id));
    }
    this.events.hold(item);
  }

  private labelFor({ id, name }: CarriedItem): [label: string, name?: string] {
    const { held } = this;
    const { say, word } = this.tongue;
    if (held?.id === id && !this.dragging) return [word('lookAt', { item: name })];
    if (held && held.id !== id && this.events.fits(held.id, id))
      return [word('useOn', { item: held.name, on: name })];
    return [say(name), name];
  }

  private pick(item: CarriedItem): void {
    const { held } = this;
    const instead = this.events.instead(item.id);
    if (instead) instead();
    else if (held && this.events.fits(held.id, item.id)) {
      this.hold(undefined);
      this.events.combine(held.id, item.id);
    } else if (item.blocked || held?.id === item.id) {
      this.hold(undefined);
      this.events.look(item.id);
    } else {
      this.hold(item);
    }
  }

  /** The right button puts back what is in the hand. With an empty hand it asks what else can be done with a thing. */
  private other(item: CarriedItem, event: MouseEvent | KeyboardEvent): void {
    if (this.held) {
      this.hold(undefined);
      return;
    }
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const mouse = 'clientX' in event && (event.clientX !== 0 || event.clientY !== 0);
    this.events.other(
      item.id,
      mouse ? { x: event.clientX, y: event.clientY } : { x: box.x + box.width / 2, y: box.y },
    );
  }

  private press(item: CarriedItem, down: PointerEvent): void {
    if (item.blocked) return;
    dragFrom(
      down,
      () => {
        this.dragging = true;
        this.hold(item);
      },
      (on) => {
        this.dragging = false;
        this.drop(on);
      },
    );
  }

  /** The keyboard was on one of the things before something happened. */
  private place?: { id: string; at: number };

  keepPlace(): void {
    const { activeElement } = document;
    const at = [...this.row.children].indexOf(activeElement as Element);
    const id = activeElement?.getAttribute('data-id');
    this.place = at >= 0 && id && keyed(activeElement) ? { id, at } : undefined;
  }

  /** The bar has been made anew. The keyboard goes on from the same thing, or from what took its place. */
  backToPlace(): void {
    if (!this.place) return;
    const { id, at } = this.place;
    this.place = undefined;
    const all = [...this.row.children] as HTMLElement[];
    const same = all.find((button) => button.getAttribute('data-id') === id);
    (same ?? all[Math.min(at, all.length - 1)])?.focus({ preventScroll: true });
  }

  private drop(on: Element | null): void {
    const { held } = this;
    if (!held) return;
    const id = on?.closest('.item')?.getAttribute('data-id');
    if (id === undefined || id === null) this.events.letGo(on);
    else if (this.events.fits(held.id, id)) {
      this.hold(undefined);
      this.events.combine(held.id, id);
      return;
    }
    // Whatever it was used on has it by now. Otherwise it goes back.
    if (this.held) this.hold(undefined);
  }
}
