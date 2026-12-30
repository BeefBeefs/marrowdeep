/* Four vocations that open late: after the second burial, after the sixth, after the first exhumation and at reputation 4. Same shape as js/data/vocations.js, and three fields more:
   own      the numbers of the one rule that only he has (js/callings.js carries it out). A second job (js/exhume.js) does not get it
   rule     the same in words, for the Vocations page
   exhume   nothing says a word about him before somebody has heard of exhumation (MD.Exhume.near)
   Each brings an ability of his own that no node sells. Everybody else learns it for good once he has been at the trade for long enough: learn, stat 'voc_<id>' (js/meta.js, statValue). */
(function (root) {
  'use strict';
  const MD = root.MD, V = MD.DATA.vocations, A = MD.DATA.abilities, F = MD.Forms.list, LEVEL = 12;      // LEVEL: an hour or two at the trade
  const list = [
    { id: 'pallbearer', name: 'Pallbearer', icon: 'coffin', weapon: 'axe', ability: 'coffinlid', own: { most: 6, slow: 6, hard: 6, cover: 4, walk: 4 },
      desc: 'Puts them down and picks them up again, six at a time. They weigh on you, and through you on whoever is next. Not a job for people who duck.',
      rule: o => 'Everybody you put down goes on your shoulder until the next stairs, six at most. Each of them: blows ' + o.slow + '% slower and ' + o.hard + '% harder, ' + o.cover + '% less damage taken, ' + o.walk + '% slower on your feet.',
      mods: [['maxHp', 'more', 15], ['stunResist', 'add', 20], ['moveSpeed', 'more', -10], ['dodge', 'more', -60]],
      perLevel: [['attackDamage', 'inc', 1.2], ['maxHp', 'inc', 0.8], ['armour', 'inc', 1]],
      unlock: { text: 'Be buried twice. He carried you both times.', stat: 'burials', goal: 2 } },
    { id: 'embalmer', name: 'Embalmer', icon: 'flask', weapon: 'dagger', ability: 'drainfill', own: { keep: 50, cap: 30 },
      desc: 'Steady hands, strong stomach, no hurry. The blade hardly leaves a mark. What goes in with it does the rest, and what is left over keeps.',
      rule: o => 'Half the poison still in somebody when he dies goes into a jar. The next crowd gets all of it at once, shared out, up to ' + o.cap + '% of a life each.',
      mods: [['poisonChance', 'add', 45], ['poisonPower', 'more', 60], ['venomDamage', 'more', 20], ['physDamage', 'more', -20]],
      perLevel: [['poisonPower', 'inc', 1.2], ['venomDamage', 'inc', 1], ['maxHp', 'inc', 0.6]],
      unlock: { text: 'Be buried six times. By then he knows your measurements.', stat: 'burials', goal: 6 } },
    { id: 'resurrectionist', name: 'Resurrectionist', icon: 'moon', weapon: 'spade', ability: 'pillow', exhume: true, own: { marrow: 80, gold: 100 },
      desc: 'Sells them to the medical school, by the piece, and prefers one piece. They pay well for whole ones and sigh at the rest.',
      rule: o => 'Somebody is whole if whatever finished him was not a critical hit. Whole ones pay ' + o.marrow + '% more marrow and ' + (o.gold === 100 ? 'twice the gold' : o.gold + '% more gold') + '.',
      mods: [['attackDamage', 'more', 25], ['stunChance', 'add', 12], ['critChance', 'more', -70], ['goldGain', 'more', -15]],
      perLevel: [['shadowDamage', 'inc', 1.2], ['attackDamage', 'inc', 1], ['maxHp', 'inc', 0.6]],
      unlock: { text: 'Be dug up once, and watch how they do it.', counter: 'exhumations', goal: 1 } },
    { id: 'understudy', name: 'Understudy', icon: 'mask', weapon: 'sword', ability: 'playdead', exhume: true, own: { each: 8 },
      desc: 'Has your part down already, and everybody else’s. None of them well. Hopeless with one trick, and hard to follow with six.',
      rule: o => 'Each different ability you use in a fight adds ' + o.each + '% damage until it is over. The same line twice adds nothing.',
      mods: [['abilitySlots', 'add', 1], ['cooldownRate', 'inc', 20], ['manaRegen', 'inc', 25], ['allDamage', 'more', -20]],
      perLevel: [['cooldownRate', 'inc', 0.5], ['manaRegen', 'inc', 0.8], ['allDamage', 'inc', 0.8]],
      unlock: { text: 'Reach reputation 4. He reads your stone and moves his lips.', counter: 'reputation', goal: 4 } }
  ];
  for (const v of list) { v.rule = v.rule(v.own); V[v.id] = v; }

  /* the four abilities, and their second ways (js/data/forms.js: prices in tools/ways-test.js) */
  const teach = (id, a, form) => { const v = V[id]; A[a.id] = Object.assign(a, { learn: { text: 'Reach level ' + LEVEL + ' as ' + (/^[aeiou]/i.test(v.name) ? 'an ' : 'a ') + v.name.toLowerCase() + '.', stat: 'voc_' + id, goal: LEVEL } }, v.exhume ? { exhume: true } : {}); F[a.id] = form; };
  teach('pallbearer', { id: 'coffinlid', name: 'Coffin lid', icon: 'door', kind: 'strike', dtype: 'phys', base: 'weapon', power: 1.6, hits: 1, targets: 1, cd: 8, mana: 10, wardPct: 9, ailment: { id: 'stun', chance: 30 }, color: '#c08a58', when: 'always',
    desc: 'Hit somebody with the lid, then stay behind it. Some ward, and now and then a stun.' },
  { name: 'Corners first', line: 'It has four of them. Nobody expects the second.', set: { power: 3, wardPct: null } });
  teach('embalmer', { id: 'drainfill', name: 'Drain and fill', icon: 'vial', kind: 'bolt', dtype: 'venom', base: 'spell', power: 1.2, hits: 1, targets: 1, cd: 7, mana: 11, heal: 4, ailment: { id: 'poison', chance: 100, mult: 3.5 }, color: '#8fcf6a', when: 'always',
    desc: 'One thing out, another thing in. The first does you good. The second does them none.' },
  { name: 'Straight to filling', line: 'It saves time. It does not save anybody.', set: { heal: null, ailment: { id: 'poison', chance: 100, mult: 5 } } });
  teach('resurrectionist', { id: 'pillow', name: 'Pillow', icon: 'feather', kind: 'dot', dtype: 'shadow', base: 'weapon', power: 3, hits: 1, targets: 1, dur: 4, cd: 8, mana: 10, ailment: { id: 'stun', chance: 100 }, color: '#b9a8e0', when: 'always',
    desc: 'Four quiet seconds. It leaves no marks, and that is half the price.' },
  { name: 'Heavier pillow', line: 'It is the same pillow. There is a brick in it.', set: { kind: 'strike', power: 2.7, dur: null } });
  teach('understudy', { id: 'playdead', name: 'Play dead', icon: 'blind', kind: 'heal', dtype: 'shadow', base: 'spell', power: 0, hits: 1, targets: 1, cd: 16, mana: 12, heal: 14, buff: { dur: 4, mods: [['dodge', 'add', 30], ['damageTaken', 'more', -20]] }, color: '#b8c4d8', when: 'hurt',
    desc: 'Lie down among the others and hold your breath. You have had the practice.' },
  { name: 'Long death scene', line: 'The speech runs over. Nobody dares to clap.', set: { heal: 8, buff: { dur: 8, mods: [['dodge', 'add', 22], ['damageTaken', 'more', -14]] } } });
})(typeof window !== 'undefined' ? window : globalThis);
