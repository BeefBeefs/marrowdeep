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

  /* 1 h. What it does is written into it by whoever killed him last: MD.DATA.shown below. This is what he does before anybody has */
  add({ id: 'asdemonstrated', name: 'As demonstrated', icon: 'mask', kind: 'strike', dtype: 'phys', base: 'weapon', power: 1.85, hits: 2, targets: 1, cd: 8, mana: 9, color: '#d8b98a', when: 'always',
    desc: 'You do whatever killed you last. Nobody has shown you anything yet, so it is two plain blows.', learn: { text: 'Die 15 times, and pay attention.', counter: 'deaths', goal: 15 } },
  { name: 'From memory', line: 'Smaller and sooner. You were lying down for most of it.', set: { power: 1.16, cd: 5, mana: 5.6 } });

  /* 3 h. For those who bring company, and one of them comes with it */
  add({ id: 'together', name: 'All together now', icon: 'skulls', kind: 'summon', dtype: 'shadow', base: 'spell', power: 0, hits: 1, targets: 1, cd: 12, mana: 13, count: 1, dur: 10, volley: 2, color: '#7fe0b0', when: 'always',
    desc: 'One more climbs up to see what the shouting is about. Then all your dead strike at once, twice.', learn: { text: 'Kill several enemies with one blow 400 times.', counter: 'multikills', goal: 400 } },
  { name: 'Shift change', line: 'Two come up, and nobody has gone home yet.', set: { count: 2, dur: 6.5, volley: 1 } });

  /* 6 h. For those who can take it: what he dodges is not on it */
  add({ id: 'bill', name: 'Itemised bill', icon: 'quill', kind: 'buff', dtype: 'phys', base: 'weapon', power: 0, hits: 1, targets: 1, cd: 14, mana: 10, bill: { each: 0.7, most: 10 }, buff: { dur: 6, mods: [['damageTaken', 'more', -20]] }, color: '#e6d2b0', when: 'always',
    desc: 'You write down every blow you take or block. Then everybody still standing is handed the total.', learn: { text: 'Lose 40,000% of your life, in total. Start keeping a list.', counter: 'dmgTaken', goal: 40000 } },
  { name: 'Small claims', line: 'A short list, and you wait at the door for the money.', set: { cd: 8, mana: 6, bill: { each: 0.75, most: 6 }, buff: { dur: 3.5, mods: [['damageTaken', 'more', -15]] } } });

  /* 10 h */
  add({ id: 'deadweight', name: 'Dead weight', icon: 'hammer', kind: 'strike', dtype: 'phys', base: 'weapon', power: 2.6, hits: 1, targets: 1, cd: 8, mana: 10, arm: 1, look: { id: 'headsman' }, color: '#b9aba0', when: 'always',
    desc: 'You fall on one of them with everything you wear. The more your armour stops, the more there is to land.', learn: { text: 'Walk 70,000 steps in all of that.', counter: 'steps', goal: 70000 } },
  { name: 'Sit down', line: 'Everybody budges up, or does not.', set: { power: 1.12, targets: 99 } });

  /* 13 h */
  add({ id: 'sameagain', name: 'Same again', icon: 'infinity', kind: 'strike', dtype: 'phys', base: 'weapon', power: 1.2, hits: 1, targets: 1, cd: 10, mana: 10, again: 1, color: '#f0e6d0', when: 'always',
    desc: 'A knock, and then whatever you last hurt them with once more, for nothing. If there was nothing yet, it is a very good knock.', learn: { text: 'Use abilities 12,000 times. It was bound to become a habit.', counter: 'casts', goal: 12000 } },
  { name: 'And again', line: 'Twice more. It takes you longer to get round to it.', set: { power: 0.5, again: 2, cd: 16, mana: 16 } });

  /* 19 h: the second time, eight hours after the first */
  add({ id: 'youfirst', name: 'You first', icon: 'shield', kind: 'summon', dtype: 'shadow', base: 'spell', power: 0, hits: 1, targets: 1, cd: 16, mana: 15, count: 1, dur: 12, buff: { dur: 12, mods: [['minionGuard', 'add', 40]] }, color: '#9fe0c0', when: 'always',
    desc: 'One of the dead steps in front of you. He takes a good part of what was meant for you, and hits back.', learn: { text: 'Be exhumed twice. Somebody comes up with you.', counter: 'exhumations', goal: 2 }, exhume: true },
  { name: 'Shoulder to shoulder', line: 'Two of them. They are not sure which one is in front.', set: { count: 2, dur: 8, buff: { dur: 8, mods: [['minionGuard', 'add', 25]] } } });

  /* about 27 h */
  add({ id: 'opengrave', name: 'Open grave', icon: 'tombstone', kind: 'strike', dtype: 'phys', base: 'weapon', power: 2.2, hits: 1, targets: 1, cd: 10, mana: 12, pit: { t: 2.5 }, look: { id: 'shovelslam' }, color: '#c08a5a', when: 'always',
    desc: 'You hit one, and the ground gives under the largest of the others. If he is alone, it is his. He is a while climbing out.', learn: { text: 'Walk into 8,000 traps. By then you see how it is done.', counter: 'traps', goal: 8000 } },
  { name: 'Mass grave', line: 'Room for everybody. Not for long.', set: { pit: { t: 1, all: 1 } } });

  /* somewhere between 40 and 60 h */
  add({ id: 'hurryalong', name: 'Hurry it along', icon: 'hourglass', kind: 'bolt', dtype: 'shadow', base: 'weapon', power: 2.4, hits: 1, targets: 1, cd: 8, mana: 11, rush: 30, look: { kind: 'dot' }, color: '#b06ad8', when: 'always',
    desc: 'A blow, and a part of all that still bleeds, burns or festers in him arrives early. Then all of it comes as planned.', learn: { text: 'Be buried 24 times. After that you want to get on with it.', counter: 'burials', goal: 24 } },
  { name: 'Closing time', line: 'For all of them. Please finish your wounds.', set: { power: 1, targets: 99, rush: 12 } });

  /* ---------- what somebody can show him ----------
     how: the ways to be killed. Each is worth the same as the two plain blows above (3.7 of his own at the prices of tools/ways-test.js, tools/abil-test.js counts it).
     by element where the blow leaves something behind. A field set, and the words after the colon. js/abilities-more.js decides who struck how */
  MD.DATA.shown = {
    how: {
      plain: { set: { power: 1.85, hits: 2 }, say: 'two blows, one after the other. It did not take more.' },
      heavy: { set: { power: 3.7, look: { id: 'headsman' } }, say: 'one large blow, from above.' },
      quick: { set: { power: 0.92, hits: 4 }, say: 'four quick ones, before anybody has sat down.' },
      volley: { set: { power: 1.23, hits: 3 }, say: 'three in a row, without a pause.' },
      wide: { set: { power: 1.58, targets: 99, look: { id: 'whirl' } }, say: 'once round the room. Nobody is left out.' },
      dazing: { set: { power: 3.1, ailment: { id: 'stun', chance: 55 }, look: { id: 'heavyblow' } }, say: 'straight to the head. It rings for a while.' },
      unlucky: { set: { power: 2.9, ailment: { id: 'shock', chance: 100 } }, say: 'one blow, and bad luck to go with it.' },
      thirsty: { set: { power: 2.75, heal: 6 }, say: 'one bite. Some of it stays down.' },
      slow: { set: { kind: 'dot', power: 4.1, dur: 6 }, say: 'a little every second, until it is enough.' }
    },
    /* what goes on after the blow, by kind of damage. None for shadow: that one is only large */
    left: {
      phys: { set: { power: 2.25, ailment: { id: 'bleed', chance: 100, mult: 1.2 } }, say: 'one small cut. The rest comes out by itself.' },
      fire: { set: { power: 1.67, ailment: { id: 'burn', chance: 100, mult: 1.5 } }, say: 'one hot one. It goes on after you have left.' },
      frost: { set: { power: 2.7, ailment: { id: 'chill', chance: 100 } }, say: 'one cold one. They slow down, as you did.' },
      storm: { set: { power: 2.9, ailment: { id: 'shock', chance: 100 } }, say: 'one bright one. They stay a little live.' },
      venom: { set: { power: 1.95, ailment: { id: 'poison', chance: 100, mult: 2.5 } }, say: 'one small one. The rest comes later.' }
    },
    color: { phys: '#d8b98a', fire: '#ff8a3c', frost: '#8ad0ff', storm: '#ffe85a', venom: '#9ae04a', shadow: '#a884ff' },
    small: 0.625      // from memory: so much of everything, and so much of the time
  };
})(typeof window !== 'undefined' ? window : globalThis);
