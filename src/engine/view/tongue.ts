import { splitSigns } from '../core/notes';
import { formsOf, phrase, pretend, type Texts, type Value, wordsOf } from '../core/phrase';
import { el, spoken } from './dom';
import { WORDS, type Words } from './words';

/** A language in which the game can be played. */
export interface Language {
  /** Its tag, for example `en`, `fi` or `pt-BR`. */
  id: string;
  /** What those who speak it call it. */
  name: string;
  /** The words of the engine in it. Those that are missing are looked for in `texts`, and stay as they are. */
  words?: Partial<Words>;
  /** The table of the texts of the game, or where to get it. The language in which the game is written has none. */
  texts?: Texts | (() => Promise<Texts>);
  /**
   * A variant of another language of the game, by its tag: `pt-BR` of `pt`, a dialect, or plain words for whoever finds
   * long sentences hard. It needs only what is different, and takes the rest from there.
   */
  like?: string;
}

/** A sign as the player knows it now. */
export interface Sign {
  /** The address of its picture. */
  picture: string;
  /** What it looks like, and what it means as far as that is known. For those who can not see it. */
  label: string;
  /** What stands below it: the guess of the player, or what it means. */
  below: string;
  known: boolean;
}

/** The languages that are written from right to left. */
const LEFTWARDS = new Set([
  'ar',
  'arc',
  'dv',
  'fa',
  'ha',
  'he',
  'khw',
  'ks',
  'ku',
  'ps',
  'sd',
  'ug',
  'ur',
  'yi',
]);

/** Puts everything that is shown into the language of the player. */
export class Tongue {
  id = 'en';
  /** Everything in strange letters and longer than it is, to find what does not fit or can not be translated. */
  pretended = false;
  /** The signs of the game, by their names. Only in a game that has some. */
  sign?: (id: string) => Sign | undefined;
  private words: Words;
  private texts: Texts = {};
  private readonly tables = new Map<string, Promise<Texts>>();
  private asked = 0;

  constructor(
    private readonly own: Partial<Words> = {},
    readonly all: Language[] = [],
  ) {
    this.words = { ...WORDS, ...own };
    const [first] = all;
    if (first) this.id = first.id;
  }

  /** The language that fits: the one that has been chosen, or one that the browser says the player reads. */
  best(chosen: string, reads: readonly string[] = []): Language | undefined {
    const wanted = [chosen, ...reads].filter((tag) => tag !== '');
    for (const tag of wanted) {
      const parts = tag.toLowerCase().split('-');
      // The very same one, then the language of which it is a variant, and at last another variant of it.
      for (let n = parts.length; n > 0; n--) {
        const same = this.all.find(({ id }) => id.toLowerCase() === parts.slice(0, n).join('-'));
        if (same) return same;
      }
      const near = this.all.find(({ id }) => id.toLowerCase().split('-')[0] === parts[0]);
      if (near) return near;
    }
    return this.all[0];
  }

  /** Takes a language into use. If its table can not be loaded, everything stays as it is and an error comes. */
  async use(language: Language): Promise<void> {
    const { id } = language;
    const asked = ++this.asked;
    // What is said in no variant comes from the language that it is one of.
    const all = this.under(language).reverse();
    const tables = await Promise.all(all.map((one) => this.tableOf(one)));
    // The player may have chosen another one while this was on its way.
    if (asked !== this.asked) return;
    this.id = id;
    this.texts = Object.assign({}, ...tables.map(said));
    this.words = Object.assign({}, WORDS, this.own, ...all.map(({ words }) => words));
    // What the game says in its own way is said so in every language in which it has been translated.
    for (const key of Object.keys(this.own) as (keyof Words)[]) {
      const own = this.own[key];
      if (own && this.texts[own]) this.words[key] = own;
    }
  }

  /** The language, the one that it is a variant of, and so on. */
  private under(language: Language): Language[] {
    const chain = [language];
    for (;;) {
      const like = chain.at(-1)?.like;
      const next = this.all.find((one) => one.id === like && !chain.includes(one));
      if (!next) return chain;
      chain.push(next);
    }
  }

  /** It is asked for once. If it did not come, the next try asks again. */
  private tableOf({ id, texts = {} }: Language): Promise<Texts> {
    const known = this.tables.get(id);
    if (known) return known;
    const table = typeof texts === 'function' ? texts() : Promise.resolve(texts);
    this.tables.set(id, table);
    table.catch(() => this.tables.delete(id));
    return table;
  }

  get leftwards(): boolean {
    return LEFTWARDS.has(this.id.toLowerCase().split('-')[0] as string);
  }

  /** A text of the game, as it is shown. */
  readonly say = (text: string): string => {
    const shown = wordsOf(text, this.texts, this.id);
    return this.pretended ? pretend(shown) : shown;
  };

  /** A name in the form that a place in a sentence needs. Without it, as it is. */
  readonly form = (name: string, form?: string): string => {
    const found = this.texts[name];
    const shown = (form && typeof found === 'object' && found[form]) || wordsOf(name, this.texts, this.id);
    return this.pretended ? pretend(shown) : shown;
  };

  /** Every form in which the player may write the name of a thing. */
  readonly forms = (name: string): string[] => formsOf(name, this.texts);

  /** What `say` or `word` has given, ready for the page: *this* with more weight, and signs as pictures. */
  readonly write = (text: string): (Node | string)[] => {
    const { sign } = this;
    if (!sign || !text.includes('<')) return spoken(text);
    return spoken(text).flatMap((piece) => {
      const inside = splitSigns(
        typeof piece === 'string' ? piece : (piece.textContent ?? ''),
        (id) => !!sign(id),
      )
        .map((part, i) => (i % 2 ? drawn(sign(part) as Sign, part) : part))
        .filter((part) => part !== '');
      return typeof piece === 'string' ? inside : [el('em', {}, ...inside)];
    });
  };

  /** The same for a place that can hold only letters. */
  readonly plain = (text: string): string => {
    const { sign } = this;
    if (!sign || !text.includes('<')) return text;
    return splitSigns(text, (id) => !!sign(id))
      .map((part, i) => (i % 2 ? `[${sign(part)?.label}]` : part))
      .join('');
  };

  /** Words of the engine, with names out of the game or numbers in their places. */
  readonly word = (name: keyof Words, values: Record<string, Value> = {}): string =>
    this.say(phrase(this.words[name], values));
}

/** What is not translated yet is empty, and must not hide what stands in the language below. */
const said = (texts: Texts): Texts =>
  Object.fromEntries(Object.entries(texts).filter(([, text]) => text !== ''));

const drawn = ({ picture, label, below, known }: Sign, id: string): HTMLElement =>
  el(
    'span',
    { class: known ? 'sign known' : 'sign', role: 'img', 'aria-label': label, 'data-sign': id },
    el('img', { src: picture, alt: '', draggable: 'false' }),
    below !== '' && el('small', {}, below),
  );
