/* Eight ways to make a dying. The ability is granted free while the vocation is worn; perLevel is per vocation level.
   All but the first carry a real drawback, so swapping changes how a descent feels rather than only its numbers. */
(function (root) {
  'use strict';
  const MD = root.MD, V = MD.DATA.vocations = {};
  for (const v of [
    { id: 'gravedigger', name: 'Gravedigger', icon: 'spade', weapon: 'spade', ability: 'shovelslam',
      desc: 'Steady work, outdoors, no complaints from the clients. Tough, unfussy, and good at getting the marrow out.',
      mods: [['maxHp', 'inc', 15], ['marrowGain', 'inc', 15], ['deathMarrow', 'add', 5]],
      perLevel: [['physDamage', 'inc', 1], ['marrowGain', 'inc', 0.5], ['maxHp', 'inc', 0.5]], unlock: null },
    { id: 'hedgeknight', name: 'Hedge knight', icon: 'shield', weapon: 'sword', ability: 'stoneskin',
      desc: 'No castle, no horse, excellent posture. Blocks, soaks and hands the blows back. Slow to finish anything.',
      mods: [['block', 'add', 15], ['armour', 'add', 14], ['armour', 'inc', 25], ['thornsPct', 'add', 20], ['attackSpeed', 'more', -8]],
      perLevel: [['armour', 'inc', 1.5], ['maxHp', 'inc', 1], ['blockPower', 'inc', 0.3]],
      unlock: { text: 'Reach floor 5. Somebody has to hold the door.', stat: 'maxFloor', goal: 5 } },
    { id: 'cutpurse', name: 'Cutpurse', icon: 'dagger', weapon: 'dagger', ability: 'gutstab',
      desc: 'In and out before anyone counts the spoons. Fast, lucky and slippery, with the constitution of a biscuit.',
      mods: [['attackSpeed', 'more', 15], ['critChance', 'add', 8], ['dodge', 'add', 8], ['goldGain', 'inc', 30], ['maxHp', 'more', -18]],
      perLevel: [['critMulti', 'inc', 0.6], ['attackDamage', 'inc', 1], ['goldGain', 'inc', 1]],
      unlock: { text: 'Open 25 chests, none of them yours.', counter: 'chests', goal: 25 } },
    { id: 'ashwitch', name: 'Ash witch', icon: 'flame', weapon: 'staff', ability: 'fireball',
      desc: 'Burned once, returned the favour. Lives on abilities, brings an extra one, and hits like a wet sleeve without them.',
      mods: [['spellDamage', 'more', 40], ['abilitySlots', 'add', 1], ['manaRegen', 'inc', 40], ['burnChance', 'add', 10], ['attackDamage', 'more', -30]],
      perLevel: [['spellDamage', 'inc', 1.3], ['fireDamage', 'inc', 1], ['manaRegen', 'inc', 0.8]],
      unlock: { text: 'Use abilities 200 times, on purpose.', counter: 'casts', goal: 200 } },
    { id: 'bonecaller', name: 'Bone caller', icon: 'skulls', weapon: 'mace', ability: 'raisedead',
      desc: 'Never works alone, never pays overtime. The dead do the fighting while you stand behind them and point.',
      mods: [['minionCount', 'add', 2], ['minionDamage', 'inc', 30], ['minionGuard', 'add', 12], ['attackDamage', 'more', -40]],
      perLevel: [['minionDamage', 'inc', 1.6], ['minionSpeed', 'inc', 0.6], ['spellPower', 'inc', 0.6]],
      unlock: { text: 'Put 500 of the undead back where they belong.', counter: 'kills_undead', goal: 500 } },
    { id: 'flagellant', name: 'Flagellant', icon: 'chain', weapon: 'axe', ability: 'bloodrage',
      desc: 'Bleeds as a hobby. Weak in good health and dreadful at death’s door, where you should aim to live.',
      mods: [['desperateDamage', 'more', 50], ['lastStand', 'add', 25], ['lifesteal', 'add', 3], ['bleedChance', 'add', 20], ['healPower', 'more', -25], ['armour', 'more', -30]],
      perLevel: [['desperateDamage', 'inc', 1.5], ['bleedPower', 'inc', 1], ['maxHp', 'inc', 0.8]],
      unlock: { text: 'Die 25 times. You were going to anyway.', counter: 'deaths', goal: 25 } },
    { id: 'lamplighter', name: 'Lamplighter', icon: 'lantern', weapon: 'spear', ability: 'lanternflare',
      desc: 'Explores first, fights second, learns throughout. Finds more, reads faster, picks from more boons. A poor brawler.',
      mods: [['lightRadius', 'inc', 50], ['moveSpeed', 'inc', 25], ['disciplineGain', 'inc', 20], ['boonChoices', 'add', 1], ['openerDamage', 'inc', 40], ['allDamage', 'more', -10]],
      perLevel: [['lightRadius', 'inc', 1.5], ['disciplineGain', 'inc', 0.8], ['openerDamage', 'inc', 1.5]],
      unlock: { text: 'Find 10 secret caches. Bring your own light.', counter: 'secrets', goal: 10 } },
    { id: 'tollkeeper', name: 'Tollkeeper', icon: 'scales', weapon: 'mace', ability: 'headsman',
      desc: 'Everyone pays to pass, important people most of all. Hunts elites and bosses for profit and lets the small fry walk into the bill.',
      mods: [['bossDamage', 'more', 30], ['eliteDamage', 'more', 30], ['eliteChance', 'add', 8], ['bossMarrow', 'inc', 40], ['stunChance', 'add', 8], ['attackSpeed', 'more', -15]],
      perLevel: [['bossDamage', 'inc', 1.2], ['bossMarrow', 'inc', 1.5], ['attackDamage', 'inc', 1]],
      unlock: { text: 'Bring down 10 bosses or wardens and send them the invoice.', counter: 'bossKills', goal: 10 } }
  ]) V[v.id] = v;
})(typeof window !== 'undefined' ? window : globalThis);
