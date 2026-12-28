# Sounds and music

Where the sounds of a game come from, and how they get into it. The guide [from-a-book.md](from-a-book.md) says when. How they are played, with rooms, steps, music that waits for the end of a bar and words for those who do not hear, is in [README.md](../README.md).

A game needs no sound to begin with, and a game without any has no settings for them either.

## Where from

| Way | Good for | Mind |
|---|---|---|
| **Calculated**, with `tools/sound.mjs` | Everything small: steps, doors, weather, animals that are allowed to be a little funny. Old tunes on simple instruments. Nobody owns them, and every one can be changed by a number | It sounds like a drawing of the thing, and not like a photograph. An orchestra or a singer can not be made like this |
| **Recorded by the maker**, with a telephone | A voice, the kettle at home, a real door | Everybody who is heard must have agreed |
| **Free recordings** | Real birds, real rain, real players | Two rights in music, the tune and the recording: both have to be free. A line in `CREDITS.md` for each, with the page it is from |
| **Made for the game by somebody** | Music that is remembered | What was agreed is written down |

**Free recordings, looked up on 28 December 2026.** At [Freesound](https://freesound.org/help/faq/) every sound has one of three licences: CC0, with which one may do what one likes; CC BY, for which the maker, the name of the sound, the page and the licence are named; and CC BY-NC, which is not for a game that is ever sold. So take CC0 first and leave NC alone. An old recording is free in the United States a hundred years after it was published, if that was from 1923 to 1946 ([US Copyright Office](https://www.copyright.gov/music-modernization/pre1972-soundrecordings/)): in 2026 those until 1925. Other countries have their own terms. Pages with music that say of themselves that it is free, such as [Musopen](https://musopen.org/faq/) and [Kenney](https://kenney.nl/support), did not let themselves be read by a tool: read there yourself what is said about the very recording that you take.

## Calculated sounds

A plan, `art/sounds.ts`, tells what there is. It is not shipped with the game.

```ts
import type { SoundPlan } from '../src/engine/core/sound-plan';

export const plan: SoundPlan = {
  out: 'public/sounds',
  made: 'src/show/sounds.json',
  sounds: {
    knock: { is: 'knock', count: 3, words: 'somebody knocks' },
    grass: { is: 'steps', floor: 'grass', count: 1, room: 'outside', variants: 4 },
    street: { is: 'birds' },
  },
  music: {
    morning: {
      beat: 96,
      bar: 4,
      voices: {
        tune: { on: 'flute', notes: 'g4 b4 d5/2 | c5/1 a4 g4/2' },
        low: { on: 'plucked bass', notes: 'g2/2 d2 | c2/2 g2' },
      },
    },
  },
};
```

```sh
npm run sounds                      # makes what is new or has changed, about a second each, the long ones twenty
npm run sounds -- knock             # only this one, again
npm run sounds -- --alone           # the page to listen to as one file, for sending
```

It needs `ffmpeg`, which makes the two kinds of file that all browsers can play between them. In the presentation:

```ts
import { type MadeSound, soundsOf } from '../engine/core/sound-plan';
import made from './sounds.json';

sounds: soundsOf(made as Record<string, MadeSound>, `${import.meta.env.BASE_URL}sounds/`),
steps: () => ['grass-1', 'grass-2', 'grass-3', 'grass-4'],
loops: ({ view }) => (view === 'street' ? { street: 1 } : {}),
music: () => ({ name: 'morning' }),
```

**The ready ones** are in `core/sounds.ts`. Heard once: `steps`, `knock`, `door opens`, `door shuts`, `locked`, `unlock`, `drawer`, `drag`, `thud`, `crash`, `glass breaks`, `glass`, `stone`, `metal`, `coins`, `paper`, `cloth`, `whoosh`, `splash`, `bite`, `bell`, `thunder`, `magic`, `all right`, `not that`, `bird`, `crow`, `owl`, `hen`, `cock`, `cat`, `dog`, `cow`, `sheep`, `horse`, `hoofs`, `growl`, `sneeze`, `snore`. In the background: `wind`, `rain`, `fire`, `stream`, `sea`, `birds`, `night`, `crowd`, `clock`, `drips`, `hollow`. Each takes a `size`, a `room` (`outside`, `room`, `hall`, `cellar`, `church`), a `pan`, some of them a `floor` (`wood`, `stone`, `grass`, `gravel`, `snow`, `mud`) and a `count`. A bark with the size 2 is a large dog, a sneeze with the size 3 is a dragon.

**Those of the game's own** are made of the same pieces: something of wood, metal, glass or stone that is struck, something soft that falls, something that is dragged, something that creaks, a voice without words. `is` takes a function instead of a name:

```ts
chest: {
  words: 'a heavy lid',
  is: (by) => inRoom(mixed(1.4, [drag(by, 0.5), 0, 0.4], [thud(by, 1.6), 0.5], [metal(by, 1.2, 0.06), 0.54, 0.4]), by),
},
```

Think of what touches what: what it is made of, how large it is, how hard it is hit, and what comes a moment later. A sound with two or three moments, such as a latch, a creak and a bump, is believed more easily than a single one.

## Music

A tune is written as text: `c4` is the middle of the piano, `f#3`, `bb4`, `/2` for two beats, `c4+e4+g4` for what sounds together, `-` for a rest, `|` for the end of a bar. A bar with too many or too few beats is told. The instruments: `piano`, `old piano`, `harpsichord`, `guitar`, `harp`, `plucked bass`, `pizzicato`, `flute`, `clarinet`, `oboe`, `bassoon`, `horn`, `strings`, `fiddle`, `organ`, `accordion`, `music box`, `bells`, `marimba`, `drum`, `shaker`.

What works, with so few means:

- **A real old tune** is worth more than one that was invented in a minute. Folk songs and dances of the country and the time of the book, whose makers are unknown or long dead. Write down in `CREDITS.md` where the notes are from
- **One melody for the whole game**, on other instruments in every place, in other lengths of notes, or with only its first bars. The players then know the story by ear. Two versions with the same `beat` and as many bars go over into each other with `along`
- **Three voices are enough**: the melody, something that sounds together under it, and something low. The melody on what is blown or bowed, the others on what is plucked
- **Leave it out.** Music that never stops is not heard any more. It comes where a part begins, where something succeeds, where the story turns, and at the end

## How loud

As the plan makes them: what is done at -23 LUFS, music at -27, the background at -31, and no peak above -1.5 dB. The first number is the -23 of [EBU R 128](https://tech.ebu.ch/files/live/sites/tech/files/shared/r/r128v5_0.pdf), and Sony asks nearly the same of games, -24 and peaks of -1 at most ([Audiokinetic](https://blog.audiokinetic.com/loudness-processing-best-practice-chapter-3-scalable-loudness-processing-for-games/), from a summary of the page). How much music and background stand below is ours: tables for games differ among themselves, but they have music two to six under speech and the background about eight. The volume of each kind is in the settings of the player.

## Before it is good

No tool can tell whether a sound is good. The page `art/sounds.html` has all of them with a line beside each for what is wrong. **The maker listens to it before the sounds are called done**, on loudspeakers and with headphones. Whoever has only read the numbers says so.

Then play the game once with the sound off: everything that has to be known is still told (A3). And once with closed eyes: is it clear where one is, and that one has done something?
