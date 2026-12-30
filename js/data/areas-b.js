/* Two more places to die: 18 The Buried Fleet (floors 21 to 30) and 19 The Bone Bakery (floors 31 to 40).
   The place, the five who live there and the four who are met there. Words as in js/data/biomes-more.js and js/data/encounters.js.
   Art: js/gfx/areas-b.js (walls, furniture, meetings) and js/gfx/areas-b-sprites.js.
   One pair belongs together: pressdesk -> plank, by way of #shilling. */
(function (root) {
  'use strict';
  const MD = root.MD, B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {}, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[18] = { id: 'fleet', band: 2, name: 'The Buried Fleet', desc: 'The harbour silted up, so they built a town on it. Nobody went down to tell the crews.',
    wall: '#8fa6b8', floor: '#d6bd86', ceil: '#5f7384', trim: '#bf3528', fog: '#1d1c22', torch: '#ffdcae', ambient: 0.32,
    propset: ['shipanchor', 'cannon', 'sternlamp', 'hammock', 'capstan'], solid: ['shipanchor', 'cannon', 'capstan'], music: { root: 38, scale: [0, 2, 3, 5, 7, 9, 10], tempo: 84, mood: 'creaking' },
    layouts: { gallery: 2.6, hall: 2.2, spiral: 1.8, loop: 1.6, cells: 1.2, rooms: 1, cavern: 0, maze: 0.5, lair: 0.4 }, arenas: { nave: 3, plain: 1.4, pillars: 1 }, air: { c: '#f6dfae', n: 40, s: 0.008, vy: -0.16, wob: 0.03, glow: 0.8 } };
  B[19] = { id: 'bakery', band: 3, name: 'The Bone Bakery', desc: 'They grind bones to make their bread. It has a lovely crust, and now and then a tooth.',
    wall: '#dcebe2', floor: '#a8d8c4', ceil: '#cfc6b6', trim: '#3a4448', fog: '#1c1e1e', torch: '#ffe6c4', ambient: 0.36,
    propset: ['breadrack', 'kneadtable', 'ironoven', 'floursacks', 'cakestand'], solid: ['breadrack', 'kneadtable', 'ironoven', 'floursacks'], music: { root: 43, scale: [0, 2, 4, 5, 7, 9, 11], tempo: 108, mood: 'cheerful, which is worse' },
    layouts: { hub: 2.2, loop: 2, cells: 1.8, rooms: 1.8, twin: 1.4, gallery: 1, cavern: 0, maze: 0.6, lair: 0.3 }, arenas: { plain: 1.6, rotunda: 2, cross: 1.6 }, air: { c: '#ffffff', n: 46, s: 0.009, vy: -0.03, wob: 0.16, glow: 0.9 } };

  /* ---------- the locals. hp * dmg * speed / 0.6 is about 1 for an ordinary one ---------- */
  const list = [
    /* 18 The Buried Fleet: dry, stubborn, still under orders */
    { id: 'fleet_crab', name: 'Hermit captain', tag: 'outranks you', family: 'beast', biome: 18, hp: 0.72, dmg: 0.75, speed: 0.85, armour: 1.2, type: 'phys', res: { storm: -25, frost: 15 }, weight: 1.3, pack: [2, 3], traits: ['swift'],
      desc: 'The captain left it the hat. After a week in the hat, it had views on discipline.' },
    { id: 'fleet_cat', name: 'Cat o’ nine tails', tag: 'only the one life left', family: 'beast', biome: 18, hp: 0.77, dmg: 0.83, speed: 0.95, armour: 0.2, type: 'phys', res: { frost: -20, shadow: 20 }, weight: 1, pack: [1, 2], traits: ['evasive', 'enraging'],
      desc: 'The navy kept discipline with it. It was never asked, and it has kept count.' },
    { id: 'fleet_figurehead', name: 'Figurehead', tag: 'has come down for a word', family: 'construct', biome: 18, hp: 1.28, dmg: 0.87, speed: 0.45, armour: 1.1, type: 'phys', res: { fire: -35, venom: 70, frost: 20 }, weight: 0.9, pack: [1, 2], traits: ['shielding', 'thorned'],
      desc: 'Forty years out in front, in all weathers, chest first. Nobody once asked her where she would like to go.' },
    { id: 'fleet_pressganger', name: 'Press ganger', tag: 'you have just volunteered', family: 'undead', biome: 18, hp: 1.1, dmg: 0.92, speed: 0.5, armour: 0.7, type: 'phys', res: { venom: 40, storm: -20 }, weight: 1.2, pack: [1, 3], traits: ['stunning'],
      desc: 'A shilling in one hand, a club in the other. The shilling is for afterwards.' },
    { id: 'fleet_harbourmaster', name: 'The Harbour Master', tag: 'your berth is ready', family: 'undead', biome: 18, boss: true, hp: 1.43, dmg: 1.1, speed: 0.5, armour: 1.2, type: 'fire', res: { fire: 30, venom: 40, storm: -20 }, weight: 1, pack: [1, 1], traits: ['stunning', 'burning'],
      desc: 'He always left a light on for the ships. Every one of them steered by it, and they are all still here.' },

    /* 19 The Bone Bakery: warm, sweet, up since three in the morning */
    { id: 'bakery_gingerbread', name: 'Gingerbread man', tag: 'ran, but not far', family: 'construct', biome: 19, hp: 0.51, dmg: 0.97, speed: 0.95, armour: 0.4, type: 'phys', res: { fire: 25, frost: -20, venom: 40 }, weight: 1.3, pack: [2, 4], traits: ['swift', 'evasive'],
      desc: 'They all sang that you could not catch him. He got tired of waiting and has come to see what is keeping you.' },
    { id: 'bakery_baker', name: 'Headless baker', tag: 'no head for figures', family: 'undead', biome: 19, hp: 0.96, dmg: 1.26, speed: 0.5, armour: 0.8, type: 'phys', res: { fire: 25, venom: 30, storm: -20 }, weight: 1, pack: [1, 2], traits: ['stunning'],
      desc: 'Gives thirteen to the dozen and cannot see why. A cottage loaf has been filling in since the accident.' },
    { id: 'bakery_dough', name: 'Proving dough', tag: 'doubled in size', family: 'aberration', biome: 19, hp: 1.04, dmg: 1.0, speed: 0.5, armour: 0.5, type: 'phys', res: { fire: -40, storm: 20, frost: 20 }, weight: 0.9, pack: [1, 2], traits: ['splitting'],
      desc: 'Left somewhere warm in 1790. It has been knocked back twice and remembers the hands.' },
    { id: 'bakery_flour', name: 'Self-raising flour', tag: 'gets up without help', family: 'undead', biome: 19, hp: 0.66, dmg: 1.16, speed: 0.65, armour: 0.1, type: 'shadow', res: { fire: -50, shadow: 40, venom: 40 }, weight: 1.1, pack: [1, 3], traits: ['phasing', 'exploding'],
      desc: 'Four generations of one family, finely milled. Keep away from naked flame, and from the rest of the family.' },
    { id: 'bakery_cake', name: 'The Wedding Cake', tag: 'paid for, never collected', family: 'aberration', biome: 19, boss: true, hp: 1.22, dmg: 0.98, speed: 0.55, armour: 1.0, type: 'venom', res: { venom: 60, frost: 20, fire: -25 }, weight: 1, pack: [1, 1], traits: ['venomous', 'summoner'],
      desc: 'Five tiers, for two hundred guests, on a Saturday in June. It has saved everybody a slice and kept the knife.' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  /* ---------- meetings ---------- */
  let biome = 18;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  meet('pressdesk', 'pressdesk', 'A career at sea', { need: { not: '#shilling' }, light: [0.8, 2.4, 0.7, '#ffcf8a', 0.07], again: 'The same barrel, the same ledger. “You never turned up,” says the press ganger. “Mind you, neither did the sea.”' },
    'A press ganger has a barrel, a ledger and a club. “Make your mark there,” he says, “or I make one on you.”', 1,
    pick('Take the shilling', { win: ['Good silver, already bitten by eleven people. You are in the navy now. They will send for you.', { gold: 8, flag: '#shilling', next: ['plank', 2] }] }),
    pick('Ask about the food', { win: ['He tells you. It takes a while, and there is a weevil in most of it. You feel well fed by comparison.', { heal: 10, xp: 2 }] }),
    pick('Sign somebody else’s name', { odds: 48, help: ['wit', 34],
      win: ['You sign his. He reads it, salutes, and marches himself away. He has left the cash box.', { gold: 17, gone: 1 }],
      lose: ['He reads it twice. “That’s my mother,” he says.', { fight: { who: 'fleet_pressganger', rank: 'elite', name: 'Her only son' } }] }));
  meet('plank', 'plank', 'Walking the plank', { again: 'The plank again. The mate has raked the sand. “It’s nicer now,” he says. “People were landing in holes.”' },
    'A plank sticks out of a gunport, two inches above dry sand. “Walk it,” says the mate. “It’s tradition.”', 0,
    pick('Walk it', { win: ['You fall two inches. The crew cheer until somebody’s jaw comes off. They let you keep the blindfold.', { xp: 4, ward: 8 }] }),
    pick('Do it properly, with a dive', { odds: 46, help: ['finesse', 34],
      win: ['The sand gives way, and there is a cabin under it. Whoever had it was saving up.', { marrow: 7, loot: 'chest' }],
      lose: ['It is a very good dive. It is also sand.', { hurt: 14, xp: 2 }] }),
    pick('Jump up and down on the end', { cost: { life: 10 }, win: ['That plank was holding up more than anybody had thought. You arrive one deck lower, with the mate.', { skip: 1 }] }),
    pick('Show him the shilling', { need: { flag: '#shilling' }, win: ['“One of ours,” he says, and puts away a pistol you had not noticed. He has eleven years of your pay.', { marrow: 10, gold: 12, clear: '#shilling' }] }));
  meet('helm', 'helm', 'Still at the wheel', { light: [0.9, 2.6, 0.7, '#ffcf8a', 0.05], again: 'The captain, hard at the wheel. “Fog,” he says, with sand up to his knees. “It’ll lift.”' },
    'A captain is hauling on a ship’s wheel. “We sail in the morning,” he says. There is a fish market on top of him.', 2,
    pick('Break it to him gently', { odds: 46, help: ['wit', 36],
      win: ['He says nothing for a while. Then he asks if it is a good fish market. It is. He gives you the ship’s funds.', { marrow: 12 }],
      lose: ['“Mutiny,” he says, without turning round. He has said it so often that everybody knows where to stand.', { fight: { who: 'fleet_pressganger', n: 2, name: 'Loyal hand', hp: 0.8, pay: 1.3 } }] }),
    pick('Take the wheel for a bit', { cost: { life: 9 }, win: ['It fights you. You could swear that the whole street moves a foot to the left.', { buff: ['Under way', 'compass', 5, [['attackSpeed', 'more', 10], ['moveSpeed', 'inc', 15]]] }] }),
    pick('Say “aye aye” and salute', { win: ['It is two hundred years since anybody did. There is something in his eye, and for once it is not sand.', { heal: 9, xp: 3 }] }));
  meet('parrot', 'parrot', 'A parrot with last words', {},
    'A parrot sits on a dead man, using his voice. “Is it loaded?” it says. “Give it here. Is it loaded?”', 1,
    pick('Ask what happened next', { odds: 52, help: ['luck', 28],
      win: ['“Bang,” says the parrot. Then, more quietly: “Tell Rose it’s behind the bread bin.” It is behind the bread bin.', { gold: 12, loot: 'chest' }],
      lose: ['“Bang,” says the parrot. It does a very good bang. You meet a beam on the way up.', { hurt: 11, xp: 2 }] }),
    pick('Teach it something nicer', { win: ['It takes an hour. “Mind the step,” it says at last, to nobody. You both feel better.', { xp: 4, marrow: 2 }] }),
    pick('Offer it your shoulder', { cost: { gold: 6 }, win: ['It takes a biscuit and some ear. From then on it warns you, in the voices of people who did not listen.', { buff: ['A second-hand parrot', 'feather', 5, [['trapDodge', 'add', 25], ['critChance', 'add', 6]]], gone: 1 }] }));

  biome = 19;
  meet('loaf', 'loafcounter', 'Fresh this morning', { light: [0.8, 2.6, 0.7, '#ffcf96', 0.03], again: 'The bread counter again. Your loaf is still there, and has been marked down.' },
    'On the counter, the loaves are all shaped like people. One of them is shaped like you. It is still warm.', 2,
    pick('Buy yourself', { cost: { gold: 8 }, win: ['A good crust, and a little underdone in the middle. You had always suspected it.', { heal: 34, buff: ['Self-sustaining', 'heart', 4, [['maxHp', 'more', 10], ['regenPct', 'add', 0.25]]] }] }),
    pick('Give one a squeeze', { odds: 50, help: ['luck', 30],
      win: ['It sighs, and gives slightly. The hard bit in the middle is somebody’s savings.', { gold: 16 }],
      lose: ['It squeezes back. The rest of the shelf sits up.', { fight: { who: 'bakery_gingerbread', n: 3, name: 'Yesterday’s batch', hp: 0.7, pay: 1.2 } }] }),
    pick('Ask who sat for it', { win: ['“You do,” says the baker, “every time you lie down.” He lets you have the offcuts.', { xp: 3, marrow: 3 }] }));
  meet('ovendoor', 'ovendoor', 'Nearly done', { light: [0.7, 3, 1, '#ff9440', 0.13] },
    'Somebody knocks on the inside of an oven. “Am I done?” says a voice. “I feel done. I’ve felt done for ages.”', 1,
    pick('Open the door', { odds: 50, help: ['vigor', 30],
      win: ['Golden brown all over, and so grateful. He pays you in fillings. They have come loose.', { gold: 9, marrow: 7, gone: 1 }],
      lose: ['It turns out that he was keeping the fire in.', { hurt: 15 }] }),
    pick('Tell him ten more minutes', { win: ['“That’s what the last one said.” You pull up a chair and enjoy the warm for all ten.', { heal: 11, xp: 2, learn: { rests: 1 } }] }),
    pick('Test him with a skewer', { cost: { life: 7 }, win: ['It comes out clean. “Is that good?” he says. You tell him it is, and keep the skewer, which is still glowing.', { buff: ['Oven ready', 'flame', 5, [['burnChance', 'add', 12], ['allDamage', 'more', 8]]] }] }));
  meet('miller', 'miller', 'Be he alive or be he dead', { again: 'The miller has a new form. There is a third box on it now, and it says “see margin”.' },
    'A miller sits at a bone mill with a form. “Be he alive,” he reads out, “or be he dead. Just tick the one.”', 2,
    pick('Tick “alive”', { odds: 54, help: ['resolve', 30],
      win: ['He takes your wrist, waits, and looks impressed. The living get a refund. It is weighed out in other people.', { marrow: 11 }],
      lose: ['He takes your wrist and waits. He goes on waiting. Then he starts the stones.', { fight: { who: 'bakery_flour', n: 2, name: 'Finely ground', hp: 0.8, pay: 1.4 } }] }),
    pick('Tick “dead”', { win: ['“Thought so,” he says, and takes a toe for the sack. He pays by weight. It was one of your heavier ones.', { marrow: 13, curse: ['Short weight', 'bone', 3, [['maxHp', 'more', -9]]] }] }),
    pick('Say that it varies', { win: ['He looks for that box for a long time. Then he writes it in the margin. He has never used the margin before.', { xp: 4, heal: 6 }] }));
  meet('gingerhouse', 'gingerhouse', 'Somebody ate the porch', {},
    'A gingerbread house with no porch. The owner is standing in the gap. “It was you,” he says. “Wasn’t it.”', 1,
    pick('Blame the woodworm', { odds: 48, help: ['wit', 34],
      win: ['He has been worried about woodworm. He asks you in, and lets you lick the wallpaper.', { heal: 38, xp: 3 }],
      lose: ['There is porch on your chin.', { fight: { who: 'bakery_gingerbread', rank: 'elite', name: 'The householder' } }] }),
    pick('Help him put up a new one', { win: ['Four biscuits and a pint of icing. He gives you the old letter box. There is still post in it.', { xp: 3, marrow: 3 }] }),
    pick('Eat the roof', { win: ['Slates first, then the chimney. He watches all of it without a word. He is taking notes.', { heal: 65, curse: ['Reported to the baker', 'eye', 3, [['damageTaken', 'more', 9]]] }] }));
})(typeof window !== 'undefined' ? window : globalThis);
