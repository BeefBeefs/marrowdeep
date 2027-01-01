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

  meet('riddle', 'skull', 'The skull riddler', { light: [0.6, 2.4, 0.6, '#63d3b4', 0.05] },
    'What goes down every night and never learns?', 1,
    pick('“A gravedigger”', { odds: 45, help: ['wit', 35],
      win: ['', { xp: 9, marrow: 4 }],
      lose: ['', { curse: ['Wrong answer', 'skull', 2, [['critChance', 'add', -4]]] }] }),
    pick('“I don’t know”', { win: ['', { xp: 4, marrow: 3 }] }),
    pick('Yeet the skull', { win: ['', { gold: 5, flag: '#kicked', gone: 1 }] }));
  meet('riddle2', 'skeleton', 'The kicked skull', { w: 60, need: { flag: '#kicked', floor: 3 } },
    '', 1,
    pick('Apologize', { odds: 55, help: ['luck', 25],
      win: ['', { marrow: 7, clear: '#kicked' }],
      lose: ['', { clear: '#kicked', fight: { who: 'skeleton', rank: 'elite', name: 'The kicked skull' } }] }),
    pick('Let it kick you', { win: ['', { hurt: 6, xp: 8, clear: '#kicked', gone: 1 }] }),
    pick('Yeet it again', { win: ['', { clear: '#kicked', fight: { who: 'skeleton', rank: 'elite', name: 'The kicked skull', pay: 1.5 } }] }));

  meet('ferryman', 'ferryman', 'The ferryman', { need: { floor: 3 }, light: [0.8, 2.6, 0.7, '#ffcf7a', 0.08] },
    '', 3,
    pick('Pay the fare', { cost: { gold: 10 }, win: ['', { skip: 1, flag: '#ferry' }] }),
    pick('Ask for a free ride', { need: { flag: '#ferry', times: 3 }, win: ['', { skip: 1, clear: '#ferry' }] }),
    pick('Offer to row', { cost: { life: 10 }, win: ['', { xp: 3, buff: ['Boatman’s shoulders', 'chain', 3, [['attackDamage', 'more', 12]]] }] }),
    pick('Wait with him', { win: ['', { heal: 10, xp: 2, learn: { rests: 1 } }] }));

  meet('maud', 'maud', 'Maud', { need: { floor: 2 }, light: [0.5, 2.4, 0.6, '#ffb060', 0.1] },
    'Another gravedigger is digging here.', 0,
    pick('Share the plot', { win: ['', { marrow: 4 }] }),
    pick('Race her to the stairs', { win: ['', { buff: ['Racing Maud', 'boots', 2, [['moveSpeed', 'inc', 25]]], next: ['maud2', 2], gone: 1 }] }),
    pick('Buy her spade', { cost: { gold: 12 }, win: ['', { buff: ['Maud’s second best', 'spade', 4, [['physDamage', 'more', 16], ['spellDamage', 'more', 16]]] }] }));
  meet('maud2', 'maud', 'Maud', { only: 1, light: [0.5, 2.4, 0.6, '#ffb060', 0.1] },
    'She won the race.', 0,
    pick('Admit defeat', { win: ['', { heal: 8, xp: 5 }] }),
    pick('Claim you won', { odds: 35, help: ['luck', 30],
      win: ['', { marrow: 12 }],
      lose: ['', { curse: ['Laughed at', 'mask', 2, [['allDamage', 'more', -8]]] }] }),
    pick('Ask for a rematch', { win: ['', { buff: ['Racing Maud', 'boots', 2, [['moveSpeed', 'inc', 25]]], next: ['maud3', 2], gone: 1 }] }));
  meet('maud3', 'maudsnare', 'Trapped Maud', { only: 1 },
    '', 0,
    pick('Cut her down', { win: ['She owes you a favor.', { marrow: 8, flag: '#maud', gone: 1 }] }),
    pick('Rob her', { win: ['', { gold: 18, flag: '#maudcross', gone: 1 }] }),
    pick('Eat her lunch', { win: ['', { heal: 30, xp: 6, gone: 1 }] }));
  meet('maud4', 'maud', 'Maud', { w: 45, need: { flag: '#maud', floor: 4 }, light: [0.5, 2.4, 0.7, '#ffb060', 0.1] },
    'She wants to repay you.', 0,
    pick('Ask for a boon', { win: ['', { draft: 1, clear: '#maud' }] }),
    pick('Drink her tea', { win: ['', { heal: 45, mana: 100, map: 1, clear: '#maud' }] }),
    pick('Ask for marrow', { win: ['', { marrow: 14, clear: '#maud' }] }));
  meet('maud5', 'hole', 'Maud’s trap', { w: 45, need: { flag: '#maudcross', floor: 4 } },
    'You robbed her, so she dug a hole.', 0,
    pick('Step around it', { win: ['', { xp: 5, marrow: 4, clear: '#maudcross' }] }),
    pick('Fall in', { cost: { life: 6 }, win: ['', { skip: 1, clear: '#maudcross' }] }),
    pick('Return her gold', { cost: { gold: 12 }, win: ['She owes you a favor.', { flag: '#maud', clear: '#maudcross' }] }));

  meet('years', 'merchant', 'The time vendor', { need: { floor: 2 }, light: [0.8, 2.4, 0.6, '#d9b25f', 0.04] },
    '', 3,
    pick('Sell 1 year', { win: ['', { marrow: 9, flag: '#years', curse: ['A year short', 'hourglass', 'run', [['maxHp', 'more', -7]]] }] }),
    pick('Sell 5 years', { win: ['', { marrow: 30, flag: '#years', curse: ['Five years short', 'hourglass', 'run', [['maxHp', 'more', -28]]] }] }),
    pick('Buy a year', { cost: { gold: 16 }, win: ['', { buff: ['A bought year', 'hourglass', 'run', [['maxHp', 'more', 12]]] }] }),
    pick('Refuse', { win: ['', { xp: 3, heal: 12 }] }));

  meet('knight', 'knight', 'A wounded knight', { need: { floor: 2, not: '#knight' } },
    '', 2,
    pick('Bandage him', { cost: { life: 8 }, win: ['He promises to repay you.', { xp: 5, flag: '#knight' }] }),
    pick('Give him a flask', { need: { flask: 1 }, cost: { flask: 1 }, win: ['He promises to repay you.', { xp: 9, marrow: 4, flag: '#knight' }] }),
    pick('Sit with him', { win: ['', { heal: 8, xp: 3, learn: { rests: 1 } }] }),
    pick('Ask for his armor', { odds: 50, help: ['luck', 25],
      win: ['', { gold: 6, buff: ['Second-hand plate', 'shield', 4, [['armour', 'inc', 35], ['damageTaken', 'more', -4]]] }],
      lose: ['', { hurt: 12 }] }));
  meet('knight2', 'knightup', 'The knight you helped', { w: 55, need: { flag: '#knight', floor: 3 } },
    '', 0,
    pick('Let him join you', { win: ['', { buff: ['A grateful knight', 'sword', 4, [['allDamage', 'more', 12], ['damageTaken', 'more', -8]]], clear: '#knight', gone: 1 }] }),
    pick('Ask for marrow', { win: ['', { marrow: 11, clear: '#knight' }] }),
    pick('Send him home', { win: ['', { xp: 7, loot: 'cache', clear: '#knight', gone: 1 }] }));

  meet('cards', 'cards', 'Card players', { light: [0.6, 2.6, 0.8, '#ffcf7a', 0.1] },
    '', 3,
    pick('Bet gold', { cost: { gold: 8 }, odds: 45, help: ['luck', 28],
      win: ['', { gold: 21, flag: '#cards' }],
      lose: ['', {}] }),
    pick('Bet marrow', { cost: { marrow: 6 }, odds: 42, help: ['luck', 28],
      win: ['', { marrow: 18, flag: '#cards' }],
      lose: ['', {}] }),
    pick('Cheat', { need: { stat: ['finesse', 14] }, odds: 60, help: ['finesse', 30],
      win: ['', { gold: 16, marrow: 5, flag: '#cards' }],
      lose: ['', { fight: { who: ['skeleton', 'shambler', 'skeleton'], n: 3, name: 'Sore loser', hp: 0.7, pay: 1.3 } }] }),
    pick('Watch', { win: ['', { xp: 4, buff: ['A feel for the cards', 'dice', 3, [['luck', 'add', 6]]] }] }));
  meet('cards2', 'cards', 'Card players', { w: 40, need: { flag: '#cards', times: 3 }, light: [0.6, 2.6, 0.8, '#ffcf7a', 0.1] },
    'They want you to leave.', 0,
    pick('Leave', { win: ['', { gold: 14, clear: '#cards' }] }),
    pick('Play 1 more hand', { cost: { gold: 20 }, odds: 42, help: ['luck', 30],
      win: ['', { gold: 60, boon: 1, clear: '#cards' }],
      lose: ['', { clear: '#cards' }] }),
    pick('Knock the table over', { win: ['', { clear: '#cards', fight: { who: ['skeleton', 'shambler', 'shambler', 'skeleton'], n: 4, name: 'Card player', hp: 0.7, pay: 2 } }] }));

  meet('door', 'door', 'A locked door', {},
    '', 1,
    pick('Pick the lock', { odds: 45, help: ['luck', 25],
      win: ['', { gold: 9, marrow: 3, loot: 'cache' }],
      lose: ['', { fight: { rank: 'elite', name: 'What was behind the door' } }] }),
    pick('Knock', { win: ['', { heal: 8, xp: 3 }] }),
    pick('Break it down', { need: { stat: ['might', 14] }, odds: 65, help: ['might', 30],
      win: ['', { gold: 7, marrow: 6 }],
      lose: ['', { hurt: 12 }] }),
    pick('Slide gold under it', { cost: { gold: 5 }, win: ['You get a key back.', { xp: 3, flag: '#key' }] }));
  meet('door2', 'door', 'Another locked door', { w: 50, need: { flag: '#key', floor: 4 } },
    'Your key fits.', 0,
    pick('Use the key', { win: ['', { draft: 1, clear: '#key' }] }),
    pick('Return the key', { win: ['', { marrow: 13, clear: '#key' }] }),
    pick('Lock it twice', { win: ['', { heal: 35, buff: ['Locked in', 'key', 3, [['damageTaken', 'more', -8]]], clear: '#key' }] }));

  meet('altar', 'altar', 'A thirsty altar', { light: [0.8, 2.8, 0.8, '#e2533a', 0.08] },
    '', 3,
    pick('Give blood', { cost: { life: 18 }, win: ['', { buff: ['Paid in blood', 'blood', 4, [['allDamage', 'more', 20]]], learn: { lowHpTime: 3 } }] }),
    pick('Give gold', { cost: { gold: 14 }, odds: 60, help: ['luck', 25],
      win: ['', { boon: 0 }],
      lose: ['', {}] }),
    pick('Give a lot of blood', { need: { voc: 'flagellant' }, cost: { life: 45 }, win: ['', { boon: 1, buff: ['Showing off', 'blood', 4, [['desperateDamage', 'more', 30]]] }] }),
    pick('Leave it empty', { win: ['', { ward: 12, xp: 2, learn: { shrines: 1 } }] }));

  meet('well', 'well', 'A wishing well', {},
    '', 1,
    pick('Drop a coin', { cost: { gold: 3 }, odds: 55, help: ['luck', 25],
      win: ['', { buff: ['Granted', 'star', 4, [['marrowGain', 'inc', 25], ['goldGain', 'inc', 25]]] }],
      lose: ['', { hurt: 6, gold: 3 }] }),
    pick('Shout into it', { win: ['', { map: 1, xp: 3 }] }),
    pick('Climb down', { cost: { life: 10 }, win: ['', { skip: 1 }] }));

  meet('mirror', 'mirror', 'A tall mirror', { light: [0.8, 2.2, 0.5, '#9ad4ff', 0.03] },
    '', 3,
    pick('Swap places', { win: ['', { heal: 70, curse: ['The wrong way round', 'eye', 3, [['attackSpeed', 'more', -10]]] }] }),
    pick('Break the mirror', { win: ['', { marrow: 9, curse: ['Seven years', 'brokenshield', 5, [['luck', 'add', -10], ['critChance', 'add', -3]]] }] }),
    pick('Challenge it', { win: ['', { fight: { who: 'shade', rank: 'elite', name: 'You, but rested', pay: 1.5 } }] }),
    pick('Straighten your hat', { win: ['', { ward: 12, xp: 3 }] }));

  meet('hanged', 'hanged', 'A hanged man', {},
    '', 1,
    pick('Cut him down', { odds: 62, help: ['finesse', 20],
      win: ['', { buff: ['The hanged man', 'ghost', 2, [['minionCount', 'add', 1]]], gone: 1 }],
      lose: ['', { hurt: 12 }] }),
    pick('Ask what he sees', { win: ['', { map: 1, xp: 3 }] }),
    pick('Rob him', { win: ['', { gold: 9, curse: ['Robbed the dead', 'eye', 2, [['luck', 'add', -6]]] }] }));

  meet('ghostgirl', 'ghostgirl', 'A ghost girl', { gone: 1, light: [0.6, 2.4, 0.7, '#9fd8e8', 0.05] },
    'You found her lost doll.', 0,
    pick('Give it back', { win: ['', { heal: 10, xp: 3 }] }),
    pick('Play with her', { win: ['', { xp: 9, curse: ['Out of breath', 'wing', 1, [['attackSpeed', 'more', -10]]] }] }),
    pick('Keep the doll', { win: ['Careful... mother is coming.', { buff: ['A good doll', 'gem', 4, [['dodge', 'add', 7]]], flag: '#ball' }] }));
  meet('ghostmum', 'ghostmum', 'The ghost girl’s mother', { w: 55, gone: 1, need: { flag: '#ball', floor: 3 }, light: [1, 3, 0.9, '#9fd8e8', 0.05] },
    'She wants the doll back.', 0,
    pick('Hand it over', { win: ['', { mana: 100, xp: 5, clear: '#ball' }] }),
    pick('Lie', { odds: 35, help: ['luck', 35],
      win: ['', { marrow: 15, clear: '#ball' }],
      lose: ['', { clear: '#ball', fight: { who: 'shade', rank: 'elite', name: 'The ghost girl’s mother', pay: 1.3 } }] }),
    pick('Praise her daughter', { need: { stat: ['wit', 12] }, win: ['', { heal: 40, xp: 8, buff: ['A proud mother', 'moon', 3, [['damageTaken', 'more', -8]]], clear: '#ball' }] }));

  meet('taxman', 'clerk', 'A tax clerk', { need: { deaths: 5 }, light: [0.8, 2.2, 0.6, '#ffcf7a', 0.06] },
    'He taxes your deaths ({deaths}).', 2,
    pick('Pay', { cost: { gold: 8 }, win: ['', { buff: ['Fully stamped', 'scroll', 'run', [['marrowGain', 'inc', 10]]] }] }),
    pick('Dispute it', { odds: 40, help: ['wit', 40],
      win: ['', { gold: 20 }],
      lose: ['', { curse: ['Under audit', 'scales', 4, [['goldGain', 'inc', -35]]] }] }),
    pick('Run away', { win: ['', { xp: 2, buff: ['Fleeing the scene', 'footprints', 3, [['moveSpeed', 'inc', 20]]] }] }),
    pick('Send him a bill', { need: { voc: 'tollkeeper' }, win: ['', { gold: 18, xp: 4 }] }));

  meet('owngrave', 'owngrave', 'Your own grave', { need: { deaths: 3 } },
    '', 2,
    pick('Lie down', { odds: 75, help: ['vigor', 20],
      win: ['', { heal: 40, learn: { rests: 1 } }],
      lose: ['', { heal: 15, curse: ['Half buried', 'coffin', 2, [['moveSpeed', 'inc', -20], ['attackSpeed', 'more', -6]]] }] }),
    pick('Dig it up', { odds: 58, help: ['might', 25],
      win: ['', { marrow: 9, loot: 'chest' }],
      lose: ['', { fight: { who: 'shambler', rank: 'elite', name: 'You, from a while ago' } }] }),
    pick('Correct the date', { win: ['', { xp: 4, marrow: 3 }] }),
    pick('Leave flowers', { need: { burials: 1 }, win: ['', { marrow: 8, heal: 10 }] }));

  meet('campfire', 'campfire', 'A campfire', { w: 9, light: [0.4, 4, 1.4, '#ff9a48', 0.18] },
    'A stew cooks on it.', 1,
    pick('Eat the stew', { odds: 68, help: ['vigor', 22],
      win: ['', { heal: 45, buff: ['Well fed', 'flame', 3, [['maxHp', 'more', 8]]] }],
      lose: ['', { hurt: 10, curse: ['Stew', 'vial', 2, [['healPower', 'more', -25]]] }] }),
    pick('Warm your hands', { win: ['', { heal: 15, learn: { rests: 1 } }] }),
    pick('Search the pot', { win: ['', { gold: 7, xp: 2 }] }));

  meet('dog', 'dog', 'A bone dog', { need: { not: '#dog' } },
    'It wants you to throw a bone.', 0,
    pick('Throw it', { odds: 55, help: ['luck', 25],
      win: ['', { gold: 8, loot: 'chest' }],
      lose: ['', { xp: 4, heal: 4 }] }),
    pick('Keep the bone', { win: ['', { marrow: 6 }] }),
    pick('Scratch its ear', { win: ['', { heal: 6, xp: 2, flag: '#dog' }] }));
  meet('dog2', 'dog', 'The bone dog', { w: 50, need: { flag: '#dog', floor: 3 } },
    'It followed you.', 0,
    pick('Take it along', { win: ['', { buff: ['A bone dog', 'bone', 3, [['minionCount', 'add', 1], ['minionDamage', 'inc', 15]]], clear: '#dog', gone: 1 }] }),
    pick('Say “fetch”', { win: ['', { gold: 6, loot: 'cache', clear: '#dog' }] }),
    pick('Send it home', { win: ['', { marrow: 11, clear: '#dog', gone: 1 }] }));

  meet('mimic', 'mimic', 'A living chest', { need: { floor: 2 } },
    '', 2,
    pick('Open it', { win: ['', { fight: { who: 'reliquary', rank: 'elite', name: 'The chest', pay: 1.5 } }] }),
    pick('Feed it gold', { cost: { gold: 3 }, odds: 58, help: ['luck', 25],
      win: ['', { gold: 13, loot: 'cache' }],
      lose: ['', { hurt: 9 }] }),
    pick('Praise it', { win: ['', { xp: 4, gold: 3, marrow: 2 }] }));

  meet('fiddler', 'fiddler', 'The dead fiddler', {},
    '', 2,
    pick('Pay for a tune', { cost: { gold: 5 }, win: ['', { buff: ['A catchy tune', 'speed', 4, [['attackSpeed', 'more', 10], ['moveSpeed', 'inc', 10]]] }] }),
    pick('Ask for another tune', { odds: 50, help: ['wit', 30],
      win: ['', { xp: 7, mana: 100, buff: ['A finished tune', 'moon', 4, [['cooldownRate', 'inc', 20], ['healPower', 'more', 10]]] }],
      lose: ['', { curse: ['An unfinished tune', 'hourglass', 2, [['cooldownRate', 'inc', -15], ['critChance', 'add', -3]]] }] }),
    pick('Listen', { win: ['', { mana: 50, heal: 8, xp: 1 }] }));

  meet('scribe', 'scribe', 'A collector of last words', { need: { runs: 2 }, light: [0.7, 2, 0.5, '#ffcf7a', 0.08] },
    '', 1,
    pick('Give noble last words', { odds: 45, help: ['wit', 35],
      win: ['', { xp: 13 }],
      lose: ['', { xp: 2 }] }),
    pick('Read his book', { win: ['', { xp: 2, buff: ['Forewarned', 'book', 2, [['damageTaken', 'more', -6]]] }] }),
    pick('Sign up for a payout', { cost: { life: 6 }, win: ['', { buff: ['Paid on death', 'quill', 'run', [['deathMarrow', 'add', 10]]] }] }));

  meet('coffinman', 'coffinman', 'A coffin salesman', { need: { floor: 3 } },
    '', 2,
    pick('Try a coffin', { odds: 68, help: ['vigor', 15],
      win: ['', { heal: 35 }],
      lose: ['', { curse: ['Shut in', 'coffin', 2, [['lightRadius', 'inc', -30], ['moveSpeed', 'inc', -15]]] }] }),
    pick('Buy life insurance', { need: { floor: 5 }, cost: { gold: 38 }, win: ['', { revive: 1 }] }),
    pick('Take a brochure', { win: ['', { xp: 2, buff: ['Good card stock', 'chest', 3, [['armour', 'inc', 15], ['damageTaken', 'more', -3]]] }] }));

  meet('tapeboy', 'tapeboy', 'The undertaker’s boy', { w: 60, need: { low: 0.5 } },
    '', 0,
    pick('Let him measure you', { win: ['', { heal: 25 }] }),
    pick('Pay for a good coffin', { cost: { gold: 8 }, win: ['', { heal: 65 }] }),
    pick('Give a wrong height', { win: ['', { heal: 8, buff: ['Wrong size', 'tombstone', 4, [['lastStand', 'add', 20], ['desperateDamage', 'more', 25]]] }] }));

  meet('hole', 'hole', 'A hole', {},
    '', 1,
    pick('Jump in', { cost: { life: 10 }, win: ['', { skip: 1 }] }),
    pick('Fill it in', { win: ['', { xp: 3, marrow: 2 }] }),
    pick('Read the sign', { odds: 50,
      win: ['', { map: 1, gold: 6 }],
      lose: ['', { xp: 2 }] }));

  meet('teeth', 'teeth', 'A tooth buyer', { need: { floor: 2 } },
    '', 2,
    pick('Sell 1 tooth', { cost: { life: 7 }, win: ['', { gold: 13 }] }),
    pick('Sell all your teeth', { win: ['', { gold: 42, curse: ['Toothless', 'tooth', 'run', [['healPower', 'more', -30]]] }] }),
    pick('Refuse', { win: ['', { xp: 3, marrow: 1 }] }));

  meet('guards', 'guards', 'Two guards', {},
    'One always tells the truth, one always lies.', 1,
    pick('Trust the liar', { odds: 50, help: ['wit', 35],
      win: ['', { gold: 10, loot: 'chest' }],
      lose: ['', { hurt: 10 }] }),
    pick('Trust the truthful one', { win: ['', { map: 1, xp: 3 }] }),
    pick('Walk around the wall', { need: { stat: ['wit', 13] }, win: ['', { xp: 10, marrow: 5 }] }));

  meet('beggarking', 'beggarking', 'A beggar king', { need: { gold: 25 } },
    '', 2,
    pick('Give a tenth', { cost: { goldPct: 10 }, win: ['', { buff: ['Knighted', 'crown', 4, [['itemFind', 'inc', 60], ['luck', 'add', 8]]] }] }),
    pick('Give all of it', { cost: { goldPct: 100 }, win: ['', { boon: 2, gone: 1 }] }),
    pick('Walk on', { win: ['', { xp: 3, marrow: 5 }] }));

  meet('lastbody', 'lastbody', 'Your last body', { need: { runs: 4, deaths: 3 } },
    'Defeated by {killer}.', 1,
    pick('Search its pockets', { win: ['', { marrow: 7 }] }),
    pick('Bury it', { win: ['', { xp: 2, marrow: 1, buff: ['Decent burial', 'tombstone', 2, [['damageTaken', 'more', -6]]], gone: 1 }] }),
    pick('Ask what went wrong', { odds: 50, help: ['wit', 30],
      win: ['', { xp: 7, buff: ['Learned from it', 'skull', 4, [['allDamage', 'more', 12]]] }],
      lose: ['', { xp: 2 }] }));

  meet('union', 'union', 'A union recruiter', { need: { runs: 3, not: '#union' } },
    '', 1,
    pick('Join the union', { cost: { gold: 6 }, win: ['', { flag: '#union', buff: ['Paid-up member', 'spade', 'run', [['xpGain', 'inc', 12], ['marrowGain', 'inc', 5]]] }] }),
    pick('Take a leaflet', { win: ['', { xp: 4, marrow: 3 }] }),
    pick('Complain about Maud', { win: ['', { gold: 4, xp: 1 }] }));
  meet('strike', 'strike', 'A picket line', { w: 45, need: { flag: '#union', floor: 4 } },
    'The gravediggers’ union is on strike.', 0,
    pick('Join the strike', { win: ['', { heal: 40, xp: 4, clear: '#union' }] }),
    pick('Walk through', { win: ['', { marrow: 14, clear: '#union', curse: ['Scab', 'bone', 3, [['damageTaken', 'more', 10]]] }] }),
    pick('Negotiate', { odds: 45, help: ['wit', 35],
      win: ['', { draft: 1, clear: '#union' }],
      lose: ['', { xp: 5, clear: '#union' }] }));

  meet('candle', 'candle', 'A candle with your name', { light: [0.6, 2.8, 0.9, '#ffbe6a', 0.14] },
    '', 0,
    pick('Shield it', { win: ['', { heal: 8, buff: ['A steady flame', 'candle', 3, [['regenPct', 'add', 0.25]]] }] }),
    pick('Swap the labels', { odds: 48, help: ['finesse', 30],
      win: ['', { buff: ['Somebody else’s candle', 'candle', 'run', [['maxHp', 'more', 12]]] }],
      lose: ['', { hurt: 15 }] }),
    pick('Blow it out', { odds: 25, help: ['luck', 20],
      win: ['', { boon: 2 }],
      lose: ['', { hurt: 60 }] }),
    pick('Trim the wick', { need: { voc: 'lamplighter' }, win: ['', { buff: ['A trimmed wick', 'lantern', 'run', [['lightRadius', 'inc', 40], ['regenPct', 'add', 0.3]]] }] }));

  meet('grinder', 'grinder', 'A blind grinder', { light: [0.5, 2, 0.6, '#ffb050', 0.3] },
    '', 2,
    pick('Sharpen your weapon', { need: { weapon: ['spade', 'sword', 'axe', 'dagger', 'spear', 'scythe', 'pickaxe', 'cleaver', 'crossbow'] }, cost: { gold: 6 }, win: ['', { buff: ['A proper edge', 'sword', 5, [['attackDamage', 'more', 14], ['bleedChance', 'add', 8]]] }] }),
    pick('Polish your weapon', { need: { weapon: ['mace', 'staff', 'flail', 'wand', 'censer', 'bell'] }, cost: { gold: 6 }, win: ['', { buff: ['A proper shine', 'mace', 5, [['attackDamage', 'more', 12], ['spellDamage', 'more', 12], ['stunChance', 'add', 4]]] }] }),
    pick('Turn the wheel', { win: ['', { xp: 4, marrow: 3, learn: { hits: 25 } }] }));

  meet('softground', 'mound', 'Soft ground', { need: { weapon: 'spade' } },
    '', 1,
    pick('Dig', { odds: 62, help: ['might', 25],
      win: ['', { marrow: 10, loot: 'chest' }],
      lose: ['', { fight: { n: 2, name: 'The occupant', hp: 0.8, pay: 1.2 } }] }),
    pick('Reach in blindly', { win: ['', { marrow: 4 }] }),
    pick('Plant a seed', { win: ['', { xp: 3, flag: '#planted' }] }));
  meet('planted', 'planted', 'Your plant', { w: 55, need: { flag: '#planted', floor: 3 } },
    '', 2,
    pick('Pick the plant', { win: ['', { marrow: 14, clear: '#planted', gone: 1 }] }),
    pick('Water it with blood', { cost: { life: 15 }, win: ['', { boon: 0, clear: '#planted' }] }),
    pick('Talk to it', { win: ['', { heal: 20, xp: 5, clear: '#planted' }] }));

  meet('book', 'book', 'A talking spellbook', { light: [0.8, 2.4, 0.7, '#b48cff', 0.05] },
    'You’ve never seen a talking book. It makes grammar mistakes.', 1,
    pick('Correct it', { odds: 45, help: ['wit', 40],
      win: ['', { mana: 100, buff: ['Footnotes', 'book', 5, [['spellDamage', 'more', 18], ['attackDamage', 'more', 10]]] }],
      lose: ['', { hurt: 6, curse: ['Lost for words', 'scroll', 2, [['cooldownRate', 'inc', -20], ['critChance', 'add', -3]]] }] }),
    pick('Close it', { win: ['', { mana: 60, xp: 3 }] }),
    pick('Tear out a page', { odds: 45, help: ['finesse', 20],
      win: ['', { boon: 0 }],
      lose: ['', { hurt: 14 }] }),
    pick('Threaten it with fire', { need: { voc: 'ashwitch' }, win: ['', { mana: 100, buff: ['The last word', 'flame', 'run', [['fireDamage', 'inc', 30]]] }] }));

  meet('wrote', 'bottle', 'Another bottle', { w: 50, need: { flag: '#wrote', floor: 4 } },
    'It holds a note from you.', 0,
    pick('Take the advice', { win: ['', { buff: ['Good advice', 'scroll', 4, [['allDamage', 'more', 15]]], clear: '#wrote' }] }),
    pick('Take the gold', { win: ['', { gold: 20, clear: '#wrote' }] }),
    pick('Write back', { win: ['', { xp: 7, marrow: 3 }] }));

  /* ==================== 0 Potter's Field ==================== */
  biome = 0;
  meet('unclaimed', 'queue', 'Unclaimed dead', {},
    '', 1,
    pick('Claim 1 of them', { win: ['', { buff: ['A claimed ghost', 'ghost', 2, [['minionCount', 'add', 1]]] }] }),
    pick('Stamp their tickets', { win: ['', { marrow: 3, xp: 3 }] }),
    pick('Send them away', { win: ['', { fight: { who: 'shambler', n: 2, name: 'Disappointed customer', hp: 0.8, pay: 1.8 } }] }));
  meet('widow', 'widow', 'A widow', {},
    'She’s at the wrong grave, crying.', 0,
    pick('Show her the right one', { win: ['', { marrow: 3, heal: 5 }] }),
    pick('Weep with her', { win: ['', { heal: 18, curse: ['Puffy eyes', 'eye', 1, [['critChance', 'add', -3]]] }] }),
    pick('Sell her flowers', { odds: 55, help: ['luck', 25],
      win: ['', { gold: 12 }],
      lose: ['', { curse: ['A widow’s look', 'mask', 2, [['luck', 'add', -8]]] }] }));
  meet('bellgrave', 'bellgrave', 'A ringing grave', {},
    '', 1,
    pick('Dig', { odds: 55, help: ['luck', 20],
      win: ['', { gold: 16 }],
      lose: ['', { fight: { who: 'skeleton', rank: 'elite', name: 'Rightly buried' } }] }),
    pick('Ring back', { win: ['', { xp: 4, marrow: 3 }] }),
    pick('Take the bell', { win: ['', { marrow: 6, curse: ['Ringing', 'hourglass', 2, [['critChance', 'add', -4]]] }] }));
  meet('shed', 'shed', 'The Sexton’s shed', {},
    '', 1,
    pick('Take the good spade', { odds: 60, help: ['finesse', 25],
      win: ['', { buff: ['The good spade', 'spade', 'run', [['bossDamage', 'more', 20], ['allDamage', 'more', 4]]] }],
      lose: ['', { fight: { who: 'skeleton', rank: 'elite', name: 'The Sexton’s apprentice' } }] }),
    pick('Read his diary', { win: ['', { xp: 3, buff: ['His habits', 'book', 3, [['vsUndead', 'inc', 12]]] }] }),
    pick('Leave a note', { win: ['', { gold: 3, heal: 5 }] }));

  /* ==================== 1 Root Cellar ==================== */
  biome = 1;
  meet('tea', 'witch', 'A root witch', {},
    'She offers you tea.', 2,
    pick('Drink it', { odds: 60, help: ['vigor', 25],
      win: ['', { heal: 35, buff: ['Good tea', 'leaf', 3, [['resVenom', 'add', 20], ['regenPct', 'add', 0.25]]] }],
      lose: ['', { hurt: 14 }] }),
    pick('Swap the cups', { odds: 55, help: ['wit', 30],
      win: ['', { xp: 9, marrow: 6, gone: 1 }],
      lose: ['', { hurt: 18 }] }),
    pick('Decline', { win: ['', { xp: 4, marrow: 3 }] }));
  meet('jam', 'jam', 'A shelf of jam', {},
    'One jar has your name on it.', 2,
    pick('Eat yours', { odds: 60, help: ['luck', 20],
      win: ['', { heal: 20, buff: ['Fresh jam', 'heart', 5, [['maxHp', 'more', 10]]] }],
      lose: ['', { curse: ['Spoiled jam', 'vial', 3, [['maxHp', 'more', -8]]] }] }),
    pick('Eat another jar', { cost: { life: 5 }, win: ['', { buff: ['Jam', 'vial', 4, [['might', 'add', 8], ['allDamage', 'more', 6]]] }] }),
    pick('Straighten the labels', { win: ['', { xp: 3, heal: 4, marrow: 3 }] }));
  meet('turnip', 'turnip', 'A prized turnip', {},
    '', 1,
    pick('Pull it up', { odds: 42, help: ['might', 45],
      win: ['', { marrow: 13, heal: 10, gone: 1 }],
      lose: ['', { curse: ['A bad back', 'root', 2, [['attackSpeed', 'more', -10]]] }] }),
    pick('Praise it', { win: ['', { xp: 3, gold: 3, marrow: 2 }] }),
    pick('Steal its ribbon', { odds: 55, help: ['finesse', 25],
      win: ['', { buff: ['Best in show', 'star', 5, [['luck', 'add', 8], ['allDamage', 'more', 6]]] }],
      lose: ['', { fight: { who: 'direboar', rank: 'elite', name: 'The judge', hp: 0.8, pay: 1.2 } }] }));
  meet('hive', 'hive', 'A man full of bees', {},
    '', 1,
    pick('Reach in', { odds: 52, help: ['finesse', 30],
      win: ['', { heal: 50, marrow: 2 }],
      lose: ['', { hurt: 12 }] }),
    pick('Ask for honey', { win: ['', { heal: 14, xp: 1 }] }),
    pick('Shake him', { cost: { life: 10 }, win: ['', { buff: ['Full of bees', 'thorn', 5, [['poisonChance', 'add', 15], ['thornsPct', 'add', 20], ['allDamage', 'more', 5]]] }] }));

  /* ==================== 2 Drowned Cisterns ==================== */
  biome = 2;
  meet('angler', 'angler', 'A fisherman', { light: [0.4, 2.2, 0.6, '#ffcf7a', 0.08] },
    '', 1,
    pick('Try fishing', { odds: 50, help: ['luck', 28],
      win: ['', { gold: 11, loot: 'cache' }],
      lose: ['', { fight: { who: 'eelkin', n: 2, name: 'What was on the line', pay: 1.2 } }] }),
    pick('Hold his lantern', { win: ['', { heal: 8, xp: 3 }] }),
    pick('Be the bait', { cost: { life: 16 }, win: ['', { marrow: 15 }] }));
  meet('bath', 'bath', 'A woman in a bath', {},
    '', 0,
    pick('Add cold water', { win: ['', { heal: 12, xp: 2 }] }),
    pick('Pull the plug', { cost: { life: 7 }, win: ['', { skip: 1 }] }),
    pick('Get in', { odds: 50, help: ['vigor', 25],
      win: ['', { heal: 60, buff: ['Properly chilled', 'snow', 4, [['resFrost', 'add', 20], ['damageTaken', 'more', -4]]] }],
      lose: ['', { hurt: 14 }] }));
  meet('bottle', 'bottle', 'A bottle', { need: { not: '#wrote' } },
    'The note inside is from you.', 0,
    pick('Read it', { win: ['', { map: 1, xp: 3 }] }),
    pick('Drink from the bottle', { odds: 52, help: ['vigor', 20],
      win: ['', { mana: 100, heal: 15, buff: ['Bottled courage', 'flask', 4, [['allDamage', 'more', 12]]] }],
      lose: ['', { curse: ['Inked', 'flask', 2, [['critChance', 'add', -5], ['attackSpeed', 'more', -5]]] }] }),
    pick('Write back', { win: ['', { xp: 5, flag: '#wrote' }] }));
  meet('valve', 'valve', 'A valve', {},
    'A sign warns you not to turn it.', 1,
    pick('Turn it', { odds: 48, help: ['might', 30],
      win: ['', { marrow: 7, gold: 9 }],
      lose: ['', { hurt: 14 }] }),
    pick('Leave it', { win: ['', { xp: 4, marrow: 3 }] }),
    pick('Tighten it', { need: { stat: ['might', 12] }, win: ['', { buff: ['Dry feet', 'boots', 5, [['damageTaken', 'more', -7]]] }] }));

  /* ==================== 3 The Kilns ==================== */
  biome = 3;
  meet('potter', 'potter', 'The face-maker', { light: [0.7, 2.4, 0.7, '#ff9a48', 0.1] },
    '', 2,
    pick('Let her copy your face', { cost: { life: 6 }, win: ['', { buff: ['A spare face', 'mask', 5, [['dodge', 'add', 5], ['damageTaken', 'more', -5]]] }] }),
    pick('Sell your face', { win: ['', { gold: 34, curse: ['Faceless', 'mask', 'run', [['goldGain', 'inc', -25], ['critChance', 'add', -4], ['maxHp', 'more', -5]]] }] }),
    pick('Suggest another face', { win: ['', { xp: 4, marrow: 3 }] }));
  meet('kiln', 'kiln', 'A talking kiln', { light: [0.6, 3.4, 1.2, '#ff7a26', 0.15] },
    '', 2,
    pick('Climb in', { cost: { life: 22 }, win: ['', { buff: ['Kiln fired', 'flame', 6, [['armour', 'inc', 30], ['burnChance', 'add', 15], ['allDamage', 'more', 14]]] }] }),
    pick('Put gold in', { cost: { gold: 9 }, odds: 50, help: ['wit', 30],
      win: ['', { gold: 24, loot: 'chest' }],
      lose: ['', { xp: 3 }] }),
    pick('Shut the door', { win: ['', { heal: 8, xp: 3 }] }));
  meet('smith', 'smith', 'The dead blacksmith', { light: [0.6, 2.6, 0.9, '#ff9a48', 0.2] },
    '', 1,
    pick('Hand him your weapon', { cost: { gold: 10 }, win: ['', { buff: ['Repaired weapon', 'hammer', 'run', [['weaponDamage', 'inc', 14], ['spellPower', 'inc', 14]]] }] }),
    pick('Work the bellows', { win: ['', { xp: 4, marrow: 3, learn: { hits_fire: 12 } }] }),
    pick('Tell him he is dead', { odds: 50, help: ['wit', 25],
      win: ['', { marrow: 12, gone: 1 }],
      lose: ['', { hurt: 14 }] }));
  meet('ash', 'ash', 'A heap of ash', {},
    '', 1,
    pick('Sift it', { odds: 55, help: ['luck', 25],
      win: ['', { marrow: 8, loot: 'chest' }],
      lose: ['', { curse: ['Ash in the eyes', 'eye', 2, [['critChance', 'add', -5]]] }] }),
    pick('Say a prayer', { win: ['', { ward: 10, xp: 3 }] }),
    pick('Eat some', { cost: { life: 6 }, win: ['', { buff: ['Eaten ash', 'dust', 4, [['wit', 'add', 6], ['might', 'add', 6], ['finesse', 'add', 6]]] }] }));

  /* ==================== 4 Rimevault ==================== */
  biome = 4;
  meet('iceguest', 'iceguest', 'A frozen party guest', { light: [0.8, 2.4, 0.6, '#cfe6ff', 0.02] },
    '', 1,
    pick('Thaw him out', { odds: 55, help: ['luck', 20],
      win: ['', { gold: 16, gone: 1 }],
      lose: ['', { fight: { who: 'icewight', rank: 'elite', name: 'The last guest' } }] }),
    pick('Toast with him', { win: ['', { heal: 12, xp: 2 }] }),
    pick('Drink his wine', { win: ['', { mana: 100, buff: ['The good vintage', 'flask', 3, [['spellDamage', 'more', 14], ['attackDamage', 'more', 8]]], curse: ['Bad manners', 'eye', 3, [['luck', 'add', -8]]] }] }));
  meet('snowman', 'snowman', 'The cold snowman', {},
    '', 0,
    pick('Give it your scarf', { win: ['', { xp: 4, ward: 10 }] }),
    pick('Stare at it', { odds: 50, help: ['resolve', 35],
      win: ['', { xp: 8, buff: ['Watchful', 'eye', 3, [['critChance', 'add', 6]]] }],
      lose: ['', { hurt: 9 }] }),
    pick('Knock its head off', { odds: 48, help: ['might', 25],
      win: ['', { gold: 13, loot: 'chest', gone: 1 }],
      lose: ['', { fight: { who: 'snowblind', rank: 'elite', name: 'What was in the snowman' } }] }));
  meet('dance', 'lady', 'The frozen dancer', { light: [0.9, 2.6, 0.6, '#cfe6ff', 0.02] },
    'She offers you a dance.', 1,
    pick('Dance', { odds: 45, help: ['finesse', 40],
      win: ['', { xp: 5, buff: ['Light on your feet', 'feather', 5, [['attackSpeed', 'more', 9], ['dodge', 'add', 5]]] }],
      lose: ['', { hurt: 7, curse: ['Sore feet', 'boots', 2, [['moveSpeed', 'inc', -20]]] }] }),
    pick('Bow and back away', { win: ['', { ward: 12, xp: 3 }] }),
    pick('Flirt with her', { odds: 15, help: ['luck', 35],
      win: ['', { boon: 2 }],
      lose: ['', { hurt: 5, xp: 3 }] }));
  meet('icewindow', 'icewindow', 'A face under the ice', {},
    'It is trying to speak.', 0,
    pick('Read its lips', { odds: 55, help: ['wit', 35],
      win: ['', { map: 1, xp: 5 }],
      lose: ['', { xp: 3, heal: 3 }] }),
    pick('Break the ice', { odds: 50, help: ['might', 20],
      win: ['', { marrow: 12 }],
      lose: ['', { fight: { who: 'drowned', rank: 'elite', name: 'The man under the ice' } }] }),
    pick('Skate over it', { win: ['', { xp: 2, buff: ['Skating', 'speed', 3, [['moveSpeed', 'inc', 25], ['dodge', 'add', 2]]] }] }));

  /* ==================== 5 Gilded Reliquary ==================== */
  biome = 5;
  meet('pardoner', 'pardoner', 'A pardoner', { light: [0.7, 2.4, 0.6, '#ffd873', 0.05] },
    'He sells forgiveness.', 2,
    pick('Buy a small pardon', { cost: { gold: 7 }, win: ['', { buff: ['Small pardon', 'angel', 4, [['resAll', 'add', 10], ['damageTaken', 'more', -4]]] }] }),
    pick('Buy a full pardon', { cost: { gold: 26 }, win: ['', { buff: ['Full pardon', 'angel', 'run', [['resAll', 'add', 14], ['damageTaken', 'more', -8]]] }] }),
    pick('Confess something small', { win: ['', { xp: 4, marrow: 3 }] }));
  meet('finger', 'finger', 'A saint’s finger', { light: [0.7, 2.6, 0.8, '#ffd873', 0.03] },
    'It points behind you.', 1,
    pick('Look behind you', { odds: 55, help: ['luck', 25],
      win: ['', { gold: 13, loot: 'chest' }],
      lose: ['', { fight: { who: 'acolyte', n: 2, name: 'Angry acolyte' } }] }),
    pick('Bow to it', { win: ['', { ward: 15, xp: 2, learn: { shrines: 1 } }] }),
    pick('Shake it', { cost: { life: 4 }, win: ['', { buff: ['A saint’s handshake', 'hand', 4, [['critChance', 'add', 7], ['critMulti', 'add', 15]]] }] }));
  meet('booth', 'booth', 'A confession box', {},
    '', 2,
    pick('Confess everything', { win: ['', { xp: 12, curse: ['Penance', 'pray', 2, [['damageTaken', 'more', 8]]] }] }),
    pick('Sit on the priest’s side', { odds: 52, help: ['wit', 30],
      win: ['', { marrow: 12 }],
      lose: ['', { hurt: 12 }] }),
    pick('Confess something small', { win: ['', { heal: 8, xp: 3 }] }));
  meet('plate', 'plate', 'A floating collection plate', { light: [0.8, 2.2, 0.6, '#ffd873', 0.04] },
    '', 1,
    pick('Put gold in', { cost: { gold: 6 }, odds: 60, help: ['luck', 20],
      win: ['', { buff: ['Donation', 'pray', 5, [['marrowGain', 'inc', 25]]] }],
      lose: ['', { xp: 3 }] }),
    pick('Pass it along', { win: ['', { gold: 5, xp: 3, marrow: 2 }] }),
    pick('Take gold out', { odds: 45, help: ['finesse', 30],
      win: ['', { gold: 20 }],
      lose: ['', { fight: { who: 'acolyte', n: 2, name: 'Sidesman', pay: 1.2 } }] }));

  /* ==================== 6 Weeping Hollow ==================== */
  biome = 6;
  meet('mouth', 'mouth', 'A mouth in the wall', {},
    'It has a secret for you.', 2,
    pick('Listen to it', { odds: 58, help: ['luck', 22],
      win: ['', { xp: 8, marrow: 3, map: 1 }],
      lose: ['', { hurt: 14 }] }),
    pick('Feed it', { cost: { marrow: 5 }, win: ['', { heal: 45, buff: ['Licked', 'tentacle', 3, [['regenPct', 'add', 0.4], ['allDamage', 'more', 6]]] }] }),
    pick('Tell it a secret', { win: ['', { xp: 5, marrow: 3 }] }));
  meet('heart', 'heart', 'A giant heart', { light: [0.8, 3, 0.9, '#ff5f7e', 0.25] },
    '', 0,
    pick('Hold it', { win: ['', { heal: 22, xp: 1 }] }),
    pick('Squeeze it', { odds: 48, help: ['might', 32],
      win: ['', { marrow: 14 }],
      lose: ['', { hurt: 16 }] }),
    pick('Match its beat', { need: { stat: ['vigor', 12] }, win: ['', { buff: ['Two hearts', 'heart', 5, [['maxHp', 'more', 8], ['regenPct', 'add', 0.3]]] }] }));
  meet('eye', 'eye', 'A giant eye', { light: [0.8, 2.4, 0.7, '#ffd04a', 0.03] },
    'It wants a staring contest.', 1,
    pick('Stare back', { odds: 45, help: ['resolve', 45],
      win: ['', { buff: ['Unblinking', 'eye', 6, [['critChance', 'add', 8], ['critMulti', 'add', 20]]] }],
      lose: ['', { curse: ['Sore eyes', 'eye', 2, [['critChance', 'add', -6]]] }] }),
    pick('Give up', { win: ['', { xp: 5, marrow: 3 }] }),
    pick('Poke it', { win: ['', { fight: { who: 'eyestalk', n: 2, name: 'A friend of the eye', pay: 1.5 } }] }));
  meet('bigtooth', 'bigtooth', 'A giant loose tooth', {},
    '', 2,
    pick('Pull it', { odds: 42, help: ['might', 45],
      win: ['', { marrow: 14, loot: 'chest', gone: 1 }],
      lose: ['', { hurt: 13 }] }),
    pick('Tie it to a door', { need: { stat: ['wit', 15] }, win: ['', { marrow: 10, xp: 4, gone: 1 }] }),
    pick('Sit beside it', { win: ['', { heal: 12, xp: 2 }] }));

  /* ==================== 7 Black Court ==================== */
  biome = 7;
  meet('footman', 'footman', 'The mafia hitman', { light: [0.9, 2.4, 0.6, '#a259ff', 0.05] },
    'You are not on his hit list.', 2,
    pick('Bribe him', { cost: { gold: 10 }, win: ['', { skip: 1 }] }),
    pick('Add your name', { odds: 48, help: ['wit', 35],
      win: ['', { buff: ['False title', 'crown', 6, [['goldGain', 'inc', 35], ['marrowGain', 'inc', 20]]] }],
      lose: ['', { fight: { who: 'courtier', rank: 'elite', name: 'The hitman’s other half' } }] }),
    pick('Wait', { win: ['', { ward: 12, xp: 4, marrow: 2 }] }));
  meet('court', 'judge', 'A courtroom', { light: [1, 2.8, 0.7, '#a259ff', 0.05] },
    'You are the accused.', 0,
    pick('Plead guilty', { win: ['', { xp: 4, heal: 8, marrow: 2 }] }),
    pick('Plead not guilty', { odds: 38, help: ['luck', 32],
      win: ['', { marrow: 17 }],
      lose: ['', { curse: ['Found guilty', 'scales', 4, [['damageTaken', 'more', 10]]] }] }),
    pick('Object', { need: { stat: ['wit', 18] }, odds: 45, help: ['wit', 35],
      win: ['', { draft: 1 }],
      lose: ['', { xp: 5 }] }));
  meet('seat', 'throne', 'An empty throne', { light: [0.8, 2.6, 0.6, '#a259ff', 0.05] },
    '', 2,
    pick('Sit down', { odds: 32, help: ['resolve', 35],
      win: ['', { boon: 1, buff: ['Enthroned', 'crown', 4, [['allDamage', 'more', 10]]] }],
      lose: ['', { hurt: 22 }] }),
    pick('Search the cushions', { odds: 65, help: ['luck', 20],
      win: ['', { gold: 17 }],
      lose: ['', { hurt: 8 }] }),
    pick('Dust it', { win: ['', { xp: 5, marrow: 3 }] }));
  meet('undersign', 'invitation', 'A royal invitation', {},
    'The King Below invites you.', 1,
    pick('Accept', { win: ['', { fight: { who: ['hellknight', 'shade'], n: 2, name: 'Royal escort', pay: 1.7 } }] }),
    pick('Decline', { win: ['', { xp: 5, heal: 5, marrow: 3 }] }),
    pick('Ask about the food', { odds: 55, help: ['wit', 25],
      win: ['', { heal: 50, mana: 100 }],
      lose: ['', { curse: ['Marked as food', 'fang', 3, [['damageTaken', 'more', 9]]] }] }));

  /* ==================== hardly ever ==================== */
  biome = null;
  meet('devil', 'devil', 'A polite devil', { w: 2.5, need: { floor: 6 }, light: [0.9, 3, 0.9, '#e2533a', 0.08] },
    'He offers you a contract.', 2,
    pick('Sign it', { win: ['', { boon: 3, gone: 1, curse: ['Under contract', 'quill', 'run', [['maxHp', 'more', -35]]] }] }),
    pick('Read it', { odds: 30, help: ['wit', 45],
      win: ['', { boon: 2, gone: 1 }],
      lose: ['', { xp: 9 }] }),
    pick('Refuse', { win: ['', { xp: 6, heal: 10, gone: 1 }] }));
  meet('death', 'death', 'Death', { w: 2.5, need: { deaths: 10 } },
    '', 0,
    pick('Say hello', { win: ['', { heal: 60, xp: 7 }] }),
    pick('Ask about your death', { win: ['', { buff: ['Not yet dead', 'hourglass', 4, [['damageTaken', 'more', -18]]] }] }),
    pick('Play chess', { odds: 20, help: ['wit', 45],
      win: ['', { revive: 1, boon: 1 }],
      lose: ['', { hurt: 35, xp: 5 }] }));
  meet('goose', 'goose', 'A goose', { w: 2.5, need: { floor: 3 } },
    '', 0,
    pick('Let it pass', { win: ['', { xp: 7, marrow: 6 }] }),
    pick('Offer it gold', { cost: { gold: 5 }, odds: 50, help: ['luck', 30],
      win: ['', { gold: 32, loot: 'boss' }],
      lose: ['', { hurt: 15 }] }),
    pick('Attack it', { win: ['', { gone: 1, fight: { who: 'direboar', rank: 'elite', name: 'The goose', hp: 1.8, dmg: 1.3, pay: 4 } }] }));
})(typeof window !== 'undefined' ? window : globalThis);
