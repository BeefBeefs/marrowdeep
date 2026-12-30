/* The bottom of the hole. Floors past 100 have house rules, every twentieth is a landing with somebody on it who lets nobody past he has not heard of,
   and floor 200 is where the knocking comes from. Data: js/data/endgame.js. Loads after js/exhume.js, whose law of a descent this one wraps.

   save.end = { formal: dress for the last door (auto-equip puts relics and better first),
                 bolts: [landing ids beaten, for good], gifts: [landing ids that have left their thing this life], tried: { id: times turned away }, won: times, wonAt: play time of the first,
                 owed: he has won and nobody has shown him how it ends yet (E.owed) }
   run.deep = { rule, landing, barred, foe }     what the screen may show. run.turned = { id, why } when the descent ended at somebody's door, run.won when it ended at the bottom
   Bus: 'landing' {id, barred, why, say}, 'turned' {id, why, say}, 'bolt' {id, first}, 'keeper' {id, uid, act, n}, 'phase' {n}, 'knock' {n}, 'won' {} */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA, G = D.endgame, M = MD.Meta, X = MD.Exhume, E = MD.Endgame = {}, isObj = v => !!v && typeof v === 'object' && !Array.isArray(v), whole = v => typeof v === 'number' && isFinite(v) && v > 0 ? Math.floor(v) : 0;
  const L = E.landings = G.landings, BY = {}, AT = {}; for (const l of L) { BY[l.id] = l; AT[l.floor] = l; }
  E.at = f => AT[f] || null; E.get = id => BY[id] || null; const LAST = L.find(l => l.last);

  /* ================= the save ================= */
  E.fresh = () => ({ bolts: [], gifts: [], tried: {}, won: 0, wonAt: 0, owed: false, formal: false });
  E.clean = function (raw, save) {
    const e = E.fresh();
    // a save from before there was a bottom: they remember letting you past
    if (!isObj(raw)) { const q = save.limbo, f = Math.max(whole(save.maxFloorEver), isObj(q) && !(isObj(q.area) && q.area.place) ? whole(q.floor) : 0); for (const l of L) if (!l.last && l.floor < f) e.bolts.push(l.id); return e; }
    const ids = l => (Array.isArray(l) ? [...new Set(l)].filter(id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(BY, id)) : []);
    e.bolts = ids(raw.bolts); e.gifts = ids(raw.gifts); e.formal = raw.formal === true; e.won = whole(raw.won); e.wonAt = whole(raw.wonAt); if (isObj(raw.tried)) for (const l of L) if (whole(raw.tried[l.id])) e.tried[l.id] = whole(raw.tried[l.id]);
    e.owed = raw.owed === true && e.won > 0; if (LAST && e.bolts.includes(LAST.id) && !e.won) { e.won = 1; e.owed = true; } if (e.won && !e.wonAt) e.wonAt = Math.max(1, whole(save.totals && save.totals.time)); return e;
  };
  const NONE = E.fresh(), of = s => (s && isObj(s.end) ? s.end : NONE), mine = () => (isObj(M.save.end) ? M.save.end : (M.save.end = E.fresh()));
  E.drawn = id => of(M.save).bolts.includes(id); E.bolts = () => of(M.save).bolts.slice(); E.won = () => of(M.save).won; E.state = () => of(M.save);
  E.owed = () => of(M.save).won > 0 && !!of(M.save).owed;      // the page closed, or the tab was hidden, before the end could be shown
  E.told = () => { if (E.owed()) { mine().owed = false; M.persist(true); } };
  E.next = () => L.find(l => !of(M.save).bolts.includes(l.id)) || null;

  /* ================= who gets past ================= */
  const rep = s => (s && isObj(s.exh) ? s.exh.level : 0);
  E.fine = it => !!it && it.rarity >= 3 && (it.ilvl >= G.dressLvl || G.landings.some(l => l.gift && l.gift === it.unique));      // what a keeper left you always does
  E.dressed = s => { s = s || M.save; let n = 0; for (const slot of MD.SLOTS) { const u = s.equip && s.equip[slot], it = u && s.items.find(i => i.uid === u); if (it && E.fine(it)) n++; } return n; };
  /* pieces short, and where to get them */
  E.missing = s => Math.max(0, G.dress - E.dressed(s));
  const sacked = () => { const s = M.save, on = u => u && s.items.find(i => i.uid === u), worn = new Set(Object.values(s.equip || {})), l = s.items.filter(i => !worn.has(i.uid) && E.fine(i)); let n = 0; for (const slot of MD.SLOTS) { if (E.fine(on(s.equip[slot]))) continue; const i = l.findIndex(q => q.slot === slot.replace(/\d/, '')); if (i >= 0) { l.splice(i, 1); n++; } } return n; };
  E.where = () => (sacked() >= E.missing() ? 'You have what it takes in your sack.' : 'People leave good ones at the Left Luggage Office.');
  E.formal = () => !!of(M.save).formal;
  E.setFormal = on => { mine().formal = !!on; if (on) M.autoEquip(); M.invalidate(); MD.bus.emit('change', { what: 'gear' }); M.persist(); return E.dressed(); };
  /* { ok, why, say } */
  E.may = function (l, s) {
    s = s || M.save; if (of(s).bolts.includes(l.id) && !l.last) return { ok: true, why: '' };
    if (rep(s) < l.rep) return { ok: false, why: 'rep', say: l.no };
    if (l.last && L.some(q => !q.last && !of(s).bolts.includes(q.id))) return { ok: false, why: 'bolts', say: 'The door has five bolts, and ' + ['none', 'one', 'two', 'three', 'four'][L.filter(q => !q.last && of(s).bolts.includes(q.id)).length] + ' of them drawn.' };
    if (l.last && E.dressed(s) < G.dress) return { ok: false, why: 'dress', say: l.shabby };
    return { ok: true, why: '' };
  };
  E.near = () => (M.save.maxFloorEver || 0) >= 70 || of(M.save).bolts.length > 0;       // from here on the panel may talk about it

  /* ================= house rules ================= */
  const RULES = Object.keys(G.rules), hash = (a, b) => { let h = Math.imul(a + 0x9e3779b9 | 0, 0x85ebca6b) ^ Math.imul(b + 1, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2545f491); return (h ^ h >>> 13) >>> 0; };
  E.ruleFor = function (f, s) { s = s || M.save; if (f <= 100 || AT[f] && AT[f].last) return null; const band = Math.floor((f - 1) / 10), life = (s.burials || 0) * 31 + rep(s) * 7, n = RULES.length; let last = -1; for (let b = band - (band - 10) % 30; b <= band; b++) { const a = hash(life, b) % n; last = a === last ? (a + 1) % n : a; } return G.rules[RULES[last]]; };      // never the same one twice running

  /* ================= where it is ================= */
  const biomeFor = MD.biomeFor, biomeFrom = MD.biomeFrom, biomeNeeds = MD.biomeNeeds;
  /* biomes with `deep: [bands]`, the first one first, live only down here, `bottom: true` is the last floor */
  E.deepOf = band => D.biomes.map((b, i) => i).filter(i => D.biomes[i] && Array.isArray(D.biomes[i].deep) && D.biomes[i].deep.includes(band));
  /* which of them a band gets: drawn from its candidates, never the one he has just come out of. Band by band from the first, so any floor can be asked about by itself */
  const FROM = 10, deepAt = (band, seed) => { let was = -1; for (let b = FROM; b <= band; b++) { const l = E.deepOf(b), k = l.length > 1 ? l.filter(i => i !== was) : l; was = k.length ? k[hash(seed || 0, b) % k.length] : -1; } return was; };
  MD.biomeFor = function (f, seed, save) {
    const r = MD.run; if (f > 100 && !(r && r.place && r.seed === seed)) { if (f === G.bottom) { const b = D.biomes.findIndex(q => q && q.bottom); if (b >= 0) return b; } const i = deepAt(Math.floor((f - 1) / 10), seed); if (i >= 0) return i; }
    return biomeFor(f, seed, save);
  };
  const deepFrom = i => { const b = D.biomes[i]; return !b ? 0 : b.bottom ? G.bottom : Array.isArray(b.deep) ? b.deep[0] * 10 + 1 : 0; };
  if (biomeFrom) MD.biomeFrom = i => deepFrom(i) || biomeFrom(i);
  if (biomeNeeds) MD.biomeNeeds = i => deepFrom(i) || biomeNeeds(i);

  /* no shortcut goes past a landing whose keeper has not been beaten, nor out through the floor */
  const startIf = M.startIf; M.startIf = f => { const n = E.next(), v = startIf.call(M, f); return Math.min(v, n && !n.last ? n.floor : Math.floor(G.bottom * 2 / 3)); };
  const bury = M.bury, exhume = M.exhume;
  M.bury = function () { const n = bury.call(M); if (n) mine().gifts = []; return n; };
  M.exhume = function () { const n = exhume.call(M); if (n) mine().gifts = []; return n; };

  /* ================= what they do. m: his memory for this fight, k: seconds since the last call, api as in attach ================= */
  // every so many seconds, the first time after `first`
  const every = (m, key, sec, dt, first) => { m[key] = (m[key] == null ? sec - (first || sec) : m[key]) + dt; if (m[key] < sec) return false; m[key] -= sec; return true; };
  const ACTS = E.ACTS = {
    /* the next in the queue, twice */
    queue(e, m, dt, api) { const part = e.hp / e.maxHp; for (const [k, at] of [['a', 0.7], ['b', 0.35]]) if (!m[k] && part < at) { m[k] = 1; api.crowd(2, 0.5); api.tell(e, 'queue', k === 'a' ? 1 : 2); } },
    /* a seam at a time: less armour, a little more hurt */
    unpick(e, m, dt, api) { if (every(m, 't', 9, dt, 4)) { m.n = Math.min(5, (m.n || 0) + 1); api.addBuff('unpicked', 'Unpicked', 'needle', 1e6, [['armour', 'more', -12 * m.n], ['damageTaken', 'more', 5 * m.n]]); api.tell(e, 'unpick', m.n); } },
    /* every verse is louder. Being hit hard enough costs them the note */
    louder(e, m, dt, api) { if (every(m, 't', 8, dt, 5)) { m.n = (m.n || 0) + 1; e.dmg *= 1.08; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.02); api.tell(e, 'louder', m.n); } },
    /* a cross on the floor, and three seconds later what it was for */
    mark(e, m, dt, api) { if (m.w > 0) { m.w -= dt; if (m.w <= 0) { api.blow(e, 3.2); api.tell(e, 'marked', m.n); } } else if (every(m, 't', 10, dt, 4)) { m.w = 2.5; m.n = (m.n || 0) + 1; api.tell(e, 'mark', m.n); } },
    /* a share of what you have, to her */
    rent(e, m, dt, api) { if (every(m, 't', 7, dt)) { m.n = (m.n || 0) + 1; api.toll(e, 0.09); e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.015); api.tell(e, 'rent', m.n); } },
    /* three times. Then everybody you were, then the lantern */
    knock(e, m, dt, api) {
      const part = e.hp / e.maxHp;
      if (m.held) { m.heldT += dt; if (!api.others(e) || m.heldT > 40) { m.held = false; e.phased = false; api.tell(e, 'letgo', 2); } else { e.phased = true; e._atk = 0; return; } }
      if (!m.two && part < 0.66) { m.two = m.held = true; m.heldT = 0; e.phased = true; api.crowd(4, 1, 'you_before', api.selves); api.phase(2); return; }
      if (!m.three && part < 0.33) { m.three = true; e.dmg *= 1.2; e._speed *= 1.25; api.addBuff('dark', 'The lantern is out', 'candle', 1e6, [['critChance', 'add', -10], ['dodge', 'more', -30], ['blockPower', 'more', -20]]); api.phase(3); }
      if (m.k > 0) { m.w -= dt; if (m.w <= 0) { m.w = 0.55; const n = 4 - m.k; m.k--; if (api.live()) MD.bus.emit('knock', { n, uid: e.uid }); if (n === 3) api.blow(e, m.three ? 3.4 : 2.8); } }
      else if (every(m, 't', m.three ? 7 : 10, dt)) { m.k = 3; m.w = 0; }
    }
  };

  /* ================= a descent: the law of js/exhume.js, or none, and this around it ================= */
  const PLAIN = { biome: null, bosses: false, floor() {}, fight() {}, kill() {}, fall: () => false, tick() {}, boon() {}, kind: k => k, loot: it => it };
  E.attach = function (run, api, base) {
    if (run.place) return run.place !== 'luggage' ? base : Object.assign({}, base, { kill(e) { base.kill(e); if (e.owner) api.count('owners'); }, loot(it) { const r = base.loot(it); if (r) api.count('claimed'); return r; } });
    if (api.save && api.save === M.save) mine(); const b = base || PLAIN, s = api.save || {}, st = run.deep = { rule: null, landing: null, barred: null, foe: null }; let boss = null, m = {}, turn = 0, end = 0, down = 0;
    const jobs = Object.keys(D.vocations || {});
    const his = Object.assign({}, api, {
      tell(e, act, n) { if (api.live()) MD.bus.emit('keeper', { id: st.landing && st.landing.id, uid: e.uid, act, n }); },
      phase(n) { st.phase = n; if (api.live()) MD.bus.emit('phase', { n }); },
      others: e => run.enemies.some(o => o !== e && o.active && !o.dead),
      crowd(n, hp, id, tweak) { const pool = id ? [D.enemies[id]] : api.pool(); for (let i = 0; i < n; i++) api.add(pool[i % pool.length], boss._x, boss._y, 0.3, e => { e.hp = e.maxHp *= hp; api.bite(e, 0.012); if (tweak) tweak(e, i); }); },
      selves(e, i) { const v = D.vocations[jobs[(i * 5 + (s.burials || 0)) % Math.max(1, jobs.length)]], n = (s.burials || 0) - i; e.name = n > 0 ? 'You, ' + (n === 1 ? 'the first time' : n + ' burials in') : 'You, once'; e.job = v && v.id; e.hp = e.maxHp = Math.max(e.maxHp, boss.maxHp * G.self); pace(e, G.selfLeast); }
    });
    /* no more of him than this a second, however hard he is hit */
    const pace = (e, least) => { e._pace = e.maxHp / least; e._room = e._pace * 1.5; };
    /* the house rule of the floor he is on, or about to step onto: it has to be up before the crowds are drawn */
    const rule = f => { const r = E.ruleFor(f, s); if (r === st.rule) return; st.rule = r; api.drop('rule'); if (r) { const mods = r.hero.slice(); if (r.pay) mods.push(['marrowGain', 'more', r.pay]); api.addBuff('rule', r.name, r.icon, 1e9, mods); } };
    /* and what it does to everybody else, once each, whenever they turn up. Halves are cut from somebody it has been done to */
    const weigh = e => { if (e._ruled) return; e._ruled = true; const q = st.rule && st.rule.foe; if (!q) return; if (q.speed) e._speed *= q.speed; if (e._half) return; if (q.hp) { e.hp *= q.hp; e.maxHp *= q.hp; } if (q.dmg) e.dmg *= q.dmg; };
    const o = isObj(s.end) ? s.end : null, leave = run.leave;
    /* he has seen the end of it. Not in a hidden tab: then it is owed (E.owed) */
    const curtain = () => { end = 0; if (!api.live()) return; if (o) o.owed = false; MD.bus.emit('won', {}); };
    run.leave = () => { if (!run.ended && end > 0 && M.live() === run) curtain(); return leave(); };
    rule(run.depthStart);
    return Object.assign({}, b, {
      guest: f => (AT[f] ? D.enemies[AT[f].who] : null),
      floor(map) {
        b.floor(map); const f = run.floor, l = st.landing = AT[f] || null, v = l && E.may(l, s); st.barred = v && !v.ok ? v : null; m = {}; boss = null; st.phase = l && l.last ? 1 : 0; run.grace = 0;
        rule(f); for (const e of run.enemies) weigh(e);
        if (l) for (const e of run.enemies) if (e.id === l.who) { e.hp = e.maxHp *= l.hp; boss = e; }
      },
      fight(pack) {
        const l = st.landing, him = !!l && !!boss && pack.includes(boss); if (him) { const v = E.may(l, s); st.barred = v.ok ? null : v; }      // he may have changed his clothes on the way
        if (him && st.barred) { turn = 3.4; run.turned = { id: l.id, why: st.barred.why, say: st.barred.say }; if (api.live()) MD.bus.emit('landing', { id: l.id, barred: true, why: st.barred.why, say: st.barred.say }); if (o) o.tried[l.id] = (o.tried[l.id] || 0) + 1; api.count('turnedAway'); return; }
        if (him) { run.grace = l.grace; pace(boss, l.least); api.bite(boss, l.bite); if (st.rule && st.rule.foe.dmg) boss.dmg *= st.rule.foe.dmg; if (api.live()) MD.bus.emit('landing', { id: l.id, barred: false, say: l.yes }); } b.fight(pack);
      },
      /* true: nobody lifts a hand. He is reading the list */
      truce(dt) { if (!(turn > 0)) return false; turn -= dt; api.calm(); if (turn <= 0) { if (api.live()) MD.bus.emit('turned', run.turned); run.leave(); } return true; },
      kill(e) {
        b.kill(e); const l = st.landing; if (e.id === 'you_before') api.count('selves'); if (!l || e !== boss) return; const first = !!o && !o.bolts.includes(l.id); boss = null; run.grace = 0; for (const id of ['unpicked', 'dark']) api.drop(id);
        for (const q of run.enemies) if (q !== e && q.active && !q.dead) { q.hp = 0; q._f = Object.assign({}, q._f, { splitting: false, exploding: false }); q._reward = 0.1; api.kill(q, { src: 'known', type: 0 }, 0); }
        st.took = api.fightTime();
        if (first) o.bolts.push(l.id); api.count('keepers'); api.count('past_' + l.id);
        if (l.gift && o && !o.gifts.includes(l.id)) { o.gifts.push(l.id); const it = MD.Items.generate(MD.rng(hash(run.seed, l.floor)), l.floor + 20, { unique: l.gift }); if (it) api.give(it, e.x, e.y); }
        // counted here and not at the way out: the page may close, or somebody may bury him, in the next three seconds
        if (l.last) { end = 3.2; run.won = true; api.count('bottoms'); if (o) { o.won++; o.owed = true; if (!o.wonAt) o.wonAt = Math.max(1, Math.floor(((s.totals && s.totals.time) || 0) + run.time)); } }
        if (api.live()) MD.bus.emit('bolt', { id: l.id, first }); if (s === M.save) { if (api.flush) api.flush(); M.persist(!!l.last); }
      },
      /* asked when nothing else can save him */
      fall(by) { if (b.fall(by)) return true; if (boss && boss.active && !(turn > 0)) { api.count('landingDeaths'); if (st.landing.last) api.count('lastDeaths'); } return false; },
      tick(dt) {
        b.tick(dt); if (run.ended) return;
        if (end > 0) { end -= dt; api.calm(); run.enemies = run.enemies.filter(q => q.dead); if (end <= 0) { curtain(); run.leave(); } return; }
        if (run.state === 'stairs') { if (down !== run.floor) { down = run.floor; if (down > 100) { api.count('deepFloors'); if (st.rule) api.count('rule_' + st.rule.id); } } rule(run.floor + 1); }
        for (const e of run.enemies) { if (!e._ruled) weigh(e); if (e._pace) e._room = Math.min(e._pace * 1.5, e._room + e._pace * dt); }
        if (boss && boss.active && !boss.dead && !(turn > 0) && !(boss.status.stun.t > 0)) (ACTS[st.landing.act] || (() => {}))(boss, m, dt, his);
      }
    });
  };
  /* finishRun calls this once for every descent that was real */
  E.finish = function (run, sum) { if (run.turned) sum.turned = run.turned; if (run.won) sum.won = of(M.save).won; if (MD.Errands) MD.Errands.finish(run, sum); return sum; };
  /* a page closed at somebody's door, or between the last blow and the way out */
  const note = X.note, recall = X.recall; X.note = run => { const n = note(run); return run && (run.turned || run.won) ? Object.assign(n || {}, run.turned ? { turned: { id: run.turned.id, why: run.turned.why } } : {}, run.won ? { won: true } : {}) : n; };
  X.recall = q => { const r = recall(q), t = isObj(q) && isObj(q.turned) && typeof q.turned.id === 'string' && Object.prototype.hasOwnProperty.call(BY, q.turned.id) ? BY[q.turned.id] : null; if (t) r.turned = { id: t.id, why: ['rep', 'bolts', 'dress'].includes(q.turned.why) ? q.turned.why : 'rep', say: q.turned.why === 'dress' ? t.shabby || t.no : t.no }; if (isObj(q) && q.won === true) r.won = true; return r; };
  /* deeds nobody should read about too early: d.when is 'deep', 'last', 'luggage' or 'ways' */
  const knownDeed = X.knownDeed, HEARD = { deep: () => E.near(), last: () => of(M.save).won > 0 || !!(M.save.counters.lastDeaths || M.save.counters.selves), luggage: () => X.open('luggage'), ways: () => !!MD.Funeral && MD.Funeral.open() };
  X.knownDeed = d => !!(M.save.deeds && M.save.deeds[d.id]) || knownDeed(d) && (!d.when || !!HEARD[d.when] && HEARD[d.when]());
  M.invalidate();
})(typeof window !== 'undefined' ? window : globalThis);
