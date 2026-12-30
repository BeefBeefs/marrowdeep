/* The visitors' book on the mat of the last door: ten house rules to go down under once the knocking has stopped. Words and numbers only: js/guest.js does the work, js/ui/guest.js shows it. Loads after js/items.js.

   a page: id, name, icon, from: the floor he is let in on, marks: three of them, count: 'floors' (the deepest he stood on) or 'bosses' (how many he put down), rules: what holds down there, see js/guest.js,
           rule: the whole of it in plain words, short: the same for a small sign, thing: what the third mark puts on or round the mat (js/ui/guest.js draws it), what: its name, lies: what is written on the stone */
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
    { id: 'naked', name: 'Come as you are', icon: 'boots', from: 130, marks: [145, 180, 225], count: 'floors', rules: ['naked'], thing: 'boots', what: 'A pair of boots, not yours',
      rule: 'Nothing you wear counts. What you find on the way down does, from the moment you pick it up.', short: 'only what you find counts', lies: ['Came as he was. Left the same way, lying down.', 'Dressed by strangers, one glove at a time.'] },
    { id: 'hands', name: 'Bare hands', icon: 'fist', from: 160, marks: [175, 200, 235], count: 'floors', rules: ['hands'], thing: 'gloves', what: 'A pair of gloves, worn through',
      rule: 'No abilities. You have two hands, and whatever you hold in them.', short: 'no abilities', lies: ['Had only the two hands. It took more.', 'Asked for a hand. Had two, both busy.'] },
    { id: 'dry', name: 'No refreshments', icon: 'flask', from: 160, marks: [175, 205, 230], count: 'floors', rules: ['dry'], thing: 'cup', what: 'A cup, upside down',
      rule: 'Nothing heals you. What you lose on the first floor is still gone on the last.', short: 'nothing heals', lies: ['Bled within his means, for a while.', 'Asked for water. The kitchen was closed.'] },
    { id: 'lamp', name: 'Lights out', icon: 'lantern', from: 165, marks: [180, 205, 230], count: 'floors', rules: ['lamp'], thing: 'candle', what: 'The end of a candle',
      rule: 'The lamp burns down, and you hit as hard as it burns. Every kill buys a little light, and it burns faster the deeper you are.', short: 'kills buy light', lies: ['Went out shortly after his lamp.', 'Last seen by the light of somebody else.'] },
    { id: 'crowd', name: 'Full house', icon: 'skulls', from: 165, marks: [180, 210, 235], count: 'floors', rules: ['crowd'], thing: 'hats', what: 'Three hats on one nail',
      rule: 'Every crowd is twice as large, up to eight. Whoever has a room to himself has brought two friends.', short: 'crowds are doubled', lies: ['Standing room only. He could not keep it up.', 'It was a good turnout. He was the reason.'] },
    { id: 'price', name: 'Service not included', icon: 'coins', from: 165, marks: [180, 205, 230], count: 'floors', rules: ['price'], thing: 'plate', what: 'A plate with three coins on it',
      rule: 'Every boon has a price on it, and the better ones have a better price. You have to take one.', short: 'every boon costs something', lies: ['Paid for everything, in the end all at once.', 'He could not afford another gift.'] },
    { id: 'blows', name: 'A count of ten', icon: 'hourglass', from: 175, marks: [185, 220, 250], count: 'floors', rules: ['blows'], thing: 'tally', what: 'Ten strokes in chalk',
      rule: 'You can take ten blows, however hard they are and whoever you are. What you block or dodge does not count, a trap does, and nothing else can hurt you. A boss hands back two. After the tenth nobody picks you up.', short: 'ten blows', lies: ['Counted to ten. Got there.', 'It was not the tenth that hurt. It was the tenth, though.'] },
    { id: 'bosses', name: 'The receiving line', icon: 'crown', from: 190, marks: [5, 45, 100], count: 'bosses', rules: ['bosses'], thing: 'card', what: 'A visiting card, bitten',
      rule: 'One boss after another, one to a floor, and hardly anybody else at home.', short: 'nothing but bosses', lies: ['Shook every hand in the line. One of them kept his.', 'Was introduced to everybody who matters. They have met.'] },
    { id: 'alone', name: 'By appointment', icon: 'target', from: 175, marks: [190, 222, 250], count: 'floors', rules: ['alone'], thing: 'bell', what: 'A small bell, for service',
      rule: 'They come one at a time, and every one of them is an elite. Only a boss may ring for company. Nobody fights beside you: for each who would have, you hit 12% harder.', short: 'one at a time, all elites', lies: ['Had an appointment. It was kept.', 'Met them one at a time. It only takes one.'] },
    { id: 'late', name: 'After hours', icon: 'moon', from: 120, marks: [140, 180, 220], count: 'floors', rules: ['naked', 'dry', 'lamp'], thing: 'key', what: 'A key to the front door',
      rule: 'Three at once: nothing you wear counts until you find it, nothing heals you, and the lamp burns down.', short: 'no gear, no healing, no light', lies: ['Everybody had gone home. He stayed.', 'Let himself in. Was carried out.'] }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
