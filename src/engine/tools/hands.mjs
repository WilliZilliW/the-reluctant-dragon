const SLOW = Number(process.env.SLOW) || 1;

/**
 * Plays with the mouse, as a player does. `act` does whatever the rules call an action, in the game that `openGame` has
 * opened. `def` is the game as it is written, for its puzzles, and `wrong` is told what a player could not have done.
 */
export function handsOf(game, { width = 1280, def, wrong = () => {} }) {
  const q = JSON.stringify;
  const css = (id) => id.replace(/["\\]/g, '\\$&');
  const spot = (id) => `.hotspots [data-id="${css(id)}"]`;
  const thing = (id) => `.inventory .item[data-id="${css(id)}"]`;
  const is = (selector) => game.run(`!!document.querySelector(${q(selector)})`);
  const held = () => game.run('running.inventory.held?.id');
  const still = () => game.until('document.querySelector(".puzzle-board")?.getAnimations().length === 0');

  /** Goes on until the player is in charge, and puts away what is open to be read. */
  async function settle() {
    const end = Date.now() + 60_000 * SLOW;
    while (await game.run('running.busy')) {
      if (Date.now() > end) throw new Error('The game is still busy after a minute');
      if (await game.run('running.panels.open')) await game.press('Escape');
      else await game.click(width / 2, 8);
      await game.sleep(60);
    }
  }
  /** Brings a carried thing into sight. */
  async function find(item) {
    for (const arrow of ['before', 'after'])
      for (let i = 0; i < 12 && !(await is(thing(item))); i++) {
        if (!(await is(`.inventory .${arrow}:not([hidden], [aria-disabled="true"])`))) break;
        await game.tap(`.inventory .${arrow}`);
      }
  }
  async function hold(item) {
    const now = await held();
    if (now === item) return;
    await find(item);
    // The right button puts back what is in the hand.
    if (now !== undefined) await game.tap(thing(item), 'right');
    await game.tap(thing(item));
  }
  /** A place that something else covers can still be reached with the keyboard, but the player should not have to. */
  async function reach(id, button) {
    try {
      await game.tap(spot(id), button);
    } catch (error) {
      if (!/^(missing|covered)/.test(error.message)) throw error;
      const seen = await game.run(`(() => { const e = document.querySelector(${q(spot(id))}); e?.focus();
        const b = e?.getBoundingClientRect(); return b && b.right > 0 && b.left < innerWidth ? 'covered' : e ? 'outside' : 'missing'; })()`);
      if (seen === 'missing') throw error;
      if (seen === 'covered') wrong(`${id} is covered by something else`);
      await game.sleep(700);
      await game.press('Enter', 1, { shift: button === 'right' });
    }
  }
  /** Takes one thing out of a menu, if one has opened. */
  async function choose(verb) {
    if (await is('.verb-menu:not([hidden])')) await game.tap(`.verb-menu [data-verb="${verb}"]`);
  }
  async function chip(kind, id) {
    const one = `.topics [data-topic="${kind}:${css(id)}"]`;
    const shut = `.topics details:not([open]):has([data-topic="${kind}:${css(id)}"]) summary`;
    if (await is(shut)) await game.tap(shut);
    await game.sleep(400);
    await game.tap(one);
  }

  /** Solves the puzzle that is open. False if this machine does not know how. */
  async function solve(puzzle, at) {
    await still();
    const count = (n, selector) => `.puzzle ${selector}:nth-child(${n + 1})`;
    const now = async () => (await game.state()).puzzles[await game.run('running.state.puzzle')]?.at;
    if ('dials' in puzzle) {
      if (puzzle.dials.some(({ turns }) => turns)) return false;
      for (const i of at.keys())
        for (let n = 0; n < 40 && ((await now())?.[i] ?? 0) !== at[i]; n++) {
          await game.tap(`${count(i, '.dial')} .step.next`);
          await game.sleep(60);
        }
    } else if ('word' in puzzle) await game.type(at);
    else if ('gaps' in puzzle)
      for (const [gap, word] of Object.entries(at)) {
        await game.tap(`.bank [data-word="${css(word)}"]`);
        await game.tap(`.gap[data-gap="${css(gap)}"]`);
      }
    else if ('keys' in puzzle) for (const key of at) await game.tap(`.key[data-key="${css(key)}"]`);
    else if ('pieces' in puzzle) {
      if (Object.values(at).some(({ turn }) => turn)) return false;
      for (const [piece, { in: place }] of Object.entries(at)) {
        if (place === undefined || (await now())?.[piece]?.in === place) continue;
        await game.tap(`.piece[data-piece="${css(piece)}"]`);
        await game.tap(`.place[data-place="${css(place)}"]`);
      }
    } else return false;
    // The rules look at some puzzles by themselves, and others are shown to them with a button.
    if (!('keys' in puzzle) && (await is('.puzzle .ready'))) await game.tap('.puzzle .ready');
    return true;
  }

  /** Does with the mouse what the rules call an action. False if there is no way to. */
  async function act(action, state) {
    switch (action.type) {
      case 'click':
        if ((await held()) !== undefined) await game.click(width / 2, 8, 'right');
        await reach(action.hotspot);
        return choose('').then(() => true);
      case 'verb':
        await reach(action.hotspot, 'right');
        return choose(action.verb).then(() => true);
      case 'use':
        await hold(action.item);
        await reach(action.hotspot);
        return true;
      case 'combine':
        await hold(action.item);
        await find(action.on);
        await game.tap(thing(action.on));
        return true;
      case 'look':
      case 'handle':
        if (state.box !== null) return false;
        await find(action.item);
        await game.tap(thing(action.item), 'right');
        return choose(action.verb ?? 'look').then(() => true);
      case 'choose':
        await game.sleep(400);
        await game.tap(`.options button:nth-child(${action.option + 1})`);
        return true;
      case 'ask':
        return chip('ask', action.note).then(() => true);
      case 'present':
        return chip('present', action.item).then(() => true);
      case 'conclude':
        await game.press('n');
        for (const note of action.of) await game.tap(`.notebook [data-note="${css(note)}"]`);
        await game.press('Escape');
        return true;
      case 'become':
        return game.tap(`[data-hero="${css(action.hero)}"]`).then(() => true);
      case 'take':
        return game.tap(`.container-box .item[data-id="${css(action.item)}"]`).then(() => true);
      case 'put':
        await find(action.item);
        return game.tap(thing(action.item)).then(() => true);
      case 'shut':
        return game.tap('.container-box .close').then(() => true);
      case 'leave':
        return game.press('Escape').then(() => true);
      case 'try':
      case 'arrange':
        return solve(def.puzzles[state.puzzle], action.at);
      default:
        return false;
    }
  }

  return { settle, hold, reach, act, is };
}
