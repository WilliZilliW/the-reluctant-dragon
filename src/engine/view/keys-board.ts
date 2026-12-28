import { solutionOf } from '../core/puzzle';
import type { Flags, KeyDef, PuzzleDef } from '../core/types';
import { el } from './dom';
import type { Drawn, Kit } from './puzzle-board';

/** Milliseconds for which a key that has been pressed is seen to be so. */
const LIT = 320;
/** How long a tune that was wrong stays in sight. */
const STAYS = 900;
/** The time from one to the next when it is played to the player. */
const BEAT = 620;

/** An instrument or a row of buttons. Whatever is heard is seen as well, and written down. */
export function keysBoard<F extends Flags>(
  kit: Kit<F>,
  puzzle: Extract<PuzzleDef<F>, { keys: unknown }>,
): Drawn {
  const { events, tongue, say, tell } = kit;
  const { word } = tongue;
  const { keys, sounds } = puzzle;
  const ids = Object.keys(keys);
  const nameOf = (key: string) => say((keys[key] as KeyDef<F>).label);
  let at: string[] = [];
  /** What stands below them. It stays a little when the tune was wrong. */
  let row: string[] = [];
  let clearing = 0;
  let playing = 0;

  const light = (key: string) => {
    const button = buttons.get(key);
    events.sound(keys[key]?.sound ?? sounds?.move);
    button?.classList.remove('lit');
    // It lights up anew also when it is the same one again.
    void button?.offsetWidth;
    button?.classList.add('lit');
    window.setTimeout(() => button?.classList.remove('lit'), LIT);
  };
  const write = () => {
    played.replaceChildren(
      ...row.map((key) => {
        const { picture } = keys[key] as KeyDef<F>;
        return picture === undefined
          ? el('span', {}, nameOf(key))
          : el('img', { src: events.icon(picture), alt: nameOf(key) });
      }),
    );
    anew.disabled = at.length === 0;
  };
  const stop = () => {
    window.clearTimeout(playing);
    playing = 0;
    root.classList.remove('playing');
  };
  const press = (key: string | undefined) => {
    if (key === undefined) return;
    stop();
    window.clearTimeout(clearing);
    light(key);
    row = [...at, key];
    write();
    tell(word('played', { keys: row.map(nameOf).join(', ') }));
    events.arrange(row);
  };
  /** Plays what is asked for, one after another. */
  const play = () => {
    stop();
    const tune = solutionOf(puzzle, kit.state()) as string[];
    root.classList.add('playing');
    const next = (i: number) => {
      const key = tune[i];
      if (key === undefined || !root.isConnected) {
        stop();
        return;
      }
      light(key);
      playing = window.setTimeout(() => next(i + 1), BEAT);
    };
    next(0);
    tell(tune.map(nameOf).join(', '));
  };

  const buttons = new Map(
    ids.map((key) => {
      const { picture, x, y, w = 110, h = 110 } = keys[key] as KeyDef<F>;
      const button = el(
        'button',
        {
          type: 'button',
          class: 'key',
          'data-key': key,
          'aria-label': nameOf(key),
          click: () => press(key),
          pointerenter: () => events.point(picture === undefined ? undefined : nameOf(key)),
          pointerleave: () => events.point(undefined),
        },
        picture === undefined
          ? el('span', {}, nameOf(key))
          : el('img', { src: events.icon(picture), alt: '', draggable: 'false' }),
      );
      if (x !== undefined && y !== undefined)
        for (const [name, value] of Object.entries({ x, y, w, h }))
          button.style.setProperty(`--${name}`, String(value));
      return [key, button] as const;
    }),
  );
  const loose = ids.every((key) => keys[key]?.x === undefined);
  const played = el('div', { class: 'played', 'aria-hidden': 'true' });
  const anew = el(
    'button',
    {
      type: 'button',
      class: 'main anew',
      click: () => {
        row = [];
        events.arrange([]);
      },
    },
    word('playAnew'),
  );
  const root = el('div', { class: loose ? 'keys' : 'keys on-table' }, ...buttons.values());
  const below = el(
    'div',
    { class: 'record' },
    played,
    anew,
    puzzle.again === true &&
      el('button', { type: 'button', class: 'main again', click: play }, word('playAgain')),
  );
  return {
    root,
    below,
    press: (number) => press(ids[number - 1]),
    letGo: () => {
      stop();
      return false;
    },
    show: (now) => {
      at = now as string[];
      window.clearTimeout(clearing);
      if (at.length === 0 && row.length > 0) {
        anew.disabled = true;
        clearing = window.setTimeout(() => {
          row = [];
          write();
        }, STAYS);
        return;
      }
      row = at;
      write();
    },
  };
}
