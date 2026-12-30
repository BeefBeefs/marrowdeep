/* Marrowdeep encounters, the second time, biomes 8 to 18: what the 46 strangers there say about what he did, and two small things that lead from one area into another. Words and pay only.
   Rules and shapes are those of js/data/encounters-again.js. Loads after it and after js/data/encounters-skill.js, so that a new answer is really the last one on its list.

   again(id, texts, more)       as over there: texts by his last answer, any for whoever has none, more = [last answers it needs, label, o, sequel, worked]
   follow(id, key, label, o, sequel)      an answer that is only there while a key is
   thread(id, i, key, there, first, later)      answer i of id (when it works) leaves key behind. The next time he comes to there they speak of it first, whatever else he said to them, and any answer
                                settles it, so that their own sequels come back. All keys start with @: a burial does not end these
   The two: the patient's legs (visitor in the Pest House, treading in the cellars, and back), and the clockwork boy (windup in the crypt, schooltrip in the museum, and back). */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.encounters, S = MD.DATA.story;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const add = (id, label, o, sequel) => { const e = D[id]; e.again[e.choices.push(pick(label, o)) - 1] = sequel; };
  const again = (id, texts, more) => {
    D[id].again = texts; if (!more) return; const [did, label, o, sequel, won] = more;
    add(id, label, Object.assign({ need: Object.assign({ did }, won == null ? null : { won }) }, o), sequel);
  };
  const follow = (id, key, label, o, sequel) => add(id, label, Object.assign({ need: { flag: key } }, o), sequel);
  const thread = (id, i, key, there, first, later) => {
    S.keys.push(key); (S.marks[id] = S.marks[id] || {})[i] = [[key]]; (S.told[there] = S.told[there] || []).push([key, first, later]);
    for (const c of D[there].choices) for (const o of [c.win, c.lose]) if (o) o.clear = [].concat(o.clear || [], key);
  };

  /* ==================== 8 The Pest House ==================== */
  again('waiting', {
    0: 'The waiting room. There is a new leaflet in the rack. It is about you, and the other three have all read it.',
    1: ['The waiting room. Your old neighbour has 4,012 now, and has sat down to do the sum. He is not angry. He is carrying the one.', 'The waiting room. Your neighbour has his ticket in both hands. He has a cough that you recognise. You used to have it.'],
    2: 'The waiting room is nearly empty, and everybody in it is standing. ONE QUEUE, says the sign. It means you.',
    any: 'The waiting room. The same three patients, and a new number for you. It is a longer number.' },
  [[0], 'Read the one about you', { win: ['Page one is your boots. Page two folds out. For your own good, you are advised to keep away from gravediggers.', { heal: 9, xp: 4 }] },
    'The waiting room. You are in your second edition. Somebody has made corrections in the margin, and somebody else has corrected those.']);
  again('surgeon', {
    1: 'The plague doctor turns his mask round as soon as he sees you. “Still dying,” says the other side. It is a different voice.',
    0: 'The plague doctor has your bad blood in a jar, with a little hat on the lid. “He has done very well for himself,” he says.',
    2: ['The plague doctor undoes his coat to show you the stitches. “People ask who did them,” he says. “I tell them that he was self-taught.”', 'A new plague doctor, in the old one’s apron. He has read the notes on you, and keeps the table between you.'],
    3: 'The plague doctor keeps ticket number four in the good cabinet, by itself, on cotton wool. “He came,” he tells everybody who gets as far as the table. “All the way from the bench.”',
    any: 'The plague doctor again. “Back so soon,” he says. “They never come back. I had rather planned on that.”' });
  again('leech', {
    1: 'The leech is on a diet. There is one grape on the plate. It turns its whole length to the wall when it hears a pencil.',
    0: 'The leech has got hold of a scarf that smells of you, and will not sleep without it. The chart says FED. Somebody has added ONCE.',
    2: ['The leech lies in its cot like an empty sleeve. It watches your hands. You find that you have put them in your pockets.', 'The leech has filled out, and you know on what. It nods to you, the way a cook nods to the butcher.'],
    any: 'The leech has been given a bigger cot. The chart has been given a higher nail.' },
  [[1], 'Put the chart right', { win: ['You write FED. It thinks this over, all the way down to the end. Then it brings up a ring for you, and most of a finger.', { marrow: 5, xp: 3 }] },
    'The leech sits up for you, as far as it can sit. The chart says FED, and nobody has argued with it. There is a bib on the nail as well.']);
  again('visitor', {
    0: '“This is the family,” the patient tells the next bed. The next bed is empty, and has heard a good deal about you.',
    1: ['The patient pushes his supper over to you. “You said that it was good,” he says. “I have had it twice a day on the strength of that.”', 'There are two bowls by the bed, with a label on each. You can see that the patient thought of you while he was writing the second one.'],
    2: 'The patient keeps hold of his own wrist while you are in the room. He has borrowed another pulse, from a smaller man. It is rather quick.',
    any: 'The patient sits up when he hears boots. There is a chair by the bed now. Nobody has worn it in.' },
  [[2], 'Give him his pulse back', { win: ['You put it back where you found it. He goes pink, and then shy. He lets you have the small one, for emergencies.', { heal: 14, xp: 3 }] },
    'The patient has two fingers on his wrist, and conducts with the other hand. “It never misses,” he says. “It says that you fed it.”']);
  again('scratch', {
    2: '“Tongue,” says the nurse, with her pencil ready. She has got to a third page about it. There is an index.',
    0: ['The nurse has three bent needles on a ribbon round her neck. She touches them when she sees you, for luck, and covers up the tray.', 'The nurse has brought cotton wool, for her ears. “You go on not saying anything,” she tells you. “I am ready for it.”'],
    1: ['The nurse sends the students out when you come in. “It is not catching,” she tells them. One of them has gone a bit pink already.', 'The nurse has the others with her, and they have brought their knitting. A relapse like yours, they say, is worth sitting down for.'],
    any: 'The same nurse. “You will feel a small scratch,” she says. She is holding the saw.' });

  /* ==================== 9 The Humming Tombs ==================== */
  again('tellbees', {
    1: 'The dead beekeeper is on another draft. “Dear all” has become “To whom it may concern”. A small bee is reading over his shoulder.',
    0: ['There is black ribbon on the hive, and the bees have got the beekeeper a chair. “They would like to hear it again,” he says. “From you. They have asked the cousins.”', 'The beekeeper asks you, quietly, to stand further back. The bees keep asking him what the good news was. He has not been able to think of any.'],
    2: 'Outside the hive there are {deaths} very small wax wreaths, in a row. The bees would like to know, says the beekeeper, whether to start on another.',
    any: 'The dead beekeeper is by the hive, turning his hat round. He has got as far as clearing his throat.' },
  [[1], 'Read it out for him', { win: ['“Dear all,” you read, and then you cannot go on either. Nobody buzzes. They send you out a handkerchief. It is made of wax.', { xp: 4, marrow: 4 }] },
    'The note is nailed to the hive, both words of it. They have answered, says the beekeeper. He cannot read bee, and has not liked to ask.']);
  again('waggle', {
    0: 'The bee has had a small lamp put in along the front of the tombstone. It waits for you to find your place before it begins.',
    1: ['The bee gives you the way without being asked: left, left, down. The widow has moved. She is in it twice.', 'The bee does it slowly for you, with rests. Where the wall comes it stops, and turns, and does the wall.'],
    2: ['There is a bee on the tombstone in a small white veil. A hush falls. Somebody’s uncle takes out his watch, and looks at it, and at you.', 'The bee has turned its back on you and is dancing at the wall. It is about your mother. It goes into detail.'],
    any: 'The bee is on its tombstone. There is a new step in the dance. It looks a good deal like you, walking.' },
  [[2], 'Ask it what you promised', { win: ['It goes through it twice. A house, it seems, and lilies, and no more than forty thousand children. You get the dowry in advance.', { marrow: 6, xp: 3 }] },
    'The bee is pacing you out from across the room, in hops. On the next tombstone there is a house. It has six sides, and one very large chair.', 1]);
  again('mellified', {
    1: 'The mellified man waves to you with an arm that does not bend. There has been a run on the elbow, he says. He has kept some by for you.',
    0: '“How are the knees?” says the mellified man. He is asking on behalf of his own. You had them.',
    2: 'The honey has kept the shape of you, and the mellified man lies neatly beside it. He has found your boot. He has put a price on it.',
    any: 'The mellified man, a little lower in the tomb than last time. “Business is good,” he says, and wobbles.' },
  [[2], 'Buy your boot back', { cost: { gold: 4 }, win: ['The boot is four gold. What was in the boot he lets you have for nothing. It has kept beautifully.', { heal: 28, xp: 2 }] },
    'There is a new line on the mellified man’s price list: BOOTS, SWEET, FORMERLY OCCUPIED. He looks at your feet, and moves the ladle nearer.']);
  again('waxsaint', {
    2: 'The wax saint is mostly a halo by now, and you still have to look up. She has had the floor taken down a step, where you kneel.',
    0: ['The wax saint has been cast again from what was left of her. She is about as big as a loaf, and she keeps a hand round her flame while you are there.', 'The wax saint is alight at both ends, and wears the snuffer on her belt. “Go on,” she says, sweetly. “Breathe in.”'],
    1: 'The wax saint looks at the burn before she looks at you. “It took,” she says. She has put you down as a chapel, for the paperwork.',
    any: 'The wax saint has burned down as far as the ribs. “I can still see over the pews,” she says. There are no pews.' },
  [[2], 'Lie down flat for her', { win: ['“Oh,” she says. “From here one can see the door.” A little of her runs down and sets on your coat, like a medal.', { ward: 15, xp: 3 }] },
    'There is a mark on the floor the shape of you, lying down. The wax saint gets pilgrims for it. They have been told where to stand.']);
  again('ringers', {
    2: '“One, two, three,” say the two ringers, and look at you proudly. They have it by heart. They think that it is the tune.',
    0: ['The third rope has your name on it, on a bit of tape. The hand that had it before sits by the wall with its thumb down.', 'The ringers have ringed the place on the ceiling where you met it. “A shade flat,” they say. The third rope has been tied back.'],
    1: ['The ringers have a calendar up, with all the Thursdays crossed out. “If you must begin,” they say, “then on a Friday.”', 'There is a stretcher leaning on the wall by the third rope. It is your length. The ringers are being very tactful about it.'],
    any: 'The ringers again. They have given the hand a chair and a name. It is called Colin, and it is always early.' });

  /* ==================== 10 The Old Salt Mine ==================== */
  again('rockfall', {
    2: '“Where was I?” says the voice behind the rocks. He was at the fish. He has the whole wedding ready by now, and is looking forward to the speeches.',
    0: ['The tunnel has come down once more, and there are two voices behind it. “We are looking for the ring,” says the new one. “I am the wife.”', 'There are more rocks than there were. “Oh, it’s the helpful one,” says the voice, from a little further off.'],
    1: 'A hand sticks out between the rocks, palm up. “No hurry about the wages,” says the voice. He has asked the hand not to point.',
    any: 'The rockfall. “Is that you?” says the voice. “I’ve thought of some more things to say.”' },
  [[2], 'Ask about the bride', { win: ['A long silence. “I had meant to ask you,” he says, “whether there was one.” You tell him that she looked lovely.', { heal: 8, xp: 4, marrow: 2 }] },
    '“She looked lovely,” the voice behind the rocks is telling somebody further in. “I have it from a man who was there.” He asks you about the dress.']);
  again('payday', {
    2: 'The pickled clerk takes hold of the grille with both hands. “Don’t,” he says. “Not the pension.” He has lost an ear to that one, and two fingers.',
    0: ['“Number?” says the pickled clerk, and gives you time to think of one. He has turned his list to face the wall.', '“Not eighty-nine,” says the pickled clerk, quite gently. There is a black ribbon on that pigeonhole.'],
    1: '“We owe you for the overtime,” says the pickled clerk. He holds a ruler up to you through the grille. “You owe us for the shoulders.”',
    3: 'The pickled clerk has 88 down as settled. “He’ll have had it from you by now,” he says. The pencil turns round to look at you.',
    any: 'The pickled clerk has a new pencil. It has been told about you, and keeps its point down.' });
  again('canary', {
    1: 'The canary has one eye open, and one wing up. “Ask me what you died of,” it says. “Go on. I’ve written them down.”',
    0: '“I went about with a gravedigger for a time,” the canary is telling a mouse. “I fainted the whole way. He sang.” Then it sees who it is.',
    2: ['The cage is shut, and the canary has done it from the inside. “I tried the rest,” it says. “It’s the same, but there is further to fall.”', 'There are three empty cages next to the canary’s. “They came when I whistled,” it says. “They were the only ones who ever believed me.”'],
    any: 'The canary, on its back. “Me again,” it says. “That should tell you something about this place.”' },
  [[1], 'Believe it', { win: ['“Mind the ceiling,” it says, and you do. It lands where you were. The canary has to sit up. Nobody has ever minded the ceiling.', { xp: 5, marrow: 3 }] },
    'The canary is the right way up. “You minded the ceiling,” it says. “I tell the young ones about it. They think that I made you up.”']);
  again('lookback', {
    2: '“Only smoke?” says the woman made of salt, to the wall. She sounds rested. There is soot on her shoulders, and you do not bring it up.',
    0: ['The woman made of salt has turned round, and has sent for a chair. “I look forward now,” she says. In front of her there is a wall.', '“How is the leg?” asks the woman made of salt, without looking. “I heard it go. One only looks, and then one is standing there.”'],
    1: 'The woman made of salt has got shorter at the hem. “Somebody has been at me,” she says. “Was it deer?” You say that it was deer.',
    any: 'The woman made of salt has her back to you. “I know that step,” she says. “Don’t tell me whose it is. I’d only turn round.”' },
  [[1], 'Own up about the hem', { win: ['“I thought so,” she says. “Deer say thank you.” She lets you have the rest of it. It was trailing.', { marrow: 6, xp: 4 }] },
    'The woman made of salt has had herself taken up at the hem. “It was getting the deer into trouble,” she says. You both leave it at that.']);

  /* ==================== 11 The Clockwork Crypt ==================== */
  again('windup', {
    0: 'The clockwork boy is at the end of the corridor, where he stopped. He has turned round. He has his hand out for the way back.',
    1: ['There is a hole in the wall in the shape of a boy, and next to it the boy, with his hand out, and plaster in his hair. The label says PLEASE.', 'The clockwork boy has been mended with string. On the label, the word SIX has been underlined, in something that came out of you.'],
    2: 'The clockwork boy holds out the key, and not his hand. He has seen the hole in your back. He would like to know what it says on your label.',
    any: 'The clockwork boy has his other hand out. Somebody has turned the label over. The back of it says NOR SEVEN.' },
  [[2], 'Let him wind you', { cost: { life: 6 }, win: ['Six turns, and he counts them out loud. Then he hangs his label round your neck. It suits you.', { buff: ['Wound with care', 'key', 4, [['attackSpeed', 'more', 11], ['moveSpeed', 'inc', 10]]], xp: 2 }] },
    'The clockwork boy walks round you once, and tries the key. By the look on his face you have about a turn and a half left.']);
  again('fastclock', {
    2: 'The great clock strikes thirteen as soon as it sees you. The small door is open. The small hand is drumming on the sill.',
    0: ['The great clock was right for a while, thanks to you, and had to lie down. It is fast again. Visitors are now asked not to be helpful.', '“Late,” says the great clock when you come in. It never used to say anything but tick. It has learned that one for you.'],
    1: 'The great clock has one of your footprints under glass. It is from later on. You know the boot. You do not know what has happened to it.',
    any: 'The great clock is a quarter of an hour fast by now. The notice has been painted again, and the visitors have been given time to dry.' },
  [[2], 'Ask what the thirteenth is for', { win: ['“That one is yours,” says somebody small, behind the door. “It is always somebody’s.” You are given it in change.', { gold: 3, marrow: 3, xp: 3 }] },
    'The great clock strikes twelve, and looks at you. You have the other one in your pocket. It goes off against your leg, a little late.']);
  again('musicbox', {
    2: 'The dancer is asleep on her feet, and snores in waltz time. She has tied a ribbon to the lid of the music box, so that you can reach it.',
    0: ['The dancer comes round with one arm already out. There is a gap in the tune now. It is about your size.', 'There is a new dancer in the music box. She keeps her elbows in and her eye on you. She has read about the last one.'],
    1: 'The dancer has had the other dance sharpened. She slows down when you feel for your purse. Your ears, you notice, have gone flat.',
    any: 'The music box. The dancer has been going round since another Tuesday altogether. The good eye opens when she comes past you.' },
  [[2], 'Stop the spring as well', { win: ['You hold it until it gives up. She lies down flat, like a knife in a drawer. “Wednesday,” she says, and smiles.', { mana: 50, heal: 9, xp: 2 }] },
    'The dancer is lying down in the music box, with an arm over the good eye. “Is it Wednesday?” she says. You say that it can be.']);
  again('sparehands', {
    2: 'The hands on the tray are all palm down, with something under each. “They’ve been saving up,” says the clockmaker’s apprentice. “They liked how you shook.”',
    0: '“Has it settled in?” says the clockmaker’s apprentice. Your steadier hand gives him a small wave. You had not asked it to.',
    1: 'The clockmaker’s apprentice pours you a drink, and you know the hand that he does it with. It looks well. It has been taught the piano.',
    any: 'The clockmaker’s apprentice has a fresh tray. He goes through it quickly when he sees you, and puts one of them at the back.' },
  [[1], 'Shake hands with it', { win: ['It knows you at once. It holds on for some time, and the apprentice looks at the wall. You find its wages in your palm.', { gold: 4, marrow: 3, xp: 2 }] },
    'Your old hand sees you first, and waves the apprentice’s whole arm. There is a wedding ring on it. Nobody had told you.']);

  /* ==================== 12 The Buried Theatre ==================== */
  again('audition', {
    1: 'The three skulls lift their feet for the broom when they see you. They have not had any feet since they opened.',
    0: ['The three skulls have your death on the wall, with arrows. “That is how it is done,” the middle one is telling a very nervous corpse.', '“Thank you,” say the three skulls, all together, as you come in. You have not started yet.'],
    2: 'The end skull opens a new notebook when it sees you. The old one is full of you. TOO MUCH, it says on the cover, and the whole cast has borrowed it.',
    any: 'The three skulls look up. “You again,” says the middle one. “Have you been working on it?”' },
  [[0], 'Ask what could be better', { win: ['“You kept breathing,” says the one on the left. The other two nod. It is the most useful thing that a theatre has ever told you.', { xp: 5, marrow: 2 }] },
    '“Better,” say the three skulls. You have done nothing. You have been holding your breath since the door, and they put it down as technique.']);
  again('curtain', {
    1: 'The stage manager puts the curtain rope into your hands without a word. There are two grooves in it. They fit.',
    0: ['Your hat hangs on the hook marked LEADING MAN. “It’s still running,” hisses the stage manager. “Nobody has the heart to tell them what it’s about.”', 'One seat in the front row is roped off, with a pen on it. The notices have been much kinder, the stage manager says. She pushes you on.'],
    2: 'The stage manager is standing on the trapdoor, with both feet. “You got a round for that,” she hisses. “The cast has not forgiven you.”',
    3: 'Your death is on the poster, twice nightly. “They want to know if you do matinees,” hisses the stage manager. “There’s a school coming.”',
    any: 'The stage manager does not take your sleeve this time. She has you by the collar. “You’re on,” she hisses.' });
  again('panto', {
    0: '“Tell him that I know he’s there,” says the front half of the horse. “Tell him good evening,” says the back. They have been keeping it for you.',
    1: ['“It has decided that it was only a chill,” the front half of the horse tells you, quietly. It is still holding the hoof. It has not had the heart to argue.', 'There is a new pair in the pantomime horse. They have not been told what became of the old pair. The wardrobe mistress looks at you over their backs.'],
    2: 'The pantomime horse has had a saddle made. It has two fronts. You are asked to say, before you get on, which of them you believe.',
    any: 'The pantomime horse is standing nose to tail with itself. It is as near as the two of them can get to talking.' },
  [[0], 'Tell each what the other one means', { win: ['“He means that he misses you,” you say, in both directions. There is a long silence in there. Then the whole horse trots.', { xp: 5, marrow: 3 }] },
    'The pantomime horse is talking, and you cannot get a word in. “You never said,” says the one end. “You never turned round,” says the other.']);
  again('prompter', {
    2: 'The head in the box has the good biscuits out, on a plate, with a napkin. He is not looking at you. You try not to read anything into that.',
    0: ['The head in the box moves his lips, and so do you. “The usual,” you both say. You had been going to say something else.', 'The head in the box holds up a fresh page for you. The “ow” has been moved to the top, so that you can get it over with.'],
    1: ['The man whose part you have has sent you flowers. The head in the box reads you the card. It is for your funeral, with the date left open.', '“Small,” whispers the head in the box when he sees you, and then: “but nicely shaped.” He has been thinking about what he said.'],
    any: 'The head in the box has marked your place with a ribbon. There is not a great deal of the book behind the ribbon.' },
  [[2], 'Ask who has the last line', { win: ['“You do,” he whispers. “It’s short.” He lets you practise until your knees have stopped, and then gives you the whole tin.', { heal: 15, xp: 3 }] },
    'By way of hello, the head in the box mouths your last line at you. You mouth it back. It has got to be quite a cheerful word.']);

  /* ==================== 13 The Drowned Library ==================== */
  again('lending', {
    1: 'The drowned scribe slides the same book over to you, open. Somebody has moved the finger on by a chapter.',
    0: 'The drowned scribe turns his ledger round. There is your address, and under it a small damp map of how to get there at night.',
    2: 'The drowned scribe stamps your card, your cuff and the back of your hand. Your next of kin have been in, he says. They asked how overdue you were.',
    any: 'The drowned scribe is at the desk, up to his chin in ink. It used to be his chest. “One each,” he says, rather carefully.' },
  [[1], 'Ask whose finger it is', { win: ['“A slow reader’s,” he bubbles. He finds you the rest of the man, under M, and lets you have him out until closing time.', { mana: 40, xp: 3, marrow: 3 }] },
    'The drowned scribe has got you a whole hand, so that you can keep five places at once. It turns the pages too, if you are polite.']);
  again('fines', {
    2: 'The card catalogue follows you for two aisles, and pretends not to. When you look round all of its drawers are shut. One of them is humming.',
    0: 'The card catalogue opens your drawer to show you that there is nothing in it. It shuts it. It opens it once more. You are both rather proud.',
    1: ['The card catalogue has done your sum again, and shows its working. There is a ring round the date. NOT INCLUDED, it says, very small.', 'There is a much smaller card catalogue in the aisle, finding its feet. It has the one drawer. It has put you in it, to know where you are.'],
    3: 'The card catalogue bows to you, and has to pick up some of its drawers. You are filed under R, for returned. Nobody else is in that drawer.',
    any: 'The card catalogue finds you between two shelves. The drawer is already open. The sum has gone up.' });
  again('spoiler', {
    2: 'The bookworm sees your fingers go up, and tells you with its face instead. It is a very good face. There was a ladder in it, and an aunt.',
    0: '“I am not so sure of the gardener now,” says the bookworm. “I had two pages stuck together.” It looks at you for some time. It has gone off its food.',
    1: ['The bookworm lies along the whole shelf, with wet eyes. “I’m on volume nine,” it says. “Nobody has done anything yet. It’s wonderful.”', 'The bookworm has an apron on. It has got to the end of the cookery book, and has a few questions for you. The first one is your weight.'],
    any: 'The bookworm is reading something about a gravedigger, from the back. It keeps looking up at you, to check.' },
  [[0], 'Ask who it was, then', { win: ['“You,” it says. “With the spade.” You ask what you got. It lets you read as much as it has left of the last page.', { xp: 8, marrow: 2 }] },
    '“I haven’t said a word to anybody,” says the bookworm, with its mouth full. It is eating the evidence. It has got as far as the spade.']);
  again('silence', {
    1: 'The three readers have their boots off too. Under the table, thirty blue toes wriggle at you. Nobody looks up.',
    0: ['There is a tin of lozenges open among the readers, and nobody says for whom. One of them clears his throat, very slightly, and looks at you with hope.', 'The three readers look up, all at once. SILENCE, says the sign, and there is a second one under it. That one says HIM.'],
    2: 'A note is going round, and it gets to you last. HE IS BACK, it says. Under that, in three hands: STILL DEAD, STILL DEAD, and NOT SO LOUD.',
    any: 'The sign says SILENCE. Under it there are three drowned readers and a fourth chair, with newspaper laid down in front of it for your boots.' },
  [[2], 'Write something back', { win: ['You put I HAVE HAD WORSE. It goes round twice. The sign shakes on its nail, and what was hidden behind it falls out.', { xp: 6, marrow: 4 }] },
    'The readers have had your note bound. It lies open between them. They turn the page over, and back, and all their shoulders go.']);

  /* ==================== 14 the parish at night ==================== */
  again('churchclock', {
    0: 'The church clock has crept back up to ten to four, slowly, so that you would not notice. There is a cockerel on the wall, waiting to be told.',
    1: ['The church clock has been given new hands. The parish had a collection. It holds them together, straight up, when you come by. So it is always midnight.', 'The church clock clears its throat when it sees you. One after another the windows in the street go dark. Nobody wants to be in.'],
    2: 'Your watch and the church clock have the same time. Nobody else’s does. You nod to each other, like two men who both work nights.',
    any: 'The church clock again. It has seen what you did last time, and it has not told anyone.' });
  again('ownwidow', {
    0: '“I told him that you called it a good service,” says the woman at the gate. “He says that you may do him again.” He is waiting by the beans.',
    1: 'The woman at the gate has a receipt book, and a pencil behind her ear. “He has died again,” she says. “I thought that I would ask for your terms first.”',
    2: ['The woman at the gate is wearing his hat. “He came back for his good things,” she says. “I told him that you had them. He was flattered.”', '“He still speaks of you,” says the woman at the gate. “It is only vowels now, but I can tell when he means you.”'],
    any: 'The same woman at the same gate. She has a candle for you this time, and is trying not to look pleased.' },
  [[0], 'Do him again', { win: ['You do him by the beans, with the same words. He joins in towards the end. She says that it was the best one yet.', { heal: 14, xp: 3, marrow: 2 }] },
    'There are three dents by the beans, side by side, and leeks in two of them. “He is choosing the hymns,” says the woman at the gate.']);
  again('opendoor', {
    1: 'The back door is open a hand’s width, with the key in it. There is a new mat. It does not say WELCOME. It says THANK YOU, AND THE BOLT AS WELL.',
    0: ['The back door, with the key in it. On the kitchen table there is new silver, with a small bell on every fork, and your note. Somebody has corrected the spelling.', 'The back door, with the key in it. The clock ticks. The snoring is in one part at a time now. They take it in turns, so that one of them always has an ear free.'],
    2: 'The back door, the clock, the kettle. It is still somebody else’s mug, but it has been turned so that the handle is on your side.',
    any: 'The same back door, the same key. The kettle is on. Upstairs two people are breathing the way one breathes when one is not asleep.' },
  [[2], 'Wash up after yourself', { win: ['You dry it as well. “Thank you, dear,” says one half of the snoring. There is something for you in the sugar.', { heal: 10, gold: 3, xp: 2 }] },
    'There is a mug on a hook by the back door, with a spade painted on it. Upstairs the snoring has moved over, and left a gap in the middle.']);
  again('gooddog', {
    0: 'The old dog on the doorstep puts its head where your hand is going to be. The one ear has worn quite smooth. Nobody else may do the other.',
    1: 'The old dog on the doorstep looks at you, and then for some time at your legs. It is working out which of those are on loan.',
    any: 'The old dog hears you, and gets up in stages. The tail has gone on ahead.' },
  [[1], 'Let it have the bone', { cost: { marrow: 4 }, win: ['It takes it very gently, by your end. Then it goes and gets you a better one. You do not know this man.', { marrow: 10, heal: 4 }] },
    'The old dog is asleep on the doorstep, with its chin on your bone. As long as it has that one, it seems to feel, you cannot have gone far.']);

  /* ==================== 15 the museum ==================== */
  again('emptycase', {
    1: 'They have wiped the card, but one can still make out “feed”. The cushion in the glass case is covered with crumbs. It is bigger than it was.',
    0: ['There is a bench in front of the empty case now, and a schoolboy on it. He has brought his friends. He has told them that you move.', 'The empty case has new glass in the side. “Kindly lent by”, says the card, and then “at large”. They have hung up a small net.'],
    2: 'There is a new cushion in the glass case, on a chain. “Kindly returned by”, says the card, and then there is a gap for you to do the decent thing.',
    any: 'The empty case again. The card has been updated. They have spelled your name right.' });
  again('audioguide', {
    1: 'The brass horn has found out more about the roof. It has the roofer’s letters. “You are the only one who stays for the gutters,” it says.',
    0: ['“Note the soft spot below the ribs,” says the brass horn, to the room. Several of the exhibits have folded their arms over it.', '“The stand behind you is empty,” says the brass horn. “To hear why, press the lever. To hear who, look at the shoes in front of it.”'],
    2: '“Gravedigger,” says the brass horn, when it hears you. “Common. Much repaired.” There is a third line now. It is about the smell.',
    any: 'The brass horn on its stand. “Welcome back,” it says. “The object behind you has been asking when you would be in.”' },
  [[1], 'Ask about the gutters', { win: ['There are nineteen. You lean on the stand and shut your eyes. Near the end it tells you where they keep the spare lead.', { xp: 5, gold: 4 }] },
    '“Shall we do the gutters?” says the brass horn, and drops its voice. The other visitors move on, as one does from a couple.']);
  again('lostproperty', {
    0: '“Found it?” says the attendant. Mostly, you say. He unrolls the plan. Your line is on it, and has gone on without you.',
    1: ['The attendant looks at what you signed for, and then into his book. “The other gentleman has been in,” he says. “He described it better.”', 'There is an empty stand behind the attendant, and in the tray for odds and ends a great deal of bandage. “Something small this time,” he says.'],
    2: 'What you handed in is by the door, under your name, with a rope round it. “And nobody has come for it,” says the attendant. He needs a moment.',
    any: 'Lost property. The man behind the desk has your umbrella. You have never owned one. He has a form.' },
  [[2], 'Come for it', { win: ['You describe it perfectly. He checks every word against the card, and lets you have it, and what people have thrown in.', { gold: 10, xp: 2 }] },
    'The place by the door is empty, but your name is still up, and so is the rope. People stand there for quite a while. It is thought to be about loss.']);
  again('schooltrip', {
    0: 'The dead children all have a hand up. They have been thinking about your talk. The first question is how one gets out. It is for a friend.',
    1: 'The dead children have drawn you, all together, on one long roll. You are winning for most of it. They have had to guess at the end.',
    any: 'The dead children are standing in line, with the rope. The smallest would like it known that he has not touched anything.' });
  follow('schooltrip', '@wound', 'Give the one who ticks six turns', { win: ['They all count along. He walks the whole line to the door, and for once nobody has to be fetched.', { xp: 5, heal: 8 }] },
    'The dead children go by in step, and they all tick, with their tongues. The clockwork boy is at the front. They let him have the end of the rope.');
  add('schooltrip', 'Answer the one about getting out', { need: { did: [0] }, win: ['“Elbows first,” you say, “and do not stop to read the stone.” They write it down. One of them underlines the elbows.', { xp: 7 }] },
    'There is a gap on the rope, and earth on all the other children. They look at the ceiling, with their elbows out. Nobody has seen anything.');

  /* ==================== 16 pets' corner ==================== */
  again('shoebox', {
    0: 'The two children have a much larger box now, and know your words by heart. “He was small,” says the girl. All three of you look at the box.',
    1: ['Somebody is snoring in the shoebox. “We check first now,” says the girl. She has a mirror for it. She holds it up to you as well.', 'There are four shoeboxes, and the same name on each. “Three of them were you,” says the girl. She says it as one says it to a colleague.'],
    2: '“Is there still room at the farm?” says the girl. She has the shoebox, and a goldfish, and an aunt. There is a packed lunch for each of them.',
    any: 'The same two children, the same shoebox. “He was only asleep,” says the girl. “He was very cross about it.”' },
  [[2], 'Tell them more about the farm', { win: ['There is a gate, you say, and apples, and nobody is ever called in. “You’ve been,” says the boy, and gives you the fare.', { gold: 3, marrow: 2, xp: 3 }] },
    'The farm is on the lid of the shoebox, in crayon: a gate, and apples, and next to the gate a man with a spade. He has not been drawn going in.']);
  again('fetch', {
    0: 'The dead dog is sitting where you stood to throw. He has the ball, and a hat, and the top half of somebody who would like his hat back.',
    1: ['The dead dog runs in, looks behind you, and runs out on the other side. The ball is by your boot. He is not cross. He is sure that he is getting close.', 'Another dead dog, with the same ball. He does not drop it. He puts it down, puts a paw on it, and looks at both of your hands.'],
    2: 'The dead dog has the ball ready, at the top of the stairs. He has put his blanket at the bottom. He has seen how you land.',
    any: 'He has brought the ball back. He has brought some other things as well, and laid them out in a row.' },
  [[0], 'Give the man his hat', { win: ['He thanks you, as far as he goes. The dog takes this for a throw, and fetches the legs. There is a purse in them.', { gold: 4, marrow: 3 }] },
    'The dead dog has the ball. Next to him is a man in a hat, held together with spit. He throws quite well, says the tail. It is not the same.']);
  again('birdcage', {
    1: '“Is that you, Edith?” says somebody under the cloth. “The girl has been in, but she never does the corners.”',
    0: ['The bird under the cloth is doing a judge. “And what did you do then?” it says, and then, in the nephew’s voice: “I would rather not say.”', 'Under the cloth somebody does the scream, and then footsteps, and then you, breathing. It has your breathing very well. It is waiting for the rest.'],
    2: '“Is that all?” says a voice under the cloth, and another one, lower down: “Is that all?” It has been teaching the mice.',
    any: 'The cage, with the cloth on it. The list of names has gone on to a second page. You are in it twice, once with a question mark.' },
  [[1], 'Be Edith', { win: ['“Night night,” you say, as Edith. A pause. “You left the iron on, dear,” it says, and tells you where the other rings are.', { gold: 5, xp: 3 }] },
    '“Edith’s here,” says somebody under the cloth, to somebody else under the cloth. There is a second perch in there. You are being looked at through a small hole.']);
  again('tins', {
    1: 'The lady with the tins has kept the spoon for you, on a string round her neck. Something looks out from under the dresser, and goes back to tell the rest.',
    0: ['The lady with the tins has put out nineteen saucers and an armchair. You can see nobody. Under everything, something has begun to purr.', '“They weren’t themselves,” says the lady with the tins. “They had never had anything with boots on.” Nineteen saucers, and they are all licked clean.'],
    2: '“You’ve kept your coat nice,” says the lady with the tins. She runs a thumb up your sleeve, and something in your throat starts to rattle.',
    any: 'The lady with the tins. She has put out twenty saucers this time, and she is looking at you, and at the twentieth.' },
  [[0], 'Sit down in the armchair', { win: ['You count nineteen of them, and then one that is a good deal heavier. By the end somebody has washed your ears.', { heal: 32, xp: 3 }] },
    'The armchair has taken your shape, and the lady with the tins no longer offers it to other people. There is a blanket on it. The blanket looks up.', 1]);

  /* ==================== 17 the cellars ==================== */
  again('tasting', {
    1: '“Still working?” says the blindfolded monk. You say that you are. He moves the three cups out of your way, for the cheese. It has a tonsure now.',
    0: ['The blindfolded monk has moved the cups round. He is pleased with himself. With a blindfold one can tell by the ears.', 'The blindfolded monk has laid down four dozen of the vinegar for you. What you said about it is on the label.'],
    2: 'The blindfolded monk asks how Brother Anselm is. You find that you know. He is well, and he is worried about the beans.',
    any: 'The same monk, the same three cups. He has forgotten which one was Brother Anselm, and so has Brother Anselm.' },
  [[2], 'Let Brother Anselm answer', { win: ['You open your mouth, and he says grace, and then where he put the key. The monk has to take the blindfold off, to wipe it.', { xp: 6, marrow: 3 }] },
    '“Good evening, both of you,” says the blindfolded monk. He has put out two stools. You sit on one of them. The other one creaks.']);
  again('lent', {
    1: '“Is it nearly over?” says the voice in the cask. He has given up sherry, daylight and his legs, he says, and feels all the better for it.',
    0: ['There is a new straw in the cask. “I did go home,” says the voice. “They had held the funeral. It was a nice one, and I did not like to spoil it.”', '“You ask him,” somebody whispers in the cask. “No, you ask him.” There are fewer of them in there than there were, and only one straw.'],
    2: 'There is a second straw in the bung, bent, the way you like it. “The abbot has moved it,” says the voice. “I told him nothing. I may have sung it.”',
    any: 'The same cask, the same straw. “I did look out once,” says the voice. “I did not care for it.”' },
  [[1], 'Ask what he would like for Easter', { win: ['“An egg,” says the voice, after a while. It is trying not to hope. It gives you the money for one, and for one for you.', { gold: 3, marrow: 3, xp: 2 }] },
    '“Is it the egg?” says the voice in the cask. You say that the hens are thinking about it. The straw droops a little, and then, bravely, comes up.']);
  again('angelshare', {
    1: 'The small fat angel has slid right down the cask, with its mouth still open for the tap. “More,” it says, asleep. Then, in Latin: “No more.”',
    0: ['The small fat angel has a quill behind one ear now, and an open ledger on its stomach. It is asleep with the tap in its mouth, but anybody can see that it is asleep at work.', 'The small fat angel sleeps with its elbows out. You still have the pattern of them. It turns over, and you find yourself behind a cask.'],
    2: 'There is a receipt pinned to the small fat angel, made out to a cross. Up there they would like to know who does your books.',
    any: 'The small fat angel is asleep on another cask. It is working its way along the row, and has nearly got to the good ones.' });
  again('treading', {
    2: 'The feet in the vat are waiting for you to give the time. They have got up a new one, with a turn in it, and there has been nobody to do it to.',
    0: 'The feet in the vat stamp twice when they see you. There is a gap between the second pair and the third. They point at your left boot.',
    1: ['The feet in the vat all have socks on. They used to have rings. They stand on one leg when you come near, and hide the other one behind it.', 'The feet in the vat wipe themselves on the rim before they turn to you. It is only manners. It took them a while to get you out from between the toes.'],
    any: 'Four pairs of feet, up to the ankles in the vat. They stop when they hear yours, and shuffle along to make room.' });
  follow('treading', '@legs', 'Say that he asks after them', { win: ['They stand quite still. Then they climb out, stamp a card twice, and find you the money for the post.', { gold: 4, xp: 4 }] },
    'One pair in the vat lifts a foot to you. It has a hospital label round the ankle. Somebody has drawn the rest of him on the back of it, to scale.');

  /* ==================== 18 the fleet in the sand ==================== */
  again('pressdesk', {
    1: 'The press ganger has the weevil on the barrel, on a saucer. “He wanted to know who had been asking,” he says.',
    0: 'The press ganger looks you up. You have been promoted twice, for not complaining. He bites another shilling, and puts it on the barrel.',
    2: ['A new press ganger sits behind the barrel, with a hand over his own name. “The last one is at sea,” he says. “He writes that it’s dry.”', 'An old woman has the barrel, the ledger and the club. “My son had this pitch,” she says. “Make your mark. I know my name when I see it.”'],
    any: 'The same barrel, the same ledger. “You never turned up,” says the press ganger. “Mind you, neither did the sea.”' },
  [[1], 'Take the weevil along', { win: ['He goes in your top pocket, and has something to say about every meal you ever had. By comparison you were lucky.', { heal: 10, xp: 3, marrow: 2 }] },
    '“Sir,” says the press ganger, and salutes your top pocket. Weevils rise quickly in the navy. You are down in the ledger as his transport.']);
  again('plank', {
    0: 'The mate has a towel ready. The crew are in their places, and have brought cushions. Somebody has drawn a wave in the sand.',
    1: ['There is a hatch over the hole in the sand, with a lock on it. “The captain has been home,” says the mate. “He’d like a word about the ceiling.”', 'Under the plank there is a dent in the sand, head first, with the arms out. The mate has put shells round it. “People ask,” he says.'],
    2: 'The plank is new. The mate has a bruise the shape of the old one. “Walk,” he says. “The word is walk. I have had it written down.”',
    3: '“Shipmate,” says the mate, and shakes your hand on the plank, which bends. He has never had to throw a friend in before. It is only two inches.',
    any: 'The plank again. The mate has raked the sand. “It’s nicer now,” he says. “People were landing in holes.”' });
  again('helm', {
    2: '“Aye aye,” says the captain, to be first. He has been keeping it for you. Two crabs on the rail have a claw up, more or less at the brow.',
    0: ['“Two pounds of haddock,” somebody calls overhead. “Two pounds it is,” says the captain, and steers. He has thought about what you told him. It was a test, he says, and he passed.', 'The captain has his back to the wall, and a noose over your place at the rail. “Only for the look of it,” he says. “We’re short of hands.”'],
    1: '“Where did you leave her?” says the captain. A foot to the left, you say. Overhead a man is telling his wife that the shop used to be nearer.',
    any: 'The captain, hard at the wheel. “Fog,” he says, with sand up to his knees. “It’ll lift.”' },
  [[2], 'Report', { win: ['“All hands dead, sir,” you say. “Very good,” he says. “Double the watch.” Nobody has brought him news like that in years.', { heal: 8, xp: 4, marrow: 2 }] },
    'The captain has doubled the watch. It is the same two dead men, standing further apart. “Anything new?” he asks you. “No, sir,” you say. “Splendid.”']);
  again('parrot', {
    1: '“Mind the step,” says the parrot. There is a step now. Somebody has had one put in, so that it should be true.',
    0: ['“Tell Rose,” says the parrot. You say that you have told her. It looks at your purse, and does the voice of a man saying nothing.', 'There is a dent in the beam, with some of your hat in it. “Is it loaded?” says the parrot, very sweetly, and gets behind the dead man.'],
    2: 'There is another parrot on the dead man, doing the first one’s voice. “It was a lovely shoulder,” it says. “I left him some of the ear.”',
    any: 'The parrot sits on another dead man, and does his voice now. “I’ll only be a minute,” it says. You take your hat off.' },
  [[1], 'Teach it another one', { win: ['“After you,” it says in the end, and then, all by itself, “sir”. The dead man has never sounded so well brought up.', { xp: 4, marrow: 3 }] },
    '“After you, sir,” says the parrot. “Mind the step.” At the bottom of the step there are two dead men, who both insisted.']);

  /* ==================== two things that go on somewhere else ==================== */
  thread('visitor', 0, '@legs', 'treading',
    'Four pairs of feet are treading grapes in a vat. A fifth pair is on its break round the back, and stands up when it hears you. You have sat by the bed of the rest of him.',
    'There is a fifth pair of feet at the vat now. It is thin, and has a hospital label on, and is on its break round the back. It leans out to look up at you, as far as feet can.');
  thread('treading', 3, '@legshome', 'visitor',
    'A patient is sitting up in bed, with a card. There are two purple footprints on it. “They have found work,” he says. “They say that you looked in.”',
    '“They’ve written again,” says the patient. The card has two purple footprints on it. He has it the right way up, so that they are walking towards him.');
  thread('windup', 1, '@wound', 'schooltrip',
    'A line of dead children, holding a rope. The one at the end ticks, and has plaster in his hair. He waves to you with his whole arm.',
    'There is one more on the school’s rope than there used to be. He ticks. They have shown him how to stand in line, and he has shown them how to go through a wall.');
  thread('schooltrip', 2, '@woundhome', 'windup',
    'A clockwork boy in a school cap has stopped with one hand up, as if he knew the answer. The label round his neck says NOT MORE THAN SIX.',
    'The clockwork boy has his hand out, and a satchel on his back. There is a gold star on the other side of the label. It is for counting.');
})(typeof window !== 'undefined' ? window : globalThis);
