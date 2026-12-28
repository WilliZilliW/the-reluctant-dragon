import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { createServer } from 'vite';
import { openGame } from './browser.mjs';

/**
 * Pictures in any style, in three steps. Run in the folder of the game, with a plan as in `view/art-plan.ts`:
 *
 *   node src/engine/tools/art.mjs sources art/plan.ts    draws what is painted over, and writes down what is asked for
 *   (whoever paints makes paintings/<name>.webp out of sources/<name>.png, for example src/engine/tools/art/paint.py)
 *   node src/engine/tools/art.mjs cut art/plan.ts        cuts the paintings for the game, and compares them with the plan
 *
 * `cut` writes the pictures into `out` of the plan, and pages to look at into `look/` of its folder. What it says is a
 * hint where to look, and not a verdict: the eye decides.
 */
const [step, file = 'art/plan.ts'] = process.argv.slice(2);
if (step !== 'sources' && step !== 'cut') throw new Error('sources or cut?');
const root = process.cwd();
const server = await createServer({ root, logLevel: 'error', server: { port: 0 } });
await server.listen();
const here = (path) => `/${relative(root, resolve(path)).replaceAll('\\', '/')}`;
const url = new URL(
  `${here(join(import.meta.dirname, 'art/index.html'))}?plan=${here(file)}`,
  server.resolvedUrls.local[0],
);
const page = await openGame(url.href);
try {
  await page.until('document.title === "ready"', 60_000);
  const { cut, out, folder } = await page.run('window.out');
  await page.run(`Promise.resolve(${step}()).then((made) => { window.made = made; })`);
  // One at a time: all of them at once are too much for one answer.
  for (const name of await page.run('Object.keys(window.made)')) {
    const data = await page.run(`window.made[${JSON.stringify(name)}]`);
    if (name === 'notes') {
      const notes = JSON.parse(data);
      console.log(
        notes.length > 0 ? `Look at these:\n- ${notes.join('\n- ')}` : 'Everything is as it was asked for',
      );
      continue;
    }
    const path =
      name === 'cut' ? cut : name.startsWith('out/') ? join(out, name.slice(4)) : join(folder, name);
    mkdirSync(dirname(resolve(path)), { recursive: true });
    writeFileSync(path, data.startsWith('data:') ? Buffer.from(data.split(',')[1], 'base64') : data);
    console.log(path);
  }
} catch (error) {
  console.log(page.problems.join('\n'));
  throw error;
} finally {
  await page.close();
  await server.close();
}
