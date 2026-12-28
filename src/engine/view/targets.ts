import { hotspotsFor } from '../core/rules';
import type { Flags, GameDef, GameState, HotspotDef, PuzzleDef } from '../core/types';
import { scaleAt } from '../core/walk';
import type { Presentation } from '../play';
import { boundsOf } from './hotspots';
import { STAGE_HEIGHT, STAGE_WIDTH } from './stage-size';

interface Size {
  w: number;
  h: number;
}
interface Box extends Size {
  x: number;
  y: number;
}
const STAGE: Size = { w: STAGE_WIDTH, h: STAGE_HEIGHT };

/**
 * The inventory and the buttons lie on top of the picture. In one that is larger than the screen they are in the way only
 * at the very ends, because the camera brings everything else out from under them.
 */
const hud = ({ w, h }: Size, heroes: number): Box[] => [
  { x: 0, y: h - 130, w: 380, h: 130 },
  { x: w - 460, y: h - 114, w: 460, h: 114 },
  ...(heroes > 1 ? [{ x: w - 120, y: 90, w: 96, h: (heroes - 1) * 108 }] : []),
];
/** Stage units that come to 44 pixels in a window 1024 wide. */
const MIN = 83;

/** Lays a grid over every hotspot and counts the part of it that can really be clicked. */
function problemsOf<F extends Flags>(spots: HotspotDef<F>[], size: Size, heroes: number): string[] {
  const above = hud(size, heroes);
  const boxes = spots.map((h) => {
    const box = boundsOf(h.area);
    if (h.on === undefined) return box;
    // Somebody can stand half outside the picture. What is left of them has to be large enough.
    const [x, y] = [Math.max(box.x, 0), Math.max(box.y, 0)];
    return { x, y, w: Math.min(box.x + box.w, size.w) - x, h: Math.min(box.y + box.h, size.h) - y };
  });
  const inside = (b: Box, x: number, y: number) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;
  return boxes.flatMap((box, i) => {
    const step = 8;
    let free = 0;
    for (let x = box.x + step / 2; x < box.x + box.w; x += step)
      for (let y = box.y + step / 2; y < box.y + box.h; y += step)
        if (![...boxes.slice(i + 1), ...above].some((b) => inside(b, x, y))) free += step * step;
    const id = spots[i]?.id ?? '';
    if (Math.min(box.w, box.h) <= 0) return [`${id} is outside`];
    if (Math.min(box.w, box.h) < MIN) return [`${id} is only ${Math.round(box.w)} x ${Math.round(box.h)}`];
    if (box.x < 0 || box.y < 0 || box.x + box.w > size.w || box.y + box.h > size.h)
      return [`${id} is outside`];
    return free < MIN * MIN * 0.75 ? [`${id} is mostly covered: ${free} square units free`] : [];
  });
}

/** Where the hotspots of figures are while everybody stands where the cast puts them, and who is in front of whom. */
function onFigures<F extends Flags>(
  spots: HotspotDef<F>[],
  state: GameState<F>,
  { cast, floor }: Pick<Presentation<F>, 'cast' | 'floor'>,
): HotspotDef<F>[] {
  const all = new Map(cast?.(state).map((one) => [one.id, one]));
  return spots
    .flatMap((spot) => {
      const at = all.get(spot.on ?? '');
      if (!at) return [];
      const scale = at.scale ?? scaleAt(floor?.(state), at.y);
      const { x, y, w, h } = boundsOf(spot.area);
      const area = { x: at.x + x * scale, y: at.y + y * scale, w: w * scale, h: h * scale };
      return [{ spot: { ...spot, area }, foot: at.foot ?? at.y }];
    })
    .sort((a, b) => a.foot - b.foot)
    .map(({ spot }) => spot);
}

/**
 * For tests: the hotspots that are too small, outside the picture or behind something, in any of the states. `sizes` has
 * the views that are larger than the stage. With the `cast` and the `floor` of the presentation also those that follow
 * somebody are looked at, in the place where they stand to begin with.
 */
export function hardToHit<F extends Flags>(
  def: GameDef<F>,
  states: GameState<F>[],
  {
    cast,
    floor,
    sizes = {},
  }: Pick<Presentation<F>, 'cast' | 'floor'> & { sizes?: Record<string, Size> } = {},
): string[] {
  const sets = new Map<string, { spots: HotspotDef<F>[]; size: Size }>();
  for (const state of states) {
    const all = hotspotsFor(def, state);
    const spots = [...onFigures(all, state, { cast, floor }), ...all.filter((h) => h.on === undefined)];
    const key = spots.map(({ id, area }) => `${id} ${JSON.stringify(area)}`).join();
    sets.set(key, { spots, size: sizes[state.view] ?? STAGE });
  }
  const heroes = Object.keys(def.heroes ?? {}).length;
  return [...new Set([...sets.values()].flatMap(({ spots, size }) => problemsOf(spots, size, heroes)))];
}

/** The largest table of a puzzle. There is room below it for what is said, and above it for its name. */
const TABLE: Size = { w: 1600, h: 660 };

/** For tests: puzzles that are too large for the screen, and what is too small in them or outside. Must be empty. */
export function puzzlesTooSmall<F extends Flags>(puzzles: Record<string, PuzzleDef<F>>): string[] {
  return Object.entries(puzzles).flatMap(([id, puzzle]) => {
    const { size } = puzzle;
    const things = Object.entries<Partial<Box>>(
      'dials' in puzzle
        ? Object.fromEntries(
            puzzle.dials.filter(({ x }) => x !== undefined).map((dial, i) => [`dial ${i}`, dial]),
          )
        : 'pieces' in puzzle
          ? {
              ...puzzle.places,
              // One that stays is where its place is.
              ...Object.fromEntries(
                Object.entries(puzzle.pieces).map(([one, { stays, begin, ...piece }]) => {
                  const { x, y } = (stays && puzzle.places[begin?.in ?? '']) || piece;
                  return [one, { ...piece, x, y }];
                }),
              ),
            }
          : 'keys' in puzzle
            ? Object.fromEntries(Object.entries(puzzle.keys).filter(([, { x }]) => x !== undefined))
            : {},
    );
    if (things.length > 0 && !size) return [`${id} needs a size`];
    const { w: width, h: height } = size ?? TABLE;
    return [
      ...(width > TABLE.w || height > TABLE.h ? [`${id} is larger than ${TABLE.w} x ${TABLE.h}`] : []),
      ...things.flatMap(([name, { x = 0, y = 0, w = 110, h = 110 }]) => {
        if (Math.min(w, h) < MIN) return [`${id}: ${name} is only ${w} x ${h}`];
        const out = x < w / 2 || y < h / 2 || x > width - w / 2 || y > height - h / 2;
        return out ? [`${id}: ${name} is outside`] : [];
      }),
    ];
  });
}
