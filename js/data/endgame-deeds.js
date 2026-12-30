/* Deeds for the way down from floor 100, for whoever knocked and for the Left Luggage Office. Made like the ones in js/data/deeds.js.
   `when` keeps them off the list until there is something to know: 'deep' (the panel talks about the door), 'last' (he has met whoever knocked), 'luggage' (the office is open).
   js/endgame.js asks, in MD.Exhume.knownDeed, and counts everything named here. Loads after js/data/endgame.js. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.deeds = MD.DATA.deeds || {}, G = MD.DATA.endgame;
  /* what js/endgame.js and js/exhume.js count, so that everything a deed listens to is on the list */
  const COUNTS = ['bottoms', 'keepers', 'turnedAway', 'landingDeaths', 'lastDeaths', 'deepFloors', 'selves', 'claimed', 'owners', 'exhumations', 'reputation', 'deep_parish', 'deep_museum', 'deep_luggage', 'sunrises', 'collections']
    .concat(G.landings.map(l => 'past_' + l.id), Object.keys(G.rules).map(r => 'rule_' + r));
  if (MD.COUNTERS) for (const c of COUNTS) if (!MD.COUNTERS.includes(c)) MD.COUNTERS.push(c);

  const num = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  let group = '', when = 'deep';
  /* stages: [goal, name, mods, desc?] */
  const ladder = (id, icon, source, desc, stages) => stages.forEach(([goal, name, mods, own], i) => {
    const key = stages.length > 1 ? id + '_' + (i + 1) : id;
    D[key] = Object.assign({ id: key, name, icon, desc: (own || desc).replace('{n}', num(goal)), goal, mods, group, exhume: true, when }, source);
  });
  const one = (id, icon, counter, name, desc, mods, goal) => ladder(id, icon, { counter }, desc, [[goal || 1, name, mods]]);

  /* ---------- the landings ---------- */
  group = 'The landings';
  one('past_doorman', 'scroll', 'past_doorman', 'Put on the list', 'Get past the Doorman.', [['bossDamage', 'inc', 10]]);
  one('past_tailor', 'chest', 'past_tailor', 'Off the rack', 'Get past the Tailor.', [['armour', 'inc', 12]]);
  one('past_choir', 'moon', 'past_choir', 'A tough audience', 'Get past the Choir.', [['cooldownRate', 'inc', 6]]);
  one('past_surveyor', 'map', 'past_surveyor', 'Off the map', 'Get past the Surveyor.', [['critMulti', 'add', 15]]);
  one('past_landlady', 'key', 'past_landlady', 'Moved out owing', 'Get past the Landlady.', [['maxHp', 'more', 6]]);
  ladder('keepers', 'door', { counter: 'keepers' }, 'Put down {n} keepers of landings. The same ones count again.', [
    [15, 'Regular caller', [['bossDamage', 'inc', 15]]],
    [60, 'They know your knock', [['bossDamage', 'more', 8], ['marrowGain', 'more', 6]]]
  ]);
  ladder('turnedaway', 'hand', { counter: 'turnedAway' }, 'Be turned away at a landing {n} times.', [
    [1, 'Not tonight', [['luck', 'add', 3]], 'Be turned away at a landing.'],
    [10, 'He has learned your face', [['xpGain', 'inc', 8]]],
    [50, 'Holding the queue up', [['marrowGain', 'more', 6]]]
  ]);
  one('landingdeaths', 'tombstone', 'landingDeaths', 'They keep a mop for it', 'Die {n} times in front of whoever keeps the landing.', [['maxHp', 'inc', 10]], 5);

  /* ---------- between the landings ---------- */
  group = 'Below the hundredth';
  ladder('deepfloors', 'stairs', { counter: 'deepFloors' }, 'Clear {n} floors below the hundredth.', [
    [10, 'No signposts', [['allDamage', 'inc', 8]]],
    [150, 'Second home', [['allDamage', 'more', 5], ['maxHp', 'more', 5]]],
    [1000, 'The tape measure ran out', [['marrowGain', 'more', 10]]]
  ]);
  ladder('rockbottom', 'trap', { stat: 'maxFloor' }, 'Reach floor {n}. There is a door in it.', [[200, 'Rock bottom', [['marrowGain', 'more', 8]]]]);
  const under = (rule, name, mods) => one('under_' + rule, G.rules[rule].icon, 'rule_' + rule, name, 'Clear {n} floors under the house rule “' + G.rules[rule].name + '”.', mods, 15);
  under('lowceiling', 'Mind your head', [['attackSpeed', 'inc', 4]]);
  under('thinair', 'Held your breath', [['healPower', 'inc', 8]]);
  under('visitinghours', 'Brought grapes', [['eliteDamage', 'inc', 12]]);
  under('quiet', 'Dug on tiptoe', [['cooldownRate', 'inc', 5]]);
  under('wages', 'Paid in full', [['marrowGain', 'inc', 15]]);
  under('settling', 'Held the wall up', [['moveSpeed', 'inc', 5]]);
  under('goodcompany', 'Introduced everybody', [['minionDamage', 'inc', 15]]);
  under('freshpaint', 'It was still wet', [['penetration', 'add', 4]]);

  /* ---------- whoever knocked ---------- */
  group = 'The bottom'; when = 'last';
  ladder('bottoms', 'spiral', { counter: 'bottoms' }, 'Answer the knocking {n} times.', [
    [1, 'Full circle', [['allDamage', 'more', 10], ['maxHp', 'more', 10]], 'Get past whoever knocked.'],
    [3, 'Same time next life', [['marrowGain', 'more', 15]]],
    [10, 'Knows the way by now', [['allDamage', 'more', 15], ['maxHp', 'more', 15]]]
  ]);
  one('lastdeaths', 'fist', 'lastDeaths', 'Your own worst enemy', 'Lose to whoever knocked.', [['allDamage', 'more', 4], ['maxHp', 'more', 4]]);
  ladder('selves', 'ghost', { counter: 'selves' }, 'Put down {n} of the people you used to be.', [
    [4, 'Personal growth', [['vsUndead', 'inc', 15]]],
    [40, 'Nothing left to regret', [['allDamage', 'more', 6]]]
  ]);

  /* ---------- the Left Luggage Office ---------- */
  group = 'Left luggage'; when = 'luggage';
  ladder('claimed', 'chestbox', { counter: 'claimed' }, 'Pick up {n} things at the Left Luggage Office.', [
    [5, 'It looked like yours', [['itemFind', 'inc', 8]]],
    [60, 'Travels light, leaves heavy', [['itemRarity', 'inc', 12]]]
  ]);
  ladder('owners', 'crown', { counter: 'owners' }, 'Put down {n} rightful owners.', [
    [5, 'Possession is nine tenths', [['goldGain', 'inc', 12]]],
    [50, 'Case closed', [['itemFind', 'inc', 15]]]
  ]);
  ladder('luggage', 'lantern', { counter: 'deep_luggage' }, 'Reach floor {n} of the Left Luggage Office.', [
    [20, 'Excess baggage', [['armour', 'inc', 10]]],
    [60, 'Unattended for some time', [['itemRarity', 'inc', 15], ['maxHp', 'more', 6]]]
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
