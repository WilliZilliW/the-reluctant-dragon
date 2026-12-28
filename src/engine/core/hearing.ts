import { levels } from './recordings';
import type { Stereo } from './synth';

/**
 * What a tool can tell about a recording without anybody who listens. `tools/hear.py` gives a number for how well some words
 * describe a sound, from -1 to 1. A sound that is what the words say has 0.35 to 0.65, and anything else mostly less than
 * 0.2. The limits here come from listening like that to thirty recordings whose contents are known, on 28 December 2026.
 */

/** What often is in a recording and should not be. */
export const UNWANTED = [
  'a person talking',
  'music',
  'cars and traffic',
  'wind blowing into a microphone',
  'static noise and hiss',
  'an electric hum',
  'birds singing',
  'an aeroplane',
] as const;

/**
 * Why somebody should look at a sound again, or nothing. `heard` has a number for `like`, which is what it should be, for
 * each of the others, which are what the other sounds of the game should be, and for each of `UNWANTED`.
 */
export function doubtsAbout(like: string, heard: Record<string, number>): string[] {
  const own = heard[like] ?? -1;
  const best = (words: string[]) =>
    words.filter((one) => one !== like).sort((a, b) => (heard[b] ?? -1) - (heard[a] ?? -1))[0];
  const unwanted: string[] = [...UNWANTED];
  const doubts: string[] = [];
  if (own < 0.25) doubts.push(`does not sound much like "${like}"`);
  const other = best(Object.keys(heard).filter((one) => !unwanted.includes(one)));
  if (other && (heard[other] as number) > own + 0.1) doubts.push(`sounds more like "${other}"`);
  const noise = best(unwanted);
  // Somebody who wants a crowd is not told that people are talking.
  if (noise && (heard[noise] ?? -1) > Math.max(0.2, own - 0.05)) doubts.push(`one hears "${noise}" in it`);
  return doubts;
}

/** What is wrong with how it was recorded. What `goesOn` has no silence in it anyway: rain, leaves, a crowd. */
export function faultsIn(whole: Stereo, goesOn = false): string[] {
  const faults: string[] = [];
  const most = Math.max(...whole.map((side) => side.reduce((max, x) => Math.max(max, Math.abs(x)), 0)));
  // Where it was too loud for the machine, the tops of the waves are cut off, and several numbers in a row are the largest.
  let cut = 0;
  for (const side of whole) {
    let row = 0;
    for (const x of side) {
      row = Math.abs(x) >= most * 0.999 ? row + 1 : 0;
      if (row === 4) cut++;
    }
  }
  if (most > 0 && cut > 20) faults.push('it was too loud for the microphone, and crackles');
  if (goesOn) return faults;
  const all = levels(whole);
  const [loud, still] = [
    Math.max(...all),
    all.toSorted((a, b) => a - b)[Math.floor(all.length / 10)] as number,
  ];
  if (loud - still > 6 && loud - still < 25)
    faults.push(`something is heard under it all the time, only ${Math.round(loud - still)} dB softer`);
  return faults;
}
