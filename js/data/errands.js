/* What the keepers of the landings want done when they will not let him past. Words and numbers only, js/errands.js does the work.
   Three for each door. The first of a door is the one he is given first, so it is one with something to look at on the way.
   door: landing id. what: how it is done
     leave   a thing in the world on `stops` floors, `kind` says what stands there: parcel | stool | peg | page | linen | note
     mark    somebody with a name on `stops` floors, who lasts at least `least` seconds and takes `bite` of his life a blow
     count   `n` of run.counters[count], over as many descents as it takes
     way     a condition from the first step to the landing, in one descent: mods while the buff 'errand' is on him
   task: {f} the floors of the stops, {n} the count, {last} the floor of the landing. done: what happens when it is handed over */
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
    { n: 3, id: 'terms', name: 'On speaking terms', text: '15% increased damage to bosses.', mods: [['bossDamage', 'inc', 15]] },
    { n: 10, id: 'owed', name: 'Owed one', text: 'Lose to a keeper and you get up again with half your life, once a descent.' },
    { n: 25, id: 'regular', name: 'A regular', text: 'Keepers start the fight with a tenth of their life already gone.' }
  ];
  const job = (door, id, what, icon, name, ask, task, o, done) => { J[id] = Object.assign({ id, door, what, icon, name, ask, task, done, stops: 0 }, o); };

  job('doorman', 'hisstool', 'leave', 'hammer', 'A stool', 'He has been on his feet since before there were feet.', 'Fetch the seat and the three legs from floors {f}. Then take the stool to him on floor {last}.', { stops: 4, kind: 'stool' }, 'He sits down. Something in him rings. He almost says something.');
  job('doorman', 'falsenames', 'mark', 'scroll', 'Three false names', 'Three of them got in as somebody else. He does not need the rest of them, only the names.', 'Put down the impostors on floors {f}. Then take the names to him on floor {last}.', { stops: 3, who: 'Guest of somebody', least: 6, bite: 0.1 }, 'He strikes them out, slowly, one letter at a time. You are not on the list. You are on another one.');
  job('doorman', 'wronghats', 'count', 'helm', 'No hats', 'They came in with hats on. It is not that sort of place.', 'Put down {n} heretics, and mind the hats. Then take the hats to him on floor {last}.', { count: 'kills_heretic', n: 40 }, 'Forty hats. He tries one on when he thinks you have gone.');

  job('tailor', 'buttons', 'count', 'spiral', 'Sixty buttons', 'Bone. They must match, and they must not be yours, yet.', 'Put down {n} elites and keep the buttons. Then take them to him on floor {last}.', { count: 'eliteKills', n: 60 }, 'He counts them twice and gives one back. It is from your own coat.');
  job('tailor', 'fitting', 'way', 'chest', 'Somebody else’s suit', 'You are about his size. Wear it down, and try not to die in it. He is particular.', 'Wear the suit from the first step to floor {last}, in one go: 40% less life and 30% less armour.', { mods: [['maxHp', 'more', -40], ['armour', 'more', -30]] }, 'He takes it off you with great care, and you out of it with rather less.');
  job('tailor', 'moths', 'count', 'bat', 'Moths', 'Something has been at the good cloth. Beasts, probably. He is upset and it does not show.', 'Put down {n} beasts. Then tell him so on floor {last}.', { count: 'kills_beast', n: 90 }, 'He opens the wardrobe an inch. It is quiet in there. He strokes a sleeve.');

  job('choir', 'hymnsheets', 'leave', 'scroll', 'Page two', 'They have all got page one. It explains a good deal.', 'Fetch the other pages from floors {f}. Then take them to the choir on floor {last}.', { stops: 5, kind: 'page' }, 'They turn over, all together. It is the same as page one, but about you.');
  job('choir', 'thepitch', 'mark', 'feather', 'Somebody humming', 'Somebody up there is humming, and it is nearly the right note. It cannot be left like that.', 'Put down whoever is humming on floor {f}. Then tell them on floor {last}.', { stops: 1, who: 'Somebody humming', least: 12, bite: 0.12 }, 'They listen. Nobody is humming. Eleven mouths smile, not all of them at you.');
  job('choir', 'rehearsal', 'way', 'moon', 'A rehearsal', 'It is a rehearsal. No shouting, no fire, no thunder unless it is needed.', 'From the first step to floor {last}, in one go: your abilities come back at a third of the speed.', { mods: [['cooldownRate', 'more', -67]] }, 'They got through all of it. You are asked what you thought. You say it was long.');

  job('surveyor', 'pegs', 'leave', 'compass', 'Six pegs', 'Hammer them in where the plan says. If somebody is lying there, hammer anyway.', 'Put a peg in on floors {f}. Then report to him on floor {last}.', { stops: 6, kind: 'peg' }, 'He looks along them with his one eye. The hole is not straight. He makes a note about the hole.');
  job('surveyor', 'pillars', 'count', 'golem', 'They were pillars', 'He has drawn them as pillars. Then they moved.', 'Put down {n} constructs. Then report to him on floor {last}.', { count: 'kills_construct', n: 120 }, 'A hundred and twenty corrections. He thanks you by not mentioning the floor you are standing on.');
  job('surveyor', 'hisleg', 'mark', 'bone', 'The third leg', 'He leaves it standing about and somebody has used it for a coat.', 'Get the leg back from whoever has it on floor {f}. Then take it to him on floor {last}.', { stops: 1, who: 'Somebody with three legs', least: 12, bite: 0.12 }, 'He stands straight for the first time since you met. The floor turns out to be the problem.');

  job('landlady', 'arrears', 'mark', 'coins', 'Arrears', 'Four doors, four excuses. She has heard the one about being dead.', 'Collect from the tenants on floors {f}. Then take it to her on floor {last}.', { stops: 4, who: 'Tenant in arrears', least: 6, bite: 0.11 }, 'She counts it without looking. It is short by exactly your share.');
  job('landlady', 'linen', 'way', 'web', 'Clean linen', 'White, ironed, and it stays that way. She will be able to tell.', 'Carry the linen from the first step to floor {last}, in one go: you walk a quarter slower and are hit 15% harder.', { mods: [['moveSpeed', 'more', -25], ['damageTaken', 'more', 15]] }, 'She finds one spot. You say it is wine. She says it is you.');
  job('landlady', 'spotcheck', 'count', 'key', 'Inspection', 'She has keys to all of them. She would like them to know that.', 'Open {n} chests and leave the lids up. Then tell her on floor {last}.', { count: 'chests', n: 90 }, 'She has been round after you and closed them all. She says nothing about it for some time.');

  job('bottom', 'theknock', 'leave', 'fist', 'Learn the knock', 'Three places, three knocks. It wants to hear if you remember.', 'Knock where the note is, on floors {f}. Then knock on its door on floor {last}.', { stops: 3, kind: 'note' }, 'It knocks. You knock back. There is a pause, and it is the friendly kind.');
  job('bottom', 'underthedoor', 'mark', 'scroll', 'A note under the door', 'It says: “not you. Him.” There is a drawing. The coat is yours.', 'Put down somebody you were on floor {f}. Then take the coat to its door on floor {last}.', { stops: 1, who: 'Somebody you were', least: 16, bite: 0.13 }, 'You push the coat through the letter box. Something on the other side tries it on.');
  job('bottom', 'measurements', 'way', 'eye', 'What do you look like?', 'It asks through the letter box. It says it only wants to be sure.', 'Reach the door on floor {last} in one go, without a flask or a rest on the stairs.', { mods: [['flaskCharges', 'more', -100], ['restHeal', 'more', -100]] }, 'You describe yourself. It corrects you twice.');
})(typeof window !== 'undefined' ? window : globalThis);
