---

name: book-to-adventure
description: Makes a point-and-click adventure game out of a book or a story with this engine. Use when somebody names a book, a story or an author and wants a game of it, names a style for such a game, or asks to go on with a game that was begun this way.
---

# From a book to an adventure

The whole way is in [docs/from-a-book.md](../../../docs/from-a-book.md). Read it from the beginning, also if you think you know it, and follow it stage by stage. It says which other document to read when. Do not read them all at once. For the plan you need `docs/game-design.md`, `docs/puzzles.md`, the first chapter of `docs/features.md`, and `core/types.ts`, which tells what every part of the engine asks for. `README.md` is for later, when you build.

**A new game**

1. Read `docs/from-a-book.md` and `CLAUDE.md` of this repository.
2. Ask what the maker has not said yet, one question at a time (stage 1).
3. Look into the rights before anything else (stage 2). If the text is not free, stop and say so.
4. `node tools/new-game.mjs ../<folder> "<Title>"` makes the repository of the game. Work there from now on, and leave this one as it is.
5. The list of stages is at the top of `docs/plan.md` of the game. Tick off what is done.

**A game that has been begun**

1. Read `CLAUDE.md` and `docs/plan.md` of the game. The first box without a tick is where to go on.
2. Read that stage in `src/engine/docs/from-a-book.md`, and what it points to.

**At a gate** show what there is and wait for the answer. A gate is never passed silently.

**Every stage has a tool that checks it.** `npm run check`, `npm run review` and `npm run playtest` have to be clean before the next one begins, and the pictures that they take have to be looked at.
