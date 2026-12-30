/* Marrowdeep, what his trade does with the dead. Once a floor, when its largest crowd is down, he sees to them in the way of his calling. The picture stays where they fell and one small thing comes of it,
   of another kind for each trade and worth no more than one ordinary enemy of that floor (what is paid in coin: half of one).
   Hangs on to a descent through the joint of js/sim.js (MD.Extras) and works the same with nobody watching. Pictures: js/gfx/trades-art.js (ids trade_...). Line on the Vocations page: MD.Trades.LIST[id].does.
   On props: type 'trade', look the picture, trade the calling, state 'hidden' until it is their turn, at the time of the descent when that is. They lie on the floor from the beginning so that they can be painted in time.
   Bus: 'trade' { id, x, y, line, word, spent, paid }, only when somebody looks. run.raised = { uid, id, family, x, y } while one of them walks along. */
(function (root) {
  'use strict';
  const MD = root.MD, cfg = MD.cfg, FOREVER = 1e6;
  const T = {
    most: 5,                  // so many things on the floor and no more
    end: 0.9,                 // seconds after somebody's death before anything stands where he fell: js/gfx/endings.js is through by then
    apart: 0.1,               // and between one of a row and the next, and before the first: a board of cards comes first
    aside: 0.24, off: 2.5,     // where a phone still shows it: radians from where he looks, tiles from where he stands
    room: 0.8,                // nearer than this to a big thing (six tenths of it for a small one) whoever is still falling has to be down first
    gap: 0.4,                 // how far from his way out everything keeps, in tiles
    rage: [3, 2], cost: 4, low: 10,      // blows, times as hard; percent of his life it costs, and below which it costs none
    sit: 6, study: 1.5, late: 1.5,      // percent of his life; ordinary kills’ worth of experience; seconds the next crowd stands about
    pay: 0.5,                 // marrow for the gravedigger, gold for the cutpurse, in ordinary kills of that floor
    bill: 0.25, bills: 10,    // the same on one bill, of marrow and again of gold; how many may be out at once
    word: 5                   // a line the first time, then every so many floors
  };
  /* look: his pictures, taken in turn. lay: how they lie. does: what the card says after 'Afterwards:' */
  const LIST = {
    gravedigger: { look: ['trade_grave', 'trade_grave_b', 'trade_grave_c'], lay: 'row',
      does: 'buries them in a row, each under a little board, and keeps the marrow they still had on them. It comes to half a kill.',
      lines: ['Buried in a row. Habit.', 'Six feet would take all day. They get two.', 'Dug, filled and patted flat. No charge.', 'The boards are blank. You did not catch the names.', 'Finally, some proper work.'] },
    hedgeknight: { look: ['trade_laid', 'trade_laid_b'], lay: 'ranks', badge: ['Manners', 'shield'],
      does: 'lays them out with their arms crossed and salutes. The next ordinary blow that would have landed does not.',
      lines: ['Arms crossed, feet together. Somebody has to have manners.', 'You salute. Nobody salutes back, which is correct.', 'Laid out by rank. You guessed the ranks.', 'They fought badly. They lie very well.'] },
    cutpurse: { look: ['trade_pockets', 'trade_pockets_b', 'trade_pockets_c'], lay: 'each',
      does: 'goes through their pockets. Half a kill’s worth of gold, and one more chance of a find.',
      lines: ['Pockets inside out. They will not miss the lint.', 'They cannot take it with them. You can.', 'You leave them the buttons. You are not an animal.', 'One of them had a sandwich. Had.'] },
    ashwitch: { look: ['trade_pyre'], lay: 'one', badge: ['Embers up the sleeve', 'embers'],
      does: 'burns them on one low fire and keeps the embers. The next ability that does harm comes twice, for the price of one.',
      lines: ['Warm at last, all of them.', 'One fire for everybody. Wood is dear.', 'It burns low and smells of regret.', 'You keep the embers up your sleeve. It is a special sleeve.'] },
    bonecaller: { look: ['trade_circle'], lay: 'one', badge: ['Somebody walks along', 'skull'],
      does: 'has the biggest of them get up again. It walks along and fights until the next fight is over. If you keep no company, it leaves you its marrow instead.',
      lines: ['The big one gets up. Only resting, it says.', 'You whistle. One of them still knows the tune.', 'It walks badly. So do you.', 'Up you get. There is work.'] },
    flagellant: { look: ['trade_kneeler'], lay: 'one', badge: ['The last blow', 'blood'],
      does: 'kneels and lets them have the last blow. It costs a little life, never the last of it, and the next three blows land twice as hard.',
      lines: ['They get the last blow. You asked nicely.', 'You kneel. It hurts about as much as hoped.', 'One between them. One each would have been greedy.', 'You feel much worse. Good.'] },
    lamplighter: { look: ['trade_candle', 'trade_candle_b', 'trade_candle_c'], lay: 'each', badge: ['Pencilled in', 'map'],
      does: 'puts a candle beside each of them and pencils in the next floor by their light. The map is there from the start, and no trap on it catches you.',
      lines: ['A candle each. Nobody should be dead in the dark.', 'Good light to draw by. You pencil in the next floor.', 'The next floor is on the map. The stains are wax.', 'They burn for an hour. Nobody has complained yet.'] },
    tollkeeper: { look: ['trade_bill'], lay: 'one', badge: ['Bills out', 'scales'],
      does: 'leaves the bill on the top one. The next elite, warden or boss to fall pays it in marrow and gold, half a kill’s worth in all. Unpaid bills add up.',
      lines: ['You leave the bill on the top one. Somebody important will read it.', 'Itemised. The floor was extra.', 'Payable on sight, by whoever is in charge.', 'Burial not included. It says so at the bottom.'],
      paid: ['The bill is paid. The payer will not need a receipt.', 'Settled in full, from an inside pocket.', 'Somebody had read the bill, and had it ready.'] },
    pallbearer: { look: ['trade_bier'], lay: 'one',
      does: 'puts them all in one coffin and has a sit on the lid. It gives back 6% of a life.',
      lines: ['They share. They will not notice.', 'You sit down on the lid. Everybody waits.', 'It is a tight fit. It always was for somebody.', 'A short rest, on people who are having a long one.'] },
    embalmer: { look: ['trade_jar', 'trade_jar_b', 'trade_jar_c'], lay: 'each', badge: ['Everything laid out', 'vial'],
      does: 'draws off a jar from each, writes a label, and lays the tools out again. The next fight begins with every ability ready and all the mana.',
      lines: ['A jar each. The labels say what, not who.', 'They will keep. Longer than you will.', 'You wipe the tools and lay them out in order.', 'Best kept somewhere cool. Everywhere here is.'] },
    resurrectionist: { look: ['trade_barrel'], lay: 'one',
      does: 'sends the best of them up in a barrel, to the medical school. They write back what they found. You learn as much from it as from one and a half kills.',
      lines: ['Marked as pickled fish. The school knows.', 'This way up. It hardly matters by now.', 'Off to the medical school. Somebody in there got in after all.', 'They pay by the inch. You sent a tall one.'] },
    understudy: { look: ['trade_curtain'], lay: 'one', badge: ['In somebody’s coat', 'mask'],
      does: 'draws a small curtain over them, takes a bow, and leaves in the coat of the largest. The next crowd takes you for one of theirs, and starts a second and a half late.',
      lines: ['You take a bow. Nobody gets up.', 'Curtain. The coat is warm. It is best not to think about it.', 'They died well. You make a note of how.', 'You know his part now. It was mostly shouting.'] }
  };
  const HARM = { strike: 1, bolt: 1, nova: 1, dot: 1 }, has = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(LIST, id), told = {};
  MD.Trades = { tuning: T, LIST, has };

  /* ================================================================ where the things go */
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
  /* roughly the way he is going to take from here: straight through the room, then cell by cell */
  function wayOut(M, x, y) {
    const flood = MD.MapGen && MD.MapGen.flood; if (!flood) return []; const w = M.w, cx = Math.floor(x), cy = Math.floor(y), near = flood(M, cx, cy); let to = M._exitCell, far = 1e9;
    for (const g of M.goals) { const v = g.done ? -1 : near[g.cell[1] * w + g.cell[0]]; if (v >= 0 && v < far) { far = v; to = g.cell; } } if (!to) return [];
    const d = flood(M, to[0], to[1]), l = [], room = M._rid[cy * w + cx]; let a = cx, b = cy, last = [x, y];
    for (let k = 0; k < 14 && d[b * w + a] > 0; k++) { const q = d[b * w + a] - 1; for (let i = 0; i < 4; i++) if (d[(b + DY[i]) * w + a + DX[i]] === q) { a += DX[i]; b += DY[i]; break; } if (room >= 0 && M._rid[b * w + a] === room && !l.length) last = [a + 0.5, b + 0.5]; else l.push([a + 0.5, b + 0.5]); }
    const n = Math.max(1, Math.ceil(Math.hypot(last[0] - x, last[1] - y) / 0.2)); for (let i = 0; i <= n; i++) l.push([x + (last[0] - x) * i / n, y + (last[1] - y) * i / n]); return l;
  }
  const clear = (l, x, y, gap) => l.every(q => Math.hypot(q[0] - x, q[1] - y) >= gap);
  function free(M, x, y, m) {
    for (let k = 0; k < 4; k++) { const a = Math.floor(x + (k & 1 ? m : -m)), b = Math.floor(y + (k & 2 ? m : -m)); if (a < 0 || b < 0 || a >= M.w || b >= M.h || M.cells[b * M.w + a] || M._blocked[b * M.w + a]) return false; }
    return M.props.every(p => p.state === 'hidden' || Math.hypot(p.x - x, p.y - y) >= 0.5);
  }
  const open = (M, x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.12); for (let i = 1; i < n; i++) if (M.cells[Math.floor(y0 + (y1 - y0) * i / n) * M.w + Math.floor(x0 + (x1 - x0) * i / n)]) return false; return true; };
  /* [deeper into the room, to the side] */
  const ROWS = {
    row: n => Array.from({ length: n }, (_, i) => [0, (i - (n - 1) / 2) * 0.5]),
    ranks: n => Array.from({ length: n }, (_, i) => [(i >> 1) * 0.42, n % 2 && i === n - 1 ? 0 : (i % 2 - 0.5) * 0.84])
  };
  /* spots for n things of this kind: near where they fell, on open floor, out of his way if there is room, and rather where he looks (ang) than beside him: a phone shows a narrow piece of the room, and in half a second he has turned away.
     fell: [x, y] of the dead. hot(x, y): is somebody still falling just there. Always as many as were asked for */
  function layOut(M, lay, n, fell, x, y, ang, hot) {
    let cx = 0, cy = 0; for (const q of fell) { cx += q[0] / fell.length; cy += q[1] / fell.length; } const l = Math.hypot(cx - x, cy - y) || 1, fx = (cx - x) / l, fy = (cy - y) / l, way = wayOut(M, x, y), wide = lay === 'one' ? 0.3 : lay === 'ranks' ? 0.24 : 0.2;
    const next = way.reduce((g, q) => { const d = Math.hypot(q[0] - x, q[1] - y); return d > 1 && d < g[2] ? [q[0], q[1], d] : g; }, [0, 0, 1e9]), to = next[2] < 1e9 ? Math.atan2(next[1] - y, next[0] - x) : ang, off = (a, b, h) => { const t = Math.atan2(b - y, a - x) - h; return Math.abs(Math.atan2(Math.sin(t), Math.cos(t))); };      // to: which way he turns now
    const stuff = M.props.filter(p => p.state !== 'hidden' && Math.hypot(p.x - x, p.y - y) < 4), behind = (a, b, d) => stuff.some(p => { const u = ((p.x - x) * (a - x) + (p.y - y) * (b - y)) / d; return u > 0.3 && u < d && Math.abs((p.x - x) * (b - y) - (p.y - y) * (a - x)) / d < 0.4; });      // a table in front of it
    /* what is wrong with a place. Below 0: it is none */
    const wrong = (a, b) => {
      const d = Math.hypot(a - x, b - y); if (d <= 0.9 || !free(M, a, b, wide) || !open(M, x, y, a, b)) return -1;
      return Math.max(0, off(a, b, ang) - T.aside) * 2 + Math.max(0, off(a, b, to) - T.aside) * 2 + Math.max(0, 2 - d) * 0.8 + (hot && hot(a, b) ? 0.5 : 0) + (behind(a, b, d) ? 0.6 : 0) + (clear(way, a, b, T.gap) ? 0 : clear(way, a, b, 0.2) ? 0.5 : 1.2);
    };
    if (ROWS[lay]) {
      const form = ROWS[lay](n); let best = null, least = 1e9;
      for (const turn of [0, 0.4, -0.4, 0.8, -0.8, 1.57]) for (const u of [0, 0.3, -0.3, 0.6, 0.9]) for (const v of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6]) {
        let cost = (Math.abs(u) + Math.abs(v) + Math.abs(turn)) * 0.5; if (cost >= least) continue; const c = Math.cos(turn), s = Math.sin(turn), ax = fx * c - fy * s, ay = fy * c + fx * s, spots = form.map(([p, q]) => [cx + fx * u - fy * v + ax * p - ay * q, cy + fy * u + fx * v + ay * p + ax * q]);
        for (const q of spots) { const w = wrong(q[0], q[1]); if (w < 0) { cost = 1e9; break; } cost += w / n; } if (cost < least) { best = spots; least = cost; }
      }
      if (best) return best;
    }
    const out = [];      // one for all, one each, or no room for a row: every one looks for itself
    for (let i = 0; i < n; i++) {
      const [a, b] = lay === 'one' ? [cx, cy] : fell[i % fell.length]; let got = null, least = 1e9;
      for (let r = 0; r <= 7; r++) for (let k = 0; k < (r ? 12 : 1); k++) { const p = a + Math.cos(k * Math.PI / 6 + r) * r * 0.2, q = b + Math.sin(k * Math.PI / 6 + r) * r * 0.2; if (r * 0.15 >= least) continue; const w = wrong(p, q); if (w < 0) continue; const cost = r * 0.15 + w + (clear(out, p, q, 0.42) ? 0 : clear(out, p, q, 0.28) ? 0.6 : 3); if (cost < least) { least = cost; got = [p, q]; } }
      out.push(got || [a, b]);
    }
    return out;
  }
  MD.Trades.layOut = layOut;

  /* ================================================================ the descent */
  function attach(run, api) {
    if (!has(api.vocation)) return null; const hero = run.hero, owed = { guard: false, rage: 0, fire: false, up: null, map: false, bills: 0, tools: false, coat: false };
    let crowd = null, who = '', things = [], fell = [], mine = false, due = null;      // crowd: which one it is going to be. mine: that is the fight going on
    const badge = (id, n) => { const b = LIST[id].badge; api.badge('trade_' + id, b[0], b[1], FOREVER); if (n) { const q = hero.buffs.find(o => o.id === 'trade_' + id); if (q) q.stacks = n; } }, drop = id => api.drop('trade_' + id);
    function line(key, l, odds) { if (!api.live() || told[key] && !(api.wordRng() * odds < 1)) return ''; told[key] = true; return MD.Things && MD.Things.say ? MD.Things.say('trade ' + key, l, api.wordRng, l.length - 1) : l[0]; }

    /* the largest that is still standing. A boss has an end of his own and is nobody's to bury; at a landing he is a guest */
    function largest() {
      const by = new Map(); if (run.deep && run.deep.landing) return null; for (const e of run.enemies) if (!e.dead && e._pack >= 0) { const c = by.get(e._pack) || { pack: e._pack, n: 0, hp: 0, x: 0, y: 0, boss: false }; c.n++; c.hp += e.maxHp; c.x += e._x; c.y += e._y; c.boss = c.boss || e.boss; by.set(e._pack, c); }
      let best = null; for (const c of by.values()) if (!c.boss && (!best || c.n > best.n || c.n === best.n && c.hp > best.hp)) best = c; return best;
    }
    /* his own calling, and every other floor the one he has in the evenings (js/exhume.js) */
    function turn() { const two = run.floor % 2 === 0 && MD.Exhume && MD.Exhume.jobs && MD.Meta && (MD.Meta.save === api.save || run.guest /* a copy of it, js/guest.js */) ? MD.Exhume.jobs() : null; return two && has(two.id) && two.id !== api.vocation ? two.id : api.vocation; }

    /* one small thing each. x, y: where they lie */
    const DOES = {
      gravedigger(x, y) { api.gainMarrow(cfg.marrowPerKill(run.floor) * T.pay, x, y); },
      hedgeknight() { owed.guard = true; badge('hedgeknight'); },
      cutpurse(x, y) { api.gainGold(cfg.goldPerKill(run.floor) * T.pay); api.rollLoot('normal', x, y); },
      ashwitch() { owed.fire = true; badge('ashwitch'); },
      bonecaller(x, y, l) { const e = l.reduce((a, b) => (b.maxHp > a.maxHp ? b : a)); const n = hero.minions.length; owed.up = api.follow(FOREVER, 0);
        if (hero.minions.length > n) { run.raised = { uid: e.uid, id: e.id, family: e.family, x: e._x, y: e._y }; badge('bonecaller'); } else { owed.up.t = 0; owed.up = null; api.gainMarrow(cfg.marrowPerKill(run.floor) * T.pay, x, y); }      // he keeps no company, or has as much as he can keep
      },
      flagellant() {
        const d = Math.min(hero.hp - hero.maxHp * T.low / 100, hero.maxHp * T.cost / 100); owed.rage = T.rage[0]; badge('flagellant', owed.rage);
        if (d > 0) { hero.hp -= d; hero.lastHit = run.time; if (run.took) run.took.gave += d / hero.maxHp; api.count('dmgTaken', d / hero.maxHp * 100); }      // as when he gives some away in a meeting: nothing here can kill him
      },
      lamplighter() { owed.map = true; badge('lamplighter'); },
      tollkeeper() { owed.bills = Math.min(T.bills, owed.bills + 1); badge('tollkeeper', owed.bills); },
      pallbearer() { api.heal(hero.maxHp * T.sit / 100, 'rest'); },
      embalmer() { owed.tools = true; badge('embalmer'); },
      resurrectionist() { api.gainXp(cfg.xpPerKill(run.floor) * T.study); },
      understudy() { owed.coat = true; badge('understudy'); }
    };
    /* where the one thing for all of them would like to be */
    function ahead(l, at) { let x = 0, y = 0; for (const e of l) { x += e._x / l.length; y += e._y / l.length; } const turn = Math.atan2(y - at[1], x - at[0]) - hero.ang, a = hero.ang + Math.max(-T.aside, Math.min(T.aside, Math.atan2(Math.sin(turn), Math.cos(turn)))), d = Math.max(T.off, Math.min(3, Math.hypot(x - at[0], y - at[1]))); return [at[0] + Math.cos(a) * d, at[1] + Math.sin(a) * d]; }
    function see(l) {
      const M = api.map(), at = api.stand(), one = LIST[who].lay === 'one', n = Math.min(things.length, one ? 1 : l.length), room = one ? T.room : T.room * 0.6, cold = one ? l.filter(e => e.deadT + T.end <= run.time) : [];
      const near = (x, y) => l.reduce((t, e) => (Math.hypot(e._x - x, e._y - y) < room ? Math.max(t, e.deadT) : t), -9), spots = layOut(M, LIST[who].lay, n, one ? [ahead(cold.length ? cold : l, at)] : l.map(e => [e._x, e._y]), at[0], at[1], hero.ang, (x, y) => near(x, y) + T.end > run.time + T.apart);      // whatever has room beside those who are still falling need not wait for them
      spots.forEach((s, i) => { const p = things[i]; p.x = s[0]; p.y = s[1]; p.at = Math.max(run.time + (i + 1) * T.apart, near(s[0], s[1]) + T.end); });
      due = { id: who, l: things.slice(0, n), x: spots.reduce((a, s) => a + s[0] / n, 0), y: spots.reduce((a, s) => a + s[1] / n, 0), told: false }; things = []; DOES[who](due.x, due.y, l);
    }

    return {
      floor(M) {
        due = null; things = []; fell = []; mine = false; crowd = largest(); who = turn(); drop('lamplighter');
        if (owed.map && !(run.deep && run.deep.landing)) {      // what he pencilled in on the floor above
          owed.map = false; const b = LIST.lamplighter.badge; api.addBuff('trade_lamplighter', 'On the map', b[1], FOREVER, [['trapDodge', 'add', 100]]);
          if (M.seen) M.cells.forEach((c, i) => { if (!c) for (let k = 0; k < 9; k++) { const j = i + (k / 3 | 0) * M.w - M.w + k % 3 - 1; if (j >= 0 && j < M.seen.length) M.seen[j] = 1; } });
        } else if (owed.map) badge('lamplighter');
        if (!crowd) return; const d = LIST[who], n = d.lay === 'one' ? 1 : T.most /* somebody may bring others */, id = M.props.reduce((a, p) => Math.max(a, +p.id || 0), 0);
        for (let i = 0; i < n; i++) { const p = { id: id + 1 + i, type: 'trade', trade: who, look: d.look[i % d.look.length], state: 'hidden', x: crowd.x / crowd.n, y: crowd.y / crowd.n, ang: 0, at: 0 }; things.push(p); M.props.push(p); }
      },
      fight(pack) {
        mine = !!crowd && pack.some(e => e._pack === crowd.pack);
        if (owed.tools) { owed.tools = false; drop('embalmer'); for (const a of hero.abilities) a.cd = 0; hero.mana = Math.max(hero.mana, hero.manaMax); }
        const l = owed.coat ? pack.filter(e => !e.dead && !e.boss && !e.champion) : [];      // whoever is in charge knows his people: then he keeps the coat for the next ones
        if (l.length) { owed.coat = false; drop('understudy'); for (const e of l) e.idle = Math.max(e.idle || 0, T.late); api.emit('trade', { id: 'understudy', x: l[0]._x, y: l[0]._y, spent: true, word: 'one of theirs' }); }
      },
      kill(e) {
        if ((mine || crowd && e._pack === crowd.pack /* some give up before it begins: Known around here, js/exhume.js */) && !e.leaves) fell.push(e);      // whoever kneels is not dead (js/again.js)
        if (owed.bills && (e.boss || e.champion || e.elite)) {
          const n = owed.bills, f = run.floor; owed.bills = 0; drop('tollkeeper'); api.gainMarrow(cfg.marrowPerKill(f) * T.bill * n, e._x, e._y); api.gainGold(cfg.goldPerKill(f) * T.bill * n);
          api.emit('trade', { id: 'tollkeeper', x: e._x, y: e._y, paid: n, word: 'bill paid', line: line('paid', LIST.tollkeeper.paid, 2) });
        }
      },
      over() {
        if (owed.up) { owed.up.t = 0; owed.up = null; run.raised = null; drop('bonecaller'); }
        if (!mine) return; mine = false; const l = fell; fell = []; crowd = null;
        if (l.length) see(l); else crowd = largest();      // they were talked round, or let go: then it is the next largest
      },
      tick() {
        if (!due) return; let left = false; for (const p of due.l) if (p.state === 'hidden') { if (run.time < p.at - 1e-9) { left = true; continue; } p.state = ''; if (!due.told) { due.told = true; api.emit('trade', { id: due.id, x: due.x, y: due.y, line: line(due.id, LIST[due.id].lines, T.word) }); } }
        if (!left) due = null;
      },
      cast(a, echo) { if (echo || !owed.fire || run.state !== 'combat' || !HARM[a._d && a._d.kind] || !api.act().length) return; owed.fire = false; drop('ashwitch'); api.invoke(a, true); },
      blow(e, raw, info) { if (!owed.rage || info.src !== 'hero') return raw; owed.rage--; if (owed.rage) badge('flagellant', owed.rage); else drop('flagellant'); return raw * T.rage[1]; },
      bear(e, dmg, info) {
        if (!owed.guard || info.heavy || info.again || info.blocked || !(dmg > 0)) return dmg; owed.guard = false; drop('hedgeknight');
        api.emit('trade', { id: 'hedgeknight', x: e._x, y: e._y, spent: true, word: 'after you' }); return 0;
      }
    };
  }
  (MD.Extras = MD.Extras || []).push({ id: 'trades', attach });
})(typeof window !== 'undefined' ? window : globalThis);
