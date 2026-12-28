import { describe, expect, it } from 'vitest';
import { apartFrom, fromLab, toLab } from '../core/colour';
import { filmed, poseOf, shotsOf } from '../core/film';
import { layOut, missingIn, mouthsOf, type Puppet, poseAt, together } from '../core/puppet';
import { largestScale, layOutSheets, spread } from '../core/sheet';
import { jobsOf } from '../view/art-plan';

describe('colours', () => {
  it('come back as they were', () => {
    const some: [number, number, number][] = [
      [0, 0, 0],
      [255, 255, 255],
      [200, 30, 90],
      [12, 140, 77],
    ];
    for (const rgb of some) expect(fromLab(toLab(...rgb))).toEqual(rgb);
  });

  it('are as far apart as they look', () => {
    // Known values of the colours of a screen.
    expect(toLab(255, 0, 0).map(Math.round)).toEqual([53, 80, 67]);
    const red = toLab(200, 40, 40);
    expect(apartFrom(red, toLab(204, 42, 40))).toBeLessThan(3);
    expect(apartFrom(red, toLab(40, 60, 200))).toBeGreaterThan(80);
  });
});

describe('a sheet', () => {
  const pieces = [
    { w: 30, h: 20 },
    { w: 50, h: 60 },
    { w: 40, h: 10 },
    { w: 60, h: 50 },
  ];
  const size = { w: 160, h: 140, gap: 10 };

  it('holds every piece with paper round it', () => {
    const lying = layOutSheets(pieces, size);
    lying.forEach(({ sheet, at: [x, y] }, i) => {
      const { w, h } = pieces[i] as { w: number; h: number };
      expect(x >= 10 && y >= 10 && x + w <= 150 && y + h <= 130, `${i} is outside`).toBe(true);
      lying.slice(i + 1).forEach((other, n) => {
        const { w: ow, h: oh } = pieces[i + 1 + n] as { w: number; h: number };
        const [ox, oy] = other.at;
        const apart = x + w + 10 <= ox || ox + ow + 10 <= x || y + h + 10 <= oy || oy + oh + 10 <= y;
        expect(sheet !== other.sheet || apart, `${i} and ${i + 1 + n}`).toBe(true);
      });
    });
  });

  it('keeps the order if that is wanted', () => {
    const lying = layOutSheets(pieces, { ...size, inOrder: true });
    const order = lying.map(({ sheet, at: [x, y] }) => sheet * 1e6 + y * 1e3 + x);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('leaves no large empty corner', () => {
    const lying = spread(layOutSheets(pieces, { ...size, w: 400 }), pieces, { ...size, w: 400 });
    const rights = lying.map(({ at: [x] }, i) => x + (pieces[i]?.w ?? 0));
    expect(400 - Math.max(...rights)).toBeLessThan(60);
    expect(Math.min(...lying.map(({ at: [x] }) => x))).toBeLessThan(60);
    // Still in the same order, and still apart.
    const order = [1, 3, 0, 2].map((i) => lying[i]?.at[0] ?? 0);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('is filled as well as it goes', () => {
    const scale = largestScale(pieces, size, 1, 3);
    expect(layOutSheets(pieces, size, scale).every(({ sheet }) => sheet === 0)).toBe(true);
    expect(() => layOutSheets(pieces, size, 3)).toThrow(/does not fit/);
  });
});

/** An arm that waves, with a face. */
const doll: Puppet<string> = {
  parts: [
    { id: 'arm', at: [0, -50], drawings: { plain: { source: 'arm', joint: [0, 0] } } },
    {
      id: 'mouth',
      at: [0, -90],
      drawings: Object.fromEntries(['shut', 'a', 'o', 'down'].map((n) => [n, { source: n, joint: [0, 0] }])),
    },
  ],
  tall: 100,
  stride: 80,
  moves: {
    rest: { ms: 1000, loop: true, frames: [[0, {}]] },
    walk: {
      ms: 800,
      loop: true,
      flows: true,
      frames: [
        [0, {}],
        [1, { arm: { turn: 80 } }],
      ],
    },
    waves: {
      ms: 600,
      at: 0.5,
      frames: [
        [0, {}],
        [0.5, { arm: { turn: -90 } }],
        [1, {}],
      ],
    },
    sits: {
      ms: 400,
      stays: true,
      frames: [
        [0, {}],
        [1, { arm: { turn: 10 } }],
      ],
    },
  },
  moods: { cross: { mouth: { shows: 'down' } } },
  talk: { part: 'mouth', shows: ['a', 'o', 'shut'] },
};

describe('a figure that is drawn frame by frame', () => {
  const shots = shotsOf(doll, {
    moves: { walk: 4, waves: 1, sits: 1 },
    moods: ['cross'],
    mouths: ['a', 'o'],
  });
  const film = filmed(doll, shots, ({ name }) => ({ source: name, joint: [0, 0] as [number, number] }));
  const seen = (...poses: Parameters<typeof together>) => layOut(film, together(...poses))[0]?.shows;

  it('has a drawing for every position, mood and mouth', () => {
    expect(shots.map(({ name }) => name)).toEqual([
      'rest',
      'walk-1',
      'walk-2',
      'walk-3',
      'walk-4',
      'waves',
      'sits',
      'rest~a',
      'rest~o',
      'rest~cross',
      'rest~cross~a',
      'rest~cross~o',
    ]);
    // A gesture is drawn where the hand is there, and whoever sits down has sat down.
    expect(shots.filter(({ name }) => ['waves', 'sits'].includes(name)).map(({ at }) => at)).toEqual([
      0.5, 1,
    ]);
    expect(missingIn(film)).toEqual([]);
  });

  it('is drawn in the position of the one with joints', () => {
    const { pose } = poseOf(
      doll,
      shots.find(({ name }) => name === 'rest~cross~o') as (typeof shots)[number],
    );
    expect(pose.mouth?.shows).toBe('o');
    expect(poseOf(doll, shots.find(({ name }) => name === 'waves') as never).pose.arm?.turn).toBe(-90);
  });

  it('walks in as many steps as there are drawings', () => {
    const { walk } = film.moves as { walk: Puppet['moves'][string] };
    expect([0, 199, 201, 450, 799, 801].map((ms) => seen(poseAt(walk, ms)))).toEqual([
      'walk-1',
      'walk-1',
      'walk-2',
      'walk-3',
      'walk-4',
      'walk-1',
    ]);
    expect([film.stride, walk.ms]).toEqual([80, 800]);
  });

  it('speaks in its mood, and keeps to what there is', () => {
    const talks = mouthsOf(film.talk as NonNullable<Puppet['talk']>);
    const rest = poseAt(film.moves.rest as never, 0);
    expect(talks.map((mouth) => seen(rest, film.moods?.cross, mouth))).toEqual([
      'rest~cross~a',
      'rest~cross~o',
      'rest~cross',
    ]);
    expect(seen(rest, talks[0])).toBe('rest~a');
    // Nobody has drawn a cross walk.
    expect(seen(poseAt(film.moves.walk as never, 0), film.moods?.cross, talks[0])).toBe('walk-1');
  });

  it('is not begun with what nobody has', () => {
    expect(() => shotsOf(doll, { moods: ['merry'] })).toThrow('No mood merry');
    expect(() => shotsOf(doll, { moves: { flies: 3 } })).toThrow('No move flies');
    expect(() => shotsOf(doll, { moves: { walk: 4 }, faces: ['walk'] })).toThrow(/one drawing/);
  });
});

describe('what is asked of whoever paints', () => {
  it('has the same words about the style in every picture', () => {
    const jobs = jobsOf(
      {
        folder: 'art/ink',
        out: 'out',
        cut: 'cut.json',
        style: 'an ink drawing',
        places: { hall: { words: 'A hall.', draw: [] } },
        sheets: { all: { who: ['ann'], words: 'Ann in parts.', like: ['paintings/place-hall.webp'] } },
        films: { ann: { words: 'Ann.' } },
      },
      { sheets: { all: ['all-1', 'all-2'] }, films: { ann: ['ann-1'] } },
    );
    expect(jobs.every(({ prompt }) => / as an ink drawing[.,]/.test(prompt))).toBe(true);
    expect(jobs.map(({ out, images }) => [out, images.length])).toEqual([
      ['paintings/place-hall.webp', 1],
      ['paintings/sheet-all-1.webp', 2],
      ['paintings/sheet-all-2.webp', 2],
      ['paintings/film-ann-look.webp', 1],
      ['paintings/film-ann-1.webp', 2],
    ]);
    // Whoever is painted in many positions looks like the first picture of them.
    expect(jobs.at(-1)?.images[1]).toBe('paintings/film-ann-look.webp');
  });
});
