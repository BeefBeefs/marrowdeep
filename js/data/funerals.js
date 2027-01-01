/* The ways to be buried. One is chosen while the hole is still open and holds for the life that follows, until the next burial or exhumation.
   kind    'trade' (another way to work), 'kind' (easier, pays less), 'hard' (worse, pays more sigils when this life ends)
   mods    as everywhere (js/stats.js), for the whole life
   root    a region of the tree that grew round the coffin: its nodes cost a hundredth and count half as much again (not the endless ones)
   stone   a region that hit the lid: its nodes cost a thousand times as much and count a third less (keystones, endless ones and whole pieces such as ability slots, flasks, revives and bound dead in full)
   without keystones that do not take, whatever was bought or drafted
   goods   a gear slot: a new relic piece lies in the grave
   pay     what the sigils of this life are multiplied by, when it ends */
(function (root) {
  'use strict';
  const D = root.MD.DATA, F = D.funerals = {};
  const way = (id, kind, icon, name, o) => { F[id] = Object.assign({ id, kind, icon, name, mods: [], pay: 1 }, o); };

  /* ---------- another way to work ---------- */
  way('cremated', 'trade', 'embers', 'Cremated',
    { root: 'pyre', stone: 'vigil', mods: [['burnChance', 'add', 25], ['fireDamage', 'more', 60], ['maxHp', 'more', -15]] });
  way('atsea', 'trade', 'wave', 'Buried at sea',
    { root: 'tempest', stone: 'bulwark', mods: [['chillChance', 'add', 25], ['shockChance', 'add', 20], ['flaskCharges', 'add', 1], ['cooldownRate', 'more', 25]] });
  way('vault', 'trade', 'skulls', 'In the family vault',
    { root: 'ossuary', stone: 'tempest', without: ['ks_loneWolf'], mods: [['minionCount', 'add', 2], ['minionDamage', 'more', 300], ['minionSpeed', 'more', 30], ['minionGuard', 'add', 15]] });
  way('arms', 'trade', 'sword', 'With your weapon',
    { root: 'blade', stone: 'pyre', goods: 'weapon', mods: [['doubleStrike', 'add', 15], ['spellDamage', 'more', -40]] });
  way('bog', 'trade', 'toad', 'Put in the bog',
    { root: 'knife', stone: 'bulwark', mods: [['poisonChance', 'add', 40], ['poisonPower', 'more', 60], ['resVenom', 'add', 25], ['moveSpeed', 'inc', -10]] });
  way('mound', 'trade', 'brick', 'Under a mound',
    { root: 'bulwark', stone: 'knife', mods: [['armour', 'more', 60], ['thornsPct', 'add', 30], ['maxHp', 'more', 20], ['moveSpeed', 'more', -10], ['attackSpeed', 'more', -8]] });
  way('candles', 'trade', 'candle', 'With every candle lit',
    { root: 'lantern', stone: 'ossuary', mods: [['lightRadius', 'inc', 60], ['disciplineGain', 'more', 40], ['secretChance', 'add', 25], ['openerDamage', 'more', 40], ['allDamage', 'more', -12]] });
  way('bled', 'trade', 'blood', 'Bled first',
    { root: 'vein', stone: 'coffer', mods: [['lifesteal', 'add', 3], ['bleedChance', 'add', 30], ['desperateDamage', 'more', 60], ['healPower', 'more', -25], ['maxHp', 'more', -20]] });
  way('science', 'trade', 'quill', 'Left to science',
    { root: 'vigil', stone: 'knife', mods: [['disciplineGain', 'more', 60], ['masteryGain', 'more', 100], ['marrowGain', 'more', -25]] });

  /* ---------- easier, and it pays less ---------- */
  way('richman', 'kind', 'crown', 'In a rich man’s tomb',
    { root: 'coffer', goods: 'amulet', pay: 0.95, mods: [['goldGain', 'more', 100], ['itemFind', 'more', 60], ['eliteChance', 'add', 10]] });
  way('undertree', 'kind', 'root', 'Under a tree',
    { root: 'vein', pay: 0.9, mods: [['thrift', 'add', 20], ['regenPct', 'add', 0.6], ['healPower', 'more', 25]] });
  way('withband', 'kind', 'angel', 'With a brass band',
    { root: 'pyre', pay: 0.95, mods: [['boonChoices', 'add', 1], ['boonRerolls', 'add', 2], ['shrinePower', 'more', 80], ['eliteChance', 'add', 8]] });
  way('longwake', 'kind', 'hourglass', 'After a long wake',
    { root: 'vigil', goods: 'belt', pay: 0.95, mods: [['startLevel', 'add', 6], ['flaskCharges', 'add', 2], ['restHeal', 'add', 20], ['xpGain', 'more', 30]] });
  way('twice', 'kind', 'coffin', 'In two boxes',
    { root: 'bulwark', pay: 0.9, mods: [['damageTaken', 'more', -18], ['revives', 'add', 1], ['reviveHp', 'add', 20]] });
  way('goodcoat', 'kind', 'chest', 'In your good coat',
    { root: 'knife', goods: 'chest', pay: 0.95, mods: [['luck', 'add', 30], ['critChance', 'add', 8], ['itemRarity', 'more', 40]] });
  way('softground', 'kind', 'spade', 'In soft ground',
    { root: 'lantern', pay: 0.95, mods: [['moveSpeed', 'more', 35], ['startLevel', 'add', 3], ['trapDodge', 'add', 25]] });

  /* ---------- worse, and it pays more ---------- */
  way('facedown', 'hard', 'arrowup', 'Face down',
    { root: 'lantern', stone: 'bulwark', pay: 1.12, mods: [['damageTaken', 'more', 25], ['moveSpeed', 'more', 25], ['openerDamage', 'more', 30]] });
  way('crossroads', 'hard', 'trap', 'At a crossroads, with a stake',
    { root: 'blade', stone: 'vigil', pay: 1.1, mods: [['healPower', 'more', -50], ['maxHp', 'more', -30], ['bossDamage', 'more', 25]] });
  way('alive', 'hard', 'bone', 'Buried alive',
    { root: 'bulwark', stone: 'ossuary', pay: 1.2, without: ['ks_undying'], mods: [['revives', 'more', -100], ['flaskCharges', 'more', -100], ['restHeal', 'more', -70], ['attackSpeed', 'more', 12]] });
  way('nostone', 'hard', 'tombstone', 'Without a stone',
    { root: 'knife', stone: 'lantern', pay: 1.1, mods: [['boonChoices', 'add', -2], ['boonRerolls', 'more', -100], ['allDamage', 'more', 15]] });
  way('halves', 'hard', 'heart', 'In two places',
    { root: 'tempest', stone: 'vein', pay: 1.2, mods: [['maxHp', 'more', -20], ['allDamage', 'more', 50]] });
  way('unhallowed', 'hard', 'demon', 'On the wrong side of the wall',
    { root: 'ossuary', stone: 'bulwark', pay: 1.12, mods: [['eliteChance', 'add', 25], ['eliteDamage', 'more', 25], ['resAll', 'add', -15], ['marrowGain', 'more', 15]] });
  way('pauper', 'hard', 'coin', 'On the parish’s money',
    { root: 'vein', stone: 'coffer', pay: 1.08, mods: [['goldGain', 'more', -80], ['itemFind', 'more', -60], ['maxHp', 'more', -30], ['disciplineGain', 'more', 30]] });
  way('standing', 'hard', 'wall', 'Standing up',
    { root: 'pyre', stone: 'vigil', pay: 1.08, without: ['ks_timeDebt', 'ks_reaper'], mods: [['cooldownRate', 'more', -25], ['manaRegen', 'more', -40], ['restHeal', 'more', -50], ['attackSpeed', 'more', 10]] });
})(typeof window !== 'undefined' ? window : globalThis);
