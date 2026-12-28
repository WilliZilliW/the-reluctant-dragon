# Design rules for point-and-click adventures

How puzzles, interfaces, texts and hints are designed in every game that uses this engine. Read this before designing or building any of them. What belongs to one game only, such as its story, its own mechanics and its scares, is in the design rules of that game.

Games refer to these rules by number. Never give a number to another rule: a new rule gets the next free one, and a rule that is dropped leaves a gap.

Tags in brackets point to the source list at the end. **[ours]** marks our own conclusion, not something a source says. Break a rule only on purpose, and write down why.

## The short version

1. The player always knows what they are trying to do and why.
2. They meet the problem before they find its solution.
3. Afterwards the solution feels obvious. It never comes down to guessing.
4. The game can never become unwinnable, and curiosity is never punished.
5. A stuck player has something else to do, and a hint one click away.
6. Every wrong try gets an answer that helps.
7. Every object has a reason to be there.

## Puzzles

**P1. Problem first.** Show the locked door before the key. A solution found first is only clutter, and its use feels like an accident. [Gilbert]

**P2. Clear goal.** At any moment the player can finish the sentence "I am trying to ... because ...". Give the big goal at the start of the chapter and the first small step soon after. [Gilbert] [Nelson]

**P3. Fair clues.** Everything needed is inside the game: no outside knowledge, no in-jokes, nothing the character could not know. Give each puzzle at least two independent clues, so missing one does not stop the player. [Nelson] [Gilbert]; the number two is [ours]

**P4. The obvious answer works, or the game says why not.** List the first things a sensible player will try. Each one either works or gets a believable refusal that points onward. An obvious fix that fails for no reason is the most common and most annoying puzzle fault. [Grip-puzzles]

**P5. No guessing.** The player can be sure of the answer before trying it. If trying everything on everything is the fastest route, redesign the puzzle. [Gilbert] [Nicholson] [Bycer-puzzles]

**P6. Cause and effect are visible.** The player sees what their action did and understands why it worked. If something changes elsewhere, show it or let it be heard. [Gilbert] [Nelson] [Plotkin]

**P7. Every puzzle moves the story.** Solving it reveals something about the place or a person, opens a place, or changes the situation. A puzzle that only hands over the next key is cut or rebuilt. [Gilbert] [Grip-layers]

**P8. Ask why.** For every puzzle and object: who put it here, and what for? "Because adventure games have them" is not an answer. That rules out number locks, sliding tiles and ciphers nobody in the story had a reason to make. [Nicholson]

**P9. More than one item for one lock.** Mix in items with several uses, several items for one solution, and puzzles solved by observing, comparing or arranging. Do not repeat a puzzle type within a chapter. [puzzles.md](puzzles.md) lists the kinds there are, with the games they are best known from. [Nelson] [Rees]; the chapter limit is [ours]

**P10. Everything needed is within reach.** Keep all parts of a puzzle in one small area. Links between areas are few and obvious. Never require an item the player could have missed and cannot go back for. [Grip-puzzles] [Gilbert]

**P11. Long puzzles have checkpoints.** If a puzzle has more than one step, a correct step looks and sounds correct. [Nicholson]

**P12. Few false leads.** One may exist if the story explains it. If one can take up real time, remove it or give it a line that closes it. [Nelson] [Nicholson]

**P13. Reward the intention.** If the player clearly means the right thing, let it happen. If another solution is just as sensible, consider adding it. [Gilbert] [Bäumer-flaws]

**P14. Avoided, unless the story asks for them:**

- mazes
- carrying limits, hunger, or lamps that run out
- puzzles solved by waiting
- puzzles that depend on luck
- reflex tests and timed action scenes
- busywork that repeats a step already understood

[Nelson] [Gilbert] [Bäumer-flaws] [Thimbleweed-playtest]

These were forbidden until Vili changed it on 28 December 2026: some stories need them, and a rule for every book must not rule a book out. A game that uses one writes down what the story gains, and gives the player a way past it that costs nothing (A7). Dead ends stay forbidden in every game (S3).

**P15. Nearly right is told.** When an answer has many parts, the game says that only one or two are wrong. Otherwise somebody who has understood it all gives up over one word. It does not say which ones. [Golden-Idol]

**P16. Trying everything is slower than thinking.** Where all the choices are in sight, several answers are confirmed together and not one by one. [Obra-Dinn]

**P17. A mistake is a lesson and not a fine.** If something can go wrong for good, the player comes back to the moment just before the mistake, and what was learned is not lost. Nothing long is seen or done twice because of it. [AGS-rights] [Old-Skies]

**P18. What one knows can be used like what one carries.** If the player has found something out, the hero knows it too, can speak of it and can put it together with something else. Then nobody has to find out twice. [Short-talk]; the last sentence is [ours]

## Structure

**S1. Draw the dependency chart first.** One box per puzzle step, one line per requirement. Start from the end of the chapter and work backwards. Build nothing before the chart holds. [Gilbert-charts]

**S2. Small diamonds.** Solving one thing opens two or three others. They narrow to one bottleneck that ends the chapter, and the next one opens. A single chain leaves a stuck player with nothing to do. Too much open at once is paralysing. [Gilbert-charts] [Falstein] [Maher]

**S3. Never unwinnable.** No sequence of actions, in any order, may block the ending. Warn before any point of no return. [Nelson]

**S4. A chapter has a curve.** Start with an easy win that teaches the chapter's new idea, build up, then ease towards the end so the finish has momentum. The hardest puzzle is never first and never last. [Nelson-structure] [Rusty Lake]; "never last" is our reading of Nelson

**S5. Bottlenecks clear the table.** At the end of a chapter, used items leave the inventory and finished threads are visibly finished. [Gilbert-charts]

**S6. Every return shows something new.** Walking back is fine when the place has changed or the player understands it differently. Otherwise bring the two ends closer. [SH4-postmortem] [Silent Age]

**S7. Length comes from content.** Never add steps, walking or repetition to reach a target length. [Gilbert] [Silent Age]

## Interaction and interface

**I1. Few actions, the same everywhere.** Anything the player can do once, they can do wherever it makes sense. Teach a new action in an easy place before a puzzle needs it. [Grip-puzzles]

**I2. No pixel hunting.** The cursor changes and the name of the hotspot shows beside it on hover, without a frame on the picture. A game without words, or with a style of its own, shows it in another way, but it shows it. One key or button shows them all with frames. Nothing required is hidden by being small, dark or behind something without a visible reason to look. [Bäumer-flaws]

**I3. Big targets.** Aim for at least 44 × 44 CSS pixels, never below 24 × 24, measured in the smallest supported window. Hotspots do not overlap. [WCAG-target]; no overlap is [ours]

**I4. No waiting for the interface.** No slow walking and no unskippable animation the player has already seen. Changing rooms takes one click. [Bäumer-flaws] [Silent Age]

**I5. No difficult input.** Nothing needs holding, dragging, fast clicking or exact timing without a plain-click alternative. [GAG]

**I6. Closing the tab costs nothing.** Save automatically after every change of state. Give the save format a version number from the first build, because hints and later chapters will need state that old saves lack. [GAG] [Thimbleweed-hints]

**I7. Start with a click.** Browsers block sound until the player has clicked or pressed a key. The opening screen with warnings and settings collects that click. [MDN-autoplay]; the use of the opening screen is [ours]

**I8. Every click is answered at once.** Something is seen within a tenth of a second, also after a click that does nothing. [Nielsen-time] [NNG-games]

**I9. Nothing is only behind one kind of hand.** What the right button, hovering, dragging or holding down does, can be done in another way too, and the game tells about it when it is first of use. Players forget the right button, and a finger does not hover. [Bäumer-touch] [GAG]

**I10. The same thing in the same way.** A button does the same everywhere, the way back is always in the same place, and only what can not be undone is asked about twice. [NNG-games] [XAG-112]

**I11. The interface is chosen before the puzzles.** One click, two buttons or verbs: the puzzles are made of what the player can do. [Bäumer-touch]

## Responses and text

**R1. Write the wrong answers first.** Most of what players try is wrong, so those replies are most of the game's text. [Maher]

**R2. "That doesn't work" is banned.** A reply says why, in the character's voice, and nudges when the idea is close. Plausible wrong tries get their own line. General lines are varied and few players should see them often. [Maher] [Silent Age]; the ban is [ours]

**R3. Descriptions follow the state.** After a change, everything it touches is described differently. [ours]

**R4. Short.** One or two sentences per look. Long text belongs in the journal, where the player chooses to read. [ours]

**R5. Do it, then show it, then tell it.** Let the player act out a story point if possible, show it if not, and explain it in text only as a last resort. [Nicholson]

**R6. What happens does not look like a reply.** This is what a game gets if it says nothing. A game may have another way, such as words over the head of the speaker, but the difference between the two has to be seen in it as well. Replies to clicks come in the dark box, and players learn to skim them. An event stands on the picture itself, at the top, away from the box: larger leaning letters, a soft shadow behind them, no box. An event is something that happens to the place or to the character, such as a sound, a movement or a change of time. What a click tells about a thing stays in the box, also when there is a clue in it.

- an event text takes two rows at most, so that it covers little. A longer one is split
- it can not be clicked away before it has been seen
- it stays rare. If everything looks like an event, nothing does
- no coloured key words: they give the answer away, and colour alone is not enough (A2)

[ours], after Vili's own playing. A strip of paper was tried first, with the clues on it too. It covered too much of the picture. That players overlook text which does not stand out is also what [Liu-attention] saw with eye tracking, without giving numbers

## Talk

**T1. Three or four answers at a time.** Two feel like a trap and six like a form. Subjects to ask about can be more, when they look like a list and not like answers. [Freed]; the subjects are [ours]

**T2. Every answer is somebody.** The answers differ in what they want and not only in their words, and each says something that only fits here. "Yes", "No" and "Tell me more" are none. [Freed] [GameAnalytics]

**T3. No surprises about what was chosen.** If the hero says something else than what was clicked, the short form tells what is meant and in what tone. [Freed]

**T4. The player can begin.** A talk in which one only answers is a form. Let the player ask, show and accuse. [Short-talk]

**T5. What has been said goes away or looks used**, and what is said the second time is shorter. [Short-talk]

**T6. Large choices are seen to be large.** Whoever decides something that can not be taken back knows that they do. [Freed]

## Hints

**H1. Asked for, free and always there.** Hints never interrupt. No currency, no waiting time, no score penalty. Thimbleweed Park tried a cooldown and considered a currency, and dropped both. [Thimbleweed-hints]

**H2. By topic, not by object.** A stuck player often does not know what to click. Offer the open problems as a list, in words that spoil nothing. [Thimbleweed-hints] [O'Neill]

**H3. One nudge at a time.** Three to five steps per problem: where to think, what matters, how it connects, the exact answer. Each step names the problem again so it makes sense on its own. The last step always solves it, and is marked as the answer. [O'Neill]; the step count is [ours]

**H4. Knows the situation.** Hints follow what the player has and has seen. They never mention a problem, place or item not yet met. [O'Neill] [Thimbleweed-hints]

**H5. Part of the world.** The hint system belongs to the story and is designed with it, not added at the end. [Bäumer-flaws] [Nicholson]

**H6. Written with the puzzle.** A puzzle without its hints is not finished. If the hints are hard to write, the puzzle is unclear. [ours]

## Comfort and access

**A1. Flashes.** Never more than three in any one second, and avoid large areas of saturated red. This is a hard limit in every mode, not a setting. [WCAG-flash] [XAG-118]

**A2. Never by colour alone.** Anything the player must notice also differs in shape, brightness, movement or text. [GAG]

**A3. Never by sound alone.** Every sound that carries meaning has a caption, including where it comes from. [GAG]

**A4. Readable text.** Large by default, high contrast, resizable. Handwriting always has a plain-text view. The player sets the pace and can read everything again. [GAG] The game never stops to wait for a click without saying so: text that has more after it goes on by itself after ample time to read, a click anywhere is faster, a hurried second click does not skip a line, and a setting turns the timing off. The rules on handwriting and waiting are [ours]

**A5. Settings before the first sound.** Content warnings, captions, volumes and the softer mode come up before anything else. Separate volumes for music, effects and speech. [GAG]; content warnings are [ours]

**A6. Remind.** Current goals and a summary of the story so far are one click away, for players who return after a week. [GAG]

**A7. A way past.** Whatever asks for speed, a steady hand, good ears or a kind of thinking that has nothing to do with the story can be passed without it, and nobody is told off for that. [GAG] [AGS-rights]

## Teaching

**L1. The first place teaches by being easy.** Each new way of doing something is needed there once, alone, where nothing else can go wrong. A text about it comes at the moment when it is of use and not at the beginning. [Andersen]: teaching helped only in the most difficult of three games, and there best at the right moment

**L2. Nothing is locked while it teaches.** Taking away everything but the right button helped nobody in the same study. [Andersen]

**L3. A thing that annoys now and then is forgiven, one that annoys all the time is not.** In long games the players' liking followed the play and not the faults of the interface, as long as those were rare. So the most frequent gestures are polished first. [Febretti], eight games

## Pictures

**V1. Somebody stays the same.** Every feature and every detail of a figure is the same in every position, in every mood and in every place: the face, the nose, the hair, the hands, the clothes with each pocket, button and patch, the shoes, the colours and the proportions. A pocket does not come and go, and a nose does not grow, unless the game wants it. What is meant to change, such as a torn sleeve, is then changed everywhere from that moment on. Decided by Vili on 28 December 2026.

## Where the sources disagree

| Question                          | Views                                                                                    | Our choice                                                       |
| --------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Showing all hotspots              | Some players feel it spoils the search                                                   | Include it. Searching is not our puzzle                          |
| Hints                             | Grip admits overusing them himself, Gilbert made them free                               | Free, but in small steps                                         |
| False leads                       | Nelson uses some, Nicholson advises against them                                         | Few, and explained                                               |
| A second click on an exit         | Players praise leaving at once, Gilbert objects to jumping without a reason in the story | There at once                                                    |
| The right button skips text       | Players ask for it. Gilbert: it already does something else                              | Any click moves text on, the right button puts back what is held |
| Many open puzzles or short chains | Falstein wants many, Grip wants short                                                    | Two or three short ones at a time                                |

## Sources

Read in December 2026, some through summaries. Check the original before quoting. Copy nothing from them into a game.

| Tag                  | Source                                                                                                                                                                                                                                                                                                         |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gilbert              | Ron Gilbert, "Why Adventure Games Suck", 1989: https://grumpygamer.com/why_adventure_games_suck                                                                                                                                                                                                                |
| Gilbert-charts       | Ron Gilbert, "Puzzle Dependency Charts", 2014: https://grumpygamer.com/puzzle_dependency_charts                                                                                                                                                                                                                |
| Falstein             | Report on Noah Falstein's GDC 2013 talk: https://gamedeveloper.com/design/the-technique-lucasarts-used-to-design-its-classic-adventure-games                                                                                                                                                                   |
| Nelson               | Graham Nelson, "A Bill of Player's Rights": https://www.agiwiki.sierrahelp.com/index.php/The_Craft_of_Adventure_-_A_Bill_of_Player%27s_Rights (same essay as PDF: https://ifarchive.org/if-archive/info/Craft.Of.Adventure.pdf) and "The design of puzzles": https://inform-fiction.org/manual/html/s50.html   |
| Nelson-structure     | Graham Nelson, "Structure": https://inform-fiction.org/manual/html/s49.html                                                                                                                                                                                                                                    |
| Nicholson            | Scott Nicholson, "Ask Why", 2016: https://scottnicholson.com/pubs/askwhy.pdf                                                                                                                                                                                                                                   |
| Grip-puzzles         | Thomas Grip, "Puzzles in horror games", parts 1-7, 2009: https://frictionalgames.com/category/blog/puzzles                                                                                                                                                                                                     |
| Grip-layers          | Thomas Grip, "4-Layers", 2014 (second half only as a summary): https://gamedeveloper.com/design/4-layers-a-narrative-design-approach                                                                                                                                                                           |
| Bäumer-flaws         | Marcus Bäumer on the genre's flaws, 2018: https://www.gamedeveloper.com/design/flaws-of-an-undead-genre---what-s-wrong-with-point-click-adventures-                                                                                                                                                            |
| Bycer-puzzles        | Josh Bycer, "A Puzzled Look at the Adventure Genre", 2011: https://www.gamedeveloper.com/design/a-puzzled-look-at-the-adventure-genre-                                                                                                                                                                         |
| Maher                | Jimmy Maher on _Day of the Tentacle_, 2019: https://www.filfre.net/?p=3960                                                                                                                                                                                                                                     |
| O'Neill              | Meghann O'Neill on low-spoiler hints, 2021: https://gamedeveloper.com/design/how-and-why-to-write-low-spoiler-hints-for-adventure-games-                                                                                                                                                                       |
| Thimbleweed-hints    | https://blog.thimbleweedpark.com/hints_and_dialogs.html                                                                                                                                                                                                                                                        |
| Thimbleweed-playtest | https://blog.thimbleweedpark.com/playtest.html                                                                                                                                                                                                                                                                 |
| Rusty Lake           | Interview with Robin Ras, 2026: https://80.lv/articles/puzzles-lore-inspiration-get-glimpse-of-rusty-lake-development                                                                                                                                                                                          |
| Silent Age           | Reviews: https://www.pocketgamer.com/the-silent-age/the-silent-age-episode-two-review/ and https://www.cubed3.com/games/reviews/pc/the-silent-age                                                                                                                                                              |
| AGS-rights           | "Bill of Adventure Gamers' Rights", a wiki of players and makers: https://www.adventuregamestudio.co.uk/wiki/Bill_of_Adventure_Gamers'_Rights                                                                                                                                                                  |
| Bäumer-touch         | Marcus Bäumer on clicking and touching: https://gamedeveloper.com/design/pointing-clicking-in-the-age-of-touching-thoughts-on-interface-design-for-modern-adventure-games                                                                                                                                      |
| Nielsen-time         | Jakob Nielsen, "Response Times": https://www.nngroup.com/articles/response-times-3-important-limits/                                                                                                                                                                                                           |
| NNG-games            | Nielsen's rules for interfaces applied to games: https://www.nngroup.com/articles/usability-heuristics-applied-video-games/                                                                                                                                                                                    |
| XAG-112              | Xbox guideline on moving about in an interface: https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112                                                                                                                                                                       |
| Plotkin              | Andrew Plotkin on one puzzle of Riven, 2024: https://blog.zarfhome.com/2024/07/one-riven-puzzle-considered                                                                                                                                                                                                     |
| Rees                 | Gareth Rees, "Puzzles", 1993: https://groups.google.com/g/rec.arts.int-fiction/c/kqg_vLSI2M8                                                                                                                                                                                                                   |
| Golden-Idol          | The makers about it: https://gamedeveloper.com/design/case-of-the-golden-idol and https://www.gamedeveloper.com/road-to-igf-2023/-the-case-of-the-golden-idol-i-used-frequent-testing-to-improve-its-mystery-solving                                                                                           |
| Obra-Dinn            | On its rule of three: https://filmstories.co.uk/features/exploring-return-of-the-obra-dinns-rule-of-three/                                                                                                                                                                                                     |
| Old-Skies            | Reviews: https://www.rpgfan.com/review/old-skies/ and https://www.nintendolife.com/reviews/switch-eshop/old-skies                                                                                                                                                                                              |
| Short-talk           | Emily Short, "Conversation design in games": https://www.gamedeveloper.com/game-platforms/analysis-conversation-design-in-games                                                                                                                                                                                |
| Freed                | Alexander Freed, "Branching conversation systems", parts 2 and 4: https://www.gamedeveloper.com/design/branching-conversation-systems-and-the-working-writer-part-2-design-considerations and https://www.gamedeveloper.com/design/branching-conversation-systems-and-the-working-writer-part-4-key-principles |
| GameAnalytics        | https://www.gameanalytics.com/blog/how-to-write-perfect-dialogue-trees-for-games                                                                                                                                                                                                                               |
| Andersen             | Andersen and others, CHI 2012, 45,000 players of three games: https://grail.cs.washington.edu/projects/game-abtesting/chi2012/                                                                                                                                                                                 |
| Febretti             | Febretti and Garzotto, 2009: https://www.evl.uic.edu/documents/engagecomputergames_febrettichi09.pdf                                                                                                                                                                                                           |
| SH4-postmortem       | Yamaoka and Imamura, 2005: https://www.gamedeveloper.com/audio/classic-postmortem-i-silent-hill-4-the-room-i-                                                                                                                                                                                                  |
| Liu-attention        | Yongcheng Liu on tutorials and selective attention, 2023 (read through a summary): https://www.gamedeveloper.com/design/why-do-players-turn-a-blind-eye-tutorial-design-and-selective-attention-                                                                                                               |
| GAG                  | Game Accessibility Guidelines: https://gameaccessibilityguidelines.com/full-list/                                                                                                                                                                                                                              |
| XAG-118              | Xbox guideline on photosensitivity: https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118                                                                                                                                                                                   |
| WCAG-flash           | https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html                                                                                                                                                                                                                              |
| WCAG-target          | https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html and https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html                                                                                                                                                                 |
| MDN-autoplay         | https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay                                                                                                                                                                                                                                             |
