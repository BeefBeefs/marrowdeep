/* The residents. Multipliers are relative to cfg.enemyHp / cfg.enemyDmg for the floor; boss multipliers stack on top.
   Order inside a biome is roughly order of nastiness. Negative resistance is a weakness.
   Rule of thumb for balance: hp * dmg * speed / 0.6 is about 1 for an ordinary enemy (fragile ones hit hard, slow ones soak). */
(function (root) {
  'use strict';
  const MD = root.MD, E = MD.DATA.enemies = {};
  const list = [
    /* ---------- 0 Potter's Field: slow, plain, educational ---------- */
    { id: 'bonerat', name: 'Bone rat', tag: '', family: 'beast', biome: 0, hp: 0.55, dmg: 0.6, speed: 1.0, armour: 0.3, type: 'phys', res: { fire: -15 }, weight: 1.4, pack: [1, 2], traits: ['swift'],
      desc: '' },
    { id: 'shambler', name: 'Shambler', tag: '', family: 'undead', biome: 0, hp: 1.15, dmg: 1.1, speed: 0.45, armour: 0.6, type: 'phys', res: { fire: -20, venom: 40 }, weight: 1.2, pack: [1, 2], traits: [],
      desc: '' },
    { id: 'gravebat', name: 'Grave bat', tag: '', family: 'beast', biome: 0, hp: 0.5, dmg: 0.7, speed: 0.95, armour: 0.1, type: 'phys', res: { storm: -20 }, weight: 0.9, pack: [1, 3], traits: ['evasive'],
      desc: '' },
    { id: 'skeleton', name: 'Skeleton', tag: '', family: 'undead', biome: 0, hp: 0.9, dmg: 0.95, speed: 0.6, armour: 1.2, type: 'phys', res: { venom: 60, frost: 20 }, weight: 1.0, pack: [1, 2], traits: ['armoured'],
      desc: '' },
    { id: 'sexton', name: 'The Sexton', tag: 'boss', family: 'undead', biome: 0, boss: true, hp: 1.0, dmg: 1.0, speed: 0.55, armour: 1.2, type: 'phys', res: { venom: 40, fire: -10 }, weight: 1, pack: [1, 1], traits: ['summoner'],
      desc: '' },

    /* ---------- 1 Root Cellar: venom, thorns, things that multiply ---------- */
    { id: 'thornling', name: 'Thornling', tag: '', family: 'aberration', biome: 1, hp: 0.75, dmg: 0.75, speed: 0.8, armour: 0.7, type: 'phys', res: { fire: -30, venom: 30 }, weight: 1.3, pack: [2, 3], traits: ['thorned'],
      desc: '' },
    { id: 'mycelid', name: 'Mycelid', tag: '', family: 'aberration', biome: 1, hp: 1.1, dmg: 0.75, speed: 0.5, armour: 0.4, type: 'venom', res: { venom: 60, fire: -20 }, weight: 1.0, pack: [1, 2], traits: ['splitting'],
      desc: '' },
    { id: 'direboar', name: 'Dire boar', tag: '', family: 'beast', biome: 1, hp: 1.35, dmg: 1.2, speed: 0.55, armour: 1.0, type: 'phys', res: { frost: 15 }, weight: 0.9, pack: [1, 2], traits: ['enraging'],
      desc: '' },
    { id: 'rootwitch', name: 'Root witch', tag: '', family: 'heretic', biome: 1, hp: 0.85, dmg: 1.1, speed: 0.5, armour: 0.4, type: 'venom', res: { venom: 40, fire: -15 }, weight: 0.7, pack: [1, 2], traits: ['venomous', 'cursing'],
      desc: '' },
    { id: 'oldmother', name: 'Old Mother', tag: 'boss', family: 'aberration', biome: 1, boss: true, hp: 1.15, dmg: 0.95, speed: 0.5, armour: 0.9, type: 'venom', res: { venom: 60, fire: -20 }, weight: 1, pack: [1, 1], traits: ['venomous', 'summoner'],
      desc: '' },

    /* ---------- 2 Drowned Cisterns: cold, wet, draining ---------- */
    { id: 'eelkin', name: 'Eelkin', tag: '', family: 'beast', biome: 2, hp: 0.7, dmg: 0.8, speed: 0.95, armour: 0.3, type: 'storm', res: { storm: 60, frost: 10 }, weight: 1.2, pack: [2, 3], traits: ['swift', 'evasive'],
      desc: '' },
    { id: 'drowned', name: 'Drowned man', tag: '', family: 'undead', biome: 2, hp: 1.35, dmg: 1.0, speed: 0.45, armour: 0.6, type: 'frost', res: { frost: 40, fire: 25, storm: -30 }, weight: 1.2, pack: [1, 3], traits: ['chilling'],
      desc: '' },
    { id: 'bloattoad', name: 'Bloat toad', tag: '', family: 'beast', biome: 2, hp: 1.05, dmg: 1.05, speed: 0.45, armour: 0.5, type: 'venom', res: { venom: 50, storm: -15 }, weight: 0.9, pack: [1, 3], traits: ['exploding'],
      desc: '' },
    { id: 'siren', name: 'Cistern siren', tag: '', family: 'aberration', biome: 2, hp: 0.9, dmg: 0.95, speed: 0.6, armour: 0.3, type: 'shadow', res: { frost: 30, storm: -20 }, weight: 0.7, pack: [1, 2], traits: ['draining', 'stunning'],
      desc: '' },
    { id: 'leviathan', name: 'The Leviathan', tag: 'boss', family: 'beast', biome: 2, boss: true, hp: 1.3, dmg: 1.1, speed: 0.45, armour: 1.1, type: 'frost', res: { frost: 50, storm: -25 }, weight: 1, pack: [1, 1], traits: ['chilling', 'enraging'],
      desc: '' },

    /* ---------- 3 The Kilns: fire and heavy masonry ---------- */
    { id: 'cinderimp', name: 'Cinder imp', tag: '', family: 'demon', biome: 3, hp: 0.6, dmg: 0.8, speed: 1.05, armour: 0.3, type: 'fire', res: { fire: 70, frost: -30 }, weight: 1.3, pack: [2, 4], traits: ['burning', 'swift'],
      desc: '' },
    { id: 'claygolem', name: 'Clay golem', tag: '', family: 'construct', biome: 3, hp: 1.8, dmg: 1.3, speed: 0.35, armour: 1.8, type: 'phys', res: { fire: 40, storm: 30, venom: 70, frost: -15 }, weight: 0.9, pack: [1, 2], traits: ['armoured'],
      desc: '' },
    { id: 'bellowsman', name: 'Bellowsman', tag: '', family: 'heretic', biome: 3, hp: 1.05, dmg: 0.95, speed: 0.6, armour: 0.7, type: 'fire', res: { fire: 50, frost: -15 }, weight: 0.9, pack: [1, 2], traits: ['burning', 'shielding'],
      desc: '' },
    { id: 'furnace', name: 'Walking furnace', tag: '', family: 'construct', biome: 3, hp: 1.6, dmg: 1.05, speed: 0.45, armour: 1.4, type: 'fire', res: { fire: 75, venom: 60, frost: -25 }, weight: 0.7, pack: [1, 1], traits: ['burning', 'exploding'],
      desc: '' },
    { id: 'kilnmaster', name: 'The Kilnmaster', tag: 'boss', family: 'demon', biome: 3, boss: true, hp: 1.2, dmg: 1.15, speed: 0.55, armour: 1.5, type: 'fire', res: { fire: 75, frost: -20 }, weight: 1, pack: [1, 1], traits: ['burning', 'summoner'],
      desc: '' },

    /* ---------- 4 Rimevault: frost, slows, evasion ---------- */
    { id: 'icewight', name: 'Ice wight', tag: '', family: 'undead', biome: 4, hp: 1.1, dmg: 1.05, speed: 0.55, armour: 1.0, type: 'frost', res: { frost: 70, fire: -30, venom: 40 }, weight: 1.2, pack: [2, 3], traits: ['chilling'],
      desc: '' },
    { id: 'frostwolf', name: 'Frost wolf', tag: '', family: 'beast', biome: 4, hp: 0.8, dmg: 1.0, speed: 0.95, armour: 0.5, type: 'phys', res: { frost: 50, fire: -20 }, weight: 1.2, pack: [2, 4], traits: ['swift', 'evasive'],
      desc: '' },
    { id: 'glacier', name: 'Lesser glacier', tag: '', family: 'construct', biome: 4, hp: 2.2, dmg: 1.5, speed: 0.3, armour: 1.6, type: 'frost', res: { frost: 80, fire: -35, venom: 70, storm: 20 }, weight: 0.8, pack: [1, 1], traits: ['armoured', 'shielding'],
      desc: '' },
    { id: 'snowblind', name: 'Snowblind', tag: '', family: 'aberration', biome: 4, hp: 0.85, dmg: 1.2, speed: 0.6, armour: 0.4, type: 'frost', res: { frost: 60, shadow: 20, fire: -20 }, weight: 0.8, pack: [1, 3], traits: ['phasing', 'chilling'],
      desc: '' },
    { id: 'palequeen', name: 'The Pale Queen', tag: 'boss', family: 'undead', biome: 4, boss: true, hp: 1.2, dmg: 1.1, speed: 0.6, armour: 1.2, type: 'frost', res: { frost: 80, fire: -25 }, weight: 1, pack: [1, 1], traits: ['chilling', 'shielding'],
      desc: '' },

    /* ---------- 5 Gilded Reliquary: wards, curses, holy storm ---------- */
    { id: 'acolyte', name: 'Gilt acolyte', tag: '', family: 'heretic', biome: 5, hp: 0.85, dmg: 0.95, speed: 0.7, armour: 0.6, type: 'storm', res: { storm: 40, shadow: -20 }, weight: 1.2, pack: [2, 4], traits: ['cursing'],
      desc: '' },
    { id: 'gargoyle', name: 'Gargoyle', tag: '', family: 'construct', biome: 5, hp: 1.6, dmg: 1.2, speed: 0.5, armour: 2.0, type: 'phys', res: { venom: 70, fire: 30, storm: -20 }, weight: 1.0, pack: [1, 2], traits: ['armoured', 'swift'],
      desc: '' },
    { id: 'reliquary', name: 'Reliquary', tag: '', family: 'construct', biome: 5, hp: 1.45, dmg: 0.9, speed: 0.55, armour: 1.3, type: 'storm', res: { storm: 50, venom: 60, frost: -10 }, weight: 0.8, pack: [1, 2], traits: ['shielding', 'summoner'],
      desc: '' },
    { id: 'seraph', name: 'Tin seraph', tag: '', family: 'heretic', biome: 5, hp: 1.0, dmg: 1.3, speed: 0.65, armour: 0.8, type: 'storm', res: { storm: 60, fire: 30, shadow: -30 }, weight: 0.7, pack: [1, 2], traits: ['phasing', 'stunning'],
      desc: '' },
    { id: 'hierophant', name: 'The Hierophant', tag: 'boss', family: 'heretic', biome: 5, boss: true, hp: 1.25, dmg: 1.2, speed: 0.6, armour: 1.3, type: 'storm', res: { storm: 60, shadow: -20 }, weight: 1, pack: [1, 1], traits: ['cursing', 'shielding'],
      desc: '' },

    /* ---------- 6 Weeping Hollow: meat with intentions ---------- */
    { id: 'eyestalk', name: 'Eyestalk', tag: '', family: 'aberration', biome: 6, hp: 0.8, dmg: 1.25, speed: 0.65, armour: 0.4, type: 'shadow', res: { shadow: 40, fire: -15 }, weight: 1.2, pack: [2, 4], traits: ['cursing'],
      desc: '' },
    { id: 'fleshhound', name: 'Flesh hound', tag: '', family: 'demon', biome: 6, hp: 1.05, dmg: 1.1, speed: 0.9, armour: 0.6, type: 'phys', res: { venom: 20, frost: -20 }, weight: 1.2, pack: [2, 4], traits: ['draining', 'swift'],
      desc: '' },
    { id: 'maw', name: 'Maw', tag: '', family: 'aberration', biome: 6, hp: 1.8, dmg: 1.4, speed: 0.4, armour: 0.7, type: 'phys', res: { venom: 40, fire: -20 }, weight: 0.8, pack: [1, 2], traits: ['draining', 'enraging'],
      desc: '' },
    { id: 'weaver', name: 'Sinew weaver', tag: '', family: 'aberration', biome: 6, hp: 1.1, dmg: 1.0, speed: 0.75, armour: 0.7, type: 'venom', res: { venom: 70, fire: -25 }, weight: 0.8, pack: [1, 3], traits: ['venomous', 'splitting'],
      desc: '' },
    { id: 'toothmother', name: 'The Tooth Mother', tag: 'boss', family: 'aberration', biome: 6, boss: true, hp: 1.35, dmg: 1.25, speed: 0.6, armour: 1.1, type: 'phys', res: { venom: 50, shadow: 30, fire: -20 }, weight: 1, pack: [1, 1], traits: ['draining', 'summoner'],
      desc: '' },

    /* ---------- 7 Black Court: everyone here outranks you ---------- */
    { id: 'hellknight', name: 'Hell knight', tag: '', family: 'demon', biome: 7, hp: 1.5, dmg: 1.35, speed: 0.55, armour: 2.0, type: 'fire', res: { fire: 60, shadow: 20, frost: -20 }, weight: 1.1, pack: [1, 3], traits: ['armoured', 'burning'],
      desc: '' },
    { id: 'shade', name: 'Shade', tag: '', family: 'undead', biome: 7, hp: 0.8, dmg: 1.4, speed: 0.85, armour: 0.2, type: 'shadow', res: { shadow: 70, phys: 20, storm: -25 }, weight: 1.2, pack: [2, 4], traits: ['phasing', 'evasive'],
      desc: '' },
    { id: 'courtier', name: 'Black courtier', tag: '', family: 'demon', biome: 7, hp: 1.1, dmg: 1.15, speed: 0.8, armour: 0.8, type: 'shadow', res: { shadow: 40, venom: 40 }, weight: 1.0, pack: [2, 3], traits: ['stunning', 'draining'],
      desc: '' },
    { id: 'voidpriest', name: 'Void priest', tag: '', family: 'heretic', biome: 7, hp: 1.05, dmg: 1.4, speed: 0.55, armour: 0.6, type: 'shadow', res: { shadow: 60, storm: -20 }, weight: 0.8, pack: [1, 2], traits: ['cursing', 'summoner'],
      desc: '' },
    { id: 'kingbelow', name: 'The King Below', tag: 'boss', family: 'demon', biome: 7, boss: true, hp: 1.5, dmg: 1.35, speed: 0.6, armour: 1.6, type: 'shadow', res: { shadow: 70, fire: 40, storm: -15 }, weight: 1, pack: [1, 1], traits: ['cursing', 'draining', 'enraging'],
      desc: '' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);
})(typeof window !== 'undefined' ? window : globalThis);
