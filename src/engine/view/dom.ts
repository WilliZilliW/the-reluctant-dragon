import { emphasis } from '../core/emphasis';

export type Child = Node | string | undefined | false | 0;

/** A small helper for building elements. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attributes: Record<string, string | boolean | ((event: never) => void)> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (typeof value === 'function') node.addEventListener(name, value as EventListener);
    else if (value === true) node.setAttribute(name, '');
    else if (value !== false) node.setAttribute(name, value);
  }
  node.append(...children.filter((c): c is Node | string => c !== undefined && c !== false && c !== 0));
  return node;
}

export function svgEl(tag: string, attributes: Record<string, string | number> = {}): SVGElement {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
  return node;
}

/** Whether this one has been chosen with keys or a gamepad, so that the player has to see it. */
export const keyed = (element: Element | null | undefined): boolean =>
  !!element &&
  (element.matches(':focus-visible') ||
    (element === document.activeElement && document.documentElement.classList.contains('by-keys')));

/** The pieces of a text in which *stars* mark what is said with more weight. */
export const spoken = (text: string): (Node | string)[] =>
  emphasis(text).map((piece, i) => (i % 2 ? el('em', {}, piece) : piece));
