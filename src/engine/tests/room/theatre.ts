import { phrase, type Texts } from '../../core/phrase';
import type { GameDef } from '../../core/types';

/**
 * A stage with people who talk, a loft above it, something to read and something to earn. Shows what the engine can do
 * with words and sounds. Nothing here is from any real game. `npm run dev` and /tests/room/theatre.html opens it.
 *
 * Behind the address: `?text=head`, `bottom` or `none` for another place of the lines, `?pretend` for the pretended
 * language, `?full` for a browser with no room for saves.
 */
export type TheatreFlags = { coins: number; piping: boolean; late: boolean; shown: boolean; read: boolean };

const box = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
/** Something that is counted is a phrase, so that every language has its own way of saying it. */
export const coins = (count: number): string =>
  phrase('You have {count|0=no coins|one=one coin|other=# coins}.', { count });

export const theatre: GameDef<TheatreFlags> = {
  id: 'test-theatre',
  version: 1,
  start: () => ({
    view: 'stage',
    variant: 'evening',
    flags: { coins: 0, piping: false, late: false, shown: false, read: false },
    items: ['mask'],
  }),
  marksTried: true,
  saysAnswers: true,
  items: {
    mask: { name: 'mask', look: (t) => t.say('It laughs on one side and weeps on the other.') },
  },
  verbs: {
    look: { label: 'Look at', other: (t, { label }) => t.say(phrase('A {thing}.', { thing: label })) },
  },
  over: ({ flags }) => flags.shown,
  hotspots: [
    {
      id: 'teller',
      view: 'stage',
      on: 'teller',
      area: box(-70, -340, 140, 350),
      stand: { x: 760, y: 900 },
      label: 'Teller',
      kind: 'act',
      person: true,
      click: (t) => t.talk('teller'),
      use: { mask: (t) => t.say({ speaker: 'Teller', mood: 'glad', text: 'My other face!' }) },
    },
    {
      id: 'piper',
      view: 'stage',
      on: 'piper',
      area: box(-70, -340, 140, 350),
      stand: { x: 1250, y: 900 },
      label: 'Piper',
      kind: 'act',
      person: true,
      click: (t) => {
        t.set({ piping: !t.state.flags.piping });
        t.say({ speaker: 'Piper', text: t.state.flags.piping ? 'Faster, then.' : 'Slowly again.' });
      },
    },
    {
      id: 'book',
      view: 'stage',
      area: box(180, 560, 180, 130),
      stand: { x: 270, y: 830 },
      label: 'book',
      kind: 'look',
      click: (t) => {
        t.cue('rustle');
        t.read('book');
        t.set({ read: true });
        t.say('The last page is missing.');
      },
    },
    {
      id: 'box',
      view: 'stage',
      area: box(900, 520, 150, 120),
      stand: { x: 975, y: 840 },
      label: 'box for coins',
      kind: 'act',
      click: (t) => {
        t.set({ coins: Math.min(t.state.flags.coins + 1, 3) });
        t.say({ text: coins(t.state.flags.coins), sound: 'clink' });
      },
    },
    {
      id: 'curtain',
      view: 'stage',
      area: box(1560, 260, 260, 520),
      stand: { x: 1660, y: 850 },
      label: 'curtain',
      kind: 'act',
      click: (t) => {
        t.tell('The curtain goes up.');
        t.say({ speaker: 'Teller', text: 'Once there was a king who could not sleep.' });
        t.cue('thunder');
        t.go({ view: 'loft' });
        t.say({ speaker: 'Teller', text: 'He looked for the noise everywhere.' }, 'I do that every night.');
        t.cue('thunder');
        t.go({ view: 'stage' });
        t.set({ shown: true });
        t.say({ speaker: 'Teller', text: 'And that was the end of him.' }, 'Is that all?');
      },
    },
    {
      id: 'ladder',
      view: 'stage',
      area: box(560, 180, 120, 480),
      stand: { x: 620, y: 830 },
      label: 'ladder',
      kind: 'go',
      way: 'up',
      click: (t) => t.go({ view: 'loft' }),
    },
    {
      id: 'down',
      view: 'loft',
      area: box(860, 700, 200, 240),
      label: 'way down',
      kind: 'go',
      way: 'down',
      click: (t) => t.go({ view: 'stage' }),
    },
  ],
  talks: {
    teller: {
      start: 'hello',
      nodes: {
        hello: {
          lines: ({ flags }) => [
            { speaker: 'Teller', text: flags.shown ? 'You again.' : 'Do you want to hear a story?' },
          ],
          options: [
            {
              text: 'What is your name?',
              once: 'ever',
              id: 'name',
              stay: true,
              run: (t) => t.say({ speaker: 'Teller', mood: 'glad', text: 'I have *four* of them.' }),
            },
            { text: 'About the king.', into: 'king', once: 'talk' },
            { text: 'Quick, a riddle!', next: 'riddle' },
            { text: 'Not now.', lines: ['Perhaps later.'] },
          ],
        },
        riddle: {
          lines: [{ speaker: 'Teller', mood: 'cross', text: 'What has a neck and no head?' }],
          silence: { ms: 2500, run: (t) => t.set({ late: true }), next: 'late' },
          options: [{ text: 'A bottle.', next: 'right' }],
        },
        late: { lines: [{ speaker: 'Teller', text: 'Too slow. It is a bottle.' }] },
        right: { lines: [{ speaker: 'Teller', mood: 'glad', text: 'Somebody told you.' }] },
      },
    },
    king: {
      start: 'why',
      nodes: {
        why: {
          lines: [{ speaker: 'Teller', text: 'Which of his sorrows?' }],
          options: [
            { text: 'The crown.', stay: true, run: (t) => t.say({ speaker: 'Teller', text: 'Too small.' }) },
            { text: 'Something else.' },
          ],
        },
      },
    },
  },
  papers: {
    book: {
      title: 'The king who could not sleep',
      kind: 'play',
      pages: [
        'A play in three acts.\nFor four actors, one of them asleep.',
        { picture: 'mask', shows: 'A mask', text: 'The king wears this in the second act.' },
        ({ flags }) => (flags.shown ? 'Somebody has written: *it was the piper.*' : ''),
      ],
    },
  },
  rewards: {
    mask: { title: 'Reader', text: 'Open the book.', when: ({ flags }) => flags.read },
    late: { title: 'Speechless', text: 'Say nothing.', secret: true, when: ({ flags }) => flags.late },
  },
  hints: [
    {
      id: 'curtain',
      title: 'What do I do here?',
      open: () => true,
      solved: ({ flags }) => flags.shown,
      lines: ['Every play begins with something.', 'Touch the curtain.'],
    },
  ],
  useAnything: (t, item, { label }) =>
    t.say(phrase('The {item} does nothing to the {place}.', { item, place: label as string })),
};

export const FINNISH: Texts = {
  'You have {count|0=no coins|one=one coin|other=# coins}.':
    'Sinulla {count|0=ei ole kolikoita|one=on kolikko|other=on # kolikkoa}.',
  mask: { name: 'naamio', gen: 'naamion' },
  'It laughs on one side and weeps on the other.': 'Se nauraa yhdeltä puolelta ja itkee toiselta.',
  'Look at': 'Katso',
  'A {thing}.': '{thing}.',
  Teller: { name: 'Kertoja', all: 'kertojalle', gen: 'kertojan' },
  Piper: { name: 'Pillipiipari', all: 'pillipiiparille' },
  book: { name: 'kirja', all: 'kirjalle' },
  'box for coins': { name: 'kolikkolaatikko', all: 'kolikkolaatikolle' },
  curtain: { name: 'esirippu', all: 'esiripulle' },
  ladder: { name: 'tikkaat', all: 'tikkaille' },
  'way down': { name: 'tie alas', all: 'tielle alas' },
  'My other face!': 'Toiset kasvoni!',
  'Faster, then.': 'Nopeammin sitten.',
  'Slowly again.': 'Taas hitaasti.',
  'The last page is missing.': 'Viimeinen sivu puuttuu.',
  'The curtain goes up.': 'Esirippu nousee.',
  'Once there was a king who could not sleep.': 'Olipa kerran kuningas, joka ei saanut unta.',
  'He looked for the noise everywhere.': 'Hän etsi melua joka paikasta.',
  'I do that every night.': 'Teen niin joka yö.',
  'And that was the end of him.': 'Ja se oli hänen loppunsa.',
  'Is that all?': 'Siinäkö kaikki?',
  'Do you want to hear a story?': 'Haluatko kuulla tarinan?',
  'You again.': 'Sinä taas.',
  'What is your name?': 'Mikä sinun nimesi on?',
  'I have *four* of them.': 'Minulla on niitä *neljä*.',
  'About the king.': 'Kuninkaasta.',
  'Quick, a riddle!': 'Äkkiä arvoitus!',
  'Not now.': 'Ei nyt.',
  'Perhaps later.': 'Ehkä myöhemmin.',
  'What has a neck and no head?': 'Millä on kaula mutta ei päätä?',
  'A bottle.': 'Pullolla.',
  'Too slow. It is a bottle.': 'Liian hidasta. Se on pullo.',
  'Somebody told you.': 'Joku kertoi sinulle.',
  'Which of his sorrows?': 'Mistä hänen suruistaan?',
  'The crown.': 'Kruunusta.',
  'Too small.': 'Liian pieni.',
  'Something else.': 'Jostain muusta.',
  'The king who could not sleep': 'Kuningas, joka ei saanut unta',
  'A play in three acts.\nFor four actors, one of them asleep.':
    'Kolminäytöksinen näytelmä.\nNeljälle näyttelijälle, joista yksi nukkuu.',
  'A mask': 'Naamio',
  'The king wears this in the second act.': 'Kuningas käyttää tätä toisessa näytöksessä.',
  'Somebody has written: *it was the piper.*': 'Joku on kirjoittanut: *se oli pillipiipari.*',
  Reader: 'Lukija',
  'Open the book.': 'Avaa kirja.',
  Speechless: 'Sanaton',
  'Say nothing.': 'Älä sano mitään.',
  'What do I do here?': 'Mitä teen täällä?',
  'Every play begins with something.': 'Jokainen näytelmä alkaa jostakin.',
  'Touch the curtain.': 'Koske esirippuun.',
  'The {item} does nothing to the {place}.': '{item:gen} vaikutus {place:all}: ei mitään.',
};
