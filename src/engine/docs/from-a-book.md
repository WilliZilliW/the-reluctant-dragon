# From a book to a game

Somebody names a book and a style. This is the way from there to a point-and-click adventure that can be played from beginning to end. It is written for a Claude session that has never seen this engine, and for whoever works with it.

The person who asked for the game is called **the maker** here. They decide what the game is. You do the work, look things up, and show what you have before the next expensive step.

## How to use this

1. Go through the stages in order. Each one says what to read, what to do, and when it is done.
2. At a **gate**, show the maker what you have and wait for the answer. There are four. If the maker has said that you shall go on without asking, write down what you assumed, and go on.
3. This list is at the top of `docs/plan.md` of a new game. Tick it off there. A later session continues from it.

```
- [ ] 1  What is wanted                     (the maker's words, written down)
- [ ] 2  Rights                             (a line for every source, with its proof)
- [ ] 3  Reading                            (docs/book.md)
- [ ] 4  The game in the book               (who one is, the one idea, what is kept)
- [ ] 5  What of the engine it needs
- [ ] 6  Puzzles, from the end backwards
- [ ] G1 GATE: the plan
- [ ] 7  Playable without pictures
- [ ] 8  Texts, wrong tries, hints
- [ ] G2 GATE: the maker plays it
- [ ] 9  Three looks for one scene
- [ ] G3 GATE: the style
- [ ] 10 Pictures and figures
- [ ] 11 Sound
- [ ] 12 People play it                     (three rounds)
- [ ] G4 GATE: publishing
- [ ] 13 Publishing
```

A long game goes through 6 to 12 one chapter at a time. Finish the first chapter before the second one is built: it sets the bar, and it tells how long a chapter takes.

### Rules for the whole way

- **Never write a rule or a decision as if it were the maker's.** What they have said goes into `CLAUDE.md` of the game with a date. What you chose goes into the plan as your choice.
- **One question at a time**, and only what the maker alone can decide. Look up the rest, or choose and say so.
- **Check from outside what you think you know**: dates, laws, licences, clothes, tools, words of the time. Write the source beside it. [sources-to-check.md](sources-to-check.md) has the answers that are already known, and a list for every game.
- **What a tool can check, a tool checks.** Repeat until it is clean: change, `npm run check`, mend.
- **Say plainly what is unfinished, untested or not good enough.** Keep the list at the end of the plan true.
- Commit after every step that works.

## 1. What is wanted

Find out, one question at a time, what the maker has not said yet. Offer a suggestion with each.

- Which book, and if there are several, which text of it
- The style: what it should look like, with an example
- The tone: funny, sad, frightening, and what it must never be
- How long. The best known ones take 7 to 11 hours ([sizes](#sizes)). A first game of twenty minutes that is good is worth more than eight hours that are not
- Languages, where it is published, and in which country the maker lives, because of the rights
- Whether the book may be named in the game

Write the answers down as they come, in the maker's own words. They go into `CLAUDE.md` of the game.

Look at the rights (stage 2) before you begin the repository of the game:

```bash
node tools/new-game.mjs ../name-of-the-game "Name of the Game"
cd ../name-of-the-game && npm install && npm run dev
```

It is a git repository of its own, with the engine as a submodule on its newest version. `--copy` at the end puts a copy of the engine there instead, to try something that is not a version yet.

It can be played at once, with a small story in it that you write over. Look at its files first: they show how a game is laid out.

**Done when** the answers stand in `CLAUDE.md` of the game.

## 2. Rights

Do this before reading. If the answer is no, the rest is wasted.

| What | The rule | Look at |
|---|---|---|
| The original text | Free in the EU when 70 years have passed since the end of the year in which its last author died. In the United States, what was published more than 95 years ago is free: until the end of 2026 what came out before 1931, from 1 January 2027 also 1931 | [EU](https://www.legislation.gov.uk/eudr/2006/116/article/1), [US](https://guides.library.cornell.edu/copyright/publicdomain) |
| A translation | A work of its own, with its own author and its own 70 years. An old book in a new translation is **not** free | [US office](https://www.copyright.gov/circs/circ14.pdf) |
| Pictures in the book | Each has an author of its own, and may be free in one country and not in another. Somebody who drew for a book of 1902 and died in 1966 is free in the United States and protected in the EU until the end of 2036. Take the pictures of an old book as a pattern only when they are free too | |
| Newer versions of the story: films, plays, comics, games | What they added belongs to them. Take only what stands in the old text | |
| Names and titles | Not protected by copyright, but they can be trade marks. Search for the title of the game in the registers and in the shops where it is to be sold | [The law](https://www.copyright.gov/circs/circ33.pdf). The registers: [TMview](https://www.tmdn.org/tmview/) for the EU and many others, [WIPO](https://branddb.wipo.int/), [USA](https://tmsearch.uspto.gov/). They need a browser that runs scripts: ask the maker, if you can not open them |

The text has to be free in the country of the maker and where the game is sold or served. A few countries protect longer than 70 years: Mexico 100, Jamaica 95, Colombia 80 ([list](https://en.wikipedia.org/wiki/List_of_copyright_terms_of_countries)). Of somebody who died long enough ago one need not think. Otherwise name the country in the plan, and let the maker decide. A doubtful case goes to a lawyer, and the maker decides. You do not.

Take the text from a place that tells which edition it is, such as Project Gutenberg or a national library. Keep it in `docs/source/`, which never goes into the finished game. Leave out the licence text of the library if you quote from the file.

**Done when** `CREDITS.md` has a line for every source: author, year of death, translator, year, address, and why it is free.

## 3. Reading

Read the whole book, not a summary and not from memory. For a long one read chapter by chapter and write as you go. If you work with helpers, one of them may read a part, but what goes into the plan you have read yourself.

Write `docs/book.md`:

- **For every chapter**: what happens, where, who, and **what somebody does** in it. What the makers of 80 Days ask of every scene is which action it turns on ([inkle](https://www.inklestudios.com/2011/12/15/learning-to-adapt.html)). A chapter in which nobody does anything becomes a place, a rumour or nothing
- **Things, places and faces** that one remembers, with the words of the book
- **What makes it this book.** Three sentences. Then read two or three things that others have written about it, and see whether they name the same
- **What others have added.** If a film, a play or a newer version is better known than the book, list what is only in that one. It belongs to them, and one invents it a second time without knowing
- **What has aged badly**: how it speaks of peoples, women, the poor, the sick. Say how the game deals with each. To leave it out is an answer. To repeat it without noticing is not
- **What nobody can know** who has not read it. The game has to work for them too

**Done when** you can tell the story in a minute without looking, and say what it is about in one sentence.

## 4. The game in the book

A game is not a book with clicking. Of the plot much goes, and what the book is about stays. Somebody who made five missions of a novel threw away 70 of a hundred parts of its plot, all but one point of view, and everything that was about offices and procedures ([account](https://dev.to/rezzzdev/adapting-a-100-page-novel-into-5-game-missions-what-to-keep-what-to-cut-3jkn)).

Decide, and write into the plan:

1. **Who one is.** The one who has something to do, which is not always the hero of the book: in 80 Days it is the servant ([its makers](https://gamedeveloper.com/business/postmortem-inkle-s-i-80-days-i-)).
2. **What one wants**, in one sentence that a child understands, and what is in the way.
3. **The one idea.** What is different about this world, and what can one do with it that no other game lets one do? All good puzzles of the game come from it. Say it as "Down here ... , so the player ...". If there is none, go back to the book.
4. **What is kept, changed and left out**, each with a reason.
5. **The chapters.** Each has a place, a question that it answers, and a door that shuts behind it.
6. **The tone**, in fifteen lines out of the game: a greeting, a refusal, a wrong try, something sad, something that somebody says about somebody else. This tells the maker more than any description.

Take the way of thinking of other games, never their figures, jokes, puzzles or pictures.

### Sizes

Return to Monkey Island takes 7 to 11 hours ([SVG](https://svg.com/1015157/how-long-does-it-take-to-beat-return-to-monkey-island)), and Thimbleweed Park and The Excavation of Hob's Barrow seven or eight. Reliable numbers of places and words were not found for any of them, so measure your own: `npm run review` counts words and the shortest way, and the players of stage 12 take the time. To begin with, this is what our own ones have:

| | Places | Steps to the end | Words | How long it takes |
|---|---|---|---|---|
| The story in the starter | 2 | 10 | 570, of them 170 on the shortest way | Nobody has measured it. Five minutes at a guess |
| An opening scene with a chase, a talk and a trial | 3 | 22 | 6400 | Nobody has measured it. 20 to 30 minutes at a guess |
| A short story as a whole game, asked to be about twenty minutes | 3, each at several times | 29 | 12,000, of them 2,400 on the shortest way | Nobody has measured it. The text alone is 19 minutes straight to the end, and 48 with a look at everything |

`npm run review` tells how long the text takes at the pace at which it goes on by itself: on the shortest way, and for somebody who also looks at everything and asks everything. Most people come between the two, and think and walk on top of it. That pace is slow on purpose, about 125 words a minute. Grown-ups read their own language at 240 to 260 ([Brysbaert 2019](https://www.gwern.net/doc/psychology/linguistics/2019-brysbaert.pdf)), and whoever clicks the text on is that much faster.

Every place costs a picture, its people and a hundred replies. Drawing the places was what set the size of Thimbleweed Park ([its makers](https://blog.thimbleweedpark.com/maps_and_puzzles.html)). Few places that one comes back to, changed each time, are better than many (S6).

## 5. What of the engine it needs

Read the first chapter of [features.md](features.md). What is basic is there without asking. Everything else is a choice, and the question is always what the story gains. A game that uses four things well is better than one that has twenty.

| If the story is about | look at |
|---|---|
| Making, mending, cooking | `recipes`, amounts, containers |
| Finding out what happened | `notes`, `conclusions`, puzzles with `gaps` or `finds` |
| Strange lands and languages | `signs`, a map, wide places |
| Quarrels, courts, lies | `duel`, `testimony`, `silence`, asking with `ask` and `show` |
| Two people, or two times | `heroes`, `turn.hand` |
| Learning by failing | `turn.mark`, `turn.rewind` |
| Machines, houses full of doors | `puzzles` with dials, pieces, tunes |
| Comedy | verbs and the right button, `vary`, a reply for every thing on every thing |
| Fear | light, `clocks`, sound, few people, the softer settings |

How each is used is told where it is defined, in `core/types.ts`, and for quarrels and witnesses in `core/bouts.ts`. A small working example of each stands in `tests/room/`.

What the ready bodies can do, for planning scenes (`tests/room/bodies.html` shows them all):

| Body | Moves | Feelings |
|---|---|---|
| `person()`, also in a gown | rest, walk, run, sneaks, says, explains, points, gives, takes, takesLow, takesHigh, uses, thinks, shrugs, waves, bows, nods, refuses, starts, laughs, sighs, scratches, pushes, climbs, sits, kneels, lies, sleeps, falls | glad, merry, cross, sad, afraid, amazed, sly, proud |
| `beast()`: horse, bull, dog, cat, pig, dragon, or any other shape | rest, walk, trot, run, grazes, eats, sniffs, nods, shakes, calls, starts, rears, paws, butts, sits, lies, sleeps | glad, cross, sad, afraid, amazed |
| The same with `wings`: a dragon, a griffin, a winged horse | also flies, flaps | the same |
| `bird()`: hen, crow, owl, goose, heron | rest, walk, flies, hops, pecks, nods, calls, flaps, looks, starts, sleeps | the same |
| `riding(person, beast)`: a knight, a messenger | whatever the animal does on its feet, and whatever the person does with head and hands | those of the person |

Anything else that somebody does, a yawn or a salute, is told in `acts` of `person()`: a few positions in the words of an actor, such as how far an arm goes up and how low the hips are. The same way a game changes one of the ready moves. A mood that only your people have, smug or deeply offended, is told in `feels`: how high the brows are and how they slant, the mouth, the eyes and the head. What has nothing to do with a body is a drawing.


Choose also: how one clicks (one click, two buttons, verbs, I11), where text stands (box, over the head, none), whether somebody walks or one sees through their eyes, and whether music and voices are planned.

**Something that is missing** is built into the engine first, by the rules in [CLAUDE.md](../CLAUDE.md) of the engine, if other adventures could use it too. What only this story has is made in the game, with `own` and `actions`.

## 6. Puzzles, from the end backwards

Read [game-design.md](game-design.md), chapters Puzzles and Structure, and [puzzles.md](puzzles.md).

1. Begin with the last thing that happens in the chapter. What has to be true for it? Write each of those below it, and ask the same of them. Gilbert's chart shows what depends on what and not what comes first ([how](https://grumpygamer.com/puzzle_dependency_charts)).
2. Solving one thing opens two or three. Then they come together again. At the end of a chapter there is one narrow place.
3. Mix four or five kinds from [puzzles.md](puzzles.md). Not twice the same in a chapter. In a game of one chapter its parts count as chapters, and the first time something is taught (L1) does not count.
4. For every puzzle fill in this line. **A puzzle whose line has a gap is not ready.**

| Puzzle | What is in the way, and when it is seen | Clue 1 | Clue 2 | What people try first, and what they get | What it tells about the story | Why it is there at all |
|---|---|---|---|---|---|---|

5. Read the chart as somebody who has never seen it. For every step: **how would I have known?** If the answer is "one tries everything", mend it (P5).

**Done when** the chart holds in every order, each chapter begins with something easy (S4, L1), and each puzzle comes out of the one idea or out of the people.

## G1. The plan

Show the maker, before anything is built, on one page if you can:

- The story in five sentences, and the one idea
- Who one is, and the people: what each wants, how each speaks
- The places, and how one gets from one to another
- The puzzle chart, as a picture. Write it as Mermaid into the plan, like the one that `npm run review` draws from the finished game: then the two can be laid side by side
- The fifteen lines
- What of the book is kept, changed and left out
- Which parts of the engine are used, and what has to be built
- How large it is, and what is not known yet

Then wait. It is cheap to change now and dear later.

## 7. Playable without pictures

The makers of Thimbleweed Park first made every room in flat colours, with only what matters in it, and connected them all so that they could walk through the game. A room could then be thrown away at no loss ([wireframe rooms](https://blog.thimbleweedpark.com/wireframing.html)). Here the engine does that by itself: **whatever has no picture is drawn from the areas and names in the game.** Do not draw anything yet.

Build in this order, and run `npm run check` after each:

1. `src/game/state.ts`: the facts. One fact for each thing that can be different. Names that read like sentences.
2. The places, one file each: areas, labels, exits, where one stands. Areas do not overlap, and nothing is smaller than 83 units (44 pixels in the smallest window). Leave the lowest 130 units and the top left corner free of what matters: the buttons and the goals are there. In a talk one wants to see the faces, and the text grows upwards from the bottom, in the middle of the picture. In the smallest window, with a line of two rows above the answers, it reaches up to 750 of the 1080 units with two answers, to 660 with three, 570 with four and 480 with five. So whoever has something to say stands with their face above that, or beside the middle. `npm run playtest` names the faces that are under a text.
3. The way through: only what is on the chart, with short texts.
4. `over`, so that the tools know the end, and `situations` for the beginning of each chapter.
5. `src/show/presentation.ts`: who stands where, the floor, `bodies` for each figure, and their `colours` where a colour matters. `missingOnStage` in the tests tells what the rules ask for and nobody has put on the stage.
6. `npm run review`. Compare `docs/chart.md` with the chart of the plan. They must say the same.
7. `npm run playtest`, and look at every picture it takes.

If `review` stops at too many states, it names what makes the most of them. What is still carried or known long after it was needed doubles everything that follows. Take it away at the end of its chapter with `turn.drop` and `turn.forget`.

`playtest` takes minutes. It plays a build, so you can go on working meanwhile. Run it in the smallest window as well, `SIZE=1024x576`, where text comes nearest to the faces. It names the puzzles that it has not solved with the mouse on its way: try those with `npm run try`. It goes to the beginning of a chapter, does one thing after another and writes down everything that is said, which is the fastest way to find words that do not fit what was done before: `npm run try -- begin:cellar click:barrel use:key+door shot:open`.

Something that somebody wears is not in the drafts, but it has a dashed frame if it has a hotspot of its own. Lines that are to stand over a head or low in the picture have a dark box as long as the place is a draft: how they look is judged when there is a picture.

Then play it yourself in the browser, by clicking. A tool finds dead ends. It does not find boredom.

**Done when** the story can be played from beginning to end, the tests are clean, and the chart is the one that was planned.

## 8. Texts, wrong tries, hints

Read the chapters Responses, Talk, Hints and Teaching in [game-design.md](game-design.md). Most tries are wrong, so most of the text is for wrong tries (R1).

1. Write how each person speaks: length of sentences, what they never say, what they always come back to. Cover the names in a talk: one must still know who it is.
2. Replies for wrong tries, from the nearest to the farthest: what almost works, then what is sensible, then what is only funny, then the general ones. `useAny` of the item, `useAny` of the place, and `useAnything` of the game catch the rest, each with several.
3. Every text again after the world has changed (R3).
4. Three to five hints for each problem, written together with it (H3, H6).
5. The opening screen: `title`, `tagline` and `cover`, a picture or a place of the game that promises what the story is about. With a place, `variant` and `flags` tell when it is, and nothing in it may give away what happens later.
6. The last page, `ending`: what became of everybody, in two or three sentences, and `credits`.
7. Read it all aloud, in your head at least, from `texts.ts`. Cut a third of what everybody hears on the way. What only somebody who tries things hears is beside it, and there more is better.
8. `npm run review` again. It lists what is never used, said twice, too long, or heard all too often. Aim for few tries that end in a general reply where the player is likely to try something. In our own opening scene it is 3 of a hundred. The story in the starter has 68: it shows how a game is laid out, and not how much there is to say in a good one. No number is known for the best games. The review lists where the shared replies are: ten in one place where nobody would try anything are fine, and so are the many parts of one beast that answer alike on purpose.

Things to watch in your own writing, because they come by themselves:

- Every line ending in a joke of the same shape. Let some lines just be true
- Everybody speaking in the same clever voice
- Threes: "dark, damp and dangerous"
- Explaining the joke, or the feeling
- The same words in many places: collect them, and give the list to `review` as `banned`

Then let **somebody who has not written it** read it: another session with only the text and the rules, or a person. Ask them what is unclear, what is flat, and where two people sound the same.

### Another language

Only when the maker wants one, and after the texts are finished: every line that changes afterwards is translated twice.

1. **Has the book been translated into that language?** Then make use of it. Vili asked for this on 28 December 2026. How far one may go is a question of its rights, and not of taste. Look in the library catalogues of the country and in its Wikipedia, and write down translator, year and rights in `docs/book.md`, with the source. A translation has rights of its own, which last as long after the death of the translator as those of a book after its author.
   - *The rights have run out:* take what is good in it: the title, the names, sayings, the tone, whole passages that the game quotes. It is a source like any other and goes into `CREDITS.md`. Old spelling and old words are made new only where a player would stumble.
   - *They have not:* what the readers know the book by is still used, the title and the names of the people and places in it. No sentences, and nothing that only this translator has thought of.
   - *Nobody has the text at hand, or there is none:* the established title, and the rest is your own.
2. `npm run texts -- fi` writes `src/texts/fi.ts` with every text of the game: what is said about one thing stands together, with the name of whoever says it, then names, pages and hints, then what is on the title and in the journal. Run it again whenever the game has changed. What is translated stays, and above a changed text stands how it was.
3. Give it to the game: `languages` in `Presentation`, the language of the game first. `texts: async () => (await import('../texts/fi')).texts` loads the table only for those who read it. `words: FI` out of `view/words-fi.ts` is the engine in Finnish. What the game itself says in another way, its own `words`, is in the table and wins over those. In a language that has no such file yet all of `view/words.ts` is translated, and put into the engine for the next game.
4. Write it anew, and do not translate word for word. `npm run texts -- fi --read > fi.txt` prints a line for each text, with who says it and about what, and what is not translated yet after `= `. Write into that file, place by place, and take it in with `npm run texts -- fi --fill fi.txt`. A place with a line too few or too many is refused, so nothing moves to a wrong text. How each person speaks (step 1 above) holds in every language: a joke that lives on a word gets another joke in the same place, a rhyme gets a rhyme. A hint must still say what the picture and the puzzle say: look at the puzzle first when it is about words.
5. A name that stands inside other sentences gets the forms that they need: `{ name: 'lamppu', all: 'lampulle' }` with `{item:all}`. `phrase` in the texts of the game makes that possible. A sentence that is glued together from pieces can not be translated ([W3C](https://www.w3.org/International/articles/composite-messages/)).
   A story with gaps works the same way: in the translated line `{lies:ine}` asks for that form of whatever is put there.
6. No word that matters is painted into a picture by a painter. A sign that has to be read is drawn on top of it: `paint` of a look gets `language` and `say` for that, and `inPictures` tells the tool which words they are. Or `shows` of a page tells what it says.
7. `npm run texts -- fi --check` has to be silent, and a test of the game keeps it so. Then play the game through in that language, `LANGUAGE=fi npm run playtest`, and look at the picture of every place: a word of ten letters may need three times the room ([W3C](https://www.w3.org/International/articles/article-text-size)).
8. Read it once **without the first language beside it**: `npm run texts -- fi --read`. What is stiff, or only a copy of the other sentence, is heard only then. Most of what is mended in a translation is found here.
9. Somebody who speaks the language as their own reads it before it is called done.

A dialect, plain words for whoever finds long sentences hard, or the language of another country is a language with `like`: only what is different is written, and the rest comes from the one that it names.

## G2. The maker plays it

Without pictures, from beginning to end, and without your help. What they do not understand is mended, not explained. Only then does it cost anything to draw.

## 9. Three looks for one scene

Take the scene with the most in it: people, light, something small that matters. Make it in two or three styles, **finished**, with somebody who moves and changes face. If the maker has already named the style, make two or three ways of that one: more or less detail, stronger or softer lines, darker or lighter. A sketch tells nothing about a style.

How pictures are made and get into the game is in [art.md](art.md).

Look at them as the player does: in the game, in the smallest window, with the text box open. Ask:

- Is it seen at once what can be clicked, and who one is? Look at it in grey as well
- Do the faces tell what they feel, at the size they have on the screen?
- Does somebody from this picture belong into the next one?
- Can thirty of these be made?

## G3. The style

The maker chooses, from the game running and not from single pictures. Then write `docs/style.md`: the palette, how light falls, how lines are, the words that are used to make a picture and those that are never used, one place and every main figure as patterns to look at, and what is wrong in the pictures that were turned down.

## 10. Pictures and figures

One place at a time, in the order in which they are seen. `running.drafts`, the panel behind F2 and `npm run playtest` tell what the engine still draws.

For each place: a sketch, the picture, its layers, the light, what moves by itself, what changes when the story goes on. Everything that a text says has happened is seen (P6, R3).

For each figure: first one picture of it from all sides, then its parts or its positions. Bodies that can already walk, point, sit and nod are in `core/person.ts` and `core/animals.ts`: a new person needs only drawings, and in a painted style those bodies show the painter the positions. Compare every new picture of somebody with the first one and not with the last, part by part: the face, the hair, the hands, every pocket and button, the shoes, the colours, the proportions. Nothing changes that is not meant to (V1). The art tool compares them too, and what it finds is painted again.

**Done when** `npm run playtest` names nothing that the engine had to draw, and every picture has a line in `CREDITS.md`.

## 11. Sound

A place has a sound of its own, everything that is done makes one, and music comes where the story turns. They are recordings out of free libraries: `npm run find-sound` looks for them, and `npm run sounds` cuts them and writes down where they are from. Nobody has to download anything by hand. All of that, what a licence has to allow and how loud everything is to be is in [sound.md](sound.md). With `--hear` a model listens to them and puts the best first, and at the end it names those that do not sound like what they should be. The maker is not asked to go through them: they hear them in the game. Every sound that means something has words (A3). Try the game once with the sound off.

## 12. People play it

Three rounds of about five people find more than one round of fifteen ([Nielsen](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/)). The first round can play without pictures.

- Sit beside them and say nothing. Ask them to think aloud. Help only when somebody has been in the same place for half an hour ([how the makers of Thimbleweed Park did it](https://blog.thimbleweedpark.com/playtest.html))
- Set `record: true` in the presentation of a test version. What a player does is then written down on their own computer, the opening screen tells them so, and in the settings they can save it as a file, with a remark. `npm run played -- their-files/*.json` tells where they got stuck, what they tried, where they clicked on nothing and what they said
- Write down where they stop, what they try there and what they believe. A try that three people make deserves an answer, or is the better solution (P13)
- Do not ask whether they liked it. Ask what they were trying to do, and what they thought would happen
- Between the rounds mend the three worst things, not all of them

Nobody can say how many people a session of Claude replaces, but it is not five. Say in the plan how many have really played.

## G4 and 13. Publishing

Show the maker the finished game and this list:

- [ ] Rights and `CREDITS.md`: every text, picture, sound and font, with its licence
- [ ] No sound is only a calculated draft: `npm run sounds` names them
- [ ] The name of the game is not somebody else's
- [ ] No file with the text of the book, nothing of `docs/`, names of people or paths of a computer in the finished files. Words that must not be there: `publish.never` in `package.json`
- [ ] What was made with AI is told where the shop asks for it. [Steam](https://partner.steamgames.com/doc/gettingstarted/contentsurvey) asks for what the player sees and hears, and itch.io has a field for it
- [ ] Played through in the smallest window, with the keyboard alone, with large text, with the sound off, with a finger if it is meant for one
- [ ] No picture flashes more than three times a second (`tools/film.mjs`)
- [ ] The first place is on the screen within a few seconds on an ordinary connection
- [ ] A save from the version before still opens
- [ ] What is unfinished or untested, said plainly

Then `npm run publish-pages` for a test version, or `npm run build` and the folder `dist/` for a shop. **You publish only when the maker has said so.**

## Where this comes from

The makers of 80 Days, Sorcery!, Monkey Island and Thimbleweed Park about their own work, and the research in [sources-to-check.md](sources-to-check.md), with what was found and when. The stages 1, 3 and 8 and the words for the gates are our own experience from two games, and not something that a source says.
