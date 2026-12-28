import { el } from './dom';

/** Small messages in the corner that come and go: a reward, or that something went wrong. */
export class Notices {
  readonly root = el('div', { class: 'notices', role: 'status' });

  /** `kind` is a class for the style sheet. The player can put it away sooner. */
  tell(text: string, { kind = '', ms = 6000, picture = '' } = {}): void {
    const notice = el(
      'button',
      { type: 'button', class: `notice ${kind}`, click: () => notice.remove() },
      picture !== '' && el('img', { src: picture, alt: '' }),
      el('span', {}, text),
    );
    this.root.append(notice);
    if (this.root.children.length > 3) this.root.firstElementChild?.remove();
    window.setTimeout(() => notice.remove(), ms);
  }
}
