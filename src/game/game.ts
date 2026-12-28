import { hints } from './hints';
import { items } from './items';
import { dog, mill, miller } from './mill';
import { baker, square } from './square';
import { type Game, start } from './state';

/**
 * The whole story as data. Replace it with your own, one place at a time. Everything that can be in it is in `GameDef`
 * in src/engine/core/types.ts, and nothing that is left out is seen in the game.
 */
export const game: Game = {
  id: 'the-reluctant-dragon',
  version: 1,
  start: () => ({ ...start, flags: { ...start.flags } }),
  over: ({ flags }) => flags.fed,
  opening: (turn) => turn.say('Breakfast was yesterday. So was dinner.', 'There used to be a baker here.'),
  hotspots: [...square, ...mill],
  // It is remembered which places the hero has seen.
  places: { square: {}, mill: {} },
  items,
  talks: { baker, miller, dog },
  recipes: [
    {
      of: ['torn', 'needle', 'string'],
      makes: 'sack',
      run: (turn) => turn.say('In, out, in, out. It is not beautiful, but it is shut.'),
      early: (turn, missing) =>
        turn.say(
          missing.includes('needle')
            ? 'String alone only makes a hole with a string in it. I need a needle.'
            : missing.includes('string')
              ? 'A needle without anything in it is just a small spear.'
              : 'I have the tools. I need something with a hole in it.',
        ),
    },
  ],
  hints,
  marksTried: true,
  useAnything: (turn, item, { id }) => {
    const { name } = items[item] ?? { name: item };
    turn.vary(
      `nothing ${id}`,
      [
        `I try it with the ${name}. We both pretend that it did not happen.`,
        `The ${name} is not the answer. It is hardly a question.`,
      ],
      'again',
    );
  },
  // Beginnings for trying one part at a time: ?begin=mill in the address, or F2 while the game is being made.
  situations: {
    mill: {
      view: 'mill',
      flags: { asked: true, magnet: true, string: true },
      items: ['torn', 'horseshoe', 'string'],
    },
    ending: { view: 'square', flags: { asked: true, dog: 'gone' }, items: ['flour'] },
  },
};
