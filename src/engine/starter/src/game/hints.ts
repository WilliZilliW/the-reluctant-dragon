import type { Game } from './state';

/** One for every problem, from a nudge to the answer. The last line is the answer itself. */
export const hints: Game['hints'] = [
  {
    id: 'bread',
    title: 'Why is there no bread?',
    open: () => true,
    solved: ({ flags }) => flags.asked,
    lines: ['Somebody on the square ought to know.', 'Talk to the baker, and ask her why there is no bread.'],
  },
  {
    id: 'sack',
    title: 'A sack with a hole',
    open: ({ flags }) => flags.asked,
    solved: ({ had }) => had.includes('sack'),
    lines: [
      'The baker knows what it takes to mend one.',
      'The string is on the square, up in a tree. A needle is usually found in a haystack.',
      'Take the horseshoe over the door and use it on the haystack by the mill. Then use the needle, the string and the sack on each other.',
    ],
  },
  {
    id: 'dog',
    title: 'The dog on the flour',
    open: ({ flags, seen }) => flags.asked && seen.includes('mill'),
    solved: ({ flags }) => flags.dog === 'gone',
    lines: [
      'Ask the miller about him.',
      'He gets up for his name. Where would the name of a dog be written?',
      'Look at the kennel, and then call him Admiral.',
    ],
  },
  {
    id: 'flour',
    title: 'Flour for the baker',
    open: ({ flags, had }) => flags.dog === 'gone' && had.includes('sack'),
    solved: ({ flags }) => flags.fed,
    lines: ['Everything is ready now.', 'Give the mended sack to the miller, and the full one to the baker.'],
  },
];
