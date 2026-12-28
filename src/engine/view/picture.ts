import Phaser from 'phaser';
import { Camera } from './camera';
import { Figures } from './figures';
import { type Layer, Layers, largestTexture } from './layers';
import { STAGE_HEIGHT, STAGE_WIDTH } from './stage-size';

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
   * picture. `uv` goes over the whole of it, also when it is wider than what is seen, and `uSeen` tells which part that
   * is: left, top, width and height. For something that belongs to the screen, like darker corners, use
   * `(uv - uSeen.xy) / uSeen.zw`.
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

class Sheet {
  readonly shader: Phaser.GameObjects.Shader;
  key = '';
  opacity = 0;
  size = { w: STAGE_WIDTH, h: STAGE_HEIGHT };
  private readonly canvases: Phaser.Textures.CanvasTexture[];
  private readonly largest: number;

  constructor(
    scene: Phaser.Scene,
    name: string,
    private readonly look: Look,
    extras: string[],
    screen: PictureScene,
  ) {
    this.largest = largestTexture(scene);
    this.canvases = look.passes.map((_, i) => {
      const texture = scene.textures.createCanvas(`${name}-${i}`, STAGE_WIDTH, STAGE_HEIGHT);
      if (!texture) throw new Error('Could not create a canvas texture');
      if (look.pixels) texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
      return texture;
    });
    const samplers = [...look.passes.map((_, i) => `uPass${i}`), ...extras.map((_, i) => `uExtra${i}`)];
    this.shader = scene.add.shader(
      {
        name: `look-${look.id}`,
        fragmentSource: fragmentSource(look, samplers),
        setupUniforms: (set: (name: string, value: unknown) => void) => {
          samplers.forEach((sampler, i) => {
            set(sampler, i);
          });
          set('uTime', screen.seconds);
          set('uPan', screen.pan);
          set('uCalm', screen.calm ? 1 : 0);
          set('uShake', screen.shake);
          set('uOpacity', this.opacity);
          set('uDark', screen.veiled ? 0 : screen.darkness);
          const { x, y, w, h } = screen.camera.box;
          set('uStage', [this.size.w, this.size.h]);
          set('uSeen', [x / this.size.w, y / this.size.h, w / this.size.w, h / this.size.h]);
          for (const [key, value] of Object.entries(look.uniforms(screen.seconds))) set(key, value);
        },
      },
      STAGE_WIDTH / 2,
      STAGE_HEIGHT / 2,
      STAGE_WIDTH,
      STAGE_HEIGHT,
      [...this.canvases, ...extras.map((key) => scene.textures.get(key))],
    );
  }

  draw(picture: Picture): void {
    if (this.key === picture.key) return;
    this.key = picture.key;
    const { w, h } = picture.size ?? { w: STAGE_WIDTH, h: STAGE_HEIGHT };
    // A graphics card has a largest size for a picture. What is larger is drawn smaller, and a little softer.
    const density = Math.min(1, this.largest / w, this.largest / h);
    this.size = { w, h };
    this.shader.setSize(w, h).setOrigin(0, 0).setPosition(0, 0);
    this.look.passes.forEach((pass, i) => {
      const texture = this.canvases[i] as Phaser.Textures.CanvasTexture;
      texture.setSize(Math.round(w * density), Math.round(h * density));
      const ctx = texture.context;
      ctx.save();
      ctx.scale(density, density);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      for (const paint of picture.passes[pass] ?? []) {
        ctx.save();
        paint(ctx);
        ctx.restore();
      }
      ctx.restore();
      texture.refresh();
    });
  }

  destroy(): void {
    this.shader.destroy();
    for (const canvas of this.canvases) canvas.destroy();
  }
}

const LEAN: [number, number] = [12, 5];
/** In front of everything that stands somewhere on the stage. */
const FOREMOST = 1e6;

/** Shows pictures and fades between them. */
export class PictureScene extends Phaser.Scene {
  seconds = 0;
  calm = false;
  /** Where the head leans, from -1 to 1 across and down. A look decides how far that moves things. */
  pan: [number, number] = [0, 0];
  /** Moves the whole picture, in stage units. */
  shake: [number, number] = [0, 0];
  /** 0 is normal, 1 is black. */
  darkness = 0;
  private wantedPan: [number, number] = [0, 0];
  private look?: Look;
  private front?: Sheet;
  private back?: Sheet;
  private current?: Picture;
  private generation = 0;
  private fades = new Set<{ step: (ms: number) => boolean; done: () => void }>();
  /** Those who move, and what stands in front of the picture. A game without them has nothing of them on the screen. */
  figures!: Figures;
  private layers!: Layers;
  camera!: Camera;
  /** Called in every frame, when everything is in its place. */
  onFrame?: (ms: number) => void;
  private veil?: Phaser.GameObjects.Rectangle;

  constructor(private readonly onReady: () => void) {
    super('picture');
  }

  create(): void {
    const tween = (ms: number, step: (t: number) => void) => this.tween(ms, step);
    this.camera = new Camera(tween, () => this.calm);
    this.figures = new Figures(this, STAGE_HEIGHT, tween, () => this.calm);
    this.layers = new Layers(this, { w: STAGE_WIDTH, h: STAGE_HEIGHT }, tween);
    this.onReady();
  }

  /** The look darkens only its own picture. With something in front of that, the darkness has to cover it all. */
  get veiled(): boolean {
    return this.veil !== undefined;
  }

  setLook(look: Look): void {
    this.front?.destroy();
    this.back?.destroy();
    this.layers.clear();
    this.figures.pixels = look.pixels === true;
    this.layers.pixels = look.pixels === true;
    this.look = look;
    this.generation++;
    const extras = (typeof look.extras === 'function' ? look.extras() : (look.extras ?? [])).map(
      (canvas, i) => {
        const key = `extra-${look.id}-${i}`;
        if (!this.textures.exists(key)) {
          const texture = this.textures.addCanvas(key, canvas);
          texture?.setWrap(Phaser.Textures.WrapMode.REPEAT, Phaser.Textures.WrapMode.REPEAT);
        }
        return key;
      },
    );
    const name = `sheet-${this.generation}`;
    this.back = new Sheet(this, `${name}-a`, look, extras, this);
    this.front = new Sheet(this, `${name}-b`, look, extras, this);
    this.front.opacity = 1;
  }

  get lookId(): string | undefined {
    return this.look?.id;
  }

  /** Changes the picture. A time of 0 cuts, anything longer mixes the two pictures. */
  async show(picture: Picture, ms: number): Promise<void> {
    if (!this.front || !this.back) return;
    this.current = picture;
    const size = picture.size ?? { w: STAGE_WIDTH, h: STAGE_HEIGHT };
    this.camera.world = size;
    this.layers.size = size;
    this.figures.stageHeight = size.h;
    if (this.front.key === picture.key) return;
    const layers = this.layers.show(picture.layers ?? [], this.front.key === '' ? 0 : ms);
    if (ms <= 0 || this.front.key === '') {
      this.front.draw(picture);
      return;
    }
    [this.front, this.back] = [this.back, this.front];
    const { front, back } = this;
    front.draw(picture);
    front.opacity = 0;
    back.opacity = 1;
    this.children.bringToTop(front.shader);
    await this.tween(ms, (t) => {
      front.opacity = t;
    });
    front.opacity = 1;
    back.opacity = 0;
    await layers;
  }

  /** Draws the current picture again, after the art has changed. */
  redraw(picture = this.current): void {
    if (!picture || !this.front) return;
    this.current = picture;
    this.front.key = '';
    this.front.draw(picture);
    this.layers.clear();
    this.layers.show(picture.layers ?? [], 0);
  }

  /** Runs a function every frame with a value from 0 to 1. */
  tween(ms: number, step: (t: number) => void): Promise<void> {
    if (ms <= 0) {
      step(1);
      return Promise.resolve();
    }
    return new Promise((done) => {
      let passed = 0;
      this.fades.add({
        step: (delta) => {
          passed += delta;
          const t = Math.min(passed / ms, 1);
          step(t);
          return t >= 1;
        },
        done,
      });
    });
  }

  /** What is on the screen now, as a small picture. Undefined if the browser does not give it. */
  snapshot(width: number): Promise<string | undefined> {
    return new Promise((done) => {
      // The picture can be read only right after it has been drawn.
      this.game.events.once('postrender', () => {
        const { canvas } = this.game;
        const small = document.createElement('canvas');
        small.width = width;
        small.height = Math.round((width * canvas.height) / canvas.width);
        try {
          small.getContext('2d')?.drawImage(canvas, 0, 0, small.width, small.height);
          done(small.toDataURL('image/jpeg', 0.7));
        } catch {
          done(undefined);
        }
      });
    });
  }

  darken(to: number, ms: number): Promise<void> {
    const from = this.darkness;
    return this.tween(ms, (t) => {
      this.darkness = from + (to - from) * t;
    });
  }

  panTo(x: number, y: number): void {
    this.wantedPan = [x, y];
  }

  override update(_time: number, delta: number): void {
    this.seconds += delta / 1000;
    const ease = 1 - Math.exp(-delta / 350);
    this.pan = [
      this.pan[0] + (this.wantedPan[0] - this.pan[0]) * ease,
      this.pan[1] + (this.wantedPan[1] - this.pan[1]) * ease,
    ];
    for (const fade of [...this.fades]) {
      // A tab that was in the background may report a very long frame.
      if (fade.step(Math.min(delta, 100))) {
        this.fades.delete(fade);
        fade.done();
      }
    }
    const ms = Math.min(delta, 100);
    this.camera.step(ms);
    this.arrange(ms);
    const { x, y } = this.camera.box;
    const [shakeX, shakeY] = this.camera.jolt;
    this.cameras.main
      .setZoom(this.camera.nearness)
      .setScroll(
        x + (this.camera.box.w - STAGE_WIDTH) / 2 + shakeX,
        y + (this.camera.box.h - STAGE_HEIGHT) / 2 + shakeY,
      );
    this.onFrame?.(ms);
  }

  /** Moves figures and layers with the look of the player, and covers them when it is dark. */
  private arrange(ms: number): void {
    if (this.figures.empty && this.layers.empty) {
      this.veil?.destroy();
      this.veil = undefined;
      return;
    }
    this.veil ??= this.add
      .rectangle(STAGE_WIDTH / 2, STAGE_HEIGHT / 2, STAGE_WIDTH, STAGE_HEIGHT, 0)
      .setDepth(FOREMOST);
    const { w, h } = this.camera.world;
    this.veil
      .setAlpha(this.darkness)
      .setVisible(this.darkness > 0)
      .setPosition(w / 2, h / 2)
      .setSize(w * 1.2, h * 1.2);
    const [leanX, leanY] = this.look?.lean ?? LEAN;
    const offset = (near: number): [number, number] => [
      -this.pan[0] * leanX * near - this.shake[0],
      -this.pan[1] * leanY * near - this.shake[1],
    ];
    this.layers.move(offset, this.camera.box);
    this.figures.step(ms, offset);
  }
}

function fragmentSource(look: Look, samplers: string[]): string {
  return `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 outTexCoord;
uniform float uTime;
uniform float uCalm;
uniform float uOpacity;
uniform float uDark;
uniform vec2 uPan;
uniform vec2 uShake;
uniform vec2 uStage;
uniform vec4 uSeen;
${samplers.map((s) => `uniform sampler2D ${s};`).join('\n')}
#define STAGE uStage
${look.fragment}
void main () {
  vec3 colour = look(clamp(outTexCoord + uShake / STAGE, 0.0, 1.0)) * (1.0 - uDark);
  gl_FragColor = vec4(clamp(colour, 0.0, 1.0) * uOpacity, uOpacity);
}
`;
}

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

export function createPictureGame(parent: HTMLElement): Promise<PictureScene> {
  return new Promise((ready) => {
    const scene: PictureScene = new PictureScene(() => ready(scene));
    new Phaser.Game({
      type: Phaser.WEBGL,
      parent,
      backgroundColor: '#000000',
      banner: false,
      // The engine has its own input and sound, so that the page works with a keyboard and a
      // screen reader.
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      audio: { noAudio: true },
      scale: { mode: Phaser.Scale.NONE, width: STAGE_WIDTH, height: STAGE_HEIGHT },
      scene,
    });
  });
}
