/** A colour that is darker, or lighter with a number above 1. */
export function shade(colour: string, by: number): string {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => Number.parseInt(colour.slice(i, i + 2), 16));
  const one = (n: number) => Math.round(Math.min(255, by > 1 ? n + (255 - n) * (by - 1) : n * by));
  return `#${[r, g, b].map((n) => one(n).toString(16).padStart(2, '0')).join('')}`;
}
