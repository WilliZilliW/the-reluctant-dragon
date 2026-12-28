# Pictures in any style

How the places, people and things of a game are drawn, and how they get into it. The guide [from-a-book.md](from-a-book.md) says when. The rules for what a picture must do for the player are in [game-design.md](game-design.md) and [interface.md](interface.md).

A game needs no picture to begin with. The engine draws whatever is missing, from the areas and names in the rules, and the game can be played. Pictures come in one at a time.

## Which way suits which style

| Way | Good for | Costs |
|---|---|---|
| **Painted over**: you draw the place or the person in simple shapes with code, a free model paints over it, a tool cuts it out | Gouache, watercolour, oil, coloured pencil, ink, classic animation | A few minutes for each picture on an ordinary computer. The painter does not always obey |
| **Drawn by code** | Flat shapes, silhouettes, shadow play, paper cuts, thick outlines, pixels | Every line is work. Looks poor when it tries to be a painting |
| **Cut out of old prints and paintings** | Engraving, collage, old photographs | Searching. The licence of each one has to be found and written down |
| **Drawn by a person** | Everything | Their time. Give them the same drawings that the painter gets, and the same tool cuts them out |

They can be mixed, but not in one picture without a reason: people and places have to look as if the same hand had made them.

Figures move in one of two ways:

- **From parts with joints**, like a puppet of paper. One set of parts does every movement softly. It is the right way for collage, cut paper, silhouettes and anything that may look like a puppet. A painted figure made so looks like a wooden doll.
- **Frame by frame**, a whole drawing for every position, as in classic animation. This is the way for painted people. It takes one or two sheets for each person, and only what was drawn can be done.

Both need the same body in `bodies`: with joints it moves by itself, and frame by frame it shows the painter the positions. So a game changes from one to the other without touching its rules.

## Painted over, step by step

### 1. The plan

`art/plan.ts` in the game says what is painted. `view/art-plan.ts` describes every field.

```ts
export const plan: ArtPlan = {
  folder: 'art/gouache',          // the work: sources, paintings and pages to look at
  out: 'public/art/gouache',      // the finished pictures
  cut: 'src/show/gouache.json',   // where everything lies in them
  style: 'a hand-painted gouache picture with ...',
  figures,                        // the same bodies as in the game, dressed in simple colours
  places: { mill: { words: '...', draw: [...], layers: [...], things: { horseshoe: { ... } } } },
  films: { hero: { words: '...', moves: { walk: 8, points: 2 }, moods: ['glad', 'cross'], mouths: ['a', 'o'] } },
  items: { needle: { words: '...', paint: [...] } },
};
```

- **`style`** is the same for every picture: with what it is painted, how the lines and the edges are, how much detail there is. The light goes into `light`. Name materials and qualities, never a living artist or a studio.
- **`draw`** is the place in simple shapes, 1920 x 1080 or larger. It decides everything that matters for the game: where things are, how large they are, what is light and what is dark. Draw every thing that can be clicked, and nothing that looks as if it could be and can not. Where faces have to be, so that no text lies over them, is told in stage 7 of the guide. The painter adds leaves, stones and light by itself.
- **`words`** tell what the shapes are, from the back to the front. What is not told is guessed.
- **`layers`** stand in front of people. They are cut out of the same painting, with the outline that you draw.
- **`things`** come and go: what can be taken, a door that opens. The place is painted without them. Name them like their hotspots, and they are seen as long as the hotspot can be clicked.
- **`light`** of the plan falls on the places. People and loose things are painted in even light, because they go from one place to the next.
- **`paper`** is what people and loose things lie on. Whatever has the same colour is cut away with it, so white clothes ask for a darker paper. `sources` warns about it.
- **`films`** are people frame by frame. A walk has eight drawings, a gesture two or three, whatever is held one. The head is painted apart, once for every mood with a shut mouth, with every one of the `mouths` and with shut eyes, and goes on the body in every position. So somebody can be cross and speak in the middle of a step. Every face is a small picture of its own, a minute or two each: a painter who gets several at once mixes them up. From the front and from behind there is one face.

### Somebody stays the same

Every position is painted as a whole picture of its own. That gives natural shoulders, folds and hands. But whoever paints a figure thirty times paints thirty people: a pocket goes, a button comes, the nose grows (V1). This is what holds them together:

- **The drawing shows every detail.** Whatever is not drawn is invented anew each time. So the body in `figures` is not only a coat and a head: it has each button, each pocket with its flap, the collar, the cuffs, the ears, the parting of the hair and the patch on the knee, in clear colours with a dark line round them. Each hangs on its part, so it is in the right place in every position by itself. Give `dressed` a function of your own that draws what `plain` draws and the details over it. Look at the drawing from every side with `npm run art -- see`: a book in a pocket that the sleeve covers from the side is painted away there. With several looks out of one drawing look at every figure in every one of them, because two parts that lie side by side may have become the same colour.
- **`details` of the film names them one by one**, with number, place and colour: `three brass buttons down the front of the jacket`. Only what is there belongs in it. `no pocket on the chest` brought a pocket on the chest, `plain smooth wool on the chest` says the same without naming one. `sources` tells when the words of a plan have such a trap in them. Say also of which garment something is, of which colour and how far it goes: `a cuff with one brass button at the end of each sleeve` was the cuff of the jacket as long as the arm hung down, and the white one of the shirt as soon as it was stretched out.
- **What is not seen from every side is told with its sides**: `{ words: 'one square pocket with a button over the right hip', seen: ['side', 'front'] }`. A painter who only hears of the pocket sews one on the back as well.
- **Somebody who walks to the left is the same picture turned over.** A pocket on the right hip is then on the left one. All games of this kind do so, and few notice. Where it matters, put the thing in the middle, or on both sides.
- **`face` of the film names what the face has**, in the same way: `face: ['dark freckles on the cheeks', 'large eyes with a wide white and a big black pupil', 'the smooth plump cheeks of a boy of twelve']`. It is told with the details, and once more with every single expression. Without it a painter who was asked for an angry face, and for everything else as it is, left out the freckles, made the eyes small and green, and the boy looked forty. Give the eyes a line of their own: it is left out where they are shut, because whoever hears of eyes opens them.
- **What one can ask for is limited.** This painter reads 512 pieces of words, about 2150 letters, and what comes after is cut off without a word: the end, where the sentence about the empty background stands. `sources` tells when a picture asks for more, and `paint.py` does not begin with one. Then shorten the details, those of small things first.
- **The first sheet decides how somebody looks**: from the side, from the front and from behind. Look at it for a long time, and paint it again until it is right. The figure from it stands on every further sheet, finished, beside the ones that are to be painted.
- **Only a few figures come on a sheet**, as large as they go. What is only a few pixels large is painted as it comes.
- **Every face is painted from the same finished head**, and the words ask for nothing but another expression. The calm face is that head itself and is not painted again: a painter who was asked for it once more, "with every wrinkle", made an old man of a boy of twelve. What is told about the whole figure is not told here either: a painter who heard of brown shoes painted them, and the head became as small as the picture of a whole boy needs. Of what comes back only the brows, the eyes, the mouth and the skin round them are taken. The hair, the nose, the ears and the outline are those of the calm one in every mood.
- **`cut` compares.** It turns each part of each position upright and lays the same part of all positions side by side in `look/same-….png`. Where one has lost what the others have there is a red frame, and a yellow one where only that one has something. **A position with a changed detail is painted again**: `npm run art -- again film-hero-2` puts its sheet aside, and the next one gets another seed. Or mend it by hand.

**Animals** need `bare: true` in their film: then the words speak of skin and marks instead of clothes, and the head is looked for where it is and not on top of the neck. A tail wants three pieces or more, and somebody who lies may need drawings of their own.

**Somebody who is not of flesh and blood** needs `made` in the film: `made: 'rough bark with deep cracks, twigs for fingers and a crown of small leaves'`. A painter who is asked for real anatomy gives a tree muscles, and a tin man skin.

Two other ways were tried and turned down. A figure cut out of its first painting and put together in every other position keeps its details, but looks like a paper doll with broken joints, also when somebody paints over it. And a painting can not be cut into parts afterwards: what an arm hides is not there.

### 2. Draw, paint, cut

```sh
npm run art -- sources   # draws what is painted over, and writes down what is asked for in jobs.json
python src/engine/tools/art/paint.py <the model> art/gouache
npm run art -- sources   # again, for things in places and for people frame by frame: see below
python src/engine/tools/art/paint.py <the model> art/gouache
npm run art -- cut       # cuts everything out and compares it with the plan
```

There are two rounds because a painter paints best what is beside something finished. The things of a place are drawn into its painting. Somebody who is painted whole is painted first from all sides, and stands finished on every further sheet. A second picture given beside the first one, "it should look like this", does not work: the model puts both into the same picture.

`paint.py` tells at its top which model it needs and how to get it. Any other painter will do, also a person: a painting of the same shape as `sources/<name>.png` goes into `paintings/<name>.webp`.

A mood that only your game has needs words for the painter: `feelings: { frosty: 'cold and offended, with half-shut eyes and the corners of the mouth down' }` in the plan. The moods of the ready bodies have theirs already.

While you draw somebody, `npm run art -- see hero rest walk-3 rest~cross~a rest/back` shows them in these positions, moods and mouths in `look/see.png`.

While it paints, `paint.py` can be told more: names written into `queue.txt` in the folder of the look, one on a line, are painted when the others are done, and an empty file `stop` there ends the work after the picture that is being painted.

**A graphics card changes much.** On four processor cores a picture takes five to thirteen minutes, and there is room for one try or two. With a card it is seconds, and one can choose the best out of ten. If the maker has such a computer, put the drawings, `jobs.json` and what a good picture has into the repository, and let the pictures be painted there. A larger model fits there too: look at its licence first.

**Look at the sources before you paint.** Painting takes minutes, and a mistake in the drawing is painted too.

### 3. Look

`cut` writes pages into `look/`, and says what it noticed: a part that was left bare, an outline that has moved, a colour that is not the same on two sheets, somebody who has grown. That is a hint where to look. It does not see whether a picture is good. You do:

- `look/place-….png` has the drawing and the painting side by side, with frames where the painting has something else. Is there something that nobody asked for? A painter likes to add an animal, a door or a second moon, and the player will click on it. Below are the same in grey and out of focus: is it still clear what matters?
- `look/film-….png` has the person in many positions and moods. Is it the same person in all of them? Are there two hands with five fingers? Can the moods be told apart in this size?
- `look/same-….png` has one part in a row, upright, out of every position. Red frames are round what one of them has lost, yellow ones round what only that one has. The tool sees large things better than small ones: go through it yourself from the hair to the shoes, one row at a time, and count the buttons.
- `look/faces-….png` has every face on its body, one mood in a row. Is the feeling the one that was asked for, and does nothing but the face change from one to the next? Is the neck whole?
- In the game: move the pointer from side to side. The picture moves a little, what is close more than what is far away, and the ground goes with whoever stands on it. `look: { lean: [0, 0] }` stops it.
- In the game: press F2. Hotspots shows whether everything is still where the rules think it is. Walk everywhere: the feet must be on the ground, and the hero as large as the doors.

### 4. Mend

In this order, from the cheapest to the dearest:

1. Another `seed`. The same words give another picture. `npm run art -- again place-mill` puts the old one into `turned-down/`, to compare, and `paint.py` takes the next seed by itself.
2. Words. Say what it is, not what it is not: "an empty kennel, dark inside" works, "no dog" often brings a dog. And do not compare: "a head like that of a horse" gave a dragon a mane. Say how many paths there are and where they end, or one more comes.
3. The drawing. What is drawn clearly is painted clearly. More contrast, more detail in one place, a missing shadow. And an edge stays an edge: clover that was drawn as an oval came back as a flower bed with a border. Draw what grows, smokes or melts as many small spots that get fewer to the outside, and let a path fade out instead of ending in a point.
4. The painting itself, with code or by hand: paint over a mistake in `paintings/` with the colours that are round it. For the first sheet of somebody this is worth the most, because every other one is painted beside it. A painter put a pocket on the chest of a jacket whatever the words were: cloth from beside it, laid over the pocket with a soft edge, took it away in all of them.

A painter also puts a grey shadow under feet. `cut` leaves it out, as long as the shoes have a darker outline, and finds somebody who was painted a little beside their place.

What was turned down, and why, goes into `docs/style.md`, so that the next session does not try it again.

### 5. Into the game

```ts
import cut from './gouache.json';
const folder = `${import.meta.env.BASE_URL}art/gouache/`;
const gouache = painted({ id: 'gouache', name: 'Gouache', cut: cut as Cut, folder, figures, game });
// in the presentation
arts: [gouache],
icons: iconsOf(cut as Cut, folder),
```

A place, a person or a thing that has no painting yet is still drawn by the engine. With `drawings` they are seen as you drew them for the painter, so the game can be played and judged long before all is painted:

```ts
painted({ ..., drawings: async () => (await import('../../art/plan')).plan });
```

The plan is only ever fetched with `import()` in what the game loads. It draws its figures at once, and the tests and `npm run texts` have nothing to draw on. When `cut` finds everything painted the game does not fetch it any more, and the line can go.

## Drawn by code

`plain` in `view/plain.ts` draws the bodies in flat colours and shows how a part gets its drawing. A game that draws its own people gives a function of the same kind to `dressed`: it gets a canvas, the part and its box, and draws. Look at a figure in every movement on one page before you go on to the next one. What sticks out of a part, such as a long nose, a hat or a bag, needs `room` on its bone, or it is cut off at the edge. `eachBone` in `core/body.ts` gives it from every side.

What makes such a figure look cheap: circles and straight tubes where a body has weight, the same line everywhere, one flat colour without a shadow, a face without a skull, hands like mittens. What helps: a clear outline that tells who it is even in black, one large, one middling and one small shape, clothes that say something, and a lighter and a darker side.

## Cut out of old pictures

- Take only what is certainly free, from the museum or the library itself, in the largest size they give. The licence is that of the scan as well as of the picture. Write it into `CREDITS.md` at once.
- The parts must overlap at the joints, or a gap opens when an arm bends.
- All pictures in a scene need the same grain: bring them to the same number of lines or dots for an inch before you put them together.
- A pale edge round whatever moves, like cut paper, keeps it apart from dense lines behind it.

## The words that work

Learned with FLUX.2 klein 4B. Other models differ, so try one place and one person first.

- "Repaint this picture as …" keeps the composition. "A picture of …" makes a new one.
- "Keep the composition and every single thing exactly where it is, with the same size, shape and colour" is needed every time. The tool adds it.
- Broad colours drift towards the favourites of the model. `keep` brings them back towards the drawing.
- The model reads the drawing more than the words. If they disagree, the drawing wins.
- Name a thing once. Eight sheep were drawn and named, and "with the sheep alone on it" further down brought two more.
- A flat look keeps the outlines to the pixel, but not the tones: three greens for near, middle and far grass came back as one. Where the tones carry the depth, look at them first, and raise `keep` or draw a line between them.
- Letters come out as nonsense. Leave signs empty, and write on them in the game.
