import { BEASTS, BIRDS, beast, bird } from '../../core/animals';
import { type Body, eachBone } from '../../core/body';
import { person } from '../../core/person';
import { poseAt, together } from '../../core/puppet';
import { riding } from '../../core/ride';
import type { DrawnPuppet } from '../../view/figures';
import { type Colours, type DrawBone, dressed, plain, stamp } from '../../view/plain';

/**
 * Every body of the engine, moving. With `?of=man&strip=walk,bows` the moments of some moves stand beside each other
 * instead, which is the way to see what is wrong with one. `side=front` is another side and `moods` all the faces.
 */
const COLOURS: Record<string, Colours> = {
  man: { skin: '#e3b591', coat: '#3f6b7a' },
  woman: { skin: '#c98f6b', coat: '#8a3f4d', hair: '#241a17' },
  child: { skin: '#edc3a2', coat: '#c7922f', hair: '#a85d2a' },
  giant: { skin: '#b7a27f', coat: '#5b5a3c', hair: '#2f2a20' },
  horse: { skin: '#000000', coat: '#8c5a35' },
  bull: { skin: '#000000', coat: '#4a3b36' },
  dog: { skin: '#000000', coat: '#b98a52' },
  cat: { skin: '#000000', coat: '#77736c' },
  pig: { skin: '#000000', coat: '#dba39a' },
  dragon: { skin: '#000000', coat: '#4d7f63' },
  hen: { skin: '#000000', coat: '#c9b48a' },
  crow: { skin: '#000000', coat: '#34343c', beak: '#55524c' },
  owl: { skin: '#000000', coat: '#8d7350' },
  goose: { skin: '#000000', coat: '#e9e6dc' },
  heron: { skin: '#000000', coat: '#8794a0' },
  rider: { skin: '#000000', coat: '#8c5a35', rider: { skin: '#e3b591', coat: '#3f6b7a' } },
  lady: { skin: '#000000', coat: '#b9b2a6', rider: { skin: '#c98f6b', coat: '#8a3f4d', hair: '#241a17' } },
};
const YAWN = { mouth: { shows: 'a' }, eyes: { shows: 'shut' } };
const BODIES: Record<string, Body> = {
  man: person(),
  woman: person({ gown: true, heads: 5.6, wide: 0.23 }),
  child: person({ tall: 210, heads: 3.6, legs: 0.38, wide: 0.3 }),
  // With a hat that sticks out of the head, and a move that nobody else has.
  giant: eachBone(
    person({
      tall: 420,
      heads: 7.4,
      legs: 0.42,
      wide: 0.42,
      feels: { bored: { brows: 0.6, mouth: 'small', eyes: 'half', head: -4 } },
      acts: {
        yawns: {
          ms: 2600,
          frames: [
            [0, {}],
            [0.35, { near: [62, 122, 20], lean: -7, head: -20, and: YAWN }],
            [0.7, { near: [66, 124, 20], far: [-20, 10], lean: -9, head: -24, and: YAWN }],
            [1, {}],
          ],
        },
      },
    }),
    (bone) => (bone.id === 'head' ? { ...bone, room: 40 } : bone),
  ),
  horse: beast({ tall: 300, ...BEASTS.horse }),
  bull: beast({ tall: 280, ...BEASTS.bull }),
  dog: beast({ tall: 130, ...BEASTS.dog }),
  cat: beast({ tall: 70, ...BEASTS.cat }),
  pig: beast({ tall: 150, ...BEASTS.pig }),
  dragon: beast({ tall: 240, ...BEASTS.dragon }),
  hen: bird({ tall: 100, ...BIRDS.hen }),
  crow: bird({ tall: 80, ...BIRDS.crow }),
  owl: bird({ tall: 100, ...BIRDS.owl }),
  goose: bird({ tall: 150, ...BIRDS.goose }),
  heron: bird({ tall: 230, ...BIRDS.heron }),
  rider: riding(person(), beast({ tall: 290, ...BEASTS.horse })),
  lady: riding(person({ gown: true, tall: 310 }), beast({ tall: 270, ...BEASTS.horse })),
};
const hatted =
  (draw: DrawBone): DrawBone =>
  (ctx, bone, shows, view) => {
    draw(ctx, bone, shows, view);
    if (bone.id !== 'head') return;
    const { w } = bone.box;
    ctx.fillStyle = '#6b2f2a';
    ctx.fillRect(w * 0.2, -34, w * 0.6, 44);
    ctx.fillRect(-w * 0.15, 4, w * 1.3, 9);
  };
const asked = new URLSearchParams(location.search);
const names = asked.get('of')?.split(',') ?? Object.keys(BODIES);
const side = asked.get('side') as 'front' | 'back' | null;
const puppets = new Map(
  names.map((name): [string, DrawnPuppet] => {
    const draw = plain(COLOURS[name] as Colours);
    const all = dressed(BODIES[name] as Body, name === 'giant' ? hatted(draw) : draw);
    return [name, (side && all.sides?.[side]) || all];
  }),
);
const canvas = document.createElement('canvas');
canvas.width = 1600;
canvas.height = Number(asked.get('high') ?? 900);
document.body.append(canvas);
const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

function ground(y: number): void {
  ctx.strokeStyle = '#8f8878';
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(canvas.width, y);
  ctx.stroke();
}
function write(text: string, x: number, y: number): void {
  ctx.fillStyle = '#4b463c';
  ctx.font = '15px sans-serif';
  ctx.fillText(text, x, y);
}

/** Rows of moments. Whoever walks also goes forward, so that a foot on the ground has to stay over its mark. */
function strips(): void {
  const COUNT = Number(asked.get('count') ?? 9);
  let row = 0;
  const high = Number(asked.get('row') ?? 200);
  for (const [name, puppet] of puppets) {
    const wide =
      Math.max(...puppet.parts.map(({ drawings }) => Object.values(drawings)[0]?.source.width ?? 0)) / 2;
    const scale = Math.min((high * 0.72) / puppet.tall, 1440 / COUNT / (wide * 1.75));
    const moves =
      asked.get('strip') === 'all' ? Object.keys(puppet.moves) : (asked.get('strip') ?? '').split(',');
    const rows: [string, (i: number) => Parameters<typeof stamp>[2]][] = asked.has('moods')
      ? [['moods', (i) => Object.values(puppet.moods ?? {})[i - 1] ?? {}]]
      : moves.map((move) => [
          move,
          (i) => {
            const one = puppet.moves[move];
            if (!one) return {};
            const rest = puppet.moves.rest;
            const base = one.loop || !rest ? {} : poseAt(rest, 0);
            return together(base, poseAt(one, (one.ms * i) / COUNT + (one.loop ? 0 : 0.001)));
          },
        ]);
    for (const [move, at] of rows) {
      const y = (row + 1) * high - 22;
      ground(y);
      write(`${name} ${move}`, 6, y + 16);
      for (let i = 0; i <= COUNT; i++) stamp(ctx, puppet, at(i), 90 + i * (1440 / COUNT), y, scale);
      row++;
    }
  }
}

/** Everybody goes through all their moves, one after another, and walks in between. */
function film(now: number): void {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  [...puppets].forEach(([name, puppet], i) => {
    const [x, y] = [120 + (i % 7) * 225, 380 + Math.floor(i / 7) * 400];
    ground(y);
    const moves = Object.entries(puppet.moves).flatMap(([id, move]) => [
      { id, move, ms: move.loop ? move.ms * 3 : move.ms + 400 },
    ]);
    let left = now % moves.reduce((sum, { ms }) => sum + ms, 0);
    const now_ = moves.find(({ ms }) => {
      left -= ms;
      return left < 0;
    });
    if (!now_) return;
    const passed = left + now_.ms;
    const rest = puppet.moves.rest;
    const base = now_.move.loop || !rest ? {} : poseAt(rest, passed);
    const pose =
      !now_.move.loop && passed > now_.move.ms && !now_.move.stays
        ? base
        : together(base, poseAt(now_.move, passed));
    stamp(ctx, puppet, pose, x, y, Math.min(1, 300 / puppet.tall));
    write(`${name}: ${now_.id}`, x - 90, y + 20);
  });
  requestAnimationFrame(film);
}

if (asked.has('strip') || asked.has('moods')) strips();
else requestAnimationFrame(film);
// For the browser check.
Object.assign(window, { puppets, poseAt, stamp });
document.body.dataset.ready = 'yes';
