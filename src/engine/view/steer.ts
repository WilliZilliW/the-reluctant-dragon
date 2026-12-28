export type Direction = 'left' | 'right' | 'up' | 'down';

export interface Point {
  x: number;
  y: number;
}

/**
 * How much worse a step aside is than a step ahead, past the edge of a thing and from its middle. With these numbers the
 * arrows led from everywhere to everywhere in 399 pictures out of 400 with things at random places, on top of each other
 * too. The keys for the next thing and the one before reach everything always.
 */
const ASIDE = 3;
const OFF = 1.5;

/** The middle of something, and how far it reaches from there. */
export interface Place extends Point {
  w: number;
  h: number;
}

/** Which of the places comes next in a direction, seen from another one. Undefined if there is none. */
export function nextIn(direction: Direction, from: Place, places: Place[]): number | undefined {
  const flat = direction === 'left' || direction === 'right';
  const sign = direction === 'left' || direction === 'up' ? -1 : 1;
  let best: number | undefined;
  let least = Number.POSITIVE_INFINITY;
  for (const [i, place] of places.entries()) {
    const [dx, dy] = [place.x - from.x, place.y - from.y];
    const ahead = (flat ? dx : dy) * sign;
    const off = Math.abs(flat ? dy : dx);
    // What reaches in front of this one is straight ahead, however wide it is.
    const aside = Math.max(0, off - (flat ? place.h + from.h : place.w + from.w) / 2);
    if (ahead < 1) continue;
    const past = Math.max(0, off - Math.max(flat ? place.h : place.w, flat ? from.h : from.w) / 2);
    const far = Math.hypot(ahead, aside * ASIDE) + past * OFF;
    if (far >= least) continue;
    least = far;
    best = i;
  }
  return best;
}

const nearest = (from: Point, places: Point[]): number | undefined => {
  const far = places.map(({ x, y }) => Math.hypot(x - from.x, y - from.y));
  return far.length > 0 ? far.indexOf(Math.min(...far)) : undefined;
};

const OPEN = 'button, summary, input, select, textarea, a[href], [tabindex="0"]';

/** Whether the arrows of the keyboard already mean something to this one. */
export const ownArrows = (element: Element | null): boolean =>
  element instanceof HTMLSelectElement ||
  element instanceof HTMLTextAreaElement ||
  (element instanceof HTMLInputElement && element.type !== 'checkbox');

/** Everything that can be chosen now, in the uppermost of what is open. */
export function choosable(root: Element): (HTMLElement | SVGElement)[] {
  return [...root.querySelectorAll<HTMLElement | SVGElement>(OPEN)].filter((one) => {
    if (one.closest('[inert], [hidden], [aria-hidden="true"]') || one.matches(':disabled')) return false;
    // Of a row of choices only the one that is chosen can be reached, as with the Tab key.
    if (one instanceof HTMLInputElement && one.type === 'radio' && !one.checked) return false;
    if (one.tabIndex < 0) return false;
    const { width, height } = one.getBoundingClientRect();
    return width > 0 && height > 0;
  });
}

/** A gamepad moves a slider, or goes to the next one in a row of choices. False if there is nothing to move. */
export function nudge(element: Element, step: 1 | -1): boolean {
  if (!(element instanceof HTMLInputElement)) return false;
  if (element.type === 'range') {
    const by = Math.max(
      1,
      Math.round((Number(element.max || 100) - Number(element.min || 0)) / 20 / (Number(element.step) || 1)),
    );
    if (step > 0) element.stepUp(by);
    else element.stepDown(by);
    for (const type of ['input', 'change']) element.dispatchEvent(new Event(type, { bubbles: true }));
    return true;
  }
  if (element.type !== 'radio') return false;
  const row = [...document.querySelectorAll<HTMLInputElement>(`input[name="${CSS.escape(element.name)}"]`)];
  const next = row[row.indexOf(element) + step];
  next?.focus();
  next?.click();
  return true;
}

/** A setting is where its row is, and not only where its small box is. */
const middle = (element: Element): Place => {
  const {
    x,
    y,
    width: w,
    height: h,
  } = (element.closest('fieldset, .settings label') ?? element).getBoundingClientRect();
  return { x: x + w / 2, y: y + h / 2, w, h };
};

const goTo = (all: (HTMLElement | SVGElement)[], at: number | undefined): boolean => {
  const one = at === undefined ? undefined : all[at];
  one?.focus({ preventScroll: one instanceof SVGElement });
  return one !== undefined;
};

/** Goes from what is chosen now to the nearest thing in a direction. `start` is where to begin if nothing is chosen. */
export function stepTo(direction: Direction, root: Element, start: Point): boolean {
  const all = choosable(root);
  const now = document.activeElement;
  const at = all.indexOf(now as HTMLElement);
  if (at < 0) {
    // Whoever is asked something wants to answer it.
    const answer = all.findIndex((one) => one.closest('.options'));
    return goTo(all, answer >= 0 ? answer : nearest(start, all.map(middle)));
  }
  const others = all.filter((_, i) => i !== at);
  return goTo(others, nextIn(direction, middle(all[at] as Element), others.map(middle)));
}

/** Goes to the next thing in the picture, from left to right, or to the one before. Begins from the nearest one. */
export function stepOn(step: 1 | -1, picture: Element, start: Point): boolean {
  const all = choosable(picture)
    .map((one) => ({ one, at: middle(one) }))
    .sort((a, b) => a.at.x - b.at.x || a.at.y - b.at.y);
  const things = all.map(({ one }) => one);
  const now = things.indexOf(document.activeElement as HTMLElement);
  if (now >= 0) return goTo(things, (now + step + things.length) % things.length);
  return goTo(
    things,
    nearest(
      start,
      all.map(({ at }) => at),
    ),
  );
}
