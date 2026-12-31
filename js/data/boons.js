/* Boons: drafted during a descent, gone at the end of it. mods are per stack.
   A descent only sees four to six of them, on top of a tree that already adds hundreds of percent, so damage and life
   boons are 'more', never 'inc': a pick has to be felt at floor 40 as much as at floor 5. As a rule of thumb the hero's
   staying power (life lost per floor) improves by about 15 to 25% from rarity 0, a third from 1, half from 2, and close to
   double from 3. Rarity 4 changes the rules: a keystone flag, always with something to make the flag worth having at once.
   desc explains a word the numbers use (cleave, bleed, ward), or is empty: the card already shows every number.
   tag is the school, used for colour and grouping. needs hides a boon until that stat is above zero.
   company: dealt only to somebody who holds two cards of that school (needsKind). It does what says says, carried out by js/answers.js under the name in rule; worth is what that comes to on average, for the chooser.
   bargain: a gift and its price, both in mods, the price last (from pays on). The price has to be felt: js/boons.js (fits) keeps a card from anybody who has nothing to pay with. */
(function (root) {
  'use strict';
  const MD = root.MD, B = MD.DATA.boons = {};
  const boon = (rarity, tag, id, name, icon, max, desc, mods, needs) => {
    B[id] = { id, name, icon, rarity, max, tag, desc, mods };
    if (needs) B[id].needs = needs;
  };

  /* ---------- steel: attacks ---------- */
  boon(0, 'steel', 'whetstone', 'Pocket whetstone', 'sword', 5, '', [['attackDamage', 'more', 20]]);
  boon(0, 'steel', 'quickwrists', 'Quick wrists', 'speed', 5, '', [['attackSpeed', 'more', 15]]);
  boon(0, 'steel', 'sharpeye', 'Sharp eye', 'eye', 5, '', [['critChance', 'add', 10], ['critMulti', 'add', 15]]);
  boon(0, 'steel', 'heavyhead', 'Heavier head', 'hammer', 4, '', [['physDamage', 'more', 18], ['stunChance', 'add', 4]]);
  boon(1, 'steel', 'widearc', 'Wide arc', 'cleave', 3, 'Cleave: attacks also hit the other enemies.', [['cleave', 'add', 35], ['attackDamage', 'more', 10]]);
  boon(1, 'steel', 'cruelpoint', 'Cruel point', 'dagger', 4, '', [['critMulti', 'add', 50], ['critChance', 'add', 6]]);
  boon(1, 'steel', 'canopener', 'Tin opener', 'brokenshield', 3, 'Penetration ignores enemy armour.', [['penetration', 'add', 30], ['attackDamage', 'more', 15]]);
  boon(1, 'steel', 'firstword', 'The first word', 'target', 3, '', [['openerDamage', 'more', 100], ['attackDamage', 'more', 14]]);
  boon(1, 'steel', 'rhythm', 'Digging rhythm', 'hourglass', 3, 'Each hit in a row on one enemy adds damage, up to 10 hits.', [['comboDamage', 'add', 6]]);
  boon(2, 'steel', 'twiceover', 'Twice over', 'doubleslash', 3, 'Chance to hit twice.', [['doubleStrike', 'add', 30], ['attackDamage', 'more', 8]]);
  boon(2, 'steel', 'giantcutter', 'Tall grave, wide grave', 'tombstone', 2, '', [['bossDamage', 'more', 45], ['eliteDamage', 'more', 45]]);
  boon(2, 'steel', 'spillover', 'Spillover', 'arrowup', 2, 'Overkill carries excess damage to the next enemy.', [['overkill', 'add', 60], ['attackDamage', 'more', 25]]);
  boon(3, 'steel', 'headstaker', 'Closing time', 'axe', 2, 'Execute: enemies below the threshold die at once. Not bosses.', [['executeAt', 'add', 12], ['allDamage', 'more', 25]]);
  boon(3, 'steel', 'whirlwindarm', 'Threshing arm', 'spiral', 2, 'Cleave: attacks also hit the other enemies.', [['attackSpeed', 'more', 40], ['cleave', 'add', 25]]);
  boon(4, 'steel', 'perfectedge', 'The perfect edge', 'sword', 1, '', [['ks_perfectEdge', 'add', 1], ['critChance', 'add', 30]]);
  boon(4, 'steel', 'headsmansdue', 'Headsman’s due', 'axe', 1, 'Execute: enemies below the threshold die at once. Not bosses.', [['ks_executioner', 'add', 1], ['executeAt', 'add', 10], ['attackDamage', 'more', 25]]);

  /* ---------- blood: bleeding, life steal, low life ---------- */
  boon(0, 'blood', 'nick', 'A small nick', 'blood', 4, 'Bleed: 60% of the hit over 5 seconds. Stacks 5 times.', [['bleedChance', 'add', 25], ['bleedPower', 'more', 20]]);
  boon(0, 'blood', 'thickblood', 'Thick blood', 'heart', 5, '', [['maxHp', 'more', 18]]);
  boon(1, 'blood', 'deepcuts', 'Deep cuts', 'slash', 4, '', [['bleedPower', 'more', 50], ['bleedChance', 'add', 10]], 'bleedChance');
  boon(1, 'blood', 'redthirst', 'Red thirst', 'fang', 3, 'Attacks heal you for a share of their damage.', [['lifesteal', 'add', 3], ['attackDamage', 'more', 12]]);
  boon(1, 'blood', 'wakefeast', 'Funeral tea', 'tooth', 3, 'Feast heals you with each kill.', [['killHealPct', 'add', 8], ['maxHp', 'more', 8]]);
  boon(1, 'blood', 'cornered', 'Cornered', 'claw', 3, 'Both work below 35% life.', [['desperateDamage', 'more', 50], ['lastStand', 'add', 20]]);
  boon(2, 'blood', 'warpath', 'Getting into it', 'flame', 3, 'Rage lasts 8 seconds and counts up to 10 kills.', [['killRage', 'add', 6], ['attackSpeed', 'more', 10]]);
  boon(2, 'blood', 'bloodbank', 'Blood bank', 'flask', 2, '', [['lifesteal', 'add', 4], ['maxHp', 'more', 22]]);
  boon(3, 'blood', 'openbook', 'The red ledger', 'book', 2, '', [['bleedChance', 'add', 40], ['bleedPower', 'more', 80]]);
  boon(4, 'blood', 'openwounds', 'Wounds that do not close', 'blood', 1, '', [['ks_openWounds', 'add', 1], ['bleedChance', 'add', 60], ['bleedPower', 'more', 40]]);
  boon(4, 'blood', 'overfed', 'Overfed', 'fang', 1, '', [['ks_vampire', 'add', 1], ['lifesteal', 'add', 6], ['maxHp', 'more', 25]]);
  boon(4, 'blood', 'redmist', 'Red mist', 'skull', 1, '', [['ks_berserk', 'add', 1], ['lifesteal', 'add', 4], ['attackSpeed', 'more', 15]]);

  /* ---------- bone: staying up ---------- */
  boon(0, 'bone', 'coffinlid', 'Coffin lid', 'coffin', 4, '', [['armour', 'add', 10], ['armour', 'more', 40]]);
  boon(0, 'bone', 'lightfeet', 'Light feet', 'boots', 5, '', [['dodge', 'add', 8], ['moveSpeed', 'inc', 6]]);
  boon(0, 'bone', 'scabs', 'Honest scabs', 'plus', 4, '', [['regenPct', 'add', 1], ['healPower', 'more', 15]]);
  boon(1, 'bone', 'doorshield', 'Somebody’s door', 'door', 3, '', [['block', 'add', 18], ['blockPower', 'add', 8], ['armour', 'more', 15]]);
  boon(1, 'bone', 'blessedsalt', 'Blessed salt', 'pray', 3, '', [['resAll', 'add', 20], ['damageTaken', 'more', -6]]);
  boon(1, 'bone', 'candleward', 'Candle ward', 'candle', 3, 'Ward absorbs damage before your life does.', [['ward', 'add', 15], ['ward', 'more', 50], ['wardRegen', 'add', 4], ['damageTaken', 'more', -8]]);
  boon(1, 'bone', 'nailedcoat', 'Nailed coat', 'thorn', 3, 'Attackers take this damage back.', [['thorns', 'add', 8], ['thorns', 'more', 40], ['thornsPct', 'add', 40]]);
  boon(2, 'bone', 'sparelife', 'Spare flask', 'flask', 2, 'You drink at 35% life. Flasks refill each floor.', [['flaskCharges', 'add', 1], ['flaskHeal', 'add', 20], ['maxHp', 'more', 12]]);
  boon(2, 'bone', 'thickskin', 'Hard to impress', 'shield', 3, 'Steadiness is the chance to ignore stuns and curses.', [['damageTaken', 'more', -18], ['stunResist', 'add', 25]]);
  boon(3, 'bone', 'secondgrave', 'Second plot', 'angel', 1, '', [['revives', 'add', 1], ['reviveHp', 'add', 40]]);
  boon(3, 'bone', 'bastion', 'Mausoleum', 'wall', 2, '', [['damageTaken', 'more', -25], ['maxHp', 'more', 30]]);
  boon(4, 'bone', 'notyet', 'Not yet', 'hourglass', 1, 'Last stand reduces damage below 35% life.', [['ks_undying', 'add', 1], ['lastStand', 'add', 30], ['maxHp', 'more', 20]]);
  boon(4, 'bone', 'maiden', 'Iron maiden', 'thorn', 1, '', [['ks_ironMaiden', 'add', 1], ['armour', 'more', 60], ['thorns', 'add', 15]]);
  boon(4, 'bone', 'colossus', 'Too big to bury', 'golem', 1, '', [['ks_colossus', 'add', 1], ['maxHp', 'more', 45]]);

  /* ---------- ember: fire ---------- */
  boon(0, 'ember', 'hotcoals', 'Pocketful of coals', 'embers', 4, '', [['flatFire', 'add', 5], ['fireDamage', 'more', 25]]);
  boon(1, 'ember', 'tinder', 'Dry tinder', 'torch', 4, 'Burn: 90% of the hit over 4 seconds. Only the strongest counts.', [['burnChance', 'add', 25], ['burnPower', 'more', 30]]);
  boon(2, 'ember', 'pitchblack', 'Pitch and tallow', 'flame', 3, '', [['burnPower', 'more', 60], ['statusDuration', 'inc', 25]], 'burnChance');
  boon(3, 'ember', 'cremation', 'Cremation rate', 'campfire', 2, '', [['fireDamage', 'more', 60], ['burnChance', 'add', 35], ['allDamage', 'more', 15]]);
  boon(4, 'ember', 'wildfire', 'It spreads', 'flame', 1, '', [['ks_wildfire', 'add', 1], ['burnChance', 'add', 40], ['burnPower', 'more', 60]]);

  /* ---------- rime: frost ---------- */
  boon(0, 'rime', 'coldhands', 'Cold hands', 'hand', 4, '', [['flatFrost', 'add', 5], ['frostDamage', 'more', 25]]);
  boon(1, 'rime', 'morgueair', 'Morgue air', 'snow', 4, 'Chill: enemies act 25% slower for 4 seconds.', [['chillChance', 'add', 30], ['chillPower', 'inc', 30]]);
  boon(2, 'rime', 'longwinter', 'A long winter', 'shard', 3, '', [['frostDamage', 'more', 45], ['chillPower', 'inc', 40]], 'chillChance');
  boon(3, 'rime', 'deepfreeze', 'Cold storage', 'wall', 2, '', [['frostDamage', 'more', 60], ['damageTaken', 'more', -18]]);
  boon(4, 'rime', 'shatter', 'Handle with care', 'shard', 1, '', [['ks_shatter', 'add', 1], ['chillChance', 'add', 50], ['frostDamage', 'more', 50]]);

  /* ---------- storm ---------- */
  boon(0, 'storm', 'staticcling', 'Static cling', 'bolt', 4, '', [['flatStorm', 'add', 5], ['stormDamage', 'more', 25]]);
  boon(1, 'storm', 'copperwire', 'Copper wire', 'chain', 4, 'Shock: enemies take 20% more damage for 4 seconds.', [['shockChance', 'add', 25], ['shockPower', 'inc', 40]]);
  boon(2, 'storm', 'conductor', 'Lightning rod', 'spear', 3, '', [['stormDamage', 'more', 45], ['attackSpeed', 'more', 12]]);
  boon(3, 'storm', 'stormfront', 'Weather, indoors', 'storm', 2, '', [['stormDamage', 'more', 60], ['shockChance', 'add', 35], ['allDamage', 'more', 15]]);
  boon(4, 'storm', 'thunderhead', 'Every fifth word is thunder', 'storm', 1, '', [['ks_thunderhead', 'add', 1], ['attackSpeed', 'more', 25], ['stormDamage', 'more', 30]]);

  /* ---------- rot: venom ---------- */
  boon(0, 'rot', 'graverot', 'Grave rot', 'venom', 4, 'Poison: 40% of the hit over 6 seconds. Stacks without limit.', [['poisonChance', 'add', 25], ['poisonPower', 'more', 20]]);
  boon(1, 'rot', 'badair', 'Bad air', 'mushroom', 4, '', [['poisonPower', 'more', 50], ['poisonChance', 'add', 10]], 'poisonChance');
  boon(2, 'rot', 'slowdeath', 'No hurry', 'clock', 3, '', [['statusDuration', 'inc', 40], ['bleedChance', 'add', 15], ['poisonChance', 'add', 15], ['bleedPower', 'more', 30], ['poisonPower', 'more', 30]]);
  boon(3, 'rot', 'apothecary', 'The apothecary’s mistake', 'vial', 2, '', [['poisonChance', 'add', 40], ['poisonPower', 'more', 90], ['allDamage', 'more', 15]]);
  boon(4, 'rot', 'plague', 'Patient zero', 'rat', 1, '', [['ks_plague', 'add', 1], ['poisonChance', 'add', 50], ['poisonPower', 'more', 60], ['allDamage', 'more', 20]]);

  /* ---------- dusk: shadow, dodging ---------- */
  boon(0, 'dusk', 'lampblack', 'Lampblack', 'shadow', 4, '', [['flatShadow', 'add', 5], ['shadowDamage', 'more', 25]]);
  boon(1, 'dusk', 'blindcorner', 'Blind corner', 'blind', 3, '', [['critChance', 'add', 12], ['dodge', 'add', 8]]);
  boon(2, 'dusk', 'longshadow', 'Long shadow', 'moon', 3, '', [['shadowDamage', 'more', 40], ['openerDamage', 'more', 70], ['attackDamage', 'more', 12]]);
  boon(3, 'dusk', 'eclipse', 'Lights out', 'moon', 2, '', [['shadowDamage', 'more', 60], ['critChance', 'add', 15], ['allDamage', 'more', 15]]);
  boon(4, 'dusk', 'ghoststep', 'Ghost step', 'footprints', 1, '', [['ks_ghostStep', 'add', 1], ['dodge', 'add', 18], ['critMulti', 'add', 60]]);

  /* ---------- the dead: minions ---------- */
  boon(0, 'dead', 'oldfriend', 'An old client', 'skull', 3, 'Bound dead fight beside you.', [['minionCount', 'add', 1], ['minionDamage', 'more', 20]]);
  boon(1, 'dead', 'drill', 'Drill sergeant', 'crown', 4, '', [['minionDamage', 'more', 45], ['minionSpeed', 'more', 12]], 'minionCount');
  boon(2, 'dead', 'pallbearers', 'Pallbearers', 'coffin', 2, 'Guardian dead can take a hit for you.', [['minionCount', 'add', 1], ['minionGuard', 'add', 18], ['minionDamage', 'more', 25]]);
  boon(3, 'dead', 'fullhouse', 'The whole row', 'skulls', 2, '', [['minionCount', 'add', 2], ['minionDamage', 'more', 40]]);
  boon(4, 'dead', 'legion', 'A quorum', 'skulls', 1, '', [['ks_legion', 'add', 1], ['minionCount', 'add', 2], ['minionDamage', 'more', 50]]);
  boon(4, 'dead', 'lonewolf', 'Nobody came', 'wolf', 1, '', [['ks_loneWolf', 'add', 1], ['allDamage', 'more', 40]]);

  /* ---------- mutter: abilities and mana ---------- */
  boon(0, 'mutter', 'mumbling', 'Mumbling', 'scroll', 5, '', [['spellDamage', 'more', 30]]);
  boon(0, 'mutter', 'deepbreath', 'A deep breath', 'gem', 4, '', [['mana', 'more', 25], ['manaRegen', 'more', 40], ['spellDamage', 'more', 8]]);
  boon(1, 'mutter', 'nimblefingers', 'Practised gestures', 'fist', 4, '', [['cooldownRate', 'more', 25], ['manaCost', 'more', -10]]);
  boon(1, 'mutter', 'crib', 'Crib notes', 'book', 3, '', [['spellPower', 'inc', 40], ['manaCost', 'more', -15]]);
  boon(2, 'mutter', 'encore', 'Encore', 'star', 3, 'Echo uses an ability twice for one cost.', [['spellEcho', 'add', 35], ['spellDamage', 'more', 20]]);
  boon(3, 'mutter', 'grimoire', 'A dead man’s notes', 'quill', 2, '', [['spellDamage', 'more', 60], ['cooldownRate', 'more', 25], ['allDamage', 'more', 12]]);
  boon(4, 'mutter', 'timedebt', 'Borrowed time', 'clock', 1, '', [['ks_timeDebt', 'add', 1], ['cooldownRate', 'more', 40], ['manaRegen', 'more', 60]]);
  boon(4, 'mutter', 'spellblade', 'Words on the blade', 'sword', 1, '', [['ks_spellblade', 'add', 1], ['spellDamage', 'inc', 80]]);
  boon(4, 'mutter', 'reaper', 'The big scythe', 'skull', 1, '', [['ks_reaper', 'add', 1], ['spellDamage', 'more', 30], ['attackDamage', 'more', 30]]);
  boon(4, 'mutter', 'bloodprice', 'Paid in full', 'blood', 1, '', [['ks_bloodPrice', 'add', 1], ['spellDamage', 'more', 60], ['regenPct', 'add', 1], ['allDamage', 'more', 15]]);

  /* ---------- fortune and lantern: what you carry out ---------- */
  boon(0, 'fortune', 'deeppockets', 'Deeper pockets', 'marrow', 4, '', [['marrowGain', 'more', 20]]);
  boon(0, 'fortune', 'gravegoods', 'Grave goods', 'coins', 4, '', [['goldGain', 'more', 40], ['itemFind', 'more', 30]]);
  boon(0, 'lantern', 'brighterwick', 'Brighter wick', 'lantern', 3, '10% more light also gives 1% more marrow.', [['lightRadius', 'inc', 30], ['trapDodge', 'add', 25], ['moveSpeed', 'more', 15]]);
  boon(1, 'lantern', 'studious', 'Keen student', 'scroll', 3, '', [['xpGain', 'more', 40], ['disciplineGain', 'more', 25]]);
  boon(1, 'lantern', 'shortcuts', 'Previous visits', 'map', 2, 'Rest heals you on the stairs between floors.', [['moveSpeed', 'more', 25], ['restHeal', 'add', 20]]);
  boon(2, 'fortune', 'bigspender', 'Worth the trouble', 'crown', 2, 'Elites pay 3 times the reward.', [['eliteChance', 'add', 12], ['eliteDamage', 'more', 45], ['marrowGain', 'more', 20]]);
  boon(2, 'fortune', 'luckycoin', 'The ferryman’s coin', 'coin', 2, '', [['luck', 'add', 25], ['boonRarity', 'inc', 40], ['boonRerolls', 'add', 1]]);
  boon(3, 'fortune', 'marrowtithe', 'Marrow tithe', 'marrow', 2, 'Last rites adds marrow when you die.', [['marrowGain', 'more', 40], ['deathMarrow', 'add', 20]]);
  boon(3, 'lantern', 'fourthopinion', 'A fourth opinion', 'dice', 1, '', [['boonChoices', 'add', 1], ['boonRarity', 'inc', 80], ['xpGain', 'more', 30]]);
  boon(4, 'fortune', 'miser', 'You can take it with you', 'scales', 1, '', [['ks_miser', 'add', 1], ['goldGain', 'more', 60], ['allDamage', 'more', 20]]);

  /* ---------- cards that want company ---------- */
  const company = (tag, id, name, icon, desc, says, worth, mods, needs) => { boon(2, tag, id, name, icon, 1, desc, mods || []); Object.assign(B[id], { rule: id, says, worth, needsKind: 2 }, needs ? { wants: needs } : null); };
  company('steel', 'seventh', 'Seventh time lucky', 'dice', '', 'Every 7th attack deals 3 times the damage.', 9 / 7);
  company('blood', 'stillwarm', 'Still warm', 'heart', '', 'A kill within 4 seconds of the last heals 4% of your life.', 1.25);
  company('bone', 'noted', 'Noted', 'quill', '', 'Every 4th hit you take deals 75% less damage.', 4 / 3.25);
  company('ember', 'sympathy', 'Sympathy', 'flame', '', 'When a burning enemy dies, its remaining burn moves to the next one.', 1.25, null, 'burn');
  company('rime', 'coldwelcome', 'Cold welcome', 'door', '', 'Your first hit on each enemy deals double damage. Not on bosses.', 1.25);
  company('storm', 'badwiring', 'Bad wiring', 'chain', '', 'Every 4th ability also hits all shocked enemies for 180% of ability power.', 1.25, null, 'shock');
  company('rot', 'thesoup', 'It was the soup', 'mushroom', '', 'When a poisoned enemy dies, the others get one of its poisons.', 1.25, null, 'poison');
  company('dusk', 'afteryou', 'After you', 'footprints', '', 'After you dodge, your next hit deals 2.5 times the damage.', 1.3, null, 'dodge');
  company('dead', 'onemore', 'Room for one more', 'coffin', '', 'Every 6th enemy you kill fights for you for 15 seconds.', 1.25, null, 'dead');
  company('mutter', 'backrow', 'Once more for those at the back', 'scroll', '', 'Every 5th ability is used twice.', 6 / 5, null, 'kit');
  company('fortune', 'finders', 'Finders keepers', 'coins', '', 'The first kill on each floor pays triple gold.', 1, [['allDamage', 'more', 20]]);
  company('lantern', 'nowyousee', 'Now you see it', 'lantern', '', 'Deal 30% more damage for 30 seconds after a chest, hidden cache or shrine.', 1.23);

  /* ---------- bargains: more than a rare card gives, and something to pay for it ---------- */
  const bargain = (tag, id, name, icon, desc, gift, price, wants) => { boon(2, tag, id, name, icon, 1, desc, gift.concat(price)); Object.assign(B[id], { bargain: true, pays: gift.length }, wants ? { wants } : null); };
  bargain('bone', 'heavyboots', 'Heavy boots', 'anvil', '', [['damageTaken', 'more', -30]], [['attackSpeed', 'more', -10]]);
  bargain('steel', 'glassjaw', 'Glass jaw', 'tooth', '', [['allDamage', 'more', 55]], [['maxHp', 'more', -18]]);
  bargain('fortune', 'leakingpurse', 'Leaking purse', 'coin', '', [['marrowGain', 'more', 55]], [['goldGain', 'more', -50]]);
  bargain('dusk', 'shuteyes', 'Shut eyes', 'blind', '', [['critMulti', 'add', 100]], [['dodge', 'add', -10]], 'crit');
  bargain('mutter', 'cheapcandle', 'Cheap candle', 'candle', '', [['spellDamage', 'more', 50]], [['manaRegen', 'more', -30]], 'mana');
  bargain('dead', 'badcompany', 'Bad company', 'skulls', '', [['minionDamage', 'more', 60]], [['attackDamage', 'more', -15]], 'dead');
  bargain('steel', 'onegoodarm', 'One good arm', 'fist', '', [['attackDamage', 'more', 50]], [['block', 'add', -15]]);
  bargain('rot', 'slowpoison', 'Slow poison', 'vial', '', [['poisonPower', 'more', 80], ['burnPower', 'more', 80]], [['attackDamage', 'more', -15], ['spellDamage', 'more', -15]], 'slow');
  bargain('blood', 'offthebottle', 'Off the bottle', 'flask', '', [['maxHp', 'more', 45]], [['flaskCharges', 'add', -1]]);
  bargain('mutter', 'wrongend', 'Wrong end of the spade', 'spade', '', [['cooldownRate', 'more', 50]], [['attackSpeed', 'more', -20]], 'kit');
})(typeof window !== 'undefined' ? window : globalThis);
