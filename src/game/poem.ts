import { type Doing, dragon, type Game, happens, type Puzzle } from './state';

/**
 * Lines Written Lying Down. The dragon has three holes in it, and what belongs there is what one sees from where he lies.
 * He cannot bear a wrong word, which is needed once more on the last night.
 */

type Gap = 'lies' | 'counts' | 'rises';
type Word = 'clover' | 'sheep' | 'moon' | 'chimneys' | 'giants' | 'mutton';

const word = (label: string) => ({ label, kind: 'words', quiet: true });

/** Whatever the Boy has looked at from up there. Three of them are right. */
export const words: Game['notes'] = {
  clover: word('clover'),
  sheep: word('sheep'),
  moon: word('moon'),
  chimneys: word('chimneys'),
  giants: word('giants'),
  mutton: word('mutton'),
} satisfies Record<Word, unknown>;

/** What he says of a word that is not the one. */
const HURTS: Record<Gap, Partial<Record<Word, string>>> = {
  lies: {
    sheep: 'Up to here in *sheep*. That was one winter, and we have agreed not to mention it.',
    moon: 'In *moon*? One is over the moon, or under it. One is never *in* moon.',
    chimneys: 'If I were up to here in *chimneys*, I should have noticed the soot.',
    giants: 'There never were any *giants*. I should have heard them.',
    mutton: 'Up to here in *mutton*. That is not a poem. That is a wish.',
  },
  counts: {
    clover: 'Counts his *clover*. The poor man. He would never get to bed.',
    moon: 'Counts his *moon*. One. And then he goes home, and it is a very short poem.',
    chimneys: 'His *chimneys*? They stay where they are. Nobody lies awake over chimneys.',
    giants: 'He may have thought that they were *giants*. He was tired. But they were not.',
    mutton: 'His *mutton*. That is what they are called later on. Not in front of them, please.',
  },
  rises: {
    clover: 'The *clover* comes up, I grant you. But it takes until April.',
    sheep: 'The *sheep* comes up and counts again? One sheep? Counts whom?',
    chimneys: 'I have watched that village for weeks. Not one *chimney* came up.',
    giants: 'The *giants* come up and count again. Now I shall not sleep either.',
    mutton: 'The *mutton* comes up. I sincerely hope not.',
  },
};

const RIGHT: Record<Gap, Word> = { lies: 'clover', counts: 'sheep', rises: 'moon' };

const verses: Puzzle = {
  title: 'Lines Written Lying Down',
  text: 'Three words are missing. I can try whatever I’ve looked at up here.',
  kind: 'verses',
  story: [
    'The sun goes down, the rooks go over,',
    'and I am up to here in {lies}.',
    'The shepherd counts his {counts}, and then',
    'the {rises} comes up and counts again.',
  ],
  gaps: {
    lies: { label: 'what he is up to here in', kinds: ['words'] },
    counts: { label: 'what the shepherd counts', kinds: ['words'] },
    rises: { label: 'what comes up', kinds: ['words'] },
  },
  answer: RIGHT,
  few: 0,
  tries: 'Read it to him',
  wrong: (turn, _, at) => {
    const filled = at as Partial<Record<Gap, Word>>;
    const gaps = Object.keys(RIGHT) as Gap[];
    if (gaps.some((gap) => !filled[gap])) {
      turn.vary('holes', [
        dragon('There is still a hole in it. I have got used to them, but they *are* holes.'),
        dragon('You read very well. You even read the hole.'),
      ]);
      return;
    }
    const wrong = gaps.filter((gap) => filled[gap] !== RIGHT[gap]);
    for (const gap of wrong.slice(0, 2)) {
      const hurts = HURTS[gap][filled[gap] as Word];
      if (hurts) turn.say(dragon(hurts, { mood: 'sad' }));
    }
    turn.vary(`hurts ${wrong.length}`, [
      dragon(
        [
          '',
          'But the rest of it! Only one word hurts now.',
          'Two of them hurt.',
          'I am afraid that it hurts all over.',
        ][wrong.length] ?? '',
      ),
    ]);
  },
  solved: (turn) => finished(turn),
  pass: 'Let him look for himself',
  passed: (turn) => {
    turn.say(
      'Look down. What are you lying in?',
      dragon('Clover! And sheep. And there is the… Do you know, I never looked. I was busy with the poem.'),
    );
    finished(turn);
  },
};

function finished(turn: Doing): void {
  turn.set({ poem: true, heard: true });
  // Nobody needs them any more, and the tools need not try the rest of the story once for every set of them.
  turn.forget(...Object.keys(words ?? {}));
  turn.say(
    happens('He says nothing at all. I count to nine.'),
    dragon('*Clover.* And I was lying in it.', { mood: 'glad' }),
  );
  turn.cue('slate');
  turn.say(
    happens('He scratches it on a slate with one claw, in very beautiful letters.'),
    dragon('You must have it. You were there when it was finished.'),
  );
  turn.give('poem');
  turn.say(
    'They’ll come with spears, you know. When they hear about you.',
    dragon('Will they come up here? All of them?', { mood: 'glad' }),
    dragon('Not the spears, naturally.'),
  );
  turn.talk('goodnight');
}

export const puzzles: Game['puzzles'] = { verses };

export const papers: Game['papers'] = {
  poem: {
    title: 'Lines Written Lying Down',
    kind: 'slate',
    pages: [
      'The sun goes down, the rooks go over,\nand I am up to here in clover.\nThe shepherd counts his sheep, and then\nthe moon comes up and counts again.',
    ],
  },
};
