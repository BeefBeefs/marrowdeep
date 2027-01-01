/* The back page of the rites: six more, once all 24 are complete. He takes two for one life, they cost no sigils, and each has its price in the rule itself. js/late.js does the work, js/ui/late.js shows it.
   name, icon. gives, costs: what it does, in plain numbers that come out of cfg here. mods: what holds for the whole descent (js/stats.js). Loads after js/data/sigils.js. */
(function (root) {
  'use strict';
  const D = root.MD.DATA, L = D.late = {}, C = D.lateCfg = {
    most: 2,
    soil: { life: 40, pay: 25, most: 5, down: 1.1 },                 // % of the life they had, % of the pay, how many at once, seconds until they are up
    supper: { less: 20, more: 75, at: 35 },                          // % less for all he finds, % more on that when he comes home, % of his life: once below it on a floor, he turns round at its stairs
    bell: { every: 10, takes: 12 },                                  // seconds of a fight, % of the life that is left
    song: { faster: 40 },                                            // % cooldown
    will: { rare: 20, floors: 10 },                                   // % boon quality, on which floors it is read
    word: { kills: 1, away: 1.1, boss: 10, blind: 10 }                // what one of them asks, in kills like his own, and how long he takes to leave. What a boss asks, in ordinary kills, and for how many seconds he looks the other way
  };
  const rite = (id, icon, name, gives, costs, mods) => { L[id] = { id, icon, name, gives, costs, mods: mods || [] }; };
  rite('soil', 'hand', 'Thin soil',
    'Up to ' + C.soil.most + ' normal enemies you killed rise after the fight with ' + C.soil.life + '% life. They pay ' + C.soil.pay + '% again.', 'You have to fight them all at once.');
  rite('supper', 'door', 'Home for supper',
    'Leaving alive pays the last rites bonus and +' + C.supper.more + '% marrow and gold.', 'You find -' + C.supper.less + '% marrow and gold. If you drop below ' + C.supper.at + '% life, the run ends at the next stairs.', [['marrowGain', 'more', -C.supper.less], ['goldGain', 'more', -C.supper.less]]);
  rite('bell', 'hourglass', 'The passing bell',
    'Every ' + C.bell.every + ' seconds of combat, enemies and bosses lose ' + C.bell.takes + '% of current life.', 'So do you. Not in keeper fights.');
  rite('song', 'feather', 'The only song',
    'Your first ability is cast twice and recharges ' + C.song.faster + '% faster.', 'You lose all other abilities, including the one from your vocation.', [['cooldownRate', 'more', C.song.faster]]);
  rite('will', 'scroll', 'The sealed will',
    'Boon choices offer 1 more card, up to 5, with ' + C.will.rare + '% better rarity.', 'You choose boons only on boss floors, but not on your first floor. Choices still open when you die are lost.', [['boonChoices', 'add', 1], ['boonRarity', 'more', C.will.rare]]);
  rite('word', 'coin', 'A quiet word',
    'The strongest enemy of each group leaves and drops its marrow. Bosses and wardens do nothing for ' + C.word.blind + ' seconds.', 'You pay the enemy’s gold value, or ' + C.word.boss + ' kills of gold for a boss. Only gold from this run counts. Enemies that leave give no kill or experience.');
})(typeof window !== 'undefined' ? window : globalThis);
