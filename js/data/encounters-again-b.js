/* Marrowdeep encounters, later meetings, biomes 8 to 18: answers that only come after certain others, and two small things that lead from one area into another.
   Rules and shapes are those of js/data/encounters-again.js. Loads after it and after js/data/encounters-skill.js, so that a new answer is really the last one on its list.

   more(id, did, label, o)      as over there
   follow(id, key, label, o)    an answer that is only there while a key is
   thread(id, i, key, there)    answer i of id (when it works) leaves key behind, and any answer there settles it. All keys start with @: a burial does not end these
   The two: the patient's legs (visitor in the Pest House, treading in the cellars, and back), and the clockwork boy (windup in the crypt, schooltrip in the museum, and back). */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.encounters, S = MD.DATA.story;
  const add = (id, label, o) => { for (const r of [o.win, o.lose]) if (r) r.t = r.t || ''; D[id].choices.push(Object.assign({ label }, o)); };
  const more = (id, did, label, o) => { const { won, ...rest } = o; add(id, label, Object.assign({ need: Object.assign({ did: [did] }, won == null ? null : { won }) }, rest)); };
  const follow = (id, key, label, o) => add(id, label, Object.assign({ need: { flag: key } }, o));
  const thread = (id, i, key, there) => {
    S.keys.push(key); (S.marks[id] = S.marks[id] || {})[i] = [[key]];
    for (const c of D[there].choices) for (const o of [c.win, c.lose]) if (o) o.clear = [].concat(o.clear || [], key);
  };

  /* 8 The Pest House */
  more('waiting', 0, 'Read a magazine', { win: { heal: 9, xp: 4 } });
  more('leech', 1, 'Take some marrow', { win: { marrow: 5, xp: 3 } });
  more('visitor', 2, 'Return his pulse', { win: { heal: 14, xp: 3 } });

  /* 9 The Humming Tombs */
  more('tellbees', 1, 'Read the note out loud', { win: { xp: 4, marrow: 4 } });
  more('waggle', 2, 'Ask what you danced', { won: 1, win: { marrow: 6, xp: 3 } });
  more('mellified', 2, 'Pay for a short bath', { cost: { gold: 4 }, win: { heal: 28, xp: 2 } });
  more('waxsaint', 2, 'Lie at her feet', { win: { ward: 15, xp: 3 } });

  /* 10 The Old Salt Mine */
  more('rockfall', 2, 'Ask about their life', { win: { heal: 8, xp: 4, marrow: 2 } });
  more('canary', 1, 'Heed its warning', { win: { xp: 5, marrow: 3 } });
  more('lookback', 1, 'Admit taking the salt', { win: { marrow: 6, xp: 4 } });

  /* 11 The Clockwork Crypt */
  more('windup', 2, 'Let him wind you', { cost: { life: 6 }, win: { buff: ['Wound up', 'key', 4, [['attackSpeed', 'more', 11], ['moveSpeed', 'inc', 10]]], xp: 2 } });
  more('fastclock', 2, 'Ask about its last chime', { win: { gold: 3, marrow: 3, xp: 3 } });
  more('musicbox', 2, 'Stop the spring', { win: { mana: 50, heal: 9, xp: 2 } });
  more('sparehands', 1, 'Shake your old hand', { win: { gold: 4, marrow: 3, xp: 2 } });

  /* 12 The Buried Theatre */
  more('audition', 0, 'Ask for advice', { win: { xp: 5, marrow: 2 } });
  more('panto', 0, 'Speak for both halves', { win: { xp: 5, marrow: 3 } });
  more('prompter', 2, 'Ask for the last line', { win: { heal: 15, xp: 3 } });

  /* 13 The Drowned Library */
  more('lending', 1, 'Ask about the last reader', { win: { mana: 40, xp: 3, marrow: 3 } });
  more('spoiler', 0, 'Ask who did it', { win: { xp: 8, marrow: 2 } });
  more('silence', 2, 'Write a reply', { win: { xp: 6, marrow: 4 } });

  /* 14 the parish at night */
  more('ownwidow', 0, 'Repeat the service', { win: { heal: 14, xp: 3, marrow: 2 } });
  more('opendoor', 2, 'Wash your mug', { win: { heal: 10, gold: 3, xp: 2 } });
  more('gooddog', 1, 'Give the bone back', { cost: { marrow: 4 }, win: { marrow: 10, heal: 4 } });

  /* 15 the museum */
  more('audioguide', 1, 'Listen for longer', { win: { xp: 5, gold: 4 } });
  more('lostproperty', 2, 'Claim it back', { win: { gold: 10, xp: 2 } });
  follow('schooltrip', '@wound', 'Wind up the clockwork boy', { win: { xp: 5, heal: 8 } });
  more('schooltrip', 0, 'Tell them how to escape', { win: { xp: 7 } });

  /* 16 pets' corner */
  more('shoebox', 2, 'Add to the lie', { win: { gold: 3, marrow: 2, xp: 3 } });
  more('fetch', 0, 'Throw a hat', { win: { gold: 4, marrow: 3 } });
  more('birdcage', 1, 'Speak as its owner', { win: { gold: 5, xp: 3 } });
  more('tins', 0, 'Sit with the pets', { won: 1, win: { heal: 32, xp: 3 } });

  /* 17 the cellars */
  more('tasting', 2, 'Say grace', { win: { xp: 6, marrow: 3 } });
  more('lent', 1, 'Ask what he wants', { win: { gold: 3, marrow: 3, xp: 2 } });
  follow('treading', '@legs', 'Greet them from the patient', { win: { gold: 4, xp: 4 } });

  /* 18 the fleet in the sand */
  more('pressdesk', 1, 'Ask for a meal', { win: { heal: 10, xp: 3, marrow: 2 } });
  more('helm', 2, 'Report for duty', { win: { heal: 8, xp: 4, marrow: 2 } });
  more('parrot', 1, 'Teach it more words', { win: { xp: 4, marrow: 3 } });

  /* two things that go on somewhere else */
  thread('visitor', 0, '@legs', 'treading');
  thread('treading', 3, '@legshome', 'visitor');
  thread('windup', 1, '@wound', 'schooltrip');
  thread('schooltrip', 2, '@woundhome', 'windup');
})(typeof window !== 'undefined' ? window : globalThis);
