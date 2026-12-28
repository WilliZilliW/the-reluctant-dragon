import { el } from './dom';
import type { Tongue } from './tongue';

export interface PaperPages {
  title?: string;
  kind?: string;
  /** In the language of the player, the pictures as addresses. */
  pages: { text?: string; picture?: string; shows?: string }[];
}

/** A letter, a book or a notice. One page is seen at a time, and it is turned with the buttons or the arrow keys. */
export function paper(
  { title, kind, pages }: PaperPages,
  { word, write }: Tongue,
  close: () => void,
): HTMLElement {
  let at = 0;
  const page = el('div', { class: 'page', 'aria-live': 'polite' });
  const number = el('span', { class: 'number' });
  const turn = (step: number) => {
    at = Math.min(Math.max(at + step, 0), pages.length - 1);
    draw();
  };
  const [before, next] = [
    ['lastPage', -1],
    ['nextPage', 1],
  ].map(([name, step]) =>
    el('button', {
      type: 'button',
      class: `turn ${name}`,
      'aria-label': word(name as 'lastPage' | 'nextPage'),
      click: () => turn(step as number),
    }),
  ) as [HTMLButtonElement, HTMLButtonElement];
  const draw = () => {
    const { text = '', picture, shows = '' } = pages[at] ?? {};
    page.replaceChildren(
      ...(at === 0 && title ? [el('h2', {}, title)] : []),
      ...(picture ? [el('img', { src: picture, alt: shows })] : []),
      ...text.split('\n').flatMap((p) => (p.trim() === '' ? [] : [el('p', {}, ...write(p))])),
    );
    page.scrollTop = 0;
    before.disabled = at === 0;
    next.disabled = at === pages.length - 1;
    number.textContent = word('page', { page: at + 1, pages: pages.length });
  };
  draw();
  const away = el(
    'button',
    { type: 'button', class: 'main', autofocus: true, click: close },
    word('putAway'),
  );
  return el(
    'div',
    {
      class: `paper ${kind ?? ''}`,
      keydown: (event: KeyboardEvent) => {
        const step = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[event.key];
        if (step === undefined) return;
        event.preventDefault();
        event.stopPropagation();
        turn(step);
      },
    },
    page,
    el('div', { class: 'below' }, ...(pages.length > 1 ? [before, number, next] : []), away),
  );
}
