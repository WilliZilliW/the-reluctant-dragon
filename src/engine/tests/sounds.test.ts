import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { doubtsAbout, faultsIn, UNWANTED } from '../core/hearing';
import {
  blowsIn,
  fileOf,
  freesound,
  lateBy,
  licenceProblem,
  mayFetch,
  momentsIn,
  restsIn,
  soundCredits,
  trimmed,
} from '../core/recordings';
import {
  LOUD,
  likesIn,
  madeBar,
  madeOf,
  recordingsIn,
  type SoundJob,
  soundJobs,
  soundsOf,
} from '../core/sound-plan';
import { ALWAYS, ONCE, type OnceName, ready, step } from '../core/sounds';
import {
  band,
  chance,
  fourier,
  levelled,
  looped,
  loudnessOf,
  peakOf,
  RATE,
  type Stereo,
  shaped,
  tone,
  wavOf,
} from '../core/synth';
import {
  barOf,
  hertz,
  INSTRUMENTS,
  played,
  readNotes,
  secondsOf,
  type Tune,
  tuneProblems,
} from '../core/tune';
import { plan } from './room/sound-plan';

const twice = (seconds: number, hz: number): Stereo => [tone(seconds, hz), tone(seconds, hz)];

describe('arithmetic', () => {
  it('goes to frequencies and back without a loss', () => {
    const by = chance(3);
    const re = Float64Array.from({ length: 256 }, by.bell);
    const [there, im] = [re.slice(), new Float64Array(256)];
    fourier(there, im);
    fourier(there, im, true);
    for (const [i, x] of re.entries()) expect(there[i]).toBeCloseTo(x, 9);
  });

  it('keeps what is between two frequencies', () => {
    const loud = (hz: number) => peakOf([band(tone(0.3, hz), 400, 1000), band(tone(0.3, hz), 400, 1000)]);
    expect(loud(640)).toBeGreaterThan(-3);
    expect(loud(60)).toBeLessThan(-20);
    expect(loud(9000)).toBeLessThan(-20);
  });

  it('measures loudness as people hear it', () => {
    // The tone that the rule itself is checked with: as loud as there can be on both sides, it is 0 LUFS.
    expect(loudnessOf(twice(1, 997))).toBeCloseTo(0, 0);
    // What is deep is heard less.
    expect(loudnessOf(twice(1, 40))).toBeLessThan(loudnessOf(twice(1, 1000)) - 3);
    const soft = levelled(twice(1, 997), -23);
    expect(loudnessOf(soft)).toBeCloseTo(-23, 1);
    // A click can not be made louder than there is room for.
    const click: Stereo = [shaped(0.5, (t) => (t < 0.0005 ? 1 : 0)), shaped(0.5, () => 0)];
    expect(peakOf(levelled(click, -10))).toBeLessThanOrEqual(-1.4);
  });

  it('is the same every time', () => {
    const [a, b, c] = [step(chance(5)), step(chance(5)), step(chance(6))];
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it('goes round without a seam', () => {
    const by = chance(2);
    const [left] = looped(
      [shaped(3, by.bell), shaped(3, by.bell)].map((wave) => band(wave, 80, 400)) as Stereo,
      0.5,
    );
    const jumps = Array.from({ length: left.length - 1 }, (_, i) =>
      Math.abs((left[i + 1] ?? 0) - (left[i] ?? 0)),
    );
    const usual = Math.max(...jumps.slice(0, 5000));
    expect(Math.abs((left[0] ?? 0) - (left.at(-1) ?? 0))).toBeLessThan(usual * 1.5);
    expect(left.length / RATE).toBeCloseTo(2.5, 2);
  });

  it('writes a file that others can read', () => {
    const file = wavOf(twice(0.01, 400));
    expect(new TextDecoder().decode(file.slice(0, 4))).toBe('RIFF');
    expect(file.length).toBe(44 + 480 * 4);
  });
});

describe('ready sounds', () => {
  // The long ones are only made by the tool, because they take seconds.
  it.each(
    (Object.keys(ONCE) as OnceName[]).filter((name) => !['bell', 'thunder', 'magic', 'crash'].includes(name)),
  )('%s is heard', (name) => {
    const heard = ready(name, chance(4), { size: 1 });
    expect(heard.every((side) => side.every(Number.isFinite))).toBe(true);
    expect(heard[0].length / RATE).toBeGreaterThan(0.3);
    expect(loudnessOf(heard)).toBeGreaterThan(-60);
    // It does not end with a click.
    const [most, last] = [peakOf(heard), Math.abs(heard[0].at(-1) ?? 0)];
    expect(20 * Math.log10(last + 1e-9)).toBeLessThan(most - 30);
  });

  it('no name means two things', () => {
    expect(Object.keys(ONCE).filter((name) => name in ALWAYS)).toEqual([]);
  });
});

describe('tunes', () => {
  it('reads notes', () => {
    expect(hertz('a4')).toBe(440);
    expect(hertz('c4')).toBeCloseTo(261.63, 1);
    expect(hertz('bb3')).toBeCloseTo(hertz('a#3'), 6);
    expect(readNotes('c4 d4/2 | - e4+g4/1!')).toEqual({
      beats: 6,
      bars: [3, 3],
      notes: [
        { at: 0, beats: 1, hz: [hertz('c4')], gain: 1 },
        { at: 1, beats: 2, hz: [hertz('d4')], gain: 1 },
        { at: 5, beats: 1, hz: [hertz('e4'), hertz('g4')], gain: 1.35 },
      ],
    });
  });

  it('tells what is written wrong', () => {
    const tune = (melody: string, low = 'c3/4 | c3'): Tune => ({
      beat: 120,
      bar: 4,
      voices: { melody: { on: 'flute', notes: melody }, low: { on: 'piano', notes: low } },
    });
    expect(tuneProblems(tune('c4/1 d4 e4 f4 | g4/4'))).toEqual([]);
    expect(tuneProblems(tune('c4/1 d4 e4 f4 | g4/4 | a4/4')).at(-1)).toContain(
      'low is 8 beats long, and the longest voice 12',
    );
    expect(tuneProblems(tune('c4/1 d4 e4 h4 | g4/4'))[0]).toContain('"h4" is not a note');
    expect(tuneProblems(tune('c4/1 d4 e4 f4 | g4/3'))[0]).toContain('bar 2 has 3 beats and not 4');
    // A short voice goes round under a long one.
    expect(tuneProblems(tune('c4/1 d4 e4 f4 | g4/4', 'c3/4'))).toEqual([]);
  });

  it('lasts as long as its beats, and goes round', () => {
    const tune: Tune = {
      beat: 240,
      bar: 2,
      voices: { one: { on: 'marimba', notes: 'c4 e4 | g4 e4' } },
      room: { wet: 0 },
    };
    expect(secondsOf(tune)).toBe(1);
    expect(barOf(tune)).toBe(0.5);
    const [left] = played(tune);
    expect(left.length).toBe(RATE);
    // What rings on at the end is heard at the beginning.
    expect(played({ ...tune, once: true })[0].length).toBeGreaterThan(RATE);
  });

  it.each(Object.keys(INSTRUMENTS) as (keyof typeof INSTRUMENTS)[])(
    '%s plays the note that is asked for',
    (name) => {
      const wave = INSTRUMENTS[name](220, 0.5, chance(1));
      expect(wave.every(Number.isFinite)).toBe(true);
      const most = peakOf([wave, wave]);
      // None of them is so much louder that one could not play them together.
      expect(most).toBeGreaterThan(-16);
      expect(most).toBeLessThan(14);
    },
  );
});

describe('the plan', () => {
  it('knows what is to be made', () => {
    const jobs = soundJobs(plan);
    const of = (name: string) => jobs.find((job) => job.name === name);
    expect(of('wind')?.bus).toBe('ambience');
    expect(of('wind')?.lufs).toBe(LOUD.ambience);
    expect(of('knock')?.bus).toBe('effects');
    expect(of('dance')?.bus).toBe('music');
    expect(['foot-1', 'foot-2', 'foot-3'].every(of)).toBe(true);
    expect(new Set(jobs.map(({ name }) => name)).size).toBe(jobs.length);
    expect(Object.values(plan.music ?? {}).flatMap((one) => ('is' in one ? [] : tuneProblems(one)))).toEqual(
      [],
    );
  });

  it('makes only what has changed', () => {
    const [job] = soundJobs({ out: '', made: '', sounds: { knock: { is: 'knock' } } });
    const [other] = soundJobs({ out: '', made: '', sounds: { knock: { is: 'knock', count: 2 } } });
    if (!job || !other) throw new Error('No jobs');
    expect(madeOf(job)).toBe(madeOf(structuredClone(job)));
    expect(madeOf(job)).not.toBe(madeOf(other));
  });

  it('gives the files to the game', () => {
    const made = {
      knock: {
        files: ['knock.ogg', 'knock.m4a'],
        bus: 'effects' as const,
        words: 'a knock',
        seconds: 1,
        of: 'x',
      },
    };
    expect(soundsOf(made, '/sounds/')).toEqual({
      knock: {
        urls: ['/sounds/knock.ogg', '/sounds/knock.m4a'],
        bus: 'effects',
        words: 'a knock',
        bar: undefined,
      },
    });
  });
});

describe('recordings', () => {
  const door = freesound('dev/302', 'Creaking door', 'Joe', 'CC0');
  /** What the maker has recorded. */
  const kettle = { ...door, file: '0302' };
  const birds = {
    page: 'https://example.org/birds',
    title: 'Birds in May',
    by: 'Ann',
    licence: 'CC BY 4.0',
    file: 'https://example.org/files/Birds%20in%20May.ogg',
  };
  /** Silence, a loud moment, silence, and a second one. */
  const twoKnocks = (): Stereo => {
    const wave = new Float64Array(4 * RATE);
    for (const at of [1, 2.5]) for (let i = 0; i < 0.2 * RATE; i++) wave[at * RATE + i] = Math.sin(i / 9);
    return [wave, wave.slice()];
  };

  it('need a licence that lets a game be sold and changed', () => {
    const of = (licence: string) => licenceProblem({ ...birds, licence });
    for (const fine of ['CC0', 'public domain', 'Public Domain', 'CC BY 3.0'])
      expect(of(fine)).toBeUndefined();
    for (const not of ['CC BY-NC 4.0', 'CC BY-ND 4.0', 'CC BY-SA 4.0', 'free', 'royalty free', ''])
      expect(of(not), not).toBeTruthy();
    expect(licenceProblem({ ...birds, by: '' })).toMatch(/maker/);
    expect(licenceProblem({ ...birds, page: '' })).toMatch(/page/);
    expect(licenceProblem(door)).toBeUndefined();
  });

  it('are left alone by tools where the library asks for that', () => {
    expect(mayFetch(birds.file)).toBe(true);
    expect(mayFetch(door.file)).toBe(true);
    expect(mayFetch(kettle.file)).toBe(false);
    expect(mayFetch('https://bigsoundbank.com/UPLOAD/mp3/0302.mp3')).toBe(false);
    expect(mayFetch('https://www.opengameart.org/x.ogg')).toBe(false);
  });

  it('are found by how their name begins', () => {
    expect(fileOf(kettle, ['03021.mp3', '0302.wav'])).toBe('0302.wav');
    expect(fileOf(kettle, ['0302-kettle.mp3'])).toBe('0302-kettle.mp3');
    expect(fileOf(kettle, ['03021.mp3'])).toBeUndefined();
    expect(fileOf(door, ['302.wav'])).toBe('302.wav');
    expect(fileOf(birds, ['Birds in May.ogg'])).toBe('Birds in May.ogg');
  });

  it('lose the silence round them, or give what is cut out of them', () => {
    const seconds = ([left]: Stereo) => left.length / RATE;
    expect(seconds(trimmed(twoKnocks(), {}))).toBeCloseTo(1.735, 2);
    const cuts: [number, number][] = [
      [1, 1.2],
      [2.4, 2.8],
    ];
    expect(seconds(trimmed(twoKnocks(), { cuts }, 1))).toBeCloseTo(0.4, 3);
    const [first] = trimmed(twoKnocks(), { cuts }, 0);
    expect(first[0]).toBe(0);
    expect(Math.abs(first.at(-1) as number)).toBeLessThan(0.001);
    expect(seconds(trimmed(twoKnocks(), { cuts: [[0, 4]], overlap: 1 }))).toBeCloseTo(3, 3);
    expect(() => trimmed(twoKnocks(), { cuts: [[5, 6]] })).toThrow(/nothing from 5/);
    expect(() => trimmed([new Float64Array(99), new Float64Array(99)], {})).toThrow(/silent/);
  });

  it('go slower and lower, and lose what hums under them', () => {
    const crossings = ([left]: Stereo) =>
      left.filter((x, i) => i > 0 && x >= 0 && (left[i - 1] as number) < 0).length;
    const seconds = ([left]: Stereo) => left.length / RATE;
    const sung = shaped(2, (t) => Math.sin(2 * Math.PI * 400 * t) * 0.5);
    const cuts: [number, number][] = [[0.5, 1.5]];
    const slow = trimmed([sung, sung], { cuts, rate: 0.5 });
    expect(seconds(slow)).toBeCloseTo(2, 3);
    expect(crossings(slow) / seconds(slow)).toBeCloseTo(200, -1);
    const fast = trimmed([sung, sung], { cuts, rate: 2 });
    expect(seconds(fast)).toBeCloseTo(0.5, 3);
    expect(crossings(fast) / seconds(fast)).toBeCloseTo(800, -1);
    const humming = shaped(2, (t) => Math.sin(2 * Math.PI * 30 * t) * 0.5);
    const loud = ([left]: Stereo) => Math.hypot(...left.slice(RATE / 4, RATE / 2));
    expect(loud(trimmed([humming, humming], { cuts, above: 150 }))).toBeLessThan(
      loud(trimmed([humming, humming], { cuts })) / 100,
    );
    expect(loud(trimmed([sung, sung], { cuts, above: 80 }))).toBeGreaterThan(
      loud(trimmed([sung, sung], { cuts })) * 0.98,
    );
  });

  it('tell where they begin, and a tune where it rests', () => {
    expect(lateBy(twoKnocks())).toBeGreaterThan(0.5);
    expect(lateBy(trimmed(twoKnocks(), {}))).toBeLessThan(0.02);
    const tune = shaped(8, (t) => Math.sin(2 * Math.PI * 300 * t) * (t > 4 && t < 5 ? 0.01 : 0.5));
    expect(restsIn([tune, tune])).toEqual([4.5]);
  });

  it('are cut into several pieces of the same tune', () => {
    const cuts: [number, number][] = [
      [0, 20],
      [20, 44],
    ];
    const plan = {
      out: '',
      made: '',
      music: { tale: { is: birds, beat: 120, cuts, rate: 0.5, words: 'a harp' } },
    };
    const jobs = soundJobs(plan);
    expect(jobs.map(({ name }) => name)).toEqual(['tale-1', 'tale-2']);
    // Slower, so a bar of four beats takes four seconds.
    expect(jobs.map(madeBar)).toEqual([4, 4]);
    expect(likesIn(plan, ['tale-1', 'tale-2'])).toEqual({ 'tale-1': 'a harp', 'tale-2': 'a harp' });
  });

  it('are heard where something happens, and not where the room only hisses', () => {
    const by = chance(3);
    const [left, right] = twoKnocks();
    const hissing: Stereo = [left.map((x) => x + by.between(-0.01, 0.01)), right];
    const near = momentsIn(hissing).flat();
    expect(near).toHaveLength(4);
    for (const [i, at] of [1, 1.2, 2.5, 2.7].entries()) expect(near[i]).toBeCloseTo(at, 1);
    // Rain is loud all the time, and nothing of it is silence.
    const rain = Float64Array.from({ length: RATE }, () => by.between(-0.5, 0.5));
    expect(momentsIn([rain, rain])).toEqual([[0, 1]]);
  });

  it('are looked at again when they do not sound like what they should be', () => {
    const quiet = Object.fromEntries(UNWANTED.map((one) => [one, 0.05]));
    const heard = { ...quiet, 'a door creaks': 0.45, 'a bell': 0.1 };
    expect(doubtsAbout('a door creaks', heard)).toEqual([]);
    expect(doubtsAbout('a door creaks', { ...heard, 'a bell': 0.6 })).toEqual(['sounds more like "a bell"']);
    expect(doubtsAbout('a door creaks', { ...heard, 'cars and traffic': 0.42 })).toEqual([
      'one hears "cars and traffic" in it',
    ]);
    expect(doubtsAbout('a bell', { ...quiet, 'a bell': 0.1 })).toEqual(['does not sound much like "a bell"']);
    // Somebody who wants birds is not told that there are birds.
    expect(doubtsAbout('birds singing', { ...quiet, 'birds singing': 0.6 })).toEqual([]);
  });

  it('are looked at again when they are badly recorded', () => {
    const [left, right] = twoKnocks();
    expect(faultsIn([left, right])).toEqual([]);
    const by = chance(4);
    const hissing = left.map((x) => x + by.between(-0.08, 0.08));
    expect(faultsIn([hissing, hissing])).toEqual([expect.stringMatching(/under it all the time/)]);
    expect(faultsIn([hissing, hissing], true)).toEqual([]);
    const loud = Float64Array.from({ length: RATE }, (_, i) =>
      Math.max(-0.5, Math.min(0.5, Math.sin((i / RATE) * 2 * Math.PI * 200))),
    );
    expect(faultsIn([loud, loud], true)).toEqual([expect.stringMatching(/too loud/)]);
  });

  it('give single steps even when there is no silence between them', () => {
    const by = chance(5);
    // Something crunches all the time, and more so at every step.
    const steps = [0.4, 1, 1.55, 2.1];
    const walk = Float64Array.from({ length: 2.6 * RATE }, (_, i) => {
      const near = Math.max(...steps.map((at) => Math.exp(-(((i / RATE - at) / 0.06) ** 2))));
      return by.between(-0.5, 0.5) * (0.12 + near);
    });
    expect(momentsIn([walk, walk])).toHaveLength(1);
    const found = blowsIn([walk, walk]);
    expect(found).toHaveLength(4);
    for (const [i, [from, to]] of found.entries()) {
      expect(from).toBeLessThan((steps[i] as number) - 0.05);
      expect(to).toBeGreaterThan((steps[i] as number) + 0.05);
      expect(to).toBeLessThanOrEqual(found[i + 1]?.[0] ?? 2.6);
    }
  });

  it('are listened to by what the plan says of them', () => {
    const plan = {
      out: '',
      made: '',
      sounds: {
        door: { is: door, words: 'the door!', like: 'a heavy door creaks' },
        steps: {
          is: door,
          like: 'footsteps on gravel',
          cuts: [[0, 1] as [number, number], [1, 2] as [number, number]],
        },
        click: { is: door },
      },
      music: { morning: { is: birds, words: 'birds' } },
    };
    expect(likesIn(plan, ['door', 'steps-1', 'steps-2', 'click', 'morning'])).toEqual({
      door: 'a heavy door creaks',
      'steps-1': 'footsteps on gravel',
      'steps-2': 'footsteps on gravel',
      morning: 'birds',
    });
  });

  it('take the place of a draft when somebody has fetched them', () => {
    const plan = {
      out: '',
      made: '',
      sounds: {
        door: { is: door, draft: 'door opens' as const },
        steps: {
          is: door,
          draft: 'steps' as const,
          cuts: [[0, 1] as [number, number], [1, 2] as [number, number]],
        },
        street: { is: birds, overlap: 2 },
      },
      music: { morning: { is: birds, beat: 120, bar: 3 } },
    };
    const names = (jobs: ReturnType<typeof soundJobs>) =>
      jobs.map((job) => `${job.name} ${job.bus} ${'from' in job ? 'recorded' : 'calculated'}`);
    expect(names(soundJobs(plan, () => false))).toEqual([
      'door effects calculated',
      'steps-1 effects calculated',
      'steps-2 effects calculated',
    ]);
    const jobs = soundJobs(plan);
    expect(names(jobs)).toEqual([
      'door effects recorded',
      'steps-1 effects recorded',
      'steps-2 effects recorded',
      'street ambience recorded',
      'morning music recorded',
    ]);
    expect(madeBar(jobs[4] as SoundJob)).toBe(1.5);
    // The draft is made again as soon as there is a recording.
    expect(madeOf(jobs[0] as SoundJob)).not.toBe(madeOf(soundJobs(plan, () => false)[0] as SoundJob));
    expect(recordingsIn(plan).map(([name]) => name)).toEqual(['door', 'steps', 'street', 'morning']);
  });

  it('name those first who have to be named, and everybody once', () => {
    const made = { a: { from: door }, b: { from: birds }, c: { from: door }, d: {} };
    expect(soundCredits(made)).toEqual([
      `“Birds in May” by Ann, CC BY 4.0, shortened. ${birds.page.slice(8)}`,
      'CC BY 4.0: creativecommons.org/licenses/by/4.0',
      'Given away by those who recorded it: Joe',
    ]);
    expect(soundCredits({ a: { from: door } }, 'Thanks to')).toEqual(['Thanks to Joe']);
  });
});

it('the guide to sounds names all that there is, and nothing else', () => {
  const guide = readFileSync(join(import.meta.dirname, '../docs/sound.md'), 'utf8');
  const listed = (after: string) => {
    const from = guide.indexOf(after) + after.length;
    return guide.slice(from, guide.indexOf('.', from)).replaceAll('`', '').split(', ').sort();
  };
  expect(listed('Heard once: ')).toEqual(Object.keys(ONCE).sort());
  expect(listed('In the background: ')).toEqual(Object.keys(ALWAYS).sort());
  expect(listed('The instruments: ')).toEqual(Object.keys(INSTRUMENTS).sort());
});
