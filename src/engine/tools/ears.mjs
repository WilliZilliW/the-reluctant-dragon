import { execFile, spawn } from 'node:child_process';
import { join } from 'node:path';
import { promisify } from 'node:util';

/** A file of any kind as numbers: the left and the right side, 48 000 a second. */
export async function decode(file) {
  const { stdout } = await promisify(execFile)(
    'ffmpeg',
    ['-v', 'error', '-i', file, '-ac', '2', '-ar', '48000', '-f', 'f32le', '-'],
    { encoding: 'buffer', maxBuffer: 2 ** 30 },
  );
  const all = new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + stdout.byteLength));
  return [0, 1].map((side) => Float64Array.from({ length: all.length / 2 }, (_, i) => all[i * 2 + side]));
}

/**
 * How well each of the words describes each of the files, as a list of `{ word: number }`. A model listens, see `hear.py`:
 * `EARS` is its folder, and `PYTHON` the Python that has the packages for it.
 */
export async function hear(files, words) {
  const { EARS, PYTHON = 'python3' } = process.env;
  if (!EARS)
    throw new Error('EARS=<folder of the model> is missing: src/engine/docs/sound.md tells where to get it');
  const all = [...new Set(words)];
  const answer = await new Promise((done, fail) => {
    const python = spawn(PYTHON, [join(import.meta.dirname, 'hear.py'), EARS]);
    let [out, wrong] = ['', ''];
    python.stdout.on('data', (some) => {
      out += some;
    });
    python.stderr.on('data', (some) => {
      wrong += some;
    });
    python.on('error', fail);
    python.on('close', (code) =>
      code === 0 ? done(out) : fail(new Error(`hear.py: ${wrong.trim().split('\n').at(-1)}`)),
    );
    python.stdin.end(JSON.stringify({ files, words: all }));
  });
  return JSON.parse(answer).map((row) => Object.fromEntries(row.map((x, i) => [all[i], x])));
}
