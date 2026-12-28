import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { openGame } from './browser.mjs';
import { handsOf } from './hands.mjs';

/**
 * Does single things in a game with the mouse, one after another, and writes down all that is said. For looking at one
 * spot without playing up to it, and for trying what nobody has thought of.
 *
 *   node src/engine/tools/try.mjs src/game/game.ts click:door use:key+door choose:2 shot:open
 *   node src/engine/tools/try.mjs src/game/game.ts begin:cellar look:barrel item:key state
 *
 * | step | what it does |
 * |---|---|
 * | `begin:cellar` | goes to one of the `situations` of the game |
 * | `click:door`, `look:door` | the left and the right button on a place |
 * | `verb:push+door` | another verb of the game |
 * | `use:key+door`, `combine:key+wire`, `item:key` | a carried thing on a place, on another one, and the right button on it |
 * | `choose:2` | the second answer. The answers are written out when they come |
 * | `ask:rain`, `show:key` | something known or carried as a subject of the talk |
 * | `solve` | solves the puzzle that is open. `tap` and `type:word` are for solving it wrong |
 * | `tap:.puzzle .ready`, `press:Escape`, `type:word` | any button, by its selector, and the keyboard |
 * | `shot:open` | a picture, in `screenshots/try-open.png` |
 * | `state`, `wait:500` | what the rules know now, and a pause of so many milliseconds |
 *
 * `SIZE`, `LANGUAGE`, `CHROME` and `SLOW` are as in `playthrough.mjs`, and `PAGE` is the path of the page if it is not that of the folder.
 */
const [name, ...steps] = process.argv.slice(2);
if (!name || steps.length === 0)
  throw new Error('Which game, and what? node tools/try.mjs src/game/game.ts click:door');
const [file, exported = 'game'] = name.split('#');
const [width, height] = (process.env.SIZE ?? '1280x720').split('x').map(Number);
const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: 0 } });
await server.listen();
const engine = resolve(import.meta.dirname, '..');
const { situation } = await server.ssrLoadModule(`${engine}/core/rules.ts`);
const { solutionOf } = await server.ssrLoadModule(`${engine}/core/puzzle.ts`);
const def = (await server.ssrLoadModule(resolve(file)))[exported];
if (!def) throw new Error(`${file} exports no ${exported}`);

const url = new URL(process.env.PAGE ?? '', server.resolvedUrls.local[0]).href;
const language = process.env.LANGUAGE;
const stored = language ? { [`${def.id}.settings`]: { language } } : {};
const game = await openGame(url, { width, height, stored });
const { act } = handsOf(game, { width, def, wrong: (fault) => console.log(`  WRONG  ${fault}`) });
const kinds = {
  click: ([hotspot]) => ({ type: 'click', hotspot }),
  look: ([hotspot]) => ({ type: 'verb', verb: 'look', hotspot }),
  verb: ([verb, hotspot]) => ({ type: 'verb', verb, hotspot }),
  use: ([item, hotspot]) => ({ type: 'use', item, hotspot }),
  combine: ([item, on]) => ({ type: 'combine', item, on }),
  item: ([item]) => ({ type: 'look', item }),
  ask: ([note]) => ({ type: 'ask', note }),
  show: ([item]) => ({ type: 'present', item }),
  choose: ([n]) => ({ type: 'choose', option: Number(n) - 1 }),
};
const others = {
  begin: (id) => game.run(`running.jump(${JSON.stringify(situation(def, id))})`),
  solve: async () => {
    const state = await game.state();
    const puzzle = def.puzzles?.[state.puzzle];
    const at = puzzle && solutionOf(puzzle, state);
    if (at === undefined) throw new Error('No puzzle is open that can be solved now');
    if (!(await act({ type: 'try', at }, state))) throw new Error('This puzzle has to be solved by hand');
  },
  tap: (selector) => game.tap(selector),
  press: (key) => game.press(key),
  type: (word) => game.type(word),
  wait: (ms) => game.sleep(Number(ms)),
  shot: (to) => game.shot(`screenshots/try-${to}.png`),
  state: async () => console.log(JSON.stringify(await game.state(), null, 1)),
};
mkdirSync('screenshots', { recursive: true });
const tell = () => {
  for (const line of game.heard.splice(0)) console.log(`  ${line}`);
};
/** What the player has in front of them: answers, a puzzle, a container or a panel. */
const OPEN = `(() => {
  const { state, panels } = running;
  const answers = [...document.querySelectorAll('.options button')].map((b, i) => (i + 1) + ') ' + b.textContent.trim());
  const topics = [...document.querySelectorAll('.topics [data-topic]')].map((b) => b.dataset.topic);
  if (panels.open) return ['a panel is open'];
  if (state.puzzle !== null) return ['the puzzle ' + state.puzzle + ' is open'];
  if (state.box !== null) return ['the container ' + state.box + ' is open'];
  return [...answers, ...(topics.length ? ['to talk about: ' + topics.join(', ')] : [])];
})()`;
let open = '';
const tellOpen = async () => {
  const now = await game.run(OPEN);
  if (String(now) !== open) for (const one of now) console.log(`    ${one}`);
  open = String(now);
};
/** Listens until the player is in charge. What has been opened stays open. */
const settle = async () => {
  await game.sleep(60);
  await game.until('!running.walking', 60_000);
  await game.settle();
  tell();
  await tellOpen();
};
try {
  await game.until('!!document.querySelector(".title-screen .main:not(:disabled)")');
  await game.begin();
  await settle();
  for (const step of steps) {
    const [, kind = '', rest = ''] = step.match(/^([^:]+):?(.*)$/s) ?? [];
    console.log(step);
    if (kind in others) await others[kind](rest);
    else if (kind in kinds) {
      if (!(await act(kinds[kind](rest.split('+')), await game.state())))
        throw new Error(`Nobody knows how to do ${step} with the mouse`);
    } else
      throw new Error(`No such step: ${step}. There are ${Object.keys({ ...kinds, ...others }).join(', ')}`);
    await settle();
  }
} catch (error) {
  tell();
  console.log(`STOPPED  ${error.message}${open && `. In front of the player: ${open}`}`);
  await game.shot('screenshots/try-stopped.png').catch(() => {});
  process.exitCode = 1;
}
for (const problem of new Set(game.problems)) console.log(`WRONG  ${problem}`);
await game.close();
await server.close();
