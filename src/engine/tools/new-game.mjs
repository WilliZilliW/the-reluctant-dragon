import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

/**
 * Begins a new game: copies the starter into a new folder and gives it its name. The game can be played at once.
 *
 *   node tools/new-game.mjs ../the-lost-loaf "The Lost Loaf"
 *
 * The folder becomes a git repository with the engine as a submodule, on the newest version. With `--copy` it gets a
 * copy of the engine as it stands here instead, for trying something that is not a version yet.
 */
const [folder, title, ...more] = process.argv.slice(2);
if (!folder || !title || title.startsWith('--'))
  throw new Error('Where, and what is it called? node tools/new-game.mjs ../the-lost-loaf "The Lost Loaf"');
const engine = resolve(import.meta.dirname, '..');
const to = resolve(folder);
if (existsSync(to) && readdirSync(to).some((name) => name !== '.git'))
  throw new Error(`${to} is not empty, and nothing in it is written over`);
const id = basename(to)
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-');
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();

mkdirSync(to, { recursive: true });
cpSync(join(engine, 'starter'), to, { recursive: true });
// Under their own names these would already work inside the engine.
renameSync(join(to, '_gitignore'), join(to, '.gitignore'));
renameSync(join(to, '_biome.json'), join(to, 'biome.json'));
for (const file of readdirSync(to, { recursive: true })) {
  const path = join(to, String(file));
  if (!/\.(ts|css|html|json|md)$/.test(path)) continue;
  const text = readFileSync(path, 'utf8');
  writeFileSync(path, text.replaceAll('My Adventure', title).replaceAll('my-adventure', id));
}

if (more.includes('--copy')) {
  const left = /^(node_modules|dist|screenshots|\.git|starter|examples)$/;
  for (const name of readdirSync(engine))
    if (!left.test(name)) cpSync(join(engine, name), join(to, 'src/engine', name), { recursive: true });
  console.log(`${to} has a copy of the engine as it is now. Make it a submodule before the game is pushed.`);
} else {
  if (!existsSync(join(to, '.git'))) git(to, 'init', '-q', '-b', 'main');
  const [version] = git(engine, 'tag', '--list', 'v*', '--sort=-v:refname').split('\n');
  if (!version) throw new Error('The engine has no version yet. Fetch its tags with `git fetch --tags`');
  git(to, 'submodule', 'add', '-q', git(engine, 'remote', 'get-url', 'origin'), 'src/engine');
  git(to, '-C', 'src/engine', 'checkout', '-q', version);
  // Git then refuses to push a game that points at an engine nobody else can get.
  git(to, 'config', 'push.recurseSubmodules', 'check');
  console.log(`${to} stands on ${version} of the engine.`);
}
console.log(`Next: cd ${folder} && npm install && npm run dev
Then read CLAUDE.md and docs/plan.md there, and src/engine/docs/from-a-book.md.`);
