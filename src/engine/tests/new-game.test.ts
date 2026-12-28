import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, expect, it } from 'vitest';
import { draftIcon } from '../view/draft-icon';

const at = mkdtempSync(join(tmpdir(), 'new-game-'));
afterAll(() => rmSync(at, { recursive: true, force: true }));
const begin = (folder: string, title: string) =>
  execFileSync(
    process.execPath,
    [resolve(import.meta.dirname, '../tools/new-game.mjs'), join(at, folder), title, '--copy'],
    { encoding: 'utf8', stdio: 'pipe' },
  );

it('begins a new game with its own name in every file', () => {
  begin('The Small Tale', 'The Small Tale');
  const folder = join(at, 'The Small Tale');
  const read = (file: string) => readFileSync(join(folder, file), 'utf8');
  expect(read('index.html')).toContain('<title>The Small Tale</title>');
  expect(JSON.parse(read('package.json')).name).toBe('the-small-tale');
  expect(read('src/game/game.ts')).toContain("id: 'the-small-tale'");
  expect(read('src/show/presentation.ts')).toContain("title: 'The Small Tale'");
  for (const file of [
    '.git',
    '.gitignore',
    'biome.json',
    'CLAUDE.md',
    'src/engine/play.ts',
    'src/engine/docs/game-design.md',
  ])
    expect(existsSync(join(folder, file)), file).toBe(true);
  // Where the engine stands in a game, and not where it stands from the starter.
  expect(read('src/main.ts')).toContain("from './engine/play'");
  expect(read('src/game/state.ts')).toContain("from '../engine/core/types'");
  expect(read('tests/game.test.ts')).toContain("from '../src/engine/core/explore'");
  // Neither another starter nor the packages of the engine come along.
  expect(readdirSync(join(folder, 'src/engine'))).not.toContain('starter');
  expect(readdirSync(join(folder, 'src/engine'))).not.toContain('node_modules');
  const own = readdirSync(folder, { recursive: true })
    .map(String)
    .filter((file) => !file.startsWith(join('src', 'engine')) && /\.(ts|css|html|json|md)$/.test(file));
  for (const file of own) expect(read(file), file).not.toMatch(/my.adventure/i);
});

it('writes over nothing', () => {
  const folder = join(at, 'full');
  begin('full', 'Full');
  writeFileSync(join(folder, 'README.md'), 'mine');
  expect(() => begin('full', 'Again')).toThrow(/nothing in it is written over/);
  expect(readFileSync(join(folder, 'README.md'), 'utf8')).toBe('mine');
});

it('draws a card for a thing, always the same one, and safely', () => {
  const card = (id: string, name: string) => decodeURIComponent(draftIcon(id, name));
  expect(card('key', 'rusty key')).toContain('>rk<');
  expect(card('key', 'rusty key')).toBe(card('key', 'rusty key'));
  expect(card('hook', 'hook')).not.toBe(card('key', 'hook'));
  expect(card('odd', '<b> &c')).toContain('&#60;&#38;');
});
