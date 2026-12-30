/* Marrowdeep tricks: what some of the late ones do besides hitting. Words and numbers are in js/data/tricks.js, the signs in js/gfx/late-art.js, the plates and lines in js/ui/hud.js.
   Two kinds of people know one: those of the deep places whose definition says so (trick: 'id'), and from floor 60 on now and then one of an ordinary crowd, the old hand.
   Everything is kept in here for one fight and is undone when he falls or the fight is over. Nothing goes into the save except that a line has been read (seenTips, js/ui/hud.js).

   THE RULES THAT HOLD FOR ALL OF THEM (tools/tricks-test.js):
     - somebody can always be hit. As soon as everybody who stands is out of reach, whoever is so by a trick comes out at once. Nobody is out of reach by a trick for longer than a few seconds.
     - never for a boss, a warden, somebody with an office, an errand or a pace of his own, nor on a landing.
     - what he takes he takes for the fight: the boon is laid aside and laid back (api.lend), the ability only waits.
     - his clock is his own (e._tm), so a stun stops it and cold slows it.
   On the enemy: trick (the id), did (how often it came off), tell (what the sign says: how far he has counted). On the run: lent = { boon: uid }. On an ability: hid. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA, K = MD.Tricks = {}, T = D.tricks, R = D.trickRules, LEND = new Set(R.LEND);
  const FRIENDS = new Set(['swap', 'behind', 'share', 'late', 'up', 'heir']);       // no use to somebody who is alone

  /* who may know one at all */
  K.fit = e => !!e && !e.dead && !e.boss && !e.champion && !e.errand && !e.office && !e._pace;
  /* percent of the crowds on a floor that have an old hand in them. It asks for the floor and for nothing else, so a descent that starts at the top has none for a good while, however deep he has been */
  K.chance = f => (f < R.OLD_HAND.from ? 0 : Math.min(R.OLD_HAND.most, R.OLD_HAND.first + (f - R.OLD_HAND.from) * R.OLD_HAND.step));
  K.lendable = run => Object.keys(run.boons || {}).filter(id => { const b = D.boons[id]; return run.boons[id] > 0 && b && !b.rule && !b.bargain && b.mods && b.mods.length && b.mods.every(m => LEND.has(m[0])); });
  K.hideable = run => run.hero.abilities.filter(a => a._d && a._d.kind !== 'heal' && a.cdMax > 0);
  /* js/sim.js, when it is over: did a trick of the one who did it have a part in it? */
  K.part = (run, by) => (by && by.trick && by.did > 0 && T[by.trick] ? by.trick : null);

  function teach(e, id) { const t = T[id]; e.trick = id; e.did = 0; e.hp *= t.hp; e.maxHp *= t.hp; e.dmg *= t.dmg; }
  function forget(e) { const t = T[e.trick]; e.trick = null; e.hp /= t.hp; e.maxHp /= t.hp; e.dmg /= t.dmg; }
  K.teach = teach;
  const knows = e => (e._d && Object.prototype.hasOwnProperty.call(T, e._d.trick || '') ? e._d.trick : null), life = e => e.hp / e.maxHp;

  function attach(run, api) {
    let wise = [];                                       // those of this fight who know one: { e, id, was, wait, ... }
    const landing = () => !!(run.deep && run.deep.landing);
    const can = (id, n) => (id === 'borrow' ? K.lendable(run).length > 0 : id === 'hide' ? K.hideable(run).length > 0 : !FRIENDS.has(id) || n > 1);

    function floor() {
      wise = []; run.lent = {}; if (landing()) return;
      const crews = new Map(); for (const e of run.enemies) { if (!crews.has(e._pack)) crews.set(e._pack, []); crews.get(e._pack).push(e); }
      for (const crew of crews.values()) {
        for (const e of crew) if (knows(e) && !e.trick && K.fit(e) && can(knows(e), crew.length)) teach(e, knows(e));
        if (run.place || !(K.chance(run.floor) > 0) || crew.length < 2) continue;
        if (crew.some(e => !K.fit(e) || e.trick || e.elite || e.word || e.pose || e.wears || e._near || e._reward !== 1)) continue;      // they have something on already
        if (!api.rng.chance(K.chance(run.floor))) continue;
        const l = Object.keys(T).filter(id => can(id, crew.length)); teach(api.rng.pick(crew), api.rng.pick(l));
      }
    }

    function fight(pack) {
      wise = []; if (landing()) return;
      const here = pack.filter(e => !e.dead), host = here.length > 1 && here.every(e => (e.trick || K.fit(e) && knows(e)) === 'late') ? here[0] : null; if (host && host.trick) forget(host);      // a crowd that is late to the last man is not late: one of them is there on time
      for (const e of pack) {
        if (e === host) continue;
        if (e.trick && (!K.fit(e) || e.trick === 'late' && (e.idle > 0 || e.phased || e.pose))) forget(e); else if (!e.trick && knows(e) && K.fit(e) && !(knows(e) === 'late' && (e.idle > 0 || e.phased || e.pose)) && can(knows(e), pack.length)) teach(e, knows(e));      // whoever came by a meeting has not been asked yet, and nobody is late who was caught at something (js/scenes.js)
        if (!e.trick) continue; const w = { e, id: e.trick, was: 0, wait: 0 }; wise.push(w); if (BEGIN[w.id]) BEGIN[w.id](w, pack);
      }
    }

    /* it came off */
    function done(w, word) { w.e.did = (w.e.did || 0) + 1; const t = T[w.id]; api.emit('trick', { id: w.id, uid: w.e.uid, word: word || t.word, line: t.first }); }
    const others = (w, f) => api.act().filter(o => o !== w.e && (!f || f(o)));
    const great = e => e.boss || e.champion || e.office || e._pace || e.errand;
    const open = (x, y) => { const M = api.map(); return M.cells[Math.floor(y) * M.w + Math.floor(x)] === 0; };
    /* a spot further out in the same direction, if there is floor all the way */
    function out(h, k) { const [x, y] = api.stand(), dx = h.x - x, dy = h.y - y; for (let i = 1; i <= 4; i++) { const q = 1 + (k - 1) * i / 4; if (!open(x + dx * q, y + dy * q)) return null; } return { x: x + dx * k, y: y + dy * k }; }
    const away = (e, sec) => { e._phaseT = sec; e.phased = true; e.pose = ''; };      // a pose of his from before the fight is over by now, and must not come back
    /* wherever he is, he can be hit again */
    function emerge(w) {
      const e = w.e; if (!w.away) return; w.away = false; e.phased = false; e._phaseT = 0;
      if (w.id === 'late' || w.id === 'up') e.idle = 0; if (w.home && !e.dead) { api.send(e, w.home.x, w.home.y); w.home = null; }
    }
    function giveBack(w) { if (w.back) { w.back(); w.back = null; delete run.lent[w.boon]; } if (w.a) { w.a.hid = false; w.a = null; } }
    const drop = w => { giveBack(w); w.e.tell = null; if (w.away) emerge(w); };

    const BEGIN = {
      late(w) { const e = w.e, far = out(e.home, 2); w.away = true; e.phased = true; e.idle = Math.max(0.05, R.LATE.away - e.status.stun.t); if (far) { w.home = { x: e.home.x, y: e.home.y }; api.send(e, far.x, far.y, e._slide); } },
      behind(w) { w.wait = R.BEHIND.first; }, borrow(w) { w.wait = 1.2; }, hide(w) { w.wait = R.HIDE.first; }, copy(w) { w.wait = R.COPY.first; }, share(w) { w.wait = 2; },
      count(w) { w.n = 0; w.wait = R.COUNT.beat * 1.5; },
      up(w) { w.e._stay = info => stays(w, info); }
    };
    /* down with somebody left who could help him: js/sim.js asks before it lets him die */
    function stays(w, info) {
      const e = w.e; if (w.used || run.state !== 'combat' || !others(w, o => !lying(o)).length) return false; w.used = w.away = true; w.by = info;
      e.hp = Math.min(e.maxHp * 0.01, 1); e.phased = true; e.pose = ''; e.idle = R.UP.down; e._bleeds.length = e._poisons.length = e._rots.length = 0; e._burn = null; for (const k in e.status) { e.status[k].n = 0; e.status[k].t = 0; } return true;
    }
    const held = o => o.status.stun.t > 0 || o.idle > 0;      // whoever cannot lift a finger changes no places either, and nobody lets himself be put into somebody else's hole
    const lying = o => wise.some(w => w.e === o && w.id === 'up' && w.away);

    /* every tick. t: seconds of his own clock since the last one, dt: seconds */
    const STEP = {
      swap(w) {
        const e = w.e; if (w.away) { if (!e.phased) w.away = false; return; } if (w.wait > 0 || life(e) >= R.SWAP.below || e._slide > 0 || held(e)) return;
        const f = others(w, o => !o.phased && !held(o) && !(o._slide > 0) && !great(o) && life(o) > life(e) + 0.1).sort((a, b) => life(b) - life(a))[0]; if (!f) return;
        const a = { x: e.home.x, y: e.home.y }, b = { x: f.home.x, y: f.home.y }; api.send(e, b.x, b.y); api.send(f, a.x, a.y); away(e, R.SWAP.away); w.away = true; w.wait = R.SWAP.wait; done(w);
      },
      behind(w) {
        const e = w.e; if (w.away) { if (!e.phased || w.f.dead || w.f.phased) { emerge(w); w.wait = R.BEHIND.wait; } return; } if (w.wait > 0 || e._slide > 0 || held(e)) return;
        const f = others(w, o => !o.phased && !(o.idle > 0) && !(o._slide > 0)).sort((a, b) => b.hp - a.hp)[0]; if (!f) return;
        const s = out(f.home, 1.4); if (s) { w.home = { x: e.home.x, y: e.home.y }; api.send(e, s.x, s.y); } w.f = f; w.away = true; away(e, R.BEHIND.away); done(w);
      },
      share(w) {
        const e = w.e; if (w.wait > 0 || held(e)) return; const f = others(w, o => !o.phased && !great(o) && life(o) > life(e) + R.SHARE.gap).sort((a, b) => life(b) - life(a))[0]; if (!f) return;
        const k = (e.hp + f.hp) / (e.maxHp + f.maxHp), had = e.hp; e.hp = e.maxHp * k; f.hp = f.maxHp * k; w.wait = R.SHARE.wait; api.emit('mend', { uid: e.uid, from: f.uid, amount: e.hp - had }); done(w);
      },
      borrow(w) {
        if (w.back || w.wait > 0) return; const l = K.lendable(run).filter(id => !run.lent[id]); w.wait = 1e9; if (!l.length) return;
        const id = api.rng.pick(l), back = api.lend(id); if (!back) return; w.back = back; w.boon = id; run.lent[id] = w.e.uid; done(w);
      },
      hide(w, t, dt) {
        if (w.a) { w.a.cd = Math.max(w.a.cd, 0.5); if ((w.left -= dt) <= 0) { giveBack(w); w.wait = R.HIDE.wait; } return; } if (w.wait > 0) return;
        const l = K.hideable(run).filter(a => !a.hid); if (!l.length) return void (w.wait = R.HIDE.wait); w.a = api.rng.pick(l); w.a.hid = true; w.left = R.HIDE.away; w.a.cd = Math.max(w.a.cd, 0.5); done(w);
      },
      copy(w, t) {
        const e = w.e; if (!w.what) return; if (e.status.stun.t > 0) { w.what = null; w.wait = R.COPY.wait; return; } if ((w.in -= t) > 0) return; const q = w.what; w.what = null; w.wait = R.COPY.wait; done(w);
        if (q.kind === 'heal') { e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.1); return; } const own = e.type; e.type = q.type; try { api.strike(e, R.COPY.blow); } finally { e.type = own; }
      },
      late(w) { if (!w.away) return; if (w.e.idle > 0) return; emerge(w); done(w); },
      up(w) {
        const e = w.e; if (!w.away) return; const l = others(w, o => !lying(o)); if (!l.length) { w.away = false; e.hp = 0; e.idle = 0; api.kill(e, w.by || { src: 'hero', type: 0 }, 0); return; }      // of what had put him down
        if (e.idle > 0) return; w.away = false; e.phased = false; e.idle = 0; e.hp = e.maxHp * R.UP.hp; done(w);
      },
      count(w) {
        const e = w.e; if (e.status.stun.t > 0) { w.n = 0; w.wait = R.COUNT.beat; e.tell = null; return; } if (w.wait > 0) return; w.wait += R.COUNT.beat; w.n++; e.tell = w.n; if (w.n < 10) return;
        w.n = 0; w.wait = R.COUNT.beat * 2; done(w); api.strike(e, R.COUNT.blow);
      }
    };

    function tick(dt) {
      if (!wise.length || run.state !== 'combat') return;
      for (const w of wise.slice()) {
        if (run.ended) return; const e = w.e; if (e.dead) continue; const t = Math.max(0, e._tm - w.was); w.was = e._tm; w.wait -= t; if (STEP[w.id]) STEP[w.id](w, t, dt);
      }
      /* nobody left within reach: whoever is hiding comes out */
      if (!run.ended) { const l = api.act(); if (l.length && l.every(o => o.phased)) for (const w of wise) if (w.away && !w.e.dead) { if (w.id === 'late' || w.id === 'up') { w.e.idle = 0; STEP[w.id](w, 0, 0); } else emerge(w); } }
    }

    const learn = q => { for (const w of wise) if (w.id === 'copy' && !w.what && w.wait <= q.slow && !w.e.dead) { w.what = q; w.in = R.COPY.after; } };
    return {
      floor, fight, tick,
      over() { for (const w of wise) drop(w); wise = []; },
      cast(a, echo) { if (!echo && a && a._d && wise.length) learn({ type: a._d.dtype || 'phys', kind: a._d.kind, slow: 0 }); },
      blow(e, raw, info) { if (wise.length && info && info.src === 'hero') learn({ type: 'phys', kind: 'swing', slow: -0.5 }); return raw; },      // no ability for half a second: then it is the spade
      kill(e) {
        const i = wise.findIndex(w => w.e === e); if (i >= 0) { const w = wise[i]; wise.splice(i, 1); drop(w); }
        for (const w of wise) {
          if (w.id !== 'heir' || w.e.dead || (w.got || 0) >= R.HEIR.most) continue; const l = R.HEIR.traits.filter(t => e._f[t] && !w.e._f[t]); w.got = (w.got || 0) + 1;
          if (l.length) w.e._f[api.rng.pick(l)] = true; else w.e._avenge = Math.min(4, (w.e._avenge || 0) + R.HEIR.angry / 0.25); done(w);
        }
      }
    };
  }
  MD.Extras.push({ id: 'tricks', attach });
})(typeof window !== 'undefined' ? window : globalThis);
