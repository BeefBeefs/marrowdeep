/* Six more places to die. Each shares its ten floors with one of the first eight: `band` says which ten, and the run's seed says
   which of the two is down there tonight. Indexes 8 to 13; the first eight keep theirs.
   Loads after biomes.js and enemies.js. `layouts` and `arenas` are weights for js/mapgen.js, `air` is what floats about in the renderer. */
(function (root) {
  'use strict';
  const MD = root.MD; if (!MD.DATA.biomes && typeof require === 'function') { require('./biomes.js'); require('./enemies.js'); }      // tools that read js/data by name reach this file first
  const B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {};
  const add = (i, b) => { B[i] = b; };

  add(8, { id: 'pesthouse', band: 0, name: 'The Pest House', desc: 'A hospital for the plague. It was very popular with the plague.',
    wall: '#b8b49a', floor: '#8f8b76', ceil: '#565444', trim: '#3f7050', fog: '#161b14', torch: '#f3eb9c', ambient: 0.27,
    propset: ['sickbed', 'screen', 'leechjar', 'candles', 'bones'], music: { root: 39, scale: [0, 1, 3, 5, 6, 8, 10], tempo: 58, mood: 'feverish' },
    layouts: { cells: 3, gallery: 2.2, twin: 1.4, cavern: 0, lair: 0.5, rooms: 2 }, arenas: { plain: 1, pillars: 2, cross: 2 }, air: { c: '#d8d6a0', n: 26, s: 0.008, vy: -0.03, wob: 0.09 } });
  add(9, { id: 'apiary', band: 1, name: 'The Humming Tombs', desc: 'Bees moved into the mausoleum. The dead have never been so well looked after, or so sticky.',
    wall: '#c98a22', floor: '#7a4c1c', ceil: '#4e3010', trim: '#e8b84a', fog: '#1c0f03', torch: '#ffc02e', ambient: 0.28,
    propset: ['hive', 'honeypot', 'honeytomb', 'candles', 'coffin'], music: { root: 43, scale: [0, 2, 4, 5, 7, 9, 10], tempo: 96, mood: 'humming' },
    layouts: { hub: 2.4, lair: 2.2, cavern: 1.6, rooms: 1.4, cells: 0.4, hall: 0.6 }, arenas: { rotunda: 3, den: 2 }, air: { c: '#ffd24a', n: 36, s: 0.013, vy: 0.04, wob: 0.5, glow: 1.3 } });
  add(10, { id: 'saltmine', band: 2, name: 'The Old Salt Mine', desc: 'Everything lost down here is perfectly preserved. That includes the grudges.',
    wall: '#e0a392', floor: '#b88478', ceil: '#7c5450', trim: '#8a5a34', fog: '#231418', torch: '#ffe9d2', ambient: 0.32,
    propset: ['saltcrystal', 'pitprop', 'minecart', 'barrel', 'bones'], music: { root: 35, scale: [0, 2, 3, 5, 7, 8, 10], tempo: 72, mood: 'creaking' },
    layouts: { cavern: 3.4, maze: 2.4, gallery: 1.2, lair: 1, cells: 0, twin: 0.4, hall: 0.7 }, arenas: { den: 3, pillars: 2 }, air: { c: '#fff0ea', n: 34, s: 0.008, vy: -0.05, wob: 0.07, glow: 0.8 } });
  add(11, { id: 'clockwork', band: 3, name: 'The Clockwork Crypt', desc: 'Built to raise the dead on the hour. It runs eleven minutes fast.',
    wall: '#33485c', floor: '#2b3440', ceil: '#1a222c', trim: '#c08c3a', fog: '#070d14', torch: '#ffd48a', ambient: 0.28,
    propset: ['cogs', 'longcase', 'boiler', 'coffin'], music: { root: 36, scale: [0, 2, 3, 5, 7, 8, 11], tempo: 120, mood: 'ticking' },
    layouts: { loop: 2.6, spiral: 2.4, hub: 1.4, hall: 1.2, cavern: 0, lair: 0.4 }, arenas: { rotunda: 3, cross: 2 }, air: { c: '#ffe0a0', n: 22, s: 0.007, vy: -0.04, wob: 0.05, glow: 1.1 } });
  add(12, { id: 'theatre', band: 4, name: 'The Buried Theatre', desc: 'It sank during the second act. Nobody was told the show had finished, so it has not.',
    wall: '#9c1f34', floor: '#9a6a3e', ceil: '#24304e', trim: '#d8a840', fog: '#12070f', torch: '#ffecb8', ambient: 0.27,
    propset: ['footlight', 'scenery', 'costumes', 'pews', 'banner'], music: { root: 42, scale: [0, 2, 3, 6, 7, 8, 11], tempo: 104, mood: 'stagey' },
    layouts: { twin: 2, hall: 2, gallery: 1.6, cells: 1.4, rooms: 1.4, cavern: 0, maze: 0.6 }, arenas: { nave: 3, plain: 1, cross: 1 }, air: { c: '#fff6d0', n: 30, s: 0.008, vy: -0.06, wob: 0.08, glow: 1.2 } });
  add(13, { id: 'library', band: 5, name: 'The Drowned Library', desc: 'Every book ever overdue, and every person who said they would bring it back.',
    wall: '#5c3a26', floor: '#3a2c26', ceil: '#241a18', trim: '#9a7440', fog: '#050f0b', torch: '#74f0a0', ambient: 0.28,
    propset: ['bookstack', 'lectern', 'globe', 'candles', 'bones'], music: { root: 37, scale: [0, 2, 3, 5, 7, 9, 10], tempo: 52, mood: 'hushed' },
    layouts: { hall: 2.4, maze: 2.4, gallery: 2, spiral: 1.2, cavern: 0, lair: 0.3 }, arenas: { nave: 3, pillars: 2, rotunda: 1 }, air: { c: '#9affc0', n: 26, s: 0.01, vy: 0.05, wob: 0.12, glow: 1 } });

  /* ---------- the locals. Rule of thumb as in enemies.js: hp * dmg * speed / 0.6 is about 1 for an ordinary one, a little less on the first ten floors ---------- */
  const list = [
    /* 8 The Pest House: small, sickly, slow */
    { id: 'pesthouse_leech', name: 'Ward leech', tag: 'doctor’s orders', family: 'beast', biome: 8, hp: 0.6, dmg: 0.6, speed: 0.85, armour: 0.1, type: 'phys', res: { fire: -25, venom: 20 }, weight: 1.3, pack: [1, 2], traits: ['draining'],
      desc: 'Prescribed for everything. Has been taking its own medicine and is now four feet long.' },
    { id: 'pesthouse_outpatient', name: 'Outpatient', tag: 'was told to wait here', family: 'undead', biome: 8, hp: 1.15, dmg: 1.05, speed: 0.45, armour: 0.4, type: 'phys', res: { fire: -20, venom: 50 }, weight: 1.2, pack: [1, 2], traits: [],
      desc: 'Discharged feet first, then readmitted himself. Brought his own drip.' },
    { id: 'pesthouse_orderly', name: 'Orderly', tag: 'big hands, small bedside manner', family: 'heretic', biome: 8, hp: 1.15, dmg: 1.1, speed: 0.45, armour: 0.7, type: 'phys', res: { venom: 20, storm: -15 }, weight: 0.8, pack: [1, 1], traits: ['stunning'],
      desc: 'Carries a bedpan for emergencies. You are the emergency.' },
    { id: 'pesthouse_doctor', name: 'Plague doctor', tag: 'not a real doctor', family: 'heretic', biome: 8, hp: 0.8, dmg: 0.8, speed: 0.7, armour: 0.4, type: 'venom', res: { venom: 50, fire: -10 }, weight: 0.8, pack: [1, 2], traits: ['venomous'],
      desc: 'The mask keeps the bad air out. Nobody has asked what he keeps in it.' },
    { id: 'pesthouse_matron', name: 'The Matron', tag: 'visiting hours are over', family: 'undead', biome: 8, boss: true, hp: 1.05, dmg: 1.0, speed: 0.55, armour: 1.0, type: 'venom', res: { venom: 50, fire: -10 }, weight: 1, pack: [1, 1], traits: ['venomous', 'summoner'],
      desc: 'Has never lost a patient. They are all still here. She will find you a bed.' },

    /* 9 The Humming Tombs: sweet, quick, numerous */
    { id: 'apiary_bee', name: 'Crypt bee', tag: 'the size of a spaniel', family: 'beast', biome: 9, hp: 0.6, dmg: 0.8, speed: 1.0, armour: 0.4, type: 'venom', res: { venom: 30, frost: -25 }, weight: 1.3, pack: [2, 3], traits: ['swift', 'evasive'],
      desc: 'Can only sting once. It has decided to make an exception in your case.' },
    { id: 'apiary_keeper', name: 'Late beekeeper', tag: 'died doing what he loved', family: 'undead', biome: 9, hp: 1.05, dmg: 0.9, speed: 0.55, armour: 0.7, type: 'fire', res: { venom: 60, fire: -10 }, weight: 0.8, pack: [1, 1], traits: ['summoner'],
      desc: 'Allergic, as it turned out. The bees were kind enough to stay on.' },
    { id: 'apiary_effigy', name: 'Waxen saint', tag: 'burns at both ends', family: 'construct', biome: 9, hp: 1.35, dmg: 1.0, speed: 0.45, armour: 0.6, type: 'fire', res: { fire: -40, venom: 60, frost: 25 }, weight: 0.9, pack: [1, 2], traits: ['burning', 'splitting'],
      desc: 'A votive candle in the shape of a saint. It has started to run, in both senses.' },
    { id: 'apiary_mellified', name: 'Mellified man', tag: 'a hundred years in honey', family: 'undead', biome: 9, hp: 1.5, dmg: 1.1, speed: 0.4, armour: 0.7, type: 'phys', res: { venom: 60, storm: 20, fire: -25 }, weight: 1, pack: [1, 2], traits: ['chilling'],
      desc: 'Ate nothing but honey until it killed him, then was sold as medicine. Slow to forgive, and to do anything else.' },
    { id: 'apiary_queen', name: 'The Queen Regnant', tag: 'mother of everyone in the room', family: 'beast', biome: 9, boss: true, hp: 1.15, dmg: 1.0, speed: 0.55, armour: 0.9, type: 'venom', res: { venom: 60, frost: -20 }, weight: 1, pack: [1, 1], traits: ['venomous', 'summoner'],
      desc: 'Eleven thousand children and she knows all their names. She has just asked them to come and say hello.' },

    /* 10 The Old Salt Mine: hard, dry, patient */
    { id: 'saltmine_canary', name: 'Late canary', tag: 'it did try to tell them', family: 'beast', biome: 10, hp: 0.65, dmg: 0.85, speed: 1.0, armour: 0.2, type: 'phys', res: { venom: -40, storm: -10 }, weight: 1.2, pack: [2, 3], traits: ['swift', 'evasive'],
      desc: 'Stopped singing in the spring of the collapse. Started again last week, an octave lower.' },
    { id: 'saltmine_miner', name: 'Pickled miner', tag: 'still on shift', family: 'undead', biome: 10, hp: 1.2, dmg: 1.05, speed: 0.5, armour: 1.2, type: 'phys', res: { venom: 60, frost: 20, storm: -20 }, weight: 1.2, pack: [1, 3], traits: ['armoured'],
      desc: 'A hundred years in salt and barely a day older. He would like his wages.' },
    { id: 'saltmine_wife', name: 'Salt wife', tag: 'she looked back', family: 'construct', biome: 10, hp: 1.3, dmg: 0.95, speed: 0.45, armour: 1.3, type: 'frost', res: { venom: 80, fire: 20, frost: 30, storm: -30 }, weight: 0.9, pack: [1, 2], traits: ['shielding', 'thorned'],
      desc: 'Was told not to turn round. Has been turning round ever since, very slowly, towards you.' },
    { id: 'saltmine_cart', name: 'Hungry cart', tag: 'mind your fingers', family: 'demon', biome: 10, hp: 1.25, dmg: 1.2, speed: 0.4, armour: 1.1, type: 'phys', res: { fire: 25, venom: 50, storm: -15 }, weight: 0.7, pack: [1, 1], traits: ['stunning'],
      desc: 'Used to carry the salt out. Found it could get more in if it chewed.' },
    { id: 'saltmine_foreman', name: 'The Foreman', tag: 'nobody clocks off', family: 'undead', biome: 10, boss: true, hp: 1.35, dmg: 1.15, speed: 0.45, armour: 1.5, type: 'phys', res: { venom: 60, frost: 20, storm: -20 }, weight: 1, pack: [1, 1], traits: ['armoured', 'enraging'],
      desc: 'Ate his lunch at the coal face, and later the face. Your hours have been noted.' },

    /* 11 The Clockwork Crypt: precise, armoured, about to strike */
    { id: 'clockwork_beetle', name: 'Wind-up beetle', tag: 'keeps going', family: 'construct', biome: 11, hp: 0.7, dmg: 0.8, speed: 1.0, armour: 1.0, type: 'phys', res: { storm: -30, venom: 80 }, weight: 1.3, pack: [2, 4], traits: ['swift'],
      desc: 'A toy for a prince who is no longer allowed toys. The key is on its back, if you can get behind it.' },
    { id: 'clockwork_dancer', name: 'Music-box dancer', tag: 'same tune since Tuesday', family: 'construct', biome: 11, hp: 0.85, dmg: 1.2, speed: 0.75, armour: 0.7, type: 'phys', res: { storm: -25, venom: 80, frost: 15 }, weight: 1, pack: [1, 3], traits: ['evasive', 'cursing'],
      desc: 'One pirouette every four seconds. The knives were added after the first review.' },
    { id: 'clockwork_apprentice', name: 'Clockmaker’s apprentice', tag: 'mostly spare parts', family: 'heretic', biome: 11, hp: 1.05, dmg: 1.0, speed: 0.6, armour: 0.9, type: 'storm', res: { storm: 40, fire: -10 }, weight: 0.9, pack: [1, 2], traits: ['shielding'],
      desc: 'Asked for more hands. The master was a literal man.' },
    { id: 'clockwork_cuckoo', name: 'Cuckoo clock', tag: 'one minute to', family: 'demon', biome: 11, hp: 1.15, dmg: 1.1, speed: 0.6, armour: 1.1, type: 'fire', res: { fire: 40, storm: -20, venom: 60 }, weight: 0.7, pack: [1, 2], traits: ['exploding', 'enraging'],
      desc: 'Something moved in and ate the cuckoo. It keeps better time, and it is counting down.' },
    { id: 'clockwork_grandfather', name: 'The Grandfather', tag: 'your time, precisely', family: 'construct', biome: 11, boss: true, hp: 1.3, dmg: 1.2, speed: 0.5, armour: 1.6, type: 'storm', res: { storm: 40, venom: 80, frost: -15 }, weight: 1, pack: [1, 1], traits: ['stunning', 'summoner'],
      desc: 'Stopped, never to go again, when the old man died. Then went again. It has you down for a quarter past.' },

    /* 12 The Buried Theatre: showy, cursing, light on its feet */
    { id: 'theatre_understudy', name: 'Understudy', tag: 'knows all your lines', family: 'construct', biome: 12, hp: 0.9, dmg: 1.05, speed: 0.8, armour: 0.5, type: 'phys', res: { fire: -30, venom: 60 }, weight: 1.2, pack: [2, 3], traits: ['evasive'],
      desc: 'Waited nine years for the lead to break a leg. Then went and saw to it.' },
    { id: 'theatre_tragedian', name: 'Tragedian', tag: 'insists on dying first', family: 'heretic', biome: 12, hp: 1.0, dmg: 1.15, speed: 0.6, armour: 0.6, type: 'shadow', res: { shadow: 40, fire: -15 }, weight: 1, pack: [1, 3], traits: ['draining', 'cursing'],
      desc: 'Two hours on one death scene, and it is only the rehearsal. The skull was a colleague.' },
    { id: 'theatre_critic', name: 'The critic', tag: 'front row, both seats', family: 'aberration', biome: 12, hp: 1.35, dmg: 1.1, speed: 0.5, armour: 0.7, type: 'venom', res: { venom: 50, shadow: 20, storm: -20 }, weight: 0.8, pack: [1, 1], traits: ['cursing', 'venomous'],
      desc: 'Found the whole thing derivative and is prepared to say so with a pen.' },
    { id: 'theatre_horse', name: 'Pantomime horse', tag: 'two men, one opinion', family: 'undead', biome: 12, hp: 1.4, dmg: 1.05, speed: 0.55, armour: 0.6, type: 'phys', res: { fire: -25, frost: 25 }, weight: 0.9, pack: [1, 2], traits: ['splitting', 'enraging'],
      desc: 'Nobody has told the back half. Nobody wants to be the one.' },
    { id: 'theatre_impresario', name: 'The Impresario', tag: 'the show must go on', family: 'demon', biome: 12, boss: true, hp: 1.25, dmg: 1.2, speed: 0.6, armour: 1.1, type: 'shadow', res: { shadow: 40, fire: 30, storm: -20 }, weight: 1, pack: [1, 1], traits: ['stunning', 'summoner'],
      desc: 'Sold the same box to four hundred people. It was a coffin. You have been given a very good seat.' },

    /* 13 The Drowned Library: quiet, inky, vindictive */
    { id: 'library_bookworm', name: 'Bookworm', tag: 'widely read, briefly digested', family: 'beast', biome: 13, hp: 1.0, dmg: 0.92, speed: 0.85, armour: 0.6, type: 'phys', res: { fire: -25, venom: 30 }, weight: 1.2, pack: [2, 3], traits: ['draining'],
      desc: 'Got through philosophy in a week and has been insufferable since.' },
    { id: 'library_grimoire', name: 'Loose grimoire', tag: 'do not read aloud', family: 'aberration', biome: 13, hp: 0.85, dmg: 1.25, speed: 0.75, armour: 0.4, type: 'shadow', res: { shadow: 50, fire: -35, frost: 15 }, weight: 1.1, pack: [2, 3], traits: ['phasing', 'cursing'],
      desc: 'Bound in something with pores. Bites if dog-eared.' },
    { id: 'library_scribe', name: 'Drowned scribe', tag: 'still taking notes', family: 'undead', biome: 13, hp: 1.2, dmg: 1.1, speed: 0.6, armour: 0.7, type: 'venom', res: { venom: 50, frost: 25, fire: 10, storm: -30 }, weight: 1, pack: [1, 3], traits: ['venomous'],
      desc: 'Copied the same page until the ink came up to his chin. Is now working on your obituary.' },
    { id: 'library_catalogue', name: 'Card catalogue', tag: 'filed under T, for teeth', family: 'construct', biome: 13, hp: 1.65, dmg: 1.25, speed: 0.45, armour: 1.9, type: 'phys', res: { venom: 70, storm: 20, fire: -25 }, weight: 0.8, pack: [1, 1], traits: ['armoured', 'stunning'],
      desc: 'Eighty drawers, one of which is empty and has your name on it.' },
    { id: 'library_librarian', name: 'The Librarian', tag: 'she did say quiet', family: 'undead', biome: 13, boss: true, hp: 1.3, dmg: 1.25, speed: 0.6, armour: 1.2, type: 'shadow', res: { shadow: 50, frost: 20, fire: -15 }, weight: 1, pack: [1, 1], traits: ['cursing', 'shielding'],
      desc: 'Four arms, eleven languages, one rule. You are breathing on the first editions.' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  /* ---------- which biome is on a floor ----------
     A run's seed settles each band of ten once, and the next lap round the eight settles it afresh. Nobody meets the first alternate
     until they have been down to floor 2 once: the very first descents are always Potter's Field, and it is as hard as the Pest House to within a few percent. */
  const FIRST_ALT = 2;
  const hash = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b + 11 | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 15, 2246822519); return (h ^ h >>> 16) >>> 0; };
  /* everything that can be down there in one band of ten: the first eight, and whoever says `band` (here and in js/data/areas-*.js, which load later) */
  const alts = {}; let counted = 0; MD.biomesOf = band => { if (counted !== B.length) { counted = B.length; for (let i = 0; i < 8; i++) alts[i] = [i]; B.forEach((b, i) => { if (b && b.band != null) alts[b.band].push(i); }); } return alts[band]; };
  /* first floor a biome can be met on */
  MD.biomeFrom = i => ((B[i] && B[i].band != null ? B[i].band : i) * MD.cfg.biomeFloors) + 1;
  /* how deep a player must have been before a biome can turn up at all */
  MD.biomeNeeds = i => (B[i] && B[i].band === 0 ? FIRST_ALT : MD.biomeFrom(i));
  MD.biomeFor = function (floor, seed, save) {
    const band = Math.max(0, Math.floor((floor - 1) / MD.cfg.biomeFloors)), b = band % 8, all = MD.biomesOf(b); if (all.length < 2 || seed == null) return b;
    if (band === 0 && !(Math.max((save && save.maxFloorEver) || 0, (save && save.best && save.best.floor) || 0) >= FIRST_ALT)) return b;
    return all[hash(seed, band) % all.length];
  };
})(typeof window !== 'undefined' ? window : globalThis);
