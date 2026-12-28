# From an engine to any book

**The goal:** somebody names a book and a style, and Claude makes a good point-and-click adventure out of it with this engine.

What has to be looked up from outside before a step begins is in [sources-to-check.md](sources-to-check.md).

Two things are in the way. The engine lacks much that players of adventures take for granted ([features.md](features.md)), and nobody has written down how a book becomes a game. The steps below are done in order. Each feature gets a place in the test room, unit tests, a check in a real browser and a line in the changelog.

The games wait until step 4 is done.

## 1. Things and what one does with them

- [x] Recipes as data: any number of parts, in any order, what is used up and what is kept
- [x] `swap`: something becomes something else in the same place
- [x] Amounts
- [x] Dragging, besides click and click
- [x] Right click: puts back what is held, and looks where a game keeps looking and doing apart
- [x] Verbs: none, two buttons, a small menu at the cursor, or a bar. The game chooses
- [x] "Give … to" for people
- [x] Replies in layers: the place, the thing, the game
- [x] Replies in turn, in a circle or by lot
- [x] More things than fit in the bar
- [x] Containers, limits to what can be carried, and what was ever carried
- [x] Saves from an older version get what they lack

## 2. Places and people

- [x] What happens on entering and leaving, the first time and every time, and not when a save is opened
- [x] Places on the floor that do something when stepped on
- [x] Wide places, and a camera that follows, looks, comes nearer and shakes
- [x] Ways to go from one picture to another
- [x] Several heroes, each with a place and pockets
- [x] Somebody follows, steps aside or stands in the way
- [x] The hero walks while the button is held down, and looks again on arrival whether it is still so
- [x] Clocks that stand still while the game does
- [x] From [interface.md](interface.md): a click on nothing is answered, the name tells about the right button the first times, exits show their direction, slow loading tells how far it has come
- [x] Background life: small movements by chance, people who do their own things, somebody who mutters
- [x] People seen from the front and the back
- [x] Light that colours people by where they stand
- [x] Drawings of large square pixels stay sharp, for styles that need it
- [x] A map to travel by, as an example

## 3. Talk, scenes, saves, sound, words, devices

The first four are basic in every game, so they come first.

- [x] Skip a whole scene, with everything still happening
- [x] Voices, music, steps, and a volume for each
- [x] Every word in one table, other languages, names in the form that a sentence needs, and a pretended language that shows where text does not fit
- [x] Variants of a language that need only what is different, a tool that collects every text into a table and keeps what is translated, and the words of the engine in Finnish
- [x] A finger instead of a mouse: the first touch shows the name, a long press is the right button
- [x] Where text stands is a choice of the game: the box, words over the head, a line at the bottom, or no words at all
- [x] Slower steps for text that goes on by itself, a background behind what happens, larger letters
- [x] A save as a file, and a word when saving does not work
- [x] Answers for once and for good, back to the last question, texts that depend on the state, choices without a conversation, answers that wait only for a while, an only answer that is given by itself
- [x] Portraits
- [x] Menu, start over, places to save in with pictures
- [x] Papers and books with pages
- [x] Rewards, and what happened before for somebody who comes back
- [x] Keys that can be changed, full screen
- [x] Gamepad, arrow keys to the nearest thing
- [ ] Tried with a real screen reader, on a real phone and with a real gamepad. That needs Vili's hands. So far only the browser has pretended to have them
- [x] Pieces to drag and turn, dials and locks, writing a word or what to do, quick reactions, and a way past every such puzzle
- [x] A panel for whoever makes the game: go, take, set, show, begin from a named situation
- [x] The puzzles of the best games, old and new, looked up one by one in [puzzles.md](puzzles.md), and those that were missing: what one knows and can ask about, conclusions, stories and names with gaps, unknown writing, tunes, registers, quarrels, witnesses, going back to before a mistake, how hard it is
- [x] Music that changes at a bar, and goes on on other instruments. Single instruments that come and go are made as separate mixes of the same tune

## 4. From a book to a game

- [x] A guide for Claude, step by step: rights to the book, reading, what is kept and what is changed, people and places, which features of the engine suit this story and which are left out, the puzzle chart, a plan that is shown before anything is built, texts, style, pictures, sound, testing, publishing
- [x] A starter that is copied to begin a new game, playable at once
- [ ] A small finished game in `examples/`, made for this repository, which shows what a good one looks like
- [x] Grey pictures made from the description of the game by itself, so that every game can be played before it has any art, and a list of what is still grey
- [x] Skeletons and movements for the usual bodies: a person from the side, the front and the back, somebody in a long gown, an animal on four legs, a bird. A new person is then only drawings
- [x] Art tools for any style: places, parts or whole positions of people, and things are drawn, painted over in the style and cut out again, with checks that a person looks the same in every picture
- [x] Sounds and music out of free libraries, found, loaded, cut and listened to by tools. Calculated ones for drafts. Only a model has listened to them, no person yet
- [x] A last page, and who has made the game
- [x] A machine that plays any game through on the screen, from what `explore` finds
- [x] The puzzle chart of a game drawn from the game itself, and things that are never used
- [x] For testing with people: what they did and how long it took, kept only on their own computer, and a file with it and the save that they can send
- [x] A look at the pictures in grey, to see whether what matters stands out
- [x] A machine that reads every text: banned phrases, too long, said twice, missing replies, and how many tries end in the same reply
- [ ] **The proof:** a new session that knows nothing but this repository gets a short story whose rights have run out, and a style. It makes a small game that can be played from start to finish. What goes wrong is mended here, and it is tried again with another story and another style
