/* Disciplines: passive skills that level by being used, forever, surviving even burial.
   on: counter -> experience per unit. Pacing target for things everybody does: level 4 after ten minutes, 12 after an hour, 25 after
   six hours. Situational ones move as soon as they are used and reach about the same with a build that leans on them.
   tools/content-test.js prints the table, from play measured by tools/content-measure.js.
   desc is empty: the panel already says what trains it and what a level gives.
   mods apply per level; each mark is a one-off bonus kept once that level is reached. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.disciplines = {};
  let group = '';
  /* marks: four lists of mods for levels 10, 25, 50 and 100. They have no names: the level stands beside them */
  const disc = (id, name, icon, desc, on, mods, ...marks) => {
    D[id] = { id, name, icon, group, desc, on, mods, marks: marks.map((m, i) => ({ lvl: [10, 25, 50, 100][i], name: '', mods: m })) };
  };

  /* ==================== Arms: one per weapon type, plus the swing itself ==================== */
  group = 'Arms';
  disc('spadework', 'Spadework', 'spade', '',
    { hits_spade: 0.8 }, [['physDamage', 'inc', 0.6], ['marrowGain', 'inc', 0.2]],
    [['weaponDamage', 'add', 2]],
    [['marrowGain', 'inc', 12]],
    [['stunChance', 'add', 6], ['physDamage', 'inc', 20]],
    [['attackDamage', 'more', 20], ['marrowGain', 'more', 15]]);
  disc('swordplay', 'Swordplay', 'sword', '',
    { hits_sword: 0.8 }, [['attackDamage', 'inc', 0.7]],
    [['attackSpeed', 'inc', 6]],
    [['doubleStrike', 'add', 5]],
    [['critChance', 'add', 5], ['critMulti', 'add', 20]],
    [['attackSpeed', 'more', 15], ['doubleStrike', 'add', 8]]);
  disc('axecraft', 'Axecraft', 'axe', '',
    { hits_axe: 0.8 }, [['bleedPower', 'inc', 0.8], ['physDamage', 'inc', 0.4]],
    [['bleedChance', 'add', 6]],
    [['cleave', 'add', 10]],
    [['cleave', 'add', 12], ['bleedPower', 'inc', 25]],
    [['executeAt', 'add', 4], ['physDamage', 'more', 18]]);
  disc('macework', 'Macework', 'mace', '',
    { hits_mace: 0.8 }, [['attackDamage', 'inc', 0.5], ['armour', 'inc', 0.4]],
    [['stunChance', 'add', 4]],
    [['penetration', 'add', 8]],
    [['stunChance', 'add', 6], ['physDamage', 'inc', 25]],
    [['penetration', 'add', 12], ['attackDamage', 'more', 18]]);
  disc('knifework', 'Knifework', 'dagger', '',
    { hits_dagger: 0.8 }, [['critMulti', 'inc', 0.4], ['critChance', 'inc', 0.8]],
    [['critChance', 'add', 3]],
    [['critMulti', 'add', 25]],
    [['bleedChance', 'add', 10], ['poisonChance', 'add', 10]],
    [['critMulti', 'add', 60], ['critChance', 'add', 5]]);
  disc('spearwork', 'Spearwork', 'spear', '',
    { hits_spear: 0.8 }, [['openerDamage', 'inc', 1.2], ['attackDamage', 'inc', 0.4]],
    [['dodge', 'add', 2]],
    [['penetration', 'add', 8]],
    [['overkill', 'add', 20], ['openerDamage', 'inc', 30]],
    [['openerDamage', 'more', 40], ['penetration', 'add', 10]]);
  disc('stafflore', 'Staff lore', 'staff', '',
    { hits_staff: 0.8 }, [['spellDamage', 'inc', 0.8]],
    [['mana', 'add', 10]],
    [['spellPower', 'add', 4]],
    [['cooldownRate', 'inc', 15], ['manaRegen', 'inc', 20]],
    [['spellDamage', 'more', 20], ['spellEcho', 'add', 8]]);
  disc('musclememory', 'Muscle memory', 'fist', '',
    { hits: 0.36 }, [['attackSpeed', 'inc', 0.4]],
    [['might', 'add', 3], ['finesse', 'add', 3]],
    [['attackSpeed', 'inc', 8]],
    [['doubleStrike', 'add', 6], ['offlineRate', 'add', 1]],
    [['attackSpeed', 'more', 12], ['attackDamage', 'more', 12]]);
  disc('oneforluck', 'One for luck', 'doubleslash', '',
    { doubleStrikes: 8 }, [['attackDamage', 'inc', 0.5], ['doubleStrike', 'inc', 0.8]],
    [['doubleStrike', 'add', 3]],
    [['comboDamage', 'add', 1]],
    [['doubleStrike', 'add', 6]],
    [['doubleStrike', 'add', 10], ['comboDamage', 'add', 2]]);

  /* ==================== Body: what the dungeon does to you ==================== */
  group = 'Body';
  disc('callus', 'Callus', 'chest', '',
    { dmgTaken: 0.11 }, [['maxHp', 'inc', 0.8]],
    [['maxHp', 'add', 10]],
    [['vigor', 'add', 6]],
    [['damageTaken', 'more', -5], ['maxHp', 'inc', 15]],
    [['maxHp', 'more', 20], ['damageTaken', 'more', -6]]);
  disc('shieldwork', 'Shieldwork', 'shield', '',
    { blocks: 6 }, [['armour', 'inc', 0.8], ['block', 'inc', 0.4]],
    [['block', 'add', 3]],
    [['blockPower', 'add', 6]],
    [['thornsPct', 'add', 15], ['block', 'add', 4]],
    [['blockPower', 'add', 12], ['block', 'add', 6]]);
  disc('footwork', 'Footwork', 'boots', '',
    { dodges: 7 }, [['dodge', 'inc', 0.8], ['attackSpeed', 'inc', 0.2]],
    [['dodge', 'add', 2]],
    [['moveSpeed', 'inc', 10], ['finesse', 'add', 5]],
    [['dodge', 'add', 4], ['critChance', 'add', 3]],
    [['dodge', 'add', 6], ['damageTaken', 'more', -6]]);
  disc('prickliness', 'Prickliness', 'thorn', '',
    { thornsHits: 2.2 }, [['thorns', 'inc', 1.5], ['armour', 'inc', 0.4]],
    [['thorns', 'add', 4]],
    [['thornsPct', 'add', 15]],
    [['thorns', 'inc', 40], ['armour', 'inc', 20]],
    [['thornsPct', 'add', 40], ['thorns', 'more', 30]]);
  disc('wardkeeping', 'Wardkeeping', 'candle', '',
    { wardAbsorbed: 0.75 }, [['ward', 'inc', 1.2]],
    [['ward', 'add', 6]],
    [['wardRegen', 'add', 1.5]],
    [['resolve', 'add', 10], ['ward', 'add', 15]],
    [['ward', 'more', 30], ['wardRegen', 'add', 2]]);
  disc('convalescence', 'Convalescence', 'heart', '',
    { healed: 0.2 }, [['healPower', 'inc', 0.6], ['hpRegen', 'inc', 1.2]],
    [['hpRegen', 'add', 0.8]],
    [['regenPct', 'add', 0.3]],
    [['healPower', 'inc', 15], ['restHeal', 'add', 10]],
    [['regenPct', 'add', 0.8], ['healPower', 'more', 12]]);
  disc('thirst', 'Thirst', 'fang', '',
    { lifestolen: 0.2 }, [['lifesteal', 'inc', 1], ['attackDamage', 'inc', 0.3]],
    [['lifesteal', 'add', 0.6]],
    [['lifeOnHit', 'add', 2]],
    [['lifesteal', 'add', 1.2], ['maxHp', 'inc', 12]],
    [['lifesteal', 'add', 2], ['killHealPct', 'add', 3]]);
  disc('brinkmanship', 'Brinkmanship', 'skull', '',
    { lowHpTime: 6 }, [['desperateDamage', 'inc', 1.2]],
    [['lastStand', 'add', 4]],
    [['desperateDamage', 'inc', 15], ['lastStand', 'add', 4]],
    [['lifesteal', 'add', 1], ['lastStand', 'add', 6]],
    [['desperateDamage', 'more', 35], ['lastStand', 'add', 8]]);
  disc('drinking', 'Medicinal drinking', 'flask', '',
    { flasks: 120 }, [['flaskHeal', 'inc', 0.8], ['resVenom', 'add', 0.1]],
    [['flaskHeal', 'add', 5]],
    [['flaskCharges', 'add', 1]],
    [['flaskHeal', 'add', 12], ['resVenom', 'add', 10]],
    [['flaskCharges', 'add', 1], ['healPower', 'inc', 20]]);
  disc('gettingup', 'Getting back up', 'angel', '',
    { revives: 300 }, [['reviveHp', 'inc', 1.5], ['maxHp', 'inc', 0.4]],
    [['reviveHp', 'add', 10]],
    [['vigor', 'add', 8]],
    [['reviveHp', 'add', 15], ['allDamage', 'inc', 15]],
    [['revives', 'add', 1]]);
  disc('stamina', 'Stamina', 'hourglass', '',
    { dungeonTime: 0.26 }, [['maxHp', 'inc', 0.4], ['manaRegen', 'inc', 0.4]],
    [['hpRegen', 'add', 0.5]],
    [['vigor', 'add', 5], ['resolve', 'add', 5]],
    [['regenPct', 'add', 0.3], ['moveSpeed', 'inc', 10]],
    [['maxHp', 'more', 12], ['manaRegen', 'more', 15]]);

  /* ==================== Craft of killing ==================== */
  group = 'Craft of killing';
  disc('butchery', 'Butchery', 'cleave', '',
    { kills: 0.9 }, [['allDamage', 'inc', 0.5]],
    [['allDamage', 'inc', 5]],
    [['might', 'add', 6]],
    [['allDamage', 'inc', 20], ['lifeOnKill', 'add', 10]],
    [['allDamage', 'more', 18]]);
  disc('exactness', 'Exactness', 'target', '',
    { crits: 1.5 }, [['critMulti', 'inc', 0.5]],
    [['critChance', 'add', 2]],
    [['critMulti', 'add', 20]],
    [['critChance', 'add', 5]],
    [['critMulti', 'add', 70]]);
  disc('introductions', 'Introductions', 'arrowup', '',
    { firstStrikes: 2.1 }, [['openerDamage', 'inc', 1.4]],
    [['openerDamage', 'inc', 12]],
    [['finesse', 'add', 6]],
    [['openerDamage', 'inc', 35], ['critChance', 'add', 3]],
    [['openerDamage', 'more', 50]]);
  disc('mercy', 'Mercy', 'pray', '',
    { executes: 8 }, [['allDamage', 'inc', 0.4], ['killHealPct', 'inc', 1]],
    [['executeAt', 'add', 2]],
    [['lifeOnKill', 'add', 6]],
    [['executeAt', 'add', 3], ['attackSpeed', 'inc', 8]],
    [['executeAt', 'add', 5], ['killHealPct', 'add', 2]]);
  disc('thoroughness', 'Thoroughness', 'burst', '',
    { overkills: 2 }, [['physDamage', 'inc', 0.6], ['overkill', 'inc', 0.8]],
    [['overkill', 'add', 10]],
    [['attackDamage', 'inc', 15]],
    [['overkill', 'add', 20], ['cleave', 'add', 8]],
    [['overkill', 'add', 30], ['physDamage', 'more', 15]]);
  disc('crowdwork', 'Crowd work', 'skulls', '',
    { multikills: 5 }, [['cleave', 'inc', 0.8], ['spellDamage', 'inc', 0.4], ['attackDamage', 'inc', 0.4]],
    [['cleave', 'add', 6]],
    [['killRage', 'add', 1]],
    [['cleave', 'add', 12], ['killRage', 'add', 1]],
    [['cleave', 'add', 20], ['allDamage', 'more', 10]]);
  disc('giantkilling', 'Giant killing', 'crown', '',
    { bossKills: 45 }, [['bossDamage', 'inc', 1.2]],
    [['bossDamage', 'inc', 8]],
    [['bossMarrow', 'inc', 25]],
    [['bossDamage', 'inc', 25], ['damageTaken', 'more', -4]],
    [['bossDamage', 'more', 35], ['bossMarrow', 'more', 25]]);
  disc('snobbery', 'Snobbery', 'star', '',
    { eliteKills: 20 }, [['eliteDamage', 'inc', 1.2], ['itemRarity', 'inc', 0.4]],
    [['eliteDamage', 'inc', 10]],
    [['eliteChance', 'add', 3]],
    [['eliteDamage', 'inc', 30], ['itemRarity', 'inc', 20]],
    [['eliteChance', 'add', 6], ['eliteDamage', 'more', 30]]);
  disc('lastlaugh', 'The last laugh', 'claw', '',
    { lowHpKills: 28 }, [['desperateDamage', 'inc', 0.8], ['killHealPct', 'inc', 1]],
    [['killHealPct', 'add', 1]],
    [['lifeOnKill', 'add', 8]],
    [['killRage', 'add', 2], ['killHealPct', 'add', 1.5]],
    [['killHealPct', 'add', 3], ['desperateDamage', 'more', 20]]);
  disc('technique', 'Technique', 'slash', '',
    { casts_strike: 2 }, [['attackDamage', 'inc', 0.7]],
    [['cooldownRate', 'inc', 5]],
    [['attackDamage', 'inc', 12]],
    [['spellEcho', 'add', 5], ['critMulti', 'add', 20]],
    [['attackDamage', 'more', 15], ['cooldownRate', 'inc', 15]]);
  disc('aim', 'Throwing things', 'shard', '',
    { casts_bolt: 1.2 }, [['spellDamage', 'inc', 0.7], ['critChance', 'inc', 0.4]],
    [['spellPower', 'add', 2]],
    [['critChance', 'add', 3]],
    [['spellDamage', 'inc', 25]],
    [['spellDamage', 'more', 18], ['spellEcho', 'add', 5]]);
  disc('collateral', 'Collateral', 'spiral', '',
    { casts_nova: 10 }, [['spellDamage', 'inc', 0.6], ['statusDuration', 'inc', 0.4]],
    [['mana', 'add', 10]],
    [['spellPower', 'add', 5]],
    [['statusDuration', 'inc', 15], ['spellDamage', 'inc', 20]],
    [['spellDamage', 'more', 18], ['cooldownRate', 'inc', 12]]);
  disc('muttering', 'Muttering', 'scroll', '',
    { casts: 1.2 }, [['cooldownRate', 'inc', 0.5]],
    [['wit', 'add', 4]],
    [['cooldownRate', 'inc', 8]],
    [['spellEcho', 'add', 6]],
    [['spellEcho', 'add', 12], ['cooldownRate', 'more', 10]]);
  disc('manahandling', 'Breath control', 'gem', '',
    { manaSpent: 0.15 }, [['mana', 'inc', 0.8], ['manaRegen', 'inc', 0.6]],
    [['mana', 'add', 10]],
    [['manaRegen', 'add', 1]],
    [['manaCost', 'more', -10], ['resolve', 'add', 8]],
    [['manaRegen', 'more', 30], ['manaCost', 'more', -10]]);
  disc('peptalks', 'Pep talks', 'burst', '',
    { casts_buff: 10 }, [['buffDuration', 'inc', 0.7], ['allDamage', 'inc', 0.3]],
    [['buffDuration', 'inc', 8]],
    [['stunResist', 'add', 15]],
    [['buffDuration', 'inc', 25], ['cooldownRate', 'inc', 8]],
    [['allDamage', 'more', 12], ['stunResist', 'add', 25]]);
  disc('needlework', 'Needlework', 'plus', '',
    { casts_heal: 90 }, [['healPower', 'inc', 0.8]],
    [['healPower', 'inc', 6]],
    [['ward', 'add', 10]],
    [['healPower', 'inc', 18], ['wardRegen', 'add', 1.5]],
    [['healPower', 'more', 20], ['maxHp', 'inc', 20]]);

  /* ==================== Elements and ailments ==================== */
  group = 'Elements';
  disc('bluntfacts', 'Blunt facts', 'hammer', '',
    { hits_phys: 0.38 }, [['physDamage', 'inc', 0.7]],
    [['physDamage', 'inc', 6]],
    [['penetration', 'add', 6]],
    [['physDamage', 'inc', 25], ['bleedChance', 'add', 6]],
    [['physDamage', 'more', 18], ['penetration', 'add', 8]]);
  disc('pyrology', 'Pyrology', 'flame', '',
    { hits_fire: 0.5 }, [['fireDamage', 'inc', 0.9], ['resFire', 'add', 0.1]],
    [['flatFire', 'add', 2]],
    [['burnChance', 'add', 8]],
    [['fireDamage', 'inc', 30], ['resFire', 'add', 10]],
    [['fireDamage', 'more', 25], ['flatFire', 'add', 12]]);
  disc('coldcraft', 'Coldcraft', 'snow', '',
    { hits_frost: 0.6 }, [['frostDamage', 'inc', 0.9], ['resFrost', 'add', 0.1]],
    [['flatFrost', 'add', 2]],
    [['chillChance', 'add', 8]],
    [['frostDamage', 'inc', 30], ['resFrost', 'add', 10]],
    [['frostDamage', 'more', 25], ['flatFrost', 'add', 12]]);
  disc('stormcalling', 'Stormcalling', 'storm', '',
    { hits_storm: 0.55 }, [['stormDamage', 'inc', 0.9], ['resStorm', 'add', 0.1]],
    [['flatStorm', 'add', 2]],
    [['shockChance', 'add', 8]],
    [['stormDamage', 'inc', 30], ['resStorm', 'add', 10]],
    [['stormDamage', 'more', 25], ['flatStorm', 'add', 12]]);
  disc('toxicology', 'Toxicology', 'venom', '',
    { hits_venom: 1, poisons: 3 }, [['venomDamage', 'inc', 0.9], ['resVenom', 'add', 0.1]],
    [['poisonChance', 'add', 5]],
    [['venomDamage', 'inc', 15]],
    [['poisonChance', 'add', 10], ['resVenom', 'add', 10]],
    [['venomDamage', 'more', 25], ['poisonChance', 'add', 10]]);
  disc('gloom', 'Gloom', 'shadow', '',
    { hits_shadow: 0.65 }, [['shadowDamage', 'inc', 0.9], ['resShadow', 'add', 0.1]],
    [['flatShadow', 'add', 2]],
    [['dodge', 'add', 3]],
    [['shadowDamage', 'inc', 30], ['resShadow', 'add', 10]],
    [['shadowDamage', 'more', 25], ['flatShadow', 'add', 12]]);
  disc('bloodletting', 'Bloodletting', 'blood', '',
    { bleeds: 1.8 }, [['bleedPower', 'inc', 1]],
    [['bleedChance', 'add', 4]],
    [['bleedPower', 'inc', 15]],
    [['bleedChance', 'add', 8], ['statusDuration', 'inc', 15]],
    [['bleedPower', 'more', 40]]);
  disc('kindling', 'Kindling', 'embers', '',
    { burns: 3.5 }, [['burnPower', 'inc', 1]],
    [['burnChance', 'add', 4]],
    [['burnPower', 'inc', 15]],
    [['burnChance', 'add', 8], ['statusDuration', 'inc', 15]],
    [['burnPower', 'more', 40]]);
  disc('festering', 'Festering', 'vial', '',
    { poisons: 5 }, [['poisonPower', 'inc', 1]],
    [['poisonChance', 'add', 4]],
    [['poisonPower', 'inc', 15]],
    [['poisonChance', 'add', 8], ['statusDuration', 'inc', 15]],
    [['poisonPower', 'more', 40]]);
  disc('coldshoulder', 'The cold shoulder', 'shard', '',
    { chills: 3 }, [['chillPower', 'inc', 0.6], ['frostDamage', 'inc', 0.4]],
    [['chillChance', 'add', 5]],
    [['damageTaken', 'more', -4]],
    [['chillChance', 'add', 10], ['chillPower', 'inc', 20]],
    [['chillPower', 'inc', 40], ['allDamage', 'more', 10]]);
  disc('shockingnews', 'Shocking news', 'bolt', '',
    { shocks: 4 }, [['shockPower', 'inc', 0.8], ['stormDamage', 'inc', 0.4]],
    [['shockChance', 'add', 5]],
    [['shockPower', 'inc', 15]],
    [['shockChance', 'add', 10], ['statusDuration', 'inc', 15]],
    [['shockPower', 'inc', 50], ['critMulti', 'add', 30]]);
  disc('bellringing', 'Bell ringing', 'helm', '',
    { stuns: 7 }, [['attackDamage', 'inc', 0.5], ['stunChance', 'inc', 0.5]],
    [['stunChance', 'add', 2]],
    [['stunResist', 'add', 15]],
    [['stunChance', 'add', 4], ['critMulti', 'add', 20]],
    [['stunChance', 'add', 8], ['attackDamage', 'more', 12]]);
  disc('patience', 'Patience', 'clock', '',
    { dotTicks: 0.55 }, [['statusDuration', 'inc', 0.5], ['bleedPower', 'inc', 0.4], ['burnPower', 'inc', 0.4], ['poisonPower', 'inc', 0.4]],
    [['statusDuration', 'inc', 6]],
    [['regenPct', 'add', 0.2]],
    [['statusDuration', 'inc', 15], ['disciplineGain', 'inc', 8]],
    [['bleedPower', 'more', 15], ['burnPower', 'more', 15], ['poisonPower', 'more', 15]]);

  /* ==================== The dead: commanding, joining, returning ==================== */
  group = 'The dead';
  disc('command', 'Command', 'skulls', '',
    { minionHits: 0.65 }, [['minionDamage', 'inc', 1.2]],
    [['minionDamage', 'inc', 8]],
    [['minionSpeed', 'inc', 10]],
    [['minionCount', 'add', 1]],
    [['minionDamage', 'more', 30], ['minionSpeed', 'inc', 20]]);
  disc('delegation', 'Delegation', 'hand', '',
    { minionKills: 6 }, [['minionSpeed', 'inc', 0.6], ['minionDamage', 'inc', 0.5]],
    [['minionSpeed', 'inc', 6]],
    [['marrowGain', 'inc', 8]],
    [['allDamage', 'inc', 20]],
    [['minionCount', 'add', 1], ['offlineRate', 'add', 2.5]]);
  disc('humanshields', 'Human shields', 'coffin', '',
    { minionGuards: 14 }, [['maxHp', 'inc', 0.5], ['minionGuard', 'inc', 0.8]],
    [['minionGuard', 'add', 3]],
    [['armour', 'inc', 15]],
    [['minionGuard', 'add', 5], ['minionDamage', 'inc', 15]],
    [['minionGuard', 'add', 8], ['damageTaken', 'more', -6]]);
  disc('rousing', 'Rousing', 'ghost', '',
    { casts_summon: 7 }, [['buffDuration', 'inc', 0.5], ['minionDamage', 'inc', 0.6]],
    [['mana', 'add', 10]],
    [['minionDamage', 'inc', 15]],
    [['minionCount', 'add', 1]],
    [['minionDamage', 'more', 20], ['cooldownRate', 'inc', 15]]);
  disc('dying', 'Dying', 'tombstone', '',
    { deaths: 42 }, [['marrowGain', 'inc', 0.8], ['deathMarrow', 'add', 0.1]],
    [['deathMarrow', 'add', 5]],
    [['marrowGain', 'inc', 12], ['startLevel', 'add', 1]],
    [['deathMarrow', 'add', 10], ['maxHp', 'inc', 15]],
    [['marrowGain', 'more', 25], ['deathMarrow', 'add', 15]]);
  disc('goingbackdown', 'Going back down', 'stairs', '',
    { runs: 42 }, [['xpGain', 'inc', 1], ['moveSpeed', 'inc', 0.4]],
    [['startLevel', 'add', 1]],
    [['startFloor', 'add', 1]],
    [['startLevel', 'add', 2], ['xpGain', 'inc', 15]],
    [['startFloor', 'add', 3], ['startLevel', 'add', 3]]);

  /* ==================== Delving: the walking about ==================== */
  group = 'Delving';
  disc('walking', 'Walking', 'footprints', '',
    { steps: 0.15 }, [['moveSpeed', 'inc', 0.6]],
    [['moveSpeed', 'inc', 6]],
    [['finesse', 'add', 4], ['vigor', 'add', 4]],
    [['moveSpeed', 'inc', 15], ['trapDodge', 'add', 8]],
    [['moveSpeed', 'more', 20], ['attackSpeed', 'inc', 15]]);
  disc('trapsense', 'Trap sense', 'trap', '',
    { trapsDodged: 40 }, [['trapDodge', 'inc', 1.2], ['dodge', 'inc', 0.4]],
    [['trapDodge', 'add', 8]],
    [['dodge', 'add', 2]],
    [['trapDodge', 'add', 15], ['critChance', 'add', 4]],
    [['trapDodge', 'add', 25], ['dodge', 'add', 4]]);
  disc('hardway', 'Learning the hard way', 'blind', '',
    { traps: 9 }, [['damageTaken', 'inc', -0.4], ['trapDodge', 'inc', 0.5]],
    [['armour', 'add', 6]],
    [['resAll', 'add', 4]],
    [['resAll', 'add', 6], ['maxHp', 'inc', 12]],
    [['damageTaken', 'more', -10]]);
  disc('lanternbearing', 'Lantern bearing', 'lantern', '',
    { roomsExplored: 1.1 }, [['lightRadius', 'inc', 1.5]],
    [['lightRadius', 'inc', 10]],
    [['secretChance', 'add', 3], ['chestChance', 'add', 4]],
    [['lightRadius', 'inc', 30], ['critChance', 'add', 3]],
    [['lightRadius', 'more', 30], ['marrowGain', 'more', 12]]);
  disc('stairmanship', 'Stairmanship', 'arrowup', '',
    { floors: 6.5 }, [['allDamage', 'inc', 0.4], ['maxHp', 'inc', 0.4]],
    [['moveSpeed', 'inc', 8]],
    [['startFloor', 'add', 1]],
    [['startFloor', 'add', 1], ['allDamage', 'inc', 15]],
    [['startFloor', 'add', 3], ['allDamage', 'more', 10]]);
  disc('landmarks', 'Landmarks', 'compass', '',
    { bossFloors: 120 }, [['bossMarrow', 'inc', 1.2], ['boonRarity', 'inc', 0.4]],
    [['bossMarrow', 'inc', 12]],
    [['boonRerolls', 'add', 1]],
    [['boonRarity', 'inc', 20], ['bossDamage', 'inc', 20]],
    [['bossMarrow', 'more', 40], ['boonRerolls', 'add', 1]]);
  disc('nosiness', 'Nosiness', 'secret', '',
    { secrets: 62 }, [['secretChance', 'inc', 1.5], ['itemRarity', 'inc', 0.4]],
    [['secretChance', 'add', 3]],
    [['itemRarity', 'inc', 15]],
    [['secretChance', 'add', 6], ['luck', 'add', 8]],
    [['secretChance', 'add', 12], ['itemRarity', 'more', 20]]);
  disc('lockwork', 'Lockwork', 'key', '',
    { chests: 24 }, [['itemFind', 'inc', 0.6], ['chestChance', 'inc', 0.6]],
    [['chestChance', 'add', 4]],
    [['goldGain', 'inc', 15]],
    [['chestChance', 'add', 8], ['itemFind', 'inc', 20]],
    [['chestChance', 'add', 12], ['itemRarity', 'more', 20]]);
  disc('piety', 'Selective piety', 'shrine', '',
    { shrines: 27 }, [['shrinePower', 'inc', 1.2], ['ward', 'inc', 0.4]],
    [['shrinePower', 'inc', 10]],
    [['resAll', 'add', 4]],
    [['shrinePower', 'inc', 25], ['resShadow', 'add', 10]],
    [['shrinePower', 'more', 40], ['resAll', 'add', 6]]);
  disc('resting', 'Resting', 'campfire', '',
    { rests: 30 }, [['restHeal', 'inc', 1], ['hpRegen', 'inc', 0.6]],
    [['restHeal', 'add', 5]],
    [['mana', 'add', 15], ['manaRegen', 'add', 0.5]],
    [['restHeal', 'add', 12], ['ward', 'add', 15]],
    [['restHeal', 'add', 20], ['regenPct', 'add', 0.5]]);

  /* ==================== Fortune ==================== */
  group = 'Fortune';
  disc('haggling', 'Haggling', 'coin', '',
    { goldEarned: 0.28 }, [['goldGain', 'inc', 1]],
    [['goldGain', 'inc', 8]],
    [['enhanceThrift', 'add', 5]],
    [['goldGain', 'inc', 30], ['enhanceThrift', 'add', 5]],
    [['goldGain', 'more', 40], ['enhanceThrift', 'add', 8]]);
  disc('marrowing', 'Marrowing', 'marrow', '',
    { marrowEarned: 0.19 }, [['marrowGain', 'inc', 0.7]],
    [['marrowGain', 'inc', 6]],
    [['thrift', 'add', 2]],
    [['marrowGain', 'inc', 25], ['thrift', 'add', 2]],
    [['marrowGain', 'more', 25], ['thrift', 'add', 4]]);
  disc('looting', 'Looting', 'chestbox', '',
    { itemsFound: 28 }, [['itemFind', 'inc', 0.8]],
    [['itemFind', 'inc', 8]],
    [['luck', 'add', 6]],
    [['itemFind', 'inc', 25], ['goldGain', 'inc', 15]],
    [['itemFind', 'more', 30], ['itemRarity', 'inc', 25]]);
  disc('appraisal', 'Appraisal', 'ring', '',
    { raresFound: 280 }, [['itemRarity', 'inc', 0.9]],
    [['itemRarity', 'inc', 8]],
    [['dustGain', 'inc', 15]],
    [['itemRarity', 'inc', 30]],
    [['itemRarity', 'more', 30], ['luck', 'add', 12]]);
  disc('legendkeeping', 'Unlikely provenance', 'crown', '',
    { mythicsFound: 3000 }, [['itemRarity', 'inc', 0.6], ['allDamage', 'inc', 0.4]],
    [['itemRarity', 'inc', 10]],
    [['allDamage', 'inc', 12]],
    [['luck', 'add', 15], ['itemRarity', 'inc', 25]],
    [['allDamage', 'more', 15], ['itemRarity', 'more', 25]]);
  disc('scrapping', 'Scrapping', 'dust', '',
    { itemsSalvaged: 45 }, [['dustGain', 'inc', 1]],
    [['dustGain', 'inc', 10]],
    [['goldGain', 'inc', 12]],
    [['dustGain', 'inc', 35], ['armour', 'inc', 15]],
    [['dustGain', 'more', 50], ['goldGain', 'inc', 25]]);
  disc('tinkering', 'Tinkering', 'anvil', '',
    { itemsEnhanced: 7 }, [['weaponDamage', 'inc', 0.5], ['armour', 'inc', 0.5]],
    [['enhanceThrift', 'add', 3]],
    [['weaponDamage', 'inc', 12]],
    [['enhanceThrift', 'add', 6], ['armour', 'inc', 20]],
    [['weaponDamage', 'more', 18], ['armour', 'more', 18]]);
  disc('gambling', 'Gambling', 'dice', '',
    { boonsTaken: 24 }, [['boonRarity', 'inc', 0.8], ['goldGain', 'inc', 0.4]],
    [['boonRarity', 'inc', 8]],
    [['boonRerolls', 'add', 1]],
    [['boonRarity', 'inc', 25], ['luck', 'add', 8]],
    [['boonRarity', 'more', 40], ['boonRerolls', 'add', 2]]);
  disc('quickstudy', 'Quick study', 'book', '',
    { levelsGained: 6 }, [['xpGain', 'inc', 0.8]],
    [['xpGain', 'inc', 8]],
    [['startLevel', 'add', 1]],
    [['startLevel', 'add', 2], ['masteryGain', 'inc', 15]],
    [['xpGain', 'more', 30], ['startLevel', 'add', 3]]);
  disc('gardening', 'Gardening', 'leaf', '',
    { nodesBought: 4 }, [['marrowGain', 'inc', 0.4], ['allDamage', 'inc', 0.4]],
    [['thrift', 'add', 1]],
    [['might', 'add', 5], ['wit', 'add', 5]],
    [['thrift', 'add', 3], ['allDamage', 'inc', 15]],
    [['thrift', 'add', 5], ['maxHp', 'more', 12]]);
  disc('absenteeism', 'Absenteeism', 'door', '',
    { offlineMinutes: 10 }, [['offlineRate', 'inc', 1], ['goldGain', 'inc', 0.3]],
    [['offlineCap', 'add', 1]],
    [['offlineRate', 'add', 1]],
    [['offlineCap', 'add', 4], ['offlineRate', 'add', 1.5]],
    [['offlineCap', 'add', 8], ['offlineRate', 'add', 3]]);

  /* ==================== Lore: knowing your clientele ==================== */
  group = 'Lore';
  disc('lore_undead', 'Lore of the dead', 'bone', '',
    { kills_undead: 3 }, [['vsUndead', 'inc', 1.2]],
    [['vsUndead', 'inc', 10]],
    [['resShadow', 'add', 8]],
    [['vsUndead', 'inc', 30], ['marrowGain', 'inc', 10]],
    [['vsUndead', 'more', 40], ['minionDamage', 'inc', 20]]);
  disc('lore_beast', 'Lore of beasts', 'paw', '',
    { kills_beast: 2.3 }, [['vsBeast', 'inc', 1.2]],
    [['vsBeast', 'inc', 10]],
    [['dodge', 'add', 2]],
    [['vsBeast', 'inc', 30], ['critChance', 'add', 3]],
    [['vsBeast', 'more', 40], ['attackSpeed', 'inc', 12]]);
  disc('lore_construct', 'Lore of constructs', 'gear', '',
    { kills_construct: 12 }, [['vsConstruct', 'inc', 1.2]],
    [['vsConstruct', 'inc', 10]],
    [['penetration', 'add', 5]],
    [['vsConstruct', 'inc', 30], ['armour', 'inc', 15]],
    [['vsConstruct', 'more', 40], ['penetration', 'add', 8]]);
  disc('lore_heretic', 'Lore of heretics', 'book', '',
    { kills_heretic: 22 }, [['vsHeretic', 'inc', 1.2]],
    [['vsHeretic', 'inc', 10]],
    [['stunResist', 'add', 12]],
    [['vsHeretic', 'inc', 30], ['spellDamage', 'inc', 15]],
    [['vsHeretic', 'more', 40], ['resStorm', 'add', 12]]);
  disc('lore_aberration', 'Lore of aberrations', 'tentacle', '',
    { kills_aberration: 3.5 }, [['vsAberration', 'inc', 1.2]],
    [['vsAberration', 'inc', 10]],
    [['resVenom', 'add', 8]],
    [['vsAberration', 'inc', 30], ['statusDuration', 'inc', 12]],
    [['vsAberration', 'more', 40], ['resAll', 'add', 5]]);
  disc('lore_demon', 'Lore of demons', 'demon', '',
    { kills_demon: 14 }, [['vsDemon', 'inc', 1.2]],
    [['vsDemon', 'inc', 10]],
    [['resFire', 'add', 8]],
    [['vsDemon', 'inc', 30], ['bossDamage', 'inc', 15]],
    [['vsDemon', 'more', 40], ['allDamage', 'more', 8]]);
  disc('gravetheology', 'Grave theology', 'coffin', '',
    { burials: 2000 }, [['disciplineGain', 'inc', 1], ['marrowGain', 'inc', 1]],
    [['disciplineGain', 'inc', 15]],
    [['masteryGain', 'inc', 25]],
    [['marrowGain', 'more', 25], ['disciplineGain', 'more', 15]],
    [['allDamage', 'more', 30], ['maxHp', 'more', 30]]);
})(typeof window !== 'undefined' ? window : globalThis);
