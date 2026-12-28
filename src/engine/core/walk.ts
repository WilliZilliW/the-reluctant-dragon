/** Where somebody can walk in a room, and how. Plain geometry in stage units, no screen. */

import type { Area } from './types';

export interface Spot {
  x: number;
  y: number;
}

export type Corner = [number, number];

export interface Floor {
  /** The outline of the ground on which feet can be. */
  area: Corner[];
  /** Things standing on it that have to be walked around. */
  blocks?: Corner[][];
  /** How large a figure is at two heights of the picture. Between and beyond them the size follows evenly. */
  far?: { y: number; scale: number };
  near?: { y: number; scale: number };
  /** Light that colours whoever stands in it. */
  lights?: { area: Corner[]; tint: number }[];
  /** The colour that the light of the room gives to everybody. White without this. */
  tint?: number;
}

/** How far a path stays from a corner, so that it never runs along the very edge. */
const ROOM = 3;

export function scaleAt(floor: Floor | undefined, y: number): number {
  const { far, near } = floor ?? {};
  if (!far || !near) return near?.scale ?? far?.scale ?? 1;
  if (near.y === far.y) return near.scale;
  const scale = far.scale + ((y - far.y) / (near.y - far.y)) * (near.scale - far.scale);
  return Math.max(scale, 0.05);
}

export function onFloor(floor: Floor, spot: Spot): boolean {
  return inside(floor.area, spot) && !(floor.blocks ?? []).some((block) => inside(block, spot));
}

/** The place on the floor that is closest to a spot. */
export function nearest(floor: Floor, spot: Spot): Spot {
  if (onFloor(floor, spot)) return { x: spot.x, y: spot.y };
  let best: Spot | undefined;
  let shortest = Number.POSITIVE_INFINITY;
  for (const [a, b] of edges(floor)) {
    const on = closestOn(a, b, spot);
    // The edge itself belongs to nobody, so a step is taken to the side on which the floor is.
    const beside = besides(a, b, on).filter((place) => onFloor(floor, place));
    for (const place of beside.length > 0 ? beside : besideAll(on).filter((at) => onFloor(floor, at))) {
      const far = distance(place, spot);
      if (far < shortest) {
        best = place;
        shortest = far;
      }
    }
  }
  return best ?? { x: spot.x, y: spot.y };
}

/**
 * The way from one place to another without crossing an edge. The first place is left out, the last one is the place
 * on the floor that is closest to the goal. If there is no way, the path goes straight there, because a game
 * must never stop at a drawing mistake.
 */
export function pathOn(floor: Floor, from: Spot, to: Spot): Spot[] {
  const end = nearest(floor, to);
  return wayOn(floor, nearest(floor, from), end) ?? [end];
}

function wayOn(floor: Floor, start: Spot, end: Spot): Spot[] | undefined {
  if (sees(floor, start, end)) return [end];
  const spots = [start, end, ...corners(floor)];
  const lengths = spots.map(() => Number.POSITIVE_INFINITY);
  const before = spots.map(() => -1);
  const open = new Set(spots.keys());
  lengths[0] = 0;
  while (open.size > 0) {
    const next = [...open].reduce((a, b) => ((lengths[b] as number) < (lengths[a] as number) ? b : a));
    open.delete(next);
    if (next === 1 || lengths[next] === Number.POSITIVE_INFINITY) break;
    for (const other of open) {
      const length = (lengths[next] as number) + distance(spots[next] as Spot, spots[other] as Spot);
      if (length < (lengths[other] as number) && sees(floor, spots[next] as Spot, spots[other] as Spot)) {
        lengths[other] = length;
        before[other] = next;
      }
    }
  }
  if (before[1] === -1) return undefined;
  const path: Spot[] = [];
  for (let at = 1; at > 0; at = before[at] as number) path.unshift(spots[at] as Spot);
  return path;
}

/** Places along a path, close to each other, for finding out what somebody walks over. */
export function alongAll(from: Spot, path: Spot[], every = 12): Spot[] {
  const length = lengthOf(from, path);
  const steps = Math.max(Math.ceil(length / every), 1);
  return Array.from({ length: steps }, (_, i) => {
    const { x, y } = alongPath(from, path, ((i + 1) / steps) * length);
    return { x, y };
  });
}

export const distance = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

export function lengthOf(from: Spot, path: Spot[]): number {
  return path.reduce((sum, spot, i) => sum + distance(i === 0 ? from : (path[i - 1] as Spot), spot), 0);
}

/** Where somebody is after walking so far along a path. */
export function alongPath(from: Spot, path: Spot[], walked: number): Spot & { dx: number; dy: number } {
  let left = walked;
  let at = from;
  for (const next of path) {
    const step = distance(at, next);
    if (left < step) {
      const part = left / step;
      const [dx, dy] = [next.x - at.x, next.y - at.y];
      return { x: at.x + dx * part, y: at.y + dy * part, dx, dy };
    }
    left -= step;
    at = next;
  }
  return { x: at.x, y: at.y, dx: 0, dy: 0 };
}

/** The ground that somebody takes up, as a thing to walk around. Seen from above it is flat. */
export function around(at: Spot, half: number): Corner[] {
  const deep = half * 0.4;
  return [
    [at.x - half, at.y],
    [at.x - half * 0.6, at.y - deep],
    [at.x + half * 0.6, at.y - deep],
    [at.x + half, at.y],
    [at.x + half * 0.6, at.y + deep],
    [at.x - half * 0.6, at.y + deep],
  ];
}

/** Whether there is a way that crosses no edge. */
export function reaches(floor: Floor, from: Spot, to: Spot): boolean {
  const end = pathOn(floor, from, to).at(-1);
  return end !== undefined && wayOn(floor, nearest(floor, from), end) !== undefined;
}

/** Whether a spot is on an area of a hotspot or a region. */
export const within = (area: Area, spot: Spot): boolean =>
  'points' in area
    ? inside(area.points, spot)
    : spot.x >= area.x && spot.x <= area.x + area.w && spot.y >= area.y && spot.y <= area.y + area.h;

export function inside(shape: Corner[], { x, y }: Spot): boolean {
  let within = false;
  for (const [[ax, ay], [bx, by]] of sides(shape))
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) within = !within;
  return within;
}

function sides(shape: Corner[]): [Corner, Corner][] {
  return shape.map((corner, i) => [corner, shape[(i + 1) % shape.length] as Corner]);
}

function edges(floor: Floor): [Corner, Corner][] {
  return [floor.area, ...(floor.blocks ?? [])].flatMap(sides);
}

function closestOn([ax, ay]: Corner, [bx, by]: Corner, { x, y }: Spot): Spot {
  const [dx, dy] = [bx - ax, by - ay];
  const part = Math.min(Math.max(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0), 1);
  return { x: ax + dx * part, y: ay + dy * part };
}

function besides([ax, ay]: Corner, [bx, by]: Corner, { x, y }: Spot): Spot[] {
  const length = Math.hypot(bx - ax, by - ay) || 1;
  const [nx, ny] = [(-(by - ay) / length) * ROOM, ((bx - ax) / length) * ROOM];
  return [
    { x: x + nx, y: y + ny },
    { x: x - nx, y: y - ny },
  ];
}

function besideAll({ x, y }: Spot): Spot[] {
  return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
    x: x + Math.cos((i * Math.PI) / 4) * ROOM,
    y: y + Math.sin((i * Math.PI) / 4) * ROOM,
  }));
}

/** Places beside the corners at which a path may have to turn. */
function corners(floor: Floor): Spot[] {
  return [floor.area, ...(floor.blocks ?? [])]
    .flat()
    .flatMap(([x, y]) => besideAll({ x, y }).filter((spot) => onFloor(floor, spot)));
}

function sees(floor: Floor, a: Spot, b: Spot): boolean {
  if (edges(floor).some(([c, d]) => cross(a, b, c, d))) return false;
  return onFloor(floor, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
}

function cross(a: Spot, b: Spot, [cx, cy]: Corner, [dx, dy]: Corner): boolean {
  const side = (px: number, py: number, qx: number, qy: number, rx: number, ry: number) =>
    Math.sign((qx - px) * (ry - py) - (qy - py) * (rx - px));
  return (
    side(a.x, a.y, b.x, b.y, cx, cy) !== side(a.x, a.y, b.x, b.y, dx, dy) &&
    side(cx, cy, dx, dy, a.x, a.y) !== side(cx, cy, dx, dy, b.x, b.y)
  );
}
