import { shade } from './shade';

/** Always the same number for the same name, 0 to 1. */
export function chance(name: string, turn = 0): number {
  let n = 2166136261 + turn * 7919;
  for (const letter of name) n = Math.imul(n ^ (letter.codePointAt(0) ?? 0), 16777619);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
}

/** A colour in the form that everything else here counts with. */
export function colour(hue: number, strong: number, light: number): string {
  const part = (n: number) => {
    const k = (n + hue * 12) % 12;
    const value = light - strong * Math.min(light, 1 - light) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${part(0)}${part(8)}${part(4)}`;
}

/** A card with the first letters of the name, for a carried thing. */
export function draftIcon(id: string, name: string): string {
  const words = name.split(/[\s'’-]+/).filter(Boolean);
  const letters =
    words.length > 1
      ? words
          .slice(-2)
          .map((word) => word[0])
          .join('')
      : name.slice(0, 2);
  const paper = colour(chance(id), 0.34, 0.6);
  const safe = letters.replace(/[&<>"']/g, (one) => `&#${one.charCodeAt(0)};`);
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect x="8" y="8" width="64" height="64" rx="12" fill="${paper}" stroke="${shade(paper, 0.6)}" stroke-width="4"/><path d="M14 20q0-6 6-6h40q6 0 6 6z" fill="#fff" fill-opacity=".25"/><text x="40" y="53" font-family="system-ui,sans-serif" font-size="34" font-weight="700" text-anchor="middle" fill="#26221c">${safe}</text></svg>`,
  )}`;
}
