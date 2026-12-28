import { execFileSync, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';

/**
 * Builds a game and puts it on GitHub Pages. Run in the folder of the game.
 *
 *   node src/engine/tools/publish.mjs            builds, checks and publishes
 *   node src/engine/tools/publish.mjs ../trial   only builds and checks, into that folder
 *
 * What is published is always a commit that GitHub has too, with a version of the engine that has been pushed. Only the
 * finished files go there, into a branch of their own that is replaced every time.
 *
 * `publish.never` in package.json of the game lists words that must never be in what is published, for example
 * `"publish": { "never": ["the name of the book"] }`. Paths of this computer are always looked for.
 */
const root = process.cwd();
const only = process.argv[2];
const BRANCH = 'gh-pages';
const settings = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const never = (settings.publish?.never ?? []).map((word) => word.toLowerCase());
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
let from = '';
let origin = '';

if (!only) {
  const branch = git(root, 'branch', '--show-current');
  const changed = git(root, 'status', '--porcelain');
  if (changed)
    throw new Error(`Commit these first, so that what gets published can be found again:\n${changed}`);
  origin = git(root, 'remote', 'get-url', 'origin');
  const [there] = git(root, 'ls-remote', 'origin', `refs/heads/${branch}`).split('\t');
  if (!branch || there !== git(root, 'rev-parse', 'HEAD'))
    throw new Error(`Push ${branch || 'a branch'} first`);
  from = `${branch} ${git(root, 'rev-parse', '--short', 'HEAD')}`;
  const engine = (...args) =>
    spawnSync('git', ['-C', 'src/engine', ...args], { cwd: root, encoding: 'utf8' }).stdout.trim();
  const version = engine('describe', '--exact-match', '--tags', '--match', 'v*', 'HEAD');
  if (!version) throw new Error('The engine in src/engine is not a version. Check out one of its tags');
  if (!engine('ls-remote', '--tags', 'origin', `${version}*`).includes(engine('rev-parse', 'HEAD')))
    throw new Error(`Push ${version} of the engine first`);
  console.log(`${from} with the engine ${version}`);
}

// Windows finds npm only by way of a shell.
const build = spawnSync('npm', ['run', 'build'], {
  cwd: root,
  encoding: 'utf8',
  shell: process.platform === 'win32',
});
if (build.status !== 0) throw new Error(`Not built:\n${(build.stdout + build.stderr).slice(-3000)}`);

const work = only ? resolve(only) : mkdtempSync(join(tmpdir(), 'pages-'));
const site = join(work, settings.name ?? basename(root));
if (existsSync(site)) throw new Error(`${site} is there already`);
mkdirSync(site, { recursive: true });
cpSync(join(root, 'dist'), site, { recursive: true });
// The licences of what is in the game go with it.
if (existsSync(join(root, 'CREDITS.md'))) cpSync(join(root, 'CREDITS.md'), join(site, 'CREDITS.md'));
// Without this GitHub leaves out files that it takes for its own.
writeFileSync(join(site, '.nojekyll'), '');

const files = readdirSync(site, { recursive: true })
  .map((file) => join(site, String(file)))
  .filter((file) => statSync(file).isFile());
const leaks = files.flatMap((file) => {
  if (!/\.(html|js|css|json|txt|md|webmanifest|map|svg)$/.test(file)) return [];
  const text = readFileSync(file, 'utf8').toLowerCase();
  const home = homedir().toLowerCase();
  return [`${home}/`, `${home}\\`, '/users/', '/home/', '\\users\\', ...never]
    .filter((word) => text.includes(word))
    .map((word) => `${file}: ${word}`);
});
if (leaks.length > 0) throw new Error(`Not for publishing:\n${leaks.join('\n')}`);
const size = files.reduce((sum, file) => sum + statSync(file).size, 0) / 1e6;
console.log(`${files.length} files, ${size.toFixed(1)} MB in ${site}`);

if (!only) {
  // The author is the one that the game itself has.
  const author = ['user.name', 'user.email'].map((name) => [name, git(root, 'config', name)]);
  git(site, 'init', '-q', '-b', BRANCH);
  for (const [name, value] of author) git(site, 'config', name, value);
  git(site, 'add', '-A');
  git(site, 'commit', '-q', '-m', `The game as of ${from}`);
  git(site, 'push', '-q', '--force', origin, BRANCH);
  rmSync(work, { recursive: true, force: true });
  const [, owner, name] = origin.match(/[/:]([^/:]+)\/([^/]+?)(?:\.git)?$/) ?? [];
  console.log(`Published. In a minute or two at https://${owner?.toLowerCase()}.github.io/${name}/`);
}
