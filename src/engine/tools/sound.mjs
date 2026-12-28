import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { promisify } from 'node:util';
import { createServer } from 'vite';
import { decode, hear } from './ears.mjs';
import { politely } from './politely.mjs';

/**
 * Makes every sound and every tune of a game out of recordings, and calculates a draft of those that nobody has fetched yet.
 * Run in the folder of the game, with a plan as in `core/sound-plan.ts`:
 *
 *   node src/engine/tools/sound.mjs                    what is new or has changed in art/sounds.ts
 *   node src/engine/tools/sound.mjs --again            all of them
 *   node src/engine/tools/sound.mjs knock morning      only these
 *   node src/engine/tools/sound.mjs other/plan.ts      another plan
 *
 *   node src/engine/tools/sound.mjs --hear             listens to them and names those that do not sound like their words
 *   node src/engine/tools/sound.mjs --moments grass    where something is heard in this recording, for `cuts`
 *
 * With `--alone` the page has the sounds in itself, so that it can be sent to somebody as one file.
 *
 * The recordings are loaded into the folder `recordings` beside the plan. What the maker has recorded is put there by hand.
 * `recordings/SOURCES.md` tells where everything is from.
 *
 * Needs ffmpeg. Beside the plan it writes a page on which one can hear all of them and write what is wrong with each. To
 * listen it needs a model, see `ears.mjs`.
 */
const rest = process.argv.slice(2);
const file = rest.find((word) => word.endsWith('.ts')) ?? 'art/sounds.ts';
const run = promisify(execFile);
const again = rest.includes('--again');
const alone = rest.includes('--alone');
const only = rest.filter((word) => !word.startsWith('--') && word !== file);
const engine = resolve(import.meta.dirname, '..');

const server = await createServer({
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
});
const load = (path) => server.ssrLoadModule(path);
const { plan } = await load(resolve(file));
const { likesIn, soundJobs, madeOf, madeBar, recordingsIn } = await load(join(engine, 'core/sound-plan.ts'));
const { blowsIn, fileOf, lateBy, licenceProblem, mayFetch, momentsIn, restsIn, sourcesIn, trimmed } =
  await load(join(engine, 'core/recordings.ts'));
const { peakOf } = await load(join(engine, 'core/synth.ts'));
const kept = join(dirname(file), 'recordings');
const fetched = () => (existsSync(kept) ? readdirSync(kept) : []);

/** A recording as it came, as numbers. */
const decoded = (recording) => decode(join(kept, fileOf(recording, fetched())));

/** Makes one of them, in a program of its own when there are many. */
async function make(job) {
  const { chance, levelled, loudnessOf, wavOf } = await load(join(engine, 'core/synth.ts'));
  const { ready } = await load(join(engine, 'core/sounds.ts'));
  const { played } = await load(join(engine, 'core/tune.ts'));
  const by = chance(job.seed);
  const raw = job.from
    ? trimmed(await decoded(job.from), job.trim, job.which)
    : job.tune
      ? played(job.tune)
      : typeof job.sound.is === 'function'
        ? job.sound.is(by, job.sound)
        : ready(job.sound.is, by, job.sound);
  if (raw.some((side) => side.some((x) => !Number.isFinite(x)))) throw new Error(`${job.name} is no sound`);
  const heard = levelled(raw, job.lufs);
  const wav = join(tmpdir(), `sound-${process.pid}-${job.name}.wav`);
  writeFileSync(wav, wavOf(heard));
  const files = [];
  for (const [ending, ...how] of [
    ['ogg', '-c:a', 'libopus', '-b:a', job.bus === 'music' ? '96k' : '72k'],
    ['m4a', '-c:a', 'aac', '-b:a', job.bus === 'music' ? '128k' : '96k'],
  ]) {
    await run('ffmpeg', [
      '-v',
      'error',
      '-y',
      '-i',
      wav,
      '-map_metadata',
      '-1',
      ...how,
      join(plan.out, `${job.name}.${ending}`),
    ]);
    files.push(`${job.name}.${ending}`);
  }
  rmSync(wav);
  return {
    files,
    bus: job.bus,
    words: job.words,
    from: job.from,
    bar: madeBar(job),
    seconds: Math.round((heard[0].length / 48_000) * 10) / 10,
    of: madeOf(job),
    lufs: Math.round(loudnessOf(heard) * 10) / 10,
    peak: Math.round(peakOf(heard) * 10) / 10,
    late: job.bus === 'effects' ? lateBy(heard) : 0,
  };
}

const jobsNow = () => soundJobs(plan, (one) => fileOf(one, fetched()) !== undefined);
if (process.env.ONE_SOUND) {
  const made = await make(jobsNow().find(({ name }) => name === process.env.ONE_SOUND));
  process.stdout.write(JSON.stringify(made));
  await server.close();
  process.exit(0);
}

const recordings = recordingsIn(plan);
const refused = recordings.flatMap(([name, one]) => {
  const why = licenceProblem(one);
  return why ? [`${name}: ${why}`] : [];
});
if (refused.length > 0) throw new Error(`These recordings can not go into a game:\n${refused.join('\n')}`);
for (const [name, one] of recordings) {
  if (fileOf(one, fetched()) || !mayFetch(one.file)) continue;
  mkdirSync(kept, { recursive: true });
  const answer = await politely(one.file);
  const to = decodeURIComponent(new URL(one.file).pathname.split('/').at(-1));
  writeFileSync(join(kept, to), Buffer.from(await answer.arrayBuffer()));
  console.log(`${name}: loaded ${to}`);
}
if (rest.includes('--moments')) {
  for (const [name, one] of recordings.filter(([name]) => only.length === 0 || only.includes(name))) {
    if (!fileOf(one, fetched())) continue;
    const whole = await decoded(one);
    const line = ([from, to]) => {
      const peak = peakOf(whole.map((side) => side.slice(from * 48_000, to * 48_000)));
      return `[${from.toFixed(2)}, ${to.toFixed(2)}],  peak ${peak.toFixed(0)} dB`;
    };
    console.log(`${name}, ${(whole[0].length / 48_000).toFixed(1)} s:`);
    for (const [from, to] of momentsIn(whole))
      console.log(`  ${line([Math.max(0, from - 0.01), to + 0.05])}`);
    const blows = blowsIn(whole);
    if (blows.length > 2) console.log(`  one by one:\n${blows.map((one) => `    ${line(one)}`).join('\n')}`);
    const rests = restsIn(whole);
    if (rests.length > 0) console.log(`  it rests at ${rests.map((at) => at.toFixed(1)).join(', ')} s`);
  }
  await server.close();
  process.exit(0);
}
const wanted = recordings.filter(([, one]) => !fileOf(one, fetched()));

const { tuneProblems } = await load(join(engine, 'core/tune.ts'));
const wrong = Object.entries(plan.music ?? {}).flatMap(([name, one]) => {
  const tune = 'is' in one ? one.draft : one;
  return tune ? tuneProblems(tune).map((what) => `${name}: ${what}`) : [];
});
if (wrong.length > 0) throw new Error(`These tunes can not be played:\n${wrong.join('\n')}`);
await run('ffmpeg', ['-version']).catch(() => {
  throw new Error('ffmpeg is missing. It turns the sounds into files that browsers can play');
});

const jobs = jobsNow();
mkdirSync(plan.out, { recursive: true });
const before = existsSync(plan.made) ? JSON.parse(readFileSync(plan.made, 'utf8')) : {};
const there = (name) => before[name]?.files.every((one) => existsSync(join(plan.out, one)));
const todo = jobs.filter((job) =>
  only.length > 0
    ? only.includes(job.name)
    : again || !there(job.name) || before[job.name].of !== madeOf(job),
);
const made = {};
const waiting = [...todo];
await Promise.all(
  Array.from({ length: Math.min(availableParallelism(), todo.length) }, async () => {
    for (let job = waiting.shift(); job; job = waiting.shift()) {
      const { stdout } = await run(process.execPath, [import.meta.filename, file], {
        env: { ...process.env, ONE_SOUND: job.name },
        maxBuffer: 1e7,
      });
      const { lufs, peak, late, ...one } = JSON.parse(stdout);
      made[job.name] = one;
      const short =
        (lufs < job.lufs - 1 ? `  softer than ${job.lufs}, because its peaks can not be higher` : '') +
        (late > 0.05 ? `  it begins with ${late.toFixed(2)} s of quiet` : '');
      console.log(
        `${job.name.padEnd(18)} ${String(one.seconds).padStart(5)} s  ${lufs} LUFS  peak ${peak} dB${short}`,
      );
    }
  }),
);
const all = Object.fromEntries(
  jobs.flatMap(({ name }) => ((made[name] ?? before[name]) ? [[name, made[name] ?? before[name]]] : [])),
);
mkdirSync(dirname(plan.made), { recursive: true });
writeFileSync(plan.made, `${JSON.stringify(all, null, 2)}\n`);
for (const name of Object.keys(before).filter((name) => !(name in all)))
  for (const one of before[name].files) rmSync(join(plan.out, one), { force: true });

const size = (kind) =>
  Object.values(all)
    .flatMap(({ files }) => files.filter((one) => one.endsWith(kind)))
    .reduce((sum, one) => sum + statSync(join(plan.out, one)).size, 0) / 1024;
console.log(
  `${todo.length} of ${jobs.length} made. A player loads ${Math.round(size('.ogg'))} kB, on older iPhones ${Math.round(size('.m4a'))} kB`,
);

const sources = sourcesIn(all);
if (sources.length > 0)
  writeFileSync(
    join(kept, 'SOURCES.md'),
    `# Where the recordings are from\n\nWritten by \`tools/sound.mjs\`. Each of them has been cut and made louder or softer.\n\n| What | By | Licence | Heard in the game as |\n|---|---|---|---|\n${sources
      .map(
        ({ page: at, title, by, licence }) =>
          `| [${title}](${at}) | ${by} | ${licence} | ${Object.entries(all)
            .filter(([, { from }]) => from?.page === at && from.title === title)
            .map(([name]) => name)
            .join(', ')} |`,
      )
      .join('\n')}\n`,
  );
const drafts = jobs.filter(({ from }) => !from).map(({ name }) => name);
if (drafts.length > 0) console.log(`Only calculated, as a draft: ${drafts.join(', ')}`);
if (wanted.length > 0)
  console.log(
    `These are not in ${kept} yet:\n${wanted.map(([name, { page: at, title }]) => `- ${name}: ${title}, ${at}`).join('\n')}`,
  );

const page = resolve(plan.page ?? join(dirname(file), 'sounds.html'));
const folder = relative(dirname(page), resolve(plan.out)).replaceAll('\\', '/');
const heard = ({ files }) =>
  alone
    ? files
        .filter((one) => one.endsWith('.m4a'))
        .map((one) => `data:audio/mp4;base64,${readFileSync(join(plan.out, one)).toString('base64')}`)
    : files.map((one) => `${folder}/${one}`);
const safe = (text) => String(text ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
writeFileSync(
  page,
  `<!doctype html><html lang="en"><meta charset="utf-8"><title>Sounds</title>
<meta name="viewport" content="width=device-width">
<style>body{font:16px/1.5 system-ui;margin:2rem auto;max-width:62rem;padding:0 1rem;background:#fbfaf7;color:#222}
td,th{padding:.4rem .8rem .4rem 0;text-align:left;vertical-align:middle}input{width:16rem;font:inherit}audio{height:2.2rem}button{font:inherit;padding:.4rem 1rem}</style>
<h1>Sounds</h1><p>Listen, and write beside a sound what is wrong with it. The button copies what you have written.</p>
${
  wanted.length > 0
    ? `<h2>Missing</h2><p>These recordings are not in <code>${safe(kept)}</code> yet.</p><ul>${wanted
        .map(
          ([name, { page: at, title }]) =>
            `<li><b>${safe(name)}</b>: <a href="${safe(at)}">${safe(title)}</a></li>`,
        )
        .join('')}</ul>`
    : ''
}
<table><tr><th>Name<th>What it is<th>Listen<th>What is wrong</tr>
${Object.entries(all)
  .map(
    ([name, one]) =>
      `<tr><td><b>${safe(name)}</b><td>${safe(one.words)} <small>${one.seconds} s, ${one.from ? `<a href="${safe(one.from.page)}">${safe(one.from.title)}</a>` : 'calculated'}</small><td><audio controls preload="none"${one.bus === 'effects' ? '' : ' loop'}>${heard(
        one,
      )
        .map((url) => `<source src="${safe(url)}">`)
        .join(
          '',
        )}</audio><td><input data-name="${safe(name)}" aria-label="What is wrong with ${safe(name)}"></tr>`,
  )
  .join('\n')}
</table><p><button>Copy what I wrote</button> <output></output></p>
<script>document.querySelector('button').onclick=async()=>{const all=[...document.querySelectorAll('input')].filter(i=>i.value.trim()).map(i=>i.dataset.name+': '+i.value.trim()).join('\\n');await navigator.clipboard.writeText(all);document.querySelector('output').textContent=all?'Copied':'Nothing is written yet'}</script></html>
`,
);
console.log(`All of them can be heard on ${relative(process.cwd(), page)}`);

if (rest.includes('--hear')) {
  const { doubtsAbout, faultsIn, UNWANTED } = await load(join(engine, 'core/hearing.ts'));
  const likes = likesIn(plan, Object.keys(all));
  const names = Object.keys(likes).filter((name) => only.length === 0 || only.includes(name));
  const heardIn =
    names.length > 0
      ? await hear(
          names.map((name) => join(plan.out, all[name].files[0])),
          [...Object.values(likes), ...UNWANTED],
        )
      : [];
  const lines = [];
  const music = (name) => all[name].bus === 'music';
  for (const [i, name] of names.entries()) {
    const { bus, from, seconds } = all[name];
    // A tune is compared with the other tunes, and nobody minds that there is music in it.
    const others = names.filter((other) => music(other) === music(name)).map((other) => likes[other]);
    const near = [...others, ...UNWANTED.filter((one) => one !== 'music' || !music(name))];
    const why = [
      ...doubtsAbout(likes[name], Object.fromEntries(near.map((one) => [one, heardIn[i][one]]))),
      ...(from && !music(name) ? faultsIn(await decoded(from), bus === 'ambience' || seconds > 5) : []),
    ];
    if (why.length > 0) lines.push(`- ${name}, ${heardIn[i][likes[name]].toFixed(2)}: ${why.join('; ')}`);
  }
  const deaf = Object.keys(all).filter((name) => !(name in likes));
  if (deaf.length > 0)
    console.log(
      `Not listened to, because neither \`like\` nor \`words\` in the plan says what they should be: ${deaf.join(', ')}`,
    );
  if (names.length > 0)
    console.log(
      lines.length > 0
        ? `Look at these again, ${lines.length} of ${names.length}:\n${lines.join('\n')}`
        : `All ${names.length} sound like what they should be`,
    );
}
await server.close();
process.exit(0);
