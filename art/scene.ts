import { poseOf, type Shot } from '../src/engine/core/film';
import type { ArtPlan } from '../src/engine/view/art-plan';
import type { DrawnPuppet } from '../src/engine/view/figures';
import type { Paint } from '../src/engine/view/picture';
import { stamp } from '../src/engine/view/plain';
import { downsInTheEvening, pot } from '../src/show/drawn/downs';
import { figures } from '../src/show/figures';

/**
 * One scene, the hill in the evening, for the choice between three looks. The drawing is the same for all of them. A look
 * has its own words and its own way with the colours of the drawing: a painter keeps to what is there, so a drawing that is
 * coloured up to its edges never becomes a picture with much bare paper.
 */
export interface LookOf {
  id: string;
  style: string;
  /** In the evening on the hill. */
  light: string;
  paper: string;
  /** Every shape in one colour, without gradients. */
  even?: boolean;
  /** What happens to the colours of the drawing before it is painted over. */
  tone?: (ctx: CanvasRenderingContext2D) => void;
  seeds?: Partial<Record<'downs' | 'boy' | 'dragon', number>>;
}

/** Who is where on a sheet, how large, and from which side. */
export interface OnSheet {
  /** Nothing of it is outside of this, for somebody who touches the next one. On the scale of 1344 x 752. */
  within?: string;
  who: 'boy' | 'dragon' | 'pot';
  x: number;
  y: number;
  by: number;
  side?: Shot['side'];
}
/** Where the sleeve of the one ends and that of the other begins, in the painting of the full look. */
const SLEEVE =
  '766 207 L767 222 L769 299 L768 332 L773 360 L778 384 L779.5 405 L778 418 L772 442 L768 473 L768 500 L769 520';
export const sheetsOf = (id: string): Record<'boy' | 'dragon', OnSheet[]> => ({
  boy: [
    { who: 'boy', x: 230, y: 1020, by: 3.35 },
    // In the first painting, that of the full look, two of them were painted beside where they had been drawn.
    {
      who: 'boy',
      x: id === 'full' ? 760 : 715,
      y: 1020,
      by: 3.35,
      side: 'front',
      ...(id === 'full' && { within: `M0 0 L766 0 L${SLEEVE} L769 752 L0 752 Z` }),
    },
    {
      who: 'boy',
      x: id === 'full' ? 1250 : 1270,
      y: 1020,
      by: 3.35,
      side: 'back',
      ...(id === 'full' && { within: `M1344 0 L766 0 L${SLEEVE} L769 752 L1344 752 Z` }),
    },
    // Its own middle is at 1003, 770.
    { who: 'pot', x: 1690, y: 840, by: 1.9 },
  ],
  dragon: [{ who: 'dragon', x: 1025, y: 985, by: 1.5 }],
});

/** What is mended by hand in a painting, on the scale of 1344 x 752. */
export const MENDED: Record<string, Paint> = {
  // Two sheep more had come to the top of the hill, because the words said that the sheep are alone on it.
  'flat downs': (ctx) => {
    const hill = 'M1113 183.1 C1130 181 1145 179.2 1160 179 L1216 179 C1232 179.4 1250 181.4 1268 183.4';
    ctx.fillStyle = '#d6d69d';
    ctx.fill(new Path2D('M1113 141 H1268 V183 H1113 Z'));
    ctx.fillStyle = '#f5ebca';
    ctx.fill(new Path2D('M1113 156.7 L1164 161.4 L1204 163.8 L1268 166.8 V184 H1113 Z'));
    ctx.fillStyle = '#afb26a';
    ctx.fill(new Path2D(`${hill} V192 H1113 Z`));
    ctx.strokeStyle = '#3a2208';
    ctx.lineWidth = 1.9;
    ctx.stroke(new Path2D(hill));
  },
  // Over the forehead a horn had grown out of the far brow of the first drawing.
  'full dragon': (ctx) => {
    ctx.fillStyle = '#fbf6ea';
    ctx.fill(
      new Path2D('M1136 44 L1176 44 L1176 112 L1167 128 C1156 124 1142 119 1131 113 L1124 102 L1120 84 Z'),
    );
    ctx.strokeStyle = '#4a3a36';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.stroke(new Path2D('M1127 111 C1140 118 1153 123 1166 127'));
  },
};

export const drawn = ({ who, x, y, by, side }: OnSheet): Paint => {
  const puppet = who === 'pot' ? undefined : (figures()[who] as DrawnPuppet);
  return (ctx) => {
    if (!puppet) {
      ctx.translate(x, y);
      ctx.scale(by, by);
      ctx.translate(-1003, -770);
      pot(ctx);
      return;
    }
    const { seen, pose } = poseOf(puppet, { name: 'rest', move: 'rest', at: 0, ...(side && { side }) });
    stamp(ctx, seen as DrawnPuppet, pose, x, y, by);
  };
};

const onPaper =
  (paper: string): Paint =>
  (ctx) => {
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 1920, 1080);
  };

const BARE =
  'Everything else in the picture is plain empty paper of one even colour, clean up to the outline of the feet and up to the edges.';

export const planFor = ({ id, style, light, paper, even, tone, seeds = {} }: LookOf): ArtPlan => {
  const last: Paint[] = tone ? [tone] : [];
  return {
    folder: `art/${id}`,
    out: `public/art/${id}`,
    cut: `src/show/${id}.json`,
    style,
    light,
    paper,
    places: {
      downs: {
        words:
          'The chalk Downs in the south of England at sunset, about the year 1500. On the left, far below, a small village with a church tower in a wide vale, thin smoke rising straight up from every chimney, white roads, orchards. A thatched cottage with a light in its window. Eight sheep sit in a half circle in the grass and look up the hill. A big old flat slab of grey sarsen stone, rough and crooked, with lichen on it. On the left one narrow path of white chalk comes down from the cottage and joins another one from the lower left corner, beside a signpost of bare smooth wood, and both lose themselves in the grass in the middle. On the right a natural dark cave in a broken bank of white chalk with grass hanging over it, and pointed dark junipers. In front of the cave and in the whole lower right corner is unbroken short grass. A large pale full moon comes up behind the junipers. Long thin soft clouds. In front white clover grows wild in loose clumps in the short grass and thins out to all sides. The top of the hill is bare grass against the sky, quiet and deserted.',
        draw: [...downsInTheEvening(even), ...last],
        seed: seeds.downs ?? 4,
      },
      boy: {
        light: 'soft even light',
        words: `One and the same boy is seen three times: from the side with his face turned a little towards us, then from the front, then from behind. He is ten years old, a shepherd’s son of long ago: slim, with thick tousled straw-coloured hair that stands up at the crown, brown eyes, freckles, rosy cheeks, a friendly thoughtful face. He wears a loose knee-long smock of ochre-brown linen with rows of fine stitches across the chest, a broad cream collar and cream cuffs, a single large patch pocket with a button on his right hip and a small dark green book looking out of it, while the cloth over his left hip is smooth and plain, dark brown breeches, thick grey stockings and heavy brown laced boots. Real anatomy, natural hands with five fingers, soft folds of cloth. On the far right a round black iron cooking pot with a handle, its lid leaning against it, and a blue and white checked cloth. ${BARE}`,
        draw: [
          ...downsInTheEvening(even).slice(0, 1),
          onPaper(paper),
          ...sheetsOf(id).boy.map(drawn),
          ...last,
        ],
        seed: seeds.boy ?? 4,
      },
      dragon: {
        light: 'soft light from the right',
        words: `A very large, old, gentle, wingless dragon of the fairy tales, with a smooth broad back, rests with his forepaws stretched out in front of him, seen from the side, and looks to the right.  A long heavy body with a round belly, a strong curved neck, a long scaly head with a broad round snout and one small tooth that looks out, a kind, sleepy, amused look under heavy scaly eyelids. Both his ears are long and pointed, of thin skin stretched between three ribs, blue outside and pale pink inside, and are laid back over his neck. He is covered with scales from the snout to the tail, deep blue on his back, sides, legs and head, turning into tender green on the throat and the belly. One row of ochre-yellow pointed plates goes from his forehead over the back of his head, his neck and his back to the end of his tail, and the tail is rolled up and ends in a yellow spike. Big soft paws with four pale claws, muscles and folds of skin under the scales. ${BARE}`,
        draw: [onPaper(paper), ...sheetsOf(id).dragon.map(drawn), ...last],
        seed: seeds.dragon ?? 4,
      },
    },
  };
};

/** Every pixel of what has been drawn so far, changed. */
export const everyPixel =
  (change: (r: number, g: number, b: number, x: number, y: number) => [number, number, number]) =>
  (ctx: CanvasRenderingContext2D): void => {
    const { width, height } = ctx.canvas;
    const data = ctx.getImageData(0, 0, width, height);
    for (let i = 0; i < data.data.length; i += 4) {
      const at = i / 4;
      const [x, y] = [(at % width) / width, Math.floor(at / width) / height];
      const made = change(
        data.data[i] as number,
        data.data[i + 1] as number,
        data.data[i + 2] as number,
        x,
        y,
      );
      for (const n of [0, 1, 2] as const) data.data[i + n] = made[n];
    }
    ctx.putImageData(data, 0, 0);
  };
