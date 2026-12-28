# Adventure engine

The shared base of our point-and-click adventures, made for `a-hundred-years-of-night` and `the-wrong-tree`. The code, comments and docs are in English. Talk with Vili in Finnish. See [README.md](README.md) for what is where and how a game uses it.

## The goal

**Somebody names a book and a style, and Claude can make a good point-and-click adventure out of it with this engine.** Any book, any style. Decided by Vili on 28 December 2026. Everything here is measured by that:

- **The engine can do what an adventure needs before a game asks for it.** What players know from other adventures is there, works in the way they expect, and is tested. `docs/roadmap.md` tells what is missing.
- **Every feature is a choice of the game.** No game needs all of them. One that a game does not use is nowhere to be seen in it: not on the screen, not in the settings, and nothing has to be written to leave it out. `tests/room/bare.html` is the smallest game there is, and a check looks that nothing extra is in it. Decided by Vili on 28 December 2026.
- **A game is mostly data**: places, things, people, talks, texts and pictures. Code is for what only that game has.
- **The way from a book to a game is written down for Claude**, step by step, so that a new session without any memory of the earlier games can follow it.
- **What can be looked up is looked up.** Before something is decided, it is checked from outside sources, and the source is written beside the decision. `docs/sources-to-check.md` tells what is still open. Decided by Vili on 28 December 2026.
- **A mistake is found by a tool, not by the player.** What can go wrong in every game has a check in the engine: dead ends, missing replies, missing pictures, targets that are too small, text that does not fit.

## No game in the engine

- Nothing in `core/`, `view/` and `play.ts` knows which game is running: no story, no names, no texts of a game, also not as a default. A text that a game would want to word itself is a setting of the game.
- A whole small game may be in `examples/`, to show what a good one looks like and how it is built. It is made for that, belongs to none of the real games, and the engine works without it. Decided by Vili on 28 December 2026.
- The engine imports nothing but Phaser and its own files. A test checks it.
- Everything the engine can do can be seen in the test room, `tests/room/`, with content that belongs to no game. Something new gets a place there and a check.
- A feature is built when it is part of what adventure games do, even if neither of our games needs it yet. Look first at how the established engines do it, and write down where ours differs and why.

## Versions, and the order of things

1. **The engine is always pushed before the game.** Otherwise the game points at a commit that nobody else can get.
2. **A game is locked to a version.** Its submodule points at a commit with a version tag, never at whatever is newest on `main`.
3. **An update is accepted only when the tests and the play-through of the game succeed with it.** Until then the game stays on the version it has.

A change, step by step:

1. Make it on `main`. In the submodule of a game, first `git switch main`, because a submodule stands on a commit and not on a branch.
2. `npm run check` and `npm run check:browser` must pass.
3. Try it in the game before it gets a version: run the tests and the play-through of the game with the changed files in place.
4. Write what it means for a game in `CHANGELOG.md`, and set the version in `package.json` and `package-lock.json`. README tells which number to raise.
5. Commit, tag and push: `git tag -a v0.1.1 -m "v0.1.1"`, then `git push origin main v0.1.1`.
6. Only then commit the new version in the game and push the game.

A tag is never moved or deleted once it has been pushed. A mistake gets a new version.

## Commits

- Commits are made as `WilliZilliW`, set in this repository's own git config. A submodule has a config of its own, apart from that of the game around it. Check both before the first commit in a new clone: `git config --local user.name`.
- The repository is public. Never write personal details or paths of a computer into it.
- Finished work goes to `main`. Do not push other branches without asking Vili.

## Quality before speed

- Do the whole job. If something turns out too big for one session, split it into steps and list what is left.
- Say plainly what is unfinished, untested or not good enough. Never call partial work done.
- No new packages without asking Vili. The versions here are the same as in the games.
- Do not run `npm install` inside the submodule of a game: it would bring a second Phaser. The packages of the game are enough.

## Design rules

`docs/game-design.md` holds the rules for puzzles, structure, interface, texts, hints and access that every game follows. Read it before changing how anything looks or behaves. The games refer to the rules by number, so a number is never given to another rule.

What the engine keeps in every game:

- Every target is at least 44 pixels in the smallest window, 1024 × 576 (I3).
- Every click gets an answer that is seen at once (I8).
- The player sets the pace of the text, and a hurried click skips nothing (A4).
- Hints come one at a time, are free, and the last one is marked as the answer (H1, H3).
- Closing the page costs nothing: the game is saved after every action (I6). A save that can not be read is kept, never deleted.
- Everything works with a keyboard alone, and with every sound off (A3).

What a game changes if its style asks for it, and what it gets if it says nothing. No look is forced on a game. Decided by Vili on 28 December 2026:

- The name of a hotspot stands beside the cursor, without a frame on the picture. One key shows them all (I2).
- Replies come in the dark box. What happens stands at the top of the picture without a box (R6).
- Text goes on by itself after ample time.

[docs/interface.md](docs/interface.md) lists what a good interface does, point by point with sources, and how it is here. Go through it whenever something on the screen changes.
