import { expect, it } from 'vitest';
import { explore } from '../core/explore';
import { textsOf, untranslated } from '../core/texts';
import { untilBar } from '../view/music';
import { hardToHit } from '../view/targets';
import { FINNISH, theatre } from './room/theatre';

const { visited, deadEnds, silent, texts, papers, rewards } = explore(theatre, ({ flags }) => flags.shown);

it('the theatre has no dead ends, and an answer to everything', () => {
  expect([deadEnds, silent]).toEqual([[], []]);
  expect(hardToHit(theatre, visited)).toEqual([]);
  expect([papers.size, rewards.size]).toEqual([1, 2]);
});

it('every text of the theatre is there in the other language, and no more', () => {
  const all = textsOf(theatre, visited, texts);
  expect(untranslated(FINNISH, all)).toEqual([]);
  expect(untranslated({}, all)).toHaveLength(Object.keys(FINNISH).length);
});

it('waits for the next bar of the music, but not when it is there already', () => {
  expect(untilBar(1, 2.4)).toBeCloseTo(1.4);
  expect(untilBar(5.8, 2.4)).toBeCloseTo(1.4);
  // Whoever looks a second time takes what is nearly there.
  expect([untilBar(2.5, 2.4, 0.12), untilBar(2.3, 2.4, 0.12)]).toEqual([0, 0]);
  expect(untilBar(2.5, 2.4)).toBeCloseTo(2.3);
  expect([untilBar(2.4, 2.4), untilBar(2.42, 2.4), untilBar(2.38, 2.4), untilBar(1, undefined)]).toEqual([
    0, 0, 0, 0,
  ]);
});
