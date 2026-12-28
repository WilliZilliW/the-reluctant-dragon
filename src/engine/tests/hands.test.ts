import { expect, it } from 'vitest';
import { namesOf, Presses, stick } from '../view/pad';
import { type Direction, nextIn, type Place, type Point } from '../view/steer';

const at = (x: number, y: number, w = 100, h = 100): Place => ({ x, y, w, h });

it('the arrows go to the nearest thing ahead, not to a nearer one at the side', () => {
  const places = [at(300, 100, 9, 9), at(130, 260, 9, 9), at(0, 100, 9, 9), at(100, 0, 9, 9)];
  const from = at(100, 100, 9, 9);
  expect((['right', 'down', 'left', 'up'] as Direction[]).map((d) => nextIn(d, from, places))).toEqual([
    0, 1, 2, 3,
  ]);
  expect(nextIn('right', at(300, 100, 9, 9), places)).toBeUndefined();
});

it('the arrows lead from everywhere to everywhere', () => {
  // Places as in a real picture: a crowd, some alone in the corners, and a bar at the bottom.
  const sets = [
    [at(200, 300), at(260, 320), at(900, 200), at(1700, 500), at(960, 1000), at(60, 1020), at(1860, 1020)],
    Array.from({ length: 24 }, (_, i) => at((i * 733) % 1900, (i * 419) % 1060)),
    [at(100, 100), at(100, 1000), at(1800, 100), at(1800, 1000)],
    Array.from({ length: 8 }, (_, i) => at(60 + i * 110, 1020)).concat(at(1200, 200)),
  ];
  for (const places of sets)
    for (const [start] of places.entries()) {
      const seen = new Set([start]);
      for (const i of seen) {
        const others = places.map((place, j) => ({ place, j })).filter(({ j }) => j !== i);
        for (const direction of ['left', 'right', 'up', 'down'] as Direction[]) {
          const next = nextIn(
            direction,
            places[i] as Place,
            others.map(({ place }) => place),
          );
          if (next !== undefined) seen.add((others[next] as { j: number }).j);
        }
      }
      expect(seen.size, `from ${start}`).toBe(places.length);
    }
});

it('a wide thing below is reached from both of its ends', () => {
  const [left, right, wide, far] = [at(100, 100), at(900, 100), at(500, 220, 1000, 40), at(100, 600)];
  expect(nextIn('down', left, [far, right, wide])).toBe(2);
  expect(nextIn('down', right, [far, left, wide])).toBe(2);
  expect(nextIn('up', wide, [left, right, far])).toBe(0);
});

it('a button is pressed once, and a direction again and again while it is held', () => {
  const presses = new Presses();
  const times = (name: 'does' | 'down', ms: number) => {
    let count = 0;
    for (let t = 0; t < ms; t += 16) count += presses.step(new Set([name]), 16).length;
    presses.step(new Set(), 16);
    return count;
  };
  expect(times('does', 2000)).toBe(1);
  expect(times('down', 300)).toBe(1);
  // The first at once, the second after 420 ms, and then every 150 ms.
  expect(times('down', 1000)).toBe(5);
});

it('a stick rests in the middle, and points as strongly as it is pushed', () => {
  expect(stick(0.1, -0.2)).toBeUndefined();
  expect(stick(1, 0)).toEqual({ x: 1, y: 0 });
  const half = stick(0, 0.6) as Point;
  expect(half.x).toBe(0);
  expect(half.y).toBeCloseTo(0.46, 1);
  const corner = stick(0.9, 0.9) as Point;
  expect(Math.hypot(corner.x, corner.y)).toBeCloseTo(1);
});

it('the buttons are called what is written on them', () => {
  expect(namesOf('Xbox 360 Controller (STANDARD GAMEPAD)').does).toBe('A');
  expect(namesOf('DualSense Wireless Controller (Vendor: 054c Product: 0ce6)').does).toBe('✕');
  expect(namesOf('Pro Controller (Vendor: 057e Product: 2009)').does).toBe('B');
});
