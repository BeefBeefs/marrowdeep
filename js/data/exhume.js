/* Two places a gravedigger is not supposed to go, for people who have been dug up at least once (js/exhume.js).
   Indexes 14 and 15. They have no `band`: no seed ever puts them in the main hole. `area` names the destination that leads there.
   Also here: who lives in them, who is met in them (js/encounters.js, the `in` field), and the deeds of the second prestige.
   Loads after js/data/biomes-more.js. */
(function (root) {
  'use strict';
  const MD = root.MD, B = MD.DATA.biomes, E = MD.DATA.enemies, D = MD.DATA.encounters = MD.DATA.encounters || {}, DEEDS = MD.DATA.deeds = MD.DATA.deeds || {};

  B[14] = { id: 'parish', area: 'parish', name: 'The Sleeping Parish', desc: 'The village you have been burying for years. It is night, everyone is in bed, and none of them expected to see you again.',
    wall: '#9a93a8', floor: '#5d6b5c', ceil: '#141a34', trim: '#5a4256', fog: '#0c1024', torch: '#ffd9a0', ambient: 0.31,
    propset: ['hedge', 'gravelamp', 'handcart', 'washline', 'pumpkins'], music: { root: 40, scale: [0, 2, 3, 5, 7, 8, 10], tempo: 64, mood: 'moonlit' },
    layouts: { rooms: 2.4, maze: 2, loop: 2, twin: 1.4, cavern: 0.4, lair: 0.3, cells: 0.6, hall: 0.8 }, arenas: { plain: 2, cross: 2, den: 1 }, air: { c: '#d8e4ff', n: 30, s: 0.008, vy: 0.02, wob: 0.24, glow: 1.2 } };
  B[15] = { id: 'museum', area: 'museum', name: 'The Museum', desc: 'Everything ever dug up ends here, behind glass, with a small card. There is a case with your measurements.',
    wall: '#8c2f3c', floor: '#cfc6b4', ceil: '#4a4038', trim: '#c9a24e', fog: '#120d10', torch: '#fff0c8', ambient: 0.33,
    propset: ['vitrine', 'velvetrope', 'bust', 'dinosaur', 'gallerylamp'], music: { root: 41, scale: [0, 2, 4, 5, 7, 9, 11], tempo: 76, mood: 'polite' },
    layouts: { gallery: 3, hall: 2.4, hub: 1.8, twin: 1.4, loop: 1.2, cavern: 0, maze: 0.4, lair: 0.2 }, arenas: { nave: 2, rotunda: 3, pillars: 2 }, air: { c: '#fff2d0', n: 26, s: 0.007, vy: -0.03, wob: 0.06, glow: 1 } };

  const list = [
    /* 14 The Sleeping Parish: quick, light and mostly in their nightclothes */
    { id: 'parish_dog', name: 'Parish dog', tag: 'has your scent', family: 'beast', biome: 14, hp: 0.75, dmg: 0.95, speed: 0.95, armour: 0.3, type: 'phys', res: { fire: -20, shadow: 15 }, weight: 0.9, pack: [1, 2], traits: ['swift'],
      desc: 'Everybody’s dog, so nobody’s fault. It has found a bone it likes, and you are still using it.' },
    { id: 'parish_sleeper', name: 'Sleepwalker', tag: 'do not wake', family: 'heretic', biome: 14, hp: 1.05, dmg: 0.95, speed: 0.6, armour: 0.3, type: 'fire', res: { shadow: 40, frost: -20 }, weight: 1.2, pack: [1, 3], traits: ['evasive'],
      desc: 'Gets up every night at two to check the stove. Tonight the stove is you.' },
    { id: 'parish_watchman', name: 'Night watchman', tag: 'ten o’clock and all is not well', family: 'heretic', biome: 14, hp: 1.25, dmg: 1.1, speed: 0.5, armour: 0.9, type: 'phys', res: { shadow: 20, storm: -20 }, weight: 0.9, pack: [1, 2], traits: ['stunning', 'summoner'],
      desc: 'Paid by the hour to shout the hour. He has been told to shout if he saw you.' },
    { id: 'parish_scarecrow', name: 'Scarecrow', tag: 'moved since you last looked', family: 'construct', biome: 14, hp: 1.35, dmg: 1.05, speed: 0.45, armour: 0.5, type: 'shadow', res: { fire: -50, venom: 70, shadow: 40 }, weight: 0.9, pack: [1, 2], traits: ['cursing'],
      desc: 'Stuffed with straw and the vicar’s old trousers. The crows are not afraid of it. They work for it.' },
    { id: 'parish_snatcher', name: 'Body snatcher', tag: 'the competition', family: 'heretic', biome: 14, hp: 1.2, dmg: 1.2, speed: 0.55, armour: 0.7, type: 'venom', res: { venom: 30, frost: 15, storm: -15 }, weight: 0.8, pack: [1, 2], traits: ['draining', 'enraging'],
      desc: 'Same tools, same hours, other direction. The sack is for you. He has guessed your size.' },
    { id: 'parish_undertaker', name: 'The Undertaker', tag: 'measures twice, buries once', family: 'heretic', biome: 14, boss: true, hp: 1.2, dmg: 1.15, speed: 0.55, armour: 1.1, type: 'shadow', res: { shadow: 40, frost: 20, fire: -15 }, weight: 1, pack: [1, 1], traits: ['stunning', 'enraging'],
      desc: 'You have worked with him for thirty years. He has never once let a customer walk out, and you have done it repeatedly.' },

    /* 15 The Museum: heavy, well kept, badly behaved */
    { id: 'museum_moth', name: 'Pinned moth', tag: 'case forty, row two', family: 'beast', biome: 15, hp: 0.7, dmg: 0.9, speed: 0.95, armour: 0.3, type: 'phys', res: { fire: -40, venom: 20 }, weight: 0.9, pack: [1, 2], traits: ['swift', 'evasive'],
      desc: 'The pin was meant to stop it leaving. It has left, and brought the pin.' },
    { id: 'museum_guide', name: 'Tour guide', tag: 'this way, please', family: 'heretic', biome: 15, hp: 0.95, dmg: 1.0, speed: 0.6, armour: 0.5, type: 'storm', res: { storm: 30, shadow: -15 }, weight: 0.9, pack: [1, 2], traits: ['summoner', 'cursing'],
      desc: 'Follow the umbrella. The last party did, and they are in the next room, arranged by height.' },
    { id: 'museum_armour', name: 'Empty armour', tag: 'gift of an anonymous donor', family: 'construct', biome: 15, hp: 1.35, dmg: 1.25, speed: 0.45, armour: 2.0, type: 'phys', res: { venom: 80, frost: 20, storm: -35 }, weight: 1, pack: [1, 2], traits: ['armoured', 'guarding'],
      desc: 'Nobody inside. Everyone who has looked to make sure is now slightly inside.' },
    { id: 'museum_bear', name: 'Stuffed bear', tag: 'please do not hug', family: 'beast', biome: 15, hp: 1.6, dmg: 1.35, speed: 0.4, armour: 0.6, type: 'phys', res: { fire: -35, frost: 40, venom: 40 }, weight: 0.8, pack: [1, 1], traits: ['stunning', 'enraging'],
      desc: 'Shot in 1840, stuffed in 1841, annoyed ever since. Filled with sawdust and the first three curators.' },
    { id: 'museum_mummy', name: 'Exhibit nine', tag: 'on loan', family: 'undead', biome: 15, hp: 1.3, dmg: 1.05, speed: 0.5, armour: 0.6, type: 'shadow', res: { fire: -40, venom: 50, shadow: 40 }, weight: 1.1, pack: [1, 3], traits: ['cursing', 'draining'],
      desc: 'Was a king for eleven years and has been a school trip for ninety. He would like his jars back.' },
    { id: 'museum_curator', name: 'The Curator', tag: 'please do not touch', family: 'aberration', biome: 15, boss: true, hp: 1.3, dmg: 1.15, speed: 0.55, armour: 1.2, type: 'storm', res: { storm: 40, shadow: 30, frost: -15 }, weight: 1, pack: [1, 1], traits: ['shielding', 'summoner'],
      desc: 'Keeps his head in a bell jar, where the air is clean. Has written your label already. It says “circa”.' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  /* ---------- meetings. Words as in js/data/encounters.js; art is borrowed from people who are met below as well.
     #night and #exhibit are read by js/exhume.js: more of the night, one more piece for the collection ---------- */
  let biome = 14;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  meet('churchclock', 'fastclock', 'The church clock', { again: 'The church clock again. It has seen what you did last time, and it has not told anyone.' },
    'The parish clock, left standing in the lane for repairs. It says ten to four. The sky is waiting for it to finish.', 0,
    pick('Wind it back a little', { win: ['Twenty past three. The stars go back to where they were, looking embarrassed.', { flag: '#night' }] }),
    pick('Sell the hands for scrap', { odds: 55, help: ['finesse', 30],
      win: ['Solid brass. Nobody in the parish will ever be late again, or early.', { gold: 16, loot: 'chest' }],
      lose: ['It strikes. Every window in the street lights up, one after another, towards you.', { fight: { who: ['parish_watchman', 'parish_dog'], n: 3, hp: 0.8, pay: 1.5 } }] }),
    pick('Check it against your own', { win: ['Yours stopped when you did. You set it by the church and feel almost employed.', { xp: 3 }] }));
  meet('ownwidow', 'widow', 'Somebody’s widow', { again: 'The same woman at the same gate. She has a candle for you this time, and is trying not to look pleased.' },
    'A woman in black at a garden gate. “You buried my husband,” she says. “Twice.”', 0,
    pick('Say it was a good service', { win: ['“Both times,” she agrees, and gives you what was left of the ham.', { heal: 22, xp: 2 }] }),
    pick('Offer a refund', { cost: { gold: 6 }, win: ['She counts it. “He always said you were honest. He says it most nights.” She tells you which house keeps its silver under the bath.', { draft: 1 }] }),
    pick('Ask where he is now', { odds: 50, help: ['luck', 28],
      win: ['Gone to his sister’s. He has left his good things out for the taking.', { loot: 'cache', gold: 8 }],
      lose: ['She looks past your shoulder. He has brought a friend.', { fight: { who: 'parish_snatcher', n: 2, name: 'Late husband', hp: 0.9, pay: 1.8 } }] }));
  meet('opendoor', 'door', 'An unlocked door', {},
    'A back door with the key in it. Inside: a clock ticking, a kettle, somebody snoring in two parts.', 1,
    pick('Borrow the silver', { odds: 60, help: ['finesse', 32],
      win: ['Forks, spoons, a christening mug. You leave a note saying they are in good hands. They are in yours.', { gold: 20 }],
      lose: ['The snoring stops. Both parts.', { fight: { who: 'parish_sleeper', n: 2, rank: 'elite', name: 'Light sleeper', pay: 1.6 } }] }),
    pick('Lock it for them', { win: ['You post the key through the letter box. A public service. The whole lane seems quieter for it.', { flag: '#night', xp: 2 }] }),
    pick('Make yourself a cup of tea', { cost: { life: 6 }, win: ['Too hot, and somebody else’s mug. You had forgotten that it was nice up here.', { buff: ['Somebody else’s tea', 'flask', 4, [['allDamage', 'more', 10], ['moveSpeed', 'inc', 12]]] }] }));
  meet('gooddog', 'dog', 'A dog you used to know', { w: 14 },
    'An old dog on a doorstep. It looks at you for a long time. Then the tail goes, once.', 0,
    pick('Scratch its ear', { win: ['It walks with you as far as the corner, growling at the right people.', { buff: ['Seen home', 'paw', 3, [['damageTaken', 'more', -10], ['luck', 'add', 6]]], heal: 8 }] }),
    pick('Ask for the bone back', { win: ['It fetches it. It is one of yours, from before. You had wondered.', { marrow: 8 }] }));

  biome = 15;
  meet('emptycase', 'icewindow', 'The empty case', { again: 'The empty case again. The card has been updated. They have spelled your name right.' },
    'A glass case with the lid open and a cushion in the shape of you. The card is blank except for “Kindly lent by”.', 1,
    pick('Climb in for a moment', { odds: 60, help: ['resolve', 28],
      win: ['Very restful. Four visitors and a schoolboy go past. One of them says you look lifelike.', { heal: 45 }],
      lose: ['The lid comes down. You leave through the side, taking most of it with you.', { hurt: 16, xp: 4 }] }),
    pick('Fill in the card', { win: ['You write “Do not feed”. It looks official. A piece from the next room is moved over to keep it company.', { flag: '#exhibit' }] }),
    pick('Take the cushion', { win: ['Velvet, horsehair, and the last person’s spectacles.', { gold: 9 }] }));
  meet('audioguide', 'musicbox', 'The talking guide', {},
    'A brass horn on a stand. “Press the lever,” it says, “to hear about the object behind you.”', 1,
    pick('Press the lever', { odds: 55, help: ['wit', 28],
      win: ['“Note the soft spot below the ribs,” it says. You note it.', { buff: ['An informed visitor', 'book', 4, [['critChance', 'add', 10], ['allDamage', 'more', 10]]] }],
      lose: ['“It has been behind you for some time,” it says.', { fight: { who: 'museum_armour', rank: 'elite', name: 'The object behind you', pay: 1.4 } }] }),
    pick('Listen without pressing', { win: ['It tells you about the roof. It is a good roof. You learn more than you wanted.', { xp: 5, learn: { roomsExplored: 2 } }] }),
    pick('Ask about yourself', { cost: { life: 10 }, win: ['There is a long pause while it finds the place. “Gravedigger. Common. Much repaired.” It lets you have the pieces that did not fit.', { marrow: 9 }] }));
  meet('lostproperty', 'lending', 'Lost property', { again: 'Lost property. The man behind the desk has your umbrella. You have never owned one. He has a form.' },
    'A desk with a bell and a thousand umbrellas. The attendant asks you to describe what you have lost.', 0,
    pick('“My way, mostly”', { win: ['He stamps a plan of the building and draws a line on it. It is a very thoughtful line.', { map: true, xp: 3 }] }),
    pick('Describe something valuable', { odds: 50, help: ['luck', 30],
      win: ['He has two of them. He gives you the nicer one and makes you sign for it.', { loot: 'cache', gold: 7 }],
      lose: ['“That,” he says, “is on display.” It has heard you, and is coming to be described in person.', { fight: { who: 'museum_mummy', rank: 'elite', name: 'Somebody else’s property' } }] }),
    pick('Hand something in', { cost: { gold: 8 }, win: ['He is so moved that he puts it on show at once, under your name, near the door.', { flag: '#exhibit' }] }));
  meet('schooltrip', 'queue', 'A school trip', { w: 14 },
    'Eleven children in a line, holding a rope. They have been dead for some time and are still not allowed to touch anything.', 0,
    pick('Give them a short talk', { win: ['On digging. They ask better questions than anyone you have ever buried.', { xp: 7, learn: { chests: 1 } }] }),
    pick('Let one of them hold the spade', { win: ['It is returned with a drawing of you on it. In the drawing you are winning.', { buff: ['A flattering likeness', 'quill', 5, [['allDamage', 'more', 9], ['maxHp', 'more', 9]]] }] }));

  /* ---------- deeds. Counted on numbers that js/exhume.js keeps in save.counters. Not listed until somebody has been buried twice ---------- */
  const deed = (id, icon, name, desc, counter, goal, mods) => { DEEDS[id] = { id, name, icon, desc, goal, mods, group: 'Exhumation', counter, exhume: true }; };
  deed('exhume_1', 'hand', 'Second opinion', 'Be dug up.', 'exhumations', 1, [['marrowGain', 'more', 10]]);
  deed('exhume_2', 'hand', 'Well known to the parish', 'Reach reputation 5.', 'reputation', 5, [['allDamage', 'more', 10], ['maxHp', 'more', 10]]);
  deed('exhume_3', 'hand', 'A local landmark', 'Reach reputation 10.', 'reputation', 10, [['allDamage', 'more', 15], ['marrowGain', 'more', 15]]);
  deed('parish_1', 'moon', 'Out after dark', 'Reach floor 10 of the Sleeping Parish.', 'deep_parish', 10, [['moveSpeed', 'inc', 5]]);
  deed('parish_2', 'moon', 'Up all night', 'Reach floor 40 of the Sleeping Parish.', 'deep_parish', 40, [['goldGain', 'more', 15], ['itemFind', 'inc', 10]]);
  deed('parish_3', 'sun', 'Up with the lark', 'Be caught by the sunrise 10 times.', 'sunrises', 10, [['resFire', 'add', 6]]);
  deed('museum_1', 'mask', 'The full set', 'Complete a collection in the Museum.', 'collections', 1, [['masteryGain', 'more', 10]]);
  deed('museum_2', 'mask', 'Acquisitions committee', 'Complete 25 collections in the Museum.', 'collections', 25, [['disciplineGain', 'more', 12]]);
  deed('museum_3', 'mask', 'Permanent exhibition', 'Reach floor 50 of the Museum.', 'deep_museum', 50, [['allDamage', 'more', 10], ['disciplineGain', 'more', 8]]);
})(typeof window !== 'undefined' ? window : globalThis);
