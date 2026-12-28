import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createServer } from 'vite';

/**
 * Reads a whole game and tells what is wrong, what is said too often and what has to happen before what.
 *
 *   node src/engine/tools/review.mjs src/game/game.ts [chart.md]
 *
 * The module exports the game as `game`, or as whatever stands after a `#` in its name. The end of the story is `over` of
 * the game. The chart is written for Mermaid, which GitHub draws. `LIMIT` is how many states are looked at.
 */
const [name, chart] = process.argv.slice(2);
if (!name) throw new Error('Which game? node tools/review.mjs src/game/game.ts');
const [file, exported = 'game'] = name.split('#');
const server = await createServer({
  root: process.cwd(),
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
});
try {
  const load = (path) => server.ssrLoadModule(path);
  const engine = resolve(import.meta.dirname, '..');
  const [{ review, written }, { mermaid }] = await Promise.all([
    load(`${engine}/core/review.ts`),
    load(`${engine}/core/chart.ts`),
  ]);
  const game = (await load(resolve(file)))[exported];
  if (!game) throw new Error(`${file} exports no ${exported}`);
  const found = review(game, undefined, { limit: Number(process.env.LIMIT) || undefined });
  console.log(written(found));
  if (chart) {
    mkdirSync(dirname(resolve(chart)), { recursive: true });
    const parts = Object.entries(found.charts).map(
      ([level, one]) => `${level && `## ${level}\n\n`}\`\`\`mermaid\n${mermaid(one)}\`\`\`\n`,
    );
    writeFileSync(
      chart,
      `# What has to happen before what\n\nDrawn from the game by \`tools/review.mjs\`.\n\n${parts.join('\n')}`,
    );
    console.log(`The chart is in ${chart}`);
  }
  process.exitCode = found.faults.length > 0 ? 1 : 0;
} finally {
  await server.close();
}
