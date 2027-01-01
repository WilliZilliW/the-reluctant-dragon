# The Reluctant Dragon

A point-and-click adventure for the browser. The code, comments and docs are in English.

## The game

What the maker has said, 28 December 2026, in their own words:

> Make a point-and-click adventure of Kenneth Grahame's "The Reluctant Dragon". The style: ink and watercolour, like an English picture book of the 1890s. Funny and warm, never cruel. About twenty minutes for a first-time player, played with a mouse in a browser, in English. The game may be named after the story. Stop at the gates and show me what you have, otherwise go on without asking.

- Story: from the text of 1898. Why it may be used, and what may not: [CREDITS.md](CREDITS.md)
- What is in the book, and what later versions added that we keep away from: [docs/book.md](docs/book.md)
- The plan is in [docs/plan.md](docs/plan.md): the list of stages, places, people, the puzzles, and what is not done yet. The first box without a tick is where to go on.

## Decisions

By the maker:

- 28 December 2026: what stands above.
- 28 December 2026: the game has a private repository of its own, `WilliZilliW/the-reluctant-dragon`. Finished work goes to `main`. It is not published anywhere, and nothing about it is sent to other services. (Until 31 December 2026: see below.)
- 28 December 2026: the pictures are painted on the maker's own computer, which has a graphics card, with a free model. The first round is in `art/full/first-round/`.

- 28 December 2026, gate G1: **the plan is approved.** The badger as the Princess is right, and so are our own lines instead of Grahame's. The maker lives in Finland, so the rights of the EU are the ones that count. And in their own words:

> The heart of the game is that the three of them like each other. Where a joke and that stand against each other, the joke goes.
>
> In part 2 the player "shows that it is not so" three times in the same way. Give the three a different handling each, for example one thing that is counted, one that is heard and one who can simply be brought along. Otherwise it is one puzzle done three times.
>
> In the fight the player only answers the shouts, with three things that they already know. See to it that it is still more than three clicks: something goes wrong that has to be mended on the spot, or the crowd's shout is not the thing itself but has to be understood.
>
> A try that would sensibly work deserves the same goal by another way, or an answer that tells why not.

- 28 December 2026, gate G2: **the game without pictures is approved.** The words and the puzzles are not to become longer. It may stay as long as it is, and the minutes of a player are left for a person to measure. And in their own words:

> What a text says has happened must be seen in the picture (this is a rule of ours). From stage 9 on: the flannel round the dragon's neck, the lace on the badger, smoke that stays as long as it is there, and three rounds of the fight that look different at first sight.
>
> In a talk nothing may lie over a face: not the answers and not the line.
>
> The horns of the ready dragon come from the engine. Decide the dragon's shape yourself from the book, not from the ready body, and keep it away from the film.

- 28 December 2026, during stage 9: every position of a figure is painted as a whole picture of its own. The drawn doll shows every detail that has to stay the same, because whatever is not drawn is invented anew in each painting, and the words of the plan name the same details. No sheets of positions or faces before gate G3.

- 29 December 2026, during stage 9: **in the view from the side the whole figure, and not only the face, is turned 30 to 45 degrees towards the player**, at the same angle in every position, also in walking. The chest, both shoulders and both eyes are seen, the farther eye is narrower, nose and mouth lie inside the face, and only the nearer ear is seen. Views from the front and from behind stay as they are. Nothing is painted from an older drawing. One figure at a time is drawn again, and the maker approves the drawing before it is painted. A figure does things with the same hand whichever way it looks: the right one, unless it is left-handed.
- 29 December 2026, during stage 9: **a drawing gets no details that are not really needed**, such as stitches on the back of a smock. The words neither ask the painter for more details nor forbid them. Whatever the painter adds has to stay the same between the pictures of the different positions. From the front the head may be turned a little, and a hand may hang in front of a part of a pocket: both are natural.
- 30 December 2026, during stage 10: **all positions of a figure come out of one doll with a body in three dimensions**, built after the page of the figure that the maker has approved, and never out of flat pieces: then a pocket jumped from step to step, and who sat did not look like sitting. The page of the Boy and the drawings of his walk and his sitting are approved, and the maker has let his paintings go into the game when a judge and Claude find them good. The drawings of every other figure are shown to the maker before they are painted.
- 30 December 2026, during stage 10: **of a painting only that is judged which the game uses.** Of a page with positions that is the body, because every position gets the same head, and neither the paper nor the shadow. The table is in `src/engine/docs/art.md`.
- 30 December 2026, during stage 10: **the pocket need not be seen in any position in which it is hidden naturally**, by a hand, by the lap or by a fold. The same goes for every mark of every figure. It is only wrong in another place, in another shape or twice.
- 30 December 2026, during stage 10: **all backgrounds are painted.** Claude has taken it in this way: the places at every hour, with what comes and goes in them, chosen by a judge and Claude as with the Boy. The crowd of the fight, the hen in the helmet and on the table, the badger in the box and the two on the hill outside the window waited until they were drawn like everybody else.
- 31 December 2026, during stage 10: asked whether the other figures may be painted from the drawings that had been shown, the maker answered: **do everything that you find good.** Claude has taken it in this way: everybody is painted, chosen by a judge and Claude and put into the game, and what waited is drawn out of the same dolls and painted as well. The maker had not seen the drawings of those before they were painted, nor the mended ones of the dragon, the Mother and the Father. They are shown afterwards, and any of it can be turned down.
- 29 December 2026, during stage 9: **nothing is turned over.** Every figure that is painted gets pictures of its own for looking to the left: every position and every face. So the pocket stays on its hip and everybody does things with the same hand. In the engine that is `bothWays` (`src/engine/docs/art.md`). A figure gets it when it is drawn again, and until all its pictures to the left are there it is turned over as before.
- 31 December 2026, during stage 10: **the repository is public and the game is published with GitHub Pages**, from `main`, before all the figures are painted. This takes the place of what stands above about a private repository. It is published again whenever something is finished: `npm run publish-pages`.
- 31 December 2026, during stage 10: **the Boy can walk about freely**, as in Monkey Island, without anything having to be done there. The floor reaches down to the buttons in every place (`src/show/presentation.ts`).
- 31 December 2026, during stage 10: **the picture does not move with the mouse.** It was tiring (`lean` in `src/show/looks.ts`).
- 31 December 2026, during stage 10: **a text waits for a click.** It goes on by itself only if the player turns that on in the settings. That is so in the engine from v0.12.0 on.
- 1 January 2027: **this game worked really well as a point-and-click adventure for children.**

What Claude has chosen stands in the plan under "Chosen by Claude", and the maker can turn any of it down.

## The engine

The shared base is the repository `adventure-engine`, here as the git submodule `src/engine`. Now: `v0.12.7`. Read `src/engine/CLAUDE.md` before changing anything there. Nothing of this game goes into it.

1. The engine is always pushed before the game. `git config push.recurseSubmodules check` makes git refuse the wrong order. Set it in every new clone.
2. The game stands on a version with a tag, never on whatever is newest.
3. A new version is accepted only when the tests and the play-through succeed with it. What it means for a game is in `src/engine/CHANGELOG.md`.

Commits are made as `WilliZilliW` with GitHub's hidden address, set in this repository's own git config, never with a work address or another name, also not as a co-author in the message.

If `src/engine` is empty: `git submodule update --init`. Do not run `npm install` in `src/engine`.

## Working on it

| Command                 | What it does                                                                       |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `npm run dev`           | The game in the browser. F2 opens a panel for going anywhere and changing anything |
| `npm run check`         | Types, lint and tests. The tests play every order of actions                       |
| `npm run review`        | Reads the whole game and writes the puzzle chart into `docs/chart.md`              |
| `npm run playtest`      | Plays the game to its end with a real mouse and photographs every place            |
| `npm run art -- …`      | `sources` draws what is painted over, `faces` lays every version of a face on the calm head to choose from, `cut` cuts it out: `src/engine/docs/art.md`  |
| `npm run sounds`        | Makes the files of `public/sounds/` out of the recordings in `art/sounds.ts`. `-- --hear` lets a model listen: `src/engine/docs/sound.md` |
| `npm run played -- …`   | Reads the files of people who have tried a test version: where they got stuck      |
| `npm run publish-pages` | Builds and puts it on GitHub Pages. Only from a pushed commit                      |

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
