/** A colour as the eye tells colours apart: how light it is (0 to 100), from green to red, and from blue to yellow. */
export type Lab = [light: number, red: number, yellow: number];

const straight = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const curved = (c: number): number => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const root = (t: number): number => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
const cube = (t: number): number => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);

/** The 256 steps of a screen, worked out once: a painting has a million points, and each of them is asked for its colour. */
const STRAIGHT = Float64Array.from({ length: 256 }, (_, c) => straight(c / 255));
const straightOf = (c: number): number => STRAIGHT[c] ?? straight(c / 255);

/** Out of red, green and blue, 0 to 255. The formulas are those of CIE 1976 with the white of a screen, D65. */
export function toLab(r: number, g: number, b: number): Lab {
  const [x, y, z] = [straightOf(r), straightOf(g), straightOf(b)];
  const fx = root((0.4124564 * x + 0.3575761 * y + 0.1804375 * z) / 0.95047);
  const fy = root(0.2126729 * x + 0.7151522 * y + 0.072175 * z);
  const fz = root((0.0193339 * x + 0.119192 * y + 0.9503041 * z) / 1.08883);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

export function fromLab([light, red, yellow]: Lab): [r: number, g: number, b: number] {
  const fy = (light + 16) / 116;
  const [x, y, z] = [cube(fy + red / 500) * 0.95047, cube(fy), cube(fy - yellow / 200) * 1.08883];
  return [
    3.2404542 * x - 1.5371385 * y - 0.4985314 * z,
    -0.969266 * x + 1.8760108 * y + 0.041556 * z,
    0.0556434 * x - 0.2040259 * y + 1.0572252 * z,
  ].map((c) => Math.round(Math.min(Math.max(curved(Math.max(c, 0)), 0), 1) * 255)) as [
    number,
    number,
    number,
  ];
}

/** How different two colours look. About 2 is just seen side by side, 10 at a glance, and 50 is another colour. */
export function apartFrom(a: Lab, b: Lab): number {
  // Much faster than Math.hypot, which looks out for numbers that no colour has.
  const [x, y, z] = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  return Math.sqrt(x * x + y * y + z * z);
}
