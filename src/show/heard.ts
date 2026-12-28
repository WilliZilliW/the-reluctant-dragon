import { sourcesIn } from '../engine/core/recordings';
import { type MadeSound, soundsOf } from '../engine/core/sound-plan';
import type { Presentation } from '../engine/play';
import type { Facts, State } from '../game/state';
import made from './sounds.json';

/** What is heard, and when. The recordings themselves are chosen in art/sounds.ts. */

const recordings = made as Record<string, MadeSound>;

type Heard = Required<Pick<Presentation<Facts>, 'sounds' | 'loops' | 'steps' | 'music'>>;

const oneOf = (name: string, count: number): string[] =>
  Array.from({ length: count }, (_, n) => `${name}-${n + 1}`);

const GRASS = oneOf('grass', 5);
const GRAVEL = oneOf('gravel', 5);
const FLAGSTONE = oneOf('flagstone', 4);
const HOOFS = oneOf('hoof', 3);

/** In words only the last of them is told, so what matters most comes last. */
function around({ view, variant, flags }: State): Partial<Record<string, number>> {
  const { part, sleep } = flags;
  if (view === 'cottage') {
    // Wet bracken does not crackle.
    if (part === 2 || part === 3) return { fire: 0.5 };
    return part === 6 ? { crickets: 0.4, fire: 1 } : { fire: 1 };
  }
  if (view === 'downs') {
    if (variant === 'fight') return { larks: 0.4, crowd: 1 };
    return part === 1 || variant === 'evening' ? { crickets: 0.9 } : { larks: 1 };
  }
  if (part >= 5) return { crickets: 0.7, ...(sleep === 'deep' && { snoring: 1 }) };
  return { sparrows: 1, hens: 0.7 };
}

/**
 * One tune for the three of them, in three pieces: when it begins, on the evening before the fight, and when they come home.
 * The village has one of its own, and so has the fight, with another piece for every round. None goes round and round.
 */
function tune({ variant, flags: { part, round } }: State): string | undefined {
  if (part === 1) return 'tale';
  if (part === 2) return 'street';
  if (part === 3) return variant === 'evening' ? 'hill' : undefined;
  if (part === 4) return ['round-one', 'round-one', 'round-two', 'round-three', 'round-three'][round];
  return part === 6 ? 'home' : undefined;
}

export const heard: Heard = {
  sounds: soundsOf(recordings, `${import.meta.env.BASE_URL}sounds/`),
  loops: around,
  music: (state) => {
    const name = tune(state);
    return name ? { name, once: true } : undefined;
  },
  steps: ({ view }, _, who) => {
    if (who === 'horse' || who === 'knight') return HOOFS;
    // The dragon walks softly, and nobody has ever heard a hen come.
    if (who === 'dragon' || who === 'princess' || who.startsWith('hen')) return undefined;
    return { cottage: FLAGSTONE, downs: GRASS, village: GRAVEL }[view];
  },
};

/** What CC BY asks for: the title, the maker, the address, the licence and what was done to it. The others are thanked in one line. */
export const heardFrom: string[] = [
  ...sourcesIn(recordings)
    .filter(({ licence }) => licence !== 'CC0')
    .map(({ title, by, licence, page }) => `“${title}” by ${by}, ${licence}, shortened: ${page}`),
  `And thank you: ${[
    ...new Set(
      sourcesIn(recordings)
        .filter(({ licence }) => licence === 'CC0')
        .map(({ by }) => by),
    ),
  ].join(', ')}.`,
];
