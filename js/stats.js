/* Marrowdeep stat registry and calculator.
   A modifier is [stat, kind, value]:
     'add'  flat amount, or percentage points for unit 'pct'
     'inc'  % increased, all sources summed           (value 10 = +10%)
     'more' % more, each source multiplies            (value 10 = x1.10)
   final = (base + sum(add)) * (1 + sum(inc)/100) * product(1 + more/100), then clamped to [min,max].
   unit: 'flat' number | 'pct' already a percentage | 'mult' a multiplier with base 1 (use inc/more only) | 'flag' keystone rule, add 1.
   low:true marks stats where smaller is better. */
(function (root) {
  'use strict';
  const MD = root.MD;
  const D = MD.STATS = {};
  const G = MD.STAT_GROUPS = ['Attributes', 'Offence', 'Ailments', 'Defence', 'Recovery', 'Abilities', 'Minions', 'Delving', 'Fortune', 'Keystones'];
  let grp = '';
  const g = n => { grp = n; if (!G.includes(n)) throw new Error(n); };
  const s = (key, name, unit, base, desc, o) => { D[key] = Object.assign({ key, name, unit, base, desc, group: grp, min: 0, max: Infinity }, o); };

  g('Attributes');
  s('might', 'Might', 'flat', 5, 'Each point: 1% increased physical damage and 0.5% increased attack damage.');
  s('finesse', 'Finesse', 'flat', 5, 'Each point: 0.4% increased attack speed and 0.6% increased critical chance.');
  s('vigor', 'Vigor', 'flat', 5, 'Each point: 1.2% increased maximum life and 0.05 life regeneration.');
  s('wit', 'Wit', 'flat', 5, 'Each point: 1% increased ability damage and 0.4% increased cooldown recovery.');
  s('resolve', 'Resolve', 'flat', 5, 'Each point: 1% increased armour and ward, 0.8% increased mana.');
  s('luck', 'Luck', 'flat', 5, 'Each point: 0.6% increased gold, item rarity and item find.');

  g('Offence');
  s('weaponDamage', 'Weapon damage', 'flat', 4, 'Physical damage each attack starts from.');
  s('flatFire', 'Added fire damage', 'flat', 0, 'Fire damage added to attacks.');
  s('flatFrost', 'Added frost damage', 'flat', 0, 'Frost damage added to attacks.');
  s('flatStorm', 'Added storm damage', 'flat', 0, 'Storm damage added to attacks.');
  s('flatShadow', 'Added shadow damage', 'flat', 0, 'Shadow damage added to attacks.');
  s('allDamage', 'All damage', 'mult', 1, 'Multiplies everything you and your minions deal.');
  s('attackDamage', 'Attack damage', 'mult', 1, 'Multiplies weapon attacks.');
  s('physDamage', 'Physical damage', 'mult', 1, 'Multiplies physical damage, including bleeds.');
  s('fireDamage', 'Fire damage', 'mult', 1, 'Multiplies fire damage, including burns.');
  s('frostDamage', 'Frost damage', 'mult', 1, 'Multiplies frost damage.');
  s('stormDamage', 'Storm damage', 'mult', 1, 'Multiplies storm damage.');
  s('venomDamage', 'Venom damage', 'mult', 1, 'Multiplies venom damage, including poisons.');
  s('shadowDamage', 'Shadow damage', 'mult', 1, 'Multiplies shadow damage.');
  s('attackSpeed', 'Attack speed', 'flat', 0.75, 'Attacks per second.', { max: 12, dp: 2 });
  s('critChance', 'Critical chance', 'pct', 4, 'Chance for a hit to be critical.', { max: 100 });
  s('critMulti', 'Critical damage', 'pct', 150, 'Damage of a critical hit, as a percentage of a normal hit.');
  s('penetration', 'Penetration', 'pct', 0, 'Share of enemy armour ignored.', { max: 90 });
  s('doubleStrike', 'Double strike', 'pct', 0, 'Chance for an attack to land twice.', { max: 100 });
  s('cleave', 'Cleave', 'pct', 0, 'Share of attack damage also dealt to the other enemies.', { max: 100 });
  s('executeAt', 'Execute threshold', 'pct', 0, 'Non-boss enemies left below this share of life die at once.', { max: 35 });
  s('overkill', 'Overkill carry', 'pct', 0, 'Share of excess killing damage carried to the next enemy.', { max: 100 });
  s('bossDamage', 'Damage to bosses', 'mult', 1, 'Multiplies damage to bosses and wardens.');
  s('eliteDamage', 'Damage to elites', 'mult', 1, 'Multiplies damage to elites.');
  s('openerDamage', 'Damage to unhurt enemies', 'mult', 1, 'Multiplies damage to enemies at full life.');
  s('desperateDamage', 'Desperate damage', 'mult', 1, 'Multiplies damage while you are below 35% life.');
  s('comboDamage', 'Combo damage', 'pct', 0, 'More damage per consecutive hit on the same enemy, up to 10 hits.');
  s('killRage', 'Rage per kill', 'pct', 0, 'More damage per kill in the last 8 seconds, up to 10 kills.');
  for (const [f, n] of [['Undead', 'the undead'], ['Beast', 'beasts'], ['Construct', 'constructs'], ['Heretic', 'heretics'], ['Aberration', 'aberrations'], ['Demon', 'demons']])
    s('vs' + f, 'Damage to ' + n, 'mult', 1, 'Multiplies damage to ' + n + '.');

  g('Ailments');
  s('bleedChance', 'Bleed chance', 'pct', 0, 'Chance for physical hits to cause bleeding: 60% of the hit over 5s, stacks 5 times.', { max: 100 });
  s('bleedPower', 'Bleed damage', 'mult', 1, 'Multiplies bleeding damage.');
  s('burnChance', 'Burn chance', 'pct', 0, 'Chance for hits to ignite: 90% of the hit as fire over 4s, strongest burn applies.', { max: 100 });
  s('burnPower', 'Burn damage', 'mult', 1, 'Multiplies burning damage.');
  s('poisonChance', 'Poison chance', 'pct', 0, 'Chance for hits to poison: 40% of the hit as venom over 6s, stacks without limit.', { max: 100 });
  s('poisonPower', 'Poison damage', 'mult', 1, 'Multiplies poison damage.');
  s('chillChance', 'Chill chance', 'pct', 0, 'Chance for hits to chill: enemies act 25% slower for 4s.', { max: 100 });
  s('chillPower', 'Chill strength', 'mult', 1, 'Multiplies how much chill slows, up to 70%.');
  s('shockChance', 'Shock chance', 'pct', 0, 'Chance for hits to shock: enemies take 20% more damage for 4s.', { max: 100 });
  s('shockPower', 'Shock strength', 'mult', 1, 'Multiplies the extra damage shocked enemies take, up to 100%.');
  s('stunChance', 'Stun chance', 'pct', 0, 'Chance for attacks to stun for 1s. Bosses are stunned half as long.', { max: 60 });
  s('statusDuration', 'Ailment duration', 'mult', 1, 'Multiplies how long ailments last on enemies.');

  g('Defence');
  s('maxHp', 'Maximum life', 'flat', 34, 'Reach zero and the descent ends.', { min: 1 });
  s('armour', 'Armour', 'flat', 0, 'Reduces physical damage taken. Worth less on deeper floors.');
  s('dodge', 'Dodge chance', 'pct', 3, 'Chance to avoid an attack entirely.', { max: 75 });
  s('block', 'Block chance', 'pct', 0, 'Chance to block an attack.', { max: 75 });
  s('blockPower', 'Block strength', 'pct', 45, 'Share of damage stopped by a block.', { max: 95 });
  s('ward', 'Ward', 'flat', 0, 'A shield over your life that refills when you leave combat.');
  s('wardRegen', 'Ward recovery', 'pct', 0, 'Share of ward restored each second, even in combat.');
  s('resFire', 'Fire resistance', 'pct', 0, 'Reduces fire damage taken.', { max: 80, min: -60 });
  s('resFrost', 'Frost resistance', 'pct', 0, 'Reduces frost damage taken.', { max: 80, min: -60 });
  s('resStorm', 'Storm resistance', 'pct', 0, 'Reduces storm damage taken.', { max: 80, min: -60 });
  s('resVenom', 'Venom resistance', 'pct', 0, 'Reduces venom damage taken.', { max: 80, min: -60 });
  s('resShadow', 'Shadow resistance', 'pct', 0, 'Reduces shadow damage taken.', { max: 80, min: -60 });
  s('resAll', 'All resistances', 'pct', 0, 'Added to every resistance.', { max: 80, min: -60 });
  s('damageTaken', 'Damage taken', 'mult', 1, 'Multiplies all damage you take. Lower is better.', { low: true, min: 0.1 });
  s('lastStand', 'Last stand', 'pct', 0, 'Damage reduction while you are below 35% life.', { max: 75 });
  s('thorns', 'Thorns', 'flat', 0, 'Physical damage dealt back to each attacker.');
  s('thornsPct', 'Reflected damage', 'pct', 0, 'Share of attack damage taken that is dealt back.');
  s('stunResist', 'Steadiness', 'pct', 0, 'Chance to ignore stuns and curses.', { max: 100 });

  g('Recovery');
  s('hpRegen', 'Life regeneration', 'flat', 0.2, 'Life restored each second.', { dp: 1 });
  s('regenPct', 'Life regenerated each second', 'pct', 0, 'Share of maximum life restored each second.', { dp: 2, max: 20 });
  s('lifesteal', 'Life steal', 'pct', 0, 'Share of damage dealt by attacks returned as life. At most 25% of life each second.', { dp: 1 });
  s('lifeOnHit', 'Life on hit', 'flat', 0, 'Life gained per attack that lands.', { dp: 1 });
  s('lifeOnKill', 'Life on kill', 'flat', 0, 'Life gained per kill.', { dp: 1 });
  s('killHealPct', 'Feast', 'pct', 0, 'Share of maximum life restored per kill.', { dp: 1, max: 30 });
  s('healPower', 'Healing received', 'mult', 1, 'Multiplies every heal and regeneration.');
  s('restHeal', 'Rest', 'pct', 15, 'Share of maximum life restored on the stairs between floors.', { max: 100 });
  s('flaskCharges', 'Flask charges', 'flat', 0, 'Flasks drunk automatically below 35% life. Refill each floor.', { max: 9 });
  s('flaskHeal', 'Flask healing', 'pct', 30, 'Share of maximum life a flask restores over 2s.', { max: 100 });
  s('revives', 'Revives', 'flat', 0, 'Times you stand back up in one descent.', { max: 9 });
  s('reviveHp', 'Revive life', 'pct', 30, 'Life you stand up with after a revive.', { max: 100 });

  g('Abilities');
  s('spellPower', 'Ability power', 'flat', 5, 'Damage that abilities start from.');
  s('spellDamage', 'Ability damage', 'mult', 1, 'Multiplies ability damage.');
  s('mana', 'Maximum mana', 'flat', 30, 'Spent to use abilities.');
  s('manaRegen', 'Mana regeneration', 'flat', 1.5, 'Mana restored each second.', { dp: 1 });
  s('manaCost', 'Mana cost', 'mult', 1, 'Multiplies the mana cost of abilities. Lower is better.', { low: true, min: 0.2 });
  s('cooldownRate', 'Cooldown recovery', 'mult', 1, 'How fast abilities come back.', { max: 6 });
  s('abilitySlots', 'Ability slots', 'flat', 1, 'Abilities you can bring on a descent.', { max: 6 });
  s('spellEcho', 'Echo chance', 'pct', 0, 'Chance for an ability to be used twice for one cost.', { max: 100 });
  s('buffDuration', 'Ability duration', 'mult', 1, 'Multiplies how long your boosts last.');

  g('Minions');
  s('minionCount', 'Bound dead', 'flat', 0, 'Spirits that fight beside you.', { max: 12 });
  s('minionDamage', 'Minion damage', 'mult', 1, 'Multiplies minion damage. A minion hit starts from 40% of your weapon damage plus 40% of ability power.');
  s('minionSpeed', 'Minion attack speed', 'mult', 1, 'Minions strike 0.8 times a second at 1.');
  s('minionGuard', 'Guardian dead', 'pct', 0, 'Chance that a minion takes an attack for you.', { max: 50 });

  g('Delving');
  s('moveSpeed', 'Walking speed', 'mult', 1, 'How fast you cross the dungeon.', { max: 8 });
  s('trapDodge', 'Trap sense', 'pct', 10, 'Chance to step over a trap unhurt.', { max: 100 });
  s('secretChance', 'Secret finding', 'pct', 5, 'Chance that a floor holds a hidden cache you notice.', { max: 100 });
  s('chestChance', 'Chest chance', 'pct', 25, 'Chance that a side room holds a chest.', { max: 100 });
  s('shrinePower', 'Shrine power', 'mult', 1, 'Multiplies shrine blessings.');
  s('lightRadius', 'Lantern light', 'mult', 1, 'How far you see. Every 10% above normal gives 1% more marrow.', { max: 3 });
  s('startFloor', 'Shortcut', 'flat', 0, 'Floors skipped at the start, never past half the deepest floor of this life.');
  s('startLevel', 'Starting level', 'flat', 0, 'Run levels you begin with.');
  s('eliteChance', 'Elite chance', 'pct', 6, 'Chance that a pack is led by an elite, worth triple rewards.', { max: 60 });
  s('boonChoices', 'Boon choices', 'flat', 3, 'Boons offered at each draft.', { max: 5 });
  s('boonRarity', 'Boon quality', 'mult', 1, 'Better odds of rare boons.');
  s('boonRerolls', 'Boon rerolls', 'flat', 0, 'Rerolls per descent.');
  s('boonRecall', 'Force of habit', 'flag', 0, 'Boons you have remembered can be taken at once when they are on offer. The switch is on the boon cards and in Settings.', { max: 1 });
  s('speedTier', 'Top game speed', 'flat', 1, 'Highest game speed you can choose. Two and three are burial rites, four and five are epitaphs.', { max: 5 });

  g('Fortune');
  s('marrowGain', 'Marrow gained', 'mult', 1, 'Multiplies marrow.');
  s('goldGain', 'Gold gained', 'mult', 1, 'Multiplies gold.');
  s('dustGain', 'Dust gained', 'mult', 1, 'Multiplies bone dust from salvage.');
  s('xpGain', 'Experience gained', 'mult', 1, 'Multiplies run experience.');
  s('disciplineGain', 'Discipline gained', 'mult', 1, 'Multiplies discipline experience.');
  s('masteryGain', 'Mastery gained', 'mult', 1, 'Multiplies ability and vocation experience.');
  s('itemFind', 'Item find', 'mult', 1, 'How often items turn up. It wears thin: four times the item find is twice the finds.');
  s('itemRarity', 'Item rarity', 'mult', 1, 'Better odds of rare items.');
  s('bossMarrow', 'Boss marrow', 'mult', 1, 'Multiplies marrow from bosses and wardens.');
  s('deathMarrow', 'Last rites', 'pct', 0, 'Bonus marrow when a descent ends in death.');
  s('thrift', 'Tree thrift', 'pct', 0, 'Reduces the marrow cost of tree nodes.', { max: 50 });
  s('enhanceThrift', 'Smith’s favour', 'pct', 0, 'Reduces the cost of enhancing gear.', { max: 75 });
  s('offlineRate', 'Offline rate', 'pct', 5, 'Share of your normal income earned while away, once the first three minutes are over. 25% at most.', { max: 25 });
  s('offlineCap', 'Offline hours', 'flat', 4, 'Longest absence that still pays out, in hours.', { max: 72 });

  g('Keystones');
  const k = (key, name, desc) => s(key, name, 'flag', 0, desc, { max: 1 });
  k('ks_bloodPrice', 'Blood price', 'Abilities cost life instead of mana, at a quarter of the mana cost as a percentage of your life.');
  k('ks_undying', 'Not yet', 'Once per floor, a killing blow leaves you at 1 life and untouchable for 2 seconds.');
  k('ks_perfectEdge', 'Perfect edge', 'You cannot land critical hits. Each 1% of critical chance gives 1.5% more damage instead.');
  k('ks_openWounds', 'Open wounds', 'Bleeding stacks without limit.');
  k('ks_wildfire', 'Wildfire', 'When a burning enemy dies, its burn spreads to every other enemy.');
  k('ks_plague', 'Plague bearer', 'When a poisoned enemy dies, half its poison spreads to every other enemy.');
  k('ks_shatter', 'Shatter', 'Chilled enemies burst when they die, dealing 25% of their maximum life as frost to the rest.');
  k('ks_thunderhead', 'Thunderhead', 'Every fifth attack calls lightning on all enemies for 150% of the hit as storm damage.');
  k('ks_ironMaiden', 'Iron maiden', 'Your armour is added to your thorns, and thorns can be critical.');
  k('ks_unmoving', 'Unmoving', 'You never dodge. Your dodge chance is added to your block chance.');
  k('ks_ghostStep', 'Ghost step', 'After you dodge, your next attack is always critical.');
  k('ks_vampire', 'Vampire', 'Healing beyond full life becomes ward, up to half your maximum life.');
  k('ks_miser', 'Miser', 'Deal 3% more damage for each digit in your gold total.');
  k('ks_legion', 'Legion', 'You bind twice as many dead. Your own attacks deal 40% less damage.');
  k('ks_loneWolf', 'Lone wolf', 'You bind no dead. Each one you would have had gives 12% more damage.');
  k('ks_timeDebt', 'Time debt', 'Using an ability takes 1 second off your other cooldowns.');
  k('ks_berserk', 'Berserk', 'Deal up to 100% more damage as your life falls.');
  k('ks_executioner', 'Executioner', 'A kill readies your next attack at once and gives 30% more attack speed for 2 seconds.');
  k('ks_spellblade', 'Spellblade', 'Half of your increased ability damage also applies to attacks.');
  k('ks_colossus', 'Colossus', '1.5% of your maximum life is added to your weapon damage.');
  k('ks_manaShield', 'Mana shield', 'A third of damage taken drains mana first.');
  k('ks_reaper', 'Reaper', 'Each kill takes 0.5 seconds off all cooldowns.');

  /* attribute -> derived modifiers, per point */
  const ATTR = {
    might: [['physDamage', 'inc', 1], ['attackDamage', 'inc', 0.5]],
    finesse: [['attackSpeed', 'inc', 0.4], ['critChance', 'inc', 0.6]],
    vigor: [['maxHp', 'inc', 1.2], ['hpRegen', 'add', 0.05]],
    wit: [['spellDamage', 'inc', 1], ['cooldownRate', 'inc', 0.4]],
    resolve: [['armour', 'inc', 1], ['ward', 'inc', 1], ['mana', 'inc', 0.8]],
    luck: [['goldGain', 'inc', 0.6], ['itemRarity', 'inc', 0.6], ['itemFind', 'inc', 0.6]]
  };
  MD.ATTRS = Object.keys(ATTR);
  const KEYS = Object.keys(D);

  const S = MD.Stats = {};
  /* lists: array of mod arrays (or a flat array of mods). Returns {statKey: finalValue}. */
  S.compute = function (lists) {
    const add = {}, inc = {}, more = {};
    const put = m => {
      const k = m[0], v = m[2];
      if (!D[k]) { S.unknown = S.unknown || new Set(); if (!S.unknown.has(k)) { S.unknown.add(k); if (root.console) console.warn('unknown stat', k); } return; }
      if (m[1] === 'add') add[k] = (add[k] || 0) + v;
      else if (m[1] === 'inc') inc[k] = (inc[k] || 0) + v;
      else more[k] = (more[k] == null ? 1 : more[k]) * (1 + v / 100);
    };
    for (const l of lists) { if (!l || !l.length) continue; if (typeof l[0] === 'string') put(l); else for (const m of l) put(m); }
    const fin = k => { const d = D[k]; const v = (d.base + (add[k] || 0)) * Math.max(0, 1 + (inc[k] || 0) / 100) * (more[k] == null ? 1 : more[k]); return v < d.min ? d.min : v > d.max ? d.max : v; };
    const out = {};
    for (const a of MD.ATTRS) { out[a] = fin(a); for (const m of ATTR[a]) put([m[0], m[1], m[2] * out[a]]); }
    for (const k of KEYS) if (!ATTR[k]) out[k] = fin(k);
    // increased ability damage, needed raw by ks_spellblade
    out._incSpell = inc.spellDamage || 0;
    return out;
  };
  /* mods scaled by n ranks/levels (more-type compounds) */
  S.scale = (mods, n) => mods.map(m => [m[0], m[1], m[1] === 'more' ? (Math.pow(1 + m[2] / 100, n) - 1) * 100 : m[2] * n]);
  /* The dead at his side, in one place for js/sim.js, which has them strike, and for M.estimate and js/boons.js, which weigh them. deadHit: one blow of one of them, before luck and before whom it lands on.
     dead: how many there are. raised: those he calls up himself, on average (kit: definitions of what he brings). Ability duration is left to I.scoreMods, because it is worth something without them too.
     deadDps: what they do a second, critical hits included */
  S.deadHit = s => 0.4 * (s.weaponDamage + (s.ks_colossus ? 0.015 * s.maxHp : 0) + s.spellPower) * s.minionDamage * s.allDamage * s.shadowDamage;
  S.raised = (s, kit) => { let n = 0; for (const a of kit || []) if (a && a.kind === 'summon' && a.count) n += a.count * (s.ks_legion ? 2 : 1) * (a.strong || 1) * Math.min(1, (a.dur || 12) * s.cooldownRate / Math.max(1, a.cd || 12)); return n; };
  S.deadMost = 24;      // more do not fit beside him
  S.dead = (s, more) => Math.floor(s.minionCount) * (s.ks_legion ? 2 : 1) + (more || 0);
  S.deadDps = (s, more) => (s.ks_loneWolf ? 0 : Math.min(S.deadMost, S.dead(s, more)) * S.deadHit(s) * 0.8 * s.minionSpeed * (s.ks_perfectEdge ? 1 + s.critChance * 0.015 : 1 + s.critChance / 100 * (s.critMulti / 100 - 1)));
  /* display a final value */
  S.show = function (key, v) {
    const d = D[key]; if (!d) return String(v);
    const big = d.unit === 'mult' ? MD.factor('total', v * 100) : d.unit === 'pct' ? MD.factor('total', v) : null; if (big) return big;
    if (d.unit === 'mult') return Math.round(v * 100) + '%';
    if (d.unit === 'pct') return (+v.toFixed(d.dp != null ? d.dp : 1)) + '%';
    if (d.unit === 'flag') return v > 0 ? 'Yes' : 'No';
    return d.dp != null && v < 1000 ? String(+v.toFixed(d.dp)) : MD.fmt(v);
  };
  const num = v => { const a = Math.abs(v); return a >= 1000 ? MD.fmt(a) : String(+a.toFixed(a < 1 ? 2 : a < 10 ? 1 : 0)); };
  /* one modifier as player-facing text: "+5% attack speed", "12% more fire damage", "x407 fire damage" (see MD.factor), keystones give their rule */
  const COUNTS = new Set(['flaskCharges', 'revives', 'abilitySlots', 'boonChoices', 'boonRerolls', 'offlineCap']);      // things one has one or several of
  S.text = function (m) {
    const d = D[m[0]]; if (!d) return '?' + m[0];
    if (d.unit === 'flag') return d.desc;
    const n = d.name.charAt(0).toLowerCase() + d.name.slice(1), v = m[2];
    if (m[1] === 'more' && v <= -100) return 'no ' + n;
    const big = m[1] === 'add' && d.unit !== 'pct' ? null : MD.factor(m[1] === 'more' ? 'more' : 'inc', v); if (big) return big + (m[1] === 'inc' && d.unit === 'pct' ? ' increased ' : ' ') + n;
    if (m[1] === 'more') return num(v) + '% ' + (v < 0 ? 'less ' : 'more ') + n;
    if (m[1] === 'inc') return (v < 0 ? '-' : '+') + num(v) + '% ' + (d.unit === 'pct' ? 'increased ' : '') + n;
    return (v < 0 ? '-' : '+') + num(v) + (d.unit === 'pct' ? '%' : '') + ' ' + (Math.abs(v) === 1 && COUNTS.has(m[0]) ? n.replace(/s$/, '') : n);
  };
  S.isGood = m => { const d = D[m[0]]; return d && d.low ? m[2] < 0 : m[2] > 0; };
  S.html = mods => mods.map(m => '<li class="' + (S.isGood(m) ? 'good' : 'bad') + '">' + MD.esc(S.text(m).replace(/^n/, 'N')) + '</li>').join('');
  S.validate = function (mods, where) {
    const errs = [];
    for (const m of mods || []) {
      const d = D[m[0]];
      if (!d) errs.push(where + ': unknown stat ' + m[0]);
      else if (!['add', 'inc', 'more'].includes(m[1])) errs.push(where + ': bad kind ' + m[1]);
      else if (d.unit === 'mult' && m[1] === 'add') errs.push(where + ': use inc/more for ' + m[0]);
      else if (d.unit === 'flag' && (m[1] !== 'add' || m[2] !== 1)) errs.push(where + ': flags take add 1: ' + m[0]);
      if (typeof m[2] !== 'number' || !isFinite(m[2])) errs.push(where + ': bad value for ' + m[0]);
    }
    return errs;
  };
  /* where does a stat come from? sources = [{label, mods}] -> [{label, mods:[...]}] */
  S.breakdown = (key, sources) => sources.map(s2 => ({ label: s2.label, mods: s2.mods.filter(m => m[0] === key) })).filter(x => x.mods.length);
})(typeof window !== 'undefined' ? window : globalThis);
