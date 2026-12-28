import type { Area, Flags, GameState, HotspotDef } from '../core/types';
import { keyed, svgEl } from './dom';
import { LONG } from './fingers';
import { STAGE_HEIGHT, STAGE_WIDTH } from './stage-size';

export interface PointedAt {
  id: string;
  /** The name, as it is written in the game. */
  label: string;
  kind: string;
  /** The direction of the arrow of an exit. */
  way?: string;
  /** The middle of it, in units of the picture. */
  x: number;
  y: number;
  keyboard: boolean;
}

export interface HotspotEvents {
  /** The place is in pixels of the window. */
  choose: (id: string, at: { x: number; y: number }) => void;
  /** The right button, or what stands for it on a keyboard. */
  other: (id: string, at: { x: number; y: number }) => void;
  /** A click where there is no hotspot, in units of the picture. */
  miss?: (x: number, y: number) => void;
  /** The button is held down where there is no hotspot. Comes again and again, with the place where the pointer is. */
  drive?: (x: number, y: number) => void;
  /** Where a figure is, for the hotspots that follow one. */
  figure?: (id: string) => { x: number; y: number; scale: number; foot: number } | undefined;
  /** Puts a name into the language of the player. */
  say: (name: string) => string;
  /** The pointer or the keyboard focus is on a hotspot, or on none. */
  point: (spot: PointedAt | undefined) => void;
}

/** Milliseconds after which a button that is down is held and not clicked. */
const HELD = 280;
/** How often the hero is told where the pointer is now. */
const DRIVE = 90;

/** Hotspots are real buttons on top of the picture, so they work with a keyboard as well. */
export class HotspotLayer {
  readonly root = svgEl('svg', {
    viewBox: `0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`,
    class: 'hotspots',
  }) as SVGSVGElement;

  /** The hotspot a keyboard player was on, so that they do not lose their place. */
  private place: string | null = null;
  private readonly points = new Map<string, () => void>();
  /** Tells what the pointer is on. */
  private over: (() => void) | undefined;
  private following: { shape: SVGElement; on: string }[] = [];
  private box = '';
  /** What is there now, so that it is not made anew for nothing. */
  private drawn = '';
  private seen = { x: 0, y: 0, w: STAGE_WIDTH, h: STAGE_HEIGHT };
  /** The button was held down, so the click at the end of it is not one. */
  private drove = false;

  constructor(private readonly events: HotspotEvents) {
    this.root.addEventListener('click', (event) => {
      if (event.target !== this.root || this.drove) return;
      this.events.miss?.(...this.inPicture(event));
    });
    this.root.addEventListener('pointerdown', (event) => {
      this.drove = false;
      if (event.button !== 0 || event.target !== this.root || !this.events.drive) return;
      let at: PointerEvent = event;
      const move = (next: PointerEvent) => {
        at = next;
      };
      const begun = performance.now();
      // A finger that slides at once looks for names. One that rests first wants to go somewhere.
      const finger = event.pointerType === 'touch';
      const timer = window.setInterval(() => {
        const slides = Math.hypot(at.clientX - event.clientX, at.clientY - event.clientY) > 12;
        if (finger && slides && !this.drove) end();
        if (performance.now() - begun < (finger ? LONG : HELD)) return;
        this.drove = true;
        this.events.drive?.(...this.inPicture(at));
      }, DRIVE);
      const ends = ['pointerup', 'pointercancel', 'blur'];
      const end = () => {
        window.clearInterval(timer);
        window.removeEventListener('pointermove', move);
        for (const type of ends) window.removeEventListener(type, end);
      };
      window.addEventListener('pointermove', move);
      for (const type of ends) window.addEventListener(type, end);
    });
  }

  /** Shows the part of the picture that the camera sees. */
  look({ x, y, w, h }: { x: number; y: number; w: number; h: number }): void {
    const box = [x, y, w, h].map((n) => Math.round(n * 100) / 100).join(' ');
    if (box === this.box) return;
    this.box = box;
    this.seen = { x, y, w, h };
    this.root.setAttribute('viewBox', box);
  }

  private inPicture({ clientX, clientY }: MouseEvent): [number, number] {
    const { left, top, width, height } = this.root.getBoundingClientRect();
    const { x, y, w, h } = this.seen;
    return [x + ((clientX - left) / width) * w, y + ((clientY - top) / height) * h];
  }

  /** False if everything is where it was. */
  render<F extends Flags>(hotspots: HotspotDef<F>[], state: Readonly<GameState<F>>): boolean {
    // Those that belong to a figure lie under the others, so that a figure never covers something else.
    const order = [
      ...hotspots.filter((h) => h.on !== undefined),
      ...hotspots.filter((h) => h.on === undefined),
    ];
    const drawn = JSON.stringify(
      order.map(({ id, area, on, kind, way, label }) => {
        const name = typeof label === 'function' ? label(state) : label;
        return [id, area, on, kind, way, name, this.events.say(name)];
      }),
    );
    // Something may have happened by itself while the button was down. A click ends on what it began on.
    if (drawn === this.drawn) {
      this.follow();
      this.focusPlace();
      return false;
    }
    this.drawn = drawn;
    this.events.point(undefined);
    this.following = [];
    this.over = undefined;
    this.points.clear();
    this.root.replaceChildren(
      ...order.map((h) => {
        const label = typeof h.label === 'function' ? h.label(state) : h.label;
        const shape = shapeFor(h.area);
        const box = boundsOf(h.area);
        const point = (keyboard: boolean) => {
          const on = h.on === undefined ? undefined : this.events.figure?.(h.on);
          const { x, y, scale } = on ?? { x: 0, y: 0, scale: 1 };
          this.events.point({
            id: h.id,
            label,
            kind: h.kind,
            way: h.way,
            x: x + (box.x + box.w / 2) * scale,
            y: y + (box.y + box.h / 2) * scale,
            keyboard,
          });
        };
        if (h.on !== undefined) this.following.push({ shape, on: h.on });
        this.points.set(h.id, () => point(false));
        shape.setAttribute('class', `hotspot hotspot-${h.kind}${isPart(h, order) ? ' part' : ''}`);
        shape.setAttribute('role', 'button');
        shape.setAttribute('tabindex', '0');
        shape.setAttribute('aria-label', this.events.say(label));
        shape.setAttribute('data-id', h.id);
        const middle = () => {
          const { x, y, width, height } = shape.getBoundingClientRect();
          return { x: x + width / 2, y: y + height / 2 };
        };
        shape.addEventListener('click', (event) => {
          const { clientX: x, clientY: y } = event as MouseEvent;
          this.events.choose(h.id, { x, y });
        });
        shape.addEventListener('contextmenu', (event) => {
          event.preventDefault();
          event.stopPropagation();
          const { clientX: x, clientY: y, button } = event as MouseEvent;
          this.events.other(h.id, button === 2 ? { x, y } : middle());
        });
        shape.addEventListener('keydown', (event) => {
          const { key, shiftKey } = event as KeyboardEvent;
          if (key !== 'Enter' && key !== ' ') return;
          event.preventDefault();
          event.stopPropagation();
          if (shiftKey) this.events.other(h.id, middle());
          else this.events.choose(h.id, middle());
        });
        shape.addEventListener('pointerenter', () => {
          this.over = () => point(false);
          this.over();
        });
        shape.addEventListener('pointerleave', () => {
          this.over = undefined;
          this.events.point(undefined);
        });
        shape.addEventListener('focus', () => {
          if (keyed(shape)) point(true);
        });
        shape.addEventListener('blur', () => this.events.point(undefined));
        return shape;
      }),
    );
    this.follow();
    this.focusPlace();
    return true;
  }

  /** The keyboard goes on from where it was. */
  private focusPlace(): void {
    if (this.place) this.root.querySelector<SVGElement>(`[data-id="${CSS.escape(this.place)}"]`)?.focus();
  }

  /** Moves the hotspots of figures to where the figures are. */
  follow(): void {
    const feet = this.following.map(({ shape, on }) => {
      const at = this.events.figure?.(on);
      shape.toggleAttribute('hidden', !at);
      if (at) shape.setAttribute('transform', `translate(${at.x} ${at.y}) scale(${at.scale})`);
      return { shape, foot: at?.foot ?? 0 };
    });
    // Whoever stands in front of somebody else is also the one who is clicked. On one figure the later one is on top.
    const order = feet.toSorted((a, b) => a.foot - b.foot).map(({ shape }) => shape);
    if (order.every((shape, i) => this.root.children[i] === shape)) return;
    const held = order.find((shape) => shape === document.activeElement);
    this.root.prepend(...order);
    held?.focus({ preventScroll: true });
  }

  /** Tells the name of a hotspot and marks it, as for a finger that has touched it. */
  tell(id: string | undefined): void {
    for (const shape of this.root.children)
      shape.classList.toggle('told', shape.getAttribute('data-id') === id);
    const point = id === undefined ? undefined : this.points.get(id);
    if (point) point();
    else this.events.point(undefined);
  }

  revealAll(on: boolean): void {
    this.root.classList.toggle('reveal', on);
  }

  setActive(on: boolean): void {
    const focused = document.activeElement;
    if (!on && focused instanceof SVGElement && this.root.contains(focused)) {
      this.place = keyed(focused) ? focused.getAttribute('data-id') : null;
      // Otherwise the hotspot would swallow the key that moves the text on.
      focused.blur();
    }
    this.root.toggleAttribute('inert', !on);
    // The browser says nothing of a pointer that has not left the place in the meantime.
    if (on) this.over?.();
  }
}

/** Something that somebody wears or carries: there is a larger hotspot on the same figure. */
function isPart(one: Pick<HotspotDef, 'on' | 'area'>, all: Pick<HotspotDef, 'on' | 'area'>[]): boolean {
  const size = ({ area }: Pick<HotspotDef, 'area'>) => {
    const { w, h } = boundsOf(area);
    return w * h;
  };
  return one.on !== undefined && all.some((other) => other.on === one.on && size(other) > size(one));
}

function shapeFor(area: Area): SVGElement {
  if ('points' in area) {
    return svgEl('polygon', { points: area.points.map((p) => p.join(',')).join(' ') });
  }
  return svgEl('rect', { x: area.x, y: area.y, width: area.w, height: area.h, rx: 10 });
}

export function boundsOf(area: Area): { x: number; y: number; w: number; h: number } {
  if (!('points' in area)) return area;
  const xs = area.points.map((p) => p[0]);
  const ys = area.points.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}
