import assert from 'node:assert/strict';

/** Checks of playing with a finger, with the arrow keys and with a gamepad, in the test theatre and the test yard. */
const spot = (id) => `.hotspots [data-id="${id}"]`;
const cursor = 'document.querySelector(".cursor .label").textContent';
const line = 'document.querySelector(".captions .line .text").textContent';
const told = (game) => game.run('document.querySelector(".hotspot.told")?.dataset.id ?? null');
const chosen = (game) =>
  game.run('document.activeElement.dataset?.id ?? document.activeElement.className ?? null');
const heroAt = (game) => game.run('running.picture.figures.placeOf(running.hero).x');

/** A gamepad that is not there. `hold` presses buttons until they are let go. */
const plugIn = async (game, id = 'Xbox Controller (STANDARD GAMEPAD)') => {
  await game.run(`window.pad = { id: ${JSON.stringify(id)}, connected: true, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
    navigator.getGamepads = () => [window.pad];
    window.dispatchEvent(new Event('gamepadconnected'))`);
  const frames = () =>
    game.run('new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))');
  return {
    async press(...buttons) {
      for (const button of buttons) {
        await game.run(`pad.buttons[${button}] = { pressed: true }`);
        await frames();
        await game.run(`pad.buttons[${button}] = { pressed: false }`);
        await frames();
      }
    },
    async push(x, y, during) {
      await game.run(`pad.axes[0] = ${x}; pad.axes[1] = ${y}`);
      await during();
      await game.run('pad.axes[0] = 0; pad.axes[1] = 0');
      await frames();
    },
  };
};
const [DOES, BACK, OTHER, REVEAL, , NEXT] = [0, 1, 2, 3, 4, 5];
const [JOURNAL, SETTINGS, , DOWN, LEFT, RIGHT] = [8, 9, 12, 13, 14, 15];

export const handsWindows = Object.fromEntries(
  [
    'the first touch tells the name and the second does it',
    'a finger that slides sees what is there',
    'a finger that rests is the right button',
    'a finger that misses a little still hits',
    'a finger uses things on each other and drags them',
    'one touch is enough if the player wants that',
  ].map((name) => [name, { touch: true, width: 1280, height: 720 }]),
);
Object.assign(handsWindows, {
  'one touch is enough if the player wants that': {
    touch: true,
    stored: { 'test-theatre.settings': { touchNames: false } },
  },
  'a phone that is held upright is asked to be turned': { touch: true, width: 390, height: 800 },
  'the smallest phone has room for everything': { touch: true, width: 667, height: 375 },
});

export const handsChecks = (folder) => ({
  async 'the first touch tells the name and the second does it'(game) {
    await game.run(`window.notices = 0; new MutationObserver((all) => {
      for (const { addedNodes } of all) for (const one of addedNodes) if (one.matches?.('.notice')) notices++;
    }).observe(document.body, { subtree: true, childList: true })`);
    await game.touch(spot('box'));
    assert.match(await game.run(cursor), /^box for coins/);
    assert.equal(await told(game), 'box');
    assert.equal(await game.run('running.busy'), false);
    // It tells once how a finger is used.
    await game.until('!!document.querySelector(".notice")');
    assert.match(await game.run('document.querySelector(".notice").textContent'), /first touch/);
    await game.shot(`${folder}/hands-touch.png`);
    // Another thing takes its place, and does nothing either.
    await game.touch(spot('ladder'));
    assert.equal(await told(game), 'ladder');
    assert.equal((await game.state()).flags.coins, 0);
    await game.touch(spot('ladder'));
    await game.until('running.state.view === "loft" && !running.busy');
    assert.equal(await told(game), null);
    assert.equal(await game.run('notices'), 1);
  },
  async 'a finger that slides sees what is there'(game) {
    const seen = [];
    await game.slide([spot('book'), spot('ladder'), spot('curtain')], async () => {
      seen.push((await game.run(cursor)).split(' (')[0]);
    });
    assert.deepEqual(seen, ['book', 'ladder', 'curtain']);
    // Nothing has happened, nobody has gone anywhere, and the last one stays.
    assert.deepEqual([await game.run('running.busy'), await told(game)], [false, 'curtain']);
    // The ground is touched once to go there.
    const before = await heroAt(game);
    await game.touch([260, 640]);
    await game.until('!running.busy');
    assert.notEqual(await heroAt(game), before);
    assert.equal(await told(game), null);
  },
  async 'a finger that rests is the right button'(game) {
    await game.rest(spot('book'));
    await game.until(`${line} === "A book."`);
    await game.settle();
    assert.equal((await game.state()).flags.read, false);
    await game.rest('.item[data-id="mask"]');
    await game.until(`${line}.startsWith("It laughs")`);
    await game.settle();
    assert.equal(await game.run('running.inventory.held === undefined'), true);
    // On the ground it makes the hero follow, also when the finger moves on.
    const before = await heroAt(game);
    await game.rest([1000, 640], () =>
      game.until(`running.picture.figures.placeOf(running.hero).x > ${before} + 40`),
    );
    await game.until('!running.busy');
    assert.equal((await game.state()).view, 'stage');
  },
  async 'a finger that misses a little still hits'(game) {
    const box =
      await game.run(`(() => { const b = document.querySelector('${spot('curtain')}').getBoundingClientRect();
      return [b.x - 14, b.y + b.height / 2]; })()`);
    await game.touch(box);
    assert.equal(await told(game), 'curtain');
    await game.touch(box);
    await game.until('!document.querySelector(".captions .line").hidden');
    assert.equal(await game.run(line), 'The curtain goes up.');
  },
  async 'a finger uses things on each other and drags them'(game) {
    await game.touch('.item[data-id="mask"]');
    await game.until('running.inventory.held?.id === "mask"');
    await game.until(`${cursor} === "mask"`);
    await game.touch(spot('teller'));
    await game.until(`${cursor} === "Give mask to: Teller"`);
    await game.touch(spot('teller'));
    await game.until(`${line} === "My other face!"`);
    await game.settle();
    await game.slide(['.item[data-id="mask"]', spot('ladder'), spot('piper')]);
    await game.until(`${line} === "The mask does nothing to the Piper."`);
    await game.settle();
    assert.equal(await game.run('running.inventory.held === undefined'), true);
  },
  async 'one touch is enough if the player wants that'(game) {
    await game.touch(spot('box'));
    await game.until('running.state.flags.coins === 1');
    await game.settle();
    await game.until('!!document.querySelector(".notice")');
    assert.doesNotMatch(await game.run('document.querySelector(".notice").textContent'), /first touch/);
  },
  async 'a phone that is held upright is asked to be turned'(game) {
    assert.equal(await game.run('getComputedStyle(document.querySelector(".turn-phone")).display'), 'block');
    await game.shot(`${folder}/hands-upright.png`);
    // It is only asked. The game can be played.
    await game.touch(spot('curtain'));
    assert.equal(await told(game), 'curtain');
  },
  async 'the smallest phone has room for everything'(game) {
    assert.equal(await game.run('getComputedStyle(document.querySelector(".turn-phone")).display'), 'none');
    const small = `[...document.querySelectorAll('.hud button, .options button, .sheet button, .sheet summary')]
      .map((b) => [b.className || b.textContent, b.getBoundingClientRect()])
      .filter(([, r]) => r.width > 0 && Math.min(r.width, r.height) < 43.5).map(([name, r]) => name + ' ' + Math.round(r.width) + 'x' + Math.round(r.height))`;
    assert.deepEqual(await game.run(small), []);
    await game.touch('.hud-settings');
    await game.sleep(200);
    assert.deepEqual(await game.run(small), []);
    await game.shot(`${folder}/hands-small-settings.png`);
    // A page can be moved with a finger.
    await game.slide([
      [330, 300],
      [330, 100],
    ]);
    await game.until('document.querySelector(".settings-panel .sheet").scrollTop > 60');
    await game.touch('.panel .close');
    await game.sleep(400);
    await game.touch(spot('teller'));
    await game.touch(spot('teller'));
    await game.until('document.querySelectorAll(".options button").length === 4 && !running.busy');
    await game.shot(`${folder}/hands-small.png`);
    assert.deepEqual(await game.run(small), []);
    assert.equal(
      await game.run(
        '[...document.querySelectorAll(".options button")].every((b) => b.getBoundingClientRect().bottom <= innerHeight)',
      ),
      true,
    );
  },
  async 'the arrow keys go to the nearest thing'(game) {
    // The hero stands beside the book, and the nearest thing is where it begins.
    await game.press('ArrowRight');
    const first = await chosen(game);
    assert.ok(['book', 'ladder'].includes(first), first);
    const seen = new Set([first]);
    for (let i = 0; i < 8; i++) {
      await game.press('ArrowRight');
      seen.add(await chosen(game));
    }
    assert.ok(seen.has('box') && seen.has('piper') && seen.has('curtain'), [...seen].join());
    // Down from there are the buttons, and back up again the picture.
    await game.press('ArrowDown', 3);
    assert.match(await chosen(game), /hud-/);
    await game.press('ArrowUp', 3);
    assert.doesNotMatch(await chosen(game), /hud-/);
    // From left to right with the keys for the next one and the one before.
    await game.press('.');
    const one = await chosen(game);
    await game.press('.');
    await game.press(',');
    assert.equal(await chosen(game), one);
    // The arrows also go through the answers.
    await game.tap(spot('teller'));
    await game.settle();
    const answer = () => game.run('document.activeElement.textContent');
    await game.click(960, 8);
    await game.press('ArrowDown');
    assert.equal(await answer(), 'What is your name?');
    await game.press('ArrowDown');
    assert.equal(await answer(), 'About the king.');
    await game.press('ArrowUp');
    assert.equal(await answer(), 'What is your name?');
  },
  async 'everything can be done with a gamepad'(game) {
    const pad = await plugIn(game);
    await pad.press(REVEAL);
    assert.match(await game.run('document.querySelector(".notice").textContent'), /A does it, B goes back/);
    assert.equal(await game.run('!!document.querySelector(".hotspots.reveal")'), true);
    await pad.press(REVEAL);
    // The nearest thing first, and then in the direction of the button.
    await pad.press(NEXT);
    for (let i = 0; i < 9 && (await chosen(game)) !== 'box'; i++) await pad.press(NEXT);
    assert.equal(await chosen(game), 'box');
    // What is chosen has a frame, although no key of a keyboard has been pressed.
    assert.notEqual(await game.run('getComputedStyle(document.activeElement).stroke'), 'rgba(0, 0, 0, 0)');
    await game.shot(`${folder}/hands-pad.png`);
    await pad.press(OTHER);
    await game.until(`${line} === "A box for coins."`);
    await game.until('!running.busy');
    // A press that comes just after the text is over is taken for a hurried one.
    await game.sleep(500);
    await pad.press(DOES);
    await game.until('running.state.flags.coins === 1');
    await game.settle();
    // Things are taken in the hand and put back.
    for (let i = 0; i < 6 && (await chosen(game)) !== 'mask'; i++) await pad.press(i ? LEFT : DOWN);
    assert.equal(await chosen(game), 'mask');
    await pad.press(DOES);
    assert.equal(await game.run('running.inventory.held.id'), 'mask');
    await pad.press(BACK);
    assert.equal(await game.run('running.inventory.held === undefined'), true);
    // Answers.
    await game.run(`document.querySelector('${spot('teller')}').focus()`);
    await pad.press(DOES);
    await game.until('document.querySelectorAll(".options button").length === 4', 60_000).catch(() => {});
    for (let i = 0; i < 20 && (await game.run('running.busy')); i++) await pad.press(DOES);
    await game.until('!running.busy');
    await game.sleep(500);
    await pad.press(DOWN, DOWN, DOWN);
    assert.equal(await game.run('document.activeElement.textContent'), 'Not now.');
    await pad.press(DOES);
    await game.until('!running.state.talk');
    await game.settle();
    // Pages, and what is on them.
    await pad.press(JOURNAL);
    await game.until('!!document.querySelector(".journal-panel")');
    await pad.press(BACK);
    assert.equal(await game.run('!!document.querySelector(".journal-panel")'), false);
    await pad.press(SETTINGS);
    await game.until('!!document.querySelector(".settings-panel")');
    const volume = () => game.run('running.settings.volume');
    const before = await volume();
    for (let i = 0; i < 40 && !(await game.run('document.activeElement.type === "range"')); i++)
      await pad.press(DOWN);
    await pad.press(RIGHT);
    assert.ok((await game.run('document.activeElement.value')) > 0);
    await pad.press(LEFT, LEFT);
    assert.ok((await volume()) !== before || (await game.run('Number(document.activeElement.value)')) < 1);
    await pad.press(BACK);
  },
  async 'the stick walks, and rests when it is let go'(game) {
    const pad = await plugIn(game, 'DualSense Wireless Controller (Vendor: 054c Product: 0ce6)');
    const before = await heroAt(game);
    await pad.push(1, 0, () =>
      game.until(`running.picture.figures.placeOf(running.hero).x > ${before} + 200`),
    );
    await game.until('!running.busy');
    const after = await heroAt(game);
    await game.sleep(300);
    assert.equal(await heroAt(game), after);
    assert.match(await game.run('document.querySelector(".notice").textContent'), /✕ does it/);
    // Where nobody walks the stick goes from one thing to the next.
    await game.spot('ladder');
    await pad.push(0, 1, () => game.until('document.activeElement.dataset?.id === "down"'));
  },
});
