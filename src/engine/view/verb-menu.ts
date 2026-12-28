import { el } from './dom';

export interface MenuChoice {
  label: string;
  /** Nothing for the sensible thing. */
  verb?: string;
  pick: () => void;
}

/** A small menu beside the cursor with what can be done to one thing. */
export class VerbMenu {
  /** Everything outside the menu puts it away, so nothing behind it can be clicked by mistake. */
  readonly root = el('div', { class: 'verb-menu', hidden: true });
  private readonly list = el('div', { class: 'verbs', role: 'menu' });
  /** What had the keyboard focus before. */
  private before: HTMLElement | SVGElement | null = null;

  constructor() {
    this.root.append(this.list);
    this.root.addEventListener('click', (event) => event.target === this.root && this.close());
    this.root.addEventListener('contextmenu', () => this.close());
    this.root.addEventListener('keydown', (event) => this.key(event));
  }

  get open(): boolean {
    return !this.root.hidden;
  }

  /** The place is in pixels of the stage. The first choice comes under the cursor, so that a double click takes it. */
  show(label: string, choices: MenuChoice[], at: { x: number; y: number }): void {
    this.before = document.activeElement as HTMLElement | SVGElement | null;
    this.list.setAttribute('aria-label', label);
    this.list.replaceChildren(
      ...choices.map(({ label, verb, pick }) =>
        el(
          'button',
          {
            type: 'button',
            role: 'menuitem',
            'data-verb': verb ?? '',
            click: () => {
              this.close();
              pick();
            },
          },
          label,
        ),
      ),
    );
    this.root.hidden = false;
    const { offsetWidth: width, offsetHeight: height } = this.list;
    const { clientWidth, clientHeight } = this.root;
    const first = this.list.firstElementChild as HTMLElement;
    const within = (value: number, most: number) => Math.max(8, Math.min(value, most - 8));
    this.list.style.left = `${within(at.x - Math.min(24, first.offsetWidth / 2), clientWidth - width)}px`;
    this.list.style.top = `${within(at.y - first.offsetHeight / 2, clientHeight - height)}px`;
    first.focus({ preventScroll: true });
  }

  close(): void {
    if (!this.open) return;
    this.root.hidden = true;
    this.before?.focus?.({ preventScroll: true });
  }

  private key(event: KeyboardEvent): void {
    const all = [...this.list.children] as HTMLElement[];
    const at = all.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[event.key];
    // The menu keeps the focus until something is chosen.
    const step = event.key === 'Tab' ? at + (event.shiftKey ? -1 : 1) : to;
    if (step !== undefined) all[(step + all.length) % all.length]?.focus();
    else if (event.key === 'Escape') this.close();
    else if (all[Number(event.key) - 1]) all[Number(event.key) - 1]?.click();
    else return;
    event.preventDefault();
    event.stopPropagation();
  }
}
