/* Marrowdeep encounters, later meetings of the first eight areas: answers that only come after certain others, and six meetings that follow from earlier ones. Loads after every other file that holds meetings.
   Everybody says the same every time, so there are no texts for later meetings.

   more(id, did, label, o)      an answer that is only there while his last one was `did` (did: 2 or [0, 1]). It goes to the END of the list, so that nobody's index moves. o as for pick(), with won: 1 only if that one worked
   MD.DATA.story = {
     keys     the keys of save.met that outlive a burial and a shovel, all of them with @. Anything else with an @ is thrown out on loading
     marks    { meeting: { index: [keys if it worked, keys if not] } }: what an outcome leaves behind, on top of what it says itself (also '#' keys). Kept here so that the old meetings stay as they are
     credit   what an old save says plainly, and nothing it does not }
   The knight who has found work is in js/again.js. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.encounters;
  const pick = (label, o) => { for (const r of [o.win, o.lose]) if (r) r.t = r.t || ''; return Object.assign({ label }, o); };      // t: a result of its own, only where the reward line does not say it
  const more = (id, did, label, o) => { const { won, ...rest } = o; D[id].choices.push(pick(label, Object.assign({ need: Object.assign({ did: [].concat(did) }, won == null ? null : { won }) }, rest))); };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 40, text, idle, choices }, o); };

  /* 0 Potter's Field */
  more('widow', 0, 'Listen at the grave', { win: { marrow: 3, xp: 3 } });
  more('bellgrave', 1, 'Dig for his gold', { odds: 60, help: ['luck', 20], win: { gold: 12 }, lose: { xp: 4 } });
  more('shed', 0, 'Return the spade', { won: 1, win: { heal: 10, xp: 4 } });

  /* 1 Root Cellar */
  more('turnip', 1, 'Ask for its secret', { win: { xp: 5, marrow: 3 } });

  /* 2 Drowned Cisterns */
  more('angler', 1, 'Ask what he fishes for', { win: { heal: 8, xp: 4, marrow: 2 } });
  more('valve', 1, 'Look behind the pipe', { win: { map: 1, xp: 3 } });

  /* 3 The Kilns */
  more('potter', 1, 'Buy your face back', { cost: { gold: 20 }, win: { buff: ['Your old face', 'mask', 6, [['critChance', 'add', 6], ['goldGain', 'inc', 25]]] } });
  more('smith', 1, 'Ask for wages', { win: { gold: 5, xp: 3, marrow: 2 } });
  more('ash', 1, 'Say a longer prayer', { win: { ward: 12, xp: 4 } });

  /* 4 Rimevault */
  more('iceguest', 1, 'Answer his toast', { win: { heal: 12, xp: 4 } });
  more('snowman', 0, 'Take your scarf back', { win: { ward: 12, xp: 3 } });
  more('icewindow', 2, 'Skate over it again', { odds: 50, help: ['finesse', 30], win: { xp: 4, buff: ['Good skating', 'speed', 4, [['moveSpeed', 'inc', 25], ['dodge', 'add', 4]]] }, lose: { hurt: 5, xp: 3 } });

  /* 5 Gilded Reliquary */
  more('pardoner', [0, 1], 'Ask for a refund', { odds: 45, help: ['wit', 30], win: { gold: 13 }, lose: { xp: 3, curse: ['A little greed', 'scales', 2, [['goldGain', 'inc', -15]]] } });
  more('finger', 1, 'Ask for directions', { win: { map: 1, xp: 2 } });

  /* 6 Weeping Hollow */
  more('mouth', 2, 'Keep its secret', { win: { xp: 4, marrow: 5 } });

  /* 7 Black Court */
  more('footman', 2, 'Wait with him', { win: { ward: 14, xp: 5 } });
  more('seat', 2, 'Dust the armrests', { win: { xp: 5, marrow: 5 } });
  more('undersign', 1, 'Write to the king', { win: { xp: 5, heal: 5, marrow: 4 } });

  /* ==================== six stories that go on ==================== */
  meet('knight3', 'knightoff', 'The knight you helped', { w: 40, later: 9, need: { flag: '@warden', floor: 5 } },
    'He is a warden now.', 0,
    pick('Sit with him', { win: { heal: 12, xp: 4, learn: { rests: 1 } } }),
    pick('Ask for his keys', { odds: 55, help: ['luck', 25], win: { map: 1, marrow: 8 }, lose: { heal: 15, xp: 3 } }),
    pick('Let him join you', { win: { buff: ['A grateful warden', 'sword', 4, [['allDamage', 'more', 12], ['damageTaken', 'more', -8]]], gone: 1 } }));

  const YEARS = ['@years', '@years5'];
  meet('years2', 'youngman', 'A young man', { need: { flag: '@years', not: '#years', floor: 8 }, light: [0.8, 2.6, 0.7, '#ffd98a', 0.04] },
    'He wears the years you sold.', 0,
    pick('Compliment him', { win: { heal: 15, xp: 5, clear: YEARS } }),
    pick('Ask for them back', { odds: 45, help: ['luck', 30], win: { buff: ['Years regained', 'hourglass', 'run', [['maxHp', 'more', 12]]], clear: YEARS }, lose: { xp: 5, clear: YEARS } }),
    pick('Sell 5 more years', { win: { marrow: 30, clear: YEARS, curse: ['5 years sold', 'hourglass', 'run', [['maxHp', 'more', -28]]] } }));

  meet('maud6', 'maudboy', 'Maud and her apprentice', { w: 45, later: 9, need: { flag: '@maud', floor: 31 }, light: [0.5, 2.6, 0.7, '#ffb060', 0.1] },
    '', 0,
    pick('Show him how to dig', { win: { xp: 6, marrow: 4 } }),
    pick('Ask for a reference', { odds: 50, help: ['wit', 30], win: { buff: ['A good reference', 'scroll', 'run', [['xpGain', 'inc', 12], ['marrowGain', 'inc', 8]]] }, lose: { xp: 6 } }),
    pick('Hire the apprentice', { cost: { gold: 12 }, win: { buff: ['Maud’s apprentice', 'ghost', 3, [['minionCount', 'add', 1], ['minionDamage', 'inc', 15]]] } }),
    pick('Return her gold', { need: { flag: '@maudrob', not: '@maudback' }, cost: { gold: 20 }, win: { heal: 45, mana: 100, map: 1 } }));

  const SKULL = ['@skull', '@skullsorry', '@skulleven', '@skullagain'];
  meet('riddle3', 'examiner', 'The skull’s exam', { need: { flag: '@skull', not: '#kicked', floor: 12 }, light: [0.6, 2.4, 0.6, '#63d3b4', 0.05] },
    'It’s the one you yeeted.', 0,
    pick('Sit the exam', { win: { xp: 6, marrow: 3, clear: SKULL } }),
    pick('Try for full marks', { odds: 50, help: ['wit', 38], win: { xp: 9, buff: ['Passed', 'scroll', 'run', [['spellDamage', 'more', 7], ['attackDamage', 'more', 7]]], clear: SKULL }, lose: { xp: 5, curse: ['Failed', 'skull', 2, [['critChance', 'add', -4]]], clear: SKULL } }),
    pick('Yeet it again!', { cost: { life: 10 }, win: { marrow: 15, clear: SKULL } }));

  const DOG = ['@dog', '@dogalong', '@dogfetch', '@doghome'];
  meet('dog3', 'doggrave', 'The bone dog', { need: { flag: '@dog', not: '#dogday', burials: 1 }, light: [0.6, 2.4, 0.6, '#9fd8e8', 0.05] },
    'It waits on your last grave.', 0,
    pick('Sit with it', { win: { heal: 25, xp: 5, clear: DOG } }),
    pick('Throw it something', { odds: 60, help: ['luck', 25], win: { gold: 9, loot: 'chest', clear: DOG }, lose: { marrow: 7, heal: 5, clear: DOG } }),
    pick('Let it join you', { win: { buff: ['Your bone dog', 'bone', 6, [['minionCount', 'add', 1], ['minionDamage', 'inc', 15]]], clear: DOG, gone: 1 } }));

  const UNION = ['@union', '@unionpicket', '@unioncross', '@unionwon'];
  meet('union3', 'elected', 'You are union president', { need: { flag: '@union', not: '#union', floor: 10 } },
    '', 0,
    pick('Thank the members', { win: { xp: 5, marrow: 4, clear: UNION } }),
    pick('Take the strike fund', { odds: 52, help: ['finesse', 25], win: { gold: 20, clear: UNION }, lose: { clear: UNION, fight: { who: 'skeleton', rank: 'elite', name: 'The treasurer', pay: 1.3 } } }),
    pick('Give a speech', { odds: 48, help: ['wit', 35], win: { buff: ['Union president', 'crown', 6, [['allDamage', 'more', 11], ['goldGain', 'inc', 20]]], clear: UNION }, lose: { xp: 6, clear: UNION } }));

  MD.DATA.story = {
    keys: ['@knight', '@warden', '@maud', '@maudcut', '@maudrob', '@maudlunch', '@maudback'].concat(YEARS, SKULL, DOG, UNION),
    marks: {
      knight: { 0: [['@knight']], 1: [['@knight']] },
      years: { 0: [['@years']], 1: [YEARS] },
      maud3: { 0: [['@maud', '@maudcut']], 1: [['@maud', '@maudrob']], 2: [['@maud', '@maudlunch']] }, maud5: { 2: [['@maudback']] }, maud6: { 3: [['@maudback']] },
      riddle2: { 0: [['@skull', '@skullsorry'], ['@skull']], 1: [['@skull', '@skulleven']], 2: [['@skull', '@skullagain']] },
      dog2: { 0: [['@dog', '@dogalong', '#dogday']], 1: [['@dog', '@dogfetch', '#dogday']], 2: [['@dog', '@doghome', '#dogday']] },      // it waits by a grave, so there has to be one first
      strike: { 0: [['@union', '@unionpicket']], 1: [['@union', '@unioncross']], 2: [['@union', '@unionwon'], ['@union']] }
    },
    credit(met) {
      const n = k => +met[k] || 0, on = (...l) => { for (const k of l) met[k] = 1; };
      if (!n('@knight') && n('knight2') + n('#knight')) met['@knight'] = n('knight2') + (n('#knight') ? 1 : 0);
      if (!n('@years') && n('#years')) on('@years');
      if (!n('@maud')) { if (n('maud5') || n('#maudcross')) on('@maud', '@maudrob'); else if (n('maud4') || n('#maud')) on('@maud', '@maudcut'); }      // nobody else ever owed him one
      for (const [was, key, then] of [['riddle2', '@skull', 'riddle3'], ['dog2', '@dog', 'dog3'], ['strike', '@union', 'union3']]) if (!n(key) && n(was) && !n(then)) on(key);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
