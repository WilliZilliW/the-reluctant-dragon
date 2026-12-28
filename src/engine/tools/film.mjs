import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [COLUMNS, ROWS] = [8, 6];

/**
 * How often the light flashes in a film (WCAG 2.3.1). A flash is a rise and a fall of the light, each at least a
 * tenth of full brightness. The picture is cut into 48 parts, and the worst part counts, which is stricter than
 * the rule. A few of the frames are put side by side into `sheet`, to look at with the eye.
 */
export function flashesIn(frames, sheet) {
  const work = mkdtempSync(join(tmpdir(), 'adventure-film-'));
  try {
    for (const [i, f] of frames.entries())
      writeFileSync(join(work, `${String(i).padStart(5, '0')}.jpg`), f.data);
    const raw = execFileSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-i',
        join(work, '%05d.jpg'),
        '-vf',
        `scale=${COLUMNS}:${ROWS}:flags=area,format=gray`,
        '-f',
        'rawvideo',
        '-',
      ],
      { maxBuffer: 1 << 28 },
    );
    const cells = COLUMNS * ROWS;
    let worst = 0;
    let largest = 0;
    for (let c = 0; c < cells; c++) {
      const turns = [];
      let [low, high, direction] = [1, 0, 0];
      for (const [i, f] of frames.entries()) {
        const v = ((raw[i * cells + c] / 255 + 0.055) / 1.055) ** 2.4;
        low = Math.min(low, v);
        high = Math.max(high, v);
        if (direction <= 0 && v - low >= 0.1) {
          turns.push(f.at);
          [direction, high] = [1, v];
        } else if (direction >= 0 && high - v >= 0.1) {
          turns.push(f.at);
          [direction, low] = [-1, v];
        }
        if (direction > 0) low = v;
        if (direction < 0) high = v;
        largest = Math.max(largest, v);
      }
      for (const t of turns) worst = Math.max(worst, turns.filter((u) => u >= t && u < t + 1).length / 2);
    }
    const picked = Math.max(1, Math.floor(frames.length / 24));
    execFileSync('ffmpeg', [
      '-v',
      'error',
      '-y',
      '-i',
      join(work, '%05d.jpg'),
      '-vf',
      `select=not(mod(n\\,${picked})),tile=6x4`,
      '-frames:v',
      '1',
      sheet,
    ]);
    return { worst, largest, seconds: frames.at(-1).at - frames[0].at };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
