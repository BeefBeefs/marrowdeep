/* Two more places to die, for people who thought they had seen the bottom: 22 The Nursery (floors 61 to 70) and 23 The Last Hotel (71 to 80).
   Same shapes as js/data/biomes-more.js: `band` is which ten floors, the run's seed picks among everything that shares a band.
   `solid` names the furniture that blocks the way. Also here: who lives there and who is met there (words as in js/data/encounters.js).
   One pair of meetings belongs together: nightbar -> hotelbill (#tab). Art: js/gfx/areas-d.js, js/gfx/areas-d-sprites.js. */
(function (root) {
  'use strict';
  const MD = root.MD, B = MD.DATA.biomes, E = MD.DATA.enemies, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[22] = { id: 'nursery', band: 6, name: 'The Nursery', desc: '',
    wall: '#7ab0d4', floor: '#8a5a52', ceil: '#4a4a66', trim: '#e6dcc4', fog: '#0e1430', torch: '#ffe0a4', ambient: 0.3,
    propset: ['toybox', 'letterblocks', 'nightlight', 'chewedcot', 'dollshouse'], solid: ['toybox', 'letterblocks', 'nightlight', 'chewedcot', 'dollshouse'],
    music: { root: 48, scale: [0, 2, 4, 7, 9, 10], tempo: 76, mood: 'lullaby' },
    layouts: { cells: 2.6, rooms: 2.2, twin: 1.6, maze: 1.6, hub: 1.4, hall: 0.5, cavern: 0, lair: 0.4 }, arenas: { plain: 2, cross: 2, rotunda: 1 }, air: { c: '#ffeeb0', n: 28, s: 0.009, vy: 0.03, wob: 0.14, glow: 1.1 } };
  B[23] = { id: 'hotel', band: 7, name: 'The Last Hotel', desc: '',
    wall: '#10526c', floor: '#c4662c', ceil: '#241c22', trim: '#d8a24a', fog: '#040f18', torch: '#ffcc90', ambient: 0.25,
    propset: ['luggagecart', 'receptiondesk', 'decolamp', 'parlourpalm', 'roomservice'], solid: ['luggagecart', 'receptiondesk', 'decolamp', 'parlourpalm', 'roomservice'],
    music: { root: 39, scale: [0, 2, 3, 5, 6, 7, 10], tempo: 92, mood: 'after hours' },
    layouts: { gallery: 3, cells: 2.8, loop: 1.6, hall: 1.4, spiral: 1.2, twin: 1, cavern: 0, lair: 0.2, maze: 0.8 }, arenas: { rotunda: 2, pillars: 2, nave: 2 }, air: { c: '#ffd9a0', n: 22, s: 0.008, vy: 0.05, wob: 0.1, glow: 1 } };

  const list = [
    /* 22 The Nursery: soft to the touch, and that is all that can be said for it */
    { id: 'nursery_bear', name: 'Much-loved bear', tag: '', family: 'construct', biome: 22, hp: 1.12, dmg: 1.11, speed: 0.6, armour: 0.5, type: 'phys', res: { fire: -35, venom: 60, frost: 20 }, weight: 1.1, pack: [1, 3], traits: ['splitting'],
      desc: '' },
    { id: 'nursery_jack', name: 'Jack-in-the-box', tag: '', family: 'demon', biome: 22, hp: 0.81, dmg: 1.34, speed: 0.75, armour: 0.7, type: 'fire', res: { fire: 40, storm: -20 }, weight: 1.1, pack: [1, 3], traits: ['swift', 'stunning'],
      desc: '' },
    { id: 'nursery_horse', name: 'Rocking horse', tag: '', family: 'construct', biome: 22, hp: 1.08, dmg: 1.15, speed: 0.75, armour: 0.9, type: 'phys', res: { venom: 60, fire: -25, frost: 15 }, weight: 1, pack: [1, 3], traits: ['evasive', 'enraging'],
      desc: '' },
    { id: 'nursery_underbed', name: 'The thing under the bed', tag: '', family: 'aberration', biome: 22, hp: 1.6, dmg: 1.25, speed: 0.45, armour: 1.2, type: 'shadow', res: { shadow: 60, fire: -20 }, weight: 0.8, pack: [1, 2], traits: ['thorned', 'cursing'],
      desc: '' },
    { id: 'nursery_nanny', name: 'Nanny', tag: '', family: 'undead', biome: 22, boss: true, hp: 1.27, dmg: 1.48, speed: 0.6, armour: 1.1, type: 'shadow', res: { shadow: 40, venom: 40, storm: -20 }, weight: 1, pack: [1, 1], traits: ['stunning', 'summoner'],
      desc: '' },

    /* 23 The Last Hotel: excellent service, all of it aimed at you */
    { id: 'hotel_bellhop', name: 'Bellhop', tag: '', family: 'undead', biome: 23, hp: 1.11, dmg: 1.48, speed: 0.8, armour: 0.7, type: 'phys', res: { shadow: 30, venom: 40, storm: -20 }, weight: 1.2, pack: [2, 3], traits: ['swift'],
      desc: '' },
    { id: 'hotel_maid', name: 'Chambermaid', tag: '', family: 'aberration', biome: 23, hp: 1.01, dmg: 1.53, speed: 0.8, armour: 0.6, type: 'shadow', res: { shadow: 50, fire: -20 }, weight: 1.1, pack: [1, 3], traits: ['phasing', 'draining'],
      desc: '' },
    { id: 'hotel_lift', name: 'The lift', tag: '', family: 'construct', biome: 23, hp: 1.85, dmg: 1.93, speed: 0.45, armour: 1.9, type: 'phys', res: { venom: 80, fire: 20, storm: -35 }, weight: 0.8, pack: [1, 2], traits: ['armoured', 'stunning'],
      desc: '' },
    { id: 'hotel_bather', name: 'Long-stay guest', tag: '', family: 'undead', biome: 23, hp: 1.59, dmg: 1.43, speed: 0.6, armour: 1.0, type: 'frost', res: { frost: 60, venom: 30, storm: -30 }, weight: 0.9, pack: [1, 2], traits: ['chilling', 'enraging'],
      desc: '' },
    { id: 'hotel_manager', name: 'The Night Manager', tag: '', family: 'demon', biome: 23, boss: true, hp: 1.58, dmg: 1.64, speed: 0.6, armour: 1.4, type: 'shadow', res: { shadow: 50, fire: 40, frost: -20 }, weight: 1, pack: [1, 1], traits: ['stunning', 'summoner', 'draining'],
      desc: '' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  let biome = 22;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  /* ==================== 22 The Nursery ==================== */
  meet('storytime', 'storytime', 'Frightened monster', { light: [0.8, 2.4, 0.6, '#ffd968', 0.03] },
    'It’s hiding in its bed from a scary man outside.', 0,
    pick('Say he is gone', { win: ['', { heal: 11, xp: 3 }] }),
    pick('Read it a story', { odds: 48, help: ['wit', 34],
      win: ['', { marrow: 13 }],
      lose: ['', { fight: { who: 'nursery_underbed', rank: 'elite', name: 'Big brother', hp: 0.85 } }] }),
    pick('Look under the bed', { cost: { life: 9 }, win: ['', { gold: 8, loot: 'cache' }] }));
  meet('teaparty', 'teaparty', 'Toy tea party', {},
    'The toys pretend to drink tea.', 0,
    pick('Pretend to drink', { win: ['', { heal: 13, mana: 30, xp: 2 }] }),
    pick('Look in the pot', { odds: 50, help: ['luck', 28],
      win: ['', { gold: 15, marrow: 4 }],
      lose: ['', { fight: { who: ['nursery_bear', 'nursery_jack'], n: 2, name: 'Offended guest', hp: 0.8, pay: 1.4 } }] }),
    pick('Take the last biscuit', { win: ['', { buff: ['Last biscuit', 'heart', 4, [['maxHp', 'more', 13]]], curse: ['Bad manners', 'eye', 4, [['luck', 'add', -8]]] }] }));
  meet('smallhouse', 'smallhouse', 'Doll’s house', { light: [0.8, 2.6, 0.7, '#ffd890', 0.03] },
    'A doll of you stands beside a smaller house.', 1,
    pick('Walk the doll downstairs', { cost: { life: 11 }, win: ['', { skip: 1 }] }),
    pick('Put the doll to bed', { win: ['', { heal: 15, xp: 2 }] }),
    pick('Open the smaller house', { odds: 46, help: ['luck', 30],
      win: ['', { gold: 10, loot: 'chest' }],
      lose: ['', { hurt: 14 }] }));
  meet('naughtycorner', 'naughtycorner', 'Punished demon', {},
    'It must face the wall for 400 years.', 1,
    pick('Let it go', { odds: 50, help: ['resolve', 30],
      win: ['', { marrow: 14, gone: 1 }],
      lose: ['', { fight: { who: ['nursery_horse', 'nursery_jack'], n: 2, name: 'Nanny’s favorite', hp: 0.8, pay: 1.4 } }] }),
    pick('Stand beside it', { win: ['', { ward: 13, xp: 3 }] }),
    pick('Ask what it did', { win: ['', { xp: 4, marrow: 3 }] }));

  /* ==================== 23 The Last Hotel ==================== */
  biome = 23;
  meet('frontdesk', 'frontdesk', 'Front desk', { light: [0.9, 2.6, 0.7, '#ffc070', 0.03] },
    'Your name is already in the guest book.', 2,
    pick('Rent a room', { cost: { gold: 9 }, win: ['', { heal: 60 }] }),
    pick('Cross your name out', { odds: 46, help: ['finesse', 34],
      win: ['', { gold: 11, marrow: 8 }],
      lose: ['', { fight: { who: 'hotel_bellhop', rank: 'elite', name: 'Your porter' } }] }),
    pick('Ask for messages', { win: ['The message says: duck twice.', { xp: 4, marrow: 3 }] }));
  meet('wakeupcall', 'telephone', 'Ringing telephone', {},
    '', 1,
    pick('Answer it', { odds: 52, help: ['wit', 30],
      win: ['', { map: 1, xp: 6 }],
      lose: ['', { curse: ['Long call', 'clock', 3, [['cooldownRate', 'inc', -16], ['attackSpeed', 'more', -5]]] }] }),
    pick('Let it ring', { win: ['', { heal: 9, xp: 3 }] }),
    pick('Order hot food', { cost: { gold: 8 }, win: ['', { heal: 30, buff: ['Room service', 'flask', 4, [['maxHp', 'more', 10], ['regenPct', 'add', 0.25]]] }] }));
  meet('nightbar', 'nightbar', 'Hotel bar', { need: { not: '#tab' }, light: [0.9, 2.6, 0.8, '#ffc070', 0.03] },
    '', 1,
    pick('Drink on credit', { win: ['', { buff: ['The usual', 'vial', 4, [['allDamage', 'more', 14]]], flag: '#tab', next: ['hotelbill', 2] }] }),
    pick('Ask for water', { win: ['', { heal: 12, xp: 2 }] }),
    pick('Buy a strong drink', { cost: { gold: 7 }, win: ['', { mana: 100, buff: ['Somebody’s hat', 'helm', 5, [['luck', 'add', 14], ['critChance', 'add', 5]]] }] }));
  meet('hotelbill', 'hotelbill', 'Hotel bill', {},
    '', 2,
    pick('Pay it', { cost: { gold: 9 }, win: ['', { xp: 7, buff: ['Paid in full', 'quill', 5, [['marrowGain', 'inc', 18], ['goldGain', 'inc', 18]]] }] }),
    pick('Dispute it', { odds: 47, help: ['wit', 34],
      win: ['', { gold: 19 }],
      lose: ['', { fight: { who: 'hotel_maid', rank: 'elite', name: 'The witness' } }] }),
    pick('Refuse politely', { win: ['', { heal: 8, xp: 3 }] }),
    pick('Settle your bar tab', { need: { flag: '#tab' }, win: ['', { marrow: 16, clear: '#tab' }] }));
})(typeof window !== 'undefined' ? window : globalThis);
