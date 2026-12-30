/* Two more places in the hole. 20 The Sunken Observatory shares floors 41 to 50 with the court of teeth and the theatre,
   21 The Glasshouse shares floors 51 to 60 with the hollow's neighbours. A run's seed picks among everybody who names the same `band`.
   Who lives there, who is met there (words as in js/data/encounters.js). Art: js/gfx/areas-c.js and js/gfx/areas-c-sprites.js.
   Loads after js/data/biomes-more.js and js/data/encounters-more.js. */
(function (root) {
  'use strict';
  const MD = root.MD, B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {}, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[20] = { id: 'observatory', band: 4, name: 'The Sunken Dome', desc: 'It fell through the ground while everybody was looking up. They still insist that they can see stars.',
    wall: '#4a3c9a', floor: '#6a62a0', ceil: '#2a1c60', trim: '#c4c8dc', fog: '#0d0826', torch: '#e2d6ff', ambient: 0.32,
    propset: ['bigscope', 'armillary', 'starchart', 'fallenrock', 'moonlamp'], solid: ['bigscope', 'armillary', 'starchart', 'fallenrock', 'moonlamp'],
    music: { root: 44, scale: [0, 2, 4, 6, 7, 9, 11], tempo: 62, mood: 'faraway' },
    layouts: { hub: 2.6, spiral: 2, loop: 2, hall: 1.4, rooms: 1.2, cells: 0.3, maze: 0.4, cavern: 0, lair: 0.6 }, arenas: { rotunda: 3, cross: 1.4 }, air: { c: '#efe6ff', n: 40, s: 0.008, vy: -0.02, wob: 0.05, glow: 1.5 } };
  B[21] = { id: 'glasshouse', band: 5, name: 'The Glass House', desc: 'A palm house, buried in a landslide. The plants never noticed, but they did miss lunch.',
    wall: '#58a83e', floor: '#c4683e', ceil: '#a8d8b0', trim: '#e6ece0', fog: '#3c7a48', torch: '#fffbe0', ambient: 0.36,
    propset: ['palmtub', 'lilypond', 'pottingbench', 'sunlamp', 'bigblooms'], solid: ['palmtub', 'lilypond', 'pottingbench', 'sunlamp', 'bigblooms'],
    music: { root: 45, scale: [0, 2, 4, 7, 9, 11, 14], tempo: 92, mood: 'humid' },
    layouts: { gallery: 2.4, hall: 2.2, hub: 1.6, twin: 1.4, rooms: 1.4, maze: 1, cells: 0.4, cavern: 0, lair: 0.6 }, arenas: { nave: 3, rotunda: 2, cross: 1 }, air: { c: '#fff4a8', n: 38, s: 0.01, vy: 0.03, wob: 0.3, glow: 1.2 } };

  const list = [
    /* 20 The Sunken Observatory: distant, showy, inclined to fall on people */
    { id: 'observatory_moth', name: 'Constellation moth', tag: 'has eaten the Plough', family: 'beast', biome: 20, hp: 0.96, dmg: 0.91, speed: 0.95, armour: 0.3, type: 'phys', res: { fire: -35, shadow: 20 }, weight: 1.1, pack: [2, 3], traits: ['swift', 'evasive'],
      desc: 'Eats holes in the night. That is what those are. It has looked you over and tied its napkin on.' },
    { id: 'observatory_assistant', name: 'Assistant astronomer', tag: 'cannot look away', family: 'heretic', biome: 20, hp: 1.42, dmg: 1.04, speed: 0.6, armour: 0.6, type: 'shadow', res: { shadow: 40, storm: 15, fire: -20 }, weight: 1.1, pack: [1, 3], traits: ['cursing'],
      desc: 'His eye grew to fit the telescope. The rest of him is expected to follow.' },
    { id: 'observatory_star', name: 'Fallen star', tag: 'somebody wished for this', family: 'demon', biome: 20, hp: 1.48, dmg: 1.0, speed: 0.6, armour: 1.0, type: 'fire', res: { fire: 60, frost: -30 }, weight: 1, pack: [1, 2], traits: ['burning', 'exploding'],
      desc: 'Somebody wished on it. It has come all the way down to say no in person.' },
    { id: 'observatory_orrery', name: 'Runaway orrery', tag: 'mind your head, and Saturn', family: 'construct', biome: 20, hp: 1.9, dmg: 1.14, speed: 0.45, armour: 1.6, type: 'phys', res: { venom: 80, frost: 20, storm: -30 }, weight: 0.8, pack: [1, 1], traits: ['armoured', 'stunning'],
      desc: 'A model of the heavens, correct in every detail, including how little it minds about you.' },
    { id: 'observatory_answer', name: 'The Answer', tag: 'well, you did ask', family: 'aberration', biome: 20, boss: true, hp: 1.56, dmg: 1.12, speed: 0.6, armour: 1.1, type: 'shadow', res: { shadow: 50, frost: 30, fire: -20 }, weight: 1, pack: [1, 1], traits: ['stunning', 'summoner'],
      desc: 'The Astronomer Royal asked whether anybody was out there. Somebody was. It is wearing him on its left hand.' },

    /* 21 The Glasshouse: lush, prickly, overdue for a feed */
    { id: 'glasshouse_seeds', name: 'Packet of mixed seeds', tag: 'hardy, annual, armed', family: 'aberration', biome: 21, hp: 0.82, dmg: 0.91, speed: 0.95, armour: 0.3, type: 'phys', res: { fire: -35, venom: 30 }, weight: 1.1, pack: [2, 3], traits: ['swift', 'evasive'],
      desc: 'The packet says to scatter, stand well back and hope. It does not say what for.' },
    { id: 'glasshouse_flytrap', name: 'Potted flytrap', tag: 'feed twice daily', family: 'aberration', biome: 21, hp: 1.18, dmg: 1.08, speed: 0.55, armour: 0.6, type: 'phys', res: { venom: 40, fire: -30, frost: -10 }, weight: 1.1, pack: [1, 3], traits: ['draining'],
      desc: 'The label says that it likes flies. Whoever wrote the label had never been late with them.' },
    { id: 'glasshouse_peacock', name: 'Topiary peacock', tag: 'clipped once too often', family: 'construct', biome: 21, hp: 1.3, dmg: 0.99, speed: 0.55, armour: 0.9, type: 'phys', res: { venom: 60, storm: 20, fire: -45 }, weight: 0.9, pack: [1, 2], traits: ['thorned', 'cursing'],
      desc: 'Somebody cut a hedge into a peacock. It has kept the shears, and has ideas about you.' },
    { id: 'glasshouse_gardener', name: 'Drowned under-gardener', tag: 'overwatered', family: 'undead', biome: 21, hp: 1.3, dmg: 1.03, speed: 0.5, armour: 0.7, type: 'frost', res: { frost: 40, venom: 40, storm: -30 }, weight: 0.9, pack: [1, 2], traits: ['chilling', 'mending'],
      desc: 'Went into the lily pond with the can still in his hand. Both have been overflowing ever since.' },
    { id: 'glasshouse_marrow', name: 'The Prize Marrow', tag: 'first in show, nine years running', family: 'aberration', biome: 21, boss: true, hp: 1.38, dmg: 1.23, speed: 0.55, armour: 1.1, type: 'phys', res: { venom: 50, frost: 15, fire: -25 }, weight: 1, pack: [1, 1], traits: ['stunning', 'summoner'],
      desc: 'You came down here for marrow. There has been a misunderstanding, and it weighs forty stone.' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  let biome = 20;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  /* ==================== 20 The Sunken Observatory ==================== */
  meet('eyepiece', 'eyepiece', 'Something is looking back', { light: [0.9, 2.6, 0.7, '#d8c8ff', 0.03], again: 'The long telescope again. It has turned round since last time, and the stool has been moved up for you.' },
    'A telescope as long as a street, aimed at solid rock. The eyepiece is still warm. It is also blinking.', 1,
    pick('Look', { odds: 52, help: ['wit', 32],
      win: ['The top of a hat, a long way down. It is your hat. You wave, and watch where the small one goes next.', { map: 1, xp: 6 }],
      lose: ['Something very far off stops what it was doing, and turns round to see who that was.', { curse: ['Observed', 'eye', 3, [['damageTaken', 'more', 9]]] }] }),
    pick('Polish the lens', { win: ['It holds still for you, and sighs. It has been looking at this place through a thumbprint for ninety years.', { xp: 3, marrow: 3 }] }),
    pick('Look through the wrong end', { cost: { life: 9 }, win: ['It leaves a ring round your eye. Everything that wants to kill you is now quite small, and a good way off.', { buff: ['The wrong end', 'compass', 5, [['damageTaken', 'more', -9], ['critChance', 'add', 4]]] }] }));
  meet('starclerk', 'starclerk', 'A star of your own', { light: [0.6, 2.4, 0.7, '#ffe6b0', 0.05] },
    'A clerk is selling stars by the name. “Nine left,” he says. He looks up, and crosses one out. “Eight.”', 1,
    pick('Buy one and name it', { cost: { gold: 9 }, win: ['You name it after yourself. The clerk writes SEE ALSO, and a page number. That page is about holes.', { buff: ['A star of your own', 'star', 'run', [['luck', 'add', 8], ['lightRadius', 'inc', 15]]] }] }),
    pick('Look through the book', { win: ['Eleven hundred stars, and every one is called Margaret. “One customer,” he says. “He was very fond of her.”', { xp: 3, marrow: 3 }] }),
    pick('Sell him one', { odds: 48, help: ['luck', 30],
      win: ['You point at the ceiling. He pays up without looking. It has never once occurred to him to check.', { gold: 17 }],
      lose: ['“Ours already,” he says, and looks at you for longer than anybody needs to. His one eye fills the room.', { fight: { who: 'observatory_assistant', rank: 'elite', name: 'Lost property', pay: 1.2 } }] }),
    pick('Name one after somebody you buried', { need: { runs: 5 }, win: ['You never did ask their names. He puts down THE ONE WITH THE NICE BOOTS, and does not charge.', { xp: 7, heal: 12 }] }));
  meet('horoscope', 'horoscope', 'Your horoscope', { light: [0.9, 2.6, 0.7, '#ffe0a0', 0.03], again: 'The orrery has kept your chart. It has filled in one more box since last time, in pencil, out of tact.' },
    'A brass heaven asks for your date of birth. Its pencil is already hovering over the other box.', 2,
    pick('Tell it', { odds: 54, help: ['luck', 30],
      win: ['You will come into money, it writes, and drops some on your head. It does like to be right.', { gold: 14, xp: 3 }],
      lose: ['You will be struck by something heavy, it writes, and Saturn comes round again.', { hurt: 13 }] }),
    pick('Give it the date you died', { need: { deaths: 3 }, win: ['WHICH, it writes. You give it all {deaths}. It joins them up with a ruler, and they make a picture of a spade.', { buff: ['Written in the stars', 'star', 4, [['critChance', 'add', 6], ['critMulti', 'add', 20]]] }] }),
    pick('Ask what sign you are', { win: ['DO NOT ENTER, it writes. You feel seen.', { heal: 9, xp: 3 }] }));
  meet('comedown', 'comedown', 'A wish, come down', { light: [0.4, 2.8, 1, '#ffd070', 0.12] },
    'A fallen star is sitting in its own crater, smoking. “Go on, then,” it says. “I’ve come all this way.”', 2,
    pick('Wish for money', { odds: 50, help: ['wit', 32],
      win: ['It coughs up a gold lump. “You’re all made of star stuff,” it says. “Most of you don’t clink.”', { gold: 18 }],
      lose: ['“Money,” it says. “Four hundred thousand miles, for money.” It is getting brighter.', { fight: { who: 'observatory_star', rank: 'elite', name: 'A wish, refused' } }] }),
    pick('Wish that it feels better soon', { cost: { life: 7 }, win: ['Nobody has ever done that. It hugs you. It is several thousand degrees, and it means every one of them.', { buff: ['A warm glow', 'star', 5, [['burnChance', 'add', 12], ['allDamage', 'more', 8]]] }] }),
    pick('Ask about the last person’s wish', { win: ['“A pony,” it says. “I landed on it.” It gives you the horseshoe. It is still warm.', { xp: 3, marrow: 3 }] }));

  /* ==================== 21 The Glasshouse ==================== */
  biome = 21;
  meet('produceshow', 'produceshow', 'The flower and produce show', { light: [0.8, 2.6, 0.7, '#fff6d0', 0.02], again: 'The same judge, the same table, fewer leeks. “Entries are still open,” he says, and gets out his tape.' },
    'A dead judge stands by a trestle table, holding a ribbon. “One entry short,” he says, and looks you over.', 2,
    pick('Enter yourself', { odds: 48, help: ['vigor', 34],
      win: ['Second, in the class for roots. The leek that beat you has the decency not to say anything.', { gold: 9, marrow: 8 }],
      lose: ['HIGHLY COMMENDED, says the card, and then, in smaller letters, FOR COMPOST.', { curse: ['For compost', 'leaf', 3, [['maxHp', 'more', -8]]] }] }),
    pick('Slip him something', { cost: { gold: 8 }, win: ['He takes it for an entry, and gives it first prize in its class. You are allowed to wear the ribbon.', { buff: ['First in its class', 'star', 5, [['goldGain', 'inc', 18], ['marrowGain', 'inc', 18]]] }] }),
    pick('Say something nice about the leeks', { win: ['You do. He cuts you a slice off the one that came last, slowly, so that it knows.', { heal: 14, xp: 2 }] }));
  meet('centuryplant', 'centuryplant', 'Once in a hundred years', { again: 'The great bud, and the same patient crowd. One of them has moved his chair forward. It is quite a thing to see.' },
    'This flower opens once in a hundred years, and it is due tonight. The crowd has kept you a chair.', 1,
    pick('Stay for it', { cost: { life: 13 }, win: ['It opens. It smells like work. All round you people are being sick, and you feel perfectly at home.', { buff: ['It lingers', 'leaf', 5, [['allDamage', 'more', 9], ['poisonChance', 'add', 12]]] }] }),
    pick('Sit down for a bit', { win: ['The man in front has been here since the last one. He nodded off, and missed it, and is trying not to talk about it.', { heal: 13, xp: 2, learn: { rests: 1 } }] }),
    pick('Prise it open', { odds: 46, help: ['might', 34],
      win: ['So that is where the front row went. They left their purses, and most of their shoes.', { gold: 9, loot: 'chest' }],
      lose: ['It has had one thing to look forward to since 1826, and you have spoiled it. It breathes out.', { hurt: 9, curse: ['A whiff', 'vial', 3, [['healPower', 'more', -25]]] }] }));
  meet('lilyhat', 'lilyhat', 'A hat on the water', { light: [0.4, 2.4, 0.5, '#bff0ff', 0.03] },
    'A straw hat is floating on the lily pond. Somebody is still in it. “Mind the lilies,” says the hat.', 0,
    pick('Mind the lilies', { win: ['You mind them. In nine years you are the first who has. A frog is sent round with something for your trouble.', { xp: 3, marrow: 3 }] }),
    pick('Pull him out', { odds: 50, help: ['might', 32],
      win: ['He comes up with a noise like a boot. He would thank you, but he has to finish pouring first.', { marrow: 12, gone: 1 }],
      lose: ['He was not stuck. He was at work. He puts the can down very carefully and rolls up his wet sleeves.', { fight: { who: 'glasshouse_gardener', rank: 'elite', name: 'The hat' } }] }),
    pick('Have a drink', { win: ['It tastes of lilies, and frog, and him. Mostly him. Your boots have started to root.', { heal: 42, curse: ['Taking root', 'root', 3, [['moveSpeed', 'inc', -20], ['attackSpeed', 'more', -6]]] }] }));
  meet('grafting', 'grafting', 'Taking cuttings', { light: [0.8, 2.4, 0.6, '#fff6d0', 0.03] },
    'The head gardener is grafting a rose on to somebody. “Give it a week,” he says. “Have you anything spare?”', 2,
    pick('Hold out an arm', { cost: { life: 12 }, win: ['He binds it, waters it and tells you to keep it out of the wind. By the next room it is in bud.', { buff: ['Grafted', 'thorn', 'run', [['attackDamage', 'more', 5], ['spellDamage', 'more', 5], ['thornsPct', 'add', 10]]] }] }),
    pick('Give him your bad leg', { win: ['He swaps it for a nice straight length of ash. It is quicker than the old one. In the damp it puts out leaves.', { buff: ['A leg of ash', 'boots', 5, [['moveSpeed', 'inc', 25], ['dodge', 'add', 5]]], curse: ['Pruned', 'leaf', 5, [['maxHp', 'more', -7]]] }] }),
    pick('Hold the string', { win: ['“Lovely steady hands,” he says, tying off. He asks where you got them, and writes it down.', { heal: 9, xp: 3 }] }));
})(typeof window !== 'undefined' ? window : globalThis);
