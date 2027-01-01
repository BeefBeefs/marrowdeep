/* Two more places in the hole. 20 The Sunken Observatory shares floors 41 to 50 with the court of teeth and the theatre,
   21 The Glasshouse shares floors 51 to 60 with the hollow's neighbours. A run's seed picks among everybody who names the same `band`.
   Who lives there, who is met there (words as in js/data/encounters.js). Art: js/gfx/areas-c.js and js/gfx/areas-c-sprites.js.
   Loads after js/data/biomes-more.js and js/data/encounters-more.js. */
(function (root) {
  'use strict';
  const MD = root.MD, B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {}, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[20] = { id: 'observatory', band: 4, name: 'The Sunken Dome', desc: '',
    wall: '#4a3c9a', floor: '#6a62a0', ceil: '#2a1c60', trim: '#c4c8dc', fog: '#0d0826', torch: '#e2d6ff', ambient: 0.32,
    propset: ['bigscope', 'armillary', 'starchart', 'fallenrock', 'moonlamp'], solid: ['bigscope', 'armillary', 'starchart', 'fallenrock', 'moonlamp'],
    music: { root: 44, scale: [0, 2, 4, 6, 7, 9, 11], tempo: 62, mood: 'faraway' },
    layouts: { hub: 2.6, spiral: 2, loop: 2, hall: 1.4, rooms: 1.2, cells: 0.3, maze: 0.4, cavern: 0, lair: 0.6 }, arenas: { rotunda: 3, cross: 1.4 }, air: { c: '#efe6ff', n: 40, s: 0.008, vy: -0.02, wob: 0.05, glow: 1.5 } };
  B[21] = { id: 'glasshouse', band: 5, name: 'The Glass House', desc: '',
    wall: '#58a83e', floor: '#c4683e', ceil: '#a8d8b0', trim: '#e6ece0', fog: '#3c7a48', torch: '#fffbe0', ambient: 0.36,
    propset: ['palmtub', 'lilypond', 'pottingbench', 'sunlamp', 'bigblooms'], solid: ['palmtub', 'lilypond', 'pottingbench', 'sunlamp', 'bigblooms'],
    music: { root: 45, scale: [0, 2, 4, 7, 9, 11, 14], tempo: 92, mood: 'humid' },
    layouts: { gallery: 2.4, hall: 2.2, hub: 1.6, twin: 1.4, rooms: 1.4, maze: 1, cells: 0.4, cavern: 0, lair: 0.6 }, arenas: { nave: 3, rotunda: 2, cross: 1 }, air: { c: '#fff4a8', n: 38, s: 0.01, vy: 0.03, wob: 0.3, glow: 1.2 } };

  const list = [
    /* 20 The Sunken Observatory: distant, showy, inclined to fall on people */
    { id: 'observatory_moth', name: 'Constellation moth', tag: '', family: 'beast', biome: 20, hp: 0.96, dmg: 0.91, speed: 0.95, armour: 0.3, type: 'phys', res: { fire: -35, shadow: 20 }, weight: 1.1, pack: [2, 3], traits: ['swift', 'evasive'],
      desc: '' },
    { id: 'observatory_assistant', name: 'Assistant astronomer', tag: '', family: 'heretic', biome: 20, hp: 1.42, dmg: 1.04, speed: 0.6, armour: 0.6, type: 'shadow', res: { shadow: 40, storm: 15, fire: -20 }, weight: 1.1, pack: [1, 3], traits: ['cursing'],
      desc: '' },
    { id: 'observatory_star', name: 'Fallen star', tag: '', family: 'demon', biome: 20, hp: 1.48, dmg: 1.0, speed: 0.6, armour: 1.0, type: 'fire', res: { fire: 60, frost: -30 }, weight: 1, pack: [1, 2], traits: ['burning', 'exploding'],
      desc: '' },
    { id: 'observatory_orrery', name: 'Runaway orrery', tag: '', family: 'construct', biome: 20, hp: 1.9, dmg: 1.14, speed: 0.45, armour: 1.6, type: 'phys', res: { venom: 80, frost: 20, storm: -30 }, weight: 0.8, pack: [1, 1], traits: ['armoured', 'stunning'],
      desc: '' },
    { id: 'observatory_answer', name: 'The Answer', tag: '', family: 'aberration', biome: 20, boss: true, hp: 1.56, dmg: 1.12, speed: 0.6, armour: 1.1, type: 'shadow', res: { shadow: 50, frost: 30, fire: -20 }, weight: 1, pack: [1, 1], traits: ['stunning', 'summoner'],
      desc: '' },

    /* 21 The Glasshouse: lush, prickly, overdue for a feed */
    { id: 'glasshouse_seeds', name: 'Packet of mixed seeds', tag: '', family: 'aberration', biome: 21, hp: 0.82, dmg: 0.91, speed: 0.95, armour: 0.3, type: 'phys', res: { fire: -35, venom: 30 }, weight: 1.1, pack: [2, 3], traits: ['swift', 'evasive'],
      desc: '' },
    { id: 'glasshouse_flytrap', name: 'Potted flytrap', tag: '', family: 'aberration', biome: 21, hp: 1.18, dmg: 1.08, speed: 0.55, armour: 0.6, type: 'phys', res: { venom: 40, fire: -30, frost: -10 }, weight: 1.1, pack: [1, 3], traits: ['draining'],
      desc: '' },
    { id: 'glasshouse_peacock', name: 'Topiary peacock', tag: '', family: 'construct', biome: 21, hp: 1.3, dmg: 0.99, speed: 0.55, armour: 0.9, type: 'phys', res: { venom: 60, storm: 20, fire: -45 }, weight: 0.9, pack: [1, 2], traits: ['thorned', 'cursing'],
      desc: '' },
    { id: 'glasshouse_gardener', name: 'Drowned under-gardener', tag: '', family: 'undead', biome: 21, hp: 1.3, dmg: 1.03, speed: 0.5, armour: 0.7, type: 'frost', res: { frost: 40, venom: 40, storm: -30 }, weight: 0.9, pack: [1, 2], traits: ['chilling', 'mending'],
      desc: '' },
    { id: 'glasshouse_marrow', name: 'The Prize Marrow', tag: '', family: 'aberration', biome: 21, boss: true, hp: 1.38, dmg: 1.23, speed: 0.55, armour: 1.1, type: 'phys', res: { venom: 50, frost: 15, fire: -25 }, weight: 1, pack: [1, 1], traits: ['stunning', 'summoner'],
      desc: '' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  let biome = 20;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  /* ==================== 20 The Sunken Observatory ==================== */
  meet('eyepiece', 'eyepiece', 'Giant telescope', { light: [0.9, 2.6, 0.7, '#d8c8ff', 0.03] },
    'An eye looks back through it.', 1,
    pick('Look through it', { odds: 52, help: ['wit', 32],
      win: ['', { map: 1, xp: 6 }],
      lose: ['', { curse: ['Observed', 'eye', 3, [['damageTaken', 'more', 9]]] }] }),
    pick('Polish the lens', { win: ['', { xp: 3, marrow: 3 }] }),
    pick('Look through the wrong end', { cost: { life: 9 }, win: ['', { buff: ['Wrong end', 'compass', 5, [['damageTaken', 'more', -9], ['critChance', 'add', 4]]] }] }));
  meet('starclerk', 'starclerk', 'Star seller', { light: [0.6, 2.4, 0.7, '#ffe6b0', 0.05] },
    'A clerk sells the right to name a star.', 1,
    pick('Buy and name a star', { cost: { gold: 9 }, win: ['', { buff: ['Named star', 'star', 'run', [['luck', 'add', 8], ['lightRadius', 'inc', 15]]] }] }),
    pick('Read his book', { win: ['', { xp: 3, marrow: 3 }] }),
    pick('Sell him a star', { odds: 48, help: ['luck', 30],
      win: ['', { gold: 17 }],
      lose: ['', { fight: { who: 'observatory_assistant', rank: 'elite', name: 'Lost property', pay: 1.2 } }] }),
    pick('Honor someone you buried', { need: { runs: 5 }, win: ['', { xp: 7, heal: 12 }] }));
  meet('horoscope', 'horoscope', 'Brass orrery', { light: [0.9, 2.6, 0.7, '#ffe0a0', 0.03] },
    'This machine tells your fortune.', 2,
    pick('Give your birth date', { odds: 54, help: ['luck', 30],
      win: ['', { gold: 14, xp: 3 }],
      lose: ['', { hurt: 13 }] }),
    pick('Give your death date', { need: { deaths: 3 }, win: ['', { buff: ['Star chart', 'star', 4, [['critChance', 'add', 6], ['critMulti', 'add', 20]]] }] }),
    pick('Ask your star sign', { win: ['', { heal: 9, xp: 3 }] }));
  meet('comedown', 'comedown', 'Fallen star', { light: [0.4, 2.8, 1, '#ffd070', 0.12] },
    'It offers you a wish.', 2,
    pick('Wish for money', { odds: 50, help: ['wit', 32],
      win: ['', { gold: 18 }],
      lose: ['', { fight: { who: 'observatory_star', rank: 'elite', name: 'A wish, refused' } }] }),
    pick('Wish it well', { cost: { life: 7 }, win: ['', { buff: ['Warm glow', 'star', 5, [['burnChance', 'add', 12], ['allDamage', 'more', 8]]] }] }),
    pick('Ask about earlier wishes', { win: ['', { xp: 3, marrow: 3 }] }));

  /* ==================== 21 The Glasshouse ==================== */
  biome = 21;
  meet('produceshow', 'produceshow', 'Produce show', { light: [0.8, 2.6, 0.7, '#fff6d0', 0.02] },
    'The judge needs one more entry.', 2,
    pick('Enter yourself', { odds: 48, help: ['vigor', 34],
      win: ['', { gold: 9, marrow: 8 }],
      lose: ['', { curse: ['For compost', 'leaf', 3, [['maxHp', 'more', -8]]] }] }),
    pick('Bribe the judge', { cost: { gold: 8 }, win: ['', { buff: ['First prize', 'star', 5, [['goldGain', 'inc', 18], ['marrowGain', 'inc', 18]]] }] }),
    pick('Praise the leeks', { win: ['', { heal: 14, xp: 2 }] }));
  meet('centuryplant', 'centuryplant', 'Century plant', {},
    'It blooms once every 100 years, and that’s tonight.', 1,
    pick('Wait for the bloom', { cost: { life: 13 }, win: ['', { buff: ['It lingers', 'leaf', 5, [['allDamage', 'more', 9], ['poisonChance', 'add', 12]]] }] }),
    pick('Rest in a chair', { win: ['', { heal: 13, xp: 2, learn: { rests: 1 } }] }),
    pick('Pry it open', { odds: 46, help: ['might', 34],
      win: ['', { gold: 9, loot: 'chest' }],
      lose: ['', { hurt: 9, curse: ['A whiff', 'vial', 3, [['healPower', 'more', -25]]] }] }));
  meet('lilyhat', 'lilyhat', 'Hat on the pond', { light: [0.4, 2.4, 0.5, '#bff0ff', 0.03] },
    'A drowned gardener is under it.', 0,
    pick('Avoid the lilies', { win: ['', { xp: 3, marrow: 3 }] }),
    pick('Pull him out', { odds: 50, help: ['might', 32],
      win: ['', { marrow: 12, gone: 1 }],
      lose: ['', { fight: { who: 'glasshouse_gardener', rank: 'elite', name: 'The hat' } }] }),
    pick('Drink pond water', { win: ['', { heal: 42, curse: ['Taking root', 'root', 3, [['moveSpeed', 'inc', -20], ['attackSpeed', 'more', -6]]] }] }));
  meet('grafting', 'grafting', 'Head gardener', { light: [0.8, 2.4, 0.6, '#fff6d0', 0.03] },
    'He grafts plants on to people.', 2,
    pick('Offer an arm', { cost: { life: 12 }, win: ['', { buff: ['Grafted', 'thorn', 'run', [['attackDamage', 'more', 5], ['spellDamage', 'more', 5], ['thornsPct', 'add', 10]]] }] }),
    pick('Swap your bad leg', { win: ['', { buff: ['Ash leg', 'boots', 5, [['moveSpeed', 'inc', 25], ['dodge', 'add', 5]]], curse: ['Pruned', 'leaf', 5, [['maxHp', 'more', -7]]] }] }),
    pick('Help him work', { win: ['', { heal: 9, xp: 3 }] }));
})(typeof window !== 'undefined' ? window : globalThis);
