import { el } from './dom';
import { dragFrom } from './drag';
import { type CarriedItem, nameOf } from './inventory-bar';
import type { Tongue } from './tongue';

export interface ContainerEvents {
  take: (item: string) => void;
  look: (item: string) => void;
  shut: () => void;
  /** A thing is on the way out of it, or no longer. */
  drag: (item: CarriedItem | undefined) => void;
  point: (label: string | undefined) => void;
}

/** What is in an open container. A click takes something out, and a click on a carried thing puts it in. */
export class ContainerBox {
  readonly root = el('div', { class: 'container-box', role: 'dialog', hidden: true });
  private readonly close = el('button', { type: 'button', class: 'close' }, '×');
  /** The place of the keyboard in it. */
  private place = 0;

  constructor(
    private readonly events: ContainerEvents,
    private readonly tongue: Tongue,
  ) {
    this.close.addEventListener('click', events.shut);
  }

  render(label: string | undefined, items: CarriedItem[], byKeyboard: boolean): void {
    const all = [...this.root.querySelectorAll('button')];
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    if (at >= 0) this.place = at;
    if (label === undefined) this.place = 0;
    this.root.hidden = label === undefined;
    if (label === undefined) return;
    const { say, word } = this.tongue;
    this.root.setAttribute('aria-label', say(label));
    this.close.setAttribute('aria-label', word('close'));
    this.root.replaceChildren(
      el('h2', {}, say(label)),
      el(
        'div',
        { class: 'row' },
        ...items.map((item) => this.button(item)),
        items.length === 0 && el('p', { class: 'help' }, word('empty')),
      ),
      this.close,
    );
    const now = [...this.root.querySelectorAll('button')];
    if (byKeyboard) now[Math.min(this.place, now.length - 1)]?.focus({ preventScroll: true });
  }

  private button(item: CarriedItem): HTMLElement {
    const label = this.tongue.word('takeOut', { item: item.name });
    return el(
      'button',
      {
        type: 'button',
        class: 'item',
        'data-id': item.id,
        'aria-label': nameOf(item, this.tongue),
        click: () => this.events.take(item.id),
        contextmenu: (event: MouseEvent) => {
          event.preventDefault();
          event.stopPropagation();
          this.events.look(item.id);
        },
        keydown: (event: KeyboardEvent) => {
          if (event.key !== 'Enter' || !event.shiftKey) return;
          event.preventDefault();
          event.stopPropagation();
          this.events.look(item.id);
        },
        pointerdown: (event: PointerEvent) =>
          dragFrom(
            event,
            () => this.events.drag(item),
            (on) => {
              this.events.drag(undefined);
              // Anywhere outside it is out of it.
              if (on && !this.root.contains(on)) this.events.take(item.id);
            },
          ),
        pointerenter: () => this.events.point(label),
        pointerleave: () => this.events.point(undefined),
      },
      el('img', { src: item.icon, alt: '', draggable: 'false' }),
      item.count > 1 && el('span', { class: 'count', 'aria-hidden': 'true' }, String(item.count)),
    );
  }
}
