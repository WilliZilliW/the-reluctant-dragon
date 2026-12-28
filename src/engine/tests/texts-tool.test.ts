import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, expect, it } from 'vitest';

const at = mkdtempSync(join(tmpdir(), 'texts-'));
afterAll(() => rmSync(at, { recursive: true, force: true }));
const starter = resolve(import.meta.dirname, '../starter');
const file = join(at, 'fi.ts');
const run = (...args: string[]) => {
  const { stdout, stderr, status } = spawnSync(process.execPath, ['../tools/texts.mjs', ...args], {
    cwd: starter,
    encoding: 'utf8',
    env: { ...process.env, OUT: file },
  });
  return { said: stdout + stderr, status };
};

it('collects the texts of a whole game, keeps what is translated, and tells what is missing', () => {
  expect(run('fi').status).toBe(0);
  const first = readFileSync(file, 'utf8');
  const empty = first.match(/: "",$/gm)?.length ?? 0;
  expect(empty).toBeGreaterThan(40);

  // One of them is translated, and another one was in the game before.
  const text = /^ {2}("(?:[^"\\*<]|\\.)+"): "",$/m.exec(first)?.[1] as string;
  writeFileSync(
    file,
    first
      .replace(`${text}: ""`, `${text}: "Suomeksi"`)
      .replace(/\};\s*$/, '  "Gone for good": "Poissa",\n};\n'),
  );
  run('fi');
  const second = readFileSync(file, 'utf8');
  expect(second).toContain(`${text}: "Suomeksi",`);
  expect(second).toContain('"Gone for good": "Poissa"');

  const check = run('fi', '--check');
  expect(check.status).toBe(1);
  expect(check.said).toContain(`1 of ${empty} texts are translated`);
  expect(readFileSync(file, 'utf8')).toBe(second);

  // What is printed to be read can be filled in, and nothing else is printed with it.
  const reading = spawnSync(process.execPath, ['../tools/texts.mjs', 'fi', '--read'], {
    cwd: starter,
    encoding: 'utf8',
    env: { ...process.env, OUT: file },
  }).stdout;
  expect(reading).toMatch(/^## .+\n/);
  expect(reading).toContain('\nSuomeksi\n');
  const [other] = /^= .+$/m.exec(reading) ?? [];
  writeFileSync(join(at, 'new.txt'), reading.replace(other as string, 'Toinen'));
  expect(run('fi', '--fill', join(at, 'new.txt')).said).toContain(`2 of ${empty} texts are translated`);
  expect(readFileSync(file, 'utf8')).toContain(': "Toinen",');

  run('fi', '--clean');
  expect(readFileSync(file, 'utf8')).not.toContain('Gone for good');
}, 60_000);

it('does nothing with what it does not understand', () => {
  expect(run().said).toContain('Which language?');
  expect(run('../fi').said).toContain('Which language?');
  expect(run('fi', '--chekc').said).toContain('--chekc');
}, 30_000);
