import { arranged, crossed, type Doing, dragon, father, george, happens, keeper, mother } from './state';

/** What leads from one part of the story to the next. */

/** The first time on the hill. */
export function meeting(turn: Doing): void {
  turn.set({ met: true });
  turn.say(
    happens('He’s as big as a barn, if a barn could cross its paws. He’s looking at the view.'),
    dragon('If you have come to throw something, I should so like to know what it is first.'),
  );
  turn.talk('first');
}

/** The next afternoon. St George is there, and has a list. */
export function afternoon(turn: Doing): void {
  turn.say(
    happens('My father only told the baker. By the next afternoon there are flags.'),
    'They’ve sent for St George.',
    keeper('Seven hens! One after the other, like peas! And our bell! The church bell! Swallowed whole!'),
    george('Seven hens. One bell.'),
    keeper('And my niece!'),
    happens('St George puts his pencil down.'),
    george('A niece. That is hard to overlook.'),
    'I had supper with him yesterday. He never said a word about a niece.',
  );
}

/** One of the three stories has turned out to be one. After the third St George wants to meet him. */
export function struck(turn: Doing): void {
  const count = crossed(turn.state.flags);
  if (count === 1)
    turn.say(george('So that is one thing that isn’t so. I am always glad when there is one.'));
  if (count === 2) turn.say(george('And that is two. Do you know, I am beginning to look forward to him.'));
  if (count < 3) return;
  turn.say(
    george('That was the whole list. There is nothing left on it but the dragon.'),
    george('I should like to meet him. Would he mind?'),
    'He’ll read you a poem.',
    george('Is it long?'),
    'Four lines.',
    george('Then I see no danger.'),
  );
  for (const item of ['oats', 'garland']) if (turn.has(item)) turn.drop(item);
  turn.set({ part: 3 });
  turn.go({ view: 'downs' });
  turn.say(
    happens('They look at each other. Each of them waits for the other to be dreadful.'),
    george('Good afternoon. I am so sorry about the spear. It goes with the horse.', { move: 'bows' }),
    dragon('Not at all. It is a beautiful spear. I am sure that this is the best end of it.'),
    'I give St George the poem. He reads it. Then he reads it again.',
    george('“The moon comes up and counts again.” Yes. I know that hour.'),
    dragon('You *do?* Are you awake then, too?'),
    george('The night before, always.'),
    happens('They’ve both forgotten that I’m there. I don’t mind at all.'),
    george('It is a pity about tomorrow. Everybody has been asked. They have *baked.*'),
    dragon('But I can’t fight him! He likes the last line!', { mood: 'afraid' }),
  );
  turn.talk('persuade');
}

/** One of the three things for the fight is there. After the third one the evening comes. */
export function settled(turn: Doing): void {
  if (arranged(turn.state.flags) < 3) return;
  // What is left over goes home.
  for (const item of ['straw', 'wetstraw', 'bracken', 'lace']) if (turn.has(item)) turn.drop(item);
  turn.say(
    george('Smoke, something red, and a Princess! I have been to large towns that couldn’t do it.'),
    'So that’s everything.',
  );
  turn.go({ variant: 'evening' });
  turn.say(
    happens('But nobody goes home. The three of us sit in the clover and look at the view.'),
    dragon('What do you do *afterwards?* When you have been somewhere, and it has all been seen to?'),
    george('I ride on.'),
  );
  turn.talk('evening');
}

/** The crowd is on the grass, and can see everything. */
export function morning(turn: Doing): void {
  turn.say(
    happens('By eleven the whole village is on the grass, with baskets. My mother’s got the best place.'),
    george('Did he sleep? He isn’t worried, is he? Please tell him that I am going to miss.', {
      mood: 'afraid',
    }),
    'He’s just asked me the same about you.',
    happens('St George rides out, as white as his plume. Everybody cheers. Then everybody waits.'),
  );
}

/** He is asleep in the road, and there is one light left. */
export function night(turn: Doing): void {
  turn.set({ part: 5, round: 0, trouble: false });
  turn.go({ view: 'village', variant: 'night' });
  turn.say(
    happens(
      'There is a banquet. The dragon talks to everybody, and everybody stays. He reads the poem eleven times.',
    ),
    happens('Late at night the last of them goes home. The dragon lies down where he is, which is the road.'),
    'I should have been home hours ago. But I promised to see him home first.',
  );
}

/** Three go up the road together, and there is a light in the window. */
export function home(turn: Doing): void {
  turn.set({ part: 6 });
  turn.go({ view: 'cottage', variant: 'night' });
  turn.say(
    happens(
      'There’s still a light in our window. My father is standing beside it. *Standing.* In his boots.',
    ),
    father('Evening.'),
    dragon('Good evening!', { mood: 'glad' }),
    mother('You’re late.'),
    happens('She says it to all three of us.'),
  );
}
