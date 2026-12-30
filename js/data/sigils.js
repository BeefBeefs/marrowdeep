/* Burial rites: permanent, bought with sigils earned by burying yourself. The only spending that survives a burial.
   A first burial at floor 20 gives 10 sigils, floor 30 gives 37, floor 50 about 139, floor 80 about 400.
   Every sigil ever earned also strengthens the hero by itself, spent or not: MD.cfg.standing.
   cost(r) is the price of the next rank when r ranks are owned. */
(function (root) {
  'use strict';
  const MD = root.MD, R = MD.DATA.sigils = {};
  const linear = (a, b) => r => a + b * r;
  const steep = (a, g) => r => Math.ceil(a * Math.pow(g, r));
  const rite = (id, name, icon, max, cost, desc, mods) => { R[id] = { id, name, icon, max, cost, desc, mods }; };

  /* cheap and broad: what a first burial buys */
  rite('ossuary', 'The ossuary', 'marrow', 20, linear(1, 1), 'Keep the good bones in one place. More marrow, always.', [['marrowGain', 'more', 15]]);
  rite('gravestrength', 'Grave strength', 'fist', 20, linear(1, 1), 'What does not kill you is behind on its work.', [['allDamage', 'more', 12]]);
  rite('sixfeet', 'Six feet of patience', 'heart', 20, linear(1, 1), 'You have been down there. You came back sturdier.', [['maxHp', 'more', 12]]);
  rite('longmemory', 'Long memory', 'book', 10, linear(1, 1), 'The body forgets. The hands do not.', [['disciplineGain', 'more', 12]]);
  rite('inheritance', 'Inheritance', 'coins', 10, linear(1, 1), 'You left everything to yourself.', [['goldGain', 'more', 20], ['itemFind', 'inc', 10]]);
  rite('headstart', 'Head start', 'arrowup', 10, linear(1, 1), 'Begin each descent already warmed up.', [['startLevel', 'add', 1], ['xpGain', 'inc', 8]]);

  /* the working middle */
  rite('oldtunnels', 'The old tunnels', 'stairs', 10, linear(2, 1), 'You dug them last time. They still go down.', [['startFloor', 'add', 1], ['moveSpeed', 'inc', 5]]);
  rite('sixattributes', 'Good breeding', 'crown', 15, linear(2, 1), 'Your family has been dying for generations.', [['might', 'add', 6], ['finesse', 'add', 6], ['vigor', 'add', 6], ['wit', 'add', 6], ['resolve', 'add', 6], ['luck', 'add', 6]]);
  rite('thriftyroots', 'Thrifty roots', 'root', 8, linear(2, 2), 'The tree remembers its best customer.', [['thrift', 'add', 4]]);
  rite('tradesecrets', 'Trade secrets', 'quill', 10, linear(2, 1), 'Written down, for once, and buried with you.', [['masteryGain', 'more', 15]]);
  rite('embalmed', 'Embalmed', 'vial', 5, linear(2, 2), 'You are technically preserved.', [['damageTaken', 'more', -8], ['resAll', 'add', 5]]);
  rite('nightshift', 'Night shift', 'moon', 6, linear(2, 1), 'Someone keeps digging while you are away. Best not to ask who.', [['offlineRate', 'add', 1.5], ['offlineCap', 'add', 3]]);
  rite('sharpenedteeth', 'Sharpened teeth', 'fang', 10, linear(2, 1), 'A cosmetic procedure with benefits.', [['critMulti', 'add', 20], ['critChance', 'add', 2]]);
  rite('litany', 'The long litany', 'scroll', 10, linear(2, 1), 'All the verses, including the ones they took out.', [['spellDamage', 'more', 15], ['cooldownRate', 'inc', 5]]);
  rite('roots', 'Family plot', 'skulls', 3, steep(5, 2.2), 'The relatives turn out to be good company after all.', [['minionCount', 'add', 1], ['minionDamage', 'more', 25]]);
  rite('smithsgrave', 'The smith’s grave', 'anvil', 8, linear(2, 1), 'He gives a discount to neighbours.', [['enhanceThrift', 'add', 5], ['dustGain', 'more', 12]]);

  /* one-off promises: few ranks, rule-shaping */
  rite('fatcandle', 'A fatter candle', 'candle', 3, steep(4, 2), 'More to pick from, and better stock.', [['boonRarity', 'inc', 40], ['boonRerolls', 'add', 1]]);
  rite('fourthhand', 'The fourth card', 'dice', 1, linear(12, 0), 'Fate deals you one extra and looks away.', [['boonChoices', 'add', 1]]);
  rite('extrahand', 'An extra hand', 'hand', 2, steep(10, 3), 'It came with the grave. It knows some tricks.', [['abilitySlots', 'add', 1]]);
  rite('shallowgrave', 'Shallow grave', 'tombstone', 3, steep(6, 2.5), 'Easier to climb out of. Stand up once more per rank, every descent.', [['revives', 'add', 1], ['reviveHp', 'add', 10]]);
  rite('bentclock', 'The bent clock', 'clock', 2, steep(6, 2.5), 'It runs fast. The first rank opens 2x speed, the second 3x.', [['speedTier', 'add', 1]]);
  rite('guestlist', 'The guest list', 'target', 5, linear(4, 2), 'Better class of enemy. Better class of remains.', [['eliteChance', 'add', 3], ['bossMarrow', 'more', 20]]);
  rite('deaddeed', 'Deed to the plot', 'key', 5, linear(3, 2), 'Dying on your own property has tax advantages.', [['deathMarrow', 'add', 15], ['flaskHeal', 'add', 8]]);
  rite('notyet', 'Refused at the gate', 'door', 1, linear(30, 0), 'They looked at the list, then at you, and closed it again.', [['ks_undying', 'add', 1]]);
})(typeof window !== 'undefined' ? window : globalThis);
