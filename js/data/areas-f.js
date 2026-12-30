/* Two of the deep places, below floor 100: 26 The Bone Orchard (from floor 111 on) and 27 The Drain (from 121 on).
   `deep` names the bands of ten floors they may lie in (js/endgame.js picks), so there is no `band`. The place, the five who live there and the four
   who are met there; words as in js/data/encounters.js. Art: js/gfx/areas-f.js (walls, furniture, meetings) and js/gfx/areas-f-sprites.js. */
(function (root) {
  'use strict';
  const MD = root.MD; if (!MD.DATA.biomes && typeof require === 'function') { require('./biomes.js'); require('./enemies.js'); }
  const B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {}, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[26] = { id: 'orchard', deep: [11, 12, 13, 14, 16, 17, 19], name: 'The Bone Orchard', desc: 'Somebody planted the bones in rows, and they took. The blossom is lovely. Do not ask what comes to it.',
    wall: '#c65a3c', floor: '#33262e', ceil: '#7a3058', trim: '#a88a84', fog: '#6c382e', torch: '#ffd0a4', ambient: 0.36,
    propset: ['bonetree', 'fruitcrate', 'toothhive', 'windlamp', 'bonebarrow'], solid: ['bonetree', 'fruitcrate', 'toothhive', 'windlamp', 'bonebarrow'],
    music: { root: 41, scale: [0, 2, 4, 7, 9, 11], tempo: 66, mood: 'golden, and wrong' },
    layouts: { hall: 2.4, gallery: 2.2, rooms: 1.6, loop: 1.6, hub: 1.4, maze: 1.2, cells: 0.3, cavern: 0, lair: 0.6, twin: 1 }, arenas: { den: 2, rotunda: 2, plain: 1 }, air: { c: '#ffc4cc', n: 46, s: 0.012, vy: -0.09, wob: 0.34, glow: 0.9 } };
  B[27] = { id: 'drain', deep: [12, 13, 15, 16, 17, 18, 19], name: 'The Drain', desc: 'Where everything you ever dropped was going. It is still going, slowly, and always to the left.',
    wall: '#2c3438', floor: '#262e34', ceil: '#1c2226', trim: '#3f7c6c', fog: '#04090d', torch: '#62e8ff', ambient: 0.26,
    propset: ['sunkpiano', 'brollies', 'bigtap', 'glowdrain', 'ringheap'], solid: ['sunkpiano', 'brollies', 'bigtap', 'glowdrain', 'ringheap'],
    music: { root: 33, scale: [0, 1, 3, 5, 7, 8, 11], tempo: 58, mood: 'going round' },
    layouts: { spiral: 3, loop: 2.6, hub: 1.6, maze: 1.4, twin: 1, cells: 0.8, rooms: 0.8, cavern: 0.2, hall: 0.6, lair: 0.6 }, arenas: { rotunda: 4, cross: 1 }, air: { c: '#7af0ff', n: 34, s: 0.009, vy: 0.12, wob: 0.08, glow: 1.4 } };

  /* ---------- the locals. hp * dmg * speed is about that of the hotel's guests: both live in the last band the game was tuned for ---------- */
  const list = [
    /* 26 The Bone Orchard: ripe, patient, well looked after */
    { id: 'orchard_windfall', name: 'Windfall', tag: 'dropped, rolled, bears a grudge', family: 'aberration', biome: 26, hp: 1.21, dmg: 1.15, speed: 0.9, armour: 0.5, type: 'phys', res: { venom: 40, frost: 20, fire: -30 }, weight: 1.2, pack: [2, 3], traits: ['swift'],
      desc: 'Fell when it was ripe and has been rolling downhill ever since. Bruises easily. So do you.' },
    { id: 'orchard_wasp', name: 'Wisdom wasp', tag: 'comes in late, at the back', family: 'beast', biome: 26, hp: 1.2, dmg: 1.2, speed: 1.0, armour: 0.7, type: 'venom', res: { venom: 60, storm: -30 }, weight: 1.1, pack: [2, 4], traits: ['venomous'], trick: 'late',
      desc: 'There are usually four of them. They turn up late, they hurt, and nobody has ever been glad of one.' },
    { id: 'orchard_ladder', name: 'Walking ladder', tag: 'coming to you', family: 'construct', biome: 26, hp: 1.98, dmg: 1.54, speed: 0.55, armour: 1.4, type: 'phys', res: { venom: 70, fire: -35, frost: 20 }, weight: 0.9, pack: [1, 2], traits: ['stunning'], trick: 'up',
      desc: 'It is bad luck to walk under a ladder. This one has noticed how few people do, and comes to them.' },
    { id: 'orchard_scarefolk', name: 'Scarefolk', tag: 'put up by the crows', family: 'undead', biome: 26, hp: 1.74, dmg: 1.12, speed: 0.6, armour: 0.8, type: 'shadow', res: { shadow: 50, venom: 30, fire: -30 }, weight: 1, pack: [1, 2], traits: ['cursing'], trick: 'borrow',
      desc: 'The crows built it to keep people off the fruit. They used what people they had.' },
    { id: 'orchard_familytree', name: 'The Family Tree', tag: 'they have kept you a branch', family: 'aberration', biome: 26, boss: true, hp: 1.59, dmg: 1.18, speed: 0.55, armour: 1.4, type: 'phys', res: { venom: 50, shadow: 30, fire: -25 }, weight: 1, pack: [1, 1], traits: ['thorned', 'summoner', 'stunning'],
      desc: 'Nine generations, grafted by hand and hung in order. Great-grandfather is the trunk. He never liked your side.' },

    /* 27 The Drain: wet, mislaid, holding on */
    { id: 'drain_gloves', name: 'Pair of left gloves', tag: 'do not make a right', family: 'aberration', biome: 27, hp: 1.09, dmg: 1.52, speed: 0.9, armour: 0.5, type: 'phys', res: { frost: 40, storm: -30 }, weight: 1.2, pack: [2, 3], traits: ['stunning'],
      desc: 'Lost by two people in two different winters. They found each other down here, and now they are looking for a neck.' },
    { id: 'drain_umbrella', name: 'Lost umbrella', tag: 'last seen on a tram', family: 'construct', biome: 27, hp: 0.96, dmg: 1.47, speed: 0.95, armour: 0.6, type: 'storm', res: { frost: 40, storm: 20, fire: -30 }, weight: 1.1, pack: [2, 3], traits: ['evasive'], trick: 'behind',
      desc: 'Left on the last tram, and nobody ever asked at the desk. It has taught itself to open, and then to bite.' },
    { id: 'drain_plumber', name: 'Drowned plumber', tag: 'between eight and one', family: 'undead', biome: 27, hp: 1.69, dmg: 1.58, speed: 0.6, armour: 0.9, type: 'frost', res: { frost: 50, venom: 40, storm: -35 }, weight: 1, pack: [1, 2], traits: ['chilling', 'mending'],
      desc: 'Said that he would come between eight and one. He did. He is still looking for the stopcock.' },
    { id: 'drain_plug', name: 'Bath plug', tag: 'let go, once', family: 'construct', biome: 27, hp: 1.89, dmg: 1.79, speed: 0.45, armour: 1.8, type: 'phys', res: { frost: 40, venom: 60, storm: 30, fire: -35 }, weight: 0.8, pack: [1, 2], traits: ['armoured', 'stunning'],
      desc: 'It had one job, and one day it let go. Everything down here dates from that.' },
    { id: 'drain_blockage', name: 'The Blockage', tag: 'mostly hair', family: 'aberration', biome: 27, boss: true, hp: 1.86, dmg: 1.46, speed: 0.55, armour: 1.3, type: 'venom', res: { venom: 60, frost: 40, fire: -30 }, weight: 1, pack: [1, 1], traits: ['draining', 'summoner', 'enraging'],
      desc: 'Two hundred years of hair with a piano in it. It has your ring as well, and would rather you dropped the subject.' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  /* ---------- meetings ---------- */
  let biome = 26;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  meet('fruitpicker', 'fruitpicker', 'The fruit picker', { light: [0.9, 2.6, 0.7, '#ffb486', 0.04], again: 'The same tree, the same old woman. She knocks on your head in passing, listens, and says “Not yet.”' },
    'An old woman knocks on each skull in the tree and listens. “They are ripe when somebody answers,” she says.', 1,
    pick('Knock on one yourself', { odds: 52, help: ['wit', 30],
      win: ['“Who is it?” says the skull, so you pick it. Sweet, a little sharp, and it knew your mother.', { heal: 22, xp: 5 }],
      lose: ['“Come in,” says the whole tree.', { fight: { who: 'orchard_windfall', n: 3, name: 'Ripe windfall', hp: 0.7, pay: 1.4 } }] }),
    pick('Hold the ladder for her', { win: ['She comes down with a full apron and gives you the ones with worms in. The worms, she says, are extra.', { marrow: 3, xp: 3 }] }),
    pick('Buy a basket', { cost: { gold: 8 }, win: ['Two dozen, all different. They hum on your back as you walk, and they are nearly in tune.', { buff: ['A humming basket', 'skull', 5, [['maxHp', 'more', 8], ['critChance', 'add', 5]]] }] }));
  meet('crowparty', 'crowparty', 'A work party', { light: [0.8, 2.6, 0.6, '#ffb486', 0.04], again: 'The crows have started on a second one. It has your hat, your coat, and rather a lot of your expression.' },
    'Three crows are building a person out of parts. They look at you, then at the arms, and there is a short discussion.', 1,
    pick('Show them where the arms go', { odds: 52, help: ['finesse', 30],
      win: ['They had put both on the same side. They pay you in buttons, in spoons, and in something off a hand.', { gold: 10, xp: 4 }],
      lose: ['It tries them out at once. It has a good reach, and that is thanks to you.', { fight: { who: 'orchard_scarefolk', rank: 'elite', name: 'Your own handiwork' } }] }),
    pick('Stand there as a pattern', { win: ['They walk round you twice. One of them straightens your collar, which nobody has done for you in years.', { heal: 11, xp: 2 }] }),
    pick('Give them something shiny', { cost: { gold: 5 }, win: ['They hang it on the chest, about where the heart goes. No crow in the place will hear a word against you now.', { buff: ['Well thought of by crows', 'feather', 5, [['luck', 'add', 8], ['dodge', 'add', 5]]] }] }));
  meet('waspkeeper', 'waspkeeper', 'The waspkeeper', { light: [0.8, 2.4, 0.6, '#ffc060', 0.05], again: 'The waspkeeper again, with one hand the size of a ham. “They know me now,” he says. It has not helped.' },
    '“My cousin keeps bees,” says a man in a veil. “He gets honey.” He looks along his own hives, and does not go on.', 2,
    pick('Ask him what he gets', { odds: 50, help: ['luck', 30],
      win: ['“Even,” he says, and lifts a lid. He has been at it for years, and he pays in other people’s gold.', { gold: 10, marrow: 4 }],
      lose: ['“Stung,” he says.', { fight: { who: 'orchard_wasp', n: 3, name: 'Wasp of his', hp: 0.7, pay: 1.4 } }] }),
    pick('Borrow the smoker', { cost: { gold: 6 }, win: ['One puff and everything goes slow and thoughtful. So, for a while, do your troubles.', { buff: ['A borrowed smoker', 'flame', 4, [['dodge', 'add', 7], ['damageTaken', 'more', -5]]] }] }),
    pick('Stand quite still', { win: ['They walk all over you, count your teeth, and leave satisfied. He says they are never this good with people.', { heal: 11, xp: 2 }] }));
  meet('handswing', 'handswing', 'A swing', { light: [0.9, 2.6, 0.7, '#ff9c8c', 0.03] },
    'A swing hangs from a low branch, still moving. Two hands are holding the ropes. That is all there is of them.', 0,
    pick('Sit down', { win: ['They push you, which hands are good at. It is the best part of your day, and you do not look round.', { heal: 12, xp: 2 }] }),
    pick('Give them a push', { odds: 55, help: ['might', 28],
      win: ['Higher, they point. On the fourth go they let go, wave, and sail over the wall. They have left their rings.', { gold: 11, gone: 1 }],
      lose: ['It comes back faster than it went, and it has brought the thing that it was tied to.', { fight: { who: 'orchard_ladder', rank: 'elite', name: 'What it was tied to' } }] }),
    pick('Ask to be sent over the wall', { cost: { life: 9 }, win: ['On three you see the whole orchard from above. Shortly after that you see the next floor, also from above.', { skip: 1 }] }));

  biome = 27;
  meet('roundpiano', 'roundpiano', 'The pianist', { light: [0.8, 2.6, 0.7, '#62e8ff', 0.04], again: 'The piano again. “You could set your watch by me,” says the pianist. You look for it. He is wearing it.' },
    'A piano floats slowly past with somebody at it. “Any requests?” he says. “I come round every ten minutes or so.”', 1,
    pick('Ask for something cheerful', { odds: 50, help: ['resolve', 30],
      win: ['A waltz. It is wet, and half of the keys are mussels, but your boots know it. You feel a hundred again.', { heal: 24, buff: ['A waltz', 'speed', 3, [['attackSpeed', 'more', 8]]] }],
      lose: ['He only knows the one, and it is the one from your funeral. You stay for all eleven verses.', { xp: 4, curse: ['The slow movement', 'tombstone', 2, [['attackSpeed', 'more', -8]]] }] }),
    pick('Turn the page for him', { win: ['He nods as he goes by. You turn the next one ten minutes later. It is steady work, and he tips.', { xp: 3, marrow: 3 }] }),
    pick('Put something in his glass', { cost: { gold: 6 }, win: ['He plays you out with everything he has left, which is fourteen notes and a crab.', { buff: ['Music of your own', 'star', 5, [['allDamage', 'more', 9], ['moveSpeed', 'inc', 15]]] }] }));
  meet('ringrat', 'ringrat', 'A rat with a string', { light: [0.6, 2.4, 0.6, '#ffd27a', 0.03], again: 'The rat with the string. It lifts the glass to its eye, looks at your hand, and moves you down the list.' },
    'A rat with a jeweller’s glass has a thousand wedding rings on a string. “Dropped?” it asks you. “Or thrown?”', 1,
    pick('“Dropped”', { odds: 50, help: ['luck', 30],
      win: ['It goes through the string and there is yours. It was behind the bath the whole time. So was the housekeeping.', { gold: 9, marrow: 5 }],
      lose: ['It holds yours up to the light. “There is an arc to it,” it says, and sends for the other party.', { fight: { who: 'drain_gloves', n: 2, name: 'The other party', hp: 0.85, pay: 1.4 } }] }),
    pick('“Thrown”', { win: ['It nods. They mostly are. It gives you a quiet minute, and something towards the next one.', { gold: 4, xp: 2 }] }),
    pick('Try one on', { cost: { gold: 9 }, win: ['It fits. Somewhere a widow sits up in bed. You feel looked after, and slightly watched.', { buff: ['Spoken for', 'ring', 5, [['maxHp', 'more', 8], ['resAll', 'add', 8]]] }] }));
  meet('stucktoe', 'stucktoe', 'Somebody’s toe', { light: [0.6, 2.2, 0.5, '#ffc0a8', 0.03], again: 'The toe is back in the pipe. “It is only me,” says the voice. “I wanted to see if it would do it again.”' },
    'A large pink toe is sticking out of a pipe. “Hello?” says a voice from a long way up. “I am stuck in the tap.”', 1,
    pick('Push', { odds: 56, help: ['might', 28],
      win: ['It goes in with a pop. A long way up there is a splash, and the soap comes down, and the rent behind it.', { gold: 10, xp: 3 }],
      lose: ['It goes in, and all the water that was waiting behind it comes out.', { hurt: 13 }] }),
    pick('Tickle it', { win: ['Shrieks, and then a flood, nicely warm. It is the first bath you have had since they laid you out.', { heal: 13, xp: 2 }] }),
    pick('Trim the nail', { cost: { life: 5 }, win: ['You have an eye for edges. “I could never reach,” says the voice, with feeling. The nail makes a very fair knife.', { buff: ['A very fair knife', 'claw', 5, [['critChance', 'add', 6], ['attackDamage', 'more', 7]]] }] }));
  meet('bigduck', 'bigduck', 'A duck', { light: [0.9, 2.8, 0.8, '#ffe07a', 0.02], again: 'The duck comes round again. It has not changed its expression. You find that you have been working on yours.' },
    'A rubber duck the size of a carthorse goes by, against the current. Nothing else down here looks so calm.', 1,
    pick('Get on', { odds: 50, help: ['finesse', 32],
      win: ['Once round, under a grating, and down something that nobody has put on any map. It never looks back.', { skip: 1, xp: 4 }],
      lose: ['It was only ever balanced for one, and it waits for the deep part to bring this up.', { hurt: 12 }] }),
    pick('Follow it for a while', { win: ['It knows where everything washes up. You come back with wet knees and somebody’s savings.', { gold: 4, xp: 2 }] }),
    pick('Squeeze it', { win: ['It is the saddest noise you have ever heard. A good many things turn round to see who did it.', { fight: { who: 'drain_umbrella', n: 3, name: 'Friend of the duck', hp: 0.7, pay: 1.8 } }] }));
})(typeof window !== 'undefined' ? window : globalThis);
