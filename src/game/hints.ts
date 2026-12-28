import type { Game } from './state';

/** One for every problem, from a nudge to the answer. The last line is the answer itself. */
export const hints: Game['hints'] = [
  {
    id: 'saw',
    title: 'What did Father see?',
    open: ({ flags }) => flags.part === 1 && !flags.met,
    solved: ({ flags }) => flags.heard || flags.met,
    lines: ['Somebody in this room knows.', 'Talk to the quilt, and ask what he saw.'],
  },
  {
    id: 'supper',
    title: 'One eye shut',
    open: ({ flags }) => flags.part === 1 && (flags.heard || flags.met),
    solved: ({ flags }) => flags.fed,
    lines: [
      'What does one do with somebody who is new, and all by himself?',
      'My mother always has something left over, if she knows whom it is for.',
      'Talk to Mother, and give the hot supper to the dragon on the hill.',
    ],
  },
  {
    id: 'verses',
    title: 'Three holes in a poem',
    open: ({ flags }) => flags.part === 1 && flags.fed,
    solved: ({ flags }) => flags.poem,
    lines: [
      'He writes about what he sees from where he lies. He has only never looked.',
      'Look at what he is lying in, at who is sitting round him, and at the sky. Every word that you find can go into the poem.',
      'The words have to fit the sentence. What is one up to here in? What does a shepherd count? What comes up?',
      'Look at the clover, the sheep and the evening sky. Then talk to him: *clover*, *sheep*, *moon.*',
    ],
  },
  {
    id: 'hens',
    title: 'Seven hens',
    open: ({ flags }) => flags.part === 2,
    solved: ({ flags }) => flags.hens === 'seven',
    lines: [
      'They could be counted, if only they stood still.',
      'Hens stand still when there is something on the ground. It hangs by the horse.',
      'Take oats from the nosebag, and use them on the hens. If one is missing after that, listen.',
      'The seventh sits in St George’s helmet, on the bench. Click on it when the six have been counted.',
    ],
  },
  {
    id: 'bell',
    title: 'Not a sound since Tuesday',
    open: ({ flags }) => flags.part === 2,
    solved: ({ flags }) => flags.bell,
    lines: [
      'The bell is where it was. St George would only have to hear it.',
      'The rope is tied up too high for me. Somebody here has a much longer neck, and eats everything that is green.',
      'Take a piece of the garland, and use it on the bell rope. The horse does the rest. Or let Charlotte climb on your shoulders.',
    ],
  },
  {
    id: 'niece',
    title: 'The niece who was eaten',
    open: ({ flags }) => flags.part === 2,
    solved: ({ flags }) => flags.niece,
    lines: [
      'The innkeeper says that one is not to look in the stable.',
      'Charlotte would come out at once, if she believed that there is a dragon. She wants to see something of his.',
      'Give the poem to Charlotte in the stable.',
    ],
  },
  {
    id: 'persuade',
    title: 'Two who would rather not',
    open: ({ flags, talk }) => flags.part === 3 && talk?.id === 'persuade',
    solved: ({ flags, talk }) => flags.part > 3 || (flags.part === 3 && talk?.id !== 'persuade'),
    lines: ['He does not want honour. What did he miss, all those years?', 'Tell him about the banquet.'],
  },
  {
    id: 'smoke',
    title: 'One spark',
    open: ({ flags, talk }) => flags.part === 3 && talk?.id !== 'persuade',
    solved: ({ flags }) => flags.heap === 'ready',
    lines: [
      'It takes something that burns, and something that would rather not.',
      'At home there is something on the fire that only smokes. And my father knows how a shepherd makes a fire that one sees from far away.',
      'Dry straw from the village first, on the black spot by the cave. Then the wet bracken from home on top of it.',
    ],
  },
  {
    id: 'place',
    title: 'Where he would not notice it',
    open: ({ flags, talk }) => flags.part === 3 && talk?.id !== 'persuade',
    solved: ({ flags }) => flags.place,
    lines: [
      'He doesn’t know it himself. One has to try.',
      'Touch him here and there. When he stops talking, it was the wrong place.',
      'Click on the folds of his neck.',
    ],
  },
  {
    id: 'red',
    title: 'Something red',
    open: ({ flags }) => flags.part === 3 && flags.place,
    solved: ({ flags }) => flags.red,
    lines: [
      'It has to go round a neck, and to be seen from a horse.',
      'There is something very red at home. We do not mention it.',
      'Ask Mother for the red flannel petticoat, by clicking on it, and use it on the dragon.',
    ],
  },
  {
    id: 'princess',
    title: 'There ought to be a Princess',
    open: ({ flags, talk }) => flags.part === 3 && talk?.id !== 'persuade',
    solved: ({ flags }) => flags.princess,
    lines: [
      'It is the being captive that counts, says St George. The rest is lace. Who is a captive here?',
      'Somebody sleeps in a box in the stable. Asking for him nicely does not help. The innkeeper only believes what is dreadful enough.',
      'Tell the innkeeper that the dragon has asked for somebody, and that he said “round”. Charlotte gives you the lace curtain.',
      'Use the lace on the badger, and then the Princess on the big flat stone up on the hill.',
    ],
  },
  {
    id: 'evening',
    title: 'The last evening',
    open: ({ flags, talk }) => flags.part === 3 && talk?.id === 'evening',
    solved: ({ flags }) => flags.part > 3,
    lines: ['He says that he rides on. One could ask him about that.'],
  },
  {
    id: 'everything',
    title: '“I can see everything!”',
    open: ({ flags }) => flags.round === 1,
    solved: ({ flags }) => flags.round > 1 || flags.part > 4,
    lines: [
      'They complain that they can see too much. What did we lay before the cave against that?',
      'The heap needs a spark, and the dragon is afraid of so many people. Talk to him. Whom does he like to look at?',
      'Click on the dragon. Then talk to him again: “Look at me.” Or read him his poem.',
    ],
  },
  {
    id: 'about',
    title: '“What’s it about?”',
    open: ({ flags }) => flags.round === 2,
    solved: ({ flags }) => flags.round > 2 || flags.part > 4,
    lines: [
      'They want to know what the two of them have to fall out over. There is somebody for that on the stone.',
      'If she runs away, look where she is going, and why.',
      'Click on the Princess. Then get a pie from the innkeeper, and put it on the stone.',
    ],
  },
  {
    id: 'polite',
    title: '“More like a christening”',
    open: ({ flags }) => flags.round === 3,
    solved: ({ flags }) => flags.part > 4,
    lines: [
      'It must look as if it hurt. That is what the red is for.',
      'He has his chin on it. When did he put his head up, the last time? What did he hear?',
      'He would do it if they were shouting for him. Somebody has to be the first. Somebody who has wanted a dragon all along.',
      'Click on the red flannel. When St George can’t see it, talk to Charlotte. Or to Mother, who thinks that it is his throat.',
    ],
  },
  {
    id: 'road',
    title: 'A dragon in the road',
    open: ({ flags }) => flags.part === 5,
    solved: ({ flags }) => flags.part > 5,
    lines: [
      'Shouting does not help, and breakfast does not, either. What is there that he can’t bear?',
      'He can’t let a wrong word stand, not even when he is dead or asleep.',
      'Use the poem on him, and read it wrong.',
    ],
  },
];
