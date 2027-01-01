import { describe, expect, it } from 'vitest';
import { explore } from '../src/engine/core/explore';
import { hotspotsFor } from '../src/engine/core/rules';
import { boundsOf } from '../src/engine/view/hotspots';
import { game } from '../src/game/game';
import { cast } from '../src/show/cast';
import cut from '../src/show/full.json';
import { acting } from '../src/show/looks';

/** Left, top, right and bottom, measured from the feet at the full size of the figure. */
type Box = [number, number, number, number];
interface Shot {
  shot: { name: string };
  size: number[];
  foot: number[];
  head?: { at: number[] };
}
interface Sheet {
  name: string;
  film: { scale: number; shots: Shot[]; heads?: boolean };
}
const films = cut.films as unknown as Record<string, Sheet[]>;

const boxOf = (
  { size: [w = 0, h = 0], foot: [x = 0, y = 0] }: Shot,
  scale: number,
  [dx = 0, dy = 0]: number[] = [],
): Box => [dx - x / scale, dy - y / scale, dx + (w - x) / scale, dy + (h - y) / scale];

/** How much room a painted position takes, with the head on it. */
function painted(name: string, position: string, other: boolean): Box | undefined {
  const sheets = (films[name] ?? []).filter((one) => one.name.includes('-other-') === other);
  const find = (heads: boolean, wanted: string) => {
    for (const { film } of sheets)
      for (const shot of film.shots)
        if ((film.heads ?? false) === heads && shot.shot.name === wanted) return { shot, scale: film.scale };
    return undefined;
  };
  const body = find(false, position);
  if (!body) return undefined;
  const box = boxOf(body.shot, body.scale);
  const head = body.shot.head && find(true, 'rest');
  if (!head) return box;
  const top = boxOf(head.shot, head.scale, body.shot.head?.at);
  return [
    Math.min(box[0], top[0]),
    Math.min(box[1], top[1]),
    Math.max(box[2], top[2]),
    Math.max(box[3], top[3]),
  ];
}

/** What he is asked for, and the painting in which he does it. */
const asked = { parts: [], tall: 0, moves: {} };
const poses = { dragon: acting(asked, false).moves, 'dragon in red': acting(asked, true).moves };

/** They belong to a part of somebody, or to several. */
const PARTS = ['nose', 'foreleg', 'belly', 'tail', 'neck', 'spare place', 'hens'];
/** More than this beside somebody, and one points at the grass and reads a name. */
const ROOM = 40;
/** The paintings are cut out with a little air round them, and two of them with a lot of empty paper above. */
const AIR = 24;
const PAPER = ['red-sleeps', 'grazes'];

describe('what can be clicked', () => {
  it('lies where everybody is painted', () => {
    const wrong = new Set<string>();
    const seen = new Set<string>();
    for (const state of explore(game).visited) {
      const people = cast(state);
      for (const { id, on, area } of hotspotsFor(game, state)) {
        const figure = people.find((one) => one.id === on);
        if (!figure || state.talk) continue;
        const { puppet = figure.id, move = 'rest', faces, x, y, scale = 1 } = figure;
        const key = [id, puppet, move, faces, x, y, JSON.stringify(area)].join(' ');
        if (seen.has(key)) continue;
        seen.add(key);
        const pose = poses[puppet as keyof typeof poses]?.[move]?.frames[0]?.[1].body?.shows;
        const name = puppet === 'dragon in red' ? 'dragon' : puppet;
        const turned = faces === 'left' && (films[name] ?? []).some((one) => one.name.includes('-other-'));
        const box = painted(name, pose ?? move, turned) ?? painted(name, 'rest', turned);
        if (!box) {
          wrong.add(`${id}: nobody has painted ${name} ${move}`);
          continue;
        }
        const bounds = boundsOf(area);
        const mine: Box = [bounds.x, bounds.y, bounds.x + bounds.w, bounds.y + bounds.h];
        // Nobody misses what is outside the picture.
        const [left, top, right] = [-x / scale, -y / scale, (1920 - x) / scale];
        const shown: Box = [Math.max(box[0], left), Math.max(box[1], top), Math.min(box[2], right), box[3]];
        const beyond = [shown[0] - mine[0], shown[1] - mine[1], mine[2] - shown[2], mine[3] - shown[3]];
        const part = PARTS.includes(id) || id === 'dragon in the cave';
        for (const [i, by] of beyond.entries()) {
          const side = ['left', 'top', 'right', 'bottom'][i];
          // Of an outline that goes on outside the picture nobody sees the end.
          if (by > ROOM && !(id === 'hens') && !(i === 2 && mine[2] > right))
            wrong.add(`${id}: ${Math.round(by)} too far at the ${side} of ${puppet} ${move}`);
          if (!part && by < -AIR && !(i % 2 === 1 && PAPER.includes(pose ?? move)))
            wrong.add(`${id}: ${Math.round(-by)} missing at the ${side} of ${puppet} ${move}`);
        }
      }
    }
    expect([...wrong]).toEqual([]);
  }, 60_000);
});
