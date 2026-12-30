/* 29 The Left Luggage Office: a place of its own, like the parish and the museum in js/data/exhume.js (rules: X.PLACES.luggage in js/exhume.js).
   Everything that was ever left on a train, under the station it was left at. It is walked at every depth and for many hours, so it has
   six ordinary locals and six meetings where other areas have four. Loads before mapgen.js. Art: js/gfx/areas-h.js and areas-h-sprites.js. */
(function (root) {
  'use strict';
  const MD = root.MD; if (!MD.DATA.biomes && typeof require === 'function') { require('./biomes.js'); require('./enemies.js'); }
  const B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {}, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[29] = { id: 'luggage', area: 'luggage', name: 'The Left Luggage Office', desc: 'The station closed in 1926. Nobody told the luggage, which is still waiting, and has got to know itself.',
    wall: '#a83a34', floor: '#96703a', ceil: '#2c5a46', trim: '#2f7a56', fog: '#1c0e0c', torch: '#ffd47a', ambient: 0.29,
    propset: ['trunkpile', 'casefile', 'greenlamp', 'weighbridge', 'servicebell'], solid: ['trunkpile', 'casefile', 'greenlamp', 'weighbridge', 'servicebell'],
    music: { root: 43, scale: [0, 2, 3, 5, 7, 9, 10], tempo: 72, mood: 'waiting' },
    layouts: { gallery: 2.6, maze: 2, hall: 1.6, twin: 1.4, cells: 1.4, loop: 1.2, rooms: 1, hub: 0.8, spiral: 0.6, cavern: 0, lair: 0.2 }, arenas: { nave: 3, cross: 2, pillars: 2, plain: 1 }, air: { c: '#ffe2a0', n: 28, s: 0.008, vy: 0.02, wob: 0.2, glow: 1.1 } };

  /* ---------- the locals. Everything in here was put down for a moment ---------- */
  const list = [
    { id: 'luggage_trunk', name: 'Cabin trunk', tag: 'not wanted on voyage', family: 'construct', biome: 29, hp: 2.18, dmg: 2.17, speed: 0.45, armour: 1.5, type: 'phys', res: { fire: -25, venom: 60, frost: 15 }, weight: 0.9, pack: [1, 2], traits: ['armoured'],
      desc: 'Waited ninety years for somebody to open it. That is a long time to plan what happens next.' },
    { id: 'luggage_stand', name: 'Umbrella stand', tag: 'has several points to make', family: 'construct', biome: 29, hp: 1.74, dmg: 1.89, speed: 0.6, armour: 0.9, type: 'phys', res: { storm: -30, frost: 25, venom: 40 }, weight: 1, pack: [1, 2], traits: ['thorned'],
      desc: 'Forty umbrellas, all forgotten on dry days. It has views on people like that, and you have the face for it.' },
    { id: 'luggage_hatbox', name: 'Hat box', tag: 'contents may have settled', family: 'undead', biome: 29, hp: 1.38, dmg: 1.99, speed: 0.6, armour: 0.3, type: 'shadow', res: { shadow: 35, fire: -20 }, weight: 1.1, pack: [1, 3], traits: ['cursing'],
      desc: 'The label says one hat. It was packed in a hurry, and nobody thought to take it off first.' },
    { id: 'luggage_porter', name: 'Overnight porter', tag: 'still waiting for the tip', family: 'undead', biome: 29, hp: 2.03, dmg: 2.26, speed: 0.5, armour: 0.7, type: 'phys', res: { shadow: 20, storm: -20 }, weight: 0.9, pack: [1, 2], traits: ['stunning', 'enraging'],
      desc: 'A lady asked him to hold these for one minute. He is not going to be the one who puts them down.' },
    { id: 'luggage_parcel', name: 'Ticking parcel', tag: 'this way up, for now', family: 'construct', biome: 29, hp: 1.09, dmg: 1.99, speed: 0.8, armour: 0.4, type: 'fire', res: { fire: -20, frost: 30, storm: -15 }, weight: 1, pack: [1, 2], traits: ['exploding', 'swift'],
      desc: 'Handle with care, it says. It is signed, but only with a time.' },
    { id: 'luggage_gloves', name: 'Box of odd gloves', tag: 'none of them is yours', family: 'aberration', biome: 29, hp: 1.53, dmg: 1.73, speed: 0.75, armour: 0.3, type: 'phys', res: { fire: -25, frost: 40 }, weight: 1, pack: [1, 2], traits: ['splitting'],
      desc: 'Four hundred of them, handed in one at a time. They have found each other. Now they want hands.' },
    { id: 'luggage_clerk', name: 'The Clerk', tag: 'some form of identification', family: 'heretic', biome: 29, boss: true, hp: 1.64, dmg: 1.83, speed: 0.55, armour: 1.0, type: 'shadow', res: { shadow: 30, venom: 20, fire: -15 }, weight: 1, pack: [1, 1], traits: ['cursing', 'summoner'],
      desc: 'He does not doubt that you are you. He would just like it in writing, and you left your stone upstairs.' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  /* ---------- meetings. The words are explained in js/data/encounters.js ---------- */
  const biome = 29;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  meet('ringonce', 'ringonce', 'A bell on a counter', { light: [0.8, 2.6, 0.7, '#ffd47a', 0.04], again: 'The same bell, the same card. Somebody has underlined “once” again, and gone through the paper.' },
    'A counter, a shutter, and a brass bell. A card says “Ring once”. Under it, in red, somebody has added “ONCE”.', 2,
    pick('Ring once', { odds: 62, help: ['resolve', 26],
      win: ['A grey hand comes out from under the shutter, feels about, and leaves you something that was never called for.', { loot: 'cache', gold: 5 }],
      lose: ['You ring it once. It has an echo. The echo is what they come for.', { fight: { who: 'luggage_porter', n: 2, name: 'Somebody at last', hp: 0.8, pay: 1.6 } }] }),
    pick('Ring twice', { win: ['The shutter goes up a very little way. You are looked at. A summons comes out, already stamped, with some marrow stuck to it.', { marrow: 9, curse: ['On file', 'scroll', 2, [['damageTaken', 'more', 8]]] }] }),
    pick('Do not ring', { win: ['You wait, like a decent person. After a while a coin is pushed out, so that you will stop standing there.', { gold: 4, xp: 3 }] }));

  meet('yourcase', 'yourcase', 'A case with your name on it', { light: [0.7, 2.4, 0.6, '#ffe0a0', 0.03], again: 'Your suitcase again. It has been packed a second time, more carefully. Somebody has folded the shirt.' },
    'A small brown suitcase. The label has your name on it, in your own handwriting. You have never owned a suitcase.', 1,
    pick('Open it', { win: ['One clean shirt, one candle, and a cheese sandwich that is still fresh. You seem to have known how long you would be.', { heal: 30, buff: ['A clean shirt', 'chest', 4, [['maxHp', 'more', 10], ['resAll', 'add', 6]]] }] }),
    pick('Leave it for next time', { win: ['You put it back where you will find it. There is a dent in the shelf the shape of having done this before.', { marrow: 4, xp: 3 }] }),
    pick('Post a note in it to yourself', { cost: { life: 6 }, win: ['You write “Turn left”. Then you see the other note, which says “I did”. There is a map on the back.', { map: 1, xp: 6 }] }));

  meet('lasttrain', 'lasttrain', 'The next train', { light: [0.8, 2.6, 0.6, '#a8e8b0', 0.04], again: 'She is still on the bench. She has got out her sandwiches, and has put one aside with your name on it.' },
    'A lady in a travelling hat sits under the clock. She is mostly bone. “Is it running late?” she says.', 0,
    pick('Say that it is just coming', { win: ['“They always say that,” she says, very pleased. She gives you a peppermint from the year of the old Queen.', { heal: 13, xp: 2 }] }),
    pick('Tell her when it left', { odds: 50, help: ['wit', 32],
      win: ['“Then I shall not need this,” she says. It is the fare, for two, and a book for the journey.', { gold: 12, xp: 6, gone: 1 }],
      lose: ['“And who,” she says, getting up, “is going to tell my luggage?”', { fight: { who: ['luggage_trunk', 'luggage_hatbox'], n: 2, name: 'Her luggage', hp: 0.85, pay: 1.6 } }] }),
    pick('Lie down on the line and listen', { cost: { life: 8 }, win: ['Nothing for a hundred years in one direction. In the other there is a short way down.', { skip: 1 }] }));

  meet('weighed', 'weighed', 'I speak your weight', { light: [0.7, 2.8, 0.8, '#a8f0c0', 0.04], again: 'The weighing machine. “You again,” says the card, before you have put anything in.' },
    'A machine that tells your weight and your fortune, for a coin. It has been looking at your boots since you came in.', 1,
    pick('Put in a coin', { cost: { gold: 6 }, win: ['“Eleven stone, four of it earth. You will meet somebody tall, and hit him.” It is good to have a plan.', { buff: ['A good fortune', 'scales', 5, [['critChance', 'add', 7], ['allDamage', 'more', 9]]] }] }),
    pick('Take the card that is sticking out', { win: ['It is the last person’s. “You will not be needing change.” You check the tray, and he did not.', { gold: 4, xp: 2 }] }),
    pick('Get on without paying', { odds: 45, help: ['finesse', 34],
      win: ['It thinks you are a parcel. It stamps you, waives the charge, and hands over the contents of its box.', { gold: 13, marrow: 3 }],
      lose: ['“ONE AT A TIME,” it says. You turn round to see who else is on it.', { fight: { who: 'luggage_gloves', n: 2, name: 'The other person', hp: 0.8, pay: 1.4 } }] }));

  meet('lotnine', 'lotnine', 'Unclaimed goods', { light: [0.8, 2.6, 0.7, '#ffd47a', 0.05], again: 'The same auction. You are lot nine again. The reserve has come down.' },
    'An auction of unclaimed goods. “Lot nine,” says the auctioneer. “One gravedigger, well used.” He is pointing at you.', 1,
    pick('Bid for yourself', { cost: { gold: 9 }, win: ['Sold, to the gentleman in the dirt. You have not been wanted this much in years, and it was close.', { buff: ['One careful owner', 'coin', 5, [['maxHp', 'more', 12], ['damageTaken', 'more', -8]]] }] }),
    pick('Sit still', { win: ['No bids. You are withdrawn, and handed back to yourself with a few pieces to make up the lot.', { marrow: 5, xp: 2 }] }),
    pick('Scratch your nose', { odds: 50, help: ['luck', 34],
      win: ['You have bought lot ten. It is a good lot, and nobody asks to see any money.', { loot: 'cache', xp: 4 }],
      lose: ['You have bought lot ten. It would like to be taken home now, and it does not care for your tone.', { fight: { who: 'luggage_trunk', rank: 'elite', name: 'Lot ten', pay: 1.5 } }] }));

  meet('handbag', 'handbag', 'A handbag', { light: [0.7, 2.2, 0.5, '#ffe6b8', 0.04], again: 'The handbag. The baby has a newspaper now. “Any news?” he says, from behind it.' },
    'A black handbag with a baby in it. He has been here since 1895, and has a cigar. “Shut it,” he says. “There’s a draught.”', 0,
    pick('Shut the bag, gently', { win: ['“Obliged,” says the bag. A small hand comes out with a tip, which is more than the porter ever got.', { gold: 5, xp: 2 }] }),
    pick('Ask after his parents', { odds: 54, help: ['wit', 30],
      win: ['“I lost both,” he says. “I’m told it looks careless.” He has been left a good deal since, and shares it.', { marrow: 7, gold: 7 }],
      lose: ['“They’ll be back any minute,” he says, and his lip goes. Everything on the shelves turns round to see who did it.', { fight: { who: ['luggage_gloves', 'luggage_parcel'], n: 3, name: 'Concerned party', hp: 0.7, pay: 1.6 } }] }),
    pick('Wind him', { cost: { life: 6 }, win: ['It takes an hour, and most of it is cigar. He looks at you with something like respect, and tells you what is coming.', { draft: 1 }] }));
})(typeof window !== 'undefined' ? window : globalThis);
