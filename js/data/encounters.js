/* Marrowdeep encounters: who is waiting down there and what they want. js/encounters.js reads this.

   meet(id, art, name, o, text, idle, ...choices)
     art   sprite in js/gfx/encounter-art.js      idle  index of the choice an absent player makes: safe, free and mildly useful
     o     { in: biome 0-7 | none for anywhere, w: weight (10), need, only: true = never by chance, gone: leaves afterwards, light, again: text once met, or [text the second time, text from the third on] }
   pick(label, { need, cost, odds, help, win, lose })
     need  { stat: [key, n], floor, top, low (share of life), gold (kills' worth carried), voc, weapon, flask, runs, deaths, burials, flag, times, not }
           a missing stat, flask or purse shows the choice locked; anything else leaves it out
     cost  { gold, goldPct, marrow, life (% of maximum), flask }
     odds  percent to win, with help: [stat, most it can add]. No odds = win happens for certain
   outcome { t: text, marrow, gold, xp (all in ordinary kills of this floor), heal, hurt, ward, mana (% of maximum), boon: least rarity, draft, loot: drop kind,
             buff / curse: [name, icon, floors | 'run', mods], fight: { who, n, rank, name, hp, dmg, pay }, map, skip, revive, learn: { counter: n },
             flag / clear: open business kept in save.met until burial, next: [id, floors from now], gone }
   Every number in an outcome is printed on the button by the engine, so the odds and prices the player reads are the real ones. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.encounters = {};
  let biome = null;
  const pick = (label, o) => {
    const c = Object.assign({ label }, o);
    for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]);
    return c;
  };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: biome == null ? 10 : 22, text, idle, choices }, biome == null ? null : { in: biome }, o); };

  /* ==================== anywhere ==================== */

  meet('riddle', 'skull', 'A skull with a question', { light: [0.6, 2.4, 0.6, '#63d3b4', 0.05] },
    'A skull asks: what goes down every night and never learns?', 1,
    pick('Answer “a gravedigger”', { odds: 45, help: ['wit', 35],
      win: ['That is the right answer.', { xp: 9, marrow: 4 }],
      lose: ['That is the wrong answer.', { curse: ['Hummed at', 'skull', 2, [['critChance', 'add', -4]]] }] }),
    pick('Admit you do not know', { win: ['The skull rewards your honesty.', { xp: 4, marrow: 3 }] }),
    pick('Kick the skull away', { win: ['You find gold under its books.', { gold: 5, flag: '#kicked', gone: 1 }] }));
  meet('riddle2', 'skeleton', 'The skull you kicked', { w: 60, need: { flag: '#kicked', floor: 3 } },
    'It is back with a body and a spade.', 1,
    pick('Apologise', { odds: 55, help: ['luck', 25],
      win: ['It forgives you.', { marrow: 7, clear: '#kicked' }],
      lose: ['It attacks.', { clear: '#kicked', fight: { who: 'skeleton', rank: 'elite', name: 'The skull you kicked' } }] }),
    pick('Let it kick you', { win: ['It kicks you and leaves.', { hurt: 6, xp: 8, clear: '#kicked', gone: 1 }] }),
    pick('Kick it again', { win: ['It attacks.', { clear: '#kicked', fight: { who: 'skeleton', rank: 'elite', name: 'The skull you kicked', pay: 1.5 } }] }));

  meet('ferryman', 'ferryman', 'The ferryman', { need: { floor: 3 }, light: [0.8, 2.6, 0.7, '#ffcf7a', 0.08] },
    'A ferryman offers to take you down for a fare.', 3,
    pick('Pay the fare', { cost: { gold: 10 }, win: ['He takes you down.', { skip: 1, flag: '#ferry' }] }),
    pick('Ask for a free ride', { need: { flag: '#ferry', times: 3 }, win: ['He takes you down for free.', { skip: 1, clear: '#ferry' }] }),
    pick('Offer to row', { cost: { life: 10 }, win: ['You row for him.', { xp: 3, buff: ['Boatman’s shoulders', 'chain', 3, [['attackDamage', 'more', 12]]] }] }),
    pick('Wait with him', { win: ['You rest together.', { heal: 10, xp: 2, learn: { rests: 1 } }] }));

  meet('maud', 'maud', 'Maud, also a gravedigger', { need: { floor: 2 }, light: [0.5, 2.4, 0.6, '#ffb060', 0.1] },
    'Maud, another gravedigger, is already digging here.', 0,
    pick('Share the plot', { win: ['You each take half.', { marrow: 4 }] }),
    pick('Race her to the stairs', { win: ['The race is on.', { buff: ['Racing Maud', 'boots', 2, [['moveSpeed', 'inc', 25]]], next: ['maud2', 2], gone: 1 }] }),
    pick('Buy her spade', { cost: { gold: 12 }, win: ['She sells you her second one.', { buff: ['Maud’s second best', 'spade', 4, [['physDamage', 'more', 16], ['spellDamage', 'more', 16]]] }] }));
  meet('maud2', 'maud', 'Maud, waiting', { only: 1, light: [0.5, 2.4, 0.6, '#ffb060', 0.1] },
    'Maud has won the race and waits for you.', 0,
    pick('Admit defeat', { win: ['She shares her apple.', { heal: 8, xp: 5 }] }),
    pick('Claim you won', { odds: 35, help: ['luck', 30],
      win: ['She believes you.', { marrow: 12 }],
      lose: ['She laughs at you.', { curse: ['Laughed at', 'mask', 2, [['allDamage', 'more', -8]]] }] }),
    pick('Ask for a rematch', { win: ['The next race is on.', { buff: ['Racing Maud', 'boots', 2, [['moveSpeed', 'inc', 25]]], next: ['maud3', 2], gone: 1 }] }));
  meet('maud3', 'maudsnare', 'Maud, upside down', { only: 1 },
    'Maud hangs by one foot from a snare.', 0,
    pick('Cut her down', { win: ['She owes you a favour.', { marrow: 8, flag: '#maud', gone: 1 }] }),
    pick('Rob her', { win: ['You take her gold.', { gold: 18, flag: '#maudcross', gone: 1 }] }),
    pick('Eat her lunch first', { win: ['You eat, then cut her down.', { heal: 30, xp: 6, gone: 1 }] }));
  meet('maud4', 'maud', 'Maud owes you one', { w: 45, need: { flag: '#maud', floor: 4 }, light: [0.5, 2.4, 0.7, '#ffb060', 0.1] },
    'She wants to repay you.', 0,
    pick('Ask for a boon', { win: ['She lets you choose.', { draft: 1, clear: '#maud' }] }),
    pick('Drink her tea', { win: ['The tea is strong.', { heal: 45, mana: 100, map: 1, clear: '#maud' }] }),
    pick('Ask for marrow', { win: ['She pays in marrow.', { marrow: 14, clear: '#maud' }] }));
  meet('maud5', 'hole', 'A suspicious hole', { w: 45, need: { flag: '#maudcross', floor: 4 } },
    'Maud has dug a trap in front of you.', 0,
    pick('Step around it', { win: ['She pays you for noticing.', { xp: 5, marrow: 4, clear: '#maudcross' }] }),
    pick('Fall in', { cost: { life: 6 }, win: ['You fall a long way.', { skip: 1, clear: '#maudcross' }] }),
    pick('Return her gold', { cost: { gold: 12 }, win: ['She owes you a favour.', { flag: '#maud', clear: '#maudcross' }] }));

  meet('years', 'merchant', 'A buyer of years', { need: { floor: 2 }, light: [0.8, 2.4, 0.6, '#d9b25f', 0.04] },
    'A merchant buys years of your life.', 3,
    pick('Sell 1 year', { win: ['He takes 1 year.', { marrow: 9, flag: '#years', curse: ['A year short', 'hourglass', 'run', [['maxHp', 'more', -7]]] }] }),
    pick('Sell 5 years', { win: ['He takes 5 years.', { marrow: 30, flag: '#years', curse: ['Five years short', 'hourglass', 'run', [['maxHp', 'more', -28]]] }] }),
    pick('Buy a year', { cost: { gold: 16 }, win: ['You get somebody’s best year.', { buff: ['Somebody’s best year', 'hourglass', 'run', [['maxHp', 'more', 12]]] }] }),
    pick('Refuse', { win: ['He gives you a free sample.', { xp: 3, heal: 12 }] }));

  meet('knight', 'knight', 'A wounded knight', { need: { floor: 2, not: '#knight' } },
    'He is bleeding and asks for help.', 2,
    pick('Bandage him', { cost: { life: 8 }, win: ['He promises to repay you.', { xp: 5, flag: '#knight' }] }),
    pick('Give him a flask', { need: { flask: 1 }, cost: { flask: 1 }, win: ['He promises to repay you.', { xp: 9, marrow: 4, flag: '#knight' }] }),
    pick('Sit with him', { win: ['You rest together.', { heal: 8, xp: 3, learn: { rests: 1 } }] }),
    pick('Ask for his armour', { odds: 50, help: ['luck', 25],
      win: ['He gives it to you.', { gold: 6, buff: ['Second-hand plate', 'shield', 4, [['armour', 'inc', 35], ['damageTaken', 'more', -4]]] }],
      lose: ['He hits you with it.', { hurt: 12 }] }));
  meet('knight2', 'knightup', 'The knight, on his feet', { w: 55, need: { flag: '#knight', floor: 3 } },
    'The knight you helped can walk again.', 0,
    pick('Let him join you', { win: ['He comes along.', { buff: ['A grateful knight', 'sword', 4, [['allDamage', 'more', 12], ['damageTaken', 'more', -8]]], clear: '#knight', gone: 1 }] }),
    pick('Ask for marrow', { win: ['He pays you.', { marrow: 11, clear: '#knight' }] }),
    pick('Send him home', { win: ['He leaves you his pack.', { xp: 7, loot: 'cache', clear: '#knight', gone: 1 }] }));

  meet('cards', 'cards', 'A quiet game', { light: [0.6, 2.6, 0.8, '#ffcf7a', 0.1] },
    '4 dead men play cards and offer you a chair.', 3,
    pick('Bet gold', { cost: { gold: 8 }, odds: 45, help: ['luck', 28],
      win: ['You win.', { gold: 21, flag: '#cards' }],
      lose: ['You lose your bet.', {}] }),
    pick('Bet marrow', { cost: { marrow: 6 }, odds: 42, help: ['luck', 28],
      win: ['You win.', { marrow: 18, flag: '#cards' }],
      lose: ['You lose your bet.', {}] }),
    pick('Cheat', { need: { stat: ['finesse', 14] }, odds: 60, help: ['finesse', 30],
      win: ['You win.', { gold: 16, marrow: 5, flag: '#cards' }],
      lose: ['They notice and attack.', { fight: { who: ['skeleton', 'shambler', 'skeleton'], n: 3, name: 'Sore loser', hp: 0.7, pay: 1.3 } }] }),
    pick('Watch', { win: ['You learn the game.', { xp: 4, buff: ['A feel for the cards', 'dice', 3, [['luck', 'add', 6]]] }] }));
  meet('cards2', 'cards', 'Barred', { w: 40, need: { flag: '#cards', times: 3 }, light: [0.6, 2.6, 0.8, '#ffcf7a', 0.1] },
    'The card players do not want you back.', 0,
    pick('Leave', { win: ['They pay you to go.', { gold: 14, clear: '#cards' }] }),
    pick('Play 1 more hand', { cost: { gold: 20 }, odds: 42, help: ['luck', 30],
      win: ['You win a lot.', { gold: 60, boon: 1, clear: '#cards' }],
      lose: ['You lose your bet.', { clear: '#cards' }] }),
    pick('Knock the table over', { win: ['They attack.', { clear: '#cards', fight: { who: ['skeleton', 'shambler', 'shambler', 'skeleton'], n: 4, name: 'Card player', hp: 0.7, pay: 2 } }] }));

  meet('door', 'door', 'A locked door', {},
    'Something breathes behind it.', 1,
    pick('Pick the lock', { odds: 45, help: ['luck', 25],
      win: ['An old man gives you his box.', { gold: 9, marrow: 3, loot: 'cache' }],
      lose: ['An enemy comes out.', { fight: { rank: 'elite', name: 'What was behind the door' } }] }),
    pick('Knock', { win: ['Something knocks back.', { heal: 8, xp: 3 }] }),
    pick('Break it down', { need: { stat: ['might', 14] }, odds: 65, help: ['might', 30],
      win: ['You find a cupboard.', { gold: 7, marrow: 6 }],
      lose: ['The door hits you.', { hurt: 12 }] }),
    pick('Slide gold under it', { cost: { gold: 5 }, win: ['You get a key back.', { xp: 3, flag: '#key' }] }));
  meet('door2', 'door', 'The other side of the door', { w: 50, need: { flag: '#key', floor: 4 } },
    'Your key fits this locked door.', 0,
    pick('Use the key', { win: ['Somebody has a gift for you.', { draft: 1, clear: '#key' }] }),
    pick('Return the key', { win: ['Marrow comes out under the door.', { marrow: 13, clear: '#key' }] }),
    pick('Lock it twice', { win: ['You rest in safety.', { heal: 35, buff: ['Locked in', 'key', 3, [['damageTaken', 'more', -8]]], clear: '#key' }] }));

  meet('altar', 'altar', 'A thirsty altar', { light: [0.8, 2.8, 0.8, '#e2533a', 0.08] },
    'Its bowl is empty.', 3,
    pick('Give blood', { cost: { life: 18 }, win: ['The altar accepts.', { buff: ['Paid in blood', 'blood', 4, [['allDamage', 'more', 20]]], learn: { lowHpTime: 3 } }] }),
    pick('Give gold', { cost: { gold: 14 }, odds: 60, help: ['luck', 25],
      win: ['The altar accepts.', { boon: 0 }],
      lose: ['The altar only wanted blood.', {}] }),
    pick('Give a lot of blood', { need: { voc: 'flagellant' }, cost: { life: 45 }, win: ['The altar accepts.', { boon: 1, buff: ['Showing off', 'blood', 4, [['desperateDamage', 'more', 30]]] }] }),
    pick('Leave it empty', { win: ['You keep the altar company.', { ward: 12, xp: 2, learn: { shrines: 1 } }] }));

  meet('well', 'well', 'A wishing well', {},
    'A coin might grant a wish.', 1,
    pick('Drop a coin', { cost: { gold: 3 }, odds: 55, help: ['luck', 25],
      win: ['Your wish comes true.', { buff: ['Granted', 'star', 4, [['marrowGain', 'inc', 25], ['goldGain', 'inc', 25]]] }],
      lose: ['An arm throws it back.', { hurt: 6, gold: 3 }] }),
    pick('Shout into it', { win: ['The echo tells you the way.', { map: 1, xp: 3 }] }),
    pick('Climb down', { cost: { life: 10 }, win: ['The rope ends early and you fall.', { skip: 1 }] }));

  meet('mirror', 'mirror', 'A tall mirror', { light: [0.8, 2.2, 0.5, '#9ad4ff', 0.03] },
    'Your reflection looks healthier than you.', 3,
    pick('Swap places', { win: ['You take its place.', { heal: 70, curse: ['The wrong way round', 'eye', 3, [['attackSpeed', 'more', -10]]] }] }),
    pick('Break the mirror', { win: ['You sell the pieces.', { marrow: 9, curse: ['Seven years', 'brokenshield', 5, [['luck', 'add', -10], ['critChance', 'add', -3]]] }] }),
    pick('Challenge it', { win: ['Your reflection attacks.', { fight: { who: 'shade', rank: 'elite', name: 'You, but rested', pay: 1.5 } }] }),
    pick('Straighten your hat', { win: ['Your reflection approves.', { ward: 12, xp: 3 }] }));

  meet('hanged', 'hanged', 'A hanged man', {},
    'He greets you.', 1,
    pick('Cut him down', { odds: 62, help: ['finesse', 20],
      win: ['He joins you.', { buff: ['The hanged man', 'ghost', 2, [['minionCount', 'add', 1]]], gone: 1 }],
      lose: ['The ceiling falls on you.', { hurt: 12 }] }),
    pick('Ask about the view', { win: ['He describes the floor.', { map: 1, xp: 3 }] }),
    pick('Rob him', { win: ['You take his gold.', { gold: 9, curse: ['Tutted at', 'eye', 2, [['luck', 'add', -6]]] }] }));

  meet('ghostgirl', 'ghostgirl', 'A small ghost', { gone: 1, light: [0.6, 2.4, 0.7, '#9fd8e8', 0.05] },
    'She has lost her ball.', 0,
    pick('Give it back', { win: ['She thanks you.', { heal: 10, xp: 3 }] }),
    pick('Play with her', { win: ['She wins.', { xp: 9, curse: ['Out of breath', 'wing', 1, [['attackSpeed', 'more', -10]]] }] }),
    pick('Keep the ball', { win: ['Her mother starts to look for you.', { buff: ['A good ball', 'gem', 4, [['dodge', 'add', 7]]], flag: '#ball' }] }));
  meet('ghostmum', 'ghostmum', 'A tall ghost', { w: 55, gone: 1, need: { flag: '#ball', floor: 3 }, light: [1, 3, 0.9, '#9fd8e8', 0.05] },
    'She looks for her daughter’s ball.', 0,
    pick('Hand it over', { win: ['She thanks you.', { mana: 100, xp: 5, clear: '#ball' }] }),
    pick('Lie', { odds: 35, help: ['luck', 35],
      win: ['She believes you.', { marrow: 15, clear: '#ball' }],
      lose: ['She hears the ball and attacks.', { clear: '#ball', fight: { who: 'shade', rank: 'elite', name: 'Somebody’s mother', pay: 1.3 } }] }),
    pick('Praise her daughter', { need: { stat: ['wit', 12] }, win: ['She is proud.', { heal: 40, xp: 8, buff: ['A proud mother', 'moon', 3, [['damageTaken', 'more', -8]]], clear: '#ball' }] }));

  meet('taxman', 'clerk', 'A tax clerk', { need: { deaths: 5 }, light: [0.8, 2.2, 0.6, '#ffcf7a', 0.06] },
    'A clerk demands taxes on your deaths ({deaths}).', 2,
    pick('Pay', { cost: { gold: 8 }, win: ['Your papers are in order.', { buff: ['Fully stamped', 'scroll', 'run', [['marrowGain', 'inc', 10]]] }] }),
    pick('Dispute it', { odds: 40, help: ['wit', 40],
      win: ['He pays you back.', { gold: 20 }],
      lose: ['He starts an audit.', { curse: ['Under audit', 'scales', 4, [['goldGain', 'inc', -35]]] }] }),
    pick('Run away', { win: ['He does not follow you.', { xp: 2, buff: ['Fleeing the scene', 'footprints', 3, [['moveSpeed', 'inc', 20]]] }] }),
    pick('Send him a bill', { need: { voc: 'tollkeeper' }, win: ['He pays it.', { gold: 18, xp: 4 }] }));

  meet('owngrave', 'owngrave', 'A fresh grave', { need: { deaths: 3 } },
    'It has your name on it.', 2,
    pick('Lie down', { odds: 75, help: ['vigor', 20],
      win: ['You rest well.', { heal: 40, learn: { rests: 1 } }],
      lose: ['Somebody starts to fill it in.', { heal: 15, curse: ['Half buried', 'coffin', 2, [['moveSpeed', 'inc', -20], ['attackSpeed', 'more', -6]]] }] }),
    pick('Dig it up', { odds: 58, help: ['might', 25],
      win: ['You find your old belongings.', { marrow: 9, loot: 'chest' }],
      lose: ['Your old body attacks.', { fight: { who: 'shambler', rank: 'elite', name: 'You, from a while ago' } }] }),
    pick('Correct the date', { win: ['You find some marrow.', { xp: 4, marrow: 3 }] }),
    pick('Leave flowers', { need: { burials: 1 }, win: ['You pay your respects.', { marrow: 8, heal: 10 }] }));

  meet('campfire', 'campfire', 'A campfire', { w: 9, light: [0.4, 4, 1.4, '#ff9a48', 0.18] },
    'A stew cooks on an unattended fire.', 1,
    pick('Eat the stew', { odds: 68, help: ['vigor', 22],
      win: ['The stew is good.', { heal: 45, buff: ['Well fed', 'flame', 3, [['maxHp', 'more', 8]]] }],
      lose: ['The stew is bad.', { hurt: 10, curse: ['Stew', 'vial', 2, [['healPower', 'more', -25]]] }] }),
    pick('Warm your hands', { win: ['You rest.', { heal: 15, learn: { rests: 1 } }] }),
    pick('Search the pot', { win: ['You find a boot with gold.', { gold: 7, xp: 2 }] }));

  meet('dog', 'dog', 'A bone dog', { need: { not: '#dog' } },
    'A bone dog brings you a bone to throw.', 0,
    pick('Throw it', { odds: 55, help: ['luck', 25],
      win: ['It brings back something better.', { gold: 8, loot: 'chest' }],
      lose: ['It brings back the same bone.', { xp: 4, heal: 4 }] }),
    pick('Keep the bone', { win: ['You put it in your bag.', { marrow: 6 }] }),
    pick('Scratch its ear', { win: ['It likes you.', { heal: 6, xp: 2, flag: '#dog' }] }));
  meet('dog2', 'dog', 'The same dog', { w: 50, need: { flag: '#dog', floor: 3 } },
    'The bone dog has followed you.', 0,
    pick('Take it along', { win: ['It joins you.', { buff: ['A bone dog', 'bone', 3, [['minionCount', 'add', 1], ['minionDamage', 'inc', 15]]], clear: '#dog', gone: 1 }] }),
    pick('Say “fetch”', { win: ['It brings you loot.', { gold: 6, loot: 'cache', clear: '#dog' }] }),
    pick('Send it home', { win: ['It leaves you a rib.', { marrow: 11, clear: '#dog', gone: 1 }] }));

  meet('mimic', 'mimic', 'A living chest', { need: { floor: 2 } },
    'This chest looks alive.', 2,
    pick('Open it', { win: ['It attacks.', { fight: { who: 'reliquary', rank: 'elite', name: 'The chest', pay: 1.5 } }] }),
    pick('Feed it gold', { cost: { gold: 3 }, odds: 58, help: ['luck', 25],
      win: ['It spits out loot.', { gold: 13, loot: 'cache' }],
      lose: ['It bites you.', { hurt: 9 }] }),
    pick('Praise it', { win: ['It pays you.', { xp: 4, gold: 3, marrow: 2 }] }));

  meet('fiddler', 'fiddler', 'A dead fiddler', {},
    'He knows 1 tune and most of another.', 2,
    pick('Pay for the first', { cost: { gold: 5 }, win: ['He plays a fast tune.', { buff: ['A catchy tune', 'speed', 4, [['attackSpeed', 'more', 10], ['moveSpeed', 'inc', 10]]] }] }),
    pick('Ask for the second', { odds: 50, help: ['wit', 30],
      win: ['He remembers the ending.', { xp: 7, mana: 100, buff: ['A finished tune', 'moon', 4, [['cooldownRate', 'inc', 20], ['healPower', 'more', 10]]] }],
      lose: ['He forgets the ending.', { curse: ['An unfinished tune', 'hourglass', 2, [['cooldownRate', 'inc', -15], ['critChance', 'add', -3]]] }] }),
    pick('Listen', { win: ['He plays slowly.', { mana: 50, heal: 8, xp: 1 }] }));

  meet('scribe', 'scribe', 'A collector of last words', { need: { runs: 2 }, light: [0.7, 2, 0.5, '#ffcf7a', 0.08] },
    'A scribe wants to write down yours.', 1,
    pick('Say something noble', { odds: 45, help: ['wit', 35],
      win: ['He writes it down.', { xp: 13 }],
      lose: ['He has heard it before.', { xp: 2 }] }),
    pick('Read his book', { win: ['You learn how others died.', { xp: 2, buff: ['Forewarned', 'book', 2, [['damageTaken', 'more', -6]]] }] }),
    pick('Sign up for a payout', { cost: { life: 6 }, win: ['You are paid when you die.', { buff: ['Paid on death', 'quill', 'run', [['deathMarrow', 'add', 10]]] }] }));

  meet('coffinman', 'coffinman', 'A salesman', { need: { floor: 3 } },
    'A salesman invites you to try a coffin.', 2,
    pick('Try it', { odds: 68, help: ['vigor', 15],
      win: ['You rest well.', { heal: 35 }],
      lose: ['The lid locks you in.', { curse: ['Shut in', 'coffin', 2, [['lightRadius', 'inc', -30], ['moveSpeed', 'inc', -15]]] }] }),
    pick('Buy life insurance', { need: { floor: 5 }, cost: { gold: 38 }, win: ['It brings you back once.', { revive: 1 }] }),
    pick('Take a brochure', { win: ['You wear it under your shirt.', { xp: 2, buff: ['Good card stock', 'chest', 3, [['armour', 'inc', 15], ['damageTaken', 'more', -3]]] }] }));

  meet('tapeboy', 'tapeboy', 'The undertaker’s boy', { w: 60, need: { low: 0.5 } },
    'He wants to measure you.', 0,
    pick('Hold still', { win: ['He measures you.', { heal: 25 }] }),
    pick('Pay for a good coffin', { cost: { gold: 8 }, win: ['He agrees to wait.', { heal: 65 }] }),
    pick('Give a wrong height', { win: ['Your funeral is delayed.', { heal: 8, buff: ['Wrong size', 'tombstone', 4, [['lastStand', 'add', 20], ['desperateDamage', 'more', 25]]] }] }));

  meet('hole', 'hole', 'A hole', {},
    'It leads down, and a sign stands next to it.', 1,
    pick('Jump in', { cost: { life: 10 }, win: ['You fall a long way.', { skip: 1 }] }),
    pick('Fill it in', { win: ['You find some marrow.', { xp: 3, marrow: 2 }] }),
    pick('Read the sign', { odds: 50,
      win: ['It shows a map.', { map: 1, gold: 6 }],
      lose: ['It only says HOLE.', { xp: 2 }] }));

  meet('teeth', 'teeth', 'A tooth buyer', { need: { floor: 2 } },
    'A woman buys teeth.', 2,
    pick('Sell 1 tooth', { cost: { life: 7 }, win: ['She pulls it out.', { gold: 13 }] }),
    pick('Sell all your teeth', { win: ['She pulls them all out.', { gold: 42, curse: ['Toothless', 'tooth', 'run', [['healPower', 'more', -30]]] }] }),
    pick('Refuse', { win: ['She gives you a tooth.', { xp: 3, marrow: 1 }] }));

  meet('guards', 'guards', 'Two guards, one door', {},
    '1 of them always lies.', 1,
    pick('Trust the liar', { odds: 50, help: ['wit', 35],
      win: ['You find what he denied.', { gold: 10, loot: 'chest' }],
      lose: ['You fall into a hole.', { hurt: 10 }] }),
    pick('Ask the other one', { win: ['He describes the floor.', { map: 1, xp: 3 }] }),
    pick('Walk around the wall', { need: { stat: ['wit', 13] }, win: ['They never noticed the gap.', { xp: 10, marrow: 5 }] }));

  meet('beggarking', 'beggarking', 'A beggar king', { need: { gold: 25 } },
    'A beggar in a paper crown asks for gold.', 2,
    pick('Give a tenth', { cost: { goldPct: 10 }, win: ['He knights you.', { buff: ['Knighted, in a way', 'crown', 4, [['itemFind', 'inc', 60], ['luck', 'add', 8]]] }] }),
    pick('Give all of it', { cost: { goldPct: 100 }, win: ['He gives you his crown.', { boon: 2, gone: 1 }] }),
    pick('Walk on', { win: ['You find marrow in your pocket.', { xp: 3, marrow: 5 }] }));

  meet('lastbody', 'lastbody', 'Your last body', { need: { runs: 4, deaths: 3 } },
    'You find your last body, killed by {killer}.', 1,
    pick('Search its pockets', { win: ['You find some marrow.', { marrow: 7 }] }),
    pick('Bury it', { win: ['You give it a proper grave.', { xp: 2, marrow: 1, buff: ['Decent burial', 'tombstone', 2, [['damageTaken', 'more', -6]]], gone: 1 }] }),
    pick('Ask what went wrong', { odds: 50, help: ['wit', 30],
      win: ['It gives you advice.', { xp: 7, buff: ['Learned from it', 'skull', 4, [['allDamage', 'more', 12]]] }],
      lose: ['It points at you.', { xp: 2 }] }));

  meet('union', 'union', 'The Amalgamated Gravediggers', { need: { runs: 3, not: '#union' } },
    'A woman signs up members for the gravediggers’ union.', 1,
    pick('Join', { cost: { gold: 6 }, win: ['You are a member.', { flag: '#union', buff: ['Paid-up member', 'spade', 'run', [['xpGain', 'inc', 12], ['marrowGain', 'inc', 5]]] }] }),
    pick('Take a leaflet', { win: ['There is a sample inside.', { xp: 4, marrow: 3 }] }),
    pick('Complain about Maud', { win: ['She writes it down.', { gold: 4, xp: 1 }] }));
  meet('strike', 'strike', 'A picket line', { w: 45, need: { flag: '#union', floor: 4 } },
    'The gravediggers’ union is on strike and blocks the way.', 0,
    pick('Join the strike', { win: ['You rest with the others.', { heal: 40, xp: 4, clear: '#union' }] }),
    pick('Walk through', { win: ['They shame you.', { marrow: 14, clear: '#union', curse: ['Scab', 'bone', 3, [['damageTaken', 'more', 10]]] }] }),
    pick('Negotiate', { odds: 45, help: ['wit', 35],
      win: ['You win better terms.', { draft: 1, clear: '#union' }],
      lose: ['The talks fail.', { xp: 5, clear: '#union' }] }));

  meet('candle', 'candle', 'A candle with your name on it', { light: [0.6, 2.8, 0.9, '#ffbe6a', 0.14] },
    'It has almost burned down.', 0,
    pick('Shield it', { win: ['The flame steadies.', { heal: 8, buff: ['A steady flame', 'candle', 3, [['regenPct', 'add', 0.25]]] }] }),
    pick('Swap the labels', { odds: 48, help: ['finesse', 30],
      win: ['You get a longer candle.', { buff: ['Somebody else’s candle', 'candle', 'run', [['maxHp', 'more', 12]]] }],
      lose: ['The owner hits you.', { hurt: 15 }] }),
    pick('Blow it out', { odds: 25, help: ['luck', 20],
      win: ['You survive.', { boon: 2 }],
      lose: ['You nearly die.', { hurt: 60 }] }),
    pick('Trim the wick', { need: { voc: 'lamplighter' }, win: ['It burns brighter.', { buff: ['A trimmed wick', 'lantern', 'run', [['lightRadius', 'inc', 40], ['regenPct', 'add', 0.3]]] }] }));

  meet('grinder', 'grinder', 'A blind man at a grindstone', { light: [0.5, 2, 0.6, '#ffb050', 0.3] },
    'A blind man offers to work on your weapon.', 2,
    pick('Sharpen it', { need: { weapon: ['spade', 'sword', 'axe', 'dagger', 'spear', 'scythe', 'pickaxe', 'cleaver', 'crossbow'] }, cost: { gold: 6 }, win: ['Your weapon is sharp.', { buff: ['A proper edge', 'sword', 5, [['attackDamage', 'more', 14], ['bleedChance', 'add', 8]]] }] }),
    pick('Polish it', { need: { weapon: ['mace', 'staff', 'flail', 'wand', 'censer', 'bell'] }, cost: { gold: 6 }, win: ['Your weapon shines.', { buff: ['A proper shine', 'mace', 5, [['attackDamage', 'more', 12], ['spellDamage', 'more', 12], ['stunChance', 'add', 4]]] }] }),
    pick('Turn the wheel', { win: ['He pays for your help.', { xp: 4, marrow: 3, learn: { hits: 25 } }] }));

  meet('softground', 'mound', 'Soft ground', { need: { weapon: 'spade' } },
    'You can dig here.', 1,
    pick('Dig', { odds: 62, help: ['might', 25],
      win: ['You find a chest.', { marrow: 10, loot: 'chest' }],
      lose: ['You wake the dead.', { fight: { n: 2, name: 'The occupant', hp: 0.8, pay: 1.2 } }] }),
    pick('Reach in blindly', { win: ['You find some marrow.', { marrow: 4 }] }),
    pick('Plant a seed', { win: ['It will grow.', { xp: 3, flag: '#planted' }] }));
  meet('planted', 'planted', 'Something came up', { w: 55, need: { flag: '#planted', floor: 3 } },
    'Your seed has grown on this floor.', 2,
    pick('Pick the plant', { win: ['You harvest it.', { marrow: 14, clear: '#planted', gone: 1 }] }),
    pick('Water it with blood', { cost: { life: 15 }, win: ['It bears fruit.', { boon: 0, clear: '#planted' }] }),
    pick('Talk to it', { win: ['It listens.', { heal: 20, xp: 5, clear: '#planted' }] }));

  meet('book', 'book', 'A book reading itself', { light: [0.8, 2.4, 0.7, '#b48cff', 0.05] },
    'A spellbook reads itself aloud and makes mistakes.', 1,
    pick('Correct it', { odds: 45, help: ['wit', 40],
      win: ['It shows you its footnotes.', { mana: 100, buff: ['Footnotes', 'book', 5, [['spellDamage', 'more', 18], ['attackDamage', 'more', 10]]] }],
      lose: ['You lose your voice.', { hurt: 6, curse: ['Lost for words', 'scroll', 2, [['cooldownRate', 'inc', -20], ['critChance', 'add', -3]]] }] }),
    pick('Close it', { win: ['It goes quiet.', { mana: 60, xp: 3 }] }),
    pick('Tear out a page', { odds: 45, help: ['finesse', 20],
      win: ['The page is useful.', { boon: 0 }],
      lose: ['The paper cuts you.', { hurt: 14 }] }),
    pick('Threaten it with fire', { need: { voc: 'ashwitch' }, win: ['It obeys.', { mana: 100, buff: ['The last word', 'flame', 'run', [['fireDamage', 'inc', 30]]] }] }));

  meet('wrote', 'bottle', 'A second bottle', { w: 50, need: { flag: '#wrote', floor: 4 } },
    'You find a second note in your own handwriting.', 0,
    pick('Take the advice', { win: ['It tells you to hit harder.', { buff: ['Good advice', 'scroll', 4, [['allDamage', 'more', 15]]], clear: '#wrote' }] }),
    pick('Take the gold', { win: ['It comes with the note.', { gold: 20, clear: '#wrote' }] }),
    pick('Write back', { win: ['You send an answer.', { xp: 7, marrow: 3 }] }));

  /* ==================== 0 Potter's Field ==================== */
  biome = 0;
  meet('unclaimed', 'queue', 'The unclaimed', {},
    'Unclaimed dead stand in a queue.', 1,
    pick('Claim 1 of them', { win: ['He joins you.', { buff: ['Next of kin', 'ghost', 2, [['minionCount', 'add', 1]]] }] }),
    pick('Stamp their tickets', { win: ['They pay you.', { marrow: 3, xp: 3 }] }),
    pick('Send them away', { win: ['They attack.', { fight: { who: 'shambler', n: 2, name: 'Disappointed customer', hp: 0.8, pay: 1.8 } }] }));
  meet('widow', 'widow', 'The wrong grave', {},
    'A widow weeps at the wrong grave.', 0,
    pick('Show her the right one', { win: ['She thanks you.', { marrow: 3, heal: 5 }] }),
    pick('Weep with her', { win: ['You feel better.', { heal: 18, curse: ['Puffy eyes', 'eye', 1, [['critChance', 'add', -3]]] }] }),
    pick('Sell her flowers', { odds: 55, help: ['luck', 25],
      win: ['She pays.', { gold: 12 }],
      lose: ['She knows you stole them.', { curse: ['A widow’s look', 'mask', 2, [['luck', 'add', -8]]] }] }));
  meet('bellgrave', 'bellgrave', 'A bell on a string', {},
    'A bell rings on a string from inside a grave.', 1,
    pick('Dig', { odds: 55, help: ['luck', 20],
      win: ['A living banker pays you.', { gold: 16 }],
      lose: ['A skeleton attacks.', { fight: { who: 'skeleton', rank: 'elite', name: 'Rightly buried' } }] }),
    pick('Ring back', { win: ['The dead man tells you of his savings.', { xp: 4, marrow: 3 }] }),
    pick('Take the bell', { win: ['It keeps ringing in your pocket.', { marrow: 6, curse: ['Ringing', 'hourglass', 2, [['critChance', 'add', -4]]] }] }));
  meet('shed', 'shed', 'The Sexton’s shed', {},
    'The Sexton is away.', 1,
    pick('Take the good spade', { odds: 60, help: ['finesse', 25],
      win: ['You keep it for this descent.', { buff: ['The good spade', 'spade', 'run', [['bossDamage', 'more', 20], ['allDamage', 'more', 4]]] }],
      lose: ['His apprentice attacks.', { fight: { who: 'skeleton', rank: 'elite', name: 'The Sexton’s apprentice' } }] }),
    pick('Read his diary', { win: ['You learn his habits.', { xp: 3, buff: ['His habits', 'book', 3, [['vsUndead', 'inc', 12]]] }] }),
    pick('Leave a note', { win: ['You sign it as Maud.', { gold: 3, heal: 5 }] }));

  /* ==================== 1 Root Cellar ==================== */
  biome = 1;
  meet('tea', 'witch', 'Tea for two', {},
    'A root witch is pouring tea. There are two cups. She is already sipping hers, which is suspicious.', 2,
    pick('Drink yours', { odds: 60, help: ['vigor', 25],
      win: ['It is just tea. You are both a little let down.', { heal: 35, buff: ['Good tea', 'leaf', 3, [['resVenom', 'add', 20], ['regenPct', 'add', 0.25]]] }],
      lose: ['Nettle, mint, and something that used to be a postman.', { hurt: 14 }] }),
    pick('Swap the cups', { odds: 55, help: ['wit', 30],
      win: ['She drinks. She goes a lovely colour.', { xp: 9, marrow: 6, gone: 1 }],
      lose: ['She had expected that. She is very good at this.', { hurt: 18 }] }),
    pick('Say you have just had one', { win: ['“Suit yourself,” she says, and gives you a biscuit. It is a knuckle.', { xp: 4, marrow: 3 }] }));
  meet('jam', 'jam', 'Preserves', {},
    'A shelf of jam. The labels are people’s names. One is yours, and says BEST BEFORE THURSDAY.', 2,
    pick('Eat yours', { odds: 60, help: ['luck', 20],
      win: ['Sharp at first, then rather sweet. You had no idea.', { heal: 20, buff: ['Full of yourself', 'heart', 5, [['maxHp', 'more', 10]]] }],
      lose: ['It is Friday.', { curse: ['Gone off', 'vial', 3, [['maxHp', 'more', -8]]] }] }),
    pick('Try somebody else’s', { cost: { life: 5 }, win: ['Damson and Gerald. You feel broader, and keen on horses.', { buff: ['Damson and Gerald', 'vial', 4, [['might', 'add', 8], ['allDamage', 'more', 6]]] }] }),
    pick('Straighten the labels', { win: ['A small sigh goes along the shelf. One jar edges forward, for you.', { xp: 3, heal: 4, marrow: 3 }] }));
  meet('turnip', 'turnip', 'A prize turnip', {},
    'A turnip the size of a cow. It has won a ribbon. It knows.', 1,
    pick('Pull it up', { odds: 42, help: ['might', 45],
      win: ['It comes up screaming. So do you.', { marrow: 13, heal: 10, gone: 1 }],
      lose: ['It pulls back. It has had more practice.', { curse: ['A bad back', 'root', 2, [['attackSpeed', 'more', -10]]] }] }),
    pick('Congratulate it', { win: ['It swells a little more. Two coins and a finger fall out of it.', { xp: 3, gold: 3, marrow: 2 }] }),
    pick('Steal the ribbon', { odds: 55, help: ['finesse', 25],
      win: ['BEST IN SHOW, it says. Nobody can take that away from you. Well.', { buff: ['Best in show', 'star', 5, [['luck', 'add', 8], ['allDamage', 'more', 6]]] }],
      lose: ['The judge is still on the premises.', { fight: { who: 'direboar', rank: 'elite', name: 'The judge', hp: 0.8, pay: 1.2 } }] }));
  meet('hive', 'hive', 'A man full of bees', {},
    'Bees have moved into a ribcage. The man it belongs to seems pleased with the arrangement.', 1,
    pick('Reach in', { odds: 52, help: ['finesse', 30],
      win: ['Honey to the elbow. He says it tickles.', { heal: 50, marrow: 2 }],
      lose: ['The bees also find it tickles.', { hurt: 12 }] }),
    pick('Ask him nicely', { win: ['He opens like a cupboard and hands you a spoon.', { heal: 14, xp: 1 }] }),
    pick('Give him a shake', { cost: { life: 10 }, win: ['The bees come with you now. It is not friendship.', { buff: ['Full of bees', 'thorn', 5, [['poisonChance', 'add', 15], ['thornsPct', 'add', 20], ['allDamage', 'more', 5]]] }] }));

  /* ==================== 2 Drowned Cisterns ==================== */
  biome = 2;
  meet('angler', 'angler', 'A man fishing through a grate', { light: [0.4, 2.2, 0.6, '#ffcf7a', 0.08] },
    'An old man is fishing through a grate. “They bite,” he says, and shows you where.', 1,
    pick('Have a go', { odds: 50, help: ['luck', 28],
      win: ['A boot, then a better boot, then a purse with a hand in it.', { gold: 11, loot: 'cache' }],
      lose: ['You have caught something. You would both like you to stop.', { fight: { who: 'eelkin', n: 2, name: 'What was on the line', pay: 1.2 } }] }),
    pick('Hold his lantern', { win: ['Nothing bites. He says that is the best kind of evening.', { heal: 8, xp: 3 }] }),
    pick('Be the bait', { cost: { life: 16 }, win: ['“Wriggle,” he says. You do not need telling.', { marrow: 15 }] }));
  meet('bath', 'bath', 'Bath night', {},
    'A drowned woman is in the bath. She asks if you would mind topping up the cold.', 0,
    pick('Top up the cold', { win: ['“Nobody ever does,” she says. She does your back.', { heal: 12, xp: 2 }] }),
    pick('Pull the plug', { cost: { life: 7 }, win: ['Everything in the room goes down it, including the room.', { skip: 1 }] }),
    pick('Get in', { odds: 50, help: ['vigor', 25],
      win: ['Once you stop feeling your legs it is heaven.', { heal: 60, buff: ['Properly chilled', 'snow', 4, [['resFrost', 'add', 20], ['damageTaken', 'more', -4]]] }],
      lose: ['There are too many knees in here, and none of them are hers.', { hurt: 14 }] }));
  meet('bottle', 'bottle', 'A bottle, for you', { need: { not: '#wrote' } },
    'A bottle has washed up with a note in it. The handwriting is yours. The date is next Tuesday.', 0,
    pick('Read it', { win: ['It says DO NOT EAT THE STEW. There is a map on the back.', { map: 1, xp: 3 }] }),
    pick('Finish what is in the bottle', { odds: 52, help: ['vigor', 20],
      win: ['Rum. You were always good to yourself.', { mana: 100, heal: 15, buff: ['Bottled courage', 'flask', 4, [['allDamage', 'more', 12]]] }],
      lose: ['Ink. That explains the note.', { curse: ['Inked', 'flask', 2, [['critChance', 'add', -5], ['attackSpeed', 'more', -5]]] }] }),
    pick('Write back', { win: ['You tell yourself to bring a better spade, and let it go in the drain.', { xp: 5, flag: '#wrote' }] }));
  meet('valve', 'valve', 'DO NOT', {},
    'A wheel on a pipe. The sign says DO NOT. The rest of the sign is missing.', 1,
    pick('Turn it', { odds: 48, help: ['might', 30],
      win: ['Somewhere, a room drains. What was on its floor is yours.', { marrow: 7, gold: 9 }],
      lose: ['The rest of the sign arrives, at speed.', { hurt: 14 }] }),
    pick('Do not', { win: ['You will never know. Somebody has left a small reward for people like you.', { xp: 4, marrow: 3 }] }),
    pick('Tighten it', { need: { stat: ['might', 12] }, win: ['The dripping stops, all over the building. Something down there says thank you.', { buff: ['Dry feet', 'boots', 5, [['damageTaken', 'more', -7]]] }] }));

  /* ==================== 3 The Kilns ==================== */
  biome = 3;
  meet('potter', 'potter', 'A maker of faces', { light: [0.7, 2.4, 0.7, '#ff9a48', 0.1] },
    'A potter makes faces for a living. She is one short, and has started looking at yours.', 2,
    pick('Let her take a cast', { cost: { life: 6 }, win: ['It looks more like you than you do. You wear it over the first one.', { buff: ['A spare face', 'mask', 5, [['dodge', 'add', 5], ['damageTaken', 'more', -5]]] }] }),
    pick('Sell her the original', { win: ['It comes off quite easily. You should have sold it years ago.', { gold: 34, curse: ['Faceless', 'mask', 'run', [['goldGain', 'inc', -25], ['critChance', 'add', -4], ['maxHp', 'more', -5]]] }] }),
    pick('Suggest the man behind you', { win: ['There is no man behind you. She thanks him, and pays you for the introduction.', { xp: 4, marrow: 3 }] }));
  meet('kiln', 'kiln', 'A kiln, talking', { light: [0.6, 3.4, 1.2, '#ff7a26', 0.15] },
    'A kiln stands open. “Come in out of the cold,” it says. It is not cold.', 2,
    pick('Climb in', { cost: { life: 22 }, win: ['Forty minutes, turning once. You come out ringing.', { buff: ['Fired twice', 'flame', 6, [['armour', 'inc', 30], ['burnChance', 'add', 15], ['allDamage', 'more', 14]]] }] }),
    pick('Put some gold in instead', { cost: { gold: 9 }, odds: 50, help: ['wit', 30],
      win: ['Gold in, crown out. It has a buyer’s teeth in it already.', { gold: 24, loot: 'chest' }],
      lose: ['It comes out as a small sad bowl.', { xp: 3 }] }),
    pick('Shut the door', { win: ['“Rude,” it says, muffled. The door is still nicely warm.', { heal: 8, xp: 3 }] }));
  meet('smith', 'smith', 'The late shift', { light: [0.6, 2.6, 0.9, '#ff9a48', 0.2] },
    'A dead smith is still at the anvil. Nobody told him about the end of the shift, or the roof.', 1,
    pick('Hand him your weapon', { cost: { gold: 10 }, win: ['He finds nine things wrong with it and four things wrong with you. He fixes the nine.', { buff: ['Hammered straight', 'hammer', 'run', [['weaponDamage', 'inc', 14], ['spellPower', 'inc', 14]]] }] }),
    pick('Work the bellows', { win: ['He pays you for the day and says to come back tomorrow. He says that to everyone. They do.', { xp: 4, marrow: 3, learn: { hits_fire: 12 } }] }),
    pick('Give him the bad news', { odds: 50, help: ['wit', 25],
      win: ['“Oh, thank God,” he says, and puts the hammer down for the first time in a century.', { marrow: 12, gone: 1 }],
      lose: ['He does not take it well. He takes it with the hammer.', { hurt: 14 }] }));
  meet('ash', 'ash', 'Miscellaneous', {},
    'A heap of ash, neatly labelled MISC.', 1,
    pick('Sift it', { odds: 55, help: ['luck', 25],
      win: ['Two teeth, a ring and a strong opinion.', { marrow: 8, loot: 'chest' }],
      lose: ['Misc gets in your eyes.', { curse: ['Misc in the eyes', 'eye', 2, [['critChance', 'add', -5]]] }] }),
    pick('Say a few words over it', { win: ['“Here lies misc.” It is more than most of them got.', { ward: 10, xp: 3 }] }),
    pick('Have a bit', { cost: { life: 6 }, win: ['Smoky. Somebody’s uncle, at a guess. You suddenly know a lot about boats.', { buff: ['A pinch of misc', 'dust', 4, [['wit', 'add', 6], ['might', 'add', 6], ['finesse', 'add', 6]]] }] }));

  /* ==================== 4 Rimevault ==================== */
  biome = 4;
  meet('iceguest', 'iceguest', 'A guest, mid toast', { light: [0.8, 2.4, 0.6, '#cfe6ff', 0.02] },
    'A party guest, frozen halfway through a toast. His eyes follow the bottle.', 1,
    pick('Thaw him out', { odds: 55, help: ['luck', 20],
      win: ['“And to absent friends!” he finishes, and tips you.', { gold: 16, gone: 1 }],
      lose: ['He has been awake the whole time.', { fight: { who: 'icewight', rank: 'elite', name: 'The last guest' } }] }),
    pick('Finish the toast for him', { win: ['You clink. A finger comes off. Nobody mentions it.', { heal: 12, xp: 2 }] }),
    pick('Drink his', { win: ['It has been chilling for three hundred years, and it is still too sweet.', { mana: 100, buff: ['The good vintage', 'flask', 3, [['spellDamage', 'more', 14], ['attackDamage', 'more', 8]]], curse: ['Bad manners', 'eye', 3, [['luck', 'add', -8]]] }] }));
  meet('snowman', 'snowman', 'A snowman', {},
    'A snowman. It was facing the other way when you came in.', 0,
    pick('Give it your scarf', { win: ['It was cold. Now you are. When you look back, it is waving. It has no arms.', { xp: 4, ward: 10 }] }),
    pick('Keep your eyes on it', { odds: 50, help: ['resolve', 35],
      win: ['Neither of you blinks. It has coal, so this means a lot.', { xp: 8, buff: ['Watchful', 'eye', 3, [['critChance', 'add', 6]]] }],
      lose: ['You blink. It is closer, and it has your lunch.', { hurt: 9 }] }),
    pick('Knock its head off', { odds: 48, help: ['might', 25],
      win: ['There is another head inside, and a purse inside that.', { gold: 13, loot: 'chest', gone: 1 }],
      lose: ['There is another head inside, and it is awake.', { fight: { who: 'snowblind', rank: 'elite', name: 'What was in the snowman' } }] }));
  meet('dance', 'lady', 'May she have this dance', { light: [0.9, 2.6, 0.6, '#cfe6ff', 0.02] },
    'A frozen lady holds out her hand. Somewhere, the Pale Queen’s band has got to the good part.', 1,
    pick('Dance', { odds: 45, help: ['finesse', 40],
      win: ['You are magnificent. She leaves you a shoe.', { xp: 5, buff: ['Light on your feet', 'feather', 5, [['attackSpeed', 'more', 9], ['dodge', 'add', 5]]] }],
      lose: ['She leads. She leads into a pillar.', { hurt: 7, curse: ['Trodden on', 'boots', 2, [['moveSpeed', 'inc', -20]]] }] }),
    pick('Bow, and back away', { win: ['She curtsies. It takes her an hour. You stay for all of it.', { ward: 12, xp: 3 }] }),
    pick('Ask what she is doing later', { odds: 15, help: ['luck', 35],
      win: ['“Thawing,” she says, and smiles, and something in the room cracks.', { boon: 2 }],
      lose: ['She looks through you. She is very good at it.', { hurt: 5, xp: 3 }] }));
  meet('icewindow', 'icewindow', 'Under the ice', {},
    'A face is looking up at you through the ice. It is mouthing something, slowly, with enormous patience.', 0,
    pick('Read its lips', { odds: 55, help: ['wit', 35],
      win: ['“Left,” it says. “Then left. Mind the spikes.”', { map: 1, xp: 5 }],
      lose: ['“Your laces are undone,” it says. They are.', { xp: 3, heal: 3 }] }),
    pick('Break the ice', { odds: 50, help: ['might', 20],
      win: ['He had been guarding something for somebody. He was so glad to put it down.', { marrow: 12 }],
      lose: ['It turns out he was mouthing “do not break the ice”.', { fight: { who: 'drowned', rank: 'elite', name: 'The man under the ice' } }] }),
    pick('Skate over it', { win: ['Beautifully done. Underneath, he holds up a card with a six on it.', { xp: 2, buff: ['A six', 'speed', 3, [['moveSpeed', 'inc', 25], ['dodge', 'add', 2]]] }] }));

  /* ==================== 5 Gilded Reliquary ==================== */
  biome = 5;
  meet('pardoner', 'pardoner', 'Forgiveness by weight', { light: [0.7, 2.4, 0.6, '#ffd873', 0.05] },
    'A pardoner sells forgiveness by weight. He looks you over, and goes to fetch the big scales.', 2,
    pick('Buy a small one', { cost: { gold: 7 }, win: ['It covers swearing and one goat.', { buff: ['Mostly forgiven', 'angel', 4, [['resAll', 'add', 10], ['damageTaken', 'more', -4]]] }] }),
    pick('Buy the lot', { cost: { gold: 26 }, win: ['There is a discount for bulk. You qualified at the door.', { buff: ['Entirely forgiven', 'angel', 'run', [['resAll', 'add', 14], ['damageTaken', 'more', -8]]] }] }),
    pick('Admit to something small', { win: ['He gives you a free bookmark. It is made of somebody.', { xp: 4, marrow: 3 }] }));
  meet('finger', 'finger', 'The finger of Saint Odo', { light: [0.7, 2.6, 0.8, '#ffd873', 0.03] },
    'The finger of Saint Odo, in a gold box. It is pointing at something behind you.', 1,
    pick('Look behind you', { odds: 55, help: ['luck', 25],
      win: ['A purse, on the floor, in plain sight. He was a very practical saint.', { gold: 13, loot: 'chest' }],
      lose: ['He was pointing them at you.', { fight: { who: 'acolyte', n: 2, name: 'Friend of Saint Odo' } }] }),
    pick('Bow to it', { win: ['It crooks, very slightly. You choose to take that as a blessing.', { ward: 15, xp: 2, learn: { shrines: 1 } }] }),
    pick('Shake it', { cost: { life: 4 }, win: ['A firm grip, for a finger.', { buff: ['A saint’s handshake', 'hand', 4, [['critChance', 'add', 7], ['critMulti', 'add', 15]]] }] }));
  meet('booth', 'booth', 'A confession box', {},
    'A confession box. Somebody inside is already sighing.', 2,
    pick('Confess everything', { win: ['It takes an hour. Twice he asks you to slow down so that he can draw it.', { xp: 12, curse: ['Penance', 'pray', 2, [['damageTaken', 'more', 8]]] }] }),
    pick('Sit on the priest’s side', { odds: 52, help: ['wit', 30],
      win: ['Three saints queue up. You know things now.', { marrow: 12 }],
      lose: ['There was already somebody there. You sat on him.', { hurt: 12 }] }),
    pick('Confess to the weather', { win: ['“That was you?” says the voice. It is a long way from forgiveness, but it is interested.', { heal: 8, xp: 3 }] }));
  meet('plate', 'plate', 'The collection', { light: [0.8, 2.2, 0.6, '#ffd873', 0.04] },
    'A collection plate hangs in the air in front of you, and rattles.', 1,
    pick('Put gold in', { cost: { gold: 6 }, odds: 60, help: ['luck', 20],
      win: ['Somewhere a choir hits a note it has been working up to.', { buff: ['Seen to give', 'pray', 5, [['marrowGain', 'inc', 25]]] }],
      lose: ['It rattles again. It means more.', { xp: 3 }] }),
    pick('Pass it along', { win: ['You hold it out to nobody. Nobody puts something in.', { gold: 5, xp: 3, marrow: 2 }] }),
    pick('Take gold out', { odds: 45, help: ['finesse', 30],
      win: ['You leave a button. It is a good button.', { gold: 20 }],
      lose: ['The sidesmen have been hoping for one like you.', { fight: { who: 'acolyte', n: 2, name: 'Sidesman', pay: 1.2 } }] }));

  /* ==================== 6 Weeping Hollow ==================== */
  biome = 6;
  meet('mouth', 'mouth', 'A mouth in the wall', {},
    'There is a mouth in the wall. It says it has a secret. It has also recently been eating.', 2,
    pick('Put your ear to it', { odds: 58, help: ['luck', 22],
      win: ['It is about the king, a spoon, and where everything is.', { xp: 8, marrow: 3, map: 1 }],
      lose: ['The secret was teeth.', { hurt: 14 }] }),
    pick('Feed it', { cost: { marrow: 5 }, win: ['It chews for a long time. Then it licks you, which you had not asked for, and you feel marvellous.', { heal: 45, buff: ['Licked', 'tentacle', 3, [['regenPct', 'add', 0.4], ['allDamage', 'more', 6]]] }] }),
    pick('Tell it one of yours', { win: ['It is shocked. The whole corridor is. Something drips from the ceiling, which you take as applause.', { xp: 5, marrow: 3 }] }));
  meet('heart', 'heart', 'A heart, unattended', { light: [0.8, 3, 0.9, '#ff5f7e', 0.25] },
    'A heart the size of a cart hangs from the ceiling. It speeds up when it sees you.', 0,
    pick('Hold it', { win: ['There, there. It slows down. So does something in you.', { heal: 22, xp: 1 }] }),
    pick('Squeeze it', { odds: 48, help: ['might', 32],
      win: ['Several rooms away, a door opens and somebody says “ow”.', { marrow: 14 }],
      lose: ['It squeezes back. It uses the room.', { hurt: 16 }] }),
    pick('Match its beat', { need: { stat: ['vigor', 12] }, win: ['Two hearts. You keep the rhythm. It keeps the time.', { buff: ['Two hearts', 'heart', 5, [['maxHp', 'more', 8], ['regenPct', 'add', 0.3]]] }] }));
  meet('eye', 'eye', 'A staring contest', { light: [0.8, 2.4, 0.7, '#ffd04a', 0.03] },
    'An eye as tall as you are, set in the wall. It has not blinked for some time, and wonders if you can beat that.', 1,
    pick('Stare back', { odds: 45, help: ['resolve', 45],
      win: ['It blinks. The ceiling blinks. You have won something, and it is hard to say what.', { buff: ['Unblinking', 'eye', 6, [['critChance', 'add', 8], ['critMulti', 'add', 20]]] }],
      lose: ['You last eleven seconds. It has been there since the ice.', { curse: ['Sore eyes', 'eye', 2, [['critChance', 'add', -6]]] }] }),
    pick('Blink at once', { win: ['It laughs until the room weeps. You bottle some.', { xp: 5, marrow: 3 }] }),
    pick('Poke it', { win: ['Everybody wants to. Now you know what happens.', { fight: { who: 'eyestalk', n: 2, name: 'A friend of the eye', pay: 1.5 } }] }));
  meet('bigtooth', 'bigtooth', 'A loose tooth', {},
    'A loose tooth, taller than you, in the floor. The floor would like you to get it over with.', 2,
    pick('Pull it', { odds: 42, help: ['might', 45],
      win: ['It comes out with a noise like a church falling over. The floor says it did not feel a thing.', { marrow: 14, loot: 'chest', gone: 1 }],
      lose: ['The floor says “not yet”, and bites.', { hurt: 13 }] }),
    pick('Tie it to a door', { need: { stat: ['wit', 15] }, win: ['There is no door. You go and find one. It takes an hour, and it is worth it.', { marrow: 10, xp: 4, gone: 1 }] }),
    pick('Hold the floor’s hand', { win: ['You do not ask which part was the hand.', { heal: 12, xp: 2 }] }));

  /* ==================== 7 Black Court ==================== */
  biome = 7;
  meet('footman', 'footman', 'You are not on the list', { light: [0.9, 2.4, 0.6, '#a259ff', 0.05] },
    'A footman reads slowly down a list. “You are not expected,” he says. “You are never expected.”', 2,
    pick('Slip him some gold', { cost: { gold: 10 }, win: ['“This way, your grace,” he says, and opens the floor.', { skip: 1 }] }),
    pick('Write yourself in', { odds: 48, help: ['wit', 35],
      win: ['Lord of Somewhere. He bows. The wallpaper bows.', { buff: ['Lord of somewhere', 'crown', 6, [['goldGain', 'inc', 35], ['marrowGain', 'inc', 20]]] }],
      lose: ['He checks the spelling. He checks it with his other half.', { fight: { who: 'courtier', rank: 'elite', name: 'The footman’s other half' } }] }),
    pick('Wait to be announced', { win: ['“A person,” he announces. There is some applause, and some of it is thrown.', { ward: 12, xp: 4, marrow: 2 }] }));
  meet('court', 'judge', 'The court is in session', { light: [1, 2.8, 0.7, '#a259ff', 0.05] },
    'The court is in session. You are the accused. You are also late, and that has been added.', 0,
    pick('Plead guilty', { win: ['You are sentenced to be here. You point out that you are here. Time served, with costs.', { xp: 4, heal: 8, marrow: 2 }] }),
    pick('Plead not guilty', { odds: 38, help: ['luck', 32],
      win: ['Gasps. Damages are awarded. Several people faint, and one of them was already dead.', { marrow: 17 }],
      lose: ['The jury takes no time at all. The jury is a clock.', { curse: ['Found against', 'scales', 4, [['damageTaken', 'more', 10]]] }] }),
    pick('Object', { need: { stat: ['wit', 18] }, odds: 45, help: ['wit', 35],
      win: ['“Sustained,” says the judge. He has waited four hundred years to say it. He is crying.', { draft: 1 }],
      lose: ['“To what?” says the judge. You gesture at everything.', { xp: 5 }] }));
  meet('seat', 'throne', 'An empty throne', { light: [0.8, 2.6, 0.6, '#a259ff', 0.05] },
    'An empty throne, still warm.', 2,
    pick('Sit', { odds: 32, help: ['resolve', 35],
      win: ['It suits you. A very long way down, something very large stands up.', { boon: 1, buff: ['Sat in the chair', 'crown', 4, [['allDamage', 'more', 10]]] }],
      lose: ['It was not a throne. It was a man having a rest.', { hurt: 22 }] }),
    pick('Check down the back of it', { odds: 65, help: ['luck', 20],
      win: ['Coins, a comb and the deeds to Wales.', { gold: 17 }],
      lose: ['A hand. It is also checking.', { hurt: 8 }] }),
    pick('Dust it', { win: ['Somebody should. There is a knuckle under the cushion, and nobody is asking for it.', { xp: 5, marrow: 3 }] }));
  meet('undersign', 'invitation', 'By royal appointment', {},
    'An invitation floats down. The King Below requests the pleasure of your company, in part or in full.', 1,
    pick('Accept', { win: ['A carriage arrives. The carriage is hungry, and it has brought a friend.', { fight: { who: ['hellknight', 'shade'], n: 2, name: 'Royal escort', pay: 1.7 } }] }),
    pick('Send your regrets', { win: ['You have plenty. It takes both sides of the card. The envelope had a knuckle in it.', { xp: 5, heal: 5, marrow: 3 }] }),
    pick('Ask if there is food', { odds: 55, help: ['wit', 25],
      win: ['There is. You do not ask, and they do not say.', { heal: 50, mana: 100 }],
      lose: ['There is. They measure you for it.', { curse: ['On the menu', 'fang', 3, [['damageTaken', 'more', 9]]] }] }));

  /* ==================== hardly ever ==================== */
  biome = null;
  meet('devil', 'devil', 'A very polite devil', { w: 2.5, need: { floor: 6 }, light: [0.9, 3, 0.9, '#e2533a', 0.08] },
    'A polite devil offers you a contract.', 2,
    pick('Sign', { win: ['He takes part of your life.', { boon: 3, gone: 1, curse: ['Under contract', 'quill', 'run', [['maxHp', 'more', -35]]] }] }),
    pick('Read it', { odds: 30, help: ['wit', 45],
      win: ['You find a mistake.', { boon: 2, gone: 1 }],
      lose: ['You find no mistake.', { xp: 9 }] }),
    pick('Refuse', { win: ['He lets you go.', { xp: 6, heal: 10, gone: 1 }] }));
  meet('death', 'death', 'Death', { w: 2.5, need: { deaths: 10 } },
    'Death is on her lunch break.', 0,
    pick('Say hello', { win: ['She shares her lunch.', { heal: 60, xp: 7 }] }),
    pick('Ask about your death', { win: ['She says you have time.', { buff: ['Not until Thursday', 'hourglass', 4, [['damageTaken', 'more', -18]]] }] }),
    pick('Play chess', { odds: 20, help: ['wit', 45],
      win: ['She lets you win.', { revive: 1, boon: 1 }],
      lose: ['You lose.', { hurt: 35, xp: 5 }] }));
  meet('goose', 'goose', 'A goose', { w: 2.5, need: { floor: 3 } },
    'It stands in your way.', 0,
    pick('Let it pass', { win: ['It leaves some marrow.', { xp: 7, marrow: 6 }] }),
    pick('Offer it gold', { cost: { gold: 5 }, odds: 50, help: ['luck', 30],
      win: ['It lays something valuable.', { gold: 32, loot: 'boss' }],
      lose: ['It eats the gold and bites.', { hurt: 15 }] }),
    pick('Attack it', { win: ['It fights back.', { gone: 1, fight: { who: 'direboar', rank: 'elite', name: 'The goose', hp: 1.8, dmg: 1.3, pay: 4 } }] }));
})(typeof window !== 'undefined' ? window : globalThis);
