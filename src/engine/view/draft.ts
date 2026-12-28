import type { Body } from '../core/body';
import { person } from '../core/person';
import { hotspotsFor } from '../core/rules';
import type { Area, Flags, GameDef, GameState, HotspotDef, Text } from '../core/types';
import type { Floor } from '../core/walk';
import type { Art, Presentation, Spoken } from '../play';
import { chance, colour, draftIcon } from './draft-icon';
import type { Cast, DrawnPuppet } from './figures';
import type { Icon } from './inventory-bar';
import { type Paint, type Picture, plainLook } from './look';
import { type Colours, dressed, plain, stamp } from './plain';
import { shade } from './shade';
import { STAGE_HEIGHT, STAGE_WIDTH } from './stage-size';

/**
 * Pictures that the engine draws from the description of the game, for whatever has none of its own yet: places, people
 * and carried things. A game can be played from beginning to end before anybody has drawn anything for it, and its own
 * pictures come in one at a time.
 */

/** What has been drawn by the engine so far: `place hall`, `figure ann`, `thing key`. */
export type Drafts = Set<string>;

type Known<F extends Flags> = Readonly<GameState<F>>;

/** A look that has a picture for every place. */
export type WholeArt<F extends Flags> = Omit<Art<F>, 'paint'> & {
  paint: (state: Known<F>, changes: Record<string, string | number> | undefined, spoken: Spoken) => Picture;
};

export type WholePresentation<F extends Flags> = Omit<Presentation<F>, 'arts'> & { arts: WholeArt<F>[] };

const SKINS = ['#e8c39a', '#d3a077', '#a8714b', '#754a31', '#f0cdb0'];

function colours(name: string): Colours {
  return {
    skin: SKINS[Math.floor(chance(name, 1) * SKINS.length)] as string,
    coat: colour(chance(name), 0.32, 0.42),
    hair: colour(0.07, 0.35, 0.1 + chance(name, 2) * 0.3),
  };
}

const said = <F extends Flags>(text: Text<F>, state: Known<F>): string =>
  typeof text === 'function' ? text(state) : text;

const round = (area: Area): { x: number; y: number; w: number; h: number } => {
  if (!('points' in area)) return area;
  const [xs, ys] = [area.points.map(([x]) => x), area.points.map(([, y]) => y)];
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
};

/** Writes in the middle of a box, in as many lines as it takes, and never larger than fits. */
function write(
  ctx: CanvasRenderingContext2D,
  text: string,
  box: { x: number; y: number; w: number; h: number },
) {
  const words = text.split(/\s+/);
  for (let size = 34; size >= 18; size -= 4) {
    ctx.font = `600 ${size}px system-ui, sans-serif`;
    const lines: string[] = [];
    for (const word of words) {
      const last = lines.at(-1);
      if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= box.w - 16)
        lines[lines.length - 1] = `${last} ${word}`;
      else lines.push(word);
    }
    const fits =
      lines.length * size * 1.15 <= box.h && lines.every((line) => ctx.measureText(line).width <= box.w - 8);
    if (!fits && size > 18) continue;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    lines.forEach((line, i) => {
      const at: [number, number] = [
        box.x + box.w / 2,
        box.y + box.h / 2 + (i - (lines.length - 1) / 2) * size * 1.15,
      ];
      ctx.strokeStyle = 'rgb(20 18 16 / 0.75)';
      ctx.lineWidth = size / 5;
      ctx.strokeText(line, ...at);
      ctx.fillStyle = '#f6f2e8';
      ctx.fillText(line, ...at);
    });
    return;
  }
}

function outline(ctx: CanvasRenderingContext2D, area: Area, soft: number): void {
  ctx.beginPath();
  if ('points' in area) {
    area.points.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
  } else ctx.roundRect(area.x, area.y, area.w, area.h, Math.min(soft, area.w / 2, area.h / 2));
}

/** Where an exit goes to, from where it is. */
function wayOut(box: { x: number; y: number; w: number; h: number }, way: string | undefined, wide: number) {
  if (way) return { left: Math.PI, right: 0, up: -Math.PI / 2, down: Math.PI / 2 }[way] ?? 0;
  if (box.x + box.w / 2 < wide * 0.25) return Math.PI;
  if (box.x + box.w / 2 > wide * 0.75) return 0;
  return box.y > STAGE_HEIGHT * 0.75 ? Math.PI / 2 : -Math.PI / 2;
}

function drawThing(
  ctx: CanvasRenderingContext2D,
  { id, kind, area, way, person: somebody }: HotspotDef,
  label: string,
  wide: number,
): void {
  const box = round(area);
  const base = colour(chance(id), 0.24, 0.46);
  if (somebody) {
    const puppet = dressed(person(), plain(colours(id)), 1).sides?.front;
    if (puppet) stamp(ctx, puppet, {}, box.x + box.w / 2, box.y + box.h, box.h / puppet.tall);
    write(ctx, label, { ...box, y: box.y + box.h * 0.4, h: box.h * 0.3 });
    return;
  }
  if (kind === 'go' || kind === 'back') {
    outline(ctx, area, 24);
    ctx.fillStyle = '#1f1d1b';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = shade(base, 1.3);
    ctx.stroke();
    const size = Math.min(box.w, box.h, 160) * 0.3;
    ctx.save();
    ctx.translate(box.x + box.w / 2, box.y + box.h * 0.3);
    ctx.rotate(wayOut(box, way, wide));
    ctx.beginPath();
    ctx.moveTo(size, 0);
    ctx.lineTo(-size * 0.2, -size * 0.8);
    ctx.lineTo(-size * 0.2, -size * 0.3);
    ctx.lineTo(-size, -size * 0.3);
    ctx.lineTo(-size, size * 0.3);
    ctx.lineTo(-size * 0.2, size * 0.3);
    ctx.lineTo(-size * 0.2, size * 0.8);
    ctx.fillStyle = '#e9d9a8';
    ctx.fill();
    ctx.restore();
    write(ctx, label, { ...box, y: box.y + box.h * 0.5, h: box.h * 0.45 });
    return;
  }
  // What only is looked at stays back, and what can be taken stands out.
  outline(ctx, area, kind === 'take' ? 18 : 10);
  ctx.fillStyle = kind === 'look' ? shade(base, 0.8) : base;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgb(255 255 255 / 0.16)';
  ctx.fillRect(box.x, box.y, box.w, Math.min(box.h * 0.14, 22));
  ctx.fillStyle = 'rgb(0 0 0 / 0.18)';
  ctx.fillRect(box.x, box.y + box.h * 0.86, box.w, box.h * 0.14);
  ctx.restore();
  if (kind === 'take') {
    outline(ctx, area, 18);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#f0d48a';
    ctx.stroke();
  }
  write(ctx, label, box);
}

/** A place from what can be clicked in it and where one can walk. */
export function draftPlace<F extends Flags>(
  def: GameDef<F>,
  state: Known<F>,
  floor: Floor | undefined,
  pass: string,
  say: (text: string) => string = (same) => same,
): Picture {
  const things = hotspotsFor(def, state)
    .filter(({ on, kind }) => on === undefined && kind !== 'back')
    .map((thing) => ({ thing, label: say(said(thing.label, state)), box: round(thing.area) }))
    // What is large is behind what is small.
    .sort((a, b) => b.box.w * b.box.h - a.box.w * a.box.h);
  const w = Math.max(
    STAGE_WIDTH,
    ...things.map(({ box }) => box.x + box.w),
    ...(floor?.area ?? []).map(([x]) => x),
  );
  const h = Math.max(STAGE_HEIGHT, ...things.map(({ box }) => box.y + box.h));
  const hue = chance(state.view);
  const [wall, ground] = [colour(hue, 0.14, 0.34), colour(hue, 0.12, 0.5)];
  const paint: Paint = (ctx) => {
    const light = ctx.createLinearGradient(0, 0, 0, h);
    light.addColorStop(0, shade(wall, 0.72));
    light.addColorStop(1, wall);
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = ground;
    if (floor) {
      outline(ctx, { points: floor.area }, 0);
      ctx.fill();
      ctx.fillStyle = shade(ground, 0.8);
      for (const block of floor.blocks ?? []) {
        outline(ctx, { points: block }, 0);
        ctx.fill();
      }
    } else ctx.fillRect(0, h * 0.78, w, h * 0.22);
    for (const { thing, label } of things) drawThing(ctx, thing as HotspotDef, label, w);
  };
  return {
    key: `${DRAFT}${state.view} ${state.variant} ${things.map(({ thing, label }) => `${thing.id}=${label}`).join()}`,
    passes: { [pass]: [paint] },
    size: { w, h },
  };
}

/** The key of every picture that the engine has drawn itself begins so. */
export const DRAFT = 'draft ';

/**
 * The same presentation without holes. Whatever has a picture keeps it, and the rest is drawn here, and told in `drafts`
 * when it has been needed.
 */
export function filledIn<F extends Flags>(
  def: GameDef<F>,
  show: Presentation<F>,
  drafts: Drafts,
): WholePresentation<F> {
  const floorOf = (state: Known<F>) => show.floor?.(state);
  const place = (state: Known<F>, pass: string, say?: (text: string) => string): Picture => {
    drafts.add(`place ${state.view}`);
    return draftPlace(def, state, floorOf(state), pass, say);
  };
  const made = new Map<string, DrawnPuppet>();
  const own: Art<F>[] = show.arts ?? [
    { look: { ...plainLook(), id: 'draft', name: 'Draft' }, load: async () => {}, paint: () => undefined },
  ];
  const arts = own.map((art): WholeArt<F> => {
    let met: Known<F> | undefined;
    let last:
      | { of: Record<string, DrawnPuppet> | undefined; count: number; all: Record<string, DrawnPuppet> }
      | undefined;
    const [pass = 'picture'] = art.look.passes;
    return {
      ...art,
      load: async (state, progress) => {
        await art.load(state, progress);
        met = state;
      },
      paint: (state, changes, spoken) => {
        // Somebody may join the others without anything being loaded.
        met = state;
        const picture = art.paint(state, changes, spoken) ?? place(state, pass, spoken.say);
        if (picture.unpainted) drafts.add(`place ${state.view}`);
        return picture;
      },
      puppets: () => {
        const drawn = art.puppets?.();
        const cast: Cast[] = met && show.cast ? show.cast(met) : [];
        for (const { id, puppet = id } of cast) {
          if (drawn?.[puppet] || made.has(puppet)) continue;
          const body: Body = show.bodies?.[puppet] ?? person();
          made.set(puppet, dressed(body, plain({ ...colours(puppet), ...show.colours?.[puppet] })));
        }
        for (const { id, puppet = id } of cast) if (!drawn?.[puppet]) drafts.add(`figure ${puppet}`);
        // The same object as long as nothing has changed.
        if (!last || last.of !== drawn || last.count !== made.size)
          last = { of: drawn, count: made.size, all: { ...Object.fromEntries(made), ...drawn } };
        return last.all;
      },
    };
  });
  const icons: Record<string, Icon<F>> = { ...show.icons };
  const missing = (id: string, name: Text<F>, kind: string) => {
    if (icons[id]) return;
    icons[id] = (state) => {
      drafts.add(`${kind} ${id}`);
      for (const art of own) {
        const drawn = art.icon?.(id);
        if (drawn) return drawn;
      }
      return draftIcon(id, said(name, state));
    };
  };
  for (const [id, { name }] of Object.entries(def.items)) missing(id, name, 'thing');
  for (const { picture, label } of Object.values(def.notes ?? {}))
    if (picture !== undefined) missing(picture, label, 'picture');
  for (const { picture, means } of Object.values(def.signs ?? {})) missing(picture, means, 'sign');
  return { ...show, arts, icons };
}
