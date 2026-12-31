import type { Paint } from '../../engine/view/look';
import { lyingSheep, type Someone, somebody } from './crowd';
import { billows, bracken, type Ctx, dice, inside, line, shape, softly, strawOn } from './pen';

/** What comes and goes on the hill. The hill itself is in downs.ts. */

const HEAP = [1735, 912] as const;

const shade = (ctx: Ctx, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = 'rgb(36 44 34 / 40%)';
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, 7);
  ctx.fill();
};

/**
 * Where the spark came down: as wide as a hand, flat, and gone out. The grass is still seen through the black. With a hard
 * edge, white flecks and orange blades it was painted as a pit with embers in it.
 */
export const spot: Paint = (ctx) => {
  const [x, y] = [HEAP[0], HEAP[1] - 26];
  const roll = dice(47);
  // The black runs out in tongues, as far as the fire got in each place.
  const tongues = [1, 0.72, 0.95, 0.66, 1.12, 0.8, 0.98, 0.7, 1.08, 0.74, 0.9, 0.68, 1.1, 0.78];
  for (const [by, soft, colour] of [
    [1.5, 3, 'rgb(150 124 66 / 30%)'],
    [1.15, 1.6, 'rgb(92 74 48 / 40%)'],
    [0.8, 0.8, 'rgb(48 42 38 / 38%)'],
  ] as const)
    softly(ctx, soft, () => {
      ctx.fillStyle = colour;
      for (const [i, far] of tongues.entries()) {
        const turn = (i / tongues.length) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(
          x + Math.cos(turn) * 14 * far * by,
          y + Math.sin(turn) * 5 * far * by,
          10 * far * by,
          3.4 * by,
          Math.sin(turn) * 0.3,
          0,
          7,
        );
        ctx.fill();
      }
    });
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? 'rgb(128 120 110 / 70%)' : 'rgb(96 88 80 / 70%)';
    ctx.beginPath();
    ctx.ellipse(x + (roll() - 0.5) * 34, y + (roll() - 0.5) * 9, 1 + roll() * 2.2, 0.8, 0, 0, 7);
    ctx.fill();
  }
  // Short stubs that stand and lie in it, and singed tips at the edge.
  for (let i = 0; i < 34; i++) {
    const [turn, far] = [roll() * 7, 0.2 + roll() * 0.95];
    const [px, py] = [x + Math.cos(turn) * 26 * far, y + Math.sin(turn) * 8.5 * far];
    line(
      ctx,
      `M${px} ${py} q${-1 + roll() * 2} -3 ${-4 + roll() * 8} ${-3 - roll() * 5}`,
      1.1,
      (far > 0.8 ? ['#7a6636', '#8f7f46'] : ['#26211e', '#4a3d2e'])[i % 2] as string,
    );
  }
};

/** Straw lies on grass, so some blades stand in front of its edge. */
const bladesBefore = (ctx: Ctx, [x, y]: readonly [number, number], half: number) => {
  const roll = dice(29);
  for (let i = 0; i < 46; i++) {
    const side = (i / 45) * 2 - 1 + (roll() - 0.5) * 0.05;
    const [px, py] = [x + side * half, y + 6 + 14 * (1 - side * side) + roll() * 4];
    line(
      ctx,
      `M${px} ${py} q${-3 + roll() * 6} ${-6 - roll() * 4} ${-7 + roll() * 14} ${-11 - roll() * 10}`,
      2,
      ['#4d6b34', '#6f8d42', '#3c572e'][i % 3] as string,
    );
  }
};

export const strawHeap: Paint = (ctx) => {
  shade(ctx, HEAP[0], HEAP[1] + 2, 134, 13);
  strawOn(ctx, HEAP, 1, 82);
  bladesBefore(ctx, HEAP, 122);
};

/** The straw with wet leaves over it. */
export const readyHeap: Paint = (ctx) => {
  strawHeap(ctx);
  const [x, y] = HEAP;
  // They have been thrown on it from above and hang down on every side.
  bracken(ctx, [x + 30, y - 80], [x - 40, y - 92], [x - 112, y - 10], 27, '#3f5f34');
  bracken(ctx, [x - 28, y - 80], [x + 44, y - 90], [x + 112, y - 12], 27, '#48693a');
  bracken(ctx, [x + 24, y - 84], [x - 30, y - 78], [x - 62, y + 2], 25, '#54763f');
  bracken(ctx, [x - 20, y - 84], [x + 38, y - 76], [x + 58, y + 2], 25, '#4a6b3a');
  bracken(ctx, [x - 14, y - 88], [x + 14, y - 52], [x - 8, y + 6], 27, '#6b8a4a');
};

/** The spear of St George, put down a good way off, so as not to be rude. */
export const spear: Paint = (ctx) => {
  // As long as the one in his hand: longer than he is with his horse.
  line(ctx, 'M114 922 L684 863', 11, 'rgb(36 44 34 / 40%)');
  line(ctx, 'M112 917 L684 858', 9);
  line(ctx, 'M112 917 L684 858', 5.2, '#c39a62');
  shape(ctx, 'M682 851 C698 845 716 847 732 852 C719 861 702 867 684 866 Z', '#c6cdd2', 2.2);
  line(ctx, 'M690 858 L722 853', 1.5, '#75808a');
  shape(ctx, 'M666 864 L649 888 L662 885 L668 897 L679 863 Z', '#e6c25e', 2);
  // It lies in the grass, and here and there the grass is over it.
  for (const [x, h] of [
    [176, 24],
    [188, 17],
    [402, 27],
    [418, 19],
    [391, 15],
    [566, 21],
  ] as const) {
    const y = 936 - x * 0.103;
    line(
      ctx,
      `M${x} ${y} q-2 ${-h * 0.6} ${-h * 0.4} ${-h} M${x + 4} ${y} q1 ${-h * 0.7} ${h * 0.1} ${-h * 1.1} M${x + 7} ${y} q3 ${-h * 0.5} ${h * 0.5} ${-h * 0.8}`,
      2.2,
      '#7d9a4e',
    );
  }
};

const rug = (ctx: Ctx, d: string, colour: string, stripe: string) => {
  shape(ctx, d, colour, 2.2);
  inside(ctx, d, () => {
    for (let i = 0; i < 30; i++) line(ctx, `M${-60 + i * 26} 960 L${40 + i * 26} 640`, 4, stripe);
  });
  line(ctx, d, 2.2);
};

const all = (ctx: Ctx, row: Someone[]) => {
  for (const one of row) somebody(ctx, ...one);
};
const farRug = (ctx: Ctx) => rug(ctx, 'M-10 722 L290 718 L308 766 L-10 772 Z', '#c9b98f', '#9a8a60');
const middleRug = (ctx: Ctx) => rug(ctx, 'M-10 826 L296 822 L322 880 L-10 886 Z', '#8fa6bd', '#e8e0c8');
const nearRug = (ctx: Ctx) => {
  rug(ctx, 'M-10 944 L660 942 L690 1012 L-10 1016 Z', '#d3b07a', '#8d6d45');
};
const basket = (ctx: Ctx) => {
  shape(ctx, 'M692 1004 L682 944 H768 L758 1004 Z', '#b08a4e', 2.4);
  line(ctx, 'M686 962 H764 M689 982 H761 M694 944 C694 898 756 898 756 944', 2.2, '#6b4a24');
};

/**
 * Three parishes, on rugs, before anything has happened. Of everybody the face is seen, also of Mother and the others who stand
 * among them. The two who change their hats wear none here: the hats are things of their own, and the heads stay the same.
 */
export const crowdSits: Paint = (ctx) => {
  farRug(ctx);
  all(ctx, [
    ['green cap', 40, 748, 48],
    ['grey dress', 158, 742, 40],
  ]);
  middleRug(ctx);
  all(ctx, [
    ['bare head', 30, 852, 40],
    ['bare parson', 172, 846, 46],
  ]);
  // They have got the second row.
  lyingSheep(ctx, 356, 872);
  nearRug(ctx);
  all(ctx, [
    ['yellow dress', 62, 976, 44],
    ['brown cap', 268, 982, 38],
    ['small boy', 440, 980, 48],
    ['small girl', 562, 984, 40],
  ]);
  basket(ctx);
};
export const theirHats: Paint = (ctx) =>
  all(ctx, [
    ['straw hat', 30, 852, 40, 'hat'],
    ['parson', 172, 846, 46, 'hat'],
  ]);
/** After all the hats have been in the air. */
export const hisHat: Paint = (ctx) => all(ctx, [['parson in straw', 172, 846, 46, 'hat']]);

/** The same people on their feet, in two pictures, so that the faces are not too small to be painted. */
export const crowdBehind: Paint = (ctx) => {
  farRug(ctx);
  all(ctx, [
    ['no cap', 122, 746, 46, 'both'],
    ['grey dress', 200, 742, 40, 'both'],
  ]);
  middleRug(ctx);
  all(ctx, [
    ['bare head', 74, 852, 40, 'one'],
    ['parson in straw', 246, 846, 46, 'claps'],
  ]);
  lyingSheep(ctx, 356, 872);
};
export const crowdStands: Paint = (ctx) => {
  nearRug(ctx);
  all(ctx, [
    ['yellow dress', 24, 976, 44, 'claps'],
    ['brown cap', 162, 982, 40, 'fist'],
    ['small boy', 440, 980, 48, 'both'],
    ['small girl', 562, 984, 40, 'both'],
  ]);
  basket(ctx);
};
/** Somebody’s hat, and somebody else’s. */
export const hatsInTheAir: Paint = (ctx) => {
  for (const [x, y, colour] of [
    [86, 236, '#5f7a5a'],
    [218, 286, '#4a4852'],
  ] as const) {
    shape(
      ctx,
      `M${x - 42} ${y} C${x - 16} ${y - 16} ${x + 24} ${y - 16} ${x + 46} ${y + 4} C${x + 20} ${y + 12} ${x - 20} ${y + 12} ${x - 42} ${y} Z`,
      colour,
      2.2,
    );
    shape(
      ctx,
      `M${x - 20} ${y - 6} C${x - 18} ${y - 36} ${x + 22} ${y - 34} ${x + 24} ${y - 2} Z`,
      colour,
      2.2,
    );
  }
};

/** What is left of the heap while it smokes: a low black mound with grey ash on it, burnt straws across each other, hardly a glow. */
const embers = (ctx: Ctx) => {
  const [x, y] = HEAP;
  shade(ctx, x, y + 3, 124, 12);
  shape(
    ctx,
    `M${x - 112} ${y + 6} C${x - 96} ${y - 14} ${x - 70} ${y - 14} ${x - 52} ${y - 30} C${x - 34} ${y - 44} ${x - 12} ${y - 34} ${x + 8} ${y - 46} C${x + 34} ${y - 52} ${x + 50} ${y - 28} ${x + 72} ${y - 22} C${x + 96} ${y - 16} ${x + 104} ${y - 4} ${x + 116} ${y + 6} C${x + 60} ${y + 14} ${x - 60} ${y + 14} ${x - 112} ${y + 6} Z`,
    '#2f2a2a',
    0,
  );
  const roll = dice(23);
  // How high the mound is there.
  const top = (dx: number) => 44 * Math.max(0, 1 - Math.abs(dx / 116) ** 1.6);
  softly(ctx, 2, () => {
    for (let i = 0; i < 16; i++) {
      const dx = (roll() * 2 - 1) * 84;
      ctx.fillStyle = i % 2 ? '#8d8882' : '#6a6460';
      ctx.beginPath();
      ctx.ellipse(x + dx, y - top(dx) * (0.35 + roll() * 0.6), 9 + roll() * 9, 3 + roll() * 3, 0, 0, 7);
      ctx.fill();
    }
  });
  // Straight stiff straws in every direction, and those at the rim stick out, so that it has no smooth outline.
  for (let i = 0; i < 96; i++) {
    const rim = i % 3 === 0;
    const dx = (roll() * 2 - 1) * 106;
    const [px, py] = [x + dx, y + 6 - top(dx) * (rim ? 0.95 : roll())];
    const turn = rim ? -Math.PI / 2 + dx / 95 + (roll() - 0.5) * 1.3 : roll() * Math.PI;
    const long = rim ? 14 + roll() * 16 : 16 + roll() * 22;
    line(
      ctx,
      `M${px} ${py} l${Math.cos(turn) * long} ${Math.sin(turn) * long * (rim ? 1 : 0.4)}`,
      1.4 + roll() * 1.2,
      ['#171314', '#4d4038', '#171314', '#8a7a62', '#2f2a2a'][i % 5] as string,
    );
  }
};

/** A bank of smoke from left to right, whose lumps are never of one size and never on one line. */
const lumps = (
  seed: number,
  from: number,
  to: number,
  over: (x: number) => number,
  least: number,
  most: number,
) => {
  const roll = dice(seed);
  const all: [number, number, number][] = [];
  for (let x = from; x < to; ) {
    const r = least + (most - least) * roll() ** 1.4;
    all.push([x + r, over(x + r) + (roll() - 0.5) * r * 0.7, r]);
    x += r * 1.05;
  }
  return all;
};

/** The second round: it has rolled down the hill from the heap, and nobody sees the vale any more. */
export const smoke: Paint = (ctx) => {
  const [under, over] = ['#b3b7c1', 'rgb(250 249 243 / 88%)'];
  // Behind him it comes out over his back, leans to the left and goes over into the bank.
  billows(
    ctx,
    [
      [1866, 566, 52],
      [1822, 484, 66],
      [1862, 408, 50],
      [1772, 404, 74],
      [1716, 332, 60],
      [1650, 372, 72],
      [1570, 318, 66],
      [1500, 376, 76],
    ],
    under,
    over,
  );
  // One row before the other, each lower and larger, and the grey of one lies on the light of the last. Highest over the church.
  for (const row of [
    lumps(5, -130, 1480, (x) => 352 - 40 * Math.exp(-(((x - 400) / 260) ** 2)), 40, 96),
    lumps(3, -150, 1420, (x) => 410 + 12 * Math.sin(x / 140), 44, 90),
    lumps(8, -170, 1240, (x) => 470 + 16 * Math.sin(x / 170), 46, 104),
    lumps(12, -150, 480, (x) => 568 - x * 0.12, 44, 92),
  ])
    billows(ctx, row, under, over);
};

/** The heap, and where it climbs from it, in front of him: he stands in it. */
export const smokeNear: Paint = (ctx) => {
  embers(ctx);
  billows(
    ctx,
    [
      [1722, 868, 15],
      [1744, 858, 17],
      [1726, 836, 27],
      [1758, 818, 24],
      [1730, 796, 34],
      [1776, 786, 30],
      [1748, 752, 42],
      [1808, 748, 34],
      [1790, 706, 48],
      [1848, 712, 34],
      [1852, 664, 52],
      [1900, 676, 38],
    ],
    '#aeb2bc',
    'rgb(250 249 243 / 88%)',
  );
};

/** The third round: most of it has blown away, and what is left lies in long level veils over the vale. */
export const haze: Paint = (ctx) => {
  // Each lies along the ground from one side of a field to the other, thin at both ends, and is flat below.
  const veils: [x: number, y: number, long: number, high: number][] = [
    [310, 346, 320, 30],
    [870, 352, 330, 34],
    [640, 436, 300, 30],
    [170, 412, 200, 22],
  ];
  const veil = ([x, y, long, high]: (typeof veils)[number], grown: number) => {
    const [half, top] = [long + grown * 3, high + grown];
    ctx.beginPath();
    ctx.moveTo(x - half, y);
    ctx.bezierCurveTo(x - half * 0.7, y - top * 0.5, x - half * 0.5, y - top * 1.2, x - half * 0.2, y - top);
    ctx.bezierCurveTo(
      x + half * 0.1,
      y - top * 0.8,
      x + half * 0.3,
      y - top * 1.5,
      x + half * 0.6,
      y - top * 0.8,
    );
    ctx.bezierCurveTo(x + half * 0.8, y - top * 0.4, x + half * 0.9, y - top * 0.3, x + half, y - 2);
    ctx.bezierCurveTo(x + half * 0.6, y + top * 0.4, x - half * 0.5, y + top * 0.5, x - half, y);
    ctx.fill();
  };
  softly(ctx, 6, () => {
    ctx.fillStyle = 'rgb(190 197 208 / 55%)';
    for (const one of veils) veil(one, 6);
  });
  softly(ctx, 4, () => {
    ctx.fillStyle = 'rgb(251 250 245 / 80%)';
    for (const one of veils) veil(one, 0);
  });
};

/** The burnt heap, and one thin curl from it, in front of him. */
export const curl: Paint = (ctx) => {
  embers(ctx);
  // So close together that they run into one thread, thickest in the middle.
  const thread: [number, number, number][] = [];
  for (let i = 0; i <= 34; i++) {
    const up = i / 34;
    thread.push([
      1738 + Math.sin(up * 7.4) * (6 + 20 * up),
      868 - 190 * up,
      5 + 9 * Math.sin(up * Math.PI) ** 0.7,
    ]);
  }
  billows(ctx, thread, 'rgb(150 155 168 / 80%)', 'rgb(250 249 243 / 70%)', 0.45);
};

/** The pie on the stone, half eaten, for as long as the Princess weeps over it. Its filling shows where she has bitten. */
export const pieOnStone: Paint = (ctx) => {
  // No larger than those on the table of the inn.
  ctx.translate(626, 622);
  ctx.scale(0.72, 0.72);
  ctx.translate(-626, -622);
  const crust = '#7a4a24';
  shape(ctx, 'M608 624 C620 628 648 628 656 622 L640 617 Z', 'rgb(52 58 70 / 40%)', 0);
  // The far wall and what is in it.
  shape(ctx, 'M626 598 C634 598 641 604 641 611 L637 617 L624 612 Z', '#d3a057', 0.8, crust);
  shape(ctx, 'M627 602 C633 602 638 606 638.5 611 L636 616 L624 613 Z', '#6b3520', 0.5, crust);
  for (const [x, y] of [
    [630, 606],
    [634, 609],
    [631, 611],
  ] as const)
    shape(ctx, `M${x - 1.4} ${y} a1.4 1.1 0 1 0 2.8 0 a1.4 1.1 0 1 0 -2.8 0 Z`, '#a3623a', 0);
  const side =
    'M606 611 L609.5 623 C616 625 630 625 636.5 623 L638.5 615 C636 616 634 613.6 632 614.4 L606 611 Z';
  shape(ctx, side, '#c48a48', 0);
  inside(ctx, side, () => {
    shape(ctx, 'M626 610 H642 V626 H624 Z', 'rgb(110 62 26 / 38%)', 0);
    for (const x of [611, 616, 621, 626, 631])
      line(ctx, `M${x} 612 L${x + (622 - x) * 0.14} 624`, 0.5, '#94602f');
  });
  line(ctx, side, 0.9, crust);
  // Three bites of small teeth, side by side.
  const lid =
    'M605 611 C605 602 613 597 622 597 C624.6 597 626.6 597.4 628 598 C626 600.4 626.6 603.4 629.4 604 C627.4 606.4 628.6 609.4 631.4 609.6 C630.4 611.6 631 613.4 632.4 614.4 C622 615.4 612 614.4 605 611 Z';
  shape(ctx, lid, '#e6b264', 0);
  inside(ctx, lid, () =>
    shape(ctx, 'M609 606 C611 601 616 599 621 599 C616 601 613 603 611 607 Z', 'rgb(255 240 200 / 65%)', 0),
  );
  line(ctx, lid, 0.9, crust);
  for (const x of [613.5, 618, 622.5]) line(ctx, `M${x} 607 L${x + 1.4} 603`, 0.9, '#5a3418');
  // The pinched rim, as far as it is left.
  for (const [x, y] of [
    [605.6, 610.8],
    [609, 612.4],
    [613, 613.4],
    [617.4, 614],
    [622, 614.4],
    [626.6, 614.6],
    [631, 614.6],
  ] as const)
    shape(ctx, `M${x - 2} ${y} a2 1.6 0 1 0 4 0 a2 1.6 0 1 0 -4 0 Z`, '#dba65c', 0.6, crust);
  for (const [x, y] of [
    [644, 622],
    [648, 624.4],
    [641, 625.6],
  ] as const)
    shape(ctx, `M${x} ${y} l2 -0.8 l1 1.2 l-2 0.8 Z`, '#d3a057', 0.5, crust);
};
