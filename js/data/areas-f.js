/* Two of the deep places, below floor 100: 26 The Bone Orchard (from floor 111 on) and 27 The Drain (from 121 on).
   `deep` names the bands of ten floors they may lie in (js/endgame.js picks), so there is no `band`. The place, the five who live there and the four
   who are met there; words as in js/data/encounters.js. Art: js/gfx/areas-f.js (walls, furniture, meetings) and js/gfx/areas-f-sprites.js. */
(function (root) {
  'use strict';
  const MD = root.MD; if (!MD.DATA.biomes && typeof require === 'function') { require('./biomes.js'); require('./enemies.js'); }
  const B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {}, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[26] = { id: 'orchard', deep: [11, 12, 13, 14, 16, 17, 19], name: 'The Bone Orchard', desc: '',
    wall: '#c65a3c', floor: '#33262e', ceil: '#7a3058', trim: '#a88a84', fog: '#6c382e', torch: '#ffd0a4', ambient: 0.36,
    propset: ['bonetree', 'fruitcrate', 'toothhive', 'windlamp', 'bonebarrow'], solid: ['bonetree', 'fruitcrate', 'toothhive', 'windlamp', 'bonebarrow'],
    music: { root: 41, scale: [0, 2, 4, 7, 9, 11], tempo: 66, mood: 'golden, and wrong' },
    layouts: { hall: 2.4, gallery: 2.2, rooms: 1.6, loop: 1.6, hub: 1.4, maze: 1.2, cells: 0.3, cavern: 0, lair: 0.6, twin: 1 }, arenas: { den: 2, rotunda: 2, plain: 1 }, air: { c: '#ffc4cc', n: 46, s: 0.012, vy: -0.09, wob: 0.34, glow: 0.9 } };
  B[27] = { id: 'drain', deep: [12, 13, 15, 16, 17, 18, 19], name: 'The Drain', desc: '',
    wall: '#2c3438', floor: '#262e34', ceil: '#1c2226', trim: '#3f7c6c', fog: '#04090d', torch: '#62e8ff', ambient: 0.26,
    propset: ['sunkpiano', 'brollies', 'bigtap', 'glowdrain', 'ringheap'], solid: ['sunkpiano', 'brollies', 'bigtap', 'glowdrain', 'ringheap'],
    music: { root: 33, scale: [0, 1, 3, 5, 7, 8, 11], tempo: 58, mood: 'going round' },
    layouts: { spiral: 3, loop: 2.6, hub: 1.6, maze: 1.4, twin: 1, cells: 0.8, rooms: 0.8, cavern: 0.2, hall: 0.6, lair: 0.6 }, arenas: { rotunda: 4, cross: 1 }, air: { c: '#7af0ff', n: 34, s: 0.009, vy: 0.12, wob: 0.08, glow: 1.4 } };

  /* ---------- the locals. hp * dmg * speed is about that of the hotel's guests: both live in the last band the game was tuned for ---------- */
  const list = [
    /* 26 The Bone Orchard */
    { id: 'orchard_windfall', name: 'Windfall', tag: '', family: 'aberration', biome: 26, hp: 1.21, dmg: 1.15, speed: 0.9, armour: 0.5, type: 'phys', res: { venom: 40, frost: 20, fire: -30 }, weight: 1.2, pack: [2, 3], traits: ['swift'],
      desc: '' },
    { id: 'orchard_wasp', name: 'Wisdom wasp', tag: '', family: 'beast', biome: 26, hp: 1.2, dmg: 1.2, speed: 1.0, armour: 0.7, type: 'venom', res: { venom: 60, storm: -30 }, weight: 1.1, pack: [2, 4], traits: ['venomous'], trick: 'late',
      desc: '' },
    { id: 'orchard_ladder', name: 'Walking ladder', tag: '', family: 'construct', biome: 26, hp: 1.98, dmg: 1.54, speed: 0.55, armour: 1.4, type: 'phys', res: { venom: 70, fire: -35, frost: 20 }, weight: 0.9, pack: [1, 2], traits: ['stunning'], trick: 'up',
      desc: '' },
    { id: 'orchard_scarefolk', name: 'Scarefolk', tag: '', family: 'undead', biome: 26, hp: 1.74, dmg: 1.12, speed: 0.6, armour: 0.8, type: 'shadow', res: { shadow: 50, venom: 30, fire: -30 }, weight: 1, pack: [1, 2], traits: ['cursing'], trick: 'borrow',
      desc: '' },
    { id: 'orchard_familytree', name: 'The Family Tree', tag: 'boss', family: 'aberration', biome: 26, boss: true, hp: 1.59, dmg: 1.18, speed: 0.55, armour: 1.4, type: 'phys', res: { venom: 50, shadow: 30, fire: -25 }, weight: 1, pack: [1, 1], traits: ['thorned', 'summoner', 'stunning'],
      desc: '' },

    /* 27 The Drain */
    { id: 'drain_gloves', name: 'Pair of left gloves', tag: '', family: 'aberration', biome: 27, hp: 1.09, dmg: 1.52, speed: 0.9, armour: 0.5, type: 'phys', res: { frost: 40, storm: -30 }, weight: 1.2, pack: [2, 3], traits: ['stunning'],
      desc: '' },
    { id: 'drain_umbrella', name: 'Lost umbrella', tag: '', family: 'construct', biome: 27, hp: 0.96, dmg: 1.47, speed: 0.95, armour: 0.6, type: 'storm', res: { frost: 40, storm: 20, fire: -30 }, weight: 1.1, pack: [2, 3], traits: ['evasive'], trick: 'behind',
      desc: '' },
    { id: 'drain_plumber', name: 'Drowned plumber', tag: '', family: 'undead', biome: 27, hp: 1.69, dmg: 1.58, speed: 0.6, armour: 0.9, type: 'frost', res: { frost: 50, venom: 40, storm: -35 }, weight: 1, pack: [1, 2], traits: ['chilling', 'mending'],
      desc: '' },
    { id: 'drain_plug', name: 'Bath plug', tag: '', family: 'construct', biome: 27, hp: 1.89, dmg: 1.79, speed: 0.45, armour: 1.8, type: 'phys', res: { frost: 40, venom: 60, storm: 30, fire: -35 }, weight: 0.8, pack: [1, 2], traits: ['armoured', 'stunning'],
      desc: '' },
    { id: 'drain_blockage', name: 'The Blockage', tag: 'boss', family: 'aberration', biome: 27, boss: true, hp: 1.86, dmg: 1.46, speed: 0.55, armour: 1.3, type: 'venom', res: { venom: 60, frost: 40, fire: -30 }, weight: 1, pack: [1, 1], traits: ['draining', 'summoner', 'enraging'],
      desc: '' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  /* ---------- meetings ---------- */
  let biome = 26;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  meet('fruitpicker', 'fruitpicker', 'Skull picker', { light: [0.9, 2.6, 0.7, '#ffb486', 0.04] },
    'She checks if the skulls on a tree are ripe.', 1,
    pick('Pick one yourself', { odds: 52, help: ['wit', 30],
      win: ['', { heal: 22, xp: 5 }],
      lose: ['', { fight: { who: 'orchard_windfall', n: 3, name: 'Ripe windfall', hp: 0.7, pay: 1.4 } }] }),
    pick('Hold her ladder', { win: ['', { marrow: 3, xp: 3 }] }),
    pick('Buy a basket', { cost: { gold: 8 }, win: ['', { buff: ['Basket of skulls', 'skull', 5, [['maxHp', 'more', 8], ['critChance', 'add', 5]]] }] }));
  meet('crowparty', 'crowparty', 'Crows building a scarecrow', { light: [0.8, 2.6, 0.6, '#ffb486', 0.04] },
    'They are using human parts.', 1,
    pick('Help with the arms', { odds: 52, help: ['finesse', 30],
      win: ['', { gold: 10, xp: 4 }],
      lose: ['', { fight: { who: 'orchard_scarefolk', rank: 'elite', name: 'Finished scarecrow' } }] }),
    pick('Stand as a model', { win: ['', { heal: 11, xp: 2 }] }),
    pick('Give them gold', { cost: { gold: 5 }, win: ['', { buff: ['Crows’ favor', 'feather', 5, [['luck', 'add', 8], ['dodge', 'add', 5]]] }] }));
  meet('waspkeeper', 'waspkeeper', 'The waspkeeper', { light: [0.8, 2.4, 0.6, '#ffc060', 0.05] },
    '', 2,
    pick('Ask what wasps make', { odds: 50, help: ['luck', 30],
      win: ['', { gold: 10, marrow: 4 }],
      lose: ['', { fight: { who: 'orchard_wasp', n: 3, name: 'Angry wasp', hp: 0.7, pay: 1.4 } }] }),
    pick('Borrow the smoker', { cost: { gold: 6 }, win: ['', { buff: ['Borrowed smoker', 'flame', 4, [['dodge', 'add', 7], ['damageTaken', 'more', -5]]] }] }),
    pick('Stand still', { win: ['', { heal: 11, xp: 2 }] }));
  meet('handswing', 'handswing', 'A swing', { light: [0.9, 2.6, 0.7, '#ff9c8c', 0.03] },
    'Two severed hands hold the ropes.', 0,
    pick('Sit on it', { win: ['', { heal: 12, xp: 2 }] }),
    pick('Push it', { odds: 55, help: ['might', 28],
      win: ['', { gold: 11, gone: 1 }],
      lose: ['', { fight: { who: 'orchard_ladder', rank: 'elite', name: 'Attached ladder' } }] }),
    pick('Swing over the wall', { cost: { life: 9 }, win: ['', { skip: 1 }] }));

  biome = 27;
  meet('roundpiano', 'roundpiano', 'Floating pianist', { light: [0.8, 2.6, 0.7, '#62e8ff', 0.04] },
    'He takes requests.', 1,
    pick('Request a cheerful tune', { odds: 50, help: ['resolve', 30],
      win: ['', { heal: 24, buff: ['Waltz', 'speed', 3, [['attackSpeed', 'more', 8]]] }],
      lose: ['', { xp: 4, curse: ['Funeral march', 'tombstone', 2, [['attackSpeed', 'more', -8]]] }] }),
    pick('Turn his page', { win: ['', { xp: 3, marrow: 3 }] }),
    pick('Tip him', { cost: { gold: 6 }, win: ['', { buff: ['Marching music', 'star', 5, [['allDamage', 'more', 9], ['moveSpeed', 'inc', 15]]] }] }));
  meet('ringrat', 'ringrat', 'Rat with wedding rings', { light: [0.6, 2.4, 0.6, '#ffd27a', 0.03] },
    'It asks if you dropped or threw yours.', 1,
    pick('Say you dropped it', { odds: 50, help: ['luck', 30],
      win: ['', { gold: 9, marrow: 5 }],
      lose: ['', { fight: { who: 'drain_gloves', n: 2, name: 'Angry gloves', hp: 0.85, pay: 1.4 } }] }),
    pick('Say you threw it', { win: ['', { gold: 4, xp: 2 }] }),
    pick('Buy a ring', { cost: { gold: 9 }, win: ['', { buff: ['Wedding ring', 'ring', 5, [['maxHp', 'more', 8], ['resAll', 'add', 8]]] }] }));
  meet('stucktoe', 'stucktoe', 'Toe in a pipe', { light: [0.6, 2.2, 0.5, '#ffc0a8', 0.03] },
    'Its owner is stuck in the tap above.', 1,
    pick('Push it', { odds: 56, help: ['might', 28],
      win: ['', { gold: 10, xp: 3 }],
      lose: ['', { hurt: 13 }] }),
    pick('Tickle it', { win: ['', { heal: 13, xp: 2 }] }),
    pick('Trim the nail', { cost: { life: 5 }, win: ['', { buff: ['Toenail knife', 'claw', 5, [['critChance', 'add', 6], ['attackDamage', 'more', 7]]] }] }));
  meet('bigduck', 'bigduck', 'Giant rubber duck', { light: [0.9, 2.8, 0.8, '#ffe07a', 0.02] },
    '', 1,
    pick('Ride it', { odds: 50, help: ['finesse', 32],
      win: ['', { skip: 1, xp: 4 }],
      lose: ['', { hurt: 12 }] }),
    pick('Follow it', { win: ['', { gold: 4, xp: 2 }] }),
    pick('Squeeze it', { win: ['', { fight: { who: 'drain_umbrella', n: 3, name: 'Angry umbrella', hp: 0.7, pay: 1.8 } }] }));
})(typeof window !== 'undefined' ? window : globalThis);
