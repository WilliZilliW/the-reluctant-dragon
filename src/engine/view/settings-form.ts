import { KEYS, type KeyName, keyOf, withKey } from '../core/keys';
import { type Settings, STEPS } from '../core/settings';
import { el } from './dom';
import type { Tongue } from './tongue';
import type { Words } from './words';

type Numeric = 'volume' | 'music' | 'ambience' | 'effects' | 'speech';
type Switch =
  | 'subtitles'
  | 'captions'
  | 'autoText'
  | 'textBack'
  | 'plainText'
  | 'soft'
  | 'stillCamera'
  | 'systemCursor'
  | 'noHurry'
  | 'touchNames';

const NAMES = {
  textSize: ['textNormal', 'textLarge', 'textLarger', 'textLargest'],
  textTime: ['timeNormal', 'timeLong', 'timeLonger'],
} as const satisfies Record<keyof typeof STEPS, (keyof Words)[]>;

/** With more settings than this, headings help to find the right one. */
const MANY = 12;

export interface SettingsOptions {
  settings: Settings;
  change: (changes: Partial<Settings>) => void;
  /** The settings that the game has use for. */
  only: (keyof Settings)[];
  tongue: Tongue;
  /** The keys that do something in this game. */
  keys: KeyName[];
  /** What the buttons of a gamepad do, once one has been used. */
  pad?: string;
  /** On the opening screen a long list is shut, and only the languages are in sight. */
  short?: boolean;
  /** Shut also when there are few. */
  folded?: boolean;
}

/** The settings, used both on the opening screen and during the game. */
export function settingsForm({
  settings,
  change,
  only,
  tongue,
  keys,
  pad,
  short,
  folded = false,
}: SettingsOptions): HTMLElement {
  const { word } = tongue;
  const has = (name: keyof Settings) => only.includes(name);
  const slider = (name: Numeric) =>
    has(name) &&
    el(
      'label',
      { class: 'slider' },
      el('span', {}, word(name)),
      el('input', {
        type: 'range',
        min: '0',
        max: '1',
        step: '0.05',
        value: String(settings[name]),
        input: (event: Event) => change({ [name]: Number((event.target as HTMLInputElement).value) }),
      }),
    );
  const toggle = (name: Switch) =>
    has(name) &&
    el(
      'label',
      { class: 'switch' },
      el('input', {
        type: 'checkbox',
        checked: settings[name],
        change: (event: Event) => change({ [name]: (event.target as HTMLInputElement).checked }),
      }),
      el('span', {}, el('b', {}, word(name)), el('small', {}, word(`${name}Help`))),
    );
  const steps = (name: keyof typeof STEPS) =>
    has(name) &&
    el(
      'fieldset',
      { class: 'sizes' },
      el('legend', {}, word(name)),
      el(
        'div',
        {},
        ...STEPS[name].map((value, i) =>
          el(
            'label',
            {},
            el('input', {
              type: 'radio',
              name,
              checked: settings[name] === value,
              change: () => change({ [name]: value }),
            }),
            el('span', {}, word((NAMES[name] as readonly (keyof Words)[])[i] ?? name)),
          ),
        ),
      ),
    );
  const languages =
    has('language') &&
    el(
      'fieldset',
      { class: 'sizes languages' },
      el('legend', {}, word('language')),
      el(
        'div',
        {},
        ...tongue.all.map(({ id, name }) =>
          el(
            'label',
            {},
            el('input', {
              type: 'radio',
              name: 'language',
              value: id,
              checked: tongue.id === id,
              change: () => change({ language: id }),
            }),
            // Everybody has to find their own language, whatever is spoken now.
            el('span', { lang: id }, name),
          ),
        ),
      ),
    );

  const groups = [
    [
      'forText',
      [
        !short && languages,
        steps('textSize'),
        toggle('autoText'),
        steps('textTime'),
        toggle('subtitles'),
        toggle('captions'),
        toggle('textBack'),
        toggle('plainText'),
      ],
    ],
    [
      'forSound',
      [slider('volume'), slider('speech'), slider('music'), slider('effects'), slider('ambience')],
    ],
    ['forPicture', [toggle('stillCamera'), toggle('soft'), toggle('systemCursor')]],
    ['forHands', [toggle('noHurry'), toggle('touchNames')]],
  ] as const;
  const shown = groups.flatMap(([name, all]) => {
    const inside = all.filter((one) => one !== false);
    return inside.length > 0 ? [{ name, inside }] : [];
  });
  const many = shown.reduce((sum, { inside }) => sum + inside.length, 0) > MANY;
  const all = el(
    'div',
    { class: 'all-settings' },
    ...(many
      ? shown.map(({ name, inside }) =>
          el(
            'section',
            { 'aria-label': word(name) },
            el('h3', {}, word(name)),
            el('div', { class: 'settings' }, ...inside),
          ),
        )
      : [el('div', { class: 'settings' }, ...shown.flatMap(({ inside }) => inside))]),
    has('keys') && keys.length > 0 && keyList({ settings, change, tongue, keys }),
    pad !== undefined && el('p', { class: 'pad' }, pad),
  );
  if (!short) return all;
  return el(
    'div',
    {},
    languages && el('div', { class: 'settings' }, languages),
    many || folded
      ? el('details', { class: 'more-settings' }, el('summary', {}, word('settings')), all)
      : all,
  );
}

/** Every key can be another one. */
function keyList({
  settings,
  change,
  tongue: { word },
  keys,
}: Pick<SettingsOptions, 'settings' | 'change' | 'tongue' | 'keys'>): HTMLElement {
  let changed = settings.keys;
  const buttons = new Map<KeyName, HTMLButtonElement>();
  const write = () => {
    for (const [name, button] of buttons) button.textContent = keyName(keyOf(name, changed));
  };
  for (const name of keys) {
    const button = el('button', {
      type: 'button',
      'data-key': name,
      click: () => {
        write();
        button.textContent = word('pressKey');
        button.classList.add('asks');
      },
      blur: () => {
        button.classList.remove('asks');
        write();
      },
      keydown: (event: KeyboardEvent) => {
        if (!button.classList.contains('asks') || event.key === 'Tab') return;
        event.preventDefault();
        event.stopPropagation();
        if (event.key === 'Escape') {
          button.blur();
          button.focus();
          return;
        }
        const next = withKey(name, event.key, changed);
        if (!next) {
          button.textContent = word('keyTaken');
          return;
        }
        changed = next;
        button.classList.remove('asks');
        write();
        change({ keys: next });
      },
    });
    buttons.set(name, button);
  }
  write();
  return el(
    'details',
    { class: 'keys' },
    el('summary', {}, word('keys')),
    el(
      'div',
      { class: 'settings' },
      ...[...buttons].map(([name, button]) =>
        el('label', { class: 'key' }, button, el('span', {}, word(`key_${name}`))),
      ),
    ),
  );
}

/** How a key is written. */
export const keyName = (key: string): string => (key.length === 1 ? key.toUpperCase() : key);

export const ALL_KEYS = Object.keys(KEYS) as KeyName[];
