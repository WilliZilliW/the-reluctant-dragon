import { describe, expect, it } from 'vitest';
import { gapsIn, keysOf, phrase, pretend, type Texts, wordsOf } from '../core/phrase';

const finnish: Texts = {
  hook: { name: 'koukku', gen: 'koukun', ill: 'koukkuun' },
  well: { name: 'kaivo', gen: 'kaivon', ill: 'kaivoon' },
  'Use {item} on the {on}.': 'Vie {item:gen} {on:ill}.',
  'You have {count|one=a coin|other=# coins}.': 'Sinulla on {count|one=kolikko|other=# kolikkoa}.',
  Yes: 'Kyllä',
};

describe('texts with places in them', () => {
  const use = phrase('Use {item} on the {on}.', { item: 'hook', on: 'well' });

  it('become words, in any order and form', () => {
    expect(wordsOf(use)).toBe('Use hook on the well.');
    expect(wordsOf(use, finnish, 'fi')).toBe('Vie koukun kaivoon.');
    expect(wordsOf('Yes', finnish)).toBe('Kyllä');
    expect(wordsOf('No', finnish)).toBe('No');
  });

  it('depend on numbers, and on values', () => {
    const coins = (count: number) => phrase('You have {count|one=a coin|other=# coins}.', { count });
    expect(wordsOf(coins(1))).toBe('You have a coin.');
    expect(wordsOf(coins(1200))).toBe('You have 1,200 coins.');
    expect(wordsOf(coins(3), finnish, 'fi')).toBe('Sinulla on 3 kolikkoa.');
    const who = (who: string) => wordsOf(phrase('{who|ann=She|ben=He|other=Somebody} left.', { who }));
    expect([who('ann'), who('ben'), who('cat')]).toEqual(['She left.', 'He left.', 'Somebody left.']);
    // Some languages have more forms than one and many.
    const table = { 'n {n|one=|other=}': '{n|one=# kniha|few=# knihy|other=# knih}' };
    const books = (n: number) => wordsOf(phrase('n {n|one=|other=}', { n }), table, 'cs');
    expect([1, 3, 7].map(books)).toEqual(['1 kniha', '3 knihy', '7 knih']);
  });

  it('can be inside each other, and beside plain words', () => {
    const bag = phrase('bag of {what}', { what: 'hook' });
    expect(wordsOf(phrase('Use {item} on the {on}.', { item: bag, on: 'well' }))).toBe(
      'Use bag of hook on the well.',
    );
    expect(wordsOf(`${use} ${use}`)).toBe('Use hook on the well. Use hook on the well.');
  });

  it('leave a brace that means nothing alone, and lose nothing', () => {
    expect(wordsOf('A {strange} text')).toBe('A {strange} text');
    expect(wordsOf(phrase('{a}{b}', { a: '', b: 'x' }))).toBe('x');
  });
});

describe('a table of another language', () => {
  const all = [phrase('Use {item} on the {on}.', { item: 'hook', on: 'well' }), 'Yes'];

  it('is asked for every text and every name', () => {
    expect(all.flatMap(keysOf)).toEqual(['Use {item} on the {on}.', 'hook', 'well', 'Yes']);
    expect(gapsIn(finnish, all)).toEqual([]);
  });

  it('has its mistakes told', () => {
    const { Yes: _, ...rest } = finnish;
    expect(gapsIn({ ...rest, hook: 'koukku' }, all)).toEqual(['missing: Yes', 'no form "gen": hook']);
    expect(gapsIn({ ...finnish, 'Use {item} on the {on}.': 'Vie {itme}.' }, all)).toEqual([
      '{item} is lost: Use {item} on the {on}.',
      '{on} is lost: Use {item} on the {on}.',
      '{itme} means nothing: Use {item} on the {on}.',
    ]);
  });

  it('can be pretended', () => {
    expect(pretend('Use')).toBe('[Úšé ~~~~]');
    expect(pretend('A long text that is longer than it was before.').length).toBeGreaterThan(60);
    expect(pretend('')).toBe('');
  });
});
