import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { openGame } from './browser.mjs';

/**
 * Plays any game from beginning to end on the screen, with a mouse, along the shortest way that the rules know. After
 * everything it does it looks whether the screen stands where the rules do, whether everything can be reached and read,
 * and it takes a picture of every place. At the end it tells what the engine had to draw itself, because the game has no
 * picture of it yet.
 *
 *   node src/engine/tools/playthrough.mjs src/game/game.ts [folder for the pictures] [address of the page]
 *
 * The address is a whole one, such as that of the published game, or the path of a page of this folder.
 * The module exports the game as `game`, or as whatever stands after a `#`. The end of the story is `over` of the game.
 * `BEGIN` is the name of a situation to begin from, `LIMIT` how many states are looked at to find the way, `SIZE` the size
 * of the window, `1024x576` for the smallest. `CHROME` and `SLOW` are as in `browser.mjs`.
 */
const [name, folder = 'screenshots', address] = process.argv.slice(2);
if (!name) throw new Error('Which game? node tools/playthrough.mjs src/game/game.ts');
const [file, exported = 'game'] = name.split('#');
const LIMIT = Number(process.env.LIMIT) || undefined;
const [width, height] = (process.env.SIZE ?? '1280x720').split('x').map(Number);
const SLOW = Number(process.env.SLOW) || 1;
mkdirSync(folder, { recursive: true });

const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: 0 } });
await server.listen();
const engine = resolve(import.meta.dirname, '..');
const load = (path) => server.ssrLoadModule(path);
const { explore, keyOf } = await load(`${engine}/core/explore.ts`);
const { perform, possibleActions, situation } = await load(`${engine}/core/rules.ts`);
const { isTried } = await load(`${engine}/core/puzzle.ts`);
const { told } = await load(`${engine}/core/chart.ts`);
const def = (await load(resolve(file)))[exported];
if (!def) throw new Error(`${file} exports no ${exported}`);
if (!def.over) throw new Error('Nobody knows where the story ends: the game needs `over`');

const url = new URL(address ?? '', server.resolvedUrls.local[0]).href;
const game = await openGame(url, { width, height });
/** What was not as it should be. */
const faults = new Set();
/** What this machine could not do with the mouse, and did by asking the game. */
const byItself = new Set();

const q = JSON.stringify;
const css = (id) => id.replace(/["\\]/g, '\\$&');
const spot = (id) => `.hotspots [data-id="${css(id)}"]`;
const thing = (id) => `.inventory .item[data-id="${css(id)}"]`;
const is = (selector) => game.run(`!!document.querySelector(${q(selector)})`);
const held = () => game.run('running.inventory.held?.id');
const still = () => game.until('document.querySelector(".puzzle-board")?.getAnimations().length === 0');

/** Goes on until the player is in charge, and puts away what is open to be read. */
async function settle() {
  const end = Date.now() + 60_000 * SLOW;
  while (await game.run('running.busy')) {
    if (Date.now() > end) throw new Error('The game is still busy after a minute');
    if (await game.run('running.panels.open')) await game.press('Escape');
    else await game.click(width / 2, 8);
    await game.sleep(60);
  }
}
/** Brings a carried thing into sight. */
async function find(item) {
  for (const arrow of ['before', 'after'])
    for (let i = 0; i < 12 && !(await is(thing(item))); i++) {
      if (!(await is(`.inventory .${arrow}:not([hidden], [aria-disabled="true"])`))) break;
      await game.tap(`.inventory .${arrow}`);
    }
}
async function hold(item) {
  const now = await held();
  if (now === item) return;
  await find(item);
  // The right button puts back what is in the hand.
  if (now !== undefined) await game.tap(thing(item), 'right');
  await game.tap(thing(item));
}
/** A place that something else covers can still be reached with the keyboard, but the player should not have to. */
async function reach(id, button) {
  try {
    await game.tap(spot(id), button);
  } catch (error) {
    if (!/^(missing|covered)/.test(error.message)) throw error;
    const seen = await game.run(`(() => { const e = document.querySelector(${q(spot(id))}); e?.focus();
      const b = e?.getBoundingClientRect(); return b && b.right > 0 && b.left < innerWidth ? 'covered' : e ? 'outside' : 'missing'; })()`);
    if (seen === 'missing') throw error;
    if (seen === 'covered') faults.add(`${id} is covered by something else`);
    await game.sleep(700);
    await game.press('Enter', 1, { shift: button === 'right' });
  }
}
/** Takes one thing out of a menu, if one has opened. */
async function choose(verb) {
  if (await is('.verb-menu:not([hidden])')) await game.tap(`.verb-menu [data-verb="${verb}"]`);
}
async function chip(kind, id) {
  const one = `.topics [data-topic="${kind}:${css(id)}"]`;
  const shut = `.topics details:not([open]):has([data-topic="${kind}:${css(id)}"]) summary`;
  if (await is(shut)) await game.tap(shut);
  await game.sleep(400);
  await game.tap(one);
}

/** Solves the puzzle that is open. False if this machine does not know how. */
async function solve(puzzle, at) {
  await still();
  const count = (n, selector) => `.puzzle ${selector}:nth-child(${n + 1})`;
  const now = async () => (await game.state()).puzzles[await game.run('running.state.puzzle')]?.at;
  if ('dials' in puzzle) {
    if (puzzle.dials.some(({ turns }) => turns)) return false;
    for (const i of at.keys())
      for (let n = 0; n < 40 && ((await now())?.[i] ?? 0) !== at[i]; n++) {
        await game.tap(`${count(i, '.dial')} .step.next`);
        await game.sleep(60);
      }
  } else if ('word' in puzzle) await game.type(at);
  else if ('gaps' in puzzle)
    for (const [gap, word] of Object.entries(at)) {
      await game.tap(`.bank [data-word="${css(word)}"]`);
      await game.tap(`.gap[data-gap="${css(gap)}"]`);
    }
  else if ('keys' in puzzle) for (const key of at) await game.tap(`.key[data-key="${css(key)}"]`);
  else if ('pieces' in puzzle) {
    if (Object.values(at).some(({ turn }) => turn)) return false;
    for (const [piece, { in: place }] of Object.entries(at)) {
      if (place === undefined || (await now())?.[piece]?.in === place) continue;
      await game.tap(`.piece[data-piece="${css(piece)}"]`);
      await game.tap(`.place[data-place="${css(place)}"]`);
    }
  } else return false;
  if (isTried(puzzle) && !('keys' in puzzle)) await game.tap('.puzzle .ready');
  return true;
}

/** Does with the mouse what the rules call an action. False if there is no way to. */
async function act(action, state) {
  switch (action.type) {
    case 'click':
      if ((await held()) !== undefined) await game.click(width / 2, 8, 'right');
      await reach(action.hotspot);
      return choose('').then(() => true);
    case 'verb':
      await reach(action.hotspot, 'right');
      return choose(action.verb).then(() => true);
    case 'use':
      await hold(action.item);
      await reach(action.hotspot);
      return true;
    case 'combine':
      await hold(action.item);
      await find(action.on);
      await game.tap(thing(action.on));
      return true;
    case 'look':
    case 'handle':
      if (state.box !== null) return false;
      await find(action.item);
      await game.tap(thing(action.item), 'right');
      return choose(action.verb ?? 'look').then(() => true);
    case 'choose':
      await game.sleep(400);
      await game.tap(`.options button:nth-child(${action.option + 1})`);
      return true;
    case 'ask':
      return chip('ask', action.note).then(() => true);
    case 'present':
      return chip('present', action.item).then(() => true);
    case 'conclude':
      await game.press('n');
      for (const note of action.of) await game.tap(`.notebook [data-note="${css(note)}"]`);
      await game.press('Escape');
      return true;
    case 'become':
      return game.tap(`[data-hero="${css(action.hero)}"]`).then(() => true);
    case 'take':
      return game.tap(`.container-box .item[data-id="${css(action.item)}"]`).then(() => true);
    case 'put':
      await find(action.item);
      return game.tap(thing(action.item)).then(() => true);
    case 'shut':
      return game.tap('.container-box .close').then(() => true);
    case 'leave':
      return game.press('Escape').then(() => true);
    case 'try':
    case 'arrange':
      return solve(def.puzzles[state.puzzle], action.at);
    default:
      return false;
  }
}

/** What stands on the screen that nobody can read or hit. */
const LOOK = `(() => {
  const found = [];
  const seen = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && !e.closest('[hidden]') && getComputedStyle(e).visibility !== 'hidden'; };
  const wide = (e) => { const all = document.createRange(); all.selectNodeContents(e); return all.getBoundingClientRect().width; };
  for (const e of document.querySelectorAll('.captions .line:not([hidden]), .options button, .goal, .topics .chip, .puzzle button, .hud button, .ending-panel button')) {
    if (!seen(e)) continue;
    const b = e.getBoundingClientRect();
    const words = (e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 60);
    if (wide(e) > b.width + 2) found.push('does not fit: ' + words);
    if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) found.push('outside the window: ' + words);
    if (e.matches('button') && Math.min(b.width, b.height) < 43.5) found.push('too small to hit: ' + words);
  }
  if (running.busy || running.panels.open || running.state.talk || running.state.puzzle !== null || running.state.box !== null) return found;
  for (const e of document.querySelectorAll('.hotspots [data-id]')) {
    const b = e.getBoundingClientRect();
    // What is outside a wide place comes into sight when somebody goes there.
    if (b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight) continue;
    let hits = 0;
    for (let x = 1; x < 12; x++) for (let y = 1; y < 12; y++) {
      const top = document.elementFromPoint(b.x + (b.width * x) / 12, b.y + (b.height * y) / 12);
      if (top && (top === e || e.contains(top))) hits++;
    }
    if (hits === 0) found.push('covered by something else: ' + e.getAttribute('data-id'));
  }
  return found;
})()`;

const places = new Set();
async function look(state) {
  for (const fault of await game.run(LOOK)) faults.add(`${state.view}: ${fault}`);
  const place = [state.view, state.variant, state.talk?.id, state.puzzle].filter(Boolean).join('-');
  if (places.has(place)) return;
  places.add(place);
  await game.shot(`${folder}/${String(places.size).padStart(3, '0')}-${place.replace(/[^\w-]/g, '_')}.png`);
}

const same = (a, b) => keyOf(a) === keyOf(b);
/** Things that happen without the player: a clock, a silence, the only answer, a step onto something. */
const alone = (action) => ['tick', 'silence', 'step', 'choose'].includes(action.type);
const wayFrom = (state) => {
  const { shortest } = explore(def, def.over, { from: [state], limit: LIMIT });
  if (!shortest) throw new Error('From here nobody comes to the end');
  return shortest;
};

let done = 0;
let last = 'the beginning';
try {
  await game.until('!!document.querySelector(".title-screen .main:not(:disabled)")');
  await game.shot(`${folder}/000-title.png`);
  await game.begin();
  if (process.env.BEGIN) await game.run(`running.jump(${q(situation(def, process.env.BEGIN))})`);
  await settle();
  let state = await game.state();
  let way = wayFrom(state);
  console.log(`${way.length} things to do`);
  while (!def.over(state)) {
    await look(state);
    const action = way.shift();
    if (!action) throw new Error('The way is at its end, and the story is not');
    last = told(action);
    const wanted = perform(def, state, action).state;
    if (process.env.LOUD) console.log(`${++done}. ${last}`);
    else done++;
    const waited = action.type === 'tick' || action.type === 'silence';
    if (waited) {
      // It comes by itself, but nobody waits for minutes here.
      const until = Date.now() + 15_000;
      while (Date.now() < until && !same(await game.state(), wanted)) await game.sleep(200);
    }
    if (!same(await game.state(), wanted) && !(await act(action, state))) {
      byItself.add(last);
      await game.run(`running.act(${q(action)})`);
    }
    await game.sleep(40);
    await game.until('!running.walking', 60_000);
    await settle();
    let now = await game.state();
    if (!same(now, wanted)) {
      // Something may still be on its way.
      await game.sleep(500 * SLOW);
      await settle();
      now = await game.state();
    }
    if (!same(now, wanted)) {
      const more = possibleActions(def, wanted).filter(alone);
      if (!more.some((one) => same(perform(def, wanted, one).state, now)))
        throw new Error(`After it the rules say\n${keyOf(wanted)}\nand the screen\n${keyOf(now)}`);
      way = wayFrom(now);
    }
    state = now;
  }
  await look(state);
  console.log(`Played to the end: ${done} things, ${places.size} pictures in ${folder}`);
} catch (error) {
  await game.shot(`${folder}/stopped.png`).catch(() => {});
  faults.add(`It stopped at ${last}: ${error.message}`);
}
for (const problem of new Set(game.problems)) faults.add(problem);
const drafts = await game.run('[...(running.drafts ?? [])].sort()').catch(() => []);
if (drafts.length > 0) console.log(`Drawn by the engine, without a picture of its own: ${drafts.join(', ')}`);
if (byItself.size > 0)
  console.log(`Not done with the mouse, but by asking the game: ${[...byItself].join(', ')}`);
for (const fault of faults) console.log(`WRONG  ${fault}`);
await game.close();
await server.close();
process.exitCode = faults.size > 0 ? 1 : 0;
