import { defineConfig } from 'vite';

/** Only for the test room and the tests. A game builds the engine with a configuration of its own. */
export default defineConfig({ root: import.meta.dirname });
