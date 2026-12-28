import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';

/**
 * Tells from what people did in a test version where they got stuck, what they tried and what they said:
 *
 *   node src/engine/tools/record.mjs src/game/game.ts played-1.json played-2.json ...
 *
 * The files are those that players save from the settings of a game with `record`. Everything is played once more by the
 * rules of the game as they are now. `STUCK` is after how many minutes without getting further somebody counts as stuck.
 */
const [name, ...files] = process.argv.slice(2);
if (!name || files.length === 0) throw new Error('node tools/record.mjs src/game/game.ts played.json ...');
const [file, exported = 'game'] = name.split('#');
const server = await createServer({
  root: process.cwd(),
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
});
try {
  const { readRecords, writtenReport } = await server.ssrLoadModule(
    resolve(import.meta.dirname, '../core/record.ts'),
  );
  const game = (await server.ssrLoadModule(resolve(file)))[exported];
  if (!game) throw new Error(`${file} exports no ${exported}`);
  const records = files.map((one) => JSON.parse(readFileSync(one, 'utf8')));
  console.log(
    writtenReport(readRecords(game, records, { stuckAfter: Number(process.env.STUCK) || undefined })),
  );
} finally {
  await server.close();
}
