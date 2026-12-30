/* Marrowdeep encounters, the second time, third part: the 42 meetings of the areas 19 to 27 and of the Left Luggage Office (29). Words and pay only.
   What the texts are, by which answer they are chosen and why none of them may speak of yesterday: js/data/encounters-again.js, which also has the other two helpers. Loads after encounters-skill.js.

   again(id, texts, more)       as there. Whoever has gone for good after an answer has somebody in his place, because the old answers are still on the card
   thread(from, i, key, to, first, later, more)   what he did there (answer i of from) shows in another area: a key that outlives a burial, the words of to for whoever meets it for the first time
                                and for whoever knows it, and one more answer [label, o, sequel] while it is open. Any answer over there closes it, and the ordinary sequels go on */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.encounters, STORY = MD.DATA.story;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const add = (id, label, o, sequel) => { const e = D[id]; e.again[e.choices.push(pick(label, o)) - 1] = sequel; };
  const again = (id, texts, more) => { D[id].again = texts; if (more) add(id, more[1], Object.assign({ need: { did: more[0] } }, more[2]), more[3]); };
  const thread = (from, i, key, to, first, later, [label, o, sequel]) => {
    STORY.keys.push(key); (STORY.marks[from] = STORY.marks[from] || {})[i] = [[key]]; (STORY.told[to] = STORY.told[to] || []).push([key, first, later]);
    add(to, label, Object.assign({ need: { flag: key } }, o), sequel); for (const c of D[to].choices) for (const r of [c.win, c.lose]) if (r) r.clear = [].concat(r.clear || [], key);
  };

  /* ==================== 19 The Bone Bakery ==================== */
  again('loaf', {
    2: '“You lay down again,” says the baker, without looking round. Your loaf has a crease across one cheek. You have one in the same place.',
    0: 'The baker has made you again, a size up, for the window. “People came back for seconds,” he says. “I did not like to tell them who it was.”',
    1: ['A card on the counter says SQUEEZED GOODS MUST BE PAID FOR. You can tell which loaves have money in them. They are looking at the ceiling.', 'The loaves are sitting along the edge of the counter, with their legs over it. The nearest one cracks its knuckles. It is a good crust.'],
    any: 'The bread counter again. Your loaf is still there, and has been marked down.' });
  again('ovendoor', {
    1: 'Knocking, from the oven. “That was ten,” says the voice. “I have had several tens by now. I have started to wonder about you.”',
    0: ['There is somebody new in the oven. “They say the last one got out,” says the voice. “They say it cost him his fillings.” You hear a tongue go round.', 'There is a brick against the oven door, and it is on your side. “You mean well,” says the voice. “It is only that I had just got it going.”'],
    2: '“No skewers,” says the voice in the oven, before you have said a word. “I have been draughty ever since.”',
    any: 'The same oven, the same knocking. “I have gone quiet in the middle,” says the voice. “Is that what one wants?”' },
  [[1], 'Tell him what he smells of', { win: ['Rosemary, you say, and a little of Sunday. It is quiet in there for a while. Then, very softly: “Go on.”', { heal: 8, xp: 4, marrow: 2 }] },
    'The voice in the oven asks what he smells of today. Thyme, you say. He takes it for the other one, and is silent for a good while.']);
  again('miller', {
    2: 'There is a third box on the form now, and it says “see margin”. The margin goes on for four pages. All of it is about you.',
    0: ['The miller has you by the wrist as soon as you are in reach. “Still going,” he tells the sack. Something in the sack says that it was told the same.', 'The miller has his pen out, and the stones are turning already. “Take your time,” he says. “I took mine.”'],
    1: 'Your toe is on top of the nearest sack, for show. The miller looks at your boot, and at how much room there is.',
    any: 'The same miller, the same two boxes. “It is not a hard question,” he is saying, to somebody in the hopper.' },
  [[2], 'Tick “see margin”', { win: ['The stones stop by themselves. He did not know that they could. You both listen to it for a moment, and then he pays you for the moment.', { marrow: 4, xp: 4 }] },
    'There is a stool beside the mill, marked VARIES. It is for you. The miller sits on it himself, some Thursdays, to see what it is like.']);
  again('gingerhouse', {
    1: 'The porch that you two put up has gone as well. He has a list of everybody who knew about it. It is a short list, with icing on it.',
    0: ['The householder has put down traps for the woodworm. They are about your size. One can never be sure, he says, how big it gets.', 'There is still no porch. There is a chair across the road, for you. “You can look,” he says, “with your mouth shut.”'],
    2: 'The house has a new roof, and it is liquorice. He was told that nobody likes liquorice. He stands under it with a pencil, and watches your teeth.',
    any: 'The gingerbread house. The back steps have gone too. He looks at you, and at your pockets, and at what is under your nails.' },
  [[1], 'Read him his post', { win: ['It is from his sister. She asks whether he still lives in that thing, and what he does about rain. He lets you keep the stamp.', { gold: 5, xp: 4 }] },
    'The householder sits in the gap with a pen. “Dear sister,” it says, “about the rain.” He looks up at where the sky would be, and sucks the pen. It is barley sugar.']);

  /* ==================== 20 The Sunken Dome ==================== */
  again('eyepiece', {
    1: 'The telescope comes down for you, and shuts its eye to be polished. There is a new thumbprint on it. You suspect that it did that itself.',
    0: ['You wave at the ceiling before you go near the telescope. It is only manners. One of you is always looking.', 'The telescope is trying to pass for a pipe. Something very far off has asked it who that was, and it has not said.'],
    2: 'A telescope as long as a street. It looks rather short to you, and a good way off. That ring has never quite come off your eye.',
    any: 'The long telescope again. It has turned round since last time, and the stool has been moved up for you.' });
  again('starclerk', {
    1: '“Margaret has been in,” says the clerk. He has gone rather pink. “She says that one would have done.”',
    0: 'The clerk finds your star for you. It has moved, he says. It has gone to be nearer to the page about holes.',
    2: ['The clerk has sold the piece of ceiling that you sold him. A couple are standing under it, hand in hand. It is mostly cloudy, he tells them.', 'The clerk has the whole ceiling down in the book, a yard at a time, with OURS against each. He blots it without taking his eye off you.'],
    3: 'The clerk has had a letter about THE ONE WITH THE NICE BOOTS. It is from the one with the boots. He says thank you, and what about the hat.',
    any: 'The star clerk has three left. He looks up, and crosses one out. The other two, he says, are only there so that it looks like a shop.' },
  [[1], 'Ask which one is really hers', { win: ['He points without looking, the way one does at a light switch. It is not a bright one. It is the one that he turns the lamp down for.', { heal: 9, xp: 4 }] },
    'The clerk has the lamp turned down already. “She is late tonight,” he says, and watches the rock as if she had never been late before.']);
  again('horoscope', {
    2: 'DO NOT ENTER, writes the brass heaven, and shows you a list of other people born under it. None of you, it writes, do well with doors.',
    0: ['YOU WILL COME INTO MONEY, says your chart, as it always has. The heaven has hung the money higher up, so that it has more time to come true.', 'YOU WILL BE STRUCK BY SOMETHING HEAVY has been entered under Successes. The brass heaven has had Saturn polished, and brought down by an inch or two.'],
    1: 'The spade on your chart has a good long handle by now. The heaven asks you not to die on the left for a while. It would spoil the grip.',
    any: 'The orrery has kept your chart. It has filled in one more box since last time, in pencil, out of tact.' },
  [[2], 'Ask who you would go with', { win: ['KEEP LEFT, it writes. It goes round once more, and crosses that out. NO EXIT, it writes, and wishes you both every happiness.', { heal: 6, xp: 5, marrow: 2 }] },
    'The brass heaven has done a chart for the wedding. NO EXIT has not replied. That is how they say yes, it writes.']);
  again('comedown', {
    2: 'The star has dug a second crater next to its own. It is a small one, with a rail round it and some hay. “In case,” it says.',
    0: ['“Not money,” says the star, and turns its collar up. “I can still feel where that lump was.” It has moved the others round to its far side.', 'The star has nearly gone out. Then it sees you, and it comes back on. “Say it,” it says. “Go on. Say money.”'],
    1: 'The star is down to one a day, after meals. “I wrote home about you,” it says. “They are all looking for somewhere to land.”',
    any: 'The fallen star, in its crater. “I was somebody’s lucky one,” it says. “He pointed. I took it personally.”' },
  [[2], 'Wish for the pony', { cost: { life: 7 }, win: ['It is about as big as a cup, and it is on fire. It follows you out. The star watches you both go, and has something in its eye.', { buff: ['A very small pony', 'flame', 5, [['burnChance', 'add', 12], ['moveSpeed', 'inc', 15]]] }] },
    'The star asks after the pony. It is well, you say. The star looks at the holes in your coat, and nods, and lights another one.']);

  /* ==================== 21 The Glass House ==================== */
  again('produceshow', {
    2: 'The leeks straighten up when they see you. The one that came last has washed. You have made it very hard to judge them, says the judge.',
    0: ['The leek that beat you is on the table again. It has had work done, says the judge, and he will be looking into it.', 'The compost has won a prize. You were very nearly in it, says the judge, and he feels that you ought to know.'],
    1: 'What you slipped him has a class to itself now, and there are two others in it. Somebody has been growing them.',
    any: 'The same judge, the same table, fewer leeks. “Entries are still open,” he says, and gets out his tape.' },
  [[2], 'Say something nice about the judge', { win: ['Nobody has ever entered him for anything. He turns round, and spends a while measuring something that he has measured.', { gold: 5, xp: 4 }] },
    'The judge has pinned a ribbon on himself. It is a small one, for third. He did not want there to be talk.']);
  again('centuryplant', {
    1: 'The man in front has asked everybody to nudge him. They have. He is black and blue, and has moved his chair next to yours for the peace.',
    0: 'The great bud is shut again. Nobody will sit next to you. It all comes back to them, they say, when you move.',
    2: ['There is a new front row. You can tell that it is new, because they still have their shoes. The bud is holding itself shut with a leaf.', 'The bud has a seam up one side, done in green thread. The crowd have asked for you to be seated behind a pillar.'],
    any: 'The great bud, and the same patient crowd. One of them has moved his chair forward. It is quite a thing to see.' });
  again('lilyhat', {
    0: '“It’s the one who minds,” says the hat. Word has gone round the lilies. They have all come over, and there is a great deal more to mind.',
    1: ['There is a new man under the hat. “I have had the position since somebody pulled out the last one,” says the hat. “I am told that he fitted in a bucket.”', 'The straw hat has a second hat on top, tied on with string. “I am working,” it says. “I only mention it.”'],
    2: 'The pond is a good foot lower than it was. “I was in the middle of that,” says the hat. The lilies have to stand up now, and they are not used to it.',
    any: 'The straw hat is a little further out. “They have come on,” it says, of the lilies. “I have gone the other way.”' });
  again('grafting', {
    2: 'The head gardener has both of your hands in his notebook, drawn very nicely, with a dotted line at the wrists. “Only when you have finished with them,” he says.',
    0: 'The head gardener takes your arm and snips at it while he talks. He does not ask. He had hoped that you would be further along, he says.',
    1: 'Your old leg is in a pot by the window. It has taken. It is putting out a foot.',
    any: 'The rose has taken beautifully. It is the man that is wilting, says the head gardener. Have you anything spare?' },
  [[1], 'Talk to your old leg', { win: ['You tell it about the stairs. It turns a little towards you, the way they do with the light. You had not known that you missed it.', { heal: 10, xp: 4 }] },
    'Your old leg has outgrown the pot. It stands by the door and taps. It knows your step, says the head gardener. It did half of them.']);

  /* ==================== 22 The Nursery ==================== */
  again('storytime', {
    0: '“He always goes when you come,” it whispers, with all nine eyes. “And then he comes when you go.” It is very close to something.',
    1: ['“Do the gravedigger,” it whispers. It has the story by heart as far as the second body. It has never found out who did it, and it is looking at your boots.', 'There are two of them in the bed. The big one has brought the book. It would like the voices again, and would like you to think about them first.'],
    2: '“Is there anybody under there?” it whispers. You look. Nobody. There is a space where a fifth one would go, and somebody has swept it.',
    any: 'The same nine eyes over the same blanket. “It’s you,” it whispers. “There was a man here. I saw his boots.”' },
  [[0], 'Show it one of his boots', { win: ['You stand it by the bed, empty. It is looked at for a long time. “Then he is only half here,” it whispers, and sleeps.', { heal: 10, xp: 4 }] },
    'It has the boot in the bed with it, under one arm. “He has to hop now,” it whispers. “I would hear him.”']);
  again('teaparty', {
    0: 'The bear has got out the good cups, which are smaller. He fills yours to the very brim with nothing, and they all watch to see if you spill it.',
    1: ['The bear has a cosy on the pot, and both paws on the cosy. “Milk?” he says. He does not move them.', 'The doll is pouring now. “We do not talk about what is in things,” she says, and gives you a cup of what everybody else is having.'],
    2: 'There is one biscuit on the plate. They have sat you where you cannot reach it. All three of them have misjudged your arms.',
    any: 'The tea party again. Your chair is still out. The bear pours you some more of the nothing.' },
  [[2], 'Put a biscuit back', { win: ['You had one in your coat. There is some coat on it. The skull says that it is the thought that counts, and that it can see the thought.', { heal: 11, xp: 4, mana: 20 }] },
    'Your biscuit has a plate to itself, and a doily. It is offered round. Everybody says that they could not possibly, and they look as if they mean it.']);
  again('smallhouse', {
    1: 'The small gravedigger is in bed already, with one eye open. It would like to know who does the light, up there. So would you.',
    0: 'The small gravedigger is at the top of its stairs with its hat on. It puts both arms up to be lifted. A moment later, so do you.',
    2: ['All of the houses inside the house have been shut up for the winter. Something very small is nailing a board over a window. You can just hear it swear.', 'The small gravedigger has an umbrella up, indoors. When you lean over the roof it opens another one.'],
    any: 'The doll’s house again. The small gravedigger is bending over a smaller one, with one finger out. You decide to stand quite still.' });
  again('naughtycorner', {
    1: 'There are two marks on the wall, a big one and a small one, at the height of the noses. The demon has not let anybody else use yours.',
    0: ['There is a smaller demon in the corner. “He told me about you,” it says to the wall. “He said to look sorry, and that somebody comes.”', 'The demon shakes its head at the wall before you have opened your mouth. “It is five hundred now,” it says. “That was you being kind.”'],
    2: '“I have remembered some more of it,” says the demon to the wall. It gives you a moment, so that you can take the step to the left first.',
    any: 'The demon, still facing the wall. “Don’t look at me,” it says. “They add a year every time.”' });

  /* ==================== 23 The Last Hotel ==================== */
  again('frontdesk', {
    2: 'There is another message for you, from you. It says that the first two were for later, and that the third one still stands.',
    0: 'Your room is taken, says the clerk, by you. You have not come down yet. He turns the book round, and speaks very quietly.',
    1: ['Your name is back in the book, and so is the line that you put through it. The line has a key, two towels and a breakfast. It is no trouble at all, says the clerk.', 'Your name in the book has been gone over in brass. The clerk rests one hand on the bell, only rests it, and asks how your arms are.'],
    any: 'The front desk. You are in the book again, one line further down. The clerk has kept your key warm.' },
  [[0], 'Ask not to be woken', { win: ['He writes DO NOT DISTURB on a card and hangs it on your coat. Several things read it on their way to you, and go round.', { ward: 13, xp: 3 }] },
    'The clerk puts a finger to his lips. You are still asleep, up there. You have had an egg sent in, and somebody has eaten the top of it.']);
  again('wakeupcall', {
    1: 'The telephone rings. “Leave it,” says somebody behind the nearest door, in the voice of a person who has come to rely on you.',
    0: ['The telephone is ringing. You know who it is, and what he is going to say. You stand up straight before you go anywhere near it.', 'The telephone rings in a tone of voice that you know. It has remembered your cousin, and everything that he made of himself.'],
    2: '“Kitchen,” says the telephone. You have not picked it up. “The same again, sir? We never did find out what it was.”',
    any: 'The telephone again. It rings once, stops, and waits to see who will be the bigger person.' });
  again('nightbar', {
    1: 'The barman has looked into it. There is a bottle behind him that says WATER. It has a cork, and a year, and a small picture of a cow.',
    0: '“The usual?” says the barman. By now it is. He pours with one hand and writes with the other, and it is the other one that looks tired.',
    2: 'You have never been in here before. The barman asks for the hat back. He says that it is what they all say, and that it is why they come.',
    any: 'The barman has kept your stool dry. It is the only one that is. “The usual?” he says.' });
  again('hotelbill', {
    2: 'The waiter has the bill, and a chair for you, for the looking. In all his years, he says, nobody has looked at one so thoroughly.',
    0: 'The waiter has had nowhere to go since you paid. He has been through it all once more, and has found you a spoon. He looks so hopeful.',
    1: ['There is one peanut on the bill. It was under the stool, says the waiter. He has been back, on his own time.', 'The peanuts are down singly now, each with the hour that it went in. The witness has signed the page. She has not stopped looking at your mouth.'],
    3: 'The waiter has unrolled the bill as far as the bar, and nothing is there. He runs his thumb over the empty part, up and down. He has never seen one.',
    any: 'The waiter, out of breath. There has been a small addition. It is longer than the bill was.' });

  /* ==================== 24 The Underside ==================== */
  again('lowering', {
    0: 'A coffin comes down, stops level with your hands, and waits. They have got to like how it goes at this end. You are getting all the heavy ones.',
    1: ['A coffin comes down an inch at a time, with four men and a horse holding on to it from above. You can see daylight, and not one hat.', 'They use chains now. “Mind your head,” somebody calls down, and then, after a moment, “Not you, Father.”'],
    2: 'The lid is off this one, and there is a seat in it. “Is he on?” somebody says up there. “I am not looking this time,” says somebody else.',
    any: 'Another coffin on its way down. “Was that a hand?” somebody says up there. “Keep singing,” says somebody else.' },
  [[2], 'Tie a note to the rope', { odds: 50, help: ['wit', 32],
    win: ['You write that you will be up shortly. The rope comes back with everything that they had on them, and a request.', { gold: 13, xp: 3 }],
    lose: ['You write that you will be up shortly. There is a silence. Then the earth comes down, the whole heap, with the flowers on top.', { hurt: 9, xp: 4 }] },
    ['There is a basket on the rope, next to the coffin, with something in it for you. They have worked out that it is cheaper.', 'There is a card on the underside of the coffin, where only you would see it. It says NO MORE LETTERS. All of them have signed it.']]);
  again('moleagent', {
    1: '“The gentleman has moved,” says the mole, and shows you the hole. You look. “Over,” says the mole. “It is for sharing now.”',
    0: '“And no trouble with the door?” says the mole. You show him the key, and he is delighted. “You would not believe,” he says, “what I hear about doors.”',
    2: ['The mole has a bucket under everything, and one under himself. “Character,” he says, before you can point.', 'All three brothers are showing people round the hole. They stand shoulder to shoulder where the damp is, and they smile.'],
    any: 'The same mole, the same hole. “It has been reduced,” he says. It has. He has filled some of it in.' },
  [[0], 'Ask for the door', { cost: { gold: 7 }, win: ['He finds you one. There is nothing behind it, but the key turns, and you have never had that before. You take it with you.', { buff: ['A front door', 'door', 5, [['armour', 'inc', 20], ['block', 'add', 5]]] }] },
    'There is a bell by the hole now, for when your front door is at home. People ring it, and wait. The mole says that the area is coming down very nicely.']);
  again('bellpull', {
    0: 'The old man hands you the string without a word, and sits. They have learned to eat through it, he says. He finds that rather hurtful.',
    1: ['The old man has a new string, and company. The man who came to see about the noise never got back up. “He takes the evenings,” says the old man.', 'The old man has put a mattress down, for the neighbours. He looks at your arms, and at the ceiling, and holds the string a little higher.'],
    2: 'The old man changes hands on the string, so as to have the right one free. He has not finished shaking yours. You can feel each of the screws.',
    any: 'He is still at it. He has worked out most of a waltz. “I think that they are dancing,” he says.' },
  [[2], 'Ask to see the lid', { win: ['He has kept it. You run a thumb over the screws. Could they have been any tighter, he asks, and you have to tell him no.', { marrow: 5, xp: 5 }] },
    'The old man has made a table of the lid. He has left the screws in it, all of them. It would have been a pity, he says. He has your cup out.']);
  again('wormdinner', {
    2: 'The worms are sitting with their heads bowed. They do not like to begin without you any more. The one at the end has got very thin.',
    0: 'The long plate has a chalk line on it, where you used to come up to. “He will fill out,” says the one with the monocle.',
    1: ['They have had boots again since, and it was not the same. They want to know what you put on yours. “People,” you say, and it is written down.', 'The one with the monocle is on soup. It has been soup since your boots, he says, and he says it to every spoon.'],
    any: 'The same three worms, the same long plate. “We said seven,” says the one with the monocle. “We have started on the bread.”' },
  [[2], 'Say the long one', { win: ['You thank the farmer, the rain, and whoever is under the cloth. “Amen,” says whoever is under the cloth. You are given his share.', { heal: 15, xp: 3 }] },
    'The worms bow their heads, and so does the main course. He asks if you would do the one with the rain in it.']);

  /* ==================== 25 The Waiting List ==================== */
  again('yourstone', {
    1: 'Your stone says GRAVEDIGGGER now. He looked into it, says the mason, and you had been one short. This ought to cover it.',
    0: ['Your date is still in chalk. The mason asks you not to lean on it, and not to go out when it rains.', 'Your stone still says this afternoon. The mason moves his lamp a little nearer, and looks at you. He hates to leave a thing half done.'],
    2: 'Your stone has an angel, an anchor, and two more verses than you paid for. He could not stop, says the mason. They are all about the anchor.',
    3: 'The mason has been to look at your other stones, all {deaths} of them. He did not think much of the third. You were in a hurry that week, you tell him.',
    any: 'Your stone again. He has cut the first figure of the year. He says that it is only a guide, and does not look up.' },
  [[1], 'Ask for the extra G', { win: ['He chips it out for you in one piece. You have two of them now. They knock together in your pocket like people with a lot in common.', { marrow: 4, xp: 4 }] },
    'Your stone says GRAVEDIGER again. The mason puts down his chisel. He can go on like this, he says, for as long as you can.']);
  again('nowserving', {
    0: 'They have started the numbers again from the beginning. The board says 0005. All three of them are looking at you, and one of them is smiling.',
    1: ['There are two of them, and a hat on a chair. The board says 0014. One of them is asleep, but she has put a foot out, so as to notice.', 'The old lady at the end has her eyes shut and her stick across her knees. Her ticket is in the other hand, held out, for you to try.'],
    2: 'All three of them have their purses open. The bidding starts while you are still in the doorway. You have not said that you are selling.',
    any: 'The same three people, a little dustier. The board has gone up by one. Nobody wants to talk about who it was.' },
  [[0], 'Go up when they call you', { odds: 50, help: ['resolve', 32],
    win: ['“You are early,” says the hatch, “by some way.” It gives you your fare home. It is a long way home, by the look of it.', { gold: 13, xp: 3 }],
    lose: ['“You are late,” says the hatch. “We have sent somebody out for you.” He had got as far as the corner.', { fight: { who: 'waitinglist_ticket', rank: 'elite', name: 'Somebody sent out for you' } }] },
    ['The hatch opens an inch as you go by. “Still early,” it says. The three on the bench look at you the way people look at somebody’s nephew.', 'The hatch is shut. The card on it says OUT LOOKING FOR NUMBER SIX. The three on the bench point at you, all with the same finger.']]);
  again('fathead', {
    1: 'The widow has remembered some more things that he was like. None of them would have gone on a stone. “Sandwich?” she says.',
    0: ['BELOVED FATHEAD, says the stone. The widow has had it put back. She did try, she says, but she could not cry at the other one. It was nobody she knew.', 'BELOVED FAT, says the stone. People have started to leave cake. The widow says that he would have liked that, and that it changes nothing between you.'],
    2: 'The widow has had another one made, and it has come out the same. “I begin to think that it is him,” she says. She looks round your back for the first.',
    any: 'The widow, and a new stone. It says LOVING HUSBANDRY. “They are doing it on purpose,” she says.' });
  again('lifemodel', {
    0: 'There is a row of angels along the wall, and all of them have your knees. They go very well, says the mason. Nobody asks for the kneeling ones any more.',
    1: 'Your angel is finished, on one leg, forgiving everybody. He would like another to stand next to it, says the mason, and this one ought to mind a little.',
    2: ['The mason has put out a block of marble for you, and a sieve. He has been through all of the others himself. There was nothing in them but angels.', 'The angel has been given another nose. It is not one of hers. She is looking at you down the whole length of it.'],
    any: 'The mason has got past the knees. “It is the elbows now,” he says, and looks at your sleeves.' });

  /* ==================== 26 The Bone Orchard ==================== */
  again('fruitpicker', {
    1: 'The old woman is up the ladder before you have hold of it. She does not look down to see if you are there. It is either trust, or her neck.',
    0: ['The old woman has put one by for you. “It asks who it was that knocked,” she says. “It says cold hands, and that your mother always said so.”', 'The tree stops talking as you lift your knuckles. “Don’t answer it,” says somebody near the top. “That’s him.”'],
    2: 'The old woman has another basket ready. It is humming the part that yours did not know. “I would not like to split them up,” she says.',
    any: 'The same tree, the same old woman. She knocks on your head in passing, listens, and says “Not yet.”' });
  again('crowparty', {
    1: 'The crows have started on a second one. It has your hat, your coat, and rather a lot of your expression.',
    0: ['The person has both arms where they go, and waves to you. The crows have found another pair since. They have been waiting for somebody to ask.', 'The crows have tied its hands behind its back. They hop to one side when you come in, so as not to be standing between the two of you.'],
    2: 'What you gave them is still on its chest, about where the heart goes. They have buttoned a coat over it. There are magpies about.',
    any: 'The crows have finished the legs. There are three of them, and nobody wants to be the one who says so.' },
  [[1], 'Do its collar for it', { win: ['It stands up a little straighter. The crows look at one another. It had not struck them that it was somebody who would like that.', { heal: 9, xp: 4 }] },
    'It has its chin up when you come in, and holds still. The crows have tried the collar themselves. It only wants you, they say, in crow.']);
  again('waspkeeper', {
    2: 'The wasps are out to meet you before he has his veil down. They go through your teeth again, and there is some discussion. They had one more, last time.',
    0: ['The cousin with the bees does not come round any more. “We are even,” says the man in the veil. He is looking for somebody else to be even with.', 'The man in the veil sees you, and points at the hives, and raises one eyebrow. It is a very large eyebrow. You do not ask him again.'],
    1: 'The wasps have never quite got over that puff, he says. They hang about, and ask what it is all for. One of them has given up stinging. He worries.',
    any: 'The waspkeeper again, with one hand the size of a ham. “They know me now,” he says. It has not helped.' });
  again('handswing', {
    0: 'The hands have the swing ready. One of them pats the seat for you, and then pats a little further back, for whoever it is that always stands behind you.',
    1: ['There are two new hands on the ropes, in gloves. They have heard about the wall. When they think that you are not looking, they point at it.', 'The hands are holding the ropes very tightly. When you come near, one of them lets a finger go, and wags it.'],
    2: 'The hands have three fingers up before you can say anything. They have been thinking about the distance. There is a small flag on the wall.',
    any: 'The swing is moving, with nobody on it. The hands are only keeping it warm. They can say that with one thumb.' },
  [[0], 'Hold hands', { win: ['Nobody says anything. One of them is warmer than the other. After a while they give you yours back, and close it for you.', { heal: 11, xp: 4 }] },
    'One of the hands lets go of its rope as soon as it sees you. It waits there, open, at about the height of yours.']);

  /* ==================== 27 The Drain ==================== */
  again('roundpiano', {
    1: 'The piano comes round. The corner of the page is up already, for you. You turn it. You find that you have been counting to ten minutes all this time.',
    0: ['The piano comes round. He is playing your waltz. Two of the mussels have opened since, and it is a better waltz, but your boots have noticed.', 'The piano comes round. He breaks off, and changes to the one from your funeral, out of manners. He has written another verse, and you are in it.'],
    2: 'His glass comes round before he does, all by itself. The crab is sitting in it. It has got what you gave him, and it is saving up.',
    any: 'The piano again. “You could set your watch by me,” says the pianist. You look for it. He is wearing it.' },
  [[1], 'Take the left hand', { odds: 52, help: ['finesse', 30],
    win: ['He moves up. You only know the one note, but it turns out to be in nearly everything.', { heal: 10, buff: ['Your one note', 'star', 3, [['attackSpeed', 'more', 8]]] }],
    lose: ['He moves up. You had not known that there were so many of them down at that end, or that one of them was a crab.', { hurt: 7, xp: 4 }] },
    ['He comes round at one end of the stool, with the other end free. When it gets to your note he leaves it out, and looks at you.', 'He is sitting in the middle of the stool. The crab has the left hand now. It is no better than you were, but it practises.']]);
  again('ringrat', {
    1: 'The rat moves along on its brick. It has put the thrown ones together, at the quiet end of the string. “They do better in company,” it says.',
    0: ['“He dropped it,” the rat tells everybody who comes by, and points at you. “Behind the bath.” You are the only happy ending that it has.', '“It was overarm,” says the rat, as soon as it sees you. “I have had it looked into.” There is a small drawing, with a window in it.'],
    2: '“She has written,” says the rat. It has the letter on the string, in the place of the ring. “She sat up in bed, and she asks what you meant by it.”',
    any: 'The rat with the string. It lifts the glass to its eye, looks at your hand, and moves you down the list.' },
  [[1], 'Ask which one it likes best', { win: ['It goes along the whole string, and stops at a tin one. “He could not afford to throw it,” it says, and has to clean its glass.', { heal: 7, xp: 4, marrow: 3 }] },
    'There is a small gap on the string, where the tin one was. The rat sees you look, and puts one paw behind its back.']);
  again('stucktoe', {
    1: 'The toe has a sock on. The sock is shaking already. “I have not started,” says the voice from a long way up. “It is only that I heard your boots.”',
    0: ['The toe has been soaped. “I thought that it might go in easier,” says the voice. “I have put the rent somewhere else.”', 'The toe goes stiff at the sound of you. “Is that the one who pushes?” says the voice. “I ought to tell you that I have run a bath.”'],
    2: 'There are five pipes, with a toe in each. “I told the others about your edges,” says the voice, from a long way up.',
    any: 'The toe is back in the pipe. “It is only me,” says the voice. “I wanted to see if it would do it again.”' },
  [[2], 'Do the whole foot', { cost: { life: 6 }, win: ['You do them in order of size. It takes most of a night. You come away with a set, and the smallest one is for fish.', { buff: ['A set of knives', 'claw', 5, [['attackSpeed', 'more', 7], ['critChance', 'add', 6]]] }] },
    'There is only the one toe in the pipe, and it is beating time. “I have been out dancing,” says the voice. “I had to tell somebody.”']);
  again('bigduck', {
    1: 'The duck goes by. Four people are walking after it, in step, with wet knees. The last of them looks round, and leaves a gap.',
    0: ['The duck slows down as it passes you. There is a flat place behind the neck, about as wide as you are. It does not look at you, and it does not look at the grating.', 'The duck goes by, rather low in the water. There is a line painted round it, and above the line, quite small, it says ONE.'],
    2: 'The duck goes by without a sound. A good many things have turned round already, to save time.',
    any: 'The duck comes round again. It has not changed its expression. You find that you have been working on yours.' });

  /* ==================== 29 The Left Luggage Office ==================== */
  again('ringonce', {
    2: '“He is not ringing again,” says somebody behind the shutter. “Well, give him something,” says somebody else. A coin comes out, on the end of a ruler.',
    0: ['The shutter is up by the width of a hand. The hand is out already. It is feeling along the counter for yours.', 'The bell has a sock over it. “Ring once”, says the card, and “ONCE”, in red, and then, in very small letters, “it has not stopped yet”.'],
    1: 'Your summons is up on the shutter. They have your second ring as evidence. It is in a jar, next to the bell, and you can still hear it.',
    any: 'The same bell, the same card. Somebody has underlined “once” again, and gone through the paper.' });
  again('yourcase', {
    1: 'There is a tag on your suitcase, in your handwriting. NEXT TIME, it says. It is an old tag, and there is a long row of ticks on the back.',
    0: 'The suitcase has been packed again, with two shirts and a whole cheese. You seem to have thought that you looked thin.',
    2: 'There is a note in your suitcase. “And then right”, it says. Under that you have written “No”. You are glad to have missed it.',
    any: 'Your suitcase again. It has been packed a second time, more carefully. Somebody has folded the shirt.' },
  [[1], 'Put something in it for next time', { cost: { gold: 6 }, win: ['A candle end, a pair of socks, and an apple. You feel looked after already, and it has not even happened yet.', { buff: ['Provided for', 'chest', 5, [['maxHp', 'more', 9], ['regenPct', 'add', 0.25]]] }] },
    'Your suitcase is a little heavier. The socks have been worn, and washed, and there is an egg in one of them. You do not remember an egg.']);
  again('lasttrain', {
    0: 'She is on her bench. “It is just coming,” she tells the seat next to her. “I have it from the gentleman himself.” The seat looks relieved.',
    1: ['There is another lady under the clock, in a smaller hat. “I hear that the last one gave up,” she says. “I have brought a lunch.”', 'She is on her bench, with a trunk on one side and a hatbox on the other. Both lids are open a little. “They would like to hear it again,” she says.'],
    2: 'She has folded a shawl on the rail, where your ear goes. “Do say,” she says, “if it is the one with the dining car.”',
    any: 'She is still on the bench. She has got out her sandwiches, and has put one aside with your name on it.' },
  [[0], 'Wait with her', { win: ['The clock does what it can. Once there is a whistle, a very long way off, and neither of you says that it was the wind.', { heal: 11, xp: 4 }] },
    'She takes her bag off the seat next to her. “It came, you know, while you were out,” she says. “I told them that we would take the next one.”']);
  again('weighed', {
    1: 'There is another card sticking out. It is not yours either. “You will be late,” it says, “and somebody will have read this first.”',
    0: 'A card is out before you have found a coin. “You met him, and you hit him,” it says. “There is no need to thank me. There is a short one next.”',
    2: ['The machine still has you down as a parcel. It would like to know why you are not at the address, and whether you are the right way up.', 'The machine says a weight as you come in, and then it says another one. You are the first. The second is going up.'],
    any: 'The weighing machine. “You again,” says the card, before you have put anything in.' });
  again('lotnine', {
    1: 'You are lot nine. “Withdrawn once for lack of interest,” the auctioneer reads out. “It has had a haircut since,” he adds. You feel, and you have.',
    0: 'You are lot nine. “One gravedigger,” says the auctioneer, “one owner.” Everybody turns to look at the owner. You sit up straight, and you wave.',
    2: ['Nobody in the room is moving. They have all heard what you got for one scratch. There is a man at the back with a fly on his nose, and he is crying.', 'Lot ten has a seat in the front row these days, and a paddle. Whatever you look at, it bids.'],
    any: 'The same auction. You are lot nine again. The reserve has come down.' },
  [[1], 'Say a word for lot nine', { odds: 52, help: ['wit', 30],
    win: ['“Good in the dark,” you call out. “Own spade.” Two hands go up. You are so pleased that you forget to be sold.', { gold: 11, xp: 3 }],
    lose: ['“Good in the dark,” you call out. “Going,” says the auctioneer, and knocks you down, with the hammer.', { hurt: 9, xp: 4 }] },
    ['“Lot nine,” says the auctioneer. “Good in the dark, own spade.” It is in the catalogue now. Several people have come about the spade.', '“Lot nine,” says the auctioneer. “Some damage to the head.” He has the hammer by him, and asks whether you will be speaking today.']]);
  again('handbag', {
    0: 'The handbag opens by one finger as you go past. There is some smoke, and a small voice. “Door,” it says.',
    1: ['“I have lost another two,” says the baby, round the cigar. “It was a very nice couple from Worthing.” He does not know how he does it.', 'The baby sees you, and takes the cigar out. All along the shelves, things lean forward. “I am quite all right,” he tells them. “He only asked.”'],
    2: 'The baby has put out his cigar before you get there. He turns round without a word, and points over his shoulder at his back.',
    any: 'The handbag. The baby has a newspaper now. “Any news?” he says, from behind it.' },
  [[0], 'Leave it open a little', { win: ['“There’s a draught,” he says. A good while later he says, “Is that the light in the corridor? It was gas, in my day.”', { heal: 8, gold: 4, xp: 3 }] },
    'The bag is open by two fingers. He has moved round to where the light comes in, and is reading the trunk opposite. “Not wanted on voyage,” he reads. “Well.”']);

  /* ==================== two threads ==================== */
  /* the messages at the front desk were duck, duck and never mind */
  thread('frontdesk', 2, '@ducknote', 'bigduck',
    'A rubber duck the size of a carthorse goes by, against the current. You had a message about this at the hotel. You had two.',
    'The duck is coming round the bend. You still have the messages from the hotel in your pocket. They were quite clear, as far as they went.',
    ['Duck, twice', { win: ['Something goes over your head, and then whatever was after it. They have both dropped things. You decide never to mind.', { gold: 8, marrow: 4 }] },
      'You are bent double before the duck is round the bend. Nothing goes over. It looks at you for slightly longer than a duck ought to.']);
  /* somewhere a widow sat up in bed */
  thread('ringrat', 2, '@herring', 'fathead',
    'A widow is standing in front of a stone that says BELOVED FATHEAD. “It was meant to say father,” she says. Then she sees your hand. “That is my ring.”',
    'The widow does not say good evening. “I sat up in bed,” she says. “I thought, somebody has got that on.” She holds out her hand for it.',
    ['Give her the ring', { win: ['“I threw this,” she says. “He said that it did not hurt.” She puts it on, and gives you what she had saved for a kinder stone.', { gold: 7, heal: 8 }] },
      'The widow takes off the ring, throws it at the stone, fetches it, and puts it on again. “We were always like that,” she says. She looks ten years younger.']);
})(typeof window !== 'undefined' ? window : globalThis);
