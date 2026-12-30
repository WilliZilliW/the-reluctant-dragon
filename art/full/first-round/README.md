# First round: places, things and how everybody looks

Thirteen pictures for the watercolour look, to be painted on a computer with a real graphics card. All positions, faces and things that come and go in a place are painted later beside these, so they decide how the whole game looks. They are worth many tries.

- `sources/` has a drawing for each. It is painted over, and is not a style to keep.
- `jobs.json` has for each picture the drawing (`images`), the words (`prompt`), the size and a first seed. `out` is the name of the finished picture.
- `earlier/` has what the small model FLUX.2 klein 4B made of three of them, on a computer without a graphics card. The dragon is good, and is the bar for all others. The boy has a pocket on his back that must not be there. The place looks more like a coloured drawing than like a watercolour, and the clover has an edge like a flower bed.

**The dragon, the people and the beasts are not painted from these drawings.** Decided on 29 December 2026: their eyes are drawn from the front, and their nose and chin from the side. Each is drawn again first, one figure at a time, and the drawing is approved before anything is painted from it. From the side the whole figure, and not only the face, is turned 30 to 45 degrees towards the player: chest, buttons and both shoulders are seen, the farther eye is narrower and close to the edge of the face, nose and mouth lie inside the face and turn the same way as the eyes, and only the nearer ear is seen. The angle is the same in every position. The words in `jobs.json` say so already.

The Boy has been drawn again in this way, and `sources/film-boy-look.webp` and his row in `jobs.json` are what he was painted from. His positions come from a doll with a body, `src/show/drawn/boy.ts`, that was built after this painting, and are painted beside it: `art/full/paintings/`. `npm run art -- sources` draws that doll and writes into `art/full/`. Do not copy its page over the drawing here, which is the one the approved painting was made from.

A drawing has no detail that is not needed: only what the story needs, what the figure is known by, and what shows how it is turned. The words neither ask the painter for more details nor forbid them. What the painter has added in the page that is chosen is written down in `paintings/notes.md`, and is the same in every position.

## The model

- Free, runs on this computer, and its licence allows a game that is given out or sold. Read the licence on the model's own page before downloading, and write it down. No paid services and no new subscriptions.
- It has to take a picture and words, and paint over the picture. Candidates in December 2026, both Apache-2.0 by what the net says: Qwen-Image-Edit-2511 (20B; about 12 to 16 GB of graphics memory when quantized, 24 GB for FP8) and FLUX.2 klein 4B (about 8 to 13 GB). FLUX.2 dev and klein 9B have a licence that is not for commercial use: leave them out.
- `src/engine/tools/art/paint.py` reads the same `jobs.json` and paints with FLUX.2 klein 4B. It finds a graphics card by itself, and is a good beginning for a script for another model.
- Paint `film-boy-look` and `place-downs` first with every model that fits, look at them side by side, and go on with the best one. All thirteen are painted with the same model, so that they look like the work of one hand.

## What a good picture has

1. The figures are painted as wholes. Nothing is cut out, put together, bent or moved afterwards.
2. The boy is one and the same person from the side, from the front and from behind: nose, hair, clothes, colours. The book is in one pocket, seen from the side and from the front. There is no pocket on his back. A detail that the painter has added, such as a seam or a button, is the same on every side where it can be seen.
3. Position, size, place and direction are those of the drawing. There are as many figures and things as there, and no more: no new animal, door, path or second moon. The player clicks on what is seen.
4. Everything in a place stays where it is drawn, to within a few pixels. What can be clicked lies over it.
5. The three pictures of the downs are one and the same place in other light, and so are those of the cottage and those of the village.
6. Two arms, two hands with five fingers, two eyes that look the same way. The dragon has four legs, no wings and no mane.
7. A real watercolour: transparent colour, paper, soft edges far away, fine pen lines. Not a clip-art, not a photograph, not shiny plastic.
8. On the pages with figures and things the background is one even light colour, because it is cut away. Another colour than in the drawing, faint stains and a grey shadow under the feet are no reason to throw a picture away: the tool that cuts it out takes care of them. What does harm is a background in the same colour as something at the edge of a figure, such as a white apron, lace or the white horse, and a shadow that hides the shoes. In the places no words can be read anywhere.
9. The dragon looks like nobody's film dragon.

Make at least eight of each with different seeds. Put them on one page, look at them large, and throw away what fails any point above. **Look only at what the game will use of the picture**: of a place all of it, of a page with figures or things only these, without the paper and the shadow, and of the later pages with positions only the body, because every position gets the head of this first page. What is cut away can not make a picture bad. If none is left, change the words or the strength, and try again. If the drawing itself is the fault, say so: it is made by code and can be changed.

## What comes back

- `paintings/place-downs.webp` and so on, named as in `out`, in the size of `jobs.json` or exactly twice that.
- `paintings/notes.md`: model, version, licence with its address, settings, the seed of each picture, and honestly what is still wrong in which picture.
- The two next best of each in `second/`, if they are close.

Model files, scripts with paths of a computer and thrown away pictures do not go into the repository.
