import type { Texts } from '../engine/core/phrase';

/**
 * Every text of the game beside itself in another language. `tools/texts.mjs` writes this file again and keeps what is
 * translated. What is empty is not translated yet. A name can have forms: `{ name: 'lamppu', all: 'lampulle' }`.
 */
export const texts: Texts = {
  // ---- the opening screen
  'The Reluctant Dragon': '',
  'After the story by Kenneth Grahame': '',

  // ---- carried, supper
  'Mutton stew, in a cloth. It’s still hot. I’ve had mine. I’m only looking.': '',

  // ---- carried, garland
  'An arm’s length of oak leaves on a string. Wherever I hold it, the horse can see it.': '',

  // ---- carried, oats
  'Oats. Some of them have already found the hole in the pocket.': '',

  // ---- carried, bracken
  'Wet through. It’ll never burn on its own. On top of something that does, it could spoil a whole day.': '',

  // ---- carried, lace
  'White lace, with ferns on it. St George says it’s only the rest. But you do see the rest first.': '',
  'Over the ears, and round, and a bow at the back. He doesn’t wake up.': '',
  'And there she is. *She’s* asleep, too.': '',

  // ---- carried, straw
  'Bone dry. I shouldn’t say anything warm to it.': '',

  // ---- carried, flannel
  'My mother’s good flannel. It’s as red as a shout.': '',

  // ---- carried, wetstraw
  'Straw that’s been in the trough. It would sulk on any fire.': '',

  // ---- carried, badger
  'A captive. He doesn’t know it. He’s dreaming, and one foot is going home.': '',

  // ---- carried, princess
  'White lace, a drooping head, and rather a long nose. She snores a little. It must be sorrow.': '',

  // ---- carried, pie
  'A pie, for a lady. You could smell it from the stone.': '',

  // ---- cottage, shelf
  'Natural history on the left, fairy tales on the right. After today a few of them will have to change sides.':
    '',
  'Most of them are borrowed. The parson says I can bring them back when I’m old.': '',
  'They’ve been read over breakfast before. You can tell by the marmalade. But stew’s another matter.': '',
  'Natural history, or fairy tales? It’s a poem about sheep, by a dragon. I keep it in my pocket.': '',
  'It would make them look as if they had won something. Perhaps they have. But I need it.': '',
  'The books don’t want oats. The mice behind them would.': '',
  'I could press it between two pages. It drips on the Fishes. They don’t mind.': '',
  'The fairy tales are full of red things. They all belong to somebody who should have stayed at home.': '',
  'It hides the fairy tales nicely. But I know where they are.': '',
  'Bookmarks for a hundred years. But I need it for something else.': '',
  'The books have been damp once. The Birds have never been the same.': '',
  'Natural history. He won’t fit between the Fishes and the Birds.': '',
  'She’s in here eleven times. She never looks like this.': '',

  // ---- cottage, window
  'The hill, with the sun going down behind it. It’s longer than it was last week.': '',
  'My mother cleans it every Saturday, so that she can see who’s late.': '',
  'I hold it up at the window. If he can smell it from there, he’ll think well of us already.': '',
  'Flags, all the way down to the inn. I make it nine. My father won’t look, so he makes it none.': '',
  'It would keep the draught out. No.': '',
  'My mother looks at the garland, and at her clean window. I take it down again.': '',
  'The sparrows on the sill are very much in favour.': '',
  'There are two of them up there now, a long one and a short one. The short one is listening.': '',
  'It drips on the sill. My mother says a word that I didn’t know she knew.': '',
  'They’d see it from the road. We don’t mention it, and we don’t put it in the window either.': '',
  'My mother says that people with curtains have something to hide.': '',
  'The sparrows would have it all by tomorrow.': '',
  'It runs down the glass. My mother cleans that on Saturdays.': '',
  'I hold him up to see the view. He snores a round patch on the glass.': '',
  'She looks out for her rescuer. That is, her nose points that way.': '',
  'There’s an eye in the window. It’s reading the bookshelf.': '',
  'It fills the window from side to side. It winks.': '',

  // ---- cottage, hearth
  'Mutton stew. There’s always some left over, and my mother always knows who for.': '',
  'A hook for the kettle, and a hook for my father’s hat. The hat’s having a quiet week.': '',
  'The fire’s nearly out. My mother’s waiting up for the pot.': '',
  'It’s just come from there.': '',
  'She’s burning wet bracken. There’s no flame at all, only smoke. You can’t see the kettle.': '',
  'Somewhere in there my mother is telling the kettle what she thinks of it.': '',
  'It’s slate. It wouldn’t even burn. And he’d know. I’m sure he’d know.': '',
  'Green oak. It would only sit there and hiss at my mother.': '',
  'It’d be porridge. Then I’d have to eat it.': '',
  'Now that the wet bracken’s gone, you can see the kettle. It was there all the time.': '',
  'It’s just come out of there. My mother can see again.': '',
  'It has only just got dry.': '',
  'One spark, and it’s a very expensive smell.': '',
  'One straw’s gone up the chimney before I can let go. It burns like *anything.*': '',
  'There’s enough in there already that doesn’t burn.': '',
  'He’d like that. He’d stay till March, and I need him tomorrow.': '',
  'With all that lace on? She’d go up like the straw.': '',
  'She’s put the kettle on again. For five, she says, and a bucket.': '',

  // ---- cottage, father
  // Father:
  'Shut the door.': '',
  // Nobody with a name, or the hero:
  'A quilt, with a pair of boots at one end. My father’s in there somewhere.': '',
  // Father:
  'Is it shut?': '',
  'If that’s for him, don’t tell me. If that’s for me, leave it by the boots.': '',
  'What’s all that noise?': '',
  'Clover. Hm. That’s right enough, about the counting.': '',
  'Is it Christmas?': '',
  'For me? I’m not *that* ill.': '',
  'Is he still up there?': '',
  'That’s what your mother burns. It’s good for smoke and bad for tempers.': '',
  'Your mother’s cold, and won’t say why.': '',
  'That’s your mother’s. Put it back before she… Does she know? Then put it back *quicker.*': '',
  'Who’s getting married?': '',
  'Dry. Good. Now you want something wet for on top.': '',
  'Wet. That’s for on top. Where’s your dry?': '',
  'I’ve seen him. He goes home past the sheep of a morning. Very steady.': '',
  'Pleased to meet you, miss.': '',

  // ---- cottage, mother
  // Mother:
  'Ask your father what he saw. He’s been telling it to the pillow all day, and the pillow won’t say.': '',
  // Nobody with a name, or the hero:
  'My mother. She isn’t afraid of anybody who hasn’t had his supper.': '',
  // Mother:
  'All alone up there. Has he eaten? Has anybody *asked* him?': '',
  'It’s only what we had ourselves. Hold it straight, and don’t keep him waiting.': '',
  // Nobody with a name, or the hero:
  'She ties a cloth round the pot. It’s hot, and heavy, and smells of mutton.': '',
  'There’s a dragon on the hill. He hasn’t had any supper.': '',
  // Mother:
  'And you *left* him there?': '',
  'Is that still here? It was hot when I gave it you.': '',
  'I know what’s in it. I put it there. It isn’t *my* friend who’s hungry.': '',
  'Did he eat it all? Well, then.': '',
  'I don’t say he isn’t nice. I say we don’t know his people.': '',
  'There you are. Have you eaten? What are all those flags for?': '',
  'What a hand he writes! And look at yours.': '',
  'Very pretty. Where was it before you had it?': '',
  'Is that all you’ve had since breakfast?': '',
  'Your friend has company, I see. Have they had anything hot?': '',
  'Don’t bring it *back!* I’ve only just found the kettle.': '',
  'Twice round, and tie it at the back. Why are you still here?': '',
  'Twice round, and not too tight. Has he got anybody to rub his chest?': '',
  'That’s from the inn. It wants washing. Give it here… No? Then don’t drag it.': '',
  'Not on my floor! Is that for his *bed?* That’s hardly enough for one foot.': '',
  'You’re dripping. *It’s* dripping. Out!': '',
  'Put him down. No, *not* on the bed. Has he eaten?': '',
  'How is his poor throat?': '',
  'Who is this? She doesn’t look well. She’s all nose.': '',
  'Bring her in out of the draught.': '',
  'Sit down, all of you. Those who can.': '',

  // ---- cottage, up
  'He’s as big as a barn, if a barn could cross its paws. He’s looking at the view.': '',
  // Dragon:
  'If you have come to throw something, I should so like to know what it is first.': '',
  // Nobody with a name, or the hero:
  'The door to the hill. There’s a bolt on it. Nobody has shot it, in case somebody wants to come in.': '',
  'Yes. Up the hill, while it’s hot.': '',

  // ---- cottage, talk father
  // an answer:
  'What did you see up there?': '',
  // Father:
  'Scales.': '',
  'Big as the barn. Sat there by the cave, looking at the view.': '',
  'He wished me a good evening.': '',
  // Nobody with a name, or the hero:
  'And what did you say?': '',
  // Father:
  'I said it on the way down.': '',
  // Nobody with a name, or the hero:
  'Scales, and good manners? Then he’s a *dragon*. I’ve got him on the shelf.': '',
  // Mother:
  'All alone up there? And has he eaten?': '',
  // an answer:
  'What about your sheep?': '',
  // Father:
  'Still up there. *Listening* to him. That shows you what sheep know.': '',
  // an answer:
  'I’ll go up and have a look.': '',
  // Father:
  'I don’t hold with it.': '',
  'Take your scarf.': '',
  // an answer:
  'Did he do anything to you?': '',
  // Father:
  'I’ve nothing against him. I’ve nothing against the sea, either. I don’t go and stand in it.': '',
  // an answer:
  'Who did you tell about him?': '',
  // Father:
  'Nobody. Only the baker.': '',
  // Nobody with a name, or the hero:
  'That *is* everybody.': '',
  // an answer:
  'They’ve sent for St George.': '',
  // Father:
  'Did he look at the sheep? You can tell a man by how he looks at sheep.': '',
  // an answer:
  'I have to go.': '',
  'How do you make a fire that smokes?': '',
  // Father:
  'Dry below. Wet on top.': '',
  'They’ll see it on the next hill. Why?': '',
  // Nobody with a name, or the hero:
  'It’s for a friend.': '',
  // Father:
  'I don’t hold with it. Mind your eyebrows.': '',
  // an answer:
  'He says good evening to you.': '',
  // Father:
  'Does he.': '',
  // Nobody with a name, or the hero:
  'Nothing moves under the quilt for some time.': '',
  // Father:
  'He never heard mine, then.': '',

  // ---- cottage, flannel
  'My mother’s red flannel petticoat, hung up to dry. We don’t mention it.': '',
  'It’s the reddest thing in three parishes, and only three people know.': '',
  'A poem in a petticoat. My mother would wash it.': '',
  'Red and green. Now it *is* Christmas.': '',
  'It has no pocket. I’ve looked.': '',
  // Mother:
  'And what do you want with my good flannel?': '',
  // Nobody with a name, or the hero:
  'I don’t know where it goes yet.': '',
  // Mother:
  'Then it stays where it is till you do.': '',
  // Nobody with a name, or the hero:
  'It’s for my friend. To go round his neck.': '',
  // Mother:
  'A sore throat! With a neck like that! And you stand there and say nothing!': '',
  // Nobody with a name, or the hero:
  'I haven’t told her anything that isn’t true. She did the rest herself.': '',
  'The flannel’s only just dry.': '',
  'My mother’s flannel, with lace round it. She looks at it a little too long. I take it off again.': '',
  'That’s how you make a scarecrow. My mother’s looking at me.': '',
  'My mother’s eyebrows say no.': '',
  'A *red* badger. She would hardly look captive. She’d look like a colonel.': '',
  'White lace and red flannel. She’d look like a birthday cake.': '',

  // ---- cottage, bracken
  'Bracken for the fire. It came in out of the rain this morning, and brought most of the rain along.': '',
  'It’s dripping. A beetle has moved out, and is waiting by the wall till it’s over.': '',
  'The beetle reads the first line, and walks on.': '',
  'Oak leaves on bracken. My mother would burn the lot.': '',
  'The beetle takes one, and has to put it down again.': '',
  'May I have some of the bracken?': '',
  // Mother:
  'Take it, take it! It won’t burn. All it does is smoke.': '',
  // Nobody with a name, or the hero:
  'It’d be wet again, and my mother would be… No.': '',
  'The beetle walks along the edge, all the way round. He’s never seen such a road.': '',
  'Wet on dry. That’s right. But not on my mother’s floor.': '',
  'Wet on wet. My mother asks if I’m trying to grow something.': '',
  'His nose goes into it at once, and he sighs. It’s what his own bed is made of.': '',
  'She puts her nose in it, and one foot starts scratching. That isn’t what Princesses do.': '',

  // ---- cottage, down
  'The door to the road. You can hear the innkeeper from here, whether you want to or not.': '',

  // ---- cottage, talk mother
  // an answer:
  'For St George. He’s to fight the dragon.': '',
  // Mother:
  'Not on an empty stomach, I hope?': '',
  'Neither of them.': '',
  // an answer:
  'Do you think he’s dangerous?': '',
  // Mother:
  'He sent the pot back washed.': '',
  // an answer:
  'I’ll be home in time.': '',
  // Mother:
  'You’ll be home when you’re home, and I shall be sitting up.': '',
  // an answer:
  'What’s all this smoke?': '',
  // Mother:
  'That’s the bracken. It’s wet. It does nothing but sulk and smoke.': '',
  // an answer:
  'Would you like to be a Princess?': '',
  // Mother:
  'On a washing day?': '',
  // an answer:
  'Will you come tomorrow?': '',
  // Mother:
  'I shall sit in front. If anybody is hurt I want to see who did it.': '',
  'That goes for both of them.': '',

  // ---- cottage, awake
  // Father:
  'Nice evening.': '',
  // Nobody with a name, or the hero:
  'He’s standing up. He’s taller than I remembered.': '',
  // Father:
  'I’d have put the ewe in.': '',

  // ---- cottage, guest
  // St George:
  'She has asked me whether I take one egg or two. I had to sit down for a moment.': '',
  // Nobody with a name, or the hero:
  'He’s taken his boots off, and put them next to my father’s.': '',
  // St George:
  'I asked whether I might copy it. He said that I might copy it *twice.*': '',

  // ---- downs, talk first
  // an answer:
  'Good evening. I’m the shepherd’s boy.': '',
  // Dragon:
  'Good evening! There, you see how easy it is? The last gentleman ran.': '',
  // Nobody with a name, or the hero:
  'That was my father.': '',
  // Dragon:
  'He has a very good stride.': '',
  'Forgive me, I keep one eye shut until supper. I am no company before supper.': '',
  'It has been some time now. About four hundred years.': '',
  // an answer:
  'I haven’t brought anything to throw.': '',
  // Dragon:
  'Nothing at all? Well! That is a beginning.': '',
  'Forgive me, I keep one eye shut until supper. I am no company before… Is that *mutton?*': '',

  // ---- downs, sky
  'The sun’s nearly gone. On the other side the moon’s coming up. Nobody else has noticed.': '',
  'I hold it up. A rook looks interested.': '',
  'That’s a *thing.* I’ll keep the word for him.': '',
  'The moon’s up. It’s looking at the sheep, and seems to have got to nine.': '',
  'Blue, with rooks in it. They go over in the evening. Just now they’re only going about.': '',
  'I hold it up beside the sky. The sun’s in it, the rooks are in it. He’s left out the wind.': '',
  'I throw it up. A rook catches it, thinks better of it, and lets go.': '',
  'I throw a few up. None of them comes down. Rooks.': '',
  'I shake it. For a moment there’s a small rainbow.': '',
  'The wind blows it out like a sail. For a moment I think we’re all going.': '',
  'The wind takes a straw, and carries it off, right over the hill.': '',
  'Red sky at night, my father says. But it’s afternoon.': '',
  'I shake it. It rains, a little, on me.': '',
  'I hold him up to it. In the middle of the day he’d think it was a mistake.': '',
  'I hold her up. She doesn’t weigh what a Princess weighs. I don’t know what they weigh.': '',

  // ---- downs, vale
  'Our village, very small. Forty chimneys, and a supper under every one.': '',
  'They’ve all got one down there. This is the one that’s missing up here.': '',
  'The village has its flags out. From up here it looks like washing.': '',
  'They ought to hear it, down there. Then nobody would need a spear.': '',
  'They’ve got plenty of it down there. It’s all up for St George.': '',
  'One pocketful, for a whole village? They’ve got pies.': '',
  'There’s a whole hillside of it between here and there. This is the wettest.': '',
  'Seen through lace, the whole village looks as if it’s snowing.': '',
  'That’s where it’s from. It’s come up here to be useful.': '',
  'I hold it up. Down there, far away, my mother comes out and looks up here. I hide it.': '',
  'I hold it up, and let it drip in the direction of the village.': '',
  'I hold him up so that he can see it. He lives just behind that wood. He doesn’t wake up.': '',
  'It could all be hers, if anybody asked no questions.': '',

  // ---- downs, cave
  'It goes in a long way. It smells of stone, and of somebody who’s been on his own.': '',
  'I could leave it in the cave for later. But he’s out here, and he’s hungry now.': '',
  'I read it into the cave.': '',
  'The echo says “clover”. It *does* have to have the last word.': '',
  'He’d like that. But I need it for something that’s hard to reach.': '',
  'I throw one in. The echo makes it sound like a sackful.': '',
  'It’s damp enough in there. He’s only just got out of it.': '',
  'A curtain for his cave. “Then I could draw it, and be *out*,” he says.': '',
  'It’d burn in there as fast as out here, and nobody would see it.': '',
  'He’d be so pleased. He’d think somebody was moving in.': '',
  'It’s wet enough in there. He’s told me about it.': '',
  'He could go home from here. But they’d only fetch him back. The innkeeper’s got two dogs, and a box.': '',
  'Nobody would see her in there. A captive has to sit where they can be sorry for her.': '',

  // ---- downs, sheep
  'My father’s sheep. They’ve sat down in a half circle, as if somebody had promised them a reading.': '',
  'It’s mutton. I hide it behind my back, and say it’s turnips.': '',
  'They’ve moved closer to him. At night they sleep along his side, where it’s warm.': '',
  'I read it to them. They have heard it. One of them moves her lips.': '',
  'They’ve started on the other end. I pull. They look at me as if it was *my* fault.': '',
  'They all get up and come. I put it back in my pocket, and say it was a mistake.': '',
  'Sheep don’t eat bracken. That’s why there’s so much of it, my father says.': '',
  'A sheep in lace. You can’t tell where one stops and the other starts. And she isn’t a captive. She can go when she likes.':
    '',
  'They look at it, and then at the clover, and then at me. They’re sorry for me.': '',
  'That one would be easy to count.': '',
  'They won’t touch it. They’ve got clover.': '',
  'They know him. He goes past every morning. They wonder why he’s being carried.': '',
  'They get up for her, all of them. I didn’t know sheep did that.': '',

  // ---- downs, stone
  'A big flat stone. They say giants put it there, and then went off to look for another.': '',
  'It’d make a good table. But then he’d have to get up, and he’s only just crossed his paws.': '',
  'It’s as high as a table. If you put anybody up there, you’d see them from everywhere.': '',
  'Lines Written *Lying Down.* He didn’t need a table.': '',
  'Very festive. Now it looks as if somebody’s going to make a speech.': '',
  'A pocketful of oats on a stone. The rooks go over. Now I know what they go over *for.*': '',
  'Now it’s a wet stone. Perhaps that’s why the giants left.': '',
  'A stone in lace.': '',
  'St George takes off his hat to it. Then he comes closer, and puts it on again.': '',
  'A captive ought to sit on straw. But first I need a captive.': '',
  'A red stone. St George is half way to his horse before I can explain.': '',
  'Now the stone’s wet as well. Nobody will want to be a captive on that.': '',
  'A badger on a stone. He looks exactly like a badger on a stone.': '',
  // St George:
  'He is very like an aunt of mine. But I can’t rescue an aunt. The rules are strict about it.': '',
  // Nobody with a name, or the hero:
  'I take him down again. He never noticed he was up.': '',
  'I set her on the stone. Her head goes down at once, as if in sorrow.': '',
  // St George:
  'Madam.': '',
  // Dragon:
  'Is she staying long? What does one give her to eat?': '',
  // Nobody with a name, or the hero:
  'From the front she’s a badger in a curtain. From the back row she’ll break your heart.': '',
  // St George:
  'Smoke, something red, and a Princess! I have been to large towns that couldn’t do it.': '',
  // Nobody with a name, or the hero:
  'But nobody goes home. The three of us sit in the clover and look at the view.': '',
  // Dragon:
  'What do you do *afterwards?* When you have been somewhere, and it has all been seen to?': '',
  // St George:
  'I ride on.': '',

  // ---- downs, clover
  'Clover. He’s lying in it up to the elbows, and hasn’t noticed, because of the view.': '',
  'He’s got his salad already. He’s lying in it.': '',
  'Up to here in clover. I’ll never see it again without the rest of the poem.': '',
  'I hold the slate down so that it can see itself mentioned.': '',
  'Green on green. It took me a while to find it again.': '',
  'Oats in the clover. In August it would puzzle somebody.': '',
  'He’d lie in it, and say “How fresh”, and have a cold tomorrow.': '',
  'It looks as if somebody’s dropped a wedding.': '',
  'If he was up to here in *straw*, we’d have to begin the poem again.': '',
  'They’d see it from the village, and it’s meant to be a surprise.': '',
  'He’s only just got the clover the way he likes it.': '',
  'I put him down in the clover, and he goes on sleeping. I pick him up again. He’s heavier than before.': '',
  'You wouldn’t see her for the clover. She’s not very high.': '',

  // ---- downs, dragon
  // Dragon:
  'Do ask me something. I shall answer with half my mind. The other half is at supper.': '',
  // Nobody with a name, or the hero:
  'Four legs, a long tail, and scales as blue as the inside of a shell. No wings. He walked.': '',
  // Dragon:
  'I don’t want to say anything about the pot. I only mention that there is one.': '',
  // Nobody with a name, or the hero:
  'He eats it very politely, and very fast, and washes the pot in the dew.': '',
  'Then he opens the other eye.': '',
  // Dragon:
  '*That* was a supper. Now there are two of me.': '',
  'One would like to do something in return. I could read to you. It is called *Lines Written Lying Down.*':
    '',
  // Nobody with a name, or the hero:
  'Is it long?': '',
  // Dragon:
  'Four lines. I began it before there was a church. It still has three holes in it.': '',
  'I have the rhymes. It is the *things* that I cannot find. If you should see one lying about, do tell me.':
    '',
  'Shall we? Read it as if you meant it.': '',
  'It is you! I told the sheep that it would be you. What are they hanging out down there?': '',
  // Nobody with a name, or the hero:
  'He’s lying where he can see the path. When somebody comes, his tail knows first.': '',
  // Dragon:
  'Do you want me to read it? Now? Sit down, sit down!': '',
  // Nobody with a name, or the hero:
  'He reads it with his eyes shut. At “clover” he waits a little, so that we can enjoy it.': '',
  // Dragon:
  'For *me?*': '',
  // Nobody with a name, or the hero:
  'He tries it over one ear. Then he gives it back, because he can’t see it himself.': '',
  // Dragon:
  'One at a time? How interesting. I have never had a meal that took so long to begin.': '',
  'We are looking for a rhyme for “George”. There is only “gorge”, and he never does.': '',
  'Leaves? For *me?* They are rather wet. But they are from you.': '',
  'Is it for me? Does it go over the eyes?': '',
  // Nobody with a name, or the hero:
  'There’s enough for one ear.': '',
  // Dragon:
  'Is that for me to lie on? I have clover. You might ask George.': '',
  // Nobody with a name, or the hero:
  'Twice round the neck, and tied at the back. The spare place is as red as a pillar box.': '',
  // Dragon:
  'How warm it is! Is it always like this, having a mother?': '',
  // St George:
  'I can see it from here. I could see it from Wales.': '',
  // Dragon:
  'How cool it is! Is it medicine?': '',
  'How it all comes together! I have asked him to stand nearer. He was so far from the sheep.': '',
  // Nobody with a name, or the hero:
  'My mother’s flannel, twice round. He looks dreadful, and very well looked after.': '',
  // Dragon:
  'He is asleep? How well he does it! I shall whisper.': '',
  'Does he always have that stripe on, or is it for tomorrow?': '',
  'How do you do! …She is shy. I was, too. It took me four hundred years.': '',
  'He has asked me to call him George. I have asked him to call me anything he likes.': '',

  // ---- downs, home
  'My mother would only send me straight back up with it.': '',

  // ---- downs, talk hungry
  // an answer:
  'What are you doing up here?': '',
  // Dragon:
  'Looking! Inside there is a great deal of rock, and nobody to remark on it to.': '',
  // an answer:
  'Are you going to eat the sheep?': '',
  // Dragon:
  'Eat *them?* But we have been introduced!': '',
  // an answer:
  'Can you breathe fire?': '',
  // Dragon:
  'Not before supper.': '',
  // an answer:
  'I’ll see what there is at home.': '',
  // Dragon:
  'Would you? Only if nobody wants it.': '',
  // an answer:
  'I was just coming to the pot.': '',
  // Dragon:
  'There is no hurry. I am hardly looking at it.': '',

  // ---- downs, verses
  // Dragon:
  'There is still a hole in it. I have got used to them, but they *are* holes.': '',
  'You read very well. You even read the hole.': '',
  // Nobody with a name, or the hero:
  'Look down. What are you lying in?': '',
  // Dragon:
  'Clover! And sheep. And there is the… Do you know, I never looked. I was busy with the poem.': '',
  // Nobody with a name, or the hero:
  'He says nothing at all. I count to nine.': '',
  // Dragon:
  '*Clover.* And I was lying in it.': '',
  // Nobody with a name, or the hero:
  'He scratches it on a slate with one claw, in very beautiful letters.': '',
  // Dragon:
  'You must have it. You were there when it was finished.': '',
  // Nobody with a name, or the hero:
  'They’ll come with spears, you know. When they hear about you.': '',
  // Dragon:
  'Will they come up here? All of them?': '',
  'Not the spears, naturally.': '',
  'But it is late, and you will be wanted at home. Good night, then.': '',
  'I always said good night, in there. It seemed polite. One gets out of the way of being answered.': '',

  // ---- downs, talk goodnight
  // an answer:
  'Was there nobody there at all?': '',
  // Dragon:
  'There was the echo. We did not get on. It always had to have the last word.': '',
  // an answer:
  'Good night, dragon.': '',
  // Nobody with a name, or the hero:
  'He looks as if I’d given him something, and he didn’t know where to put it.': '',
  'He says it twice more while I’m going down the hill. I answer both times.': '',
  'My father only told the baker. By the next afternoon there are flags, and St George.': '',
  // Innkeeper:
  'Seven hens! One after the other, like peas! And our bell! The church bell! Swallowed whole!': '',
  // St George:
  'Seven hens. One bell.': '',
  // Innkeeper:
  'And my niece!': '',
  // Nobody with a name, or the hero:
  'St George puts his pencil down.': '',
  // St George:
  'A niece. That is hard to overlook.': '',
  // Nobody with a name, or the hero:
  'I had supper with him yesterday. He never said a word about a niece.': '',

  // ---- downs, talk visitors
  // an answer:
  'Flags. They’ve sent for St George.': '',
  // Dragon:
  'How kind of them! Who is he?': '',
  // Nobody with a name, or the hero:
  'He’s come to fight you.': '',
  // Dragon:
  'To *what?*': '',
  // an answer:
  'You could fight him.': '',
  // Dragon:
  'I would do almost anything to oblige you. This is what the “almost” is for.': '',
  // an answer:
  'You could hide.': '',
  // Dragon:
  'From *visitors?* I have done nothing else for four hundred years. I was very good at it. I don’t recommend it.':
    '',
  // an answer:
  'You could go away.': '',
  // Dragon:
  'But I have only just been said good night to.': '',
  // an answer:
  'I’ll arrange something.': '',
  // Dragon:
  'Would you? You arrange so well. You arranged the supper.': '',

  // ---- downs, talk persuade
  // an answer:
  'It would be a great honour.': '',
  // Dragon:
  'I had one of those once. It got damp.': '',
  // an answer:
  'Can’t you both just say no?': '',
  // St George:
  'Then they would send for somebody else. And *he* would not have read the poem.': '',
  // an answer:
  'It needn’t be a real one.': '',
  // St George:
  'I have always thought that nobody need be hurt. It is not a thing one can say in armour.': '',
  // Dragon:
  'Then why go to the trouble? One could sit here and not be hurt, as we are doing now.': '',
  // an answer:
  'There’ll be a banquet afterwards.': '',
  // Dragon:
  'With people?': '',
  // Nobody with a name, or the hero:
  'With everybody.': '',
  // Dragon:
  '*Everybody.* And would they stay for a bit? When they had finished eating?': '',
  // Nobody with a name, or the hero:
  'If somebody reads to them.': '',
  // Dragon:
  'Where would he like me to stand?': '',
  // St George:
  'But it has to *look* like something. I know what they come for.': '',
  'They want smoke. They want to see something red. And there ought to be a Princess.': '',
  // Nobody with a name, or the hero:
  'Is that all?': '',
  // St George:
  'I can bring the spear.': '',
  // Dragon:
  'I could do a little fire. I have not done it since I was small.': '',
  // Nobody with a name, or the hero:
  'He holds his breath till his ears go dark. Out comes one spark, and burns a spot in the grass.': '',
  // Dragon:
  'There. It was never my best subject.': '',

  // ---- downs, heap
  'This is where the spark came down. It’s as big as a penny. Nobody ever ran away from a penny.': '',
  'Not a poem. Not even a bad one.': '',
  'We try it with just the bracken.': '',
  'The spark says *tss*.': '',
  // Dragon:
  'I don’t think it wants to.': '',
  // Nobody with a name, or the hero:
  'I pick it up again. It needs something under it that’s in a better mood.': '',
  'It’d burn beautifully, and we’d have a very poor Princess.': '',
  'Dry straw, a good armful, right on the spot.': '',
  'It would only smoulder. So would my mother.': '',
  'Shall we try it?': '',
  // Dragon:
  'Stand back a little. Not that it matters.': '',
  // Nobody with a name, or the hero:
  'It burns beautifully. It’s all over before I can say so.': '',
  // St George:
  'Very pretty. Was there meant to be any smoke?': '',
  // Nobody with a name, or the hero:
  'So I need new straw, and something that burns *worse.*': '',
  'We try it with just the wet straw.': '',
  '*Nobody’s* going to be set on fire. Least of all somebody who’s asleep.': '',
  'Dry straw below, and wet bracken on top.': '',
  // Dragon:
  'Shall I?': '',
  // St George:
  'Better not. It is never as good the second time.': '',
  // Nobody with a name, or the hero:
  'Dry straw below, and wet straw on top.': '',
  'Dry below and wet on top. One spark, and nobody up here will see their own feet.': '',
  'This is the part that burns. She wants to sit somewhere else.': '',
  'That’s enough straw. More of the same would only be over sooner.': '',

  // ---- downs, horse up here
  'He’s found the juniper that St George practises on. There’s less to aim at every hour.': '',
  'He tries the edge of it. It isn’t green. He gives it back.': '',
  'Green! He takes one bite. Then he stands and thinks about it for a long time.': '',
  'He looks like a bride. St George turns away and coughs.': '',
  'He takes one straw, and puts it back.': '',
  'He isn’t a bull. He only minds about green.': '',
  'He would like it dry, or green, or not at all.': '',
  'They look at each other, or they would, if one of them was awake.': '',
  'He bows. He’s met a good many.': '',

  // ---- downs, nose
  'He sneezes. Something small and hot goes past my ear.': '',
  // Dragon:
  'I beg your pardon! That is how it is done, you know. It comes of being tickled.': '',
  'Too near! I can only see the word “up”.': '',
  // Nobody with a name, or the hero:
  'He sneezes. The lace goes up, and comes down again. I catch it.': '',

  // ---- downs, foreleg
  // Dragon:
  '…so that a rook, properly *speahahahaha!*': '',
  // Nobody with a name, or the hero:
  'He giggles, and the hill giggles with him. Down in the vale somebody takes in the washing.': '',
  'The slate is cold. The hill giggles for a while.': '',

  // ---- downs, belly
  'He stops in the middle of a word, rolls over on his back, and we have to wait for him.': '',
  // Dragon:
  'Not there. *Please* not there. Where was I? Rooks.': '',
  // Nobody with a name, or the hero:
  'I don’t dare. He might roll over on it.': '',

  // ---- downs, tail
  'The tail gets up and goes and lies down somewhere else.': '',
  // Dragon:
  'Did you startle it? It lives such a long way off. It hears so little.': '',
  // Nobody with a name, or the hero:
  'The tail can’t read. It lives too far away from the head.': '',

  // ---- downs, neck
  // Dragon:
  '…and then one might ask what became of the rooks. They went over, but over *what?* Nobody asks…': '',
  // Nobody with a name, or the hero:
  'I pinch harder. He has got to the fourth rook.': '',
  // St George:
  'There?': '',
  // Nobody with a name, or the hero:
  'There. You could hang a hat on it.': '',
  // Dragon:
  'Hang what on what?': '',
  // St George:
  'Splendid. Now I only have to *see* it. One sees so little at a gallop. If there were something red round it, that would do for both.':
    '',
  // Nobody with a name, or the hero:
  'It looks like one scale more, and slides off again.': '',

  // ---- downs, george up here
  // St George:
  'Smoke, something red, a Princess. I am sorry to be a trouble.': '',
  // Nobody with a name, or the hero:
  'He’s put his spear down in the grass, a good way off, so as not to be rude.': '',
  // St George:
  'I know it by heart now. I said it to the horse. He was very quiet.': '',
  'That will smoke beautifully. It only wants something under it that burns.': '',
  'That is the rest. Now you only want the captive.': '',
  'Straw burns very prettily. But it is over so soon. I have seen people ask for their money back.': '',
  'It is a splendid red. Whose…?': '',
  // Nobody with a name, or the hero:
  'My mother’s.': '',
  // St George:
  'Then I have seen nothing, and I shall aim with great respect.': '',
  'That will smoke, if there is something under it that burns.': '',
  'That is one of them. You are quick! Mostly I have to make do with a flag and a drum.': '',
  // Nobody with a name, or the hero:
  'Could you set him free?': '',
  // St George:
  'Gladly, if he were a Princess. But by the rules I can only do it for a Princess.': '',
  'But she must be a captive somewhere where one can *see* it. Somewhere high, if you have it.': '',
  'Only one more. I never thought that it could be done.': '',

  // ---- downs, talk dragon
  // an answer:
  'Where would you notice it least?': '',
  // Dragon:
  'If I had noticed, I should know. You had better pinch me here and there. I shall go on talking.': '',
  'If I stop, it was the wrong place.': '',
  // an answer:
  'Have you got more than one spark?': '',
  // Dragon:
  'Two, on a good day. I should not like to promise a good day.': '',
  // an answer:
  'There has to be a Princess.': '',
  // Dragon:
  'I have never had one. Do they mind being read to?': '',
  // an answer:
  'Do you like him?': '',
  // Dragon:
  'He listens right to the *end.* Do you know how rare that is?': '',
  'I do hope that he won’t fall off. It is a very high horse.': '',
  // an answer:
  'I’ll be back.': '',
  // Dragon:
  'We shall be here. *We!* What a nice word that is.': '',

  // ---- downs, talk plans
  // an answer:
  'About the smoke.': '',
  // St George:
  'People feel cheated without it. One spark is enough, if it falls on the right thing.': '',
  'Somebody must know. There is always one house in a village with a chimney that smokes.': '',
  // an answer:
  'About something red.': '',
  // St George:
  'First I must know where to put the spear. It has to be somewhere that he wouldn’t notice.': '',
  'I have asked him. He thinks that he would notice it everywhere, but he has never tried.': '',
  // an answer:
  'About the Princess.': '',
  // St George:
  'It is being a captive that counts. The rest is lace.': '',
  // an answer:
  'Have you done many of these?': '',
  // St George:
  'Eleven. Nine had left before I came, and one was a cow.': '',
  // Nobody with a name, or the hero:
  'And the last one?': '',
  // St George:
  'We write to each other.': '',
  // an answer:
  'I’ll go and look.': '',
  // St George:
  'Do. We are quite comfortable. He is telling me about rhyme.': '',
  'I practise, but one sees so little at a gallop. This morning I speared a juniper. It had done nothing.':
    '',
  'If there were something red round the place, I could aim, and they would have their red.': '',

  // ---- downs, talk evening
  // an answer:
  'Where do you ride to?': '',
  // St George:
  'To the next place. It is usually raining there.': '',
  // an answer:
  'Don’t they ask you to stay?': '',
  // St George:
  'People are so very pleased to see me *come*.': '',
  'I don’t believe anybody has ever asked me to stay.': '',
  // Nobody with a name, or the hero:
  'The rooks go over. Nobody asks over what.': '',
  // Dragon:
  'It is a large hill.': '',
  'I only mention it.': '',
  // Nobody with a name, or the hero:
  'St George looks at the hill for a long time.': '',
  'I have to go home.': '',
  // an answer:
  'Good night.': '',
  // Nobody with a name, or the hero:
  'The dragon counts under his breath.': '',
  // Dragon:
  '*Two!* In one evening.': '',
  // Nobody with a name, or the hero:
  'By eleven the whole village is on the grass, with baskets. My mother’s got the best place.': '',
  // St George:
  'Did he sleep? He isn’t worried, is he? Please tell him that I am going to miss.': '',
  // Nobody with a name, or the hero:
  'He’s just asked me the same about you.': '',
  'St George rides out, as white as his plume. Everybody cheers. Then everybody waits.': '',

  // ---- downs, crowd
  // A voice:
  'I can see everything!': '',
  // Another voice:
  'So can I! It’s only a hill!': '',
  // A voice:
  'My aunt saw a proper one once. She couldn’t see her own hand.': '',
  // Nobody with a name, or the hero:
  'Three parishes, on rugs. The parson’s brought field glasses. My father’s sheep have got the second row.':
    '',
  // Another voice:
  'Read it out afterwards, boy! When there’s pudding!': '',
  // A voice:
  'Is he in there at all?': '',
  // Another voice:
  'He’s behind. I can see a bit. It’s shaking.': '',
  'I don’t like to see two gentlemen fall out over nothing.': '',
  // Nobody with a name, or the hero:
  'They need somebody to fall out over.': '',
  // A voice:
  'Where’s she off to?': '',
  // Another voice:
  'Poor thing. It’s the heat.': '',
  'A penny? No? You’re only *showing* it to me?': '',
  // A voice:
  'Now they’re asking each other whether it hurt!': '',
  // Nobody with a name, or the hero:
  'It has to look as if it did. They want to see something *red.*': '',
  'Couldn’t you cheer for the dragon a little?': '',
  // A voice:
  'For the *dragon?* Nobody cheers for the dragon.': '',
  // Another voice:
  'I wouldn’t mind. But I’m not going to be the first.': '',

  // ---- downs, fight mother
  // Mother:
  'Has he had any breakfast? He looks pale. I mean *both* of them.': '',
  'Not now, dear. They are about to be polite to each other.': '',
  'They ought not to shout so, in this damp.': '',
  'That girl’s had nothing to eat today. I can see it from here.': '',
  'Have you paid for that? Then give it to somebody who needs it. She’s going past.': '',
  'He’s not holding his head up. That’ll be the throat.': '',
  // Nobody with a name, or the hero:
  'He won’t lift his chin.': '',
  // Mother:
  'With that throat? I should think not!': '',
  // Nobody with a name, or the hero:
  'She stands up.': '',
  // Mother:
  'CHIN UP, DEAR! AND KEEP IT WARM!': '',
  // Nobody with a name, or the hero:
  'He can’t hear me. He can hear my mother. Everybody can. His head goes up, and up.': '',
  'The spear goes in at one fold of the flannel and out at the next, like a needle.': '',
  'The dragon turns round twice, to get comfortable, and falls down dead.': '',
  // Everybody:
  'OH!': '',
  // Mother:
  'That’s my good *petticoat!*': '',
  // Nobody with a name, or the hero:
  'They can hear her in all three parishes.': '',
  // Innkeeper:
  'And who did he eat, this monster? My hens! Our bell! And who would he have eaten *next?*': '',
  // Dragon:
  '*Whom,*': '',
  // Nobody with a name, or the hero:
  'says the dragon, dead, without opening his eyes.': '',
  // St George:
  'That was his last word.': '',
  // A voice:
  'Take his head off, then!': '',
  // St George:
  'Not today. It is very well where it is.': '',
  // Innkeeper:
  'Wait! That’s never a Princess! That’s my *badger!*': '',
  // St George:
  'I have rescued her. Nobody may lay a hand on her now. The rules are strict about it.': '',
  // Nobody with a name, or the hero:
  'The Princess finishes her pie, and goes home through the bracken, in lace.': '',
  // Charlotte:
  'Can he come to dinner? Can he sit by me? *Can* he?': '',
  // Nobody with a name, or the hero:
  'There is a banquet. The dragon talks to everybody, and everybody stays. He reads the poem eleven times.':
    '',
  'Late at night the last of them goes home. The dragon lies down where he is, which is the road.': '',
  'I should have been home hours ago. But I promised to see him home first.': '',

  // ---- downs, fight charlotte
  // Charlotte:
  'Is that him, in there? Why doesn’t he come? Would *you* come?': '',
  'I know it! Is he going to say it? *Now?* With the spear?': '',
  'They *like* each other. Can’t they fall out about something?': '',
  'Quick! What does she like?': '',
  'Not me! *Her!* Quick!': '',
  'He’s so *polite!* Isn’t there going to be anything red? There’s got to be something red!': '',
  // Nobody with a name, or the hero:
  'Would you begin?': '',
  // Charlotte:
  'I’ve wanted to all day!': '',
  'HURRAH FOR THE DRAGON!': '',
  // Nobody with a name, or the hero:
  'Nobody breathes. Then somebody at the back thinks it must be allowed.': '',
  'He looks round to see who they mean. Then his head goes up, and up.': '',

  // ---- downs, basket
  // Innkeeper:
  'Pies! A penny! Twopence, if there’s blood!': '',
  'I’ve told you! Pennies!': '',
  // Nobody with a name, or the hero:
  'A pie for the Princess, please.': '',
  // Innkeeper:
  'For the poor lady? Take it! Take it! …I’ll put it on your mother’s bill.': '',
  'She’s coming *here!* Why is she coming *here?*': '',
  'No, no! Once it’s sold it’s sold!': '',

  // ---- downs, captive
  'They’re grumbling that they can see too much. I’d only be showing them more.': '',
  'She has her nose in her lace. Princesses are not all fond of reading.': '',
  'Oh, look! The poor Princess!': '',
  'Everybody turns round. My mother gets out her handkerchief.': '',
  // Innkeeper:
  'So *that’s* what he’s after!': '',
  // Nobody with a name, or the hero:
  'Then the Princess smells the pies. She climbs down, and walks off towards them on all fours.': '',
  // A voice:
  'What’s the matter with her?': '',
  // Charlotte:
  'She’s fainting!': '',
  'Some people do it like that.': '',
  // Nobody with a name, or the hero:
  'The stone’s empty. She’s halfway to the pies. If I carried her back, everybody would see her feet.': '',
  'I put the pie on the stone, where the wind will take it to her.': '',
  'She climbs up at once, and bends low over the pie, and her shoulders shake.': '',
  // Another voice:
  'Look how she *cries!*': '',
  // St George:
  'Release that lady, sir!': '',
  // Dragon:
  'With pleasure.': '',
  // Nobody with a name, or the hero:
  'It is very quiet on the hill.': '',
  // St George:
  'You are to say no.': '',
  // Dragon:
  'Oh! No. I’m so sorry. *No.*': '',
  // Nobody with a name, or the hero:
  'St George gallops up the hill and down again. Then each of them waits for the other to go first.': '',
  // A voice:
  'Did he say *sorry* just now?': '',
  // Another voice:
  'He said “after you”. I heard him.': '',
  // A voice:
  'It’s more like a christening. I went to one where there was more blood.': '',
  // Nobody with a name, or the hero:
  'She’s got to the crust. From behind, it breaks your heart.': '',

  // ---- downs, fight heap
  'Now!': '',
  'No spark. A nose and one eye come out of the cave. The eye goes from one end of the crowd to the other.':
    '',
  // Dragon:
  'There are so *many* of them.': '',
  // Nobody with a name, or the hero:
  'The nose goes in again.': '',
  'No. *He* might need it, if he forgets how to go on.': '',
  'Everything’s there but the spark. The spark’s at the back of the cave, trembling.': '',
  'It smokes like my mother’s kitchen. The parson’s found his hat again. It isn’t his.': '',
  'Smoked pie. In another year, perhaps.': '',

  // ---- downs, dragon in the cave
  // Dragon:
  'I thought that I should like people. I find that I like *some* people. I had not pictured all of them at once.':
    '',
  // Nobody with a name, or the hero:
  '“The sun goes down, the rooks go over…”': '',
  // Dragon:
  '…and I am up to here in clover.': '',
  // Nobody with a name, or the hero:
  'With every line he comes a little further out. By the moon he’s standing in front of the cave.': '',
  // Dragon:
  'It is only that the straw… the straw does ti… does tick…': '',
  // Nobody with a name, or the hero:
  'He sneezes. There’s a spark in it, and it falls just where it should.': '',
  'White smoke rolls down the hill, over the rugs, the baskets and the parson.': '',
  // Dragon:
  'I BEG YOUR PARDON!': '',
  // Nobody with a name, or the hero:
  'In all that smoke, it sounds very like a roar.': '',
  // Everybody:
  'OOOH!': '',
  // Nobody with a name, or the hero:
  'At that his head goes up, and up. I never knew he had so much neck.': '',
  'St George gallops past, shouting. The dragon rears up. Somebody drops a pie.': '',
  // A voice:
  '*That’s* more like it!': '',
  'Very nice. What’s it *about?*': '',
  // Another voice:
  'Yes, what have they got against each other? They looked quite friendly.': '',

  // ---- downs, fight george
  // St George:
  'I don’t like to begin without him.': '',
  'Yes. I have been saying it to myself since four in the morning.': '',
  'He is frightened, poor fellow. I know what it’s like. One must look at *one* person, and forget the others.':
    '',
  'They want to know why. They always do. I have never had a good answer.': '',
  'I can’t very well rescue somebody who is leaving.': '',
  'I never can, on the day. But she looks as if she could.': '',
  'He has said “after you” four times. What shall I *do?* I was brought up like that as well.': '',
  'I see nothing but chin. I won’t aim at a chin. Can’t somebody make him look up?': '',

  // ---- downs, talk fright
  // an answer:
  'Think of the banquet!': '',
  // Dragon:
  'With all of *these?*': '',
  // Nobody with a name, or the hero:
  'There’s a little less of him to be seen.': '',
  // an answer:
  'They’re only people.': '',
  // Dragon:
  'That is just what you said to them about me. Did it help?': '',
  // an answer:
  'Shall I send them home?': '',
  // Dragon:
  'When they have come all the way up here? With *baskets?* Oh, no. One couldn’t.': '',
  // an answer:
  'Don’t look at them. Look at me.': '',
  // Dragon:
  'Only at you?': '',
  // Nobody with a name, or the hero:
  'As if I’d brought supper.': '',
  'He comes out of the cave, one foot at a time, and doesn’t look anywhere else.': '',
  // an answer:
  'Wait there.': '',

  // ---- downs, fight dragon
  // Dragon:
  'How am I doing? They ask what it is about. I should rather like to know that, too.': '',
  '*Now?* Oh, may I? …No. You are right. Afterwards. When they are sitting down.': '',
  'Is she not staying? We had hardly begun.': '',
  'Thank you, but not while I am working. Will there be some afterwards?': '',
  'I nearly hit him! I said that I was sorry, but I don’t know if he heard. Would you ask him?': '',
  // Nobody with a name, or the hero:
  'Chin up!': '',
  'He doesn’t hear me. He only hears the people. When *they* shouted “Oooh”, his head went up by itself.': '',

  // ---- downs, spare place
  // St George:
  'Already? They have only just opened the baskets.': '',
  // Nobody with a name, or the hero:
  'This isn’t the moment. St George is waiting for something red.': '',
  'He wouldn’t notice it there. That’s the good of the place.': '',
  'I point at my own neck. St George nods, and lowers his spear, and comes.': '',
  'And gallops past.': '',
  // St George:
  'I can’t *see* it!': '',
  // Nobody with a name, or the hero:
  'The dragon’s bowing, with his chin on his chest. It’s very good manners, and it’s right on top of the flannel.':
    '',
  'It’s there, under the chin. I can’t lift it. He weighs as much as the church.': '',

  // ---- downs, runaway
  'I call her. She doesn’t know that she’s a Princess, and goes on.': '',
  'I hold the slate in her way. She goes round it.': '',
  'I hold it under her nose, and walk backwards to the stone. She comes along as if we were at a dance.': '',

  // ---- village, tower
  'The church bell, hanging where it always hung. You can see it from here, if you look. Nobody has looked.':
    '',
  'A poem on a church tower? They’d only ask who was paying for it.': '',
  'I’m not tall enough to decorate a church. The bell rope’s lower down.': '',
  'The owl doesn’t eat oats. I can tell from here.': '',
  'I’d need the curtains of a cathedral.': '',
  'The owl looks down. She’s got a nest. She made it herself.': '',
  'Bracken grows on it already, high up. The parson pretends that it’s carving.': '',
  'I throw some up. It stays there. I say nothing about it.': '',
  'As a flag? Then the next village would come running, with buckets.': '',
  'He’s not a bell. He’d sleep through it if he was.': '',
  'In the stories she’d be at the top of it. But St George doesn’t like stairs.': '',

  // ---- village, rope
  'The ringer’s tied it up out of reach, and gone to bed, like my father. I can *nearly* reach it.': '',
  'I could tie it to the end. Then it would hang there, and still nothing would ring.': '',
  'I throw it. At the third go it stays up: a bell rope with leaves on.': '',
  'St George’s horse has been watching. He comes across the street, puts up his neck, and pulls.': '',
  // Innkeeper:
  'SWALLOWED, I TELL YOU! NOT A SOUND!': '',
  // St George:
  'WHAT?': '',
  // Innkeeper:
  'I SAID NOT A SOUND! SINCE TUESDAY!': '',
  // Nobody with a name, or the hero:
  'It rings four times more. Then you can hear the innkeeper again, but he’s stopped.': '',
  // St George:
  'One bell. In very good health.': '',
  'So that is one thing that isn’t so. I am always glad when there is one.': '',
  // Nobody with a name, or the hero:
  'They all fall down again. It wants something that *hangs.*': '',
  // Charlotte:
  'Is that where it’s tied up? Stand still. No, stiller. Are you always this wobbly?': '',
  // Nobody with a name, or the hero:
  'She climbs on my shoulders.': '',
  // St George:
  'And that is two. Do you know, I am beginning to look forward to him.': '',
  // Nobody with a name, or the hero:
  'It’s still swinging a little.': '',
  'It’s been rung. If I do it twice they’ll think it’s a wedding.': '',
  // St George:
  'That was the whole list. There is nothing left on it but the dragon.': '',
  'I should like to meet him. Would he mind?': '',
  // Nobody with a name, or the hero:
  'He’ll read you a poem.': '',
  'Four lines.': '',
  // St George:
  'Then I see no danger.': '',
  // Nobody with a name, or the hero:
  'They look at each other. Each of them waits for the other to be dreadful.': '',
  // St George:
  'Good afternoon. I am so sorry about the spear. It goes with the horse.': '',
  // Dragon:
  'Not at all. It is a beautiful spear. I am sure that this is the best end of it.': '',
  // Nobody with a name, or the hero:
  'I give St George the poem. He reads it. Then he reads it again.': '',
  // St George:
  '“The moon comes up and counts again.” Yes. I know that hour.': '',
  // Dragon:
  'You *do?* Are you awake then, too?': '',
  // St George:
  'The night before, always.': '',
  // Nobody with a name, or the hero:
  'They’ve both forgotten that I’m there. I don’t mind at all.': '',
  // St George:
  'It is a pity about tomorrow. Everybody has been asked. They have *baked.*': '',
  // Dragon:
  'But I can’t fight him! He likes the last line!': '',
  // Nobody with a name, or the hero:
  'A bell with lace on would only say *ding*.': '',
  'It won’t stay up there. It isn’t the sort of thing that hangs.': '',
  'It slides off again. It’s got nothing to hang by.': '',
  'It sticks to the rope for a bit, and then it comes down on my head.': '',
  'It would ring, all right. My mother’s hearing is very good.': '',
  'He hangs quite well from my arm. He doesn’t need a rope.': '',
  'She’d ring it with great feeling. But it’s rung.': '',

  // ---- village, curtain
  'White lace, in the best window of the inn. It’s there so that everybody can see they’ve got some.': '',
  'I hold it against the window. Somebody inside breathes on the glass and tries to read it.': '',
  'It’s got a curtain already. There’s somebody behind it, too. She’s waving at me to go on.': '',
  'I throw one oat at the window. Somebody throws back a crumb.': '',
  // Charlotte:
  'Do you want the curtain? You can have it. I’ve been looking through it since Tuesday.': '',
  // Nobody with a name, or the hero:
  'She reaches in through the window and pulls. It comes down with a sigh.': '',
  'That’s the window of the best room. They’ve got feathers in there.': '',
  'It drips on the glass. Somebody inside draws a face in it.': '',
  'It sticks to the glass. I wipe it off with my sleeve. Now that’s worse.': '',
  'Red flannel at the window of the inn. No. Everybody would know whose it was.': '',
  'He in lace? …Yes. *He* in lace.': '',

  // ---- village, garland
  'Oak leaves, all along the front of the inn. I take an arm’s length. The horse is watching my hands.': '',
  'It’d look well among the leaves. But then the horse would have it.': '',
  'One’s enough. I’m not getting married.': '',
  'I could put it back. Nobody would ever know, except the horse.': '',
  'He’d eat the garland first, and leave the oats for his manners.': '',
  'There’s a piece missing, and I know a horse who’d like to know where it went.': '',

  // ---- village, pies
  'Forty pies, in four rows. I count them twice, for the smell.': '',
  // Innkeeper:
  'Those are for *after!* And they’re a penny!': '',
  'A penny! I don’t take poems!': '',
  // Nobody with a name, or the hero:
  'Now they look as if somebody’s died of them.': '',
  // Innkeeper:
  'Those pies are *full!* Take that away!': '',
  // Nobody with a name, or the hero:
  'That’s how they do it in Paris, my book says. It keeps the flies off.': '',
  // Innkeeper:
  'No straw in the pies! There’s *enough* in the pies!': '',
  // Nobody with a name, or the hero:
  'Now they look as if they’ve been dug up.': '',
  'The innkeeper looks at me. I take it away from his pies.': '',
  // Innkeeper:
  '*Red!* That’s the stuff! That’s what they’re coming for! Where did you… No, don’t tell me!': '',
  // Nobody with a name, or the hero:
  'His nose moves. He’s fast asleep, but his nose has started walking. I take him away, quickly.': '',
  'Her nose goes up. I didn’t know a Princess could pull like that. We’d better go.': '',

  // ---- village, stable
  // Charlotte:
  'I’m not here. I’ve been eaten.': '',
  // Nobody with a name, or the hero:
  'I can see a nose, two plaits and a pie.': '',
  'She reads it with her finger.': '',
  // Charlotte:
  '“Up to here in *clover*.” Did he do that with a claw?': '',
  // Nobody with a name, or the hero:
  'With one.': '',
  // Charlotte:
  'If they’d made him up, it’d be bones. Nobody makes up *clover.* Can I meet him? Does he mind questions?':
    '',
  // Nobody with a name, or the hero:
  'He’s been waiting for some.': '',
  'She climbs over the half-door and goes straight across the street.': '',
  // St George:
  'Are you the niece?': '',
  // Charlotte:
  'Yes. Is that a real spear? Is it heavy? Do you *have* to do it?': '',
  // St George:
  'I am more pleased to see you than I can say.': '',
  // Innkeeper:
  'That’s another one! I’ve got dozens!': '',
  // Charlotte:
  'He’s got one.': '',
  'What’s it for? Is somebody getting married? Is it him?': '',
  'Oats? I get *pies*. Do I look like a horse?': '',
  // Nobody with a name, or the hero:
  'Straw, and a box in the corner with somebody asleep in it.': '',
  'It’s quiet in there now. Somebody’s snoring, but it isn’t a person.': '',
  'I read it to whoever’s in the box. He turns over at the rhyme.': '',

  // ---- village, straw
  'Straw, for the stable. It’s so dry that it whispers.': '',
  'If I put it down there I shall look for it until Michaelmas.': '',
  'Green on yellow. The horse looks at it as if I’d laid the table.': '',
  'Oats back into the straw. That is where they came from, and nobody would find them again but a hen.': '',
  'An armful of straw, as dry as a sermon. It would burn if you looked at it.': '',
  'It picks up every single straw. It takes me a while to get them all out.': '',
  'My arms are full of it already. So is my collar.': '',
  'If I put it back I’d only have to come and fetch it again.': '',
  'Not here. If it all gets wet there’ll be nothing left that burns.': '',
  'No, or it’ll all be wet. I need some of each.': '',
  'It’s come out of the wash today. My mother will ask about every straw.': '',
  'He’s had straw. He’s had enough of straw.': '',
  'She’s slept on straw long enough.': '',

  // ---- village, trough
  'Water. The flags are in it too, upside down. They look better.': '',
  'It’s slate. I know what it would do.': '',
  'It’d keep fresh in there. But I’m not going to keep it.': '',
  'It’d be soup. I keep them dry.': '',
  'My mother would want soap for that.': '',
  'In, and round, and out again. Now it’s wet straw. My father would have something to say, but he’s in bed.':
    '',
  'It’s wet enough. It came in out of the rain.': '',
  'It can’t get any wetter.': '',
  'The red would run. Then we’d have a pink horse.': '',
  'I don’t wake people with water. My mother does.': '',
  'I hold her over it, so that she can see herself. She’s asleep.': '',

  // ---- village, nosebag
  'I take a pocketful. The horse doesn’t mind. He’s looking at the garlands.': '',
  'The horse doesn’t want to read. He’s eating.': '',
  'If I put it in with the oats, he’ll never look at an oat again.': '',
  'I’ve got a pocketful. Two would be stealing.': '',
  'I could put them back. But I’ve thought of something better, or I’m just going to.': '',
  'Oats. The hens have remembered where they hang.': '',

  // ---- village, horse
  'White, and very tall.': '',
  // St George:
  'Mind your collar, if it’s green. He eats anything green. I used to have a laurel wreath.': '',
  // Nobody with a name, or the hero:
  'He looks at the slate, and then at me. It isn’t green.': '',
  'He starts at one end, and goes on till he comes to my hand.': '',
  'Well, he likes it. It’s lucky there’s more.': '',
  'He looks past the oats at the garlands. He gets oats every day.': '',

  // ---- village, helmet
  'It’s on the bench, the wrong way up. There’s a hen in it. She looks at me as if I hadn’t knocked.': '',
  'I read her the last line. She counts what she is sitting on.': '',
  'She pulls out one leaf, and puts it underneath. It was just what she wanted.': '',
  'She takes three, out of politeness, and stays where she is. She’s not getting up for oats.': '',
  'Seven.': '',
  'The hen in the helmet stands up to be counted. There’s an egg under her.': '',
  // St George:
  'So *that* is why it was warm.': '',
  // Innkeeper:
  'She… That one’s only visiting!': '',
  // St George:
  'Seven hens, then. And one to come. Thank you.': '',
  // Nobody with a name, or the hero:
  'She’s stayed. St George says he can do without it till tomorrow.': '',
  'He’s gone up the hill without it. He didn’t like to ask her to get up.': '',
  'Now you can’t see the hen, and the hen can’t see you. She likes it. I take it away again.': '',
  'I offer her some for the nest. She takes a long time to choose.': '',
  'She’d thought of feathers. She doesn’t say so, but I can tell.': '',
  'She gets up, looks at it, looks at me, and sits down again on what she had.': '',
  'She’d sit on it till spring.': '',
  'It’s taken.': '',
  'The hen looks at her for some time. She knows. She won’t say anything.': '',

  // ---- village, hens
  'One, two, three, two again… They won’t stand still. It’s like counting soup.': '',
  'They all run up to hear it, and all run off again. That’s hens and poetry.': '',
  'They run away from it. Hens don’t like parties. I can see why.': '',
  'All at once they’re standing in a row, heads down, like people at a counter.': '',
  'One, two, three, four, five, six.': '',
  // Innkeeper:
  'Six! Ha! And the *seventh?* Where’s the seventh? Gone! Like a pea!': '',
  // St George:
  'One hen is still a hen. I am sorry.': '',
  // Nobody with a name, or the hero:
  'Somewhere quite near something says *tock*.': '',
  'Six, and not one more. But somebody clucked, and it wasn’t any of these.': '',
  'Six here, and one on the bench. Nobody’s been eaten like a pea.': '',
  'They’ve gone back to not standing still.': '',
  'Six brides. They fall out at once.': '',
  'They’re all standing in it before I’ve put it down. It takes me a while to get it back.': '',
  'A beetle walks out of it. Then there isn’t a beetle. It’s all over very quickly.': '',
  'They don’t come. A hen can tell.': '',
  'They all stop and look. They’ve never seen a hen that size.': '',
  'They all go up on the stable roof, and look down, and count *us.*': '',
  'They don’t know whether to run or to curtsey. Half of them do one, and half the other.': '',

  // ---- village, keeper
  // Innkeeper:
  'Big as the church, he is! Bigger! He looked down on it!': '',
  // Nobody with a name, or the hero:
  'He’s as round as his pies, and today he’s nearly as hot.': '',
  // Innkeeper:
  '“Up to here in clover”? He’s *trampling* it! Write that down!': '',
  // Nobody with a name, or the hero:
  'That was no use. He only hears what’s dreadful.': '',
  // Innkeeper:
  'Hang it up again! That’s for when he’s *won!*': '',
  'I’ve got forty pies, and he brings me *oats!*': '',
  'So he’s left us *one* thing! He’ll be back for it! They always are!': '',
  'Two, then! But the *third!* Think of the third!': '',
  'Tomorrow at eleven! They’re coming from three parishes! I’ve told them it’ll be dreadful!': '',
  // Nobody with a name, or the hero:
  'He’s counting tomorrow’s pennies. There’s a small key round his neck.': '',
  // Innkeeper:
  'That’s *lace*, that is! That’s from Nottingham! Be careful with it!': '',
  'That’s my straw! That’s… What do you want for it?': '',
  'What’s that? Is that what he *eats?* Is that all that’s *left* of somebody?': '',
  'What have you done with my straw?': '',
  // Nobody with a name, or the hero:
  'I’ve hidden it under my jacket. He looks at the jacket.': '',
  // Innkeeper:
  '*What* have you got there? Is it dreadful?': '',
  'Has he had it? Did he say anything? Did he ask for *me?*': '',
  'Take him *away!* What if he changes his mind, and wants something rounder?': '',
  // Nobody with a name, or the hero:
  'He takes his hat off.': '',
  // Innkeeper:
  'A Princess! In my street! And I haven’t got a curtain up!': '',
  // Nobody with a name, or the hero:
  'He really can’t see it. He sees the lace.': '',

  // ---- village, george
  // St George:
  'Good afternoon. Is there anything that I ought to know?': '',
  // Nobody with a name, or the hero:
  'St George. He’s quite young, and he looks as if he’d slept in the armour. He’s got a list, and a very short pencil.':
    '',
  // St George:
  'He wrote this? “And counts again…” Yes.': '',
  'But I am afraid that one may write well and still have eaten a niece. I have to see her first.': '',
  'They always give me one. Then the horse and I look at each other.': '',
  'Thank you, but I have had some. One shares, on the road.': '',
  'Good afternoon. My list has got shorter. That has never happened before.': '',
  'Only one left. I hardly dare to turn the page.': '',

  // ---- village, talk eaten
  // an answer:
  'You don’t look eaten.': '',
  // Charlotte:
  'It was on Tuesday. I get a pie a day for it, as long as I stay in here.': '',
  // an answer:
  'Come out and show St George.': '',
  // Charlotte:
  'And then what? No more pies. And is there a dragon at all? Did anybody *look*, or did they just run?': '',
  // an answer:
  'I know him. He’s a friend of mine.': '',
  // Charlotte:
  'What does he say, then? Have you got anything of his? Can I see it?': '',
  // an answer:
  'I’ll come back.': '',
  // Charlotte:
  'Bring something to drink, will you? Pies are dry.': '',

  // ---- village, talk keeper
  // an answer:
  'Aren’t those your hens?': '',
  // Innkeeper:
  'Those are the ones he left! I had seven! You count them, if they’ll let you!': '',
  // an answer:
  'The bell is up there in the tower.': '',
  // Innkeeper:
  'Do you *hear* it?': '',
  // Nobody with a name, or the hero:
  'No.': '',
  // Innkeeper:
  'There you are, then!': '',
  // an answer:
  'Where is Charlotte?': '',
  // Innkeeper:
  'Eaten! On Tuesday! In her good shoes!': '',
  'And you’re not to go and look in the stable!': '',
  // an answer:
  'What if there isn’t a fight?': '',
  // Innkeeper:
  'Forty pies, young man.': '',
  '*Forty.*': '',
  'Go! Run! While you’ve still got legs to do it with!': '',

  // ---- village, talk list
  // an answer:
  'He’s a *good* dragon.': '',
  // St George:
  'I believe you. But I believed the gentleman with the pies, too. I can only go by what I see and hear.': '',
  // an answer:
  'What’s on your list?': '',
  // St George:
  'Seven hens. One church bell. One niece. If I saw them alive and well, I could cross them out.': '',
  // an answer:
  'Couldn’t you just go away?': '',
  // St George:
  'They would only send for somebody else. I am told that I am the nice one.': '',
  // an answer:
  'Could you reach that bell rope?': '',
  // St George:
  'I could. But then it would be St George ringing for help, and the next village would send two more.': '',
  // an answer:
  'I’ll show you.': '',
  // St George:
  'Please do. I am in no hurry at all.': '',
  'Seven hens. One church bell. If I saw them alive and well, I could cross them out.': '',
  'Seven hens. One niece. If I saw them alive and well, I could cross them out.': '',
  'One hen. One church bell. One niece. If I saw them alive and well, I could cross them out.': '',
  'Seven hens. If I saw them alive and well, I could cross them out.': '',
  'One hen. One church bell. If I saw them alive and well, I could cross them out.': '',
  'One church bell. One niece. If I saw them alive and well, I could cross them out.': '',
  'One hen. One niece. If I saw them alive and well, I could cross them out.': '',
  'One hen. If I saw them alive and well, I could cross them out.': '',
  'One church bell. If I saw them alive and well, I could cross them out.': '',
  'One niece. If I saw them alive and well, I could cross them out.': '',

  // ---- village, charlotte
  // Charlotte:
  'When can I see him? Is he blue? Somebody said blue. How far does he go on at the back?': '',
  // Nobody with a name, or the hero:
  'Charlotte. She’s got crumbs down her front, and two hundred questions.': '',
  // Charlotte:
  'I know it. “Up to here in clover.” Does he write one every day? Will there be one with me in it?': '',
  'You ought to put it somewhere where that horse has to stretch. He’s got such a neck!': '',
  'Is that for the hens? They’ll do *anything* for oats.': '',
  'Is it true that they’re *talking?* What about? Can’t I go up now?': '',
  'On *me?* No, thank you. It’s the *badger* who’s a captive.': '',
  'Are you making a bed? A nest? Is it a trap?': '',
  'Is it for hiding in? I hid in some once. There was somebody in it already.': '',
  'Why’s it wet? Did it fall in? Did *you?*': '',
  'Is that a *petticoat?* Whose? What’s he want with a petticoat?': '',
  'You’ve *got* him! Is he soft? He’s a captive, you know. A real one. He only wants something to wear.': '',
  'Oh, *look* at him! …At her. She’s beautiful. You mustn’t let her walk, though.': '',

  // ---- village, talk charlotte
  // an answer:
  'Soon. St George has to see the rest first.': '',
  // Charlotte:
  'The bell? That’s only tied up. I could reach it, if I stood on somebody.': '',
  'The hens? He counts them every night. It’s always seven. He’s ever so disappointed.': '',
  'What does she do?': '',
  // Nobody with a name, or the hero:
  'She sits on a stone and is captive.': '',
  // Charlotte:
  'No, thank you. I’ve got a place in the front row. And I’m *not* a captive.': '',
  'There’s only one captive in this village, and he’s asleep in the stable.': '',
  // an answer:
  'How does one get round your uncle?': '',
  // Charlotte:
  'Haven’t you noticed? He’ll believe anything, as long as it’s *dreadful.*': '',
  // an answer:
  'You can meet him tomorrow. Afterwards.': '',
  // Charlotte:
  'After *what?* Nobody’s going to be hurt, are they?': '',
  // Nobody with a name, or the hero:
  'No. But don’t tell anybody.': '',
  'She looks at me for a long time. Then she winks, with both eyes.': '',
  // Charlotte:
  'Where? Why? Is it far?': '',

  // ---- village, box
  'A badger, in a box with a lock on it. He’s asleep. It’s the middle of the day, so he’s quite right.': '',
  'I read it to him through the lid. He turns over at the rhyme.': '',
  'I can lay it over the lid, but not over *him.* The key’s round the innkeeper’s neck.': '',
  'I push some in to him, through the slats. He pulls it over himself without waking.': '',
  'He smells it in his sleep, and his feet begin to walk. It must smell of home.': '',
  'He’s got dry straw. He wouldn’t thank me.': '',
  'He’d be a Cardinal. Nobody’s asked for a Cardinal.': '',

  // ---- village, talk half
  // an answer:
  'What is that badger for?': '',
  // Innkeeper:
  'He’s the second half! First the dragon, then the badger against my two dogs!': '',
  // Nobody with a name, or the hero:
  'What does the badger do?': '',
  // Innkeeper:
  'He loses.': '',
  // an answer:
  'Could I have the badger, please?': '',
  // Innkeeper:
  '*Have* him? Do you know what I’ve paid for the dogs?': '',
  // an answer:
  'He’d rather go home, you know.': '',
  // Innkeeper:
  'And I’d rather be a duke! We can’t all have what we like!': '',
  // an answer:
  'The dragon has asked for somebody.': '',
  // Innkeeper:
  'Asked? For who?': '',
  // Nobody with a name, or the hero:
  'He’d like the company. Before tomorrow.': '',
  // Innkeeper:
  'A penny a pie! Tell your mother!': '',
  // an answer:
  'For a Princess.': '',
  // Innkeeper:
  'We haven’t got one! We’ve got a niece, and she says she won’t!': '',
  // an answer:
  'For somebody brave.': '',
  // Innkeeper:
  'Well, that’s not me! I’ve got a note from the doctor!': '',
  // an answer:
  'He didn’t give a name. He said “round”.': '',
  // Nobody with a name, or the hero:
  'The innkeeper looks down at himself. It takes a while.': '',
  // Innkeeper:
  'There’s rounder than me.': '',
  'The *badger’s* round! Take him! Here’s the key! Tell him it’s from all of us!': '',
  // Nobody with a name, or the hero:
  'He’s warm, and heavier than he looks, and he goes on sleeping, with his nose up my sleeve.': '',
  // an answer:
  'He was very pleased.': '',
  // Innkeeper:
  'Pleased! Dreadful! Tell him I’ve gone thin!': '',

  // ---- village, night inn
  'Dark, and shut. The innkeeper’s gone to bed happy. He sold forty pies. He says it was sixty.': '',
  'I would push it under the door for him, but he’d only charge for the clover.': '',

  // ---- village, night bell
  'It’s struck eleven. Everybody heard it.': '',
  '“…comes up and counts again.” Up there an owl says *hoo*.': '',

  // ---- village, banner
  '“HERE LAYS THE DRAGON WHAT WAS SLAYED.”': '',
  'I read it aloud. In his sleep, the dragon puts one ear flat, as if it hurt.': '',
  'I hold the slate beside the sign. One of them’s spelt right.': '',

  // ---- village, night table
  'Crumbs, somebody’s hat, and one hen, who isn’t going to be counted tonight.': '',
  'He read it from that end of the table. Eleven times. The parson asked for the last two.': '',

  // ---- village, sleeper
  'He’s asleep right across the road, from the pump to the church wall. He’s smiling. There’s gravy on him.':
    '',
  '“The sun goes down, the rooks go over, and I am up to here in…”': '',

  // ---- village, night george
  // St George:
  'I have never been at one of these to the end before. Three people asked me whether I had eaten.': '',
  'If one reads it to him he only smiles. I have tried. It is so very *right*, you see.': '',

  // ---- village, light
  'There’s one light up there. That’s our window. My mother’s sitting up.': '',
  'She’ll want to hear it. But she’ll want to see me first.': '',

  // ---- village, talk asleep
  // an answer:
  'Wake up!': '',
  // Dragon:
  'I am quite awake. It is *delightful.* Do go on.': '',
  // Nobody with a name, or the hero:
  'He is fast asleep.': '',
  // an answer:
  'There’s breakfast.': '',
  // Nobody with a name, or the hero:
  'He smiles, and moves over a little, to make room for it.': '',
  'The tail takes my hand, quite kindly, and keeps it for a while.': '',
  'He said that in his sleep.': '',
  'He breathes in, and the shutters open. He breathes out, and they shut.': '',
  // an answer:
  'I pull at his tail.': '',
  'I let him sleep.': '',

  // ---- village, talk watch
  // an answer:
  'Can’t you wake him?': '',
  // St George:
  'I shook him by the shoulder. He said “How kind”, and moved up.': '',
  // an answer:
  'Has he said anything at all?': '',
  // St George:
  'Once. I had said to myself, “Now there is only him and me.”': '',
  '“*He and I,*” he said, as clear as anything. And then he was gone again.': '',
  // an answer:
  'You were very good today.': '',
  // St George:
  'I was so afraid that I should hit him. Do you know, he thanked me? Lying there. Out of the corner of his mouth.':
    '',
  // an answer:
  'I’ll think of something.': '',
  // St George:
  'You always do. I had noticed.': '',

  // ---- village, talk wrong word
  // an answer:
  '“…clover.”': '',
  // Nobody with a name, or the hero:
  'He smiles, and sleeps deeper than before.': '',
  'That was the right word. He could sleep through right words till Christmas.': '',
  // an answer:
  '“…cabbage.”': '',
  // Dragon:
  '*Cabbage?*': '',
  // Nobody with a name, or the hero:
  'One eye is open.': '',
  // Dragon:
  '*Clover.* It is *clover!* Who says a thing like that in the middle of the… What time is it?': '',
  // St George:
  'Past eleven.': '',
  // Dragon:
  'And you are still *up?* Because of me? What must your mother think?': '',
  // Nobody with a name, or the hero:
  'He gets up, one end after the other.': '',
  // Dragon:
  'Then we shall see *you* home. No, no. I have always wanted to see somebody home.': '',
  'Good night!': '',
  // Nobody with a name, or the hero:
  'He says it to the whole street, quite softly. A window opens.': '',
  // Charlotte:
  'Good night, dragon! Good night!': '',
  // Another voice:
  'Night, then!': '',
  // Dragon:
  'I have lost *count.*': '',
  // St George:
  'I ought to ride on tonight.': '',
  // Nobody with a name, or the hero:
  'My mother says you’re to stay to breakfast.': '',
  // St George:
  'Did she say that?': '',
  // Nobody with a name, or the hero:
  'She will.': '',
  'There’s still a light in our window. My father is standing beside it. *Standing.* In his boots.': '',
  // Father:
  'Evening.': '',
  // Dragon:
  'Good evening!': '',
  // Mother:
  'You’re late.': '',
  // Nobody with a name, or the hero:
  'She says it to all three of us.': '',
  // an answer:
  '“…uncles.”': '',
  // Dragon:
  '*Uncles?* Whose?': '',
  // an answer:
  '“…boots.”': '',
  // Dragon:
  '*Boots?* In *June?*': '',

  // ---- who speaks
  Father: '',
  Mother: '',
  Dragon: '',
  'St George': '',
  Innkeeper: '',
  Charlotte: '',
  'A voice': '',
  'Another voice': '',
  Everybody: '',

  // ---- names, pages and hints
  'Lines Written Lying Down': '',
  clover: '',
  sheep: '',
  moon: '',
  chimneys: '',
  giants: '',
  mutton: '',
  bookshelf: '',
  window: '',
  hearth: '',
  'Father, under a quilt': '',
  'Up the hill': '',
  'Three words are missing. I can try whatever I’ve looked at up here.': '',
  'Read it to him': '',
  'Let him look for himself': '',
  'what he is up to here in': '',
  'what the shepherd counts': '',
  'what comes up': '',
  'The sun goes down, the rooks go over,': '',
  'and I am up to here in {lies}.': '',
  'The shepherd counts his {counts}, and then': '',
  'the {rises} comes up and counts again.': '',
  'The sun goes down, the rooks go over,\nand I am up to here in clover.\nThe shepherd counts his sheep, and then\nthe moon comes up and counts again.':
    '',
  'evening sky': '',
  'the vale': '',
  cave: '',
  'my father’s sheep': '',
  'big flat stone': '',
  'the dragon': '',
  Home: '',
  'hot supper': '',
  'the poem': '',
  'church tower': '',
  'bell rope': '',
  'lace curtain': '',
  'green garlands': '',
  'forty pies': '',
  'somebody in the stable': '',
  'dry straw': '',
  'horse trough': '',
  'nosebag with oats': '',
  'St George’s horse': '',
  'St George’s helmet': '',
  hens: '',
  'the innkeeper': '',
  'piece of garland': '',
  'pocketful of oats': '',
  'red flannel petticoat': '',
  'wet bracken': '',
  'Down to the village': '',
  sky: '',
  stable: '',
  'hen in a helmet': '',
  'his nose': '',
  'behind his foreleg': '',
  'his belly': '',
  'his tail': '',
  'the folds of his neck': '',
  'small black spot': '',
  'box in the stable': '',
  'red flannel': '',
  'wet straw': '',
  'heap of straw': '',
  'sleeping badger': '',
  'the Princess': '',
  'heap of straw and wet leaves': '',
  everybody: '',
  'the innkeeper and his pies': '',
  'the Princess on the stone': '',
  'straw and wet leaves': '',
  'the dragon, in the cave': '',
  smoke: '',
  'the stone': '',
  'the Princess, on all fours': '',
  'hot pie': '',
  'the inn': '',
  'the innkeeper’s new sign': '',
  'what is left of the banquet': '',
  'the dragon, asleep': '',
  'one light': '',
  'What did Father see?': '',
  'Somebody in this room knows.': '',
  'Talk to the quilt, and ask what he saw.': '',
  'One eye shut': '',
  'What do you do when somebody is new, and all by himself?': '',
  'My mother always has something left over, if she knows who it’s for.': '',
  'Talk to Mother, and give the hot supper to the dragon on the hill.': '',
  'Three holes in a poem': '',
  'It’s about what you see from where he’s lying. But he’s never looked.': '',
  'Look at what he’s lying in, at who’s sitting round him, and at the sky. Every word that you find can go into the poem.':
    '',
  'The words have to fit. What’s he up to here in? What does a shepherd count? What comes up?': '',
  'Look at the clover, the sheep and the evening sky. Then talk to him: *clover*, *sheep*, *moon.*': '',
  'Good night': '',
  'He has said good night. There’s an answer to that.': '',
  'Seven hens': '',
  'They could be counted, if only they stood still.': '',
  'Hens stand still when there is something on the ground. It hangs by the horse.': '',
  'Take oats from the nosebag, and use them on the hens. If there’s one missing after that, listen.': '',
  'The seventh is in St George’s helmet, on the bench. Click on it when the six have been counted.': '',
  'Not a sound since Tuesday': '',
  'The bell is where it was. St George would only have to hear it.': '',
  'The rope’s too high for me. Somebody here has a much longer neck, and eats anything green.': '',
  'Take a piece of the garland, and use it on the bell rope. The horse does the rest. Or let Charlotte climb on your shoulders.':
    '',
  'The niece who was eaten': '',
  'The innkeeper says I’m not to look in the stable.': '',
  'Charlotte would come out at once, if she believed in the dragon. She wants to see something of his.': '',
  'Give the poem to Charlotte in the stable.': '',
  'Two who would rather not': '',
  'He doesn’t want honour. What did he miss, all those years?': '',
  'Tell him about the banquet.': '',
  'One spark': '',
  'It wants something that burns, and something that would rather not.': '',
  'There’s something on the fire at home that does nothing but smoke. And my father knows about fires.': '',
  'Dry straw from the village first, on the black spot by the cave. Then the wet bracken from home on top of it.':
    '',
  'Where he would not notice it': '',
  'He doesn’t know it himself. We’ll have to try.': '',
  'Touch him here and there. When he stops talking, it was the wrong place.': '',
  'Click on the folds of his neck.': '',
  'Something red': '',
  'It has to go round a neck, and be seen from a horse.': '',
  'There’s something very red at home. We don’t mention it.': '',
  'Ask Mother for the red flannel petticoat, by clicking on it, and use it on the dragon.': '',
  'There ought to be a Princess': '',
  'It’s being a captive that counts, says St George. The rest is lace. Who’s a captive here?': '',
  'Somebody’s asleep in a box in the stable. Asking nicely doesn’t help. The innkeeper only believes what’s dreadful.':
    '',
  'Tell the innkeeper that the dragon has asked for somebody, and that he said “round”. Charlotte gives you the lace curtain.':
    '',
  'Use the lace on the badger, and then the Princess on the big flat stone up on the hill.': '',
  'The last evening': '',
  'He says that he rides on. I could ask him about that.': '',
  '“I can see everything!”': '',
  'They grumble that they can see too much. What did we put by the cave for that?': '',
  'The heap needs a spark, and the dragon is afraid of so many people. Talk to him. Who isn’t he afraid of?':
    '',
  'Click on the dragon. Then talk to him again: “Look at me.” Or read him his poem.': '',
  '“What’s it about?”': '',
  'They want to know what the two of them have to fall out over. There is somebody for that on the stone.':
    '',
  'If she runs away, look where she is going, and why.': '',
  'Click on the Princess. Then get a pie from the innkeeper, and put it on the stone.': '',
  '“More like a christening”': '',
  'It has to look as if it hurt. That’s what the red’s for.': '',
  'He has his chin on it. When did he put his head up, the last time? What did he hear?': '',
  'He’d do it if they were shouting for him. Somebody has to be the first. Somebody who’s been wanting to meet him.':
    '',
  'Click on the red flannel. When St George can’t see it, talk to Charlotte. Or to Mother, who thinks it’s his throat.':
    '',
  'A dragon in the road': '',
  'Shouting doesn’t help. Nor does breakfast. What is it that he can’t bear?': '',
  'He can’t let a wrong word stand, not even when he’s dead, or asleep.': '',
  'Use the poem on him, and read it wrong.': '',

  // ---- goals
  'Find out what Father saw on the hill': '',
  'Get the dragon some supper': '',
  'Find three words for the dragon’s poem': '',
  'Let St George see and hear that it isn’t so': '',
  'Seven hens, eaten like peas': '',
  'The church bell, swallowed': '',
  'The niece, on Tuesday': '',
  'Get everything for a fight that hurts nobody': '',
  Smoke: '',
  'A place that doesn’t hurt, and something red round it': '',
  'A Princess': '',
  'Give them what they want: “I can see everything!”': '',
  'Give them what they want: “What’s it about?”': '',
  'Give them what they want: “It’s more like a christening!”': '',
  'Give the people their fight': '',
  'Get the dragon out of the road': '',

  // ---- the end
  'St George stayed to breakfast, and then to dinner, and then there was a wall to be mended. The next place is still waiting for him, and it is still raining there.':
    '',
  'The dragon comes down every Tuesday to read. The innkeeper sells pies, and tells people that he always liked him.':
    '',
  'The badger was not hurt. He has kept the lace.': '',

  // ---- who made it
  'The story': '',
  'After “The Reluctant Dragon” by Kenneth Grahame, from “Dream Days”, 1898.': '',
  'Pictures and sounds': '',
  'The pictures were painted by a computer, with the free model FLUX.2 klein 4B by Black Forest Labs, over drawings that were made for this game.':
    '',
  'What has no picture yet is drawn by the engine. There are no sounds yet.': '',
};
