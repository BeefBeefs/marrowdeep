/* The visitors' book on the mat of the last door: ten house rules to go down under once the knocking has stopped. Words and numbers only: js/guest.js does the work, js/ui/guest.js shows it. Loads after js/items.js.

   a page: id, name, icon, from: the floor he is let in on, marks: three of them, count: 'floors' (the deepest he stood on) or 'bosses' (how many he put down), rules: what holds down there, see js/guest.js,
           rule: the whole of it in plain words, thing: what the third mark puts on or round the mat (js/ui/guest.js draws it), what: its name */
(function (root) {
  'use strict';
  const MD = root.MD, B = MD.DATA.book = {};
  B.cfg = {
    pay: 0.5,                                   // marrow and gold, as a share of what a descent of his own brings home for as many floors (js/guest.js, share)
    deep: 20, over: 5,                          // a life that has not been so deep itself is paid as if on its own deepest floor (but no less than the first), and carries out nothing more than so many levels above it
    dmg: 1, life: 1,                            // % more of each for every signature: thirty of them make 30 and 30
    oil: 60, wick: 1.4, wickBig: 7, wickBoss: 16, bright: 40, dim: -90, step: 5, draught: 12,      // the lamp: seconds in it, seconds bought by a kill, an elite and whoever is in charge; the deeper, the faster it goes: twice as fast after so many floors, three times after twice as many; % damage when full and when empty, shown in steps of so many
    crowd: 8, plusOne: 2,                       // no crowd grows past this, and whoever has a room to himself brings so many
    blows: 10, back: 2,                         // blows he can take, and how many a boss hands back
    line: 1.6                                   // what a boss is worth who stands in the line, where an ordinary one is worth ten
  };
  /* what stands on the back of a boon, by its rarity. One of these to a card */
  B.prices = [['maxHp', 'more', -5], ['healPower', 'more', -8], ['armour', 'more', -9], ['attackSpeed', 'more', -4], ['cooldownRate', 'more', -5], ['allDamage', 'more', -3], ['damageTaken', 'more', 4]];
  B.dear = [1, 1.5, 2, 2.5, 3];

  B.pages = [
    { id: 'naked', name: 'Come as you are', icon: 'boots', from: 130, marks: [145, 180, 225], count: 'floors', rules: ['naked'], thing: 'boots', what: 'Boots',
      rule: 'Worn gear doesn’t count, acquired gear this run does.' },
    { id: 'hands', name: 'Bare hands', icon: 'fist', from: 160, marks: [175, 200, 235], count: 'floors', rules: ['hands'], thing: 'gloves', what: 'Gloves',
      rule: 'You cannot use abilities.' },
    { id: 'dry', name: 'No refreshments', icon: 'flask', from: 160, marks: [175, 205, 230], count: 'floors', rules: ['dry'], thing: 'cup', what: 'A cup',
      rule: 'Nothing heals you.' },
    { id: 'lamp', name: 'Lights out', icon: 'lantern', from: 165, marks: [180, 205, 230], count: 'floors', rules: ['lamp'], thing: 'candle', what: 'A candle',
      rule: 'Your lamp burns down: +' + B.cfg.bright + '% damage when full, -' + -B.cfg.dim + '% when empty. Kills refill it. It burns faster on deeper floors.' },
    { id: 'crowd', name: 'Full house', icon: 'skulls', from: 165, marks: [180, 210, 235], count: 'floors', rules: ['crowd'], thing: 'hats', what: 'Hats',
      rule: 'Groups are twice as large, up to ' + B.cfg.crowd + ' enemies. Bosses bring ' + B.cfg.plusOne + ' more.' },
    { id: 'price', name: 'Service not included', icon: 'coins', from: 165, marks: [180, 205, 230], count: 'floors', rules: ['price'], thing: 'plate', what: 'A plate',
      rule: '' },
    { id: 'blows', name: 'A count of ten', icon: 'hourglass', from: 175, marks: [185, 220, 250], count: 'floors', rules: ['blows'], thing: 'tally', what: 'Chalk marks',
      rule: 'You die after ' + B.cfg.blows + ' hits of any size. Traps count, blocked hits do not. Nothing else hurts or heals you. Killing a boss restores ' + B.cfg.back + '.' },
    { id: 'bosses', name: 'The receiving line', icon: 'crown', from: 190, marks: [5, 45, 100], count: 'bosses', rules: ['bosses'], thing: 'card', what: 'A card',
      rule: 'Every floor has 1 boss and no other enemies.' },
    { id: 'alone', name: 'By appointment', icon: 'target', from: 175, marks: [190, 222, 250], count: 'floors', rules: ['alone'], thing: 'bell', what: 'A bell',
      rule: 'You fight one elite at a time. You get no minions; they instead give +12% damage each.' },
    { id: 'late', name: 'After hours', icon: 'moon', from: 120, marks: [140, 180, 220], count: 'floors', rules: ['naked', 'dry', 'lamp'], thing: 'key', what: 'A key',
      rule: 'Only gear you find counts. Nothing heals you. Your lamp burns down.' }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
