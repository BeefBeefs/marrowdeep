/* Two of the deep places, below floor 100 (js/endgame.js picks them by `deep`, the bands of ten floors they may be found in, the first one first):
   24 The Undersides and 25 The Waiting List, both from floor 101 on. Every band of ten has two or three candidates, and never the same one twice running.
   Biomes, locals and meetings together, as in areas-a.js. Loads after biomes-more.js. Art: js/gfx/areas-e.js and areas-e-sprites.js. */
(function (root) {
  'use strict';
  const MD = root.MD; if (!MD.DATA.biomes && typeof require === 'function') { require('./biomes.js'); require('./enemies.js'); }
  const B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {}, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[24] = { id: 'undersides', deep: [10, 11, 13, 14, 15, 17, 18], name: 'The Underside', desc: '',
    wall: '#6e1c30', floor: '#a8b088', ceil: '#4a1424', trim: '#c8d09c', fog: '#1a040c', torch: '#e2f4a0', ambient: 0.3,
    propset: ['danglers', 'grubjar', 'limetub', 'wrongstone', 'boxprop'], solid: ['danglers', 'grubjar', 'limetub', 'wrongstone', 'boxprop'], music: { root: 33, scale: [0, 1, 3, 5, 6, 8, 10], tempo: 50, mood: 'muffled' },
    layouts: { cavern: 2.4, ravine: 2.2, comb: 1.8, maze: 1.6, lair: 1.2, rooms: 0.8, hall: 0.4, cells: 0.4, twin: 0.4 }, arenas: { den: 3, pillars: 2, rotunda: 1 }, air: { c: '#e8f4b0', n: 30, s: 0.009, vy: -0.09, wob: 0.06, glow: 0.9 } };
  B[25] = { id: 'waitinglist', deep: [10, 11, 12, 14, 15, 16, 18, 19], name: 'The Waiting List', desc: '',
    wall: '#4c6a96', floor: '#5c7090', ceil: '#a8c4dc', trim: '#d4dce4', fog: '#16243c', torch: '#e4f0ff', ambient: 0.34,
    propset: ['hangblock', 'halfstone', 'sparefaces', 'takeaticket', 'waxstove'], solid: ['hangblock', 'halfstone', 'sparefaces', 'takeaticket', 'waxstove'], music: { root: 40, scale: [0, 2, 3, 5, 7, 8, 11], tempo: 63, mood: 'patient' },
    layouts: { gallery: 2.6, hall: 2.4, cloister: 2, street: 1.6, loop: 1.2, twin: 1.2, hub: 1, cavern: 0, lair: 0.2, maze: 0.8, ravine: 0.2 }, arenas: { nave: 3, cross: 2, pillars: 1 }, air: { c: '#f4faff', n: 38, s: 0.008, vy: -0.05, wob: 0.09, glow: 0.8 } };

  /* ---------- the locals. Deep floors are measured as if they were floors 71 to 80 ---------- */
  const list = [
    /* 24 The Undersides */
    { id: 'undersides_feet', name: 'Pair of feet', tag: '', family: 'undead', biome: 24, hp: 1.38, dmg: 1.52, speed: 0.7, armour: 1.3, type: 'phys', res: { venom: 40, shadow: 30, fire: -30 }, weight: 1.2, pack: [1, 3], traits: ['stunning'],
      desc: '' },
    { id: 'undersides_taproot', name: 'Taproot', tag: '', family: 'aberration', biome: 24, hp: 1.33, dmg: 1.56, speed: 0.65, armour: 0.7, type: 'venom', res: { venom: 60, frost: 20, fire: -40 }, weight: 1, pack: [1, 3], traits: ['draining'], trick: 'share',
      desc: '' },
    { id: 'undersides_mole', name: 'Night-shift mole', tag: '', family: 'beast', biome: 24, hp: 1.1, dmg: 1.62, speed: 0.8, armour: 0.9, type: 'shadow', res: { shadow: 60, storm: -30 }, weight: 1.1, pack: [1, 3], traits: ['swift'], trick: 'hide',
      desc: '' },
    { id: 'undersides_worm', name: 'Worm in a shroud', tag: '', family: 'beast', biome: 24, hp: 1.42, dmg: 1.48, speed: 0.6, armour: 0.4, type: 'phys', res: { venom: 40, frost: -20, storm: -20 }, weight: 0.9, pack: [1, 2], traits: ['splitting'],
      desc: '' },
    { id: 'undersides_bearer', name: 'The Underbearer', tag: 'boss', family: 'demon', biome: 24, boss: true, hp: 1.62, dmg: 1.73, speed: 0.55, armour: 1.6, type: 'phys', res: { shadow: 40, venom: 40, fire: -20 }, weight: 1, pack: [1, 1], traits: ['stunning', 'enraging'],
      desc: '' },

    /* 25 The Waiting List */
    { id: 'waitinglist_angel', name: 'Unfinished angel', tag: '', family: 'construct', biome: 25, hp: 1.9, dmg: 1.6, speed: 0.5, armour: 1.8, type: 'phys', res: { venom: 80, fire: 20, storm: -30 }, weight: 0.9, pack: [1, 2], traits: ['armoured', 'guarding'],
      desc: '' },
    { id: 'waitinglist_mason', name: 'Letter cutter', tag: '', family: 'undead', biome: 25, hp: 1.36, dmg: 1.64, speed: 0.8, armour: 0.9, type: 'phys', res: { frost: 30, venom: 20, fire: -20 }, weight: 1.2, pack: [1, 3], traits: ['armoured'], trick: 'count',
      desc: '' },
    { id: 'waitinglist_ticket', name: 'Ticket holder', tag: '', family: 'undead', biome: 25, hp: 1.34, dmg: 1.62, speed: 0.75, armour: 0.5, type: 'shadow', res: { shadow: 40, frost: 30, storm: -25 }, weight: 1.1, pack: [1, 3], traits: ['swift'], trick: 'swap',
      desc: '' },
    { id: 'waitinglist_bust', name: 'Disputed likeness', tag: '', family: 'construct', biome: 25, hp: 1.52, dmg: 1.47, speed: 0.65, armour: 1.3, type: 'phys', res: { venom: 80, frost: 20, storm: -30 }, weight: 1, pack: [1, 2], traits: ['cursing'],
      desc: '' },
    { id: 'waitinglist_registrar', name: 'The Registrar', tag: 'boss', family: 'heretic', biome: 25, boss: true, hp: 1.78, dmg: 1.78, speed: 0.6, armour: 1.3, type: 'fire', res: { fire: 60, shadow: 30, frost: -30 }, weight: 1, pack: [1, 1], traits: ['cursing', 'burning'],
      desc: '' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  let biome = 24;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  /* ==================== 24 The Undersides ==================== */
  meet('lowering', 'lowering', 'Coffin on ropes', { light: [0.8, 2.8, 0.9, '#fff4c8', 0.02] },
    'Mourners lower it through the ceiling.', 0,
    pick('Set it down gently', { win: ['', { xp: 3, marrow: 3 }] }),
    pick('Push it back up', { odds: 48, help: ['might', 34],
      win: ['', { gold: 16, xp: 3 }],
      lose: ['', { hurt: 13 }] }),
    pick('Tug the rope', { cost: { life: 8 }, win: ['', { buff: ['Fresh air', 'lantern', 5, [['maxHp', 'more', 9], ['lightRadius', 'inc', 20]]] }] }));
  meet('moleagent', 'moleagent', 'Mole estate agent', { light: [0.6, 2.4, 0.6, '#e2f4a0', 0.04] },
    '', 1,
    pick('Pay a deposit', { cost: { gold: 9 }, win: ['', { buff: ['New home', 'key', 5, [['maxHp', 'more', 9], ['restHeal', 'inc', 40]]] }] }),
    pick('Ask about the last owner', { win: ['', { marrow: 3, xp: 3 }] }),
    pick('Complain about the damp', { odds: 50, help: ['wit', 32],
      win: ['', { gold: 15 }],
      lose: ['', { fight: { who: 'undersides_mole', n: 2, name: 'Angry mole', hp: 0.8, pay: 1.4 } }] }));
  meet('bellpull', 'bellpull', 'Buried man', { light: [0.7, 2.4, 0.5, '#e2f4a0', 0.04] },
    'He pulls a string to a bell on the surface.', 0,
    pick('Pull for him', { win: ['', { heal: 12, xp: 2, learn: { rests: 1 } }] }),
    pick('Pull hard', { odds: 50, help: ['might', 34],
      win: ['', { marrow: 13, gone: 1 }],
      lose: ['', { fight: { who: 'undersides_feet', rank: 'elite', name: 'Angry neighbor' } }] }),
    pick('Admit you buried him', { need: { runs: 5 }, win: ['', { hurt: 6, xp: 14 }] }));
  meet('wormdinner', 'wormdinner', 'Worms at dinner', { light: [0.8, 2.4, 0.6, '#ffe0a0', 0.05] },
    'These three worms are very hungry.', 2,
    pick('Let them bite', { cost: { life: 12 }, win: ['', { buff: ['Trimmed', 'slash', 'run', [['attackSpeed', 'more', 5], ['dodge', 'add', 4]]] }] }),
    pick('Offer your boots', { odds: 52, help: ['wit', 30],
      win: ['', { gold: 8, marrow: 7 }],
      lose: ['', { fight: { who: 'undersides_worm', rank: 'elite', name: 'Hungry worm' } }] }),
    pick('Say grace', { win: ['', { heal: 14, xp: 2 }] }));

  /* ==================== 25 The Waiting List ==================== */
  biome = 25;
  meet('yourstone', 'yourstone', 'Your headstone', { light: [0.8, 2.6, 0.7, '#ffb0a0', 0.04] },
    'A mason is about to add your date of death.', 1,
    pick('Ask for a later date', { odds: 50, help: ['luck', 32],
      win: ['', { heal: 30, buff: ['Extra time', 'hourglass', 5, [['maxHp', 'more', 11]]] }],
      lose: ['', { curse: ['Early date', 'tombstone', 3, [['damageTaken', 'more', 10]]] }] }),
    pick('Check the spelling', { win: ['', { xp: 3, marrow: 3 }] }),
    pick('Order a bigger stone', { cost: { gold: 12 }, win: ['', { buff: ['Bigger stone', 'angel', 'run', [['allDamage', 'more', 5], ['maxHp', 'more', 4]]] }] }),
    pick('Show your other stones', { need: { deaths: 3 }, win: ['', { gold: 13 }] }));
  meet('nowserving', 'nowserving', 'Waiting room', { light: [0.7, 2.4, 0.5, '#ff8a70', 0.03] },
    'Three undead are waiting with their tickets.', 0,
    pick('Take a ticket', { win: ['', { xp: 3, heal: 9 }] }),
    pick('Swap with the sleeper', { odds: 50, help: ['finesse', 34],
      win: ['', { gold: 10, loot: 'cache' }],
      lose: ['', { fight: { who: 'waitinglist_ticket', n: 2, name: 'Old lady', hp: 0.85, pay: 1.4 } }] }),
    pick('Sell your ticket', { cost: { life: 9 }, win: ['', { gold: 15 }] }));
  meet('fathead', 'fathead', 'Widow at a headstone', {},
    'It says “fathead” instead of “father”.', 1,
    pick('Fix it with your spade', { odds: 48, help: ['finesse', 34],
      win: ['', { gold: 13, xp: 4 }],
      lose: ['', { hurt: 11 }] }),
    pick('Ask about her husband', { win: ['', { heal: 13, xp: 2 }] }),
    pick('Buy the stone', { cost: { gold: 8 }, win: ['', { buff: ['Stone on your back', 'tombstone', 5, [['armour', 'inc', 20], ['dodge', 'add', 5]]] }] }));
  meet('lifemodel', 'lifemodel', 'Mason carving an angel', { light: [0.8, 2.6, 0.6, '#e4f0ff', 0.02] },
    'He needs a model for the knees.', 0,
    pick('Show your knees', { win: ['', { gold: 3, xp: 3 }] }),
    pick('Pose for the angel', { cost: { life: 11 }, win: ['', { buff: ['Holding the pose', 'wing', 5, [['armour', 'inc', 18], ['block', 'add', 6], ['maxHp', 'more', 6]]] }] }),
    pick('Carve it yourself', { odds: 46, help: ['finesse', 36],
      win: ['', { marrow: 9, gold: 6 }],
      lose: ['', { fight: { who: 'waitinglist_angel', rank: 'elite', name: 'Damaged angel' } }] }));
})(typeof window !== 'undefined' ? window : globalThis);
