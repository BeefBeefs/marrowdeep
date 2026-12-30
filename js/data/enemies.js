/* The residents. Multipliers are relative to cfg.enemyHp / cfg.enemyDmg for the floor; boss multipliers stack on top.
   Order inside a biome is roughly order of nastiness. Negative resistance is a weakness.
   Rule of thumb for balance: hp * dmg * speed / 0.6 is about 1 for an ordinary enemy (fragile ones hit hard, slow ones soak). */
(function (root) {
  'use strict';
  const MD = root.MD, E = MD.DATA.enemies = {};
  const list = [
    /* ---------- 0 Potter's Field: slow, plain, educational ---------- */
    { id: 'bonerat', name: 'Bone rat', tag: 'gnawer of the unclaimed', family: 'beast', biome: 0, hp: 0.55, dmg: 0.6, speed: 1.0, armour: 0.3, type: 'phys', res: { fire: -15 }, weight: 1.4, pack: [1, 2], traits: ['swift'],
      desc: 'Eats what the worms leave. Has opinions about your ankles.' },
    { id: 'shambler', name: 'Shambler', tag: 'late for its own funeral', family: 'undead', biome: 0, hp: 1.15, dmg: 1.1, speed: 0.45, armour: 0.6, type: 'phys', res: { fire: -20, venom: 40 }, weight: 1.2, pack: [1, 2], traits: [],
      desc: 'Nobody told it to get up. Nobody has managed to tell it to stop.' },
    { id: 'gravebat', name: 'Grave bat', tag: 'tenant of the rafters', family: 'beast', biome: 0, hp: 0.5, dmg: 0.7, speed: 0.95, armour: 0.1, type: 'phys', res: { storm: -20 }, weight: 0.9, pack: [1, 3], traits: ['evasive'],
      desc: 'Hard to hit, and it knows. Mostly teeth and self-regard.' },
    { id: 'skeleton', name: 'Skeleton', tag: 'nothing left to lose', family: 'undead', biome: 0, hp: 0.9, dmg: 0.95, speed: 0.6, armour: 1.2, type: 'phys', res: { venom: 60, frost: 20 }, weight: 1.0, pack: [1, 2], traits: ['armoured'],
      desc: 'All the discipline of a soldier with none of the lunch breaks.' },
    { id: 'sexton', name: 'The Sexton', tag: 'your predecessor', family: 'undead', biome: 0, boss: true, hp: 1.0, dmg: 1.0, speed: 0.55, armour: 1.2, type: 'phys', res: { venom: 40, fire: -10 }, weight: 1, pack: [1, 1], traits: ['summoner'],
      desc: 'He had this job before you. He never handed in the shovel, and he wakes the staff when cross.' },

    /* ---------- 1 Root Cellar: venom, thorns, things that multiply ---------- */
    { id: 'thornling', name: 'Thornling', tag: 'bramble with a grudge', family: 'aberration', biome: 1, hp: 0.75, dmg: 0.75, speed: 0.8, armour: 0.7, type: 'phys', res: { fire: -30, venom: 30 }, weight: 1.3, pack: [2, 3], traits: ['thorned'],
      desc: 'Hitting it hurts. Not hitting it also hurts, but later.' },
    { id: 'mycelid', name: 'Mycelid', tag: 'more where that came from', family: 'aberration', biome: 1, hp: 1.1, dmg: 0.75, speed: 0.5, armour: 0.4, type: 'venom', res: { venom: 60, fire: -20 }, weight: 1.0, pack: [1, 2], traits: ['splitting'],
      desc: 'Cut it in half and you have solved nothing and started a family.' },
    { id: 'direboar', name: 'Dire boar', tag: 'the cellar’s last ham', family: 'beast', biome: 1, hp: 1.35, dmg: 1.2, speed: 0.55, armour: 1.0, type: 'phys', res: { frost: 15 }, weight: 0.9, pack: [1, 2], traits: ['enraging'],
      desc: 'Someone was meant to cure it. It got over the worst and stayed angry.' },
    { id: 'rootwitch', name: 'Root witch', tag: 'keeper of the wet herbs', family: 'heretic', biome: 1, hp: 0.85, dmg: 1.1, speed: 0.5, armour: 0.4, type: 'venom', res: { venom: 40, fire: -15 }, weight: 0.7, pack: [1, 2], traits: ['venomous', 'cursing'],
      desc: 'Her tea cures everything, on the grounds that nothing troubles the dead.' },
    { id: 'oldmother', name: 'Old Mother', tag: 'the root of it', family: 'aberration', biome: 1, boss: true, hp: 1.15, dmg: 0.95, speed: 0.5, armour: 0.9, type: 'venom', res: { venom: 60, fire: -20 }, weight: 1, pack: [1, 1], traits: ['venomous', 'summoner'],
      desc: 'The whole forest is one tree, and she is the bit that chews. She says you look thin, and calls the children to dinner.' },

    /* ---------- 2 Drowned Cisterns: cold, wet, draining ---------- */
    { id: 'eelkin', name: 'Eelkin', tag: 'quick in the shallows', family: 'beast', biome: 2, hp: 0.7, dmg: 0.8, speed: 0.95, armour: 0.3, type: 'storm', res: { storm: 60, frost: 10 }, weight: 1.2, pack: [2, 3], traits: ['swift', 'evasive'],
      desc: 'Bites first and carries a charge. The town’s lamps used to run on these.' },
    { id: 'drowned', name: 'Drowned man', tag: 'full to the brim', family: 'undead', biome: 2, hp: 1.35, dmg: 1.0, speed: 0.45, armour: 0.6, type: 'frost', res: { frost: 40, fire: 25, storm: -30 }, weight: 1.2, pack: [1, 3], traits: ['chilling'],
      desc: 'Still holding his breath. It has become a matter of pride.' },
    { id: 'bloattoad', name: 'Bloat toad', tag: 'please do not squeeze', family: 'beast', biome: 2, hp: 1.05, dmg: 1.05, speed: 0.45, armour: 0.5, type: 'venom', res: { venom: 50, storm: -15 }, weight: 0.9, pack: [1, 3], traits: ['exploding'],
      desc: 'Has been holding something in for years. You are about to be told.' },
    { id: 'siren', name: 'Cistern siren', tag: 'the reason for the drownings', family: 'aberration', biome: 2, hp: 0.9, dmg: 0.95, speed: 0.6, armour: 0.3, type: 'shadow', res: { frost: 30, storm: -20 }, weight: 0.7, pack: [1, 2], traits: ['draining', 'stunning'],
      desc: 'A lovely voice, terrible lyrics. Takes your breath away and keeps it.' },
    { id: 'leviathan', name: 'The Leviathan', tag: 'it came up the pipes', family: 'beast', biome: 2, boss: true, hp: 1.3, dmg: 1.1, speed: 0.45, armour: 1.1, type: 'frost', res: { frost: 50, storm: -25 }, weight: 1, pack: [1, 1], traits: ['chilling', 'enraging'],
      desc: 'Went in as somebody’s goldfish. The city stopped charging for water after that.' },

    /* ---------- 3 The Kilns: fire and heavy masonry ---------- */
    { id: 'cinderimp', name: 'Cinder imp', tag: 'a spark with ambitions', family: 'demon', biome: 3, hp: 0.6, dmg: 0.8, speed: 1.05, armour: 0.3, type: 'fire', res: { fire: 70, frost: -30 }, weight: 1.3, pack: [2, 4], traits: ['burning', 'swift'],
      desc: 'Sets fire to things to see what they do. So far they have all done the same thing.' },
    { id: 'claygolem', name: 'Clay golem', tag: 'unfinished business', family: 'construct', biome: 3, hp: 1.8, dmg: 1.3, speed: 0.35, armour: 1.8, type: 'phys', res: { fire: 40, storm: 30, venom: 70, frost: -15 }, weight: 0.9, pack: [1, 2], traits: ['armoured'],
      desc: 'Fired twice and never given a face. Takes it out on people with one.' },
    { id: 'bellowsman', name: 'Bellowsman', tag: 'mostly lungs', family: 'heretic', biome: 3, hp: 1.05, dmg: 0.95, speed: 0.6, armour: 0.7, type: 'fire', res: { fire: 50, frost: -15 }, weight: 0.9, pack: [1, 2], traits: ['burning', 'shielding'],
      desc: 'Breathes in for a week, then out all at once. Stand to one side.' },
    { id: 'furnace', name: 'Walking furnace', tag: 'always room for one more', family: 'construct', biome: 3, hp: 1.6, dmg: 1.05, speed: 0.45, armour: 1.4, type: 'fire', res: { fire: 75, venom: 60, frost: -25 }, weight: 0.7, pack: [1, 1], traits: ['burning', 'exploding'],
      desc: 'Somebody left the door open and it went looking for fuel.' },
    { id: 'kilnmaster', name: 'The Kilnmaster', tag: 'nothing wasted', family: 'demon', biome: 3, boss: true, hp: 1.2, dmg: 1.15, speed: 0.55, armour: 1.5, type: 'fire', res: { fire: 75, frost: -20 }, weight: 1, pack: [1, 1], traits: ['burning', 'summoner'],
      desc: 'Makes excellent bone china. You have been meaning to ask where he gets the bone.' },

    /* ---------- 4 Rimevault: frost, slows, evasion ---------- */
    { id: 'icewight', name: 'Ice wight', tag: 'kept fresh', family: 'undead', biome: 4, hp: 1.1, dmg: 1.05, speed: 0.55, armour: 1.0, type: 'frost', res: { frost: 70, fire: -30, venom: 40 }, weight: 1.2, pack: [2, 3], traits: ['chilling'],
      desc: 'Preserved at the moment of death, with the expression to match.' },
    { id: 'frostwolf', name: 'Frost wolf', tag: 'good dog, once', family: 'beast', biome: 4, hp: 0.8, dmg: 1.0, speed: 0.95, armour: 0.5, type: 'phys', res: { frost: 50, fire: -20 }, weight: 1.2, pack: [2, 4], traits: ['swift', 'evasive'],
      desc: 'Hunts in packs, sulks in private. Will not fetch.' },
    { id: 'glacier', name: 'Lesser glacier', tag: 'in no hurry at all', family: 'construct', biome: 4, hp: 2.2, dmg: 1.5, speed: 0.3, armour: 1.6, type: 'frost', res: { frost: 80, fire: -35, venom: 70, storm: 20 }, weight: 0.8, pack: [1, 1], traits: ['armoured', 'shielding'],
      desc: 'Moves a foot a year, except when it is about to hit you.' },
    { id: 'snowblind', name: 'Snowblind', tag: 'last seen in a blizzard', family: 'aberration', biome: 4, hp: 0.85, dmg: 1.2, speed: 0.6, armour: 0.4, type: 'frost', res: { frost: 60, shadow: 20, fire: -20 }, weight: 0.8, pack: [1, 3], traits: ['phasing', 'chilling'],
      desc: 'Only there when you look away. Sadly you need to look away to blink.' },
    { id: 'palequeen', name: 'The Pale Queen', tag: 'long may she stay there', family: 'undead', biome: 4, boss: true, hp: 1.2, dmg: 1.1, speed: 0.6, armour: 1.2, type: 'frost', res: { frost: 80, fire: -25 }, weight: 1, pack: [1, 1], traits: ['chilling', 'shielding'],
      desc: 'Froze her whole court so that nobody could leave the party. It has been a long party.' },

    /* ---------- 5 Gilded Reliquary: wards, curses, holy storm ---------- */
    { id: 'acolyte', name: 'Gilt acolyte', tag: 'paid by the prayer', family: 'heretic', biome: 5, hp: 0.85, dmg: 0.95, speed: 0.7, armour: 0.6, type: 'storm', res: { storm: 40, shadow: -20 }, weight: 1.2, pack: [2, 4], traits: ['cursing'],
      desc: 'Forgives your sins in advance, then helps you commit the last one.' },
    { id: 'gargoyle', name: 'Gargoyle', tag: 'off its perch', family: 'construct', biome: 5, hp: 1.6, dmg: 1.2, speed: 0.5, armour: 2.0, type: 'phys', res: { venom: 70, fire: 30, storm: -20 }, weight: 1.0, pack: [1, 2], traits: ['armoured', 'swift'],
      desc: 'Used to be a drain. Had a long time up there to think about it.' },
    { id: 'reliquary', name: 'Reliquary', tag: 'contains one saint, assorted', family: 'construct', biome: 5, hp: 1.45, dmg: 0.9, speed: 0.55, armour: 1.3, type: 'storm', res: { storm: 50, venom: 60, frost: -10 }, weight: 0.8, pack: [1, 2], traits: ['shielding', 'summoner'],
      desc: 'A gold box of holy fingers. All of them are pointing at you.' },
    { id: 'seraph', name: 'Tin seraph', tag: 'be somewhat afraid', family: 'heretic', biome: 5, hp: 1.0, dmg: 1.3, speed: 0.65, armour: 0.8, type: 'storm', res: { storm: 60, fire: 30, shadow: -30 }, weight: 0.7, pack: [1, 2], traits: ['phasing', 'stunning'],
      desc: 'Too many wings and none of them for flying. Speaks only in trumpet.' },
    { id: 'hierophant', name: 'The Hierophant', tag: 'infallible so far', family: 'heretic', biome: 5, boss: true, hp: 1.25, dmg: 1.2, speed: 0.6, armour: 1.3, type: 'storm', res: { storm: 60, shadow: -20 }, weight: 1, pack: [1, 1], traits: ['cursing', 'shielding'],
      desc: 'Sold so many places in heaven that he had to start a waiting list. You are on it.' },

    /* ---------- 6 Weeping Hollow: meat with intentions ---------- */
    { id: 'eyestalk', name: 'Eyestalk', tag: 'it has seen worse', family: 'aberration', biome: 6, hp: 0.8, dmg: 1.25, speed: 0.65, armour: 0.4, type: 'shadow', res: { shadow: 40, fire: -15 }, weight: 1.2, pack: [2, 4], traits: ['cursing'],
      desc: 'Stares until you feel judged, and then until you feel ill.' },
    { id: 'fleshhound', name: 'Flesh hound', tag: 'inside out, housebroken', family: 'demon', biome: 6, hp: 1.05, dmg: 1.1, speed: 0.9, armour: 0.6, type: 'phys', res: { venom: 20, frost: -20 }, weight: 1.2, pack: [2, 4], traits: ['draining', 'swift'],
      desc: 'Somebody made a dog from memory and got most of the teeth right.' },
    { id: 'maw', name: 'Maw', tag: 'a hole with needs', family: 'aberration', biome: 6, hp: 1.8, dmg: 1.4, speed: 0.4, armour: 0.7, type: 'phys', res: { venom: 40, fire: -20 }, weight: 0.8, pack: [1, 2], traits: ['draining', 'enraging'],
      desc: 'You thought it was the corridor. It hoped you would.' },
    { id: 'weaver', name: 'Sinew weaver', tag: 'waste not', family: 'aberration', biome: 6, hp: 1.1, dmg: 1.0, speed: 0.75, armour: 0.7, type: 'venom', res: { venom: 70, fire: -25 }, weight: 0.8, pack: [1, 3], traits: ['venomous', 'splitting'],
      desc: 'Knits. The wool is people. It is making you a very small jumper.' },
    { id: 'toothmother', name: 'The Tooth Mother', tag: 'she pays by the tooth', family: 'aberration', biome: 6, boss: true, hp: 1.35, dmg: 1.25, speed: 0.6, armour: 1.1, type: 'phys', res: { venom: 50, shadow: 30, fire: -20 }, weight: 1, pack: [1, 1], traits: ['draining', 'summoner'],
      desc: 'All those coins under all those pillows. This is what she was saving up for.' },

    /* ---------- 7 Black Court: everyone here outranks you ---------- */
    { id: 'hellknight', name: 'Hell knight', tag: 'sworn to somebody awful', family: 'demon', biome: 7, hp: 1.5, dmg: 1.35, speed: 0.55, armour: 2.0, type: 'fire', res: { fire: 60, shadow: 20, frost: -20 }, weight: 1.1, pack: [1, 3], traits: ['armoured', 'burning'],
      desc: 'Took an oath, a wound and a pension, in that order.' },
    { id: 'shade', name: 'Shade', tag: 'an absence with a knife', family: 'undead', biome: 7, hp: 0.8, dmg: 1.4, speed: 0.85, armour: 0.2, type: 'shadow', res: { shadow: 70, phys: 20, storm: -25 }, weight: 1.2, pack: [2, 4], traits: ['phasing', 'evasive'],
      desc: 'What is left of a person once the person has been used up.' },
    { id: 'courtier', name: 'Black courtier', tag: 'charmed, you’re sure', family: 'demon', biome: 7, hp: 1.1, dmg: 1.15, speed: 0.8, armour: 0.8, type: 'shadow', res: { shadow: 40, venom: 40 }, weight: 1.0, pack: [2, 3], traits: ['stunning', 'draining'],
      desc: 'Impeccable manners. Will apologise to you, at length, throughout.' },
    { id: 'voidpriest', name: 'Void priest', tag: 'preaches to nobody', family: 'heretic', biome: 7, hp: 1.05, dmg: 1.4, speed: 0.55, armour: 0.6, type: 'shadow', res: { shadow: 60, storm: -20 }, weight: 0.8, pack: [1, 2], traits: ['cursing', 'summoner'],
      desc: 'Worships nothing, devoutly. Nothing has started answering.' },
    { id: 'kingbelow', name: 'The King Below', tag: 'first of his name, last of everyone’s', family: 'demon', biome: 7, boss: true, hp: 1.5, dmg: 1.35, speed: 0.6, armour: 1.6, type: 'shadow', res: { shadow: 70, fire: 40, storm: -15 }, weight: 1, pack: [1, 1], traits: ['cursing', 'draining', 'enraging'],
      desc: 'He dug down to be nearer his subjects. You buried most of them, so in a sense you work for him.' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);
})(typeof window !== 'undefined' ? window : globalThis);
