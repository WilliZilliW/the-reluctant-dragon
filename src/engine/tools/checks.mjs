import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { atticChecks, atticPages, atticWindows } from './attic-checks.mjs';
import { openGame } from './browser.mjs';
import { edgeChecks, edgePages, edgeWindows } from './edge-checks.mjs';
import { handsChecks, handsWindows } from './hands-checks.mjs';
import { harbourChecks, harbourPages, harbourWindows } from './harbour-checks.mjs';
import { theatreChecks, theatrePages, theatreWindows } from './theatre-checks.mjs';
import { workshopChecks, workshopPages } from './workshop-checks.mjs';
import { worldChecks, worldPages } from './world-checks.mjs';

/**
 * Checks the engine in a real browser, in the test room and the test yard. Starts a server of its own unless it gets
 * the address of one.
 *
 *     node tools/checks.mjs [folder for the pictures] [address of the test room]
 *
 * `CHECKS=journal,talk` runs only those with one of the words in their name.
 */
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const folder = process.argv[2] ?? resolve(root, 'screenshots');
mkdirSync(folder, { recursive: true });

const line = '.captions .line';
const text = `document.querySelector('${line} .text').textContent`;
const OUTSIDE = ['Something falls shut', 'Outside.', 'It is as plain'];

/** Writes down every text and how long it was there, in milliseconds. */
const watchText = (game) =>
  game.run(`window.texts = []; (function look() {
    const line = document.querySelector('${line}');
    const text = line.hidden ? '' : line.querySelector('.text').textContent;
    const now = performance.now();
    // A text is on the screen until the frame in which another one takes its place.
    if (texts.length > 0) texts.at(-1).ms = now - texts.at(-1).from;
    if (texts.at(-1)?.text !== text) texts.push({ text, from: now, ms: 0, waits: !line.querySelector('.more').hidden });
    requestAnimationFrame(look);
  })()`);
const textsSeen = async (game) =>
  JSON.parse(await game.run('JSON.stringify(texts)')).filter((t) =>
    OUTSIDE.some((o) => t.text.startsWith(o)),
  );

const middleOf = (game, selector) =>
  game.run(
    `(() => { const b = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })()`,
  );
const inWindow = (game, selector) =>
  game.run(`[...document.querySelectorAll(${JSON.stringify(selector)})].every((e) => {
    const b = e.getBoundingClientRect(); return b.width === 0 || (b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight); })`);
const targetSizes = (game) =>
  game.run(`[...document.querySelectorAll('.hotspots [data-id], .hud-button:not([hidden])')].map((e) => {
    const b = e.getBoundingClientRect(); return [e.dataset.id ?? e.className, Math.min(b.width, b.height)]; })`);

async function resume(game) {
  await game.reload();
  await game.tap('.start .main');
  await game.until('!document.querySelector(".title-screen")');
}

/** Moves the focus with the keyboard until it is on something with this name. */
async function reach(game, name) {
  for (let i = 0; i < 40; i++) {
    const label = await game.run(
      'document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent ?? ""',
    );
    if (label.startsWith(name)) return;
    await game.press('Tab');
  }
  throw new Error(`Tab never reached ${name}`);
}

/** Never presses Enter once the player is in charge again: that would do the same thing a second time. */
async function enterUntilFree(game) {
  for (let i = 0; i < 60; i++) {
    await game.sleep(200);
    if (!(await game.run('running.busy'))) return;
    await game.press('Enter');
  }
  throw new Error('The player never got in charge again');
}

const checks = {
  async 'text goes on without a click'(game) {
    await watchText(game);
    await game.tap('[data-id="door"]');
    await game.until('!running.busy', 40_000);
    // The player is in charge in the same frame as the last text comes, so the list may be a frame behind.
    await game.until(`texts.at(-1).text.startsWith("${OUTSIDE[2]}")`, 2000);
    const seen = await textsSeen(game);
    assert.deepEqual(
      seen.map((t, i) => t.text.startsWith(OUTSIDE[i])),
      [true, true, true],
    );
    assert.deepEqual(
      seen.map((t) => t.waits),
      [true, true, false],
    );
    for (const { text, ms } of seen.slice(0, 2)) assert.ok(ms > 1400 + 60 * text.length, `${ms} ms: ${text}`);
    await game.sleep(500);
    await game.tap(line);
    assert.equal(await game.run(`document.querySelector('${line}').hidden`), true);
  },
  async 'text waits if the player wants that'(game) {
    await game.tap('[data-id="door"]');
    await game.until(`${text}.startsWith("${OUTSIDE[0]}")`);
    await game.sleep(5000);
    assert.ok((await game.run(text)).startsWith(OUTSIDE[0]));
    assert.equal(await game.run('running.busy'), true);
    // The window is higher than the picture, so this is on the black bar.
    await game.click(6, 6);
    await game.until(`${text}.startsWith("${OUTSIDE[1]}")`);
  },
  async 'hurried clicks skip no text'(game) {
    await watchText(game);
    const [x, y] = await middleOf(game, '[data-id="door"]');
    // The door may be clicked again after the last text, so only the first round counts.
    for (const end = Date.now() + 900; Date.now() < end; await game.sleep(90)) await game.click(x, y);
    await game.settle();
    const seen = (await textsSeen(game)).slice(0, 3);
    assert.deepEqual(
      seen.map((t, i) => t.text.startsWith(OUTSIDE[i])),
      [true, true, true],
    );
    for (const { text, ms } of seen.slice(0, 2)) assert.ok(ms > 300, `${ms} ms: ${text}`);
  },
  async 'hurried clicks do not cut a show short before it has been seen'(game) {
    await game.run(`window.busy = []; (function look() {
      if (running.busy !== (busy.length % 2 === 1)) busy.push(performance.now());
      requestAnimationFrame(look);
    })()`);
    const [x, y] = await middleOf(game, '[data-id="lamp"]');
    for (const end = Date.now() + 1000; Date.now() < end; await game.sleep(90)) await game.click(x, y);
    await game.settle();
    // The show takes a second and a half, and a click can end it once it has been on for a while.
    await game.until('busy.length >= 2', 2000);
    const [from, to] = await game.run('busy');
    assert.ok(to - from > 700, `it was over in ${Math.round(to - from)} ms`);
  },
  async 'what happens does not look like a reply'(game) {
    const look = () =>
      game.run(`(() => { const l = document.querySelector('${line}'); const s = document.querySelector('.stage').getBoundingClientRect();
        return { apart: l.classList.contains('apart'), box: getComputedStyle(l).backgroundColor, bottom: (l.getBoundingClientRect().bottom - s.top) / s.height }; })()`);
    await game.tap('[data-id="door"]');
    await game.until(`${text}.startsWith("${OUTSIDE[0]}")`);
    const event = await look();
    await game.settle();
    const reply = await look();
    assert.deepEqual([event.apart, reply.apart], [true, false]);
    assert.notEqual(event.box, reply.box);
    assert.ok(event.bottom < 0.17 && reply.bottom > 0.8, JSON.stringify({ event, reply }));
  },
  async 'keyboard only'(game) {
    await reach(game, 'Chest');
    await game.press('Enter');
    await game.until('running.state.view === "chest" && !running.busy');
    await reach(game, 'Lock');
    await game.press('Enter');
    await game.until(`!running.busy && ${text} === "Shut."`);
    await game.press('Escape');
    await game.until('running.state.view === "room" && !running.busy');
    // Only the keyboard moves the text on here.
    await reach(game, 'Lamp');
    await game.press('Enter');
    await enterUntilFree(game);
    assert.equal((await game.state()).variant, 'night');
    await game.press('j');
    await game.until('!!document.querySelector(".journal-panel")');
    await game.press('Escape');
    await game.until('!document.querySelector(".journal-panel")');
    await game.press('h');
    await game.until('!!document.querySelector(".hotspots.reveal")');
    await game.shot(`${folder}/engine-reveal.png`);
    await game.press('Escape');
    await game.until('!!document.querySelector(".settings-panel")');
  },
  async 'the journal has the name that the game gives it'(game) {
    assert.equal(
      await game.run('document.querySelector(".hud-journal").getAttribute("aria-label")'),
      'Notes and hints (J)',
    );
    await game.point(...(await middleOf(game, '.hud-journal')));
    await game.until('document.querySelector(".cursor .label").textContent === "Notes and hints (J)"');
    // At the upper edge of the window the name is still whole, and so it is beside something in the hand.
    for (const held of [false, true]) {
      const top = await game.run(`(() => {
        const cursor = document.querySelector('.cursor');
        const [item, name] = [cursor.querySelector('.held'), cursor.querySelector('.label')];
        const before = [item.hidden, name.hidden, name.textContent];
        [item.hidden, name.hidden, name.textContent] = [${!held}, false, 'a name'];
        window.dispatchEvent(new PointerEvent('pointermove', { clientX: 600, clientY: 2, bubbles: true }));
        const { top } = name.getBoundingClientRect();
        [item.hidden, name.hidden, name.textContent] = before;
        return top;
      })()`);
      assert.ok(top >= 0, `The name is cut at the upper edge: ${top}`);
    }
    await game.press('j');
    await game.until('document.querySelector(".journal-panel")?.getAttribute("aria-label") === "Notes"');
    assert.equal(await game.run('document.querySelector(".book .page h2").textContent'), 'What is here');
  },
  async 'a double click opens the journal and leaves it open'(game) {
    const [x, y] = await middleOf(game, '.hud-journal');
    const open = () => game.run('!!document.querySelector(".journal-panel")');
    await game.run(
      `window.presses = []; addEventListener('pointerdown', (e) => presses.push(e.timeStamp), true)`,
    );
    for (const between of [60, 120, 200]) {
      // On a busy computer the clicks may come too far apart to be a double click. Then they are tried again.
      let apart = Number.POSITIVE_INFINITY;
      for (let tries = 0; tries < 8 && apart > 330; tries++) {
        if (await open()) await game.press('Escape');
        // On a slow computer the clicks alone take longer than that. Then they are sent without waiting in between.
        if (tries < 4) {
          await game.click(x, y);
          await game.sleep(between);
          await game.click(x, y);
        } else await game.doubleClick(x, y);
        await game.sleep(500);
        apart = Math.round(await game.run('presses.at(-1) - presses.at(-2)'));
      }
      assert.ok(apart <= 330, `no double click could be made, the last one took ${apart} ms`);
      assert.equal(await open(), true, `closed by a second click after ${apart} ms`);
      // Later a click beside the pages closes it.
      await game.click(6, 6);
      await game.sleep(300);
      assert.equal(await open(), false);
    }
  },
  async 'hints come one at a time, and the answer is marked'(game) {
    await game.spot('chest');
    await game.press('j');
    const shown = () => game.run('document.querySelectorAll(".hint p").length');
    const button = () => game.run('document.querySelector(".hint button")?.textContent ?? ""');
    const asked = [];
    for (let i = 0; i < 3; i++) {
      asked.push(await button());
      await game.tap('.hint button');
      assert.equal(await shown(), i + 1);
    }
    assert.deepEqual(asked, ['Give me a hint', 'A little more', 'Tell me the answer']);
    assert.equal(await button(), '');
    assert.equal((await game.state()).hints.chest, 3);
    await game.shot(`${folder}/engine-journal.png`);
    await game.press('Escape');
    await game.until('!document.querySelector(".journal-panel")');
  },
  async 'hints by keyboard alone'(game) {
    await game.spot('chest');
    await game.press('j');
    await reach(game, 'Give me a hint');
    // The next line of the same hint is always under the same finger.
    await game.press('Enter', 3);
    assert.equal((await game.state()).hints.chest, 3);
    assert.equal(await game.run('document.activeElement.getAttribute("aria-label")'), 'Close');
    await game.press('Escape');
    await game.until('!document.querySelector(".journal-panel")');
    // A page is left with Escape even when nothing in it has the focus.
    await game.press('j');
    await game.run('document.activeElement.blur()');
    await game.press('Escape');
    await game.until('!document.querySelector(".journal-panel")');
  },
  async 'things are held, used and looked at, and the way out is found'(game) {
    await game.spot('lamp', 'chest', 'lock', 'coin');
    // It is too dark to use the coin, and the game says so.
    await game.tap('.item[data-id="coin"]');
    await game.settle();
    assert.equal(await game.run(text), 'Too dark to find it in the pocket.');
    await game.spot('back', 'lamp', 'hold:coin', 'guard', 'door');
    const { items, flags } = await game.state();
    assert.deepEqual([items, flags.coin, flags.free], [[], 'given', true]);
  },
  async 'saving, and going on after a reload'(game) {
    await game.spot('lamp', 'chest', 'lock', 'coin', 'back', 'lamp');
    const before = await game.state();
    await resume(game);
    assert.deepEqual(await game.state(), before);
    await game.spot('hold:coin', 'guard');
    assert.equal((await game.state()).flags.coin, 'given');
  },
  async 'a talk by keyboard, and going on after a reload'(game) {
    await game.spot('guard');
    const options = () =>
      game.run(`[...document.querySelectorAll('.options button')].map((b) => b.textContent)`);
    assert.deepEqual(await options(), ['May I leave?', 'Is there a chest?', 'Nothing.']);
    await game.shot(`${folder}/engine-talk.png`);
    const before = await game.state();
    await resume(game);
    assert.deepEqual(await game.state(), before);
    await game.until(`document.querySelectorAll('.options button').length === 3`);
    // The first answer has the focus, so Enter picks it.
    await game.press('Enter');
    await enterUntilFree(game);
    assert.equal(await game.run(text), 'For a coin.');
    assert.equal((await game.state()).talk, null);
  },
  async 'hurried clicks give no answer that has not been seen'(game) {
    /** Clicks in every frame, as fast as nobody can, until the answers have been there for a moment. */
    const hurry = async (click) => {
      await game.run(`window.there = 0; window.clicks = 0;
        new MutationObserver((_, me) => {
          if (!document.querySelector('.options button')) return;
          window.there = performance.now(); me.disconnect();
        }).observe(document.querySelector('.options'), { childList: true });
        (function again() {
          if (there && performance.now() - there > 150) return void (window.over = true);
          window.over = false; clicks++; ${click};
          requestAnimationFrame(again);
        })()`);
      await game.tap('.hotspots [data-id="guard"]');
      await game.until('there && over', 10_000);
      assert.equal(await game.run(`document.querySelectorAll('.options button').length`), 3);
      assert.equal(await game.run('running.busy'), false);
      assert.ok((await game.run('clicks')) > 1);
    };
    await game.spot('guard');
    const [x, y] = await middleOf(game, '.options button');
    await game.leaveTalk();
    // The mouse stands where the first answer comes, and clicks on nothing but the text and the answers.
    await hurry(`document.elementFromPoint(${x}, ${y})?.closest('.shield, .options button')?.click()`);
    await game.leaveTalk();
    // Enter moves the text on, and presses the answer that has the focus.
    await hurry(`document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      document.activeElement?.closest('.options button')?.click()`);
    // And a moment later they do listen.
    await game.sleep(400);
    await game.press('Enter');
    await enterUntilFree(game);
    assert.equal(await game.run(text), 'For a coin.');
  },
  async 'another look is taken into use and remembered'(game) {
    const look = () => game.run('document.querySelector(".stage").dataset.look');
    const first = await look();
    await game.press('l');
    await game.until(
      `document.querySelector('.stage').dataset.look !== ${JSON.stringify(first)} && !running.busy`,
    );
    assert.equal(await game.run('running.picture.darkness'), 0);
    const second = await look();
    await resume(game);
    assert.equal(await look(), second);
  },
  async 'a small window with the largest text'(game) {
    assert.deepEqual(
      (await targetSizes(game)).filter(([, size]) => size < 43.5),
      [],
    );
    await game.spot('guard');
    assert.ok(await inWindow(game, '.line, .options button, .hud-button'), 'something is outside the window');
    await game.shot(`${folder}/engine-small-talk.png`);
    await game.leaveTalk();
    await game.press('j');
    assert.ok(await inWindow(game, '.book, .journal-panel .close'), 'the journal is outside the window');
    await game.shot(`${folder}/engine-small-journal.png`);
  },
};

/** Where a figure is, and which way it looks. */
const placeOf = (game, id) => game.run(`running.picture.figures.placeOf(${JSON.stringify(id)}) ?? null`);
const near = (a, b, far = 8) => Math.hypot(a.x - b.x, a.y - b.y) < far;
const standsAt = async (game, id, spot) => {
  const place = await placeOf(game, id);
  assert.ok(
    place && near(place, spot),
    `${id} is at ${JSON.stringify(place)}, not at ${JSON.stringify(spot)}`,
  );
  return place;
};
/** Writes down in every frame where the walker is and what is said. */
const watchWalk = (game) =>
  game.run(`window.steps = []; (function look() {
    const { x, y } = running.picture.figures.placeOf('walker');
    const line = document.querySelector('${line}');
    steps.push({ x, y, walking: running.walking, text: line.hidden ? '' : line.querySelector('.text').textContent });
    requestAnimationFrame(look);
  })()`);
/** Clicks something and does not wait. The hero has just set out when this is over. */
const setOut = async (game, name) => {
  await game.tap(`[data-id="${name}"]`);
  assert.equal(await game.run('running.walking'), true, `nobody walks to the ${name}`);
};

/** What somebody who walks brings with it, in the test yard. */
const yardChecks = {
  async 'the button of the looks can be reached in a scene'(game) {
    await game.run('document.querySelector(".skip").hidden = false');
    for (const [w, h] of [
      [1920, 1080],
      [1024, 576],
    ]) {
      await game.send('Emulation.setDeviceMetricsOverride', {
        width: w,
        height: h,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await game.sleep(300);
      const [look, skip] = await game.run(`['.hud-look', '.skip'].map((one) => {
        const { top, bottom } = document.querySelector(one).getBoundingClientRect(); return [top, bottom]; })`);
      assert.ok(look[1] - look[0] > 40 && skip[0] > look[1], `${look} and ${skip}`);
    }
  },
  async 'the tools know where every face is'(game) {
    // The play-through looks whether a text lies over one.
    const heads = await game.run('running.picture.figures.heads');
    assert.ok(heads.length > 1);
    for (const { id, x, y, w, h } of heads) {
      const at = await placeOf(game, id);
      const [middle, high] = [x + w / 2 - at.x, at.y - (y + h / 2)];
      assert.ok(Math.abs(middle) < at.tall * 0.3, `the face of ${id} is ${middle} beside its feet`);
      assert.ok(high > at.tall * 0.7 && high < at.tall, `the face of ${id} is ${high} of ${at.tall} high`);
      const [wide, tall] = [w / at.tall, h / at.tall];
      assert.ok(
        wide > 0.04 && wide < 0.4 && tall > 0.04 && tall < 0.3,
        `the face of ${id} is ${wide} x ${tall}`,
      );
    }
  },
  async 'somebody walks to a thing before anything is said'(game) {
    await watchWalk(game);
    await game.spot('well');
    assert.equal(await game.run(text), 'Deep. There is a bucket down there.');
    const place = await standsAt(game, 'walker', { x: 420, y: 760 });
    assert.equal(place.faces, 'left');
    const steps = await game.run('steps');
    assert.ok(steps.filter((s) => s.walking).length > 1, 'the walk was not seen');
    assert.deepEqual(
      steps.filter((s) => s.walking && s.text),
      [],
    );
  },
  async 'a second click is there at once'(game) {
    await setOut(game, 'gate');
    await game.tap('[data-id="gate"]');
    assert.equal(await game.run('running.walking'), false);
    await standsAt(game, 'walker', { x: 1700, y: 730 });
    await game.until(`${text} === "Not while I stand here."`);
  },
  async 'a click on something else on the way changes the goal'(game) {
    await watchWalk(game);
    await setOut(game, 'gate');
    await game.spot('well');
    await standsAt(game, 'walker', { x: 420, y: 760 });
    const said = new Set((await game.run('steps')).map((s) => s.text).filter(Boolean));
    assert.deepEqual([...said], ['Deep. There is a bucket down there.']);
  },
  async 'a click on the ground walks there, around what is in the way'(game) {
    await watchWalk(game);
    const to = { x: 1400, y: 760 };
    await game.click(to.x, to.y);
    assert.equal(await game.run('running.walking'), true);
    await game.until('!running.walking');
    await standsAt(game, 'walker', to);
    const steps = await game.run('steps');
    assert.deepEqual(
      steps.filter(({ x, y }) => x > 880 && x < 1040 && y > 780 && y < 860),
      [],
    );
    // Whoever is further up is behind the pillar, and smaller.
    const order = () =>
      game.run(
        `running.picture.figures.all.get('walker').box.depth - running.picture.layers.shown.get('pillar').image.depth`,
      );
    assert.ok((await order()) < 0);
    const { scale } = await placeOf(game, 'walker');
    await game.click(700, 980);
    await game.until('!running.walking');
    assert.ok((await order()) > 0);
    assert.ok((await placeOf(game, 'walker')).scale > scale);
    // Where there is no ground, a click does nothing.
    await game.click(960, 100);
    assert.equal(await game.run('running.walking'), false);
  },
  async 'things are used on each other, and the yard is left'(game) {
    await game.tap('.item[data-id="string"]');
    await game.point(...(await middleOf(game, '.item[data-id="nail"]')));
    await game.until('document.querySelector(".cursor .label").textContent === "Use string on: bent nail"');
    await game.tap('.item[data-id="nail"]');
    await game.until(`!running.busy && ${text} === "A hook on a string."`);
    assert.deepEqual((await game.state()).items, ['apple', 'hook']);
    await game.spot('hold:hook', 'gate');
    assert.equal(await game.run(text), 'The hook has nothing to do with a gate.');
    await game.spot('hold:hook', 'well');
    await standsAt(game, 'keeper', { x: 640, y: 780 });
    await standsAt(game, 'bucket', { x: 250, y: 462 });
    await game.shot(`${folder}/yard-well.png`);
    await game.spot('gate', 'stone');
    assert.equal((await game.state()).flags.ended, true);
    await game.shot(`${folder}/yard-field.png`);
    await game.spot('field-gate');
    // Somebody who comes back comes in where they went out.
    await standsAt(game, 'walker', { x: 1700, y: 760 });
  },
  async 'what happens to carried things is seen in their pictures'(game) {
    const picture = (id) =>
      game.run(`document.querySelector('.item[data-id="${id}"] > img:not(.laid)').getAttribute('src')`);
    const held = () => game.run('running.inventory.held?.id ?? ""');
    // Only things that are meant for each other are used on each other. Another one is taken in the hand instead.
    const label = 'document.querySelector(".cursor .label").textContent';
    await game.tap('.item[data-id="string"]');
    await game.point(...(await middleOf(game, '.item[data-id="apple"]')));
    await game.until(`${label} === "apple"`);
    await game.tap('.item[data-id="apple"]');
    assert.equal(await held(), 'apple');
    await game.tap('.item[data-id="string"]');
    assert.equal(await held(), 'string');
    await game.point(...(await middleOf(game, '.item[data-id="nail"]')));
    await game.until(`${label} === "Use string on: bent nail"`);
    // Put away again: the second click is a look.
    await game.tap('.item[data-id="string"]');
    await game.settle();
    assert.deepEqual([await held(), await game.run(text)], ['', 'A long string.']);
    assert.deepEqual((await game.state()).items, ['string', 'nail', 'apple']);
    // A bite is seen, and nothing else has changed.
    const [apple, string] = [await picture('apple'), await picture('string')];
    await game.tap('.item[data-id="apple"]');
    await game.tap('.item[data-id="apple"]');
    await game.until(`!running.busy && ${text} === "Sour."`);
    assert.notEqual(await picture('apple'), apple);
    assert.equal(await picture('string'), string);
    assert.deepEqual(
      await game.run(
        `[...document.querySelectorAll('.item.changed')].map((e) => [e.dataset.id, e.ariaLabel])`,
      ),
      [['apple', 'bitten apple']],
    );
    await game.shot(`${folder}/yard-bitten.png`);
  },
  async 'somebody who climbs or jumps stays as large as before'(game) {
    const { x, y, scale } = await placeOf(game, 'walker');
    const glide = (to, how) =>
      game.run(`(window.high = [], (function look() { high.push(running.picture.figures.placeOf('walker').y); requestAnimationFrame(look); })(),
        running.picture.figures.glide('walker', ${JSON.stringify(to)}, ${JSON.stringify(how)}))`);
    await glide({ x, y: y - 500 }, { ms: 400 });
    assert.equal((await standsAt(game, 'walker', { x, y: y - 500 })).scale, scale);
    await glide({ x: x + 200, y }, { ms: 600, rise: 200, scale: 0.4 });
    assert.equal((await placeOf(game, 'walker')).scale, 0.4);
    assert.ok(Math.min(...(await game.run('high'))) < y - 500, 'there was no arc');
    // Back on the ground everything is as usual.
    await game.spot('well');
    assert.ok((await placeOf(game, 'walker')).scale > 0.7);
  },
  async 'faces change in a talk, and answers that have been tried are marked'(game) {
    const mood = (id) => game.run(`running.picture.figures.all.get(${JSON.stringify(id)}).mood ?? ''`);
    const tried = () =>
      game.run(`[...document.querySelectorAll('.options .tried')].map((b) => b.textContent)`);
    await game.spot('keeper');
    assert.deepEqual([await mood('keeper'), await mood('walker')], ['cross', 'glad']);
    assert.deepEqual(await tried(), []);
    await game.shot(`${folder}/yard-talk.png`);
    await game.say(1);
    assert.equal(await mood('walker'), '');
    // What stands between stars is said with more weight, and nobody sees the stars.
    assert.equal(await game.run(`document.querySelector('${line} .text').innerHTML`), '<em>Late</em>.');
    await game.spot('keeper');
    assert.deepEqual(await tried(), ['To know the time.']);
    await game.shot(`${folder}/yard-tried.png`);
  },
  async 'a hotspot follows its figure'(game) {
    const [x] = await middleOf(game, '[data-id="keeper"]');
    assert.ok(Math.abs(x - 1500) < 12, `the hotspot is at ${x}`);
    await game.run(`running.picture.figures.place('keeper', { x: 700, y: 900 })`);
    await game.spot('well');
    const [now] = await middleOf(game, '[data-id="keeper"]');
    assert.ok(Math.abs(now - 700) < 12, `the hotspot stayed at ${now}`);
  },
  async 'goals stand in the corner and in the journal'(game) {
    const goal = () => game.run(`document.querySelector('.goal').textContent`);
    const list = () =>
      game.run(
        `[...document.querySelectorAll('.goals li')].map((l) => [l.firstChild.textContent, l.className === 'done'])`,
      );
    assert.equal(await goal(), 'Get out of the yard');
    await game.press('j');
    await game.until('!!document.querySelector(".journal-panel")');
    assert.deepEqual(await list(), [
      ['Get out of the yard', false],
      ['Make a hook', false],
      ['Get the bucket', false],
    ]);
    await game.shot(`${folder}/yard-journal.png`);
    await game.press('Escape');
    await game.until('!document.querySelector(".journal-panel")');
    await game.spot('hold:string', 'hold:nail', 'hold:hook', 'well', 'gate');
    assert.equal(await goal(), 'Sit down');
    await game.press('j');
    await game.until('!!document.querySelector(".journal-panel")');
    assert.deepEqual(await list(), [
      ['Get out of the yard', true],
      ['Sit down', false],
    ]);
  },
  async 'walking by keyboard alone'(game) {
    await reach(game, 'Well');
    await game.press('Enter');
    await game.until(`!running.busy && ${text}.startsWith("Deep.")`);
    await standsAt(game, 'walker', { x: 420, y: 760 });
  },
  async 'nobody slides about in a still picture'(game) {
    await watchWalk(game);
    await game.spot('gate');
    await standsAt(game, 'walker', { x: 1700, y: 730 });
    const places = new Set((await game.run('steps')).map((s) => Math.round(s.x)));
    assert.deepEqual([...places], [500, 1700]);
  },
  async 'only the settings that the game has use for'(game) {
    await game.press('Escape');
    await game.until('!!document.querySelector(".settings-panel")');
    const names = await game.run(
      `[...document.querySelectorAll('.settings-panel :is(label, legend)')].map((l) => l.textContent)`,
    );
    assert.ok(
      names.some((n) => n.startsWith('Text size')) && names.some((n) => n.startsWith('Still picture')),
    );
    assert.ok(!names.some((n) => /scares|Ambien|Plain/.test(n)), names.join());
  },
  async 'another look, and a reload, with everybody in their places'(game) {
    await game.spot('well');
    await game.press('l');
    await game.until('document.querySelector(".stage").dataset.look === "yard-1" && !running.busy');
    await standsAt(game, 'walker', { x: 420, y: 760 });
    await game.shot(`${folder}/yard-other-look.png`);
    // The lids of this look belong to the face that is seen, and nobody has to know which one.
    const lids = (mood) =>
      game.run(`(() => {
        const one = running.picture.figures.all.get('walker');
        one.feel(${JSON.stringify(mood)});
        one.soft = undefined;
        one.speaking = 0;
        one.untilBlink = 0;
        one.step(1, false);
        const image = one.images.get('lids');
        return { seen: image?.visible ?? false, texture: image?.texture.key };
      })()`);
    const [calm, glad] = [await lids(), await lids('glad')];
    assert.ok(calm.seen && glad.seen, 'the lids are not seen');
    assert.notEqual(calm.texture, glad.texture);
    await resume(game);
    await game.until('!!running.picture.figures.placeOf("keeper")');
    await standsAt(game, 'keeper', { x: 1500, y: 780 });
  },
  async 'somebody who is drawn whole in every position walks, feels and speaks'(game) {
    await game.press('l');
    await game.until('document.querySelector(".stage").dataset.look === "yard-1" && !running.busy');
    // Every drawing that is seen of somebody, by its name.
    await game.run(`window.seen = { walker: [], keeper: [] }; (function look() {
      for (const [id, names] of Object.entries(seen)) {
        const figure = running.picture.figures.all.get(id);
        const nameOf = (part) => {
          const texture = figure.images.get(part)?.texture.key;
          const { drawings } = figure.seen.parts.find((one) => one.id === part);
          return Object.keys(drawings).find((one) => running.picture.figures.textures.get(drawings[one].source) === texture);
        };
        const name = nameOf('body') + ' ' + nameOf('head');
        if (names.at(-1) !== name) names.push(name);
      }
      requestAnimationFrame(look);
    })()`);
    await game.spot('keeper');
    await game.shot(`${folder}/yard-film.png`);
    const { keeper } = await game.run('seen');
    const walked = async () => [
      ...new Set(
        (await game.run('seen.walker'))
          .map((name) => name.split(' ')[0])
          .filter((name) => name.startsWith('walk-')),
      ),
    ];
    // How many are seen on one way depends on the computer, so a slow one lets them go up and down some more. A unit test
    // looks at all of them.
    await game.leaveTalk();
    for (let i = 0; i < 6 && (await walked()).length < 3; i++) await game.spot(i % 2 ? 'gate' : 'well');
    assert.ok((await walked()).length >= 3, `only ${await walked()}`);
    // The mouth moves, and the face stays cross.
    const spoken = [...new Set(keeper)];
    assert.ok(
      spoken.includes('rest rest~cross') && spoken.some((name) => /^rest rest~cross~[ao]$/.test(name)),
      `${spoken}`,
    );
  },
  async 'the yard in a small window with the largest text'(game) {
    assert.deepEqual(
      (await targetSizes(game)).filter(([, size]) => size < 43.5),
      [],
    );
    await game.spot('keeper');
    assert.ok(await inWindow(game, '.goal, .line, .options button, .hud-button'), 'something is outside');
    await game.shot(`${folder}/yard-small.png`);
  },
};
const recordChecks = {
  async 'a player who tries the game out can send what they did'(game) {
    await game.run(`window.files = [];
      HTMLAnchorElement.prototype.click = function () { fetch(this.href).then((r) => r.text()).then((text) => files.push({ name: this.download, text })); };`);
    await game.tap('[data-id="chest"]');
    await game.until('running.state.view === "chest" && !running.busy');
    // Beside the chest there is nothing.
    const [x, y] =
      await game.run(`(() => { const s = document.querySelector('.stage').getBoundingClientRect();
      return [s.x + s.width * 0.1, s.y + s.height * 0.2]; })()`);
    await game.click(x, y);
    await game.press('j');
    await game.tap('.hint button');
    await game.press('Escape');
    await game.until('!document.querySelector(".journal-panel")');
    await game.tap('.hud-settings');
    await game.until('!!document.querySelector(".record")');
    // What is written is written, and no key of the game.
    await game.run('document.querySelector(".record textarea").focus()');
    await game.type('Where is the key? jh');
    assert.equal(await game.run('document.querySelector(".record textarea").value'), 'Where is the key? jh');
    await game.run('document.querySelector(".record").scrollIntoView()');
    await game.shot(`${folder}/record.png`);
    await game.tap('.record-file');
    await game.until('files.length === 1');
    const { name, text } = await game.run('files[0]');
    assert.equal(name, 'test-room-played.json');
    const { entries } = JSON.parse(text);
    assert.deepEqual(
      entries.map((e) => e.begin ?? e.do?.hotspot ?? e.hint ?? e.remark ?? e.miss),
      ['new', 'chest', [192, 216], 'chest', 'Where is the key? jh'],
    );
    await game.reload();
    assert.match(await game.run('document.querySelector(".record-told").textContent'), /sent nowhere/);
    await game.shot(`${folder}/record-told.png`);
  },
};
/** Somebody who paints badly: other colours, a shadow on the paper and strokes over the line. */
const paintOver = `(async (made) => {
  const given = window.given ?? {};
  for (const [name, source] of Object.entries(made)) {
    const [, kind, one] = name.match(/^sources\\/(sheet|place|film|things|items)-(.*)\\.png$/) ?? [];
    if (!kind) continue;
    const image = new Image();
    image.src = source;
    await image.decode();
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [image.width, image.height];
    const ctx = canvas.getContext('2d');
    // Loose figures do not stay where they were drawn.
    const away = one === 'ann-look' ? 34 : 0;
    ctx.filter = 'hue-rotate(25deg) blur(1px)';
    if (away) ctx.drawImage(image, 0, 0, 2, image.height, 0, 0, away + 2, image.height);
    ctx.drawImage(image, away, 0);
    ctx.filter = 'none';
    // A dark thing that nobody asked for.
    if (kind === 'place') ctx.fillRect(1000, 60, 120, 160);
    // A detail that is only in the paintings, and has to be the same in every position.
    if (kind === 'film' && one !== 'ann-face')
      for (const [x, y] of await pointsOn('ann', one, 'body', 34, -92)) {
        ctx.fillStyle = '#f0e020';
        ctx.fillRect(x + away - 11, y - 11, 22, 22);
      }
    // A shadow on the paper beside the feet, although nobody wants one.
    if (one === 'ann-1') {
      const [middle, y] = (await pointsOn('ann', one, 'near-foot', 0, 0))[0].map(Math.round);
      const [paper] = ctx.getImageData(3, 3, 1, 1).data;
      let x = middle;
      while (Math.abs(ctx.getImageData(x, y + 5, 1, 1).data[0] - paper) > 4) x++;
      ctx.fillStyle = '#a09482';
      ctx.fillRect(x - 1, y, 30, 9);
      window.shadowAt = [x + 15, y + 5];
    }
    if (one !== 'ann-face') given[kind + '-' + one] = canvas.toDataURL('image/webp', 0.95);
  }
  // Every face is painted from the same head. This painter also puts a white lock into the hair, and only sometimes.
  const faces = JSON.parse(made['jobs.json']).filter(({ images }) => images[0] === 'sources/film-ann-face.png');
  for (const [i, { out }] of faces.entries()) {
    const name = out.slice(10, -5);
    const image = new Image();
    image.src = await faceOn('ann', name.slice(5));
    await image.decode();
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [image.width, image.height];
    const ctx = canvas.getContext('2d');
    ctx.filter = 'blur(1px)';
    ctx.drawImage(image, 0, 0);
    ctx.filter = 'none';
    ctx.fillStyle = '#ffffff';
    if (i % 2) ctx.fillRect(canvas.width * 0.36, canvas.height * 0.3, 14, 14);
    given[name] = canvas.toDataURL('image/webp', 0.95);
  }
  window.given = given;
})`;
const artChecks = {
  async 'a painting is cut into places and people that move'(game) {
    // What comes and goes is drawn into the painting of its place, so there are two rounds.
    const round = async () => {
      await game.run('window.given ??= {}; sources().then((made) => { window.made = made; })');
      await game.run(`${paintOver}(made)`);
      return JSON.parse(await game.run('made["jobs.json"]')).map(({ out }) => out.slice(10, -5));
    };
    const first = await round();
    assert.deepEqual(first, ['place-hall', 'items-1', 'sheet-ann', 'film-ann-look']);
    const said = await game.run('made.notes');
    assert.match(said, /run `sources` again/);
    assert.doesNotMatch(said, /colour of the paper/);
    assert.deepEqual(
      (await round()).filter((name) => !first.includes(name)),
      [
        'things-hall-1',
        'things-hall-2',
        'film-ann-1',
        'film-ann-face-a',
        'film-ann-face-blink',
        'film-ann-face-cross',
        'film-ann-face-cross-a',
        'film-ann-face-cross-blink',
      ],
    );
    await game.run('cut().then((made) => { window.made = made; })');
    const names = await game.run('Object.keys(made)');
    for (const name of [
      'out/sheet-ann.webp',
      'out/film-ann-1.webp',
      'out/film-ann-face-1.webp',
      'look/faces-ann.png',
      'out/place-hall.webp',
      'out/layer-hall-table.webp',
    ])
      assert.ok(names.includes(name), `${name} is not there, only ${names}`);
    const cut = JSON.parse(await game.run('made.cut'));
    assert.deepEqual(cut.places.hall.layers.table, { box: [500, 700, 900, 300], foot: 1000 });
    // Some of what is round a thing comes with it.
    assert.deepEqual(cut.places.hall.things, {
      shut: { box: [186, 346, 228, 428], foot: 0 },
      lamp: { box: [1486, 186, 118, 148], foot: 0 },
      open: { box: [186, 346, 228, 428], foot: 0 },
    });
    assert.deepEqual(cut.items, ['key', 'bag']);
    const shots = cut.films.ann.flatMap(({ film }) => film.shots.map(({ shot }) => shot.name));
    assert.deepEqual(shots, [
      'rest',
      'walk-1',
      'walk-2',
      'walk-3',
      'walk-4',
      'rest',
      'rest~a',
      'rest~blink',
      'rest~cross',
      'rest~cross~a',
      'rest~cross~blink',
    ]);
    // Every body from the side knows where its head goes, and in a painting that is the drawing it is where it was drawn.
    const held = cut.films.ann[0].film.shots.map(({ head }) => head);
    const drawnAt = await game.run('headsOf("ann")');
    assert.equal(held.length, drawnAt.length);
    held.forEach((head, i) => {
      const off = Math.hypot(head.at[0] - drawnAt[i].at[0], head.at[1] - drawnAt[i].at[1]);
      assert.ok(
        off < 1.5 && Math.abs(head.turn - drawnAt[i].turn) < 0.1,
        `head ${i} is ${off} from its place`,
      );
    });
    const look = async () => {
      await game.run(`(() => { document.body.replaceChildren(...['look/film-ann.png', 'look/same-ann.png', 'look/faces-ann.png', 'look/things-hall-1.png', 'out/item-key.webp'].map((name) => {
        const image = new Image(); image.src = made[name]; image.style = 'display: block; width: 50%'; return image; })); })()`);
      await game.shot(`${folder}/art.png`);
    };
    await look();
    // Nothing is wrong with the outlines, so there is nothing to say.
    assert.deepEqual(JSON.parse(await game.run('made.notes')), []);
    // Between the legs of somebody who walks one sees through, and the coat is whole.
    const seen = await game.run(`(async () => {
      const { film } = JSON.parse(made.cut).films.ann[0];
      const { at, foot } = film.shots.find(({ shot }) => shot.name === 'walk-1');
      const image = new Image();
      image.src = made['out/film-ann-1.webp'];
      await image.decode();
      const canvas = document.createElement('canvas');
      [canvas.width, canvas.height] = [image.width, image.height];
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      const alpha = (up) => ctx.getImageData(at[0] + foot[0], at[1] + foot[1] - up * film.scale, 1, 1).data[3];
      return [alpha(20), alpha(200)];
    })()`);
    assert.deepEqual(seen, [0, 255]);
    const shadow = await game.run(`(async () => {
      const at = async (from) => {
        const image = new Image();
        image.src = from;
        await image.decode();
        const canvas = document.createElement('canvas');
        [canvas.width, canvas.height] = [image.width, image.height];
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0);
        return [...ctx.getImageData(...shadowAt, 1, 1).data];
      };
      return [await at(given['film-ann-1']), await at(made['out/film-ann-1.webp'])];
    })()`);
    assert.ok(shadow[0][0] < 175, `there is no shadow in the painting: ${shadow[0]}`);
    assert.equal(shadow[1][3], 0, 'the shadow under the feet came along');
    // Whoever paints one of the positions without that detail, or with another one, is told about it.
    await game.run(`(async () => {
      const image = new Image();
      image.src = given['film-ann-1'];
      await image.decode();
      const canvas = document.createElement('canvas');
      [canvas.width, canvas.height] = [image.width, image.height];
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      const pocket = await pointsOn('ann', 'ann-1', 'body', 34, -92);
      window.colours = pocket.map(([x, y]) => [...ctx.getImageData(x, y, 1, 1).data]);
      const beside = await pointsOn('ann', 'ann-1', 'body', 34, -55);
      const [[x, y], [bx, by]] = [pocket[2], beside[2]];
      ctx.drawImage(canvas, bx - 16, by - 16, 32, 32, x - 16, y - 16, 32, 32);
      const [sx, sy] = (await pointsOn('ann', 'ann-1', 'near-shin', 0, 40))[3];
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx - 9, sy - 9, 18, 18);
      given['film-ann-1'] = canvas.toDataURL('image/webp', 0.95);
      window.made = await cut();
    })()`);
    for (const [r, g, b] of await game.run('colours'))
      assert.ok(r > 130 && g > 170 && b < 110, `the yellow pocket is ${[r, g, b]} in one of the positions`);
    const told = JSON.parse(await game.run('made.notes'));
    assert.match(told.join('; '), /ann walk-2: the others have something that is not on body here/);
    assert.match(told.join('; '), /ann walk-3: something is on near-shin that the others do not have/);
    assert.equal(told.length, 2, told.join('; '));
    await look();
  },
  async 'a long nose is cut off only where there is no room for it'(game) {
    const seen = await game.run(`(async () => {
      const { dressed, stamp } = await import('/view/plain.ts');
      const nose = (room) => {
        const box = { w: 20, h: 20, joint: [10, 20] };
        const body = { tall: 20, moves: {}, bones: [{ id: 'head', at: [0, 0], box, shows: ['plain'], room }] };
        const puppet = dressed(body, (ctx, { box }) => ctx.fillRect(0, box.h / 2 - 2, box.w + 8, 4));
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        stamp(ctx, puppet, {}, 50, 60);
        return [45, 57, 64, 70].map((x) => ctx.getImageData(x, 50, 1, 1).data[3]);
      };
      return [nose(undefined), nose(10)];
    })()`);
    assert.deepEqual(seen, [
      [255, 255, 0, 0],
      [255, 255, 255, 0],
    ]);
  },
  async 'a coat keeps its colour, and its collar does not nod with the head'(game) {
    const seen = await game.run(`(async () => {
      const { dressed, stamp } = await import('/view/plain.ts');
      const { canvasOf } = await import('/tools/art/paint-over.ts');
      const { evened, stuffsOf } = await import('/tools/art/even.ts');
      const { inTwo } = await import('/tools/art/heads.ts');
      const bones = [
        { id: 'head', at: [0, -120], box: { w: 60, h: 80, joint: [30, 80] }, shows: ['plain'] },
        { id: 'body', at: [0, 0], box: { w: 80, h: 120, joint: [40, 120] }, shows: ['plain'] },
      ];
      const doll = dressed({ tall: 200, moves: { rest: { ms: 1000, frames: [[0, {}]] } }, bones }, (ctx, { id, box }) => {
        ctx.fillStyle = id === 'head' ? '#e0a880' : '#3c5a8c';
        ctx.fillRect(0, 0, box.w, box.h);
      });
      const shot = { name: 'rest', move: 'rest', at: 0 };
      // The painter lets the collar stand higher than it was drawn, and puts a brass button on the coat.
      const painted = (coat) => ({
        source: canvasOf(240, 440, (ctx) => {
          stamp(ctx, doll, {}, 120, 420, 2);
          ctx.fillStyle = coat;
          ctx.fillRect(40, 180, 160, 240);
          ctx.fillRect(60, 166, 120, 16);
          ctx.fillStyle = '#d0a030';
          ctx.fillRect(110, 300, 16, 16);
        }),
        joint: [120, 420],
        density: 2,
      });
      const [first, bright] = [painted('#3c5a8c'), painted('#2a5cc0')];
      const at = (canvas, x, y) => [...canvas.getContext('2d').getImageData(x, y, 1, 1).data];
      const { canvas } = evened(doll, shot, bright, stuffsOf(doll, shot, first));
      const { head, body } = inTwo(doll, shot, first);
      return {
        coat: at(canvas, 70, 340),
        button: at(canvas, 118, 308),
        skin: at(canvas, 120, 80),
        collar: at(body, 120, 172),
        chin: at(body, 120, 150),
        face: at(head.source, 120, 150),
        // Under the collar the head goes on in its own colour.
        neck: at(head.source, 120, 168),
      };
    })()`);
    const near = (is, wanted) => is.every((one, i) => Math.abs(one - wanted[i]) < 26);
    assert.ok(near(seen.coat, [0x3c, 0x5a, 0x8c, 255]), `the coat is ${seen.coat}`);
    assert.ok(near(seen.button, [0xd0, 0xa0, 0x30, 255]), `the button is ${seen.button}`);
    assert.ok(near(seen.skin, [0xe0, 0xa8, 0x80, 255]), `the skin is ${seen.skin}`);
    assert.ok(near(seen.collar, [0x3c, 0x5a, 0x8c, 255]), `the collar is ${seen.collar}`);
    assert.equal(seen.chin[3], 0, 'the chin stayed on the body');
    assert.ok(near(seen.face, [0xe0, 0xa8, 0x80, 255]), `the face is ${seen.face}`);
    assert.ok(near(seen.neck, [0xe0, 0xa8, 0x80, 255]), `under the collar is ${seen.neck}`);
  },
  async 'a shining forehead stays on the head, and one sees through under an arm'(game) {
    const seen = await game.run(`(async () => {
      const { canvasOf, cutOut } = await import('/tools/art/paint-over.ts');
      const PAPER = '#e8e2d0';
      const disc = (ctx, colour, x, y, r) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
      const painting = canvasOf(320, 320, (ctx) => {
        ctx.fillStyle = PAPER;
        ctx.fillRect(0, 0, 320, 320);
        disc(ctx, '#30241c', 160, 160, 105);
        disc(ctx, '#c98a5c', 160, 160, 100);
        disc(ctx, PAPER, 160, 110, 24);
        disc(ctx, PAPER, 160, 215, 24);
        // The outline has a gap of three pixels above, and there is a narrow way to what is under the arm.
        ctx.fillStyle = PAPER;
        ctx.fillRect(158, 50, 3, 40);
        ctx.fillRect(158, 230, 3, 40);
      });
      const mask = canvasOf(320, 320, (ctx) => {
        disc(ctx, '#000', 160, 160, 105);
        ctx.globalCompositeOperation = 'destination-out';
        disc(ctx, '#000', 160, 215, 24);
      });
      const { canvas } = cutOut(painting, mask, { x: 0, y: 0, w: 320, h: 320 });
      const alpha = (x, y) => canvas.getContext('2d').getImageData(x, y, 1, 1).data[3];
      return [alpha(160, 110), alpha(160, 215), alpha(100, 160), alpha(20, 20)];
    })()`);
    assert.deepEqual(seen, [255, 0, 255, 0]);
  },
};
const bodyChecks = (folder) => ({
  async 'every body is drawn in every move, from every side'(game) {
    // One picture of each move, a little into it: nobody is empty, and nobody has lost most of themselves.
    const found = await game.run(`(() => {
      const canvas = document.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      const high = 120;
      return [...puppets].flatMap(([name, puppet]) => [['', puppet], ...Object.entries(puppet.sides ?? {})].flatMap(([side, one]) => {
        const inkOf = (pose) => {
          ctx.clearRect(0, 0, 600, 400);
          stamp(ctx, one, pose, 300, 300, high / one.tall);
          const { data } = ctx.getImageData(0, 0, 600, 400);
          let ink = 0;
          for (let i = 3; i < data.length; i += 4) if (data[i] > 128) ink++;
          return ink;
        };
        const still = inkOf({});
        return Object.entries(one.moves).map(([move, of]) => [name + ' ' + side + ' ' + move, inkOf(poseAt(of, of.ms * 0.4)) / still]);
      }));
    })()`);
    assert.ok(found.length > 150, `only ${found.length} moves`);
    assert.deepEqual(
      found.filter(([, share]) => !(share > 0.5 && share < 1.7)),
      [],
    );
    await game.shot(`${folder}/bodies.png`);
  },
});

const bareChecks = {
  async 'a game that uses nothing extra shows nothing extra'(game) {
    // What the player sees and can reach with the keyboard, by its class.
    const seen = () =>
      game.run(`[...document.querySelectorAll('.stage button, .stage input, .goal, .verb-bar, .container-box, .item')]
        .filter((e) => e.checkVisibility()).map((e) => e.className || e.type).sort()`);
    assert.deepEqual(await seen(), ['hud-button hud-reveal', 'hud-button hud-settings']);
    await game.tap('[data-id="lamp"]', 'right');
    await game.sleep(100);
    assert.deepEqual([await game.run('running.busy'), (await game.state()).flags.lit], [false, false]);
    assert.equal(await game.run('document.querySelector(".verb-menu").hidden'), true);
    await game.press('j');
    assert.equal(await game.run('!!document.querySelector(".panel")'), false);
    await game.tap('[data-id="lamp"]');
    await game.until(`!running.busy && ${text} === "That is better."`);
    await game.press('Escape');
    const names = await game.run(
      '[...document.querySelectorAll(".settings b, .settings legend")].map((e) => e.textContent)',
    );
    assert.deepEqual(names, [
      'Text size',
      'Text goes on by itself',
      'It stays',
      'Dark behind text',
      'Still picture',
      'Normal cursor',
    ]);
    assert.equal(await game.run('document.querySelectorAll(".slider").length'), 0);
    await game.shot(`${folder}/bare-settings.png`);
  },
};
const starterChecks = {
  async 'what has no picture is drawn by the engine'(game) {
    const drafts = () => game.run('[...running.drafts].sort()');
    await game.until('running.drafts.has("figure baker")');
    assert.deepEqual(await drafts(), ['figure baker', 'figure hero', 'place square']);
    const shows = () => game.run('running.picture.current.key');
    const before = await shows();
    await game.tap('[data-id="horseshoe"]');
    await game.until('running.state.items.includes("horseshoe") && !running.busy');
    assert.notEqual(await shows(), before, 'the horseshoe is still over the door');
    assert.ok((await drafts()).includes('thing horseshoe'));
    assert.match(await game.run('document.querySelector(".item img").src'), /^data:image\/svg/);
    await game.shot(`${folder}/starter.png`);
    // Whoever makes the game sees what is still missing.
    await game.press('F2');
    assert.match(
      await game.run('[...document.querySelectorAll(".maker details")].map((e) => e.textContent).join()'),
      /Without a picture.*figure baker/,
    );
  },
  async 'somebody who joins the others is seen at once, and whoever is in front is clicked'(game) {
    await game.until('running.drafts.has("figure baker")');
    await game.run(`(async () => {
      const { presentation: show } = await import('/starter/src/show/presentation.ts');
      const { game: def } = await import('/starter/src/game/game.ts');
      const { cast } = show;
      show.colours = { stranger: { coat: '#1030f0' } };
      show.cast = running.show.cast = (state, from) => [...cast(state, from),
        ...(state.had.includes('horseshoe') ? [{ id: 'stranger', x: 740, y: 990 }] : [])];
      // The one behind comes later in the list, and is nevertheless covered by the one in front.
      const about = (id, label) => ({ id, view: 'square', on: id, label, kind: 'look',
        area: { x: -90, y: -400, w: 180, h: 400 }, click: (turn) => turn.say('It is the ' + label + '.') });
      def.hotspots = def.hotspots.filter((h) => h.id !== 'baker');
      def.hotspots.push({ ...about('stranger', 'stranger'), when: (s) => s.had.includes('horseshoe') }, about('baker', 'baker'));
    })()`);
    await game.tap('[data-id="horseshoe"]');
    await game.until('running.state.items.includes("horseshoe") && !running.busy');
    assert.equal(await game.run('running.picture.figures.has("stranger")'), true, 'nobody has come');
    assert.deepEqual(
      await game.run(
        '[...document.querySelectorAll(".hotspots [data-id]")].slice(0, 2).map((e) => e.dataset.id)',
      ),
      ['baker', 'stranger'],
    );
    const blue = await game.run(`(() => {
      const { source } = running.puppets.stranger.parts.find(({ id }) => id === 'body').drawings.rest ?? Object.values(running.puppets.stranger.parts.find(({ id }) => id === 'body').drawings)[0];
      return [...source.getContext('2d').getImageData(source.width / 2, source.height / 2, 1, 1).data]; })()`);
    assert.ok(blue[2] > 150 && blue[0] < 60, `the coat is ${blue}`);
    await game.shot(`${folder}/joined.png`);
  },
  async 'what somebody wears is seen on a figure that the engine has drawn'(game) {
    await game.until('running.drafts.has("figure baker")');
    const worn = () => game.run('[...document.querySelectorAll(".hotspots .part")].map((e) => e.dataset.id)');
    assert.deepEqual(await worn(), []);
    await game.run(`(async () => {
      const { game: def } = await import('/starter/src/game/game.ts');
      def.hotspots.push({ id: 'scarf', view: 'square', on: 'baker', label: 'Scarf', kind: 'look',
        when: (s) => s.had.includes('horseshoe'), area: { x: -50, y: -270, w: 100, h: 60 }, click: (turn) => turn.say('Red.') });
    })()`);
    await game.tap('[data-id="horseshoe"]');
    await game.until('running.state.items.includes("horseshoe") && !running.busy');
    assert.deepEqual(await worn(), ['scarf']);
    const stroke = 'getComputedStyle(document.querySelector("[data-id=scarf]")).stroke';
    assert.notEqual(await game.run(stroke), 'rgba(0, 0, 0, 0)', 'the scarf is not seen');
    await game.shot(`${folder}/worn.png`);
  },
};

const things = workshopChecks(folder);
const places = worldChecks(folder);
const stage = { ...theatreChecks(folder), ...handsChecks(folder) };
const attic = atticChecks(folder);
const harbour = harbourChecks(folder);
const edges = edgeChecks();
Object.assign(
  checks,
  yardChecks,
  things,
  places,
  stage,
  attic,
  harbour,
  edges,
  recordChecks,
  artChecks,
  bareChecks,
  bodyChecks(folder),
  starterChecks,
);

const settings = (values) => ({ 'test-room.settings': values });
/** The guard has been paid and the door can be opened. */
const paid = {
  'test-room.save.auto': {
    game: 'test-room',
    version: 2,
    state: {
      view: 'room',
      variant: 'day',
      flags: { chest: 'open', coin: 'given', lamp: true, met: true, free: false },
      items: [],
      talk: null,
      counts: {},
      hints: {},
    },
  },
};
const windows = {
  ...atticWindows,
  ...edgeWindows,
  ...harbourWindows,
  ...theatreWindows,
  ...handsWindows,
  'text goes on without a click': { stored: paid },
  'text waits if the player wants that': {
    width: 1200,
    height: 900,
    stored: { ...paid, ...settings({ autoText: false }) },
  },
  'hurried clicks skip no text': { stored: paid },
  'what happens does not look like a reply': { stored: paid },
  'a small window with the largest text': { width: 1024, height: 576, stored: settings({ textSize: 1.5 }) },
  'a still picture has the same things in it': { stored: { 'test-world.settings': { stillCamera: true } } },
  'nobody slides about in a still picture': { stored: { 'test-yard.settings': { stillCamera: true } } },
  'the yard in a small window with the largest text': {
    width: 1024,
    height: 576,
    stored: { 'test-yard.settings': { textSize: 1.5 } },
  },
};

const server = process.argv[3]
  ? undefined
  : await createServer({ root, logLevel: 'error', server: { port: 0 } });
await server?.listen();
const url = process.argv[3] ?? new URL('tests/room/index.html', server.resolvedUrls.local[0]).href;
const pageOf = (name) => {
  if (name in edges) return new URL(edgePages[name] ?? 'theatre.html', url).href;
  if (name in things) return new URL(`workshop.html${workshopPages[name] ?? ''}`, url).href;
  if (name in stage) return new URL(`theatre.html${theatrePages[name] ?? ''}`, url).href;
  if (name in places) return new URL(`world.html${worldPages[name] ?? ''}`, url).href;
  if (name in attic) return new URL(`attic.html${atticPages[name] ?? ''}`, url).href;
  if (name in harbour) return new URL(`harbour.html${harbourPages[name] ?? ''}`, url).href;
  if (name in artChecks) return new URL('../../tools/art/index.html?plan=/tests/room/art-plan.ts', url).href;
  if (name in recordChecks) return new URL('?record', url).href;
  if (name.startsWith('every body is drawn')) return new URL('bodies.html', url).href;
  if (name in bareChecks) return new URL('bare.html', url).href;
  if (name in starterChecks) return new URL('../../starter/index.html', url).href;
  if (name.startsWith('somebody who is drawn whole')) return new URL('yard.html?film', url).href;
  return name in yardChecks ? new URL('yard.html', url).href : url;
};

const words = process.env.CHECKS?.split(',') ?? [''];
const wanted = Object.entries(checks).filter(([name]) => words.some((w) => name.includes(w)));
/** All at the same time, unless `AT_ONCE` says how many. A computer without a graphics card needs a small number. */
const atOnce = Math.max(Number(process.env.AT_ONCE) || wanted.length, 1);
let next = 0;
const worker = async () => {
  while (next < wanted.length) {
    const i = next++;
    // As they are done, so that a long run tells at once what has gone wrong.
    console.log(await runCheck(wanted[i], i));
  }
};
const runCheck = async ([name, check], i) => {
  const game = await openGame(pageOf(name), windows[name] ?? {});
  try {
    if (name.startsWith('every body is drawn')) await game.until('!!document.body.dataset.ready', 30_000);
    else if (name in artChecks) await game.until('document.title === "ready"', 30_000);
    else if (pageOf(name).includes('?begin=')) await game.until('!!window.running?.started && !running.busy');
    else {
      await game.until('!!document.querySelector(".title-screen .main:not(:disabled)")');
      await game.begin();
      await game.settle();
    }
    await check(game);
    assert.deepEqual(game.problems, []);
    return `ok      ${name}`;
  } catch (error) {
    await game.shot(`${folder}/engine-failed-${i}.png`).catch(() => {});
    process.exitCode = 1;
    return `FAILED  ${name}\n${error.stack}\n${game.heard.slice(-5).join('\n')}`;
  } finally {
    await game.close();
  }
};
await Promise.all(Array.from({ length: Math.min(atOnce, wanted.length) }, worker));
await server?.close();
