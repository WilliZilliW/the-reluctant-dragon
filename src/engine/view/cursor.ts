import { el } from './dom';

const SHAPES: Record<string, string> = {
  idle: '<circle cx="16" cy="16" r="3.5"/>',
  look: '<path d="M3 16c4-7 9-9 13-9s9 2 13 9c-4 7-9 9-13 9s-9-2-13-9z" fill="none"/><circle cx="16" cy="16" r="4"/>',
  act: '<path d="M11 28v-6l-5-6c-1-2 1-3 2-2l4 3V6c0-2 3-2 3 0v8-10c0-2 3-2 3 0v10-9c0-2 3-2 3 0v10-6c0-2 3-2 3 0v11l-3 8z" fill="none"/>',
  go: '<path d="M4 16h22M18 7l9 9-9 9" fill="none"/>',
  next: '<path d="M7 8l9 8 9-8M7 16l9 8 9-8" fill="none"/>',
  back: '<path d="M16 6v20M7 17l9 9 9-9" fill="none"/>',
};

const TURNS: Record<string, number> = { right: 0, down: 90, left: 180, up: 270 };

/**
 * The game draws its own cursor. Besides the look, this allows scenes in which the cursor does not
 * do what the player wants, which a web page cannot do with the real one.
 */
export class Cursor {
  private readonly shape = el('div', { class: 'shape' });
  private readonly label = el('div', { class: 'label' });
  private readonly item = el('img', { class: 'held', alt: '', hidden: true });
  readonly root = el('div', { class: 'cursor', 'aria-hidden': 'true' }, this.shape, this.item, this.label);
  /** The player last used a finger. */
  finger = false;
  private drawn = '';
  private kind = 'idle';
  private way = 'right';
  private name = '';
  private waiting?: string;

  constructor(
    private readonly stage: HTMLElement,
    /** Turns a text into what is shown of it. */
    private readonly write: (text: string) => (Node | string)[] = (text) => [text],
  ) {
    this.set('idle');
    for (const type of ['pointermove', 'pointerdown'] as const)
      window.addEventListener(type, (event) => {
        this.finger = event.pointerType === 'touch';
        this.root.classList.toggle('touch', this.finger);
        this.root.classList.remove('lifted');
        this.root.hidden = false;
        this.move(event.clientX, event.clientY);
      });
    for (const type of ['pointerup', 'pointercancel'] as const)
      window.addEventListener(type, () => this.root.classList.toggle('lifted', this.finger));
    document.documentElement.addEventListener('pointerleave', ({ pointerType }) => {
      // A name stays when the finger is gone.
      if (pointerType !== 'touch') this.root.hidden = true;
    });
  }

  /** Points at something. Without a place the label follows the mouse. */
  set(kind: string, label = '', at?: { x: number; y: number }, way = 'right'): void {
    this.kind = kind;
    this.way = way;
    this.name = label;
    this.draw();
    if (at) {
      const box = this.stage.getBoundingClientRect();
      this.root.hidden = false;
      this.move(box.left + at.x, box.top + at.y);
    }
  }

  /** Shows that a click anywhere moves the text on. The label may be empty. Undefined ends it. */
  wait(label: string | undefined): void {
    this.waiting = label;
    this.draw();
  }

  /** The answer to a click where nothing is: a small ring, so that the player sees that it was heard. */
  ring(x: number, y: number): void {
    const { left, top } = this.stage.getBoundingClientRect();
    const ring = el('div', { class: 'ring', 'aria-hidden': 'true', animationend: () => ring.remove() });
    ring.style.translate = `${x - left}px ${y - top}px`;
    this.stage.append(ring);
  }

  hold(icon: string | undefined): void {
    this.item.hidden = icon === undefined;
    if (icon) this.item.src = icon;
  }

  private draw(): void {
    const kind = this.waiting === undefined ? this.kind : 'next';
    const label = this.waiting ?? this.name;
    if (kind !== this.drawn) {
      this.drawn = kind;
      this.shape.innerHTML = `<svg viewBox="0 0 32 32">${SHAPES[kind] ?? SHAPES.act}</svg>`;
    }
    this.shape.style.rotate = kind === 'go' ? `${TURNS[this.way] ?? 0}deg` : '';
    this.label.replaceChildren(...this.write(label));
    this.label.hidden = label === '';
  }

  private move(x: number, y: number): void {
    this.root.style.transform = `translate(${x}px, ${y}px)`;
    this.root.style.setProperty('--y', `${y}px`);
    this.root.classList.toggle('near-right', x > window.innerWidth * 0.75);
    this.root.classList.toggle('near-left', x < window.innerWidth * 0.25);
    this.root.classList.toggle('near-top', y < 90);
  }
}
