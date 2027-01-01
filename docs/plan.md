# Plan

How the way goes: `src/engine/docs/from-a-book.md`. What the maker has said is in [CLAUDE.md](../CLAUDE.md), and what is in the book in [book.md](book.md). The plan was approved at gate G1. What has been changed since then, after the remarks of the maker and while building, is written into it, so that it tells how the game is now.

- [x] 1  What is wanted                     (the maker's words, written down)
- [x] 2  Rights                             (a line for every source, with its proof)
- [x] 3  Reading                            (docs/book.md)
- [x] 4  The game in the book               (who one is, the one idea, what is kept)
- [x] 5  What of the engine it needs
- [x] 6  Puzzles, from the end backwards
- [x] G1 GATE: the plan                     (approved 28 December 2026, with four remarks: CLAUDE.md)
- [x] 7  Playable without pictures         (every part, with its talks, `npm run check` clean)
- [x] 8  Texts, wrong tries, hints         (read again as a whole once; nobody else has read them)
- [x] G2 GATE: the maker plays it         (passed 28 December 2026, with four remarks: CLAUDE.md)
- [x] 9  Three looks for one scene
- [x] G3 GATE: the style                 (the rich watercolour, 28 December 2026)
- [x] 10 Pictures and figures            (everything is painted, 1 January 2027; the maker has not looked at all of it yet)
- [x] 11 Sound                             (recordings; only a model has listened to them, no person)
- [ ] 12 People play it                     (three rounds)
- [x] G4 GATE: publishing                 (31 December 2026, before all the pictures are painted)
- [x] 13 Publishing                         (GitHub Pages, again whenever something is finished)

## The story in five sentences

A shepherd's boy who reads too much finds a dragon on the hill who writes poems, will not fight and would like to meet people. The village is proud of him and dreadfully frightened, and has sent for St George. St George would rather not kill anybody and the dragon would rather not be killed, and both of them leave it to the Boy to arrange something. So the Boy arranges a fight that looks terrible and hurts nobody, with borrowed smoke, his mother's red flannel petticoat, and a Princess who is a badger. Everybody gets what they came for, and the Boy, who has promised to see the dragon home, is seen home by the dragon.

## The one idea

**Here everybody believes what looks right, so the player never beats anybody: they make things look as dreadful as they are not.**

All puzzles come from it. The villagers' stories are dreadful and untrue. The smoke is all smoke. The red is flannel. The Princess is lace, and the only true thing about her is that she is a captive. In the fight the player is not the fighter but the stage manager.

**Who one is:** the Boy. In the book as well he is the one who has something to do; the dragon and the Saint leave it to him.
**What one wants:** that nobody gets hurt. In the way: everybody wants a fight, and they have brought baskets.

## Who

| Name | Wants | Is in the way because | How they talk |
|---|---|---|---|
| The Boy, about ten | His friend alive, and to be home in time | | Tells the story himself, in the present. Short, practical, a little weary of grown-ups. Never exclaims. Comes back to: his mother, who is sitting up |
| The dragon | Somebody to read to. Company. No unpleasantness | Will not fight, and will not go away | Long, sociable sentences that lose their way and end at supper or grammar. Never says "fight" if he can help it. Comes back to: the right word |
| St George | To do it properly, and once in his life to stay on afterwards | The rules | Grave, courteous, tired. Whole sentences. Never boasts, never raises his voice. Comes back to: "The rules are strict about it" |
| Mother | Everybody fed and home | Does not know the dragon's people | Orders in the form of questions. Never says "dragon": "your friend". Comes back to: whether somebody has eaten |
| Father | Not to go up there again | Under a quilt since yesterday. One sees boots | A few words out of the quilt, about sheep and weather. Never says that he is afraid: "I don't hold with it" |
| The innkeeper | A fight, for he has baked forty pies | Tells St George the worst, and keeps the badger for afterwards | Numbers that grow while he talks. Never takes anything back, only makes it larger. Comes back to: the pies |
| Charlotte, his niece, the Boy's age | To see the dragon. To have one | Will not be a Princess | Questions, one after another, straight at it. The only one who believes nothing. Her name is from the frame of the book |
| The badger | To sleep | | Does not |

The dragon: four legs, long and heavy, deep-blue scales, sea-green below, pointed ears, a spiky tail, no wings, as big as a barn. That is nearly how the book has him, and it keeps him away from the film. He has no horns: his ears are long, soft and laid back, and there is one eye that he keeps shut until supper.

What goes on between them, under the jokes: **the dragon was alone for a very long time and says so once. St George is alone every time, afterwards, and says so once.** At the end the Boy asks him to stay for breakfast in his mother's name, before she has said it. **The three of them liking each other is the heart of the game** (the maker, G1): the evening in the clover before the fight has no puzzle in it, the dragon can only do his part by looking at the Boy, and in the end each sees another one home.

## Where

Three places. One comes back to each of them, and it has changed every time (S6). From each of them one can go to both others.

| Place | When | What it is for |
|---|---|---|
| **The cottage**, inside. Hearth, Father's bed, a shelf of borrowed books, a window with the hill in it | Evening; afternoon | Father's boots, supper; later the smoking hearth, the wet bracken, the red flannel by the fire. Mother's candle at the end |
| **The Downs**, before the cave. Clover, sheep, a big stone, the whole vale below | Evening; afternoon; the morning of the fight, with everybody on the grass | The dragon, the poem; the arranging; the fight |
| **The village street**, before the inn. Church tower, stable with a half-door, flags and curtains hung out | Afternoon; night | St George, the innkeeper's stories, hens, Charlotte, the badger; at last the sleeping dragon |

## The puzzle chart

![The chart](plan-chart/chart.png)

Drawn by `node docs/plan-chart/chart.mjs`, which also checks that every step has what it needs before it, that nothing is for nothing, and that no part needs anything from behind a door that has shut. The one line that goes across is meant: the poem of the first evening is what wakes the dragon in the last night. 34 steps, 22 one after another.

[chart.md](chart.md) is drawn from the game itself. It has 29 steps, 18 one after another, because it puts together what always happens at once, and the two say the same: three things side by side in part 2, three in part 3, and a narrow place between the parts. The shortest way to the end is 41 clicks.

### From the end to the beginning

- Home
  - The dragon gets up in the street ← a wrong word in his own poem ← one has filled its gaps oneself, and has seen how he takes a wrong word
    - The banquet ← the fight pleases everybody ← smoke, Princess, something red, each when the crowd asks for it
      - Smoke ← his one spark, dry straw, something wet on top ← he looks at the Boy, and not at the people
      - Red ← the place where he notices nothing, and Mother's flannel round it ← his chin goes up when somebody cheers for *him*
      - A Princess, who has to be fetched back with a pie ← lace over a captive ← the badger ← the innkeeper believes whatever is dreadful enough
        - St George and the dragon agree ← St George comes up the hill ← three of the innkeeper's stories turn out to be stories
          - The Boy cares ← the poem is finished ← the dragon talks ← a hot supper ← Mother ← what Father saw

### Every puzzle

| Puzzle | What is in the way, and when it is seen | Clue 1 | Clue 2 | What people try first, and what they get | What it tells about the story | Why it is there at all |
|---|---|---|---|---|---|---|
| **Supper** (a thing for a person; teaches) | The dragon keeps one eye shut and says that he is no company before supper. Seen as soon as one comes up without it | Mother: that poor creature, alone up there, without a hot supper | The dragon says it himself | Talking to him: he answers, politely, with his eye shut. Giving the supper to Father: "If that's for me, leave it by the boots" | Mother is kinder than she lets on. He is not dangerous, he is hungry | One feeds a guest |
| **The poem** (words from what one sees, into gaps; teaches looking) | Four lines, three gaps. He has been stuck for some four hundred years | Every word is in the picture: he lies in the clover, sheep, the moon comes up | The rhymes, and what the sentence means | Funny words: "If I were up to here in *chimneys*, I should have noticed the soot." He suffers, and tells how many words are wrong. A nearly right poem is told to be nearly right | He is lonely, and cannot bear a wrong word. **This is needed again at the end** | Somebody who has lain in one place for so long writes about what he sees from there |
| **Seven hens** (counted) | St George has a list: seven hens, a church bell, a niece. "That is hard to overlook." The hens run about and can not be counted | "If only they'd all do the same thing at once. Dinner, for instance." The nosebag hangs by the horse | After six: *something says "tock"*. There is a hen in his helmet, seen before | Counting: "One, two, three, two again. It's like counting soup." Oats for the hen in the helmet: she is not getting up for oats. After six: "One hen is still a hen. I am sorry" | St George is fair, and has been sitting next to the seventh all day | The innkeeper has forty pies to sell |
| **The church bell** (heard) | "Do you *hear* it?" The rope is tied up out of reach | St George about his horse: he eats anything green. The horse looks at the garlands | "It wants somebody with a longer neck." Charlotte: "I could reach it, if I stood on somebody" | Jumping. Asking St George: then it would be St George ringing for help, and the next village would send two more. The garland to the horse himself: he eats it. **Two ways:** the garland on the rope, or Charlotte on one's shoulders once she is out | The innkeeper has to shout that it can not be heard | |
| **The niece** (brought along) | She has been eaten, and gets a pie a day for it | "Have you got anything of his? Can I see it?" | The innkeeper: "And you're not to go and look in the stable!" | "Come out and show St George": no more pies then, and is there a dragon at all? The garland, oats: she wants to know what for. **The poem:** "If they'd made him up, it'd be bones. Nobody makes up *clover*" | The poem is believed because it is not dreadful | She wants a dragon more than a pie |
| **Smoke** (two things in the right order; cause and effect) | The dragon shows his fire: one spark. It burns a small round spot in the grass. St George: people feel cheated without smoke | The hearth at home: Mother is burning wet bracken, all smoke and no flame, she cannot see the kettle | Father, a shepherd: "Dry below. Wet on top" | Straw alone: gone in a moment, very pretty, no smoke. Bracken alone: the spark goes "tss". Each tells what is missing. **Two ways:** wet bracken, or straw that has been in the horse trough | He has not breathed fire since he was small | A dragon must smoke, and this one cannot |
| **The spare place** (an experiment) | St George must spear him somewhere. The dragon would like to know where | St George: "It has to be somewhere that he wouldn't notice" | He goes on talking about poetry while one touches him. Wherever he stops, it is the wrong place | Nose: he sneezes. Behind the foreleg: he giggles, and the hill with him. Belly: worse. Tail: it does something of its own. The folds of the neck: he goes on talking. **Nothing happening is the answer** | He trusts the Boy with his neck | It is in the book |
| **Something red** (the same thing is a mark and a wound) | St George practises, and has speared a juniper that had done nothing | "If there were something red round the place, I could aim" | A red petticoat hangs by the hearth since the day before. "We don't mention it" | Asking for it before one knows where it goes: "Then it stays where it is till you do." Afterwards Mother gives it gladly, because she thinks that he has a sore throat, and that is just where it goes | The most dreadful moment of the day is Mother's petticoat. She knows it at once, and three parishes hear it | In June nobody needs it |
| **The Princess** (a tale, a disguise) | St George remembers: "There ought to be a Princess" | St George: "It is being a captive that counts. The rest is lace" | Charlotte, when asked: "I'm not a captive. There's only one captive in this village, and he's asleep in the stable." Lace curtains hang from her window | Charlotte: no, she has a place in the front row. Mother: "On a washing day?" Asking St George to free the badger: "Gladly, if he were a Princess." Asking the innkeeper nicely: no, he is the second half of the programme. **What works is what works in this village:** the dragon has asked for somebody, and he likes them round. The innkeeper offers the badger at once | By the rules nobody may lay a hand on whoever has been rescued. So the badger is free for good | The book asks for a Princess and forgets her |
| **The fight, 1: "I can see everything!"** | They can see too much. The sign for the smoke is given, and nothing comes: the dragon has seen how many people there are | One has made the heap oneself | St George: "One must look at *one* person, and forget the others" | Telling him about the banquet, that they are only people, that one could send them home: each makes it a little worse. **Two ways:** "Look at me", or his own poem, line by line | He does it for the Boy | The Boy is the stage manager |
| **The fight, 2: "What's it about?"** | They like each other, and everybody can see it. The Princess is there for that, and then she smells the pies and walks off on all fours | Charlotte: "Can't they fall out about something?" | The wind comes from the pies. Mother: "That girl's had nothing to eat today" | Calling her: she does not know that she is a Princess. Carrying her: they would see her feet. **Two ways:** a pie on the stone, or under her nose | "Release that lady, sir!" "With pleasure" | Badgers wake up for pies |
| **The fight, 3: "It's more like a christening!"** | They are too polite. The red is there, and he is bowing with his chin on it | It has to look as if it hurt. They want to see something red | At "Oooh!" his head went up by itself. He would hold it up if they cheered for *him* | "Chin up!" He hears only the people. Asking the people: nobody wants to be the first. **Two ways:** Charlotte is the first, or Mother calls "CHIN UP, DEAR! AND KEEP IT WARM!" | He never thought that anybody would cheer for him | Every wrong thing before its time has its answer, and nothing can be lost |
| **The wrong word** (what one knows) | The dragon sleeps in the road. The village cannot get him to move, nor can St George | The poem of the first evening: he could not let a wrong word stand | In the fight, lying dead, he corrects the innkeeper: "*Whom.*" St George: "That was his last word" | Shouting, pulling, supper. The poem said right: he smiles and sleeps deeper. Said wrong, "up to here in cabbage": one eye | He sees what time it is, and that the child should have been in bed for hours. He is ashamed, and gets up for the Boy | It is the book's end. How he is woken is ours |

No kind of puzzle comes twice in the same part (P9). Hardest is the Princess, in the middle (S4).

**Why not simply** (P4), because everybody will ask:

- *send St George away?* "They would only send for somebody else. I am told that I am the nice one."
- *hide the dragon?* He would come up again. He likes the view.
- *tell the truth in the village?* The innkeeper: "Forty pies, young man. Forty."

## Fifteen lines

As they are in the game now.

1. DRAGON, first words: "If you have come to throw something, I should so like to know what it is first."
2. MOTHER: "All alone up there. Has he eaten? Has anybody *asked* him?"
3. FATHER, out of the quilt: "I've nothing against him. I've nothing against the sea, either. I don't go and stand in it."
4. The supper used on Father: "If that's for him, don't tell me. If that's for me, leave it by the boots."
5. DRAGON, asked to fight: "I would do almost anything to oblige you. This is what the 'almost' is for."
6. ST GEORGE, reading the poem: "'The moon comes up and counts again.' Yes. I know that hour."
7. INNKEEPER, about the badger: "He's the second half! First the dragon, then the badger against my two dogs!" "What does the badger do?" "He loses."
8. CHARLOTTE, about the poem: "If they'd made him up, it'd be bones. Nobody makes up *clover*."
9. MOTHER, about the dragon: "I don't say he isn't nice. I say we don't know his people."
10. Straw alone, and one spark: *It burns beautifully. It's all over before I can say so.*
11. The badger shown to St George, without lace: "He is very like an aunt of mine. But I can't rescue an aunt. The rules are strict about it."
12. DRAGON, before the crowd: "I thought that I should like people. I find that I like *some* people. I had not pictured all of them at once."
13. DRAGON, sad: "I always said good night, in there. It seemed polite. One gets out of the way of being answered."
14. ST GEORGE, sad: "People are so very pleased to see me *come*. I don't believe anybody has ever asked me to stay."
15. The end: *There's still a light in our window.* "You're late." *She says it to all three of us.*

The poem, **Lines Written Lying Down**. In braces what is missing:

> The sun goes down, the rooks go over,
> and I am up to here in {clover}.
> The shepherd counts his {sheep}, and then
> the {moon} comes up and counts again.

## What of the book is kept, changed and left out

| | What | Why |
|---|---|---|
| Kept | The Boy who arranges everything, both his friends as they are, the first visit, the villagers' stories, the spare place with the ticklish one before it, three rounds, the badger, the banquet, the sleep in the street | It is the story |
| Changed | The Princess, who is asked for and forgotten in the book, is found | The best loose end in it, and the badger is saved by it and not only in a speech |
| Changed | Smoke and something red are the Boy's work | So that the player does the arranging, and does not hear of it |
| Changed | At the end the Boy is seen home, and not the dragon | He was promised to be home hours ago, and it is his turn to be looked after |
| Changed | He is woken by a wrong word, and not by being shaken | It belongs to him, and the player knows it from the first evening |
| Changed | Father stays in bed under a quilt | Funnier than a frightened man, and one figure less to draw |
| Left out | The frame in the snow, the evenings of stories, the visit of the parents, St George's long speech | Nobody does anything in them |
| Left out | What has aged badly | [book.md](book.md) tells each |

All lines are written new. What stays of Grahame's is what happens, and not how he says it.

## What of the engine it uses

| Part | What for |
|---|---|
| One click does the sensible thing. **The right button looks closer**, and is only for more jokes | A comedy, and nobody has to know about it (I9) |
| Somebody who walks; ready bodies: `person()`, `beast()` | The Boy, everybody else, dragon and horse |
| Words in the box of the engine | `textAt: 'bottom'`, like the lines under a picture in a book, was tried and given up: in a talk with four answers the line comes to stand in the middle of the picture, and could not be read |
| `notes` that are not told, a puzzle with `gaps` | The words for the poem |
| `recipes`, `use`, a reply for everything on everything | Badger and lace, straw and bracken |
| Goals in the corner, hints, `situations` | What is still to be arranged |
| Shows with `cue`, `variant` for the time of day, background life | The fight; three places in seven lights |
| Background sounds, steps, effects with words, a little music | See [What is heard](#what-is-heard) |
| `cover` with a place of the game | The opening screen: the hill in the evening |

Not used, and not to be seen: a notebook, verbs, containers, clocks, several heroes, levels, saves by hand, rewards, a map, voices, anything against time.

**What the engine has got meanwhile, and the game uses:** a dragon (without wings here), a knight on a horse, animals who sleep, a last page with credits, colours for the figures before there are drawings.

## How large it is

| | Planned | Now |
|---|---|---|
| Places | 3, in 7 states | The same |
| Figures who move | 7 | Boy, dragon, St George on foot and on a horse, Mother, Father at the end, innkeeper, Charlotte, horse, badger in lace, hens. The crowd is part of the picture |
| Things to carry | 7, five at once at most | 12, seven at once if one takes everything |
| Steps to the end | 31 | 34 on the chart of the plan; at least 41 clicks |
| Words in all | About 5,500 | **About 12,000.** About 3,600 of them are answers to wrong tries, and nobody hears all of those |
| Words on the way | About half | **About 2,400 on the shortest way.** About 2,500 more if one clicks everything once in every scene and asks everything |
| Time, first try | 20 minutes | **Not measured.** Whoever knows the way needs perhaps a quarter of an hour. Counted from the words, a first try is likely to be nearer half an hour than twenty minutes. What goes first, if it is too long: the questions that only make jokes in the talks of part 3, then the round with the Princess and the pie |
| Pictures | About 25 | One place in three looks. The list is under “The pictures” |

## The style, for stage 9

Given: ink and watercolour, an English picture book of the 1890s. The three looks are three ways of that one:

1. **Much paper.** A brown pen line, thin washes, large empty parts, only what matters is drawn. As Caldecott did it: "the art of leaving out" ([V&A](https://www.vam.ac.uk/articles/randolph-caldecotts-childrens-picture-books))
2. **Flat and firm.** A strong even outline, a few flat colours, a drawn border round the page. As the wood blocks of the time printed it
3. **Full.** Fine hatching with the pen, watercolour up to the edges, light and air

The scene for it: the Downs in the evening, with the dragon, the Boy and the supper.

## The pictures

**What a text says has happened is seen** (the maker, G2). So everything in the right column is a drawing of its own, and not a state that only the words know.

### Places

| Place | Pictures of the whole | What comes, goes or changes in it (`things`) |
|---|---|---|
| The Downs | Evening (parts 1 and the end of 3); afternoon (parts 2 and 3); the morning of the fight in three lights: a clear early one, one full of smoke, a high bright one | The pot of the supper after he has eaten; the black spot, then the heap of straw, then straw with wet leaves on it; the spear in the grass; the crowd, sitting and bored, leaning forward, on its feet with its hats in the air; the smoke, which lies thick over the hill in the second round, hangs in rags in the third and is gone at the end |
| The cottage | Evening; afternoon; night with one candle | Father's boots; the pot on the hearth; smoke out of the hearth; bracken, wet and gone; the flannel by the fire and gone; the table laid for five |
| The village street | Afternoon with flags; night with torches | The lace curtain in the window and the bare window; the half-door open and shut; the garland, the bell rope and what hangs on it; the seventh hen in the helmet; straw, dry and wet; the badger in the stable |

### Figures

Each position of somebody is a painting of its own (the maker, stage 9). A painter invents again whatever the drawing does not show, so everything in this table is drawn on the doll in `src/show/drawn/`, one with a body in three dimensions, stands in the words of the plan of the look, and is compared in every new painting with the first one. Nothing is turned over (the maker, 29 December 2026): whoever looks to the left has pictures of their own.

The table is how it was first thought. Where the marks in `art/plan.ts` are others, those count: the painter is told them, and the dolls are drawn after them.

| Who | What never changes | What changes because the story says so |
|---|---|---|
| The Boy | A thick untidy mop of straw-coloured hair, ruffled at the crown; brown eyes; freckles; ochre smock to above the knee; five small brown buttons down the chest; one broad round cream collar; cream cuffs; **one** pocket on his right hip with the green book in it, never on his back, and out of sight whenever a hand or his lap hides it naturally; olive-grey breeches; grey stockings; brown laced boots | |
| The dragon | No wings, no horns, a smooth forehead; both ears long and pointed, laid back, pink inside; one small tooth that looks out near the nose; heavy lids, amber eyes; deep blue above, green on throat and belly; one row of yellow plates from the nape to the end of the tail; yellow spike at the end of the tail; three pale claws on each foot | One eye shut until he has eaten; **the red flannel, round the foot of his neck and tied at the back,** from part 3 to the end; lying, standing, rearing, asleep |
| St George | Fair hair down to the collar, tired, clean-shaven, blue eyes; plain grey armour under a cream tabard; a brown belt with a brass buckle and a folded paper behind it; no cross, nothing red | On foot; on the horse, with the spear |
| Mother | About fifty; a white linen cap with a little brown and grey hair at the forehead; a broad white collar; a long blue dress with cream cuffs; a cream apron with one light blue patch below the knee | |
| Father | About fifty, brown hair and a beard that are going grey; a waistcoat of cream sheepskin over a green tunic; high boots | A quilt with a hat on the bedpost until the last scene |
| The innkeeper | Very broad and short; bald on top; a red-brown shirt with the sleeves rolled up; a white apron | |
| Charlotte | Two red-brown plaits, each with a yellow bow; green eyes; a dusty pink dress under a white pinafore; brown shoes | |
| The badger | Grey, with the black and white face | **In the lace curtain,** as the Princess: over his back and his head, and one sees his face, his feet and a little of his tail |
| The horse | White, heavy, grey mane, brown saddle on a green blanket with a yellow stripe | |
| The hens | Seven, brown, all alike | One in the helmet |

Nothing on anybody is red, except the flannel. That is what the crowd wants to see, so nobody may see it before.

### The three rounds of the fight, at first sight

| Round | Light and smoke | The crowd | The dragon |
|---|---|---|---|
| 1 | Clear early morning, long shadows. One sees everything, which is what they complain about | Sits on three rugs, a little bored. The parson has field glasses, and a sheep has got the second row | A nose and one eye in the cave |
| 2 | White smoke over the whole hill, knee-high in front and thicker behind. The sun is a pale disc | On its feet, cheering, and two hats are in the air. The Princess in lace is above the smoke, alone on the stone | Out of the cave and on his feet, dark in the smoke |
| 3 | The smoke hangs in rags, and there is a warm high light | Sits again, and the parson wears a straw hat that is not his. On its feet when the dragon falls | His head goes up, and the red flannel is the brightest thing in the picture |

### Where faces may be

In a talk nothing lies over a face (the maker, G2). From three answers on they stand in two columns (`src/style.css`). Measured in the smallest window, 1024 × 576: five answers with a line of one row above them begin at y 705 of 1080, and each further row of the line takes about 45 more. The rule is that every face ends above y 548. So people stand higher up on the Downs than before: feet between y 690 and 810. The cottage and the street still have the old low ground, and get the same when they are drawn. The width of the answers is free of targets then, because nothing can be clicked while somebody talks.

## What is heard

Recordings, and nothing calculated. Which ones is in `art/sounds.ts`, when they are heard in `src/show/heard.ts` (background, steps, music) and `src/show/cues.ts` (what happens). Everything that is told by a sound is told in words as well, and every sound but the steps has words of its own for players who read them, in both languages.

| Where | Background | Steps |
|---|---|---|
| Cottage | The fire. Softer while wet bracken lies on it. On the last night crickets outside | Flagstones |
| Downs | By day a skylark, in the evening crickets, at the fight the people | Grass |
| Village | Sparrows and the hens. At night crickets, and the dragon's snoring until one eye is open | Gravel. The horse has hoofs |

What happens: doors, the lid of the pot, cloth, dry leaves (bracken, garlands, straw), the trough, supper, a claw on a slate, a sheep, the spark, the straw, the bell, *tock*, the horse eating, sneeze, giggles, a gallop, something like a roar, the people (a gasp, two cheers), the fall, an owl, a snort, a shutter. The dragon is people and animals played lower and slower: a sneeze at 0.65 of its speed, a laugh at 0.75, a snort at 0.55.

**Music** begins with a part of the story, is heard once and stops. One tune for the three of them, *Midnight Tale*, which rests twice and so falls into three pieces: at the beginning, on the evening before the fight, and when they come home. The village has *Village Consort*, and the fight *The Britons*, with another piece for every round, so that one hears that a round is won. The afternoon on the hill and the last night in the street have none.

Not heard: the hens' feet, the dragon's feet, the puzzle with the poem.

## Chosen by Claude, because the maker has not said it

- Seven hens, and not twelve: they are all seen, and have to be drawn
- The answers of the player are said aloud by the Boy, so that a talk can be read as a talk
- Desktop first, smallest window 1024 × 576. A finger works as far as the engine sees to it, and is not promised
- No voices. Which sounds and which music, and that no music goes round and round
- No religion in it: St George is called so and never spoken of as holy

## Not known yet

- Whether twenty minutes is right
- Whether the fight is clear with one figure on a horse and three rounds

## Not done yet, not tested, not good enough

- Played by people: 0. Another session has read the Finnish. Nobody has played it but the one who wrote it, and the tools.
- **Everything that is seen is painted**, in the rich watercolour: everybody in every position out of a doll with a body, all three places at every hour, what comes and goes in them, the crowd, and the carried things. What is still not right in the paintings is told in `art/full/paintings/notes.md`. **The maker has not seen all of it**: neither the drawings of the crowd, the hen in the helmet and on the table, the badger in the box and the two on the hill, nor the mended ones of the dragon, the Mother and the Father. The dragon was the question that was open for longest: one finished painting of him stands on every sheet beside the next position, the flannel is painted over the first painting and only the flannel is taken, and all positions have the same head. So he is the same animal lying down, standing, rearing up and asleep.
- **Two things that a text tells are not seen in the picture**, and need a painting of their own. In the third round of the fight the dragon bows so low that his chin hides the flannel, but he is painted standing with the flannel in sight: that is a position `red-bows` in `src/show/dragon-body.ts`. And when Charlotte climbs on the Boy's shoulders, both stand where they stood.
- While St George gallops he has no shadow on the ground. The engine draws none under somebody who glides.
- **No person has heard the sounds.** A model has listened to each of them alone (`npm run sounds -- --hear`), and a script has looked that each is played where it belongs. How they are together, whether something is too loud, comes too often or is not beautiful, nobody knows. The model is least sure of the snort, the dry leaves (which stand in for straw and bracken), the cloth (a quilt) and the shutter (which is a door).
- The time is not measured (see "How large it is").
- Only the Boy, Charlotte, the Princess and the hens walk. Everybody else stands where they are.
- Both languages have been played through on the screen by `npm run playtest`. It takes the way round the puzzle with the poem, which has been played with the mouse by a script of ours, in both languages. In Finnish also in the smallest window, 1024 × 576.
- Every other way that the table names has been clicked with the mouse once, by a script, in English. Touch and playing with the keyboard alone have not been tried in this game.
