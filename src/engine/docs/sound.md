# Sounds and music

Where the sounds of a game come from, and how they get into it. The guide [from-a-book.md](from-a-book.md) says when. How they are played, with rooms, steps, music that waits for the end of a bar and words for those who do not hear, is in [README.md](../README.md).

A game needs no sound to begin with, and a game without any has no settings for them either.

## Where from

**The sounds of a finished game are recordings.** Calculated ones sound like a drawing of the thing, and are only a draft that can be heard until the recording is there. Decided by Vili on 28 December 2026.

**These let a tool load their files**, so Claude finds and fetches everything by itself, and nobody has to download anything:

| Library | What is there | Licences |
|---|---|---|
| [Freesound](https://freesound.org/help/faq/), as [FSD50K](https://zenodo.org/records/4060432) | About 43 000 recordings that a game may use, from a third of a second to half a minute: things, people, animals, weather, instruments. A university has collected them, with the maker and the licence of each | CC0 for nearly half of them, CC BY for the others |
| [Incompetech](https://incompetech.com/music/royalty-free/faq.html) | Music in every mood, by Kevin MacLeod, with instruments and beats a minute in the list | CC BY: he is named where the player finds it |
| **The maker's telephone** | A voice, the kettle at home, a real door | Everybody who is heard must have agreed |

Looked up on 28 December 2026. FSD50K is thin in cloth that tears, zips, straw and windows of a house, and its words come from the descriptions: "lion roar" can be a man with a microphone. The label "Human voice" beside it tells.

Others ask tools to stay away, and that is respected. Wikimedia Commons has longer recordings, but its [robots.txt](https://commons.wikimedia.org/robots.txt) closes the address by which a tool would search, and its [rules for robots](https://wikitech.wikimedia.org/wiki/Robot_policy) ask to honour every line of that file, although the [rules of the interface itself](https://www.mediawiki.org/wiki/API:Etiquette) welcome tools that say who runs them. So `find-sound` does not ask there. A file from Commons whose page somebody knows can stand in the plan like any other. OpenGameArt lets none in, Pixabay did not answer one, Freesound itself wants an account, and [BigSoundBank](https://bigsoundbank.com/ai.txt) lets them search but not load. FreePD has closed.

**Believe a licence only if it is given by whoever made the recording.** In the [Internet Archive](https://archive.org/developers/metadata-schema/index.html) anybody who uploads something fills in the licence, and the sounds of well-known animated films stand there as free. Take from there only what somebody has clearly recorded themselves. The same goes for every other library: read the description. "From C-Span" or "from the film" means that it was not theirs to give.

**Music has two rights**, the tune and the recording, and both have to be free. An old recording is free in the United States a hundred years after it was published, if that was from 1923 to 1946 ([US Copyright Office](https://www.copyright.gov/music-modernization/pre1972-soundrecordings/)): in 2026 those until 1925. Other countries have their own terms.

What a game can use: `CC0`, `public domain` and `CC BY`, for which the maker, the title and the licence are named in the game. NC forbids selling, ND forbids cutting, and SA asks the same licence for whatever is made of it. `npm run sounds` refuses all three.

## Recordings

First look for them. Take more than one of each to choose from:

```sh
npm run find-sound -- door creak --under 5      # what there is, how long, by whom, and the line for the plan
npm run find-sound -- birds village --over 20 --free   # long enough to go round, and nobody has to be named
npm run find-sound -- medieval flute --music
```

A plan, `art/sounds.ts`, tells what the game uses. It is not shipped with the game.

```ts
import { freesound, incompetech } from '../src/engine/core/recordings';
import type { SoundPlan } from '../src/engine/core/sound-plan';

export const plan: SoundPlan = {
  out: 'public/sounds',
  made: 'src/show/sounds.json',
  sounds: {
    door: { is: freesound('dev/12345', 'Old door', 'somebody', 'CC0'), words: 'the door creaks', like: 'a heavy wooden door creaks open' },
    // Single steps out of a walk: grass-1, grass-2, grass-3.
    grass: { is: freesound('eval/23456', 'Walking in grass', 'somebody', 'CC0'), cuts: [[0.4, 0.8], [1.1, 1.5], [1.8, 2.2]] },
    // A man who snores, slower and lower, and without the hum of the room: a dragon.
    dragon: { is: freesound('dev/34567', 'Snoring', 'somebody', 'CC0'), rate: 0.7, above: 40, overlap: 0.5, words: 'the dragon snores' },
    // A minute that goes round without a seam.
    street: { is: { page: 'https://...', title: '...', by: '...', licence: 'CC BY 4.0', file: 'https://....ogg' }, cuts: [[10, 72]], overlap: 2 },
  },
  music: { morning: { is: incompetech('The Britons'), beat: 180, cuts: [[0, 64]], overlap: 0.05 } },
};
```

```sh
npm run sounds                      # loads the recordings, cuts them, and makes them equally loud
npm run sounds -- --moments grass   # where something is heard in a recording, every single step, and where a tune rests: for cuts
npm run sounds -- knock             # only this one, again
npm run sounds -- --hear            # a model listens to all of them, see below
npm run sounds -- --alone           # the page to listen to as one file, for sending
```

- The recordings lie in `art/recordings/` as they came. What the maker has recorded is put there by hand, with its name as `file`. The folder is large and not kept in git, except for the list of sources: the tool can fetch everything in it again, and what the game plays lies in `public/`. Add your own recordings with `git add -f`.
- `draft` is a calculated sound that is heard as long as the recording is missing. The tool names the drafts every time.
- Without `cuts` the silence before and after a sound goes by itself. With them the tool tells when one begins with quiet: a foot that is heard later than it comes down looks wrong.
- Several `cuts` give `grass-1`, `grass-2` and so on, and of a tune several pieces for several moments of the story.
- `rate` makes a sound slower and lower or faster and higher, and `above` takes away the wind and the hum under it. The model listens to what comes of it.
- `art/recordings/SOURCES.md` is written by the tool: every page, maker and licence, and where it is heard. `CREDITS.md` of the game points to it. `credits: [{ heading: 'Sounds and music', lines: soundCredits(made) }]` in the presentation names everybody on the last page, with the addresses that CC BY asks for. Who asks for nothing is thanked in one line, whose beginning is the second argument.
- A library may want to know how the user of a tool can be reached. Nothing is sent about them unless they say so: `CONTACT=... npm run sounds`.

It needs `ffmpeg`, which makes the two kinds of file that all browsers can play between them. In the presentation:

```ts
import { type MadeSound, soundsOf } from '../engine/core/sound-plan';
import made from './sounds.json';

sounds: soundsOf(made as Record<string, MadeSound>, `${import.meta.env.BASE_URL}sounds/`),
steps: () => ['grass-1', 'grass-2', 'grass-3'],
loops: ({ view }) => (view === 'street' ? { street: 1 } : {}),
music: () => ({ name: 'morning' }),
```

How a sound gets from the story to the ear:

```ts
turn.say({ text: 'It falls into the well.', sound: 'splash' });   // with a line
turn.cue('splash');                                               // by itself, without a line and without a show
cues: { storm: async ({ sound, camera, wait }) => { sound.play('thunder', { gain: 0.8, pan: -0.5, delay: 0.2 }); ... } }
```

`missingOnStage` names every sound that a line or a place asks for and that is not there.

**The words for the sounds are shown from the beginning**, `[a splash]`, until a player turns them off: whoever needs them would not find them in the settings by ear. So they are a part of how the game looks. Write them short, and leave them out for what tells nothing, such as steps. When several background sounds begin together, the words of the last one in `loops` are read.

**What to look for.** Let `--hear` put them in order, see [below](#before-it-is-good), and read the descriptions of the first three. What touches what: what it is made of, how large it is, how hard it is hit. The recording should have nothing else in it: no voices, no cars, no birds in a cellar. All sounds of one place should come from rooms of the same kind, or the door is in a church and the lamp in a cupboard. A recording that is too long can be cut, but one with an echo can not be dried.

## Calculated sounds, for a draft

Everything small can be calculated: steps, doors, weather, animals, old tunes on simple instruments. So a game has a sound in every place from the first day, and one hears where one is missing. Before the game is finished a recording takes its place.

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

Look for a recording by real players first, of a tune that is old enough: see above. For a draft, or where a music box is wanted that sounds like one, a tune is written as text: `c4` is the middle of the piano, `f#3`, `bb4`, `/2` for two beats, `c4+e4+g4` for what sounds together, `-` for a rest, `|` for the end of a bar. A bar with too many or too few beats is told. The instruments: `piano`, `old piano`, `harpsichord`, `guitar`, `harp`, `plucked bass`, `pizzicato`, `flute`, `clarinet`, `oboe`, `bassoon`, `horn`, `strings`, `fiddle`, `organ`, `accordion`, `music box`, `bells`, `marimba`, `drum`, `shaker`.

What works:

- **A real old tune** is worth more than one that was invented in a minute. Folk songs and dances of the country and the time of the book, whose makers are unknown or long dead. Write down in `CREDITS.md` where the notes are from
- **One melody for the whole game**, on other instruments in every place, in other lengths of notes, or with only its first bars. The players then know the story by ear. Two versions with the same `beat` and as many bars go over into each other with `along`
- **Three voices are enough**: the melody, something that sounds together under it, and something low. The melody on what is blown or bowed, the others on what is plucked
- **Leave it out.** Music that never stops is not heard any more. It comes where a part begins, where something succeeds, where the story turns, and at the end

## How loud

As the plan makes them: what is done at -23 LUFS, music at -27, the background at -31, and no peak above -1.5 dB. The first number is the -23 of [EBU R 128](https://tech.ebu.ch/files/live/sites/tech/files/shared/r/r128v5_0.pdf), and Sony asks nearly the same of games, -24 and peaks of -1 at most ([Audiokinetic](https://blog.audiokinetic.com/loudness-processing-best-practice-chapter-3-scalable-loudness-processing-for-games/), from a summary of the page). How much music and background stand below is ours: tables for games differ among themselves, but they have music two to six under speech and the background about eight. The volume of each kind is in the settings of the player.

## Before it is good

**A model listens first.** [CLAP](https://huggingface.co/laion/clap-htsat-unfused) tells how well some words describe a sound. It is free, needs no account and no graphics card, and is 600 MB:

```sh
python3 -m venv env && env/bin/pip install torch transformers
env/bin/hf download laion/clap-htsat-unfused --local-dir ears
export EARS=$PWD/ears PYTHON=$PWD/env/bin/python

npm run find-sound -- door creak --hear "a heavy wooden door creaks open"   # the best one first
npm run sounds -- --hear                                                    # all of the game, and which to look at again
```

It names a sound that does not fit its words, one that sounds more like another in the game, one with talk, traffic, wind or a hum in it, and one that was too loud for the microphone or has something under it all the time. Of the first thirty that were chosen by their descriptions alone, it found four that were wrong, and better ones for them. Words that are written for players say too little for it: `like` in the plan says what one should hear, `a judge strikes a wooden gavel`.

It does not know whether a sound is beautiful, fits the place or is annoying after the tenth time. **The maker is not asked to go through a list of sounds.** They hear them in the game, as the players do, and tell when one is wrong. Decided by Vili on 28 December 2026. Say plainly that only a model has listened until then. For somebody who does want a list there is the page `art/sounds.html`, with a line beside each sound for what is wrong.

Then play the game once with the sound off: everything that has to be known is still told (A3).
