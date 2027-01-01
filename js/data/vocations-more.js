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
      desc: 'More life and fewer stuns. Walks slower and dodges less.',
      rule: o => 'Each kill counts until the next floor, up to ' + o.most + '. Per kill: +' + o.hard + '% attack damage, -' + o.cover + '% damage taken, -' + o.slow + '% attack speed, -' + o.walk + '% walking speed.',
      mods: [['maxHp', 'more', 15], ['stunResist', 'add', 20], ['moveSpeed', 'more', -10], ['dodge', 'more', -25]],
      perLevel: [['attackDamage', 'more', 0.3], ['maxHp', 'more', 0.3], ['armour', 'more', 0.3]],
      unlock: { text: 'Be buried twice.', stat: 'burials', goal: 2 } },
    { id: 'embalmer', name: 'Embalmer', icon: 'flask', weapon: 'dagger', ability: 'drainfill', own: { keep: 50, cap: 30 },
      desc: 'Poisons often, and the poison is strong. Less physical damage.',
      rule: o => o.keep + '% of poison still on a dying enemy is given to the next fight’s enemies, up to ' + o.cap + '% of their life.',
      mods: [['poisonChance', 'add', 45], ['poisonPower', 'more', 60], ['venomDamage', 'more', 20], ['physDamage', 'more', -15]],
      perLevel: [['poisonPower', 'more', 0.6], ['venomDamage', 'more', 0.4], ['maxHp', 'more', 0.3]],
      unlock: { text: 'Be buried six times.', stat: 'burials', goal: 6 } },
    { id: 'resurrectionist', name: 'Resurrectionist', icon: 'moon', weapon: 'spade', ability: 'pillow', exhume: true, own: { marrow: 80, gold: 100 },
      desc: 'Earns a lot of marrow. Strong attacks, few critical hits.',
      rule: o => 'Kills without a critical hit pay +' + o.marrow + '% marrow and +' + o.gold + '% gold.',
      mods: [['attackDamage', 'more', 25], ['stunChance', 'add', 12], ['critChance', 'more', -70], ['goldGain', 'more', -15]],
      perLevel: [['shadowDamage', 'more', 0.5], ['attackDamage', 'more', 0.3], ['maxHp', 'more', 0.2]],
      unlock: { text: 'Be exhumed once.', counter: 'exhumations', goal: 1 } },
    { id: 'understudy', name: 'Understudy', icon: 'mask', weapon: 'sword', ability: 'playdead', exhume: true, own: { each: 8 },
      desc: 'One more ability slot and faster cooldowns. Each hit deals less damage.',
      rule: o => 'Each different ability used in a fight adds +' + o.each + '% damage.',
      mods: [['abilitySlots', 'add', 1], ['cooldownRate', 'more', 10], ['manaRegen', 'more', 15], ['allDamage', 'more', -20]],
      perLevel: [['cooldownRate', 'more', 0.3], ['manaRegen', 'more', 0.4], ['allDamage', 'more', 0.5]],
      unlock: { text: 'Reach reputation 4.', counter: 'reputation', goal: 4 } }
  ];
  for (const v of list) { v.rule = v.rule(v.own); V[v.id] = v; }

  /* the four abilities, and their second ways (js/data/forms.js: prices in tools/ways-test.js) */
  const teach = (id, a, form) => { const v = V[id]; A[a.id] = Object.assign(a, { learn: { text: 'Reach level ' + LEVEL + ' as ' + (/^[aeiou]/i.test(v.name) ? 'an ' : 'a ') + v.name.toLowerCase() + '.', stat: 'voc_' + id, goal: LEVEL } }, v.exhume ? { exhume: true } : {}); F[a.id] = form; };
  teach('pallbearer', { id: 'coffinlid', name: 'Coffin lid', icon: 'door', kind: 'strike', dtype: 'phys', base: 'weapon', power: 1.6, hits: 1, targets: 1, cd: 8, mana: 10, wardPct: 9, ailment: { id: 'stun', chance: 30 }, color: '#c08a58', when: 'always',
    desc: '' },
  { name: 'Corners first', set: { power: 3, wardPct: null } });
  teach('embalmer', { id: 'drainfill', name: 'Drain and fill', icon: 'vial', kind: 'bolt', dtype: 'venom', base: 'spell', power: 1.2, hits: 1, targets: 1, cd: 7, mana: 11, heal: 4, ailment: { id: 'poison', chance: 100, mult: 3.5 }, color: '#8fcf6a', when: 'always',
    desc: '' },
  { name: 'Straight to filling', set: { heal: null, ailment: { id: 'poison', chance: 100, mult: 5 } } });
  teach('resurrectionist', { id: 'pillow', name: 'Pillow', icon: 'feather', kind: 'dot', dtype: 'shadow', base: 'weapon', power: 3, hits: 1, targets: 1, dur: 4, cd: 8, mana: 10, ailment: { id: 'stun', chance: 100 }, color: '#b9a8e0', when: 'always',
    desc: '' },
  { name: 'Heavier pillow', set: { kind: 'strike', power: 2.7, dur: null } });
  teach('understudy', { id: 'playdead', name: 'Play dead', icon: 'blind', kind: 'heal', dtype: 'shadow', base: 'spell', power: 0, hits: 1, targets: 1, cd: 16, mana: 12, heal: 14, buff: { dur: 4, mods: [['dodge', 'add', 30], ['damageTaken', 'more', -20]] }, color: '#b8c4d8', when: 'hurt',
    desc: '' },
  { name: 'Long death scene', set: { heal: 8, buff: { dur: 8, mods: [['dodge', 'add', 22], ['damageTaken', 'more', -14]] } } });
})(typeof window !== 'undefined' ? window : globalThis);
