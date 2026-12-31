import type { Floor } from '../engine/core/walk';
import type { Goal, Presentation } from '../engine/play';
import { FI } from '../engine/view/words-fi';
import { arranged, crossed, type Facts, type State } from '../game/state';
import { bodies, cast, colours, ON_COVER } from './cast';
import { cues } from './cues';
import { heard, heardFrom } from './heard';
import { arts, icons } from './looks';
import { SIGN } from './sign';

/**
 * Everybody who talks stands high up in the picture, so that no face is behind the answers, which reach up to y 548 in the
 * smallest window. The Boy can walk down to where the buttons begin.
 */
const ground: Floor = {
  area: [
    [40, 960],
    [40, 690],
    [1880, 690],
    [1880, 960],
  ],
  far: { y: 690, scale: 0.95 },
  near: { y: 810, scale: 1.05 },
};

/** In the street the trough stands on it. */
const street: Floor = {
  ...ground,
  blocks: [
    [
      [1434, 680],
      [1670, 680],
      [1660, 738],
      [1444, 738],
    ],
  ],
};

/** On the day of the fight the people have the grass on the left. */
const meadow: Floor = {
  ...ground,
  blocks: [
    [
      [0, 815],
      [800, 815],
      [800, 1000],
      [0, 1000],
    ],
  ],
};

/**
 * What the light of each picture does to whoever stands in it: the colour, and the shadow on the ground. The people are
 * painted in even light, so without this they would look as if they were glued onto it.
 */
const LIGHT: Record<string, Pick<Floor, 'tint' | 'shadow' | 'lights'>> = {
  // On the grass a shadow is a dark green, and in the room a brown.
  'downs evening': { tint: 0xffe6c8, shadow: { falls: 0.7, strong: 0.7, colour: 0x2e2f26 } },
  'downs day': { shadow: { falls: 0.45, strong: 0.72, colour: 0x26331c } },
  'downs fight': { tint: 0xf4f7ff, shadow: { falls: 0.55, strong: 0.66, colour: 0x223428 } },
  // The fire is on the right, and so is the open door.
  'cottage evening': { tint: 0xffe3bf, shadow: { falls: -0.3, strong: 0.7, colour: 0x2a1710 } },
  'cottage day': { tint: 0xfff6ea, shadow: { falls: -0.2, strong: 0.66, colour: 0x382a20 } },
  'cottage night': { tint: 0xd2b08c, shadow: { falls: -0.4, strong: 0.75, colour: 0x1c100c } },
  'village day': { shadow: { falls: 0.35, strong: 0.62, colour: 0x3c3022 } },
  'village night': { tint: 0x8d97c4, shadow: { falls: 0.3, strong: 0.75, colour: 0x0c1028 } },
};

/** What the people shout, in their own words. What it means is for the player to find out. */
const SHOUTS = ['', '“I can see everything!”', '“What’s it about?”', '“It’s more like a christening!”', ''];

const goals = ({ flags }: State): Goal[] => {
  const { part, round } = flags;
  const all: Goal[] = [{ text: 'Find out what Father saw on the hill', done: flags.met }];
  if (flags.met) all.push({ text: 'Get the dragon some supper', done: flags.fed });
  if (flags.fed) all.push({ text: 'Find three words for the dragon’s poem', done: flags.poem });
  if (part >= 2)
    all.push({
      text: 'Let St George see and hear that it isn’t so',
      done: crossed(flags) === 3,
      steps: [
        { text: 'Seven hens, eaten like peas', done: flags.hens === 'seven' },
        { text: 'The church bell, swallowed', done: flags.bell },
        { text: 'The niece, on Tuesday', done: flags.niece },
      ],
    });
  if (part >= 3)
    all.push({
      text: 'Get everything for a fight that hurts nobody',
      done: arranged(flags) === 3,
      steps: [
        { text: 'Smoke', done: flags.heap === 'ready' },
        { text: 'A place that doesn’t hurt, and something red round it', done: flags.red },
        { text: 'A Princess', done: flags.princess },
      ],
    });
  if (part >= 4)
    all.push({
      text: SHOUTS[round] ? `Give them what they want: ${SHOUTS[round]}` : 'Give the people their fight',
      done: part > 4 || round === 4,
    });
  if (part >= 5) all.push({ text: 'Get the dragon out of the road', done: part > 5 });
  return all;
};

/**
 * How the game looks and is laid out. What nobody has painted yet is shown as it is drawn, and `bodies` tells how those are
 * built who move.
 */
export const presentation: Presentation<Facts> = {
  arts,
  icons,
  title: 'The Reluctant Dragon',
  tagline: 'After the story by Kenneth Grahame',
  // The two of them and the view. That there is a dragon is in the title, and nothing else is told by it.
  cover: { view: 'downs', flags: ON_COVER },
  languages: [
    { id: 'en', name: 'English' },
    { id: 'fi', name: 'Suomi', words: FI, texts: async () => (await import('../texts/fi')).texts },
  ],
  inPictures: SIGN,
  answersBeside: true,
  bodies,
  colours,
  hero: 'boy',
  cast,
  floor: ({ view, variant }) => ({
    ...(view === 'village' ? street : variant === 'fight' ? meadow : ground),
    ...LIGHT[`${view} ${variant}`],
  }),
  speakers: {
    '': { colour: '#f6ead0' },
    Dragon: { colour: '#9fd0f5' },
    'St George': { colour: '#fff3b8' },
    Mother: { colour: '#f7b3a4' },
    Father: { colour: '#d8cfae' },
    Innkeeper: { colour: '#f8bd75' },
    Charlotte: { colour: '#f7cbe6' },
    'A voice': { colour: '#cfe0c4' },
    'Another voice': { colour: '#c0d2e6' },
    Everybody: { colour: '#ffffff' },
  },
  ...heard,
  cues,
  goals,
  ending: () => ({
    text: [
      'St George stayed to breakfast, and then to dinner, and then there was a wall to be mended. The next place is still waiting for him, and it is still raining there.',
      'The dragon comes down every Tuesday to read. The innkeeper sells pies, and tells people that he always liked him.',
      'The badger was not hurt. He has kept the lace.',
    ],
    stays: true,
  }),
  credits: [
    {
      heading: 'The story',
      lines: ['After “The Reluctant Dragon” by Kenneth Grahame, from “Dream Days”, 1898.'],
    },
    {
      heading: 'Pictures',
      lines: [
        'The pictures were painted by a computer, with the free model FLUX.2 klein 4B by Black Forest Labs, over drawings that were made for this game.',
        'What has no picture yet is drawn by the engine.',
      ],
    },
    { heading: 'Sounds and music', lines: heardFrom },
  ],
};
