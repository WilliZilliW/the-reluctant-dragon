import { describe, expect, it } from 'vitest';
import { formsOf, gapsIn, type Texts, wordsOf } from '../core/phrase';
import { review } from '../core/review';
import { newGame } from '../core/rules';
import { type Entry, filledFrom, readingOf, scriptOf, tableOf, untranslated } from '../core/texts';
import { understand } from '../core/typed';
import type { GameDef } from '../core/types';
import { type Language, Tongue } from '../view/tongue';
import { WORDS, type Words } from '../view/words';
import { FI } from '../view/words-fi';
import { FINNISH, theatre } from './room/theatre';

const placesIn = (text: string) => [...text.matchAll(/\{(\w+)/g)].map(([, key]) => key).sort();

describe('the words of the engine in another language', () => {
  const keys = Object.keys(WORDS) as (keyof Words)[];

  it('are all there, with every name in its place', () => {
    expect(Object.keys(FI).sort()).toEqual([...keys].sort());
    for (const key of keys) expect([key, placesIn(FI[key])]).toEqual([key, placesIn(WORDS[key])]);
  });

  it('are not left in English', () => {
    const same = keys.filter(
      (key) => FI[key] === WORDS[key] && /\p{L}{2}/u.test(FI[key].replace(/\{.*?\}/g, '')),
    );
    expect(same).toEqual([]);
  });
});

describe('a variant of a language', () => {
  const finnish: Texts = { Yes: 'Kyllä', No: 'Ei', lamp: { name: 'lamppu', all: 'lampulle' } };
  const languages: Language[] = [
    { id: 'en', name: 'English' },
    {
      id: 'fi',
      name: 'Suomi',
      words: { settings: 'Asetukset', back: 'Takaisin' },
      texts: async () => finnish,
    },
    { id: 'fi-x', name: 'Murre', like: 'fi', words: { back: 'Poies' }, texts: { Yes: 'Joo', No: '' } },
  ];

  it('needs only what is different in it', async () => {
    const tongue = new Tongue({ start: 'Off we go' }, languages);
    await tongue.use(languages[2] as Language);
    expect(['Yes', 'No', 'lamp'].map((text) => tongue.say(text))).toEqual(['Joo', 'Ei', 'lamppu']);
    expect([tongue.word('back'), tongue.word('settings'), tongue.word('start')]).toEqual([
      'Poies',
      'Asetukset',
      'Off we go',
    ]);
  });

  it('keeps the way in which the game says something, when that is translated', async () => {
    const own = { firstHint: 'Ask the parrot', answer: 'Shake the parrot' };
    const fi: Language = {
      id: 'fi',
      name: 'Suomi',
      words: FI,
      texts: { 'Ask the parrot': 'Kysy papukaijalta', 'Shake the parrot': '' },
    };
    const tongue = new Tongue(own, [{ id: 'en', name: 'English' }, fi]);
    await tongue.use(fi);
    expect([tongue.word('firstHint'), tongue.word('answer'), tongue.word('nextHint')]).toEqual([
      'Kysy papukaijalta',
      FI.answer,
      FI.nextHint,
    ]);
  });

  it('is chosen by itself only for whoever reads that one', () => {
    const tongue = new Tongue({}, [
      { id: 'en', name: 'English' },
      { id: 'pt-BR', name: 'Português (Brasil)', like: 'pt' },
      { id: 'pt', name: 'Português' },
      { id: 'fi-simple', name: 'Selkosuomi' },
    ]);
    const best = (...reads: string[]) => tongue.best('', reads)?.id;
    expect(['pt-BR', 'pt-PT', 'pt', 'PT-br', 'fi-FI', 'sv'].map((tag) => best(tag))).toEqual([
      'pt-BR',
      'pt',
      'pt',
      'pt-BR',
      'fi-simple',
      'en',
    ]);
    expect(best('sv-FI', 'pt-AO')).toBe('pt');
  });

  it('may be named wrongly, or go round in a ring, without harm', async () => {
    const ring: Language[] = [
      { id: 'a', name: 'A', like: 'b', texts: { Yes: 'a' } },
      { id: 'b', name: 'B', like: 'a', texts: { No: 'b' } },
      { id: 'c', name: 'C', like: 'nowhere', texts: { Yes: 'c' } },
    ];
    const tongue = new Tongue({}, ring);
    await tongue.use(ring[0] as Language);
    expect([tongue.say('Yes'), tongue.say('No')]).toEqual(['a', 'b']);
    await tongue.use(ring[2] as Language);
    expect([tongue.say('Yes'), tongue.say('No')]).toEqual(['c', 'No']);
  });

  it('asks again for a table that did not come', async () => {
    let tries = 0;
    const slow: Language = {
      id: 'fi',
      name: 'Suomi',
      texts: async () => {
        tries += 1;
        if (tries === 1) throw new Error('No connection');
        return finnish;
      },
    };
    const tongue = new Tongue({}, [{ id: 'en', name: 'English' }, slow]);
    await expect(tongue.use(slow)).rejects.toThrow('No connection');
    await tongue.use(slow);
    expect([tongue.say('Yes'), tries]).toEqual(['Kyllä', 2]);
  });
});

describe('a table that is not finished', () => {
  it('shows the text of the game where it is empty, and tells it', () => {
    expect(wordsOf('Yes', { Yes: '' })).toBe('Yes');
    expect(wordsOf('lamp', { lamp: { name: '', all: 'lampulle' } })).toBe('lamp');
    expect(gapsIn({ Yes: '' }, ['Yes'])).toEqual(['missing: Yes']);
  });

  it('has to have as many marks as the text of the game', () => {
    expect(gapsIn({ 'It is *mine*.': 'Se on minun.' }, ['It is *mine*.'])).toEqual([
      '* is not there as often: It is *mine*.',
    ]);
    expect(gapsIn({ 'one\ntwo': 'yksi\nkaksi' }, ['one\ntwo'])).toEqual([]);
    expect(gapsIn({ 'one\ntwo': 'yksi kaksi' }, ['one\ntwo'])).toHaveLength(1);
    expect(gapsIn({ 'Look: <sun>': 'Katso' }, ['Look: <sun>'])).toHaveLength(1);
  });
});

describe('what is heard only sometimes', () => {
  type Few = { asked: boolean };
  const small: GameDef<Few> = {
    id: 'small',
    version: 1,
    start: () => ({ view: 'room', variant: '', flags: { asked: false }, items: [] }),
    opening: (turn) => turn.say('It begins.'),
    items: {},
    notes: {
      hay: { label: 'hay', kind: 'words' },
      rain: { label: 'rain', kind: 'words' },
    },
    puzzles: {
      verse: {
        title: 'A verse',
        story: ['I lie in {bed}.'],
        gaps: { bed: { label: 'what one lies in', kinds: ['words'] } },
        answer: { bed: 'hay' },
        tries: 'Read it',
        wrong: (turn, _, at) =>
          turn.say((at as { bed?: string }).bed === 'rain' ? 'In the rain? No.' : 'There is a gap in it.'),
        solved: (turn) => turn.set({ asked: true }),
      },
    },
    hotspots: [
      {
        id: 'dog',
        view: 'room',
        label: 'dog',
        kind: 'look',
        area: { x: 0, y: 0, w: 100, h: 100 },
        click: (turn) =>
          turn.vary('dog', ['Woof.', { speaker: 'Dog', text: 'Woof, I said.' }, ['A yawn.', 'A long one.']]),
      },
      {
        id: 'book',
        view: 'room',
        label: 'book',
        kind: 'act',
        area: { x: 200, y: 0, w: 100, h: 100 },
        when: ({ flags }) => !flags.asked,
        click: (turn) => {
          turn.note('hay', 'rain');
          turn.puzzle('verse');
        },
      },
    ],
    hints: [],
    useAnything: (turn) => turn.say('No.'),
    over: ({ flags }) => flags.asked,
  };
  const { entries, needed } = scriptOf(small);
  const texts = entries.map(({ text }) => text);

  it('is in the script as well', () => {
    for (const text of ['It begins.', 'Woof.', 'Woof, I said.', 'A yawn.', 'A long one.', 'Dog'])
      expect(texts).toContain(text);
    for (const text of ['In the rain? No.', 'There is a gap in it.', 'I lie in {bed}.'])
      expect(texts).toContain(text);
    expect(entries.find(({ text }) => text === 'Woof, I said.')).toMatchObject({
      at: 'room, dog',
      who: 'Dog',
    });
  });

  it('is heard by the review', () => {
    expect(review(small, undefined, { longest: 12 }).long.join()).toContain('Woof, I said.');
  });

  it('has the forms of the words that a gap asks for checked', () => {
    const table: Texts = Object.fromEntries(texts.map((text) => [text, text.toUpperCase()]));
    const but = (more: Texts) =>
      untranslated({ ...table, 'I lie in {bed}.': 'Makaan {bed:ine}.', ...more }, needed);
    const [hay, rain] = [
      { name: 'heinät', ine: 'heinissä' },
      { name: 'sade', ine: 'sateessa' },
    ];
    expect(but({ hay, rain })).toEqual([]);
    expect(but({ hay, rain: 'sade' })).toEqual(['no form "ine": rain']);
    expect(but({ hay, rain, 'I lie in {bed}.': 'Makaan.' })).toEqual(['{bed} is lost: I lie in {bed}.']);
  });
});

describe('the script of a game', () => {
  const { entries, needed } = scriptOf(theatre, {
    title: 'Test theatre',
    warnings: ['Somebody shouts.'],
    goals: () => [{ text: 'See the play', steps: [{ text: 'Buy a ticket' }] }],
    ending: () => ({ title: 'So it ends' }),
    sounds: { crowd: { words: 'The crowd murmurs' }, quiet: {} },
    credits: [{ heading: 'Story', lines: ['1741', 'Somebody'] }],
  });
  const texts = entries.map(({ text }) => text);

  it('has everything that is said, seen or heard, each of them once', () => {
    for (const text of [
      'Test theatre',
      'Somebody shouts.',
      'See the play',
      'Buy a ticket',
      'The crowd murmurs',
      'Somebody',
    ])
      expect(texts).toContain(text);
    expect(new Set(texts).size).toBe(texts.length);
    // A number alone is the same everywhere.
    expect(texts).not.toContain('1741');
    // Nothing that the table of the test room has is left out by the script.
    expect(Object.keys(FINNISH).filter((text) => !texts.includes(text))).toEqual([]);
  });

  it('tells where a text is met and who says it', () => {
    const story = entries.find(({ text }) => text === 'Do you want to hear a story?');
    expect(story).toMatchObject({ at: 'stage, teller', who: 'Teller' });
    expect(entries.find(({ text }) => text === 'What is your name?')).toMatchObject({ who: 'an answer' });
  });

  it('becomes a table that keeps what is translated', () => {
    const before: Texts = {
      ...FINNISH,
      'Do you want to hear a long story?': 'Pitkä tarina?',
      'Long gone and lost.': 'Poissa.',
    };
    delete before['Do you want to hear a story?'];
    const table = tableOf(entries, before, { from: '../../core/phrase' });
    expect(table).toContain("import type { Texts } from '../../core/phrase';");
    expect(table).toContain('"Teller": ');
    // A text that was changed is empty, and what it was stands above it.
    expect(table).toMatch(
      /It was "Do you want to hear a long story\?", and that is "Pitkä tarina\?"\n.*story\?": "",/,
    );
    expect(table).toContain('"Long gone and lost.": "Poissa."');
    expect(tableOf(entries, before, { clean: true })).not.toContain('Long gone');
    // It says the same when it is read again.
    const read = new Function(
      `return ${table.slice(table.indexOf('= {') + 2).replace(/;\s*$/, '')}`,
    )() as Texts;
    expect(
      tableOf(entries, read, { from: '../../core/phrase' })
        .split('\n')
        .filter((l) => !l.includes('// It was')),
    ).toEqual(table.split('\n').filter((l) => !l.includes('// It was')));
    expect(untranslated(read, needed)).toContain('missing: Do you want to hear a story?');
  });
});

describe('a table that is written and read by itself', () => {
  const script: Entry[] = [
    { text: 'A lamp.', at: 'yard, lamp' },
    { text: 'No.\nNever.', at: 'yard, lamp', who: 'Ann', about: 'stone' },
    { text: '= is a sign', at: 'yard, lamp', about: 'stone' },
    { text: 'the lamp', at: 'names' },
  ];
  const table: Texts = {
    'A lamp.': '"Lamppu", sanoo hän.',
    'No.\nNever.': 'Ei.\nEi ikinä.',
    'the lamp': { name: 'lamppu', all: 'lampulle' },
  };

  it('has a line for each text, with who says it and about what', () => {
    expect(readingOf(script, table)).toBe(
      [
        '## yard, lamp',
        JSON.stringify('"Lamppu", sanoo hän.'),
        '// Ann, about stone',
        'Ei.\\nEi ikinä.',
        '// about stone',
        '= = is a sign',
        '',
        '## names',
        '{"name":"lamppu","all":"lampulle"}',
        '',
      ].join('\n'),
    );
  });

  it('comes back the same', () => {
    expect(filledFrom(script, readingOf(script, table))).toEqual(table);
    expect(filledFrom(script, '## names\nlyhty', table)).toEqual({ ...table, 'the lamp': 'lyhty' });
  });

  it('does not take lines that would move everything after them', () => {
    expect(() => filledFrom(script, '## yard, lamp\nLamppu.\n')).toThrow('has 3 texts, and here are 1 lines');
    expect(() => filledFrom(script, '## gate\nPortti.\n')).toThrow('no place "gate"');
    expect(() => filledFrom(script, 'Lamppu.')).toThrow('below no place');
  });
});

describe('what is written in another language', () => {
  it('names a thing in any of its forms', () => {
    const table: Texts = { ...FINNISH, Teller: { name: 'Kertoja', all: 'kertojalle', gen: 'kertojaa' } };
    expect(formsOf('Teller', table)).toEqual(['Kertoja', 'kertojalle', 'kertojaa']);
    expect(formsOf('Nobody', table)).toEqual(['Nobody']);
    const lexicon = {
      look: FI.typeLook,
      take: FI.typeTake,
      go: FI.typeGo,
      use: FI.typeUse,
      act: FI.typeAct,
      skip: FI.typeSkip,
    };
    const { state } = newGame(theatre);
    const say = (text: string) => wordsOf(text, table, 'fi');
    const meant = (text: string) =>
      understand(theatre, state, text, lexicon, say, (name) => formsOf(name, table));
    expect(meant('puhuttele kertojaa')).toEqual({ action: { type: 'click', hotspot: 'teller' } });
    expect(meant('puhu kertojalle')).toEqual({ action: { type: 'click', hotspot: 'teller' } });
  });
});
