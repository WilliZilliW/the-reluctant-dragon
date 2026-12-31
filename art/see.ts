import { poseOf } from '../src/engine/core/film';
import { hotspotsFor } from '../src/engine/core/rules';
import type { DrawnPuppet } from '../src/engine/view/figures';
import { loadImage } from '../src/engine/view/painted';
import { dressed, plain, stamp } from '../src/engine/view/plain';
import { game } from '../src/game/game';
import { type State, start } from '../src/game/state';
import { bodies, cast, colours } from '../src/show/cast';
import { figures } from '../src/show/figures';
import { letters } from '../src/show/sign';
import { plan } from './plan';

/** Pages to look at while one draws. `art/see.mjs` opens them and writes a picture. */
async function see(name: string, ...how: string[]): Promise<string> {
  const place = plan.places?.[name];
  if (!place) throw new Error(`No place ${name}. There are ${Object.keys(plan.places ?? {}).join(', ')}`);
  const value = (of: string) => how.find((one) => one.startsWith(`${of}=`))?.slice(of.length + 1);
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const things = value('things')?.split(',') ?? [];
  if (how.includes('painted'))
    ctx.drawImage(await loadImage(`/art/full/paintings/place-${name}.webp`), 0, 0, 1920, 1080);
  const wanted = things.map((thing) => {
    const one = place.things?.[thing];
    if (!one) throw new Error(`No thing ${thing}. There are ${Object.keys(place.things ?? {}).join(', ')}`);
    return one;
  });
  // What has a foot stands among the people.
  const among = how.includes('people') ? wanted.filter(({ foot }) => foot) : [];
  const all = [
    ...(how.includes('painted') ? [] : place.draw),
    ...wanted.filter((one) => !among.includes(one)).flatMap(({ paint }) => paint),
  ];
  for (const paint of all) {
    ctx.save();
    paint(ctx);
    ctx.restore();
  }
  if (things.includes('banner')) {
    const { texts } = await import('../src/texts/fi');
    letters((text) => (how.includes('finnish') ? String(texts[text]) : text))(ctx);
  }
  const view = name.split('-')[0] as string;
  const part = Number(value('part') ?? 1);
  const state = {
    ...start,
    view,
    variant: value('variant') ?? (part === 1 ? 'evening' : part >= 5 ? 'night' : 'day'),
    flags: { ...start.flags, part, ...JSON.parse(value('flags') ?? '{}') },
    items: [],
    had: [],
  } as unknown as State;
  if (how.includes('people')) {
    const known: Record<string, DrawnPuppet> = figures();
    // The game puts the pictures of the dragon together. The doll has every position as a move of its own.
    const inRed = (move: string) =>
      ({ stands: 'red-stands', rears: 'red-rears', sleeps: 'red-sleeps', peeps: 'red-sleeps' })[move] ??
      (move === 'one eye' ? 'red-sleeps' : 'red-rest');
    const { floor } = (await import('../src/show/presentation')).presentation;
    const of = typeof floor === 'function' ? floor(state) : floor;
    const everybody = cast(state).map((one) => ({ ...one, foot: one.foot ?? one.y, layer: undefined }));
    const inFront = [...(place.layers ?? []), ...among].map((layer) => ({
      foot: layer.foot as number,
      layer,
    }));
    for (const one of [...everybody, ...inFront].toSorted((a, b) => a.foot - b.foot)) {
      if (one.layer) {
        for (const paint of one.layer.paint) {
          ctx.save();
          paint(ctx);
          ctx.restore();
        }
        continue;
      }
      const { id, x, y, scale = 1, faces, mood } = one;
      const red = one.puppet === 'dragon in red';
      const puppet = red ? 'dragon' : (one.puppet ?? id);
      const move = red ? inRed(one.move ?? 'rest') : (one.move ?? 'rest');
      const body = known[puppet] ?? dressed(bodies[puppet] as never, plain(colours[puppet] as never));
      // Whoever is drawn to the left as well, or only to the left, is not turned over.
      const toLeft = faces === 'left' && body.faces !== 'left';
      const { seen, pose } = poseOf(body, {
        name: 'rest',
        move,
        at: move === 'sits' ? 1 : 0,
        ...(mood && { mood }),
        ...((faces === 'front' || faces === 'back') && { side: faces }),
        ...(toLeft && body.sides?.other && { side: 'other' as const }),
      });
      const far = of && 'far' in of ? of.far : undefined;
      const near = of && 'near' in of ? of.near : undefined;
      const by =
        scale * (far && near ? far.scale + ((near.scale - far.scale) * (y - far.y)) / (near.y - far.y) : 1);
      ctx.save();
      ctx.translate(x, y);
      if (toLeft && !body.sides?.other) ctx.scale(-1, 1);
      stamp(ctx, seen as DrawnPuppet, pose, 0, 0, by);
      ctx.restore();
    }
  }
  if (how.includes('areas')) {
    ctx.lineWidth = 3;
    ctx.font = '22px sans-serif';
    for (const { id, area, on, stand } of hotspotsFor(game, state)) {
      if (on || !area || !('x' in area)) continue;
      ctx.strokeStyle = '#ff2fd0';
      ctx.strokeRect(area.x, area.y, area.w, area.h);
      ctx.fillStyle = '#ff2fd0';
      ctx.fillText(id, area.x + 6, area.y + 24);
      if (!stand) continue;
      ctx.beginPath();
      ctx.arc(stand.x, stand.y, 7, 0, 7);
      ctx.fill();
      ctx.fillText(id, stand.x + 10, stand.y + 8);
    }
  }
  if (how.includes('words')) {
    ctx.fillStyle = 'rgb(30 26 34 / 70%)';
    ctx.fillRect(340, 548, 1240, 400);
  }
  return canvas.toDataURL('image/png');
}

Object.assign(window, { see });
document.title = 'ready';
