/* Marrowdeep encounters: who is waiting down there and what they want. js/encounters.js reads this.

   meet(id, art, name, o, text, idle, ...choices)
     art   sprite in js/gfx/encounter-art.js      idle  index of the choice an absent player makes: safe, free and mildly useful
     o     { in: biome 0-7 | none for anywhere, w: weight (10), need, only: true = never by chance, gone: leaves afterwards, light, again: text once met, or [text the second time, text from the third on] }
   pick(label, { need, cost, odds, help, win, lose })
     need  { stat: [key, n], floor, top, low (share of life), gold (kills' worth carried), voc, weapon, flask, runs, deaths, burials, flag, times, not }
           a missing stat, flask or purse shows the choice locked; anything else leaves it out
     cost  { gold, goldPct, marrow, life (% of maximum), flask }
     odds  percent to win, with help: [stat, most it can add]. No odds = win happens for certain
   outcome { t: text, marrow, gold, xp (all in ordinary kills of this floor), heal, hurt, ward, mana (% of maximum), boon: least rarity, draft, loot: drop kind,
             buff / curse: [name, icon, floors | 'run', mods], fight: { who, n, rank, name, hp, dmg, pay }, map, skip, revive, learn: { counter: n },
             flag / clear: open business kept in save.met until burial, next: [id, floors from now], gone }
   Every number in an outcome is printed on the button by the engine, so the odds and prices the player reads are the real ones. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.encounters = {};
  let biome = null;
  const pick = (label, o) => {
    const c = Object.assign({ label }, o);
    for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]);
    return c;
  };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: biome == null ? 10 : 22, text, idle, choices }, biome == null ? null : { in: biome }, o); };

  /* ==================== anywhere ==================== */

  meet('riddle', 'skull', 'A skull with a question', { light: [0.6, 2.4, 0.6, '#63d3b4', 0.05], again: 'The same skull. “A new one,” it says. “What goes down every night and never learns?” It is not a new one.' },
    'A skull on a pile of books clears the throat it does not have. “What goes down every night and never learns?”', 1,
    pick('“A gravedigger”', { odds: 45, help: ['wit', 35],
      win: ['“Correct. I was hoping it would hurt.” It lets you have the book it was sitting on.', { xp: 9, marrow: 4 }],
      lose: ['“The answer was the sun. But I like yours better.” It hums at you until you leave, and then a bit more.', { curse: ['Hummed at', 'skull', 2, [['critChance', 'add', -4]]] }] }),
    pick('Admit you do not know', { win: ['“Honest,” it says. “Dull, but honest.” It has a little marrow put by for people who own up.', { xp: 4, marrow: 3 }] }),
    pick('Kick it down the corridor', { win: ['It sails beautifully. You hear it land, and then you hear it swear. The books were hollow.', { gold: 5, flag: '#kicked', gone: 1 }] }));
  meet('riddle2', 'skeleton', 'The skull you kicked', { w: 60, need: { flag: '#kicked', floor: 3 } },
    'The skull you kicked has found a body. The body has found a spade.', 1,
    pick('Apologise', { odds: 55, help: ['luck', 25],
      win: ['“Well,” it says. “Nobody ever does that part.” It shakes your hand and lets you keep the hand.', { marrow: 7, clear: '#kicked' }],
      lose: ['“And the books?” it says. You had not thought about the books.', { clear: '#kicked', fight: { who: 'skeleton', rank: 'elite', name: 'The skull you kicked' } }] }),
    pick('Let it kick you back', { win: ['Fair is fair. It has excellent form.', { hurt: 6, xp: 8, clear: '#kicked', gone: 1 }] }),
    pick('Kick it again', { win: ['It saw that coming. It has had nothing else to think about.', { clear: '#kicked', fight: { who: 'skeleton', rank: 'elite', name: 'The skull you kicked', pay: 1.5 } }] }));

  meet('ferryman', 'ferryman', 'The ferryman', { need: { floor: 3 }, light: [0.8, 2.6, 0.7, '#ffcf7a', 0.08], again: 'The ferryman again, in another dry corridor. “Still late,” he says, of the river.' },
    'A ferryman leans on his pole in a bone-dry corridor. “River’s late,” he says. “Fare’s the same.”', 3,
    pick('Pay the fare', { cost: { gold: 10 }, win: ['You sit in the boat. It goes down, which is not what boats are for.', { skip: 1, flag: '#ferry' }] }),
    pick('Wave, like a regular', { need: { flag: '#ferry', times: 3 }, win: ['He tips his hood. The fourth one is free. He has never had to say that before.', { skip: 1, clear: '#ferry' }] }),
    pick('Offer to row', { cost: { life: 10 }, win: ['No water, so mostly you drag. He says you have the shoulders for it.', { xp: 3, buff: ['Boatman’s shoulders', 'chain', 3, [['attackDamage', 'more', 12]]] }] }),
    pick('Wait with him a while', { win: ['No river. It is oddly restful. He shares his sandwich, which is also dry.', { heal: 10, xp: 2, learn: { rests: 1 } }] }));

  meet('maud', 'maud', 'Maud, also a gravedigger', { need: { floor: 2 }, light: [0.5, 2.4, 0.6, '#ffb060', 0.1], again: 'Maud, up to her waist. “Oh, it’s you,” she says, moving her sandwiches out of reach.' },
    'Another gravedigger is already at work here. Same hat. Better spade. “This one’s taken,” she says.', 0,
    pick('Split the plot', { win: ['Half each. She counts it twice, out of respect.', { marrow: 4 }] }),
    pick('Race her to the stairs', { win: ['You shake on it. She is already running.', { buff: ['Racing Maud', 'boots', 2, [['moveSpeed', 'inc', 25]]], next: ['maud2', 2], gone: 1 }] }),
    pick('Offer for the spade', { cost: { gold: 12 }, win: ['“I’ve got another,” she says. She has nine.', { buff: ['Maud’s second best', 'spade', 4, [['physDamage', 'more', 16], ['spellDamage', 'more', 16]]] }] }));
  meet('maud2', 'maud', 'Maud, waiting', { only: 1, light: [0.5, 2.4, 0.6, '#ffb060', 0.1] },
    'Maud is sitting on a crate, eating an apple. “I’d have waited,” she says. “I did wait.”', 0,
    pick('Admit defeat', { win: ['She gives you the core. There is good eating on a core.', { heal: 8, xp: 5 }] }),
    pick('Say you won and came back', { odds: 35, help: ['luck', 30],
      win: ['She thinks about it for a long time. Then she pays up, one coin of bone at a time.', { marrow: 12 }],
      lose: ['She laughs so hard that something further down joins in.', { curse: ['Laughed at', 'mask', 2, [['allDamage', 'more', -8]]] }] }),
    pick('“Double or nothing”', { win: ['“Double what?” she says, but she is gone, and so is your lunch.', { buff: ['Racing Maud', 'boots', 2, [['moveSpeed', 'inc', 25]]], next: ['maud3', 2], gone: 1 }] }));
  meet('maud3', 'maudsnare', 'Maud, upside down', { only: 1 },
    'Maud is hanging by one foot from a snare. She has clearly been there a while. “Don’t,” she says.', 0,
    pick('Cut her down', { win: ['“We never speak of this,” she says, and pays you not to. She will remember it, though.', { marrow: 8, flag: '#maud', gone: 1 }] }),
    pick('Go through her pockets first', { win: ['Gold, string, and a note that says PUT IT BACK.', { gold: 18, flag: '#maudcross', gone: 1 }] }),
    pick('Eat her lunch, slowly, in front of her', { win: ['Cheese and pickle. You cut her down after. You are not a monster.', { heal: 30, xp: 6, gone: 1 }] }));
  meet('maud4', 'maud', 'Maud owes you one', { w: 45, need: { flag: '#maud', floor: 4 }, light: [0.5, 2.4, 0.7, '#ffb060', 0.1] },
    'Maud has the kettle on. “Sit,” she says. “I owe you one, and I hate it.”', 0,
    pick('Call it in', { win: ['She opens the good bag, sighs, and tells you to take one. One.', { draft: 1, clear: '#maud' }] }),
    pick('Take the tea', { win: ['It is grey and it could wake the dead. In the next room, it does.', { heal: 45, mana: 100, map: 1, clear: '#maud' }] }),
    pick('“Marrow will do”', { win: ['She pays by weight. She has been putting it by. She does not look at you.', { marrow: 14, clear: '#maud' }] }));
  meet('maud5', 'hole', 'A suspicious hole', { w: 45, need: { flag: '#maudcross', floor: 4 } },
    'Somebody has dug a hole exactly where you were about to stand. A familiar hat is watching from behind a pillar.', 0,
    pick('Step round it', { win: ['“Worth a try,” says the hat, and flicks you a bit of bone for being quick.', { xp: 5, marrow: 4, clear: '#maudcross' }] }),
    pick('Fall in, to be polite', { cost: { life: 6 }, win: ['You fall for some time. She waves. She has very good manners, considering.', { skip: 1, clear: '#maudcross' }] }),
    pick('Give the gold back', { cost: { gold: 12 }, win: ['She counts it, then counts you. “Fine,” she says. “Now I owe you one.”', { flag: '#maud', clear: '#maudcross' }] }));

  meet('years', 'merchant', 'A buyer of years', { need: { floor: 2 }, light: [0.8, 2.4, 0.6, '#d9b25f', 0.04], again: ['The hat has got taller. One of the jars behind him has your handwriting on it.', 'The hat now scrapes the ceiling. There are years in the window that look like yours, at half price.'] },
    'A merchant in a very tall hat buys years. Yours, for preference. The jars behind him tick.', 3,
    pick('Sell him one', { win: ['He pulls it out of your ear. You cannot remember which year it was. It had a dog in it.', { marrow: 9, flag: '#years', curse: ['A year short', 'hourglass', 'run', [['maxHp', 'more', -7]]] }] }),
    pick('Sell him five', { win: ['Your twenties, he says, holding them to the light. You had wondered where those went.', { marrow: 30, flag: '#years', curse: ['Five years short', 'hourglass', 'run', [['maxHp', 'more', -28]]] }] }),
    pick('Buy one', { cost: { gold: 16 }, win: ['It is not one of yours. Whoever had it was good at dancing.', { buff: ['Somebody’s best year', 'hourglass', 'run', [['maxHp', 'more', 12]]] }] }),
    pick('Keep your years', { win: ['“They all go in the end,” he says, “and I pay better.” He gives you ten minutes, as a sample.', { xp: 3, heal: 12 }] }));

  meet('knight', 'knight', 'A wounded knight', { need: { floor: 2, not: '#knight' }, again: 'The knight is in a different puddle. “Much better,” he says. This one is deeper.' },
    'A knight is sitting in a puddle of himself. “It’s not as bad as it looks,” he says. He is right. It is worse.', 2,
    pick('Bandage him', { cost: { life: 8 }, win: ['You use your own scarf, and some of your own skin. He swears to repay you. They all swear.', { xp: 5, flag: '#knight' }] }),
    pick('Give him a flask', { need: { flask: 1 }, cost: { flask: 1 }, win: ['He drinks it all, then looks at the empty bottle, then at you. He will remember this.', { xp: 9, marrow: 4, flag: '#knight' }] }),
    pick('Sit with him', { win: ['He tells you about his horse. It was a very good horse.', { heal: 8, xp: 3, learn: { rests: 1 } }] }),
    pick('Ask if he needs all that armour', { odds: 50, help: ['luck', 25],
      win: ['“Take it,” he says. “It was squeaking.”', { gold: 6, buff: ['Second-hand plate', 'shield', 4, [['armour', 'inc', 35], ['damageTaken', 'more', -4]]] }],
      lose: ['He finds the strength to hit you with some of it.', { hurt: 12 }] }));
  meet('knight2', 'knightup', 'The knight, on his feet', { w: 55, need: { flag: '#knight', floor: 3 } },
    'The knight you patched up is back on his feet. He has told everybody about you. Nobody down here was asking.', 0,
    pick('Let him come along', { win: ['He goes in front. He narrates.', { buff: ['A grateful knight', 'sword', 4, [['allDamage', 'more', 12], ['damageTaken', 'more', -8]]], clear: '#knight', gone: 1 }] }),
    pick('Ask for it in marrow', { win: ['He gives you a rib. He says he was not using that one.', { marrow: 11, clear: '#knight' }] }),
    pick('Send him home', { win: ['He leaves you his pack, so as to run faster.', { xp: 7, loot: 'cache', clear: '#knight', gone: 1 }] }));

  meet('cards', 'cards', 'A quiet game', { light: [0.6, 2.6, 0.8, '#ffcf7a', 0.1], again: 'The dead men are still playing. The same hand, by the look of it. Your chair pulls itself out.' },
    'Four dead men are playing cards on a coffin lid. An empty chair pulls itself out for you.', 3,
    pick('Play for gold', { cost: { gold: 8 }, odds: 45, help: ['luck', 28],
      win: ['Three queens. One of them is looking at you.', { gold: 21, flag: '#cards' }],
      lose: ['They had five aces between them, and no shame.', {}] }),
    pick('Play for marrow', { cost: { marrow: 6 }, odds: 42, help: ['luck', 28],
      win: ['You win a shin. Its owner asks to be excused from the next hand.', { marrow: 18, flag: '#cards' }],
      lose: ['“House wins,” they say. You had wondered what the walls were made of.', {}] }),
    pick('Deal from the bottom', { need: { stat: ['finesse', 14] }, odds: 60, help: ['finesse', 30],
      win: ['It is a coffin lid. Everything on it is from the bottom.', { gold: 16, marrow: 5, flag: '#cards' }],
      lose: ['One of them is still a very good shot.', { fight: { who: ['skeleton', 'shambler', 'skeleton'], n: 3, name: 'Sore loser', hp: 0.7, pay: 1.3 } }] }),
    pick('Watch a few hands', { win: ['You learn a lot. Chiefly that nobody down here has blood pressure.', { xp: 4, buff: ['A feel for the cards', 'dice', 3, [['luck', 'add', 6]]] }] }));
  meet('cards2', 'cards', 'Barred', { w: 40, need: { flag: '#cards', times: 3 }, light: [0.6, 2.6, 0.8, '#ffcf7a', 0.1] },
    'The dead men have put up a sign. It has your face on it, quite a good likeness, and the word NO.', 0,
    pick('Take the hint', { win: ['They have a collection, and pay you to keep walking. It is more than you ever won.', { gold: 14, clear: '#cards' }] }),
    pick('One last hand', { cost: { gold: 20 }, odds: 42, help: ['luck', 30],
      win: ['Five queens. All of them are looking at you.', { gold: 60, boon: 1, clear: '#cards' }],
      lose: ['You leave with your hat. They let you keep the hat.', { clear: '#cards' }] }),
    pick('Flip the coffin', { win: ['The man inside it had been keeping score.', { clear: '#cards', fight: { who: ['skeleton', 'shambler', 'shambler', 'skeleton'], n: 4, name: 'Card player', hp: 0.7, pay: 2 } }] }));

  meet('door', 'door', 'A locked door', { again: 'The door again, or its brother. The breathing has a cold.' },
    'A locked door. Something behind it is breathing. It has just stopped, to listen.', 1,
    pick('Pick the lock', { odds: 45, help: ['luck', 25],
      win: ['A very old man, holding a box and his breath. “Take it,” he says. “I thought you were her.”', { gold: 9, marrow: 3, loot: 'cache' }],
      lose: ['It was breathing because it was resting. It has finished resting.', { fight: { rank: 'elite', name: 'What was behind the door' } }] }),
    pick('Knock', { win: ['It knocks back. You both feel a little better.', { heal: 8, xp: 3 }] }),
    pick('Put a shoulder to it', { need: { stat: ['might', 14] }, odds: 65, help: ['might', 30],
      win: ['The door gives up. Behind it is a cupboard, some gold, and somebody else’s hat, still warm.', { gold: 7, marrow: 6 }],
      lose: ['It opens outwards. It opens outwards onto you.', { hurt: 12 }] }),
    pick('Slide some gold under it', { cost: { gold: 5 }, win: ['A hand slides out a key, a button and a note. The note says NOT TONIGHT.', { xp: 3, flag: '#key' }] }));
  meet('door2', 'door', 'The other side of the door', { w: 50, need: { flag: '#key', floor: 4 } },
    'A locked door. You know this breathing. In your pocket, the key turns over by itself.', 0,
    pick('Use the key', { win: ['“You came,” it says. Nobody should be that pleased to see you. It has been saving you something.', { draft: 1, clear: '#key' }] }),
    pick('Post the key back', { win: ['A long silence. Then a great deal of marrow comes under the door, wrapped as a present.', { marrow: 13, clear: '#key' }] }),
    pick('Lock it twice', { win: ['The breathing stops. Yours gets much easier.', { heal: 35, buff: ['Locked in', 'key', 3, [['damageTaken', 'more', -8]]], clear: '#key' }] }));

  meet('altar', 'altar', 'A thirsty altar', { light: [0.8, 2.8, 0.8, '#e2533a', 0.08], again: 'The altar has been cleaned. It has put out a slightly larger bowl.' },
    'An altar with a bowl. The bowl is empty, and seems to feel that this is your fault.', 3,
    pick('Bleed in it', { cost: { life: 18 }, win: ['The bowl warms up. So do you.', { buff: ['Paid in blood', 'blood', 4, [['allDamage', 'more', 20]]], learn: { lowHpTime: 3 } }] }),
    pick('Fill it with gold', { cost: { gold: 14 }, odds: 60, help: ['luck', 25],
      win: ['It eats the gold with a noise like a drawer of spoons, and gives you something it had been saving.', { boon: 0 }],
      lose: ['It wanted blood. It keeps the gold.', {}] }),
    pick('Open a vein properly', { need: { voc: 'flagellant' }, cost: { life: 45 }, win: ['The altar asks if you are all right. Altars do not ask that.', { boon: 1, buff: ['Showing off', 'blood', 4, [['desperateDamage', 'more', 30]]] }] }),
    pick('Leave it empty', { win: ['It sulks. A thing that sulks is strangely good company.', { ward: 12, xp: 2, learn: { shrines: 1 } }] }));

  meet('well', 'well', 'A wishing well', { again: 'The well. Somebody at the bottom has started a list, and would like to go through it.' },
    'A wishing well. Somebody at the bottom is taking the wishes personally.', 1,
    pick('Drop a coin', { cost: { gold: 3 }, odds: 55, help: ['luck', 25],
      win: ['“Granted,” says the well, wearily.', { buff: ['Granted', 'star', 4, [['marrowGain', 'inc', 25], ['goldGain', 'inc', 25]]] }],
      lose: ['It throws the coin back. There is an arm attached.', { hurt: 6, gold: 3 }] }),
    pick('Shout down it', { win: ['The echo gives directions. It sounds like you, but better informed.', { map: 1, xp: 3 }] }),
    pick('Climb down', { cost: { life: 10 }, win: ['There was a rope. Halfway down there was no longer a rope.', { skip: 1 }] }));

  meet('mirror', 'mirror', 'A tall mirror', { light: [0.8, 2.2, 0.5, '#9ad4ff', 0.03], again: ['The mirror again. Your reflection is already there, waiting, with its arms folded.', 'The mirror. Your reflection has sent somebody else.'] },
    'A tall mirror. Your reflection is a moment late, and looks better rested.', 3,
    pick('Swap places', { win: ['It is lovely in there. Everything is on the wrong side, including your heart.', { heal: 70, curse: ['The wrong way round', 'eye', 3, [['attackSpeed', 'more', -10]]] }] }),
    pick('Break it', { win: ['Seven years, all at once. The bits are worth something.', { marrow: 9, curse: ['Seven years', 'brokenshield', 5, [['luck', 'add', -10], ['critChance', 'add', -3]]] }] }),
    pick('Demand your boots back', { win: ['It steps out. It really does look well.', { fight: { who: 'shade', rank: 'elite', name: 'You, but rested', pay: 1.5 } }] }),
    pick('Straighten your hat', { win: ['“Better,” says the reflection.', { ward: 12, xp: 3 }] }));

  meet('hanged', 'hanged', 'A hanged man', { again: 'The hanged man, a little longer than before. “You should try it,” he says. “Marvellous for the back.”' },
    'A hanged man, in good spirits. “Don’t get up,” he says.', 1,
    pick('Cut him down', { odds: 62, help: ['finesse', 20],
      win: ['“Been up there since the war,” he says. “Who won?” He falls in behind you.', { buff: ['The hanged man', 'ghost', 2, [['minionCount', 'add', 1]]], gone: 1 }],
      lose: ['He had been holding up the ceiling.', { hurt: 12 }] }),
    pick('Ask about the view', { win: ['He can see the whole floor from there. He turns slowly while he tells you.', { map: 1, xp: 3 }] }),
    pick('Go through his pockets', { win: ['He cannot stop you. He tuts, though, and it stays with you.', { gold: 9, curse: ['Tutted at', 'eye', 2, [['luck', 'add', -6]]] }] }));

  meet('ghostgirl', 'ghostgirl', 'A small ghost', { gone: 1, light: [0.6, 2.4, 0.7, '#9fd8e8', 0.05], again: 'The small ghost has lost her ball again. She is looking at your feet and trying not to laugh.' },
    'A small ghost has lost her ball. You are standing on it.', 0,
    pick('Give it back', { win: ['She says thank you, which is more than the big ones do.', { heal: 10, xp: 3 }] }),
    pick('Play for a while', { win: ['She wins forty to nothing. She can go through walls, and you feel that should have come up earlier.', { xp: 9, curse: ['Out of breath', 'wing', 1, [['attackSpeed', 'more', -10]]] }] }),
    pick('Keep it. It is a good ball', { win: ['It bounces exactly right. Behind you, something very quiet starts looking for a grown-up.', { buff: ['A good ball', 'gem', 4, [['dodge', 'add', 7]]], flag: '#ball' }] }));
  meet('ghostmum', 'ghostmum', 'A tall ghost', { w: 55, gone: 1, need: { flag: '#ball', floor: 3 }, light: [1, 3, 0.9, '#9fd8e8', 0.05] },
    'A very tall ghost asks if you have seen a ball. She is asking calmly. The walls are not calm.', 0,
    pick('Hand it over', { win: ['She pats your head. You will get the feeling back by spring.', { mana: 100, xp: 5, clear: '#ball' }] }),
    pick('“What ball?”', { odds: 35, help: ['luck', 35],
      win: ['“My mistake,” she says, and tips you for your trouble. You will think about this at night.', { marrow: 15, clear: '#ball' }],
      lose: ['It bounces, once, in your pocket.', { clear: '#ball', fight: { who: 'shade', rank: 'elite', name: 'Somebody’s mother', pay: 1.3 } }] }),
    pick('Tell her how well her girl plays', { need: { stat: ['wit', 12] }, win: ['Forty to nothing, you say. She glows. It is difficult to look at.', { heal: 40, xp: 8, buff: ['A proud mother', 'moon', 3, [['damageTaken', 'more', -8]]], clear: '#ball' }] }));

  meet('taxman', 'clerk', 'Death duties', { need: { deaths: 5 }, light: [0.8, 2.2, 0.6, '#ffcf7a', 0.06], again: 'The same clerk, a thicker file. “{deaths} now,” he says, and licks his pencil.' },
    'A clerk has your file open on his desk. “{deaths} deaths,” he says, “and not one of them declared.”', 2,
    pick('Pay up', { cost: { gold: 8 }, win: ['Stamp, stamp, stamp. You have never felt so legally dead.', { buff: ['Fully stamped', 'scroll', 'run', [['marrowGain', 'inc', 10]]] }] }),
    pick('Dispute it', { odds: 40, help: ['wit', 40],
      win: ['“It appears that we owe you,” he says. It causes him real pain.', { gold: 20 }],
      lose: ['He finds two more.', { curse: ['Under audit', 'scales', 4, [['goldGain', 'inc', -35]]] }] }),
    pick('Run for it', { win: ['He does not chase you. He writes down which way you went.', { xp: 2, buff: ['Fleeing the scene', 'footprints', 3, [['moveSpeed', 'inc', 20]]] }] }),
    pick('Invoice him for the interruption', { need: { voc: 'tollkeeper' }, win: ['“Professional courtesy,” he says, paying. You both nod for slightly too long.', { gold: 18, xp: 4 }] }));

  meet('owngrave', 'owngrave', 'A fresh grave', { need: { deaths: 3 }, again: ['Your grave. Somebody has been keeping it nice.', 'Your grave. There is a bench now.'] },
    'A fresh grave with your name on the stone. For once they have spelled it right.', 2,
    pick('Lie down for a minute', { odds: 75, help: ['vigor', 20],
      win: ['It fits. You get up anyway, out of habit.', { heal: 40, learn: { rests: 1 } }],
      lose: ['Somebody starts filling it in.', { heal: 15, curse: ['Half buried', 'coffin', 2, [['moveSpeed', 'inc', -20], ['attackSpeed', 'more', -6]]] }] }),
    pick('Dig it up', { odds: 58, help: ['might', 25],
      win: ['It is you. You had some good things.', { marrow: 9, loot: 'chest' }],
      lose: ['It is you. You are cross about it.', { fight: { who: 'shambler', rank: 'elite', name: 'You, from a while ago' } }] }),
    pick('Correct the date', { win: ['You put tomorrow. It never hurts to be ready. There turns out to be a deposit.', { xp: 4, marrow: 3 }] }),
    pick('Leave flowers', { need: { burials: 1 }, win: ['You have been buried before. You know what you like.', { marrow: 8, heal: 10 }] }));

  meet('campfire', 'campfire', 'A fire and no cook', { w: 9, light: [0.4, 4, 1.4, '#ff9a48', 0.18], again: 'The fire again, and the stew. There is an extra bowl. It has a name on it, and the name is Next.' },
    'A campfire, still lit, with a stew on it. One set of footprints leads up to it. None lead away.', 1,
    pick('Eat the stew', { odds: 68, help: ['vigor', 22],
      win: ['Excellent. Slightly gamey.', { heal: 45, buff: ['Well fed', 'flame', 3, [['maxHp', 'more', 8]]] }],
      lose: ['You find a boot. You find what was in the boot.', { hurt: 10, curse: ['Stew', 'vial', 2, [['healPower', 'more', -25]]] }] }),
    pick('Warm your hands', { win: ['Ten good minutes. The pot bubbles your name, but only once.', { heal: 15, learn: { rests: 1 } }] }),
    pick('Look in the pot first', { win: ['A boot, and the gold that was in the boot. You are no longer hungry.', { gold: 7, xp: 2 }] }));

  meet('dog', 'dog', 'A dog, or the frame of one', { need: { not: '#dog' }, again: 'The dog again. It has brought you another bone. It is the same man.' },
    'A dog, or the frame of one. It has brought you a thigh bone, and would like it thrown.', 0,
    pick('Throw it', { odds: 55, help: ['luck', 25],
      win: ['It comes back with something else entirely.', { gold: 8, loot: 'chest' }],
      lose: ['It comes back with the same bone. It is so happy.', { xp: 4, heal: 4 }] }),
    pick('Keep the bone', { win: ['The dog watches you put it in the bag. You feel that.', { marrow: 6 }] }),
    pick('Scratch where its ear was', { win: ['Its tail falls off from wagging. It brings you the tail.', { heal: 6, xp: 2, flag: '#dog' }] }));
  meet('dog2', 'dog', 'The same dog', { w: 50, need: { flag: '#dog', floor: 3 } },
    'The bone dog has followed you down. It has a stick now. The stick is a rib.', 0,
    pick('Take it along', { win: ['It walks to heel, or to where your heel will be if you keep this up.', { buff: ['A bone dog', 'bone', 3, [['minionCount', 'add', 1], ['minionDamage', 'inc', 15]]], clear: '#dog', gone: 1 }] }),
    pick('Say “fetch”', { win: ['It is gone for some time. You hear a scream, and then paws.', { gold: 6, loot: 'cache', clear: '#dog' }] }),
    pick('Send it home', { win: ['It goes. It looks back eleven times. It has left you the rib.', { marrow: 11, clear: '#dog', gone: 1 }] }));

  meet('mimic', 'mimic', 'A chest, honestly', { need: { floor: 2 }, again: 'A chest with a bow on it. It has been practising.' },
    'A chest. It is trying very hard to look like a chest.', 2,
    pick('Open it anyway', { win: ['It opens you back.', { fight: { who: 'reliquary', rank: 'elite', name: 'The chest', pay: 1.5 } }] }),
    pick('Feed it', { cost: { gold: 3 }, odds: 58, help: ['luck', 25],
      win: ['It chews, considers, and coughs up the last customer’s effects.', { gold: 13, loot: 'cache' }],
      lose: ['It prefers fingers.', { hurt: 9 }] }),
    pick('Admire the woodwork', { win: ['The hinges squeak. The lid goes a little pink. It tips you.', { xp: 4, gold: 3, marrow: 2 }] }));

  meet('fiddler', 'fiddler', 'A dead fiddler', { again: 'The dead fiddler has been rehearsing. He now knows one tune, and more of the other.' },
    'A dead fiddler knows one tune, and most of another.', 2,
    pick('Throw him some gold', { cost: { gold: 5 }, win: ['It is the quick one. Your feet find out before you do.', { buff: ['A catchy tune', 'speed', 4, [['attackSpeed', 'more', 10], ['moveSpeed', 'inc', 10]]] }] }),
    pick('Ask for the other one', { odds: 50, help: ['wit', 30],
      win: ['Tonight he finds the ending. You both cry, he from the ears.', { xp: 7, mana: 100, buff: ['A finished tune', 'moon', 4, [['cooldownRate', 'inc', 20], ['healPower', 'more', 10]]] }],
      lose: ['It stops just before the end. It will do that in your head for hours.', { curse: ['An unfinished tune', 'hourglass', 2, [['cooldownRate', 'inc', -15], ['critChance', 'add', -3]]] }] }),
    pick('Listen politely', { win: ['He plays the one he knows, slowly, so as to have something for the evening.', { mana: 50, heal: 8, xp: 1 }] }));

  meet('scribe', 'scribe', 'A collector of last words', { need: { runs: 2 }, light: [0.7, 2, 0.5, '#ffcf7a', 0.08], again: 'The scribe turns to your page. There are several entries. “We can always use the best one,” he says.' },
    'A scribe is collecting last words. “No hurry,” he says, looking at your boots, then your wounds. “Well.”', 1,
    pick('Say something noble', { odds: 45, help: ['wit', 35],
      win: ['“Oh, that’s good,” he says, and spells it wrong.', { xp: 13 }],
      lose: ['“I’ve got that one nine times,” he says. “Four of them are yours.”', { xp: 2 }] }),
    pick('Read what the others said', { win: ['Mostly “what was that” and “it’s fine”. You take notes.', { xp: 2, buff: ['Forewarned', 'book', 2, [['damageTaken', 'more', -6]]] }] }),
    pick('Sign for collection on death', { cost: { life: 6 }, win: ['The form asks for a reason for leaving. You write: pending.', { buff: ['Paid on death', 'quill', 'run', [['deathMarrow', 'add', 10]]] }] }));

  meet('coffinman', 'coffinman', 'A salesman', { need: { floor: 3 }, again: 'The salesman remembers you. “You have a look of oak about you now,” he says.' },
    'A salesman invites you to try a coffin. “No obligation,” he says. “Everyone buys in the end.”', 2,
    pick('Try it for size', { odds: 68, help: ['vigor', 15],
      win: ['Silk. Actual silk. He has to knock twice to get you out.', { heal: 35 }],
      lose: ['The lid is self-closing. It is a feature.', { curse: ['Shut in', 'coffin', 2, [['lightRadius', 'inc', -30], ['moveSpeed', 'inc', -15]]] }] }),
    pick('Buy the insurance', { need: { floor: 5 }, cost: { gold: 38 }, win: ['You read the small print. The small print says ONCE.', { revive: 1 }] }),
    pick('Take a brochure', { win: ['It is thick card. You put it down your shirt.', { xp: 2, buff: ['Good card stock', 'chest', 3, [['armour', 'inc', 15], ['damageTaken', 'more', -3]]] }] }));

  meet('tapeboy', 'tapeboy', 'The undertaker’s boy', { w: 60, need: { low: 0.5 }, again: 'The boy with the tape is back. “You have shrunk,” he says. “It happens. We allow for it.”' },
    'A boy with a tape measure has been following you for some time. “No rush,” he says.', 0,
    pick('Hold still for him', { win: ['He writes it down, relieved. For some reason so are you.', { heal: 25 }] }),
    pick('Pay for the good box', { cost: { gold: 8 }, win: ['“For cash we can hold off a bit,” he says. He is about nine.', { heal: 65 }] }),
    pick('Give him the wrong height', { win: ['They cannot bury you until it is sorted out.', { heal: 8, buff: ['Wrong size', 'tombstone', 4, [['lastStand', 'add', 20], ['desperateDamage', 'more', 25]]] }] }));

  meet('hole', 'hole', 'A hole', { again: 'A hole. The sign now says HOLE, SEE OVER.' },
    'A hole. Next to it is a sign that says HOLE.', 1,
    pick('Jump in', { cost: { life: 10 }, win: ['The sign was accurate. It could have said more.', { skip: 1 }] }),
    pick('Fill it in', { win: ['Force of habit. From the bottom, something says “oh, come on”.', { xp: 3, marrow: 2 }] }),
    pick('Read the back of the sign', { odds: 50,
      win: ['It is a map. Somebody was going to do this properly and then lost heart.', { map: 1, gold: 6 }],
      lose: ['It says HOLE again, for people coming the other way.', { xp: 2 }] }));

  meet('teeth', 'teeth', 'The going rate for teeth', { need: { floor: 2 }, again: 'The woman with the sack looks at your mouth the way a farmer looks at a field.' },
    'A woman with a heavy sack pays the going rate for teeth. The sack chatters.', 2,
    pick('Sell one', { cost: { life: 7 }, win: ['She gives you a string and points at a door. She has done this before.', { gold: 13 }] }),
    pick('Sell the lot', { win: ['You say it’s been a pleasure. It comes out as weather.', { gold: 42, curse: ['Toothless', 'tooth', 'run', [['healPower', 'more', -30]]] }] }),
    pick('Smile with your mouth shut', { win: ['“Shy,” she says, and gives you her card. The card is a molar.', { xp: 3, marrow: 1 }] }));

  meet('guards', 'guards', 'Two guards, one door', { again: '“One of us always lies,” says the first guard. “Last time it was him. He is on his break again.”' },
    '“One of us always lies,” says the first guard. “The other one’s on his break.”', 1,
    pick('Believe the liar', { odds: 50, help: ['wit', 35],
      win: ['He says there is nothing in there. There is a great deal in there.', { gold: 10, loot: 'chest' }],
      lose: ['He says mind the step. There is no step. There is no floor.', { hurt: 10 }] }),
    pick('Ask the one on his break', { win: ['He tells you everything. He is not being paid to lie.', { map: 1, xp: 3 }] }),
    pick('Point out that the wall ends', { need: { stat: ['wit', 13] }, win: ['They look at the end of the wall. They look at each other. It has been forty years.', { xp: 10, marrow: 5 }] }));

  meet('beggarking', 'beggarking', 'A king, he says', { need: { gold: 25 }, again: 'The king has a second paper crown, for visits abroad. He still asks for a tenth. He calls it an eighth.' },
    'A beggar in a paper crown asks for a tenth. He has been listening to you walk, and you clink.', 2,
    pick('Give him a tenth', { cost: { goldPct: 10 }, win: ['He knights you with a spoon.', { buff: ['Knighted, in a way', 'crown', 4, [['itemFind', 'inc', 60], ['luck', 'add', 8]]] }] }),
    pick('Give him all of it', { cost: { goldPct: 100 }, win: ['“Nobody ever has,” he says. He takes off the crown and gives it to you. It was not paper.', { boon: 2, gone: 1 }] }),
    pick('Keep walking', { win: ['He salutes. You clink. Later you find that he has put something in your pocket.', { xp: 3, marrow: 5 }] }));

  meet('lastbody', 'lastbody', 'Somebody you know', { need: { runs: 4, deaths: 3 }, again: 'You have found yourself again. You are getting better at it. This one was done rather neatly, by {killer}.' },
    'You have found yourself. It is the one from last time, and {killer} did a thorough job.', 1,
    pick('Go through your pockets', { win: ['Some marrow, two buttons and a list headed THINGS TO AVOID. You were on number three.', { marrow: 7 }] }),
    pick('Bury it properly', { win: ['You say a few words. You were always a good listener.', { xp: 2, marrow: 1, buff: ['Decent burial', 'tombstone', 2, [['damageTaken', 'more', -6]]], gone: 1 }] }),
    pick('Ask what went wrong', { odds: 50, help: ['wit', 30],
      win: ['“You did,” it says, but after that it is quite helpful.', { xp: 7, buff: ['Learned from it', 'skull', 4, [['allDamage', 'more', 12]]] }],
      lose: ['It points at you. Fair, but not useful.', { xp: 2 }] }));

  meet('union', 'union', 'The Amalgamated Gravediggers', { need: { runs: 3, not: '#union' }, again: 'The woman with the clipboard has news. There are four rights now. The fourth is under discussion.' },
    'A woman with a clipboard is signing up gravediggers. “Do you know your rights?” You do not. There are three.', 1,
    pick('Join', { cost: { gold: 6 }, win: ['You get a badge, a song and the right to be buried on a Tuesday.', { flag: '#union', buff: ['Paid-up member', 'spade', 'run', [['xpGain', 'inc', 12], ['marrowGain', 'inc', 5]]] }] }),
    pick('Take a leaflet', { win: ['It is called So You Have Been Eaten. There is a free sample stuck to page two.', { xp: 4, marrow: 3 }] }),
    pick('Complain about Maud', { win: ['She writes it all down. She asks how to spell Maud. She already had a page for Maud.', { gold: 4, xp: 1 }] }));
  meet('strike', 'strike', 'A picket line', { w: 45, need: { flag: '#union', floor: 4 } },
    'The Amalgamated Gravediggers are on strike. A picket line of the dead asks where you think you are going.', 0,
    pick('Join the picket', { win: ['You stand about with a sign. Nothing is dug. Nothing changes. It is wonderful.', { heal: 40, xp: 4, clear: '#union' }] }),
    pick('Cross the line', { win: ['Nobody hits you. They just say your name, one after the other, in a disappointed voice.', { marrow: 14, clear: '#union', curse: ['Scab', 'bone', 3, [['damageTaken', 'more', 10]]] }] }),
    pick('Offer to negotiate', { odds: 45, help: ['wit', 35],
      win: ['You win a longer lunch and a shallower grave. They carry you round the room.', { draft: 1, clear: '#union' }],
      lose: ['Management will not come to the table. Management ate the table.', { xp: 5, clear: '#union' }] }));

  meet('candle', 'candle', 'A candle with your name on it', { light: [0.6, 2.8, 0.9, '#ffbe6a', 0.14], again: 'The shelf of candles. Yours still has its inch. Somebody has been swapping labels.' },
    'A shelf of candles, each with a name on the label. Yours has about an inch left.', 0,
    pick('Shield it from the draught', { win: ['It steadies. So do you.', { heal: 8, buff: ['A steady flame', 'candle', 3, [['regenPct', 'add', 0.25]]] }] }),
    pick('Swap labels with a tall one', { odds: 48, help: ['finesse', 30],
      win: ['Somewhere above you, a banker sits down suddenly.', { buff: ['Somebody else’s candle', 'candle', 'run', [['maxHp', 'more', 12]]] }],
      lose: ['The tall one was the Sexton’s. He notices.', { hurt: 15 }] }),
    pick('Blow it out', { odds: 25, help: ['luck', 20],
      win: ['Nothing happens. You have just called a very old bluff.', { boon: 2 }],
      lose: ['Nothing happens, for about a second.', { hurt: 60 }] }),
    pick('Trim the wick', { need: { voc: 'lamplighter' }, win: ['Never let an amateur near a wick.', { buff: ['A trimmed wick', 'lantern', 'run', [['lightRadius', 'inc', 40], ['regenPct', 'add', 0.3]]] }] }));

  meet('grinder', 'grinder', 'A blind man at a grindstone', { light: [0.5, 2, 0.6, '#ffb050', 0.3], again: 'The blind man holds out his hand before you speak. “Handle first,” he says. “You remembered. Or you are about to.”' },
    'A blind man turns a grindstone. “Give it here,” he says. “Handle first. Everyone forgets handle first.”', 2,
    pick('Have it sharpened', { need: { weapon: ['spade', 'sword', 'axe', 'dagger', 'spear', 'scythe', 'pickaxe', 'cleaver', 'crossbow'] }, cost: { gold: 6 }, win: ['He tests it on his thumb. He has several thumbs, in a jar, for this.', { buff: ['A proper edge', 'sword', 5, [['attackDamage', 'more', 14], ['bleedChance', 'add', 8]]] }] }),
    pick('Have it polished', { need: { weapon: ['mace', 'staff', 'flail', 'wand', 'censer', 'bell'] }, cost: { gold: 6 }, win: ['“There’s no edge on this,” he says, hurt. He does what he can.', { buff: ['A proper shine', 'mace', 5, [['attackDamage', 'more', 12], ['spellDamage', 'more', 12], ['stunChance', 'add', 4]]] }] }),
    pick('Turn the wheel for him', { win: ['He sharpens a spoon with great care, and pays you for the company.', { xp: 4, marrow: 3, learn: { hits: 25 } }] }));

  meet('softground', 'mound', 'Soft ground', { need: { weapon: 'spade' }, again: 'Soft ground again. There are spade marks. They are yours. You do not recall it.' },
    'The floor here is soft. Professionally speaking, you cannot just walk past it.', 1,
    pick('Dig', { odds: 62, help: ['might', 25],
      win: ['Six feet, square corners. You had forgotten that you are good at this.', { marrow: 10, loot: 'chest' }],
      lose: ['Occupied.', { fight: { n: 2, name: 'The occupant', hp: 0.8, pay: 1.2 } }] }),
    pick('Dig without looking', { win: ['Something holds your hand for a moment, and lets go.', { marrow: 4 }] }),
    pick('Plant something', { win: ['A seed from your pocket. It is probably a seed.', { xp: 3, flag: '#planted' }] }));
  meet('planted', 'planted', 'Something came up', { w: 55, need: { flag: '#planted', floor: 3 } },
    'What you planted has come up, on a different floor, out of a different hole. It has your eyes.', 2,
    pick('Pick it', { win: ['“Ow,” it says, in your voice.', { marrow: 14, clear: '#planted', gone: 1 }] }),
    pick('Water it with what you have', { cost: { life: 15 }, win: ['It knew you would come back. It has grown you something.', { boon: 0, clear: '#planted' }] }),
    pick('Tell it about your day', { win: ['It listens with its whole face. It is mostly face.', { heal: 20, xp: 5, clear: '#planted' }] }));

  meet('book', 'book', 'A book reading itself', { light: [0.8, 2.4, 0.7, '#b48cff', 0.05], again: 'The book has got to chapter two, and is getting that wrong as well.' },
    'A spellbook is reading itself aloud, and getting it wrong.', 1,
    pick('Correct it', { odds: 45, help: ['wit', 40],
      win: ['It thanks you, coldly, and lets you see the footnotes.', { mana: 100, buff: ['Footnotes', 'book', 5, [['spellDamage', 'more', 18], ['attackDamage', 'more', 10]]] }],
      lose: ['“Say that again,” says the book, and you cannot.', { hurt: 6, curse: ['Lost for words', 'scroll', 2, [['cooldownRate', 'inc', -20], ['critChance', 'add', -3]]] }] }),
    pick('Shut it', { win: ['It mumbles on, muffled. For days you will feel pages turn.', { mana: 60, xp: 3 }] }),
    pick('Tear a page out', { odds: 45, help: ['finesse', 20],
      win: ['It was a good page.', { boon: 0 }],
      lose: ['Paper cuts, all of them deliberate.', { hurt: 14 }] }),
    pick('Threaten it with a match', { need: { voc: 'ashwitch' }, win: ['It learns the last word very quickly, and gets it right.', { mana: 100, buff: ['The last word', 'flame', 'run', [['fireDamage', 'inc', 30]]] }] }));

  meet('wrote', 'bottle', 'A second bottle', { w: 50, need: { flag: '#wrote', floor: 4 } },
    'Another bottle, another note, your handwriting. It begins: “Dear idiot”.', 0,
    pick('Take the advice', { win: ['It says to hit them harder. You had not thought of putting it like that.', { buff: ['Good advice', 'scroll', 4, [['allDamage', 'more', 15]]], clear: '#wrote' }] }),
    pick('Take the enclosed gold', { win: ['It says DO NOT SPEND THIS. It is dated after you have spent it.', { gold: 20, clear: '#wrote' }] }),
    pick('Write back again', { win: ['You have the same argument you always have. This time you let yourself win.', { xp: 7, marrow: 3 }] }));

  /* ==================== 0 Potter's Field ==================== */
  biome = 0;
  meet('unclaimed', 'queue', 'The unclaimed', {},
    'A queue of the unclaimed dead. They are under the impression that you are the front of it.', 1,
    pick('Claim one', { win: ['He has a ticket. He has had it since the flood. He is yours now, he says.', { buff: ['Next of kin', 'ghost', 2, [['minionCount', 'add', 1]]] }] }),
    pick('Stamp their tickets', { win: ['You do not have a stamp. You use a potato.', { marrow: 3, xp: 3 }] }),
    pick('“We are closed”', { win: ['They have been waiting ninety years to complain to somebody.', { fight: { who: 'shambler', n: 2, name: 'Disappointed customer', hp: 0.8, pay: 1.8 } }] }));
  meet('widow', 'widow', 'The wrong grave', {},
    'A widow is weeping at the wrong grave. The man in it has not liked to say.', 0,
    pick('Point out the right one', { win: ['She thanks you, moves two feet to the left and resumes.', { marrow: 3, heal: 5 }] }),
    pick('Join in', { win: ['It is catching. You get through most of your childhood.', { heal: 18, curse: ['Puffy eyes', 'eye', 1, [['critChance', 'add', -3]]] }] }),
    pick('Sell her some flowers', { odds: 55, help: ['luck', 25],
      win: ['They are from the next grave along. So, it turns out, is she.', { gold: 12 }],
      lose: ['She knows the next grave along. She was his favourite.', { curse: ['A widow’s look', 'mask', 2, [['luck', 'add', -8]]] }] }));
  meet('bellgrave', 'bellgrave', 'A bell on a string', {},
    'A little brass bell is ringing. Its string goes into the ground.', 1,
    pick('Dig', { odds: 55, help: ['luck', 20],
      win: ['A banker, alive and furious. He pays you to say nothing about the crying.', { gold: 16 }],
      lose: ['It was not a mistake, then.', { fight: { who: 'skeleton', rank: 'elite', name: 'Rightly buried' } }] }),
    pick('Ring back', { win: ['You have a short, polite conversation in bell. It tells you where it hid its savings.', { xp: 4, marrow: 3 }] }),
    pick('Take the bell', { win: ['The ringing stops. Then it starts again, from your pocket.', { marrow: 6, curse: ['Ringing', 'hourglass', 2, [['critChance', 'add', -4]]] }] }));
  meet('shed', 'shed', 'The Sexton’s shed', {},
    'The Sexton’s shed. The sign says BACK SOON. It is dated the year of the plague.', 1,
    pick('Borrow the good spade', { odds: 60, help: ['finesse', 25],
      win: ['It is a lovely thing. His initials are on it. So are his fingers.', { buff: ['The good spade', 'spade', 'run', [['bossDamage', 'more', 20], ['allDamage', 'more', 4]]] }],
      lose: ['He left somebody in charge.', { fight: { who: 'skeleton', rank: 'elite', name: 'The Sexton’s apprentice' } }] }),
    pick('Read his diary', { win: ['It is all weather, until it is not.', { xp: 3, buff: ['His habits', 'book', 3, [['vsUndead', 'inc', 12]]] }] }),
    pick('Leave a note about the state of it', { win: ['You sign it Maud.', { gold: 3, heal: 5 }] }));

  /* ==================== 1 Root Cellar ==================== */
  biome = 1;
  meet('tea', 'witch', 'Tea for two', {},
    'A root witch is pouring tea. There are two cups. She is already sipping hers, which is suspicious.', 2,
    pick('Drink yours', { odds: 60, help: ['vigor', 25],
      win: ['It is just tea. You are both a little let down.', { heal: 35, buff: ['Good tea', 'leaf', 3, [['resVenom', 'add', 20], ['regenPct', 'add', 0.25]]] }],
      lose: ['Nettle, mint, and something that used to be a postman.', { hurt: 14 }] }),
    pick('Swap the cups', { odds: 55, help: ['wit', 30],
      win: ['She drinks. She goes a lovely colour.', { xp: 9, marrow: 6, gone: 1 }],
      lose: ['She had expected that. She is very good at this.', { hurt: 18 }] }),
    pick('Say you have just had one', { win: ['“Suit yourself,” she says, and gives you a biscuit. It is a knuckle.', { xp: 4, marrow: 3 }] }));
  meet('jam', 'jam', 'Preserves', {},
    'A shelf of jam. The labels are people’s names. One is yours, and says BEST BEFORE THURSDAY.', 2,
    pick('Eat yours', { odds: 60, help: ['luck', 20],
      win: ['Sharp at first, then rather sweet. You had no idea.', { heal: 20, buff: ['Full of yourself', 'heart', 5, [['maxHp', 'more', 10]]] }],
      lose: ['It is Friday.', { curse: ['Gone off', 'vial', 3, [['maxHp', 'more', -8]]] }] }),
    pick('Try somebody else’s', { cost: { life: 5 }, win: ['Damson and Gerald. You feel broader, and keen on horses.', { buff: ['Damson and Gerald', 'vial', 4, [['might', 'add', 8], ['allDamage', 'more', 6]]] }] }),
    pick('Straighten the labels', { win: ['A small sigh goes along the shelf. One jar edges forward, for you.', { xp: 3, heal: 4, marrow: 3 }] }));
  meet('turnip', 'turnip', 'A prize turnip', {},
    'A turnip the size of a cow. It has won a ribbon. It knows.', 1,
    pick('Pull it up', { odds: 42, help: ['might', 45],
      win: ['It comes up screaming. So do you.', { marrow: 13, heal: 10, gone: 1 }],
      lose: ['It pulls back. It has had more practice.', { curse: ['A bad back', 'root', 2, [['attackSpeed', 'more', -10]]] }] }),
    pick('Congratulate it', { win: ['It swells a little more. Two coins and a finger fall out of it.', { xp: 3, gold: 3, marrow: 2 }] }),
    pick('Steal the ribbon', { odds: 55, help: ['finesse', 25],
      win: ['BEST IN SHOW, it says. Nobody can take that away from you. Well.', { buff: ['Best in show', 'star', 5, [['luck', 'add', 8], ['allDamage', 'more', 6]]] }],
      lose: ['The judge is still on the premises.', { fight: { who: 'direboar', rank: 'elite', name: 'The judge', hp: 0.8, pay: 1.2 } }] }));
  meet('hive', 'hive', 'A man full of bees', {},
    'Bees have moved into a ribcage. The man it belongs to seems pleased with the arrangement.', 1,
    pick('Reach in', { odds: 52, help: ['finesse', 30],
      win: ['Honey to the elbow. He says it tickles.', { heal: 50, marrow: 2 }],
      lose: ['The bees also find it tickles.', { hurt: 12 }] }),
    pick('Ask him nicely', { win: ['He opens like a cupboard and hands you a spoon.', { heal: 14, xp: 1 }] }),
    pick('Give him a shake', { cost: { life: 10 }, win: ['The bees come with you now. It is not friendship.', { buff: ['Full of bees', 'thorn', 5, [['poisonChance', 'add', 15], ['thornsPct', 'add', 20], ['allDamage', 'more', 5]]] }] }));

  /* ==================== 2 Drowned Cisterns ==================== */
  biome = 2;
  meet('angler', 'angler', 'A man fishing through a grate', { light: [0.4, 2.2, 0.6, '#ffcf7a', 0.08] },
    'An old man is fishing through a grate. “They bite,” he says, and shows you where.', 1,
    pick('Have a go', { odds: 50, help: ['luck', 28],
      win: ['A boot, then a better boot, then a purse with a hand in it.', { gold: 11, loot: 'cache' }],
      lose: ['You have caught something. You would both like you to stop.', { fight: { who: 'eelkin', n: 2, name: 'What was on the line', pay: 1.2 } }] }),
    pick('Hold his lantern', { win: ['Nothing bites. He says that is the best kind of evening.', { heal: 8, xp: 3 }] }),
    pick('Be the bait', { cost: { life: 16 }, win: ['“Wriggle,” he says. You do not need telling.', { marrow: 15 }] }));
  meet('bath', 'bath', 'Bath night', {},
    'A drowned woman is in the bath. She asks if you would mind topping up the cold.', 0,
    pick('Top up the cold', { win: ['“Nobody ever does,” she says. She does your back.', { heal: 12, xp: 2 }] }),
    pick('Pull the plug', { cost: { life: 7 }, win: ['Everything in the room goes down it, including the room.', { skip: 1 }] }),
    pick('Get in', { odds: 50, help: ['vigor', 25],
      win: ['Once you stop feeling your legs it is heaven.', { heal: 60, buff: ['Properly chilled', 'snow', 4, [['resFrost', 'add', 20], ['damageTaken', 'more', -4]]] }],
      lose: ['There are too many knees in here, and none of them are hers.', { hurt: 14 }] }));
  meet('bottle', 'bottle', 'A bottle, for you', { need: { not: '#wrote' } },
    'A bottle has washed up with a note in it. The handwriting is yours. The date is next Tuesday.', 0,
    pick('Read it', { win: ['It says DO NOT EAT THE STEW. There is a map on the back.', { map: 1, xp: 3 }] }),
    pick('Finish what is in the bottle', { odds: 52, help: ['vigor', 20],
      win: ['Rum. You were always good to yourself.', { mana: 100, heal: 15, buff: ['Bottled courage', 'flask', 4, [['allDamage', 'more', 12]]] }],
      lose: ['Ink. That explains the note.', { curse: ['Inked', 'flask', 2, [['critChance', 'add', -5], ['attackSpeed', 'more', -5]]] }] }),
    pick('Write back', { win: ['You tell yourself to bring a better spade, and let it go in the drain.', { xp: 5, flag: '#wrote' }] }));
  meet('valve', 'valve', 'DO NOT', {},
    'A wheel on a pipe. The sign says DO NOT. The rest of the sign is missing.', 1,
    pick('Turn it', { odds: 48, help: ['might', 30],
      win: ['Somewhere, a room drains. What was on its floor is yours.', { marrow: 7, gold: 9 }],
      lose: ['The rest of the sign arrives, at speed.', { hurt: 14 }] }),
    pick('Do not', { win: ['You will never know. Somebody has left a small reward for people like you.', { xp: 4, marrow: 3 }] }),
    pick('Tighten it', { need: { stat: ['might', 12] }, win: ['The dripping stops, all over the building. Something down there says thank you.', { buff: ['Dry feet', 'boots', 5, [['damageTaken', 'more', -7]]] }] }));

  /* ==================== 3 The Kilns ==================== */
  biome = 3;
  meet('potter', 'potter', 'A maker of faces', { light: [0.7, 2.4, 0.7, '#ff9a48', 0.1] },
    'A potter makes faces for a living. She is one short, and has started looking at yours.', 2,
    pick('Let her take a cast', { cost: { life: 6 }, win: ['It looks more like you than you do. You wear it over the first one.', { buff: ['A spare face', 'mask', 5, [['dodge', 'add', 5], ['damageTaken', 'more', -5]]] }] }),
    pick('Sell her the original', { win: ['It comes off quite easily. You should have sold it years ago.', { gold: 34, curse: ['Faceless', 'mask', 'run', [['goldGain', 'inc', -25], ['critChance', 'add', -4], ['maxHp', 'more', -5]]] }] }),
    pick('Suggest the man behind you', { win: ['There is no man behind you. She thanks him, and pays you for the introduction.', { xp: 4, marrow: 3 }] }));
  meet('kiln', 'kiln', 'A kiln, talking', { light: [0.6, 3.4, 1.2, '#ff7a26', 0.15] },
    'A kiln stands open. “Come in out of the cold,” it says. It is not cold.', 2,
    pick('Climb in', { cost: { life: 22 }, win: ['Forty minutes, turning once. You come out ringing.', { buff: ['Fired twice', 'flame', 6, [['armour', 'inc', 30], ['burnChance', 'add', 15], ['allDamage', 'more', 14]]] }] }),
    pick('Put some gold in instead', { cost: { gold: 9 }, odds: 50, help: ['wit', 30],
      win: ['Gold in, crown out. It has a buyer’s teeth in it already.', { gold: 24, loot: 'chest' }],
      lose: ['It comes out as a small sad bowl.', { xp: 3 }] }),
    pick('Shut the door', { win: ['“Rude,” it says, muffled. The door is still nicely warm.', { heal: 8, xp: 3 }] }));
  meet('smith', 'smith', 'The late shift', { light: [0.6, 2.6, 0.9, '#ff9a48', 0.2] },
    'A dead smith is still at the anvil. Nobody told him about the end of the shift, or the roof.', 1,
    pick('Hand him your weapon', { cost: { gold: 10 }, win: ['He finds nine things wrong with it and four things wrong with you. He fixes the nine.', { buff: ['Hammered straight', 'hammer', 'run', [['weaponDamage', 'inc', 14], ['spellPower', 'inc', 14]]] }] }),
    pick('Work the bellows', { win: ['He pays you for the day and says to come back tomorrow. He says that to everyone. They do.', { xp: 4, marrow: 3, learn: { hits_fire: 12 } }] }),
    pick('Give him the bad news', { odds: 50, help: ['wit', 25],
      win: ['“Oh, thank God,” he says, and puts the hammer down for the first time in a century.', { marrow: 12, gone: 1 }],
      lose: ['He does not take it well. He takes it with the hammer.', { hurt: 14 }] }));
  meet('ash', 'ash', 'Miscellaneous', {},
    'A heap of ash, neatly labelled MISC.', 1,
    pick('Sift it', { odds: 55, help: ['luck', 25],
      win: ['Two teeth, a ring and a strong opinion.', { marrow: 8, loot: 'chest' }],
      lose: ['Misc gets in your eyes.', { curse: ['Misc in the eyes', 'eye', 2, [['critChance', 'add', -5]]] }] }),
    pick('Say a few words over it', { win: ['“Here lies misc.” It is more than most of them got.', { ward: 10, xp: 3 }] }),
    pick('Have a bit', { cost: { life: 6 }, win: ['Smoky. Somebody’s uncle, at a guess. You suddenly know a lot about boats.', { buff: ['A pinch of misc', 'dust', 4, [['wit', 'add', 6], ['might', 'add', 6], ['finesse', 'add', 6]]] }] }));

  /* ==================== 4 Rimevault ==================== */
  biome = 4;
  meet('iceguest', 'iceguest', 'A guest, mid toast', { light: [0.8, 2.4, 0.6, '#cfe6ff', 0.02] },
    'A party guest, frozen halfway through a toast. His eyes follow the bottle.', 1,
    pick('Thaw him out', { odds: 55, help: ['luck', 20],
      win: ['“And to absent friends!” he finishes, and tips you.', { gold: 16, gone: 1 }],
      lose: ['He has been awake the whole time.', { fight: { who: 'icewight', rank: 'elite', name: 'The last guest' } }] }),
    pick('Finish the toast for him', { win: ['You clink. A finger comes off. Nobody mentions it.', { heal: 12, xp: 2 }] }),
    pick('Drink his', { win: ['It has been chilling for three hundred years, and it is still too sweet.', { mana: 100, buff: ['The good vintage', 'flask', 3, [['spellDamage', 'more', 14], ['attackDamage', 'more', 8]]], curse: ['Bad manners', 'eye', 3, [['luck', 'add', -8]]] }] }));
  meet('snowman', 'snowman', 'A snowman', {},
    'A snowman. It was facing the other way when you came in.', 0,
    pick('Give it your scarf', { win: ['It was cold. Now you are. When you look back, it is waving. It has no arms.', { xp: 4, ward: 10 }] }),
    pick('Keep your eyes on it', { odds: 50, help: ['resolve', 35],
      win: ['Neither of you blinks. It has coal, so this means a lot.', { xp: 8, buff: ['Watchful', 'eye', 3, [['critChance', 'add', 6]]] }],
      lose: ['You blink. It is closer, and it has your lunch.', { hurt: 9 }] }),
    pick('Knock its head off', { odds: 48, help: ['might', 25],
      win: ['There is another head inside, and a purse inside that.', { gold: 13, loot: 'chest', gone: 1 }],
      lose: ['There is another head inside, and it is awake.', { fight: { who: 'snowblind', rank: 'elite', name: 'What was in the snowman' } }] }));
  meet('dance', 'lady', 'May she have this dance', { light: [0.9, 2.6, 0.6, '#cfe6ff', 0.02] },
    'A frozen lady holds out her hand. Somewhere, the Pale Queen’s band has got to the good part.', 1,
    pick('Dance', { odds: 45, help: ['finesse', 40],
      win: ['You are magnificent. She leaves you a shoe.', { xp: 5, buff: ['Light on your feet', 'feather', 5, [['attackSpeed', 'more', 9], ['dodge', 'add', 5]]] }],
      lose: ['She leads. She leads into a pillar.', { hurt: 7, curse: ['Trodden on', 'boots', 2, [['moveSpeed', 'inc', -20]]] }] }),
    pick('Bow, and back away', { win: ['She curtsies. It takes her an hour. You stay for all of it.', { ward: 12, xp: 3 }] }),
    pick('Ask what she is doing later', { odds: 15, help: ['luck', 35],
      win: ['“Thawing,” she says, and smiles, and something in the room cracks.', { boon: 2 }],
      lose: ['She looks through you. She is very good at it.', { hurt: 5, xp: 3 }] }));
  meet('icewindow', 'icewindow', 'Under the ice', {},
    'A face is looking up at you through the ice. It is mouthing something, slowly, with enormous patience.', 0,
    pick('Read its lips', { odds: 55, help: ['wit', 35],
      win: ['“Left,” it says. “Then left. Mind the spikes.”', { map: 1, xp: 5 }],
      lose: ['“Your laces are undone,” it says. They are.', { xp: 3, heal: 3 }] }),
    pick('Break the ice', { odds: 50, help: ['might', 20],
      win: ['He had been guarding something for somebody. He was so glad to put it down.', { marrow: 12 }],
      lose: ['It turns out he was mouthing “do not break the ice”.', { fight: { who: 'drowned', rank: 'elite', name: 'The man under the ice' } }] }),
    pick('Skate over it', { win: ['Beautifully done. Underneath, he holds up a card with a six on it.', { xp: 2, buff: ['A six', 'speed', 3, [['moveSpeed', 'inc', 25], ['dodge', 'add', 2]]] }] }));

  /* ==================== 5 Gilded Reliquary ==================== */
  biome = 5;
  meet('pardoner', 'pardoner', 'Forgiveness by weight', { light: [0.7, 2.4, 0.6, '#ffd873', 0.05] },
    'A pardoner sells forgiveness by weight. He looks you over, and goes to fetch the big scales.', 2,
    pick('Buy a small one', { cost: { gold: 7 }, win: ['It covers swearing and one goat.', { buff: ['Mostly forgiven', 'angel', 4, [['resAll', 'add', 10], ['damageTaken', 'more', -4]]] }] }),
    pick('Buy the lot', { cost: { gold: 26 }, win: ['There is a discount for bulk. You qualified at the door.', { buff: ['Entirely forgiven', 'angel', 'run', [['resAll', 'add', 14], ['damageTaken', 'more', -8]]] }] }),
    pick('Admit to something small', { win: ['He gives you a free bookmark. It is made of somebody.', { xp: 4, marrow: 3 }] }));
  meet('finger', 'finger', 'The finger of Saint Odo', { light: [0.7, 2.6, 0.8, '#ffd873', 0.03] },
    'The finger of Saint Odo, in a gold box. It is pointing at something behind you.', 1,
    pick('Look behind you', { odds: 55, help: ['luck', 25],
      win: ['A purse, on the floor, in plain sight. He was a very practical saint.', { gold: 13, loot: 'chest' }],
      lose: ['He was pointing them at you.', { fight: { who: 'acolyte', n: 2, name: 'Friend of Saint Odo' } }] }),
    pick('Bow to it', { win: ['It crooks, very slightly. You choose to take that as a blessing.', { ward: 15, xp: 2, learn: { shrines: 1 } }] }),
    pick('Shake it', { cost: { life: 4 }, win: ['A firm grip, for a finger.', { buff: ['A saint’s handshake', 'hand', 4, [['critChance', 'add', 7], ['critMulti', 'add', 15]]] }] }));
  meet('booth', 'booth', 'A confession box', {},
    'A confession box. Somebody inside is already sighing.', 2,
    pick('Confess everything', { win: ['It takes an hour. Twice he asks you to slow down so that he can draw it.', { xp: 12, curse: ['Penance', 'pray', 2, [['damageTaken', 'more', 8]]] }] }),
    pick('Sit on the priest’s side', { odds: 52, help: ['wit', 30],
      win: ['Three saints queue up. You know things now.', { marrow: 12 }],
      lose: ['There was already somebody there. You sat on him.', { hurt: 12 }] }),
    pick('Confess to the weather', { win: ['“That was you?” says the voice. It is a long way from forgiveness, but it is interested.', { heal: 8, xp: 3 }] }));
  meet('plate', 'plate', 'The collection', { light: [0.8, 2.2, 0.6, '#ffd873', 0.04] },
    'A collection plate hangs in the air in front of you, and rattles.', 1,
    pick('Put gold in', { cost: { gold: 6 }, odds: 60, help: ['luck', 20],
      win: ['Somewhere a choir hits a note it has been working up to.', { buff: ['Seen to give', 'pray', 5, [['marrowGain', 'inc', 25]]] }],
      lose: ['It rattles again. It means more.', { xp: 3 }] }),
    pick('Pass it along', { win: ['You hold it out to nobody. Nobody puts something in.', { gold: 5, xp: 3, marrow: 2 }] }),
    pick('Take gold out', { odds: 45, help: ['finesse', 30],
      win: ['You leave a button. It is a good button.', { gold: 20 }],
      lose: ['The sidesmen have been hoping for one like you.', { fight: { who: 'acolyte', n: 2, name: 'Sidesman', pay: 1.2 } }] }));

  /* ==================== 6 Weeping Hollow ==================== */
  biome = 6;
  meet('mouth', 'mouth', 'A mouth in the wall', {},
    'There is a mouth in the wall. It says it has a secret. It has also recently been eating.', 2,
    pick('Put your ear to it', { odds: 58, help: ['luck', 22],
      win: ['It is about the king, a spoon, and where everything is.', { xp: 8, marrow: 3, map: 1 }],
      lose: ['The secret was teeth.', { hurt: 14 }] }),
    pick('Feed it', { cost: { marrow: 5 }, win: ['It chews for a long time. Then it licks you, which you had not asked for, and you feel marvellous.', { heal: 45, buff: ['Licked', 'tentacle', 3, [['regenPct', 'add', 0.4], ['allDamage', 'more', 6]]] }] }),
    pick('Tell it one of yours', { win: ['It is shocked. The whole corridor is. Something drips from the ceiling, which you take as applause.', { xp: 5, marrow: 3 }] }));
  meet('heart', 'heart', 'A heart, unattended', { light: [0.8, 3, 0.9, '#ff5f7e', 0.25] },
    'A heart the size of a cart hangs from the ceiling. It speeds up when it sees you.', 0,
    pick('Hold it', { win: ['There, there. It slows down. So does something in you.', { heal: 22, xp: 1 }] }),
    pick('Squeeze it', { odds: 48, help: ['might', 32],
      win: ['Several rooms away, a door opens and somebody says “ow”.', { marrow: 14 }],
      lose: ['It squeezes back. It uses the room.', { hurt: 16 }] }),
    pick('Match its beat', { need: { stat: ['vigor', 12] }, win: ['Two hearts. You keep the rhythm. It keeps the time.', { buff: ['Two hearts', 'heart', 5, [['maxHp', 'more', 8], ['regenPct', 'add', 0.3]]] }] }));
  meet('eye', 'eye', 'A staring contest', { light: [0.8, 2.4, 0.7, '#ffd04a', 0.03] },
    'An eye as tall as you are, set in the wall. It has not blinked for some time, and wonders if you can beat that.', 1,
    pick('Stare back', { odds: 45, help: ['resolve', 45],
      win: ['It blinks. The ceiling blinks. You have won something, and it is hard to say what.', { buff: ['Unblinking', 'eye', 6, [['critChance', 'add', 8], ['critMulti', 'add', 20]]] }],
      lose: ['You last eleven seconds. It has been there since the ice.', { curse: ['Sore eyes', 'eye', 2, [['critChance', 'add', -6]]] }] }),
    pick('Blink at once', { win: ['It laughs until the room weeps. You bottle some.', { xp: 5, marrow: 3 }] }),
    pick('Poke it', { win: ['Everybody wants to. Now you know what happens.', { fight: { who: 'eyestalk', n: 2, name: 'A friend of the eye', pay: 1.5 } }] }));
  meet('bigtooth', 'bigtooth', 'A loose tooth', {},
    'A loose tooth, taller than you, in the floor. The floor would like you to get it over with.', 2,
    pick('Pull it', { odds: 42, help: ['might', 45],
      win: ['It comes out with a noise like a church falling over. The floor says it did not feel a thing.', { marrow: 14, loot: 'chest', gone: 1 }],
      lose: ['The floor says “not yet”, and bites.', { hurt: 13 }] }),
    pick('Tie it to a door', { need: { stat: ['wit', 15] }, win: ['There is no door. You go and find one. It takes an hour, and it is worth it.', { marrow: 10, xp: 4, gone: 1 }] }),
    pick('Hold the floor’s hand', { win: ['You do not ask which part was the hand.', { heal: 12, xp: 2 }] }));

  /* ==================== 7 Black Court ==================== */
  biome = 7;
  meet('footman', 'footman', 'You are not on the list', { light: [0.9, 2.4, 0.6, '#a259ff', 0.05] },
    'A footman reads slowly down a list. “You are not expected,” he says. “You are never expected.”', 2,
    pick('Slip him some gold', { cost: { gold: 10 }, win: ['“This way, your grace,” he says, and opens the floor.', { skip: 1 }] }),
    pick('Write yourself in', { odds: 48, help: ['wit', 35],
      win: ['Lord of Somewhere. He bows. The wallpaper bows.', { buff: ['Lord of somewhere', 'crown', 6, [['goldGain', 'inc', 35], ['marrowGain', 'inc', 20]]] }],
      lose: ['He checks the spelling. He checks it with his other half.', { fight: { who: 'courtier', rank: 'elite', name: 'The footman’s other half' } }] }),
    pick('Wait to be announced', { win: ['“A person,” he announces. There is some applause, and some of it is thrown.', { ward: 12, xp: 4, marrow: 2 }] }));
  meet('court', 'judge', 'The court is in session', { light: [1, 2.8, 0.7, '#a259ff', 0.05] },
    'The court is in session. You are the accused. You are also late, and that has been added.', 0,
    pick('Plead guilty', { win: ['You are sentenced to be here. You point out that you are here. Time served, with costs.', { xp: 4, heal: 8, marrow: 2 }] }),
    pick('Plead not guilty', { odds: 38, help: ['luck', 32],
      win: ['Gasps. Damages are awarded. Several people faint, and one of them was already dead.', { marrow: 17 }],
      lose: ['The jury takes no time at all. The jury is a clock.', { curse: ['Found against', 'scales', 4, [['damageTaken', 'more', 10]]] }] }),
    pick('Object', { need: { stat: ['wit', 18] }, odds: 45, help: ['wit', 35],
      win: ['“Sustained,” says the judge. He has waited four hundred years to say it. He is crying.', { draft: 1 }],
      lose: ['“To what?” says the judge. You gesture at everything.', { xp: 5 }] }));
  meet('seat', 'throne', 'An empty throne', { light: [0.8, 2.6, 0.6, '#a259ff', 0.05] },
    'An empty throne, still warm.', 2,
    pick('Sit', { odds: 32, help: ['resolve', 35],
      win: ['It suits you. A very long way down, something very large stands up.', { boon: 1, buff: ['Sat in the chair', 'crown', 4, [['allDamage', 'more', 10]]] }],
      lose: ['It was not a throne. It was a man having a rest.', { hurt: 22 }] }),
    pick('Check down the back of it', { odds: 65, help: ['luck', 20],
      win: ['Coins, a comb and the deeds to Wales.', { gold: 17 }],
      lose: ['A hand. It is also checking.', { hurt: 8 }] }),
    pick('Dust it', { win: ['Somebody should. There is a knuckle under the cushion, and nobody is asking for it.', { xp: 5, marrow: 3 }] }));
  meet('undersign', 'invitation', 'By royal appointment', {},
    'An invitation floats down. The King Below requests the pleasure of your company, in part or in full.', 1,
    pick('Accept', { win: ['A carriage arrives. The carriage is hungry, and it has brought a friend.', { fight: { who: ['hellknight', 'shade'], n: 2, name: 'Royal escort', pay: 1.7 } }] }),
    pick('Send your regrets', { win: ['You have plenty. It takes both sides of the card. The envelope had a knuckle in it.', { xp: 5, heal: 5, marrow: 3 }] }),
    pick('Ask if there is food', { odds: 55, help: ['wit', 25],
      win: ['There is. You do not ask, and they do not say.', { heal: 50, mana: 100 }],
      lose: ['There is. They measure you for it.', { curse: ['On the menu', 'fang', 3, [['damageTaken', 'more', 9]]] }] }));

  /* ==================== hardly ever ==================== */
  biome = null;
  meet('devil', 'devil', 'A very polite devil', { w: 2.5, need: { floor: 6 }, light: [0.9, 3, 0.9, '#e2533a', 0.08], again: 'The polite devil stands up when you come in. “Same terms,” he says. “The letters are larger. You looked like you needed it.”' },
    'A very polite devil has a contract, a pen and all night. “Do read it,” he says. “Nobody does.”', 2,
    pick('Sign', { win: ['He blows on the ink. You feel the weight come off you, along with some of the rest.', { boon: 3, gone: 1, curse: ['Under contract', 'quill', 'run', [['maxHp', 'more', -35]]] }] }),
    pick('Read it', { odds: 30, help: ['wit', 45],
      win: ['There is a spelling mistake in clause nine. He goes pale, then red, then pays.', { boon: 2, gone: 1 }],
      lose: ['It is forty pages. He waits. It is all perfectly in order, and you now know what will happen to you.', { xp: 9 }] }),
    pick('Decline', { win: ['“Same time next death, then,” he says, and holds the door.', { xp: 6, heal: 10, gone: 1 }] }));
  meet('death', 'death', 'Somebody on her lunch', { w: 2.5, need: { deaths: 10 }, again: 'Death again, with soup. “{deaths} now,” she says. “I’m not counting. Well, I am.”' },
    'Death is on her lunch break. “{deaths} times,” she says, “and you have never once said hello.”', 0,
    pick('Say hello', { win: ['She gives you half her sandwich. It is egg. It is the best thing that has happened to you down here.', { heal: 60, xp: 7 }] }),
    pick('Ask how long you have', { win: ['“Not until Thursday,” she says. You forget to ask which.', { buff: ['Not until Thursday', 'hourglass', 4, [['damageTaken', 'more', -18]]] }] }),
    pick('Play her at chess', { odds: 20, help: ['wit', 45],
      win: ['She lets you win. She will not say why, and it bothers you.', { revive: 1, boon: 1 }],
      lose: ['Eleven moves. She says you were very brave, in the tone people use for dogs.', { hurt: 35, xp: 5 }] }));
  meet('goose', 'goose', 'A goose', { w: 2.5, need: { floor: 3 }, again: 'The goose. It remembers you. You can tell from the neck.' },
    'A goose. There is no explanation for the goose.', 0,
    pick('Let it pass', { win: ['It takes its time. It leaves something behind. You choose to call it marrow.', { xp: 7, marrow: 6 }] }),
    pick('Offer it some gold', { cost: { gold: 5 }, odds: 50, help: ['luck', 30],
      win: ['It lays something. You decide not to have questions.', { gold: 32, loot: 'boss' }],
      lose: ['It eats the gold. It eats a button. It looks at the next button.', { hurt: 15 }] }),
    pick('Raise your weapon', { win: ['The goose raises nothing. The goose does not need to.', { gone: 1, fight: { who: 'direboar', rank: 'elite', name: 'The goose', hp: 1.8, dmg: 1.3, pay: 4 } }] }));
})(typeof window !== 'undefined' ? window : globalThis);
