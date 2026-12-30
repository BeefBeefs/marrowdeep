/* Marrowdeep encounters that ask what he is good at. Same words as js/data/encounters.js, where meet, pick, need, cost and the outcomes are explained.
   Pictures: js/gfx/encounter-art-skill.js. Rules: js/encounters.js, lacks(), helpOf() and show().

   help: { disc, up }    beside help: [stat, n]. A discipline adds up * level / (level + 30) points, so level 30 gives half of it and every further level still a little
   need: { disc: [id, level] }    locked with its reason from half that level on, not mentioned at all below

   craft(label, discipline, base, win, lose)    an answer with odds: base points without any practice, and up is what is missing to a hundred. In other words level 30
                                                halves the chance that it goes wrong. It never gets to a hundred. Trying it trains the discipline, win or lose
   extra(id of a meeting, ...)                  one more answer at the END of a meeting that exists already: places and defaults in the older files stay as they are */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.encounters = MD.DATA.encounters || {}, DISC = MD.DATA.disciplines || {};
  let biome = null;
  const pick = (label, o) => {
    const c = Object.assign({ label }, o);
    for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]);
    return c;
  };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: biome == null ? 10 : 22, text, idle, choices }, biome == null ? null : { in: biome }, o); };

  /* What one try is worth to a discipline: about 35 experience, as much as sitting down at a fire, win or lose. Practice that happens in a meeting (steps, blows,
     bandages) is counted as what it is. What did not happen there is not: deaths, finds, kills, spells and the like are quoted on stones and asked for by deeds and strangers,
     so an answer about them has a counter of its own. js/meta.js keeps told_ out of the practice in his sleep where the discipline itself has none */
  const TRY = 35, LEARN = {}, TOLD = 'dying goingbackdown gravetheology appraisal landmarks stairmanship lore_undead lore_beast snobbery quickstudy looting gambling lockwork nosiness drinking gardening tinkering scrapping delegation mercy crowdwork muttering'.split(' ');
  MD.COUNTER_TEXT = MD.COUNTER_TEXT || {};
  for (const id of TOLD) if (DISC[id]) { const k = 'told_' + id; DISC[id].on[k] = TRY; if (!MD.COUNTERS.includes(k)) MD.COUNTERS.push(k); MD.COUNTER_TEXT[k] = 'answering strangers'; }
  for (const id in DISC) { const on = DISC[id].on, own = Object.keys(on).filter(k => !Object.values(DISC).some(d => d.id !== id && d.on[k])), k = own.pop() || Object.keys(on)[0]; LEARN[id] = { [k]: Math.max(1, Math.round(TRY / on[k])) }; }
  const craft = (label, disc, odds, win, lose) => { const c = pick(label, { odds, help: { disc, up: 100 - odds }, win, lose }); for (const o of [c.win, c.lose]) o.learn = LEARN[disc]; return c; };
  const extra = (id, label, need, win, sequel) => { const e = D[id], n = e.choices.push(pick(label, { need, win })) - 1; if (sequel && e.again && !Array.isArray(e.again) && typeof e.again === 'object') e.again[n] = sequel; };      // sequel: what they say the next time (js/data/encounters-again.js)

  /* ==================== anywhere ==================== */

  meet('headcount', 'headcount', 'The headcount', { light: [0.7, 2.4, 0.6, '#ffcf7a', 0.05], again: 'The dead sergeant again. He has got to nine thousand and one. “You,” he says. “You were the one.”' },
    'A dead sergeant is counting everybody on this floor. He is one over, and his pencil has stopped at you.', 2,
    craft('Not be here', 'absenteeism', 30,
      ['He counts again. Now it comes out right. He thanks the gap where you were, and pays it.', { marrow: 9, xp: 3 }],
      ['You are marked absent, which is a start. Then you are marked down for it.', { curse: ['Marked down', 'quill', 2, [['critChance', 'add', -4]]] }]),
    craft('Fall in with the dead', 'lore_undead', 34,
      ['You know how they stand: a little to the left, and in no hurry. He counts you twice, and pays you twice.', { marrow: 9, xp: 2 }],
      ['You breathe. The whole back row turns to look. Nobody has shown off like that in years.', { fight: { n: 2, name: 'Back row regular', hp: 0.8, pay: 1.3 } }]),
    pick('Let him start again', { win: ['It is soothing. Around four hundred you nod off, and nobody minds.', { heal: 10, xp: 3 }] }));

  meet('accounts', 'ledgerwife', 'The ferryman’s wife', { light: [0.6, 2.4, 0.7, '#ffcf7a', 0.08], again: 'The ferryman’s wife, on a new ledger. “He waved somebody through again,” she says, looking at you over it.' },
    'The ferryman’s wife keeps his books. “He lets them all off,” she says, and wets a finger. “I do not.”', 2,
    craft('Tell her that you have an account', 'dying', 32,
      ['She looks it up. You have your own page. It is in credit: he has been charging you both ways.', { gold: 13, marrow: 2 }],
      ['She looks it up. You have your own page. There are nine late fees on it, and she takes them out of you.', { hurt: 12 }]),
    craft('Go over the fares with her', 'haggling', 35,
      ['“Four bearers, one corpse,” you say. “That is one fare.” She looks at you as if you were handsome.', { gold: 14, xp: 2 }],
      ['“And the coffin,” she says. “And the waiting.” Nobody has ever left that desk owing less.', { curse: ['Overcharged', 'scales', 3, [['goldGain', 'inc', -25], ['luck', 'add', -4]]] }]),
    pick('Hold the candle for her', { win: ['She adds up by it for a while. “You do not talk,” she says. “That is worth something.” It is worth three.', { xp: 4, marrow: 3 }] }));

  meet('edge', 'edgeboys', 'The edge', { again: 'The hole again. There is only one boy now. He says that he won.' },
    'Two dead boys are seeing who dares to stand nearest to a very deep hole. There used to be five of them.', 2,
    craft('Stand nearer', 'brinkmanship', 30,
      ['Toes over. Then heels. The boys go quiet, and hand you everything in their pockets, one toe included.', { marrow: 10, xp: 2 }],
      ['You win. You go on winning for about nine feet, and land on the other three.', { hurt: 14 }]),
    craft('Show them what happens', 'hardway', 34,
      ['You fall in, thoroughly. They take notes. You climb out with somebody’s savings.', { gold: 12, xp: 4 }],
      ['You slip before you can begin. It is a good lesson, and nobody was looking.', { curse: ['A turned ankle', 'boots', 2, [['moveSpeed', 'inc', -20], ['dodge', 'add', -2]]] }]),
    pick('Say that their mother is looking', { win: ['Both of them step back and stand up straight. She has been dead for years. It still works.', { xp: 4, marrow: 3 }] }));

  meet('godstall', 'godstall', 'Gods, second hand', { light: [0.7, 2.6, 0.7, '#ffd873', 0.06], again: 'The barrow of gods. There is a new one at the front, marked down. It has your nose.' },
    'A man sells second hand gods from a barrow. “All of them work,” he says. “Only not with each other.”', 2,
    craft('Believe in the nearest one', 'piety', 34,
      ['It had given up hoping. It goes pink, and overdoes it.', { marrow: 3, buff: ['Overdone', 'pray', 5, [['allDamage', 'more', 11], ['damageTaken', 'more', -4]]] }],
      ['The one behind it saw that. Now they are not speaking, and you get the weather from both.', { hurt: 11 }]),
    craft('Turn one over for the mark', 'appraisal', 30,
      ['Under the foot it says MADE IN HEAVEN. He has it down as brass. You give him the price of brass.', { gold: 9, loot: 'chest' }],
      ['Under the foot it says DO NOT TURN OVER. It is an old god, and it had only just got comfortable.', { curse: ['Looked under', 'eye', 3, [['luck', 'add', -8]]] }]),
    pick('Say that you are only looking', { win: ['“So are they,” he says. One of them winks. As far as you can tell it does you good.', { ward: 12, xp: 3 }] }));

  meet('satisfaction', 'duellist', 'A matter of honour', { again: 'The gentleman again. He has written down what you said last time, and reads it out. It is rather good.' },
    'A dead gentleman demands satisfaction. He has brought both pistols. He has forgotten what it was you said.', 3,
    craft('Send a second', 'humanshields', 29,
      ['Somebody creaks forward for you. The shot goes through him and into the gentleman’s hat. Honour is satisfied.', { marrow: 9, gold: 3 }],
      ['Nobody steps forward. You can hear them all not doing it.', { hurt: 13 }]),
    craft('Be introduced first', 'introductions', 33,
      ['You give your name, your trade and the flat of the spade, in one breath. He never gets as far as his own name.', { marrow: 8, xp: 4 }],
      ['He is a viscount. It takes him a quarter of an hour to say so, and he fires during the second estate.', { hurt: 12 }]),
    craft('Mumble it again', 'muttering', 32,
      ['He asks you to speak up. You do not. He comes closer, and closer, and then he is crying on your shoulder.', { xp: 8, marrow: 5 }],
      ['“I heard that,” he says. So did his cousins.', { fight: { n: 2, name: 'Injured cousin', hp: 0.8, pay: 1.3 } }]),
    pick('Apologise in general', { win: ['“For all of it?” For all of it. He puts one pistol away, and gives you the powder money.', { xp: 3, gold: 3, marrow: 2 }] }));

  meet('sleeper', 'sleeper', 'Somebody large, asleep', { again: 'The large man, still asleep, a little further along. He has a pillow now. It used to be somebody.' },
    'A very large man is asleep across the whole corridor, with a purse under his head. He is smiling at something.', 3,
    craft('Step over him', 'footwork', 38,
      ['One foot, the other foot, and a pause on his stomach that you will never mention. His pockets were on the way.', { gold: 8, marrow: 4 }],
      ['He rolls over. You are now on the inside of somebody else’s good night.', { hurt: 10 }]),
    craft('Swap the purse for your hat', 'looting', 35,
      ['He sighs, and pulls the hat closer. In the end you take the hat as well. It is a good hat.', { gold: 15 }],
      ['It was not a purse. It was a smaller man, and he had been asleep too.', { fight: { rank: 'elite', name: 'The smaller man', hp: 0.8 } }]),
    craft('Lie down beside him', 'resting', 33,
      ['He has the good half of the blanket, but he is as warm as a cow. You get up years younger.', { heal: 45, xp: 2, buff: ['Slept like the dead', 'moon', 3, [['maxHp', 'more', 8]]] }],
      ['He snores. It is not the noise, it is the pull. You lose a boot and some hair.', { curse: ['Slept badly', 'eye', 2, [['attackSpeed', 'more', -7]]] }]),
    pick('Straighten his blanket', { win: ['“Thank you, mother,” he says, in a voice like a quarry. You feel oddly looked after.', { heal: 9, xp: 3 }] }));

  meet('digcrew', 'digcrew', 'A hole, in progress', { light: [0.6, 2.4, 0.7, '#ffcf7a', 0.08], again: 'The same diggers. The hole has moved a yard to the left. “We hit something,” they say. It was the floor.' },
    'Three skeletons have been digging here since spring. The hole is the size of a hat. The foreman has been eaten.', 3,
    craft('Tell them that it is a fine hole', 'peptalks', 33,
      ['It has never been told. By the end of the speech it is four feet deep, and one of them is singing.', { marrow: 9, xp: 2 }],
      ['You get carried away and say that they are like a family. They stop, and think about theirs.', { curse: ['A heavy silence', 'mask', 2, [['allDamage', 'more', -7]]] }]),
    craft('Put the tall one in charge', 'delegation', 30,
      ['He puts the short one in charge, who puts the other one in charge. You never find out who dug it.', { gold: 8, marrow: 5 }],
      ['The tall one has ideas. The first of them is that you should be in the hole.', { hurt: 12 }]),
    craft('Show them with the spade', 'spadework', 35,
      ['Blade, boot, lean. They gather round, and ask to see it again. At the bottom there is a box.', { marrow: 6, loot: 'chest' }],
      ['You put your back into it. Your back stays in it.', { curse: ['A bad back', 'spade', 2, [['attackSpeed', 'more', -8]]] }]),
    pick('Admire it from above', { win: ['“Coming on,” you say. They lean on their spades, all three, and for a while it is a proper job.', { xp: 4, marrow: 3 }] }));

  meet('coughmixture', 'apothecary', 'Something for the chest', { light: [0.7, 2.4, 0.6, '#a8e87a', 0.05], again: 'The apothecary has a new bottle, and there are two of them on the floor now. “I think that it was the cork,” he says.' },
    'A dead apothecary wants his cough mixture tried. The last one to try it is on the floor, not coughing.', 2,
    craft('Drink it down', 'drinking', 32,
      ['It goes down like a ladder. You do not cough. You may never cough again. He weeps into his sleeves.', { heal: 40, xp: 2, buff: ['Cough mixture', 'flask', 4, [['healPower', 'more', 15], ['attackSpeed', 'more', 6]]] }],
      ['You do not cough either. You lie down next to the other one, and do not cough together.', { hurt: 12 }]),
    craft('Smell the label first', 'toxicology', 30,
      ['“Too much yew,” you say. “And whose is the thumb?” He pays you as one colleague pays another.', { marrow: 9, gold: 2 }],
      ['It was in the label.', { curse: ['It was in the label', 'vial', 2, [['healPower', 'more', -25]]] }]),
    pick('Cough, to be polite', { win: ['“Works,” he writes down. He gives you a lozenge, and would like it back when you have finished.', { heal: 11, xp: 3 }] }));

  meet('lostfuneral', 'procession', 'A funeral, lost', { light: [0.6, 2.4, 0.6, '#ffcf7a', 0.06], again: 'The same funeral. The lid is open now, and he is walking next to them with the map.' },
    'Two bearers are carrying a coffin round in circles. The man inside it is giving directions.', 2,
    craft('Turn left at the body', 'landmarks', 30,
      ['It is your body. You remember the place well. They set him down to the inch, and he tips you through the lid.', { marrow: 8, gold: 4 }],
      ['Somebody has moved the body. You all meet the wall, and then the coffin meets you.', { hurt: 12 }]),
    craft('Walk in front, slowly', 'walking', 38,
      ['You have the walk for it. By the second corner there are mourners, and one of them has a plate.', { marrow: 9 }],
      ['You walk in front, and you do it well. When you turn round there is nobody behind you but the echo.', { xp: 2, curse: ['Walked too far', 'footprints', 2, [['moveSpeed', 'inc', -20]]] }]),
    pick('Take off your hat', { win: ['The bearers nod. The man inside thanks you for the thought, and asks if you have seen a gate.', { xp: 4, marrow: 3 }] }));

  meet('anyminute', 'deathbed', 'Any minute now', { light: [0.6, 2.6, 0.7, '#ffcf7a', 0.06], again: 'The same bed, the same man, a better chair. “Any minute now,” says his wife. She has had the room papered.' },
    'A man has been about to die since Michaelmas. His wife has brought a chair, and then a stove.', 3,
    craft('Help him along', 'mercy', 32,
      ['You hold his hand, and tell him that he may. “Oh, good,” he says. She gives you the stove. It is full of money.', { marrow: 9, gold: 2 }],
      ['He feels much better. Everybody looks at you. There was a party planned.', { curse: ['Not forgiven', 'mask', 3, [['luck', 'add', -8]]] }]),
    craft('Wait with them', 'patience', 30,
      ['You outlast the stove, an aunt and the summer. He leaves you the clock. He says that you have earned it.', { xp: 6, marrow: 7 }],
      ['You only meant to sit down. You have missed a meal, a birthday and most of your left leg.', { hurt: 10 }]),
    craft('Tell him what comes next', 'gravetheology', 27,
      ['You have been. You know where the draught comes in. He goes off happy, with a scarf and a list.', { boon: 0 }],
      ['You mention the worms too early. He sits up. He will live to be ninety, and in this room.', { curse: ['Asked to leave', 'mask', 2, [['allDamage', 'more', -8]]] }]),
    pick('Take a sandwich', { win: ['“Somebody should,” says the widow. She has been calling herself that for weeks. It is ham.', { heal: 12, xp: 2 }] }));

  meet('chainedbox', 'strongbox', 'Chained to it', { again: 'The man with the strongbox. “I have thought about it,” he says. “I may have been delivering it.”' },
    'A skeleton is chained to a strongbox. He cannot remember whether he was guarding it or stealing it.', 2,
    craft('Agree with the lock', 'lockwork', 30,
      ['It had wanted to be open all along. Nobody had put it like that before. He asks for one coin, for old times.', { gold: 12, loot: 'cache' }],
      ['You and the lock do not agree. The lock has the stronger view, and a needle.', { hurt: 11 }]),
    craft('Ask a dozen more questions', 'nosiness', 33,
      ['Around the tenth it comes back to him. He was the bank. He is so relieved that he lets you make a withdrawal.', { gold: 9, marrow: 4 }],
      ['It comes back to him. He was guarding it.', { fight: { who: 'skeleton', rank: 'elite', name: 'The man who was guarding it' } }]),
    pick('Loosen the chain a bit', { win: ['“Oh, that is nicer,” he says. He has had it on the tight hole all this time, to look smart.', { xp: 4, marrow: 3 }] }));

  meet('examination', 'exam', 'Turn over your papers', { light: [0.8, 2.6, 0.6, '#ffe6b8', 0.03], again: 'The examination again. Your desk is still free. Somebody has carved your name in it, and a date that has not been yet.' },
    'Two students have died waiting for the bell. The third desk is free, and the paper on it is face down.', 3,
    craft('Turn it over', 'quickstudy', 33,
      ['You learn the whole subject between question one and question two. It has gone again already, but the mark stands.', { xp: 14, marrow: 2 }],
      ['Question one is “Why?”. You write for an hour, and hand in a drawing of a boat.', { curse: ['A poor report', 'quill', 2, [['critChance', 'add', -4]]] }]),
    craft('Throw a paper dart', 'aim', 34,
      ['Once round the room and into the examiner’s ear. Two jaws drop. One of them had money in it.', { gold: 8, marrow: 4 }],
      ['It comes back. It has been marked.', { hurt: 10 }]),
    craft('Have been ill that day', 'absenteeism', 28,
      ['A note arrives from your mother. Her spelling has improved since the funeral. You pass on average.', { xp: 6, marrow: 7 }],
      ['They hold it again, only for you. Everybody comes to watch.', { hurt: 10 }]),
    pick('Sharpen the pencil', { win: ['You sharpen it down to nothing. It is the most peaceful hour that you have ever had in a school.', { heal: 9, xp: 3 }] }));

  /* ==================== 0 Potter's Field ==================== */
  biome = 0;
  meet('allotment', 'allotment', 'Marrows, the other sort', { again: 'The allotment again. He has put up a scarecrow. It has your coat, and your way of standing.' },
    'A dead man is proud of his allotment. He grows marrows. “The other sort,” he says, but not which.', 2,
    craft('Tell him about his beans', 'gardening', 33,
      ['Too much shade, and not enough uncle. He digs one in while you watch, and the beans stand up.', { marrow: 9, xp: 2 }],
      ['He has won prizes for those beans. He shows you the prizes. They are heavy, and he throws them.', { hurt: 10 }]),
    craft('Tap one and listen', 'marrowing', 36,
      ['It is the other sort, all right. You take the thin end. He takes a bow.', { marrow: 9 }],
      ['It taps back.', { fight: { who: 'shambler', rank: 'elite', name: 'Something from the vegetable bed', hp: 0.8 } }]),
    pick('Lean on the fence', { win: ['You talk about rain for a while. Neither of you has seen any for years.', { heal: 9, xp: 3 }] }));

  meet('doublebooked', 'twofunerals', 'Double booked', { again: 'Two funerals again, and a third coming up the path. This one has a band.' },
    'Two funerals have met at one grave. The better one has plumes. The other one has brought its own shovel.', 2,
    craft('Stand with the better one', 'snobbery', 31,
      ['You find fault with the plumes. They take you for family. By the second hymn you are in the will.', { gold: 15 }],
      ['You say “napkin” in the wrong accent. Both funerals hear it.', { curse: ['Talked about', 'mask', 2, [['luck', 'add', -8]]] }]),
    craft('Work the crowd', 'crowdwork', 34,
      ['One joke for the widow, and one for the other widow. In the end both lots go down together, holding hands.', { marrow: 9, xp: 2 }],
      ['It is the wrong joke for both of them, and the first thing that they have agreed on.', { hurt: 12 }]),
    pick('Dig the hole a bit wider', { win: ['“Side by side,” you say. “It is warmer.” Both of them pay you, and neither looks at the other.', { marrow: 4, xp: 3 }] }));

  /* ==================== 1 Root Cellar ==================== */
  biome = 1;
  meet('badger', 'badger', 'On your side of the path', { again: 'The badger again. He has a walking stick now, and somebody’s spectacles. He is waiting to be asked.' },
    'A badger is sitting in the middle of the path, in a hat. It is not his hat, and he would like you to ask.', 2,
    craft('Make yourself large', 'lore_beast', 34,
      ['You make yourself large. He makes himself larger. You raise your hat, he raises his, and there is money in it.', { gold: 9, marrow: 4 }],
      ['He makes himself small, and quick, and comes in at the ankle.', { hurt: 12 }]),
    craft('Let him bite the pointy bit', 'prickliness', 29,
      ['He chews it for a while and thinks it over. He leaves you two teeth, and the benefit of the doubt.', { marrow: 10 }],
      ['He finds the bit of you that is not pointy. It takes him no time at all.', { curse: ['Bitten', 'fang', 2, [['moveSpeed', 'inc', -20], ['dodge', 'add', -2]]] }]),
    pick('Ask about the hat', { win: ['It is a long story, and everybody in it was eaten. He tells it very well.', { xp: 4, marrow: 3 }] }));

  /* ==================== 2 Drowned Cisterns ==================== */
  biome = 2;
  meet('longbreath', 'breathman', 'Since the flood', { light: [0.7, 2.4, 0.6, '#8fd8e8', 0.03], again: 'The drowned man again, cheeks out. He holds up a slate. It says BEST OF THREE.' },
    'A drowned man bets that he can hold his breath for longer than you. He has been in practice since the flood.', 2,
    craft('Take him on', 'manahandling', 31,
      ['In through the nose, and that is all. After an hour he asks if you are well. He had to breathe in to ask.', { marrow: 8, mana: 100 }],
      ['You last four minutes. He claps, slowly, because of the water.', { hurt: 11 }]),
    craft('Put your money on him', 'gambling', 34,
      ['He is dead. Some bets are not brave, they are only sums.', { gold: 15 }],
      ['He laughs. It is the first breath that he has let out in ninety years, and it was your bet.', { curse: ['A bad bet', 'dice', 2, [['luck', 'add', -8]]] }]),
    pick('Hold his watch', { win: ['It has stopped. So has he. You tell him that he is doing very well, and he glows a bit.', { xp: 4, marrow: 3 }] }));

  /* ==================== 3 The Kilns ==================== */
  biome = 3;
  meet('goneout', 'stoker', 'Out', { light: [0.6, 2.2, 0.5, '#ff9a48', 0.08], again: 'The furnace is out again. The stoker has hung a card on it. It says RESTING.' },
    'The great furnace has gone out. The stoker has been dead in front of it for years, and is mortified.', 3,
    craft('Light it', 'kindling', 32,
      ['Everything is firewood. You start with the chair, and then the sign about fires. He takes off his cap to it.', { marrow: 5, buff: ['Warm right through', 'flame', 4, [['allDamage', 'more', 11]]] }],
      ['You light it. You also light the stoker, and a fair bit of yourself.', { hurt: 12 }]),
    craft('Hit it where it sticks', 'tinkering', 31,
      ['Third rivet from the left, flat of the hand. It coughs, and years of loose change come out of the grate.', { gold: 14, xp: 2 }],
      ['That was the rivet that held on the other rivets.', { hurt: 11 }]),
    craft('Take it to bits', 'scrapping', 29,
      ['It comes apart in good lumps. “I never liked it,” he says. He keeps the door, for his wall.', { gold: 9, loot: 'chest' }],
      ['Something has been living in the flue. It liked things as they were.', { fight: { rank: 'elite', name: 'The tenant of the flue', hp: 0.8 } }]),
    pick('Blow on it for him', { win: ['Not a spark. But he has company, and you have both gone red, which is something like it.', { heal: 9, xp: 3 }] }));

  /* ==================== 4 Rimevault ==================== */
  biome = 4;
  meet('halfwayup', 'stairpriest', 'Half way up', { light: [0.9, 2.8, 0.7, '#cfe6ff', 0.02], again: 'The priest on the stairs. He is four steps lower. “I am looking at it from all sides,” he says.' },
    'A staircase goes up into the ice. A dead priest is standing half way, and is no longer sure about the rest.', 2,
    craft('Tell him about down', 'stairmanship', 35,
      ['“Everything helps you with down,” you say. You take his elbow. At the bottom he is quite a different man, and pays you.', { marrow: 9, xp: 2 }],
      ['You demonstrate. Every single stair helps.', { hurt: 13 }]),
    craft('Go through the doctrine', 'gravetheology', 27,
      ['You tell him what is up there, from notes. He looks at the stairs, and at you, and gives you his collar.', { boon: 0 }],
      ['You differ over the second coffin. It gets loud, and something in the ice wakes up to join in.', { fight: { who: 'icewight', rank: 'elite', name: 'A third opinion', hp: 0.8 } }]),
    pick('Sit on a step with him', { win: ['You both look up for a while. Then you both look down. He says that it was a help.', { ward: 12, xp: 3 }] }));

  /* ==================== 8 The Pest House ==================== */
  biome = 8;
  meet('scratch', 'nurse', 'This will hurt', { light: [0.8, 2.4, 0.6, '#f3eb9c', 0.04], again: 'The same nurse. “You will feel a small scratch,” she says. She is holding the saw.' },
    '“This will hurt,” says a dead nurse, and looks about her for somebody that it could hurt.', 2,
    craft('Say nothing at all', 'callus', 36,
      ['The needle bends. She tries the big one. She tries the one for horses. Then she gives you the horses’ sugar.', { marrow: 8, heal: 15 }],
      ['You say nothing. You say it so loudly that they hear it two floors down.', { hurt: 12 }]),
    craft('Get better at once', 'convalescence', 33,
      ['You sit up, pink, with an appetite. She has to sit down. Nobody has ever done it in front of her.', { heal: 50, xp: 6, marrow: 2 }],
      ['You have a relapse, out of nerves. She is delighted, and goes to fetch the others.', { curse: ['A relapse', 'vial', 2, [['maxHp', 'more', -8]]] }]),
    pick('Show her your tongue', { win: ['“Oh dear,” she says, fondly, and writes a whole page. You get a boiled sweet. It is an eye.', { heal: 12, xp: 2 }] }));

  /* ==================== 9 The Humming Tombs ==================== */
  biome = 9;
  meet('ringers', 'ringers', 'Short of one', { light: [0.8, 2.6, 0.7, '#ffc02e', 0.05], again: 'The ringers again. They have given the hand a chair and a name. It is called Colin, and it is always early.' },
    'Two dead ringers and three ropes. “We are one short,” they say. There is a hand on the third rope already.', 2,
    craft('Take the third rope', 'bellringing', 30,
      ['A bell is only a head that was brought up properly. They let you do the last one by yourself.', { marrow: 9, ward: 10 }],
      ['You pull. The rope has other plans, and they are upstairs.', { hurt: 13 }]),
    craft('Ring until they stop', 'stamina', 35,
      ['They stop on Thursday. You had not noticed. You are paid by the hour.', { gold: 9, marrow: 4 }],
      ['They do not stop. They never have. Somebody has to carry you as far as the door.', { curse: ['Rung out', 'hourglass', 2, [['attackSpeed', 'more', -8]]] }]),
    pick('Count for them', { win: ['One, two, three, you say. And then, all together and very politely, nothing.', { ward: 12, xp: 3 }] }));

  /* ==================== one more answer for people he knows already ==================== */
  const good = (id, l) => ({ disc: [id, l] });
  extra('riddle', '“Me”', good('goingbackdown', 12), ['It stops humming. It had the answer written down under the books. It is your name, and it is spelled right.', { xp: 8, marrow: 4 }]);
  extra('maud', 'Square off her corners', good('spadework', 40), ['You cannot help it. She looks at them for a long time and says nothing. From Maud, that is a medal.', { marrow: 8, xp: 5 }]);
  extra('well', 'Wish under your breath', good('muttering', 15), ['You do not catch what you said. The well does. “Fair enough,” it says.', { buff: ['Something you muttered', 'star', 4, [['marrowGain', 'inc', 20], ['xpGain', 'inc', 15]]] }]);
  extra('hanged', 'Compare notes', good('dying', 15), ['He has the one. You have {deaths}. He asks you to go more slowly, and to do the voices.', { xp: 8, marrow: 3 }]);
  extra('campfire', 'Boots off, properly', good('resting', 30), ['Boots, hat, the lot. Somebody comes back for the stew, sees how you are doing it, and tucks you in.', { heal: 50, buff: ['Properly rested', 'campfire', 3, [['maxHp', 'more', 8]]] }]);
  extra('dog', 'Say “sit”', good('lore_beast', 15), ['It sits. You are both surprised. It gives you a paw, and then, since you seem to know about dogs, the rest of the leg.', { marrow: 8 }]);
  extra('mimic', 'Agree with it', good('lockwork', 25), ['You tell it that it is a very good chest. The lid comes up by itself. It was only ever nerves.', { gold: 6, loot: 'chest' }]);
  extra('fiddler', 'Keep time on a skull', good('bellringing', 10), ['Everybody’s head makes a slightly different note. You find the one that he had been missing.', { mana: 60, buff: ['In time', 'speed', 4, [['attackSpeed', 'more', 8]]] }]);
  extra('scribe', 'Laugh, and leave it at that', good('lastlaugh', 10), ['“Ha,” he writes. He looks at it for a while. It is the only one in the book that nobody has crossed out.', { xp: 12 }]);
  extra('coffinman', 'Not have been here', good('absenteeism', 25), ['He looks at the place where you were standing. He has started to doubt the whole evening, and has left his samples out.', { marrow: 5, gold: 4 }]);
  extra('tapeboy', 'Get better while he watches', good('convalescence', 20), ['He crosses out the number. He crosses out the next one. He goes home early, and it does him good too.', { heal: 50, xp: 3 }]);
  extra('guards', 'Look through the keyhole', good('nosiness', 18), ['Both of them want to know what you saw. Neither has ever dared. You charge them for it.', { gold: 7, map: 1 }]);
  extra('ghostgirl', 'Throw it a long way', good('aim', 15), ['It goes through six walls. So does she, shrieking. You hear her tell somebody that she has a new best friend.', { xp: 8, marrow: 3 }]);
  extra('union', 'Send somebody to sign for you', good('delegation', 12), ['He joins, he pays, he goes to the meetings. By Friday he is the treasurer, and sends you a share.', { gold: 9, xp: 3 }]);
  extra('grinder', 'Mend the wheel', good('tinkering', 20), ['It has squeaked since before he was blind. He listens to it not squeaking, and does yours for nothing.', { buff: ['Ground for nothing', 'hammer', 4, [['attackDamage', 'more', 10], ['spellDamage', 'more', 10]]], xp: 2 }]);
  extra('widow', 'Tell them how it works', good('gravetheology', 10), ['You have been in one, and you explain about the lid. She says what she came to say, louder. So, after a while, does he.', { marrow: 6, xp: 3 }], 'The widow again. The two of them have it all sorted out, she says. Now she comes for the arguments.');
  extra('bellgrave', 'Wait until it stops', good('patience', 15), ['It stops on the second day. Now it is an ordinary grave, and you know what to do with an ordinary grave.', { marrow: 7, xp: 2 }], 'A little brass bell, on a new grave. It is ringing slowly, to make it last. It has heard about you and the second day.');
  extra('shed', 'Price the good spade', good('appraisal', 10), ['You hold it to the light and suck your teeth. The shed is so ashamed that a drawer slides open.', { gold: 7, loot: 'cache' }], 'The Sexton’s shed. Everything in it has a price on it now. The good spade has a second one, crossed out, with your thumbprint on it.');
  extra('tea', 'Drink both', good('drinking', 20), ['One of them was poison. You would like to know which, for next time. She pours you a third, out of respect.', { heal: 35, buff: ['Two cups', 'leaf', 4, [['resVenom', 'add', 15], ['regenPct', 'add', 0.25]]] }], 'The root witch puts out three cups, and does not say anything about any of them. “It would only spoil it for you,” she says.');
  extra('turnip', 'Tell it what you feed yours', good('gardening', 15), ['It listens. It asks what happens to the rest of them. Then it lets you have a slice of itself, for your notes.', { marrow: 6, heal: 15 }], 'The prize turnip is looking well. It has taken your advice about the soil. It would like to hear in advance about the slicing.');

  /* ==================== and for the four trades that nobody ever asked ==================== */
  extra('hole', 'Give it a professional opinion', { voc: 'gravedigger' }, ['“Six out of ten,” you say. “The corners.” Somebody down there corrects the sign, and pushes up your fee.', { marrow: 5, xp: 4 }]);
  extra('beggarking', 'Kneel, as you were taught', { voc: 'hedgeknight' }, ['The right knee, on the right side. He touches both your shoulders with the spoon. You are a duke now. It comes with a hen.', { xp: 4, buff: ['A duke, with a hen', 'crown', 4, [['allDamage', 'more', 10], ['itemFind', 'inc', 30]]] }]);
  extra('teeth', 'Help yourself from the sack', { voc: 'cutpurse' }, ['She has your purse. You have her purse, her watch and fourteen molars. You say good evening, and both count on the way out.', { gold: 12, xp: 2 }]);
  extra('lastbody', 'Get it up on its feet', { voc: 'bonecaller' }, ['It knows your calls. It walks a step behind you, with your walk, and shakes its head at most of what you do.', { buff: ['Yourself, again', 'bone', 3, [['minionCount', 'add', 1], ['minionDamage', 'inc', 15]]] }]);
})(typeof window !== 'undefined' ? window : globalThis);
