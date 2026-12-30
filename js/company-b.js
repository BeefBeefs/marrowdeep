/* Marrowdeep, what comes along from a burial, part b: longwake, twice, goodcoat, softground, facedown, crossroads, alive, nostone, halves, unhallowed, pauper, standing. See js/company.js.
   Each of them brings one thing that can be seen and does one small thing about once a floor, worth about one ordinary blow, or a third of what one ordinary enemy pays (tuning). Landings have none of it.
   Everything that counts happens here, by api.rng and api.stand(), watched or not. run.burial = { id, ... } says what there is to see beside the props; js/gfx/company-b.js reads it and decides nothing.
   Props: type 'company', look 'bury_...'. Words go out as the events 'scene' (over a crowd) and 'passing' (the line at the bottom), which only js/ui/hud.js listens to. Nothing of it is in the save. */
(function (root) {
  'use strict';
  const MD = root.MD, C = MD.Company, cfg = MD.cfg, FOREVER = 1e6;
  const T = C.tuningB = {
    pay: 0.3,             // of an ordinary kill of that floor: marrow in the parcel, gold on the ground
    soft: 0.5, blows: 2,  // whoever minds the coat strikes half as hard, so many times
    hard: 2,              // the first blow after a nap
    near: 1.05,           // tiles: so close he picks a thing up
    say: 5                // a line the first time, then on every so manieth floor
  };
  const L = {
    longwake: { brings: 'a plate of ham on each floor, with a card. It gives back what one ordinary blow takes.',
      lines: ['Ham, and a card. Somebody remembers you as no trouble.', 'Ham again. The kind words are on the back.', 'The card says you never said much. The ham agrees.', 'The ham has outlasted most of the guests.'] },
    twice: { brings: 'the outer box, until you fall. Then only the box breaks, and you climb out of the smaller one.',
      lines: ['The outer box came along. You have stopped asking who carries it.', 'The box is here already. It knows a shorter way.'], broke: ['That was the outer box. It had one job.', 'You climb out of the smaller one. It fits better.', 'The second lid goes easier with practice.'] },
    goodcoat: { brings: 'the coat. On each floor somebody admires it, and his first two blows are half as hard.', words: ['Nice coat', 'Is that wool?', 'Very smart'],
      lines: ['He asks for the name of your tailor. It is on a stone by now.', 'You brush off some earth. He watches the cuffs.', 'He does hit you, but never on the lapels.', 'He asks whether you were buried in it. You say it was a quiet affair.'] },
    softground: { brings: 'the moles. Where a floor has traps, one has sunk into the ground before you get there.',
      lines: ['Soft ground. The trap went down before you did.', 'A mole has moved the spikes. He needed the room.', 'Nobody ever thanks the moles. You nod to one.'], none: ['The moles are ahead of you. They usually are.', 'No trap here. The mole looks a little hurt.'] },
    facedown: { brings: 'footprints that point the wrong way. On each floor one of a crowd follows them and is a blow late.', words: ['He went that way', 'I have his trail', 'This way'],
      lines: ['Your own footprints, coming the other way. He follows them.', 'He will find your grave. You are not in.', 'He is a good tracker. It is not his fault.'] },
    crossroads: { brings: 'the stake. The strongest on each floor gets it, as one more blow, and then you put it back.',
      lines: ['Out comes the stake. For a moment nothing whistles.', 'It is a good stake. You lend it, you do not give it.', 'You want it back. He seems attached to it.'], back: ['You put the stake back where it was. It whistles again.', 'Back in it goes. The draught stops.'] },
    alive: { brings: 'the bell on its string. It rings at the first fight of a floor and at ambushes. You get in one more blow.',
      lines: ['The bell above your grave. Nobody up there has ever answered it.', 'It rings upstairs. Down here you are ready.', 'Somebody pulls the string. It may be you.'] },
    nostone: { brings: 'the question who you are. On each floor somebody looks it up, and his first blow hits a neighbour, or nobody.', words: ['And you are?', 'Not on the list', 'One moment'],
      lines: ['He goes through the list twice. You are not on it.', 'No name, no entry. He hits somebody who has one.', 'He asks how it is spelled. You do not know either.', 'There is a line for you on the list. It is empty.'], alone: ['He looks you up while he strikes. The wall takes it badly.', 'One eye on the list, one on you. He misses with both.'],
      hello: ['Do we know each other? One of us should.', 'You are not on the list. Everybody is on the list.', 'Name? No? Then what do I put on the form?', 'I was told to expect somebody. Nobody said who.'] },
    halves: { brings: 'a parcel from the heart on each floor. There is marrow in it, about a third of a kill’s worth.',
      lines: ['From the heart. It has a room in the city now, and a butcher.', 'Another parcel. The heart asks whether you are eating.', 'The heart writes that it is busy. It has sent marrow.', 'Postage unpaid. The heart was never good with money.'] },
    unhallowed: { brings: 'the neighbours. They tip their hats, and trip up one of the strong on each floor. He is down for one blow.', words: ['Mind the step', 'So sorry', 'Good evening'],
      lines: ['A neighbour tips his hat, and leaves his foot where it is.', 'He was sorry about the foot. He was not very sorry.', 'It was a small foot. He made a great deal of it.'], greet: ['They would not have him in the churchyard either. Nice man.', 'A neighbour. He knows you by the wall you lie behind.'] },
    pauper: { brings: 'the boy, ahead of you, in your boots. On each floor he drops a coin: a third of a kill’s gold.',
      lines: ['The boy again. Your boots are too big for him.', 'A coin. So there is a hole in the boots as well.', 'He said amen, and took the boots. It was the usual price.', 'You go in socks. He can be heard a long way off.'] },
    standing: { brings: 'your sleep. You nod off at the start of each floor. Your first blow after it is twice as hard.',
      lines: ['You nodded off between two steps. You got as far as four sheep.', 'Standing up is no way to sleep. You manage.', 'The fifth sheep did not jump. It looked at you.', 'You sleep a little ahead, for later.'] }
  };
  C.wordsB = L; const told = {};

  /* ================================================================ where he is going to walk, and where something can lie beside it */
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], cell = (M, x, y) => Math.floor(y) * M.w + Math.floor(x);
  const open = (M, x, y, m) => { for (let k = 0; k < 4; k++) { const a = x + (k & 1 ? m : -m), b = y + (k & 2 ? m : -m); if (a < 0 || b < 0 || a >= M.w || b >= M.h) return false; const i = cell(M, a, b); if (M.cells[i] || M._blocked[i]) return false; } return true; };
  const clear = (M, x0, y0, x1, y1, m) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.15)); for (let i = 0; i <= n; i++) if (!open(M, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m)) return false; return true; };
  /* his way over the whole floor as js/sim.js is going to find it: always to the nearest thing that is left, then to the stairs, straight across rooms. Points a tenth of a tile apart */
  function route(M) {
    const flood = MD.MapGen && MD.MapGen.flood, out = [[M.start.x, M.start.y]]; if (!flood) return out; const w = M.w; let x = Math.floor(M.start.x), y = Math.floor(M.start.y), left = M.goals.filter(g => !g.done);
    const line = (a, b) => { const p = out[out.length - 1], n = Math.max(1, Math.round(Math.hypot(a - p[0], b - p[1]) / 0.1)); for (let i = 1; i <= n; i++) out.push([p[0] + (a - p[0]) * i / n, p[1] + (b - p[1]) * i / n]); };
    while (out.length < 900) {
      const near = flood(M, x, y); let g = null, far = 1e9; for (const q of left) { const v = near[q.cell[1] * w + q.cell[0]]; if (v >= 0 && v < far) { far = v; g = q; } } const to = g ? g.cell : M._exitCell; left = left.filter(q => q !== g); if (!to) break;
      const d = flood(M, to[0], to[1]), l = [[x, y]]; let dir = -1; if (d[y * w + x] < 0) break;
      while (d[y * w + x] > 0) { const v = d[y * w + x] - 1; let k = dir; if (k < 0 || d[(y + DY[k]) * w + x + DX[k]] !== v) for (k = 0; k < 4 && d[(y + DY[k]) * w + x + DX[k]] !== v; k++); if (k > 3) break; dir = k; x += DX[k]; y += DY[k]; l.push([x, y]); }
      for (let i = 0; i < l.length - 1;) { const r = M._rid[l[i][1] * w + l[i][0]], p = out[out.length - 1]; let j = i + 1; if (r >= 0) { let k = j; while (k + 1 < l.length && M._rid[l[k + 1][1] * w + l[k + 1][0]] === r) k++; if (M._rid[l[k][1] * w + l[k][0]] === r) for (; k > j; k--) if (clear(M, p[0], p[1], l[k][0] + 0.5, l[k][1] + 0.5, 0.34)) { j = k; break; } } line(l[j][0] + 0.5, l[j][1] + 0.5); i = j; }
      if (!g) break;
    }
    return out;
  }
  /* the best place beside his way for something he should see coming and pass closely: straight ahead of him for two tiles and more, before he meets anybody, and rather soon. { x, y, i: where on the way } or null */
  function beside(M, R, foes, thick) {
    const LOOK = 24; let best = null, least = 1e9;
    for (let i = LOOK; i < Math.min(R.length - 2, 420); i += 3) {
      if (i * 0.012 >= least) break; const a = R[i], b = R[i - LOOK], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, dx = (a[0] - b[0]) / d, dy = (a[1] - b[1]) / d; let base = i * 0.012 + Math.max(0, 2.3 - d) * 3; if (base >= least) continue;
      if (foes.some(e => Math.hypot(e._x - a[0], e._y - a[1]) < 3.4)) base += 2; if (base >= least) continue;
      for (const s of [1, -1]) for (const o of [0.6, 0.5, 0.4, 0.3]) {
        const cost = base + (0.6 - o) * 2 + (s > 0 ? 0 : 0.02); if (cost >= least) continue; const x = a[0] - dy * s * o, y = a[1] + dx * s * o; if (!open(M, x, y, Math.min(thick, o < 0.35 ? 0.16 : thick)) || !clear(M, b[0], b[1], x, y, 0.02)) continue;
        if (M.props.some(p => p.state !== 'hidden' && Math.hypot(p.x - x, p.y - y) < 0.5)) continue; let on = false; for (let k = Math.max(0, i - 60); k < Math.min(R.length, i + 60) && !on; k += 2) on = Math.hypot(R[k][0] - x, R[k][1] - y) < o - 0.08; if (on) continue;
        least = cost; best = { x, y, i };
      }
    }
    return best;
  }
  C.route = route; C.beside = beside;

  /* ================================================================ what they have in common */
  /* o: the functions of the part, without those that are not needed. me.done: it has happened on this floor. */
  function way(id, make) {
    C.add(id, { brings: L[id].brings, attach(run, api) {
      const q = run.burial = { id, done: () => me.done }, hero = run.hero, me = {
        done: false, off: true, R: [], taken: new Set(), spoke: false,
        free: e => !e.dead && !e.phased && !(e.idle > 0) && !e.pose, plain: e => me.free(e) && !e.boss && !e.champion,
        line(l, always) { const k = id + (l || ''); if (!api.live() || !always && told[k] && !(api.wordRng() * T.say < 1)) return ''; told[k] = true; const list = L[id][l || 'lines']; return MD.Things && MD.Things.say ? MD.Things.say('burial ' + k, list, api.wordRng, list.length - 1) : list[0]; },
        say(l) { const t = me.line(l); if (t) api.emit('passing', { id: 'burial', line: t }); },
        /* over one of a crowd: the first time in a descent, then as rarely as a line. Nothing where the crowd has a word of its own (js/scenes.js), or mute: he has said it himself */
        crowd(e, mute, k) {
          if (!api.live() || me.taken.has(e._pack)) return; const l = L[id].words, w = !mute && (!me.spoke || api.wordRng() * T.say < 1) ? MD.Things && MD.Things.say ? MD.Things.say('burial word ' + id, l, api.wordRng, l.length - 1) : l[0] : '', t = me.line(k);
          if (w) me.spoke = true; if (w || t) api.emit('scene', { id: 'burial', word: w, line: t, uids: [e.uid] });
        },
        /* the one who stands nearest to him: whoever holds something up in the second row holds it up behind somebody's back */
        front(l) { const at = api.stand(), d = e => Math.hypot(e.home.x - at[0], e.home.y - at[1]); return l.reduce((a, e) => (d(e) < d(a) ? e : a)); },
        put(look, x, y, state) { const M = api.map(), p = { id: M.props.reduce((n, o) => Math.max(n, +o.id || 0), 0) + 1, type: 'company', look: 'bury_' + look, state: state || '', x, y, ang: 0 }; M.props.push(p); return p; },
        beside: thick => beside(api.map(), me.R, run.enemies, thick || 0.2),
        near: (p, d) => { const at = api.stand(); return Math.hypot(at[0] - p.x, at[1] - p.y) < (d || T.near); }
      };
      const o = make(me, run, api, q, hero), part = {};
      part.floor = M => { for (const k in q) if (k !== 'id' && k !== 'done') delete q[k]; me.done = false; me.off = !!(run.deep && run.deep.landing); me.R = q.way = me.off ? [] : route(M); q.map = M; me.taken = new Set(run.enemies.filter(e => e.word).map(e => e._pack)); if (!me.off && o.floor) o.floor(M); if (MD.CompanyArtB) MD.CompanyArtB.hang(); };
      for (const h of ['fight', 'blow', 'bear', 'over', 'tick']) if (o[h]) part[h] = (a, b, c) => (me.off ? b : o[h](a, b, c)); return part;
    } });
  }

  /* ---------- after a long wake: a plate, once a floor. He eats the ham as soon as he misses as much as it is worth, never in a fight ---------- */
  way('longwake', (me, run, api, q, hero) => {
    let plate = null, ham = false; const badge = 'burial_ham';
    return {
      floor() { const at = me.beside(); plate = at && me.put('plate', at.x, at.y); },
      tick() {
        if (plate && !ham && me.near(plate)) { plate.look = 'bury_plate_out'; plate = null; ham = me.done = true; api.badge(badge, 'Ham, for later', 'heart', FOREVER); me.say(); }
        if (!ham || run.state === 'combat' || run.state === 'draft') return; const miss = hero.maxHp - hero.hp, worth = api.mitigate(api.enemyDmg(), 'phys'); if (!(miss > 0) || miss < Math.min(worth, hero.maxHp * 0.25) && run.state !== 'stairs') return;
        ham = false; api.drop(badge); api.heal(worth, 'burial');
      }
    };
  });

  /* ---------- in two boxes: the revive is one of his own numbers, here it can be seen. The outer box waits by his way on every floor until he falls for the first time ---------- */
  way('twice', (me, run, api, q, hero) => {
    let box = null, broken = false, had = 0;
    return {
      floor() { if (hero.revives < had) broken = true; const at = me.beside(0.24); box = at && me.put(broken ? 'box_small' : 'box', at.x, at.y); had = hero.revives; me.seen = false; },
      tick() {
        if (box && !broken && !me.seen && me.near(box, 2.4)) { me.seen = true; me.say(); }
        if (hero.revives >= had) { had = hero.revives; return; } had = hero.revives; if (broken) return; broken = me.done = true; if (box) box.look = 'bury_box_small';
        const at = api.stand(), a = hero.ang, s = MD.Trades.layOut(api.map(), 'one', 1, [[at[0] + Math.cos(a + 0.5) * 1.4, at[1] + Math.sin(a + 0.5) * 1.4]], at[0], at[1], a)[0]; me.put('box_broken', s[0], s[1]); q.burst = { x: at[0] + Math.cos(a) * 0.7, y: at[1] + Math.sin(a) * 0.7, at: run.time }; const t = me.line('broke', true); if (t) api.emit('passing', { id: 'burial', line: t });
      }
    };
  });

  /* ---------- in his good coat: one of them holds up a mirror for him, and strikes with care ---------- */
  way('goodcoat', (me, run, api) => {
    let who = null, left = 0;
    return {
      floor() { who = null; },
      fight(pack) { if (me.done) return; const l = pack.filter(e => me.plain(e) && !e.wears); if (!l.length) return; who = me.front(l); left = T.blows; me.done = true; who.wears = 'bury_mirror'; me.crowd(who); },
      bear(e, dmg, info) { if (e !== who || left <= 0 || info.again) return dmg; left--; return dmg * T.soft; },
      over() { who = null; }
    };
  });

  /* ---------- in soft ground: the first trap on his way is not one any more ---------- */
  way('softground', (me, run, api) => {
    let hill = null, sunk = false;
    const along = t => { let n = 1e9; me.R.forEach((p, i) => { if (i < n && Math.hypot(p[0] - t.x, p[1] - t.y) < 0.5) n = i; }); return n; };
    return {
      floor(M) {
        sunk = false; let t = null, n = 1e9; for (const p of M._traps || []) if (p.state === 'armed') { const i = along(p); if (!t || i < n) { t = p; n = i; } }
        if (!t) { const at = me.beside(); hill = at && me.put('mole', at.x, at.y); return; } sunk = me.done = true; hill = t; t.type = 'company'; t.look = 'bury_mole_trap'; t.state = 'sunk';
        for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (M.cells[cell(M, t.x + dx, t.y + dy)]) { t.x += dx * 0.24; t.y += dy * 0.24; break; }      // to one side, he has to get past
      },
      tick() { if (hill && me.near(hill, 2)) { hill = null; me.say(sunk ? 'lines' : 'none'); } }
    };
  });

  /* ---------- face down: whoever goes by his feet goes the wrong way. He walks off, turns round, and has missed one blow ---------- */
  way('facedown', (me, run, api, q) => {
    let back = null; const BACK = 0.5;
    /* a place further from him than where they stood, in the same room */
    function off(M, e, at) {
      const x = e._x, y = e._y, a = Math.atan2(y - at[1], x - at[0]), r = M._rid[cell(M, x, y)]; for (const d of [1.8, 1.4, 1, 0.6]) for (const t of [0, 0.5, -0.5, 1, -1]) { const u = x + Math.cos(a + t) * d, v = y + Math.sin(a + t) * d; if (open(M, u, v, 0.24) && M._rid[cell(M, u, v)] === r && clear(M, x, y, u, v, 0.1)) return [u, v]; } return [x, y];
    }
    return {
      floor() { back = null; q.prints = true; },
      fight(pack) {
        if (me.done || pack.filter(e => !e.dead).length < 2) return; const l = pack.filter(e => me.plain(e) && e._speed > 0); if (!l.length) return; const e = api.rng.pick(l), s = off(api.map(), e, api.stand()), wait = e._slide + 1 / e._speed; me.done = true;
        back = { e, x: e.home.x, y: e.home.y, t: run.time + wait - BACK }; e.idle = wait + 0.1; api.send(e, s[0], s[1], Math.max(0.2, wait - BACK)); me.crowd(e);
      },
      tick() { if (!back || run.time < back.t - 1e-9) return; const b = back; back = null; if (!b.e.dead && run.state === 'combat') { b.e.idle = 0; api.send(b.e, b.x, b.y, BACK); } },
      over() { back = null; }
    };
  });

  /* ---------- at a crossroads: whoever has the most life on this floor gets the stake together with the first blow, bosses too ---------- */
  way('crossroads', (me, run, api, q) => {
    let who = null, owed = 0;
    return {
      floor() { who = null; owed = 0; },
      fight(pack) { if (me.done) return; let top = null; for (const e of run.enemies) if (!e.dead && e._pack >= 0 && (!top || e.maxHp > top.maxHp)) top = e; who = top && pack.includes(top) ? top : null; },
      blow(e, raw, info) { if (who === e && !me.done && !owed && info.src === 'hero') owed = raw * api.S().physDamage; return raw; },
      tick() { if (!owed) return; const n = owed; owed = 0; if (who.dead || run.state !== 'combat') return; me.done = true; q.stake = { uid: who.uid, at: run.time }; api.damage(who, n * api.through(who, 'phys'), { src: 'hero' }); me.say(); },
      over() { who = null; owed = 0; if (q.stake && !q.stake.off) { q.stake.off = run.time; me.say('back'); } }
    };
  });

  /* ---------- buried alive: the bell rings, and his second blow follows the first at once. At an ambush as well ---------- */
  way('alive', (me, run, api, q, hero) => {
    let first = false, now = false;
    return {
      fight(pack) { if (me.done && !pack.some(e => e._pack === -3)) return; me.done = first = true; const at = api.stand(); let x = 0, y = 0; for (const e of pack) { x += e.home.x / pack.length; y += e.home.y / pack.length; } q.bell = { x: at[0], y: at[1], ang: Math.atan2(y - at[1], x - at[0]), at: run.time }; me.say(); },
      blow(e, raw, info) { if (first && info.src === 'hero') { first = false; now = true; } return raw; },
      tick() { if (now) { now = false; if (run.state === 'combat') hero._sw = 1; } },
      over() { first = now = false; if (q.bell) q.bell.off = run.time; }
    };
  });

  /* ---------- without a stone: one of them has a list, a boss where there is one. What he strikes out at meanwhile is whoever stands beside him ---------- */
  way('nostone', (me, run, api) => {
    let who = null;
    return {
      floor() { who = null; },
      fight(pack) {
        const boss = pack.find(e => e.boss && !e.dead); if (boss && api.live() && !boss.office) boss._hello = MD.Things && MD.Things.say ? MD.Things.say('burial hello', L.nostone.hello, api.wordRng, 3) : L.nostone.hello[0];
        if (me.done || !boss && run.enemies.some(e => e.boss && !e.dead)) return; const l = boss ? [boss] : pack.filter(e => me.free(e) && !e.wears); if (!l.length) return; who = boss || me.front(l); me.done = true; if (!who.wears) who.wears = 'bury_list'; me.crowd(who, !!boss && !boss.office, pack.filter(e => !e.dead).length < 2 ? 'alone' : '');
      },
      bear(e, dmg, info) {
        if (e !== who || info.heavy || info.again || info.blocked || !(dmg > 0)) return dmg; who = null; const l = api.act().filter(o => o !== e && !o.phased);
        if (l.length) { const o = api.rng.pick(l); api.damage(o, e.dmg * api.through(o, e.type), { type: e.type, of: 'other' }); } return 0;
      },
      over() { who = null; }
    };
  });

  /* ---------- in two places: the heart has found a butcher ---------- */
  const found = (look, stays, pay) => (me, run, api, q) => {
    let p = null;
    return {
      floor() { const at = me.beside(); p = at && me.put(look, at.x, at.y); if (at) q[look] = { i: at.i, at: run.time }; },
      tick() { if (!p || !me.near(p)) return; const f = p; p = null; me.done = true; pay(api, run.floor, f); if (stays) f.look += '_out'; else f.state = 'hidden'; me.say(); }
    };
  };
  way('halves', found('parcel', true, (api, f, p) => api.gainMarrow(cfg.marrowPerKill(f) * T.pay, p.x, p.y)));
  /* ---------- on the parish's money: the boy stands where the coin is, looks round, and runs ---------- */
  way('pauper', found('coin', false, (api, f) => api.gainGold(cfg.goldPerKill(f) * T.pay)));

  /* ---------- on the wrong side of the wall: one of the neighbours stands by the way and greets, and another one beside an elite, or whoever has the most life on a floor without one. He falls over the foot and gets up a blow later ---------- */
  way('unhallowed', (me, run, api, q) => {
    let who = null, met = false;
    return {
      floor() { who = null; met = false; const at = me.beside(); q.hats = at ? [{ x: at.x, y: at.y, at: run.time }] : []; },
      fight(pack) {
        if (me.done) return; let e = null; for (const o of run.enemies) if (me.plain(o) && o._speed > 0 && o._pack >= 0 && (!e || (o.elite ? 1 : 0) - (e.elite ? 1 : 0) || o.maxHp - e.maxHp) > 0) e = o; if (!e || !pack.includes(e)) return; me.done = true; who = e; e.idle = e._slide + 1 / e._speed; e.pose = 'lying';
        const M = api.map(), at = api.stand(), a = Math.atan2(e.home.y - at[1], e.home.x - at[0]), x = Math.cos(a), y = Math.sin(a); let s = null; for (const [u, v] of [[0.3, 0.62], [0.3, -0.62], [0.55, 0.4], [0.55, -0.4], [0, 0.62], [0, -0.62], [0.4, 0]]) { const X = e.home.x + x * u - y * v, Y = e.home.y + y * u + x * v; if (open(M, X, Y, 0.2) && !pack.some(o => o !== e && Math.hypot(o.home.x - X, o.home.y - Y) < 0.4)) { s = [X, Y]; break; } }
        q.hats.push({ x: s ? s[0] : e.home.x + x * 0.4, y: s ? s[1] : e.home.y + y * 0.4, at: run.time + 0.15, foot: true }); me.crowd(e);
      },
      tick() { const h = q.hats[0]; if (h && !h.foot && !met && me.near(h, 2.2)) { met = true; me.say('greet'); } if (who && (who.dead || !(who.idle > 0))) { who.pose = ''; who = null; } },
      over() { if (who) who.pose = ''; who = null; for (const h of q.hats) if (h.foot && !h.off) h.off = run.time; }
    };
  });

  /* ---------- standing up: a nap of a second and a half with his eyes open ---------- */
  way('standing', (me, run, api, q) => {
    return {
      floor() { q.nap = { at: run.time }; me.told = false; },
      tick() { if (!me.told && run.time - q.nap.at > 1.2) { me.told = true; me.say(); } },
      blow(e, raw, info) { if (me.done || info.src !== 'hero') return raw; me.done = true; return raw * T.hard; }
    };
  });
})(typeof window !== 'undefined' ? window : globalThis);
