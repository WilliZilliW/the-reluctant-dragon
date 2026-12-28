import { resolve } from 'node:path';
import { build } from 'vite';
import { expect, test, vi } from 'vitest';

test('a finished game has nothing in it that is for whoever makes it', async () => {
  const root = resolve(import.meta.dirname, '..');
  // The tests set this to their own name, and a build asks it what it is for.
  vi.stubEnv('NODE_ENV', 'production');
  const made = await build({
    root,
    logLevel: 'silent',
    build: {
      write: false,
      minify: false,
      target: 'esnext',
      rolldownOptions: { input: resolve(root, 'tests/room/bare.html'), external: ['phaser'] },
    },
  });
  vi.unstubAllEnvs();
  const files = [made].flat().flatMap((one) => ('output' in one ? one.output : []));
  const code = files.map((file) => ('code' in file ? file.code : String(file.source))).join('\n');
  expect(code).toContain('Not with that.');
  expect(code).not.toContain('maker-drawing');
  expect(code).not.toContain('Making');
  expect(code).not.toContain('begin=');
}, 60_000);
