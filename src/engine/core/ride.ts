import { type Body, type Bone, blend, neat, over } from './body';
import { type Pose, poseAt } from './puppet';

const RIDER = 'rider-';
/** Moves that need feet on the ground. */
const ON_FOOT = /^(rest|walk|run|sneaks|climbs|sits|kneels|lies|sleeps|falls|pushes|takesLow)$/;
/** How somebody sits in the saddle with the reins in their hands, in degrees. */
const SITS: Record<string, number> = {
  'near-thigh': -56,
  'near-shin': 60,
  'near-foot': -6,
  'far-thigh': -64,
  'far-shin': 66,
  'far-foot': -6,
  'near-arm': -26,
  'near-forearm': -58,
  'far-arm': -32,
  'far-forearm': -52,
};

/**
 * Somebody who sits on a horse, or on anything else that has a `body`: one figure that goes as the animal goes, and feels
 * and speaks as the rider does. The parts of the rider have `rider-` before their names, so that a game can draw them.
 *
 * `at` moves the saddle, forward and up, as parts of the length and the depth of the animal. Where both have a move of the
 * same name, it is that of the rider, and that of the animal has `mount-` before its name. Seen only from the side.
 */
export function riding(rider: Body, mount: Body, at: { x?: number; y?: number } = {}): Body {
  const back = mount.bones.find(({ id }) => id === 'body');
  const hips = rider.bones.find(({ id }) => id === 'body');
  if (!back || !hips) throw new Error('Both need a part that is called `body`');
  const leg = -hips.at[1];
  const saddle: [number, number] = [(at.x ?? 0.02) * back.box.w, (-0.5 - (at.y ?? 0.02)) * back.box.h];
  const inFront = Math.max(...mount.bones.map(({ front = 0 }) => front));
  const behind = Math.min(...mount.bones.map(({ front = 0 }) => front).filter((front) => front > 0)) - 0.5;
  const bones = rider.bones.map(
    (bone): Bone => ({
      ...bone,
      id: RIDER + bone.id,
      parent: RIDER + bone.parent,
      ...(!bone.parent && { parent: 'body', at: [bone.at[0] + saddle[0], bone.at[1] + leg + saddle[1]] }),
      ...(SITS[bone.id] !== undefined && { turn: SITS[bone.id] }),
      // The reins are in the hands.
      ...(bone.id.endsWith('-hand') && { shows: ['fist', ...bone.shows.filter((name) => name !== 'fist')] }),
      front: bone.id.startsWith('far-') ? behind : inFront + 0.5,
    }),
  );
  const mine = (pose: Pose): Pose =>
    Object.fromEntries(
      Object.entries(pose)
        .filter(([id]) => !/(thigh|shin|foot|skirt)$/.test(id))
        .map(([id, { x: _x, y, ...bend }]) => [
          RIDER + id,
          {
            ...bend,
            // Whoever sits does not step forward or sink.
            ...(y !== undefined && id !== 'body' && { y }),
            ...(bend.turn !== undefined && { turn: neat(bend.turn - (SITS[id] ?? 0)) }),
            ...(id.endsWith('-hand') && { shows: bend.shows ?? 'open' }),
          },
        ]),
    );
  const gestures = Object.entries(rider.moves)
    .filter(([name]) => !ON_FOOT.test(name))
    .map(([name, move]) => [
      name,
      { ...move, frames: move.frames.map(([when, pose]): [number, Pose] => [when, mine(pose)]) },
    ]);
  /** Leans forward by as much as it goes faster, and gives way at the hips. */
  const seat = (name: string, move: Body['moves'][string]) => {
    const lean = { walk: 1, trot: 5, run: 16 }[name];
    if (lean === undefined) return move;
    return {
      ...move,
      frames: move.frames.map(([when, pose]): [number, Pose] => [
        when,
        over(pose, {
          [`${RIDER}body`]: { turn: neat(lean - (pose.body?.turn ?? 0)) },
          [`${RIDER}head`]: { turn: neat(-lean * 0.6) },
        }),
      ]),
    };
  };
  const moves = Object.fromEntries(
    Object.entries(mount.moves).flatMap(([name, move]) => {
      const taken = !ON_FOOT.test(name) && rider.moves[name];
      return [[taken ? `mount-${name}` : name, seat(name, move)]];
    }),
  );
  const breath = rider.moves.rest && poseAt({ ...rider.moves.rest, loop: true }, rider.moves.rest.ms * 0.45);
  if (moves.rest && breath?.body)
    moves.rest = {
      ...moves.rest,
      frames: moves.rest.frames.map(([when, pose]): [number, Pose] => [
        when,
        over(pose, {
          [`${RIDER}body`]: blend(
            {},
            { tall: breath.body?.tall ?? 1 },
            Math.sin(Math.PI * when) ** 2,
          ) as object,
        }),
      ]),
    };
  const { sides: _sides, ...animal } = mount;
  const { talk } = rider;
  return {
    ...animal,
    bones: [...mount.bones, ...bones],
    tall: -back.at[1] - saddle[1] + rider.tall - leg,
    moves: { ...moves, ...Object.fromEntries(gestures) },
    moods: Object.fromEntries(Object.entries(rider.moods ?? {}).map(([name, pose]) => [name, mine(pose)])),
    ...(talk && { talk: { ...talk, part: RIDER + talk.part } }),
    blink: { ...mount.blink, ...mine(rider.blink ?? {}) },
  };
}
