/** Pixels that a pressed button of the mouse may move and still be a click. */
const STEADY = 8;

/**
 * The button of the mouse is down on something. If the mouse moves before it comes up, `start` is called, and `drop`
 * with what is under the mouse in the end. Otherwise this is an ordinary click.
 */
export function dragFrom(down: PointerEvent, start: () => void, drop: (on: Element | null) => void): void {
  if (down.button !== 0) return;
  // A finger holds on to where it came down. What is under it has to know about it.
  const from = down.target as Element;
  if (from.hasPointerCapture?.(down.pointerId)) from.releasePointerCapture(down.pointerId);
  let moving = false;
  // Another finger has nothing to do with it. The game itself may put an end to it.
  const isMine = ({ pointerId, type, isTrusted }: PointerEvent) =>
    pointerId === down.pointerId || (type === 'pointercancel' && !isTrusted);
  const move = (event: PointerEvent) => {
    if (
      moving ||
      !isMine(event) ||
      Math.hypot(event.clientX - down.clientX, event.clientY - down.clientY) < STEADY
    )
      return;
    moving = true;
    start();
  };
  const end = (event: PointerEvent) => {
    if (!isMine(event)) return;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', end);
    if (!moving) return;
    // The browser makes a click out of this as well. It has been dealt with here.
    const swallow = (click: Event) => {
      click.stopPropagation();
      click.preventDefault();
    };
    window.addEventListener('click', swallow, { capture: true, once: true });
    window.setTimeout(() => window.removeEventListener('click', swallow, { capture: true }));
    drop(event.type === 'pointerup' ? document.elementFromPoint(event.clientX, event.clientY) : null);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
}
