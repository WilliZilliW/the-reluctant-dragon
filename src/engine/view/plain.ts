import type { Body, Bone } from '../core/body';
import { layOut, type Pose } from '../core/puppet';
import type { DrawnPuppet } from './figures';
import { shade } from './shade';

/** From which side a part is seen. */
export type View = 'side' | 'front' | 'back';

/** Draws one part into its box. `shows` is the name of the drawing. */
export type DrawBone = (ctx: CanvasRenderingContext2D, bone: Bone, shows: string, view: View) => void;

/** Colours for somebody who has no pictures yet. */
export interface Colours {
  skin: string;
  coat: string;
  /** Trousers or stockings, the feet, and the hair. They follow from the coat and the skin without these. */
  legs?: string;
  feet?: string;
  hair?: string;
  beak?: string;
  /** Whoever sits on it, if it is somebody from `riding`. */
  rider?: Colours;
}

/**
 * Gives a body its drawings, and makes it something that a game can show. What is drawn outside the box of a part is cut off,
 * unless the part has `room`: `eachBone(person(), (one) => (one.id === 'head' ? { ...one, room: 16 } : one))`.
 */
export function dressed(body: Body, draw: DrawBone, density = 2, view: View = 'side'): DrawnPuppet {
  const { bones, sides, ...rest } = body;
  return {
    ...rest,
    parts: bones.map(({ box, shows, room = 0, ...part }) => ({
      ...part,
      drawings: Object.fromEntries(
        shows.map((name) => {
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.ceil((box.w + room * 2) * density));
          canvas.height = Math.max(1, Math.ceil((box.h + room * 2) * density));
          const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
          ctx.scale(density, density);
          ctx.translate(room, room);
          draw(ctx, { box, shows, room, ...part }, name, view);
          return [
            name,
            {
              source: canvas,
              joint: box.joint.map((at) => (at + room) * density) as [number, number],
              density,
            },
          ];
        }),
      ),
    })),
    ...(sides && {
      sides: {
        ...(sides.front && { front: dressed(sides.front, draw, density, 'front') }),
        ...(sides.back && { back: dressed(sides.back, draw, density, 'back') }),
      },
    }),
  };
}

/**
 * Draws a figure in one position onto any canvas: for a portrait, a sheet or a film strip. `how` tells how a part goes onto
 * what is there already: `destination-out` takes away what the part covers.
 */
export function stamp(
  ctx: CanvasRenderingContext2D,
  puppet: DrawnPuppet,
  pose: Pose,
  x: number,
  y: number,
  scale = 1,
  how?: (part: string) => GlobalCompositeOperation,
) {
  for (const laid of layOut(puppet, pose)) {
    const drawing = puppet.parts.find(({ id }) => id === laid.id)?.drawings[laid.shows];
    if (!drawing) continue;
    const { source, joint, density = 1 } = drawing;
    ctx.save();
    if (how) ctx.globalCompositeOperation = how(laid.id);
    ctx.translate(x + laid.x * scale, y + laid.y * scale);
    ctx.rotate((laid.turn * Math.PI) / 180);
    ctx.scale((laid.wide * scale) / density, (laid.tall * scale) / density);
    ctx.drawImage(source, -joint[0], -joint[1]);
    ctx.restore();
  }
}

type Ctx = CanvasRenderingContext2D;
type Point = [x: number, y: number];

function shape(ctx: Ctx, colour: string, draw: () => void): void {
  ctx.fillStyle = colour;
  ctx.beginPath();
  draw();
  ctx.fill();
}

/** A limb that is thicker at one end, with a round end at both joints. */
function limb(ctx: Ctx, colour: string, { w, h }: Bone['box'], end: number): void {
  const [a, b] = [w / 2, (w * end) / 2];
  shape(ctx, colour, () => {
    ctx.arc(w / 2, a, a, Math.PI, 0);
    ctx.lineTo(w / 2 + b, h - b);
    ctx.arc(w / 2, h - b, b, 0, Math.PI);
    ctx.closePath();
  });
}

/** Goes softly through points and back to the first one. */
function blob(ctx: Ctx, colour: string, { w, h }: Bone['box'], points: Point[]): void {
  const at = (i: number): Point => {
    const [x, y] = points[(i + points.length) % points.length] as Point;
    return [x * w, y * h];
  };
  const middle = (i: number): Point => {
    const [a, b] = [at(i), at(i + 1)];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  shape(ctx, colour, () => {
    ctx.moveTo(...middle(-1));
    points.forEach((_, i) => {
      ctx.quadraticCurveTo(...at(i), ...middle(i));
    });
    ctx.closePath();
  });
}

function eyes(ctx: Ctx, { w, h }: Bone['box'], shows: string, places: number[]): void {
  const size = places.length === 1 ? Math.min(w, h) * 0.34 : Math.min(h * 0.4, w * 0.16);
  for (const x of places) {
    const middle: Point = [x * w, h / 2];
    if (shows === 'shut') {
      ctx.strokeStyle = '#1d1a17';
      ctx.lineWidth = size * 0.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(middle[0] - size * 0.9, middle[1]);
      ctx.quadraticCurveTo(middle[0], middle[1] + size * 0.6, middle[0] + size * 0.9, middle[1]);
      ctx.stroke();
      continue;
    }
    const open = shows === 'half' ? 0.6 : shows === 'wide' ? 1.25 : 1;
    shape(ctx, '#fbf8f0', () => ctx.ellipse(...middle, size * 1.05, size * 1.15 * open, 0, 0, 7));
    shape(ctx, '#1d1a17', () =>
      ctx.ellipse(middle[0] + size * 0.2, middle[1], size * 0.55, size * 0.7 * Math.min(open, 1), 0, 0, 7),
    );
  }
}

function mouth(ctx: Ctx, { w, h }: Bone['box'], shows: string): void {
  const [x, y] = [w / 2, h / 2];
  const open: Record<string, Point> = {
    a: [0.24, 0.32],
    o: [0.14, 0.26],
    e: [0.28, 0.16],
    grin: [0.36, 0.2],
  };
  const hole = open[shows];
  if (hole) {
    shape(ctx, '#3a1614', () => {
      if (shows === 'grin') {
        ctx.moveTo(x - hole[0] * w, y - h * 0.1);
        ctx.quadraticCurveTo(x, y + h * 0.1, x + hole[0] * w, y - h * 0.1);
        ctx.quadraticCurveTo(x, y + h * 0.75, x - hole[0] * w, y - h * 0.1);
      } else ctx.ellipse(x, y, hole[0] * w, hole[1] * h, 0, 0, 7);
    });
    return;
  }
  const curve = { smile: 0.34, frown: -0.34 }[shows] ?? 0;
  const half = w * (shows === 'small' ? 0.14 : 0.3);
  ctx.strokeStyle = '#3a1614';
  ctx.lineWidth = h * 0.13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - half, y - (curve * h) / 2);
  ctx.quadraticCurveTo(x, y + curve * h, x + half, y - (curve * h) / 2);
  ctx.stroke();
}

/**
 * Plain drawings in a few flat colours, made by the engine. They are for trying out a game before it has pictures: one
 * sees who it is, where they look and what they do. What is on the far side is darker.
 */
export function plain({
  skin,
  coat,
  legs = shade(coat, 0.62),
  feet = '#2a2522',
  hair = '#4a3527',
  beak = '#d9962f',
  rider = { skin: '#d9a987', coat: shade(coat, 1.35) },
}: Colours): DrawBone {
  return (ctx, bone, shows, view) => {
    const { id, box } = bone;
    if (id.startsWith('rider-')) return plain(rider)(ctx, { ...bone, id: id.slice(6) }, shows, view);
    const far = id.startsWith('far-') && view === 'side' ? 0.74 : 1;
    const name = id.replace(/^(near|far)-/, '').replace(/^(hind|fore)-/, '');
    const { w, h, joint } = box;
    const beast = /-(hind|fore)-/.test(id);
    const of = (colour: string, by = 1) => shade(colour, far * by);
    switch (name) {
      case 'thigh':
        return limb(ctx, of(beast ? coat : legs), box, beast ? 0.6 : 0.8);
      case 'shin':
        return limb(ctx, of(beast ? shade(coat, 0.94) : legs), box, beast ? 0.72 : 0.72);
      case 'foot':
        return shape(ctx, of(feet), () => {
          if (view === 'side') {
            ctx.moveTo(w * 0.06, h * 0.1);
            ctx.lineTo(w * 0.5, 0);
            ctx.quadraticCurveTo(w, h * 0.4, w, joint[1] + (h - joint[1]) * 0.96);
            ctx.lineTo(0, joint[1] + (h - joint[1]) * 0.96);
          } else ctx.roundRect(0, 0, w, h * 0.98, w * 0.35);
        });
      case 'arm':
        return limb(ctx, of(coat, view === 'side' ? 0.88 : 0.92), box, 0.88);
      case 'forearm':
        return limb(ctx, of(coat, view === 'side' ? 0.88 : 0.92), box, 0.76);
      case 'hand':
        shape(ctx, of(skin), () => {
          if (shows === 'fist') ctx.arc(joint[0], joint[1] + h * 0.26, w * 0.32, 0, 7);
          else ctx.ellipse(joint[0], joint[1] + h * 0.27, w * 0.27, h * 0.36, 0, 0, 7);
        });
        if (shows === 'point')
          shape(ctx, of(skin), () =>
            ctx.roundRect(joint[0] - w * 0.09, joint[1] + h * 0.3, w * 0.18, h * 0.54, w * 0.09),
          );
        if (shows === 'open')
          shape(ctx, of(skin), () =>
            ctx.ellipse(joint[0] + w * 0.26, joint[1] + h * 0.2, w * 0.1, h * 0.2, -0.6, 0, 7),
          );
        return;
      case 'skirt':
        return shape(ctx, coat, () => {
          ctx.moveTo(w * 0.24, h * 0.06);
          ctx.quadraticCurveTo(w * 0.5, 0, w * 0.76, h * 0.06);
          ctx.quadraticCurveTo(w * 0.86, h * 0.6, w, h * 0.96);
          ctx.quadraticCurveTo(w * 0.5, h * 1.02, 0, h * 0.96);
          ctx.quadraticCurveTo(w * 0.14, h * 0.6, w * 0.24, h * 0.06);
        });
      case 'body':
        // Lying on its side it belongs to somebody on four legs or with wings.
        if (w > h)
          return blob(ctx, coat, box, [
            [0.1, 0.12],
            [0.5, 0.06],
            [0.85, -0.02],
            [1.02, 0.4],
            [0.9, 0.95],
            [0.5, 1.06],
            [0.12, 0.9],
            [-0.03, 0.4],
          ]);
        return blob(
          ctx,
          coat,
          box,
          view === 'side'
            ? [
                [0.3, 0.02],
                [0.78, 0.02],
                [1.01, 0.3],
                [0.96, 0.75],
                [0.92, 1.06],
                [0.1, 1.06],
                [0.06, 0.7],
                [0.02, 0.2],
              ]
            : [
                [0.2, 0.01],
                [0.8, 0.01],
                [1.04, 0.16],
                [0.9, 0.62],
                [0.94, 1.08],
                [0.06, 1.08],
                [0.1, 0.62],
                [-0.04, 0.16],
              ],
        );
      case 'neck':
        return blob(ctx, shade(coat, 0.97), box, [
          [0.2, 0.02],
          [0.8, 0.02],
          [0.92, 0.5],
          [1.05, 1.02],
          [-0.05, 1.02],
          [0.08, 0.5],
        ]);
      case 'head':
        if (joint[0] < w * 0.4) {
          // Whoever has four legs. A flat head has a long nose, and a high one a short one.
          const nose = Math.min(1, Math.max(0, (h / w - 0.45) / 0.4));
          blob(ctx, coat, box, [
            [0, 0.06],
            [0.42, -0.06],
            [0.72 - nose * 0.04, 0.2 + nose * 0.1],
            [1.02 - nose * 0.16, 0.34 + nose * 0.14],
            [1.02 - nose * 0.16, 0.9],
            [0.62, 0.96],
            [0.2, 1.06],
            [-0.05, 0.6],
          ]);
          return shape(ctx, shade(coat, 0.4), () =>
            ctx.ellipse(w * (0.93 - nose * 0.13), h * (0.47 + nose * 0.08), w * 0.045, w * 0.04, 0.4, 0, 7),
          );
        }
        // Whoever has wings.
        if (joint[1] === h / 2)
          return blob(ctx, coat, box, [
            [0.1, 0.05],
            [0.9, 0.05],
            [1.04, 0.5],
            [0.9, 1],
            [0.1, 1],
            [-0.04, 0.5],
          ]);
        shape(ctx, shade(skin, 0.95), () => ctx.roundRect(w * 0.36, h * 0.72, w * 0.28, h * 0.28, w * 0.1));
        if (view === 'back')
          return shape(ctx, hair, () => ctx.ellipse(w / 2, h * 0.46, w * 0.42, h * 0.45, 0, 0, 7));
        blob(
          ctx,
          skin,
          box,
          view === 'side'
            ? [
                [0.12, 0.02],
                [0.72, -0.02],
                [0.92, 0.3],
                [0.94, 0.7],
                [0.74, 0.99],
                [0.3, 0.97],
                [0.06, 0.6],
              ]
            : [
                [0.14, 0],
                [0.86, 0],
                [0.98, 0.45],
                [0.8, 0.98],
                [0.2, 0.98],
                [0.02, 0.45],
              ],
        );
        if (view === 'side') {
          blob(ctx, skin, box, [
            [0.8, 0.4],
            [1.02, 0.6],
            [0.94, 0.68],
            [0.78, 0.66],
          ]);
          blob(ctx, hair, box, [
            [0.02, 0.1],
            [0.5, -0.02],
            [0.9, 0.06],
            [0.66, 0.24],
            [0.4, 0.3],
            [0.34, 0.68],
            [0.1, 0.8],
            [0, 0.4],
          ]);
        } else
          blob(ctx, hair, box, [
            [0.02, 0.12],
            [0.5, -0.03],
            [0.98, 0.12],
            [1, 0.5],
            [0.86, 0.24],
            [0.5, 0.2],
            [0.14, 0.24],
            [0, 0.5],
          ]);
        return;
      case 'eyes':
        return eyes(ctx, box, shows, w > h * 1.4 ? (view === 'side' ? [0.44, 0.84] : [0.24, 0.76]) : [0.5]);
      case 'brows':
        return shape(ctx, shade(hair, 0.8), () => {
          for (const x of view === 'side' ? [0.42, 0.83] : [0.24, 0.76])
            ctx.roundRect(w * (x - 0.15), h * 0.34, w * 0.3, h * 0.34, h * 0.17);
        });
      case 'mouth':
        return mouth(ctx, box, shows);
      case 'jaw':
        return blob(ctx, shade(coat, 0.85), box, [
          [0, 0],
          [1, 0],
          [1, 0.7],
          [0.4, 1.1],
          [0, 0.8],
        ]);
      case 'ears':
        return blob(ctx, shade(coat, 0.8), box, [
          [0.5, -0.1],
          [0.95, 0.6],
          [0.8, 1.05],
          [0.2, 1.05],
          [0.05, 0.6],
        ]);
      case 'tail':
        if (w > h)
          return blob(ctx, shade(coat, 0.8), box, [
            [0, 0.02],
            [0.6, 0.1],
            [1.04, 0.3],
            [1.04, 0.7],
            [0.6, 0.9],
            [0, 0.98],
            [0.1, 0.5],
          ]);
        return limb(ctx, shade(coat, 0.72), box, 0.8);
      case 'tail-end':
        return limb(ctx, shade(coat, 0.66), box, 0.5);
      case 'horns':
        ctx.strokeStyle = '#e8dcc0';
        ctx.lineCap = 'round';
        for (const [thick, x, y] of [
          [0.13, 0.62, 0.3],
          [0.19, 0.84, 0.14],
        ] as const) {
          ctx.lineWidth = h * thick;
          ctx.beginPath();
          ctx.moveTo(...joint);
          ctx.quadraticCurveTo(w * (x - 0.1), h * 0.86, w * x, h * y);
          ctx.stroke();
        }
        return;
      case 'wing':
        if (shows === 'tucked')
          return blob(ctx, of(shade(coat, 0.8)), box, [
            [0.42, 0.36],
            [0.66, 0.04],
            [0.94, 0.04],
            [1, 0.28],
            [0.84, 0.46],
            [0.56, 0.56],
          ]);
        if (shows === 'folded')
          return blob(ctx, of(shade(coat, 0.8)), box, [
            [0, 0.62],
            [0.5, 0],
            [0.98, 0.02],
            [1.02, 0.5],
            [0.6, 1],
            [0.2, 0.9],
          ]);
        return blob(ctx, of(shade(coat, 0.8)), box, [
          [0, 0.05],
          [0.5, -0.05],
          [1, 0.05],
          [1.02, 0.5],
          [0.7, 0.75],
          [0.55, 0.98],
          [0.42, 0.75],
          [0.26, 0.92],
          [0.18, 0.62],
          [0, 0.6],
        ]);
      case 'beak':
        if (shows === 'shut')
          return blob(ctx, beak, box, [
            [0, 0.05],
            [0.3, 0.05],
            [1.15, 0.55],
            [0.3, 0.95],
            [0, 0.95],
          ]);
        blob(ctx, beak, box, [
          [0, 0],
          [0.4, -0.06],
          [1.1, 0.1],
          [0.2, 0.5],
          [0, 0.5],
        ]);
        return blob(ctx, shade(beak, 0.8), box, [
          [0, 0.5],
          [0.2, 0.5],
          [0.95, 0.98],
          [0.3, 1.04],
          [0, 1],
        ]);
      default:
        return shape(ctx, coat, () => ctx.roundRect(0, 0, w, h, Math.min(w, h) / 4));
    }
  };
}
