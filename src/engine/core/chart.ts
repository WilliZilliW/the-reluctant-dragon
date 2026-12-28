import type { Exploration, Way } from './explore';
import type { Action, Flags, GameState } from './types';

/**
 * The puzzle chart of a game, drawn from the game itself: what has to happen before what. Designers draw it by hand
 * before they build. This one is drawn from what `explore` has found, and shows what has really been built.
 */

/** Something that changes for good: a thing is found, a door opens, somebody tells something. */
export interface Step {
  /** What is true from then on: `item key`, `door`, `act: court`, `puzzle chest`, `note alibi`, `sign sea`, `in cellar`. */
  facts: string[];
  /** The first thing that was found to do it. */
  by?: Action;
  /** How many different things do it. More than one means that there is a choice. */
  ways: number;
  /** The steps that always come before it, by their places in the chart. Only the nearest of them. */
  needs: number[];
  /** Nobody comes to the end without it. */
  needed: boolean;
}

export interface Chart {
  /** In an order in which they can happen. The last one is the end. */
  steps: Step[];
  /** How many steps have to be taken one after another, at least. */
  long: number;
  /** How many of the needed steps stand side by side, at every step of the way. Only ones: a story on rails. */
  wide: number[];
}

/** What is true in a state and was not at the beginning. */
function factsOf<F extends Flags>(state: GameState<F>, start: GameState<F>): string[] {
  const facts = [
    ...state.had.map((item) => `item ${item}`),
    ...state.notes.map((note) => `note ${note}`),
    ...Object.keys(state.signs)
      .filter((sign) => state.signs[sign]?.known)
      .map((sign) => `sign ${sign}`),
    ...Object.keys(state.puzzles)
      .filter((puzzle) => state.puzzles[puzzle]?.done)
      .map((puzzle) => `puzzle ${puzzle}`),
    `in ${state.view}`,
  ];
  for (const [name, value] of Object.entries(state.flags))
    if (value !== start.flags[name])
      facts.push(typeof value === 'boolean' ? (value ? name : `not ${name}`) : `${name}: ${value}`);
  return facts;
}

const END = 'the end';

/** `goal` is where the story ends, the same that `explore` was asked for. */
export function chartOf<F extends Flags>(
  { visited, ways }: Pick<Exploration<F>, 'visited' | 'ways'>,
  goal: (state: Readonly<GameState<F>>) => boolean,
): Chart {
  const start = visited[0];
  if (!start) return { steps: [], long: 0, wide: [] };
  const graph = ways();
  const from = new Set(factsOf(start, start));
  const names: string[] = [];
  const places = new Map<string, number>();
  const holds: Uint8Array[] = [];
  const mark = (fact: string, state: number) => {
    let at = places.get(fact);
    if (at === undefined) {
      at = names.push(fact) - 1;
      places.set(fact, at);
      holds.push(new Uint8Array(visited.length));
    }
    (holds[at] as Uint8Array)[state] = 1;
  };
  for (const [i, state] of visited.entries()) {
    for (const fact of factsOf(state, start)) if (!from.has(fact)) mark(fact, i);
    if (goal(state)) mark(END, i);
  }

  /** What is never met by somebody who keeps away from one thing: that needs it. */
  const needs = names.map((_, fact) => {
    const met = metWithout(graph, holds[fact] as Uint8Array, names.length, (state, seen) => {
      for (let other = 0; other < names.length; other++)
        if ((holds[other] as Uint8Array)[state]) seen[other] = 1;
    });
    return met;
  });
  const need = (one: number, other: number) => one !== other && !(needs[other] as Uint8Array)[one];

  // What always happens together is one step.
  const groups: number[][] = [];
  for (let fact = 0; fact < names.length; fact++) {
    const same = groups.find(([one]) => need(one as number, fact) && need(fact, one as number));
    if (same) same.push(fact);
    else groups.push([fact]);
  }
  const lead = groups.map(([one]) => one as number);
  const above = lead.map((one) => lead.flatMap((other, i) => (need(one, other) ? [i] : [])));
  // The nearest ones only: what another one of them needs is told by that one.
  const near = above.map((all) => all.filter((one) => !all.some((other) => above[other]?.includes(one))));
  const order = lead
    .map((_, i) => i)
    .sort((a, b) => (above[a]?.length ?? 0) - (above[b]?.length ?? 0) || a - b);
  const end = groups.findIndex((facts) => facts.some((fact) => names[fact] === END));
  if (end >= 0) order.push(...order.splice(order.indexOf(end), 1));
  const place = new Map(order.map((group, at) => [group, at]));

  const steps = order.map((group): Step => {
    const doers = doersOf(graph, holds[lead[group] as number] as Uint8Array);
    return {
      facts: (groups[group] ?? []).map((fact) => names[fact] as string),
      by: doers.values().next().value,
      ways: doers.size,
      needs: (near[group] ?? []).map((one) => place.get(one) as number).sort((a, b) => a - b),
      needed: group === end || (above[end] ?? []).includes(group),
    };
  });
  const depth: number[] = [];
  for (const [i, { needs: before }] of steps.entries())
    depth[i] = Math.max(0, ...before.map((one) => (depth[one] ?? 0) + 1));
  const wide: number[] = [];
  for (const [i, { needed }] of steps.entries())
    if (needed) wide[depth[i] as number] = (wide[depth[i] as number] ?? 0) + 1;
  return { steps, long: wide.length, wide: Array.from(wide, (n) => n ?? 0) };
}

/** Goes everywhere from the beginning, but never into a state in which `shut` holds. */
function metWithout(
  graph: Way[][],
  shut: Uint8Array,
  facts: number,
  meet: (state: number, seen: Uint8Array) => void,
): Uint8Array {
  const seen = new Uint8Array(facts);
  const been = new Uint8Array(graph.length);
  const open: number[] = shut[0] ? [] : [0];
  been[0] = 1;
  for (let state = open.pop(); state !== undefined; state = open.pop()) {
    meet(state, seen);
    for (const { to } of graph[state] ?? []) {
      if (been[to] || shut[to]) continue;
      been[to] = 1;
      open.push(to);
    }
  }
  return seen;
}

/** The different things that make it true. */
function doersOf(graph: Way[][], holds: Uint8Array): Map<string, Action> {
  const all = new Map<string, Action>();
  for (const [state, next] of graph.entries()) {
    if (holds[state]) continue;
    for (const { to, action } of next) if (holds[to]) all.set(JSON.stringify(action), action);
  }
  return all;
}

/** In words, for a chart or a list: `use key on door`. */
export function told(action: Action): string {
  switch (action.type) {
    case 'click':
      return action.hotspot;
    case 'verb':
      return `${action.verb} ${action.hotspot}`;
    case 'use':
      return `${action.item} on ${action.hotspot}`;
    case 'combine':
      return `${action.item} with ${action.on}`;
    case 'look':
      return `look at ${action.item}`;
    case 'handle':
      return `${action.verb} ${action.item}`;
    case 'choose':
      return 'talk';
    case 'ask':
      return `ask about ${action.note}`;
    case 'present':
      return `show ${action.item}`;
    case 'conclude':
      return `${action.of[0]} and ${action.of[1]}`;
    case 'try':
    case 'arrange':
      return 'puzzle';
    default: {
      const { type, ...rest } = action;
      return [type, ...Object.values(rest).filter((one) => typeof one === 'string')].join(' ');
    }
  }
}

/**
 * The chart as text for Mermaid, which GitHub draws by itself. What nobody needs for the end is left out, unless `all` is
 * asked for: then it has a dotted edge.
 */
export function mermaid({ steps }: Chart, { all = false }: { all?: boolean } = {}): string {
  const clean = (text: string) => text.replace(/["[\]{}<>|#;]/g, ' ');
  const lines = ['flowchart TD'];
  for (const [i, { facts, by, ways, needed }] of steps.entries()) {
    if (!needed && !all) continue;
    const how =
      by && !facts.includes(END)
        ? `<br><i>${clean(told(by))}${ways > 1 ? `, or ${ways - 1} more` : ''}</i>`
        : '';
    const name = `${facts.map(clean).join('<br>')}${how}`;
    lines.push(`  s${i}${facts.includes(END) ? `(["${name}"])` : `["${name}"]`}${needed ? '' : ':::loose'}`);
  }
  for (const [i, { needs, needed }] of steps.entries())
    for (const one of needs) if (needed || all) lines.push(`  s${one} ${needed ? '-->' : '-.->'} s${i}`);
  if (all) lines.push('  classDef loose stroke-dasharray: 4 4');
  return `${lines.join('\n')}\n`;
}
