import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { createServer } from 'vite';

/**
 * Collects every text of a game into the table of another language, and tells what is not translated yet.
 *
 *   node src/engine/tools/texts.mjs fi                        writes src/texts/fi.ts, or adds what is new to it
 *   node src/engine/tools/texts.mjs fi --check                only tells what is missing or wrong
 *   node src/engine/tools/texts.mjs fi --clean                leaves out what is no longer in the game
 *   node src/engine/tools/texts.mjs fi --read                 prints only the translation, a line for each text
 *   node src/engine/tools/texts.mjs fi --fill new.txt         takes lines into the table, written as --read prints them
 *
 * What has been translated stays. A text that has changed is new, and what it was before is told above it. The game is
 * `game` of `src/game/game.ts` and `presentation` of `src/show/presentation.ts`: `GAME` and `SHOW` tell of others, with the
 * name after a `#`. `OUT` is another file for the table, and `LIMIT` how many states are looked at.
 */
const [tag, ...options] = process.argv.slice(2);
if (!tag || !/^[a-z]{2,3}(-[a-z0-9]{1,8})*$/i.test(tag))
  throw new Error('Which language? node tools/texts.mjs fi');
const written = options.includes('--fill') ? options.splice(options.indexOf('--fill'), 2)[1] : undefined;
if (process.argv.includes('--fill') && !written) throw new Error('Fill from which file? --fill new.txt');
const [only, clean, read] = ['--check', '--clean', '--read'].map((one) => options.includes(one));
const strange = options.filter((one) => !['--check', '--clean', '--read'].includes(one));
if (strange.length > 0) throw new Error(`Nobody knows what ${strange.join(' ')} is`);

const file = resolve(process.env.OUT ?? `src/texts/${tag}.ts`);
const engine = resolve(import.meta.dirname, '..');
const server = await createServer({
  root: process.cwd(),
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
});
try {
  const load = (path) => server.ssrLoadModule(path);
  const thing = async (told, usual, name) => {
    const [path, exported = name] = (told ?? usual).split('#');
    if (told === undefined && !existsSync(path)) return undefined;
    const found = (await load(resolve(path)))[exported];
    if (!found) throw new Error(`${path} exports no ${exported}`);
    return found;
  };
  const [{ filledFrom, readingOf, scriptOf, tableOf, untranslated }, game, show] = [
    await load(`${engine}/core/texts.ts`),
    await thing(process.env.GAME, 'src/game/game.ts', 'game'),
    await thing(process.env.SHOW, 'src/show/presentation.ts', 'presentation'),
  ];
  if (!game) throw new Error('There is no src/game/game.ts. Tell where the game is with GAME');
  const { entries, needed } = scriptOf(game, show, Number(process.env.LIMIT) || undefined);
  let before = existsSync(file) ? ((await load(file)).texts ?? {}) : {};
  if (written) before = filledFrom(entries, readFileSync(written, 'utf8'), before);

  if (read) process.stdout.write(readingOf(entries, before));
  else if (!only) {
    const from = relative(dirname(file), `${engine}/core/phrase.ts`)
      .replaceAll('\\', '/')
      .replace(/\.ts$/, '');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, tableOf(entries, before, { from, clean }));
    try {
      const biome = resolve('node_modules/.bin/biome');
      if (existsSync(biome))
        execFileSync(process.execPath, [biome, 'format', '--write', file], { stdio: 'ignore' });
    } catch {
      // A game may leave its tables out of what is looked at.
    }
  }
  // What is read goes into a file or to somebody who reads it, and nothing else with it.
  const tell = read ? console.error : console.log;
  const gaps = untranslated(before, needed);
  const missing = gaps.filter((gap) => gap.startsWith('missing: '));
  const wrong = gaps.filter((gap) => !gap.startsWith('missing: '));
  const count = (text) => text.match(/\p{L}+/gu)?.length ?? 0;
  const all = entries.reduce((sum, { text }) => sum + count(text), 0);
  const open = missing.reduce((sum, gap) => sum + count(gap.slice(9)), 0);
  tell(
    `${relative(process.cwd(), file)}: ${entries.length - missing.length} of ${entries.length} texts are translated, ${all - open} of ${all} words`,
  );
  if (only) for (const gap of missing.slice(0, 20)) tell(gap.replaceAll('\n', ' '));
  if (only && missing.length > 20) tell(`and ${missing.length - 20} more`);
  for (const one of wrong) tell(`! ${one.replaceAll('\n', ' ')}`);
  if (!existsSync(`${engine}/view/words-${tag}.ts`))
    tell(
      `The engine has no words of its own in ${tag}: give them as \`words\` of the language, all that are in view/words.ts`,
    );
  process.exitCode = only && gaps.length > 0 ? 1 : 0;
} finally {
  await server.close();
}
