import { describe, expect, it } from 'vitest';
import {
  alongAll,
  alongPath,
  around,
  type Floor,
  inside,
  lengthOf,
  nearest,
  onFloor,
  pathOn,
  reaches,
  scaleAt,
  within,
} from '../core/walk';

/** A wide floor with a pillar in the middle and a corner cut out of it. */
const floor: Floor = {
  area: [
    [0, 600],
    [1000, 600],
    [1000, 800],
    [1900, 800],
    [1900, 1000],
    [0, 1000],
  ],
  blocks: [
    [
      [400, 700],
      [600, 700],
      [600, 900],
      [400, 900],
    ],
  ],
  far: { y: 600, scale: 0.5 },
  near: { y: 1000, scale: 1 },
};

/** Every place on the way, close together. */
function walked(from: { x: number; y: number }, path: { x: number; y: number }[]) {
  const length = lengthOf(from, path);
  return Array.from({ length: 200 }, (_, i) => alongPath(from, path, (length * i) / 199));
}

describe('walking', () => {
  it('goes straight when nothing is in the way', () => {
    expect(pathOn(floor, { x: 100, y: 650 }, { x: 300, y: 950 })).toEqual([{ x: 300, y: 950 }]);
  });

  it.each([
    ['around a thing', { x: 200, y: 800 }, { x: 800, y: 800 }],
    ['around a corner', { x: 900, y: 620 }, { x: 1800, y: 820 }],
    ['around both', { x: 100, y: 800 }, { x: 1890, y: 810 }],
  ])('goes %s and never leaves the floor', (_, from, to) => {
    const path = pathOn(floor, from, to);
    expect(path.length).toBeGreaterThan(1);
    expect(path.at(-1)).toEqual(to);
    expect(walked(from, path).filter((spot) => !onFloor(floor, spot))).toEqual([]);
    // No long way round either.
    expect(lengthOf(from, path)).toBeLessThan(Math.hypot(to.x - from.x, to.y - from.y) * 1.25);
  });

  it('goes as far as it can when the goal is not on the floor', () => {
    const [end] = pathOn(floor, { x: 100, y: 650 }, { x: 150, y: 200 });
    expect(end?.x).toBeCloseTo(150, 0);
    expect(end?.y).toBeGreaterThan(600);
    expect(end?.y).toBeLessThan(605);
    const inPillar = nearest(floor, { x: 410, y: 800 });
    expect(onFloor(floor, inPillar)).toBe(true);
    expect(inPillar.x).toBeLessThan(400);
  });

  it('still arrives when there is no way', () => {
    const halves: Floor = {
      area: floor.area,
      blocks: [
        [
          [700, 500],
          [750, 500],
          [750, 1100],
          [700, 1100],
        ],
      ],
    };
    expect(pathOn(halves, { x: 100, y: 950 }, { x: 900, y: 950 })).toEqual([{ x: 900, y: 950 }]);
  });

  it('says which way the feet go', () => {
    expect(alongPath({ x: 100, y: 0 }, [{ x: 0, y: 0 }], 50)).toEqual({ x: 50, y: 0, dx: -100, dy: 0 });
    expect(alongPath({ x: 100, y: 0 }, [{ x: 0, y: 0 }], 500)).toEqual({ x: 0, y: 0, dx: 0, dy: 0 });
  });

  it('makes figures smaller further away', () => {
    expect([600, 800, 1000].map((y) => scaleAt(floor, y))).toEqual([0.5, 0.75, 1]);
    expect(scaleAt(undefined, 700)).toBe(1);
    expect(scaleAt({ area: [], near: { y: 900, scale: 0.8 } }, 100)).toBe(0.8);
  });
});

describe('somebody in the way', () => {
  const at = { x: 1200, y: 900 };
  const with_ = { ...floor, blocks: [...(floor.blocks ?? []), around(at, 60)] };

  it('is walked around', () => {
    const [from, to] = [
      { x: 900, y: 900 },
      { x: 1700, y: 900 },
    ];
    expect(reaches(with_, from, to)).toBe(true);
    expect(walked(from, pathOn(with_, from, to)).some((spot) => inside(around(at, 58), spot))).toBe(false);
  });

  it('can close a way, which is told', () => {
    const wide = { ...floor, blocks: [around(at, 400)] };
    expect(reaches(wide, { x: 700, y: 950 }, { x: 1800, y: 900 })).toBe(false);
  });
});

it('gives places along a path for finding out what is walked over', () => {
  const spots = alongAll(
    { x: 0, y: 0 },
    [
      { x: 100, y: 0 },
      { x: 100, y: 50 },
    ],
    10,
  );
  expect(spots).toHaveLength(15);
  expect(spots.at(-1)).toEqual({ x: 100, y: 50 });
  expect(spots.filter((spot) => within({ x: 90, y: 0, w: 20, h: 20 }, spot)).length).toBe(4);
});
