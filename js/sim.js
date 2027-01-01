/* Marrowdeep sim: one descent, start to grave.
   MD.Sim.create(opts) returns a run (shape in DESIGN.md). The world advances in fixed cfg.tick steps, so a seed always
   gives the same descent. For live play the visible positions are interpolated between ticks; headless runs skip that,
   the bus and everything that only matters to eyes and ears.
   Private state lives in closures or in fields starting with an underscore.

   Other files hang on without this one knowing them: (MD.Extras = MD.Extras || []).push({ id, attach(run, api) }) . attach is called once for every descent, after the laws
   and the meetings and before the first floor, and returns null or a part: an object with any of these functions. A part that throws is left out for the rest of that descent.
     listen   floor(M), fight(pack), struck(e, how, info), crit(e, info), cast(a, echo), kill(e, info, excess), over(), tick(dt)
     change   blow(e, raw, info) -> raw, bear(e, dmg, info) -> dmg
     take over (true: the old code stays out of it)   chest(p), cache(p), shrine(p), sight(p)
     answer (the first one counts)   words(kind, p, event) -> { title, sub, word }, trapOf(p) -> { type, killer }, warden(def, floor, e) -> e.office
   What each is given and what api can do is in DESIGN.md, "The joint". */
(function (root) {
  'use strict';
  const MD = root.MD, cfg = MD.cfg, TAU = Math.PI * 2;
  const Sim = MD.Sim = {};

  /* ---------- tuning that only the sim cares about ---------- */
  const T = Sim.tuning = {
    engageDist: 3.2,            // tiles at which a visible pack notices the hero
    doorGap: 0.62,              // how far inside the room the hero stands to fight, so door posts hide nobody
    slideSpeed: 3.6,            // tiles/s for enemies closing in
    enrageAfter: 90,            // seconds of one fight before enemies gain 10% damage per second (compounding)
    lowLife: 0.35, hurtLife: 0.6,
    eliteReward: 3, championReward: 5, bossReward: 10, summonReward: 0.35, splitReward: 0.3,
    castGap: 0.35,              // seconds between two casts, so casts read as separate events
    stunGrace: 1.5,             // seconds after a stun during which an enemy cannot be stunned again
    minionCap: MD.Stats.deadMost, activeCap: 8,
    dotEvery: 0.5,
    stairsTime: 1.9, eventTime: 0.4, lookTime: 1.3,      // the walk down the steps; reaching for a thing; looking at what came of it
    shrineTime: 90,
    chestGold: 8, cacheGold: 5, cacheMarrow: 3,
    offerTime: 6, sightTime: 0.8, sightGap: 1.1,      // seconds for a choice somebody else asks for; standing before something that only wants looking at, and from how far
    draftNext: 6, draftQuick: 1.2, draftSkip: 0.8     // seconds for every further choice of the same hand (the first has cfg.draftTimeout), for one that needs no thinking about, and until a board without a wanted boon is rerolled by itself
  };
  const TYPES = MD.DAMAGE_TYPES;              // phys fire frost storm venom shadow
  const TI = {}; TYPES.forEach((t, i) => { TI[t] = i; });
  const RES_KEY = [null, 'resFire', 'resFrost', 'resStorm', 'resVenom', 'resShadow'];
  const VS_KEY = {}; MD.FAMILIES.forEach(f => { VS_KEY[f] = 'vs' + f[0].toUpperCase() + f.slice(1); });
  const DOT_TYPE = { bleed: 0, burn: 1, poison: 4 };
  const AIL_COUNTER = { bleed: 'bleeds', burn: 'burns', poison: 'poisons', chill: 'chills', shock: 'shocks', stun: 'stuns' };
  const KIND_COUNTER = { strike: 'casts_strike', bolt: 'casts_bolt', nova: 'casts_nova', dot: 'casts_bolt', buff: 'casts_buff', debuff: 'casts_buff', heal: 'casts_heal', summon: 'casts_summon' };
  const HOOKS = Sim.HOOKS = ['floor', 'fight', 'struck', 'crit', 'cast', 'kill', 'over', 'tick', 'blow', 'bear', 'chest', 'cache', 'shrine', 'sight', 'words', 'trapOf', 'warden'], WORDS = ['title', 'sub', 'word'];
  const BOON_WEIGHT = [100, 48, 20, 7, 1.8];

  /* Blessings last shrineTime seconds. Numbers are scaled by shrinePower. */
  const SHRINES = Sim.SHRINES = [
    { id: 'grudge', name: 'Shrine of anger', icon: 'sword', mods: [['allDamage', 'inc', 30]] },
    { id: 'haste', name: 'Shrine of haste', icon: 'speed', mods: [['attackSpeed', 'inc', 25], ['moveSpeed', 'inc', 10]] },
    { id: 'slab', name: 'Shrine of stone', icon: 'tombstone', mods: [['armour', 'inc', 60], ['damageTaken', 'inc', -12]] },
    { id: 'marrow', name: 'Shrine of marrow', icon: 'marrow', mods: [['marrowGain', 'inc', 50]] },
    { id: 'coffers', name: 'Shrine of gold', icon: 'coins', mods: [['goldGain', 'inc', 80], ['itemFind', 'inc', 40]] },
    { id: 'mercy', name: 'Shrine of mercy', icon: 'heart', heal: 40, mods: [['regenPct', 'add', 0.8]] },
    { id: 'moon', name: 'Shrine of mana', icon: 'moon', mods: [['manaRegen', 'inc', 100], ['cooldownRate', 'inc', 25]] },
    { id: 'keeneye', name: 'Shrine of precision', icon: 'eye', mods: [['critChance', 'add', 12], ['critMulti', 'add', 20]] },
    { id: 'wick', name: 'Shrine of light', icon: 'candle', mods: [['lightRadius', 'inc', 40], ['moveSpeed', 'inc', 25]] },
    { id: 'company', name: 'Shrine of minions', icon: 'ghost', mods: [['minionCount', 'add', 1], ['minionDamage', 'inc', 30]] }
  ];

  Sim.biomeOf = (f, seed, save) => (MD.biomeFor ? MD.biomeFor(f, seed, save) : Math.floor((f - 1) / cfg.biomeFloors) % 8);
  Sim.isBossFloor = f => f % 10 === 0;
  Sim.isChampionFloor = f => f % 10 === 5;
  const hash = (a, b) => { let h = Math.imul((a | 0) ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul((b | 0) + 0x7F4A7C15, 0xC2B2AE35); h ^= h >>> 15; h = Math.imul(h, 0x2545F491); return (h ^ h >>> 13) >>> 0 || 1; };
  const spell = t => { let h = 7; for (const c of String(t)) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h; };      // a name as a number, for dice of its own
  const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU; return d; };
  const values = o => Object.keys(o || {}).map(k => o[k]);

  /* ================================================================ floor generation */

  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
  const MARKERS = { torch: 1, chest: 1, chestopen: 1, shrine: 1, shrineused: 1, trapspikes: 1, stairs: 1, cache: 1, door: 1 };
  const SOLID = { coffin: 1, tombstone: 1, barrel: 1, pillar: 1, anvil: 1, brazier: 1, icicle: 1, statue: 1, pews: 1, throne: 1, campfire: 1 };

  function layRooms(rng, floor, bossy) {
    const grow = Math.min(1, (floor - 1) / 14);
    const size = () => MD.clamp(Math.round(15 + grow * 8 + rng.range(-1, 2)), 13, 25);
    const w = bossy ? Math.max(19, size()) : size(), h = bossy ? Math.max(17, size()) : size();
    const packs = bossy ? 3 + (floor > 30 ? 1 : 0) : Math.min(6, 3 + rng.int(0, floor < 3 ? 0 : Math.min(3, 1 + Math.floor(floor / 6))));
    const sides = floor === 1 ? 1 : rng.int(1, 2 + (grow > 0.5 ? 1 : 0));
    const want = 1 + packs + (bossy ? 1 : 0) + sides, rooms = [];
    const fits = (r, gap) => rooms.every(o => r.x >= o.x + o.w + gap || o.x >= r.x + r.w + gap || r.y >= o.y + o.h + gap || o.y >= r.y + r.h + gap);
    const put = (rw, rh, gap) => {
      const r = { x: rng.int(1, w - rw - 1), y: rng.int(1, h - rh - 1), w: rw, h: rh, kind: 'pack' };
      if (!fits(r, gap)) return false;
      rooms.push(r); return true;
    };
    if (bossy) for (let i = 0; i < 40 && !rooms.length; i++) put(rng.int(6, 7), rng.int(6, 7), 3);
    for (let i = 0; i < 260 && rooms.length < want; i++) {
      const big = i < 140 ? (floor < 4 ? 5 : 6) : 4;
      put(rng.int(3, big), rng.int(3, big), i < 160 ? 3 : 2);
    }
    if (rooms.length < 1 + packs + (bossy ? 1 : 0)) return null;
    return { w, h, rooms, packs };
  }

  /* Dijkstra tunnel from room a to room b. It keeps one wall between itself and every other room, enters rooms head-on and
     never through a corner, likes straight lines and joins existing corridors instead of running beside them. */
  function tunnel(M, rid, a, b) {
    const { w, h, cells, rooms } = M, best = new Int32Array(w * h * 4).fill(1e9), from = new Int32Array(w * h * 4).fill(-1), buckets = [];
    const corner = (x, y, r) => (x === r.x || x === r.x + r.w - 1) && (y === r.y || y === r.y + r.h - 1);
    const ringOk = (x, y) => {               // may this rock cell be opened without breaking into a third room or a corner?
      for (let d = 0; d < 4; d++) { const nx = x + DX[d], ny = y + DY[d], r = rid[ny * w + nx]; if (r >= 0 && ((r !== a && r !== b) || corner(nx, ny, rooms[r]))) return false; }
      return true;
    };
    const touches = (x, y, r) => { for (let d = 0; d < 4; d++) if (rid[(y + DY[d]) * w + x + DX[d]] === r) return true; return false; };
    const push = (cost, st, prev) => { if (cost >= best[st]) return; best[st] = cost; from[st] = prev; (buckets[cost] = buckets[cost] || []).push(st); };
    const A = rooms[a];
    for (let i = 0; i < A.w * A.h; i++) {
      const x = A.x + i % A.w, y = A.y + (i / A.w | 0);
      if (corner(x, y, A)) continue;
      for (let d = 0; d < 4; d++) {
        const nx = x + DX[d], ny = y + DY[d];
        if (nx < 1 || ny < 1 || nx > w - 2 || ny > h - 2 || rid[ny * w + nx] >= 0) continue;
        const open = cells[ny * w + nx] === 0;
        if (!open && !ringOk(nx, ny)) continue;
        push(open ? 0 : 14 + Math.round(3 * (Math.abs(x - (A.x + (A.w - 1) / 2)) * Math.abs(DY[d]) + Math.abs(y - (A.y + (A.h - 1) / 2)) * Math.abs(DX[d]))), (ny * w + nx) * 4 + d, -2);
      }
    }
    for (let c = 0; c < buckets.length; c++) {
      const q = buckets[c]; if (!q) continue;
      for (let qi = 0; qi < q.length; qi++) {
        const st = q[qi]; if (best[st] !== c) continue;
        const cell = st >> 2, dir = st & 3, x = cell % w, y = cell / w | 0;
        for (let d = 0; d < 4; d++) {
          if (d === (dir + 2) % 4) continue;
          const nx = x + DX[d], ny = y + DY[d], n = ny * w + nx, r = rid[n];
          if (r === b && !corner(nx, ny, rooms[b])) {
            for (let s = st; s >= 0; s = from[s]) cells[s >> 2] = 0;
            return true;
          }
          if (r >= 0 || nx < 1 || ny < 1 || nx > w - 2 || ny > h - 2) continue;
          let cost = c + (d === dir ? 0 : 8);
          if (cells[n] === 0) cost += 4;
          else {
            if (!ringOk(nx, ny) || touches(x, y, a) && touches(nx, ny, a) || touches(x, y, b) && touches(nx, ny, b)) continue;
            cost += touches(nx, ny, a) ? 30 : 10;
            for (let k = 0; k < 4; k++) { const mx = nx + DX[k], my = ny + DY[k], m = my * w + mx; if (m !== cell && rid[m] < 0 && cells[m] === 0) cost += 12; }
          }
          push(cost, n * 4 + d, st);
        }
      }
    }
    return false;
  }

  function connect(M, rid) {
    const n = M.rooms.length, inside = [0], tried = new Set();
    const mid = M.rooms.map(r => [r.x + r.w / 2, r.y + r.h / 2]);
    while (inside.length < n) {
      let bd = 1e9, bi = -1, bj = -1;
      for (const i of inside) for (let j = 0; j < n; j++) {
        if (inside.includes(j) || tried.has(i * 100 + j)) continue;
        const d = Math.abs(mid[i][0] - mid[j][0]) + Math.abs(mid[i][1] - mid[j][1]);
        if (d < bd) { bd = d; bi = i; bj = j; }
      }
      if (bi < 0) return false;
      tried.add(bi * 100 + bj);
      if (tunnel(M, rid, bi, bj)) inside.push(bj);
    }
    return true;
  }

  /* breadth-first distances over open, unblocked cells */
  function flood(M, cx, cy, out) {
    const { w, h, cells, _blocked: blk } = M, dist = out || new Int32Array(w * h); dist.fill(-1);
    const q = [cy * w + cx]; dist[q[0]] = 0;
    for (let i = 0; i < q.length; i++) {
      const c = q[i], dn = dist[c] + 1;
      if (cells[c + 1] === 0 && dist[c + 1] < 0 && !blk[c + 1]) { dist[c + 1] = dn; q.push(c + 1); }
      if (cells[c - 1] === 0 && dist[c - 1] < 0 && !blk[c - 1]) { dist[c - 1] = dn; q.push(c - 1); }
      if (cells[c + w] === 0 && dist[c + w] < 0 && !blk[c + w]) { dist[c + w] = dn; q.push(c + w); }
      if (cells[c - w] === 0 && dist[c - w] < 0 && !blk[c - w]) { dist[c - w] = dn; q.push(c - w); }
    }
    return dist;
  }

  const midCell = r => [r.x + (r.w >> 1), r.y + (r.h >> 1)];

  /* Builds one floor: geometry, furniture, lights and goals. Enemies are placed by the run, which knows their stats.
     opts: {chestChance, secretChance, propset} */
  Sim.makeFloor = function (rng, floor, opts) {
    if (MD.MapGen) return MD.MapGen.make(rng, floor, opts);
    const boss = Sim.isBossFloor(floor), champ = Sim.isChampionFloor(floor), bossy = boss || champ;
    let best = null, bestOff = 1e9;
    for (let attempt = 0; attempt < 60; attempt++) {
      const lay = layRooms(rng, floor, bossy); if (!lay) continue;
      const M = { w: lay.w, h: lay.h, cells: new Uint8Array(lay.w * lay.h).fill(1), rooms: lay.rooms, props: [], torches: [] };
      const rid = new Int8Array(M.w * M.h).fill(-1);
      M._rid = rid; M._blocked = new Uint8Array(M.w * M.h);
      M.rooms.forEach((r, i) => { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { rid[y * M.w + x] = i; M.cells[y * M.w + x] = 0; } });
      if (!connect(M, rid)) continue;
      const off = assignRooms(M, rng, floor, bossy, lay.packs);
      if (off < bestOff) { best = M; bestOff = off; }
      if (off === 0) break;
    }
    if (!best) best = plainFloor(bossy);
    furnish(best, rng, floor, opts || {});
    return best;
  };

  function doorsOf(M, r) {
    if (r.doors) return r.doors;
    const out = [];
    for (let x = r.x; x < r.x + r.w; x++) { if (M.cells[(r.y - 1) * M.w + x] === 0) out.push([x, r.y, 3]); if (M.cells[(r.y + r.h) * M.w + x] === 0) out.push([x, r.y + r.h - 1, 1]); }
    for (let y = r.y; y < r.y + r.h; y++) { if (M.cells[y * M.w + r.x - 1] === 0) out.push([r.x, y, 2]); if (M.cells[y * M.w + r.x + r.w] === 0) out.push([r.x + r.w - 1, y, 0]); }
    return out;
  }

  /* decides which room is what; returns how far the first floor misses its pacing target (0 = good) */
  function assignRooms(M, rng, floor, bossy, packs) {
    const R = M.rooms, W = M.w;
    let exit = 0, start = 0;
    const far = i => { const d = flood(M, ...midCell(R[i])); let b = i, bd = -1; R.forEach((r, j) => { const c = midCell(r), v = d[c[1] * W + c[0]]; if (j !== i && v > bd) { bd = v; b = j; } }); return b; };
    if (bossy) { start = far(0); } else { exit = far(rng.int(0, R.length - 1)); start = far(exit); }
    R[start].kind = 'start'; R[exit].kind = bossy ? 'boss' : 'exit';
    const rest = R.map((r, i) => i).filter(i => i !== start && i !== exit);
    // dead ends and small rooms make the best side rooms
    rest.sort((a, b) => doorsOf(M, R[a]).length - doorsOf(M, R[b]).length || R[a].w * R[a].h - R[b].w * R[b].h);
    const packRooms = bossy ? packs : packs - 1;          // the exit room holds the last pack
    const nSide = Math.max(0, rest.length - packRooms);
    rest.forEach((i, k) => { R[i].kind = k < nSide ? 'side' : 'pack'; });
    if (floor !== 1) return 0;
    const s = midCell(R[start]), d = flood(M, s[0], s[1]);
    let near = 1e9; R.forEach(r => { if (r.kind === 'pack' || r.kind === 'exit') { const c = midCell(r); near = Math.min(near, d[c[1] * W + c[0]]); } });
    return near < 10 ? 10 - near : near > 12 ? near - 12 : 0;
  }

  /* three rooms on a string, in case sixty attempts at something better all failed */
  function plainFloor(bossy) {
    const M = { w: 23, h: 11, cells: new Uint8Array(253).fill(1), rooms: [{ x: 2, y: 3, w: 3, h: 4, kind: 'start' }, { x: 8, y: 3, w: 4, h: 5, kind: 'pack' }, { x: 15, y: 2, w: 6, h: 6, kind: bossy ? 'boss' : 'exit' }], props: [], torches: [] };
    M._rid = new Int8Array(253).fill(-1); M._blocked = new Uint8Array(253);
    M.rooms.forEach((r, i) => { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { M._rid[y * 23 + x] = i; M.cells[y * 23 + x] = 0; } });
    for (let x = 5; x < 15; x++) M.cells[5 * 23 + x] = 0;
    return M;
  }

  function furnish(M, rng, floor, opts) {
    const { w, cells, rooms, props, _blocked: blk, _rid: rid } = M, at = (x, y) => y * w + x;
    const keep = new Uint8Array(w * M.h);          // cells furniture must leave alone
    const lit = new Uint8Array(w * M.h);
    let pid = 1;
    const add = (type, x, y, ang, state, extra) => { const p = Object.assign({ id: pid++, type, x, y, ang, state: state || '' }, extra); if (SOLID[type]) p.solid = true; props.push(p); return p; };
    const doors = rooms.map(r => doorsOf(M, r));
    rooms.forEach((r, i) => { for (const [x, y, d] of doors[i]) { keep[at(x, y)] = 1; const ix = x - DX[d], iy = y - DY[d]; if (rid[at(ix, iy)] === i) keep[at(ix, iy)] = 1; } });
    M.goals = [];

    /* wall-side cells of a room: [x, y, inward dir, isCorner] */
    const edges = r => {
      const out = [];
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
        const l = x === r.x, rr = x === r.x + r.w - 1, t = y === r.y, b = y === r.y + r.h - 1;
        if (!(l || rr || t || b)) continue;
        out.push([x, y, t ? 1 : b ? 3 : l ? 0 : 2, (l || rr) && (t || b)]);
      }
      return out;
    };
    /* the wall spot furthest from the doors, for things the hero walks up to */
    const feature = i => {
      const r = rooms[i]; let best = null, bs = -1;
      for (const e of edges(r)) {
        if (e[3] || keep[at(e[0], e[1])]) continue;
        let s = 99; for (const d of doors[i]) s = Math.min(s, Math.abs(d[0] - e[0]) + Math.abs(d[1] - e[1]));
        s += (e[2] % 2 ? 1 - Math.abs(e[0] - (r.x + (r.w - 1) / 2)) / r.w : 1 - Math.abs(e[1] - (r.y + (r.h - 1) / 2)) / r.h) + rng() * 0.2;
        if (s > bs) { bs = s; best = e; }
      }
      return best;
    };
    const placeFeature = (i, type, state, back) => {
      const e = feature(i); if (!e) return null;
      const [x, y, d] = e, p = add(type, x + 0.5 - DX[d] * back, y + 0.5 - DY[d] * back, Math.atan2(DY[d], DX[d]), state);
      blk[at(x, y)] = 1; keep[at(x, y)] = 1; keep[at(x + DX[d], y + DY[d])] = 1;
      return { prop: p, cell: [x + DX[d], y + DY[d]] };
    };

    const start = rooms.findIndex(r => r.kind === 'start'), exit = rooms.findIndex(r => r.kind === 'exit' || r.kind === 'boss');
    const sc = midCell(rooms[start]);
    M.start = { x: sc[0] + 0.5, y: sc[1] + 0.5 }; keep[at(sc[0], sc[1])] = 1;
    const st = placeFeature(exit, 'stairs', '', 0.1) || { prop: add('stairs', rooms[exit].x + 0.5, rooms[exit].y + 0.5, 0), cell: midCell(rooms[exit]) };
    M.exit = { x: st.prop.x, y: st.prop.y }; M._exitCell = st.cell;

    rooms.forEach((r, i) => {
      if (r.kind === 'pack' || r.kind === 'exit' || r.kind === 'boss') M.goals.push({ type: 'pack', room: i, cell: midCell(r) });
      if (r.kind !== 'side') return;
      let g = null;
      if (rng.chance(opts.chestChance == null ? 25 : opts.chestChance)) { r.kind = 'chest'; g = placeFeature(i, 'chest', 'closed', 0.2); }
      else if (rng.chance(floor === 1 ? 35 : 45)) { r.kind = 'shrine'; g = placeFeature(i, 'shrine', 'ready', 0.2); }
      if (g) M.goals.push({ type: r.kind, room: i, cell: g.cell, prop: g.prop });
      else { if (r.kind !== 'side') r.kind = 'side'; if (rng.chance(55)) M.goals.push({ type: 'look', room: i, cell: midCell(r) }); }
    });
    if (rng.chance(opts.secretChance || 0)) {
      const spots = rooms.map((r, i) => i).filter(i => rooms[i].kind === 'side' || rooms[i].kind === 'pack');
      if (spots.length) { const i = rng.pick(spots), g = placeFeature(i, 'cache', 'hidden', 0.25); if (g) M.goals.push({ type: 'cache', room: i, cell: g.cell, prop: g.prop }); }
    }

    /* torches: on straight stretches of wall, two cells clear of any opening or corner */
    const solid = (x, y) => cells[at(x, y)] === 1;
    const faces = [];
    rooms.forEach((r, i) => {
      const list = [];
      for (const [x, y, d, c] of edges(r)) {
        if (c) continue;
        const wx = x - DX[d], wy = y - DY[d], sx = DY[d] ? 1 : 0, sy = DX[d] ? 1 : 0;
        if (solid(wx, wy) && solid(wx + sx, wy + sy) && solid(wx - sx, wy - sy)) list.push({ x: x + 0.5 - DX[d] * 0.5, y: y + 0.5 - DY[d] * 0.5, nx: DX[d], ny: DY[d], cell: at(x, y), room: i, d });
      }
      const l = rng.shuffle(list).sort((a, b) => blk[a.cell] - blk[b.cell]);
      if (l[0]) faces.push([0, l[0]]);
      const opp = l.find(f => l[0] && f.d === (l[0].d + 2) % 4) || l.find(f => l[0] && f.d !== l[0].d);
      if (opp) faces.push([r.w * r.h >= 16 ? 1 : 2, opp]);
      if (r.kind === 'boss') for (const f of l) if (f !== l[0] && f !== opp && f.d !== l[0].d && f.d !== (opp || l[0]).d) { faces.push([0, f]); break; }
    });
    const halls = [];
    for (let y = 1; y < M.h - 1; y++) for (let x = 1; x < w - 1; x++) {
      if (solid(x, y) || rid[at(x, y)] >= 0) continue;
      const hor = [-1, 0, 1].every(k => !solid(x + k, y) && rid[at(x + k, y)] < 0 && solid(x + k, y - 1) && solid(x + k, y + 1));
      const ver = [-1, 0, 1].every(k => !solid(x, y + k) && rid[at(x, y + k)] < 0 && solid(x - 1, y + k) && solid(x + 1, y + k));
      if (hor || ver) halls.push([x, y, hor ? (rng() < 0.5 ? 1 : 3) : (rng() < 0.5 ? 0 : 2)]);
    }
    const lamps = [];
    for (const [x, y, d] of rng.shuffle(halls)) {
      if (lamps.length >= 4) break;
      if (lamps.some(l => Math.abs(l.cx - x) + Math.abs(l.cy - y) < 5)) continue;
      lamps.push({ x: x + 0.5 - DX[d] * 0.5, y: y + 0.5 - DY[d] * 0.5, nx: DX[d], ny: DY[d], cell: at(x, y), cx: x, cy: y });
    }
    const target = MD.clamp(rooms.length + 3, 6, 12);
    const order = faces.filter(f => f[0] === 0).map(f => f[1]).concat(lamps.slice(0, 2), faces.filter(f => f[0] === 1).map(f => f[1]), lamps.slice(2), faces.filter(f => f[0] === 2).map(f => f[1]));
    for (const f of order.slice(0, target)) { M.torches.push({ x: f.x, y: f.y, nx: f.nx, ny: f.ny }); lit[f.cell] = 1; }

    /* traps lie on corridor floors, never next to a room */
    M._traps = [];
    const nTraps = floor < 2 ? 0 : rng.int(0, Math.min(3, 1 + Math.floor(floor / 8)));
    for (const [x, y] of rng.shuffle(halls)) {
      if (M._traps.length >= nTraps) break;
      if (M._traps.some(t => Math.abs(t.x - x - 0.5) + Math.abs(t.y - y - 0.5) < 5)) continue;
      M._traps.push(add('trapspikes', x + 0.5, y + 0.5, 0, 'armed'));
    }

    /* furniture: corners first, then along the walls, all from the biome's set */
    const set = (opts.propset && opts.propset.length ? opts.propset : ['bones', 'coffin', 'tombstone', 'candles']).filter(p => !MARKERS[p]);
    if (set.length) rooms.forEach((r, i) => {
      const spots = rng.shuffle(edges(r)).filter(e => !keep[at(e[0], e[1])] && !blk[at(e[0], e[1])] && !(lit[at(e[0], e[1])]));
      spots.sort((a, b) => (b[3] ? 1 : 0) - (a[3] ? 1 : 0));
      let n = Math.min(spots.length, Math.round(r.w * r.h * rng.range(0.14, 0.26)) + (r.kind === 'start' ? 0 : 1));
      const main = rng.pick(set), used = [];
      for (const [x, y, d, c] of spots) {
        if (n <= 0) break;
        if (!c && rng() < 0.35) continue;
        const type = rng() < 0.45 ? main : rng.pick(set), off = SOLID[type] ? 0.16 : 0.24;
        let ox = -DX[d] * off, oy = -DY[d] * off;
        if (c) { ox = x === r.x ? -off : off; oy = y === r.y ? -off : off; }
        const p = add(type, x + 0.5 + ox, y + 0.5 + oy, c ? Math.atan2(-oy, -ox) : Math.atan2(DY[d], DX[d]));
        blk[at(x, y)] = 1; used.push(p); n--;
      }
    });

    /* nothing above may cut the hero off: if it did, clear the furniture out of the way */
    const need = M.goals.map(g => g.cell).concat([M._exitCell]);
    const reach = () => { const d = flood(M, sc[0], sc[1]); return need.filter(c => d[at(c[0], c[1])] < 0); };
    let bad = reach();
    if (bad.length) {
      const fixed = new Set(M.goals.filter(g => g.prop).map(g => g.prop).concat([st.prop]));
      M.props = props.filter(p => { if (fixed.has(p) || p.type === 'trapspikes') return true; blk[at(Math.floor(p.x), Math.floor(p.y))] = 0; return false; });
      bad = reach();
      M.goals = M.goals.filter(g => !bad.includes(g.cell));
    }
    M.seen = new Uint8Array(w * M.h);
  }

  /* ================================================================ one descent */

  /* he asked for other boons, or switched the habit on or off, with the cards on the table */
  MD.bus.on('change', d => { const r = MD.run; if (d && r && r.draft && r.rethink && (d.what === 'recall' || d.what === 'prefs' || d.what === 'tree')) r.rethink(); });

  Sim.create = function (opts) {
    opts = opts || {};
    const DATA = MD.DATA || {}, save = opts.save || {}, watched = !opts.headless;
    let live = watched;                        // follows run.headless, which the app flips while the tab is hidden
    const seed = (opts.seed == null ? Date.now() : opts.seed) >>> 0 || 1;
    const rng = MD.rng(hash(seed, 77));
    const tick = cfg.tick;
    const emit = (ev, d) => MD.bus.emit(ev, d);

    /* ---------- stats: folded meta sources + everything gained in this descent ---------- */
    const fold = src => {                     // hundreds of tree nodes collapse to one entry per stat and kind
      const add = {}, inc = {}, more = {}, out = [];
      const put = m => { if (m[1] === 'add') add[m[0]] = (add[m[0]] || 0) + m[2]; else if (m[1] === 'inc') inc[m[0]] = (inc[m[0]] || 0) + m[2]; else more[m[0]] = (more[m[0]] || 1) * (1 + m[2] / 100); };
      for (const s of src) { const l = s && s.mods ? s.mods : s; if (!l || !l.length) continue; if (typeof l[0] === 'string') put(l); else for (const m of l) put(m); }
      for (const k in add) out.push([k, 'add', add[k]]);
      for (const k in inc) out.push([k, 'inc', inc[k]]);
      for (const k in more) out.push([k, 'more', (more[k] - 1) * 100]);
      return out;
    };
    let baseMods = opts.sources ? fold(opts.sources) : null;
    const baseStats = opts.stats || null;
    const hero = { x: 0, y: 0, ang: 0, hp: 1, maxHp: 1, ward: 0, wardMax: 0, mana: 0, manaMax: 0, level: 1, xp: 0, xpNext: cfg.xpToLevel(1), swing: 0, lastSwing: -99, lastHit: -99, target: null,
      abilities: [], buffs: [], ailments: [], flask: { n: 0, max: 0 }, revives: 0, minions: [], combo: 0 };
    const run = { seed, floor: 1, biome: 0, depthStart: 1, time: 0, state: 'walk', ended: false, map: null, hero, S: null, enemies: [],
      loot: { marrow: 0, gold: 0, items: [] }, kills: 0, killsBy: {}, boons: {}, draft: null, killedBy: null, dps: 0, best: { hit: 0 },
      cleared: 0, casts: {}, counters: {}, headless: !live, patience: null /* seconds until this fight starts to hurt more, below nothing once it does, null between fights */, outstayed: 0 /* how many seconds he is over it, for the stone */, autoDraft: !!opts.autoDraft /* everything at once: boons and meetings */, autoMeet: !!(opts.autoMeet || opts.autoDraft), first: opts.first || null /* whom he hits first (js/first.js), the weakest when missing */ };

    let S, typeMult = [1, 1, 1, 1, 1, 1], weaponBase = 4, avgHit = 4, miserDigits = 1;
    const boonMods = [];
    const buffMods = () => { const out = []; for (const b of hero.buffs) if (b._mods) out.push(b._mods); return out; };
    function recompute() {
      const lists = [];
      if (hero.level > 1) lists.push(MD.Stats.scale(cfg.levelMods, hero.level - 1));
      for (const b of boonMods) lists.push(b);
      for (const b of buffMods()) lists.push(b);
      if (baseMods) {
        lists.push(baseMods);
        S = MD.Stats.compute(lists);
        if (S.ks_spellblade) { lists.push([['attackDamage', 'inc', S._incSpell / 2]]); S = MD.Stats.compute(lists); }
      } else if (baseStats) {
        // no source list was handed over: layer the descent's modifiers on the finished numbers
        S = Object.assign({}, baseStats);
        for (const l of lists) for (const m of l) { const d = MD.STATS[m[0]]; S[m[0]] = MD.clamp(m[1] === 'add' ? S[m[0]] + m[2] : S[m[0]] * (1 + m[2] / 100), d.min, d.max); }
        if (S.ks_spellblade) S.attackDamage *= 1 + (S._incSpell || 0) / 200;
      } else S = MD.Stats.compute(lists);
      run.S = S; S._stay = kept;      // for the advice (js/stats.js: raised)
      typeMult = [S.physDamage, S.fireDamage, S.frostDamage, S.stormDamage, S.venomDamage, S.shadowDamage];
      weaponBase = MD.Stats.blade(S);
      avgHit = (weaponBase * S.physDamage + S.flatFire * S.fireDamage + S.flatFrost * S.frostDamage + S.flatStorm * S.stormDamage + S.flatShadow * S.shadowDamage) * S.attackDamage * S.allDamage;
      const hr = hero.maxHp ? hero.hp / hero.maxHp : 1, mr = hero.manaMax ? hero.mana / hero.manaMax : 1;
      hero.maxHp = S.maxHp; hero.hp = S.maxHp * hr;
      hero.manaMax = S.mana; hero.mana = S.mana * mr;
      if (S.ward > hero.wardMax && !fight) hero.ward += S.ward - hero.wardMax;
      hero.wardMax = S.ward;
      hero.flask.max = Math.floor(S.flaskCharges);
      syncMinions();
    }

    /* his numbers without what passes again in a minute (blessings, boosts): what a card would add is held against these */
    run.lasting = function () {
      if (!baseMods || !buffMods().length) return S; const l = (hero.level > 1 ? [MD.Stats.scale(cfg.levelMods, hero.level - 1)] : []).concat(boonMods, [baseMods]), s = MD.Stats.compute(l), o = s.ks_spellblade ? MD.Stats.compute(l.concat([[['attackDamage', 'inc', s._incSpell / 2]]])) : s;
      o._stay = kept; return o;
    };

    /* ---------- counters: batched so a flurry of hits costs one call a second ---------- */
    let pending = {}, flushT = 0;
    const count = (k, n) => { pending[k] = (pending[k] || 0) + (n == null ? 1 : n); };
    function flush() {
      const track = MD.Meta && MD.Meta.track, p = pending; pending = {}; flushT = 0;
      for (const k in p) { run.counters[k] = (run.counters[k] || 0) + p[k]; if (track) MD.Meta.track(k, p[k]); }
    }

    /* ---------- descent-wide state ---------- */
    const deepest = Math.max(save.maxFloorEver || 0, (save.best && save.best.floor) || 0);
    let M, dist, mapRng;                       // current map, scratch distance field, per-floor rng
    let hx = 0, hy = 0, ha = 0, px = 0, py = 0, pa = 0, turnV = 0, vel = 0;   // true hero pose, last tick's pose, turn and walk speed
    let path = null, goal = null, goals = [], stateT = 0, touched = false, pauseT = 0, stepAcc = 0, stepCell = -1, roomSeen = null;
    let fight = null;                          // {t, list, boss}
    let act = [];                              // living enemies in the fight
    let forced = null, comboUid = null, attacks = 0, ghost = false, execT = 0, safeT = 0, safeDur = 0, undyingUsed = false;
    let flaskT = 0, heroDotT = 0, stolen = 0, castT = 0, dmgAcc = 0, regenAcc = 0;
    const dealtBy = run.dealt = { blows: 0, helpers: 0, thorns: 0, bleed: 0, burn: 0, poison: 0, other: 0 };      // life and shield taken off, by what took it (js/sums.js). Abilities join under their own id
    let rage = [], lastKillT = -9, streak = 0, temps = [], kept = 0, keptTell = null, rest = {}, pendingDrafts = [], uid = 1, acc = 0, announced = false;
    const status = {};                         // hero ailments by id
    let law = null;                            // js/exhume.js: the rules of another place, or of an epitaph
    let meet = null;                           // js/encounters.js, attached before the first floor
    const H = {}, asked = []; for (const h of HOOKS) H[h] = null;      // one list per hook, null while nobody listens. asked: offers waiting for a quiet moment
    function unhook(q, where, err) {
      if (q.off) return; q.off = true; for (const h of HOOKS) if (H[h]) { const l = H[h].filter(o => o !== q); H[h] = l.length ? l : null; }
      console.warn('Marrowdeep: "' + q.id + '" failed in ' + where + ' and is left out for the rest of this run.', err);
    }
    function tell(h, a, b, c) { const l = H[h]; if (l) for (let i = 0; i < l.length && !run.ended; i++) if (!l[i].off) try { l[i].part[h](a, b, c); } catch (x) { unhook(l[i], h, x); } }
    function answer(h, a, b, c) { const l = H[h]; if (l) for (let i = 0; i < l.length; i++) if (!l[i].off) try { const r = l[i].part[h](a, b, c); if (r) return r; } catch (x) { unhook(l[i], h, x); } return null; }
    function weighed(h, e, v, info) { const l = H[h]; if (l) for (let i = 0; i < l.length && !run.ended; i++) if (!l[i].off) try { const r = l[i].part[h](e, v, info); if (typeof r === 'number' && r >= 0 && r <= 1e300) v = r; } catch (x) { unhook(l[i], h, x); } return v; }
    /* an event with whatever words somebody has for it. Only ever asked when somebody is looking */
    function worded(kind, p, d) { const w = H.words && answer('words', kind, p, d); if (w) for (const k of WORDS) if (typeof w[k] === 'string') d[k] = w[k]; return d; }
    const mainWeapon = (() => {
      const u = save.equip && save.equip.weapon, it = u != null && (save.items || []).find(i => i.uid === u);
      const v = DATA.vocations && DATA.vocations[opts.vocation || save.voc];
      return (it && it.type) || (v && v.weapon) || 'spade';
    })();
    const hitsWeapon = 'hits_' + mainWeapon;
    run.openSets = MD.Items && MD.Items.openSets ? MD.Items.openSets((save.items || []).filter(i => i && i.set && Object.values(save.equip || {}).includes(i.uid))) : [];      // what he went down with decides, as with everything he wears
    const alive = e => !e.dead;
    const lowLife = () => hero.hp < hero.maxHp * T.lowLife;

    /* ================================ floors */

    const enemyPool = b => {
      const all = values(DATA.enemies), l = all.filter(e => e.biome === b && !e.boss);
      return l.length ? l : all.filter(e => !e.boss);
    };
    const FALLBACK_ENEMY = { id: 'bonerat', name: 'Bone rat', family: 'beast', biome: 0, hp: 1, dmg: 1, speed: 0.6, armour: 1, type: 'phys', res: {}, weight: 1, pack: [1, 2], traits: [] };

    /* rank: '' | 'elite' | 'champion' | 'boss' */
    function makeEnemy(d, floor, rank, r) {
      const mods = values(DATA.eliteMods).filter(m => floor > 5 || (m.trait !== 'shielding' && m.trait !== 'summoner')), mod = rank === 'elite' || rank === 'champion' ? (mods.length ? r.pick(mods) : { id: 'grim', name: 'Grim', hp: 1, dmg: 1, speed: 1 }) : null;
      const hpM = rank === 'boss' ? cfg.bossHpMult : rank === 'champion' ? cfg.championHpMult : rank === 'elite' ? cfg.eliteHpMult : 1;
      const dmM = rank === 'boss' ? cfg.bossDmgMult : rank === 'champion' ? cfg.championDmgMult : rank === 'elite' ? cfg.eliteDmgMult : 1;
      const traits = (d.traits || []).slice(); if (mod && mod.trait && !traits.includes(mod.trait)) traits.push(mod.trait);
      const flag = {}; for (const t of traits) flag[t] = true;
      const hp = Math.min(1e300, cfg.enemyHp(floor) * (d.hp || 1) * hpM * (mod ? mod.hp || 1 : 1));   // past floor 1700 the curve leaves the number line
      const arm = cfg.enemyArmour(floor) * (d.armour == null ? 1 : d.armour) * (flag.armoured ? 2 : 1);
      const st = {}; for (const k of ['bleed', 'burn', 'poison', 'chill', 'shock', 'stun']) st[k] = { n: 0, t: 0 };
      const res = TYPES.map(t => MD.clamp((d.res && d.res[t]) || 0, -100, 90) / 100);
      return { uid: uid++, id: d.id, name: mod ? mod.name + ' ' + d.name.replace(/^The /, '').toLowerCase() : d.name, family: d.family, boss: rank === 'boss', champion: rank === 'champion', elite: mod ? mod.id : null, floor,
        hp, maxHp: hp, shield: 0, dmg: Math.min(1e300, cfg.enemyDmg(floor) * (d.dmg || 1) * dmM * (mod ? mod.dmg || 1 : 1)), type: d.type || 'phys', traits, x: 0, y: 0, home: { x: 0, y: 0 }, active: false, atk: 0, lastAtk: -99, lastHit: -99, spawnT: run.time,
        dead: false, deadT: 0, status: st, phased: false, idle: 0 /* seconds in which he does nothing at all */, office: null, pose: '', wears: '', word: '',
        _d: d, _f: flag, _speed: (d.speed || 0.6) * (mod ? mod.speed || 1 : 1), _arm: arm, _armK: cfg.armourK(floor), _res: res, _reward: rank === 'boss' ? T.bossReward : rank === 'champion' ? T.championReward : rank === 'elite' ? T.eliteReward : 1,
        _x: 0, _y: 0, _px: 0, _py: 0, _sx: 0, _sy: 0, _slide: 0, _slideD: 1, _pack: -1, _atk: 0, _tm: 0, _phaseT: 0, _dotT: 0, _bleeds: [], _poisons: [], _burn: null, _rots: [], _stunOk: 0, _hex: 0, _hexT: 0 };
    }
    const place = (e, x, y) => { e.x = e._x = e._px = e.home.x = x; e.y = e._y = e._py = e.home.y = y; };

    /* home: the area this floor belongs to, which is not what it looks like when he is back on his first one (js/specials.js) */
    function populate(home) {
      const pool = home === run.biome ? enemyPool(home) : MD.Specials.guise(enemyPool(home), enemyPool(run.biome)), all = values(DATA.enemies), f = run.floor; if (!pool.length) pool.push(FALLBACK_ENEMY); run.locals = pool;      // who else turns up on this floor comes from here too
      const maxPack = Math.min(cfg.maxPack, f === 1 ? 2 : 2 + Math.floor(f / 3));
      let first = f === 1;
      const order = M.goals.filter(g => g.type === 'pack');
      if (first) { const d = flood(M, Math.floor(M.start.x), Math.floor(M.start.y)); order.sort((a, b) => d[a.cell[1] * M.w + a.cell[0]] - d[b.cell[1] * M.w + b.cell[0]]); }
      order.forEach((g, gi) => {
        const r = M.rooms[g.room], group = [], r2 = mapRng;
        if (r.kind === 'boss') {
          if (Sim.isBossFloor(f) || law && law.bosses) {
            const bosses = all.filter(e => e.boss && e.biome === run.biome), boss = law && law.guest && law.guest(f) || (bosses.length ? r2.pick(bosses) : all.find(e => e.boss) || pool[0]);
            group.push(makeEnemy(boss, f, 'boss', r2));
          } else {
            const d = r2.weighted(pool, e => e.weight || 1), e = makeEnemy(d, f, 'champion', r2); group.push(e); if (H.warden) e.office = answer('warden', d, f, e);
            for (let i = r2.int(0, f > 10 ? 2 : 1); i > 0; i--) group.push(makeEnemy(r2.weighted(pool, e => e.weight || 1), f, '', r2));
          }
        } else if (M.special === 'silent') {
          const e = makeEnemy(r2.weighted(pool, d => d.weight || 1), f, 'champion', r2); e._reward *= 1.8; group.push(e);
        } else {
          const lead = r2.weighted(pool, e => e.weight || 1), p = lead.pack || [1, 2];
          const n = first ? 1 : MD.clamp(r2.int(p[0], p[1]), 1, maxPack);
          const elite = !first && f > 1 && r2.chance(S.eliteChance);
          for (let i = 0; i < n; i++) group.push(makeEnemy(i && r2() < 0.3 ? r2.weighted(pool, e => e.weight || 1) : lead, f, elite && !i ? 'elite' : '', r2));
          first = false;
        }
        const cx = r.cx || r.x + r.w / 2, cy = r.cy || r.y + r.h / 2, turn = r2() * TAU, rad = group.length > 1 ? 0.62 + group.length * 0.07 : 0;
        group.forEach((e, i) => {
          const lone = i === 0 && (e.boss || e.champion || group.length > 3), k = lone ? 0 : rad;
          let ex = cx + Math.cos(turn + i * TAU / group.length) * k, ey = cy + Math.sin(turn + i * TAU / group.length) * k;
          ex = MD.clamp(ex, r.x + 0.45, r.x + r.w - 0.45); ey = MD.clamp(ey, r.y + 0.45, r.y + r.h - 0.45);
          if (M._blocked[Math.floor(ey) * M.w + Math.floor(ex)]) { ex = cx + (i % 2 ? 0.3 : -0.3); ey = cy + (i % 3 - 1) * 0.3; }
          place(e, ex, ey); e._pack = gi; run.enemies.push(e);
        });
        g.pack = gi;
      });
    }

    function enterFloor(f) {
      run.floor = f; run.biome = law && law.biome != null ? law.biome : Sim.biomeOf(f, seed, { maxFloorEver: deepest });
      mapRng = MD.rng(hash(seed, f * 31 + 5));
      const biome = DATA.biomes && DATA.biomes[run.biome];
      M = run.map = Sim.makeFloor(mapRng, f, { chestChance: S.chestChance, secretChance: S.secretChance, propset: biome && biome.propset, biome: run.biome, deepest, last: M && M.style, place: !!(law && law.biome != null) }); const home = run.biome; if (M.biome != null) run.biome = M.biome;
      dist = new Int32Array(M.w * M.h);
      run.enemies = []; act = []; fight = null; hero.target = null; forced = null;
      if (kept) { temps = temps.filter(t => !t.by); rest = {}; syncMinions(); keptTell(0); }
      populate(home); if (law) law.floor(M);
      if (meet) meet.populate(M, f); if (H.floor) tell('floor', M);
      goals = M.goals.slice(); goal = null; path = null; roomSeen = new Uint8Array(M.rooms.length); stepCell = -1;
      hx = px = M.start.x; hy = py = M.start.y; vel = turnV = 0; pauseT = 0.25;
      undyingUsed = false; hero.flask.n = hero.flask.max; hero.ward = Math.max(hero.ward, hero.wardMax);
      nextGoal();
      if (path) { const q = pointAt(Math.min(1, path.len)); ha = Math.atan2(q[1] - hy, q[0] - hx); }
      pa = ha; hero.x = hx; hero.y = hy; hero.ang = ha;
      placeMinions(true); reveal();
      run.state = 'walk';
      if (live && announced) emit('floor', { floor: f, biome: run.biome, boss: Sim.isBossFloor(f) });
    }

    /* ================================ walking */

    const isWall = (x, y) => M.cells[Math.floor(y) * M.w + Math.floor(x)] !== 0;
    function sight(x0, y0, x1, y1) {
      const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 0.12);
      for (let i = 1; i < n; i++) { const t = i / n; if (isWall(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) return false; }
      return true;
    }
    /* can the hero cut straight across a room between two points without brushing furniture? */
    function clearRun(x0, y0, x1, y1) {
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.2);
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        for (let k = 0; k < 4; k++) if (M._blocked[Math.floor(y + (k & 1 ? 0.34 : -0.34)) * M.w + Math.floor(x + (k & 2 ? 0.34 : -0.34))]) return false;
      }
      return true;
    }

    /* Route = steepest descent on the goal's distance field, preferring to keep going straight; then rooms are crossed
       in straight lines and every corner is rounded with a short curve. Stored as closely spaced points. */
    function buildPath(cx, cy) {
      const w = M.w, d = flood(M, cx, cy, dist); let x = Math.floor(hx), y = Math.floor(hy);
      if (d[y * w + x] < 0) return null;
      const cells = [[x, y]]; let dir = -1;
      while (d[y * w + x] > 0) {
        const v = d[y * w + x] - 1; let nd = -1;
        if (dir >= 0 && d[(y + DY[dir]) * w + x + DX[dir]] === v) nd = dir;
        else for (let k = 0; k < 4; k++) if (d[(y + DY[k]) * w + x + DX[k]] === v) { nd = k; break; }
        dir = nd; x += DX[nd]; y += DY[nd]; cells.push([x, y]);
      }
      const pts = [[hx, hy]], room = c => M._rid[c[1] * w + c[0]];
      let i = 0;
      while (i < cells.length - 1) {
        let j = i + 1;
        if (room(cells[i]) >= 0) {
          const p = pts[pts.length - 1];
          let k = j; while (k + 1 < cells.length && room(cells[k + 1]) === room(cells[i])) k++;
          if (room(cells[k]) === room(cells[i])) for (; k > j; k--) if (clearRun(p[0], p[1], cells[k][0] + 0.5, cells[k][1] + 0.5)) { j = k; break; }
        }
        // after a fight the hero may stand off the centre line: step back onto it before squeezing through a door
        if (!i && j === 1) { const c = cells[0], n = cells[1], off = n[0] === c[0] ? hx - c[0] - 0.5 : hy - c[1] - 0.5; if (Math.abs(off) > 0.1) pts.push([c[0] + 0.5, c[1] + 0.5]); }
        pts.push([cells[j][0] + 0.5, cells[j][1] + 0.5]); i = j;
      }
      if (cells.length === 1) pts.push([cx + 0.5, cy + 0.5]);
      const X = [hx], Y = [hy];
      const lineTo = (ax, ay, bx, by) => { const l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(l / 0.1)); for (let s = 1; s <= n; s++) { X.push(ax + (bx - ax) * s / n); Y.push(ay + (by - ay) * s / n); } };
      let ax = hx, ay = hy;
      for (let k = 1; k < pts.length; k++) {
        const c = pts[k], n = pts[k + 1];
        if (!n) { lineTo(ax, ay, c[0], c[1]); break; }
        const l0 = Math.hypot(c[0] - pts[k - 1][0], c[1] - pts[k - 1][1]) || 1, l1 = Math.hypot(n[0] - c[0], n[1] - c[1]) || 1, r0 = Math.min(0.5, l0 / 2), r1 = Math.min(0.5, l1 / 2);
        const sx = c[0] + (pts[k - 1][0] - c[0]) / l0 * r0, sy = c[1] + (pts[k - 1][1] - c[1]) / l0 * r0, ex = c[0] + (n[0] - c[0]) / l1 * r1, ey = c[1] + (n[1] - c[1]) / l1 * r1;
        lineTo(ax, ay, sx, sy);
        for (let s = 1; s <= 8; s++) { const t = s / 8, u = 1 - t; X.push(u * u * sx + 2 * u * t * c[0] + t * t * ex); Y.push(u * u * sy + 2 * u * t * c[1] + t * t * ey); }
        ax = ex; ay = ey;
      }
      const L = [0]; for (let k = 1; k < X.length; k++) L.push(L[k - 1] + Math.hypot(X[k] - X[k - 1], Y[k] - Y[k - 1]));
      return { X, Y, L, len: L[L.length - 1], s: 0, i: 0 };
    }
    /* point on the path at arc length s; beyond the end it continues along the last direction */
    function pointAt(s) {
      const { X, Y, L } = path, n = L.length - 1; let i = path.i;
      while (i < n - 1 && L[i + 1] < s) i++;
      const seg = L[i + 1] - L[i]; if (!(seg > 1e-6)) return [X[n], Y[n], i];
      const t = (s - L[i]) / seg;
      return [X[i] + (X[i + 1] - X[i]) * t, Y[i] + (Y[i + 1] - Y[i]) * t, i];
    }

    function nextGoal() {
      goals = goals.filter(g => !g.done);
      const d = flood(M, Math.floor(hx), Math.floor(hy)); let b = null, bd = 1e9;
      for (const g of goals) { const v = d[g.cell[1] * M.w + g.cell[0]]; if (v < 0) { g.done = true; continue; } if (v < bd) { bd = v; b = g; } }
      goal = b || { type: 'exit', cell: M._exitCell };
      path = buildPath(goal.cell[0], goal.cell[1]);
      if (!path) { path = { X: [hx, hx], Y: [hy, hy], L: [0, 0], len: 0, s: 0, i: 0 }; }
    }

    function turnTo(target, rate) {
      const err = angDiff(target, ha), want = MD.clamp(err * 6.5, -rate, rate);
      turnV += (want - turnV) * 0.5;
      const lim = Math.abs(err) / tick; if (Math.abs(turnV) > lim) turnV = Math.sign(turnV) * lim;
      ha += turnV * tick; if (ha > Math.PI) ha -= TAU; else if (ha < -Math.PI) ha += TAU;
      return Math.abs(err);
    }

    function walk() {
      if (pendingDrafts.length && !run.sealed /* js/late.js */) { hand = 0; openDraft(pendingDrafts.shift()); return; }
      const near = seekFight(); if (near) return;
      if (pauseT > 0) { pauseT -= tick; vel *= 0.6; return; }
      if (!path) nextGoal();
      const pace = Math.max(0.3, S.moveSpeed), rate = cfg.turnPerSec * (0.55 + 0.45 * pace);
      let err = 0;
      if (path.len - path.s > 0.02) {
        const q = pointAt(path.s + 0.55 + 0.25 * Math.min(2, pace));
        err = turnTo(Math.atan2(q[1] - hy, q[0] - hx), rate);
        // slow into sharp turns, and turn round before walking back
        const ease = err < 0.5 ? 1 : Math.max(0, 1 - (err - 0.5) / 1.0);
        const want = cfg.tilesPerSec * pace * ease; vel += (want - vel) * 0.35;
        const ds = Math.min(vel * tick, path.len - path.s); path.s += ds;
        const p = pointAt(path.s); path.i = p[2]; hx = p[0]; hy = p[1];
        stepAcc += ds; count('steps', ds);
        if (stepAcc >= 0.72) { stepAcc -= 0.72; if (live) emit('step', {}); }
        enterCell(); if (run.state !== 'walk') return;
      }
      if (path.len - path.s <= 0.02 || goal.type === 'sight' && goal.prop && Math.hypot(goal.prop.x - hx, goal.prop.y - hy) < T.sightGap && sight(hx, hy, goal.prop.x, goal.prop.y)) arrive();
    }

    function enterCell() {
      const c = Math.floor(hy) * M.w + Math.floor(hx); if (c === stepCell) return;
      stepCell = c; reveal();
      const r = M._rid[c];
      if (r >= 0 && !roomSeen[r]) { roomSeen[r] = 1; count('roomsExplored'); }
      for (const t of M._traps) if (t.state === 'armed' && Math.floor(t.x) + Math.floor(t.y) * M.w === c) springTrap(t);
      for (const g of goals) if (g.type === 'cache' && g.prop.state === 'hidden' && g.room === r) g.prop.state = 'noticed';
    }

    function arrive() {
      const g = goal; path = null;
      if (g.type === 'exit') { reachStairs(); return; }
      g.done = true;
      if (g.type === 'encounter') { vel = 0; meet.open(g.prop); }
      else if (g.prop) { run.state = 'event'; stateT = g.type === 'sight' ? 0 : T.eventTime; touched = false; vel = 0; }
      else nextGoal();
    }

    function reveal() {
      if (!watched) return;
      const R = 4.5 * Math.min(2, S.lightRadius), x0 = Math.max(0, Math.floor(hx - R)), x1 = Math.min(M.w - 1, Math.floor(hx + R)), y0 = Math.max(0, Math.floor(hy - R)), y1 = Math.min(M.h - 1, Math.floor(hy + R));
      const see = (x, y) => { M.seen[y * M.w + x] = 1; };
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (M.cells[y * M.w + x] || M.seen[y * M.w + x] || Math.hypot(x + 0.5 - hx, y + 0.5 - hy) > R || !sight(hx, hy, x + 0.5, y + 0.5)) continue;
        for (let k = 0; k < 9; k++) { const nx = x + k % 3 - 1, ny = y + (k / 3 | 0) - 1; if (k === 4 || M.cells[ny * M.w + nx]) see(nx, ny); }
      }
    }

    function reachStairs() {
      const f = run.floor; run.state = 'stairs'; stateT = T.stairsTime; run.cleared = Math.max(run.cleared, f); vel = 0;
      gainMarrow(cfg.marrowPerFloor(f), M.exit.x, M.exit.y);
      count('floors'); if (Sim.isBossFloor(f)) count('bossFloors');
    }
    function stairs() {
      const e = M.exit, d = Math.hypot(e.x - hx, e.y - hy);
      turnTo(Math.atan2(e.y - hy, e.x - hx), cfg.turnPerSec);
      if (d > 0.45) { const s = 0.7 * tick; hx += (e.x - hx) / d * s; hy += (e.y - hy) / d * s; }
      stateT -= tick; if (stateT > 0) return;
      const before = hero.hp; heal(hero.maxHp * S.restHeal / 100, 'rest'); if (hero.hp > before) count('rests'); if (MD.Known) MD.Known.down(run, save, live);
      enterFloor(run.floor + 1);
    }

    /* ================================ things on the floor */

    function springTrap(t) {
      count('traps');
      const dodged = rng.chance(S.trapDodge); t.state = dodged ? 'dodged' : 'sprung';
      if (dodged) { count('trapsDodged'); if (live) emit('trap', worded('trap', t, { dodged: true, dmg: 0, prop: t })); return; }
      const what = H.trapOf && answer('trapOf', t), type = what && TI[what.type] || 0;      // what it is changes the kind of damage and the name on the stone, never the dice or the size
      const dmg = mitigate(cfg.enemyDmg(run.floor) * 1.3 * rng.range(0.85, 1.15), type, run.floor);
      hurt(dmg, { id: 'trap', name: what && what.killer && what.killer.name || 'a spike trap' }, live ? d => emit('trap', worded('trap', t, { dodged: false, dmg: d, prop: t, type: TYPES[type] })) : null, type, 'trap');
    }

    function event() {
      const p = goal.prop, err = turnTo(Math.atan2(p.y - hy, p.x - hx), cfg.turnPerSec);
      stateT -= tick; if (stateT > 0) return;
      if (touched) { run.state = 'walk'; nextGoal(); return; }
      if (err > 0.2 && stateT > -0.8) return;                 // face it first
      touched = true; stateT = T.lookTime; const k = goal.type;
      if (k === 'errand') { stateT = MD.DATA.errandCfg.look; if (law && law.stop) law.stop(p); }
      else if (k === 'chest') { if (!answer('chest', p)) openChest(p); }
      else if (k === 'shrine') { if (!answer('shrine', p)) pray(p); }
      else if (k === 'sight') { stateT = T.sightTime; if (!answer('sight', p)) behold(p); }
      else if (!answer('cache', p)) openCache(p);
    }
    /* nothing to be had from it */
    function behold(p) { p.state = 'seen'; if (live) emit('sight', worded('sight', p, { x: p.x, y: p.y, id: p.id, prop: p })); }
    function openChest(p) {
      p.type = 'chestopen'; p.state = 'open'; count('chests'); if (p.rich) gainMarrow(cfg.marrowPerKill(run.floor) * T.cacheMarrow, p.x, p.y);
      const gold = gainGold(cfg.goldPerKill(run.floor) * T.chestGold), items = [];
      const it = rollLoot('chest', p.x, p.y); if (it) items.push(it);
      if (live) emit('chest', worded('chest', p, { prop: p, items, gold }));
    }
    function openCache(p) {
      p.state = 'open'; count('secrets');
      gainGold(cfg.goldPerKill(run.floor) * T.cacheGold); gainMarrow(cfg.marrowPerKill(run.floor) * T.cacheMarrow, p.x, p.y);
      rollLoot('cache', p.x, p.y);
      if (live) emit('secret', worded('secret', p, { prop: p }));
    }
    /* id and k only when somebody asks for a certain one of the ten, or for more or less of it */
    function pray(p, id, k) {
      p.type = 'shrineused'; p.state = 'used'; count('shrines');
      const list = SHRINES.filter(s => (s.id !== 'company' || S.minionCount > 0) && (s.id !== 'moon' || hero.abilities.length));
      const s = id && SHRINES.find(q => q.id === id) || (hero.hp < hero.maxHp * 0.45 ? SHRINES.find(q => q.id === 'mercy') : rng.pick(list)); bless(s, k);
      if (live) emit('shrine', worded('shrine', p, { prop: p, id: s.id, name: s.name }));
    }
    function bless(s, part) {
      const k = S.shrinePower * (part == null ? 1 : part);
      if (s.heal) heal(hero.maxHp * s.heal * k / 100, 'shrine');
      addBuff('shrine_' + s.id, s.name, s.icon, T.shrineTime, s.mods.map(m => [m[0], m[1], m[0] === 'minionCount' ? Math.max(1, Math.round(m[2] * k)) : m[2] < 0 ? Math.max(-60, m[2] * k) : m[2] * k]));
    }

    /* ================================ rewards */

    function gainMarrow(base, x, y, mult) {
      const amt = base * S.marrowGain * (1 + Math.max(0, S.lightRadius - 1) * 0.1) * (mult || 1);
      run.loot.marrow += amt; count('marrowEarned', Math.log2(1 + amt));
      if (live) emit('marrow', { amt, x, y });
      return amt;
    }
    function gainGold(base) {
      const amt = base * S.goldGain; run.loot.gold += amt; count('goldEarned', Math.log2(1 + amt)); digits();
      if (live) emit('gold', { amt });
      return amt;
    }
    const digits = () => { miserDigits = Math.max(1, Math.floor(Math.log10(Math.max(1, (save.gold || 0) + run.loot.gold)) + 1e-9) + 1); };
    /* odds live in MD.cfg.dropOdds; kind is 'normal' | 'elite' | 'champion' | 'boss' | 'chest' | 'cache' */
    function rollLoot(kind, x, y) {
      if (!MD.Items || !MD.Items.rollDrop) return null;
      if (law) kind = law.kind(kind);
      let it = MD.Items.rollDrop(rng, run.floor, kind, S, run.place === 'luggage' ? 2.4 : 1, run.openSets); if (!it) return null; if (law) it = law.loot(it);
      run.loot.items.push(it); count('itemsFound'); if (it.rarity >= 2) count('raresFound'); if (it.rarity >= 4) count('mythicsFound');
      if (live) emit('item', { item: it, x, y });
      return it;
    }
    function gainXp(n) {
      hero.xp += n * S.xpGain; let up = 0;
      while (hero.xp >= hero.xpNext && up < 500) {
        hero.xp -= hero.xpNext; hero.level++; up++; hero.xpNext = cfg.xpToLevel(hero.level);
        if ((hero.level - 1) % cfg.boonEveryLevels === 0) pendingDrafts.push('level');
      }
      if (!up) return;
      count('levelsGained', up); recompute();
      if (live) emit('levelup', { level: hero.level });
    }

    /* ---------- boon drafts ---------- */
    function rollBoons(avoid) {
      const all = values(DATA.boons).filter(b => (run.boons[b.id] || 0) < (b.max || 1) && (!b.needs || S[b.needs] > 0)), out = [], fits = MD.Boons && MD.Boons.fits, now = run.lasting(), full = b => !!(MD.Boons && MD.Boons.full && MD.Boons.full(b, now)); let pool = all.filter(b => !full(b)), rest = all.length > pool.length;      // rest: cards that are full for him, only so that a hand is never short
      const weight = b => (BOON_WEIGHT[b.rarity] || 1) * (b.w == null ? 1 : b.w) * (b.rarity ? Math.pow(S.boonRarity, 0.6 + b.rarity * 0.2) : 1) * (avoid && avoid.includes(b.id) ? 0.02 : 1);
      while (out.length < Math.floor(S.boonChoices)) { if (fits) pool = pool.filter(b => fits(b, run, S, out)); if (!pool.length && rest) { rest = false; pool = all.filter(b => full(b) && (!fits || fits(b, run, S, out))); } if (!pool.length) break; const b = rng.weighted(pool, weight); pool.splice(pool.indexOf(b), 1); out.push(b.id); }
      return out;
    }
    run.envelopes = () => pendingDrafts.length;      // boons earned and not dealt yet (js/late.js)
    /* whose list it goes by, and into whose collection every card goes that he has been offered: only the player's own, never that of some other save a test or a balance run brings. Watched or not makes no difference */
    const his = () => !!MD.Meta && MD.Meta.save === (opts.owner || save), met = ids => { if (MD.Boons && MD.Boons.meet && his()) MD.Boons.meet(ids); };
    let rerolls = 0, hand = 0;                 // hand: which one of the choices that were waiting together this is
    /* run.draft = { choices, t, max, rerolls, reason: 'level' | 'boss' | 'start' | 'lamp' | 'meeting' | 'second', n, of: the third of six on this board,
         will: what the clock takes, mine: because he asked for it (js/boons.js), quick: at once, wait: nothing on it is wanted, and when its clock runs out it is rerolled, stay: not this one, he stopped it } */
    function openDraft(reason) {
      const choices = rollBoons(); if (!choices.length) return false;
      hand++; run.draft = { choices, t: 0, max: 0, rerolls, reason, n: hand, of: hand + pendingDrafts.length }; run.state = 'draft'; vel = 0;
      met(choices); judge(); wind();
      if (live) emit('draft', { choices, n: run.draft.n, of: run.draft.of, reason });
      return true;
    }
    /* what the clock is going to take, and whether it has to think about it */
    function judge() {
      const d = run.draft, B = MD.Boons, own = B && B.will && !run.autoDraft && his(), id = own ? B.dearest(d.choices) : null;
      d._auto = run.autoDraft; d.mine = id != null; d.will = d.mine ? d.choices.indexOf(id) : B && B.best ? B.best(d.choices, B.ctx(run)) : bestBoon();
      if (!d.mine && law && law.will) { const w = law.will(d.choices); if (w != null) d.will = w; }
      d.wait = !!own && !d.mine && !d.stay && d.rerolls > 0 && MD.Meta.save === save && B.again(run);      // not on a visit (js/guest.js), which runs on a copy. The second board of an epitaph has no rerolls
      d.quick = run.autoDraft || (d.mine ? !!B.habit() : !!own && !d.wait && B.swift());
    }
    function wind() { const d = run.draft; d.t = d.max = d.wait ? T.draftSkip : d.quick ? T.draftQuick : d.n > 1 ? T.draftNext : cfg.draftTimeout; }
    const pace = d => (d.wait ? 2 : d.quick ? 1 : 0);      // which clock it goes by. Another one starts afresh
    run.rethink = function () { const d = run.draft; if (!d || run.ended || d.take) return; const was = pace(d); judge(); if (pace(d) !== was) wind(); };
    run.stay = function () { const d = run.draft; if (!d || !d.wait || run.ended) return false; d.stay = true; judge(); wind(); return true; };      // he wants to read these
    /* without js/boons.js: rarity first, then the school already started, then whatever helps now */
    function bestBoon() {
      let bi = 0, bs = -1e9;
      run.draft.choices.forEach((id, i) => {
        const b = DATA.boons[id]; let s = b.rarity * 2 + (run.boons[id] || 0) * 0.5;
        for (const o in run.boons) if (DATA.boons[o] && DATA.boons[o].tag === b.tag) s += 0.6;
        for (const m of b.mods || []) if (hero.hp < hero.maxHp * 0.5 && ['maxHp', 'lifesteal', 'regenPct', 'hpRegen', 'killHealPct', 'armour'].includes(m[0])) s += 1.5;
        if (s > bs) { bs = s; bi = i; }
      });
      return bi;
    }
    /* keep: remember it. by is the clock's own business */
    run.pickBoon = function (i, o) {
      const d = run.draft; if (!d || run.ended) return false; if (d.take) return settle(d, i, o && o.by || 'you');
      const id = d.choices[i], b = DATA.boons[id]; if (!b) return false;
      const board = run.state === 'draft';     // a meeting hands one over without a board
      run.boons[id] = (run.boons[id] || 0) + 1; boonMods.push(b.mods || []);
      run.draft = null; run.state = 'walk'; count('boonsTaken');
      const flasks = hero.flask.max, before = Math.floor(S.revives), rr = Math.floor(S.boonRerolls); recompute();
      hero.revives += Math.max(0, Math.floor(S.revives) - before); rerolls += Math.max(0, Math.floor(S.boonRerolls) - rr);
      hero.flask.n += Math.max(0, hero.flask.max - flasks);
      met(d.choices); if (o && o.keep && MD.Boons && MD.Boons.remember && his()) MD.Boons.remember(id, d.choices);      // met: what a stranger hands over was never on a board
      if (live) emit('boon', { id, i, choices: d.choices, by: o && o.by || 'you', reason: d.reason });
      if (law) law.boon(d, i);
      if (!board) return true;
      const e = run.draft; if (e && e.n == null) { hand++; e.n = hand; e.of = hand + pendingDrafts.length; e.rerolls = e.rerolls || 0; judge(); wind(); }      // an epitaph lets him take a second one from the same cards
      while (!run.draft && pendingDrafts.length) openDraft(pendingDrafts.shift());      // the board stays up while there is something left on it
      if (!run.draft) hand = 0;
      return true;
    };
    run.reroll = function () {
      const d = run.draft; if (!d || d.take || d.rerolls <= 0 || run.ended) return false;
      rerolls = --d.rerolls; d.choices = rollBoons(d.choices); met(d.choices); const was = pace(d); d.stay = false; judge(); if (pace(d) !== was) wind(); else d.t = d.max;
      if (live) emit('draft', { choices: d.choices, n: d.n, of: d.of, reason: d.reason });
      return true;
    };
    /* someone reading three cards gets real seconds, however fast the dungeon is running */
    const top = () => (MD.Meta && MD.Meta.stats && (MD.Meta.save === save || run.guest) ? null /* what js/ui/app.js goes by, a rite bought just now included */ : S.speedTier);
    const speedNow = () => (MD.Known ? MD.Known.total(run, save, top()) : MD.clamp(Math.min((save.prefs && save.prefs.speed) || 1, S.speedTier), 1, 5));
    const readSpeed = () => (!live ? 1 : run.autoDraft ? Math.max(1, speedNow() / 5) /* or the board would only flash */ : speedNow());
    function draft() {
      const d = run.draft; if (d.will == null || d._auto !== run.autoDraft) { judge(); if (pace(d)) wind(); }
      d.t -= tick / readSpeed(); if (d.t > 0) return; if (d.wait) run.reroll(); else run.pickBoon(d.will, { by: d.quick && !run.autoDraft ? 'habit' : 'clock' });
    }

    /* ---------- a choice somebody else puts on the table (a part's api.offer). It uses the board of the boons and nothing else of theirs: it is not counted, remembered or rerolled.
       run.draft = { kind, reason, choices: [ids], cards: { id: { name, icon, color, line, desc } }, will: index, take(i, by), t, max, quick, n: 1, of: 1, rerolls: 0, mine: false, back: the state he returns to }
       The descent's clock stands still meanwhile, as in a meeting: a slow reader, a hidden tab and nobody at all live the same descent ---------- */
    const QUIET = { walk: 1, event: 1, combat: 1, stairs: 1 }, alone = () => !live || run.autoDraft || run.autoMeet || !!(MD.Encounters && MD.Encounters.away && MD.Encounters.away() === 2);
    function offer(q, o) {
      const l = o && Array.isArray(o.choices) ? o.choices.filter(id => id != null) : []; if (run.ended || !l.length || typeof o.take !== 'function') return false;
      const at = typeof o.will === 'number' ? o.will : l.indexOf(o.will);
      asked.push({ kind: o.kind || q.id, reason: o.reason || '', choices: l, cards: o.cards || {}, will: l[at] == null ? 0 : at, take: o.take, by: q, t: 0, max: 0, rerolls: 0, n: 1, of: 1, mine: false, quick: false, back: 'walk', _seen: true /* js/ui/draft.js: this clock is right as it is */ });
      return true;
    }
    /* at the end of a tick, when nothing else is on the table and everybody has finished what he was doing */
    function lay() {
      if (run.draft || run.encounter || !QUIET[run.state]) return;
      const d = run.draft = asked.shift(); d.back = run.state; d.quick = alone(); d.t = d.max = d.quick ? T.draftQuick : T.offerTime; run.state = 'draft'; vel = turnV = 0;
      if (live) emit('draft', { choices: d.choices, n: 1, of: 1, reason: d.reason, kind: d.kind });
    }
    function offering() {
      const d = run.draft; if (!d.quick && alone()) { d.quick = true; d.t = Math.min(d.t, T.draftQuick); }
      d.t -= tick / readSpeed(); if (d.t <= 0) settle(d, d.will, 'clock');
    }
    function settle(d, i, by) {
      const id = d.choices[i]; if (id == null) return false;
      run.draft = null; if (run.state === 'draft') run.state = d.back;
      if (live) emit('picked', { kind: d.kind, id, i, choices: d.choices, by });
      if (!d.by.off) try { d.take(i, by); } catch (x) { unhook(d.by, 'take', x); }
      if (asked.length && !run.ended) lay();      // one question leads to another: the board stays up
      return true;
    }

    /* ================================ starting a fight */

    // [angle offset, distance] in order of preference, by pack size
    const FORMATION = [null,
      [[0, 1.75]],
      [[-0.27, 1.8], [0.27, 1.8]],
      [[0, 1.65], [-0.44, 2.0], [0.44, 2.0]],
      [[-0.23, 1.7], [0.23, 1.7], [-0.46, 2.3], [0.46, 2.3]],
      [[0, 1.6], [-0.43, 1.95], [0.43, 1.95], [-0.22, 2.55], [0.22, 2.55]]];
    const SPARE = [[0, 2.5], [0.46, 2.4], [-0.46, 2.4], [0.25, 1.9], [-0.25, 1.9], [0, 1.6], [0.52, 1.9], [-0.52, 1.9], [0.12, 2.9], [-0.12, 2.9]];

    function spotOk(x, y, taken, gap) {
      if (x < 1 || y < 1 || x > M.w - 1 || y > M.h - 1) return false;
      for (let k = 0; k < 4; k++) if (isWall(x + (k & 1 ? 0.24 : -0.24), y + (k & 2 ? 0.24 : -0.24))) return false;
      if (M._blocked[Math.floor(y) * M.w + Math.floor(x)]) return false;
      for (const t of taken) if (Math.hypot(t[0] - x, t[1] - y) < gap) return false;
      return sight(hx, hy, x, y);
    }
    function formation(pack, facing, force) {
      const form = FORMATION[Math.min(5, pack.length)], big = pack[0].boss ? 0.55 : pack[0].champion ? 0.25 : 0, out = [];
      for (let i = 0; i < pack.length; i++) {
        const [a0, r0] = form[i % form.length]; let got = null;
        for (let k = 0; k < 12 && !got; k++) {      // nudge inwards and sideways until it fits
          const a = facing + a0 * (1 - (k % 4) * 0.22), r = MD.clamp(r0 + (i ? 0 : big) + [0, 0.3, -0.25][k / 4 | 0], 1.5, 2.6), x = hx + Math.cos(a) * r, y = hy + Math.sin(a) * r;
          if (spotOk(x, y, out, 0.55)) got = [x, y];
        }
        if (!got && !force) return null;
        for (let k = 0; k < SPARE.length && !got; k++) { const x = hx + Math.cos(facing + SPARE[k][0]) * SPARE[k][1], y = hy + Math.sin(facing + SPARE[k][0]) * SPARE[k][1]; if (spotOk(x, y, out, 0.4)) got = [x, y]; }
        for (let k = 0; k < 60 && !got; k++) { const a = facing + ((k % 15) + 1 >> 1) * (k & 1 ? 0.18 : -0.18), r = [1.5, 1.2, 1, 1.9][k / 15 | 0], x = hx + Math.cos(a) * r, y = hy + Math.sin(a) * r; if (spotOk(x, y, out, 0.35)) got = [x, y]; }
        out.push(got || [pack[i]._x, pack[i]._y]);
      }
      return out;
    }
    function seekFight() {
      let lead = null, ld = T.engageDist;
      for (const e of run.enemies) { if (e.dead) continue; const d = Math.hypot(e._x - hx, e._y - hy); if (d < ld && !(d > e._near)) { ld = d; lead = e; } }      // _near: somebody who is busy with something else lets him come closer (js/scenes.js)
      if (!lead || !sight(hx, hy, lead._x, lead._y)) return false;
      const pack = run.enemies.filter(e => !e.dead && e._pack === lead._pack);
      pack.sort((a, b) => (b.boss - a.boss) || (b.champion - a.champion) || (b.elite ? 1 : 0) - (a.elite ? 1 : 0));
      let cx = 0, cy = 0; for (const e of pack) { cx += e._x; cy += e._y; }
      // the pack forms up around the spot where the hero will stand, not where he was noticed
      const stand = standIn(lead), x0 = hx, y0 = hy; if (!stand && ld > 1.7 && M._rid[Math.floor(hy) * M.w + Math.floor(hx)] < 0) return false;
      if (stand) { hx = stand.x; hy = stand.y; }
      const facing = Math.atan2(cy / pack.length - hy, cx / pack.length - hx), spots = formation(pack, facing, ld < 1.7);
      hx = x0; hy = y0; if (!spots) return false;
      startFight(pack, spots, facing, stand ? stand.s : 0); return true;
    }
    /* Fights are met inside the pack's own room, a step clear of the door. Returns the first such point {x, y, s} on the way
       in, or null to fight right here. A pack spotted through a side door becomes the next errand. */
    function standIn(lead) {
      const cell = (x, y) => Math.floor(y) * M.w + Math.floor(x), room = M._rid[cell(lead._x, lead._y)]; if (room < 0) return null;
      const doors = doorsOf(M, M.rooms[room]).map(([x, y, d]) => [x + 0.5 + DX[d] * 0.5, y + 0.5 + DY[d] * 0.5]);
      const clear = (x, y) => M._rid[cell(x, y)] === room && doors.every(d => Math.hypot(d[0] - x, d[1] - y) >= T.doorGap);
      if (clear(hx, hy)) return null;
      if (!path || !goal || goal.room !== room) {
        const g = goals.find(q => q.type === 'pack' && q.room === room && !q.done), p = g && buildPath(g.cell[0], g.cell[1]); if (!p) return null;
        goal = g; path = p;
      }
      const end = Math.min(path.len, path.s + 4);
      let near = null, nd = 0;
      for (let s = path.s; s < end; s += 0.05) { const p = pointAt(s); if (clear(p[0], p[1])) return { x: p[0], y: p[1], s }; if (M._rid[cell(p[0], p[1])] !== room) continue; const q = Math.min(...doors.map(d => Math.hypot(d[0] - p[0], d[1] - p[1]))); if (q > nd) { nd = q; near = { x: p[0], y: p[1], s }; } }
      return near;
    }
    function sendTo(e, x, y, least) { e._sx = e._x; e._sy = e._y; e.home.x = x; e.home.y = y; e._slideD = e._slide = Math.max(least || 0, MD.clamp(Math.hypot(x - e._x, y - e._y) / T.slideSpeed, 0.2, 0.9)); }
    function activate(e, r) { e.active = true; e._atk = e._f.swift ? 1 : (r || rng)() * 0.3; e._tm = 0; act.push(e); }
    function startFight(pack, spots, facing, march) {
      // march: how far along the path the hero still walks while the pack forms up
      const stride = Math.max(cfg.chargePerSec, cfg.tilesPerSec * Math.min(S.moveSpeed, 4)), wait = march ? (march - path.s) / stride : 0;
      fight = { t: 0, on: 0 /* seconds since he stood before them */, bell: 0, facing, march, stride, boss: pack.some(e => e.boss || e.champion) }; run.state = 'combat'; vel = 0; afresh();
      pack.forEach((e, i) => { activate(e); sendTo(e, spots[i][0], spots[i][1], wait); });
      hero.swing = Math.max(hero._sw || 0, 0.4); hero._sw = hero.swing; comboUid = null; hero.combo = 0; if (law) law.fight(pack); if (H.fight) tell('fight', pack);
      if (live) emit('encounter', { uids: pack.map(e => e.uid), boss: fight.boss });
      if (Bosses) for (const e of pack) if (e.boss || e.office) Bosses.begin(e, ring);
    }
    function endFight() {
      fight = null; run.patience = null; run.outstayed = 0; act = []; hero.target = null; forced = null; hero.combo = 0; comboUid = null; took.gave = 0;
      hero.ward = Math.max(hero.ward, hero.wardMax);
      run.state = 'walk'; pauseT = 0.35; path = null;
      for (const g of goals) if (g.type === 'pack' && !run.enemies.some(e => !e.dead && e._pack === g.pack)) g.done = true;
      if (H.over) tell('over');
    }
    /* no room for the formation: the spot in reach that is furthest from the others, furniture or not, but never the hero's own */
    function nook(spots, facing) {
      let best = null, far = 0.05; const taken = spots.filter(s => Math.hypot(s[0] - hx, s[1] - hy) >= 0.6), look = (x, y) => {
        const d = Math.hypot(x - hx, y - hy); if (d < 0.6 || d > 2.6 || isWall(x, y) || !sight(hx, hy, x, y)) return;
        let g = 3 - d * 0.1; for (const t of taken) g = Math.min(g, Math.hypot(t[0] - x, t[1] - y)); if (g > far) { far = g; best = [x, y]; }
      };
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) for (let k = 0; k < 5; k++) look(Math.floor(hx) + i + 0.5 + [0, 0.22, -0.22, 0, 0][k], Math.floor(hy) + j + 0.5 + [0, 0, 0, 0.22, -0.22][k]);
      for (let k = 0; k < 16 && !best; k++) { const a = facing + (k + 1 >> 1) * (k & 1 ? 1 : -1) * TAU / 16, x = hx + Math.cos(a) * 0.8, y = hy + Math.sin(a) * 0.8; if (!isWall(x, y)) best = [x, y]; }
      return best || [hx + Math.cos(facing) * 0.6, hy + Math.sin(facing) * 0.6];
    }
    /* a fight that comes to the hero, in whatever direction there is room for it */
    function ambush(defs, rank, tweak) {
      const pack = defs.slice(0, cfg.maxPack).map((d, i) => makeEnemy(d, run.floor, i ? '' : rank, rng)), r = M.rooms[M._rid[Math.floor(hy) * M.w + Math.floor(hx)]];
      const back = r ? Math.atan2(r.y + r.h / 2 - hy, r.x + r.w / 2 - hx) : ha; let facing = back, spots = null;
      pack.forEach((e, i) => { if (tweak) tweak(e, i); e._pack = -3; place(e, hx, hy); run.enemies.push(e); });
      for (let k = 0; k < 8 && !spots; k++) { facing = back + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * TAU / 8; spots = formation(pack, facing, false); }
      if (!spots) spots = formation(pack, facing = back, true);
      spots.forEach((s, i) => { if (Math.hypot(s[0] - hx, s[1] - hy) < 0.6) spots[i] = nook(spots, facing); });
      pack.forEach((e, i) => place(e, spots[i][0], spots[i][1])); startFight(pack, spots, facing, 0);
    }
    /* what a meeting may do to the descent */
    const forMeetings = () => ({
      save, seed, vocation: opts.vocation || save.voc, weapon: mainWeapon, live: () => live, count, digits, heal, addBuff, recompute, gainMarrow, gainGold, gainXp, rollLoot, ambush,
      give: (it, x, y) => { run.loot.items.push(it); count('itemsFound'); if (it.rarity >= 2) count('raresFound'); if (it.rarity >= 4) count('mythicsFound'); if (live) emit('item', { item: it, x, y }); },
      draft: why => pendingDrafts.push(why),
      reveal() { for (const t of M._traps) if (t.state === 'armed') t.state = 'known'; if (watched) M.cells.forEach((c, i) => { if (!c) for (let k = 0; k < 9; k++) M.seen[i + (k / 3 | 0) * M.w - M.w + k % 3 - 1] = 1; }); },
      resume(p) { ha = Math.atan2(p.y - hy, p.x - hx); turnV = vel = 0; path = null; pauseT = 0.25; run.state = 'walk'; },
      descend(p) { M.exit = { x: p.x, y: p.y }; reachStairs(); }
    });
    /* and what a part may do. q: { id, off, part } */
    function forParts(q) {
      const own = MD.rng(hash(seed, spell(q.id))), kindOf = t => (typeof t === 'string' ? TI[t] || 0 : t || 0);
      return Object.assign(forMeetings(), {
        rng: own, wordRng: MD.rng(hash(seed, spell(q.id + '/words'))),      // the second one for whatever is only asked when somebody looks: it must not move the first
        S: () => S, map: () => M, act: () => act.filter(alive), fightTime: () => (fight ? fight.t : 0), emit: (ev, d) => { if (live) emit(ev, d); }, offer: d => offer(q, d),
        hurt, kill: (e, info, excess) => { if (!e.dead && !run.ended) kill(e, info || { src: q.id, type: 0 }, excess || 0); }, mitigate: (amt, type, floor) => mitigate(amt, kindOf(type), floor || run.floor), through: (e, type) => through(e, kindOf(type)), enemyDmg: f => cfg.enemyDmg(f || run.floor),
        damage: (e, amt, info) => (run.ended ? 0 : damage(e, amt, Object.assign({ src: 'ability', ability: q.id }, info, { type: kindOf(info && info.type) }))), ailment, sicken, badge, strike: (e, k) => (e.dead || run.ended ? 0 : enemyAttack(e, k)),      // one blow of his, worth so many ordinary ones
        lend: id => { const i = run.boons[id] > 0 && DATA.boons[id] ? boonMods.lastIndexOf(DATA.boons[id].mods) : -1; if (i < 0) return null; const m = boonMods.splice(i, 1)[0]; recompute(); return () => { boonMods.splice(Math.min(i, boonMods.length), 0, m); recompute(); }; },      // one card of his set aside. What comes back gives it back
        mods: l => { boonMods.push(l); recompute(); }, follow: (t, share) => { const o = { id: q.id, t, hit: share }; temps.push(o); syncMinions(); return o; /* t = 0 sends him away */ },
        keepRaised: (most, say) => { kept = most; keptTell = say; S._stay = kept; },      // what his abilities raise stays until the next floor, the oldest leaves for the new one (js/callings.js)
        drop: id => { const i = hero.buffs.findIndex(b => b.id === id); if (i < 0) return false; hero.buffs.splice(i, 1); recompute(); return true; },
        // each of these pays once, whoever asks and however often
        openChest: p => { if (p.state !== 'open') openChest(p); }, openCache: p => { if (p.state !== 'open') openCache(p); }, pray: (p, id, k) => { if (p.state !== 'used') pray(p, id, k); }, bless: (id, k) => { const s = SHRINES.find(o => o.id === id); if (s) bless(s, k); return s || null; },
        answered: (p, d) => { if (p.state === 'used') return; p.type = 'shrineused'; p.state = 'used'; count('shrines'); if (live) emit('shrine', worded('shrine', p, Object.assign({ prop: p }, d))); },
        invoke: (a, echo) => { if (typeof a === 'string') a = hero.abilities.find(o => o.id === a); if (a && !run.ended && nested < 3) { nested++; try { invoke(a, echo !== false); } finally { nested--; } } },
        ambush: (defs, rank, tweak) => { if (fight || run.ended || run.state !== 'walk' && run.state !== 'event') return false; ambush(defs, rank || '', tweak); return true; },
        send: (e, x, y, least) => sendTo(e, x, y, least), swap, place, stand: () => (fight && fight.march ? pointAt(fight.march).slice(0, 2) : [hx, hy])      // where he will stand in this fight, where he is otherwise
      });
    }
    let nested = 0;                            // casts that lead to casts
    /* an ordinary one who has not been met yet makes way for somebody else, on the same spot and in the same crowd. Whatever the place or its law has made of the first counts for the second */
    function swap(e, d) {
      const i = run.enemies.indexOf(e), o = e._d, k = (a, b) => (a / b > 0 && a / b < 1e6 ? a / b : 1); if (i < 0 || !d || e.active || e.dead || e.boss || e.champion || e.elite) return null;
      const n = makeEnemy(d, e.floor, '', null); n.hp = n.maxHp *= k(e.maxHp, cfg.enemyHp(e.floor) * (o.hp || 1)); n.dmg *= k(e.dmg, cfg.enemyDmg(e.floor) * (o.dmg || 1)); n._speed *= k(e._speed, o.speed || 0.6);
      n._reward = e._reward; n._pack = e._pack; if (e._ruled) n._ruled = true; place(n, e._x, e._y); run.enemies[i] = n; return n;
    }
    /* reinforcements: summons and the halves of splitters */
    function addEnemy(d, x, y, share, tweak, r) {
      const e = makeEnemy(d, run.floor, '', rng); if (tweak) tweak(e);
      place(e, x, y); e._reward = share; e._pack = -2; e.spawnT = run.time;
      const taken = act.filter(alive).map(o => [o.home.x, o.home.y]), f = fight.facing; let spot = null;
      for (const [a, r] of SPARE) { const sx = hx + Math.cos(f + a) * r, sy = hy + Math.sin(f + a) * r; if (spotOk(sx, sy, taken, 0.5)) { spot = [sx, sy]; break; } }
      run.enemies.push(e); activate(e, r); spot = spot || [x, y]; sendTo(e, spot[0], spot[1]);
      return e;
    }

    /* ================================ dealing damage */

    /* what he has learned about each kind, as it was when he set out (cfg.knows) */
    const known = {}, knows = e => known[e.id] || (known[e.id] = 1 + cfg.knows(save.beasts && save.beasts[e.id], !!(e._d && e._d.boss)) / 100);
    /* multipliers that depend on who is hit and on the state of the fight */
    function situational(e) {
      let m = 1;
      if (e.boss || e.champion) m *= S.bossDamage;
      if (e.elite) m *= S.eliteDamage;
      m *= S[VS_KEY[e.family]] || 1;
      m *= knows(e);
      if (e.hp >= e.maxHp) m *= S.openerDamage;
      const life = hero.hp / hero.maxHp;
      if (life < T.lowLife) m *= S.desperateDamage;
      if (S.killRage && rage.length) m *= 1 + S.killRage / 100 * Math.min(10, rage.length);
      if (S.ks_miser) m *= 1 + MD.Stats.miser(S) * miserDigits;
      if (S.ks_berserk) m *= Math.max(S.hd_redtide ? 1.6 : 1, 2 - MD.clamp(life, 0, 1));
      if (S.ks_loneWolf) m *= 1 + MD.Stats.wolf(S) * boundDead();
      if (S.ks_perfectEdge) m *= 1 + 1.5 * S.critChance / 100;
      if (S.hd_patienthands && fight) m *= 1 + Math.min(2, 0.1 * fight.on);
      if (status.curse) m *= 0.8;
      return m;
    }
    /* the first hit an enemy takes from him, blow, cleave or ability */
    const meets = e => { if (!S.hd_returned || e._met || e.phased) return 1; e._met = true; return 10; };
    /* once per fight no hit takes more than half */
    const bucket = d => { if (!S.hd_bucket || !fight || safeT > 0 || fight.bucket || d <= hero.maxHp / 2) return d; fight.bucket = true; return hero.maxHp / 2; };
    const AILS = ['bleed', 'burn', 'poison', 'chill', 'shock', 'stun'];
    const rollCrit = () => !S.ks_perfectEdge && rng.chance(S.critChance);
    /* damage that gets through armour (type 0) or resistance */
    function through(e, type) {
      if (type) return 1 - e._res[type];
      const a = e._arm * (1 - S.penetration / 100);
      return (1 - Math.min(cfg.armourCap, a / (a + e._armK))) * (1 - e._res[0]);
    }

    /* whose damage it is. of: the ability behind a helper or a lasting effect, which would not say so by itself */
    const DOT_KEY = ['bleed', 'burn', 'other', 'other', 'poison', 'other'];
    function credit(info, n) {
      const src = info.src, k = info.of || (src === 'hero' ? 'blows' : src === 'ability' ? info.ability || 'other' : src === 'minion' ? 'helpers' : src === 'dot' ? DOT_KEY[info.type] : src === 'thorns' ? 'thorns' : 'other');
      dealtBy[k] = (dealtBy[k] || 0) + n;
    }
    /* the one door all damage to enemies goes through. amt is already mitigated. Returns life and shield removed. */
    function damage(e, amt, info) {
      if (e.dead || e.phased || !(amt > 0)) return 0;
      if (e.status.shock.t > 0) amt *= 1 + Math.min(1, 0.2 * S.shockPower * (e.status.shock.k || 1));
      if (e._hexT > 0) amt *= 1 + e._hex;
      if (run.scorch && e._burn) amt *= 1 + run.scorch;      // js/callings.js, the ash witch
      if (S.hd_oneofeach) { let n = 0; for (const k of AILS) if (e.status[k].t > 0) n++; amt *= 1 + 0.12 * n; }
      if (!e._f.guarding && act.some(o => o._f.guarding && !o.dead)) amt *= 0.75;
      if (amt > 1e300) amt = 1e300;
      if (e._pace) { amt = Math.min(amt, e._room); if (!(amt > 0)) amt = 0; e._room -= amt; }      // the great ones do not hurry: so much of them a second and no more
      let left = amt;
      if (e.shield > 0) { const s = Math.min(e.shield, left); e.shield -= s; left -= s; }
      const before = e.hp; e.hp -= left; e.lastHit = run.time;
      const dealt = (amt - left) + Math.min(before, left); dmgAcc += dealt; credit(info, dealt);
      if (amt > run.best.hit && info.src !== 'dot') run.best.hit = amt;
      if (live && (amt > 0 || !e._pace)) emit('hit', { src: info.src, uid: e.uid, from: info.from, dmg: amt, type: TYPES[info.type || 0], crit: !!(info.crit || info.strong), blocked: false, dodged: false, ability: info.ability });
      if (H.crit && info.crit && dealt > 0) tell('crit', e, info);
      const excess = Math.max(0, -e.hp), at = MD.Stats.fallsAt(S);
      if (e.hp > 0 && !e.boss && !e._pace && at > 0 && e.hp < e.maxHp * at / 100) { credit(info, e.hp); e.hp = 0; count('executes'); }
      if (e.hp <= 0 && e._stay && e._stay(info)) return dealt;      // down, but somebody is going to help him up (js/tricks.js)
      if (e.hp <= 0) { e.hp = 0; if (excess >= e.maxHp * 0.5) count('overkills'); kill(e, info, excess); }
      return dealt;
    }

    /* Ailments. raw = the hit before type multipliers and mitigation; phys = its physical part after them.
       Burns and poisons are the raw hit retyped, so a fire multiplier never stacks on a physical one. */
    function ailment(e, id, raw, phys, mult) {
      if (e.dead || e.phased) return;
      const st = e.status, dur = S.statusDuration, k = mult || 1;
      if (id === 'bleed') {
        const s = { dps: phys * 0.6 / 5 * S.bleedPower * k, t: 5 * dur, n: 1 }, l = e._bleeds; if (!(s.dps > 0)) return;
        if (S.ks_openWounds || l.length < 5) stack(l, s);
        else { let w = 0; for (let i = 1; i < l.length; i++) if (l[i].dps * l[i].t < l[w].dps * l[w].t) w = i; if (s.dps * s.t > l[w].dps * l[w].t) l[w] = s; }
        show(st.bleed, l);
      } else if (id === 'poison') {
        const s = { dps: raw * 0.4 / 6 * S.venomDamage * S.poisonPower * k, t: 6 * dur, n: 1 }; if (!(s.dps > 0)) return;
        stack(e._poisons, s); show(st.poison, e._poisons);
      } else if (id === 'burn') {
        ignite(e, raw * 0.9 / 4 * S.fireDamage * S.burnPower * k, 4 * dur);
      } else if (id === 'chill') { st.chill.n = 1; st.chill.t = 4 * dur; st.chill.k = Math.max(k, st.chill.t > 0 ? st.chill.k || 0 : 0); }
      else if (id === 'shock') { st.shock.n = 1; st.shock.t = 4 * dur; st.shock.k = k; }
      else if (id === 'stun') {
        if (run.time < e._stunOk) return;
        st.stun.n = 1; st.stun.t = (e.boss || e.champion ? 0.5 : 1) * dur * k; e._stunOk = run.time + st.stun.t + T.stunGrace;
      } else return;
      count(AIL_COUNTER[id]); if (live) emit('ailment', { uid: e.uid, id });
    }
    function ignite(e, dps, t) { if (dps > 0 && (!e._burn || dps >= e._burn.dps)) { e._burn = { dps, t }; e.status.burn.n = 1; e.status.burn.t = t; } }
    /* unlimited stacks, limited memory: past 40 entries the newest two merge, keeping their total damage */
    function stack(l, s) {
      if (l.length < 40) { l.push(s); return; }
      const o = l[l.length - 1], total = o.dps * o.t + s.dps * s.t; o.t = Math.max(o.t, s.t); o.dps = total / o.t; o.n += s.n;
    }
    function show(st, l) { let n = 0, t = 0; for (const s of l) { n += s.n; if (s.t > t) t = s.t; } st.n = n; st.t = t; }
    /* everything a hit may leave behind, beyond what an ability brings itself */
    function afflict(e, raw, phys, isAttack) {
      if (e.dead) return;
      if (phys > 0 && S.bleedChance && rng.chance(S.bleedChance)) ailment(e, 'bleed', raw, phys);
      if (S.burnChance && rng.chance(S.burnChance)) ailment(e, 'burn', raw, phys);
      if (S.poisonChance && rng.chance(S.poisonChance)) ailment(e, 'poison', raw, phys);
      if (S.chillChance && rng.chance(S.chillChance)) ailment(e, 'chill', raw, phys);
      if (S.shockChance && rng.chance(S.shockChance)) ailment(e, 'shock', raw, phys);
      if (isAttack && S.stunChance && rng.chance(S.stunChance)) ailment(e, 'stun', raw, phys);
    }

    /* ---------- the hero's weapon ---------- */
    function swing() {
      const e = findTarget(); if (!e) return false;
      attacks++; hero.lastSwing = run.time;
      const storm = S.ks_thunderhead && attacks % 5 === 0;
      const raw = strike(e);
      if (raw > 0 && S.doubleStrike && !e.dead && rng.chance(S.doubleStrike)) { count('doubleStrikes'); strike(e); }
      if (storm) {
        const base = raw || weaponBase * S.attackDamage * S.allDamage;
        for (const o of act.slice()) damage(o, base * 1.5 * S.stormDamage * through(o, 3), { src: 'ability', type: 3, ability: 'thunderhead' });
      }
      return true;
    }
    /* one blow; returns its raw size (0 on a miss) */
    function strike(e) {
      if (e._f.evasive && rng() < 0.2) { if (live) emit('hit', { src: 'hero', uid: e.uid, dmg: 0, type: 'phys', crit: false, blocked: false, dodged: true }); return 0; }
      if (comboUid !== e.uid) { comboUid = e.uid; hero.combo = 0; }
      if (e.hp >= e.maxHp) count('firstStrikes');
      const crit = !S.ks_perfectEdge && (ghost || rollCrit()), roll = rng.range(0.85, 1.15); ghost = false;
      let m = S.attackDamage * S.allDamage * situational(e) * (1 + S.comboDamage / 100 * Math.min(10, hero.combo));
      if (S.ks_legion) m *= 0.6;
      if (crit) m *= S.critMulti / 100;
      const fourth = !!S.hd_longgoodbye && attacks % 4 === 0; if (fourth) m *= 8;
      const parts = [weaponBase, S.flatFire, S.flatFrost, S.flatStorm, 0, S.flatShadow];
      let raw = 0, top = 0, tt = 0;
      for (let i = 0; i < 6; i++) { if (!parts[i]) continue; const r = parts[i] * roll * m; raw += r; parts[i] = r * typeMult[i]; if (parts[i] > top) { top = parts[i]; tt = i; } }
      if (H.blow && raw > 0) { const k = weighed('blow', e, raw, { src: 'hero', type: tt, crit }) / raw; if (run.ended) return 0; if (k !== 1) { raw *= k; for (let i = 0; i < 6; i++) parts[i] *= k; } }
      const land = o => { let d = 0; for (let i = 0; i < 6; i++) if (parts[i]) d += parts[i] * through(o, i); return d; };
      count('hits'); count(hitsWeapon); if (crit) count('crits');
      for (let i = 0; i < 6; i++) if (parts[i]) count('hits_' + TYPES[i]);
      const others = S.cleave > 0 ? act.filter(o => o !== e && !o.dead) : null;
      hero.combo++;
      const first = meets(e); let dealt = damage(e, land(e) * first, { src: 'hero', type: tt, crit, strong: fourth || first > 1 });
      if (e._f.thorned && dealt > 0) reflect(e, dealt);
      if (run.ended) return raw;
      afflict(e, raw * first, parts[0] * first, true);
      if (others) for (const o of others) { const k = meets(o); dealt += damage(o, land(o) * S.cleave / 100 * k, { src: 'hero', type: tt, crit, strong: fourth || k > 1 }); }
      if (S.lifeOnHit) heal(S.lifeOnHit, 'hit');
      if (S.lifesteal && dealt > 0) {
        const room = Math.max(0, hero.maxHp * 0.25 - stolen), h = Math.min(room, dealt * S.lifesteal / 100);
        if (h > 0) { stolen += h; count('lifestolen', h / hero.maxHp * 100); heal(h, 'steal'); }
      }
      return raw;
    }
    /* never more than a quarter of one of its own blows, nor than cfg.reflectCap of his life, or a strong enough gravedigger would execute themselves */
    function reflect(e, dealt) {
      const d = Math.min(hero.maxHp * cfg.reflectCap, mitigate(Math.min(dealt * 0.08, e.dmg * 0.25), 0, e.floor));
      hurt(d, e, live ? n => n > 0 && emit('hit', { src: 'enemy', uid: 'hero', from: e.uid, dmg: n, type: 'phys', crit: false, blocked: false, dodged: false }) : null, 0, 'thorns');
    }

    function findTarget() {
      const ok = e => !e.dead && !e.phased && e._slide <= 0.12;
      if (forced != null) { const e = act.find(o => o.uid === forced); if (!e || e.dead) forced = null; else if (ok(e)) { hero.target = e.uid; return e; } }
      let b = null, cur = hero.target;
      for (const e of act) { if (!ok(e)) continue; if (e.uid === cur) return e; if (!b || e.hp + e.shield < b.hp + b.shield) b = e; }
      if (b && run.first && run.first !== 'weakest') b = ordered(act.filter(ok)) || b;
      hero.target = b ? b.uid : null; return b;
    }
    /* his standing order. js/first.js answers with one of them or with his uid */
    function ordered(open) {
      const F = MD.First; if (!F || !F.pick) return null;
      try { const p = F.pick(open, run, S, run.first), id = p && typeof p === 'object' ? p.uid : p; return id == null ? null : open.find(e => e.uid === id) || null; } catch (x) { run.first = null; console.warn('Marrowdeep: the standing order failed, he goes for the weakest again.', x); return null; }
    }
    run.setTarget = function (id) { const e = act.find(o => o.uid === id && !o.dead); forced = e ? e.uid : null; if (e) hero.target = e.uid; return !!e; };

    /* ---------- death of an enemy ---------- */
    function kill(e, info, excess) {
      e.dead = true; e.deadT = run.time; e.active = false; e.phased = false; if (e.move) e.move = null;
      run.kills++; run.killsBy[e.id] = (run.killsBy[e.id] || 0) + 1;
      if (hero.target === e.uid) hero.target = null;
      if (forced === e.uid) forced = null;
      const special = e.boss || e.champion;
      count('kills'); count('kills_' + e.family); if (special) count('bossKills'); if (e.elite) count('eliteKills');
      if (info.src === 'minion') count('minionKills');
      if (lowLife()) count('lowHpKills');
      streak = run.time - lastKillT < 0.6 ? streak + 1 : 1; lastKillT = run.time; if (streak === 2) count('multikills');
      rage.push(run.time);
      if (live) emit('kill', { e });
      for (const o of act) if (o !== e && !o.dead && o._f.avenging) o._avenge = Math.min(4, (o._avenge || 0) + 1);
      if (e._purse > 0) { run.loot.gold += e._purse; e._purse = 0; }
      const f = e.floor, k = e._reward;
      gainMarrow(cfg.marrowPerKill(f) * k, e._x, e._y, special ? S.bossMarrow : 1);
      gainGold(cfg.goldPerKill(f) * k * rng.range(0.8, 1.2));
      for (let i = e._finds == null ? (k >= 1 ? 1 : 0) : e._finds; i > 0; i--) rollLoot(e.boss ? 'boss' : e.champion ? 'champion' : e.elite ? 'elite' : 'normal', e._x, e._y);   // summons and split halves carry nothing. _finds: a crowd that shares its pay another way still has as many chances of a find
      if (e.boss) pendingDrafts.push('boss');
      gainXp(cfg.xpPerKill(f) * k); if (law) law.kill(e);
      if (S.lifeOnKill) heal(S.lifeOnKill, 'kill');
      if (S.killHealPct) heal(hero.maxHp * S.killHealPct / 100, 'kill');
      if (S.ks_reaper) for (const a of hero.abilities) a.cd = Math.max(0, a.cd - 0.5);
      if (S.ks_executioner) { hero._sw = 1; execT = 2; }

      const others = () => act.filter(o => o !== e && !o.dead);
      if (S.ks_wildfire && e._burn) for (const o of others()) { ignite(o, e._burn.dps, Math.max(2, e._burn.t)); count('burns'); if (live) emit('ailment', { uid: o.uid, id: 'burn' }); }
      if (S.ks_plague && e._poisons.length) {
        let left = 0, t = 0, n = 0; for (const s of e._poisons) { left += s.dps * s.t; t = Math.max(t, s.t); n += s.n; }
        if (left > 0 && t > 0) for (const o of others()) { stack(o._poisons, { dps: left / 2 / t, t, n: Math.max(1, Math.round(n / 2)) }); show(o.status.poison, o._poisons); count('poisons'); if (live) emit('ailment', { uid: o.uid, id: 'poison' }); }
      }
      if (S.hd_donotshake) for (const o of others()) damage(o, e.maxHp * 0.5 * through(o, 1), { src: 'ability', type: 1, ability: 'donotshake' });
      if (S.ks_shatter && e.status.chill.t > 0) for (const o of others()) damage(o, e.maxHp * 0.25 * through(o, 2), { src: 'ability', type: 2, ability: 'shatter' });
      if (excess > 0 && S.overkill > 0) { const o = others().sort((a, b) => a.hp - b.hp)[0]; if (o) damage(o, excess * S.overkill / 100, { src: info.src, type: info.type, from: info.from, ability: info.ability, of: info.of }); }

      if (e._f.splitting && !e._half && fight) {
        for (let i = 0; i < 2 && act.filter(alive).length < T.activeCap; i++) addEnemy(e._d, e._x + (i ? 0.25 : -0.25), e._y, T.splitReward, c => { c._half = true; c.maxHp = c.hp = e.maxHp * 0.3; c.dmg = e.dmg * 0.6; c.name = (/^[aeiou]/i.test(e._d.name) ? 'Half an ' : 'Half a ') + e._d.name.toLowerCase(); });
      }
      if (e._f.exploding && !run.ended) {
        const type = TI[e.type] || 0, d = Math.min(hero.maxHp * cfg.blastCap, mitigate(e.dmg * 0.6 * enrage(), type, f));
        hurt(d, e, live ? n => n > 0 && emit('hit', { src: 'enemy', uid: 'hero', from: e.uid, dmg: n, type: e.type, crit: false, blocked: false, dodged: false }) : null, type, 'burst');
      }
      if (H.kill) tell('kill', e, info, excess);
    }

    /* ================================ being hurt */

    const enrage = () => fight && fight.t > (run.grace || T.enrageAfter) ? Math.min(1e200, Math.pow(1.1, fight.t - (run.grace || T.enrageAfter))) : 1;
    /* the same for whoever looks on (js/ui/hud.js, the candle) and for the stone: a fight that is over leaves nothing of it */
    const patience = () => { run.patience = (run.grace || T.enrageAfter) - fight.t; run.outstayed = Math.max(0, -run.patience); };
    /* damage left after armour or resistance, damage taken and last stand */
    function mitigate(amt, type, floor) {
      if (type) amt *= 1 - Math.min(cfg.resCap, S[RES_KEY[type]] + S.resAll) / 100;
      else amt *= 1 - Math.min(cfg.armourCap, S.armour / (S.armour + cfg.armourK(floor)));
      amt *= S.damageTaken; if (lowLife()) amt *= 1 - S.lastStand / 100;
      return amt;
    }
    /* what came off his life and ward, in shares of a whole life and never more than there was: over the descent (all), since the last fight began (now, by) and the last blow. Slot 6: what nothing stops.
       js/cause.js reads it when he is dead. Nothing here may change what happens */
    const took = run.took = { sum: 0 /* everything, also what has no kind */, all: [0, 0, 0, 0, 0, 0, 0], now: [0, 0, 0, 0, 0, 0, 0], by: { blow: 0, move: 0, burn: 0, poison: 0, trap: 0, thorns: 0, burst: 0, keeper: 0, toll: 0, sunrise: 0 }, at: 1 /* life he went into it with */, paid: 0 /* by his own abilities since then */, gave: 0 /* to meetings on the way there */,
      type: 0, kind: '', big: 0 /* the last blow, uncut */, had: 1 /* life before it */, end: null };
    function afresh() { took.now.fill(0); for (const k in took.by) took.by[k] = 0; took.at = hero.hp / hero.maxHp; took.paid = 0; }
    /* who is still standing when he falls, and what was in the way */
    function lastSeen(by) {
      const l = fight ? act.filter(alive) : [], b = l.find(e => e === by && (e.boss || e.champion)) || l.find(e => e.boss || e.champion), title = e => (e.office ? e.office.title : '');
      took.end = { fight: !!fight, t: fight ? fight.t : 0, foes: l.length, title: title(by), thorned: !!(by._f && by._f.thorned), move: by._mv && by._mv.d.heavy ? by._mv.d.heavy.name : '', trick: MD.Tricks ? MD.Tricks.part(run, by) : null, boss: b ? { id: b.id, name: b.name, title: title(b), self: b === by, left: MD.clamp(b.hp / b.maxHp, 0, 1) } : null };
    }
    /* takes life. tell(amount) reports the blow before any consequences such as death. type, kind: for the tally, nothing where the blow was already told */
    function hurt(amt, by, tell, type, kind) {
      if (law && law.hurt && amt > 0 && !(safeT > 0) && !run.ended) amt = law.hurt(amt, kind);
      if (run.ended || !(amt > 0) || safeT > 0) { if (tell) tell(0); return 0; }
      if (amt > 1e300) amt = 1e300;
      if (tell) tell(amt);
      count('dmgTaken', Math.min(200, amt / hero.maxHp * 100)); hero.lastHit = run.time;
      const n = Math.min(amt, hero.hp + hero.ward) / hero.maxHp; took.sum += n;
      if (kind) { took.all[type] += n; took.now[type] += n; took.by[kind] += n; took.type = type; took.kind = kind; took.big = amt / hero.maxHp; took.had = hero.hp / hero.maxHp; }
      let left = amt;
      if (S.ks_manaShield && hero.mana > 0) { const m = Math.min(hero.mana, left / 3); hero.mana -= m; left -= m; }
      if (hero.ward > 0) { const w = Math.min(hero.ward, left); hero.ward -= w; left -= w; count('wardAbsorbed', w / hero.maxHp * 100); }
      hero.hp -= left;
      if (hero.hp <= 0) fall(by);
      return amt;
    }
    function fall(by) {
      if (S.ks_undying && !undyingUsed) {
        undyingUsed = true; hero.hp = 1; safeT = safeDur = 2; badge('undying', 'Death prevented', 'hourglass', 2); if (live) emit('undying', {}); return;
      }
      if (hero.revives > 0) {
        hero.revives--; hero.hp = Math.max(1, hero.maxHp * S.reviveHp / 100); safeT = safeDur = 1.5; clearAilments(); count('revives');
        badge('revive', 'Back on your feet', 'angel', 1.5); if (live) emit('revive', {}); return;
      }
      if (law && law.fall(by)) return;
      hero.hp = 0; lastSeen(by); run.killedBy = { id: by.id, name: by.name }; count('deaths'); finish('dead');
      if (live) emit('death', { by: run.killedBy });
    }
    function finish(state) { run.state = state; run.ended = true; run.draft = run.encounter = null; asked.length = 0; flush(); }
    run.leave = function () { if (run.ended) return false; finish('left'); if (live) emit('left', {}); return true; };

    function heal(amt, src) {
      amt *= S.healPower; if (!(amt > 0) || run.ended) return 0;
      const got = Math.min(amt, hero.maxHp - hero.hp), over = amt - got; hero.hp += got;
      if (got > 0) count('healed', got / hero.maxHp * 100);
      if (over > 0 && S.ks_vampire && hero.ward < hero.maxHp / 2) hero.ward = Math.min(Math.max(hero.ward, hero.maxHp / 2), hero.ward + over);
      if (live && src && got > 0) emit('heal', { amt: got, src });
      return got;
    }

    /* ---------- the hero's own ailments ---------- */
    function sicken(id, dur, o, r) {
      if ((id === 'stun' || id === 'curse') && (r || rng).chance(S.stunResist)) return false;
      let a = status[id]; if (!a) { a = status[id] = { id, t: 0, dur, stacks: 0, dps: 0 }; hero.ailments.push(a); }
      if (id === 'poison') { if (a.stacks < 3) { a.stacks++; a.dps += o.dps; } else a.dps += Math.max(0, o.dps - a.dps / 3); }
      else { a.stacks = 1; if (o && o.dps > a.dps) a.dps = o.dps; }
      a.t = Math.max(a.t, dur); a.dur = dur; if (o) a.by = o.by;
      if (live) emit('ailment', { uid: 'hero', id });
      return true;
    }
    function clearAilments() { for (const k in status) delete status[k]; hero.ailments.length = 0; }
    function heroAilments() {
      heroDotT += tick; const beat = heroDotT >= T.dotEvery - 1e-9; if (beat) heroDotT = 0;
      for (let i = hero.ailments.length - 1; i >= 0; i--) {
        const a = hero.ailments[i]; a.t -= tick;
        if (beat && a.dps > 0) {
          const type = a.id === 'burn' ? 1 : 4, d = a.dps * T.dotEvery * (1 - Math.min(cfg.resCap, S[RES_KEY[type]] + S.resAll) / 100) * S.damageTaken * (lowLife() ? 1 - S.lastStand / 100 : 1);
          hurt(d, a.by, live ? n => n > 0 && emit('hit', { src: 'dot', uid: 'hero', from: a.by.uid, dmg: n, type: TYPES[type], crit: false, blocked: false, dodged: false }) : null, type, a.id);
          if (run.ended || !status[a.id]) return;
        }
        if (a.t <= 0) { delete status[a.id]; hero.ailments.splice(i, 1); }
      }
    }

    /* ---------- an enemy swings ---------- */
    /* k: worth how many ordinary blows (a boss with a move of his own spreads his strength differently, js/bosses.js). o: which move it belongs to.
       o.again: a later part of one that was already decided, so whoever got out of the way stays out of it */
    function enemyAttack(e, k, o) {
      const r = o ? bossRng : rng; if (k == null) k = e._mv ? e._mv.plan.plain : 1;
      e.lastAtk = run.time;
      const type = TI[e.type] || 0, say = (dmg, blocked, dodged) => { if (live) emit('hit', o ? { src: 'enemy', uid: 'hero', from: e.uid, dmg, type: e.type, crit: false, blocked, dodged, heavy: true, move: o.shape } : { src: 'enemy', uid: 'hero', from: e.uid, dmg, type: e.type, crit: false, blocked, dodged }); };
      if (o && o.again && o.missed) return 0;
      if (safeT > 0) { say(0, false, true); return 0; }
      const again = o && o.again;
      if (!again && !S.ks_unmoving && r.chance(Math.min(cfg.dodgeCap, S.dodge))) { count('dodges'); if (S.ks_ghostStep) ghost = true; if (o) o.missed = true; say(0, false, true); if (H.struck) tell('struck', e, 'dodged', { dmg: 0, heavy: !!o, again: false }); return 0; }
      if (!again && hero.minions.length && S.minionGuard && r.chance(S.minionGuard)) { count('minionGuards'); if (o) o.missed = true; if (live) emit('guard', { from: e.uid }); return 0; }
      const blocked = again ? !!o.blocked : r.chance(Math.min(cfg.blockCap, S.block + (S.ks_unmoving ? S.dodge : 0))); if (o) o.blocked = blocked;
      const lead = act.some(o => o !== e && o._f.rallying && !o.dead) ? 1.2 : 1, ramp = 1 + 0.08 * (e._ramp || 0);
      let d = mitigate(e.dmg * k * r.range(0.85, 1.15) * enrage() * lead * ramp, type, e.floor);
      if (blocked) { d *= 1 - S.blockPower / 100; if (!again) count('blocks'); }
      if (H.bear) d = weighed('bear', e, d, { type, blocked, heavy: !!o, again: !!again });
      d = bucket(d);
      const took = hurt(d, e, n => say(n, blocked, false), type, o ? 'move' : 'blow');
      if (run.ended) return took;
      if (e._f.ramping) e._ramp = Math.min(12, (e._ramp || 0) + 1);
      if (e._f.snuffing) hero.mana = Math.max(0, hero.mana - hero.manaMax * 0.06);
      if (e._f.thieving && took > 0) { const g = run.loot.gold * 0.02; run.loot.gold -= g; e._purse = (e._purse || 0) + g; if (live && g >= 1) emit('theft', { uid: e.uid, gold: g }); }
      if (e._f.draining && took > 0) e.hp = Math.min(e.maxHp, e.hp + took * 0.5);
      if (!again) {
        if (e._f.venomous) sicken('poison', 4, { dps: e.dmg * 0.3 / 4, by: e });
        if (e._f.burning) sicken('burn', 3, { dps: e.dmg * 0.4 / 3, by: e });
        if (e._f.chilling) sicken('chill', 3);
        if (e._f.stunning && r() < 0.15) sicken('stun', 0.8, null, r);
      }
      let back = (S.thorns + (S.ks_ironMaiden ? S.armour : 0)) * S.physDamage * k;
      if (S.thornsPct) back += took * S.thornsPct / 100;
      if (back > 0) {
        const crit = !!S.ks_ironMaiden && rollCrit(); if (crit) { back *= S.critMulti / 100; count('crits'); }
        count('thornsHits'); damage(e, back * S.allDamage * situational(e) * through(e, 0), { src: 'thorns', type: 0, crit });
      }
      if (H.struck) tell('struck', e, blocked ? 'blocked' : 'hit', { dmg: took, heavy: !!o, again: !!again });
      return took;
    }

    /* what js/bosses.js may do. Its dice are its own, so a boss changes nothing but the fight he is in */
    const Bosses = MD.Bosses && MD.Bosses.begin ? MD.Bosses : null, bossRng = MD.rng(hash(seed, 6151));
    const ring = {
      live: () => live, emit, now: () => run.time, blow: enemyAttack, hold: () => !status.stun && !run.ended && sicken('stun', Bosses.HOLD, null, bossRng),
      scatter() { for (const m of hero.minions) { m.atk = Math.max(0, m.atk - 0.25); if (live) { const a = Math.atan2(m._y - hy, m._x - hx); m._x += Math.cos(a) * 0.5; m._y += Math.sin(a) * 0.5; } } },
      call(e, o) {
        const pool = enemyPool(run.biome).filter(d => !(d.traits || []).includes('summoner')), l = [];
        while (fight && l.length < o.n && act.filter(alive).length < cfg.maxPack) l.push(addEnemy(pool.length ? bossRng.weighted(pool, q => q.weight || 1) : FALLBACK_ENEMY, e._x, e._y, o.pay, c => { c.hp = c.maxHp *= o.hp; c.dmg *= o.dmg; }, bossRng));
        if (live && l.length) emit('encounter', { uids: l.map(c => c.uid), boss: false, summoned: true });
        return l.length;
      }
    };

    function updateEnemy(e) {
      if (e._slide > 0) {
        e._slide = Math.max(0, e._slide - tick); const t = 1 - e._slide / e._slideD, k = t * t * (3 - 2 * t);
        e._x = e._sx + (e.home.x - e._sx) * k; e._y = e._sy + (e.home.y - e._sy) * k;
      }
      enemyAilments(e); if (e.dead || run.ended) return;
      const st = e.status, f = e._f;
      if (st.stun.t > 0) { e._ramp = 0; if (e._mv) Bosses.stop(e, ring); return; }
      if (e.idle > 0) { if ((e.idle -= tick) <= 0) e.phased = false; return; }      // asleep, seated, waiting for his turn: js/scenes.js says so and why. Whoever could not be touched meanwhile can be now, so that nobody waits for ever
      let pace = 1; if (st.chill.t > 0) pace -= Math.min(0.7, 0.25 * S.chillPower * (st.chill.k || 1));
      // each trait keeps time from the start of the fight
      const was = e._tm; e._tm += tick * pace; const beat = n => Math.floor(e._tm / n) > Math.floor(was / n);
      if (e._phaseT > 0) { e._phaseT -= tick; e.phased = e._phaseT > 0; } else if (f.phasing && beat(6)) { e._phaseT = 1.2; e.phased = true; }      // js/tricks.js sets it too, for whoever steps behind somebody
      if (f.shielding && beat(8)) e.shield = Math.max(e.shield, e.maxHp * 0.15);
      if (f.cursing && beat(6)) sicken('curse', 3);
      if (f.mending && beat(5)) { const o = act.filter(q => q !== e && !q.dead && q.hp < q.maxHp).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if (o) { const had = o.hp; o.hp = Math.min(o.maxHp, o.hp + o.maxHp * (o.boss || o.champion ? 0.03 : 0.12)); if (live) emit('mend', { uid: o.uid, from: e.uid, amount: o.hp - had }); } }
      if (f.summoner && beat(7) && !(e._mv && e._mv.s === Bosses.SHAPES.call) && act.filter(alive).length < cfg.maxPack) {
        const pool = (run.locals || enemyPool(run.biome)).filter(d => !(d.traits || []).includes('summoner')), d = pool.length ? rng.weighted(pool, q => q.weight || 1) : FALLBACK_ENEMY;
        const s = addEnemy(d, e._x, e._y, T.summonReward); if (live) emit('encounter', { uids: [s.uid], boss: false, summoned: true });
      }
      if (e._slide > 0) return;
      const angry = f.enraging && e.hp < e.maxHp * 0.4; if (angry && !e._angry) { e._angry = true; if (live) emit('rage', { uid: e.uid }); }
      const rate = e._speed * (angry ? 1.6 : 1) * (1 + 0.25 * (e._avenge || 0));
      if (e._mv && Bosses.step(e, tick * pace, rate, ring)) return;
      e._atk += tick * e._speed * pace * (angry ? 1.6 : 1) * (1 + 0.25 * (e._avenge || 0));      // in this order: rounding is part of the seed
      for (let n = 0; e._atk >= 1 && n < 4 && !run.ended && !e.dead; n++) { e._atk -= 1; enemyAttack(e); }
      if (e._atk >= 1) e._atk = 0;
    }

    function enemyAilments(e) {
      const st = e.status;
      if (st.chill.t > 0 && (st.chill.t -= tick) <= 0) { st.chill.n = 0; st.chill.k = 0; }
      if (st.shock.t > 0 && (st.shock.t -= tick) <= 0) st.shock.n = 0;
      if (st.stun.t > 0 && (st.stun.t -= tick) <= 0) st.stun.n = 0;
      if (e._hexT > 0) e._hexT -= tick;
      if (e.phased || (e._dotT += tick) < T.dotEvery - 1e-9) return;
      e._dotT = 0;
      if (e._bleeds.length) wither(e, e._bleeds, st.bleed, 0, 1);
      if (!e.dead && e._burn) {
        const b = e._burn, d = b.dps * Math.min(T.dotEvery, b.t); b.t -= T.dotEvery; st.burn.t = Math.max(0, b.t);
        count('dotTicks'); damage(e, d * through(e, 1), { src: 'dot', type: 1 });
        if (b.t <= 0) { if (e._burn === b) e._burn = null; st.burn.n = 0; }
      }
      if (!e.dead && e._poisons.length) wither(e, e._poisons, st.poison, 4, through(e, 4));
      if (!e.dead && e._rots.length) wither(e, e._rots, st.rot || (st.rot = { n: 0, t: 0 }), e._rots[0].type, through(e, e._rots[0].type));
    }
    /* one beat of a stacking ailment. Spent stacks go after the damage so a dying enemy still carries them. */
    function wither(e, l, st, type, k) {
      const of = l[0].by; let d = 0, b = 0, two; for (const s of l) { const x = s.dps * Math.min(T.dotEvery, s.t); d += x; if (s.by !== of) { b += x; two = s.by; } s.t -= T.dotEvery; }
      count('dotTicks'); const got = damage(e, d * k, { src: 'dot', type, of });
      if (two && got > 0) { credit({ of: two }, got * b / d); credit({ of }, -got * b / d); }      // the slow ways of two abilities at once
      let j = 0; for (const s of l) if (s.t > 1e-6) l[j++] = s; l.length = j;
      show(st, l);
    }

    /* ================================ buffs, flasks, minions */

    /* badge: a timed icon with no stats of its own */
    function badge(id, name, icon, dur) { const o = hero.buffs.find(b => b.id === id); if (o) { o.t = o.dur = dur; } else hero.buffs.push({ id, name, icon, t: dur, dur, good: true }); }
    function addBuff(id, name, icon, dur, mods) {
      const i = hero.buffs.findIndex(b => b.id === id); if (i >= 0) hero.buffs.splice(i, 1);
      hero.buffs.push({ id, name, icon, t: dur, dur, good: true, _mods: mods }); recompute();
    }
    function buffs() {
      let dirty = false;
      for (let i = hero.buffs.length - 1; i >= 0; i--) { const b = hero.buffs[i]; if ((b.t -= tick) <= 0) { hero.buffs.splice(i, 1); if (b._mods) dirty = true; } }
      if (dirty) recompute();
      if (safeT > 0) safeT -= tick;
      if (execT > 0) execT -= tick;
      if (castT > 0) castT -= tick;
      while (rage.length && (run.time - rage[0] > 8 || rage.length > 10)) rage.shift();
      if (temps.length) { const n = temps.length; for (const t of temps) t.t -= tick; temps = temps.filter(t => t.t > 0); if (temps.length !== n) syncMinions(); }
      if (kept) for (const k in rest) rest[k] -= tick;
    }
    function recover() {
      const h = (S.hpRegen + hero.maxHp * S.regenPct / 100) * tick;
      if (h > 0 && hero.hp < hero.maxHp || S.ks_vampire) heal(h, null);
      if (hero.mana < hero.manaMax) hero.mana = Math.min(hero.manaMax, hero.mana + S.manaRegen * tick);
      if (S.wardRegen && hero.ward < hero.wardMax) hero.ward = Math.min(hero.wardMax, hero.ward + hero.wardMax * S.wardRegen / 100 * tick);
      if (stolen > 0) stolen = Math.max(0, stolen - hero.maxHp * 0.25 * tick);
      if (lowLife()) {
        count('lowHpTime', tick);
        if (hero.flask.n > 0 && flaskT <= 0) { hero.flask.n--; flaskT = 2; count('flasks'); badge('flask', 'Flask', 'flask', 2); if (live) emit('flask', {}); }
      }
      if (flaskT > 0) { flaskT -= tick; heal(hero.maxHp * S.flaskHeal / 100 * tick / 2, null); regenAcc += tick; if (live && regenAcc >= 0.5) { regenAcc = 0; emit('heal', { amt: hero.maxHp * S.flaskHeal / 400 * S.healPower, src: 'flask' }); } }
    }

    const boundDead = () => MD.Stats.dead(S, temps.length);
    function syncMinions() {
      const n = S.ks_loneWolf ? 0 : Math.min(T.minionCap, boundDead()), l = hero.minions;
      while (l.length < n) l.push({ x: hx, y: hy, atk: rng(), _x: hx, _y: hy, _px: hx, _py: hy });
      l.length = n;
    }
    /* spirits drift at the hero's shoulders and step forward to the flanks in a fight */
    function placeMinions(snap) {
      if (!live) return;
      const n = hero.minions.length;
      for (let i = 0; i < n; i++) {
        const m = hero.minions[i], side = i % 2 ? 1 : -1, row = i >> 1, bob = Math.sin(run.time * 1.7 + i * 2.1) * 0.05;
        const a = ha + side * (fight ? 0.72 + (row % 3) * 0.16 : 0.62 + (row % 3) * 0.2), r = (fight ? 1.25 : 1.5) + (row % 4) * 0.32 + bob;
        let k = 1; while (k > 0.3 && isWall(hx + Math.cos(a) * (r * k + 0.15), hy + Math.sin(a) * (r * k + 0.15))) k -= 0.12;
        const tx = hx + Math.cos(a) * r * k, ty = hy + Math.sin(a) * r * k, e = snap ? 1 : 0.16;
        m._px = m._x; m._py = m._y; m._x += (tx - m._x) * e; m._y += (ty - m._y) * e; if (snap) { m._px = m._x; m._py = m._y; }
      }
    }
    function minions() {
      const n = hero.minions.length; if (!n) return;
      const rate = 0.8 * S.minionSpeed * tick, reps = Math.max(1, rate / 3);   // absurd speeds land bigger hits, not more of them
      const own = MD.Stats.deadHit(S) * reps, friends = temps.filter(t => t.hit || t.strong), plain = temps.length ? temps.filter(t => !t.hit && !t.strong) : temps;
      for (let i = 0; i < hero.minions.length; i++) {
        const m = hero.minions[i], f = friends[i - hero.minions.length + friends.length], base = !f ? own : f.strong ? own * f.strong : Math.max(own, avgHit * f.hit * S.minionDamage * reps); m.atk += rate / reps;
        for (let k = 0; m.atk >= 1 && k < 4; k++) {
          const e = findTarget(); if (!e) { m.atk = 1; break; }
          m.atk -= 1;
          if (e._f.evasive && rng() < 0.2) { if (live) emit('hit', { src: 'minion', uid: e.uid, from: i, dmg: 0, type: 'shadow', crit: false, blocked: false, dodged: true }); continue; }
          const crit = rollCrit(); count('minionHits');
          damage(e, base * rng.range(0.85, 1.15) * situational(e) * (crit ? S.critMulti / 100 : 1) * through(e, 5), { src: 'minion', from: i, type: 5, crit, of: (f || plain[i - n + temps.length] || 0).by });
          if (run.ended) return;
        }
      }
    }

    /* ================================ abilities */

    const costOf = d => { const c = (d.mana || 0) * S.manaCost; return S.ks_bloodPrice ? { life: hero.maxHp * c / 4 / 100 } : { mana: c }; };
    /* is this worth using right now? */
    function wants(d, a) {
      const c = costOf(d);
      if (c.life != null ? hero.hp - c.life < hero.maxHp * 0.12 : hero.mana < c.mana) return false;
      const isHurt = hero.hp < hero.maxHp * T.hurtLife, heals = d.kind === 'heal' || d.when === 'hurt';
      if (heals && !isHurt) return false;
      if (d.kind === 'heal' && d.heal > 0 && !(S.healPower > 0) && (!fight || c.life != null && !d.buff && !d.wardPct)) return false;      // where nothing heals (js/guest.js) nobody pays for it
      if (!fight) return d.kind === 'heal' && isHurt && d.heal > 0 && hero.hp < hero.maxHp * 0.5;
      let n = 0, pool = 0, tough = false, t = null;
      for (const e of act) { if (e.dead || e.phased || e._slide > 0.12) continue; n++; pool += e.hp + e.shield; if (e.boss || e.champion || e.elite) tough = true; if (e.uid === hero.target || !t) t = e; }
      if (!n) return false;
      if (heals) return true;
      if (d.when === 'pack' && n < 2) return false;
      if (d.when === 'boss' && !tough && pool < avgHit * 8) return false;
      if (d.buff && hero.buffs.some(b => b.id === d.id && b.t > 0.4)) return false;
      if (d.kind === 'buff') return pool > avgHit * 3;
      if (d.kind === 'summon') return !(kept ? rest[d.id] > 0 : temps.some(q => q.id === d.id)) && pool > avgHit * 2;
      if (d.kind === 'debuff') { const id = d.ailment && d.ailment.id; if (id ? t.status[id].t > 0.5 : t._hexT > 0.5) return false; return pool > avgHit * 3; }
      if (d.kind === 'dot' && pool < avgHit * 1.5) return false;
      return !(n === 1 && (d.cd || 0) >= 5 && pool < avgHit * 0.9);     // the next swing will do
    }
    const PRIORITY = { heal: 0, summon: 1, buff: 2, debuff: 3 };
    let castOrder = [];
    function abilities() {
      const rate = tick * S.cooldownRate; for (const a of hero.abilities) if (a.cd > 0) a.cd = Math.max(0, a.cd - rate);
      if (castT > 0 || status.stun) return;
      for (const a of castOrder) if (a.cd <= 0 && !a.hid && wants(a._d, a)) { cast(a); return; }
    }
    function cast(a) {
      const d = a._d, c = costOf(d);
      if (c.life != null) { hero.hp -= c.life; took.paid += c.life / hero.maxHp; } else { hero.mana -= c.mana; count('manaSpent', c.mana); }
      a.cd = a.cdMax; castT = T.castGap / Math.sqrt(S.cooldownRate);
      count('casts'); count(KIND_COUNTER[d.kind] || 'casts_strike'); run.casts[a.id] = (run.casts[a.id] || 0) + 1;
      if (S.ks_timeDebt) for (const o of hero.abilities) if (o !== a) o.cd = Math.max(0, o.cd - 1);
      invoke(a);
      if (!run.ended && S.spellEcho && rng.chance(S.spellEcho)) invoke(a, true);
    }
    function invoke(a, echo) {
      const d = a._d, lvl = 1 + cfg.abilityPerLevel / 100 * a.level, main = findTarget();
      const hostile = d.kind !== 'buff' && d.kind !== 'heal' && d.kind !== 'summon' && fight;
      let targets = [];
      if (hostile) {
        const open = act.filter(e => !e.dead && !e.phased);
        if (d.kind === 'nova' || d.targets >= 99) targets = open;
        else { if (main) targets.push(main); for (const e of open) if (targets.length < (d.targets || 1) && e !== main) targets.push(e); }
      }
      if (live) emit('cast', { ability: a.id, uids: targets.map(e => e.uid), echo: !!echo });
      const type = TI[d.dtype] || 0, power = (d.power || 0) * lvl;
      // weapon skills are both attacks and abilities: whichever multiplier is better applies
      const scale = d.base === 'weapon' ? Math.max(S.attackDamage, S.spellDamage) : S.spellDamage;
      if (hostile) for (let h = 0; h < Math.max(1, d.hits || 1); h++) for (const e of targets) {
        if (e.dead || run.ended) continue;
        const crit = power > 0 && rollCrit(), first = power > 0 && !(d.kind === 'dot' && d.dur) ? meets(e) : 1, m = power * scale * S.allDamage * situational(e) * rng.range(0.85, 1.15) * (crit ? S.critMulti / 100 : 1) * first;
        const parts = [0, 0, 0, 0, 0, 0];
        if (d.base === 'weapon') { parts[type] = weaponBase; const flats = [0, S.flatFire, S.flatFrost, S.flatStorm, 0, S.flatShadow]; for (let i = 1; i < 6; i++) parts[i] += flats[i]; }
        else parts[type] = S.spellPower;
        let raw = 0, dmg = 0, phys = 0;
        for (let i = 0; i < 6; i++) if (parts[i]) { const r = parts[i] * m; raw += r; if (!i) phys = r * typeMult[0]; dmg += r * typeMult[i] * through(e, i); }
        if (H.blow && raw > 0 && !(d.kind === 'dot' && d.dur)) { const k = weighed('blow', e, raw, { src: 'ability', type, crit, ability: a.id, echo: !!echo, hit: h }) / raw; if (run.ended) return; if (k !== 1) { raw *= k; dmg *= k; phys *= k; } }
        if (d.kind === 'dot' && d.dur) linger(e, d, type, raw * typeMult[type]);
        else if (power > 0) {
          count('hits'); count('hits_' + TYPES[type]); if (crit) count('crits');
          damage(e, dmg, { src: 'ability', type, crit, ability: a.id, strong: first > 1 });
        }
        if (d.ailment && !e.dead && rng.chance(d.ailment.chance == null ? 100 : d.ailment.chance)) ailment(e, d.ailment.id, raw || avgHit, phys || raw || avgHit, (d.ailment.mult || 1) * (d.kind === 'debuff' ? lvl : 1));
        if (power > 0 && !(d.kind === 'dot' && d.dur)) afflict(e, raw, phys, false);
        if (d.kind === 'debuff' && !h && !(d.ailment || d.buff)) { e._hex = 0.25 * lvl; e._hexT = (d.dur || 6) * S.statusDuration; }
      }
      if (run.ended) return;
      if (d.heal) heal(hero.maxHp * d.heal / 100 * lvl, 'ability');
      if (d.wardPct) hero.ward = Math.max(hero.ward, Math.min(hero.wardMax + hero.maxHp, hero.ward + hero.maxHp * d.wardPct / 100 * lvl));
      if (d.buff) addBuff(a.id, d.name, d.icon, d.buff.dur * S.buffDuration, d.buff.mods.map(m => m[0].startsWith('ks_') ? m : [m[0], m[1], m[2] * lvl]));
      if (d.count) {
        const n = d.count * (S.ks_legion ? 2 : 1), t = (d.dur || 12) * S.buffDuration; for (let i = 0; i < n; i++) temps.push({ id: a.id, by: a.id, t: kept ? 1e9 : t, strong: d.strong || 0 });
        if (kept) { rest[a.id] = t; /* cast again when it would have been without the rule */ for (let over = temps.filter(q => q.by).length - kept; over > 0; over--) temps.splice(temps.findIndex(q => q.by), 1); }
        syncMinions(); if (kept) keptTell(temps.filter(q => q.by).length); else badge(a.id, d.name, d.icon, t);
      }
      if (H.cast) tell('cast', a, !!echo);
    }
    /* a lingering ability: its whole power dealt over its duration, filed under the ailment of its element */
    function linger(e, d, type, total) {
      const t = d.dur * S.statusDuration, id = type === 0 ? 'bleed' : type === 1 ? 'burn' : type === 4 ? 'poison' : 'rot';
      const s = { dps: total / d.dur * (id === 'bleed' ? S.bleedPower : id === 'burn' ? S.burnPower : id === 'poison' ? S.poisonPower : 1), t, n: 1, type }; if (id === 'rot') s.by = d.id;      // the others are filed under their ailment
      if (id === 'burn') ignite(e, s.dps, t);
      else { const l = id === 'bleed' ? e._bleeds : id === 'poison' ? e._poisons : e._rots; stack(l, s); show(e.status[id] || (e.status[id] = { n: 0, t: 0 }), l); }
      if (AIL_COUNTER[id]) count(AIL_COUNTER[id]);
      if (live) emit('ailment', { uid: e.uid, id });
    }

    /* ================================ one tick of combat */

    /* the last steps through the door */
    function marchIn() {
      const ds = Math.min(fight.stride * tick, fight.march - path.s); path.s += ds;
      const p = pointAt(path.s); path.i = p[2]; hx = p[0]; hy = p[1]; stepAcc += ds; count('steps', ds);
      if (stepAcc >= 0.72) { stepAcc -= 0.72; if (live) emit('step', {}); }
      if (path.s >= fight.march - 1e-6) fight.march = 0;
      enterCell();
    }
    function combat() {
      fight.t += tick; patience();
      if (fight.march) { marchIn(); if (run.ended) return; }
      if (law && law.truce && law.truce(tick)) return;
      if (S.hd_belfryrope && fight.on >= fight.bell) {      // a bell for everybody, bosses too
        fight.bell += 10; for (const e of act) if (!e.dead && !e.phased) { const st = e.status.stun; st.n = 1; st.t = Math.max(st.t, 3); e._stunOk = Math.max(e._stunOk, run.time + st.t + T.stunGrace); count('stuns'); if (live) emit('ailment', { uid: e.uid, id: 'stun' }); }
      }
      fight.on += tick;
      let cx = 0, cy = 0, n = 0; const tg = act.find(e => e.uid === hero.target);
      for (const e of act) if (!e.dead) { const w = e === tg ? 2 : 1; cx += e._x * w; cy += e._y * w; n += w; }
      if (n) turnTo(Math.atan2(cy / n - hy, cx / n - hx), cfg.turnPerSec * 0.8);
      const len = act.length; for (let i = 0; i < len; i++) { if (!act[i].dead) updateEnemy(act[i]); if (run.ended) return; }
      if (!status.stun) {
        hero._sw += tick * S.attackSpeed * (execT > 0 ? 1.3 : 1) * (status.chill ? 0.8 : 1) * (S.hd_stoppedwatch && (fight.on - tick) % 10 < 5 ? 5 : 1);
        for (let k = 0; hero._sw >= 1 && k < 6; k++) { hero._sw -= 1; if (!swing()) { hero._sw = 1; break; } if (run.ended) return; }
        if (hero._sw > 1) hero._sw = 1;
      }
      abilities(); if (run.ended) return;
      minions(); if (run.ended) return;
      let j = 0; for (const e of act) if (!e.dead) act[j++] = e; act.length = j;
      if (!j) endFight();
    }

    /* he and everybody else stand where they are */
    function still() { if (!live) return; px = hx; py = hy; pa = ha; for (const e of run.enemies) { e._px = e._x; e._py = e._y; } for (const m of hero.minions) { m._px = m._x; m._py = m._y; } }
    function step() {
      if (run.state === 'draft' && run.draft && run.draft.take) { still(); offering(); return; }
      if (run.state === 'encounter') {         // the clock stands still, so a slow reader and a hidden tab live the same descent
        const p = run.encounter && run.encounter.prop; still(); if (p) turnTo(Math.atan2(p.y - hy, p.x - hx), cfg.turnPerSec);
        meet.step(tick); return;
      }
      run.time += tick; if (MD.Known) MD.Known.tick(run, tick, save, top());
      if (live) {
        px = hx; py = hy; pa = ha;
        for (const e of run.enemies) { e._px = e._x; e._py = e._y; }
      }
      if (run.state === 'draft') { draft(); return; }
      count('dungeonTime', tick); if (law) { law.tick(tick); if (run.ended) return; } if (H.tick) { tell('tick', tick); if (run.ended) return; }
      buffs(); recover(); if (hero.ailments.length) { heroAilments(); if (run.ended) return; }
      if (run.state === 'combat') combat();
      else {
        hero._sw = Math.min(0.6, hero._sw + tick * S.attackSpeed); abilities();
        if (run.state === 'walk') walk(); else if (run.state === 'event') event(); else if (run.state === 'stairs') stairs();
      }
      if (run.enemies.length && run.enemies.some(e => e.dead && run.time - e.deadT > 1.5)) run.enemies = run.enemies.filter(e => !(e.dead && run.time - e.deadT > 1.5));
      run.dps += (dmgAcc / tick - run.dps) * (fight ? 0.03 : 0.012); if (run.dps < 0.01) run.dps = 0; dmgAcc = 0;
      placeMinions(false);
      flushT += tick; if (flushT >= 1) flush(); if (asked.length) lay();
    }

    let clock = 0;                             // sim time without the sub-tick remainder
    run.step = function (dt) {
      if (run.ended || !(dt > 0)) return;
      if (!announced) { announced = true; if (live) emit('floor', { floor: run.floor, biome: run.biome, boss: Sim.isBossFloor(run.floor) }); }
      acc += dt; run.time = clock;
      if (live !== !run.headless) {            // back in view: forget the poses from before the pause
        live = !run.headless; px = hx; py = hy; pa = ha;
        for (const e of run.enemies) { e._px = e._x; e._py = e._y; }
        placeMinions(true);
      }
      while (acc >= tick - 1e-9 && !run.ended) { acc -= tick; step(); clock = run.time; }
      if (acc < 0) acc = 0;
      if (!live) { hero.x = hx; hero.y = hy; hero.ang = ha; hero.swing = hero._sw; return; }
      const k = run.ended ? 1 : MD.clamp(acc / tick, 0, 1);
      hero.x = px + (hx - px) * k; hero.y = py + (hy - py) * k; hero.ang = pa + angDiff(ha, pa) * k;
      for (const e of run.enemies) { e.x = e._px + (e._x - e._px) * k; e.y = e._py + (e._y - e._py) * k; e.atk = e.dead ? 0 : Math.min(1, e._atk + (e.active && !(e.status.stun.t > 0) && !(e.idle > 0) && e._slide <= 0 && !(e._mv && (e.move || e._mv.left > 0)) ? acc * e._speed : 0)); if (e.move && !(e.status.stun.t > 0)) e.move.t = Math.min(1, (e._mv.t + acc) / Bosses.WIND); }
      for (const m of hero.minions) { m.x = m._px + (m._x - m._px) * k; m.y = m._py + (m._y - m._py) * k; }
      hero.swing = MD.clamp(hero._sw + (fight && !status.stun ? acc * S.attackSpeed : 0), 0, 1);
      if (!run.ended) run.time = clock + acc;
    };
    /* lets meta hand over fresh modifiers mid-descent, for example after a discipline level */
    run.setSources = function (src) { baseMods = fold(src); recompute(); };

    /* ================================ begin */
    hero._sw = 0.4; hero.hp = hero.maxHp = 1; hero.mana = hero.manaMax = 1;
    recompute();
    const headStart = Math.min(300, Math.floor(Math.max(S.startLevel, opts.startLevel || 0)));
    hero.level = 1 + headStart; hero.xpNext = cfg.xpToLevel(hero.level);
    for (let i = Math.floor(headStart / cfg.boonEveryLevels); i > 0; i--) pendingDrafts.push('start');
    if (hero.level > 1) recompute();
    hero.hp = hero.maxHp; hero.mana = hero.manaMax; hero.ward = hero.wardMax;
    hero.revives = Math.floor(S.revives); rerolls = Math.floor(S.boonRerolls); digits();
    const levels = opts.abilityLevels || {};
    // the caller's loadout is the truth; without one the vocation's own ability comes along
    const vocation = DATA.vocations && DATA.vocations[opts.vocation], gift = vocation && vocation.ability;
    const loadout = (opts.loadout || [gift]).filter(Boolean), slots = Math.max(1, Math.floor(S.abilitySlots + 1e-6)) + (loadout.includes(gift) ? 1 : 0);
    for (const id of loadout.slice(0, slots)) {
      const d = id && (opts.forms && MD.Forms && MD.Forms.of && MD.Forms.of(id, opts.forms[id]) || DATA.abilities && DATA.abilities[id]); if (!d || hero.abilities.some(a => a.id === id)) continue;
      const l = levels[id]; hero.abilities.push({ id, cd: 0, cdMax: d.cd || 1, level: (l && l.level != null ? l.level : l) || 0, _d: d });
    }
    castOrder = hero.abilities.slice().sort((a, b) => (PRIORITY[a._d.kind] == null ? 9 : PRIORITY[a._d.kind]) - (PRIORITY[b._d.kind] == null ? 9 : PRIORITY[b._d.kind]));
    // meta normally passes the first floor; without it the shortcut stops at half the deepest floor
    run.depthStart = Math.max(1, Math.floor(opts.startFloor || 1 + Math.min(S.startFloor, Math.floor((save.maxFloorEver || 0) / 2))));
    if (MD.Exhume) law = MD.Exhume.attach(run, Object.assign(forMeetings(), { place: opts.place, mods: l => boonMods.push(l), hurt, kill, badge, clear: clearAilments, safe: t => { safeT = safeDur = t; }, follow: (t, hit) => { temps.push({ id: 'company', t, hit }); syncMinions(); } }));
    const felt = (e, dmg) => { if (H.struck) tell('struck', e, 'hit', { dmg, heavy: true, again: false }); };
    const forKeepers = MD.Endgame && opts.endgame !== false ? Object.assign(forMeetings(), { hurt, kill, addBuff, flush, badge, clear: clearAilments, safe: t => { safeT = safeDur = t; },
      // his ordinary blow comes to this share of the hero's life once armour and resistance have had their say
      // how far he out-hits the hero by the numbers still counts, but gently
      bite: (e, k) => { const n = Math.max(1e-9, mitigate(1, TI[e.type] || 0, e.floor)), odds = e.dmg * n / hero.maxHp; run.deep.odds = odds; e.dmg = Math.min(1e300, hero.maxHp * k * MD.clamp(Math.pow(odds / 100, 0.1), 0.5, 2) / n); }, fightTime: () => (fight ? fight.t : 0),
      add: (d, x, y, share, tweak) => (fight && act.filter(alive).length < T.activeCap ? addEnemy(d, x, y, share, tweak) : null), pool: () => enemyPool(run.biome),
      drop: id => { const i = hero.buffs.findIndex(b => b.id === id); if (i >= 0) { hero.buffs.splice(i, 1); recompute(); } },
      calm: () => { asked.length = pendingDrafts.length = 0; run.draft = null; if (run.state === 'draft') run.state = 'walk'; safeT = safeDur = 1; hero.hp = Math.max(hero.hp, 1); vel = 0; pauseT = 1; },
      // a blow of k ordinary ones that no dodge or shield gets out of, but armour, resistance and ward do. toll: a share of his life
      blow: (e, k) => { const type = TI[e.type] || 0; felt(e, hurt(bucket(mitigate(e.dmg * k * enrage(), type, e.floor)), e, live ? d => emit('hit', { src: 'attack', uid: 'hero', from: e.uid, dmg: d, type: TYPES[type], crit: true, blocked: false, dodged: false }) : null, type, 'keeper')); },
      toll: (e, k) => { felt(e, hurt(hero.maxHp * k * Math.min(1, S.damageTaken), e, live ? d => emit('hit', { src: 'attack', uid: 'hero', from: e.uid, dmg: d, type: e.type, crit: false, blocked: false, dodged: false }) : null, 6, 'toll')); }
    }) : null;
    if (forKeepers) { law = MD.Endgame.attach(run, forKeepers, law); if (MD.Errands) law = MD.Errands.attach(run, forKeepers, law); }
    // js/guest.js: a page of the visitors' book. opts.save is a copy then, opts.owner the life he will come back to
    if (opts.guest && MD.Guest) law = MD.Guest.attach(run, Object.assign(forParts({ id: 'visitor' }), { guest: opts.guest, sources: opts.sources || [], spawn: (d, rank, x, y, pack) => { const e = makeEnemy(d, run.floor, rank, mapRng); place(e, x, y); e._pack = pack; run.enemies.push(e); return e; } }), law);
    if (MD.Encounters && opts.encounters !== false) meet = MD.Encounters.attach(run, forMeetings());
    if (MD.Extras && opts.extras !== false) for (const x of MD.Extras) {
      const q = { id: x.id || 'nameless', off: false, part: null }; try { q.part = x.attach(run, forParts(q)); } catch (err) { unhook(q, 'attach', err); }
      if (q.part && !q.off) for (const h of HOOKS) if (typeof q.part[h] === 'function') (H[h] = H[h] || []).push(q);
    }
    enterFloor(run.depthStart);
    return run;
  };
})(typeof window !== 'undefined' ? window : globalThis);
