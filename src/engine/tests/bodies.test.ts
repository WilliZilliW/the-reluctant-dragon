import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BEASTS, BIRDS, beast, bird } from '../core/animals';
import { type Body, missingInBody, undrawn } from '../core/body';
import { type ActMove, person } from '../core/person';
import { layOut, mouthsOf, type Pose, type Puppet, poseAt, together } from '../core/puppet';
import { riding } from '../core/ride';

const YAWNS: ActMove = {
  ms: 2100,
  frames: [
    [0, {}],
    [0.3, { near: [70, 130], lean: -6, head: -22, and: { mouth: { shows: 'a' }, eyes: { shows: 'shut' } } }],
    [1, {}],
  ],
};
const BODIES: Record<string, Body> = {
  person: person(),
  'person in a gown': person({ gown: true }),
  child: person({ tall: 200, heads: 3.5, legs: 0.36, wide: 0.32 }),
  'somebody who yawns': person({ acts: { yawns: YAWNS } }),
  giant: person({ tall: 480, heads: 8, legs: 0.5, wide: 0.4 }),
  ...Object.fromEntries(Object.entries(BEASTS).map(([name, shape]) => [name, beast(shape)])),
  ...Object.fromEntries(Object.entries(BIRDS).map(([name, shape]) => [name, bird(shape)])),
  rider: riding(person(), beast({ tall: 290, ...BEASTS.horse })),
  'rider in a gown': riding(person({ gown: true }), beast(BEASTS.pig)),
};
const FEET = /^(?!rider).*foot$/;
/** The corners of the soles: how far under the ground, and where they are along it. */
function soles(body: Body, pose: Pose): { id: string; heel: number[]; ball: number[] }[] {
  const puppet = undrawn(body);
  return layOut(puppet, pose)
    .filter(({ id }) => FEET.test(id))
    .map(({ id, x, y, turn }) => {
      const { box } = body.bones.find((bone) => bone.id === id) as Body['bones'][number];
      const angle = (turn * Math.PI) / 180;
      const at = (dx: number, dy: number) => [
        x + dx * Math.cos(angle) - dy * Math.sin(angle),
        y + dx * Math.sin(angle) + dy * Math.cos(angle),
      ];
      const under = box.h - box.joint[1];
      return { id, heel: at(-box.joint[0], under), ball: at(box.w * 0.9 - box.joint[0], under) };
    });
}

describe.each(Object.entries(BODIES))('%s', (_, body) => {
  const { moves, stride = 0, tall } = body;
  const rest = moves.rest as Puppet['moves'][string];

  it('has everything that its moves and moods ask for', () => {
    expect(missingInBody(body)).toEqual([]);
  });

  it('goes round without a jump', () => {
    for (const [name, move] of Object.entries(moves)) {
      if (!move.loop) continue;
      const [first, last] = [move.frames[0]?.[1], move.frames.at(-1)?.[1]];
      for (const [id, bend] of Object.entries(first ?? {}))
        for (const key of ['turn', 'x', 'y'] as const)
          expect(bend[key] ?? 0, `${name}: ${id} ${key}`).toBeCloseTo(last?.[id]?.[key] ?? 0, 1);
    }
  });

  it('does not push its feet through the floor', () => {
    for (const [name, move] of Object.entries(moves))
      for (let ms = 0; ms <= move.ms; ms += move.ms / 60) {
        const pose = move.loop ? poseAt(move, ms) : together(poseAt(rest, 0), poseAt(move, ms));
        for (const { id, ball } of soles(body, pose))
          expect((ball[1] as number) / tall, `${name} at ${Math.round(ms)}: ${id}`).toBeLessThan(0.03);
      }
  });

  it('keeps a foot where it is while it stands on it', () => {
    const { walk } = moves;
    if (!walk) throw new Error('Nobody walks');
    const COUNT = 120;
    const marks = new Map<string, number[]>();
    for (let i = 0; i < COUNT; i++) {
      const far = (stride * i) / COUNT;
      for (const { id, ball } of soles(body, poseAt(walk, (walk.ms * i) / COUNT))) {
        const [x, y] = ball as [number, number];
        if (Math.abs(y) > tall * 0.006) continue;
        // The same step may go on from the end of the round to the beginning.
        const step = ((((x + far) % stride) + stride) % stride) / stride;
        marks.set(id, [...(marks.get(id) ?? []), step]);
      }
    }
    expect(marks.size).toBeGreaterThan(1);
    for (const [id, steps] of marks) {
      const turned = steps.map((step) => 2 * Math.PI * step);
      const middle = Math.atan2(
        turned.reduce((sum, a) => sum + Math.sin(a), 0),
        turned.reduce((sum, a) => sum + Math.cos(a), 0),
      );
      const away = turned.map((a) => Math.abs(Math.atan2(Math.sin(a - middle), Math.cos(a - middle))));
      const slides = (Math.max(...away) / (2 * Math.PI)) * stride;
      expect(slides / tall, `${id} slides`).toBeLessThan(
        body.bones.some((bone) => bone.id === 'skirt') ? 0.2 : 0.045,
      );
    }
  });
});

it('somebody does what only they do, from every side, and all the rest', () => {
  const { moves, sides } = person({ acts: { yawns: YAWNS, bows: { ...YAWNS, ms: 5000 } } });
  expect(Object.keys(moves)).toEqual(expect.arrayContaining(['yawns', 'walk', 'nods']));
  expect(moves.bows?.ms).toBe(5000);
  const yawn = poseAt(moves.yawns as Puppet['moves'][string], 630);
  expect([yawn.mouth?.shows, yawn['near-arm']?.turn]).toEqual(['a', -70]);
  expect(sides?.front?.moves.yawns).toBeDefined();
});

it('somebody feels what only they feel, from every side where the face is seen', () => {
  const smug = { brows: 1, slant: 5, mouth: 'smile', eyes: 'half', head: -6 };
  const { moods, sides } = person({ feels: { smug, sad: { mouth: 'o' } } });
  expect(moods?.smug).toMatchObject({
    mouth: { shows: 'smile' },
    eyes: { shows: 'half' },
    head: { turn: -6 },
  });
  expect(moods?.smug?.brows?.y).toBeLessThan(0);
  expect(moods?.smug?.brows?.turn).toBe(5);
  // One of the ready ones is changed in the same way, and the others are there as before.
  expect(moods?.sad).toEqual({ brows: { y: 0, turn: 0 }, mouth: { shows: 'o' } });
  expect(moods?.glad).toEqual(person().moods?.glad);
  expect(sides?.front?.moods?.smug).toBeDefined();
});

it('the guide tells what the bodies can do, all of it and nothing else', () => {
  const guide = readFileSync(join(import.meta.dirname, '../docs/from-a-book.md'), 'utf8');
  const told = (name: string) =>
    (guide.split('\n').find((line) => line.startsWith(`| \`${name}()\``)) ?? '').split('|').slice(2, 4);
  for (const [name, body] of [
    ['person', person()],
    ['beast', beast()],
    ['bird', bird()],
  ] as const) {
    const [moves = '', moods = ''] = told(name);
    const list = (text: string) => text.split(',').map((word) => word.trim());
    expect(list(moves).sort(), name).toEqual(Object.keys(body.moves).sort());
    if (!moods.includes('the same'))
      expect(list(moods).sort(), name).toEqual(Object.keys(body.moods ?? {}).sort());
  }
});

it('whoever rides sits on the back of the animal in every move, and speaks with their own mouth', () => {
  const both = riding(person(), beast({ tall: 290, ...BEASTS.horse }));
  const puppet = undrawn(both);
  for (const [name, move] of Object.entries(both.moves))
    for (const t of [0, 0.3, 0.6, 0.9]) {
      const laid = new Map(layOut(puppet, poseAt(move, move.ms * t)).map((one) => [one.id, one]));
      const [seat, back, head] = ['rider-body', 'body', 'rider-head'].map((id) => laid.get(id));
      if (!seat || !back || !head) throw new Error('Somebody is missing');
      const apart = Math.hypot(seat.x - back.x, seat.y - back.y);
      expect(apart, name).toBeGreaterThan(50);
      expect(apart, name).toBeLessThan(90);
      expect(head.y, name).toBeLessThan(seat.y);
    }
  expect(both.talk?.part).toBe('rider-mouth');
  expect(Object.keys(both.moves)).toEqual(
    expect.arrayContaining(['run', 'waves', 'nods', 'mount-nods', 'rears']),
  );
  expect(both.moods?.glad).toHaveProperty('rider-mouth');
});

it('an animal speaks with its jaw, and one with wings flies', () => {
  const dragon = beast(BEASTS.dragon);
  const puppet = undrawn(dragon);
  const jaws = mouthsOf(dragon.talk as NonNullable<Puppet['talk']>).map(
    (mouth) => layOut(puppet, mouth).find(({ id }) => id === 'jaw')?.turn ?? 0,
  );
  const shut = layOut(puppet, {}).find(({ id }) => id === 'jaw')?.turn ?? 0;
  expect(Math.max(...jaws) - shut).toBeGreaterThan(15);
  expect(jaws).toContain(shut);
  expect(Object.keys(dragon.moves)).toEqual(expect.arrayContaining(['flies', 'flaps', 'sleeps']));
  expect(Object.keys(beast(BEASTS.dog).moves)).not.toContain('flies');
  const feet = soles(dragon, poseAt(dragon.moves.flies as Puppet['moves'][string], 300));
  for (const { id, ball } of feet) expect(ball[1], id).toBeLessThan(-0.2 * dragon.tall);
});

it('whoever sleeps has shut eyes, and lies on the ground without going into it', () => {
  for (const [name, body] of Object.entries(BODIES)) {
    const { sleeps } = body.moves;
    if (!sleeps) continue;
    const laid = layOut(undrawn(body), poseAt(sleeps, sleeps.ms * 0.4));
    expect(laid.find(({ id }) => id === 'eyes')?.shows, name).toBe('shut');
    const head = laid.find(({ id }) => id === 'head');
    expect(head?.y ?? 0, name).toBeLessThan(0);
  }
});

it('people are seen from all sides, and turn the same moves to every one of them', () => {
  const { moves, sides } = person();
  for (const side of [sides?.front, sides?.back]) {
    expect(Object.keys(side?.moves ?? {}).sort()).toEqual(Object.keys(moves).sort());
    expect(side?.bones.map(({ id }) => id)).toContain('head');
  }
  expect(sides?.back?.bones.map(({ id }) => id)).not.toContain('eyes');
  expect(sides?.front?.moods?.glad).toBeDefined();
});
