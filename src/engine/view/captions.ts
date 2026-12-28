import type { Line } from '../core/types';
import { el, keyed, spoken } from './dom';

/** Milliseconds in which a second click still belongs to the first one, so that it does not skip what nobody has read. */
export const SAME_CLICK = 350;

/** Milliseconds that are enough to read a text without hurry, also for someone who reads a foreign language. */
export const readingTime = (text: string): number => 1500 + 65 * text.length;

/**
 * Where a line is written. `box` is a dark box low in the picture, with a portrait if the speaker has one. `head` is over
 * the head of the speaker, and low in the picture for somebody who is not in sight. `bottom` is low in the picture
 * without a box, like the subtitles of a film. `column` is a narrow page at the edge of the picture, on which the earlier
 * lines stay above the new one, for games with much to read. `none` is for a game without words: only the picture of the line is seen,
 * and the text is there for those who can not see it.
 */
export type TextPlace = 'box' | 'head' | 'bottom' | 'column' | 'none';

/** A line that is ready to be shown, in the language of the player. */
export interface Shown {
  line: Line;
  place: TextPlace;
  /** The colour of the speaker, for the name or for the whole text. */
  colour?: string;
  portrait?: string;
  /** What the line shows besides its words. */
  picture?: string;
  /** Where the head of the speaker is, in pixels of the stage. Asked for in every frame. */
  head?: () => { x: number; y: number } | undefined;
  /** When it goes on by itself, in milliseconds. Never without this. */
  ms?: number;
  /** It is only heard, because the player does not want to read what is said aloud. */
  silent?: boolean;
}

/** What somebody can be asked about, or shown, besides the answers. */
export interface Topics {
  kind: 'ask' | 'present';
  /** What stands above them: "Ask about". */
  label: string;
  /** `label` is as it is written on them, and in a game without words only for those who can not see the picture. */
  all: { id: string; label: string; picture?: string; tried: boolean }[];
  pick: (id: string) => void;
}

/** So many subjects are in sight without being asked for. */
const IN_SIGHT = 6;
/** Lines that stay in the column. */
const EARLIER = 60;

/** Spoken lines, choices in a conversation and descriptions of sounds. */
export class Captions {
  private readonly speaker = el('span', { class: 'speaker' });
  private readonly text = el('span', { class: 'text' });
  private readonly more = el('span', { class: 'more', 'aria-hidden': 'true' });
  private readonly portrait = el('img', { class: 'portrait', alt: '', hidden: true });
  private readonly picture = el('img', { class: 'shows', alt: '', hidden: true });
  private readonly options = el('div', { class: 'options' });
  private readonly topics = el('div', { class: 'topics' });
  /** The lines before this one, where they stay in sight. */
  private readonly earlier = el('div', { class: 'earlier' });
  /** Which subjects the player has folded away or taken out. */
  private readonly folds = new Map<string, boolean>();
  /** The subject that was chosen last, so that the keyboard goes on from there. */
  private last?: string;
  private readonly line = el(
    'div',
    { class: 'line', 'aria-live': 'polite', hidden: true, click: () => this.close() },
    this.portrait,
    el('div', {}, this.picture, this.speaker, this.text, this.more),
  );
  private readonly sound = el('div', { class: 'sound', 'aria-live': 'polite', hidden: true });
  private readonly clock = el('div', { class: 'time-left', 'aria-hidden': 'true', hidden: true });
  readonly root = el(
    'div',
    { class: 'captions' },
    this.earlier,
    this.sound,
    this.line,
    this.clock,
    this.options,
    this.topics,
  );
  private next?: () => void;
  private readTimer = 0;
  private since = 0;
  private lasts = 0;
  private head?: Shown['head'];
  /** The line that is seen now, as it will stand in the column when the next one comes. */
  private was?: HTMLElement;
  private soundTimer = 0;
  private soundSince = 0;
  soundsOn = true;

  constructor(
    /** Turns a text in the language of the player into what is shown of it. */
    private readonly write: (text: string) => (Node | string)[] = spoken,
  ) {}

  /** Shows a line and waits until the player moves on, or until its time is over. */
  say(shown: Shown): Promise<void> {
    this.put(shown, true);
    return new Promise((done) => {
      this.next = done;
      if (shown.ms !== undefined) this.goOnLater(shown.ms);
    });
  }

  /** Shows a line without waiting. It stays until something replaces it. */
  leave(shown: Shown): void {
    this.put(shown, false);
  }

  /** Returns true if a line was waiting for the player. */
  advance(): boolean {
    const next = this.next;
    this.next = undefined;
    window.clearTimeout(this.readTimer);
    if (!next) return false;
    this.more.hidden = true;
    this.line.classList.remove('waits');
    next();
    return true;
  }

  /** Somebody who reads at an ordinary speed is not at the end of the last line yet. */
  get reading(): boolean {
    return !this.line.hidden && performance.now() - this.since < this.lasts;
  }

  get waiting(): boolean {
    return this.next !== undefined;
  }

  /** Makes room for the next action. A sound that has just been described stays readable. */
  clear(): void {
    this.line.hidden = true;
    this.head = undefined;
    if (performance.now() - this.soundSince > 2000) this.sound.hidden = true;
  }

  /** Shows the answers, and below them what can be asked about and shown. Nothing of it ends the choice. */
  choose(
    options: string[],
    pick: (index: number) => void,
    tried: boolean[] = [],
    topics: Topics[] = [],
    wordless = false,
  ): void {
    this.options.replaceChildren(
      ...options.map((text, i) =>
        el(
          'button',
          {
            type: 'button',
            class: tried[i] ? 'tried' : '',
            click: () => {
              this.last = undefined;
              pick(i);
            },
          },
          ...this.write(text),
        ),
      ),
    );
    this.offer(
      topics.filter(({ all }) => all.length > 0),
      wordless,
    );
    if (options.length > 0) this.more.hidden = true;
    this.timeLeft(undefined);
    const first = this.options.firstElementChild ?? this.topics.querySelector('summary');
    // Whoever goes through the subjects with keys goes on from the one that was the last.
    const again = this.last && this.topics.querySelector(`[data-topic="${CSS.escape(this.last)}"]`);
    ((again || first) as HTMLElement | null)?.focus({ preventScroll: true });
    this.earlier.scrollTop = this.earlier.scrollHeight;
  }

  private offer(topics: Topics[], wordless: boolean): void {
    const before = new Map(
      [...this.topics.querySelectorAll('.chips')].map((chips) => [chips.className, chips.scrollTop]),
    );
    this.topics.replaceChildren(
      ...topics.map(({ kind, label, all, pick }) =>
        el(
          'details',
          {
            class: `topic-${kind}`,
            open: this.folds.get(kind) ?? all.length <= IN_SIGHT,
            toggle: ({ target }: Event) => {
              const { open } = target as HTMLDetailsElement;
              // It also tells about how it was drawn.
              if (open !== (this.folds.get(kind) ?? all.length <= IN_SIGHT)) this.folds.set(kind, open);
            },
          },
          el('summary', {}, label),
          el(
            'div',
            { class: `chips of-${kind}` },
            ...all.map(({ id, label: name, picture, tried }) => {
              const only = wordless && picture !== undefined;
              const button = el(
                'button',
                {
                  type: 'button',
                  class: tried ? 'chip tried' : 'chip',
                  'data-topic': `${kind}:${id}`,
                  click: () => {
                    this.last = keyed(button) ? `${kind}:${id}` : undefined;
                    pick(id);
                  },
                },
                picture !== undefined && el('img', { src: picture, alt: only ? name : '' }),
                !only && el('span', {}, ...this.write(name)),
              );
              return button;
            }),
          ),
        ),
      ),
    );
    for (const chips of this.topics.querySelectorAll('.chips'))
      chips.scrollTop = before.get(chips.className) ?? 0;
  }

  /** What the player has said belongs to what stands in the column. */
  answered(text: string): void {
    if (!this.inColumn) return;
    if (this.was) this.remember(this.was);
    this.was = undefined;
    this.remember(el('p', { class: 'you' }, ...this.write(text)));
  }

  private get inColumn(): boolean {
    return this.root.classList.contains('in-column');
  }

  private remember(line: HTMLElement): void {
    this.earlier.append(line);
    while (this.earlier.childElementCount > EARLIER) this.earlier.firstElementChild?.remove();
    this.earlier.scrollTop = this.earlier.scrollHeight;
  }

  /** Another game begins, and nothing has been said in it yet. */
  forget(): void {
    this.earlier.replaceChildren();
    this.folds.clear();
    this.was = undefined;
  }

  /** How much is left of the time for an answer, 1 to 0. Nothing is seen when there is no hurry. */
  timeLeft(part: number | undefined): void {
    this.clock.hidden = part === undefined;
    if (part !== undefined) this.clock.style.setProperty('--left', String(Math.max(part, 0)));
  }

  /** Describes a sound, for players who cannot hear it. */
  describe(text: string, ms = 3500): void {
    if (!this.soundsOn) return;
    window.clearTimeout(this.soundTimer);
    this.sound.textContent = `[${text}]`;
    this.sound.hidden = false;
    this.soundSince = performance.now();
    this.soundTimer = window.setTimeout(() => {
      this.sound.hidden = true;
    }, ms);
  }

  /** What is written over a head goes where the head goes. */
  step(): void {
    if (!this.head || this.line.hidden) return;
    const { line, root } = this;
    const { clientWidth: width, clientHeight: height } = root;
    const at = this.head();
    // Nobody speaks from outside the picture. Then it stands where the text of others does.
    const seen = at !== undefined && at.x >= 0 && at.x <= width && at.y <= height;
    line.classList.toggle('at-head', seen);
    line.classList.toggle('at-bottom', !seen);
    if (!seen) {
      line.style.transform = '';
      return;
    }
    const half = line.offsetWidth / 2 + 8;
    const x = Math.min(Math.max(at.x, half), Math.max(width - half, half));
    // The answers never cover what they answer.
    const { offsetTop, offsetLeft, offsetWidth, hidden } = this.options;
    const beside = hidden || x + half < offsetLeft || x - half > offsetLeft + offsetWidth;
    const lowest = beside ? at.y - 10 : Math.min(at.y - 10, offsetTop - 8);
    line.style.transform = `translate(${x}px, ${Math.max(lowest, line.offsetHeight + 8)}px) translate(-50%, -100%)`;
  }

  /** The last line has nothing after it. A click on it puts it away. */
  private close(): void {
    if (this.next || performance.now() - this.since < SAME_CLICK) return;
    this.line.hidden = true;
  }

  private goOnLater(ms: number): void {
    this.readTimer = window.setTimeout(() => {
      // Nobody reads a page that is not on the screen.
      if (document.hidden)
        document.addEventListener('visibilitychange', () => this.next && this.goOnLater(ms), { once: true });
      else this.advance();
    }, ms);
  }

  private put(shown: Shown, waits: boolean): void {
    const { line, place, colour, portrait, picture, head, silent } = shown;
    this.since = performance.now();
    this.lasts = shown.ms ?? readingTime(line.text);
    if (this.was && place === 'column') this.remember(this.was);
    this.was = undefined;
    this.speaker.textContent = line.speaker ?? '';
    this.speaker.hidden = !line.speaker;
    this.text.replaceChildren(...this.write(line.text));
    this.root.classList.toggle('in-column', place === 'column');
    if (place === 'column')
      this.was = el(
        'p',
        colour ? { style: `--speaker: ${colour}` } : {},
        !!line.speaker && el('span', { class: 'speaker' }, line.speaker),
        ...this.write(line.text),
      );
    for (const [image, source] of [
      [this.portrait, place === 'box' && !line.apart ? portrait : undefined],
      [this.picture, picture],
    ] as const) {
      image.hidden = !source;
      if (source && image.getAttribute('src') !== source) image.src = source;
    }
    this.more.hidden = !waits;
    const { classList, style } = this.line;
    for (const other of ['box', 'head', 'bottom', 'column', 'none'] as const)
      classList.toggle(
        `at-${other}`,
        other === place && (!line.apart || place === 'none' || place === 'column'),
      );
    classList.toggle('waits', waits);
    classList.toggle('apart', line.apart === true && place !== 'column');
    classList.toggle('silent', silent === true);
    style.transform = '';
    if (colour) style.setProperty('--speaker', colour);
    else style.removeProperty('--speaker');
    this.line.hidden = false;
    this.head = place === 'head' && !line.apart ? (head ?? (() => undefined)) : undefined;
    this.step();
    // It comes out of the dark. With several in a row the change of text has to show.
    if (line.apart && place !== 'column')
      this.line.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
  }
}
