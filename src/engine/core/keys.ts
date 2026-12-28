/** What has a key of its own, besides Enter, Tab, Escape and the arrows, which always do the same. */
export const KEYS = {
  reveal: 'h',
  journal: 'j',
  /** What has been found out, in a game that has notes or signs. */
  notes: 'n',
  look: 'l',
  settings: 'o',
  /** The next thing in the picture, from left to right, and the one before. */
  next: '.',
  previous: ',',
  /** To the line in which the player writes, in a game that has one. */
  write: '/',
  fullscreen: 'f',
};

export type KeyName = keyof typeof KEYS;

/** Keys that nothing else can have. The numbers are for the heroes and for menus. */
const TAKEN =
  /^(Enter|Tab|Escape|Backspace|Delete|Shift|Control|Alt|AltGraph|Meta|CapsLock| |Arrow.*|[0-9]|F\d+|Dead|Unidentified|Process)$/;

/** The same key in both sizes of letters. */
const plain = (key: string): string => (key.length === 1 ? key.toLowerCase() : key);

export const keyOf = (name: KeyName, changed: Record<string, string>): string => changed[name] ?? KEYS[name];

/** What a key means now. */
export function meantBy(key: string, changed: Record<string, string>): KeyName | undefined {
  return (Object.keys(KEYS) as KeyName[]).find((name) => keyOf(name, changed) === plain(key));
}

/** Gives something another key. What had it before gets the old one in exchange. Undefined if the key can not be used. */
export function withKey(
  name: KeyName,
  key: string,
  changed: Record<string, string>,
): Record<string, string> | undefined {
  if (TAKEN.test(key)) return undefined;
  const wanted = plain(key);
  const other = meantBy(wanted, changed);
  const next = { ...changed, [name]: wanted };
  if (other && other !== name) next[other] = keyOf(name, changed);
  return Object.fromEntries(Object.entries(next).filter(([id, now]) => KEYS[id as KeyName] !== now));
}
