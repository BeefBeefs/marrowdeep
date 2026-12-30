/* Marrowdeep: the snail is going to the bottom as well. One traveller with a place of his own in the save, who never turns back, never dies and is worth nothing.
   Passing by: js/gfx/passing.js. How he looks, his trail and the doorstep: js/gfx/snail-art.js. This file says where he is, and it does so without anybody watching.

   THE FORMULA: floor = 1 + s / 1800, rounded down. s are his seconds: one for each real second of a descent (the `rt` of js/meta.js, not dungeon time, or he would run five times
     as fast at 5x), a twelfth for each real second away. So half an hour of play, or six hours away, is a floor. Only ever added to, so a clock set back changes nothing.
     He waits on 199 until the last door has been answered. The half hour of floor 199 begins there, so he gets to the doorstep some time after the win, never with it.
     A save from before this: whichever is more of the lives written down and half of the dungeon time (most of it is spent at 2x and more), and a twelfth of the time away that was paid.

   save.snail = { s, met: his floor when he last crossed in front of him, row: the life (1 for the first) in which a crowd has stood aside, told: what the stone said last, at: his floor then, run: save.runs then, doors: [keepers who have said they let him through] }
   run.snail = null | { map, crew, x, y, dx, dy, p, far, on, t, step, still }     where he is on this floor and which way he crosses it, and the crowd that stands aside for him, if there is one */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA, N = MD.Snail = { force: false };       // force: the crowd stands aside on every floor, for whoever wants to look at it
  const PLAY = 1800, AWAY = 12, BOTTOM = D.endgame && D.endgame.bottom || 200, STEP = 0.3;       // seconds for a floor; how much slower while nobody plays; how fast he crosses, in tiles a second
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v), pos = v => (typeof v === 'number' && isFinite(v) && v > 0 ? v : 0), whole = (v, top) => Math.min(top, Math.floor(pos(v)));
  const hash = (a, b) => { let h = Math.imul(a + 0x9e3779b9 | 0, 0x85ebca6b) ^ Math.imul(b + 77, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2545f491); return (h ^ h >>> 13) >>> 0; };
  const mine = () => MD.Meta && MD.Meta.save, of = s => (s && isObj(s.snail) ? s.snail : null), won = s => !!(s && isObj(s.end) && s.end.won > 0), top = s => ((won(s) ? BOTTOM : BOTTOM - 1) - 1) * PLAY, life = s => 1 + (s.burials || 0) + Math.floor(pos(s.counters && s.counters.exhumations));

  /* ================= where he is ================= */
  const KINDS = ['ahead', 'behind', 'here', 'far', 'wait', 'home'], DOORS = {
    doorman: 'The Doorman let the snail through. It was on the list.', tailor: 'The Tailor let the snail through. It came dressed.', choir: 'The Choir let the snail through. It did not clap between verses.',
    surveyor: 'The Surveyor let the snail through. It is the only thing down here that agrees with his plans.', landlady: 'The Landlady let the snail through. It has its own place.'
  };
  N.fresh = () => ({ s: 0, met: 0, row: 0, told: '', at: 0, run: 0, doors: [] });
  /* js/meta.js, after save.end is there */
  N.clean = function (raw, s) {
    const v = N.fresh(), had = isObj(raw) && typeof raw.s === 'number' && isFinite(raw.s) && raw.s >= 0;
    v.s = Math.min(top(s), had ? raw.s : Math.max(pos(s.lifeT) + (Array.isArray(s.lives) ? s.lives : []).reduce((n, l) => n + pos(l && l.min) * 60, 0), pos(s.totals && s.totals.time) / 2) + pos(s.counters && s.counters.offlineMinutes) * 60 / AWAY); if (!isObj(raw)) return v;
    v.met = whole(raw.met, BOTTOM); v.row = whole(raw.row, life(s)); v.at = whole(raw.at, BOTTOM); v.run = whole(raw.run, s.runs || 0); if (KINDS.includes(raw.told)) v.told = raw.told;
    if (Array.isArray(raw.doors)) v.doors = [...new Set(raw.doors)].filter(id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(DOORS, id)); return v;
  };
  N.floor = s => { s = s || mine(); const v = of(s); return v ? Math.min(won(s) ? BOTTOM : BOTTOM - 1, 1 + Math.floor(v.s / PLAY)) : 0; };      // 0: a save that knows nothing of him, as in tests
  const add = sec => { const s = mine(), v = of(s); if (v && sec > 0) v.s = Math.max(v.s, Math.min(top(s), v.s + sec)); };
  N.walk = sec => add(pos(sec)); N.rest = sec => { if (pos(sec) >= 60) add(pos(sec) / AWAY); };

  /* ================= he crosses a passage in front of him: once for each floor of his, there most likely, on the ones above and below it seldom, anywhere else never ================= */
  /* cells free straight ahead of him, 0 if fewer than three. It needs no passage: it sits still, and there is room for it anywhere */
  N.ahead = run => { const h = run.hero, M = run.map, c = Math.cos(h.ang), s = Math.sin(h.ang), dx = Math.round(c), dy = Math.round(s); if (Math.abs(c * dx + s * dy) < 0.94 || !dx === !dy) return 0; const x = Math.floor(h.x), y = Math.floor(h.y); let n = 0; while (n < 5) { const i = (y + dy * (n + 1)) * M.w + x + dx * (n + 1); if (M.cells[i] || M._blocked && M._blocked[i]) break; n++; } return n < 3 ? 0 : n; };
  let key = '', due = Infinity;
  N.comes = function (run, dt, ready) {
    const v = of(mine()), f = v ? N.floor() : 0, off = Math.abs(run.floor - f); if (!f || run.place || run.guest || off > 1 || Math.max(f, run.floor) >= BOTTOM || run.snail) return false;
    const k = run.seed + '/' + run.floor + '/' + f; if (k !== key) { key = k; const r = MD.rng(hash(run.seed | 0, run.floor)); due = r.chance(v.met === f ? 8 : off ? 30 : 80) ? 2 + r() * 6 : Infinity; }
    if ((due -= dt) > 0 || !ready()) return false; due = Infinity; v.met = f; return true;
  };
  /* it is there from now on, n: cells free ahead. Out of the middle and over to one side, so that nobody walks through it */
  N.cross = function (run, n, nods) {
    const h = run.hero, dx = Math.round(Math.cos(h.ang)), dy = Math.round(Math.sin(h.ang)), a = Math.min(n - 0.3, 2.7), x = (dx ? h.x : Math.floor(h.x) + 0.5) + dx * a, y = (dy ? h.y : Math.floor(h.y) + 0.5) + dy * a, s = (run.seed + run.floor) & 1 ? 1 : -1;
    for (let p = -0.4; p < 0.2; p += 1 / GRID) { const o = 0.03 * Math.sin(p * 13); N.mark(run, x - dy * p * s + dx * o, y + dx * p * s + dy * o); } run.snail = { map: run.map, crew: [], on: true, t: 0, x, y, dx: -dy * s, dy: dx * s, p: 0.2, far: 0.38, step: 0.1, still: !nods };
  };

  /* ================= once a life, on his own floor, the first ordinary crowd stands aside ================= */
  D.crowds = Object.assign(D.crowds || {}, { snail: { n: 1, word: 'Making way', pose: 'row', wears: 'scene_hat', seats: [[-0.55, 0], [-0.55, 0.6], [-0.55, -0.6], [-0.65, 1.15], [-0.65, -1.15]],
    lines: ['Hats off. The snail is coming through.', 'Nobody says a word until it is across.', 'The snail has right of way. It always had.', 'They stand aside for it. They have never done that for you.'] } });
  /* nobody can be touched and nobody strikes for as long as it takes, so it is the same fight two seconds later. MD.Scenes.weigh looks after what is left of a difference */
  if (MD.Scenes) MD.Scenes.RULES.snail = { wait: 2.2, begin: c => { for (const m of c.list) c.away(m); } };
  /* js/scenes.js asks before it draws for a floor. done: they stand there now */
  N.row = function (run, save) {
    const v = of(save); if (run.place || !N.force && (!v || v.row >= life(save) || run.floor !== N.floor(save))) return null;
    return { scene: 'snail', done(M, room, crew) {
      const r = M.rooms[room], cx = r.cx || r.x + r.w / 2, cy = r.cy || r.y + r.h / 2, w = MD.Scenes.towards(M, room, cx, cy); run.snail = { map: M, crew, on: false, t: 0, p: -0.42, far: 0.8 }; lay(run.snail, M, cx + w[0] * 0.5, cy + w[1] * 0.5, w);
    } };
  };
  /* his way past them: a line across, as long as the floor allows */
  function lay(q, M, x, y, w) {
    q.x = x; q.y = y; q.dx = -w[1]; q.dy = w[0]; const clear = p => { const X = Math.floor(x + q.dx * p), Y = Math.floor(y + q.dy * p); return X >= 0 && Y >= 0 && X < M.w && Y < M.h && !M.cells[Y * M.w + X] && !(M._blocked && M._blocked[Y * M.w + X]); };
    q.far = 0; while (q.far < 0.9 && clear(q.far + 0.2)) q.far += 0.1; let back = 0; while (back < 0.42 && clear(-back - 0.2)) back += 0.06; q.p = -back;
  }
  (MD.Extras = MD.Extras || []).push({ id: 'snail', attach(run, api) {
    return {
      floor(M) { if (run.snail && run.snail.map !== M) run.snail = null; doorstep(run, M, api.save); },
      fight(pack) {
        const q = run.snail; if (!q || q.on || !q.crew.some(e => pack.includes(e))) return; q.on = true;
        const v = of(api.save); if (v && api.live()) { v.row = life(api.save); v.met = N.floor(api.save); }      // only once somebody has seen it. Weighed like every scene, so that he who never looks has lost and gained nothing by it
        const at = api.stand(), n = q.crew.length, mx = q.crew.reduce((s, e) => s + e._x, 0) / n - at[0], my = q.crew.reduce((s, e) => s + e._y, 0) / n - at[1], d = Math.hypot(mx, my) || 1, ux = mx / d, uy = my / d, a = (q.x - at[0]) * ux + (q.y - at[1]) * uy, b = Math.abs((q.x - at[0]) * uy - (q.y - at[1]) * ux);
        // the row is made for the door they expected him by. If he sees it from its end they step back into one that he can see
        const M = api.map(), room = M._rid[Math.floor(q.crew[0]._y) * M.w + Math.floor(q.crew[0]._x)], free = (x, y) => MD.Scenes.free(M, room, x, y); if (n > 1 && Math.abs(q.dx * ux + q.dy * uy) > 0.4) q.crew.forEach((e, i) => { const s = [0, 0.62, -0.62, 1.2, -1.2][i % 5]; for (const k of [1, 0.85, 0.7, 0.55]) { const x = at[0] + ux * d - uy * s * k, y = at[1] + uy * d + ux * s * k; if (!e.dead && free(x, y)) { api.send(e, x, y, 0.45); return; } } });
        if (a < 1 || a > d - 0.25 || b > 0.35 || Math.abs(q.dx * ux + q.dy * uy) > 0.4) lay(q, api.map(), at[0] + ux * Math.max(1, d * 0.62), at[1] + uy * Math.max(1, d * 0.62), [-ux, -uy]);      // he came in by another door than they thought
      },
      tick(dt) { const q = run.snail; if (!q || !q.on) return; q.t += dt; if (q.p < q.far) q.p = Math.min(q.far, q.p + (q.step || STEP) * dt); }
    };
  } });
  /* and at the end of it all he sits before the last room, to one side, where he is in nobody's way */
  function doorstep(run, M, save) {
    if (run.floor !== BOTTOM || run.place || N.floor(save) !== BOTTOM) return; const boss = run.enemies.find(e => e.boss), i = boss ? M._rid[Math.floor(boss._y) * M.w + Math.floor(boss._x)] : -1; if (i < 0) return;
    const r = M.rooms[i], w = MD.Scenes.towards(M, i, r.x + r.w / 2, r.y + r.h / 2); let best = null, bd = 1e9; const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
    for (const [a, b, k] of r.doors || []) { const n = -((a + 0.5 - r.x - r.w / 2) * w[0] + (b + 0.5 - r.y - r.h / 2) * w[1]); if (n < bd) { bd = n; best = [a, b, k]; } } if (!best) return;
    const [a, b, k] = best, x = a + 0.5 + DX[k] * 0.8 - DY[k] * 0.24, y = b + 0.5 + DY[k] * 0.8 + DX[k] * 0.24; if (M.cells[Math.floor(y) * M.w + Math.floor(x)]) return;
    M.props.push({ id: M.props.reduce((n, p) => Math.max(n, +p.id || 0), 0) + 1, type: 'snail_home', look: 'snail_home', x, y, ang: 0, state: '' });
  }

  /* ================= what he leaves behind: on about one floor in six of those he has been through, by seed and floor ================= */
  const GRID = 24, laid = new WeakMap();                // the pixels of it, 24 to a tile
  /* [{ x, y: the floor plan, h: above the floor, nx, ny: the wall it is on or 0 0, w: the seed of its glint }]. Empty where there is none */
  N.trail = function (run) {
    const M = run.map; if (!M) return []; let l = laid.get(M); if (l) return l; laid.set(M, l = []); const f = N.floor(); if (!f || run.place || run.guest || run.floor >= f || run.floor >= BOTTOM) return l;
    const r = MD.rng(hash(run.seed | 0, run.floor + 5000)); if (!N.force && !r.chance(17)) return l; const at = passage(M, r); if (at) draw(l, M, at, r); return l;
  };
  /* a straight piece of floor with a wall along it, three to five cells long: [x, y, dx, dy, length, side of the wall]. Passages first, else the edge of a room */
  function passage(M, r) {
    const open = (x, y) => x > 0 && y > 0 && x < M.w - 1 && y < M.h - 1 && !M.cells[y * M.w + x], narrow = [], edge = [], busy = (x, y) => (M.props || []).some(p => Math.floor(p.x) === x && Math.floor(p.y) === y);
    for (const [dx, dy] of [[1, 0], [0, 1]]) for (let y = 1; y < M.h - 1; y++) for (let x = 1; x < M.w - 1; x++) for (const s of [1, -1]) {      // s: the wall is to this side, seen the way it goes
      let n = 0, both = true; for (; n < 5; n++) { const X = x + dx * n, Y = y + dy * n; if (!open(X, Y) || busy(X, Y) || open(X - dy * s, Y + dx * s)) break; if (open(X + dy * s, Y - dx * s)) both = false; } if (n >= 3) (both ? narrow : edge).push([x, y, dx, dy, n, s]);
    }
    const l = narrow.length && (r() < 0.7 || !edge.length) ? narrow : edge; return l.length ? r.pick(l) : null;
  }
  function draw(l, M, [x, y, dx, dy, n, side], r) {
    const seen = new Set(), dab = (a, s, h, wall) => {      // a: along, s: to the side of the middle, h: up
      const X = x + 0.5 + dx * (a - 0.5) - dy * s, Y = y + 0.5 + dy * (a - 0.5) + dx * s, q = v => (Math.floor(v * GRID) + 0.5) / GRID, d = { x: q(X), y: q(Y), h: h ? q(h) : 0, nx: 0, ny: 0, w: r() * 6.3 };
      if (wall) { d.nx = dy * wall; d.ny = -dx * wall; if (dx) d.y = y + (wall > 0 ? 1 : 0); else d.x = x + (wall > 0 ? 0 : 1); } const k = d.x + '/' + d.y + '/' + d.h; if (!seen.has(k)) { seen.add(k); l.push(d); }
    };
    const ph = r() * 6, len = Math.min(n - 0.5, 3.6), up = 0.45 + r() * 0.3, go = a => 0.17 * Math.sin(a * 2.1 + ph) + 0.04 * Math.sin(a * 6 + ph), turn = len - 0.7;
    for (let a = 0.25; a < len; a += 0.012) { const k = Math.max(0, (a - turn) / 0.7), s = go(a) * (1 - k) + side * 0.5 * k * k; if (r() < 0.93) dab(a, MD.clamp(s, -0.43, 0.43)); if (Math.sin(a * 9 + ph) > 0.2) dab(a, MD.clamp(s + 1 / GRID, -0.43, 0.43)); }
    for (let h = 0.01; h < up; h += 0.012) { const a = len + 0.05 * Math.sin(h * 11 + ph); if (r() < 0.93) dab(a, 0, h, side); if (Math.sin(h * 14 + ph) > 0.35) dab(a + 1 / GRID, 0, h, side); }
  }
  /* and right behind him wherever he is seen */
  N.mark = function (run, x, y) { const l = N.trail(run), q = v => (Math.floor(v * GRID) + 0.5) / GRID, X = q(x), Y = q(y); if (l.length < 200 && !l.some(d => d.x === X && d.y === Y)) l.push({ x: X, y: Y, h: 0, nx: 0, ny: 0, w: (X * 7 + Y * 13) % 6.3 }); };

  /* ================= the stone: now and then a line, and only when something has changed between the two of them ================= */
  const GAP = 6, NEWS = 2, LONG = 12, FAR = 15;          // descents between two lines at least; floors he must have come on since, when they have changed places, and when they have not; from here on he is far ahead
  const SAY = {
    ahead: ['The snail is on floor {n}. It overtook you while you were lying down.', 'The snail went by. It is on floor {n} now.', 'The snail is on floor {n}. It did not wait for you.'],
    behind: ['You are ahead of the snail. It is on floor {n}, and in no hurry.', 'You have passed the snail. It is on floor {n}. It moved over for you.', 'The snail is on floor {n}, behind you. It has seen you hurry before.'],
    here: ['The snail is on floor {n} as well. It went round you.'],
    far: ['The snail is on floor {n}. It does not lie down as often as you do.', 'The snail is on floor {n}. It has not stopped once.'],
    near: ['You are catching up with the snail. It is on floor {n}.'],
    wait: ['The snail is on floor {n}. It says it can wait.'], home: ['The snail has got to the bottom. It is sitting on the doorstep.'],
    still: ['The snail is on floor {n}.', 'The snail is on floor {n}. It has not once gone back for anything.', 'The snail is on floor {n}, and well.']
  };
  /* the first time it has to be clear what he is up to */
  const FIRST = { ahead: 'A snail is going to the bottom as well. It is on floor {n} already.', behind: 'A snail is going to the bottom as well. It has got to floor {n}.', here: 'A snail is going to the bottom as well. Today it got as far as you did.', far: 'A snail is going to the bottom as well. It is on floor {n} already.', wait: 'A snail was going to the bottom as well. It is on floor {n}, and says it can wait.', home: 'A snail was going to the bottom as well. It is sitting on the doorstep.' };
  const said = new WeakMap();
  /* the line for this summary, or ''. The same one however often it is asked; nothing is written down before N.told(sum) */
  N.stone = function (sum) {
    if (!sum || sum.stale || sum.place || sum.guest || sum.won || sum.left && !sum.turned) return ''; if (said.has(sum)) return said.get(sum).text;
    const s = mine(), v = of(s), f = N.floor(), d = sum.floor, put = q => { said.set(sum, q); return q.text; }; if (!v || f < 3 || v.told && (s.runs || 0) - v.run < GAP) return '';
    const kind = f >= BOTTOM ? 'home' : f === BOTTOM - 1 ? 'wait' : f - d >= FAR ? 'far' : f > d ? 'ahead' : f < d ? 'behind' : 'here', r = MD.rng(hash(sum.seed | 0, f)), t = sum.turned && sum.turned.id, fill = l => l.replace('{n}', f);
    if (!v.told) return put({ kind, f, text: fill(FIRST[kind]) }); if (t && Object.prototype.hasOwnProperty.call(DOORS, t) && f > d && !v.doors.includes(t)) return put({ kind, f, door: t, text: DOORS[t] });
    const on = f - v.at, other = kind !== v.told, last = kind === 'home' || kind === 'wait'; if (!(other && (last || on >= NEWS)) && !(on >= LONG)) return '';
    return put({ kind, f, text: fill(r.pick(SAY[!other ? 'still' : kind === 'ahead' && v.told === 'far' ? 'near' : kind])) });
  };
  /* it stands there and can be read */
  N.told = function (sum) { const q = said.get(sum), s = mine(), v = of(s); if (!q || q.done || !v) return; q.done = true; v.told = q.kind; v.at = q.f; v.run = s.runs || 0; if (q.door) v.doors = v.doors.concat(q.door); MD.Meta.persist(); };

  /* ================= the credits ================= */
  N.credit = () => { const f = N.floor(); return f ? [['The snail', 'dim'], ['Floor ' + f, 'big'], [f >= BOTTOM ? 'It got there on a Thursday.' : 'It is expected on Thursday.', '']] : null; };
})(typeof window !== 'undefined' ? window : globalThis);
