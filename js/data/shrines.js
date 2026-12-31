/* Marrowdeep, the gods of the shrines: what is written on them. The ten old ones keep their numbers in js/sim.js (MD.Sim.SHRINES), here they only get a face.
   MD.DATA.shrines = { id: { id, name, icon, look, kind, ... } }
     kind 'old'     the ten
     kind 'lender'  lends a rule: flag for dur seconds, and nothing of what comes with the mythic card. from: the first floor it is met on. needs: without it the rule would do nothing (MD.Boons.can)
     kind 'priced'  mods are the gift, price is what it wants for it. Shrine power counts for the gift only. rule: done by hand in js/shrines.js, says: that rule for the card
   look: which of the ten figures in js/gfx/shrine-art.js. */
(function (root) {
  'use strict';
  const MD = root.MD, G = MD.DATA.shrines = {};
  const god = (kind, id, look, name, icon, o) => { G[id] = Object.assign({ id, name, icon, look: 'god_' + look, kind }, o); };
  const old = (id, look) => god('old', id, look, '', '');
  const lend = (id, look, name, icon, flag, o) => god('lender', id, look, name, icon, Object.assign({ flag, from: 6, dur: 90 }, o));
  const sell = (id, look, name, icon, mods, price, o) => god('priced', id, look, name, icon, Object.assign({ mods, price, dur: 90 }, o));

  old('grudge', 'hand');
  old('haste', 'bells');
  old('slab', 'sickle');
  old('marrow', 'skull');
  old('coffers', 'openhand');
  old('mercy', 'hand');
  old('moon', 'veil');
  old('keeneye', 'cat');
  old('wick', 'veil');
  old('company', 'openhand');

  lend('scythe', 'sickle', 'Shrine of the tidy ending', 'axe', 'ks_executioner');
  lend('bells', 'bells', 'Shrine of loud weather', 'storm', 'ks_thunderhead');
  lend('absent', 'niche', 'Shrine of the man who was not there', 'footprints', 'ks_ghostStep', { needs: 'dodge' });
  lend('thirst', 'cat', 'Shrine of the second helping', 'fang', 'ks_vampire', { needs: 'heal' });
  lend('glass', 'skull', 'Shrine of thin ice', 'shard', 'ks_shatter', { needs: 'chill' });
  lend('hay', 'feet', 'Shrine of dry hay', 'flame', 'ks_wildfire', { needs: 'burn' });
  lend('cough', 'hand', 'Shrine of the shared cup', 'vial', 'ks_plague', { needs: 'poison' });
  lend('harvest', 'sickle', 'Shrine of the good harvest', 'skull', 'ks_reaper', { needs: 'kit' });

  sell('smallprint', 'twoheads', 'Shrine of the small print', 'scroll', [['allDamage', 'inc', 50]], [['damageTaken', 'inc', 12]]);
  sell('borrowed', 'bells', 'Shrine of the borrowed hour', 'hourglass', [['attackSpeed', 'inc', 40]], [['attackSpeed', 'inc', -15]], { rule: 'later', dur: 45, says: 'The bonus lasts 45 seconds, then the penalty lasts 45.', after: 'Borrowed hour, penalty' });
  sell('openhand', 'openhand', 'Shrine of the open hand', 'hand', [['goldGain', 'inc', 150]], [['armour', 'inc', -30]]);
  sell('othercheek', 'twoheads', 'Shrine of the other cheek', 'mask', [['damageTaken', 'inc', -20]], [['allDamage', 'inc', -12]]);
  sell('wrongsaint', 'twoheads', 'Shrine of the wrong saint', 'angel', [], [], { rule: 'three', n: 3, part: 0.4, says: '3 blessings at 40% strength.' });
  sell('goodcandle', 'veil', 'Shrine of the good candle', 'candle', [['allDamage', 'inc', 45]], [], { rule: 'candle', blow: 0.15, says: 'One hit above 15% of your life ends it.', out: 'Ended by a heavy hit.' });
  sell('neighbours', 'feet', 'Shrine of the neighbours', 'door', [['allDamage', 'inc', 45]], [], { rule: 'crowds', n: 3, life: 0.1, says: 'The next 3 crowds have 10% more life.' });
  sell('nothing', 'niche', 'Shrine of nothing in particular', 'pray', [], [], { rule: 'next', twice: 2, says: 'No effect. The next shrine is twice as strong.' });

  MD.DATA.shrineCfg = {
    odds: { old: 50, lender: 25, priced: 25 },      // whose turn it is. Whoever has nobody to send lets the old ones do it
    pair: 25, pairFrom: 6,                          // percent of the shrine rooms that hold two, and from which floor
    hurt: 0.45,                                     // below this share of his life it is always rare mercy
    lendMost: 3,                                    // shrine power stretches a loan to this many times its length and no further
    reason: 'Choose a shrine', twice: 'Twice as strong.'
  };
})(typeof window !== 'undefined' ? window : globalThis);
