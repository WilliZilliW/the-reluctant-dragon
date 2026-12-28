import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Plays a game in a real browser without a window, with real mouse events. Uses the Chrome that is
 * already installed, with an empty profile of its own that is removed afterwards.
 *
 * The page has to put what `play` returns into `window.running`. `stored` is written into the storage of the page
 * before the game starts, so that a test can begin with settings or in the middle of a game. `init` is a script that runs
 * before those of the page, for a browser that does not do what one would expect of it.
 */
const PLACES = {
  darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],
  win32: ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'],
  linux: [
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/opt/pw-browsers/chromium',
  ],
}[process.platform];
const CHROME =
  process.env.CHROME ?? PLACES?.find((place) => existsSync(place)) ?? PLACES?.[0] ?? 'google-chrome';
/** Chrome refuses to start for the root user of a container otherwise. */
const ROOT = process.platform === 'linux' && process.getuid?.() === 0 ? ['--no-sandbox'] : [];
/** Lets a computer without a graphics card draw with its processor. Others have no use for it. */
const SOFTWARE = process.platform === 'linux' ? ['--enable-unsafe-swiftshader'] : [];

/**
 * A computer without a graphics card draws a game many times slower. `SLOW=5` makes every wait five times as long. It
 * changes only how long is waited, never what is checked.
 */
const SLOW = Math.max(Number(process.env.SLOW) || 1, 1);

const KEYS = { Enter: 13, Escape: 27, Tab: 9, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
const codeOf = (key) => KEYS[key] ?? (key.length === 1 ? key.toUpperCase().charCodeAt(0) : 0);

/** The browsers that are open. Whoever stops this program, or a time limit, stops them too. */
const open = new Set();
for (const [signal, number] of [
  ['SIGINT', 2],
  ['SIGTERM', 15],
  ['SIGHUP', 1],
])
  process.once(signal, () => {
    for (const chrome of open) chrome.kill();
    process.exit(128 + number);
  });

export async function openGame(url, { width = 1920, height = 1080, stored = {}, touch = false, init } = {}) {
  const profile = mkdtempSync(join(tmpdir(), 'adventure-'));
  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      `--window-size=${width},${height}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-networking',
      '--disable-sync',
      '--mute-audio',
      '--hide-scrollbars',
      ...ROOT,
      ...SOFTWARE,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  open.add(chrome);
  chrome.once('exit', () => open.delete(chrome));
  const address = await new Promise((found, failed) => {
    let text = '';
    chrome.stderr.on('data', (data) => {
      text += data;
      const match = text.match(/DevTools listening on (ws:\S+)/);
      if (match) found(match[1]);
    });
    chrome.on('exit', () => failed(new Error(`Chrome stopped: ${text}`)));
  });
  const socket = new WebSocket(address);
  await new Promise((done) => socket.addEventListener('open', done, { once: true }));

  let id = 0;
  const waiting = new Map();
  const listeners = new Map();
  const problems = [];
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const { done, failed } = waiting.get(message.id);
      waiting.delete(message.id);
      if (message.error) failed(new Error(message.error.message));
      else done(message.result);
    } else listeners.get(message.method)?.(message.params);
  });
  let sessionId;
  const send = (method, params = {}) =>
    new Promise((done, failed) => {
      waiting.set(++id, { done, failed });
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });

  const { targetInfos } = await send('Target.getTargets');
  const page = targetInfos.find((t) => t.type === 'page');
  sessionId = (await send('Target.attachToTarget', { targetId: page.targetId, flatten: true })).sessionId;
  listeners.set('Runtime.exceptionThrown', (p) =>
    problems.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text),
  );
  listeners.set('Runtime.consoleAPICalled', (p) => {
    if (process.env.LOUD && p.type === 'log') console.log(p.args.map((a) => a.value).join(' '));
    if (p.type === 'error' || p.type === 'warning')
      problems.push(p.args.map((a) => a.value ?? a.description).join(' '));
  });
  listeners.set('Network.responseReceived', ({ response }) => {
    if (response.status >= 400 && !response.url.endsWith('favicon.ico'))
      problems.push(`${response.status} ${response.url}`);
  });
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  if (touch) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });

  const run = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
  const until = async (expression, ms = 20_000) => {
    const end = Date.now() + ms * SLOW;
    // A page that is just being loaded again can not answer. The next one can.
    const now = () =>
      run(expression).catch((error) => {
        if (/navigated|context/i.test(error.message)) return false;
        throw error;
      });
    while (!(await now())) {
      if (Date.now() > end) throw new Error(`Waited too long for: ${expression}`);
      await sleep(40);
    }
  };
  /** Whether the left button is down, for the movements in between. */
  let down = false;
  const mouse = async (type, x, y, button = 'left') => {
    if (button === 'left' && type !== 'mouseMoved') down = type === 'mousePressed';
    const moving = type === 'mouseMoved';
    return send('Input.dispatchMouseEvent', {
      type,
      x,
      y,
      button: moving ? (down ? 'left' : 'none') : button,
      buttons: down ? 1 : 0,
      clickCount: moving ? 0 : 1,
    });
  };
  /** Two clicks as close together as the browser can take them. */
  const doubleClick = async (x, y) => {
    await mouse('mouseMoved', x, y);
    await Promise.all(
      ['mousePressed', 'mouseReleased', 'mousePressed', 'mouseReleased'].map((t) => mouse(t, x, y)),
    );
  };
  const click = async (x, y, button = 'left') => {
    await mouse('mouseMoved', x, y);
    await mouse('mousePressed', x, y, button);
    await mouse('mouseReleased', x, y, button);
  };
  const finger = (type, x, y) =>
    send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y }] });
  /** Where an element can be hit with the mouse. */
  const findSpot = async (selector) => {
    const spot = await run(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return 'missing';
      if (el instanceof HTMLElement) el.scrollIntoView({ block: 'nearest' });
      const b = el.getBoundingClientRect();
      for (const fx of [.5,.3,.7,.1,.9]) for (const fy of [.5,.3,.7,.1,.9]) {
        const x = b.x + b.width * fx, y = b.y + b.height * fy;
        const top = document.elementFromPoint(x, y);
        if (top && (top === el || el.contains(top))) return [x, y];
      }
      return 'covered';
    })()`);
    if (typeof spot === 'string') throw new Error(`${spot}: ${selector}`);
    return spot;
  };

  const heard = [];
  let lastLine = '';
  // Somebody inside the page writes down every line, because one can come and go between two looks from here.
  const listen = async () => {
    const [lines, busy] = JSON.parse(
      await run(`JSON.stringify((() => {
        const now = () => document.querySelector('.line:not([hidden]) .text')?.textContent ?? '';
        const captions = document.querySelector('.captions');
        if (captions && window.linesHeard?.of !== captions) {
          const all = [];
          new MutationObserver(() => { if (now() !== all.at(-1)) all.push(now()); })
            .observe(captions, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
          window.linesHeard = { of: captions, all };
        }
        return [[...(window.linesHeard?.all.splice(0) ?? []), now()], window.running?.busy ?? true];
      })())`),
    );
    for (const line of lines) {
      if (line && line !== lastLine) heard.push(line);
      lastLine = line;
    }
    return busy;
  };

  const game = {
    /** Straight to the browser, for what is not here. */
    send,
    run,
    sleep,
    until,
    click,
    doubleClick,
    point: (x, y) => mouse('mouseMoved', x, y),
    problems,
    heard,
    state: async () => JSON.parse(await run('JSON.stringify(window.running.state)')),
    /** Moves the text on until the player is in charge again. */
    async settle(ms = 25_000) {
      const end = Date.now() + ms * SLOW;
      while (await listen()) {
        if (Date.now() > end) throw new Error(`Still busy after ${ms * SLOW} ms: ${lastLine}`);
        // The click moves a text on. Beside a panel that has just opened it would close the panel.
        if (!(await run('!!window.running?.panels.open'))) await click(width / 2, 8);
        await sleep(40);
      }
      lastLine = '';
    },
    /** Finds a spot of an element that nothing covers and clicks there with the mouse. */
    async tap(selector, button = 'left') {
      await click(...(await findSpot(selector)), button);
    },
    /** Moves the mouse over an element without pressing anything. */
    async over(selector) {
      await mouse('mouseMoved', ...(await findSpot(selector)));
    },
    /** Presses the button on one element and lets go on another, or at a place. */
    async drag(from, to, half) {
      const [x, y] = await findSpot(from);
      const [tx, ty] = Array.isArray(to) ? to : await findSpot(to);
      await mouse('mouseMoved', x, y);
      await mouse('mousePressed', x, y);
      for (const t of [0.3, 0.6, 0.9, 1]) {
        await mouse('mouseMoved', x + (tx - x) * t, y + (ty - y) * t);
        await sleep(20);
      }
      await half?.();
      await mouse('mouseReleased', tx, ty);
    },
    /** Keeps the button down at a place while something else happens. */
    async hold(x, y, during) {
      await mouse('mouseMoved', x, y);
      await mouse('mousePressed', x, y);
      await during();
      await mouse('mouseReleased', x, y);
    },
    /** Touches with a finger: an element, or a place. Needs `touch: true`. */
    async touch(where) {
      const [x, y] = Array.isArray(where) ? where : await findSpot(where);
      await finger('touchStart', x, y);
      await finger('touchEnd');
      // The browser waits a moment to see whether it is more than a touch, and then for a frame.
      await sleep(60);
      await run('new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))');
    },
    /** Slides a finger from one place to the next. `during` is asked at every one of them. */
    async slide(places, during = async () => {}) {
      const at = await Promise.all(places.map((p) => (Array.isArray(p) ? p : findSpot(p))));
      await finger('touchStart', ...at[0]);
      // A finger that stays here for long is another thing.
      await during(0);
      for (const [i, [x, y]] of at.entries()) {
        if (i === 0) continue;
        const [fx, fy] = at[i - 1];
        for (const t of [0.34, 0.67, 1]) await finger('touchMove', fx + (x - fx) * t, fy + (y - fy) * t);
        // The browser looks at movements once in every frame.
        await run('new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))');
        await during(i);
      }
      await finger('touchEnd');
      await sleep(60);
    },
    /** Keeps a finger where it is for a while, or as long as something else lasts. */
    async rest(where, during = () => sleep(800)) {
      const [x, y] = Array.isArray(where) ? where : await findSpot(where);
      await finger('touchStart', x, y);
      await during();
      await finger('touchEnd');
      await sleep(60);
    },
    async wheel(selector, deltaY) {
      const [x, y] = await findSpot(selector);
      await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY });
    },
    async spot(...ids) {
      for (const name of ids) {
        heard.push(`> ${name}`);
        if (name === 'back') await game.tap('.hud-back');
        else if (name.startsWith('hold:')) await game.tap(`.item[data-id="${name.slice(5)}"]`);
        else await game.tap(`.hotspots [data-id="${name}"]`);
        await sleep(30);
        await game.settle();
      }
    },
    /** Picks an answer in a conversation. The first one is 0. */
    async say(...answers) {
      for (const n of answers) {
        await game.until(`document.querySelectorAll('.options button').length > ${n}`);
        heard.push(`> ${await run(`document.querySelectorAll('.options button')[${n}].textContent`)}`);
        // Answers that have just come do not listen yet.
        await sleep(400);
        await game.tap(`.options button:nth-child(${n + 1})`);
        await sleep(30);
        await game.settle();
      }
    },
    /** Takes the last answer until the conversation is over. It is always the one that ends it. */
    async leaveTalk() {
      for (let i = 0; i < 8 && (await game.state()).talk; i++)
        await game.say((await run(`document.querySelectorAll('.options button').length`)) - 1);
      if ((await game.state()).talk) throw new Error('The conversation does not end');
    },
    async press(key, times = 1, { shift = false } = {}) {
      const text = key === 'Enter' ? '\r' : key.length === 1 ? key : undefined;
      for (let i = 0; i < times; i++) {
        await send('Input.dispatchKeyEvent', {
          type: 'keyDown',
          key,
          code: key,
          text,
          windowsVirtualKeyCode: codeOf(key),
          modifiers: shift ? 8 : 0,
        });
        await send('Input.dispatchKeyEvent', {
          type: 'keyUp',
          key,
          code: key,
          windowsVirtualKeyCode: codeOf(key),
          modifiers: shift ? 8 : 0,
        });
        await sleep(30);
      }
    },
    /** Writes letters where the keyboard is. */
    async type(text) {
      for (const letter of text) await this.press(letter);
    },
    async reload() {
      await send('Page.reload');
      await sleep(300);
      await until('!!document.querySelector(".title-screen .main:not(:disabled)")');
    },
    async shot(path, format = 'png') {
      const { data } = await send('Page.captureScreenshot', {
        format,
        ...(format === 'jpeg' && { quality: 90 }),
      });
      const bytes = Buffer.from(data, 'base64');
      if (path) writeFileSync(path, bytes);
      return bytes;
    },
    /** Every frame the browser draws, as small JPEGs, until the returned function is called. */
    async film({ maxWidth = 320 } = {}) {
      const frames = [];
      listeners.set('Page.screencastFrame', (p) => {
        frames.push({ at: p.metadata.timestamp, data: Buffer.from(p.data, 'base64') });
        send('Page.screencastFrameAck', { sessionId: p.sessionId }).catch(() => {});
      });
      await send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth, everyNthFrame: 1 });
      return async () => {
        await send('Page.stopScreencast');
        return frames;
      };
    },
    async begin() {
      await until(`!document.querySelector('.start .main:last-of-type')?.disabled && !!window.running`);
      await game.tap('.start .main');
      await until('!document.querySelector(".title-screen")');
    },
    async close() {
      const gone = new Promise((done) => chrome.once('exit', done));
      // Asked to close, the browser takes its helpers with it. Killed, it may leave them running.
      sessionId = undefined;
      send('Browser.close').catch(() => {});
      const late = setTimeout(() => chrome.kill('SIGKILL'), 5000 * SLOW);
      await gone;
      clearTimeout(late);
      socket.close();
      // A helper of the browser may outlive it and would keep this program waiting.
      chrome.stderr.destroy();
      try {
        rmSync(profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 200 });
      } catch (error) {
        // A folder that is left behind must not hide the results of a check.
        console.warn(`The profile was not removed: ${error.message}`);
      }
    },
  };

  if (init) await send('Page.addScriptToEvaluateOnNewDocument', { source: init });
  await send('Page.navigate', { url });
  await sleep(300);
  if (Object.keys(stored).length > 0) {
    for (const [key, value] of Object.entries(stored))
      await run(`localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(JSON.stringify(value))})`);
    await send('Page.reload');
    await sleep(300);
  }
  return game;
}
