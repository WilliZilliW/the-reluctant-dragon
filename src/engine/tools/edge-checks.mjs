import assert from 'node:assert/strict';

/** Checks of what happens at a bad moment: twice, at the same time, too early, or when the browser does not help. */
const spot = (id) => `.hotspots [data-id="${id}"]`;
const text = 'document.querySelector(".captions .line .text").textContent';
const same = (value) => JSON.stringify(value);
const says = (game, words) => game.until(`${text}.startsWith(${same(words)})`);
const titled = '!!document.querySelector(".title-screen .main:not(:disabled)")';
const plays = '!document.querySelector(".title-screen") && running.started';
const middle = (game, selector) =>
  game.run(`(() => { const b = document.querySelector(${same(selector)}).getBoundingClientRect();
    return [b.x + b.width / 2, b.y + b.height / 2]; })()`);
const toTitle = async (game) => {
  await game.until('!running.busy');
  await game.run('running.openSettings()');
  await game.tap('.to-title');
  await game.until(titled);
};
/** Something that a click does and that takes its time. Gives milliseconds from the click to the end of it. */
const cutShort = async (game, cue, before = 900) => {
  await game.run(`running.show.cues.mine = ${cue}; window.over = 0;
    void running.perform(running.state, [{ type: 'cue', name: 'mine' }]).then(() => { over = performance.now(); }); 1`);
  await game.sleep(before);
  const clicked = await game.run('performance.now()');
  await game.click(960, 8);
  await game.until('over > 0');
  return (await game.run('over')) - clicked;
};
const button = (game, type, x, y) =>
  game.send('Input.dispatchMouseEvent', {
    type,
    x,
    y,
    button: 'left',
    buttons: type === 'mouseReleased' ? 0 : 1,
    clickCount: 1,
  });
/** Something happens by itself, twice and with nothing to see. */
const ticks = async (game) => {
  await game.run(`window.ticks = 0; running.def.clocks = { tick: { when: () => true, ms: 400,
    run: () => { window.ticks++; } } }; 1`);
  await game.until('ticks > 1 && !running.busy');
  await game.run('running.def.clocks = undefined; 1');
  await game.sleep(200);
};
const padded = (game) =>
  game.run(`window.pad = { id: 'Test pad (STANDARD GAMEPAD)', connected: true, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
    navigator.getGamepads = () => [window.pad]; window.dispatchEvent(new Event('gamepadconnected')); 1`);
/** The page is hidden or shown, as far as the game can tell. */
const hiding = (game) =>
  game.run(`window.hid = false; Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid });
    window.hide = (on) => { hid = on; document.dispatchEvent(new Event('visibilitychange')); }; 1`);

const saved = (state) => ({
  'test-theatre.save.auto': {
    game: 'test-theatre',
    version: 1,
    savedAt: new Date().toISOString(),
    state: {
      view: 'stage',
      variant: 'evening',
      flags: { coins: 2, piping: false, late: false, shown: false, read: false },
      items: ['mask'],
      talk: null,
      counts: {},
      hints: {},
      ...state,
    },
  },
});

export const edgePages = {
  'a new game begins after the last page': 'theatre.html?ending',
  'a mistake in a scene does not lose the rest of the story': 'theatre.html?ending',
  'a reward is told once, also when nothing can be kept': 'theatre.html?full',
  'the key that opens the notebook is not written into it': 'harbour.html',
  'a new game knows nothing of what was tried in the last one': 'harbour.html',
  'a wheel and two fingers turn a dial alike': 'attic.html',
};
export const edgeWindows = {
  'a new game begins after the last page': { stored: saved({}) },
  'a mistake in a scene does not lose the rest of the story': { stored: saved({}) },
  'a browser that keeps nothing lets the game be played': {
    init: `Object.defineProperty(window, 'localStorage', { get() {
      throw new DOMException('Access is denied for this document.', 'SecurityError'); } });`,
  },
  'a stick moves somebody step by step in a still picture': {
    stored: { 'test-theatre.settings': { stillCamera: true } },
  },
  'what happens by itself does not make a finger touch again': { touch: true, width: 1280, height: 720 },
};

export const edgeChecks = () => ({
  async 'a new game begins after the last page'(game) {
    await game.tap(spot('curtain'));
    await game.settle(60_000);
    await game.until('!!document.querySelector(".ending-panel")');
    await game.sleep(600);
    await game.tap('.ending-panel .main');
    await game.until(titled);
    await game.tap('.start .main:last-of-type');
    await game.tap('.start .main:last-of-type');
    await game.until(plays);
    await game.settle();
    assert.equal(await game.run('running.state.flags.shown'), false);
  },
  async 'a mistake in a scene does not lose the rest of the story'(game) {
    await game.run(`{ const { cues } = running.show; const { thunder } = cues; let n = 0;
      cues.thunder = (scene) => { if (++n === 2) throw new Error('a mistake in a scene'); return thunder(scene); }; }`);
    await game.tap(spot('curtain'));
    await game.settle(60_000);
    await game.until('!!document.querySelector(".ending-panel")');
    assert.equal(await game.run('running.state.flags.shown'), true);
    assert.equal(game.problems.length, 1, 'whoever makes the game is told');
    assert.match(game.problems.pop(), /A part of a scene broke off/);
  },
  async 'a browser that keeps nothing lets the game be played'(game) {
    await game.spot('box');
    assert.ok(await game.run('running.state.flags.coins > 0'));
    await toTitle(game);
    assert.equal(
      await game.run('document.querySelectorAll(".start .main").length'),
      2,
      'it is kept meanwhile',
    );
  },
  async 'the game begins though the browser gives no sound'(game) {
    await toTitle(game);
    await game.run('running.sound.context.resume = () => new Promise(() => {}); 1');
    await game.tap('.start .main');
    await game.until(plays, 5000);
  },
  async 'two clicks begin one game'(game) {
    await toTitle(game);
    await game.run(`{ const { sound } = running; const { unlock } = sound;
      sound.unlock = async () => { await new Promise((done) => setTimeout(done, 1200)); await unlock.call(sound); };
      window.begun = 0; const { start } = running; running.start = (state) => { begun++; start.call(running, state); }; }`);
    await game.tap('.start .main');
    await game.sleep(400);
    await game.tap('.start .main');
    await game.until(plays);
    await game.sleep(1600);
    assert.equal(await game.run('begun'), 1);
  },
  async 'a click cuts short all that is going on'(game) {
    // Half a minute without the click. The camera goes back in its own time, and a slow computer takes long over it.
    const short = (ms, what) => assert.ok(ms < 12_000, `${what}: ${Math.round(ms)} ms`);
    const both = `({ wait, walk }) => Promise.all([wait(30_000), walk('ada', { x: 900, y: 940 })])`;
    short(await cutShort(game, both), 'somebody waits while somebody walks');
    const look = '({ camera }) => camera.look({ x: 300, y: 300, zoom: 2 }, 30_000)';
    short(await cutShort(game, look), 'the camera');
    const dark = '({ picture }) => picture.darken(1, 30_000).then(() => picture.darken(0, 30_000))';
    short(await cutShort(game, dark), 'the light');
    // The camera has moved on its own, and nobody has waited for it.
    const aside =
      '({ camera, wait }) => { void camera.look({ x: 300, y: 300, zoom: 2 }, 5000); return wait(700); }';
    await game.run(
      `running.show.cues.aside = ${aside}; void running.perform(running.state, [{ type: 'cue', name: 'aside' }]); 1`,
    );
    await game.until('running.busy');
    await game.until('!running.busy');
    const near = [];
    for (let i = 0; i < 12; i++) {
      near.push(await game.run('running.picture.camera.nearness'));
      await game.sleep(300);
    }
    assert.ok(
      near.every((zoom) => Math.abs(zoom - 1) < 0.02),
      `the picture is as it was after the scene, but came to ${near}`,
    );
  },
  async 'of two pictures the last one stays'(game) {
    await game.run(`{ const { picture } = running; const one = (key, colour) => ({ key, passes: { picture: [(x) => {
        x.fillStyle = colour; x.fillRect(0, 0, 1920, 1080); }] } }); window.mixed = 0;
      void picture.show(one('red', '#f00'), 1500).then(() => mixed++);
      setTimeout(() => void picture.show(one('green', '#0f0'), 200).then(() => mixed++), 500); }`);
    await game.until('mixed === 2');
    const seen = await game.run(
      '[running.picture.front.key, running.picture.front.opacity, running.picture.back.opacity]',
    );
    assert.deepEqual(seen, ['green', 1, 0]);
  },
  async 'music that nobody saw begin is heard'(game) {
    await game.run(`{ const { music } = running.sound; music.play({ name: 'fast', seconds: 0.3 }); music.pause();
      setTimeout(() => music.resume(), 600); }`);
    await game.until(
      `running.sound.music.decks.some((d) => d.now === 'fast' && !d.element.paused && d.gain.gain.value > 0.3)`,
    );
  },
  async 'a voice stands still while nobody looks'(game) {
    await hiding(game);
    await game.run(`window.told = []; { const line = (text) => ({ type: 'say', line: { speaker: 'Teller', text } });
      const words = () => document.querySelector('.captions .line .text').textContent; let was = words();
      (function look() { if (words() !== was) { was = words(); told.push(running.sound.context.currentTime);
          if (told.length === 1) { setTimeout(() => hide(true), 200); setTimeout(() => hide(false), 2200); } }
        requestAnimationFrame(look); })();
      void running.perform(running.state, [line('Once there was a king who could not sleep.'), line('The next line.')]); }; 1`);
    await game.until('told.length === 2');
    const heard = await game.run('told[1] - told[0]');
    const all = await game.run('(async () => (await [...running.sound.voices.values()][0]).duration)()');
    assert.ok(heard > all - 0.15, `heard ${heard} seconds of ${all}`);
  },
  async 'everything is skipped with the keyboard alone'(game) {
    await game.tap(spot('curtain'));
    await game.until('!document.querySelector(".skip").hidden');
    for (let i = 0; i < 40 && !(await game.run('document.activeElement.classList.contains("skip")')); i++)
      await game.press('Tab');
    const before = await game.run('running.said.length');
    await game.press('Enter');
    await game.until('!running.busy', 3000);
    assert.ok((await game.run('running.said.length')) > before + 1, 'what was skipped is in the record');
  },
  async 'whether to skip is not asked in the next scene'(game) {
    await game.tap(spot('curtain'));
    await game.until('!document.querySelector(".skip").hidden');
    await game.press('Escape');
    await game.until('document.querySelector(".skip").classList.contains("asks")');
    await game.press('Escape');
    await game.until('!running.busy');
    assert.equal(await game.run('document.querySelector(".skip").classList.contains("asks")'), false);
  },
  async 'what is taken in the hand on the way is used'(game) {
    await game.tap(spot('piper'));
    await game.until('running.walking');
    await game.tap('.item[data-id="mask"]');
    await game.until('running.inventory.held?.id === "mask"');
    await game.tap(spot('piper'));
    await game.until('running.way === undefined && !running.busy');
    const used = await game.run('JSON.stringify(running.tried ?? {})');
    assert.equal(await game.run('running.inventory.held ?? null'), null, `it has been used: ${used}`);
  },
  async 'a reward is told once, also when nothing can be kept'(game) {
    await game.run(`void running.act({ type: 'click', hotspot: 'book' }); 1`);
    await game.until('!!document.querySelector(".paper-panel")');
    await game.press('Escape');
    await game.until('!running.busy');
    const reward = await game.run('Object.values(running.def.rewards)[0].title ?? ""');
    await game.run('for (const one of document.querySelectorAll(".notice")) one.remove()');
    await game.spot('box');
    const told = await game.run('[...document.querySelectorAll(".notice")].map((one) => one.textContent)');
    assert.deepEqual(
      told.filter((words) => reward && words.includes(reward)),
      [],
    );
  },
  async 'the language that was asked for last is the one that comes'(game) {
    await toTitle(game);
    await game.run(`{ const slow = running.show.languages.find(({ id }) => id === 'fi'); const { texts } = slow;
      slow.texts = () => new Promise((done) => setTimeout(() => done(typeof texts === 'function' ? texts() : texts), 1500)); }`);
    for (const id of ['fi', 'en']) {
      await game.run(`document.querySelector('[name="language"][value="${id}"]').click()`);
      await game.sleep(400);
    }
    await game.sleep(1800);
    assert.deepEqual(await game.run('[running.settings.language, running.tongue.id]'), ['en', 'en']);
  },
  async 'a stick moves somebody step by step in a still picture'(game) {
    await padded(game);
    await game.run(`window.seen = []; window.enough = false; (function look() {
      const { at, box } = running.picture.figures.all.get('ada'); seen.push([Math.round(at.x), box.alpha]);
      if (!enough) requestAnimationFrame(look); })(); pad.axes[0] = 0.6; 1`);
    await game.until('new Set(seen.map(([x]) => x)).size > 3');
    await game.run('pad.axes[0] = 0; enough = true');
    const steps = await game.run('JSON.stringify(seen)').then(JSON.parse);
    // Between two steps they are to be seen quite well.
    const places = [...new Set(steps.map(([x]) => x))].slice(0, 3);
    for (const place of places)
      assert.ok(Math.max(...steps.filter(([x]) => x === place).map(([, seen]) => seen)) > 0.8, `at ${place}`);
  },
  async 'whatever a gamepad held is let go when it is gone'(game) {
    await padded(game);
    await game.run('pad.axes[2] = 1');
    await game.until('running.picture.camera.pointer > 0.6');
    await game.run('navigator.getGamepads = () => []; 1');
    await game.until('running.picture.camera.pointer === undefined', 3000);
  },
  async 'what happens by itself does not take a click away'(game) {
    await game.run('window.chosen = []; running.choose = (id) => { chosen.push(id); }; 1');
    const [x, y] = await middle(game, spot('box'));
    await game.point(x, y);
    await button(game, 'mousePressed', x, y);
    await ticks(game);
    await button(game, 'mouseReleased', x, y);
    await game.until('chosen.length > 0', 2000);
    assert.deepEqual(await game.run('chosen'), ['box']);
    // Nor the place of somebody who has only a keyboard.
    await game.run('document.querySelector(".hud-settings").focus()');
    await ticks(game);
    assert.equal(await game.run('document.activeElement.classList.contains("hud-settings")'), true);
  },
  async 'what happens by itself does not make a finger touch again'(game) {
    await game.touch(spot('box'));
    await game.until('document.querySelector(".hotspot.told")?.dataset.id === "box"');
    await ticks(game);
    assert.equal(await game.run('document.querySelector(".hotspot.told")?.dataset.id'), 'box');
    const before = await game.run('running.state.flags.coins');
    await game.touch(spot('box'));
    await game.until(`running.state.flags.coins > ${before}`);
  },
  async 'another finger does not let go of what one holds'(game) {
    const [x, y] = await middle(game, '.item[data-id="mask"]');
    const [toX, toY] = await middle(game, spot('box'));
    await game.point(x, y);
    await button(game, 'mousePressed', x, y);
    await button(game, 'mouseMoved', x + 60, y - 60);
    await game.until('running.inventory.held?.id === "mask"');
    await game.run(`window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 77, pointerType: 'touch',
      clientX: ${toX}, clientY: ${toY}, bubbles: true })); 1`);
    await game.sleep(200);
    assert.deepEqual(await game.run('[running.inventory.held?.id, running.way?.hotspot ?? null]'), [
      'mask',
      null,
    ]);
    await button(game, 'mouseReleased', x + 60, y - 60);
  },
  async 'the picture fills the screen from the opening screen as well'(game) {
    await toTitle(game);
    await game.run('window.filled = 0; running.fillScreen = () => { filled++; }; 1');
    await game.press('f');
    await game.until('filled === 1', 3000);
  },
  async 'the key that opens the notebook is not written into it'(game) {
    await game.run(`running.jump({ ...running.state, signs: { sea: { guess: 'water', known: false } } })`);
    await game.until('!running.busy');
    for (let i = 0; i < 2; i++) {
      await game.press('n');
      await game.until('!!document.querySelector(".notebook")');
      await game.sleep(300);
      assert.equal(await game.run('document.querySelector(".sign-card input").value'), 'water');
      await game.press('Escape');
      await game.until('!document.querySelector(".notebook")');
    }
  },
  async 'a new game knows nothing of what was tried in the last one'(game) {
    const open = async () => {
      await game.run(`running.jump({ ...running.state, notes: ['mara'], puzzle: 'register' })`);
      await game.until('!running.busy && !!document.querySelector(".chip[data-word=mara]")');
    };
    await open();
    const fresh = await game.run('document.querySelector(".chip[data-word=mara]").className');
    await game.sleep(500);
    await game.tap('.chip[data-word="mara"]');
    await game.settle();
    await game.run(`running.board.spent.set('register', 999)`);
    await game.press('Escape');
    await game.until('running.state.puzzle === null');
    await toTitle(game);
    await game.tap('.start .main:last-of-type');
    await game.tap('.start .main:last-of-type');
    await game.until(plays);
    await game.settle();
    await open();
    assert.equal(await game.run('document.querySelector(".chip[data-word=mara]").className'), fresh);
    assert.ok(await game.run(`(running.board.spent.get('register') ?? 0) < 100`));
  },
  async 'a wheel and two fingers turn a dial alike'(game) {
    await game.run(`running.jump({ ...running.state, puzzle: 'chest' })`);
    await game.until('!running.busy && !!document.querySelector(".puzzle .face")');
    const at = 'JSON.stringify(running.state.puzzles.chest?.at ?? null)';
    await game.sleep(500);
    const before = await game.run(at);
    const face = '.puzzle .face';
    // Two fingers: thirty small pushes, sixty pixels in all.
    for (let i = 0; i < 30; i++) await game.wheel(face, 2);
    await game.until(`${at} !== ${same(before)}`);
    await game.sleep(200);
    const once = await game.run(at);
    for (let i = 0; i < 30; i++) await game.wheel(face, -2);
    await game.until(`${at} !== ${same(once)}`);
    await game.wheel(face, 100);
    await game.until(`${at} === ${same(once)}`);
  },
});
