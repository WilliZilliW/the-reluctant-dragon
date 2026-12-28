import { describe, expect, it } from 'vitest';
import { BEASTS, beast } from '../core/animals';
import { undrawn } from '../core/body';
import { apartFrom, fromLab, toLab } from '../core/colour';
import { facesOf, filmed, headIn, headOf, poseOf, shotNamed, shotsOf } from '../core/film';
import { person } from '../core/person';
import { layOut, missingIn, mouthsOf, type Puppet, poseAt, together } from '../core/puppet';
import { largestScale, layOutSheets, spread } from '../core/sheet';
import { type Detail, jobsOf, wordsTooLong, wordsToThinkOf } from '../view/art-plan';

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

/** An arm that waves, and a head with a face. */
const doll: Puppet<string> = {
  parts: [
    { id: 'arm', at: [0, -50], drawings: { plain: { source: 'arm', joint: [0, 0] } } },
    { id: 'head', at: [0, -80], drawings: { plain: { source: 'head', joint: [0, 0] } } },
    {
      id: 'eyes',
      parent: 'head',
      at: [0, -15],
      drawings: Object.fromEntries(['open', 'shut'].map((n) => [n, { source: n, joint: [0, 0] }])),
    },
    {
      id: 'mouth',
      parent: 'head',
      at: [0, -10],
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
        [1, { arm: { turn: 80 }, head: { turn: 12, y: 4 } }],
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
  moods: { cross: { mouth: { shows: 'down' }, head: { turn: 5 }, arm: { turn: 3 } } },
  talk: { part: 'mouth', shows: ['a', 'o', 'shut'] },
  blink: { eyes: { shows: 'shut' } },
};

describe('a figure that is drawn frame by frame', () => {
  const of = { moves: { walk: 4, waves: 1, sits: 1 }, moods: ['cross'], mouths: ['a', 'o'] };
  const shots = shotsOf(doll, of);
  const faces = facesOf(doll, of);
  const joint: [number, number] = [0, 0];
  const film = filmed(
    doll,
    shots,
    (shot) => {
      const head = headIn(doll, shot) as { at: [number, number]; turn: number };
      return { source: shot.name, joint, holds: { head } };
    },
    Object.fromEntries(faces.map(({ name }) => [name, { source: name, joint }])),
  );
  const [walk, rest] = [film.moves.walk, film.moves.rest] as [
    Puppet['moves'][string],
    Puppet['moves'][string],
  ];
  const laid = (...poses: Parameters<typeof together>) =>
    Object.fromEntries(layOut(film, together(...poses)).map((one) => [one.id, one]));
  const face = (...poses: Parameters<typeof together>) => laid(...poses).head?.shows;

  it('has a drawing for every position, and a head for every mood, mouth and shut eye', () => {
    expect(shots.map(({ name }) => name)).toEqual([
      'rest',
      'walk-1',
      'walk-2',
      'walk-3',
      'walk-4',
      'waves',
      'sits',
    ]);
    expect(faces.map(({ name }) => name)).toEqual([
      'rest',
      'rest~a',
      'rest~o',
      'rest~blink',
      'rest~cross',
      'rest~cross~a',
      'rest~cross~o',
      'rest~cross~blink',
    ]);
    // A gesture is drawn where the hand is there, and whoever sits down has sat down.
    expect(shots.filter(({ name }) => ['waves', 'sits'].includes(name)).map(({ at }) => at)).toEqual([
      0.5, 1,
    ]);
    expect(missingIn(film)).toEqual([]);
  });

  it('is drawn in the position of the one with joints', () => {
    expect(poseOf(doll, shots.find(({ name }) => name === 'waves') as never).pose.arm?.turn).toBe(-90);
  });

  it('has its heads painted upright, with nothing below the neck', () => {
    const head = headOf(doll);
    expect(head.parts.map(({ id }) => id)).toEqual(['head', 'eyes', 'mouth']);
    const { seen, pose } = poseOf(head, faces.find(({ name }) => name === 'rest~cross~o') as never);
    expect(
      Object.fromEntries(layOut(seen, pose).map(({ id, shows, x, y, turn }) => [id, [shows, x, y, turn]])),
    ).toEqual({
      head: ['plain', 0, 0, 0],
      eyes: ['open', 0, -15, 0],
      mouth: ['o', 0, -10, 0],
    });
    const shut = poseOf(head, faces.find(({ name }) => name === 'rest~cross~blink') as never);
    expect(shut.pose.eyes?.shows).toBe('shut');
  });

  it('walks in as many steps as there are drawings', () => {
    expect([0, 199, 201, 450, 799, 801].map((ms) => laid(poseAt(walk, ms)).body?.shows)).toEqual([
      'walk-1',
      'walk-1',
      'walk-2',
      'walk-3',
      'walk-4',
      'walk-1',
    ]);
    expect([film.stride, walk.ms]).toEqual([80, 800]);
  });

  it('carries its head along, in steps as well', () => {
    const at = (ms: number, ...more: Parameters<typeof together>) => {
      const { x, y, turn } = laid(poseAt(walk, ms), ...more).head as { x: number; y: number; turn: number };
      return [x, y, turn];
    };
    expect([0, 199, 201, 450].map((ms) => at(ms))).toEqual([
      [0, -80, 0],
      [0, -80, 0],
      [0, -79, 3],
      [0, -78, 6],
    ]);
    // A mood holds the head in its own way, whatever the body does.
    expect(at(450, film.moods?.cross)).toEqual([0, -78, 11]);
    expect(film.parts.map(({ id }) => id)).toEqual(['head', 'body']);
  });

  it('speaks and blinks in its mood, also while it walks', () => {
    const talks = mouthsOf(film.talk as NonNullable<Puppet['talk']>);
    for (const body of [poseAt(rest, 0), poseAt(walk, 300)]) {
      expect(talks.map((mouth) => face(body, film.moods?.cross, mouth))).toEqual([
        'rest~cross~a',
        'rest~cross~o',
        'rest~cross',
      ]);
      expect(face(body, talks[0])).toBe('rest~a');
      expect([face(body, film.blink), face(body, film.moods?.cross, film.blink)]).toEqual([
        'rest~blink',
        'rest~cross~blink',
      ]);
      // Nobody has drawn somebody who speaks with shut eyes.
      expect(face(body, film.moods?.cross, talks[0], film.blink)).toBe('rest~cross~a');
    }
  });

  it('can be an animal that speaks with its jaw', () => {
    const cat = undrawn(beast(BEASTS.cat));
    const heads = facesOf(cat, { moods: ['cross'], mouths: ['a', 'e'] });
    const turnOf = (name: string) => {
      const { seen, pose } = poseOf(headOf(cat), heads.find((shot) => shot.name === name) as never);
      return layOut(seen, pose).find(({ id }) => id === 'jaw')?.turn ?? 0;
    };
    expect(turnOf('rest~a') - turnOf('rest')).toBe(20);
    expect(turnOf('rest~cross~e') - turnOf('rest~cross')).toBe(10);
    const painted = filmed(
      cat,
      shotsOf(cat, {}),
      ({ name }) => ({ source: name, joint, holds: { head: { at: [40, -60] } } }),
      Object.fromEntries(heads.map(({ name }) => [name, { source: name, joint }])),
    );
    // Wide open, a little, and shut in between.
    expect(painted.talk).toEqual({ part: 'head', adds: ['a', 'e', 'a', 'e', 'e', ''] });
    expect(missingIn(painted)).toEqual([]);
  });

  it('is whole in every position as long as nobody has painted its faces', () => {
    const plain = filmed(doll, shots, ({ name }) => ({ source: name, joint }));
    expect(plain.parts.map(({ id }) => id)).toEqual(['body']);
    expect([plain.moods, plain.talk, plain.blink]).toEqual([undefined, undefined, undefined]);
    expect(missingIn(plain)).toEqual([]);
  });

  it('is not begun with what nobody has', () => {
    expect(() => facesOf(doll, { moods: ['merry'] })).toThrow('No mood merry');
    expect(() => shotsOf(doll, { moves: { flies: 3 } })).toThrow('No move flies');
    const ghost = { ...doll, parts: doll.parts.filter(({ id }) => id === 'arm') };
    expect(() => facesOf(ghost, { mouths: ['a'] })).toThrow(/name `head`/);
    expect(facesOf(ghost, {})).toEqual([]);
    expect(() => facesOf(doll, { moods: ['cross'], mouths: ['cross'] })).toThrow(
      'Two faces with the name cross',
    );
  });
});

describe('what is asked of whoever paints', () => {
  it('has the same words about the style in every picture', () => {
    const faces = facesOf(doll, { moods: ['cross'], mouths: ['o'] });
    const ask = (feelings?: Record<string, string>) =>
      jobsOf(
        {
          folder: 'art/ink',
          out: 'out',
          cut: 'cut.json',
          style: 'an ink drawing',
          places: { hall: { words: 'A hall.', draw: [] } },
          sheets: { all: { who: ['ann'], words: 'Ann in parts.', like: ['paintings/place-hall.webp'] } },
          films: { ann: { words: 'Ann.' } },
          feelings,
        },
        {
          sheets: { all: ['all-1', 'all-2'] },
          films: { ann: ['ann-1'] },
          heads: { ann: faces.map((face) => ({ name: face.name.replace('rest', 'ann-face'), face })) },
        },
      );
    const jobs = ask();
    const wordsOf = (name: string) =>
      jobs.find(({ out }) => out === `paintings/film-ann-face${name}.webp`)?.prompt;
    expect(jobs.at(-1)).toMatchObject({ images: ['sources/film-ann-face.png'], w: 512, h: 512 });
    // The calm face is there already.
    expect(wordsOf('')).toBeUndefined();
    expect(wordsOf('~o')).toMatch(
      /^Change only the expression.*calm.*speaks.*small and round.*very same one.*just as old\. The eyes.*nothing below them/,
    );
    // What is told about all of her would bring the shoes into the picture.
    expect(wordsOf('~o')).not.toContain('Ann.');
    expect(wordsOf('~cross')).toMatch(/angry.*mouth is shut/);
    // A game tells how its own feelings look.
    expect(ask({ cross: 'cold as ice' }).find(({ out }) => /cross\.webp$/.test(out))?.prompt).toMatch(
      /Now it is cold as ice\./,
    );
    expect(wordsOf('~cross~blink')).toMatch(/angry.*Both eyes are shut/);
    // A face keeps the style of the head that it is painted from.
    expect(jobs.every(({ out, prompt }) => / an ink drawing[.,]/.test(prompt) !== /-face/.test(out))).toBe(
      true,
    );
    expect(jobs.map(({ out, images }) => [out, images.length])).toEqual([
      ['paintings/place-hall.webp', 1],
      ['paintings/sheet-all-1.webp', 2],
      ['paintings/sheet-all-2.webp', 2],
      ['paintings/film-ann-look.webp', 1],
      ['paintings/film-ann-1.webp', 1],
      ...['~o', '~blink', '~cross', '~cross~o', '~cross~blink'].map((name) => [
        `paintings/film-ann-face${name}.webp`,
        1,
      ]),
    ]);
  });

  it('names every detail that has to stay the same, in every picture of the whole figure', () => {
    const ask = (details?: string[]) =>
      jobsOf(
        {
          folder: 'art/ink',
          out: 'out',
          cut: 'cut.json',
          style: 'an ink drawing',
          films: { ann: { words: 'Ann.', ...(details && { details }) } },
        },
        { films: { ann: ['ann-1', 'ann-2'] } },
      ).map(({ prompt }) => prompt);
    const all = ask(['three brass buttons', 'plain wool on the chest']);
    expect(all).toHaveLength(3);
    for (const one of all) expect(one).toMatch(/details.*: three brass buttons; plain wool on the chest\./);
    // Whoever has nothing to say about them says nothing.
    for (const one of ask()) expect(one).not.toMatch(/details/);
  });

  it('tells from which side a detail is seen, and leaves it out where that side is not', () => {
    const ask = (sides: ('front' | 'back' | undefined)[], details: Detail[]) =>
      jobsOf(
        {
          folder: 'a',
          out: 'o',
          cut: 'c',
          style: 'an ink drawing',
          films: { ann: { words: 'Ann.', details } },
        },
        {
          looks: { ann: sides.map((side) => ({ name: 'rest', move: 'rest', at: 0, ...(side && { side }) })) },
        },
      )[0]?.prompt;
    const pocket: Detail = { words: 'one pocket on the chest', seen: ['side', 'front'] };
    const bow: Detail = { words: 'a bow', seen: ['back'] };
    expect(ask([undefined, 'front', 'back'], [pocket, bow, 'brown shoes'])).toContain(
      'one pocket on the chest, which is seen only from the side and from the front; a bow, which is seen only from behind; brown shoes.',
    );
    // What is named is painted, so nobody hears of a bow that no figure on the picture shows.
    expect(ask([undefined], [pocket, bow])).not.toContain('a bow');
    expect(ask([undefined], [bow])).not.toContain('details');
  });

  it('tells what the face has with every expression', () => {
    const eyes = 'large round eyes with black pupils';
    const faces = [
      { name: 'a-face-sad', face: { name: 'sad', move: 'rest', at: 0, mood: 'sad' } },
      { name: 'a-face-blink', face: { name: 'blink', move: 'rest', at: 0, shut: true } },
    ];
    const ask = (face?: string[]) =>
      jobsOf(
        {
          folder: 'a',
          out: 'o',
          cut: 'c',
          style: 'an ink drawing',
          films: { ann: { words: 'Ann.', face, details: ['a red belt'] } },
        },
        { looks: { ann: [{ name: 'rest', move: 'rest', at: 0 }] }, heads: { ann: faces } },
      ).map(({ prompt }) => prompt);
    const [look, sad, blink] = ask(['freckles on both cheeks', eyes]);
    expect(look).toContain(`looks the same: freckles on both cheeks; ${eyes}; a red belt.`);
    expect(sad).toContain(`just as clear: freckles on both cheeks; ${eyes}.`);
    // Whoever hears of eyes opens them, and whoever hears of a belt paints the whole of Ann.
    expect(blink).toContain('just as clear: freckles on both cheeks.');
    expect(sad).not.toContain('belt');
    for (const one of ask()) expect(one).not.toContain('what this face has');
  });

  it('are told when they are longer than a painter reads', () => {
    const job = { out: 'paintings/a.webp', images: [], w: 16, h: 16, seed: 1 };
    expect(wordsTooLong([{ ...job, prompt: 'word '.repeat(400) }])).toEqual([]);
    expect(wordsTooLong([{ ...job, prompt: 'word '.repeat(500) }])).toEqual([
      expect.stringContaining('paintings/a.webp: 2500 letters'),
    ]);
  });

  it('tells what somebody is made of who is not of flesh and blood', () => {
    const face = { name: 'rest~cross', move: 'rest', at: 0, mood: 'cross' };
    const jobs = jobsOf(
      {
        folder: 'art/ink',
        out: 'out',
        cut: 'cut.json',
        style: 'an ink drawing',
        films: { tin: { words: 'A tin man.', made: 'dented tin plates with rivets' } },
      },
      { films: { tin: ['tin-1'] }, heads: { tin: [{ name: 'tin-face-cross', face }] } },
    );
    expect(jobs).toHaveLength(3);
    for (const { prompt } of jobs) expect(prompt).not.toMatch(/anatomy|muscles|skin|hair|pocket/);
    for (const { prompt } of jobs.slice(0, 2)) expect(prompt).toMatch(/dented tin plates with rivets/);
  });

  it('are told when a painter is known to take them the wrong way', () => {
    const plan = {
      folder: '',
      out: '',
      cut: '',
      style: 'an ink drawing',
      places: {
        yard: {
          words: 'A yard, with nobody in it.',
          draw: [],
          things: { kennel: { words: 'an empty kennel', draw: [], foot: 0 } },
        },
      },
      films: {
        ann: {
          words: 'Ann.',
          details: ['three brass buttons', 'no pocket on the chest', 'hair like a bush'],
        },
      },
    };
    expect(wordsToThinkOf(plan as unknown as Parameters<typeof wordsToThinkOf>[0])).toEqual([
      expect.stringMatching(/^yard: "with nobody in it"/),
      expect.stringMatching(/^ann: "no pocket on the chest"/),
      expect.stringMatching(/^ann: "hair like a bush"/),
    ]);
    // The words of the tool itself keep to it.
    for (const { prompt } of jobsOf({ ...plan, films: { ann: { words: 'Ann.' } } } as never, {
      looks: {
        ann: [
          { name: 'rest', move: 'rest', at: 0 },
          { name: 'rest', move: 'rest', at: 0, side: 'back' },
        ],
      },
      films: { ann: ['ann-1'] },
      items: [['x']],
    }))
      expect(prompt.replace(plan.places.yard.words, '')).not.toMatch(/\b(no|not|without|never)\b/);
  });
});

describe('a position that somebody wants to look at', () => {
  const ann = undrawn(person({}));
  it('is named like the drawings', () => {
    expect(shotNamed(ann, 'rest')).toMatchObject({ move: 'rest', at: 0 });
    expect(shotNamed(ann, 'walk-3', { walk: 4 })).toMatchObject({ move: 'walk', at: 0.5, name: 'walk-3' });
    expect(shotNamed(ann, 'rest~cross~a/front')).toMatchObject({ mood: 'cross', mouth: 'a', side: 'front' });
    expect(shotNamed(ann, 'rest~blink')).toMatchObject({ shut: true });
    expect(() => shotNamed(ann, 'flies')).toThrow(/No move flies/);
    expect(() => shotNamed(ann, 'rest/above')).toThrow(/No side above/);
  });
});
