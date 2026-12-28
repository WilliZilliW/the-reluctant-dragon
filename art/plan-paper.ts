import { everyPixel, planFor } from './scene';

/** Much paper: pen and thin washes, and the paper is the light. */
const PAPER = [243, 235, 216] as const;
export const plan = planFor({
  id: 'paper',
  style:
    'an English picture-book illustration of the 1890s, in lively brown pen and ink lines with a few thin transparent watercolour washes, loose and light, with much of the cream paper left bare inside and around the things',
  light: 'the last low golden sunlight from the left, a pale evening sky that is mostly bare paper',
  paper: '#f3ebd8',
  // What is light and pale is bare paper. The darker or the stronger it is, the more there is of the colour.
  tone: everyPixel((r, g, b) => {
    const dark = 1 - (r * 0.3 + g * 0.59 + b * 0.11) / 255;
    const strong = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    const by = Math.min(Math.max((dark - 0.22) * 1.5, strong - 0.02, 0.1), 1);
    const colour = [r, g, b].map((c) => c + (255 - c) * 0.16);
    return PAPER.map((paper, n) => paper + ((colour[n] as number) - paper) * by) as [number, number, number];
  }),
});
