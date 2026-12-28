import { el } from './dom';

export interface FingerEvents {
  /** Whether the first touch of a thing only tells its name. */
  asksFirst: () => boolean;
  /** Tells the name of a thing, or of none, and marks it. */
  tell: (id: string | undefined) => void;
  /** Whether a finger that rests on the ground makes somebody walk. Otherwise it is the right button there too. */
  walks: () => boolean;
  /** Somebody uses a finger for the first time. */
  first: () => void;
}

/** Pixels that a finger may slide and still be in the same place. */
const STEADY = 12;
/** Milliseconds after which a finger that rests does what the right button does. */
export const LONG = 500;
/** How far from a thing a finger may miss it, in pixels. A finger covers about 44 of them. */
const NEAR = 24;

const idOf = (element: Element | null | undefined): string | undefined =>
  element?.closest('.hotspot')?.getAttribute('data-id') ?? undefined;

/**
 * What a finger does in the picture, where a mouse would hover and have two buttons. The first touch of a thing tells its
 * name and the second does it, a finger that slides tells the name of everything it comes to, and one that rests on a
 * thing is the right button. Everything after that goes the same way as with a mouse.
 */
export class Fingers {
  /** The thing whose name has been told. */
  private told: string | undefined;
  private usedFinger = false;
  /** When a finger last came down, and whether what it does has been done already. */
  private down = 0;
  private done = false;
  private known = false;

  constructor(
    private readonly stage: HTMLElement,
    private readonly events: FingerEvents,
  ) {
    const early = { capture: true };
    window.addEventListener(
      'pointerdown',
      (event) => {
        this.usedFinger = event.pointerType === 'touch';
        if (this.usedFinger && event.isPrimary) this.press(event);
      },
      early,
    );
    stage.addEventListener('click', (event) => this.click(event), early);
    // Some browsers have a long press of their own and others do not. This way it is the same in all of them.
    stage.addEventListener(
      'contextmenu',
      (event) => {
        if (!event.isTrusted || !this.usedFinger) return;
        event.preventDefault();
        event.stopPropagation();
      },
      early,
    );
  }

  /** The picture has been made anew, and nothing in it is marked. */
  forget(): void {
    this.told = undefined;
  }

  private press(down: PointerEvent): void {
    this.down = performance.now();
    this.done = false;
    const on = down.target as Element;
    const thing = on.closest('.hotspot, .item');
    const picture = on.closest('.hotspots');
    if (!thing && !picture) return;
    // A finger holds on to where it came down. What it slides over has to know about it.
    if (picture && on.hasPointerCapture?.(down.pointerId)) on.releasePointerCapture(down.pointerId);
    let slid = false;
    const timer = window.setTimeout(() => {
      // Whoever rests this long has not just touched.
      this.done = true;
      if (!thing && this.events.walks()) return;
      // Nobody drags what they have asked about.
      window.dispatchEvent(new PointerEvent('pointercancel'));
      const { clientX, clientY } = down;
      (thing ?? on).dispatchEvent(
        new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX, clientY }),
      );
    }, LONG);
    const move = (event: PointerEvent) => {
      if (event.pointerId !== down.pointerId || slid) return;
      if (Math.hypot(event.clientX - down.clientX, event.clientY - down.clientY) < STEADY) return;
      slid = true;
      window.clearTimeout(timer);
    };
    const end = (event: PointerEvent) => {
      if (event.pointerId !== down.pointerId) return;
      window.clearTimeout(timer);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      // Not before the finger is up, so that nothing comes between it and what it touches.
      if (!this.known) window.setTimeout(() => this.events.first(), 600);
      this.known = true;
      if (!slid || !picture || event.type !== 'pointerup') return;
      this.done = true;
      const id = idOf(document.elementFromPoint(event.clientX, event.clientY));
      // The browser first tells that the finger has left.
      window.setTimeout(() => this.tell(id));
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  }

  private tell(id: string | undefined): void {
    if (id === undefined && this.told === undefined) return;
    this.told = id;
    this.events.tell(id);
  }

  private click(event: MouseEvent): void {
    // A screen reader clicks without a finger, and has told the name already.
    if (!this.usedFinger || !event.isTrusted || performance.now() - this.down > 2 * LONG + 1000) return;
    const on = event.target as Element;
    const stop = () => {
      event.stopPropagation();
      event.preventDefault();
    };
    if (this.done) {
      stop();
      return;
    }
    if (!on.closest('.hotspots')) {
      this.tell(undefined);
      return;
    }
    const thing = on.closest('.hotspot') ?? this.beside(event.clientX, event.clientY);
    const id = idOf(thing);
    if (thing && id !== undefined && id !== this.told && this.events.asksFirst()) {
      stop();
      this.tell(id);
      return;
    }
    this.tell(undefined);
    if (!thing || thing === on) return;
    // It was touched beside. The thing gets the click all the same.
    stop();
    const { clientX, clientY } = event;
    thing.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY }));
  }

  /** The thing that is nearest to where a finger came down, if one is near enough. */
  private beside(x: number, y: number): Element | undefined {
    for (let far = NEAR / 3; far <= NEAR; far += NEAR / 3)
      for (let turn = 0; turn < 8; turn++) {
        const angle = (turn * Math.PI) / 4;
        const near = document.elementFromPoint(x + far * Math.cos(angle), y + far * Math.sin(angle));
        const thing = near?.closest('.hotspot');
        if (thing && this.stage.contains(thing)) return thing;
      }
    return undefined;
  }
}

/** Asks somebody who holds a phone upright to turn it. The style sheet shows it only then, and the game goes on behind. */
export const turnPhone = (): HTMLElement => el('p', { class: 'turn-phone' });
