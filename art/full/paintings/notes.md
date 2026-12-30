# The paintings

The Boy is the first who is painted. The three pictures of the dragon are from the trial of the looks (`docs/plan.md`), and nothing else is painted yet. How each figure looks was painted first and is in `../first-round/paintings/`, with its own notes.

## How

- **Model:** FLUX.2 klein 4B by Black Forest Labs, in 16 bits (f16). Reader of the words: Qwen3 4B, Q8_0.
- **Licence:** Apache-2.0, read on the model's own page: https://huggingface.co/black-forest-labs/FLUX.2-klein-4B
- **Program:** stable-diffusion.cpp, release master-1352-400a530 (MIT).
- **Settings:** 4 steps, guidance 1.0, sampler euler. 1344 x 752, the faces 512 x 512. One drawing from `sources/`, which `npm run art -- sources` makes, and the words of `../jobs.json`.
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
