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
  meet('waiting', 'waiting', 'The waiting room', { light: [0.8, 2.4, 0.6, '#f3eb9c', 0.04], again: 'The waiting room. The same three patients, and a new number for you. It is a longer number.' },
    'Three dead patients on a bench, holding tickets. The sign says NOW SERVING 3. You are handed 4,012.', 0,
    pick('Take a seat', { win: ['You read a leaflet about your symptoms. You have all of them. The rest does you good, though.', { heal: 14, xp: 2, learn: { rests: 1 } }] }),
    pick('Swap tickets with your neighbour', { odds: 55, help: ['finesse', 30],
      win: ['Number four. He will not be needing it. He has not needed anything since the spring.', { marrow: 3, flag: '#ticket', next: ['surgeon', 2] }],
      lose: ['He has a firm grip on it, and something catching. You come away with that instead.', { curse: ['Under the weather', 'vial', 2, [['maxHp', 'more', -8]]] }] }),
    pick('Push to the front', { win: ['Nobody shouts. They only stand up, all together, for the first time in years.', { fight: { who: 'pesthouse_outpatient', n: 2, name: 'Next in line', hp: 0.8, pay: 1.8 } }] }));
  meet('surgeon', 'surgeon', 'The doctor will see you now', { light: [0.8, 2.4, 0.7, '#c8f08a', 0.05], again: 'The plague doctor again. “Back so soon,” he says. “They never come back. I had rather planned on that.”' },
    'A plague doctor is wiping down a table. “And what seems to be the trouble?” he asks your legs.', 1,
    pick('Let him bleed you', { cost: { life: 18 }, win: ['He takes out the bad blood. It turns out that you are mostly bad blood, and quicker without it.', { buff: ['Balanced humours', 'blood', 5, [['attackSpeed', 'more', 10], ['allDamage', 'more', 9]]] }] }),
    pick('Ask for a second opinion', { win: ['He turns the mask round and thinks again. “Still dying,” he says, and gives you a sweet for being brave.', { heal: 10, xp: 3 }] }),
    pick('Operate on him instead', { odds: 50, help: ['finesse', 28],
      win: ['Straw, lavender, and eleven wedding rings. He talks you through the stitches.', { gold: 13, loot: 'chest' }],
      lose: ['“You are not a real doctor either,” he says. Now it is professional.', { fight: { who: 'pesthouse_doctor', rank: 'elite', name: 'The locum' } }] }),
    pick('Hand over number four', { need: { flag: '#ticket' }, win: ['He checks it twice. Nobody has ever been number four. He unlocks the good cabinet and lets you choose.', { draft: 1, clear: '#ticket' }] }));
  meet('leech', 'leechcot', 'A growing leech', {},
    'A leech the size of a bolster is tucked up in a cot. The chart on the end says UNDERFED.', 1,
    pick('Feed it', { cost: { life: 14 }, win: ['It takes a pint and looks up at you with something close to love. It will not be left behind.', { buff: ['A grateful leech', 'blood', 5, [['lifesteal', 'add', 3], ['allDamage', 'more', 8]]] }] }),
    pick('Correct the chart', { win: ['You write OVERFED. It reads this, goes quiet, and pushes what is left of its supper towards you.', { xp: 3, marrow: 3 }] }),
    pick('Wring it out', { odds: 50, help: ['might', 32],
      win: ['Four pints, none of them yours, and a glass eye.', { heal: 30, marrow: 7 }],
      lose: ['It had been hoping to do the same to you. It is better at it.', { hurt: 15 }] }));
  meet('visitor', 'visitor', 'Visiting hours', {},
    'A patient is sitting up in bed. No grapes, no visitors, nothing below the waist. “You came,” he says.', 0,
    pick('Pretend to be family', { win: ['You ask after the legs. They were discharged on Tuesday. They write.', { heal: 9, xp: 3 }] }),
    pick('Finish his supper', { odds: 56, help: ['vigor', 26],
      win: ['Broth. It is good, which surprises you both.', { heal: 45, buff: ['Hospital broth', 'vial', 3, [['resVenom', 'add', 20], ['maxHp', 'more', 6]]] }],
      lose: ['That was not his supper. That was what they took out.', { hurt: 8, curse: ['Second helpings', 'vial', 2, [['healPower', 'more', -25]]] }] }),
    pick('Take his pulse', { win: ['He asks for it back. By then you are at the door with it.', { buff: ['Two pulses', 'heart', 4, [['maxHp', 'more', 9], ['regenPct', 'add', 0.25]]], curse: ['Missed by a patient', 'eye', 4, [['luck', 'add', -7]]] }] }));

  /* ==================== 9 The Humming Tombs ==================== */
  biome = 9;
  meet('tellbees', 'tellbees', 'Telling the bees', { light: [0.8, 2.4, 0.6, '#ffc02e', 0.05] },
    'A dead beekeeper is loitering by a hive. “Someone has to tell them,” he says. “I can’t find the words.”', 1,
    pick('Tell them for him', { odds: 52, help: ['wit', 34],
      win: ['You do it well. There is a silence, and then eleven thousand very small sobs. They have a collection.', { marrow: 12 }],
      lose: ['You start with “the good news”. It was not the way in.', { fight: { who: 'apiary_bee', n: 3, name: 'Next of kin', hp: 0.7, pay: 1.2 } }] }),
    pick('Suggest that he leaves a note', { win: ['“Dear all,” he writes, and stops, and cries for a bit. He pays you for the pencil.', { xp: 4, marrow: 3 }] }),
    pick('Tell them that you have, too', { need: { deaths: 3 }, win: ['{deaths} times, you say. The hive goes quiet. Then it wants to hear about every one.', { xp: 9, heal: 12 }] }));
  meet('waggle', 'waggle', 'Dancing on a grave', {},
    'A bee the size of a spaniel is dancing on a tombstone. It is not disrespect. It is directions.', 0,
    pick('Applaud', { win: ['It bows, all six knees. For an encore it does the one about the lilies.', { xp: 3, marrow: 3 }] }),
    pick('Follow the directions', { odds: 58, help: ['wit', 32],
      win: ['Left, left, down, and mind the widow. It has put in the traps, with small sad hops.', { map: 1, xp: 5 }],
      lose: ['You take a wiggle for a waggle, and walk into a wall with great confidence.', { hurt: 7, xp: 2 }] }),
    pick('Dance back', { odds: 46, help: ['finesse', 36],
      win: ['You have promised it something. You do not know what. It has told the others, and they are thrilled.', { buff: ['Engaged, possibly', 'wing', 4, [['minionCount', 'add', 1], ['poisonChance', 'add', 12]]] }],
      lose: ['You have said something about its mother. Its mother has eleven thousand children.', { curse: ['Talk of the hive', 'wing', 3, [['damageTaken', 'more', 9]]] }] }));
  meet('mellified', 'mellified', 'Good for the joints', { light: [0.7, 2.6, 0.7, '#ffb02a', 0.03], again: 'The mellified man, a little lower in the tomb than last time. “Business is good,” he says, and wobbles.' },
    'A man steeped in honey sits up in his tomb with a ladle and a price list. “I’m very good for joints,” he says.', 1,
    pick('Buy a ladleful', { cost: { gold: 7 }, win: ['Sweet, then smoky, then somebody. Your knees have not felt like this since they were new.', { heal: 40, buff: ['Mellified', 'flask', 5, [['regenPct', 'add', 0.35], ['resAll', 'add', 8]]] }] }),
    pick('Ask which part that was', { win: ['“Elbow,” he says. “There’s no charge for elbow.”', { heal: 11, xp: 2 }] }),
    pick('Climb in with him', { win: ['It is warm, and nobody has ever climbed out in a hurry. You leave a boot, and some of the leg hair.', { heal: 75, curse: ['Sticky', 'vial', 3, [['attackSpeed', 'more', -9], ['moveSpeed', 'inc', -15]]] }] }));
  meet('waxsaint', 'waxsaint', 'A saint, running low', { light: [1, 3, 0.9, '#ffb04a', 0.16] },
    'A wax saint has burned down to the waist. “I used to be taller,” she says. “People used to look up.”', 2,
    pick('Blow her out', { odds: 50, help: ['resolve', 32],
      win: ['She sighs, and the smoke smells of lavender and going home. She has left you what she was guarding.', { marrow: 13, gone: 1 }],
      lose: ['She lights again. She was always going to be that sort of candle.', { fight: { who: 'apiary_effigy', rank: 'elite', name: 'The saint, relit' } }] }),
    pick('Take a light from her', { cost: { life: 7 }, win: ['She leans in. It is a very holy burn. It hardly itches.', { buff: ['A saint’s light', 'candle', 6, [['burnChance', 'add', 12], ['lightRadius', 'inc', 25], ['allDamage', 'more', 7]]] }] }),
    pick('Kneel, so that she can look down', { win: ['She does. She takes her time over it. You both feel taller.', { ward: 13, xp: 3, learn: { shrines: 1 } }] }));

  /* ==================== 10 The Old Salt Mine ==================== */
  biome = 10;
  meet('rockfall', 'rockfall', 'A voice behind the rocks', { again: 'The rockfall. “Is that you?” says the voice. “I’ve thought of some more things to say.”' },
    'The tunnel has come down. “No hurry,” says a voice behind the rocks. “I’ve only been in here since my wedding.”', 2,
    pick('Dig him out', { odds: 44, help: ['might', 42],
      win: ['He is perfectly preserved. He looks at the wedding ring for a while, and tells you to keep it all.', { marrow: 12, gold: 4, gone: 1 }],
      lose: ['You get one rock out. It was the one that was holding up the others.', { hurt: 14 }] }),
    pick('Offer to fetch his wages', { win: ['A hand comes out with a brass tally on it: number 88. “They’ll say I owe them for the rope,” he says.', { xp: 3, flag: '#tally', next: ['payday', 2] }] }),
    pick('Keep him company', { win: ['He does all the talking. He has been saving it up.', { heal: 10, xp: 3, learn: { rests: 1 } }] }));
  meet('payday', 'payday', 'The pay window', { light: [0.7, 2.4, 0.7, '#ffe9d2', 0.05] },
    'A pickled clerk sits behind an iron grille. “Name and number,” he says, licking a pencil. The pencil objects.', 2,
    pick('Make up a number', { odds: 45, help: ['luck', 32],
      win: ['“Eighty-nine,” you say. He counts out forty years, less lunch.', { gold: 17 }],
      lose: ['“Eighty-nine,” you say. Behind you, eighty-nine clears his throat.', { fight: { who: 'saltmine_miner', rank: 'elite', name: 'Number eighty-nine' } }] }),
    pick('Sign on for a shift', { cost: { life: 12 }, win: ['Eleven hours. You are paid in salt, and in the kind of shoulders that hurt.', { buff: ['A day’s work', 'hammer', 6, [['might', 'add', 8], ['physDamage', 'more', 10], ['armour', 'inc', 15]]] }] }),
    pick('Ask about the pension', { win: ['He laughs until a piece of him comes off. He says that you may as well have it.', { xp: 3, marrow: 4 }] }),
    pick('Hand over tally 88', { need: { flag: '#tally' }, win: ['All of it, less the rope. You did say that you would take it back to him. You did say that.', { marrow: 11, gold: 14, clear: '#tally' }] }));
  meet('canary', 'canary', 'A canary, on its back', { again: 'The canary, on its back. “Me again,” it says. “That should tell you something about this place.”' },
    'A canary is lying on its back in a cage. It opens one eye. “Don’t mind me,” it says. “I’m a warning.”', 1,
    pick('Take the cage along', { cost: { gold: 4 }, win: ['It faints at every trap, and once at your singing.', { buff: ['A second opinion', 'feather', 5, [['trapDodge', 'add', 30], ['dodge', 'add', 5]]], gone: 1 }] }),
    pick('Ask what it died of', { win: ['“Being believed too late,” it says. It has kept a few bits of the people who did not listen.', { xp: 4, marrow: 3 }] }),
    pick('Open the cage', { odds: 52, help: ['luck', 28],
      win: ['It flies round once, for the look of it, and shows you where the last lot dropped everything.', { gold: 10, loot: 'chest', gone: 1 }],
      lose: ['It whistles. So that was what the cage was for.', { fight: { who: 'saltmine_canary', n: 3, name: 'Also a warning', hp: 0.7, pay: 1.2 } }] }));
  meet('lookback', 'lookback', 'She looked back', {},
    'A woman made of salt has her back to you. “Is the city still on fire?” she asks. “I’m not supposed to look.”', 2,
    pick('Look for her', { odds: 50, help: ['resolve', 38],
      win: ['It went out some time ago, you tell her. “Oh,” she says. “Well, that was a waste of a good neck.”', { xp: 8, marrow: 6 }],
      lose: ['You look. It is still on fire. Your left leg goes white, and rather quiet.', { curse: ['A little salted', 'gem', 3, [['attackSpeed', 'more', -8], ['moveSpeed', 'inc', -15]]] }] }),
    pick('Take a pinch', { win: ['Just from the hem. She says nothing. You throw some over your shoulder, and it is the wrong shoulder.', { marrow: 8, curse: ['The wrong shoulder', 'dust', 3, [['luck', 'add', -10]]] }] }),
    pick('Say that it is only smoke', { win: ['“Good,” she says, and lets her shoulders down, with a noise like a shelf going.', { ward: 13, xp: 3 }] }));

  /* ==================== 11 The Clockwork Crypt ==================== */
  biome = 11;
  meet('windup', 'windup', 'A key in his back', {},
    'A clockwork boy has stopped with one hand held out. The label round his neck says NOT MORE THAN SIX.', 0,
    pick('Six turns', { win: ['He takes your hand, walks you to the end of the corridor, and stops. It was good to have company.', { heal: 9, xp: 3 }] }),
    pick('Seven', { odds: 48, help: ['luck', 30],
      win: ['He runs, laughing, straight through a wall. There was a room behind that wall.', { marrow: 7, loot: 'chest', gone: 1 }],
      lose: ['Something goes ping. Some of it goes ping into you.', { hurt: 15 }] }),
    pick('Try the key on yourself', { cost: { life: 9 }, win: ['It fits. You had not known that there was a hole.', { buff: ['Wound up', 'key', 4, [['attackSpeed', 'more', 14], ['moveSpeed', 'inc', 15]]] }] }));
  meet('fastclock', 'fastclock', 'Eleven minutes fast', { light: [0.8, 2.6, 0.7, '#ffd48a', 0.03] },
    'A great clock, eleven minutes fast. A notice asks visitors not to correct it. It is stained with visitors.', 2,
    pick('Correct it', { odds: 50, help: ['finesse', 32],
      win: ['You get your eleven minutes back. You spend them lying down.', { heal: 40, mana: 100 }],
      lose: ['Wrong way. You are now twenty-two minutes behind everybody who would like to hit you.', { curse: ['Running late', 'clock', 3, [['cooldownRate', 'inc', -18], ['attackSpeed', 'more', -6]]] }] }),
    pick('Put it further on', { cost: { life: 11 }, win: ['It is suddenly much later, and you are suddenly much lower.', { skip: 1 }] }),
    pick('Wait for it to strike', { win: ['It strikes thirteen. A small door opens, and a small hand pays you for being on time.', { xp: 3, gold: 3, marrow: 2 }] }));
  meet('musicbox', 'musicbox', 'The same tune since Tuesday', { light: [0.8, 2.4, 0.6, '#ffb0c8', 0.03] },
    'A music box, about the size of a coffin. The dancer has been going round since Tuesday. Her good eye is shut.', 2,
    pick('Cut in', { odds: 46, help: ['finesse', 38],
      win: ['You hold the pose. So does she. From somewhere inside the box there is applause.', { xp: 6, marrow: 9 }],
      lose: ['She has always danced alone. There is a reason for that, and it has two edges.', { fight: { who: 'clockwork_dancer', rank: 'elite', name: 'The soloist' } }] }),
    pick('Put some gold in', { cost: { gold: 8 }, win: ['She does the other dance, the one with the knives. You learn a lot, from close up.', { buff: ['The other dance', 'dagger', 5, [['critChance', 'add', 6], ['critMulti', 'add', 20]]] }] }),
    pick('Shut the lid', { win: ['The tune stops. In the quiet, a very small voice says thank you.', { mana: 50, heal: 6, xp: 2 }] }));
  meet('sparehands', 'sparehands', 'Spare hands', { light: [0.6, 2.2, 0.6, '#9ad4ff', 0.12] },
    'A clockmaker’s apprentice has a tray of hands, all labelled. “Swap?” he says. He is already holding one of yours.', 2,
    pick('Buy a steadier one', { cost: { gold: 12 }, win: ['It belonged to a safecracker. It keeps trying to go home at night.', { buff: ['A steadier hand', 'hand', 'run', [['critChance', 'add', 3], ['attackDamage', 'more', 5], ['spellDamage', 'more', 5]]] }] }),
    pick('Sell him that one', { win: ['He pays well, and gives you a hook to be going on with. It is not a good hook.', { gold: 32, curse: ['One hand short', 'hand', 'run', [['attackSpeed', 'more', -11]]] }] }),
    pick('Shake one', { win: ['A good firm grip, considering. When it lets go there is something in your palm.', { xp: 3, gold: 3, marrow: 2 }] }));

  /* ==================== 12 The Buried Theatre ==================== */
  biome = 12;
  meet('audition', 'audition', 'Auditions', { light: [0.8, 2.6, 0.7, '#ffecb8', 0.04], again: 'The three skulls look up. “You again,” says the middle one. “Have you been working on it?”' },
    'Three skulls sit behind a table. “Next,” says the one in the middle. “And what will you be dying of?”', 1,
    pick('Do a death scene', { odds: 48, help: ['wit', 34],
      win: ['You take nine minutes over it. They weep from the sockets. The part is yours. They will send for you.', { xp: 5, flag: '#part', next: ['curtain', 2] }],
      lose: ['“Thank you,” they say, in the voice that means no.', { xp: 3 }] }),
    pick('Offer to sweep the stage', { win: ['Nobody has ever offered. There are teeth in the boards, and you may keep what you find.', { xp: 3, marrow: 3 }] }),
    pick('Do one of your own', { need: { deaths: 8 }, win: ['You just remember one. “Too much,” says the end skull, writing it down. “But we can use it.”', { xp: 4, curse: ['It all came back', 'mask', 1, [['allDamage', 'more', -8]]], flag: '#part', next: ['curtain', 2] }] }));
  meet('curtain', 'curtain', 'Two minutes, please', { light: [0.9, 2.6, 0.7, '#ffecb8', 0.05] },
    'A stage manager grabs your sleeve. “You’re on,” she hisses. “I don’t care who you are. Somebody has to be on.”', 1,
    pick('Go on and make it up', { odds: 44, help: ['luck', 32],
      win: ['They laugh in all the wrong places. You find out later that it was a tragedy, and a hit.', { gold: 18 }],
      lose: ['The front row stands up. The front row is one man, and he has brought a pen.', { fight: { who: 'theatre_critic', rank: 'elite', name: 'The front row' } }] }),
    pick('Hold the curtain', { win: ['You hold it for the whole second act. She says you have a gift, and pays your coach fare in bone.', { xp: 4, heal: 6, marrow: 2 }] }),
    pick('Leave by the trapdoor', { cost: { life: 9 }, win: ['A flash, a puff of smoke, a scream. It gets the only round of the night.', { skip: 1 }] }),
    pick('Play the part you won', { need: { flag: '#part' }, win: ['You die beautifully. Then, just as rehearsed, you get up. They throw flowers. They throw the vases.', { revive: 1, clear: '#part' }] }));
  meet('panto', 'panto', 'Both halves', {},
    'A pantomime horse is not speaking to itself. The front half asks if you would pass something on.', 0,
    pick('Pass it on', { win: ['“He says he’s sorry.” “He can say what for.” You do this for an hour. They both tip you.', { xp: 4, marrow: 3 }] }),
    pick('Tell the back half that it is dead', { odds: 48, help: ['wit', 34],
      win: ['A long pause. “I did wonder,” it says. The front half reaches back, and holds its hoof.', { marrow: 13 }],
      lose: ['There is a scene. It is the best thing in the show.', { fight: { who: 'theatre_horse', rank: 'elite', name: 'Both halves', hp: 0.9 } }] }),
    pick('Ride it', { cost: { life: 6 }, win: ['It goes in two directions, both of them quickly.', { buff: ['Saddle sore', 'boots', 4, [['moveSpeed', 'inc', 30], ['dodge', 'add', 6]]] }] }));
  meet('prompter', 'prompter', 'A man who knows your lines', { light: [0.4, 2.6, 0.8, '#ffecb8', 0.05] },
    'A head in a box at the front of the stage is whispering your lines. You have not said any of them yet.', 2,
    pick('Say what he whispers', { odds: 58, help: ['wit', 30],
      win: ['It goes very smoothly. Now you know what you do next, and so do your hands.', { buff: ['Word perfect', 'scroll', 5, [['cooldownRate', 'inc', 15], ['damageTaken', 'more', -7]]] }],
      lose: ['He has lost his place. You have said “ow” now, so there has to be a reason for it.', { hurt: 12 }] }),
    pick('Ask for a bigger part', { odds: 24, help: ['luck', 26],
      win: ['He licks his pencil, crosses somebody out, and writes you in over the top.', { boon: 2 }],
      lose: ['“There are no small parts,” he whispers, looking at yours.', { xp: 3 }] }),
    pick('Ask how it ends', { win: ['He turns to the last page, then looks at you, and finds you a biscuit.', { heal: 14, xp: 2 }] }));

  /* ==================== 13 The Drowned Library ==================== */
  biome = 13;
  meet('lending', 'lending', 'The lending desk', { need: { not: '#borrowed' }, light: [0.8, 2.4, 0.7, '#74f0a0', 0.04] },
    'A drowned scribe is stamping books at a desk, up to his chest in ink. “One each,” he bubbles. “Back by Thursday.”', 1,
    pick('Borrow one', { win: ['It is called How to Hit Things. It is damp, but it is sound. He writes down where you live.', { buff: ['A borrowed book', 'book', 3, [['attackDamage', 'more', 11], ['spellDamage', 'more', 11]]], flag: '#borrowed', next: ['fines', 3] }] }),
    pick('Just browse', { win: ['You read one chapter standing up, moving your lips. Somebody’s finger had been marking the place.', { mana: 40, xp: 3, marrow: 2 }] }),
    pick('Join the library', { cost: { gold: 7 }, win: ['The form asks for your next of kin, and then for how much you would mind.', { buff: ['A library card', 'scroll', 'run', [['xpGain', 'inc', 14]]] }] }));
  meet('fines', 'fines', 'The fines department', { light: [0.8, 2.4, 0.7, '#74f0a0', 0.04], again: 'The card catalogue finds you between two shelves. The drawer is already open. The sum has gone up.' },
    'A card catalogue is blocking the aisle. One drawer slides open. It has your name in it, and a sum.', 2,
    pick('Pay', { cost: { gold: 8 }, win: ['The drawer shuts with a sigh. For the first time in your life you are in good standing.', { buff: ['In good standing', 'quill', 5, [['marrowGain', 'inc', 22], ['goldGain', 'inc', 10]]] }] }),
    pick('Dispute it', { odds: 45, help: ['wit', 36],
      win: ['It has been adding in the date. It goes rather pink about the handles, and refunds you.', { gold: 18 }],
      lose: ['It checks its records. It keeps them behind its teeth.', { fight: { who: 'library_catalogue', rank: 'elite', name: 'The fines department', hp: 0.8 } }] }),
    pick('Close the drawer, gently', { win: ['It was only lonely. It opens another one, with somebody’s bookmark in it. The bookmark is a rib.', { xp: 3, marrow: 3 }] }),
    pick('Hand the book back', { need: { flag: '#borrowed' }, win: ['On time. Every drawer opens at once. It gives you the deposits of all the people who were not.', { marrow: 16, clear: '#borrowed' }] }));
  meet('spoiler', 'spoiler', 'It knows how it ends', {},
    'A bookworm looks up from the last chapter, dabbing its mouth. “I know who did it,” it says. “Shall I say?”', 2,
    pick('Go on, then', { win: ['It was the gardener. You had not even known that there had been a murder, or that you were a suspect.', { xp: 11, curse: ['Spoiled', 'book', 2, [['critChance', 'add', -4]]] }] }),
    pick('Feed it something longer', { odds: 52, help: ['wit', 28],
      win: ['It finishes, weeping, and brings up an earlier meal: a purse, a boot and most of a librarian.', { gold: 11, loot: 'cache' }],
      lose: ['That was a cookery book. It has had an idea, and it has told its friend.', { fight: { who: 'library_bookworm', n: 2, name: 'Hungry reader', hp: 0.8, pay: 1.3 } }] }),
    pick('Put your fingers in your ears', { win: ['It tells you anyway, but kindly, and into the wrong ear.', { heal: 9, xp: 3 }] }));
  meet('silence', 'silence', 'Silence', {},
    'A sign says SILENCE. Three readers have drowned under it without making a sound. One looks up at your boots.', 1,
    pick('Cough', { odds: 48, help: ['luck', 28],
      win: ['Somebody coughs back. Then they all let go, and it takes a while, and there are coins in it.', { gold: 9, marrow: 8 }],
      lose: ['All three turn a page, at exactly the same time.', { curse: ['Shushed', 'mask', 3, [['cooldownRate', 'inc', -15], ['critChance', 'add', -4]]] }] }),
    pick('Take your boots off', { win: ['The one who looked up nods. For the first time in years you hear nothing at all.', { ward: 13, xp: 3 }] }),
    pick('Pass a note along', { need: { stat: ['wit', 13] }, win: ['IS ANYBODY ELSE DEAD? Three hands go up. Three sets of shoulders begin to shake.', { xp: 10, marrow: 5 }] }));
})(typeof window !== 'undefined' ? window : globalThis);
