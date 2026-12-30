/* Marrowdeep tricks: what some of the late ones do besides hitting. Words and numbers only, js/tricks.js carries it out, js/gfx/late-art.js has the signs.
     name    what it is called on the plate and in the Bestiary
     says    the sentence under his plate the first times, after the name
     word    hangs over him when he does it. Under 16 characters
     first   one line at the bottom, once in a save
     fact    the line in the Bestiary
     why     for the tombstone: [how it helped him, what would have helped you]
     hp, dmg what he has less of for it, so that a crowd with him in it costs what it did before (tools/tricks-test.js measures that).
             The one who comes late has more: while he is not there he costs nothing
   A definition of an enemy with trick: 'id' knows it by nature. Any other ordinary one can turn out to be an old hand: OLD_HAND says where and how often.
   At the end the four who live in the deep places and were not there before. */
(function (root) {
  'use strict';
  const D = root.MD.DATA, T = D.tricks = {};
  const trick = (id, color, name, o) => { T[id] = Object.assign({ id, color, name, hp: 1, dmg: 1 }, o); };

  trick('swap', '#5ad0c8', 'After you', { hp: 0.96, dmg: 0.92,
    says: 'badly hurt, he changes places with somebody', word: 'After you', first: 'He remembered his manners and let somebody else go first.',
    fact: 'Changes places with a healthier friend when badly hurt', why: ['It kept letting somebody else go first.', 'Hitting them all at once gets round that.'] });
  trick('borrow', '#e8b84a', 'Light fingers', { hp: 0.88, dmg: 0.92,
    says: 'has one of your boons until he falls', word: 'Mine now', first: 'He has one of your boons. He will give it back when he is dead.',
    fact: 'Takes one of your boons for the length of the fight', why: ['It was holding one of your boons.', 'Put it down first and it gives that back.'] });
  trick('behind', '#b8ccda', 'Behind somebody', { hp: 0.95, dmg: 0.85,
    says: 'steps behind a friend, where you cannot reach', word: 'Not in', first: 'He is standing behind his friend. His friend has not been told.',
    fact: 'Steps behind a friend for a few seconds and cannot be hit there', why: ['It spent half the fight behind somebody.', 'Take the friend away and it has nowhere to stand.'] });
  trick('share', '#c43a5c', 'Shares everything', { hp: 0.97, dmg: 0.91,
    says: 'hands his wounds to a neighbour', word: 'Hold this', first: 'He has handed his wounds to the next one along. It was not discussed.',
    fact: 'Hands half the difference in wounds to a healthier neighbour', why: ['It handed its wounds round.', 'Hitting them all at once gets round that.'] });
  trick('copy', '#b48cff', 'Takes notes', { hp: 1, dmg: 0.76,
    says: 'does whatever you did last', word: 'Like this?', first: 'He is doing what you just did. He is not bad.',
    fact: 'Does what you did last, a moment later', why: ['It had been copying you.', 'A stun makes it lose its place.'] });
  trick('late', '#7fb0e0', 'Running late', { hp: 1.08, dmg: 1.32,
    says: 'comes in halfway through', word: 'Sorry I’m late', first: 'He is late. He had a grave to be in first.',
    fact: 'Comes to the fight late, and cannot be hit until then', why: ['It came in halfway through, quite fresh.', 'It hurries when its friends are gone.'] });
  trick('up', '#7fd04a', 'Up again', { hp: 0.73, dmg: 0.88,
    says: 'gets up once, if somebody is left to help', word: 'Up you get', first: 'Somebody has helped him up. You had just finished with him.',
    fact: 'Is helped to his feet once, if a friend is left to do it', why: ['You had put it down once already.', 'With nobody left to help, it stays down.'] });
  trick('hide', '#a27be8', 'Sleight of hand', { hp: 1, dmg: 0.9,
    says: 'hides one of your abilities', word: 'Which hand?', first: 'He has hidden one of your abilities. He says it is in the other hand.',
    fact: 'Hides one of your abilities for seven seconds at a time', why: ['It had hidden one of your abilities.', 'Put it down first and you get that back.'] });
  trick('count', '#ff8a3c', 'Counts to ten', { hp: 1, dmg: 0.78,
    says: 'when he gets to ten, it hurts', word: 'Ten', first: 'He got to ten. Now you know why he was counting.',
    fact: 'Counts to ten, then hits two and a half times as hard. A stun makes him start again', why: ['It got to ten.', 'A stun makes it start again from one.'] });
  trick('heir', '#d9c6a4', 'Next in line', { hp: 1, dmg: 0.85,
    says: 'when a friend falls, he inherits', word: 'Mine, I believe', first: 'He has inherited. The funeral was brief.',
    fact: 'When a friend falls, takes over a trait of his, or else his share of the anger', why: ['It had come into an inheritance.', 'Put it down before its friends.'] });

  D.trickRules = {
    OLD_HAND: { from: 60, first: 5, step: 0.2, most: 30 },      // percent of the crowds: 5 at floor 60, 13 at 100, 25 at 160, never more than 30
    SWAP: { below: 0.55, wait: 6, away: 0.9 },                  // under this share of his life, not again for so many seconds, out of reach for so many
    BEHIND: { first: 2, away: 3, wait: 6 },
    SHARE: { wait: 5, gap: 0.2 },                               // only when he is so much worse off than the neighbour
    COPY: { first: 1, wait: 4, after: 0.6, blow: 1.2 },
    LATE: { away: 3.2 },
    UP: { down: 1.6, hp: 0.3 },
    HIDE: { first: 1.5, away: 7, wait: 7 },
    COUNT: { beat: 0.5, blow: 2.5 },
    HEIR: { angry: 0.25, most: 2, traits: ['venomous', 'burning', 'chilling', 'stunning', 'cursing', 'thorned', 'evasive', 'draining'] },
    /* only what makes him stronger while it lasts can be borrowed: nothing that carries his life, his flasks, his helpers or his pay */
    LEND: ('attackDamage allDamage spellDamage physDamage fireDamage frostDamage stormDamage shadowDamage venomDamage attackSpeed critChance critMulti cleave penetration openerDamage comboDamage doubleStrike executeAt overkill killRage ' +
      'bossDamage eliteDamage bleedChance bleedPower burnChance burnPower poisonChance poisonPower chillChance chillPower shockChance shockPower stunChance statusDuration flatFire flatFrost flatStorm flatShadow desperateDamage lastStand ' +
      'cooldownRate manaCost spellPower spellEcho armour dodge block blockPower resAll stunResist damageTaken thorns thornsPct lifesteal regenPct healPower').split(' ')
  };

  /* ---------- one more for each of the four deep places ---------- */
  for (const e of [
    { id: 'undersides_neighbour', name: 'Downstairs neighbour', tag: 'knocks back', family: 'heretic', biome: 24, hp: 1.34, dmg: 1.5, speed: 0.7, armour: 0.8, type: 'phys', res: { shadow: 30, frost: 20, storm: -30 }, weight: 0.9, pack: [1, 2], traits: ['enraging'], trick: 'copy',
      desc: 'Has listened to your digging through his ceiling for years. He has the broom, and he has learned the rhythm.' },
    { id: 'waitinglist_kin', name: 'Next of kin', tag: 'has read ahead', family: 'heretic', biome: 25, hp: 1.38, dmg: 1.5, speed: 0.7, armour: 0.7, type: 'shadow', res: { shadow: 50, venom: 20, fire: -30 }, weight: 0.9, pack: [1, 3], traits: ['cursing'], trick: 'heir',
      desc: 'Came to look at the plot and to be seen being brave. Has brought a tape measure and a small van.' },
    { id: 'orchard_cousin', name: 'Grafted cousin', tag: 'half of him is by marriage', family: 'aberration', biome: 26, hp: 1.42, dmg: 1.2, speed: 0.75, armour: 0.8, type: 'venom', res: { venom: 50, frost: 20, fire: -35 }, weight: 0.9, pack: [1, 3], traits: ['draining'], trick: 'share',
      desc: 'They cut him in half and tied him to a better family. It took. Neither side writes to the other.' },
    { id: 'drain_watch', name: 'Dropped watch', tag: 'still counting', family: 'construct', biome: 27, hp: 1.34, dmg: 1.5, speed: 0.7, armour: 1.4, type: 'storm', res: { storm: 40, venom: 60, frost: -30 }, weight: 0.9, pack: [2, 3], traits: ['armoured'], trick: 'count',
      desc: 'Went down the sink with the ring and the good spoon. It has kept excellent time and it blames you for all of it.' }
  ]) {
    const boss = Object.values(D.enemies).find(q => q.biome === e.biome && q.boss); D.enemies[e.id] = e; if (boss) { delete D.enemies[boss.id]; D.enemies[boss.id] = boss; }      // the master of the place stays the last on his page of the Bestiary
  }
})(typeof window !== 'undefined' ? window : globalThis);
