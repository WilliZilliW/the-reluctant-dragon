import type { Item } from './state';

export const items: Record<string, Item> = {
  torn: {
    name: 'torn sack',
    look: (turn) => turn.say('A hole with a sack around it.'),
  },
  horseshoe: {
    name: 'magnetic horseshoe',
    look: (turn) => turn.say('It pulls at my buttons. We are getting along.'),
  },
  string: {
    name: 'kite string',
    look: (turn) => turn.say('Long, thin and used to better views.'),
  },
  needle: {
    name: 'needle',
    look: (turn) => turn.say('The needle. From the haystack. I want this on my grave.'),
  },
  sack: {
    name: 'mended sack',
    look: (turn) => turn.say('It would hold flour. It might even hold together.'),
  },
  flour: {
    name: 'sack of flour',
    look: (turn) => turn.say('Heavy, white and nearly bread.'),
  },
};
