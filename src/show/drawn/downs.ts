import type { Paint } from '../../engine/view/picture';
import { BROWN, bush, type Ctx, dice, flat, INK, inside, line, lit, shape, smokeFrom, softly } from './pen';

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

/** As large as the sun over there, and as in the night over the village: in the sky the two are the same size. */
const moon: Paint = (ctx) => {
  const halo = ctx.createRadialGradient(1440, 158, 40, 1440, 158, 130);
  halo.addColorStop(0, 'rgb(250 244 220 / 55%)');
  halo.addColorStop(1, 'rgb(250 244 220 / 0%)');
  ctx.fillStyle = halo;
  ctx.fillRect(1300, 18, 280, 280);
  ctx.fillStyle = '#fbf6e2';
  ctx.beginPath();
  ctx.arc(1440, 158, 46, 0, 7);
  ctx.fill();
  softly(ctx, 5, () => {
    ctx.fillStyle = 'rgb(206 204 206 / 60%)';
    for (const [x, y, w, h] of [
      [1426, 146, 17, 11],
      [1451, 166, 16, 13],
      [1433, 179, 12, 6],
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
    'M-20 358 C200 342 380 352 560 340 C700 334 800 346 960 344 C1080 340 1300 350 1600 346 L1600 640 L-20 640 Z';
  inside(ctx, fields, () => {
    for (const [d, colour] of [
      ['M-20 350 L210 340 L250 392 L-20 405 Z', '#c9ba74'],
      ['M210 340 L400 336 L470 384 L250 392 Z', '#9fb274'],
      ['M400 336 L640 330 L700 376 L470 384 Z', '#d6c27c'],
      ['M640 330 L960 330 L980 380 L700 376 Z', '#93a96c'],
      ['M960 330 L1400 330 L1400 374 L980 380 Z', '#c2b974'],
      ['M980 380 L1400 374 L1400 440 L960 430 Z', '#8ca564'],
      ['M-20 405 L250 392 L300 452 L-20 476 Z', '#8fa968'],
      ['M250 392 L470 384 L560 440 L300 452 Z', '#b9ba70'],
      ['M470 384 L700 376 L800 430 L560 440 Z', '#8ca564'],
      ['M700 376 L980 380 L960 430 L800 430 Z', '#c4b970'],
      ['M-20 476 L300 452 L380 540 L-20 562 Z', '#a9b66c'],
      ['M300 452 L560 440 L660 530 L380 540 Z', '#94ab64'],
      ['M560 440 L960 430 L1400 440 L1400 560 L660 530 Z', '#a5b068'],
    ] as const)
      shape(ctx, d, colour, 1.6, '#6f8757');
    // White roads. The one to the hills gets narrower and is gone behind a field.
    line(ctx, 'M-10 436 C90 418 150 430 230 414 C330 396 380 424 470 408', 7, '#f1e6c8');
    line(ctx, 'M470 408 C540 395 580 380 624 367', 5, '#f1e6c8');
    line(ctx, 'M624 367 C680 352 740 346 806 341', 2.4, '#f1e6c8');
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
  // Three of them have a fire. It is thin and soft: white lines are roads.
  for (const [x, y, seed] of [
    [315, 387, 4],
    [422, 399, 9],
    [492, 407, 6],
  ] as const)
    smokeFrom(ctx, x, y, 46, 13, seed);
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
      'M0 640 C200 610 420 650 640 626 C860 600 1000 560 1160 546 C1300 536 1420 560 1560 640 C1660 690 1800 696 1940 694 L1940 730 C1300 690 900 740 640 740 C400 742 160 700 0 716 Z',
      [300, 560, '#bfc06a'],
      [1500, 700, '#7f9550'],
    );
    flat(
      ctx,
      'M0 716 C160 700 400 742 640 740 C900 740 1300 690 1920 700 L1920 1080 L0 1080 Z',
      [200, 720, '#a9b45c'],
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

/** A juniper: dense, pointed and never the same on both sides, with its foot in the grass. */
function juniper(ctx: Ctx, x: number, y: number, h: number, seed: number): void {
  const roll = dice(seed);
  const [lean, wide] = [(roll() - 0.5) * h * 0.16, h * (0.2 + roll() * 0.1)];
  const tufts = Array.from({ length: 26 }, (_, i) => {
    const t = i / 25;
    // Widest a little above the ground, and two or three points at the top.
    const half = wide * Math.min(1, 0.62 + t * 2) * (1 - t) ** 0.62;
    const side = (roll() * 2 - 1) * half;
    return [x + side + lean * t, y - h * 0.07 - h * 0.9 * t, h * (0.085 + 0.06 * (1 - t)), roll()] as const;
  });
  const one = ([tx, ty, r, turn]: readonly [number, number, number, number], by = 1) => {
    ctx.beginPath();
    ctx.ellipse(tx, ty, r * 0.72 * by, r * 1.35 * by, (turn - 0.5) * 0.7, 0, 7);
    ctx.fill();
  };
  ctx.fillStyle = 'rgb(52 66 44 / 45%)';
  ctx.beginPath();
  ctx.ellipse(x + h * 0.14, y + 1, wide * 1.5, h * 0.05, 0.05, 0, 7);
  ctx.fill();
  // First all of them a little larger and dark, so that there is a line round the whole and none inside.
  ctx.fillStyle = '#33413a';
  for (const tuft of tufts) one(tuft, 1 + 3 / tuft[2]);
  for (const tuft of tufts) {
    ctx.fillStyle = tuft[0] < x + lean * 0.5 - wide * 0.1 ? '#66805a' : tuft[3] > 0.5 ? '#4d6650' : '#435a48';
    one(tuft);
  }
  for (let i = 0; i < h / 7; i++) {
    const gx = x + (roll() * 2 - 1) * wide * 1.1;
    line(ctx, `M${gx} ${y + 5} q-1 -5 ${-3 + roll() * 6} ${-7 - roll() * 5}`, 1.8, '#7f9550');
  }
}

const junipers: Paint = (ctx) => {
  // Dark and pointed, against the evening sky.
  for (const [x, y, h, seed] of [
    [1334, 384, 62, 3],
    [1404, 336, 72, 17],
    [1368, 360, 112, 8],
    [1508, 292, 94, 21],
    [1478, 302, 50, 5],
    [1886, 280, 104, 31],
    [1914, 286, 64, 12],
    [1052, 456, 34, 9],
    [1078, 454, 54, 26],
    [1022, 464, 22, 41],
  ] as const)
    juniper(ctx, x, y, h, seed);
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
    // Darker towards the mouth, where the sun does not come.
    softly(ctx, 7, () =>
      line(
        ctx,
        'M1516 690 C1522 636 1542 612 1542 560 C1542 512 1570 494 1584 446 C1596 396 1646 388 1686 362',
        22,
        'rgb(120 104 84 / 34%)',
      ),
    );
  });
  line(
    ctx,
    'M1452 668 C1448 620 1476 590 1470 540 C1466 490 1502 470 1508 424 C1516 384 1562 372 1586 340 C1622 306 1690 316 1738 304 C1794 300 1826 332 1868 344 C1896 372 1904 420 1920 440',
    2.6,
    BROWN,
  );
  // Wide below, crooked, and higher on one side. A dragon goes through it, with his back under the edge.
  const mouth =
    'M1512 678 C1518 636 1540 612 1538 560 C1538 512 1566 494 1580 446 C1592 396 1646 384 1684 360 C1726 336 1780 352 1810 388 C1850 420 1846 480 1868 524 C1884 570 1874 626 1898 680 Z';
  flat(ctx, mouth, [1580, 420, '#4a3f48'], [1800, 600, '#241f2b']);
  // One sees the floor of trodden earth, as far as the light goes in.
  inside(ctx, mouth, () => {
    flat(
      ctx,
      'M1490 690 L1530 628 C1600 612 1800 610 1880 626 L1910 690 Z',
      [1700, 612, 'rgb(110 92 78 / 0%)'],
      [1700, 684, '#8f7a62'],
    );
    softly(ctx, 3, () => {
      for (const [x, y, w] of [
        [1600, 662, 60],
        [1760, 668, 84],
        [1690, 648, 50],
        [1840, 654, 34],
      ] as const)
        line(ctx, `M${x - w} ${y} q${w} -6 ${w * 2} 1`, 4, 'rgb(60 48 44 / 40%)');
    });
  });
  // Without a line below: there the floor goes on into the grass.
  line(ctx, mouth.replace(' Z', ''), 2.8, BROWN);
  // The turf of the hill hangs over the edge, all along it.
  const roll = dice(11);
  const edge: [number, number][] = [
    [1500, 452],
    [1516, 408],
    [1552, 372],
    [1590, 338],
    [1640, 318],
    [1700, 311],
    [1752, 305],
    [1806, 316],
    [1862, 342],
    [1892, 380],
    [1914, 432],
  ];
  for (let i = 0; i < 120; i++) {
    const along = (i / 119) * (edge.length - 1);
    const at = Math.min(Math.floor(along), edge.length - 2);
    const [[ax, ay], [bx, by]] = [edge[at], edge[at + 1]] as [[number, number], [number, number]];
    const [x, y] = [ax + (bx - ax) * (along - at), ay + (by - ay) * (along - at)];
    const h = 12 + roll() * 24;
    line(
      ctx,
      `M${x} ${y - 7} q${-5 + roll() * 10} ${h * 0.4} ${-7 + roll() * 12} ${h}`,
      3,
      ['#7f9550', '#5f7a42', '#93a75c'][i % 3] as string,
    );
  }
  // Below, the grass grows up to the chalk, and lumps of it have come down.
  for (const [x, y, w] of [
    [1478, 676, 17],
    [1504, 684, 11],
    [1546, 687, 8],
    [1888, 688, 14],
    [1862, 692, 8],
  ] as const)
    shape(
      ctx,
      `M${x - w} ${y} L${x - w * 0.7} ${y - w * 0.8} L${x + w * 0.1} ${y - w} L${x + w * 0.9} ${y - w * 0.5} L${x + w} ${y + 1} Z`,
      '#e4d8b8',
      1.6,
      '#8d7f66',
    );
  for (let i = 0; i < 74; i++) {
    const x = 1444 + (i / 73) * 480;
    const y = 676 + roll() * 12;
    const h = (x > 1530 && x < 1876 ? 6 : 13) + roll() * 9;
    line(
      ctx,
      `M${x} ${y} q${-3 + roll() * 6} ${-h * 0.6} ${-6 + roll() * 12} ${-h}`,
      2.2,
      i % 2 ? '#7f9550' : '#56703d',
    );
  }
};

/** The cottage half-way down, with a light in the window: the way home. A metre is 26 here: its door is a door. */
const cottage: Paint = (ctx) => {
  shape(ctx, 'M155 640 C151 652 126 655 108 668 L62 668 C84 653 122 651 128 640 Z', '#e6dcc0', 0);
  softly(ctx, 3, () => shape(ctx, 'M20 636 L226 636 L262 645 L34 647 Z', 'rgb(66 84 60 / 45%)', 0));
  ctx.save();
  ctx.translate(-30, 640);
  ctx.scale(1.4, 1.4);
  ctx.translate(-10, -640);
  bush(ctx, 40, 634, 26, '#7f9550', '#566f41', 1.4);
  bush(ctx, 201, 638, 13, '#7f9550', '#566f41', 1.4);
  shape(ctx, 'M52 640 L52 586 L190 586 L190 640 Z', '#f0e2be', 1.9, BROWN);
  const thatch = 'M38 592 C46 556 62 528 80 520 L166 520 C186 530 200 560 206 592 C160 600 84 600 38 592 Z';
  flat(ctx, thatch, [60, 520, '#d9b469'], [200, 600, '#a88448']);
  line(ctx, thatch, 1.9, BROWN);
  for (let i = 0; i < 8; i++) line(ctx, `M${62 + i * 17} 534 l${-6 + i * 1.6} 44`, 1.1, '#94743c');
  shape(ctx, 'M142 528 L142 494 L164 494 L164 530 Z', '#a77a5c', 1.7, BROWN);
  shape(ctx, 'M74 624 l0 -24 l26 0 l0 24 Z', '#f9cf62', 1.5, BROWN);
  line(ctx, 'M87 600 l0 24 M74 612 l26 0', 1.2, BROWN);
  shape(ctx, 'M122 640 l0 -36 l20 0 l0 36 Z', '#6b7f74', 1.5, BROWN);
  ctx.restore();
  smokeFrom(ctx, 170, 434, 118, 34, 7);
};

/**
 * The edge of the ground on which everybody stands. The cottage and the sheep are beyond it and lower down, so they are far
 * away and not small.
 */
const BROW =
  'M-20 668 C70 654 170 668 268 688 C372 706 470 704 566 684 C700 656 860 560 1016 458 L1100 430 L1920 200 L1920 1100 L-20 1100 Z';

const near: Paint = (ctx) =>
  inside(ctx, BROW, () => {
    hill(ctx);
    line(
      ctx,
      'M-20 668 C70 654 170 668 268 688 C372 706 470 704 566 684 C700 656 860 560 1016 458',
      3,
      '#6b7a42',
    );
    // It bends down behind the edge, and is lightest there.
    softly(ctx, 9, () =>
      line(ctx, 'M-20 684 C70 670 170 684 268 704 C372 722 470 720 566 700', 20, 'rgb(214 212 130 / 55%)'),
    );
  });

/** What is beyond the edge lies in the haze. */
const beyond: Paint = (ctx) =>
  inside(ctx, HILL, () =>
    flat(
      ctx,
      'M0 440 H1100 V720 H0 Z',
      [0, 470, 'rgb(186 202 158 / 48%)'],
      [0, 720, 'rgb(186 202 158 / 16%)'],
    ),
  );

/** Paths of chalk: one to the cottage, and one that goes down to the village. */
const paths: Paint = (ctx) => {
  // The one from the cottage meets the one from the village, and together they grow narrower until there is only grass.
  const edge =
    'M117 660 C106 688 140 708 210 722 C310 742 400 750 470 766 C560 784 650 800 772 815 C690 815 620 815 560 814 C440 808 330 824 230 856 C130 892 50 946 -20 1022';
  const other =
    'M-20 932 C10 904 60 872 110 846 C190 806 250 790 300 782 C220 774 120 760 78 728 C50 706 52 684 75 659';
  shape(ctx, `${edge} L${other.slice(1)} Z`, '#eee2c2', 0);
  line(ctx, edge, 2, '#a89a72');
  line(ctx, other, 2, '#a89a72');
  // From both sides the grass grows into it, and more and more of it.
  const roll = dice(19);
  for (let i = 0; i < 74; i++) {
    const t = roll() ** 0.7;
    const x = 540 + t * 240;
    const [above, below] = [783 + ((x - 540) * 31) / 232, 815];
    const y = i % 2 ? above + roll() * 5 : below + 4 + roll() * 5;
    tuft(ctx, x, y, 7 + roll() * 6 + t * 3, i % 3 ? '#8fa354' : '#6b8444', 1.7);
  }
  for (const d of ['M60 900 q60 -44 140 -62', 'M300 800 q90 -14 180 -10', 'M96 700 q60 38 190 52'])
    line(ctx, d, 2, '#cdbf98');
};

function sheep(ctx: Ctx, x: number, y: number, by: number, faces: 1 | -1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(by * faces, by);
  shape(ctx, 'M-46 4 C-20 14 40 14 62 6 L90 14 L-20 14 Z', 'rgb(60 78 62 / 45%)', 0);
  const wool =
    'M-44 0 C-58 -8 -54 -26 -42 -28 C-42 -42 -24 -48 -14 -42 C-6 -52 14 -52 20 -42 C34 -46 44 -34 40 -24 C52 -16 46 2 34 2 C20 8 -30 8 -44 0 Z';
  shape(ctx, wool, '#fdf7e6', 0);
  inside(ctx, wool, () => shape(ctx, 'M60 -40 C30 -18 0 -8 -60 -2 L-60 20 L60 20 Z', '#dccfae', 0));
  line(ctx, wool, 2.2, BROWN);
  line(ctx, 'M-26 -26 q8 8 16 0 M-2 -30 q8 8 16 0 M-14 -12 q8 8 16 0 M14 -14 q8 8 14 0', 1.6, '#a39474');
  // A black face with ears that hang to the sides and a tuft on the forehead: with a round head it is painted as a ball.
  shape(ctx, 'M20 0 L46 -2 C52 0 52 8 46 8 L20 8 Z', '#4a443e', 1.8, BROWN);
  shape(ctx, 'M54 -56 C62 -66 74 -64 78 -58 C72 -50 62 -48 54 -48 Z', '#4a443e', 1.8, BROWN);
  shape(
    ctx,
    'M28 -48 C32 -60 50 -62 58 -52 L72 -28 C74 -18 64 -12 56 -18 C42 -20 26 -30 28 -48 Z',
    '#4a443e',
    2,
    BROWN,
  );
  shape(ctx, 'M34 -52 C22 -58 8 -50 6 -42 C16 -36 28 -38 36 -44 Z', '#5d554d', 1.8, BROWN);
  shape(
    ctx,
    'M30 -56 C28 -68 42 -72 48 -66 C58 -66 58 -54 50 -54 C44 -48 34 -50 30 -56 Z',
    '#fdf7e6',
    1.8,
    BROWN,
  );
  ctx.fillStyle = '#f6efdc';
  ctx.beginPath();
  ctx.arc(53, -43, 3, 0, 7);
  ctx.fill();
  ctx.restore();
}

/**
 * They have sat down in a half circle, as for a reading, and look up the hill. When the people come they are elsewhere. They
 * are between the brow and the cottage, and a little nearer than the cottage: there a metre is 26, here 28 to 34.
 */
export const flock: Paint = (ctx) => {
  for (const [x, y, by] of [
    [466, 646, 0.235],
    [426, 641, 0.235],
    [386, 643, 0.24],
    [354, 652, 0.25],
    [350, 667, 0.26],
    [384, 678, 0.27],
    [428, 683, 0.275],
    [472, 680, 0.28],
  ] as const)
    sheep(ctx, x, y, by, 1);
};

const stone: Paint = (ctx) => {
  shape(ctx, 'M556 704 C640 742 850 742 940 716 L850 688 Z', 'rgb(58 78 66 / 50%)', 0);
  // An old slab that lies crooked, as high as a table and nearly flat on top. The side goes on behind the top.
  const side =
    'M559 618 L620 606 L780 606 L838 604 C847 628 833 648 843 674 C830 694 806 690 786 704 C742 700 706 720 656 713 C616 717 590 703 566 700 C549 678 566 650 559 618 Z';
  flat(ctx, side, [570, 640, '#bcb7ad'], [840, 700, '#7c7a7e']);
  // A corner has broken off long ago.
  inside(ctx, side, () =>
    shape(ctx, 'M776 648 L804 640 L838 604 L860 640 L846 680 L812 668 Z', '#928f90', 1.8, '#5f5c5e'),
  );
  line(ctx, side, 2.6, BROWN);
  const top =
    'M560 620 C566 604 590 604 606 592 C640 588 664 574 706 580 C744 570 776 584 802 582 C826 588 830 600 838 606 C832 626 812 630 800 642 C762 636 740 646 700 650 C664 652 640 640 610 644 C590 634 566 634 560 620 Z';
  shape(ctx, top, '#d8d3c4', 2.6, BROWN);
  line(ctx, 'M646 646 l14 22 l-4 16 l12 14 M724 650 l-16 20', 2, '#6d6a68');
  line(ctx, 'M640 606 l26 8 l18 -8 M736 604 l30 10', 1.8, '#a39e92');
  for (const [x, y, w] of [
    [690, 622, 20],
    [768, 598, 14],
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
  for (let i = 0; i < 190; i++) {
    const [x, t, kind] = [roll() * 1920, roll(), roll()];
    const y = 660 + t * 400;
    // Not on the path, not on the stone and not in the cave.
    if (x < 790 && y > 700 && y < 960 && y < 1010 - x * 0.2) continue;
    if (x > 536 && x < 872 && y < 736) continue;
    if (x > 1480 && y < 700) continue;
    const h = (9 + t * 20) * (0.7 + kind * 0.6);
    const colour = roll() > 0.5 ? '#b3b966' : '#56703d';
    tuft(ctx, x, y, h, colour, 1.4 + t * 1.6);
    // Some of them are clumps, and some lean.
    if (kind > 0.55) tuft(ctx, x + h * 0.7, y + 2, h * 0.7, colour, 1.3 + t * 1.4);
    if (kind > 0.8)
      line(ctx, `M${x - 4} ${y} q${-h * 0.5} ${-h * 0.5} ${-h * 1.1} ${-h * 0.45}`, 1.4 + t * 1.4, colour);
  }
};

/** The clover in front of him. White and pale pink, so that nothing here is red. It grows thinner to all sides: a patch
 * with a line round it is painted as a flower bed. */
const clover: Paint = (ctx) => {
  const roll = dice(5);
  /** Mostly near the middle, and in three clumps that run into each other. */
  const somewhere = (wide: number): [x: number, y: number] => {
    const [cx, cy, w, h] = [
      [1040, 818, 120, 24],
      [1290, 806, 130, 20],
      [1170, 848, 150, 26],
      [1390, 850, 90, 18],
      [1000, 866, 80, 16],
    ][Math.floor(roll() * 5)] as [number, number, number, number];
    const [turn, far] = [roll() * 7, roll() ** 0.55 * wide];
    return [cx + Math.cos(turn) * w * far, cy + Math.sin(turn) * h * far];
  };
  const leaves = Array.from({ length: 420 }, () => somewhere(1)).sort((a, b) => a[1] - b[1]);
  for (const [x, y] of leaves) {
    ctx.fillStyle = ['#a9c46e', '#8fae5c', '#7a9a50', '#668748'][Math.floor(roll() * 4)] as string;
    for (const [dx, dy] of [
      [-5, 0],
      [5, 0],
      [0, -5],
    ] as const) {
      ctx.beginPath();
      ctx.ellipse(x + dx, y + dy, 5, 3.4, 0, 0, 7);
      ctx.fill();
    }
  }
  const flowers = Array.from({ length: 96 }, () => somewhere(1.12)).sort((a, b) => a[1] - b[1]);
  flowers.forEach(([x, y], i) => {
    line(ctx, `M${x} ${y + 10} l0 -8`, 1.6, '#5b7d45');
    shape(
      ctx,
      `M${x - 5} ${y + 1.5} C${x - 6.5} ${y - 7} ${x + 6.5} ${y - 7} ${x + 5} ${y + 1.5} C${x + 3} ${y + 4.5} ${x - 3} ${y + 4.5} ${x - 5} ${y + 1.5} Z`,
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
    line(ctx, `M${x} 1080 q6 ${-h * 0.6} ${h * 0.06} ${-h}`, 2.2, '#56703d');
    const [cx, cy] = [x + h * 0.06, 1080 - h];
    // A daisy that has turned a little up, no larger than a daisy is as near as that.
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 0.72);
      ctx.rotate(a);
      shape(ctx, 'M1 -1 C4 -4 10 -3.4 12 0 C10 3.4 4 4 1 1 Z', '#f8f2df', 0.7, '#8b8a7c');
      ctx.restore();
    }
    ctx.fillStyle = '#e8b63f';
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, 7);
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
    [1062, 106, 11],
    [1096, 138, 12],
  ] as const)
    line(ctx, `M${x - w} ${y - 5} q${w * 0.55} -7 ${w} 4 q${w * 0.45} -11 ${w} -5`, 2.6, '#3b3a44');
};

/** Everything but the sky. */
const ground: Paint[] = [
  vale,
  hill,
  beyond,
  cottage,
  near,
  junipers,
  cave,
  paths,
  stone,
  grass,
  clover,
  front,
];

/** What is the same place at every hour, under another sky. */
export const underTheSky: Paint[] = [vale, hill, near, junipers, cave];

const MORNING = 'hue-rotate(22deg) saturate(0.98) brightness(1.12)';

/** Golden from the left, where the sun goes down, and violet where it does not reach any more. Only on the ground. */
const lowSun: Paint = (ctx) => {
  ctx.globalCompositeOperation = 'source-atop';
  const gold = ctx.createLinearGradient(0, 300, 1920, 760);
  gold.addColorStop(0, 'rgb(255 176 72 / 42%)');
  gold.addColorStop(0.45, 'rgb(240 168 92 / 26%)');
  gold.addColorStop(1, 'rgb(104 84 140 / 30%)');
  ctx.fillStyle = gold;
  ctx.fillRect(0, 0, 1920, 1080);
};

/** The first evening, and the last one before the fight. */
export const downsInTheEvening = (): Paint[] => [
  sky,
  moon,
  lit('saturate(1.05) brightness(0.96)', [...ground, lowSun]),
];

/** The afternoons in between: warm, and blue above. */
export const downsByDay = (): Paint[] => [
  daySky('#6f9fc4', '#e9ead2', [
    [150, 190, 420, 44],
    [640, 96, 300, 32],
    [1180, 120, 380, 40],
    [1660, 210, 260, 34],
  ]),
  rooks,
  lit('hue-rotate(10deg) saturate(1.12) brightness(1.05)', ground),
];

/**
 * The hill round the right half of the cave. In the first round of the fight he lies inside, so this is in front of him, and
 * his nose comes out past the other half.
 */
export const bank: Paint = lit(MORNING, [
  (ctx) =>
    inside(
      ctx,
      'M1647 380 C1660 373 1672 367 1684 360 C1726 336 1780 352 1810 388 C1850 420 1846 480 1868 524 C1884 570 1874 626 1898 680 L1930 682 L1930 250 L1647 290 Z',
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
  lit(MORNING, ground),
];

/**
 * The pot of the supper, empty and washed, with its lid, on the cloth it was carried in. The whole cloth is drawn: when only a
 * corner looked out from under the pot, the rest was painted as well, and cut off.
 */
export const pot: Paint = (ctx) => {
  // As wide as the shoulders of the Boy, and not wider.
  ctx.translate(1010, 818);
  ctx.scale(0.78, 0.78);
  ctx.translate(-1010, -818);
  shape(ctx, 'M900 822 L1000 856 L1160 816 L1150 806 Z', 'rgb(58 78 66 / 45%)', 0);
  // A square that lies on the ground with one corner towards us.
  const [left, back, right, front] = [
    [884, 811],
    [1036, 780],
    [1148, 808],
    [996, 848],
  ] as const;
  const at = (u: number, v: number) =>
    [0, 1]
      .map((n) =>
        (
          (left[n] as number) * (1 - u) * (1 - v) +
          (back[n] as number) * u * (1 - v) +
          (front[n] as number) * (1 - u) * v +
          (right[n] as number) * u * v +
          // It is not ironed.
          Math.sin(u * 9 + v * 5 + n) * 1.6
        ).toFixed(1),
      )
      .join(' ');
  const tenths = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => n / 10);
  const patch = (u0: number, u1: number, v0: number, v1: number) => {
    const along = (u: number) => u0 + (u1 - u0) * u;
    const across = (v: number) => v0 + (v1 - v0) * v;
    return `M${[
      ...tenths.map((n) => at(along(n), v0)),
      ...tenths.map((n) => at(u1, across(n))),
      ...tenths.map((n) => at(along(1 - n), v1)),
      ...tenths.map((n) => at(u0, across(1 - n))),
    ].join(' L')} Z`;
  };
  // White and blue as they are when the sun goes down.
  shape(ctx, patch(0, 1, 0, 1), '#d9c8ab', 0);
  for (const from of [0.08, 0.29, 0.5, 0.71]) {
    shape(ctx, patch(from, from + 0.12, 0, 1), 'rgb(78 96 140 / 50%)', 0);
    shape(ctx, patch(0, 1, from, from + 0.12), 'rgb(78 96 140 / 50%)', 0);
  }
  line(ctx, patch(0, 1, 0, 1), 2, BROWN);
  // The shadow of the pot on it.
  shape(ctx, 'M990 820 C1030 832 1090 834 1140 814 L1120 800 L1060 800 Z', 'rgb(50 56 84 / 38%)', 0);
  const all = 'M968 744 C962 780 968 808 984 816 C1006 824 1038 824 1056 816 C1072 806 1076 778 1070 744 Z';
  flat(ctx, all, [966, 760, '#6d6762'], [1064, 800, '#2f2c30']);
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
  // Nobody holds the handle, so it has fallen down against the side.
  line(ctx, 'M967 750 C966 802 1070 806 1072 750', 5, '#1f1d20');
  line(ctx, 'M968 750 C968 799 1068 803 1070 750', 1.4, '#a59c92');
  for (const x of [967, 1071])
    shape(ctx, `M${x - 5} 748 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 Z`, '#4a4543', 2, INK);
  // The lid lies tilted against it, round, with its rim, and its knob in the middle.
  ctx.save();
  ctx.translate(1096, 788);
  ctx.rotate(0.24);
  const disc = (x: number, w: number, h: number) =>
    `M${x} ${-h} C${x + w * 0.56} ${-h} ${x + w} ${-h * 0.56} ${x + w} 0 C${x + w} ${h * 0.56} ${x + w * 0.56} ${h} ${x} ${h} C${x - w * 0.56} ${h} ${x - w} ${h * 0.56} ${x - w} 0 C${x - w} ${-h * 0.56} ${x - w * 0.56} ${-h} ${x} ${-h} Z`;
  shape(ctx, disc(-5, 25, 44), '#5d544f', 2.4, INK);
  shape(ctx, disc(0, 25, 44), '#8a7f74', 2.6, INK);
  line(ctx, disc(1, 18, 33), 1.8, '#6a605a');
  line(ctx, 'M-15 -16 C-11 -28 -6 -33 2 -35', 2, '#c4b8a6');
  shape(ctx, 'M1 -8 C8 -9 18 -7 18 0 C18 7 8 9 1 8 C-3 5 -3 -5 1 -8 Z', '#b7ab98', 2.2, INK);
  ctx.restore();
};
