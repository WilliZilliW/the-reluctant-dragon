# A good interface, point by point

What the interface of a point-and-click adventure should do, where that is said, and how it is here. Put together on 28 December 2026. Go through it whenever something on the screen changes, and in every new game before its first test with players.

**Said by**: D a designer about their own games, R research or a standard, V reviewers and players, J our own conclusion. **Here**: ✓ done and tested, ◐ partly, ✗ missing, with the step in [roadmap.md](roadmap.md). The sources are at the end.

## Seeing what is there

| What | Said by | Here |
|---|---|---|
| Something changes within a tenth of a second when the pointer comes to a thing | R 1 | ✓ the cursor and the name |
| Every thing has a name before it is clicked | V 2, D 3 | ✓ beside the cursor. A game without words turns it off |
| One key shows everything that can be touched, exactly where it can be touched | D 4 | ✓ the same shapes are shown that take the click |
| Things that can be touched are told apart by more than colour | R 5 | ✓ the shape of the cursor |
| Exits look different from things, and show their direction | J | ✓ a cursor of their own, with an arrow in the direction of the exit |

## Clicking, and what follows

| What | Said by | Here |
|---|---|---|
| Targets are at least 24 pixels, better 44 | R 6 | ✓ 44. `view/targets.ts` checks a game |
| The name shows as soon as the pointer is where a click counts, also outside the drawn thing | R 7, J | ✓ |
| Every click is answered, also one that does nothing | R 8 | ✓ a ring where nothing is |
| The game can be played through without the right button | D 9 | ✓ it only adds. The name tells about it the first times |
| Few tries end in a reply that is the same for everything. In the old games it was seven in ten | D 10 | ✓ a game can write them all, and `npm run review` counts them |
| A second click makes it faster | V 11 | ✓ |

## Carried things

| What | Said by | Here |
|---|---|---|
| A new thing is seen coming | D 4 | ✓ |
| Nothing needs dragging | R 5 | ✓ click and click does the same |
| What is in the hand is seen at the cursor, and is easily put back | J | ✓ the right button, Esc, or a click on it |
| The game does not show which place is the right one for it | J | ✓ the name shows for every place |

## Text

| What | Said by | Here |
|---|---|---|
| The player sets the pace. Text that goes on by itself can be made to wait before the first line comes | R 5, R 12 | ✓ on the first page, and slower steps for those who read slowly |
| Time enough: 1.5 s and 65 ms for a letter is slower than the subtitles of films, but too fast for a slow reader of a foreign language, who needs about twice as long | R 13 | ✓ the player can have half as long again, or two and a half times as long |
| A hurried click does not take the next line with it | V 11 | ✓ |
| Every line can be skipped, and a whole scene too | V 14 | ✓ Esc asks once before a whole scene goes, so that nobody loses one by mistake |
| What was said can be read again | R 5 | ✓ |
| Letters: at least 18 pixels in a window of 1080, better near 46 for subtitles, and 200 % larger if wanted | R 15 | ✓ 30, and up to 60 |
| Lines of about 40 letters, two of them, three at most | R 15 | ◐ up to 68 in the box, about 40 over a head and at the bottom. The number is meant for subtitles that one can not stop |
| A background behind the text, or one that can be turned on | R 15 | ✓ a setting puts it behind everything |
| The name of the speaker, not only a colour | R 15 | ✓ |

## Moving about

| What | Said by | Here |
|---|---|---|
| Walking keeps nobody waiting. The most repeated complaint of all | V 14 | ✓ no walk across the screen is longer than a second and a half. In a wide place a second click takes the hero there at once |
| Exits at once with a second click | V 11 | ✓ |
| Places that have been seen can be reached faster | V 11 | ✓ a map made of hotspots, example in the test world |

## Menus and saving

| What | Said by | Here |
|---|---|---|
| Saved by itself, and by hand as well | R 5 | ✓ by hand if the game gives places for it, and always into a file |
| A save can be taken out as a file. Browsers may erase what a page has saved: Safari after seven days without a visit, all of them when space runs out, and a save made on one site is not seen on another | R 16 | ✓ and a word when saving does not work |
| Settings are remembered, and speech, music and effects have a volume each | R 5 | ✓ and one for the background. Only those that the game has sounds for |
| The settings can be reached before the game begins, and the language chosen. Nobody has to hear, read or steer through something they can not, to get there | R 17, D 35 | ✓ they stand open on the opening screen, or one click away when there is a picture behind it (`cover`) |
| Whatever moves behind a menu does not come in the way of its words | D 35 | ✓ the words of a `cover` have a side of their own, and nobody in the place speaks. Whoever has asked the computer for less movement gets a still picture |
| The way back is always in the same place. Esc undoes one thing at a time | R 17 | ✓ |
| Only what can not be undone is asked about twice | R 8 | ✓ starting over |
| After one second something shows that it goes on, after ten how far it has come | R 1 | ✓ |

## Help

| What | Said by | Here |
|---|---|---|
| What one is trying to do can always be seen | R 5, D 18 | ✓ if the game gives goals |
| Hints know what has been done, come one at a time, and warn before the answer | D 19, D 20 | ✓ |

## Other hands

| What | Said by | Here |
|---|---|---|
| With a finger, the first touch shows the name and the second does it. Nothing depends on hovering | D 9, J | ✓ and a finger that slides sees all names. Tried only in a browser that pretends to be a phone |
| A long press is the right button. Safari on a phone does not tell about it, so the engine has to count the time | R 21 | ✓ half a second |
| Everything with the keyboard alone, and with a gamepad alone | R 17 | ✓ tried with a pretended gamepad |
| Arrow keys move to the nearest thing in that direction, and no way leads into a corner without a way out | R 17 | ✓ and two keys that go through everything from left to right |
| The keys can be changed | R 5 | ✓ all but Enter, Tab, Esc, the arrows and the numbers |
| A screen reader hears what is said, and the names of all things | R 22 | ◐ real buttons and spoken lines. Not tried with a real one: 3 |

## What the best new games add

Looked up on 28 December 2026: what players and testers praise and blame in games of the last years.

| What | Where | Here |
|---|---|---|
| How hard it is, chosen before the game begins | Return to Monkey Island 23, the Indiana Jones game of 2024 24 | ✓ `levels` |
| A book of hints that knows where one is | Return to Monkey Island 23 | ✓ |
| Everything that was said can be scrolled back, also in the middle of a talk | Return to Monkey Island 23 | ✓ |
| Earlier lines stay in sight above the new ones, in a narrow column at the edge. Loved by those who read much | Disco Elysium 25 | ✓ `textAt: 'column'` |
| What one has found out is a list to ask from | The Drifter, Old Skies, Broken Sword | ✓ `ask` and `show`, and a notebook |
| Windows that can be moved, with words in them. "A mess", say players | The Rise of the Golden Idol 26 | One page at a time, and nothing to arrange |
| Letters in the style of the time or of large pixels, hard to read | Hob's Barrow 27, Pentiment, which has plain ones as a choice 28 | ✓ plain letters are a setting |
| Text too small, and the largest size still small | Disco Elysium 29 | ✓ up to twice as large |
| The chosen answer is not seen well, and moves when the list changes | Disco Elysium 29 | ✓ |
| Words of the game's world that nobody explains | Disco Elysium 29 | Up to the game: a note can explain one |
| The brightness of what is highlighted can be set | Indiana Jones 24 | ✓ frames of black and white, seen on any picture |
| What can be done tells itself in the picture: light, lines, contrast, movement | 30, 31 | Up to the picture. A look at it in grey: 4 |
| Hint text and pictures near what they are about and not at the edge | 32. Measured in a shooting game with twenty people, so only a hint for us | ✓ the name at the cursor |
| Which letters are the fastest to read differs from one person to the next | 33, 34. Size and contrast matter more than any special kind | ✓ size, a dark background, plain letters |

## Where the sources disagree

- **Labels**: beside the cursor or in a line at the bottom. Nobody was found who says which is better. Beside the cursor the eye has a shorter way. J
- **Showing the right targets for a held thing**: no source for or against. It takes away trying at random, but it also gives the answer away. We do not show them.
- **Dragging**: Return to Monkey Island puts things together by dragging. The guidelines want another way beside it. We have both.
- **Esc**: skips a scene for Gilbert, opens the menu in his last game. Here it does the nearest thing first: closes, puts back, steps back, and then opens the settings.

## Not known

The history of the adventure game interface by Clara Fernández-Vara and the subtitle guide of the BBC could not be opened. Nothing was found from the makers of Unavowed, Machinarium or Lost in Play about their own interfaces. "R" is therefore mostly standards and general research, not studies of adventure games.

## Sources

1. https://www.nngroup.com/articles/response-times-3-important-limits/
2. https://strangehorizons.com/wordpress/non-fiction/articles/searching-under-the-rug-interfaces-puzzles-and-the-evolution-of-adventure-games/
3. https://gamedeveloper.com/design/return-to-monkey-island-ron-gilbert-dave-grossman-writing-design
4. https://blog.thimbleweedpark.com/options_options.html
5. https://gameaccessibilityguidelines.com/full-list/
6. https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
7. https://www.nngroup.com/articles/fitts-law/
8. https://www.nngroup.com/articles/usability-heuristics-applied-video-games/
9. https://gamedeveloper.com/design/pointing-clicking-in-the-age-of-touching-thoughts-on-interface-design-for-modern-adventure-games
10. https://inverse.com/gaming/return-to-monkey-island-interview-pax-west-2022
11. https://adventuregamehotspot.com/review/38/the-excavation-of-hobs-barrow
12. https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html
13. Netflix, 20 letters a second for grown-ups: https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-USA-Timed-Text-Style-Guide . Brysbaert 2019 on reading speed: https://www.gwern.net/doc/psychology/linguistics/2019-brysbaert.pdf
14. https://adventuregamehotspot.com/review/265/roccos-island-ring-to-end-the-pain
15. https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104 , https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-101-text-display , https://gameaccessibilityguidelines.com/if-any-subtitles-captions-are-used-present-them-in-a-clear-easy-to-read-way/
16. https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/ , https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria , https://developer.chrome.com/docs/privacy-security/storage-partitioning
17. https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112
18. https://blog.thimbleweedpark.com/modernizing.html
19. https://blog.thimbleweedpark.com/hints_and_dialogs.html
20. https://gamedeveloper.com/design/how-and-why-to-write-low-spoiler-hints-for-adventure-games-
21. https://github.com/mdn/browser-compat-data (no `contextmenu` on Safari for iOS)
22. https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions
23. https://www.familygamingdatabase.com/accessibility/Return+to+Monkey+Island
24. https://bethesda.net/en/article/7DI9BqNzgCUJOEXL9JqGLi/indiana-jones-and-the-great-circle-accessibility-guide
25. https://80.lv/articles/disco-elysium-working-on-ui-design and https://kotaku.com/disco-elysiums-dialogue-system-is-as-addictive-as-any-s-1841046831
26. https://adventuregamehotspot.com/review/3621/the-rise-of-the-golden-idol
27. https://www.familygamingdatabase.com/accessibility/The+Excavation+of+Hobs+Barrow
28. https://pcgamer.com/how-pentiments-hand-crafted-fonts-give-pen-and-ink-a-voice
29. https://caniplaythat.com/2021/03/31/disco-elysium-the-final-cut-can-i-play-that-accessibility-review/
30. https://gamedeveloper.com/design/6-elements-of-visual-guidance
31. https://gamedeveloper.com/design/how-to-reduce-visual-confusion-in-your-game
32. Peacocke and others, 2015: https://www.yorku.ca/mack/ieee_gem2015.html
33. Wallace and others, 2022, only the summary read: https://doi.org/10.1145/3502222
34. https://cla.umn.edu/psychology/news-events/story/umn-study-reveals-what-truly-matters-reading-accessibility
35. Kevin Giguere, 2018: https://gamedeveloper.com/design/create-better-game-settings-options-handy-checklist-
