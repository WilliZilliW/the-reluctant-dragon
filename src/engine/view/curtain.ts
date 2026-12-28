import { el } from './dom';
import type { PictureScene } from './picture';
import { STAGE_HEIGHT, STAGE_WIDTH } from './stage-size';

/**
 * How one place gives way to another. `dark` goes through a short darkness, `mix` lets one shine through the other, a
 * direction slides the new one in from there, as if the player went that way, and `circle` shuts and opens like an eye.
 */
export type Passing = 'dark' | 'cut' | 'mix' | 'left' | 'right' | 'up' | 'down' | 'circle';

const FROM: Record<string, [number, number]> = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

/** Keeps the last picture of the old place on the screen while the new one comes. */
export class Curtain {
  readonly root = el('canvas', {
    class: 'curtain',
    width: String(STAGE_WIDTH),
    height: String(STAGE_HEIGHT),
    hidden: true,
  });
  private running: Animation[] = [];

  constructor(
    private readonly picture: PictureScene,
    /** The element with the live picture in it. */
    private readonly live: HTMLElement,
  ) {}

  /** `change` puts the new place on the screen. Nothing of it is seen before it is ready. */
  async pass(kind: Passing, ms: number, change: () => Promise<void>): Promise<void> {
    const { picture } = this;
    // Where nothing should move about, nothing slides.
    const how = picture.calm && kind !== 'cut' && kind !== 'dark' ? 'mix' : kind;
    if (how === 'dark' || how === 'cut') {
      if (how === 'dark') await picture.darken(1, 140);
      await change();
      await picture.darken(0, how === 'dark' ? ms : 0);
      return;
    }
    if (how === 'circle') {
      await this.play([[this.live, circle(75, 0)]], ms / 2);
      this.live.style.clipPath = 'circle(0)';
      await change();
      await this.drawn();
      this.live.style.clipPath = '';
      await this.play([[this.live, circle(0, 75)]], ms / 2);
      return;
    }
    await this.drawn(() => this.root.getContext('2d')?.drawImage(picture.game.canvas, 0, 0));
    this.root.hidden = false;
    await change();
    await this.drawn();
    const from = FROM[how];
    const away = {
      opacity: how === 'mix' ? 0 : 1,
      translate: from ? `${-from[0] * 100}% ${-from[1] * 100}%` : '0',
    };
    await this.play(
      [
        [this.root, [{ opacity: 1, translate: '0' }, away]],
        ...(from
          ? ([
              [this.live, [{ translate: `${from[0] * 100}% ${from[1] * 100}%` }, { translate: '0' }]],
            ] as Play[])
          : []),
      ],
      ms,
    );
    this.root.hidden = true;
  }

  /** The new place is there at once. */
  hurry(): void {
    for (const animation of this.running) animation.finish();
  }

  /** Waits for the next finished frame. What it shows can be copied only right then. */
  private drawn(copy?: () => void): Promise<void> {
    return new Promise((done) => {
      this.picture.game.events.once('postrender', () => {
        copy?.();
        done();
      });
    });
  }

  private async play(plays: Play[], duration: number): Promise<void> {
    this.running = plays.map(([what, frames]) => what.animate(frames, { duration, easing: 'ease-in-out' }));
    await Promise.all(this.running.map((animation) => animation.finished));
    this.running = [];
  }
}

type Play = [HTMLElement, Keyframe[]];

const circle = (from: number, to: number): Keyframe[] => [
  { clipPath: `circle(${from}%)` },
  { clipPath: `circle(${to}%)` },
];
