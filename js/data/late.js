/* The back page of the rites: six more, once all 24 are complete. He takes two for one life, they cost no sigils, and each has its price in the rule itself. js/late.js does the work, js/ui/late.js shows it.
   name, icon, line: the voice. gives, costs: what it does, in plain numbers that come out of cfg here. mods: what holds for the whole descent (js/stats.js). Loads after js/data/sigils.js. */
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
  const rite = (id, icon, name, line, gives, costs, mods) => { L[id] = { id, icon, name, line, gives, costs, mods: mods || [] }; };
  rite('soil', 'hand', 'Thin soil', 'You were in a hurry with them. It shows.',
    'Everybody ordinary you put down gets up once more after the fight, all together, with ' + C.soil.life + '% of their life. They pay ' + C.soil.pay + '% again and count as kills.', 'They do not wait until you are ready.');
  rite('supper', 'door', 'Home for supper', 'Somebody has laid a place for you. It would be a first.',
    'Climb out alive and your last rites are paid as if you had died. Marrow and gold are worth ' + C.supper.more + '% more on top.', 'Until then both come in ' + C.supper.less + '% smaller. And if a floor has brought you below ' + C.supper.at + '% of your life, you turn round at its stairs and go home.', [['marrowGain', 'more', -C.supper.less], ['goldGain', 'more', -C.supper.less]]);
  rite('bell', 'hourglass', 'The passing bell', 'It tolls for everybody in the room. The ringer is not particular.',
    'Every ' + C.bell.every + ' seconds of a fight everybody in it loses ' + C.bell.takes + '% of the life they have left, bosses too.', 'You are in it. Whoever keeps a door does not hear it.');
  rite('song', 'feather', 'The only song', 'You know one. You know it very well.',
    'The ability in your first slot goes off twice each time, and comes back ' + C.song.faster + '% faster.', 'The others stay at home, the one from your vocation too.', [['cooldownRate', 'more', C.song.faster]]);
  rite('will', 'scroll', 'The sealed will', 'He left you everything. It is in the envelope. Do not touch the envelope.',
    'Every boon is dealt with one card more, five at the most, and better ones turn up ' + C.will.rare + '% more readily.', 'None is opened before you reach the next boss, and the floor you start on does not count. Then all of them are, one after another. What is still sealed when you die stays sealed.', [['boonChoices', 'add', 1], ['boonRarity', 'more', C.will.rare]]);
  rite('word', 'coin', 'A quiet word', 'Everybody has a family to get back to. Some only need to be told.',
    'The strongest of each crowd takes your money and goes home before it begins. A boss or a warden stays, but looks the other way for ' + C.word.blind + ' seconds.', 'Whoever goes asks for the gold his death would have brought. He leaves his marrow at the door, but you learn nothing from him and he is no kill. A boss asks for ' + C.word.boss + ' kills’ worth. It comes out of the gold of this descent.');
})(typeof window !== 'undefined' ? window : globalThis);
