import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { openGame } from '../src/engine/tools/browser.mjs';

/**
 * A place as it is drawn or painted, to look at while one draws:
 *
 *   node art/see.mjs out.png cottage-day things=flannel,bracken part=2 people words painted
 *
 * `people` puts the cast of that part of the story into it, `words` shows where the lines and the answers lie, `areas`
 * where one can click, and `painted` takes the painting instead of the drawing.
 */
const [out, ...how] = process.argv.slice(2);
const server = await createServer({ logLevel: 'error', server: { port: 0 } });
await server.listen();
const page = await openGame(new URL('art/see.html', server.resolvedUrls.local[0]).href);
try {
  await page.until('document.title === "ready"', 60_000);
  await page.run(
    `see(...${JSON.stringify(how)}).then((made) => { window.made = made; }, (e) => { window.made = e.stack; })`,
  );
  await page.until('window.made !== undefined', 60_000);
  const data = await page.run('window.made');
  if (data.startsWith('data:')) writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
  else console.log(data);
} finally {
  if (page.problems.length > 0) console.log(page.problems.join('\n'));
  await page.close();
  await server.close();
}
