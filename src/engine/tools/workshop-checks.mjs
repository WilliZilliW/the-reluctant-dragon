import assert from 'node:assert/strict';

/** Checks of the test workshop: what can be done with things and places. */
const text = 'document.querySelector(".captions .line .text").textContent';
const cursor = 'document.querySelector(".cursor .label").textContent';
const held = 'running.inventory.held?.id ?? ""';
const item = (id) => `.inventory .item[data-id="${id}"]`;
const spot = (id) => `.hotspots [data-id="${id}"]`;
const inBox = (id) => `.container-box .item[data-id="${id}"]`;
const verbs = '[...document.querySelectorAll(".verb-menu button")].map((b) => b.textContent)';

const hears = async (game, words) => {
  await game.until(`!running.busy && ${text} === ${JSON.stringify(words)}`);
};
const items = async (game) => (await game.state()).items;

export const workshopChecks = (folder) => ({
  async 'the right button looks, and a menu opens where there is more to do'(game) {
    await game.tap(spot('box'), 'right');
    assert.deepEqual(await game.run(verbs), ['Look at', 'Push', 'Smell']);
    await game.shot(`${folder}/workshop-menu.png`);
    // Everything outside the menu puts it away, and nothing else happens.
    await game.tap(spot('shelf')).catch(() => {});
    await game.click(960, 100);
    assert.equal(await game.run('document.querySelector(".verb-menu").hidden'), true);
    assert.equal((await game.state()).flags.shelf, 'full');
    await game.tap(spot('box'), 'right');
    await game.tap('.verb-menu button:nth-child(1)');
    await hears(game, 'Made of oak.');
    await game.tap(spot('box'), 'right');
    await game.tap('.verb-menu button:nth-child(2)');
    await hears(game, 'The box stays.');
    // The left button does the sensible thing at once.
    await game.tap(spot('box'));
    await hears(game, 'It opens.');
    // Of a carried thing as well, and what is in the hand is put back by it.
    await game.tap(item('cup'), 'right');
    await game.tap('.verb-menu button:nth-child(3)');
    await hears(game, 'Coffee, long ago.');
    for (const where of [spot('box'), item('oil')]) {
      await game.tap(item('cup'));
      assert.equal(await game.run(held), 'cup');
      await game.tap(where, 'right');
      assert.equal(await game.run(held), '');
      assert.equal(await game.run('document.querySelector(".verb-menu").hidden'), true);
    }
    await game.tap(item('cup'));
    await game.click(960, 100, 'right');
    assert.equal(await game.run(held), '');
  },
  async 'a menu with the sensible thing first'(game) {
    await game.tap(spot('box'));
    assert.deepEqual(await game.run(verbs), ['Open', 'Look at', 'Push', 'Smell']);
    // The first one is under the cursor, so that a second click takes it.
    const [x, y] =
      await game.run(`(() => { const b = document.querySelector('${spot('box')}').getBoundingClientRect();
      return [b.x + b.width / 2, b.y + b.height / 2]; })()`);
    await game.click(x, y);
    await hears(game, 'It opens.');
    await game.tap(spot('box'));
    assert.deepEqual((await game.run(verbs))[0], 'Shut');
    // The keyboard: down twice, and a number.
    await game.press('ArrowDown', 2);
    assert.equal(await game.run('document.activeElement.textContent'), 'Push');
    await game.press('Escape');
    assert.equal(await game.run('document.querySelector(".verb-menu").hidden'), true);
    await game.tap(spot('mate'));
    await game.press('2');
    await hears(game, 'Just a mate.');
    // At the edge of the picture the whole menu is in the window.
    await game.tap(spot('mate'), 'right');
    assert.ok(
      await game.run(`(() => { const b = document.querySelector('.verb-menu .verbs').getBoundingClientRect();
        return b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight; })()`),
    );
  },
  async 'all verbs in a bar'(game) {
    const taken = 'document.querySelector(\'.verb-bar [aria-pressed="true"]\')?.textContent ?? ""';
    await game.tap('.verb-bar [data-verb="push"]');
    await game.over(spot('shelf'));
    await game.until(`${cursor} === "Push: Shelf"`);
    await game.shot(`${folder}/workshop-bar.png`);
    await game.tap(spot('shelf'));
    await hears(game, 'The shelf stays.');
    // It holds for one thing only.
    assert.equal(await game.run(taken), '');
    await game.tap('.verb-bar [data-verb="look"]');
    await game.over(item('oil'));
    await game.until(`${cursor} === "Look at: oil"`);
    await game.tap(item('oil'));
    await hears(game, 'Lamp oil.');
    await game.tap('.verb-bar [data-verb="smell"]');
    await game.tap(item('cup'));
    await hears(game, 'Coffee, long ago.');
    // One thing at a time: a verb or something in the hand.
    await game.tap('.verb-bar [data-verb="push"]');
    await game.press('Escape');
    assert.equal(await game.run(taken), '');
    await game.tap(item('cup'));
    await game.tap('.verb-bar [data-verb="push"]');
    assert.deepEqual([await game.run(held), await game.run(taken)], ['', 'Push']);
  },
  async 'things are dragged where they are used'(game) {
    await game.drag(item('oil'), spot('box'), async () => {
      assert.equal(await game.run(held), 'oil');
      await game.until(`${cursor} === "Try oil on: Box"`);
    });
    await hears(game, 'It does not go into the box.');
    assert.equal(await game.run(held), '');
    // Let go over nothing, or over something that it does not go with, it is back in the pocket.
    for (const to of [[960, 100], item('match')]) {
      await game.drag(item('oil'), to);
      await game.sleep(50);
      assert.deepEqual([await game.run(held), await game.run('running.busy')], ['', false]);
    }
    assert.deepEqual(await items(game), ['oil', 'wick', 'match', 'cup']);
    await game.drag(item('oil'), item('cup'));
    await hears(game, 'That makes a lamp.');
    assert.deepEqual(await items(game), ['match', 'lamp']);
    // A click still takes it in the hand, and a second one looks at it.
    await game.tap(item('lamp'));
    assert.equal(await game.run(held), 'lamp');
    await game.tap(item('lamp'));
    await hears(game, 'It wants a match.');
  },
  async 'more things than fit, and several of one kind'(game) {
    const seen = () =>
      game.run('[...document.querySelectorAll(".inventory .item")].map((e) => e.dataset.id)');
    const arrows = () =>
      game.run(
        '[...document.querySelectorAll(".more-items")].map((e) => !e.hidden && e.ariaDisabled !== "true")',
      );
    assert.deepEqual(await arrows(), [false, false]);
    await game.tap(spot('shelf'));
    await hears(game, 'All kinds of things.');
    // The newest ones are in sight.
    assert.deepEqual(await seen(), ['bolt', 'spring', 'cork', 'ring', 'chalk', 'coin']);
    assert.deepEqual(await arrows(), [true, false]);
    assert.equal(await game.run(`document.querySelector('${item('coin')} .count').textContent`), '3');
    assert.equal(await game.run(`document.querySelector('${item('coin')}').ariaLabel`), 'coins, 3');
    await game.shot(`${folder}/workshop-many.png`);
    await game.tap('.more-items.before');
    assert.deepEqual(await seen(), ['oil', 'wick', 'match', 'cup', 'bolt', 'spring']);
    assert.deepEqual(await arrows(), [false, true]);
    await game.wheel(item('oil'), 100);
    await game.until('document.querySelector(".inventory .item").dataset.id === "wick"');
    await game.tap('.more-items.after');
    await game.tap(item('coin'));
    await game.over(spot('mate'));
    await game.until(`${cursor} === "Give coins to: Mate"`);
    await game.tap(spot('mate'));
    await hears(game, 'Two is right.');
    assert.equal(await game.run(`document.querySelector('${item('coin')} .count')`), null);
    // The text stands above the things.
    assert.ok(
      await game.run(`document.querySelector('.captions .line').getBoundingClientRect().bottom <=
        document.querySelector('.inventory').getBoundingClientRect().top`),
    );
  },
  async 'a drawer that things are put into and taken out of'(game) {
    await game.tap(spot('drawer'));
    await game.until('!running.busy && !document.querySelector(".container-box").hidden');
    await game.over(inBox('nut'));
    await game.until(`${cursor} === "Take nut"`);
    await game.shot(`${folder}/workshop-drawer.png`);
    await game.tap(inBox('nut'));
    await game.until('!running.busy && running.state.items.includes("nut")');
    assert.equal((await game.state()).amounts.nut, 2);
    await game.over(item('cup'));
    await game.until(`${cursor} === "Put cup in: Drawer"`);
    await game.tap(item('cup'));
    await game.until('!running.busy && running.state.boxes.drawer.cup === 1');
    await game.tap(item('oil'));
    await hears(game, 'It would leak.');
    // The reply covers neither the drawer nor the pocket.
    const [box, line, pocket] =
      await game.run(`['.container-box', '.captions .line', '.inventory'].map((s) => {
      const { top, bottom } = document.querySelector(s).getBoundingClientRect(); return { top, bottom }; })`);
    assert.ok(box.bottom <= line.top && line.bottom <= pocket.top);
    // In and out by dragging.
    await game.drag(item('wick'), '.container-box');
    await game.until('!running.busy && running.state.boxes.drawer.wick === 1');
    await game.drag(inBox('cup'), '.inventory');
    await game.until('!running.busy && running.state.items.includes("cup")');
    await game.tap(inBox('note'), 'right');
    await hears(game, 'It says: put things back.');
    // It is saved while it is open.
    await game.reload();
    await game.tap('.start .main');
    await game.until('!document.querySelector(".title-screen")');
    assert.equal(await game.run('document.querySelectorAll(".container-box .item").length'), 2);
    await game.press('Escape');
    await hears(game, 'It creaks.');
    assert.equal(await game.run('document.querySelector(".container-box").hidden'), true);
    await game.tap(spot('drawer'));
    await game.until('!running.busy && !document.querySelector(".container-box").hidden');
    // A click on the picture shuts it as well.
    await game.click(960, 60);
    await hears(game, 'It creaks.');
  },
  async 'things and verbs with the keyboard alone'(game) {
    const on = async (selector) => {
      for (let i = 0; i < 40; i++) {
        if (await game.run(`document.activeElement?.matches(${JSON.stringify(selector)}) ?? false`)) return;
        await game.press('Tab');
      }
      throw new Error(`Not reached: ${selector}`);
    };
    await on(spot('box'));
    await game.press('Enter', 1, { shift: true });
    await game.press('Enter');
    await hears(game, 'Made of oak.');
    // The place is kept.
    assert.ok(await game.run(`document.activeElement.matches('${spot('box')}')`));
    await on(item('cup'));
    await game.press('Enter', 1, { shift: true });
    await game.press('3');
    await hears(game, 'Coffee, long ago.');
    assert.ok(await game.run(`document.activeElement.matches('${item('cup')}')`));
    await game.press('Enter');
    await on(item('oil'));
    await game.press('Enter');
    await hears(game, 'That makes a lamp.');
    await on(spot('drawer'));
    await game.press('Enter');
    await game.until(`document.activeElement?.closest('.container-box') !== null`);
    await game.press('Enter');
    await game.until('!running.busy && running.state.items.includes("nut")');
    assert.ok(await game.run(`document.activeElement.matches('${inBox('note')}')`));
    await game.press('Escape');
    await hears(game, 'It creaks.');
  },
});

/** The address of a check, when it is not the ordinary one. */
export const workshopPages = {
  'a menu with the sensible thing first': '?verbs=menu',
  'all verbs in a bar': '?verbs=bar',
};
