import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOUD, madeOf, soundJobs, soundsOf } from '../core/sound-plan';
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
    expect(Object.values(plan.music ?? {}).flatMap(tuneProblems)).toEqual([]);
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
