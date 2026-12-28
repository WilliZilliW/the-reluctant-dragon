import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, expect, it } from 'vitest';

/** Everything happens in repositories of this computer, and nothing goes to the net. */
const TOOL = resolve(import.meta.dirname, '../tools/publish.mjs');
let folder = '';
let game = '';
const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const publish = (...args: string[]) => {
  const { status, stdout, stderr } = spawnSync('node', [TOOL, ...args], { cwd: game, encoding: 'utf8' });
  return { status, told: stdout + stderr };
};
const repository = (name: string, origin: string) => {
  const at = join(folder, name);
  git(folder, 'init', '-q', '--bare', '-b', 'main', origin);
  git(folder, 'init', '-q', '-b', 'main', name);
  for (const [key, value] of Object.entries({
    'user.name': 'Somebody',
    'user.email': 'somebody@example.invalid',
    'commit.gpgsign': 'false',
    'tag.gpgsign': 'false',
    'push.recurseSubmodules': 'no',
    // Where this is on, git tells of a failure that is none.
    'push.negotiate': 'false',
  }))
    git(at, 'config', key, value);
  git(at, 'remote', 'add', 'origin', join(folder, origin));
};
const commit = (at: string, words: string) => {
  git(at, 'add', '-A');
  git(at, 'commit', '-q', '-m', words);
};
/** What stands in the finished game. */
const finished = (text: string) => writeFileSync(join(game, 'page.html'), text);

beforeAll(() => {
  folder = mkdtempSync(join(tmpdir(), 'publish-'));
  game = join(folder, 'tale');
  repository('tale', 'tale.git');
  mkdirSync(join(game, 'src'), { recursive: true });
  writeFileSync(join(game, '.gitignore'), 'dist/\nsrc/engine/\n');
  writeFileSync(
    join(game, 'package.json'),
    JSON.stringify({
      name: 'tale',
      type: 'module',
      scripts: { build: 'node build.js' },
      publish: { never: ['The Old Book'] },
    }),
  );
  writeFileSync(
    join(game, 'build.js'),
    "import { cpSync, mkdirSync } from 'node:fs'; mkdirSync('dist', { recursive: true }); cpSync('page.html', 'dist/index.html');",
  );
  writeFileSync(join(game, 'CREDITS.md'), '# Credits\n');
  finished('<p>A small tale</p>');
  commit(game, 'Begin');
  repository('tale/src/engine', 'engine.git');
  writeFileSync(join(game, 'src/engine/README.md'), '# An engine\n');
  commit(join(game, 'src/engine'), 'Begin');
}, 30_000);
afterAll(() => rmSync(folder, { recursive: true, force: true }));

it('builds into a folder to look at, with the credits', () => {
  expect(publish('../trial')).toMatchObject({ status: 0 });
  expect(readFileSync(join(folder, 'trial/tale/index.html'), 'utf8')).toContain('A small tale');
  expect(existsSync(join(folder, 'trial/tale/CREDITS.md'))).toBe(true);
});

it('lets out neither a word that must not be there nor a path of the computer', () => {
  finished('<p>After THE OLD BOOK</p>');
  const book = publish('../trial-2');
  expect(book.status).not.toBe(0);
  expect(book.told).toContain('the old book');
  finished(`<!-- ${homedir()}/secret -->`);
  const path = publish('../trial-3');
  expect(path.status).not.toBe(0);
  expect(path.told).toContain('Not for publishing');
  git(game, 'checkout', '-q', 'page.html');
});

it('publishes only what others can get, with an engine that is a version', () => {
  const refused = (why: string) => {
    const { status, told } = publish();
    expect(status, told).not.toBe(0);
    expect(told).toContain(why);
  };
  refused('Push main first');
  git(game, 'push', '-q', 'origin', 'main');
  refused('The engine in src/engine is not a version');
  const engine = join(game, 'src/engine');
  git(engine, 'tag', '-a', 'v1.0.0', '-m', 'v1.0.0');
  refused('Push v1.0.0 of the engine first');
  git(engine, 'push', '-q', 'origin', 'v1.0.0');
  finished('<p>Something new</p>');
  refused('Commit these first');
  git(game, 'checkout', '-q', 'page.html');

  const { status, told } = publish();
  expect(status, told).toBe(0);
  const there = join(folder, 'tale.git');
  expect(git(there, 'ls-tree', '-r', '--name-only', 'gh-pages').split('\n')).toEqual([
    '.nojekyll',
    'CREDITS.md',
    'index.html',
  ]);
  // Under the name that the game itself has, and nobody else's.
  expect(git(there, 'log', '-1', '--format=%an <%ae>', 'gh-pages')).toBe(
    'Somebody <somebody@example.invalid>',
  );
}, 60_000);
