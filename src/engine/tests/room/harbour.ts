import { duel, testimony } from '../../core/bouts';
import type { GameDef, PuzzleDef, Turn } from '../../core/types';

/**
 * A harbour where a lamp has gone missing. Shows what the engine can do with things that one knows and does not carry:
 * notes and what follows from them, gaps in a story, an unknown writing, tunes, a register, a quarrel, a witness who
 * lies, going back to before a mistake, and how hard it is. Nothing here is from any real game. `npm run dev` and
 * /tests/room/harbour.html opens it.
 */
export type HarbourFlags = {
  /** How many of the puzzles are done, and how many are passed by. */
  done: number;
  past: number;
  gate: boolean;
  paid: boolean;
  /** How often somebody has fallen into the water. */
  falls: number;
};

type T = Turn<HarbourFlags>;
const box = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
const ends = (what: string): Pick<PuzzleDef<HarbourFlags>, 'solved' | 'passed'> => ({
  solved: (t) => {
    t.set({ done: t.state.flags.done + 1 });
    t.say(what);
  },
  passed: (t) => {
    t.set({ past: t.state.flags.past + 1 });
    t.say('You leave that to others.');
  },
});

const NOTES = {
  mara: { label: 'Mara', text: 'She rows people across.', kind: 'people', picture: 'mara' },
  odd: { label: 'Odd', text: 'He mends nets.', kind: 'people', picture: 'odd' },
  pilot: { label: 'the pilot', text: 'Nobody has seen the pilot today.', kind: 'people', picture: 'pilot' },
  lamp: { label: 'the lamp', kind: 'things', quiet: true },
  rope: { label: 'the rope', kind: 'things', quiet: true },
  wet: { label: 'wet boots', text: 'They stand behind the door.' },
  tide: { label: 'high water', text: 'At six the steps are under water.' },
  boat: { label: 'somebody came in a boat', text: 'With wet boots, when the steps were under water.' },
  // What one can answer in a quarrel.
  gull: { label: 'Even the gulls are quieter.', kind: 'answers', quiet: true },
  net: { label: 'I have seen better holes in a net.', kind: 'answers', quiet: true },
};
type Note = keyof typeof NOTES;
const label = (note: string): string => NOTES[note as Note].label;

export const puzzles: Record<string, PuzzleDef<HarbourFlags>> = {
  // What happened, in words that have been found out.
  report: {
    title: 'What happened',
    story: ['{who} took {what}.', '{witness} saw it, and {other} saw it too.'],
    gaps: {
      who: { label: 'who took it', kinds: ['people'] },
      what: { label: 'what was taken', kinds: ['things'] },
      witness: { label: 'who saw it', kinds: ['people'] },
      other: { label: 'who else saw it', kinds: ['people'] },
    },
    answer: { who: 'pilot', what: 'lamp', witness: ['mara', 'odd'], other: ['mara', 'odd'] },
    ...ends('So that is how it was.'),
  },
  // Drawings with names. They are confirmed two at a time.
  crew: {
    title: 'Who is who',
    gaps: {
      hat: { label: 'the one with the hat', kinds: ['people'], picture: 'pilot' },
      oars: { label: 'the one with the oars', kinds: ['people'], picture: 'mara' },
      net: { label: 'the one with the net', kinds: ['people'], picture: 'odd' },
    },
    answer: { hat: 'pilot', oars: 'mara', net: 'odd' },
    locks: 2,
    few: 0,
    ...ends('Now you know them all.'),
  },
  // A writing that nobody explains.
  signs: {
    title: 'A page of drawings',
    text: 'Somebody has left room for a sign under each of them.',
    signs: true,
    gaps: {
      sea: { label: 'a drawing of waves', picture: 'waves' },
      door: { label: 'a drawing of a door', picture: 'door' },
      sun: { label: 'a drawing of the sun', picture: 'sun' },
    },
    answer: { sea: 'sea', door: 'door', sun: 'sun' },
    ...ends('Now you can read them.'),
  },
  bells: {
    title: 'Three bells',
    text: 'The gulls cry: *high, low, low, middle.*',
    keys: {
      low: { label: 'low bell', sound: 'low' },
      middle: { label: 'middle bell', sound: 'middle' },
      high: { label: 'high bell', sound: 'high' },
    },
    answer: ['high', 'low', 'low', 'middle'],
    again: true,
    others: { 'low middle high': (t) => t.say('Somebody far away answers with the same three.') },
    wrong: (t, tried) => t.say(tried > 1 ? 'Still nothing.' : 'Nothing answers.'),
    sounds: { wrong: 'thud', solved: 'chime' },
    ...ends('Something opens under the pier.'),
  },
  register: {
    title: 'The register of ships',
    text: 'Look up a name.',
    offers: ['people'],
    finds: {
      'the pilot|pilot|a pilot': (t) => {
        t.note('lamp');
        t.say('*Pilot. Signed for one lamp.*');
      },
      'mara|rowing boat': (t) => t.say('*Mara. Owes nothing.*'),
      gull: (t) => t.read('page'),
      // Somebody talks to the player before the register is shut.
      odd: (t) => t.talk('clerk'),
    },
    wrong: (t) => t.say('There is no such name in it.'),
  },
};

const quarrel = duel<HarbourFlags>(
  {
    theirs: [
      {
        line: { text: 'You make more noise than the gulls!', speaker: 'Odd' },
        right: 'gull',
        teaches: ['net'],
      },
      { line: { text: 'Your coat is full of holes!', speaker: 'Odd' }, right: 'net' },
    ],
    answers: ['gull', 'net'],
    weak: [{ text: 'Oh yes?' }, { text: 'So are you!', lines: ['So are you, twice!'] }],
    mine: {
      net: { reply: { text: 'What do you know about nets?', speaker: 'Odd' }, held: true, teaches: ['gull'] },
    },
    waits: 'Go on, then.',
    good: [{ text: 'Hm.', speaker: 'Odd' }],
    bad: [{ text: 'Ha!', speaker: 'Odd' }],
    need: 2,
    most: 2,
    won: (t) => {
      t.set({ gate: true });
      t.say({ text: 'All right, go through.', speaker: 'Odd' });
    },
    lost: (t) => t.say({ text: 'Come back when you have learned to talk.', speaker: 'Odd' }),
  },
  label,
);

const witness = testimony<HarbourFlags>({
  says: [
    { line: { text: 'I was at home all evening.', speaker: 'Mara' } },
    {
      line: { text: 'Nobody can have come here at six.', speaker: 'Mara' },
      press: {
        lines: [{ text: 'The steps were under water!', speaker: 'Mara' }],
        run: (t) => t.note('tide'),
      },
      lie: {
        notes: {
          boat: {
            once: 'ever',
            run: (t) => {
              t.set({ done: t.state.flags.done + 1 });
              t.note('pilot');
              t.say({ text: 'In a boat... It was the pilot!', speaker: 'Mara' });
            },
          },
        },
        items: { coin: { lines: [{ text: 'Keep your money.', speaker: 'Mara' }], next: 'says-0' } },
      },
    },
  ],
  words: { press: 'Are you sure?', next: 'And then?', before: 'Say that again.', stop: 'That is all.' },
  wrong: (t, { note, item }, at) =>
    t.say({ text: `What does that prove${at > 0 ? ' now' : ''}?`, speaker: note ? 'Mara' : item && 'Mara' }),
});

const spot = (id: string, x: number, y: number, name: string, click: (t: T) => void) => ({
  id,
  view: 'harbour',
  area: box(x, y, 260, 200),
  label: name,
  kind: 'act' as const,
  click,
});
const opens = (id: string) => (t: T) => (t.solved(id) ? t.say('That is done.') : t.puzzle(id));

export const harbour: GameDef<HarbourFlags> = {
  id: 'test-harbour',
  version: 1,
  levels: {
    usual: { title: 'As it is', text: 'All there is to find out.' },
    light: { title: 'Light', text: 'Somebody has already found out a part of it.' },
  },
  start: () => ({
    view: 'harbour',
    variant: 'day',
    flags: { done: 0, past: 0, gate: false, paid: false, falls: 0 },
    items: ['coin'],
  }),
  opening: (t) => {
    if (t.state.level === 'light') t.note('mara', 'odd', 'pilot');
  },
  marksTried: true,
  notes: NOTES,
  conclusions: [
    {
      of: ['wet', 'tide'],
      makes: 'boat',
      run: (t) => t.say('Wet boots, and the steps under water. Somebody came in a boat!'),
    },
  ],
  noConclusion: (t) => t.say('One has nothing to do with the other.'),
  signs: {
    sea: { picture: 'sign-sea', shows: 'two long strokes', means: 'sea' },
    door: { picture: 'sign-door', shows: 'a stroke in a circle', means: 'door' },
    sun: { picture: 'sign-sun', shows: 'a cross with a dot', means: 'sun' },
  },
  items: {
    coin: { name: 'coin', look: (t) => t.say('Enough for a small thing.') },
  },
  verbs: {
    // Only somebody who has learned it can do it.
    row: {
      label: 'Row to',
      when: ({ notes }) => notes.includes('mara'),
      other: (t, { label: name }) => t.say(`You can not row to ${name === 'the wall' ? 'a wall' : 'that'}.`),
    },
  },
  papers: { page: { title: 'Gull', pages: ['A ship of that name was lost at <sea>.'] } },
  puzzles,
  talks: {
    quarrel,
    witness,
    clerk: {
      start: 'asks',
      nodes: {
        asks: {
          lines: [{ text: 'Are you a relative?', speaker: 'The clerk' }],
          options: [{ text: 'No.' }, { text: 'Not yet.' }],
        },
      },
    },
    mara: {
      start: 'hub',
      nodes: {
        hub: {
          lines: [{ text: 'Yes?', speaker: 'Mara' }],
          options: [
            { text: 'Who works here?', once: 'ever', stay: true, run: (t) => t.note('odd') },
            { text: 'What did you see last night?', into: 'witness' },
            { text: 'Goodbye.' },
          ],
          ask: {
            odd: { lines: [{ text: 'Odd? He was here with me.', speaker: 'Mara' }], once: 'ever' },
            pilot: {
              lines: [{ text: 'That one owes me money.', speaker: 'Mara' }],
              run: (t) => t.note('lamp'),
            },
            wet: { next: 'boots' },
          },
          askAny: (t) => t.say({ text: 'I know nothing about that.', speaker: 'Mara' }),
          show: {
            coin: {
              lines: [{ text: 'For me? Thank you.', speaker: 'Mara' }],
              run: (t) => {
                t.drop('coin');
                t.set({ paid: true });
              },
              over: true,
            },
          },
        },
        boots: {
          lines: [{ text: 'Boots? What boots?', speaker: 'Mara' }],
          options: [{ text: 'Never mind.', next: 'hub' }],
        },
      },
    },
  },
  hotspots: [
    spot('mara', 60, 160, 'a woman in a boat', (t) => {
      t.note('mara');
      t.talk('mara');
    }),
    spot('boots', 360, 160, 'boots', (t) => {
      t.note('wet');
      t.say('They are wet.');
    }),
    spot('wall', 660, 160, 'the wall', (t) => t.say('It says: <sea> <door>. And below it: <sun>.')),
    spot('signs', 960, 160, 'a page of drawings', opens('signs')),
    spot('register', 1260, 160, 'a register', (t) => t.puzzle('register')),
    spot('bells', 1560, 160, 'three bells', opens('bells')),
    spot('report', 60, 480, 'a sheet of paper', opens('report')),
    spot('crew', 360, 480, 'three drawings', opens('crew')),
    spot('odd', 660, 480, 'a man with a net', (t) => {
      if (t.state.flags.gate) t.say('He nods.');
      else t.talk('quarrel');
    }),
    {
      ...spot('jetty', 960, 480, 'the old jetty', (t) => {
        t.mark();
        t.set({ falls: 1, paid: true });
        t.say('It breaks, and you fall into the water.');
        t.cue('splash');
        t.rewind('falls');
        t.unmark();
        t.note('rope');
        t.say('No. That is not how it went. But there was a rope down there.');
      }),
      when: ({ flags }) => flags.falls === 0,
    },
  ],
  hints: [
    {
      id: 'bells',
      title: 'The bells',
      open: () => true,
      solved: ({ puzzles: all }) => all.bells?.done === true,
      lines: ['Listen to the gulls.', 'High, low, low, middle.'],
    },
  ],
  useAnything: (t) => t.say('Not with that.'),
};
