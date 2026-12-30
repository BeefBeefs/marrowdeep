/* Marrowdeep: five kinds of rare floor that are not met near the top. js/mapgen.js rolls for them with the other six (G.rare) and asks them for their ground plan;
   js/scenes.js seats their crowds; the pictures are in js/gfx/special-props.js, ids sp_*.

   THE ONE RULE: a rare floor of this kind costs and pays what an ordinary one of its depth does. As many crowds, side rooms, boxes, shrines and traps are ordered from the same dice,
   the crowds are the area's own, and what they are caught at goes through MD.Scenes.weigh like every other scene. On his old first floor the faces are those of floor 1 and
   everything behind them is today's. tools/specials-test.js counts all of it.

   A kind: { name, text (the sign), min, odds, late: true,
     build(c) -> sheet    rooms and passages, as the styles of js/mapgen.js do. A cell marked 2 or 3 in M._post is open floor with something low on it: he sees over it and walks round
     lay(M) -> bool       after settling: closes those cells, moves the middles of rooms off them. false: something is cut off, draw again
     furnish(M, tools)    puts the things on those cells, and one more in a room with a crowd and nothing to gather round
     set                  furniture along the walls
     scene, seats         what the crowds are caught at (MD.DATA.crowds) and where: one for each cell beside the thing
     style, biome, home   the old first floor only: a string of rooms, dressed as area 0, and not in the places above ground } */
(function (root) {
  'use strict';
  const MD = root.MD, G = MD.MapGen, S = MD.Scenes, D = MD.DATA; if (!G) return;
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], LOW = 2, HEAD = 3;

  /* ================================================================ ground plans
     A hall in one corner, cut into bays, and small rooms round about at the end of passages. He starts in one of those and leaves by another */

  const bay = (M, x, y, w, h, o) => G.addRoom(M, x, y, w, h, Object.assign({ bay: 1 }, o)), low = (M, x, y, k) => { M._post[y * M.w + x] = k || LOW; };
  function hall(c, w, h, fill) {
    const { rng } = c, W = rng.int(Math.min(25, w + 9), 25), H = rng.int(Math.max(h + 2, 16), 25), M = G.sheet(W, H), n = 2 + c.sides, x = rng.pick([1, W - w - 1]), y = rng.pick([1, H - h - 1]); fill(M, x, y); const bays = M.rooms.length;
    // each of them in one of the spots that have room for it, sooner near the hall than far from it
    for (let k = 0; k < n; k++) {
      const a = rng.int(3, 5), b = rng.int(a < 4 ? 4 : 3, 5), l = []; for (let v = 1; v < H - b; v++) for (let u = 1; u < W - a; u++) if (G.clearOf(M, u, v, a, b, 2)) l.push([u, v, Math.min(...M.rooms.slice(0, bays).map(r => G.apart(r, { x: u, y: v, w: a, h: b })))]);
      if (!l.length) return null; l.sort((p, q) => p[2] - q[2]); const q = l[Math.floor(rng() * rng() * l.length)]; G.addRoom(M, q[0], q[1], a, b);
    }
    for (let i = bays; i < M.rooms.length; i++) { const near = M.rooms.slice(0, bays).map((r, j) => [G.apart(r, M.rooms[i]), j]).sort((p, q) => p[0] - q[0]); if (!near.slice(0, 3).some(q => G.tunnel(M, i, q[1]))) return null; }
    return M;
  }

  /* one table down the middle, its foot against the wall, so that he has to go round by the head */
  function longTable(c) {
    const p = c.rng.int(4, 5), n = 2, L = p * n; return hall(c, 9, L + 6, (M, x, y) => {
      bay(M, x, y, 9, 6, { hub: 1 }); for (let i = 0; i < n; i++) { bay(M, x, y + 6 + i * p, 4, p); bay(M, x + 4, y + 6 + i * p, 5, p); }
      low(M, x + 4, y + 3, HEAD); for (let j = 4; j < L + 6; j++) low(M, x + 4, y + j);
    });
  }
  /* rows of chairs with a gap at alternate ends */
  function rows(c) {
    const p = c.rng.int(6, 7), n = 3, side = c.rng.int(0, 1); return hall(c, p * 2, n * 5 - 1, (M, x, y) => {
      for (let j = 0; j < n; j++) for (let i = 0; i < 2; i++) bay(M, x + i * p, j ? y + j * 5 - 1 : y, p, j ? 5 : 4);
      for (let j = 1; j < n; j++) for (let i = 0; i < p * 2 - 2; i++) low(M, x + i + ((j + side) % 2 ? 2 : 0), y + j * 5 - 1);
    });
  }
  /* squares with something between them. ways: whether one side of a square is open at both ends, or has one gate, or none */
  function squares(c, gated) {
    const { rng } = c, a = 3, b = c.packs > 4 || rng() < 0.4 ? 3 : 2, p = 5; return hall(c, a * p, b * p, (M, x, y) => {
      for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) bay(M, x + i * p, y + j * p, p, p);
      const side = (u, v, dx, dy) => { const gate = !gated ? 0 : rng() < 0.3 ? 9 : rng.int(1, 3); for (let k = 0; k < p; k++) if (gated ? k !== gate && k !== gate + 1 : k > 0 && k < 4) low(M, u + dx * k, v + dy * k); };
      for (let i = 1; i < a; i++) for (let j = 0; j < b; j++) side(x + i * p, y + j * p, 0, 1); for (let j = 1; j < b; j++) for (let i = 0; i < a; i++) side(x + i * p, y + j * p, 1, 0);
    });
  }

  function lay(M) {
    const w = M.w, bars = M._bars = [], open = (x, y) => M.cells[y * w + x] === 0 && !M._blocked[y * w + x];
    for (let c = 0; c < M.cells.length; c++) if (!M.cells[c] && M._post[c]) { M._blocked[c] = 1; bars.push([c % w, c / w | 0, M._post[c]]); }
    M.rooms.forEach((r, i) => {
      const mx = r.x + (r.w - 1) / 2, my = r.y + (r.h - 1) / 2; let best = -1e9;
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { if (!open(x, y) || M._rid[y * w + x] !== i) continue; let k = 0; for (let j = -1; j < 2; j++) for (let a = -1; a < 2; a++) if (open(x + a, y + j) && M._rid[(y + j) * w + x + a] === i) k++; const s = k * 4 - Math.abs(x - mx) - Math.abs(y - my); if (s > best) { best = s; r.mid = [x, y]; r.roomy = k === 9; } }
      if (M._blocked[Math.floor(r.cy) * w + Math.floor(r.cx)]) { r.cx = r.mid[0] + 0.5; r.cy = r.mid[1] + 0.5; }
    });
    const d = G.flood(M, M.rooms[0].mid[0], M.rooms[0].mid[1]); for (let c = 0; c < M.cells.length; c++) if (!M.cells[c] && !M._blocked[c] && d[c] < 0) return false; return true;
  }

  /* ================================================================ things, and who gathers round them */

  /* the free cells of a room beside something low: [x, y, dir towards it], the nearest to its middle first */
  function beside(M, i) {
    const r = M.rooms[i], w = M.w, bars = new Set((M._bars || []).map(q => q[1] * w + q[0])), out = [];
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { const c = y * w + x; if (M._rid[c] !== i || M._blocked[c] || M.cells[c]) continue; for (let d = 0; d < 4; d++) if (bars.has(c + DX[d] + DY[d] * w)) { out.push([x, y, d]); break; } }
    return out.sort((a, b) => Math.hypot(a[0] + 0.5 - r.cx, a[1] + 0.5 - r.cy) - Math.hypot(b[0] + 0.5 - r.cx, b[1] + 0.5 - r.cy));
  }
  function furnish(M, t) {
    const pick = l => t.rng.pick(l); for (const [x, y, k] of M._bars) t.add(k === HEAD ? this.head : pick(this.low), x + 0.5, y + 0.5, 0, '', { solid: true });
    M.rooms.forEach((r, i) => {
      if (r.kind !== 'pack' && r.kind !== 'exit' || beside(M, i).length > 2) return; const l = [];
      for (let y = r.mid[1] - 2; y <= r.mid[1] + 2; y++) for (let x = r.mid[0] - 2; x <= r.mid[0] + 2; x++) if (x > 0 && y > 0 && x < M.w && y < M.h && M._rid[y * M.w + x] === i && t.open(x, y)) l.push([x, y, Math.min(...r.doors.map(q => Math.hypot(q[0] - x, q[1] - y))) - Math.hypot(r.mid[0] - x, r.mid[1] - y)]);
      l.sort((a, b) => b[2] - a[2]); if (l[0]) { M._blocked[l[0][1] * M.w + l[0][0]] = 1; M._bars.push([l[0][0], l[0][1], LOW]); t.add(pick(this.low), l[0][0] + 0.5, l[0][1] + 0.5, 0, '', { solid: true }); }
    });
    if (this.sign) sign(M, t, this.sign);
  }
  /* a point some steps along his way to the nearest errand, which is the first he goes for */
  function ahead(M) {
    const w = M.w, d = G.flood(M, Math.floor(M.start.x), Math.floor(M.start.y)); let b = null, bd = 1e9; for (const g of M.goals) { const v = d[g.cell[1] * w + g.cell[0]]; if (g.type !== 'stairs' && v > 0 && v < bd) { bd = v; b = g.cell; } }
    if (!b) return [M.start.x + 1, M.start.y]; let c = b[1] * w + b[0]; while (d[c] > 2) { const n = [1, w, -1, -w].map(k => c + k).find(k => !M.cells[k] && d[k] === d[c] - 1); if (n == null) break; c = n; } return [c % w + 0.5, (c / w | 0) + 0.5];
  }
  /* something to read where he comes in: a little to the side of where he looks as he sets off, not behind him */
  function sign(M, t, type) { const i = M.rooms.findIndex(r => r.kind === 'start'), s = M.start, p = ahead(M), way = Math.atan2(p[1] - s.y, p[0] - s.x),
      off = q => { const a = Math.atan2(q[1] + 0.5 - s.y, q[0] + 0.5 - s.x) - way; return Math.abs(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) - 0.4) + (Math.hypot(q[0] + 0.5 - s.x, q[1] + 0.5 - s.y) < 1.1 ? 1 : 0); },
      e = G.edgesOf(M, i).filter(q => t.open(q[0], q[1])).sort((a, b) => off(a) - off(b))[0]; if (!e) return; const [x, y, d] = e; t.add(type, x + 0.5 - DX[d] * 0.2, y + 0.5 - DY[d] * 0.2, Math.atan2(DY[d], DX[d])); M._blocked[y * M.w + x] = 1; }
  /* n places in room i, or null */
  function seats(M, i, n) {
    const w = M.w, trap = new Set((M._traps || []).map(t => Math.floor(t.y) * w + Math.floor(t.x))), out = beside(M, i).filter(q => !trap.has(q[1] * w + q[0])).slice(0, n).map(([x, y, d]) => [x + 0.5 + DX[d] * 0.22, y + 0.5 + DY[d] * 0.22]), r = M.rooms[i], more = [];
    if (out.length < n) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (M._rid[y * w + x] === i && !M._blocked[y * w + x]) more.push([x + 0.5, y + 0.5, Math.hypot(x - r.mid[0], y - r.mid[1])]);
    for (const q of more.sort((a, b) => a[2] - b[2])) if (out.length < n && !out.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < 0.7)) out.push([q[0], q[1]]);
    return out.length < n ? null : out;
  }

  const plan = o => Object.assign({ late: true, odds: 0.02, walk: 0.74, lay, furnish, seats }, o);
  Object.assign(G.SPECIALS, {
    table: plan({ name: 'A long table', text: 'Everybody came. The one they came for has the best seat.', min: 25, build: longTable, low: ['sp_table'], head: 'sp_guest', set: ['sp_wreath', 'sp_coats', 'candles', 'sp_wreath'], scene: 'table' }),
    market: plan({ name: 'A flea market', text: 'Everything must go. Most of it has already gone once.', min: 45, build: c => squares(c, false), walk: 0.7, low: ['sp_stall', 'sp_stall', 'sp_rummage'], set: ['sp_rack', 'sp_crates', 'sp_rummage', 'barrel'], scene: 'market' }),
    waiting: plan({ name: 'A waiting room', text: 'Please take a number. Theirs all come before yours.', min: 65, build: rows, walk: 0.66, low: ['sp_chairs'], set: ['sp_plant', 'sp_chairs', 'sp_papers', 'sp_plant'], sign: 'sp_board', scene: 'waiting' }),
    staff: plan({ name: 'The staff plot', text: 'Reserved for gravediggers. One of the holes is your size.', min: 90, build: c => squares(c, true), walk: 0.72, low: ['sp_grave', 'sp_grave', 'sp_hole'], set: ['sp_barrow', 'sp_tools', 'sp_lunch', 'sp_tools'], sign: 'sp_yours', scene: 'staff' }),
    first: { late: true, odds: 0.02, min: 130, name: 'Floor 1, again', text: 'The same rats, the same graves. They have been practising.', home: true, style: 'rooms', biome: 0, lay: (M, c) => M.rooms.length >= c.want, furnish(M, t) { sign(M, t, 'sp_again'); } }
  });
  G.SOLID.sp_barrow = G.SOLID.sp_coats = G.SOLID.sp_rack = G.SOLID.sp_crates = G.SOLID.sp_plant = G.SOLID.sp_rummage = G.SOLID.sp_chairs = 1;

  /* what they are caught at, in the shape of js/data/scenes.js. Only on their own floor */
  D.crowds = {
    table: { n: 2, word: 'At the wake', pose: 'sitting', wears: 'sp_mug',
      lines: ['He was a good man. They have checked, and it was somebody else.', 'They have kept a chair for you. They had you down for spring.', 'Nobody has touched the ham. It has begun to look back.'] },
    market: { n: 1, word: 'Browsing', pose: 'back', wears: 'sp_tag',
      lines: ['They are only looking. They have been only looking since 1688.', 'Somebody is haggling over a foot. It is still in use.', 'Your spade has a price on it. You did not put it there.'] },
    waiting: { n: 2, word: 'By number', pose: 'sitting', wears: 'sp_ticket',
      lines: ['One at a time. The next is called once this one has been seen to.', 'Number 3,113 has left in a bag. Number 3,114, please.', 'The magazines are older than printing.'] },
    staff: { n: 1, word: 'On their break', pose: 'sitting', wears: 'sp_spade',
      lines: ['Nobody is digging. That is how you can tell they are professionals.', 'Six feet by noon, and look at those corners. You have had worse days.', 'They know your work. They have been talking about it.'] },
    /* what he was told when he was new, from the other side. One for each crowd, in this order */
    first: { word: 'Not their first day', lines: ['Press one of them and he goes first. They have pressed you.', 'You dug their graves. It was quiet work. They have come to complain.', 'You killed them. That was the job. The grudge stays theirs.', 'Whatever is done to them down here, they get better at it.', 'You know these floors. These floors know you.', 'The hole went a long way down. They looked at it, and waited.'] }
  };
  if (S) {
    const R = S.RULES, T = S.tuning;
    R.table = R.dinner; R.market = R.door; R.staff = R.asleep;
    /* the weakest is called first, and the next one when he has fallen */
    R.waiting = { wait: T.long, share: l => { l.sort((a, b) => a.maxHp - b.maxHp); }, begin: c => { c.list.forEach((m, i) => { if (i) c.still(m); }); }, fell: c => { for (const o of c.list) if (!o.dead && c.held.has(o)) { c.up(o); return; } } };
  }

  /* the kind of a floor when it is one of these, else null */
  const X = MD.Specials = { of: M => { const q = M && G.SPECIALS[M.special]; return q && q.late ? q : null; } };
  /* faces: enemies of floor 1. Everything that makes somebody dangerous, worth something or one of many comes from those who would have been here */
  X.guise = (own, faces) => own.map((d, i) => { const f = faces[i % faces.length]; return Object.assign({}, d, { id: f.id, name: f.name, tag: f.tag, desc: f.desc, family: f.family, biome: f.biome }); });
  /* a crowd no scene fits, too small or with somebody grim in it: they sit with the others and get up at once. Whoever is there on somebody's orders stands where he was put */
  X.settle = function (q, M, room, crew, api) {
    const d = D.crowds[q.scene]; if (!d || !crew.length || crew.some(e => e.boss || e.champion || e.errand || e.office)) return; const at = q.seats(M, room, crew.length); if (!at) return;
    crew.forEach((e, i) => { api.place(e, at[i][0], at[i][1]); e.pose = d.pose; if (!e.wears) e.wears = d.wears; e._near = S.tuning.near + 0.4; }); if (!crew[0].word) crew[0].word = d.word;
  };

  /* every kind of rare floor he has been on, for the Chronicle; and on his old first floor what was said to him then */
  (MD.Extras = MD.Extras || []).push({ id: 'specials', attach(run, api) {
    let said = 0; const kind = () => { const M = api.map(); return M && M.special; };
    return {
      floor(M) { said = 0; if (M.special) api.count('rare_' + M.special); let n = 0; for (const e of run.enemies) if (e.wears === 'sp_ticket') e.wears += ['', 1, 2, 3][n++ % 4]; },      // no two next to each other with the same number
      fight(pack) { if (kind() !== 'first' || !api.live() || pack.some(e => e.word)) return; const d = D.crowds.first, l = d.lines; api.emit('scene', { id: 'first', word: d.word, line: l[said++ % l.length], uids: pack.map(e => e.uid) }); }
    };
  } });
})(typeof window !== 'undefined' ? window : globalThis);
