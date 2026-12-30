/* Two of the deep places, below floor 100 (js/endgame.js picks them by `deep`, the bands of ten floors they may be found in, the first one first):
   24 The Undersides and 25 The Waiting List, both from floor 101 on. Every band of ten has two or three candidates, and never the same one twice running.
   Biomes, locals and meetings together, as in areas-a.js. Loads after biomes-more.js. Art: js/gfx/areas-e.js and areas-e-sprites.js. */
(function (root) {
  'use strict';
  const MD = root.MD; if (!MD.DATA.biomes && typeof require === 'function') { require('./biomes.js'); require('./enemies.js'); }
  const B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {}, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[24] = { id: 'undersides', deep: [10, 11, 13, 14, 15, 17, 18], name: 'The Underside', desc: 'The same cemetery, from below. The upkeep on this side has been left to the roots.',
    wall: '#6e1c30', floor: '#a8b088', ceil: '#4a1424', trim: '#c8d09c', fog: '#1a040c', torch: '#e2f4a0', ambient: 0.3,
    propset: ['danglers', 'grubjar', 'limetub', 'wrongstone', 'boxprop'], solid: ['danglers', 'grubjar', 'limetub', 'wrongstone', 'boxprop'], music: { root: 33, scale: [0, 1, 3, 5, 6, 8, 10], tempo: 50, mood: 'muffled' },
    layouts: { cavern: 2.4, ravine: 2.2, comb: 1.8, maze: 1.6, lair: 1.2, rooms: 0.8, hall: 0.4, cells: 0.4, twin: 0.4 }, arenas: { den: 3, pillars: 2, rotunda: 1 }, air: { c: '#e8f4b0', n: 30, s: 0.009, vy: -0.09, wob: 0.06, glow: 0.9 } };
  B[25] = { id: 'waitinglist', deep: [10, 11, 12, 14, 15, 16, 18, 19], name: 'The Waiting List', desc: 'Headstones for everybody who has not died yet. They try to stay a few weeks ahead.',
    wall: '#4c6a96', floor: '#5c7090', ceil: '#a8c4dc', trim: '#d4dce4', fog: '#16243c', torch: '#e4f0ff', ambient: 0.34,
    propset: ['hangblock', 'halfstone', 'sparefaces', 'takeaticket', 'waxstove'], solid: ['hangblock', 'halfstone', 'sparefaces', 'takeaticket', 'waxstove'], music: { root: 40, scale: [0, 2, 3, 5, 7, 8, 11], tempo: 63, mood: 'patient' },
    layouts: { gallery: 2.6, hall: 2.4, cloister: 2, street: 1.6, loop: 1.2, twin: 1.2, hub: 1, cavern: 0, lair: 0.2, maze: 0.8, ravine: 0.2 }, arenas: { nave: 3, cross: 2, pillars: 1 }, air: { c: '#f4faff', n: 38, s: 0.008, vy: -0.05, wob: 0.09, glow: 0.8 } };

  /* ---------- the locals. Deep floors are measured as if they were floors 71 to 80 ---------- */
  const list = [
    /* 24 The Undersides: everybody you ever put down, from the side you never see */
    { id: 'undersides_feet', name: 'Pair of feet', tag: 'the rest is still in bed', family: 'undead', biome: 24, hp: 1.38, dmg: 1.52, speed: 0.7, armour: 1.3, type: 'phys', res: { venom: 40, shadow: 30, fire: -30 }, weight: 1.2, pack: [1, 3], traits: ['stunning'],
      desc: 'The bottom of the box gave way in 1874. He has been standing up ever since, and he was buried to lie down.' },
    { id: 'undersides_taproot', name: 'Taproot', tag: 'putting itself together', family: 'aberration', biome: 24, hp: 1.33, dmg: 1.56, speed: 0.65, armour: 0.7, type: 'venom', res: { venom: 60, frost: 20, fire: -40 }, weight: 1, pack: [1, 3], traits: ['draining'], trick: 'share',
      desc: 'Went down for water and came across a gentleman. It has copied him from memory, and is nearly up to the face.' },
    { id: 'undersides_mole', name: 'Night-shift mole', tag: 'knocks off at dawn, if told', family: 'beast', biome: 24, hp: 1.1, dmg: 1.62, speed: 0.8, armour: 0.9, type: 'shadow', res: { shadow: 60, storm: -30 }, weight: 1.1, pack: [1, 3], traits: ['swift'], trick: 'hide',
      desc: 'The candle on his helmet gives off dark. He finds that it is easier on the eyes, and he has none.' },
    { id: 'undersides_worm', name: 'Worm in a shroud', tag: 'is what it eats', family: 'beast', biome: 24, hp: 1.42, dmg: 1.48, speed: 0.6, armour: 0.4, type: 'phys', res: { venom: 40, frost: -20, storm: -20 }, weight: 0.9, pack: [1, 2], traits: ['splitting'],
      desc: 'Came for the gentleman and stayed for the linen. It says the cut is all in the shoulders.' },
    { id: 'undersides_bearer', name: 'The Underbearer', tag: 'was asked to hold these', family: 'demon', biome: 24, boss: true, hp: 1.62, dmg: 1.73, speed: 0.55, armour: 1.6, type: 'phys', res: { shadow: 40, venom: 40, fire: -20 }, weight: 1, pack: [1, 1], traits: ['stunning', 'enraging'],
      desc: 'Just for a minute, they said. You have personally added a few hundred to the pile, and it knows your boots.' },

    /* 25 The Waiting List: nobody here has died yet, and it is making everybody short-tempered */
    { id: 'waitinglist_angel', name: 'Unfinished angel', tag: 'paid for in instalments', family: 'construct', biome: 25, hp: 1.9, dmg: 1.6, speed: 0.5, armour: 1.8, type: 'phys', res: { venom: 80, fire: 20, storm: -30 }, weight: 0.9, pack: [1, 2], traits: ['armoured', 'guarding'],
      desc: 'The family stopped paying at the nose. One side of her forgives you, and the other is still a rock.' },
    { id: 'waitinglist_mason', name: 'Letter cutter', tag: 'paid by the letter', family: 'undead', biome: 25, hp: 1.36, dmg: 1.64, speed: 0.8, armour: 0.9, type: 'phys', res: { frost: 30, venom: 20, fire: -20 }, weight: 1.2, pack: [1, 3], traits: ['armoured'], trick: 'count',
      desc: 'He looks at you and counts on his fingers, as far as they go. He hopes you have a middle name.' },
    { id: 'waitinglist_ticket', name: 'Ticket holder', tag: 'was here first', family: 'undead', biome: 25, hp: 1.34, dmg: 1.62, speed: 0.75, armour: 0.5, type: 'shadow', res: { shadow: 40, frost: 30, storm: -25 }, weight: 1.1, pack: [1, 3], traits: ['swift'], trick: 'swap',
      desc: 'Took a ticket in 1902 and has never lost her place. You came in by the wrong end, and she saw you do it.' },
    { id: 'waitinglist_bust', name: 'Disputed likeness', tag: 'it is the nose', family: 'construct', biome: 25, hp: 1.52, dmg: 1.47, speed: 0.65, armour: 1.3, type: 'phys', res: { venom: 80, frost: 20, storm: -30 }, weight: 1, pack: [1, 2], traits: ['cursing'],
      desc: 'The sculptor was kind and the photographer was not. The two of them have not agreed on anything since.' },
    { id: 'waitinglist_registrar', name: 'The Registrar', tag: 'has your name here', family: 'heretic', biome: 25, boss: true, hp: 1.78, dmg: 1.78, speed: 0.6, armour: 1.3, type: 'fire', res: { fire: 60, shadow: 30, frost: -30 }, weight: 1, pack: [1, 1], traits: ['cursing', 'burning'],
      desc: 'Decides whose turn it is. He has stamped you several times already, and somebody keeps sending you back.' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  let biome = 24;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  /* ==================== 24 The Undersides ==================== */
  meet('lowering', 'lowering', 'A funeral, from below', { light: [0.8, 2.8, 0.9, '#fff4c8', 0.02], again: 'Another coffin on its way down. “Was that a hand?” somebody says up there. “Keep singing,” says somebody else.' },
    'The ceiling opens. A coffin comes down on two ropes, with hymns. Nobody up there knows that it goes right through.', 0,
    pick('Take the other end', { win: ['You set him down gently, as you always do. Up above, somebody says that it went very smoothly.', { xp: 3, marrow: 3 }] }),
    pick('Push it back up', { odds: 48, help: ['might', 34],
      win: ['There is a silence, then a scream, then hats, handbags and small change.', { gold: 16, xp: 3 }],
      lose: ['The ropes give. You have now been under a coffin and on top of one, and you know which you prefer.', { hurt: 13 }] }),
    pick('Tug the rope twice', { cost: { life: 8 }, win: ['They haul you up as far as the daylight, look at you, and let go. For a moment there were trees.', { buff: ['A breath of air', 'lantern', 5, [['maxHp', 'more', 9], ['lightRadius', 'inc', 20]]] }] }));
  meet('moleagent', 'moleagent', 'A mole in a waistcoat', { light: [0.6, 2.4, 0.6, '#e2f4a0', 0.04], again: 'The same mole, the same hole. “It has been reduced,” he says. It has. He has filled some of it in.' },
    '“It is compact,” says a mole in a waistcoat, showing you a hole. “South-facing. From here, everything is.”', 1,
    pick('Put down a deposit', { cost: { gold: 9 }, win: ['He gives you a key. There is no door, he explains, but it is a very good key.', { buff: ['A place of your own', 'key', 5, [['maxHp', 'more', 9], ['restHeal', 'inc', 40]]] }] }),
    pick('Ask who had it before', { win: ['He lowers his voice. “He is still in there,” he says. “We are calling it furnished.” You take a chair leg, and what was in it.', { marrow: 3, xp: 3 }] }),
    pick('Point out the damp', { odds: 50, help: ['wit', 32],
      win: ['He knocks off a third, then a half, then he pays you to stop pointing.', { gold: 15 }],
      lose: ['“Damp,” he says, very quietly, and takes off his glasses. He has two brothers in the trade.', { fight: { who: 'undersides_mole', n: 2, name: 'Brother in the trade', hp: 0.8, pay: 1.4 } }] }));
  meet('bellpull', 'bellpull', 'The wrong end of a bell', { light: [0.7, 2.4, 0.5, '#e2f4a0', 0.04], again: 'He is still at it. He has worked out most of a waltz. “I think that they are dancing,” he says.' },
    'An old man in a nightshirt is pulling a string that goes up through the ceiling. “Forty years,” he says. “They wave.”', 0,
    pick('Pull for a while', { win: ['He has a sit-down. Far above, a very small bell rings, and a family of four stops eating.', { heal: 12, xp: 2, learn: { rests: 1 } }] }),
    pick('Pull as hard as you can', { odds: 50, help: ['might', 34],
      win: ['Down comes the string, the bell, a bracket, and the man who came to see about the noise.', { marrow: 13, gone: 1 }],
      lose: ['Down comes the ceiling. It is mostly neighbours, and they were asleep.', { fight: { who: 'undersides_feet', rank: 'elite', name: 'The neighbour above' } }] }),
    pick('Tell him who screwed the lid down', { need: { runs: 5 }, win: ['He thinks about it. “It was good work,” he says, and shakes your hand for rather too long.', { hurt: 6, xp: 14 }] }));
  meet('wormdinner', 'wormdinner', 'Dinner for three', { light: [0.8, 2.4, 0.6, '#ffe0a0', 0.05], again: 'The same three worms, the same long plate. “We said seven,” says the one with the monocle. “We have started on the bread.”' },
    'Three worms in napkins are sitting round a table. The fourth plate is very long. “We begin at the feet,” says one.', 2,
    pick('Lie down on it', { cost: { life: 12 }, win: ['They take the corns, the bad knee and a mole you never liked. You stand up feeling years younger, and shorter.', { buff: ['Trimmed', 'slash', 'run', [['attackSpeed', 'more', 5], ['dodge', 'add', 4]]] }] }),
    pick('Offer them your boots', { odds: 52, help: ['wit', 30],
      win: ['Aged leather, with a good crust. They send you off with what they found in the last guest.', { gold: 8, marrow: 7 }],
      lose: ['“Rubber,” says the one with the monocle, and spits. Then he tucks his napkin in again.', { fight: { who: 'undersides_worm', rank: 'elite', name: 'The one with the monocle' } }] }),
    pick('Say grace', { win: ['Nobody has thanked them for anything before. They pass you the bread, and it only moves a little.', { heal: 14, xp: 2 }] }));

  /* ==================== 25 The Waiting List ==================== */
  biome = 25;
  meet('yourstone', 'yourstone', 'One of these is yours', { light: [0.8, 2.6, 0.7, '#ffb0a0', 0.04], again: 'Your stone again. He has cut the first figure of the year. He says that it is only a guide, and does not look up.' },
    'The stone says HERE LIES, and then you. “Just the date to do,” says the mason. He looks at you, and at his watch.', 1,
    pick('Ask for a later one', { odds: 50, help: ['luck', 32],
      win: ['He rubs out a figure and chalks in a kinder one. It is only chalk. You feel it in your knees all the same.', { heal: 30, buff: ['Extra time', 'hourglass', 5, [['maxHp', 'more', 11]]] }],
      lose: ['“Later than what?” he says, and shows you the chalk. It is this afternoon.', { curse: ['This afternoon', 'tombstone', 3, [['damageTaken', 'more', 10]]] }] }),
    pick('Check the spelling', { win: ['They have you down as GRAVEDIGER. He says that is what it said on the order, and gives you the G.', { xp: 3, marrow: 3 }] }),
    pick('Order something bigger', { cost: { gold: 12 }, win: ['An angel, an anchor and a verse. If you are going to keep doing this you may as well do it properly.', { buff: ['Something bigger', 'angel', 'run', [['allDamage', 'more', 5], ['maxHp', 'more', 4]]] }] }),
    pick('Show him your other stones', { need: { deaths: 3 }, win: ['All {deaths} of them. He puts his chisel down. “I should be charging by the dozen,” he says, and pays you back.', { gold: 13 }] }));
  meet('nowserving', 'nowserving', 'Now serving', { light: [0.7, 2.4, 0.5, '#ff8a70', 0.03], again: 'The same three people, a little dustier. The board has gone up by one. Nobody wants to talk about who it was.' },
    'Three dead people sit in a row, holding tickets. The board says 0012. The one at the end is number 4,089.', 0,
    pick('Take a ticket', { win: ['You are number 6. There is a silence. You decide that it would be polite to wait somewhere else.', { xp: 3, heal: 9 }] }),
    pick('Swap with the one asleep', { odds: 50, help: ['finesse', 34],
      win: ['He was number 13. The hatch opens, a hand passes you his effects, and the hatch closes.', { gold: 10, loot: 'cache' }],
      lose: ['Old ladies do not need to be awake to see that. They were only resting their eyes.', { fight: { who: 'waitinglist_ticket', n: 2, name: 'Old lady with a ticket', hp: 0.85, pay: 1.4 } }] }),
    pick('Sell yours to the highest bidder', { cost: { life: 9 }, win: ['The bidding is quick, and turns ugly at the end. They would all like to get it over with.', { gold: 15 }] }));
  meet('fathead', 'fathead', 'A widow with a complaint', { again: 'The widow, and a new stone. It says LOVING HUSBANDRY. “They are doing it on purpose,” she says.' },
    'A widow is standing in front of a stone that says BELOVED FATHEAD. “It was meant to say father,” she says.', 1,
    pick('Fix it with your spade', { odds: 48, help: ['finesse', 34],
      win: ['Two strokes off, one on. BELOVED FATHER, more or less. She cries, and pays in coin that is still warm.', { gold: 13, xp: 4 }],
      lose: ['It now says BELOVED FAT. She asks you to stop helping, and has a good arm for a widow.', { hurt: 11 }] }),
    pick('Ask her what he was like', { win: ['She thinks about it for a time. “No,” she says, “leave it,” and gives you his sandwiches.', { heal: 13, xp: 2 }] }),
    pick('Buy it off her', { cost: { gold: 8 }, win: ['It fits nicely down the back of your coat. People will read it, and lose their temper, and miss.', { buff: ['Beloved fathead', 'tombstone', 5, [['armour', 'inc', 20], ['dodge', 'add', 5]]] }] }));
  meet('lifemodel', 'lifemodel', 'Somebody with knees', { light: [0.8, 2.6, 0.6, '#e4f0ff', 0.02] },
    'A mason is stuck on an angel. “I can do wings,” he says. “It is the knees. Would you mind?”', 0,
    pick('Roll up your trousers', { win: ['He works fast and does not say anything. For ever after, there is an angel somewhere with a gravedigger’s knees.', { gold: 3, xp: 3 }] }),
    pick('Pose for the whole angel', { cost: { life: 11 }, win: ['You stand on one leg for an hour, forgiving everybody. Some of it sets.', { buff: ['Holding the pose', 'wing', 5, [['armour', 'inc', 18], ['block', 'add', 6], ['maxHp', 'more', 6]]] }] }),
    pick('Have a go with the chisel', { odds: 46, help: ['finesse', 36],
      win: ['You find that you were always in there. So was a purse, which is odd, in marble.', { marrow: 9, gold: 6 }],
      lose: ['The nose comes off. It is very quiet. Then she turns to look at you with what is left.', { fight: { who: 'waitinglist_angel', rank: 'elite', name: 'An angel without a nose' } }] }));
})(typeof window !== 'undefined' ? window : globalThis);
