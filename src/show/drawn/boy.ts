import type { Body, Bone } from '../../engine/core/body';
import { person } from '../../engine/core/person';
import type { DrawBone, View } from '../../engine/view/plain';
import { type Ctx, inside, line, shape } from './pen';

/**
 * The Boy: about ten, a shepherd's son who reads. What never changes about him: the straw-coloured hair that stands up at
 * the crown, freckles, a smock with stitches over the chest and a broad collar, one pocket in front, on his right side, with a green
 * book in it, brown breeches, grey stockings, boots that are too large. Nothing of his is red: that is kept for the flannel.
 */
const TALL = 280;
const HEADS = 4.2;
const HEAD = TALL / HEADS;

const ROOM = 40;
const roomy = (bone: Bone): Bone => ({
  ...bone,
  box: {
    w: bone.box.w + 2 * ROOM,
    h: bone.box.h + 2 * ROOM,
    joint: [bone.box.joint[0] + ROOM, bone.box.joint[1] + ROOM],
  },
});
const plainBody = person({ tall: TALL, heads: HEADS, legs: 0.44, wide: 0.26 });
const withRoom = (body: Body): Body => ({ ...body, bones: body.bones.map(roomy) });

export const boyBody: Body = {
  ...withRoom(plainBody),
  sides: {
    ...(plainBody.sides?.front && { front: withRoom(plainBody.sides.front) }),
    ...(plainBody.sides?.back && { back: withRoom(plainBody.sides.back) }),
  },
};

const SKIN = '#eebf98';
const CHEEK = '#e29a7c';
const HAIR = '#dcb158';
const HAIR_DARK = '#a9772c';
const SMOCK = '#b9854a';
const SMOCK_DARK = '#93652f';
const SMOCK_FAR = '#9a6c39';
const BREECHES = '#5d4636';
const STOCKING = '#8d8f8c';
const BOOT = '#4a352a';
const BOOK = '#3f6b4a';

/** Stitches over the chest: small rhombs, as a smock has them. */
function stitches(ctx: Ctx, x: number, y: number, across: number, down: number): void {
  for (let row = 0; row < down; row++)
    for (let i = 0; i < across; i++) {
      const [sx, sy] = [x + i * 7, y + row * 6];
      line(ctx, `M${sx} ${sy} l3.5 3 l3.5 -3 M${sx} ${sy + 3} l3.5 -3 l3.5 3`, 0.9, SMOCK_DARK);
    }
}

function book(ctx: Ctx, x: number, y: number, turn: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  shape(ctx, 'M-11 -20 L11 -20 L11 12 L-11 12 Z', BOOK, 1.8);
  shape(ctx, 'M-8 -23 L9 -23 L9 -20 L-8 -20 Z', '#f0e6cc', 1.4);
  line(ctx, 'M-7 -19 L-7 10', 1.2, '#d8b45c');
  ctx.restore();
}

/** The pocket with what is in it. */
function pocket(ctx: Ctx, x: number, y: number): void {
  book(ctx, x + 1, y - 2, 0.12);
  shape(
    ctx,
    `M${x - 16} ${y - 2} L${x + 16} ${y - 2} L${x + 15} ${y + 22} Q${x} ${y + 28} ${x - 15} ${y + 22} Z`,
    SMOCK,
    1.9,
  );
  line(ctx, `M${x - 15} ${y + 3} L${x + 15} ${y + 3}`, 1.1, SMOCK_DARK);
  shape(ctx, `M${x} ${y + 5} a2.4 2.4 0 1 0 0.1 0 Z`, '#efe3c4', 1.1);
}

function body(ctx: Ctx, view: View, high: number): void {
  const top = -high;
  if (view === 'side') {
    const all = `M-12 ${top - 1} C-30 ${top + 6} -36 ${top + 34} -34 -20 C-34 2 -40 18 -44 34 Q-4 46 42 35 C39 18 36 6 34 -20 C34 ${top + 40} 32 ${top + 10} 18 ${top} Z`;
    shape(ctx, all, SMOCK, 0);
    inside(ctx, all, () => {
      shape(ctx, `M-60 ${top - 4} L-22 ${top - 4} C-32 ${top + 40} -26 0 -32 64 L-60 64 Z`, SMOCK_DARK, 0);
      stitches(ctx, 6, top + 20, 5, 5);
      line(
        ctx,
        'M20 -36 C22 -10 28 20 28 50 M8 -34 C8 -8 10 24 10 54 M-10 -30 C-12 0 -16 26 -18 54',
        1.3,
        SMOCK_DARK,
      );
      line(ctx, 'M-60 28 Q-4 39 60 28', 1.2, SMOCK_DARK);
    });
    line(ctx, all, 2.4);
    pocket(ctx, 17, 0);
    shape(
      ctx,
      `M-20 ${top + 4} C-8 ${top - 8} 16 ${top - 8} 26 ${top + 2} C30 ${top + 10} 26 ${top + 20} 16 ${top + 20} C0 ${top + 14} -10 ${top + 20} -24 ${top + 18} C-28 ${top + 12} -26 ${top + 6} -20 ${top + 4} Z`,
      '#ece0bd',
      2.2,
    );
    return;
  }
  const all = `M-22 ${top} C-40 ${top + 8} -44 ${top + 30} -40 -16 C-40 4 -44 18 -47 34 Q0 46 47 34 C44 18 40 4 40 -16 C44 ${top + 30} 40 ${top + 8} 22 ${top} Z`;
  shape(ctx, all, SMOCK, 0);
  inside(ctx, all, () => {
    if (view === 'front') stitches(ctx, -21, top + 20, 6, 6);
    else stitches(ctx, -17, top + 24, 5, 2);
    line(ctx, 'M-22 -30 C-24 -4 -28 24 -30 54 M0 -28 L0 58 M22 -30 C24 -4 28 24 30 54', 1.3, SMOCK_DARK);
    line(ctx, 'M-60 28 Q0 40 60 28', 1.2, SMOCK_DARK);
  });
  line(ctx, all, 2.4);
  // Sewn on in front, on his right side, which is on our left when he looks at us. Nobody sees it from behind.
  if (view === 'front') pocket(ctx, -24, 0);
  shape(
    ctx,
    view === 'front'
      ? `M-24 ${top + 4} C-12 ${top - 6} 12 ${top - 6} 24 ${top + 4} C32 ${top + 14} 22 ${top + 24} 4 ${top + 20} L0 ${top + 12} L-4 ${top + 20} C-22 ${top + 24} -32 ${top + 14} -24 ${top + 4} Z`
      : `M-26 ${top + 4} C-12 ${top - 6} 12 ${top - 6} 26 ${top + 4} C30 ${top + 18} 20 ${top + 24} 0 ${top + 24} C-20 ${top + 24} -30 ${top + 18} -26 ${top + 4} Z`,
    '#ece0bd',
    2.2,
  );
}

/** Measured from the neck, with the middle of the face at -HEAD / 2. */
function head(ctx: Ctx, view: View): void {
  const h = HEAD / 60;
  ctx.scale(h, h);
  shape(ctx, 'M-9 -14 L10 -14 L11 6 L-10 6 Z', SKIN, 0);
  line(ctx, 'M-9 -14 L-10 4 M10 -12 L11 4', 1.8);
  if (view === 'back') {
    shape(ctx, 'M-29 -26 a5 8 0 1 0 0.1 0 Z M29 -26 a5 8 0 1 0 0.1 0 Z', SKIN, 1.8);
    shape(
      ctx,
      'M-25 -20 C-33 -40 -26 -56 -14 -61 L-19 -68 L-6 -65 L-4 -75 L4 -67 L13 -72 L12 -63 C26 -58 33 -42 25 -20 C24 -14 20 -12 17 -14 L14 -8 L8 -12 L3 -7 L-3 -12 L-9 -8 L-13 -13 C-19 -11 -23 -14 -25 -20 Z',
      HAIR,
      2.2,
    );
    line(
      ctx,
      'M2 -62 C-8 -48 -10 -30 -8 -12 M4 -62 C12 -48 14 -30 12 -14 M-12 -56 C-20 -44 -22 -32 -20 -18 M16 -56 C22 -44 24 -32 22 -18',
      1.3,
      HAIR_DARK,
    );
    return;
  }
  if (view === 'front') {
    shape(ctx, 'M-28 -28 a5 8 0 1 0 0.1 0 Z M28 -28 a5 8 0 1 0 0.1 0 Z', SKIN, 1.8);
    shape(ctx, 'M-25 -30 C-26 -52 26 -52 25 -30 C25 -14 14 0 0 1 C-14 0 -25 -14 -25 -30 Z', SKIN, 2.2);
    shape(ctx, 'M-15 -23 a6 4.6 0 1 0 0.1 0 Z M15 -23 a6 4.6 0 1 0 0.1 0 Z', CHEEK, 0);
    freckles(ctx, [-16, -11, -14, 11, 15, 13]);
    line(ctx, 'M-2 -24 q-4 7 1 8 q3 1 5 -1', 1.8, '#a8623f');
    shape(
      ctx,
      'M-27 -30 C-34 -48 -26 -58 -15 -61 L-19 -68 L-6 -65 L-4 -75 L4 -67 L13 -72 L12 -63 C26 -59 34 -46 27 -30 L23 -36 L21 -43 L14 -37 L9 -45 L2 -37 L-4 -45 L-10 -38 L-17 -45 L-20 -36 L-24 -39 Z',
      HAIR,
      2.2,
    );
    line(
      ctx,
      'M2 -62 C-6 -56 -12 -50 -12 -44 M5 -62 C10 -56 12 -50 10 -44 M-12 -58 C-20 -52 -24 -46 -24 -40 M16 -58 C22 -52 24 -48 24 -42',
      1.3,
      HAIR_DARK,
    );
    return;
  }
  // From the side, turned a little to us.
  shape(
    ctx,
    'M-22 -34 C-24 -54 24 -56 27 -36 C27 -31 28 -28 31 -23 C33 -20 31 -18 28 -17 C29 -8 22 1 9 1 C-8 1 -20 -14 -22 -34 Z',
    SKIN,
    2.2,
  );
  shape(ctx, 'M4 -24 a7 5 0 1 0 0.1 0 Z', CHEEK, 0);
  freckles(ctx, [2, 7, 11, 24]);
  shape(ctx, 'M-10 -32 C-16 -36 -20 -28 -16 -21 C-14 -17 -9 -18 -8 -22 Z', SKIN, 1.8);
  shape(
    ctx,
    'M-12 -17 L-15 -9 L-19 -13 L-24 -9 C-31 -24 -33 -44 -25 -54 L-31 -59 L-19 -60 L-20 -70 L-9 -65 L-4 -76 L3 -67 L13 -71 L13 -63 C24 -59 31 -50 28 -38 L24 -44 L18 -37 L14 -45 L5 -37 L1 -44 L-6 -36 L-9 -29 C-14 -36 -20 -32 -18 -24 C-17 -20 -14 -17 -12 -17 Z',
    HAIR,
    2.2,
  );
  line(
    ctx,
    'M1 -63 C-8 -56 -12 -50 -13 -42 M4 -63 C10 -58 12 -52 10 -46 M-10 -60 C-20 -52 -25 -40 -23 -26 M14 -60 C20 -56 23 -50 23 -46',
    1.3,
    HAIR_DARK,
  );
}

function freckles(ctx: Ctx, at: number[]): void {
  ctx.fillStyle = '#b8754a';
  at.forEach((x, i) => {
    ctx.beginPath();
    ctx.arc(x, -18 - (i % 3) * 2.2, 0.9, 0, 7);
    ctx.fill();
  });
}

function eyes(ctx: Ctx, shows: string, view: View): void {
  const h = HEAD / 60;
  ctx.scale(h, h);
  const places = view === 'side' ? [-3, 11.5] : [-10, 10];
  places.forEach((x, i) => {
    // The far eye is a little narrower.
    const w = view === 'side' && i === 1 ? 3.7 : 4.8;
    if (shows === 'shut') {
      line(ctx, `M${x - w} 0 Q${x} 4 ${x + w} 0`, 1.9);
      return;
    }
    const open = shows === 'wide' ? 6 : shows === 'half' ? 3 : 4.4;
    shape(
      ctx,
      `M${x - w} 0.6 Q${x} ${-open * 1.5} ${x + w} 0.6 Q${x} ${open * 1.2} ${x - w} 0.6 Z`,
      '#fdf8ea',
      0,
    );
    ctx.fillStyle = '#4a3320';
    ctx.beginPath();
    ctx.ellipse(x + (view === 'side' ? 1.1 : 0), 0.1, 2.5, Math.min(3.1, open * 0.85), 0, 0, 7);
    ctx.fill();
    line(ctx, `M${x - w} 0.6 Q${x} ${-open * 1.5} ${x + w} 0.6`, 1.8);
  });
}

function mouth(ctx: Ctx, shows: string): void {
  const h = HEAD / 60;
  ctx.scale(h, h);
  const dark = '#5c1f1a';
  switch (shows) {
    case 'smile':
      line(ctx, 'M-7 -2 Q0 5 8 -3', 1.9, dark);
      return;
    case 'frown':
      line(ctx, 'M-6 3 Q0 -3 7 3', 1.9, dark);
      return;
    case 'grin':
      shape(ctx, 'M-8 -3 Q0 0 9 -4 Q6 8 -1 7 Q-7 5 -8 -3 Z', dark, 1.5, dark);
      shape(ctx, 'M-6 -2 Q0 1 7 -3 L6 0 Q0 3 -5 1 Z', '#fdf8ea', 0);
      return;
    case 'small':
      line(ctx, 'M-3 0 L4 0', 1.9, dark);
      return;
    case 'a':
      shape(ctx, 'M-6 -4 Q1 -6 7 -4 Q7 8 0 9 Q-7 7 -6 -4 Z', dark, 1.5, dark);
      shape(ctx, 'M-3 5 Q0 3 4 5 Q2 8 0 8 Q-2 8 -3 5 Z', '#c9706a', 0);
      return;
    case 'o':
      shape(ctx, 'M0 -4 a4 5.4 0 1 0 0.1 0 Z', dark, 1.5, dark);
      return;
    case 'e':
      shape(ctx, 'M-7 -2 Q0 -4 8 -2 Q6 5 0 5 Q-6 5 -7 -2 Z', dark, 1.5, dark);
      shape(ctx, 'M-5 -2 Q0 -3 6 -2 L5 1 L-4 1 Z', '#fdf8ea', 0);
      return;
    default:
      line(ctx, 'M-5 0 Q0 1.6 6 -0.4', 1.9, dark);
      return;
  }
}

/** Draws every part measured from its joint. */
export const boySkin: DrawBone = (ctx, { id, box }, shows, view) => {
  ctx.translate(...box.joint);
  const far = id.startsWith('far-') && view === 'side';
  switch (id.replace(/^(near|far)-/, '')) {
    case 'body':
      return body(ctx, view, TALL - TALL * 0.44 - HEAD * 0.92);
    case 'head':
      return head(ctx, view);
    case 'eyes':
      return eyes(ctx, shows, view);
    case 'mouth':
      return mouth(ctx, shows);
    case 'brows': {
      const h = HEAD / 60;
      ctx.scale(h, h);
      line(
        ctx,
        view === 'side'
          ? 'M-9 1 Q-3 -3 2 -0.6 M8 -0.6 Q12 -3 16 0.6'
          : 'M-15 1 Q-10 -3 -5 -0.6 M5 -0.6 Q10 -3 15 1',
        2.4,
        HAIR_DARK,
      );
      return;
    }
    case 'arm': {
      const all =
        'M-13 -8 C-12 -18 12 -18 14 -6 C17 14 15 34 13 52 C8 60 -8 60 -13 52 C-16 34 -16 12 -13 -8 Z';
      shape(ctx, all, far ? SMOCK_FAR : SMOCK, 0);
      line(ctx, 'M14 -6 C17 14 15 34 13 52 M-13 52 C-16 34 -16 12 -13 -8 C-11 -17 10 -18 14 -6', 2.2);
      line(ctx, 'M-4 0 C-6 16 -5 30 -7 46', 1.2, SMOCK_DARK);
      return;
    }
    case 'forearm': {
      const all = 'M-13 -4 C-12 -14 12 -14 13 -4 C15 12 12 24 9 35 L-9 35 C-12 24 -15 12 -13 -4 Z';
      shape(ctx, all, far ? SMOCK_FAR : SMOCK, 0);
      line(ctx, 'M13 -4 C15 12 12 24 9 35 M-9 35 C-12 24 -15 12 -13 -4', 2.2);
      shape(ctx, 'M-10 31 L10 31 L10 41 L-10 41 Z', '#ece0bd', 2);
      return;
    }
    case 'hand': {
      if (shows === 'fist') {
        shape(ctx, 'M-8 0 C-11 8 -10 17 -2 18 C8 19 11 12 10 4 C9 -1 -6 -3 -8 0 Z', SKIN, 2);
        line(ctx, 'M9 6 L2 7 M9 11 L2 12', 1.3);
        return;
      }
      if (shows === 'point') {
        shape(ctx, 'M-7 -1 C-10 8 -8 15 -3 16 L-3 30 C-2 34 4 34 4 30 L5 15 C10 12 10 4 8 0 Z', SKIN, 2);
        return;
      }
      shape(ctx, 'M-7 -1 C-10 8 -9 18 -5 24 C-2 28 4 28 6 23 C8 18 9 14 12 15 C15 12 12 4 8 -1 Z', SKIN, 2);
      line(ctx, 'M-2 25 L-1 16 M3 25 L3 16', 1.2);
      return;
    }
    case 'thigh':
      shape(
        ctx,
        'M-15 -10 C-10 -16 12 -16 16 -8 C18 18 15 40 13 56 L-12 56 C-15 38 -18 14 -15 -10 Z',
        far ? '#4a372a' : BREECHES,
        2.2,
      );
      return;
    case 'shin':
      shape(
        ctx,
        'M-10 -2 C-9 -10 9 -10 11 -2 C13 16 10 36 8 58 L-8 58 C-11 38 -14 18 -10 -2 Z',
        far ? '#747673' : STOCKING,
        2,
      );
      line(ctx, 'M-7 14 q7 3 15 0 M-7 26 q7 3 14 0 M-7 38 q6 3 13 0', 1, '#6c6e6b');
      shape(ctx, 'M-13 -10 L14 -10 L13 4 Q0 9 -12 4 Z', far ? '#4a372a' : BREECHES, 2);
      return;
    case 'foot': {
      const sole = TALL * 0.045 + 1;
      if (view === 'side') {
        shape(
          ctx,
          `M-12 -22 L11 -22 C11 -10 18 -6 28 -3 C36 0 37 ${sole - 4} 35 ${sole} L-13 ${sole} C-15 4 -11 -8 -12 -22 Z`,
          far ? '#392820' : BOOT,
          2.2,
        );
        line(ctx, `M-13 ${sole - 4} L35 ${sole - 4} M4 -12 l9 -3 M6 -6 l9 -4`, 1.4, '#c9b48a');
        return;
      }
      shape(ctx, `M-12 -22 L12 -22 C13 -8 17 0 16 ${sole} L-16 ${sole} C-17 0 -13 -8 -12 -22 Z`, BOOT, 2.2);
      if (view === 'front') line(ctx, 'M-6 -14 l12 4 M-6 -8 l12 4', 1.4, '#c9b48a');
      line(ctx, `M-16 ${sole - 4} L16 ${sole - 4}`, 1.4, '#c9b48a');
      return;
    }
  }
};
