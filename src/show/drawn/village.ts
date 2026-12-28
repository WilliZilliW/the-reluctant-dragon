import type { Layer } from '../../engine/view/layers';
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
 * The street before the inn. Everybody stands between y 690 and 810, in front of the bench, the table and the stable, so
 * that no face is lower than y 548. Below that is only the road.
 */
export type Hour = 'day' | 'night';

const sky =
  (hour: Hour): Paint =>
  (ctx) => {
    const up = ctx.createLinearGradient(0, 0, 0, 480);
    const [above, below] = hour === 'day' ? ['#7ba8cb', '#eceedb'] : ['#161d3a', '#46527a'];
    up.addColorStop(0, above as string);
    up.addColorStop(1, below as string);
    ctx.fillStyle = up;
    ctx.fillRect(0, 0, 1920, 640);
    if (hour === 'day') {
      softly(ctx, 7, () => {
        const roll = dice(9);
        for (const [x, y, w, h] of [
          [-40, 120, 200, 30],
          [1660, 90, 260, 36],
          [380, 70, 120, 20],
        ] as const)
          for (let i = 0; i < 12; i++) {
            const t = i / 11;
            ctx.fillStyle = i % 4 === 3 ? '#e3e6e6' : '#fdfaf0';
            ctx.beginPath();
            const r = h * (0.4 + 0.7 * Math.sin(Math.PI * t));
            ctx.ellipse(x + w * t, y - r * 0.4 * roll(), r * 1.5, r * 0.8, 0, 0, 7);
            ctx.fill();
          }
      });
      return;
    }
    const roll = dice(77);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = `rgb(250 244 214 / ${40 + roll() * 55}%)`;
      ctx.beginPath();
      ctx.arc(roll() * 1920, roll() * 340, 0.9 + roll() * 1.9, 0, 7);
      ctx.fill();
    }
    const halo = ctx.createRadialGradient(92, 118, 30, 92, 118, 150);
    halo.addColorStop(0, 'rgb(250 244 220 / 60%)');
    halo.addColorStop(1, 'rgb(250 244 220 / 0%)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 260, 280);
    shape(ctx, 'M92 72 a46 46 0 1 0 0.1 0 Z', '#fbf6e2', 0);
  };

/** The Downs behind the houses, on both sides. In the night there is one light up there. */
const hills =
  (hour: Hour): Paint =>
  (ctx) => {
    const [far, near, road] =
      hour === 'day' ? ['#a9bfa4', '#86a858', '#efe6c6'] : ['#33405c', '#2c3b4a', '#7f8896'];
    flat(ctx, 'M0 380 C160 330 330 352 520 370 V600 H0 Z', [0, 340, far as string], [0, 520, near as string]);
    flat(
      ctx,
      'M1660 420 C1740 330 1820 300 1920 262 V640 H1660 Z',
      [1700, 300, near as string],
      [1700, 620, near as string],
    );
    line(ctx, 'M1660 420 C1740 330 1820 300 1920 262', 2, 'rgb(46 42 48 / 60%)');
    shape(
      ctx,
      'M1700 640 C1716 560 1800 520 1790 460 C1782 412 1830 380 1858 322 L1868 322 C1850 384 1826 414 1838 456 C1852 520 1830 560 1880 640 Z',
      road as string,
      0,
    );
    // Home: a small roof on the hill.
    shape(ctx, 'M1842 318 V300 H1882 V318 Z', hour === 'day' ? '#f0e4c6' : '#5a6276', 1.8);
    shape(ctx, 'M1834 302 C1844 284 1880 284 1890 302 Z', hour === 'day' ? '#c79a50' : '#4a4a58', 1.8);
    if (hour === 'night') {
      const glow = ctx.createRadialGradient(1862, 309, 1, 1862, 309, 46);
      glow.addColorStop(0, 'rgb(255 220 130 / 95%)');
      glow.addColorStop(1, 'rgb(255 210 120 / 0%)');
      ctx.fillStyle = glow;
      ctx.fillRect(1810, 260, 104, 100);
      shape(ctx, 'M1857 304 h10 v10 h-10 Z', '#ffe08a', 1.2);
    }
    const [leaf, shade] = hour === 'day' ? ['#7a9a4e', '#4f7043'] : ['#2f4048', '#1f2c36'];
    for (const [x, y, r] of [
      [1718, 470, 30],
      [1896, 470, 34],
      [1740, 520, 24],
      [1906, 560, 40],
      [36, 470, 46],
    ] as const)
      bush(ctx, x, y, r, leaf as string, shade as string, 1.8);
  };

/** Flint and stone in rows. */
function masonry(
  ctx: Ctx,
  d: string,
  [x, y, w, h]: [number, number, number, number],
  colours: string[],
  ink: string,
) {
  shape(ctx, d, colours[0] as string, 0);
  inside(ctx, d, () => {
    const roll = dice(Math.round(x + y));
    for (let at = y, r = 0; at < y + h; r++) {
      const high = 15 + roll() * 9;
      for (let i = x - (r % 2) * 14; i < x + w; ) {
        const wide = 22 + roll() * 26;
        shape(
          ctx,
          `M${i + 2} ${at + 2} H${i + wide - 2} V${at + high - 1} H${i + 2} Z`,
          colours[Math.floor(roll() * colours.length)] as string,
          1,
          ink,
        );
        i += wide;
      }
      at += high;
    }
  });
}

const STONE = {
  day: ['#cfc4ab', '#bfb296', '#d9cfb8', '#b3a88f'],
  night: ['#6d7486', '#5f677a', '#788092', '#565d70'],
};

const church =
  (hour: Hour): Paint =>
  (ctx) => {
    const ink = hour === 'day' ? '#8a7d68' : '#3e4559';
    // The body of it goes off to the left behind the tower.
    masonry(ctx, 'M0 360 H196 V600 H0 Z', [0, 360, 196, 240], STONE[hour], ink);
    line(ctx, 'M0 360 H196', 2.4);
    shape(ctx, 'M0 270 L196 270 L196 366 L0 366 Z', hour === 'day' ? '#a9764e' : '#4a4458', 2.4);
    for (let i = 0; i < 6; i++) line(ctx, `M0 ${284 + i * 15} H196`, 1.2, 'rgb(46 32 30 / 45%)');
    shape(ctx, 'M54 566 V460 C54 424 104 424 104 460 V566 Z', hour === 'day' ? '#5e6a78' : '#232a40', 2.4);
    line(ctx, 'M79 432 V566 M54 500 H104', 2, '#d9cfb8');
    const tower = 'M190 600 V84 H360 V600 Z';
    masonry(ctx, tower, [190, 84, 170, 516], STONE[hour], ink);
    // The side that is away from the sun.
    flat(ctx, 'M306 84 H360 V600 H306 Z', [306, 0, 'rgb(60 50 80 / 0%)'], [360, 0, 'rgb(60 50 80 / 38%)']);
    line(ctx, tower, 2.8);
    masonry(
      ctx,
      'M180 90 V52 H208 V68 H232 V52 H260 V68 H290 V52 H318 V68 H342 V52 H370 V90 Z',
      [180, 52, 190, 40],
      STONE[hour],
      ink,
    );
    line(ctx, 'M180 90 V52 H208 V68 H232 V52 H260 V68 H290 V52 H318 V68 H342 V52 H370 V90 Z', 2.6);
    plank(ctx, 184, 300, 182, 10, hour === 'day' ? '#b3a88f' : '#565d70', 2);
    // The bell hangs where it always hung, for everybody to see.
    const arch = 'M222 268 V160 C222 104 328 104 328 160 V268 Z';
    shape(ctx, arch, hour === 'day' ? '#3f3a4c' : '#12162a', 2.8);
    inside(ctx, arch, () => {
      plank(ctx, 216, 146, 118, 13, OAK_DARK, 2);
      line(ctx, 'M275 158 V172', 6, '#4b4743');
      shape(
        ctx,
        'M275 168 C296 168 300 184 302 208 C304 226 312 234 318 242 C300 250 250 250 232 242 C238 234 246 226 248 208 C250 184 254 168 275 168 Z',
        hour === 'day' ? '#c79a3e' : '#7d6a4a',
        2.6,
      );
      line(ctx, 'M240 236 Q275 246 310 236 M249 212 Q275 220 301 212', 2, '#7a5a24');
      shape(ctx, 'M275 242 a8 9 0 1 0 0.1 0 Z', '#4b4743', 2);
      line(ctx, 'M258 184 C254 200 256 212 254 224', 4, hour === 'day' ? '#f3dc96' : '#a09070');
    });
    line(ctx, arch, 2.8);
    shape(ctx, 'M256 560 V470 C256 440 298 440 298 470 V560 Z', '#5a3f2a', 2.4);
    // The rope comes out under the bell, goes over an arm, and is tied up in a loop out of reach.
    plank(ctx, 352, 176, 82, 11, OAK, 2.2);
    line(ctx, 'M366 224 L362 188', 4, OAK_DARK);
    line(ctx, 'M330 214 C350 196 380 184 420 184', 5, '#6f5a3a');
    line(ctx, 'M330 214 C350 196 380 184 420 184', 3, '#d8bd84');
    const rope =
      'M422 186 C424 250 420 300 423 350 C426 384 446 380 442 356 C438 336 412 338 410 362 C408 392 424 398 424 424';
    line(ctx, rope, 9.5, '#6f5a3a');
    line(ctx, rope, 6.5, '#d8bd84');
    shape(ctx, 'M416 420 H432 L436 452 H412 Z', '#c9a86a', 2);
    line(ctx, 'M418 424 V450 M424 424 V452 M430 424 V450', 1.2, '#6f5a3a');
    // The lane that goes home, between the hedge and the wall of the churchyard.
    const lane =
      hour === 'day'
        ? ['#7f9a50', '#5d7f42', '#e3d5b0', '#c9b892']
        : ['#34454a', '#283842', '#7f8896', '#5d6276'];
    shape(ctx, 'M0 520 H200 V640 H0 Z', lane[0] as string, 0);
    flat(
      ctx,
      'M34 520 C30 560 0 580 -40 600 V660 H196 C170 600 90 580 84 520 Z',
      [0, 520, lane[2] as string],
      [0, 650, lane[3] as string],
    );
    line(ctx, 'M34 520 C30 560 8 576 -20 590 M84 520 C90 580 160 600 190 640', 1.8, 'rgb(70 56 40 / 55%)');
    for (const [x, y, w] of [
      [-6, 560, 30],
      [14, 536, 22],
      [118, 552, 24],
      [146, 590, 24],
    ] as const)
      bush(ctx, x, y, w, lane[0] as string, lane[1] as string, 1.6);
    // The wall of the churchyard.
    masonry(ctx, 'M150 540 H522 V640 H150 Z', [150, 540, 372, 100], STONE[hour], ink);
    shape(ctx, 'M142 530 H528 V546 H142 Z', hour === 'day' ? '#d9cfb8' : '#788092', 2.4);
  };

/** Small panes in a wooden frame. */
function lattice(ctx: Ctx, x: number, y: number, w: number, h: number, glass: string): void {
  shape(ctx, `M${x} ${y} h${w} v${h} h${-w} Z`, glass, 0);
  inside(ctx, `M${x} ${y} h${w} v${h} h${-w} Z`, () => {
    for (let i = -h; i < w; i += 21)
      line(ctx, `M${x + i} ${y} l${h} ${h} M${x + i + h} ${y} l${-h} ${h}`, 1.5, 'rgb(40 36 44 / 60%)');
  });
  for (const [px, py, pw, ph] of [
    [x - 9, y - 9, w + 18, 10],
    [x - 9, y + h, w + 18, 11],
    [x - 9, y, 9, h],
    [x + w, y, 9, h],
    [x + w / 2 - 4, y, 8, h],
  ] as const)
    plank(ctx, px, py, pw, ph, OAK, 1.8);
}

const inn =
  (hour: Hour): Paint =>
  (ctx) => {
    const day = hour === 'day';
    const wall = day ? ['#f0e3c2', '#dcc89c'] : ['#7d7a80', '#5b5a6c'];
    // The roof is above the picture. One sees only its edge.
    flat(
      ctx,
      'M500 0 H1420 V44 H500 Z',
      [0, 0, day ? '#b9793e' : '#3c3748'],
      [0, 44, day ? '#8d5a34' : '#2c2a3a'],
    );
    for (let i = 0; i < 46; i++) {
      const x = 500 + i * 20;
      shape(
        ctx,
        `M${x} 26 V42 C${x + 4} 52 ${x + 16} 52 ${x + 20} 42 V26 Z`,
        day ? (i % 3 ? '#b8743f' : '#a4643a') : '#3f3a4c',
        1.4,
      );
    }
    // The upper floor stands out over the lower one.
    flat(ctx, 'M516 50 H1404 V214 H516 Z', [0, 50, wall[1] as string], [0, 214, wall[0] as string]);
    flat(ctx, 'M520 210 H1450 V640 H520 Z', [0, 240, wall[1] as string], [0, 420, wall[0] as string]);
    const roll = dice(19);
    softly(ctx, 12, () => {
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = i % 2 ? 'rgb(255 250 226 / 20%)' : 'rgb(110 84 56 / 14%)';
        ctx.beginPath();
        ctx.ellipse(540 + roll() * 840, 60 + roll() * 560, 30 + roll() * 60, 14 + roll() * 30, roll(), 0, 7);
        ctx.fill();
      }
    });
    for (const x of [516, 694, 832, 972, 1108, 1246, 1380]) plank(ctx, x, 50, 22, 166, OAK_DARK);
    for (const [x, turn] of [
      [716, 1],
      [994, -1],
      [1268, 1],
    ] as const) {
      const [a, b] = turn > 0 ? [x, x + 94] : [x + 94, x];
      shape(ctx, `M${a} 214 L${a + 18 * turn} 214 L${b + 18 * turn} 52 L${b} 52 Z`, OAK_DARK, 2.2);
    }
    plank(ctx, 508, 118, 904, 12, OAK_DARK);
    for (const x of [578, 878, 1156]) lattice(ctx, x, 84, 84, 92, day ? '#a9c0c4' : '#1f2438');
    // The beam over the lower floor, with the ends of the joists.
    for (let i = 0; i < 15; i++) plank(ctx, 520 + i * 62, 232, 26, 18, OAK_DARK, 1.8);
    plank(ctx, 500, 206, 920, 28, OAK, 2.6);
    for (const x of [534, 640, 940, 1206, 1372]) plank(ctx, x, 248, 22, 380, OAK_DARK);
    plank(ctx, 534, 604, 858, 30, day ? '#8c8474' : '#454a5e', 2);
    // A low window with shutters over the bench.
    lattice(ctx, 566, 330, 62, 100, day ? '#8fa9ae' : '#1c2136');
    for (const x of [548, 638]) void x;
    // The best window: that with the lace. The horse has finished what was in the box.
    lattice(ctx, 1018, 264, 164, 178, day ? '#6d7f88' : '#1c2136');
    plank(ctx, 1004, 452, 196, 26, OAK_LIGHT);
    for (const [x, h] of [
      [1022, 12],
      [1046, 7],
      [1078, 15],
      [1110, 9],
      [1140, 13],
      [1174, 6],
    ] as const)
      line(ctx, `M${x} 452 l${(x % 3) - 1} ${-h}`, 3, day ? '#7f9a50' : '#3f5046');
    // The door, wide open in the day and shut in the night.
    const door = 'M1244 632 V330 C1244 296 1356 296 1356 330 V632 Z';
    shape(ctx, door, day ? '#3b2c2a' : '#4a3728', 2.8);
    inside(ctx, door, () => {
      if (day) {
        flat(ctx, 'M1244 560 H1356 V640 H1244 Z', [0, 560, '#4a3830'], [0, 640, '#8a6a4c']);
        plank(ctx, 1236, 300, 30, 340, '#8d6440', 2);
        shape(ctx, 'M1290 470 h58 v96 h-58 Z', '#6b4a30', 2);
        line(ctx, 'M1290 488 h58 M1290 546 h58', 4, '#2e2a30');
      } else {
        for (let i = 0; i < 5; i++)
          plank(ctx, 1244 + i * 23, 290, 23, 346, i % 2 ? '#5a4432' : '#4e3a2c', 1.6);
        shape(ctx, 'M1332 470 a7 7 0 1 0 0.1 0 Z', '#8b8580', 1.6);
      }
    });
    line(ctx, door, 3);
    shape(ctx, 'M1230 632 H1370 L1378 648 H1222 Z', day ? '#cfc4ab' : '#6d7486', 2.2);
    // The sign.
    line(ctx, 'M1372 262 H1440', 5, '#3a3634');
    shape(ctx, 'M1392 272 H1452 V338 H1392 Z', day ? '#e6d6a6' : '#6a6878', 2.6);
    shape(
      ctx,
      'M1404 288 H1432 V324 H1404 Z M1432 296 C1448 294 1448 318 1432 316 Z',
      day ? '#a87a4c' : '#4d4858',
      2,
    );
    shape(ctx, 'M1402 288 C1402 280 1412 278 1416 282 C1422 276 1434 280 1434 288 Z', '#f7f0dc', 1.6);
    line(ctx, 'M1400 262 V272 M1444 262 V272', 3, '#3a3634');
  };

const stable =
  (hour: Hour): Paint =>
  (ctx) => {
    const day = hour === 'day';
    shape(ctx, 'M1448 196 H1690 V640 H1448 Z', day ? '#a98256' : '#4b4658', 2.4);
    for (let i = 0; i < 9; i++)
      plank(
        ctx,
        1448 + i * 27,
        196,
        27,
        444,
        day ? (i % 2 ? '#a57f54' : '#b28c60') : i % 2 ? '#4a4556' : '#524c5e',
        1.6,
      );
    shape(ctx, 'M1424 212 L1452 96 H1700 L1724 212 Z', day ? '#a4643a' : '#3a3648', 2.8);
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < 14; i++) {
        const y = 100 + r * 22;
        const x = 1452 - (y - 96) * 0.24 + i * 20 + (r % 2) * 9;
        if (x > 1690 + (y - 96) * 0.2) continue;
        shape(
          ctx,
          `M${x} ${y} V${y + 16} C${x + 4} ${y + 26} ${x + 15} ${y + 26} ${x + 19} ${y + 16} V${y} Z`,
          day ? (['#b8743f', '#a4643a', '#c08048'][(i + r) % 3] as string) : '#403b4e',
          1.3,
        );
      }
    plank(ctx, 1424, 206, 300, 16, OAK_DARK);
    // Dark inside, with hay on the floor and a shelf.
    const hole = 'M1484 262 H1672 V470 H1484 Z';
    shape(ctx, hole, day ? '#33262a' : '#12131f', 2.8);
    inside(ctx, hole, () => {
      flat(ctx, hole, [0, 262, day ? '#2a2026' : '#10121e'], [0, 470, day ? '#5b4230' : '#1d1c28']);
      const roll = dice(4);
      for (let i = 0; i < 60; i++) {
        const x = 1484 + roll() * 188;
        line(
          ctx,
          `M${x} ${470 - roll() * 26} l${-14 + roll() * 28} ${-8 + roll() * 14}`,
          2,
          day ? '#c9a34e' : '#4a4236',
        );
      }
    });
    for (const [x, y, w, h] of [
      [1474, 250, 208, 14],
      [1470, 250, 14, 390],
      [1672, 250, 14, 390],
    ] as const)
      plank(ctx, x, y, w, h, OAK_DARK);
    // Where the nosebag hangs.
    line(ctx, 'M1396 372 l10 5 l0 -10', 4, '#3a3634');
  };

/** The lower half of the door of the stable, which whoever is inside looks over. */
const halfDoor: Paint = (ctx) => {
  for (let i = 0; i < 7; i++) plank(ctx, 1484 + i * 26.9, 456, 26.9, 184, i % 2 ? '#8d6440' : '#9a7048', 1.8);
  plank(ctx, 1478, 446, 200, 18, OAK_LIGHT);
  plank(ctx, 1488, 500, 182, 16, OAK);
};

const road =
  (hour: Hour): Paint =>
  (ctx) => {
    const day = hour === 'day';
    const [far, near] = day ? ['#dccba2', '#9c8462'] : ['#5d6276', '#2c3044'];
    flat(ctx, 'M0 632 H1920 V1080 H0 Z', [0, 632, far as string], [0, 1080, near as string]);
    // Trodden earth, with stones that look out of it, and wheels have gone here.
    softly(ctx, 6, () => {
      for (const d of ['M-20 860 C500 800 1100 820 1960 760', 'M-20 930 C520 860 1160 880 1960 820'])
        line(ctx, d, 16, day ? 'rgb(120 92 62 / 30%)' : 'rgb(24 26 44 / 45%)');
    });
    const roll = dice(29);
    for (let i = 0; i < 210; i++) {
      const y = 640 + roll() ** 1.5 * 430;
      const by = 0.5 + ((y - 640) / 430) * 1.3;
      const [x, w] = [roll() * 1920, (9 + roll() * 15) * by];
      shape(
        ctx,
        `M${x - w} ${y} C${x - w} ${y - w * 0.55} ${x + w} ${y - w * 0.6} ${x + w} ${y} C${x + w * 0.8} ${y + w * 0.32} ${x - w * 0.8} ${y + w * 0.3} ${x - w} ${y} Z`,
        day
          ? (['#cfc0a0', '#bcab88', '#e0d3b4'][i % 3] as string)
          : (['#6a7084', '#575d72', '#747b90'][i % 3] as string),
        1.4,
        day ? '#7b6748' : '#2b3044',
      );
    }
    // Grass along the walls.
    for (let i = 0; i < 90; i++) {
      const x = roll() < 0.4 ? roll() * 520 : 1690 + roll() * 230;
      const y = 640 + roll() * 12;
      line(ctx, `M${x} ${y} q-2 -9 -6 -13 M${x + 2} ${y} q1 -10 5 -15`, 2, day ? '#7f9a50' : '#34454a');
    }
    // The road to the hill begins between the stable and the hedge.
    flat(
      ctx,
      'M1700 632 H1882 C1900 680 1880 740 1800 790 H1560 C1660 740 1700 690 1700 632 Z',
      [0, 632, day ? '#efe6c6' : '#7f8896'],
      [0, 790, day ? 'rgb(239 230 198 / 0%)' : 'rgb(127 136 150 / 0%)'],
    );
    flat(ctx, 'M0 900 H1920 V1080 H0 Z', [0, 900, 'rgb(40 26 24 / 0%)'], [0, 1080, 'rgb(40 26 24 / 36%)']);
  };

/** A shadow on the ground under something. */
const under = (ctx: Ctx, x: number, y: number, w: number) => {
  ctx.fillStyle = 'rgb(44 32 40 / 36%)';
  ctx.beginPath();
  ctx.ellipse(x, y, w, 9, 0, 0, 7);
  ctx.fill();
};

const troughShadow: Paint = (ctx) => under(ctx, 1552, 726, 116);
const trough: Paint = (ctx) => {
  shape(ctx, 'M1448 634 L1656 634 L1646 724 L1460 724 Z', '#b3a992', 2.8);
  inside(ctx, 'M1448 634 L1656 634 L1646 724 L1460 724 Z', () => {
    const roll = dice(21);
    for (let i = 0; i < 30; i++)
      line(
        ctx,
        `M${1456 + roll() * 190} ${650 + roll() * 70} l${4 + roll() * 14} ${roll() * 4}`,
        1.4,
        '#857b66',
      );
    shape(ctx, 'M1440 700 H1660 V730 H1440 Z', 'rgb(110 130 90 / 40%)', 0);
  });
  shape(ctx, 'M1444 626 C1500 616 1604 616 1660 626 C1604 646 1500 646 1444 626 Z', '#cfc6b0', 2.6);
  shape(ctx, 'M1460 627 C1510 620 1594 620 1644 627 C1594 638 1510 638 1460 627 Z', '#7fa9bd', 2);
  line(ctx, 'M1490 628 h34 M1550 631 h40', 2, '#e8f2f2');
};

const bench: Paint = (ctx) => {
  ctx.translate(-36, 0);
  under(ctx, 616, 692, 92);
  for (const x of [544, 664]) plank(ctx, x, 640, 18, 50, OAK_DARK);
  shape(ctx, 'M530 630 H700 L708 644 H522 Z', OAK_LIGHT, 2.4);
};

/** St George’s helmet, the wrong way up, and the seventh hen in it. */
const helmet: Paint = (ctx) => {
  ctx.translate(-42, 0);
  shape(ctx, 'M566 578 C562 610 580 634 614 634 C648 634 666 610 662 578 Z', '#b9bfc4', 2.8);
  shape(ctx, 'M628 600 C640 604 654 598 660 590 L664 612 C652 622 640 622 630 618 Z', '#9aa3ab', 2.2);
  line(ctx, 'M640 606 l16 -4 M640 613 l16 -4', 2.4);
  line(ctx, 'M578 590 C580 610 592 624 606 628', 4, '#eef1f2');
  shape(ctx, 'M558 570 H670 V582 H558 Z', '#d3d8da', 2.4);
  // She looks at one as if one had not knocked.
  shape(
    ctx,
    'M572 572 C560 548 566 526 584 520 C592 536 610 540 626 534 C630 512 630 498 640 490 C654 482 670 492 668 508 C666 528 662 556 650 572 Z',
    '#b8703a',
    2.6,
  );
  line(ctx, 'M584 546 q14 10 28 2 M590 558 q16 8 30 0 M620 544 q10 6 20 -2', 2, '#7a4522');
  shape(
    ctx,
    'M640 490 C638 478 646 476 649 483 C650 474 659 475 659 484 C664 480 670 486 666 494 Z',
    '#d9713a',
    1.8,
  );
  shape(ctx, 'M667 502 L682 507 L667 513 Z', '#e0a63c', 1.8);
  shape(ctx, 'M664 512 C670 520 666 528 660 524 Z', '#d9713a', 1.6);
  shape(ctx, 'M655 497 a4 4 0 1 0 0.1 0 Z', '#1d1a17', 0);
};

/** Forty pies in four rows, as well as they go on a table. */
const pies =
  (many: boolean): Paint =>
  (ctx) => {
    under(ctx, 806, 690, 130);
    for (const x of [704, 888]) {
      shape(
        ctx,
        `M${x} 580 L${x + 14} 580 L${x + 26} 688 L${x + 14} 688 Z M${x + 26} 580 L${x + 12} 580 L${x - 4} 688 L${x + 8} 688 Z`,
        OAK_DARK,
        2,
      );
    }
    shape(ctx, 'M690 502 H922 L942 580 H670 Z', '#e9dcc0', 2.4);
    shape(
      ctx,
      'M670 580 H942 V600 C910 608 880 596 850 606 C820 612 790 598 760 606 C730 612 700 600 670 604 Z',
      '#d6c6a4',
      2.4,
    );
    if (many)
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 10; i++) {
          const y = 512 + r * 19;
          const w = 10.4 + r * 0.9;
          const x = 806 + (i - 4.5) * (22.6 + r * 1.6);
          shape(
            ctx,
            `M${x - w} ${y} L${x - w * 0.8} ${y + 9} H${x + w * 0.8} L${x + w} ${y} Z`,
            '#b07a3e',
            1.4,
          );
          shape(
            ctx,
            `M${x - w} ${y} C${x - w} ${y - 11} ${x + w} ${y - 11} ${x + w} ${y} C${x + w * 0.6} ${y + 4} ${x - w * 0.6} ${y + 4} ${x - w} ${y} Z`,
            '#e0ae62',
            1.6,
            '#7a4a24',
          );
          line(ctx, `M${x - 2} ${y - 5} l4 3`, 1.4, '#7a4a24');
        }
    else {
      // What is left of the banquet: crumbs, somebody’s hat, and one hen.
      const roll = dice(15);
      for (let i = 0; i < 60; i++)
        shape(ctx, `M${700 + roll() * 214} ${512 + roll() * 60} l5 1 l-3 4 Z`, '#b07a3e', 0);
      for (const [x, y] of [
        [724, 556],
        [838, 528],
      ] as const) {
        shape(ctx, `M${x - 26} ${y} a26 9 0 1 0 52 0 a26 9 0 1 0 -52 0 Z`, '#c9b184', 2);
        shape(ctx, `M${x - 16} ${y} a16 5 0 1 0 32 0 a16 5 0 1 0 -32 0 Z`, '#a98a5e', 1.4);
      }
      shape(
        ctx,
        'M762 572 C750 566 744 560 760 556 C764 530 800 528 806 552 C824 554 822 566 806 572 C790 578 774 578 762 572 Z',
        '#5f7a5a',
        2.4,
      );
      line(ctx, 'M760 556 C774 562 794 562 806 552', 4, '#3d5240');
      shape(
        ctx,
        'M862 566 C846 548 850 522 872 516 C880 530 892 530 900 522 C900 508 906 498 916 500 C928 504 926 520 920 532 C918 552 908 566 896 568 Z',
        '#a65f38',
        2.4,
      );
      shape(ctx, 'M908 500 C908 490 914 490 917 496 C920 490 926 494 924 502 Z', '#d9713a', 1.6);
      line(ctx, 'M910 508 q4 4 8 0', 2);
      line(ctx, 'M868 538 q12 9 24 2 M872 550 q12 8 24 0', 1.8, '#6a3c20');
    }
  };

const straw: Paint = (ctx) => {
  under(ctx, 1776, 664, 110);
  shape(
    ctx,
    'M1684 664 C1690 610 1720 556 1766 536 C1800 530 1840 566 1858 612 C1868 636 1872 654 1868 666 C1810 674 1740 674 1684 664 Z',
    '#d6ac4e',
    2.4,
  );
  const roll = dice(41);
  for (let i = 0; i < 190; i++) {
    const t = roll();
    const y = 546 + t * 116;
    const x = 1776 + (roll() - 0.5) * (40 + t * 150);
    const turn = (roll() - 0.5) * 1.6 + (x - 1776) * 0.008;
    line(
      ctx,
      `M${x} ${y} l${Math.sin(turn) * 34} ${Math.cos(turn) * 24}`,
      1.8,
      ['#f3d98a', '#a87c2c', '#e8c566', '#8a6424'][i % 4] as string,
    );
  }
};

/** Nine flags. None of them is red. */
const flags: Paint = (ctx) => {
  const at = (t: number): [number, number] => [470 + t * 1230, 30 + 250 * t * (1 - t) + 60 * t];
  const points = Array.from({ length: 31 }, (_, i) => at(i / 30));
  line(ctx, points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' '), 2.6, '#6f5a3a');
  const colours = [
    '#e6b63e',
    '#f4ead0',
    '#5f8f5a',
    '#4c6c94',
    '#e6b63e',
    '#f4ead0',
    '#5f8f5a',
    '#4c6c94',
    '#e6b63e',
  ];
  colours.forEach((colour, i) => {
    const [x, y] = at(0.09 + i * 0.1025);
    shape(ctx, `M${x - 24} ${y - 1} L${x + 24} ${y + 1} L${x + 4} ${y + 52} Z`, colour, 2.2);
  });
};

/** The night over the street, and the light that is left in it. */
const night: Paint = (ctx) => {
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = '#8f96b8';
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.globalCompositeOperation = 'screen';
  const moonlight = ctx.createRadialGradient(240, 900, 60, 240, 900, 1100);
  moonlight.addColorStop(0, 'rgb(120 140 190 / 40%)');
  moonlight.addColorStop(1, 'rgb(120 140 190 / 0%)');
  ctx.fillStyle = moonlight;
  ctx.fill(new Path2D('M0 632 H1920 V1080 H0 Z'));
  ctx.globalCompositeOperation = 'source-over';
  // One lantern has been left at the door of the inn.
  const glow = ctx.createRadialGradient(1222, 330, 4, 1222, 330, 330);
  glow.addColorStop(0, 'rgb(255 206 112 / 80%)');
  glow.addColorStop(0.3, 'rgb(255 190 96 / 32%)');
  glow.addColorStop(1, 'rgb(255 180 90 / 0%)');
  ctx.fillStyle = glow;
  ctx.fillRect(880, 0, 690, 680);
  line(ctx, 'M1222 270 V302', 3, '#1d1a17');
  shape(ctx, 'M1206 306 H1238 L1234 354 H1210 Z', '#ffe08a', 2.6);
  shape(ctx, 'M1202 306 L1222 292 L1242 306 Z M1204 354 H1240 V362 H1204 Z', '#3a3634', 2);
  line(ctx, 'M1222 306 V354', 2, '#3a3634');
};

export const villageAt = (hour: Hour): Paint[] => [
  sky(hour),
  hills(hour),
  church(hour),
  stable(hour),
  inn(hour),
  road(hour),
  halfDoor,
  straw,
  troughShadow,
  trough,
  bench,
  ...(hour === 'day' ? [helmet] : []),
  pies(hour === 'day'),
  ...(hour === 'day' ? [flags] : [night]),
];

/** What stands in front of whoever is behind it. It is drawn once more into the picture that is painted over. */
export const inFront = {
  'half-door': { paint: [halfDoor], foot: 640 },
  trough: { paint: [trough], foot: 724 },
} satisfies Record<string, Pick<Layer, 'paint' | 'foot'>>;

/** The lace that Charlotte has been looking through since Tuesday. */
export const laceCurtain: Paint = (ctx) => {
  const all =
    'M1020 266 H1180 V436 C1172 442 1166 430 1158 438 C1150 444 1144 432 1136 438 C1128 444 1120 432 1112 438 C1104 444 1096 432 1088 438 C1080 444 1072 432 1064 438 C1056 444 1048 432 1040 438 C1032 442 1026 434 1020 438 Z';
  shape(ctx, all, '#f3eddc', 0);
  inside(ctx, all, () => {
    for (let x = 1026; x < 1180; x += 18)
      line(ctx, `M${x} 266 C${x + 5} 320 ${x - 4} 380 ${x + 2} 440`, 2.6, '#cfc6b2');
    for (let y = 330; y < 430; y += 26)
      for (let x = 1034; x < 1178; x += 26) {
        const [cx, cy] = [x + ((y / 26) % 2) * 8, y];
        shape(ctx, `M${cx} ${cy - 7} a7 7 0 1 0 0.1 0 Z`, '#8fa0a4', 1.2, '#b8ae98');
        line(ctx, `M${cx - 7} ${cy} h14 M${cx} ${cy - 7} v14`, 1.4, '#f3eddc');
      }
    line(ctx, 'M1020 424 H1180', 2.4, '#b8ae98');
  });
  line(ctx, all, 2.2);
  plank(ctx, 1096, 262, 8, 180, OAK, 1.8);
};

/** Oak leaves on a string from one nail to the next. */
function swag(ctx: Ctx, x: number, w: number): void {
  const at = (t: number): [number, number] => [x + w * t, 226 + 190 * t * (1 - t)];
  const roll = dice(Math.round(x));
  for (let i = 0; i < 54; i++) {
    const [px, py] = at(i / 53);
    ctx.save();
    ctx.translate(px + (roll() - 0.5) * 12, py + (roll() - 0.3) * 24);
    ctx.rotate(roll() * 6.28);
    shape(
      ctx,
      'M0 0 C4 -8 10 -6 12 -10 C17 -10 17 -5 21 -6 C26 -5 24 0 28 2 C25 6 22 4 20 8 C15 10 13 6 9 8 C5 7 3 4 0 0 Z',
      ['#5f8a45', '#7ba054', '#4a7340', '#8fb060'][i % 4] as string,
      1.3,
      '#2f4a2c',
    );
    ctx.restore();
  }
  shape(ctx, `M${x + w / 2 - 12} 276 l24 0 l-4 30 l-8 -12 l-8 12 Z`, '#e6b63e', 1.8);
}
/** Along the front of the inn. The piece in the middle is the one that the Boy takes. */
export const garlands: Paint = (ctx) => {
  for (const x of [534, 940, 1144]) swag(ctx, x, x === 534 ? 160 : 200);
};
export const garlandPiece: Paint = (ctx) => swag(ctx, 706, 224);

export const nosebag: Paint = (ctx) => {
  line(ctx, 'M1372 396 C1376 356 1396 350 1404 376 C1412 352 1430 360 1434 396', 5, '#6f5a3a');
  shape(
    ctx,
    'M1360 396 C1378 388 1428 388 1444 396 C1450 440 1450 474 1432 490 C1414 498 1390 498 1372 490 C1354 472 1354 440 1360 396 Z',
    '#c9a86a',
    2.6,
  );
  shape(ctx, 'M1362 396 C1380 380 1426 380 1442 396 C1426 404 1380 404 1362 396 Z', '#ead08c', 1.8);
  line(
    ctx,
    'M1364 420 C1390 430 1416 430 1444 420 M1376 404 C1372 440 1376 470 1384 490 M1424 404 C1430 440 1428 470 1420 490',
    1.8,
    '#8d6d45',
  );
  const roll = dice(6);
  for (let i = 0; i < 26; i++)
    shape(ctx, `M${1370 + roll() * 62} ${390 + roll() * 9} l7 2 l-5 3 Z`, i % 2 ? '#f6e3a8' : '#b98f46', 0);
};

/** A box with a lock, and a badger who sleeps in it. */
export const badgerBox: Paint = (ctx) => {
  shape(ctx, 'M1504 356 H1656 V462 H1504 Z', '#3a2a26', 2.6);
  // His face, between the bars: white, with two black stripes over the shut eyes.
  shape(ctx, 'M1520 462 C1516 424 1540 404 1570 402 C1608 400 1644 418 1644 462 Z', '#7a7672', 2);
  shape(ctx, 'M1536 414 a11 11 0 1 0 0.1 0 Z M1618 414 a11 11 0 1 0 0.1 0 Z', '#2b2628', 2);
  shape(ctx, 'M1540 462 C1534 430 1550 408 1577 408 C1604 408 1620 430 1614 462 Z', '#f3eee0', 2.2);
  shape(
    ctx,
    'M1553 414 C1545 430 1546 448 1556 462 L1570 462 C1562 446 1562 428 1567 410 Z M1601 414 C1609 430 1608 448 1598 462 L1584 462 C1592 446 1592 428 1587 410 Z',
    '#2b2628',
    0,
  );
  shape(ctx, 'M1577 446 a10 8 0 1 0 0.1 0 Z', '#1d1a17', 0);
  line(ctx, 'M1552 436 q6 6 13 1 M1602 436 q-6 6 -13 1', 2.6, '#f3eee0');
  plank(ctx, 1500, 344, 160, 20, OAK_LIGHT);
  for (const x of [1500, 1524, 1628, 1652]) plank(ctx, x, 362, 9, 98, OAK, 1.6);
  plank(ctx, 1500, 454, 160, 12, OAK_LIGHT);
  shape(ctx, 'M1572 356 h22 v20 h-22 Z', '#c79a3e', 2.2);
  line(ctx, 'M1576 356 C1576 342 1590 342 1590 356', 3.4, '#5a4a2a');
  shape(ctx, 'M1583 362 a3 3 0 1 0 0.1 0 Z', '#2b2628', 0);
};

/** The innkeeper’s new sign, still without its words. */
export const BANNER = { x: 1236, y: 86, w: 440, h: 128 };
export const banner: Paint = (ctx) => {
  line(ctx, 'M1206 76 L1240 96 M1706 80 L1672 100', 4, '#6f5a3a');
  const all =
    'M1238 92 C1330 106 1420 90 1500 98 C1570 104 1630 94 1674 98 L1680 206 C1610 214 1560 200 1490 208 C1410 216 1320 202 1234 210 Z';
  shape(ctx, all, '#e9dcc0', 2.8);
  line(ctx, 'M1250 110 C1252 140 1248 170 1250 196 M1660 112 C1662 140 1658 170 1664 194', 1.6, '#b8a67e');
};
