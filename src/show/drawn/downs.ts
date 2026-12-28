import type { Paint } from '../../engine/view/picture';
import { BROWN, bush, type Ctx, dice, flat, INK, inside, line, lit, shape, softly } from './pen';

/**
 * The hill in the evening, drawn to be painted over. The faces of whoever talks are above y 548, because the answers lie
 * below that in the smallest window. Everything that can be clicked stands apart from the rest: the moon, the vale, the
 * cottage, the sheep, the stone, the cave, the clover, and the two paths.
 */

const sky: Paint = (ctx) => {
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
  // Long thin evening clouds, lit from below.
  softly(ctx, 5, () => {
    for (const [x, y, w, h, colour] of [
      [230, 92, 420, 15, '#f7dcae'],
      [330, 118, 330, 11, '#eebd8c'],
      [180, 134, 210, 8, '#f7dcae'],
      [600, 172, 430, 13, '#f3cf9f'],
      [540, 200, 300, 9, '#e9b48c'],
      [20, 190, 260, 10, '#fbe3ac'],
      [1010, 70, 320, 12, '#cfc3c4'],
      [1090, 92, 200, 8, '#d8c0b8'],
      [1610, 110, 290, 11, '#a9a9bf'],
    ] as const)
      for (const [dx, dy, dw] of [
        [0, 0, 1],
        [0.14, -0.8, 0.5],
        [0.45, 0.7, 0.6],
      ] as const) {
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.ellipse(x + w * (dx + dw / 2), y + h * dy, (w * dw) / 2, h * 0.7, 0, 0, 7);
        ctx.fill();
      }
  });
};

const moon: Paint = (ctx) => {
  const halo = ctx.createRadialGradient(1440, 168, 60, 1440, 168, 170);
  halo.addColorStop(0, 'rgb(250 244 220 / 55%)');
  halo.addColorStop(1, 'rgb(250 244 220 / 0%)');
  ctx.fillStyle = halo;
  ctx.fillRect(1260, 0, 360, 360);
  ctx.fillStyle = '#fbf6e2';
  ctx.beginPath();
  ctx.arc(1440, 168, 70, 0, 7);
  ctx.fill();
  softly(ctx, 7, () => {
    ctx.fillStyle = 'rgb(206 204 206 / 60%)';
    for (const [x, y, w, h] of [
      [1418, 150, 26, 16],
      [1456, 180, 24, 20],
      [1430, 200, 18, 9],
    ] as const) {
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, 0.4, 0, 7);
      ctx.fill();
    }
  });
};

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
    'M0 318 C140 292 300 300 430 280 C560 262 700 300 860 292 C1000 286 1150 300 1300 290 C1400 286 1500 292 1600 290 L1600 560 L0 560 Z',
    [0, 270, '#a9b0a8'],
    [0, 400, '#c0bb98'],
  );
  flat(
    ctx,
    'M0 346 C160 326 330 340 480 322 C620 306 780 332 1000 326 C1120 322 1300 332 1600 326 L1600 620 L0 620 Z',
    [0, 320, '#93a58c'],
    [0, 620, '#a9b178'],
  );
  const fields =
    'M0 358 C200 342 380 352 560 340 C700 334 800 346 960 344 C1080 340 1300 350 1600 346 L1600 640 L0 640 Z';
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
    'M1452 668 C1448 620 1476 590 1470 540 C1466 490 1502 470 1508 424 C1516 384 1562 372 1586 340 C1622 306 1690 316 1738 304 C1794 300 1826 332 1868 344 C1896 372 1904 420 1920 440 L1920 680 Z';
  flat(ctx, chalk, [1500, 400, '#ece0c0'], [1920, 640, '#b9ac94']);
  inside(ctx, chalk, () => {
    // Broken and weathered, and not built by anybody.
    for (const d of [
      'M1476 560 l26 -18 l-4 -30 M1512 640 l-10 -34 l22 -28 l-6 -34 M1530 470 l20 16 l-8 32 l16 24',
      'M1560 392 l18 22 l-10 30 M1850 380 l-14 26 l20 24 l-6 30 M1884 470 l-14 30 l18 34 l-8 40 M1902 600 l-20 22',
    ])
      line(ctx, d, 2.2, '#a3947a');
    for (const d of [
      'M1470 540 l34 -30 l10 46 l-24 40 Z',
      'M1540 420 l30 -30 l14 24 l-30 40 Z',
      'M1862 420 l30 -10 l6 60 l-24 10 Z',
    ])
      shape(ctx, d, '#cfc2a4', 0);
  });
  line(
    ctx,
    'M1452 668 C1448 620 1476 590 1470 540 C1466 490 1502 470 1508 424 C1516 384 1562 372 1586 340 C1622 306 1690 316 1738 304 C1794 300 1826 332 1868 344 C1896 372 1904 420 1920 440',
    2.6,
    BROWN,
  );
  // Wide below, crooked, and higher on one side.
  const mouth =
    'M1540 676 C1548 640 1574 620 1572 574 C1570 530 1600 512 1610 470 C1620 424 1668 420 1700 392 C1736 372 1776 392 1800 420 C1836 446 1826 500 1850 540 C1868 580 1856 630 1884 680 Z';
  flat(ctx, mouth, [1580, 420, '#4a3f48'], [1800, 600, '#241f2b']);
  line(ctx, mouth, 2.8, BROWN);
  // Grass and ivy over the edge.
  const roll = dice(11);
  for (let i = 0; i < 46; i++) {
    const t = i / 45;
    const x = 1512 + t * 390;
    const y = 420 - Math.sin(Math.min(t * 1.25, 1) * Math.PI * 0.5) * 112 + (t > 0.75 ? (t - 0.75) * 230 : 0);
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
  // The one from the cottage meets the one from the village, and together they lose themselves in the grass.
  const chalk =
    'M126 642 C130 668 150 690 210 708 C310 736 400 748 470 766 C590 786 700 806 846 822 C730 836 640 824 560 812 C440 806 330 824 230 856 C130 892 50 946 0 1000 L0 916 C20 900 60 872 110 846 C190 806 280 794 372 786 C300 776 230 756 180 734 C120 712 108 676 114 642 Z';
  shape(ctx, chalk, '#eee2c2', 2, '#a89a72');
  for (const d of ['M60 900 q60 -44 140 -62', 'M300 800 q90 -14 180 -10', 'M200 716 q70 26 150 34'])
    line(ctx, d, 2, '#cdbf98');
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
  shape(ctx, 'M556 704 C640 742 850 742 940 716 L850 688 Z', 'rgb(58 78 66 / 50%)', 0);
  // An old slab that lies crooked, as high as a table and nearly flat on top.
  const side =
    'M560 622 L574 604 L604 640 L682 648 L742 636 L812 640 L836 604 C846 630 834 656 842 684 C828 704 800 700 780 712 C730 706 700 722 650 714 C610 716 588 700 566 698 C552 676 566 650 560 622 Z';
  flat(ctx, side, [570, 640, '#c9bda0'], [840, 700, '#7f7a78']);
  line(ctx, side, 2.6, BROWN);
  const top =
    'M560 620 C566 604 590 604 606 592 C640 588 664 574 706 580 C744 570 776 584 802 582 C826 588 830 600 838 606 C832 626 812 630 800 642 C762 636 740 646 700 650 C664 652 640 640 610 644 C590 634 566 634 560 620 Z';
  shape(ctx, top, '#ddd2b2', 2.6, BROWN);
  line(
    ctx,
    'M622 646 l8 30 l-10 34 M716 650 l-12 26 l10 36 M790 644 l10 20 l-6 40 M574 640 l12 30',
    2,
    '#6d665f',
  );
  line(ctx, 'M640 606 l26 8 l18 -8 M736 604 l30 10 l12 14 M600 616 l14 8', 1.8, '#a89d80');
  for (const [x, y, w] of [
    [690, 622, 20],
    [768, 598, 14],
    [630, 684, 16],
  ] as const) {
    ctx.fillStyle = 'rgb(172 170 104 / 80%)';
    ctx.beginPath();
    ctx.ellipse(x, y, w, w * 0.45, 0.2, 0, 7);
    ctx.fill();
  }
  for (const [x, y] of [
    [580, 700],
    [806, 706],
    [684, 722],
  ] as const)
    bush(ctx, x, y, 13, '#8fa354', '#5f7a42');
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

/** The clover in front of him. White and pale pink, so that nothing here is red. It grows thinner to all sides: a patch
 * with a line round it is painted as a flower bed. */
const clover: Paint = (ctx) => {
  const roll = dice(5);
  /** Mostly near the middle, and in three clumps that run into each other. */
  const somewhere = (wide: number): [x: number, y: number] => {
    const [cx, cy, w, h] = [
      [1035, 822, 190, 50],
      [1240, 812, 210, 44],
      [1150, 846, 240, 40],
    ][Math.floor(roll() * 3)] as [number, number, number, number];
    const [turn, far] = [roll() * 7, roll() ** 0.7 * wide];
    return [cx + Math.cos(turn) * w * far, cy + Math.sin(turn) * h * far];
  };
  const leaves = Array.from({ length: 620 }, () => somewhere(1)).sort((a, b) => a[1] - b[1]);
  for (const [x, y] of leaves) {
    ctx.fillStyle = ['#a9c46e', '#7f9f55', '#64894a', '#4d7340'][Math.floor(roll() * 4)] as string;
    for (const [dx, dy] of [
      [-6, 0],
      [6, 0],
      [0, -7],
    ] as const) {
      ctx.beginPath();
      ctx.ellipse(x + dx, y + dy, 6.4, 5, 0, 0, 7);
      ctx.fill();
    }
  }
  const flowers = Array.from({ length: 64 }, () => somewhere(1.12)).sort((a, b) => a[1] - b[1]);
  flowers.forEach(([x, y], i) => {
    line(ctx, `M${x} ${y + 14} l0 -10`, 2, '#5b7d45');
    shape(
      ctx,
      `M${x - 7} ${y + 2} C${x - 9} ${y - 10} ${x + 9} ${y - 10} ${x + 7} ${y + 2} C${x + 4} ${y + 6} ${x - 4} ${y + 6} ${x - 7} ${y + 2} Z`,
      i % 3 ? '#f6efe0' : '#ecc7cc',
      1.2,
      '#8b7a70',
    );
  });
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

/** The sky of a day: blue above, pale over the far hills, and soft white clouds. */
const daySky =
  (above: string, below: string, clouds: [x: number, y: number, w: number, h: number][]): Paint =>
  (ctx) => {
    const up = ctx.createLinearGradient(0, 0, 0, 360);
    up.addColorStop(0, above);
    up.addColorStop(1, below);
    ctx.fillStyle = up;
    ctx.fillRect(0, 0, 1920, 620);
    softly(ctx, 7, () => {
      const roll = dice(41);
      for (const [x, y, w, h] of clouds) {
        for (let i = 0; i < 16; i++) {
          const t = i / 15;
          const r = h * (0.35 + 0.65 * Math.sin(Math.PI * t)) * (0.7 + 0.5 * roll());
          ctx.fillStyle = i % 4 === 3 ? '#e3e6e6' : '#fdfaf0';
          ctx.beginPath();
          ctx.ellipse(x + w * t, y - r * 0.45 * roll(), r * 1.5, r * 0.8, 0, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = 'rgb(196 206 214 / 55%)';
        ctx.beginPath();
        ctx.ellipse(x + w * 0.52, y + h * 0.55, w * 0.44, h * 0.22, 0, 0, 7);
        ctx.fill();
      }
    });
  };

/** Rooks, far away. They go over in the evening, and by day they only go about. */
const rooks: Paint = (ctx) => {
  for (const [x, y, w] of [
    [1010, 128, 15],
    [1046, 108, 12],
    [1078, 134, 14],
    [980, 96, 11],
    [1116, 112, 10],
  ] as const)
    line(ctx, `M${x - w} ${y - 5} q${w * 0.55} -7 ${w} 4 q${w * 0.45} -11 ${w} -5`, 2.6, '#3b3a44');
};

/** Everything but the sky. The sheep sit somewhere else when the people come. */
const ground = (sheep: boolean): Paint[] => [
  vale,
  hill,
  junipers,
  cave,
  paths,
  cottage,
  ...(sheep ? [flock] : []),
  stone,
  grass,
  clover,
  front,
];

const MORNING = 'hue-rotate(22deg) saturate(0.98) brightness(1.12)';

/** The first evening, and the last one before the fight. */
export const downsInTheEvening = (): Paint[] => [sky, moon, ...ground(true)];

/** The afternoons in between: warm, and blue above. */
export const downsByDay = (): Paint[] => [
  daySky('#6f9fc4', '#e9ead2', [
    [150, 190, 420, 44],
    [640, 96, 300, 32],
    [1180, 120, 380, 40],
    [1660, 210, 260, 34],
  ]),
  rooks,
  lit('hue-rotate(10deg) saturate(1.12) brightness(1.05)', ground(true)),
];

/**
 * The hill round the right half of the cave. In the first round of the fight he lies inside, so this is in front of him, and
 * his nose comes out past the other half.
 */
export const bank: Paint = lit(MORNING, [
  (ctx) =>
    inside(
      ctx,
      'M1640 414 C1664 410 1680 402 1700 392 C1736 372 1776 392 1800 420 C1836 446 1826 500 1850 540 C1868 580 1856 630 1884 680 L1888 712 L1930 712 L1930 250 L1640 290 Z',
      () => {
        for (const paint of [hill, junipers, cave]) {
          ctx.save();
          paint(ctx);
          ctx.restore();
        }
      },
    ),
]);

/** The morning of the fight: so clear that one sees everything, which is what the people complain about. */
export const downsInTheMorning = (): Paint[] => [
  daySky('#8fb9d2', '#f6f1df', [[1240, 74, 330, 18]]),
  lit(MORNING, ground(false)),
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
