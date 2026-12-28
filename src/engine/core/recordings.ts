import { band, both, faded, looped, RATE, type Stereo, slowed } from './synth';

/**
 * Real recordings in the plan of the sounds. A recording is known by the page it is from, and nothing goes into a game
 * without a licence that lets it be sold and changed. Where to look, and what each library asks, is in `docs/sound.md`.
 */
export interface Recording {
  /** The page it is from. It is written into the list of sources. */
  page: string;
  /** What it is called there. */
  title: string;
  by: string;
  /** `CC0`, `public domain` or `CC BY 4.0`. No other will do. */
  licence: string;
  /**
   * The address of the file. `tools/sound.mjs` loads it into the folder `recordings` beside the plan. What the maker has
   * recorded lies there already, and then this is its name, or how its name begins.
   */
  file: string;
}

/** What is done with a recording before it goes into the game. */
export interface Trimmed {
  /** The seconds that are taken out of it. Several make several sounds of the same kind: single steps out of a walk. */
  cuts?: [from: number, to: number][];
  /** How long it comes and goes, in seconds. */
  fade?: [start: number, end: number];
  /** How much of its end is mixed into its beginning, so that it goes round without a seam. For the background. */
  overlap?: number;
  /** How fast it goes. At 0.7 it is slower and lower: a man who snores is a dragon. */
  rate?: number;
  /** Nothing below so many hertz, against the wind in a recording and the hum of a road. 80 is careful, 200 is for birds. */
  above?: number;
}

export const isRecording = (is: unknown): is is Recording =>
  typeof is === 'object' && is !== null && 'page' in is;

/** Why a recording can not go into a game. Nothing if it can. */
export function licenceProblem({ licence, by, page, title }: Recording): string | undefined {
  const said = licence.trim();
  if (/\b(nc|nd|sa)\b|non-?commercial|no ?deriv|share ?alike/i.test(said))
    return `${said} does not let a game change it, sell it or keep its own licence`;
  if (!/^(cc0( 1\.0)?|public domain|cc by \d\.\d)$/i.test(said))
    return `${said || 'nothing'} is no licence that is known`;
  if (!page.startsWith('https://')) return 'the page it is from is missing';
  if (/^cc by/i.test(said) && !(by.trim() && title.trim())) return 'the maker and the title have to be named';
  return undefined;
}

/** Libraries that ask tools to keep their hands off the files. */
const BY_HAND = ['bigsoundbank.com', 'lasonotheque.org', 'opengameart.org', 'freesound.org'];

/** Whether a tool may load the file. */
export function mayFetch(file: string): boolean {
  if (!file.startsWith('https://')) return false;
  const { hostname } = new URL(file);
  return !BY_HAND.some((host) => hostname === host || hostname.endsWith(`.${host}`));
}

/**
 * One out of FSD50K, fifty thousand recordings from Freesound that a university has collected with their makers and licences,
 * and that may be loaded by tools. `clip` is where it is there: `dev/425873`. The number is that of the sound at Freesound.
 */
export const freesound = (
  clip: string,
  title: string,
  by: string,
  licence: 'CC0' | 'CC BY 3.0',
): Recording => ({
  page: `https://freesound.org/s/${clip.split('/')[1]}/`,
  title,
  by,
  licence,
  file: `https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/${clip}.wav`,
});

/** Music by Kevin MacLeod. He is named in every game that uses it. */
export const incompetech = (title: string): Recording => ({
  page: 'https://incompetech.com/music/royalty-free/music.html',
  title,
  by: 'Kevin MacLeod (incompetech.com)',
  licence: 'CC BY 4.0',
  file: `https://incompetech.com/music/royalty-free/mp3-royaltyfree/${encodeURIComponent(title)}.mp3`,
});

/** A name out of an address. One that was never an address can have a per cent sign of its own. */
const readable = (name: string): string => {
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
};

/** The one of these files that is meant. The name can go on after what the plan says, but not with another number. */
export const fileOf = ({ file }: Recording, files: string[]): string | undefined => {
  const name = readable(file.slice(file.lastIndexOf('/') + 1));
  return files.includes(name)
    ? name
    : files.find((one) => one.startsWith(name) && !/^\d/.test(one.slice(name.length)));
};

/** Not `Math.max(...)`: that takes no list as long as that of a long recording. */
const highest = (all: readonly number[]): number =>
  all.reduce((a, b) => Math.max(a, b), Number.NEGATIVE_INFINITY);

/** How loud it is every ten milliseconds, in decibels. */
export function levels(whole: Stereo): number[] {
  const long = RATE / 100;
  return Array.from({ length: Math.ceil(whole[0].length / long) }, (_, n) => {
    const power = whole.map((side) => {
      const end = Math.min((n + 1) * long, side.length);
      let sum = 0;
      for (let i = n * long; i < end; i++) sum += (side[i] as number) ** 2;
      return sum / (end - n * long);
    });
    return 10 * Math.log10(Math.max(...power, 1e-12));
  });
}

/**
 * Where something is heard in a recording, in seconds: every knock, every step. What hums and hisses between them does not
 * count. Parts that are nearer to each other than `apart` are one.
 */
export function momentsIn(whole: Stereo, apart = 0.12): [from: number, to: number][] {
  const all = levels(whole);
  const loud = highest(all);
  if (loud < -90) return [];
  const still = all.toSorted((a, b) => a - b)[Math.floor(all.length / 10)] as number;
  // Well above the hiss of the room, but what is only a little softer than the rest is never taken for silence.
  const least = Math.min(loud - 25, Math.max(still + 12, loud - 45));
  const found: [number, number][] = [];
  all.forEach((level, n) => {
    if (level < least) return;
    const last = found.at(-1);
    if (last && n / 100 - last[1] < apart) last[1] = (n + 1) / 100;
    else found.push([n / 100, (n + 1) / 100]);
  });
  // A click of the machine is no step.
  return found.filter(
    ([from, to]) => highest(all.slice(Math.round(from * 100), Math.round(to * 100))) > loud - 30,
  );
}

/**
 * The single steps of a walk, or blows of a hammer, where one goes over into the next without any silence: from the stillest
 * place before each to the stillest after it. No two of them are nearer to each other than `apart`.
 */
export function blowsIn(whole: Stereo, apart = 0.35): [from: number, to: number][] {
  const sharp = levels(whole);
  // A step on gravel is made of many small ones. Only what lasts a twentieth of a second counts.
  const all = sharp.map((_, n) => {
    const near = sharp.slice(Math.max(0, n - 2), n + 3);
    return 10 * Math.log10(near.reduce((sum, level) => sum + 10 ** (level / 10), 0) / near.length);
  });
  const loud = highest(all);
  const far = Math.round(apart * 100);
  const peaks: number[] = [];
  for (const n of all.map((_, n) => n).sort((a, b) => (all[b] as number) - (all[a] as number))) {
    if ((all[n] as number) < Math.max(loud - 12, -60)) break;
    if (peaks.every((other) => Math.abs(other - n) >= far)) peaks.push(n);
  }
  peaks.sort((a, b) => a - b);
  const stillest = (from: number, to: number) => {
    const some = all.slice(from, to + 1);
    return from + some.indexOf(Math.min(...some));
  };
  return peaks.map((peak, i) => {
    const before = Math.max(peaks[i - 1] ?? 0, peak - far);
    const after = Math.min(peaks[i + 1] ?? all.length - 1, peak + 2 * far);
    return [stillest(before, peak) / 100, stillest(peak, after) / 100];
  });
}

/** How long nothing is heard at the beginning, in seconds. A step that is late looks wrong. */
export const lateBy = (whole: Stereo): number => momentsIn(whole)[0]?.[0] ?? 0;

/** Where a tune rests, in seconds: the middle of every half second or more that is far softer than most of it. */
export function restsIn(whole: Stereo, softer = 12): number[] {
  const all = levels(whole);
  const halves = Array.from({ length: Math.floor(all.length / 50) }, (_, n) => {
    const power = all.slice(n * 50, n * 50 + 50).reduce((sum, level) => sum + 10 ** (level / 10), 0) / 50;
    return 10 * Math.log10(power);
  });
  const most = halves.toSorted((a, b) => a - b)[Math.floor(halves.length / 2)] ?? 0;
  const found: [number, number][] = [];
  halves.forEach((level, n) => {
    if (level > most - softer) return;
    const last = found.at(-1);
    if (last && last[1] === n) last[1] = n + 1;
    else found.push([n, n + 1]);
  });
  // The beginning and the end are no rests.
  return found.filter(([from, to]) => from > 0 && to < halves.length).map(([from, to]) => (from + to) / 4);
}

/** What the game gets out of a recording. Without `cuts` the silence before and after it goes. */
export function trimmed(
  whole: Stereo,
  { cuts, fade = [0.004, 0.06], overlap = 0, rate = 1, above = 0 }: Trimmed,
  which = 0,
): Stereo {
  const cut = cuts?.[which];
  const moments = cut ? [cut] : momentsIn(whole);
  const [first, last] = [moments[0], moments.at(-1)];
  if (!first || !last) throw new Error('It is silent');
  // A little air, so that the very beginning is not cut off.
  const [before, after] = cut ? [0, 0] : [0.005, 0.03];
  const [from, to] = [first[0] - before, last[1] + after].map((s) => Math.max(0, Math.round(s * RATE)));
  const cutOut = both(whole, (side) => side.slice(from, to));
  if (cutOut[0].length === 0) throw new Error(`There is nothing from ${first[0]} to ${last[1]} s`);
  const taken = both(cutOut, (side) => {
    const clear = above > 0 ? band(side, above, RATE, 2) : side;
    return rate === 1 ? clear : slowed(clear, rate);
  });
  if (overlap === 0) return both(taken, (side) => faded(side, ...fade));
  if (overlap * 3 * RATE > taken[0].length)
    throw new Error('It is too short to go round with so much overlap');
  return looped(taken, overlap);
}

/** Every recording in a game, each once, with those first whose makers have to be named. */
export const sourcesIn = (made: Record<string, { from?: Recording }>): Recording[] => {
  const all = Object.values(made).flatMap(({ from }) => (from ? [from] : []));
  return all
    .filter(
      ({ page, title }, i) => all.findIndex((other) => other.page === page && other.title === title) === i,
    )
    .sort((a, b) => Number(/^cc by/i.test(b.licence)) - Number(/^cc by/i.test(a.licence)));
};

/**
 * Lines for `credits` of the presentation. CC BY asks for the title, the maker, the address of both the work and the licence,
 * and that a change is told. Those who ask for nothing are thanked in one line, that begins with `others`.
 */
export function soundCredits(
  made: Record<string, { from?: Recording }>,
  others = 'Given away by those who recorded it:',
): string[] {
  const all = sourcesIn(made);
  const named = all.filter(({ licence }) => /^cc by/i.test(licence));
  const free = new Set(all.filter((one) => !named.includes(one)).flatMap(({ by }) => by.trim() || []));
  const short = (address: string) => address.replace(/^https:\/\/|\/$/g, '');
  return [
    ...new Set(
      named.map(
        ({ title, by, licence, page }) => `“${title}” by ${by}, ${licence}, shortened. ${short(page)}`,
      ),
    ),
    ...[...new Set(named.map(({ licence }) => licence.replace(/^\D*/, '')))]
      .sort()
      .map((version) => `CC BY ${version}: creativecommons.org/licenses/by/${version}`),
    ...(free.size > 0 ? [`${others} ${[...free].join(', ')}`] : []),
  ];
}
