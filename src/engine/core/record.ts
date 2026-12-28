import { told } from './chart';
import { hintEntries } from './hints';
import { perform } from './rules';
import type { SaveStore } from './save';
import type { Action, Flags, GameDef, GameState } from './types';

/**
 * What somebody did who tries a game out, and when. It stays on their own computer until they send it themselves as a
 * file. There is nothing in it about who they are.
 */
export type Entry<F extends Flags = Flags> = {
  /** Milliseconds since the game was opened for the first time. */
  at: number;
} & (
  | { begin: 'new' | 'saved'; state: GameState<F> }
  | { do: Action }
  | { hint: string }
  /** A click on something that is nothing, on the stage of 1920 x 1080 or in a larger picture. */
  | { miss: [x: number, y: number] }
  /** What the player wanted to say about this place. */
  | { remark: string }
);

export interface PlayRecord<F extends Flags = Flags> {
  game: string;
  version: number;
  entries: Entry<F>[];
}

/** Written in pieces, so that a long game does not write everything again after every click. */
const PIECE = 100;
/** The saves of the player are worth more than this, so it leaves them room. */
const PIECES = 60;

export class Recorder<F extends Flags> {
  private entries: Entry<F>[] = [];
  private piece = 0;
  private first: number;
  /** What was full while there was no room to write it down. */
  private readonly unwritten = new Map<number, Entry<F>[]>();

  constructor(
    private readonly def: GameDef<F>,
    private readonly store: SaveStore,
    private readonly clock: () => number = () => Date.now(),
  ) {
    this.first = clock();
    try {
      const known = JSON.parse(store.getItem(this.key()) ?? 'null') as {
        first: number;
        piece: number;
      } | null;
      if (known) {
        this.first = known.first;
        this.piece = known.piece;
        this.entries = JSON.parse(store.getItem(this.key(known.piece)) ?? '[]') as Entry<F>[];
      }
    } catch {
      // What can not be read is begun anew.
    }
  }

  private key(piece?: number): string {
    return `${this.def.id}.record${piece === undefined ? '' : `.${piece}`}`;
  }

  begin(state: GameState<F>, how: 'new' | 'saved'): void {
    this.add({ at: this.now(), begin: how, state });
  }

  did(action: Action): void {
    this.add({ at: this.now(), do: action });
  }

  hinted(hint: string): void {
    this.add({ at: this.now(), hint });
  }

  missed(x: number, y: number): void {
    this.add({ at: this.now(), miss: [Math.round(x), Math.round(y)] });
  }

  remark(text: string): void {
    if (text.trim()) this.add({ at: this.now(), remark: text.trim() });
  }

  private now(): number {
    return Math.max(this.clock() - this.first, 0);
  }

  private add(entry: Entry<F>): void {
    if (this.piece >= PIECES) return;
    if (this.entries.length >= PIECE) {
      this.keep();
      this.piece += 1;
      this.entries = [];
    }
    this.entries.push(entry);
    try {
      this.store.setItem(this.key(this.piece), JSON.stringify(this.entries));
      this.store.setItem(this.key(), JSON.stringify({ first: this.first, piece: this.piece }));
    } catch {
      // Without room it is not written down, and the game goes on.
    }
  }

  /** A piece that is full and could not be written down is remembered as long as the page is open. */
  private keep(): void {
    let written: string | null = null;
    try {
      written = this.store.getItem(this.key(this.piece));
    } catch {}
    if (written !== JSON.stringify(this.entries)) this.unwritten.set(this.piece, this.entries);
  }

  /** All of it, for a file. */
  get file(): string {
    const entries: Entry<F>[] = [];
    for (let piece = 0; piece < this.piece; piece++)
      try {
        entries.push(
          ...(this.unwritten.get(piece) ??
            (JSON.parse(this.store.getItem(this.key(piece)) ?? '[]') as Entry<F>[])),
        );
      } catch {}
    const record: PlayRecord<F> = {
      game: this.def.id,
      version: this.def.version,
      entries: [...entries, ...this.entries],
    };
    return JSON.stringify(record);
  }

  clear(): void {
    try {
      for (let piece = 0; piece <= this.piece; piece++) this.store.removeItem(this.key(piece));
      this.store.removeItem(this.key());
    } catch {}
    this.unwritten.clear();
    this.entries = [];
    this.piece = 0;
    this.first = this.clock();
  }
}

/** A while in which somebody got no further. */
export interface Stuck {
  player: number;
  minutes: number;
  places: string[];
  /** The problems that were open, by their titles. */
  open: string[];
  /** What was tried, and how often, the most frequent first. */
  tries: [what: string, times: number][];
}

export interface PlayReport {
  players: { minutes: number; end: string; hints: number; actions: number }[];
  /** For every problem: how many came to it, how many solved it, minutes in the middle, and hints asked for. */
  problems: { title: string; met: number; solved: number; minutes: number; longest: number; hints: number }[];
  stuck: Stuck[];
  /** Tries of more than one player that changed nothing, with what they got for it. */
  wrong: { what: string; players: number; reply: string }[];
  misses: { place: string; at: [number, number]; clicks: number; players: number }[];
  remarks: { player: number; place: string; text: string }[];
  /** What could not be followed, because the game has changed since. */
  lost: string[];
}

/** Whoever does nothing for longer has gone away. */
const AWAY = 5 * 60_000;
const middle = (numbers: number[]): number => {
  const sorted = [...numbers].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? (sorted[half] ?? 0) : ((sorted[half - 1] ?? 0) + (sorted[half] ?? 0)) / 2;
};
const minutes = (ms: number): number => Math.round(ms / 6000) / 10;
/** Everything that tells that somebody has got further. Where they are and whom they talk to does not. */
const progress = <F extends Flags>({
  flags,
  had,
  items,
  notes,
  seen,
  puzzles,
  given,
  amounts,
}: GameState<F>): string =>
  JSON.stringify([
    flags,
    Object.entries(amounts).sort(),
    [...had].sort(),
    [...items].sort(),
    notes.length,
    seen.length,
    given.length,
    Object.entries(puzzles).filter(([, { done }]) => done),
  ]);

/** Plays what the players did once more by the rules, and tells where they had trouble. */
export function readRecords<F extends Flags>(
  def: GameDef<F>,
  records: PlayRecord<F>[],
  { stuckAfter = 3 }: { stuckAfter?: number } = {},
): PlayReport {
  const report: PlayReport = {
    players: [],
    problems: [],
    stuck: [],
    wrong: [],
    misses: [],
    remarks: [],
    lost: [],
  };
  const problems = new Map<string, { title: string; met: number; times: number[]; hints: number }>();
  const wrong = new Map<string, { players: Set<number>; reply: string }>();
  const misses = new Map<string, { place: string; points: [number, number][]; players: Set<number> }>();
  records.forEach(({ game, entries }, n) => {
    const player = n + 1;
    if (game !== def.id) {
      report.lost.push(`${player}: this is a record of ${game}`);
      return;
    }
    let state: GameState<F> | undefined;
    let [played, last, actions, hints] = [0, entries[0]?.at ?? 0, 0, 0];
    const opened = new Map<string, number>();
    const solved = new Set<string>();
    let since = { at: 0, places: new Set<string>(), tries: new Map<string, number>() };
    const settle = (now: GameState<F>) => {
      for (const { id, title, solved: done } of hintEntries(def, now)) {
        if (!opened.has(id)) {
          opened.set(id, played);
          const known = problems.get(id) ?? { title, met: 0, times: [], hints: 0 };
          problems.set(id, { ...known, met: known.met + 1 });
        }
        if (done && !solved.has(id)) {
          solved.add(id);
          problems.get(id)?.times.push(played - (opened.get(id) ?? 0));
        }
      }
    };
    const pause = (now: GameState<F>) => {
      if (played - since.at >= stuckAfter * 60_000)
        report.stuck.push({
          player,
          minutes: minutes(played - since.at),
          places: [...since.places],
          open: hintEntries(def, now)
            .filter((one) => !one.solved)
            .map(({ title }) => title),
          tries: [...since.tries].sort((a, b) => b[1] - a[1]).slice(0, 8),
        });
      since = { at: played, places: new Set([now.view]), tries: new Map() };
    };
    let finished = false;
    for (const entry of entries) {
      // Nobody played between closing the page and opening it again.
      if (!('begin' in entry)) played += Math.min(Math.max(entry.at - last, 0), AWAY);
      last = entry.at;
      if ('begin' in entry) {
        if (entry.begin === 'new' && state) {
          if (def.over?.(state)) finished = true;
          else pause(state);
          since = { at: played, places: new Set(), tries: new Map() };
        }
        state = entry.state;
        since.places.add(state.view);
        settle(state);
        continue;
      }
      if (!state) continue;
      since.places.add(state.view);
      if ('hint' in entry) {
        hints++;
        const problem = problems.get(entry.hint);
        if (problem) problem.hints++;
        state = { ...state, hints: { ...state.hints, [entry.hint]: (state.hints[entry.hint] ?? 0) + 1 } };
      } else if ('remark' in entry) report.remarks.push({ player, place: state.view, text: entry.remark });
      else if ('miss' in entry) {
        const [x, y] = entry.miss;
        const key = `${state.view} ${Math.round(x / 120)} ${Math.round(y / 120)}`;
        const known = misses.get(key) ?? { place: state.view, points: [], players: new Set() };
        known.points.push([x, y]);
        known.players.add(player);
        misses.set(key, known);
      } else {
        actions++;
        const what = told(entry.do);
        const before = state;
        try {
          const { state: after, effects } = perform(def, state, entry.do);
          state = after;
          if (progress(before) !== progress(after)) pause(before);
          else {
            since.tries.set(what, (since.tries.get(what) ?? 0) + 1);
            if (['use', 'combine', 'verb', 'present', 'ask', 'conclude', 'try'].includes(entry.do.type)) {
              const reply = effects.flatMap((e) => (e.type === 'say' ? [e.line.text] : []))[0] ?? '';
              const known = wrong.get(what) ?? { players: new Set(), reply };
              known.players.add(player);
              wrong.set(what, known);
            }
          }
          settle(after);
        } catch (error) {
          report.lost.push(`${player}: ${what} is not possible any more (${(error as Error).message})`);
          break;
        }
      }
    }
    if (!state) return;
    const over = def.over?.(state) ?? false;
    if (!over) pause(state);
    report.players.push({
      minutes: minutes(played),
      end: over || finished ? 'played to the end' : `stopped in ${state.view}`,
      hints,
      actions,
    });
  });
  report.problems = [...problems.values()].map(({ title, met, times, hints }) => ({
    title,
    met,
    solved: times.length,
    minutes: minutes(middle(times)),
    longest: minutes(Math.max(0, ...times)),
    hints,
  }));
  report.stuck.sort((a, b) => b.minutes - a.minutes);
  report.wrong = [...wrong]
    .filter(([, { players }]) => players.size > 1)
    .map(([what, { players, reply }]) => ({ what, players: players.size, reply }))
    .sort((a, b) => b.players - a.players);
  report.misses = [...misses.values()]
    .filter(({ points, players }) => players.size > 1 || points.length > 2)
    .map(({ place, points, players }) => ({
      place,
      at: [0, 1].map((i) =>
        Math.round(points.reduce((sum, p) => sum + (p[i as 0 | 1] ?? 0), 0) / points.length),
      ) as [number, number],
      clicks: points.length,
      players: players.size,
    }))
    .sort((a, b) => b.players - a.players || b.clicks - a.clicks);
  return report;
}

/** The report as somebody reads it. */
export function writtenReport({
  players,
  problems,
  stuck,
  wrong,
  misses,
  remarks,
  lost,
}: PlayReport): string {
  const part = (title: string, lines: string[]) =>
    lines.length > 0 ? ['', `## ${title}`, '', ...lines.map((line) => `- ${line}`)] : [];
  return [
    `# How ${players.length} ${players.length === 1 ? 'person' : 'people'} played`,
    ...part(
      'Players',
      players.map(
        ({ minutes, end, hints, actions }, i) =>
          `${i + 1}: ${minutes} min, ${end}, ${actions} things done, ${hints} hints`,
      ),
    ),
    ...part(
      'Problems',
      problems.map(
        ({ title, met, solved, minutes, longest, hints }) =>
          `${title}: ${solved} of ${met} solved it, ${minutes} min in the middle, ${longest} at most, ${hints} hints`,
      ),
    ),
    ...part(
      'Where somebody got no further for a while',
      stuck.map(
        ({ player, minutes, places, open, tries }) =>
          `Player ${player}, ${minutes} min in ${places.join(', ')}. Open: ${open.join('; ') || 'nothing that has a hint'}. Tried: ${
            tries.map(([what, times]) => (times > 1 ? `${what} (${times} times)` : what)).join(', ') ||
            'nothing'
          }`,
      ),
    ),
    ...part(
      'Tried by more than one, and it did nothing',
      wrong.map(({ what, players, reply }) => `${what}, ${players} players: “${reply}”`),
    ),
    ...part(
      'Clicked where there is nothing',
      misses.map(
        ({ place, at, clicks, players }) => `${place} at ${at.join(', ')}: ${clicks} clicks of ${players}`,
      ),
    ),
    ...part(
      'What they said',
      remarks.map(({ player, place, text }) => `Player ${player} in ${place}: ${text}`),
    ),
    ...part('Could not be followed', lost),
    '',
  ].join('\n');
}
