import assert from 'node:assert/strict';

/** Checks of the test attic: puzzles that are turned, laid, written, stopped in time and passed by. */
const spot = (id) => `.hotspots [data-id="${id}"]`;
const line = 'document.querySelector(".captions .line .text").textContent';
const at = (id) => `running.state.puzzles.${id}?.at`;
const done = (id) => `running.state.puzzles.${id}?.done === true`;
const piece = (id) => `.piece[data-piece="${id}"]`;
const place = (id) => `.place[data-place="${id}"]`;
const middle = (game, selector) =>
  game.run(`(() => { const b = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
    return [b.x + b.width / 2, b.y + b.height / 2]; })()`);
/** The puzzle is open. It comes in from above, and stands still in the end. */
const comes = async (game, id) => {
  await game.until(`running.state.puzzle === ${JSON.stringify(id)} && !running.busy`);
  await game.until('document.querySelector(".puzzle-board").getAnimations().length === 0');
};
const opens = async (game, id) => {
  await game.tap(spot(id));
  await comes(game, id);
};
const same = (value) => JSON.stringify(value);
const stands = (game, id, value) =>
  game.until(`JSON.stringify(${at(id)}) === ${JSON.stringify(JSON.stringify(value))}`);
const says = (game, words) => game.until(`${line}.startsWith(${same(words)})`);
/** All that can be clicked in the puzzle: too small, or outside the window. */
const tooSmall = (game) =>
  game.run(`[...document.querySelectorAll('.puzzle :is(button, input):not([hidden])')].flatMap((e) => {
    const b = e.getBoundingClientRect();
    const out = b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight;
    return b.width > 0 && (Math.min(b.width, b.height) < 43.5 || out)
      ? [e.className + ' ' + (e.getAttribute('aria-label') ?? e.textContent) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height)] : []; })`);

export const atticPages = {
  'the player can write what to do': '?typing',
  'whoever makes the game goes anywhere and changes anything': '?begin=almost done',
};
export const atticWindows = {
  'everything in a puzzle is large enough in the smallest window': { width: 1024, height: 576 },
  'a puzzle is solved with a finger': { touch: true, width: 1280, height: 720 },
  'without a hurry it waits where it has to be stopped': {
    stored: { 'test-attic.settings': { noHurry: true } },
  },
};

export const atticChecks = (folder) => ({
  async 'a lock is turned, tried in vain, passed by the reply, and opened'(game) {
    await opens(game, 'chest');
    const face = '.dial:nth-child(1) .face';
    await game.tap('.dial:nth-child(1) .step.next');
    await stands(game, 'chest', [1, 0, 0]);
    await game.tap(face);
    await stands(game, 'chest', [2, 0, 0]);
    // The right button turns it back.
    await game.tap(face, 'right');
    await stands(game, 'chest', [1, 0, 0]);
    for (let i = 0; i < 4; i++) await game.tap('.dial:nth-child(1) .step.before');
    await stands(game, 'chest', [7, 0, 0]);
    await game.shot(`${folder}/attic-lock.png`);
    await game.tap('.puzzle .ready');
    await says(game, 'It does not open.');
    await game.shot(`${folder}/attic-lock-wrong.png`);
    await game.until('!running.busy');
    assert.equal(await game.run('document.querySelector(".puzzle .pass").hidden'), true);
    // Leaving it changes nothing.
    await game.press('Escape');
    await game.until('running.state.puzzle === null && !running.busy');
    await opens(game, 'chest');
    assert.equal(await game.run('document.querySelector(".dial .face").textContent'), '7');
    for (let i = 0; i < 4; i++) await game.tap('.dial:nth-child(2) .step.next');
    for (let i = 0; i < 3; i++) await game.tap('.dial:nth-child(3) .step.before');
    await stands(game, 'chest', [7, 4, 7]);
    assert.equal(await game.run(done('chest')), false, 'It opened before anybody pulled');
    await game.tap('.puzzle .ready');
    await game.until('document.querySelector(".puzzle-board").classList.contains("solved")');
    await game.shot(`${folder}/attic-lock-open.png`);
    await says(game, 'The lid comes up.');
    assert.equal(await game.run('running.state.puzzle'), null);
    assert.equal(await game.run('document.querySelector(".puzzle-board").hidden'), true);
    // Whoever comes back to it can look at it, and does not get the same out of it once more.
    await game.until('!running.busy');
    await opens(game, 'chest');
    assert.equal(await game.run('document.querySelector(".puzzle .told").textContent'), 'Solved');
    assert.equal(await game.run('document.querySelectorAll(".puzzle :is(.ready, .pass)").length'), 0);
    await game.click(...(await middle(game, '.dial:nth-child(1) .step.next')));
    await stands(game, 'chest', [7, 4, 7]);
    assert.equal(await game.run('document.querySelector(".dial .face").textContent'), '7');
    await game.shot(`${folder}/attic-lock-again.png`);
    await game.tap('.puzzle .close');
    await game.until('running.state.puzzle === null && !running.busy');
  },
  async 'levers that move each other open it as soon as they are right'(game) {
    await opens(game, 'levers');
    await game.shot(`${folder}/attic-levers.png`);
    const lever = (i) => `.on-table .face:nth-child(${i})`;
    assert.equal(
      await game.run(`document.querySelector('${lever(1)}').getAttribute('aria-label')`),
      'Dial 1: down',
    );
    await game.tap(lever(1));
    await stands(game, 'levers', [1, 1, 0, 0]);
    await game.tap(lever(4));
    await says(game, 'Something falls into its place');
    assert.equal(await game.run(done('levers')), true);
  },
  async 'pieces are carried or dragged to their places and turned, and what is right stays'(game) {
    // Without the last piece it can not be ready.
    await game.tap(spot('corner'));
    await game.until('running.state.flags.found && !running.busy');
    await opens(game, 'picture');
    await game.shot(`${folder}/attic-picture.png`);
    // One click takes it in the hand and another one lays it down.
    await game.tap(piece('roof'));
    await game.until('document.querySelector(".on-table").classList.contains("holding")');
    await game.tap(place('a'));
    await stands(game, 'picture', {
      roof: { in: 'a', turn: 0 },
      moon: { turn: 1 },
      door: { turn: 3 },
      tree: { turn: 0 },
    });
    await game.until(`document.querySelector('${piece('roof')}').classList.contains('right')`);
    // What is right can not be taken away any more.
    await game.sleep(300);
    await game.tap(piece('roof'));
    assert.equal(await game.run('document.querySelector(".on-table").classList.contains("holding")'), false);
    // Dragged, and turned with the right button.
    await game.drag(piece('moon'), await middle(game, place('b')));
    await game.until(`${at('picture')}.moon.in === 'b'`);
    assert.equal(
      await game.run(`document.querySelector('${piece('moon')}').classList.contains('right')`),
      false,
    );
    await game.sleep(300);
    for (let i = 0; i < 3; i++) await game.tap(piece('moon'), 'right');
    await game.until(`document.querySelector('${piece('moon')}').classList.contains('right')`);
    // Laid in the wrong place first, turned with the button, and then changed with another one.
    await game.tap(piece('door'));
    await game.tap('.puzzle .turner');
    await game.until(`${at('picture')}.door.turn === 0`);
    await game.tap(place('d'));
    await game.until(`${at('picture')}.door.in === 'd'`);
    await game.sleep(300);
    await game.shot(`${folder}/attic-picture-half.png`);
    await game.tap(piece('door'));
    await game.tap(place('c'));
    await game.until(`${at('picture')}.door.in === 'c'`);
    await game.tap(piece('tree'));
    await game.tap(place('d'));
    await says(game, 'It is a picture of this tower.');
  },
  async 'things are sorted into drawers, and pipes only turn'(game) {
    await opens(game, 'drawers');
    await game.drag(piece('needle'), await middle(game, place('left')));
    await game.until(`${at('drawers')}.needle.in === 'left'`);
    await game.drag(piece('wool'), await middle(game, place('right')));
    await game.until(`${at('drawers')}.wool.in === 'right'`);
    await game.shot(`${folder}/attic-drawers.png`);
    // Dropped beside everything, it lies loose again.
    await game.sleep(300);
    await game.drag(piece('wool'), await middle(game, '.puzzle h2'));
    await game.drag(piece('feather'), await middle(game, place('right')));
    await says(game, 'Everything is where it should be.');
    await game.until('!running.busy');
    await opens(game, 'pipes');
    await game.shot(`${folder}/attic-pipes.png`);
    await game.tap(piece('pipe1'));
    for (let i = 0; i < 3; i++) await game.tap(piece('pipe0'));
    for (let i = 0; i < 3; i++) await game.tap(piece('pipe2'));
    await says(game, 'Water runs through them.');
  },
  async 'a word is written, and the keys of the game do nothing meanwhile'(game) {
    await opens(game, 'door');
    await game.until('document.activeElement.matches(".letters")');
    // These are keys for something else.
    await game.type('hj water');
    assert.equal(await game.run('document.querySelector(".letters").value'), 'hj water');
    assert.equal(await game.run('running.panels.open'), false);
    await game.run('document.querySelector(".letters").select()');
    await game.type('water');
    await game.press('Enter');
    await says(game, 'Water is wet already.');
    await game.shot(`${folder}/attic-word.png`);
    await game.until('!running.busy');
    await game.until('document.activeElement.matches(".letters")');
    await game.run('document.querySelector(".letters").select()');
    await game.type('A towle');
    await game.press('Enter');
    await says(game, 'The door opens.');
  },
  async 'something is stopped at the right moment, twice'(game) {
    await opens(game, 'pump');
    const inside = 'document.querySelector(".timing").classList.contains("inside")';
    // The page itself presses at the right moment, because the way there takes too long.
    const press = (when) =>
      game.run(`new Promise((done) => (function look() {
        if (${when} && !running.busy) { document.querySelector('.timing .ready').click(); done(); }
        else requestAnimationFrame(look); })())`);
    await press(`!${inside}`);
    await says(game, 'It only sighs.');
    await game.until('!running.busy');
    await game.shot(`${folder}/attic-pump.png`);
    await press(inside);
    await game.until('document.querySelector(".hits").textContent === "1 of 2"');
    await press(`!${inside}`);
    await game.until(`running.state.puzzles.pump.tried === 2 && !running.busy`);
    // What has been hit stays so.
    assert.equal(await game.run(at('pump')), 1);
    await press(inside);
    await says(game, 'Water comes.');
  },
  async 'without a hurry it waits where it has to be stopped'(game) {
    await opens(game, 'pump');
    await game.until('document.querySelector(".timing").classList.contains("inside")');
    const where = () => game.run('document.querySelector(".mark").style.left');
    await game.sleep(1500);
    const then = await where();
    await game.sleep(1500);
    assert.equal(await where(), then);
    await game.tap('.timing .ready');
    await game.until('document.querySelector(".hits").textContent === "1 of 2"');
    await game.tap('.timing .ready');
    await says(game, 'Water comes.');
  },
  async 'whoever is stuck goes past a puzzle'(game) {
    await opens(game, 'chest');
    for (const words of ['It does not open.', 'It still does not open.']) {
      await game.until('!running.busy');
      await game.tap('.puzzle .ready');
      await says(game, words);
    }
    await game.until('!running.busy && !document.querySelector(".puzzle .pass").hidden');
    await game.tap('.puzzle .pass');
    await says(game, 'You find another way.');
    assert.deepEqual(await game.run('running.state.flags'), { open: 0, past: 1, found: false });
  },
  async 'a game draws a puzzle of its own'(game) {
    await opens(game, 'lamps');
    await game.shot(`${folder}/attic-lamps.png`);
    // Which ones have to be pressed is found by trying all ways in the page.
    const presses =
      await game.run(`(() => { const now = ${at('lamps')} ?? running.def.puzzles.lamps.own.begin;
      const beside = (i, j) => i === j || (Math.abs(i - j) === 1 && Math.floor(i / 3) === Math.floor(j / 3)) || Math.abs(i - j) === 3;
      for (let n = 0; n < 512; n++) { const on = [...Array(9).keys()].filter((i) => n >> i & 1);
        if (now.every((lamp, j) => (lamp + on.filter((i) => beside(i, j)).length) % 2 === 1)) return on; } })()`);
    for (const i of presses) await game.tap(`.lamps button:nth-child(${i + 1})`);
    await says(game, 'How bright it is now.');
  },
  async 'whoever makes the game goes anywhere and changes anything'(game) {
    // The address has the name of a situation. There is no opening page then.
    assert.deepEqual((await game.state()).flags, { open: 7, past: 0, found: true });
    assert.equal(await game.run('getComputedStyle(document.querySelector(".maker")).display'), 'none');
    await game.press('F2');
    await game.until('!document.querySelector(".maker").hidden');
    const box = (name) => `document.querySelector('.maker input[name="${name}"]')`;
    await game.run(`${box('found')}.click()`);
    await game.until('running.state.flags.found === false && !running.busy');
    await game.run(`${box('open')}.value = '3'; ${box('open')}.dispatchEvent(new Event('change'))`);
    await game.until('running.state.flags.open === 3 && !running.busy');
    await game.run(`${box('string')}.click()`);
    await game.until('running.state.items.length === 1 && !running.busy');
    await game.run(`${box('hotspots')}.click()`);
    await game.until('document.querySelectorAll(".maker-drawing polygon").length === 9');
    await game.shot(`${folder}/attic-maker.png`);
    const press = (name) =>
      game.run(
        `[...document.querySelectorAll('.maker button')].find((b) => b.textContent === '${name}').click()`,
      );
    await press('chest');
    await comes(game, 'chest');
    await press('Solve this one');
    await says(game, 'The lid comes up.');
    await game.until('!running.busy');
    // What is written into the panel is not for the game.
    await game.run(`${box('open')}.focus()`);
    await game.press('o');
    assert.equal(await game.run('running.panels.open'), false);
    await press('almost done');
    await game.until('running.state.flags.open === 7 && !running.busy');
    await game.press('F2');
    assert.equal(await game.run('document.querySelectorAll(".maker-drawing polygon").length'), 0);
  },
  async 'the player can write what to do'(game) {
    const input = 'document.querySelector(".write-line input")';
    const answer = 'document.querySelector(".write-line .answer").textContent';
    // A key goes there, and is not written.
    await game.press('/');
    await game.until(`document.activeElement === ${input}`);
    const write = async (text) => {
      await game.run(`${input}.select()`);
      await game.type(text);
      await game.press('Enter');
    };
    await write('juggle the lamps');
    assert.equal(await game.run(answer), 'Nobody here knows what “juggle” is.');
    // What was written stays, so that a slip can be mended.
    assert.equal(await game.run(`${input}.value`), 'juggle the lamps');
    await write('look around');
    assert.match(await game.run(answer), /^Here: chest, levers,.*something under the floor/);
    await game.shot(`${folder}/attic-write.png`);
    await write('examine the twine');
    await says(game, 'It is as long as it was.');
    await game.until(`!running.busy && document.activeElement === ${input}`);
    await write('use cord on the chest');
    await says(game, 'Not with that.');
    await game.until(`!running.busy && document.activeElement === ${input}`);
    await game.press('ArrowUp', 2);
    assert.equal(await game.run(`${input}.value`), 'examine the twine');
    await write('take the paper');
    await says(game, 'A torn corner of a picture.');
    await game.until('!running.busy');
    await write('open the chest');
    await comes(game, 'chest');
    assert.deepEqual(await tooSmall(game), []);
  },
  async 'a puzzle is solved with the keyboard alone'(game) {
    const name = () =>
      game.run('document.activeElement.getAttribute("aria-label") ?? document.activeElement.textContent');
    const reach = async (words) => {
      for (let i = 0; i < 40; i++) {
        if ((await name()).startsWith(words)) return;
        await game.press('Tab');
      }
      throw new Error(`Tab never reached ${words}, but ${await name()}`);
    };
    await reach('chest');
    await game.press('Enter');
    await game.until('running.state.puzzle === "chest" && !running.busy');
    await reach('Dial 1: before');
    for (let i = 0; i < 3; i++) await game.press('Enter');
    await stands(game, 'chest', [7, 0, 0]);
    assert.equal(await name(), 'Dial 1: before');
    // What has moved is told in words.
    assert.equal(await game.run('document.querySelector(".puzzle .told").textContent'), 'Dial 1: 7');
    await reach('Pull');
    await game.press('Enter');
    await says(game, 'It does not open.');
    await game.sleep(500);
    await game.until('!running.busy');
    // The keyboard is where it was.
    assert.equal(await name(), 'Pull');
    await game.press('Escape');
    await game.until('running.state.puzzle === null && !running.busy');
    await reach('something under');
    await game.press('Enter');
    await game.until('running.state.flags.found && !running.busy');
    await reach('picture');
    await game.press('Enter');
    await game.until('running.state.puzzle === "picture" && !running.busy');
    await reach('corner with a roof');
    await game.press('Enter');
    await reach('Place 1');
    await game.press('Enter');
    await game.until(`${at('picture')}?.roof.in === 'a'`);
    await reach('corner with the moon');
    await game.press('Enter', 1, { shift: true });
    await game.until(`${at('picture')}.moon.turn === 2`);
    // Escape first empties the hand.
    await game.press('Enter');
    await game.press('Escape');
    assert.equal(await game.run('running.state.puzzle'), 'picture');
    await game.press('Escape');
    await game.until('running.state.puzzle === null');
  },
  async 'a puzzle is solved with a finger'(game) {
    for (let i = 0; i < 2; i++) await game.touch(spot('drawers'));
    await game.until('running.state.puzzle === "drawers" && !running.busy');
    await game.sleep(300);
    // One touch is enough here: everything can be seen.
    await game.touch(piece('needle'));
    await game.touch(place('left'));
    await game.until(`${at('drawers')}?.needle.in === 'left'`);
    await game.sleep(300);
    await game.slide([await middle(game, piece('wool')), await middle(game, place('right'))]);
    await game.until(`${at('drawers')}.wool.in === 'right'`);
    await game.touch(piece('feather'));
    await game.touch(place('right'));
    await says(game, 'Everything is where it should be.');
  },
  async 'everything in a puzzle is large enough in the smallest window'(game) {
    for (const id of ['chest', 'levers', 'picture', 'pipes', 'drawers', 'door', 'pump', 'lamps']) {
      await opens(game, id);
      await game.sleep(300);
      assert.deepEqual(await tooSmall(game), [], id);
      // Something that is said below it does not hide it.
      const [table, text] = await game.run(`['.puzzle .table', '.captions'].map((s) => {
        const b = document.querySelector(s).getBoundingClientRect(); return [b.top, b.bottom]; })`);
      assert.ok(table[1] < text[1], id);
      await game.press('Escape');
      await game.until('running.state.puzzle === null && !running.busy');
    }
  },
});
