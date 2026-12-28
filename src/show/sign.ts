import type { Paint } from '../engine/view/look';

/** The linen between the inn and the stable, on the last night. */
const LINEN = { x: 1236, y: 92, w: 440, h: 112 };

/** What the innkeeper has written on it. He was in a hurry, and nobody dared to say anything. */
const WORDS = 'HERE LAYS THE DRAGON\nWHAT WAS SLAYED.';
export const SIGN = [WORDS];

const FONT = 'Georgia, "Times New Roman", "DejaVu Serif", serif';

/** Letters by a hand that has other work: each one a little askew, and the last ones smaller than the first. */
export const letters =
  (say: (text: string) => string): Paint =>
  (ctx) => {
    const lines = say(WORDS).split('\n');
    const high = Math.min(44, LINEN.h / (lines.length + 0.5));
    ctx.textBaseline = 'alphabetic';
    lines.forEach((line, row) => {
      const sizeOf = (at: number) => high * (1.04 - (0.16 * at) / Math.max(1, line.length));
      const wide = [...line].map((letter, at) => {
        ctx.font = `bold ${sizeOf(at)}px ${FONT}`;
        return ctx.measureText(letter).width + 1.5;
      });
      const all = wide.reduce((sum, one) => sum + one, 0);
      const by = Math.min(1, (LINEN.w - 46) / all);
      let x = LINEN.x + (LINEN.w - all * by) / 2;
      [...line].forEach((letter, at) => {
        // The linen hangs in waves, and the letters go with it.
        const y =
          LINEN.y + (LINEN.h * (row + 0.86)) / lines.length + Math.sin(x / 62) * 3 + Math.sin(at * 2.4) * 1.6;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(at * 5.1 + row) * 0.05);
        ctx.scale(by, 1);
        ctx.font = `bold ${sizeOf(at)}px ${FONT}`;
        ctx.globalAlpha = 0.84 + 0.12 * Math.sin(at * 3.7);
        ctx.fillStyle = '#7d2a20';
        ctx.fillText(letter, 0, 0);
        ctx.restore();
        x += (wide[at] ?? 0) * by;
      });
    });
  };
