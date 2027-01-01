/* Marrowdeep sums: where his damage came from on the last descent. js/sim.js counts, this keeps the shares and gives them names.
   run.dealt = { blows, helpers, thorns, bleed, burn, poison, other, and one entry for each ability, boon or keystone that struck by itself }, in life and shield that really came off.
   save.dealt = { the same keys: percent }, the last descent only. A burial or an exhumation empties it: what comes back up has another kit.
   MD.Sums.rank(node, was, next): what one more rank of a tree node would do for damage and toughness.
   MD.Sums.finish(run, save) at the end of a descent, .clean(raw) on load, .rows(save) for the Hero page, .line(save, id) for an ability. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA, U = MD.Sums = {}, KEEP = 14, TOP = 4, PART = 5;      // KEEP: entries in the save. PART: percent a source needs to count as one of the two that make this worth showing
  const OWN = U.OWN = { blows: ['Blows', 'slash'], helpers: ['Helpers', 'skulls'], thorns: ['Thorns', 'thorn'], bleed: ['Bleeding', 'blood'], burn: ['Burning', 'flame'], poison: ['Poison', 'vial'] };
  const has = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);

  /* The measure is M.estimate, the one behind the words on a find, so this says what that can see and nothing about the rest. Null: no line at all.
     Silent for an ability still to be learned, whose worth depends on the slot it gets, and for keystones whose rule is not in the estimate, or only as a guess (Berserk, Thunderhead, Spellblade) */
  const SEEN = U.SEEN = { ks_perfectEdge: 1, ks_colossus: 1, ks_unmoving: 1, ks_loneWolf: 1, ks_legion: 1 };
  U.rank = function (n, was, next) {
    const M = MD.Meta; if (!M || !M.estimate || n.unlock || n.mods.some(m => m[0].startsWith('ks_') && !SEEN[m[0]])) return null;
    const a = M.estimate(was), b = M.estimate(next), pc = (y, x) => { const v = x > 0 ? (y / x - 1) * 100 : 0; return Math.abs(v) >= 0.05 && isFinite(v) ? v : 0; }, damage = pc(b.dps, a.dps), toughness = pc(b.life, a.life);
    return damage || toughness ? { damage, toughness } : null;
  };

  U.shares = function (dealt) {
    let all = 0; for (const k in dealt) all += dealt[k]; if (!(all > 0) || !isFinite(all)) return null;
    const out = {}; for (const k of Object.keys(dealt).sort((a, b) => dealt[b] - dealt[a]).slice(0, KEEP)) if (dealt[k] > 0) out[k] = Math.max(0.1, Math.round(dealt[k] / all * 1000) / 10);
    return out;
  };
  /* a descent that never came to blows leaves the last one standing */
  U.finish = function (run, save) { const s = run.dealt && U.shares(run.dealt); if (s) save.dealt = s; };
  U.clean = function (raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const out = {}; let n = 0; for (const k of Object.keys(raw)) if (n < KEEP && k !== '__proto__' && k.length < 40 && typeof raw[k] === 'number' && raw[k] > 0 && raw[k] <= 100) { out[k] = raw[k]; n++; }
    return n ? out : null;
  };
  /* what a key is called, and its picture. Null for what nobody knows any more: that goes to the rest */
  U.named = function (k) {
    if (has(OWN, k)) return { name: OWN[k][0], icon: OWN[k][1] };
    if (has(D.abilities, k)) return { name: D.abilities[k].name, icon: D.abilities[k].icon };
    if (has(D.boons, k)) return { name: D.boons[k].name, icon: D.boons[k].icon };
    if (has(MD.STATS, 'ks_' + k)) { const n = Object.values(D.tree && D.tree.nodes || {}).find(o => (o.mods || []).some(m => m[0] === 'ks_' + k)); return { name: MD.STATS['ks_' + k].name, icon: n ? n.icon : 'burst' }; }
    if (has(MD.STATS, 'hd_' + k)) return { name: MD.STATS['hd_' + k].name, icon: MD.Items.uniques[k].icon };      // what a named thing deals by itself
    return null;
  };
  /* nothing to compare before two sources do a real part of the work */
  U.worth = save => !!save.dealt && Object.keys(save.dealt).filter(k => save.dealt[k] >= PART && U.named(k)).length > 1;
  /* [{ key, name, icon, pct }], the four largest, then everything else as one. Whole percents that come to a hundred */
  U.rows = function (save) {
    if (!U.worth(save)) return [];
    const l = Object.keys(save.dealt).map(k => Object.assign({ key: k, v: save.dealt[k] }, U.named(k))).filter(o => o.name).sort((a, b) => b.v - a.v), top = l.slice(0, TOP).filter(o => o.v >= 1);
    for (const o of top) { o.pct = Math.round(o.v); delete o.v; } let rest = 100 - top.reduce((n, o) => n + o.pct, 0); if (rest < 0) { top[0].pct += rest; rest = 0; }
    return rest ? top.concat({ key: 'rest', name: 'The rest', icon: '', pct: rest }) : top;
  };
  /* for an ability he brings. Silent about one that dealt nothing: most of those are not there to */
  U.line = (save, id) => (!U.worth(save) || !has(save.dealt, id) ? '' : (save.dealt[id] < 1 ? 'Under 1%' : Math.round(save.dealt[id]) + '%') + ' of damage last run');

  /* ---------- what an ability is worth to him as he is ----------
     M.estimate with the ability put in and taken out. estimate() itself guesses at abilities (it is there to compare gear), so what they deal is counted here
     by the rules of js/sim.js: added elements on a weapon strike, the bleed, burn or poison it leaves, the mana that runs out, and whom it is kept for.
     No figure where most of the worth is something else than damage, or where the sum does not know it. tools/worth-test.js holds every figure against staged fights. */
  const LONG = 20;      // seconds a fight is taken to last, for the mana he starts it with
  /* whom a figure is about: 'one', 'two' (left alone with a single enemy), 'boss', or '' for no figure at all */
  U.against = a => (!a || !a.power || ['buff', 'debuff', 'heal', 'summon'].includes(a.kind) || a.buff || a.when === 'hurt' || a.again || a.pit || a.rush || a.ailment && a.ailment.id === 'shock' ? '' : a.when === 'boss' ? 'boss' : a.when === 'pack' ? 'two' : 'one');
  const period = (s, a) => Math.max(0.35 / Math.sqrt(s.cooldownRate), (a.cd || 1) / s.cooldownRate, a.count ? (a.dur || 12) * s.buffDuration : 0);
  /* damage a second of one ability against n enemies, before what lifts everything he does */
  function pull(s, a, level, n) {
    if (!a.power || a.kind === 'heal' || a.when === 'hurt' || a.when === 'pack' && n < 2) return 0;
    const blade = a.base === 'weapon', wd = MD.Stats.blade(s), own = s[a.dtype + 'Damage'] || 1, every = period(s, a), last = s.statusDuration;
    const raw = blade ? wd + s.flatFire + s.flatFrost + s.flatStorm + s.flatShadow : s.spellPower, phys = a.dtype === 'phys' ? (blade ? wd : raw) * own : 0;      // a blade in another element is all of that element: no blood
    const lands = blade ? wd * own + s.flatFire * s.fireDamage + s.flatFrost * s.frostDamage + s.flatStorm * s.stormDamage + s.flatShadow * s.shadowDamage : raw * own;
    const crit = s.ks_perfectEdge ? 1 + s.critChance * 0.015 : 1 + s.critChance / 100 * (s.critMulti / 100 - 1), scale = a.power * (a.hits || 1) * (1 + level * MD.cfg.abilityPerLevel / 100) * (blade ? Math.max(s.attackDamage * (s.ks_spellblade ? 1 + s._incSpell / 200 : 1), s.spellDamage) : s.spellDamage) * crit * (s.ks_berserk ? MD.Stats.rage(s) : 1);
    let v = lands; if (a.kind === 'dot' && a.dur) v *= last;
    else {
      const x = a.ailment || {}, odds = id => (x.id === id ? x.chance / 100 * (x.mult || 1) : 0) + s[id + 'Chance'] / 100;
      v += phys * 0.6 * s.bleedPower * last * odds('bleed') + raw * 0.4 * s.venomDamage * s.poisonPower * last * odds('poison');
      // there is only one fire on anybody, the fiercest: his blows may have lit it already
      if (x.id === 'burn') { const lit = Math.min(1, s.burnChance / 100 * s.attackSpeed * 4 * last), blow = (wd + s.flatFire + s.flatFrost + s.flatStorm + s.flatShadow) * s.attackDamage * crit; v += Math.max(0, raw * (x.mult || 1) - lit * blow / Math.max(1e-9, scale / (a.hits || 1))) * 0.9 * s.fireDamage * s.burnPower * x.chance / 100 * last / (a.hits || 1) * Math.min(1, every / (4 * last)); }
    }
    if (a.arm && MD.Learned) v *= MD.Learned.times(s, a, MD.Meta.save.maxFloorThisLife);
    return v * scale * (1 + s.spellEcho / 100) / every * (a.kind === 'nova' || a.targets > 1 ? n : 1);
  }
  const FIRST = { summon: 1, buff: 2, debuff: 3 };      // who is served first, as in js/sim.js
  /* what they deal together, a second, without a set of them and with it: [without, with]. A set: [[definition, level], ...].
     Where the mana does not last for the second, both are played through as he would spend it, so that the two can be compared */
  function together(s, was, now, n) {
    const line = kit => kit.filter(([a]) => a.kind !== 'heal' && a.when !== 'hurt' && !(a.when === 'pack' && n < 2)).map(([a, level]) => ({ v: pull(s, a, level, n), every: period(s, a), cost: s.ks_bloodPrice ? 0 : (a.mana || 0) * s.manaCost, at: FIRST[a.kind] || 9, t: 0 })).sort((a, b) => a.at - b.at), a = line(was), b = line(now);
    return b.reduce((need, x) => need + x.cost / x.every, 0) <= s.manaRegen + s.mana / LONG ? [a, b].map(l => l.reduce((v, x) => v + x.v, 0)) : [play(s, a), play(s, b)];
  }
  function play(s, l) {
    let v = 0; const tick = 0.1, turns = 4; for (let k = 0; k < turns; k++) {
      let mana = s.mana; for (const a of l) a.t = a.every * (k + 0.5) / turns;
      for (let t = 0; t < LONG; t += tick) { mana = Math.min(s.mana, mana + s.manaRegen * tick); let free = true; for (const a of l) { a.t -= tick; if (free && a.t <= 0 && mana >= a.cost) { mana -= a.cost; a.t = a.every; v += a.v * a.every; free = false; } } }
    }
    return v / LONG / turns;
  }
  /* { pct: percent more damage with it than without, of: whom that is about, empty: it is not with him and the slots are full, so it is held against
     the slot 'at' with nothing in it, blade: most of the damage is his weapon's }, or null. w: 0 or 1 for one of its two ways, else the one he uses */
  U.ability = function (id, w, at) {
    const M = MD.Meta, def = x => [M.abilityDef(x), M.abilityLevel(x).level], d = w === 1 ? MD.Forms && MD.Forms.of(id, 1) : w === 0 ? MD.Forms && MD.Forms.of(id, 0) || D.abilities[id] : M.abilityDef(id), of = U.against(d); if (!of) return null;
    const s = M.stats(), kit = M.kit(), n = of === 'two' ? 2 : 1, gift = M.giftAbility(), empty = !kit.includes(id) && kit.filter(x => x !== gift).length >= M.slots(), out = empty ? M.save.loadout[at || 0] : id, rest = kit.filter(x => x !== out).map(def), me = [d, M.abilityLevel(id).level], all = kit.includes(out) ? kit.map(x => (x === out ? me : def(x))) : rest.concat([me]);
    const dps = v => M.estimate(s, [], v).dps, bare = dps(0), dead = M.estimate(s, []).dead, blows = (bare - dead) * (1 + (n - 1) * s.cleave / 100) / (1 + s.cleave / 250) + dead;      // the estimate counts cleaving for a crowd of its own
    const [a, b] = together(s, rest, all, n).map(v => blows + dps(v) - bare), pct = (b / a - 1) * 100; return isFinite(pct) ? { pct, of, empty, blade: s.minionCount < 1 && blows > b / 2 } : null;
  };
  /* the same in one sentence, '' where there is nothing to say. Kept until he, his kit or their levels change: the page asks for all of them every second */
  let said = new Map(), saidOf = null, saidKit = '';
  U.abilityLine = function (id, w, at) {
    const M = MD.Meta, s = M.stats(), kit = M.kit().map(x => x + M.form(x) + ':' + M.abilityLevel(x).level).join() + '/' + M.slots() + '/' + (M.save.shown || ''); if (s !== saidOf || kit !== saidKit) { said.clear(); saidOf = s; saidKit = kit; }
    const key = [id, w == null ? M.form(id) : w, at, M.abilityLevel(id).level].join(); if (!said.has(key)) said.set(key, words(U.ability(id, w, at))); return said.get(key);
  };
  function words(r) {
    if (!r) return ''; const v = Math.abs(r.pct), sign = r.pct <= -0.05 ? '-' : '+', n = v < 0.05 ? 'less than ' + sign + '0.1' : 'about ' + sign + (v < 9.95 ? +v.toFixed(1) : Math.round(v)), less = r.pct <= -0.05;
    return 'Now: ' + (r.pct >= 1000 ? 'about ' + MD.fmt(Math.round(1 + r.pct / 100)) + ' times the damage' + (r.empty ? ' of an empty slot' : '') : n + '% damage' + (r.empty ? ' compared to an empty slot' : '')) + { one: '.', two: ', against 2 enemies.', boss: ', against a boss.' }[r.of] +
      (less ? ' Not enough mana for all abilities.' : '');
  }
})(typeof window !== 'undefined' ? window : globalThis);
