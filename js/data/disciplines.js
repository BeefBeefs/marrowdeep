/* Disciplines: passive skills that level by being used, forever, surviving even burial.
   on: counter -> experience per unit. Pacing target for things everybody does: level 4 after ten minutes, 12 after an hour, 25 after
   six hours. Situational ones move as soon as they are used and reach about the same with a build that leans on them.
   tools/content-test.js prints the table, from play measured by tools/content-measure.js.
   desc is flavour only: the panel already says what trains it.
   mods apply per level; each mark is a one-off bonus kept once that level is reached. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.disciplines = {};
  let group = '';
  /* marks: four [name, mods] pairs for levels 10, 25, 50 and 100 */
  const disc = (id, name, icon, desc, on, mods, ...marks) => {
    D[id] = { id, name, icon, group, desc, on, mods, marks: marks.map((m, i) => ({ lvl: [10, 25, 50, 100][i], name: m[0], mods: m[1] })) };
  };

  /* ==================== Arms: one per weapon type, plus the swing itself ==================== */
  group = 'Arms';
  disc('spadework', 'Spadework', 'spade', 'A spade is designed for soil, but soil never swung back.',
    { hits_spade: 0.8 }, [['physDamage', 'inc', 0.6], ['marrowGain', 'inc', 0.2]],
    ['Good blisters', [['weaponDamage', 'add', 2]]],
    ['Knows the soil', [['marrowGain', 'inc', 12]]],
    ['Straight edges', [['stunChance', 'add', 6], ['physDamage', 'inc', 20]]],
    ['Six feet exactly', [['attackDamage', 'more', 20], ['marrowGain', 'more', 15]]]);
  disc('swordplay', 'Swordplay', 'sword', 'Pointed end outward; the rest is theory.',
    { hits_sword: 0.8 }, [['attackDamage', 'inc', 0.7]],
    ['Holds it properly', [['attackSpeed', 'inc', 6]]],
    ['Footwork to match', [['doubleStrike', 'add', 5]]],
    ['Reads the shoulder', [['critChance', 'add', 5], ['critMulti', 'add', 20]]],
    ['No wasted motion', [['attackSpeed', 'more', 15], ['doubleStrike', 'add', 8]]]);
  disc('axecraft', 'Axecraft', 'axe', 'Find the join and lean on it.',
    { hits_axe: 0.8 }, [['bleedPower', 'inc', 0.8], ['physDamage', 'inc', 0.4]],
    ['Splits kindling', [['bleedChance', 'add', 6]]],
    ['Splits logs', [['cleave', 'add', 10]]],
    ['Splits families', [['cleave', 'add', 12], ['bleedPower', 'inc', 25]]],
    ['Splits hairs', [['executeAt', 'add', 4], ['physDamage', 'more', 18]]]);
  disc('macework', 'Macework', 'mace', 'There is no wrong side to hit them with.',
    { hits_mace: 0.8 }, [['attackDamage', 'inc', 0.5], ['armour', 'inc', 0.4]],
    ['Rings the bell', [['stunChance', 'add', 4]]],
    ['Dents plate', [['penetration', 'add', 8]]],
    ['Dents doors', [['stunChance', 'add', 6], ['physDamage', 'inc', 25]]],
    ['Dents history', [['penetration', 'add', 12], ['attackDamage', 'more', 18]]]);
  disc('knifework', 'Knifework', 'dagger', 'A close-quarters conversation, mostly one-sided.',
    { hits_dagger: 0.8 }, [['critMulti', 'inc', 0.4], ['critChance', 'inc', 0.8]],
    ['Knows where it goes', [['critChance', 'add', 3]]],
    ['Knows where it hurts', [['critMulti', 'add', 25]]],
    ['Twists on the way out', [['bleedChance', 'add', 10], ['poisonChance', 'add', 10]]],
    ['They never felt it', [['critMulti', 'add', 60], ['critChance', 'add', 5]]]);
  disc('spearwork', 'Spearwork', 'spear', 'The best place for an enemy is over there.',
    { hits_spear: 0.8 }, [['openerDamage', 'inc', 1.2], ['attackDamage', 'inc', 0.4]],
    ['Arm’s length', [['dodge', 'add', 2]]],
    ['Two arms’ length', [['penetration', 'add', 8]]],
    ['Skewers in rows', [['overkill', 'add', 20], ['openerDamage', 'inc', 30]]],
    ['Over there for good', [['openerDamage', 'more', 40], ['penetration', 'add', 10]]]);
  disc('stafflore', 'Staff lore', 'staff', 'Half walking stick, half argument.',
    { hits_staff: 0.8 }, [['spellDamage', 'inc', 0.8]],
    ['Leans on it wisely', [['mana', 'add', 10]]],
    ['It hums a little', [['spellPower', 'add', 4]]],
    ['It hums a tune', [['cooldownRate', 'inc', 15], ['manaRegen', 'inc', 20]]],
    ['It knows your name', [['spellDamage', 'more', 20], ['spellEcho', 'add', 8]]]);
  disc('musclememory', 'Muscle memory', 'fist', 'The arm has stopped asking you first.',
    { hits: 0.36 }, [['attackSpeed', 'inc', 0.4]],
    ['Stops aching', [['might', 'add', 3], ['finesse', 'add', 3]]],
    ['Stops thinking', [['attackSpeed', 'inc', 8]]],
    ['Works while you nap', [['doubleStrike', 'add', 6], ['offlineRate', 'add', 1]]],
    ['The arm runs things now', [['attackSpeed', 'more', 12], ['attackDamage', 'more', 12]]]);
  disc('oneforluck', 'One for luck', 'doubleslash', 'The second one is purely for your own peace of mind.',
    { doubleStrikes: 8 }, [['attackDamage', 'inc', 0.5], ['doubleStrike', 'inc', 0.8]],
    ['And another', [['doubleStrike', 'add', 3]]],
    ['While you are there', [['comboDamage', 'add', 1]]],
    ['Since you asked', [['doubleStrike', 'add', 6]]],
    ['Third time free', [['doubleStrike', 'add', 10], ['comboDamage', 'add', 2]]]);

  /* ==================== Body: what the dungeon does to you ==================== */
  group = 'Body';
  disc('callus', 'Callus', 'chest', 'You are slowly becoming one large elbow.',
    { dmgTaken: 0.11 }, [['maxHp', 'inc', 0.8]],
    ['Tougher than you look', [['maxHp', 'add', 10]]],
    ['Tougher than you feel', [['vigor', 'add', 6]]],
    ['Boot leather', [['damageTaken', 'more', -5], ['maxHp', 'inc', 15]]],
    ['Mostly scar', [['maxHp', 'more', 20], ['damageTaken', 'more', -6]]]);
  disc('shieldwork', 'Shieldwork', 'shield', 'Put something between you and the problem, ideally someone else’s door.',
    { blocks: 6 }, [['armour', 'inc', 0.8], ['block', 'inc', 0.4]],
    ['Arm holds up', [['block', 'add', 3]]],
    ['Face holds up', [['blockPower', 'add', 6]]],
    ['Knocks back', [['thornsPct', 'add', 15], ['block', 'add', 4]]],
    ['The door stays shut', [['blockPower', 'add', 12], ['block', 'add', 6]]]);
  disc('footwork', 'Footwork', 'boots', 'The trick is to have already left.',
    { dodges: 7 }, [['dodge', 'inc', 0.8], ['attackSpeed', 'inc', 0.2]],
    ['Quick on the turn', [['dodge', 'add', 2]]],
    ['Quick on the stairs', [['moveSpeed', 'inc', 10], ['finesse', 'add', 5]]],
    ['Rarely where expected', [['dodge', 'add', 4], ['critChance', 'add', 3]]],
    ['Rarely there at all', [['dodge', 'add', 6], ['damageTaken', 'more', -6]]]);
  disc('prickliness', 'Prickliness', 'thorn', 'You are not difficult. You are load-bearing and pointy.',
    { thornsHits: 2.2 }, [['thorns', 'inc', 1.5], ['armour', 'inc', 0.4]],
    ['Bad company', [['thorns', 'add', 4]]],
    ['Worse to touch', [['thornsPct', 'add', 15]]],
    ['Hugs by appointment', [['thorns', 'inc', 40], ['armour', 'inc', 20]]],
    ['Best left alone', [['thornsPct', 'add', 40], ['thorns', 'more', 30]]]);
  disc('wardkeeping', 'Wardkeeping', 'candle', 'A candle, a circle, and a firm tone of voice.',
    { wardAbsorbed: 0.75 }, [['ward', 'inc', 1.2]],
    ['Neat circles', [['ward', 'add', 6]]],
    ['Nested circles', [['wardRegen', 'add', 1.5]]],
    ['Circles they respect', [['resolve', 'add', 10], ['ward', 'add', 15]]],
    ['The unlit candle', [['ward', 'more', 30], ['wardRegen', 'add', 2]]]);
  disc('convalescence', 'Convalescence', 'heart', 'You heal the way other people sulk: thoroughly.',
    { healed: 0.2 }, [['healPower', 'inc', 0.6], ['hpRegen', 'inc', 1.2]],
    ['Knits crooked', [['hpRegen', 'add', 0.8]]],
    ['Knits straight', [['regenPct', 'add', 0.3]]],
    ['Knits overnight', [['healPower', 'inc', 15], ['restHeal', 'add', 10]]],
    ['Knits as you watch', [['regenPct', 'add', 0.8], ['healPower', 'more', 12]]]);
  disc('thirst', 'Thirst', 'fang', 'A perfectly normal thing to be good at.',
    { lifestolen: 0.2 }, [['lifesteal', 'inc', 1], ['attackDamage', 'inc', 0.3]],
    ['A sip', [['lifesteal', 'add', 0.6]]],
    ['A mouthful', [['lifeOnHit', 'add', 2]]],
    ['A round for the house', [['lifesteal', 'add', 1.2], ['maxHp', 'inc', 12]]],
    ['On the tab', [['lifesteal', 'add', 2], ['killHealPct', 'add', 3]]]);
  disc('brinkmanship', 'Brinkmanship', 'skull', 'Most people only get the one lesson.',
    { lowHpTime: 6 }, [['desperateDamage', 'inc', 1.2]],
    ['Fine, actually', [['lastStand', 'add', 4]]],
    ['Seen worse', [['desperateDamage', 'inc', 15], ['lastStand', 'add', 4]]],
    ['Been worse', [['lifesteal', 'add', 1], ['lastStand', 'add', 6]]],
    ['On first-name terms', [['desperateDamage', 'more', 35], ['lastStand', 'add', 8]]]);
  disc('drinking', 'Medicinal drinking', 'flask', 'Strictly for the wounds. All of the wounds.',
    { flasks: 120 }, [['flaskHeal', 'inc', 0.8], ['resVenom', 'add', 0.1]],
    ['Steady hands', [['flaskHeal', 'add', 5]]],
    ['Hollow leg', [['flaskCharges', 'add', 1]]],
    ['Doctor’s orders', [['flaskHeal', 'add', 12], ['resVenom', 'add', 10]]],
    ['Own barrel', [['flaskCharges', 'add', 1], ['healPower', 'inc', 20]]]);
  disc('gettingup', 'Getting back up', 'angel', 'Lying there is the easy part.',
    { revives: 300 }, [['reviveHp', 'inc', 1.5], ['maxHp', 'inc', 0.4]],
    ['One knee', [['reviveHp', 'add', 10]]],
    ['Both feet', [['vigor', 'add', 8]]],
    ['Dusts self off', [['reviveHp', 'add', 15], ['allDamage', 'inc', 15]]],
    ['Will not take the hint', [['revives', 'add', 1]]]);
  disc('stamina', 'Stamina', 'hourglass', 'Fresh air is an acquired taste and you are losing it.',
    { dungeonTime: 0.26 }, [['maxHp', 'inc', 0.4], ['manaRegen', 'inc', 0.4]],
    ['Second wind', [['hpRegen', 'add', 0.5]]],
    ['Third wind', [['vigor', 'add', 5], ['resolve', 'add', 5]]],
    ['No wind at all', [['regenPct', 'add', 0.3], ['moveSpeed', 'inc', 10]]],
    ['Does not need air', [['maxHp', 'more', 12], ['manaRegen', 'more', 15]]]);

  /* ==================== Craft of killing ==================== */
  group = 'Craft of killing';
  disc('butchery', 'Butchery', 'cleave', 'You no longer see monsters, only cuts.',
    { kills: 0.9 }, [['allDamage', 'inc', 0.5]],
    ['Clean cuts', [['allDamage', 'inc', 5]]],
    ['Knows the joints', [['might', 'add', 6]]],
    ['Whole hog', [['allDamage', 'inc', 20], ['lifeOnKill', 'add', 10]]],
    ['Apron stays on', [['allDamage', 'more', 18]]]);
  disc('exactness', 'Exactness', 'target', 'Measure once, stab once.',
    { crits: 1.5 }, [['critMulti', 'inc', 0.5]],
    ['Good eye', [['critChance', 'add', 2]]],
    ['Better eye', [['critMulti', 'add', 20]]],
    ['The soft spot', [['critChance', 'add', 5]]],
    ['There is always a soft spot', [['critMulti', 'add', 70]]]);
  disc('introductions', 'Introductions', 'arrowup', 'You only get one chance, and so do they.',
    { firstStrikes: 2.1 }, [['openerDamage', 'inc', 1.4]],
    ['Firm handshake', [['openerDamage', 'inc', 12]]],
    ['Straight to business', [['finesse', 'add', 6]]],
    ['Skips the small talk', [['openerDamage', 'inc', 35], ['critChance', 'add', 3]]],
    ['Hello, goodbye', [['openerDamage', 'more', 50]]]);
  disc('mercy', 'Mercy', 'pray', 'They were going anyway, and it is cold down here.',
    { executes: 8 }, [['allDamage', 'inc', 0.4], ['killHealPct', 'inc', 1]],
    ['Kind word', [['executeAt', 'add', 2]]],
    ['Kind blade', [['lifeOnKill', 'add', 6]]],
    ['Kindly stop moving', [['executeAt', 'add', 3], ['attackSpeed', 'inc', 8]]],
    ['No lingering', [['executeAt', 'add', 5], ['killHealPct', 'add', 2]]]);
  disc('thoroughness', 'Thoroughness', 'burst', 'Technically it was dead at the start of the swing.',
    { overkills: 2 }, [['physDamage', 'inc', 0.6], ['overkill', 'inc', 0.8]],
    ['Makes sure', [['overkill', 'add', 10]]],
    ['Makes very sure', [['attackDamage', 'inc', 15]]],
    ['Makes a mess', [['overkill', 'add', 20], ['cleave', 'add', 8]]],
    ['Makes a point', [['overkill', 'add', 30], ['physDamage', 'more', 15]]]);
  disc('crowdwork', 'Crowd work', 'skulls', 'A good audience goes down together.',
    { multikills: 5 }, [['cleave', 'inc', 0.8], ['spellDamage', 'inc', 0.4], ['attackDamage', 'inc', 0.4]],
    ['Works the room', [['cleave', 'add', 6]]],
    ['Two for one', [['killRage', 'add', 1]]],
    ['Standing room only', [['cleave', 'add', 12], ['killRage', 'add', 1]]],
    ['Clears the house', [['cleave', 'add', 20], ['allDamage', 'more', 10]]]);
  disc('giantkilling', 'Giant killing', 'crown', 'Size is just more places to hit.',
    { bossKills: 45 }, [['bossDamage', 'inc', 1.2]],
    ['Stands on a box', [['bossDamage', 'inc', 8]]],
    ['Aims for the knees', [['bossMarrow', 'inc', 25]]],
    ['Brings a ladder', [['bossDamage', 'inc', 25], ['damageTaken', 'more', -4]]],
    ['They bring the ladder', [['bossDamage', 'more', 35], ['bossMarrow', 'more', 25]]]);
  disc('snobbery', 'Snobbery', 'star', 'You have developed a taste for the better class of monster.',
    { eliteKills: 20 }, [['eliteDamage', 'inc', 1.2], ['itemRarity', 'inc', 0.4]],
    ['Discerning', [['eliteDamage', 'inc', 10]]],
    ['Particular', [['eliteChance', 'add', 3]]],
    ['Insufferable', [['eliteDamage', 'inc', 30], ['itemRarity', 'inc', 20]]],
    ['By invitation only', [['eliteChance', 'add', 6], ['eliteDamage', 'more', 30]]]);
  disc('lastlaugh', 'The last laugh', 'claw', 'You were losing. They relaxed.',
    { lowHpKills: 28 }, [['desperateDamage', 'inc', 0.8], ['killHealPct', 'inc', 1]],
    ['Chuckle', [['killHealPct', 'add', 1]]],
    ['Snort', [['lifeOnKill', 'add', 8]]],
    ['Cackle', [['killRage', 'add', 2], ['killHealPct', 'add', 1.5]]],
    ['Nobody else left to laugh', [['killHealPct', 'add', 3], ['desperateDamage', 'more', 20]]]);
  disc('technique', 'Technique', 'slash', 'There is a wrong way to do it, and you have stopped doing that.',
    { casts_strike: 2 }, [['attackDamage', 'inc', 0.7]],
    ['Follows through', [['cooldownRate', 'inc', 5]]],
    ['Follows up', [['attackDamage', 'inc', 12]]],
    ['Follows them home', [['spellEcho', 'add', 5], ['critMulti', 'add', 20]]],
    ['Textbook', [['attackDamage', 'more', 15], ['cooldownRate', 'inc', 15]]]);
  disc('aim', 'Throwing things', 'shard', 'Fire, ice, bad language: it is all in the wrist.',
    { casts_bolt: 1.2 }, [['spellDamage', 'inc', 0.7], ['critChance', 'inc', 0.4]],
    ['Usually forwards', [['spellPower', 'add', 2]]],
    ['Usually at them', [['critChance', 'add', 3]]],
    ['Between the eyes', [['spellDamage', 'inc', 25]]],
    ['Between the eyes, round a corner', [['spellDamage', 'more', 18], ['spellEcho', 'add', 5]]]);
  disc('collateral', 'Collateral', 'spiral', 'Anyone wanting precision should have asked nicely.',
    { casts_nova: 10 }, [['spellDamage', 'inc', 0.6], ['statusDuration', 'inc', 0.4]],
    ['Stand back', [['mana', 'add', 10]]],
    ['Further back', [['spellPower', 'add', 5]]],
    ['Outside, please', [['statusDuration', 'inc', 15], ['spellDamage', 'inc', 20]]],
    ['What room', [['spellDamage', 'more', 18], ['cooldownRate', 'inc', 12]]]);
  disc('muttering', 'Muttering', 'scroll', 'Nobody has asked what you are saying, and you no longer know.',
    { casts: 1.2 }, [['cooldownRate', 'inc', 0.5]],
    ['Under the breath', [['wit', 'add', 4]]],
    ['With gestures', [['cooldownRate', 'inc', 8]]],
    ['In several voices', [['spellEcho', 'add', 6]]],
    ['The voices mutter back', [['spellEcho', 'add', 12], ['cooldownRate', 'more', 10]]]);
  disc('manahandling', 'Breath control', 'gem', 'In through the nose, out through the enemy.',
    { manaSpent: 0.15 }, [['mana', 'inc', 0.8], ['manaRegen', 'inc', 0.6]],
    ['Counts to four', [['mana', 'add', 10]]],
    ['Counts to eight', [['manaRegen', 'add', 1]]],
    ['Loses count', [['manaCost', 'more', -10], ['resolve', 'add', 8]]],
    ['Does not breathe', [['manaRegen', 'more', 30], ['manaCost', 'more', -10]]]);
  disc('peptalks', 'Pep talks', 'burst', 'You are doing very well. You are the best one in this hole.',
    { casts_buff: 10 }, [['buffDuration', 'inc', 0.7], ['allDamage', 'inc', 0.3]],
    ['Believes some of it', [['buffDuration', 'inc', 8]]],
    ['Believes most of it', [['stunResist', 'add', 15]]],
    ['Quite convincing', [['buffDuration', 'inc', 25], ['cooldownRate', 'inc', 8]]],
    ['Unbearable', [['allDamage', 'more', 12], ['stunResist', 'add', 25]]]);
  disc('needlework', 'Needlework', 'plus', 'A neat stitch, considering whose arm it is.',
    { casts_heal: 90 }, [['healPower', 'inc', 0.8]],
    ['Running stitch', [['healPower', 'inc', 6]]],
    ['Blanket stitch', [['ward', 'add', 10]]],
    ['Decorative border', [['healPower', 'inc', 18], ['wardRegen', 'add', 1.5]]],
    ['More thread than man', [['healPower', 'more', 20], ['maxHp', 'inc', 20]]]);

  /* ==================== Elements and ailments ==================== */
  group = 'Elements';
  disc('bluntfacts', 'Blunt facts', 'hammer', 'No fire, no frost, just the plain weight of the matter.',
    { hits_phys: 0.38 }, [['physDamage', 'inc', 0.7]],
    ['Stated clearly', [['physDamage', 'inc', 6]]],
    ['Repeated', [['penetration', 'add', 6]]],
    ['Underlined', [['physDamage', 'inc', 25], ['bleedChance', 'add', 6]]],
    ['Not up for debate', [['physDamage', 'more', 18], ['penetration', 'add', 8]]]);
  disc('pyrology', 'Pyrology', 'flame', 'You used to be the one telling people not to play with it.',
    { hits_fire: 0.5 }, [['fireDamage', 'inc', 0.9], ['resFire', 'add', 0.1]],
    ['No eyebrows', [['flatFire', 'add', 2]]],
    ['No regrets', [['burnChance', 'add', 8]]],
    ['No evidence', [['fireDamage', 'inc', 30], ['resFire', 'add', 10]]],
    ['The good kind of smoke', [['fireDamage', 'more', 25], ['flatFire', 'add', 12]]]);
  disc('coldcraft', 'Coldcraft', 'snow', 'Slows decay, joints, and complaints.',
    { hits_frost: 0.6 }, [['frostDamage', 'inc', 0.9], ['resFrost', 'add', 0.1]],
    ['Numb fingers', [['flatFrost', 'add', 2]]],
    ['Numb feelings', [['chillChance', 'add', 8]]],
    ['Breath hangs', [['frostDamage', 'inc', 30], ['resFrost', 'add', 10]]],
    ['Heart of winter', [['frostDamage', 'more', 25], ['flatFrost', 'add', 12]]]);
  disc('stormcalling', 'Stormcalling', 'storm', 'There is no sky down here. It comes anyway.',
    { hits_storm: 0.55 }, [['stormDamage', 'inc', 0.9], ['resStorm', 'add', 0.1]],
    ['Hair on end', [['flatStorm', 'add', 2]]],
    ['Teeth on edge', [['shockChance', 'add', 8]]],
    ['Smells of tin', [['stormDamage', 'inc', 30], ['resStorm', 'add', 10]]],
    ['Answers when called', [['stormDamage', 'more', 25], ['flatStorm', 'add', 12]]]);
  disc('toxicology', 'Toxicology', 'venom', 'The dose makes the poison, so bring plenty.',
    { hits_venom: 1, poisons: 3 }, [['venomDamage', 'inc', 0.9], ['resVenom', 'add', 0.1]],
    ['Washes hands', [['poisonChance', 'add', 5]]],
    ['Labels the jars', [['venomDamage', 'inc', 15]]],
    ['Swaps the labels', [['poisonChance', 'add', 10], ['resVenom', 'add', 10]]],
    ['Tastes it to check', [['venomDamage', 'more', 25], ['poisonChance', 'add', 10]]]);
  disc('gloom', 'Gloom', 'shadow', 'You are not brooding. You are reloading.',
    { hits_shadow: 0.65 }, [['shadowDamage', 'inc', 0.9], ['resShadow', 'add', 0.1]],
    ['Prefers the corner', [['flatShadow', 'add', 2]]],
    ['Is the corner', [['dodge', 'add', 3]]],
    ['Dims a room', [['shadowDamage', 'inc', 30], ['resShadow', 'add', 10]]],
    ['Night follows you about', [['shadowDamage', 'more', 25], ['flatShadow', 'add', 12]]]);
  disc('bloodletting', 'Bloodletting', 'blood', 'Restores the balance of the humours, chiefly yours.',
    { bleeds: 1.8 }, [['bleedPower', 'inc', 1]],
    ['Finds a vein', [['bleedChance', 'add', 4]]],
    ['Finds the vein', [['bleedPower', 'inc', 15]]],
    ['Needs a bucket', [['bleedChance', 'add', 8], ['statusDuration', 'inc', 15]]],
    ['Needs a second bucket', [['bleedPower', 'more', 40]]]);
  disc('kindling', 'Kindling', 'embers', 'Everything is firewood if you are patient.',
    { burns: 3.5 }, [['burnPower', 'inc', 1]],
    ['Catches first time', [['burnChance', 'add', 4]]],
    ['Burns even', [['burnPower', 'inc', 15]]],
    ['Burns all night', [['burnChance', 'add', 8], ['statusDuration', 'inc', 15]]],
    ['Burns underwater', [['burnPower', 'more', 40]]]);
  disc('festering', 'Festering', 'vial', 'It gets worse before it gets better, and then it does not get better.',
    { poisons: 5 }, [['poisonPower', 'inc', 1]],
    ['Bit of a tickle', [['poisonChance', 'add', 4]]],
    ['Bit of a cough', [['poisonPower', 'inc', 15]]],
    ['Send for the priest', [['poisonChance', 'add', 8], ['statusDuration', 'inc', 15]]],
    ['Send for a digger', [['poisonPower', 'more', 40]]]);
  disc('coldshoulder', 'The cold shoulder', 'shard', 'They slow down, look hurt, and are then hurt.',
    { chills: 3 }, [['chillPower', 'inc', 0.6], ['frostDamage', 'inc', 0.4]],
    ['Frosty', [['chillChance', 'add', 5]]],
    ['Icy', [['damageTaken', 'more', -4]]],
    ['Glacial', [['chillChance', 'add', 10], ['chillPower', 'inc', 20]]],
    ['Does not write back', [['chillPower', 'inc', 40], ['allDamage', 'more', 10]]]);
  disc('shockingnews', 'Shocking news', 'bolt', 'Best delivered suddenly, by hand.',
    { shocks: 4 }, [['shockPower', 'inc', 0.8], ['stormDamage', 'inc', 0.4]],
    ['Are you sitting down', [['shockChance', 'add', 5]]],
    ['It gets worse', [['shockPower', 'inc', 15]]],
    ['Nobody told you', [['shockChance', 'add', 10], ['statusDuration', 'inc', 15]]],
    ['It was you all along', [['shockPower', 'inc', 50], ['critMulti', 'add', 30]]]);
  disc('bellringing', 'Bell ringing', 'helm', 'Everyone’s head makes a slightly different note.',
    { stuns: 7 }, [['attackDamage', 'inc', 0.5], ['stunChance', 'inc', 0.5]],
    ['One o’clock', [['stunChance', 'add', 2]]],
    ['Six o’clock', [['stunResist', 'add', 15]]],
    ['Midnight', [['stunChance', 'add', 4], ['critMulti', 'add', 20]]],
    ['Stops the clock', [['stunChance', 'add', 8], ['attackDamage', 'more', 12]]]);
  disc('patience', 'Patience', 'clock', 'You did your part. The rest is waiting.',
    { dotTicks: 0.55 }, [['statusDuration', 'inc', 0.5], ['bleedPower', 'inc', 0.4], ['burnPower', 'inc', 0.4], ['poisonPower', 'inc', 0.4]],
    ['Whistles', [['statusDuration', 'inc', 6]]],
    ['Brings a chair', [['regenPct', 'add', 0.2]]],
    ['Brings a book', [['statusDuration', 'inc', 15], ['disciplineGain', 'inc', 8]]],
    ['Outlives everyone', [['bleedPower', 'more', 15], ['burnPower', 'more', 15], ['poisonPower', 'more', 15]]]);

  /* ==================== The dead: commanding, joining, returning ==================== */
  group = 'The dead';
  disc('command', 'Command', 'skulls', 'They listen better than the living, having fewer plans.',
    { minionHits: 0.65 }, [['minionDamage', 'inc', 1.2]],
    ['Clears throat', [['minionDamage', 'inc', 8]]],
    ['Points', [['minionSpeed', 'inc', 10]]],
    ['Raises an eyebrow', [['minionCount', 'add', 1]]],
    ['Need not speak', [['minionDamage', 'more', 30], ['minionSpeed', 'inc', 20]]]);
  disc('delegation', 'Delegation', 'hand', 'You could do it yourself, but then what are they for.',
    { minionKills: 6 }, [['minionSpeed', 'inc', 0.6], ['minionDamage', 'inc', 0.5]],
    ['Writes a list', [['minionSpeed', 'inc', 6]]],
    ['Checks nothing', [['marrowGain', 'inc', 8]]],
    ['Takes the credit', [['allDamage', 'inc', 20]]],
    ['Takes the day off', [['minionCount', 'add', 1], ['offlineRate', 'add', 2.5]]]);
  disc('humanshields', 'Human shields', 'coffin', 'He volunteered. You heard a creak.',
    { minionGuards: 14 }, [['maxHp', 'inc', 0.5], ['minionGuard', 'inc', 0.8]],
    ['Stands behind', [['minionGuard', 'add', 3]]],
    ['Stands well behind', [['armour', 'inc', 15]]],
    ['Sends flowers', [['minionGuard', 'add', 5], ['minionDamage', 'inc', 15]]],
    ['Runs out of flowers', [['minionGuard', 'add', 8], ['damageTaken', 'more', -6]]]);
  disc('rousing', 'Rousing', 'ghost', 'Knock twice, stand back, avoid sudden sunlight.',
    { casts_summon: 7 }, [['buffDuration', 'inc', 0.5], ['minionDamage', 'inc', 0.6]],
    ['Knocks', [['mana', 'add', 10]]],
    ['Lets self in', [['minionDamage', 'inc', 15]]],
    ['Has a key', [['minionCount', 'add', 1]]],
    ['It was open', [['minionDamage', 'more', 20], ['cooldownRate', 'inc', 15]]]);
  disc('dying', 'Dying', 'tombstone', 'Practice has not made it pleasant, but it has made it profitable.',
    { deaths: 42 }, [['marrowGain', 'inc', 0.8], ['deathMarrow', 'add', 0.1]],
    ['Knows the drill', [['deathMarrow', 'add', 5]]],
    ['Has a favourite spot', [['marrowGain', 'inc', 12], ['startLevel', 'add', 1]]],
    ['Brings own cushion', [['deathMarrow', 'add', 10], ['maxHp', 'inc', 15]]],
    ['Regular customer', [['marrowGain', 'more', 25], ['deathMarrow', 'add', 15]]]);
  disc('goingbackdown', 'Going back down', 'stairs', 'Everyone falls down a hole once. It takes character to make it a routine.',
    { runs: 42 }, [['xpGain', 'inc', 1], ['moveSpeed', 'inc', 0.4]],
    ['Knows the first bit', [['startLevel', 'add', 1]]],
    ['Knows the second bit', [['startFloor', 'add', 1]]],
    ['Left the kettle on', [['startLevel', 'add', 2], ['xpGain', 'inc', 15]]],
    ['Forwarding address', [['startFloor', 'add', 3], ['startLevel', 'add', 3]]]);

  /* ==================== Delving: the walking about ==================== */
  group = 'Delving';
  disc('walking', 'Walking', 'footprints', 'One foot, then the other. You are something of an expert.',
    { steps: 0.15 }, [['moveSpeed', 'inc', 0.6]],
    ['Broken-in boots', [['moveSpeed', 'inc', 6]]],
    ['Knows a shortcut', [['finesse', 'add', 4], ['vigor', 'add', 4]]],
    ['Does not stop for stones', [['moveSpeed', 'inc', 15], ['trapDodge', 'add', 8]]],
    ['The floor does the walking', [['moveSpeed', 'more', 20], ['attackSpeed', 'inc', 15]]]);
  disc('trapsense', 'Trap sense', 'trap', 'That tile looked too keen.',
    { trapsDodged: 40 }, [['trapDodge', 'inc', 1.2], ['dodge', 'inc', 0.4]],
    ['Taps the floor', [['trapDodge', 'add', 8]]],
    ['Distrusts the floor', [['dodge', 'add', 2]]],
    ['Distrusts the ceiling', [['trapDodge', 'add', 15], ['critChance', 'add', 4]]],
    ['Trap maker’s despair', [['trapDodge', 'add', 25], ['dodge', 'add', 4]]]);
  disc('hardway', 'Learning the hard way', 'blind', 'A thorough method, if a short one.',
    { traps: 9 }, [['damageTaken', 'inc', -0.4], ['trapDodge', 'inc', 0.5]],
    ['Found one', [['armour', 'add', 6]]],
    ['Found another', [['resAll', 'add', 4]]],
    ['Found the set', [['resAll', 'add', 6], ['maxHp', 'inc', 12]]],
    ['The traps feel bad about it', [['damageTaken', 'more', -10]]]);
  disc('lanternbearing', 'Lantern bearing', 'lantern', 'Hold it up, look brave, walk in.',
    { roomsExplored: 1.1 }, [['lightRadius', 'inc', 1.5]],
    ['Trims the wick', [['lightRadius', 'inc', 10]]],
    ['Fills it before leaving', [['secretChance', 'add', 3], ['chestChance', 'add', 4]]],
    ['Sees round corners', [['lightRadius', 'inc', 30], ['critChance', 'add', 3]]],
    ['The dark steps aside', [['lightRadius', 'more', 30], ['marrowGain', 'more', 12]]]);
  disc('stairmanship', 'Stairmanship', 'arrowup', 'Down is the easy direction. Everything helps you with down.',
    { floors: 6.5 }, [['allDamage', 'inc', 0.4], ['maxHp', 'inc', 0.4]],
    ['Two at a time', [['moveSpeed', 'inc', 8]]],
    ['Uses the banister', [['startFloor', 'add', 1]]],
    ['Slides down it', [['startFloor', 'add', 1], ['allDamage', 'inc', 15]]],
    ['On nodding terms with the bottom', [['startFloor', 'add', 3], ['allDamage', 'more', 10]]]);
  disc('landmarks', 'Landmarks', 'compass', 'Turn left at the body. It will be your body, given time.',
    { bossFloors: 120 }, [['bossMarrow', 'inc', 1.2], ['boonRarity', 'inc', 0.4]],
    ['Draws a map', [['bossMarrow', 'inc', 12]]],
    ['Adds a legend', [['boonRerolls', 'add', 1]]],
    ['Adds sea monsters', [['boonRarity', 'inc', 20], ['bossDamage', 'inc', 20]]],
    ['Becomes a legend', [['bossMarrow', 'more', 40], ['boonRerolls', 'add', 1]]]);
  disc('nosiness', 'Nosiness', 'secret', 'If they wanted it hidden they should have hidden it from you personally.',
    { secrets: 62 }, [['secretChance', 'inc', 1.5], ['itemRarity', 'inc', 0.4]],
    ['Knocks on walls', [['secretChance', 'add', 3]]],
    ['Listens at walls', [['itemRarity', 'inc', 15]]],
    ['Walks through walls', [['secretChance', 'add', 6], ['luck', 'add', 8]]],
    ['The walls gossip', [['secretChance', 'add', 12], ['itemRarity', 'more', 20]]]);
  disc('lockwork', 'Lockwork', 'key', 'Every lock wants to be open. You simply agree with it.',
    { chests: 24 }, [['itemFind', 'inc', 0.6], ['chestChance', 'inc', 0.6]],
    ['Bent hairpin', [['chestChance', 'add', 4]]],
    ['Good set of picks', [['goldGain', 'inc', 15]]],
    ['Uses a boot', [['chestChance', 'add', 8], ['itemFind', 'inc', 20]]],
    ['They open when they hear you', [['chestChance', 'add', 12], ['itemRarity', 'more', 20]]]);
  disc('piety', 'Selective piety', 'shrine', 'You believe in whichever one is nearest.',
    { shrines: 27 }, [['shrinePower', 'inc', 1.2], ['ward', 'inc', 0.4]],
    ['Wipes feet', [['shrinePower', 'inc', 10]]],
    ['Knows the hymn', [['resAll', 'add', 4]]],
    ['Knows the harmony', [['shrinePower', 'inc', 25], ['resShadow', 'add', 10]]],
    ['Prayers get answered', [['shrinePower', 'more', 40], ['resAll', 'add', 6]]]);
  disc('resting', 'Resting', 'campfire', 'Sit down properly. Boots off. This is a craft.',
    { rests: 30 }, [['restHeal', 'inc', 1], ['hpRegen', 'inc', 0.6]],
    ['Forty winks', [['restHeal', 'add', 5]]],
    ['Eighty winks', [['mana', 'add', 15], ['manaRegen', 'add', 0.5]]],
    ['Sleeps with one eye open', [['restHeal', 'add', 12], ['ward', 'add', 15]]],
    ['Sleeps with both eyes open', [['restHeal', 'add', 20], ['regenPct', 'add', 0.5]]]);

  /* ==================== Fortune ==================== */
  group = 'Fortune';
  disc('haggling', 'Haggling', 'coin', 'The dead start high, but they have no head for figures.',
    { goldEarned: 0.28 }, [['goldGain', 'inc', 1]],
    ['Winces at the price', [['goldGain', 'inc', 8]]],
    ['Pretends to leave', [['enhanceThrift', 'add', 5]]],
    ['Actually leaves', [['goldGain', 'inc', 30], ['enhanceThrift', 'add', 5]]],
    ['Gets paid to take it', [['goldGain', 'more', 40], ['enhanceThrift', 'add', 8]]]);
  disc('marrowing', 'Marrowing', 'marrow', 'There is a knack to it. You would rather not demonstrate at dinner.',
    { marrowEarned: 0.19 }, [['marrowGain', 'inc', 0.7]],
    ['Long spoon', [['marrowGain', 'inc', 6]]],
    ['Longer spoon', [['thrift', 'add', 2]]],
    ['Cracks them clean', [['marrowGain', 'inc', 25], ['thrift', 'add', 2]]],
    ['Bones offer it up', [['marrowGain', 'more', 25], ['thrift', 'add', 4]]]);
  disc('looting', 'Looting', 'chestbox', 'It is not stealing if they are dead. You checked with one of them.',
    { itemsFound: 28 }, [['itemFind', 'inc', 0.8]],
    ['Checks pockets', [['itemFind', 'inc', 8]]],
    ['Checks boots', [['luck', 'add', 6]]],
    ['Checks teeth', [['itemFind', 'inc', 25], ['goldGain', 'inc', 15]]],
    ['Leaves only the outline', [['itemFind', 'more', 30], ['itemRarity', 'inc', 25]]]);
  disc('appraisal', 'Appraisal', 'ring', 'You hold it to the light, suck your teeth, and pocket it.',
    { raresFound: 280 }, [['itemRarity', 'inc', 0.9]],
    ['Knows brass', [['itemRarity', 'inc', 8]]],
    ['Knows gold', [['dustGain', 'inc', 15]]],
    ['Knows a forgery', [['itemRarity', 'inc', 30]]],
    ['Knows the forger', [['itemRarity', 'more', 30], ['luck', 'add', 12]]]);
  disc('legendkeeping', 'Unlikely provenance', 'crown', 'It belonged to a king. Several people belonged to it.',
    { mythicsFound: 3000 }, [['itemRarity', 'inc', 0.6], ['allDamage', 'inc', 0.4]],
    ['Has a certificate', [['itemRarity', 'inc', 10]]],
    ['Has a curse', [['allDamage', 'inc', 12]]],
    ['Has a museum on its trail', [['luck', 'add', 15], ['itemRarity', 'inc', 25]]],
    ['Has you', [['allDamage', 'more', 15], ['itemRarity', 'more', 25]]]);
  disc('scrapping', 'Scrapping', 'dust', 'Somebody’s heirloom is somebody else’s fine grey powder.',
    { itemsSalvaged: 45 }, [['dustGain', 'inc', 1]],
    ['Sweeps up', [['dustGain', 'inc', 10]]],
    ['Sieves it', [['goldGain', 'inc', 12]]],
    ['Wastes nothing', [['dustGain', 'inc', 35], ['armour', 'inc', 15]]],
    ['Ashes to assets', [['dustGain', 'more', 50], ['goldGain', 'inc', 25]]]);
  disc('tinkering', 'Tinkering', 'anvil', 'Hit it until it is better. Works on most things.',
    { itemsEnhanced: 7 }, [['weaponDamage', 'inc', 0.5], ['armour', 'inc', 0.5]],
    ['Has a small hammer', [['enhanceThrift', 'add', 3]]],
    ['Has a big hammer', [['weaponDamage', 'inc', 12]]],
    ['Has opinions on hammers', [['enhanceThrift', 'add', 6], ['armour', 'inc', 20]]],
    ['Is the hammer', [['weaponDamage', 'more', 18], ['armour', 'more', 18]]]);
  disc('gambling', 'Gambling', 'dice', 'The house always wins, but the house is a crypt and it is not paying attention.',
    { boonsTaken: 24 }, [['boonRarity', 'inc', 0.8], ['goldGain', 'inc', 0.4]],
    ['Beginner’s luck', [['boonRarity', 'inc', 8]]],
    ['Regular’s luck', [['boonRerolls', 'add', 1]]],
    ['Loaded dice', [['boonRarity', 'inc', 25], ['luck', 'add', 8]]],
    ['Owns the table', [['boonRarity', 'more', 40], ['boonRerolls', 'add', 2]]]);
  disc('quickstudy', 'Quick study', 'book', 'You forget it all when you die, but you remember where you left the book.',
    { levelsGained: 6 }, [['xpGain', 'inc', 0.8]],
    ['Skims', [['xpGain', 'inc', 8]]],
    ['Reads ahead', [['startLevel', 'add', 1]]],
    ['Wrote in the margins', [['startLevel', 'add', 2], ['masteryGain', 'inc', 15]]],
    ['Wrote the book', [['xpGain', 'more', 30], ['startLevel', 'add', 3]]]);
  disc('gardening', 'Gardening', 'leaf', 'The tree is watered with marrow and it is, if anything, too happy about it.',
    { nodesBought: 4 }, [['marrowGain', 'inc', 0.4], ['allDamage', 'inc', 0.4]],
    ['Green thumb', [['thrift', 'add', 1]]],
    ['Other thumb also green', [['might', 'add', 5], ['wit', 'add', 5]]],
    ['Should have that looked at', [['thrift', 'add', 3], ['allDamage', 'inc', 15]]],
    ['More bark than skin', [['thrift', 'add', 5], ['maxHp', 'more', 12]]]);
  disc('absenteeism', 'Absenteeism', 'door', 'Some of your best work is done while you are not here.',
    { offlineMinutes: 10 }, [['offlineRate', 'inc', 1], ['goldGain', 'inc', 0.3]],
    ['Long lunch', [['offlineCap', 'add', 1]]],
    ['Long weekend', [['offlineRate', 'add', 1]]],
    ['Leave of absence', [['offlineCap', 'add', 4], ['offlineRate', 'add', 1.5]]],
    ['Who again', [['offlineCap', 'add', 8], ['offlineRate', 'add', 3]]]);

  /* ==================== Lore: knowing your clientele ==================== */
  group = 'Lore';
  disc('lore_undead', 'Lore of the dead', 'bone', 'Professionally, this is rework.',
    { kills_undead: 3 }, [['vsUndead', 'inc', 1.2]],
    ['Checks for a pulse', [['vsUndead', 'inc', 10]]],
    ['Buries them deeper', [['resShadow', 'add', 8]]],
    ['Buries them face down', [['vsUndead', 'inc', 30], ['marrowGain', 'inc', 10]]],
    ['They stay put', [['vsUndead', 'more', 40], ['minionDamage', 'inc', 20]]]);
  disc('lore_beast', 'Lore of beasts', 'paw', 'Make yourself look large. Then be large, briefly and suddenly.',
    { kills_beast: 2.3 }, [['vsBeast', 'inc', 1.2]],
    ['Knows the droppings', [['vsBeast', 'inc', 10]]],
    ['Knows the den', [['dodge', 'add', 2]]],
    ['Knows the soft belly', [['vsBeast', 'inc', 30], ['critChance', 'add', 3]]],
    ['Smells like one', [['vsBeast', 'more', 40], ['attackSpeed', 'inc', 12]]]);
  disc('lore_construct', 'Lore of constructs', 'gear', 'Somebody built it, so somebody skipped a step.',
    { kills_construct: 12 }, [['vsConstruct', 'inc', 1.2]],
    ['Looks for the screws', [['vsConstruct', 'inc', 10]]],
    ['Loosens the screws', [['penetration', 'add', 5]]],
    ['Keeps the screws', [['vsConstruct', 'inc', 30], ['armour', 'inc', 15]]],
    ['Voids the warranty', [['vsConstruct', 'more', 40], ['penetration', 'add', 8]]]);
  disc('lore_heretic', 'Lore of heretics', 'book', 'You have heard all about the end times. They keep being early.',
    { kills_heretic: 22 }, [['vsHeretic', 'inc', 1.2]],
    ['Owns the pamphlet', [['vsHeretic', 'inc', 10]]],
    ['Read the pamphlet', [['stunResist', 'add', 12]]],
    ['Corrected the pamphlet', [['vsHeretic', 'inc', 30], ['spellDamage', 'inc', 15]]],
    ['Founded a rival church', [['vsHeretic', 'more', 40], ['resStorm', 'add', 12]]]);
  disc('lore_aberration', 'Lore of aberrations', 'tentacle', 'Count the limbs, give up, hit the middle.',
    { kills_aberration: 3.5 }, [['vsAberration', 'inc', 1.2]],
    ['Stops staring', [['vsAberration', 'inc', 10]]],
    ['Stares back', [['resVenom', 'add', 8]]],
    ['It blinks first', [['vsAberration', 'inc', 30], ['statusDuration', 'inc', 12]]],
    ['They find you odd', [['vsAberration', 'more', 40], ['resAll', 'add', 5]]]);
  disc('lore_demon', 'Lore of demons', 'demon', 'Never sign anything. Never shake hands. Aim for the horns.',
    { kills_demon: 14 }, [['vsDemon', 'inc', 1.2]],
    ['Reads the small print', [['vsDemon', 'inc', 10]]],
    ['Asks for a copy', [['resFire', 'add', 8]]],
    ['Strikes a clause', [['vsDemon', 'inc', 30], ['bossDamage', 'inc', 15]]],
    ['They owe you', [['vsDemon', 'more', 40], ['allDamage', 'more', 8]]]);
  disc('gravetheology', 'Grave theology', 'coffin', 'A rare field. You are its only living expert, on and off.',
    { burials: 2000 }, [['disciplineGain', 'inc', 1], ['marrowGain', 'inc', 1]],
    ['First principles', [['disciplineGain', 'inc', 15]]],
    ['Second opinions', [['masteryGain', 'inc', 25]]],
    ['Third coffin', [['marrowGain', 'more', 25], ['disciplineGain', 'more', 15]]],
    ['Last word', [['allDamage', 'more', 30], ['maxHp', 'more', 30]]]);
})(typeof window !== 'undefined' ? window : globalThis);
