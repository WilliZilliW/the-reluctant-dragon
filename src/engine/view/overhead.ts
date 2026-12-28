import { el } from './dom';

/** Small words over the heads of those who say something to nobody. The player does not have to read them. */
export class Overhead {
  readonly root = el('div', { class: 'overhead', 'aria-hidden': 'true' });
  private readonly all = new Map<string, { box: HTMLElement; left: number }>();

  /** `where` gives the place of a head in pixels of the stage, or nothing when it is not in sight. */
  constructor(private readonly where: (id: string) => { x: number; y: number } | undefined) {}

  say(id: string, text: string, ms: number): void {
    this.all.get(id)?.box.remove();
    const box = el('div', { class: 'mutter' }, text);
    this.all.set(id, { box, left: ms });
    this.root.append(box);
    this.place(id, box);
  }

  step(ms: number): void {
    for (const [id, one] of this.all) {
      one.left -= ms;
      if (one.left > 0) this.place(id, one.box);
      else {
        one.box.remove();
        this.all.delete(id);
      }
    }
  }

  clear(): void {
    for (const { box } of this.all.values()) box.remove();
    this.all.clear();
  }

  private place(id: string, box: HTMLElement): void {
    const at = this.where(id);
    const { clientWidth: width } = this.root;
    // Whoever is out of sight is not heard. Of whoever is at the edge, nothing is cut off.
    box.hidden = !at || at.x < 0 || at.x > width;
    if (!at || box.hidden) return;
    const half = box.offsetWidth / 2;
    const x = Math.min(Math.max(at.x, half), Math.max(width - half, half));
    box.style.transform = `translate(${x}px, ${Math.max(at.y, box.offsetHeight)}px) translate(-50%, -100%)`;
  }
}
