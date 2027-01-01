/* What the keepers of the landings want done when they will not let him past. Words and numbers only, js/errands.js does the work.
   Three for each door. The first of a door is the one he is given first, so it is one with something to look at on the way.
   door: landing id. what: how it is done
     leave   a thing in the world on `stops` floors, `kind` says what stands there: parcel | stool | peg | page | linen | note
     mark    somebody with a name on `stops` floors, who lasts at least `least` seconds and takes `bite` of his life a blow
     count   `n` of run.counters[count], over as many descents as it takes
     way     a condition from the first step to the landing, in one descent: mods while the buff 'errand' is on him
   task: {f} the floors of the stops, {n} the count, {last} the floor of the landing. The part after 'Then' is what is left at the end (js/errands.js, words) */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA, J = D.errands = {}, G = D.errandCfg = {
    pay: 4.8,               // hundredths of what a burial would pay at the deepest floor of this life
    less: 0.9,              // each one done in this life pays this much of the one before
    look: 1.2,              // seconds he looks at what he has left or picked up
    markHp: 4, markPay: 3,  // somebody with a name: life and reward against one of the crowd
    half: 0.5, tired: 0.9   // life he gets up with (Owed one), life a keeper begins with (A regular)
  };
  /* for good, by errands done for all of them together */
  D.errandThanks = [
    { n: 3, id: 'terms', name: 'On speaking terms', text: '+15% damage to bosses.', mods: [['bossDamage', 'inc', 15]] },
    { n: 10, id: 'owed', name: 'Owed one', text: 'Once per run, you revive with 50% life when a keeper kills you.' },
    { n: 25, id: 'regular', name: 'A regular', text: 'Keepers have -10% life.' }
  ];
  const job = (door, id, what, icon, name, task, o) => { J[id] = Object.assign({ id, door, what, icon, name, task, stops: 0 }, o); };

  job('doorman', 'hisstool', 'leave', 'hammer', 'A stool', 'Collect the stool parts on floors {f}. Then go to floor {last}.', { stops: 4, kind: 'stool' });
  job('doorman', 'falsenames', 'mark', 'scroll', 'Three false names', 'Kill “Guest of somebody” on floors {f}. Then go to floor {last}.', { stops: 3, who: 'Guest of somebody', least: 6, bite: 0.1 });
  job('doorman', 'wronghats', 'count', 'helm', 'No hats', 'Kill {n} heretics. Then go to floor {last}.', { count: 'kills_heretic', n: 40 });

  job('tailor', 'buttons', 'count', 'spiral', 'Sixty buttons', 'Kill {n} elites. Then go to floor {last}.', { count: 'eliteKills', n: 60 });
  job('tailor', 'fitting', 'way', 'chest', 'Somebody else’s suit', 'Reach floor {last} in one run with -40% life and -30% armor.', { mods: [['maxHp', 'more', -40], ['armour', 'more', -30]] });
  job('tailor', 'moths', 'count', 'bat', 'Moths', 'Kill {n} beasts. Then go to floor {last}.', { count: 'kills_beast', n: 90 });

  job('choir', 'hymnsheets', 'leave', 'scroll', 'Page two', 'Collect the pages on floors {f}. Then go to floor {last}.', { stops: 5, kind: 'page' });
  job('choir', 'thepitch', 'mark', 'feather', 'Somebody humming', 'Kill “Somebody humming” on floor {f}. Then go to floor {last}.', { stops: 1, who: 'Somebody humming', least: 12, bite: 0.12 });
  job('choir', 'rehearsal', 'way', 'moon', 'A rehearsal', 'Reach floor {last}. Ability cooldowns are 200% longer.', { mods: [['cooldownRate', 'more', -67]] });

  job('surveyor', 'pegs', 'leave', 'compass', 'Six pegs', 'Place a peg on floors {f}. Then go to floor {last}.', { stops: 6, kind: 'peg' });
  job('surveyor', 'pillars', 'count', 'golem', 'They were pillars', 'Kill {n} constructs. Then go to floor {last}.', { count: 'kills_construct', n: 120 });
  job('surveyor', 'hisleg', 'mark', 'bone', 'The third leg', 'Kill “Somebody with three legs” on floor {f}. Then go to floor {last}.', { stops: 1, who: 'Somebody with three legs', least: 12, bite: 0.12 });

  job('landlady', 'arrears', 'mark', 'coins', 'Arrears', 'Kill “Tenant in arrears” on floors {f}. Then go to floor {last}.', { stops: 4, who: 'Tenant in arrears', least: 6, bite: 0.11 });
  job('landlady', 'linen', 'way', 'web', 'Clean linen', 'Reach floor {last}. -25% walk speed, +15% damage taken.', { mods: [['moveSpeed', 'more', -25], ['damageTaken', 'more', 15]] });
  job('landlady', 'spotcheck', 'count', 'key', 'Inspection', 'Open {n} chests. Then go to floor {last}.', { count: 'chests', n: 90 });

  job('bottom', 'theknock', 'leave', 'fist', 'Learn the knock', 'Find the notes on floors {f}. Then go to floor {last}.', { stops: 3, kind: 'note' });
  job('bottom', 'underthedoor', 'mark', 'scroll', 'A note under the door', 'Kill “Somebody you were” on floor {f}. Then go to floor {last}.', { stops: 1, who: 'Somebody you were', least: 16, bite: 0.13 });
  job('bottom', 'measurements', 'way', 'eye', 'What do you look like?', 'Reach floor {last} without resting or using flasks.', { mods: [['flaskCharges', 'more', -100], ['restHeal', 'more', -100]] });
})(typeof window !== 'undefined' ? window : globalThis);
