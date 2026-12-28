# Changelog

What each version means for a game that uses the engine. Newest first.

## Not yet a version

What the first game that was made with the guide has shown. Nothing has to be changed in a game.

- New: `drawings` of `painted` shows a place, its things and the carried things as they were drawn for the painter until they are painted, and not as the areas of what can be clicked. `cut` writes down what is still open, and the plan is not fetched any more when nothing is. `Art` has `icon` for the same in a look of its own, and `unpainted` of a `Picture` tells the play-through about it.
- New: `details` of a film can tell from which sides they are seen, `{ words, seen: ['side', 'front'] }`. What is told to the painter no longer asks for the same pockets on every side.
- New: `face` of a film names what the face has. It is told with every single expression, so that freckles stay and nobody grows old by being angry.
- Mended: whoever nods has no gap in the collar any more. A painted collar can stand higher than the drawn one, so the head is told from the clothes by its colours, and it goes on a little under them. Cut the paintings again for it.
- New: what was drawn in one colour has the same one in every position. Each sheet is painted by itself, and a coat came out grey-blue on one and bright blue on the next. `cut` gives every position the colours of the first painting, and leaves light, folds and brushwork as they are. It tells when something was very different, and when something else was painted there.
- Changed: `art.mjs cut` takes about a third of the time.
- New: `sound` of a line names what is heard with it, and `turn.cue` takes the name of a sound for which nobody has made a show. `missingOnStage` tells when there is no such sound.
- New: `cast` of `cover`, for somebody who stands elsewhere on the opening screen than in the game. `playthrough.mjs` tells when a game has no `cover`.
- New: `rate` and `above` in the plan of the sounds make one slower and lower, and take the wind and the hum out of it. Several `cuts` of a tune give several pieces of music. `sound.mjs` tells when a sound begins with quiet, and `--moments` where a tune rests.
- Changed: `soundCredits` gives the addresses of the works and of the licences, as CC BY asks, and one line for all who ask for nothing. A game with other languages has to translate its lines again.
- Changed: `find-sound.mjs` no longer asks Wikimedia Commons, whose robots.txt closes the address for it.
- Mended: `sound.mjs --hear` says what is missing when nothing in the plan tells what one should hear.
- New: `art.mjs sources` tells when a picture asks for more words than the painter reads. `paint.py` does not begin with such a one, takes more names out of `queue.txt` while it works, and stops after a picture when there is a file `stop`.
- New: `texts.mjs fi --read` prints only the translation, and `--fill` takes a file of the same kind in. In the table stands which thing was used, or what was asked about, beside who says it.
- Changed: `playthrough.mjs` builds the game and plays that, so that one can go on working at it. With an address it is as before. It tells in which talk a text lay over a face.
- Mended: the name beside the pointer is whole at the upper edge of the window too.
- Mended: the choices of a setting stand together beside its name when they take two rows, and the languages stand as far from the next row as the others.

## v0.5.0 (28 December 2026)

Nearly all of [docs/roadmap.md](docs/roadmap.md): what players know from other adventures, and the way from a book to a game with its tools. A game that uses none of it has to change nothing but the calls of `canCombine`, and its own tests: the texts of answers can now be functions, and `paint` of a look is called with three arguments.

What a player of an older game can notice: a click on nothing is answered with a small ring, a hero who is told to go somewhere else on the way does not stop first, and the name beside the cursor tells about the right button in a game that has `look`. The settings have more rows and stand in groups, the keys can be changed, a scene of more than three lines has a button that skips all of it, and Escape pressed twice does the same.

### Things

- Changed: `canCombine` takes the state as its second argument, because recipes depend on it.
- New: `recipes` in the rules. Any number of things become something else together, whichever is used on which. A recipe tells what is used up, what is kept, how many are needed and what is said when it is too early.
- New: `turn.swap` turns a thing into another one in the same place.
- New: things with `many` are carried in numbers. `give` and `drop` take a number, `turn.count` tells how many there are, and the number stands in the corner of the picture.
- New: `verbs`. Besides the sensible thing, places and carried things can have others: look, push, smell. The right button looks, or opens a small menu if more can be done. With `verbs: 'menu'` in `Presentation` the left button opens it as well, and with `verbs: 'bar'` all verbs are in sight. Shift and Enter are the right button of a keyboard.
- New: the right button puts back what is in the hand, and looks at a carried thing. The menu of the browser no longer opens over the picture.
- New: a carried thing can be dragged where it is to be used. Click and click works as before.
- New: things are given to a hotspot with `person`, and used on others.
- New: `useAny` of a hotspot and of an item, for the reply to anything that has none of its own. They come before `useAnything`.
- New: `turn.vary` can begin again after the last reply, or take them by lot without ever saying the same one twice in a row.
- New: `containers`. `turn.open` shows what is in a chest, and the player takes things out and puts others in.
- New: `carries` limits how much can be carried at once, and `turn.hasRoom` tells whether there is room.
- New: `turn.had` tells whether something has ever been carried.
- New: only eight things are in sight at a time, and the rest behind arrows. `pocket` in `Presentation` changes the number.
- New: `words` in `Presentation` changes any word that the engine itself puts on the screen. `view/words.ts` has all of them.
- New: whatever a game does not use is nowhere to be seen in it, and does not have to be written. In `Presentation` only `title` is needed. Without `settings` the game offers those that it has use for: no volumes without sounds. The settings of a game with sounds are as before.
- New: a game without a `journal` still has the hints and the goals behind the same button.
- New: a save from an earlier version gets the flags and everything else that it lacks, with the values that a new game begins with. `migrate` is needed only for more than that.

### Places and people

- New: `places`. `before`, `first`, `enter` and `leave` tell what happens when somebody comes to a view or leaves it. Opening a save is neither. `turn.visited` tells whether the player has been in a view.
- New: `regions` of the ground, where something happens when the hero steps on them or off them. A hurried click does not jump over them. With `passes` the hero goes on afterwards to where they were going.
- New: `clocks` for what happens by itself after a while. They stand still while something is shown, a page is open, or the player reads.
- New: `heroes`. The player can be several people, each with a place and pockets of their own, or with `sharedPockets`. `turn.become`, `turn.hand` and `turn.where` go with them. Buttons at the edge and the number keys change the hero, and `portraits` in `Presentation` gives the pictures.
- New: a picture has a `size`, and can be wider or higher than the screen. The camera follows the hero, or the pointer when there is nobody. What the keyboard goes to comes into sight. `speed` of a layer makes it go by faster or slower.
- New: `camera` in `Presentation` tells from where and how near a place is seen. In a cue, `camera.look` and `camera.shake` do it for a while.
- New: `passing` in `Presentation`: a cut, one picture through another, sliding in from a side, or a circle that shuts and opens. The short darkness is still what a game gets if it says nothing.
- New: figures can be drawn from the front and from behind with `sides`. Those who turn round do it by way of the front.
- New: figures that live. `idles` are small movements by chance, `does` is what somebody does over and over by themselves, also words to nobody over the head, and `follows` makes somebody come after another. They stand still when the player points at them, so that nobody has to chase them.
- New: `solid` figures are walked around, and those who `yields` step aside.
- New: `move` of a `stand` is what the hero does there with the hands. The thing happens at the moment `at` of the move.
- New: `lights` and `tint` of a floor colour whoever stands there.
- New: `groundedLook` in `view/look.ts`, for finished pictures: when the picture leans after the pointer, the ground goes with the feet on it. `painted` uses it. With `plainLook` the ground stands still, as before.
- New: the hero walks after the pointer while the button is held down on the ground.
- New: `way` of a hotspot turns the arrow of an exit.
- New: `pixels` of a look keeps drawings of large square pixels sharp.
- New: when another place takes long to load, the cursor tells how far it is.
- New: a look gets `uSeen`, the part of the picture that is seen, and `uStage`. `STAGE` is the size of the picture, which is the same as before in one of the ordinary size.
- New: `hardToHit` takes the `sizes` of the views that are larger than the screen, and the `cast` and `floor` of the presentation, to look also at what follows somebody.
- Changed: a figure that has far to go in a wide place takes longer than a second and a half. Across one screen nothing has changed.

### Talk and scenes

- Changed: `lines` and `options` of a question, and the `text` of an answer, can be functions of the state. Tests that read them directly have to ask for that.
- New: `once` of an answer, for this talk or for good. `id` keeps it apart from another with the same words.
- New: `stay` of an answer goes back to the same question, and `into` goes into another conversation and comes back from it. `lines` of an answer are said after it.
- New: `silence` of a question tells what happens when nobody answers for a while. How much is left is seen, and the player can ask for no hurry.
- New: a question of a conversation needs no lines. `turn.talk` then gives the player a choice in the middle of anything.
- New: `saysAnswers` lets the hero say aloud what was chosen, and `givesOnlyAnswer` gives the only answer that is left by itself.
- New: a whole scene can be skipped. Everything in it still happens, and it can be read afterwards.
- New: `answersBeside` in `Presentation` puts three answers and more into two columns, so that they cover no faces.
- New: `textAt` in `Presentation` puts the lines into a box, over the head of whoever speaks, at the bottom, or shows only pictures. `speakers` gives colours and portraits, also for every mood.

### Things to read and to earn

- New: `papers`. `turn.read` opens something with pages, and the story goes on when it has been put away.
- New: `rewards` for what the player finds or does. They are the same in every game that is begun.
- New: `recap` in `Presentation` tells what has happened to somebody who comes back after half a day.

### Sounds

- New: `music` in `Presentation` tells what is played in each state. It is streamed, changes softly, goes on where it was or begins anew, and has a volume of its own.
- New: `bar` of a sound with music tells where it may go over into another: it waits for the end of the bar. `along` goes on from the same place in the tune, for the same music on other instruments.
- Fixed: `loops` that give another sound in every place, as in the example of `docs/sound.md`, did not get past TypeScript.
- Fixed: the sounds of a scene that is skipped were all heard at once. Now none of them is, and when a click cuts a cue short, only the first one after it.
- Fixed: on a slow computer the same tune on other instruments came in half a second late. It catches up while it can hardly be heard.
- Fixed: on a busy computer music could change beside the bar. It looks again where the tune is when the time is up.
- New: `voices` for lines. The mouth follows the voice, the text stays as long as it lasts, and everything else is quieter meanwhile. Whoever wants to can put away the text of what is heard.
- New: `steps` tells what the feet sound like on each ground. `lands` of a puppet tells when a foot comes down.
- New: `words` of a sound are shown whenever it is played, for those who do not hear it.

### Words

- New: `languages`. A text of the game is its own key in the table of a language. A name can have forms, and `phrase` puts names and numbers into a sentence so that every language bends them in its own way. The language changes in the middle of the game, and what is written from right to left stands that way.
- New: `like` of a language, for a dialect, plain words, or the same language in two countries. Such a variant needs only what is different in it, in its words and in its table.
- New: `view/words-fi.ts` has every word of the engine in Finnish, for `words` of a language.
- New: `tools/texts.mjs` collects every text of a game into the table of a language, in the order in which it belongs together and with who says it and where. What is translated stays when it is run again, a text that has changed shows how it was, and `--check` tells what is missing. `LANGUAGE=fi` in front of the play-through or `try` plays the game in that language. What is empty in a table is shown in the language of the game.
- New: a gap in a story can ask for a form of the word that is put there, `{lies:in}` in the line of the table.
- New: `paint` of a look gets the language of the player, for words that are drawn into a picture, and is asked again when the language changes. A test that calls `paint` itself has to give it all three: the state, the changes and `{ language, say }`. `inPictures` in `Presentation` has those words, for the tool. The places that the engine draws itself have their names in the language of the player.
- New: `explore` and `review` also hear what `turn.vary` says another time, and the reply to each single wrong word in a story with gaps. `each` gets the former as `others`. So `review` can find texts that are too long or said twice where it was silent before.
- New: whoever writes what to do can use any form of a name that the table has.
- New: `textsOf` and `untranslated` tell what is missing from a table. A `*`, a new line or a sign that is lost in a translation is told as well.
- New: `running.pretend` shows every text in strange letters and longer than it is, to find what does not fit.
- New: words of the engine that name a key follow the keys of the player.

### Fingers, keys and gamepads

- New: with a finger the first touch of a thing tells its name and the second does it. The player can turn that off. A finger that slides tells the names of what it comes to, one that rests on a thing is the right button, and one that rests on the ground makes the hero follow. A touch that misses a little still hits. A game has to change nothing.
- New: somebody who holds a phone upright is asked to turn it.
- New: the arrows go to the nearest thing in their direction, and two keys go through everything from left to right.
- New: a gamepad does everything that a keyboard does, and its stick walks.
- New in `tools/browser.mjs`: `touch`, `slide` and `rest`, with `touch: true` for `openGame`.

### Puzzles

- New: `puzzles` in the rules, and `turn.puzzle` opens one. There are eight kinds. `dials` are turned: numbers of a lock, levers, switches, also such that turn others with them. A `word` is written. `pieces` are carried or dragged to their `places`, and turned. `timing` stops something at the right moment. `gaps`, `keys` and `finds` are told of below. An `own` puzzle has the rules and the drawing of the game, in `puzzles` of the `Presentation`.
- New: a puzzle that is left stands as it was when the player comes back, also after a save. `turn.solved` tells whether it has been solved. One that has been solved can still be opened to look at it, and `turn.puzzle(id, true)` opens it as new, like a lock that somebody has shut again.
- New: after three tries in vain or two minutes a button goes past a puzzle. `patience` changes the numbers, `pass` the words and `passed` what happens then.
- New: everything in a puzzle can be done with clicks, a finger, the keyboard and a gamepad. A word can be put together from letters on the screen. Without a hurry, a thing that has to be stopped waits where it has to be stopped.
- New: `puzzleFaults` in `core/puzzle.ts` finds puzzles that can not be solved or are solved from the start, and `puzzlesTooSmall` in `view/targets.ts` finds parts that are too small. `explore` solves and passes them.
- New: `keys` for bells, pianos and rows of buttons. What has been played stands above them, the last tune can be heard again, and the number keys press them.
- New: `finds` for registers and telephones: any number of words that lead somewhere, and none that solves it. `others` does the same for the other kinds.
- New: every puzzle can open a conversation, and goes on when it is over.
- Fixed: a word is understood in the language of the player and in that of the game.

### What one knows

- New: `notes`, for what the player finds out and does not carry. `turn.note`, `turn.knows` and `turn.forget`. With the first of them a notebook appears beside the other buttons, and N opens it. `notebook` in `Presentation` gives its title and headings.
- New: people can be asked about notes with `ask` of a question, and shown carried things with `show`. `askAny` and `showAny` are the replies for the rest. Without them only what leads somewhere is offered.
- New: `conclusions`. Something follows from two notes that are put on each other in the notebook, by clicks or by dragging.
- New: puzzles with `gaps`: a story, or people without names, filled with words that have been found. `few` tells when no more than so many are wrong, `locks` confirms so many at a time.
- New: `signs` of an unknown writing stand in any text as `<name>`. The player writes a guess below each of them, and a puzzle with gaps tells when they are right.
- New: `duel` and `testimony` in `core/bouts.ts` write whole conversations: a quarrel that is won with what was learned from others, and a witness who lies.
- New: `turn.mark` and `turn.rewind` go back to before a mistake. What was found out stays.
- New: `levels` for how hard the game is, chosen before it begins.
- New: `when` of a verb, for what only somebody who is along can do.
- New: `textAt: 'column'` keeps the earlier lines of a conversation in sight, at the edge of the picture.
- New: `noteFaults` in `core/notes.ts` finds what does not exist or leads nowhere, and `aside` of `explore` names facts that nothing depends on, so that it has less to go through.
- Changed: an answer of a conversation is at least 44 pixels high also with a mouse. Before, that was so only with a finger.

### Writing what to do

- New: with `typing` in `Presentation` the player can write what to do: "use the key on the door", "look at the lamp". It is another way beside the clicks and does the same things. `also` gives other names to a place, a thing or a verb. A word that nobody knows gets an answer that says which word it was.

### For whoever makes the game

- The engine has a new folder, `starter/`, that a game does not use. It is left out of a build by itself.
- New: whatever has no picture is drawn by the engine, from the areas, the names and the bodies in the game: places, figures, carried things. `arts` can be left out altogether, `paint` of an art can return nothing for a place that is not painted yet, and `bodies` tells how those are built who have no drawings. `running.drafts`, the panel behind F2 and the play-through tell what is still drawn so.
- New: `tools/new-game.mjs` begins a game from `starter/`: a small story in two places that can be played at once, with tests, a plan to fill in and a CLAUDE.md.
- New: `tools/publish.mjs` puts any game on GitHub Pages, and refuses what has not been pushed, words that must not be there, and paths of a computer.
- New: `missingInBody` in `core/body.ts` tells which moves and drawings a body lacks.
- Changed: a figure that is put on the screen in a move that stays, such as sitting, is already sitting. Before it sat down first.
- New: F2 opens a panel while the game is being made. It goes anywhere, gives and takes things, changes facts, opens talks and puzzles, plays sounds and shows, draws everything that can be clicked and walked on, and pretends another language. A finished game has none of it: the build leaves it out.
- New: `node src/engine/tools/art.mjs sources` and `cut` make the pictures of a game in any style, from `art/plan.ts`. The engine draws the places, the people in all their positions and the things in simple shapes, somebody paints over them, and the tool cuts them out and compares them with the plan. `tools/art/paint.py` paints them with a free model on an ordinary computer. `painted` in `view/painted.ts` makes a look out of what was cut, and `iconsOf` the pictures of carried things. [docs/art.md](docs/art.md) tells how.
- New: figures drawn frame by frame with all moods and mouths. `shotsOf`, `facesOf` and `filmed` in `core/film.ts` make them from the positions of a figure with joints. The head is drawn apart and goes on the body in every position: a drawing can tell with `holds` where a part that hangs on it is. In a pose, `adds` chooses a more exact drawing: `rest` with `cross` and `a` is `rest~cross~a`, and what nobody has drawn is seen without the last word.
- New: somebody who is painted frame by frame stays the same down to the last button. Every position is painted whole, beside a finished one, from a drawing that shows every detail, and `details` of a film names them. Every face is painted from the same head. `cut` turns each part of all positions upright, lays them side by side and tells where one has lost something or has something of its own. This is rule V1 in [docs/game-design.md](docs/game-design.md). `bare` is for animals. `art.mjs see` shows a figure in any position while it is being drawn, and `art.mjs again` puts a painting aside to have another one. `sources` tells when the words name something that is not to be there, because painters paint it. With `made` the painter is told what somebody is made of who is not of flesh and blood.
- New: `cover` in the presentation puts a picture, or a place of the game with whoever is in it, behind the opening screen. What one came for stands first, and the settings are one click away. `words` tells on which side the text is. Without it the opening screen is as before.
- New: `ending` in the presentation is the last page. It comes when the story is `over` and the last line has been read. `credits` tells who has made the game, under the ending and on the opening screen. A game without them is as before.
- New: `node src/engine/tools/sound.mjs` makes the sounds and the music of a game out of a plan, `art/sounds.ts`, as loud as they should be, in the two formats that browsers need, with a page on which one can listen to all of them. Needs `ffmpeg`. [docs/sound.md](docs/sound.md) tells how. For a draft it calculates them: about fifty ready sounds are in `core/sounds.ts`, the pieces for others in `core/synth.ts`, and tunes are written as text for the instruments in `core/tune.ts`.
- New: the sounds of a game are recordings. In `art/sounds.ts` a sound `is` a recording with its page, maker and licence, `cuts` take single steps out of a walk, and `overlap` makes a background that goes round. `tools/sound.mjs` loads them, refuses licences with which a game can not be sold or changed, and writes `SOURCES.md`. What is calculated is a `draft` until the recording is there. `tools/find-sound.mjs` looks through Freesound (as FSD50K), Wikimedia Commons and Incompetech, and `soundCredits` gives the lines for the last page. With `--hear` both tools listen, by a free model: the one puts the best recording first, and the other names the sounds of the game that do not sound like their words or are badly recorded. `--moments` finds the single steps of a walk.
- New: people kneel, lie down and sleep, and animals sleep. Animals speak with their jaws: `talk` of a puppet can have `turns`. `beast(BEASTS.dragon)`, or any other animal with `wings`, flies.
- New: `missingOnStage` in `view/staged.ts` compares the rules with the presentation: who is to be clicked and is not there, cues and sounds that nobody has made, moves that a body does not have, places where the hero can not stand. `new-game` puts it into the tests of a new game.
- New: `colours` in `Presentation` for the figures that the engine still draws itself.
- New: `npm run playtest` names the faces that a text or the answers of a talk lie over.
- Fixed: somebody who joins the others while the player is in the place is seen at once also when the engine draws them. Of two figures the one in front is clicked. `npm run review` knows what is said as a talk ends, and `npm run playtest` no longer takes a shadow for text that does not fit, or the last page for something in the way.
- New: `riding(person(), beast(...))` in `core/ride.ts` is somebody on a horse or on any other animal: it goes as the animal goes, and points, waves, feels and speaks as the rider does. Animals can rear up: `rears`.
- New: a skill for Claude, `.claude/skills/book-to-adventure`, that begins the way from a book to a game.
- New: `record` in `Presentation`, for a version that others try out. What a player does is written down on their own computer and sent nowhere. The opening screen says so, and in the settings the player can write a remark and save it all as a file. `node src/engine/tools/record.mjs src/game/game.ts played.json ...` plays the files once more by the rules and tells where people got stuck, what they tried there, how long each problem took, and where they clicked on nothing.
- New in the panel behind F2: `in grey` and `out of focus` show whether what matters stands out by light and shape, or only by its colour.
- New: `situations` in the rules are places in the story by name. `?begin=` and the name in the address begin from there, `situation` does the same in a test, and the panel copies the one that is on the screen as code.
- New in `tools/browser.mjs`: `type`.
- Fixed: when a run of `tools/browser.mjs` is stopped or reaches a time limit, its browsers do not go on without it.
- New: `over` in the rules tells where the story ends. `explore` uses it as the goal when it gets none.
- New: `node src/engine/tools/review.mjs src/game/game.ts chart.md` reads a whole game by playing it in every order. It draws the puzzle chart, and tells what is never used, where nobody comes to the end, which texts are too long, said twice or missing, where there is no hint, and how many tries end in the same reply. `core/review.ts` and `core/chart.ts` do the same in a test.
- New: `node src/engine/tools/playthrough.mjs src/game/game.ts screenshots` plays any game to its end on the screen, with a mouse. After everything it does it compares the screen with the rules, looks whether everything can be hit and read, and takes a picture of every place. A game no longer has to write its own.
- New: bodies that can already move. `person`, `beast` and `bird` in `core/person.ts` and `core/animals.ts` give the joints and the moves of somebody of any size and shape: people from three sides, also in a gown, animals on four legs, and birds. The feet stay where they stand, however long the legs are. `dressed` in `view/plain.ts` gives them their drawings, and `plain` draws them in flat colours until a game has its own.
- New: `acts` of `person()` for what only this one does: a yawn, a salute, a deeper bow than everybody's. And `feels` for the moods that only this one has. `feelings` in the plan of a painted look tells the painter how such a mood looks.
- New: `room` of a bone lets a drawing stick out of its box: a nose, a hat, a bag. `eachBone` in `core/body.ts` changes the bones of a body from every side.
- New: a part of a puppet has `turn`, how it is turned when nothing bends it, and a move has `flows`, for one that does not stop at each of its positions.
- New: `stamp` in `view/plain.ts` draws a figure in one position onto any canvas, for a portrait or a sheet.
- New: `tools/try.mjs`, `npm run try` in a new game. It does single things with the mouse, told on the command line, and writes down everything that is said.
- New: `review` tells how long the text takes, on the shortest way and with a look at everything beside it, and where the replies are that many things share. `core/length.ts` does the first in a test.
- New: `leave` of `explore` for what is not to be tried. If there are too many states, the error names what makes the most of them.
- Changed: `playthrough.mjs` solves the puzzles of a game where a way through them is known, instead of passing them by, and names those that it has not solved.
- New: what somebody wears has a dashed frame as long as the place is drawn by the engine, and lines without a box get one.
- Fixed: a hotspot on somebody who stands half outside the picture is measured by what is left of it. The second button of the last page is large enough. `heard` in `tools/browser.mjs` misses no line that is clicked away at once.

### Saves and settings

- New: `saves` in `Presentation` gives places to save in, with a picture and a title. A save can be written into a file and opened from one, also in a game without places.
- New: the way back to the opening screen, and the whole screen.
- New: a word when the browser does not let the game save.
- New: settings for how long a text stays, a dark background behind every text, letters twice as large, no hurry, and the keys.

### Mended

- Fixed: a reply no longer covers the things of a player who carries more than three.
- Fixed: a keyboard player who has done something with a carried thing goes on from the same thing.
- Fixed: somebody who moves the text on with many clicks or keys no longer starts something new with the one that comes just after the last text.
- Fixed: on a slow computer a line is seen for a third of a second before a click can move it on. Before, the time was counted from when it was written and not from when it was seen.
- Fixed: a browser that lets a page keep nothing, for example with all cookies forbidden, no longer stops the game before it begins. It can be played, and is forgotten when the page is closed.
- Fixed: a cue that breaks off with an error no longer takes the rest of the scene with it. The error is in the console.
- Fixed: two clicks on Start while the sounds were loading began the game twice. If the pictures can not be loaded the opening screen says so, and Start can be tried again. A game waits at most fifteen seconds for its sounds.
- Fixed: a click cuts short all that is going on in a cue, and not only what began last. The camera, `repaint` and `darken` of the picture belong to it as well.
- Fixed: when a picture changed while the one before was still coming, the old one could stay on top.
- Fixed: whoever takes something in the hand on the way, and clicks the same place again, uses it there. Before, the click only made the hero faster.
- Fixed: what happens by itself while the button is down no longer takes the click away, nor the place of somebody who plays with the keyboard.
- Fixed: the button that skips a scene and the messages stand below the button of the looks, not on it, so that looks can be compared in the middle of a scene.
- Fixed: when a cue shakes the picture with `picture.shake`, people and layers go up and down with it, and not against it.
- Fixed: music that was still loading when the page was hidden stayed silent afterwards.
- Changed: `silent` of `explore` tells also of what says nothing and changes nothing although the screen is drawn again for it. A test of a game that found nothing before can now find something.

## v0.4.0 (28 December 2026)

What happens to carried things is seen in the inventory, and only things that are meant for each other can be used on each other.

- Changed: a carried item can be used on another only when one of them names the other in `use`. A click on any other item takes that one in the hand, and the label beside the cursor offers nothing. `combineAnything` is gone. A game that has it has to take it away, and nothing else.
- New: a picture in `icons` can be a function of the state, like the name of an item. A bitten apple looks bitten, and the change draws the eye to it.
- Fixed: something new in the inventory comes in to the end. Before, the movement broke off when the text was over.

## v0.3.1 (28 December 2026)

- Fixed: when some parts of a figure showed nothing, those that had come later in its list could stay in the wrong order, and a leg that is in front was drawn behind.
- Fixed: `painted` loaded Phaser, so a test of a game that looked at its presentation failed without a browser. `plainLook` and the types of a look are in `view/look.ts`, and can still be had from `view/picture.ts`.
- Fixed: answers that have just come do not listen for a third of a second. Before, somebody who hurried the text on with many clicks, or by pressing Enter again and again, could give the first answer without having seen it. A game has to change nothing. Tests that click by themselves have to wait for a moment before they give an answer, and `say` in `tools/browser.mjs` does.

## v0.3.0 (28 December 2026)

- New: a part of a figure can belong to another part with `of`. Its drawings come in sets, one for every drawing of that part, so lids and lips can fit every face without a mood or a blink knowing which face is seen. A game that does not use it has to change nothing.
- Fixed: after a hint has been asked for, the keyboard goes on from the next line of the same hint, and Escape closes the journal. Before, the focus was lost with the button that was pressed, and Escape did nothing.

## v0.2.0 (28 December 2026)

Figures that walk, talk and show what they feel. A game that does not use them has to change nothing, and looks and works as before.

- New: figures. A `Puppet` (`core/puppet.ts`) is made of parts with joints, of whole drawings, or of both. It has moves, moods, a mouth that moves with the text and eyes that blink. `Art.puppets` gives the drawings of a look, and `cast` in `Presentation` says who is where.
- New: a hero who walks. `hero` in `Presentation` names the figure, `floor` gives the ground, and `stand` of a hotspot the place where something is done. A click walks there first, a second one is there at once, and a click on the ground walks to it. "Still picture" fades instead of walking.
- New: a hotspot can belong to a figure with `on`, and then it follows the figure. It lies under all other hotspots.
- New: a line can change the face and the pose of its speaker with `mood` and `move`, and the faces of others with `others`.
- New: `layers` of a picture stand in front of it. Figures go behind and in front of them by where their feet are. `lean` of a look tells how far they move when the player looks around.
- New: cues have `figures`, `move`, `walk` and `glide`. Every one of them is over at once when the player clicks.
- New: carried items can be used on each other. A game that wants it gives `combineAnything`, and an item its replies in `use`. Without `combineAnything` a click on another item takes it in the hand, as before.
- New: `goals` in `Presentation` shows what the player is trying to do in the corner of the picture, and the whole list in the journal.
- New: `marksTried` in the rules marks answers that have been given before. They are kept in `counts` of the save.
- New: `settings` in `Presentation` chooses which settings the game offers. Without it there are all of them.
- New: a word between _stars_ in a line, an answer, a hint or the journal is said with more weight and is shown in italics. A star without a partner stays as it is.
- New: `missingIn` in `core/puppet.ts` finds moves and moods that use a part or a drawing that does not exist, for the tests of a game.
- New: the test yard, `/tests/room/yard.html`, shows all of this.
- Fixed: `tools/browser.mjs` works on Linux too, also without a graphics card. It closes the browser with all its helpers, and a folder that can not be removed no longer hides the results. `SLOW=5` makes it wait five times as long, for a slow computer, and `AT_ONCE=4` lets `tools/checks.mjs` do only so many checks at a time.
- A save of v0.1.0 works as it is.

## v0.1.0 (28 December 2026)

The first version of its own. Until now the engine was a folder in the game `a-hundred-years-of-night`. Its earlier history is there, up to the commit `b9af878`.

- New: `journalTitle` in `Presentation` gives the journal its name, on the button and on the panel. Without it the name is "Journal".
- New: `hardToHit` in `view/targets.ts` finds hotspots that are too small, outside the picture or behind something.
- New: `tools/checks.mjs` checks the engine in the test room, without any game.
- Changed: `openGame` in `tools/browser.mjs` takes `stored`, what the page has in its storage when the game starts. It no longer knows the flags of any game.
