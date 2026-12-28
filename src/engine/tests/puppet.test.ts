import { describe, expect, it } from 'vitest';
import { layOut, missingIn, mix, type Puppet, poseAt, together } from '../core/puppet';
import { inOrder } from '../view/figures';

const drawing = { source: null, joint: [0, 0] as [number, number] };
const puppet: Puppet = {
  tall: 100,
  parts: [
    { id: 'body', at: [0, -50], drawings: { plain: drawing } },
    { id: 'arm', parent: 'body', at: [10, 0], front: -1, drawings: { plain: drawing } },
    { id: 'hand', parent: 'arm', at: [0, 20], drawings: { open: drawing, fist: drawing }, shows: 'fist' },
  ],
  moves: {
    rest: {
      ms: 1000,
      loop: true,
      frames: [
        [0, {}],
        [0.5, { body: { y: -4 } }],
        [1, {}],
      ],
    },
    wave: {
      ms: 400,
      frames: [
        [0, {}],
        [1, { arm: { turn: -90 }, hand: { shows: 'open' } }],
      ],
    },
  },
};
const placeOf = (pose: Parameters<typeof layOut>[1], id: string) => {
  const laid = layOut(puppet, pose).find((p) => p.id === id);
  if (!laid) throw new Error(`No part ${id}`);
  return laid;
};

describe('puppets', () => {
  it('lie in order, from the back to the front', () => {
    expect(layOut(puppet, {}).map((p) => p.id)).toEqual(['arm', 'body', 'hand']);
  });

  it('carry the parts that hang on a part', () => {
    expect(placeOf({}, 'hand')).toMatchObject({ x: 10, y: -30, shows: 'fist' });
    const turned = placeOf({ arm: { turn: 90 } }, 'hand');
    expect(turned.x).toBeCloseTo(-10);
    expect(turned.y).toBeCloseTo(-50);
    expect(turned.turn).toBe(90);
    // A part that stretches does not stretch what hangs on it.
    expect(placeOf({ arm: { tall: 2 } }, 'hand')).toMatchObject({ y: -30, tall: 1 });
  });

  it('move softly between positions, and change the drawing at the end', () => {
    const { rest, wave } = puppet.moves;
    if (!rest || !wave) throw new Error('No moves');
    expect(poseAt(wave, 0).arm?.turn ?? 0).toBe(0);
    expect(poseAt(wave, 200).arm?.turn).toBeCloseTo(-45);
    expect(poseAt(wave, 200).hand?.shows).toBeUndefined();
    expect(poseAt(wave, 9000)).toEqual({ arm: { turn: -90 }, hand: { shows: 'open' } });
    // A loop comes round to where it was.
    expect(poseAt(rest, 250).body?.y).toBeCloseTo(-2);
    expect(poseAt(rest, 5250).body?.y).toBeCloseTo(-2);
  });

  it('can do one thing on top of another', () => {
    expect(
      together({ arm: { turn: 10, shows: 'a' } }, undefined, { arm: { turn: 5 } }, { arm: { shows: 'b' } })
        .arm,
    ).toMatchObject({ turn: 15, shows: 'b' });
    expect(mix({}, { arm: { wide: 3 } }, 0.5).arm?.wide).toBe(2);
  });

  it('can have lids and lips that fit every face', () => {
    const faces: Puppet = {
      ...puppet,
      parts: [
        { id: 'face', at: [0, 0], drawings: { calm: drawing, cross: drawing } },
        { id: 'lids', of: 'face', at: [0, 0], drawings: { 'calm/shut': drawing, 'cross/shut': drawing } },
      ],
      moves: {},
      moods: { cross: { face: { shows: 'cross' } } },
      blink: { lids: { shows: 'shut' } },
    };
    const lids = (pose: Parameters<typeof layOut>[1]) => layOut(faces, pose)[1]?.shows;
    expect(lids({})).toBe('calm/');
    expect(lids({ lids: { shows: 'shut' } })).toBe('calm/shut');
    expect(lids(together(faces.moods?.cross, faces.blink))).toBe('cross/shut');
    expect(missingIn(faces)).toEqual([]);
    expect(missingIn({ ...faces, blink: { lids: { shows: 'half' } } })).toEqual([
      'blink: no drawing half in lids',
    ]);
  });

  it('are checked for names that do not exist', () => {
    expect(missingIn(puppet)).toEqual([]);
    const broken: Puppet = {
      ...puppet,
      moods: { sad: { brow: { turn: 3 }, hand: { shows: 'flat' } } },
      talk: { part: 'mouth', shows: ['a'] },
    };
    expect(missingIn(broken)).toEqual([
      'mood sad: no part brow',
      'mood sad: no drawing flat in hand',
      'talk: no part mouth',
    ]);
  });
});

describe('the parts of somebody on the screen', () => {
  it('lie in their order, also when some of them show nothing now', () => {
    let all = ['far leg', 'tail', 'tip', 'near leg', 'chest'];
    const box = {
      getIndex: (one: string) => all.indexOf(one),
      moveTo: (one: string, to: number) => {
        if (to < 0 || to >= all.length) throw new Error('There is no such place');
        all = all.filter((other) => other !== one);
        all.splice(to, 0, one);
      },
    };
    const seen = (shown: string[]) => {
      inOrder(box, shown);
      return all.filter((one) => shown.includes(one));
    };
    // Somebody who lies on the tail: it is there, but nobody sees it.
    for (const shown of [
      ['far leg', 'chest', 'near leg'],
      ['near leg', 'far leg', 'tail', 'tip', 'chest'],
      ['chest', 'tail'],
    ])
      expect(seen(shown)).toEqual(shown);
  });
});
