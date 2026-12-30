/* Marrowdeep encounters, the second time: what strangers say about what he did, and what became of six of them. Words and pay only, js/encounters.js reads it. Loads after every other file that holds meetings.

   again(id, texts, more)   the 32 meetings of the first eight areas. texts by his last answer: { index: text, or [it worked, it did not], any: whoever has no text of his own, and saves from before anybody wrote it down }.
                            A sequel is said on every later visit until he answers something else, so none of them may speak of yesterday.
     more = [last answers it needs, label, o, sequel, worked]   an answer that is only there after certain others. It goes to the END of the list, so that nobody's index moves. o as for pick()
   MD.DATA.story = {
     keys     the keys of save.met that outlive a burial and a shovel, all of them with @. Anything else with an @ is thrown out on loading
     marks    { meeting: { index: [keys if it worked, keys if not] } }: what an outcome leaves behind, on top of what it says itself (also '#' keys). Kept here so that the old meetings stay as they are
     told     { meeting: [[key or keys, the first time, afterwards], ...] }: the first line whose keys are all there is said in place of the meeting's own. Without a third entry only the first time
     credit   what an old save says plainly, and nothing it does not }
   The knight who has found work is in js/again.js. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.encounters;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const again = (id, texts, more) => {
    const e = D[id]; e.again = texts; if (!more) return; const [did, label, o, sequel, won] = more;
    texts[e.choices.push(pick(label, Object.assign({ need: Object.assign({ did }, won == null ? null : { won }) }, o))) - 1] = sequel;
  };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 40, text, idle, choices }, o); };

  /* ==================== 0 Potter's Field ==================== */
  again('unclaimed', {
    1: 'The unclaimed. Every ticket has a potato stamped on it by now. One of them has had his framed.',
    0: 'The unclaimed. The one you claimed is back in the queue. It was not what he had pictured, he says.',
    2: 'The unclaimed. They have brought chairs, and a sign that says OPEN. They look at you while they hang it up.',
    any: 'The unclaimed have kept your place at the front. The queue has got longer behind it.' });
  again('widow', {
    0: 'The widow is back at the wrong grave. She did try the right one, she says. He never listened there either.',
    1: 'The widow has brought two handkerchiefs. One of them has your name on it. She has embroidered it.',
    2: ['The widow has fresh flowers. She picks them herself now, she says, in the same place as you.', 'The widow, at the wrong grave, with one hand over her purse. She has been asking around about your flowers.'],
    any: 'The widow is still at the wrong grave. The man in it has started to like the company.' },
  [[0], 'Ask what the man in it says', { win: ['Nothing, for eleven years. Then, very quietly, “more to the left”. You pass it on.', { marrow: 3, xp: 3 }] },
    'The widow is weeping two feet further to the left. From below comes a small, contented sigh.']);
  again('bellgrave', {
    1: 'The little brass bell. It rings twice when it hears your step, which is your name in bell.',
    0: ['A new bell, on a new string. The banker has told his friends, and now everybody wants one.', 'A little brass bell is ringing. Somebody has put a sign next to it: HE MEANS IT THIS TIME.'],
    2: 'There is a new bell, on a much thicker string. It rings, and something in your pocket rings back.',
    any: 'The little brass bell again. It has learned a second note, and is very pleased with both.' },
  [[1], 'Dig where it said', { odds: 60, help: ['luck', 20],
    win: ['Four jars of teeth and one of coins. You take the coins. The bell rings once, which means “fair”.', { gold: 12 }],
    lose: ['It has moved them. It has met people before.', { xp: 4 }] },
    ['The bell is ringing. It has new savings, it says, and you are not to ask.', 'The bell is ringing. It says that the savings have moved again, and that it is not going to tell you twice.']]);
  again('shed', {
    1: 'The Sexton’s shed. He has started a new diary. The first page says SOMEBODY HAS BEEN READING THIS.',
    0: ['The Sexton’s shed. There is another good spade on the hook, with a note on it: THIS IS THE LAST ONE.', 'The Sexton’s shed. The apprentice has been buried behind it, quite well. He did it himself.'],
    2: 'The Sexton’s shed. Maud has left a note of her own. It says THAT WAS NOT ME, and under that BUT I AGREE.',
    any: 'The Sexton’s shed. The sign now says BACK SOONER.' },
  [[0], 'Put the good spade back', { win: ['You hang it next to the other one. They lean together a little. The shed feels lighter, and so do you.', { heal: 10, xp: 4 }] },
    'The Sexton’s shed. Both good spades are on their hooks. A third one has turned up by itself.', 1]);

  /* ==================== 1 Root Cellar ==================== */
  again('tea', {
    2: 'The root witch has two cups out. “You’ll be thirsty by now,” she says. She has been keeping count.',
    0: ['The root witch pours before you have sat down. “Without, wasn’t it,” she says. She does not say without what.', 'The root witch is pouring tea. “No postman this time,” she says. The way she says it, you think of the milkman.'],
    1: ['The root witch has kept the colour you gave her. There are two cups, and she watches your hands the whole time.', 'The root witch is pouring tea. She swaps the cups herself, three times, to save you the trouble.'],
    any: 'The root witch again. The same two cups. One of them has been washed.' });
  again('jam', {
    2: 'The shelf of jam. Every label is straight, and yours has been moved to the front. It says BEST BEFORE SOON.',
    0: ['The shelf of jam. There is a new jar with your name on it. It is smaller. There was less to work with.', 'The shelf of jam. There is a new jar of you. This batch, it says, has been BOILED FOR LONGER.'],
    1: 'The shelf of jam. Where Gerald was there is another Gerald. The lid has a small lock on it.',
    any: 'The shelf of jam again. Your jar has been dusted. The others have not.' });
  again('turnip', {
    1: 'The prize turnip is bigger. It has won another ribbon, and has left room on its front for a third.',
    0: ['There is a new turnip in the hole, with a ribbon of its own. It is the first one’s brother, and it is holding on.', 'The prize turnip has filled out. It says nothing, but it has its sleeves rolled up.'],
    2: ['The turnip has a new ribbon. It says BEST IN SHOW, and under that, in smaller letters, WITNESSED.', 'The turnip has its ribbon on a chain now. There is a new judge. He is standing where he can see you.'],
    any: 'The prize turnip, a size larger. It still knows.' },
  [[1], 'Ask it how it does it', { win: ['It tells you. It takes a while, and it is mostly about lying still in the dark. You take notes.', { xp: 5, marrow: 3 }] },
    'The prize turnip nods when you come in. It has not met many people who understand lying still.']);
  again('hive', {
    1: 'The man full of bees has put out a second spoon. “They ask after you,” he says.',
    0: ['The man full of bees looks at your sleeve, which has never been quite clean, and moves his ribs apart a little.', 'The man full of bees. They have posted two of them on the door since you reached in.'],
    2: 'The man is not quite as full of bees as he was. He looks you over, in case any of them want to come home.',
    any: 'The man full of bees again. He has had a door fitted. It is a small door.' });

  /* ==================== 2 Drowned Cisterns ==================== */
  again('angler', {
    1: 'The old man is at his grate. He holds the lantern out to you without looking round. It has become your lantern.',
    0: ['The old man is fishing through his grate. He has the first boot you caught on a shelf, labelled BEGINNER.', 'The old man is fishing through his grate. “It asks about you,” he says, and nods at the line.'],
    2: 'The old man looks you up and down. “You’ve kept your weight,” he says, and goes to find the big hook.',
    any: 'The old man is still at his grate. “They were biting yesterday,” he says, and shows you where again.' },
  [[1], 'Ask what he is fishing for', { win: ['“My hat,” he says. He is wearing it. You both look at the water for a while longer.', { heal: 8, xp: 4, marrow: 2 }] },
    'The old man is still after his hat. He has put a second one on over the first, so as to have one to lose.']);
  again('bath', {
    0: 'The drowned woman is in the bath. “It’s you,” she says, pleased. “It has gone warm again. It must be the company.”',
    1: 'The drowned woman is in the bath. She has one foot on the plug, and keeps it there while you talk.',
    2: ['The drowned woman has moved up to make room. There is a second towel. It is also wet.', 'The drowned woman is in the bath. “They’ve gone,” she says, about the knees. The water does not look as if they have.'],
    any: 'The same bath, the same woman. The water is as cold as it was, and she would like it colder.' });
  again('bottle', {
    0: 'Another bottle from you. This note says YOU ATE THE STEW, DIDN’T YOU. There is a better map on the back.',
    1: ['Another bottle, in your handwriting. There are four of these, the note says, and you are not to have them all at once.', 'Another bottle, in your handwriting. This one says INK on it, in ink. You are not sure whether to believe yourself.'],
    2: 'Another bottle, your handwriting, the Wednesday after next. “Stop writing,” it begins. “It all gets through.”',
    any: 'Another bottle for you, from you. The date is the Tuesday after that one.' });
  again('valve', {
    1: 'The wheel on the pipe. More of the sign has been found. It now says DO NOT WORRY.',
    0: ['The wheel on the pipe has been put back, a little tighter. The sign says DO NOT, and has a drawing of you on it.', 'The wheel on the pipe. The sign is complete now. It says DO NOT, and then your name.'],
    2: 'The wheel on the pipe is as tight as you left it. There is a card on it, slightly damp, that says THANK YOU.',
    any: 'The wheel on the pipe. The sign still says DO NOT. Somebody has polished the wheel.' },
  [[1], 'Look for the rest of the sign', { win: ['It is behind the pipe. It says ABOUT THE SPIKES, and there is a drawing of where they are.', { map: 1, xp: 3 }] },
    'The wheel on the pipe. Under DO NOT WORRY ABOUT THE SPIKES somebody has written YET.']);

  /* ==================== 3 The Kilns ==================== */
  again('potter', {
    2: 'The potter has a new face on the shelf, of nobody. “Your friend sat for me,” she says. “He kept very still.”',
    0: 'The potter has your cast on the wall, among the good ones. Somebody has asked about it, she says. Twice.',
    1: 'The potter sold your face to a nice family. She looks at what you have there now, and reaches for a smaller tool.',
    any: 'The potter again, still one face short. She holds up a thumb and measures you behind it.' },
  [[1], 'Buy your face back', { cost: { gold: 20 }, win: ['She had made a copy. She will not say which one this is. It fits better than the old one did.', { buff: ['A face again', 'mask', 6, [['critChance', 'add', 6], ['goldGain', 'inc', 25]]] }] },
    'The potter checks your face for cracks, and turns it a little to the left. “There,” she says. “It had slipped.”']);
  again('kiln', {
    2: 'The kiln is open again. “We got off on the wrong foot,” it says. It is using its indoor voice.',
    0: 'The kiln stands open. “You again,” it says, warmly. “I remember you as softer.”',
    1: ['The kiln stands open, licking its lips. It has been telling people that it makes crowns.', 'The kiln stands open. Your small sad bowl is on top of it. It has kept it. It is rather proud.'],
    any: 'The kiln stands open. “In or out,” it says. “You are letting the warm go.”' });
  again('smith', {
    1: 'The dead smith nods at the bellows. You are two days late, he says, and he has put it in the book.',
    0: 'The dead smith holds out his hand for your weapon before he says good evening. He has thought of a tenth thing.',
    2: ['The dead smith is back at the anvil. He had a day off, he says, and did not know what to do with it.', 'The dead smith is at the anvil. There is a rumour going round about the roof, he says, and he knows who started it.'],
    any: 'The dead smith is still on the late shift. He has got to the end of the iron, and has started again at the beginning.' },
  [[1], 'Ask about the two days', { win: ['He pays you for them as well. He does not know how it works either, he says. Nobody ever comes back.', { gold: 5, xp: 3, marrow: 2 }] },
    'The dead smith has you down as permanent staff. He shows you your hook. There is an apron on it.']);
  again('ash', {
    1: 'The heap of ash has been given a little stone. It says HERE LIES MISC. There is room underneath.',
    0: ['The heap of ash is neatly labelled MISC, and under that, in the same hand, COUNTED.', 'The heap of ash, neatly labelled MISC. It is one eyeful smaller than it was.'],
    2: 'The heap of ash is a pinch smaller than it was. You find that you still know a lot about boats.',
    any: 'The heap of ash again. The label now says MISC, OTHER.' },
  [[1], 'Add a second line', { win: ['You put MUCH MISSED. The heap settles, the way people do when they finally get a chair.', { ward: 12, xp: 4 }] },
    'The heap of ash has its stone, and its two lines. Somebody has left flowers. They are labelled FLOWERS, MISC.']);

  /* ==================== 4 Rimevault ==================== */
  again('iceguest', {
    1: 'The frozen guest has a new glass and a new toast, and has got as far as “And to”. His eyes are on you.',
    0: ['The frozen guest is halfway through a toast again. He went back for his coat. It was a cold coat.', 'A party guest, frozen halfway through a toast. It is a different one. He has seen what happens to the others.'],
    2: 'The frozen guest has a full glass again. His eyes follow your hands, and not the bottle.',
    any: 'The frozen guest again. He has got one word further into the toast.' },
  [[1], 'Say “and to you”', { win: ['That was the word. He has waited for it since the soup. One small drop falls off the end of his nose.', { heal: 12, xp: 4 }] },
    'The frozen guest has his glass raised to you. It is raised to everybody, but you feel that he means it.']);
  again('snowman', {
    0: 'The snowman again. It is wearing your scarf. It has made one for you, out of somebody.',
    1: ['The snowman has got itself new coal. It is facing you, and has been since before you came in.', 'The snowman is closer to the door than it was. It has your lunch box. It has washed it.'],
    2: ['The snowman has built itself a new head. It wears it back to front, so as to see you coming.', 'The snowman has put itself back together, in a thinner layer. You can hear the other one breathing in there.'],
    any: 'The snowman again. It was facing the other way when you came in. It was also in another room.' },
  [[0], 'Ask for the scarf back', { win: ['It hands it over. It has no arms, so you try not to look at how. It is a very cold scarf.', { ward: 12, xp: 3 }] },
    'The snowman, without a scarf. It has grown arms, so as to be able to fold them.']);
  again('dance', {
    1: 'The frozen lady is just coming up out of her curtsey. She has been at it ever since. She holds out her hand.',
    0: ['The frozen lady holds out her hand. She has one shoe on. You remember where the other one went.', 'The frozen lady holds out her hand. The pillar has been moved back a little, to give you more of a chance.'],
    2: ['The frozen lady holds out her hand, and drips. “Not in front of the band,” she says.', 'The frozen lady holds out her hand to somebody just behind you. There is nobody just behind you.'],
    any: 'The frozen lady again. The band has come round to the good part once more. It is the only part they have left.' });
  again('icewindow', {
    0: ['The face under the ice has been waiting for you. It is mouthing already. It has thought of some more directions.', 'The face under the ice looks at your boots, and nods. Then it starts again from the beginning.'],
    1: ['There is another face under the ice. He has taken over from the last one, he mouths, and would you mind the ice.', 'There is another face under the ice. It is mouthing what the last one did, only much more slowly.'],
    2: 'The face under the ice has its cards ready. It fans them out, so that you can see that there is a ten.',
    any: 'The face under the ice again. It is still on the same sentence.' },
  [[2], 'Skate it again, backwards', { odds: 50, help: ['finesse', 30],
    win: ['He goes through all of his cards, and holds up the ten. He holds it upside down, but a ten is a ten.', { xp: 4, buff: ['A ten', 'speed', 4, [['moveSpeed', 'inc', 25], ['dodge', 'add', 4]]] }],
    lose: ['A two. You can see that it hurts him as well.', { hurt: 5, xp: 3 }] },
    ['The face under the ice has the ten up before you have your boots on. You cannot top that. It would like to see you try.', 'The face under the ice has put the two at the back of the cards, out of kindness.']]);

  /* ==================== 5 Gilded Reliquary ==================== */
  again('pardoner', {
    2: 'The pardoner has the other half of your bookmark on a string round his neck. “Anything else?” he says. “Take your time.”',
    0: 'The pardoner looks you up in his book. The swearing has lapsed, he says, and there has been another goat.',
    1: 'The pardoner shakes his head at you. You were entirely forgiven, he says. He would like to know what you did with it.',
    any: 'The pardoner again. He has bought bigger scales, and says that it is nothing personal.' },
  [[0, 1], 'Ask for your money back', { odds: 45, help: ['wit', 30],
    win: ['He finds the clause, and pays. You are the only man in the book with a credit.', { gold: 13 }],
    lose: ['“Greed,” he says, and weighs it, and adds it on.', { xp: 3, curse: ['A little greed', 'scales', 2, [['goldGain', 'inc', -15]]] }] },
    ['The pardoner used to have a sign that said SATISFACTION GUARANTEED. There is still a nail where it was.', 'The pardoner has a page in his book for you now. It is headed GREED, and it has room.']]);
  again('finger', {
    1: 'The finger of Saint Odo crooks a little when you come in. Among fingers that is practically a hug.',
    0: ['The finger of Saint Odo is pointing at something behind you. It is trying not to look pleased with itself.', 'The finger of Saint Odo is pointing at something behind you. You have been here before, and so have they.'],
    2: 'The finger of Saint Odo is out of its box before you get there. It has been working on its grip.',
    any: 'The finger of Saint Odo again. It is still pointing at something behind you. It has been very patient about it.' },
  [[1], 'Ask it the way', { win: ['It turns round in its box and points, with great certainty, at the floor. It was right about the spikes, too.', { map: 1, xp: 2 }] },
    'The finger of Saint Odo is already pointing at the stairs. It does not intend to be asked twice.']);
  again('booth', {
    2: 'The confession box. “Ah,” says the voice. “The weather. It rained on my sister, you know. I hope you are sorry.”',
    0: 'The confession box. He has had your confession bound, with the drawings. He asks whether there is a second volume.',
    1: ['The confession box. There is a queue on the wrong side of it. They have heard that you are very understanding.', 'The confession box. There is a cushion on the priest’s side now, and it is under the priest.'],
    any: 'The confession box again. The sighing starts before you have come round the corner.' });
  again('plate', {
    1: 'The collection plate hangs in the air. Nobody is standing next to it, and nobody nods to you.',
    0: ['The collection plate hangs in the air, and comes over by itself. Somewhere a choir breathes in.', 'The collection plate rattles. It remembers the amount. It has told the others.'],
    2: ['The collection plate hangs in the air. There is one button in it, by itself, on a small velvet cushion.', 'The collection plate hangs in the air, on a chain. The sidesmen wave. They have not had one like you since.'],
    any: 'The collection plate again. It rattles before you have reached for anything.' });

  /* ==================== 6 Weeping Hollow ==================== */
  again('mouth', {
    2: 'The mouth in the wall has told everybody. The corridor goes quiet when you come in, and then it giggles.',
    0: ['The mouth in the wall has another secret. It is also about the king, and the spoon has got bigger.', 'The mouth in the wall has another secret. The last one was a misunderstanding, it says, and picks its teeth.'],
    1: 'The mouth in the wall opens as soon as it smells you. It has kept you a place. The place is on the tongue.',
    any: 'The mouth in the wall again. It says it has a secret. It has had time to finish eating.' },
  [[2], 'Ask it to keep the next one', { win: ['“What next one?” it says, and you have both said too much. It gives you something to forget about it.', { xp: 4, marrow: 5 }] },
    'The mouth in the wall presses its lips together when it sees you, and winks. It should not be able to wink.']);
  again('heart', {
    0: 'The heart slows down before you have touched it. You slow down as well. It is getting to be a habit.',
    1: ['The heart has moved closer to the ceiling. Several rooms away, somebody locks a door.', 'The heart speeds up when it sees you, and so does the room. It has been practising the squeeze.'],
    2: 'The heart is still in the rhythm you left it with. You notice that you are as well. You do not know since when.',
    any: 'The heart again. It misses a beat when it sees you, and then pretends that it did not.' });
  again('eye', {
    1: 'The eye has been looking forward to you. It is already wet at the edges.',
    0: ['The eye has been in training. It has not blinked since you beat it. The wall around it looks exhausted.', 'The eye is looking at the place where your eyes are going to be. It has already counted to eleven.'],
    2: 'The eye has put up a small fence. It is at about the height of a finger.',
    any: 'The eye again. It has followed you through several rooms, and they were not its rooms.' });
  again('bigtooth', {
    2: 'The loose tooth, a little looser. The floor has put out what you now know to be its hand.',
    0: ['There is another loose tooth. There are thirty more where that came from, says the floor, and it trusts you.', 'The loose tooth, taller than you. The floor says “not yet” before you have put your bag down.'],
    1: 'There is another loose tooth. The floor has heard about the door, and has taken every one of them off its hinges.',
    any: 'The loose tooth again. The floor has been pushing at it with whatever it has for a tongue.' });

  /* ==================== 7 Black Court ==================== */
  again('footman', {
    2: 'The footman looks up from his list. “A person,” he says, before you can open your mouth. He has it by heart.',
    0: 'The footman reads slowly down his list. “Still not expected, your grace,” he says, and holds out his hand.',
    1: ['The footman bows. There are two Lords of Somewhere on the list now. The other one is furious.', 'The footman reads slowly down his list. It is in ink this time. His other half is blotting it.'],
    any: 'The footman again, and the list. It is a new list. You are not on that one either.' },
  [[2], 'Announce him, for once', { win: ['“A footman,” you call out. Nobody ever has. He has to go and stand behind the door for a moment.', { ward: 14, xp: 5 }] },
    'The footman reads down his list, and stops, and turns it round for you. At the bottom he has written himself in.']);
  again('court', {
    0: 'The court is in session. You are the accused. “Same again?” says the judge, with his pen already moving.',
    1: ['The court is in session. You are accused of having been found not guilty, which is taken seriously here.', 'The court is in session. The jury has been wound up, and is looking at you with both hands.'],
    2: ['The court is in session. The judge has a handkerchief out. He leaves a small pause after everything, in case.', 'The court is in session. Your objection was to everything, it says here. They have got as far as the chairs.'],
    any: 'The court is in session again. You are the accused. The charge was carried over, and has put on weight.' });
  again('seat', {
    2: 'The empty throne is still warm, and it shines. The cushion is exactly as you left it. That took some doing.',
    0: ['The empty throne is still warm. The dent in the cushion is yours.', 'An empty throne, still warm. You look at it for some time. It looks like a throne. So did the last one.'],
    1: ['The empty throne is still warm. There is a note where the coins were. It says WALES, PLEASE.', 'The empty throne is still warm. Something is scratching about down the back of it. It has not found it either.'],
    any: 'The empty throne is still warm, and there is still nobody. You have not once met him on the way out.' },
  [[2], 'Do the arms as well', { win: ['There are names under the dirt, each one crossed out by the next. The last of them has left you some room.', { xp: 5, marrow: 5 }] },
    'The empty throne is still warm, and very clean. There is a card on it that says RESERVED. It does not say for whom.']);
  again('undersign', {
    1: 'Another invitation floats down. The King Below enjoyed your regrets, and asks whether you have any more.',
    0: 'Another invitation floats down. It is sorry about the carriage, and says that the new one has been fed.',
    2: ['An invitation floats down, with the menu. You are not on the menu, it says, and there is a small star next to that.', 'An invitation floats down, with the menu. There is a dish on it that is exactly your height.'],
    any: 'Another invitation. The King Below still requests your company. Where it said “in part or in full”, it now says “and”.' },
  [[1], 'Ask what he does with them', { win: ['He has them framed. One hangs over the bed, he writes. The envelope has a knuckle in it, as always.', { xp: 5, heal: 5, marrow: 4 }] },
    'Another invitation floats down. There is a drawing of the wall with your regrets on it. He has left a space.']);

  /* ==================== six stories that go on ==================== */
  meet('knight3', 'knightoff', 'The warden, off duty', { w: 40, later: 9, need: { flag: '@warden', floor: 5 },
    again: {
      0: 'The knight is off duty again. He moves his sword so that you can sit down. The scarf has been darned.',
      1: ['The knight is off duty. He has had a new set of keys made, he says. He has had yours made as well.', 'The knight is off duty. The keys are on a chain now, he says, and the chain is on him. He blushes, which takes a while in a helmet.'],
      2: 'The knight is off duty, and telling somebody about the time you two went down together. There is a dragon in it now.',
      any: 'The knight is off duty again. He is still wearing the scarf. By now it is mostly him.' } },
    'The knight you kept bandaging is off duty, which means that he is sitting down. He has washed the scarf. It did not help.', 0,
    pick('Sit down with him', { win: ['He asks how the skin is. It was your skin. It is fine, you both decide, wherever it is now.', { heal: 12, xp: 4, learn: { rests: 1 } }] }),
    pick('Ask to borrow the keys', { odds: 55, help: ['luck', 25],
      win: ['He has never heard you ask, he says, and he looks the other way while he hands them over.', { map: 1, marrow: 8 }],
      lose: ['He would lose his post, he says. He looks at the scarf, and gives you his lunch instead.', { heal: 15, xp: 3 }] }),
    pick('Let him come along', { win: ['It is his evening off. He goes in front anyway. He narrates, in uniform.', { buff: ['A grateful warden', 'sword', 4, [['allDamage', 'more', 12], ['damageTaken', 'more', -8]]], gone: 1 }] }));

  const YEARS = ['@years', '@years5'];
  meet('years2', 'youngman', 'A young man, very pleased', { need: { flag: '@years', not: '#years', floor: 8 }, light: [0.8, 2.6, 0.7, '#ffd98a', 0.04],
    again: {
      0: 'The young man again, in another one of yours. This one he wears open at the neck. It suits him.',
      1: ['The young man is back, a little older than he was. He had to buy yours back at the full price, he says.', 'The young man again. He sees you from a long way off. He can see a long way, with those.'],
      2: 'The young man again. He has got to your forties. “They pinch,” he says. “Did they always pinch?”',
      any: 'The young man again, in more of your years. He says that they have hardly been worn.' } },
    'A young man is wearing a year of yours. “You were twenty-two in this one,” he says. “There was a dog in it. I kept the dog.”', 0,
    pick('Tell him that it suits him', { win: ['He gives you his arm for a while. You had forgotten how fast you used to walk.', { heal: 15, xp: 5, clear: YEARS }] }),
    pick('Ask for it back', { odds: 45, help: ['luck', 30],
      win: ['He takes it off, and is suddenly nobody. You put it on. It is a bit tight round the middle, and it is a Saturday.', { buff: ['Twenty-two again', 'hourglass', 'run', [['maxHp', 'more', 12]]], clear: YEARS }],
      lose: ['He runs for it. You can still remember being able to do that. He took the memory of how.', { xp: 5, clear: YEARS }] }),
    pick('Sell him the rest', { win: ['He pays without counting. He has all the time in the world. It is your time, but he has it.', { marrow: 30, clear: YEARS, curse: ['Five more years short', 'hourglass', 'run', [['maxHp', 'more', -28]]] }] }));

  meet('maud6', 'maudboy', 'Maud, with an apprentice', { w: 45, later: 9, need: { flag: '@maud', floor: 31 }, light: [0.5, 2.6, 0.7, '#ffb060', 0.1],
    again: {
      0: 'Maud and the apprentice. He has the grip right now. He shows you, twice, and then he shows you once more.',
      1: ['Maud and the apprentice. She has let him copy out your reference, for practice. He has got as far as “punctual”.', 'Maud and the apprentice. “Still looking for work?” she says. The boy has been told not to stare, and does not know where else to look.'],
      2: 'Maud and the apprentice. He has come back from you with opinions. She has told him that they will pass.',
      3: 'Maud and the apprentice. “We are square,” she tells him, and points at you with a sandwich. “Remember what that looks like.”',
      any: 'Maud and the apprentice. He has grown into the hat. She has bought him a bigger one.' } },
    'Maud has an apprentice now. “This is the one I told you about,” she says to him. The boy takes a step back.', 0,
    pick('Show him how to hold a spade', { win: ['“Not like that,” says Maud. “He means like this.” By the end you are both doing it properly.', { xp: 6, marrow: 4 }] }),
    pick('Ask her for a reference', { odds: 50, help: ['wit', 30],
      win: ['PUNCTUAL, she writes. She thinks for a long time, and underlines it. You have never been so moved.', { buff: ['A good reference', 'scroll', 'run', [['xpGain', 'inc', 12], ['marrowGain', 'inc', 8]]] }],
      lose: ['ALIVE, she writes. She looks at you again, and puts a question mark.', { xp: 6 }] }),
    pick('Borrow the boy for an hour', { cost: { gold: 12 }, win: ['He carries your bag, and asks why about everything. You used to know, you find.', { buff: ['Maud’s apprentice', 'ghost', 3, [['minionCount', 'add', 1], ['minionDamage', 'inc', 15]]] }] }),
    pick('Give the gold back, with interest', { need: { flag: '@maudrob', not: '@maudback' }, cost: { gold: 20 }, win: ['She counts it in front of the boy, slowly, so that he learns something. Then she puts the kettle on.', { heal: 45, mana: 100, map: 1 }] }));

  const SKULL = ['@skull', '@skullsorry', '@skulleven', '@skullagain'];
  meet('riddle3', 'examiner', 'The entrance examination', { need: { flag: '@skull', not: '#kicked', floor: 12 }, light: [0.6, 2.4, 0.6, '#63d3b4', 0.05],
    again: {
      0: 'The skull has got you down for a resit. It has kept your last paper. It has given your drawing of the sun a face. The face looks disappointed.',
      1: ['The skull at the desk. “We have changed the question,” it says. “It is about you now.”', 'The skull at the desk. “Sit down,” it says. “I have been looking forward to your answer. I did not say which one.”'],
      2: 'The skull at the desk. There is a second bolt, and it has had the desk done in iron.',
      any: 'The skull at the desk. “Name,” it says. It has written it down already, in ink.' } },
    'The skull you kicked has got a desk, a bell and a post. It sets the entrance examination now. “Name,” it says. It knows the name.', 0,
    pick('Sit the examination', { win: ['You put the sun, and draw one. “Half marks,” it says. It has never given anybody half marks.', { xp: 6, marrow: 3, clear: SKULL }] }),
    pick('Put down “a gravedigger”', { odds: 50, help: ['wit', 38],
      win: ['It reads it twice. “I got that from you,” it says, “in the air.” You pass with distinction, and it hurts them both.', { xp: 9, buff: ['Passed', 'scroll', 'run', [['spellDamage', 'more', 7], ['attackDamage', 'more', 7]]], clear: SKULL }],
      lose: ['“That was the old answer,” it says. The new answer is also a gravedigger, but with a hat.', { xp: 5, curse: ['Failed', 'skull', 2, [['critChance', 'add', -4]]], clear: SKULL }] }),
    pick('Kick it, for old times’ sake', { cost: { life: 10 }, win: ['It is bolted to the desk. You both hear your toe. It is so pleased that it pays for the toe.', { marrow: 15, clear: SKULL }] }));

  const DOG = ['@dog', '@dogalong', '@dogfetch', '@doghome'];
  meet('dog3', 'doggrave', 'A dog, waiting', { need: { flag: '@dog', not: '#dogday', burials: 1 }, light: [0.6, 2.4, 0.6, '#9fd8e8', 0.05],
    again: {
      0: 'The bone dog is lying on your newest grave. It has worn a dent in it. There is room for two in the dent.',
      1: ['The bone dog is lying on your newest grave. It has dug up four of your things and arranged them by smell.', 'The bone dog is lying on your newest grave, with a bone. You both know whose it is by now.'],
      2: 'The bone dog is lying on your newest grave. It has learned to be here first.',
      any: 'The bone dog is lying on your newest grave. It has got quite used to finding you behind it.' } },
    'The bone dog is lying on a grave. It is your grave, from the last time. It has not noticed yet that you are standing behind it.', 0,
    pick('Sit down next to it', { win: ['It looks at you, and at the grave, and at you. Then it rolls over. Several bits of it go on rolling.', { heal: 25, xp: 5, clear: DOG }] }),
    pick('Throw it something of yours', { odds: 60, help: ['luck', 25],
      win: ['It goes straight down into the grave, and comes back with what they buried you in.', { gold: 9, loot: 'chest', clear: DOG }],
      lose: ['You throw your glove. It brings back the hand that was in the other one.', { marrow: 7, heal: 5, clear: DOG }] }),
    pick('Tell it that it can come', { win: ['It takes the lead in its own mouth. It was never going to be any other way.', { buff: ['Your bone dog', 'bone', 6, [['minionCount', 'add', 1], ['minionDamage', 'inc', 15]]], clear: DOG, gone: 1 }] }));

  const UNION = ['@union', '@unionpicket', '@unioncross', '@unionwon'];
  meet('union3', 'elected', 'You have been elected', { need: { flag: '@union', not: '#union', floor: 10 },
    again: {
      0: 'The members have put your picture up. It is a good picture. It is from the back.',
      1: ['The members have a new cash box, with two locks. You are on the committee that holds the second key.', 'The members have your picture up. Somebody has drawn bars on it, quite neatly.'],
      2: ['The members ask for the speech again. They have it written down. They would like you to do the pause.', 'The members have kept your place on the platform. It has been moved to the back of the platform.'],
      any: 'You are still the president. Nobody has stood against you. Nobody down here stands if he can help it.' } },
    'The Amalgamated Gravediggers have elected you president, in your absence. They say that absence is what you ran on.', 0,
    pick('Thank the members', { win: ['You keep it short. There is applause, and a collection, and it comes to nearly a whole knuckle.', { xp: 5, marrow: 4, clear: UNION }] }),
    pick('Look into the strike fund', { odds: 52, help: ['finesse', 25],
      win: ['There is a good deal in it. Nobody has ever been able to say what a strike costs.', { gold: 20, clear: UNION }],
      lose: ['The treasurer is in there, asleep on it. He wakes up as a formality.', { clear: UNION, fight: { who: 'skeleton', rank: 'elite', name: 'The treasurer', pay: 1.3 } }] }),
    pick('Make a speech', { odds: 48, help: ['wit', 35],
      win: ['You promise them deeper graves and longer nights. Somebody faints. Somebody else had been dead throughout.', { buff: ['Mr President', 'crown', 6, [['allDamage', 'more', 11], ['goldGain', 'inc', 20]]], clear: UNION }],
      lose: ['There is a vote of no confidence. It is unanimous. You had put your hand up as well.', { xp: 6, clear: UNION }] }));

  MD.DATA.story = {
    keys: ['@knight', '@warden', '@maud', '@maudcut', '@maudrob', '@maudlunch', '@maudback'].concat(YEARS, SKULL, DOG, UNION),
    marks: {
      knight: { 0: [['@knight']], 1: [['@knight']] },
      years: { 0: [['@years']], 1: [YEARS] },
      maud3: { 0: [['@maud', '@maudcut']], 1: [['@maud', '@maudrob']], 2: [['@maud', '@maudlunch']] }, maud5: { 2: [['@maudback']] }, maud6: { 3: [['@maudback']] },
      riddle2: { 0: [['@skull', '@skullsorry'], ['@skull']], 1: [['@skull', '@skulleven']], 2: [['@skull', '@skullagain']] },
      dog2: { 0: [['@dog', '@dogalong', '#dogday']], 1: [['@dog', '@dogfetch', '#dogday']], 2: [['@dog', '@doghome', '#dogday']] },      // it waits by a grave, so there has to be one first
      strike: { 0: [['@union', '@unionpicket']], 1: [['@union', '@unioncross']], 2: [['@union', '@unionwon'], ['@union']] }
    },
    told: {
      knight: [['@warden', 'The knight is in a puddle, in uniform. He has pinned a note to himself. It says NOT AS BAD AS IT LOOKS. The scarf is dry.', 'The knight is in a puddle again, in uniform. “Occupational,” he says. He is holding the scarf up out of it.']],
      years2: [['@years5', 'A young man is wearing your twenties, all five of them at once. “I was going to spread them out,” he says. “Did you?”']],
      maud6: [
        ['@maudback', 'Maud has an apprentice now. “This one robbed me,” she tells him, “and then he gave it back. I have never known what to do about that.”'],
        ['@maudrob', 'Maud has an apprentice now. “That is the one who went through my pockets,” she tells him. “Upside down. Count your buttons.”'],
        ['@maudcut', 'Maud has an apprentice now. “That is the one who cut me down,” she tells him. “We never speak of it. I speak of it a good deal.”'],
        ['@maudlunch', 'Maud has an apprentice now. “That is the one who ate my lunch in front of me,” she tells him. “We don’t do that until the third year.”']],
      maudflowers: [
        ['@maudback', 'Maud is putting flowers on a grave of yours. There is a coin under every pot. “You gave it back,” she says. “I am still not sure how to take it.”', 'Maud, with a new crate and a bag of small coins. “It comes out even in the end,” she says. “It is a long end.”'],
        ['@maudrob', 'Maud is putting flowers on a grave of yours. “You went through my pockets, once,” she says. “I have been through yours since. They come in hundreds.”', 'Maud, with a new crate. She is patting down the last one of you before she does the flowers. “Force of habit,” she says. “Yours, I think.”'],
        ['@maudcut', 'Maud is putting flowers on a grave of yours. “You cut me down, once,” she says. “I have been putting you down ever since. They come in hundreds.”', 'Maud, with a new crate. “I said we never speak of it,” she says. She has put it on the card.'],
        ['@maudlunch', 'Maud is putting flowers on a grave of yours, and eating a sandwich over it, slowly. “Cheese and pickle,” she says. “They come in hundreds. I can wait.”', 'Maud, with a new crate and a very small sandwich. “You can watch,” she says.']],
      riddle3: [
        ['@skullagain', 'The skull you kicked, twice, sets the entrance examination now. It has a desk. It has had itself bolted to the desk. “Name,” it says.'],
        ['@skulleven', 'The skull you let kick you sets the entrance examination now. “We are even,” it says, “so this will be fair.” It sounds sorry about that.'],
        ['@skullsorry', 'The skull you said sorry to sets the entrance examination now. “Nobody gets in without an apology,” it says. “You have one on file.”']],
      dog3: [
        ['@doghome', 'The bone dog is lying on your grave, the last one. You told it to go home. This is where it went.'],
        ['@dogfetch', 'The bone dog is lying on your grave, the last one. It has fetched you eleven ribs and a boot. You had only said it once.'],
        ['@dogalong', 'The bone dog is lying on your grave, the last one. It walked to heel for as long as there was a heel. It has kept your place.']],
      union3: [
        ['@unioncross', 'The Amalgamated Gravediggers have elected you president. It is the worst thing they could think of to do to somebody who crossed the line.'],
        ['@unionwon', 'The Amalgamated Gravediggers have elected you president. You won them a longer lunch. Nobody has come back from it yet, so it was a small vote.'],
        ['@unionpicket', 'The Amalgamated Gravediggers have elected you president. They remember how you held the sign. It was upside down. They have kept it that way.']]
    },
    credit(met) {
      const n = k => +met[k] || 0, on = (...l) => { for (const k of l) met[k] = 1; };
      if (!n('@knight') && n('knight2') + n('#knight')) met['@knight'] = n('knight2') + (n('#knight') ? 1 : 0);
      if (!n('@years') && n('#years')) on('@years');
      if (!n('@maud')) { if (n('maud5') || n('#maudcross')) on('@maud', '@maudrob'); else if (n('maud4') || n('#maud')) on('@maud', '@maudcut'); }      // nobody else ever owed him one
      for (const [was, key, then] of [['riddle2', '@skull', 'riddle3'], ['dog2', '@dog', 'dog3'], ['strike', '@union', 'union3']]) if (!n(key) && n(was) && !n(then)) on(key);      // how it went was not written down, so they do not say
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
