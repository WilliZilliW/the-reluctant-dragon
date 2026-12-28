/**
 * The puzzle chart of the plan, as it was approved at G1 and changed after the remarks of the maker. Checks that it holds,
 * and draws it.
 *
 *   node docs/plan-chart/chart.mjs      writes docs/plan-chart/chart.svg
 *
 * `npm run review` draws docs/chart.md from the game itself, and the two must say the same.
 */
import { writeFileSync } from 'node:fs';

const PARTS = {
  a: ['1 Only a dragon', 'evening', '#f6e3c5'],
  b: ['2 He is coming', 'the next afternoon', '#dfe8d0'],
  c: ['3 Arranging things', 'the same afternoon', '#d5e3ea'],
  d: ['4 The fight', 'the next morning', '#f3d6cd'],
  e: ['5 Home', 'night', '#dcd6e8'],
};

/** [name, part, text, needs, kind]. `gate` is a narrow place, `end` the end. */
const STEPS = [
  ['quilt', 'a', 'Ask the quilt what\nFather has seen', []],
  ['supper', 'a', 'Mother packs a\nhot supper', ['quilt']],
  ['fed', 'a', 'Supper to the dragon:\nhe talks', ['supper']],
  ['clover', 'a', 'See: clover', ['quilt']],
  ['sheep', 'a', 'See: sheep', ['quilt']],
  ['moon', 'a', 'See: moon', ['quilt']],
  ['poem', 'a', 'THE POEM\nfill the three gaps', ['fed', 'clover', 'sheep', 'moon'], 'gate'],

  ['list', 'b', 'St George has a list', ['poem']],
  ['oats', 'b', 'Oats from\nthe nosebag', ['list']],
  ['six', 'b', 'COUNTED\nsix hens stand still', ['oats']],
  ['hens', 'b', 'The seventh sits\nin his helmet', ['six']],
  ['garland', 'b', 'A piece of\nthe garland', ['list']],
  ['bell', 'b', 'HEARD\nthe horse pulls the rope\n(or Charlotte does)', ['garland']],
  ['niece', 'b', 'BROUGHT ALONG\nCharlotte reads\nthe poem', ['list', 'poem']],
  ['agreed', 'b', 'They meet. What he wants\nis the banquet', ['hens', 'bell', 'niece'], 'gate'],

  ['bracken', 'c', 'Wet bracken from home\n(or straw in the trough)', ['agreed']],
  ['straw', 'c', 'Dry straw\nfrom the stable', ['agreed']],
  ['smoke', 'c', 'SMOKE\nstraw below, wet on top', ['bracken', 'straw']],
  ['spot', 'c', 'THE SPARE PLACE\ntouch him until he\nnotices nothing', ['agreed']],
  ['flannel', 'c', 'Red flannel\nfrom Mother', ['spot']],
  ['red', 'c', 'Red flannel round\nthe spare place', ['flannel']],
  ['badger', 'c', 'A dreadful tale for the\ninnkeeper: the badger', ['agreed']],
  ['lace', 'c', 'Lace curtain\nfrom Charlotte', ['agreed']],
  ['princess', 'c', 'THE PRINCESS\nbadger and lace,\non the stone', ['badger', 'lace']],
  ['ready', 'c', 'Everything is arranged.\nThe three in the clover', ['smoke', 'red', 'princess'], 'gate'],

  ['cue1', 'd', '“I can see everything!”\nThe sign for the smoke', ['ready']],
  ['fright', 'd', 'STAGE FRIGHT\n“Look at me”, or the poem', ['cue1']],
  ['cue2', 'd', '“What’s it about?”\nThe Princess', ['fright']],
  ['away', 'd', 'SHE WALKS OFF\na pie brings her back', ['cue2']],
  ['cue3', 'd', '“Did he say sorry?”\nThe red', ['away']],
  ['chin', 'd', 'HIS CHIN IS ON IT\nCharlotte cheers, or\nMother calls', ['cue3']],
  ['banquet', 'd', 'The banquet', ['chin'], 'gate'],

  ['wake', 'e', 'THE WRONG WORD\nwakes a poet', ['banquet', 'poem']],
  ['home', 'e', 'Home', ['wake'], 'end'],
];

// Does it hold? Every need exists and comes earlier, nothing leads nowhere, and nothing from a later part is needed.
const byName = new Map(STEPS.map((step) => [step[0], step]));
const level = {};
for (const [name, part, , needs] of STEPS) {
  for (const need of needs) {
    if (!(need in level)) throw new Error(`${name} needs ${need}, which does not come before it`);
    if (byName.get(need)[1] > part) throw new Error(`${name} needs ${need} from a later part`);
  }
  level[name] = Math.max(-1, ...needs.map((need) => level[need])) + 1;
}
for (const [name, , , , kind] of STEPS)
  if (kind !== 'end' && !STEPS.some(([, , , needs]) => needs.includes(name))) throw new Error(`${name} is for nothing`);
// Every part can only be left through its narrow place. `poem` is remembered on purpose for the very end.
for (const [name, part, , needs] of STEPS)
  for (const need of needs) {
    const [, from, , , kind] = byName.get(need);
    if (from !== part && kind !== 'gate') throw new Error(`${name} reaches back to ${need}, past a door that has shut`);
  }

const rows = [];
for (const step of STEPS) {
  rows[level[step[0]]] ??= [];
  rows[level[step[0]]].push(step);
}
console.log(`${STEPS.length} steps, ${rows.length} one after another, side by side: ${rows.map((r) => r.length).join(' ')}`);

// An order inside the rows that keeps the lines short.
const ORDER = {
  5: ['oats', 'garland', 'niece'],
  9: ['straw', 'bracken', 'spot', 'badger', 'lace'],
};
for (const row of rows) {
  const order = ORDER[level[row[0][0]]];
  if (order) row.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
}

const W = 1560;
const BOX = { w: 178, h: 66 };
const GAP = 108;
const at = {};
rows.forEach((row, y) => {
  const step = Math.min(208, (W - 190) / row.length);
  row.forEach(([name], i) => {
    at[name] = [170 + (W - 170) / 2 + (i - (row.length - 1) / 2) * step, 60 + y * GAP];
  });
});
at.fed[0] = at.supper[0];
for (const [below, ...above] of [
  ['six', 'oats'],
  ['bell', 'garland'],
  ['hens', 'six'],
  ['smoke', 'straw', 'bracken'],
  ['flannel', 'spot'],
  ['red', 'flannel'],
  ['princess', 'badger', 'lace'],
])
  at[below][0] = above.reduce((sum, name) => sum + at[name][0], 0) / above.length;
const H = 60 + rows.length * GAP;

const escaped = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const out = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Georgia, serif">`,
  `<rect width="${W}" height="${H}" fill="#fffdf7"/>`,
];
for (const [part, [title, when, colour]] of Object.entries(PARTS)) {
  const ys = STEPS.filter((step) => step[1] === part).map(([name]) => at[name][1]);
  const top = Math.min(...ys) - 48;
  out.push(
    `<rect x="8" y="${top}" width="${W - 16}" height="${Math.max(...ys) + 46 - top}" rx="10" fill="${colour}" opacity="0.55"/>`,
    `<text x="24" y="${top + 34}" font-size="19" font-weight="bold" fill="#3b2f25">${escaped(title)}</text>`,
    `<text x="24" y="${top + 56}" font-size="15" font-style="italic" fill="#3b2f25">${when}</text>`,
  );
}
for (const [name, , , needs] of STEPS)
  for (const need of needs) {
    const [x1, y1] = at[need];
    const [x2, y2] = at[name];
    const far = need === 'poem' && name === 'wake';
    const from = y1 + BOX.h / 2;
    const to = y2 - BOX.h / 2 - 3;
    out.push(
      far
        ? `<path d="M${x1 + BOX.w / 2} ${y1} C ${W + 60} ${y1 + 40}, ${W + 60} ${y2 - 40}, ${x2 + BOX.w / 2 + 6} ${y2}" fill="none" stroke="#8a4a3a" stroke-width="1.8" stroke-dasharray="7 5" marker-end="url(#a)"/>`
        : `<path d="M${x1} ${from} C ${x1} ${(from + to) / 2}, ${x2} ${(from + to) / 2}, ${x2} ${to}" fill="none" stroke="#3b2f25" stroke-width="1.6" marker-end="url(#a)"/>`,
    );
  }
out.push(
  `<defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#3b2f25"/></marker></defs>`,
);
for (const [name, , text, , kind] of STEPS) {
  const [x, y] = at[name];
  const lines = text.split('\n');
  const strong = kind === 'gate' || kind === 'end';
  out.push(
    `<rect x="${x - BOX.w / 2}" y="${y - BOX.h / 2}" width="${BOX.w}" height="${BOX.h}" rx="${strong ? 30 : 6}" fill="#fffdf7" stroke="#3b2f25" stroke-width="${strong ? 3 : 1.4}"/>`,
  );
  lines.forEach((line, i) => {
    const caps = line === line.toUpperCase() && /[A-Z]{3}/.test(line);
    out.push(
      `<text x="${x}" y="${y + 5 + (i - (lines.length - 1) / 2) * 18}" font-size="14.5" text-anchor="middle" fill="#2a211a"${caps ? ' font-weight="bold"' : ''}>${escaped(line)}</text>`,
    );
  });
}
out.push('</svg>');
writeFileSync(new URL('chart.svg', import.meta.url), out.join('\n'));
