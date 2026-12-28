import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'vite';
import { decode, hear } from './ears.mjs';
import { politely } from './politely.mjs';

/**
 * Looks for recordings in libraries that let a tool load them and a game use them, and prints what goes into `art/sounds.ts`:
 *
 *   node src/engine/tools/find-sound.mjs door creak            what there is, with its length, its maker and its licence
 *   node src/engine/tools/find-sound.mjs door creak --under 5  nothing longer than five seconds
 *   node src/engine/tools/find-sound.mjs door creak --free     only where nobody has to be named
 *   node src/engine/tools/find-sound.mjs medieval flute --music
 *   node src/engine/tools/find-sound.mjs door creak --hear "a heavy old door creaks open"
 *
 * With `--hear` it loads those that it has found, listens to them, and puts first what sounds most like these words. It needs
 * a model for that, see `ears.mjs`.
 *
 * The libraries: FSD50K, which has fifty thousand recordings from Freesound, Wikimedia Commons, and for music Incompetech.
 * Their lists are loaded once and kept in `node_modules/.cache`. Commons counts how often one asks, so it can take a minute.
 */
const rest = process.argv.slice(2);
const numberAfter = (name, other) => (rest.includes(name) ? Number(rest[rest.indexOf(name) + 1]) : other);
const [under, over, most] = [
  numberAfter('--under', Number.POSITIVE_INFINITY),
  numberAfter('--over', 0),
  numberAfter('--most', 12),
];
const words = rest
  .filter(
    (word, i) => !word.startsWith('--') && !['--under', '--over', '--most', '--hear'].includes(rest[i - 1]),
  )
  .flatMap((word) => word.toLowerCase().split(/\s+/));
if (words.length === 0) throw new Error('What are you looking for?');

const plain = (html) =>
  String(html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#0?39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
const seconds = (length) => length.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
const said = (one) => `'${one.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;

const cache = join('node_modules', '.cache', 'find-sound');
/** A list of a library, loaded once. */
async function list(name, address) {
  const file = join(cache, name);
  if (!existsSync(file)) {
    mkdirSync(cache, { recursive: true });
    writeFileSync(file, await (await politely(address)).text());
  }
  return readFileSync(file, 'utf8');
}

// The beginning of a word: `creak` finds `creaking`, but not `bull` the `bullet`.
const heads = words.map(
  (word) => new RegExp(`(^|[^a-z])${word.replace(/[^\w]/g, '.')}(s|es|ed|ing|y|ling)?([^a-z]|$)`, 'i'),
);
/** Those that have all the words, best first, or most of them if none has all. A title counts more than a tag. */
function best(all) {
  const scored = all.map((one) => {
    const at = heads.map((is) => one.told.findIndex((text) => is.test(text))).filter((where) => where >= 0);
    return { one, had: at.length, points: at.reduce((sum, where) => sum + ([6, 4, 2, 1][where] ?? 1), 0) };
  });
  const most = Math.max(...scored.map(({ had }) => had));
  if (most === 0) return [];
  if (most < words.length) console.log(`  none has all the words, these have ${most} of them`);
  return scored
    .filter(({ had }) => had === most)
    .sort((a, b) => b.points - a.points)
    .map(({ one }) => one);
}

const FSD = 'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main';
async function fsd50k() {
  const all = [];
  for (const part of ['dev', 'eval']) {
    const clips = JSON.parse(await list(`${part}.json`, `${FSD}/metadata/${part}_clips_info_FSD50K.json`));
    const labels = new Map(
      (await list(`${part}.csv`, `${FSD}/labels/${part}.csv`))
        .split('\n')
        .slice(1)
        .map((line) => [
          line.slice(0, line.indexOf(',')),
          line.match(/"([^"]*)"/)?.[1] ?? line.split(',')[1],
        ]),
    );
    for (const [id, { title, tags, description, license, uploader }] of Object.entries(clips)) {
      const licence = /zero/.test(license) ? 'CC0' : /\/by\/3/.test(license) ? 'CC BY 3.0' : undefined;
      if (!licence) continue;
      const heard = (labels.get(id) ?? '').replaceAll('_', ' ');
      const told = [title.replace(/[_-]/g, ' '), heard, tags.join(' '), description];
      all.push({ id, part, title, description, licence, uploader, heard, told });
    }
  }
  // Where nobody has to be named comes first, if both are as good.
  const found = best(all.sort((a, b) => Number(a.licence !== 'CC0') - Number(b.licence !== 'CC0'))).slice(
    0,
    500,
  );
  // How long they are is seen from the size of the files.
  const sizes = new Map();
  if (found.length > 0) {
    const answer = await fetch('https://huggingface.co/api/datasets/Fhrozen/FSD50k/paths-info/main', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paths: found.map(({ part, id }) => `clips/${part}/${id}.wav`) }),
    });
    if (!answer.ok) throw new Error(`${answer.status} from huggingface.co, asked how long the sounds are`);
    for (const { path, size } of await answer.json()) sizes.set(path, size);
  }
  return found.map(({ id, part, title, description, licence, uploader, heard }) => ({
    title,
    about: `${heard}. ${plain(description).slice(0, 140)}`,
    // 44 100 numbers of two bytes a second, after a head of 44 bytes.
    seconds: Math.round((sizes.get(`clips/${part}/${id}.wav`) - 44) / 8820) / 10,
    licence,
    page: `https://freesound.org/s/${id}/`,
    file: `${FSD}/clips/${part}/${id}.wav`,
    as: `freesound('${part}/${id}', ${said(title)}, ${said(uploader)}, '${licence}')`,
  }));
}

async function incompetech() {
  const all = JSON.parse(
    await list('incompetech.json', 'https://incompetech.com/music/royalty-free/pieces.json'),
  );
  return best(
    all.map((one) => ({
      ...one,
      told: [one.title, one.feel ?? '', one.instruments ?? '', one.description ?? ''],
    })),
  ).map(({ title, feel, instruments, bpm, description, length }) => ({
    title,
    about: `${feel}. ${instruments}. ${bpm} beats a minute. ${plain(description).slice(0, 160)}`,
    seconds: seconds(length),
    licence: 'CC BY 4.0',
    page: 'https://incompetech.com/music/royalty-free/music.html',
    file: `https://incompetech.com/music/royalty-free/mp3-royaltyfree/${encodeURIComponent(title)}.mp3`,
    as: `incompetech(${said(title)})`,
  }));
}

async function commons() {
  const ask = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrsearch: `filetype:audio ${words.join(' ')}`,
    gsrnamespace: '6',
    gsrlimit: '20',
    prop: 'imageinfo',
    iiprop: 'url|extmetadata|size',
  });
  const { query } = await (await politely(`https://commons.wikimedia.org/w/api.php?${ask}`)).json();
  return Object.values(query?.pages ?? {})
    .sort((a, b) => a.index - b.index)
    .flatMap(({ title, imageinfo: [info] }) => {
      const { LicenseShortName, Artist, ImageDescription } = info.extmetadata ?? {};
      const licence = plain(LicenseShortName?.value).replace(/^CC0.*/, 'CC0');
      // Somebody who says the word is not the sound of the thing.
      if (/^File:(LL-|[A-Z][a-z]-.*-)/.test(title)) return [];
      if (!/^(CC0|Public domain|CC BY \d\.\d)$/i.test(licence)) return [];
      const one = {
        page: info.descriptionurl,
        title: title.replace(/^File:|\.\w+$/g, ''),
        by: plain(Artist?.value),
        licence: licence.replace(/^Public/, 'public'),
        file: info.url.split('?')[0],
      };
      return [
        {
          ...one,
          about: plain(ImageDescription?.value).slice(0, 120),
          seconds: Math.round(info.duration ?? 0),
          as: `{ ${Object.entries(one)
            .map(([key, value]) => `${key}: ${said(value)}`)
            .join(', ')} }`,
        },
      ];
    });
}

const like = rest.includes('--hear') ? rest[rest.indexOf('--hear') + 1] : undefined;
if (rest.includes('--hear') && (!like || like.startsWith('--')))
  throw new Error('What should one hear? --hear "a heavy old door creaks open"');
const engine = join(import.meta.dirname, '..');
const server =
  like &&
  (await createServer({
    configFile: false,
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true },
  }));

/** Loads them, listens, and puts first what fits best. */
async function heard(all) {
  const { doubtsAbout, faultsIn, UNWANTED } = await server.ssrLoadModule(join(engine, 'core/hearing.ts'));
  const there = [];
  for (const one of all) {
    const to = join(cache, 'clips', decodeURIComponent(new URL(one.file).pathname.split('/').at(-1)));
    if (!existsSync(to)) {
      mkdirSync(join(cache, 'clips'), { recursive: true });
      try {
        writeFileSync(to, Buffer.from(await (await politely(one.file)).arrayBuffer()));
      } catch (error) {
        console.log(`  ${one.title}: ${error.message}`);
        continue;
      }
    }
    there.push({ ...one, to });
  }
  if (there.length === 0) return [];
  const table = await hear(
    there.map(({ to }) => to),
    [like, ...UNWANTED.filter((one) => one !== 'music' || !rest.includes('--music'))],
  );
  const known = await Promise.all(
    there.map(async (one, i) => {
      const why = [...doubtsAbout(like, table[i]), ...faultsIn(await decode(one.to), one.seconds > 5)];
      const fits = `${table[i][like].toFixed(2)}${why.length > 0 ? ` (${why.join('; ')})` : ''}  `;
      return { ...one, fits, worth: table[i][like] - 0.1 * why.length };
    }),
  );
  return known.sort((a, b) => b.worth - a.worth);
}

const libraries = rest.includes('--music')
  ? { Incompetech: incompetech, 'Wikimedia Commons': commons }
  : { 'Freesound, in FSD50K': fsd50k, 'Wikimedia Commons': commons };
for (const [library, search] of Object.entries(libraries)) {
  console.log(`\n${library}`);
  const found = await search().catch((error) => {
    console.log(`  ${error.message}`);
    return [];
  });
  const fit = found.filter(
    (one) =>
      !(one.seconds > under) &&
      !(one.seconds < over) &&
      !(rest.includes('--free') && /^CC BY/.test(one.licence)),
  );
  if (fit.length === 0) console.log('  nothing');
  const some = like ? await heard(fit.slice(0, most * 2)) : fit;
  for (const one of some.slice(0, most))
    console.log(
      `  ${one.fits ?? ''}${one.title}, ${one.seconds} s, ${one.licence}. ${one.about}\n    ${one.page}\n    is: ${one.as},`,
    );
  if (fit.length > most) console.log(`  and ${fit.length - most} more: --most ${fit.length}`);
}
await server?.close();
