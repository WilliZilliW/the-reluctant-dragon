import type { Item } from './state';

export const items: Record<string, Item> = {
  supper: {
    name: 'hot supper',
    look: (turn) => turn.say('Mutton stew, in a cloth. It’s still hot. I’ve had mine. I’m only looking.'),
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
      turn.say('An arm’s length of oak leaves on a string. Wherever I hold it, the horse can see it.'),
  },
  straw: {
    name: 'dry straw',
    look: (turn) => turn.say('Bone dry. I shouldn’t say anything warm to it.'),
  },
  wetstraw: {
    name: 'wet straw',
    look: (turn) => turn.say('Straw that’s been in the trough. It would sulk on any fire.'),
  },
  bracken: {
    name: 'wet bracken',
    look: (turn) =>
      turn.say(
        'Wet through. It’ll never burn on its own. On top of something that does, it could spoil a whole day.',
      ),
  },
  flannel: {
    name: 'red flannel',
    look: (turn) => turn.say('My mother’s good flannel. It’s as red as a shout.'),
  },
  lace: {
    name: 'lace curtain',
    look: (turn) =>
      turn.say(
        'White lace, with ferns on it. St George says it’s only the rest. But you do see the rest first.',
      ),
  },
  badger: {
    name: 'sleeping badger',
    look: (turn) =>
      turn.vary('badger', [
        'A captive. He doesn’t know it. He’s dreaming, and one foot is going home.',
        'Grey, with a striped nose. He could be anybody, if you put something over him.',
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
    look: (turn) => turn.say('A pie, for a lady. You could smell it from the stone.'),
  },
};
