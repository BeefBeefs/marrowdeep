/* Eight abilities nobody sells: they are learned by doing (learn: { text, counter | stat, goal }, js/meta.js: checkSlow) and then known for good. The first 28 are in js/data/abilities.js,
   the prices they are held against in tools/ways-test.js. What a plain definition cannot say has a field of its own, and js/abilities-more.js is the only one who knows what it does:
     volley   every helper strikes so many times at once                        bill   { each, most } blows he takes are written down and handed back: each worth this much of his own, at most so many
     arm      harder by this share of what his armour stops                     again  repeats the last harm he did so many times
     pit      { t, all } the ground opens: a stun of t seconds, for the largest of the others or for all of them         rush   percent of all that still bleeds, burns and festers, at once
     look     fields for the picture only (js/gfx/renderer.js draws it as if it were that one)
   Hours are guesses from what eight builds counted in their first six (tools/content-model.json), and from the exhumations of DESIGN.md. Loads after js/data/forms.js. */
(function (root) {
  'use strict';
  const MD = root.MD, A = MD.DATA.abilities, F = MD.Forms.list;
  const add = (a, way) => { A[a.id] = a; F[a.id] = way; };

  /* 1 h. What it does is written into it by whoever killed him last: MD.DATA.shown below. Until then these two blows hold */
  add({ id: 'asdemonstrated', name: 'As demonstrated', icon: 'mask', kind: 'strike', dtype: 'phys', base: 'weapon', power: 1.85, hits: 2, targets: 1, cd: 8, mana: 9, color: '#d8b98a', when: 'always',
    desc: 'Copies the last thing to kill you.', learn: { text: 'Die 15 times.', counter: 'deaths', goal: 15 } },
  { name: 'From memory', set: { power: 1.16, cd: 5, mana: 5.6 } });

  /* 3 h. For those who bring company, and one of them comes with it */
  add({ id: 'together', name: 'All together now', icon: 'skulls', kind: 'summon', dtype: 'shadow', base: 'spell', power: 0, hits: 1, targets: 1, cd: 12, mana: 13, count: 1, dur: 10, volley: 2, color: '#7fe0b0', when: 'always',
    desc: '', learn: { text: 'Kill several enemies with one attack 400 times.', counter: 'multikills', goal: 400 } },
  { name: 'Shift change', set: { count: 2, dur: 6.5, volley: 1 } });

  /* 6 h. For those who can take it: what he dodges is not on it */
  add({ id: 'bill', name: 'Itemized bill', icon: 'quill', kind: 'buff', dtype: 'phys', base: 'weapon', power: 0, hits: 1, targets: 1, cd: 14, mana: 10, bill: { each: 0.7, most: 10 }, buff: { dur: 6, mods: [['damageTaken', 'more', -20]] }, color: '#e6d2b0', when: 'always',
    desc: '', learn: { text: 'Lose 40,000% of your life in total.', counter: 'dmgTaken', goal: 40000 } },
  { name: 'Small claims', set: { cd: 8, mana: 6, bill: { each: 0.75, most: 6 }, buff: { dur: 3.5, mods: [['damageTaken', 'more', -15]] } } });

  /* 10 h */
  add({ id: 'deadweight', name: 'Dead weight', icon: 'hammer', kind: 'strike', dtype: 'phys', base: 'weapon', power: 2.6, hits: 1, targets: 1, cd: 8, mana: 10, arm: 1, look: { id: 'headsman' }, color: '#b9aba0', when: 'always',
    desc: '', learn: { text: 'Walk 70,000 steps.', counter: 'steps', goal: 70000 } },
  { name: 'Sit down', set: { power: 1.12, targets: 99 } });

  /* 13 h */
  add({ id: 'sameagain', name: 'Same again', icon: 'infinity', kind: 'strike', dtype: 'phys', base: 'weapon', power: 1.2, hits: 1, targets: 1, cd: 10, mana: 10, again: 1, color: '#f0e6d0', when: 'always',
    desc: '', learn: { text: 'Use abilities 12,000 times.', counter: 'casts', goal: 12000 } },
  { name: 'And again', set: { power: 0.5, again: 2, cd: 16, mana: 16 } });

  /* 19 h: the second time, eight hours after the first */
  add({ id: 'youfirst', name: 'You first', icon: 'shield', kind: 'summon', dtype: 'shadow', base: 'spell', power: 0, hits: 1, targets: 1, cd: 16, mana: 15, count: 1, dur: 12, buff: { dur: 12, mods: [['minionGuard', 'add', 40]] }, color: '#9fe0c0', when: 'always',
    desc: '', learn: { text: 'Be exhumed twice.', counter: 'exhumations', goal: 2 }, exhume: true },
  { name: 'Shoulder to shoulder', set: { count: 2, dur: 8, buff: { dur: 8, mods: [['minionGuard', 'add', 25]] } } });

  /* about 27 h */
  add({ id: 'opengrave', name: 'Open grave', icon: 'tombstone', kind: 'strike', dtype: 'phys', base: 'weapon', power: 2.2, hits: 1, targets: 1, cd: 10, mana: 12, pit: { t: 2.5 }, look: { id: 'shovelslam' }, color: '#c08a5a', when: 'always',
    desc: '', learn: { text: 'Walk into 8,000 traps.', counter: 'traps', goal: 8000 } },
  { name: 'Mass grave', set: { pit: { t: 1, all: 1 } } });

  /* somewhere between 40 and 60 h */
  add({ id: 'hurryalong', name: 'Hurry it along', icon: 'hourglass', kind: 'bolt', dtype: 'shadow', base: 'weapon', power: 2.4, hits: 1, targets: 1, cd: 8, mana: 11, rush: 30, look: { kind: 'dot' }, color: '#b06ad8', when: 'always',
    desc: '', learn: { text: 'Be buried 24 times.', counter: 'burials', goal: 24 } },
  { name: 'Closing time', set: { power: 1, targets: 99, rush: 12 } });

  /* ---------- what somebody can show him ----------
     how: the ways to be killed. Each is worth the same as the two plain blows above (3.7 of his own at the prices of tools/ways-test.js, tools/abil-test.js counts it).
     by element where the blow leaves something behind. js/abilities-more.js decides who struck how */
  MD.DATA.shown = {
    how: {
      plain: { set: { power: 1.85, hits: 2 } },
      heavy: { set: { power: 3.7, look: { id: 'headsman' } } },
      quick: { set: { power: 0.92, hits: 4 } },
      volley: { set: { power: 1.23, hits: 3 } },
      wide: { set: { power: 1.58, targets: 99, look: { id: 'whirl' } } },
      dazing: { set: { power: 3.1, ailment: { id: 'stun', chance: 55 }, look: { id: 'heavyblow' } } },
      unlucky: { set: { power: 2.9, ailment: { id: 'shock', chance: 100 } } },
      thirsty: { set: { power: 2.75, heal: 6 } },
      slow: { set: { kind: 'dot', power: 4.1, dur: 6 } }
    },
    /* what goes on after the blow, by kind of damage. None for shadow: that one is only large */
    left: {
      phys: { set: { power: 2.25, ailment: { id: 'bleed', chance: 100, mult: 1.2 } } },
      fire: { set: { power: 1.67, ailment: { id: 'burn', chance: 100, mult: 1.5 } } },
      frost: { set: { power: 2.7, ailment: { id: 'chill', chance: 100 } } },
      storm: { set: { power: 2.9, ailment: { id: 'shock', chance: 100 } } },
      venom: { set: { power: 1.95, ailment: { id: 'poison', chance: 100, mult: 2.5 } } }
    },
    color: { phys: '#d8b98a', fire: '#ff8a3c', frost: '#8ad0ff', storm: '#ffe85a', venom: '#9ae04a', shadow: '#a884ff' },
    small: 0.625      // from memory: so much of everything, and so much of the time
  };
})(typeof window !== 'undefined' ? window : globalThis);
