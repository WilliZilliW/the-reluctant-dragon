# My Adventure

A point-and-click adventure for the browser. The code, comments and docs are in English.

<!--
Fill this in with the maker of the game, step by step, as src/engine/docs/from-a-book.md tells. Take out what is not
true for this game. A rule belongs here only when the maker has said it or a tool enforces it: write the date beside a
decision, and never write a rule of your own as if it were theirs.
-->

## The game

- Story: what it is made of, and why it may be used (author, year of death, where the text is from)
- Who the player is, and what they want
- Tone: what it feels like, and what it never is
- Style: how it looks
- Length and languages
- Where it is published

The plan is in [docs/plan.md](docs/plan.md): places, people, things, the puzzles and what is not done yet.

## Decisions

- (what was decided, by whom, when)

## The engine

The shared base is the repository `adventure-engine`, here as the git submodule `src/engine`. Read `src/engine/CLAUDE.md` before changing anything there. Nothing of this game goes into it.

1. The engine is always pushed before the game. `git config push.recurseSubmodules check` makes git refuse the wrong order. Set it in every new clone.
2. The game stands on a version with a tag, never on whatever is newest.
3. A new version is accepted only when the tests and the play-through succeed with it. What it means for a game is in `src/engine/CHANGELOG.md`.

If `src/engine` is empty: `git submodule update --init`. Do not run `npm install` in `src/engine`.

## Working on it

| Command                 | What it does                                                                                    |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| `npm run dev`           | The game in the browser. F2 opens a panel for going anywhere and changing anything              |
| `npm run check`         | Types, lint and tests. The tests play every order of actions                                    |
| `npm run review`        | Reads the whole game and writes the puzzle chart into `docs/chart.md`                           |
| `npm run playtest`      | Plays the game to its end with a real mouse and photographs every place                         |
| `npm run try -- …`      | Does single things and writes down what is said: `begin:mill click:dog shot:dog`                |
| `npm run art -- …`      | `sources` draws what is painted over, `cut` cuts it out: `src/engine/docs/art.md`               |
| `npm run sounds`        | Makes the sounds and the music of `art/sounds.ts` out of recordings: `src/engine/docs/sound.md` |
| `npm run find-sound`    | Looks for recordings that a game may use: `-- door creak`                                       |
| `npm run texts -- fi`   | Collects every text into the table of another language, and tells what is missing: `--check`    |
| `npm run played -- …`   | Reads the files of people who have tried a test version: where they got stuck                   |
| `npm run publish-pages` | Builds and puts it on GitHub Pages. Only from a pushed commit                                   |

After every change: `npm run check`. After every new place or puzzle also `npm run review` and `npm run playtest`, and look at the pictures.

| Where        | What                                                                   |
| ------------ | ---------------------------------------------------------------------- |
| `src/game/`  | The story as data: facts, places, things, talks and hints. No pictures |
| `src/show/`  | How it looks and sounds, and where everybody stands                    |
| `tests/`     | What must stay true                                                    |
| `docs/`      | The plan and the background. Never part of the finished game           |
| `CREDITS.md` | Where everything that is not our own comes from, and its licence       |

## Rules

The rules for puzzles, texts, hints, interface and access are in `src/engine/docs/game-design.md`. Refer to them by number.
