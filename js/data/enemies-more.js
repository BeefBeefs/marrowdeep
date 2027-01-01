/* More residents: four or so per biome and a second boss for each of the first eight. Same shape and same rule of thumb as
   enemies.js (hp * dmg * speed / 0.6 is about 1 for an ordinary enemy). Loads right after it.
   Seven traits here are new: rallying, mending, guarding, thieving, snuffing, avenging, ramping. tools/monsters-patch.js holds the
   sim code for them; until that is in, they do nothing and the enemy's other trait carries it. */
(function (root) {
  'use strict';
  const MD = root.MD, E = MD.DATA.enemies = MD.DATA.enemies || {};
  const list = [
    /* ---------- 0 Potter's Field: still slow, still plain ---------- */
    { id: 'gravecrow', name: 'Mourning crow', tag: '', family: 'beast', biome: 0, hp: 0.55, dmg: 0.8, speed: 0.95, armour: 0.1, type: 'phys', res: { frost: -15 }, weight: 1.1, pack: [1, 2], traits: [],
      desc: '' },
    { id: 'coffincrab', name: 'Coffin crab', tag: '', family: 'beast', biome: 0, hp: 1.1, dmg: 0.9, speed: 0.5, armour: 0.9, type: 'phys', res: { frost: 15, storm: -20 }, weight: 0.8, pack: [1, 1], traits: ['armoured'],
      desc: '' },
    { id: 'corpselight', name: 'Corpse candle', tag: '', family: 'undead', biome: 0, hp: 0.7, dmg: 0.9, speed: 0.6, armour: 0.2, type: 'fire', res: { fire: 50, frost: -30, venom: 40 }, weight: 0.8, pack: [1, 2], traits: ['burning'],
      desc: '' },
    { id: 'mourner', name: 'Professional mourner', tag: '', family: 'heretic', biome: 0, hp: 1.05, dmg: 1.0, speed: 0.5, armour: 0.3, type: 'phys', res: { shadow: 15, fire: -15 }, weight: 0.7, pack: [1, 2], traits: ['cursing'],
      desc: '' },
    { id: 'hearse', name: 'The Hearse', tag: 'boss', family: 'construct', biome: 0, boss: true, hp: 1.05, dmg: 1.1, speed: 0.45, armour: 1.1, type: 'phys', res: { venom: 60, fire: -20 }, weight: 1, pack: [1, 1], traits: ['enraging'],
      desc: '' },

    /* ---------- 1 Root Cellar: preserves, vegetables, a landlord ---------- */
    { id: 'preserve', name: 'Bad preserve', tag: '', family: 'aberration', biome: 1, hp: 0.55, dmg: 1.05, speed: 0.6, armour: 0.3, type: 'venom', res: { venom: 60, frost: -25 }, weight: 1.0, pack: [2, 3], traits: ['exploding'],
      desc: '' },
    { id: 'blindmole', name: 'Blind mole', tag: '', family: 'beast', biome: 1, hp: 0.8, dmg: 1.2, speed: 0.55, armour: 0.5, type: 'phys', res: { shadow: 30, storm: -20 }, weight: 0.9, pack: [1, 2], traits: ['phasing'],
      desc: '' },
    { id: 'turnipknight', name: 'Turnip knight', tag: '', family: 'aberration', biome: 1, hp: 1.6, dmg: 0.95, speed: 0.4, armour: 1.4, type: 'phys', res: { venom: 30, fire: -25 }, weight: 0.8, pack: [1, 2], traits: ['armoured', 'guarding'],
      desc: '' },
    { id: 'larderpede', name: 'Larder centipede', tag: '', family: 'beast', biome: 1, hp: 0.5, dmg: 0.6, speed: 1.05, armour: 0.4, type: 'venom', res: { venom: 50, frost: -20 }, weight: 1.1, pack: [2, 4], traits: ['venomous', 'swift'],
      desc: '' },
    { id: 'cellarman', name: 'The Cellarman', tag: 'boss', family: 'heretic', biome: 1, boss: true, hp: 1.2, dmg: 1.05, speed: 0.5, armour: 0.9, type: 'phys', res: { venom: 40, fire: -25 }, weight: 1, pack: [1, 1], traits: ['draining', 'stunning'],
      desc: '' },

    /* ---------- 2 Drowned Cisterns: the wet, and those who dress for it ---------- */
    { id: 'brassdiver', name: 'Brass diver', tag: '', family: 'construct', biome: 2, hp: 1.6, dmg: 1.35, speed: 0.4, armour: 1.6, type: 'phys', res: { frost: 30, venom: 50, storm: -35 }, weight: 0.8, pack: [1, 2], traits: ['armoured'],
      desc: '' },
    { id: 'angler', name: 'Lantern angler', tag: '', family: 'beast', biome: 2, hp: 0.65, dmg: 1.7, speed: 0.55, armour: 0.3, type: 'phys', res: { frost: 30, storm: -20 }, weight: 0.9, pack: [1, 2], traits: ['stunning'],
      desc: '' },
    { id: 'belljelly', name: 'Bell jelly', tag: '', family: 'aberration', biome: 2, hp: 0.75, dmg: 0.9, speed: 0.7, armour: 0.1, type: 'storm', res: { storm: 60, phys: 10, fire: -25 }, weight: 1.0, pack: [2, 4], traits: ['thorned'],
      desc: '' },
    { id: 'leechdoctor', name: 'Leech doctor', tag: '', family: 'heretic', biome: 2, hp: 0.95, dmg: 1.1, speed: 0.5, armour: 0.4, type: 'venom', res: { venom: 50, fire: -20 }, weight: 0.7, pack: [1, 2], traits: ['cursing', 'mending'],
      desc: '' },
    { id: 'admiral', name: 'The Admiral', tag: 'boss', family: 'undead', biome: 2, boss: true, hp: 1.2, dmg: 1.1, speed: 0.5, armour: 1.2, type: 'phys', res: { frost: 40, venom: 40, storm: -25 }, weight: 1, pack: [1, 1], traits: ['summoner', 'stunning'],
      desc: '' },

    /* ---------- 3 The Kilns: crockery, glass and the help ---------- */
    { id: 'teapot', name: 'Good teapot', tag: '', family: 'construct', biome: 3, hp: 0.6, dmg: 0.95, speed: 0.8, armour: 0.6, type: 'fire', res: { fire: 60, venom: 50, frost: -35 }, weight: 1.1, pack: [2, 3], traits: ['exploding'],
      desc: '' },
    { id: 'salamander', name: 'Kiln salamander', tag: '', family: 'beast', biome: 3, hp: 0.85, dmg: 1.0, speed: 0.85, armour: 0.5, type: 'fire', res: { fire: 80, frost: -35 }, weight: 1.0, pack: [1, 3], traits: ['burning', 'evasive'],
      desc: '' },
    { id: 'stoker', name: 'Stoker', tag: '', family: 'undead', biome: 3, hp: 1.45, dmg: 1.35, speed: 0.45, armour: 0.8, type: 'phys', res: { fire: 40, venom: 40, frost: -20 }, weight: 0.9, pack: [1, 2], traits: ['enraging'],
      desc: '' },
    { id: 'glasswidow', name: 'Glass widow', tag: '', family: 'construct', biome: 3, hp: 0.6, dmg: 1.5, speed: 0.65, armour: 0.2, type: 'phys', res: { fire: 40, venom: 70, storm: 20, frost: -40 }, weight: 0.8, pack: [1, 2], traits: ['thorned'],
      desc: '' },
    { id: 'pilotlight', name: 'The Pilot Light', tag: 'boss', family: 'beast', biome: 3, boss: true, hp: 1.25, dmg: 1.1, speed: 0.6, armour: 1.2, type: 'fire', res: { fire: 80, frost: -30 }, weight: 1, pack: [1, 1], traits: ['burning', 'enraging'],
      desc: '' },

    /* ---------- 4 Rimevault: the household, preserved ---------- */
    { id: 'lastwaltz', name: 'The last waltz', tag: '', family: 'undead', biome: 4, hp: 1.15, dmg: 1.0, speed: 0.75, armour: 0.5, type: 'phys', res: { frost: 50, venom: 40, fire: -30 }, weight: 0.9, pack: [1, 2], traits: ['swift', 'ramping'],
      desc: '' },
    { id: 'mammoth', name: 'Small mammoth', tag: '', family: 'beast', biome: 4, hp: 2.0, dmg: 1.8, speed: 0.35, armour: 1.0, type: 'phys', res: { frost: 60, fire: -30 }, weight: 0.8, pack: [1, 1], traits: ['enraging'],
      desc: '' },
    { id: 'underbutler', name: 'Under-butler', tag: '', family: 'beast', biome: 4, hp: 0.6, dmg: 0.95, speed: 0.8, armour: 0.4, type: 'phys', res: { frost: 60, fire: -20, storm: -10 }, weight: 1.1, pack: [3, 4], traits: ['swift', 'avenging'],
      desc: '' },
    { id: 'chandelier', name: 'Fallen chandelier', tag: '', family: 'construct', biome: 4, hp: 1.05, dmg: 1.35, speed: 0.55, armour: 0.9, type: 'shadow', res: { frost: 50, venom: 70, storm: -25 }, weight: 0.8, pack: [1, 2], traits: ['thorned', 'snuffing'],
      desc: '' },
    { id: 'huntsman', name: 'The Royal Huntsman', tag: 'boss', family: 'undead', biome: 4, boss: true, hp: 1.15, dmg: 1.15, speed: 0.65, armour: 1.0, type: 'phys', res: { frost: 60, venom: 40, fire: -25 }, weight: 1, pack: [1, 1], traits: ['swift', 'summoner'],
      desc: '' },

    /* ---------- 5 Gilded Reliquary: things that were blessed once and got ideas ---------- */
    { id: 'hymnal', name: 'Biting hymnal', tag: '', family: 'construct', biome: 5, hp: 0.6, dmg: 1.1, speed: 0.95, armour: 0.3, type: 'phys', res: { storm: 30, venom: 60, fire: -35 }, weight: 1.1, pack: [2, 4], traits: ['evasive'],
      desc: '' },
    { id: 'penitent', name: 'Overdue penitent', tag: '', family: 'heretic', biome: 5, hp: 1.35, dmg: 1.25, speed: 0.55, armour: 0.7, type: 'phys', res: { shadow: 20, storm: -15 }, weight: 0.9, pack: [1, 2], traits: ['enraging', 'thorned'],
      desc: '' },
    { id: 'pipeorgan', name: 'Loose organ', tag: '', family: 'construct', biome: 5, hp: 1.9, dmg: 1.35, speed: 0.4, armour: 1.5, type: 'storm', res: { storm: 50, venom: 70, frost: -20 }, weight: 0.7, pack: [1, 2], traits: ['stunning', 'rallying'],
      desc: '' },
    { id: 'cherub', name: 'Plaster cherub', tag: '', family: 'construct', biome: 5, hp: 0.6, dmg: 1.5, speed: 0.75, armour: 0.3, type: 'phys', res: { storm: 30, venom: 50, frost: -20 }, weight: 1.0, pack: [1, 3], traits: ['swift', 'cursing'],
      desc: '' },
    { id: 'saintseveral', name: 'Saint Several', tag: 'boss', family: 'heretic', biome: 5, boss: true, hp: 1.3, dmg: 1.15, speed: 0.65, armour: 1.1, type: 'storm', res: { storm: 50, fire: 20, shadow: -25 }, weight: 1, pack: [1, 1], traits: ['draining', 'thorned'],
      desc: '' },

    /* ---------- 6 Weeping Hollow: you are inside, and it has noticed ---------- */
    { id: 'loosenerve', name: 'Loose nerve', tag: '', family: 'aberration', biome: 6, hp: 0.8, dmg: 1.25, speed: 0.75, armour: 0.2, type: 'storm', res: { storm: 70, phys: -15 }, weight: 1.0, pack: [1, 3], traits: ['stunning', 'phasing'],
      desc: '' },
    { id: 'gallbag', name: 'Gall bag', tag: '', family: 'aberration', biome: 6, hp: 1.7, dmg: 1.25, speed: 0.4, armour: 0.4, type: 'venom', res: { venom: 80, frost: -25 }, weight: 0.9, pack: [1, 2], traits: ['venomous', 'exploding'],
      desc: '' },
    { id: 'antibody', name: 'Antibody', tag: '', family: 'construct', biome: 6, hp: 0.95, dmg: 1.05, speed: 0.75, armour: 1.0, type: 'phys', res: { venom: 60, shadow: 20, fire: -20 }, weight: 1.1, pack: [2, 4], traits: ['shielding', 'avenging'],
      desc: '' },
    { id: 'surgeon', name: 'House surgeon', tag: '', family: 'heretic', biome: 6, hp: 0.85, dmg: 1.4, speed: 0.8, armour: 0.5, type: 'phys', res: { venom: 40, storm: -20 }, weight: 0.7, pack: [1, 2], traits: ['swift', 'mending'],
      desc: '' },
    { id: 'secondheart', name: 'The Second Heart', tag: 'boss', family: 'aberration', biome: 6, boss: true, hp: 1.45, dmg: 1.25, speed: 0.6, armour: 1.0, type: 'phys', res: { venom: 40, storm: -25 }, weight: 1, pack: [1, 1], traits: ['enraging', 'shielding'],
      desc: '' },

    /* ---------- 7 The Black Court: staff, guests and the succession ---------- */
    { id: 'jester', name: 'Court jester', tag: '', family: 'demon', biome: 7, hp: 0.95, dmg: 1.55, speed: 0.85, armour: 0.5, type: 'shadow', res: { shadow: 40, fire: 20, frost: -20 }, weight: 0.9, pack: [1, 3], traits: ['evasive', 'cursing'],
      desc: '' },
    { id: 'axeman', name: 'Royal headsman', tag: '', family: 'demon', biome: 7, hp: 1.8, dmg: 2.6, speed: 0.35, armour: 1.2, type: 'phys', res: { fire: 30, shadow: 20, venom: -20 }, weight: 0.8, pack: [1, 2], traits: ['stunning', 'enraging'],
      desc: '' },
    { id: 'pawn', name: 'Pawn', tag: '', family: 'construct', biome: 7, hp: 0.65, dmg: 1.1, speed: 0.75, armour: 0.9, type: 'phys', res: { venom: 70, shadow: 20, storm: -20 }, weight: 1.1, pack: [3, 5], traits: ['armoured', 'avenging'],
      desc: '' },
    { id: 'taxman', name: 'Tax collector', tag: '', family: 'demon', biome: 7, hp: 1.15, dmg: 1.5, speed: 0.7, armour: 0.7, type: 'fire', res: { fire: 60, shadow: 30, storm: -20 }, weight: 0.7, pack: [1, 3], traits: ['draining', 'thieving'],
      desc: '' },
    { id: 'heir', name: 'The Heir Apparent', tag: 'boss', family: 'demon', biome: 7, boss: true, hp: 1.6, dmg: 1.4, speed: 0.55, armour: 1.3, type: 'fire', res: { fire: 60, shadow: 40, frost: -20 }, weight: 1, pack: [1, 1], traits: ['enraging', 'stunning', 'summoner'],
      desc: '' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);
})(typeof window !== 'undefined' ? window : globalThis);
