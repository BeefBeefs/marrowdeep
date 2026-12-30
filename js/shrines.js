/* Marrowdeep, what a shrine asks and gives. The words are in js/data/shrines.js, the figures in js/gfx/shrine-art.js, the ten old blessings in js/sim.js.
   Who lives in a shrine is decided when the floor is made, so that its figure tells from afar; whether he still fits is looked at when it is prayed to. All dice are its own (api.rng), the words have theirs (api.wordRng).
   MD.Shrines = { fits(god, run, S) -> bool, scaled(mods, k), card(id, S, k) -> a card for an offer, says(id, S, k) -> what it does in one line of plain numbers } */
(function (root) {
  'use strict';
  const MD = root.MD, X = MD.Shrines = {}, D = MD.DATA, G = D.shrines, C = D.shrineCfg;
  const olds = () => (MD.Sim && MD.Sim.SHRINES) || [], old = id => olds().find(s => s.id === id), time = () => (MD.Sim && MD.Sim.tuning.shrineTime) || 90;
  const name = id => (G[id] && G[id].name) || (old(id) || {}).name || 'A shrine', pct = v => +v.toFixed(v < 10 ? 1 : 0) + '%';

  X.fits = function (g, run, S) {
    if (g.kind === 'old') return (g.id !== 'company' || S.minionCount > 0) && (g.id !== 'moon' || run.hero.abilities.length > 0);
    if (g.kind === 'priced') return true;
    const pairs = (D.tree && D.tree.clash) || [];
    return run.floor >= g.from && !(S[g.flag] > 0) && !(MD.Funeral && ((MD.Funeral.now() || {}).without || []).includes(g.flag)) /* the way he was buried keeps it quiet */ && !pairs.some(p => p.includes(g.flag) && S[p[p[0] === g.flag ? 1 : 0]] > 0) && (!MD.Boons || !MD.Boons.can || MD.Boons.can(g.needs, run, S)) /* or it would be ninety seconds of nothing */;
  };
  /* the way js/sim.js does it for the ten: every number times k, nothing below minus sixty */
  X.scaled = (mods, k) => mods.map(m => [m[0], m[1], m[0] === 'minionCount' ? Math.max(1, Math.round(m[2] * k)) : m[2] < 0 ? Math.max(-60, m[2] * k) : m[2] * k]);
  const seconds = (g, k) => (g.kind === 'lender' ? Math.round(g.dur * MD.clamp(k, 1, C.lendMost)) : g.dur || time());
  /* a card for an offer. mods are coloured like those of a boon, desc is the rest of it */
  X.card = function (id, S, k) {
    const g = G[id], s = old(id), base = { name: name(id), line: g ? g.line : '' }; k = S.shrinePower * (k || 1);
    if (s) return Object.assign(base, { icon: s.icon, color: '#63d3b4', mods: X.scaled(s.mods, k), desc: (s.heal ? 'Heals ' + pct(Math.min(100, s.heal * k)) + ' of your life at once. ' : '') + 'For ' + time() + ' seconds.' });
    if (g.kind === 'lender') return Object.assign(base, { icon: g.icon, color: '#c79bf0', mods: [[g.flag, 'add', 1]], desc: 'For ' + seconds(g, k) + ' seconds.' });
    return Object.assign(base, { icon: g.icon, color: '#e0a860', mods: X.scaled(g.mods, k).concat(g.price), desc: g.says && (g.rule === 'later' || g.rule === 'three' || g.rule === 'next') ? g.says : (g.rule === 'candle' ? g.says + ' ' : '') + 'For ' + seconds(g) + ' seconds.' + (g.rule === 'crowds' ? ' ' + g.says : '') });
  };
  X.says = function (id, S, k) { const c = X.card(id, S, k), t = c.mods.map(m => MD.Stats.text(m).replace(/^n/, 'N')); return t.length ? t.join(', ').replace(/\.$/, '') + '. ' + c.desc : c.desc; };

  function attach(run, api) {
    const rooms = new Map();                 // prop -> { ids: [god, or two], other: the second figure }
    let twice = 1, crowds = 0, more = 0, late = null, said = null;
    const roll = (kind, not) => { const l = Object.keys(G).filter(id => G[id].kind === kind && !(not && (not === id || G[not].look === G[id].look)) && X.fits(G[id], run, api.S())); return l.length ? api.rng.pick(l) : null; };
    const anyOf = () => { let r = api.rng() * 100; for (const k in C.odds) if ((r -= C.odds[k]) < 0) return roll(k) || roll('old'); return roll('old'); };
    const newOne = not => { const a = api.rng.chance(50) ? ['lender', 'priced'] : ['priced', 'lender']; return roll(a[0], not) || roll(a[1], not) || roll('priced'); };
    const out = p => { if (p && p.look && !/_out$/.test(p.look)) p.look += '_out'; };

    /* a second one beside the first, on the same cell: nobody has to walk round it and nothing new is in the way */
    function second(M, p, id) {
      const a = p.ang || 0, dx = -Math.sin(a) * 0.35, dy = Math.cos(a) * 0.35, q = { id: M.props.reduce((n, o) => Math.max(n, typeof o.id === 'number' ? o.id : 0), 0) + 1, type: 'shrine', x: p.x + dx, y: p.y + dy, ang: p.ang, state: 'ready', look: G[id].look };
      p.x -= dx; p.y -= dy; M.props.push(q); return q;
    }
    function floor(M) {
      rooms.clear();
      for (const g of M.goals) {
        const p = g.prop; if (g.type !== 'shrine' || !p || p.state === 'used') continue;
        const two = run.floor >= C.pairFrom && api.rng.chance(C.pair), a = two ? roll('old') : anyOf(), b = two && a ? newOne(a) : null, r = { ids: b ? [a, b] : [a], other: null };
        if (!a) continue; p.look = G[a].look; if (b) r.other = second(M, p, b); rooms.set(p, r);
      }
    }

    /* ---------- what they give ---------- */
    function three(k) { const l = api.rng.shuffle(olds().filter(s => s.id !== 'company' && !run.hero.buffs.some(b => b.id === 'shrine_' + s.id) /* never a weaker one over the one he has */ && X.fits(G[s.id] || { kind: 'old', id: s.id }, run, api.S())).map(s => s.id)); for (const id of l.slice(0, G.wrongsaint.n)) api.bless(id, k * G.wrongsaint.part); }
    const drop = id => { if (run.hero.buffs.some(b => b.id === 'shrine_' + id)) api.drop('shrine_' + id); };
    function answer(p, id, words) {
      const g = G[id], s = old(id), k = twice, S = api.S(), power = S.shrinePower * k; said = { words, k, what: X.says(id, S, k) }; twice = 1; if (k > 1) drop('nothing');
      try {
        if (s) { api.pray(p, id, k); return; }
        api.answered(p, { id, name: g.name });
        const buff = (mods, t, title) => api.addBuff('shrine_' + id, title || g.name, g.icon, t, mods);
        if (g.kind === 'lender') buff([[g.flag, 'add', 1]], seconds(g, power));
        else if (g.rule === 'three') three(k);
        else if (g.rule === 'next') { twice = g.twice; api.badge('shrine_nothing', g.name, g.icon, 1e6); }      // no seconds on it: it waits as long as he does
        else {
          const gift = X.scaled(g.mods, power); if (g.rule === 'later') { buff(gift, g.dur); late = { t: g.dur, g }; } else buff(gift.concat(g.price), g.dur);
          if (g.rule === 'crowds') { crowds = g.n; more = g.life; }
        }
      } finally { said = null; }
    }
    function shrine(p) {
      const r = rooms.get(p); if (!r || !G[r.ids[0]]) return false; const S = api.S(), ok = id => id && X.fits(G[id], run, S), look = G[r.ids[0]].look;
      if (run.hero.hp < run.hero.maxHp * C.hurt) { answer(p, 'mercy'); dark(p, r); return true; }
      if (r.ids.length > 1 && ok(r.ids[0]) && ok(r.ids[1])) {
        const cards = {}; for (const id of r.ids) cards[id] = X.card(id, S, twice);
        if (api.offer({ kind: 'gods', reason: C.reason, choices: r.ids.slice(), cards, will: r.ids[0], take: i => { answer(i ? r.other : p, r.ids[i], C.other); dark(p, r); } })) return true;
      }
      let id = r.ids.find(ok) || null;       // he has come by its rule in the meantime: somebody else under the same hood
      if (!id) { const l = Object.keys(G).filter(q => G[q].look === look && ok(q)); id = l.length ? api.rng.pick(l) : roll('old'); }
      if (!id) return false; answer(p, id); dark(p, r); return true;
    }
    /* the bowls go out, that of the one he did not ask as well */
    function dark(p, r) { for (const q of [p, r.other]) if (q) { q.type = 'shrineused'; q.state = 'used'; out(q); } }

    /* ---------- and what becomes of it ---------- */
    function tick(dt) {
      if (!late || (late.t -= dt) > 1e-6) return; const g = late.g; late = null;
      api.addBuff('shrine_' + g.id, g.after, g.icon, g.dur, g.price.map(m => m.slice())); const b = run.hero.buffs.find(q => q.id === 'shrine_' + g.id); if (b) b.good = false;
    }
    function struck(e, how, info) {
      if (!(info.dmg > run.hero.maxHp * G.goodcandle.blow) || !run.hero.buffs.some(b => b.id === 'shrine_goodcandle')) return;
      drop('goodcandle'); if (api.live()) api.emit('sight', { x: run.hero.x, y: run.hero.y, id: 'goodcandle', title: G.goodcandle.name, sub: G.goodcandle.out });
    }
    function fight(pack) { if (!crowds) return; crowds--; for (const e of pack) if (!e.dead && !e._pace) { e.hp *= 1 + more; e.maxHp *= 1 + more; } }
    function words(kind, p, d) {
      if (kind !== 'shrine' || !d) return null; const g = G[d.id], w = api.wordRng, any = g && g.kind === 'old' && w() < C.general;
      return { title: d.name, sub: said && said.words || said && said.k > 1 && C.twice || (any || !g ? w.pick(C.lines) : g.line), word: said ? said.what : '' };
    }
    return { floor, shrine, tick, struck, fight, words, _who: p => { const r = rooms.get(p); return r ? r.ids[0] : null; } /* for tools/gods-test.js */ };
  }
  if (G && C) (MD.Extras = MD.Extras || []).push({ id: 'gods', attach });
})(typeof window !== 'undefined' ? window : globalThis);
