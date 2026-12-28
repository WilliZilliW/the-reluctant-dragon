import assert from 'node:assert/strict';

/** Checks of the test world: places that are larger than the screen, and people who live in them. */
const text = 'document.querySelector(".captions .line .text").textContent';
const cursor = 'document.querySelector(".cursor .label").textContent';
const spot = (id) => `.hotspots [data-id="${id}"]`;
const hero = (id) => `.heroes [data-hero="${id}"]`;
const camera = (game) => game.run('running.picture.camera.box');
const placeOf = (game, id) => game.run(`running.picture.figures.placeOf(${JSON.stringify(id)}) ?? null`);
/** Clicks a place of the picture, wherever the camera has it now. */
const clickAt = async (game, x, y) => {
  const { x: left, y: top, w, h } = await camera(game);
  await game.click(((x - left) / w) * 1920, ((y - top) / h) * 1080);
};
const stands = async (game, id, { x, y }) => {
  const at = await placeOf(game, id);
  assert.ok(Math.hypot(at.x - x, at.y - y) < 8, `${id} is at ${at.x}, ${at.y} and not at ${x}, ${y}`);
  return at;
};
const hears = (game, words) => game.until(`!running.busy && ${text} === ${JSON.stringify(words)}`);
/** The camera has come to rest. */
const rests = async (game) => {
  let last;
  for (let i = 0; i < 300; i++) {
    const { x, y, w } = await camera(game);
    const now = `${x} ${y} ${w}`;
    if (now === last) return;
    last = now;
    await game.sleep(250);
  }
  throw new Error('The camera never comes to rest');
};
/** Points at somebody who goes about, until they notice it and stand still. */
const catches = async (game, id) => {
  for (let i = 0; i < 40; i++) {
    await game.over(spot(id)).catch(() => {});
    if (await game.run(`running.picture.figures.all.get(${JSON.stringify(id)}).waits`)) return;
  }
  throw new Error(`${id} never stands still`);
};
/** Moves the focus with the keyboard until it is on this. */
const focuses = async (game, id) => {
  for (let i = 0; i < 30; i++) {
    if ((await game.run('document.activeElement?.dataset?.id ?? ""')) === id) return;
    await game.press('Tab');
  }
  throw new Error(`Tab never reached ${id}`);
};
/** Writes down in every frame what is going on. */
const watch = (game, what) =>
  game.run(`window.seen = []; (function look() { seen.push(${what}); requestAnimationFrame(look); })()`);

export const worldPages = {
  'loading tells how far it is': '?slow',
  'large square pixels stay sharp': '?pixels',
};

export const worldChecks = (folder) => ({
  async 'a wide place is seen where the hero is'(game) {
    assert.deepEqual(await camera(game), { x: 0, y: 0, w: 1920, h: 1080 });
    const layer = (id) => game.run(`running.picture.layers.shown.get('${id}').image.x`);
    await clickAt(game, 1400, 960);
    await game.until('!running.walking');
    await rests(game);
    await clickAt(game, 1890, 960);
    await hears(game, 'Squelch.');
    await game.until('!running.walking');
    await stands(game, 'ann', { x: 1890, y: 960 });
    await rests(game);
    const { x } = await camera(game);
    // The hero is a little to the right of the middle, and has not had the camera move for every step.
    assert.ok(Math.abs(1890 - 192 - 960 - x) < 2, `the camera is at ${x}`);
    // What is far away has moved less, and what is close more.
    assert.ok(Math.abs((await layer('hills')) - x * 0.7) < 12);
    assert.ok(Math.abs((await layer('posts')) + x * 0.4) < 30);
    await game.shot(`${folder}/world-street.png`);
    // What is clicked is what is seen.
    await game.tap(spot('tower-door'));
    await game.until('running.state.view === "tower"');
    await game.settle();
    // To the very end of the street, and never beyond it.
    await game.tap(spot('down'));
    await game.until('running.state.view === "street" && !running.busy');
    await game.run('running.picture.figures.place("ann", { x: 4400, y: 900 })');
    await rests(game);
    assert.equal((await camera(game)).x, 4800 - 1920);
    // With the keyboard, what has the focus comes into sight.
    await focuses(game, 'post');
    assert.equal(await game.run(cursor), 'Post box');
    await game.until('running.picture.camera.box.x < 860');
  },
  async 'something happens where the hero walks, and the walk goes on'(game) {
    await clickAt(game, 1850, 900);
    await hears(game, 'Squelch.');
    await game.until('!running.walking');
    await stands(game, 'ann', { x: 1850, y: 900 });
    assert.equal((await game.state()).flags.mud, 1);
    // Somebody in a hurry does not jump over it either.
    await game.click(200, 900);
    await game.click(200, 900);
    await game.until('running.state.flags.mud === 2');
    await game.settle();
    await game.until('!running.walking');
    assert.ok((await placeOf(game, 'ann')).x < 1500);
    // Where nothing lets one pass, the hero stops.
    await game.run('running.picture.figures.place("ann", { x: 4200, y: 800 })');
    await rests(game);
    await clickAt(game, 4700, 800);
    await hears(game, 'The street ends here.');
    await game.sleep(300);
    assert.equal(await game.run('running.walking'), false);
    const { x } = await placeOf(game, 'ann');
    assert.ok(x > 4495 && x < 4620, `the hero stopped at ${x}`);
    // The ground on which the hero stands already says nothing.
    await clickAt(game, 4650, 900);
    await game.until('!running.walking');
    assert.equal(await game.run('running.busy'), false);
  },
  async 'a hand is stretched out before anything happens, and a clock runs by itself'(game) {
    await watch(
      game,
      `[running.picture.figures.all.get('ann').hold?.move ?? running.picture.figures.all.get('ann').move?.name ?? '', running.working]`,
    );
    await game.over(spot('post'));
    assert.equal(await game.run(cursor), 'Post box (right button: Look at)');
    await game.tap(spot('post'), 'right');
    await hears(game, 'A box for post.');
    // Whoever has used the right button does not have to be told any more.
    await game.over(spot('tower-door')).catch(() => {});
    await game.over(spot('post'));
    assert.equal(await game.run(cursor), 'Post box');
    await game.tap(spot('post'));
    await game.until('running.state.flags.bell');
    await stands(game, 'ann', { x: 820, y: 780 });
    await game.until('running.state.flags.rang === 1');
    assert.equal((await game.state()).flags.bell, false);
    await hears(game, 'The bell rings by itself.');
  },
  async 'people live their own lives, and wait for whoever comes to them'(game) {
    await watch(
      game,
      `[running.picture.figures.placeOf('seller').x, document.querySelector('.mutter')?.textContent ?? '']`,
    );
    await game.run('running.picture.figures.place("ann", { x: 2760, y: 960 })');
    await game.until('seen.some(([, words]) => words)');
    await game.until('Math.max(...seen.map(([x]) => x)) > 3300', 30_000);
    // In the dark they are darker.
    assert.notEqual(await game.run('running.picture.figures.colourOf("seller")'), 0xffffff);
    await game.shot(`${folder}/world-dark.png`);
    await catches(game, 'seller');
    const { x } = await placeOf(game, 'seller');
    await game.sleep(700);
    await stands(game, 'seller', { x, y: 860 });
    await game.tap(spot('seller'));
    await hears(game, 'Ben is up in the tower.');
    // The one who follows has come after.
    await game.until(
      `Math.abs(running.picture.figures.placeOf('dog').x - running.picture.figures.placeOf('ann').x) < 260`,
    );
  },
  async 'another place comes in its own way'(game) {
    await watch(
      game,
      `[!document.querySelector('.curtain').hidden, getComputedStyle(document.querySelector('.canvas')).translate, running.shown?.view ?? running.state.view]`,
    );
    await game.run('running.picture.figures.place("ann", { x: 2400, y: 800 })');
    await rests(game);
    await game.tap(spot('tower-door'));
    await game.until('running.state.view === "tower" && !document.querySelector(".curtain").hidden');
    await game.shot(`${folder}/world-passing.png`);
    await game.settle();
    await hears(game, 'What a lot of steps.');
    assert.equal(await game.run('document.querySelector(".curtain").hidden'), true);
    const moved = await game.run(
      'seen.filter(([shown, at]) => shown && at !== "none" && at !== "0px").length',
    );
    assert.ok(moved > 0, 'the new place did not slide in');
    // A high place is seen from the ground, and the camera can go up to what is out of sight.
    await rests(game);
    assert.equal((await camera(game)).y, 1080);
    await game.run('window.zoom = []; setInterval(() => zoom.push(running.picture.camera.box), 20)');
    await game.run('running.act({ type: "click", hotspot: "bell" })');
    await game.settle();
    const boxes = await game.run('zoom');
    assert.ok(Math.min(...boxes.map(({ w }) => w)) < 970, 'the camera did not come nearer');
    assert.ok(Math.min(...boxes.map(({ y }) => y)) < 40, 'the camera did not go up');
    assert.deepEqual(await camera(game), { x: 0, y: 1080, w: 1920, h: 1080 });
  },
  async 'the player becomes somebody else and comes back'(game) {
    assert.equal(await game.run('document.querySelector(".heroes").hidden'), true);
    await game.run('running.picture.figures.place("ann", { x: 2700, y: 900 })');
    await rests(game);
    await game.tap('.item[data-id="letter"]');
    await catches(game, 'seller');
    await game.tap(spot('seller'));
    await hears(game, 'I shall take it to Ben.');
    await catches(game, 'seller');
    await game.tap(spot('seller'));
    await hears(game, 'Ben is up in the tower.');
    const { x, y } = await placeOf(game, 'ann');
    await game.over(hero('ben'));
    assert.equal(await game.run(cursor), 'Be Ben');
    await game.shot(`${folder}/world-heroes.png`);
    await game.tap(hero('ben'));
    // Nobody has been in the tower before, so the place is told about as well.
    await game.settle();
    assert.deepEqual(game.heard.slice(-2), ['It is high up here.', 'What a lot of steps.']);
    const { view, hero: now, items } = await game.state();
    assert.deepEqual([view, now, items], ['tower', 'ben', ['lamp', 'letter']]);
    await game.press('1');
    await game.until('running.state.hero === "ann" && !running.busy');
    await stands(game, 'ann', { x, y });
    assert.deepEqual((await game.state()).items, ['map']);
    // It is all there when the game is opened again.
    await game.reload();
    await game.tap('.start .main');
    await game.until('!document.querySelector(".title-screen")');
    await game.tap(hero('ben'));
    await game.until('running.state.hero === "ben" && !running.busy');
    assert.deepEqual((await game.state()).items, ['lamp', 'letter']);
  },
  async 'a map leads to what has been seen'(game) {
    const labels = () =>
      game.run(
        '[...document.querySelectorAll(".hotspots [data-id]")].map((e) => e.getAttribute("aria-label"))',
      );
    await game.tap('.item[data-id="map"]');
    await game.tap('.item[data-id="map"]');
    await game.until('running.state.view === "map" && !running.busy');
    assert.deepEqual(await labels(), ['Street. You are here']);
    await game.spot('back');
    assert.equal((await game.state()).view, 'street');
    await game.run('running.act({ type: "click", hotspot: "tower-door" })');
    await game.settle();
    await game.tap('.item[data-id="map"]');
    await game.tap('.item[data-id="map"]');
    await game.until('running.state.view === "map" && !running.busy');
    assert.deepEqual(await labels(), ['Street', 'Tower. You are here']);
    await game.shot(`${folder}/world-map.png`);
    await game.tap(spot('map-street'));
    await game.until('running.state.view === "street" && !running.busy');
  },
  async 'a wide place without anybody in it follows the pointer'(game) {
    await game.run('running.act({ type: "click", hotspot: "gallery-door" })');
    await game.settle();
    await hears(game, 'In from the street.');
    assert.equal((await camera(game)).x, 0);
    await game.point(960, 500);
    await game.sleep(400);
    assert.equal((await camera(game)).x, 0);
    await game.point(1915, 500);
    await game.until('running.picture.camera.box.x === 1920');
    await game.tap(spot('picture'));
    await hears(game, 'A small picture of a large street.');
    // Over a button at the edge it stays where it is.
    await game.point(960, 500);
    await game.over('.hud-settings');
    await game.sleep(300);
    assert.equal((await camera(game)).x, 1920);
    // The keyboard brings what is out of sight into it, and the arrow of an exit shows where it goes.
    await game.point(960, 500);
    await focuses(game, 'out');
    await game.until('running.picture.camera.box.x < 200');
    await game.over(spot('out'));
    await game.sleep(100);
    assert.equal(await game.run('document.querySelector(".cursor .shape")?.style.rotate'), '180deg');
    await game.shot(`${folder}/world-gallery.png`);
  },
  async 'the hero comes after a button that is held down'(game) {
    await game.hold(1000, 940, async () => {
      await game.until('running.walking');
      await game.sleep(500);
      await game.point(1300, 940);
      await game.until('running.picture.figures.placeOf("ann").x > 1100');
    });
    // Letting go is not a click, and what was begun is finished.
    await game.until('!running.walking');
    const { x } = await placeOf(game, 'ann');
    assert.ok(x > 1100 && x < 1720, `the hero is at ${x}`);
  },
  async 'a still picture has the same things in it'(game) {
    await game.run(
      'window.boxes = []; (function look() { boxes.push(running.picture.camera.box.x); requestAnimationFrame(look); })()',
    );
    await clickAt(game, 1850, 900);
    await hears(game, 'Squelch.');
    await game.until('!running.walking');
    await stands(game, 'ann', { x: 1850, y: 900 });
    const steps = new Set((await game.run('boxes')).map(Math.round));
    assert.ok(steps.size <= 5, `the picture was at ${[...steps]}`);
    await rests(game);
    await game.tap(spot('tower-door'));
    await game.until('running.state.view === "tower"');
    await game.settle();
    assert.equal((await camera(game)).y, 1080);
  },
  async 'a click on nothing is answered with a ring'(game) {
    await game.click(300, 200);
    assert.equal(await game.run('document.querySelectorAll(".ring").length'), 1);
    assert.equal(await game.run('running.walking'), false);
    await game.until('document.querySelectorAll(".ring").length === 0');
  },
  async 'loading tells how far it is'(game) {
    await game.run('running.picture.figures.place("ann", { x: 2400, y: 800 })');
    await rests(game);
    await game.tap(spot('tower-door'));
    await game.until(`/\\d+ %/.test(${cursor})`);
    await game.until('running.state.view === "tower"');
    await game.settle();
    await hears(game, 'What a lot of steps.');
  },
  async 'large square pixels stay sharp'(game) {
    const filters = await game.run(`(() => {
      const { gl } = running.picture.game.renderer;
      const kinds = Object.values(running.picture.textures.list).flatMap((t) => t.source ?? [])
        .filter((s) => /^(layer|drawing|picture|look|front|back)/.test(s.texture.key)).map((s) => s.scaleMode);
      return [...new Set(kinds)];
    })()`);
    assert.deepEqual(filters, [1]);
  },
});
