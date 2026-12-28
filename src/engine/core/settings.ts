import type { SaveStore } from './save';

export interface Settings {
  /** The tag of a language. Empty while the player has not chosen one: then the browser tells what they read. */
  language: string;
  /** 0 to 1. */
  volume: number;
  ambience: number;
  effects: number;
  music: number;
  speech: number;
  /** What is said aloud is also written. */
  subtitles: boolean;
  /** Sounds are described in words. */
  captions: boolean;
  /** Text goes on after time enough to read it, without a click. */
  autoText: boolean;
  /** How many times longer it stays than an ordinary reader needs. */
  textTime: 1 | 1.5 | 2.5;
  /** Dark behind every text, also where the game has none. */
  textBack: boolean;
  /** Replaces sudden sounds and pictures with slow ones. */
  soft: boolean;
  /** Turns off camera movement and shaking. */
  stillCamera: boolean;
  /** Replaces handwriting with a plain font. */
  plainText: boolean;
  textSize: 1 | 1.25 | 1.5 | 2;
  systemCursor: boolean;
  /** Nothing has to be done in time. */
  noHurry: boolean;
  /** With a finger, the first touch shows what a thing is, and the second one does it. */
  touchNames: boolean;
  /** The keys that the player has changed. See `core/keys.ts`. */
  keys: Record<string, string>;
}

/** The numbers out of which there is a choice. */
export const STEPS = { textSize: [1, 1.25, 1.5, 2], textTime: [1, 1.5, 2.5] } as const;

export const DEFAULT_SETTINGS: Settings = {
  language: '',
  volume: 0.8,
  ambience: 0.8,
  effects: 0.9,
  music: 0.7,
  speech: 1,
  subtitles: true,
  captions: true,
  autoText: true,
  textTime: 1,
  textBack: false,
  soft: false,
  stillCamera: false,
  plainText: false,
  textSize: 1,
  systemCursor: false,
  noHurry: false,
  touchNames: true,
  keys: {},
};

export function loadSettings(id: string, store: SaveStore, defaults: Partial<Settings> = {}): Settings {
  const base = { ...DEFAULT_SETTINGS, ...defaults };
  try {
    const saved: unknown = JSON.parse(store.getItem(`${id}.settings`) ?? '{}');
    if (typeof saved !== 'object' || saved === null) return base;
    return { ...base, ...valid(saved as Record<string, unknown>) };
  } catch {
    return base;
  }
}

export function storeSettings(id: string, store: SaveStore, settings: Settings): void {
  try {
    store.setItem(`${id}.settings`, JSON.stringify(settings));
  } catch {
    // Storage can be full or switched off.
  }
}

function valid(saved: Record<string, unknown>): Partial<Settings> {
  const kept: Record<string, unknown> = {};
  for (const [name, standard] of Object.entries(DEFAULT_SETTINGS)) {
    const value = saved[name];
    if (typeof value !== typeof standard || value === null || value === undefined) continue;
    const steps: readonly number[] | undefined = STEPS[name as keyof typeof STEPS];
    if (typeof value === 'number' && !(steps ? steps.includes(value) : value >= 0 && value <= 1)) continue;
    if (name === 'keys' && !Object.values(value).every((key) => typeof key === 'string')) continue;
    kept[name] = value;
  }
  return kept as Partial<Settings>;
}
