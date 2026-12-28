import type { AlwaysName, OnceName, Told } from './sounds';
import { ALWAYS } from './sounds';
import type { Chance, Stereo } from './synth';
import { barOf, type Tune } from './tune';

/**
 * Every sound and every tune of a game, for `tools/sound.mjs`. The files are calculated out of it, and `soundsOf` gives them
 * to the game. The plan itself never comes along with the game.
 */
export interface SoundPlan {
  /** The folder for the files. */
  out: string;
  /** Where the list of them is written, a `.json` that the game reads. */
  made: string;
  /** The page to listen to them on. `sounds.html` beside the plan if nothing is said. */
  page?: string;
  sounds?: Record<string, PlannedSound>;
  music?: Record<string, PlannedMusic>;
}

export interface PlannedSound extends Told {
  /** A ready sound, see `core/sounds.ts`, or one of the game's own out of the pieces in `core/synth.ts`. */
  is: OnceName | AlwaysName | ((by: Chance, told: Told) => Stereo);
  /** What it sounds like, for players who read it. Needed for every sound that tells something. */
  words?: string;
  /** What goes on in the background follows another volume. A ready sound knows it by itself. */
  bus?: 'ambience' | 'effects';
  /** How loud, in LUFS. */
  lufs?: number;
  /** Another number gives another one of the same kind. */
  seed?: number;
  /** So many of the same kind, called `name-1`, `name-2` and so on: for steps, so that no two are the same. */
  variants?: number;
}

export type PlannedMusic = Tune & { words?: string; lufs?: number };

/**
 * How loud things are if the plan does not say. The whole game is to be about -23, as EBU R 128 says. What stands under what
 * is ours: the background is felt more than heard, and music leaves room for the rest.
 */
export const LOUD = { effects: -23, ambience: -31, music: -27 } as const;

export interface MadeSound {
  files: string[];
  bus: 'ambience' | 'effects' | 'music';
  words?: string;
  /** Seconds from one bar to the next, in music. */
  bar?: number;
  seconds: number;
  /** What it was made of. If that has not changed, it is not made again. */
  of: string;
}

/** One file that is to be made. */
export type SoundJob = { name: string; bus: MadeSound['bus']; lufs: number; words?: string } & (
  | { sound: PlannedSound; seed: number }
  | { tune: PlannedMusic }
);

export function soundJobs(plan: SoundPlan): SoundJob[] {
  const jobs: SoundJob[] = [];
  for (const [name, sound] of Object.entries(plan.sounds ?? {})) {
    const { is, variants = 1, seed = 1, words } = sound;
    const bus = sound.bus ?? (typeof is === 'string' && is in ALWAYS ? 'ambience' : 'effects');
    for (let i = 0; i < variants; i++)
      jobs.push({
        name: variants > 1 ? `${name}-${i + 1}` : name,
        bus,
        lufs: sound.lufs ?? LOUD[bus],
        words,
        sound,
        seed: seed + i * 1009,
      });
  }
  for (const [name, tune] of Object.entries(plan.music ?? {}))
    jobs.push({ name, bus: 'music', lufs: tune.lufs ?? LOUD.music, words: tune.words, tune });
  return jobs;
}

/** What a job was made of, short. */
export function madeOf(job: SoundJob): string {
  const text = JSON.stringify(job, (_, value) => (typeof value === 'function' ? String(value) : value));
  let hash = 0xcbf29ce484222325n;
  for (const c of text) hash = BigInt.asUintN(64, (hash ^ BigInt(c.codePointAt(0) ?? 0)) * 0x100000001b3n);
  return hash.toString(36);
}

export const madeBar = (job: SoundJob): number | undefined => ('tune' in job ? barOf(job.tune) : undefined);

/** The files for `sounds` of the presentation. `folder` ends with a stroke. */
export const soundsOf = (made: Record<string, MadeSound>, folder: string) =>
  Object.fromEntries(
    Object.entries(made).map(([name, { files, bus, words, bar }]) => [
      name,
      { urls: files.map((file) => folder + file), bus, words, bar },
    ]),
  );
