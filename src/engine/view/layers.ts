import type Phaser from 'phaser';
import type { Paint } from './picture';

/**
 * Something that stands in front of the picture, such as a pillar or a bush. Figures can go behind it. It is see-through
 * where nothing is painted.
 */
export interface Layer {
  id: string;
  /** Layers with the same key are identical and are not drawn again. */
  key: string;
  paint: Paint[];
  /** The part of the stage it covers. A small box saves memory. The whole stage without this. */
  box?: { x: number; y: number; w: number; h: number };
  /** Where it meets the ground. Figures whose feet are higher up are behind it. */
  foot: number;
  /** How much it moves when the player looks around: 0 is far away, 1 is close. Follows from `foot` without this. */
  near?: number;
  /**
   * How fast it goes by when the camera moves along a wide place. 1 is with the ground, less is far away and more is
   * close. It is drawn where it is seen when the camera is at the left edge. 1 without this.
   */
  speed?: number;
}

/** How close something is, from the place where it meets the ground. */
export const nearness = (foot: number, stageHeight: number): number =>
  Math.min(Math.max(foot / stageHeight, 0), 1);

/** The largest picture that the graphics card takes. More than this is not asked of any. */
export function largestTexture({ game }: Phaser.Scene): number {
  const { renderer } = game;
  return 'getMaxTextureSize' in renderer ? Math.min(renderer.getMaxTextureSize(), 8192) : 4096;
}

interface Shown {
  layer: Layer;
  image: Phaser.GameObjects.Image;
  texture: string;
}

export class Layers {
  private readonly shown = new Map<string, Shown>();
  private made = 0;
  /** Large square pixels stay sharp. */
  pixels = false;

  constructor(
    private readonly scene: Phaser.Scene,
    /** The size of the picture. */
    public size: { w: number; h: number },
    private readonly tween: (ms: number, step: (t: number) => void) => Promise<void>,
  ) {}

  get empty(): boolean {
    return this.shown.size === 0;
  }

  async show(layers: Layer[], ms: number): Promise<void> {
    const leaving: Shown[] = [];
    const coming: Shown[] = [];
    for (const [id, old] of this.shown) {
      if (layers.some((l) => l.id === id && l.key === old.layer.key)) continue;
      leaving.push(old);
      this.shown.delete(id);
    }
    for (const layer of layers) {
      const old = this.shown.get(layer.id);
      if (old) {
        old.layer = layer;
        continue;
      }
      const made = this.draw(layer);
      this.shown.set(layer.id, made);
      coming.push(made);
    }
    if (leaving.length + coming.length === 0) return;
    await this.tween(ms, (t) => {
      for (const { image } of coming) image.setAlpha(t);
      for (const { image } of leaving) image.setAlpha(1 - t);
    });
    for (const old of leaving) this.remove(old);
  }

  /** Puts everything where the player's look and the shaking of the picture take it. */
  move(offset: (near: number) => [number, number], seen: { x: number; y: number }): void {
    for (const { layer, image } of this.shown.values()) {
      const [dx, dy] = offset(layer.near ?? nearness(layer.foot, this.size.h));
      const behind = 1 - (layer.speed ?? 1);
      image.setPosition(
        (layer.box?.x ?? 0) + dx + seen.x * behind,
        (layer.box?.y ?? 0) + dy + seen.y * behind,
      );
    }
  }

  clear(): void {
    for (const old of this.shown.values()) this.remove(old);
    this.shown.clear();
  }

  private draw(layer: Layer): Shown {
    const box = layer.box ?? { x: 0, y: 0, ...this.size };
    const key = `layer-${++this.made}`;
    // What is larger than the graphics card can take is drawn smaller, and a little softer.
    const largest = largestTexture(this.scene);
    const density = Math.min(1, largest / box.w, largest / box.h);
    const texture = this.scene.textures.createCanvas(
      key,
      Math.ceil(box.w * density),
      Math.ceil(box.h * density),
    );
    if (!texture) throw new Error('Could not create a canvas texture');
    const ctx = texture.context;
    for (const paint of layer.paint) {
      ctx.save();
      ctx.scale(density, density);
      ctx.translate(-box.x, -box.y);
      paint(ctx);
      ctx.restore();
    }
    texture.refresh();
    if (this.pixels) texture.setFilter(1);
    const image = this.scene.add
      .image(box.x, box.y, key)
      .setOrigin(0, 0)
      .setScale(1 / density)
      .setDepth(layer.foot)
      .setAlpha(0);
    return { layer, image, texture: key };
  }

  private remove({ image, texture }: Shown): void {
    image.destroy();
    this.scene.textures.remove(texture);
  }
}
