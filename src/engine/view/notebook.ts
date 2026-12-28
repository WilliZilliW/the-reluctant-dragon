import type { Line } from '../core/types';
import { el } from './dom';
import { dragFrom } from './drag';
import type { Tongue } from './tongue';

export interface NoteCard {
  id: string;
  label: string;
  text?: string;
  /** The address of its picture. */
  picture?: string;
  /** Nobody has looked at it yet. */
  fresh: boolean;
}

export interface SignCard {
  id: string;
  /** What it looks like. */
  shows: string;
  guess: string;
  /** What it means, once that is certain. */
  means?: string;
}

export interface NotebookContents {
  title: string;
  /** Notes that stand together, in the language of the player. */
  groups: { title?: string; notes: NoteCard[] }[];
  signs: SignCard[];
  /** Something can follow from two notes. */
  concludes: boolean;
}

export interface NotebookEvents {
  contents: () => NotebookContents;
  /** Puts two notes together. Gives what is said about it, or nothing if nothing follows. */
  conclude: (one: string, other: string) => Line[] | undefined;
  guess: (sign: string, text: string) => void;
  /** What is in the hand of the player: the address of its picture. */
  hold: (icon: string | undefined) => void;
}

/** What the player has found out. Two notes that belong together are chosen one after the other, or one is dragged. */
export class Notebook {
  private chosen?: string;
  /** What was said last about two notes. */
  private lines: Line[] = [];
  private refused = false;

  constructor(
    private readonly events: NotebookEvents,
    private readonly tongue: Tongue,
    private readonly redraw: () => void,
  ) {}

  draw(): HTMLElement {
    const { tongue, chosen } = this;
    const { say, word, write } = tongue;
    const { title, groups, signs, concludes } = this.events.contents();
    const names = new Map(groups.flatMap(({ notes }) => notes.map(({ id, label }) => [id, label] as const)));
    if (chosen !== undefined && !names.has(chosen)) this.chosen = undefined;
    const card = ({ id, label, text, picture, fresh }: NoteCard) => {
      const inside = [
        picture !== undefined && el('img', { src: picture, alt: '', draggable: 'false' }),
        el('span', {}, el('b', {}, ...write(label)), text !== undefined && el('small', {}, ...write(text))),
      ];
      const kind = `note${fresh ? ' fresh' : ''}`;
      if (!concludes) return el('li', {}, el('div', { class: kind, 'data-note': id }, ...inside));
      return el(
        'li',
        {},
        el(
          'button',
          {
            type: 'button',
            class: kind,
            'data-note': id,
            'aria-pressed': String(id === this.chosen),
            click: () => this.choose(id),
            pointerdown: (event: PointerEvent) =>
              dragFrom(
                event,
                () => this.events.hold(picture),
                (on) => {
                  this.events.hold(undefined);
                  const other = on?.closest('[data-note]')?.getAttribute('data-note');
                  if (other && other !== id) this.join(id, other);
                },
              ),
          },
          ...inside,
        ),
      );
    };
    const now = this.chosen === undefined ? undefined : names.get(this.chosen);
    const told = this.lines.map(({ speaker, text }) =>
      el('p', {}, speaker !== undefined && el('b', {}, `${say(speaker)}: `), ...write(say(text))),
    );
    return el(
      'div',
      { class: 'sheet notebook' },
      el('h2', {}, title),
      ...groups.flatMap(({ title: name, notes }) => [
        name !== undefined && el('h3', {}, name),
        el('ul', { class: 'notes' }, ...notes.map(card)),
      ]),
      concludes &&
        el(
          'div',
          { class: `follows${this.refused ? ' refused' : ''}`, role: 'status' },
          ...(told.length > 0 && now === undefined
            ? told
            : [
                el(
                  'p',
                  { class: 'help' },
                  ...write(
                    this.refused
                      ? word('nothingFollows')
                      : now === undefined
                        ? word('putTogether')
                        : word('andWhat', { note: now }),
                  ),
                ),
              ]),
        ),
      signs.length > 0 && el('h3', {}, word('signs')),
      signs.some(({ means }) => means === undefined) && el('p', { class: 'help' }, word('signsHelp')),
      signs.length > 0 && el('ul', { class: 'signs' }, ...signs.map((sign) => this.sign(sign))),
    );
  }

  private sign({ id, shows, guess, means }: SignCard): HTMLElement {
    const { tongue, events } = this;
    const input = el('input', {
      type: 'text',
      name: `sign-${id}`,
      'aria-label': tongue.word('guessOf', { sign: shows }),
      autocomplete: 'off',
      spellcheck: 'false',
      maxlength: '30',
      change: () => events.guess(id, input.value),
      keydown: ({ key }: KeyboardEvent) => key === 'Enter' && input.blur(),
    });
    input.value = guess;
    const picture = tongue.sign?.(id)?.picture ?? '';
    return el(
      'li',
      { class: means === undefined ? 'sign-card' : 'sign-card known', 'data-sign': id },
      el('img', { src: picture, alt: shows, draggable: 'false' }),
      means === undefined ? input : el('span', {}, means),
    );
  }

  private choose(id: string): void {
    if (this.chosen === undefined) this.show({ chosen: id });
    else if (this.chosen === id) this.show({});
    else this.join(this.chosen, id);
  }

  private join(one: string, other: string): void {
    const lines = this.events.conclude(one, other);
    this.show({ lines, refused: lines === undefined });
  }

  private show({
    chosen,
    lines = [],
    refused = false,
  }: {
    chosen?: string;
    lines?: Line[];
    refused?: boolean;
  }) {
    this.chosen = chosen;
    this.lines = lines;
    this.refused = refused;
    const on = document.activeElement?.closest('[data-note]')?.getAttribute('data-note');
    this.redraw();
    // The page has been made anew. The keyboard stays where it was.
    if (on)
      document
        .querySelector<HTMLElement>(`.notebook [data-note="${CSS.escape(on)}"]`)
        ?.focus({ preventScroll: true });
  }
}
