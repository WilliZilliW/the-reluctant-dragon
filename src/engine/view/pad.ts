import type { Direction } from './steer';

/** What can be done with a gamepad. The names of the buttons are those of the standard layout, by where they are. */
export type PadPress =
  Direction | 'does' | 'back' | 'other' | 'reveal' | 'previous' | 'next' | 'journal' | 'settings';

const BUTTONS: Record<number, PadPress> = {
  0: 'does',
  1: 'back',
  2: 'other',
  3: 'reveal',
  4: 'previous',
  5: 'next',
  8: 'journal',
  9: 'settings',
  12: 'up',
  13: 'down',
  14: 'left',
  15: 'right',
};
/** Those that go on while the button is held down. */
const REPEATS = new Set<PadPress>(['up', 'down', 'left', 'right', 'previous', 'next']);
const FIRST = 420;
const AGAIN = 150;
/** A stick that nobody touches is seldom quite in the middle. */
const STILL = 0.3;

/** Which way a stick points, from 0 in the middle to 1 at the edge. Undefined while it rests. */
export function stick(x = 0, y = 0): { x: number; y: number } | undefined {
  const far = Math.hypot(x, y);
  if (far < STILL) return undefined;
  const strength = Math.min((far - STILL) / (0.95 - STILL), 1) / far;
  return { x: x * strength, y: y * strength };
}

/** The nearest of the four directions. */
const directionOf = ({ x, y }: { x: number; y: number }): Direction =>
  Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';

/** Turns the buttons that are down into presses, each of them once, and directions again and again while they last. */
export class Presses {
  private readonly since = new Map<PadPress, number>();

  step(down: ReadonlySet<PadPress>, ms: number): PadPress[] {
    const pressed: PadPress[] = [];
    for (const name of [...this.since.keys()]) if (!down.has(name)) this.since.delete(name);
    for (const name of down) {
      const before = this.since.get(name);
      if (before === undefined) {
        this.since.set(name, 0);
        pressed.push(name);
        continue;
      }
      const now = before + ms;
      this.since.set(name, now);
      if (!REPEATS.has(name) || now < FIRST) continue;
      if (before < FIRST || Math.floor((now - FIRST) / AGAIN) > Math.floor((before - FIRST) / AGAIN))
        pressed.push(name);
    }
    return pressed;
  }
}

/** What is written on the buttons. Makers have put different letters in the same places. */
export function namesOf(id: string): Record<'does' | 'back' | 'other' | 'reveal', string> {
  if (/054c|dualshock|dualsense|playstation/i.test(id))
    return { does: '✕', back: '○', other: '□', reveal: '△' };
  if (/057e|nintendo|switch pro/i.test(id)) return { does: 'B', back: 'A', other: 'Y', reveal: 'X' };
  return { does: 'A', back: 'B', other: 'X', reveal: 'Y' };
}

export interface PadEvents {
  press: (name: PadPress) => void;
  /** Whether the left stick makes somebody walk now. Otherwise it goes from one thing to the next. */
  walks: () => boolean;
  /** Undefined when the stick is let go. */
  walk: (way: { x: number; y: number } | undefined) => void;
  /** The right stick looks around. Undefined when it is let go. */
  look: (way: { x: number; y: number } | undefined) => void;
  /** Somebody uses a gamepad for the first time. */
  first: (id: string) => void;
}

/** How often the hero is told where to go. */
const WALK = 90;

/** Reads the gamepads, as long as there are any. A browser tells about one when the first button is pressed. */
export class Pads {
  private running = false;
  private known = false;
  private looking = false;
  private walked = 0;
  private walking = false;
  private readonly presses = new Presses();

  constructor(private readonly events: PadEvents) {
    window.addEventListener('gamepadconnected', () => this.begin());
    if (this.all().length > 0) this.begin();
  }

  /** A page inside another page may not be allowed to ask. */
  private all(): Gamepad[] {
    try {
      return (navigator.getGamepads?.() ?? []).filter((pad): pad is Gamepad => pad?.connected === true);
    } catch {
      return [];
    }
  }

  private begin(): void {
    if (this.running) return;
    this.running = true;
    let last = performance.now();
    const step = (now: number) => {
      const pads = this.all();
      if (pads.length === 0) {
        this.running = false;
        // Whatever was held down is let go.
        this.step([], 0);
        return;
      }
      // A page that nobody looks at does not hear the buttons either.
      if (document.hasFocus() || document.fullscreenElement) this.step(pads, Math.min(now - last, 100));
      last = now;
      window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }

  private step(pads: Gamepad[], ms: number): void {
    const down = new Set<PadPress>();
    for (const pad of pads)
      for (const [i, { pressed }] of pad.buttons.entries()) {
        const name = BUTTONS[i];
        if (pressed && name) down.add(name);
      }
    const left = pads.map(({ axes }) => stick(axes[0], axes[1])).find((way) => way);
    const right = pads.map(({ axes }) => stick(axes[2], axes[3])).find((way) => way);
    const walks = left !== undefined && this.events.walks();
    if (left && !walks) down.add(directionOf(left));
    const active = pads.find((pad) => pad.buttons.some(({ pressed }) => pressed)) ?? pads[0];
    if ((down.size > 0 || left) && !this.known && active) {
      this.known = true;
      this.events.first(active.id);
    }
    this.walked += ms;
    if (left && walks && this.walked >= WALK) {
      this.walked = 0;
      this.walking = true;
      this.events.walk(left);
    } else if (!left && this.walking) {
      this.walking = false;
      this.events.walk(undefined);
    }
    if (right || this.looking) this.events.look(right);
    this.looking = right !== undefined;
    for (const name of this.presses.step(down, ms)) this.events.press(name);
  }
}
