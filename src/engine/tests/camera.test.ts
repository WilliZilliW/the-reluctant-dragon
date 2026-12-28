import { describe, expect, it } from 'vitest';
import { Camera } from '../view/camera';

/** A camera whose movements are over at once. `still` is the setting of the player. */
function made(still = false) {
  const camera = new Camera(
    async (_, step) => step(1),
    () => still,
  );
  const wait = (ms: number) => {
    for (let gone = 0; gone < ms; gone += 16) camera.step(16);
  };
  return { camera, wait };
}

describe('the camera', () => {
  it('does nothing in a place of the ordinary size', () => {
    const { camera, wait } = made();
    camera.target = () => ({ x: 1800, y: 900 });
    camera.cut();
    wait(2000);
    expect(camera.box).toEqual({ x: 0, y: 0, w: 1920, h: 1080 });
    expect(camera.still).toBe(true);
  });

  it('follows somebody in a wide place, and stays inside it', () => {
    const { camera, wait } = made();
    const at = { x: 500, y: 900 };
    camera.world = { w: 4000, h: 1080 };
    camera.target = () => at;
    camera.cut();
    expect(camera.box.x).toBe(0);
    at.x = 2000;
    wait(200);
    expect(camera.box.x).toBeGreaterThan(100);
    expect(camera.box.x).toBeLessThan(700);
    wait(4000);
    // A tenth of what is seen lies between the hero and the middle.
    expect(camera.box.x).toBeCloseTo(2000 - 192 - 960);
    at.x = 1700;
    wait(1000);
    expect(camera.box.x).toBeCloseTo(848);
    at.x = 3990;
    wait(4000);
    expect(camera.box.x).toBe(2080);
  });

  it('follows upwards in a high place', () => {
    const { camera } = made();
    const at = { x: 960, y: 1900 };
    camera.world = { w: 1920, h: 2160 };
    camera.target = () => at;
    camera.cut();
    expect(camera.box.y).toBe(1080);
    at.y = 300;
    camera.cut();
    expect(camera.box.y).toBe(0);
  });

  it('looks where a show wants, and comes back', async () => {
    const { camera, wait } = made();
    camera.world = { w: 4000, h: 1080 };
    camera.target = () => ({ x: 960, y: 900 });
    camera.cut();
    await camera.look({ x: 3000, y: 500, zoom: 2 }, 500);
    wait(1000);
    expect(camera.box).toEqual({ x: 2520, y: 230, w: 960, h: 540 });
    await camera.release(500);
    expect(camera.box).toEqual({ x: 0, y: 0, w: 1920, h: 1080 });
  });

  it('goes to the edge with the pointer when nobody is followed', () => {
    const { camera, wait } = made();
    camera.world = { w: 3000, h: 1080 };
    camera.cut();
    camera.pointer = 0.5;
    wait(1000);
    expect(camera.box.x).toBe(0);
    camera.pointer = 0.99;
    wait(3000);
    expect(camera.box.x).toBe(1080);
    camera.pointer = undefined;
    wait(1000);
    expect(camera.box.x).toBe(1080);
  });

  it('shows what the keyboard has gone to, and only for that time', () => {
    const { camera, wait } = made();
    camera.world = { w: 4000, h: 1080 };
    camera.target = () => ({ x: 700, y: 900 });
    camera.cut();
    camera.glance({ x: 1000, y: 500 });
    wait(3000);
    expect(camera.box.x).toBe(0);
    camera.glance({ x: 3000, y: 500 });
    wait(4000);
    const { x, w } = camera.box;
    expect(3000).toBeLessThan(x + w);
    camera.glance();
    wait(4000);
    expect(camera.box.x).toBeLessThan(200);
  });

  it('is where it should be at once, and never shakes, in a still picture', () => {
    const { camera } = made(true);
    const at = { x: 900, y: 900 };
    camera.world = { w: 4000, h: 1080 };
    camera.target = () => at;
    camera.cut();
    at.x = 3000;
    camera.step(16);
    expect(camera.box.x).toBeCloseTo(3000 - 192 - 960);
    camera.shake(20, 1000);
    expect(camera.jolt).toEqual([0, 0]);
  });
});
