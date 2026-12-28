import { everyPixel, planFor } from './scene';

/** Flat and firm: few colours, each printed from a block of its own. */
const INKS = [
  '#f0e4c4',
  // The collar and the hair of the Boy. Without them he has the hair of his smock.
  '#ecdfba',
  '#dfb95e',
  '#e3c98f',
  '#d9a95a',
  '#b98446',
  '#8a5f3c',
  '#4a3a30',
  '#2e2a30',
  '#c9cf9a',
  '#9fae66',
  '#73884a',
  '#4c6340',
  '#a9bdb4',
  '#7f9ba3',
  '#3f6e8c',
  '#2b4d68',
  '#8d8b86',
  '#e2ae8c',
  '#f6d98a',
  '#c3b4bd',
  '#eebf98',
  '#6a6264',
  '#b9ae9a',
  '#cdbf9e',
].map((hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]);

export const plan = planFor({
  id: 'flat',
  style:
    'a page of an English children’s picture book of the 1880s, printed in colour from wood blocks: firm even dark brown outlines, flat muted colours in a few tints of sage green, ochre, slate blue and cream, simple clear decorative shapes, each filled evenly with one colour up to its outline',
  light: 'the flat calm colours of a summer evening, with a yellow sky at the horizon',
  paper: '#f0e4c4',
  even: true,
  tone: everyPixel((r, g, b) => {
    let [best, least] = [INKS[0] as [number, number, number], Number.POSITIVE_INFINITY];
    for (const ink of INKS) {
      const far = 2 * (ink[0] - r) ** 2 + 4 * (ink[1] - g) ** 2 + 3 * (ink[2] - b) ** 2;
      if (far < least) [best, least] = [ink, far];
    }
    return best;
  }),
});
