/* Marrowdeep encounters, continued: four for each of the six alternate biomes (8 to 13 in js/data/biomes-more.js).
   Same words as js/data/encounters.js, where meet, pick, need, cost and the outcomes are explained. Art: js/gfx/encounter-art-more.js.

   Four pairs belong together. The first half leaves something in your pocket (a flag) and sends for the second half two or three
   floors on, whatever the biome is by then. The second half can also be met by chance, and then simply lacks the choice that asks for it:
     waiting -> surgeon   #ticket        rockfall -> payday   #tally        audition -> curtain   #part        lending -> fines   #borrowed */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.encounters = MD.DATA.encounters || {};
  let biome = 8;
  const pick = (label, o) => {
    const c = Object.assign({ label }, o);
    for (const k of ['win', 'lose']) if (Array.isArray(c[k])) c[k] = Object.assign({ t: c[k][0] }, c[k][1]);
    return c;
  };
  const meet = (id, art, name, o, text, idle, ...choices) => { D[id] = Object.assign({ id, art, name, w: 22, text, idle, choices, in: biome }, o); };

  /* ==================== 8 The Pest House ==================== */
  biome = 8;
  meet('waiting', 'waiting', 'A waiting room', { light: [0.8, 2.4, 0.6, '#f3eb9c', 0.04] },
    'Each patient has a number.', 0,
    pick('Take a seat', { win: ['', { heal: 14, xp: 2, learn: { rests: 1 } }] }),
    pick('Swap numbers', { odds: 55, help: ['finesse', 30],
      win: ['You get number 4.', { marrow: 3, flag: '#ticket', next: ['surgeon', 2] }],
      lose: ['', { curse: ['Under the weather', 'vial', 2, [['maxHp', 'more', -8]]] }] }),
    pick('Push to the front', { win: ['', { fight: { who: 'pesthouse_outpatient', n: 2, name: 'Next in line', hp: 0.8, pay: 1.8 } }] }));
  meet('surgeon', 'surgeon', 'The plague doctor', { light: [0.8, 2.4, 0.7, '#c8f08a', 0.05] },
    '', 1,
    pick('Let him bleed you', { cost: { life: 18 }, win: ['', { buff: ['Balanced humors', 'blood', 5, [['attackSpeed', 'more', 10], ['allDamage', 'more', 9]]] }] }),
    pick('Refuse treatment', { win: ['', { heal: 10, xp: 3 }] }),
    pick('Operate on him', { odds: 50, help: ['finesse', 28],
      win: ['', { gold: 13, loot: 'chest' }],
      lose: ['', { fight: { who: 'pesthouse_doctor', rank: 'elite', name: 'Another doctor' } }] }),
    pick('Show number 4', { need: { flag: '#ticket' }, win: ['', { draft: 1, clear: '#ticket' }] }));
  meet('leech', 'leechcot', 'A giant leech', {},
    '', 1,
    pick('Feed it blood', { cost: { life: 14 }, win: ['', { buff: ['A grateful leech', 'blood', 5, [['lifesteal', 'add', 3], ['allDamage', 'more', 8]]] }] }),
    pick('Mark it as overfed', { win: ['', { xp: 3, marrow: 3 }] }),
    pick('Squeeze it', { odds: 50, help: ['might', 32],
      win: ['', { heal: 30, marrow: 7 }],
      lose: ['', { hurt: 15 }] }));
  meet('visitor', 'visitor', 'A patient', {},
    'He mistakes you for a visitor.', 0,
    pick('Pretend to be family', { win: ['His legs ran away. He asks you to greet them.', { heal: 9, xp: 3 }] }),
    pick('Eat his supper', { odds: 56, help: ['vigor', 26],
      win: ['', { heal: 45, buff: ['Hospital broth', 'vial', 3, [['resVenom', 'add', 20], ['maxHp', 'more', 6]]] }],
      lose: ['', { hurt: 8, curse: ['Second helpings', 'vial', 2, [['healPower', 'more', -25]]] }] }),
    pick('Steal his pulse', { win: ['', { buff: ['Two pulses', 'heart', 4, [['maxHp', 'more', 9], ['regenPct', 'add', 0.25]]], curse: ['Missed by a patient', 'eye', 4, [['luck', 'add', -7]]] }] }));

  /* ==================== 9 The Humming Tombs ==================== */
  biome = 9;
  meet('tellbees', 'tellbees', 'The undead beekeeper', { light: [0.8, 2.4, 0.6, '#ffc02e', 0.05] },
    'His bees do not know he died.', 1,
    pick('Tell the bees', { odds: 52, help: ['wit', 34],
      win: ['', { marrow: 12 }],
      lose: ['', { fight: { who: 'apiary_bee', n: 3, name: 'Angry bee', hp: 0.7, pay: 1.2 } }] }),
    pick('Suggest a note', { win: ['', { xp: 4, marrow: 3 }] }),
    pick('Share your own deaths', { need: { deaths: 3 }, win: ['', { xp: 9, heal: 12 }] }));
  meet('waggle', 'waggle', 'A dancing bee', {},
    'Its dance shows a route.', 0,
    pick('Applaud', { win: ['', { xp: 3, marrow: 3 }] }),
    pick('Follow the directions', { odds: 58, help: ['wit', 32],
      win: ['', { map: 1, xp: 5 }],
      lose: ['', { hurt: 7, xp: 2 }] }),
    pick('Dance back', { odds: 46, help: ['finesse', 36],
      win: ['', { buff: ['Bee dance', 'wing', 4, [['minionCount', 'add', 1], ['poisonChance', 'add', 12]]] }],
      lose: ['', { curse: ['Angry bees', 'wing', 3, [['damageTaken', 'more', 9]]] }] }));
  meet('mellified', 'mellified', 'A man in honey', { light: [0.7, 2.6, 0.7, '#ffb02a', 0.03] },
    'He sells his honey.', 1,
    pick('Buy some honey', { cost: { gold: 7 }, win: ['', { heal: 40, buff: ['Mellified', 'flask', 5, [['regenPct', 'add', 0.35], ['resAll', 'add', 8]]] }] }),
    pick('Take a free taste', { win: ['', { heal: 11, xp: 2 }] }),
    pick('Climb in with him', { win: ['', { heal: 75, curse: ['Sticky', 'vial', 3, [['attackSpeed', 'more', -9], ['moveSpeed', 'inc', -15]]] }] }));
  meet('waxsaint', 'waxsaint', 'A burning wax saint', { light: [1, 3, 0.9, '#ffb04a', 0.16] },
    '', 2,
    pick('Blow her out', { odds: 50, help: ['resolve', 32],
      win: ['', { marrow: 13, gone: 1 }],
      lose: ['', { fight: { who: 'apiary_effigy', rank: 'elite', name: 'The saint, relit' } }] }),
    pick('Take a light', { cost: { life: 7 }, win: ['', { buff: ['A saint’s light', 'candle', 6, [['burnChance', 'add', 12], ['lightRadius', 'inc', 25], ['allDamage', 'more', 7]]] }] }),
    pick('Kneel before her', { win: ['', { ward: 13, xp: 3, learn: { shrines: 1 } }] }));

  /* ==================== 10 The Old Salt Mine ==================== */
  biome = 10;
  meet('rockfall', 'rockfall', 'A rockfall', {},
    'Someone is trapped inside.', 2,
    pick('Dig them out', { odds: 44, help: ['might', 42],
      win: ['', { marrow: 12, gold: 4, gone: 1 }],
      lose: ['', { hurt: 14 }] }),
    pick('Steal their wages', { win: ['You get tally 88 for the pay window.', { xp: 3, flag: '#tally', next: ['payday', 2] }] }),
    pick('Keep them company', { win: ['', { heal: 10, xp: 3, learn: { rests: 1 } }] }));
  meet('payday', 'payday', 'A pay window', { light: [0.7, 2.4, 0.7, '#ffe9d2', 0.05] },
    '', 2,
    pick('Claim false wages', { odds: 45, help: ['luck', 32],
      win: ['', { gold: 17 }],
      lose: ['', { fight: { who: 'saltmine_miner', rank: 'elite', name: 'Angry miner' } }] }),
    pick('Work a shift', { cost: { life: 12 }, win: ['', { buff: ['A day’s work', 'hammer', 6, [['might', 'add', 8], ['physDamage', 'more', 10], ['armour', 'inc', 15]]] }] }),
    pick('Ask about the pension', { win: ['', { xp: 3, marrow: 4 }] }),
    pick('Hand over tally 88', { need: { flag: '#tally' }, win: ['', { marrow: 11, gold: 14, clear: '#tally' }] }));
  meet('canary', 'canary', 'A dead canary', {},
    '', 1,
    pick('Take it along', { cost: { gold: 4 }, win: ['', { buff: ['Canary', 'feather', 5, [['trapDodge', 'add', 30], ['dodge', 'add', 5]]], gone: 1 }] }),
    pick('Ask how it died', { win: ['', { xp: 4, marrow: 3 }] }),
    pick('Open the cage', { odds: 52, help: ['luck', 28],
      win: ['', { gold: 10, loot: 'chest', gone: 1 }],
      lose: ['', { fight: { who: 'saltmine_canary', n: 3, name: 'Angry canary', hp: 0.7, pay: 1.2 } }] }));
  meet('lookback', 'lookback', 'The salty woman', {},
    'She asks if the city still burns.', 2,
    pick('Look at the city', { odds: 50, help: ['resolve', 38],
      win: ['', { xp: 8, marrow: 6 }],
      lose: ['', { curse: ['A little salted', 'gem', 3, [['attackSpeed', 'more', -8], ['moveSpeed', 'inc', -15]]] }] }),
    pick('Take some salt', { win: ['', { marrow: 8, curse: ['Unlucky salt', 'dust', 3, [['luck', 'add', -10]]] }] }),
    pick('Say it is only smoke', { win: ['', { ward: 13, xp: 3 }] }));

  /* ==================== 11 The Clockwork Crypt ==================== */
  biome = 11;
  meet('windup', 'windup', 'A clockwork boy', {},
    'His label says to turn 6 times.', 0,
    pick('Wind him 6 times', { win: ['', { heal: 9, xp: 3 }] }),
    pick('Wind him 7 times', { odds: 48, help: ['luck', 30],
      win: ['He runs away.', { marrow: 7, loot: 'chest', gone: 1 }],
      lose: ['', { hurt: 15 }] }),
    pick('Wind yourself up', { cost: { life: 9 }, win: ['', { buff: ['Wound up', 'key', 4, [['attackSpeed', 'more', 14], ['moveSpeed', 'inc', 15]]] }] }));
  meet('fastclock', 'fastclock', 'A fast clock', { light: [0.8, 2.6, 0.7, '#ffd48a', 0.03] },
    'It is 11 minutes fast.', 2,
    pick('Correct it', { odds: 50, help: ['finesse', 32],
      win: ['', { heal: 40, mana: 100 }],
      lose: ['', { curse: ['Running late', 'clock', 3, [['cooldownRate', 'inc', -18], ['attackSpeed', 'more', -6]]] }] }),
    pick('Set it further ahead', { cost: { life: 11 }, win: ['', { skip: 1 }] }),
    pick('Wait for it to strike', { win: ['', { xp: 3, gold: 3, marrow: 2 }] }));
  meet('musicbox', 'musicbox', 'A giant music box', { light: [0.8, 2.4, 0.6, '#ffb0c8', 0.03] },
    'A clockwork dancer turns inside.', 2,
    pick('Dance with her', { odds: 46, help: ['finesse', 38],
      win: ['', { xp: 6, marrow: 9 }],
      lose: ['', { fight: { who: 'clockwork_dancer', rank: 'elite', name: 'The soloist' } }] }),
    pick('Put gold in', { cost: { gold: 8 }, win: ['', { buff: ['Knife dance', 'dagger', 5, [['critChance', 'add', 6], ['critMulti', 'add', 20]]] }] }),
    pick('Shut the lid', { win: ['', { mana: 50, heal: 6, xp: 2 }] }));
  meet('sparehands', 'sparehands', 'A seller of hands', { light: [0.6, 2.2, 0.6, '#9ad4ff', 0.12] },
    '', 2,
    pick('Buy a steadier hand', { cost: { gold: 12 }, win: ['', { buff: ['A steadier hand', 'hand', 'run', [['critChance', 'add', 3], ['attackDamage', 'more', 5], ['spellDamage', 'more', 5]]] }] }),
    pick('Sell your hand', { win: ['', { gold: 32, curse: ['One hand short', 'hand', 'run', [['attackSpeed', 'more', -11]]] }] }),
    pick('Shake a hand', { win: ['', { xp: 3, gold: 3, marrow: 2 }] }));

  /* ==================== 12 The Buried Theatre ==================== */
  biome = 12;
  meet('audition', 'audition', 'An audition', { light: [0.8, 2.6, 0.7, '#ffecb8', 0.04] },
    'Three skulls want a death scene.', 1,
    pick('Do a death scene', { odds: 48, help: ['wit', 34],
      win: ['You win a part in the play.', { xp: 5, flag: '#part', next: ['curtain', 2] }],
      lose: ['', { xp: 3 }] }),
    pick('Sweep the stage', { win: ['', { xp: 3, marrow: 3 }] }),
    pick('Act your own death', { need: { deaths: 8 }, win: ['You win a part in the play.', { xp: 4, curse: ['Bad memories', 'mask', 1, [['allDamage', 'more', -8]]], flag: '#part', next: ['curtain', 2] }] }));
  meet('curtain', 'curtain', 'A stage manager', { light: [0.9, 2.6, 0.7, '#ffecb8', 0.05] },
    'She needs an actor now.', 1,
    pick('Improvise', { odds: 44, help: ['luck', 32],
      win: ['', { gold: 18 }],
      lose: ['', { fight: { who: 'theatre_critic', rank: 'elite', name: 'The front row' } }] }),
    pick('Hold the curtain', { win: ['', { xp: 4, heal: 6, marrow: 2 }] }),
    pick('Leave by the trapdoor', { cost: { life: 9 }, win: ['', { skip: 1 }] }),
    pick('Play your part', { need: { flag: '#part' }, win: ['', { revive: 1, clear: '#part' }] }));
  meet('panto', 'panto', 'A pantomime horse', {},
    'Its two halves are arguing.', 0,
    pick('Pass on messages', { win: ['', { xp: 4, marrow: 3 }] }),
    pick('Tell the back it died', { odds: 48, help: ['wit', 34],
      win: ['', { marrow: 13 }],
      lose: ['', { fight: { who: 'theatre_horse', rank: 'elite', name: 'Both halves', hp: 0.9 } }] }),
    pick('Ride it', { cost: { life: 6 }, win: ['', { buff: ['Horse ride', 'boots', 4, [['moveSpeed', 'inc', 30], ['dodge', 'add', 6]]] }] }));
  meet('prompter', 'prompter', 'A prompter', { light: [0.4, 2.6, 0.8, '#ffecb8', 0.05] },
    'He whispers your lines.', 2,
    pick('Say your lines', { odds: 58, help: ['wit', 30],
      win: ['', { buff: ['Word perfect', 'scroll', 5, [['cooldownRate', 'inc', 15], ['damageTaken', 'more', -7]]] }],
      lose: ['', { hurt: 12 }] }),
    pick('Ask for a bigger part', { odds: 24, help: ['luck', 26],
      win: ['', { boon: 2 }],
      lose: ['', { xp: 3 }] }),
    pick('Ask how it ends', { win: ['', { heal: 14, xp: 2 }] }));

  /* ==================== 13 The Drowned Library ==================== */
  biome = 13;
  meet('lending', 'lending', 'The library', { need: { not: '#borrowed' }, light: [0.8, 2.4, 0.7, '#74f0a0', 0.04] },
    '', 1,
    pick('Borrow a book', { win: ['You must return the book later.', { buff: ['A borrowed book', 'book', 3, [['attackDamage', 'more', 11], ['spellDamage', 'more', 11]]], flag: '#borrowed', next: ['fines', 3] }] }),
    pick('Browse', { win: ['', { mana: 40, xp: 3, marrow: 2 }] }),
    pick('Join the library', { cost: { gold: 7 }, win: ['', { buff: ['A library card', 'scroll', 'run', [['xpGain', 'inc', 14]]] }] }));
  meet('fines', 'fines', 'The fines department', { light: [0.8, 2.4, 0.7, '#74f0a0', 0.04] },
    'You owe a fine.', 2,
    pick('Pay', { cost: { gold: 8 }, win: ['', { buff: ['In good standing', 'quill', 5, [['marrowGain', 'inc', 22], ['goldGain', 'inc', 10]]] }] }),
    pick('Dispute it', { odds: 45, help: ['wit', 36],
      win: ['', { gold: 18 }],
      lose: ['', { fight: { who: 'library_catalogue', rank: 'elite', name: 'The fines department', hp: 0.8 } }] }),
    pick('Ignore it', { win: ['', { xp: 3, marrow: 3 }] }),
    pick('Return the book', { need: { flag: '#borrowed' }, win: ['', { marrow: 16, clear: '#borrowed' }] }));
  meet('spoiler', 'spoiler', 'A bookworm', {},
    'It offers to spoil the ending.', 2,
    pick('Listen', { win: ['', { xp: 11, curse: ['Spoiled', 'book', 2, [['critChance', 'add', -4]]] }] }),
    pick('Feed it a book', { odds: 52, help: ['wit', 28],
      win: ['', { gold: 11, loot: 'cache' }],
      lose: ['', { fight: { who: 'library_bookworm', n: 2, name: 'Hungry reader', hp: 0.8, pay: 1.3 } }] }),
    pick('Cover your ears', { win: ['', { heal: 9, xp: 3 }] }));
  meet('silence', 'silence', 'Three drowned readers', {},
    'A sign demands silence.', 1,
    pick('Cough', { odds: 48, help: ['luck', 28],
      win: ['', { gold: 9, marrow: 8 }],
      lose: ['', { curse: ['Shushed', 'mask', 3, [['cooldownRate', 'inc', -15], ['critChance', 'add', -4]]] }] }),
    pick('Take your boots off', { win: ['', { ward: 13, xp: 3 }] }),
    pick('Pass a note', { need: { stat: ['wit', 13] }, win: ['', { xp: 10, marrow: 5 }] }));
})(typeof window !== 'undefined' ? window : globalThis);
