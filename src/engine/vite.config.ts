import { existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const root = import.meta.dirname;

/**
 * The starter and the examples stand here as they would stand in a repository of their own, where the engine is in
 * `src/engine`. Here it is the folder around them.
 */
const engineAround: Plugin = {
  name: 'engine-around',
  enforce: 'pre',
  resolveId(source, importer) {
    if (!source.startsWith('.') || !importer) return;
    const [path, query] = relative(root, resolve(dirname(importer), source))
      .replaceAll('\\', '/')
      .split('?');
    const inside = path?.match(/^(?:starter|examples\/[^/]+)\/src\/engine\/(.+)$/)?.[1];
    if (!inside) return;
    const file = ['', '.ts'].map((end) => join(root, inside + end)).find(existsSync);
    return file && (query ? `${file}?${query}` : file);
  },
};

/** Only for the test room and the tests. A game builds the engine with a configuration of its own. */
export default defineConfig({ root, plugins: [engineAround] });
