import assert from 'node:assert/strict';

/** Checks of the test theatre: words, voices, music, languages, saves, and things to read and to earn. */
const line = '.captions .line';
const text = `document.querySelector("${line} .text").textContent`;
const cursor = 'document.querySelector(".cursor .label").textContent';
const spot = (id) => `.hotspots [data-id="${id}"]`;
const label = (game, selector) =>
  game.run(`document.querySelector(${JSON.stringify(selector)}).getAttribute("aria-label")`);
const answers = (game) =>
  game.run('[...document.querySelectorAll(".options button")].map((b) => b.textContent)');
const boxOf = (game, selector) =>
  game.run(`(() => { const b = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y, w: b.width, h: b.height }; })()`);
/** The line that is on the screen, as soon as it is there. */
const says = (game, words) =>
  game.until(`!document.querySelector("${line}").hidden && ${text}.startsWith(${JSON.stringify(words)})`);
const opens = (game, selector) => game.until(`!!document.querySelector(${JSON.stringify(selector)})`);
const settings = async (game) => {
  await game.press('Escape');
  await opens(game, '.settings-panel');
};
const choose = (game, name, value) =>
  game.run(`document.querySelector('.settings-panel [name="${name}"][value="${value}"]').click()`);
/** Clicks a button by the words on it. */
const button = (game, selector) => game.tap(selector);
const begins = async (game) => {
  await game.until('!!document.querySelector(".title-screen .main:not(:disabled)")');
  await game.tap('.start .main');
  await game.until('!document.querySelector(".title-screen")');
};

const saved = (state, savedAt) => ({
  game: 'test-theatre',
  version: 1,
  savedAt,
  state: {
    view: 'stage',
    variant: 'evening',
    flags: { coins: 2, piping: false, late: false, shown: true, read: false },
    items: ['mask'],
    talk: null,
    counts: {},
    hints: {},
    ...state,
  },
});

export const theatrePages = {
  'words stand over the head of whoever says them': '?text=head',
  'many answers can stand side by side': '?beside',
  'a game without words shows only pictures': '?text=none',
  'every text goes through the table of the language': '?pretend',
  'a game that can not be saved says so': '?full',
  'music changes at a bar, and goes on on other instruments': '?bars',
  'the story ends with a last page': '?ending',
  'one can stay for a while after the end': '?ending=stays',
  'a place of the game is seen behind the opening screen': '?cover=place&ending',
  'a picture is seen behind the opening screen': '?cover=picture',
};

export const theatreWindows = {
  'whoever comes back after a day is told what has happened': {
    stored: { 'test-theatre.save.auto': saved({}, '2020-01-01T10:00:00.000Z') },
  },
  'a language can be written from right to left': { stored: { 'test-theatre.settings': { language: 'ar' } } },
};

export const theatreChecks = (folder) => ({
  async 'a whole scene is skipped, and everything in it still happens'(game) {
    await game.run(`window.played = []; { const { sound } = running; const play = sound.play.bind(sound);
      sound.play = (name, options) => { const ms = play(name, options); played.push([name, ms > 0]); return ms; }; }`);
    await game.tap(spot('curtain'));
    await says(game, 'The curtain');
    await game.until('getComputedStyle(document.querySelector(".skip")).opacity > 0.9');
    await game.shot(`${folder}/theatre-scene.png`);
    const begun = Date.now();
    await game.tap('.skip');
    await game.until('!running.busy');
    assert.ok(Date.now() - begun < 12_000);
    const { flags, view } = await game.state();
    assert.deepEqual([flags.shown, view], [true, 'stage']);
    // Otherwise all the thunder of the scene would be heard at once.
    const thunder = (await game.run('played')).filter(([name]) => name === 'thunder');
    assert.deepEqual(
      thunder.map(([, heard]) => heard),
      [false, false],
    );
    // The end of it is seen, and the rest can be read.
    assert.equal(await game.run(text), 'Is that all?');
    assert.equal(await game.run('document.querySelector(".stage").classList.contains("skipping")'), false);
    await settings(game);
    const log = await game.run(
      'document.querySelector(".settings-panel details:not(.keys, .rewards, .saved-games *)").textContent',
    );
    assert.match(log, /He looked for the noise everywhere/);
  },
  async 'Escape asks once before it skips a scene, and never skips a single line'(game) {
    await game.tap(spot('curtain'));
    await says(game, 'The curtain');
    await game.press('Escape');
    assert.equal(await game.run(text), 'The curtain goes up.');
    assert.match(await game.run('document.querySelector(".skip").textContent'), /Esc once more/);
    await game.press('Escape');
    await game.until('!running.busy');
    assert.equal((await game.state()).flags.shown, true);
    // A short talk has nothing to skip: Escape goes on like any other key.
    await game.tap(spot('teller'));
    await says(game, 'You again.');
    assert.equal(await game.run('document.querySelector(".skip").hidden'), true);
    await game.press('Escape', 2);
    await game.until('!running.busy');
    assert.equal((await answers(game)).length, 4);
  },
  async 'the language changes in the middle of the game'(game) {
    assert.equal(await label(game, spot('teller')), 'Teller');
    await settings(game);
    await choose(game, 'language', 'fi');
    await game.until(
      '[...document.querySelectorAll(".settings-panel :is(h2, h3)")].some((h) => h.textContent === "Asetukset")',
    );
    // Nobody loses their place by it.
    assert.equal(await game.run('document.querySelector(".stage").lang'), 'fi');
    await game.press('Escape');
    assert.equal(await label(game, spot('teller')), 'Kertoja');
    assert.equal(await label(game, '.hud-journal'), 'Päiväkirja ja vihjeet (J)');
    assert.equal(await game.run('document.querySelector(".goal").textContent'), 'Katso näytelmä');
    // The name has the form that the sentence needs.
    await game.tap('.item');
    await game.over(spot('teller'));
    await game.until(`${cursor} !== ''`);
    assert.equal(await game.run(cursor), 'Anna naamio kertojalle');
    await game.press('Escape');
    await game.spot('box', 'box');
    assert.equal(await game.run(text), 'Sinulla on 2 kolikkoa.');
    await game.spot('teller');
    assert.equal(await game.run(text), 'Haluatko kuulla tarinan?');
    assert.deepEqual((await answers(game)).slice(0, 2), ['Mikä sinun nimesi on?', 'Kuninkaasta.']);
    // It is remembered, and the save is the same in every language.
    await game.reload();
    assert.equal(await game.run('document.querySelector(".title-screen h1").textContent'), 'Koeteatteri');
    await begins(game);
    assert.deepEqual((await game.state()).talk, { id: 'teller', node: 'hello' });
    assert.equal((await answers(game))[0], 'Mikä sinun nimesi on?');
  },
  async 'many answers can stand side by side'(game) {
    await game.spot('teller');
    const all = await game.run(
      '[...document.querySelectorAll(".options button")].map((b) => b.getBoundingClientRect()).map(({ x, y, right, bottom, height }) => ({ x, y, right, bottom, height }))',
    );
    assert.equal(all.length, 4);
    assert.ok(all[0].y === all[1].y && all[2].y === all[3].y && all[2].y > all[0].y, JSON.stringify(all));
    assert.ok(all.every(({ height }) => height >= 44));
    // They cover neither what is carried nor the buttons at the edge.
    const others = await game.run(
      '[...document.querySelectorAll(".inventory .item, .buttons button")].map((b) => b.getBoundingClientRect()).filter((b) => b.width > 0).map(({ x, y, right, bottom }) => ({ x, y, right, bottom }))',
    );
    assert.ok(others.length > 3, `${others.length}`);
    for (const a of all)
      for (const b of others)
        assert.ok(
          a.right <= b.x || a.x >= b.right || a.bottom <= b.y || a.y >= b.bottom,
          JSON.stringify([a, b]),
        );
    await game.shot(`${folder}/theatre-beside.png`);
    // Two of them stay below each other.
    await game.say(1);
    assert.equal(await game.run('getComputedStyle(document.querySelector(".options")).display'), 'flex');
  },
  async 'a variant of a language needs only what is different'(game) {
    await settings(game);
    await choose(game, 'language', 'fi-simple');
    await game.until(
      '[...document.querySelectorAll(".settings-panel :is(h2, h3)")].some((h) => h.textContent === "Säädöt")',
    );
    // Every other word of the page comes from the language of which it is a variant.
    assert.equal(
      await game.run(
        '/Text|Sound|Picture|Volume|Full screen/.test(document.querySelector(".settings-panel").innerText)',
      ),
      false,
    );
    await game.shot(`${folder}/theatre-variant.png`);
    await game.press('Escape');
    assert.equal(await label(game, spot('teller')), 'Kertoja');
    // What is empty in it does not hide what is below.
    assert.equal(await game.run('document.querySelector(".goal").textContent'), 'Katso näytelmä');
    await game.spot('teller');
    assert.equal(await game.run(text), 'Kerronko tarinan?');
  },
  async 'a language can be written from right to left'(game) {
    assert.equal(await game.run('document.querySelector(".stage").lang'), 'ar');
    assert.equal(await game.run('getComputedStyle(document.querySelector(".captions")).direction'), 'rtl');
    await settings(game);
    const [title, box] = [
      await boxOf(game, '.settings-panel h2'),
      await boxOf(game, '.settings-panel .slider span'),
    ];
    const slider = await boxOf(game, '.settings-panel .slider input');
    assert.ok(title.w > 0 && box.x > slider.x, 'the names stand on the right');
    await game.shot(`${folder}/theatre-rtl.png`);
  },
  async 'every text goes through the table of the language'(game) {
    /** Texts that have not become strange, and those that do not fit where they are. */
    const plain = () =>
      game.run(`(() => {
        const found = [];
        const walk = document.createTreeWalker(document.querySelector('.stage'), NodeFilter.SHOW_TEXT);
        for (let node = walk.nextNode(); node; node = walk.nextNode()) {
          const words = node.textContent.trim();
          if (!/[a-z]{2}/i.test(words) || node.parentElement.closest('[hidden], [lang="en"], [lang="fi"], .languages span')) continue;
          if (!node.parentElement.closest('.stage *')) continue;
          if (!/~|[ÀÁÉÍÓÚÝáéíóúý]/.test(node.parentElement.closest('p, b, small, button, label, h1, h2, h3, h4, li, summary, .line, .goal, .sound, .notice')?.textContent ?? words)) found.push(words);
        }
        for (const one of document.querySelectorAll('.stage [aria-label]:not([hidden] *)'))
          if (!/~|[ÀÁÉÍÓÚÝáéíóúý]/.test(one.getAttribute('aria-label')) && /[a-z]{2}/i.test(one.getAttribute('aria-label'))) found.push('label: ' + one.getAttribute('aria-label'));
        return found;
      })()`);
    const wide = () =>
      game.run(`[...document.querySelectorAll('.sheet button, .sheet label, .book button, .options button, .line')]
        .filter((e) => e.getBoundingClientRect().width > 0 && e.scrollWidth > e.clientWidth + 2).map((e) => e.textContent)`);
    assert.deepEqual(await plain(), []);
    await settings(game);
    assert.deepEqual([await plain(), await wide()], [[], []]);
    await game.shot(`${folder}/theatre-pretended.png`);
    await game.press('Escape');
    await game.press('j');
    await opens(game, '.journal-panel');
    assert.deepEqual([await plain(), await wide()], [[], []]);
    await game.press('Escape');
    await game.spot('teller');
    assert.deepEqual([await plain(), await wide()], [[], []]);
  },
  async 'words stand over the head of whoever says them'(game) {
    await game.tap(spot('teller'));
    await says(game, 'Do you want');
    await game.sleep(200);
    const [words, teller] = [await boxOf(game, line), await boxOf(game, spot('teller'))];
    assert.ok(Math.abs(words.x - teller.x) < 6, `${words.x} is not over ${teller.x}`);
    assert.ok(
      words.y + words.h <= teller.y + 12 && words.y + words.h > teller.y - 60,
      JSON.stringify([words, teller]),
    );
    assert.equal(
      await game.run(`getComputedStyle(document.querySelector("${line}")).color`),
      'rgb(156, 196, 255)',
    );
    await game.shot(`${folder}/theatre-head.png`);
    await game.settle();
    await game.say(3);
    // The hero has another colour, and the words are over the head of the hero.
    const [mine, hero] = [
      await boxOf(game, line),
      await game.run('running.picture.figures.placeOf("ada").x'),
    ];
    assert.ok(Math.abs(mine.x - hero) < 6);
    // Somebody who is not in sight is heard at the bottom, with a name.
    await game.tap(spot('curtain'));
    await game.until(`${text}.startsWith("He looked")`, 60_000);
    await game.until(`document.querySelector("${line}").classList.contains("at-bottom")`);
    assert.ok((await boxOf(game, `${line} .speaker`)).w > 20);
  },
  async 'a game without words shows only pictures'(game) {
    await game.over(spot('book'));
    await game.sleep(200);
    assert.equal(await game.run(cursor), '');
    await game.spot('mask').catch(() => {});
    await game.tap(spot('box'));
    await game.until('!running.busy');
    const { w } = await boxOf(game, `${line} .text`);
    assert.ok(w <= 1, 'the words are not seen');
    // Whoever can not see hears them.
    assert.equal(await game.run(text), 'You have one coin.');
    assert.equal(await label(game, spot('book')), 'book');
  },
  async 'a voice moves the mouth and lowers the music'(game) {
    await game.until('running.sound.context.state === "running"');
    const under = () => game.run('running.sound.buses.under.gain.value');
    await game.tap(spot('teller'));
    await game.until('!!running.voice');
    await game.until('running.sound.buses.under.gain.value < 0.7');
    assert.equal(await game.run('running.sound.buses.speech.gain.value > 0.9'), true);
    // The text stays as long as the voice, and goes on by itself after it.
    await game.until('!running.busy');
    assert.equal(await game.run('running.voice === undefined || running.voice.level() === 0'), true);
    await game.until('running.sound.buses.under.gain.value > 0.9');
    assert.ok((await under()) > 0.9);
  },
  async 'what is said aloud needs no text if the player wants none'(game) {
    await settings(game);
    await game.run(
      `[...document.querySelectorAll('.settings-panel .switch')].find((l) => l.textContent.startsWith('Write what')).click()`,
    );
    await game.press('Escape');
    await game.tap(spot('teller'));
    await game.until('!!running.voice');
    assert.equal(await game.run(`getComputedStyle(document.querySelector("${line}")).display`), 'none');
    await game.until('!running.busy');
    // A line without a voice is still written.
    await game.say(3);
    assert.notEqual(await game.run(`getComputedStyle(document.querySelector("${line}")).display`), 'none');
  },
  async 'music goes on, changes softly and goes away'(game) {
    const deck = (what) =>
      game.run(
        `(() => { const { music } = running.sound; const d = music.decks[music.at]; return ${what}; })()`,
      );
    await game.until('running.sound.music.playing === "slow"');
    await game.until('running.sound.music.decks[running.sound.music.at].gain.gain.value > 0.9');
    assert.equal(await deck('d.element.loop && !d.element.paused'), true);
    // Anything else that happens does not begin it anew.
    const before = await deck('music.at');
    await game.spot('box');
    assert.equal(await deck('music.at'), before);
    await game.spot('piper');
    assert.notEqual(await deck('music.at'), before);
    await game.until('running.sound.music.decks[running.sound.music.at].gain.gain.value > 0.9');
    assert.match(
      await game.run('document.querySelector(".captions .sound").textContent'),
      /fast music|thunder/,
    );
    await game.spot('ladder');
    await game.until('running.sound.music.decks.every(({ element }) => element.paused)');
  },
  async 'music changes at a bar, and goes on on other instruments'(game) {
    await game.until('running.sound.music.heard?.name === "slow"');
    await game.until('running.sound.music.decks[running.sound.music.at].element.currentTime > 0.1');
    await game.run(`{ const { music } = running.sound; const { change } = music;
      window.changes = [];
      music.change = function () {
        const old = this.decks[this.at].element;
        const at = old.currentTime;
        change.call(this);
        const now = this.decks[this.at].element;
        // Where the tune would be if nothing had changed.
        const begun = performance.now();
        const look = () => {
          const apart = now.currentTime - at - (performance.now() - begun) / 1000;
          if (!now.paused && !now.seeking && now.currentTime > 0) changes.push([at, apart - Math.round(apart / now.duration) * now.duration]);
          if (performance.now() - begun < 6000) setTimeout(look, 50);
          else window.looked = true;
        };
        look();
      }; }`);
    await game.spot('piper');
    await game.until('running.sound.music.playing === "high"');
    await game.until('window.looked');
    assert.equal(await game.run('running.sound.music.heard.name'), 'high');
    const changes = await game.run('window.changes');
    const [at] = changes[0];
    const apart = Math.abs(changes.at(-1)[1]);
    const off = Math.min(at % 1.2, 1.2 - (at % 1.2));
    assert.ok(off < 0.25, `It changed ${off} s beside the bar`);
    // Nobody hears a tenth of a second here, and a slow computer needs a little more.
    assert.ok(
      apart < 0.15,
      `The tunes are ${apart} s apart: ${changes.map((one) => one.map((n) => n.toFixed(2)))}`,
    );
    // Somebody who changes their mind before the bar hears nothing of it.
    await game.settle();
    await game.run(`{ const { music } = running.sound; const slow = { name: 'slow', along: true };
      const at = music.at; music.play(slow); music.play({ name: 'high', along: true }); window.same = at === music.at; }`);
    assert.equal(await game.run('same && running.sound.music.heard.name'), 'high');
  },
  async 'steps are heard when the feet come down'(game) {
    await game.run(`window.steps = []; { const { sound } = running; const play = sound.play.bind(sound);
      sound.play = (name, options) => { steps.push([name, options?.pan ?? 0]); return play(name, options); }; }`);
    await game.click(1700, 960);
    await game.until('!running.walking');
    const steps = await game.run('steps');
    // It takes 1280 units with 95 in a step.
    assert.ok(steps.length >= 4 && steps.every(([name]) => name.startsWith('wood')), JSON.stringify(steps));
    assert.ok(steps[0][1] < steps.at(-1)[1], 'they go from left to right');
  },
  async 'a line has its sound, and a sound needs no show around it'(game) {
    await game.run(`window.played = []; { const { sound } = running; const play = sound.play.bind(sound);
      sound.play = (name, options) => { if (!name.startsWith('wood')) played.push(name); return play(name, options); }; }`);
    await game.tap(spot('box'));
    await game.until('played.length > 0');
    assert.match(await game.run(text), /coin/);
    await game.settle();
    await game.tap(spot('book'));
    await opens(game, '.paper');
    assert.deepEqual(await game.run('played'), ['clink', 'rustle']);
    assert.deepEqual(game.problems, []);
  },
  async 'an answer is waited for only a while, unless the player wants no hurry'(game) {
    await game.spot('teller');
    await game.say(2);
    await opens(game, '.time-left:not([hidden])');
    await game.shot(`${folder}/theatre-hurry.png`);
    await game.until('running.state.flags.late');
    await game.settle();
    assert.equal(await game.run(text), 'Too slow. It is a bottle.');
    await settings(game);
    await game.run(
      `[...document.querySelectorAll('.settings-panel .switch')].find((l) => l.textContent.startsWith('No hurry')).click()`,
    );
    await game.press('Escape');
    await game.spot('teller');
    await game.say(2);
    await game.sleep(6000);
    assert.deepEqual(await answers(game), ['A bottle.']);
    assert.equal(await game.run('document.querySelector(".time-left").hidden'), true);
  },
  async 'something to read has pages, and the story waits for it'(game) {
    await game.tap(spot('book'));
    await opens(game, '.paper');
    await game.shot(`${folder}/theatre-paper.png`);
    assert.equal((await game.state()).flags.read, true);
    assert.equal(await game.run('document.querySelectorAll(".paper .page p").length'), 2);
    await game.press('ArrowRight');
    assert.equal(await game.run('document.querySelector(".paper .page img").alt'), 'A mask');
    assert.match(await game.run('document.querySelector(".paper .number").textContent'), /2 of 2/);
    await game.press('Escape');
    await game.until('!running.busy');
    assert.equal(await game.run(text), 'The last page is missing.');
    // It was worth something, and is told once.
    assert.match(await game.run('document.querySelector(".notice").textContent'), /Reader/);
    await game.tap('.notice');
    await game.tap(spot('book'));
    await opens(game, '.paper');
    await game.tap('.paper .main');
    await game.until('!running.busy');
    assert.equal(await game.run('document.querySelectorAll(".notice").length'), 0);
    await settings(game);
    assert.match(await game.run('document.querySelector(".rewards summary").textContent'), /1 of 2/);
    assert.match(await game.run('document.querySelector(\'[data-reward="late"]\').textContent'), /secret/);
  },
  async 'games are saved by hand, opened and erased'(game) {
    const slot = (n, deed) => `.saved[data-slot="${n}"] .${deed}`;
    await game.spot('box', 'box');
    await settings(game);
    await button(game, slot(2, 'save'));
    await opens(game, slot(2, 'open'));
    await game.shot(`${folder}/theatre-saves.png`);
    assert.match(
      await game.run('document.querySelector(\'.saved[data-slot="2"] img\').src'),
      /^data:image\/jpeg/,
    );
    assert.match(
      await game.run('document.querySelector(\'.saved[data-slot="2"]\').textContent'),
      /On the stage/,
    );
    await game.press('Escape');
    await game.spot('box', 'ladder');
    assert.deepEqual([(await game.state()).flags.coins, (await game.state()).view], [3, 'loft']);
    await settings(game);
    // What is going on now would be lost, so it is asked twice.
    await button(game, slot(2, 'open'));
    assert.equal((await game.state()).view, 'loft');
    await button(game, slot(2, 'open'));
    await game.until('!running.busy && running.state.view === "stage"');
    assert.equal((await game.state()).flags.coins, 2);
    // It is there after the page has been loaded again, and on the opening screen.
    await game.reload();
    await game.run('document.querySelector(".title-screen .saved-games details").open = true');
    await button(game, slot(2, 'erase'));
    await button(game, slot(2, 'erase'));
    assert.equal(await game.run('document.querySelectorAll(".saved").length'), 0);
  },
  async 'a save goes into a file and comes back'(game) {
    await game.spot('box', 'box', 'box');
    await game.run(`window.files = [];
      HTMLAnchorElement.prototype.click = function () { fetch(this.href).then((r) => r.text()).then((text) => files.push({ name: this.download, text })); };
      HTMLInputElement.prototype.click = function () { const all = new DataTransfer(); all.items.add(new File([window.gives], 'a.json')); this.files = all.files; this.dispatchEvent(new Event('change')); }`);
    await settings(game);
    await game.tap('.to-file');
    await game.until('files.length === 1');
    assert.match(await game.run('files[0].name'), /^test-theatre-\d{4}-\d\d-\d\d\.json$/);
    await game.press('Escape');
    await game.spot('ladder');
    await settings(game);
    await game.run('window.gives = "something else"');
    await game.tap('.from-file');
    await game.tap('.from-file');
    await game.until('/not a saved game/.test(document.querySelector(".notice")?.textContent)');
    assert.equal((await game.state()).view, 'loft');
    await game.run('window.gives = files[0].text');
    await game.tap('.from-file');
    await game.tap('.from-file');
    await game.until('!running.busy && running.state.view === "stage"');
    assert.equal((await game.state()).flags.coins, 3);
  },
  async 'a game that can not be saved says so'(game) {
    await game.spot('box');
    assert.match(
      await game.run('document.querySelector(".notice").textContent'),
      /does not let the game save/,
    );
    await game.tap('.notice');
    await game.spot('box');
    assert.equal(await game.run('document.querySelectorAll(".notice").length'), 0);
  },
  async 'whoever comes back after a day is told what has happened'(game) {
    await opens(game, '.recap-panel');
    assert.match(
      await game.run('document.querySelector(".recap-panel").textContent'),
      /You came to see a play\.You have seen it\./,
    );
    await game.tap('.recap-panel .main');
    await game.spot('box');
    // Saved again just now, so there is nothing to tell the next time.
    await game.reload();
    await begins(game);
    await game.sleep(300);
    assert.equal(await game.run('!!document.querySelector(".recap-panel")'), false);
  },
  async 'the ground of a painted place goes with the feet of whoever stands on it'(game) {
    const at = await game.run(`(async () => {
      const { groundedLook, LEAN } = await import('/view/look.ts');
      const { picture } = running;
      const line = (x, y, h) => (ctx) => { ctx.fillStyle = '#fff'; ctx.fillRect(x - 4, y, 8, h); };
      picture.setLook(groundedLook());
      await picture.show({ key: 'lines', passes: { picture: [(ctx) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080); }, line(960, 0, 1080)] },
        layers: [{ id: 'post', key: 'post', foot: 1000, box: { x: 1400, y: 960, w: 8, h: 40 }, paint: [line(1404, 960, 40)] }] }, 0);
      const seen = async (y, from, to) => {
        const image = new Image();
        image.src = await picture.snapshot(1920);
        await image.decode();
        const canvas = document.createElement('canvas');
        [canvas.width, canvas.height] = [1920, 1080];
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0, 1920, 1080);
        const { data } = ctx.getImageData(from, y, to - from, 1);
        let [sum, all] = [0, 0];
        for (let x = 0; x < to - from; x++) if (data[x * 4] > 60) { sum += data[x * 4] * (from + x + 0.5); all += data[x * 4]; }
        return sum / all;
      };
      picture.pan = [1, 0]; picture.wantedPan = [1, 0]; picture.panTo = () => {};
      await new Promise((done) => setTimeout(done, 300));
      return { lean: LEAN[0], ground: await seen(985, 900, 1020), post: await seen(985, 1350, 1450),
        wall: await seen(400, 900, 1020), sky: await seen(60, 900, 1020) };
    })()`);
    const [ground, post] = [at.ground - 960, at.post - 1404];
    assert.ok(ground < -at.lean * 0.7, `the ground has moved by ${ground}`);
    assert.ok(Math.abs(ground - post) < 1, `the ground by ${ground}, and what stands on it by ${post}`);
    // What is shaken is shaken as a whole.
    const shaken = await game.run(`(async () => {
      const { picture } = running;
      const top = async (x) => {
        const image = new Image();
        image.src = await picture.snapshot(1920);
        await image.decode();
        const canvas = document.createElement('canvas');
        [canvas.width, canvas.height] = [1920, 1080];
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0, 1920, 1080);
        const { data } = ctx.getImageData(x, 0, 1, 1080);
        for (let y = 0; y < 1080; y++) if (data[y * 4] > 128) return y;
      };
      const box = (x, y) => (ctx) => { ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 80, 80); };
      picture.pan = [0, 0]; picture.wantedPan = [0, 0];
      await picture.show({ key: 'boxes', passes: { picture: [(ctx) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080); }, box(900, 500)] },
        layers: [{ id: 'crate', key: 'crate', foot: 1000, box: { x: 1400, y: 500, w: 80, h: 80 }, paint: [box(1400, 500)] }] }, 0);
      picture.shake = [0, 20];
      await new Promise((done) => setTimeout(done, 300));
      const both = [await top(940), await top(1440)];
      picture.shake = [0, 0];
      return both;
    })()`);
    assert.ok(Math.abs(shaken[0] - shaken[1]) <= 1 && Math.abs(shaken[0] - 500) > 15, `${shaken}`);
    assert.ok(Math.abs(at.wall - at.sky) < 0.5 && at.wall - 960 > ground + 2, `the wall by ${at.wall - 960}`);
  },
  async 'a place of the game is seen behind the opening screen'(game) {
    await game.reload();
    await game.until('!!document.querySelector(".title-screen .main:not(:disabled)")');
    await game.until('!!running.picture.figures.placeOf("ada")');
    await game.sleep(400);
    await game.shot(`${folder}/theatre-cover.png`);
    // The cover has a place of its own for her.
    assert.equal(await game.run('running.picture.figures.placeOf("ada").x'), 1260);
    // Whoever talks to themselves in the game is silent here.
    await game.run('running.picture.figures.mutter("ada", "Nobody hears this.")');
    assert.equal(await game.run('document.querySelectorAll(".mutter").length'), 0);
    // What one came for is first, and the settings are one click away.
    const above = `(a, b) => document.querySelector(a).getBoundingClientRect().top < document.querySelector(b).getBoundingClientRect().top`;
    assert.equal(await game.run(`(${above})(".start .main", ".more-settings")`), true);
    assert.equal(await game.run('document.activeElement === document.querySelector(".start .main")'), true);
    assert.equal(await game.run('document.querySelector(".more-settings").open'), false);
    await game.tap('.more-settings > summary');
    await game.until('document.querySelector(".more-settings").open');
    // What has been opened stays open in another language.
    await game.run(`document.querySelector('.title-screen [name="language"][value="fi"]').click()`);
    await game.until('document.querySelector(".more-settings > summary").textContent === "Asetukset"');
    assert.equal(await game.run('document.querySelector(".more-settings").open'), true);
    await game.shot(`${folder}/theatre-cover-settings.png`);
    await game.tap('.more-settings > summary');
    // Whatever was seen on the cover has nothing to do with the game that begins.
    await begins(game);
    await game.until('!running.busy');
    assert.equal((await game.state()).view, 'stage');
    assert.equal(await game.run('running.picture.figures.placeOf("ada").x'), 420);
  },
  async 'a picture is seen behind the opening screen'(game) {
    await game.reload();
    await game.until('!!document.querySelector(".title-screen .main:not(:disabled)")');
    await game.until('document.querySelector(".cover").naturalWidth > 0');
    await game.shot(`${folder}/theatre-cover-picture.png`);
    const { left, width } = await game.run(
      '(({ left, width }) => ({ left, width }))(document.querySelector(".title-screen .sheet").getBoundingClientRect())',
    );
    assert.ok(left > (await game.run('innerWidth')) * 0.4, `The words begin at ${left}, ${width} wide`);
    await begins(game);
    assert.equal(await game.run('document.querySelector(".cover")'), null);
  },
  async 'the story ends with a last page'(game) {
    await game.tap(spot('curtain'));
    await says(game, 'The curtain');
    // The last line is read first, and goes with a click like the others.
    for (let i = 0; i < 12 && !(await game.run(`${text}.startsWith('Is that all')`)); i++) {
      await game.press('Enter');
      await game.sleep(500);
    }
    await game.sleep(1200);
    assert.equal(await game.run('!!document.querySelector(".ending-panel")'), false);
    await game.press('Enter');
    await opens(game, '.ending-panel');
    const page = () => game.run('document.querySelector(".ending-panel").textContent');
    assert.match(await page(), /The End.*The king slept at last\..*You have paid for it\..*Story.*Somebody/);
    assert.equal(
      await game.run('document.querySelector(".ending-panel .credits a").href'),
      'https://example.org/thunder',
    );
    // There is one way on, it has the focus, and Escape does not lead past it.
    assert.equal(await game.run('document.querySelector(".ending-panel .close")'), null);
    assert.equal(await game.run('document.activeElement.classList.contains("main")'), true);
    await game.press('Escape');
    await game.shot(`${folder}/theatre-ending.png`);
    await opens(game, '.ending-panel');
    // Whoever goes on with a game that has ended sees the last page again.
    await game.reload();
    await begins(game);
    await opens(game, '.ending-panel');
    await game.press('Enter');
    await opens(game, '.title-screen');
    // Who has made it can be read before playing.
    assert.equal(await game.run('document.querySelector(".who-made-it").open'), false);
    await game.tap('.who-made-it summary');
    await game.until('document.querySelector(".who-made-it").open');
  },
  async 'one can stay for a while after the end'(game) {
    await game.tap(spot('curtain'));
    await says(game, 'The curtain');
    await game.until('getComputedStyle(document.querySelector(".skip")).opacity > 0.9');
    await game.tap('.skip');
    // Also when the whole scene has been skipped.
    await opens(game, '.ending-panel');
    await game.tap('.ending-panel .stay');
    await game.until('!document.querySelector(".ending-panel")');
    // And then the end does not come again with every click.
    await game.tap(spot('box'));
    await game.until('!running.busy');
    await game.sleep(500);
    assert.equal(await game.run('!!document.querySelector(".ending-panel")'), false);
  },
  async 'keys can be changed'(game) {
    await settings(game);
    await game.run('document.querySelector(".keys").open = true');
    await game.tap('[data-key="reveal"]');
    await game.press('Enter');
    assert.match(
      await game.run('document.querySelector(\'[data-key="reveal"]\').textContent'),
      /always does the same/,
    );
    await game.press('j');
    assert.deepEqual(
      await game.run('[...document.querySelectorAll(".key button")].slice(0, 2).map((b) => b.textContent)'),
      ['J', 'H'],
    );
    await game.press('Escape');
    await game.press('j');
    assert.equal(await game.run('!!document.querySelector(".hotspots.reveal")'), true);
    await game.press('h');
    await opens(game, '.journal-panel');
    assert.match(await label(game, '.hud-reveal'), /\(J\)/);
  },
  async 'the way back to the opening screen loses nothing'(game) {
    await game.spot('box', 'box');
    await settings(game);
    await game.tap('.to-title');
    await opens(game, '.title-screen');
    await game.until('running.sound.music.playing === undefined');
    await begins(game);
    assert.equal((await game.state()).flags.coins, 2);
    await game.spot('box');
    assert.equal((await game.state()).flags.coins, 3);
  },
});
