/* How he was buried this time. Content in js/data/funerals.js. Loads in Node, after exhume.js and endgame.js.
   save.fun = { now: id|null, pay, at: runs when it was chosen, turns, past: [last 6 ids], count: {id: times}, best: {id: deepest floor of the hole reached lying that way}, was?: how he lay when the descent still going on began }. Nothing here does anything while `now` is null, and that is what every old save gets.
   MD.Funeral = { open(), now()->way|null, hand()->[3 ways], choose(id|null) before M.bury()/M.exhume(), chosen(), costOf(region), lived() -> how many different ones, record(id) -> {times, floor: 0 when nobody wrote it down}, finish(run) */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA, M = MD.Meta, S = MD.Stats, W = D.funerals, F = MD.Funeral = {};
  const has = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(W, id), isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  F.cfg = { cheap: 0.01, dear: 1000, count: 1.5, half: 0.7, turn: 15, from: 40 };     // cost factors of the two regions, what they count, descents before he may turn over, deepest floor ever before anybody asks
  F.whole = { abilitySlots: 1, flaskCharges: 1, revives: 1, minionCount: 1, boonChoices: 1, boonRerolls: 1 };      // counted in whole pieces: 0.7 of one would be none, so a blocked region gives these in full
  F.fresh = () => ({ now: null, pay: 1, at: 0, turns: 0, past: [], count: {}, best: {} });
  const num = (v, d) => (typeof v === 'number' && isFinite(v) && v > 0 ? v : d);
  /* save: the cleaned rest, if it is there. Nobody was buried after more descents than he has made */
  F.clean = (raw, save) => { const f = F.fresh(); if (!isObj(raw)) return f; if (has(raw.now)) f.now = raw.now; f.pay = MD.clamp(num(raw.pay, 1), 0.5, f.now ? 1.5 : 1); f.at = Math.min(Math.floor(num(raw.at, 0)), save ? (save.counters && save.counters.runs) || 0 : 1e9); f.turns = Math.floor(num(raw.turns, 0)); if (Array.isArray(raw.past)) f.past = raw.past.filter(has).slice(-6); if (isObj(raw.count)) for (const id of Object.keys(raw.count)) if (has(id) && num(raw.count[id], 0) >= 1) f.count[id] = Math.floor(raw.count[id]); depths(f, raw, save); return f; };
  /* how deep each way got him. Saves from before this was written down know it only for a life spent in one way from the first day */
  function depths(f, raw, save) {
    const top = save ? save.maxFloorEver : 1e9; if (f.now && !f.count[f.now]) f.count[f.now] = 1;
    if (isObj(raw.best)) for (const id of Object.keys(raw.best)) if (has(id) && f.count[id] && num(raw.best[id], 0) >= 1) f.best[id] = Math.floor(Math.min(raw.best[id], top));
    if (f.now && !f.turns && save) deeper(f, f.now, save.maxFloorThisLife); if (save && save.limbo && raw.was !== undefined) f.was = has(raw.was) ? raw.was : null;
  }
  const deeper = (f, id, floor) => { if (id && floor > (f.best[id] || 0)) f.best[id] = floor; };
  const mine = () => (isObj(M.save.fun) ? M.save.fun : (M.save.fun = F.fresh()));
  F.now = () => (isObj(M.save.fun) && has(M.save.fun.now) ? W[M.save.fun.now] : null);
  /* the first burial is plain. From the second on somebody asks */
  F.open = () => M.save.burials >= 1 && M.save.maxFloorEver >= F.cfg.from;

  F.lived = () => Object.keys(mine().count).filter(has).length;
  F.record = id => { const f = mine(); return { times: has(id) && f.count[id] || 0, floor: has(id) && f.best[id] || 0 }; };
  /* finish() in js/meta.js, for every descent that counts. The floor belongs to the way he lay in when he set out, only the hole counts, and what he reached before turning over stays with the way before */
  F.finish = function (run) { const f = mine(), id = f.was === undefined ? f.now : f.was; delete f.was; if (!run.place) deeper(f, id, run.floor || 1); };

  /* one of each kind, the same three however often the page is opened, and none of the last six chosen */
  const mix = (a, b) => { let h = Math.imul(a + 0x9e3779b9 | 0, 0x85ebca6b) ^ Math.imul(b + 1, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2545f491); return (h ^ h >>> 13) >>> 0; };
  F.hand = function () {
    const s = M.save, past = mine().past, life = (s.burials || 0) * 31 + (s.exh ? s.exh.level : 0) * 7 + mine().turns * 101 + Math.floor(s.created / 1000) % 9973, out = [];
    ['trade', 'kind', 'hard'].forEach((k, i) => { const all = Object.values(W).filter(w => w.kind === k && !past.includes(w.id)), two = all.filter(w => !out.some(o => o.root && o.root === w.root)), l = two.length ? two : all; out.push(l[mix(life, i) % l.length]); }); return out;
  };
  let pick = null; F.choose = id => { pick = has(id) && F.open() && F.hand().some(w => w.id === id) ? id : null; return pick; }; F.chosen = () => pick;
  const walked = () => (M.save.counters && M.save.counters.runs) || 0;      // descents that were really made: walking off at once does not count
  const note = (f, id) => { delete f.was; f.now = id; f.at = walked(); if (id) { f.past = f.past.concat(id).slice(-6); f.count[id] = (f.count[id] || 0) + 1; } };
  /* a long life may turn over: another way, without being buried. What has been paid for the hardest part is not paid again, so it never raises the sigils */
  F.wait = () => Math.max(0, mine().at + F.cfg.turn - walked());
  F.canTurn = () => F.open() && M.save.burials > 1 && M.save.maxFloorThisLife > 1 && !F.wait();
  F.turn = function (id) { if (!F.canTurn() || id && !F.hand().some(w => w.id === id)) return false; const f = mine(); f.pay = Math.min(f.pay, id ? W[id].pay : 1); f.turns++; const was = f.now; note(f, id || null); if (M.live()) f.was = was; M.invalidate(); M.checkDeeds(); MD.bus.emit('change', { what: 'funeral' }); M.persist(true); return true; };
  function lie() {
    const f = mine(), id = pick; pick = null; f.turns = 0; f.pay = id ? W[id].pay : 1; note(f, id); if (!id) return;
    const w = W[id], s = M.save; if (!w.goods) return;
    const rng = MD.rng((s.burials * 6151 + Math.floor(s.totals.sigils)) >>> 0), ilvl = Math.max(MD.cfg.buryFloor, Math.floor(s.maxFloorEver / 2)); let it = null;
    for (let i = 0; i < 50 && (!it || it.unique || it.set); i++) it = MD.Items.generate(rng, ilvl, { rarity: 3, slot: w.goods, weapon: w.goods === 'weapon' ? (D.vocations[s.voc] || {}).weapon || 'spade' : undefined });
    if (it) { s.items.push(it); s.equip[w.goods] = it.uid; }
  }
  const sig = M.sigilsOnBury; M.sigilsOnBury = () => { return Math.round(sig() * (isObj(M.save.fun) ? M.save.fun.pay || 1 : 1)); };
  for (const how of ['bury', 'exhume']) { const real = M[how]; M[how] = function () { if (M.snapshot && (how === 'bury' ? M.canBury() : MD.Exhume.can()).ok) M.snapshot(how); const id = pick, n = real.call(M); if (!n) return n; pick = id; lie(); M.invalidate(); M.checkDeeds(); MD.bus.emit('change', { what: 'funeral' }); M.persist(true); return n; }; }

  MD.bus.on('change', d => { if (d.what === 'wipe' || d.what === 'import') pick = null; });      // somebody else's funeral

  /* ---------- what it adds ---------- */
  const sources = M.sources; let seen = null;
  M.sources = function () {
    const l = sources.call(M); if (l === seen) return l; seen = l; const w = F.now(); if (!w) return l;
    const nodes = D.tree.nodes; for (const s of l) if (s.group === 'Skill tree') { const n = nodes[s.id], k = !n || n.type === 'endless' || n.type === 'root' ? 1 : n.region === w.root ? F.cfg.count : n.region === w.stone ? F.cfg.half : 1; if (k !== 1) s.mods = s.mods.map(m => (MD.STATS[m[0]].unit === 'flag' || k < 1 && F.whole[m[0]] ? m : S.scale([m], k)[0])); }
    l.push({ label: w.name, group: 'Burial', mods: w.mods.concat((w.without || []).map(k => [k, 'more', -100])), id: w.id }); return l;
  };
  F.costOf = region => { const w = F.now(); return !w ? 1 : w.root === region ? F.cfg.cheap : w.stone === region ? F.cfg.dear : 1; };
  M.invalidate();
})(typeof window !== 'undefined' ? window : globalThis);
