/* Marrowdeep armoury: eight more weapon types and the gear that goes with them.
   Loads after items.js and data/disciplines.js, before sim.js and meta.js. Everything is registered through the tables items.js
   exposes; those are read afresh on every roll, so nothing there needs to know about this file.
   Without items.js there is nothing to add to, and it does nothing (some tests load every file in js/data first). */
(function (root) {
  'use strict';
  const MD = root.MD, I = MD.Items; if (!I || MD.Armoury) return;
  const TYPES = ['scythe', 'flail', 'crossbow', 'wand', 'censer', 'bell', 'pickaxe', 'cleaver'];
  const add = (list, items) => { for (const x of items) if (!list.includes(x)) list.push(x); };
  add(MD.WEAPONS, TYPES);
  add(MD.COUNTERS, TYPES.map(t => 'hits_' + t));
  add(MD.ICONS, TYPES);
  MD.Armoury = { types: TYPES, offhands: { dagger: 'Parrying knife', skull: 'Skull', idol: 'Idol', hook: 'Hook' } };

  /* ==================== bases ==================== */
  const B = I.bases;
  const base = (id, slot, type, icon, weight, mods, names) => { B[id] = { id, slot, type, icon, weight, mods, names: names.split('|') }; };

  // mows the whole row and lives off it
  base('scythe', 'weapon', 'scythe', 'scythe', 10, [['weaponDamage', 'add', 2.8], ['attackSpeed', 'more', -7], ['cleave', 'add', 18], ['lifeOnKill', 'add', 0.9]],
    'Bent hay scythe|Parish scythe|Reaping scythe|Barrow scythe|Rib scythe|Harvest moon|Winter scythe|Long silence');
  // the longer it stays on one body the worse it gets
  base('flail', 'weapon', 'flail', 'flail', 10, [['weaponDamage', 'add', 2.7], ['attackSpeed', 'more', -4], ['comboDamage', 'add', 2]],
    'Bucket on a chain|Threshing flail|Iron flail|Bronze censure|Skull and chain|Bishop’s flail|Hailstone flail|Orbiting grief');
  // one slow bolt, and whatever is left of it goes into the next one
  base('crossbow', 'weapon', 'crossbow', 'crossbow', 10, [['weaponDamage', 'add', 3.9], ['attackSpeed', 'more', -22], ['overkill', 'add', 25], ['critMulti', 'add', 20]],
    'Poacher crossbow|Militia crossbow|Steel crossbow|Siege crossbow|Rib crossbow|Royal arbalest|Icicle caster|Final arbalest');
  // more abilities, more often; the staff has the bigger ones
  base('wand', 'weapon', 'wand', 'wand', 10, [['weaponDamage', 'add', 1.3], ['attackSpeed', 'more', 8], ['spellPower', 'add', 2.2], ['cooldownRate', 'inc', 10], ['spellEcho', 'add', 4]],
    'Whittled twig|Hedge wand|Silver wand|Verdigris wand|Finger bone|Gilded wand|Rime wand|Nothing wand');
  // sets fire to things from inside a cloud of its own ward
  base('censer', 'weapon', 'censer', 'censer', 10, [['weaponDamage', 'add', 1.8], ['flatFire', 'add', 0.8], ['burnChance', 'add', 10], ['ward', 'add', 2.2]],
    'Smoking tin|Iron censer|Chapel censer|Bronze thurible|Skull censer|High mass censer|Frost censer|Black smoke');
  // the bound dead do the work, the bell sets the pace
  base('bell', 'weapon', 'bell', 'bell', 10, [['weaponDamage', 'add', 2.4], ['minionDamage', 'inc', 20], ['minionSpeed', 'inc', 8], ['stunChance', 'add', 3]],
    'Goat bell|Leper bell|Chapel bell|Plague bell|Knuckle bell|Cathedral bell|Winter bell|Unheard bell');
  // goes through armour, and finds money on the other side
  base('pickaxe', 'weapon', 'pickaxe', 'pickaxe', 10, [['weaponDamage', 'add', 3], ['attackSpeed', 'more', -7], ['penetration', 'add', 16], ['goldGain', 'inc', 8]],
    'Blunt pickaxe|Quarry pick|Steel pick|Copper seam pick|Femur pick|Goldstrike pick|Ice pick|Bottom of the mine');
  // quick, filthy and conclusive
  base('cleaver', 'weapon', 'cleaver', 'cleaver', 10, [['weaponDamage', 'add', 2.1], ['attackSpeed', 'more', 10], ['poisonChance', 'add', 12], ['executeAt', 'add', 2]],
    'Rusty cleaver|Kitchen cleaver|Butcher cleaver|Tripe cleaver|Jawbone cleaver|Banquet cleaver|Cold cut cleaver|Last supper');

  base('leftknife', 'offhand', 'dagger', 'dagger', 8, [['weaponDamage', 'add', 0.45], ['doubleStrike', 'add', 4], ['dodge', 'add', 1.5]],
    'Paring knife|Left hand knife|Parrying dagger|Swordbreaker|Rib shiv|Duelling dagger|Glass dagger|Other whisper');
  base('colleague', 'offhand', 'skull', 'skull', 8, [['spellPower', 'add', 1.1], ['minionDamage', 'inc', 14], ['resShadow', 'add', 5]],
    'Cracked skull|Clerk’s skull|Polished skull|Copper-capped skull|Carved skull|Gilded skull|Frozen skull|Skull that hums');
  base('saint', 'offhand', 'idol', 'pray', 8, [['ward', 'add', 3], ['resAll', 'add', 3], ['maxHp', 'inc', 4], ['shrinePower', 'inc', 12]],
    'Peg doll saint|Iron saint|Silver saint|Weeping saint|Bone saint|Gilded saint|Glass saint|Saint with no face');
  base('meathook', 'offhand', 'hook', 'claw', 8, [['physDamage', 'inc', 8], ['bleedChance', 'add', 10], ['lifesteal', 'add', 1]],
    'Bent hook|Larder hook|Steel gaff|Boat hook|Rib hook|Cellar hook|Icicle hook|Hook with no wall');

  base('helm_crown', 'helm', 'helm_crown', 'crown', 7, [['armour', 'add', 1.8], ['bossDamage', 'inc', 5], ['minionDamage', 'inc', 6], ['maxHp', 'inc', 2]],
    'Tin crown|Iron circlet|Steel coronet|Laurel crown|Finger bone crown|Pauper king’s crown|Frozen coronet|Crown of no country');
  base('chest_bone', 'chest', 'chest_bone', 'chest', 7, [['armour', 'add', 4], ['thorns', 'add', 1.1], ['thornsPct', 'add', 6], ['maxHp', 'add', 1.5]],
    'Rat rib vest|Iron rib harness|Steel rib cage|Bronze rib cage|Ox rib harness|Reliquary ribs|Ice rib harness|Someone’s ribs');
  base('gloves_claws', 'gloves', 'gloves_claws', 'claw', 7, [['armour', 'add', 1.2], ['weaponDamage', 'add', 0.12], ['bleedChance', 'add', 3]],
    'Nail gloves|Iron claws|Steel talons|Bronze talons|Badger claws|Gilded nails|Ice talons|Night claws');
  base('boots_spurs', 'boots', 'boots_spurs', 'boots', 7, [['armour', 'add', 1.7], ['moveSpeed', 'inc', 4], ['openerDamage', 'inc', 10]],
    'Nailed clogs|Iron spurs|Rider boots|Bronze spurs|Knuckle spurs|Cavalier boots|Ice cleats|Boots of the pale rider');
  base('bandolier', 'belt', 'bandolier', 'flask', 8, [['flatFire', 'add', 0.45], ['cooldownRate', 'inc', 3], ['armour', 'add', 1]],
    'Bottle belt|Powder belt|Grenadier belt|Alchemist belt|Bone vial belt|Embalmer belt|Frost vial belt|Belt of bad ideas');
  base('vial', 'amulet', 'vial', 'vial', 8, [['lifesteal', 'add', 0.5], ['poisonChance', 'add', 4], ['venomDamage', 'inc', 4]],
    'Murky vial|Tin vial|Blood vial|Snake vial|Marrow vial|Royal poison|Cold vial|Vial of evening');
  base('key', 'amulet', 'key', 'key', 7, [['marrowGain', 'inc', 4], ['chestChance', 'add', 4], ['itemFind', 'inc', 5]],
    'Bent key|Iron key|Vestry key|Copper key|Finger bone key|Treasury key|Glass key|Key to nothing');
  base('coil', 'ring', 'coil', 'ring', 8, [['spellPower', 'add', 0.6], ['cooldownRate', 'inc', 3]],
    'Wire ring|Iron coil|Silver coil|Copper coil|Vertebra ring|Gold serpent|Frost coil|Ring around nothing');

  const typeName = I.typeName;
  I.typeName = item => item && item.slot === 'offhand' && MD.Armoury.offhands[item.type] || typeName(item);

  /* ==================== affixes ====================
     Same arithmetic as items.js. Most join two halves of one build or trade something away, so none is a copy of an old one. */
  const LET = { W: 'weapon', O: 'offhand', H: 'helm', C: 'chest', G: 'gloves', B: 'boots', L: 'belt', A: 'amulet', R: 'ring' }, A = I.affixes;
  const affix = (kind, id, slots, names, mods, minLvl) => { const sl = {}; for (const p of slots.split(' ')) sl[LET[p[0]]] = +p.slice(1); A[id] = { id, kind, slots: sl, names: names.split('|'), mods, minLvl: minLvl || 1 }; };
  const pre = affix.bind(null, 'prefix'), suf = affix.bind(null, 'suffix');

  // bargains: more than your share of one thing, paid for with another
  pre('glass', 'W3 A3 R3', 'Brittle|Glass|Eggshell', [['allDamage', 'inc', 7], ['maxHp', 'inc', -3]]);
  pre('leaden', 'W5 G3', 'Leaden|Ponderous|Geological', [['weaponDamage', 'add', 1], ['attackSpeed', 'inc', -2]]);
  pre('feral', 'W4 G4 B2', 'Unkempt|Feral|Rabid', [['attackSpeed', 'inc', 4.5], ['armour', 'inc', -5]]);
  pre('reckless', 'W4 G3 R3', 'Careless|Reckless|Suicidal', [['critMulti', 'add', 13], ['damageTaken', 'inc', 1.5]], 6);
  pre('doomed', 'W3 C3 A3', 'Doomed|Condemned|Already dead', [['desperateDamage', 'inc', 10], ['lastStand', 'add', 2]]);
  // two halves of one ailment
  pre('arterial', 'W4 G3', 'Weeping|Arterial|Exsanguinating', [['bleedChance', 'add', 3], ['bleedPower', 'inc', 7]]);
  pre('septic', 'W4 G3 O2', 'Infected|Septic|Gangrenous', [['poisonChance', 'add', 3], ['poisonPower', 'inc', 7]]);
  pre('ashen', 'W4 G3 R2', 'Ashen|Embered|Volcanic', [['burnChance', 'add', 2.5], ['flatFire', 'add', 0.45]]);
  pre('stiff', 'W3 O3 R2', 'Numb|Stiff|Frozen solid', [['chillPower', 'inc', 9], ['frostDamage', 'inc', 6]]);
  pre('overloaded', 'W3 O3 R2', 'Twitching|Overloaded|Unearthed', [['shockPower', 'inc', 9], ['stormDamage', 'inc', 6]]);
  // knowing your enemy
  pre('pious', 'W4 A3 R2', 'Pious|Consecrated|Exorcising', [['vsUndead', 'inc', 8], ['vsDemon', 'inc', 8]]);
  pre('hunting', 'W4 A3 B2', 'Hunting|Trapping|Taxidermist’s', [['vsBeast', 'inc', 8], ['vsAberration', 'inc', 8]]);
  pre('dismantling', 'W4 A3 G2', 'Prying|Dismantling|Iconoclastic', [['vsConstruct', 'inc', 8], ['vsHeretic', 'inc', 8]]);
  pre('titled', 'W3 H4 A3', 'Duelling|Titled|Regicidal', [['bossDamage', 'inc', 6], ['eliteDamage', 'inc', 5]], 5);
  // standing still
  pre('braced', 'O6 G4', 'Braced|Riveted|Welded', [['blockPower', 'add', 2.5], ['block', 'add', 1.2]]);
  pre('bristling', 'O4 C5 H3', 'Bristling|Spined|Porcupine', [['thorns', 'add', 0.9], ['armour', 'add', 1.1]]);
  pre('knitting', 'O4 C4 H3', 'Closing|Knitting|Seamless', [['wardRegen', 'add', 0.5], ['ward', 'add', 1.4]], 8);
  pre('thriving', 'C4 L4 R3', 'Thriving|Regrowing|Troublingly alive', [['regenPct', 'add', 0.12], ['maxHp', 'add', 1.4]], 10);
  pre('starved', 'W3 C3 L4', 'Hungry|Starved|Bottomless', [['killHealPct', 'add', 0.6]], 6);
  // the thinking dead
  pre('frugal', 'O5 H4 A3', 'Frugal|Stingy|Tight-fisted', [['manaCost', 'inc', -3.5], ['manaRegen', 'add', 0.14]]);
  pre('unhurried', 'O3 H3 C2 A3', 'Unhurried|Drawn-out|Interminable', [['buffDuration', 'inc', 8], ['mana', 'add', 2.5]]);
  pre('etched', 'W5 G3 A3', 'Etched|Spellworn|Conjoined', [['spellDamage', 'inc', 5], ['attackDamage', 'inc', 3.5]]);
  pre('starlit', 'O4 H4 C3 A2', 'Moonlit|Starlit|Heavenly', [['ward', 'add', 1.6], ['spellPower', 'add', 0.6]]);
  pre('haunted', 'W3 O5 H4 R3', 'Haunted|Possessed|Overcrowded', [['minionDamage', 'inc', 6], ['shadowDamage', 'inc', 5]]);
  // getting about
  pre('lunging', 'B7', 'Lunging|Charging|Headlong', [['moveSpeed', 'inc', 3], ['openerDamage', 'inc', 8]]);
  pre('gilded', 'L4 R4 A3 G2', 'Moneyed|Gilded|Embezzled', [['goldGain', 'inc', 5], ['marrowGain', 'inc', 3]]);

  suf('brawler', 'W3 G4 L3 R4', 'the scuffle|the duel|the feud', [['might', 'add', 1.2], ['finesse', 'add', 1.2]]);
  suf('abbot', 'O4 H5 A4 R3', 'the novice|the abbot|the archbishop', [['wit', 'add', 1.2], ['resolve', 'add', 1.2]]);
  suf('survivor', 'C4 B3 L4 R3', 'the survivor|the lone heir|the last tenant', [['vigor', 'add', 1.2], ['luck', 'add', 1.2]]);
  suf('badcompany', 'H3 B3 L3 A3', 'bad company|the wanted list|the firing squad', [['eliteChance', 'add', 1.2], ['eliteDamage', 'inc', 8]], 5);
  suf('tribute', 'H3 L3 R4', 'tribute|the ransom|the royal tomb', [['bossMarrow', 'inc', 9], ['bossDamage', 'inc', 3]], 5);
  suf('lastwill', 'H2 C3 A3 R3', 'the last will|probate|the inheritance', [['deathMarrow', 'add', 1.6]]);
  suf('pews', 'O4 H3 B2', 'the pew|the sermon|the small miracle', [['shrinePower', 'inc', 10], ['resAll', 'add', 1.2]]);
  suf('looselids', 'B4 G3 L3', 'loose lids|the locksmith|the open vault', [['chestChance', 'add', 2.5], ['trapDodge', 'add', 3]]);
  suf('omens', 'H4 A4 R2', 'second helpings|good omens|destiny', [['boonRarity', 'inc', 8]]);
  suf('haggling', 'L3 R3 A2', 'haggling|the ledger|the auditor', [['thrift', 'add', 0.7], ['enhanceThrift', 'add', 1.5]], 10);
  suf('dozing', 'H2 C3 L3', 'dozing|the long nap|hibernation', [['offlineRate', 'add', 0.6], ['restHeal', 'add', 1.5]]);
  suf('bandages', 'C4 L4 A2 O2', 'bandages|the nurse|the miracle cure', [['healPower', 'inc', 5], ['flaskHeal', 'add', 2.5]]);
  suf('secondwind', 'C4 L3 A2', 'second wind|unfinished business|the reluctant corpse', [['reviveHp', 'add', 6], ['maxHp', 'add', 1.6]], 8);
  suf('crowds', 'W5 G3', 'the crowd|the queue|the stampede', [['cleave', 'add', 3], ['lifeOnKill', 'add', 0.7]]);
  suf('smallgaps', 'W5 G3 R3', 'small gaps|the loose rivet|the keyhole', [['penetration', 'add', 1.6], ['critChance', 'add', 0.55]]);
  suf('scaffold', 'W4', 'the block|the scaffold|the packed square', [['executeAt', 'add', 0.9], ['overkill', 'add', 5]], 12);
  suf('drumming', 'W4 G4', 'the drum|the metronome|the heartbeat', [['comboDamage', 'add', 0.45], ['attackSpeed', 'inc', 1.4]]);
  suf('ambush', 'W4 B3 R2', 'the doorway|the dark corner|the surprise party', [['openerDamage', 'inc', 8], ['critMulti', 'add', 4]]);
  suf('spite', 'O4 C3 L2', 'spite|the grudge holder|retaliation', [['thornsPct', 'add', 5], ['stunResist', 'add', 3]]);
  suf('badweather', 'O3 H4 C4 B4 L2 R3', 'bad weather|the squall|the drowned bell', [['resStorm', 'add', 4.5], ['resFrost', 'add', 4.5]]);
  suf('cremation', 'O3 H4 C4 B4 L2 R3', 'cinders|the crematorium|the eclipse', [['resFire', 'add', 4.5], ['resShadow', 'add', 4.5]]);
  suf('wakes', 'O4 H4 C3', 'the wake|the procession|the full pew', [['minionGuard', 'add', 1.4], ['minionDamage', 'inc', 5]], 5);
  suf('nightwatch', 'O5 H3 A2', 'late study|the night watch|the all-nighter', [['lightRadius', 'inc', 5], ['disciplineGain', 'inc', 2.5]]);
  suf('sidestep', 'B7 C2', 'the side door|the back stairs|the missed appointment', [['dodge', 'add', 0.7], ['moveSpeed', 'inc', 2.5]]);
  suf('coldfeet', 'W4 G3 O2', 'stiff joints|cold feet|the permafrost', [['chillChance', 'add', 3.5], ['stunChance', 'add', 0.8]]);
  suf('talltree', 'W4 G3 R2', 'frayed nerves|the tall tree|the lightning field', [['shockChance', 'add', 3], ['flatStorm', 'add', 0.45]]);
  suf('dusk', 'W3 A3 R3', 'dusk|midnight|the last candle', [['shadowDamage', 'inc', 5], ['lifesteal', 'add', 0.2]], 5);
  suf('litany', 'O4 H3 A2', 'the litany|the refrain|the full chorus', [['spellEcho', 'add', 1.2], ['mana', 'add', 2.5]], 10);
  suf('stillpool', 'O4 H4 A3', 'clear thought|the still pool|the open sky', [['manaRegen', 'add', 0.14], ['cooldownRate', 'inc', 2.5]]);

  /* ==================== mythic uniques ==================== */
  const U = I.uniques;
  const uniq = (id, baseId, minLvl, name, flavour, mods) => { U[id] = { id, base: baseId, slot: B[baseId].slot, minLvl, name, flavour, mods, icon: B[baseId].icon }; };

  uniq('rentday', 'scythe', 6, 'Rent day', 'Everyone in the field owes something.', [['weaponDamage', 'add', 2.2], ['cleave', 'add', 30], ['lifeOnKill', 'add', 3], ['goldGain', 'inc', 30]]);
  uniq('lastsheaf', 'scythe', 26, 'The last sheaf', 'They leave one standing for luck. You did not.', [['weaponDamage', 'add', 2.4], ['ks_executioner', 'add', 1], ['cleave', 'add', 20], ['killRage', 'add', 4], ['maxHp', 'inc', -12]]);
  uniq('quietmower', 'scythe', 44, 'The quiet mower', 'No horse. No noise. No lawn to speak of.', [['weaponDamage', 'add', 2], ['flatShadow', 'add', 1.6], ['shadowDamage', 'inc', 35], ['cleave', 'add', 30], ['overkill', 'add', 50]]);
  uniq('secondthoughts', 'flail', 8, 'Second thoughts', 'The first swing is only a question.', [['weaponDamage', 'add', 2], ['comboDamage', 'add', 6], ['attackSpeed', 'inc', 10], ['stunChance', 'add', 5]]);
  uniq('everyoneturn', 'flail', 28, 'Everyone gets a turn', 'It goes round. So does the room.', [['weaponDamage', 'add', 2.2], ['block', 'add', 10], ['thornsPct', 'add', 50], ['armour', 'inc', 30], ['comboDamage', 'add', 4]]);
  uniq('griefchain', 'flail', 42, 'Grief, on a chain', 'You keep throwing it away. It keeps coming back.', [['weaponDamage', 'add', 2.6], ['comboDamage', 'add', 8], ['bossDamage', 'inc', 40], ['attackSpeed', 'inc', -10]]);
  uniq('returned', 'crossbow', 8, 'Returned to sender', 'Postage was paid in full.', [['weaponDamage', 'add', 3], ['openerDamage', 'inc', 90], ['overkill', 'add', 45], ['critMulti', 'add', 35]]);
  uniq('onegoodshot', 'crossbow', 32, 'One good shot', 'There was no budget for a second.', [['weaponDamage', 'add', 4], ['ks_perfectEdge', 'add', 1], ['critChance', 'add', 16], ['penetration', 'add', 30], ['attackSpeed', 'more', -12]]);
  uniq('castleletter', 'crossbow', 46, 'A letter to the castle', 'It is on fire, which is most of the message.', [['weaponDamage', 'add', 1.8], ['flatFire', 'add', 2], ['burnChance', 'add', 35], ['ks_wildfire', 'add', 1], ['fireDamage', 'inc', 35]]);
  uniq('baton', 'wand', 8, 'The conductor is dead', 'Nobody has told the orchestra.', [['weaponDamage', 'add', 0.8], ['spellPower', 'add', 3], ['spellEcho', 'add', 16], ['cooldownRate', 'inc', 20], ['mana', 'add', 8]]);
  uniq('chalkstub', 'wand', 24, 'Stub of chalk', 'Every circle in the parish was drawn with it. Two of them worked.', [['spellPower', 'add', 2.4], ['ks_timeDebt', 'add', 1], ['manaCost', 'inc', -20], ['spellDamage', 'inc', 35], ['wit', 'add', 5]]);
  uniq('indexfinger', 'wand', 40, 'Somebody’s index finger', 'It points, and things happen over there.', [['weaponDamage', 'add', 1.6], ['ks_thunderhead', 'add', 1], ['flatStorm', 'add', 2], ['attackSpeed', 'inc', 15], ['shockChance', 'add', 20]]);
  uniq('vespers', 'censer', 8, 'Vespers', 'The smoke always arrives before the prayer.', [['weaponDamage', 'add', 1.4], ['flatFire', 'add', 1.4], ['ward', 'add', 5], ['wardRegen', 'add', 4], ['burnChance', 'add', 15]]);
  uniq('bishopcough', 'censer', 28, 'The bishop’s cough', 'He blessed nine thousand people. The tenth was the smoke.', [['weaponDamage', 'add', 2], ['burnChance', 'add', 25], ['poisonChance', 'add', 25], ['statusDuration', 'inc', 45], ['ks_plague', 'add', 1], ['maxHp', 'inc', -12]]);
  uniq('houseofash', 'censer', 44, 'House of ash', 'Swept daily. Still ash.', [['flatFire', 'add', 2], ['ks_vampire', 'add', 1], ['lifesteal', 'add', 2.5], ['burnPower', 'inc', 60], ['fireDamage', 'inc', 30]]);
  uniq('deadringer', 'bell', 8, 'Dead ringer', 'It sounds exactly like him.', [['weaponDamage', 'add', 1.6], ['minionCount', 'add', 1], ['minionSpeed', 'inc', 35], ['stunChance', 'add', 6]]);
  uniq('passingbell', 'bell', 26, 'The passing bell', 'Nine strokes for a man, six for a woman, one for the bill.', [['spellPower', 'add', 2], ['minionCount', 'add', 2], ['minionGuard', 'add', 18], ['maxHp', 'inc', 18], ['attackDamage', 'inc', -20]]);
  uniq('noanswer', 'bell', 42, 'No answer', 'You rang. Something down there let it ring.', [['weaponDamage', 'add', 2.8], ['ks_loneWolf', 'add', 1], ['minionCount', 'add', 2], ['stunChance', 'add', 10], ['shadowDamage', 'inc', 35]]);
  uniq('motherlode', 'pickaxe', 10, 'Motherlode', 'She was down there somewhere.', [['weaponDamage', 'add', 2.4], ['goldGain', 'more', 25], ['chestChance', 'add', 15], ['itemFind', 'inc', 35], ['penetration', 'add', 10]]);
  uniq('canary', 'pickaxe', 22, 'The canary’s opinion', 'It stopped singing. That was the opinion.', [['weaponDamage', 'add', 2.4], ['trapDodge', 'add', 40], ['resVenom', 'add', 35], ['dodge', 'add', 7], ['critChance', 'add', 9]]);
  uniq('bedrock', 'pickaxe', 40, 'Argument with bedrock', 'Bedrock has conceded several points.', [['weaponDamage', 'add', 3], ['penetration', 'add', 50], ['vsConstruct', 'inc', 60], ['comboDamage', 'add', 4]]);
  uniq('sundayroast', 'cleaver', 8, 'The Sunday roast', 'Serves six. Has served six.', [['weaponDamage', 'add', 2], ['killHealPct', 'add', 5], ['executeAt', 'add', 9], ['vigor', 'add', 4]]);
  uniq('neverwashed', 'cleaver', 22, 'Never been washed', 'The flavour is historical.', [['weaponDamage', 'add', 1.8], ['poisonChance', 'add', 45], ['poisonPower', 'inc', 50], ['healPower', 'inc', -20]]);
  uniq('housespecial', 'cleaver', 38, 'House special', 'Do not ask what is in it. Ask who.', [['weaponDamage', 'add', 2], ['ks_openWounds', 'add', 1], ['bleedChance', 'add', 25], ['poisonChance', 'add', 25], ['attackSpeed', 'inc', 12]]);

  uniq('otherhand', 'leftknife', 10, 'What the other hand was doing', 'Nobody was watching it. That was the idea.', [['weaponDamage', 'add', 0.7], ['doubleStrike', 'add', 18], ['critChance', 'add', 5]]);
  uniq('apology', 'leftknife', 30, 'The sincere apology', 'Delivered in person, between two ribs.', [['ks_ghostStep', 'add', 1], ['dodge', 'add', 9], ['critMulti', 'add', 60], ['openerDamage', 'inc', 30]]);
  uniq('goodlistener', 'colleague', 12, 'The better listener', 'He was funnier alive, but he interrupted.', [['minionCount', 'add', 1], ['resShadow', 'add', 20], ['xpGain', 'inc', 25], ['masteryGain', 'inc', 30]]);
  uniq('secondopinion', 'colleague', 32, 'Second opinion', 'It is always “run”.', [['spellPower', 'add', 1.8], ['boonChoices', 'add', 1], ['boonRerolls', 'add', 2], ['dodge', 'add', 6]]);
  uniq('lostcause', 'saint', 14, 'Patron of lost causes', 'Business has never been better.', [['revives', 'add', 1], ['reviveHp', 'add', 40], ['desperateDamage', 'inc', 40], ['ward', 'add', 1.5]]);
  uniq('smallgod', 'saint', 34, 'A very small god', 'It can manage one thing, and it is not going to say which.', [['shrinePower', 'inc', 120], ['resAll', 'add', 15], ['ward', 'add', 6], ['marrowGain', 'inc', 15]]);
  uniq('gotaway', 'meathook', 16, 'The one that got away', 'It got as far as the ceiling.', [['physDamage', 'inc', 22], ['lifesteal', 'add', 2.5], ['bleedChance', 'add', 25], ['overkill', 'add', 40]]);
  uniq('coatrack', 'meathook', 36, 'Where the coats were', 'Eleven hooks, eleven coats, no guests.', [['ks_berserk', 'add', 1], ['attackSpeed', 'inc', 15], ['killHealPct', 'add', 4], ['maxHp', 'inc', -12]]);
  uniq('tabletop', 'shield', 18, 'Table, upended', 'Dinner can wait.', [['armour', 'add', 3], ['blockPower', 'add', 20], ['block', 'add', 7], ['flaskCharges', 'add', 1], ['restHeal', 'add', 20]]);
  uniq('lightout', 'lamp', 36, 'Lantern with the light out', 'You learn the corners by heart.', [['lightRadius', 'inc', -45], ['shadowDamage', 'inc', 50], ['openerDamage', 'inc', 60], ['dodge', 'add', 9], ['critChance', 'add', 6]]);
  uniq('feedingeight', 'grimoire', 8, 'Feeding eight', 'Crossed out. Feeding seven. Crossed out.', [['spellPower', 'add', 2], ['spellDamage', 'inc', 25], ['killHealPct', 'add', 4], ['flaskHeal', 'add', 30]]);

  uniq('papercrown', 'helm_crown', 8, 'Paper crown', 'From a better party.', [['luck', 'add', 6], ['boonChoices', 'add', 1], ['boonRarity', 'inc', 40]]);
  uniq('electedking', 'helm_crown', 34, 'Crown of the elected king', 'There was one vote. He is wearing it.', [['bossDamage', 'inc', 30], ['bossMarrow', 'inc', 50], ['minionCount', 'add', 1], ['minionDamage', 'inc', 25]]);
  uniq('diver', 'helm_plate', 24, 'Diver’s helmet, full', 'The water was in it when they pulled him up.', [['armour', 'add', 4], ['regenPct', 'add', 1.5], ['resFrost', 'add', 35], ['maxHp', 'inc', 12], ['moveSpeed', 'inc', -10]]);
  uniq('cleverhat', 'helm_cloth', 14, 'The cleverest hat', 'It has a point.', [['wit', 'add', 8], ['cooldownRate', 'inc', 18], ['manaRegen', 'add', 0.8], ['masteryGain', 'inc', 30]]);
  uniq('spareribs', 'chest_bone', 16, 'Spare ribs', 'In an emergency, breathe with these.', [['thorns', 'add', 4], ['thornsPct', 'add', 50], ['maxHp', 'add', 8], ['lastStand', 'add', 18]]);
  uniq('emptycage', 'chest_bone', 38, 'The empty cage', 'Whatever lived in it left quietly and wiped its feet.', [['minionCount', 'add', 2], ['minionGuard', 'add', 15], ['minionSpeed', 'inc', 25], ['attackDamage', 'inc', -15]]);
  uniq('laundryday', 'chest_leather', 28, 'Laundry day', 'None of it is yours. That was the plan, anyway.', [['maxHp', 'add', 6], ['lifesteal', 'add', 2], ['bleedPower', 'inc', 50], ['killRage', 'add', 4]]);
  uniq('ninthlife', 'gloves_claws', 10, 'Nine lives, one left', 'The first eight were research.', [['revives', 'add', 1], ['critChance', 'add', 4], ['attackSpeed', 'inc', 8]]);
  uniq('scratchmine', 'gloves_claws', 32, 'You scratch mine', 'Nobody has ever scratched yours.', [['weaponDamage', 'add', 0.8], ['bleedChance', 'add', 30], ['bleedPower', 'inc', 40], ['doubleStrike', 'add', 14], ['armour', 'inc', -20]]);
  uniq('handshake', 'gloves_plate', 26, 'A firm handshake', 'He never got the hand back.', [['armour', 'add', 3], ['might', 'add', 6], ['stunChance', 'add', 9], ['blockPower', 'add', 12], ['bossDamage', 'inc', 25]]);
  uniq('clerkfingers', 'gloves_cloth', 12, 'The clerk’s fingers', 'The ink goes all the way up.', [['spellPower', 'add', 1.6], ['thrift', 'add', 5], ['enhanceThrift', 'add', 25], ['goldGain', 'inc', 30]]);
  uniq('ownfuneral', 'boots_spurs', 12, 'Late for his own', 'He made it in the end. Everyone does.', [['moveSpeed', 'inc', 30], ['openerDamage', 'inc', 50], ['ks_reaper', 'add', 1], ['dodge', 'add', 3]]);
  uniq('kickedit', 'boots_spurs', 34, 'Kicked the bucket', 'The bucket kicked back.', [['armour', 'add', 2], ['stunChance', 'add', 8], ['overkill', 'add', 50], ['attackDamage', 'inc', 20], ['executeAt', 'add', 4]]);
  uniq('barefoot', 'boots_cloth', 20, 'Barefoot, eventually', 'The stairs kept the shoes.', [['ward', 'add', 5], ['dodge', 'add', 8], ['regenPct', 'add', 1], ['moveSpeed', 'inc', 20], ['armour', 'inc', -20]]);
  uniq('insideout', 'chest_cloth', 26, 'Robe worn inside out', 'It keeps the pockets private.', [['ward', 'add', 4], ['mana', 'add', 10], ['manaCost', 'inc', -18], ['spellEcho', 'add', 8]]);
  uniq('clayfeet', 'boots_plate', 10, 'Feet of clay', 'Excellent feet. Terrible swimmer.', [['armour', 'add', 4], ['stunResist', 'add', 40], ['block', 'add', 5], ['vigor', 'add', 5]]);
  uniq('onehole', 'helm_leather', 32, 'Bag with one eyehole', 'Cut in a hurry, by somebody else.', [['critChance', 'add', 8], ['openerDamage', 'inc', 45], ['bossDamage', 'inc', 25], ['lightRadius', 'inc', -20]]);
  uniq('borrowedteeth', 'beads', 12, 'String of borrowed teeth', 'They are all on loan. Nobody has asked for one back.', [['minionDamage', 'inc', 30], ['spellDamage', 'inc', 25], ['killHealPct', 'add', 3], ['mana', 'add', 6]]);
  uniq('oneofeach', 'bandolier', 14, 'One of each', 'The labels washed off. Dealer’s choice.', [['flatFrost', 'add', 0.7], ['flatStorm', 'add', 0.7], ['chillChance', 'add', 12], ['shockChance', 'add', 12], ['burnChance', 'add', 12], ['statusDuration', 'inc', 25]]);
  uniq('donotshake', 'bandolier', 36, 'Do not shake', 'Underlined twice, in two different hands.', [['flatFire', 'add', 1], ['fireDamage', 'inc', 40], ['overkill', 'add', 60], ['burnPower', 'inc', 50], ['damageTaken', 'inc', 6]]);
  uniq('usedonce', 'belt', 30, 'Used once', 'One careful owner.', [['maxHp', 'add', 7], ['executeAt', 'add', 7], ['lastStand', 'add', 18], ['resolve', 'add', 5]]);
  uniq('belfryrope', 'sash', 22, 'The belfry rope', 'Pull it and count who turns up.', [['minionCount', 'add', 1], ['minionSpeed', 'inc', 30], ['stunResist', 'add', 40], ['ward', 'add', 4]]);
  uniq('withmeals', 'vial', 18, 'To be taken with meals', 'Three drops, it said. He took the bottle.', [['poisonChance', 'add', 15], ['poisonPower', 'inc', 60], ['venomDamage', 'inc', 35], ['lifesteal', 'add', 2.5], ['maxHp', 'inc', -5]]);
  uniq('mixedtears', 'vial', 36, 'Tears, assorted', 'Some of them are even yours.', [['ks_vampire', 'add', 1], ['healPower', 'inc', 35], ['lifesteal', 'add', 2], ['ward', 'add', 4]]);
  uniq('burnedhouse', 'key', 10, 'Key to a house that burned', 'It still fits the door. The door is all there is.', [['chestChance', 'add', 25], ['secretChance', 'add', 25], ['itemFind', 'inc', 45], ['trapDodge', 'add', 25]]);
  uniq('cellarkey', 'key', 34, 'The cellar key', 'Mother said never. Mother is down there.', [['startFloor', 'add', 2], ['eliteChance', 'add', 10], ['eliteDamage', 'inc', 45], ['marrowGain', 'more', 12]]);
  uniq('wolftooth', 'charm', 26, 'Lucky tooth', 'It was not lucky for the wolf.', [['luck', 'add', 8], ['critChance', 'add', 5], ['critMulti', 'add', 45], ['vsBeast', 'inc', 40]]);
  uniq('earworm', 'coil', 14, 'The tune that will not leave', 'You have been humming it for three floors.', [['spellPower', 'add', 0.8], ['spellEcho', 'add', 12], ['cooldownRate', 'inc', 15], ['spellDamage', 'inc', 25]]);
  uniq('deadcurrent', 'coil', 36, 'Dead current', 'He is still holding the wire. This is the wire.', [['flatStorm', 'add', 1.8], ['stormDamage', 'inc', 35], ['shockChance', 'add', 15], ['shockPower', 'inc', 50]]);
  uniq('lastnail', 'band', 26, 'The last nail', 'It was holding up more than you would think.', [['physDamage', 'inc', 25], ['penetration', 'add', 15], ['desperateDamage', 'inc', 50], ['might', 'add', 4]]);
  uniq('snakeeyes', 'eyering', 12, 'Snake eyes', 'The house always wins. This was taken from the house.', [['doubleStrike', 'add', 10], ['luck', 'add', 6], ['critMulti', 'add', 22], ['goldGain', 'inc', 22]]);
  uniq('executor', 'signet', 30, 'The executor’s seal', 'Everything goes to the executor.', [['deathMarrow', 'add', 20], ['bossMarrow', 'inc', 45], ['executeAt', 'add', 7], ['luck', 'add', 4]]);
  uniq('everyonebefore', 'knot', 36, 'Ring of everyone before you', 'They all left advice. Most of it is “don’t”.', [['disciplineGain', 'inc', 30], ['masteryGain', 'inc', 30], ['might', 'add', 5], ['vigor', 'add', 5], ['wit', 'add', 5]]);

  /* ==================== sets: percentages only, since a set bonus has no item level ==================== */
  const T = I.sets;
  const set = (id, name, desc, pieces, bonuses) => { T[id] = { id, name, desc, pieces: Object.fromEntries(Object.entries(pieces).map(([slot, v]) => [slot, { slot, base: v[0], name: v[1] }])), bonuses }; };

  set('harvesthome', 'Harvest home', 'Bring everything in before dark.',
    { weapon: ['scythe', 'The gleaner'], helm: ['helm_leather', 'Straw hat'], gloves: ['gloves_claws', 'Threshing hooks'], belt: ['belt', 'Baling twine'], boots: ['boots_leather', 'Field boots'] },
    { 2: [['cleave', 'add', 12], ['goldGain', 'inc', 15]], 3: [['killHealPct', 'add', 2], ['attackDamage', 'inc', 22]], 4: [['ks_executioner', 'add', 1], ['overkill', 'add', 40]] });
  set('pendulum', 'The pendulum', 'It has not stopped since the funeral.',
    { weapon: ['flail', 'Tock'], offhand: ['shield', 'Tick'], helm: ['helm_plate', 'Clock face'], gloves: ['gloves_plate', 'Winding hands'], boots: ['boots_plate', 'Counterweights'] },
    { 2: [['comboDamage', 'add', 1.5], ['block', 'add', 5]], 3: [['stunChance', 'add', 4], ['blockPower', 'add', 12]], 4: [['ks_unmoving', 'add', 1], ['comboDamage', 'add', 3], ['attackSpeed', 'more', 8]] });
  set('longshot', 'The long shot', 'A hundred to one. Somebody took the bet.',
    { weapon: ['crossbow', 'The odds'], helm: ['helm_leather', 'Squint'], boots: ['boots_spurs', 'Head start'], amulet: ['charm', 'Most of a rabbit'], ring: ['eyering', 'The good eye'] },
    { 2: [['openerDamage', 'inc', 35], ['critChance', 'add', 4]], 3: [['overkill', 'add', 40], ['penetration', 'add', 12]], 4: [['critMulti', 'add', 45], ['openerDamage', 'more', 35]] });
  set('lastlesson', 'The last lesson', 'Class was dismissed. So was the teacher.',
    { weapon: ['wand', 'Pointer'], offhand: ['grimoire', 'Register of absences'], helm: ['helm_cloth', 'Mortarboard'], gloves: ['gloves_cloth', 'Chalky cuffs'], ring: ['coil', 'Detention'] },
    { 2: [['cooldownRate', 'inc', 12], ['spellEcho', 'add', 5]], 3: [['spellDamage', 'inc', 30], ['manaCost', 'inc', -12]], 4: [['ks_timeDebt', 'add', 1], ['spellDamage', 'more', 18]] });
  set('eveningmass', 'Evening mass', 'Standing room only. Lying room later.',
    { weapon: ['censer', 'Holy smoke'], offhand: ['saint', 'The front row'], helm: ['helm_cloth', 'Choir cap'], chest: ['chest_cloth', 'Second best vestment'], amulet: ['beads', 'Counted twice'] },
    { 2: [['ward', 'inc', 25], ['burnChance', 'add', 10]], 3: [['wardRegen', 'add', 2.5], ['fireDamage', 'inc', 25]], 4: [['ks_vampire', 'add', 1], ['lifesteal', 'add', 2], ['burnPower', 'more', 25]] });
  set('ninthbell', 'The ninth bell', 'The first eight were warnings.',
    { weapon: ['bell', 'Number nine'], offhand: ['colleague', 'The bellringer'], helm: ['helm_crown', 'Ring of candles'], chest: ['chest_bone', 'Belfry'], ring: ['knot', 'Loop of bell rope'] },
    { 2: [['minionDamage', 'inc', 30], ['stunChance', 'add', 3]], 3: [['minionCount', 'add', 1], ['maxHp', 'inc', 12]], 4: [['ks_legion', 'add', 1], ['minionGuard', 'add', 12], ['minionSpeed', 'inc', 15]] });
  set('stakedclaim', 'The staked claim', 'Everything under this hill, and the hill.',
    { weapon: ['pickaxe', 'First refusal'], helm: ['helm_plate', 'Hat with a candle on'], belt: ['belt', 'Tool belt'], amulet: ['key', 'Strongbox key'], ring: ['signet', 'Fool’s signet'] },
    { 2: [['goldGain', 'inc', 25], ['penetration', 'add', 8]], 3: [['chestChance', 'add', 12], ['armour', 'inc', 25]], 4: [['ks_miser', 'add', 1], ['goldGain', 'more', 20]] });
  set('backkitchen', 'The back kitchen', 'The inspector came round. He is in the stew.',
    { weapon: ['cleaver', 'Chef’s favourite'], offhand: ['meathook', 'Larder rail'], gloves: ['gloves_leather', 'Oven gloves'], belt: ['bandolier', 'Spice rack'], amulet: ['vial', 'Stock'] },
    { 2: [['poisonChance', 'add', 12], ['killHealPct', 'add', 2]], 3: [['executeAt', 'add', 4], ['poisonPower', 'inc', 35]], 4: [['ks_plague', 'add', 1], ['attackDamage', 'more', 15]] });
  set('understudy', 'The understudy', 'Knows every part. Has been waiting.',
    { weapon: ['sword', 'Stage left'], offhand: ['leftknife', 'Stage right'], helm: ['helm_leather', 'The other mask'], chest: ['chest_leather', 'Borrowed costume'], boots: ['boots_leather', 'Quick exit'] },
    { 2: [['doubleStrike', 'add', 6], ['dodge', 'add', 3]], 3: [['attackSpeed', 'inc', 12], ['critChance', 'add', 5]], 4: [['ks_ghostStep', 'add', 1], ['doubleStrike', 'add', 10], ['dodge', 'add', 5]] });
  set('emptychair', 'The empty chair', 'Set a place for it. It is only polite.',
    { offhand: ['saint', 'Guest of honour'], helm: ['helm_crown', 'Party hat'], chest: ['chest_leather', 'Best coat'], amulet: ['locket', 'The missing face'], ring: ['band', 'Napkin ring'] },
    { 2: [['resAll', 'add', 6], ['maxHp', 'inc', 10]], 3: [['healPower', 'inc', 20], ['attackSpeed', 'inc', 12]], 4: [['ks_loneWolf', 'add', 1], ['minionCount', 'add', 1], ['damageTaken', 'more', -10]] });

  /* ==================== disciplines: one per weapon type ==================== */
  const D = MD.DATA.disciplines;
  if (D) {
    const disc = (id, type, name, desc, mods, ...marks) => { D[id] = { id, name, icon: type, group: 'Arms', desc, on: { ['hits_' + type]: 0.8 }, mods, marks: marks.map((m, i) => ({ lvl: [10, 25, 50, 100][i], name: m[0], mods: m[1] })) }; };
    disc('scythework', 'scythe', 'Scythework', 'From the hip, and mind your own ankles.', [['physDamage', 'inc', 0.5], ['cleave', 'inc', 0.5]],
      ['Neat rows', [['cleave', 'add', 6]]],
      ['Nothing left standing', [['killHealPct', 'add', 1.5]]],
      ['Only stubble', [['cleave', 'add', 10], ['physDamage', 'inc', 20]]],
      ['The field is empty', [['attackDamage', 'more', 18], ['cleave', 'add', 12]]]);
    disc('flailwork', 'flail', 'Flailwork', 'Everything is in reach, including you.', [['attackDamage', 'inc', 0.6], ['comboDamage', 'inc', 0.8]],
      ['Hits only strangers', [['comboDamage', 'add', 0.8]]],
      ['Finds the rhythm', [['attackSpeed', 'inc', 8]]],
      ['Goes round corners', [['penetration', 'add', 10], ['comboDamage', 'add', 1.2]]],
      ['It swings you', [['comboDamage', 'add', 3], ['attackDamage', 'more', 15]]]);
    disc('boltwork', 'crossbow', 'Crossbow drill', 'Wind, wait, regret nothing, wind again.', [['openerDamage', 'inc', 0.8], ['critMulti', 'inc', 0.4]],
      ['Keeps all ten fingers', [['attackSpeed', 'inc', 6]]],
      ['Allows for the wind', [['critChance', 'add', 4]]],
      ['Two with one', [['overkill', 'add', 25], ['penetration', 'add', 8]]],
      ['Never needs a second', [['critMulti', 'add', 45], ['attackDamage', 'more', 15]]]);
    disc('wandwork', 'wand', 'Wandwork', 'It is all in the wrist, and in what the wrist is holding.', [['spellDamage', 'inc', 0.5], ['cooldownRate', 'inc', 0.3]],
      ['Stops waving it about', [['manaRegen', 'inc', 12]]],
      ['Points it on purpose', [['spellEcho', 'add', 4]]],
      ['Barely moves', [['cooldownRate', 'inc', 12], ['spellDamage', 'inc', 20]]],
      ['Thinks it, and it happens', [['spellEcho', 'add', 8], ['spellDamage', 'more', 15]]]);
    disc('censercraft', 'censer', 'Censer service', 'Swing it gently. Then less gently.', [['burnPower', 'inc', 0.8], ['ward', 'inc', 0.5]],
      ['Stops coughing', [['resFire', 'add', 6]]],
      ['Good thick smoke', [['burnChance', 'add', 8]]],
      ['Blesses the roof too', [['ward', 'inc', 25], ['wardRegen', 'add', 1]]],
      ['Holy, mostly', [['fireDamage', 'more', 18], ['ward', 'more', 15]]]);
    disc('handbells', 'bell', 'Handbells', 'Ring it and somebody always comes. That is the trouble.', [['minionDamage', 'inc', 0.8], ['attackDamage', 'inc', 0.3]],
      ['Somebody answers', [['minionCount', 'add', 1]]],
      ['They know the tune', [['minionSpeed', 'inc', 10]]],
      ['A full peal', [['minionDamage', 'inc', 30], ['stunChance', 'add', 4]]],
      ['The whole parish', [['minionCount', 'add', 1], ['minionDamage', 'more', 18]]]);
    disc('pickwork', 'pickaxe', 'Pickwork', 'Rock or skull, you start with the crack.', [['physDamage', 'inc', 0.6], ['goldGain', 'inc', 0.3]],
      ['Swings from the knees', [['penetration', 'add', 5]]],
      ['Hears the hollow bits', [['secretChance', 'add', 4], ['chestChance', 'add', 4]]],
      ['Reads the grain', [['penetration', 'add', 10], ['physDamage', 'inc', 20]]],
      ['Out the other side', [['penetration', 'add', 12], ['physDamage', 'more', 18]]]);
    disc('jointing', 'cleaver', 'Jointing', 'Everything is a joint if you are confident.', [['attackDamage', 'inc', 0.4], ['poisonPower', 'inc', 0.7]],
      ['Good with bones', [['poisonChance', 'add', 6]]],
      ['Eats at the block', [['killHealPct', 'add', 1.5]]],
      ['Prime cuts', [['executeAt', 'add', 3], ['poisonPower', 'inc', 25]]],
      ['Nose to tail', [['executeAt', 'add', 3], ['attackDamage', 'more', 18]]]);
  }

  /* what trains them, in the words the disciplines panel uses */
  MD.COUNTER_TEXT = Object.assign(MD.COUNTER_TEXT || {}, Object.fromEntries(TYPES.map(t => ['hits_' + t, 'hitting with a ' + t])));
})(typeof window !== 'undefined' ? window : globalThis);
