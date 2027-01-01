/* Marrowdeep tricks: what some of the late ones do besides hitting. Words and numbers only, js/tricks.js carries it out, js/gfx/late-art.js has the signs.
     name    what it is called on the plate and in the Bestiary
     says    the sentence under his plate the first times, after the name
     word    hangs over him when he does it. Under 16 characters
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

  trick('swap', '#5ad0c8', 'Swaps places', { hp: 0.96, dmg: 0.92,
    says: 'with a healthier ally when badly hurt', word: 'Swapped',
    fact: 'Swaps places with a healthier ally when badly hurt', why: ['It swapped places with healthier allies.', 'Hit them all at once.'] });
  trick('borrow', '#e8b84a', 'Steals a boon', { hp: 0.88, dmg: 0.92,
    says: 'until it dies', word: 'Boon stolen',
    fact: 'Takes one of your boons for the fight', why: ['It held one of your boons.', 'Kill it first to get the boon back.'] });
  trick('behind', '#b8ccda', 'Hides', { hp: 0.95, dmg: 0.85,
    says: 'behind an ally, where you cannot hit it', word: 'Hidden',
    fact: 'Hides behind an ally for 3s and can’t be targeted', why: ['It hid behind its allies.', 'Kill its allies first.'] });
  trick('share', '#c43a5c', 'Shares wounds', { hp: 0.97, dmg: 0.91,
    says: 'with a healthier ally', word: 'Wounds shared',
    fact: 'Evens out its life with a healthier ally', why: ['It shared its wounds with an ally.', 'Hit them all at once.'] });
  trick('copy', '#b48cff', 'Copies you', { hp: 1, dmg: 0.76,
    says: 'repeats your last action', word: 'Copied',
    fact: 'Repeats your last action a moment later', why: ['It copied your actions.', 'A stun interrupts it.'] });
  trick('late', '#7fb0e0', 'Arrives late', { hp: 1.08, dmg: 1.32,
    says: 'cannot be hit until then', word: 'Arrived',
    fact: 'Joins the fight late', why: ['It joined the fight late.', 'It comes sooner when its allies are dead.'] });
  trick('up', '#7fd04a', 'Gets up again', { hp: 0.73, dmg: 0.88,
    says: 'once, if an ally is alive', word: 'Up again',
    fact: 'Gets up once with 30% life if an ally is alive', why: ['It got up again.', 'Kill its allies first.'] });
  trick('hide', '#a27be8', 'Locks an ability', { hp: 1, dmg: 0.9,
    says: 'for 7 seconds', word: 'Ability locked',
    fact: 'Locks one ability for 7s', why: ['It locked one of your abilities.', 'Kill it first to get the ability back.'] });
  trick('count', '#ff8a3c', 'Counts to 10', { hp: 1, dmg: 0.78,
    says: 'the next hit does 250% damage', word: 'Heavy hit',
    fact: 'After 5s hits for 250% damage', why: ['It counted to 10.', 'A stun resets the count.'] });
  trick('heir', '#d9c6a4', 'Inherits', { hp: 1, dmg: 0.85,
    says: 'a trait when an ally dies', word: 'Trait gained',
    fact: 'Gains a trait or damage when an ally dies', why: ['It gained power from dead allies.', 'Kill it before its allies.'] });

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
    { id: 'undersides_neighbour', name: 'Downstairs neighbor', tag: '', family: 'heretic', biome: 24, hp: 1.34, dmg: 1.5, speed: 0.7, armour: 0.8, type: 'phys', res: { shadow: 30, frost: 20, storm: -30 }, weight: 0.9, pack: [1, 2], traits: ['enraging'], trick: 'copy', desc: '' },
    { id: 'waitinglist_kin', name: 'Next of kin', tag: '', family: 'heretic', biome: 25, hp: 1.38, dmg: 1.5, speed: 0.7, armour: 0.7, type: 'shadow', res: { shadow: 50, venom: 20, fire: -30 }, weight: 0.9, pack: [1, 3], traits: ['cursing'], trick: 'heir', desc: '' },
    { id: 'orchard_cousin', name: 'Grafted cousin', tag: '', family: 'aberration', biome: 26, hp: 1.42, dmg: 1.2, speed: 0.75, armour: 0.8, type: 'venom', res: { venom: 50, frost: 20, fire: -35 }, weight: 0.9, pack: [1, 3], traits: ['draining'], trick: 'share', desc: '' },
    { id: 'drain_watch', name: 'Dropped watch', tag: '', family: 'construct', biome: 27, hp: 1.34, dmg: 1.5, speed: 0.7, armour: 1.4, type: 'storm', res: { storm: 40, venom: 60, frost: -30 }, weight: 0.9, pack: [2, 3], traits: ['armoured'], trick: 'count', desc: '' }
  ]) {
    const boss = Object.values(D.enemies).find(q => q.biome === e.biome && q.boss); D.enemies[e.id] = e; if (boss) { delete D.enemies[boss.id]; D.enemies[boss.id] = boss; }      // the master of the place stays the last on his page of the Bestiary
  }
})(typeof window !== 'undefined' ? window : globalThis);
