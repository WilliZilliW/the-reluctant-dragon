# Puzzles in the best games, and what this engine has for them

What the player does in the point-and-click adventures that are held to be the best, old and new, what is said to be good and bad about it, and how it is made here. Put together on 28 December 2026. Read it when the puzzles of a game are planned, together with the rules in [game-design.md](game-design.md). It is a list to choose from: a good game mixes four or five of these, and no game has them all.

Nothing here is to be copied into a game: not a puzzle, not a character, not a joke. What is taken is the way of thinking that is asked of the player.

## Which games

There is no list that everybody agrees on. These were used:

- **Old and new together:** the hundred best of Adventure Gamers, renewed in December 2025 [1]. Its first ones that are played by pointing and clicking or can be compared with it: Grim Fandango, Broken Sword, Riven, Day of the Tentacle, The Last Express, Monkey Island 2, The Secret of Monkey Island, Syberia, Gabriel Knight, Machinarium, Myst, Beneath a Steel Sky, Blade Runner, Discworld Noir, Sam & Max, Phoenix Wright.
- **New ones:** the best of 2024 by Adventure Game Hotspot [2], the best to be played now by Kotaku [3] and PCGamesN [4], and the winners and nominees of the years 2018 to 2025: Return of the Obra Dinn, Unavowed, The Case of the Golden Idol and its sequel, Chants of Sennaar, Return to Monkey Island, Pentiment, Lost in Play, The Excavation of Hob's Barrow, Lorelei and the Laser Eyes, Loco Motive, The Crimson Diamond, The Drifter, Old Skies.

## What the player does in them

**Here**: ✓ built and tested. The last column names the part of the engine. Until 28 December 2026 twelve of these were missing or had to be made by hand.

| What the player does                                                     | Where it is best known from                                              | What is said about it                                                                                                                                             | Here                            |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Uses a thing on the right place or person                                | All the old ones, Loco Motive, Hob's Barrow                              | Praised when it follows from what one has seen, blamed when only trying everything helps [5] [6]                                                                  | ✓ `use`                         |
| Puts things together                                                     | Monkey Island, Deponia                                                   | The same                                                                                                                                                          | ✓ `recipes`                     |
| Changes something far away and sees it                                   | Day of the Tentacle, Riven                                               | Riven is praised for puzzles in several layers [1]. The game has to show every change [7]                                                                         | ✓ flags, cues, `camera.look`    |
| Sends things between people or times                                     | Day of the Tentacle, Thimbleweed Park, Broken Age                        | "The player is never, ever punished for doing something funny" [8]                                                                                                | ✓ `heroes`, `turn.hand`         |
| Chooses who comes along, and what they can do                            | Unavowed                                                                 | Two companions out of four, and every place can be solved with any two of them [3]                                                                                | ✓ `when` of `verbs`             |
| Asks about what they know                                                | Blackwell, Broken Sword, The Drifter, Old Skies                          | People need something to begin a talk with [9]. A subject that is used up should go away or look used [9]                                                         | ✓ `notes`                       |
| Puts two pieces of knowledge together                                    | Blackwell, Discworld Noir, Thalassa                                      | "Detective work rather than typical inventory puzzles" [1]                                                                                                        | ✓ `conclusions`                 |
| Fills the blanks of what happened with words that were found             | The Case of the Golden Idol                                              | It tells when two or fewer are wrong, so that one neither guesses nor gives up over one word [10] [11]. Blamed: windows that become a mess, trying at random [12] | ✓ `gaps`                        |
| Names people and what became of them                                     | Return of the Obra Dinn                                                  | Confirmed only three at a time, against guessing [13]                                                                                                             | ✓ `gaps` with `locks`           |
| Learns to read signs that nobody explains                                | Chants of Sennaar, Riven, Heaven's Vault                                 | One writes down one's own guess, and a whole page is confirmed at once with drawings. Loved. Its sneaking about was not [14] [15]                                 | ✓ `signs`                       |
| Wins a quarrel with answers learned from others                          | The Secret of Monkey Island                                              | "Can't be solved by randomly clicking": the answers have to be collected, and are then used in another meaning [16] [17]                                          | ✓ `duel`                        |
| Finds the lie in what a witness says, and shows the thing that proves it | Phoenix Wright, L.A. Noire                                               | "Court scenes essentially become complex dialogue puzzles" [1]                                                                                                    | ✓ `testimony`                   |
| Plays a tune that was heard or read                                      | Loom, Samorost 3, Riven                                                  | Loom shows and plays every note, and some tunes are played backwards                                                                                              | ✓ `keys`                        |
| Works a machine: levers, dials, pipes                                    | Myst, Riven, Machinarium, Syberia                                        | Good when it belongs to its place and can be understood by trying [18]                                                                                            | ✓ `dials`, `pieces`, `own`      |
| Opens a lock with a number or a word                                     | Everywhere                                                               | Good when the number belongs to somebody in the story, and there are not many                                                                                     | ✓ `dials`, `word`               |
| Looks something up: a register, a telephone, a library                   | Old Skies, Hypnospace, The Roottrees are Dead                            | Praised in all. One has to know what to look for                                                                                                                  | ✓ `finds`, `others`             |
| Puts things in order: what came first, who sits where                    | Lost in Play, Golden Idol                                                |                                                                                                                                                                   | ✓ `pieces`                      |
| Puts a torn paper or a broken thing together                             | Many                                                                     | Fine once                                                                                                                                                         | ✓ `pieces`                      |
| Does it before time runs out                                             | The Last Express, Broken Sword's goat                                    | The goat is still hated. A way past, always (A7)                                                                                                                  | ✓ `clocks`, `timing`, `silence` |
| Fails, learns from it and does it again                                  | Old Skies, The Holy Gosh Darn, The Drifter, The Sexy Brutale             | Praised when what was learned stays. Blamed: "don't make me do this puzzle fifty more times", and going back too far [19] [20]                                    | ✓ `mark`, `rewind`              |
| Writes what to do                                                        | The Crimson Diamond                                                      | Loved by a few. It has no way to get stuck for good [2]                                                                                                           | ✓ `typing`                      |
| Plays against somebody: draughts, cards, a fight                         | Lost in Play, Broken Age                                                 | Divides players. Fine when it is short and can be passed                                                                                                          | ✓ `own`                         |
| Chooses how hard it is                                                   | Monkey Island 2, Return to Monkey Island, the Indiana Jones game of 2024 | Fewer steps, not fewer jokes                                                                                                                                      | ✓ `levels`                      |

Games in the second column that have no number beside them are named from general knowledge and were not looked up.

**Left out on purpose**, because players and designers dislike them, though a game can draw one with `own`: mazes and riddles without a clue [21], sliding tiles [18], sneaking past guards [15], shooting.

## What makes them good

Said again and again, by those who make them and those who judge them:

- **One sees what is in the way, and knows why one wants past it.** [5] [22] [23] (P1, P2)
- **Every clue is given at least once and can be found again.** "Signpost everything." [5] (P3)
- **It says when one is on the right track.** A try that fails for a good reason gets an answer that tells the reason. [23] (R2)
- **Things are used more than once**, and what is no longer needed goes away. [5] [24]
- **The kinds of puzzle change.** Rees counted thirteen kinds already in 1993, and found that the best games mix them. [25]
- **It stays the size of the story.** Harder where the story tightens, easier just before the end. Four jobs that a puzzle can have in a story: it gets something ready, moves on, changes the course, or sets the pace. [26]
- **The weakest puzzle is the one that is remembered.** "An adventure can only be as good as its worst puzzle." [27] The moustache made of cat hair [28] is what everybody still knows of its game.
- **Nearly everybody can solve it.** A maker of such games gives as a measure that more than 99 of a hundred players get past each puzzle, because the losses are multiplied. [24]
- **The structure is wide, not a row.** In Monkey Island 2 the three keys of the middle are each a chain of nine or ten things, all open at the same time, after a small closed beginning. [29] Newer games are blamed for being a row. [30]

## What research says

- An answer that one finds oneself feels better than the same answer told, also when it takes longer. 36 people [31]. That is why a hint gives one step at a time.
- A sudden idea makes a hard task feel easier afterwards than it was. 160 people [32].
- Reminders that come by themselves annoy. Only the summary was read [33]. That is why hints are asked for.
- No study was found of hints in point-and-click adventures. What is known of teaching comes from other games: in 45,000 players only the most difficult game of three gained from being taught, by 29 per cent of playing time. Teaching at the right place was better there than all at the beginning. Taking away the freedom to do anything else helped nowhere. [34] So: the first place teaches by being easy, and nothing is locked while it teaches.

## Which engine part, and how it is asked for

| The player should …                   | Part                                       | A few words                                                                                     |
| ------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| know something, not carry it          | `notes`                                    | `turn.note('alibi')`, `turn.knows('alibi')`. They stand in the notebook                         |
| ask people about it, show them things | `ask` and `show` of a question             | Only questions that have them offer them                                                        |
| conclude something from two notes     | `conclusions`                              | Named pairs only, like `recipes`                                                                |
| say what happened                     | puzzle `gaps`                              | The words are notes. `few` tells when they are nearly right, `locks` confirms so many at a time |
| read an unknown writing               | `signs`, and `gaps` with `signs`           | The player's own guess stands under every sign                                                  |
| play or ring something in order       | puzzle `keys`                              | Every key is seen as well as heard                                                              |
| look things up                        | puzzle `finds`, `others` of a `word`       | Any number of words that lead somewhere                                                         |
| quarrel, bargain, question a witness  | `duel`, `testimony` in `core/bouts.ts`     | They write an ordinary talk for you                                                             |
| try again without a penalty           | `turn.mark`, `turn.rewind`                 | What was learned stays                                                                          |
| choose how hard it is                 | `levels`                                   | Every level is tried by `explore`                                                               |

## Sources

Read on 28 December 2026, most of them through a tool that shortens pages. Check the page before quoting it. Could not be opened: the lists of PC Gamer, GamesRadar, Slant and Destructoid, the talks of Game Maker's Toolkit, Bob Bates's article on puzzles.

1. https://adventuregamers.com/article/top_100_all-time_adventure_games
2. https://adventuregamehotspot.com/feature/3332/the-hotspot-highlights-the-best-adventure-games-of-2024
3. https://kotaku.com/best-point-and-click-adventure-games-unavowed-norco-1851774003
4. https://www.pcgamesn.com/myst/point-and-click-games-revival
5. https://gamedeveloper.com/design/how-to-design-brillo-point-and-click-adventure-game-puzzles
6. https://www.gamedeveloper.com/design/flaws-of-an-undead-genre---what-s-wrong-with-point-click-adventures-
7. Andrew Plotkin on one puzzle of Riven: https://blog.zarfhome.com/2024/07/one-riven-puzzle-considered
8. Jimmy Maher on Day of the Tentacle: https://www.filfre.net/?p=3960
9. Emily Short on conversations: https://www.gamedeveloper.com/game-platforms/analysis-conversation-design-in-games
10. The makers of Golden Idol: https://gamedeveloper.com/design/case-of-the-golden-idol
11. https://www.gamedeveloper.com/road-to-igf-2023/-the-case-of-the-golden-idol-i-used-frequent-testing-to-improve-its-mystery-solving
12. https://adventuregamehotspot.com/review/3621/the-rise-of-the-golden-idol and https://www.rpgfan.com/review/the-rise-of-the-golden-idol/
13. https://filmstories.co.uk/features/exploring-return-of-the-obra-dinns-rule-of-three/
14. https://roomescapeartist.com/2023/11/18/focus-entertainment-chants-sennaar-review/
15. https://thesixthaxis.com/2023/09/26/chants-of-sennaar-review
16. https://www.pcgamer.com/great-moments-in-pc-gaming-insult-sword-fighting-in-monkey-island
17. https://escapistmagazine.com/?p=56557
18. https://gamedeveloper.com/design/analysis-puzzle-design-in-the-i-myst-i-series
19. https://www.rpgfan.com/review/old-skies/
20. https://www.nintendolife.com/reviews/switch-eshop/old-skies
21. Emily Short on kinds of puzzles: https://emshort.blog/how-to-play/reading-if/puzzles/
22. Ron Gilbert: https://grumpygamer.com/why_adventure_games_suck
23. Broken Age: https://gamedeveloper.com/design/adapting-the-adventure-game-genre-for-the-modern-day-with-i-broken-age-i-
24. https://gamedeveloper.com/design/toward-better-readability-in-adventure-games
25. Gareth Rees, 1993: https://groups.google.com/g/rec.arts.int-fiction/c/kqg_vLSI2M8
26. Wei and Durango, DiGRA 2019: https://dl.digra.org/index.php/dl/article/download/1101/1101
27. https://www.filfre.net/?p=1962
28. https://www.thegamer.com/worst-adventure-game-puzzle-ever/
29. https://www.gamedeveloper.com/design/designing-puzzles-for-adventure-games-analyzing-monkey-island-2-puzzle-dependencies-and-balancing
30. https://www.nintendolife.com/reviews/nintendo-switch-2/the-drifter-nintendo-switch-2-edition
31. https://pmc.ncbi.nlm.nih.gov/articles/PMC6099077
32. https://pmc.ncbi.nlm.nih.gov/articles/PMC10844378/
33. https://www.semanticscholar.org/paper/a38cd4ca2bb5206449b9f6760fab262e0f9e41ae
34. Andersen and others, CHI 2012: https://grail.cs.washington.edu/projects/game-abtesting/chi2012/
