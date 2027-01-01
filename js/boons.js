/* Marrowdeep boons, collected, put in order and judged. The cards themselves are in js/data/boons.js, the draft is in js/sim.js, the board in js/ui/draft.js, the Boons page in js/ui/boons.js.
   save.recall = [boon ids], the priority list, highest first: the boons that are switched on.
   save.boons = { met: [ids], every boon ever offered to him in the order he met them, fresh: [ids] not yet seen on the Boons page, told: how many of met have been announced after a descent, tidy: true while the list is kept in order of rarity }.
   Both outlive burials and exhumations. Everything in recall is in met.
   What the clock takes when it runs out: the highest boon of the list on offer, or else best(), the one that suits this hero.

   MD.Boons = { clean(raw) -> [ids], blank() -> an empty save.boons, record(raw save, save) -> save.boons, read and tidied,
                meet(ids) -> the new ones among them (change{what:'boons'}), met() -> ids, fresh() -> ids, seen(ids), untold() -> ids, tell() -> untold(), and from now on they are told, count() -> { have, of },
                list() -> ids, knows(id), remember(id, offered), on(ids), off(ids), forget(id), move(id, dir), top(id), raise(ids) -> several to the top in the order they had, how many, sorted() -> is it in order of rarity?, sort(), canUndo(), undo(), clear(),   (whatever changes the list tells change{what:'recall'} and saves)
                dearest(offered) -> id | null, best(offered, ctx) -> index, will(offered, ctx) -> { i, mine },
                ctx(run) -> { S, kit, life }, score(id, ctx), against(id, ctx) -> '' | why not,
                fits(boon, run, S, out) -> may it be dealt (js/sim.js asks before every card), can(what, run, S) -> has he anything for a rule to work on, leans(id, run) -> the two cards a companion card leans on,
                full(boon, S) -> does nothing on it do anything for him any more, limit(mod, S) -> '' | the words for a line that is full, or nearly,
                knack() -> is Force of habit in force?, habit() -> is it, and is it switched on?, swift() -> the same for the best fit when nothing of the list is offered, again() -> shall such a board be rerolled? Only the switch and a list, js/sim.js knows the rest }
   Loads in Node, after js/items.js and before js/sim.js. Without MD.Meta nothing is remembered. */
(function (root) {
  'use strict';
  const MD = root.MD, B = MD.Boons = {};
  const data = () => MD.DATA.boons || {}, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), saved = () => (MD.Meta && MD.Meta.save) || null;

  /* ================= the collection ================= */
  B.clean = raw => (Array.isArray(raw) ? [...new Set(raw)] : []).filter(id => typeof id === 'string' && own(data(), id));
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  B.blank = () => ({ met: [], fresh: [], told: 0 });
  /* A save from before the collection starts with what it can prove: everything on the list, and a boon that struck by itself in the last descent (save.dealt), unless an ability or a keystone goes by the same name.
     Nothing of that is news, and where the menu has grown already the page is simply there */
  B.record = function (raw, s) {
    const o = isObj(raw) && isObj(raw.boons) ? raw.boons : null, list = B.clean(s.recall), old = o ? B.clean(o.met) : [], more = list.filter(id => !old.includes(id)), dealt = !o && isObj(raw) && isObj(raw.dealt) ? raw.dealt : {};
    if (!o) for (const id of B.clean(Object.keys(dealt))) if (dealt[id] > 0 && !own(MD.DATA.abilities || {}, id) && !own(MD.STATS, 'ks_' + id) && !more.includes(id)) more.push(id);
    const met = more.concat(old), n = o && typeof o.told === 'number' && o.told > 0 ? Math.floor(o.told) : 0, tips = s.seenTips || {};
    if (!o && (met.length || s.counters && s.counters.boonsTaken > 0) && Object.keys(tips).some(k => k.startsWith('tab-'))) tips['tab-boons'] = 1;
    const tidy = !!(o && o.tidy) && ordered(list);
    return { met, ...(tidy ? { tidy } : {}), fresh: o ? B.clean(o.fresh).filter(id => old.includes(id)) : [], told: more.length + (o && Array.isArray(o.met) ? B.clean(o.met.slice(0, n)).length : 0) };
  };
  const rec = () => { const s = saved(); if (!s) return B.blank(); if (!isObj(s.boons) || !Array.isArray(s.boons.met)) s.boons = B.record(null, s); return s.boons; }, keep = () => { if (MD.Meta && MD.Meta.persist) MD.Meta.persist(); };
  B.meet = function (ids) {
    if (!saved()) return []; const r = rec(), l = B.clean(ids).filter(id => !r.met.includes(id)); if (!l.length) return l;
    r.met.push(...l); r.fresh.push(...l); MD.bus.emit('change', { what: 'boons' }); keep(); return l;
  };
  B.met = () => rec().met.slice(); B.fresh = () => rec().fresh.slice(); B.untold = () => rec().met.slice(rec().told); B.count = () => ({ have: rec().met.length, of: Object.keys(data()).length });
  B.seen = function (ids) { const r = rec(), l = r.fresh.filter(id => !(ids || []).includes(id)); if (l.length === r.fresh.length) return false; r.fresh = l; MD.bus.emit('change', { what: 'boons' }); keep(); return true; };
  B.tell = function () { const l = B.untold(); if (l.length) { rec().told = rec().met.length; keep(); } return l; };

  /* ================= the priority list ================= */
  const live = () => { const s = saved(); if (!s) return []; if (!Array.isArray(s.recall)) s.recall = []; return s.recall; };
  B.list = () => live().slice();
  B.knows = id => live().includes(id);
  function told() { MD.bus.emit('change', { what: 'recall' }); if (MD.Meta && MD.Meta.persist) MD.Meta.persist(); }
  const rarity = id => (data()[id] || { rarity: 0 }).rarity, ordered = l => l.every((id, i) => !i || rarity(l[i - 1]) >= rarity(id));
  /* a new one goes to the end. A list he has sorted, and not moved anything in since, stays in order */
  const tidy = on => { const r = rec(); if (on) r.tidy = true; else delete r.tidy; };
  function put(l, id) { let i = l.length; if (rec().tidy && ordered(l)) while (i && rarity(l[i - 1]) < rarity(id)) i--; l.splice(i, 0, id); }
  /* taken over another one that is on the list too: then it goes directly before that one. Otherwise a new one is put in like any other, and a known one stays where it is */
  B.remember = function (id, offered) {
    if (!saved() || !own(data(), id)) return false; const l = live(), at = l.indexOf(id), rival = l.findIndex(o => o !== id && (offered || []).includes(o));
    if (at >= 0 && (rival < 0 || at < rival)) return true;
    if (at >= 0) l.splice(at, 1);
    if (rival >= 0) { l.splice(rival, 0, id); if (!ordered(l)) tidy(false); } else put(l, id);
    B.meet([id]); told(); return true;
  };
  const many = ids => (Array.isArray(ids) ? ids : [ids]);
  B.on = function (ids) { const l = live(), met = rec().met, add = B.clean(many(ids)).filter(id => met.includes(id) && !l.includes(id)); if (!add.length) return 0; for (const id of add) put(l, id); told(); return add.length; };
  B.off = function (ids) { const l = live(), out = many(ids), rest = l.filter(id => !out.includes(id)), n = l.length - rest.length; if (!n) return 0; const was = n > 1 ? l.slice() : null, kept = !!rec().tidy; l.splice(0, l.length, ...rest); if (was) before = { of: saved(), was, now: l.join(), tidy: kept, off: true }; told(); return n; };
  B.forget = id => B.off(id) > 0;
  B.top = function (id) { const l = live(), i = l.indexOf(id); if (i < 1) return false; l.splice(i, 1); l.unshift(id); tidy(false); told(); return true; };
  B.raise = function (ids) { const l = live(), up = l.filter(id => many(ids).includes(id)), now = up.concat(l.filter(id => !up.includes(id))); if (!up.length || now.join() === l.join()) return 0; before = { of: saved(), was: l.slice(), now: now.join(), tidy: !!rec().tidy }; l.splice(0, l.length, ...now); tidy(false); told(); return up.length; };
  /* the whole list by rarity, the best first, equals as they were. That, moving several to the top and turning off several at once can be taken back once, for as long as nothing else has touched the list */
  let before = null;
  B.sorted = () => ordered(live()) && (!!rec().tidy || live().length < 2);
  B.sort = function () { const l = live(); if (B.sorted()) return false; const was = l.slice(); l.sort((a, b) => rarity(b) - rarity(a)); before = was.join() === l.join() ? null : { of: saved(), was, now: l.join(), tidy: false }; tidy(true); told(); return true; };
  B.canUndo = () => !!before && before.of === saved() && before.now === live().join();
  B.undo = function () { if (!B.canUndo()) return false; const l = live(); l.splice(0, l.length, ...before.was); tidy(before.tidy); before = null; told(); return true; };
  B.move = function (id, dir) { const l = live(), i = l.indexOf(id), j = i + (dir < 0 ? -1 : 1); if (i < 0 || j < 0 || j >= l.length) return false; l.splice(i, 1); l.splice(j, 0, id); tidy(false); told(); return true; };
  B.clear = function () { const l = live(); if (!l.length) return false; l.length = 0; told(); return true; };
  B.dearest = offered => live().find(id => (offered || []).includes(id)) || null;

  B.knack = () => { const M = MD.Meta; return !!(M && M.stats && M.stats().boonRecall > 0); };
  B.habit = () => !!(MD.Meta && MD.Meta.prefs && MD.Meta.prefs.autoDraft) && B.knack();
  B.swift = () => !!(MD.Meta && MD.Meta.prefs && MD.Meta.prefs.autoBest) && B.knack();
  /* rerolled by itself, as long as something on his list could still come: not once he has all of it */
  const may1 = (id, run) => { const b = data()[id]; return !!b && (run.boons[id] || 0) < (b.max || 1) && (!b.needs || run.S[b.needs] > 0) && B.fits(b, run, run.S) && !B.full(b, run.lasting ? run.lasting() : run.S); };
  B.again = run => !!(MD.Meta && MD.Meta.prefs && MD.Meta.prefs.autoReroll) && live().some(id => may1(id, run));

  /* ================= what suits him ================= */
  const BASE = () => MD.Stats.compute([]);
  /* everything best() wants to know about whoever is choosing */
  B.ctx = function (run) {
    const h = run && run.hero, M = MD.Meta, kit = h && h.abilities ? h.abilities.map(a => a._d || (MD.DATA.abilities || {})[a.id]) : [];
    return { S: run && run.S || (M && M.stats ? M.stats() : BASE()), kit: kit.filter(Boolean), life: h && h.maxHp > 0 ? h.hp / h.maxHp : 1 };
  };
  const asCtx = c => (c && c.S && !c.hero ? { S: c.S, kit: (c.kit || []).map(a => (typeof a === 'string' ? (MD.DATA.abilities || {})[a] : a)).filter(Boolean), life: c.life == null ? 1 : c.life } : B.ctx(c));

  /* Damage per second, roughly, piece by piece, so that a card is worth what it does for the way this hero fights: fire to somebody who burns things,
     drill to somebody with dead at his side. The pieces follow js/sim.js (attack, ailment, minions). Only ever compared with itself. */
  const AIL = { bleed: 0.6, burn: 0.7, poison: 0.4 }, pct = v => Math.min(1, Math.max(0, v) / 100);
  function damage(S, kit) {
    const raised = MD.Stats.raised(S, kit);
    const wd = MD.Stats.blade(S), phys = wd * S.physDamage, crit = S.ks_perfectEdge ? 1 + S.critChance * 0.015 : 1 + pct(S.critChance) * (S.critMulti / 100 - 1);
    const all = phys + S.flatFire * S.fireDamage + S.flatFrost * S.frostDamage + S.flatStorm * S.stormDamage + S.flatShadow * S.shadowDamage, m = S.attackDamage * crit * (S.ks_legion ? 0.6 : 1), rate = S.attackSpeed * (1 + S.doubleStrike / 100);
    const ail = (id, hit, bodily) => (id === 'bleed' ? bodily * S.bleedPower : id === 'burn' ? hit * S.fireDamage * S.burnPower : id === 'poison' ? hit * S.venomDamage * S.poisonPower : 0) * (AIL[id] || 0);
    let dps = all * m * rate + rate * m * (pct(S.bleedChance) * ail('bleed', all, phys) + pct(S.poisonChance) * ail('poison', all, phys)) + m * Math.min(0.5, rate * pct(S.burnChance)) * ail('burn', all, phys);      // one burn at a time, the others pile up
    for (const a of kit) {
      if (!(a.power > 0) || a.kind === 'heal') continue; const spell = a.base === 'spell', type = S[a.dtype + 'Damage'] || 1;
      const hit = (spell ? S.spellPower * S.spellDamage : wd * Math.max(S.attackDamage, S.spellDamage)) * a.power * (a.hits || 1) * crit;
      dps += (hit * type + (a.ailment ? pct(a.ailment.chance) * (a.ailment.mult || 1) * ail(a.ailment.id, hit * type, hit * type) : 0)) * (a.targets > 1 ? 1.4 : 1) * (1 + pct(S.spellEcho)) * S.cooldownRate / Math.max(1, a.cd || 6);
    }
    return dps * S.allDamage * (S.ks_loneWolf ? 1 + MD.Stats.wolf(S) * MD.Stats.dead(S, raised) : 1) + MD.Stats.deadDps(S, raised);
  }
  const COUNTED = new Set(('weaponDamage physDamage attackDamage attackSpeed doubleStrike allDamage critChance critMulti spellPower spellDamage spellEcho cooldownRate fireDamage frostDamage stormDamage venomDamage shadowDamage ' +
    'flatFire flatFrost flatStorm flatShadow minionCount minionDamage minionSpeed bleedChance bleedPower burnChance burnPower poisonChance poisonPower ks_perfectEdge ks_colossus ks_loneWolf ks_legion ks_spellblade').split(' '));
  function after(S, mods) {                                // the finished stats with one more card. Good enough to compare, js/sim.js does it properly
    const o = Object.assign({}, S);
    for (const [k, kind, v] of mods) { const d = MD.STATS[k]; if (!d) continue; const x = kind === 'add' ? S[k] + v : kind === 'inc' ? o[k] + v / 100 * (d.unit === 'mult' ? 1 : S[k]) : o[k] * (1 + v / 100); o[k] = MD.clamp(x, d.min, d.max); if (k === 'critChance' && S.hd_ringofnine && x > d.max) o.critMulti += 2 * (x - d.max); if (k === 'spellDamage' && kind === 'inc') o._incSpell = (o._incSpell || 0) + v; }
    if (o.ks_spellblade && !S.ks_spellblade) o.attackDamage *= 1 + (o._incSpell || 0) / 200;
    return o;
  }
  /* effects that would do nothing for him, whatever scoreMods thinks of the number */
  const IDLE = { minionGuard: (S, dead) => !dead || S.ks_loneWolf, chillPower: (S, d, kit) => !(S.chillChance > 0 || kit.some(a => a.ailment && a.ailment.id === 'chill')), shockPower: (S, d, kit) => !(S.shockChance > 0 || kit.some(a => a.ailment && a.ailment.id === 'shock')),
    mana: (S, d, kit) => !kit.length, manaRegen: (S, d, kit) => !kit.length, manaCost: (S, d, kit) => !kit.length };
  const HEALS = new Set(['maxHp', 'lifesteal', 'regenPct', 'hpRegen', 'healPower', 'killHealPct', 'lifeOnHit', 'lifeOnKill', 'flaskCharges', 'revives', 'ward', 'armour', 'damageTaken']);
  const deadBy = c => (c.S.minionCount >= 1 && !c.S.ks_loneWolf) || !c.S.ks_loneWolf && c.kit.some(a => a.kind === 'summon');

  /* ================= what may be dealt ================= */
  const kitOf = run => (run && run.hero && run.hero.abilities || []).map(a => a._d || (MD.DATA.abilities || {})[a.id]).filter(Boolean);
  const leaves = (kit, id, type) => kit.some(a => a.ailment && a.ailment.id === id || a.kind === 'dot' && a.dtype === type);
  const CAN = {
    kit: (S, kit) => kit.length > 0, mana: (S, kit) => kit.length > 0 && !S.ks_bloodPrice, dodge: S => S.dodge >= 10 && !S.ks_unmoving, crit: S => S.critChance >= 25 && !S.ks_perfectEdge,
    heal: S => S.lifesteal > 0 || S.regenPct > 0 || S.killHealPct > 0 || S.lifeOnHit > 0 || S.lifeOnKill > 0, dead: (S, kit) => deadBy({ S, kit }),
    chill: (S, kit) => S.chillChance > 0 || leaves(kit, 'chill'), shock: (S, kit) => S.shockChance > 0 || leaves(kit, 'shock'), burn: (S, kit) => S.burnChance > 0 || leaves(kit, 'burn', 'fire'), poison: (S, kit) => S.poisonChance > 0 || leaves(kit, 'poison', 'venom'), slow: (S, kit) => CAN.burn(S, kit) || CAN.poison(S, kit)
  };
  B.can = (what, run, S) => !what || !CAN[what] || !!CAN[what](S, kitOf(run));
  /* a price nobody feels is a present: he must have what it takes, and not so much more than the game counts that it would not show */
  const felt = (m, S) => { const d = MD.STATS[m[0]]; return d.low || S[m[0]] > 0 && S[m[0]] < d.max && (m[1] !== 'add' || S[m[0]] >= -m[2]); };
  const rules = b => (b.mods || []).filter(m => m[0].slice(0, 3) === 'ks_').map(m => m[0]), clash = (k, S) => ((MD.DATA.tree && MD.DATA.tree.clash) || []).find(q => q.includes(k) && S[q[q[0] === k ? 1 : 0]] > 0);
  const kindred = (tag, run) => { const l = []; for (const id in run.boons) { const b = data()[id]; if (b && b.tag === tag) for (let i = run.boons[id]; i > 0; i--) l.push(id); } return l; };
  B.leans = (id, run) => { const b = data()[id]; return b && b.needsKind ? kindred(b.tag, run).filter(o => o !== id).slice(-b.needsKind) : []; };
  function may(b, run, S, out) {
    if (b.rarity === 4 && rules(b).some(k => S[k] > 0 || clash(k, S))) return false;      // a rule he has already, or one that another of his shuts out
    if (b.wants && !B.can(b.wants, run, S)) return false;
    if (b.rule === 'sympathy' && S.ks_wildfire > 0) return false;      // the fire goes to everybody as it is
    if (b.needsKind && kindred(b.tag, run).length < b.needsKind) return false;
    return !b.bargain || !(out || []).some(id => data()[id] && data()[id].bargain) && b.mods.slice(b.pays).every(m => felt(m, S));
  }
  /* What is full. A card of which every good line is as high as it goes is not dealt (js/sim.js, js/encounters.js, by run.lasting(): a blessing that passes fills nothing). A price is no reason to deal one,
     a rule that is carried out elsewhere always is. limit() has the words of the tree for such a line, and says where one ends that has less than half its room left */
  const RES = ['resFire', 'resFrost', 'resStorm', 'resVenom', 'resShadow'], HIGH = 'Already as high as it goes.';
  B.limit = function (m, S) {
    const k = m[0], v = m[2], d = MD.STATS[k]; if (!d || d.unit === 'flag' || !MD.Stats.isGood(m)) return '';
    if (k === 'critChance' && S.hd_ringofnine && !S.ks_perfectEdge) return '';      // it goes on as critical damage
    if (k === 'executeAt' && S.hd_lastword) return HIGH;      // half their life is more than this can ever come to
    if (v < 0) return S[k] <= d.min + 1e-9 ? 'Already as low as it goes.' : '';
    if (k === 'resAll' && RES.every(r => S[r] + S.resAll >= MD.cfg.resCap) || S.ks_unmoving && (k === 'block' || k === 'dodge') && S.block + S.dodge >= MD.cfg.blockCap) return HIGH;
    const room = d.max - S[k], gives = m[1] === 'add' ? v : v / 100 * (m[1] === 'inc' && d.unit === 'mult' ? 1 : S[k]); return !isFinite(room) ? '' : room <= gives * 0.02 ? HIGH : room < gives / 2 ? 'It stops at ' + MD.Stats.show(k, d.max) + '.' : '';
  };
  const done = (m, S) => (MD.STATS[m[0]] && MD.STATS[m[0]].unit === 'flag' ? S[m[0]] > 0 : /^Already/.test(B.limit(m, S)));
  B.full = (b, S) => { if (b.rule || b.says) return false; const good = (b.mods || []).filter(MD.Stats.isGood); return good.length > 0 && good.every(m => done(m, S)); };
  /* How often: a bargain in about one hand out of four, and so the cards that want company once he may have them, whatever has become of the odds of rare cards by then. When there is no mythic left for him its share goes to the relics.
     The sim reads b.w after it has asked about every card in the pack, so what is found out on the way there is in time. No dice */
  const ODDS = [100, 48, 20, 7, 1.8] /* js/sim.js, BOON_WEIGHT */, IN_FOUR = 25, deal = { out: null, n: -1, rest: 0, bargain: 0, company: 0, relic: 0, mythic: 0, slots: 3, luck: 1 };
  const odds = r => ODDS[r] * (r ? Math.pow(deal.luck, 0.6 + r * 0.2) : 1), groupOf = b => (b.bargain ? 'bargain' : b.needsKind ? 'company' : b.rarity === 3 ? 'relic' : b.rarity === 4 ? 'mythic' : '');
  function weight(kind) {
    if (deal.n < 0 || !deal[kind]) return 1; const spare = deal.mythic ? 0 : odds(4) * Object.values(data()).filter(b => b.rarity === 4).length;
    if (kind === 'relic') return 1 + spare / (deal.relic * odds(3));
    const share = 1 - Math.pow(1 - IN_FOUR / 100, 1 / deal.slots); return share * (deal.rest + spare) / (1 - share) / (deal[kind] * odds(2));
  }
  for (const b of Object.values(data())) { const k = groupOf(b); if (k && k !== 'mythic') Object.defineProperty(b, 'w', { get: () => weight(k), configurable: true }); }
  B.fits = function (b, run, S, out) {
    if (out && (deal.out !== out || deal.n !== out.length)) Object.assign(deal, { out, n: out.length, rest: 0, bargain: 0, company: 0, relic: 0, mythic: 0, slots: Math.max(1, Math.floor(S.boonChoices)), luck: S.boonRarity });
    const ok = may(b, run, S, out); if (ok && out) { const k = groupOf(b); if (k) deal[k]++; if (k !== 'bargain' && k !== 'company') deal.rest += odds(b.rarity); }
    return ok;
  };

  /* what a bargain costs him, when it is the very thing he lives by */
  function dear(b, c) {
    const S = c.S, price = b.mods.slice(b.pays), now = damage(S, c.kit), blows = price.filter(m => COUNTED.has(m[0]));
    if (blows.length && damage(after(S, blows), c.kit) < now * 0.899 && damage(after(S, b.mods), c.kit) < now * 1.1) return 'You rely on ' + MD.STATS[blows[0][0]].name.toLowerCase() + '.';      // unless the gift falls on the same thing and makes up for it
    for (const m of price) if (!COUNTED.has(m[0])) {
      const k = m[0], n = MD.STATS[k].name.toLowerCase();
      if (k === 'maxHp' ? c.life < 0.5 || S.ks_colossus : k === 'goldGain' ? S.ks_miser : k === 'dodge' ? S.dodge >= 40 || S.ks_ghostStep : k === 'block' ? S.block >= 40 || S.ks_unmoving : k === 'flaskCharges' ? S.flaskCharges < 2 || c.life < 0.5 : k === 'manaRegen' ? c.kit.reduce((s, a) => s + (a.mana || 0) * S.manaCost * S.cooldownRate / Math.max(1, a.cd || 6), 0) > S.manaRegen * 0.7 : false) return 'You rely on ' + n + '.';
    }
    return '';
  }
  /* what a card with a rule is worth to him, in the points of score(): its average, as far as he fights that way */
  function ruled(b, c) {
    if (!(b.worth > 1)) return b.rule ? 2 : 0; const all = Math.max(1e-9, damage(c.S, c.kit)), hand = () => MD.clamp(damage(Object.assign({}, c.S, { minionCount: 0 }), []) / all, 0, 1), spells = () => MD.clamp(1 - damage(c.S, []) / all, 0, 1);
    const part = b.rule === 'seventh' || b.rule === 'afteryou' ? hand() : b.rule === 'badwiring' || b.rule === 'backrow' ? spells() : 1;
    return 100 * Math.log(b.worth) * part;
  }

  /* a rule that works against one in force, or that takes away what he lives on. '' when there is nothing to be said against it */
  B.against = function (id, ctx) {
    const b = data()[id], c = asCtx(ctx), pairs = MD.DATA.tree && MD.DATA.tree.clash || []; if (!b) return 'No such boon.';
    for (const m of b.mods || []) {
      const k = m[0]; if (k.slice(0, 3) !== 'ks_') continue;
      const p = pairs.find(q => q.includes(k) && c.S[q[q[0] === k ? 1 : 0]] > 0); if (p) return MD.STATS[k].name + ' works against ' + MD.STATS[p[p[0] === k ? 1 : 0]].name.toLowerCase() + '.';
      if (k === 'ks_loneWolf' && deadBy(c)) return 'You have minions.';
      if (k === 'ks_legion' && !deadBy(c)) return 'You have no minions.';
    }
    return b.bargain ? dear(b, c) : '';
  };
  /* In the points of MD.Items.scoreMods: 10 is about a tenth more of him. Rarity only tips the scales */
  B.score = function (id, ctx) {
    const b = data()[id], c = asCtx(ctx), S = c.S; if (!b) return -Infinity; const mods = b.mods || [], dead = deadBy(c);
    let s = b.rarity * 2 + 100 * Math.log(Math.max(1e-3, damage(after(S, mods), c.kit) / Math.max(1e-9, damage(S, c.kit))));
    s += MD.Items.scoreMods(mods.filter(m => !COUNTED.has(m[0]) && !done(m, S) && !(IDLE[m[0]] && IDLE[m[0]](S, dead, c.kit))), S);
    s += ruled(b, c);
    if (c.life < 0.5) s += Math.min(2, mods.filter(m => HEALS.has(m[0]) && MD.Stats.isGood(m)).length) * 8 * (1.5 - c.life);
    return isFinite(s) ? s : 0;
  };
  B.best = function (offered, ctx) {
    const c = asCtx(ctx); let bi = 0, bs = -Infinity;
    (offered || []).forEach((id, i) => { const s = B.score(id, c) - (B.against(id, c) ? 1e6 : 0); if (s > bs) { bs = s; bi = i; } });
    return bi;
  };
  /* what the clock takes. A remembered boon is the player's own word: no objection */
  B.will = function (offered, ctx) { const id = B.dearest(offered); return id ? { i: offered.indexOf(id), mine: true } : { i: B.best(offered, ctx), mine: false }; };
})(typeof window !== 'undefined' ? window : globalThis);
