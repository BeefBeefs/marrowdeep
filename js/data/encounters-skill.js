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

  meet('headcount', 'headcount', 'The headcount', { light: [0.7, 2.4, 0.6, '#ffcf7a', 0.05] },
    'A dead sergeant counts 1 person too many.', 2,
    craft('Hide', 'absenteeism', 30,
      ['He pays you.', { marrow: 9, xp: 3 }],
      ['He marks you as absent.', { curse: ['Marked down', 'quill', 2, [['critChance', 'add', -4]]] }]),
    craft('Stand with the dead', 'lore_undead', 34,
      ['He pays you twice.', { marrow: 9, xp: 2 }],
      ['They notice you and attack.', { fight: { n: 2, name: 'Back row regular', hp: 0.8, pay: 1.3 } }]),
    pick('Let him count again', { win: ['You rest.', { heal: 10, xp: 3 }] }));

  meet('accounts', 'ledgerwife', 'The ferryman’s wife', { light: [0.6, 2.4, 0.7, '#ffcf7a', 0.08] },
    'She wants money for old fares.', 2,
    craft('Check your account', 'dying', 32,
      ['You have credit.', { gold: 13, marrow: 2 }],
      ['You owe late fees.', { hurt: 12 }]),
    craft('Check the fares', 'haggling', 35,
      ['You find a mistake.', { gold: 14, xp: 2 }],
      ['She finds more to charge.', { curse: ['Overcharged', 'scales', 3, [['goldGain', 'inc', -25], ['luck', 'add', -4]]] }]),
    pick('Hold her candle', { win: ['She pays you.', { xp: 4, marrow: 3 }] }));

  meet('edge', 'edgeboys', 'The edge', {},
    '2 dead boys dare each other at a deep hole.', 2,
    craft('Step closer', 'brinkmanship', 30,
      ['You win the dare.', { marrow: 10, xp: 2 }],
      ['You fall in.', { hurt: 14 }]),
    craft('Show them a fall', 'hardway', 34,
      ['You find money at the bottom.', { gold: 12, xp: 4 }],
      ['You slip and hurt your ankle.', { curse: ['A turned ankle', 'boots', 2, [['moveSpeed', 'inc', -20], ['dodge', 'add', -2]]] }]),
    pick('Send them away', { win: ['They obey.', { xp: 4, marrow: 3 }] }));

  meet('godstall', 'godstall', 'Gods, second hand', { light: [0.7, 2.6, 0.7, '#ffd873', 0.06] },
    'A man sells second hand gods.', 2,
    craft('Pray to the nearest', 'piety', 34,
      ['It helps you.', { marrow: 3, buff: ['Overdone', 'pray', 5, [['allDamage', 'more', 11], ['damageTaken', 'more', -4]]] }],
      ['Another god is jealous.', { hurt: 11 }]),
    craft('Check the label', 'appraisal', 30,
      ['The god is valuable.', { gold: 9, loot: 'chest' }],
      ['The god is offended.', { curse: ['Looked under', 'eye', 3, [['luck', 'add', -8]]] }]),
    pick('Just look', { win: ['A god protects you.', { ward: 12, xp: 3 }] }));

  meet('satisfaction', 'duellist', 'A matter of honour', {},
    'A dead gentleman challenges you to a duel.', 3,
    craft('Send a minion', 'humanshields', 29,
      ['It wins.', { marrow: 9, gold: 3 }],
      ['Nobody goes, and he shoots you.', { hurt: 13 }]),
    craft('Strike first', 'introductions', 33,
      ['You win.', { marrow: 8, xp: 4 }],
      ['He shoots you.', { hurt: 12 }]),
    craft('Mumble', 'muttering', 32,
      ['He gives up.', { xp: 8, marrow: 5 }],
      ['His cousins attack.', { fight: { n: 2, name: 'Injured cousin', hp: 0.8, pay: 1.3 } }]),
    pick('Apologise', { win: ['He accepts.', { xp: 3, gold: 3, marrow: 2 }] }));

  meet('sleeper', 'sleeper', 'Somebody large, asleep', {},
    'A large man sleeps across the corridor, his head on a purse.', 3,
    craft('Step over him', 'footwork', 38,
      ['You empty his pockets.', { gold: 8, marrow: 4 }],
      ['He rolls onto you.', { hurt: 10 }]),
    craft('Take the purse', 'looting', 35,
      ['He does not wake up.', { gold: 15 }],
      ['A smaller man attacks you.', { fight: { rank: 'elite', name: 'The smaller man', hp: 0.8 } }]),
    craft('Sleep beside him', 'resting', 33,
      ['You sleep well.', { heal: 45, xp: 2, buff: ['Slept like the dead', 'moon', 3, [['maxHp', 'more', 8]]] }],
      ['You sleep badly.', { curse: ['Slept badly', 'eye', 2, [['attackSpeed', 'more', -7]]] }]),
    pick('Straighten his blanket', { win: ['He thanks you.', { heal: 9, xp: 3 }] }));

  meet('digcrew', 'digcrew', 'A hole, in progress', { light: [0.6, 2.4, 0.7, '#ffcf7a', 0.08] },
    '3 skeletons have dug at this hole since spring.', 3,
    craft('Praise the hole', 'peptalks', 33,
      ['They dig on and pay you.', { marrow: 9, xp: 2 }],
      ['You make them sad.', { curse: ['A heavy silence', 'mask', 2, [['allDamage', 'more', -7]]] }]),
    craft('Name a new leader', 'delegation', 30,
      ['The work gets done.', { gold: 8, marrow: 5 }],
      ['He pushes you in.', { hurt: 12 }]),
    craft('Show them how', 'spadework', 35,
      ['You find a box.', { marrow: 6, loot: 'chest' }],
      ['You hurt your back.', { curse: ['A bad back', 'spade', 2, [['attackSpeed', 'more', -8]]] }]),
    pick('Watch', { win: ['They pay you.', { xp: 4, marrow: 3 }] }));

  meet('coughmixture', 'apothecary', 'An apothecary', { light: [0.7, 2.4, 0.6, '#a8e87a', 0.05] },
    'A dead apothecary wants his medicine tested.', 2,
    craft('Drink it', 'drinking', 32,
      ['It works.', { heal: 40, xp: 2, buff: ['Cough mixture', 'flask', 4, [['healPower', 'more', 15], ['attackSpeed', 'more', 6]]] }],
      ['It is poison.', { hurt: 12 }]),
    craft('Smell it first', 'toxicology', 30,
      ['You find the mistake.', { marrow: 9, gold: 2 }],
      ['The smell makes you ill.', { curse: ['It was in the label', 'vial', 2, [['healPower', 'more', -25]]] }]),
    pick('Cough politely', { win: ['He gives you a lozenge.', { heal: 11, xp: 3 }] }));

  meet('lostfuneral', 'procession', 'A funeral, lost', { light: [0.6, 2.4, 0.6, '#ffcf7a', 0.06] },
    '2 bearers have lost the way to a grave.', 2,
    craft('Give directions', 'landmarks', 30,
      ['They find the grave.', { marrow: 8, gold: 4 }],
      ['You all hit a wall.', { hurt: 12 }]),
    craft('Lead the way', 'walking', 38,
      ['The mourners pay you.', { marrow: 9 }],
      ['Nobody follows you.', { xp: 2, curse: ['Walked too far', 'footprints', 2, [['moveSpeed', 'inc', -20]]] }]),
    pick('Take off your hat', { win: ['They thank you.', { xp: 4, marrow: 3 }] }));

  meet('anyminute', 'deathbed', 'Any minute now', { light: [0.6, 2.6, 0.7, '#ffcf7a', 0.06] },
    'A dying man cannot let go while his wife waits.', 3,
    craft('Help him', 'mercy', 32,
      ['He dies, and she pays you.', { marrow: 9, gold: 2 }],
      ['He recovers, and she blames you.', { curse: ['Not forgiven', 'mask', 3, [['luck', 'add', -8]]] }]),
    craft('Wait with them', 'patience', 30,
      ['He leaves you his clock.', { xp: 6, marrow: 7 }],
      ['You wait too long.', { hurt: 10 }]),
    craft('Describe death', 'gravetheology', 27,
      ['He dies happy.', { boon: 0 }],
      ['You scare him.', { curse: ['Asked to leave', 'mask', 2, [['allDamage', 'more', -8]]] }]),
    pick('Take a sandwich', { win: ['You eat.', { heal: 12, xp: 2 }] }));

  meet('chainedbox', 'strongbox', 'Chained to it', {},
    'A skeleton is chained to a strongbox.', 2,
    craft('Pick the lock', 'lockwork', 30,
      ['It opens.', { gold: 12, loot: 'cache' }],
      ['A needle stabs you.', { hurt: 11 }]),
    craft('Question him', 'nosiness', 33,
      ['He lets you take some.', { gold: 9, marrow: 4 }],
      ['He remembers his job and attacks.', { fight: { who: 'skeleton', rank: 'elite', name: 'The man who was guarding it' } }]),
    pick('Loosen the chain', { win: ['He thanks you.', { xp: 4, marrow: 3 }] }));

  meet('examination', 'exam', 'An exam', { light: [0.8, 2.6, 0.6, '#ffe6b8', 0.03] },
    '1 desk is free in an exam room with 2 dead students.', 3,
    craft('Take the exam', 'quickstudy', 33,
      ['You pass.', { xp: 14, marrow: 2 }],
      ['You fail.', { curse: ['A poor report', 'quill', 2, [['critChance', 'add', -4]]] }]),
    craft('Throw a paper dart', 'aim', 34,
      ['You hit somebody and find money.', { gold: 8, marrow: 4 }],
      ['It comes back and hits you.', { hurt: 10 }]),
    craft('Say you were ill', 'absenteeism', 28,
      ['You pass.', { xp: 6, marrow: 7 }],
      ['You must repeat the exam.', { hurt: 10 }]),
    pick('Sharpen the pencil', { win: ['You rest.', { heal: 9, xp: 3 }] }));

  /* ==================== 0 Potter's Field ==================== */
  biome = 0;
  meet('allotment', 'allotment', 'A vegetable garden', {},
    'A dead man shows you his vegetables.', 2,
    craft('Advise him', 'gardening', 33,
      ['His beans grow, and he pays.', { marrow: 9, xp: 2 }],
      ['He throws his prizes at you.', { hurt: 10 }]),
    craft('Tap a vegetable', 'marrowing', 36,
      ['It is full of marrow.', { marrow: 9 }],
      ['Something inside attacks.', { fight: { who: 'shambler', rank: 'elite', name: 'Something from the vegetable bed', hp: 0.8 } }]),
    pick('Talk about rain', { win: ['You rest.', { heal: 9, xp: 3 }] }));

  meet('doublebooked', 'twofunerals', 'Double booked', {},
    '2 funerals want the same grave.', 2,
    craft('Join the rich one', 'snobbery', 31,
      ['You inherit gold.', { gold: 15 }],
      ['They notice you.', { curse: ['Talked about', 'mask', 2, [['luck', 'add', -8]]] }]),
    craft('Entertain both', 'crowdwork', 34,
      ['They share the grave.', { marrow: 9, xp: 2 }],
      ['You offend both.', { hurt: 12 }]),
    pick('Widen the grave', { win: ['Both pay you.', { marrow: 4, xp: 3 }] }));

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
  meet('scratch', 'nurse', 'A dead nurse', { light: [0.8, 2.4, 0.6, '#f3eb9c', 0.04] },
    'A dead nurse wants to give you an injection.', 2,
    craft('Keep quiet', 'callus', 36,
      ['The needle bends.', { marrow: 8, heal: 15 }],
      ['It hurts.', { hurt: 12 }]),
    craft('Recover at once', 'convalescence', 33,
      ['She is impressed.', { heal: 50, xp: 6, marrow: 2 }],
      ['You fall ill again.', { curse: ['A relapse', 'vial', 2, [['maxHp', 'more', -8]]] }]),
    pick('Show your tongue', { win: ['She gives you a sweet.', { heal: 12, xp: 2 }] }));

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
  extra('riddle', 'Answer “me”', good('goingbackdown', 12), ['That is the right answer.', { xp: 8, marrow: 4 }]);
  extra('maud', 'Tidy her corners', good('spadework', 40), ['She likes your work.', { marrow: 8, xp: 5 }]);
  extra('well', 'Whisper a wish', good('muttering', 15), ['Your wish comes true.', { buff: ['Something you muttered', 'star', 4, [['marrowGain', 'inc', 20], ['xpGain', 'inc', 15]]] }]);
  extra('hanged', 'Tell him your deaths', good('dying', 15), ['He enjoys the stories.', { xp: 8, marrow: 3 }]);
  extra('campfire', 'Take your boots off', good('resting', 30), ['You rest well.', { heal: 50, buff: ['Properly rested', 'campfire', 3, [['maxHp', 'more', 8]]] }]);
  extra('dog', 'Say “sit”', good('lore_beast', 15), ['It sits and gives you a bone.', { marrow: 8 }]);
  extra('mimic', 'Calm it down', good('lockwork', 25), ['It opens.', { gold: 6, loot: 'chest' }]);
  extra('fiddler', 'Keep time', good('bellringing', 10), ['You play well together.', { mana: 60, buff: ['In time', 'speed', 4, [['attackSpeed', 'more', 8]]] }]);
  extra('scribe', 'Laugh', good('lastlaugh', 10), ['He writes it down.', { xp: 12 }]);
  extra('coffinman', 'Slip away', good('absenteeism', 25), ['He leaves his samples behind.', { marrow: 5, gold: 4 }]);
  extra('tapeboy', 'Recover', good('convalescence', 20), ['He goes home.', { heal: 50, xp: 3 }]);
  extra('guards', 'Use the keyhole', good('nosiness', 18), ['They pay for what you saw.', { gold: 7, map: 1 }]);
  extra('ghostgirl', 'Throw it far', good('aim', 15), ['She runs after it happily.', { xp: 8, marrow: 3 }]);
  extra('union', 'Send a stand-in', good('delegation', 12), ['He shares his pay.', { gold: 9, xp: 3 }]);
  extra('grinder', 'Repair the wheel', good('tinkering', 20), ['He sharpens your weapon for free.', { buff: ['Ground for nothing', 'hammer', 4, [['attackDamage', 'more', 10], ['spellDamage', 'more', 10]]], xp: 2 }]);
  extra('widow', 'Help them talk', good('gravetheology', 10), ['They thank you.', { marrow: 6, xp: 3 }], 'The widow again. The two of them have it all sorted out, she says. Now she comes for the arguments.');
  extra('bellgrave', 'Wait until it stops', good('patience', 15), ['You dig in peace.', { marrow: 7, xp: 2 }], 'A little brass bell, on a new grave. It is ringing slowly, to make it last. It has heard about you and the second day.');
  extra('shed', 'Value the spade', good('appraisal', 10), ['A drawer opens.', { gold: 7, loot: 'cache' }], 'The Sexton’s shed. Everything in it has a price on it now. The good spade has a second one, crossed out, with your thumbprint on it.');
  extra('tea', 'Drink both', good('drinking', 20), ['One of them was poison. You would like to know which, for next time. She pours you a third, out of respect.', { heal: 35, buff: ['Two cups', 'leaf', 4, [['resVenom', 'add', 15], ['regenPct', 'add', 0.25]]] }], 'The root witch puts out three cups, and does not say anything about any of them. “It would only spoil it for you,” she says.');
  extra('turnip', 'Tell it what you feed yours', good('gardening', 15), ['It listens. It asks what happens to the rest of them. Then it lets you have a slice of itself, for your notes.', { marrow: 6, heal: 15 }], 'The prize turnip is looking well. It has taken your advice about the soil. It would like to hear in advance about the slicing.');

  /* ==================== and for the four trades that nobody ever asked ==================== */
  extra('hole', 'Judge the digging', { voc: 'gravedigger' }, ['You are paid for your advice.', { marrow: 5, xp: 4 }]);
  extra('beggarking', 'Kneel', { voc: 'hedgeknight' }, ['He makes you a duke.', { xp: 4, buff: ['A duke, with a hen', 'crown', 4, [['allDamage', 'more', 10], ['itemFind', 'inc', 30]]] }]);
  extra('teeth', 'Rob her', { voc: 'cutpurse' }, ['You take her purse.', { gold: 12, xp: 2 }]);
  extra('lastbody', 'Raise it', { voc: 'bonecaller' }, ['It fights for you.', { buff: ['Yourself, again', 'bone', 3, [['minionCount', 'add', 1], ['minionDamage', 'inc', 15]]] }]);
})(typeof window !== 'undefined' ? window : globalThis);
