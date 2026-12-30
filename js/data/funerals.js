/* The ways to be buried. One is chosen while the hole is still open and holds for the life that follows, until the next burial or exhumation.
   kind    'trade' (another way to work), 'kind' (easier, pays less), 'hard' (worse, pays more sigils when this life ends)
   mods    as everywhere (js/stats.js), for the whole life
   root    a region of the tree that grew round the coffin: its nodes cost a hundredth and count half as much again (not the endless ones)
   stone   a region that hit the lid: its nodes cost a thousand times as much and count a third less (keystones, endless ones and whole pieces such as ability slots, flasks, revives and bound dead in full)
   without keystones that do not take, whatever was bought or drafted
   goods   a gear slot: a new relic piece lies in the grave
   pay     what the sigils of this life are multiplied by, when it ends
   said    the line under the last picture of the burial. */
(function (root) {
  'use strict';
  const D = root.MD.DATA, F = D.funerals = {};
  const way = (id, kind, icon, name, desc, said, o) => { F[id] = Object.assign({ id, kind, icon, name, desc, said, mods: [], pay: 1 }, o); };

  /* ---------- another way to work ---------- */
  way('cremated', 'trade', 'embers', 'Cremated', 'There was less of you to bury, and it is still warm.', 'They kept you in a jar. The jar was not a good jar.',
    { root: 'pyre', stone: 'vigil', mods: [['burnChance', 'add', 25], ['fireDamage', 'more', 60], ['maxHp', 'more', -15]] });
  way('atsea', 'trade', 'wave', 'Buried at sea', 'Sewn into a sail and tipped over the side. It was a long walk back.', 'The sea gave you back. It gives everything back in the end.',
    { root: 'tempest', stone: 'bulwark', mods: [['chillChance', 'add', 25], ['shockChance', 'add', 20], ['flaskCharges', 'add', 1], ['cooldownRate', 'more', 25]] });
  way('vault', 'trade', 'skulls', 'In the family vault', 'Eleven relatives on shelves, and one shelf free. None of them sleeps well.', 'They had kept your shelf dusted. They came along.',
    { root: 'ossuary', stone: 'tempest', without: ['ks_loneWolf'], mods: [['minionCount', 'add', 2], ['minionDamage', 'more', 300], ['minionSpeed', 'more', 30], ['minionGuard', 'add', 15]] });
  way('arms', 'trade', 'sword', 'With your weapon', 'An old custom, for people who may have to argue where they are going.', 'They folded your hands round it. You had to break two fingers.',
    { root: 'blade', stone: 'pyre', goods: 'weapon', mods: [['doubleStrike', 'add', 15], ['spellDamage', 'more', -40]] });
  way('bog', 'trade', 'toad', 'Put in the bog', 'You keep for two thousand years in there. You also smell for two thousand years.', 'The bog was sorry to see you go. It held on to a boot.',
    { root: 'knife', stone: 'bulwark', mods: [['poisonChance', 'add', 40], ['poisonPower', 'more', 60], ['resVenom', 'add', 25], ['moveSpeed', 'inc', -10]] });
  way('mound', 'trade', 'brick', 'Under a mound', 'Forty tons of earth, so that you stay put. You bring most of it with you.', 'It took you until Thursday to reach the grass.',
    { root: 'bulwark', stone: 'knife', mods: [['armour', 'more', 60], ['thornsPct', 'add', 30], ['maxHp', 'more', 20], ['moveSpeed', 'more', -10], ['attackSpeed', 'more', -8]] });
  way('candles', 'trade', 'candle', 'With every candle lit', 'The whole box, all at once. The parish has complained about the cost.', 'You could see the way out from the bottom. That was a first.',
    { root: 'lantern', stone: 'ossuary', mods: [['lightRadius', 'inc', 60], ['disciplineGain', 'more', 40], ['secretChance', 'add', 25], ['openerDamage', 'more', 40], ['allDamage', 'more', -12]] });
  way('bled', 'trade', 'blood', 'Bled first', 'The doctor insisted. He was paid by the pint.', 'The doctor was not there. The leeches waved.',
    { root: 'vein', stone: 'coffer', mods: [['lifesteal', 'add', 3], ['bleedChance', 'add', 30], ['desperateDamage', 'more', 60], ['healPower', 'more', -25], ['maxHp', 'more', -20]] });
  way('science', 'trade', 'quill', 'Left to science', 'Eleven students and one lamp. You learned more than they did.', 'You got up between the liver and the questions.',
    { root: 'vigil', stone: 'knife', mods: [['disciplineGain', 'more', 60], ['masteryGain', 'more', 100], ['marrowGain', 'more', -25]] });

  /* ---------- easier, and it pays less ---------- */
  way('richman', 'kind', 'crown', 'In a rich man’s tomb', 'There was room beside him. He will not miss the spoons, but others have heard of them.', 'You left by the front door, with the spoons.',
    { root: 'coffer', goods: 'amulet', pay: 0.95, mods: [['goldGain', 'more', 100], ['itemFind', 'more', 60], ['eliteChance', 'add', 10]] });
  way('undertree', 'kind', 'root', 'Under a tree', 'The roots found you on the second day and have not let go since.', 'You came up between two roots, like a turnip.',
    { root: 'vein', pay: 0.9, mods: [['thrift', 'add', 20], ['regenPct', 'add', 0.6], ['healPower', 'more', 25]] });
  way('withband', 'kind', 'angel', 'With a brass band', 'Four men, one tune. Everybody down there knows that you are coming, and some of them hum.', 'The band was still playing. Nobody had told them.',
    { root: 'pyre', pay: 0.95, mods: [['boonChoices', 'add', 1], ['boonRerolls', 'add', 2], ['shrinePower', 'more', 80], ['eliteChance', 'add', 8]] });
  way('longwake', 'kind', 'hourglass', 'After a long wake', 'Three days of ham and kind words. You went down rested.', 'Somebody had left you a plate.',
    { root: 'vigil', goods: 'belt', pay: 0.95, mods: [['startLevel', 'add', 6], ['flaskCharges', 'add', 2], ['restHeal', 'add', 20], ['xpGain', 'more', 30]] });
  way('twice', 'kind', 'coffin', 'In two boxes', 'One inside the other. Somebody was fond of you, or careful.', 'The second lid was harder. You had not expected a second lid.',
    { root: 'bulwark', pay: 0.9, mods: [['damageTaken', 'more', -18], ['revives', 'add', 1], ['reviveHp', 'add', 20]] });
  way('goodcoat', 'kind', 'chest', 'In your good coat', 'It was meant for weddings. It fits better now that there is less of you.', 'You brushed the earth off the coat first.',
    { root: 'knife', goods: 'chest', pay: 0.95, mods: [['luck', 'add', 30], ['critChance', 'add', 8], ['itemRarity', 'more', 40]] });
  way('softground', 'kind', 'spade', 'In soft ground', 'The gravedigger was in a hurry. You would have done the same.', 'It took ten minutes. You have had worse beds.',
    { root: 'lantern', pay: 0.95, mods: [['moveSpeed', 'more', 35], ['startLevel', 'add', 3], ['trapDodge', 'add', 25]] });

  /* ---------- worse, and it pays more ---------- */
  way('facedown', 'hard', 'arrowup', 'Face down', 'An old precaution. If he digs, he digs the wrong way. It is not the wrong way for you.', 'You dug for an hour before you noticed that it was getting warmer.',
    { root: 'lantern', stone: 'bulwark', pay: 1.12, mods: [['damageTaken', 'more', 25], ['moveSpeed', 'more', 25], ['openerDamage', 'more', 30]] });
  way('crossroads', 'hard', 'trap', 'At a crossroads, with a stake', 'The stake is through the part that heals. You have grown used to the whistling.', 'You kept the stake. It is a good stake.',
    { root: 'blade', stone: 'vigil', pay: 1.1, mods: [['healPower', 'more', -50], ['maxHp', 'more', -30], ['bossDamage', 'more', 25]] });
  way('alive', 'hard', 'bone', 'Buried alive', 'Nobody checked. You mentioned it, loudly, and they put it down to gas.', 'You had been knocking since Tuesday.',
    { root: 'bulwark', stone: 'ossuary', pay: 1.2, without: ['ks_undying'], mods: [['revives', 'more', -100], ['flaskCharges', 'more', -100], ['restHeal', 'more', -70], ['attackSpeed', 'more', 12]] });
  way('nostone', 'hard', 'tombstone', 'Without a stone', 'No name, no dates. Nobody down there knows what to offer you.', 'You could not find the place again. You were in it.',
    { root: 'knife', stone: 'lantern', pay: 1.1, mods: [['boonChoices', 'add', -2], ['boonRerolls', 'more', -100], ['allDamage', 'more', 15]] });
  way('halves', 'hard', 'heart', 'In two places', 'The heart went to the city, the rest stayed here. The rest has more to do and less to do it with.', 'You sat up. Something important did not.',
    { root: 'tempest', stone: 'vein', pay: 1.2, mods: [['maxHp', 'more', -20], ['allDamage', 'more', 50]] });
  way('unhallowed', 'hard', 'demon', 'On the wrong side of the wall', 'The vicar would not have you, so you lie with the ones he would not have either. They all know you now.', 'Nobody sang. Something hummed.',
    { root: 'ossuary', stone: 'bulwark', pay: 1.12, mods: [['eliteChance', 'add', 25], ['eliteDamage', 'more', 25], ['resAll', 'add', -15], ['marrowGain', 'more', 15]] });
  way('pauper', 'hard', 'coin', 'On the parish’s money', 'A sack, a hole, and a boy who said amen. They kept the sack.', 'You climbed out in your socks. The boy had the boots.',
    { root: 'vein', stone: 'coffer', pay: 1.08, mods: [['goldGain', 'more', -80], ['itemFind', 'more', -60], ['maxHp', 'more', -30], ['disciplineGain', 'more', 30]] });
  way('standing', 'hard', 'wall', 'Standing up', 'The plots are sold by the foot. You did not sleep, and it shows.', 'You were already on your feet. It saved a moment.',
    { root: 'pyre', stone: 'vigil', pay: 1.08, without: ['ks_timeDebt', 'ks_reaper'], mods: [['cooldownRate', 'more', -25], ['manaRegen', 'more', -40], ['restHeal', 'more', -50], ['attackSpeed', 'more', 10]] });
})(typeof window !== 'undefined' ? window : globalThis);
