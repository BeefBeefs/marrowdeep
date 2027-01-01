/* Two more places to die, in the bands of the first two: 16 The Pets' Corner (floors 1 to 10) and 17 The Abbot's Cellars (11 to 20).
   Biomes, locals and meetings together. `solid` is furniture that blocks the way (js/mapgen.js reads it), the words of a meeting are
   explained in js/data/encounters.js. Loads after biomes-more.js. Art: js/gfx/areas-a.js and areas-a-sprites.js. */
(function (root) {
  'use strict';
  const MD = root.MD; if (!MD.DATA.biomes && typeof require === 'function') { require('./biomes.js'); require('./enemies.js'); }
  const B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {}, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[16] = { id: 'petscorner', band: 0, name: 'The Pets’ Corner', desc: '',
    wall: '#a486c4', floor: '#4f8a4c', ceil: '#5a4480', trim: '#c8b0cc', fog: '#2a1838', torch: '#ec86b8', ambient: 0.33,
    propset: ['petstone', 'kennel', 'ballheap', 'fishbowl', 'pinklamp'], solid: ['petstone', 'kennel', 'ballheap', 'fishbowl', 'pinklamp'], music: { root: 48, scale: [0, 2, 4, 7, 9, 11], tempo: 84, mood: 'wistful' },
    layouts: { rooms: 2.4, loop: 2, maze: 1.6, hub: 1.2, twin: 0.8, cells: 0.4, hall: 0.6, cavern: 0, lair: 0.3 }, arenas: { den: 2, plain: 2, cross: 1 }, air: { c: '#e4b0ff', n: 34, s: 0.011, vy: -0.07, wob: 0.3, glow: 1 } };
  B[17] = { id: 'cellars', band: 1, name: 'The Abbot’s Cellars', desc: '',
    wall: '#7c2e62', floor: '#6a4a5c', ceil: '#3a1a34', trim: '#94487a', fog: '#200a24', torch: '#b4ee88', ambient: 0.28,
    propset: ['caskrack', 'bottlerack', 'winepress', 'demijohn', 'tasting'], solid: ['caskrack', 'bottlerack', 'winepress', 'demijohn', 'tasting'], music: { root: 38, scale: [0, 2, 3, 5, 7, 9, 10], tempo: 76, mood: 'swaying' },
    layouts: { gallery: 2.4, hall: 2.2, twin: 1.6, spiral: 1.4, hub: 1, rooms: 1, cavern: 0, lair: 0.3, cells: 0.4, maze: 0.8 }, arenas: { nave: 3, pillars: 2, cross: 1 }, air: { c: '#d8ff9a', n: 24, s: 0.008, vy: 0.03, wob: 0.34, glow: 1.1 } };

  /* ---------- the locals. hp * dmg * speed / 0.6 is about 1 for an ordinary one, a little less on the first ten floors ---------- */
  const list = [
    /* 16 The Pets' Corner: small, keen, forgiving up to a point */
    { id: 'petscorner_terrier', name: 'Good boy', tag: '', family: 'undead', biome: 16, hp: 1.05, dmg: 0.63, speed: 0.8, armour: 0.3, type: 'phys', res: { fire: -15, venom: 20 }, weight: 1.2, pack: [1, 2], traits: ['swift'],
      desc: '' },
    { id: 'petscorner_budgie', name: 'Talking budgerigar', tag: '', family: 'beast', biome: 16, hp: 0.68, dmg: 0.63, speed: 0.9, armour: 0.2, type: 'phys', res: { storm: -20, frost: -10 }, weight: 0.9, pack: [1, 2], traits: ['evasive'],
      desc: '' },
    { id: 'petscorner_tortoise', name: 'Elderly tortoise', tag: '', family: 'beast', biome: 16, hp: 1.48, dmg: 0.92, speed: 0.4, armour: 1.2, type: 'phys', res: { frost: -20, venom: 20 }, weight: 0.8, pack: [1, 1], traits: ['armoured'],
      desc: '' },
    { id: 'petscorner_hamster', name: 'Replacement hamster', tag: '', family: 'undead', biome: 16, hp: 0.74, dmg: 0.52, speed: 1.0, armour: 0.4, type: 'phys', res: { fire: -15 }, weight: 1.3, pack: [1, 2], traits: ['swift'],
      desc: '' },
    { id: 'petscorner_duchess', name: 'The Duchess', tag: 'boss', family: 'beast', biome: 16, boss: true, hp: 1.04, dmg: 1.0, speed: 0.6, armour: 0.7, type: 'phys', res: { shadow: 30, frost: -15 }, weight: 1, pack: [1, 1], traits: ['swift', 'enraging'],
      desc: '' },

    /* 17 The Abbot's Cellars: large, unsteady, sentimental */
    { id: 'cellars_friar', name: 'Merry friar', tag: '', family: 'heretic', biome: 17, hp: 1.32, dmg: 1.24, speed: 0.55, armour: 0.5, type: 'phys', res: { fire: -25, venom: 25 }, weight: 1.2, pack: [1, 3], traits: ['stunning'],
      desc: '' },
    { id: 'cellars_cask', name: 'Thirsty cask', tag: '', family: 'construct', biome: 17, hp: 1.68, dmg: 1.3, speed: 0.42, armour: 1.2, type: 'phys', res: { fire: -25, venom: 60, frost: 15 }, weight: 0.8, pack: [1, 2], traits: ['draining'],
      desc: '' },
    { id: 'cellars_grapes', name: 'Bunch of sour grapes', tag: '', family: 'aberration', biome: 17, hp: 0.96, dmg: 0.95, speed: 0.75, armour: 0.2, type: 'venom', res: { venom: 50, fire: -20, frost: -15 }, weight: 1.1, pack: [1, 2], traits: ['splitting'],
      desc: '' },
    { id: 'cellars_spirit', name: 'Vintage spirit', tag: '', family: 'undead', biome: 17, hp: 1.02, dmg: 1.3, speed: 0.6, armour: 0.2, type: 'frost', res: { frost: 40, shadow: 25, storm: -25 }, weight: 0.9, pack: [1, 2], traits: ['phasing', 'chilling'],
      desc: '' },
    { id: 'cellars_abbot', name: 'The Abbot', tag: '', family: 'undead', biome: 17, boss: true, hp: 1.12, dmg: 1.18, speed: 0.5, armour: 0.9, type: 'phys', res: { venom: 50, fire: -25 }, weight: 1, pack: [1, 1], traits: ['stunning', 'summoner'],
      desc: '' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  /* ---------- meetings ---------- */
  let biome = 16;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  meet('shoebox', 'shoebox', 'Pet funeral', { light: [0.7, 2.4, 0.6, '#ff9ccc', 0.05] },
    'Two dead children bury their pet in a shoebox.', 0,
    pick('Say a few words', { win: ['', { xp: 3, marrow: 3 }] }),
    pick('Check the pet', { odds: 55, help: ['luck', 28],
      win: ['', { gold: 9, heal: 10 }],
      lose: ['', { fight: { who: 'petscorner_hamster', n: 3, name: 'Previous hamster', hp: 0.7, pay: 1.3 } }] }),
    pick('Tell a kind lie', { win: ['', { buff: ['White lie', 'paw', 3, [['luck', 'add', 8], ['allDamage', 'more', 6]]] }] }));
  meet('fetch', 'fetch', 'A dog with a ball', { light: [0.6, 2.4, 0.6, '#ff9ccc', 0.05] },
    '', 0,
    pick('Throw it', { win: ['', { gold: 4, marrow: 2 }] }),
    pick('Pretend to throw it', { odds: 46, help: ['finesse', 34],
      win: ['', { loot: 'cache', marrow: 4, gone: 1 }],
      lose: ['', { fight: { who: 'petscorner_terrier', rank: 'elite', name: 'A dog who knows' } }] }),
    pick('Throw it downstairs', { cost: { life: 8 }, win: ['', { skip: 1 }] }));
  meet('birdcage', 'birdcage', 'Covered birdcage', { light: [0.8, 2.2, 0.5, '#ffd0a0', 0.05] },
    'A talking bird sits inside.', 1,
    pick('Ask what it saw', { odds: 50, help: ['wit', 32],
      win: ['', { marrow: 5, gold: 8 }],
      lose: ['', { fight: { who: 'petscorner_budgie', n: 3, name: 'Another witness', hp: 0.7, pay: 1.3 } }] }),
    pick('Straighten the cloth', { win: ['', { gold: 3, xp: 3 }] }),
    pick('Buy the bird', { cost: { gold: 4 }, win: ['', { buff: ['Talking bird', 'feather', 4, [['critChance', 'add', 6], ['allDamage', 'more', 7]]] }] }));
  meet('tins', 'tins', 'Old woman with tins', { light: [0.7, 2.6, 0.7, '#ffb0b0', 0.06] },
    'She feeds dead pets.', 1,
    pick('Let her call the pets', { odds: 52, help: ['luck', 30],
      win: ['', { heal: 45, xp: 3 }],
      lose: ['', { fight: { who: ['petscorner_hamster', 'petscorner_terrier'], n: 2, name: 'Somebody hungry', hp: 0.8, pay: 1.6 } }] }),
    pick('Help feed them', { win: ['', { heal: 11, xp: 2 }] }),
    pick('Buy a tin', { cost: { gold: 5 }, win: ['', { buff: ['Glossy coat', 'paw', 5, [['maxHp', 'more', 8], ['moveSpeed', 'inc', 15]]] }] }));

  biome = 17;
  meet('tasting', 'tasting3', 'Wine tasting', { light: [0.8, 2.4, 0.6, '#8cf06a', 0.05] },
    'A monk poured three cups of wine.', 1,
    pick('Take the left cup', { odds: 42, help: ['luck', 34],
      win: ['', { heal: 25, buff: ['Good wine', 'flask', 5, [['allDamage', 'more', 10], ['maxHp', 'more', 6]]] }],
      lose: ['', { hurt: 9, xp: 3 }] }),
    pick('Decline the wine', { win: ['', { heal: 11, xp: 2 }] }),
    pick('Drink all 3', { cost: { life: 10 }, win: ['', { map: 1, xp: 8 }] }));
  meet('lent', 'lent', 'Voice in a cask', {},
    'A man inside asks if Lent is over.', 1,
    pick('Say it is over', { odds: 50, help: ['wit', 32],
      win: ['', { gold: 9, marrow: 6, gone: 1 }],
      lose: ['', { fight: { who: 'cellars_friar', n: 2, name: 'Pink friar', hp: 0.8, pay: 1.5 } }] }),
    pick('Say it just began', { win: ['', { marrow: 3, xp: 3 }] }),
    pick('Drink with him', { win: ['', { heal: 22, gold: 7, curse: ['Tipsy', 'flask', 2, [['moveSpeed', 'inc', -15], ['critChance', 'add', -3]]] }] }));
  meet('angelshare', 'angelshare', 'Sleeping angel', { light: [0.9, 2.6, 0.7, '#fff0b0', 0.05] },
    'It is drinking from a wine cask.', 1,
    pick('Wake it up', { odds: 48, help: ['resolve', 34],
      win: ['', { ward: 22, xp: 5, marrow: 4 }],
      lose: ['', { hurt: 13 }] }),
    pick('Turn off the tap', { win: ['', { gold: 4, xp: 3 }] }),
    pick('Pay its tithe', { cost: { gold: 8 }, win: ['', { buff: ['Angel’s favor', 'wing', 5, [['dodge', 'add', 6], ['resAll', 'add', 8], ['luck', 'add', 6]]] }] }));
  meet('treading', 'treading', 'Grape vat', {},
    'Bodiless feet are treading grapes.', 2,
    pick('Join in', { cost: { life: 9 }, win: ['', { buff: ['In step', 'boots', 5, [['attackSpeed', 'more', 9], ['moveSpeed', 'inc', 15]]] }] }),
    pick('Search the bottom', { odds: 52, help: ['finesse', 32],
      win: ['', { gold: 12, marrow: 4 }],
      lose: ['', { hurt: 12, xp: 2 }] }),
    pick('Clap along', { win: ['', { gold: 3, xp: 3 }] }));
})(typeof window !== 'undefined' ? window : globalThis);
