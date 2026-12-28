import type { SoundPlan } from '../../core/sound-plan';
import { drag, metal, ONCE, type OnceName, thud } from '../../core/sounds';
import { inRoom, mixed } from '../../core/synth';

/** Every ready sound, one of its own, and two tunes. `node tools/sound.mjs tests/room/sound-plan.ts` makes them. */
export const plan: SoundPlan = {
  out: 'art-out/sounds',
  made: 'art-out/sounds.json',
  page: 'art-out/sounds.html',
  sounds: {
    ...Object.fromEntries(
      (Object.keys(ONCE) as OnceName[]).map((is) => [is.replaceAll(' ', '-'), { is, words: is }]),
    ),
    ...Object.fromEntries(
      (['wood', 'stone', 'grass', 'gravel', 'snow', 'mud'] as const).map((floor) => [
        `on-${floor}`,
        {
          is: 'steps' as const,
          floor,
          room: floor === 'wood' ? ('room' as const) : ('outside' as const),
          words: `steps on ${floor}`,
        },
      ]),
    ),
    wind: { is: 'wind', words: 'wind' },
    rain: { is: 'rain', words: 'rain' },
    fire: { is: 'fire', words: 'a fire crackles' },
    stream: { is: 'stream', words: 'a stream' },
    sea: { is: 'sea', words: 'the sea' },
    birds: { is: 'birds', words: 'birds' },
    night: { is: 'night', words: 'crickets, and an owl far away' },
    crowd: { is: 'crowd', words: 'many people talk' },
    clock: { is: 'clock', words: 'a clock ticks' },
    drips: { is: 'drips', words: 'water drips' },
    hollow: { is: 'hollow', words: 'a deep hum' },
    // One that is made only here, of the same pieces.
    chest: {
      words: 'a heavy lid',
      is: (by) =>
        inRoom(
          mixed(
            1.4,
            [drag(by, 0.5, 250, 1500, 60), 0, 0.4],
            [thud(by, 1.6), 0.5, 1.2],
            [metal(by, 1.2, 0.06), 0.54, 0.4],
          ),
          by,
        ),
    },
    foot: { is: 'steps', floor: 'grass', count: 1, room: 'outside', variants: 3 },
  },
  music: {
    // An old song about a bridge in France: nobody owns it any more.
    dance: {
      beat: 112,
      bar: 4,
      words: 'a merry dance',
      swing: 0.12,
      voices: {
        tune: {
          on: 'flute',
          pan: 0.2,
          notes: `g4 g4 g4/2 | a4/1 a4 a4/2 | b4/1 c5 d5 g4 | f#4 g4 a4 d4 | g4 g4 g4/2 | a4/1 a4 a4/2 | b4/1 c5 d5 g4 | a4 f#4 g4/2`,
        },
        chords: {
          on: 'pizzicato',
          pan: -0.3,
          gain: 0.5,
          notes: `-/1 b3+d4 - b3+d4 | - c4+f#4 - c4+f#4 | - b3+d4 - b3+d4 | - a3+c4 - a3+c4 | - b3+d4 - b3+d4 | - c4+f#4 - c4+f#4 | - b3+d4 - b3+d4 | - a3+c4 b3+d4/2`,
        },
        low: {
          on: 'bassoon',
          gain: 0.6,
          hold: 0.5,
          notes: `g2/2 d2/2 | d2/2 a2/2 | g2/2 b2/2 | d2/2 d3/2 | g2/2 d2/2 | d2/2 a2/2 | g2/2 b2/2 | d2/2 g2/2`,
        },
      },
    },
    // The same tune by night: as long, and in the same bars, so that one goes over into the other.
    lullaby: {
      beat: 112,
      bar: 4,
      words: 'the same tune, softly',
      voices: {
        tune: {
          on: 'music box',
          notes: `g4 g4 g4/2 | a4/1 a4 a4/2 | b4/1 c5 d5 g4 | f#4 g4 a4 d4 | g4 g4 g4/2 | a4/1 a4 a4/2 | b4/1 c5 d5 g4 | a4 f#4 g4/2`,
        },
        chords: {
          on: 'strings',
          gain: 0.3,
          notes: `g3+d4/4 | d3+c4 | g3+b3 | d3+a3 | g3+d4 | d3+c4 | g3+b3 | d3+c4/2 g3+b3/2`,
        },
      },
      room: { length: 2, wet: 0.3 },
    },
  },
};
