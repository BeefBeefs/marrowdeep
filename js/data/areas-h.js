/* 29 The Left Luggage Office: a place of its own, like the parish and the museum in js/data/exhume.js (rules: X.PLACES.luggage in js/exhume.js).
   Everything that was ever left on a train, under the station it was left at. It is walked at every depth and for many hours, so it has
   six ordinary locals and six meetings where other areas have four. Loads before mapgen.js. Art: js/gfx/areas-h.js and areas-h-sprites.js. */
(function (root) {
  'use strict';
  const MD = root.MD; if (!MD.DATA.biomes && typeof require === 'function') { require('./biomes.js'); require('./enemies.js'); }
  const B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {}, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[29] = { id: 'luggage', area: 'luggage', name: 'The Left Luggage Office', desc: '',
    wall: '#a83a34', floor: '#96703a', ceil: '#2c5a46', trim: '#2f7a56', fog: '#1c0e0c', torch: '#ffd47a', ambient: 0.29,
    propset: ['trunkpile', 'casefile', 'greenlamp', 'weighbridge', 'servicebell'], solid: ['trunkpile', 'casefile', 'greenlamp', 'weighbridge', 'servicebell'],
    music: { root: 43, scale: [0, 2, 3, 5, 7, 9, 10], tempo: 72, mood: 'waiting' },
    layouts: { gallery: 2.6, maze: 2, hall: 1.6, twin: 1.4, cells: 1.4, loop: 1.2, rooms: 1, hub: 0.8, spiral: 0.6, cavern: 0, lair: 0.2 }, arenas: { nave: 3, cross: 2, pillars: 2, plain: 1 }, air: { c: '#ffe2a0', n: 28, s: 0.008, vy: 0.02, wob: 0.2, glow: 1.1 } };

  /* ---------- the locals. Everything in here was put down for a moment ---------- */
  const list = [
    { id: 'luggage_trunk', name: 'Cabin trunk', tag: '', family: 'construct', biome: 29, hp: 2.18, dmg: 2.17, speed: 0.45, armour: 1.5, type: 'phys', res: { fire: -25, venom: 60, frost: 15 }, weight: 0.9, pack: [1, 2], traits: ['armoured'],
      desc: '' },
    { id: 'luggage_stand', name: 'Umbrella stand', tag: '', family: 'construct', biome: 29, hp: 1.74, dmg: 1.89, speed: 0.6, armour: 0.9, type: 'phys', res: { storm: -30, frost: 25, venom: 40 }, weight: 1, pack: [1, 2], traits: ['thorned'],
      desc: '' },
    { id: 'luggage_hatbox', name: 'Hat box', tag: '', family: 'undead', biome: 29, hp: 1.38, dmg: 1.99, speed: 0.6, armour: 0.3, type: 'shadow', res: { shadow: 35, fire: -20 }, weight: 1.1, pack: [1, 3], traits: ['cursing'],
      desc: '' },
    { id: 'luggage_porter', name: 'Overnight porter', tag: '', family: 'undead', biome: 29, hp: 2.03, dmg: 2.26, speed: 0.5, armour: 0.7, type: 'phys', res: { shadow: 20, storm: -20 }, weight: 0.9, pack: [1, 2], traits: ['stunning', 'enraging'],
      desc: '' },
    { id: 'luggage_parcel', name: 'Ticking parcel', tag: '', family: 'construct', biome: 29, hp: 1.09, dmg: 1.99, speed: 0.8, armour: 0.4, type: 'fire', res: { fire: -20, frost: 30, storm: -15 }, weight: 1, pack: [1, 2], traits: ['exploding', 'swift'],
      desc: '' },
    { id: 'luggage_gloves', name: 'Box of odd gloves', tag: '', family: 'aberration', biome: 29, hp: 1.53, dmg: 1.73, speed: 0.75, armour: 0.3, type: 'phys', res: { fire: -25, frost: 40 }, weight: 1, pack: [1, 2], traits: ['splitting'],
      desc: '' },
    { id: 'luggage_clerk', name: 'The Clerk', tag: 'boss', family: 'heretic', biome: 29, boss: true, hp: 1.64, dmg: 1.83, speed: 0.55, armour: 1.0, type: 'shadow', res: { shadow: 30, venom: 20, fire: -15 }, weight: 1, pack: [1, 1], traits: ['cursing', 'summoner'],
      desc: '' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  /* ---------- meetings. The words are explained in js/data/encounters.js ---------- */
  const biome = 29;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  meet('ringonce', 'ringonce', 'Counter bell', { light: [0.8, 2.6, 0.7, '#ffd47a', 0.04] },
    'A card says to ring once.', 2,
    pick('Ring once', { odds: 62, help: ['resolve', 26],
      win: ['', { loot: 'cache', gold: 5 }],
      lose: ['', { fight: { who: 'luggage_porter', n: 2, name: 'Angry porter', hp: 0.8, pay: 1.6 } }] }),
    pick('Ring twice', { win: ['', { marrow: 9, curse: ['Summons', 'scroll', 2, [['damageTaken', 'more', 8]]] }] }),
    pick('Wait quietly', { win: ['', { gold: 4, xp: 3 }] }));

  meet('yourcase', 'yourcase', 'Suitcase with your name', { light: [0.7, 2.4, 0.6, '#ffe0a0', 0.03] },
    '', 1,
    pick('Open it', { win: ['', { heal: 30, buff: ['Clean shirt', 'chest', 4, [['maxHp', 'more', 10], ['resAll', 'add', 6]]] }] }),
    pick('Leave it', { win: ['', { marrow: 4, xp: 3 }] }),
    pick('Leave yourself a note', { cost: { life: 6 }, win: ['', { map: 1, xp: 6 }] }));

  meet('lasttrain', 'lasttrain', 'Lady waiting for a train', { light: [0.8, 2.6, 0.6, '#a8e8b0', 0.04] },
    'Her train left long ago.', 0,
    pick('Say it is coming', { win: ['', { heal: 13, xp: 2 }] }),
    pick('Tell her it left', { odds: 50, help: ['wit', 32],
      win: ['', { gold: 12, xp: 6, gone: 1 }],
      lose: ['', { fight: { who: ['luggage_trunk', 'luggage_hatbox'], n: 2, name: 'Her luggage', hp: 0.85, pay: 1.6 } }] }),
    pick('Listen on the track', { cost: { life: 8 }, win: ['', { skip: 1 }] }));

  meet('weighed', 'weighed', 'Weighing machine', { light: [0.7, 2.8, 0.8, '#a8f0c0', 0.04] },
    'It also tells fortunes.', 1,
    pick('Pay for a fortune', { cost: { gold: 6 }, win: ['', { buff: ['Good fortune', 'scales', 5, [['critChance', 'add', 7], ['allDamage', 'more', 9]]] }] }),
    pick('Take the old card', { win: ['', { gold: 4, xp: 2 }] }),
    pick('Weigh yourself for free', { odds: 45, help: ['finesse', 34],
      win: ['', { gold: 13, marrow: 3 }],
      lose: ['', { fight: { who: 'luggage_gloves', n: 2, name: 'Angry gloves', hp: 0.8, pay: 1.4 } }] }));

  meet('lotnine', 'lotnine', 'Auction of lost goods', { light: [0.8, 2.6, 0.7, '#ffd47a', 0.05] },
    'You are the next lot up for auction.', 1,
    pick('Bid for yourself', { cost: { gold: 9 }, win: ['', { buff: ['Sold to yourself', 'coin', 5, [['maxHp', 'more', 12], ['damageTaken', 'more', -8]]] }] }),
    pick('Sit still', { win: ['', { marrow: 5, xp: 2 }] }),
    pick('Bid on another lot', { odds: 50, help: ['luck', 34],
      win: ['', { loot: 'cache', xp: 4 }],
      lose: ['', { fight: { who: 'luggage_trunk', rank: 'elite', name: 'Auctioned trunk', pay: 1.5 } }] }));

  meet('handbag', 'handbag', 'Baby in a handbag', { light: [0.7, 2.2, 0.5, '#ffe6b8', 0.04] },
    '', 0,
    pick('Close the bag', { win: ['', { gold: 5, xp: 2 }] }),
    pick('Ask about his parents', { odds: 54, help: ['wit', 30],
      win: ['', { marrow: 7, gold: 7 }],
      lose: ['', { fight: { who: ['luggage_gloves', 'luggage_parcel'], n: 3, name: 'Angry luggage', hp: 0.7, pay: 1.6 } }] }),
    pick('Burp him', { cost: { life: 6 }, win: ['', { draft: 1 }] }));
})(typeof window !== 'undefined' ? window : globalThis);
