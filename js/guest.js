/* The visitors' book: ten challenges on the mat of the last door, opened one at a time once the knocking has stopped. Words and numbers: js/data/book.js. Pages: js/ui/guest.js. Loads after js/errands.js.

   A visitor's descent is lived on a copy of his save (begin), so that nothing down there can touch the life he is in: no landings, errands, strangers, places or shortcut, and what js/meta.js banks of it is
   half the marrow, the finds and what he has learned. His depth, his records and the twenty descents that pay while he is away are left alone (js/meta.js, finish: everything that asks for run.guest).

   save.guest = { now: the page he goes down under, '' while the book is closed, done: { id: marks made }, best: { id: furthest }, tries: { id: n }, seen: pages he has looked at,
                  by: { id: [[when, how far, vocation], ...] one for each mark } }     cleaned after save.end: nobody has signed anything before the ending. Survives burials and exhumations
   run.guest = { id, rules: [..], n: how far for the marks, and whatever its rules count: oil, oilMax, blows, worn, dark }
   sum.guest = { id, n, count, was: best before, best, got: [marks made by this one], next: the first mark still to be made or 0, opened: id of a page this one opened }
   Bus: 'guest' { id, mark, n } when he walks past a mark, 'change' { what: 'guest' } when the book is opened or closed. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA, B = D.book, M = MD.Meta, X = MD.Exhume, G = MD.Guest = {}, C = B.cfg, L = G.pages = B.pages, BY = {}; for (const p of L) BY[p.id] = p;
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v), own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), whole = (v, top) => (typeof v === 'number' && isFinite(v) && v > 0 ? Math.min(Math.floor(v), top || 1e9) : 0);

  /* ================= the save ================= */
  G.fresh = () => ({ now: '', done: {}, best: {}, tries: {}, seen: 0, by: {} });
  G.clean = function (raw, s) {
    const g = G.fresh(); if (!isObj(raw) || !(isObj(s && s.end) && s.end.won > 0)) return g; const of = k => (isObj(raw[k]) ? raw[k] : {}), done = of('done'), best = of('best'), tries = of('tries'), by = of('by');
    for (const p of L) {      // a page nobody can have opened yet is empty, whatever the file says
      const n = whole(own(done, p.id) && done[p.id], 3), b = whole(own(best, p.id) && best[p.id]), t = whole(own(tries, p.id) && tries[p.id]), l = own(by, p.id) && Array.isArray(by[p.id]) ? by[p.id] : [];
      if (b) g.best[p.id] = b; if (t) g.tries[p.id] = t; if (!n) break; g.done[p.id] = n; g.best[p.id] = Math.max(b, p.marks[n - 1]);
      g.by[p.id] = Array.from({ length: n }, (_, i) => { const q = Array.isArray(l[i]) ? l[i] : []; return [whole(q[0], 9e15), Math.max(p.marks[i], whole(q[1])), own(D.vocations || {}, q[2]) ? q[2] : '']; });
    }
    g.seen = whole(raw.seen, L.length); if (own(BY, raw.now) && G.open(raw.now, g)) g.now = raw.now; return g;
  };
  const NONE = G.fresh(), of = s => (s && isObj(s.guest) ? s.guest : NONE), mine = () => (isObj(M.save.guest) ? M.save.guest : (M.save.guest = G.fresh()));
  G.get = id => (own(BY, id) ? BY[id] : null); G.state = () => of(M.save);
  G.ready = () => !!MD.Endgame && MD.Endgame.won() > 0;                       // the ending is behind him. Nothing says a word about any of this before
  G.done = (id, g) => (g || of(M.save)).done[id] || 0; G.best = id => of(M.save).best[id] || 0; G.tries = id => of(M.save).tries[id] || 0;
  G.open = (id, g) => { const i = L.indexOf(BY[id]); return i === 0 || i > 0 && G.done(L[i - 1].id, g) > 0; };
  G.last = () => L.filter(p => G.open(p.id)).length;                          // so many pages can be read
  G.signed = g => L.reduce((n, p) => n + G.done(p.id, g), 0);
  G.next = (p, n) => p.marks.find(m => m > n) || 0;                           // the mark after so many floors or bosses
  G.now = () => { const id = of(M.save).now; return id && G.ready() && G.open(id) ? BY[id] : null; };
  function said() { MD.bus.emit('change', { what: 'guest' }); M.persist(); }
  G.sign = function (id) { if (!own(BY, id) || !G.ready() || !G.open(id)) return false; const g = mine(); if (g.now === id) return true; g.now = id; said(); return true; };
  G.close = function () { const g = mine(); if (!g.now) return false; g.now = ''; said(); return true; };
  /* a new life starts at the top of the stairs: nobody just buried has any business so far down, least of all by himself all night */
  for (const k of ['bury', 'exhume']) { const was = M[k]; if (was) M[k] = function () { const n = was.apply(M, arguments); if (n) G.close(); return n; }; }
  G.saw = function () { const g = mine(), n = G.last(); if (g.seen >= n) return; g.seen = n; M.persist(); };
  G.fresher = () => G.ready() && of(M.save).seen < G.last();                  // a page he has not looked at yet
  /* how far this one counts, and as what */
  G.far = (p, n) => (p.count === 'bosses' ? n + (n === 1 ? ' boss' : ' bosses') : 'floor ' + n);

  /* ================= what the signatures are good for ================= */
  G.mods = g => { const n = G.signed(g); return n ? [['allDamage', 'more', n * C.dmg], ['maxHp', 'more', n * C.life]] : []; };
  const sources = M.sources; let seen = null;
  M.sources = function () { const l = sources.call(M); if (l === seen) return l; seen = l; const m = G.mods(); if (m.length) l.push({ label: 'The visitors’ book', group: 'Visitors', mods: m }); return l; };

  /* ================= going down ================= */
  const WORN = /^(Gear|Sets)$/, has = (p, r) => p.rules.includes(r);
  /* what js/meta.js hands to js/sim.js instead of the usual: a copy of his life for whatever writes into it, his real one as owner (whom the boons ask what he likes), and the sources the rule leaves him */
  G.begin = function (list, loadout) {
    const p = G.now(); if (!p) return null; const src = list.filter(s => !(has(p, 'naked') && WORN.test(s.group))).map(s => s.mods), st = MD.Stats.compute(src), s = M.save, life = JSON.parse(JSON.stringify(Object.assign({}, s, { items: [], limbo: null, history: [], lives: [] })));
    for (const slot in life.equip) { const it = s.items.find(i => i.uid === life.equip[slot]); if (it) life.items.push(it); } life.prefs = s.prefs; delete life.snail; delete life.errand;
    if (isObj(life.exh)) { life.exh.place = null; const no = ['known'].concat(has(p, 'dry') || has(p, 'blows') ? ['late'] : []); life.exh.carved = (life.exh.carved || []).filter(e => !no.includes(e)); }      // nobody down there has heard of him, and nobody gets up again where nothing heals
    return { save: life, owner: s, stats: st, sources: src, loadout: has(p, 'hands') ? [] : loadout, startFloor: p.from, startLevel: Math.floor(st.startLevel), place: null, endgame: false, encounters: false, guest: p.id };
  };

  /* what the Hero page lists during a visit: his own sources without what does not count, and what the rule has added */
  G.shown = function (run, list) {
    const p = BY[run.guest.id], out = list.filter(s => !(p && has(p, 'naked') && WORN.test(s.group))), add = (label, mods) => { if (mods.length) out.push({ label, group: 'This run', mods }); };
    for (const slot in run.guest.worn || {}) add(MD.Items.fullName(run.guest.worn[slot]), MD.Items.mods(run.guest.worn[slot])); if (p && (has(p, 'dry') || has(p, 'blows'))) add(p.name, DRY); if (p && has(p, 'alone')) add(p.name, ALONE); for (const q of run.guest.paid || []) add('The price of a boon', q); return out;
  };
  const DRY = [['healPower', 'more', -100]], ALONE = [['ks_loneWolf', 'add', 1]];

  /* ---------- the back of a boon ---------- */
  const hash = (a, b) => { let h = (a ^ 0x9e3779b9) >>> 0; for (const c of String(b)) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0; h = Math.imul(h ^ h >>> 15, 0x85ebca6b) >>> 0; return (h ^ h >>> 13) >>> 0; };
  /* the same card costs the same however often it is turned over, and something else once he holds one */
  G.price = function (run, id, held) {
    if (!run || !run.guest || !run.guest.rules.includes('price')) return null; const b = D.boons[id]; if (!b) return null; const n = held == null ? run.boons[id] || 0 : held, L = B.prices.filter(q => !(b.mods || []).some(m => m[0] === q[0])), q = L[hash(run.seed, id + '/' + n) % L.length], v = q[2] * B.dear[MD.clamp(b.rarity || 0, 0, 4)];
    return [[q[0], q[1], Math.round(v * 10) / 10]];
  };

  /* ================= the law of such a descent. js/sim.js calls this after the others; base is the law of his epitaphs, or none ================= */
  const PLAIN = { biome: null, bosses: false, floor() {}, fight() {}, kill() {}, fall: () => false, tick() {}, boon() {}, kind: k => k, loot: it => it };
  const BOSSES = () => Object.values(D.enemies).filter(e => e.boss && !e.keeper && e.biome !== 'landing');
  G.attach = function (run, api, base) {
    const p = BY[api.guest]; if (!p) return base; const b = base || PLAIN, on = {}, hero = run.hero, st = run.guest = { id: p.id, rules: p.rules.slice(), n: 0 }; for (const r of p.rules) on[r] = true;
    let order = null, line = null;
    const far = n => { const was = st.n; if (!(n > was)) return; st.n = n; const m = p.marks.filter(q => q > was && q <= n).pop(); if (m && api.live()) MD.bus.emit('guest', { id: p.id, mark: p.marks.indexOf(m) + 1, n: m }); };
    const law = Object.assign({}, b, {
      floor(map) { b.floor(map); if (on.crowd) crowd(); if (on.alone) alone(); if (on.bosses) order(map); if (p.count === 'floors') far(run.floor); },
      fight(pack) { b.fight(pack); if (on.alone) for (const e of pack) single(e); },      // somebody asleep in a chest was not there yet when the floor was made
      kill(e) { b.kill(e); if (on.lamp) light(e.boss || e.champion ? C.wickBoss : e.elite ? C.wickBig : e._reward < 1 ? 0 : C.wick); if (e.boss && e._reward >= 1) { if (on.blows) { st.blows = Math.min(C.blows, st.blows + C.back); hero.hp = hero.maxHp * st.blows / C.blows; } if (p.count === 'bosses') far(st.n + 1); } },
      tick(dt) { b.tick(dt); if (run.ended) return; if (on.lamp) burn(dt); if (on.naked) dress(); if (on.blows) { if (st.blows < 1) st.blows = 1; hero.hp = Math.max(1e-9, hero.maxHp * st.blows / C.blows); hero.ward = 0; } },
      boon(d, i) { const id = d && d.choices && d.choices[i], q = on.price && id ? G.price(run, id, (run.boons[id] || 1) - 1) : null; if (q) { (st.paid = st.paid || []).push(q); api.mods(q); } b.boon(d, i); }
    });

    /* what he finds he puts on, if it is better than what he found before */
    if (on.naked) { st.worn = {}; st.looked = 0; }
    const without = it => { const S = Object.assign({}, run.S); if (it) for (const m of MD.Items.mods(it)) if (MD.STATS[m[0]].unit === 'flag') S[m[0]] = 0; return S; };      // what he wears keeps the worth of its own rules
    function dress() {
      const l = run.loot.items; if (st.looked >= l.length) return; let any = false;
      for (; st.looked < l.length; st.looked++) { const it = l[st.looked]; if (!it || !it.slot) continue; let slot = null, gain = 0; for (const q of MD.Items.equipSlots(it)) { const g = MD.Items.score(it, run.S) - MD.Items.score(st.worn[q], without(st.worn[q])); if (g > gain) { gain = g; slot = q; } } if (!slot) continue; st.worn[slot] = it; any = true; api.badge('worn', 'Equipped', it.icon || 'chest', 3); }
      if (!any) return; const up = Math.floor(run.S.revives), full = hero.flask.max; run.setSources(api.sources.concat(Object.values(st.worn).map(MD.Items.mods), MD.Items.setMods(Object.values(st.worn)).map(s => s.mods)));
      hero.revives += Math.max(0, Math.floor(run.S.revives) - up); hero.flask.n += Math.max(0, hero.flask.max - full);      // as with a boon: what comes in whole pieces is there at once
    }
    if (on.dry || on.blows) api.mods(DRY);
    if (on.alone) api.mods(ALONE);

    /* the lamp. How bright it is shows among his blessings, in steps, so that his numbers are not worked out anew sixty times a second */
    if (on.lamp) { st.oil = st.oilMax = C.oil; st.dark = 0; }
    const light = s => { st.oil = Math.min(st.oilMax, st.oil + s); };
    function burn(dt) {
      st.oil = Math.max(0, st.oil - dt * (1 + (run.floor - run.depthStart) / C.draught) / Math.sqrt(Math.max(1, run.S.lightRadius))); st.dark = st.oil > 0 ? 0 : st.dark + dt; const v = Math.round((C.dim + (C.bright - C.dim) * st.oil / st.oilMax) / C.step) * C.step; if (v === line) return; line = v;
      if (v) api.addBuff('lamp', v > 0 ? 'By lamplight' : 'In the dark', v > 0 ? 'lantern' : 'moon', 1e9, [['allDamage', 'more', v]]); else api.drop('lamp');
    }

    /* everybody has brought somebody */
    const packs = () => { const m = new Map(); for (const e of run.enemies) if (!e.dead && e._pack >= 0) { if (!m.has(e._pack)) m.set(e._pack, []); m.get(e._pack).push(e); } return m; };
    const plain = () => { const l = (run.locals || []).filter(d => !d.boss); return l.length ? api.rng.weighted(l, d => d.weight || 1) : null; };
    function crowd() { for (const [k, l] of packs()) { const top = l.some(e => e.boss || e.champion), n = top ? C.plusOne : Math.min(l.length, C.crowd - l.length); for (let i = 0; i < n; i++) { const o = l[i % l.length], d = top ? plain() : o._d; if (d) api.spawn(d, '', o._x + 0.21 * (i % 2 ? 1 : -1), o._y + 0.17 * (i % 3 - 1), k); } } }
    /* or nobody has. Only a boss may still call for somebody */
    const single = e => { if (!e.boss) e._f = Object.assign({}, e._f, { summoner: false, splitting: false }); };
    function alone() {
      for (const [k, l] of packs()) {
        let one = l.find(e => e.boss) || l.find(e => e.champion) || l.find(e => e.elite); if (!one) one = api.spawn(l[0]._d, 'elite', l[0]._x, l[0]._y, k);
        single(one); run.enemies = run.enemies.filter(e => e._pack !== k || e === one);
      }
    }
    /* the line: another one on every floor, everybody once before anybody comes back */
    if (on.bosses) {
      const all = BOSSES(), rng = MD.rng((run.seed ^ 0x2f6e2b1) >>> 0); for (let i = all.length - 1; i > 0; i--) { const j = rng.int(0, i); [all[i], all[j]] = [all[j], all[i]]; }
      law.bosses = true; law.guest = f => all[(f - run.depthStart) % all.length] || null;
      order = map => {
        let one = run.enemies.find(e => e.boss); if (!one) { const l = map.goals.filter(g => g.type === 'pack' && g.pack != null), g = l[l.length - 1], d = law.guest(run.floor), at = g && run.enemies.find(e => e._pack === g.pack); if (at && d) one = api.spawn(d, 'boss', at._x, at._y, g.pack); }
        if (one) one._reward = C.line; run.enemies = run.enemies.filter(e => e === one); map.goals = map.goals.filter(g => g.type !== 'pack' || run.enemies.some(e => e._pack === g.pack));
      };
    }

    /* ten blows: whatever lands takes one, and nothing else takes anything. js/sim.js asks this before it takes life; what was blocked has been let off by the part below */
    if (on.blows) { st.blows = st.blowsMax = C.blows; law.hurt = (amt, kind) => { if (kind !== 'blow' && kind !== 'move' && kind !== 'trap') return 0; st.blows--; hero.ward = 0; hero.mana = Math.min(hero.mana, hero.manaMax); if (st.blows > 0) return hero.maxHp / C.blows; hero.revives = 0; run.S.ks_undying = 0; return 1e300; }; }
    /* of three cards the clock takes the one that is still worth most once it is paid for */
    if (on.price) law.will = choices => { if (!MD.Boons || !MD.Boons.score) return null; const c = MD.Boons.ctx(run); let at = 0, top = -Infinity; choices.forEach((id, i) => { const v = MD.Boons.score(id, c) + MD.Items.scoreMods(G.price(run, id), c.S) - (MD.Boons.against(id, c) ? 1e6 : 0); if (v > top) { top = v; at = i; } }); return at; };
    return law;
  };
  (MD.Extras = MD.Extras || []).push({ id: 'guest', attach: run => (run.guest && run.guest.blows ? { bear: (e, dmg, info) => (info.blocked || info.again ? 0 : dmg) } : null) });

  /* ================= coming back ================= */
  /* a page closed in the middle: js/meta.js keeps X.note in save.limbo and asks X.recall for it */
  const note = X.note, recall = X.recall;
  X.note = run => { const n = note(run); return run && run.guest ? Object.assign(n || {}, { guest: { id: run.guest.id, n: run.guest.n } }) : n; };
  X.recall = q => { const r = recall(q), g = isObj(q) && isObj(q.guest) ? q.guest : null; if (g) { r.guest = { id: own(BY, g.id) ? g.id : '', rules: [], n: whole(g.n) }; delete r.place; delete r.exh; delete r.turned; delete r.won; } return r; };
  /* his own depth in this life, or a little more: what goes for the marrow and for what he may carry out */
  const depth = () => Math.max(C.deep, M.save.maxFloorThisLife || 0);
  /* and by the floor: a visit begins where his own descents only get to after most of an hour, so of what the last floors are worth he has the part he has walked */
  G.share = run => { const f = run.floor || 1, d = depth(), k = MD.cfg.marrowPerKill, own = Math.min(f, M.startFloor()), from = Math.min(f, run.depthStart || 1); return C.pay * (f > d ? k(d) / k(f) : 1) * Math.min(1, (f - from + 1) / (f - own + 1)); };
  G.keeps = it => !!it && !(it.ilvl > depth() + C.over);
  /* instead of every record: his name in the book */
  G.finish = function (run, sum) {
    const p = G.get(run.guest.id), g = mine(); sum.where = ', visiting'; if (!p || !G.ready() || !G.open(p.id)) return sum; /* a page nobody can have been on: only a file somebody has written in says so */ const n = p.count === 'bosses' ? whole(run.guest.n) : whole(sum.floor), was = g.best[p.id] || 0, had = g.done[p.id] || 0, got = [];
    if (sum.kills > 0 || sum.by) g.tries[p.id] = (g.tries[p.id] || 0) + 1; if (n > was) g.best[p.id] = n;
    for (let i = had; i < 3 && n >= p.marks[i]; i++) { (g.by[p.id] = g.by[p.id] || []).push([Date.now(), n, M.save.voc]); g.done[p.id] = i + 1; got.push(i + 1); }
    if (got.length) M.invalidate(); const q = L[L.indexOf(p) + 1];
    sum.guest = { id: p.id, n, count: p.count, was, best: g.best[p.id] || 0, got, next: p.marks[g.done[p.id] || 0] || 0, opened: got.includes(1) && q ? q.id : '' }; return sum;
  };
  M.invalidate();
})(typeof window !== 'undefined' ? window : globalThis);
