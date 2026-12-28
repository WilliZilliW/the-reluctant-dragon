# Adventure engine

A small engine for point-and-click adventures in the browser, written in TypeScript on top of [Phaser 4](https://phaser.io) (MIT). It has rooms and close-ups with hotspots, things to carry, conversations, a journal with hints, settings, saves and sound. It knows nothing about the games that use it.

The goal is that somebody can name a book and a style, and Claude makes a good adventure out of it. [docs/features.md](docs/features.md) lists what adventure engines can do and where this one stands, and [docs/roadmap.md](docs/roadmap.md) what is done next.

- **The rules are plain functions.** A game describes its rooms, items and conversations as data and small handlers. An action goes in, a new state and a list of effects come out. Nothing in `core/` needs a screen.
- **Every order of actions can be tested.** `core/explore.ts` plays a game in every possible order and reports dead ends, actions without an answer and the shortest way through.
- **Pictures are split by light.** Every light source has a pass of its own, and a shader made by the game, called a look, mixes them. So a flame can flicker without a new picture.
- **Figures are puppets.** They are made of parts with joints, of whole drawings, or of both. They walk around things, go behind them, talk and show what they feel. A game without figures leaves them out.
- **Everyone can play.** Hotspots are real buttons that work with a keyboard. Sounds are described in words, text can be made larger and waits as long as the player wants, and movement and sudden sounds can be softened.

## Begin a game

```bash
node tools/new-game.mjs ../the-lost-loaf "The Lost Loaf"
cd ../the-lost-loaf && npm install && npm run dev
```

That is a small game that can be played at once, and is written over bit by bit. [docs/from-a-book.md](docs/from-a-book.md) tells the way from a book to a finished game, step by step. In Claude Code the skill `book-to-adventure` begins it.

## Use it in a game

The engine is source code, not a package. A game takes it in as a git submodule and builds it together with its own code. The game brings Phaser.

```bash
git submodule add ../adventure-engine.git src/engine
git -C src/engine checkout v0.5.0
```

The smallest game there is:

```ts
import './engine/engine.css';
import type { GameDef } from './engine/core/types';
import { play } from './engine/play';

type Flags = { lit: boolean };

const game: GameDef<Flags> = {
  id: 'my-game',
  version: 1,
  start: () => ({ view: 'room', variant: 'day', flags: { lit: false } }),
  hotspots: [
    {
      id: 'lamp',
      view: 'room',
      area: { x: 200, y: 200, w: 160, h: 300 },
      label: 'Lamp',
      kind: 'act',
      click: (turn) => {
        turn.set({ lit: true });
        turn.say('That is better.');
      },
    },
  ],
  items: {},
  hints: [],
  useAnything: (turn) => turn.say('Not with that.'),
};

const running = await play(game, { title: 'My game' }, document.querySelector('#app') as HTMLElement);

// The browser tools look at the state of the game through this.
Object.assign(window, { running });
```

The engine draws the lamp and the room itself, from the areas and the names, until the game has a picture of them. A picture of a place is painted on a canvas, and what is not painted yet is still drawn by the engine:

```ts
import { plainLook } from './engine/view/look';

const arts = [
  {
    look: plainLook(),
    load: async () => {},
    paint: ({ view, flags }) =>
      view === 'room'
        ? {
            // Painted again when this changes.
            key: `room ${flags.lit}`,
            passes: {
              picture: [
                (ctx) => {
                  ctx.fillStyle = flags.lit ? '#ffe9a0' : '#333';
                  ctx.fillRect(200, 200, 160, 300);
                },
              ],
            },
          }
        : undefined,
  },
];
await play(game, { title: 'My game', arts }, document.querySelector('#app') as HTMLElement);
```

That is all there is in it. A game takes from the engine what suits its story, and whatever it does not use is nowhere to be seen: no inventory, no journal, no settings for sounds that it does not have. [docs/features.md](docs/features.md) lists what there is to choose from, and the pages in `tests/room/` show every part in use.

What a game decides for itself:

| What                                                                | Where                                             |
| ------------------------------------------------------------------- | ------------------------------------------------- |
| Rules, texts, hotspots, items, talks and hints                      | `GameDef` in `core/types.ts`                      |
| Titles and labels, pictures, sounds and shows                       | `Presentation` in `play.ts`                       |
| The journal: its pages with `journal`, its name with `journalTitle` | `Presentation` in `play.ts`                       |
| Goals in the corner, and which settings there are                   | `Presentation` in `play.ts`                       |
| The words of the engine: labels, buttons, settings                  | `words` in `Presentation`, out of `view/words.ts` |
| Colours and fonts                                                   | The variables at the top of `engine.css`          |

All places on the screen are given on a stage of 1920 × 1080 units.

### Things

What the player carries needs only a name, a picture and `look`. The rest is there for a game that wants it. The test workshop in `tests/room/` is a small example of each.

| What                                       | How                                                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Things that become something else together | `recipes`: what is needed, what is used up, what comes of it                                           |
| Several of one kind                        | `many` of the item, and a number for `turn.give` and `turn.drop`                                       |
| Something is used on a place               | `use` of the hotspot. Then `useAny` of the hotspot, of the item, and last `useAnything`                |
| Looking and doing apart, and other verbs   | `verbs` of the game, of a hotspot and of an item. `verbs` in `Presentation` tells how they are offered |
| A chest that things are put into           | `containers`, and `turn.open`                                                                          |
| A limit to what is carried                 | `carries`, and `turn.hasRoom`                                                                          |

### Figures

A game that has somebody to walk around in it gives four things more. The test yard in `tests/room/` is a small example of each.

1. **How they look**: a `Puppet` for everybody, in `puppets` of the look. A part has drawings and a joint, and hangs on another part. A move is a list of positions, and what is between them follows by itself. A figure drawn frame by frame is a puppet with a body whose drawing changes, and a head with a drawing for every face.
2. **Who is where**: `cast` gives everybody in a state of the game, and `hero` tells which one is the player's. The rules know nothing about places on the ground, so nothing depends on where somebody happened to walk.
3. **Where they can go**: `floor` gives the outline of the ground, what stands on it, and how large somebody is near and far.
4. **What stands in front**: `layers` of a picture, each with the height where it meets the ground.

Nobody has to begin with the joints. `person()`, `beast()` and `bird()` in `core/`, and `riding()` for one on the back of another, give a body of any size and shape that already walks, runs, takes, points, bows, sits and falls, and with `acts` and `feels` whatever only this one does and feels. `dressed(body, plain(colours))` in `view/plain.ts` draws it in flat colours. A game of its own look gives another function in the place of `plain`, which draws one part into its box. `/tests/room/bodies.html` shows all of them.

Everything else about figures is there for a game that wants it. The test world, `tests/room/world.ts` and `world-main.ts`, has a small example of each.

| What                                                         | How                                              |
| ------------------------------------------------------------ | ------------------------------------------------ |
| Seen from the front and from behind                          | `sides` of a puppet                              |
| Small movements by chance, so that nobody stands like a post | `idles` of a puppet or of somebody in the `cast` |
| Somebody goes about, and says something to nobody            | `does` in the `cast`                             |
| Somebody comes along with the hero                           | `follows` in the `cast`                          |
| Somebody is walked around, or steps aside                    | `solid` and `yields` in the `cast`               |
| The hand is stretched out before a thing is taken            | `move` of the `stand`, and `at` of the move      |
| Shadow and light on those who stand in it                    | `lights` and `tint` of the `floor`               |

A hotspot says with `stand` where something is done, and with `on` that it belongs to a figure. A line says with `mood`, `move` and `others` how everybody looks while it is spoken. Longer shows are cues, with `move`, `walk` and `glide`.

### Places

| What                                              | How                                                                                    |
| ------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Something happens on coming and going             | `places` of the game: `before`, `first`, `enter`, `leave`                              |
| Something happens where the hero steps            | `regions` of the game                                                                  |
| Something happens by itself after a while         | `clocks` of the game                                                                   |
| The player can be several people                  | `heroes` of the game, `portraits` in `Presentation`                                    |
| A place is larger than the screen                 | `size` of the picture. `speed` of a layer, for what is far away or close               |
| The camera comes nearer, looks away or shakes     | `camera` in `Presentation` for as long as a state lasts, `camera` of a cue for a while |
| One picture gives way to another in a certain way | `passing` in `Presentation`                                                            |
| A map to travel by                                | A place like any other. Its hotspots are there `when` the place has been `seen`        |

### Talk, words and sounds

The test theatre, `tests/room/theatre.ts` and `theatre-main.ts`, has a small example of each.

| What                                                          | How                                                                                                |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Answers that are there once, or lead back                     | `once`, `stay` and `into` of an answer                                                             |
| An answer has to come in time                                 | `silence` of a question                                                                            |
| Words over the head, a portrait, colours, or no words at all  | `textAt` and `speakers` in `Presentation`                                                          |
| Many answers in two columns, below the faces                  | `answersBeside` in `Presentation`                                                                  |
| Something to read, with pages                                 | `papers` of the game, and `turn.read`                                                              |
| Rewards                                                       | `rewards` of the game                                                                              |
| Music, voices and steps                                       | `music`, `voices` and `steps` in `Presentation`                                                    |
| A sound with a line, or by itself                             | `sound` of a line, and `turn.cue` with the name of a sound                                         |
| Other languages                                               | `languages` in `Presentation`. `phrase` in `core/phrase.ts` puts names and numbers into a sentence |
| A dialect, plain words, or the same language in two countries | `like` of a language: it needs only what is different                                              |
| A word that is drawn into a picture                           | `paint` of a look gets `language` and `say`. `inPictures` in `Presentation` has the words          |
| Places to save in                                             | `saves` in `Presentation`                                                                          |
| What has happened, for somebody who comes back                | `recap` in `Presentation`                                                                          |
| A picture or a place of the game behind the opening screen    | `cover` in `Presentation`                                                                          |
| The last page, and who has made the game                      | `ending` and `credits` in `Presentation`. The page comes when the story is `over`                  |

### Puzzles

A puzzle lies on a table of its own over the picture. Most puzzles of an adventure are not of this kind: they are made of hotspots, things and talk. The test attic, `tests/room/attic.ts`, has one of each kind.

| What                                             | How                                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------------------ |
| A lock, a row of levers, a clock                 | `dials` of the puzzle. `turns` for those that turn others with them            |
| A word or a name to write                        | `word`                                                                         |
| Pieces to lay in place, to sort or to turn       | `pieces`, `places` and `answer`                                                |
| Something to stop at the right moment            | `timing`                                                                       |
| Bells, keys, a row of buttons                    | `keys`, with a `sound` for each, and the tune as `answer`                      |
| Something that only this game has                | `own`, and its drawing in `puzzles` in `Presentation`                          |
| When the player may go past it, and what is said | `patience`, `pass` and `passed`                                                |
| The player writes what to do                     | `typing` in `Presentation`. `also` for other names of places, things and verbs |

### What one knows

Words, facts and names can be found out as well as things. The test harbour, `tests/room/harbour.ts`, has a small example of each.

| What                                                | How                                                                                          |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Something the player finds out                      | `notes` of the game, `turn.note` and `turn.knows`. A notebook appears with the first of them |
| Asking people about it, showing what one carries    | `ask`, `askAny`, `show` and `showAny` of a question                                          |
| Something follows from two notes                    | `conclusions`, and `noConclusion` for the rest                                               |
| A story or names with gaps                          | A puzzle with `gaps`. `few` tells when few are wrong, `locks` confirms so many at a time     |
| A writing that nobody explains                      | `signs`, and `<name>` in a text. `signs` of a puzzle with gaps to find out what they mean    |
| A register, a telephone                             | A puzzle with `finds`. `others` of the other kinds for what leads elsewhere                  |
| A quarrel won with words, a witness who lies        | `duel` and `testimony` in `core/bouts.ts`                                                    |
| Failing, and trying again with what one has learned | `turn.mark` and `turn.rewind`                                                                |
| How hard it is                                      | `levels` of the game. `start` and every condition can look at it                             |

### While a game is made

`npm run dev` shows the game with a panel behind F2: go anywhere, take anything, set any fact, and see what can be clicked and where one can walk. Give the beginnings of chapters names in `situations`, and `?begin=` with a name in the address begins there. A finished game has none of this in it.

Two tools read a whole game, a third does single things in it and writes down what is said, and a fourth collects its texts for another language. `over` in the rules has to tell where the story ends.

```bash
node src/engine/tools/review.mjs src/game/game.ts docs/chart.md
node src/engine/tools/playthrough.mjs src/game/game.ts screenshots
node src/engine/tools/try.mjs src/game/game.ts begin:cellar click:barrel use:key+door shot:open
node src/engine/tools/texts.mjs fi
```

## What is where

| Folder                | What                                                                                            |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| `core/`               | Rules, saves, settings, hints, walking and the joints of figures. No screen                     |
| `view/`               | Picture, figures, hotspots, texts, cursor, panels and sound                                     |
| `play.ts`             | Puts the two together and runs the game                                                         |
| `tests/`              | Tests, the test room, the yard, the workshop, the world, the theatre, the attic and the harbour |
| `tools/`              | Plays a game in Chrome with a real mouse, checks the engine in the test room and counts flashes |
| `starter/`            | A small game to begin a new one from. Copied by `tools/new-game.mjs`                            |
| `docs/game-design.md` | Design rules for any point-and-click adventure                                                  |

A game can use these in its own tests:

- `core/explore.ts` plays the game in every order.
- `core/texts.ts` collects every text of the game, and tells what is missing from the table of a language.
- `tools/texts.mjs` writes that table: every text in the order in which it belongs together, with who says it and where. What is translated stays when it is run again. The words of the engine itself are ready in Finnish, `view/words-fi.ts`.
- `core/review.ts` reads the whole game by playing it: the puzzle chart, what is never used, dead ends, and texts that are missing, too long or said twice.
- `core/length.ts` tells how long the text of a game takes, on the shortest way and with a look at everything beside it.
- `core/puppet.ts` finds moves and moods that use parts or drawings that do not exist, with `missingIn`, and `core/body.ts` the same for a body, with `missingInBody`.
- `view/targets.ts` finds hotspots that are too small, outside the picture or behind something, and parts of puzzles that are too small.
- `core/puzzle.ts` finds puzzles that can not be solved, with `puzzleFaults`.
- `core/notes.ts` finds notes, signs and conclusions that do not exist or lead nowhere, with `noteFaults`.
- `core/rules.ts` makes the state of a named beginning, with `situation`.
- `tools/review.mjs` writes the review and the puzzle chart into a file.
- `tools/playthrough.mjs` plays any game to its end on the screen, compares it with the rules and photographs every place.
- `tools/try.mjs` does single things in a game with the mouse, from the command line. Its beginning lists the steps.
- `tools/art.mjs` draws what is painted over for a game in any style, and cuts the paintings out again. [docs/art.md](docs/art.md) tells how.
- `tools/sound.mjs` cuts the sounds and the music of a game out of recordings, refuses licences that do not fit, and writes down where everything is from. As long as a recording is missing it calculates a draft. [docs/sound.md](docs/sound.md) tells how.
- `tools/find-sound.mjs` looks for recordings that a game may use, in Freesound (as FSD50K) and Incompetech. With `--hear` both listen, by `tools/hear.py` and a free model: which recording fits the words best, and which sound of the game does not sound like what it should be.
- `tools/record.mjs` tells from the files of players who have tried a test version out where they got stuck and what they tried.
- `tools/browser.mjs` opens the game in Chrome, also in the middle, and clicks, reads and photographs it.
- `tools/publish.mjs` builds a game, looks that nothing private is in it, and puts it on GitHub Pages.
- `tools/film.mjs` counts how often a film of the game flashes. Needs `ffmpeg`.

## Work on it

Needs Node 22 or newer.

```bash
npm install
npm run dev
```

`npm run dev` opens the test room. The test yard, where somebody walks, is at `/tests/room/yard.html`, the test world, with large places and people who live in them, at `/tests/room/world.html`, the workshop, with everything that can be done with things, at `/tests/room/workshop.html`, the theatre, with talk, words and sounds, at `/tests/room/theatre.html`, the attic, with puzzles, at `/tests/room/attic.html`, and the harbour, with what one knows, at `/tests/room/harbour.html`. `npm run check` checks types, lint and tests. `npm run check:browser` checks the engine in the test room with a real mouse and keyboard, in Chrome without a window. Set `CHROME` if Chrome is somewhere else than in its usual place. On a computer without a graphics card `SLOW=4 AT_ONCE=4` gives the checks more time and runs four of them at once.

In a game that has the engine as a submodule, all of these except `npm install` work in `src/engine` as well. They use the packages of the game.

## Versions

Every version has a tag, such as `v0.1.0`, and a line in [CHANGELOG.md](CHANGELOG.md). A game is locked to one version and changes it only on purpose.

- `v0.1.1`: a fix. No game has to change anything.
- `v0.2.0`: something new, or something that a game has to change. The changelog says what.
- A tag is never moved. A mistake gets a new version.
