/* Errands from the keepers: whoever will not let him past gives him something to do for the next trip. Words and numbers: js/data/errands.js.
   Loads in Node, after js/funeral.js. Nothing here ever waits for the player, asks him anything or touches the Parish, the Museum or the Luggage Office.

   save.errand = { hand: null | { id, floors: [stops and, last, the landing], hit: [0/1], n: counted so far, tries: descents with it }, done: { id: times }, total: for good, for all of them together,
                   paid: errands done in this life, owed: sigils for the next burial or exhumation, life: which life paid and hand belong to, last: id of the last one done }
   MD.Errands = { clean, state(), hand() -> null | view, swap() -> bool, owed() -> n, settle() -> n, thanks() -> [{ n, name, text, have }], next(), attach, finish }
   view = { id, name, icon, door: landing id, who: name of the keeper, ask, task, have, need (0: a condition, nothing to count), floor: where the next thing is to be done, the landing when only that is left, null while something is counted,
            deliver: only the landing is left, last: floor of the landing, pay }
   run.errand: the view while he is on his way with one, else null. run.errandDone = { id, name, icon, text, pay, door, who }, run.errandGiven = view of a new one
   Bus: 'errand' { what: 'stop' | 'done' | 'given', view, text }, and 'change' { what: 'errand' }.
   It is paid at the grave and never at once: early sigils are worth so much marrow that the whole game got twelve hours shorter. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA, M = MD.Meta, X = MD.Exhume, E = MD.Endgame, J = D.errands, cfg = D.errandCfg, THANKS = D.errandThanks, R = MD.Errands = {};
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v), whole = (v, top) => (typeof v === 'number' && isFinite(v) && v > 0 ? Math.min(top || 1e9, Math.floor(v)) : 0), has = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(J, id);
  const mix = (a, b) => { let h = Math.imul(a + 0x9e3779b9 | 0, 0x85ebca6b) ^ Math.imul(b + 1, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2545f491); return (h ^ h >>> 13) >>> 0; };
  const landing = j => E.get(j.door).floor, at = door => Object.values(J).filter(j => j.door === door);

  /* ================= the save ================= */
  const fresh = () => ({ hand: null, done: {}, total: 0, paid: 0, owed: 0, life: 0, last: null });
  R.clean = function (raw) {
    const s = fresh(); if (!isObj(raw)) return s;
    if (isObj(raw.done)) for (const id of Object.keys(raw.done)) if (has(id) && whole(raw.done[id])) s.done[id] = whole(raw.done[id], 1e6);
    s.total = Math.max(whole(raw.total, 1e6), Object.values(s.done).reduce((a, b) => a + b, 0)); s.paid = whole(raw.paid, 1e6); s.owed = whole(raw.owed); s.life = whole(raw.life); if (has(raw.last)) s.last = raw.last;
    const h = raw.hand; if (!isObj(h) || !has(h.id)) return s; const j = J[h.id], last = landing(j), f = Array.isArray(h.floors) ? h.floors.map(v => whole(v)) : [];
    if (f[f.length - 1] !== last || f.length > j.stops + 1 || f.slice(0, -1).some(v => v < 1 || v >= last)) return s;      // a list that makes no sense: he will be given another one
    s.hand = { id: j.id, floors: f, hit: f.map((v, i) => (i < f.length - 1 && Array.isArray(h.hit) && h.hit[i] ? 1 : 0)), n: j.n ? whole(h.n, j.n) : 0, tries: whole(h.tries, 1e6) }; return s;
  };
  const life = () => (M.save.burials || 0) + X.level() * 1e4;
  /* what is in hand and what has been done belong to one life. What is owed stays owed until somebody settles it */
  const sync = s => { const n = life(); if (s.life !== n) { s.life = n; s.hand = null; s.paid = 0; } return s; };
  const mine = () => sync(isObj(M.save.errand) ? M.save.errand : (M.save.errand = fresh()));
  R.state = () => (isObj(M.save.errand) ? sync(M.save.errand) : fresh());
  R.owed = () => (isObj(M.save.errand) ? M.save.errand.owed : 0);
  /* js/exhume.js, in the same breath as it hands the sigils over */
  R.settle = () => { if (!isObj(M.save.errand)) return 0; const s = M.save.errand, n = s.owed; s.owed = 0; s.hand = null; s.paid = 0; return n; };
  const pay = s => Math.max(1, Math.round(MD.cfg.sigils(M.save.maxFloorThisLife) * cfg.pay / 100 * Math.pow(cfg.less, s.paid)));

  /* ================= thanks, for good ================= */
  const reached = n => R.state().total >= n;
  R.thanks = () => THANKS.map(t => ({ n: t.n, name: t.name, text: t.text, have: reached(t.n) }));
  R.next = () => R.thanks().find(t => !t.have) || null;
  const known = id => reached(THANKS.find(t => t.id === id).n);
  const sources = M.sources; let seen = null;
  M.sources = function () { const l = sources.call(M); if (l === seen) return l; seen = l; for (const t of THANKS) if (t.mods && reached(t.n)) l.push({ label: t.name, group: 'Errands', mods: t.mods }); return l; };

  /* ================= floors ================= */
  /* spread evenly between the start and the landing, never on a landing: somebody else is standing there */
  function spread(j, start) { const last = landing(j), a = start + 2, w = last - 1 - a, out = []; for (let i = 0; i < j.stops; i++) out.push(MD.clamp(Math.round(a + w * (i + 0.5) / j.stops), 1, last - 1)); return fit({ floors: out.concat(last), hit: out.map(() => 0).concat(0) }, start); }
  /* what he would start below moves to the first floors on his way, and nothing lies twice on one floor. Where there is no room left it counts as done */
  function fit(h, start) {
    const end = h.floors.length - 1, last = h.floors[end], taken = new Set(), l = h.floors.slice(0, end).map((f, i) => ({ f, hit: h.hit[i] })).sort((a, b) => a.f - b.f);
    for (const s of l) { if (s.hit) continue; const free = f => f > start && f < last && !taken.has(f) && !E.at(f); if (!free(s.f)) { let f = Math.max(s.f, start + 1); while (f < last && !free(f)) f++; if (f >= last) for (f = last - 1; f > start && !free(f);) f--; if (free(f)) s.f = f; else s.hit = 1; } if (!s.hit) taken.add(s.f); }
    l.sort((a, b) => a.f - b.f); return { floors: l.map(s => s.f).concat(last), hit: l.map(s => s.hit).concat(0) };
  }

  /* ================= what the screen is told ================= */
  const list = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);
  const words = (j, floors) => { const f = floors.slice(0, -1); return j.task.replace(/floors? \{f\}/, (f.length === 1 ? 'floor ' : 'floors ') + list(f)).replace('{n}', j.n).replace('{last}', floors[floors.length - 1]); };
  function view(h, floors, hit, now) {
    const j = J[h.id], end = floors.length - 1, stops = hit.slice(0, end), have = j.n ? Math.min(h.n, j.n) : stops.filter(Boolean).length, need = j.n || end, deliver = have >= need, open = floors.filter((f, i) => i < end && !hit[i]);
    return { id: j.id, name: j.name, icon: j.icon, door: j.door, who: D.enemies[E.get(j.door).who].name, ask: j.ask, task: words(j, floors), have, need, floor: deliver ? floors[end] : j.n ? null : open.find(f => f >= now) || open[0], deliver, last: floors[end], pay: pay(R.state()) };
  }
  const walking = () => { const r = M.live(); return r && !r.ended ? r : null; };
  R.hand = function () { const h = R.state().hand; if (!h) return null; const r = walking(), q = r ? h : fit(h, M.startFloor()); return view(h, q.floors, q.hit, r && !r.place && !r.guest ? r.floor : 0); };
  const tell = (what, v, text) => MD.bus.emit('errand', { what, view: v, text }), changed = () => MD.bus.emit('change', { what: 'errand' });

  /* ================= getting one ================= */
  const take = (s, j) => { s.hand = Object.assign({ id: j.id }, spread(j, M.startFloor()), { n: 0, tries: 0 }); };
  /* only a keeper who has just refused him, and only when his hands are empty */
  function give(door) {
    const s = mine(), l = at(door); if (s.hand && landing(J[s.hand.id]) <= M.startFloor()) s.hand = null;      // that landing is behind him for good
    if (s.hand || !l.length) return null; const other = l.filter(j => j.id !== s.last), pool = other.length ? other : l, n = j => s.done[j.id] || 0; take(s, pool.reduce((a, b) => (n(b) < n(a) ? b : a))); return R.hand();
  }
  /* another one from the same door, round and round. What was done for the old one is lost */
  R.swap = function () { const s = mine(); if (!s.hand || walking()) return false; const l = at(J[s.hand.id].door), i = l.findIndex(j => j.id === s.hand.id); if (l.length < 2) return false; take(s, l[(i + 1) % l.length]); changed(); M.persist(); return true; };

  /* ================= a descent: the law of js/endgame.js and this around it ================= */
  R.attach = function (run, api, law) {
    run.errand = null; if (!law || run.place || !api.save || api.save !== M.save) return law;
    const hero = run.hero, s = isObj(M.save.errand) ? mine() : null; let h = s && s.hand; if (h && landing(J[h.id]) <= run.depthStart) h = s.hand = null;
    const j = h && J[h.id], marks = new Set(); let last = 0, nobody = 0, up = false;
    const held = () => !!h && isObj(M.save.errand) && M.save.errand.hand === h, show = f => { run.errand = held() ? view(h, h.floors, h.hit, f || run.floor) : null; };
    const next = v => (v.deliver ? words(j, h.floors).split('. ').pop() : v.have + ' of ' + v.need + '.');
    const step = quiet => { show(); if (api.live() && !quiet) tell('stop', run.errand, next(run.errand)); M.persist(); };
    const hit = f => { if (!held()) return; const i = h.floors.indexOf(f); if (i < 0 || i === h.floors.length - 1 || h.hit[i]) return; h.hit[i] = 1; step(); };
    const counted = quiet => { const v = run.counters[j.count] || 0; if (v <= last) return; const was = h.n; h.n = Math.min(j.n, h.n + v - last); last = v; if (h.n === was) return; if (h.n >= j.n) step(quiet); else show(); };
    /* he stands in front of the keeper with everything done */
    function over() {
      const v = Object.assign(view(h, h.floors, h.hit, run.floor), { done: true }), p = v.pay; s.done[j.id] = (s.done[j.id] || 0) + 1; s.total++; s.paid++; s.owed += p; s.last = j.id; s.hand = null; run.errand = null;
      run.errandDone = { id: j.id, name: j.name, icon: j.icon, text: j.done, pay: p, door: j.door, who: v.who };
      if (j.mods) { const part = hero.hp / hero.maxHp; const dry = hero.flask.max < 1; api.drop('errand'); hero.hp = hero.maxHp * part; if (dry) hero.flask.n = hero.flask.max; }
      M.invalidate(); M.persist(); if (api.live()) { tell('done', v, j.done); changed(); }
    }
    if (h) { h.tries++; Object.assign(h, fit(h, run.depthStart)); if (j.mods) { api.addBuff('errand', j.name, j.icon, 1e9, j.mods); hero.hp = hero.maxHp; } show(run.depthStart); }
    return Object.assign({}, law, {
      floor(map) {
        law.floor(map); marks.clear(); nobody = 0; if (!held()) return; show(); const i = h.floors.indexOf(run.floor); if (i < 0 || i === h.floors.length - 1 || h.hit[i]) return;
        if (j.what === 'leave') { if (!MD.Encounters || !MD.Encounters.place(map, { type: 'errand', kind: j.kind, i }, MD.rng(mix(run.seed, run.floor)))) nobody = run.floor; return; }
        const e = run.enemies.find(q => !q.boss && !q.champion && !q.elite) || run.enemies.find(q => !q.boss && !q.champion) || run.enemies.find(q => !q.boss); if (!e) { nobody = run.floor; return; }
        e.champion = true; e.errand = true; e.name = j.who; e.hp = e.maxHp *= cfg.markHp; e._reward *= cfg.markPay; marks.add(e);
      },
      /* he has turned to it and reached out */
      stop(p) { p.done = true; p.state = 'done'; hit(run.floor); },
      fight(pack) {
        const l = E.at(run.floor), him = l && pack.find(e => e.id === l.who);
        if (him && held() && j.door === l.id) { if (j.n) { api.flush(); counted(true); } if (run.errand && run.errand.deliver) over(); }      // before anything else: his suit comes off before the first blow is weighed
        law.fight(pack); if (him && !run.turned && known('regular')) him.hp = Math.min(him.hp, him.maxHp * cfg.tired);
        for (const e of pack) if (marks.has(e)) { e._pace = e.maxHp / j.least; e._room = e._pace * 1.5; api.bite(e, j.bite); }
      },
      kill(e) { law.kill(e); if (marks.delete(e)) hit(run.floor); },
      fall(by) {
        const l = E.at(run.floor); if (!up && l && known('owed') && run.enemies.some(e => e.id === l.who && e.active && !e.dead)) { up = true; api.clear(); hero.hp = hero.maxHp * cfg.half; api.safe(1.5); api.badge('owedone', 'Owed one', 'angel', 1.5); if (api.live()) MD.bus.emit('revive', {}); return true; }
        const saved = law.fall(by); if (!saved && held() && j.n) { api.flush(); counted(true); } return saved;
      },
      tick(dt) { law.tick(dt); if (run.ended || !held()) return; if (j.n) counted(); if (nobody && run.state === 'stairs') { const f = nobody; nobody = 0; hit(f); } }      // no room for it on that floor: it goes on the stairs
    });
  };
  /* js/endgame.js calls this once for every descent that was real */
  R.finish = function (run, sum) {
    run.errand = null; if (run.errandDone) sum.errandDone = run.errandDone;
    const v = run.turned && !run.place ? give(run.turned.id) : null; if (v) { run.errandGiven = sum.errandGiven = v; if (run.step && !run.headless) tell('given', v, v.ask); } return sum;
  };
  /* a page closed between handing it over and the way out: the save has it, the stone should say so too */
  const note = X.note, recall = X.recall; X.note = run => { const n = note(run); return run && run.errandDone ? Object.assign(n || {}, { errand: { id: run.errandDone.id, pay: run.errandDone.pay } }) : n; };
  X.recall = q => { const r = recall(q), e = isObj(q) && q.errand; if (isObj(e) && has(e.id)) { const j = J[e.id]; r.errandDone = { id: j.id, name: j.name, icon: j.icon, text: j.done, pay: whole(e.pay), door: j.door, who: D.enemies[E.get(j.door).who].name }; } return r; };
  M.invalidate();
})(typeof window !== 'undefined' ? window : globalThis);
