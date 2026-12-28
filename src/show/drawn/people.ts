import { type Body, eachBone } from '../../engine/core/body';
import { person } from '../../engine/core/person';
import type { DrawBone } from '../../engine/view/plain';
import { type Ctx, INK, inside, line, shape } from './pen';

/**
 * Everybody but the Boy. Each has a few things that never change, and none of them wears anything red: that is kept for the
 * flannel. They are only seen from the side.
 */
interface Person {
  tall: number;
  heads: number;
  wide: number;
  gown?: boolean;
  skin: string;
  hair: string;
  hairDark: string;
  coat: string;
  coatDark: string;
  /** What the arms are in: a sleeve to the wrist, one that is rolled up, or steel. */
  arm: 'sleeve' | 'rolled' | 'steel';
  cuff?: string;
  legs?: string;
  stockings?: string;
  boots: string;
  steelLegs?: boolean;
  /** Measured from the neck, in a frame in which a head is 60 high. */
  head: (ctx: Ctx, one: Person) => void;
  /** Measured from the hips. `high` is up to the neck, `w` from side to side. */
  body: (ctx: Ctx, one: Person, high: number, w: number) => void;
  /** From the hips down. */
  skirt?: (ctx: Ctx, one: Person, leg: number, w: number) => void;
  /** How large the eyes are. */
  eyes?: number;
  eye?: string;
  brows?: string;
}

const LEGS = 0.47;
const CREAM = '#ece0c2';
const CREAM_DARK = '#c9b98f';

const FACE =
  'M-20 -36 C-22 -58 22 -60 25 -40 C25 -34 25 -31 28 -26 C33 -20 32 -17 26 -16 C27 -11 26 -5 21 -1 C14 4 4 2 -4 -4 C-14 -11 -19 -22 -20 -36 Z';
const neck = (ctx: Ctx, skin: string, w = 10) => {
  shape(ctx, `M${-w} -14 L${w} -12 L${w + 1} 8 L${-w - 1} 8 Z`, skin, 0);
  line(ctx, `M${-w} -10 L${-w - 1} 6 M${w} -4 L${w + 1} 6`, 1.8);
};
const cheek = (ctx: Ctx, x: number, y: number, colour = '#e09b80', r = 6) =>
  shape(ctx, `M${x} ${y - r * 0.7} a${r} ${r * 0.72} 0 1 0 0.1 0 Z`, colour, 0);
const ear = (ctx: Ctx, skin: string) => {
  shape(ctx, 'M-8 -32 C-14 -36 -18 -28 -14 -21 C-12 -17 -7 -18 -6 -22 Z', skin, 1.8);
  line(ctx, 'M-9 -29 q-4 3 -1 7', 1.2, '#a8623f');
};

/** Folds in cloth. */
const folds = (ctx: Ctx, d: string, colour: string) => line(ctx, d, 1.4, colour);

const PEOPLE: Record<string, Person> = {
  // A white cap, a dress as blue as woad, an apron with a patch on it.
  mother: {
    tall: 340,
    heads: 5.4,
    wide: 0.25,
    gown: true,
    skin: '#ebbb97',
    hair: '#8a5a34',
    hairDark: '#5e3a20',
    coat: '#5d7ba0',
    coatDark: '#3f587a',
    arm: 'sleeve',
    cuff: CREAM,
    boots: '#4a352a',
    head: (ctx, { skin, hair, hairDark }) => {
      neck(ctx, skin, 8);
      shape(ctx, FACE, skin, 2.2);
      cheek(ctx, 8, -20);
      shape(ctx, 'M-14 -30 C-16 -48 4 -52 25 -40 C24 -48 18 -56 4 -57 C-12 -58 -22 -46 -18 -26 Z', hair, 1.8);
      line(ctx, 'M22 -42 C10 -50 -6 -46 -13 -34', 1.3, hairDark);
      // The cap covers the ears and is tied behind.
      shape(
        ctx,
        'M19 -47 C14 -64 -12 -68 -24 -52 C-32 -42 -30 -24 -24 -14 C-20 -8 -10 -8 -8 -14 C-12 -24 -8 -40 19 -47 Z',
        '#f6f0dd',
        2.2,
      );
      line(ctx, 'M15 -48 C-8 -44 -16 -28 -12 -13', 1.4, CREAM_DARK);
      line(ctx, 'M-10 -60 C-18 -52 -22 -40 -22 -26 M4 -62 C-4 -58 -10 -54 -14 -48', 1.3, CREAM_DARK);
      shape(ctx, 'M-24 -14 C-32 -14 -36 -8 -32 -4 C-28 -4 -24 -8 -20 -10 Z', '#f6f0dd', 1.8);
    },
    body: (ctx, { coat, coatDark }, high, w) => {
      const [t, r] = [-high, w / 2];
      const all = `M-12 ${t} C${-r} ${t + 8} ${-r} ${t + 40} ${-r * 0.78} -10 L${-r * 0.8} 1 L${r * 0.84} -1 L${r * 0.8} -10 C${r * 1.12} ${t + 60} ${r * 0.95} ${t + 14} 16 ${t} Z`;
      shape(ctx, all, coat, 0);
      inside(ctx, all, () => {
        folds(ctx, `M-8 ${t + 30} C-14 -30 -12 -10 -12 20 M22 ${t + 60} C20 -20 20 0 22 20`, coatDark);
        // The bib of the apron.
        shape(ctx, `M2 ${t + 26} L${r * 1.2} ${t + 30} L${r * 1.2} 30 L-6 30 Z`, CREAM, 1.8);
        line(ctx, `M4 ${t + 27} L-16 ${t + 2}`, 5, CREAM);
      });
      line(ctx, all, 2.4);
      shape(ctx, `M${-r * 0.82} -8 L${r * 0.84} -10 L${r * 0.86} 2 L${-r * 0.84} 4 Z`, CREAM_DARK, 2);
      shape(
        ctx,
        `M-15 ${t + 6} C-4 ${t - 6} 12 ${t - 6} 20 ${t + 4} C18 ${t + 16} 4 ${t + 20} -15 ${t + 6} Z`,
        '#f6f0dd',
        2,
      );
    },
    skirt: (ctx, { coat, coatDark }, leg, w) => {
      const all = `M${-w * 0.38} -8 L${w * 0.4} -8 C${w * 0.52} ${leg * 0.4} ${w * 0.66} ${leg * 0.8} ${w * 0.72} ${leg - 12} Q0 ${leg + 6} ${-w * 0.72} ${leg - 10} C${-w * 0.66} ${leg * 0.7} ${-w * 0.5} ${leg * 0.3} ${-w * 0.38} -8 Z`;
      shape(ctx, all, coat, 0);
      inside(ctx, all, () => {
        folds(
          ctx,
          `M${-w * 0.24} 4 C${-w * 0.3} ${leg * 0.5} ${-w * 0.44} ${leg * 0.8} ${-w * 0.46} ${leg} M${-w * 0.08} 6 C${-w * 0.1} ${leg * 0.5} ${-w * 0.18} ${leg * 0.8} ${-w * 0.2} ${leg}`,
          coatDark,
        );
        const apron = `M-2 -10 L${w * 0.6} -10 L${w * 0.86} ${leg * 0.8} Q${w * 0.3} ${leg * 0.9} -4 ${leg * 0.82} Z`;
        shape(ctx, apron, CREAM, 2);
        folds(
          ctx,
          `M${w * 0.16} 0 C${w * 0.2} ${leg * 0.4} ${w * 0.26} ${leg * 0.6} ${w * 0.28} ${leg * 0.84}`,
          CREAM_DARK,
        );
        // The patch.
        shape(ctx, `M10 ${leg * 0.5} l22 -2 l2 22 l-22 2 Z`, '#8fa6bd', 1.6);
        line(
          ctx,
          `M8 ${leg * 0.5 + 6} l5 0 M16 ${leg * 0.5 - 4} l1 5 M26 ${leg * 0.5 - 5} l1 5 M31 ${leg * 0.5 + 8} l5 0`,
          1.2,
        );
      });
      line(ctx, all, 2.4);
    },
  },
  // A grey beard, a waistcoat of sheepskin, a green shirt.
  father: {
    tall: 366,
    heads: 5.8,
    wide: 0.25,
    skin: '#dba57d',
    hair: '#a8a298',
    hairDark: '#77726a',
    coat: '#7b8a5a',
    coatDark: '#59683f',
    arm: 'sleeve',
    legs: '#66513f',
    stockings: '#66513f',
    boots: '#4a352a',
    brows: '#77726a',
    head: (ctx, { skin, hair, hairDark }) => {
      neck(ctx, skin, 10);
      shape(ctx, FACE, skin, 2.2);
      cheek(ctx, 9, -20, '#d38b6c');
      line(ctx, 'M-2 -23 l-4 -1 M-2 -20 l-4 2 M20 -47 q-8 -3 -16 -1', 1.2, '#a8623f');
      // A beard to the ears, and the mouth looks out of it.
      shape(
        ctx,
        'M-14 -28 C-16 -14 -10 2 0 8 C12 13 24 8 26 -2 C27 -6 27 -8 26 -11 C20 -6 12 -4 4 -7 C-2 -10 -6 -18 -7 -26 Z',
        hair,
        2,
      );
      line(ctx, 'M-8 -14 C-4 -4 2 2 8 6 M2 -5 C6 0 12 4 16 6 M18 -4 q2 4 1 8', 1.2, hairDark);
      ear(ctx, skin);
      shape(
        ctx,
        'M24 -42 C24 -56 10 -64 -6 -62 C-24 -60 -30 -44 -25 -24 C-23 -16 -18 -14 -14 -17 C-18 -24 -18 -32 -13 -36 C-6 -38 -4 -46 2 -49 C10 -51 18 -48 24 -42 Z',
        hair,
        2.2,
      );
      line(ctx, 'M-2 -58 C-14 -54 -22 -44 -21 -26 M8 -58 C0 -54 -8 -48 -10 -40', 1.3, hairDark);
    },
    body: (ctx, { coat, coatDark }, high, w) => {
      const [t, r] = [-high, w / 2];
      const all = `M-14 ${t} C${-r * 1.02} ${t + 8} ${-r * 1.04} ${t + 50} ${-r * 0.9} -8 L${-r * 0.96} 26 L${r * 0.96} 26 L${r * 0.9} -8 C${r * 1.06} ${t + 60} ${r * 0.96} ${t + 12} 18 ${t} Z`;
      shape(ctx, all, coat, 0);
      inside(ctx, all, () => {
        const fleece = `M${-r * 1.2} ${t - 4} L10 ${t - 4} C16 ${t + 40} 10 -20 12 12 L${-r * 1.2} 12 Z`;
        shape(ctx, fleece, '#d9cba6', 2);
        folds(ctx, `M-20 ${t + 34} C-22 -20 -18 -10 -20 8 M24 ${t + 30} C26 -30 24 0 26 30`, coatDark);
      });
      line(ctx, all, 2.4);
      line(ctx, `M10 ${t + 2} q7 5 2 11 q8 5 2 12 q7 5 1 12 q7 6 0 12 q7 6 0 12 q6 6 -1 12`, 5, '#f3ead0');
      shape(ctx, `M${-r * 0.92} -4 L${r * 0.92} -6 L${r * 0.94} 6 L${-r * 0.94} 8 Z`, '#54361f', 2);
      shape(ctx, `M${r * 0.4} -8 h14 v16 h-14 Z`, '#c79a3e', 1.8);
    },
  },
  // Steel that he has slept in, a white tabard, and a list in his belt.
  george: {
    tall: 366,
    heads: 5.7,
    wide: 0.25,
    skin: '#f2cfb2',
    hair: '#d3a548',
    hairDark: '#9a7024',
    coat: '#a9b2ba',
    coatDark: '#75808a',
    arm: 'steel',
    steelLegs: true,
    boots: '#8b949c',
    eye: '#3f6280',
    head: (ctx, { skin, hair, hairDark }) => {
      neck(ctx, skin, 9);
      shape(ctx, FACE, skin, 2.2);
      cheek(ctx, 9, -19, '#e8aa90');
      ear(ctx, skin);
      // Fair hair down to the collar, flat on one side from the grass.
      shape(
        ctx,
        'M26 -42 C28 -56 14 -66 -2 -65 C-22 -64 -32 -48 -29 -28 C-28 -16 -32 -8 -34 0 C-26 4 -14 4 -10 -2 C-10 -8 -14 -12 -15 -18 C-19 -26 -17 -36 -10 -37 C-4 -40 2 -46 6 -53 C12 -48 20 -44 26 -42 Z',
        hair,
        2.2,
      );
      line(
        ctx,
        'M4 -60 C-10 -58 -22 -46 -23 -28 C-23 -16 -26 -8 -28 -2 M6 -54 C-2 -52 -12 -46 -16 -38 M-18 -16 C-18 -8 -20 -4 -20 1 M8 -60 C16 -58 21 -52 23 -45',
        1.3,
        hairDark,
      );
    },
    body: (ctx, { coat, coatDark }, high, w) => {
      const [t, r] = [-high, w / 2];
      const all = `M-14 ${t} C${-r * 1.02} ${t + 8} ${-r * 1.06} ${t + 50} ${-r * 0.84} -6 L${-r * 0.98} 40 Q0 50 ${r * 1.02} 40 L${r * 0.86} -6 C${r * 1.16} ${t + 60} ${r} ${t + 12} 18 ${t} Z`;
      shape(ctx, all, '#f1ead8', 0);
      inside(ctx, all, () => {
        // Steel at the sides, where the tabard is open.
        shape(
          ctx,
          `M${-r * 1.3} ${t} L${-r * 0.5} ${t} C${-r * 0.44} -40 ${-r * 0.5} 0 ${-r * 0.6} 60 L${-r * 1.4} 60 Z`,
          coat,
          2,
        );
        line(
          ctx,
          `M${-r * 1.2} ${t + 40} L${-r * 0.5} ${t + 46} M${-r * 1.2} -20 L${-r * 0.5} -16`,
          1.6,
          coatDark,
        );
        folds(
          ctx,
          `M0 ${t + 30} C4 -40 0 -20 -2 -8 M20 ${t + 34} C24 -40 20 -20 20 -8 M-6 6 C-6 20 -8 30 -8 48 M10 6 C12 20 14 30 14 48 M26 6 C28 20 32 30 34 48`,
          '#b9ae93',
        );
      });
      line(ctx, all, 2.4);
      // The list, with the very short pencil, where his arm does not hide it.
      shape(ctx, 'M13 -36 L30 -39 L34 -6 L17 -4 Z', '#fbf4df', 1.8);
      line(ctx, 'M17 -31 L27 -33 M18 -26 L28 -28 M18 -21 L29 -23', 1.2, '#6b5a44');
      shape(ctx, `M${-r * 0.88} -8 L${r * 0.9} -10 L${r * 0.92} 1 L${-r * 0.9} 3 Z`, '#7a5233', 2);
      shape(ctx, 'M31 -12 h12 v15 h-12 Z', '#c79a3e', 1.8);
      // A collar of steel.
      shape(
        ctx,
        `M-18 ${t + 8} C-14 ${t - 10} 18 ${t - 12} 23 ${t + 4} C22 ${t + 18} -12 ${t + 24} -18 ${t + 8} Z`,
        coat,
        2.2,
      );
      line(ctx, `M-15 ${t + 5} C-4 ${t + 13} 12 ${t + 10} 21 ${t + 1}`, 1.5, coatDark);
    },
  },
  // Round and bald, in a white apron, with his sleeves rolled up.
  innkeeper: {
    tall: 318,
    heads: 4.5,
    wide: 0.4,
    skin: '#edb18f',
    hair: '#6a4630',
    hairDark: '#43291a',
    coat: '#b2743c',
    coatDark: '#84512a',
    arm: 'rolled',
    legs: '#5b5148',
    stockings: '#5b5148',
    boots: '#3b2f28',
    head: (ctx, { skin, hair, hairDark }) => {
      neck(ctx, skin, 14);
      shape(
        ctx,
        'M-24 -34 C-26 -62 24 -64 27 -42 C27 -36 27 -32 30 -27 C37 -20 36 -14 27 -14 C31 -8 28 2 18 5 C4 9 -14 4 -21 -10 C-24 -18 -24 -26 -24 -34 Z',
        skin,
        2.2,
      );
      cheek(ctx, 9, -17, '#dc8264', 8);
      line(ctx, 'M22 2 C14 10 0 11 -10 6', 1.7);
      line(ctx, 'M20 -52 q-8 -4 -15 -2', 1.3, '#a8623f');
      line(ctx, 'M2 -55 C8 -56 13 -54 16 -51', 3, '#f8d2b6');
      ear(ctx, skin);
      // A ring of curls round the back of the head.
      shape(
        ctx,
        'M-8 -36 C-12 -46 -20 -50 -26 -46 C-34 -44 -34 -36 -31 -32 C-36 -28 -34 -20 -30 -18 C-32 -12 -26 -6 -21 -9 C-18 -4 -12 -6 -13 -12 C-17 -16 -20 -24 -17 -30 C-16 -34 -12 -35 -8 -36 Z',
        hair,
        2.2,
      );
      line(ctx, 'M-24 -42 q-5 4 0 8 M-28 -28 q-3 5 2 8 M-22 -17 q-2 4 3 5', 1.4, hairDark);
    },
    body: (ctx, { coat, coatDark }, high, w) => {
      const [t, r] = [-high, w / 2];
      const all = `M-18 ${t} C${-r * 0.96} ${t + 8} ${-r * 1.04} ${t + 60} ${-r * 0.92} 0 L${-r * 0.8} 24 L${r * 0.8} 24 C${r * 1.24} -10 ${r * 1.2} ${t + 40} 22 ${t} Z`;
      shape(ctx, all, coat, 0);
      inside(ctx, all, () => {
        folds(ctx, `M${-r * 0.5} ${t + 40} C${-r * 0.6} -30 ${-r * 0.56} 0 ${-r * 0.5} 26`, coatDark);
        shape(
          ctx,
          `M4 ${t + 22} C30 ${t + 26} 60 ${t + 30} 90 ${t + 40} L90 40 L-8 40 C2 0 2 ${t + 60} 4 ${t + 22} Z`,
          '#f1e9d4',
          2,
        );
        line(ctx, `M6 ${t + 24} L-20 ${t - 2}`, 5, '#f1e9d4');
        folds(ctx, `M24 -8 C28 6 28 16 26 30 M42 -8 C48 6 48 16 46 30`, CREAM_DARK);
      });
      line(ctx, all, 2.4);
      line(ctx, `M${-r * 0.93} -4 C-20 6 20 4 ${r * 1.0} -10`, 5, CREAM_DARK);
      shape(
        ctx,
        `M-20 ${t + 7} C-6 ${t - 8} 18 ${t - 8} 26 ${t + 4} C22 ${t + 18} 2 ${t + 20} -20 ${t + 7} Z`,
        CREAM,
        2,
      );
    },
    skirt: undefined,
  },
  // Two plaits, a rose-coloured dress, a white pinafore.
  charlotte: {
    tall: 252,
    heads: 4.3,
    wide: 0.25,
    gown: true,
    skin: '#f0c4a2',
    hair: '#a5522c',
    hairDark: '#6f3216',
    coat: '#cf8f93',
    coatDark: '#a2656b',
    arm: 'sleeve',
    cuff: '#f6f0dd',
    boots: '#4a352a',
    eyes: 1.12,
    eye: '#4d6b3f',
    head: (ctx, { skin, hair, hairDark }) => {
      const plait = (x: number, y: number, by: number) => {
        for (let i = 0; i < 5; i++)
          shape(
            ctx,
            `M${x + i * by} ${y + i * 9} m-6 -4 C${x + i * by - 9} ${y + i * 9 + 4} ${x + i * by - 4} ${y + i * 9 + 10} ${x + i * by} ${y + i * 9 + 9} C${x + i * by + 5} ${y + i * 9 + 9} ${x + i * by + 9} ${y + i * 9 + 3} ${x + i * by + 6} ${y + i * 9 - 4} Z`,
            hair,
            1.8,
          );
        const [bx, by2] = [x + 5 * by, y + 45];
        shape(
          ctx,
          `M${bx - 5} ${by2} L${bx + 5} ${by2} L${bx + 6} ${by2 + 11} L${bx - 6} ${by2 + 11} Z`,
          hair,
          1.8,
        );
        shape(
          ctx,
          `M${bx} ${by2} L${bx - 11} ${by2 - 6} L${bx - 10} ${by2 + 6} Z M${bx} ${by2} L${bx + 11} ${by2 - 6} L${bx + 10} ${by2 + 6} Z`,
          '#e6c25e',
          1.6,
        );
      };
      plait(-26, -16, -1.6);
      neck(ctx, skin, 8);
      shape(
        ctx,
        'M-22 -34 C-24 -54 24 -56 27 -36 C27 -31 28 -28 31 -23 C33 -20 31 -18 28 -17 C29 -8 22 1 9 1 C-8 1 -20 -14 -22 -34 Z',
        skin,
        2.2,
      );
      cheek(ctx, 6, -20, '#e79f86', 7);
      ear(ctx, skin);
      shape(
        ctx,
        'M28 -36 C30 -54 12 -64 -4 -63 C-24 -62 -32 -46 -29 -28 C-28 -20 -24 -14 -19 -14 C-16 -16 -16 -20 -18 -24 C-20 -34 -12 -36 -6 -36 C4 -38 12 -44 16 -50 C20 -46 24 -40 28 -36 Z',
        hair,
        2.2,
      );
      line(
        ctx,
        'M16 -50 C2 -52 -14 -46 -22 -30 M14 -56 C0 -60 -18 -54 -25 -38 M18 -48 C22 -46 25 -42 26 -40',
        1.3,
        hairDark,
      );
      plait(-17, -12, 0.6);
    },
    body: (ctx, { coat, coatDark }, high, w) => {
      const [t, r] = [-high, w / 2];
      const all = `M-10 ${t} C${-r} ${t + 6} ${-r * 0.98} ${t + 30} ${-r * 0.8} -8 L${-r * 0.84} -2 L${r * 0.86} -3 L${r * 0.82} -8 C${r * 1.02} ${t + 40} ${r * 0.94} ${t + 10} 13 ${t} Z`;
      shape(ctx, all, coat, 0);
      inside(ctx, all, () => {
        folds(ctx, `M-14 ${t + 20} L-14 10`, coatDark);
        shape(ctx, `M-4 ${t + 14} L${r * 1.2} ${t + 16} L${r * 1.2} 20 L-8 20 Z`, '#f6f0dd', 1.8);
        line(ctx, `M-2 ${t + 16} L-14 ${t}`, 5, '#f6f0dd');
      });
      line(ctx, all, 2.4);
      shape(
        ctx,
        `M-13 ${t + 5} C-4 ${t - 6} 12 ${t - 6} 18 ${t + 3} C16 ${t + 13} 2 ${t + 16} -13 ${t + 5} Z`,
        '#f6f0dd',
        2,
      );
      line(ctx, `M${-r * 0.82} -4 L${r * 0.84} -5`, 5, '#ddd2b2');
    },
    skirt: (ctx, { coat, coatDark }, leg, w) => {
      const all = `M${-w * 0.4} -6 L${w * 0.42} -6 C${w * 0.6} ${leg * 0.4} ${w * 0.78} ${leg * 0.6} ${w * 0.84} ${leg - 22} Q0 ${leg - 6} ${-w * 0.84} ${leg - 20} C${-w * 0.76} ${leg * 0.6} ${-w * 0.56} ${leg * 0.3} ${-w * 0.4} -6 Z`;
      shape(ctx, all, coat, 0);
      inside(ctx, all, () => {
        folds(
          ctx,
          `M${-w * 0.26} 4 C${-w * 0.34} ${leg * 0.5} ${-w * 0.5} ${leg * 0.7} ${-w * 0.54} ${leg} M${-w * 0.12} 4 L${-w * 0.24} ${leg}`,
          coatDark,
        );
        shape(
          ctx,
          `M-6 -8 L${w * 0.7} -8 L${w} ${leg * 0.72} Q${w * 0.3} ${leg * 0.82} -10 ${leg * 0.74} Z`,
          '#f6f0dd',
          2,
        );
        folds(
          ctx,
          `M${w * 0.14} 0 L${w * 0.24} ${leg * 0.74} M${w * 0.36} 0 L${w * 0.54} ${leg * 0.74}`,
          CREAM_DARK,
        );
      });
      line(ctx, all, 2.4);
    },
  },
};

const DARK = '#5c1f1a';
function mouth(ctx: Ctx, shows: string): void {
  switch (shows) {
    case 'smile':
      line(ctx, 'M-6 -2 Q1 5 9 -3', 1.9, DARK);
      return;
    case 'frown':
      line(ctx, 'M-5 3 Q1 -3 8 3', 1.9, DARK);
      return;
    case 'grin':
      shape(ctx, 'M-7 -3 Q1 0 10 -4 Q7 8 0 7 Q-6 5 -7 -3 Z', DARK, 1.5, DARK);
      shape(ctx, 'M-5 -2 Q1 1 8 -3 L7 0 Q1 3 -4 1 Z', '#fdf8ea', 0);
      return;
    case 'small':
      line(ctx, 'M-2 0 L5 0', 1.9, DARK);
      return;
    case 'a':
      shape(ctx, 'M-5 -4 Q2 -6 8 -4 Q8 8 1 9 Q-6 7 -5 -4 Z', DARK, 1.5, DARK);
      shape(ctx, 'M-2 5 Q1 3 5 5 Q3 8 1 8 Q-1 8 -2 5 Z', '#c9706a', 0);
      return;
    case 'o':
      shape(ctx, 'M2 -4 a4 5.4 0 1 0 0.1 0 Z', DARK, 1.5, DARK);
      return;
    case 'e':
      shape(ctx, 'M-6 -2 Q1 -4 9 -2 Q7 5 1 5 Q-5 5 -6 -2 Z', DARK, 1.5, DARK);
      shape(ctx, 'M-4 -2 Q1 -3 7 -2 L6 1 L-3 1 Z', '#fdf8ea', 0);
      return;
    default:
      line(ctx, 'M-4 0 Q1 1.6 7 -0.4', 1.9, DARK);
      return;
  }
}

function eyes(ctx: Ctx, shows: string, size: number, colour: string): void {
  for (const [x, w] of [
    [-4, 4.3 * size],
    [11, 3.4 * size],
  ] as const) {
    if (shows === 'shut') {
      line(ctx, `M${x - w} 0 Q${x} 4 ${x + w} 0`, 1.9);
      continue;
    }
    const open = (shows === 'wide' ? 5.6 : shows === 'half' ? 2.8 : 4) * size;
    const all = `M${x - w} 0.6 Q${x} ${-open * 1.5} ${x + w} 0.6 Q${x} ${open * 1.2} ${x - w} 0.6 Z`;
    shape(ctx, all, '#fdf8ea', 0);
    inside(ctx, all, () => {
      shape(ctx, `M${x + 1.1} -3 a2.7 3 0 1 0 0.1 0 Z`, colour, 0);
      shape(ctx, `M${x + 1.2} -1.4 a1.3 1.4 0 1 0 0.1 0 Z`, INK, 0);
    });
    line(ctx, `M${x - w} 0.6 Q${x} ${-open * 1.5} ${x + w} 0.6`, 1.8);
  }
}

/** The far arm and the far leg are a little darker. */
function darker(ctx: Ctx, d: string): void {
  shape(ctx, d, 'rgb(30 20 40 / 24%)', 0);
}

function skinOf(one: Person): DrawBone {
  const { tall, heads, wide, skin, coat, coatDark, boots, cuff = CREAM } = one;
  const head = tall / heads;
  // Arms and legs are drawn as they are on somebody of 280.
  const by = tall / 280;
  const leg = tall * LEGS;
  const high = tall - leg - head * 0.92;
  return (ctx, { id, box }, shows) => {
    ctx.translate(...box.joint);
    const far = id.startsWith('far-');
    const limb = (d: string, colour: string, open?: string) => {
      shape(ctx, d, colour, open ? 0 : 2.2 / by);
      if (far) darker(ctx, d);
      if (open) line(ctx, open, 2.2 / by);
    };
    switch (id.replace(/^(near|far)-/, '')) {
      case 'body':
        one.body(ctx, one, high, tall * wide);
        return;
      case 'skirt':
        one.skirt?.(ctx, one, leg, tall * wide);
        return;
      case 'head':
        ctx.scale(head / 60, head / 60);
        one.head(ctx, one);
        return;
      case 'eyes':
        ctx.scale(head / 60, head / 60);
        eyes(ctx, shows, one.eyes ?? 1, one.eye ?? '#4a3320');
        return;
      case 'mouth':
        ctx.scale(head / 60, head / 60);
        mouth(ctx, shows);
        return;
      case 'brows':
        ctx.scale(head / 60, head / 60);
        line(ctx, 'M-9 1 Q-4 -3 1 -0.6 M7 -0.6 Q11 -3 15 0.6', 2.5, one.brows ?? one.hairDark);
        return;
      case 'arm': {
        ctx.scale(by, by);
        const all =
          'M-12 -8 C-11 -17 11 -17 13 -6 C15 14 14 34 12 50 C8 57 -8 57 -12 50 C-15 34 -15 12 -12 -8 Z';
        limb(all, coat, 'M13 -6 C15 14 14 34 12 50 M-12 50 C-15 34 -15 12 -12 -8 C-10 -16 9 -17 13 -6');
        if (one.arm === 'steel') {
          shape(ctx, 'M-15 -10 C-14 -22 14 -22 16 -8 C18 6 14 14 0 15 C-14 14 -17 4 -15 -10 Z', coat, 2);
          line(ctx, 'M-15 1 Q0 9 16 1 M-13 8 Q0 15 14 8', 1.4, coatDark);
          line(ctx, 'M-8 -13 C-10 -8 -10 -4 -9 0', 2.4, '#e6ebee');
        } else {
          line(ctx, 'M-4 0 C-6 16 -5 30 -7 44', 1.2, coatDark);
          if (one.arm === 'rolled') shape(ctx, 'M-14 38 Q0 43 14 38 L13 54 Q0 60 -13 54 Z', coat, 2);
        }
        return;
      }
      case 'forearm': {
        ctx.scale(by, by);
        const all = 'M-11 -4 C-11 -13 11 -13 11 -4 C13 12 10 24 8 38 L-8 38 C-10 24 -13 12 -11 -4 Z';
        const sides = 'M11 -4 C13 12 10 24 8 38 M-8 38 C-10 24 -13 12 -11 -4';
        if (one.arm === 'rolled') {
          limb(all, skin, sides);
          return;
        }
        limb(all, coat, sides);
        if (one.arm === 'steel') {
          shape(ctx, 'M0 -12 a11 11 0 1 0 0.1 0 Z', coat, 2);
          line(ctx, 'M-5 -4 a5 5 0 0 1 6 -4', 2, '#e6ebee');
          line(ctx, 'M-9 26 Q0 30 9 26', 1.4, coatDark);
          shape(ctx, 'M-9 32 L9 32 L12 44 L-12 44 Z', '#7a5233', 2);
          return;
        }
        shape(ctx, 'M-9 32 L9 32 L9 41 L-9 41 Z', cuff, 1.8);
        return;
      }
      case 'hand':
        ctx.scale(by, by);
        if (shows === 'fist') {
          shape(ctx, 'M-8 0 C-11 8 -10 17 -2 18 C8 19 11 12 10 4 C9 -1 -6 -3 -8 0 Z', skin, 2);
          line(ctx, 'M9 6 L2 7 M9 11 L2 12', 1.3);
          return;
        }
        if (shows === 'point') {
          shape(ctx, 'M-7 -1 C-10 8 -8 15 -3 16 L-3 30 C-2 34 4 34 4 30 L5 15 C10 12 10 4 8 0 Z', skin, 2);
          return;
        }
        shape(ctx, 'M-7 -1 C-10 8 -9 18 -5 24 C-2 28 4 28 6 23 C8 18 9 14 12 15 C15 12 12 4 8 -1 Z', skin, 2);
        line(ctx, 'M-2 25 L-1 16 M3 25 L3 16', 1.2);
        return;
      case 'thigh': {
        ctx.scale(by, by);
        const all = 'M-14 -10 C-10 -16 11 -16 15 -8 C17 18 14 42 12 60 L-11 60 C-14 40 -17 14 -14 -10 Z';
        limb(all, one.legs ?? coat);
        if (one.steelLegs) line(ctx, 'M-8 -4 C-9 14 -8 30 -7 44', 2.6, '#e6ebee');
        return;
      }
      case 'shin': {
        ctx.scale(by, by);
        const all = 'M-11 -4 C-10 -11 10 -11 12 -4 C14 16 10 38 8 62 L-8 62 C-11 40 -14 18 -11 -4 Z';
        limb(all, one.stockings ?? coat);
        if (one.steelLegs) {
          shape(ctx, 'M1 -14 a12 12 0 1 0 0.1 0 Z', coat, 2);
          line(ctx, 'M-4 -6 a6 6 0 0 1 7 -3 M-6 16 C-7 28 -6 38 -5 48', 2.2, '#e6ebee');
        } else shape(ctx, 'M-12 34 L12 34 L10 64 L-10 64 Z', boots, 2);
        return;
      }
      case 'foot': {
        ctx.scale(by, by);
        const sole = 280 * 0.045 + 1;
        limb(
          `M-11 ${one.gown ? -8 : -20} L10 ${one.gown ? -8 : -20} C10 -8 17 -5 27 -2 C34 1 35 ${sole - 4} 33 ${sole} L-12 ${sole} C-14 4 -10 -8 -11 ${one.gown ? -8 : -20} Z`,
          boots,
        );
        if (one.steelLegs) {
          line(ctx, 'M8 -5 q4 6 2 16 M17 -4 q4 6 2 14', 1.4, coatDark);
          return;
        }
        line(ctx, `M-12 ${sole - 4} L33 ${sole - 4}`, 1.4, '#c9b48a');
        return;
      }
    }
  };
}

const bodyOf = ({ tall, heads, wide, gown }: Person): Body => {
  const { sides: _, ...side } = eachBone(person({ tall, heads, wide, gown, legs: LEGS }), (bone) => ({
    ...bone,
    room: 46,
  }));
  return side;
};

export const peopleBodies: Record<string, Body> = Object.fromEntries(
  Object.entries(PEOPLE).map(([name, one]) => [name, bodyOf(one)]),
);
export const peopleSkins: Record<string, DrawBone> = Object.fromEntries(
  Object.entries(PEOPLE).map(([name, one]) => [name, skinOf(one)]),
);
