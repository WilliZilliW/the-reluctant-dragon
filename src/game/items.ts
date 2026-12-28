import type { Item } from './state';

export const items: Record<string, Item> = {
  supper: {
    name: 'hot supper',
    look: (turn) =>
      turn.say('Mutton stew, in a cloth. It is still hot. I am not hungry. I have only just looked at it.'),
  },
  poem: {
    name: 'the poem',
    look: (turn) => turn.read('poem'),
  },
  oats: {
    name: 'pocketful of oats',
    look: (turn) => turn.say('Oats. Some of them have already found the hole in the pocket.'),
  },
  garland: {
    name: 'piece of garland',
    look: (turn) =>
      turn.say('An arm’s length of oak leaves on a string. The horse can see it, wherever I hold it.'),
  },
  straw: {
    name: 'dry straw',
    look: (turn) => turn.say('It is so dry that one ought not to say anything warm to it.'),
  },
  wetstraw: {
    name: 'wet straw',
    look: (turn) => turn.say('Straw that has been in the trough. It would sulk on any fire.'),
  },
  bracken: {
    name: 'wet bracken',
    look: (turn) =>
      turn.say(
        'Wet through. On its own it would never burn. On top of something that does, it could spoil a whole day.',
      ),
  },
  flannel: {
    name: 'red flannel',
    look: (turn) => turn.say('My mother’s good flannel. It is as red as a shout.'),
  },
  lace: {
    name: 'lace curtain',
    look: (turn) =>
      turn.say(
        'White lace, with ferns in it. St George says that it is only the rest. But one does see the rest first.',
      ),
  },
  badger: {
    name: 'sleeping badger',
    look: (turn) =>
      turn.vary('badger', [
        'A captive. He knows nothing of it. He dreams, and one foot goes home.',
        'Grey, with a striped nose. He could be anybody, if one put something over him.',
      ]),
  },
  princess: {
    name: 'the Princess',
    look: (turn) =>
      turn.say(
        'White lace, a drooping head, and rather a long nose. She snores a little. It must be sorrow.',
      ),
  },
  pie: {
    name: 'hot pie',
    look: (turn) => turn.say('A pie, for a lady. It smells as far as the stone.'),
  },
};
