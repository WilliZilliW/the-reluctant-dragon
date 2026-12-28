import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createServer } from 'vite';
import { openGame } from '../src/engine/tools/browser.mjs';

/** `node art/see.mjs out.png figure dragon rest,sleeps 0.8`: a picture of what is drawn, to look at. */
const [out, what, ...how] = process.argv.slice(2);
const server = await createServer({ logLevel: 'error', server: { port: 0 } });
await server.listen();
const page = await openGame(new URL('art/see.html', server.resolvedUrls.local[0]).href);
try {
  await page.until('document.title === "ready"', 60_000);
  await page.run(
    `see[${JSON.stringify(what)}](...${JSON.stringify(how)}).then((made) => { window.made = made; }, (e) => { window.made = 'error ' + e.stack; })`,
  );
  await page.until('window.made !== undefined', 60_000);
  const kind = await page.run('typeof window.made');
  const names = kind === 'string' ? [''] : await page.run('Object.keys(window.made)');
  for (const name of names) {
    const data = await page.run(name ? `window.made[${JSON.stringify(name)}]` : 'window.made');
    // `node art/see.mjs - cut full` writes what the game needs.
    const path =
      name === 'cut' ? `src/show/${how[0]}.json` : name ? name.replace('out/', `public/art/${how[0]}/`) : out;
    if (name) mkdirSync(dirname(path), { recursive: true });
    if (data.startsWith('data:')) writeFileSync(path, Buffer.from(data.split(',')[1], 'base64'));
    else if (name) writeFileSync(path, data);
    else console.log(data);
  }
} finally {
  if (page.problems.length > 0) console.log(page.problems.join('\n'));
  await page.close();
  await server.close();
}
