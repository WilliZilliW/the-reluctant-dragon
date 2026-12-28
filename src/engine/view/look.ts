import type { Layer } from './layers';

/** Draws something on a 1920 x 1080 canvas. An image, a crop of one, or shapes. */
export type Paint = (ctx: CanvasRenderingContext2D) => void;

/**
 * One picture, split into passes. A pass holds the light of one source, so that each source can
 * flicker on its own. A look decides which passes there are and how they are mixed.
 */
export interface Picture {
  /** Pictures with the same key are identical and are not drawn again. */
  key: string;
  passes: Record<string, Paint[]>;
  /** What stands in front of the picture. Figures can go behind these. */
  layers?: Layer[];
  /** A place that is wider or higher than the stage. The camera follows the hero, or the pointer if there is none. */
  size?: { w: number; h: number };
  /** Only a drawing for whoever paints, or with one in it. The play-through tells about these. */
  unpainted?: boolean;
}

export type UniformValue = number | number[];

export interface Look {
  id: string;
  name: string;
  passes: string[];
  /**
   * GLSL that defines `vec3 look(vec2 uv)`. Samplers `uPass0`, `uPass1` ... follow `passes`, then
   * `uExtra0` ... follow `extras`. `uTime` and `uPan` are always there,
   * and `uCalm`, which is 1 when the player wants no movement that is not part of the story. `STAGE` is the size of the
   * picture. `uv` goes over the whole of it, from the left and from below, also when it is wider than what is seen, and
   * `uSeen` tells which part that is: left, bottom, width and height. For something that belongs to the screen, like
   * darker corners, use `(uv - uSeen.xy) / uSeen.zw`.
   */
  fragment: string;
  extras?: HTMLCanvasElement[] | (() => HTMLCanvasElement[]);
  /**
   * How far the nearest layers and figures move when the player looks around, in stage units. The picture behind them
   * moves only if the look itself does that with `uPan`.
   */
  lean?: [number, number];
  /** Drawings of large square pixels stay sharp when they are made larger, instead of soft. */
  pixels?: boolean;
  uniforms: (seconds: number) => Record<string, UniformValue>;
}

/** How far what is close moves, if a look says nothing. */
export const LEAN: [number, number] = [12, 5];
/** Above this part of the height a picture has walls and sky, and no ground to stand on. */
const HORIZON = 0.55;

/** Shows the passes simply added together. */
export function plainLook(passes: string[] = ['picture']): Look {
  return {
    id: 'plain',
    name: 'Plain',
    passes,
    fragment: `vec3 look(vec2 uv) { return ${passes
      .map((_, i) => `texture2D(uPass${i}, uv).rgb`)
      .join(' + ')}; }`,
    uniforms: () => ({}),
  };
}

/**
 * A finished picture whose ground goes with the feet of whoever stands on it when the player looks around. Otherwise they
 * would slide about on it. What is above the ground moves as one, so that no wall bends.
 */
export function groundedLook([x, y]: [number, number] = LEAN): Look {
  return {
    ...plainLook(),
    lean: [x, y],
    // Beyond the edge the picture is seen as in a mirror. It is only a few units.
    fragment: `vec3 look(vec2 uv) {
      vec2 at = uv + uPan * vec2(${x.toFixed(2)}, ${(-y).toFixed(2)}) * max(1.0 - uv.y, ${HORIZON}) / STAGE;
      return texture2D(uPass0, 1.0 - abs(1.0 - abs(at))).rgb;
    }`,
  };
}
