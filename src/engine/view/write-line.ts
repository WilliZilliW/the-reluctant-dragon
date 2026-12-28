import type { Understood } from '../core/typed';
import { el } from './dom';
import type { Tongue } from './tongue';

export interface WriteEvents {
  /** Finds out what is meant. What can be done is done by whoever is asked, and the rest is answered here. */
  write: (text: string) => Understood;
  /** The names of everything that is here. */
  around: () => string[];
  /** The name of a carried thing. */
  nameOf: (item: string) => string;
}

/** A line in which the player writes what to do, as in the first adventures of all. */
export class WriteLine {
  private readonly input = el('input', {
    type: 'text',
    autocomplete: 'off',
    autocapitalize: 'none',
    spellcheck: 'false',
    enterkeyhint: 'go',
    maxlength: '80',
  });
  private readonly answer = el('p', { class: 'answer', role: 'status' });
  readonly root = el('form', { class: 'write-line' }, this.input, this.answer);
  private readonly before: string[] = [];
  private back = 0;
  /** The player writes, and goes on writing when something has been shown. */
  private writing = false;

  constructor(
    private readonly events: WriteEvents,
    private readonly tongue: Tongue,
  ) {
    this.root.addEventListener('submit', (event) => {
      event.preventDefault();
      this.send();
    });
    this.input.addEventListener('focus', () => {
      this.writing = true;
    });
    window.addEventListener('pointerdown', ({ target }) => {
      if (target !== this.input) this.writing = false;
    });
    this.input.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      if (this.before.length === 0) return;
      // What has been written before is there again.
      event.preventDefault();
      event.stopPropagation();
      this.back = Math.min(Math.max(this.back + (event.key === 'ArrowUp' ? 1 : -1), 0), this.before.length);
      this.input.value = this.back === 0 ? '' : (this.before.at(-this.back) ?? '');
    });
  }

  render(): void {
    const { word } = this.tongue;
    this.input.placeholder = word('write');
    this.input.setAttribute('aria-label', word('write'));
    if (this.writing) this.focus();
  }

  focus(): void {
    if (document.activeElement !== this.input) this.input.focus({ preventScroll: true });
  }

  private send(): void {
    const text = this.input.value.trim();
    if (text === '') return;
    if (this.before.at(-1) !== text) this.before.push(text);
    this.back = 0;
    const { word } = this.tongue;
    const { events } = this;
    // The line is empty before anything happens, because the next thing may be written at once.
    this.input.value = '';
    this.answer.textContent = '';
    const meant = events.write(text);
    const list = (names: string[]) => names.join(', ');
    if ('unknown' in meant) {
      this.answer.textContent = word('unknown', { word: meant.unknown });
      // One slip of the pen is mended, and not written again.
      this.input.value = text;
    } else if ('which' in meant) this.answer.textContent = word('whichOne', { things: list(meant.which) });
    else if ('not' in meant) this.answer.textContent = word('notThat', { thing: meant.not });
    else if ('hold' in meant) this.answer.textContent = word('holding', { item: events.nameOf(meant.hold) });
    else if ('around' in meant) this.answer.textContent = word('around', { things: list(events.around()) });
  }
}
