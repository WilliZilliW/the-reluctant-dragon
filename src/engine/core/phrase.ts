/**
 * Texts with places in them, and other languages. A text of the game is its own key: `texts` of a language has the
 * same text in that language beside it. A text that is put together from pieces has to be a `phrase`, or nobody can
 * translate it: other languages have another order of words, and other forms of them.
 */

/** What a name looks like in the different places of a sentence. `name` is the ordinary form. */
export type Forms = { name: string } & Record<string, string>;
/** An empty text is not translated yet, and the player sees the one of the game. */
export type Texts = Record<string, string | Forms>;
export type Value = string | number;

const [OPEN, NEXT, SHUT] = ['\u0001', '\u0002', '\u0003'];
const MARKS = new RegExp(`[${OPEN}${NEXT}${SHUT}]`);

/**
 * A text with names or numbers in it. It is an ordinary string for everybody who carries it, and becomes words when it
 * is shown. In braces stands
 * - `{item}`: the value, in the language of the player if it is a name out of the game,
 * - `{item:the}`: a form of the name, out of the table of the language,
 * - `{count|one=a coin|other=# coins}`: what is said depends on the number, or on the value itself. `#` is the value.
 */
export function phrase(template: string, values: Record<string, Value>): string {
  const pieces = Object.entries(values).flatMap(([name, value]) => [
    name,
    typeof value === 'number' ? `#${value}` : `=${value}`,
  ]);
  return OPEN + [template, ...pieces].join(NEXT) + SHUT;
}

type Piece = string | { template: string; values: Record<string, Value> };

/** The pieces of a text: plain words, and phrases. */
function read(text: string): Piece[] {
  const pieces: Piece[] = [];
  let at = 0;
  while (at < text.length) {
    const open = text.indexOf(OPEN, at);
    if (open < 0) break;
    if (open > at) pieces.push(text.slice(at, open));
    // A phrase can have others inside its values.
    const parts = [''];
    let deep = 0;
    let i = open;
    for (; i < text.length; i++) {
      const mark = text[i] as string;
      if (mark === OPEN && deep++ === 0) continue;
      if (mark === SHUT && --deep === 0) break;
      if (mark === NEXT && deep === 1) parts.push('');
      else parts[parts.length - 1] += mark;
    }
    const [template = '', ...rest] = parts;
    const values: Record<string, Value> = {};
    for (let n = 0; n + 1 < rest.length; n += 2) {
      const value = rest[n + 1] as string;
      values[rest[n] as string] = value[0] === '#' ? Number(value.slice(1)) : value.slice(1);
    }
    pieces.push({ template, values });
    at = i + 1;
  }
  if (at < text.length) pieces.push(text.slice(at));
  return pieces;
}

const PLACE = /\{(\w+)(?::(\w+))?((?:\|[^|{}=]+=[^|{}]*)*)\}/g;

/** Puts a text into the words of a language. Without a table it stays in the language in which it was written. */
export function wordsOf(text: string, texts: Texts = {}, language = 'en'): string {
  const translated = (source: string, form?: string): string => {
    const found = texts[source];
    if (!found) return source;
    if (typeof found === 'string') return found;
    return (form === undefined ? undefined : found[form]) || found.name || source;
  };
  const name = (value: Value, form?: string): string => {
    if (typeof value === 'number') return new Intl.NumberFormat(language).format(value);
    return MARKS.test(value) ? wordsOf(value, texts, language) : translated(value, form);
  };
  const choice = (value: Value, choices: string): string => {
    const all = new Map(
      choices
        .slice(1)
        .split('|')
        .map((one): [string, string] => [one.slice(0, one.indexOf('=')), one.slice(one.indexOf('=') + 1)]),
    );
    const kind = typeof value === 'number' ? new Intl.PluralRules(language).select(value) : value;
    return (all.get(String(value)) ?? all.get(kind) ?? all.get('other') ?? '').replaceAll('#', name(value));
  };
  if (!MARKS.test(text)) return translated(text);
  return read(text)
    .map((piece) => {
      if (typeof piece === 'string') return translated(piece);
      return translated(piece.template).replace(PLACE, (_, key: string, form?: string, choices?: string) => {
        const value = piece.values[key];
        if (value === undefined) return '';
        return choices ? choice(value, choices) : name(value, form);
      });
    })
    .join('');
}

/** Every form of a name that the table knows, for somebody who writes it in any of them. */
export function formsOf(name: string, texts: Texts = {}): string[] {
  const found = texts[name];
  if (typeof found !== 'object') return [found || name];
  return [...new Set(Object.values(found).filter((form) => form !== ''))];
}

/** Marks that mean something: *weight*, a new line, and the name of a sign. As many are in every language. */
const SIGNS: [what: string, RegExp][] = [
  ['*', /\*/g],
  ['the new line', /\n/g],
  ['a sign', /<[\w-]+>/g],
];

/** All texts that have to be in the table of a language so that this can be shown: the text itself, and names in it. */
export function keysOf(text: string): string[] {
  if (!MARKS.test(text)) return [text];
  return read(text).flatMap((piece) => {
    if (typeof piece === 'string') return piece.trim() === '' ? [] : [piece];
    const names = Object.values(piece.values).filter((value) => typeof value === 'string' && value !== '');
    return [piece.template, ...(names as string[]).flatMap(keysOf)];
  });
}

/** What is wrong with a table: texts that are not in it, forms that are asked for and not there, places that are lost. */
export function gapsIn(texts: Texts, needed: Iterable<string>): string[] {
  const gaps: string[] = [];
  const names = new Map<string, Set<string>>();
  const places = (template: string) =>
    [...template.matchAll(PLACE)].map(([, name, form]) => ({ name, form }));
  for (const text of needed) {
    for (const key of keysOf(text)) {
      const there = texts[key];
      if (!there) gaps.push(`missing: ${key}`);
      else if (typeof there === 'string')
        for (const [what, sign] of SIGNS)
          if ((key.match(sign)?.length ?? 0) !== (there.match(sign)?.length ?? 0))
            gaps.push(`${what} is not there as often: ${key}`);
    }
    for (const piece of read(text)) {
      if (typeof piece === 'string') continue;
      const found = texts[piece.template];
      if (!found) continue;
      const there = places(typeof found === 'string' ? found : found.name);
      for (const { name } of places(piece.template))
        if (!there.some((place) => place.name === name)) gaps.push(`{${name}} is lost: ${piece.template}`);
      for (const { name = '', form } of there) {
        const value = piece.values[name];
        if (value === undefined) gaps.push(`{${name}} means nothing: ${piece.template}`);
        else if (form && typeof value === 'string' && !MARKS.test(value)) {
          const forms = names.get(value) ?? new Set();
          names.set(value, forms.add(form));
        }
      }
    }
  }
  for (const [name, forms] of names) {
    const found = texts[name];
    for (const form of forms)
      if (found && (typeof found === 'string' || !found[form])) gaps.push(`no form "${form}": ${name}`);
  }
  return [...new Set(gaps)];
}

const STRANGE: Record<string, string> = Object.fromEntries(
  [...'aáeéiíoóuúyýnñcçsšzžgğdđlłrřtťAÁEÉIÍOÓUÚYÝNÑCÇSŠZŽGĞDĐLŁRŘTŤ'].reduce<[string, string][]>(
    (all, letter, i, letters) => {
      if (i % 2 === 0) all.push([letter, letters[i + 1] as string]);
      return all;
    },
    [],
  ),
);

/**
 * A pretended language: strange letters and more of them, in brackets. What does not fit, what has been cut off, and
 * what never went through the table are seen at once, before anybody has translated anything. Short texts grow most.
 */
export function pretend(words: string): string {
  if (words.trim() === '') return words;
  // The names of signs and of gaps in a story are not words.
  const strange = words
    .split(/(<[\w-]+>|\{\w+\})/)
    .map((piece, i) => (i % 2 ? piece : [...piece].map((letter) => STRANGE[letter] ?? letter).join('')))
    .join('');
  const grown = words.length * (words.length < 11 ? 1 : words.length < 30 ? 0.6 : 0.35);
  return `[${strange}${' ~~~~'.repeat(Math.ceil(grown / 5))}]`;
}
