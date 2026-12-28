import type { Paint } from '../../engine/view/look';
import {
  bush,
  type Ctx,
  dice,
  flat,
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
    for (const d of [
      'M612 250 q14 26 4 50 q18 20 10 44',
      'M1066 470 q-12 22 4 44 q-8 18 2 30',
      'M1572 180 q10 20 -2 40',
    ])
      line(ctx, d, 1.4, 'rgb(90 60 36 / 45%)');
    // The timbers in the wall, and the beams of the low roof.
    for (const x of [246, 700, 1176, 1640]) plank(ctx, x, 60, 34, 584, OAK);
    plank(ctx, 0, 596, 1210, 44, OAK_DARK);
    plank(ctx, 1520, 596, 400, 44, OAK_DARK);
    for (let i = 0; i < 8; i++) {
      const x = 60 + i * 250;
      const out = (x - 960) * 0.34;
      const d = `M${x} 74 L${x + 58} 74 L${x + 66 + out} 0 L${x - 8 + out} 0 Z`;
      shape(ctx, d, i % 2 ? '#5f3f26' : '#6a472b', 2.2);
    }
    plank(ctx, 0, 62, 1920, 40, OAK);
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
      const wide = 150 + r * 46;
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
  plank(ctx, x - 24, y, 24, foot - y, OAK_DARK);
  plank(ctx, x + w, y, 24, foot - y, OAK_DARK);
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
  flat(
    ctx,
    `M${x - 30} ${foot - 6} H${x + w + 30} L${x + w + 44} ${foot + 12} H${x - 44} Z`,
    [0, foot - 6, '#d9c8a6'],
    [0, foot + 12, '#9f8d72'],
  );
  line(ctx, `M${x - 30} ${foot - 6} H${x + w + 30} L${x + w + 44} ${foot + 12} H${x - 44} Z`, 2);
}

/** What one sees of the hill through the upper half of the door. */
const outside =
  (time: Time): Paint =>
  (ctx) => {
    const d = 'M1690 240 H1890 V470 H1690 Z';
    inside(ctx, d, () => {
      const [above, below, grass, shade] = {
        evening: ['#9db0c2', '#f6c988', '#a79a4e', '#6f7640'],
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
  door(ctx, 40, 250, 190, 690);
  door(ctx, 1690, 240, 200, 690, 470);
};

/** Natural history on the left, in brown. Fairy tales on the right, in colours. */
const shelf: Paint = (ctx) => {
  const roll = dice(5);
  const [x, w] = [300, 252];
  shape(ctx, `M${x} 168 H${x + w} V362 H${x} Z`, '#4a3222', 2.6);
  for (const [row, foot] of [
    [0, 262],
    [1, 356],
  ] as const) {
    let at = x + 14;
    const middle = x + w / 2;
    while (at < x + w - 26) {
      const thick = 13 + roll() * 14;
      const high = 58 + roll() * 22;
      const brown = at < middle;
      const colour = brown
        ? ['#7a5a3a', '#8d6d45', '#5e4a34', '#6d6a48', '#9a7c50'][Math.floor(roll() * 5)]
        : ['#4f7a6a', '#4c6c94', '#c9a03c', '#7c5580', '#5f8f4c', '#c77f3a'][Math.floor(roll() * 6)];
      if (at < middle && at + thick > middle - 4) {
        at = middle + 5;
        continue;
      }
      const lean = row === 1 && at > x + w - 62 ? 10 : 0;
      shape(
        ctx,
        `M${at + lean} ${foot - high} l${thick} 0 L${at + thick} ${foot} L${at} ${foot} Z`,
        colour as string,
        1.8,
      );
      line(
        ctx,
        `M${at + 3 + lean * 0.8} ${foot - high + 12} l${thick - 6} 0 M${at + 3 + lean * 0.7} ${foot - high + 17} l${thick - 6} 0`,
        1.6,
        brown ? '#d8c08a' : '#f3dc96',
      );
      at += thick + 1.5;
    }
    plank(ctx, x - 12, foot, w + 24, 12, OAK_LIGHT, 2.2);
  }
  plank(ctx, x - 12, 158, w + 24, 12, OAK_LIGHT, 2.2);
  line(ctx, `M${x + w / 2} 170 V262 M${x + w / 2} 274 V356`, 5, OAK);
};

/** A big boot of somebody who lies on his back: the toe is up, and one sees the nails in the sole from the side. */
function boot(ctx: Ctx, x: number, y: number, by: number, colour: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(by, by);
  shape(
    ctx,
    'M-40 -20 L4 -26 C6 -50 10 -74 24 -78 C38 -80 42 -66 42 -50 L42 22 C28 28 -20 26 -40 24 Z',
    colour,
    2.4,
  );
  shape(ctx, 'M42 -56 L52 -54 L52 24 L40 24 Z', '#33251d', 2);
  line(ctx, 'M8 -34 l16 6 M8 -22 l16 6 M4 -10 l16 6', 2, '#d8c39a');
  ctx.restore();
}

/** The bed, with somebody in it or not. */
const bed =
  (father: boolean): Paint =>
  (ctx) => {
    ctx.fillStyle = 'rgb(50 32 26 / 40%)';
    ctx.beginPath();
    ctx.ellipse(486, 690, 250, 16, 0, 0, 7);
    ctx.fill();
    plank(ctx, 262, 420, 30, 272, OAK);
    plank(ctx, 676, 486, 28, 206, OAK);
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
      shape(
        ctx,
        'M340 512 C336 492 350 482 364 484 C378 476 396 484 396 500 L400 522 L344 526 Z',
        '#8d8274',
        2,
      );
      line(ctx, 'M350 508 l4 -18 M362 506 l3 -20 M376 506 l3 -20 M388 508 l1 -18', 1.4, '#5a5148');
      boot(ctx, 690, 522, 1, '#6e4a2e');
      boot(ctx, 656, 530, 1.06, '#8a5d38');
    }
    const quilt = father
      ? 'M352 516 C392 480 440 470 486 486 C526 474 560 492 590 500 C622 492 646 506 664 536 L682 560 C688 600 684 624 678 640 C560 650 420 650 312 638 C300 600 310 560 352 516 Z'
      : 'M330 556 C420 540 580 542 676 552 C684 590 682 620 678 640 C560 650 420 650 312 638 C304 604 308 570 330 556 Z';
    shape(ctx, quilt, '#c9b184', 0);
    inside(ctx, quilt, () => {
      const colours = ['#8aa0a4', '#c2a56a', '#a3725a', '#d9caa0', '#7f8f64', '#b98f6a', '#6f8298'];
      const roll = dice(23);
      for (let r = 0; r < 5; r++)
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
          shape(ctx, 'M858 232 a52 52 0 1 0 0.1 0 Z', '#c98a2c', 3);
          shape(ctx, 'M858 246 a38 38 0 1 0 0.1 0 Z', '#e2ad48', 0);
          shape(ctx, 'M860 244 C874 264 874 304 860 324 C846 304 846 264 860 244 Z', '#1f1a22', 0);
          shape(ctx, 'M878 258 a9 9 0 1 0 0.1 0 Z', '#ffffff', 0);
          shape(ctx, 'M750 296 C786 212 910 206 960 288 L960 180 L750 180 Z', '#3d7596', 3);
        });
        line(ctx, 'M756 312 C800 366 916 362 958 304 M762 224 C810 188 900 186 950 220', 3, '#1b3a59');
        return;
      }
      const [above, below, far, grass] = (
        time === 'evening'
          ? ['#a9b4be', '#f8c67e', '#c9a76a', '#97924a']
          : ['#8fb8d6', '#f0f1dd', '#a9c07a', '#7fa24a']
      ) as [string, string, string, string];
      flat(ctx, d, [0, 180, above], [0, 300, below]);
      if (time === 'evening') shape(ctx, 'M900 246 a24 24 0 1 0 0.1 0 Z', '#fff0b8', 0);
      else {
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
      flat(ctx, 'M740 344 C820 330 868 262 970 252 V400 H740 Z', [740, 330, grass], [970, 300, grass]);
      shape(ctx, 'M916 276 C920 262 940 260 944 274 L946 288 L914 290 Z', '#eee4c4', 1.6);
      shape(ctx, 'M922 288 C922 270 938 268 939 286 Z', '#3a2f38', 0);
      shape(ctx, 'M790 400 C810 366 880 340 902 292 L910 292 C896 346 836 370 826 400 Z', '#efe3bd', 0);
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
    for (const x of [744, 972]) plank(ctx, x, 580, 24, 102, OAK_DARK);
    plank(ctx, 752, 640, 236, 14, OAK_DARK);
    shape(ctx, 'M724 552 L1020 552 L1034 580 L710 580 Z', '#b98c5a', 2.4);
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
        `M${x - 6} ${y - 42} L${x + 6} ${y - 42} L${x + 7} ${y - 6} L${x - 7} ${y - 6} Z`,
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
    };
    if (time === 'night') {
      for (const x of [748, 806, 940, 996]) bowl(x, 566, 22);
      bowl(868, 574, 22);
      candle(904, 562);
      // The bucket is for the guest at the window.
      shape(ctx, 'M1038 626 L1096 626 L1088 688 L1046 688 Z', '#a87a4c', 2.4);
      line(ctx, 'M1040 642 H1094 M1044 672 H1090', 4, '#4b4743');
      shape(ctx, 'M1038 626 a29 8 0 1 0 58 0 a29 8 0 1 0 -58 0 Z', '#6b4a30', 2);
      line(ctx, 'M1040 624 C1044 592 1090 592 1094 624', 3, '#4b4743');
    } else {
      loaf(800, 566);
      bowl(900, 566, 28);
      if (time === 'evening') candle(970, 562);
      else {
        shape(
          ctx,
          'M956 566 C944 540 950 520 962 514 L962 502 L986 502 L986 514 C998 520 1002 542 990 566 Z',
          '#8fa0a0',
          2.2,
        );
        shape(ctx, 'M990 520 C1012 520 1012 548 992 550', 'rgb(0 0 0 / 0%)', 5, '#6f8080');
      }
    }
  };

/** The line over the hearth end of the room, with pegs. It is there when nothing hangs on it. */
const pegs: Paint = (ctx) => {
  line(ctx, 'M990 206 Q1086 224 1186 200', 3, '#6b5540');
  for (const [x, y] of [
    [1036, 210],
    [1134, 211],
  ] as const)
    plank(ctx, x - 4, y - 12, 8, 24, '#c7a472', 1.4);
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
      line(ctx, 'M1290 440 V520 M1312 430 V500 M1428 432 V508 M1268 560 H1300 M1440 560 H1480', 2, '#5b4038');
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
    line(ctx, 'M1366 396 V492 q0 12 10 10', 4.5, '#1f1b1d');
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
    // The beam, with what stands on it: a jug and two plates.
    plank(ctx, 1196, 330, 340, 44, OAK_DARK);
    plank(ctx, 1190, 318, 352, 16, OAK_LIGHT);
    shape(
      ctx,
      'M1252 318 C1240 296 1246 276 1258 270 L1258 260 L1282 260 L1282 270 C1296 276 1300 298 1288 318 Z',
      '#9aa79c',
      2,
    );
    shape(ctx, 'M1330 268 a25 25 0 1 0 0.1 0 Z', '#d9ccb0', 2);
    shape(ctx, 'M1330 278 a15 15 0 1 0 0.1 0 Z', '#c2b08e', 1.4);
    // His hat has a quiet week.
    line(ctx, 'M1452 244 q0 14 10 14', 4, '#2e2a30');
    shape(
      ctx,
      'M1410 290 C1424 274 1436 272 1440 262 C1444 238 1480 238 1486 260 C1490 272 1500 276 1512 292 C1480 304 1440 304 1410 290 Z',
      '#7a6248',
      2.4,
    );
    line(ctx, 'M1438 272 C1454 282 1474 282 1488 270', 5, '#4a392a');
    // The stone before the fire.
    shape(ctx, 'M1196 684 H1534 L1556 716 H1176 Z', '#a8977c', 2.4);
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
      beam('M1700 692 L1880 692 L1700 820 L1440 820 Z', 'rgb(255 246 206 / 40%)');
      spot(1366, 640, 260, '255 180 100', 'soft-light');
    } else if (time === 'evening') {
      over('#e8c9a6');
      beam('M1700 692 L1880 692 L1600 850 L1300 850 Z', 'rgb(255 206 120 / 42%)');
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
  down.addColorStop(1, 'rgb(40 26 24 / 45%)');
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

/** Mother’s red flannel petticoat, hung up to dry over her head. */
export const petticoat: Paint = (ctx) => {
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

/** A heap of fern that has come in out of the rain, and what has run out of it. */
export const wetBracken: Paint = (ctx) => {
  shape(
    ctx,
    'M1536 700 C1560 690 1660 690 1688 700 C1680 712 1560 714 1536 700 Z',
    'rgb(120 140 150 / 75%)',
    0,
  );
  const roll = dice(3);
  for (let i = 0; i < 34; i++) {
    const [x, y] = [1556 + roll() * 104, 694 - roll() * roll() * 60];
    const turn = -1.5 + (x - 1610) * 0.014 + (roll() - 0.5) * 1.3;
    const long = 54 + roll() * 46;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    const colour = ['#7d7a3a', '#99803c', '#6a6e34', '#a8803a'][i % 4] as string;
    line(ctx, `M0 0 Q${long * 0.5} -8 ${long} 4`, 2.4, '#4e4322');
    for (let n = 1; n < 9; n++) {
      const at = (long * n) / 9;
      const size = 15 * (1 - n / 11);
      shape(
        ctx,
        `M${at} ${-2} q${size * 0.7} ${-size * 0.5} ${size * 0.4} ${-size} q${-size * 0.7} ${size * 0.3} ${-size * 0.4} ${size} Z M${at} 0 q${size * 0.7} ${size * 0.5} ${size * 0.4} ${size} q${-size * 0.7} ${-size * 0.3} ${-size * 0.4} ${-size} Z`,
        colour,
        1.1,
        '#4e4322',
      );
    }
    ctx.restore();
  }
  for (const [x, y] of [
    [1570, 668],
    [1604, 640],
    [1640, 662],
    [1622, 684],
  ] as const)
    shape(
      ctx,
      `M${x} ${y} C${x + 5} ${y + 8} ${x + 4} ${y + 13} ${x} ${y + 13} C${x - 4} ${y + 13} ${x - 5} ${y + 8} ${x} ${y} Z`,
      '#d5e2e6',
      1,
    );
};

/** Only smoke: one can not see the kettle. */
export const kitchenSmoke: Paint = (ctx) => {
  softly(ctx, 9, () => {
    const roll = dice(13);
    for (let i = 0; i < 90; i++) {
      const t = i / 90;
      const [x, y] = [
        1366 + (roll() - 0.5) * (150 + 130 * t) + Math.sin(t * 7) * 24,
        672 - t * 400 + (roll() - 0.5) * 40,
      ];
      const r = 26 + roll() * 30;
      const grey = 150 + Math.round(roll() * 80);
      ctx.fillStyle = `rgb(${grey} ${grey - 4} ${grey - 12} / ${72 - t * 34}%)`;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.2, r, 0, 0, 7);
      ctx.fill();
    }
  });
  softly(ctx, 2, () => {
    for (const d of [
      'M1300 640 C1270 600 1330 580 1300 540 C1280 510 1330 496 1316 460',
      'M1400 650 C1440 610 1380 584 1416 540 C1440 510 1396 490 1420 450',
      'M1350 600 C1380 570 1336 544 1366 510',
    ])
      line(ctx, d, 4, 'rgb(255 252 240 / 70%)');
  });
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
    shape(
      ctx,
      'M864 312 C858 304 862 298 870 298 C880 296 892 296 900 290 C906 284 906 268 912 264 L926 268 C930 270 928 275 922 275 L916 276 C916 288 914 304 906 310 C894 316 874 316 864 312 Z',
      '#3f79a0',
      1.8,
    );
    line(
      ctx,
      'M872 297 l3 -4 l3 4 M882 296 l3 -4 l3 3 M894 292 l2 -5 l4 1 M903 283 l-1 -5 l4 -2',
      1.6,
      '#c99a34',
    );
    shape(ctx, 'M938 296 C934 290 936 284 941 283 C947 283 949 290 946 296 L948 310 H935 Z', '#d6dade', 1.7);
    shape(ctx, 'M942 274 a5 5 0 1 0 0.1 0 Z', '#d3a548', 1.5);
  });
};
