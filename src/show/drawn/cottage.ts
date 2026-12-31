import type { Paint } from '../../engine/view/look';
import {
  billows,
  bracken,
  bush,
  type Ctx,
  dice,
  flat,
  INK,
  inside,
  line,
  OAK,
  OAK_DARK,
  OAK_LIGHT,
  plank,
  shape,
  softly,
} from './pen';

/**
 * Home: one room. Everybody stands in front of the things at the wall, with their feet between y 690 and 810, so that no
 * face is lower than y 548. Below that are only the floor and the mat.
 */
export type Time = 'evening' | 'day' | 'night';

const walls =
  (time: Time): Paint =>
  (ctx) => {
    const [light, dark] = {
      evening: ['#ecd2a0', '#b98f5e'],
      day: ['#efe2c0', '#c9b184'],
      night: ['#c9ab7c', '#6c5846'],
    }[time] as [string, string];
    flat(ctx, 'M0 0 H1920 V640 H0 Z', [960, 0, dark], [960, 520, light]);
    // The plaster is old, and the sun or the fire has been at it.
    softly(ctx, 16, () => {
      const roll = dice(7);
      for (let i = 0; i < 46; i++) {
        ctx.fillStyle = i % 2 ? 'rgb(255 244 214 / 16%)' : 'rgb(120 84 48 / 11%)';
        ctx.beginPath();
        ctx.ellipse(roll() * 1920, 80 + roll() * 540, 40 + roll() * 90, 20 + roll() * 40, roll(), 0, 7);
        ctx.fill();
      }
    });
    // The timbers in the wall, and the beams of the low roof.
    for (const x of [246, 700, 1176, 1640]) plank(ctx, x, 74, 34, 570, OAK);
    plank(ctx, -30, 596, 1240, 44, OAK_DARK);
    plank(ctx, 1520, 596, 430, 44, OAK_DARK);
    for (let i = 0; i < 8; i++) {
      const x = 60 + i * 250;
      const out = (x - 960) * 0.34;
      const d = `M${x} 74 L${x + 58} 74 L${x + 66 + out} 0 L${x - 8 + out} 0 Z`;
      shape(ctx, d, i % 2 ? '#5f3f26' : '#6a472b', 2.2);
    }
    plank(ctx, -30, 62, 1980, 40, OAK);
  };

/** Large flagstones, and a mat out of old clothes. */
const floor =
  (time: Time): Paint =>
  (ctx) => {
    const [far, near] = {
      evening: ['#c69e6d', '#6d5140'],
      day: ['#cbb490', '#7d6a56'],
      night: ['#8f7354', '#3f3432'],
    }[time] as [string, string];
    flat(ctx, 'M0 640 H1920 V1080 H0 Z', [0, 640, far], [0, 1080, near]);
    const rows = [640, 672, 712, 764, 832, 922, 1040, 1190];
    const roll = dice(11);
    rows.slice(0, -1).forEach((y, r) => {
      const below = rows[r + 1] as number;
      const wide = 118 + r * 38;
      const start = -200 + (r % 2) * wide * 0.5;
      for (let x = start; x < 2200; ) {
        const w = wide * (0.75 + roll() * 0.6);
        const slant = (at: number, high: number) => 960 + ((at - 960) * (high - 200)) / (y - 200);
        const [a, b] = [x + 5, x + w - 5];
        const d = `M${a + 8} ${y + 4} L${b - 6} ${y + 4} Q${b} ${y + 6} ${slant(b, below)} ${below - 8} Q${slant(b, below) - 4} ${below - 3} ${slant(b, below) - 14} ${below - 3} L${slant(a, below) + 10} ${below - 3} Q${slant(a, below)} ${below - 5} ${a} ${y + 12} Z`;
        ctx.fillStyle = ['rgb(255 236 200 / 22%)', 'rgb(90 60 44 / 16%)', 'rgb(255 236 200 / 9%)'][
          Math.floor(roll() * 3)
        ] as string;
        ctx.fill(new Path2D(d));
        line(ctx, d, 1.7, 'rgb(62 42 30 / 60%)');
        x += w;
      }
    });
    // The mat: rings of rags.
    const colours = ['#7d5a4a', '#a98a5e', '#6f7c74', '#b8a27a', '#8a5f52', '#c2ab80'];
    colours.forEach((colour, i) => {
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.ellipse(850, 900, 330 - i * 50, 82 - i * 12.6, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgb(46 34 30 / 70%)';
      ctx.lineWidth = i === 0 ? 2.6 : 1.5;
      ctx.stroke();
    });
    for (let i = 0; i < 150; i++) {
      const [turn, ring] = [roll() * 6.28, 0.2 + roll() * 0.78];
      const [x, y] = [850 + Math.cos(turn) * 330 * ring, 900 + Math.sin(turn) * 82 * ring];
      line(ctx, `M${x} ${y} l${-Math.sin(turn) * 12} ${Math.cos(turn) * 3}`, 1.3, 'rgb(46 34 30 / 45%)');
    }
  };

/** Out of planks, with long iron hinges, in a frame. What is over `half` stands open, and one looks out. */
function door(ctx: Ctx, x: number, y: number, w: number, foot: number, half?: number): void {
  plank(ctx, x - 24, y - 26, w + 48, 28, OAK_DARK);
  plank(ctx, x - 24, y, 24, foot - 6 - y, OAK_DARK);
  plank(ctx, x + w, y, 24, foot - 6 - y, OAK_DARK);
  const top = half ?? y;
  const many = 5;
  for (let i = 0; i < many; i++)
    plank(ctx, x + (w * i) / many, top, w / many, foot - top - 6, i % 2 ? '#8d6440' : '#966c46', 1.8);
  for (const at of half === undefined ? [y + 60, foot - 90] : [foot - 60, half + 34]) {
    shape(ctx, `M${x} ${at - 9} L${x + w * 0.72} ${at - 5} q14 5 0 10 L${x} ${at + 9} Z`, '#3a3634', 1.8);
    for (const dx of [14, 48, 82]) shape(ctx, `M${x + dx} ${at - 3} a3 3 0 1 0 0.1 0 Z`, '#8b8580', 0);
  }
  if (half !== undefined) {
    plank(ctx, x - 6, half - 12, w + 12, 16, OAK_LIGHT);
    // The bolt, which nobody has shot.
    shape(
      ctx,
      `M${x + w - 74} ${half + 70} l62 0 l0 14 l-62 0 Z M${x + w - 46} ${half + 58} l8 0 l0 14 l-8 0 Z`,
      '#4b4743',
      1.8,
    );
  } else
    shape(
      ctx,
      `M${x + w - 34} ${y + (foot - y) * 0.5} l22 0 l0 34 l-22 0 Z M${x + w - 30} ${y + (foot - y) * 0.5 + 12} l-22 4 l0 7 l22 0 Z`,
      '#4b4743',
      1.8,
    );
  // The step runs to the same point as the joints of the floor.
  const nearer = (at: number) => 960 + (at - 960) * 1.046;
  const step = `M${x - 30} ${foot - 6} H${x + w + 30} L${nearer(x + w + 30)} ${foot + 12} H${nearer(x - 30)} Z`;
  flat(ctx, step, [0, foot - 6, '#d9c8a6'], [0, foot + 12, '#9f8d72']);
  line(ctx, step, 2);
}

/** What one sees of the hill through the upper half of the door. */
const outside =
  (time: Time): Paint =>
  (ctx) => {
    const d = 'M1690 240 H1890 V450 H1690 Z';
    inside(ctx, d, () => {
      const [above, below, grass, shade] = {
        evening: ['#9db0c2', '#f6c988', '#7f8646', '#596638'],
        day: ['#8fb8d6', '#eef0dc', '#86a84e', '#5f8640'],
        night: ['#1d2440', '#3c4768', '#2f3c40', '#222c34'],
      }[time] as [string, string, string, string];
      flat(ctx, d, [0, 240, above], [0, 400, below]);
      if (time === 'night')
        for (const [x, y] of [
          [1712, 262],
          [1760, 290],
          [1800, 256],
          [1846, 300],
          [1870, 264],
          [1736, 322],
        ] as const)
          shape(ctx, `M${x} ${y} a2.2 2.2 0 1 0 0.1 0 Z`, '#f4eecb', 0);
      flat(ctx, 'M1690 420 C1740 392 1800 352 1890 330 V480 H1690 Z', [1690, 380, grass], [1890, 470, shade]);
      shape(
        ctx,
        'M1700 480 C1740 440 1790 420 1850 352 L1862 352 C1812 424 1776 446 1748 480 Z',
        time === 'night' ? '#56606c' : '#eadfb8',
        0,
      );
      if (time !== 'night')
        for (const [x, y, r] of [
          [1716, 408, 12],
          [1872, 340, 11],
        ] as const)
          bush(ctx, x, y, r, '#5d7a42', '#3f5a38');
    });
    line(ctx, d, 2.4);
  };

const doors: Paint = (ctx) => {
  // They are in the wall, so their feet are where the wall meets the floor.
  door(ctx, 40, 250, 190, 646);
  door(ctx, 1690, 240, 200, 646, 450);
};

/** Natural history on the left, in brown. Fairy tales on the right, in colours. */
const shelf: Paint = (ctx) => {
  const roll = dice(5);
  const [x, w] = [300, 252];
  shape(ctx, `M${x} 168 H${x + w} V362 H${x} Z`, '#4a3222', 2.6);
  // Small old books: the largest is as high as a hand is long.
  for (const [row, foot] of [
    [0, 226],
    [1, 291],
    [2, 356],
  ] as const) {
    let at = x + 14;
    const middle = x + w / 2;
    while (at < x + w - 26) {
      const thick = 9 + roll() * 11;
      const high = 33 + roll() * 15;
      const brown = at < middle;
      const colour = brown
        ? ['#7a5a3a', '#8d6d45', '#5e4a34', '#6d6a48', '#9a7c50'][Math.floor(roll() * 5)]
        : ['#4f7a6a', '#4c6c94', '#c9a03c', '#7c5580', '#5f8f4c', '#c77f3a'][Math.floor(roll() * 6)];
      if (at < middle && at + thick > middle - 4) {
        at = middle + 5;
        continue;
      }
      shape(ctx, `M${at} ${foot - high} h${thick} V${foot} H${at} Z`, colour as string, 1.8);
      line(
        ctx,
        `M${at + 3} ${foot - high + 9} h${thick - 6} M${at + 3} ${foot - high + 13} h${thick - 6}`,
        1.6,
        brown ? '#d8c08a' : '#f3dc96',
      );
      at += thick + 1.5;
    }
    plank(ctx, x - 12, foot, w + 24, row === 2 ? 12 : 9, OAK_LIGHT, 2.2);
  }
  plank(ctx, x - 12, 158, w + 24, 12, OAK_LIGHT, 2.2);
  line(ctx, `M${x + w / 2} 171 V225 M${x + w / 2} 236 V290 M${x + w / 2} 301 V355`, 5, OAK);
};

/**
 * A big boot of somebody who lies on his back. It is drawn as it stands, with the toe to the right and the heel at the
 * bottom, and then laid down: `turn` is how far the toe has come up, in degrees.
 */
function boot(ctx: Ctx, x: number, y: number, by: number, turn: number, colour: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((-turn * Math.PI) / 180);
  ctx.scale(by, by);
  // The stocking, the sole with its heel, and the leather.
  shape(ctx, 'M-22 -70 L-20 -126 L10 -126 L12 -70 Z', '#8f8a80', 2);
  shape(ctx, 'M-34 -4 L62 -4 C70 -4 70 7 62 8 L0 8 L-3 5 L-5 16 L-35 16 C-37 8 -37 2 -34 -4 Z', '#33261f', 2);
  shape(
    ctx,
    'M-27 -82 C-13 -87 4 -87 16 -82 C16 -66 17 -54 24 -45 C34 -35 50 -36 60 -25 C68 -16 67 -8 63 -3 L-33 -3 C-37 -16 -34 -31 -30 -45 C-27 -57 -29 -70 -27 -82 Z',
    colour,
    2.4,
  );
  // The rim, the cap over the toes, the seam of the heel and the laces.
  line(ctx, 'M-27 -73 C-13 -78 4 -78 16 -73', 1.8);
  line(ctx, 'M44 -34 C37 -24 37 -13 42 -3', 2);
  line(ctx, 'M-31 -34 C-20 -32 -15 -20 -16 -3', 1.6);
  line(ctx, 'M2 -66 L16 -69 M4 -55 L18 -59 M9 -44 L23 -49 M17 -35 L31 -42', 3, '#e3d2a6');
  ctx.restore();
}

/** The bed, with somebody in it or not. */
const bed =
  (father: boolean): Paint =>
  (ctx) => {
    // As long as a bed for somebody who is not as tall as he is.
    ctx.translate(276, 692);
    ctx.scale(0.8, 0.8);
    ctx.translate(-262, -692);
    ctx.fillStyle = 'rgb(50 32 26 / 40%)';
    ctx.beginPath();
    ctx.ellipse(486, 690, 250, 16, 0, 0, 7);
    ctx.fill();
    plank(ctx, 262, 420, 30, 272, OAK);
    plank(ctx, 676, 500, 28, 192, OAK);
    plank(ctx, 288, 612, 392, 44, OAK_LIGHT);
    plank(ctx, 288, 446, 18, 170, OAK_DARK);
    // The pillow.
    shape(
      ctx,
      'M296 560 C286 520 300 494 336 496 C372 492 404 500 402 530 C406 566 380 580 344 578 C318 580 302 576 296 560 Z',
      '#ece4cc',
      2.4,
    );
    line(ctx, 'M312 512 q12 14 4 32 M384 508 q-14 12 -6 30', 1.5, '#b5a584');
    if (father) {
      // Something is under it from end to end, and it has boots on. A little grey hair looks out at the pillow.
      shape(ctx, 'M352 540 L352 486 C366 474 392 478 400 498 L404 540 Z', '#dba381', 2);
      const hair =
        'M318 546 C300 516 310 482 334 472 C340 462 352 462 356 468 C368 464 380 472 382 482 C370 484 362 490 360 502 C358 516 356 530 356 546 Z';
      shape(ctx, hair, '#b3ada3', 2);
      inside(ctx, hair, () =>
        line(
          ctx,
          'M356 476 C336 482 322 500 324 530 M364 476 C344 484 334 504 336 536 M350 470 C330 476 314 494 314 522 M368 482 C352 490 346 508 346 540',
          1.7,
          '#7b766e',
        ),
      );
      // One ear, as far as the quilt lets it.
      shape(
        ctx,
        'M364 500 C360 488 368 480 376 484 C383 488 380 500 374 508 C368 510 365 506 364 500 Z',
        '#d2946f',
        1.8,
      );
      line(ctx, 'M368 498 C367 491 372 488 375 491', 1.3, '#8f5a40');
      // The bed is too short for him.
      boot(ctx, 710, 478, 0.66, 102, '#5b4526');
      boot(ctx, 722, 487, 0.7, 76, '#75592f');
    }
    const quilt = father
      ? 'M352 516 C392 480 440 470 486 486 C520 476 548 482 566 464 C588 442 620 438 636 450 C648 470 652 500 660 526 L682 560 C688 600 684 624 678 640 C560 650 420 650 312 638 C300 600 310 560 352 516 Z'
      : 'M330 556 C420 540 580 542 676 552 C684 590 682 620 678 640 C560 650 420 650 312 638 C304 604 308 570 330 556 Z';
    shape(ctx, quilt, '#c9b184', 0);
    inside(ctx, quilt, () => {
      const colours = ['#8aa0a4', '#c2a56a', '#a3725a', '#d9caa0', '#7f8f64', '#b98f6a', '#6f8298'];
      const roll = dice(23);
      for (let r = -1; r < 5; r++)
        for (let i = 0; i < 11; i++) {
          const [x, y] = [306 + i * 36 + r * 2, 470 + r * 37 + Math.sin(i * 0.7) * 8];
          shape(
            ctx,
            `M${x} ${y} l36 ${Math.cos(i * 0.7) * 6} l2 37 l-36 ${-Math.cos(i * 0.7) * 6} Z`,
            colours[Math.floor(roll() * 7)] as string,
            1.5,
            '#5b4a3c',
          );
        }
      if (father) {
        // The hills and valleys of somebody under a quilt.
        softly(ctx, 7, () => {
          line(
            ctx,
            'M420 500 C440 540 450 580 430 640 M540 500 C526 550 530 590 552 640 M610 520 C606 560 612 600 620 640',
            16,
            'rgb(60 40 36 / 40%)',
          );
          line(
            ctx,
            'M470 500 C486 550 484 590 490 630 M580 512 C578 550 584 590 588 630',
            14,
            'rgb(255 244 214 / 45%)',
          );
        });
      }
    });
    line(ctx, quilt, 2.6);
  };

/** What lies in the window: the hill, or in the night an eye. */
const view =
  (time: Time): Paint =>
  (ctx) => {
    const d = 'M752 182 H958 V378 H752 Z';
    inside(ctx, d, () => {
      if (time === 'night') {
        flat(ctx, d, [0, 180, '#234a70'], [0, 380, '#3b7394']);
        const roll = dice(31);
        for (let row = 0; row < 9; row++)
          for (let i = 0; i < 10; i++) {
            const [x, y] = [742 + i * 24 + (row % 2) * 12, 184 + row * 24];
            line(ctx, `M${x} ${y} q12 ${15 + roll() * 3} 24 0`, 2, '#1b3a59');
          }
        const eye = 'M766 292 C800 226 906 222 946 286 C910 344 806 348 766 292 Z';
        shape(ctx, eye, '#fbf0c8', 4);
        inside(ctx, eye, () => {
          ctx.translate(34, 0);
          shape(ctx, 'M858 232 a52 52 0 1 0 0.1 0 Z', '#c98a2c', 3);
          shape(ctx, 'M858 246 a38 38 0 1 0 0.1 0 Z', '#e2ad48', 0);
          shape(ctx, 'M860 244 C874 264 874 304 860 324 C846 304 846 264 860 244 Z', '#1f1a22', 0);
          shape(ctx, 'M880 258 a9 9 0 1 0 0.1 0 Z', '#ffffff', 0);
          ctx.translate(-34, 0);
          shape(ctx, 'M750 296 C786 212 910 206 960 288 L960 180 L750 180 Z', '#3d7596', 3);
        });
        line(ctx, 'M756 312 C800 366 916 362 958 304 M762 224 C810 188 900 186 950 220', 3, '#1b3a59');
        return;
      }
      const [above, below, far, grass] = (
        time === 'evening'
          ? ['#a9b4be', '#f8c67e', '#a98f62', '#76803f']
          : ['#8fb8d6', '#f0f1dd', '#a9c07a', '#7fa24a']
      ) as [string, string, string, string];
      flat(ctx, d, [0, 180, above], [0, 300, below]);
      // In the evening the sun goes down on the other side of the house.
      if (time !== 'evening') {
        softly(ctx, 3, () => {
          ctx.fillStyle = '#fdfaf0';
          for (const [x, y, w] of [
            [800, 214, 26],
            [826, 208, 22],
            [846, 216, 20],
          ] as const) {
            ctx.beginPath();
            ctx.ellipse(x, y, w, 10, 0, 0, 7);
            ctx.fill();
          }
        });
      }
      flat(ctx, 'M740 316 C800 300 850 306 970 286 V400 H740 Z', [740, 300, far], [960, 380, far]);
      flat(
        ctx,
        'M740 348 C816 336 838 232 892 211 C918 202 946 204 970 206 V400 H740 Z',
        [740, 330, grass],
        [970, 300, grass],
      );
      // The bank of chalk with the cave, whole in one pane.
      shape(
        ctx,
        'M888 265 C884 256 890 250 889 242 C893 232 902 233 906 226 C916 221 926 226 934 226 C943 230 942 239 947 246 C950 254 948 260 950 265 Z',
        '#eee4c4',
        1.2,
      );
      shape(
        ctx,
        'M899 265 C901 256 899 250 905 243 C912 235 922 234 928 241 C934 248 932 257 937 265 Z',
        '#3a2f38',
        0,
      );
      // The turf hangs over it.
      line(
        ctx,
        'M889 243 l2 6 M893 234 l1 7 M900 229 l1 6 M908 224 l0 7 M917 222 l1 6 M926 223 l-1 7 M934 225 l1 6 M941 230 l-1 7 M946 240 l1 6',
        2,
        grass,
      );
      shape(ctx, 'M790 400 C810 366 886 330 912 267 L924 267 C906 336 838 370 828 400 Z', '#efe3bd', 0);
    });
  };

const window: Paint = (ctx) => {
  plank(ctx, 734, 164, 242, 18, OAK_LIGHT);
  plank(ctx, 734, 182, 18, 200, OAK_LIGHT);
  plank(ctx, 958, 182, 18, 200, OAK_LIGHT);
  // Four panes, so that one can look out, or in.
  plank(ctx, 850, 182, 10, 198, OAK_LIGHT, 1.8);
  plank(ctx, 752, 274, 206, 10, OAK_LIGHT, 1.8);
  plank(ctx, 722, 380, 266, 20, OAK_LIGHT);
};

/** Bowls and a loaf. For five in the night, and a bucket for whoever is outside. */
const table =
  (time: Time): Paint =>
  (ctx) => {
    ctx.fillStyle = 'rgb(50 32 26 / 40%)';
    ctx.beginPath();
    ctx.ellipse(870, 682, 175, 12, 0, 0, 7);
    ctx.fill();
    if (time === 'night') {
      // The bucket is for the guest at the window.
      ctx.fillStyle = 'rgb(50 32 26 / 40%)';
      ctx.beginPath();
      ctx.ellipse(1070, 688, 34, 5, 0, 0, 7);
      ctx.fill();
      shape(ctx, 'M1044 634 L1094 634 L1087 688 L1051 688 Z', '#a87a4c', 2.4);
      line(ctx, 'M1046 648 H1092 M1049 674 H1089', 4, '#4b4743');
      shape(ctx, 'M1044 634 a25 6 0 1 0 50 0 a25 6 0 1 0 -50 0 Z', '#6b4a30', 2);
      line(ctx, 'M1046 632 C1049 604 1089 604 1092 632', 3, '#4b4743');
    }
    for (const x of [744, 972]) plank(ctx, x, 554, 24, 128, OAK_DARK);
    plank(ctx, 752, 640, 236, 14, OAK_DARK);
    // As high as a table is. One sees a little of its top.
    ctx.translate(0, -26);
    shape(ctx, 'M724 554 L1020 554 L1034 580 L710 580 Z', '#b98c5a', 2.4);
    plank(ctx, 710, 580, 324, 16, OAK);
    const bowl = (x: number, y: number, w: number) => {
      shape(
        ctx,
        `M${x - w} ${y - 8} C${x - w * 0.8} ${y + w * 0.5} ${x + w * 0.8} ${y + w * 0.5} ${x + w} ${y - 8} Z`,
        '#c9b184',
        2,
      );
      shape(
        ctx,
        `M${x - w} ${y - 8} a${w} ${w * 0.3} 0 1 0 ${w * 2} 0 a${w} ${w * 0.3} 0 1 0 ${-w * 2} 0 Z`,
        '#8d6a48',
        1.8,
      );
    };
    const candle = (x: number, y: number) => {
      const glow = ctx.createRadialGradient(x, y - 56, 2, x, y - 56, 90);
      glow.addColorStop(0, 'rgb(255 226 140 / 75%)');
      glow.addColorStop(1, 'rgb(255 210 120 / 0%)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 90, y - 146, 180, 180);
      shape(ctx, `M${x - 16} ${y - 4} a16 6 0 1 0 32 0 a16 6 0 1 0 -32 0 Z`, '#8d8a80', 2);
      shape(
        ctx,
        `M${x - 4.5} ${y - 42} L${x + 4.5} ${y - 42} L${x + 5} ${y - 6} L${x - 5} ${y - 6} Z`,
        '#f4ead0',
        1.8,
      );
      shape(
        ctx,
        `M${x} ${y - 72} C${x + 12} ${y - 56} ${x + 6} ${y - 46} ${x} ${y - 45} C${x - 6} ${y - 46} ${x - 12} ${y - 56} ${x} ${y - 72} Z`,
        '#ffd35c',
        0,
      );
    };
    const loaf = (x: number, y: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(0.62, 0.62);
      ctx.translate(-x, -y);
      shape(
        ctx,
        `M${x - 44} ${y} C${x - 54} ${y - 34} ${x - 24} ${y - 48} ${x + 4} ${y - 46} C${x + 40} ${y - 46} ${x + 54} ${y - 24} ${x + 44} ${y} Z`,
        '#b9793e',
        2.2,
      );
      line(
        ctx,
        `M${x - 20} ${y - 38} l10 16 M${x + 2} ${y - 42} l10 18 M${x + 24} ${y - 38} l8 14`,
        2,
        '#7a4a24',
      );
      ctx.restore();
    };
    if (time === 'night') {
      for (const x of [752, 808, 944, 996]) bowl(x, 566, 18);
      bowl(864, 573, 18);
      candle(904, 562);
    } else {
      loaf(800, 566);
      bowl(892, 568, 20);
      if (time === 'evening') candle(970, 562);
      else {
        // A jug for the milk, with a mouth that one looks into and a handle.
        const handle = 'M986 530 C1002 526 1004 550 988 554';
        line(ctx, handle, 7, INK);
        line(ctx, handle, 3.4, '#8fa0a0');
        shape(
          ctx,
          'M962 568 C950 554 954 540 964 534 L963 523 H985 L984 534 C994 540 998 554 986 568 C978 571 970 571 962 568 Z',
          '#8fa0a0',
          2.2,
        );
        shape(ctx, 'M963 523 a11 3.6 0 1 0 22 0 a11 3.6 0 1 0 -22 0 Z', '#4f5c5e', 1.8);
      }
    }
  };

/** The line over the hearth end of the room, from one nail to another. It is there when nothing hangs on it. */
const pegs: Paint = (ctx) => {
  line(ctx, 'M992 205 Q1086 224 1192 200', 3, '#6b5540');
  for (const [x, y] of [
    [992, 204],
    [1192, 199],
  ] as const)
    shape(ctx, `M${x} ${y - 4} a4 4 0 1 0 0.1 0 Z`, '#3a3634', 0);
};

/** A stone hearth with an oak beam, the kettle on its hook, the pot of the stew, and the hat of Father. */
const hearth =
  (time: Time): Paint =>
  (ctx) => {
    const all = 'M1210 690 V250 L1244 102 H1486 L1520 250 V690 Z';
    shape(ctx, all, '#b9a78a', 0);
    inside(ctx, all, () => {
      const roll = dice(17);
      const colours = ['#c6b596', '#a99678', '#b8a88e', '#9d8b74', '#cdbf9f'];
      for (let y = 102, r = 0; y < 690; r++) {
        const h = 34 + roll() * 16;
        for (let x = 1190 - (r % 2) * 40; x < 1540; ) {
          const w = 58 + roll() * 52;
          shape(
            ctx,
            `M${x + 5} ${y + 3} L${x + w - 7} ${y + 2} Q${x + w - 1} ${y + 3} ${x + w - 2} ${y + 9} L${x + w - 3} ${y + h - 6} Q${x + w - 5} ${y + h - 1} ${x + w - 11} ${y + h - 2} L${x + 7} ${y + h - 1} Q${x + 1} ${y + h - 3} ${x + 2} ${y + h - 9} L${x + 1} ${y + 9} Z`,
            colours[Math.floor(roll() * 5)] as string,
            1.6,
            '#6f5c48',
          );
          x += w;
        }
        y += h;
      }
    });
    line(ctx, all, 2.8);
    const hole = 'M1250 684 V420 Q1365 384 1480 420 V684 Z';
    flat(ctx, hole, [0, 400, '#2b2026'], [0, 690, '#4a2f28']);
    inside(ctx, hole, () => {
      const glow = ctx.createRadialGradient(1366, 650, 10, 1366, 640, 190);
      glow.addColorStop(0, time === 'day' ? 'rgb(240 150 70 / 55%)' : 'rgb(255 170 70 / 95%)');
      glow.addColorStop(1, 'rgb(200 90 40 / 0%)');
      ctx.fillStyle = glow;
      ctx.fillRect(1240, 380, 260, 320);
    });
    line(ctx, hole, 3);
    // Logs, and the fire on them.
    if (time !== 'day') {
      shape(
        ctx,
        'M1366 548 C1400 590 1424 610 1410 660 L1322 660 C1306 622 1330 600 1340 570 C1350 590 1356 580 1366 548 Z',
        '#f08a34',
        0,
      );
      shape(
        ctx,
        'M1370 586 C1392 612 1402 632 1392 662 L1340 662 C1334 636 1350 624 1354 604 C1360 616 1366 606 1370 586 Z',
        '#ffd35c',
        0,
      );
    } else {
      shape(
        ctx,
        'M1366 604 C1384 624 1392 640 1384 660 L1346 660 C1340 640 1352 634 1354 620 C1360 628 1362 618 1366 604 Z',
        '#f0a044',
        0,
      );
    }
    for (const [x, y, turn] of [
      [1318, 664, -0.12],
      [1330, 676, 0.1],
      [1376, 668, 0.02],
    ] as const) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(turn);
      shape(ctx, 'M-22 -9 L64 -9 L64 9 L-22 9 Z', '#6a4630', 2);
      shape(ctx, 'M64 -9 a7 9 0 1 0 0.1 0 Z', '#c79a64', 1.8);
      ctx.restore();
    }
    // The hook, and the kettle on it.
    line(ctx, 'M1366 406 V520 q0 9 8 8', 4, '#1f1b1d');
    ctx.save();
    ctx.translate(1366, 590);
    ctx.scale(0.72, 0.72);
    ctx.translate(-1366, -590);
    line(ctx, 'M1330 534 C1332 494 1402 494 1404 534', 5, '#1f1b1d');
    shape(
      ctx,
      'M1322 556 C1318 530 1340 518 1367 518 C1394 518 1416 530 1412 556 C1410 580 1392 590 1367 590 C1342 590 1324 580 1322 556 Z',
      '#46403f',
      2.6,
      '#1b1719',
    );
    shape(
      ctx,
      'M1410 548 C1426 546 1428 530 1440 526 L1444 534 C1438 546 1432 566 1408 566 Z',
      '#46403f',
      2.4,
      '#1b1719',
    );
    shape(ctx, 'M1340 520 C1350 510 1384 510 1394 520 Z', '#5a5250', 2, '#1b1719');
    shape(ctx, 'M1330 548 C1334 534 1350 528 1360 528', 'rgb(0 0 0 / 0%)', 3, '#a59a92');
    ctx.restore();
    // The beam, with what stands on it: a jug and two plates.
    plank(ctx, 1196, 330, 340, 44, OAK_DARK);
    plank(ctx, 1190, 318, 352, 16, OAK_LIGHT);
    shape(
      ctx,
      'M1252 318 C1240 296 1246 276 1258 270 L1258 260 L1282 260 L1282 270 C1296 276 1300 298 1288 318 Z',
      '#9aa79c',
      2,
    );
    shape(ctx, 'M1258 261 a12 3.6 0 1 0 24 0 a12 3.6 0 1 0 -24 0 Z', '#5a665f', 1.8);
    shape(ctx, 'M1330 268 a25 25 0 1 0 0.1 0 Z', '#d9ccb0', 2);
    shape(ctx, 'M1330 278 a15 15 0 1 0 0.1 0 Z', '#c2b08e', 1.4);
    // His hat has a quiet week: it lies on the beam, as wide as two heads.
    ctx.save();
    ctx.translate(1462, 318);
    ctx.scale(0.8, 0.8);
    ctx.translate(-1462, -304);
    shape(
      ctx,
      'M1410 290 C1424 274 1436 272 1440 262 C1444 238 1480 238 1486 260 C1490 272 1500 276 1512 292 C1480 304 1440 304 1410 290 Z',
      '#7a6248',
      2.4,
    );
    line(ctx, 'M1438 272 C1454 282 1474 282 1488 270', 5, '#4a392a');
    ctx.restore();
    // The stone before the fire.
    shape(ctx, 'M1190 684 H1540 L1582 716 H1207 Z', '#a8977c', 2.4);
  };

/** The light of the hour over everything: from the window, from the door, from the fire. */
const light =
  (time: Time): Paint =>
  (ctx) => {
    const spot = (x: number, y: number, r: number, colour: string, how: GlobalCompositeOperation) => {
      const glow = ctx.createRadialGradient(x, y, r * 0.05, x, y, r);
      glow.addColorStop(0, `rgb(${colour} / 70%)`);
      glow.addColorStop(0.5, `rgb(${colour} / 28%)`);
      glow.addColorStop(1, `rgb(${colour} / 0%)`);
      ctx.globalCompositeOperation = how;
      ctx.fillStyle = glow;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.globalCompositeOperation = 'source-over';
    };
    const over = (colour: string) => {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = colour;
      ctx.fillRect(0, 0, 1920, 1080);
      ctx.globalCompositeOperation = 'source-over';
    };
    const beam = (d: string, colour: string) =>
      softly(ctx, 12, () => {
        ctx.fillStyle = colour;
        ctx.fill(new Path2D(d));
      });
    if (time === 'day') {
      beam('M770 690 L930 690 L800 860 L560 860 Z', 'rgb(255 246 206 / 34%)');
      beam('M1700 654 L1880 654 L1690 800 L1440 800 Z', 'rgb(255 246 206 / 40%)');
      spot(1366, 640, 260, '255 180 100', 'soft-light');
    } else if (time === 'evening') {
      over('#e8c9a6');
      beam('M1700 654 L1880 654 L1590 826 L1300 826 Z', 'rgb(255 206 120 / 42%)');
      spot(1366, 620, 620, '255 176 84', 'soft-light');
      spot(960, 520, 420, '255 206 120', 'soft-light');
    } else {
      over('#a99a9a');
      spot(1366, 610, 760, '255 170 84', 'soft-light');
      spot(904, 500, 520, '255 214 130', 'soft-light');
      spot(1366, 640, 300, '255 150 70', 'screen');
    }
  };

/** A little darker at the edge that is next to us, where the words are. */
const near: Paint = (ctx) => {
  const down = ctx.createLinearGradient(0, 880, 0, 1080);
  down.addColorStop(0, 'rgb(40 26 24 / 0%)');
  down.addColorStop(1, 'rgb(40 26 24 / 18%)');
  ctx.fillStyle = down;
  ctx.fillRect(0, 880, 1920, 200);
};

export const cottageAt = (time: Time): Paint[] => [
  walls(time),
  floor(time),
  outside(time),
  doors,
  shelf,
  view(time),
  window,
  pegs,
  hearth(time),
  bed(time !== 'night'),
  table(time),
  light(time),
  near,
];

/**
 * What is not as by day in the evening: the sky, and a candle where the jug was. The hill keeps its painting and only gets another
 * light. When it was drawn anew, brown before a brown sky, the cave became a rainbow or went away.
 */
const DOOR_SKY = 'M1688 236 H1894 V316 C1800 338 1740 378 1688 406 Z';
const WINDOW_SKY = 'M750 176 H964 V194 C934 190 908 194 886 202 C856 214 836 250 818 292 L750 302 Z';
export const changesInTheEvening: Paint = (ctx) =>
  shape(ctx, `${WINDOW_SKY} ${DOOR_SKY} M946 458 H1010 V547 H946 Z`, '#000', 0);

/** And in the night: the hill is only a dark shape, Father has got up, the table is laid for five, and a bucket stands beside it. */
export const changesInTheNight: Paint = (ctx) =>
  shape(
    ctx,
    `M750 176 H964 V382 H750 Z M1688 236 H1894 V452 H1688 Z M262 472 H664 V702 H262 Z M716 494 H1030 V554 H716 Z M884 456 H926 V500 H884 Z M1032 594 H1108 V700 H1032 Z`,
    '#000',
    0,
  );

/** Mother’s red flannel petticoat, hung up to dry over her head. */
export const petticoat: Paint = (ctx) => {
  ctx.translate(1086, 212);
  ctx.scale(0.86, 0.86);
  ctx.translate(-1086, -212);
  const all =
    'M1034 212 C1066 222 1102 222 1138 212 C1142 262 1158 318 1174 378 C1160 392 1150 380 1138 392 C1126 402 1114 386 1102 396 C1090 404 1080 388 1068 396 C1056 402 1046 386 1034 390 C1022 392 1010 382 1000 374 C1018 318 1030 262 1034 212 Z';
  shape(ctx, all, '#c23a30', 0);
  inside(ctx, all, () => {
    line(
      ctx,
      'M1052 232 C1046 290 1036 340 1026 384 M1080 232 C1078 290 1072 344 1066 392 M1108 232 C1112 290 1116 344 1122 390 M1126 228 C1134 280 1144 330 1154 380',
      5,
      '#8f231f',
    );
    line(ctx, 'M1064 236 C1060 290 1052 340 1046 384 M1094 236 C1096 290 1096 340 1096 388', 4, '#de6a58');
    line(ctx, 'M1004 356 Q1088 388 1172 358', 3, '#8f231f');
    line(ctx, 'M1030 224 Q1086 236 1142 224', 8, '#a32f29');
  });
  line(ctx, all, 2.8);
  for (const [x, y] of [
    [1046, 206],
    [1128, 206],
  ] as const)
    plank(ctx, x - 5, y - 10, 10, 30, '#c7a472', 1.6);
};

/** Whole fronds, thrown down across each other. */
const fronds: Paint = (ctx) => {
  for (const [from, over, to, wide, colour] of [
    [[1690, 676], [1622, 580], [1540, 660], 32, '#5f6a34'],
    [[1532, 678], [1600, 574], [1690, 650], 32, '#6d7238'],
    [[1668, 690], [1630, 600], [1560, 616], 30, '#7d7a3a'],
    [[1560, 692], [1586, 604], [1664, 612], 30, '#66753a'],
    [[1694, 692], [1636, 624], [1538, 694], 30, '#8f7c3c'],
    [[1530, 694], [1598, 626], [1692, 692], 30, '#74793a'],
    [[1650, 698], [1610, 646], [1562, 698], 26, '#9a7f3e'],
    [[1584, 700], [1626, 650], [1672, 700], 26, '#7f8340'],
  ] as const)
    bracken(ctx, [...from], [...over], [...to], wide, colour, '#3f3a1e');
};

/** A heap of fern that has come in out of the rain, and what has run out of it. */
export const wetBracken: Paint = (ctx) => {
  shape(
    ctx,
    'M1522 700 C1536 688 1576 694 1600 688 C1640 684 1662 694 1700 692 C1716 700 1690 708 1672 708 C1650 716 1626 708 1600 714 C1566 718 1536 712 1522 700 Z',
    'rgb(120 140 150 / 75%)',
    0,
  );
  fronds(ctx);
};

/**
 * Only smoke: no flame, and one can not see the kettle. The opening is dark, the wet leaves lie on what was the fire, and the
 * smoke wells up from them, out under the arch and over the mantelpiece. As long as something of the fire was seen beside
 * it, and nothing under it, the painter lit a new one every time.
 */
export const kitchenSmoke: Paint = (ctx) => {
  const dark = ctx.createLinearGradient(0, 400, 0, 690);
  dark.addColorStop(0, '#2b2625');
  dark.addColorStop(1, '#4a4341');
  ctx.fillStyle = dark;
  ctx.fill(new Path2D('M1247 690 V434 C1290 392 1438 392 1482 434 V690 Z'));
  // The same heap as on the floor, where the fire was, and as wide as the opening.
  ctx.save();
  ctx.translate(1364, 694);
  ctx.scale(1.18, 1.05);
  ctx.translate(-1612, -700);
  fronds(ctx);
  ctx.restore();
  billows(
    ctx,
    [
      [1366, 598, 42],
      [1322, 562, 46],
      [1408, 556, 50],
      [1364, 520, 62],
      [1314, 480, 46],
      [1414, 468, 54],
      [1356, 436, 62],
    ],
    '#a3a09d',
    'rgb(222 219 212 / 80%)',
  );
  billows(
    ctx,
    [
      [1330, 376, 54],
      [1404, 384, 58],
      [1372, 316, 58],
      [1432, 296, 48],
      [1400, 240, 46],
      [1450, 208, 36],
      [1424, 168, 28],
    ],
    '#b7b4af',
    'rgb(238 235 228 / 82%)',
  );
};

/** Nine flags, all the way down to the inn, as small as they are from up here. */
export const flagsOutside: Paint = (ctx) => {
  inside(
    ctx,
    'M752 182 H849 V273 H752 Z M860 182 H958 V273 H860 Z M752 285 H849 V378 H752 Z M860 285 H958 V378 H860 Z',
    () => {
      const at = (t: number): [number, number] => [910 - 150 * t, 296 + 62 * t + 26 * t * (1 - t)];
      line(
        ctx,
        Array.from({ length: 21 }, (_, i) => `${i ? 'L' : 'M'}${at(i / 20).join(' ')}`).join(' '),
        1.8,
        '#6f5a3a',
      );
      for (let i = 0; i < 9; i++) {
        const [x, y] = at(0.05 + i * 0.112);
        shape(
          ctx,
          `M${x - 7} ${y - 2} L${x + 6} ${y + 2} L${x - 2} ${y + 17} Z`,
          ['#e6b63e', '#f7efda', '#3f7d4a', '#3f6696'][i % 4] as string,
          1.4,
        );
      }
    },
  );
};

/** A long one and a short one, up there. */
export const twoOutside: Paint = (ctx) => {
  inside(ctx, 'M860 182 H958 V273 H860 Z M860 285 H958 V378 H860 Z', () => {
    // He lies with his head up, and is not much more than a back, a neck and an ear from here.
    ctx.translate(-2, 32);
    shape(
      ctx,
      'M862 318 C858 306 864 298 876 297 C886 291 898 293 903 296 C908 288 904 272 910 264 C916 257 926 260 931 265 C935 270 931 275 925 275 L919 276 C918 288 922 306 914 318 Z',
      '#2f6d9c',
      1.8,
    );
    shape(ctx, 'M880 318 C884 308 902 306 908 300 C912 306 914 312 912 318 Z', '#a9c98a', 0);
    shape(ctx, 'M911 266 L896 259 L906 273 Z', '#3f82b4', 1.5);
    line(
      ctx,
      'M868 298 l3 -5 l4 4 M880 294 l3 -5 l4 4 M892 293 l3 -5 l4 5 M902 288 l-5 -3 l6 -3',
      1.8,
      '#d9a63a',
    );
    shape(ctx, 'M920 265 a1.6 1.6 0 1 0 0.1 0 Z', '#f0b93c', 0.8);
    // Beside him sits somebody in steel with fair hair, half as high as the neck, and has his arms round his knees.
    ctx.save();
    ctx.translate(944, 319);
    ctx.scale(0.62, 0.62);
    ctx.translate(-944, -319);
    shape(ctx, 'M938 318 C935 304 936 290 943 287 C951 287 955 300 955 318 Z', '#cfd5db', 1.6);
    for (const [d, colour] of [
      ['M948 314 L931 302 L928 317', '#c3cad2'],
      ['M945 293 L940 303 L931 303', '#dfe3e7'],
    ] as const) {
      line(ctx, d, 7.5, INK);
      line(ctx, d, 4.8, colour);
    }
    shape(ctx, 'M942 274 a6.5 6.5 0 1 0 0.1 0 Z', '#edc4a0', 1.5);
    shape(
      ctx,
      'M937 277 C938 271 947 270 950 276 C952 281 951 287 948 290 C944 288 944 283 943 279 C941 277 939 277 937 277 Z',
      '#d3a548',
      1.2,
    );
    ctx.restore();
    // They sit in the grass, not on it.
    const roll = dice(4);
    for (let i = 0; i < 30; i++)
      line(
        ctx,
        `M${862 + i * 3.3} ${321 + roll() * 2} l${(roll() - 0.5) * 5} ${-5 - roll() * 5}`,
        1.8,
        i % 2 ? '#7fa552' : '#5f8a3e',
      );
  });
};
