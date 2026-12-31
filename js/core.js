/* Marrowdeep core: namespace, balance constants, RNG, event bus, number formatting.
   Every other file hangs off the global MD. Classic scripts, no modules, so index.html also runs from file://. */
(function (root) {
  'use strict';
  const MD = root.MD = root.MD || {};
  MD.VERSION = 1;

  /* ---------- balance constants: the ONLY place for global tuning numbers ---------- */
  // growth that starts steep and eases off past floor 20, so the last biomes are a long road and not a wall
  const curve = (early, late) => f => Math.pow(early, Math.min(f, 20) - 1) * Math.pow(late, Math.max(0, f - 20));
  const HP = curve(1.5, 1.4), DMG = curve(1.28, 1.24);
  MD.cfg = {
    quips: false,             // lines that only have personality: the stone's epitaph, what bosses of the first ten floors say, the words on items. Off until the owner has written his own
    tick: 0.05,                 // sim step, seconds
    tilesPerSec: 1.0,           // hero walk speed at moveSpeed 1: a trudge. Worn boots and what follows them on the tree make it a walk
    chargePerSec: 2.6,          // the last few steps into a fight, which nobody dawdles over; faster once he walks faster than that
    turnPerSec: 5.5,            // radians/s
    // enemy scaling by floor (1-based)
    enemyHp: f => 39 * HP(f) * (1 + 0.05 * (f - 1)) * (1 + 0.15 * Math.pow(0.6, f - 1)),   // the last part keeps the very first descents to a kill or two
    enemyDmg: f => 5.8 * DMG(f) * (1 + 0.03 * (f - 1)),
    enemyArmour: f => 2 * Math.pow(1.12, f - 1),
    bossHpMult: 7, bossDmgMult: 1.7,          // floors 10,20,30...
    championHpMult: 3.6, championDmgMult: 1.35, // floors 5,15,25... (an elite "warden")
    eliteHpMult: 2.4, eliteDmgMult: 1.25,
    // armour: reduction = armour / (armour + armourK(floor)), cap 85%
    armourK: f => 30 * Math.pow(1.115, f - 1),
    armourCap: 0.85,
    // what comes back at the hero from his own blows is capped by his life, or strong heroes would kill themselves on it
    reflectCap: 0.03, blastCap: 0.3,          // share of max life: one swing at a thorned enemy, one bursting enemy
    // rewards
    marrowPerKill: f => 1.6 * Math.pow(1.15, f - 1),
    marrowPerFloor: f => 4 * Math.pow(1.15, f - 1),
    goldPerKill: f => 2 * Math.pow(1.10, f - 1),
    xpPerKill: f => 6 * Math.pow(1.13, f - 1),
    // in-run level (resets every descent)
    xpToLevel: l => 14 * Math.pow(1.4, l - 1),
    levelMods: [['maxHp', 'inc', 2], ['allDamage', 'inc', 2]],   // per level beyond 1
    boonEveryLevels: 4,         // a boon draft on every Nth run level, plus one after each boss
    draftTimeout: 12,           // seconds before a draft auto-picks (auto-pick on = 1.2)
    // discipline curve
    discXp: l => 20 * Math.pow(1.15, l) * (1 + l * 0.15),
    discCap: 200,
    /* the more of a kind he has put down, the harder he hits that kind: one percent for every so many of them (a boss is met far less often), and no more than most */
    know: { every: 25, boss: 2, most: 25 },
    knows: (n, boss) => { const o = MD.cfg.know, k = Math.floor((n > 0 ? n : 0) / (boss ? o.boss : o.every)); return k > 0 ? Math.min(o.most, k) : 0; },
    knownAt: [10, 50, 250, 500],      // so many times cleared, and a floor goes at 2x, 3x, 4x and 5x by itself, on top of his own clock (js/known.js)
    abilityXp: l => 20 * Math.pow(1.16, l),
    abilityPerLevel: 3,         // % more power per ability level
    vocationXp: l => 60 * Math.pow(1.18, l),
    // caps
    dodgeCap: 75, blockCap: 75, resCap: 80, critCap: 100,
    maxPack: 5,
    biomeFloors: 10,
    buryFloor: 20,              // deepest floor cleared needed for first burial
    sigils: f => f < 20 ? 0 : Math.floor(Math.pow((f - 10) / 10, 1.9) * 10),
    /* what every sigil ever earned is worth by itself, spent or not. In full for the first ten, by the square root after that */
    standing: (n, k = n <= 10 ? n : 10 * Math.sqrt(n / 10)) => [['marrowGain', 'more', Math.round(10 * k)], ['allDamage', 'more', Math.round(5 * k)], ['maxHp', 'more', Math.round(5 * k)], ['disciplineGain', 'more', Math.round(2 * k)], ['startFloor', 'add', Math.floor(0.4 * n)]],
    inventoryCap: 60,
    // loot: chance PER ORDINARY KILL of each rarity. Even a Plain item is a 1 in 100 event; anything better is a story.
    dropOdds: [1 / 100, 1 / 400, 1 / 1600, 1 / 8000, 1 / 50000],     // plain, fine, rare, relic, mythic
    dropMult: { normal: 1, elite: 2, champion: 4, boss: 12, chest: 1.5, cache: 3 }   // the square root of itemFind multiplies all; itemRarity multiplies fine and up
  };

  /* ---------- fixed id vocabularies shared by content, art and UI ---------- */
  MD.DAMAGE_TYPES = ['phys', 'fire', 'frost', 'storm', 'venom', 'shadow'];
  MD.FAMILIES = ['undead', 'beast', 'construct', 'heretic', 'aberration', 'demon'];
  MD.WEAPONS = ['spade', 'sword', 'axe', 'mace', 'dagger', 'spear', 'staff'];
  MD.SLOTS = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'belt', 'amulet', 'ring1', 'ring2'];
  /* two palettes. The second ("Stronger loot colours" in Settings) keeps any two of them at least 12 apart (OKLab x100) for normal, deutan and protan sight; tools/reading-test.js measures it */
  const LOOT = [['#b9aba0', '#7fc8a9', '#79b4e8', '#d78be0', '#f08a4b'], ['#a29b97', '#97f8ae', '#6182f8', '#f4acfd', '#ee9e1c']];
  MD.rarityColor = i => { const M = MD.Meta, s = M && M.save; return LOOT[s && s.prefs && s.prefs.strongRarity === true ? 1 : 0][MD.clamp(i | 0, 0, 4)]; };       // the only place that decides it
  MD.RARITIES = [['plain', 'Plain'], ['fine', 'Fine'], ['rare', 'Rare'], ['relic', 'Relic'], ['mythic', 'Mythic']].map(([id, name], i) => ({ id, name, get color() { return MD.rarityColor(i); } }));
  MD.ICONS = ('sword axe mace dagger spear staff spade shield helm chest gloves boots belt amulet ring heart blood bone skull ' +
    'skulls marrow coin coins gem dust sigil flame embers snow shard bolt storm venom vial flask shadow moon sun eye blind hand fist ' +
    'claw fang paw bat rat wolf boar toad root leaf thorn mushroom wave eel anvil hammer gear golem brick crown mask candle ' +
    'lantern torch key lock chestbox map compass footprints stairs door trap secret shrine campfire book scroll quill star spiral ' +
    'hourglass clock arrowup target burst slash doubleslash cleave brokenshield wall chain wing feather coffin tombstone angel ' +
    'demon tentacle tooth web ghost pray scales clover dice plus infinity speed').split(' ');

  /* counters the sim/meta report through MD.Meta.track(key, amount); disciplines and deeds listen to these.
     All are occurrence counts or normalised amounts, never raw damage. */
  MD.COUNTERS = ('hits crits kills bossKills eliteKills overkills executes multikills doubleStrikes firstStrikes ' +
    'hits_spade hits_sword hits_axe hits_mace hits_dagger hits_spear hits_staff ' +
    'kills_undead kills_beast kills_construct kills_heretic kills_aberration kills_demon ' +
    'hits_phys hits_fire hits_frost hits_storm hits_venom hits_shadow ' +
    'casts casts_strike casts_bolt casts_nova casts_buff casts_heal casts_summon manaSpent ' +
    'bleeds burns poisons chills shocks stuns dotTicks ' +
    'dmgTaken dodges blocks thornsHits wardAbsorbed healed lifestolen lowHpTime lowHpKills flasks revives ' +
    'minionHits minionKills minionGuards ' +
    'steps floors bossFloors roomsExplored chests traps trapsDodged secrets shrines dungeonTime rests ' +
    'goldEarned marrowEarned itemsFound itemsSalvaged itemsEnhanced raresFound mythicsFound boonsTaken levelsGained ' +
    'deaths runs nodesBought burials offlineMinutes').split(' ');
  // dmgTaken / healed / lifestolen / wardAbsorbed are in PERCENT OF MAX LIFE. manaSpent in mana. goldEarned and
  // marrowEarned are log-scaled by the sim: track('goldEarned', Math.log2(1+amount)). lowHpTime and dungeonTime in seconds.

  /* ---------- RNG (mulberry32) ---------- */
  MD.rng = function (seed) {
    let a = (seed >>> 0) || 1;
    const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    r.range = (lo, hi) => lo + (hi - lo) * r();
    r.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * r());     // inclusive
    r.pick = arr => arr[Math.floor(r() * arr.length)];
    r.chance = pct => r() * 100 < pct;                             // percent
    r.weighted = (arr, w) => { let s = 0; for (const x of arr) s += w(x); let t = r() * s; for (const x of arr) { t -= w(x); if (t <= 0) return x; } return arr[arr.length - 1]; };
    r.shuffle = arr => { const c = arr.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
    return r;
  };

  /* ---------- event bus ---------- */
  const subs = {};
  MD.bus = {
    on(ev, fn) { (subs[ev] = subs[ev] || []).push(fn); return () => this.off(ev, fn); },
    off(ev, fn) { const a = subs[ev]; if (a) { const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); } },
    emit(ev, d) {
      const a = subs[ev]; if (!a) return;
      for (const f of a.slice()) { try { f(d); } catch (e) { if (root.console) console.error('[bus ' + ev + ']', e); } }
    }
  };

  /* ---------- formatting ---------- */
  const SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'sx', 'sp', 'Oc', 'No', 'Dc'];
  MD.fmt = function (n, dp) {
    if (!isFinite(n)) return '∞';
    const s = n < 0 ? '-' : ''; n = Math.abs(n);
    if (n < 1000) return s + (dp != null ? +n.toFixed(dp) : n < 10 && n % 1 > 0.05 ? +n.toFixed(1) : Math.floor(n));
    let i = Math.floor(Math.log10(n) / 3 + 1e-9);
    if (i >= SUF.length) return s + n.toExponential(2).replace('+', '');
    let v = n / Math.pow(1000, i);
    if (v >= 999.5) { if (++i >= SUF.length) return s + n.toExponential(2).replace('+', ''); v = 1; }      // rounds up to the next name: 999,950 is 1.00M, not 1000K
    return s + (v >= 99.95 ? v.toFixed(0) : v >= 9.995 ? v.toFixed(1) : v.toFixed(2)) + SUF[i];
  };
  /* a bonus or a total in percent, as the player reads it. From 1,000% on it is a factor, since nobody can picture 40,600%.
     kind: 'more' (40600 is x407, all of it multiplied), 'inc' (1200 is +12x: twelve times the base on top, shared with every other increase),
     'total' (40700% of the base is x407). small: how the number under it is written, with its sign and "%"; null when there is no factor to write */
  MD.factor = function (kind, v) {
    if (!(Math.round(Math.abs(v)) >= 1000) || kind === 'more' && v < 0) return null; const f = kind === 'more' ? 1 + v / 100 : Math.abs(v) / 100, t = f < 100 ? String(+f.toFixed(1)) : f < 1000 ? String(Math.round(f)) : MD.fmt(f);
    return kind === 'inc' ? (v < 0 ? '-' : '+') + t + 'x' : (v < 0 ? '-' : '') + 'x' + t;
  };
  MD.fmtTime = function (s) {
    s = Math.max(0, Math.floor(s));
    if (s < 60) return s + 's';
    if (s < 3600) return Math.floor(s / 60) + 'm ' + (s % 60) + 's';
    return Math.floor(s / 3600) + 'h ' + Math.floor(s % 3600 / 60) + 'm';
  };
  MD.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  MD.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  MD.lerp = (a, b, t) => a + (b - a) * t;
  MD.DATA = MD.DATA || {};
})(typeof window !== 'undefined' ? window : globalThis);
