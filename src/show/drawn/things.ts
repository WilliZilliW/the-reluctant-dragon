import type { ItemPlan } from '../../engine/view/art-plan';
import type { Paint } from '../../engine/view/look';
import { dice, fern, inside, line, shape } from './pen';

/** What the Boy carries, each as large as it goes in a square of 200. */

const RED = '#c2362f';
const RED_DARK = '#8a1f1f';
const LACE = '#f6f1e2';

/** A bundle in a cloth that is tied at the top, with steam over it. */
const supper: Paint = (ctx) => {
  shape(ctx, 'M30 118 C24 160 50 184 100 184 C150 184 176 160 170 118 Z', '#a9764e', 2.6);
  line(ctx, 'M38 146 C70 158 130 158 162 146', 2, '#6b452a');
  const cloth =
    'M22 112 C40 84 74 76 90 72 L78 40 C86 44 94 52 100 64 C108 50 116 44 128 38 L112 72 C130 76 162 86 178 112 C184 124 174 132 160 128 C150 140 138 136 128 130 C116 142 84 142 72 130 C60 138 50 138 40 128 C26 132 16 124 22 112 Z';
  shape(ctx, cloth, '#ece0c2', 0);
  inside(ctx, cloth, () => {
    for (let i = 0; i < 9; i++) line(ctx, `M${i * 24} 20 L${i * 24 + 10} 150`, 4, '#8fa6bd');
    for (let i = 0; i < 5; i++) line(ctx, `M0 ${66 + i * 20} H200`, 4, '#8fa6bd');
  });
  line(ctx, cloth, 2.6);
  shape(ctx, 'M86 72 C94 64 108 64 114 72 C110 82 92 82 86 72 Z', '#ece0c2', 2.4);
  line(ctx, 'M56 100 C64 92 76 84 90 80 M146 100 C136 90 124 84 110 80', 2, '#8d7f60');
};

/** A piece of slate, with the poem scratched on it. */
const poem: Paint = (ctx) => {
  ctx.translate(100, 100);
  ctx.rotate(-0.1);
  shape(ctx, 'M-74 -68 L-20 -78 L62 -72 L78 -20 L72 66 L10 78 L-66 70 L-80 10 Z', '#5f6b78', 2.8);
  line(ctx, 'M-70 -60 L-18 -70 L56 -64 M70 60 L10 71 L-60 63', 2, '#8b97a3');
  for (const [y, long] of [
    [-44, 96],
    [-24, 84],
    [-4, 100],
    [16, 78],
    [36, 90],
    [54, 40],
  ] as const) {
    let d = `M-56 ${y}`;
    for (let i = 0; i < long / 8; i++) d += ` q2 ${i % 3 ? -7 : -12} 4 0 q2 5 4 0`;
    line(ctx, d, 2.2, '#e9e6da');
  }
};

/** A pocketful, in a small bag of cloth. */
const oats: Paint = (ctx) => {
  shape(
    ctx,
    'M52 74 C22 104 22 168 58 182 C86 190 118 190 144 182 C178 166 178 104 148 74 Z',
    '#c9a86a',
    2.8,
  );
  line(
    ctx,
    'M66 88 C54 116 52 150 66 172 M134 88 C148 116 148 150 136 170 M100 92 C98 120 100 150 100 176',
    1.8,
    '#8d6d45',
  );
  shape(ctx, 'M46 72 C50 52 150 52 154 72 C150 88 50 88 46 72 Z', '#8d6d45', 2.6);
  const roll = dice(8);
  for (let i = 0; i < 60; i++) {
    const [x, y] = [58 + roll() * 84, 44 + roll() * 34];
    if (y < 72 - Math.sqrt(Math.max(0, 1 - ((x - 100) / 48) ** 2)) * 26) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(roll() * 3);
    shape(
      ctx,
      'M-7 0 Q0 -5 8 0 Q0 5 -7 0 Z',
      ['#f1dca0', '#dcbb6e', '#e8cb84'][i % 3] as string,
      1.3,
      '#7a5a2a',
    );
    ctx.restore();
  }
  for (const [x, y] of [
    [38, 186],
    [160, 188],
    [172, 176],
  ] as const)
    shape(
      ctx,
      `M${x - 7} ${y} Q${x} ${y - 5} ${x + 8} ${y} Q${x} ${y + 5} ${x - 7} ${y} Z`,
      '#e8cb84',
      1.3,
      '#7a5a2a',
    );
};

/** Oak leaves on a string, and two acorns. */
const garland: Paint = (ctx) => {
  line(ctx, 'M10 44 C50 130 150 130 190 44', 4, '#8d6d45');
  const roll = dice(12);
  for (let i = 0; i < 17; i++) {
    const t = i / 16;
    const [x, y] = [18 + 164 * t, 54 + 220 * t * (1 - t)];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i % 2 ? -1 : 1) * (0.9 + roll() * 0.5) + (t - 0.5) * -1.2 + (i % 2 ? 0 : 0.6));
    shape(
      ctx,
      'M0 0 C6 -12 14 -8 18 -16 C26 -16 26 -8 33 -11 C42 -10 40 -1 48 2 C42 10 37 6 33 14 C25 17 22 10 16 14 C8 13 5 7 0 0 Z',
      ['#5f8a45', '#7ba054', '#4a7340', '#8fb060'][i % 4] as string,
      1.9,
      '#2f4a2c',
    );
    line(ctx, 'M2 0 L42 1', 1.4, '#2f4a2c');
    ctx.restore();
  }
  for (const [x, y] of [
    [82, 142],
    [118, 144],
  ] as const) {
    shape(ctx, `M${x - 8} ${y} C${x - 8} ${y + 18} ${x + 8} ${y + 18} ${x + 8} ${y} Z`, '#c79a4e', 2);
    shape(
      ctx,
      `M${x - 10} ${y + 2} C${x - 10} ${y - 12} ${x + 10} ${y - 12} ${x + 10} ${y + 2} Z`,
      '#7a5233',
      2,
    );
  }
};

/** An armful that is held together with a twist of itself. */
const sheaf =
  (colours: string[], ink: string, drips: boolean): Paint =>
  (ctx) => {
    const roll = dice(drips ? 31 : 17);
    for (let i = 0; i < 90; i++) {
      const t = (i / 89 - 0.5) * 2;
      const [a, b] = [100 + t * (62 + roll() * 22), 100 + t * (56 + roll() * 22)];
      const droop = drips ? Math.abs(t) * 34 : 0;
      line(
        ctx,
        `M${a} ${18 + roll() * 22 + droop} C${100 + t * 40} ${60 + droop * 0.3} ${100 + t * 22} 84 ${100 + t * 20} 104 C${100 + t * 22} 130 ${100 + t * 40} 150 ${b} ${182 - roll() * 16}`,
        3.4,
        colours[i % colours.length] as string,
      );
    }
    line(ctx, 'M74 98 C84 112 118 112 128 98', 12, ink);
    line(ctx, 'M74 98 C84 112 118 112 128 98', 8, colours[0]);
    line(ctx, 'M82 104 l4 4 M96 108 l3 4 M112 108 l3 -5', 1.8, ink);
    if (!drips) return;
    for (const [x, y] of [
      [44, 172],
      [92, 188],
      [152, 176],
      [30, 96],
    ] as const)
      shape(
        ctx,
        `M${x} ${y - 11} C${x + 8} ${y} ${x + 6} ${y + 8} ${x} ${y + 8} C${x - 6} ${y + 8} ${x - 8} ${y} ${x} ${y - 11} Z`,
        '#a9cfe0',
        1.6,
        '#3f6280',
      );
  };

/** Wet fronds, dark and dripping. */
const bracken: Paint = (ctx) => {
  const leaf = (x: number, y: number, long: number, turn: number, colour: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    for (let i = 9; i > 0; i--) {
      const at = -(long * i) / 10;
      const out = 34 * Math.sin((Math.PI * (11 - i)) / 11.5) + 6;
      shape(
        ctx,
        `M0 ${at} C${out * 0.4} ${at - 14} ${out * 0.9} ${at - 12} ${out} ${at - 6} C${out * 0.7} ${at + 4} ${out * 0.3} ${at + 5} 0 ${at + 4} Z`,
        colour,
        1.6,
        '#22351f',
      );
      shape(
        ctx,
        `M0 ${at} C${-out * 0.4} ${at - 14} ${-out * 0.9} ${at - 12} ${-out} ${at - 6} C${-out * 0.7} ${at + 4} ${-out * 0.3} ${at + 5} 0 ${at + 4} Z`,
        colour,
        1.6,
        '#22351f',
      );
    }
    line(ctx, `M0 14 V${-long}`, 3.4, '#5a4326');
    ctx.restore();
  };
  leaf(82, 172, 140, -0.62, '#4a6b3a');
  leaf(118, 172, 140, 0.62, '#54763f');
  leaf(100, 180, 162, 0, '#6b8a4a');
  for (const [x, y] of [
    [34, 130],
    [166, 134],
    [72, 190],
    [132, 190],
  ] as const)
    shape(
      ctx,
      `M${x} ${y - 11} C${x + 8} ${y} ${x + 6} ${y + 8} ${x} ${y + 8} C${x - 6} ${y + 8} ${x - 8} ${y} ${x} ${y - 11} Z`,
      '#a9cfe0',
      1.6,
      '#3f6280',
    );
};

/** The good flannel, folded, with one end hanging down. */
const flannel: Paint = (ctx) => {
  shape(
    ctx,
    'M118 96 C150 96 168 110 166 140 C166 160 172 176 178 186 L128 190 C124 168 122 140 118 126 Z',
    RED_DARK,
    2.6,
  );
  for (let i = 0; i < 4; i++) {
    const y = 134 - i * 24;
    shape(
      ctx,
      `M26 ${y} C22 ${y + 8} 22 ${y + 18} 28 ${y + 26} C70 ${y + 32} 120 ${y + 32} 158 ${y + 24} C168 ${y + 18} 168 ${y + 6} 158 ${y} C120 ${y + 8} 70 ${y + 8} 26 ${y} Z`,
      i % 2 ? '#cf4238' : RED,
      2.6,
    );
    line(ctx, `M34 ${y + 16} C72 ${y + 22} 118 ${y + 22} 152 ${y + 15}`, 1.6, RED_DARK);
  }
  shape(ctx, 'M26 62 C50 44 130 42 158 62 C120 72 70 72 26 62 Z', '#d95a4c', 2.4);
  // A tape at the waist, because it was a petticoat this morning.
  line(ctx, 'M60 56 C84 48 108 48 128 56', 3, '#f3e6cf');
};

const lace: Paint = (ctx) => {
  let edge = '';
  for (let i = 0; i < 9; i++) edge += ' q-8 14 -16 0';
  const all = `M32 40 C80 30 128 30 172 40 L174 168${edge} Z`;
  shape(ctx, all, LACE, 0);
  inside(ctx, all, () => {
    for (const [x, y] of [
      [58, 98],
      [100, 98],
      [142, 98],
      [78, 152],
      [122, 152],
    ] as const)
      fern(ctx, x, y, 44, 0, '#8f9f90', 2);
    for (const x of [66, 100, 136])
      line(ctx, `M${x} 34 C${x + 6} 80 ${x - 4} 120 ${x + 2} 180`, 1.6, '#cfc6b2');
    line(ctx, 'M26 160 H180', 2, '#b8ae98');
  });
  line(ctx, all, 2.6);
  line(ctx, 'M14 34 H186', 8);
  line(ctx, 'M14 34 H186', 4.6, '#a87a4c');
};

/** He sleeps on his side, rolled together, and has got one foot in the air. */
const badger: Paint = (ctx) => {
  shape(
    ctx,
    'M20 132 C16 84 58 52 108 56 C158 58 188 92 184 132 C180 168 140 176 100 174 C56 174 24 168 20 132 Z',
    '#8d8a84',
    2.8,
  );
  line(
    ctx,
    'M60 72 l-8 10 M82 64 l-6 11 M106 62 l-4 12 M130 66 l0 12 M152 78 l3 11 M168 96 l4 10 M40 92 l-8 8 M120 88 l-2 10 M92 84 l-6 10 M146 100 l2 10',
    2.4,
    '#5d5a55',
  );
  shape(ctx, 'M150 120 C168 112 184 120 188 134 C190 146 176 152 164 146 Z', '#35312f', 2.4);
  line(ctx, 'M184 128 l8 -4 M188 134 l9 -1 M188 141 l8 3', 2.4, '#efe3c8');
  // The head on the paws.
  shape(ctx, 'M74 162 C92 156 120 160 126 172 C116 184 84 184 74 176 Z', '#35312f', 2.4);
  const face =
    'M22 148 C20 118 44 100 74 104 C100 108 116 128 112 150 C104 170 74 172 52 168 C34 166 22 162 22 148 Z';
  shape(ctx, 'M88 100 C96 88 112 94 110 108 C106 118 94 116 88 110 Z', '#f3eee0', 2.2);
  shape(ctx, face, '#f3eee0', 0);
  inside(ctx, face, () => {
    shape(ctx, 'M118 112 C92 104 60 122 34 140 L38 150 C62 142 92 140 120 146 Z', '#2b2628', 0);
  });
  line(ctx, face, 2.6);
  line(ctx, 'M66 132 q9 7 18 0', 2.8, '#f3eee0');
  shape(ctx, 'M26 136 a9 7 0 1 0 0.1 0 Z', '#1d1a17', 0);
  line(ctx, 'M34 156 q12 7 24 3', 2);
};

/** The same one, in lace. */
const princess: Paint = (ctx) => {
  shape(
    ctx,
    'M34 176 C40 164 62 164 70 176 L68 184 L34 184 Z M120 176 C126 164 150 164 158 176 L158 184 L120 184 Z',
    '#35312f',
    2.2,
  );
  let edge = '';
  for (let i = 0; i < 8; i++) edge += ' q-10 13 -20.5 0';
  const all = `M24 112 C40 70 96 56 134 70 C168 80 184 116 186 168${edge} C18 146 18 130 24 112 Z`;
  shape(ctx, all, LACE, 0);
  inside(ctx, all, () => {
    for (const [x, y] of [
      [88, 160],
      [122, 130],
      [152, 160],
    ] as const)
      fern(ctx, x, y, 42, 0.05, '#8f9f90', 2);
  });
  line(ctx, all, 2.6);
  // A long nose, a drooping head, and flowers.
  const face = 'M62 78 C40 82 18 104 10 124 C8 136 20 142 32 138 C52 134 78 128 86 112 Z';
  shape(ctx, face, '#f3eee0', 0);
  inside(ctx, face, () =>
    shape(ctx, 'M92 78 C64 86 38 106 18 122 L22 130 C46 120 72 114 96 112 Z', '#2b2628', 0),
  );
  line(ctx, face, 2.6);
  shape(ctx, 'M12 116 a8 7 0 1 0 0.1 0 Z', '#1d1a17', 0);
  line(ctx, 'M46 106 q8 4 14 -4', 2.8, '#f3eee0');
  shape(ctx, 'M56 78 C66 54 98 48 112 66 C120 84 112 116 104 138 L76 146 C82 124 76 96 56 78 Z', LACE, 2.6);
  fern(ctx, 96, 128, 44, 0.05, '#8f9f90', 2);
  for (const [x, y, colour] of [
    [62, 72, '#e6c25e'],
    [74, 60, '#ffffff'],
    [88, 54, '#e6c25e'],
    [102, 56, '#ffffff'],
  ] as const) {
    shape(ctx, `M${x} ${y - 7} a7 7 0 1 0 0.1 0 Z`, colour, 1.8);
    shape(ctx, `M${x} ${y - 2} a2 2 0 1 0 0.1 0 Z`, '#a87a2c', 0);
  }
};

const pie: Paint = (ctx) => {
  shape(ctx, 'M30 112 L46 168 C70 178 130 178 154 168 L170 112 Z', '#b07a3e', 2.8);
  line(
    ctx,
    'M52 122 L60 168 M76 128 L80 173 M100 130 V175 M124 128 L120 173 M148 122 L140 168',
    2,
    '#7a4a24',
  );
  shape(
    ctx,
    'M22 110 C24 66 60 46 100 46 C140 46 176 66 178 110 C170 124 160 116 152 122 C142 130 134 120 124 128 C114 134 106 124 98 130 C86 134 80 124 72 126 C62 130 56 118 46 122 C36 124 28 120 22 110 Z',
    '#e0ae62',
    2.8,
  );
  line(ctx, 'M40 98 C52 72 78 62 96 60', 4, '#f3d497');
  // A leaf of pastry, and holes for the steam.
  shape(ctx, 'M84 92 C92 76 116 74 124 86 C116 102 94 104 84 92 Z', '#c98e46', 2);
  line(ctx, 'M88 92 L120 87', 1.8, '#7a4a24');
  line(ctx, 'M62 86 l8 -8 M136 78 l8 8 M100 66 v-10', 3, '#7a4a24');
};

const plan = (words: string, paint: Paint): ItemPlan => ({ words, paint: [paint] });

export const itemPlans: Record<string, ItemPlan> = {
  supper: plan('a clay bowl tied up in a cream cloth with blue checks, with a knot on top', supper),
  poem: plan('a flat piece of dark grey slate with six lines of small white scratches on it', poem),
  oats: plan(
    'a small bag of coarse linen, open at the top and full of golden oats, with a few grains beside it',
    oats,
  ),
  garland: plan('a short garland of fresh green oak leaves and two acorns on a string', garland),
  straw: plan(
    'a sheaf of dry golden straw, tied in the middle with straw',
    sheaf(['#e2b955', '#f1d584', '#c39434', '#d8ac48'], '#6b4a18', false),
  ),
  wetstraw: plan(
    'a sheaf of dark, soaked, drooping straw, tied in the middle, with drops of water falling from it',
    sheaf(['#9c7a38', '#b8954c', '#7a5c26', '#8c6c30'], '#463210', true),
  ),
  bracken: plan('three dark green fronds of wet bracken fern with drops of water on them', bracken),
  flannel: plan('a folded pile of thick bright red flannel, with one end hanging down', flannel),
  lace: plan('a small white lace curtain with a pattern of ferns, on a thin wooden rod', lace),
  badger: plan(
    'a sleeping grey badger who lies rolled together, with a white face and one broad black stripe over the shut eye, and one dark paw stretched out',
    badger,
  ),
  princess: plan(
    'a sleepy badger with a white lace curtain with ferns over its head and its back, down to the ground, with a wreath of small white and yellow flowers on the head, so that only a long white nose with a black stripe looks out',
    princess,
  ),
  pie: plan('a round golden pie with a crimped edge and a leaf of pastry on top', pie),
};
