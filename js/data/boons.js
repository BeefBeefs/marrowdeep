/* Boons: drafted during a descent, gone at the end of it. mods are per stack.
   A descent only sees four to six of them, on top of a tree that already adds hundreds of percent, so damage and life
   boons are 'more', never 'inc': a pick has to be felt at floor 40 as much as at floor 5. As a rule of thumb the hero's
   staying power (life lost per floor) improves by about 15 to 25% from rarity 0, a third from 1, half from 2, and close to
   double from 3. Rarity 4 changes the rules: a keystone flag, always with something to make the flag worth having at once.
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
  boon(0, 'steel', 'whetstone', 'Pocket whetstone', 'sword', 5, 'Borrowed from a man who has stopped needing it.', [['attackDamage', 'more', 20]]);
  boon(0, 'steel', 'quickwrists', 'Quick wrists', 'speed', 5, 'Years of digging against the clock.', [['attackSpeed', 'more', 15]]);
  boon(0, 'steel', 'sharpeye', 'Sharp eye', 'eye', 5, 'You notice where the armour stops.', [['critChance', 'add', 10], ['critMulti', 'add', 15]]);
  boon(0, 'steel', 'heavyhead', 'Heavier head', 'hammer', 4, 'On the weapon. Yours is fine.', [['physDamage', 'more', 18], ['stunChance', 'add', 4]]);
  boon(1, 'steel', 'widearc', 'Wide arc', 'cleave', 3, 'Aim for one, apologise to the rest. Attacks also hit everyone nearby.', [['cleave', 'add', 35], ['attackDamage', 'more', 10]]);
  boon(1, 'steel', 'cruelpoint', 'Cruel point', 'dagger', 4, 'It goes in further than it needs to.', [['critMulti', 'add', 50], ['critChance', 'add', 6]]);
  boon(1, 'steel', 'canopener', 'Tin opener', 'brokenshield', 3, 'Knights are mostly packaging.', [['penetration', 'add', 30], ['attackDamage', 'more', 15]]);
  boon(1, 'steel', 'firstword', 'The first word', 'target', 3, 'Your first blow on anything unhurt lands twice as hard.', [['openerDamage', 'more', 100], ['attackDamage', 'more', 14]]);
  boon(1, 'steel', 'rhythm', 'Digging rhythm', 'hourglass', 3, 'Keep hitting the same one and every blow lands harder than the last.', [['comboDamage', 'add', 6]]);
  boon(2, 'steel', 'twiceover', 'Twice over', 'doubleslash', 3, 'In case they missed it. Some attacks land a second time.', [['doubleStrike', 'add', 30], ['attackDamage', 'more', 8]]);
  boon(2, 'steel', 'giantcutter', 'Tall grave, wide grave', 'tombstone', 2, 'You have measured the boss already.', [['bossDamage', 'more', 45], ['eliteDamage', 'more', 45]]);
  boon(2, 'steel', 'spillover', 'Spillover', 'arrowup', 2, 'Waste not, want not. Damage left over from a kill hits the next one.', [['overkill', 'add', 60], ['attackDamage', 'more', 25]]);
  boon(3, 'steel', 'headstaker', 'Closing time', 'axe', 2, 'You ring the bell. Anyone badly wounded goes home at once.', [['executeAt', 'add', 12], ['allDamage', 'more', 25]]);
  boon(3, 'steel', 'whirlwindarm', 'Threshing arm', 'spiral', 2, 'You have become agricultural.', [['attackSpeed', 'more', 40], ['cleave', 'add', 25]]);
  boon(4, 'steel', 'perfectedge', 'The perfect edge', 'sword', 1, 'No lucky hits any more. Just correct ones.', [['ks_perfectEdge', 'add', 1], ['critChance', 'add', 30]]);
  boon(4, 'steel', 'headsmansdue', 'Headsman’s due', 'axe', 1, 'One down is one step closer to the next one down.', [['ks_executioner', 'add', 1], ['executeAt', 'add', 10], ['attackDamage', 'more', 25]]);

  /* ---------- blood: bleeding, life steal, low life ---------- */
  boon(0, 'blood', 'nick', 'A small nick', 'blood', 4, 'It is only a scratch until it is a puddle.', [['bleedChance', 'add', 25], ['bleedPower', 'more', 20]]);
  boon(0, 'blood', 'thickblood', 'Thick blood', 'heart', 5, 'More of you to go around.', [['maxHp', 'more', 18]]);
  boon(1, 'blood', 'deepcuts', 'Deep cuts', 'slash', 4, 'You have started twisting it.', [['bleedPower', 'more', 50], ['bleedChance', 'add', 10]], 'bleedChance');
  boon(1, 'blood', 'redthirst', 'Red thirst', 'fang', 3, 'You tell yourself it is iron tablets.', [['lifesteal', 'add', 3], ['attackDamage', 'more', 12]]);
  boon(1, 'blood', 'wakefeast', 'Funeral tea', 'tooth', 3, 'There is always food afterwards. Every kill feeds you.', [['killHealPct', 'add', 8], ['maxHp', 'more', 8]]);
  boon(1, 'blood', 'cornered', 'Cornered', 'claw', 3, 'Nearly dead, you hit harder and hurt less.', [['desperateDamage', 'more', 50], ['lastStand', 'add', 20]]);
  boon(2, 'blood', 'warpath', 'Getting into it', 'flame', 3, 'The third one is always easier. Each recent kill adds damage.', [['killRage', 'add', 6], ['attackSpeed', 'more', 10]]);
  boon(2, 'blood', 'bloodbank', 'Blood bank', 'flask', 2, 'Deposits only.', [['lifesteal', 'add', 4], ['maxHp', 'more', 22]]);
  boon(3, 'blood', 'openbook', 'The red ledger', 'book', 2, 'Everyone in it is overdrawn.', [['bleedChance', 'add', 40], ['bleedPower', 'more', 80]]);
  boon(4, 'blood', 'openwounds', 'Wounds that do not close', 'blood', 1, 'You have hidden the bandages.', [['ks_openWounds', 'add', 1], ['bleedChance', 'add', 60], ['bleedPower', 'more', 40]]);
  boon(4, 'blood', 'overfed', 'Overfed', 'fang', 1, 'You could not manage another drop. You wear the rest.', [['ks_vampire', 'add', 1], ['lifesteal', 'add', 6], ['maxHp', 'more', 25]]);
  boon(4, 'blood', 'redmist', 'Red mist', 'skull', 1, 'The less life you have, the harder you hit.', [['ks_berserk', 'add', 1], ['lifesteal', 'add', 4], ['attackSpeed', 'more', 15]]);

  /* ---------- bone: staying up ---------- */
  boon(0, 'bone', 'coffinlid', 'Coffin lid', 'coffin', 4, 'Strapped to the front. Resale value is poor.', [['armour', 'add', 10], ['armour', 'more', 40]]);
  boon(0, 'bone', 'lightfeet', 'Light feet', 'boots', 5, 'Everything down here swings where you were.', [['dodge', 'add', 8], ['moveSpeed', 'inc', 6]]);
  boon(0, 'bone', 'scabs', 'Honest scabs', 'plus', 4, 'You close up nearly as fast as you are opened.', [['regenPct', 'add', 1], ['healPower', 'more', 15]]);
  boon(1, 'bone', 'doorshield', 'Somebody’s door', 'door', 3, 'It was already off the hinges when you got there.', [['block', 'add', 18], ['blockPower', 'add', 8], ['armour', 'more', 15]]);
  boon(1, 'bone', 'blessedsalt', 'Blessed salt', 'pray', 3, 'Sprinkle liberally. Do not season the dead.', [['resAll', 'add', 20], ['damageTaken', 'more', -6]]);
  boon(1, 'bone', 'candleward', 'Candle ward', 'candle', 3, 'A thin bright line between you and the paperwork.', [['ward', 'add', 15], ['ward', 'more', 50], ['wardRegen', 'add', 4], ['damageTaken', 'more', -8]]);
  boon(1, 'bone', 'nailedcoat', 'Nailed coat', 'thorn', 3, 'Coffin nails, points outward. Whoever hits you gets some of it back.', [['thorns', 'add', 8], ['thorns', 'more', 40], ['thornsPct', 'add', 40]]);
  boon(2, 'bone', 'sparelife', 'Spare flask', 'flask', 2, 'Labelled “embalming”. Tastes of cloves.', [['flaskCharges', 'add', 1], ['flaskHeal', 'add', 20], ['maxHp', 'more', 12]]);
  boon(2, 'bone', 'thickskin', 'Hard to impress', 'shield', 3, 'You have seen bigger. You buried bigger.', [['damageTaken', 'more', -18], ['stunResist', 'add', 25]]);
  boon(3, 'bone', 'secondgrave', 'Second plot', 'angel', 1, 'You booked two. Good foresight.', [['revives', 'add', 1], ['reviveHp', 'add', 40]]);
  boon(3, 'bone', 'bastion', 'Mausoleum', 'wall', 2, 'People come and go. You are a building.', [['damageTaken', 'more', -25], ['maxHp', 'more', 30]]);
  boon(4, 'bone', 'notyet', 'Not yet', 'hourglass', 1, 'You have a standing appointment and you keep moving it.', [['ks_undying', 'add', 1], ['lastStand', 'add', 30], ['maxHp', 'more', 20]]);
  boon(4, 'bone', 'maiden', 'Iron maiden', 'thorn', 1, 'Let them come to you. Let them all come to you.', [['ks_ironMaiden', 'add', 1], ['armour', 'more', 60], ['thorns', 'add', 15]]);
  boon(4, 'bone', 'colossus', 'Too big to bury', 'golem', 1, 'They would need a second shovel.', [['ks_colossus', 'add', 1], ['maxHp', 'more', 45]]);

  /* ---------- ember: fire ---------- */
  boon(0, 'ember', 'hotcoals', 'Pocketful of coals', 'embers', 4, 'Better in their eyes than in your pocket.', [['flatFire', 'add', 5], ['fireDamage', 'more', 25]]);
  boon(1, 'ember', 'tinder', 'Dry tinder', 'torch', 4, 'The dead are very flammable. It is the wrappings.', [['burnChance', 'add', 25], ['burnPower', 'more', 30]]);
  boon(2, 'ember', 'pitchblack', 'Pitch and tallow', 'flame', 3, 'It does not go out. You have checked with several people.', [['burnPower', 'more', 60], ['statusDuration', 'inc', 25]], 'burnChance');
  boon(3, 'ember', 'cremation', 'Cremation rate', 'campfire', 2, 'Cheaper than burial, and warmer.', [['fireDamage', 'more', 60], ['burnChance', 'add', 35], ['allDamage', 'more', 15]]);
  boon(4, 'ember', 'wildfire', 'It spreads', 'flame', 1, 'You only lit the one.', [['ks_wildfire', 'add', 1], ['burnChance', 'add', 40], ['burnPower', 'more', 60]]);

  /* ---------- rime: frost ---------- */
  boon(0, 'rime', 'coldhands', 'Cold hands', 'hand', 4, 'Warm heart, reportedly.', [['flatFrost', 'add', 5], ['frostDamage', 'more', 25]]);
  boon(1, 'rime', 'morgueair', 'Morgue air', 'snow', 4, 'Keeps them slow. Keeps them fresh.', [['chillChance', 'add', 30], ['chillPower', 'inc', 30]]);
  boon(2, 'rime', 'longwinter', 'A long winter', 'shard', 3, 'It was meant to end in March.', [['frostDamage', 'more', 45], ['chillPower', 'inc', 40]], 'chillChance');
  boon(3, 'rime', 'deepfreeze', 'Cold storage', 'wall', 2, 'Everything in here has a tag on its toe.', [['frostDamage', 'more', 60], ['damageTaken', 'more', -18]]);
  boon(4, 'rime', 'shatter', 'Handle with care', 'shard', 1, 'You did not handle with care.', [['ks_shatter', 'add', 1], ['chillChance', 'add', 50], ['frostDamage', 'more', 50]]);

  /* ---------- storm ---------- */
  boon(0, 'storm', 'staticcling', 'Static cling', 'bolt', 4, 'It is the burial shrouds. They build up.', [['flatStorm', 'add', 5], ['stormDamage', 'more', 25]]);
  boon(1, 'storm', 'copperwire', 'Copper wire', 'chain', 4, 'One end on you, one end on them, regret in between.', [['shockChance', 'add', 25], ['shockPower', 'inc', 40]]);
  boon(2, 'storm', 'conductor', 'Lightning rod', 'spear', 3, 'You hold it very high and slightly away.', [['stormDamage', 'more', 45], ['attackSpeed', 'more', 12]]);
  boon(3, 'storm', 'stormfront', 'Weather, indoors', 'storm', 2, 'Forty feet down and you can smell rain.', [['stormDamage', 'more', 60], ['shockChance', 'add', 35], ['allDamage', 'more', 15]]);
  boon(4, 'storm', 'thunderhead', 'Every fifth word is thunder', 'storm', 1, 'Count them. They will.', [['ks_thunderhead', 'add', 1], ['attackSpeed', 'more', 25], ['stormDamage', 'more', 30]]);

  /* ---------- rot: venom ---------- */
  boon(0, 'rot', 'graverot', 'Grave rot', 'venom', 4, 'You have been working in it for years. They have not.', [['poisonChance', 'add', 25], ['poisonPower', 'more', 20]]);
  boon(1, 'rot', 'badair', 'Bad air', 'mushroom', 4, 'You breathe out. That is the whole technique.', [['poisonPower', 'more', 50], ['poisonChance', 'add', 10]], 'poisonChance');
  boon(2, 'rot', 'slowdeath', 'No hurry', 'clock', 3, 'Bleeding and poison last longer and bite harder. Nobody has told them yet.', [['statusDuration', 'inc', 40], ['bleedChance', 'add', 15], ['poisonChance', 'add', 15], ['bleedPower', 'more', 30], ['poisonPower', 'more', 30]]);
  boon(3, 'rot', 'apothecary', 'The apothecary’s mistake', 'vial', 2, 'He wrote “take twice daily” on the wrong bottle.', [['poisonChance', 'add', 40], ['poisonPower', 'more', 90], ['allDamage', 'more', 15]]);
  boon(4, 'rot', 'plague', 'Patient zero', 'rat', 1, 'Shake hands with everybody.', [['ks_plague', 'add', 1], ['poisonChance', 'add', 50], ['poisonPower', 'more', 60], ['allDamage', 'more', 20]]);

  /* ---------- dusk: shadow, dodging ---------- */
  boon(0, 'dusk', 'lampblack', 'Lampblack', 'shadow', 4, 'Under the eyes, on the blade, all over the good shirt.', [['flatShadow', 'add', 5], ['shadowDamage', 'more', 25]]);
  boon(1, 'dusk', 'blindcorner', 'Blind corner', 'blind', 3, 'You were behind them. You still are.', [['critChance', 'add', 12], ['dodge', 'add', 8]]);
  boon(2, 'dusk', 'longshadow', 'Long shadow', 'moon', 3, 'It reaches them before you do. Unhurt enemies take the worst of it.', [['shadowDamage', 'more', 40], ['openerDamage', 'more', 70], ['attackDamage', 'more', 12]]);
  boon(3, 'dusk', 'eclipse', 'Lights out', 'moon', 2, 'You know the way by now.', [['shadowDamage', 'more', 60], ['critChance', 'add', 15], ['allDamage', 'more', 15]]);
  boon(4, 'dusk', 'ghoststep', 'Ghost step', 'footprints', 1, 'They swing through where you were. You were flattered.', [['ks_ghostStep', 'add', 1], ['dodge', 'add', 18], ['critMulti', 'add', 60]]);

  /* ---------- the dead: minions ---------- */
  boon(0, 'dead', 'oldfriend', 'An old client', 'skull', 3, 'He says you did a lovely job. He says he can help.', [['minionCount', 'add', 1], ['minionDamage', 'more', 20]]);
  boon(1, 'dead', 'drill', 'Drill sergeant', 'crown', 4, 'Rank and file. Mostly rank.', [['minionDamage', 'more', 45], ['minionSpeed', 'more', 12]], 'minionCount');
  boon(2, 'dead', 'pallbearers', 'Pallbearers', 'coffin', 2, 'They carried you in. They will carry you a bit further.', [['minionCount', 'add', 1], ['minionGuard', 'add', 18], ['minionDamage', 'more', 25]]);
  boon(3, 'dead', 'fullhouse', 'The whole row', 'skulls', 2, 'You knocked on one headstone and got the family.', [['minionCount', 'add', 2], ['minionDamage', 'more', 40]]);
  boon(4, 'dead', 'legion', 'A quorum', 'skulls', 1, 'The dead have voted, and you are outnumbered in your favour.', [['ks_legion', 'add', 1], ['minionCount', 'add', 2], ['minionDamage', 'more', 50]]);
  boon(4, 'dead', 'lonewolf', 'Nobody came', 'wolf', 1, 'You asked for help and got the quiet to yourself.', [['ks_loneWolf', 'add', 1], ['allDamage', 'more', 40]]);

  /* ---------- mutter: abilities and mana ---------- */
  boon(0, 'mutter', 'mumbling', 'Mumbling', 'scroll', 5, 'Say it with confidence and nobody checks the words.', [['spellDamage', 'more', 30]]);
  boon(0, 'mutter', 'deepbreath', 'A deep breath', 'gem', 4, 'Through the mouth, down here.', [['mana', 'more', 25], ['manaRegen', 'more', 40], ['spellDamage', 'more', 8]]);
  boon(1, 'mutter', 'nimblefingers', 'Practised gestures', 'fist', 4, 'Some of them are magical.', [['cooldownRate', 'more', 25], ['manaCost', 'more', -10]]);
  boon(1, 'mutter', 'crib', 'Crib notes', 'book', 3, 'Written on your cuff by someone with better handwriting.', [['spellPower', 'inc', 40], ['manaCost', 'more', -15]]);
  boon(2, 'mutter', 'encore', 'Encore', 'star', 3, 'Nobody asked for one. Some abilities go off twice.', [['spellEcho', 'add', 35], ['spellDamage', 'more', 20]]);
  boon(3, 'mutter', 'grimoire', 'A dead man’s notes', 'quill', 2, 'He got as far as page forty.', [['spellDamage', 'more', 60], ['cooldownRate', 'more', 25], ['allDamage', 'more', 12]]);
  boon(4, 'mutter', 'timedebt', 'Borrowed time', 'clock', 1, 'You will not be the one paying it back.', [['ks_timeDebt', 'add', 1], ['cooldownRate', 'more', 40], ['manaRegen', 'more', 60]]);
  boon(4, 'mutter', 'spellblade', 'Words on the blade', 'sword', 1, 'Mostly profanity. It works.', [['ks_spellblade', 'add', 1], ['spellDamage', 'inc', 80]]);
  boon(4, 'mutter', 'reaper', 'The big scythe', 'skull', 1, 'Every job done frees you up for the next.', [['ks_reaper', 'add', 1], ['spellDamage', 'more', 30], ['attackDamage', 'more', 30]]);
  boon(4, 'mutter', 'bloodprice', 'Paid in full', 'blood', 1, 'You were never good with mana. You have plenty of blood.', [['ks_bloodPrice', 'add', 1], ['spellDamage', 'more', 60], ['regenPct', 'add', 1], ['allDamage', 'more', 15]]);

  /* ---------- fortune and lantern: what you carry out ---------- */
  boon(0, 'fortune', 'deeppockets', 'Deeper pockets', 'marrow', 4, 'You had them let out.', [['marrowGain', 'more', 20]]);
  boon(0, 'fortune', 'gravegoods', 'Grave goods', 'coins', 4, 'They were only going to be buried with it.', [['goldGain', 'more', 40], ['itemFind', 'more', 30]]);
  boon(0, 'lantern', 'brighterwick', 'Brighter wick', 'lantern', 3, 'You can see further, which is a mixed blessing.', [['lightRadius', 'inc', 30], ['trapDodge', 'add', 25], ['moveSpeed', 'more', 15]]);
  boon(1, 'lantern', 'studious', 'Keen student', 'scroll', 3, 'Every mistake is a lesson. You are very educated.', [['xpGain', 'more', 40], ['disciplineGain', 'more', 25]]);
  boon(1, 'lantern', 'shortcuts', 'Previous visits', 'map', 2, 'You remember this bit. You died here.', [['moveSpeed', 'more', 25], ['restHeal', 'add', 20]]);
  boon(2, 'fortune', 'bigspender', 'Worth the trouble', 'crown', 2, 'The expensive ones are always the angriest.', [['eliteChance', 'add', 12], ['eliteDamage', 'more', 45], ['marrowGain', 'more', 20]]);
  boon(2, 'fortune', 'luckycoin', 'The ferryman’s coin', 'coin', 2, 'He gave you change.', [['luck', 'add', 25], ['boonRarity', 'inc', 40], ['boonRerolls', 'add', 1]]);
  boon(3, 'fortune', 'marrowtithe', 'Marrow tithe', 'marrow', 2, 'Ten percent for the parish. The rest is yours, plus the ten percent.', [['marrowGain', 'more', 40], ['deathMarrow', 'add', 20]]);
  boon(3, 'lantern', 'fourthopinion', 'A fourth opinion', 'dice', 1, 'The first three wanted you dead.', [['boonChoices', 'add', 1], ['boonRarity', 'inc', 80], ['xpGain', 'more', 30]]);
  boon(4, 'fortune', 'miser', 'You can take it with you', 'scales', 1, 'It turns out you can, and it hits quite hard.', [['ks_miser', 'add', 1], ['goldGain', 'more', 60], ['allDamage', 'more', 20]]);

  /* ---------- cards that want company ---------- */
  const company = (tag, id, name, icon, desc, says, worth, mods, needs) => { boon(2, tag, id, name, icon, 1, desc, mods || []); Object.assign(B[id], { rule: id, says, worth, needsKind: 2 }, needs ? { wants: needs } : null); };
  company('steel', 'seventh', 'Seventh time lucky', 'dice', 'Six to warm up.', 'Every seventh blow of your weapon counts three times.', 9 / 7);
  company('blood', 'stillwarm', 'Still warm', 'heart', 'Best served promptly.', 'A kill within 4 seconds of the last one gives back 4% of your life.', 1.25);
  company('bone', 'noted', 'Noted', 'quill', 'It has been written down and will be dealt with.', 'Every fourth blow you take is halved, and then halved again.', 4 / 3.25);
  company('ember', 'sympathy', 'Sympathy', 'flame', 'They were close.', 'When a burning enemy dies, the fire moves to the next one with all it had left.', 1.25, null, 'burn');
  company('rime', 'coldwelcome', 'Cold welcome', 'door', 'Nobody took their coat.', 'Your first blow against anybody who is not a boss counts double.', 1.25);
  company('storm', 'badwiring', 'Bad wiring', 'chain', 'It is all one circuit down here.', 'Every fourth ability also strikes everybody who is shocked for 180% of your ability power.', 1.25, null, 'shock');
  company('rot', 'thesoup', 'It was the soup', 'mushroom', 'They all had it.', 'When a poisoned enemy dies, all the others get one dose of the same strength.', 1.25, null, 'poison');
  company('dusk', 'afteryou', 'After you', 'footprints', 'Manners are a weapon.', 'After you dodge, your next blow counts two and a half times.', 1.3, null, 'dodge');
  company('dead', 'onemore', 'Room for one more', 'coffin', 'He was between jobs.', 'Every sixth enemy you kill gets up and helps you for 15 seconds.', 1.25, null, 'dead');
  company('mutter', 'backrow', 'Once more for those at the back', 'scroll', 'You have the room.', 'Every fifth ability happens twice.', 6 / 5, null, 'kit');
  company('fortune', 'finders', 'Finders keepers', 'coins', 'Losers can fill in a form.', 'The first kill on each floor pays triple gold.', 1, [['allDamage', 'more', 20]]);
  company('lantern', 'nowyousee', 'Now you see it', 'lantern', 'You held it up to the light. The light was on your side.', '30% more damage for 30 seconds after a chest, a loose stone or a shrine.', 1.23);

  /* ---------- bargains: more than a rare card gives, and something to pay for it ---------- */
  const bargain = (tag, id, name, icon, desc, gift, price, wants) => { boon(2, tag, id, name, icon, 1, desc, gift.concat(price)); Object.assign(B[id], { bargain: true, pays: gift.length }, wants ? { wants } : null); };
  bargain('bone', 'heavyboots', 'Heavy boots', 'anvil', 'You will not be moved. You will not move much either.', [['damageTaken', 'more', -30]], [['attackSpeed', 'more', -10]]);
  bargain('steel', 'glassjaw', 'Glass jaw', 'tooth', 'Hit first. There is no second plan.', [['allDamage', 'more', 55]], [['maxHp', 'more', -18]]);
  bargain('fortune', 'leakingpurse', 'Leaking purse', 'coin', 'It falls out of a hole you have decided to keep.', [['marrowGain', 'more', 55]], [['goldGain', 'more', -50]]);
  bargain('dusk', 'shuteyes', 'Shut eyes', 'blind', 'You do not want to see this. Neither do they.', [['critMulti', 'add', 100]], [['dodge', 'add', -10]], 'crit');
  bargain('mutter', 'cheapcandle', 'Cheap candle', 'candle', 'Twice as bright, half as long.', [['spellDamage', 'more', 50]], [['manaRegen', 'more', -30]], 'mana');
  bargain('dead', 'badcompany', 'Bad company', 'skulls', 'They do the work. You carry the coats.', [['minionDamage', 'more', 60]], [['attackDamage', 'more', -15]], 'dead');
  bargain('steel', 'onegoodarm', 'One good arm', 'fist', 'The other one is for waving.', [['attackDamage', 'more', 50]], [['block', 'add', -15]]);
  bargain('rot', 'slowpoison', 'Slow poison', 'vial', 'They have time to think about it.', [['poisonPower', 'more', 80], ['burnPower', 'more', 80]], [['attackDamage', 'more', -15], ['spellDamage', 'more', -15]], 'slow');
  bargain('blood', 'offthebottle', 'Off the bottle', 'flask', 'You never liked the taste.', [['maxHp', 'more', 45]], [['flaskCharges', 'add', -1]]);
  bargain('mutter', 'wrongend', 'Wrong end of the spade', 'spade', 'You have been holding it like that all day.', [['cooldownRate', 'more', 50]], [['attackSpeed', 'more', -20]], 'kit');
})(typeof window !== 'undefined' ? window : globalThis);
