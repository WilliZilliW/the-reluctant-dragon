# The paintings

The Boy, the dragon, the Father, the innkeeper and the places are painted and in the game. Of the others there is only what the tables below name. How each figure looks was painted first and is in `../first-round/paintings/`, with its own notes.

## How

- **Model:** FLUX.2 klein 4B by Black Forest Labs, in 16 bits (f16). Reader of the words: Qwen3 4B, Q8_0.
- **Licence:** Apache-2.0, read on the model's own page: https://huggingface.co/black-forest-labs/FLUX.2-klein-4B
- **Program:** stable-diffusion.cpp, release master-1352-400a530 (MIT).
- **Settings:** 4 steps, guidance 1.0, sampler euler. 1344 x 752, the faces 512 x 512, the places 1440 x 816 with a rim that is cut away. One drawing from `sources/`, which `npm run art -- sources` makes, and the words of `../jobs.json`.
- The pictures are only saved as webp. `npm run art -- cut` cuts the figures out of them, takes the paper away, gives every position the colours of the first page, and puts one and the same calm head on all positions that are seen from one side.
- Nothing is mirrored. The left has pictures of its own.

## The Boy

`film-boy-look` is the approved page of the first round, seed 8. Each of its four figures was moved as a whole on the paper and made about two parts in a hundred larger, so that it lies where the doll stands. The page as it was painted is in `../first-round/paintings/`.

| Page | What | Seed | Of |
|---|---|---|---|
| `film-boy-1` | to the right, steps 1 and 2 | 2 | 4 |
| `film-boy-1~walk-1` | to the right, step 1 alone | 1 | 4 |
| `film-boy-2` | to the right, steps 3 and 4 | 2 | 4 |
| `film-boy-3` | to the right, steps 5 and 6 | 2 | 4 |
| `film-boy-4` | to the right, steps 7 and 8 | 1 | 12 |
| `film-boy-4~walk-8` | to the right, step 8 alone | 9 | 12 |
| `film-boy-5` | to the right, sits and stands | 4 | 4 |
| `film-boy-5~sits` | to the right, sits alone | 3 | 4 |
| `film-boy-6` | from the front, steps 1 and 2 | 4 | 4 |
| `film-boy-7` | from the front, steps 3 and 4 | 4 | 4 |
| `film-boy-8` | from the front, stands | 4 | 4 |
| `film-boy-9` | from behind, steps 1 and 2 | 10 | 12 |
| `film-boy-9~walk-2-back` | from behind, step 2 alone | 8 | 12 |
| `film-boy-10` | from behind, steps 3 and 4 | 4 | 12 |
| `film-boy-11` | from behind, stands | 4 | 4 |
| `film-boy-other-1` | to the left, steps 1 and 2 | 2 | 4 |
| `film-boy-other-2` | to the left, steps 3 and 4 | 2 | 4 |
| `film-boy-other-2~walk-4` | to the left, step 4 alone | 4 | 4 |
| `film-boy-other-3` | to the left, steps 5 and 6 | 4 | 4 |
| `film-boy-other-4` | to the left, steps 7 and 8 | 6 | 12 |
| `film-boy-other-5` | to the left, sits and stands | 3 | 4 |
| `film-boy-face-…`, `film-boy-other-face-…` | speaks `a` and `o`, and shut eyes, to both sides | 5 | 6 |

A name with `~` is one position from another version of the same page: there the legs, or the shade of the cloth, were better.

The pocket of the doll was mended a little after the pages to the right and two of those to the left had been painted. The drawings of these differ by a few pixels from those that `npm run art -- sources` makes now.

In the faces only the head was painted, larger than it is on the page, with words of their own that ask for nothing but another expression. It was laid where the page has it, and under it lies the finished body. Only the brows, the eyes and the mouth are taken from there.

What the painter has added, and what is the same in every position:

- one line across the toes of each boot
- three or four short folds at each elbow

Still wrong:

- The hem of the smock has a stitched line to the left and hardly any to the right. Seen when enlarged.
- From behind, step 3 has a small pale spot in his left hand. All twelve versions had something wrong in the legs or the hands.
- From behind, step 1 has a broad pale patch on the smock that the other steps do not have.
- The hatching on the smock is denser in some steps than in others.
- He does not blink while he looks straight at us, because only the faces to the sides have shut eyes. He turns to the side before he speaks.
- Sitting to the right, the hand that he leans on is only seen as the tips of the fingers.

Of each painting only what the game uses was judged: of a page the body, because every position gets the head of `film-boy-look`, and of a face the mouth or the eyes.

Thrown away, and why: about half of all versions. Legs that have changed places, a third arm, a hand that is seen in one step where the body should hide it, a second pocket or a second book, both feet on the ground where one should be lifted, a page that is not finished, an edge without its dark line, which shines white on a dark ground, and a smock so glossy and yellow that it would flash once in every round of the walk.

## Everybody else

Each of them began with a page on which they are seen from all sides, eight versions of it, judged by Claude and by somebody who had not seen the choice. Every other page was painted from that one. Only the views that the game uses were judged.

| Page | Who | Seed | Of |
|---|---|---|---|
| `film-george-look` | St George on foot | 9 | 8 |
| `film-george-1` | George bows and speaks, to the right | 11 | 8 |
| `film-george-2` | sits on the ground and stands, to the right | 10 | 8 |
| `film-george-other-1` | holds his hands out, to the left | 19 | 8, after another eight |
| `film-george-other-1~bows` | bows, to the left | 15 | 8, after another eight |
| `film-george-other-2` | stands, to the left | 10 | 8 |
| `film-george-other-2~sits` | sits on the ground, to the left | 8 | 8 |
| `film-george-face-…` | to the right: `a` 4, `e` 7, blink 7; glad 6, 4, 4, 4; sad 6, 6, 6, 6; afraid 6, 4, 7, 4 (calm, `a`, `e`, blink) | | 4 |
| `film-george-other-face-…` | to the left: `a` 4, `e` 7, blink 4; glad 4, 4, 4, 7; sad 5, 4, 5, 5; afraid 7, 5, 7, 7 | | 4 |
| `film-innkeeper-look` | the innkeeper | 8 | 8 |
| `film-innkeeper-face-…` | to the right: `a` 6, blink 5, afraid 6, 6, 6, cross 6, 6, 4 | | 4 |
| `film-innkeeper-other-face-…` | to the left: `a` 7, blink 7, afraid 4, 5, 4, cross 5, 7, 5 | | 4 |
| `film-charlotte-look` | Charlotte | 9 | 8 |
| `film-charlotte-1` | two steps, to the right | 8 | 8 |
| `film-charlotte-2` | two steps, to the right | 8 | 8 |
| `film-charlotte-3` | stands, to the right | 9 | 8 |
| `film-charlotte-other-1` | two steps, to the left | 10 | 8 |
| `film-charlotte-other-2` | two steps, to the left | 10 | 8 |
| `film-charlotte-other-3` | stands, to the left | 9 | 8 |
| `film-charlotte-face-…` | to the right: `a` 4, `e` 7, blink 5 | | 4 |
| `film-charlotte-other-face-…` | to the left: `a` 6, `e` 7, blink 6 | | 4 |
| `film-father-look` | the Father | 9 | 8, after another eight |
| `film-father-face-a` | speaks, to the right | 7 | 4 |
| `film-father-face-blink` | eyes shut, to the right | 6 | 4 |
| `film-father-other-face-a` | speaks, to the left | 7 | 4 |
| `film-father-other-face-blink` | eyes shut, to the left | 4 | 4 |
| `film-mother-look` | the Mother | 9 | 8, after another eight |
| `film-mother-1` | the Mother to the right: hands raised, one hand held out, standing | 11 | 8 |
| `film-mother-other-1` | the same to the left | 11 | 8 |
| `film-mother-face-a` | speaks, to the right | 4 | 4 |
| `film-mother-face-blink` | eyes shut, to the right | 4 | 4 |
| `film-mother-face-glad` | glad, to the right | 5 | 4 |
| `film-mother-face-glad-a` | speaks gladly, to the right | 4 | 4 |
| `film-mother-face-glad-blink` | glad with eyes shut, to the right | 6 | 4 |
| `film-mother-face-sad` | worried, to the right | 6 | 4 |
| `film-mother-face-sad-a` | speaks and is worried, to the right | 6 | 4 |
| `film-mother-face-sad-blink` | worried with eyes shut, to the right | 6 | 4 |
| `film-mother-other-face-a` | speaks, to the left | 5 | 4 |
| `film-mother-other-face-blink` | eyes shut, to the left | 4 | 4 |
| `film-mother-other-face-glad` | glad, to the left | 4 | 4 |
| `film-mother-other-face-glad-a` | speaks gladly, to the left | 5 | 4 |
| `film-mother-other-face-glad-blink` | glad with eyes shut, to the left | 4 | 4 |
| `film-mother-other-face-sad` | worried, to the left | 6 | 4 |
| `film-mother-other-face-sad-a` | speaks and is worried, to the left | 6 | 4 |
| `film-mother-other-face-sad-blink` | worried with eyes shut, to the left | 6 | 4 |
| `film-horse-look` | the horse, to the left | 11 | 8, after another eight |
| `film-horse-1` | two steps | 4 | 8, after another eight |
| `film-horse-2` | two steps | 4 | 8 |
| `film-horse-3` | grazes, stands | 4 | 8 |
| `film-knight-look` | St George on his horse | 10 | 8, after another eight |
| `film-knight-1` | the first two steps of the gallop, to the right | 5 | 8 |
| `film-knight-2` | the third step, to the right | 5 | 8 |
| `film-knight-2~run-4` | the fourth step, to the right | 9 | 8 |
| `film-knight-3` | points, stands, to the right | 6 | 8 |
| `film-knight-other-1` | two steps, to the left | 9 | 8 |
| `film-knight-other-2` | two steps, to the left | 7 | 8 |
| `film-knight-other-3` | points, stands, to the left | 9 | 8 |
| `film-princess-look` | the badger in lace | 7 | 8, after another eight |
| `film-princess-1` | walks, sits and stands, to the left | 8 | 8 |
| `film-princess-other-1` | the same to the right | 11 | 8 |
| `film-hen-look` | the hen | 11 | 8 |
| `film-hen-1` | the first three steps, to the right | 4 | 8, after another 24 |
| `film-hen-2` | pecks and stands, to the right | 9 | 8 |
| `film-hen-2~walk-4` | the fourth step, to the right | 10 | 8 |
| `film-hen-other-1` | three steps, to the left | 5 | 8 |
| `film-hen-other-2` | pecks and stands, to the left | 9 | 8 |
| `film-hen-other-2~walk-4` | the fourth step, to the left | 10 | 8 |
| `film-dragon-look` | the dragon, lying down | 8 | 8, after another eight |
| `film-dragon-red-rest` | the red flannel round his neck. Only the flannel is taken from it, and everything else is the first painting | 5 | 8 |
| `film-dragon-1` | stands, with the flannel | 9 | 8 |
| `film-dragon-2` | rears up, with the flannel | 9 | 8 |
| `film-dragon-3` | asleep with his head on the ground | 10 | 8 |
| `film-bowing-look` | the dragon bows, with his chin on the flannel. See "Two that were painted elsewhere" | 3 | 3 |
| `film-shoulders-look` | Charlotte on the shoulders of the Boy, with the end of the bell rope | 4, her face 1 | 6, her face of 2 |
| `film-dragon-face-…` | `a` 4, `e` 4, blink 4, glad 4, 4, 4, 4, hungry 8, 4, 4, 4, afraid 6, 4, 6, 6, sad 6, 4, 4, 6 | | 4, hungry of 8 |

Whoever only stands in the game, as the Father does, has no other positions than those on the first page. Of a feeling the seeds are told in this order: the mouth shut, `a`, `e` if there is one, and the eyes shut.

### Two that were painted elsewhere

`film-bowing-look` and `film-shoulders-look` were painted later, on another computer: the same model and settings, but with the program diffusers (Apache-2.0) in bfloat16. Each is a figure of its own in the plan. The pages were laid out by hand, and not by `npm run art -- sources`. The words and the seeds are in `elsewhere.json`.

- **The bow** is not a position of the dragon, because all of those have the same calm head laid on the neck, and here the head is before the neck and bent down. So he is painted whole, with his head. On the page the finished standing dragon stood on the left and the drawing on the right, 2000 x 656.
- The words of the first two versions said that the blue turns into green, and he had green patches on his sides. Told that he is one even blue and only the belly is green, he had none.
- The nearer ear hangs over the flannel in the drawing. In the first version it was a small folded one, until the words told that it is as long as the other one and hangs like the ear of a hound.
- The painter's blue, red and green were a little off. Skin, belly, flannel, plates and ears were moved to the colours that the finished standing dragon has, each by itself, and a painted shadow was taken away. `film-bowing-look` is the picture after that, laid where the drawing is.
- **Charlotte on the Boy's shoulders** are one figure, painted together: who sits on whom, and who holds what, is right only in one picture. The finished Boy stood on the left, the drawing in the middle and the finished Charlotte on the right, 1024 x 1024.
- In all six something of the one went over to the other: green eyes for both, brown eyes for both, freckles for both, fair hair for both. More words only moved the mistake. The fourth had the right limbs, clothes and bow, and the right eyes and freckles for him. So only her face was painted once more, alone and large, with her finished head beside it, and laid back into the picture. His hair was too red, and got the colour that it has on the finished Boy. The dress, the smock, the breeches, the stockings and the shoes were moved a little in the same way.

Still wrong:

- The dragon who bows: a strip of the flannel is still seen between his ear and his back, and a thin one before his cheek. He is a figure of his own, so he has no face that speaks or shuts its eyes.
- Charlotte on the Boy's shoulders: one of her two bows is hidden behind his head, and the other one is a yellow knot without loops. Her dress has a waist above the band of the pinafore, which nobody sees when she stands, and his hair is smoother than on all other paintings. They have no faces that speak either.
- The dragon: the third claw of the near paw is thin, and the far paw shows only one. His scales come in patches, and standing he is a little lighter and smoother than lying down. The haunch is round as an egg. When he is afraid or sad the white tooth is not seen, and glad looks much like calm.
- The dragon asleep: behind the corner of his jaw a small piece of the jaw of the painted position is seen. Only enlarged.
- The Father: a sleek head, a long moustache that is thinner when he speaks, shiny boots, and the farther eye is pale.
- St George: the folded paper behind his belt looks like a label. The painter gave him lines round the mouth when he is glad, and the versions with the fewest of them were taken.
- The knight: his horse has a grey nose, and the horse on foot a pink one. The leather at his wrists is wider in one step of the gallop. His head and faces are those of St George on foot: on a horse a head is painted with a quarter of the pixels, and it was another man's.
- The horse: his mane is a little shorter in all positions than on the first page, and it stands up like a brush when he grazes. There is a line round the leg over each hoof, as if the long hair were a sock.
- Charlotte: buttons on the chest and on the cuffs that nobody had drawn, seen in some positions only. Her plaits end just above the waistband, and the pinafore is a little creamier in some steps than in others.
- The Mother: her collar has a few pale pink specks behind the neck where the head is laid on. "Glad" differs little from calm, because she smiles already. Her buttons are badly drawn.
- The innkeeper: his eyes are a pale olive, and the farther hands are scratchy.
- The hens: whoever stands and looks to the left has a yellower neck than whoever walks.

Thrown away, and why:

- The badger in the box was told as one "with a black and white striped face", and had stripes all over his back in all eight. With "plain grey fur on his round back" he was grey in all of the next eight.
- Eight pages of the horse with the words for one finished figure and its drawings: in six of them one of the steps was only begun. As "a group of equal white horses" all 24 pages were finished. As "a group of equal knights on equal white horses" all 48 pages of the knight were finished too, and were turned down for other things: brown bands round the legs of the horse, a paper on the saddle, a second head of a horse, a tail in pieces.
- 24 pages of hens. The painter took them for a lesson in painting: the first hen as bare lines, the next one half coloured, the last one finished. It was so with six on a page and with three, on paper and on green. Since the words call them a flock of equal hens, all of them are finished, in every version.
- All eight of the first knight on his horse. He had tall brown boots over his shins again, and the white horse stood on pale paper. Asked to change only the boots of the best one, the painter gave the horse steel legs. With the words that tell where the steel ends, one of the next eight had it right on both sides.
- All eight of the first horse. It was white on pale paper, and its forehead and a farther leg were cut out like the gap between two legs. Horse, knight and badger are painted on green now.
- All eight of the first George who bows and speaks to the left. In every one the steel of the shins had become tall brown boots, or the thighs brown breeches. The words told of steel on the legs and of boots up to the ankle. Now they tell how far the steel goes and that the boots are low, and six of the next eight had it right.
- All eight of the first badger. He was drawn small at the top of a page that was mostly empty, and stood upright on two legs in every one. The page is as low as he is now, and he stood on four in all of the next eight. The painter opened the curtain in front, over the chest and the forelegs, and the doll has been mended after that.
- All eight of the first Father. The words said "about sixty, with a lined face", and he was a bitter man of eighty beside a young wife. His shirt was painted as short trousers over long ones, until the words told of a tunic that hangs over the breeches.
- All eight of the first Mother: she could have been the Boy's sister.
- All four of the first hungry dragon. The words only said hungry, and he looked at us with both eyes, where the story has one of them shut until supper. The plan tells it now (`feelings`), and the nearer eye is the one that is shut.
- All eight of the first dragon. He was good, but two plates stood between his ears like horns, and his thigh and his shoulder were shiny balls on his side. Both came from the drawing, and it was mended.

## The places

Every place was painted first in the light in which most of it is seen. The other hours were drawn over that finished painting, and so was everything that comes and goes, so that it is the same place all the time. Eight versions of each, looked at by Claude and by a judge who had not seen the choice.

| Picture | What | Seed | Of |
|---|---|---|---|
| `place-cottage-day` | the cottage by day | 11 | 8 |
| `place-cottage` | the cottage in the evening | 9 | 8 |
| `place-cottage-night` | the cottage by night | 9 | 8 |
| `place-downs-day` | the hill by day | 10 | 8 |
| `place-downs` | the hill in the evening | 5 | 8 |
| `place-downs-morning` | the hill early in the morning | 6 | 8 |
| `place-village` | the street by day | 6 | 8 |
| `place-village-night` | the street by night | 11 | 8 |
| `things-cottage-day-1` | the flannel, the bracken and the flags | 7 | 8 |
| `things-cottage-day-2` | the smoke out of the hearth | 10 | 8 |
| `things-cottage-day-3` | the dragon and St George on the hill outside the window. The only one without a helmet | 11 | 8 |
| `things-downs-day-1` | the straw and the lance | 11 | 8 |
| `things-downs-day-2` | the straw with wet fern over it | 5 | 8 |
| `things-downs-day-3` | the sheep by day | 11 | 8 |
| `things-downs-day-4` | the burnt spot | 7 | 8 |
| `things-downs-1` | the wet heap and the lance in the evening | 7 | 8 |
| `things-downs-2` | the sheep in the evening | 10 | 8 |
| `things-downs-3` | the pot on its cloth | 6 | 8 |
| `things-downs-morning-1` | the bank of smoke over the vale | 10 | 8 |
| `things-downs-morning-2` | the burnt heap that smokes | 8 | 8 |
| `things-downs-morning-3` | the burnt heap with a thin curl | 8 | 8 |
| `things-downs-morning-4` | the straw with wet fern over it, in the morning | 7 | 8 |
| `things-downs-morning-5` | the hats of the farmer and the parson | 11 | 8 |
| `things-downs-morning-6` | the two hats in the air | 10 | 8 |
| `things-downs-morning-7` | the bitten pie on the stone | 9 | 8 |
| `things-downs-morning-8` | the crowd on its rugs | 9 | 32 |
| `things-downs-morning-9` | the straw hat on the parson | 5 | 8 |
| `things-downs-morning-10` | four of the crowd on their feet, behind | 11 | 32 |
| `things-downs-morning-11` | the other four, in front | 6 | 16 |
| `things-downs-morning-12` | the haze that is left of the smoke | 5 | 8 |
| `things-village-1` | the middle of the garland and the nosebag | 9 | 8 |
| `things-village-2` | the garlands at both sides | 10 | 8 |
| `things-village-3` | the forty pies | 10 | 8 |
| `things-village-4` | the hen in the helmet | 5 | 8 |
| `things-village-5` | the lace curtain | 11 | 8 |
| `things-village-6` | the badger in the box | 4 | 16 |
| `things-village-night-1` | the banner | 10 | 8 |
| `things-village-night-2` | what is left on the table. Lit by day until the words told the night; most of the colours are still those of the drawing (`keep`) | 9 | 16 |
| `items-1` | the twelve things that are carried | 7 | 16 |

Still wrong:

- The cottage in the evening: a patch of green by the path in the open half of the door is a little too fresh for the hour.
- The cottage by night: the lower part of the bucket is reddish, and the slanting light on the wall and the floor falls as it does by day.
- The hill by day: white scratches on the slope and before the cave, and the floor of the cave is more violet than the chalk around it.
- The hill in the evening: the setting sun is nearly white, and there are pale patches in the vale that look like mist.
- The hill in the morning: the shadows are as short as by day. The sky came back almost white in all eight, so the plan gives it back the blue of the drawing (`keep`), and the white path has got a breath of green from that.
- The street by day: the mug is grey instead of brown.
- The street by night: a pattern of diamonds in the dark opening of the stable, as if there were a window, one half of the small window is lit and the other is not, and a pale patch on the lower part of the path.
- The crowd: a little yellower and darker than those who stand among them, and with round mouths they look as much frightened as glad. The young man in green has grey hair under his cap when he sits and brown hair when he stands, and the parson has an open coat over a fawn waistcoat when he sits and a closed one when he stands.
- The carried things: the scratches on the slate are straight lines, where the drawing has letters that wave, and the red flannel has a fringe that it does not have round the dragon's neck.

Thrown away, and why:

- All eight of the first night in the cottage. The words told of a dragon that looks in, and a whole dragon stood in the door. Now they tell of scales and an eye in the window.
- All eight of the first smoke in the hearth. The words told of a knight and a dragon far away on the hill, and they stood life-size before the fire. All eight of the second one had a bright fire with flames, where the game says that there is none.
- All sixteen of the first sheep, by day and in the evening. They were as large as the cottage behind them. Now they are painted six times larger on a sheet of their own and made small again, and so is everything else that is tiny in its place.
- All eight of the first burnt spot: a deep glossy pit, and as large as the heap. The drawing is flat and small now.
- All eight of the first pot: its cloth was drawn only where it is seen, and it would have been cut through the middle. The cloth is drawn whole now.
- All eight of the first curtain in the village: in each a second one hung on the bare wall beside the window.
- All eight of the first haze over the vale. It was on the sheet of the heap that smokes, and became columns of smoke. It has a sheet of its own now.
- All sixteen of the first banners, and all eight of the second pot. They were as white as by day, first because they were drawn so, and then because the words said cream linen. Now the drawing and the words both tell the light of the hour, and `keep` brings the broad colours of both things back to those of the drawing.
- Eighteen of the last twenty-four seated crowds. A second parson with field glasses sat behind the small boy, where a sheep looked out over his cap, and in most of the first eight of them a woman in violet had the parson's beard. The glasses were drawn on his palm like buns; now he holds them before his eyes, the sheep lies in the open, and the farmer has no beard.
- The first sheets of the crowd on its feet: the rugs had red stripes, and in some the boy wore a skirt.
- Four of the eight hats of the farmer and the parson, where both were of straw, and seven of the first eight sheets of carried things, where the plain red flannel was a tartan.
- All eight of the first bitten pie: it was nearly twice as large as the same pies on the table of the inn.
