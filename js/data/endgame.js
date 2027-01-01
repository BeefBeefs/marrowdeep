/* The way down from floor 100 and what is at the bottom of it: the landings and who keeps them, the house rules of the deep floors,
   the things the keepers leave behind and the last fight. Words and numbers only: js/endgame.js does the work. Loads after js/data/exhume.js and js/items.js.

   landing: id, floor, who (enemy id), rep: reputation without which he does not let you past, hp: times a boss of that floor, bite: what one ordinary blow of his takes, as a share of the hero's life, least: seconds it takes at best to get through him, grace: seconds after which he loses patience, gift: unique item he leaves once a life,
            down: the sign when he is beaten, yes: his greeting, only with MD.cfg.quips (js/ui/hud.js), act: what he does (js/endgame.js, ACTS) */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA, G = D.endgame = {};
  G.bottom = 200; G.dress = 7; G.dressLvl = 150; G.self = 0.012; G.selfLeast = 2.5;          // the last floor, and how many worn pieces of relic grade or better, of what item level, its door wants to see. self: life of somebody you were, as a share of whoever knocked; selfLeast: seconds one of them takes at best

  G.landings = [
    { id: 'doorman', floor: 100, who: 'keeper_doorman', rep: 1, hp: 20, bite: 0.05, least: 14, grace: 45, gift: 'doormanshat', act: 'queue', place: 'The first landing', down: 'First bolt drawn',
      yes: 'You are on the list. He would like to see you argue with it.' },
    { id: 'tailor', floor: 120, who: 'keeper_tailor', rep: 2, hp: 100, bite: 0.04, least: 16, grace: 45, gift: 'lastsuit', act: 'unpick', place: 'The second landing', down: 'Second bolt drawn',
      yes: 'Arms out, please. This will take the rest of your life.' },
    { id: 'choir', floor: 140, who: 'keeper_choir', rep: 3, hp: 400, bite: 0.045, least: 18, grace: 50, gift: 'missingvoice', act: 'louder', place: 'The third landing', down: 'Third bolt drawn',
      yes: 'They only know the one, and it is about you.' },
    { id: 'surveyor', floor: 160, who: 'keeper_surveyor', rep: 5, hp: 500, bite: 0.05, least: 20, grace: 50, gift: 'plumbline', act: 'mark', place: 'The fourth landing', down: 'Fourth bolt drawn',
      yes: 'He has marked the spot where you will be lying. You are standing slightly to the left of it.' },
    { id: 'landlady', floor: 180, who: 'keeper_landlady', rep: 6, hp: 5000, bite: 0.04, least: 22, grace: 55, gift: 'sparekey', act: 'rent', place: 'The fifth landing', down: 'Fifth bolt drawn',
      yes: 'You have been coming and going for a hundred and eighty floors, and she has kept count.' },
    { id: 'bottom', floor: 200, who: 'the_knocker', rep: 9, last: true, hp: 3e7, bite: 0.045, least: 55, grace: 90, gift: null, act: 'knock', place: 'The bottom', down: 'The knocking stops',
      yes: 'It knocked first. You have come all this way to see about it.' }
  ];

  /* how it is down there. One a band of ten floors, drawn anew every life. hero: mods on you, foe: factors on everybody else, pay: % more marrow */
  G.rules = {
    lowceiling: { id: 'lowceiling', icon: 'wall', name: 'Low ceiling', desc: 'Your attack speed -15%, enemy attack speed -12%.', hero: [['attackSpeed', 'more', -15]], foe: { speed: 0.88 }, pay: 0 },
    thinair: { id: 'thinair', icon: 'feather', name: 'Thin air', desc: 'Your healing -30%, enemies have -15% health.', hero: [['healPower', 'more', -30]], foe: { hp: 0.85 }, pay: 5 },
    visitinghours: { id: 'visitinghours', icon: 'hourglass', name: 'Visiting hours', desc: '+30% elite chance, +25% marrow.', hero: [['eliteChance', 'add', 30]], foe: {}, pay: 25 },
    quiet: { id: 'quiet', icon: 'moon', name: 'Quiet please', desc: 'Ability cooldown 20% slower, attack damage +15%.', hero: [['cooldownRate', 'more', -20], ['attackDamage', 'more', 15]], foe: {}, pay: 5 },
    wages: { id: 'wages', icon: 'coins', name: 'Pay day', desc: 'Enemy damage +15%, +60% marrow.', hero: [], foe: { dmg: 1.15 }, pay: 60 },
    settling: { id: 'settling', icon: 'brick', name: 'Settling', desc: 'Enemy speed +12%, enemy life -12%.', hero: [], foe: { speed: 1.12, hp: 0.88 }, pay: 5 },
    goodcompany: { id: 'goodcompany', icon: 'ghost', name: 'Good company', desc: 'One more minion, +50% minion damage, enemy life +10%.', hero: [['minionDamage', 'more', 50], ['minionCount', 'add', 1]], foe: { hp: 1.1 }, pay: 10 },
    freshpaint: { id: 'freshpaint', icon: 'shield', name: 'Fresh paint', desc: 'Armor -20%, +20% penetration.', hero: [['armour', 'more', -20], ['penetration', 'add', 20]], foe: {}, pay: 10 }
  };

  /* ---------- the keepers. biome 'landing' keeps them out of every crowd ---------- */
  const keep = (id, name, tag, family, type, o, desc) => { D.enemies[id] = Object.assign({ id, name, tag, family, biome: 'landing', boss: true, keeper: true, hp: 1.3, dmg: 1.1, speed: 0.55, armour: 1.1, type, res: {}, weight: 0, pack: [1, 1], traits: [], desc }, o); };
  keep('keeper_doorman', 'The Doorman', '', 'construct', 'phys', { armour: 1.4, res: { storm: -20, frost: 30 } }, '');
  keep('keeper_tailor', 'The Tailor', '', 'heretic', 'phys', { speed: 0.75, dmg: 0.9, res: { fire: -25, shadow: 30 } }, '');
  keep('keeper_choir', 'The Choir', '', 'aberration', 'storm', { speed: 0.6, res: { storm: 40, venom: -20 } }, '');
  keep('keeper_surveyor', 'The Surveyor', '', 'construct', 'shadow', { speed: 0.45, dmg: 1.2, armour: 1.6, res: { shadow: 40, storm: -25 } }, '');
  keep('keeper_landlady', 'The Landlady', '', 'demon', 'venom', { speed: 0.6, res: { venom: 50, fire: 20, frost: -25 } }, '');
  keep('the_knocker', 'Whoever knocked', '', 'undead', 'shadow', { hp: 1.5, dmg: 1.1, speed: 0.55, armour: 1.2, last: true, res: { shadow: 30, frost: 20 } }, '');
  D.enemies.you_before = { id: 'you_before', name: 'Somebody you were', tag: '', family: 'undead', biome: 'landing', boss: false, keeper: true, hp: 1.4, dmg: 0.8, speed: 0.6, armour: 0.8, type: 'phys', res: { shadow: 20 }, weight: 0, pack: [1, 1], traits: [], desc: '' };

  /* ---------- what they leave. gift: never found any other way ---------- */
  const U = MD.Items.uniques, B = MD.Items.bases, left = (id, base, name, flavour, mods) => { U[id] = { id, base, slot: B[base].slot, minLvl: 1, name, flavour, mods, icon: B[base].icon, gift: true }; }, of = slot => Object.values(B).filter(b => b.slot === slot && b.weight > 0)[0].id;
  left('doormanshat', of('helm'), 'The doorman’s hat', 'People step aside for it. It has never once asked who is underneath.', [['maxHp', 'more', 40], ['bossDamage', 'inc', 60], ['damageTaken', 'more', -10]]);
  left('lastsuit', of('chest'), 'The last suit', 'No pockets, as is customary. He made an exception for one.', [['maxHp', 'more', 50], ['armour', 'inc', 60], ['goldGain', 'more', 50]]);
  left('missingvoice', of('amulet'), 'The missing voice', 'The twelfth part, in a small bottle. It was flat.', [['allDamage', 'more', 45], ['cooldownRate', 'inc', 30], ['spellEcho', 'add', 15]]);
  left('plumbline', of('belt'), 'The plumb line', 'Points down. It is very sure about it.', [['allDamage', 'more', 30], ['penetration', 'add', 30], ['critMulti', 'add', 80]]);
  left('sparekey', of('ring'), 'The spare key', 'You were told there was only the one. So was everybody.', [['allDamage', 'more', 35], ['maxHp', 'more', 35], ['marrowGain', 'more', 50]]);
})(typeof window !== 'undefined' ? window : globalThis);
