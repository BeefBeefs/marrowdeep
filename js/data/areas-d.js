/* Two more places to die, for people who thought they had seen the bottom: 22 The Nursery (floors 61 to 70) and 23 The Last Hotel (71 to 80).
   Same shapes as js/data/biomes-more.js: `band` is which ten floors, the run's seed picks among everything that shares a band.
   `solid` names the furniture that blocks the way. Also here: who lives there and who is met there (words as in js/data/encounters.js).
   One pair of meetings belongs together: nightbar -> hotelbill (#tab). Art: js/gfx/areas-d.js, js/gfx/areas-d-sprites.js. */
(function (root) {
  'use strict';
  const MD = root.MD, B = MD.DATA.biomes, E = MD.DATA.enemies, D = MD.DATA.encounters = MD.DATA.encounters || {};

  B[22] = { id: 'nursery', band: 6, name: 'The Nursery', desc: 'Nobody ever grew up here, except the things under the beds.',
    wall: '#7ab0d4', floor: '#8a5a52', ceil: '#4a4a66', trim: '#e6dcc4', fog: '#0e1430', torch: '#ffe0a4', ambient: 0.3,
    propset: ['toybox', 'letterblocks', 'nightlight', 'chewedcot', 'dollshouse'], solid: ['toybox', 'letterblocks', 'nightlight', 'chewedcot', 'dollshouse'],
    music: { root: 48, scale: [0, 2, 4, 7, 9, 10], tempo: 76, mood: 'lullaby' },
    layouts: { cells: 2.6, rooms: 2.2, twin: 1.6, maze: 1.6, hub: 1.4, hall: 0.5, cavern: 0, lair: 0.4 }, arenas: { plain: 2, cross: 2, rotunda: 1 }, air: { c: '#ffeeb0', n: 28, s: 0.009, vy: 0.03, wob: 0.14, glow: 1.1 } };
  B[23] = { id: 'hotel', band: 7, name: 'The Last Hotel', desc: 'Nine hundred rooms, attentive staff, and no recorded departures.',
    wall: '#10526c', floor: '#c4662c', ceil: '#241c22', trim: '#d8a24a', fog: '#040f18', torch: '#ffcc90', ambient: 0.25,
    propset: ['luggagecart', 'receptiondesk', 'decolamp', 'parlourpalm', 'roomservice'], solid: ['luggagecart', 'receptiondesk', 'decolamp', 'parlourpalm', 'roomservice'],
    music: { root: 39, scale: [0, 2, 3, 5, 6, 7, 10], tempo: 92, mood: 'after hours' },
    layouts: { gallery: 3, cells: 2.8, loop: 1.6, hall: 1.4, spiral: 1.2, twin: 1, cavern: 0, lair: 0.2, maze: 0.8 }, arenas: { rotunda: 2, pillars: 2, nave: 2 }, air: { c: '#ffd9a0', n: 22, s: 0.008, vy: 0.05, wob: 0.1, glow: 1 } };

  const list = [
    /* 22 The Nursery: soft to the touch, and that is all that can be said for it */
    { id: 'nursery_bear', name: 'Much-loved bear', tag: 'will not be put down', family: 'construct', biome: 22, hp: 1.12, dmg: 1.11, speed: 0.6, armour: 0.5, type: 'phys', res: { fire: -35, venom: 60, frost: 20 }, weight: 1.1, pack: [1, 3], traits: ['splitting'],
      desc: 'Somebody loved him to pieces. Somebody else sewed the pieces together, and not all of them were bear.' },
    { id: 'nursery_jack', name: 'Jack-in-the-box', tag: 'any minute now', family: 'demon', biome: 22, hp: 0.81, dmg: 1.34, speed: 0.75, armour: 0.7, type: 'fire', res: { fire: 40, storm: -20 }, weight: 1.1, pack: [1, 3], traits: ['swift', 'stunning'],
      desc: 'You know exactly what he is going to do. That is the worst part, and he knows it.' },
    { id: 'nursery_horse', name: 'Rocking horse', tag: 'fed by hand, up to the elbow', family: 'construct', biome: 22, hp: 1.08, dmg: 1.15, speed: 0.75, armour: 0.9, type: 'phys', res: { venom: 60, fire: -25, frost: 15 }, weight: 1, pack: [1, 3], traits: ['evasive', 'enraging'],
      desc: 'The paint is original, and so is the saddle. The teeth are a collection, and he is still collecting.' },
    { id: 'nursery_underbed', name: 'The thing under the bed', tag: 'told you so', family: 'aberration', biome: 22, hp: 1.6, dmg: 1.25, speed: 0.45, armour: 1.2, type: 'shadow', res: { shadow: 60, fire: -20 }, weight: 0.8, pack: [1, 2], traits: ['thorned', 'cursing'],
      desc: 'Outgrew the space under the bed years ago. It took the bed with it, for the look of the thing.' },
    { id: 'nursery_nanny', name: 'Nanny', tag: 'will count to three', family: 'undead', biome: 22, boss: true, hp: 1.27, dmg: 1.48, speed: 0.6, armour: 1.1, type: 'shadow', res: { shadow: 40, venom: 40, storm: -20 }, weight: 1, pack: [1, 1], traits: ['stunning', 'summoner'],
      desc: 'Raised nine generations of the family, the last four from the churchyard. She will not ask you twice.' },

    /* 23 The Last Hotel: excellent service, all of it aimed at you */
    { id: 'hotel_bellhop', name: 'Bellhop', tag: 'travels light', family: 'undead', biome: 23, hp: 1.11, dmg: 1.48, speed: 0.8, armour: 0.7, type: 'phys', res: { shadow: 30, venom: 40, storm: -20 }, weight: 1.2, pack: [2, 3], traits: ['swift'],
      desc: 'Lost his head on the service stairs in 1924. He put it with the luggage, and has carried it up ever since.' },
    { id: 'hotel_maid', name: 'Chambermaid', tag: 'turndown service', family: 'aberration', biome: 23, hp: 1.01, dmg: 1.53, speed: 0.8, armour: 0.6, type: 'shadow', res: { shadow: 50, fire: -20 }, weight: 1.1, pack: [1, 3], traits: ['phasing', 'draining'],
      desc: 'The big key opens rooms. The small one opens guests. She has never once mixed them up by accident.' },
    { id: 'hotel_lift', name: 'The lift', tag: 'going down', family: 'construct', biome: 23, hp: 1.85, dmg: 1.93, speed: 0.45, armour: 1.9, type: 'phys', res: { venom: 80, fire: 20, storm: -35 }, weight: 0.8, pack: [1, 2], traits: ['armoured', 'stunning'],
      desc: 'Takes eight persons. It has taken six since Easter, and not one of them has asked to get out.' },
    { id: 'hotel_bather', name: 'Long-stay guest', tag: 'in the bath since 1911', family: 'undead', biome: 23, hp: 1.59, dmg: 1.43, speed: 0.6, armour: 1.0, type: 'frost', res: { frost: 60, venom: 30, storm: -30 }, weight: 0.9, pack: [1, 2], traits: ['chilling', 'enraging'],
      desc: 'The water went cold in 1912. He is waiting for a towel, and you look absorbent.' },
    { id: 'hotel_manager', name: 'The Night Manager', tag: 'please ring once', family: 'demon', biome: 23, boss: true, hp: 1.58, dmg: 1.64, speed: 0.6, armour: 1.4, type: 'shadow', res: { shadow: 50, fire: 40, frost: -20 }, weight: 1, pack: [1, 1], traits: ['stunning', 'summoner', 'draining'],
      desc: 'Checkout is at eleven. In all his years behind the desk he has never said eleven what.' }
  ];
  for (const e of list) E[e.id] = Object.assign({ boss: false }, e);

  let biome = 22;
  const pick = (label, o) => { const c = Object.assign({ label }, o); for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]); return c; };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  /* ==================== 22 The Nursery ==================== */
  meet('storytime', 'storytime', 'Somebody who cannot sleep', { light: [0.8, 2.4, 0.6, '#ffd968', 0.03], again: 'The same nine eyes over the same blanket. “It’s you,” it whispers. “There was a man here. I saw his boots.”' },
    '“There’s a man in the corridor,” whispers something with nine eyes, from under the covers. “Has he gone?”', 0,
    pick('Say that he has gone', { win: ['It breathes out. You tiptoe past yourself, and leave the door open a crack.', { heal: 11, xp: 3 }] }),
    pick('Read it a story', { odds: 48, help: ['wit', 34],
      win: ['The one about the gravedigger. It is asleep before the second body. It had been lying on all of this.', { marrow: 13 }],
      lose: ['You did the voices. It has called for its big brother.', { fight: { who: 'nursery_underbed', rank: 'elite', name: 'Big brother', hp: 0.85 } }] }),
    pick('Check under the bed for it', { cost: { life: 9 }, win: ['Fluff, one slipper, and the last four people who said that there was nothing under here.', { gold: 8, loot: 'cache' }] }));
  meet('teaparty', 'teaparty', 'A tea party', { again: 'The tea party again. Your chair is still out. The bear pours you some more of the nothing.' },
    'A bear, a doll and a skull are having tea. The bear pours. Nothing comes out, and everybody says thank you.', 0,
    pick('Drink up', { win: ['You drink nothing at all, with one finger out. It is the best cup you have had down here.', { heal: 13, mana: 30, xp: 2 }] }),
    pick('Ask what is really in the pot', { odds: 50, help: ['luck', 28],
      win: ['The bear looks both ways, and lifts the lid. It is where they keep the valuables.', { gold: 15, marrow: 4 }],
      lose: ['The doll puts her cup down. It had all been going so well.', { fight: { who: ['nursery_bear', 'nursery_jack'], n: 2, name: 'Offended guest', hp: 0.8, pay: 1.4 } }] }),
    pick('Take the last biscuit', { win: ['Nobody says a word. They all look at the crumbs. It is a very good biscuit.', { buff: ['The last biscuit', 'heart', 4, [['maxHp', 'more', 13]]], curse: ['Bad manners', 'eye', 4, [['luck', 'add', -8]]] }] }));
  meet('smallhouse', 'smallhouse', 'A doll’s house', { light: [0.8, 2.6, 0.7, '#ffd890', 0.03] },
    'A doll’s house stands open. A small gravedigger is in the hall, beside a smaller doll’s house. It looks up.', 1,
    pick('Walk it down the stairs', { cost: { life: 11 }, win: ['You walk it down two floors with one finger. You let go. Then whatever had hold of you does.', { skip: 1 }] }),
    pick('Put it to bed', { win: ['You tuck it in. A long way up, somebody turns the light down, and is very quiet with the door.', { heal: 15, xp: 2 }] }),
    pick('Open the smaller one', { odds: 46, help: ['luck', 30],
      win: ['Inside it there is a smaller one, and inside that is what somebody had been saving up for.', { gold: 10, loot: 'chest' }],
      lose: ['The ceiling comes off. Somebody looks in, and has a poke at you.', { hurt: 14 }] }));
  meet('naughtycorner', 'naughtycorner', 'The naughty corner', { again: 'The demon, still facing the wall. “Don’t look at me,” it says. “They add a year every time.”' },
    'A demon as big as a wardrobe is facing the wall. “I know what I did,” it says. “Four hundred years to go.”', 1,
    pick('Let it off early', { odds: 50, help: ['resolve', 30],
      win: ['“Really?” it says. It leaves you both horns. It will not be needing them, now that it is good.', { marrow: 14, gone: 1 }],
      lose: ['Somebody says that nobody told it to move. Somebody says that nobody told you to talk.', { fight: { who: ['nursery_horse', 'nursery_jack'], n: 2, name: 'Nanny’s favourite', hp: 0.8, pay: 1.4 } }] }),
    pick('Stand next to it', { win: ['Side by side, noses to the wall. It is the most thinking you have done in years.', { ward: 13, xp: 3 }] }),
    pick('Ask what it did', { win: ['It tells you. You take one step to the left. It had help, though, and they dropped things.', { xp: 4, marrow: 3 }] }));

  /* ==================== 23 The Last Hotel ==================== */
  biome = 23;
  meet('frontdesk', 'frontdesk', 'The front desk', { light: [0.9, 2.6, 0.7, '#ffc070', 0.03], again: 'The front desk. You are in the book again, one line further down. The clerk has kept your key warm.' },
    '“Name?” says the clerk, turning the book round. You are in it already, under Arrivals. There is no other heading.', 2,
    pick('Take a room with a view', { cost: { gold: 9 }, win: ['It looks out on you, asleep, in a room with a view. You have not slept so well since you were alive.', { heal: 60 }] }),
    pick('Cross yourself out', { odds: 46, help: ['finesse', 34],
      win: ['The ink is still wet. The clerk goes pale, turns two pages at once, and finds you a refund.', { gold: 11, marrow: 8 }],
      lose: ['He rings the bell. Somebody comes for your bags, and for the arms that go with them.', { fight: { who: 'hotel_bellhop', rank: 'elite', name: 'Your porter' } }] }),
    pick('Ask if there are any messages', { win: ['There are three, all of them from you. They say duck, duck, and never mind.', { xp: 4, marrow: 3 }] }));
  meet('wakeupcall', 'telephone', 'A wake-up call', { again: 'The telephone again. It rings once, stops, and waits to see who will be the bigger person.' },
    'A telephone is ringing on a small table. The cord was cut some time ago. It rings as if it can see you.', 1,
    pick('Answer it', { odds: 52, help: ['wit', 30],
      win: ['It is you, from a few floors down. You say where the trouble is, and tell yourself to stand up straight.', { map: 1, xp: 6 }],
      lose: ['It is your mother. She has a lot to say, and has had since the funeral to put it in order.', { curse: ['A long call', 'clock', 3, [['cooldownRate', 'inc', -16], ['attackSpeed', 'more', -5]]] }] }),
    pick('Let it ring', { win: ['It stops. Behind the nearest door somebody says “At last”, and goes back to being dead.', { heal: 9, xp: 3 }] }),
    pick('Order something hot', { cost: { gold: 8 }, win: ['It comes in eleven seconds, on a trolley, with nobody pushing it. You do not ask. You have seconds.', { heal: 30, buff: ['Room service', 'flask', 4, [['maxHp', 'more', 10], ['regenPct', 'add', 0.25]]] }] }));
  meet('nightbar', 'nightbar', 'The bar', { need: { not: '#tab' }, light: [0.9, 2.6, 0.8, '#ffc070', 0.03] },
    '“The usual?” says the barman. You have never been in here before. He is already pouring it.', 1,
    pick('Put it on the room', { win: ['It tastes of a summer that you never had. “No hurry,” he says, writing. “They always find you.”', { buff: ['The usual', 'vial', 4, [['allDamage', 'more', 14]]], flag: '#tab', next: ['hotelbill', 2] }] }),
    pick('Ask for a glass of water', { win: ['He has to go and find out. It comes with an umbrella in it and is, for down here, nearly water.', { heal: 12, xp: 2 }] }),
    pick('Something to forget with', { cost: { gold: 7 }, win: ['You cannot say what it was, or what you came in for. You feel marvellous, and you have a hat.', { mana: 100, buff: ['Somebody’s hat', 'helm', 5, [['luck', 'add', 14], ['critChance', 'add', 5]]] }] }));
  meet('hotelbill', 'hotelbill', 'The bill', { again: 'The waiter, out of breath. There has been a small addition. It is longer than the bill was.' },
    'A waiter has followed you down with a bill on a silver tray. The other end of it is still on the stairs.', 2,
    pick('Pay it', { cost: { gold: 9 }, win: ['He has to sit down. Nobody ever has, you see. He tells you what the others tried instead.', { xp: 7, buff: ['Paid in full', 'quill', 5, [['marrowGain', 'inc', 18], ['goldGain', 'inc', 18]]] }] }),
    pick('Query the peanuts', { odds: 47, help: ['wit', 34],
      win: ['“Eleven thousand peanuts,” he reads out, and stops, and hears it. He takes them off, with something for the shock.', { gold: 19 }],
      lose: ['He has a witness. She counted them as they went in.', { fight: { who: 'hotel_maid', rank: 'elite', name: 'The witness' } }] }),
    pick('Say that you are just looking', { win: ['He bows, and stands beside you while you look. After a while he lends you his handkerchief.', { heal: 8, xp: 3 }] }),
    pick('Settle up for the bar', { need: { flag: '#tab' }, win: ['One drink, one signature. The rest of the roll snaps back up the stairs, and shakes out who was in it.', { marrow: 16, clear: '#tab' }] }));
})(typeof window !== 'undefined' ? window : globalThis);
