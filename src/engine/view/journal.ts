import type { HintEntry } from '../core/hints';
import { el } from './dom';
import type { Tongue } from './tongue';

/** Something the player tries to do. */
export interface Goal {
  text: string;
  done: boolean;
  /** Smaller things on the way. */
  steps?: { text: string; done: boolean }[];
}

export interface JournalPage {
  title: string;
  paragraphs: string[];
  /** Lines in the margin that are not hints. */
  margin?: string[];
  /** A small note below the page, in the voice of the game. */
  footer?: string;
  /** A named action offered at the bottom of the page. */
  action?: { name: string; label: string };
}

export interface JournalContents {
  page: JournalPage;
  /** Without a page or goals the book has only its margin. */
  written: boolean;
  goals: Goal[];
  goalsTitle: string;
  /** The game has hints, also if none of them is for now. */
  hasHints: boolean;
  hints: HintEntry[];
  hintsTitle: string;
  hintsIntro?: string;
  /** What the button at the bottom of the page does, if it can be pressed now. */
  act?: () => void;
  ask: (topic: string) => void;
}

/** What the player has done, what is still to do, and the hints in the margin. */
export function journal(contents: JournalContents, { say, word, write }: Tongue): HTMLElement {
  const { page, written, goals, hints, hintsIntro, act, ask } = contents;
  const row = (text: string, done: boolean, ...inside: HTMLElement[]) =>
    el(
      'li',
      { class: done ? 'done' : '' },
      done ? el('s', { 'aria-label': word('done', { text }) }, say(text)) : say(text),
      ...inside,
    );
  const goalList = goals.length > 0 && [
    el('h3', {}, contents.goalsTitle),
    el(
      'ul',
      { class: 'goals' },
      ...goals.map(({ text, done, steps = [] }) =>
        row(
          text,
          done,
          ...(done || steps.length === 0 ? [] : [el('ul', {}, ...steps.map((s) => row(s.text, s.done)))]),
        ),
      ),
    ),
  ];
  const hint = ({ id, title, shown, more, nextIsAnswer, solved }: HintEntry) =>
    el(
      'div',
      { class: `hint${solved ? ' solved' : ''}`, 'data-id': id },
      el('h4', {}, say(title)),
      ...shown.map((line) => el('p', {}, ...write(say(line)))),
      more &&
        el(
          'button',
          { type: 'button', click: () => ask(id) },
          word(nextIsAnswer ? 'answer' : shown.length ? 'nextHint' : 'firstHint'),
        ),
    );
  return el(
    'div',
    { class: `book${written ? '' : ' only-margin'}` },
    el(
      'section',
      { class: 'page', hidden: !written },
      el('h2', {}, say(page.title)),
      ...(goalList || []),
      ...page.paragraphs.map((p) => el('p', {}, ...write(say(p)))),
      act && el('button', { type: 'button', class: 'main', click: act }, say(page.action?.label ?? '')),
      page.footer && el('p', { class: 'help' }, say(page.footer)),
    ),
    el(
      'aside',
      { class: 'margin', 'aria-label': contents.hintsTitle, hidden: !contents.hasHints && !page.margin },
      el('h3', {}, contents.hintsTitle),
      hintsIntro && el('p', { class: 'help' }, say(hintsIntro)),
      ...(page.margin ?? []).map((line) => el('p', { class: 'note' }, ...write(say(line)))),
      ...hints.map(hint),
    ),
  );
}
