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
  const extra = (id, label, need, win) => { D[id].choices.push(pick(label, { need, win })); };

  /* ==================== anywhere ==================== */

  meet('headcount', 'headcount', 'A dead sergeant', { light: [0.7, 2.4, 0.6, '#ffcf7a', 0.05] },
    'He counts 1 person too many.', 2,
    craft('Hide', 'absenteeism', 30,
      ['', { marrow: 9, xp: 3 }],
      ['', { curse: ['Marked down', 'quill', 2, [['critChance', 'add', -4]]] }]),
    craft('Stand with the dead', 'lore_undead', 34,
      ['', { marrow: 9, xp: 2 }],
      ['', { fight: { n: 2, name: 'Back row regular', hp: 0.8, pay: 1.3 } }]),
    pick('Let him count again', { win: ['', { heal: 10, xp: 3 }] }));

  meet('accounts', 'ledgerwife', 'The ferryman’s wife', { light: [0.6, 2.4, 0.7, '#ffcf7a', 0.08] },
    'She wants money for old fares.', 2,
    craft('Check your account', 'dying', 32,
      ['', { gold: 13, marrow: 2 }],
      ['', { hurt: 12 }]),
    craft('Haggle over the fares', 'haggling', 35,
      ['', { gold: 14, xp: 2 }],
      ['', { curse: ['Overcharged', 'scales', 3, [['goldGain', 'inc', -25], ['luck', 'add', -4]]] }]),
    pick('Hold her candle', { win: ['', { xp: 4, marrow: 3 }] }));

  meet('edge', 'edgeboys', 'Two dead boys', {},
    'They stand at the edge of a hole.', 2,
    craft('Step closer', 'brinkmanship', 30,
      ['', { marrow: 10, xp: 2 }],
      ['', { hurt: 14 }]),
    craft('Show them a fall', 'hardway', 34,
      ['', { gold: 12, xp: 4 }],
      ['', { curse: ['A turned ankle', 'boots', 2, [['moveSpeed', 'inc', -20], ['dodge', 'add', -2]]] }]),
    pick('Send them away', { win: ['', { xp: 4, marrow: 3 }] }));

  meet('godstall', 'godstall', 'A seller of old gods', { light: [0.7, 2.6, 0.7, '#ffd873', 0.06] },
    '', 2,
    craft('Pray to one', 'piety', 34,
      ['', { marrow: 3, buff: ['Answered prayer', 'pray', 5, [['allDamage', 'more', 11], ['damageTaken', 'more', -4]]] }],
      ['', { hurt: 11 }]),
    craft('Check the label', 'appraisal', 30,
      ['', { gold: 9, loot: 'chest' }],
      ['', { curse: ['Angry god', 'eye', 3, [['luck', 'add', -8]]] }]),
    pick('Just look', { win: ['', { ward: 12, xp: 3 }] }));

  meet('satisfaction', 'duellist', 'The dead duelist', {},
    'He challenges you.', 3,
    craft('Send a minion', 'humanshields', 29,
      ['', { marrow: 9, gold: 3 }],
      ['', { hurt: 13 }]),
    craft('Strike first', 'introductions', 33,
      ['', { marrow: 8, xp: 4 }],
      ['', { hurt: 12 }]),
    craft('Mumble', 'muttering', 32,
      ['', { xp: 8, marrow: 5 }],
      ['', { fight: { n: 2, name: 'Injured cousin', hp: 0.8, pay: 1.3 } }]),
    pick('Apologize', { win: ['', { xp: 3, gold: 3, marrow: 2 }] }));

  meet('sleeper', 'sleeper', 'A sleeping man', {},
    'His head rests on a purse.', 3,
    craft('Step over him', 'footwork', 38,
      ['', { gold: 8, marrow: 4 }],
      ['', { hurt: 10 }]),
    craft('Take the purse', 'looting', 35,
      ['', { gold: 15 }],
      ['', { fight: { rank: 'elite', name: 'The sleeping man', hp: 0.8 } }]),
    craft('Sleep beside him', 'resting', 33,
      ['', { heal: 45, xp: 2, buff: ['Slept like the dead', 'moon', 3, [['maxHp', 'more', 8]]] }],
      ['', { curse: ['Slept badly', 'eye', 2, [['attackSpeed', 'more', -7]]] }]),
    pick('Straighten his blanket', { win: ['', { heal: 9, xp: 3 }] }));

  meet('digcrew', 'digcrew', 'Three digging skeletons', { light: [0.6, 2.4, 0.7, '#ffcf7a', 0.08] },
    '', 3,
    craft('Praise the hole', 'peptalks', 33,
      ['', { marrow: 9, xp: 2 }],
      ['', { curse: ['A heavy silence', 'mask', 2, [['allDamage', 'more', -7]]] }]),
    craft('Name a new leader', 'delegation', 30,
      ['', { gold: 8, marrow: 5 }],
      ['', { hurt: 12 }]),
    craft('Show them how', 'spadework', 35,
      ['', { marrow: 6, loot: 'chest' }],
      ['', { curse: ['A bad back', 'spade', 2, [['attackSpeed', 'more', -8]]] }]),
    pick('Watch', { win: ['', { xp: 4, marrow: 3 }] }));

  meet('coughmixture', 'apothecary', 'An apothecary', { light: [0.7, 2.4, 0.6, '#a8e87a', 0.05] },
    'He wants a medicine tested.', 2,
    craft('Drink it', 'drinking', 32,
      ['', { heal: 40, xp: 2, buff: ['Cough mixture', 'flask', 4, [['healPower', 'more', 15], ['attackSpeed', 'more', 6]]] }],
      ['', { hurt: 12 }]),
    craft('Smell it first', 'toxicology', 30,
      ['', { marrow: 9, gold: 2 }],
      ['', { curse: ['Bad medicine', 'vial', 2, [['healPower', 'more', -25]]] }]),
    pick('Cough politely', { win: ['', { heal: 11, xp: 3 }] }));

  meet('lostfuneral', 'procession', 'A lost funeral', { light: [0.6, 2.4, 0.6, '#ffcf7a', 0.06] },
    '', 2,
    craft('Give directions', 'landmarks', 30,
      ['', { marrow: 8, gold: 4 }],
      ['', { hurt: 12 }]),
    craft('Lead the way', 'walking', 38,
      ['', { marrow: 9 }],
      ['', { xp: 2, curse: ['Walked too far', 'footprints', 2, [['moveSpeed', 'inc', -20]]] }]),
    pick('Take off your hat', { win: ['', { xp: 4, marrow: 3 }] }));

  meet('anyminute', 'deathbed', 'A dying man', { light: [0.6, 2.6, 0.7, '#ffcf7a', 0.06] },
    'He cannot let go while his wife waits.', 3,
    craft('Help him', 'mercy', 32,
      ['', { marrow: 9, gold: 2 }],
      ['', { curse: ['Not forgiven', 'mask', 3, [['luck', 'add', -8]]] }]),
    craft('Wait with them', 'patience', 30,
      ['', { xp: 6, marrow: 7 }],
      ['', { hurt: 10 }]),
    craft('Describe death', 'gravetheology', 27,
      ['', { boon: 0 }],
      ['', { curse: ['Asked to leave', 'mask', 2, [['allDamage', 'more', -8]]] }]),
    pick('Take a sandwich', { win: ['', { heal: 12, xp: 2 }] }));

  meet('chainedbox', 'strongbox', 'A strongbox', {},
    'A skeleton is chained to it.', 2,
    craft('Pick the lock', 'lockwork', 30,
      ['', { gold: 12, loot: 'cache' }],
      ['', { hurt: 11 }]),
    craft('Question the guard', 'nosiness', 33,
      ['', { gold: 9, marrow: 4 }],
      ['', { fight: { who: 'skeleton', rank: 'elite', name: 'The man who was guarding it' } }]),
    pick('Loosen his chain', { win: ['', { xp: 4, marrow: 3 }] }));

  meet('examination', 'exam', 'An exam', { light: [0.8, 2.6, 0.6, '#ffe6b8', 0.03] },
    '', 3,
    craft('Take the exam', 'quickstudy', 33,
      ['', { xp: 14, marrow: 2 }],
      ['', { curse: ['A poor report', 'quill', 2, [['critChance', 'add', -4]]] }]),
    craft('Throw a paper dart', 'aim', 34,
      ['', { gold: 8, marrow: 4 }],
      ['', { hurt: 10 }]),
    craft('Say you were ill', 'absenteeism', 28,
      ['', { xp: 6, marrow: 7 }],
      ['', { hurt: 10 }]),
    pick('Sharpen the pencil', { win: ['', { heal: 9, xp: 3 }] }));

  /* ==================== 0 Potter's Field ==================== */
  biome = 0;
  meet('allotment', 'allotment', 'A dead gardener', {},
    '', 2,
    craft('Advise him', 'gardening', 33,
      ['', { marrow: 9, xp: 2 }],
      ['', { hurt: 10 }]),
    craft('Tap a vegetable', 'marrowing', 36,
      ['', { marrow: 9 }],
      ['', { fight: { who: 'shambler', rank: 'elite', name: 'Something from the vegetable bed', hp: 0.8 } }]),
    pick('Talk about rain', { win: ['', { heal: 9, xp: 3 }] }));

  meet('doublebooked', 'twofunerals', 'Two funerals', {},
    'Both want the same grave.', 2,
    craft('Join the rich one', 'snobbery', 31,
      ['', { gold: 15 }],
      ['', { curse: ['Talked about', 'mask', 2, [['luck', 'add', -8]]] }]),
    craft('Entertain both', 'crowdwork', 34,
      ['', { marrow: 9, xp: 2 }],
      ['', { hurt: 12 }]),
    pick('Widen the grave', { win: ['', { marrow: 4, xp: 3 }] }));

  /* ==================== 1 Root Cellar ==================== */
  biome = 1;
  meet('badger', 'badger', 'A badger', {},
    '', 2,
    craft('Scare him', 'lore_beast', 34,
      ['', { gold: 9, marrow: 4 }],
      ['', { hurt: 12 }]),
    craft('Let him bite you', 'prickliness', 29,
      ['', { marrow: 10 }],
      ['', { curse: ['Bitten', 'fang', 2, [['moveSpeed', 'inc', -20], ['dodge', 'add', -2]]] }]),
    pick('Ask about his hat', { win: ['', { xp: 4, marrow: 3 }] }));

  /* ==================== 2 Drowned Cisterns ==================== */
  biome = 2;
  meet('longbreath', 'breathman', 'A drowned man', { light: [0.7, 2.4, 0.6, '#8fd8e8', 0.03] },
    'He bets he can hold his breath longer.', 2,
    craft('Take the bet', 'manahandling', 31,
      ['', { marrow: 8, mana: 100 }],
      ['', { hurt: 11 }]),
    craft('Bet on him', 'gambling', 34,
      ['', { gold: 15 }],
      ['', { curse: ['A bad bet', 'dice', 2, [['luck', 'add', -8]]] }]),
    pick('Hold his watch', { win: ['', { xp: 4, marrow: 3 }] }));

  /* ==================== 3 The Kilns ==================== */
  biome = 3;
  meet('goneout', 'stoker', 'A cold furnace', { light: [0.6, 2.2, 0.5, '#ff9a48', 0.08] },
    'The undead stoker needs help.', 3,
    craft('Light it', 'kindling', 32,
      ['', { marrow: 5, buff: ['Warm', 'flame', 4, [['allDamage', 'more', 11]]] }],
      ['', { hurt: 12 }]),
    craft('Hit it', 'tinkering', 31,
      ['', { gold: 14, xp: 2 }],
      ['', { hurt: 11 }]),
    craft('Take it apart', 'scrapping', 29,
      ['', { gold: 9, loot: 'chest' }],
      ['', { fight: { rank: 'elite', name: 'The tenant of the flue', hp: 0.8 } }]),
    pick('Blow on it', { win: ['', { heal: 9, xp: 3 }] }));

  /* ==================== 4 Rimevault ==================== */
  biome = 4;
  meet('halfwayup', 'stairpriest', 'A priest on the stairs', { light: [0.9, 2.8, 0.7, '#cfe6ff', 0.02] },
    'He is losing his faith.', 2,
    craft('Lead him down', 'stairmanship', 35,
      ['', { marrow: 9, xp: 2 }],
      ['', { hurt: 13 }]),
    craft('Debate doctrine', 'gravetheology', 27,
      ['', { boon: 0 }],
      ['', { fight: { who: 'icewight', rank: 'elite', name: 'Angry ice wight', hp: 0.8 } }]),
    pick('Sit with him', { win: ['', { ward: 12, xp: 3 }] }));

  /* ==================== 8 The Pest House ==================== */
  biome = 8;
  meet('scratch', 'nurse', 'A dead nurse', { light: [0.8, 2.4, 0.6, '#f3eb9c', 0.04] },
    'She offers you an injection.', 2,
    craft('Keep quiet', 'callus', 36,
      ['', { marrow: 8, heal: 15 }],
      ['', { hurt: 12 }]),
    craft('Recover at once', 'convalescence', 33,
      ['', { heal: 50, xp: 6, marrow: 2 }],
      ['', { curse: ['A relapse', 'vial', 2, [['maxHp', 'more', -8]]] }]),
    pick('Show your tongue', { win: ['', { heal: 12, xp: 2 }] }));

  /* ==================== 9 The Humming Tombs ==================== */
  biome = 9;
  meet('ringers', 'ringers', 'Two dead bell ringers', { light: [0.8, 2.6, 0.7, '#ffc02e', 0.05] },
    'They need a third.', 2,
    craft('Ring with them', 'bellringing', 30,
      ['', { marrow: 9, ward: 10 }],
      ['', { hurt: 13 }]),
    craft('Ring until they stop', 'stamina', 35,
      ['', { gold: 9, marrow: 4 }],
      ['', { curse: ['Rung out', 'hourglass', 2, [['attackSpeed', 'more', -8]]] }]),
    pick('Count for them', { win: ['', { ward: 12, xp: 3 }] }));

  /* ==================== one more answer for people he knows already ==================== */
  const good = (id, l) => ({ disc: [id, l] });
  extra('riddle', '“Me”', good('goingbackdown', 12), ['', { xp: 8, marrow: 4 }]);
  extra('maud', 'Tidy her grave', good('spadework', 40), ['', { marrow: 8, xp: 5 }]);
  extra('well', 'Whisper a wish', good('muttering', 15), ['', { buff: ['Something you muttered', 'star', 4, [['marrowGain', 'inc', 20], ['xpGain', 'inc', 15]]] }]);
  extra('hanged', 'Tell him your deaths', good('dying', 15), ['', { xp: 8, marrow: 3 }]);
  extra('campfire', 'Rest by the fire', good('resting', 30), ['', { heal: 50, buff: ['Properly rested', 'campfire', 3, [['maxHp', 'more', 8]]] }]);
  extra('dog', 'Say “sit”', good('lore_beast', 15), ['', { marrow: 8 }]);
  extra('mimic', 'Calm it down', good('lockwork', 25), ['', { gold: 6, loot: 'chest' }]);
  extra('fiddler', 'Keep time', good('bellringing', 10), ['', { mana: 60, buff: ['In time', 'speed', 4, [['attackSpeed', 'more', 8]]] }]);
  extra('scribe', 'Laugh', good('lastlaugh', 10), ['', { xp: 12 }]);
  extra('coffinman', 'Slip away', good('absenteeism', 25), ['', { marrow: 5, gold: 4 }]);
  extra('tapeboy', 'Recover', good('convalescence', 20), ['', { heal: 50, xp: 3 }]);
  extra('guards', 'Use the keyhole', good('nosiness', 18), ['', { gold: 7, map: 1 }]);
  extra('ghostgirl', 'Yeet the doll', good('aim', 15), ['', { xp: 8, marrow: 3 }]);
  extra('union', 'Send a stand-in', good('delegation', 12), ['', { gold: 9, xp: 3 }]);
  extra('grinder', 'Repair the wheel', good('tinkering', 20), ['', { buff: ['Ground for nothing', 'hammer', 4, [['attackDamage', 'more', 10], ['spellDamage', 'more', 10]]], xp: 2 }]);
  extra('widow', 'Speak to her husband', good('gravetheology', 10), ['', { marrow: 6, xp: 3 }]);
  extra('bellgrave', 'Wait until it stops', good('patience', 15), ['', { marrow: 7, xp: 2 }]);
  extra('shed', 'Value the spade', good('appraisal', 10), ['', { gold: 7, loot: 'cache' }]);
  extra('tea', 'Drink both cups', good('drinking', 20), ['', { heal: 35, buff: ['Two cups', 'leaf', 4, [['resVenom', 'add', 15], ['regenPct', 'add', 0.25]]] }]);
  extra('turnip', 'Give growing advice', good('gardening', 15), ['', { marrow: 6, heal: 15 }]);

  /* ==================== and for the four trades that nobody ever asked ==================== */
  extra('hole', 'Judge the digging', { voc: 'gravedigger' }, ['', { marrow: 5, xp: 4 }]);
  extra('beggarking', 'Kneel', { voc: 'hedgeknight' }, ['', { xp: 4, buff: ['Knighted', 'crown', 4, [['allDamage', 'more', 10], ['itemFind', 'inc', 30]]] }]);
  extra('teeth', 'Rob her', { voc: 'cutpurse' }, ['', { gold: 12, xp: 2 }]);
  extra('lastbody', 'Raise it', { voc: 'bonecaller' }, ['', { buff: ['Yourself, again', 'bone', 3, [['minionCount', 'add', 1], ['minionDamage', 'inc', 15]]] }]);
})(typeof window !== 'undefined' ? window : globalThis);
