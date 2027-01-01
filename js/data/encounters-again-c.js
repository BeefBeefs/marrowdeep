/* Marrowdeep encounters, later meetings, areas 19 to 27 and the Left Luggage Office (29): answers that only come after certain others. Rules and shapes: js/data/encounters-again.js. Loads after encounters-skill.js.

   more(id, did, label, o)                   as there
   thread(from, i, key, to, label, o)        what he did there (answer i of from) opens one more answer in another area: a key that outlives a burial. Any answer over there closes it */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.encounters, STORY = MD.DATA.story;
  const add = (id, label, o) => { for (const r of [o.win, o.lose]) if (r) r.t = r.t || ''; D[id].choices.push(Object.assign({ label }, o)); };
  const more = (id, did, label, o) => add(id, label, Object.assign({ need: { did: [did] } }, o));
  const thread = (from, i, key, to, label, o) => {
    STORY.keys.push(key); (STORY.marks[from] = STORY.marks[from] || {})[i] = [[key]];
    add(to, label, Object.assign({ need: { flag: key } }, o)); for (const c of D[to].choices) for (const r of [c.win, c.lose]) if (r) r.clear = [].concat(r.clear || [], key);
  };

  /* 19 The Bone Bakery */
  more('ovendoor', 1, 'Describe his smell', { win: { heal: 8, xp: 4, marrow: 2 } });
  more('miller', 2, 'Tick your own box', { win: { marrow: 4, xp: 4 } });
  more('gingerhouse', 1, 'Ask about the new porch', { win: { gold: 5, xp: 4 } });

  /* 20 The Sunken Dome */
  more('starclerk', 1, 'Ask about his favorite star', { win: { heal: 9, xp: 4 } });
  more('horoscope', 2, 'Ask about a partner', { win: { heal: 6, xp: 5, marrow: 2 } });
  more('comedown', 2, 'Wish for a pony', { cost: { life: 7 }, win: { buff: ['A very small pony', 'flame', 5, [['burnChance', 'add', 12], ['moveSpeed', 'inc', 15]]] } });

  /* 21 The Glass House */
  more('produceshow', 2, 'Praise the judge', { win: { gold: 5, xp: 4 } });
  more('grafting', 1, 'Talk to your old leg', { win: { heal: 10, xp: 4 } });

  /* 22 The Nursery */
  more('storytime', 0, 'Check the corridor for it', { win: { heal: 10, xp: 4 } });
  more('teaparty', 2, 'Put a biscuit back', { win: { heal: 11, xp: 4, mana: 20 } });

  /* 23 The Last Hotel */
  more('frontdesk', 0, 'Ask not to be woken', { win: { ward: 13, xp: 3 } });

  /* 24 The Underside */
  more('lowering', 2, 'Send up a note', { odds: 50, help: ['wit', 32], win: { gold: 13, xp: 3 }, lose: { hurt: 9, xp: 4 } });
  more('moleagent', 0, 'Buy a door', { cost: { gold: 7 }, win: { buff: ['A front door', 'door', 5, [['armour', 'inc', 20], ['block', 'add', 5]]] } });
  more('bellpull', 2, 'Look at his coffin lid', { win: { marrow: 5, xp: 5 } });
  more('wormdinner', 2, 'Say grace again', { win: { heal: 15, xp: 3 } });

  /* 25 The Waiting List */
  more('yourstone', 1, 'Ask for another letter', { win: { marrow: 4, xp: 4 } });
  more('nowserving', 0, 'Go to the counter', { odds: 50, help: ['resolve', 32], win: { gold: 13, xp: 3 }, lose: { fight: { who: 'waitinglist_ticket', rank: 'elite', name: 'The usher' } } });

  /* 26 The Bone Orchard */
  more('crowparty', 1, 'Straighten its collar', { win: { heal: 9, xp: 4 } });
  more('handswing', 0, 'Hold hands', { win: { heal: 11, xp: 4 } });

  /* 27 The Drain */
  more('roundpiano', 1, 'Play along', { odds: 52, help: ['finesse', 30], win: { heal: 10, buff: ['Piano practice', 'star', 3, [['attackSpeed', 'more', 8]]] }, lose: { hurt: 7, xp: 4 } });
  more('ringrat', 1, 'Ask its favorite', { win: { heal: 7, xp: 4, marrow: 3 } });
  more('stucktoe', 2, 'Trim the other nails', { cost: { life: 6 }, win: { buff: ['A set of knives', 'claw', 5, [['attackSpeed', 'more', 7], ['critChance', 'add', 6]]] } });

  /* 29 The Left Luggage Office */
  more('yourcase', 1, 'Pack something for later', { cost: { gold: 6 }, win: { buff: ['Packed lunch', 'chest', 5, [['maxHp', 'more', 9], ['regenPct', 'add', 0.25]]] } });
  more('lasttrain', 0, 'Wait with her', { win: { heal: 11, xp: 4 } });
  more('lotnine', 1, 'Speak up for yourself', { odds: 52, help: ['wit', 30], win: { gold: 11, xp: 3 }, lose: { hurt: 9, xp: 4 } });
  more('handbag', 0, 'Leave it open', { win: { heal: 8, gold: 4, xp: 3 } });

  /* two threads: the messages at the front desk, and the widow's ring */
  thread('frontdesk', 2, '@ducknote', 'bigduck', 'Duck twice', { win: { gold: 8, marrow: 4 } });
  thread('ringrat', 2, '@herring', 'fathead', 'Give her the ring', { win: { gold: 7, heal: 8 } });
})(typeof window !== 'undefined' ? window : globalThis);
