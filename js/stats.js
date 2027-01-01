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
  const G = MD.STAT_GROUPS = ['Attributes', 'Offense', 'Ailments', 'Defense', 'Recovery', 'Abilities', 'Minions', 'Delving', 'Fortune', 'Keystones'];
  let grp = '';
  const g = n => { grp = n; if (!G.includes(n)) throw new Error(n); };
  const s = (key, name, unit, base, desc, o) => { D[key] = Object.assign({ key, name, unit, base, desc, group: grp, min: 0, max: Infinity }, o); };

  g('Attributes');
  s('might', 'Might', 'flat', 5, 'Per point: +1% physical damage and +0.5% attack damage.');
  s('finesse', 'Finesse', 'flat', 5, 'Per point: +0.4% attack speed and +0.6% increased critical chance.');
  s('vigor', 'Vigor', 'flat', 5, 'Per point: +1.2% max life and 0.05 life regeneration.');
  s('wit', 'Wit', 'flat', 5, 'Per point: +1% ability damage and +0.4% cooldown recovery.');
  s('resolve', 'Resolve', 'flat', 5, 'Per point: +1% armor and ward; +0.8% mana.');
  s('luck', 'Luck', 'flat', 5, 'Per point: +0.6% gold, item rarity, and item find.');

  g('Offense');
  s('weaponDamage', 'Weapon damage', 'flat', 4, 'Physical damage each attack starts from.');
  s('flatFire', 'Added fire damage', 'flat', 0, 'Fire damage added to attacks.');
  s('flatFrost', 'Added frost damage', 'flat', 0, 'Frost damage added to attacks.');
  s('flatStorm', 'Added storm damage', 'flat', 0, 'Storm damage added to attacks.');
  s('flatShadow', 'Added shadow damage', 'flat', 0, 'Shadow damage added to attacks.');
  s('allDamage', 'All damage', 'mult', 1, 'Multiplies everything you and your minions deal.');
  s('attackDamage', 'Attack damage', 'mult', 1, '');
  s('physDamage', 'Physical damage', 'mult', 1, 'Includes bleeding.');
  s('fireDamage', 'Fire damage', 'mult', 1, 'Includes burning.');
  s('frostDamage', 'Frost damage', 'mult', 1, '');
  s('stormDamage', 'Storm damage', 'mult', 1, '');
  s('venomDamage', 'Venom damage', 'mult', 1, 'Includes poison.');
  s('shadowDamage', 'Shadow damage', 'mult', 1, 'Includes minions.');
  s('attackSpeed', 'Attack speed', 'flat', 0.75, 'Attacks per second.', { max: 12, dp: 2 });
  s('critChance', 'Critical chance', 'pct', 4, 'Chance for a hit to be critical.', { max: 100 });
  s('critMulti', 'Critical damage', 'pct', 150, 'Damage of a critical hit compared to a normal one.');
  s('penetration', 'Penetration', 'pct', 0, 'Share of enemy armor ignored.', { max: 90 });
  s('doubleStrike', 'Double strike', 'pct', 0, 'Chance for an attack to land twice.', { max: 100 });
  s('cleave', 'Cleave', 'pct', 0, 'Share of attack damage also dealt to the other enemies.', { max: 100 });
  s('executeAt', 'Execute threshold', 'pct', 0, 'Non-boss enemies left below this share of life die at once.', { max: 35 });
  s('overkill', 'Overkill carry', 'pct', 0, 'Share of excess killing damage carried to the next enemy.', { max: 100 });
  s('bossDamage', 'Damage to bosses', 'mult', 1, 'Includes wardens.');
  s('eliteDamage', 'Damage to elites', 'mult', 1, '');
  s('openerDamage', 'Damage to unhurt enemies', 'mult', 1, 'Enemies at full life.');
  s('desperateDamage', 'Desperate damage', 'mult', 1, 'While you are below 35% life.');
  s('comboDamage', 'Combo damage', 'pct', 0, 'Extra damage per hit in a row on one enemy, up to 10 hits.');
  s('killRage', 'Rage per kill', 'pct', 0, 'Extra damage per kill in the last 8 seconds, up to 10 kills.');
  for (const [f, n] of [['Undead', 'the undead'], ['Beast', 'beasts'], ['Construct', 'constructs'], ['Heretic', 'heretics'], ['Aberration', 'aberrations'], ['Demon', 'demons']])
    s('vs' + f, 'Damage to ' + n, 'mult', 1, '');

  g('Ailments');
  s('bleedChance', 'Bleed chance', 'pct', 0, 'Physical hits can bleed: 60% of the hit over 5s, stacks 5 times.', { max: 100 });
  s('bleedPower', 'Bleed damage', 'mult', 1, '');
  s('burnChance', 'Burn chance', 'pct', 0, 'Hits can burn: 90% of hit over 4s.', { max: 100 });
  s('burnPower', 'Burn damage', 'mult', 1, '');
  s('poisonChance', 'Poison chance', 'pct', 0, 'Hits can poison: 40% of the hit over 6s.', { max: 100 });
  s('poisonPower', 'Poison damage', 'mult', 1, '');
  s('chillChance', 'Chill chance', 'pct', 0, 'Hits can chill: enemies attack 25% slower for 4s.', { max: 100 });
  s('chillPower', 'Chill strength', 'mult', 1, 'Multiplies how much chill slows, up to 70%.');
  s('shockChance', 'Shock chance', 'pct', 0, 'Hits can shock: enemies take +20% damage for 4s.', { max: 100 });
  s('shockPower', 'Shock strength', 'mult', 1, 'Multiplies the extra damage shocked enemies take, up to 100%.');
  s('stunChance', 'Stun chance', 'pct', 0, 'Attacks can stun for 1s (0.5s for bosses).', { max: 60 });
  s('statusDuration', 'Ailment duration', 'mult', 1, '');

  g('Defense');
  s('maxHp', 'Maximum life', 'flat', 34, '', { min: 1 });
  s('armour', 'Armor', 'flat', 0, 'Reduces physical damage taken. Worth less on deeper floors.');
  s('dodge', 'Dodge chance', 'pct', 3, '', { max: 75 });
  s('block', 'Block chance', 'pct', 0, '', { max: 75 });
  s('blockPower', 'Block strength', 'pct', 45, 'Damage stopped by block.', { max: 95 });
  s('ward', 'Ward', 'flat', 0, 'A shield over your life that refills when you leave combat.');
  s('wardRegen', 'Ward recovery', 'pct', 0, 'Ward restored per second.');
  s('resFire', 'Fire resistance', 'pct', 0, '', { max: 80, min: -60 });
  s('resFrost', 'Frost resistance', 'pct', 0, '', { max: 80, min: -60 });
  s('resStorm', 'Storm resistance', 'pct', 0, '', { max: 80, min: -60 });
  s('resVenom', 'Venom resistance', 'pct', 0, '', { max: 80, min: -60 });
  s('resShadow', 'Shadow resistance', 'pct', 0, '', { max: 80, min: -60 });
  s('resAll', 'All resistances', 'pct', 0, '', { max: 80, min: -60 });
  s('damageTaken', 'Damage taken', 'mult', 1, '', { low: true, min: 0.1 });
  s('lastStand', 'Last stand', 'pct', 0, 'Damage reduction while you are below 35% life.', { max: 75 });
  s('thorns', 'Thorns', 'flat', 0, 'Physical damage dealt back to each attacker.');
  s('thornsPct', 'Reflected damage', 'pct', 0, 'Attack damage dealt back to enemies.');
  s('stunResist', 'Steadiness', 'pct', 0, 'Chance to ignore stuns and curses.', { max: 100 });

  g('Recovery');
  s('hpRegen', 'Life regeneration', 'flat', 0.2, 'Life restored each second.', { dp: 1 });
  s('regenPct', 'Life regenerated each second', 'pct', 0, 'Of max life.', { dp: 2, max: 20 });
  s('lifesteal', 'Life steal', 'pct', 0, 'Attack damage returned as life (25% max per second).', { dp: 1 });
  s('lifeOnHit', 'Life on hit', 'flat', 0, '', { dp: 1 });
  s('lifeOnKill', 'Life on kill', 'flat', 0, '', { dp: 1 });
  s('killHealPct', 'Feast', 'pct', 0, 'Max life restored per kill.', { dp: 1, max: 30 });
  s('healPower', 'Healing received', 'mult', 1, 'Includes regeneration.');
  s('restHeal', 'Rest', 'pct', 15, 'Max life restored between floors.', { max: 100 });
  s('flaskCharges', 'Flask charges', 'flat', 0, 'Flasks drunk automatically below 35% life. Refill each floor.', { max: 9 });
  s('flaskHeal', 'Flask healing', 'pct', 30, 'Max life a flask will recover over 2s.', { max: 100 });
  s('revives', 'Revives', 'flat', 0, 'Revives per run.', { max: 9 });
  s('reviveHp', 'Revive life', 'pct', 30, 'How much life you have after a revive.', { max: 100 });

  g('Abilities');
  s('spellPower', 'Ability power', 'flat', 5, 'Damage that abilities start from.');
  s('spellDamage', 'Ability damage', 'mult', 1, '');
  s('mana', 'Maximum mana', 'flat', 30, '');
  s('manaRegen', 'Mana regeneration', 'flat', 1.5, 'Mana restored each second.', { dp: 1 });
  s('manaCost', 'Mana cost', 'mult', 1, '', { low: true, min: 0.2 });
  s('cooldownRate', 'Cooldown recovery', 'mult', 1, '', { max: 6 });
  s('abilitySlots', 'Ability slots', 'flat', 1, 'Abilities you can equip.', { max: 6 });
  s('spellEcho', 'Echo chance', 'pct', 0, 'Chance for an ability to be used twice for one cost.', { max: 100 });
  s('buffDuration', 'Ability duration', 'mult', 1, 'Duration of boosts and raised minions.');

  g('Minions');
  s('minionCount', 'Minions', 'flat', 0, 'They fight beside you.', { max: 12 });
  s('minionDamage', 'Minion damage', 'mult', 1, 'Multiplies minion damage. Base: 40% weapon damage + 40% ability power.');
  s('minionSpeed', 'Minion attack speed', 'mult', 1, 'Minions strike 0.8 times a second at 1.');
  s('minionGuard', 'Minion guard', 'pct', 0, 'Chance that a minion takes an attack for you.', { max: 50 });

  g('Delving');
  s('moveSpeed', 'Walking speed', 'mult', 1, '', { max: 8 });
  s('trapDodge', 'Trap sense', 'pct', 10, 'Chance to step over a trap unhurt.', { max: 100 });
  s('secretChance', 'Secret finding', 'pct', 5, 'Chance that a floor holds a hidden cache you notice.', { max: 100 });
  s('chestChance', 'Chest chance', 'pct', 25, 'Chance that a side room holds a chest.', { max: 100 });
  s('shrinePower', 'Shrine power', 'mult', 1, '');
  s('lightRadius', 'Lantern light', 'mult', 1, 'How far you see. +0.1% marrow gained per +1% light.', { max: 3 });
  s('startFloor', 'Start floor', 'flat', 0, 'Floors skipped at the start, up to half your deepest floor this life.');
  s('startLevel', 'Starting level', 'flat', 0, 'Run levels you begin with.');
  s('eliteChance', 'Elite chance', 'pct', 6, 'Chance that a pack is led by an elite, worth triple rewards.', { max: 60 });
  s('boonChoices', 'Boon choices', 'flat', 3, '', { max: 5 });
  s('boonRarity', 'Boon quality', 'mult', 1, 'Better odds of rare boons.');
  s('boonRerolls', 'Boon rerolls', 'flat', 0, 'Rerolls per run.');
  s('boonRecall', 'Force of habit', 'flag', 0, 'Boons on your priority list can be taken at once.', { max: 1 });
  s('speedTier', 'Top game speed', 'flat', 1, 'Highest game speed.', { max: 5 });

  g('Fortune');
  s('marrowGain', 'Marrow gained', 'mult', 1, '');
  s('goldGain', 'Gold gained', 'mult', 1, '');
  s('dustGain', 'Dust gained', 'mult', 1, '');
  s('xpGain', 'Experience gained', 'mult', 1, '');
  s('disciplineGain', 'Discipline gained', 'mult', 1, '');
  s('masteryGain', 'Mastery gained', 'mult', 1, 'Multiplies ability and vocation experience.');
  s('itemFind', 'Item find', 'mult', 1, 'How often items drop.');
  s('itemRarity', 'Item rarity', 'mult', 1, '');
  s('bossMarrow', 'Boss marrow', 'mult', 1, 'Includes wardens.');
  s('deathMarrow', 'Last rites', 'pct', 0, 'Bonus marrow when a run ends in death.');
  s('thrift', 'Tree thrift', 'pct', 0, 'Reduces the marrow cost of skills.', { max: 50 });
  s('enhanceThrift', 'Smith’s favor', 'pct', 0, 'Reduces the cost of upgrading gear.', { max: 75 });
  s('offlineRate', 'Offline rate', 'pct', 5, 'Normal income while away (25% max).', { max: 25 });
  s('offlineCap', 'Offline hours', 'flat', 4, 'Longest absence that still pays out, in hours.', { max: 72 });

  g('Keystones');
  const k = (key, name, desc) => s(key, name, 'flag', 0, desc, { max: 1 });
  k('ks_bloodPrice', 'Blood price', 'Abilities cost life, not mana. 4 mana becomes 1% of your life.');
  k('ks_undying', 'Not yet', 'Once per floor a deadly hit leaves you at 1 life. You are immune for 2s.');
  k('ks_perfectEdge', 'Perfect edge', 'No critical hits. Every +1% critical chance gives +1.5% damage.');
  k('ks_openWounds', 'Open wounds', 'Bleeding stacks without limit.');
  k('ks_wildfire', 'Wildfire', 'A burning enemy spreads its burn to all others when it dies.');
  k('ks_plague', 'Plague bearer', 'A poisoned enemy spreads half its poison to all others when it dies.');
  k('ks_shatter', 'Shatter', 'Chilled enemies explode on death. Other enemies take 25% of its maximum life as frost damage.');
  k('ks_thunderhead', 'Thunderhead', 'Every 5th attack hits all enemies for 150% of the hit as storm damage.');
  k('ks_ironMaiden', 'Iron maiden', 'Armor is added to thorns. Thorns can be critical.');
  k('ks_unmoving', 'Unmoving', 'No dodging. Dodge chance is added to block chance.');
  k('ks_ghostStep', 'Ghost step', 'After you dodge, your next attack is always critical.');
  k('ks_vampire', 'Vampire', 'Healing beyond full life becomes ward, up to half your maximum life.');
  k('ks_miser', 'Miser', 'Deal +3% damage for each digit in your gold total.');
  k('ks_legion', 'Legion', '+100% minion count. -40% attack damage.');
  k('ks_loneWolf', 'Lone wolf', 'No minions. Instead gain +12% damage each.');
  k('ks_timeDebt', 'Time debt', 'Using any ability: -1s other cooldowns.');
  k('ks_berserk', 'Berserk', 'Deal up to +100% damage as life gets lower.');
  k('ks_executioner', 'Executioner', 'Each kill makes your next attack instant. +30% attack speed for 2s.');
  k('ks_spellblade', 'Spellblade', 'Half of your increased ability damage also applies to attacks.');
  k('ks_colossus', 'Colossus', '1.5% of your maximum life is added to your weapon damage.');
  k('ks_manaShield', 'Mana shield', '33% of damage taken drains mana.');
  k('ks_reaper', 'Reaper', 'Every kill gives -0.5s ability cooldowns.');

  /* What one named thing does and nothing else can: the first line on its card, carried out in js/sim.js or by the sums below. of: the thing in js/items.js.
     holds: lines of its own that the sentence has told already, so the card leaves them out (I.shown). They work as ever */
  const h = (of, name, desc, ...holds) => s('hd_' + of, name, 'flag', 0, desc, { max: 1, of, holds });
  h('lastword', 'The last word', 'Non-boss enemies below 50% life die at once.');
  h('redtide', 'Red Tuesday', 'Berserk: +60% damage, rising to +100% below 40% life.', 'ks_berserk');
  h('ringofnine', 'The ninth eye', 'Critical chance above 100% adds twice as much critical damage.');
  h('bucket', 'The honest bucket', 'Once per fight, a hit cannot take more than half your life.');
  h('returned', 'Returned to sender', 'The first hit on each enemy deals 10 times damage.');
  h('noanswer', 'No answer', 'Lone wolf: no minions, +24% damage for each instead of 12%.', 'ks_loneWolf');
  h('onegoodshot', 'One good shot', 'Attacks half as often for 3.5 times the damage.', 'attackSpeed', 'attackDamage');
  h('tightpurse', 'Purse string', 'Miser: +8% damage for each digit of your gold, not 3%.', 'ks_miser');
  h('paperweight', 'The paperweight', 'Colossus: 3% of maximum life is added to weapon damage, not 1.5%.', 'ks_colossus');
  h('longgoodbye', 'The long goodbye', 'Every 4th attack deals 8 times damage.');
  h('patienthands', 'Hands of the patient man', 'Each second of a fight adds 10% damage, up to 200%.');
  h('donotshake', 'Do not shake', 'Killed enemies explode for 50% of their maximum life as fire damage.');
  h('oneofeach', 'One of each', 'Enemies take +12% damage for each different ailment on them.');
  h('belfryrope', 'The belfry rope', 'Every 10 seconds, starting at once, a bell stuns all enemies for 3 seconds.');
  h('stoppedwatch', 'Watch, stopped', 'Attack 5 times as fast for 5 seconds out of every 10.');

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
    /* chance above the most there is, for The ninth eye */
    if (out.hd_ringofnine) { const d = D.critChance, over = (d.base + (add.critChance || 0)) * Math.max(0, 1 + (inc.critChance || 0) / 100) * (more.critChance == null ? 1 : more.critChance) - d.max; if (over > 0) out.critMulti += out._overCrit = 2 * over; }
    // increased ability damage, needed raw by ks_spellblade
    out._incSpell = inc.spellDamage || 0;
    return out;
  };
  /* mods scaled by n ranks/levels (more-type compounds) */
  S.scale = (mods, n) => mods.map(m => [m[0], m[1], m[1] === 'more' ? (Math.pow(1 + m[2] / 100, n) - 1) * 100 : m[2] * n]);
  /* vocation levels, which have no top: one line of level times value, more-type too, so they never compound */
  S.levels = (mods, n) => mods.map(m => [m[0], m[1], m[2] * n]);
  /* The dead at his side, in one place for js/sim.js, which has them strike, and for M.estimate and js/boons.js, which weigh them. deadHit: one blow of one of them, before luck and before whom it lands on.
     dead: how many there are. raised: those he calls up himself, on average (kit: definitions of what he brings). Ability duration is left to I.scoreMods, because it is worth something without them too.
     stay: how many of those remain until the next floor instead of going when their time is up (the bone caller's rule, js/callings.js). js/sim.js writes it on the numbers of a descent, elsewhere it goes by the calling of the save.
     Then more of them gather the longer a floor takes. FLOOR: seconds, held against what descents counted (2.4 to 3.0 with Raise dead alone)
     deadDps: what they do a second, critical hits included */
  /* rules of which a named thing has a stronger form, in one place for the fight and for whoever weighs it: the blade with what Colossus lays on it, what one of the dead is worth to a Lone wolf,
     a digit of gold to a Miser, and the share of life under which an enemy falls */
  S.blade = s => s.weaponDamage + s.maxHp * (s.hd_paperweight ? 0.03 : s.ks_colossus ? 0.015 : 0);
  S.wolf = s => (s.hd_noanswer ? 0.24 : 0.12);
  S.rage = s => (s.hd_redtide ? 1.7 : 1.35);      // Berserk on average, for the sums
  S.miser = s => (s.hd_tightpurse ? 0.08 : 0.03);
  S.fallsAt = s => (s.hd_lastword ? Math.max(50, s.executeAt) : s.executeAt);
  S.deadHit = s => 0.4 * (S.blade(s) + s.spellPower) * s.minionDamage * s.allDamage * s.shadowDamage;
  const FLOOR = 25;
  S.raised = (s, kit, stay) => {
    if (stay == null) stay = s._stay != null ? s._stay : MD.Callings && MD.Meta && MD.Meta.save ? MD.Callings.stay(MD.Meta.save.voc) : 0;
    let n = 0, heads = 0; for (const a of kit || []) if (a && a.kind === 'summon' && a.count) {
      const often = (a.dur || 12) * s.cooldownRate / Math.max(1, a.cd || 12), k = a.count * (s.ks_legion ? 2 : 1) * (stay ? Math.max(1, 0.5 + FLOOR / 2 / (a.dur || 12) * Math.min(1, often)) : 1); n += stay ? k * (a.strong || 1) : k * (a.strong || 1) * Math.min(1, often); heads += k;
    }
    return stay && heads > stay ? n * stay / heads : n;
  };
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
  /* one modifier as player-facing text: "+5% attack speed", "+12% fire damage" (inc and more read the same), "x407 fire damage" (see MD.factor), keystones give their rule */
  const COUNTS = new Set(['minionCount', 'flaskCharges', 'revives', 'abilitySlots', 'boonChoices', 'boonRerolls', 'offlineCap']);      // things one has one or several of
  S.text = function (m) {
    const d = D[m[0]]; if (!d) return '?' + m[0];
    if (d.unit === 'flag') return d.desc;
    const n = d.name.charAt(0).toLowerCase() + d.name.slice(1), v = m[2];
    if (m[1] === 'more' && v <= -100) return 'no ' + n;
    const big = m[1] === 'add' && d.unit !== 'pct' ? null : MD.factor(m[1] === 'more' ? 'more' : 'inc', v); if (big) return big + (m[1] === 'inc' && d.unit === 'pct' ? ' increased ' : ' ') + n;
    if (m[1] !== 'add') return (v < 0 ? '-' : '+') + num(v) + '% ' + (d.unit === 'pct' && (v > 0 || m[1] === 'inc') ? 'increased ' : '') + n;      // increased: what is a percentage itself grows by a share of it, not by points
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
