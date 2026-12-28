import { isRecording, type Recording, type Trimmed } from './recordings';
import type { AlwaysName, OnceName, Told } from './sounds';
import { ALWAYS } from './sounds';
import type { Chance, Stereo } from './synth';
import { barOf, type Tune } from './tune';

/**
 * Every sound and every tune of a game, for `tools/sound.mjs`. The files are cut out of recordings, or calculated as long as
 * there is none, and `soundsOf` gives them to the game. The plan itself never comes along with the game.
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

type Calculated = OnceName | AlwaysName | ((by: Chance, told: Told) => Stereo);

export interface PlannedSound extends Told, Trimmed {
  /**
   * A recording, see `core/recordings.ts`. For a draft a ready sound, see `core/sounds.ts`, or one out of the pieces in
   * `core/synth.ts`.
   */
  is: Recording | Calculated;
  /** What is heard as long as nobody has fetched the recording. */
  draft?: Calculated;
  /** What it sounds like, for players who read it. Needed for every sound that tells something. */
  words?: string;
  /** What one should hear, for the tool that listens, if `words` do not say it: `footsteps on gravel`. */
  like?: string;
  /** What goes on in the background follows another volume. A ready sound knows it by itself. */
  bus?: 'ambience' | 'effects';
  /** How loud, in LUFS. */
  lufs?: number;
  /** Another number gives another one of the same kind. */
  seed?: number;
  /** So many of the same kind, called `name-1`, `name-2` and so on: for steps, so that no two are the same. */
  variants?: number;
}

/** Played by musicians. With `beat` and `bar` another tune waits for the end of a bar. */
export interface RecordedMusic extends Trimmed {
  is: Recording;
  draft?: Tune;
  beat?: number;
  bar?: number;
}

export type PlannedMusic = (Tune | RecordedMusic) & { words?: string; like?: string; lufs?: number };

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
  /** The recording that it is from. Without this it was calculated. */
  from?: Recording;
  /** What it was made of. If that has not changed, it is not made again. */
  of: string;
}

/** One file that is to be made. */
export type SoundJob = { name: string; bus: MadeSound['bus']; lufs: number; words?: string } & (
  | { sound: Omit<PlannedSound, 'is'> & { is: Calculated }; seed: number }
  | { tune: Tune }
  | { from: Recording; trim: Trimmed; which: number; bar?: number }
);

/** All recordings in a plan. */
export const recordingsIn = ({ sounds = {}, music = {} }: SoundPlan): [name: string, Recording][] =>
  Object.entries({ ...sounds, ...music }).flatMap(([name, one]): [string, Recording][] =>
    'is' in one && isRecording(one.is) ? [[name, one.is]] : [],
  );

/** What is to be made. `there` tells whether somebody has fetched a recording. Without it the draft is made, if there is one. */
export function soundJobs(plan: SoundPlan, there: (one: Recording) => boolean = () => true): SoundJob[] {
  const jobs: SoundJob[] = [];
  const twice = Object.keys(plan.music ?? {}).filter((name) => plan.sounds?.[name]);
  if (twice.length > 0) throw new Error(`Both a sound and a piece of music: ${twice.join(', ')}`);
  for (const [name, sound] of Object.entries(plan.sounds ?? {})) {
    const { is, variants = 1, seed = 1, words } = sound;
    const background = (one: unknown) => typeof one === 'string' && one in ALWAYS;
    const bus =
      sound.bus ?? (background(is) || background(sound.draft) || sound.overlap ? 'ambience' : 'effects');
    const lufs = sound.lufs ?? LOUD[bus];
    if (isRecording(is) && there(is)) {
      const { cuts, fade, overlap, rate, above } = sound;
      const count = cuts?.length || 1;
      for (let which = 0; which < count; which++)
        jobs.push({
          name: count > 1 ? `${name}-${which + 1}` : name,
          bus,
          lufs,
          words,
          from: is,
          trim: { cuts, fade, overlap, rate, above },
          which,
        });
      continue;
    }
    const drawn = isRecording(is) ? sound.draft : is;
    if (!drawn) continue;
    // As many as there will be of the recording, so that the game has the same names.
    const count = isRecording(is) ? sound.cuts?.length || 1 : variants;
    for (let i = 0; i < count; i++)
      jobs.push({
        name: count > 1 ? `${name}-${i + 1}` : name,
        bus,
        lufs,
        words,
        sound: { ...sound, is: drawn },
        seed: seed + i * 1009,
      });
  }
  for (const [name, one] of Object.entries(plan.music ?? {})) {
    const music = { bus: 'music', lufs: one.lufs ?? LOUD.music, words: one.words } as const;
    if (!('is' in one)) {
      jobs.push({ name, ...music, tune: one });
      continue;
    }
    const { is, draft, cuts, fade, overlap, rate, above, beat, bar = 4 } = one;
    // Several pieces of the same tune, for several moments of the story.
    const count = cuts?.length || 1;
    for (let which = 0; which < count; which++) {
      const piece = { name: count > 1 ? `${name}-${which + 1}` : name, ...music };
      if (there(is))
        jobs.push({
          ...piece,
          from: is,
          trim: { cuts, fade, overlap, rate, above },
          which,
          ...(beat && { bar: (bar * 60) / beat / (rate ?? 1) }),
        });
      else if (draft) jobs.push({ ...piece, tune: draft });
    }
  }
  return jobs;
}

/** What one should hear in each of the files, by the plan. */
export function likesIn({ sounds = {}, music = {} }: SoundPlan, names: string[]): Record<string, string> {
  const all: Record<string, { words?: string; like?: string }> = { ...sounds, ...music };
  return Object.fromEntries(
    names.flatMap((name) => {
      const one = all[name] ?? all[name.replace(/-\d+$/, '')];
      const like = one?.like ?? one?.words;
      return like ? [[name, like]] : [];
    }),
  );
}

/** What a job was made of, short. */
export function madeOf(job: SoundJob): string {
  const text = JSON.stringify(job, (_, value) => (typeof value === 'function' ? String(value) : value));
  let hash = 0xcbf29ce484222325n;
  for (const c of text) hash = BigInt.asUintN(64, (hash ^ BigInt(c.codePointAt(0) ?? 0)) * 0x100000001b3n);
  return hash.toString(36);
}

export const madeBar = (job: SoundJob): number | undefined =>
  'tune' in job ? barOf(job.tune) : 'from' in job ? job.bar : undefined;

/** The files for `sounds` of the presentation. `folder` ends with a stroke. */
export const soundsOf = (made: Record<string, MadeSound>, folder: string) =>
  Object.fromEntries(
    Object.entries(made).map(([name, { files, bus, words, bar }]) => [
      name,
      { urls: files.map((file) => folder + file), bus, words, bar },
    ]),
  );
