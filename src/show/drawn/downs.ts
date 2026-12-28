import type { Paint } from '../../engine/view/picture';
import { type Ctx, INK, inside, line, shape } from './pen';

/**
 * The hill in the evening, drawn to be painted over. The faces of whoever talks are above y 548, because the answers lie
 * below that in the smallest window. Everything that can be clicked stands apart from the rest: the moon, the vale, the
 * cottage, the sheep, the stone, the cave, the clover, and the two paths.
 */
const BROWN = '#4a3a30';

/** The same numbers every time, so that the drawing is always the same. */
function dice(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
}

/** Without any gradient, for a look with few flat colours. */
let even = false;

function flat(ctx: Ctx, d: string, from: [number, number, string], to: [number, number, string]): void {
  const colours = ctx.createLinearGradient(from[0], from[1], to[0], to[1]);
  colours.addColorStop(0, even ? to[2] : from[2]);
  colours.addColorStop(1, to[2]);
  ctx.fillStyle = colours;
  ctx.fill(new Path2D(d));
}

/** The sky in bands, each of one colour. */
const bands: Paint = (ctx) => {
  ctx.fillStyle = '#7f9ba3';
  ctx.fillRect(0, 0, 1920, 620);
  for (const [y, colour] of [
    [70, '#a9bdb4'],
    [150, '#c9cf9a'],
    [196, '#f0e4c4'],
    [246, '#f6d98a'],
    [306, '#e3c98f'],
  ] as const) {
    ctx.fillStyle = colour;
    ctx.fill(
      new Path2D(
        `M0 ${y - 34} C300 ${y - 50} 560 ${y + 26} 900 ${y} C1250 ${y - 26} 1500 ${y + 40} 1920 ${y + 46} L1920 620 L0 620 Z`,
      ),
    );
  }
  shape(ctx, 'M170 246 a60 60 0 1 0 0.1 0 Z', '#f0e4c4', 0);
};

const sky: Paint = (ctx) => {
  if (even) {
    bands(ctx);
    return;
  }
  const up = ctx.createLinearGradient(0, 0, 0, 380);
  up.addColorStop(0, '#8ba7bf');
  up.addColorStop(0.45, '#b9c3c2');
  up.addColorStop(0.75, '#efd7a4');
  up.addColorStop(1, '#f4c07c');
  ctx.fillStyle = up;
  ctx.fillRect(0, 0, 1920, 620);
  const glow = ctx.createRadialGradient(170, 300, 10, 170, 300, 620);
  glow.addColorStop(0, 'rgb(255 226 150 / 95%)');
  glow.addColorStop(0.35, 'rgb(250 200 120 / 55%)');
  glow.addColorStop(1, 'rgb(250 200 120 / 0%)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 900, 620);
  // The night comes from the other side.
  const night = ctx.createLinearGradient(1050, 0, 1920, 0);
  night.addColorStop(0, 'rgb(112 128 168 / 0%)');
  night.addColorStop(1, 'rgb(102 116 160 / 62%)');
  ctx.fillStyle = night;
  ctx.fillRect(1050, 0, 870, 620);
  ctx.fillStyle = '#fff0b8';
  ctx.beginPath();
  ctx.arc(170, 306, 46, 0, 7);
  ctx.fill();
  for (const [x, y, w, h, colour] of [
    [250, 96, 300, 26, '#f7dcae'],
    [330, 128, 220, 16, '#eebd8c'],
    [640, 176, 330, 22, '#f3cf9f'],
    [560, 206, 190, 13, '#e9b48c'],
    [40, 186, 210, 18, '#fbe3ac'],
    [1040, 84, 250, 20, '#cfc3c4'],
    [1640, 118, 230, 18, '#a9a9bf'],
  ] as const)
    shape(
      ctx,
      `M${x} ${y} C${x + w * 0.2} ${y - h * 1.2} ${x + w * 0.34} ${y - h * 0.2} ${x + w * 0.5} ${y - h * 0.9} C${x + w * 0.68} ${y - h * 1.5} ${x + w * 0.8} ${y - h * 0.2} ${x + w} ${y} C${x + w * 0.7} ${y + h * 0.5} ${x + w * 0.3} ${y + h * 0.6} ${x} ${y} Z`,
      colour,
      0,
    );
};

const moon: Paint = (ctx) => {
  if (even) {
    shape(ctx, 'M1440 98 a70 70 0 1 0 0.1 0 Z', '#f0e4c4', 2.4, '#8a5f3c');
    return;
  }
  const halo = ctx.createRadialGradient(1440, 168, 60, 1440, 168, 170);
  halo.addColorStop(0, 'rgb(250 244 220 / 55%)');
  halo.addColorStop(1, 'rgb(250 244 220 / 0%)');
  ctx.fillStyle = halo;
  ctx.fillRect(1260, 0, 360, 360);
  ctx.fillStyle = '#fbf6e2';
  ctx.beginPath();
  ctx.arc(1440, 168, 70, 0, 7);
  ctx.fill();
  ctx.fillStyle = 'rgb(222 216 202 / 45%)';
  for (const [x, y, r] of [
    [1420, 148, 13],
    [1452, 184, 17],
    [1466, 146, 8],
    [1424, 194, 8],
  ] as const) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  }
};

/** A round tree or bush. */
function bush(ctx: Ctx, x: number, y: number, r: number, light: string, dark: string, ink = 0): void {
  const d = `M${x - r} ${y} C${x - r * 1.3} ${y - r * 0.7} ${x - r * 0.8} ${y - r * 1.4} ${x - r * 0.2} ${y - r * 1.3} C${x + r * 0.3} ${y - r * 1.8} ${x + r * 1.1} ${y - r * 1.2} ${x + r} ${y - r * 0.6} C${x + r * 1.3} ${y - r * 0.2} ${x + r} ${y + r * 0.1} ${x + r * 0.8} ${y} Z`;
  shape(ctx, d, light, 0);
  inside(ctx, d, () => {
    shape(
      ctx,
      `M${x + r * 0.1} ${y - r * 2} C${x + r * 0.5} ${y - r} ${x} ${y - r * 0.4} ${x - r} ${y - r * 0.1} L${x + r * 2} ${y + r} L${x + r * 2} ${y - r * 2} Z`,
      dark,
      0,
    );
  });
  if (ink > 0) line(ctx, d, ink, BROWN);
}

function house(ctx: Ctx, x: number, y: number, w: number, roof: string): void {
  const h = w * 0.42;
  shape(ctx, `M${x} ${y} L${x} ${y - h} L${x + w} ${y - h} L${x + w} ${y} Z`, '#efe0ba', 0.8, BROWN);
  shape(
    ctx,
    `M${x - 3} ${y - h} L${x + w * 0.16} ${y - h * 2.1} L${x + w * 0.84} ${y - h * 2.1} L${x + w + 3} ${y - h} Z`,
    roof,
    0.8,
    BROWN,
  );
  shape(
    ctx,
    `M${x + w * 0.62} ${y - h * 1.9} L${x + w * 0.62} ${y - h * 2.7} L${x + w * 0.76} ${y - h * 2.7} L${x + w * 0.76} ${y - h * 1.9} Z`,
    '#a77a5c',
    0.8,
    BROWN,
  );
  shape(ctx, `M${x + w * 0.2} ${y - h * 0.25} l0 ${-h * 0.4} l${w * 0.16} 0 l0 ${h * 0.4} Z`, '#f7c35a', 0);
  // Its smoke goes straight up.
  line(
    ctx,
    `M${x + w * 0.69} ${y - h * 2.8} c${-w * 0.12} ${-h * 0.7} ${w * 0.16} ${-h * 1.1} 0 ${-h * 2}`,
    2,
    'rgb(250 246 236 / 80%)',
  );
}

const vale: Paint = (ctx) => {
  // Far away the next hills.
  flat(
    ctx,
    'M0 318 C140 292 300 300 430 280 C560 262 700 300 860 292 C1000 286 1150 300 1300 290 C1360 288 1400 292 1420 290 L1420 560 L0 560 Z',
    [0, 270, '#a9b0a8'],
    [0, 400, '#c0bb98'],
  );
  flat(
    ctx,
    'M0 346 C160 326 330 340 480 322 C620 306 780 332 1000 326 C1120 322 1220 332 1400 326 L1400 620 L0 620 Z',
    [0, 320, '#93a58c'],
    [0, 620, '#a9b178'],
  );
  const fields =
    'M0 358 C200 342 380 352 560 340 C700 334 800 346 960 344 C1080 340 1200 350 1400 346 L1400 640 L0 640 Z';
  inside(ctx, fields, () => {
    for (const [d, colour] of [
      ['M0 350 L210 340 L250 392 L0 404 Z', '#c9ba74'],
      ['M210 340 L400 336 L470 384 L250 392 Z', '#9fb274'],
      ['M400 336 L640 330 L700 376 L470 384 Z', '#d6c27c'],
      ['M640 330 L960 330 L980 380 L700 376 Z', '#93a96c'],
      ['M960 330 L1400 330 L1400 374 L980 380 Z', '#c2b974'],
      ['M980 380 L1400 374 L1400 440 L960 430 Z', '#8ca564'],
      ['M0 404 L250 392 L300 452 L0 474 Z', '#8fa968'],
      ['M250 392 L470 384 L560 440 L300 452 Z', '#b9ba70'],
      ['M470 384 L700 376 L800 430 L560 440 Z', '#8ca564'],
      ['M700 376 L980 380 L960 430 L800 430 Z', '#c4b970'],
      ['M0 474 L300 452 L380 540 L0 560 Z', '#a9b66c'],
      ['M300 452 L560 440 L660 530 L380 540 Z', '#94ab64'],
      ['M560 440 L960 430 L1400 440 L1400 560 L660 530 Z', '#a5b068'],
    ] as const)
      shape(ctx, d, colour, 1.6, '#6f8757');
    // White roads.
    line(
      ctx,
      'M-10 436 C90 418 150 430 230 414 C330 396 380 424 470 408 C600 384 640 352 760 344',
      7,
      '#f1e6c8',
    );
    line(ctx, 'M300 404 C320 440 270 470 300 500 C330 530 290 560 250 590', 8, '#f1e6c8');
    // Orchards in rows.
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 6; i++) bush(ctx, 96 + i * 20 + row * 7, 380 + row * 13, 6.5, '#7f9a55', '#5f7d48');
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 5; i++) bush(ctx, 560 + i * 22 + row * 8, 404 + row * 14, 7, '#7f9a55', '#5f7d48');
    for (const [x, y, r] of [
      [40, 446, 11],
      [62, 450, 9],
      [480, 452, 12],
      [505, 456, 10],
      [690, 392, 9],
      [725, 398, 11],
      [400, 368, 8],
      [520, 362, 7],
      [205, 500, 13],
      [180, 505, 10],
    ] as const)
      bush(ctx, x, y, r, '#7d9657', '#587446');
  });
  // The village with its church.
  shape(ctx, 'M352 420 L352 356 L380 356 L380 420 Z', '#e6dcc0', 1, BROWN);
  shape(ctx, 'M350 356 l5 -7 l5 7 l5 -7 l5 7 l5 -7 l7 7 Z', '#e6dcc0', 1, BROWN);
  shape(ctx, 'M380 420 L380 392 L390 378 L436 378 L436 420 Z', '#dcd0b0', 1, BROWN);
  shape(ctx, 'M378 392 L390 374 L440 374 L436 392 Z', '#9b7a5e', 1, BROWN);
  shape(ctx, 'M362 382 l0 -10 q4 -6 8 0 l0 10 Z', '#6d5c4e', 0);
  for (const [x, y, w, roof] of [
    [214, 424, 34, '#b98a5a'],
    [256, 416, 30, '#a8745a'],
    [292, 428, 36, '#c49a62'],
    [334, 440, 30, '#a8745a'],
    [398, 440, 36, '#c49a62'],
    [444, 426, 32, '#b98a5a'],
    [246, 444, 32, '#b98a5a'],
    [372, 458, 32, '#b07c58'],
    [474, 440, 28, '#a8745a'],
  ] as const)
    house(ctx, x, y, w, roof);
  bush(ctx, 326, 424, 10, '#7d9657', '#587446');
  bush(ctx, 440, 446, 10, '#7d9657', '#587446');
};

/** The hill itself, on which everything stands. */
const HILL =
  'M0 560 C90 536 190 530 300 556 C420 584 520 566 640 536 C800 496 960 470 1120 452 C1240 438 1300 400 1380 340 C1440 296 1520 268 1620 262 C1740 256 1840 266 1920 280 L1920 1080 L0 1080 Z';

const hill: Paint = (ctx) => {
  flat(ctx, HILL, [300, 480, '#a8b45c'], [1500, 1080, '#5f7a42']);
  inside(ctx, HILL, () => {
    // Waves of the ground: light on the side of the sun, and long blue shadows behind them.
    flat(
      ctx,
      'M0 640 C200 610 420 650 640 626 C860 600 1000 560 1160 546 C1300 536 1420 560 1560 640 L1560 720 C1300 690 900 740 640 740 C400 742 160 700 0 716 Z',
      [300, 560, '#bfc06a'],
      [1500, 700, '#7f9550'],
    );
    flat(
      ctx,
      'M0 716 C160 700 400 742 640 740 C900 740 1300 690 1920 700 L1920 1080 L0 1080 Z',
      [200, 720, '#a3b058'],
      [1700, 1080, '#4f6b3c'],
    );
    flat(
      ctx,
      'M0 890 C300 860 620 900 960 890 C1320 880 1640 900 1920 880 L1920 1080 L0 1080 Z',
      [200, 880, '#7f9548'],
      [1700, 1080, '#3f5a34'],
    );
  });
  line(
    ctx,
    'M0 560 C90 536 190 530 300 556 C420 584 520 566 640 536 C800 496 960 470 1120 452 C1240 438 1300 400 1380 340 C1440 296 1520 268 1620 262 C1740 256 1840 266 1920 280',
    2.4,
    '#5d6a3c',
  );
};

const junipers: Paint = (ctx) => {
  // Dark and pointed, against the evening sky.
  for (const [x, y, h] of [
    [1330, 372, 78],
    [1362, 352, 104],
    [1398, 326, 74],
    [1476, 288, 62],
    [1503, 282, 88],
    [1880, 276, 92],
    [1906, 280, 70],
    [1050, 462, 36],
    [1072, 458, 48],
  ] as const) {
    const w = h * 0.2;
    const d = `M${x} ${y - h} C${x + w * 0.9} ${y - h * 0.6} ${x + w * 1.4} ${y - h * 0.2} ${x + w} ${y + 4} L${x - w} ${y + 4} C${x - w * 1.4} ${y - h * 0.2} ${x - w * 0.9} ${y - h * 0.6} ${x} ${y - h} Z`;
    shape(ctx, d, '#5d7350', 0);
    inside(ctx, d, () =>
      shape(
        ctx,
        `M${x} ${y - h} L${x + w * 2} ${y - h} L${x + w * 2} ${y + 8} L${x + w * 0.1} ${y + 8} Z`,
        '#3c5142',
        0,
      ),
    );
    line(ctx, d, 1.6, '#33413a');
  }
};

/** A cave in a bank of chalk, with grass hanging over it. */
const cave: Paint = (ctx) => {
  const chalk =
    'M1500 640 C1490 560 1500 470 1540 400 C1580 340 1650 310 1720 312 C1800 314 1860 356 1890 420 C1915 480 1920 560 1920 660 Z';
  flat(ctx, chalk, [1500, 400, '#ece0c0'], [1920, 640, '#b9ac94']);
  inside(ctx, chalk, () => {
    for (const d of [
      'M1500 470 C1540 462 1550 480 1590 470',
      'M1506 540 C1530 530 1552 548 1574 540',
      'M1500 600 C1524 590 1548 606 1570 598',
      'M1838 420 C1860 412 1880 428 1910 420',
      'M1862 500 C1880 492 1896 508 1920 500',
      'M1868 580 C1884 572 1900 588 1920 580',
    ])
      line(ctx, d, 2.4, '#a3947a');
  });
  line(
    ctx,
    'M1500 640 C1490 560 1500 470 1540 400 C1580 340 1650 310 1720 312 C1800 314 1860 356 1890 420 C1915 480 1920 560 1920 660',
    2.6,
    BROWN,
  );
  const mouth =
    'M1572 660 C1562 560 1584 460 1632 410 C1680 364 1766 362 1808 412 C1850 466 1866 560 1858 660 Z';
  flat(ctx, mouth, [1580, 420, '#4a3f48'], [1800, 600, '#241f2b']);
  line(ctx, mouth, 2.8, BROWN);
  // Grass and ivy over the edge.
  const roll = dice(11);
  for (let i = 0; i < 46; i++) {
    const t = i / 45;
    const x = 1530 + t * 372;
    const y = 404 - Math.sin(t * Math.PI) * 98 + (t > 0.6 ? (t - 0.6) * 90 : 0);
    const h = 16 + roll() * 26;
    line(
      ctx,
      `M${x} ${y - 6} q${-4 + roll() * 8} ${h * 0.6} ${-6 + roll() * 10} ${h}`,
      4,
      i % 3 ? '#7f9550' : '#5f7a42',
    );
  }
};

/** The cottage half-way down, with a light in the window: the way home. */
const cottage: Paint = (ctx) => {
  bush(ctx, 34, 620, 38, '#7f9550', '#566f41', 1.6);
  shape(ctx, 'M52 640 L52 586 L190 586 L190 640 Z', '#f0e2be', 2.2, BROWN);
  const thatch = 'M38 592 C46 556 62 528 80 520 L166 520 C186 530 200 560 206 592 C160 600 84 600 38 592 Z';
  flat(ctx, thatch, [60, 520, '#d9b469'], [200, 600, '#a88448']);
  line(ctx, thatch, 2.2, BROWN);
  for (let i = 0; i < 8; i++) line(ctx, `M${62 + i * 17} 534 l${-6 + i * 1.6} 44`, 1.3, '#94743c');
  shape(ctx, 'M142 528 L142 490 L164 490 L164 530 Z', '#a77a5c', 2, BROWN);
  line(ctx, 'M153 484 c-10 -18 12 -30 2 -52 c-8 -16 8 -26 2 -40', 5, 'rgb(250 246 236 / 70%)');
  shape(ctx, 'M74 624 l0 -24 l26 0 l0 24 Z', '#f9cf62', 1.8, BROWN);
  line(ctx, 'M87 600 l0 24 M74 612 l26 0', 1.4, BROWN);
  shape(ctx, 'M122 640 l0 -40 l24 0 l0 40 Z', '#6b7f74', 1.8, BROWN);
  bush(ctx, 206, 642, 22, '#8a9f55', '#5c7544', 1.6);
};

/** Paths of chalk: one to the cottage, and one that goes down to the village. */
const paths: Paint = (ctx) => {
  const chalk = '#eee2c2';
  shape(
    ctx,
    'M126 642 C130 668 150 690 210 706 C330 738 470 744 560 770 C640 792 740 818 884 838 C760 850 620 826 520 800 C420 776 280 770 180 734 C120 712 108 676 114 642 Z',
    chalk,
    2,
    '#a89a72',
  );
  shape(
    ctx,
    'M430 780 C330 790 200 800 110 846 C60 872 20 900 0 916 L0 990 C40 946 110 900 190 868 C300 826 420 822 520 812 Z',
    chalk,
    2,
    '#a89a72',
  );
  // A post that points the way.
  shape(ctx, 'M205 846 L205 716 L217 716 L217 846 Z', '#8a6a48', 2.2, BROWN);
  shape(ctx, 'M224 724 L150 730 L132 746 L152 760 L224 752 Z', '#c4a26c', 2.2, BROWN);
};

function sheep(ctx: Ctx, x: number, y: number, by: number, faces: 1 | -1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(by * faces, by);
  shape(ctx, 'M-46 4 C-20 14 40 14 62 6 L90 14 L-20 14 Z', 'rgb(60 78 62 / 45%)', 0);
  const wool =
    'M-44 0 C-58 -8 -54 -26 -42 -28 C-42 -42 -24 -48 -14 -42 C-6 -52 14 -52 20 -42 C34 -46 44 -34 40 -24 C52 -16 46 2 34 2 C20 8 -30 8 -44 0 Z';
  shape(ctx, wool, '#f3ead0', 0);
  inside(ctx, wool, () => shape(ctx, 'M60 -60 C30 -30 0 -14 -60 -6 L-60 20 L60 20 Z', '#cdbf9e', 0));
  line(ctx, wool, 2.2, BROWN);
  line(ctx, 'M-26 -26 q8 8 16 0 M-2 -30 q8 8 16 0 M-14 -12 q8 8 16 0 M14 -14 q8 8 14 0', 1.6, '#a39474');
  shape(
    ctx,
    'M30 -36 C40 -48 58 -44 60 -32 C64 -22 58 -14 50 -14 C40 -14 30 -24 30 -36 Z',
    '#4e4540',
    2,
    BROWN,
  );
  shape(ctx, 'M32 -36 C24 -40 18 -36 20 -30 C26 -28 30 -30 34 -32 Z', '#4e4540', 1.6, BROWN);
  ctx.fillStyle = '#f6efdc';
  ctx.beginPath();
  ctx.arc(47, -33, 2.4, 0, 7);
  ctx.fill();
  ctx.restore();
}

/** They have sat down in a half circle, as for a reading, and look up the hill. */
const flock: Paint = (ctx) => {
  for (const [x, y, by] of [
    [300, 604, 0.62],
    [362, 598, 0.62],
    [424, 606, 0.66],
    [262, 630, 0.74],
    [474, 632, 0.78],
    [286, 668, 0.86],
    [370, 690, 0.94],
    [462, 678, 0.9],
  ] as const)
    sheep(ctx, x, y, by, 1);
};

const stone: Paint = (ctx) => {
  ctx.translate(-24, 0);
  shape(ctx, 'M590 706 C660 734 860 738 960 716 L880 690 Z', 'rgb(58 78 66 / 50%)', 0);
  const side = 'M588 614 C584 660 596 694 612 704 C680 722 800 720 842 702 C856 680 856 640 850 608 Z';
  flat(ctx, side, [590, 640, '#c9bda0'], [850, 700, '#7f7a78']);
  line(ctx, side, 2.6, BROWN);
  shape(
    ctx,
    'M588 616 C592 594 640 582 720 580 C800 578 848 590 850 608 C846 628 780 636 712 636 C640 636 592 632 588 616 Z',
    '#ddd2b2',
    2.6,
    BROWN,
  );
  line(
    ctx,
    'M640 640 C646 664 638 684 650 704 M744 640 C738 660 752 680 744 710 M806 634 l10 30',
    2,
    '#6d665f',
  );
  line(ctx, 'M640 604 q20 8 44 4 M740 598 q24 8 52 2', 1.8, '#a89d80');
  for (const [x, y] of [
    [606, 694],
    [828, 696],
    [700, 712],
  ] as const)
    bush(ctx, x, y + 8, 15, '#8fa354', '#5f7a42');
};

function tuft(ctx: Ctx, x: number, y: number, h: number, colour: string, width = 2.2): void {
  line(
    ctx,
    `M${x} ${y} q${-h * 0.1} ${-h * 0.6} ${-h * 0.4} ${-h} M${x + 3} ${y} q0 ${-h * 0.6} ${h * 0.08} ${-h * 1.15} M${x + 6} ${y} q${h * 0.12} ${-h * 0.5} ${h * 0.45} ${-h * 0.9}`,
    width,
    colour,
  );
}

const grass: Paint = (ctx) => {
  const roll = dice(29);
  for (let i = 0; i < 260; i++) {
    const [x, t] = [roll() * 1920, roll()];
    const y = 660 + t * 400;
    if (x < 560 && y > 700 && y < 960) continue;
    if (x > 1480 && y < 690) continue;
    tuft(ctx, x, y, 9 + t * 20, roll() > 0.5 ? '#c3c673' : '#56703d', 1.4 + t * 1.6);
  }
};

/** The clover in front of him. White and pale pink, so that nothing here is red. */
const clover: Paint = (ctx) => {
  const patch =
    'M900 806 C980 770 1120 780 1240 776 C1330 774 1400 796 1396 826 C1390 866 1260 880 1130 878 C1000 878 890 852 900 806 Z';
  flat(ctx, patch, [900, 780, '#8fae5a'], [1390, 870, '#557a45']);
  const roll = dice(5);
  inside(ctx, patch, () => {
    for (let i = 0; i < 230; i++) {
      const [x, y] = [890 + roll() * 510, 776 + roll() * 104];
      ctx.fillStyle = roll() > 0.5 ? '#a9c46e' : '#4d7340';
      for (const [dx, dy] of [
        [-5, 0],
        [5, 0],
        [0, -6],
      ] as const) {
        ctx.beginPath();
        ctx.ellipse(x + dx, y + dy, 5, 4.2, 0, 0, 7);
        ctx.fill();
      }
    }
  });
  for (let i = 0; i < 46; i++) {
    const [x, y] = [916 + roll() * 460, 784 + roll() * 84];
    line(ctx, `M${x} ${y + 14} l0 -10`, 2, '#5b7d45');
    shape(
      ctx,
      `M${x - 7} ${y + 2} C${x - 9} ${y - 10} ${x + 9} ${y - 10} ${x + 7} ${y + 2} C${x + 4} ${y + 6} ${x - 4} ${y + 6} ${x - 7} ${y + 2} Z`,
      i % 3 ? '#f6efe0' : '#ecc7cc',
      1.2,
      '#8b7a70',
    );
  }
};

/** Tall grass at the lower edge, dark against the light behind it. */
const front: Paint = (ctx) => {
  const roll = dice(83);
  for (let i = 0; i < 120; i++) {
    const side = roll() > 0.5;
    const x = side ? 1380 + roll() * 560 : roll() * 420 - 10;
    const far = side ? (x - 1380) / 540 : 1 - x / 420;
    tuft(ctx, x, 1090, 40 + 90 * far * roll() + 20, roll() > 0.4 ? '#3f5a34' : '#6b8444', 3.2);
  }
  for (const [x, h] of [
    [40, 130],
    [96, 96],
    [150, 74],
    [1800, 120],
    [1856, 150],
    [1746, 84],
  ] as const) {
    line(ctx, `M${x} 1080 q6 ${-h * 0.6} ${h * 0.06} ${-h}`, 3, '#56703d');
    const [cx, cy] = [x + h * 0.06, 1080 - h];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      shape(
        ctx,
        `M${cx} ${cy} q${Math.cos(a) * 12 - 4} ${Math.sin(a) * 12 - 4} ${Math.cos(a) * 15} ${Math.sin(a) * 15} q${-Math.cos(a) * 4 + 5} ${-Math.sin(a) * 4 + 5} ${-Math.cos(a) * 15} ${-Math.sin(a) * 15} Z`,
        '#f8f2df',
        1.2,
        INK,
      );
    }
    ctx.fillStyle = '#e8b63f';
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, 7);
    ctx.fill();
  }
};

export const downsInTheEvening = (flatColours = false): Paint[] => [
  () => {
    even = flatColours;
  },
  sky,
  moon,
  vale,
  hill,
  junipers,
  cave,
  paths,
  cottage,
  flock,
  stone,
  grass,
  clover,
  front,
];

/** The pot of the supper, empty and washed, with its lid and its cloth beside it. */
export const pot: Paint = (ctx) => {
  shape(ctx, 'M936 812 C980 828 1060 826 1100 806 L1060 796 Z', 'rgb(58 78 66 / 45%)', 0);
  // The cloth it was carried in.
  shape(
    ctx,
    'M906 806 C924 790 952 792 966 800 C990 806 1000 816 984 822 C956 832 916 828 906 806 Z',
    '#dfe3e0',
    2.2,
    BROWN,
  );
  line(ctx, 'M920 802 l44 20 M934 796 l46 18 M930 824 l22 -26 M956 824 l16 -20', 1.8, '#7f97ab');
  const all = 'M968 744 C962 780 968 808 984 816 C1006 824 1038 824 1056 816 C1072 806 1076 778 1070 744 Z';
  flat(ctx, all, [966, 760, '#8a7f74'], [1074, 800, '#4a4448']);
  line(ctx, all, 2.8, INK);
  shape(
    ctx,
    'M964 742 C966 730 992 724 1020 724 C1048 724 1072 730 1074 742 C1072 754 1046 758 1020 758 C992 758 966 754 964 742 Z',
    '#a89c8c',
    2.8,
    INK,
  );
  shape(
    ctx,
    'M976 743 C980 735 998 732 1020 732 C1042 732 1060 735 1063 743 C1058 750 1040 752 1020 752 C998 752 980 750 976 743 Z',
    '#39333a',
    2,
    INK,
  );
  line(ctx, 'M966 748 C950 700 1088 700 1072 748', 4.4, '#57504f');
  // The lid leans against it.
  shape(
    ctx,
    'M1066 816 C1062 790 1076 768 1090 768 C1106 768 1112 792 1106 816 C1098 824 1074 824 1066 816 Z',
    '#8a7f74',
    2.6,
    INK,
  );
  shape(ctx, 'M1086 792 a5 5 0 1 0 0.1 0 Z', '#c9bda0', 2, INK);
};
