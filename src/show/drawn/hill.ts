import type { Paint } from '../../engine/view/look';
import { bush, type Ctx, dice, inside, line, shape, softly } from './pen';

/** What comes and goes on the hill. The hill itself is in downs.ts. */

const HEAP = [1735, 912] as const;

const shade = (ctx: Ctx, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = 'rgb(36 44 34 / 40%)';
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, 7);
  ctx.fill();
};

/** Where the spark came down. */
export const spot: Paint = (ctx) => {
  const [x, y] = [HEAP[0], HEAP[1] - 26];
  shape(
    ctx,
    `M${x - 40} ${y} C${x - 36} ${y - 14} ${x - 14} ${y - 12} ${x} ${y - 17} C${x + 20} ${y - 14} ${x + 40} ${y - 10} ${x + 42} ${y + 2} C${x + 30} ${y + 14} ${x + 6} ${y + 10} ${x - 8} ${y + 16} C${x - 26} ${y + 12} ${x - 40} ${y + 12} ${x - 40} ${y} Z`,
    '#2b2426',
    1.8,
  );
  for (const [dx, dy] of [
    [-30, -10],
    [-10, -14],
    [16, -13],
    [34, -5],
  ] as const)
    line(ctx, `M${x + dx} ${y + dy} q-2 -8 -6 -11 M${x + dx} ${y + dy} q2 -8 5 -12`, 2.2, '#4a3a2c');
};

function straw(ctx: Ctx, count: number, high: number): void {
  const [x, y] = HEAP;
  shade(ctx, x, y + 2, 128, 13);
  shape(
    ctx,
    `M${x - 118} ${y} C${x - 112} ${y - high * 0.5} ${x - 60} ${y - high * 0.94} ${x - 6} ${y - high} C${x + 54} ${y - high} ${x + 108} ${y - high * 0.52} ${x + 120} ${y} C${x + 60} ${y + 9} ${x - 60} ${y + 9} ${x - 118} ${y} Z`,
    '#d9b050',
    2.4,
  );
  const roll = dice(61);
  for (let i = 0; i < count; i++) {
    const t = roll();
    const at = y - high * (1 - t) * 0.94;
    const px = x + (roll() - 0.5) * (50 + 180 * t);
    const turn = (roll() - 0.5) * 2 + (px - x) * 0.012;
    line(
      ctx,
      `M${px} ${at} l${Math.sin(turn) * 34} ${Math.cos(turn) * 18}`,
      2.2,
      ['#f3d98a', '#a87c2c', '#ecc968', '#8a6424'][i % 4] as string,
    );
  }
}
export const strawHeap: Paint = (ctx) => straw(ctx, 170, 74);

/** The straw with wet leaves over it. */
export const readyHeap: Paint = (ctx) => {
  straw(ctx, 170, 74);
  const [x, y] = HEAP;
  const leaf = (px: number, py: number, long: number, turn: number, colour: string) => {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(turn);
    for (let i = 8; i > 0; i--) {
      const at = -(long * i) / 9;
      const out = 17 * Math.sin((Math.PI * (10 - i)) / 10.5) + 4;
      for (const side of [1, -1])
        shape(
          ctx,
          `M0 ${at} C${side * out * 0.4} ${at - 8} ${side * out * 0.9} ${at - 7} ${side * out} ${at - 3} C${side * out * 0.7} ${at + 3} ${side * out * 0.3} ${at + 3} 0 ${at + 2} Z`,
          colour,
          1.2,
          '#22351f',
        );
    }
    line(ctx, `M0 6 V${-long}`, 2.2, '#5a4326');
    ctx.restore();
  };
  leaf(x + 6, y - 66, 92, -2.05, '#4a6b3a');
  leaf(x - 8, y - 66, 92, 2.05, '#54763f');
  leaf(x - 20, y - 74, 84, -1.5, '#3f5f34');
  leaf(x + 16, y - 72, 84, 1.45, '#48693a');
  leaf(x + 4, y - 84, 74, -2.6, '#6b8a4a');
  leaf(x - 2, y - 82, 70, 2.7, '#5f8045');
  for (const [dx, dy] of [
    [-60, -30],
    [58, -34],
    [4, -40],
  ] as const)
    shape(ctx, `M${x + dx} ${y + dy - 8} c5 7 4 11 0 11 c-4 0 -5 -4 0 -11 Z`, '#a9cfe0', 1.2, '#3f6280');
};

/** The spear of St George, put down a good way off, so as not to be rude. */
export const spear: Paint = (ctx) => {
  line(ctx, 'M196 906 L516 872', 12, 'rgb(36 44 34 / 34%)');
  line(ctx, 'M192 896 L520 862', 9.5);
  line(ctx, 'M192 896 L520 862', 5.5, '#c39a62');
  shape(ctx, 'M518 854 C536 848 556 850 572 856 C558 866 538 872 520 870 Z', '#c6cdd2', 2.4);
  line(ctx, 'M526 862 L562 857', 1.5, '#75808a');
  shape(ctx, 'M500 868 L482 892 L496 890 L502 902 L514 868 Z', '#e6c25e', 2);
  for (const x of [230, 292, 352, 420, 474])
    line(
      ctx,
      `M${x} ${902 - x * 0.03} q-2 -14 -8 -22 M${x + 4} ${902 - x * 0.03} q2 -14 8 -24`,
      2.4,
      '#7d9a4e',
    );
};

interface Sitter {
  coat: string;
  hat?: string;
  hair: string;
  /** A wide hat of straw, a cap, or a cloth. */
  wears?: 'straw' | 'cap' | 'cloth';
}
const SKIN = '#ecb996';

/** Somebody on a rug, who looks to the right. `up` is on their feet, and with both arms in the air. */
function one(
  ctx: Ctx,
  x: number,
  y: number,
  by: number,
  { coat, hat, hair, wears }: Sitter,
  up: boolean,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(by, by);
  const high = up ? 74 : 0;
  if (up) {
    shape(ctx, 'M-17 -78 L16 -78 L20 0 L-22 0 Z', coat, 2.4);
    line(ctx, 'M-2 -60 L-3 -4', 1.6);
    shape(ctx, 'M-18 -4 h16 v8 h-16 Z M2 -4 h18 v8 h-18 Z', '#4a352a', 2);
  } else shape(ctx, 'M-22 0 C-26 -26 -8 -34 10 -28 C34 -26 56 -14 62 -4 L62 4 L-20 6 Z', coat, 2.4);
  ctx.translate(0, -high);
  shape(ctx, 'M-24 2 C-28 -30 -22 -54 -2 -56 C16 -56 24 -34 22 0 Z', coat, 2.4);
  if (up) {
    for (const [d, hx, hy] of [
      ['M-14 -44 L-34 -84 L-22 -88 L0 -50 Z', -29, -92],
      ['M4 -50 L20 -90 L32 -86 L18 -42 Z', 27, -94],
    ] as const) {
      shape(ctx, d, coat, 2.2);
      shape(ctx, `M${hx} ${hy - 7} a7 8 0 1 0 0.1 0 Z`, SKIN, 2);
    }
  } else {
    shape(ctx, 'M-8 -44 C-10 -28 0 -18 24 -16 L26 -26 C14 -28 8 -34 6 -46 Z', coat, 2.2);
    shape(ctx, 'M28 -27 a6 6 0 1 0 0.1 0 Z', SKIN, 2);
  }
  // The head, from the side.
  shape(
    ctx,
    'M-14 -72 C-14 -92 16 -92 17 -74 C22 -70 22 -66 17 -66 C16 -54 4 -50 -4 -54 C-11 -58 -14 -64 -14 -72 Z',
    SKIN,
    2.2,
  );
  shape(ctx, 'M8 -74 a2 2.6 0 1 0 0.1 0 Z', '#2e2a30', 0);
  if (up) shape(ctx, 'M10 -64 a3.6 4.6 0 1 0 0.1 0 Z', '#5c1f1a', 0);
  else line(ctx, 'M8 -60 l6 -1', 1.7, '#5c1f1a');
  shape(ctx, 'M6 -88 C-10 -94 -20 -82 -17 -66 C-15 -58 -8 -58 -8 -66 C-8 -76 0 -80 6 -88 Z', hair, 2);
  if (wears === 'straw') {
    shape(ctx, 'M-28 -80 C-10 -90 16 -90 30 -80 C16 -74 -12 -74 -28 -80 Z', hat ?? '#e2c677', 2.2);
    shape(ctx, 'M-13 -84 C-12 -102 14 -102 15 -84 C6 -80 -6 -80 -13 -84 Z', hat ?? '#e2c677', 2.2);
  } else if (wears === 'cap') {
    shape(ctx, 'M-18 -80 C-18 -100 14 -100 18 -82 L26 -78 L-16 -76 Z', hat ?? '#5f7a5a', 2.2);
  } else if (wears === 'cloth')
    shape(
      ctx,
      'M10 -88 C-6 -100 -24 -88 -21 -66 C-20 -56 -14 -50 -8 -52 C-10 -66 -4 -78 10 -88 Z',
      hat ?? '#f6f0dd',
      2.2,
    );
  ctx.restore();
}

const rug = (ctx: Ctx, d: string, colour: string, stripe: string) => {
  shape(ctx, d, colour, 2.2);
  inside(ctx, d, () => {
    for (let i = 0; i < 16; i++) line(ctx, `M${-60 + i * 26} 960 L${40 + i * 26} 640`, 4, stripe);
  });
  line(ctx, d, 2.2);
};

const sheep = (ctx: Ctx, x: number, y: number, by: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(by, by);
  bush(ctx, 0, 0, 24, '#f6f0dd', '#d6ccb0', 2);
  shape(ctx, 'M16 -24 C26 -30 38 -20 38 -12 C34 -4 22 -6 16 -12 Z', '#4a443e', 2);
  shape(ctx, 'M28 -20 a2.4 2.4 0 1 0 0.1 0 Z', '#f6f0dd', 0);
  ctx.restore();
};

const PEOPLE: [x: number, y: number, by: number, who: Sitter][] = [
  [46, 716, 0.72, { coat: '#7b8a5a', hair: '#6a4630', wears: 'cap' }],
  [112, 712, 0.72, { coat: '#a9764e', hair: '#d3a548', wears: 'cloth' }],
  [196, 718, 0.72, { coat: '#8a7aa0', hair: '#3f2f28', wears: 'straw' }],
  [30, 790, 0.92, { coat: '#5d7ba0', hair: '#a8a298', wears: 'straw' }],
  // The parson, in black, with field glasses.
  [112, 794, 0.96, { coat: '#3b3a44', hair: '#c9c3b6', hat: '#3b3a44', wears: 'straw' }],
  [48, 876, 1.12, { coat: '#c39a62', hair: '#8a5a34', wears: 'cloth' }],
  [150, 884, 1.14, { coat: '#5f7a5a', hair: '#6a4630', wears: 'cap', hat: '#8d6d45' }],
];

const crowd =
  (up: boolean): Paint =>
  (ctx) => {
    rug(ctx, 'M-10 706 L250 704 L262 728 L-10 732 Z', '#c9b98f', '#9a8a60');
    for (const one_ of PEOPLE.slice(0, 3)) one(ctx, ...one_, up);
    rug(ctx, 'M-10 778 L186 776 L200 804 L-10 810 Z', '#8fa6bd', '#e8e0c8');
    for (const one_ of PEOPLE.slice(3, 5)) one(ctx, ...one_, up);
    // They have got the second row.
    sheep(ctx, 212, 800, 0.95);
    if (!up) {
      shape(ctx, 'M126 716 h18 v11 h-18 Z', '#c79a3e', 2);
      line(ctx, 'M126 721 l-6 14', 3, '#3b3a44');
    }
    rug(ctx, 'M-10 866 L236 868 L250 898 L-10 902 Z', '#d3b07a', '#8d6d45');
    for (const one_ of PEOPLE.slice(5)) one(ctx, ...one_, up);
    shape(ctx, 'M216 896 L212 872 H252 L248 896 Z', '#b08a4e', 2.2);
    line(ctx, 'M214 880 H250 M213 887 H249 M216 872 C216 852 248 852 248 872', 2, '#6b4a24');
    if (up)
      // Somebody’s hat, and somebody else’s.
      for (const [x, y, colour] of [
        [84, 596, '#e2c677'],
        [178, 612, '#5f7a5a'],
      ] as const) {
        shape(
          ctx,
          `M${x - 20} ${y} C${x - 8} ${y - 8} ${x + 12} ${y - 8} ${x + 22} ${y + 2} C${x + 10} ${y + 6} ${x - 10} ${y + 6} ${x - 20} ${y} Z`,
          colour,
          2,
        );
        shape(
          ctx,
          `M${x - 10} ${y - 3} C${x - 9} ${y - 18} ${x + 11} ${y - 17} ${x + 12} ${y - 1} Z`,
          colour,
          2,
        );
      }
  };
/** Three parishes, on rugs, before anything has happened, and on their feet. */
export const crowdSits = crowd(false);
export const crowdStands = crowd(true);

/** Clouds that lie on each other, lighter above. */
function billows(ctx: Ctx, puffs: [x: number, y: number, r: number][], under: string, over: string): void {
  softly(ctx, 8, () => {
    for (const [x, y, r] of puffs) {
      ctx.fillStyle = under;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.25, r, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = over;
      ctx.beginPath();
      ctx.ellipse(x - r * 0.12, y - r * 0.2, r * 1.02, r * 0.74, 0, 0, 7);
      ctx.fill();
    }
  });
  for (const [x, y, r] of puffs.filter((_, i) => i % 3 === 0))
    line(
      ctx,
      `M${x - r * 0.9} ${y - r * 0.34} C${x - r * 0.7} ${y - r * 0.9} ${x + r * 0.3} ${y - r * 1.06} ${x + r * 0.8} ${y - r * 0.5}`,
      2,
      'rgb(110 112 122 / 34%)',
    );
}

/** What is left of the heap while it smokes. */
const embers = (ctx: Ctx) => {
  const [x, y] = HEAP;
  shade(ctx, x, y + 2, 128, 13);
  shape(
    ctx,
    `M${x - 112} ${y} C${x - 90} ${y - 30} ${x - 40} ${y - 46} ${x} ${y - 44} C${x + 50} ${y - 44} ${x + 96} ${y - 26} ${x + 114} ${y} C${x + 60} ${y + 9} ${x - 60} ${y + 9} ${x - 112} ${y} Z`,
    '#4b4038',
    2.4,
  );
  const roll = dice(23);
  for (let i = 0; i < 46; i++)
    line(
      ctx,
      `M${x + (roll() - 0.5) * 180} ${y - roll() * 34} l${(roll() - 0.5) * 34} ${roll() * 10}`,
      2.4,
      ['#2b2426', '#7a5c36', '#5f7a45', '#e08a3c'][i % 4] as string,
    );
};

/** The second round: it has rolled down the hill, and nobody sees the vale any more. */
export const smoke: Paint = (ctx) => {
  const roll = dice(13);
  const bank: [number, number, number][] = [];
  for (let i = 0; i < 26; i++)
    bank.push([-20 + i * 58, 400 - 40 * Math.sin(i * 0.5) + roll() * 30, 52 + roll() * 34]);
  for (let i = 0; i < 24; i++)
    bank.push([-10 + i * 62, 476 - 26 * Math.sin(i * 0.7 + 1) + roll() * 24, 48 + roll() * 30]);
  billows(ctx, bank, '#cdd0d6', '#f4f2ea');
  embers(ctx);
  billows(
    ctx,
    [
      [1716, 842, 34],
      [1770, 818, 40],
      [1690, 792, 44],
      [1800, 760, 52],
      [1850, 700, 60],
      [1880, 620, 66],
    ],
    '#c6c9d0',
    '#f1efe6',
  );
};

/** The third round: most of it has blown away, and what is left hangs in long veils over the vale. */
export const haze: Paint = (ctx) => {
  softly(ctx, 9, () => {
    for (const [x, y, w, h] of [
      [240, 330, 420, 13],
      [760, 352, 520, 15],
      [420, 404, 520, 12],
      [1130, 316, 330, 12],
    ] as const) {
      ctx.fillStyle = 'rgb(246 244 236 / 82%)';
      ctx.beginPath();
      ctx.ellipse(x, y, w * 0.62, h * 1.3, -0.02, 0, 7);
      ctx.fill();
    }
  });
  embers(ctx);
  softly(ctx, 3, () => {
    line(
      ctx,
      'M1734 872 C1716 830 1764 800 1742 752 C1730 716 1770 690 1760 650',
      15,
      'rgb(236 236 230 / 86%)',
    );
    line(ctx, 'M1764 876 C1780 840 1756 820 1778 786', 10, 'rgb(236 236 230 / 80%)');
  });
};

/** The pie on the stone, half eaten, for as long as the Princess weeps over it. */
export const pieOnStone: Paint = (ctx) => {
  shape(ctx, 'M600 606 L606 624 H640 L646 606 Z', '#b07a3e', 2.2);
  shape(
    ctx,
    'M596 606 C598 588 612 582 628 584 L634 596 L640 590 C648 594 650 600 650 606 C632 612 612 612 596 606 Z',
    '#e0ae62',
    2.2,
  );
};
