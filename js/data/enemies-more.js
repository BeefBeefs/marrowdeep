/* More residents: four or so per biome and a second boss for each of the first eight. Same shape and same rule of thumb as
   enemies.js (hp * dmg * speed / 0.6 is about 1 for an ordinary enemy). Loads right after it.
   Seven traits here are new: rallying, mending, guarding, thieving, snuffing, avenging, ramping. tools/monsters-patch.js holds the
   sim code for them; until that is in, they do nothing and the enemy's other trait carries it. */
(function (root) {
  'use strict';
  const MD = root.MD, E = MD.DATA.enemies = MD.DATA.enemies || {};
  const list = [
    /* ---------- 0 Potter's Field: still slow, still plain ---------- */
    { id: 'gravecrow', name: 'Mourning crow', tag: 'dressed for it', family: 'beast', biome: 0, hp: 0.55, dmg: 0.8, speed: 0.95, armour: 0.1, type: 'phys', res: { frost: -15 }, weight: 1.1, pack: [1, 2], traits: [],
      desc: 'Attends every funeral. Leaves with a little something each time.' },
    { id: 'coffincrab', name: 'Coffin crab', tag: 'upwardly mobile', family: 'beast', biome: 0, hp: 1.1, dmg: 0.9, speed: 0.5, armour: 0.9, type: 'phys', res: { frost: 15, storm: -20 }, weight: 0.8, pack: [1, 1], traits: ['armoured'],
      desc: 'Moved in when the last tenant went soft. Carries the house, and the last tenant.' },
    { id: 'corpselight', name: 'Corpse candle', tag: 'burning at one end', family: 'undead', biome: 0, hp: 0.7, dmg: 0.9, speed: 0.6, armour: 0.2, type: 'fire', res: { fire: 50, frost: -30, venom: 40 }, weight: 0.8, pack: [1, 2], traits: ['burning'],
      desc: 'Lit to guide the dead home. It has guided several living there as well.' },
    { id: 'mourner', name: 'Professional mourner', tag: 'paid by the tear', family: 'heretic', biome: 0, hp: 1.05, dmg: 1.0, speed: 0.5, armour: 0.3, type: 'phys', res: { shadow: 15, fire: -15 }, weight: 0.7, pack: [1, 2], traits: ['cursing'],
      desc: 'Weeps beautifully. Will start on you early, as a courtesy.' },
    { id: 'hearse', name: 'The Hearse', tag: 'it comes to you now', family: 'construct', biome: 0, boss: true, hp: 1.05, dmg: 1.1, speed: 0.45, armour: 1.1, type: 'phys', res: { venom: 60, fire: -20 }, weight: 1, pack: [1, 1], traits: ['enraging'],
      desc: 'Lost its driver, its horses and its patience, in that order. There is room for one more.' },

    /* ---------- 1 Root Cellar: preserves, vegetables, a landlord ---------- */
    { id: 'preserve', name: 'Bad preserve', tag: 'best before the flood', family: 'aberration', biome: 1, hp: 0.55, dmg: 1.05, speed: 0.6, armour: 0.3, type: 'venom', res: { venom: 60, frost: -25 }, weight: 1.0, pack: [2, 3], traits: ['exploding'],
      desc: 'The label says plum. The label was an optimist. Do not shake.' },
    { id: 'blindmole', name: 'Blind mole', tag: 'going by smell', family: 'beast', biome: 1, hp: 0.8, dmg: 1.2, speed: 0.55, armour: 0.5, type: 'phys', res: { shadow: 30, storm: -20 }, weight: 0.9, pack: [1, 2], traits: ['phasing'],
      desc: 'Goes under, comes up somewhere else, and is always sorry it missed.' },
    { id: 'turnipknight', name: 'Turnip knight', tag: 'root and branch', family: 'aberration', biome: 1, hp: 1.6, dmg: 0.95, speed: 0.4, armour: 1.4, type: 'phys', res: { venom: 30, fire: -25 }, weight: 0.8, pack: [1, 2], traits: ['armoured', 'guarding'],
      desc: 'Swore to defend the larder. Nobody has ever wanted a turnip enough to test him, until you.' },
    { id: 'larderpede', name: 'Larder centipede', tag: 'a leg up on everyone', family: 'beast', biome: 1, hp: 0.5, dmg: 0.6, speed: 1.05, armour: 0.4, type: 'venom', res: { venom: 50, frost: -20 }, weight: 1.1, pack: [2, 4], traits: ['venomous', 'swift'],
      desc: 'Wears a great many shoes, all odd, all previously occupied.' },
    { id: 'cellarman', name: 'The Cellarman', tag: 'on the house, forever', family: 'heretic', biome: 1, boss: true, hp: 1.2, dmg: 1.05, speed: 0.5, armour: 0.9, type: 'phys', res: { venom: 40, fire: -25 }, weight: 1, pack: [1, 1], traits: ['draining', 'stunning'],
      desc: 'Has been sampling the stock since the stock was people. Remembers every vintage by name.' },

    /* ---------- 2 Drowned Cisterns: the wet, and those who dress for it ---------- */
    { id: 'brassdiver', name: 'Brass diver', tag: 'still on the clock', family: 'construct', biome: 2, hp: 1.6, dmg: 1.35, speed: 0.4, armour: 1.6, type: 'phys', res: { frost: 30, venom: 50, storm: -35 }, weight: 0.8, pack: [1, 2], traits: ['armoured'],
      desc: 'Sent down to mend a leak. Paid by the hour. Has never once come up.' },
    { id: 'angler', name: 'Lantern angler', tag: 'walk towards the light', family: 'beast', biome: 2, hp: 0.65, dmg: 1.7, speed: 0.55, armour: 0.3, type: 'phys', res: { frost: 30, storm: -20 }, weight: 0.9, pack: [1, 2], traits: ['stunning'],
      desc: 'A small, kind light at the end of a long, dark mouth.' },
    { id: 'belljelly', name: 'Bell jelly', tag: 'tolls for thee', family: 'aberration', biome: 2, hp: 0.75, dmg: 0.9, speed: 0.7, armour: 0.1, type: 'storm', res: { storm: 60, phys: 10, fire: -25 }, weight: 1.0, pack: [2, 4], traits: ['thorned'],
      desc: 'Rings when struck. So will you.' },
    { id: 'leechdoctor', name: 'Leech doctor', tag: 'your first visit is free', family: 'heretic', biome: 2, hp: 0.95, dmg: 1.1, speed: 0.5, armour: 0.4, type: 'venom', res: { venom: 50, fire: -20 }, weight: 0.7, pack: [1, 2], traits: ['cursing', 'mending'],
      desc: 'Believes you have too much blood. By the end of the consultation, this is no longer so.' },
    { id: 'admiral', name: 'The Admiral', tag: 'went down with all of them', family: 'undead', biome: 2, boss: true, hp: 1.2, dmg: 1.1, speed: 0.5, armour: 1.2, type: 'phys', res: { frost: 40, venom: 40, storm: -25 }, weight: 1, pack: [1, 1], traits: ['summoner', 'stunning'],
      desc: 'Lost nine ships in a cistern, which takes application. Still giving orders, and still being obeyed.' },

    /* ---------- 3 The Kilns: crockery, glass and the help ---------- */
    { id: 'teapot', name: 'Good teapot', tag: 'only for guests', family: 'construct', biome: 3, hp: 0.6, dmg: 0.95, speed: 0.8, armour: 0.6, type: 'fire', res: { fire: 60, venom: 50, frost: -35 }, weight: 1.1, pack: [2, 3], traits: ['exploding'],
      desc: 'Never used, on account of being too nice. Has had two hundred years to stew.' },
    { id: 'salamander', name: 'Kiln salamander', tag: 'at home in the range', family: 'beast', biome: 3, hp: 0.85, dmg: 1.0, speed: 0.85, armour: 0.5, type: 'fire', res: { fire: 80, frost: -35 }, weight: 1.0, pack: [1, 3], traits: ['burning', 'evasive'],
      desc: 'The potters thought it was good luck. It was, for the salamander.' },
    { id: 'stoker', name: 'Stoker', tag: 'one more shovelful', family: 'undead', biome: 3, hp: 1.45, dmg: 1.35, speed: 0.45, armour: 0.8, type: 'phys', res: { fire: 40, venom: 40, frost: -20 }, weight: 0.9, pack: [1, 2], traits: ['enraging'],
      desc: 'Worked himself to death and did not notice. The fire always needs something. You are something.' },
    { id: 'glasswidow', name: 'Glass widow', tag: 'handle with care', family: 'construct', biome: 3, hp: 0.6, dmg: 1.5, speed: 0.65, armour: 0.2, type: 'phys', res: { fire: 40, venom: 70, storm: 20, frost: -40 }, weight: 0.8, pack: [1, 2], traits: ['thorned'],
      desc: 'Blown by her husband, who was very proud, and later very cut up.' },
    { id: 'pilotlight', name: 'The Pilot Light', tag: 'never once went out', family: 'beast', biome: 3, boss: true, hp: 1.25, dmg: 1.1, speed: 0.6, armour: 1.2, type: 'fire', res: { fire: 80, frost: -30 }, weight: 1, pack: [1, 1], traits: ['burning', 'enraging'],
      desc: 'Every kiln down here was lit from this dragon. It was told the job was temporary.' },

    /* ---------- 4 Rimevault: the household, preserved ---------- */
    { id: 'lastwaltz', name: 'The last waltz', tag: 'one, two, three, you', family: 'undead', biome: 4, hp: 1.15, dmg: 1.0, speed: 0.75, armour: 0.5, type: 'phys', res: { frost: 50, venom: 40, fire: -30 }, weight: 0.9, pack: [1, 2], traits: ['swift', 'ramping'],
      desc: 'The band stopped four centuries ago. Neither of them wants to be the first to say so.' },
    { id: 'mammoth', name: 'Small mammoth', tag: 'never forgot', family: 'beast', biome: 4, hp: 2.0, dmg: 1.8, speed: 0.35, armour: 1.0, type: 'phys', res: { frost: 60, fire: -30 }, weight: 0.8, pack: [1, 1], traits: ['enraging'],
      desc: 'Small, for a mammoth. This is less of a comfort than it sounds.' },
    { id: 'underbutler', name: 'Under-butler', tag: 'dinner is you', family: 'beast', biome: 4, hp: 0.6, dmg: 0.95, speed: 0.8, armour: 0.4, type: 'phys', res: { frost: 60, fire: -20, storm: -10 }, weight: 1.1, pack: [3, 4], traits: ['swift', 'avenging'],
      desc: 'The Queen thought penguins would be amusing. They found her guests more so, and they close ranks when one is let go.' },
    { id: 'chandelier', name: 'Fallen chandelier', tag: 'came down during the soup', family: 'construct', biome: 4, hp: 1.05, dmg: 1.35, speed: 0.55, armour: 0.9, type: 'shadow', res: { frost: 50, venom: 70, storm: -25 }, weight: 0.8, pack: [1, 2], traits: ['thorned', 'snuffing'],
      desc: 'Killed eleven at dinner and learned to walk so as to finish the table. Its light puts yours out.' },
    { id: 'huntsman', name: 'The Royal Huntsman', tag: 'you are in season', family: 'undead', biome: 4, boss: true, hp: 1.15, dmg: 1.15, speed: 0.65, armour: 1.0, type: 'phys', res: { frost: 60, venom: 40, fire: -25 }, weight: 1, pack: [1, 1], traits: ['swift', 'summoner'],
      desc: 'Wears the best head he ever took. He is considering a change.' },

    /* ---------- 5 Gilded Reliquary: things that were blessed once and got ideas ---------- */
    { id: 'hymnal', name: 'Biting hymnal', tag: 'number 666, all stand', family: 'construct', biome: 5, hp: 0.6, dmg: 1.1, speed: 0.95, armour: 0.3, type: 'phys', res: { storm: 30, venom: 60, fire: -35 }, weight: 1.1, pack: [2, 4], traits: ['evasive'],
      desc: 'All the old tunes, and most of a choirboy.' },
    { id: 'penitent', name: 'Overdue penitent', tag: 'very nearly sorry', family: 'heretic', biome: 5, hp: 1.35, dmg: 1.25, speed: 0.55, armour: 0.7, type: 'phys', res: { shadow: 20, storm: -15 }, weight: 0.9, pack: [1, 2], traits: ['enraging', 'thorned'],
      desc: 'Sentenced to stand there until he was sorry. He got sorry some time ago, and then went past it.' },
    { id: 'pipeorgan', name: 'Loose organ', tag: 'not that sort', family: 'construct', biome: 5, hp: 1.9, dmg: 1.35, speed: 0.4, armour: 1.5, type: 'storm', res: { storm: 50, venom: 70, frost: -20 }, weight: 0.7, pack: [1, 2], traits: ['stunning', 'rallying'],
      desc: 'Plays one note. You will feel it in your fillings. The rest of the congregation find it stirring.' },
    { id: 'cherub', name: 'Plaster cherub', tag: 'love hurts, he checks', family: 'construct', biome: 5, hp: 0.6, dmg: 1.5, speed: 0.75, armour: 0.3, type: 'phys', res: { storm: 30, venom: 50, frost: -20 }, weight: 1.0, pack: [1, 3], traits: ['swift', 'cursing'],
      desc: 'Fell off the ceiling and landed on the devout. Developed a taste for it.' },
    { id: 'saintseveral', name: 'Saint Several', tag: 'patron of spare parts', family: 'heretic', biome: 5, boss: true, hp: 1.3, dmg: 1.15, speed: 0.65, armour: 1.1, type: 'storm', res: { storm: 50, fire: 20, shadow: -25 }, weight: 1, pack: [1, 1], traits: ['draining', 'thorned'],
      desc: 'Eleven saints left relics here. Between them there was enough for one. It has taken a vow of something.' },

    /* ---------- 6 Weeping Hollow: you are inside, and it has noticed ---------- */
    { id: 'loosenerve', name: 'Loose nerve', tag: 'thinks therefore it bites', family: 'aberration', biome: 6, hp: 0.8, dmg: 1.25, speed: 0.75, armour: 0.2, type: 'storm', res: { storm: 70, phys: -15 }, weight: 1.0, pack: [1, 3], traits: ['stunning', 'phasing'],
      desc: 'Whatever this place thinks with, a piece of it has got out. It is thinking about you.' },
    { id: 'gallbag', name: 'Gall bag', tag: 'willing to share', family: 'aberration', biome: 6, hp: 1.7, dmg: 1.25, speed: 0.4, armour: 0.4, type: 'venom', res: { venom: 80, frost: -25 }, weight: 0.9, pack: [1, 2], traits: ['venomous', 'exploding'],
      desc: 'Full. Has been full for some time. Tie your boots and stand well back.' },
    { id: 'antibody', name: 'Antibody', tag: 'you are the infection', family: 'construct', biome: 6, hp: 0.95, dmg: 1.05, speed: 0.75, armour: 1.0, type: 'phys', res: { venom: 60, shadow: 20, fire: -20 }, weight: 1.1, pack: [2, 4], traits: ['shielding', 'avenging'],
      desc: 'Carries your picture. It is not a good likeness, but it is a very good spear.' },
    { id: 'surgeon', name: 'House surgeon', tag: 'the house is the patient', family: 'heretic', biome: 6, hp: 0.85, dmg: 1.4, speed: 0.8, armour: 0.5, type: 'phys', res: { venom: 40, storm: -20 }, weight: 0.7, pack: [1, 2], traits: ['swift', 'mending'],
      desc: 'Came down to operate and grew extra hands for it. Stitches up the others between cuts.' },
    { id: 'secondheart', name: 'The Second Heart', tag: 'beats everything', family: 'aberration', biome: 6, boss: true, hp: 1.45, dmg: 1.25, speed: 0.6, armour: 1.0, type: 'phys', res: { venom: 40, storm: -25 }, weight: 1, pack: [1, 1], traits: ['enraging', 'shielding'],
      desc: 'The first one is upstairs, asking after you. This one skips a beat for nobody.' },

    /* ---------- 7 The Black Court: staff, guests and the succession ---------- */
    { id: 'jester', name: 'Court jester', tag: 'stop him if you have heard it', family: 'demon', biome: 7, hp: 0.95, dmg: 1.55, speed: 0.85, armour: 0.5, type: 'shadow', res: { shadow: 40, fire: 20, frost: -20 }, weight: 0.9, pack: [1, 3], traits: ['evasive', 'cursing'],
      desc: 'May stop when somebody laughs. The King has not laughed. The head on the stick has.' },
    { id: 'axeman', name: 'Royal headsman', tag: 'a steady job', family: 'demon', biome: 7, hp: 1.8, dmg: 2.6, speed: 0.35, armour: 1.2, type: 'phys', res: { fire: 30, shadow: 20, venom: -20 }, weight: 0.8, pack: [1, 2], traits: ['stunning', 'enraging'],
      desc: 'Indoor work, and somebody new every day. Keeps a tally where he can see it, when he breathes in.' },
    { id: 'pawn', name: 'Pawn', tag: 'expendable, and proud', family: 'construct', biome: 7, hp: 0.65, dmg: 1.1, speed: 0.75, armour: 0.9, type: 'phys', res: { venom: 70, shadow: 20, storm: -20 }, weight: 1.1, pack: [3, 5], traits: ['armoured', 'avenging'],
      desc: 'Can only go forwards. Has been told something wonderful happens on the other side of you.' },
    { id: 'taxman', name: 'Tax collector', tag: 'there is also the other one', family: 'demon', biome: 7, hp: 1.15, dmg: 1.5, speed: 0.7, armour: 0.7, type: 'fire', res: { fire: 60, shadow: 30, storm: -20 }, weight: 0.7, pack: [1, 3], traits: ['draining', 'thieving'],
      desc: 'You were told only two things were certain. He takes his share as you go. Kill him for a full refund.' },
    { id: 'heir', name: 'The Heir Apparent', tag: 'has been patient', family: 'demon', biome: 7, boss: true, hp: 1.6, dmg: 1.4, speed: 0.55, armour: 1.3, type: 'fire', res: { fire: 60, shadow: 40, frost: -20 }, weight: 1, pack: [1, 1], traits: ['enraging', 'stunning', 'summoner'],
      desc: 'Next in line since the line was drawn. The King will not die, so it is teething on whoever comes.' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);
})(typeof window !== 'undefined' ? window : globalThis);
