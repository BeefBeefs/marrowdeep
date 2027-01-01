/* Marrowdeep items: bases, affixes, uniques, sets, generation, naming, scoring and the smith's arithmetic.
   Pure data and functions, no save access. MD.Meta owns the inventory. */
(function (root) {
  'use strict';
  const MD = root.MD, I = MD.Items = {};

  /* ---------- growth with item level ----------
     Flat stats have to chase the enemy curves, so they grow exponentially. Attributes and mana grow slowly.
     Everything measured in percent barely grows at all. */
  const clampLvl = l => MD.clamp(Math.floor(+l || 1), 1, 1000);
  const CURVES = {
    power: l => Math.pow(1.112, l - 1) * (1 + 0.02 * (l - 1)),
    guard: l => Math.pow(1.115, l - 1),
    life: l => Math.pow(1.108, l - 1),
    slow: l => 1 + 0.3 * Math.pow(l - 1, 0.62),
    pct: l => 1 + 0.25 * Math.log(1 + (l - 1) / 40)
  };
  const CURVE_OF = {
    weaponDamage: 'power', flatFire: 'power', flatFrost: 'power', flatStorm: 'power', flatShadow: 'power', spellPower: 'power', thorns: 'power',
    armour: 'guard', maxHp: 'life', ward: 'life', hpRegen: 'life', lifeOnHit: 'life', lifeOnKill: 'life',
    might: 'slow', finesse: 'slow', vigor: 'slow', wit: 'slow', resolve: 'slow', luck: 'slow', mana: 'slow', manaRegen: 'slow'
  };
  const curve = (stat, kind, l) => kind === 'add' && CURVE_OF[stat] ? CURVES[CURVE_OF[stat]](l) : 1;
  const round = v => { const a = Math.abs(v); return a >= 100 ? Math.round(v) : a >= 10 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100; };
  const grow = (mods, l) => mods.map(m => [m[0], m[1], round(m[2] * curve(m[0], m[1], l))]);
  I.curves = CURVES;

  const TIER_AT = I.tierAt = [1, 10, 20, 32, 46, 62, 82, 110];      // item level where each of the 8 looks begins
  I.tierOf = ilvl => { let t = 0; while (t < 7 && ilvl >= TIER_AT[t + 1]) t++; return t; };

  /* ---------- bases: {id, slot, type, icon, weight, names[8], mods at item level 1} ---------- */
  const B = I.bases = {};
  const base = (id, slot, type, icon, weight, mods, names) => { B[id] = { id, slot, type, icon, weight, mods, names: names.split('|') }; };

  base('spade', 'weapon', 'spade', 'spade', 10, [['weaponDamage', 'add', 2.6], ['secretChance', 'add', 3], ['marrowGain', 'inc', 4]],
    'Rusty spade|Parish spade|Clay cutter|Coffin lifter|Black iron spade|Tombwright spade|Ossuary shovel|Last shovel');
  base('sword', 'weapon', 'sword', 'sword', 10, [['weaponDamage', 'add', 2.5], ['attackSpeed', 'more', 6], ['doubleStrike', 'add', 4]],
    'Notched sword|Militia sword|Arming sword|Crypt blade|Knight sword|Mourning blade|Oathbreaker|Kingsteel sword');
  base('axe', 'weapon', 'axe', 'axe', 10, [['weaponDamage', 'add', 3], ['attackSpeed', 'more', -5], ['bleedChance', 'add', 10], ['cleave', 'add', 8]],
    'Kindling axe|Woodcutter axe|Bearded axe|Root hewer|Headsman axe|Black moon axe|Bone splitter|Gallows axe');
  base('mace', 'weapon', 'mace', 'mace', 10, [['weaponDamage', 'add', 3.5], ['attackSpeed', 'more', -11], ['stunChance', 'add', 6]],
    'Table leg|Knobbed club|Iron mace|Flanged mace|Bell hammer|Sexton maul|Reliquary mace|Cathedral maul');
  base('dagger', 'weapon', 'dagger', 'dagger', 10, [['weaponDamage', 'add', 1.8], ['attackSpeed', 'more', 22], ['critChance', 'add', 4]],
    'Bread knife|Boot knife|Stiletto|Grave needle|Misericorde|Shadow fang|Ritual knife|Whisper');
  base('spear', 'weapon', 'spear', 'spear', 10, [['weaponDamage', 'add', 2.7], ['penetration', 'add', 10], ['openerDamage', 'inc', 18]],
    'Sharpened pole|Boar spear|Militia pike|Barbed spear|Winged spear|Vigil lance|Bone pike|Kingspear');
  base('staff', 'weapon', 'staff', 'staff', 10, [['weaponDamage', 'add', 1.2], ['spellPower', 'add', 3], ['spellDamage', 'inc', 12], ['manaRegen', 'add', 0.5]],
    'Walking stick|Hedge staff|Ash staff|Candle staff|Rune staff|Marrow staff|Hollow staff|Star crook');

  base('shield', 'offhand', 'shield', 'shield', 10, [['armour', 'add', 4.5], ['block', 'add', 10]],
    'Barrel lid|Plank shield|Round shield|Kite shield|Tombstone shield|Iron door|Reliquary shield|Black gate');
  base('lamp', 'offhand', 'lantern', 'lantern', 8, [['ward', 'add', 3.5], ['lightRadius', 'inc', 15], ['marrowGain', 'inc', 4]],
    'Tallow lamp|Tin lantern|Horn lantern|Storm lantern|Corpse lamp|Vigil lantern|Saintlight|Drowned star');
  base('grimoire', 'offhand', 'book', 'book', 8, [['spellPower', 'add', 1.8], ['spellDamage', 'inc', 8], ['mana', 'add', 6]],
    'Damp almanac|Parish register|Hedge grimoire|Name book|Skinbound book|Funeral codex|Black psalter|Unwritten book');

  /* three weights of armour in each slot: plate stops blows, leather avoids them, cloth wards and channels */
  const ARMOUR = [
    ['helm', 'helm', 1, 'Dented pot|Iron cap|Kettle helm|Visored helm|Warden helm|Mourner greathelm|Ossuary helm|Crownless helm',
      'Rat hood|Hide cap|Poacher hood|Leather mask|Wolf hood|Nightjar mask|Wyrmhide hood|Faceless hood',
      'Sackcloth hood|Mourning veil|Candle cowl|Hedge hat|Ash cowl|Confessor cowl|Saint cloth veil|Hollow halo'],
    ['chest', 'chest', 1.6, 'Patched mail|Chain shirt|Iron cuirass|Banded plate|Warden plate|Mourner plate|Ossuary plate|Black court plate',
      'Rat leathers|Hide jerkin|Poacher coat|Studded coat|Wolf leathers|Nightjar coat|Wyrmhide coat|Nameless leathers',
      'Burial shroud|Mourning dress|Candle robe|Hedge robe|Ash vestment|Confessor robe|Saint cloth robe|Hollow vestment'],
    ['gloves', 'gloves', 0.75, 'Rusted gauntlets|Chain mitts|Iron gauntlets|Banded gauntlets|Warden gauntlets|Mourner gauntlets|Ossuary gauntlets|Black court gauntlets',
      'Work gloves|Hide gloves|Poacher gloves|Studded gloves|Wolf gloves|Nightjar gloves|Wyrmhide gloves|Nameless gloves',
      'Hand wraps|Mourning gloves|Candle mitts|Hedge gloves|Ash wraps|Confessor gloves|Saint cloth wraps|Hollow hands'],
    ['boots', 'boots', 0.75, 'Iron clogs|Chain boots|Iron greaves|Banded greaves|Warden greaves|Mourner greaves|Ossuary greaves|Black court greaves',
      'Muddy boots|Hide boots|Poacher boots|Studded boots|Wolf boots|Nightjar boots|Wyrmhide boots|Nameless boots',
      'Foot wraps|Mourning shoes|Candle slippers|Hedge shoes|Ash sandals|Confessor shoes|Saint cloth shoes|Hollow steps']
  ];
  const EXTRA = {
    helm: { plate: [], leather: [['critChance', 'add', 1]], cloth: [['mana', 'add', 4]] },
    chest: { plate: [['maxHp', 'add', 3]], leather: [['maxHp', 'add', 2]], cloth: [['spellDamage', 'inc', 6]] },
    gloves: { plate: [['blockPower', 'add', 3]], leather: [['attackSpeed', 'inc', 3]], cloth: [['cooldownRate', 'inc', 4]] },
    boots: { plate: [['stunResist', 'add', 8]], leather: [['moveSpeed', 'inc', 6]], cloth: [['trapDodge', 'add', 8]] }
  };
  for (const [slot, icon, k, plate, leather, cloth] of ARMOUR) {
    base(slot + '_plate', slot, slot + '_plate', icon, 10, [['armour', 'add', round(4 * k)]].concat(EXTRA[slot].plate), plate);
    base(slot + '_leather', slot, slot + '_leather', icon, 10, [['armour', 'add', round(2.2 * k)], ['dodge', 'add', round(1.6 * k)]].concat(EXTRA[slot].leather), leather);
    base(slot + '_cloth', slot, slot + '_cloth', icon, 10, [['armour', 'add', round(1 * k)], ['ward', 'add', round(2.6 * k)]].concat(EXTRA[slot].cloth), cloth);
  }
  base('belt', 'belt', 'belt', 'belt', 10, [['armour', 'add', 1.8], ['maxHp', 'add', 3]],
    'Rope belt|Leather belt|Studded belt|Chain girdle|Warden girdle|Bonebuckle belt|Ossuary girdle|Jailer belt');
  base('sash', 'belt', 'sash', 'belt', 8, [['ward', 'add', 2], ['flaskHeal', 'add', 5]],
    'Torn sash|Linen sash|Flask sash|Mourning sash|Apothecary sash|Bell cord|Saint cloth sash|Hangman cord');
  base('locket', 'amulet', 'locket', 'amulet', 10, [['maxHp', 'inc', 5]],
    'Empty locket|Tin locket|Silver locket|Hair locket|Widow locket|Bone cameo|Saint portrait|Nobody locket');
  base('charm', 'amulet', 'charm', 'amulet', 10, [['allDamage', 'inc', 5]],
    'Rat tail charm|Knuckle charm|Tooth charm|Claw charm|Crow charm|Fang necklace|Finger necklace|Jawbone charm');
  base('beads', 'amulet', 'beads', 'amulet', 10, [['spellDamage', 'inc', 6], ['mana', 'add', 3]],
    'Wooden beads|Clay beads|Prayer beads|Ash beads|Eye beads|Marrow rosary|Star rosary|Silent beads');
  base('band', 'ring', 'band', 'ring', 10, [['physDamage', 'inc', 5]],
    'Bent nail ring|Iron band|Steel band|Coffin nail ring|Blackened band|Bone band|Warden seal|Pit band');
  base('signet', 'ring', 'signet', 'ring', 8, [['goldGain', 'inc', 8], ['itemRarity', 'inc', 5]],
    'Brass ring|Copper signet|Silver signet|Debtor signet|Gold signet|Tollkeeper signet|Reliquary signet|Dead house signet');
  base('knot', 'ring', 'knot', 'ring', 10, [['maxHp', 'add', 2.5], ['hpRegen', 'add', 0.15]],
    'Twine ring|Root ring|Hair ring|Thorn ring|Vein ring|Heartwood ring|Sinew ring|Promise ring');
  base('eyering', 'ring', 'eyering', 'ring', 10, [['critChance', 'add', 1.2], ['critMulti', 'add', 6]],
    'Glass ring|Cat eye ring|Toad stone ring|Moonstone ring|Blood stone ring|Weeping ring|Many-eyed ring|Unblinking ring');
  // the starting tool. Not in the drop pool. Its enhancements add damage directly, since there is no base to scale.
  base('borrowedspade', 'weapon', 'spade', 'spade', 0, [['secretChance', 'add', 2]],
    'Borrowed spade|Borrowed spade|Borrowed spade|Borrowed spade|Borrowed spade|Borrowed spade|Borrowed spade|Borrowed spade');
  B.borrowedspade.perEnh = [['weaponDamage', 'add', 0.4]];

  const SLOT_WEIGHT = { weapon: 15, offhand: 9, helm: 10, chest: 10, gloves: 10, boots: 10, belt: 9, amulet: 9, ring: 14 };
  I.slots = Object.keys(SLOT_WEIGHT);
  I.slotName = s => ({ weapon: 'Weapon', offhand: 'Off hand', helm: 'Head', chest: 'Body', gloves: 'Hands', boots: 'Feet', belt: 'Belt', amulet: 'Neck', ring: 'Ring', ring1: 'Left ring', ring2: 'Right ring' }[s] || s);
  I.equipSlots = item => item.slot === 'ring' ? ['ring1', 'ring2'] : [item.slot];

  /* ---------- affixes ----------
     slots string: letter + weight. W weapon, O off hand, H head, C body, G hands, B feet, L belt, A neck, R ring.
     Seven tiers unlock with item level; tier multiplies the value and picks one of three names. */
  const LET = { W: 'weapon', O: 'offhand', H: 'helm', C: 'chest', G: 'gloves', B: 'boots', L: 'belt', A: 'amulet', R: 'ring' };
  const AFF_AT = I.affixTierAt = [1, 8, 18, 30, 45, 65, 90], AFF_MULT = [1.7, 2, 2.3, 2.6, 2.9, 3.2, 3.6];   // drops are rare, so rolls are generous
  const A = I.affixes = {};
  const affix = (kind, id, slots, names, mods, minLvl) => {
    const sl = {}; for (const p of slots.split(' ')) sl[LET[p[0]]] = +p.slice(1);
    A[id] = { id, kind, slots: sl, names: names.split('|'), mods, minLvl: minLvl || 1 };
  };
  const pre = affix.bind(null, 'prefix'), suf = affix.bind(null, 'suffix');

  pre('sharp', 'W14 G4 R5', 'Honed|Keen|Murderous', [['weaponDamage', 'add', 0.9]]);
  pre('heavy', 'W10 G6 R5 A4', 'Heavy|Brutal|Skull-splitting', [['physDamage', 'inc', 6]]);
  pre('angry', 'W8 G6 A5 L3', 'Angry|Vicious|Merciless', [['attackDamage', 'inc', 5]]);
  pre('grim', 'W4 A5 R3', 'Grim|Dire|Baleful', [['allDamage', 'inc', 4]]);
  pre('smoulder', 'W7 G3 R4', 'Smoldering|Burning|Kiln-fired', [['flatFire', 'add', 0.9]]);
  pre('chilly', 'W7 G3 R4', 'Chilly|Frostbitten|Rimebound', [['flatFrost', 'add', 0.9]]);
  pre('crackle', 'W7 G3 R4', 'Crackling|Stormlit|Thunderstruck', [['flatStorm', 'add', 0.9]]);
  pre('gloom', 'W7 G3 R4', 'Gloomy|Lightless|Eclipsed', [['flatShadow', 'add', 0.9]]);
  pre('warm', 'W4 O4 A4 R4', 'Warm|Scorching|Infernal', [['fireDamage', 'inc', 8]]);
  pre('cold', 'W4 O4 A4 R4', 'Cold|Bitter|Glacial', [['frostDamage', 'inc', 8]]);
  pre('charged', 'W4 O4 A4 R4', 'Humming|Charged|Tempestuous', [['stormDamage', 'inc', 8]]);
  pre('toxic', 'W4 O4 A4 R4', 'Sour|Toxic|Pestilent', [['venomDamage', 'inc', 8]]);
  pre('umbral', 'W4 O4 A4 R4', 'Murky|Umbral|Abyssal', [['shadowDamage', 'inc', 8]]);
  pre('scribbled', 'W7 O8 A5 R3', 'Scribbled|Inscribed|Runic', [['spellPower', 'add', 1.1]]);
  pre('muttering', 'W5 O7 H6 A6 C3', 'Muttering|Chanting|Howling', [['spellDamage', 'inc', 6]]);
  pre('stout', 'O8 H9 C10 G8 B8 L7', 'Stout|Reinforced|Ironclad', [['armour', 'add', 2]]);
  pre('stubborn', 'O6 H5 C7 G4 B4 L4', 'Sturdy|Stubborn|Immovable', [['armour', 'inc', 7]]);
  pre('healthy', 'O4 H8 C10 G4 B6 L10 A5 R5', 'Healthy|Hale|Unkillable', [['maxHp', 'add', 3.2]]);
  pre('hearty', 'H3 C7 L6 A4', 'Hearty|Robust|Colossal', [['maxHp', 'inc', 4]]);
  pre('warded', 'O7 H6 C6 G4 B4 L4 A5', 'Warded|Blessed|Hallowed', [['ward', 'add', 2.8]]);
  pre('prickly', 'O6 C6 H3 G3 L3', 'Prickly|Barbed|Vengeful', [['thorns', 'add', 1.3]]);
  pre('mirrored', 'O5 C4 H2', 'Polished|Mirrored|Unforgiving', [['thornsPct', 'add', 6]], 8);
  pre('bossy', 'W4 O6 H6 A5 R3', 'Bossy|Commanding|Tyrannical', [['minionDamage', 'inc', 9]]);
  pre('ragged', 'W6 G5 R3', 'Ragged|Serrated|Gutting', [['bleedPower', 'inc', 12]]);
  pre('sooty', 'W5 G4 O3 R3', 'Sooty|Blistering|Cremating', [['burnPower', 'inc', 12]]);
  pre('rancid', 'W5 G4 O3 R3', 'Rancid|Festering|Blighted', [['poisonPower', 'inc', 12]]);
  pre('defiant', 'W5 A4 H3', 'Defiant|Insolent|Kingslaying', [['bossDamage', 'inc', 8]]);
  pre('envious', 'W4 R4 G3', 'Envious|Spiteful|Leveling', [['eliteDamage', 'inc', 10]]);
  pre('sudden', 'W5 B4 G3', 'Sudden|Ambushing|Unannounced', [['openerDamage', 'inc', 12]]);
  pre('desperate', 'W3 C3 A3 R3', 'Nervous|Desperate|Cornered', [['desperateDamage', 'inc', 14]]);
  pre('padded', 'C5 H4 L4 O3', 'Padded|Cushioned|Merciful', [['damageTaken', 'inc', -2]], 12);
  pre('patient', 'W3 G4 A3', 'Patient|Rhythmic|Relentless', [['comboDamage', 'add', 0.7]]);

  suf('ox', 'W5 G5 H3 C3 L5 A4 R5', 'the ox|the ogre|the titan', [['might', 'add', 2]]);
  suf('cat', 'W5 G5 B6 H3 A4 R5', 'the cat|the fox|the acrobat', [['finesse', 'add', 2]]);
  suf('boar', 'C6 H4 B4 L6 A4 R5', 'the boar|the bear|the mountain', [['vigor', 'add', 2]]);
  suf('owl', 'W4 O6 H6 A5 R5', 'the owl|the scholar|the oracle', [['wit', 'add', 2]]);
  suf('mule', 'O5 H4 C5 B4 L5 A3', 'the mule|the monk|the martyr', [['resolve', 'add', 2]]);
  suf('magpie', 'B3 L4 A4 R6 G2', 'the magpie|the gambler|the jackpot', [['luck', 'add', 2]]);
  suf('haste', 'W8 G8 R3', 'haste|frenzy|bad decisions', [['attackSpeed', 'inc', 3]]);
  suf('needles', 'W7 G5 H4 R4 A3', 'needles|incision|surgery', [['critChance', 'add', 1.1]]);
  suf('malice', 'W7 G4 A5 R4', 'malice|cruelty|atrocity', [['critMulti', 'add', 8]]);
  suf('prying', 'W6 G3 R3', 'prying|cracking|unmaking', [['penetration', 'add', 2.5]]);
  suf('echoes', 'W5 G3', 'the stutter|the second blow|the encore', [['doubleStrike', 'add', 2]], 6);
  suf('reaping', 'W6 G3', 'reaping|harvest|the wide arc', [['cleave', 'add', 5]]);
  suf('mercykill', 'W4 R2', 'mercy|the short drop|the final word', [['executeAt', 'add', 1.5]], 10);
  suf('waste', 'W4 G2', 'excess|overkill|collateral', [['overkill', 'add', 9]]);
  suf('leeching', 'W5 G3 A4 R4', 'the leech|the tick|the vampire', [['lifesteal', 'add', 0.35]], 5);
  suf('sipping', 'W5 G5 R5', 'sipping|drinking|gulping', [['lifeOnHit', 'add', 0.25]]);
  suf('scavenging', 'W4 H3 L4 A3 R4', 'the scavenger|the carrion crow|the feast', [['lifeOnKill', 'add', 1.4]]);
  suf('mending', 'C6 H4 L6 A5 R5', 'mending|recovery|the unburied', [['hpRegen', 'add', 0.2]]);
  suf('ducking', 'B7 C4 H3 G2', 'ducking|the eel|absence', [['dodge', 'add', 1.2]]);
  suf('doors', 'O12', 'the door|the gate|the portcullis', [['block', 'add', 2.4]]);
  suf('kilnkept', 'O4 H5 C5 G4 B5 L4 A3 R5', 'the hearth|the kiln|the pyre', [['resFire', 'add', 7]]);
  suf('wintering', 'O4 H5 C5 G4 B5 L4 A3 R5', 'the scarf|the hermit|the long winter', [['resFrost', 'add', 7]]);
  suf('rubber', 'O4 H5 C5 G4 B5 L4 A3 R5', 'grounding|the lightning rod|the dead calm', [['resStorm', 'add', 7]]);
  suf('antidote', 'O4 H5 C5 G4 B5 L4 A3 R5', 'the antidote|the taster|the apothecary', [['resVenom', 'add', 7]]);
  suf('candles', 'O4 H5 C5 G4 B5 L4 A3 R5', 'the candle|the vigil|the dawn', [['resShadow', 'add', 7]]);
  suf('prudence', 'O2 C2 A3 R2', 'prudence|caution|paranoia', [['resAll', 'add', 3]], 12);
  suf('bleeding', 'W7 G4', 'paper cuts|open veins|the abattoir', [['bleedChance', 'add', 5]]);
  suf('tinder', 'W5 O3 G4 R2', 'tinder|arson|the inferno', [['burnChance', 'add', 4]]);
  suf('spoilage', 'W5 O3 G4 R2', 'spoiled milk|the viper|the epidemic', [['poisonChance', 'add', 5]]);
  suf('drafts', 'W5 O3 G4 R2', 'cold drafts|numb fingers|the avalanche', [['chillChance', 'add', 5]]);
  suf('static', 'W5 O3 G4 R2', 'static|loose wires|the thunderhead', [['shockChance', 'add', 5]]);
  suf('concussion', 'W4 G3 H2', 'headaches|concussion|the closed coffin', [['stunChance', 'add', 1.6]]);
  suf('lingering', 'W3 O4 A3 R2', 'lingering|persistence|the long illness', [['statusDuration', 'inc', 7]]);
  suf('recall', 'O6 H6 G4 A4', 'recall|quick thinking|foresight', [['cooldownRate', 'inc', 4]]);
  suf('depths', 'O6 H4 C3 A5 L3', 'the well|the cistern|the deep', [['mana', 'add', 5]]);
  suf('springs', 'O5 H4 A5 R3', 'the trickle|the spring|the flood', [['manaRegen', 'add', 0.25]]);
  suf('repeating', 'W2 O4 A3', 'repetition|the echo|the choir', [['spellEcho', 'add', 2]], 15);
  suf('gravewage', 'O3 H3 B2 L3 A4 R4', 'the digger|the bone collector|the full cart', [['marrowGain', 'inc', 5]]);
  suf('coins', 'G3 B3 L5 A3 R6', 'pennies|the purse|the treasury', [['goldGain', 'inc', 8]]);
  suf('finding', 'B4 G3 L3 A3 R4', 'lost property|the pawnbroker|the hoard', [['itemFind', 'inc', 7]]);
  suf('taste', 'H3 A3 R4', 'good taste|the collector|the connoisseur', [['itemRarity', 'inc', 7]]);
  suf('walking', 'B12', 'walking|hurrying|running away', [['moveSpeed', 'inc', 5]]);
  suf('tiptoe', 'B6 G3', 'tiptoes|light feet|the careful dead', [['trapDodge', 'add', 6]]);
  suf('nosiness', 'H3 B3 A2', 'nosiness|snooping|the unlocked door', [['secretChance', 'add', 3]]);
  suf('wicks', 'O5 H3', 'the wick|the beacon|the noon sun', [['lightRadius', 'inc', 7]]);
  suf('practice', 'H3 G3 A3 R2', 'practice|habit|obsession', [['disciplineGain', 'inc', 4]]);
  suf('study', 'O3 H3 A3', 'study|mastery|the old master', [['masteryGain', 'inc', 5]]);
  suf('lessons', 'H3 C2 A2 R2', 'lessons|experience|hindsight', [['xpGain', 'inc', 5]]);
  suf('marching', 'O4 H3 G2 A3', 'the march|the muster|the restless', [['minionSpeed', 'inc', 5]]);
  suf('pallbearing', 'O3 C3 H2', 'the bearer|the pall|the honor guard', [['minionGuard', 'add', 2.5]], 10);
  suf('grudges', 'W3 G2 R2 L2', 'grudges|bloodlust|the massacre', [['killRage', 'add', 0.6]], 8);
  suf('tonics', 'L8', 'tonics|strong drink|the last round', [['flaskHeal', 'add', 5]]);
  suf('naps', 'C3 B4 L4', 'naps|sound sleep|the grave', [['restHeal', 'add', 3]]);
  suf('footing', 'B4 L4 H3 O3', 'footing|balance|the bedrock', [['stunResist', 'add', 7]]);
  suf('endings', 'C4 L3 O3 A2', 'the last inch|the last breath|the last man', [['lastStand', 'add', 4]], 10);
  suf('crumbs', 'G4 L4 R2', 'crumbs|the sweeper|the bone mill', [['dustGain', 'inc', 9]]);

  const affNameBand = t => t <= 2 ? 0 : t <= 5 ? 1 : 2;
  function affixMods(a, tier, ilvl) {
    const k = AFF_MULT[tier - 1];
    return a.mods.map(m => [m[0], m[1], round(m[2] * k * (m[1] === 'add' && CURVE_OF[m[0]] ? curve(m[0], m[1], ilvl) : CURVES.pct(ilvl)))]);
  }
  function rollAffix(rng, slot, ilvl, rarity, taken, kind) {
    const pool = Object.values(A).filter(a => a.slots[slot] && a.minLvl <= ilvl && !taken.has(a.id) && (!kind || a.kind === kind));
    if (!pool.length) return null;
    const a = rng.weighted(pool, x => x.slots[slot]); taken.add(a.id);
    let top = 1; while (top < 7 && ilvl >= AFF_AT[top]) top++;
    const drop = 0.4 + rarity * 0.05;                       // chance to stay on a tier rather than fall one lower
    let tier = top; while (tier > 1 && rng() > drop) tier--;
    return { id: a.id, tier, mods: affixMods(a, tier, ilvl) };
  }
  function rollAffixes(rng, slot, ilvl, rarity, n) {
    const out = [], taken = new Set(); let p = 0, s = 0;
    for (let i = 0; i < n; i++) {
      const kind = p >= 3 ? 'suffix' : s >= 3 ? 'prefix' : n > 1 && !p ? 'prefix' : n > 1 && !s && i === n - 1 ? 'suffix' : null;
      const a = rollAffix(rng, slot, ilvl, rarity, taken, kind); if (!a) break;
      A[a.id].kind === 'prefix' ? p++ : s++; out.push(a);
    }
    return out;
  }

  /* ---------- mythic uniques ----------
     Flat numbers are given at item level 1 and follow the same growth curves; percentages stay as written. */
  const U = I.uniques = {};
  const uniq = (id, baseId, minLvl, name, flavour, mods) => { U[id] = { id, base: baseId, slot: B[baseId].slot, minLvl, name, flavour, mods, icon: B[baseId].icon }; };

  uniq('sundaybest', 'spade', 1, 'The Sunday spade', 'Only for the funerals people actually attend.', [['weaponDamage', 'add', 2], ['marrowGain', 'more', 20], ['secretChance', 'add', 12], ['lightRadius', 'inc', 20]]);
  uniq('undertow', 'spade', 24, 'Six feet', 'A unit of measurement, and a promise.', [['weaponDamage', 'add', 3], ['stunChance', 'add', 12], ['executeAt', 'add', 10], ['ks_reaper', 'add', 1], ['attackSpeed', 'inc', -8]]);
  uniq('longgoodbye', 'sword', 6, 'The long goodbye', 'It never leaves after the first one.', [['hd_longgoodbye', 'add', 1], ['weaponDamage', 'add', 2], ['doubleStrike', 'add', 25], ['attackSpeed', 'inc', 12]]);
  uniq('secondedition', 'sword', 30, 'Spellbinder', 'Bound in steel. The pages are extra.', [['weaponDamage', 'add', 2], ['spellPower', 'add', 2.5], ['spellDamage', 'inc', 30], ['ks_spellblade', 'add', 1], ['cooldownRate', 'inc', 15]]);
  uniq('oldargument', 'axe', 6, 'The old argument', 'Nobody remembers who started it. The axe does.', [['weaponDamage', 'add', 2.4], ['bleedChance', 'add', 30], ['bleedPower', 'inc', 40], ['ks_openWounds', 'add', 1]]);
  uniq('redtide', 'axe', 28, 'Red Tuesday', 'It was an ordinary week until then.', [['hd_redtide', 'add', 1], ['ks_berserk', 'add', 1], ['weaponDamage', 'add', 2.6], ['cleave', 'add', 25]]);
  uniq('dinnerbell', 'mace', 6, 'Dinner bell', 'They come running. They always come running.', [['weaponDamage', 'add', 3], ['stunChance', 'add', 14], ['eliteChance', 'add', 8], ['eliteDamage', 'inc', 35], ['marrowGain', 'inc', 12]]);
  uniq('paperweight', 'mace', 34, 'The paperweight', 'It has never once been used on paper.', [['hd_paperweight', 'add', 1], ['ks_colossus', 'add', 1], ['weaponDamage', 'add', 3], ['maxHp', 'inc', 25], ['attackSpeed', 'more', -10]]);
  uniq('lastword', 'dagger', 6, 'The last word', 'Short, pointed, and hard to argue with.', [['hd_lastword', 'add', 1], ['weaponDamage', 'add', 1.6], ['critChance', 'add', 10], ['critMulti', 'add', 50]]);
  uniq('housekey', 'dagger', 30, 'Everybody’s house key', 'Opens every door. Most of them are ribs.', [['weaponDamage', 'add', 1.6], ['dodge', 'add', 8], ['ks_ghostStep', 'add', 1], ['goldGain', 'inc', 40], ['openerDamage', 'inc', 50]]);
  uniq('tenfoot', 'spear', 8, 'Ten foot pole', 'He would not touch it. He had this instead.', [['weaponDamage', 'add', 2.2], ['penetration', 'add', 25], ['openerDamage', 'inc', 60], ['trapDodge', 'add', 30], ['dodge', 'add', 4]]);
  uniq('stormrod', 'spear', 26, 'Bad place to stand', 'The tallest thing in any field, briefly.', [['weaponDamage', 'add', 1.8], ['flatStorm', 'add', 2.4], ['ks_thunderhead', 'add', 1], ['shockChance', 'add', 25], ['resStorm', 'add', 25]]);
  uniq('candlemas', 'staff', 8, 'Wick of the first candle', 'It has been burning longer than there have been people to mind.', [['spellPower', 'add', 3], ['fireDamage', 'inc', 45], ['burnChance', 'add', 25], ['ks_wildfire', 'add', 1]]);
  uniq('hollowcrook', 'staff', 30, 'The shepherd’s regret', 'Every one of the flock came back. That was the problem.', [['spellPower', 'add', 2.4], ['minionCount', 'add', 2], ['minionDamage', 'inc', 40], ['ks_legion', 'add', 1]]);

  uniq('frontdoor', 'shield', 6, 'Somebody’s front door', 'They will not be needing it.', [['armour', 'add', 4], ['block', 'add', 14], ['blockPower', 'add', 15], ['moveSpeed', 'inc', -8]]);
  uniq('hedgewall', 'shield', 28, 'The hedgehog’s opinion', 'It has one opinion, and it is expressed in all directions.', [['thorns', 'add', 4], ['ks_ironMaiden', 'add', 1], ['armour', 'inc', 30], ['block', 'add', 6]]);
  uniq('gravelight', 'lamp', 10, 'Gravelight', 'Green, because the thing it burns is.', [['lightRadius', 'inc', 60], ['marrowGain', 'more', 15], ['disciplineGain', 'inc', 20], ['resShadow', 'add', 20]]);
  uniq('debtbook', 'grimoire', 26, 'The hourglass ledger', 'All time borrowed. No time returned.', [['spellPower', 'add', 2], ['ks_timeDebt', 'add', 1], ['cooldownRate', 'inc', 20], ['manaCost', 'inc', -15]]);
  uniq('bloodpsalm', 'grimoire', 14, 'Psalms in red', 'The ink is warm. Do not ask whose.', [['spellPower', 'add', 2.4], ['spellDamage', 'more', 18], ['ks_bloodPrice', 'add', 1], ['maxHp', 'inc', 15]]);

  uniq('bucket', 'helm_plate', 1, 'The honest bucket', 'It is a bucket. It has never claimed otherwise.', [['hd_bucket', 'add', 1], ['armour', 'add', 4], ['maxHp', 'add', 6], ['stunResist', 'add', 40]]);
  uniq('crowncold', 'helm_plate', 32, 'Crown of the third winter', 'The first two were practice.', [['armour', 'add', 2], ['frostDamage', 'inc', 45], ['chillChance', 'add', 20], ['ks_shatter', 'add', 1]]);
  uniq('foxmask', 'helm_leather', 12, 'Mask of the wrong fox', 'The right fox is still looking for it.', [['luck', 'add', 6], ['critChance', 'add', 6], ['itemRarity', 'inc', 30], ['dodge', 'add', 4]]);
  uniq('beak', 'helm_leather', 22, 'The good doctor’s beak', 'Stuffed with lavender and denial.', [['poisonChance', 'add', 25], ['poisonPower', 'inc', 40], ['ks_plague', 'add', 1], ['resVenom', 'add', 30]]);
  uniq('widowveil', 'helm_cloth', 18, 'Veil of the seventh widow', 'All seven were married to the same man.', [['ward', 'add', 4], ['shadowDamage', 'inc', 40], ['mana', 'add', 8], ['spellEcho', 'add', 8]]);

  uniq('oldmail', 'chest_plate', 10, 'Mail of the last man out', 'He was also the last man in.', [['armour', 'add', 6], ['maxHp', 'add', 8], ['lastStand', 'add', 20], ['desperateDamage', 'inc', 40]]);
  uniq('monument', 'chest_plate', 36, 'Monument', 'It was already standing when they built the village around it.', [['armour', 'inc', 40], ['ks_unmoving', 'add', 1], ['blockPower', 'add', 12], ['moveSpeed', 'inc', -15], ['damageTaken', 'more', -8]]);
  uniq('hangedcoat', 'chest_leather', 20, 'The hanged man’s coat', 'Dropped once. Barely worn.', [['ks_undying', 'add', 1], ['maxHp', 'add', 6], ['dodge', 'add', 6], ['deathMarrow', 'add', 15]]);
  uniq('wolfskin', 'chest_leather', 30, 'Skin of the last wolf', 'The pack is wherever you happen to be standing.', [['ks_loneWolf', 'add', 1], ['attackSpeed', 'inc', 12], ['lifeOnKill', 'add', 3], ['minionCount', 'add', 1], ['vsBeast', 'inc', 30]]);
  uniq('emptyshroud', 'chest_cloth', 16, 'Unoccupied shroud', 'Still folded the way someone sat up in it.', [['ward', 'add', 7], ['revives', 'add', 1], ['reviveHp', 'add', 20], ['spellDamage', 'inc', 20]]);

  uniq('butterfingers', 'gloves_leather', 8, 'Other people’s fingers', 'Quicker than yours. Less loyal.', [['attackSpeed', 'inc', 16], ['itemFind', 'inc', 40], ['goldGain', 'inc', 30], ['critChance', 'add', 3]]);
  uniq('patienthands', 'gloves_plate', 18, 'Hands of the patient man', 'He waited. Look where it got everyone else.', [['hd_patienthands', 'add', 1], ['weaponDamage', 'add', 1.6], ['armour', 'add', 2]]);
  uniq('surgeonwraps', 'gloves_cloth', 24, 'Surgeon’s second pair', 'The first pair is still inside someone.', [['lifesteal', 'add', 2.5], ['ks_vampire', 'add', 1], ['bleedChance', 'add', 15], ['healPower', 'inc', 15]]);
  uniq('hangmangrip', 'gloves_leather', 36, 'The hangman’s day off', 'He brought his work home.', [['ks_executioner', 'add', 1], ['executeAt', 'add', 8], ['attackDamage', 'inc', 25], ['overkill', 'add', 30]]);

  uniq('deadmanboots', 'boots_leather', 1, 'Dead man’s boots', 'Everyone was waiting for them. You were quicker.', [['moveSpeed', 'inc', 25], ['dodge', 'add', 4], ['trapDodge', 'add', 15], ['maxHp', 'add', 3]]);
  uniq('stairlover', 'boots_plate', 22, 'Friend of the stairs', 'Going down was always the easy part.', [['restHeal', 'add', 30], ['armour', 'add', 4], ['startFloor', 'add', 2], ['chestChance', 'add', 15]]);
  uniq('floatingshoes', 'boots_cloth', 30, 'Shoes that never landed', 'She stepped off the bridge and simply declined.', [['ward', 'add', 5], ['trapDodge', 'add', 60], ['cooldownRate', 'inc', 18], ['dodge', 'add', 8]]);
  uniq('muddytracks', 'boots_leather', 40, 'Tracks leading in', 'There are no tracks leading out.', [['secretChance', 'add', 25], ['eliteChance', 'add', 10], ['marrowGain', 'more', 12], ['moveSpeed', 'inc', 15]]);

  uniq('butcherbelt', 'belt', 12, 'The butcher’s good belt', 'Every hook is numbered. One is missing.', [['maxHp', 'add', 8], ['killHealPct', 'add', 4], ['might', 'add', 5], ['bleedPower', 'inc', 25]]);
  uniq('tightpurse', 'belt', 24, 'Purse string', 'It has never been loosened. It has been cut twice.', [['hd_tightpurse', 'add', 1], ['ks_miser', 'add', 1], ['goldGain', 'more', 25], ['maxHp', 'add', 7]]);
  uniq('lastorders', 'sash', 10, 'Last orders', 'One for the road. The road goes down.', [['flaskCharges', 'add', 2], ['flaskHeal', 'add', 25], ['healPower', 'inc', 15], ['maxHp', 'add', 3]]);

  uniq('unsentletter', 'locket', 6, 'The unsent letter', 'It starts well.', [['maxHp', 'inc', 18], ['xpGain', 'inc', 25], ['boonRerolls', 'add', 1], ['boonRarity', 'inc', 25]]);
  uniq('saintsknuckle', 'charm', 20, 'Saint Osric’s knuckle', 'One of eleven, all certified genuine.', [['allDamage', 'more', 10], ['vsUndead', 'inc', 35], ['vsDemon', 'inc', 35], ['resAll', 'add', 8]]);
  uniq('drownedpearl', 'beads', 28, 'Pearl from a drowned mouth', 'He had been saving it to say something.', [['ks_manaShield', 'add', 1], ['mana', 'add', 14], ['manaRegen', 'add', 0.8], ['resFrost', 'add', 20]]);
  uniq('stoppedwatch', 'locket', 40, 'Watch, stopped', 'Correct twice a day. Down here, once.', [['hd_stoppedwatch', 'add', 1], ['cooldownRate', 'more', 15], ['buffDuration', 'inc', 35], ['attackSpeed', 'inc', 8]]);

  uniq('weddingband', 'band', 4, 'Wedding band, unworn', 'Till death, it said. It got a head start.', [['physDamage', 'inc', 25], ['lifeOnHit', 'add', 0.6], ['vigor', 'add', 4], ['resolve', 'add', 4]]);
  uniq('tollring', 'signet', 14, 'The ferryman’s change', 'Two coins in. One ring back.', [['goldGain', 'more', 20], ['marrowGain', 'inc', 20], ['thrift', 'add', 3], ['luck', 'add', 4]]);
  uniq('rootring', 'knot', 18, 'Ring that grew back', 'You do not take it off. It lets go.', [['regenPct', 'add', 1.5], ['maxHp', 'add', 6], ['healPower', 'inc', 20], ['resVenom', 'add', 15]]);
  uniq('ringofnine', 'eyering', 24, 'The ninth eye', 'The other eight are watching something else.', [['hd_ringofnine', 'add', 1], ['critChance', 'add', 7], ['critMulti', 'add', 45], ['maxHp', 'add', 3]]);
  uniq('quietring', 'eyering', 34, 'A ring of silence', 'Put it on and everyone stops asking.', [['flatShadow', 'add', 2.4], ['shadowDamage', 'inc', 30], ['killRage', 'add', 3], ['stunResist', 'add', 25]]);

  /* ---------- sets ---------- */
  const T = I.sets = {};
  /* what every set gives besides its own bonuses, or four pieces would be worth less than four relics without a set */
  const ALL = { 2: ['allDamage', 'more', 20], 3: ['maxHp', 'more', 25], 4: ['allDamage', 'more', 50] };
  I.setBonuses = own => Object.fromEntries(Object.keys(ALL).map(n => [n, (own[n] || []).concat([ALL[n]])]));
  const set = (id, name, desc, pieces, bonuses) => { T[id] = { id, name, desc, pieces: Object.fromEntries(Object.entries(pieces).map(([slot, v]) => [slot, { slot, base: v[0], name: v[1] }])), bonuses: I.setBonuses(bonuses) }; };

  set('sexton', 'The sexton’s wages', 'Paid weekly, in kind.',
    { weapon: ['spade', 'Sexton’s favorite'], chest: ['chest_plate', 'Sexton’s oilskin'], gloves: ['gloves_leather', 'Sexton’s calluses'], boots: ['boots_leather', 'Sexton’s wellingtons'] },
    { 2: [['marrowGain', 'inc', 15], ['secretChance', 'add', 8]], 3: [['attackDamage', 'inc', 25], ['chestChance', 'add', 15]], 4: [['marrowGain', 'more', 15], ['ks_reaper', 'add', 1], ['stunChance', 'add', 8]] });
  set('kilnwidow', 'The kiln widow’s trousseau', 'She married the fire and it lasted.',
    { weapon: ['staff', 'Kiln widow’s poker'], helm: ['helm_cloth', 'Kiln widow’s veil'], gloves: ['gloves_cloth', 'Kiln widow’s mitts'], amulet: ['beads', 'Kiln widow’s cinders'], ring: ['band', 'Kiln widow’s ring'] },
    { 2: [['fireDamage', 'inc', 25], ['burnChance', 'add', 10]], 3: [['burnPower', 'inc', 40], ['resFire', 'add', 25]], 4: [['ks_wildfire', 'add', 1], ['fireDamage', 'more', 18]] });
  set('longwinter', 'The long winter', 'It was forecast. Nobody listened.',
    { weapon: ['spear', 'Icicle'], helm: ['helm_plate', 'Snowed-in helm'], chest: ['chest_plate', 'Frozen mail'], boots: ['boots_plate', 'Black ice greaves'], ring: ['eyering', 'Hailstone'] },
    { 2: [['frostDamage', 'inc', 25], ['chillChance', 'add', 12]], 3: [['chillPower', 'inc', 35], ['armour', 'inc', 20]], 4: [['ks_shatter', 'add', 1], ['frostDamage', 'more', 18]] });
  set('fullpockets', 'Full pockets', 'Somebody’s pockets, anyway.',
    { weapon: ['dagger', 'Purse opener'], gloves: ['gloves_leather', 'Light fingers'], boots: ['boots_leather', 'Quiet exit'], belt: ['belt', 'Belt of other belts'], ring: ['signet', 'Ring found on a hand'] },
    { 2: [['goldGain', 'inc', 25], ['critChance', 'add', 4]], 3: [['dodge', 'add', 6], ['critMulti', 'add', 35]], 4: [['ks_ghostStep', 'add', 1], ['attackSpeed', 'more', 12]] });
  set('houserounds', 'Morning rounds', 'The patients were all fine when he left.',
    { weapon: ['dagger', 'Lancet'], helm: ['helm_leather', 'Doctor’s other beak'], chest: ['chest_leather', 'Waxed coat'], gloves: ['gloves_leather', 'Unwashed gloves'], amulet: ['charm', 'Pomander'] },
    { 2: [['venomDamage', 'inc', 25], ['poisonChance', 'add', 12]], 3: [['poisonPower', 'inc', 35], ['statusDuration', 'inc', 20]], 4: [['ks_plague', 'add', 1], ['venomDamage', 'more', 18]] });
  set('buriedchoir', 'The buried choir', 'They only know the one hymn.',
    { offhand: ['grimoire', 'Water-stained hymnal'], helm: ['helm_cloth', 'Choirmaster’s cowl'], chest: ['chest_cloth', 'Choir robe'], amulet: ['beads', 'Tuning fork'], ring: ['knot', 'Ring of the lowest note'] },
    { 2: [['minionDamage', 'inc', 30], ['mana', 'inc', 15]], 3: [['minionCount', 'add', 1], ['minionSpeed', 'inc', 20]], 4: [['minionCount', 'add', 1], ['minionDamage', 'more', 25], ['minionGuard', 'add', 10]] });
  set('tollgate', 'The toll gate', 'Everyone pays. Exact change only.',
    { offhand: ['shield', 'Toll gate'], helm: ['helm_plate', 'Toll helm'], chest: ['chest_plate', 'Toll plate'], gloves: ['gloves_plate', 'Toll fists'], belt: ['belt', 'Toll chain'] },
    { 2: [['armour', 'inc', 25], ['block', 'add', 6]], 3: [['thornsPct', 'add', 30], ['maxHp', 'inc', 15]], 4: [['ks_ironMaiden', 'add', 1], ['damageTaken', 'more', -12]] });
  set('penitent', 'The penitent’s burden', 'It hurts. That is how you know it is working.',
    { weapon: ['axe', 'Penance'], chest: ['chest_leather', 'Hair shirt'], boots: ['boots_plate', 'Pilgrim’s irons'], belt: ['sash', 'Knotted cord'], ring: ['knot', 'Thorn band'] },
    { 2: [['desperateDamage', 'inc', 35], ['bleedChance', 'add', 10]], 3: [['lastStand', 'add', 15], ['lifesteal', 'add', 1.5]], 4: [['ks_berserk', 'add', 1], ['maxHp', 'inc', 20], ['bleedPower', 'more', 20]] });

  /* ---------- generation ---------- */
  const BASE_MULT = [1, 1.08, 1.16, 1.25, 1.35];                    // rarity lifts the base stats a little too
  const RARITY_WEIGHT = [64, 26, 8.4, 1.5, 0.22], RARITY_LVL = [1, 1, 2, 5, 8], AFFIXES = [[0, 0], [1, 2], [3, 4], [5, 6], [2, 2]];
  const RELIC_A = 'Grief Mourn Dirge Gloom Wither Hollow Bone Grave Thorn Rot Ash Night Dread Crow Worm Salt Blood Pale Marrow Vesper'.split(' ');
  const RELIC_B = {
    weapon: 'bite song edge fall tongue tooth end reach'.split(' '), offhand: 'ward watch wall light vow rest'.split(' '), helm: 'crown gaze brow thought mask'.split(' '),
    chest: 'heart hide cage shell keep'.split(' '), gloves: 'grasp touch claw clutch knuckle'.split(' '), boots: 'step tread stride path trail'.split(' '),
    belt: 'coil bind girth cord'.split(' '), amulet: 'charm token tear breath'.split(' '), ring: 'loop turn eye band knot'.split(' ')
  };
  // rares get a two-word given name, Diablo style; the affixes are listed on the item itself
  const RARE_A = 'Dread Widow Gallows Carrion Sorrow Plague Coffin Raven Cinder Famine Sexton Pauper Viper Doom Hangman Winter Rust Wraith Mourning Cellar'.split(' ');
  const RARE_B = {
    weapon: 'Whisper Hymn Verdict Tooth Kiss Thirst Farewell Sermon'.split(' '), offhand: 'Vigil Refuge Lullaby Bulwark Omen'.split(' '), helm: 'Brow Visage Dream Halo Skull'.split(' '),
    chest: 'Shroud Embrace Carapace Husk Mantle'.split(' '), gloves: 'Grip Fingers Clasp Knuckles Handshake'.split(' '), boots: 'Errand March Shuffle Track Haste'.split(' '),
    belt: 'Noose Lash Buckle Knot Leash'.split(' '), amulet: 'Whisper Collar Tear Locket Heart'.split(' '), ring: 'Vow Circle Eye Band Promise'.split(' ')
  };
  let serial = 0;
  const newUid = () => 'i' + Date.now().toString(36) + (serial = (serial + 1) % 1e6).toString(36) + Math.floor(Math.random() * 46656).toString(36);
  const lowerFirst = s => s.charAt(0).toLowerCase() + s.slice(1);

  function affixedName(item) {
    const b = B[item.base].names[item.tier]; let p = null, s = null;
    for (const a of item.affixes) { const d = A[a.id]; if (!d) continue; if (d.kind === 'prefix') { if (!p || a.tier > p.tier) p = a; } else if (!s || a.tier > s.tier) s = a; }
    return (p ? A[p.id].names[affNameBand(p.tier)] + ' ' + lowerFirst(b) : b) + (s ? ' of ' + A[s.id].names[affNameBand(s.tier)] : '');
  }
  const givenName = (rng, it) => it.rarity === 3 ? rng.pick(RELIC_A) + rng.pick(RELIC_B[it.slot]) : it.rarity === 2 ? rng.pick(RARE_A) + ' ' + rng.pick(RARE_B[it.slot]) : affixedName(it);
  function make(baseId, ilvl, rarity) {
    const b = B[baseId];
    return { uid: newUid(), slot: b.slot, type: b.type, base: baseId, name: b.names[0], ilvl, tier: I.tierOf(ilvl), rarity, affixes: [], enh: 0, icon: b.icon, locked: false, fresh: true };
  }
  function rollRarity(rng, ilvl, mult, min) {
    const m = Math.max(0.1, +mult || 1), w = RARITY_WEIGHT.map((x, i) => i < min || (ilvl < RARITY_LVL[i] && i > min) ? 0 : x * Math.pow(m, i * 0.55));
    let s = 0; for (const x of w) s += x;
    let t = rng() * s; for (let i = 0; i < 5; i++) { t -= w[i]; if (t < 0 && w[i]) return i; }
    return Math.max(min, 0);
  }

  /* a set piece that is found belongs with this chance to a set he wears already, and is one he does not wear yet. It changes which piece it is, not how many there are.
     o.sets of I.generate: what I.openSets(worn) says, [[set id, [slots not worn]]]. slot, weapon: when only these will do */
  I.setPull = 0.25;
  I.openSets = worn => I.setCounts(worn).map(c => [c.id, Object.keys(c.set.pieces).filter(s => !c.slots.includes(s))]).filter(x => x[1].length);
  const missing = (sets, slot, weapon) => sets.map(([id, l]) => [id, l.filter(s => (!slot || s === slot) && (!weapon || B[T[id].pieces[s].base].type === weapon))]).filter(x => x[1].length);

  I.generate = function (rng, ilvl, o) {
    rng = rng || MD.rng(Math.random() * 4294967295); o = o || {}; ilvl = clampLvl(ilvl);
    let slot = o.slot ? String(o.slot).replace(/^ring[12]$/, 'ring') : null; if (o.weapon) slot = 'weapon';
    if (slot && !SLOT_WEIGHT[slot]) slot = null;
    const min = MD.clamp(o.minRarity | 0, 0, 4);
    if (o.unique && U[o.unique]) return makeUnique(rng, U[o.unique], ilvl);
    let rarity = o.rarity != null ? MD.clamp(o.rarity | 0, 0, 4) : o.unique ? 4 : rollRarity(rng, ilvl, o.rarityMult == null ? 1 : o.rarityMult, min);
    if (rarity === 4) {
      let pool = Object.values(U).filter(u => !u.gift && (!slot || u.slot === slot) && (!o.weapon || B[u.base].type === o.weapon));
      const ready = pool.filter(u => u.minLvl <= ilvl); if (ready.length) pool = ready;
      return makeUnique(rng, rng.pick(pool), ilvl);
    }
    slot = slot || rng.weighted(I.slots, s => SLOT_WEIGHT[s]);
    if (rarity === 3 && rng() < 0.4) {
      const pool = []; for (const s of Object.values(T)) { const p = s.pieces[slot]; if (p && (!o.weapon || B[p.base].type === o.weapon)) pool.push([s, p]); }
      if (pool.length) {
        const mine = o.sets && o.sets.length ? missing(o.sets, o.slot || o.weapon ? slot : null, o.weapon) : [];      // no dice of their own while he wears none
        if (mine.length && rng() < I.setPull) { const [id, l] = rng.pick(mine); return I.makeSetPiece(rng, id, rng.pick(l), ilvl); }
        const [s, p] = rng.pick(pool); return I.makeSetPiece(rng, s.id, p.slot, ilvl);
      }
    }
    const b = rng.weighted(Object.values(B).filter(x => x.slot === slot && x.weight > 0 && (!o.weapon || x.type === o.weapon)), x => x.weight);
    const it = make(b.id, ilvl, rarity);
    it.affixes = rollAffixes(rng, slot, ilvl, rarity, rng.int(AFFIXES[rarity][0], AFFIXES[rarity][1]));
    it.name = givenName(rng, it);
    return it;
  };
  /* one roll of the dice for one kill, chest or cache. cfg.dropOdds are the chances per ordinary kill of each rarity.
     kind: a key of cfg.dropMult. Returns null nearly every time, and that is the point. */
  I.dropCap = 0.75;                                       // no source ever becomes a certainty, however lucky the digger
  I.findRoom = 0.025;                                     // and an ordinary kill, all rarities together, never more than this, or the sack fills by itself late in the game. Better kinds get their dropMult times as much
  I.dropChances = function (floor, kind, S, more) {      // more: a place that promises more finds
    const m = (MD.cfg.dropMult[kind] || 1) * Math.sqrt((S && S.itemFind) || 1), r = (S && S.itemRarity) || 1;
    const odds = MD.cfg.dropOdds.map((p, i) => floor < RARITY_LVL[i] ? 0 : p * m * (i ? r : 1));
    let room = Math.min(I.dropCap, I.findRoom * (MD.cfg.dropMult[kind] || 1) * (more || 1)); for (let i = 4; i >= 0; i--) { odds[i] = Math.min(odds[i], room); room -= odds[i]; }   // the best rarities claim their share first
    return odds;
  };
  I.rollDrop = function (rng, floor, kind, S, more, sets) {      // sets: I.openSets of what he wears
    const odds = I.dropChances(floor, kind, S, more); let t = rng();
    for (let i = 4; i >= 0; i--) { if (t < odds[i]) return I.generate(rng, floor, { rarity: i, sets }); t -= odds[i]; }
    return null;
  };
  function makeUnique(rng, u, ilvl) {
    const it = make(u.base, ilvl, 4); it.unique = u.id; it.name = u.name;
    it.affixes = rollAffixes(rng, it.slot, ilvl, 4, 2); return it;
  }
  I.makeSetPiece = function (rng, setId, slot, ilvl) {
    const s = T[setId], p = s && s.pieces[slot]; if (!p) return null; ilvl = clampLvl(ilvl);
    const it = make(p.base, ilvl, 3); it.set = setId; it.name = p.name; it.affixes = rollAffixes(rng, slot, ilvl, 3, rng.int(3, 4)); return it;
  };
  /* what a digger owns on day one, and after each burial. gift = worthless as salvage */
  I.starter = function (weapon) {
    const it = make(!weapon || weapon === 'spade' || !B[weapon] ? 'borrowedspade' : weapon, 1, 0); it.gift = true; it.fresh = false; it.name = B[it.base].names[0]; return it;
  };

  /* ---------- reading an item ---------- */
  const enhMult = I.enhMult = enh => 1 + 0.08 * Math.max(0, enh || 0);
  /* Enhancement lifts whatever the base is good at. Drawbacks and multiplicative quirks stay as they are,
     and percentages stop at three times their listed value so a +60 shield is not a wall. */
  I.implicit = function (item) {
    const b = B[item.base]; if (!b) return [];
    const e = enhMult(item.enh), r = BASE_MULT[item.rarity] || 1, out = [];
    for (const m of b.mods) {
      if (m[1] === 'more' || m[2] < 0) { out.push(m.slice()); continue; }
      const flat = m[1] === 'add' && CURVE_OF[m[0]];
      out.push([m[0], m[1], round(m[2] * curve(m[0], m[1], item.ilvl) * r * (flat ? e : Math.min(3, e)))]);
    }
    if (b.perEnh && item.enh) for (const m of b.perEnh) out.push([m[0], m[1], round(m[2] * item.enh * curve(m[0], m[1], item.ilvl))]);
    return out;
  };
  /* Everything else on it, its affixes and what a named thing has of its own, rises half as fast: flat numbers by 4% a level, percent and chances by 1% and never by more than 30%.
     Drawbacks, multiplying lines, powers and whatever is counted in pieces stay as they are. Worked out whenever the thing is read, nothing of it is stored */
  const UP_FLAT = 0.04, UP_PCT = 0.01, UP_MOST = 0.3;
  const raise = (m, enh) => {
    const D = MD.STATS[m[0]], flat = m[1] === 'add' && CURVE_OF[m[0]]; if (!(enh > 0) || m[1] === 'more' || !D || !flat && m[1] === 'add' && D.unit !== 'pct' || !MD.Stats.isGood(m)) return m;
    return [m[0], m[1], round(m[2] * (1 + (flat ? UP_FLAT * enh : Math.min(UP_MOST, UP_PCT * enh))))];
  };
  /* what a named thing does that nothing else can (hd_ in js/stats.js) comes first in its lines. shown: lines as a card lists them, without those that sentence has told already */
  I.headline = mods => { const m = mods[0]; return m && MD.STATS[m[0]] && MD.STATS[m[0]].of ? m : null; };
  I.shown = mods => { const h = I.headline(mods), held = h ? MD.STATS[h[0]].holds : []; return held.length ? mods.filter(m => !held.includes(m[0])) : mods; };
  I.cardMods = item => { const own = I.shown(I.uniqueMods(item)), h = I.headline(own) ? 1 : 0; return own.slice(0, h).concat(I.implicit(item), own.slice(h), ...(item.affixes || []).map(a => I.raised(a.mods, item))); };
  I.raised = (mods, item) => (item && item.enh > 0 ? mods.map(m => raise(m, item.enh)) : mods);
  I.uniqueMods = item => { const u = item.unique && U[item.unique]; return u ? I.raised(grow(u.mods, item.ilvl), item) : []; };
  I.mods = function (item) {
    if (!item) return [];
    const out = I.implicit(item);
    for (const m of I.uniqueMods(item)) out.push(m);
    for (const a of item.affixes || []) for (const m of a.mods) out.push(raise(m, item.enh));
    return out;
  };
  I.name = item => item ? item.name : '';                     // without the +N, which the UI draws separately
  I.fullName = item => item ? item.name + (item.enh ? ' +' + item.enh : '') : '';
  I.baseName = item => { const b = B[item.base]; return b ? b.names[item.tier == null ? I.tierOf(item.ilvl) : item.tier] : ''; };
  I.typeName = item => item.slot === 'weapon' ? item.type.charAt(0).toUpperCase() + item.type.slice(1) : item.type === 'book' ? 'Grimoire' : item.type === 'shield' || item.type === 'lantern' ? item.type.charAt(0).toUpperCase() + item.type.slice(1) :
    /_/.test(item.base) ? I.slotName(item.slot) + ', ' + item.base.split('_')[1] : I.slotName(item.slot);
  I.flavour = item => item.unique && U[item.unique] ? U[item.unique].flavour : item.set && T[item.set] ? T[item.set].desc : (B[item.base] && B[item.base].desc) || '';
  I.affixInfo = a => { const d = A[a.id]; return d ? { id: a.id, kind: d.kind, tier: a.tier, name: d.names[affNameBand(a.tier)], mods: a.mods } : { id: a.id, kind: 'suffix', tier: a.tier, name: '', mods: a.mods }; };

  /* worn = equipped items -> [{id, set, n, slots:[worn slots]}] */
  I.setCounts = function (worn) {
    const by = {};
    for (const it of worn) if (it && it.set && T[it.set]) (by[it.set] = by[it.set] || new Set()).add(it.slot);
    return Object.keys(by).map(id => ({ id, set: T[id], n: by[id].size, slots: [...by[id]] }));
  };
  I.setMods = function (worn) {
    const out = [];
    for (const c of I.setCounts(worn)) for (const n of [2, 3, 4]) if (c.n >= n && c.set.bonuses[n]) out.push({ label: c.set.name + ' (' + n + ')', set: c.id, need: n, mods: c.set.bonuses[n] });
    return out;
  };

  /* ---------- scoring ----------
     Sum of weighted log gains against the hero's current stats, so +10 damage is worth a lot to a beginner and little to a veteran. */
  const LOG = { // stats where the ratio matters
    allDamage: 1, attackDamage: 0.95, attackSpeed: 1, physDamage: 0.8, weaponDamage: 0.8, spellPower: 0.3, spellDamage: 0.3, critMulti: 0, maxHp: 1, healPower: 0.15,
    fireDamage: 0.12, frostDamage: 0.12, stormDamage: 0.12, venomDamage: 0.12, shadowDamage: 0.12, bleedPower: 0.08, burnPower: 0.08, poisonPower: 0.08,
    bossDamage: 0.35, eliteDamage: 0.2, openerDamage: 0.12, desperateDamage: 0.15, vsUndead: 0.18, vsBeast: 0.18, vsConstruct: 0.18, vsHeretic: 0.18, vsAberration: 0.18, vsDemon: 0.18,
    cooldownRate: 0.3, mana: 0.08, manaRegen: 0.12, minionDamage: 0.12, minionSpeed: 0.12, statusDuration: 0.1, buffDuration: 0.08, chillPower: 0.05, shockPower: 0.05,
    marrowGain: 0.7, goldGain: 0.2, itemFind: 0.2, itemRarity: 0.2, disciplineGain: 0.4, masteryGain: 0.2, xpGain: 0.3, dustGain: 0.08, moveSpeed: 0.25, lightRadius: 0.1, boonRarity: 0.2, shrinePower: 0.1,
    might: 0.12, finesse: 0.12, vigor: 0.12, wit: 0.08, resolve: 0.08, luck: 0.08, hpRegen: 0.1, damageTaken: -1, manaCost: -0.15, armour: 0
  };
  const PER = { // value of one point (percentage stats and counts)
    doubleStrike: 0.9, penetration: 0.35, cleave: 0.3, executeAt: 0.8, overkill: 0.08, comboDamage: 4, killRage: 3, bleedChance: 0.3, burnChance: 0.3, poisonChance: 0.3, chillChance: 0.2, shockChance: 0.2, stunChance: 0.8,
    block: 0.6, blockPower: 0.15, wardRegen: 1, resFire: 0.1, resFrost: 0.1, resStorm: 0.1, resVenom: 0.1, resShadow: 0.1, resAll: 0.5, lastStand: 0.4, thornsPct: 0.15, stunResist: 0.06, regenPct: 6, lifesteal: 3, killHealPct: 2.5,
    restHeal: 0.2, flaskCharges: 9, flaskHeal: 0.12, revives: 25, reviveHp: 0.1, abilitySlots: 15, spellEcho: 0.3, minionCount: 10, minionGuard: 0.4, trapDodge: 0.06, secretChance: 0.12, chestChance: 0.15, startFloor: 1, startLevel: 5,
    eliteChance: 0.1, boonChoices: 8, boonRerolls: 4, deathMarrow: 0.5, thrift: 0.8, enhanceThrift: 0.15, offlineRate: 0.6, offlineCap: 0.3
  };
  const KS = { ks_undying: 25, ks_vampire: 8, ks_miser: 12, ks_reaper: 8, ks_timeDebt: 8, ks_executioner: 14, ks_thunderhead: 14, ks_berserk: 14, ks_colossus: 12, ks_openWounds: 8, ks_ironMaiden: 10, ks_ghostStep: 8, ks_wildfire: 6, ks_plague: 6, ks_shatter: 6, ks_spellblade: 10, ks_manaShield: 8 }; for (const k in MD.STATS) if (/^hd_/.test(k)) KS[k] = 30;      // the first lines of named things
  let baseStats = null;
  const plain = () => baseStats || (baseStats = MD.Stats.compute([]));
  const ln = r => Math.log(Math.max(0.15, r));

  I.scoreMods = function (mods, S) {
    S = S && typeof S.maxHp === 'number' ? S : plain();
    const add = {}, inc = {}, more = {};
    for (const [k, kind, v] of mods) { const t = kind === 'add' ? add : kind === 'inc' ? inc : more; if (kind === 'more') t[k] = (t[k] || 1) * (1 + v / 100); else t[k] = (t[k] || 0) + v; }
    let s = 0;
    const wd = Math.max(1, S.weaponDamage), D = MD.STATS;
    // a caster cares about ability power, a bruiser about the blade: lean on whichever this hero already uses
    const sp = S.spellPower * S.spellDamage, at = S.weaponDamage * S.attackDamage * S.physDamage, lean = sp / (sp + at);
    const bias = { spellPower: lean / 0.55, spellDamage: lean / 0.55, weaponDamage: 0, attackDamage: 0, physDamage: 0 };
    bias.weaponDamage = bias.attackDamage = bias.physDamage = MD.clamp(2.2 * (1 - lean), 0.25, 1.2);
    const w8 = k => 100 * LOG[k] * (bias[k] == null ? 1 : bias[k]);
    // elements land beside the weapon's own damage; the rest of the flat pool is judged against what the hero has
    for (const k of ['flatFire', 'flatFrost', 'flatStorm', 'flatShadow']) if (add[k]) s += 75 * ln(1 + add[k] / (wd + S.flatFire + S.flatFrost + S.flatStorm + S.flatShadow));
    if (add.armour) s += 60 * ln(1 + add.armour / (20 + 2.5 * S.armour));
    if (inc.armour) s += 25 * ln(1 + inc.armour / 100);
    if (add.ward || inc.ward) s += 55 * ln(1 + ((add.ward || 0) + S.ward * (inc.ward || 0) / 100) / (S.maxHp + S.ward));
    if (add.thorns) s += 25 * ln(1 + add.thorns / (wd + S.thorns));
    if (add.lifeOnHit) s += 90 * ln(1 + add.lifeOnHit * S.attackSpeed / (S.maxHp * 0.08));
    if (add.lifeOnKill) s += 60 * ln(1 + add.lifeOnKill / (S.maxHp * 0.3));
    if (add.dodge) s += 95 * ln(1 + add.dodge / Math.max(25, 100 - S.dodge));
    // crit chance and damage are worth what they multiply into
    if (add.critChance || inc.critChance || add.critMulti || add.ks_perfectEdge) {
      const c0 = S.critChance / 100, m0 = S.critMulti / 100, worth = (edge, c, m) => edge ? 1 + 1.5 * c : 1 + c * (m - 1);
      const c1 = Math.min(1, (c0 + (add.critChance || 0) / 100) * (1 + (inc.critChance || 0) / 100)), m1 = m0 + (add.critMulti || 0) / 100;
      s += 100 * ln(worth(S.ks_perfectEdge || add.ks_perfectEdge, c1, m1) / worth(S.ks_perfectEdge, c0, m0));   // swapping crits for Perfect edge can be a loss
    }
    for (const k in add) { if (PER[k]) s += PER[k] * add[k]; else if (LOG[k] && D[k].unit !== 'mult') s += w8(k) * ln(1 + add[k] / Math.max(D[k].base || 1, S[k])); }
    for (const k in inc) if (LOG[k]) s += w8(k) * ln(1 + inc[k] / 100 / (D[k].unit === 'mult' ? Math.max(1, S[k]) : 1.3));
    for (const k in more) if (LOG[k]) s += w8(k) * ln(more[k]);
    for (const k in KS) if (add[k] && !S[k]) s += KS[k];
    // keystones that cut both ways are judged against this build
    const spirits = S.minionCount + (add.minionCount || 0);
    if (add.ks_legion && !S.ks_legion) s += spirits >= 2 ? spirits * 4 : -40;
    if (add.ks_loneWolf && !S.ks_loneWolf) s += (spirits > 3 && S.minionDamage > 1.5 ? -30 : spirits * 6);
    if (add.ks_bloodPrice && !S.ks_bloodPrice) s -= 6;
    if (add.ks_unmoving && !S.ks_unmoving) s += S.dodge > 30 ? -10 : 3;
    return s;
  };
  I.score = (item, S) => item ? I.scoreMods(I.mods(item), S) : 0;

  /* ---------- smith and salvage ---------- */
  const RV = [1, 2.5, 7, 22, 70];
  I.maxEnh = 99;
  const goldAt = l => 2 * Math.pow(1.10, l - 1);
  /* before Smith's favour. Every level costs 30% more; past +15 the smith starts charging for his nerves */
  I.enhanceCost = item => {
    const e = item.enh || 0; if (e >= I.maxEnh) return Infinity;
    return Math.ceil(4 * goldAt(item.ilvl) * (1 + item.rarity * 0.25) * Math.pow(1.3, e) * (e >= 15 ? Math.pow(1.3, e - 14) : 1));
  };
  I.goldSunk = item => { let g = 0; for (let e = 0; e < (item.enh || 0); e++) g += I.enhanceCost({ ilvl: item.ilvl, rarity: item.rarity, enh: e }); return g; };
  I.reforgeCost = item => Math.ceil(5 * RV[item.rarity] * (1 + item.ilvl / 12) * Math.pow(1.18, Math.min(60, item.rf || 0)));
  /* dust and gold for salvage, including 40% of the gold hammered into it */
  I.value = item => item.gift ? { gold: 0, dust: 0 } : {
    gold: Math.round(goldAt(item.ilvl) * RV[item.rarity] * 0.8 + I.goldSunk(item) * 0.4),
    dust: Math.max(1, Math.round(6 * RV[item.rarity] * (1 + item.ilvl / 15)))
  };
  /* A Plain item learns a trick and becomes Fine, at once. Anything else is rolled anew beside what it has: item.offer, a second list of affixes.
     The item stays what it is until I.answer(item, true) takes the offer. An offer that waits already is replaced. */
  I.reforge = function (item, rng) {
    rng = rng || MD.rng(Math.random() * 4294967295);
    const plain = item.rarity === 0; if (plain) item.rarity = 1;
    const n = item.unique ? 2 : item.rarity === 3 && item.set ? rng.int(3, 4) : rng.int(AFFIXES[item.rarity][0], AFFIXES[item.rarity][1]);
    const l = rollAffixes(rng, item.slot, item.ilvl, item.rarity, n); item.rf = (item.rf || 0) + 1;
    if (plain) { item.affixes = l; delete item.offer; item.name = affixedName(item); } else item.offer = l;
    return item;
  };
  /* the item as it would be with the offer taken: a copy, to look at and to weigh */
  const most = item => (item.unique ? 2 : item.rarity === 3 && item.set ? 4 : AFFIXES[item.rarity][1]);
  I.offered = item => { if (!item || !item.offer) return null; const it = Object.assign({}, item, { affixes: item.offer }); delete it.offer; if (it.rarity < 2) it.name = affixedName(it); return it; };
  I.answer = function (item, take) { const it = I.offered(item); if (!it) return false; if (take) { item.affixes = it.affixes; item.name = it.name; } delete item.offer; return true; };

  /* repairs an item read from a save; null if there is nothing left to repair */
  I.sanitize = function (raw) {
    if (!raw || typeof raw !== 'object' || !B[raw.base] || (typeof raw.uid !== 'string' && typeof raw.uid !== 'number')) return null;
    const b = B[raw.base], ilvl = clampLvl(raw.ilvl), it = make(raw.base, ilvl, MD.clamp(raw.rarity | 0, 0, 4));
    it.uid = String(raw.uid).slice(0, 40); it.enh = MD.clamp(raw.enh | 0, 0, I.maxEnh); it.locked = !!raw.locked; it.fresh = !!raw.fresh;
    if (raw.gift) it.gift = true; if (raw.rf > 0) it.rf = Math.min(9999, raw.rf | 0);
    if (raw.unique && U[raw.unique] && U[raw.unique].base === raw.base) it.unique = raw.unique; else if (it.rarity === 4) it.rarity = 3;
    if (raw.set && T[raw.set] && T[raw.set].pieces[b.slot] && T[raw.set].pieces[b.slot].base === raw.base) it.set = raw.set;
    const has = id => Object.prototype.hasOwnProperty.call(A, id), affixes = l => (Array.isArray(l) ? l : []).slice(0, 8).map(a => {
      if (!a || !Array.isArray(a.mods)) return null;
      const tier = MD.clamp(a.tier | 0, 1, 7);
      const known = has(a.id) ? affixMods(A[a.id], tier, ilvl) : a.mods.filter(m => Array.isArray(m) && !MD.Stats.validate([m], '').length);
      return known.length ? { id: String(a.id), tier, mods: known } : null;
    }).filter(Boolean);
    it.affixes = affixes(raw.affixes); const offer = it.rarity ? affixes(raw.offer).filter((a, i, l) => has(a.id) && A[a.id].slots[it.slot] && l.findIndex(b => b.id === a.id) === i).slice(0, most(it)) : []; if (offer.length) it.offer = offer;      // what the smith holds out, if he does
    it.name = it.unique ? U[it.unique].name : it.set ? T[it.set].pieces[b.slot].name : typeof raw.name === 'string' && raw.name ? raw.name.slice(0, 80) : affixedName(it);
    return it;
  };

  /* content self-check used by tools/meta-test.js */
  I.validate = function () {
    const e = [], V = (m, w) => e.push(...MD.Stats.validate(m, w)), icon = (i, w) => MD.ICONS.includes(i) || e.push(w + ': icon ' + i);
    for (const b of Object.values(B)) { V(b.mods, 'base ' + b.id); icon(b.icon, b.id); if (b.names.length !== 8 || b.names.some(n => !n)) e.push('base ' + b.id + ': needs 8 names'); }
    for (const a of Object.values(A)) { V(a.mods, 'affix ' + a.id); if (a.names.length !== 3) e.push('affix ' + a.id + ': needs 3 names'); if (!Object.keys(a.slots).every(s => SLOT_WEIGHT[s])) e.push('affix ' + a.id + ': bad slot'); }
    for (const u of Object.values(U)) { V(u.mods, 'unique ' + u.id); }
    for (const s of Object.values(T)) { for (const p of Object.values(s.pieces)) if (!B[p.base] || B[p.base].slot !== p.slot) e.push('set ' + s.id + ': bad piece ' + p.slot); for (const n in s.bonuses) V(s.bonuses[n], 'set ' + s.id + ' ' + n); }
    return e;
  };
})(typeof window !== 'undefined' ? window : globalThis);
