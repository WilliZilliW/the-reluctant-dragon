import { missingInBody } from '../core/body';
import type { Exploration } from '../core/explore';
import { person } from '../core/person';
import { hotspotsFor } from '../core/rules';
import type { Flags, GameDef } from '../core/types';
import { onFloor } from '../core/walk';
import type { Presentation } from '../play';

/**
 * For tests: what the rules ask for and the stage does not have. The rules and the presentation of a game do not know each
 * other, so a story that can be finished by the rules may still stop on the screen, because somebody is not there to be
 * clicked. `found` is what `explore` has found. Must be empty.
 */
export function missingOnStage<F extends Flags>(
  def: GameDef<F>,
  show: Presentation<F>,
  found: Pick<Exploration<F>, 'visited' | 'cues'> & Partial<Pick<Exploration<F>, 'sounds'>>,
): string[] {
  const problems = new Set<string>();
  /** By the name of the puppet, the moves that somebody asks it for. */
  const asked = new Map<string, Set<string>>();
  const asks = (puppet: string, move: string | undefined) => {
    const moves = asked.get(puppet) ?? new Set();
    asked.set(puppet, moves);
    if (move !== undefined) moves.add(move);
  };
  const { sounds = {} } = show;
  const heard = (name: string | undefined, where: string) => {
    if (name !== undefined && !sounds[name]) problems.add(`there is no sound ${name}, for ${where}`);
  };

  for (const state of found.visited) {
    const cast = show.cast?.(state) ?? [];
    const floor = show.floor?.(state);
    const spots = hotspotsFor(def, state);
    const heroName = (typeof show.hero === 'function' ? show.hero(state) : show.hero) ?? state.hero;
    const hero = cast.find(({ id }) => id === heroName);
    for (const { id, puppet = id, move, does = [], follows } of cast) {
      asks(puppet, move);
      for (const one of does) if ('move' in one) asks(puppet, one.move);
      if (follows && !cast.some((other) => other.id === follows.who))
        problems.add(`${id} follows ${follows.who}, who is not in ${state.view}`);
    }
    for (const { id, on, stand } of spots) {
      if (on !== undefined && !cast.some((one) => one.id === on))
        problems.add(`${id} follows ${on}, who is not in ${state.view}`);
      if (hero) asks(hero.puppet ?? hero.id, stand?.move);
      if (floor && hero && stand && !onFloor(floor, stand))
        problems.add(`${id}: the hero can not stand at ${stand.x}, ${stand.y} in ${state.view}`);
    }
    for (const name of Object.keys(show.loops?.(state) ?? {})) heard(name, `the background of ${state.view}`);
    const music = show.music?.(state);
    heard(typeof music === 'string' ? music : music?.name, `the music of ${state.view}`);
  }

  const { view, cast = [] } = show.cover ?? {};
  if (view !== undefined && ![...found.visited].some((state) => state.view === view))
    problems.add(`the cover shows ${view}, where nobody ever comes`);
  for (const { id, puppet = id, move } of cast) asks(puppet, move);

  for (const name of found.sounds ?? []) heard(name, 'a line');
  for (const cue of found.cues)
    if (!show.cues?.[cue] && !sounds[cue]) problems.add(`nobody has made the cue ${cue}`);
  for (const cue of Object.keys(show.cues ?? {}))
    if (!found.cues.has(cue)) problems.add(`the cue ${cue} is never seen`);
  // Whoever has drawings of their own may have a body of their own as well, and only that knows its moves.
  for (const [puppet, moves] of asked) {
    const body = show.bodies?.[puppet] ?? (show.arts ? undefined : person());
    if (body) for (const one of missingInBody(body, [...moves])) problems.add(`${puppet}: ${one}`);
  }
  for (const puppet of Object.keys(show.bodies ?? {}))
    if (!asked.has(puppet)) problems.add(`the body of ${puppet} is never seen`);
  return [...problems];
}
