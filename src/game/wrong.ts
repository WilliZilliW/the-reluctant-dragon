import type { Reply } from '../engine/core/types';
import {
  another,
  charlotte,
  type Doing,
  dragon,
  father,
  george,
  type Hotspot,
  happens,
  keeper,
  mother,
} from './state';

/**
 * What one gets for trying a thing where it does not belong. By the thing, and then by the place or the person. A list is
 * said one after another. What is not here gets one of the replies of the thing in `OTHERWISE`.
 */
const WRONG: Record<string, Record<string, Reply>> = {
  supper: {
    father: father('If that’s for him, don’t tell me. If that’s for me, leave it by the boots.'),
    mother: mother('I know what is in it. I put it there. It isn’t *my* friend who is hungry.'),
    hearth: 'It has just come from there. It would be embarrassed.',
    shelf:
      'The books have been read over breakfast before. One can tell by the marmalade. But stew is another matter.',
    window: 'I hold it up at the window. If he can smell it from there he will think well of us already.',
    up: 'Yes. Up the hill, while it is hot.',
    sky: 'I hold it up. A rook looks interested.',
    vale: 'They all have one down there. This is the one that is missing up here.',
    cave: 'I put it down at the cave, and the echo says *mutton*, quite plainly. He is out here, though.',
    sheep: 'It’s mutton. I hide it behind my back and say that it is turnips.',
    stone: 'A good table. But he would have to get up, and he has only just crossed his paws.',
    clover: 'He has his salad already. He is lying in it.',
    home: 'My mother would ask me who has eaten it, and then look at the lid.',
  },
  poem: {
    father: father('Clover. Hm. That’s right enough, about the counting.'),
    mother: mother('What a hand he writes! And look at yours.'),
    shelf: 'Natural history, or fairy tales? It is a poem about sheep by a dragon. I keep it in my pocket.',
    hearth: 'It’s slate. It would not even burn. And he would know. I am sure that he would know.',
    window: 'It would keep the draught out. No.',
    flannel: 'A poem in a petticoat. My mother would wash it, and then it would be gone.',
    bracken: 'The beetle reads the first line, and walks on.',
    sky: 'I hold it up beside the sky. The sun is in it, the rooks are in it. He has left out the wind.',
    vale: 'They ought to hear it, down there. Then nobody would need a spear.',
    cave: ['I read it into the cave.', 'The echo says “clover”. It *does* have to have the last word.'],
    sheep: 'I read it to them. They have heard it. One of them moves her lips.',
    stone: 'Lines *Written Lying Down*. He did not need a table for it.',
    clover: 'I hold the slate down so that it can see itself mentioned.',
    heap: 'Not a poem. Not even a bad one.',
    'horse up here': 'He tries the edge of it. It isn’t green. He gives it back.',
    dragon: [
      dragon('Do you want me to read it? Now? Sit down, sit down!'),
      happens('He reads it with his eyes shut. At “clover” he waits a little, so that one can hear it.'),
    ],
    nose: dragon('Too near! I can only see the word “up”.'),
    neck: 'He has scales enough on. One more doesn’t change anything, and it slips off.',
    foreleg: 'The slate is cold. The hill giggles for a while.',
    belly: 'I don’t dare. He might roll over on it.',
    tail: 'The tail can’t read. It lives too far away from the head.',
    'george up here': george('I know it by heart now. I said it to the horse. He was very quiet.'),
    tower: 'A poem on a church tower. They would only ask who had paid for it.',
    rope: 'I could tie it to the end. Then it would hang there, and still nothing would ring.',
    curtain: 'I hold it against the window. Somebody inside breathes on the glass and tries to read it.',
    garland: 'It would look well among the leaves. But then the horse would have it.',
    pies: keeper('A penny! I don’t take poems!'),
    box: 'I read it to him through the lid. He turns over at the rhyme.',
    straw: 'If I put it down there I shall look for it until Michaelmas.',
    trough: 'Written in slate. It would float as well as one.',
    nosebag: 'The horse would think that somebody had written on his oats.',
    horse: 'He looks at the slate, and then at me. He has been given flowers in other towns.',
    helmet: 'I read her the last line. She counts what she is sitting on.',
    hens: 'They run together to hear it, and run apart again. That is what a hen thinks of verse.',
    keeper: [
      keeper('“Up to here in clover”? He’s *trampling* it! Write that down!'),
      'It was no use to him. He only hears what is dreadful.',
    ],
    george: [
      george('He wrote this? “And counts again…” Yes.', { mood: 'sad' }),
      george(
        'But I am afraid that a man may write well and still have eaten a niece. I have to see her first.',
      ),
    ],
    charlotte: charlotte(
      'I know it. “Up to here in clover.” Does he write one every day? Will there be one with me in it?',
    ),
    crowd: another('Read it out afterwards, boy! When there’s pudding!'),
    'fight mother': mother('Not now, dear. They are about to be polite to each other.'),
    'fight charlotte': charlotte('I know it! Is he going to say it? *Now?* With the spear?'),
    basket: keeper('I’ve told you! Pennies!'),
    captive: 'She has her nose in her lace. Princesses are not all fond of reading.',
    runaway: 'I hold the slate in her way. She goes round it.',
    'fight heap': 'It is needed for something else, if he forgets how he goes on.',
    'spare place': 'There is a poem in there already, somewhere behind the flannel, trying to be brave.',
    'fight george': george('Yes. I have been saying it to myself since four in the morning.'),
    'night inn': 'I would push it under the door for him, but he’d only charge for the clover.',
    'night bell': '“…comes up and counts again.” Somebody up there is counting as well. She says *hoo*.',
    banner: 'I hold the slate beside the sign. It is a pity that they can’t both be read by the same person.',
    'night table': 'He read it from that end of the table. Eleven times. The parson asked for the last two.',
    'night george': george(
      'If one reads it to him he only smiles. I have tried. It is so very *right*, you see.',
    ),
    light: 'She will want to hear it too. But she will want to see me first.',
    awake: father('I’d have put the ewe in.'),
    guest: george('I asked whether I might copy it. He said that I might copy it *twice.*'),
  },
  oats: {
    father: father('For me? I’m not *that* ill.'),
    mother: mother('Is that all that you’ve had since breakfast?'),
    hearth: 'It would be porridge. Then I should have to eat it.',
    shelf: 'The books are full of facts already. They don’t need oats.',
    dragon: dragon('One at a time? How interesting. I have never had a meal that took so long to begin.'),
    sheep: 'They get up, all of them, and come. I only had it in my pocket. I say that it was a mistake.',
    stone: 'A pocketful of oats on a stone. The rooks go over. Now one knows what they go over *for.*',
    clover: 'Oats in the clover. In August it would puzzle somebody.',
    rope: 'They fall down again. It would have to be something that *hangs.* Something with leaves on.',
    tower: 'The owl does not eat oats. She has told me so with one eye.',
    garland: 'He’d eat the garland first, and leave the oats for his manners.',
    pies: keeper('Those pies are *full!* Take that away!'),
    stable: charlotte('Oats? I get *pies*. Do I look like a horse?'),
    trough: 'Soup, for somebody who isn’t particular. I keep them dry.',
    straw:
      'Oats back into the straw. That is where they came from, and nobody would find them again but a hen.',
    nosebag: 'I could put them back. But I have thought of something better, or I am about to.',
    horse: 'He looks past the oats at the garlands. He has oats every day.',
    helmet:
      'She takes three, out of politeness, and stays where she is. She isn’t going to get up for oats. She has something under her.',
    keeper: keeper('I’ve got forty pies, and he brings me *oats!*'),
    george: george('Thank you, but I have had some. One shares, on the road.'),
    charlotte: charlotte('Is that for the hens? You have to throw it all in one place, or they only run.'),
    curtain: 'I throw one oat at the window. Somebody throws back a crumb.',
  },
  garland: {
    father: father('Is it Christmas?'),
    mother: mother('Very pretty. Where was it before you had it?'),
    hearth: 'Green oak. It would only sit there and hiss at my mother.',
    shelf: 'It would make them look as if they had won something. Perhaps they have. But I need it.',
    window: 'My mother looks at the garland, and at the window that she has cleaned. I take it down again.',
    dragon: [
      dragon('For *me?*', { mood: 'glad' }),
      'He tries it over one ear. Then he gives it back, because he can’t see it himself.',
    ],
    sheep: 'They have begun on the other end. I pull. They look at me as if it were *my* fault.',
    stone: 'Very festive. Now it looks as if somebody were going to make a speech.',
    clover: 'Green on green. It took me a while to find it again.',
    pies: 'Now they look as if somebody had died of them.',
    stable: charlotte('What’s it for? Is somebody getting married? Is it him?'),
    trough: 'It would keep fresh. But it has to be fresh somewhere else.',
    nosebag: 'If I put it in with the oats, he will never look at an oat again.',
    helmet: 'She pulls out one leaf, and puts it underneath. It was just what was missing.',
    hens: 'They run away from it. A hen has never been to a party that ended well.',
    keeper: keeper('Hang it up again! That’s for when he’s *won!*'),
    george: george('They always give me one. Then the horse and I look at each other.'),
    charlotte: charlotte(
      'You ought to put it somewhere where that horse has to stretch. He’s got such a neck!',
    ),
    tower: 'I am not tall enough to decorate a church. The bell rope would be lower down.',
    garland: 'One piece of garland, on a longer piece of garland. Nobody can see that anything has happened.',
  },
  straw: {
    father: father('Dry. Good. Now you want something wet for on top.'),
    mother: mother('Not on my floor! Is that for his *bed?* That’s hardly enough for one foot.'),
    hearth:
      'It’s gone up the chimney before I can let go, or nearly. I have kept most of it. It burns like *anything.*',
    shelf: 'Bookmarks for a hundred years. But I only need one armful of it, elsewhere.',
    flannel: 'That is how one makes a scarecrow. My mother has just said so, too.',
    bracken: 'Wet on dry. It would do that better up there than on my mother’s floor.',
    dragon: dragon('Is that for me to lie on? I have clover. You might ask George.'),
    'george up here': george(
      'Straw burns very prettily. But it is over so soon. I have seen people ask for their money back.',
    ),
    sheep: 'They look at it, and then at the clover, and then at me, and pity me.',
    stone:
      'A captive ought to sit on straw. It’s a good thought. But first there would have to be a captive.',
    'horse up here': 'He takes one straw, and puts it back.',
    clover:
      'He is up to here in clover. If he were up to here in straw as well, the poem would have to be begun again.',
    cave: 'It would be comfortable. But it would burn in there as fast as out here, and nobody would see it.',
    keeper: keeper('That’s my straw! That’s… What do you want for it?', { mood: 'cross' }),
    charlotte: charlotte('Are you making a bed? A nest? Is it a trap?'),
    helmet: 'I offer her some for the nest. She takes a long time to choose.',
    hens: 'All of them are standing in it before I have put it down. I need it back, I say. They need it too, they say.',
    box: 'I push some in to him, through the slats. He pulls it over himself without waking.',
    straw: 'I put straw to straw. It is the beginning of a haystack, but I have no time.',
    pies: keeper('No straw in the pies! There’s *enough* in the pies!'),
  },
  wetstraw: {
    father: father('Wet. That’s for on top. Where’s your dry?'),
    mother: mother('You’re dripping. *It’s* dripping. Out!'),
    hearth: 'She has enough in there that doesn’t burn.',
    dragon: dragon('How cool it is! Is it medicine?'),
    'george up here': george('That will smoke, if there is something under it that burns.'),
    sheep: 'They have eaten worse, they say, but not on purpose.',
    keeper: keeper('What have you done with my straw?'),
    charlotte: charlotte('Why’s it wet? Did it fall in? Did *you?*'),
    trough: 'It can’t get any wetter. It has reached the end of wet.',
    stone: 'Now the stone is wet as well, and nobody will want to be a captive on it.',
    straw: 'If I put it there, all of it will be wet, and I need some of each.',
    helmet: 'She gets up, looks at it, looks at me, and sits down again on what she had.',
    hens: 'They don’t come. A hen can tell.',
    bracken: 'Wet on wet. My mother asks whether I am trying to grow something.',
    'horse up here': 'He would like it dry, or green, or not at all.',
  },
  bracken: {
    father: father('That’s what your mother burns. It’s good for smoke and bad for tempers.'),
    mother: mother('Don’t bring it *back!* I have just found the kettle again.'),
    hearth: 'It has just come out of there, with my mother’s thanks.',
    shelf: 'Between two pages, for the natural history. It drips on the Fishes. They don’t mind.',
    dragon: dragon('Leaves? For *me?* They are rather wet. But they are from you.'),
    'george up here': george('That is what I call smoke. It would only want something under it that burns.'),
    sheep: 'Sheep don’t eat bracken. That is why there is so much of it, my father says.',
    stone: 'There came a time when giants sat down on something wet. It explains why they left.',
    clover: 'Wet leaves on dry clover. He would lie in it and say “How fresh”, and have a cold tomorrow.',
    cave: 'He has had four hundred years of damp in there. He doesn’t need more.',
    'horse up here': 'Green! But he takes only one bite. Then he stands and thinks about it for a long time.',
    keeper: keeper('What’s that? Is that what he *eats?* Is that all that’s *left* of somebody?'),
    charlotte: charlotte('Is it for hiding in? I hid in some once. There was somebody in it already.'),
    trough: 'It’s wet enough. It came in out of the rain.',
    straw: 'Better not here. If it all gets wet there’ll be nothing left that burns.',
    helmet: 'She has oak leaves in mind, or feathers. She doesn’t say so, but one feels it.',
    hens: 'A beetle walks out of it. Then there is no beetle. It all went very fast.',
    box: 'He smells it in his sleep, and his feet begin to walk. It must be what home smells of.',
    pies: 'Now they look as if they had been dug up.',
  },
  flannel: {
    father: father(
      'That’s your mother’s. Put it back before she… Does she know? Then put it back *quicker.*',
    ),
    mother: mother('Twice round, and not too tight. Has he got anybody to rub his chest?'),
    hearth: 'It has only just got dry.',
    'george up here': [
      george('It is a splendid red. Whose…?'),
      'My mother’s.',
      george('Then I have seen nothing, and I shall aim with great respect.'),
    ],
    sheep: 'It would be easy to count that one.',
    stone: 'A red stone. St George rides at it before I can explain. He is very sorry.',
    heap: 'It wouldn’t smoke. It would only *smoulder*, and so would my mother.',
    'horse up here': 'He is not a bull. He only looks at it as one looks at something that isn’t green.',
    clover: 'One could see it from the village. That is just what must not happen before tomorrow.',
    cave: 'He would find it, and be so pleased that he had visitors who hang up their washing.',
    keeper: [
      happens('I have hidden it under my jacket. He looks at the jacket.'),
      keeper('*What* have you got there? Is it dreadful?'),
    ],
    charlotte: charlotte('Is that a *petticoat?* Whose? What’s he want with a petticoat?'),
    helmet: 'She would sit on it until spring.',
    hens: 'They all stop and look. They have never seen a hen of that size.',
    trough: 'It would run. Then we should have a red horse, and I should have to explain that as well.',
    box: 'He would be a Cardinal, and we have not been asked for one.',
    pies: keeper(
      '*Red!* That’s the stuff! That’s what they’re coming for! Where did you… No, don’t tell me!',
    ),
  },
  lace: {
    father: father('Who’s getting married?'),
    mother: mother('That’s from the inn. It wants washing. Give it here… No? Then don’t drag it.'),
    window:
      'My mother says that whoever wants curtains has something to hide. She looks at the hill while she says it.',
    dragon: [
      dragon('Is it for me? Does it go over the eyes?'),
      'There is enough for one ear. He would need the curtains of a whole town.',
    ],
    'george up here': george('That is the rest. Now you only want the captive.'),
    sheep:
      'A sheep in lace. One can’t see where the one ends and the other begins. And she isn’t a captive. She can go when she likes.',
    'horse up here': 'He looks like the bride, and seems to know it. St George turns away and coughs.',
    clover: 'It looks as if somebody had lost a wedding here.',
    keeper: keeper('That’s *lace*, that is! That’s from Nottingham! Be careful with it!'),
    charlotte: charlotte('On *me?* I’ve told you. I’m not a captive. He is.'),
    helmet:
      'Now one can’t see that there is a hen in it. She can’t see that there is anybody else. Both are content. I take it away.',
    hens: 'Six brides. They fall out at once. I take it away again.',
    box: 'I can lay it over the lid, but not over *him*. The key is round the innkeeper’s neck.',
    trough: 'My mother would do it with soap.',
    pies: 'That is how they do it in Paris, my book says. The flies are the same.',
    heap: 'It would burn like a dream, and we should have a very poor Princess.',
    nose: 'He sneezes. The lace has gone up and is coming down. I catch it.',
  },
  badger: {
    father: father('I’ve seen him. He goes home past the sheep of a morning. Very steady.'),
    mother: mother('Put him down. No, *not* on the bed. Has he eaten?'),
    hearth: 'He would like that. He would stay until March, and I need him tomorrow.',
    shelf: 'Natural history. He wouldn’t fit between the Fishes and the Birds.',
    flannel: 'A *red* badger. She would hardly look captive. She’d look like a colonel.',
    dragon: [
      dragon('He is asleep? How well he does it! I shall whisper.'),
      dragon('Does he always have that stripe on, or is it for tomorrow?'),
    ],
    'george up here': [
      'Could you set him free?',
      george('Gladly, if he were a Princess. But by the rules I can only do it for a Princess.'),
    ],
    cave: 'He could go home from here. But then they would fetch him again. The innkeeper has two dogs, and a box.',
    sheep: 'They know him. He goes past every morning. They wonder why he is being carried.',
    clover:
      'I put him down in the clover, and he goes on sleeping there. I pick him up again. He is heavier than before.',
    'horse up here': 'They look at each other, or would, if one of them were awake.',
    heap: 'Nobody is going to be set on fire. Least of all somebody who is asleep.',
    keeper: keeper('Take him *away!* What if he changes his mind, and wants something rounder?', {
      mood: 'afraid',
    }),
    charlotte: charlotte(
      'You’ve *got* him! Is he soft? He’s a captive, you know. A real one. He only wants something to wear.',
    ),
    straw: 'He has had straw. He has had enough of straw.',
    trough: 'One doesn’t wake people with water. He has done nothing to me.',
    helmet: 'It’s taken.',
    hens: 'They all go up on the roof of the stable, and look down, and count us.',
    pies: 'His nose moves. He is fast asleep, but his nose has begun to walk. I take him away quickly.',
    curtain: 'He in lace? …Yes. *He* in lace.',
  },
  princess: {
    father: father('Pleased to meet you, miss.'),
    mother: [
      mother('Who is this? She doesn’t look well. She’s all nose.'),
      mother('Bring her in out of the draught.'),
    ],
    hearth: 'With that lace? One spark, and we should have a very short Princess.',
    dragon: dragon('How do you do! …She is shy. I was, too. It took me four hundred years.'),
    'george up here': [
      george('Madam.', { move: 'bows' }),
      george('But she must be a captive somewhere where one can *see* it. Somewhere high, if you have it.'),
    ],
    clover: 'One wouldn’t see her for the clover. She’s not very high.',
    cave: 'Then nobody would see her. A captive has to sit where they can be sorry for her.',
    sheep: 'They get up for her. All of them. I didn’t know that sheep did that.',
    heap: 'She sits on the *stone*. This is the part that burns.',
    'horse up here': 'He bows. He has met a good many. He has even met a cow.',
    keeper: [
      happens('He takes his hat off.'),
      keeper('A Princess! In my street! And I haven’t got a curtain up!'),
      'He really doesn’t see it. He sees lace.',
    ],
    charlotte: charlotte('Oh, *look* at him! …At her. She’s beautiful. You mustn’t let her walk, though.'),
    helmet: 'The hen looks at her for some time. She knows. She’ll not say anything.',
    hens: 'They don’t know whether to run or to curtsey. Half do the one, and half the other.',
    pies: 'Her nose goes up. I didn’t know that a Princess could pull like that. We go away from here.',
    trough: 'She sees herself in it, or would, if she were awake.',
    straw: 'She has slept on straw long enough.',
  },
  pie: {
    crowd: another('A penny? No? You’re only *showing* it to me?'),
    'fight mother': mother(
      'Have you paid for that? Then give it to somebody who needs it. She’s going past.',
    ),
    'fight charlotte': charlotte('Not me! *Her!* Quick!'),
    basket: keeper('No, no! Once it’s sold it’s sold!'),
    'fight heap': 'Smoked pie. In another year, perhaps.',
    'fight dragon': dragon('Thank you, but not while I am working. Will there be some afterwards?'),
    'spare place': 'He would not notice it there. That is the trouble with the place.',
    'fight george': george('I never can, on the day. But she looks as if she could.'),
  },
};

/** What a thing gets where nothing better is known. */
const OTHERWISE: Record<string, Reply[]> = {
  supper: [
    'It’s for somebody who hasn’t eaten.',
    'It’s getting cold while I try things.',
    'My mother said: straight, and don’t let him wait.',
  ],
  poem: [
    'I read a line of it aloud. Nothing here has been waiting for it.',
    'It is a very good poem. But it isn’t for *that.*',
  ],
  oats: [
    'I hold out a hand full of oats. If it had a beak, it would be interested.',
    'A pocketful of oats wants somebody who is hungry, and not very clever.',
  ],
  garland: [
    'It looks better with leaves on. But that is all that it does.',
    'Festive. I take it off again. There’s somebody who’d like it more.',
  ],
  straw: [
    'Some of it falls out. It does that everywhere. I am leaving a trail.',
    'Straw is for lying on, or for burning. Here it would only be untidy.',
  ],
  wetstraw: [
    'It drips. That is all that it wants to do here.',
    'Wet straw is good for one thing, and this isn’t the thing.',
  ],
  bracken: ['It drips, and lets go of a beetle.', 'It’s good for smoke, and here nobody wants any.'],
  flannel: [
    'It is very red. I put it away before anybody asks.',
    'It is for somebody’s neck. My mother said so. I only didn’t say no.',
  ],
  lace: [
    'Very elegant. And nobody is any more captive than before.',
    'With lace on, everything looks as if it were waiting for somebody.',
  ],
  badger: [
    'He is asleep. Wherever I put him, he is asleep there.',
    'I hold him up to it. He snores at it, kindly.',
  ],
  princess: [
    'A Princess ought not to be carried about so much.',
    'She has nothing to do here, and does it very quietly.',
  ],
  pie: [
    'There is somebody who wants it far more than that.',
    'It’s warm. She has turned her nose this way. Quick!',
  ],
};

/** The reply for whatever has none of its own at the place. */
export function wrong(turn: Doing, item: string, { id, kind, click }: Hotspot): void {
  const own = WRONG[item]?.[id];
  if (own !== undefined) {
    turn.say(...(Array.isArray(own) ? own : [own]));
    return;
  }
  // Whoever takes a thing to a door wants to go through it.
  if (kind === 'go') click(turn);
  else turn.vary(`wrong ${item}`, OTHERWISE[item] ?? ['No.'], 'again');
}

/** For the tests: whatever is written here and can never be heard, because there is no such thing or place. */
export const written = WRONG;
