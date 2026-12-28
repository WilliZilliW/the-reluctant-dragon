import assert from 'node:assert/strict';

/** Checks of the test harbour: what one knows and does not carry, and the puzzles that are made of it. */
const spot = (id) => `.hotspots [data-id="${id}"]`;
const line = 'document.querySelector(".captions .line .text").textContent';
const word = (id) => `.bank [data-word="${id}"]`;
const gap = (id) => `.gap[data-gap="${id}"]`;
const note = (id) => `.notebook [data-note="${id}"]`;
const chip = (kind, id) => `.topics [data-topic="${kind}:${id}"]`;
const same = (value) => JSON.stringify(value);
const says = (game, words) => game.until(`${line}.startsWith(${same(words)}) && !running.busy`);
const texts = (game, selector) =>
  game.run(`[...document.querySelectorAll(${same(selector)})].map((e) => e.textContent)`);
const known = (game, notes) => game.until(`JSON.stringify(running.state.notes) === ${same(same(notes))}`);
const stands = (game, id, value) =>
  game.until(`JSON.stringify(running.state.puzzles.${id}?.at) === ${same(same(value))}`);
const done = (id) => `running.state.puzzles.${id}?.done === true && !running.busy`;
/** The puzzle is open. It comes in from above, and stands still in the end. */
const opens = async (game, id) => {
  await game.tap(spot(id));
  await game.until(`running.state.puzzle === ${same(id)} && !running.busy`);
  await game.until('document.querySelector(".puzzle-board").getAnimations().length === 0');
};
/** Goes on in a state of the game that is a little different, as the panel for makers does. */
const begin = async (game, changes) => {
  await game.run(`running.jump({ ...running.state, ...${same(changes)} })`);
  await game.until('!running.busy');
};
/** A hurried click on an answer does nothing, so nobody hurries here. */
const answer = async (game, text) => {
  await game.until('!running.busy');
  await game.sleep(400);
  await game.run(`(() => { for (const e of document.querySelectorAll('.asked')) e.classList.remove('asked');
    const all = [...document.querySelectorAll('.options button')];
    (all.find((e) => e.textContent === ${same(text)}) ?? all[99]).classList.add('asked'); })()`);
  await game.tap('.options .asked');
};
const pick = async (game, selector) => {
  await game.until('!running.busy');
  await game.sleep(400);
  await game.tap(selector);
};
const tooSmall = (game, inside) =>
  game.run(`[...document.querySelectorAll('${inside} :is(button, input, summary):not([hidden])')].flatMap((e) => {
    const b = e.getBoundingClientRect();
    return b.width > 0 && Math.min(b.width, b.height) < 43.5
      ? [e.className + ' ' + e.textContent + ' ' + Math.round(b.width) + 'x' + Math.round(b.height)] : []; })`);

const LIGHT = { notes: ['mara', 'odd', 'pilot', 'lamp', 'rope'] };

export const harbourPages = {
  'what has been said stays in sight in a column': '?column',
  'a game without words asks with pictures': '?wordless',
  'a word is understood in the language of the player': '?tongues',
};
export const harbourWindows = {
  'everything that is known is large enough in the smallest window': { width: 1024, height: 576 },
  'gaps are filled with a finger': { touch: true, width: 1280, height: 720 },
};

export const harbourChecks = (folder) => ({
  async 'how hard it is, is chosen before a new game'(game) {
    assert.equal((await game.state()).level, 'usual');
    assert.deepEqual((await game.state()).notes, []);
    // Nobody wonders about a notebook in which nothing stands.
    assert.equal(await game.run('document.querySelector(".hud-notes").hidden'), true);
    await game.reload();
    await game.until('!!document.querySelector(".title-screen .main:not(:disabled)")');
    assert.deepEqual(await texts(game, '.levels b, .levels label > span'), [
      'As it isAll there is to find out.',
      'LightSomebody has already found out a part of it.',
    ]);
    await game.shot(`${folder}/harbour-title.png`);
    await game.tap('.levels [value="light"]');
    await game.tap('.start .main:last-of-type');
    await game.tap('.start .main:last-of-type');
    await game.until('running.state.level === "light" && !running.busy');
    await known(game, ['mara', 'odd', 'pilot']);
    assert.match(await game.run('document.querySelector(".notice").textContent'), /Mara, Odd, the pilot/);
    assert.equal(await game.run('document.querySelector(".hud-notes").classList.contains("new")'), true);
  },
  async 'people are asked about what is known and shown what is carried'(game) {
    await game.tap(spot('boots'));
    await game.settle();
    await game.tap(spot('mara'));
    await says(game, 'Yes?');
    assert.deepEqual(await texts(game, '.topic-ask .chip'), ['wet boots', 'Mara']);
    assert.deepEqual(await texts(game, '.topic-present .chip'), ['coin']);
    await answer(game, 'Who works here?');
    await known(game, ['wet', 'mara', 'odd']);
    await game.shot(`${folder}/harbour-ask.png`);
    // It is asked, and looks asked.
    await pick(game, chip('ask', 'mara'));
    await says(game, 'I know nothing about that.');
    assert.equal(
      await game.run(`document.querySelector('${chip('ask', 'mara')}').classList.contains('tried')`),
      true,
    );
    await pick(game, chip('ask', 'odd'));
    await says(game, 'Odd? He was here with me.');
    // What can be asked once is gone.
    assert.deepEqual(await texts(game, '.topic-ask .chip'), ['wet boots', 'Mara']);
    await pick(game, chip('ask', 'wet'));
    await says(game, 'Boots? What boots?');
    assert.deepEqual(await texts(game, '.options button'), ['Never mind.']);
    assert.equal(await game.run('document.querySelectorAll(".topics details").length'), 0);
    await answer(game, 'Never mind.');
    await says(game, 'Yes?');
    // The player folds them away, and they stay so.
    await pick(game, '.topic-ask summary');
    await pick(game, chip('present', 'coin'));
    await game.until('running.state.talk === null && !running.busy');
    assert.deepEqual((await game.state()).items, []);
    await game.tap(spot('mara'));
    await says(game, 'Yes?');
    assert.equal(await game.run('document.querySelector(".topic-ask").open'), false);
    assert.equal(await game.run('document.querySelector(".topic-present")'), null);
  },
  async 'with the keyboard the subjects are gone through one after another'(game) {
    await begin(game, LIGHT);
    await game.tap(spot('mara'));
    await says(game, 'Yes?');
    await game.sleep(400);
    await game.press('Tab', 4);
    assert.equal(await game.run('document.activeElement.dataset.topic'), 'ask:mara');
    await game.press('Enter');
    await says(game, 'I know nothing about that.');
    // It goes on from there.
    assert.equal(await game.run('document.activeElement.dataset.topic'), 'ask:mara');
    await game.press('Tab');
    await game.sleep(400);
    await game.press('Enter');
    await says(game, 'Odd? He was here with me.');
  },
  async 'something follows from two notes in the notebook'(game) {
    await begin(game, { notes: ['wet', 'tide', 'mara', 'lamp'] });
    await game.press('n');
    await game.until('!!document.querySelector(".notebook")');
    // Words that only fill gaps are not in it.
    assert.deepEqual(await texts(game, '.notebook .note b'), ['Mara', 'wet boots', 'high water']);
    assert.deepEqual(await texts(game, '.notebook h3'), ['People']);
    await game.tap(note('wet'));
    assert.match(
      await game.run('document.querySelector(".follows").textContent'),
      /^wet boots, and what else/,
    );
    assert.equal(
      await game.run(`document.querySelector('${note('wet')}').getAttribute('aria-pressed')`),
      'true',
    );
    await game.tap(note('mara'));
    assert.equal(
      await game.run('document.querySelector(".follows").textContent'),
      'One has nothing to do with the other.',
    );
    // One is dragged on the other. What follows stands there at once, and the notebook stays.
    await game.drag(note('wet'), note('tide'));
    await known(game, ['wet', 'tide', 'mara', 'lamp', 'boat']);
    assert.match(
      await game.run('document.querySelector(".follows").textContent'),
      /^Wet boots, and the steps/,
    );
    assert.equal(
      await game.run(`document.querySelector('${note('boat')}').classList.contains('fresh')`),
      true,
    );
    await game.shot(`${folder}/harbour-notebook.png`);
    await game.press('Escape');
    await game.until('!document.querySelector(".notebook") && !running.busy');
    assert.equal(await game.run('document.querySelector(".hud-notes").classList.contains("new")'), false);
    // It has been saved.
    await game.reload();
    await game.tap('.start .main');
    await known(game, ['wet', 'tide', 'mara', 'lamp', 'boat']);
  },
  async 'signs are guessed at, and known when they stand where they belong'(game) {
    await game.tap(spot('wall'));
    await game.settle();
    const signs = '.captions .text .sign';
    assert.equal(await game.run(`document.querySelectorAll('${signs}').length`), 3);
    assert.equal(await game.run(line), 'It says:  . And below it: .');
    assert.equal(
      await game.run(`document.querySelector('${signs}').getAttribute('aria-label')`),
      'two long strokes',
    );
    await game.tap('.hud-notes');
    await game.tap('.sign-card[data-sign="sea"] input');
    await game.type('water');
    await game.press('Enter');
    await game.until('running.state.signs.sea.guess === "water"');
    await game.shot(`${folder}/harbour-signs.png`);
    await game.press('Escape');
    await game.until('!document.querySelector(".notebook")');
    // The guess stands below it everywhere.
    await game.tap(spot('wall'));
    await game.settle();
    assert.equal(await game.run(`document.querySelector('${signs} small').textContent`), 'water');
    assert.match(
      await game.run(`document.querySelector('${signs}').getAttribute('aria-label')`),
      /perhaps “water”/,
    );
    await opens(game, 'signs');
    for (const id of ['sea', 'door', 'sun']) {
      await game.tap(word(id));
      await game.tap(gap(id));
    }
    await game.until(done('signs'));
    await game.settle();
    await game.tap(spot('wall'));
    await game.settle();
    assert.deepEqual(await texts(game, `${signs}.known small`), ['sea', 'door', 'sun']);
    await game.shot(`${folder}/harbour-signs-known.png`);
  },
  async 'a story is told with what is known'(game) {
    await begin(game, { notes: ['mara', 'odd', 'wet'] });
    await opens(game, 'report');
    // Only what belongs into one of the gaps.
    assert.deepEqual(await texts(game, '.bank .word'), ['Mara', 'Odd']);
    // First the word and then the gap, or the other way round.
    await game.tap(word('mara'));
    assert.deepEqual(
      await game.run('[...document.querySelectorAll(".gap.open")].map((e) => e.dataset.gap)'),
      ['who', 'witness', 'other'],
    );
    // A gap for something else does not take it.
    await game.tap(gap('what'));
    await game.tap(gap('who'));
    await stands(game, 'report', { who: 'mara' });
    // What is asked for does not lie over the word that has just come there.
    await game.until('!document.querySelector(".cursor .label")?.textContent');
    await game.tap(gap('witness'));
    await game.tap(word('odd'));
    await stands(game, 'report', { who: 'mara', witness: 'odd' });
    // Out again: with the button, with the right button, and by dragging.
    await game.tap(gap('who'));
    await game.shot(`${folder}/harbour-gap.png`);
    await game.tap('.puzzle .out');
    await stands(game, 'report', { witness: 'odd' });
    await game.tap(gap('witness'), 'right');
    await stands(game, 'report', {});
    await game.drag(word('odd'), gap('who'));
    await stands(game, 'report', { who: 'odd' });
    await game.drag(gap('who'), gap('other'));
    await stands(game, 'report', { other: 'odd' });
    await game.drag(gap('other'), [960, 300]);
    await stands(game, 'report', {});
    // Escape puts the word down first, and then the paper.
    await game.tap(word('odd'));
    await game.press('Escape');
    assert.equal((await game.state()).puzzle, 'report');
    await game.press('Escape');
    await game.until('running.state.puzzle === null && !running.busy');
  },
  async 'a story that is wrong is told to be so, without telling where'(game) {
    await begin(game, LIGHT);
    await opens(game, 'report');
    const fill = async (all) => {
      for (const [id, one] of Object.entries(all)) {
        await game.tap(word(one));
        await game.tap(gap(id));
      }
    };
    const status = 'document.querySelector(".gaps .status").textContent';
    await fill({ who: 'mara', what: 'rope', witness: 'pilot' });
    assert.equal(await game.run(status), '');
    await fill({ other: 'pilot' });
    await game.until(`${status} === 'Something in it is not right yet.'`);
    await fill({ witness: 'mara', other: 'odd' });
    await game.until(`${status} === 'No more than 2 of them are wrong.'`);
    assert.equal(await game.run('document.querySelector(".puzzle .pass").hidden'), true);
    await game.shot(`${folder}/harbour-story.png`);
    await fill({ who: 'pilot', what: 'lamp' });
    await game.until(done('report'));
    await says(game, 'So that is how it was.');
  },
  async 'names are told to be right two at a time'(game) {
    await begin(game, LIGHT);
    await opens(game, 'crew');
    await game.tap(word('pilot'));
    await game.tap(gap('hat'));
    await stands(game, 'crew', { hat: 'pilot' });
    assert.equal(await game.run('document.querySelectorAll(".gap.right").length'), 0);
    await game.tap(word('mara'));
    await game.tap(gap('oars'));
    await game.until('document.querySelectorAll(".gap.right").length === 2');
    await game.shot(`${folder}/harbour-names.png`);
    // Nobody can take them away again.
    await game.tap(gap('hat'), 'right');
    await stands(game, 'crew', { hat: 'pilot', oars: 'mara' });
    await game.tap(word('odd'));
    await game.tap(gap('net'));
    await game.until(done('crew'));
  },
  async 'gaps are filled with the keyboard'(game) {
    await begin(game, LIGHT);
    await opens(game, 'crew');
    const on = 'JSON.stringify(document.activeElement.dataset)';
    await game.press('Tab');
    await game.run(`document.querySelector('${gap('hat')}').focus()`);
    await game.press('Enter');
    // From the gap to the words, and from the word to the next gap.
    assert.equal(await game.run(on), same({ word: 'mara' }));
    await game.press('Tab', 2);
    await game.press('Enter');
    await stands(game, 'crew', { hat: 'pilot' });
    assert.equal(await game.run(on), same({ gap: 'oars' }));
    await game.press('Enter');
    await game.press('Tab');
    await game.press('Enter');
    await stands(game, 'crew', { hat: 'pilot', oars: 'odd' });
    await game.run(`document.querySelector('${gap('oars')}').focus()`);
    await game.press('Backspace');
    await stands(game, 'crew', { hat: 'pilot' });
  },
  async 'gaps are filled with a finger'(game) {
    await begin(game, LIGHT);
    await game.touch(spot('crew'));
    await game.touch(spot('crew'));
    await game.until('running.state.puzzle === "crew" && !running.busy');
    await game.until('document.querySelector(".puzzle-board").getAnimations().length === 0');
    await game.touch(word('pilot'));
    await game.touch(gap('hat'));
    await stands(game, 'crew', { hat: 'pilot' });
    await game.slide([word('mara'), gap('oars')]);
    await stands(game, 'crew', { hat: 'pilot', oars: 'mara' });
  },
  async 'a tune is played, seen and written down'(game) {
    await opens(game, 'bells');
    const key = (id) => `.key[data-key="${id}"]`;
    const played = () => texts(game, '.played > *');
    await game.tap(key('low'));
    assert.equal(await game.run(`document.querySelector('${key('low')}').classList.contains('lit')`), true);
    await game.press('2');
    await stands(game, 'bells', ['low', 'middle']);
    assert.deepEqual(await played(), ['low bell', 'middle bell']);
    await game.shot(`${folder}/harbour-bells.png`);
    // Another tune leads elsewhere.
    await game.tap(key('high'));
    await says(game, 'Somebody far away answers');
    await stands(game, 'bells', []);
    await game.press('1');
    await game.tap('.puzzle .anew');
    await stands(game, 'bells', []);
    // A wrong one is told when it is long enough, and stays in sight for a moment.
    for (let i = 0; i < 4; i++) await game.press('1');
    await says(game, 'Nothing answers.');
    await game.until('document.querySelectorAll(".played > *").length === 0');
    // It is played once more for whoever wants to hear it.
    await game.run(`window.lit = []; new MutationObserver((all) => { for (const { target } of all)
      if (target.classList.contains('lit') && lit.at(-1) !== target.dataset.key) lit.push(target.dataset.key); })
      .observe(document.querySelector('.puzzle .keys'), { subtree: true, attributes: true })`);
    await game.tap('.puzzle .again');
    await game.until('JSON.stringify(lit) === \'["high","low","middle"]\'');
    for (const id of ['high', 'low', 'low', 'middle']) await game.tap(key(id));
    await game.until(done('bells'));
  },
  async 'names are looked up in a register'(game) {
    await begin(game, { notes: ['mara', 'odd'] });
    await opens(game, 'register');
    // The place to write in is ready at once.
    await game.type('the Pilot');
    await game.press('Enter');
    await says(game, 'Pilot. Signed for one lamp.');
    await known(game, ['mara', 'odd', 'lamp']);
    assert.equal(await game.run('document.querySelector(".puzzle .letters").value'), '');
    await game.type('spoon');
    await game.press('Enter');
    await says(game, 'There is no such name in it.');
    // What is known does not have to be written.
    assert.deepEqual(await texts(game, '.finds .chip'), ['Mara', 'Odd']);
    await game.tap(word('mara'));
    await says(game, 'Mara. Owes nothing.');
    assert.equal(
      await game.run(`document.querySelector('${word('mara')}').classList.contains('tried')`),
      true,
    );
    await game.shot(`${folder}/harbour-register.png`);
    // Somebody talks to the player, and the register waits.
    await game.tap(word('odd'));
    await says(game, 'Are you a relative?');
    assert.equal(await game.run('document.querySelector(".puzzle-board").inert'), true);
    await answer(game, 'No.');
    await game.until('running.state.talk === null && !running.busy');
    assert.equal((await game.state()).puzzle, 'register');
    assert.equal(await game.run('document.querySelector(".puzzle-board").inert'), false);
    assert.equal(await game.run('document.querySelector(".puzzle .pass").hidden'), true);
  },
  async 'a word is understood in the language of the player'(game) {
    await game.press('o');
    await game.tap('[name="language"][value="fi"]');
    await game.until('running.tongue.id === "fi"');
    await game.press('Escape');
    await game.until('!running.panels.open');
    await opens(game, 'register');
    await game.type('Luotsi');
    await game.press('Enter');
    await says(game, 'Luotsi. Kuitannut');
    await game.press('Escape');
    await game.until('running.state.puzzle === null && !running.busy');
    await opens(game, 'report');
    // The gaps stand where the words of the language put them.
    assert.deepEqual(
      await game.run('[...document.querySelectorAll(".story p:first-child .gap")].map((e) => e.dataset.gap)'),
      ['what', 'who'],
    );
    // A word that is found takes the form that its gap asks for, and is called by its name among the others.
    await game.run('running.jump({ ...running.state, notes: ["pilot", "lamp"] })');
    await game.until('document.querySelectorAll(".bank .word").length === 2 && !running.busy');
    for (const [one, gap] of [
      ['pilot', 'who'],
      ['lamp', 'what'],
    ]) {
      await game.tap(`.bank [data-word="${one}"]`);
      await game.tap(`.story [data-gap="${gap}"]`);
    }
    await game.until('document.querySelectorAll(".story .gap.filled").length === 2');
    assert.equal(
      await game.run('document.querySelector(".story p:first-child").textContent'),
      'Lamppu hävisi luotsilta.',
    );
    assert.deepEqual(await texts(game, '.bank .word'), ['luotsi', 'lamppu']);
    assert.match(
      await game.run('document.querySelector(\'.story [data-gap="who"]\').getAttribute("aria-label")'),
      /luotsilta/,
    );
    await game.shot(`${folder}/harbour-forms.png`);
    // A sign that is drawn into the picture is drawn anew.
    assert.equal(await game.run('document.body.dataset.sign'), 'Satama');
  },
  async 'a witness is caught with what is known'(game) {
    await begin(game, { notes: ['mara', 'wet', 'tide'] });
    await game.tap(spot('mara'));
    await answer(game, 'What did you see last night?');
    await says(game, 'I was at home all evening.');
    await pick(game, chip('ask', 'tide'));
    await says(game, 'What does that prove?');
    await answer(game, 'And then?');
    await says(game, 'Nobody can have come here at six.');
    // In the middle of the talk the player looks into the notebook, and something follows.
    await game.press('n');
    await game.until('!!document.querySelector(".notebook")');
    await game.tap(note('wet'));
    await game.tap(note('tide'));
    await known(game, ['mara', 'wet', 'tide', 'boat']);
    await game.press('Escape');
    await game.until('!running.panels.open');
    await pick(game, chip('ask', 'boat'));
    await known(game, ['mara', 'wet', 'tide', 'boat', 'pilot']);
    await game.settle();
    // Back in the conversation from which it began.
    assert.equal((await game.state()).talk.id, 'mara');
  },
  async 'the story goes back to before a mistake'(game) {
    await game.tap(spot('jetty'));
    await game.settle();
    const { flags, notes, mark } = await game.state();
    assert.deepEqual([flags.paid, flags.falls, notes, mark], [false, 1, ['rope'], null]);
    assert.equal(await game.run(`document.querySelector('${spot('jetty')}')`), null);
  },
  async 'what has been said stays in sight in a column'(game) {
    await game.tap(spot('mara'));
    await says(game, 'Yes?');
    await answer(game, 'Who works here?');
    await known(game, ['mara', 'odd']);
    await pick(game, chip('ask', 'odd'));
    await says(game, 'Odd? He was here with me.');
    assert.deepEqual(await texts(game, '.earlier p'), ['MaraYes?', 'Who works here?', 'Odd']);
    await answer(game, 'What did you see last night?');
    await says(game, 'I was at home all evening.');
    await game.shot(`${folder}/harbour-column.png`);
    // It covers none of the buttons, and goes away with the talk.
    const boxes =
      await game.run(`(() => { const box = (s) => document.querySelector(s).getBoundingClientRect();
      return [box('.captions').bottom, box('.hud-settings').top]; })()`);
    assert.ok(boxes[0] <= boxes[1], `${boxes}`);
    await answer(game, 'That is all.');
    await game.until('running.state.talk?.id === "mara" && !running.busy');
    await answer(game, 'Goodbye.');
    await game.until('running.state.talk === null && !running.busy');
    assert.equal(await game.run('getComputedStyle(document.querySelector(".earlier")).display'), 'none');
  },
  async 'a game without words asks with pictures'(game) {
    await begin(game, LIGHT);
    await game.tap(spot('mara'));
    await game.until('document.querySelectorAll(".topics .chip").length > 0');
    assert.deepEqual(await texts(game, '.topics .chip'), ['', '', '', '']);
    assert.equal(await game.run('document.querySelector(".topics .chip img").alt'), 'Mara');
  },
  async 'everything that is known is large enough in the smallest window'(game) {
    await begin(game, { ...LIGHT, notes: [...LIGHT.notes, 'wet', 'tide'], signs: { sea: {}, door: {} } });
    await game.tap(spot('mara'));
    await says(game, 'Yes?');
    assert.deepEqual(await tooSmall(game, '.captions'), []);
    await game.shot(`${folder}/harbour-small-talk.png`);
    await game.press('n');
    await game.until('!!document.querySelector(".notebook")');
    assert.deepEqual(await tooSmall(game, '.panels'), []);
    await game.shot(`${folder}/harbour-small-notebook.png`);
    await game.press('Escape');
    await answer(game, 'Goodbye.');
    await game.until('running.state.talk === null && !running.busy');
    for (const id of ['report', 'crew', 'signs', 'bells', 'register']) {
      await opens(game, id);
      assert.deepEqual(await tooSmall(game, '.puzzle'), [], id);
      await game.shot(`${folder}/harbour-small-${id}.png`);
      await game.press('Escape');
      await game.until('running.state.puzzle === null && !running.busy');
    }
  },
});
