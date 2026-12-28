import { existsSync, mkdirSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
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
 * While drawing and painting:
 *
 *   node src/engine/tools/art.mjs see hero rest walk-3 rest~cross~a rest/back    one figure in these positions
 *   node src/engine/tools/art.mjs again film-hero-2                              puts a painting aside
 *
 * What is put aside goes into `turned-down/`, to compare. `paint.py` then paints it anew with another seed.
 *
 * `cut` writes the pictures into `out` of the plan, and pages to look at into `look/` of its folder. What it says is a
 * hint where to look, and not a verdict: the eye decides.
 */
const [step, ...rest] = process.argv.slice(2);
const file = rest.find((word) => word.endsWith('.ts')) ?? 'art/plan.ts';
const words = rest.filter((word) => word !== file);
if (!['sources', 'cut', 'see', 'again'].includes(step)) throw new Error('sources, cut, see or again?');
if (words.length === 0 && (step === 'see' || step === 'again')) throw new Error(`${step} what?`);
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
  if (step === 'again') {
    const [from, to] = [join(folder, 'paintings'), join(folder, 'turned-down')];
    const found = readdirSync(from).filter((one) => words.includes(one.replace(/\.\w+$/, '')));
    if (found.length < words.length)
      throw new Error(`Only these are painted: ${readdirSync(from).join(', ')}`);
    mkdirSync(to, { recursive: true });
    for (const one of found) {
      let n = 1;
      while (existsSync(join(to, one.replace(/(\.\w+)$/, `-${n}$1`)))) n++;
      renameSync(join(from, one), join(to, one.replace(/(\.\w+)$/, `-${n}$1`)));
      console.log(join(to, one.replace(/(\.\w+)$/, `-${n}$1`)));
    }
  }
  const asked =
    step === 'see' ? `see(${JSON.stringify(words[0])}, ${JSON.stringify(words.slice(1))})` : `${step}()`;
  if (step !== 'again') await page.run(`Promise.resolve(${asked}).then((made) => { window.made = made; })`);
  // One at a time: all of them at once are too much for one answer.
  for (const name of await page.run('Object.keys(window.made)')) {
    const data = await page.run(`window.made[${JSON.stringify(name)}]`);
    if (name === 'notes') {
      const notes = JSON.parse(data);
      if (step === 'see') continue;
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
