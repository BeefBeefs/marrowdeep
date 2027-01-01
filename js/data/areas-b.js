/* Two more places to die: 18 The Buried Fleet (floors 21 to 30) and 19 The Bone Bakery (floors 31 to 40).
   The place, the five who live there and the four who are met there. Words as in js/data/biomes-more.js and js/data/encounters.js.
   Art: js/gfx/areas-b.js (walls, furniture, meetings) and js/gfx/areas-b-sprites.js.
   One pair belongs together: pressdesk -> plank, by way of #shilling. */
(function (root) {
  'use strict';
  const MD = root.MD, B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {}, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[18] = { id: 'fleet', band: 2, name: 'The Buried Fleet', desc: '',
    wall: '#8fa6b8', floor: '#d6bd86', ceil: '#5f7384', trim: '#bf3528', fog: '#1d1c22', torch: '#ffdcae', ambient: 0.32,
    propset: ['shipanchor', 'cannon', 'sternlamp', 'hammock', 'capstan'], solid: ['shipanchor', 'cannon', 'capstan'], music: { root: 38, scale: [0, 2, 3, 5, 7, 9, 10], tempo: 84, mood: 'creaking' },
    layouts: { gallery: 2.6, hall: 2.2, spiral: 1.8, loop: 1.6, cells: 1.2, rooms: 1, cavern: 0, maze: 0.5, lair: 0.4 }, arenas: { nave: 3, plain: 1.4, pillars: 1 }, air: { c: '#f6dfae', n: 40, s: 0.008, vy: -0.16, wob: 0.03, glow: 0.8 } };
  B[19] = { id: 'bakery', band: 3, name: 'The Bone Bakery', desc: '',
    wall: '#dcebe2', floor: '#a8d8c4', ceil: '#cfc6b6', trim: '#3a4448', fog: '#1c1e1e', torch: '#ffe6c4', ambient: 0.36,
    propset: ['breadrack', 'kneadtable', 'ironoven', 'floursacks', 'cakestand'], solid: ['breadrack', 'kneadtable', 'ironoven', 'floursacks'], music: { root: 43, scale: [0, 2, 4, 5, 7, 9, 11], tempo: 108, mood: 'cheerful' },
    layouts: { hub: 2.2, loop: 2, cells: 1.8, rooms: 1.8, twin: 1.4, gallery: 1, cavern: 0, maze: 0.6, lair: 0.3 }, arenas: { plain: 1.6, rotunda: 2, cross: 1.6 }, air: { c: '#ffffff', n: 46, s: 0.009, vy: -0.03, wob: 0.16, glow: 0.9 } };

  /* ---------- the locals. hp * dmg * speed / 0.6 is about 1 for an ordinary one ---------- */
  const list = [
    /* 18 The Buried Fleet: dry, stubborn, still under orders */
    { id: 'fleet_crab', name: 'Hermit captain', tag: '', family: 'beast', biome: 18, hp: 0.72, dmg: 0.75, speed: 0.85, armour: 1.2, type: 'phys', res: { storm: -25, frost: 15 }, weight: 1.3, pack: [2, 3], traits: ['swift'],
      desc: '' },
    { id: 'fleet_cat', name: 'Cat o’ nine tails', tag: '', family: 'beast', biome: 18, hp: 0.77, dmg: 0.83, speed: 0.95, armour: 0.2, type: 'phys', res: { frost: -20, shadow: 20 }, weight: 1, pack: [1, 2], traits: ['evasive', 'enraging'],
      desc: '' },
    { id: 'fleet_figurehead', name: 'Figurehead', tag: '', family: 'construct', biome: 18, hp: 1.28, dmg: 0.87, speed: 0.45, armour: 1.1, type: 'phys', res: { fire: -35, venom: 70, frost: 20 }, weight: 0.9, pack: [1, 2], traits: ['shielding', 'thorned'],
      desc: '' },
    { id: 'fleet_pressganger', name: 'Press ganger', tag: '', family: 'undead', biome: 18, hp: 1.1, dmg: 0.92, speed: 0.5, armour: 0.7, type: 'phys', res: { venom: 40, storm: -20 }, weight: 1.2, pack: [1, 3], traits: ['stunning'],
      desc: '' },
    { id: 'fleet_harbourmaster', name: 'The Harbor Master', tag: '', family: 'undead', biome: 18, boss: true, hp: 1.43, dmg: 1.1, speed: 0.5, armour: 1.2, type: 'fire', res: { fire: 30, venom: 40, storm: -20 }, weight: 1, pack: [1, 1], traits: ['stunning', 'burning'],
      desc: '' },

    /* 19 The Bone Bakery: warm, sweet, up since three in the morning */
    { id: 'bakery_gingerbread', name: 'Gingerbread man', tag: '', family: 'construct', biome: 19, hp: 0.51, dmg: 0.97, speed: 0.95, armour: 0.4, type: 'phys', res: { fire: 25, frost: -20, venom: 40 }, weight: 1.3, pack: [2, 4], traits: ['swift', 'evasive'],
      desc: '' },
    { id: 'bakery_baker', name: 'Headless baker', tag: '', family: 'undead', biome: 19, hp: 0.96, dmg: 1.26, speed: 0.5, armour: 0.8, type: 'phys', res: { fire: 25, venom: 30, storm: -20 }, weight: 1, pack: [1, 2], traits: ['stunning'],
      desc: '' },
    { id: 'bakery_dough', name: 'Proving dough', tag: '', family: 'aberration', biome: 19, hp: 1.04, dmg: 1.0, speed: 0.5, armour: 0.5, type: 'phys', res: { fire: -40, storm: 20, frost: 20 }, weight: 0.9, pack: [1, 2], traits: ['splitting'],
      desc: '' },
    { id: 'bakery_flour', name: 'Self-raising flour', tag: '', family: 'undead', biome: 19, hp: 0.66, dmg: 1.16, speed: 0.65, armour: 0.1, type: 'shadow', res: { fire: -50, shadow: 40, venom: 40 }, weight: 1.1, pack: [1, 3], traits: ['phasing', 'exploding'],
      desc: '' },
    { id: 'bakery_cake', name: 'The Wedding Cake', tag: '', family: 'aberration', biome: 19, boss: true, hp: 1.22, dmg: 0.98, speed: 0.55, armour: 1.0, type: 'venom', res: { venom: 60, frost: 20, fire: -25 }, weight: 1, pack: [1, 1], traits: ['venomous', 'summoner'],
      desc: '' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  /* ---------- meetings ---------- */
  let biome = 18;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  meet('pressdesk', 'pressdesk', 'Press ganger', { need: { not: '#shilling' }, light: [0.8, 2.4, 0.7, '#ffcf8a', 0.07] },
    'He wants you to join the navy.', 1,
    pick('Take the shilling', { win: ['', { gold: 8, flag: '#shilling', next: ['plank', 2] }] }),
    pick('Ask about the food', { win: ['', { heal: 10, xp: 2 }] }),
    pick('Sign a false name', { odds: 48, help: ['wit', 34],
      win: ['', { gold: 17, gone: 1 }],
      lose: ['', { fight: { who: 'fleet_pressganger', rank: 'elite', name: 'Angry press ganger' } }] }));
  meet('plank', 'plank', 'Ship’s plank', {},
    'The ship’s mate tells you to walk it.', 0,
    pick('Walk it', { win: ['', { xp: 4, ward: 8 }] }),
    pick('Dive off it', { odds: 46, help: ['finesse', 34],
      win: ['', { marrow: 7, loot: 'chest' }],
      lose: ['', { hurt: 14, xp: 2 }] }),
    pick('Jump until it breaks', { cost: { life: 10 }, win: ['', { skip: 1 }] }),
    pick('Show him the shilling', { need: { flag: '#shilling' }, win: ['', { marrow: 10, gold: 12, clear: '#shilling' }] }));
  meet('helm', 'helm', 'Captain at the wheel', { light: [0.9, 2.6, 0.7, '#ffcf8a', 0.05] },
    'He does not know his ship is buried.', 2,
    pick('Tell him the truth', { odds: 46, help: ['wit', 36],
      win: ['', { marrow: 12 }],
      lose: ['', { fight: { who: 'fleet_pressganger', n: 2, name: 'Loyal hand', hp: 0.8, pay: 1.3 } }] }),
    pick('Take the wheel', { cost: { life: 9 }, win: ['', { buff: ['Under way', 'compass', 5, [['attackSpeed', 'more', 10], ['moveSpeed', 'inc', 15]]] }] }),
    pick('Salute him', { win: ['', { heal: 9, xp: 3 }] }));
  meet('parrot', 'parrot', 'Dead man’s parrot', {},
    'It repeats its owner’s last words.', 1,
    pick('Ask what happened next', { odds: 52, help: ['luck', 28],
      win: ['', { gold: 12, loot: 'chest' }],
      lose: ['', { hurt: 11, xp: 2 }] }),
    pick('Teach it new words', { win: ['', { xp: 4, marrow: 2 }] }),
    pick('Take it with you', { cost: { gold: 6 }, win: ['', { buff: ['Parrot', 'feather', 5, [['trapDodge', 'add', 25], ['critChance', 'add', 6]]], gone: 1 }] }));

  biome = 19;
  meet('loaf', 'loafcounter', 'Bread counter', { light: [0.8, 2.6, 0.7, '#ffcf96', 0.03] },
    'One of the loaves looks like you.', 2,
    pick('Buy your loaf', { cost: { gold: 8 }, win: ['', { heal: 34, buff: ['Self-sustaining', 'heart', 4, [['maxHp', 'more', 10], ['regenPct', 'add', 0.25]]] }] }),
    pick('Squeeze a loaf', { odds: 50, help: ['luck', 30],
      win: ['', { gold: 16 }],
      lose: ['', { fight: { who: 'bakery_gingerbread', n: 3, name: 'Yesterday’s batch', hp: 0.7, pay: 1.2 } }] }),
    pick('Ask the baker about it', { win: ['', { xp: 3, marrow: 3 }] }));
  meet('ovendoor', 'ovendoor', 'Occupied oven', { light: [0.7, 3, 1, '#ff9440', 0.13] },
    'A man inside asks if he is done.', 1,
    pick('Open the door', { odds: 50, help: ['vigor', 30],
      win: ['', { gold: 9, marrow: 7, gone: 1 }],
      lose: ['', { hurt: 15 }] }),
    pick('Tell him to wait', { win: ['', { heal: 11, xp: 2, learn: { rests: 1 } }] }),
    pick('Test him with a skewer', { cost: { life: 7 }, win: ['', { buff: ['Oven ready', 'flame', 5, [['burnChance', 'add', 12], ['allDamage', 'more', 8]]] }] }));
  meet('miller', 'miller', 'Bone miller', {},
    'His form asks if you are alive or dead.', 2,
    pick('Tick “alive”', { odds: 54, help: ['resolve', 30],
      win: ['', { marrow: 11 }],
      lose: ['', { fight: { who: 'bakery_flour', n: 2, name: 'Finely ground', hp: 0.8, pay: 1.4 } }] }),
    pick('Tick “dead”', { win: ['', { marrow: 13, curse: ['Short weight', 'bone', 3, [['maxHp', 'more', -9]]] }] }),
    pick('Say you are both', { win: ['', { xp: 4, heal: 6 }] }));
  meet('gingerhouse', 'gingerhouse', 'Gingerbread house', {},
    'The porch was eaten and the owner blames you.', 1,
    pick('Blame woodworm', { odds: 48, help: ['wit', 34],
      win: ['', { heal: 38, xp: 3 }],
      lose: ['', { fight: { who: 'bakery_gingerbread', rank: 'elite', name: 'The householder' } }] }),
    pick('Build a new porch', { win: ['', { xp: 3, marrow: 3 }] }),
    pick('Eat the roof', { win: ['', { heal: 65, curse: ['Reported', 'eye', 3, [['damageTaken', 'more', 9]]] }] }));
})(typeof window !== 'undefined' ? window : globalThis);
