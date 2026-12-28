import { STAGE_HEIGHT, STAGE_WIDTH } from './stage-size';

/** Where the camera looks. What is left out stays as it is. */
export interface Shot {
  /** The middle of what is seen, in units of the picture. */
  x?: number;
  y?: number;
  /** 1 shows a whole stage, 2 half of its width. */
  zoom?: number;
}

/** Milliseconds in which two thirds of the way to somebody has been gone. */
const EASE = 320;
/** The hero can move so far from the middle before the camera follows, as a part of the width that is seen. */
const STILL = 0.1;
/** With the pointer this near an edge, a wide picture moves that way. A part of the width. */
const EDGE = 0.12;
/** Units in a second for that, at the very edge. */
const PUSH = 1100;

/** What part of the picture is seen. In a picture of the ordinary size it does nothing until something comes nearer. */
export class Camera {
  /** The size of the picture. */
  world = { w: STAGE_WIDTH, h: STAGE_HEIGHT };
  /** Who is followed: gives a place, or nothing. */
  target?: () => { x: number; y: number } | undefined;
  /** What the state of the game wants: from where it looks, and how near. */
  wish?: Shot;
  /** The place of the pointer in the picture frame, 0 to 1 across. Moves a wide picture in which nobody is followed. */
  pointer?: number;
  private x = STAGE_WIDTH / 2;
  private y = STAGE_HEIGHT / 2;
  private zoom = 1;
  /** Something is being shown, and nobody is followed. */
  held = false;
  private glanced?: { x: number; y: number };
  private shaking = 0;
  private shakes = 0;
  private strength = 0;
  private seconds = 0;

  constructor(
    private readonly tween: (ms: number, step: (t: number) => void) => Promise<void>,
    private readonly calm: () => boolean,
  ) {}

  /** The part of the picture that is seen. */
  get box(): { x: number; y: number; w: number; h: number } {
    const [w, h] = [STAGE_WIDTH / this.zoom, STAGE_HEIGHT / this.zoom];
    return { x: this.x - w / 2, y: this.y - h / 2, w, h };
  }

  get nearness(): number {
    return this.zoom;
  }

  /** The whole ordinary picture is seen, as if there were no camera. */
  get still(): boolean {
    const { x, y } = this.box;
    return this.zoom === 1 && Math.abs(x) < 0.01 && Math.abs(y) < 0.01 && this.shaking <= 0;
  }

  /** How far the picture is thrown about now, in units. */
  get jolt(): [number, number] {
    if (this.shaking <= 0) return [0, 0];
    const left = this.strength * (this.shaking / this.shakes);
    return [Math.sin(this.seconds * 61) * left, Math.sin(this.seconds * 47 + 1) * left * 0.7];
  }

  /** Looks at a place, or comes nearer, and stays there until `release`. In a still picture it is there at once. */
  look(shot: Shot, ms: number): Promise<void> {
    this.held = true;
    return this.go(shot, ms);
  }

  /** Goes back to following somebody. */
  async release(ms: number): Promise<void> {
    const there = { ...this.follows(true), zoom: this.wish?.zoom ?? 1 };
    const way = this.ways + 1;
    await this.go(there, ms);
    if (way === this.ways) this.held = false;
  }

  /** Shakes the picture, less and less. A still picture is not shaken. */
  shake(strength: number, ms: number): void {
    if (this.calm()) return;
    this.strength = strength;
    this.shakes = ms;
    this.shaking = ms;
  }

  /** Is where it should be at once, in a new place. */
  cut(): void {
    this.ways++;
    this.going = false;
    this.held = false;
    this.glanced = undefined;
    this.zoom = this.wish?.zoom ?? 1;
    const { x, y } = this.follows(true);
    [this.x, this.y] = this.within(x, y, this.zoom);
  }

  /**
   * Looks at a place that is out of sight for as long as somebody who goes from thing to thing with the keyboard is
   * there. Without a place it goes back to the hero.
   */
  glance(at?: { x: number; y: number }): void {
    if (!at) {
      this.glanced = undefined;
      return;
    }
    const { w, h } = this.box;
    const into = (is: number, wanted: number, half: number) =>
      is + Math.min(wanted - is + half, 0) + Math.max(wanted - is - half, 0);
    this.glanced = {
      x: into(this.x, at.x, w * (0.5 - EDGE)),
      y: into(this.y, at.y, h * (0.5 - EDGE)),
    };
  }

  step(ms: number): void {
    this.seconds += ms / 1000;
    this.shaking = Math.max(this.shaking - ms, 0);
    if (this.held || this.going) return;
    const zoom = this.wish?.zoom ?? 1;
    const ease = this.calm() ? 1 : 1 - Math.exp(-ms / EASE);
    if (Math.abs(zoom - this.zoom) < 0.002) this.zoom = zoom;
    else this.zoom += (zoom - this.zoom) * ease;
    const { x, y } = this.follows(false, ms);
    const [toX, toY] = this.within(x, y, this.zoom);
    this.x = Math.abs(toX - this.x) < 0.3 ? toX : this.x + (toX - this.x) * ease;
    this.y = Math.abs(toY - this.y) < 0.3 ? toY : this.y + (toY - this.y) * ease;
  }

  private going = false;
  /** Only the last way counts. One that nobody waited for may still be on. */
  private ways = 0;

  private async go({ x = this.x, y = this.y, zoom = this.zoom }: Shot, ms: number): Promise<void> {
    const from = { x: this.x, y: this.y, zoom: this.zoom };
    const [toX, toY] = this.within(x, y, zoom);
    const way = ++this.ways;
    this.going = true;
    await this.tween(this.calm() ? 0 : ms, (t) => {
      if (way !== this.ways) return;
      const part = t * t * (3 - 2 * t);
      this.zoom = from.zoom + (zoom - from.zoom) * part;
      const wanted = [from.x + (toX - from.x) * part, from.y + (toY - from.y) * part] as const;
      [this.x, this.y] = this.within(...wanted, this.zoom);
    });
    if (way === this.ways) this.going = false;
  }

  /** What it would look at by itself. In the middle of the stage, if there is nothing to follow. */
  private follows(exactly: boolean, ms = 0): { x: number; y: number } {
    const { wish, world, glanced } = this;
    if (glanced && !exactly) return glanced;
    const at = this.target?.();
    const { w, h } = this.box;
    if (at) {
      const after = (is: number, wanted: number, still: number) =>
        Math.abs(wanted - is) <= still ? is : wanted - Math.sign(wanted - is) * still;
      return {
        x: wish?.x ?? after(this.x, at.x, exactly ? 0 : w * STILL),
        y: wish?.y ?? after(this.y, at.y, exactly ? 0 : h * STILL),
      };
    }
    if (wish?.x !== undefined || wish?.y !== undefined) return { x: wish.x ?? this.x, y: wish.y ?? this.y };
    if (exactly) return { x: STAGE_WIDTH / 2, y: STAGE_HEIGHT / 2 };
    const { pointer } = this;
    if (pointer === undefined || world.w <= w) return { x: this.x, y: this.y };
    const push = Math.max(pointer - 1 + EDGE, 0) - Math.max(EDGE - pointer, 0);
    // Straight there: the easing is for following somebody.
    this.x += (push / EDGE) * PUSH * (ms / 1000);
    [this.x, this.y] = this.within(this.x, this.y, this.zoom);
    return { x: this.x, y: this.y };
  }

  /** Never beyond the edges of the picture. */
  private within(x: number, y: number, zoom: number): [number, number] {
    const [w, h] = [STAGE_WIDTH / zoom, STAGE_HEIGHT / zoom];
    const { world } = this;
    const between = (at: number, seen: number, all: number) =>
      seen >= all ? all / 2 : Math.min(Math.max(at, seen / 2), all - seen / 2);
    return [between(x, w, world.w), between(y, h, world.h)];
  }
}
