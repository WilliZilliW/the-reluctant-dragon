import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build, createServer, preview } from 'vite';
import { openGame } from './browser.mjs';
import { handsOf } from './hands.mjs';

/**
 * Plays any game from beginning to end on the screen, with a mouse, along the shortest way that the rules know. After
 * everything it does it looks whether the screen stands where the rules do, whether everything can be reached and read,
 * and it takes a picture of every place. At the end it tells what the engine had to draw itself, because the game has no
 * picture of it yet.
 *
 *   node src/engine/tools/playthrough.mjs src/game/game.ts [folder for the pictures] [address of the page]
 *
 * Without an address the game is built first and that is played, so one can go on working at it meanwhile. An address is a
 * whole one, such as that of the published game, or the path of a page of this folder, which follows every change.
 * The module exports the game as `game`, or as whatever stands after a `#`. The end of the story is `over` of the game.
 * `BEGIN` is the name of a situation to begin from, `LIMIT` how many states are looked at to find the way, `SIZE` the size
 * of the window, `1024x576` for the smallest, and `LANGUAGE` in which of its languages the game is played. `CHROME` and `SLOW` are as in `browser.mjs`.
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
const { told } = await load(`${engine}/core/chart.ts`);
const def = (await load(resolve(file)))[exported];
if (!def) throw new Error(`${file} exports no ${exported}`);
if (!def.over) throw new Error('Nobody knows where the story ends: the game needs `over`');

/** The game as it is now, in a folder of its own. */
const built = address === undefined ? mkdtempSync(join(tmpdir(), 'played-')) : undefined;
if (built) await build({ logLevel: 'error', build: { outDir: built, emptyOutDir: true } });
const page = built && (await preview({ logLevel: 'error', build: { outDir: built }, preview: { port: 0 } }));
const url = new URL(address ?? '', (page ?? server).resolvedUrls.local[0]).href;
const language = process.env.LANGUAGE;
const stored = language ? { [`${def.id}.settings`]: { language } } : {};
const game = await openGame(url, { width, height, stored });
/** What was not as it should be. */
const faults = new Set();
/** What this machine could not do with the mouse, and did by asking the game. */
const byItself = new Set();
/** The puzzles that have been solved with the mouse. */
const solved = new Set();

const { settle, act } = handsOf(game, { width, def, wrong: (fault) => faults.add(fault) });
const q = JSON.stringify;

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
  // A talk is with somebody, so one wants to see their face, and that of whoever listens.
  const stage = document.querySelector('.stage').getBoundingClientRect();
  const texts = [...document.querySelectorAll('.captions .line:not([hidden]), .options button, .topics .chip')].filter(seen);
  for (const { id, x, y, w, h } of running.panels.open || running.state.puzzle !== null ? [] : running.picture.figures.heads) {
    const [a, b] = [running.toPixels({ x, y }), running.toPixels({ x: x + w, y: y + h })];
    const whole = (b.x - a.x) * (b.y - a.y);
    const over = texts.map((e) => e.getBoundingClientRect()).reduce((sum, t) => {
      const across = Math.min(t.right - stage.left, b.x) - Math.max(t.left - stage.left, a.x);
      const down = Math.min(t.bottom - stage.top, b.y) - Math.max(t.top - stage.top, a.y);
      return sum + Math.max(across, 0) * Math.max(down, 0);
    }, 0);
    if (over > whole * 0.2) found.push('the text lies over the face of ' + id);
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
  const where = state.talk ? `${state.view}, talk ${state.talk.id}` : state.view;
  for (const fault of await game.run(LOOK)) faults.add(`${where}: ${fault}`);
  const place = [state.view, state.variant, state.talk?.id, state.puzzle].filter(Boolean).join('-');
  if (places.has(place)) return;
  places.add(place);
  await game.shot(`${folder}/${String(places.size).padStart(3, '0')}-${place.replace(/[^\w-]/g, '_')}.png`);
}

const same = (a, b) => keyOf(a) === keyOf(b);
/** Things that happen without the player: a clock, a silence, the only answer, a step onto something. */
const alone = (action) => ['tick', 'silence', 'step', 'choose'].includes(action.type);
/** The shortest way, and if there is one, a way on which every puzzle is solved and none is passed by. */
const wayFrom = (state) => {
  const by = (more) => explore(def, def.over, { from: [state], limit: LIMIT, ...more }).shortest;
  const puzzles = Object.keys(def.puzzles ?? {}).length > 0;
  const way = (puzzles && by({ leave: ({ type }) => type === 'pass' })) || by({});
  if (!way) throw new Error('From here nobody comes to the end');
  return way;
};

let done = 0;
let covered = true;
let last = 'the beginning';
try {
  await game.until('!!document.querySelector(".title-screen .main:not(:disabled)")');
  if (language) await game.until(`document.querySelector('.stage').lang === ${q(language)}`);
  await game.shot(`${folder}/000-title.png`);
  covered = await game.run('!!running.show.cover');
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
    } else if (action.type === 'try' || action.type === 'arrange') solved.add(state.puzzle);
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
if (!covered)
  console.log('The opening screen is dark: `cover` in the presentation puts a place of the game there');
const never = Object.keys(def.puzzles ?? {}).filter((id) => !solved.has(id));
if (never.length > 0)
  console.log(`Not solved with the mouse on this way: ${never.join(', ')}. Try them with try.mjs`);
if (byItself.size > 0)
  console.log(`Not done with the mouse, but by asking the game: ${[...byItself].join(', ')}`);
for (const fault of faults) console.log(`WRONG  ${fault}`);
await game.close();
await page?.close();
await server.close();
if (built) rmSync(built, { recursive: true, force: true });
process.exitCode = faults.size > 0 ? 1 : 0;
