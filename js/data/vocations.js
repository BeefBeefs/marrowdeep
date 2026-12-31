/* Eight ways to make a dying. The ability is granted free while the vocation is worn; perLevel is per vocation level.
   All but the first carry a real drawback, so swapping changes how a descent feels rather than only its numbers. */
(function (root) {
  'use strict';
  const MD = root.MD, V = MD.DATA.vocations = {};
  for (const v of [
    { id: 'gravedigger', name: 'Gravedigger', icon: 'spade', weapon: 'spade', ability: 'shovelslam',
      desc: '',
      mods: [['maxHp', 'inc', 15], ['marrowGain', 'inc', 15], ['deathMarrow', 'add', 5]],
      perLevel: [['physDamage', 'inc', 1], ['marrowGain', 'inc', 0.5], ['maxHp', 'inc', 0.5]], unlock: null },
    { id: 'hedgeknight', name: 'Hedge knight', icon: 'shield', weapon: 'sword', ability: 'stoneskin',
      desc: '',
      mods: [['block', 'add', 15], ['armour', 'add', 14], ['armour', 'inc', 25], ['thornsPct', 'add', 20], ['attackSpeed', 'more', -8]],
      perLevel: [['armour', 'inc', 1.5], ['maxHp', 'inc', 1], ['blockPower', 'inc', 0.3]],
      unlock: { text: 'Reach floor 5.', stat: 'maxFloor', goal: 5 } },
    { id: 'cutpurse', name: 'Cutpurse', icon: 'dagger', weapon: 'dagger', ability: 'gutstab',
      desc: '',
      mods: [['attackSpeed', 'more', 15], ['critChance', 'add', 8], ['dodge', 'add', 8], ['goldGain', 'inc', 30], ['maxHp', 'more', -18]],
      perLevel: [['critMulti', 'inc', 0.6], ['attackDamage', 'inc', 1], ['goldGain', 'inc', 1]],
      unlock: { text: 'Open 25 chests.', counter: 'chests', goal: 25 } },
    { id: 'ashwitch', name: 'Ash witch', icon: 'flame', weapon: 'staff', ability: 'fireball',
      desc: '',
      mods: [['spellDamage', 'more', 40], ['abilitySlots', 'add', 1], ['manaRegen', 'inc', 40], ['burnChance', 'add', 10], ['attackDamage', 'more', -30]],
      perLevel: [['spellDamage', 'inc', 1.3], ['fireDamage', 'inc', 1], ['manaRegen', 'inc', 0.8]],
      unlock: { text: 'Use abilities 200 times.', counter: 'casts', goal: 200 } },
    { id: 'bonecaller', name: 'Bone caller', icon: 'skulls', weapon: 'mace', ability: 'raisedead',
      desc: '',
      mods: [['minionCount', 'add', 2], ['minionDamage', 'inc', 30], ['minionGuard', 'add', 12], ['attackDamage', 'more', -40]],
      perLevel: [['minionDamage', 'inc', 1.6], ['minionSpeed', 'inc', 0.6], ['spellPower', 'inc', 0.6]],
      unlock: { text: 'Kill 500 undead.', counter: 'kills_undead', goal: 500 } },
    { id: 'flagellant', name: 'Flagellant', icon: 'chain', weapon: 'axe', ability: 'bloodrage',
      desc: '',
      mods: [['desperateDamage', 'more', 50], ['lastStand', 'add', 25], ['lifesteal', 'add', 3], ['bleedChance', 'add', 20], ['healPower', 'more', -25], ['armour', 'more', -30]],
      perLevel: [['desperateDamage', 'inc', 1.5], ['bleedPower', 'inc', 1], ['maxHp', 'inc', 0.8]],
      unlock: { text: 'Die 25 times.', counter: 'deaths', goal: 25 } },
    { id: 'lamplighter', name: 'Lamplighter', icon: 'lantern', weapon: 'spear', ability: 'lanternflare',
      desc: '',
      mods: [['lightRadius', 'inc', 50], ['moveSpeed', 'inc', 25], ['disciplineGain', 'inc', 20], ['boonChoices', 'add', 1], ['openerDamage', 'inc', 40], ['allDamage', 'more', -10]],
      perLevel: [['lightRadius', 'inc', 1.5], ['disciplineGain', 'inc', 0.8], ['openerDamage', 'inc', 1.5]],
      unlock: { text: 'Find 10 hidden caches.', counter: 'secrets', goal: 10 } },
    { id: 'tollkeeper', name: 'Tollkeeper', icon: 'scales', weapon: 'mace', ability: 'headsman',
      desc: '',
      mods: [['bossDamage', 'more', 30], ['eliteDamage', 'more', 30], ['eliteChance', 'add', 8], ['bossMarrow', 'inc', 40], ['stunChance', 'add', 8], ['attackSpeed', 'more', -15]],
      perLevel: [['bossDamage', 'inc', 1.2], ['bossMarrow', 'inc', 1.5], ['attackDamage', 'inc', 1]],
      unlock: { text: 'Kill 10 bosses or wardens.', counter: 'bossKills', goal: 10 } }
  ]) V[v.id] = v;
})(typeof window !== 'undefined' ? window : globalThis);
