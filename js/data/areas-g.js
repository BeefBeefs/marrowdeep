/* The last place there is to die: 28, floor 200, where the knocking comes from. `bottom: true` puts it there and nowhere else (js/endgame.js),
   which is also why it has no boss of its own: whoever knocked is in js/data/endgame.js. All of the graves are yours.
   The words of a meeting are explained in js/data/encounters.js. Art: js/gfx/areas-g.js, js/gfx/areas-g-sprites.js (which also draws 'the_knocker' and 'you_before'). */
(function (root) {
  'use strict';
  const MD = root.MD; if (!MD.DATA.biomes && typeof require === 'function') { require('./biomes.js'); require('./enemies.js'); }
  const B = MD.DATA.biomes, E = MD.DATA.enemies = MD.DATA.enemies || {}, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[28] = { id: 'bottom', bottom: true, name: 'Six feet under it all', desc: 'All the graves are yours. The stones say the same thing, the flowers cost the same, and none of the lids is shut.',
    wall: '#34323f', floor: '#2c2a34', ceil: '#24222c', trim: '#5a5d6c', fog: '#050c0e', torch: '#63d3b4', ambient: 0.2,
    propset: ['yourstone', 'spaderow', 'yourlid', 'looseflame', 'yourcoat'], solid: ['yourstone', 'spaderow', 'yourlid', 'looseflame', 'yourcoat'], music: { root: 31, scale: [0, 2, 3, 5, 7, 8, 11], tempo: 46, mood: 'final' },
    layouts: { church: 3, street: 2.4, gallery: 2, hall: 1.6, cloister: 1, rooms: 0.6, loop: 0.3, hub: 0.3, maze: 0, cavern: 0, lair: 0, cells: 0, spiral: 0, comb: 0, twin: 0.3, ravine: 0 },
    arenas: { nave: 3, ossuary: 2, crown: 0, theatre: 0 }, air: { c: '#7af0d0', n: 38, s: 0.01, vy: -0.09, wob: 0.24, glow: 1.3 } };

  /* ---------- the locals, measured against the hotel (floors 71 to 80) ---------- */
  const list = [
    { id: 'bottom_coffin', name: 'Returned coffin', tag: 'one careless owner', family: 'construct', biome: 28, hp: 1.66, dmg: 2.08, speed: 0.44, armour: 1.2, type: 'phys', res: { fire: -25, shadow: 35 }, weight: 1, pack: [1, 2], traits: ['armoured'],
      desc: 'You kicked your way out of it and never looked back. It has been looking for you since.' },
    { id: 'bottom_flowers', name: 'Bunch of cheap flowers', tag: 'reduced to clear', family: 'aberration', biome: 28, hp: 0.95, dmg: 1.65, speed: 0.76, armour: 0.2, type: 'venom', res: { venom: 50, fire: -25, frost: -15 }, weight: 1.1, pack: [2, 3], traits: ['splitting'],
      desc: 'The same bunch on every grave you had. They have noticed that you never said thank you.' },
    { id: 'bottom_worm', name: 'Regular', tag: 'the usual, please', family: 'beast', biome: 28, hp: 1.38, dmg: 1.84, speed: 0.6, armour: 0.3, type: 'phys', res: { venom: 30, storm: -20, frost: -15 }, weight: 1, pack: [1, 2], traits: ['draining'],
      desc: 'Has had you more often than anybody. Thought the last one was a little dry.' },
    { id: 'bottom_spades', name: 'Retired spade', tag: 'there has been a meeting', family: 'construct', biome: 28, hp: 1.09, dmg: 1.84, speed: 0.72, armour: 0.9, type: 'phys', res: { storm: -25, venom: 40, shadow: 15 }, weight: 1, pack: [1, 3], traits: ['swift'],
      desc: 'You left one at the bottom of every hole. It was only a matter of time before they got talking.' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  /* ---------- meetings ---------- */
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: null, need: { floor: 151 } }, o); };

  meet('maudflowers', 'maudflowers', 'Maud, with the flowers', { light: [0.6, 2.8, 0.8, '#ffb060', 0.08], again: 'Maud, with a new crate. “You’re early,” she says. “I haven’t finished the last one.”' },
    'Maud is putting flowers on a grave of yours, out of a crate. “They come in hundreds,” she says. “I do all of them.”', 0,
    pick('Ask her what you owe her', { win: ['“Nothing. You’d have done mine.” She looks at your spade for a while. “Badly,” she says, and shares her tea.', { heal: 20, xp: 5 }] }),
    pick('Ask her who digs them', { odds: 52, help: ['wit', 32],
      win: ['“You do,” she says. “Every one. I only ever do the flowers.” She gives you what she found in the pockets.', { marrow: 14, xp: 8, gold: 6 }],
      lose: ['“You do,” she says. Behind you, several of the people who had to watch clear their throats.', { fight: { who: 'bottom_spades', n: 2, name: 'Somebody who watched', hp: 0.8, pay: 1.6 } }] }),
    pick('Buy a bunch for whoever is next', { cost: { gold: 10 }, win: ['She writes the card for you. It has your name at the top and at the bottom, which saves time.', { buff: ['Somebody cares', 'leaf', 'run', [['maxHp', 'more', 10], ['allDamage', 'more', 8]]] }] }));
  meet('nextplot', 'nextplot', 'The last one in the row', { light: [0.5, 2.6, 0.8, '#63d3b4', 0.06] },
    'The last grave in the row is open, with the lid still on. The stone says what they all say. The flowers are fresh.', 0,
    pick('Try it for size', { win: ['You lie down on the lid. It fits. You have not been this comfortable in years, so you get up again quickly.', { heal: 14, xp: 4 }] }),
    pick('Knock on the lid', { odds: 48, help: ['resolve', 32],
      win: ['Three knocks come back. Then the lid opens an inch, and somebody hands you up your own purse.', { gold: 18, marrow: 10 }],
      lose: ['“Taken,” says the coffin, and gets up to show you.', { fight: { who: 'bottom_coffin', rank: 'elite', name: 'An occupied one', pay: 1.5 } }] }),
    pick('Fill it in', { cost: { life: 9 }, win: ['It takes an hour, and it is the only one down here that is properly shut. You are a little proud of it.', { buff: ['One grave fewer', 'spade', 'run', [['damageTaken', 'more', -7], ['attackDamage', 'more', 8], ['spellDamage', 'more', 8]]] }] }));
})(typeof window !== 'undefined' ? window : globalThis);
