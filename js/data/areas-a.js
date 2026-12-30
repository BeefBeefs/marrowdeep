/* Two more places to die, in the bands of the first two: 16 The Pets' Corner (floors 1 to 10) and 17 The Abbot's Cellars (11 to 20).
   Biomes, locals and meetings together. `solid` is furniture that blocks the way (js/mapgen.js reads it), the words of a meeting are
   explained in js/data/encounters.js. Loads after biomes-more.js. Art: js/gfx/areas-a.js and areas-a-sprites.js. */
(function (root) {
  'use strict';
  const MD = root.MD; if (!MD.DATA.biomes && typeof require === 'function') { require('./biomes.js'); require('./enemies.js'); }
  const B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {}, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[16] = { id: 'petscorner', band: 0, name: 'The Pets’ Corner', desc: 'Small graves, large feelings. Everyone in here was very good, and has not been told to stay.',
    wall: '#a486c4', floor: '#4f8a4c', ceil: '#5a4480', trim: '#c8b0cc', fog: '#2a1838', torch: '#ec86b8', ambient: 0.33,
    propset: ['petstone', 'kennel', 'ballheap', 'fishbowl', 'pinklamp'], solid: ['petstone', 'kennel', 'ballheap', 'fishbowl', 'pinklamp'], music: { root: 48, scale: [0, 2, 4, 7, 9, 11], tempo: 84, mood: 'wistful' },
    layouts: { rooms: 2.4, loop: 2, maze: 1.6, hub: 1.2, twin: 0.8, cells: 0.4, hall: 0.6, cavern: 0, lair: 0.3 }, arenas: { den: 2, plain: 2, cross: 1 }, air: { c: '#e4b0ff', n: 34, s: 0.011, vy: -0.07, wob: 0.3, glow: 1 } };
  B[17] = { id: 'cellars', band: 1, name: 'The Abbot’s Cellars', desc: 'The monks swore to give up everything but one thing. It is four miles long and mostly red.',
    wall: '#7c2e62', floor: '#6a4a5c', ceil: '#3a1a34', trim: '#94487a', fog: '#200a24', torch: '#b4ee88', ambient: 0.28,
    propset: ['caskrack', 'bottlerack', 'winepress', 'demijohn', 'tasting'], solid: ['caskrack', 'bottlerack', 'winepress', 'demijohn', 'tasting'], music: { root: 38, scale: [0, 2, 3, 5, 7, 9, 10], tempo: 76, mood: 'swaying' },
    layouts: { gallery: 2.4, hall: 2.2, twin: 1.6, spiral: 1.4, hub: 1, rooms: 1, cavern: 0, lair: 0.3, cells: 0.4, maze: 0.8 }, arenas: { nave: 3, pillars: 2, cross: 1 }, air: { c: '#d8ff9a', n: 24, s: 0.008, vy: 0.03, wob: 0.34, glow: 1.1 } };

  /* ---------- the locals. hp * dmg * speed / 0.6 is about 1 for an ordinary one, a little less on the first ten floors ---------- */
  const list = [
    /* 16 The Pets' Corner: small, keen, forgiving up to a point */
    { id: 'petscorner_terrier', name: 'Good boy', tag: 'still has the stick', family: 'undead', biome: 16, hp: 1.05, dmg: 0.63, speed: 0.8, armour: 0.3, type: 'phys', res: { fire: -15, venom: 20 }, weight: 1.2, pack: [1, 2], traits: ['swift'],
      desc: 'You threw it in 1881 and went indoors. He has found it, and he has found you.' },
    { id: 'petscorner_budgie', name: 'Talking budgerigar', tag: 'key witness', family: 'beast', biome: 16, hp: 0.68, dmg: 0.63, speed: 0.9, armour: 0.2, type: 'phys', res: { storm: -20, frost: -10 }, weight: 0.9, pack: [1, 2], traits: ['evasive'],
      desc: 'Eleven years, one phrase: “What are you doing with that, Edith?” It was a great help to the police.' },
    { id: 'petscorner_tortoise', name: 'Elderly tortoise', tag: 'was only asleep', family: 'beast', biome: 16, hp: 1.48, dmg: 0.92, speed: 0.4, armour: 1.2, type: 'phys', res: { frost: -20, venom: 20 }, weight: 0.8, pack: [1, 1], traits: ['armoured'],
      desc: 'Buried one October by a family in a hurry. Woke up in March, and has been walking back to discuss it.' },
    { id: 'petscorner_hamster', name: 'Replacement hamster', tag: 'third of that name', family: 'undead', biome: 16, hp: 0.74, dmg: 0.52, speed: 1.0, armour: 0.4, type: 'phys', res: { fire: -15 }, weight: 1.3, pack: [1, 2], traits: ['swift'],
      desc: 'The children never noticed. He noticed.' },
    { id: 'petscorner_duchess', name: 'The Duchess', tag: 'eight down, one to go', family: 'beast', biome: 16, boss: true, hp: 1.04, dmg: 1.0, speed: 0.6, armour: 0.7, type: 'phys', res: { shadow: 30, frost: -15 }, weight: 1, pack: [1, 1], traits: ['swift', 'enraging'],
      desc: 'Eight stones, all of them hers. The ninth is blank, and she has pushed it across to you.' },

    /* 17 The Abbot's Cellars: large, unsteady, sentimental */
    { id: 'cellars_friar', name: 'Merry friar', tag: 'two vows down', family: 'heretic', biome: 17, hp: 1.32, dmg: 1.24, speed: 0.55, armour: 0.5, type: 'phys', res: { fire: -25, venom: 25 }, weight: 1.2, pack: [1, 3], traits: ['stunning'],
      desc: 'Took three vows. Cannot tell you which, at this hour, or say “vows”.' },
    { id: 'cellars_cask', name: 'Thirsty cask', tag: 'there is one in every row', family: 'construct', biome: 17, hp: 1.68, dmg: 1.3, speed: 0.42, armour: 1.2, type: 'phys', res: { fire: -25, venom: 60, frost: 15 }, weight: 0.8, pack: [1, 2], traits: ['draining'],
      desc: 'Holds two hundred gallons, or six novices. The cellar book says wine. The cellar book is being polite.' },
    { id: 'cellars_grapes', name: 'Bunch of sour grapes', tag: 'never picked', family: 'aberration', biome: 17, hp: 0.96, dmg: 0.95, speed: 0.75, armour: 0.2, type: 'venom', res: { venom: 50, fire: -20, frost: -15 }, weight: 1.1, pack: [1, 2], traits: ['splitting'],
      desc: 'Left on the vine at the last harvest. Says it never wanted to be wine, and says it often.' },
    { id: 'cellars_spirit', name: 'Vintage spirit', tag: 'a good year for dying', family: 'undead', biome: 17, hp: 1.02, dmg: 1.3, speed: 0.6, armour: 0.2, type: 'frost', res: { frost: 40, shadow: 25, storm: -25 }, weight: 0.9, pack: [1, 2], traits: ['phasing', 'chilling'],
      desc: 'Laid down in 1652 and never got up. Finds you young, earthy, and a little short in the finish.' },
    { id: 'cellars_abbot', name: 'The Abbot', tag: 'nicely steeped', family: 'undead', biome: 17, boss: true, hp: 1.12, dmg: 1.18, speed: 0.5, armour: 0.9, type: 'phys', res: { venom: 50, fire: -25 }, weight: 1, pack: [1, 1], traits: ['stunning', 'summoner'],
      desc: 'Fell into the great cask on a feast day. They threw him a rope. He asked for a cup.' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  /* ---------- meetings ---------- */
  let biome = 16;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  meet('shoebox', 'shoebox', 'A small funeral', { light: [0.7, 2.4, 0.6, '#ff9ccc', 0.05], again: 'The same two children, the same shoebox. “He was only asleep,” says the girl. “He was very cross about it.”' },
    'Two dead children are burying a shoebox. “You do this for a living,” says the girl. “Say something.”', 0,
    pick('Say a few words', { win: ['“He was small, he ran a great deal, and he got nowhere.” They agree that this was exactly him. There is a collection.', { xp: 3, marrow: 3 }] }),
    pick('Check that he is really dead', { odds: 55, help: ['luck', 28],
      win: ['Asleep, on a bed of sunflower seeds and small change. You put the lid back, and the change does not go with it.', { gold: 9, heal: 10 }],
      lose: ['He was asleep. He is not now, and neither are the two who had the name before him.', { fight: { who: 'petscorner_hamster', n: 3, name: 'Previous hamster', hp: 0.7, pay: 1.3 } }] }),
    pick('Say that he has gone to a farm', { win: ['“So did our dog,” says the boy. “And Father.” They look at you with new respect.', { buff: ['A white lie', 'paw', 3, [['luck', 'add', 8], ['allDamage', 'more', 6]]] }] }));
  meet('fetch', 'fetch', 'A dog with a ball', { light: [0.6, 2.4, 0.6, '#ff9ccc', 0.05], again: 'He has brought the ball back. He has brought some other things as well, and laid them out in a row.' },
    'A dead dog drops a ball at your feet and takes four steps back. It is not, when you look, entirely a ball.', 0,
    pick('Throw it', { win: ['He is gone for a while. He comes back with the ball, a purse, and most of the man who owned the purse.', { gold: 4, marrow: 2 }] }),
    pick('Only pretend to throw it', { odds: 46, help: ['finesse', 34],
      win: ['He runs. He is still running. He has left you the hole that he was guarding.', { loot: 'cache', marrow: 4, gone: 1 }],
      lose: ['He looks at your hand. He looks at you. Something goes out of his eyes, and then something else comes in.', { fight: { who: 'petscorner_terrier', rank: 'elite', name: 'A dog who knows' } }] }),
    pick('Throw it down the stairs', { cost: { life: 8 }, win: ['You both go after it. It is a long way down, and he has never been happier.', { skip: 1 }] }));
  meet('birdcage', 'birdcage', 'A cage with a cloth on it', { light: [0.8, 2.2, 0.5, '#ffd0a0', 0.05] },
    'A birdcage with a cloth over it. Somebody under the cloth is reading out names, and has just got to yours.', 1,
    pick('Ask it who did it', { odds: 50, help: ['wit', 32],
      win: ['“The nephew,” it says. “Third flagstone.” It has waited nine years for somebody to ask.', { marrow: 5, gold: 8 }],
      lose: ['It does the voice, and then the scream. It does the scream very well. Friends of the family come running.', { fight: { who: 'petscorner_budgie', n: 3, name: 'Another witness', hp: 0.7, pay: 1.3 } }] }),
    pick('Straighten the cloth', { win: ['“Night night, Edith,” it says. On the floor there are seeds, and a ring that somebody took off in a hurry.', { gold: 3, xp: 3 }] }),
    pick('Teach it something new', { cost: { gold: 4 }, win: ['It takes an hour. Now it rides on your hat and says “Is that all”, and people lose heart.', { buff: ['A heckler of your own', 'feather', 4, [['critChance', 'add', 6], ['allDamage', 'more', 7]]] }] }));
  meet('tins', 'tins', 'The lady with the tins', { light: [0.7, 2.6, 0.7, '#ffb0b0', 0.06], again: 'The lady with the tins. She has put out twenty saucers this time, and she is looking at you, and at the twentieth.' },
    'An old woman is putting saucers down in the dark, nineteen of them. “They only come if I call,” she says. “Shall I?”', 1,
    pick('Let her call them', { odds: 52, help: ['luck', 30],
      win: ['They come out from under everything, and sit on you until you are warm. It is an hour before you may get up.', { heal: 45, xp: 3 }],
      lose: ['They come. It has been a long time since the last tin, and nobody is particular.', { fight: { who: ['petscorner_hamster', 'petscorner_terrier'], n: 2, name: 'Somebody hungry', hp: 0.8, pay: 1.6 } }] }),
    pick('Help with the saucers', { win: ['Nineteen, each with a name on it. She lets you lick the spoon.', { heal: 11, xp: 2 }] }),
    pick('Buy a tin for yourself', { cost: { gold: 5 }, win: ['The label says fish. The fish would like that looked into. Your coat has never been so glossy.', { buff: ['A glossy coat', 'paw', 5, [['maxHp', 'more', 8], ['moveSpeed', 'inc', 15]]] }] }));

  biome = 17;
  meet('tasting', 'tasting3', 'A tasting', { light: [0.8, 2.4, 0.6, '#8cf06a', 0.05], again: 'The same monk, the same three cups. He has forgotten which one was Brother Anselm, and so has Brother Anselm.' },
    'A blindfolded monk has poured three cups. “One is the 1640,” he says. “One is vinegar. One is Brother Anselm.”', 1,
    pick('Take the one on the left', { odds: 42, help: ['luck', 34],
      win: ['The 1640. Plums, smoke, and having got away with something.', { heal: 25, buff: ['The good stuff', 'flask', 5, [['allDamage', 'more', 10], ['maxHp', 'more', 6]]] }],
      lose: ['Vinegar. You tell him that it is lovely. He writes this down, and pours you another.', { hurt: 9, xp: 3 }] }),
    pick('Say that you are working', { win: ['“So was Anselm,” he says, and finds you a piece of cheese that is older than the chapel.', { heal: 11, xp: 2 }] }),
    pick('Drink all three', { cost: { life: 10 }, win: ['Plums, vinegar, and a quiet man who loved his garden. You know every door in the place now, and most of the psalms.', { map: 1, xp: 8 }] }));
  meet('lent', 'lent', 'A voice in a cask', { again: 'The same cask, the same straw. “I did look out once,” says the voice. “I did not care for it.”' },
    '“Is it still Lent?” says a voice inside a cask. There is a straw coming out of the bung. “I came in here for Lent.”', 1,
    pick('Tell him that it is over', { odds: 50, help: ['wit', 32],
      win: ['The lid lifts. A very pink man climbs out, asks which Lent, and gives you his savings, since he seems to have been dead.', { gold: 9, marrow: 6, gone: 1 }],
      lose: ['“Whose turn is it, then?” he says. He is not on his own in there. He never said that he was.', { fight: { who: 'cellars_friar', n: 2, name: 'Pink friar', hp: 0.8, pay: 1.5 } }] }),
    pick('Tell him that it has just begun', { win: ['A long sigh. A hand comes up and gives you something to look after until Easter.', { marrow: 3, xp: 3 }] }),
    pick('Share the straw', { win: ['By the end you have told him everything, and he has told you where the abbot keeps it.', { heal: 22, gold: 7, curse: ['A little merry', 'flask', 2, [['moveSpeed', 'inc', -15], ['critChance', 'add', -3]]] }] }));
  meet('angelshare', 'angelshare', 'The angel’s share', { light: [0.9, 2.6, 0.7, '#fff0b0', 0.05] },
    'A small fat angel is asleep on a cask, with the tap in its mouth. It has come for two parts in every hundred.', 1,
    pick('Wake it up', { odds: 48, help: ['resolve', 34],
      win: ['It sits up, sees the time, and blesses everything within reach. You are within reach. So is the tap.', { ward: 22, xp: 5, marrow: 4 }],
      lose: ['It wakes badly. For a small angel, it is a remarkable number of elbows.', { hurt: 13 }] }),
    pick('Turn off the tap', { win: ['It smiles in its sleep. A feather comes loose, and somebody’s tithe falls out from behind it.', { gold: 4, xp: 3 }] }),
    pick('Pay its tithe for it', { cost: { gold: 8 }, win: ['You sign the form with a cross, as you always have. Up there they take this for piety.', { buff: ['Good with the angels', 'wing', 5, [['dodge', 'add', 6], ['resAll', 'add', 8], ['luck', 'add', 6]]] }] }));
  meet('treading', 'treading', 'The treading vat', {},
    'Four pairs of feet are treading grapes in a vat. You look twice. There is nobody on top of them.', 2,
    pick('Take your boots off and join in', { cost: { life: 9 }, win: ['Left, right, left. They are strict about the left. Nobody has led you so firmly since your wedding.', { buff: ['In step', 'boots', 5, [['attackSpeed', 'more', 9], ['moveSpeed', 'inc', 15]]] }] }),
    pick('See what is at the bottom', { odds: 52, help: ['finesse', 32],
      win: ['Skins, pips, and a great many toe rings.', { gold: 12, marrow: 4 }],
      lose: ['You have been stepped on by professionals.', { hurt: 12, xp: 2 }] }),
    pick('Clap in time', { win: ['They get faster, finish on a jump, and stand there steaming. You throw them a coin. They kick back two.', { gold: 3, xp: 3 }] }));
})(typeof window !== 'undefined' ? window : globalThis);
