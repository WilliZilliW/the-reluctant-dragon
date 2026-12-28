import { play, type TextPlace } from '../../play';
import { type Paint, plainLook } from '../../view/look';
import '../../engine.css';
import { FI } from '../../view/words-fi';
import { FINNISH, theatre } from './theatre';
import { babble, thud, tone, tune } from './tones';
import { turning } from './yard-puppet';

const rect =
  (colour: string, x: number, y: number, w: number, h: number): Paint =>
  (ctx) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
  };

const icon = (inside: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none" stroke="#ddd" stroke-width="3">${inside}</svg>`,
  )}`;
const portrait = (coat: string, mouth: string) =>
  icon(
    `<rect width="40" height="40" fill="#2c2430" stroke="none"/><circle cx="20" cy="16" r="9" fill="#e8c39a" stroke="none"/><path d="M4 40c0-20 32-20 32 0" fill="${coat}" stroke="none"/><path d="${mouth}" stroke="#311" stroke-width="1.6"/>`,
  );
const MOUTHS: Record<string, string> = { glad: 'M15 18q5 5 10 0', cross: 'M15 21q5-5 10 0' };

const query = new URLSearchParams(location.search);
const COVER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><rect width="16" height="9" fill="#ffe9a8"/><circle cx="4" cy="5" r="3" fill="#d0503a"/></svg>',
)}`;
const puppets = {
  ada: turning('#a04a3a', '#e8c39a'),
  teller: turning('#3b5a86', '#d9b48c'),
  piper: turning('#4a7a3f', '#d9b48c'),
};
const { pow } = Math;
const note = (n: number) => 220 * pow(2, n / 12);
/** Voices for some lines only, so that both kinds are seen. */
const voices: Record<string, string> = {
  'Do you want to hear a story?': babble(1.6, 130),
  'You again.': babble(0.8, 130),
  'Once there was a king who could not sleep.': babble(2.4, 130),
};
const crowd = 'The crowd murmurs';

const full: Storage | undefined = query.has('full')
  ? ({
      getItem: () => null,
      setItem: () => {
        throw new DOMException('No room', 'QuotaExceededError');
      },
      removeItem: () => {},
    } as unknown as Storage)
  : undefined;

const running = await play(
  theatre,
  {
    title: 'Test theatre',
    tagline: 'Words and sounds.',
    icons: {
      mask: icon(
        '<path d="M8 6h24v14c0 9-6 14-12 14S8 29 8 20z" fill="#7a5a8a"/><path d="M14 16h4M22 16h4M15 25q5 5 10 0"/>',
      ),
    },
    sounds: {
      slow: {
        urls: [tune([0, 4, 7, 4].map(note), 0.6)],
        bus: 'music',
        words: 'slow music',
        bar: query.has('bars') ? 1.2 : undefined,
      },
      high: { urls: [tune([12, 16, 19, 16].map(note), 0.6)], bus: 'music', bar: 1.2 },
      fast: { urls: [tune([12, 7, 9, 7, 12, 14, 16, 14].map(note), 0.2)], bus: 'music', words: 'fast music' },
      crowd: { urls: [tone(2, () => (Math.random() - 0.5) * 0.1)], bus: 'ambience' },
      thunder: { urls: [tone(1, (t) => (Math.random() - 0.5) * Math.exp(-t * 4))], words: 'thunder' },
      clink: { urls: [tune([24, 28].map(note), 0.1)] },
      rustle: { urls: [tone(0.3, () => (Math.random() - 0.5) * 0.2)] },
      wood1: { urls: [thud(120)] },
      wood2: { urls: [thud(105)] },
    },
    loops: ({ view }) => (view === 'stage' ? { crowd: 0.5 } : {}),
    music: ({ view, flags }) =>
      view === 'loft'
        ? undefined
        : query.has('bars')
          ? { name: flags.piping ? 'high' : 'slow', seconds: 0.5, along: true }
          : { name: flags.piping ? 'fast' : 'slow', seconds: 0.5, goesOn: true },
    voices: ({ text }) => (voices[text] ? [voices[text]] : undefined),
    steps: () => ['wood1', 'wood2'],
    cues: {
      thunder: async ({ sound, camera, wait }) => {
        sound.play('thunder');
        camera.shake(10, 400);
        await wait(1500);
      },
    },
    textAt: (query.get('text') as TextPlace) ?? 'box',
    answersBeside: query.has('beside'),
    names: query.get('text') !== 'none',
    speakers: {
      '': { colour: '#f0b8a0' },
      Teller: {
        colour: '#9cc4ff',
        portrait: (mood) => portrait('#3b5a86', MOUTHS[mood ?? ''] ?? 'M15 20h10'),
      },
      Piper: { colour: '#a8e08a' },
    },
    hero: 'ada',
    floor: ({ view }) =>
      view === 'stage'
        ? {
            area: [
              [80, 820],
              [1840, 820],
              [1840, 1010],
              [80, 1010],
            ],
            far: { y: 820, scale: 0.9 },
            near: { y: 1010, scale: 1.05 },
          }
        : undefined,
    cast: ({ view }) =>
      view === 'stage'
        ? [
            { id: 'ada', x: 420, y: 940 },
            { id: 'teller', name: 'Teller', x: 880, y: 850, faces: 'left' },
            { id: 'piper', name: 'Piper', x: 1380, y: 850, faces: 'left' },
          ]
        : [{ id: 'ada', x: 1200, y: 960, scale: 1 }],
    saves: { slots: 3, title: ({ view }) => (view === 'stage' ? 'On the stage' : 'In the loft') },
    recap: ({ flags }) => ['You came to see a play.', ...(flags.shown ? ['You have seen it.'] : [])],
    ...(query.has('cover') && {
      tagline: 'Somebody can not sleep',
      cover:
        query.get('cover') === 'place'
          ? { view: 'loft', variant: 'evening', cast: [{ id: 'ada', x: 1260, y: 960, scale: 1 }] }
          : { picture: COVER, words: 'right' as const },
    }),
    ...(query.has('ending') && {
      ending: ({ flags }) => ({
        text: [
          'The king *slept* at last.',
          flags.coins > 0 ? 'You still have your money.' : 'You have paid for it.',
        ],
        stays: query.get('ending') === 'stays',
      }),
      credits: [
        { heading: 'Story', lines: ['Somebody who could not sleep'] },
        { heading: 'Sounds', lines: ['Thunder: nobody, CC0, https://example.org/thunder.'] },
      ],
    }),
    goals: ({ flags }) => [{ text: 'See the play', done: flags.shown }],
    languages: [
      { id: 'en', name: 'English' },
      {
        id: 'fi',
        name: 'Suomi',
        words: {
          ...FI,
          // This game has the forms that these need.
          useOn: '{item} → {on:all}',
          giveTo: 'Anna {item} {on:all}',
          goOnFromSave: 'Jatka peliä',
        },
        texts: async () => ({
          ...FINNISH,
          'Test theatre': 'Koeteatteri',
          'Words and sounds.': 'Sanoja ja ääniä.',
          'On the stage': 'Näyttämöllä',
          'See the play': 'Katso näytelmä',
          [crowd]: 'Yleisö mumisee',
        }),
      },
      {
        // A variant needs only what is different in it.
        id: 'fi-simple',
        name: 'Selkosuomi',
        like: 'fi',
        words: { settings: 'Säädöt' },
        texts: { 'Do you want to hear a story?': 'Kerronko tarinan?', 'See the play': '' },
      },
      {
        id: 'ar',
        name: 'العربية',
        words: { start: 'ابدأ', settings: 'الإعدادات' },
        texts: { 'Test theatre': 'مسرح التجربة' },
      },
    ],
    arts: [
      {
        look: { ...plainLook(), id: 'theatre', name: 'Plain' },
        load: async () => {},
        puppets: () => puppets,
        paint: ({ view }) =>
          view === 'stage'
            ? {
                key: view,
                passes: {
                  picture: [
                    rect('#3a2430', 0, 0, 1920, 820),
                    rect('#6a4a34', 0, 820, 1920, 260),
                    rect('#8a2a34', 1560, 0, 360, 800),
                    rect('#8a6a4a', 560, 120, 20, 700),
                    rect('#8a6a4a', 660, 120, 20, 700),
                    ...Array.from({ length: 9 }, (_, i) => rect('#8a6a4a', 560, 160 + i * 70, 120, 14)),
                    rect('#5a3a28', 150, 690, 240, 130),
                    rect('#e0d0a0', 180, 600, 180, 90),
                    rect('#c8a43a', 900, 560, 150, 80),
                  ],
                },
              }
            : {
                key: view,
                passes: {
                  picture: [
                    rect('#241c26', 0, 0, 1920, 1080),
                    rect('#4a3a30', 0, 940, 1920, 140),
                    rect('#120e14', 860, 760, 200, 180),
                  ],
                },
              },
      },
    ],
  },
  document.querySelector('#app') as HTMLElement,
  full,
);

if (query.has('pretend')) await running.pretend(true);
// tools/checks.mjs looks at the state through this.
Object.assign(window, { running });
