/**
 * A text where *this* is said with more weight. Gives the pieces in order, every other one with weight, beginning with
 * one without. A star that has no partner, or a space on the inside, is only a star.
 */
export const emphasis = (text: string): string[] => text.split(/\*([^*\s](?:[^*]*[^*\s])?)\*/);
