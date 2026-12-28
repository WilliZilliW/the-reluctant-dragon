import type { Texts } from '../engine/core/phrase';

/**
 * Every text of the game beside itself in another language. `tools/texts.mjs` writes this file again and keeps what is
 * translated. What is empty is not translated yet. A name can have forms: `{ name: 'lamppu', all: 'lampulle' }`.
 */
export const texts: Texts = {
  // ---- the opening screen
  'The Reluctant Dragon': 'Vastahakoinen lohikäärme',
  'After the story by Kenneth Grahame': 'Kenneth Grahamen tarinan pohjalta',

  // ---- the beginning
  'My father came down from the hill yesterday, ahead of his sheep. He’s been in bed ever since.':
    'Isä tuli eilen mäeltä kotiin ennen lampaitaan. Siitä asti hän on ollut sängyssä.',

  // ---- carried, supper
  'Mutton stew, in a cloth. It’s still hot. I’ve had mine. I’m only looking.':
    'Lammaspataa liinan sisällä. Vielä kuumaa. Minä söin jo. Kunhan katson.',

  // ---- carried, garland
  'An arm’s length of oak leaves on a string. Wherever I hold it, the horse can see it.':
    'Käsivarren mitta tammenlehtiä narussa. Hevonen näkee sen, pidin sitä missä pidin.',

  // ---- carried, oats
  'Oats. Some of them have already found the hole in the pocket.':
    'Kauraa. Osa on jo löytänyt taskusta reiän.',

  // ---- carried, bracken
  'Wet through. It’ll never burn on its own. On top of something that does, it could spoil a whole day.':
    'Läpimärkiä. Yksinään ne eivät syty ikinä. Jos alla palaa jokin muu, niillä saa pilattua kokonaisen päivän.',

  // ---- carried, lace
  'White lace, with ferns on it. St George says it’s only the rest. But you do see the rest first.':
    'Valkoista pitsiä, jossa on saniaisia. Yrjänän mielestä vain loppu on pitsiä. Mutta loppu näkyy ensimmäisenä.',
  'Over the ears, and round, and a bow at the back. He doesn’t wake up.':
    'Korvien yli, ympäri ja rusetti taakse. Se ei herää.',
  'And there she is. *She’s* asleep, too.': 'Ja siinä hän on. *Hänkin* nukkuu.',

  // ---- carried, straw
  'Bone dry. I shouldn’t say anything warm to it.': 'Rutikuivia. Näille ei kannata sanoa mitään lämmintä.',

  // ---- carried, flannel
  'My mother’s good flannel. It’s as red as a shout.':
    'Äidin hyvä flanelli. Se on niin punainen, että sen melkein kuulee.',

  // ---- carried, wetstraw
  'Straw that’s been in the trough. It would sulk on any fire.':
    'Kaukalossa käyneitä olkia. Nämä murjottaisivat missä tulessa tahansa.',

  // ---- carried, badger
  'A captive. He doesn’t know it. He’s dreaming, and one foot is going home.':
    'Vanki. Ei tiedä sitä itse. Näkee unta, ja yksi jalka on jo menossa kotiin.',
  'Grey, with a striped nose. He could be anybody, if you put something over him.':
    'Harmaa, nenässä raita. Voisi olla kuka tahansa, jos päälle panisi jotain.',

  // ---- carried, princess
  'White lace, a drooping head, and rather a long nose. She snores a little. It must be sorrow.':
    'Valkoista pitsiä, painunut pää ja aika pitkä nenä. Hän kuorsaa vähän. Se on varmaan surua.',

  // ---- carried, pie
  'A pie, for a lady. You could smell it from the stone.': 'Piirakka neidolle. Tuoksuu kivelle asti.',

  // ---- cottage, shelf
  'Natural history on the left, fairy tales on the right. After today a few of them will have to change sides.':
    'Vasemmalla luonnontiede, oikealla sadut. Tämän päivän jälkeen muutama saa vaihtaa puolta.',
  'I’ve read them all. It’s a great help to know what a thing is before you meet it.':
    'Olen lukenut kaikki. On suuri apu tietää, mikä jokin on, ennen kuin sen tapaa.',
  'Most of them are borrowed. The parson says I can bring them back when I’m old.':
    'Enimmäkseen lainassa. Kirkkoherra sanoo, että voin palauttaa ne sitten vanhana.',
  'They’ve been read over breakfast before. You can tell by the marmalade. But stew’s another matter.':
    'Niitä on ennenkin luettu syödessä. Sen näkee hillosta. Mutta pata on eri asia.',
  'Natural history, or fairy tales? It’s a poem about sheep, by a dragon. I keep it in my pocket.':
    'Luonnontiedettä vai satua? Runo lampaista, ja sen on tehnyt lohikäärme. Pidän sen taskussa.',
  'It would make them look as if they had won something. Perhaps they have. But I need it.':
    'Kirjat näyttäisivät siltä kuin olisivat voittaneet jotain. Ehkä ovatkin. Mutta tarvitsen tätä.',
  'The books don’t want oats. The mice behind them would.':
    'Kirjat eivät halua kauraa. Hiiret niiden takana haluaisivat.',
  'I could press it between two pages. It drips on the Fishes. They don’t mind.':
    'Yhden voisi prässätä kirjan väliin. Vettä tippuu Kalojen päälle. Ne eivät ole moksiskaan.',
  'The fairy tales are full of red things. They all belong to somebody who should have stayed at home.':
    'Sadut ovat punaista täynnä. Aina se on jollakulla, jonka olisi kannattanut pysyä kotona.',
  'It hides the fairy tales nicely. But I know where they are.':
    'Sadut jäävät hienosti piiloon. Mutta minä tiedän, missä ne ovat.',
  'Bookmarks for a hundred years. But I need it for something else.':
    'Kirjanmerkkejä sadaksi vuodeksi. Mutta näille on muuta käyttöä.',
  'The books have been damp once. The Birds have never been the same.':
    'Kirjat ovat kastuneet kerran. Linnut eivät ole toipuneet siitä vieläkään.',
  'Natural history. He won’t fit between the Fishes and the Birds.':
    'Luonnontiedettä. Mutta Kalojen ja Lintujen väliin se ei mahdu.',
  'She’s in here eleven times. She never looks like this.':
    'Näissä on yksitoista prinsessaa. Yksikään ei ole tämän näköinen.',

  // ---- cottage, window
  'The hill, with the sun going down behind it. It’s longer than it was last week.':
    'Mäki, ja aurinko menossa sen taakse. Mäki on pidempi kuin viime viikolla.',
  'My mother cleans it every Saturday, so that she can see who’s late.':
    'Äiti pesee sen joka lauantai, että näkee, kuka on myöhässä.',
  'I hold it up at the window. If he can smell it from there, he’ll think well of us already.':
    'Nostan padan ikkunaan. Jos hän haistaa sen sinne asti, hän pitää meistä jo valmiiksi.',
  'Flags, all the way down to the inn. I make it nine. My father won’t look, so he makes it none.':
    'Lippuja krouville asti. Minä lasken yhdeksän. Isä ei suostu katsomaan ja saa nolla.',
  'It would keep the draught out. No.': 'Tällä saisi vedon tukittua. Ei.',
  'My mother looks at the garland, and at her clean window. I take it down again.':
    'Äiti katsoo köynnöstä ja sitten puhdasta ikkunaansa. Otan sen pois.',
  'The sparrows on the sill are very much in favour.':
    'Varpuset ikkunalaudalla kannattavat ajatusta lämpimästi.',
  'There are two of them up there now, a long one and a short one. The short one is listening.':
    'Siellä on nyt kaksi, pitkä ja lyhyt. Lyhyt kuuntelee.',
  'It drips on the sill. My mother says a word that I didn’t know she knew.':
    'Laudalle tippuu vettä. Äiti sanoo sanan, jota en tiennyt hänen osaavan.',
  'They’d see it from the road. We don’t mention it, and we don’t put it in the window either.':
    'Se näkyisi tielle. Siitä ei puhuta, eikä sitä panna ikkunaankaan.',
  'My mother says that people with curtains have something to hide.':
    'Äiti sanoo, että verhot on niillä, joilla on jotain salattavaa.',
  'The sparrows would have it all by tomorrow.': 'Varpuset veisivät ne huomiseen mennessä.',
  'It runs down the glass. My mother cleans that on Saturdays.':
    'Vesi valuu ruutua pitkin. Äiti pesee sen lauantaisin.',
  'I hold him up to see the view. He snores a round patch on the glass.':
    'Nostan mäyrän katsomaan maisemaa. Se kuorsaa lasiin pyöreän läikän.',
  'She looks out for her rescuer. That is, her nose points that way.':
    'Hän tähyää pelastajaansa. Tai siis nenä osoittaa sinne päin.',
  'There’s an eye in the window. It’s reading the bookshelf.': 'Ikkunassa on silmä. Se lukee kirjahyllyä.',
  'It fills the window from side to side. It winks.': 'Koko ikkuna on silmää täynnä. Se vinkkaa.',

  // ---- cottage, hearth
  'Mutton stew. There’s always some left over, and my mother always knows who for.':
    'Lammaspataa. Sitä jää aina yli, ja äiti tietää aina, kenelle.',
  'A hook for the kettle, and a hook for my father’s hat. The hat’s having a quiet week.':
    'Koukku kattilalle ja koukku isän hatulle. Hatulla on ollut hiljainen viikko.',
  'The fire’s nearly out. My mother’s waiting up for the pot.':
    'Tuli on melkein sammunut. Äiti valvoo ja odottaa pataa.',
  'It’s just come from there.': 'Siitä se juuri tuli.',
  'She’s burning wet bracken. There’s no flame at all, only smoke. You can’t see the kettle.':
    'Äiti polttaa märkiä saniaisia. Liekkiä ei ole ollenkaan, pelkkää savua. Kattilaa ei näy.',
  'Wet bracken on a good dry fire. I’ve lost sight of my mother twice.':
    'Märkiä saniaisia kunnon kuivassa tulessa. Äiti on hävinnyt näkyvistä jo kahdesti.',
  'Somewhere in there my mother is telling the kettle what she thinks of it.':
    'Äiti on jossain tuolla ja sanoo kattilalle suorat sanat.',
  'It’s slate. It wouldn’t even burn. And he’d know. I’m sure he’d know.':
    'Se on kiveä. Ei se edes palaisi. Ja hän tietäisi. Ihan varmasti tietäisi.',
  'Green oak. It would only sit there and hiss at my mother.':
    'Tuoretta tammea. Se vain kököttäisi siinä ja sihisisi äidille.',
  'It’d be porridge. Then I’d have to eat it.': 'Siitä tulisi puuroa. Sitten se pitäisi syödä.',
  'Now that the wet bracken’s gone, you can see the kettle. It was there all the time.':
    'Kun märät saniaiset ovat poissa, kattila näkyy. Siinä se oli koko ajan.',
  'It’s just come out of there. My mother can see again.': 'Siitä ne juuri otettiin. Äiti näkee taas.',
  'It has only just got dry.': 'Se ehti juuri kuivua.',
  'One spark, and it’s a very expensive smell.': 'Yksi kipinä, ja täällä haisee todella kalliilta.',
  'One straw’s gone up the chimney before I can let go. It burns like *anything.*':
    'Yksi korsi lähtee piipusta taivaalle ennen kuin ehdin päästää irti. Nämä palavat ihan *hulluna.*',
  'There’s enough in there already that doesn’t burn.': 'Siellä on jo tarpeeksi sellaista, mikä ei pala.',
  'He’d like that. He’d stay till March, and I need him tomorrow.':
    'Siitä se tykkäisi. Se jäisi tähän maaliskuuhun, ja minä tarvitsen sitä huomenna.',
  'With all that lace on? She’d go up like the straw.': 'Noissa pitseissäkö? Hän leimahtaisi kuin oljet.',
  'She’s put the kettle on again. For five, she says, and a bucket.':
    'Äiti on pannut kattilan taas tulelle. Viidelle, hän sanoo, ja ämpärille.',

  // ---- cottage, father
  // Father:
  'Shut the door.': 'Ovi kiinni.',
  // Nobody with a name, or the hero:
  'A quilt, with a pair of boots at one end. My father’s in there somewhere.':
    'Peitto, ja toisesta päästä tulee saappaat. Isä on siellä jossain.',
  'He’s got his good boots on. He says you never know.':
    'Hänellä on jalassa hyvät saappaat. Koskaan ei kuulemma tiedä.',
  // Father:
  'Is it shut?': 'Onko se kiinni?',
  'If that’s for him, don’t tell me. If that’s for me, leave it by the boots.':
    'Jos tuo on sille, älä kerro. Jos tuo on minulle, jätä saappaiden viereen.',
  'What’s all that noise?': 'Mikä meteli siellä on?',
  'Clover. Hm. That’s right enough, about the counting.':
    'Apilassa. Hm. Tuo laskeminen pitää kyllä paikkansa.',
  'Is it Christmas?': 'Onko joulu?',
  'For me? I’m not *that* ill.': 'Minulleko? En minä *niin* kipeä ole.',
  'Is he still up there?': 'Vieläkö se on siellä?',
  'That’s what your mother burns. It’s good for smoke and bad for tempers.':
    'Noita äitisi polttaa. Niistä tulee savua ja riitaa.',
  'Your mother’s cold, and won’t say why.': 'Äitiäsi palelee. Ei suostu sanomaan, miksi.',
  'That’s your mother’s. Put it back before she… Does she know? Then put it back *quicker.*':
    'Äitisi oma. Pane takaisin, ennen kuin hän… Tietääkö hän? Pane sitten *nopeammin* takaisin.',
  'Who’s getting married?': 'Kuka menee naimisiin?',
  'Dry. Good. Now you want something wet for on top.': 'Kuivaa. Hyvä. Nyt vielä märkää päälle.',
  'Wet. That’s for on top. Where’s your dry?': 'Märkää. Se tulee päälle. Missä sinulla on kuivat?',
  'I’ve seen him. He goes home past the sheep of a morning. Very steady.':
    'Tuttu mies. Menee aamuisin lampaiden ohi kotiin. Tasainen kulkija.',
  'Pleased to meet you, miss.': 'Hauska tutustua, neiti.',

  // ---- cottage, mother
  // Mother:
  'Ask your father what he saw. He’s been telling it to the pillow all day, and the pillow won’t say.':
    'Kysy isältäsi, mitä hän näki. Hän on kertonut sitä tyynylle koko päivän, eikä tyyny kerro minulle mitään.',
  // Nobody with a name, or the hero:
  'My mother. She isn’t afraid of anybody who hasn’t had his supper.':
    'Äiti. Hän ei pelkää ketään, joka ei ole saanut iltaruokaa.',
  'She never says dragon. She says “your friend”.': 'Äiti ei koskaan sano lohikäärme. Hän sanoo ”ystäväsi”.',
  // Mother:
  'All alone up there. Has he eaten? Has anybody *asked* him?':
    'Siellä hän on ihan yksin. Onko hän syönyt? Onko kukaan *kysynyt* häneltä?',
  'It’s only what we had ourselves. Hold it straight, and don’t keep him waiting.':
    'Samaa vain, mitä itsekin söimme. Pidä suorassa, äläkä anna hänen odottaa.',
  // Nobody with a name, or the hero:
  'She ties a cloth round the pot. It’s hot, and heavy, and smells of mutton.':
    'Äiti käärii padan liinaan. Se on kuuma ja painava ja tuoksuu lampaalta.',
  'There’s a dragon on the hill. He hasn’t had any supper.':
    'Mäellä on lohikäärme. Hän ei ole saanut iltaruokaa.',
  // Mother:
  'And you *left* him there?': 'Ja sinä *jätit* hänet sinne?',
  'Is that still here? It was hot when I gave it you.':
    'Vieläkö tuo on täällä? Se oli kuumaa, kun sen sinulle annoin.',
  'I know what’s in it. I put it there. It isn’t *my* friend who’s hungry.':
    'Tiedän kyllä, mitä siinä on. Itse panin. Ei se ole *minun* ystäväni, jolla on nälkä.',
  'Did he eat it all? Well, then.': 'Söikö hän kaiken? No niin.',
  'I don’t say he isn’t nice. I say we don’t know his people.':
    'En minä sano, ettei hän ole mukava. Minä sanon, ettei me tunneta hänen sukuaan.',
  'There you are. Have you eaten? What are all those flags for?':
    'Siinähän sinä olet. Oletko syönyt? Mitä varten nuo kaikki liput ovat?',
  'What a hand he writes! And look at yours.': 'Miten kaunis käsiala! Ja katso omaasi.',
  'Very pretty. Where was it before you had it?': 'Oikein sievä. Missä se oli, ennen kuin se oli sinulla?',
  'Is that all you’ve had since breakfast?': 'Tuotako sinä olet syönyt aamusta asti?',
  'Your friend has company, I see. Have they had anything hot?':
    'Ystävälläsi näkyy olevan seuraa. Ovatko he saaneet mitään lämmintä?',
  'Don’t bring it *back!* I’ve only just found the kettle.':
    'Älä tuo niitä *takaisin!* Löysin juuri kattilan.',
  'Twice round, and tie it at the back. Why are you still here?':
    'Kahdesti ympäri ja solmu niskaan. Miksi sinä vielä seisot siinä?',
  'Twice round, and not too tight. Has he got anybody to rub his chest?':
    'Kahdesti ympäri, eikä liian kireälle. Onko hänellä ketään, joka hieroisi rinnan?',
  'That’s from the inn. It wants washing. Give it here… No? Then don’t drag it.':
    'Tuo on krouvista. Se kaipaa pesua. Anna tänne… Ei vai? Älä sitten laahaa sitä.',
  'Not on my floor! Is that for his *bed?* That’s hardly enough for one foot.':
    'Ei minun lattialleni! Hänen *sänkyynsäkö* nuo ovat? Eihän tuo riitä yhdelle jalallekaan.',
  'You’re dripping. *It’s* dripping. Out!': 'Sinä valut. *Nuo* valuvat. Ulos!',
  'Put him down. No, *not* on the bed. Has he eaten?': 'Pane se alas. *Ei* sängylle. Onko se syönyt?',
  'How is his poor throat?': 'Miten hänen kurkkuparkansa voi?',
  'Who is this? She doesn’t look well. She’s all nose.':
    'Kukas tämä on? Huonovointisen näköinen. Pelkkää nenää.',
  'Bring her in out of the draught.': 'Tuo hänet pois vedosta.',
  'Sit down, all of you. Those who can.': 'Istukaa nyt, kaikki. Ne jotka mahtuvat.',
  'Has he eaten? I know there was a banquet. I asked if he’s *eaten*.':
    'Onko hän syönyt? Tiedän, että oli juhlat. Kysyin, onko hän *syönyt*.',

  // ---- cottage, up
  'He’s as big as a barn, if a barn could cross its paws. He’s looking at the view.':
    'Hän on kuin lato, jos lato osaisi panna tassut ristiin. Hän katselee maisemaa.',
  // Dragon:
  'If you have come to throw something, I should so like to know what it is first.':
    'Jos tulit heittämään minua jollakin, tahtoisin kovin mielelläni tietää ensin, millä.',
  // Nobody with a name, or the hero:
  'The door to the hill. There’s a bolt on it. Nobody has shot it, in case somebody wants to come in.':
    'Ovi mäelle. Siinä on salpa. Kukaan ei ole pannut sitä kiinni, siltä varalta että joku haluaa sisään.',
  'Yes. Up the hill, while it’s hot.': 'Niin. Mäelle, ennen kuin se jäähtyy.',

  // ---- cottage, talk father
  // an answer:
  'What did you see up there?': 'Mitä sinä siellä näit?',
  // Father:
  'Scales.': 'Suomuja.',
  'Big as the barn. Sat there by the cave, looking at the view.':
    'Iso kuin lato. Istui luolan suulla ja katseli maisemaa.',
  'He wished me a good evening.': 'Toivotti minulle hyvää iltaa.',
  // Nobody with a name, or the hero:
  'And what did you say?': 'Mitä sinä sanoit?',
  // Father:
  'I said it on the way down.': 'Sanoin sen alamäessä.',
  // Nobody with a name, or the hero:
  'Scales, and good manners? Then he’s a *dragon*. I’ve got him on the shelf.':
    'Suomut ja hyvät tavat? Sittenhän se on *lohikäärme*. Semmoinen on minulla hyllyssä.',
  // Mother:
  'All alone up there? And has he eaten?': 'Ihan yksinkö siellä? Onko hän syönyt?',
  // an answer:
  'What about your sheep?': 'Entä lampaat?',
  // Father:
  'Still up there. *Listening* to him. That shows you what sheep know.':
    'Siellä vielä. *Kuuntelevat* sitä. Siitä näet, mitä lammas ymmärtää.',
  // an answer:
  'I’ll go up and have a look.': 'Minä käyn katsomassa.',
  // Father:
  'I don’t hold with it.': 'Ei se passaa.',
  'Take your scarf.': 'Ota huivi.',
  // an answer:
  'Did he do anything to you?': 'Tekikö hän sinulle jotain?',
  // Father:
  'I’ve nothing against him. I’ve nothing against the sea, either. I don’t go and stand in it.':
    'Ei minulla ole mitään sitä vastaan. Ei ole merta vastaankaan. En silti mene sinne seisomaan.',
  // an answer:
  'Who did you tell about him?': 'Kenelle sinä kerroit hänestä?',
  // Father:
  'Nobody. Only the baker.': 'En kenellekään. Leipurille vain.',
  // Nobody with a name, or the hero:
  'That *is* everybody.': 'Sehän on sama kuin *kaikille*.',
  // an answer:
  'They’ve sent for St George.': 'Ne ovat hakeneet Pyhän Yrjänän.',
  // Father:
  'Did he look at the sheep? You can tell a man by how he looks at sheep.':
    'Katsoiko se lampaita? Miehen näkee siitä, miten se lampaita katsoo.',
  // an answer:
  'I have to go.': 'Nyt pitää mennä.',
  'How do you make a fire that smokes?': 'Miten tehdään tuli, joka savuaa?',
  // Father:
  'Dry below. Wet on top.': 'Kuivaa alle. Märkää päälle.',
  'They’ll see it on the next hill. Why?': 'Näkyy seuraavalle mäelle asti. Miten niin?',
  // Nobody with a name, or the hero:
  'It’s for a friend.': 'Yhdelle ystävälle.',
  // Father:
  'I don’t hold with it. Mind your eyebrows.': 'Ei se passaa. Varo kulmakarvojasi.',
  // an answer:
  'He says good evening to you.': 'Hän käski sanoa hyvää iltaa.',
  // Father:
  'Does he.': 'Vai niin.',
  // Nobody with a name, or the hero:
  'Nothing moves under the quilt for some time.': 'Peiton alla ei liiku hetkeen mikään.',
  // Father:
  'He never heard mine, then.': 'Ei se sitten kuullut minun.',

  // ---- cottage, flannel
  'My mother’s red flannel petticoat, hung up to dry. We don’t mention it.':
    'Äidin punainen flanellialushame, kuivumassa. Siitä ei puhuta.',
  'It’s the reddest thing in three parishes, and only three people know.':
    'Se on kolmen pitäjän punaisin esine, ja siitä tietää vain kolme ihmistä.',
  'A poem in a petticoat. My mother would wash it.': 'Runo alushameessa. Äiti pesisi sen.',
  'Red and green. Now it *is* Christmas.': 'Punaista ja vihreää. Nyt *on* joulu.',
  'It has no pocket. I’ve looked.': 'Siinä ei ole taskua. Minä katsoin.',
  // Mother:
  'And what do you want with my good flannel?': 'Ja mitä sinä minun hyvällä flanellillani teet?',
  // Nobody with a name, or the hero:
  'I don’t know where it goes yet.': 'En tiedä vielä, mihin se tulee.',
  // Mother:
  'Then it stays where it is till you do.': 'Sitten se pysyy tuossa, kunnes tiedät.',
  // Nobody with a name, or the hero:
  'It’s for my friend. To go round his neck.': 'Se tulee ystävälle. Kaulan ympärille.',
  // Mother:
  'A sore throat! With a neck like that! And you stand there and say nothing!':
    'Kurkku kipeänä! Ja sellainen kaula! Ja sinä vain seisot siinä etkä sano mitään!',
  // Nobody with a name, or the hero:
  'I haven’t told her anything that isn’t true. She did the rest herself.':
    'En sanonut mitään, mikä ei olisi totta. Loput äiti teki itse.',
  'The flannel’s only just dry.': 'Flanelli ehti juuri kuivua.',
  'My mother’s flannel, with lace round it. She looks at it a little too long. I take it off again.':
    'Äidin flanelli pitsireunalla. Äiti katsoo sitä vähän liian pitkään. Otan pitsin pois.',
  'That’s how you make a scarecrow. My mother’s looking at me.':
    'Noin tehdään variksenpelätin. Äiti katsoo minua.',
  'My mother’s eyebrows say no.': 'Äidin kulmakarvat sanovat ei.',
  'A *red* badger. She would hardly look captive. She’d look like a colonel.':
    '*Punainen* mäyrä. Ei se vangilta näyttäisi. Se näyttäisi everstiltä.',
  'White lace and red flannel. She’d look like a birthday cake.':
    'Valkoista pitsiä ja punaista flanellia. Hän näyttäisi täytekakulta.',

  // ---- cottage, bracken
  'Bracken for the fire. It came in out of the rain this morning, and brought most of the rain along.':
    'Saniaisia tuleen. Ne haettiin aamulla sateesta, ja suurin osa sateesta tuli mukana.',
  'It’s dripping. A beetle has moved out, and is waiting by the wall till it’s over.':
    'Ne tippuvat. Yksi kuoriainen on muuttanut ulos ja odottaa seinän vieressä, että tämä menee ohi.',
  'The beetle reads the first line, and walks on.': 'Kuoriainen lukee ensimmäisen rivin ja jatkaa matkaa.',
  'Oak leaves on bracken. My mother would burn the lot.':
    'Tammenlehtiä saniaisten päälle. Äiti polttaisi koko kasan.',
  'The beetle takes one, and has to put it down again.':
    'Kuoriainen ottaa yhden jyvän ja joutuu laskemaan sen maahan.',
  'May I have some of the bracken?': 'Saisinko vähän noita saniaisia?',
  // Mother:
  'Take it, take it! It won’t burn. All it does is smoke.': 'Vie, vie! Eivät ne pala. Savuavat vain.',
  // Nobody with a name, or the hero:
  'It’d be wet again, and my mother would be… No.': 'Se kastuisi taas, ja äiti olisi… Ei.',
  'The beetle walks along the edge, all the way round. He’s never seen such a road.':
    'Kuoriainen kävelee pitsin reunaa koko matkan ympäri. Se ei ole ikinä nähnyt tällaista tietä.',
  'Wet on dry. That’s right. But not on my mother’s floor.':
    'Märkää kuivan päälle. Niin se menee. Mutta ei äidin lattialla.',
  'Wet on wet. My mother asks if I’m trying to grow something.':
    'Märkää märän päälle. Äiti kysyy, yritänkö kasvattaa jotain.',
  'His nose goes into it at once, and he sighs. It’s what his own bed is made of.':
    'Nenä painuu heti saniaisiin, ja mäyrä huokaa. Sen oma sänky on tehty näistä.',
  'She puts her nose in it, and one foot starts scratching. That isn’t what Princesses do.':
    'Nenä painuu saniaisiin, ja yksi jalka alkaa kaivaa. Prinsessat eivät tee niin.',

  // ---- cottage, down
  'The door to the road. You can hear the innkeeper from here, whether you want to or not.':
    'Ovi tielle. Krouvarin kuulee tänne asti, halusi tai ei.',

  // ---- cottage, talk mother
  // an answer:
  'For St George. He’s to fight the dragon.':
    'Pyhälle Yrjänälle. Hänen pitäisi taistella lohikäärmettä vastaan.',
  // Mother:
  'Not on an empty stomach, I hope?': 'Ei kai tyhjällä vatsalla?',
  'Neither of them.': 'Ei kumpikaan.',
  // an answer:
  'Do you think he’s dangerous?': 'Onko hän sinusta vaarallinen?',
  // Mother:
  'He sent the pot back washed.': 'Hän palautti padan pestynä.',
  // an answer:
  'I’ll be home in time.': 'Tulen ajoissa kotiin.',
  // Mother:
  'You’ll be home when you’re home, and I shall be sitting up.': 'Sinä tulet, kun tulet, ja minä valvon.',
  // an answer:
  'What’s all this smoke?': 'Mikä savu täällä on?',
  // Mother:
  'That’s the bracken. It’s wet. It does nothing but sulk and smoke.':
    'Saniaiset. Ne ovat märkiä. Murjottavat ja savuavat, muuhun niistä ei ole.',
  // an answer:
  'Would you like to be a Princess?': 'Haluaisitko sinä olla prinsessa?',
  // Mother:
  'On a washing day?': 'Pyykkipäivänäkö?',
  // an answer:
  'Will you come tomorrow?': 'Tuletko sinä huomenna?',
  // Mother:
  'I shall sit in front. If anybody is hurt I want to see who did it.':
    'Istun ihan edessä. Jos johonkuhun sattuu, tahdon nähdä, kuka sen teki.',
  'That goes for both of them.': 'Ja se koskee kumpaakin.',

  // ---- cottage, awake
  // Father:
  'Nice evening.': 'Kaunis ilta.',
  'Told him about the ewe with the bad foot. He asked how she was.':
    'Kerroin hänelle siitä uuhesta, jolla on jalka kipeä. Hän kysyi, miten se voi.',
  // Nobody with a name, or the hero:
  'He’s standing up. He’s taller than I remembered.': 'Isä seisoo. Hän on pidempi kuin muistin.',
  // Father:
  'I’d have put the ewe in.': 'Se uuhi siitä puuttuu.',

  // ---- cottage, guest
  // St George:
  'She has asked me whether I take one egg or two. I had to sit down for a moment.':
    'Hän kysyi, otanko yhden munan vai kaksi. Minun täytyi istahtaa hetkeksi.',
  'I have looked it up. There is no rule about breakfast at all.':
    'Tarkistin asian. Aamiaisesta ei ole minkäänlaista sääntöä.',
  // Nobody with a name, or the hero:
  'He’s taken his boots off, and put them next to my father’s.':
    'Hän on riisunut saappaansa ja pannut ne isän saappaiden viereen.',
  // St George:
  'I asked whether I might copy it. He said that I might copy it *twice.*':
    'Kysyin, saanko kopioida sen. Hän sanoi, että saan kopioida sen *kahdesti.*',

  // ---- downs, talk first
  // an answer:
  'Good evening. I’m the shepherd’s boy.': 'Hyvää iltaa. Olen paimenen poika.',
  // Dragon:
  'Good evening! There, you see how easy it is? The last gentleman ran.':
    'Hyvää iltaa! Kas, eihän se vaikeaa ollut. Edellinen herra juoksi.',
  // Nobody with a name, or the hero:
  'That was my father.': 'Se oli isä.',
  // Dragon:
  'He has a very good stride.': 'Hänellä on erinomainen askel.',
  'Forgive me, I keep one eye shut until supper. I am no company before supper.':
    'Suo anteeksi, pidän toista silmää kiinni illalliseen asti. Ennen illallista minusta ei ole seuraksi.',
  'It has been some time now. About four hundred years.': 'Siitä onkin jo tovi. Nelisensataa vuotta.',
  // an answer:
  'I haven’t brought anything to throw.': 'En tuonut mitään heitettävää.',
  // Dragon:
  'Nothing at all? Well! That is a beginning.': 'Etkö yhtään mitään? Kas vain! Siitä on hyvä aloittaa.',
  'Forgive me, I keep one eye shut until supper. I am no company before… Is that *mutton?*':
    'Suo anteeksi, pidän toista silmää kiinni illalliseen asti. Ennen illallista minusta ei ole… Onko tuo *lammaspataa?*',

  // ---- downs, sky
  'The sun’s nearly gone. On the other side the moon’s coming up. Nobody else has noticed.':
    'Aurinko on melkein laskenut. Toisella puolella nousee kuu. Kukaan muu ei ole huomannut.',
  'I hold it up. A rook looks interested.': 'Nostan padan ilmaan. Yksi naakka kiinnostuu.',
  'That’s a *thing.* I’ll keep the word for him.': 'Siinä on yksi *asia.* Pannaan sana talteen hänelle.',
  'I’ll keep that word, too.': 'Sekin sana talteen.',
  'The moon’s up. It’s looking at the sheep, and seems to have got to nine.':
    'Kuu on noussut. Se katsoo lampaita ja näyttää päässeen yhdeksään.',
  'Blue, with rooks in it. They go over in the evening. Just now they’re only going about.':
    'Sininen ja täynnä naakkoja. Illaksi ne menevät pappilaan. Vielä niillä ei ole kiire.',
  'I hold it up beside the sky. The sun’s in it, the rooks are in it. He’s left out the wind.':
    'Pidän taulua taivaan vieressä. Aurinko on mukana, naakat ovat mukana. Tuulen hän on unohtanut.',
  'I throw it up. A rook catches it, thinks better of it, and lets go.':
    'Heitän sen ilmaan. Naakka nappaa sen, tulee toisiin ajatuksiin ja pudottaa.',
  'I throw a few up. None of them comes down. Rooks.':
    'Heitän muutaman jyvän ilmaan. Yksikään ei tule alas. Naakat.',
  'I shake it. For a moment there’s a small rainbow.': 'Ravistan niitä. Hetken ilmassa on pieni sateenkaari.',
  'The wind blows it out like a sail. For a moment I think we’re all going.':
    'Tuuli pullistaa sen purjeeksi. Hetken näyttää siltä, että lähdetään kaikki.',
  'The wind takes a straw, and carries it off, right over the hill.':
    'Tuuli ottaa yhden korren ja vie sen mäen yli.',
  'Red sky at night, my father says. But it’s afternoon.':
    'Iltarusko tietää poutaa, sanoo isä. Mutta nyt on iltapäivä.',
  'I shake it. It rains, a little, on me.': 'Ravistan niitä. Vähän sataa. Minun päälleni.',
  'I hold him up to it. In the middle of the day he’d think it was a mistake.':
    'Nostan mäyrän katsomaan. Keskellä päivää se luulisi taivasta erehdykseksi.',
  'I hold her up. She doesn’t weigh what a Princess weighs. I don’t know what they weigh.':
    'Nostan hänet ylös. Ei hän paina niin kuin prinsessa. En tiedä, paljonko ne painavat.',

  // ---- downs, vale
  'Our village, very small. Forty chimneys, and a supper under every one.':
    'Meidän kylä, ihan pienenä. Neljäkymmentä savupiippua ja joka piipun alla iltaruoka.',
  'They’ve all got one down there. This is the one that’s missing up here.':
    'Siellä kaikilla on jo omansa. Tämä on se, joka täältä puuttuu.',
  'The village has its flags out. From up here it looks like washing.':
    'Kylä on liputettu. Täältä katsoen se näyttää pyykiltä.',
  'You can see everything they do down there. He says it’s as good as a book, only without a plot.':
    'Täältä näkee kaiken, mitä ne tekevät. Hänestä se on kuin kirja, juoni vain puuttuu.',
  'They ought to hear it, down there. Then nobody would need a spear.':
    'Niiden pitäisi kuulla tämä. Ei kukaan sitten tarvitsisi keihästä.',
  'They’ve got plenty of it down there. It’s all up for St George.':
    'Siellä näitä riittää. Kaikki Yrjänän kunniaksi.',
  'One pocketful, for a whole village? They’ve got pies.': 'Taskullinen koko kylälle? Niillä on piirakoita.',
  'There’s a whole hillside of it between here and there. This is the wettest.':
    'Näitä on koko rinne tästä kylään. Nämä ovat niistä märimmät.',
  'Seen through lace, the whole village looks as if it’s snowing.':
    'Pitsin läpi näyttää siltä, että koko kylässä sataa lunta.',
  'That’s where it’s from. It’s come up here to be useful.':
    'Sieltä nämä ovat kotoisin. Tulivat tänne töihin.',
  'I hold it up. Down there, far away, my mother comes out and looks up here. I hide it.':
    'Nostan sen ilmaan. Kaukana alhaalla äiti tulee ulos ja katsoo tänne. Piilotan sen.',
  'I hold it up, and let it drip in the direction of the village.':
    'Nostan oljet ilmaan ja annan niiden tippua kylän suuntaan.',
  'I hold him up so that he can see it. He lives just behind that wood. He doesn’t wake up.':
    'Nostan mäyrän katsomaan. Se asuu tuon metsän takana. Se ei herää.',
  'It could all be hers, if anybody asked no questions.':
    'Kaikki tuo voisi olla hänen, jos kukaan ei kyselisi.',

  // ---- downs, cave
  'It goes in a long way. It smells of stone, and of somebody who’s been on his own.':
    'Luola jatkuu pitkälle. Siellä haisee kivi, ja joku, joka on ollut kauan yksin.',
  'He says there’s a very good echo in there, but it never starts.':
    'Siellä on kuulemma hyvä kaiku, mutta se ei koskaan aloita.',
  'I could leave it in the cave for later. But he’s out here, and he’s hungry now.':
    'Padan voisi jättää luolaan myöhemmäksi. Mutta hän on tässä, ja hänellä on nälkä nyt.',
  'I read it into the cave.': 'Luen runon luolaan.',
  'The echo says “clover”. It *does* have to have the last word.':
    'Kaiku sanoo ”apilassa”. Sen on *pakko* saada viimeinen sana.',
  'He’d like that. But I need it for something that’s hard to reach.':
    'Siitä hän ilahtuisi. Mutta tarvitsen sitä johonkin, mihin on vaikea ylettää.',
  'I throw one in. The echo makes it sound like a sackful.':
    'Heitän yhden jyvän sisään. Kaiku tekee siitä säkillisen.',
  'It’s damp enough in there. He’s only just got out of it.':
    'Siellä on tarpeeksi kosteaa. Hän pääsi sieltä juuri pois.',
  'A curtain for his cave. “Then I could draw it, and be *out*,” he says.':
    'Verho luolan suulle. ”Sitten voisin vetää sen eteen ja olla *ulkona*”, hän sanoo.',
  'It’d burn in there as fast as out here, and nobody would see it.':
    'Siellä ne palaisivat yhtä äkkiä kuin täällä, eikä kukaan näkisi.',
  'He’d be so pleased. He’d think somebody was moving in.':
    'Hän ilahtuisi kovasti. Hän luulisi, että joku muuttaa sinne.',
  'It’s wet enough in there. He’s told me about it.': 'Siellä on märkää ilmankin. Hän on kertonut.',
  'He could go home from here. But they’d only fetch him back. The innkeeper’s got two dogs, and a box.':
    'Tästä se pääsisi kotiin. Mutta se haettaisiin takaisin. Krouvarilla on kaksi koiraa ja laatikko.',
  'Nobody would see her in there. A captive has to sit where they can be sorry for her.':
    'Siellä häntä ei kukaan näkisi. Vangin pitää istua paikassa, jossa häntä voi sääliä.',

  // ---- downs, sheep
  'My father’s sheep. They’ve sat down in a half circle, as if somebody had promised them a reading.':
    'Isän lampaat. Ne ovat asettuneet puoliympyrään, niin kuin niille olisi luvattu runoilta.',
  'It’s mutton. I hide it behind my back, and say it’s turnips.':
    'Tämä on lammasta. Piilotan padan selän taakse ja sanon, että se on naurista.',
  'They’ve moved closer to him. At night they sleep along his side, where it’s warm.':
    'Ne ovat siirtyneet lähemmäs. Yöllä ne nukkuvat hänen kylkeään vasten, kun siinä on lämmin.',
  'All there. He counts them for my father now. He says it’s no trouble. It scans.':
    'Kaikki tallella. Hän laskee ne nykyään isän puolesta. Ei kuulemma mikään vaiva. Se menee runomitassa.',
  'I read it to them. They have heard it. One of them moves her lips.':
    'Luen runon niille. Ne ovat kuulleet sen. Yksi liikuttaa huuliaan.',
  'They’ve started on the other end. I pull. They look at me as if it was *my* fault.':
    'Ne ovat aloittaneet toisesta päästä. Kiskon. Ne katsovat, niin kuin se olisi *minun* vikani.',
  'They all get up and come. I put it back in my pocket, and say it was a mistake.':
    'Kaikki nousevat ja tulevat. Panen kaurat takaisin taskuun ja sanon, että se oli erehdys.',
  'Sheep don’t eat bracken. That’s why there’s so much of it, my father says.':
    'Lampaat eivät syö saniaisia. Siksi niitä on niin paljon, sanoo isä.',
  'A sheep in lace. You can’t tell where one stops and the other starts. And she isn’t a captive. She can go when she likes.':
    'Lammas pitseissä. Ei näe, missä toinen loppuu ja toinen alkaa. Eikä se ole vanki. Se saa lähteä, milloin tahtoo.',
  'They look at it, and then at the clover, and then at me. They’re sorry for me.':
    'Ne katsovat olkia, sitten apilaa ja sitten minua. Niiden käy minua sääliksi.',
  'That one would be easy to count.': 'Sitä ei ainakaan tulisi laskettua kahteen kertaan.',
  'They won’t touch it. They’ve got clover.': 'Eivät koskekaan. Niillä on apilaa.',
  'They know him. He goes past every morning. They wonder why he’s being carried.':
    'Ne tuntevat sen. Se menee joka aamu ohi. Ne ihmettelevät, miksi sitä kannetaan.',
  'They get up for her, all of them. I didn’t know sheep did that.':
    'Ne nousevat seisomaan, joka ainoa. En tiennyt, että lampaat tekevät niin.',

  // ---- downs, stone
  'A big flat stone. They say giants put it there, and then went off to look for another.':
    'Iso laakea kivi. Jättiläiset kuulemma panivat sen tähän ja lähtivät etsimään toista.',
  'It’d make a good table. But then he’d have to get up, and he’s only just crossed his paws.':
    'Siitä tulisi hyvä pöytä. Mutta silloin hänen pitäisi nousta, ja hän sai juuri tassut ristiin.',
  'It’s as high as a table. If you put anybody up there, you’d see them from everywhere.':
    'Pöydän korkuinen. Jos sen päälle panisi jonkun, hän näkyisi joka puolelle.',
  'Lines Written *Lying Down.* He didn’t need a table.': 'Säkeitä *makuulta.* Ei hän pöytää tarvinnut.',
  'Very festive. Now it looks as if somebody’s going to make a speech.':
    'Juhlavaa. Nyt näyttää siltä, että joku aikoo pitää puheen.',
  'A pocketful of oats on a stone. The rooks go over. Now I know what they go over *for.*':
    'Taskullinen kauraa kivellä. Nyt tiedän, mitä naakat pappilassa *tekevät.* Ne tähystävät.',
  'Now it’s a wet stone. Perhaps that’s why the giants left.':
    'Nyt se on märkä kivi. Ehkä jättiläiset lähtivät siksi.',
  'A stone in lace.': 'Kivi pitseissä.',
  'St George bows to it. Then he comes closer, and straightens up again.':
    'Yrjänä kumartaa sille. Sitten hän tulee lähemmäs ja suoristautuu.',
  'A captive ought to sit on straw. But first I need a captive.':
    'Vangin kuuluu istua oljilla. Mutta ensin tarvitaan vanki.',
  'A red stone. St George is half way to his horse before I can explain.':
    'Punainen kivi. Yrjänä on jo puolitiessä hevosensa luo, ennen kuin ehdin selittää.',
  'Now the stone’s wet as well. Nobody will want to be a captive on that.':
    'Nyt kivikin on märkä. Ei tuossa kukaan halua olla vankina.',
  'A badger on a stone. He looks exactly like a badger on a stone.':
    'Mäyrä kivellä. Se on täsmälleen sen näköinen kuin mäyrä kivellä.',
  // St George:
  'He is very like an aunt of mine. But I can’t rescue an aunt. The rules are strict about it.':
    'Hän muistuttaa kovasti erästä tätiäni. Mutta tätiä en voi pelastaa. Säännöt ovat siinä tarkat.',
  // Nobody with a name, or the hero:
  'I take him down again. He never noticed he was up.': 'Otan sen alas. Se ei huomannut käyneensä ylhäällä.',
  'I set her on the stone. Her head goes down at once, as if in sorrow.':
    'Nostan hänet kivelle. Pää painuu heti, kuin surusta.',
  // St George:
  'Madam.': 'Arvoisa neiti.',
  // Dragon:
  'Is she staying long? What does one give her to eat?':
    'Viipyykö hän pitkään? Mitä hänelle pitäisi tarjota?',
  // Nobody with a name, or the hero:
  'From the front she’s a badger in a curtain. From the back row she’ll break your heart.':
    'Eturivistä katsoen hän on mäyrä verhossa. Takarivissä hän särkee sydämen.',
  'She hasn’t said a word since noon. She’s very good at it.':
    'Hän ei ole sanonut sanaakaan puolenpäivän jälkeen. Hän on tässä todella hyvä.',
  // St George:
  'Smoke, something red, and a Princess! I have been to large towns that couldn’t do it.':
    'Savua, punaista ja prinsessa! Olen käynyt isoissa kaupungeissa, joissa ei pystytty tähän.',
  // Nobody with a name, or the hero:
  'But nobody goes home. The three of us sit in the clover and look at the view.':
    'Mutta kukaan ei lähde kotiin. Istumme kolmistaan apilassa ja katsomme maisemaa. Kukaan ei enää teitittele.',
  // Dragon:
  'What do you do *afterwards?* When you have been somewhere, and it has all been seen to?':
    'Mitä sinä teet *jälkeenpäin?* Kun olet käynyt jossakin ja kaikki on hoidettu?',
  // St George:
  'I ride on.': 'Ratsastan eteenpäin.',

  // ---- downs, clover
  'Clover. He’s lying in it up to the elbows, and hasn’t noticed, because of the view.':
    'Apilaa. Hän makaa siinä kyynärpäitä myöten eikä ole huomannut, kun katselee maisemaa.',
  'He’s got his salad already. He’s lying in it.': 'Salaatti hänellä jo on. Hän makaa siinä.',
  'Up to here in clover. I’ll never see it again without the rest of the poem.':
    'Leukaa myöten apilassa. En näe apilaa enää ikinä ilman loppua runoa.',
  'There’s one with four leaves. I leave it where he’ll find it.':
    'Yhdessä on neljä lehteä. Jätän sen siihen, mistä hän löytää sen.',
  'I hold the slate down so that it can see itself mentioned.':
    'Lasken taulun alas, että apila näkee päässeensä runoon.',
  'Green on green. It took me a while to find it again.': 'Vihreää vihreällä. Etsin sitä hyvän aikaa.',
  'Oats in the clover. In August it would puzzle somebody.':
    'Kauraa apilan sekaan. Elokuussa joku ihmettelisi.',
  'He’d lie in it, and say “How fresh”, and have a cold tomorrow.':
    'Hän makaisi niissä, sanoisi ”kuinka raikasta” ja olisi huomenna nuhassa.',
  'It looks as if somebody’s dropped a wedding.': 'Näyttää siltä kuin joku olisi pudottanut tähän häät.',
  'If he was up to here in *straw*, we’d have to begin the poem again.':
    'Jos hän olisi leukaa myöten *oljissa*, runo pitäisi aloittaa alusta.',
  'They’d see it from the village, and it’s meant to be a surprise.':
    'Se näkyisi kylään, ja sen pitää olla yllätys.',
  'He’s only just got the clover the way he likes it.': 'Hän on juuri saanut apilan mieleisekseen.',
  'I put him down in the clover, and he goes on sleeping. I pick him up again. He’s heavier than before.':
    'Lasken mäyrän apilaan, ja se nukkuu. Nostan sen ylös. Se painaa enemmän kuin äsken.',
  'You wouldn’t see her for the clover. She’s not very high.':
    'Häntä ei näkisi apilalta. Hän on aika matala.',

  // ---- downs, dragon
  // Dragon:
  'Do ask me something. I shall answer with half my mind. The other half is at supper.':
    'Kysy toki jotain. Vastaan puolella päällä. Toinen puoli on jo illallisella.',
  // Nobody with a name, or the hero:
  'Four legs, a long tail, and scales as blue as the inside of a shell. No wings. He walked.':
    'Neljä jalkaa, pitkä häntä ja suomut sinisiä kuin simpukan sisäpuoli. Ei siipiä. Hän on tullut kävellen.',
  'He’s crossed his paws. I don’t think he knows that he’s supposed to look dreadful.':
    'Hän on pannut tassut ristiin. Ei taida tietää, että pitäisi näyttää kauhealta.',
  // Dragon:
  'I don’t want to say anything about the pot. I only mention that there is one.':
    'En tahdo sanoa padasta mitään. Totean vain, että sellainen on.',
  // Nobody with a name, or the hero:
  'He eats it very politely, and very fast, and washes the pot in the dew.':
    'Hän syö hyvin kohteliaasti ja hyvin nopeasti ja pesee padan kasteessa.',
  'Then he opens the other eye.': 'Sitten hän avaa toisen silmän.',
  // Dragon:
  '*That* was a supper. Now there are two of me.':
    '*Se* oli illallinen. Nyt minusta ovat läsnä molemmat puolet.',
  'One would like to do something in return. I could read to you. It is called *Lines Written Lying Down.*':
    'Tahtoisin tarjota jotakin vastalahjaksi. Voisin lukea sinulle. Sen nimi on *Säkeitä makuulta.*',
  // Nobody with a name, or the hero:
  'Is it long?': 'Onko se pitkä?',
  // Dragon:
  'Four lines. I began it before there was a church. It still has three holes in it.':
    'Neljä säettä. Aloitin ennen kuin tuolla oli kirkkoa. Siinä on vieläkin kolme reikää.',
  'I have the rhymes. It is the *things* that I cannot find. If you should see one lying about, do tell me.':
    'Riimit minulla on. *Asiat* puuttuvat. Jos näet sellaisen jossakin lojumassa, kerro ihmeessä.',
  'Shall we? Read it as if you meant it.': 'Yritetäänkö? Lue niin kuin tarkoittaisit sitä.',
  'Once more, then. I am listening with everything.': 'Siis vielä kerran. Kuuntelen koko pituudeltani.',
  'It is you! I told the sheep that it would be you. What are they hanging out down there?':
    'Sinähän se olet! Sanoin lampaille, että se olet sinä. Mitä he tuolla alhaalla ripustelevat?',
  // Nobody with a name, or the hero:
  'He’s lying where he can see the path. When somebody comes, his tail knows first.':
    'Hän makaa niin, että näkee polulle. Kun joku tulee, häntä tietää sen ensin.',
  // Dragon:
  'Do you want me to read it? Now? Sit down, sit down!': 'Haluatko, että luen sen? Nytkö? Istu, istu!',
  // Nobody with a name, or the hero:
  'He reads it with his eyes shut. At “clover” he waits a little, so that we can enjoy it.':
    'Hän lukee silmät kiinni. Sanan ”apilassa” jälkeen hän odottaa vähän, että ehdimme nauttia.',
  // Dragon:
  'For *me?*': '*Minulleko?*',
  // Nobody with a name, or the hero:
  'He tries it over one ear. Then he gives it back, because he can’t see it himself.':
    'Hän kokeilee sitä toiselle korvalle. Sitten hän antaa sen takaisin, kun ei itse näe sitä.',
  // Dragon:
  'One at a time? How interesting. I have never had a meal that took so long to begin.':
    'Yksi kerrallaan? Kiintoisaa. En ole koskaan syönyt ateriaa, jonka alku kestäisi näin kauan.',
  'We are looking for a rhyme for “George”. There is only “gorge”, and he never does.':
    'Etsimme riimiä Yrjänälle. On vain ”ryhmänä”, ja hän kulkee aina yksin.',
  'Leaves? For *me?* They are rather wet. But they are from you.':
    'Lehtiä? *Minulle?* Kovin ne ovat märkiä. Mutta ne ovat sinulta.',
  'Is it for me? Does it go over the eyes?': 'Onko se minulle? Pannaanko se silmille?',
  // Nobody with a name, or the hero:
  'There’s enough for one ear.': 'Se riittää toiseen korvaan.',
  // Dragon:
  'Is that for me to lie on? I have clover. You might ask George.':
    'Olisiko se minulle alustaksi? Minulla on apilaa. Kysy Yrjänältä.',
  // Nobody with a name, or the hero:
  'Twice round the neck, and tied at the back. The spare place is as red as a pillar box.':
    'Kahdesti kaulan ympäri ja solmu niskaan. Nyt se kohta on punaisempi kuin krouvarin posket.',
  // Dragon:
  'How warm it is! Is it always like this, having a mother?':
    'Miten lämmin! Tällaistako se aina on, kun on äiti?',
  // St George:
  'I can see it from here. I could see it from Wales.': 'Näen sen tästä hyvin. Näkisin sen Walesista asti.',
  // Dragon:
  'How cool it is! Is it medicine?': 'Miten viileää! Onko se lääkettä?',
  'How it all comes together! I have asked him to stand nearer. He was so far from the sheep.':
    'Miten kaikki loksahtaa paikalleen! Pyysin häntä tulemaan lähemmäs. Hän oli niin kaukana lampaista.',
  // Nobody with a name, or the hero:
  'My mother’s flannel, twice round. He looks dreadful, and very well looked after.':
    'Äidin flanelli, kahdesti ympäri. Hän näyttää kauhealta ja oikein hyvin hoidetulta.',
  // Dragon:
  'He is asleep? How well he does it! I shall whisper.': 'Nukkuuko hän? Ja miten taitavasti! Minä kuiskaan.',
  'Does he always have that stripe on, or is it for tomorrow?':
    'Onko hänellä aina tuo raita, vai onko se huomista varten?',
  'How do you do! …She is shy. I was, too. It took me four hundred years.':
    'Hauska tutustua! …Hän ujostelee. Niin minäkin. Siihen meni neljäsataa vuotta.',
  'He has asked me to call him George. I have asked him to call me anything he likes.':
    'Olemme tehneet sinunkaupat. Minä sanon häntä Yrjänäksi. Hän saa sanoa minua ihan miksi tahtoo.',

  // ---- downs, home
  'My mother would only send me straight back up with it.':
    'Äiti lähettäisi minut saman tien padan kanssa takaisin.',

  // ---- downs, talk hungry
  // an answer:
  'What are you doing up here?': 'Mitä sinä täällä teet?',
  // Dragon:
  'Looking! Inside there is a great deal of rock, and nobody to remark on it to.':
    'Katselen! Sisällä on hyvin paljon kiveä eikä ketään, jolle siitä voisi huomauttaa.',
  // an answer:
  'Are you going to eat the sheep?': 'Aiotko sinä syödä lampaat?',
  // Dragon:
  'Eat *them?* But we have been introduced!': '*Heidätkö?* Mutta meidät on esitelty!',
  // an answer:
  'Can you breathe fire?': 'Osaatko sinä syöstä tulta?',
  // Dragon:
  'Not before supper.': 'En ennen illallista.',
  // an answer:
  'I’ll see what there is at home.': 'Katson, mitä meillä on kotona.',
  // Dragon:
  'Would you? Only if nobody wants it.': 'Katsoisitko? Vain jos kukaan muu ei halua sitä.',
  // an answer:
  'I was just coming to the pot.': 'Olin juuri tulossa siihen pataan.',
  // Dragon:
  'There is no hurry. I am hardly looking at it.': 'Ei mitään kiirettä. Tuskin edes katson sitä.',

  // ---- downs, verses
  // Dragon:
  'There is still a hole in it. I have got used to them, but they *are* holes.':
    'Siinä on vielä reikä. Olen tottunut niihin, mutta kyllä ne reikiä *ovat.*',
  'You read very well. You even read the hole.': 'Sinä luet oikein hyvin. Luit reiänkin.',
  // Nobody with a name, or the hero:
  'Look down. What are you lying in?': 'Katso alas. Missä sinä makaat?',
  // Dragon:
  'Clover! And sheep. And there is the… Do you know, I never looked. I was busy with the poem.':
    'Apilassa! Ja lampaat. Ja tuollahan on… Tiedätkö, en ole tullut katsoneeksi. Runo on vienyt kaiken ajan.',
  // Nobody with a name, or the hero:
  'He says nothing at all. I count to nine.': 'Hän ei sano mitään. Lasken yhdeksään.',
  // Dragon:
  '*Clover.* And I was lying in it.': '*Apilassa.* Ja minä makasin siinä koko ajan.',
  // Nobody with a name, or the hero:
  'He scratches it on a slate with one claw, in very beautiful letters.':
    'Hän raaputtaa runon kivitauluun yhdellä kynnellä, hyvin kauniilla kirjaimilla.',
  // Dragon:
  'You must have it. You were there when it was finished.':
    'Sinun pitää saada se. Sinä olit paikalla, kun se valmistui.',
  // Nobody with a name, or the hero:
  'They’ll come with spears, you know. When they hear about you.':
    'Ne tulevat sitten keihäiden kanssa. Kun ne kuulevat sinusta.',
  // Dragon:
  'Will they come up here? All of them?': 'Tulevatko he tänne? Ihan kaikki?',
  'Not the spears, naturally.': 'Keihäitä en tietenkään tarkoita.',
  'But it is late, and you will be wanted at home. Good night, then.':
    'Mutta on myöhä, ja sinua kaivataan kotona. No, hyvää yötä.',
  'I always said good night, in there. It seemed polite. One gets out of the way of being answered.':
    'Toivotin siellä sisällä aina hyvää yötä. Se tuntui kohteliaalta. Sitä vain tottuu siihen, ettei kukaan vastaa.',
  'Up to here in *mutton*. That is not a poem. That is a wish.':
    'Leukaa myöten *lammaspadassa*. Se ei ole runo. Se on toive.',
  'His *mutton*. That is what they are called later on. Not in front of them, please.':
    'Laskee *lammaspadat*? Siksi heitä sanotaan vasta myöhemmin. Eikä silloinkaan heidän kuultensa.',
  'I am afraid that it hurts all over.': 'Pelkään pahoin, että sattuu joka paikkaan.',
  'In *moon*? One is over the moon, or under it. One is never *in* moon.':
    '*Kuussa*? Kerran *kuussa*, ehkä. Mutta ei leukaa myöten.',
  'Counts his *moon*. One. And then he goes home, and it is a very short poem.':
    'Laskee *kuun*. Yksi. Sitten hän lähtee kotiin, ja runo jää kovin lyhyeksi.',
  'Two of them hurt.': 'Kaksi niistä sattuu.',
  'If I were up to here in *chimneys*, I should have noticed the soot.':
    'Jos olisin leukaa myöten *savupiipuissa*, olisin huomannut noen.',
  'His *chimneys*? They stay where they are. Nobody lies awake over chimneys.':
    '*Savupiiput*? Nehän pysyvät paikoillaan. Kukaan ei valvo savupiippujen takia.',
  'Up to here in *sheep*. That was one winter, and we have agreed not to mention it.':
    'Leukaa myöten *lampaissa*. Se oli eräänä talvena, ja olemme sopineet, ettei siitä puhuta.',
  'The *sheep* comes up and counts again? One sheep? Counts whom?':
    '*Lammas* nousee ja laskee kaikki? Yksi lammas? Itsensäkö?',
  'There never were any *giants*. I should have heard them.':
    '*Jättiläisiä* ei ole koskaan ollutkaan. Olisin kuullut heidät.',
  'He may have thought that they were *giants*. He was tired. But they were not.':
    'Saattoi hän luulla heitä *jättiläisiksi*. Hän oli väsynyt. Mutta eivät he olleet.',
  'Counts his *clover*. The poor man. He would never get to bed.':
    'Laskee *apilat*? Miesparka. Ei hän ikinä pääsisi nukkumaan.',
  'The *clover* comes up, I grant you. But it takes until April.':
    '*Apila* nousee, myönnetään. Mutta ei ennen huhtikuuta.',
  'But the rest of it! Only one word hurts now.': 'Mutta muuten! Enää yksi sana sattuu.',
  'The *mutton* comes up. I sincerely hope not.': '*Lammaspata* nousee? Toivon hartaasti, ettei.',
  'I have watched that village for weeks. Not one *chimney* came up.':
    'Olen katsellut tuota kylää viikkokausia. Yksikään *savupiippu* ei ole noussut.',
  'The *giants* come up and count again. Now I shall not sleep either.':
    '*Jättiläinen* nousee ja laskee kaikki uudestaan. Nyt en nuku minäkään.',

  // ---- downs, talk goodnight
  // an answer:
  'Was there nobody there at all?': 'Eikö siellä ollut ketään?',
  // Dragon:
  'There was the echo. We did not get on. It always had to have the last word.':
    'Kaiku siellä oli. Emme tulleet toimeen. Hänen piti aina saada viimeinen sana.',
  // an answer:
  'Good night, dragon.': 'Hyvää yötä, lohikäärme.',
  // Nobody with a name, or the hero:
  'He looks as if I’d given him something, and he didn’t know where to put it.':
    'Hän katsoo, niin kuin olisin antanut hänelle jotain eikä hän tietäisi, mihin sen panisi.',
  'He says it twice more while I’m going down the hill. I answer both times.':
    'Hän sanoo sen vielä kahdesti, kun menen mäkeä alas. Vastaan molemmilla kerroilla.',
  'My father only told the baker. By the next afternoon there are flags, and St George.':
    'Isä kertoi vain leipurille. Seuraavana iltapäivänä kylässä on liput ja Pyhä Yrjänä.',
  // Innkeeper:
  'Seven hens! One after the other, like peas! And our bell! The church bell! Swallowed whole!':
    'Seitsemän kanaa! Yksi toisensa perään kuin herneitä! Ja meidän kello! Kirkonkello! Nielaisi kokonaisena!',
  // St George:
  'Seven hens. One bell.': 'Seitsemän kanaa. Yksi kello.',
  // Innkeeper:
  'And my niece!': 'Ja minun siskontyttöni!',
  // Nobody with a name, or the hero:
  'St George puts his pencil down.': 'Pyhä Yrjänä laskee kynän.',
  // St George:
  'A niece. That is hard to overlook.': 'Siskontyttö. Sitä on vaikea katsoa sormien läpi.',
  // Nobody with a name, or the hero:
  'I had supper with him yesterday. He never said a word about a niece.':
    'Olin eilen hänen luonaan illallisella. Ei hän mistään siskontytöstä puhunut.',

  // ---- downs, talk visitors
  // an answer:
  'Flags. They’ve sent for St George.': 'Lippuja. Ne ovat hakeneet Pyhän Yrjänän.',
  // Dragon:
  'How kind of them! Who is he?': 'Miten ystävällistä heiltä! Kuka hän on?',
  // Nobody with a name, or the hero:
  'He’s come to fight you.': 'Hän on tullut taistelemaan sinua vastaan.',
  // Dragon:
  'To *what?*': 'Tekemään *mitä?*',
  // an answer:
  'You could fight him.': 'Voisit taistella.',
  // Dragon:
  'I would do almost anything to oblige you. This is what the “almost” is for.':
    'Teen sinun mieliksesi melkein mitä vain. Juuri tällaista varten siinä on se ”melkein”.',
  // an answer:
  'You could hide.': 'Voisit mennä piiloon.',
  // Dragon:
  'From *visitors?* I have done nothing else for four hundred years. I was very good at it. I don’t recommend it.':
    '*Vierailtako?* En ole neljäänsataan vuoteen muuta tehnytkään. Olin siinä erittäin hyvä. En suosittele.',
  // an answer:
  'You could go away.': 'Voisit lähteä pois.',
  // Dragon:
  'But I have only just been said good night to.':
    'Mutta minullehan on vasta ruvettu toivottamaan hyvää yötä.',
  // an answer:
  'I’ll arrange something.': 'Minä järjestän jotain.',
  // Dragon:
  'Would you? You arrange so well. You arranged the supper.':
    'Järjestätkö? Sinä järjestät niin hyvin. Sinä järjestit illallisenkin.',

  // ---- downs, talk persuade
  // an answer:
  'It would be a great honour.': 'Se olisi suuri kunnia.',
  // Dragon:
  'I had one of those once. It got damp.': 'Minulla oli sellainen kerran. Se homehtui.',
  // an answer:
  'Can’t you both just say no?': 'Ettekö te voi molemmat vain sanoa ei?',
  // St George:
  'Then they would send for somebody else. And *he* would not have read the poem.':
    'Silloin he hakisivat jonkun toisen. Ja *hän* ei olisi lukenut runoa.',
  // an answer:
  'It needn’t be a real one.': 'Eihän sen tarvitse olla oikea.',
  // St George:
  'I have always thought that nobody need be hurt. It is not a thing one can say in armour.':
    'Olen aina ollut sitä mieltä, ettei kehenkään tarvitsisi sattua. Sitä on vain vaikea sanoa haarniska päällä.',
  // Dragon:
  'Then why go to the trouble? One could sit here and not be hurt, as we are doing now.':
    'Miksi sitten nähdä vaivaa? Tässä istuessa ei ole sattunut vielä kertaakaan.',
  // an answer:
  'There’ll be a banquet afterwards.': 'Sen jälkeen on juhlat.',
  // Dragon:
  'With people?': 'Ihmistenkö kanssa?',
  // Nobody with a name, or the hero:
  'With everybody.': 'Kaikkien kanssa.',
  // Dragon:
  '*Everybody.* And would they stay for a bit? When they had finished eating?':
    '*Kaikkien.* Ja jäisivätkö he vielä hetkeksi? Syötyäänkin?',
  // Nobody with a name, or the hero:
  'If somebody reads to them.': 'Jos joku lukee heille.',
  // Dragon:
  'Where would he like me to stand?': 'Mihin hän tahtoisi minun asettuvan?',
  // St George:
  'But it has to *look* like something. I know what they come for.':
    'Mutta sen täytyy *näyttää* joltakin. Tiedän kyllä, mitä he tulevat katsomaan.',
  'They want smoke. They want to see something red. And there ought to be a Princess.':
    'He tahtovat savua. He tahtovat nähdä jotakin punaista. Ja prinsessa pitäisi olla.',
  // Nobody with a name, or the hero:
  'Is that all?': 'Siinäkö kaikki?',
  // St George:
  'I can bring the spear.': 'Keihäs minulla on omasta takaa.',
  // Dragon:
  'I could do a little fire. I have not done it since I was small.':
    'Minä voisin tehdä vähän tulta. En ole tehnyt sitä sitten lapsuuden.',
  // Nobody with a name, or the hero:
  'He holds his breath till his ears go dark. Out comes one spark, and burns a spot in the grass.':
    'Hän pidättää henkeä, kunnes korvat tummuvat. Ulos tulee yksi kipinä ja polttaa nurmeen läikän.',
  // Dragon:
  'There. It was never my best subject.': 'Siinä. Se ei koskaan ollut vahvin aineeni.',

  // ---- downs, heap
  'This is where the spark came down. It’s as big as a penny. Nobody ever ran away from a penny.':
    'Tähän se kipinä putosi. Läikkä on pennin kokoinen. Penniä ei ole vielä kukaan juossut karkuun.',
  'Not a poem. Not even a bad one.': 'Ei runoa. Ei edes huonoa.',
  'We try it with just the bracken.': 'Kokeillaan pelkillä saniaisilla.',
  'The spark says *tss*.': 'Kipinä sanoo *tss*.',
  // Dragon:
  'I don’t think it wants to.': 'Häntä ei taida huvittaa.',
  // Nobody with a name, or the hero:
  'I pick it up again. It needs something under it that’s in a better mood.':
    'Kerään saniaiset takaisin. Niiden alle pitää saada jotain, mikä on paremmalla tuulella.',
  'It’d burn beautifully, and we’d have a very poor Princess.':
    'Se palaisi kauniisti, ja meille jäisi kovin köyhä prinsessa.',
  'Dry straw, a good armful, right on the spot.': 'Kuivia olkia, kunnon sylillinen, suoraan läikän päälle.',
  'It would only smoulder. So would my mother.': 'Se vain kytisi. Niin kytisi äitikin.',
  'Shall we try it?': 'Kokeillaanko?',
  // Dragon:
  'Stand back a little. Not that it matters.': 'Siirry vähän kauemmas. Vaikka ei sillä väliä.',
  // Nobody with a name, or the hero:
  'It burns beautifully. It’s all over before I can say so.':
    'Nyt palaa hienosti. Se on ohi, ennen kuin ehdin sanoa sen.',
  // St George:
  'Very pretty. Was there meant to be any smoke?': 'Oikein kaunista. Oliko siihen tarkoitus tulla savua?',
  // Nobody with a name, or the hero:
  'So I need new straw, and something that burns *worse.*':
    'Siis uusia olkia, ja jotain, mikä palaa *huonommin.*',
  'We try it with just the wet straw.': 'Kokeillaan pelkillä märillä oljilla.',
  '*Nobody’s* going to be set on fire. Least of all somebody who’s asleep.':
    'Täällä ei sytytetä *ketään.* Varsinkaan ketään, joka nukkuu.',
  'Dry straw below, and wet bracken on top.': 'Kuivat oljet alle ja märät saniaiset päälle.',
  // Dragon:
  'Shall I?': 'Joko?',
  // St George:
  'Better not. It is never as good the second time.':
    'Parempi, ettei vielä. Se ei ole toisella kerralla koskaan yhtä hyvä.',
  // Nobody with a name, or the hero:
  'Dry straw below, and wet straw on top.': 'Kuivat oljet alle ja märät oljet päälle.',
  'Dry below and wet on top. One spark, and nobody up here will see their own feet.':
    'Kuivaa alla, märkää päällä. Yksi kipinä, eikä täällä näe kukaan omia jalkojaan.',
  'This is the part that burns. She wants to sit somewhere else.':
    'Tämä on se, mikä palaa. Hänen kannattaa istua muualla.',
  'That’s enough straw. More of the same would only be over sooner.':
    'Olkia on jo tarpeeksi. Jos niitä panee lisää, se on vain nopeammin ohi.',

  // ---- downs, horse up here
  'He’s found the juniper that St George practises on. There’s less to aim at every hour.':
    'Se on löytänyt katajan, jolla Yrjänä harjoittelee. Siinä on tunti tunnilta vähemmän tähdättävää.',
  'He eats, and looks at the dragon, and eats. I think he takes him for a hedge.':
    'Se syö, katsoo lohikäärmettä ja syö. Se taitaa luulla häntä pensasaidaksi.',
  'He tries the edge of it. It isn’t green. He gives it back.':
    'Se maistaa taulun reunaa. Ei ole vihreä. Se antaa taulun takaisin.',
  'Green! He takes one bite. Then he stands and thinks about it for a long time.':
    'Vihreää! Se haukkaa kerran. Sitten se seisoo ja miettii asiaa pitkään.',
  'He looks like a bride. St George turns away and coughs.':
    'Se on kuin morsian. Yrjänä kääntyy pois ja yskäisee.',
  'He takes one straw, and puts it back.': 'Se ottaa yhden korren ja panee sen takaisin.',
  'He isn’t a bull. He only minds about green.': 'Ei se ole mikään sonni. Sitä kiinnostaa vain vihreä.',
  'He would like it dry, or green, or not at all.': 'Se ottaisi nämä kuivina tai vihreinä tai ei ollenkaan.',
  'They look at each other, or they would, if one of them was awake.':
    'Ne katsovat toisiaan. Tai katsoisivat, jos toinen olisi hereillä.',
  'He bows. He’s met a good many.': 'Hevonen kumartaa. Se on tavannut prinsessoja ennenkin.',

  // ---- downs, nose
  'He sneezes. Something small and hot goes past my ear.':
    'Hän aivastaa. Jotain pientä ja kuumaa menee korvani ohi.',
  // Dragon:
  'I beg your pardon! That is how it is done, you know. It comes of being tickled.':
    'Anteeksi kovin! Juuri niinhän se tehdään. Pitää vain kutittaa.',
  'Too near! I can only see the word “up”.': 'Liian lähellä! Näen vain sanan ”jo”.',
  // Nobody with a name, or the hero:
  'He sneezes. The lace goes up, and comes down again. I catch it.':
    'Hän aivastaa. Pitsi lentää ylös ja tulee alas. Saan sen kiinni.',

  // ---- downs, foreleg
  // Dragon:
  '…so that a rook, properly *speahahahaha!*': '…joten naakka on tarkkaan *ottahahahaha!*',
  // Nobody with a name, or the hero:
  'He giggles, and the hill giggles with him. Down in the vale somebody takes in the washing.':
    'Hän kikattaa, ja mäki kikattaa mukana. Laaksossa joku ottaa pyykit sisään.',
  'The slate is cold. The hill giggles for a while.': 'Taulu on kylmä. Mäki kikattaa hyvän aikaa.',

  // ---- downs, belly
  'He stops in the middle of a word, rolls over on his back, and we have to wait for him.':
    'Hän lopettaa kesken sanan ja kierähtää selälleen, ja me joudumme odottamaan.',
  // Dragon:
  'Not there. *Please* not there. Where was I? Rooks.':
    'Ei siitä. *Ole kiltti*, ei siitä. Mihin minä jäinkään? Naakkoihin.',
  // Nobody with a name, or the hero:
  'I don’t dare. He might roll over on it.': 'En uskalla. Hän voisi kierähtää sen päälle.',

  // ---- downs, tail
  'The tail gets up and goes and lies down somewhere else.': 'Häntä nousee, lähtee ja käy makuulle muualle.',
  // Dragon:
  'Did you startle it? It lives such a long way off. It hears so little.':
    'Älä säikyttele häntä. Hän asuu niin kaukana. Sinne ei paljon mitään kuulu.',
  // Nobody with a name, or the hero:
  'The tail can’t read. It lives too far away from the head.':
    'Häntä ei osaa lukea. Se asuu liian kaukana päästä.',

  // ---- downs, neck
  // Dragon:
  '…and then one might ask what became of the rooks. They went over, but over *what?* Nobody asks…':
    '…ja silloin sopii kysyä, mitä naakat siellä pappilassa oikein *tekevät*. Sitä ei kysy kukaan…',
  // Nobody with a name, or the hero:
  'I pinch harder. He has got to the fourth rook.': 'Nipistän kovempaa. Hän on päässyt neljänteen naakkaan.',
  // St George:
  'There?': 'Tuossako?',
  // Nobody with a name, or the hero:
  'There. You could hang a hat on it.': 'Tuossa. Siihen voisi ripustaa vaikka hatun.',
  // Dragon:
  'Hang what on what?': 'Ripustaa minkä mihin?',
  // St George:
  'Splendid. Now I only have to *see* it. One sees so little at a gallop. If there were something red round it, that would do for both.':
    'Erinomaista. Nyt minun täytyy vielä *nähdä* se. Laukassa näkee niin huonosti. Jos ympärillä olisi jotakin punaista, molemmat asiat tulisivat hoidetuiksi.',
  // Nobody with a name, or the hero:
  'It looks like one scale more, and slides off again.': 'Se näyttää yhdeltä suomulta lisää ja liukuu pois.',

  // ---- downs, george up here
  // St George:
  'Smoke, something red, a Princess. I am sorry to be a trouble.':
    'Savua, jotakin punaista, prinsessa. Olen pahoillani, että minusta on vaivaa.',
  // Nobody with a name, or the hero:
  'He’s put his spear down in the grass, a good way off, so as not to be rude.':
    'Hän on pannut keihään nurmelle, kauas, ettei se olisi epäkohteliasta.',
  'He stands very straight, even in clover. I think it’s the armour. He’d be a comfortable person without it.':
    'Hän seisoo hyvin suorassa, apilassakin. Se johtuu varmaan haarniskasta. Ilman sitä hän olisi rennompi.',
  // St George:
  'I know it by heart now. I said it to the horse. He was very quiet.':
    'Osaan sen nyt ulkoa. Lausuin sen hevoselle. Hän oli hyvin hiljaa.',
  'That will smoke beautifully. It only wants something under it that burns.':
    'Nuo savuavat kauniisti. Alle tarvitaan vain jotakin, mikä palaa.',
  'That is the rest. Now you only want the captive.': 'Siinä on se loppu. Nyt puuttuu enää vanki.',
  'Straw burns very prettily. But it is over so soon. I have seen people ask for their money back.':
    'Oljet palavat oikein kauniisti. Mutta se on niin pian ohi. Olen nähnyt ihmisten pyytävän rahojaan takaisin.',
  'It is a splendid red. Whose…?': 'Upea punainen. Kenen…?',
  // Nobody with a name, or the hero:
  'My mother’s.': 'Äidin.',
  // St George:
  'Then I have seen nothing, and I shall aim with great respect.':
    'Sitten en ole nähnyt mitään, ja tähtään syvästi kunnioittaen.',
  'That will smoke, if there is something under it that burns.':
    'Nuo savuavat, jos alla on jotakin, mikä palaa.',
  'That is one of them. You are quick! Mostly I have to make do with a flag and a drum.':
    'Siinä on yksi. Olettepa te nopea! Yleensä joudun tyytymään lippuun ja rumpuun.',
  // Nobody with a name, or the hero:
  'Could you set him free?': 'Voisitteko te vapauttaa sen?',
  // St George:
  'Gladly, if he were a Princess. But by the rules I can only do it for a Princess.':
    'Mielelläni, jos hän olisi prinsessa. Mutta sääntöjen mukaan vapautan vain prinsessoja.',
  'But she must be a captive somewhere where one can *see* it. Somewhere high, if you have it.':
    'Mutta hänen täytyy olla vankina sellaisessa paikassa, että sen *näkee.* Jossakin korkealla, jos teillä on.',
  'Only one more. I never thought that it could be done.': 'Enää yksi. En olisi uskonut, että tämä onnistuu.',

  // ---- downs, talk dragon
  // an answer:
  'Where would you notice it least?': 'Missä sinä huomaisit sen vähiten?',
  // Dragon:
  'If I had noticed, I should know. You had better pinch me here and there. I shall go on talking.':
    'Jos olisin huomannut, tietäisin. Nipistele minua sieltä täältä. Minä puhun sillä välin.',
  'If I stop, it was the wrong place.': 'Jos lakkaan puhumasta, se oli väärä paikka.',
  // an answer:
  'Have you got more than one spark?': 'Onko sinulla enemmän kuin yksi kipinä?',
  // Dragon:
  'Two, on a good day. I should not like to promise a good day.':
    'Hyvänä päivänä kaksi. Hyvää päivää en uskalla luvata.',
  // an answer:
  'There has to be a Princess.': 'Pitäisi olla prinsessa.',
  // Dragon:
  'I have never had one. Do they mind being read to?':
    'Minulla ei ole koskaan ollut sellaista. Saako heille lukea?',
  // an answer:
  'Do you like him?': 'Pidätkö sinä hänestä?',
  // Dragon:
  'He listens right to the *end.* Do you know how rare that is?':
    'Hän kuuntelee *loppuun* asti. Tiedätkö, miten harvinaista se on?',
  'I do hope that he won’t fall off. It is a very high horse.':
    'Kunhan hän ei vain putoaisi. Se on kovin korkea hevonen.',
  // an answer:
  'I’ll be back.': 'Tulen takaisin.',
  // Dragon:
  'We shall be here. *We!* What a nice word that is.': 'Me olemme täällä. *Me!* Miten mukava sana.',

  // ---- downs, talk plans
  // an answer:
  'About the smoke.': 'Siitä savusta.',
  // St George:
  'People feel cheated without it. One spark is enough, if it falls on the right thing.':
    'Ilman sitä ihmiset tuntevat itsensä petetyiksi. Yksi kipinä riittää, jos se putoaa oikeaan paikkaan.',
  'Somebody must know. There is always one house in a village with a chimney that smokes.':
    'Jonkun täytyy tietää. Joka kylässä on yksi talo, jossa savu tulee sisään.',
  // an answer:
  'About something red.': 'Siitä punaisesta.',
  // St George:
  'First I must know where to put the spear. It has to be somewhere that he wouldn’t notice.':
    'Ensin minun täytyy tietää, mihin panen keihään. Sellaiseen paikkaan, ettei hän huomaa.',
  'I have asked him. He thinks that he would notice it everywhere, but he has never tried.':
    'Kysyin häneltä. Hän arvelee huomaavansa sen joka paikassa, mutta ei ole kokeillut.',
  // an answer:
  'About the Princess.': 'Siitä prinsessasta.',
  // St George:
  'It is being a captive that counts. The rest is lace.': 'Pääasia on, että on vanki. Loppu on pitsiä.',
  // an answer:
  'Have you done many of these?': 'Oletteko te tehnyt näitä monta?',
  // St George:
  'Eleven. Nine had left before I came, and one was a cow.':
    'Yksitoista. Yhdeksän oli ehtinyt lähteä, ennen kuin tulin, ja yksi oli lehmä.',
  // Nobody with a name, or the hero:
  'And the last one?': 'Entä se viimeinen?',
  // St George:
  'We write to each other.': 'Olemme kirjeenvaihdossa.',
  // an answer:
  'I’ll go and look.': 'Käyn katsomassa.',
  // St George:
  'Do. We are quite comfortable. He is telling me about rhyme.':
    'Käykää toki. Meillä on täällä oikein mukavaa. Hän kertoo minulle riimeistä.',
  'I practise, but one sees so little at a gallop. This morning I speared a juniper. It had done nothing.':
    'Harjoittelen kyllä, mutta laukassa näkee niin huonosti. Aamulla osuin katajaan. Se ei ollut tehnyt mitään.',
  'If there were something red round the place, I could aim, and they would have their red.':
    'Jos paikan ympärillä olisi jotakin punaista, osaisin tähdätä, ja he saisivat punaisensa.',

  // ---- downs, talk evening
  // an answer:
  'Where do you ride to?': 'Minne sinä ratsastat?',
  // St George:
  'To the next place. It is usually raining there.': 'Seuraavaan paikkaan. Siellä yleensä sataa.',
  // an answer:
  'Don’t they ask you to stay?': 'Eikö sinua pyydetä jäämään?',
  // St George:
  'People are so very pleased to see me *come*.': 'Ihmiset ovat aina niin iloisia, kun minä *tulen*.',
  'I don’t believe anybody has ever asked me to stay.':
    'En usko, että kukaan on koskaan pyytänyt minua jäämään.',
  // Nobody with a name, or the hero:
  'The rooks go over. Nobody asks over what.':
    'Naakat lentävät pappilaan. Kukaan ei kysy, mitä ne siellä tekevät.',
  // Dragon:
  'It is a large hill.': 'Tämä on iso mäki.',
  'I only mention it.': 'Minä vain mainitsen.',
  // Nobody with a name, or the hero:
  'St George looks at the hill for a long time.': 'Yrjänä katsoo mäkeä pitkään.',
  'I have to go home.': 'Minun pitää mennä kotiin.',
  // an answer:
  'Good night.': 'Hyvää yötä.',
  // Nobody with a name, or the hero:
  'The dragon counts under his breath.': 'Lohikäärme laskee hiljaa itsekseen.',
  // Dragon:
  '*Two!* In one evening.': '*Kaksi!* Samana iltana.',
  // Nobody with a name, or the hero:
  'By eleven the whole village is on the grass, with baskets. My mother’s got the best place.':
    'Yhdeltätoista koko kylä istuu nurmella eväskorien kanssa. Äiti on saanut parhaan paikan.',
  // St George:
  'Did he sleep? He isn’t worried, is he? Please tell him that I am going to miss.':
    'Nukkuiko hän? Ei kai hän ole huolissaan? Sano hänelle, että aion osua ohi.',
  // Nobody with a name, or the hero:
  'He’s just asked me the same about you.': 'Hän kysyi juuri samaa sinusta.',
  'St George rides out, as white as his horse. Everybody cheers. Then everybody waits.':
    'Yrjänä ratsastaa esiin yhtä valkoisena kuin hevosensa. Kaikki hurraavat. Sitten kaikki odottavat.',

  // ---- downs, crowd
  // A voice:
  'I can see everything!': 'Täältähän näkee kaiken!',
  // Another voice:
  'So can I! It’s only a hill!': 'Niin näkee! Pelkkä mäki!',
  // A voice:
  'My aunt saw a proper one once. She couldn’t see her own hand.':
    'Meidän täti oli kerran kunnon taistelussa. Ei nähnyt edes omaa kättään.',
  'I can still see everything!': 'Näkeehän täältä vieläkin kaiken!',
  // Nobody with a name, or the hero:
  'They can see too much. We’ve got something for that.': 'Ne näkevät liikaa. Siihen meillä on lääke.',
  'Three parishes, on rugs. The parson’s brought field glasses. My father’s sheep have got the second row.':
    'Kolme pitäjää vilttien päällä. Kirkkoherralla on kiikari. Isän lampaat ovat saaneet toisen rivin.',
  // Another voice:
  'Read it out afterwards, boy! When there’s pudding!': 'Lue se sitten jälkeenpäin, poika! Jälkiruoalla!',
  // A voice:
  'Is he in there at all?': 'Onko se siellä ollenkaan?',
  // Another voice:
  'He’s behind. I can see a bit. It’s shaking.': 'Se on perällä. Minä näen vähän. Se tärisee.',
  'I don’t like to see two gentlemen fall out over nothing.':
    'En minä tykkää, että kaksi herrasmiestä riitelee ilman syytä.',
  // Nobody with a name, or the hero:
  'They need somebody to fall out over.': 'Ne tarvitsevat jonkun, josta riidellä.',
  // A voice:
  'Very nice. What’s it *about?*': 'Ihan mukava. Mistä se *kertoo?*',
  // Another voice:
  'Yes, what have they got against each other? They looked quite friendly.':
    'Niin, mitä niillä on toisiaan vastaan? Ihan kavereilta näyttivät.',
  // A voice:
  'Where’s she off to?': 'Minne se neito lähti?',
  // Another voice:
  'Poor thing. It’s the heat.': 'Voi raukkaa. Kuumuudesta se tulee.',
  'A penny? No? You’re only *showing* it to me?': 'Penni? Ai ei? Sinä vain *näytät* sitä?',
  // A voice:
  'Now they’re asking each other whether it hurt!': 'Nyt ne kyselevät toisiltaan, sattuiko!',
  // Nobody with a name, or the hero:
  'It has to look as if it did. They want to see something *red.*':
    'Sen pitää näyttää siltä, että sattui. Ne haluavat nähdä jotain *punaista.*',
  // A voice:
  'Did he say *sorry* just now?': 'Sanoiko se äsken *anteeksi?*',
  // Another voice:
  'He said “after you”. I heard him.': 'Sanoi ”teidän jälkeenne”. Minä kuulin.',
  // A voice:
  'It’s more like a christening. I went to one where there was more blood.':
    'Tämähän on kuin ristiäiset. Olen ollut ristiäisissä, joissa tuli enemmän verta.',
  // Nobody with a name, or the hero:
  'Couldn’t you cheer for the dragon a little?': 'Voisitteko te vähän hurrata lohikäärmeelle?',
  // A voice:
  'For the *dragon?* Nobody cheers for the dragon.': '*Lohikäärmeelle?* Ei sille kukaan hurraa.',
  // Another voice:
  'I wouldn’t mind. But I’m not going to be the first.': 'Mikäs siinä. Mutta ensimmäinen minä en ole.',
  'I said I’m not going to be the *first.*': 'Minähän sanoin, että *ensimmäinen* minä en ole.',

  // ---- downs, fight mother
  // Mother:
  'Has he had any breakfast? He looks pale. I mean *both* of them.':
    'Onko hän syönyt aamiaista? Kovin on kalpea. *Kumpikin*, tarkoitan.',
  'Not now, dear. They are about to be polite to each other.':
    'Ei nyt, kulta. He alkavat juuri olla kohteliaita toisilleen.',
  'They ought not to shout so, in this damp.': 'Ei heidän pitäisi huutaa noin, tässä kosteudessa.',
  'That girl’s had nothing to eat today. I can see it from here.':
    'Tuo tyttö ei ole syönyt tänään mitään. Sen näkee tänne asti.',
  'Have you paid for that? Then give it to somebody who needs it. She’s going past.':
    'Maksoitko sinä tuon? Anna se sitten jollekulle, joka tarvitsee. Hän menee juuri ohi.',
  'He’s not holding his head up. That’ll be the throat.': 'Hän ei pidä päätään pystyssä. Se johtuu kurkusta.',
  // Nobody with a name, or the hero:
  'He won’t lift his chin.': 'Hän ei nosta leukaansa.',
  // Mother:
  'With that throat? I should think not!': 'Tuolla kurkulla? No eipä ihme!',
  // Nobody with a name, or the hero:
  'She stands up.': 'Äiti nousee seisomaan.',
  // Mother:
  'CHIN UP, DEAR! AND KEEP IT WARM!': 'LEUKA YLÖS, KULTA! JA PIDÄ KURKKU LÄMPIMÄNÄ!',
  // Nobody with a name, or the hero:
  'He can’t hear me. He can hear my mother. Everybody can. His head goes up, and up.':
    'Minua hän ei kuule. Äidin hän kuulee. Kaikki kuulevat. Pää nousee ja nousee.',
  'The spear goes in at one fold of the flannel and out at the next, like a needle.':
    'Keihäs menee flanellin yhdestä poimusta sisään ja toisesta ulos, kuin neula.',
  'The dragon turns round twice, to get comfortable, and falls down dead.':
    'Lohikäärme pyörähtää kahdesti ympäri, hakee hyvän asennon ja kaatuu kuolleena maahan.',
  // Everybody:
  'OH!': 'HUI!',
  // Mother:
  'That’s my good *petticoat!*': 'Tuohan on minun hyvä *alushameeni!*',
  // Nobody with a name, or the hero:
  'They can hear her in all three parishes.': 'Se kuuluu kaikkiin kolmeen pitäjään.',
  // Innkeeper:
  'And who did he eat, this monster? My hens! Our bell! And who would he have eaten *next?*':
    'Ja ketä se söi, tämä hirviö? Minun kanani! Meidän kellon! Ja ketä se olisi syönyt *seuraavaksi?*',
  // Dragon:
  '*Whom,*': '*Kenet*,',
  // Nobody with a name, or the hero:
  'says the dragon, dead, without opening his eyes.': 'sanoo lohikäärme, kuolleena ja silmät kiinni.',
  // St George:
  'That was his last word.': 'Se oli hänen viimeinen sanansa.',
  // A voice:
  'Take his head off, then!': 'No pää poikki sitten!',
  // St George:
  'Not today. It is very well where it is.': 'Ei tänään. Se on oikein hyvä siinä, missä on.',
  // Innkeeper:
  'Wait! That’s never a Princess! That’s my *badger!*':
    'Hetkinen! Eihän tuo mikään prinsessa ole! Sehän on minun *mäyräni!*',
  // St George:
  'I have rescued her. Nobody may lay a hand on her now. The rules are strict about it.':
    'Olen pelastanut hänet. Häneen ei saa nyt kukaan koskea. Säännöt ovat siinä tarkat.',
  // Nobody with a name, or the hero:
  'The Princess finishes her pie, and goes home through the bracken, in lace.':
    'Prinsessa syö piirakkansa loppuun ja lähtee kotiin saniaisten läpi, pitseissään.',
  // Charlotte:
  'Can he come to dinner? Can he sit by me? *Can* he?':
    'Saako hän tulla syömään? Saako hän istua minun vieressäni? *Saako?*',
  // Nobody with a name, or the hero:
  'There is a banquet. The dragon talks to everybody, and everybody stays. He reads the poem eleven times.':
    'Sitten juhlitaan. Lohikäärme puhuu kaikkien kanssa, ja kaikki jäävät. Runon hän lukee yksitoista kertaa.',
  'Late at night the last of them goes home. The dragon lies down where he is, which is the road.':
    'Myöhään yöllä viimeinenkin lähtee kotiin. Lohikäärme käy maate siihen, missä on, eli tielle.',
  'I should have been home hours ago. But I promised to see him home first.':
    'Minun olisi pitänyt olla kotona jo monta tuntia sitten. Mutta lupasin saattaa hänet ensin.',

  // ---- downs, fight charlotte
  // Charlotte:
  'Is that him, in there? Why doesn’t he come? Would *you* come?':
    'Onko hän tuolla sisällä? Miksei hän tule? Tulisitko *sinä?*',
  'I know it! Is he going to say it? *Now?* With the spear?':
    'Minä osaan sen! Aikooko hän lausua sen? *Nytkö?* Keihään kanssa?',
  'They *like* each other. Can’t they fall out about something?':
    'Nehän *tykkäävät* toisistaan. Eivätkö ne voi riidellä jostain?',
  'Quick! What does she like?': 'Äkkiä! Mistä hän tykkää?',
  'Not me! *Her!* Quick!': 'En minä! *Hän!* Äkkiä!',
  'He’s so *polite!* Isn’t there going to be anything red? There’s got to be something red!':
    'Hän on niin *kohtelias!* Eikö tule mitään punaista? Pitäähän jotain punaista tulla!',
  // Nobody with a name, or the hero:
  'Would you begin?': 'Aloittaisitko sinä?',
  // Charlotte:
  'I’ve wanted to all day!': 'Olen halunnut koko päivän!',
  'HURRAH FOR THE DRAGON!': 'ELÄKÖÖN LOHIKÄÄRME!',
  // Nobody with a name, or the hero:
  'Nobody breathes. Then somebody at the back thinks it must be allowed.':
    'Kukaan ei hengitä. Sitten joku takarivissä arvelee, että kai se on luvallista.',
  'He looks round to see who they mean. Then his head goes up, and up.':
    'Hän katsoo taakseen, ketä ne tarkoittavat. Sitten pää nousee ja nousee.',

  // ---- downs, basket
  // Innkeeper:
  'Pies! A penny! Twopence, if there’s blood!': 'Piirakoita! Penni! Kaksi, jos tulee verta!',
  // Nobody with a name, or the hero:
  'He’s sold eleven. He keeps looking at the dragon the way a farmer looks at the sky.':
    'Yksitoista myyty. Hän vilkuilee lohikäärmettä niin kuin heinämies taivasta.',
  // Innkeeper:
  'I’ve told you! Pennies!': 'Minähän sanoin! Pennejä!',
  // Nobody with a name, or the hero:
  'A pie for the Princess, please.': 'Yksi piirakka prinsessalle, kiitos.',
  // Innkeeper:
  'For the poor lady? Take it! Take it! …I’ll put it on your mother’s bill.':
    'Sille raukalle? Ota! Ota! …Panen sen äitisi laskuun.',
  'She’s coming *here!* Why is she coming *here?*': 'Se tulee *tänne!* Miksi se *tänne* tulee?',
  'No, no! Once it’s sold it’s sold!': 'Ei käy! Myyty mikä myyty!',

  // ---- downs, captive
  'They’re grumbling that they can see too much. I’d only be showing them more.':
    'Ne marisevat, että näkyy liikaa. Näyttäisin niille vain lisää.',
  'She has her nose in her lace. Princesses are not all fond of reading.':
    'Nenä on pitseissä. Kaikki prinsessat eivät välitä lukemisesta.',
  'Oh, look! The poor Princess!': 'Voi, katsokaa! Prinsessaparka!',
  'Everybody turns round. My mother gets out her handkerchief.':
    'Kaikki kääntyvät. Äiti kaivaa nenäliinan esiin.',
  // Innkeeper:
  'So *that’s* what he’s after!': 'Vai *siitä* tämä kertoo!',
  // Nobody with a name, or the hero:
  'Then the Princess smells the pies. She climbs down, and walks off towards them on all fours.':
    'Sitten prinsessa haistaa piirakat. Hän kiipeää alas ja lähtee niitä kohti nelinkontin.',
  // A voice:
  'What’s the matter with her?': 'Mikä sille tuli?',
  // Charlotte:
  'She’s fainting!': 'Hän pyörtyy!',
  'Some people do it like that.': 'Toiset pyörtyvät noin.',
  // Nobody with a name, or the hero:
  'The stone’s empty. She’s halfway to the pies. If I carried her back, everybody would see her feet.':
    'Kivi on tyhjä. Hän on jo puolitiessä piirakoille. Jos kantaisin hänet takaisin, kaikki näkisivät jalat.',
  'I put the pie on the stone, where the wind will take it to her.':
    'Panen piirakan kivelle. Tuuli vie tuoksun hänelle.',
  'She climbs up at once, and bends low over the pie, and her shoulders shake.':
    'Hän kiipeää heti ylös ja kumartuu syvään piirakan ylle, ja hartiat tärisevät.',
  // Another voice:
  'Look how she *cries!*': 'Katsokaa, miten se *itkee!*',
  // St George:
  'Release that lady, sir!': 'Päästäkää tuo neito vapaaksi, herra!',
  // Dragon:
  'With pleasure.': 'Ilomielin.',
  // Nobody with a name, or the hero:
  'It is very quiet on the hill.': 'Mäellä on hyvin hiljaista.',
  // St George:
  'You are to say no.': 'Sinun piti sanoa ei.',
  // Dragon:
  'Oh! No. I’m so sorry. *No.*': 'Ai! Ei. Anteeksi kovin. *Ei.*',
  // Nobody with a name, or the hero:
  'St George gallops up the hill and down again. Then each of them waits for the other to go first.':
    'Yrjänä laukkaa mäen ylös ja alas. Sitten kumpikin odottaa, että toinen aloittaa.',
  'She’s got to the crust. From behind, it breaks your heart.':
    'Hän on päässyt kuoreen asti. Takaapäin se särkee sydämen.',

  // ---- downs, fight heap
  'Now!': 'Nyt!',
  'No spark. A nose and one eye come out of the cave. The eye goes from one end of the crowd to the other.':
    'Ei kipinää. Luolasta tulee esiin nenä ja yksi silmä. Silmä käy väkijoukon laidasta laitaan.',
  // Dragon:
  'There are so *many* of them.': 'Heitä on niin *monta.*',
  // Nobody with a name, or the hero:
  'The nose goes in again.': 'Nenä menee takaisin sisään.',
  'No. *He* might need it, if he forgets how to go on.':
    'Ei. *Hän* voi tarvita sitä, jos unohtaa, miten se jatkuu.',
  'Everything’s there but the spark. The spark’s at the back of the cave, trembling.':
    'Kaikki on valmista paitsi kipinä. Kipinä on luolan perällä ja tärisee.',
  'It smokes like my mother’s kitchen. The parson’s found his hat again. It isn’t his.':
    'Savuaa kuin äidin keittiö. Kirkkoherra on löytänyt hattunsa. Se ei ole hänen.',
  'Smoked pie. In another year, perhaps.': 'Savustettua piirakkaa. Ehkä jonain toisena vuonna.',

  // ---- downs, dragon in the cave
  // Dragon:
  'I thought that I should like people. I find that I like *some* people. I had not pictured all of them at once.':
    'Luulin pitäväni ihmisistä. Nyt huomaan, että pidän *muutamasta.* En ollut kuvitellut kaikkia yhdellä kertaa.',
  // Nobody with a name, or the hero:
  '“The sun goes down, the rooks go over…”': '”Jo päivä laskee, naakat pappilassa…”',
  // Dragon:
  '…and I am up to here in clover.': '…ja minä leukaa myöten apilassa.',
  // Nobody with a name, or the hero:
  'With every line he comes a little further out. By the moon he’s standing in front of the cave.':
    'Joka säkeellä hän tulee vähän pidemmälle. Kuun kohdalla hän seisoo jo luolan edessä.',
  // Dragon:
  'It is only that the straw… the straw does ti… does tick…': 'Mutta kun nämä oljet… nämä ku… nämä kutit…',
  // Nobody with a name, or the hero:
  'He sneezes. There’s a spark in it, and it falls just where it should.':
    'Hän aivastaa. Siinä on kipinä, ja se putoaa juuri sinne minne pitikin.',
  'White smoke rolls down the hill, over the rugs, the baskets and the parson.':
    'Valkoinen savu vyöryy mäkeä alas vilttien, korien ja kirkkoherran yli.',
  // Dragon:
  'I BEG YOUR PARDON!': 'SUOKAA ANTEEKSI!',
  // Nobody with a name, or the hero:
  'In all that smoke, it sounds very like a roar.': 'Siinä savussa se kuulostaa ihan karjunnalta.',
  // Everybody:
  'OOOH!': 'OOOH!',
  // Nobody with a name, or the hero:
  'At that his head goes up, and up. I never knew he had so much neck.':
    'Silloin hänen päänsä nousee ja nousee. En tiennyt, että kaulaa on noin paljon.',
  'St George gallops past, shouting. The dragon rears up. Somebody drops a pie.':
    'Yrjänä laukkaa huutaen ohi. Lohikäärme nousee takajaloilleen. Joku pudottaa piirakan.',
  // A voice:
  '*That’s* more like it!': '*Noin* sitä pitää!',

  // ---- downs, fight george
  // St George:
  'I don’t like to begin without him.': 'En tahtoisi aloittaa ilman häntä.',
  'Yes. I have been saying it to myself since four in the morning.':
    'Niin. Olen hokenut sitä itsekseni aamuneljästä.',
  'He is frightened, poor fellow. I know what it’s like. One must look at *one* person, and forget the others.':
    'Häntä pelottaa, parkaa. Tiedän, millaista se on. Täytyy katsoa *yhtä* ihmistä ja unohtaa muut.',
  'They want to know why. They always do. I have never had a good answer.':
    'He tahtovat tietää, miksi. Aina. Minulla ei ole koskaan ollut siihen hyvää vastausta.',
  'I can’t very well rescue somebody who is leaving.': 'On vaikea pelastaa ketään, joka on lähdössä.',
  'I never can, on the day. But she looks as if she could.':
    'En pysty syömään, kun on se päivä. Mutta hän näyttää pystyvän.',
  'He has said “after you” four times. What shall I *do?* I was brought up like that as well.':
    'Hän on sanonut neljä kertaa ”teidän jälkeenne”. Mitä minä *teen?* Minutkin on kasvatettu niin.',
  'I see nothing but chin. I won’t aim at a chin. Can’t somebody make him look up?':
    'Näen pelkkää leukaa. Leukaan en tähtää. Eikö joku saisi häntä katsomaan ylös?',

  // ---- downs, talk fright
  // an answer:
  'Think of the banquet!': 'Ajattele juhlia!',
  // Dragon:
  'With all of *these?*': '*Näidenkö* kaikkien kanssa?',
  // Nobody with a name, or the hero:
  'There’s a little less of him to be seen.': 'Hänestä näkyy nyt vähän vähemmän.',
  // an answer:
  'They’re only people.': 'Ne ovat vain ihmisiä.',
  // Dragon:
  'That is just what you said to them about me. Did it help?':
    'Varmaan sanoit heille samaa minusta. Auttoiko se?',
  // an answer:
  'Shall I send them home?': 'Lähetänkö ne kotiin?',
  // Dragon:
  'When they have come all the way up here? With *baskets?* Oh, no. One couldn’t.':
    'Kun he ovat tulleet tänne asti? *Eväiden* kanssa? Ei toki. Eihän sellaista voi tehdä.',
  // an answer:
  'Don’t look at them. Look at me.': 'Älä katso niitä. Katso minua.',
  // Dragon:
  'Only at you?': 'Vain sinuako?',
  // Nobody with a name, or the hero:
  'As if I’d brought supper.': 'Niin kuin olisin tuonut illallisen.',
  'He comes out of the cave, one foot at a time, and doesn’t look anywhere else.':
    'Hän tulee ulos luolasta jalka kerrallaan eikä katso mihinkään muualle.',
  // an answer:
  'Wait there.': 'Odota siinä.',

  // ---- downs, fight dragon
  // Dragon:
  'How am I doing? They ask what it is about. I should rather like to know that, too.':
    'Miten minulla menee? He kysyvät, mistä tämä kertoo. Sen minäkin tahtoisin tietää.',
  '*Now?* Oh, may I? …No. You are right. Afterwards. When they are sitting down.':
    '*Nytkö?* Voi, saanko? …Ei. Olet oikeassa. Vasta jälkeenpäin. Kun he istuvat.',
  'Is she not staying? We had hardly begun.': 'Eikö hän jää? Mehän vasta aloitimme.',
  'Thank you, but not while I am working. Will there be some afterwards?':
    'Kiitos, mutta ei työaikana. Jääkö niitä jälkeenpäin?',
  'I nearly hit him! I said that I was sorry, but I don’t know if he heard. Would you ask him?':
    'Olin vähällä osua häneen! Pyysin anteeksi, mutta en tiedä, kuuliko hän. Kysyisitkö häneltä?',
  // Nobody with a name, or the hero:
  'Chin up!': 'Leuka ylös!',
  'He doesn’t hear me. He only hears the people. When *they* shouted “Oooh”, his head went up by itself.':
    'Hän ei kuule minua. Hän kuulee vain yleisön. Kun *ne* huusivat ”oooh”, pää nousi itsestään.',
  'He bows to the left, and he bows to the right. He’d hold his head up if they were shouting for *him.*':
    'Hän kumartaa vasemmalle ja kumartaa oikealle. Pää pysyisi pystyssä, jos ne hurraisivat *hänelle.*',

  // ---- downs, spare place
  // St George:
  'Already? They have only just opened the baskets.': 'Nytkö jo? He saivat vasta korit auki.',
  // Nobody with a name, or the hero:
  'This isn’t the moment. St George is waiting for something red.':
    'Ei ole sen aika. Yrjänä odottaa punaista.',
  'He wouldn’t notice it there. That’s the good of the place.':
    'Ei hän huomaisi sitä siinä. Siksi se paikka on hyvä.',
  'I point at my own neck. St George nods, and lowers his spear, and comes.':
    'Osoitan omaa kaulaani. Yrjänä nyökkää, laskee keihään ja tulee.',
  'And gallops past.': 'Ja laukkaa ohi.',
  // St George:
  'I can’t *see* it!': 'En *näe* sitä!',
  // Nobody with a name, or the hero:
  'The dragon’s bowing, with his chin on his chest. It’s very good manners, and it’s right on top of the flannel.':
    'Lohikäärme kumartaa leuka rinnassa. Hyvin kohteliasta, ja juuri flanellin päällä.',
  'It’s there, under the chin. I can’t lift it. He weighs as much as the church.':
    'Siellä se on, leuan alla. En jaksa nostaa. Hän painaa yhtä paljon kuin kirkko.',

  // ---- downs, runaway
  'I call her. She doesn’t know that she’s a Princess, and goes on.':
    'Kutsun häntä. Hän ei tiedä olevansa prinsessa ja jatkaa matkaa.',
  'I can’t carry her. They’d see a boy with a badger. She’ll go where the pies are, and nowhere else.':
    'En voi kantaa häntä. Ne näkisivät pojan ja mäyrän. Hän menee sinne, missä on piirakkaa, eikä minnekään muualle.',
  'I hold the slate in her way. She goes round it.': 'Panen taulun hänen eteensä. Hän kiertää sen.',
  'I hold it under her nose, and walk backwards to the stone. She comes along as if we were at a dance.':
    'Pidän piirakkaa nenän alla ja kävelen takaperin kivelle. Hän seuraa kuin tansseissa.',

  // ---- village, tower
  'The church bell, hanging where it always hung. You can see it from here, if you look. Nobody has looked.':
    'Kirkonkello, samassa paikassa kuin aina. Sen näkee tänne, jos katsoo. Kukaan ei ole katsonut.',
  'An owl lives behind the bell. She hasn’t been swallowed either.':
    'Kellon takana asuu pöllö. Sitäkään ei ole nielaistu.',
  'A poem on a church tower? They’d only ask who was paying for it.':
    'Runo kirkontorniin? Heti kysyttäisiin, kuka sen maksaa.',
  'I’m not tall enough to decorate a church. The bell rope’s lower down.':
    'En yletä koristelemaan kirkkoa. Kellonköysi on alempana.',
  'The owl doesn’t eat oats. I can tell from here.': 'Pöllö ei syö kauraa. Sen näkee tänne asti.',
  'I’d need the curtains of a cathedral.': 'Tähän tarvittaisiin tuomiokirkon verhot.',
  'The owl looks down. She’s got a nest. She made it herself.':
    'Pöllö katsoo alas. Sillä on pesä. Itse tehty.',
  'Bracken grows on it already, high up. The parson pretends that it’s carving.':
    'Siellä ylhäällä kasvaa jo saniaisia. Kirkkoherra on olevinaan, että ne ovat koristeita.',
  'I throw some up. It stays there. I say nothing about it.':
    'Heitän vähän ylös. Ne jäävät sinne. En puhu tästä kenellekään.',
  'As a flag? Then the next village would come running, with buckets.':
    'Lipuksiko? Naapurikylä tulisi juosten ämpärien kanssa.',
  'He’s not a bell. He’d sleep through it if he was.':
    'Ei se ole mikään kello. Ja jos olisi, se nukkuisi pommiin.',
  'In the stories she’d be at the top of it. But St George doesn’t like stairs.':
    'Saduissa hän istuisi tornin huipulla. Mutta Yrjänä ei pidä portaista.',

  // ---- village, rope
  'The ringer’s tied it up out of reach, and gone to bed, like my father. I can *nearly* reach it.':
    'Suntio on sitonut sen ylös ja mennyt peiton alle, niin kuin isä. Minä *melkein* yletän.',
  'I jump. Nearly doesn’t ring. It wants somebody with a longer neck.':
    'Hyppään. ”Melkein” ei soita kelloa. Tähän tarvitaan joku, jolla on pidempi kaula.',
  'I could tie it to the end. Then it would hang there, and still nothing would ring.':
    'Voisin sitoa taulun köyden päähän. Se roikkuisi siinä, eikä mikään soisi.',
  'I throw it. At the third go it stays up: a bell rope with leaves on.':
    'Heitän. Kolmannella kerralla se jää ylös: kellonköysi, jossa on lehdet.',
  'St George’s horse has been watching. He comes across the street, puts up his neck, and pulls.':
    'Yrjänän hevonen on katsellut tätä. Se tulee kadun yli, kurottaa kaulansa ja vetää.',
  // Innkeeper:
  'SWALLOWED, I TELL YOU! NOT A SOUND!': 'NIELAISI, MINÄ SANON! EI ÄÄNTÄKÄÄN!',
  // St George:
  'WHAT?': 'MITÄ?',
  // Innkeeper:
  'I SAID NOT A SOUND! SINCE TUESDAY!': 'SANOIN, ETTÄ EI ÄÄNTÄKÄÄN! TIISTAIN JÄLKEEN!',
  // Nobody with a name, or the hero:
  'It rings four times more. Then you can hear the innkeeper again, but he’s stopped.':
    'Kello lyö vielä neljä kertaa. Sitten krouvarin taas kuulisi, mutta hän on lopettanut.',
  // St George:
  'One bell. In very good health.': 'Yksi kello. Erinomaisissa voimissa.',
  'So that is one thing that isn’t so. I am always glad when there is one.':
    'Yksi asia siis ei pidäkään paikkaansa. Olen aina iloinen, kun sellainen löytyy.',
  // Nobody with a name, or the hero:
  'They all fall down again. It wants something that *hangs.*':
    'Kaikki putoavat alas. Tähän tarvitaan jotain, mikä *roikkuu.*',
  // Charlotte:
  'Is that where it’s tied up? Stand still. No, stiller. Are you always this wobbly?':
    'Tuonneko se on sidottu? Seiso paikallasi. Ei, enemmän paikallasi. Oletko sinä aina noin huojuva?',
  // Nobody with a name, or the hero:
  'She climbs on my shoulders.': 'Hän kiipeää hartioilleni.',
  // St George:
  'And that is two. Do you know, I am beginning to look forward to him.':
    'Ja siinä oli toinen. Tiedättekö, alan jo odottaa, että pääsen tapaamaan hänet.',
  // Nobody with a name, or the hero:
  'It’s still swinging a little.': 'Se heiluu vielä vähän.',
  'It’s been rung. If I do it twice they’ll think it’s a wedding.':
    'Se on jo soitettu. Jos soitan toiste, ne luulevat, että on häät.',
  // St George:
  'That was the whole list. There is nothing left on it but the dragon.':
    'Siinä oli koko lista. Jäljellä on enää lohikäärme.',
  'I should like to meet him. Would he mind?':
    'Tahtoisin tavata hänet. Olisikohan hänellä mitään sitä vastaan?',
  // Nobody with a name, or the hero:
  'He’ll read you a poem.': 'Hän lukee teille runon.',
  'Four lines.': 'Neljä säettä.',
  // St George:
  'Then I see no danger.': 'Sitten en näe vaaraa.',
  // Nobody with a name, or the hero:
  'They look at each other. Each of them waits for the other to be dreadful.':
    'He katsovat toisiaan. Kumpikin odottaa, että toinen alkaa olla kauhea.',
  // St George:
  'Good afternoon. I am so sorry about the spear. It goes with the horse.':
    'Hyvää päivää. Olen pahoillani keihäästä. Se tulee hevosen mukana.',
  // Dragon:
  'Not at all. It is a beautiful spear. I am sure that this is the best end of it.':
    'Ei se mitään. Kaunis keihäs. Tämä on varmasti sen paras pää.',
  // Nobody with a name, or the hero:
  'I give St George the poem. He reads it. Then he reads it again.':
    'Annan runon Yrjänälle. Hän lukee sen. Sitten hän lukee sen uudestaan.',
  // St George:
  '“The moon comes up and counts again.” Yes. I know that hour.':
    '”Kuu nousee, laskee kaikki uudestaan.” Niin. Sen tunnin minä tunnen.',
  // Dragon:
  'You *do?* Are you awake then, too?': '*Tunnetteko?* Oletteko tekin silloin hereillä?',
  // St George:
  'The night before, always.': 'Aina edellisenä yönä.',
  // Nobody with a name, or the hero:
  'They’ve both forgotten that I’m there. I don’t mind at all.':
    'Kumpikaan ei enää muista, että minäkin olen paikalla. Ei se haittaa yhtään.',
  // St George:
  'It is a pity about tomorrow. Everybody has been asked. They have *baked.*':
    'Huominen on ikävä juttu. Kaikki on kutsuttu. On *leivottu.*',
  // Dragon:
  'But I can’t fight him! He likes the last line!':
    'Mutta enhän minä voi häntä vastaan taistella! Hän pitää viimeisestä säkeestä!',
  // Nobody with a name, or the hero:
  'A bell with lace on would only say *ding*.': 'Pitsiin kääritty kello sanoisi vain *pim*.',
  'It won’t stay up there. It isn’t the sort of thing that hangs.':
    'Ei pysy ylhäällä. Se ei ole roikkuvaa lajia.',
  'It slides off again. It’s got nothing to hang by.':
    'Ne liukuvat alas. Niissä ei ole mitään, mistä roikkua.',
  'It sticks to the rope for a bit, and then it comes down on my head.':
    'Oljet tarttuvat köyteen hetkeksi ja tulevat sitten päähäni.',
  'It would ring, all right. My mother’s hearing is very good.':
    'Kyllä siitä kello soisi. Äidillä on hyvin tarkka kuulo.',
  'He hangs quite well from my arm. He doesn’t need a rope.':
    'Se roikkuu ihan hyvin käsivarrellani. Ei se köyttä tarvitse.',
  'She’d ring it with great feeling. But it’s rung.':
    'Hän soittaisi sitä suurella tunteella. Mutta se on jo soitettu.',

  // ---- village, curtain
  'White lace, in the best window of the inn. It’s there so that everybody can see they’ve got some.':
    'Valkoista pitsiä krouvin parhaassa ikkunassa. Siitä kaikki näkevät, että heillä on pitsiä.',
  'I hold it against the window. Somebody inside breathes on the glass and tries to read it.':
    'Painan taulun ikkunaan. Joku huokaisee sisäpuolelta lasiin ja yrittää lukea.',
  'It’s got a curtain already. There’s somebody behind it, too. She’s waving at me to go on.':
    'Siinä on jo verho. Ja sen takana joku. Hän viittoo, että jatka matkaa.',
  'I throw one oat at the window. Somebody throws back a crumb.':
    'Heitän ikkunaan yhden jyvän. Joku heittää takaisin murun.',
  // Charlotte:
  'Do you want the curtain? You can have it. I’ve been looking through it since Tuesday.':
    'Haluatko sinä verhon? Saat sen. Olen katsonut sen läpi tiistaista asti.',
  // Nobody with a name, or the hero:
  'She reaches in through the window and pulls. It comes down with a sigh.':
    'Hän kurottaa ikkunasta sisään ja vetää. Verho putoaa huokaisten.',
  'That’s the window of the best room. They’ve got feathers in there.':
    'Se on parhaan huoneen ikkuna. Siellä nukutaan höyhenillä.',
  'It drips on the glass. Somebody inside draws a face in it.':
    'Ruutuun tippuu vettä. Joku piirtää siihen sisältä naaman.',
  'It sticks to the glass. I wipe it off with my sleeve. Now that’s worse.':
    'Ne tarttuvat lasiin. Pyyhin hihalla. Nyt se on pahempi.',
  'Red flannel at the window of the inn. No. Everybody would know whose it was.':
    'Punainen flanelli krouvin ikkunassa. Ei. Kaikki tietäisivät, kenen se on.',
  'He in lace? …Yes. *He* in lace.': 'Mäyrä pitseissä? …Niin. *Mäyrä* pitseissä.',

  // ---- village, garland
  'Oak leaves, all along the front of the inn. I take an arm’s length. The horse is watching my hands.':
    'Tammenlehtiä koko krouvin leveydeltä. Otan käsivarren mitan. Hevonen seuraa käsiäni.',
  'It’d look well among the leaves. But then the horse would have it.':
    'Se sopisi lehtien sekaan. Mutta sitten hevonen veisi sen.',
  'One’s enough. I’m not getting married.': 'Yksi riittää. En ole menossa naimisiin.',
  'I could put it back. Nobody would ever know, except the horse.':
    'Voisin panna sen takaisin. Kukaan ei saisi ikinä tietää, paitsi hevonen.',
  'He’d eat the garland first, and leave the oats for his manners.':
    'Hevonen söisi ensin köynnöksen ja jättäisi kaurat kohteliaisuudesta.',
  'There’s a piece missing, and I know a horse who’d like to know where it went.':
    'Siitä puuttuu pala, ja tunnen hevosen, joka tahtoisi tietää, minne se joutui.',

  // ---- village, pies
  'Forty pies, in four rows. I count them twice, for the smell.':
    'Neljäkymmentä piirakkaa neljässä rivissä. Lasken ne kahdesti, tuoksun takia.',
  // Innkeeper:
  'Those are for *after!* And they’re a penny!': 'Ne ovat *jälkeenpäin!* Ja maksavat pennin!',
  // Nobody with a name, or the hero:
  'Thirty-nine. There’s a gap in the third row, with crumbs in it.':
    'Kolmekymmentäyhdeksän. Kolmannessa rivissä on aukko ja aukossa muruja.',
  // Innkeeper:
  'A penny! I don’t take poems!': 'Penni! En ota runoja!',
  // Nobody with a name, or the hero:
  'Now they look as if somebody’s died of them.': 'Nyt näyttää siltä, että joku on kuollut niihin.',
  // Innkeeper:
  'Those pies are *full!* Take that away!': 'Piirakat ovat *täynnä!* Vie pois!',
  // Nobody with a name, or the hero:
  'That’s how they do it in Paris, my book says. It keeps the flies off.':
    'Pariisissa tehdään näin, sanotaan kirjassa. Kärpäset pysyvät poissa.',
  // Innkeeper:
  'No straw in the pies! There’s *enough* in the pies!':
    'Ei olkia piirakoihin! Niissä on jo *tarpeeksi* kaikkea!',
  // Nobody with a name, or the hero:
  'Now they look as if they’ve been dug up.': 'Nyt ne näyttävät maasta kaivetuilta.',
  'The innkeeper looks at me. I take it away from his pies.':
    'Krouvari katsoo minua. Vien oljet pois piirakoiden luota.',
  // Innkeeper:
  '*Red!* That’s the stuff! That’s what they’re coming for! Where did you… No, don’t tell me!':
    '*Punaista!* Sitä sen olla pitää! Sitä ne tulevat katsomaan! Mistä sinä… Ei, älä kerro!',
  // Nobody with a name, or the hero:
  'His nose moves. He’s fast asleep, but his nose has started walking. I take him away, quickly.':
    'Nenä liikkuu. Mäyrä on sikeässä unessa, mutta nenä on jo lähtenyt kävelemään. Vien sen äkkiä pois.',
  'Her nose goes up. I didn’t know a Princess could pull like that. We’d better go.':
    'Nenä nousee. En tiennyt, että prinsessa jaksaa kiskoa noin. Parasta mennä.',

  // ---- village, stable
  // Charlotte:
  'I’m not here. I’ve been eaten.': 'En ole täällä. Minut on syöty.',
  // Nobody with a name, or the hero:
  'I can see a nose, two plaits and a pie.': 'Näen nenän, kaksi lettiä ja piirakan.',
  'She reads it with her finger.': 'Hän lukee ja seuraa sormella.',
  // Charlotte:
  '“Up to here in *clover*.” Did he do that with a claw?':
    '”Leukaa myöten *apilassa*.” Onko se tehnyt tämän kynnellä?',
  // Nobody with a name, or the hero:
  'With one.': 'Yhdellä.',
  // Charlotte:
  'If they’d made him up, it’d be bones. Nobody makes up *clover.* Can I meet him? Does he mind questions?':
    'Jos se olisi keksitty, siinä olisi luita. *Apilaa* ei keksi kukaan. Saanko minä tavata hänet? Haittaako häntä, jos kysyy?',
  // Nobody with a name, or the hero:
  'He’s been waiting for some.': 'Hän on odottanut, että joku kysyisi.',
  'She climbs over the half-door and goes straight across the street.':
    'Hän kiipeää puolioven yli ja marssii suoraan kadun poikki.',
  // St George:
  'Are you the niece?': 'Oletteko te se siskontyttö?',
  // Charlotte:
  'Yes. Is that a real spear? Is it heavy? Do you *have* to do it?':
    'Olen. Onko tuo oikea keihäs? Onko se painava? Onko sinun *pakko?*',
  // St George:
  'I am more pleased to see you than I can say.': 'En osaa sanoa, miten iloinen olen nähdessäni teidät.',
  // Innkeeper:
  'That’s another one! I’ve got dozens!': 'Se on eri tyttö! Niitä on minulla tusinoittain!',
  // Charlotte:
  'He’s got one.': 'Yksi hänellä on.',
  'What’s it for? Is somebody getting married? Is it him?':
    'Mitä varten tuo on? Meneekö joku naimisiin? Sekö?',
  'Oats? I get *pies*. Do I look like a horse?': 'Kauraa? Minä saan *piirakoita*. Näytänkö minä hevoselta?',
  // Nobody with a name, or the hero:
  'Straw, and a box in the corner with somebody asleep in it.':
    'Olkia, ja nurkassa laatikko, jossa joku nukkuu.',
  'It’s quiet in there now. Somebody’s snoring, but it isn’t a person.':
    'Siellä on nyt hiljaista. Joku kuorsaa, mutta ei ihminen.',
  'I read it to whoever’s in the box. He turns over at the rhyme.':
    'Luen runon sille, joka on laatikossa. Riimin kohdalla se kääntää kylkeä.',

  // ---- village, straw
  'Straw, for the stable. It’s so dry that it whispers.':
    'Olkia talliin. Ne ovat niin kuivia, että kuiskivat.',
  'If I put it down there I shall look for it until Michaelmas.':
    'Jos lasken taulun tuohon, etsin sitä vielä Mikkelinpäivänä.',
  'Green on yellow. The horse looks at it as if I’d laid the table.':
    'Vihreää keltaisella. Hevonen katsoo, niin kuin olisin kattanut pöydän.',
  'Oats back into the straw. That is where they came from, and nobody would find them again but a hen.':
    'Kaurat takaisin olkiin. Sieltä ne ovat lähteneetkin, eikä niitä löytäisi enää muu kuin kana.',
  'An armful of straw, as dry as a sermon. It would burn if you looked at it.':
    'Sylillinen olkia, kuivia kuin saarna. Syttyisivät, jos niitä katsoisi vihaisesti.',
  'It picks up every single straw. It takes me a while to get them all out.':
    'Pitsi kerää joka ainoan korren. Niiden nyppimiseen menee aikaa.',
  'My arms are full of it already. So is my collar.': 'Syli on jo täynnä. Niin on kauluskin.',
  'If I put it back I’d only have to come and fetch it again.':
    'Jos panen ne takaisin, joudun vain hakemaan ne uudestaan.',
  'Not here. If it all gets wet there’ll be nothing left that burns.':
    'Ei tässä. Jos kaikki kastuu, ei jää mitään, mikä palaa.',
  'No, or it’ll all be wet. I need some of each.': 'Ei, tai kaikki kastuvat. Tarvitsen kumpiakin.',
  'It’s come out of the wash today. My mother will ask about every straw.':
    'Se on tänään pesty. Äiti kysyisi jokaisesta korresta erikseen.',
  'He’s had straw. He’s had enough of straw.': 'Olkia sillä on ollut. Olkia sillä on ollut tarpeeksi.',
  'She’s slept on straw long enough.': 'Hän on nukkunut oljilla jo ihan tarpeeksi.',

  // ---- village, trough
  'Water. The flags are in it too, upside down. They look better.':
    'Vettä. Siinä ovat liputkin, ylösalaisin. Ne näyttävät paremmilta.',
  'A hen is drinking from the other side. We nod.': 'Toisella puolella juo kana. Nyökkäämme toisillemme.',
  'It’s slate. I know what it would do.': 'Se on kiveä. Tiedän, mitä se tekisi.',
  'It’d keep fresh in there. But I’m not going to keep it.':
    'Siinä se pysyisi tuoreena. Mutta en aio säilyttää sitä.',
  'It’d be soup. I keep them dry.': 'Siitä tulisi velliä. Pidän kaurat kuivina.',
  'My mother would want soap for that.': 'Äiti vaatisi siihen saippuaa.',
  'In, and round, and out again. Now it’s wet straw. My father would have something to say, but he’s in bed.':
    'Sisään, ympäri ja ulos. Nyt ne ovat märkiä olkia. Isällä olisi tähän sanottavaa, mutta hän on sängyssä.',
  'It’s wet enough. It came in out of the rain.': 'Ne ovat märkiä ilmankin. Ne ovat olleet sateessa.',
  'It can’t get any wetter.': 'Märemmäksi ne eivät tule.',
  'The red would run. Then we’d have a pink horse.':
    'Väri lähtisi. Sitten meillä olisi vaaleanpunainen hevonen.',
  'I don’t wake people with water. My mother does.': 'Minä en herätä ketään vedellä. Äiti herättää.',
  'I hold her over it, so that she can see herself. She’s asleep.':
    'Pidän häntä veden yllä, että hän näkee itsensä. Hän nukkuu.',

  // ---- village, nosebag
  'I take a pocketful. The horse doesn’t mind. He’s looking at the garlands.':
    'Otan taskullisen. Ei hevonen välitä. Se katsoo köynnöksiä.',
  'The horse doesn’t want to read. He’s eating.': 'Hevonen ei halua lukea. Se syö.',
  'If I put it in with the oats, he’ll never look at an oat again.':
    'Jos panen tämän kaurojen sekaan, hevonen ei koske kauraan enää ikinä.',
  'I’ve got a pocketful. Two would be stealing.': 'Minulla on jo taskullinen. Kaksi olisi varastamista.',
  'I could put them back. But I’ve thought of something better, or I’m just going to.':
    'Voisin panna ne takaisin. Mutta olen keksinyt parempaa, tai keksin kohta.',
  'Oats. The hens have remembered where they hang.': 'Kauraa. Kanat ovat muistaneet, missä sitä säilytetään.',

  // ---- village, horse
  'White, and very tall.': 'Valkoinen ja hyvin korkea.',
  // St George:
  'Mind your collar, if it’s green. He eats anything green. I used to have a laurel wreath.':
    'Varokaa kaulustanne, jos se on vihreä. Hän syö kaiken vihreän. Minulla oli kerran laakeriseppele.',
  // Nobody with a name, or the hero:
  'He’s finished the innkeeper’s window box. Now he’s looking at the garlands. He could reach them, but he’s been told.':
    'Se on syönyt krouvarin kukkalaatikon. Nyt se katsoo köynnöksiä. Ylettäisi kyllä, mutta sitä on kielletty.',
  'He looks at the slate, and then at me. It isn’t green.':
    'Se katsoo taulua ja sitten minua. Ei ole vihreä.',
  'He starts at one end, and goes on till he comes to my hand.':
    'Se aloittaa toisesta päästä ja jatkaa, kunnes tulee käteni kohdalle.',
  'Well, he likes it. It’s lucky there’s more.': 'No, se maistuu. Onneksi sitä on lisää.',
  'He looks past the oats at the garlands. He gets oats every day.':
    'Se katsoo kaurojen ohi köynnöksiin. Kauraa se saa joka päivä.',

  // ---- village, helmet
  'It’s on the bench, the wrong way up. There’s a hen in it. She looks at me as if I hadn’t knocked.':
    'Se on penkillä väärin päin, ja siinä on kana. Kana katsoo minua, niin kuin en olisi koputtanut.',
  'She’s still in there. I don’t think he knows.': 'Kana on siellä vielä. Hän ei taida tietää.',
  'I read her the last line. She counts what she is sitting on.':
    'Luen sille viimeisen säkeen. Se laskee, mitä sen alla on.',
  'She pulls out one leaf, and puts it underneath. It was just what she wanted.':
    'Se nyppää yhden lehden ja panee sen alleen. Juuri sitä se oli kaivannut.',
  'She takes three, out of politeness, and stays where she is. She’s not getting up for oats.':
    'Se ottaa kolme jyvää kohteliaisuudesta ja pysyy paikallaan. Kauran takia se ei nouse.',
  'Seven.': 'Seitsemän.',
  'The hen in the helmet stands up to be counted. There’s an egg under her.':
    'Kypärän kana nousee, että sen voi laskea. Sen alla on muna.',
  // St George:
  'So *that* is why it was warm.': '*Siksi* se siis oli lämmin.',
  // Innkeeper:
  'She… That one’s only visiting!': 'Se… Se on vain kylässä!',
  // St George:
  'Seven hens, then. And one to come. Thank you.': 'Siis seitsemän kanaa. Ja yksi tulossa. Kiitos.',
  // Nobody with a name, or the hero:
  'She’s stayed. St George says he can do without it till tomorrow.':
    'Se jäi siihen. Yrjänä sanoo pärjäävänsä huomiseen ilmankin.',
  'He’s gone up the hill without it. He didn’t like to ask her to get up.':
    'Hän lähti mäelle ilman sitä. Ei kehdannut pyytää kanaa nousemaan.',
  'Now you can’t see the hen, and the hen can’t see you. She likes it. I take it away again.':
    'Nyt kanaa ei näy, eikä kana näe mitään. Se tykkää. Otan verhon pois.',
  'I offer her some for the nest. She takes a long time to choose.':
    'Tarjoan sille olkia pesään. Se valitsee pitkään.',
  'She’d thought of feathers. She doesn’t say so, but I can tell.':
    'Se oli ajatellut höyheniä. Ei se sitä sano, mutta minä huomaan.',
  'She gets up, looks at it, looks at me, and sits down again on what she had.':
    'Se nousee, katsoo olkia, katsoo minua ja istuu takaisin siihen, mitä sillä oli.',
  'She’d sit on it till spring.': 'Se hautoisi tätä kevääseen.',
  'It’s taken.': 'Varattu.',
  'The hen looks at her for some time. She knows. She won’t say anything.':
    'Kana katsoo häntä pitkään. Se tietää. Se ei kerro.',

  // ---- village, hens
  'One, two, three, two again… They won’t stand still. It’s like counting soup.':
    'Yksi, kaksi, kolme, taas kaksi… Ne eivät pysy paikallaan. Yhtä hyvin voisi laskea keittoa.',
  'I make it five, and then I make it nine. If only they’d all do the same thing at once. Dinner, for instance.':
    'Saan viisi, ja sitten saan yhdeksän. Kunpa ne tekisivät kaikki samaa yhtä aikaa. Söisivät vaikka.',
  'They all run up to hear it, and all run off again. That’s hens and poetry.':
    'Kaikki juoksevat kuulemaan, ja kaikki juoksevat pois. Sellaisia ovat kanat ja runous.',
  'They run away from it. Hens don’t like parties. I can see why.':
    'Ne juoksevat karkuun. Kanat eivät pidä juhlista. Ymmärrän kyllä.',
  'All at once they’re standing in a row, heads down, like people at a counter.':
    'Yhtäkkiä ne seisovat rivissä pää alhaalla, kuin ihmiset tiskillä.',
  'One, two, three, four, five, six.': 'Yksi, kaksi, kolme, neljä, viisi, kuusi.',
  // Innkeeper:
  'Six! Ha! And the *seventh?* Where’s the seventh? Gone! Like a pea!':
    'Kuusi! Hah! Ja *seitsemäs?* Missä seitsemäs? Poissa! Kuin herne!',
  // St George:
  'One hen is still a hen. I am sorry.': 'Yksikin kana on kana. Olen pahoillani.',
  // Nobody with a name, or the hero:
  'Somewhere quite near something says *tock*.': 'Jossain ihan lähellä jokin sanoo *kot*.',
  'Six, and not one more. But somebody clucked, and it wasn’t any of these.':
    'Kuusi, ei yhtään enempää. Mutta joku kotkotti, eikä se ollut mikään näistä.',
  'Six here, and one on the bench. Nobody’s been eaten like a pea.':
    'Kuusi tässä ja yksi penkillä. Ketään ei ole syöty kuin hernettä.',
  'They’ve gone back to not standing still.': 'Ne ovat taas lakanneet pysymästä paikallaan.',
  'Six brides. They fall out at once.': 'Kuusi morsianta. Riita tulee saman tien.',
  'They’re all standing in it before I’ve put it down. It takes me a while to get it back.':
    'Ne seisovat oljissa jo, ennen kuin lasken ne maahan. Takaisin saaminen vie aikaa.',
  'A beetle walks out of it. Then there isn’t a beetle. It’s all over very quickly.':
    'Saniaisista kävelee ulos kuoriainen. Sitten ei ole kuoriaista. Se on hyvin nopeasti ohi.',
  'They don’t come. A hen can tell.': 'Eivät ne tule. Kyllä kana tietää.',
  'They all stop and look. They’ve never seen a hen that size.':
    'Kaikki pysähtyvät katsomaan. Ne eivät ole ikinä nähneet noin isoa kanaa.',
  'They all go up on the stable roof, and look down, and count *us.*':
    'Ne lentävät kaikki tallin katolle, katsovat alas ja laskevat *meidät.*',
  'They don’t know whether to run or to curtsey. Half of them do one, and half the other.':
    'Ne eivät tiedä, pitäisikö juosta vai niiata. Puolet tekee yhtä ja puolet toista.',

  // ---- village, keeper
  // Innkeeper:
  'Big as the church, he is! Bigger! He looked down on it!':
    'Se on kirkon kokoinen! Isompi! Se katsoi kirkkoa alaspäin!',
  // Nobody with a name, or the hero:
  'He’s as round as his pies, and today he’s nearly as hot.':
    'Hän on yhtä pyöreä kuin piirakkansa ja tänään melkein yhtä kuuma.',
  // Innkeeper:
  '“Up to here in clover”? He’s *trampling* it! Write that down!':
    '”Leukaa myöten apilassa”? Se *tallaa* meidän apilat! Kirjoittakaa se ylös!',
  // Nobody with a name, or the hero:
  'That was no use. He only hears what’s dreadful.': 'Siitä ei ollut apua. Hän kuulee vain kauheat asiat.',
  // Innkeeper:
  'Hang it up again! That’s for when he’s *won!*': 'Ripusta takaisin! Se on sitten, kun on *voitettu!*',
  'I’ve got forty pies, and he brings me *oats!*':
    'Minulla on neljäkymmentä piirakkaa, ja tuo tulee tänne *kauroineen!*',
  'So he’s left us *one* thing! He’ll be back for it! They always are!':
    'No *yhden* se meille jätti! Se hakee senkin! Ne hakevat aina!',
  'Two, then! But the *third!* Think of the third!':
    'No kaksi sitten! Mutta se *kolmas!* Ajatelkaa sitä kolmatta!',
  'Tomorrow at eleven! They’re coming from three parishes! I’ve told them it’ll be dreadful!':
    'Huomenna yhdeltätoista! Kolmesta pitäjästä tullaan! Olen luvannut, että siitä tulee kauheaa!',
  // Nobody with a name, or the hero:
  'He’s counting tomorrow’s pennies. There’s a small key round his neck.':
    'Hän laskee huomisia pennejä. Kaulassa roikkuu pieni avain.',
  // Innkeeper:
  'That’s *lace*, that is! That’s from Nottingham! Be careful with it!':
    'Se on *pitsiä*, se! Nottinghamista asti! Varo sitä!',
  'That’s my straw! That’s… What do you want for it?':
    'Nuo ovat minun olkiani! Nuo… Mitä sinä niistä haluat?',
  'What’s that? Is that what he *eats?* Is that all that’s *left* of somebody?':
    'Mikä tuo on? *Syökö* se tuollaista? Vai onko tuo kaikki, mitä jostakusta on *jäljellä?*',
  'What have you done with my straw?': 'Mitä sinä olet tehnyt minun oljilleni?',
  // Nobody with a name, or the hero:
  'I’ve hidden it under my jacket. He looks at the jacket.':
    'Olen piilottanut sen takin alle. Hän katsoo takkia.',
  // Innkeeper:
  '*What* have you got there? Is it dreadful?': '*Mitä* sinulla siellä on? Onko se kauheaa?',
  'Has he had it? Did he say anything? Did he ask for *me?*':
    'Saiko se sen? Sanoiko se mitään? Pyysikö se *minua?*',
  'Take him *away!* What if he changes his mind, and wants something rounder?':
    'Vie se *pois!* Mitä jos lohikäärme muuttaa mielensä ja tahtookin jotain pyöreämpää?',
  // Nobody with a name, or the hero:
  'He bows, as far down as he can get.': 'Hän kumartaa niin syvään kuin vatsa antaa myöten.',
  // Innkeeper:
  'A Princess! In my street! And I haven’t got a curtain up!':
    'Prinsessa! Minun kadullani! Eikä minulla ole edes verhoa ikkunassa!',
  // Nobody with a name, or the hero:
  'He really can’t see it. He sees the lace.': 'Hän ei tosiaan huomaa. Hän näkee pitsin.',

  // ---- village, george
  // St George:
  'Good afternoon. Is there anything that I ought to know?':
    'Hyvää päivää. Onko jotakin, mitä minun pitäisi tietää?',
  // Nobody with a name, or the hero:
  'St George. He’s quite young, and he looks as if he’d slept in the armour. He’s got a list, and a very short pencil.':
    'Pyhä Yrjänä. Aika nuori, ja näyttää siltä kuin olisi nukkunut haarniskassa. Hänellä on lista ja hyvin lyhyt kynä.',
  'Everybody walks past him twice, to look. It’s hot in the sun, and nobody’s said so to him.':
    'Kaikki kävelevät hänen ohitseen kahdesti, katsomassa. Auringossa on kuuma, eikä kukaan ole tarjonnut edes vettä.',
  // St George:
  'He wrote this? “And counts again…” Yes.': 'Hänkö tämän kirjoitti? ”Laskee kaikki uudestaan…” Niin.',
  'But I am afraid that one may write well and still have eaten a niece. I have to see her first.':
    'Pelkään vain, että voi kirjoittaa hyvin ja silti olla syönyt siskontytön. Minun täytyy ensin nähdä hänet.',
  'They always give me one. Then the horse and I look at each other.':
    'Saan aina yhden. Sitten hevonen ja minä katsomme toisiamme.',
  'Thank you, but I have had some. One shares, on the road.':
    'Kiitos, mutta söin jo. Matkoilla hevonen ja minä syömme samaa.',
  'Good afternoon. My list has got shorter. That has never happened before.':
    'Hyvää päivää. Listani on lyhentynyt. Niin ei ole ennen käynyt.',
  'Only one left. I hardly dare to turn the page.': 'Enää yksi jäljellä. Tuskin uskallan kääntää sivua.',

  // ---- village, talk eaten
  // an answer:
  'You don’t look eaten.': 'Et näytä syödyltä.',
  // Charlotte:
  'It was on Tuesday. I get a pie a day for it, as long as I stay in here.':
    'Se oli tiistaina. Saan siitä piirakan päivässä, kunhan pysyn täällä.',
  // an answer:
  'Come out and show St George.': 'Tule ulos ja näytä Yrjänälle.',
  // Charlotte:
  'And then what? No more pies. And is there a dragon at all? Did anybody *look*, or did they just run?':
    'Ja mitä sitten? Piirakat loppuvat. Ja onko koko lohikäärmettä olemassakaan? *Katsoiko* kukaan, vai juoksivatko ne vain?',
  // an answer:
  'I know him. He’s a friend of mine.': 'Minä tunnen hänet. Hän on minun ystäväni.',
  // Charlotte:
  'What does he say, then? Have you got anything of his? Can I see it?':
    'Mitä se sitten puhuu? Onko sinulla mitään, mikä on sen? Saanko katsoa?',
  // an answer:
  'I’ll come back.': 'Palaan kohta.',
  // Charlotte:
  'Bring something to drink, will you? Pies are dry.': 'Tuo jotain juotavaa. Piirakat ovat kuivia.',

  // ---- village, talk keeper
  // an answer:
  'Aren’t those your hens?': 'Eivätkö nuo ole teidän kanojanne?',
  // Innkeeper:
  'Those are the ones he left! I had seven! You count them, if they’ll let you!':
    'Nuo se jätti! Minulla oli seitsemän! Laske itse, jos antavat laskea!',
  // an answer:
  'The bell is up there in the tower.': 'Kello on tuolla tornissa.',
  // Innkeeper:
  'Do you *hear* it?': '*Kuuletko* sinä sen?',
  // Nobody with a name, or the hero:
  'No.': 'En.',
  // Innkeeper:
  'There you are, then!': 'No siinä näet!',
  // an answer:
  'Where is Charlotte?': 'Missä Lotta on?',
  // Innkeeper:
  'Eaten! On Tuesday! In her good shoes!': 'Syöty! Tiistaina! Hyvät kengät jalassa!',
  'And you’re not to go and look in the stable!': 'Äläkä sitten mene katsomaan talliin!',
  // an answer:
  'What if there isn’t a fight?': 'Entä jos ei tulekaan taistelua?',
  // Innkeeper:
  'Forty pies, young man.': 'Neljäkymmentä piirakkaa, nuorimies.',
  '*Forty.*': '*Neljäkymmentä.*',
  'Go! Run! While you’ve still got legs to do it with!':
    'Mene! Juokse! Niin kauan kuin on jalat, millä juosta!',

  // ---- village, talk list
  // an answer:
  'He’s a *good* dragon.': 'Hän on *kiltti* lohikäärme.',
  // St George:
  'I believe you. But I believed the gentleman with the pies, too. I can only go by what I see and hear.':
    'Uskon teitä. Mutta uskoin myös sitä piirakkaherraa. Voin luottaa vain siihen, mitä itse näen ja kuulen.',
  // an answer:
  'What’s on your list?': 'Mitä teidän listassanne on?',
  // St George:
  'Seven hens. One church bell. One niece. If I saw them alive and well, I could cross them out.':
    'Seitsemän kanaa. Yksi kirkonkello. Yksi siskontyttö. Jos näkisin ne elossa ja hyvissä voimissa, voisin vetää ne yli.',
  // an answer:
  'Couldn’t you just go away?': 'Ettekö te voisi vain lähteä pois?',
  // St George:
  'They would only send for somebody else. I am told that I am the nice one.':
    'He hakisivat vain jonkun toisen. Kuulemma minä olen se mukava.',
  // an answer:
  'Could you reach that bell rope?': 'Yletättekö te tuohon kellonköyteen?',
  // St George:
  'I could. But then it would be St George ringing for help, and the next village would send two more.':
    'Yletän. Mutta silloin Pyhä Yrjänä soittaisi apua, ja naapurikylä lähettäisi kaksi lisää.',
  // an answer:
  'I’ll show you.': 'Minä näytän teille.',
  // St George:
  'Please do. I am in no hurry at all.': 'Näyttäkää toki. Minulla ei ole mitään kiirettä.',
  'Seven hens. One church bell. If I saw them alive and well, I could cross them out.':
    'Seitsemän kanaa. Yksi kirkonkello. Jos näkisin ne elossa ja hyvissä voimissa, voisin vetää ne yli.',
  'Seven hens. One niece. If I saw them alive and well, I could cross them out.':
    'Seitsemän kanaa. Yksi siskontyttö. Jos näkisin ne elossa ja hyvissä voimissa, voisin vetää ne yli.',
  'One hen. One church bell. One niece. If I saw them alive and well, I could cross them out.':
    'Yksi kana. Yksi kirkonkello. Yksi siskontyttö. Jos näkisin ne elossa ja hyvissä voimissa, voisin vetää ne yli.',
  'Seven hens. If I saw them alive and well, I could cross them out.':
    'Seitsemän kanaa. Jos näkisin ne elossa ja hyvissä voimissa, voisin vetää ne yli.',
  'One hen. One church bell. If I saw them alive and well, I could cross them out.':
    'Yksi kana. Yksi kirkonkello. Jos näkisin ne elossa ja hyvissä voimissa, voisin vetää ne yli.',
  'One church bell. One niece. If I saw them alive and well, I could cross them out.':
    'Yksi kirkonkello. Yksi siskontyttö. Jos näkisin ne elossa ja hyvissä voimissa, voisin vetää ne yli.',
  'One hen. One niece. If I saw them alive and well, I could cross them out.':
    'Yksi kana. Yksi siskontyttö. Jos näkisin ne elossa ja hyvissä voimissa, voisin vetää ne yli.',
  'One hen. If I saw them alive and well, I could cross them out.':
    'Yksi kana. Jos näkisin sen elossa ja hyvissä voimissa, voisin vetää sen yli.',
  'One church bell. If I saw them alive and well, I could cross them out.':
    'Yksi kirkonkello. Jos näkisin sen elossa ja hyvissä voimissa, voisin vetää sen yli.',
  'One niece. If I saw them alive and well, I could cross them out.':
    'Yksi siskontyttö. Jos näkisin hänet elossa ja hyvissä voimissa, voisin vetää hänet yli.',

  // ---- village, charlotte
  // Charlotte:
  'When can I see him? Is he blue? Somebody said blue. How far does he go on at the back?':
    'Milloin minä näen hänet? Onko hän sininen? Joku sanoi, että sininen. Miten pitkälle hän jatkuu takaa?',
  // Nobody with a name, or the hero:
  'Charlotte. She’s got crumbs down her front, and two hundred questions.':
    'Lotta. Hänellä on rinta murusia täynnä ja kaksisataa kysymystä.',
  // Charlotte:
  'I know it. “Up to here in clover.” Does he write one every day? Will there be one with me in it?':
    'Osaan sen. ”Leukaa myöten apilassa.” Kirjoittaako hän joka päivä? Tuleeko joskus sellainen, jossa minä olen?',
  'You ought to put it somewhere where that horse has to stretch. He’s got such a neck!':
    'Pane se jonnekin, mihin hevosen pitää kurottaa. Sillä vasta on kaula!',
  'Is that for the hens? They’ll do *anything* for oats.':
    'Onko se kanoille? Ne tekevät kaurasta *mitä vain.*',
  'Is it true that they’re *talking?* What about? Can’t I go up now?':
    'Onko totta, että ne *juttelevat?* Mistä? Enkö minä saa jo mennä?',
  'On *me?* No, thank you. It’s the *badger* who’s a captive.':
    '*Minun* päälleni? Ei kiitos. *Mäyrähän* se on vanki.',
  'Are you making a bed? A nest? Is it a trap?': 'Teetkö sinä petiä? Pesää? Onko se ansa?',
  'Is it for hiding in? I hid in some once. There was somebody in it already.':
    'Menetkö sinä niihin piiloon? Minä menin kerran. Siellä oli jo joku.',
  'Why’s it wet? Did it fall in? Did *you?*':
    'Miksi ne ovat märkiä? Putosivatko ne veteen? Putositko *sinä?*',
  'Is that a *petticoat?* Whose? What’s he want with a petticoat?':
    'Onko tuo *alushame?* Kenen? Mitä hän alushameella tekee?',
  'You’ve *got* him! Is he soft? He’s a captive, you know. A real one. He only wants something to wear.':
    'Sinä *sait* sen! Onko se pehmeä? Se on vanki, tiesitkö? Ihan oikea. Se tarvitsee vain jotain päällepantavaa.',
  'Oh, *look* at him! …At her. She’s beautiful. You mustn’t let her walk, though.':
    'Voi, *katso* sitä! …Siis häntä. Hän on ihana. Mutta älä päästä häntä kävelemään.',

  // ---- village, talk charlotte
  // an answer:
  'Soon. St George has to see the rest first.': 'Kohta. Yrjänän pitää ensin nähdä loput.',
  // Charlotte:
  'The bell? That’s only tied up. I could reach it, if I stood on somebody.':
    'Kellokin? Sehän on vain sidottu ylös. Minä ylettäisin, jos seisoisin jonkun päällä.',
  'The hens? He counts them every night. It’s always seven. He’s ever so disappointed.':
    'Kanatko? Eno laskee ne joka ilta. Aina seitsemän. Hän on ihan pettynyt.',
  'What does she do?': 'Mitä prinsessa tekee?',
  // Nobody with a name, or the hero:
  'She sits on a stone and is captive.': 'Istuu kivellä ja on vankina.',
  // Charlotte:
  'No, thank you. I’ve got a place in the front row. And I’m *not* a captive.':
    'Ei kiitos. Minulla on paikka eturivissä. Enkä minä *ole* vanki.',
  'There’s only one captive in this village, and he’s asleep in the stable.':
    'Tässä kylässä on vain yksi vanki, ja se nukkuu tallissa.',
  // an answer:
  'How does one get round your uncle?': 'Miten sinun enosi saa suostumaan mihinkään?',
  // Charlotte:
  'Haven’t you noticed? He’ll believe anything, as long as it’s *dreadful.*':
    'Etkö ole huomannut? Hän uskoo mitä vain, kunhan se on *kauheaa.*',
  // an answer:
  'You can meet him tomorrow. Afterwards.': 'Tapaat hänet huomenna. Jälkeenpäin.',
  // Charlotte:
  'After *what?* Nobody’s going to be hurt, are they?': '*Minkä* jälkeen? Ei kai kehenkään satu?',
  // Nobody with a name, or the hero:
  'No. But don’t tell anybody.': 'Ei. Mutta älä kerro kenellekään.',
  'She looks at me for a long time. Then she winks, with both eyes.':
    'Hän katsoo minua pitkään. Sitten hän iskee silmää, molempia.',
  // Charlotte:
  'Where? Why? Is it far?': 'Minne? Miksi? Onko sinne pitkä matka?',

  // ---- village, box
  'A badger, in a box with a lock on it. He’s asleep. It’s the middle of the day, so he’s quite right.':
    'Mäyrä laatikossa, jossa on lukko. Se nukkuu. On keskipäivä, joten se on ihan oikeassa.',
  'On the lid it says *SECOND HALF.* The innkeeper’s got the key round his neck.':
    'Kannessa lukee *VÄLIAJAN JÄLKEEN.* Avain roikkuu krouvarin kaulassa.',
  'I read it to him through the lid. He turns over at the rhyme.':
    'Luen runon kannen läpi. Riimin kohdalla mäyrä kääntää kylkeä.',
  'I can lay it over the lid, but not over *him.* The key’s round the innkeeper’s neck.':
    'Kannen päälle verhon saa, mutta ei *mäyrän.* Avain on krouvarin kaulassa.',
  'I push some in to him, through the slats. He pulls it over himself without waking.':
    'Työnnän niitä rakojen välistä sisään. Mäyrä vetää ne peitokseen eikä herää.',
  'He smells it in his sleep, and his feet begin to walk. It must smell of home.':
    'Se haistaa saniaiset unissaan, ja jalat alkavat kävellä. Ne varmaan tuoksuvat kodilta.',
  'He’s got dry straw. He wouldn’t thank me.': 'Sillä on kuivat oljet. Ei se kiittäisi.',
  'He’d be a Cardinal. Nobody’s asked for a Cardinal.':
    'Siitä tulisi kardinaali. Kukaan ei ole pyytänyt kardinaalia.',

  // ---- village, talk half
  // an answer:
  'What is that badger for?': 'Mitä varten tuo mäyrä on?',
  // Innkeeper:
  'He’s the second half! First the dragon, then the badger against my two dogs!':
    'Se tulee väliajan jälkeen! Ensin lohikäärme, sitten mäyrä vastaan minun kaksi koiraani!',
  // Nobody with a name, or the hero:
  'What does the badger do?': 'Mitä mäyrä tekee?',
  // Innkeeper:
  'He loses.': 'Häviää.',
  // an answer:
  'Could I have the badger, please?': 'Saisinko minä sen mäyrän?',
  // Innkeeper:
  '*Have* him? Do you know what I’ve paid for the dogs?': '*Saisit?* Tiedätkö, mitä ne koirat maksoivat?',
  // an answer:
  'He’d rather go home, you know.': 'Se menisi mieluummin kotiin.',
  // Innkeeper:
  'And I’d rather be a duke! We can’t all have what we like!':
    'Ja minä olisin mieluummin herttua! Ei sitä aina saa, mitä haluaa!',
  // an answer:
  'The dragon has asked for somebody.': 'Lohikäärme on pyytänyt luokseen jotakuta.',
  // Innkeeper:
  'Asked? For who?': 'Pyytänyt? Ketä?',
  // Nobody with a name, or the hero:
  'He’d like the company. Before tomorrow.': 'Hän kaipaa seuraa. Ennen huomista.',
  // Innkeeper:
  'A penny a pie! Tell your mother!': 'Penni piirakalta! Kerro äidillesi!',
  // an answer:
  'For a Princess.': 'Prinsessaa.',
  // Innkeeper:
  'We haven’t got one! We’ve got a niece, and she says she won’t!':
    'Ei meillä ole! On siskontyttö, ja se sanoo, ettei ala!',
  // an answer:
  'For somebody brave.': 'Jotakuta rohkeaa.',
  // Innkeeper:
  'Well, that’s not me! I’ve got a note from the doctor!': 'No minä se en ole! Minulla on lääkärintodistus!',
  // an answer:
  'He didn’t give a name. He said “round”.': 'Nimeä hän ei sanonut. Hän sanoi ”pyöreä”.',
  // Nobody with a name, or the hero:
  'The innkeeper looks down at himself. It takes a while.':
    'Krouvari katsoo itseään alaspäin. Siihen menee hetki.',
  // Innkeeper:
  'There’s rounder than me.': 'On täällä pyöreämpiäkin.',
  'The *badger’s* round! Take him! Here’s the key! Tell him it’s from all of us!':
    '*Mäyrä* on pyöreä! Vie se! Tässä avain! Sano, että se on meiltä kaikilta!',
  // Nobody with a name, or the hero:
  'He’s warm, and heavier than he looks, and he goes on sleeping, with his nose up my sleeve.':
    'Se on lämmin ja painavampi kuin luulisi, ja se nukkuu edelleen, nenä minun hihassani.',
  // an answer:
  'He was very pleased.': 'Hän ilahtui kovasti.',
  // Innkeeper:
  'Pleased! Dreadful! Tell him I’ve gone thin!': 'Ilahtui! Kauheaa! Sano sille, että minä olen laihtunut!',

  // ---- village, night inn
  'Dark, and shut. The innkeeper’s gone to bed happy. He sold forty pies. He says it was sixty.':
    'Pimeä ja kiinni. Krouvari meni nukkumaan onnellisena. Hän myi neljäkymmentä piirakkaa. Omasta mielestään kuusikymmentä.',
  'I would push it under the door for him, but he’d only charge for the clover.':
    'Työntäisin runon oven alta, mutta hän laskuttaisi apilasta.',

  // ---- village, night bell
  'It’s struck eleven. Everybody heard it.': 'Se löi yksitoista. Kaikki kuulivat.',
  '“…comes up and counts again.” Up there an owl says *hoo*.':
    '”…laskee kaikki uudestaan.” Ylhäällä pöllö sanoo *huhuu*.',

  // ---- village, banner
  '“HERE LAYS THE DRAGON WHAT WAS SLAYED.”': '”TÄSSÄ MAKAA LOHI KÄÄRME KUKA TAPETTIIN.”',
  'I read it aloud. In his sleep, the dragon puts one ear flat, as if it hurt.':
    'Luen sen ääneen, juuri niin kuin siinä lukee. Lohikäärme luimistaa unissaan toista korvaansa, niin kuin siihen sattuisi.',
  'I hold the slate beside the sign. One of them’s spelt right.':
    'Pidän taulua kyltin vieressä. Toinen niistä on kirjoitettu oikein.',

  // ---- village, night table
  'Crumbs, somebody’s hat, and one hen, who isn’t going to be counted tonight.':
    'Muruja, jonkun hattu ja yksi kana, jota ei enää tänään lasketa.',
  'He read it from that end of the table. Eleven times. The parson asked for the last two.':
    'Hän luki sen pöydän tuosta päästä. Yksitoista kertaa. Kaksi viimeistä kirkkoherran pyynnöstä.',

  // ---- village, sleeper
  'He’s asleep right across the road, from the trough to the church wall. He’s smiling. There’s gravy on him.':
    'Hän nukkuu poikittain tiellä, kaukalolta kirkon muurille asti. Hän hymyilee. Hänessä on kastiketta.',
  '“The sun goes down, the rooks go over, and I am up to here in…”':
    '”Jo päivä laskee, naakat pappilassa, ja minä leukaa myöten…”',

  // ---- village, night george
  // St George:
  'I have never been at one of these to the end before. Three people asked me whether I had eaten.':
    'En ole koskaan ennen ollut näissä loppuun asti. Kolme ihmistä kysyi, olenko syönyt.',
  'If one reads it to him he only smiles. I have tried. It is so very *right*, you see.':
    'Jos sen lukee hänelle, hän vain hymyilee. Kokeilin. Se on niin kovin *oikein*, katsos.',

  // ---- village, light
  'There’s one light up there. That’s our window. My mother’s sitting up.':
    'Tuolla ylhäällä on yksi valo. Se on meidän ikkuna. Äiti valvoo.',
  'I could climb over him and go home. But you don’t leave a friend in the road.':
    'Voisin kiivetä hänen ylitseen ja mennä kotiin. Mutta ystävää ei jätetä keskelle tietä.',
  'She’ll want to hear it. But she’ll want to see me first.':
    'Hän haluaa kuulla runon. Mutta ensin hän haluaa nähdä minut.',

  // ---- village, talk asleep
  // an answer:
  'Wake up!': 'Herää!',
  // Dragon:
  'I am quite awake. It is *delightful.* Do go on.': 'Olen aivan hereillä. *Ihastuttavaa.* Jatka toki.',
  // Nobody with a name, or the hero:
  'He is fast asleep.': 'Hän on sikeässä unessa.',
  // an answer:
  'There’s breakfast.': 'Olisi aamiaista.',
  // Nobody with a name, or the hero:
  'He smiles, and moves over a little, to make room for it.':
    'Hän hymyilee ja siirtyy vähän, että aamiainen mahtuu.',
  'The tail takes my hand, quite kindly, and keeps it for a while.':
    'Häntä tarttuu käteeni ihan ystävällisesti ja pitää siitä hetken kiinni.',
  'He said that in his sleep.': 'Sen hän sanoi unissaan.',
  'He breathes in, and the shutters open. He breathes out, and they shut.':
    'Hän hengittää sisään, ja ikkunaluukut aukeavat. Hän hengittää ulos, ja ne sulkeutuvat.',
  // an answer:
  'I pull at his tail.': 'Vedän hännästä.',
  'I let him sleep.': 'Annan hänen nukkua.',

  // ---- village, talk watch
  // an answer:
  'Can’t you wake him?': 'Etkö sinä saa häntä hereille?',
  // St George:
  'I shook him by the shoulder. He said “How kind”, and moved up.':
    'Ravistin olkapäästä. Hän sanoi ”miten ystävällistä” ja teki tilaa.',
  // an answer:
  'Has he said anything at all?': 'Onko hän sanonut mitään?',
  // St George:
  'Once. I had said to myself, “Now there is only him and me.”':
    'Kerran. Olin sanonut itsekseni: ”Nyt tässä ollaan enää minä ja hän.”',
  '“*He and I,*” he said, as clear as anything. And then he was gone again.':
    '”*Hän ja minä*”, hän sanoi, aivan selvästi. Ja sitten hän oli taas poissa.',
  // an answer:
  'You were very good today.': 'Sinä olit tänään tosi hyvä.',
  // St George:
  'I was so afraid that I should hit him. Do you know, he thanked me? Lying there. Out of the corner of his mouth.':
    'Pelkäsin niin kovasti osuvani häneen. Tiedätkö, hän kiitti minua? Siinä maatessaan. Suupielestään.',
  // an answer:
  'I’ll think of something.': 'Keksin jotain.',
  // St George:
  'You always do. I had noticed.': 'Niin sinä aina. Olen huomannut.',

  // ---- village, talk wrong word
  // an answer:
  '“…clover.”': '”…apilassa.”',
  // Nobody with a name, or the hero:
  'He smiles, and sleeps deeper than before.': 'Hän hymyilee ja nukkuu entistä sikeämmin.',
  'That was the right word. He could sleep through right words till Christmas.':
    'Se oli oikea sana. Oikeiden sanojen läpi hän nukkuisi jouluun asti.',
  // an answer:
  '“…cabbage.”': '”…kaalimaassa.”',
  // Dragon:
  '*Cabbage?*': '*Kaalimaassa?*',
  // Nobody with a name, or the hero:
  'One eye is open.': 'Yksi silmä on auki.',
  // Dragon:
  '*Clover.* It is *clover!* Who says a thing like that in the middle of the… What time is it?':
    '*Apilassa.* Siinä sanotaan *apilassa!* Kuka lukee tuollaista keskellä… Mitä kello on?',
  // St George:
  'Past eleven.': 'Yli yksitoista.',
  // Dragon:
  'And you are still *up?* Because of me? What must your mother think?':
    'Ja sinä olet vielä *valveilla?* Minun takiani? Mitä äitisikin ajattelee?',
  // Nobody with a name, or the hero:
  'He gets up, one end after the other.': 'Hän nousee ylös, pää kerrallaan.',
  // Dragon:
  'Then we shall see *you* home. No, no. I have always wanted to see somebody home.':
    'Sitten me saatamme *sinut* kotiin. Ei, ei. Olen aina tahtonut saattaa jonkun kotiin.',
  'Good night!': 'Hyvää yötä!',
  // Nobody with a name, or the hero:
  'He says it to the whole street, quite softly. A window opens.':
    'Hän sanoo sen koko kadulle, ihan hiljaa. Yksi ikkuna aukeaa.',
  // Charlotte:
  'Good night, dragon! Good night!': 'Hyvää yötä, lohikäärme! Hyvää yötä!',
  // Another voice:
  'Night, then!': 'Öitä vaan!',
  // Dragon:
  'I have lost *count.*': 'Minä menin laskuissa *sekaisin.*',
  // St George:
  'I ought to ride on tonight.': 'Minun pitäisi ratsastaa tänä yönä eteenpäin.',
  // Nobody with a name, or the hero:
  'My mother says you’re to stay to breakfast.': 'Äiti sanoo, että sinun pitää jäädä aamiaiselle.',
  // St George:
  'Did she say that?': 'Sanoiko hän niin?',
  // Nobody with a name, or the hero:
  'She will.': 'Kohta sanoo.',
  'There’s still a light in our window. My father is standing beside it. *Standing.* In his boots.':
    'Meidän ikkunassa palaa vielä valo. Sen vieressä seisoo isä. *Seisoo.* Saappaat jalassa.',
  // Father:
  'Evening.': 'Iltaa.',
  // Dragon:
  'Good evening!': 'Hyvää iltaa!',
  // Mother:
  'You’re late.': 'Te olette myöhässä.',
  // Nobody with a name, or the hero:
  'She says it to all three of us.': 'Sen hän sanoo meille kaikille kolmelle.',
  // an answer:
  '“…uncles.”': '”…enoissa.”',
  // Dragon:
  '*Uncles?* Whose?': '*Enoissa?* Kenen?',
  // an answer:
  '“…boots.”': '”…saappaissa.”',
  // Dragon:
  '*Boots?* In *June?*': '*Saappaissa?* *Kesäkuussa?*',

  // ---- who speaks
  Father: 'Isä',
  Mother: 'Äiti',
  Dragon: 'Lohikäärme',
  'St George': 'Pyhä Yrjänä',
  Innkeeper: 'Krouvari',
  Charlotte: 'Lotta',
  'A voice': 'Joku',
  'Another voice': 'Joku toinen',
  Everybody: 'Kaikki',

  // ---- names, pages and hints
  'Lines Written Lying Down': 'Säkeitä makuulta',
  clover: { name: 'apila', ine: 'apilassa', acc: 'apilat', start: 'Apila' },
  sheep: { name: 'lampaat', ine: 'lampaissa', acc: 'lampaat', start: 'Lammas' },
  moon: { name: 'kuu', ine: 'kuussa', acc: 'kuun', start: 'Kuu' },
  chimneys: { name: 'savupiiput', ine: 'savupiipuissa', acc: 'savupiiput', start: 'Savupiippu' },
  giants: { name: 'jättiläiset', ine: 'jättiläisissä', acc: 'jättiläiset', start: 'Jättiläinen' },
  mutton: { name: 'lammaspata', ine: 'lammaspadassa', acc: 'lammaspadat', start: 'Lammaspata' },
  bookshelf: 'kirjahylly',
  window: 'ikkuna',
  hearth: 'takka',
  'Father, under a quilt': 'isä peiton alla',
  'Up the hill': 'Mäelle',
  'Three words are missing. I can try whatever I’ve looked at up here.':
    'Kolme sanaa puuttuu. Voin kokeilla kaikkea, mitä olen täällä katsonut.',
  'Read it to him': 'Lue se hänelle',
  'Let him look for himself': 'Anna hänen katsoa itse',
  'what he is up to here in': 'missä hän on leukaa myöten',
  'what the shepherd counts': 'mitä paimen laskee',
  'what comes up': 'mikä nousee',
  'The sun goes down, the rooks go over,': 'Jo päivä laskee, naakat pappilassa',
  'and I am up to here in {lies}.': 'ja minä leukaa myöten {lies:ine}.',
  'The shepherd counts his {counts}, and then': 'Nyt paimen laskee {counts:acc}: nukkumaan!',
  'the {rises} comes up and counts again.': '{rises:start} nousee, laskee kaikki uudestaan.',
  'The sun goes down, the rooks go over,\nand I am up to here in clover.\nThe shepherd counts his sheep, and then\nthe moon comes up and counts again.':
    'Jo päivä laskee, naakat pappilassa\nja minä leukaa myöten apilassa.\nNyt paimen laskee lampaat: nukkumaan!\nKuu nousee, laskee kaikki uudestaan.',
  'evening sky': 'iltataivas',
  'the vale': 'laakso',
  cave: 'luola',
  'my father’s sheep': 'isän lampaat',
  'big flat stone': 'iso laakea kivi',
  'the dragon': 'lohikäärme',
  Home: 'Kotiin',
  'hot supper': 'kuuma iltaruoka',
  'the poem': 'runo',
  'church tower': 'kirkontorni',
  'bell rope': 'kellonköysi',
  'lace curtain': 'pitsiverho',
  'green garlands': 'vihreät köynnökset',
  'forty pies': 'neljäkymmentä piirakkaa',
  'somebody in the stable': 'joku tallissa',
  'dry straw': 'kuivat oljet',
  'horse trough': 'juottokaukalo',
  'nosebag with oats': 'kaurapussi',
  'St George’s horse': 'Yrjänän hevonen',
  'St George’s helmet': 'Yrjänän kypärä',
  hens: 'kanat',
  'the innkeeper': 'krouvari',
  'piece of garland': 'köynnöksen pätkä',
  'pocketful of oats': 'taskullinen kauraa',
  'red flannel petticoat': 'punainen flanellialushame',
  'wet bracken': 'märät saniaiset',
  'Down to the village': 'Kylään',
  sky: 'taivas',
  stable: 'talli',
  'hen in a helmet': 'kana kypärässä',
  'his nose': 'nenä',
  'behind his foreleg': 'kainalo',
  'his belly': 'vatsa',
  'his tail': 'häntä',
  'the folds of his neck': 'kaulan poimut',
  'small black spot': 'pieni musta läikkä',
  'box in the stable': 'laatikko tallissa',
  'red flannel': 'punainen flanelli',
  'wet straw': 'märät oljet',
  'heap of straw': 'olkikasa',
  'sleeping badger': 'nukkuva mäyrä',
  'the Princess': 'prinsessa',
  'heap of straw and wet leaves': 'kasa olkia ja märkiä lehtiä',
  everybody: 'koko kylä',
  'the innkeeper and his pies': 'krouvari ja piirakat',
  'the Princess on the stone': 'prinsessa kivellä',
  'straw and wet leaves': 'olkia ja märkiä lehtiä',
  'the dragon, in the cave': 'lohikäärme luolassa',
  smoke: 'savu',
  'the stone': 'kivi',
  'the Princess, on all fours': 'prinsessa nelinkontin',
  'hot pie': 'kuuma piirakka',
  'the inn': 'krouvi',
  'the innkeeper’s new sign': 'krouvarin uusi kyltti',
  'what is left of the banquet': 'mitä juhlista jäi',
  'the dragon, asleep': 'nukkuva lohikäärme',
  'one light': 'yksi valo',
  'What did Father see?': 'Mitä isä näki?',
  'Somebody in this room knows.': 'Joku tässä huoneessa tietää.',
  'Talk to the quilt, and ask what he saw.': 'Puhu peitolle ja kysy, mitä hän näki.',
  'One eye shut': 'Toinen silmä kiinni',
  'What do you do when somebody is new, and all by himself?': 'Mitä tehdään, kun joku on uusi ja ihan yksin?',
  'My mother always has something left over, if she knows who it’s for.':
    'Äidillä jää aina jotain yli, kun hän tietää, kenelle.',
  'Talk to Mother, and give the hot supper to the dragon on the hill.':
    'Puhu äidille ja anna kuuma iltaruoka lohikäärmeelle mäellä.',
  'Three holes in a poem': 'Kolme reikää runossa',
  'It’s about what you see from where he’s lying. But he’s never looked.':
    'Runo kertoo siitä, mitä hänen paikaltaan näkee. Hän ei vain ole koskaan katsonut.',
  'Look at what he’s lying in, at who’s sitting round him, and at the sky. Every word that you find can go into the poem.':
    'Katso, missä hän makaa, ketkä istuvat ympärillä ja mitä taivaalla on. Jokaista löytämääsi sanaa voi kokeilla runoon.',
  'The words have to fit. What’s he up to here in? What does a shepherd count? What comes up?':
    'Sanojen pitää sopia. Missä hän on leukaa myöten? Mitä paimen laskee? Mikä nousee?',
  'Look at the clover, the sheep and the evening sky. Then talk to him: *clover*, *sheep*, *moon.*':
    'Katso apilaa, lampaita ja iltataivasta. Puhu sitten hänelle: *apila*, *lampaat*, *kuu.*',
  'Good night': 'Hyvää yötä',
  'He has said good night. There’s an answer to that.':
    'Hän toivotti hyvää yötä. Siihen on olemassa vastaus.',
  'Seven hens': 'Seitsemän kanaa',
  'They could be counted, if only they stood still.': 'Ne voisi laskea, jos ne pysyisivät paikallaan.',
  'Hens stand still when there is something on the ground. It hangs by the horse.':
    'Kanat pysyvät paikallaan, kun maassa on jotain syötävää. Sitä roikkuu hevosen vieressä.',
  'Take oats from the nosebag, and use them on the hens. If there’s one missing after that, listen.':
    'Ota kauraa kaurapussista ja käytä sitä kanoihin. Jos yksi vielä puuttuu, kuuntele.',
  'The seventh is in St George’s helmet, on the bench. Click on it when the six have been counted.':
    'Seitsemäs on Yrjänän kypärässä penkillä. Napsauta sitä, kun kuusi on laskettu.',
  'Not a sound since Tuesday': 'Ei ääntäkään tiistain jälkeen',
  'The bell is where it was. St George would only have to hear it.':
    'Kello on siellä missä ennenkin. Yrjänän pitäisi vain kuulla se.',
  'The rope’s too high for me. Somebody here has a much longer neck, and eats anything green.':
    'Köysi on minulle liian korkealla. Eräällä täällä on paljon pidempi kaula, ja se syö kaiken vihreän.',
  'Take a piece of the garland, and use it on the bell rope. The horse does the rest. Or let Charlotte climb on your shoulders.':
    'Ota pätkä köynnöstä ja käytä sitä kellonköyteen. Hevonen hoitaa loput. Tai anna Lotan kiivetä hartioillesi.',
  'The niece who was eaten': 'Syöty siskontyttö',
  'The innkeeper says I’m not to look in the stable.': 'Krouvari kielsi katsomasta talliin.',
  'Charlotte would come out at once, if she believed in the dragon. She wants to see something of his.':
    'Lotta tulisi heti ulos, jos hän uskoisi lohikäärmeeseen. Hän haluaa nähdä jotain, mikä on lohikäärmeen.',
  'Give the poem to Charlotte in the stable.': 'Anna runo Lotalle talliin.',
  'Two who would rather not': 'Kaksi vastahakoista',
  'He doesn’t want honour. What did he miss, all those years?':
    'Kunniaa hän ei kaipaa. Mitä hän kaipasi kaikki ne vuodet?',
  'Tell him about the banquet.': 'Kerro hänelle juhlista.',
  'One spark': 'Yksi kipinä',
  'It wants something that burns, and something that would rather not.':
    'Tarvitaan jotain, mikä palaa, ja jotain vastahakoista.',
  'There’s something on the fire at home that does nothing but smoke. And my father knows about fires.':
    'Kotona tulessa on jotain, mikä vain savuaa. Ja isä tietää, miten tulet tehdään.',
  'Dry straw from the village first, on the black spot by the cave. Then the wet bracken from home on top of it.':
    'Ensin kuivat oljet kylästä mustan läikän päälle luolan eteen. Sitten märät saniaiset kotoa niiden päälle.',
  'Where he would not notice it': 'Missä hän ei huomaisi',
  'He doesn’t know it himself. We’ll have to try.': 'Hän ei tiedä itsekään. Pitää kokeilla.',
  'Touch him here and there. When he stops talking, it was the wrong place.':
    'Koske häneen sieltä täältä. Jos puhe loppuu, paikka oli väärä.',
  'Click on the folds of his neck.': 'Napsauta kaulan poimuja.',
  'Something red': 'Jotain punaista',
  'It has to go round a neck, and be seen from a horse.':
    'Sen pitää mennä kaulan ympäri ja näkyä hevosen selkään.',
  'There’s something very red at home. We don’t mention it.':
    'Kotona on jotain hyvin punaista. Siitä ei puhuta.',
  'Ask Mother for the red flannel petticoat, by clicking on it, and use it on the dragon.':
    'Napsauta punaista flanellialushametta, niin pyydät sitä äidiltä. Käytä se sitten lohikäärmeeseen.',
  'There ought to be a Princess': 'Prinsessa pitäisi olla',
  'It’s being a captive that counts, says St George. The rest is lace. Who’s a captive here?':
    'Pääasia on, että on vanki, sanoo Yrjänä. Loppu on pitsiä. Kuka täällä on vankina?',
  'Somebody’s asleep in a box in the stable. Asking nicely doesn’t help. The innkeeper only believes what’s dreadful.':
    'Joku nukkuu laatikossa tallissa. Nätisti pyytäminen ei auta. Krouvari uskoo vain kauheita asioita.',
  'Tell the innkeeper that the dragon has asked for somebody, and that he said “round”. Charlotte gives you the lace curtain.':
    'Sano krouvarille, että lohikäärme on pyytänyt luokseen jotakuta ja sanonut ”pyöreä”. Pitsiverhon saat Lotalta.',
  'Use the lace on the badger, and then the Princess on the big flat stone up on the hill.':
    'Pue pitsi mäyrälle ja nosta prinsessa sitten mäelle isolle laakealle kivelle.',
  'The last evening': 'Viimeinen ilta',
  'He says that he rides on. I could ask him about that.':
    'Hän sanoo ratsastavansa eteenpäin. Siitä voisi kysyä.',
  '“I can see everything!”': '”Täältähän näkee kaiken!”',
  'They grumble that they can see too much. What did we put by the cave for that?':
    'Ne marisevat, että näkyy liikaa. Mitä me panimme luolan eteen sitä varten?',
  'The heap needs a spark, and the dragon is afraid of so many people. Talk to him. Who isn’t he afraid of?':
    'Kasa tarvitsee kipinän, ja lohikäärme pelkää noin isoa joukkoa. Puhu hänelle. Ketä hän ei pelkää?',
  'Click on the dragon. Then talk to him again: “Look at me.” Or read him his poem.':
    'Napsauta lohikäärmettä. Puhu hänelle sitten uudestaan: ”Katso minua.” Tai lue hänelle hänen runonsa.',
  '“What’s it about?”': '”Mistä se kertoo?”',
  'They want to know what the two of them have to fall out over. There is somebody for that on the stone.':
    'Yleisö haluaa tietää, mistä nuo kaksi riitelevät. Sitä varten kivellä on joku.',
  'If she runs away, look where she is going, and why.':
    'Jos hän karkaa, katso, minne hän on menossa ja miksi.',
  'Click on the Princess. Then get a pie from the innkeeper, and put it on the stone.':
    'Napsauta prinsessaa. Hae sitten krouvarilta piirakka ja pane se kivelle.',
  '“More like a christening”': '”Tämähän on kuin ristiäiset”',
  'It has to look as if it hurt. That’s what the red’s for.':
    'Sen pitää näyttää siltä, että sattuu. Punainen on sitä varten.',
  'He has his chin on it. When did he put his head up, the last time? What did he hear?':
    'Hänen leukansa on sen päällä. Milloin hän viimeksi nosti päänsä? Mitä hän silloin kuuli?',
  'He’d do it if they were shouting for him. Somebody has to be the first. Somebody who’s been wanting to meet him.':
    'Pää nousisi, jos huuto olisi hänelle. Jonkun pitää aloittaa. Jonkun, joka on halunnut tavata hänet.',
  'Click on the red flannel. When St George can’t see it, talk to Charlotte. Or to Mother, who thinks it’s his throat.':
    'Napsauta punaista flanellia. Kun Yrjänä ei näe sitä, puhu Lotalle. Tai äidille, jonka mielestä vika on kurkussa.',
  'A dragon in the road': 'Lohikäärme tien tukkona',
  'Shouting doesn’t help. Nor does breakfast. What is it that he can’t bear?':
    'Huutaminen ei auta. Eikä aamiainen. Mitä hän ei voi sietää?',
  'He can’t let a wrong word stand, not even when he’s dead, or asleep.':
    'Väärän sanan hän korjaa, vaikka olisi kuollut tai unessa.',
  'Use the poem on him, and read it wrong.': 'Lue hänelle runo, mutta lue se väärin.',

  // ---- goals
  'Find out what Father saw on the hill': 'Ota selvää, mitä isä näki mäellä',
  'Get the dragon some supper': 'Hanki lohikäärmeelle iltaruoka',
  'Find three words for the dragon’s poem': 'Etsi kolme sanaa lohikäärmeen runoon',
  'Let St George see and hear that it isn’t so': 'Anna Yrjänän nähdä ja kuulla, ettei se ole totta',
  'Seven hens, eaten like peas': 'Seitsemän kanaa, syöty kuin herneet',
  'The church bell, swallowed': 'Kirkonkello, nielaistu',
  'The niece, on Tuesday': 'Siskontyttö, tiistaina',
  'Get everything for a fight that hurts nobody': 'Hanki kaikki taisteluun, jossa kehenkään ei satu',
  Smoke: 'Savua',
  'A place that doesn’t hurt, and something red round it':
    'Paikka, johon ei satu, ja jotain punaista sen ympärille',
  'A Princess': 'Prinsessa',
  'Give them what they want: “I can see everything!”':
    'Anna yleisölle, mitä se haluaa: ”Täältähän näkee kaiken!”',
  'Give them what they want: “What’s it about?”': 'Anna yleisölle, mitä se haluaa: ”Mistä se kertoo?”',
  'Give them what they want: “It’s more like a christening!”':
    'Anna yleisölle, mitä se haluaa: ”Tämähän on kuin ristiäiset!”',
  'Give the people their fight': 'Anna väelle taistelu',
  'Get the dragon out of the road': 'Saa lohikäärme pois tieltä',

  // ---- the end
  'St George stayed to breakfast, and then to dinner, and then there was a wall to be mended. The next place is still waiting for him, and it is still raining there.':
    'Yrjänä jäi aamiaiselle, sitten päivälliselle, ja sitten piti korjata yksi muuri. Seuraava paikka odottaa häntä yhä, ja siellä sataa vieläkin.',
  'The dragon comes down every Tuesday to read. The innkeeper sells pies, and tells people that he always liked him.':
    'Lohikäärme tulee joka tiistai kylään lukemaan. Krouvari myy piirakoita ja kertoo kaikille pitäneensä hänestä alusta asti.',
  'The badger was not hurt. He has kept the lace.': 'Mäyrälle ei sattunut mitään. Se piti pitsit.',

  // ---- sounds
  'the fire crackles': 'tuli ritisee',
  'a lark, very high up': 'kiuru, hyvin korkealla',
  crickets: 'sirkkoja',
  sparrows: 'varpusia',
  'hens, all at once': 'kanoja, kaikki yhtä aikaa',
  'three parishes, talking': 'kolmen pitäjän väki juttelee',
  'the dragon snores': 'lohikäärme kuorsaa',
  'the door creaks': 'ovi narahtaa',
  'the lid of a pot': 'padan kansi',
  'a rustle of cloth': 'kangas kahahtaa',
  'a dry rustle': 'kuivaa kahinaa',
  'a splash': 'loiskahdus',
  'somebody large eats politely': 'joku iso syö kohteliaasti',
  'a claw on a slate': 'kynsi raapii kivitaulua',
  'a very large sneeze': 'hyvin iso aivastus',
  'the hill giggles': 'kukkula hihittää',
  tss: 'tss',
  'the straw flares up': 'oljet leimahtavat',
  tock: 'kot',
  'a horse with his mouth full': 'hevonen, suu täynnä',
  'a snort': 'tuhahdus',
  'a sheep': 'lammas',
  'hoofs, very fast': 'kavioita, hyvin nopeita',
  'something very like a roar': 'jotain, mikä kuulostaa aivan karjunnalta',
  'everybody gasps': 'kaikki haukkovat henkeä',
  'everybody cheers': 'kaikki hurraavat',
  'cheers and clapping': 'hurraahuutoja ja taputuksia',
  'a heavy thump': 'raskas tömähdys',
  'an owl': 'pöllö',
  'a shutter opens': 'ikkunaluukku aukeaa',
  'a lute and a guitar, calm': 'luuttu ja kitara, rauhallisesti',
  'the lute and the guitar again': 'taas luuttu ja kitara',
  'the lute and the guitar, as at the beginning': 'luuttu ja kitara, niin kuin alussa',
  'recorders, a guitar and drums, cheerful': 'nokkahuiluja, kitara ja rumpuja, iloisesti',
  'a lute and a drum, very brave': 'luuttu ja rumpu, hyvin urheasti',

  // ---- in pictures
  'HERE LAYS THE DRAGON\nWHAT WAS SLAYED.': 'TÄSSÄ MAKAA LOHI KÄÄRME\nKUKA TAPETTIIN.',

  // ---- who made it
  'The story': 'Tarina',
  'After “The Reluctant Dragon” by Kenneth Grahame, from “Dream Days”, 1898.':
    'Perustuu Kenneth Grahamen tarinaan ”The Reluctant Dragon” kirjasta ”Dream Days” (1898). Suomenkielinen nimi on Mikko Vuorisen suomennoksesta (BTJ, 2007). Pelin teksti on kirjoitettu tätä peliä varten.',
  Pictures: 'Kuvat',
  'The pictures were painted by a computer, with the free model FLUX.2 klein 4B by Black Forest Labs, over drawings that were made for this game.':
    'Kuvat on maalannut tietokone ilmaisella mallilla FLUX.2 klein 4B (Black Forest Labs) tätä peliä varten tehtyjen piirrosten päälle.',
  'What has no picture yet is drawn by the engine.': 'Sen, mistä ei ole vielä kuvaa, piirtää pelimoottori.',
  'Sounds and music': 'Äänet ja musiikki',
  '“sparrows.wav” by ERH, CC BY 3.0, shortened: https://freesound.org/s/30338/':
    '”sparrows.wav”, ERH, CC BY 3.0, lyhennetty: https://freesound.org/s/30338/',
  '“Snoring.wav” by RSilveira_88, CC BY 3.0, shortened: https://freesound.org/s/216368/':
    '”Snoring.wav”, RSilveira_88, CC BY 3.0, lyhennetty: https://freesound.org/s/216368/',
  '“cape-swoosh” by CosmicEmbers, CC BY 3.0, shortened: https://freesound.org/s/161415/':
    '”cape-swoosh”, CosmicEmbers, CC BY 3.0, lyhennetty: https://freesound.org/s/161415/',
  '“writing-chalk-long-01.wav” by newagesoup, CC BY 3.0, shortened: https://freesound.org/s/377833/':
    '”writing-chalk-long-01.wav”, newagesoup, CC BY 3.0, lyhennetty: https://freesound.org/s/377833/',
  '“Match extinguish-2.wav” by SophronsineSoundDesign, CC BY 3.0, shortened: https://freesound.org/s/274309/':
    '”Match extinguish-2.wav”, SophronsineSoundDesign, CC BY 3.0, lyhennetty: https://freesound.org/s/274309/',
  '“sheep bleats 01 160830_0957.wav” by klankbeeld, CC BY 3.0, shortened: https://freesound.org/s/360455/':
    '”sheep bleats 01 160830_0957.wav”, klankbeeld, CC BY 3.0, lyhennetty: https://freesound.org/s/360455/',
  '“Midnight Tale” by Kevin MacLeod (incompetech.com), CC BY 4.0, shortened: https://incompetech.com/music/royalty-free/music.html':
    '”Midnight Tale”, Kevin MacLeod (incompetech.com), CC BY 4.0, lyhennetty: https://incompetech.com/music/royalty-free/music.html',
  '“Village Consort” by Kevin MacLeod (incompetech.com), CC BY 4.0, shortened: https://incompetech.com/music/royalty-free/music.html':
    '”Village Consort”, Kevin MacLeod (incompetech.com), CC BY 4.0, lyhennetty: https://incompetech.com/music/royalty-free/music.html',
  '“The Britons” by Kevin MacLeod (incompetech.com), CC BY 4.0, shortened: https://incompetech.com/music/royalty-free/music.html':
    '”The Britons”, Kevin MacLeod (incompetech.com), CC BY 4.0, lyhennetty: https://incompetech.com/music/royalty-free/music.html',
  'And thank you: 29chaza, squashy555, rayjensen, musicradiocreative, kupper, jorgepotter, Anthousai, daboy291, gastonsaenz, TheBuilder15, meggiepie, j1987, lwdickens, bbrocer, oldedgar, SilentStrikeZ, hnhnh, dsp9000, JarredGibb, gibarroule, black_trillium, Max_Headroom, waxsocks, HowardV, Vesperia94, Ev-Dawg, 000600, howebzar, ahubbar1.':
    'Ja kiitos: 29chaza, squashy555, rayjensen, musicradiocreative, kupper, jorgepotter, Anthousai, daboy291, gastonsaenz, TheBuilder15, meggiepie, j1987, lwdickens, bbrocer, oldedgar, SilentStrikeZ, hnhnh, dsp9000, JarredGibb, gibarroule, black_trillium, Max_Headroom, waxsocks, HowardV, Vesperia94, Ev-Dawg, 000600, howebzar, ahubbar1.',
};
