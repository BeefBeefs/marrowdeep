/* Two places a gravedigger is not supposed to go, for people who have been dug up at least once (js/exhume.js).
   Indexes 14 and 15. They have no `band`: no seed ever puts them in the main hole. `area` names the destination that leads there.
   Also here: who lives in them, who is met in them (js/encounters.js, the `in` field), and the deeds of the second prestige.
   Loads after js/data/biomes-more.js. */
(function (root) {
  'use strict';
  const MD = root.MD, B = MD.DATA.biomes, E = MD.DATA.enemies, D = MD.DATA.encounters = MD.DATA.encounters || {}, DEEDS = MD.DATA.deeds = MD.DATA.deeds || {};

  B[14] = { id: 'parish', area: 'parish', name: 'The Sleeping Parish', desc: '',
    wall: '#9a93a8', floor: '#5d6b5c', ceil: '#141a34', trim: '#5a4256', fog: '#0c1024', torch: '#ffd9a0', ambient: 0.31,
    propset: ['hedge', 'gravelamp', 'handcart', 'washline', 'pumpkins'], music: { root: 40, scale: [0, 2, 3, 5, 7, 8, 10], tempo: 64, mood: 'moonlit' },
    layouts: { rooms: 2.4, maze: 2, loop: 2, twin: 1.4, cavern: 0.4, lair: 0.3, cells: 0.6, hall: 0.8 }, arenas: { plain: 2, cross: 2, den: 1 }, air: { c: '#d8e4ff', n: 30, s: 0.008, vy: 0.02, wob: 0.24, glow: 1.2 } };
  B[15] = { id: 'museum', area: 'museum', name: 'The Museum', desc: '',
    wall: '#8c2f3c', floor: '#cfc6b4', ceil: '#4a4038', trim: '#c9a24e', fog: '#120d10', torch: '#fff0c8', ambient: 0.33,
    propset: ['vitrine', 'velvetrope', 'bust', 'dinosaur', 'gallerylamp'], music: { root: 41, scale: [0, 2, 4, 5, 7, 9, 11], tempo: 76, mood: 'polite' },
    layouts: { gallery: 3, hall: 2.4, hub: 1.8, twin: 1.4, loop: 1.2, cavern: 0, maze: 0.4, lair: 0.2 }, arenas: { nave: 2, rotunda: 3, pillars: 2 }, air: { c: '#fff2d0', n: 26, s: 0.007, vy: -0.03, wob: 0.06, glow: 1 } };

  const list = [
    /* 14 The Sleeping Parish: quick, light and mostly in their nightclothes */
    { id: 'parish_dog', name: 'Parish dog', tag: '', family: 'beast', biome: 14, hp: 0.75, dmg: 0.95, speed: 0.95, armour: 0.3, type: 'phys', res: { fire: -20, shadow: 15 }, weight: 0.9, pack: [1, 2], traits: ['swift'],
      desc: '' },
    { id: 'parish_sleeper', name: 'Sleepwalker', tag: '', family: 'heretic', biome: 14, hp: 1.05, dmg: 0.95, speed: 0.6, armour: 0.3, type: 'fire', res: { shadow: 40, frost: -20 }, weight: 1.2, pack: [1, 3], traits: ['evasive'],
      desc: '' },
    { id: 'parish_watchman', name: 'Night watchman', tag: '', family: 'heretic', biome: 14, hp: 1.25, dmg: 1.1, speed: 0.5, armour: 0.9, type: 'phys', res: { shadow: 20, storm: -20 }, weight: 0.9, pack: [1, 2], traits: ['stunning', 'summoner'],
      desc: '' },
    { id: 'parish_scarecrow', name: 'Scarecrow', tag: '', family: 'construct', biome: 14, hp: 1.35, dmg: 1.05, speed: 0.45, armour: 0.5, type: 'shadow', res: { fire: -50, venom: 70, shadow: 40 }, weight: 0.9, pack: [1, 2], traits: ['cursing'],
      desc: '' },
    { id: 'parish_snatcher', name: 'Body snatcher', tag: '', family: 'heretic', biome: 14, hp: 1.2, dmg: 1.2, speed: 0.55, armour: 0.7, type: 'venom', res: { venom: 30, frost: 15, storm: -15 }, weight: 0.8, pack: [1, 2], traits: ['draining', 'enraging'],
      desc: '' },
    { id: 'parish_undertaker', name: 'The Undertaker', tag: '', family: 'heretic', biome: 14, boss: true, hp: 1.2, dmg: 1.15, speed: 0.55, armour: 1.1, type: 'shadow', res: { shadow: 40, frost: 20, fire: -15 }, weight: 1, pack: [1, 1], traits: ['stunning', 'enraging'],
      desc: '' },

    /* 15 The Museum: heavy, well kept, badly behaved */
    { id: 'museum_moth', name: 'Pinned moth', tag: '', family: 'beast', biome: 15, hp: 0.7, dmg: 0.9, speed: 0.95, armour: 0.3, type: 'phys', res: { fire: -40, venom: 20 }, weight: 0.9, pack: [1, 2], traits: ['swift', 'evasive'],
      desc: '' },
    { id: 'museum_guide', name: 'Tour guide', tag: '', family: 'heretic', biome: 15, hp: 0.95, dmg: 1.0, speed: 0.6, armour: 0.5, type: 'storm', res: { storm: 30, shadow: -15 }, weight: 0.9, pack: [1, 2], traits: ['summoner', 'cursing'],
      desc: '' },
    { id: 'museum_armour', name: 'Empty armor', tag: '', family: 'construct', biome: 15, hp: 1.35, dmg: 1.25, speed: 0.45, armour: 2.0, type: 'phys', res: { venom: 80, frost: 20, storm: -35 }, weight: 1, pack: [1, 2], traits: ['armoured', 'guarding'],
      desc: '' },
    { id: 'museum_bear', name: 'Stuffed bear', tag: '', family: 'beast', biome: 15, hp: 1.6, dmg: 1.35, speed: 0.4, armour: 0.6, type: 'phys', res: { fire: -35, frost: 40, venom: 40 }, weight: 0.8, pack: [1, 1], traits: ['stunning', 'enraging'],
      desc: '' },
    { id: 'museum_mummy', name: 'Exhibit nine', tag: '', family: 'undead', biome: 15, hp: 1.3, dmg: 1.05, speed: 0.5, armour: 0.6, type: 'shadow', res: { fire: -40, venom: 50, shadow: 40 }, weight: 1.1, pack: [1, 3], traits: ['cursing', 'draining'],
      desc: '' },
    { id: 'museum_curator', name: 'The Curator', tag: '', family: 'aberration', biome: 15, boss: true, hp: 1.3, dmg: 1.15, speed: 0.55, armour: 1.2, type: 'storm', res: { storm: 40, shadow: 30, frost: -15 }, weight: 1, pack: [1, 1], traits: ['shielding', 'summoner'],
      desc: '' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  /* ---------- meetings. Words as in js/data/encounters.js; art is borrowed from people who are met below as well.
     #night and #exhibit are read by js/exhume.js: more of the night, one more piece for the collection ---------- */
  let biome = 14;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  meet('churchclock', 'fastclock', 'The church clock', {},
    '', 0,
    pick('Wind it back', { win: ['', { flag: '#night' }] }),
    pick('Sell the hands', { odds: 55, help: ['finesse', 30],
      win: ['', { gold: 16, loot: 'chest' }],
      lose: ['', { fight: { who: ['parish_watchman', 'parish_dog'], n: 3, hp: 0.8, pay: 1.5 } }] }),
    pick('Check your watch', { win: ['', { xp: 3 }] }));
  meet('ownwidow', 'widow', 'A widow', {},
    'You buried her husband.', 0,
    pick('Praise the service', { win: ['', { heal: 22, xp: 2 }] }),
    pick('Offer a refund', { cost: { gold: 6 }, win: ['', { draft: 1 }] }),
    pick('Ask where he is', { odds: 50, help: ['luck', 28],
      win: ['', { loot: 'cache', gold: 8 }],
      lose: ['', { fight: { who: 'parish_snatcher', n: 2, name: 'Late husband', hp: 0.9, pay: 1.8 } }] }));
  meet('opendoor', 'door', 'An unlocked door', {},
    'People are asleep inside.', 1,
    pick('Steal the silver', { odds: 60, help: ['finesse', 32],
      win: ['', { gold: 20 }],
      lose: ['', { fight: { who: 'parish_sleeper', n: 2, rank: 'elite', name: 'Light sleeper', pay: 1.6 } }] }),
    pick('Lock the door', { win: ['', { flag: '#night', xp: 2 }] }),
    pick('Make some tea', { cost: { life: 6 }, win: ['', { buff: ['Hot tea', 'flask', 4, [['allDamage', 'more', 10], ['moveSpeed', 'inc', 12]]] }] }));
  meet('gooddog', 'dog', 'Your old dog', { w: 14 },
    '', 0,
    pick('Scratch its ear', { win: ['', { buff: ['Dog escort', 'paw', 3, [['damageTaken', 'more', -10], ['luck', 'add', 6]]], heal: 8 }] }),
    pick('Ask for a bone', { win: ['', { marrow: 8 }] }));

  biome = 15;
  meet('emptycase', 'icewindow', 'An empty glass case', {},
    '', 1,
    pick('Climb in', { odds: 60, help: ['resolve', 28],
      win: ['', { heal: 45 }],
      lose: ['', { hurt: 16, xp: 4 }] }),
    pick('Fill in the label', { win: ['', { flag: '#exhibit' }] }),
    pick('Take the cushion', { win: ['', { gold: 9 }] }));
  meet('audioguide', 'musicbox', 'A talking guide', {},
    'It describes what is behind you.', 1,
    pick('Press the lever', { odds: 55, help: ['wit', 28],
      win: ['', { buff: ['Informed', 'book', 4, [['critChance', 'add', 10], ['allDamage', 'more', 10]]] }],
      lose: ['', { fight: { who: 'museum_armour', rank: 'elite', name: 'The object behind you', pay: 1.4 } }] }),
    pick('Listen', { win: ['', { xp: 5, learn: { roomsExplored: 2 } }] }),
    pick('Ask about yourself', { cost: { life: 10 }, win: ['', { marrow: 9 }] }));
  meet('lostproperty', 'lending', 'Lost property', {},
    '', 0,
    pick('Ask for directions', { win: ['', { map: true, xp: 3 }] }),
    pick('Claim something valuable', { odds: 50, help: ['luck', 30],
      win: ['', { loot: 'cache', gold: 7 }],
      lose: ['', { fight: { who: 'museum_mummy', rank: 'elite', name: 'Somebody else’s property' } }] }),
    pick('Hand something in', { cost: { gold: 8 }, win: ['', { flag: '#exhibit' }] }));
  meet('schooltrip', 'queue', 'A dead school trip', { w: 14 },
    '', 0,
    pick('Give a short talk', { win: ['', { xp: 7, learn: { chests: 1 } }] }),
    pick('Lend them your spade', { win: ['', { buff: ['A child’s drawing', 'quill', 5, [['allDamage', 'more', 9], ['maxHp', 'more', 9]]] }] }));

  /* ---------- deeds. Counted on numbers that js/exhume.js keeps in save.counters. Not listed until somebody has been buried twice ---------- */
  const deed = (id, icon, name, desc, counter, goal, mods) => { DEEDS[id] = { id, name, icon, desc, goal, mods, group: 'Exhumation', counter, exhume: true }; };
  deed('exhume_1', 'hand', 'Second opinion', 'Be exhumed.', 'exhumations', 1, [['marrowGain', 'more', 10]]);
  deed('exhume_2', 'hand', 'Well known to the parish', 'Reach reputation 5.', 'reputation', 5, [['allDamage', 'more', 10], ['maxHp', 'more', 10]]);
  deed('exhume_3', 'hand', 'A local landmark', 'Reach reputation 10.', 'reputation', 10, [['allDamage', 'more', 15], ['marrowGain', 'more', 15]]);
  deed('parish_1', 'moon', 'Out after dark', 'Reach floor 10 of the Sleeping Parish.', 'deep_parish', 10, [['moveSpeed', 'inc', 5]]);
  deed('parish_2', 'moon', 'Up all night', 'Reach floor 40 of the Sleeping Parish.', 'deep_parish', 40, [['goldGain', 'more', 15], ['itemFind', 'inc', 10]]);
  deed('parish_3', 'sun', 'Up with the lark', 'Be caught by the sunrise 10 times.', 'sunrises', 10, [['resFire', 'add', 6]]);
  deed('museum_1', 'mask', 'The full set', 'Complete a collection in the Museum.', 'collections', 1, [['masteryGain', 'more', 10]]);
  deed('museum_2', 'mask', 'Acquisitions committee', 'Complete 25 collections in the Museum.', 'collections', 25, [['disciplineGain', 'more', 12]]);
  deed('museum_3', 'mask', 'Permanent exhibition', 'Reach floor 50 of the Museum.', 'deep_museum', 50, [['allDamage', 'more', 10], ['disciplineGain', 'more', 8]]);
})(typeof window !== 'undefined' ? window : globalThis);
