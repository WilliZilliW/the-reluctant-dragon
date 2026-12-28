import type { Line } from './types';

/** A line that must not be taken for one more reply to a click. For lists of varied replies; elsewhere `turn.tell`. */
export const apart = (text: string): Line => ({ text, apart: true });
