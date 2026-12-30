/* Marrowdeep, the gods of the shrines: what is written on them. The ten old ones keep their numbers in js/sim.js (MD.Sim.SHRINES), here they only get a face and a line.
   MD.DATA.shrines = { id: { id, name, icon, look, line, kind, ... } }
     kind 'old'     the ten
     kind 'lender'  lends a rule: flag for dur seconds, and nothing of what comes with the mythic card. from: the first floor it is met on. needs: without it the rule would do nothing (MD.Boons.can)
     kind 'priced'  mods are the gift, price is what it wants for it. Shrine power counts for the gift only. rule: done by hand in js/shrines.js, says: that rule for the card
   look: which of the ten figures in js/gfx/shrine-art.js. general: lines any of the old ones may say instead of its own. */
(function (root) {
  'use strict';
  const MD = root.MD, G = MD.DATA.shrines = {};
  const god = (kind, id, look, name, icon, line, o) => { G[id] = Object.assign({ id, name, icon, look: 'god_' + look, line, kind }, o); };
  const old = (id, look, line) => god('old', id, look, '', '', line);
  const lend = (id, look, name, icon, flag, line, o) => god('lender', id, look, name, icon, line, Object.assign({ flag, from: 6, dur: 90 }, o));
  const sell = (id, look, name, icon, line, mods, price, o) => god('priced', id, look, name, icon, line, Object.assign({ mods, price, dur: 90 }, o));

  old('grudge', 'hand', 'It remembers his name. You had better.');
  old('haste', 'bells', 'It is already looking past you.');
  old('slab', 'sickle', 'It pats you. You sink a little.');
  old('marrow', 'skull', 'It cracks one open for you.');
  old('coffers', 'openhand', 'It turns out your pockets, then fills them.');
  old('mercy', 'hand', 'It says there, there. Nobody has in years.');
  old('moon', 'veil', 'It has all night. It usually does.');
  old('keeneye', 'cat', 'It has something in its eye. A target.');
  old('wick', 'veil', 'It trims you and lights the other end.');
  old('company', 'openhand', 'It sends its cousin along.');

  lend('scythe', 'sickle', 'Shrine of the tidy ending', 'axe', 'ks_executioner', 'It does not like loose ends.');
  lend('bells', 'bells', 'Shrine of loud weather', 'storm', 'ks_thunderhead', 'Somewhere above, a farmer apologises.');
  lend('absent', 'niche', 'Shrine of the man who was not there', 'footprints', 'ks_ghostStep', 'Nobody answers. That is the blessing.', { needs: 'dodge' });
  lend('thirst', 'cat', 'Shrine of the second helping', 'fang', 'ks_vampire', 'Drink up. Somebody has to.', { needs: 'heal' });
  lend('glass', 'skull', 'Shrine of thin ice', 'shard', 'ks_shatter', 'Tap them. Go on.', { needs: 'chill' });
  lend('hay', 'feet', 'Shrine of dry hay', 'flame', 'ks_wildfire', 'It asks if you smoke.', { needs: 'burn' });
  lend('cough', 'hand', 'Shrine of the shared cup', 'vial', 'ks_plague', 'It coughs, and wishes you the same.', { needs: 'poison' });
  lend('harvest', 'sickle', 'Shrine of the good harvest', 'skull', 'ks_reaper', 'It counts them for you. It counts you as well.', { needs: 'kit' });

  sell('smallprint', 'twoheads', 'Shrine of the small print', 'scroll', 'You nodded. That was binding.', [['allDamage', 'inc', 50]], [['damageTaken', 'inc', 12]]);
  sell('borrowed', 'bells', 'Shrine of the borrowed hour', 'hourglass', 'It wants the hour back. With the minutes.', [['attackSpeed', 'inc', 40]], [['attackSpeed', 'inc', -15]], { rule: 'later', dur: 45, says: 'The first for 45 seconds, then the second for 45.', after: 'The hour, going back' });
  sell('openhand', 'openhand', 'Shrine of the open hand', 'hand', 'It gives freely, and points at your purse.', [['goldGain', 'inc', 150]], [['armour', 'inc', -30]]);
  sell('othercheek', 'twoheads', 'Shrine of the other cheek', 'mask', 'It has four cheeks. It has turned them all.', [['damageTaken', 'inc', -20]], [['allDamage', 'inc', -12]]);
  sell('wrongsaint', 'twoheads', 'Shrine of the wrong saint', 'angel', 'You asked for one. It took the minutes badly.', [], [], { rule: 'three', n: 3, part: 0.4, says: 'Three of the old blessings, each at 40% of its strength.' });
  sell('goodcandle', 'veil', 'Shrine of the good candle', 'candle', 'Do not let it go out. It is the last of the good ones.', [['allDamage', 'inc', 45]], [], { rule: 'candle', blow: 0.15, says: 'It goes out at one blow worth more than 15% of your life.', out: 'That was the good candle.' });
  sell('neighbours', 'feet', 'Shrine of the neighbours', 'door', 'They heard you praying. They pray louder.', [['allDamage', 'inc', 45]], [], { rule: 'crowds', n: 3, life: 0.1, says: 'The next three crowds have 10% more life.' });
  sell('nothing', 'niche', 'Shrine of nothing in particular', 'pray', 'It has nothing for you. It is embarrassed. Try next door.', [], [], { rule: 'next', twice: 2, says: 'Nothing. The next shrine works twice as strongly.' });

  MD.DATA.shrineCfg = {
    odds: { old: 50, lender: 25, priced: 25 },      // whose turn it is. Whoever has nobody to send lets the old ones do it
    pair: 25, pairFrom: 6,                          // percent of the shrine rooms that hold two, and from which floor
    hurt: 0.45,                                     // below this share of his life it is always rare mercy
    general: 1 / 3, lendMost: 3,                    // how often one of the lines below is said; shrine power stretches a loan to this many times its length and no further
    reason: 'Two shrines, one knee', other: 'The other one saw that.', twice: 'Twice the usual. Next door had put in a word.',
    lines: ['It answers, for now.', 'It was asleep. It answers quickly, to hide it.', 'It has mistaken you for somebody devout.', 'Your prayer is important to it. Please hold.', 'It answers, and asks you to tell your friends.',
      'It gives you this and wants no questions.', 'It has read your prayer back to you. Twice. Slowly.', 'You left a button. It counted.', 'It says yes before you ask. You worry.', 'It would like the hat, but settles for the bow.', 'It used to do weddings.',
      'It does what it can. It has no arms.', 'Bless you, it says. You had not sneezed.', 'It blesses the spade as well. The spade is moved.']
  };
})(typeof window !== 'undefined' ? window : globalThis);
