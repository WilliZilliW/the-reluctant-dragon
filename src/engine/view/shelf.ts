import { type SaveSlot, type SaveStore, saveSlot, sealed, unsealed } from '../core/save';
import type { Flags, GameDef, GameState } from '../core/types';
import { el } from './dom';

export interface OnShelf<F extends Flags> {
  number: number;
  state?: GameState<F>;
  at?: Date;
  /** What was on the screen. */
  picture?: string;
}

/** Gives the player a file. */
export function saveAs(text: string, name: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  el('a', { href: url, download: name }).click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Everything that is saved: the game that goes on by itself, places for those that are saved by hand, and files. */
export class Shelf<F extends Flags> {
  readonly auto: SaveSlot<F>;

  constructor(
    private readonly def: GameDef<F>,
    private readonly store: SaveStore,
    /** How many places there are. */
    readonly places: number,
  ) {
    this.auto = saveSlot(def, store);
  }

  private slot(number: number): SaveSlot<F> {
    return saveSlot(this.def, this.store, `slot${number}`);
  }

  /** Pictures are kept apart, so that the game itself is saved also when there is no room for them. */
  private pictureKey(number: number): string {
    return `${this.def.id}.picture.slot${number}`;
  }

  get all(): OnShelf<F>[] {
    return Array.from({ length: this.places }, (_, i) => {
      const number = i + 1;
      const slot = this.slot(number);
      const state = slot.read();
      if (!state) return { number };
      let picture: string | undefined;
      try {
        picture = this.store.getItem(this.pictureKey(number)) ?? undefined;
      } catch {}
      return { number, state, at: slot.savedAt(), picture };
    });
  }

  /** False if the browser has no room for it. */
  write(number: number, state: GameState<F>, picture: string | undefined): boolean {
    // Asked for only when the player saves by hand, because some browsers ask the player in turn.
    navigator.storage?.persist?.().catch(() => {});
    if (!this.slot(number).write(state)) return false;
    try {
      this.store.removeItem(this.pictureKey(number));
      if (picture) this.store.setItem(this.pictureKey(number), picture);
    } catch {}
    return true;
  }

  erase(number: number): void {
    this.slot(number).clear();
    try {
      this.store.removeItem(this.pictureKey(number));
    } catch {}
  }

  /** Gives the player a file with the game in it. */
  toFile(state: GameState<F>): void {
    saveAs(sealed(this.def, state), `${this.def.id}-${new Date().toISOString().slice(0, 10)}.json`);
  }

  /** Lets the player choose a file. Nothing comes back if they change their mind, and null if it is something else. */
  fromFile(): Promise<GameState<F> | null | undefined> {
    return new Promise((done) => {
      const input = el('input', { type: 'file', accept: '.json,application/json' });
      input.addEventListener('cancel', () => done(undefined));
      input.addEventListener('change', async () => {
        const text = await input.files?.[0]?.text().catch(() => '');
        done(text === undefined ? undefined : (unsealed(this.def, text) ?? null));
      });
      input.click();
    });
  }
}
