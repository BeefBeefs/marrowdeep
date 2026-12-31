/* Marrowdeep: one ordinary crowd in six is caught at something, and some of the others have a guest from elsewhere. Words and seating are in js/data/scenes.js and js/data/strays.js.
   Hangs on to a descent through MD.Extras (js/sim.js), throws dice of its own and is the same descent whether anybody watches or not.

   THE ONE RULE: a scene changes the order of things, never the price. A crowd that is asleep, late or queueing hits for fewer seconds, so it hits harder, by one factor for everybody.
     Pace: he needs 2.5 s for each of them at their average life, weakest first.   Threat: damage a blow x blows a second x the seconds in which they are struck, over all of them.
     Scenes.weigh plays the crowd twice on paper at that pace, once as it was and once by the rules of the scene (the very same functions that run in the real fight), and the factor is threat before / threat after.
     Example, three alike who are photographed: 2.5 + 5 + 7.5 = 15 s of blows. Holding still takes min(2, 7.5 / 4) = 1.875 s, but a blow ends it for the one he hits, so 1.875 off each of the other two: 11.25 s, factor 1.33.
     It has to lie between 0.85 and 1.35. Above that the waiting is cut short until it fits, below it (or if nothing helps) they do something else. Life and pay are only ever moved between them, and there are as many chances of a find.
     The quarrel is the exception: two of them have already lost 15%, and the threat is weighed with the shorter fight.
   Whoever waits lets go by the clock at the latest: e.idle runs out by itself in js/sim.js and takes e.phased with it, so nobody is left lying if something here fails.

   For others: MD.Scenes.weigh(id, crew) -> { id, wait, k, before, after, crew, out } or null, MD.Scenes.force = 'cards' (or 'stray', or 'none') for whoever wants to look at one.
   Bus 'scene' { id, word, line, uids } when a fight begins. line is '' after the first time in a descent. A guest is id 'stray', uids is only him. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA, S = MD.Scenes = { force: '' };
  const T = S.tuning = {
    odds: [0, 9, 14, 45], since: 3, floor: 3,       // percent of the crowds of one, two, three and more: 1 in 6 of all of them. Three are rare and half of the scenes need them; how many others lie between two of a kind; the first floor with any of it
    near: 2.3,                                      // tiles: they are busy and notice him later than others do (3.2)
    share: 2.5, open: 2, part: 0.25, long: 8,       // seconds for one of them; an opening is this long or that part of the whole; how long the patient ones wait
    run: 0.7, look: 1, low: 0.85, high: 1.35,
    few: 100 / 3, many: 10, fit: 1.35               // strays: percent of the crowds that are not a scene, in places with four kinds and with eight; how much more than the one he replaces he may be worth
  };
  const TICK = 0.05, has = (o, k) => Object.prototype.hasOwnProperty.call(o || {}, k), sum = (l, f) => { let n = 0; for (const x of l) n += f(x); return n; }, trait = (e, t) => !!(e._f && e._f[t]);

  /* ================================================================ the rules
     c: the crowd in the fight, real or on paper. list: them. lead, last: the first and the last of them. t: seconds since it began, wait: how long an opening lasts here.
     still(m): he does nothing until the wait is over or up(m) is called. away(m): and he cannot be touched either. pause(m): a second for something more important. hit(m): has he lost life?
       share: before the fight, on paper: who has how much life, blows and pay        begin, step (every tick), fell(m): the fight        wait: how long somebody waits, 0 for an opening */
  const each = (c, f) => { for (const m of c.list) if (!m.dead) f(m); }, others = (c, f) => each(c, m => { if (m !== c.lead) f(m); }), alive = c => sum(c.list, m => (m.dead ? 0 : 1));
  /* moves life from the others to one of them, never more than half of what they have */
  const fatten = (list, m, part) => { const rest = sum(list, o => (o === m ? 0 : o.maxHp)), d = Math.min(m.maxHp * part, rest / 2), k = 1 - d / rest; for (const o of list) o.hp = o.maxHp = o === m ? o.maxHp + d : o.maxHp * k; };
  const wakeHit = c => { for (const m of c.list) if (c.held.has(m) && c.hit(m)) c.up(m); };
  const RULES = S.RULES = {
    asleep: { wait: 0, begin: c => each(c, c.still), step: wakeHit },
    dinner: { wait: 0, share: l => fatten(l, l[0], 0.1), begin: c => c.still(c.lead) },
    quarrel: { share: l => { for (const m of l.slice(0, 2)) m.hp *= 0.85; } },
    late: { wait: 0, begin: c => c.away(c.last) },
    notdead: { wait: 0, begin: c => { c.away(c.last); c.whole = sum(c.list, m => m.hp); }, step: c => { if (c.held.size && sum(c.list, m => (m.dead ? 0 : m.hp)) <= c.whole / 2) c.up(c.last); } },
    /* the one on the floor leaves them his life, his blows and his pay */
    before: { out: true, share(l, out) { const h = sum(l, m => m.maxHp), b = sum(l, m => m.dmg * m._speed), kh = 1 + out.maxHp / h, kb = 1 + out.dmg * out._speed / b, w = sum(l, m => m._reward), kw = 1 + out._reward / w; for (const m of l) { m.hp = m.maxHp *= kh; m.dmg *= kb; m._reward *= kw; m._finds = 1; } l[0]._finds = 2; } },
    wake: { wait: T.long, begin: c => c.away(c.last), step: c => { if (c.held.size && alive(c) < 2) c.up(c.last); } },
    /* half of the table is in front of the first */
    cards: { share: l => { const w = sum(l, m => m._reward), rest = w - l[0]._reward; for (const m of l) { m._reward = m === l[0] ? w / 2 : m._reward / rest * w / 2; m._finds = 1; } }, fell: (c, m) => { if (m === c.lead) each(c, c.pause); } },
    /* the weakest are in front, so that he takes them in the order in which they stand */
    queue: { wait: T.long, share: l => { l.sort((a, b) => a.maxHp - b.maxHp); }, begin: c => { const n = c.list.length > 3 ? 3 : 2; c.list.forEach((m, i) => { if (i >= n) c.still(m); }); }, fell: (c, m) => { if (!c.held.has(m)) for (const o of c.list) if (!o.dead && c.held.has(o)) { c.up(o); return; } } },
    door: { wait: 0, begin: c => each(c, c.still), step: c => { if (c.held.size && c.list.some(c.hit)) each(c, c.up); } },
    photo: { wait: 0, share: l => { const s = m => (m._d && m._d.hp) || m.maxHp; l.sort((a, b) => s(b) - s(a)); }, begin: c => each(c, c.still), step: wakeHit },
    /* one blow every two seconds, all of them together. Not for those whose blows leave something behind, burst or come apart: that is counted by the blow */
    choir: { not: ['splitting', 'exploding', 'burning', 'venomous'], share: l => { for (const m of l) { m.dmg *= m._speed / 0.5; m._speed = 0.5; } }, begin: c => each(c, m => { m._atk = 0.15; }) },
    birthday: { share: l => fatten(l, l[0], 0.4), fell: (c, m) => { if (m === c.lead) each(c, c.pause); } },
    lesson: { begin: c => others(c, m => { m.dmg *= 0.8; }), fell: (c, m) => { if (m === c.lead) others(c, o => { o.dmg *= 1.5; }); } }
  };

  /* what the rules may do to somebody. send(m, least): he goes to his place in the fight, running if least says so */
  function course(id, list, wait, send) {
    const r = id ? RULES[id] : {}, held = new Set(), was = new Map(); for (const m of list) was.set(m, m.hp);
    const c = { id, r, list, lead: list[0], last: list[list.length - 1], t: 0, wait, held, lag: 0,
      still: m => { if (!m.dead && wait > 0) { m.idle = wait + c.lag; held.add(m); } }, away: m => { if (m.dead || !(wait > 0)) return; c.still(m); m.phased = true; },
      up: m => { if (!held.delete(m)) return; m.idle = 0; if (m.phased) m.phased = false; if (!m.dead) send(m, id === 'late' ? T.run : 0); },
      pause: m => { m.idle = Math.max(m.idle || 0, T.look); }, hit: m => m.hp < m.maxHp * (1 - 1e-9) };
    return c;
  }
  const begin = c => { if (c.r.begin) c.r.begin(c); if (c.r.fell) for (const m of c.list) if (m.dead) c.r.fell(c, m); };
  const step = c => { if (c.r.step) c.r.step(c); for (const m of c.held) if (m.dead || !(m.idle > 0)) c.up(m); };

  /* ================================================================ the scales */

  /* a crowd on paper, killed at so much life a second. Returns the threat. list is used up */
  S.threat = function (list, id, wait, pace) {
    let threat = 0, target = null; const c = course(id, list, wait, (m, least) => { m._slide = least || 0.3; }); begin(c);
    for (let t = 0; t < 60 && list.some(m => !m.dead); t += TICK) {
      step(c);
      for (const m of list) { if (m.dead) continue; if (m._slide > 0) { m._slide -= TICK; continue; } if (m.idle > 0) { m.idle -= TICK; continue; } threat += m.dmg * m._speed * TICK; }
      for (let left = pace * TICK; left > 0;) {
        if (!target || target.dead || target.phased) { target = null; for (const m of list) if (!m.dead && !m.phased && !(m._slide > 0.12) && (!target || m.hp < target.hp)) target = m; }
        if (!target) break; const d = Math.min(left, target.hp); target.hp -= d; left -= d;
        if (target.hp <= target.maxHp * 1e-9) { target.dead = true; target.hp = 0; if (c.r.fell) c.r.fell(c, target); }
      }
    }
    return threat;
  };
  const paper = m => ({ m, hp: m.maxHp, maxHp: m.maxHp, dmg: m.dmg, _speed: m._speed, _reward: m._reward, _finds: m._finds, _d: m._d, idle: 0, phased: false, dead: false, _slide: 0 }), again = l => l.map(p => Object.assign({}, p, p.m));
  /* crew: enemies, or anything with maxHp, dmg, _speed, _reward. Nothing of theirs is touched: `crew` of the answer are copies in the order of the scene (m: who it is), `out` is the one it does without */
  S.weigh = function (id, crew) {
    const r = RULES[id], d = D.scenes[id] || (D.crowds || {})[id], n = crew.length; if (!r || !d || n < d.n || r.not && crew.some(m => r.not.some(t => trait(m, t)))) return null;
    const copy = l => l.map(p => Object.assign({}, p)), pace = sum(crew, m => m.maxHp) / (T.share * n), long = r.wait || Math.min(T.open, T.share * n * T.part), before = S.threat(crew.map(paper), null, 0, pace);
    for (let o = r.out ? n - 1 : -1; o >= -1; o--) {
      if (r.out && o < 0) return null; const list = crew.filter((m, i) => i !== o).map(paper), out = o < 0 ? null : crew[o]; if (r.share) r.share(list, out);
      const of = w => S.threat(copy(list), id, w, pace), k = w => before / of(w); let wait = r.wait == null ? 0 : long;
      if (wait && k(wait) > T.high) { let lo = 0, hi = wait; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (k(m) > T.high) hi = m; else lo = m; } wait = lo; }
      const after = of(wait), f = before / after; if (!(f >= T.low && f <= T.high)) { if (r.out) continue; return null; }
      for (const p of list) p.dmg *= f; return { id, wait, k: f, before, after: after * f, crew: list, out };
    }
    return null;
  };

  /* ================================================================ where they stand */

  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
  /* the way he will come in: the door of the room that is nearest to where he starts, as a direction from (x, y) */
  function towards(M, room, x, y) {
    const w = M.w, d = new Int16Array(w * M.h).fill(-1), q = [Math.floor(M.start.y) * w + Math.floor(M.start.x)]; d[q[0]] = 0;
    for (let i = 0; i < q.length; i++) for (let k = 0; k < 4; k++) { const n = q[i] + DX[k] + DY[k] * w; if (d[n] < 0 && M.cells[n] === 0 && !M._blocked[n]) { d[n] = d[q[i]] + 1; q.push(n); } }
    let best = null, bd = 1e9; for (const [a, b, k] of M.rooms[room].doors || []) { const v = d[b * w + a]; if (v >= 0 && v < bd) { bd = v; best = [a + 0.5 + DX[k] * 0.5, b + 0.5 + DY[k] * 0.5]; } }
    if (!best) best = [M.start.x, M.start.y]; const l = Math.hypot(best[0] - x, best[1] - y); return l > 0.05 ? [(best[0] - x) / l, (best[1] - y) / l] : [1, 0];
  }
  const free = (M, room, x, y) => { for (let k = 0; k < 4; k++) if (M._rid[Math.floor(y + (k & 2 ? 0.24 : -0.24)) * M.w + Math.floor(x + (k & 1 ? 0.24 : -0.24))] !== room) return false; return !M._blocked[Math.floor(y) * M.w + Math.floor(x)]; };
  const plain = (M, x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.12); for (let i = 1; i < n; i++) if (M.cells[Math.floor(y0 + (y1 - y0) * i / n) * M.w + Math.floor(x0 + (x1 - x0) * i / n)]) return false; return true; };
  S.towards = towards; S.free = free;
  /* { seats: [[x, y]], things: [{ look, x, y }] } or null when the room is too small for it */
  function seating(M, room, d, crew) {
    const r = M.rooms[room], cx = r.cx || r.x + r.w / 2, cy = r.cy || r.y + r.h / 2, [fx, fy] = towards(M, room, cx, cy), taken = [], things = [], seats = []; if (d.seats && crew.length > d.seats.length + (d.last && d.last.seat ? 1 : 0)) return null;      // more of them than there are places
    const put = (u, v, gap) => { for (const k of [1, 0.85, 0.7, 0.55]) { const x = cx + (fx * u - fy * v) * k, y = cy + (fy * u + fx * v) * k; if (free(M, room, x, y) && taken.every(t => Math.hypot(t[0] - x, t[1] - y) >= gap)) { const p = [x, y]; taken.push(p); return p; } } return null; };
    for (const [look, u, v] of d.things || []) { const p = put(u, v, 0); if (!p) return null; if ((M._traps || []).some(t => Math.hypot(t.x - p[0], t.y - p[1]) < 0.5)) return null; things.push({ look, x: p[0], y: p[1] }); }
    const flat = look => look === 'scene_notes' || look === 'scene_rope'; taken.length = 0; for (const t of things) if (!flat(t.look)) taken.push([t.x, t.y]);
    for (let i = 0; i < crew.length; i++) {
      const own = i === crew.length - 1 && d.last && d.last.seat; let p;
      if (own && d.last.pose === 'box') { const x = cx + (fx * own[0] - fy * own[1]), y = cy + (fy * own[0] + fx * own[1]); p = free(M, room, x, y) ? [x, y] : [cx, cy]; if (!free(M, room, p[0], p[1])) return null; } else if (!d.seats || d.last && d.last.pose === 'box' && !own && i === crew.length - 1) p = [crew[i].m._x, crew[i].m._y];
      else p = own ? put(own[0], own[1], 0.3) : put(d.seats[i][0], d.seats[i][1], 0.3);
      if (!p) return null; seats.push(p); if (own && d.last.thing) things.push({ look: d.last.thing, x: p[0], y: p[1] });
    }
    return { seats, things };
  }

  /* ================================================================ the descent */

  (MD.Extras = MD.Extras || []).push({ id: 'scenes', attach(run, api) {
    if (!D.scenes) return null;
    const rng = api.rng, met = new Set(Object.keys(api.save.beasts || {}).filter(id => api.save.beasts[id] > 0)), told = {}, recent = []; let crowds = new Map(), guests = new Map(), cur = null, sway = null;
    const kinds = i => Object.values(D.enemies).filter(e => e.biome === i && !e.boss), opens = i => (MD.biomeFrom ? MD.biomeFrom(i) : i * 10 + 1);

    /* ---------- before he comes ---------- */
    const dress = (e, q) => { if (!q) return; if (q.pose != null) e.pose = q.pose; if (q.wears != null) e.wears = q.wears; };
    /* own: a rare floor on which everybody is caught at the same thing (js/specials.js), and has places of his own for it */
    function stage(M, g, crew, own) {
      const ids = Object.keys(D.scenes).filter(id => crew.length >= D.scenes[id].n && !recent.includes(id) && !(run.place && (id === 'cards' || id === 'before'))), want = own ? [own.scene] : S.force && has(D.scenes, S.force) ? [S.force] : null;      // other places count heads: nobody there may be missing or worth half
      while ((want || ids).length) {
        const l = want || ids, id = own ? l[0] : rng.weighted(l, q => D.scenes[q].n * D.scenes[q].n), d = own ? D.crowds[id] : D.scenes[id]; l.splice(l.indexOf(id), 1);
        const w = S.weigh(id, crew), at = w && own && own.seats && own.seats(M, g.room, w.crew.length), s = own && own.seats ? at && { seats: at, things: [] } : w && seating(M, g.room, d, w.crew); if (!s) continue;
        if (!own) recent.push(id); if (recent.length > T.since) recent.shift();
        if (w.out) run.enemies.splice(run.enemies.indexOf(w.out), 1);
        const list = w.crew.map((p, i) => {
          const e = p.m; e.hp = p.hp; e.maxHp = p.maxHp; e.dmg = p.dmg; e._speed = p._speed; e._reward = p._reward; if (p._finds != null) e._finds = p._finds; e._near = own ? T.near + 0.4 : T.near;
          api.place(e, s.seats[i][0], s.seats[i][1]); dress(e, d); if (!i) dress(e, d.first); if (i === w.crew.length - 1) dress(e, d.last); return e;
        });
        const pid = M.props.reduce((n, p) => Math.max(n, +p.id || 0), 0), things = s.things.map((t, i) => { const p = { id: pid + 1 + i, type: t.look, look: t.look, x: t.x, y: t.y, ang: 0, state: '' }; M.props.push(p); return p; });
        list[0].word = d.word; const c = { id, d, list, wait: w.wait, things, k: w.k, at: null }; crowds.set(g.pack, c); if (id === 'quarrel') sway = { a: list[0], b: list[1], t: 0, x: list[0]._x, y: list[0]._y, u: list[1]._x, v: list[1]._y }; if (own && own.done) own.done(M, g.room, list); return true;
      }
      return false;
    }
    /* somebody he has met before, from a place that opens no deeper than this floor, instead of the first of them */
    function visit(crew) {
      const lead = crew[0], n = crew.length, worth = q => (q.hp || 1) * (q.dmg || 1) * (q.speed || 0.6), rest = crew.slice(1), burst = t => rest.some(e => trait(e, t));
      const l = Object.values(D.enemies).filter(q => {
        const b = D.biomes[q.biome]; if (q.boss || !b || q.biome === run.biome || !has(D.strays, b.id) || !met.has(q.id) || opens(q.biome) > run.floor) return false; const t = q.traits || [];
        return !(t.includes('exploding') && burst('exploding') || t.includes('summoner') && burst('summoner')) && (((q.pack || [1, 1])[1] >= n) || worth(q) <= worth(lead._d) * T.fit);      // one of the great ones does not lead three of the small
      });
      if (!l.length) return; const q = rng.pick(l), e = api.swap(lead, q); if (e) { e.word = D.strayWord; guests.set(e, D.biomes[q.biome].id); }
    }
    function floor(M) {
      crowds.clear(); guests.clear(); cur = sway = null; if (run.floor < T.floor) return;
      if (M.special === 'silent' || M.special === 'queue' || S.force === 'none') return;
      const busy = crew => !crew.length || crew.some(e => e.boss || e.champion || e.elite || e.errand || e.office || e.dead || e._reward !== 1), rare = MD.Specials && MD.Specials.of(M);
      if (rare) { if (rare.scene) for (const g of M.goals) { if (g.type !== 'pack' || g.pack == null) continue; const crew = run.enemies.filter(e => e._pack === g.pack); if (busy(crew) || !stage(M, g, crew, rare)) MD.Specials.settle(rare, M, g.room, crew, api); } return; }
      const b = D.biomes[run.biome], own = b && !b.bottom && !b.area && !run.place ? kinds(run.biome).length : 0, odds = own === 4 || own === 5 ? T.few : own === 8 ? T.many : 0; let snail = MD.Snail && !S.force ? MD.Snail.row(run, api.save) : null;      // once a life they stand aside for somebody (js/snail.js)
      for (const g of M.goals) {
        if (g.type !== 'pack' || g.pack == null) continue; const crew = run.enemies.filter(e => e._pack === g.pack); if (busy(crew)) continue; if (snail && stage(M, g, crew, snail)) { snail = null; continue; }
        if (S.force ? has(D.scenes, S.force) && stage(M, g, crew) : rng.chance(T.odds[Math.min(3, crew.length)]) && stage(M, g, crew)) continue;
        if (S.force ? S.force === 'stray' : odds && rng.chance(odds)) visit(crew);
      }
    }

    /* ---------- when he does ---------- */
    const look = (from, to) => { for (const p of cur.scene.things) if (p.look === from) p.look = p.type = to; };
    /* none of those he had lately, also in the descents before this one (js/heard.js) */
    const line = (id, l) => { if (!api.live() || told[id] || !l.length || !l[0]) return ''; told[id] = 1; return l[MD.Heard && l.length > 1 ? MD.Heard.place(api.save, 'scene:' + id, l.length, api.wordRng) : api.wordRng.int(0, l.length - 1)]; };
    const say = (id, word, text, who) => api.emit('scene', { id, word, line: text, uids: who.map(e => e.uid) });
    function fight(pack) {
      cur = null; for (const e of pack) if (guests.has(e)) { const from = guests.get(e); e.word = ''; guests.delete(e); say('stray', D.strayWord, line('stray:' + from, [D.strays[from]]), [e]); return; }
      let q = null; for (const c of crowds.values()) if (c.list.some(e => pack.includes(e))) q = c; if (!q) return;
      crowds.delete(q.list.find(e => pack.includes(e))._pack); if (sway && q.list.includes(sway.a)) sway = null;
      const rise = e => { e.pose = ''; if (e !== c.last) return; if (q.id === 'wake') look('scene_coffin', 'scene_coffin_empty'); if (q.id === 'notdead') for (const p of q.things) p.state = 'hidden'; };
      const spots = new Map(), at = api.stand(), send = (e, least) => { const s = spots.get(e); rise(e); api.send(e, s[0], s[1], least); };
      const c = course(q.id, q.list, q.wait, send); c.scene = q; cur = c; for (const e of q.list) { spots.set(e, [e.home.x, e.home.y]); c.lag = Math.max(c.lag, e._slide || 0); } c.t = -c.lag; begin(c);
      for (const e of q.list) {
        e.word = ''; if (!c.held.has(e)) { rise(e); continue; } if (e.dead) continue;
        // whoever is busy stays where he is, if that is somewhere he can be reached
        if (q.id === 'late') { const f = far(at); if (f) { e._slide = 0; const s = spots.get(e); api.place(e, f[0], f[1]); e.home.x = s[0]; e.home.y = s[1]; } continue; }
        const d = Math.hypot(e._x - at[0], e._y - at[1]); if (d > 1.05 && d < 3.5 && plain(api.map(), at[0], at[1], e._x, e._y)) e._slide = 0;
      }
      // what stands in front of his nose is pushed back to where he can see over it
      const M = api.map(); for (const p of q.things) { const d = Math.hypot(p.x - at[0], p.y - at[1]), far = p.look === 'scene_rope' || p.look === 'scene_notes' ? 1.5 : 1.9; if (d >= far - 0.1 || d < 0.05) continue; for (const w of [far, far - 0.2, far - 0.4]) { const x = at[0] + (p.x - at[0]) / d * w, y = at[1] + (p.y - at[1]) / d * w; if (w > d && free(M, M._rid[Math.floor(p.y) * M.w + Math.floor(p.x)], x, y)) { p._to = [x, y]; break; } } }
      say(q.id, q.d.word, line(q.id, q.d.lines), q.list);
    }
    /* the far end of the room, by a door if one can be seen from where he stands */
    function far(at) {
      const M = api.map(), i = M._rid[Math.floor(at[1]) * M.w + Math.floor(at[0])]; if (i < 0) return null; let best = null, bd = 1.6;
      const look = (x, y, more) => { const d = Math.hypot(x - at[0], y - at[1]) + more; if (d > bd && !M._blocked[Math.floor(y) * M.w + Math.floor(x)] && plain(M, at[0], at[1], x, y)) { bd = d; best = [x, y]; } };
      for (const [x, y] of M.rooms[i].doors || []) look(x + 0.5, y + 0.5, 2); if (best) return best; const r = M.rooms[i];
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (M._rid[y * M.w + x] === i) look(x + 0.5, y + 0.5, 0); return best;
    }
    return {
      floor, fight,
      tick(dt) {
        if (sway) { sway.t += dt; const p = sway.t * 2.4, k = Math.max(0, Math.sin(p)) * 0.09, on = Math.floor(p / (Math.PI * 2)) % 2, a = on ? sway.b : sway.a, b = on ? sway.a : sway.b, dx = (sway.u - sway.x) * (on ? -k : k), dy = (sway.v - sway.y) * (on ? -k : k); sway.a._x = sway.x; sway.a._y = sway.y; sway.b._x = sway.u; sway.b._y = sway.v; a._x += dx * 2; a._y += dy * 2; b._x += dx; b._y += dy; }      // a shove, and one back
        if (!cur || run.state !== 'combat') return; const c = cur, was = c.t; c.t += dt; step(c); for (const p of c.scene.things) if (p._to) { p.x += (p._to[0] - p.x) * 0.2; p.y += (p._to[1] - p.y) * 0.2; }
        if (c.id === 'photo') { const at = Math.max(0.1, c.wait - 0.2); if (was < at && c.t >= at) look('scene_camera', 'scene_camera_flash'); else if (c.t >= at + 0.3) look('scene_camera_flash', 'scene_camera'); }
      },
      kill(e) { if (!cur || !cur.list.includes(e)) return; if (cur.r.fell) cur.r.fell(cur, e); if (cur.id === 'birthday' && e === cur.lead) look('scene_cake', 'scene_cake_out'); },
      over() { if (cur) look('scene_camera_flash', 'scene_camera'); cur = null; }
    };
  } });
})(typeof window !== 'undefined' ? window : globalThis);
