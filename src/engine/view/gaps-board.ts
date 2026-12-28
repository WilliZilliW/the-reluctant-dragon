import { type Filled, FORMED_GAP, fillGap, gapsNow } from '../core/puzzle';
import type { Flags, GapDef, PuzzleDef } from '../core/types';
import { el } from './dom';
import { dragFrom } from './drag';
import type { Drawn, Kit } from './puzzle-board';

/** No more than so many wrong ones are told, unless the puzzle says otherwise. */
const FEW = 2;

/**
 * A story with gaps, drawings without names, or signs without meanings, and the words that can be put there. A word and a
 * gap are chosen in either order, or the word is dragged. The same word can be in several gaps.
 */
export function gapsBoard<F extends Flags>(
  kit: Kit<F>,
  puzzle: Extract<PuzzleDef<F>, { gaps: unknown }>,
): Drawn {
  const { events, tongue, say, known, tell } = kit;
  const { word, write, plain } = tongue;
  const { sounds, story = [], gaps } = puzzle;
  const ids = Object.keys(gaps);
  let at: Filled = {};
  let locked: string[] = [];
  /** A word in the hand, or a gap that waits for one. */
  let held: string | undefined;
  let asked: string | undefined;

  const nameOf = (gap: string): string => {
    const { label } = gaps[gap] as GapDef<F>;
    return label === undefined ? word('gap', { number: ids.indexOf(gap) + 1 }) : say(label);
  };
  const fits = (gap: string, one: string): boolean => {
    const { kinds } = gaps[gap] as GapDef<F>;
    return !locked.includes(gap) && (puzzle.signs === true || !kinds || kinds.includes(known(one).kind));
  };
  /** The forms of the words that the gaps in the story ask for. */
  const forms = new Map<string, string>();
  const face = (one: string, gap = ''): (Node | string)[] => {
    const { label, picture } = known(one, forms.get(gap));
    return [
      ...(picture ? [el('img', { src: picture, alt: '', draggable: 'false' })] : []),
      ...(puzzle.signs ? write(label) : [el('span', {}, ...write(label))]),
    ];
  };

  const choose = (now: { held?: string; asked?: string }) => {
    ({ held, asked } = now);
    events.hold(held === undefined ? undefined : known(held).picture);
    mark();
  };
  const put = (gap: string, one: string | undefined) => {
    choose({});
    if (locked.includes(gap) || at[gap] === one) return;
    events.sound(sounds?.move);
    if (one !== undefined) events.point(undefined);
    const filled = one === undefined ? word('emptyGap') : known(one, forms.get(gap)).label;
    tell(word('gapIs', { gap: nameOf(gap), word: filled }));
    events.arrange(fillGap(at, gap, one, locked));
  };
  const clickWord = (one: string) => {
    if (asked !== undefined && fits(asked, one)) {
      const gap = asked;
      put(gap, one);
      // Whoever uses keys goes on to the next gap.
      const next = ids.find((id) => at[id] === undefined && !locked.includes(id)) ?? gap;
      if (events.byKeyboard()) slots.get(next)?.focus({ preventScroll: true });
    } else choose(held === one ? {} : { held: one });
  };
  const clickGap = (gap: string) => {
    if (locked.includes(gap)) return;
    if (held !== undefined) {
      if (fits(gap, held)) put(gap, held);
      return;
    }
    choose(asked === gap ? {} : { asked: gap });
    if (asked !== undefined && events.byKeyboard())
      bank.querySelector<HTMLElement>('.word:not(:disabled)')?.focus({ preventScroll: true });
  };
  /** A word is dragged from the words, or out of a gap. */
  const drag = (event: PointerEvent, one: string | undefined, from?: string) => {
    if (one === undefined || (from !== undefined && locked.includes(from))) return;
    dragFrom(
      event,
      () => choose({ held: one }),
      (on) => {
        const gap = on?.closest('[data-gap]')?.getAttribute('data-gap');
        choose({});
        if (gap && gap !== from && fits(gap, one)) {
          if (from === undefined) put(gap, one);
          else {
            events.sound(sounds?.move);
            events.arrange(fillGap(fillGap(at, gap, one, locked), from, undefined, locked));
          }
        } else if (from !== undefined && !gap) put(from, undefined);
      },
    );
  };

  const slots = new Map(
    ids.map((gap) => {
      const button = el('button', {
        type: 'button',
        class: 'gap',
        'data-gap': gap,
        click: () => clickGap(gap),
        contextmenu: (event: MouseEvent) => {
          event.preventDefault();
          event.stopPropagation();
          put(gap, undefined);
        },
        keydown: (event: KeyboardEvent) => {
          if (event.key !== 'Backspace' && event.key !== 'Delete') return;
          event.preventDefault();
          put(gap, undefined);
        },
        pointerdown: (event: PointerEvent) => drag(event, at[gap], gap),
        // What stands in it is not covered by what is asked.
        pointerenter: () => at[gap] === undefined && events.point(nameOf(gap)),
        pointerleave: () => events.point(undefined),
      });
      return [gap, button] as const;
    }),
  );
  const told = new Set<string>();
  const paragraphs = story.map((text) =>
    el(
      'p',
      {},
      ...say(text)
        .split(FORMED_GAP)
        .flatMap((piece: string | undefined, i, all) => {
          // A text, the name of a gap, the form that it asks for, and so on.
          if (i % 3 === 0) return write(piece ?? '');
          if (i % 3 === 2 || piece === undefined) return [];
          told.add(piece);
          const form: string | undefined = all[i + 1];
          if (form) forms.set(piece, form);
          return [slots.get(piece)];
        }),
    ),
  );
  const drawings = ids.filter((gap) => !told.has(gap));
  const bank = el('div', { class: 'bank', role: 'group' });
  const status = el('p', { class: 'status', role: 'status' });
  const out = el(
    'button',
    {
      type: 'button',
      class: 'main out',
      hidden: true,
      click: () => asked !== undefined && put(asked, undefined),
    },
    word('takeOutWord'),
  );
  const root = el(
    'div',
    { class: `gaps${puzzle.signs ? ' with-signs' : ''}` },
    paragraphs.length > 0 && el('div', { class: 'story' }, ...paragraphs),
    drawings.length > 0 &&
      el(
        'div',
        { class: 'drawings' },
        ...drawings.map((gap) => {
          const { picture } = gaps[gap] as GapDef<F>;
          return el(
            'div',
            { class: 'drawing' },
            picture !== undefined &&
              el('img', { src: events.icon(picture), alt: nameOf(gap), draggable: 'false' }),
            picture === undefined && el('span', {}, nameOf(gap)),
            slots.get(gap),
          );
        }),
      ),
    status,
    bank,
    out,
  );

  /** Shows what is chosen, and what goes with it. */
  const mark = () => {
    for (const [gap, button] of slots) {
      button.setAttribute('aria-pressed', String(asked === gap));
      button.classList.toggle('open', held !== undefined && fits(gap, held));
    }
    for (const button of bank.querySelectorAll<HTMLButtonElement>('.word')) {
      const one = button.dataset.word as string;
      button.setAttribute('aria-pressed', String(held === one));
      button.disabled = asked !== undefined && !fits(asked, one);
    }
    out.hidden = asked === undefined || at[asked] === undefined;
  };
  let offered: string | undefined;
  return {
    root,
    letGo: () => {
      if (held === undefined && asked === undefined) return false;
      choose({});
      return true;
    },
    show: (now) => {
      const before = locked;
      at = now as Filled;
      locked = kit.stand().locked ?? [];
      const right = locked.filter((gap) => !before.includes(gap));
      if (offered !== undefined && right.length > 0) {
        events.sound(sounds?.right);
        tell(`${right.map(nameOf).join(', ')}: ${word('fits')}`);
      }
      for (const [gap, button] of slots) {
        const one = at[gap];
        button.replaceChildren(...(one === undefined ? [] : face(one, gap)));
        button.classList.toggle('filled', one !== undefined);
        button.classList.toggle('right', locked.includes(gap));
        button.setAttribute(
          'aria-label',
          [
            word('gapIs', {
              gap: nameOf(gap),
              word: one === undefined ? word('emptyGap') : plain(known(one, forms.get(gap)).label),
            }),
            ...(locked.includes(gap) ? [word('fits')] : []),
          ].join(', '),
        );
      }
      const words = kit.offered();
      if (words.join() !== offered) {
        offered = words.join();
        bank.replaceChildren(
          ...words.map((one) =>
            el(
              'button',
              {
                type: 'button',
                class: 'chip word',
                'data-word': one,
                click: () => clickWord(one),
                pointerdown: (event: PointerEvent) => drag(event, one),
              },
              ...face(one),
            ),
          ),
        );
      }
      const { full, wrong } = gapsNow(puzzle, at);
      const few = puzzle.few ?? FEW;
      const told = !full || wrong === 0 || puzzle.tries !== undefined;
      status.textContent =
        words.length === 0
          ? word('noWords')
          : told
            ? ''
            : few > 0 && wrong <= few
              ? word('fewWrong', { count: few })
              : word('notYet');
      mark();
    },
  };
}
