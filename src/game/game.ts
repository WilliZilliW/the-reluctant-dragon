import { cottage, cottageTalks } from './cottage';
import { downs, downsTalks } from './downs';
import { fight, fightTalks } from './fight';
import { hints } from './hints';
import { items } from './items';
import { nightStreet, nightTalks } from './night';
import { papers, puzzles, words } from './poem';
import { afternoon, meeting } from './scenes';
import { type Facts, type Game, start } from './state';
import { village, villageTalks } from './village';
import { wrong } from './wrong';

/** What has happened by then, for the beginnings below. */
const evening: Partial<Facts> = { heard: true, met: true, fed: true, poem: true };
const cleared: Partial<Facts> = { ...evening, hens: 'seven', bell: true, niece: true };
const ready: Partial<Facts> = { ...cleared, place: true, heap: 'ready', red: true, princess: true };
const seen = ['cottage', 'downs', 'village'];

/** The whole story as data. */
export const game: Game = {
  id: 'the-reluctant-dragon',
  version: 1,
  start: () => ({ ...start, flags: { ...start.flags } }),
  over: ({ flags }) => flags.part === 6,
  opening: (turn) =>
    turn.say(
      'My father came down from the hill yesterday, ahead of his sheep. He has been in bed ever since.',
    ),
  hotspots: [...cottage, ...downs, ...village, ...fight, ...nightStreet],
  places: {
    cottage: {},
    downs: { first: meeting },
    village: { first: afternoon },
  },
  items,
  notes: words,
  puzzles,
  papers,
  talks: { ...cottageTalks, ...downsTalks, ...villageTalks, ...fightTalks, ...nightTalks },
  recipes: [
    {
      of: ['badger', 'lace'],
      makes: 'princess',
      run: (turn) =>
        turn.say(
          'Over the ears, and round, and a bow at the back. He does not wake up.',
          'And there she is. From the back row she would break your heart.',
        ),
    },
  ],
  hints,
  marksTried: true,
  saysAnswers: true,
  useAnything: wrong,
  // Beginnings for trying one part at a time: ?begin=afternoon in the address, or F2 while the game is being made.
  situations: {
    supper: {
      view: 'downs',
      flags: { heard: true, met: true },
      items: ['supper'],
      seen: ['cottage', 'downs'],
    },
    poem: {
      view: 'downs',
      flags: { heard: true, met: true, fed: true },
      notes: ['clover', 'sheep', 'moon', 'mutton'],
      seen: ['cottage', 'downs'],
    },
    afternoon: { view: 'village', variant: 'day', flags: { ...evening, part: 2 }, items: ['poem'], seen },
    arranging: { view: 'downs', variant: 'day', flags: { ...cleared, part: 3 }, items: ['poem'], seen },
    fight: { view: 'downs', variant: 'fight', flags: { ...ready, part: 4, round: 1 }, items: ['poem'], seen },
    reason: {
      view: 'downs',
      variant: 'fight',
      flags: { ...ready, part: 4, round: 2 },
      items: ['poem'],
      seen,
    },
    polite: {
      view: 'downs',
      variant: 'fight',
      flags: { ...ready, part: 4, round: 3 },
      items: ['poem'],
      seen,
    },
    night: { view: 'village', variant: 'night', flags: { ...ready, part: 5 }, items: ['poem'], seen },
    home: { view: 'cottage', variant: 'night', flags: { ...ready, part: 6 }, items: ['poem'], seen },
  },
};
