import type { Layer } from '../../engine/view/layers';
import type { Paint } from '../../engine/view/look';
import {
  bush,
  type Ctx,
  dice,
  fern,
  flat,
  inside,
  line,
  lit,
  OAK,
  OAK_DARK,
  OAK_LIGHT,
  plank,
  shape,
  softly,
  strawOn,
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
    flat(
      ctx,
      'M0 380 C160 330 330 352 520 370 L560 374 V600 H0 Z',
      [0, 340, far as string],
      [0, 520, near as string],
    );
    flat(
      ctx,
      'M1660 420 C1740 330 1820 300 1920 262 V640 H1660 Z',
      [1700, 300, near as string],
      [1700, 620, near as string],
    );
    line(ctx, 'M1660 420 C1740 330 1820 300 1920 262', 2, 'rgb(46 42 48 / 60%)');
    shape(
      ctx,
      'M1804 642 C1806 580 1822 526 1802 462 C1792 412 1832 380 1857 320 L1869 320 C1852 384 1832 414 1848 456 C1868 520 1884 570 1910 642 Z',
      road as string,
      0,
    );
    // Home: a cottage under thatch on the hill, with the path to its door.
    shape(ctx, 'M1876 292 V274 H1884 V294 Z', hour === 'day' ? '#a77a5c' : '#454458', 1.5);
    shape(ctx, 'M1838 322 V300 H1892 V322 Z', hour === 'day' ? '#f0e4c6' : '#5a6276', 1.6);
    shape(
      ctx,
      'M1831 304 C1835 292 1842 284 1850 282 H1880 C1888 284 1895 292 1899 304 C1880 308 1850 308 1831 304 Z',
      hour === 'day' ? '#c79a50' : '#4a4a58',
      1.6,
    );
    shape(ctx, 'M1857 322 V308 H1868 V322 Z', hour === 'day' ? '#6b7f74' : '#39424f', 1.3);
    if (hour === 'day') shape(ctx, 'M1843 316 V309 H1851 V316 Z', '#5f6d72', 1.2);
    if (hour === 'night') {
      const glow = ctx.createRadialGradient(1862, 309, 1, 1862, 309, 46);
      glow.addColorStop(0, 'rgb(255 220 130 / 95%)');
      glow.addColorStop(1, 'rgb(255 210 120 / 0%)');
      ctx.fillStyle = glow;
      ctx.fillRect(1810, 260, 104, 100);
      shape(ctx, 'M1843 316 V308 H1852 V316 Z', '#ffe08a', 1.2);
    }
    const [leaf, shade] = hour === 'day' ? ['#7a9a4e', '#4f7043'] : ['#2f4048', '#1f2c36'];
    for (const [x, y, r] of [
      [1718, 470, 30],
      [1900, 440, 30],
      [1752, 538, 25],
      [1922, 566, 30],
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

/** Twisted hemp. */
function rope(ctx: Ctx, d: string, hour: Hour) {
  line(ctx, d, 6, '#5d4a30');
  line(ctx, d, 3.8, hour === 'day' ? '#cdb079' : '#a8966e');
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.setLineDash([1.6, 4.4]);
  ctx.lineWidth = 4.4;
  ctx.strokeStyle = '#7a6340';
  ctx.stroke(new Path2D(d));
  ctx.restore();
}

const church =
  (hour: Hour): Paint =>
  (ctx) => {
    const ink = hour === 'day' ? '#8a7d68' : '#3e4559';
    // The body of it goes off to the left behind the tower.
    masonry(ctx, 'M0 360 H196 V600 H0 Z', [0, 360, 196, 240], STONE[hour], ink);
    line(ctx, 'M0 360 H196', 2.4);
    shape(ctx, 'M0 270 L196 270 L196 366 L0 366 Z', hour === 'day' ? '#a9764e' : '#4a4458', 2.4);
    for (let i = 0; i < 6; i++) line(ctx, `M0 ${284 + i * 15} H196`, 1.2, 'rgb(46 32 30 / 45%)');
    // A window with small panes, well above the ground.
    const pane = 'M56 484 V452 C56 416 102 416 102 452 V484 Z';
    shape(ctx, pane, hour === 'day' ? '#5e6a78' : '#232a40', 0);
    inside(ctx, pane, () => {
      for (let i = -4; i < 9; i++)
        line(ctx, `M${20 + i * 12} 416 l68 68 M${88 + i * 12} 416 l-68 68`, 1.1, 'rgb(217 207 184 / 45%)');
    });
    line(ctx, 'M79 426 V484', 3, hour === 'day' ? '#d9cfb8' : '#788092');
    line(ctx, pane, 3, hour === 'day' ? '#7a6d5a' : '#3e4559');
    shape(ctx, 'M48 484 H110 V493 H48 Z', hour === 'day' ? '#d9cfb8' : '#788092', 2);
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
      // There is room round it to swing.
      ctx.translate(275, 158);
      ctx.scale(0.74, 0.74);
      ctx.translate(-275, -158);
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
    // The rope hangs from the clapper, over the sill and down the wall. The ringer has hung the end of it on a peg in a coil, out
    // of reach. It sags and its strands are seen: as a smooth line with corners it was painted as a pipe with a tap.
    rope(ctx, 'M275 231 C274 246 279 258 286 268 C291 276 291 292 293 306 C297 334 310 356 319 392', hour);
    plank(ctx, 314, 384, 13, 12, OAK_DARK, 2);
    // One turn beside the other, with the wall in the middle.
    for (const [rx, ry, by] of [
      [25, 34, 1],
      [18, 27, -2],
      [21, 31, 2],
    ] as const)
      rope(
        ctx,
        `M${320 + by} 391 C${320 + by + rx * 1.3} 392 ${320 + by + rx * 1.25} ${391 + ry * 2} ${320 + by} ${391 + ry * 2} C${320 + by - rx * 1.25} ${391 + ry * 2} ${320 + by - rx * 1.3} 392 ${320 + by} 391`,
        hour,
      );
    // Its end hangs beside the coil.
    rope(ctx, 'M322 390 C336 384 349 392 351 404 V416', hour);
    // The woollen grip of whoever rings, in stripes.
    const grip = 'M346 412 C341 424 341 446 346 460 H356 C361 446 361 424 356 412 Z';
    shape(ctx, grip, hour === 'day' ? '#f0e6cc' : '#8b8ea0', 0);
    inside(ctx, grip, () => {
      for (const y of [420, 435, 450])
        line(ctx, `M337 ${y + 3} L365 ${y - 3}`, 5.5, hour === 'day' ? '#4c6c94' : '#3b4866');
    });
    line(ctx, grip, 2);
    // The lane that goes home, between the hedge and the wall of the churchyard.
    const lane =
      hour === 'day'
        ? ['#7f9a50', '#5d7f42', '#e3d5b0', '#c9b892']
        : ['#34454a', '#283842', '#7f8896', '#5d6276'];
    shape(ctx, 'M-20 520 C60 512 120 520 200 524 V640 H-20 Z', lane[0] as string, 0);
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
      [112, 556, 24],
    ] as const)
      bush(ctx, x, y, w, lane[0] as string, lane[1] as string, 1.6);
    // The wall of the churchyard.
    masonry(ctx, 'M150 492 H538 V640 H150 Z', [150, 492, 388, 148], STONE[hour], ink);
    shape(ctx, 'M166 482 H538 V498 H166 Z', hour === 'day' ? '#d9cfb8' : '#788092', 2.4);
    // Its end is a pillar with a flat stone on top, and the grass goes on round its foot.
    masonry(ctx, 'M136 470 H176 V644 H136 Z', [136, 470, 40, 174], STONE[hour], ink);
    line(ctx, 'M136 470 V644 M176 470 V640', 2.2);
    shape(ctx, 'M128 456 H184 V471 H128 Z', hour === 'day' ? '#d9cfb8' : '#788092', 2.4);
    for (let i = 0; i < 16; i++) {
      const x = 122 + i * 4.4;
      line(ctx, `M${x} 648 q-2 -9 ${((i * 7) % 9) - 4} ${-14 - ((i * 5) % 8)}`, 2.2, lane[i % 2] as string);
    }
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
    inside(ctx, 'M500 -20 H1420 V60 H500 Z', () => {
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 48; i++) {
          const [x, y] = [490 + i * 20 + (r % 2) * 10, -18 + r * 22];
          shape(
            ctx,
            `M${x} ${y} V${y + 16} C${x + 4} ${y + 26} ${x + 16} ${y + 26} ${x + 20} ${y + 16} V${y} Z`,
            day ? (['#b8743f', '#a4643a', '#c08048'][(i * 5 + r * 2) % 3] as string) : '#3f3a4c',
            1.4,
          );
        }
    });
    // The upper floor stands out over the lower one.
    flat(ctx, 'M516 50 H1404 V214 H516 Z', [0, 50, wall[1] as string], [0, 214, wall[0] as string]);
    flat(ctx, 'M536 210 H1392 V640 H536 Z', [0, 240, wall[1] as string], [0, 420, wall[0] as string]);
    const roll = dice(19);
    // The plaster is old. The spots lie on the wall and nowhere else.
    ctx.save();
    ctx.clip(new Path2D('M516 50 H1404 V214 H1392 V640 H536 V214 H516 Z'));
    softly(ctx, 14, () => {
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = i % 2 ? `rgb(255 250 226 / ${day ? 20 : 5}%)` : 'rgb(110 84 56 / 8%)';
        ctx.beginPath();
        ctx.ellipse(540 + roll() * 840, 60 + roll() * 560, 40 + roll() * 60, 30 + roll() * 30, 0, 0, 7);
        ctx.fill();
      }
    });
    ctx.restore();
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
    const door = 'M1230 632 V304 C1230 260 1370 260 1370 304 V632 Z';
    shape(ctx, door, day ? '#3b2c2a' : '#4a3728', 2.8);
    inside(ctx, door, () => {
      if (day) {
        flat(ctx, 'M1230 560 H1370 V640 H1230 Z', [0, 560, '#4a3830'], [0, 640, '#8a6a4c']);
        plank(ctx, 1222, 262, 34, 378, '#8d6440', 2);
        shape(
          ctx,
          'M1296 474 H1342 C1352 502 1352 540 1342 568 H1296 C1286 540 1286 502 1296 474 Z',
          '#6b4a30',
          2,
        );
        line(
          ctx,
          'M1310 475 C1305 505 1305 537 1310 567 M1328 475 C1333 505 1333 537 1328 567',
          1.3,
          '#3f2a1c',
        );
        line(ctx, 'M1291 492 Q1319 497 1347 492 M1291 550 Q1319 555 1347 550', 4, '#2e2a30');
      } else {
        for (let i = 0; i < 5; i++)
          plank(ctx, 1230 + i * 28, 256, 28, 380, i % 2 ? '#5a4432' : '#4e3a2c', 1.6);
        shape(ctx, 'M1350 470 a7 7 0 1 0 0.1 0 Z', '#8b8580', 1.6);
      }
    });
    line(ctx, door, 3);
    shape(ctx, 'M1226 632 H1374 L1383 648 H1217 Z', day ? '#cfc4ab' : '#6d7486', 2.2);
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
    // It is built against the inn: its boards begin at the last post.
    shape(ctx, 'M1390 196 H1690 V640 H1390 Z', day ? '#a98256' : '#4b4658', 2.4);
    for (let i = 0; i < 11; i++)
      plank(
        ctx,
        1393 + i * 27,
        196,
        27,
        444,
        day ? (i % 2 ? '#a57f54' : '#b28c60') : i % 2 ? '#4a4556' : '#524c5e',
        1.6,
      );
    shape(ctx, 'M1392 212 L1424 96 H1700 L1724 212 Z', day ? '#a4643a' : '#3a3648', 2.8);
    inside(ctx, 'M1392 212 L1424 96 H1700 L1724 212 Z', () => {
      for (let r = 0; r < 5; r++)
        for (let i = 0; i < 18; i++) {
          const y = 98 + r * 22;
          const x = 1380 + i * 20 + (r % 2) * 10;
          shape(
            ctx,
            `M${x} ${y} V${y + 16} C${x + 4} ${y + 26} ${x + 15} ${y + 26} ${x + 20} ${y + 16} V${y} Z`,
            day ? (['#b8743f', '#a4643a', '#c08048'][(i * 5 + r * 2) % 3] as string) : '#403b4e',
            1.3,
          );
        }
    });
    line(ctx, 'M1392 212 L1424 96 H1700 L1724 212', 2.8);
    plank(ctx, 1392, 206, 332, 16, OAK_DARK);
    // Dark inside, with hay in a heap at the back, and room for whoever looks out. An empty dark hole was painted as shut boards.
    const hole = 'M1484 262 H1672 V470 H1484 Z';
    shape(ctx, hole, day ? '#221a20' : '#12131f', 2.8);
    inside(ctx, hole, () => {
      flat(ctx, hole, [0, 262, day ? '#1c161c' : '#10121e'], [0, 470, day ? '#4a3628' : '#1d1c28']);
      const roll = dice(4);
      const heap = 'M1540 470 C1556 432 1588 402 1622 398 C1650 400 1668 420 1690 430 V470 Z';
      shape(ctx, heap, day ? '#8f6f35' : '#35302e', 0);
      for (let i = 0; i < 90; i++) {
        const x = 1540 + roll() * 136;
        const y = 398 + roll() ** 2 * 70 + Math.abs(x - 1622) * 0.5;
        line(
          ctx,
          `M${x} ${y} l${-13 + roll() * 26} ${-6 + roll() * 12}`,
          1.8,
          day ? (i % 3 ? '#c9a34e' : '#6b5128') : '#4a4236',
        );
      }
      // How thick the wall is, at the side that one sees.
      shape(ctx, 'M1674 262 H1661 V470 H1674 Z', day ? '#6a4c30' : '#2a2834', 1.6);
    });
    for (const [x, y, w, h] of [
      [1474, 250, 208, 14],
      [1470, 250, 14, 390],
      [1672, 250, 14, 390],
    ] as const)
      plank(ctx, x, y, w, h, OAK_DARK);
    // The upper half of the door stands open towards us, so its inner side is seen, narrower than it is.
    const leaf = 'M1677 259 L1756 252 V464 L1677 448 Z';
    shape(ctx, leaf, day ? '#9a7048' : '#474252', 2.6);
    inside(ctx, leaf, () => {
      for (const x of [1690, 1704, 1719, 1736]) line(ctx, `M${x} 250 V468`, 1.8, 'rgb(46 32 30 / 60%)');
      for (const [near, far] of [
        [282, 279],
        [410, 418],
      ] as const)
        shape(
          ctx,
          `M1677 ${near} L1756 ${far} V${far + 19} L1677 ${near + 16} Z`,
          day ? '#7d5836' : '#3a3646',
          1.8,
        );
    });
    line(ctx, leaf, 2.6);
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
      // As far apart as the wheels of a cart are.
      for (const [d, w] of [
        ['M-20 786 C500 752 1100 760 1960 716', 11],
        ['M-20 912 C520 856 1160 868 1960 806', 17],
      ] as const)
        line(ctx, d, w, day ? 'rgb(120 92 62 / 26%)' : 'rgb(24 26 44 / 45%)');
    });
    const roll = dice(29);
    // They lie together, mostly at the edges, where no wheel goes.
    const heaps = Array.from({ length: 22 }, (_, i) => [
      roll() * 1960 - 20,
      i % 3 ? 656 + roll() * 60 : 840 + roll() * 230,
    ]) as [number, number][];
    const pebbles = Array.from({ length: 118 }, (_, i) => {
      const [hx, hy] = heaps[i % heaps.length] as [number, number];
      const by = 0.5 + ((hy - 640) / 430) * 1.3;
      return [
        hx + (roll() + roll() - 1) * 130 * by,
        Math.max(646, hy + (roll() + roll() - 1) * 30 * by),
      ] as const;
    }).sort((a, b) => a[1] - b[1]);
    for (const [i, [x, y]] of pebbles.entries()) {
      const by = 0.5 + ((y - 640) / 430) * 1.3;
      const w = (5 + roll() ** 2 * 19) * by;
      shape(
        ctx,
        `M${x - w} ${y} C${x - w} ${y - w * 0.55} ${x + w} ${y - w * 0.6} ${x + w} ${y} C${x + w * 0.8} ${y + w * 0.32} ${x - w * 0.8} ${y + w * 0.3} ${x - w} ${y} Z`,
        day
          ? (['#cfc0a0', '#bcab88', '#e0d3b4'][i % 3] as string)
          : (['#6a7084', '#575d72', '#747b90'][i % 3] as string),
        1.1,
        day ? '#9a845f' : '#2b3044',
      );
    }
    // Grass along the walls.
    for (let i = 0; i < 90; i++) {
      const x = roll() < 0.4 ? roll() * 520 : 1690 + roll() * 230;
      const y = 640 + roll() * 12;
      // Nothing grows on the way home and on the road to the hill.
      if (x < 140 || (x > 1796 && x < 1918)) continue;
      line(ctx, `M${x} ${y} q-2 -9 -6 -13 M${x + 2} ${y} q1 -10 5 -15`, 2, day ? '#7f9a50' : '#34454a');
    }
    // The road to the hill begins between the stable and the hedge.
    softly(ctx, 7, () =>
      flat(
        ctx,
        'M1804 626 H1910 C1916 668 1880 704 1810 734 H1650 C1760 712 1804 676 1804 626 Z',
        [0, 640, day ? 'rgb(232 220 186 / 90%)' : 'rgb(127 136 150 / 80%)'],
        [0, 734, day ? 'rgb(232 220 186 / 0%)' : 'rgb(127 136 150 / 0%)'],
      ),
    );
  };

/** A shadow on the ground under something. */
const under = (ctx: Ctx, x: number, y: number, w: number) => {
  ctx.fillStyle = 'rgb(44 32 40 / 36%)';
  ctx.beginPath();
  ctx.ellipse(x, y, w, 9, 0, 0, 7);
  ctx.fill();
};

const troughShadow: Paint = (ctx) => under(ctx, 1552, 726, 116);
/** Hewn out of one block, with thick walls: a round one is painted as a tub of tin. */
const trough: Paint = (ctx) => {
  const front =
    'M1441 636 L1470 640 L1540 635 L1610 639 L1663 634 L1660 676 L1655 722 L1600 726 L1450 723 L1444 680 Z';
  shape(ctx, front, '#a59c86', 2.8);
  inside(ctx, front, () => {
    // Darker below, where it is always wet, and green in the corners.
    flat(
      ctx,
      'M1430 640 H1680 V740 H1430 Z',
      [0, 650, 'rgb(80 76 70 / 0%)'],
      [0, 726, 'rgb(80 76 70 / 34%)'],
    );
    softly(ctx, 6, () => {
      for (const [x, y, w] of [
        [1462, 720, 40],
        [1530, 726, 34],
        [1636, 720, 38],
      ] as const) {
        ctx.fillStyle = 'rgb(98 122 74 / 62%)';
        ctx.beginPath();
        ctx.ellipse(x, y, w, 12, 0, 0, 7);
        ctx.fill();
      }
    });
    line(ctx, 'M1586 640 l-8 18 l10 14 l-6 20', 2, '#5e5647');
  });
  shape(
    ctx,
    'M1441 636 L1458 607 L1520 604 L1590 607 L1646 604 L1663 634 L1610 639 L1540 635 L1470 640 Z',
    '#cdc5ae',
    2.6,
  );
  shape(ctx, 'M1470 628 L1480 613 L1626 612 L1636 627 Z', '#6f9fb4', 2.4);
  shape(ctx, 'M1480 613 L1626 612 L1629 617 L1477 618 Z', 'rgb(40 50 60 / 45%)', 0);
  line(ctx, 'M1500 623 h34 M1562 621 h40', 2, '#e8f2f2');
};

const bench: Paint = (ctx) => {
  ctx.translate(-36, 0);
  under(ctx, 616, 692, 92);
  for (const x of [544, 668]) plank(ctx, x, 616, 16, 74, OAK_DARK);
  plank(ctx, 556, 654, 116, 9, OAK_DARK, 1.8);
  // One sees only a little of the top: the eye is not much higher.
  shape(ctx, 'M530 604 H700 L706 612 H524 Z', OAK_LIGHT, 2);
  plank(ctx, 524, 612, 182, 11, OAK_LIGHT, 2.2);
};

/** St George’s helmet, the wrong way up, and the seventh hen in it. */
export const helmet: Paint = (ctx) => {
  // As large as the helmet of somebody who stands beside it, and the hen nearly as large as the others.
  ctx.save();
  ctx.translate(572, 611);
  ctx.scale(0.58, 0.58);
  ctx.translate(-614, -641);
  const steel = 'M560 566 C556 606 576 640 614 642 C652 640 672 606 668 566 Z';
  shape(ctx, steel, '#aab3ba', 2.8);
  inside(ctx, steel, () => {
    shape(ctx, 'M640 560 H680 V650 H600 C640 640 650 600 640 560 Z', '#7e8890', 0);
    line(ctx, 'M573 582 C574 606 586 624 602 632', 6, '#eef3f5');
  });
  // The slit for the eyes, and the one down to the chin, which is upwards now.
  shape(ctx, 'M604 606 C620 612 644 610 660 600 L661 610 C646 622 622 624 605 618 Z', '#1f1c20', 2);
  shape(ctx, 'M633 582 H643 L643 608 H635 Z', '#1f1c20', 2);
  shape(ctx, 'M554 566 a60 10 0 1 0 120 0 a60 10 0 1 0 -120 0 Z', '#cfd6da', 2.4);
  shape(ctx, 'M563 565 a51 6 0 1 0 102 0 a51 6 0 1 0 -102 0 Z', '#4b4f56', 1.6);
  // The strap for the chin hangs down.
  line(ctx, 'M561 572 C548 588 546 606 552 622', 5, '#6a4327');
  shape(ctx, 'M546 616 h12 v11 h-12 Z', '#c99a34', 1.6);
  ctx.restore();
  // She looks at one as if one had not knocked.
  ctx.save();
  ctx.translate(570, 567);
  ctx.scale(0.68, 0.68);
  ctx.translate(-611, -570);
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
  ctx.restore();
};

/**
 * A table on trestles, with a cloth. What is on it is drawn, and painted, for itself. The eye is hardly higher than the head of
 * a man, so one sees little of the top.
 */
const table: Paint = (ctx) => {
  under(ctx, 806, 690, 134);
  // Two straight beams at each end that cross once.
  for (const x of [728, 884]) {
    shape(ctx, `M${x + 14} 584 L${x + 24} 584 L${x - 21} 690 L${x - 31} 690 Z`, OAK_DARK, 2);
    shape(ctx, `M${x - 24} 584 L${x - 14} 584 L${x + 31} 690 L${x + 21} 690 Z`, OAK, 2);
  }
  // It hangs down in folds, and lowest at the corners. As a straight strip it was painted as a thick board.
  const hang =
    'M680 572 H934 C936 592 944 616 946 640 C934 646 926 636 920 624 C908 612 896 606 880 610 C862 616 850 606 832 607 C814 608 806 618 786 616 C768 614 760 605 742 607 C724 609 712 612 700 624 C692 636 682 646 668 640 C670 616 678 592 680 572 Z';
  shape(ctx, hang, '#e4d8bd', 2.4);
  inside(ctx, hang, () => {
    for (const d of [
      'M716 574 C712 590 706 604 700 626 L716 616 C720 600 722 588 724 574 Z',
      'M786 574 C784 590 782 604 784 618 L800 616 C796 602 796 588 798 574 Z',
      'M856 574 C858 588 858 600 854 612 L868 614 C870 600 868 588 866 574 Z',
      'M900 574 C904 590 910 606 920 626 L926 640 C924 612 914 590 910 574 Z',
    ])
      shape(ctx, d, '#c9b993', 0);
    // Woven in at the hem.
    line(
      ctx,
      'M666 628 C682 634 690 620 700 610 C712 600 724 597 742 595 C760 593 768 602 786 604 C806 606 814 596 832 595 C850 594 862 604 880 598 C896 594 908 600 920 611 C928 622 936 632 948 628',
      4,
      '#6f86a0',
    );
  });
  line(ctx, hang, 2.4);
  shape(ctx, 'M692 548 H922 L934 572 H680 Z', '#f3ead4', 2.4);
};

/** One small pie, raised by hand: a domed lid with three slits for the steam, and a pinched rim. `w` is half of its width. */
function pie(ctx: Ctx, x: number, foot: number, w: number, lid: string): void {
  const top = foot - 9;
  const crust = '#7a4a24';
  const side = `M${x - w} ${top} L${x - w * 0.8} ${foot - 1.4} C${x - w * 0.5} ${foot + 0.8} ${x + w * 0.5} ${foot + 0.8} ${x + w * 0.8} ${foot - 1.4} L${x + w} ${top} Z`;
  shape(ctx, side, '#c48a48', 0);
  inside(ctx, side, () => {
    shape(
      ctx,
      `M${x + w * 0.25} ${top} H${x + w * 1.1} V${foot + 2} H${x + w * 0.1} Z`,
      'rgb(110 62 26 / 40%)',
      0,
    );
    for (const at of [-0.62, -0.32, 0, 0.32, 0.62])
      line(ctx, `M${x + w * at} ${top + 2} L${x + w * at * 0.82} ${foot}`, 0.5, '#94602f');
  });
  line(ctx, side, 0.8, crust);
  // The lid goes up in the middle.
  const dome = `M${x - w * 0.9} ${top - 0.4} C${x - w * 0.8} ${top - 7} ${x + w * 0.8} ${top - 7} ${x + w * 0.9} ${top - 0.4} C${x + w * 0.5} ${top + 2.4} ${x - w * 0.5} ${top + 2.4} ${x - w * 0.9} ${top - 0.4} Z`;
  shape(ctx, dome, lid, 0);
  inside(ctx, dome, () => {
    shape(
      ctx,
      `M${x + w * 0.2} ${top - 8} H${x + w} V${top + 3} H${x + w * 0.45} Z`,
      'rgb(140 78 30 / 35%)',
      0,
    );
    shape(
      ctx,
      `M${x - w * 0.6} ${top - 3} q${w * 0.3} -2.4 ${w * 0.6} -2 q${-w * 0.4} 0.8 ${-w * 0.6} 2 Z`,
      'rgb(255 240 200 / 60%)',
      0,
    );
  });
  line(ctx, dome, 0.8, crust);
  for (const at of [-0.28, 0, 0.28])
    line(ctx, `M${x + w * at - 0.5} ${top - 1.4} L${x + w * at + 0.5} ${top - 3.6}`, 0.9, '#5a3418');
  // Pinched together all along the front.
  for (let n = 0; n <= 8; n++) {
    const turn = Math.PI * (1 - n / 8);
    const [cx, cy] = [x + Math.cos(turn) * w, top + Math.sin(turn) * 2];
    shape(ctx, `M${cx - 1.3} ${cy} a1.3 1.2 0 1 0 2.6 0 a1.3 1.2 0 1 0 -2.6 0 Z`, '#dba65c', 0.5, crust);
  }
}

/** Forty pies in four rows, on a stand with steps, as a baker puts them out. As plain drums they looked like sawn logs. */
export const pies: Paint = (ctx) => {
  const steps = [
    [704, 503],
    [698, 521],
    [692, 539],
  ] as const;
  for (const [x, y] of steps) {
    shape(ctx, `M${x} ${y} H${1612 - x} V${y + 20} H${x} Z`, OAK_DARK, 1);
    plank(ctx, x - 3, y, 1618 - 2 * x, 5, OAK_LIGHT, 0.9);
  }
  for (let r = 0; r < 4; r++)
    for (let i = 0; i < 10; i++)
      pie(
        ctx,
        806 + (i - 4.5) * (20.4 + r * 1.7),
        [503.5, 521.5, 539.5, 565][r] as number,
        8.4 + r * 0.7,
        (['#e6b264', '#dda552', '#ebbd72'] as const)[(i * 3 + r) % 3] as string,
      );
};

/** What is left of the banquet: crumbs, somebody’s hat, and one hen, in the light of one lantern. */
export const leftOver: Paint = lit('brightness(0.66) saturate(0.7) hue-rotate(-6deg)', [
  (ctx) => {
    const roll = dice(15);
    for (let i = 0; i < 40; i++)
      shape(ctx, `M${696 + roll() * 220} ${552 + roll() * 16} l4 1 l-3 2 Z`, '#b07a3e', 0);
    for (const [x, y] of [
      [720, 562],
      [836, 558],
    ] as const) {
      shape(ctx, `M${x - 24} ${y} a24 5 0 1 0 48 0 a24 5 0 1 0 -48 0 Z`, '#c9b184', 1.8);
      shape(ctx, `M${x - 14} ${y - 0.5} a14 2.6 0 1 0 28 0 a14 2.6 0 1 0 -28 0 Z`, '#a98a5e', 1.2);
    }
    // A soft hat with its brim on the table.
    shape(
      ctx,
      'M750 565 C752 560 760 558 766 558 C768 540 780 534 789 537 C800 533 808 542 809 557 C817 558 824 561 824 565 C806 571 768 571 750 565 Z',
      '#5f7a5a',
      2.2,
    );
    line(ctx, 'M766 557 C778 562 797 562 809 556', 3.4, '#3d5240');
    shape(
      ctx,
      'M868 566 C852 550 856 526 876 520 C884 533 894 533 902 526 C902 513 908 504 917 506 C927 509 926 524 920 535 C918 552 909 565 898 567 Z',
      '#a65f38',
      2.2,
    );
    shape(ctx, 'M910 506 C910 497 915 497 918 502 C921 497 926 501 924 508 Z', '#d9713a', 1.5);
    shape(ctx, 'M924 516 l10 3 l-10 4 Z', '#d9a43c', 1.4);
    line(ctx, 'M911 514 q4 4 8 0', 1.8);
    line(ctx, 'M873 540 q11 8 22 2 M877 551 q11 7 22 0', 1.7, '#6a3c20');
  },
]);

const straw: Paint = (ctx) => {
  // Against the wall of the stable, so that the way home is free.
  under(ctx, 1742, 664, 80);
  strawOn(ctx, [1742, 660], 0.62, 104, 380);
};

/** Nine flags. None of them is red. */
const flags: Paint = (ctx) => {
  // From the tower of the church to the ridge of the stable.
  const at = (t: number): [number, number] => [364 + t * 1336, 62 + 190 * t * (1 - t) + 34 * t];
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
    const [x, y] = at(0.14 + i * 0.0965);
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
  // The dark lies on everything but the moon.
  shape(ctx, 'M92 72 a46 46 0 1 0 0.1 0 Z', '#f4eed6', 0);
  // One lantern has been left at the door of the inn.
  const glow = ctx.createRadialGradient(1222, 330, 4, 1222, 330, 330);
  glow.addColorStop(0, 'rgb(255 206 112 / 80%)');
  glow.addColorStop(0.3, 'rgb(255 190 96 / 32%)');
  glow.addColorStop(1, 'rgb(255 180 90 / 0%)');
  ctx.fillStyle = glow;
  ctx.fillRect(880, 0, 690, 680);
  // It hangs on a hook in the beam.
  line(ctx, 'M1222 236 V302 M1216 234 H1228', 3, '#1d1a17');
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
  table,
  ...(hour === 'day' ? [flags] : [night]),
];

/** The flags are down and the door is shut: all this is gone or something else in the night. */
export const changesByNight: Paint[] = [
  flags,
  (ctx) =>
    shape(
      ctx,
      'M560 322 H638 V442 H560 Z M1838 302 H1858 V322 H1838 Z M1004 256 H1204 V482 H1004 Z M1190 256 H1382 V650 H1190 Z M570 76 H674 V186 H570 Z M870 76 H974 V186 H870 Z M1148 76 H1252 V186 H1148 Z',
      '#000',
      0,
    ),
];

/** What stands there by day and by night, under another sky. */
export const underTheStars: Paint[] = [hills('day'), church('day'), stable('day'), inn('day'), road('day')];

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
    for (const [x, y] of [
      [1036, 330],
      [1070, 372],
      [1036, 414],
      [1128, 330],
      [1162, 372],
      [1128, 414],
      [1070, 306],
      [1162, 306],
    ] as const)
      fern(ctx, x, y, 38, 0.08, '#94a295', 1.6);
    line(ctx, 'M1020 424 H1180', 2.4, '#b8ae98');
  });
  line(ctx, all, 2.2);
  plank(ctx, 1096, 262, 8, 180, OAK, 1.8);
};

/** Oak leaves on a string from one nail to the next. */
function swag(ctx: Ctx, x: number, w: number): void {
  const at = (t: number): [number, number] => [x + w * t, 226 + 190 * t * (1 - t)];
  const roll = dice(Math.round(x));
  for (let i = 0; i < 96; i++) {
    const [px, py] = at(i / 95);
    ctx.save();
    ctx.translate(px + (roll() - 0.5) * 12, py + (roll() - 0.3) * 24);
    ctx.rotate(roll() * 6.28);
    ctx.scale(0.76, 0.76);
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

/** A soft sack of linen that hangs by its strap. */
export const nosebag: Paint = (ctx) => {
  // As wide as the head of a horse.
  ctx.translate(1402, 346);
  ctx.scale(0.72, 0.72);
  ctx.translate(-1402, -346);
  line(ctx, 'M1366 402 C1374 376 1390 356 1402 346 C1414 356 1430 376 1438 402', 7, '#4a3522');
  line(ctx, 'M1366 402 C1374 376 1390 356 1402 346 C1414 356 1430 376 1438 402', 4, '#8d6742');
  shape(ctx, 'M1402 342 a5 5 0 1 0 0.1 0 Z', '#3c3a3e', 1.6);
  shape(
    ctx,
    'M1364 400 C1366 414 1358 430 1354 448 C1348 470 1356 488 1370 492 C1384 500 1398 490 1412 495 C1430 498 1448 488 1450 466 C1452 446 1440 428 1440 400 Z',
    '#d6c39a',
    2.4,
  );
  // The opening, with its hem rolled over, and the oats in it.
  shape(
    ctx,
    'M1362 402 C1364 390 1384 384 1402 385 C1422 384 1440 390 1442 401 C1436 410 1420 412 1402 412 C1384 413 1366 410 1362 402 Z',
    '#e6d7b2',
    2.2,
  );
  shape(
    ctx,
    'M1370 400 C1374 388 1390 380 1403 378 C1418 380 1430 388 1434 399 C1424 405 1382 406 1370 400 Z',
    '#d8ac52',
    1.8,
  );
  const roll = dice(6);
  for (let i = 0; i < 30; i++) {
    const [x, y] = [1380 + roll() * 44, 387 + roll() * 12];
    line(ctx, `M${x} ${y} l4 1.6`, 3, i % 2 ? '#f3dc98' : '#b07f34');
  }
  // It is soft: folds run down from the hem and round the heavy bottom.
  line(
    ctx,
    'M1376 413 C1378 426 1372 436 1370 448 M1392 414 C1390 424 1394 432 1392 440 M1424 412 C1422 426 1430 434 1432 448 M1362 470 C1370 480 1380 480 1388 474 M1444 466 C1436 478 1424 480 1414 474',
    1.7,
    '#94805a',
  );
};

/** A box with a lock, and a badger who sleeps in it. */
export const badgerBox: Paint = (ctx) => {
  // It stands on the ledge of the half-door.
  ctx.translate(0, -19);
  shape(ctx, 'M1504 356 H1656 V462 H1504 Z', '#3a2a26', 2.6);
  // He lies curled up, a long low back, and his head on his paws: white, with two black stripes over the shut eyes.
  shape(ctx, 'M1520 458 C1514 430 1536 408 1572 404 C1612 398 1642 416 1646 458 Z', '#7d7873', 2);
  line(
    ctx,
    'M1590 412 l8 8 M1606 412 l9 9 M1620 418 l8 10 M1598 428 l9 8 M1616 432 l8 9 M1630 436 l6 9 M1586 440 l8 7',
    1.5,
    '#55504c',
  );
  ctx.save();
  ctx.translate(1550, 455);
  ctx.scale(0.62, 0.62);
  ctx.translate(-1580, -455);
  for (const side of [-1, 1]) {
    shape(ctx, `M${1580 + side * 39} 386 a9 9 0 1 0 0.1 0 Z`, '#2b2628', 1.8);
    line(ctx, `M${1580 + side * 33} 387 q${side * 7} -4 ${side * 12} 3`, 2.6, '#f3eee0');
  }
  shape(
    ctx,
    'M1580 385 C1606 385 1624 396 1624 412 C1623 426 1606 432 1599 445 C1594 457 1566 457 1561 445 C1554 432 1537 426 1536 412 C1536 396 1554 385 1580 385 Z',
    '#f3eee0',
    2.2,
  );
  for (const side of [-1, 1]) {
    const at = (x: number, y: number) => `${1580 + side * x} ${y}`;
    shape(
      ctx,
      `M${at(12, 386)} C${at(24, 388)} ${at(35, 393)} ${at(40, 401)} C${at(44, 412)} ${at(34, 421)} ${at(26, 429)} C${at(20, 435)} ${at(17, 440)} ${at(14, 443)} L${at(9, 441)} C${at(12, 424)} ${at(13, 402)} ${at(12, 386)} Z`,
      '#2b2628',
      0,
    );
    // Shut eyes, hardly seen in the black.
    line(ctx, `M${at(19, 417)} Q${at(24, 421)} ${at(30, 415)}`, 1.8, '#8f8780');
  }
  shape(
    ctx,
    'M1571 446 C1571 440 1589 440 1589 446 C1589 452 1584 455 1580 455 C1576 455 1571 452 1571 446 Z',
    '#1d1a17',
    0,
  );
  ctx.restore();
  plank(ctx, 1500, 344, 160, 20, OAK_LIGHT);
  for (const x of [1500, 1524, 1628, 1652]) plank(ctx, x, 362, 9, 98, OAK, 1.6);
  plank(ctx, 1500, 454, 160, 12, OAK_LIGHT);
  shape(ctx, 'M1572 356 h22 v20 h-22 Z', '#c79a3e', 2.2);
  line(ctx, 'M1576 356 C1576 342 1590 342 1590 356', 3.4, '#5a4a2a');
  shape(ctx, 'M1583 362 a3 3 0 1 0 0.1 0 Z', '#2b2628', 0);
};

/** The innkeeper’s new sign, still without its words. */
export const BANNER = { x: 1256, y: 86, w: 440, h: 128 };
export const banner: Paint = (ctx) => {
  // Nailed to a post of the inn and to the ridge of the stable.
  ctx.translate(20, 0);
  const all =
    'M1238 92 C1330 106 1420 90 1500 98 C1570 104 1630 94 1674 98 L1680 206 C1610 214 1560 200 1490 208 C1410 216 1320 202 1234 210 Z';
  // In the light of its hour: the lantern reaches its lower left, and the rest has only the moon. White linen stayed as by day.
  flat(ctx, all, [1250, 214, '#cdb78c'], [1600, 96, '#8b8895']);
  line(ctx, all, 2.8);
  shape(ctx, 'M1244 98 a4 4 0 1 0 0.1 0 Z M1670 103 a4 4 0 1 0 0.1 0 Z', '#2e2a30', 0);
  line(ctx, 'M1250 118 C1252 140 1248 170 1250 196 M1660 118 C1662 140 1658 170 1664 194', 1.6, '#8d7f68');
};
