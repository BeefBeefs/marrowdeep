/* Marrowdeep floors: MD.MapGen.make(rng, floor, opts) -> map, in the shape the sim and the renderer expect, plus `style` and `special`.
   opts: {chestChance, secretChance, propset, biome (index), deepest (deepest floor ever reached), last (style of the floor above)}

   A floor is a set of rooms and the cells between them. `_rid` says which room a cell belongs to (-1 = passage or rock), so a room
   may be any shape, and one great hall may be cut into bays that count as rooms of their own: one pack per bay, fights stay in it.
   Rock inside a room (pillars, ragged edges) is also marked in `_blocked`, which keeps the hero's straight lines off it.
   Every style is built, measured and, if the walk is too long or too short for the depth, built again. */
(function (root) {
  'use strict';
  const MD = root.MD, G = MD.MapGen = {};
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
  const MARKERS = { torch: 1, chest: 1, chestopen: 1, shrine: 1, shrineused: 1, trapspikes: 1, stairs: 1, cache: 1, door: 1 };
  const SOLID = { coffin: 1, tombstone: 1, barrel: 1, pillar: 1, anvil: 1, brazier: 1, icicle: 1, statue: 1, pews: 1, throne: 1, campfire: 1,
    sickbed: 1, screen: 1, leechjar: 1, hive: 1, honeypot: 1, honeytomb: 1, saltcrystal: 1, minecart: 1, pitprop: 1, cogs: 1, longcase: 1, boiler: 1, footlight: 1, scenery: 1, costumes: 1, bookstack: 1, lectern: 1, globe: 1 };
  for (const b of (MD.DATA && MD.DATA.biomes) || []) for (const id of (b && b.solid) || []) SOLID[id] = 1;      // furniture of js/data/areas-*.js
  G.SOLID = SOLID;

  /* ================================================================ paper */

  function sheet(w, h) {
    const n = w * h;
    return { w, h, cells: new Uint8Array(n).fill(1), rooms: [], props: [], torches: [], _rid: new Int8Array(n).fill(-1), _blocked: new Uint8Array(n), _post: new Uint8Array(n) };
  }
  function addRoom(M, x, y, w, h, extra) {
    const i = M.rooms.length; M.rooms.push(Object.assign({ x, y, w, h, kind: 'pack' }, extra));
    for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) { M.cells[b * M.w + a] = 0; M._rid[b * M.w + a] = i; }
    return i;
  }
  const dig = (M, x, y) => { M.cells[y * M.w + x] = 0; };
  /* a pillar or a stub of wall inside a room */
  function rock(M, x, y, post) { const c = y * M.w + x; M.cells[c] = 1; M._rid[c] = -1; M._post[c] = post ? 1 : 0; }

  /* breadth-first distances over open, unblocked cells */
  function flood(M, cx, cy) {
    const { w, h, cells, _blocked: blk } = M, dist = new Int16Array(w * h).fill(-1), q = [cy * w + cx]; dist[q[0]] = 0;
    for (let i = 0; i < q.length; i++) {
      const c = q[i], dn = dist[c] + 1;
      if (cells[c + 1] === 0 && dist[c + 1] < 0 && !blk[c + 1]) { dist[c + 1] = dn; q.push(c + 1); }
      if (cells[c - 1] === 0 && dist[c - 1] < 0 && !blk[c - 1]) { dist[c - 1] = dn; q.push(c - 1); }
      if (cells[c + w] === 0 && dist[c + w] < 0 && !blk[c + w]) { dist[c + w] = dn; q.push(c + w); }
      if (cells[c - w] === 0 && dist[c - w] < 0 && !blk[c - w]) { dist[c - w] = dn; q.push(c - w); }
    }
    return dist;
  }

  /* every step out of room i: [x, y, dir] with (x, y) inside */
  function doorsOf(M, i) {
    const r = M.rooms[i], out = [], w = M.w;
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      if (M._rid[y * w + x] !== i) continue;
      for (let d = 0; d < 4; d++) { const n = (y + DY[d]) * w + x + DX[d]; if (M.cells[n] === 0 && M._rid[n] !== i) out.push([x, y, d]); }
    }
    return out;
  }

  /* turns the sheet over and round, so a style built one way is met eight ways */
  function turn(M, rng) {
    const k = rng.int(0, 7), fx = k & 1, fy = k & 2, tr = k & 4; if (!k) return M;
    const W = tr ? M.h : M.w, H = tr ? M.w : M.h, N = sheet(W, H);
    for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) {
      const a = fx ? M.w - 1 - x : x, b = fy ? M.h - 1 - y : y, t = tr ? a * W + b : b * W + a, s = y * M.w + x;
      N.cells[t] = M.cells[s]; N._rid[t] = M._rid[s]; N._post[t] = M._post[s];
    }
    N.rooms = M.rooms.map(r => { const x = fx ? M.w - r.x - r.w : r.x, y = fy ? M.h - r.y - r.h : r.y; return Object.assign({}, r, tr ? { x: y, y: x, w: r.h, h: r.w } : { x, y }); });
    N.rough = M.rough; N.wide = M.wide; return N;
  }

  /* after carving: middles, doors, and rock marked off limits. False when a room came out unusable. */
  function settle(M) {
    const { w, cells, _rid: rid } = M;
    for (let c = 0; c < cells.length; c++) if (cells[c]) M._blocked[c] = 1;
    for (let i = 0; i < M.rooms.length; i++) {
      const r = M.rooms[i], mx = r.x + (r.w - 1) / 2, my = r.y + (r.h - 1) / 2; let best = -1e9, n = 0, full = true;
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
        if (rid[y * w + x] !== i) { full = false; continue; }
        n++; let k = 0; for (let j = -1; j <= 1; j++) for (let a = -1; a <= 1; a++) if (rid[(y + j) * w + x + a] === i) k++;
        const s = k * 4 - Math.abs(x - mx) - Math.abs(y - my) + (x > mx ? 0.02 : 0) + (y > my ? 0.02 : 0);
        if (s > best) { best = s; r.mid = [x, y]; r.roomy = k === 9; }
      }
      if (!n) return false;
      r.cells = n; if (full) { r.cx = r.x + r.w / 2; r.cy = r.y + r.h / 2; r.mid = [r.x + (r.w >> 1), r.y + (r.h >> 1)]; r.roomy = r.w >= 3 && r.h >= 3; } else { r.cx = r.mid[0] + 0.5; r.cy = r.mid[1] + 0.5; }
      r.doors = doorsOf(M, i);
    }
    const d = flood(M, M.rooms[0].mid[0], M.rooms[0].mid[1]);
    for (let c = 0; c < cells.length; c++) if (!cells[c] && d[c] < 0) return false;      // no island is left out
    return true;
  }

  /* ================================================================ tunnels between free-standing rooms */

  const cornerOf = (x, y, r) => (x === r.x || x === r.x + r.w - 1) && (y === r.y || y === r.y + r.h - 1);
  /* Dijkstra tunnel from room a to room b. It keeps one wall between itself and every other room, enters rooms head-on and
     never through a corner, likes straight lines and joins existing corridors instead of running beside them. */
  const TB = new Int32Array(25 * 25 * 4), TF = new Int32Array(25 * 25 * 4);
  function tunnel(M, a, b) {
    const { w, h, cells, rooms, _rid: rid } = M, best = TB.fill(1e9), from = TF, buckets = [];
    const ringOk = (x, y) => { for (let d = 0; d < 4; d++) { const nx = x + DX[d], ny = y + DY[d], r = rid[ny * w + nx]; if (r >= 0 && ((r !== a && r !== b) || cornerOf(nx, ny, rooms[r]))) return false; } return true; };
    const touches = (x, y, r) => { for (let d = 0; d < 4; d++) if (rid[(y + DY[d]) * w + x + DX[d]] === r) return true; return false; };
    const push = (cost, st, prev) => { if (cost >= best[st]) return; best[st] = cost; from[st] = prev; (buckets[cost] = buckets[cost] || []).push(st); };
    const A = rooms[a];
    for (let i = 0; i < A.w * A.h; i++) {
      const x = A.x + i % A.w, y = A.y + (i / A.w | 0); if (cornerOf(x, y, A)) continue;
      for (let d = 0; d < 4; d++) {
        const nx = x + DX[d], ny = y + DY[d]; if (nx < 1 || ny < 1 || nx > w - 2 || ny > h - 2 || rid[ny * w + nx] >= 0) continue;
        const open = cells[ny * w + nx] === 0; if (!open && !ringOk(nx, ny)) continue;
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
          if (r === b && !cornerOf(nx, ny, rooms[b])) { for (let s = st; s >= 0; s = from[s]) cells[s >> 2] = 0; return true; }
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
  /* nearest-neighbour tree over all rooms */
  function connect(M) {
    const n = M.rooms.length, inside = [0], tried = new Set(), mid = M.rooms.map(r => [r.x + r.w / 2, r.y + r.h / 2]);
    while (inside.length < n) {
      let bd = 1e9, bi = -1, bj = -1;
      for (const i of inside) for (let j = 0; j < n; j++) {
        if (inside.includes(j) || tried.has(i * 100 + j)) continue;
        const d = Math.abs(mid[i][0] - mid[j][0]) + Math.abs(mid[i][1] - mid[j][1]); if (d < bd) { bd = d; bi = i; bj = j; }
      }
      if (bi < 0) return false;
      tried.add(bi * 100 + bj); if (tunnel(M, bi, bj)) inside.push(bj);
    }
    return true;
  }
  const clearOf = (M, x, y, w, h, gap) => x >= 1 && y >= 1 && x + w < M.w && y + h < M.h && M.rooms.every(o => x >= o.x + o.w + gap || o.x >= x + w + gap || y >= o.y + o.h + gap || o.y >= y + h + gap);

  /* ================================================================ the styles
     Each takes c = {rng, floor, grow 0..1, packs, sides, want (rooms: start, packs, sides)} and returns a sheet with rooms, or null. */

  const size = c => MD.clamp(Math.round(15 + c.grow * 8 + c.rng.range(-1, 2)), 13, 25);
  const STYLES = G.STYLES = {};

  const apart = (a, b) => Math.abs(a.x + a.w / 2 - b.x - b.w / 2) + Math.abs(a.y + a.h / 2 - b.y - b.h / 2);

  /* rooms joined by corridors, the way it always was */
  STYLES.rooms = { min: 1, build(c) {
    const { rng, floor } = c, M = sheet(size(c), size(c));
    const put = (rw, rh, gap) => { const x = rng.int(1, M.w - rw - 1), y = rng.int(1, M.h - rh - 1); if (!clearOf(M, x, y, rw, rh, gap)) return false; addRoom(M, x, y, rw, rh); return true; };
    for (let i = 0; i < 260 && M.rooms.length < c.want; i++) { const big = i < 140 ? (floor < 4 ? 5 : 6) : 4; put(rng.int(3, big), rng.int(3, big), i < 160 ? 3 : 2); }
    return M.rooms.length >= 1 + c.packs && connect(M) ? M : null;
  } };

  /* a crossroads: one chamber in the middle and a road to everywhere */
  STYLES.hub = { min: 2, build(c) {
    const { rng } = c, s = MD.clamp(size(c) + (c.want > 7 ? -1 : 1), 15, 23), M = sheet(s, MD.clamp(s + rng.int(-2, 0), 15, 23)), k = c.grow > 0.4 ? rng.int(5, 7) : 5;
    addRoom(M, (M.w - k) >> 1, (M.h - k) >> 1, k, k, { hub: 1 });
    const n = c.want - 1, a0 = rng() * 6.283, arms = Math.min(n, n > 5 ? 5 : n);
    for (let i = 0, t = 0; i < n && t < 90; t++) {
      const a = a0 + (i + (rng() - 0.5) * 0.5) * 6.283 / n, rw = rng.int(3, 5), rh = rng.int(3, 5), rx = M.w / 2 - 1 - rw / 2, ry = M.h / 2 - 1 - rh / 2, q = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
      const x = Math.round(M.w / 2 + Math.cos(a) / q * rx * rng.range(0.86, 1) - rw / 2), y = Math.round(M.h / 2 + Math.sin(a) / q * ry * rng.range(0.86, 1) - rh / 2);
      if (clearOf(M, x, y, rw, rh, 2)) { addRoom(M, x, y, rw, rh); i++; }
    }
    if (M.rooms.length < c.want) return null; let est = 0, top = 0; for (let i = 1; i <= n; i++) { const d = apart(M.rooms[0], M.rooms[i]); est += 2 * d; top = Math.max(top, d); } if (est - top > c.goal * 1.95) return null;      // too much walking to and fro
    for (let i = 1; i <= n; i++) if (!(i <= arms ? tunnel(M, 0, i) : tunnel(M, i, i - 1) || tunnel(M, 0, i))) return null;
    return M;
  } };

  /* a road that comes back to where it began, and a short cut through the middle for those who find it */
  STYLES.loop = { min: 1, build(c) {
    const { rng } = c, M = sheet(MD.clamp(size(c), 15, 23), MD.clamp(size(c) - 1, 15, 23)), n = c.want - 1, a0 = rng() * 6.283;
    for (let i = 0, t = 0; i < n && t < 90; t++) {
      const a = a0 + (i + (rng() - 0.5) * 0.4) * 6.283 / n, rw = rng.int(3, 5), rh = rng.int(3, 5), q = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
      const x = Math.round(M.w / 2 + Math.cos(a) / q * (M.w / 2 - 1 - rw / 2) - rw / 2), y = Math.round(M.h / 2 + Math.sin(a) / q * (M.h / 2 - 1 - rh / 2) - rh / 2);
      if (clearOf(M, x, y, rw, rh, 2)) { addRoom(M, x, y, rw, rh); i++; }
    }
    if (M.rooms.length < n) return null; let est = 0; for (let i = 0; i < n; i++) est += apart(M.rooms[i], M.rooms[(i + 1) % n]); if (est > c.goal * 1.25) return null;
    const mw = rng.int(3, 4), mh = rng.int(3, 4), mx = Math.round((M.w - mw) / 2), my = Math.round((M.h - mh) / 2); if (!clearOf(M, mx, my, mw, mh, 2)) return null; addRoom(M, mx, my, mw, mh);
    let miss = 0; for (let i = 0; i < n; i++) if (!tunnel(M, i, (i + 1) % n)) miss++;
    if (miss > 1) return null; const s = rng.int(0, n - 1);
    return tunnel(M, n, s) | tunnel(M, n, (s + (n >> 1)) % n) ? M : null;
  } };

  /* one great hall on rows of pillars. Every bay is a room of its own; some stand behind a screen wall */
  STYLES.hall = { min: 3, build(c) {
    const { rng } = c, fit = []; for (let a = 2; a <= 5; a++) for (let b = 2; b <= a; b++) if (a * b >= c.want && a * b <= c.want + 2) fit.push([a, b]); const [nx, ny] = rng.pick(fit), p = nx > 4 ? 4 : 5;
    const M = sheet(Math.max(13, nx * p + 2), Math.max(13, ny * p + 2)), ox = (M.w - nx * p) >> 1, oy = (M.h - ny * p) >> 1;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) addRoom(M, ox + i * p, oy + j * p, p, p, { bay: 1 });
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { if ((!i || !j || i === nx || j === ny) && (i + j) % 2) continue; const x = Math.min(ox + i * p, ox + nx * p - 1), y = Math.min(oy + j * p, oy + ny * p - 1); if (!(i % nx) && !(j % ny)) continue; rock(M, x, y, true); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (i && rng() < 0.2) for (let k = 1; k < p; k++) if (oy + j * p + k < oy + ny * p) rock(M, ox + i * p, oy + j * p + k);
      if (j && rng() < 0.2) for (let k = 1; k < p; k++) if (ox + i * p + k < ox + nx * p) rock(M, ox + i * p + k, oy + j * p);
    }
    return M;
  } };

  /* a long gallery with chapels let into both walls */
  STYLES.gallery = { min: 2, build(c) {
    const { rng } = c, nb = MD.clamp(Math.round(c.want * 0.5), 2, 4), p = nb === 4 ? 5 : rng.int(5, 6), gw = c.grow > 0.4 ? 5 : 4, dep = [rng.int(3, 4), rng.int(3, 4)], M = sheet(Math.max(13, nb * p + 1), dep[0] + dep[1] + gw + 4), gy = dep[0] + 2, ox = 1 + ((M.w - nb * p - 1) >> 1);
    for (let i = 0; i < nb; i++) addRoom(M, ox + i * p, gy, i === nb - 1 ? p - 1 : p, gw, { bay: 1 });
    for (let i = 1; i < nb; i++) { rock(M, ox + i * p, gy, true); rock(M, ox + i * p, gy + gw - 1, true); }
    const spots = []; for (let i = 0; i < nb; i++) { spots.push([i, 0]); spots.push([i, 1]); }
    for (const [i, s] of rng.shuffle(spots).slice(0, c.want - nb)) {
      const cw = p === 6 ? rng.int(3, 4) : 3, x = ox + i * p + 1, y = s ? gy + gw + 1 : gy - 1 - dep[0]; if (x + cw > M.w - 1) continue;
      addRoom(M, x, y, cw, dep[s]); dig(M, x + 1, s ? gy + gw : gy - 1); if (cw === 4) dig(M, x + 2, s ? gy + gw : gy - 1);
    }
    return M.rooms.length >= 1 + c.packs ? M : null;
  } };

  /* two rows of cells facing each other over a passage. The doors are open. That was somebody else's mistake */
  STYLES.cells = { min: 2, build(c) {
    const { rng } = c, side = Math.max(3, Math.ceil(c.want / 2)), dep = c.floor < 5 ? rng.int(3, 4) : 4; if (side * 4 + 1 > 25) return null;
    const M = sheet(Math.max(13, side * 4 + 1), Math.max(13, dep * 2 + 6)), gy = dep + 2, ox = 1 + ((M.w - side * 4 - 1) >> 1), at = {};
    for (let x = ox; x < ox + side * 4 - 1; x++) { dig(M, x, gy); dig(M, x, gy + 1); }
    const spots = []; for (let i = 0; i < side; i++) { spots.push([i, 0]); spots.push([i, 1]); }
    const used = rng.shuffle(spots.slice(1, -1)).slice(0, c.want - 2).concat([spots[0], spots[spots.length - 1]]);
    for (const [i, s] of used) { const x = ox + i * 4, y = s ? gy + 3 : 1; at[i + ',' + s] = addRoom(M, x, y, 3, dep); dig(M, x + 1, s ? gy + 2 : gy - 1); }
    // somebody has been digging between the cells
    for (const [i, s] of used) if (at[(i + 1) + ',' + s] != null && rng() < 0.3) dig(M, ox + i * 4 + 3, s ? gy + 4 : 2);
    return M;
  } };

  /* two halls, side by side, with a way through at either end */
  STYLES.twin = { min: 4, build(c) {
    const { rng } = c, nb = Math.max(2, Math.ceil(c.want / 2)), ph = nb > 4 ? 4 : nb === 4 ? rng.int(4, 5) : 5, bw = rng.int(5, 6), gap = rng.int(2, 3), M = sheet(Math.max(13, bw * 2 + gap + 2), Math.max(13, nb * ph + 2)); if (M.h > 25) return null;
    const ox = (M.w - bw * 2 - gap) >> 1, oy = (M.h - nb * ph) >> 1;
    for (let s = 0; s < 2; s++) for (let j = 0; j < nb; j++) addRoom(M, ox + s * (bw + gap), oy + j * ph, bw, ph, { bay: 1 });
    for (let s = 0; s < 2; s++) for (let j = 1; j < nb; j++) { const x = ox + s * (bw + gap), y = oy + j * ph; if (rng() < 0.75) { rock(M, x + 1, y, true); rock(M, x + bw - 2, y, true); } else { const g = rng.int(1, bw - 2); for (let k = 0; k < bw; k++) if (k !== g && k !== g - 1) rock(M, x + k, y); } }
    for (const y of [oy + 1 + rng.int(0, 1), oy + nb * ph - 2 - rng.int(0, 1)]) for (let k = 0; k < gap; k++) dig(M, ox + bw + k, y);
    return M;
  } };

  /* a warren: one block of rock cut into rooms with nothing but a wall between them */
  STYLES.lair = { min: 2, build(c) {
    const { rng } = c, s = MD.clamp(Math.round(11 + c.want * 0.55 + rng.range(-0.5, 1)), 13, 19), M = sheet(s, MD.clamp(s + rng.int(-1, 1), 13, 19)); let parts = [[1, 1, M.w - 2, M.h - 2]];
    while (parts.length < c.want) {
      parts.sort((a, b) => b[2] * b[3] - a[2] * a[3]); const [x, y, w, h] = parts.shift(), v = w === h ? rng() < 0.5 : w > h, l = v ? w : h; if (l < 7) return null;
      const k = rng.int(3, l - 4); parts.push(v ? [x, y, k, h] : [x, y, w, k], v ? [x + k + 1, y, w - k - 1, h] : [x, y + k + 1, w, h - k - 1]);
    }
    for (const q of parts) addRoom(M, q[0], q[1], q[2], q[3]);
    // doors: every wall shared by two rooms could hold one
    const walls = {}; for (let y = 1; y < M.h - 1; y++) for (let x = 1; x < M.w - 1; x++) { if (!M.cells[y * M.w + x]) continue; for (const [d, e] of [[0, 2], [1, 3]]) { const a = M._rid[(y + DY[d]) * M.w + x + DX[d]], b = M._rid[(y + DY[e]) * M.w + x + DX[e]]; if (a >= 0 && b >= 0 && a !== b && !cornerOf(x + DX[d], y + DY[d], M.rooms[a]) && !cornerOf(x + DX[e], y + DY[e], M.rooms[b])) { const k = Math.min(a, b) * 50 + Math.max(a, b); (walls[k] = walls[k] || []).push([x, y]); } } }
    const group = M.rooms.map((_, i) => i), find = i => { while (group[i] !== i) i = group[i]; return i; }; let spare = 1;
    for (const k of rng.shuffle(Object.keys(walls))) { const a = find(k / 50 | 0), b = find(k % 50); if (a === b && (!spare || rng() < 0.5)) continue; if (a === b) spare--; group[a] = b; const l = walls[k], q = l[l.length >> 1]; dig(M, q[0], q[1]); }
    return group.every((_, i) => find(i) === find(0)) ? M : null;
  } };

  /* a square stair without the stairs: chamber after chamber, winding in to the middle */
  STYLES.spiral = { min: 3, build(c) {
    const { rng } = c, kx = c.want > 6 || c.grow > 0.6 ? 4 : 3, ky = c.want > 7 ? 4 : c.want > 5 ? rng.int(3, 4) : 3, M = sheet(kx * 4 + 1, ky * 4 + 1), order = [], seen = {}; let x = 0, y = 0, d = 0;
    for (let i = 0; i < kx * ky; i++) { order.push([x, y]); seen[x + ',' + y] = 1; const ok = q => { const a = x + DX[q], b = y + DY[q]; return a >= 0 && b >= 0 && a < kx && b < ky && !seen[a + ',' + b]; }; if (!ok(d)) d = (d + 1) % 4; x += DX[d]; y += DY[d]; }
    const n = c.want, L = order.length; let from = 0;
    for (let i = 0; i < n; i++) {
      const to = Math.round((i + 1) * L / n), run = order.slice(from, to), xs = run.map(q => q[0]), ys = run.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), id = M.rooms.length;
      M.rooms.push({ x: 1 + x0 * 4, y: 1 + y0 * 4, w: (Math.max(...xs) - x0) * 4 + 3, h: (Math.max(...ys) - y0) * 4 + 3, kind: 'pack', order: i });
      const paint = (a, b, w, h) => { for (let v = b; v < b + h; v++) for (let u = a; u < a + w; u++) { M.cells[v * M.w + u] = 0; M._rid[v * M.w + u] = id; } };
      run.forEach((q, k) => { paint(1 + q[0] * 4, 1 + q[1] * 4, 3, 3); if (k) { const p = run[k - 1]; if (p[0] !== q[0]) paint(4 + Math.min(p[0], q[0]) * 4, 1 + q[1] * 4, 1, 3); else paint(1 + q[0] * 4, 4 + Math.min(p[1], q[1]) * 4, 3, 1); } });
      if (from) { const p = order[from - 1], q = order[from]; if (p[0] !== q[0]) dig(M, 4 + Math.min(p[0], q[0]) * 4, 2 + q[1] * 4); else dig(M, 2 + q[0] * 4, 4 + Math.min(p[1], q[1]) * 4); }
      from = to;
    }
    M.line = true; return M;
  } };

  /* narrow ways that turn too often, and a chamber wherever they give up */
  STYLES.maze = { min: 3, build(c) {
    const { rng } = c, sx = c.want > 9 ? 4 : 3, sy = c.want > 6 ? 3 : 2, nx = Math.min(12, sx * 3 + rng.int(1, 2)), ny = sy * 3 + rng.int(1, 2), M = sheet(nx * 2 + 1, ny * 2 + 1), W = M.w, used = new Uint8Array(nx * ny);
    // a chamber takes the lattice points under it and round it: its cells start on an even line, so doors sit in the middle of its walls
    const slots = []; for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) slots.push([i, j]); const lane = () => rng.int(0, 1);
    const skew = Array.from({ length: 4 }, lane);
    for (const [i0, j0] of rng.shuffle(slots).slice(0, c.want)) {
      // spare lattice lines fall between the columns, a different way in every row
      const a = i0 * 3 + (i0 >= 1 + skew[j0] ? 1 : 0) + (i0 === sx - 1 && nx - sx * 3 > 1 ? 1 : 0), b = j0 * 3 + (j0 >= 1 ? 1 : 0) + (j0 === sy - 1 && sy > 1 && ny - sy * 3 > 1 ? 1 : 0), rw = 3, rh = 3, nw = 3, nh = 3, x = 2 + a * 2, y = 2 + b * 2;
      if (a + 3 > nx || b + 3 > ny) return null; for (let j = b; j < b + nh; j++) for (let i = a; i < a + nw; i++) if (i < nx && j < ny) used[j * nx + i] = 1; addRoom(M, x, y, rw, rh, { la: a, lb: b, nw, nh });
    }
    let last = -1; for (let s0 = 0; s0 < used.length; s0++) { if (used[s0]) continue; const st = [s0]; used[s0] = 2; dig(M, 1 + s0 % nx * 2, 1 + (s0 / nx | 0) * 2); while (st.length) {
      const k = st[st.length - 1], i = k % nx, j = k / nx | 0, opt = []; for (let d = 0; d < 4; d++) { const a = i + DX[d], b = j + DY[d]; if (a >= 0 && b >= 0 && a < nx && b < ny && !used[b * nx + a]) opt.push(d); }
      if (!opt.length) { st.pop(); continue; } const d = opt.includes(last) && rng() < 0.45 ? last : rng.pick(opt); last = d; const a = i + DX[d], b = j + DY[d]; used[b * nx + a] = 2; dig(M, 1 + i * 2 + DX[d], 1 + j * 2 + DY[d]); dig(M, 1 + a * 2, 1 + b * 2); st.push(b * nx + a);
    } }
    // doors into the chambers, one or two each
    for (const r of M.rooms) {
      const l = []; for (let q = 1; q < r.nw - 1; q++) { l.push([1 + (r.la + q) * 2, r.y - 1, 3]); l.push([1 + (r.la + q) * 2, r.y + r.h, 1]); } for (let q = 1; q < r.nh - 1; q++) { l.push([r.x - 1, 1 + (r.lb + q) * 2, 2]); l.push([r.x + r.w, 1 + (r.lb + q) * 2, 0]); }
      const ok = l.filter(([x, y, d]) => { const a = x + DX[d] * 2, b = y + DY[d] * 2; return a > 0 && b > 0 && a < W - 1 && b < M.h - 1 && used[((b - 1) >> 1) * nx + ((a - 1) >> 1)] === 2; });
      if (!ok.length) return null; rng.shuffle(ok).slice(0, rng() < 0.75 ? 3 : 2).forEach(([x, y, d]) => { dig(M, x, y); dig(M, x + DX[d], y + DY[d]); });
    }
    // open a few loops, then fill in most dead ends so nobody walks into them
    for (let t = 0; t < nx * ny * 0.3; t++) { const i = rng.int(0, nx - 2), j = rng.int(0, ny - 2), d = rng.int(0, 1), a = i + DX[d], b = j + DY[d]; if (used[j * nx + i] === 2 && used[b * nx + a] === 2) dig(M, 1 + i * 2 + DX[d], 1 + j * 2 + DY[d]); }
    let more = true; while (more) { more = false; for (let y = 1; y < M.h - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (M.cells[k] || M._rid[k] >= 0 || M._post[k]) continue; const n = (M.cells[k + 1] ? 0 : 1) + (M.cells[k - 1] ? 0 : 1) + (M.cells[k + W] ? 0 : 1) + (M.cells[k - W] ? 0 : 1); if (n <= 1) { M.cells[k] = 1; more = true; } } }
    return M;
  } };

  /* nobody dug this. Round chambers, ragged walls, no two paces the same width */
  STYLES.cavern = { min: 2, build(c) {
    const { rng } = c, M = sheet(MD.clamp(Math.round(13 + c.want * 1.05 + rng.range(-1, 1.5)), 14, 25), MD.clamp(Math.round(13 + c.want * 0.95 + rng.range(-1, 1.5)), 14, 25)); const S = [], jag = [];
    for (let i = 0; i < 64; i++) jag.push(rng() * 2 - 1); const n = (x, y) => jag[(x * 7 + y * 13) & 63];
    for (let t = 0; t < 260 && S.length < c.want; t++) { const r = rng.range(2.1, t < 90 ? 2.9 : 2.4), x = rng.range(1.2 + r, M.w - 1.2 - r), y = rng.range(1.2 + r, M.h - 1.2 - r); if (S.every(q => Math.hypot(q.x - x, q.y - y) > r + q.r + 0.6)) S.push({ x, y, r }); }
    if (S.length < c.want) return null; blobs(M, S, n);
    const inside = [0], links = []; while (inside.length < S.length) { let bd = 1e9, bi, bj; for (const i of inside) for (let j = 0; j < S.length; j++) if (!inside.includes(j)) { const d = Math.hypot(S[i].x - S[j].x, S[i].y - S[j].y); if (d < bd) { bd = d; bi = i; bj = j; } } inside.push(bj); links.push([bi, bj]); }
    for (const [a, b] of links) burrow(M, S[a], S[b], rng);
    if (rng() < 0.6) { const l = []; for (let i = 0; i < S.length; i++) for (let j = 0; j < i; j++) if (!links.some(q => q[0] === i && q[1] === j || q[0] === j && q[1] === i)) l.push([Math.hypot(S[i].x - S[j].x, S[i].y - S[j].y), i, j]); l.sort((a, b) => a[0] - b[0]); if (l[0] && l[0][0] < 10) burrow(M, S[l[0][1]], S[l[0][2]], rng); }
    M.rough = true; return M;
  } };
  function blobs(M, S, n) {
    S.forEach((s, i) => { const x0 = Math.floor(s.x - s.r - 1), y0 = Math.floor(s.y - s.r - 1), k = Math.ceil(s.r * 2 + 3); M.rooms.push({ x: Math.max(1, x0), y: Math.max(1, y0), w: Math.min(M.w - 1, x0 + k) - Math.max(1, x0), h: Math.min(M.h - 1, y0 + k) - Math.max(1, y0), kind: 'pack' }); });
    for (let y = 1; y < M.h - 1; y++) for (let x = 1; x < M.w - 1; x++) { let b = -1, bd = 0; S.forEach((s, i) => { const d = Math.hypot(x + 0.5 - s.x, y + 0.5 - s.y) - s.r - n(x, y) * 0.55; if (d < bd) { bd = d; b = i; } }); if (b >= 0) { M.cells[y * M.w + x] = 0; M._rid[y * M.w + x] = b; } }
  }
  function burrow(M, a, b, rng) {
    const L = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L, amp = rng.range(-1.1, 1.1), wide = rng.range(0.55, 0.95); let px = Math.floor(a.x), py = Math.floor(a.y);
    for (let s = 0; s <= L; s += 0.25) {
      const o = Math.sin(s / L * Math.PI) * amp, x = a.x + (b.x - a.x) * s / L + nx * o, y = a.y + (b.y - a.y) * s / L + ny * o;
      for (const [u, v] of [[0, 0], [wide, 0], [0, wide]]) { const i = MD.clamp(Math.floor(x + u), 1, M.w - 2), j = MD.clamp(Math.floor(y + v), 1, M.h - 2); if (M.cells[j * M.w + i]) dig(M, i, j); }
      const i = MD.clamp(Math.floor(x), 1, M.w - 2), j = MD.clamp(Math.floor(y), 1, M.h - 2); if (i !== px && j !== py) dig(M, px, j); px = i; py = j;      // never only corner to corner
    }
  }

  /* a square court behind columns, a covered walk round it, and rooms along the outside for people who had taken vows */
  STYLES.cloister = { min: 3, build(c) {
    const { rng } = c, n = c.want - 1, k = c.grow > 0.65 && rng() < 0.6 ? 9 : 7, o = k + 4, cuts = k === 9 ? [[3, 5, 3], [6, 6], [4, 3, 4], [3, 4, 4]] : [[3, 3, 3], [5, 5], [6, 4], [4, 6]], spots = [], dep = [];
    for (let s = 0; s < 4; s++) { dep.push(rng.int(3, k === 9 || n > 6 ? 3 : 4)); let at = 0; for (const l of rng.pick(cuts)) { spots.push([s, at, l]); at += l + 1; } }
    if (spots.length < n) return null; const used = rng.shuffle(spots).slice(0, n), m = dep.map((d, s) => (used.some(q => q[0] === s) ? d + 2 : 1));
    const M = sheet(m[2] + o + m[0], m[3] + o + m[1]), ox = m[2], oy = m[3];
    for (let y = 0; y < o; y++) for (let x = 0; x < o; x++) dig(M, ox + x, oy + y);
    addRoom(M, ox + 2, oy + 2, k, k, { hub: 1, lamps: 2 }); for (let i = 0; i < k; i += 2) for (const [x, y] of [[i, 0], [i, k - 1], [0, i], [k - 1, i]]) rock(M, ox + 2 + x, oy + 2 + y, true);
    for (const [s, at, l] of used) {
      const d = dep[s], v = s % 2, x = v ? ox + at : s ? ox - 1 - d : ox + o + 1, y = !v ? oy + at : s === 3 ? oy - 1 - d : oy + o + 1; addRoom(M, x, y, v ? l : d, v ? d : l);
      for (let q = (l - 1) >> 1; q <= l >> 1; q++) dig(M, v ? x + q : s ? ox - 1 : ox + o, v ? (s === 3 ? oy - 1 : oy + o) : y + q);
    }
    // brothers on speaking terms: a door from room to room, more of them where there are many rooms to see
    for (const [s, at, l] of used) { if (!used.some(q => q[0] === s && q[1] === at + l + 1) || rng() > (n > 6 ? 0.75 : 0.25)) continue; const v = s % 2, e = (s === 0 ? ox + o + 2 : s === 2 ? ox - 3 : s === 1 ? oy + o + 2 : oy - 3); dig(M, v ? ox + at + l : e, v ? e : oy + at + l); }
    M.wide = true; return M;
  } };

  /* a church, the usual shape: a nave between two rows of columns, a crossing with an arm to either side, a round end, and chapels for the paying dead */
  STYLES.church = { min: 3, build(c) {
    const { rng } = c, nb = c.want < 6 ? 1 : c.want < 7 ? 2 : c.want < 9 ? rng.int(2, 3) : 3, side = c.want - 4 - nb, bl = nb > 1 ? 4 : 6, ad = side ? 4 : rng.int(3, 4), W = 7, gy = ad + 1, cx = 1 + nb * bl, M = sheet(cx + 11, W + ad * 2 + 2);
    for (let j = 0; j < nb; j++) addRoom(M, 1 + j * bl, gy, bl, W, { bay: 1 });
    for (let x = 3; x < cx; x += 2) { rock(M, x, gy + 1, true); rock(M, x, gy + W - 2, true); }
    addRoom(M, cx, gy, 5, W, { bay: 1, hub: 1 }); addRoom(M, cx, 1, 5, ad, { bay: 1 }); addRoom(M, cx, gy + W, 5, ad, { bay: 1 });
    const ax = cx + 5; addRoom(M, ax, gy, 5, W, { bay: 1 }); for (const y of [0, 1, W - 2, W - 1]) rock(M, ax + 4, gy + y); rock(M, ax + 3, gy); rock(M, ax + 3, gy + W - 1); rock(M, ax, gy + 1, true); rock(M, ax, gy + W - 2, true);
    const spots = []; for (let j = 0; j < nb; j++) { spots.push([j, 0]); spots.push([j, 1]); }
    for (const [j, s] of rng.shuffle(spots).slice(0, side)) { const x = 1 + j * bl; addRoom(M, x, s ? gy + W + 1 : 1, 3, 3); dig(M, x + 1, s ? gy + W : gy - 1); }
    return M;
  } };

  /* a street with a kink in it, open shop fronts on both sides, and a square at the far end if the parish could afford one */
  STYLES.street = { min: 2, build(c) {
    const { rng } = c;
    for (let t = 0; t < 14; t++) {
      const sq = c.want < 9 && rng() < 0.65 ? rng.int(5, 6) : 0, n = c.want - (sq ? 1 : 0), l1 = Math.round(3 + n * 0.95 + rng.range(-0.4, 1)), l2 = Math.round(3 + n * 0.95 + rng.range(-0.4, 1)), kink = rng.int(3, 5), up = rng.int(3, 4), dn = rng.int(3, 4);
      const w = l1 + l2 - 1 + sq, h = Math.max(13, up + dn + kink + 7); if (w > 25 || h > 25) continue;
      const M = sheet(Math.max(13, w), h), y1 = up + 2, y2 = y1 + kink, b = l1, e = l1 + l2 - 3;      // the first leg ends at column b, the second begins two before it
      for (let x = 1; x <= b; x++) for (let j = 0; j < 3; j++) dig(M, x, y1 + j); for (let x = b - 2; x <= e; x++) for (let j = 0; j < 3; j++) dig(M, x, y2 + j); for (let y = y1; y < y2; y++) for (let x = b - 2; x <= b; x++) dig(M, x, y);
      const slots = [], row = (from, to, y, dir, deep) => { let x = from + rng.int(0, 1); if (x + 2 > to) x = from; while (x + 2 <= to) { const l = Math.min(to - x + 1, rng.int(3, 4)); slots.push([x, y, l, dir, deep]); x += l + 1; } };
      row(1, b, y1 - 1, -1, up); row(1, b - 4, y1 + 3, 1, Math.min(dn, h - y1 - 5)); row(b + 2, e, y2 - 1, -1, Math.min(up, y2 - 2)); row(b - 2, e, y2 + 3, 1, dn);
      if (slots.length < n) continue; const at = {};
      for (const [x, y, l, dir, deep] of rng.shuffle(slots).slice(0, n)) { at[x + ',' + y] = addRoom(M, x, dir < 0 ? y - deep : y + 1, l, deep); dig(M, x + 1, y); if (l > 3 || rng() < 0.5) dig(M, x + 2, y); }
      for (const [x, y, l, dir] of slots) if (at[x + ',' + y] != null && at[(x + l + 1) + ',' + y] != null && rng() < 0.25) dig(M, x + l, y + dir * 2);      // neighbours who shared a wall, and then a till
      if (sq) addRoom(M, e + 1, MD.clamp(y2 + 1 - (sq >> 1), 1, h - 1 - sq), sq, sq, { bay: 1, hub: 1 });
      M.wide = true; return M;
    }
    return null;
  } };

  /* six-sided cells, wall to wall, with a way through wherever something has eaten one */
  STYLES.comb = { min: 2, build(c) {
    const { rng } = c, nx = c.want < 6 ? 2 : 3, ny = c.want > 8 ? 4 : 3, M = sheet(nx * 6 + 4, ny * 5 + 2), id = {}, place = (i, j) => [1 + i * 6 + (j % 2) * 3, 1 + j * 5];
    const near = (i, j) => { const o = j % 2; return [[i + 1, j, 5, 2], [i - 1, j, -1, 2], [i + o, j + 1, 4, 4], [i + o - 1, j + 1, 0, 4], [i + o, j - 1, 4, 0], [i + o - 1, j - 1, 0, 0]].filter(q => q[0] >= 0 && q[1] >= 0 && q[0] < nx && q[1] < ny); };
    const add = (i, j) => { const [x, y] = place(i, j); id[i + ',' + j] = addRoom(M, x, y, 5, 5); for (const [a, b] of [[0, 0], [4, 0], [0, 4], [4, 4]]) rock(M, x + a, y + b); };
    const doors = []; add(rng.int(0, nx - 1), rng.int(0, ny - 1));
    while (M.rooms.length < c.want) {
      const l = []; for (const k in id) { const [i, j] = k.split(',').map(Number); for (const q of near(i, j)) if (id[q[0] + ',' + q[1]] == null) l.push([i, j, q]); }
      const [i, j, q] = rng.pick(l), [x, y] = place(i, j); add(q[0], q[1]); doors.push([x + q[2], y + q[3]]);
    }
    for (const k in id) { const [i, j] = k.split(',').map(Number), [x, y] = place(i, j); for (const q of near(i, j)) if (id[q[0] + ',' + q[1]] > id[k] && rng() < 0.28) doors.push([x + q[2], y + q[3]]); }
    for (const [x, y] of doors) dig(M, x, y);      // after all corners are cut: a slanting wall is opened through one of them
    return M;
  } };

  /* a cleft in the rock: one way through, never straight, and every few paces it steps aside */
  STYLES.ravine = { min: 2, build(c) {
    const { rng } = c;
    for (let t = 0; t < 30; t++) {
      const s = MD.clamp(Math.round(13 + c.want * 1.15 + rng.range(-1, 1)), 15, 25), M = sheet(s, MD.clamp(s - rng.int(0, 5), 14, 25));
      const free = (x, y, w, h, p) => { if (x < 1 || y < 1 || x + w > M.w - 1 || y + h > M.h - 1) return false; for (let b = y - 1; b <= y + h; b++) for (let a = x - 1; a <= x + w; a++) { const q = b * M.w + a; if (!M.cells[q] && (M._rid[q] !== p || a >= x && b >= y && a < x + w && b < y + h)) return false; } return true; };
      let d = rng.int(0, 3); { const w = rng.int(4, 5), h = rng.int(4, 5), e = [M.w - w - 1, M.h - h - 1]; addRoom(M, d === 0 ? 1 : d === 2 ? e[0] : rng.int(1, e[0]), d === 1 ? 1 : d === 3 ? e[1] : rng.int(1, e[1]), w, h, { bay: 1 }); }
      for (let i = 1; i < c.want; i++) {
        const p = M.rooms[i - 1]; let done = false;
        for (let k = 0; k < 40 && !done; k++) {
          const q = rng() < 0.5 ? d : (d + (rng() < 0.5 ? 1 : 3)) % 4, long = rng.int(4, c.grow > 0.4 ? 7 : 6), wide = rng.int(3, 5), v = q % 2, w = v ? wide : long, h = v ? long : wide, lap = rng.int(2, 3), hi = rng() < 0.5;
          const x = v ? (hi ? p.x + p.w - lap : p.x - w + lap) : q ? p.x - w : p.x + p.w, y = !v ? (hi ? p.y + p.h - lap : p.y - h + lap) : q === 3 ? p.y - h : p.y + p.h;
          if (free(x, y, w, h, i - 1)) { addRoom(M, x, y, w, h, { bay: 1 }); d = q; done = true; }
        }
        if (!done) break;
      }
      if (M.rooms.length < c.want) continue;
      for (const r of M.rooms) for (const [x, y, a, b] of [[r.x, r.y, -1, -1], [r.x + r.w - 1, r.y, 1, -1], [r.x, r.y + r.h - 1, -1, 1], [r.x + r.w - 1, r.y + r.h - 1, 1, 1]]) if (M.cells[y * M.w + x + a] && M.cells[(y + b) * M.w + x] && rng() < 0.6) rock(M, x, y);
      M.line = M.rough = true; return M;
    }
    return null;
  } };

  /* ---------- arenas: a room for one large person ----------
     The arena is laid as a rectangle, joined up like any other room, and only then cut to shape. A door that ends up behind
     the new wall gets a way through to the middle. */
  const ARENAS = G.ARENAS = {
    plain: { s: [6, 7], cut: () => 0 },
    rotunda: { s: [7, 9], cut: (x, y, w, h) => Math.hypot(x - (w - 1) / 2, y - (h - 1) / 2) > w / 2 + 0.05 ? 1 : 0 },
    pillars: { s: [9, 9], cut: (x, y, w, h) => ((x === 2 || x === w - 3) && (y === 2 || y === h - 3) ? 2 : 0) },
    nave: { s: [9, 9], long: 2, cut: (x, y, w, h) => { const a = w > h ? y : x, b = w > h ? x : y, m = w > h ? h : w; return (a === 1 || a === m - 2) && b % 3 === 1 && b > 0 && b < Math.max(w, h) - 1 ? 2 : 0; } },
    cross: { s: [9, 9], cut: (x, y, w, h) => (Math.min(x, w - 1 - x) < 2 && Math.min(y, h - 1 - y) < 2 ? 1 : 0) },
    den: { s: [8, 9], cut: (x, y, w, h, n) => (Math.hypot(x - (w - 1) / 2, y - (h - 1) / 2) > w / 2 - 0.35 + n * 0.75 ? 1 : 0) },
    // eight columns in a ring under a dome, and a walk round the outside for those who would rather not
    crown: { s: [9, 11], big: true, odd: true, lamps: 4, cut: (x, y, w, h) => { const m = (w - 1) / 2, a = Math.abs(x - m), b = Math.abs(y - m), k = m - 1; return Math.hypot(a, b) > w / 2 + 0.05 ? 1 : a === k && b === k - 2 || b === k && a === k - 2 ? 2 : 0; } },
    // a grave cut into the wall every other pace, all the way round. Some are taken
    ossuary: { s: [9, 9], lamps: 4, cut: (x, y, w, h) => ((!x || !y || x === w - 1 || y === h - 1) && (x + y) % 2 === 0 ? (x % (w - 1) || y % (h - 1) ? 2 : 1) : 0) },
    // a flat stage behind its arch, and half a circle for whoever is still watching
    theatre: { s: [9, 9], long: -1, cut: (x, y, w, h) => { const m = Math.max(w, h), a = w < h ? y : x, b = w < h ? x : y; return b < 2 ? 0 : b === 2 ? (Math.min(a, m - 1 - a) < (m > 7 ? 2 : 1) ? 1 : 0) : Math.hypot(a - (m - 1) / 2, (b - 3) * 0.95) > m / 2 + 0.05 ? 1 : 0; } }
  };
  function arenaFloor(c, name) {
    const { rng } = c, A = ARENAS[name], small = c.floor % 10 === 5 && name !== 'cross' && !A.big && name !== 'pillars', M = sheet(Math.max(19, size(c)), Math.max(name === 'nave' ? 19 : 17, size(c)));
    let aw = small ? 7 : rng.int(A.s[0], A.s[1]), ah = A.long ? aw + (small ? 0 : A.long) : aw; if (A.odd) aw = ah = aw | 1; if (A.long && rng() < 0.5) [aw, ah] = [ah, aw];
    for (let t = 0; t < 30 && !M.rooms.length; t++) { const x = rng.int(1, M.w - aw - 1), y = rng.int(1, M.h - ah - 1); if (clearOf(M, x, y, aw, ah, 1)) addRoom(M, x, y, aw, ah, { arena: name, lamps: A.lamps }); }
    for (let i = 0; i < 260 && M.rooms.length < c.want + 1; i++) { const big = i < 140 ? (c.floor < 4 ? 5 : 6) : 4, rw = rng.int(3, big), rh = rng.int(3, big), x = rng.int(1, M.w - rw - 1), y = rng.int(1, M.h - rh - 1); if (clearOf(M, x, y, rw, rh, i < 160 ? 3 : 2)) addRoom(M, x, y, rw, rh); }
    if (!M.rooms.length || M.rooms.length < 2 + c.packs || !connect(M)) return null;
    const r = M.rooms[0], doors = doorsOf(M, 0), jag = []; for (let i = 0; i < 81; i++) jag.push(rng() * 2 - 1);
    for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) { const k = A.cut(x, y, aw, ah, jag[(y * 9 + x) % 81]); if (k) rock(M, r.x + x, r.y + y, k === 2); }
    for (const [x, y, d] of doors) { let a = x, b = y; for (let k = 0; k < 6; k++) { const q = b * M.w + a, was = M.cells[q]; M.cells[q] = 0; M._rid[q] = 0; M._post[q] = 0; if (!was && k) break; a -= DX[d]; b -= DY[d]; if (a < r.x || b < r.y || a >= r.x + aw || b >= r.y + ah) break; } }
    M.rough = false; return M;
  }

  /* ---------- who likes what: weights by biome index, then the biome's own `layouts` / `arenas` if its data has them ---------- */
  const ALL = { rooms: 2.4, hub: 1, loop: 1, hall: 1, gallery: 1, cells: 1, twin: 0.8, lair: 0.9, spiral: 0.8, maze: 0.8, cavern: 1, cloister: 0.9, church: 0.8, street: 0.9, comb: 0.8, ravine: 0.9 };
  const LIKES = [
    { rooms: 3, cells: 2, hall: 0.6, cavern: 1.4 }, { rooms: 1.6, cavern: 3, lair: 2, maze: 1.6, twin: 0.3, gallery: 0.4 }, { hall: 2.4, loop: 2, twin: 1.4, cavern: 0.4, gallery: 1.4 }, { hub: 2, hall: 1.4, loop: 1.6, spiral: 0.5, cavern: 0.6 },
    { gallery: 2, hall: 1.6, twin: 1.6, cavern: 1.4, lair: 0.4 }, { gallery: 3, hall: 2.2, twin: 1.6, cells: 1.4, cavern: 0, lair: 0.4 }, { cavern: 4, lair: 1.8, spiral: 1.6, rooms: 1.4, cells: 0, gallery: 0, twin: 0, hall: 0.3 }, { hall: 2.6, twin: 2, gallery: 1.6, hub: 1.6, cavern: 0, lair: 0.3 }
  ];
  /* the newer shapes, for the areas that do not name them. An area's own `layouts` still have the last word */
  const LATER = [
    { church: 1.6, street: 0.6 }, { ravine: 2.2, comb: 1.6, church: 0.2, street: 0.2, cloister: 0.3 }, { cloister: 2, comb: 0.5, street: 0.5, ravine: 0.5 }, { street: 1.6, comb: 1, cloister: 0.6, church: 0.4 },
    { church: 2, cloister: 1.6, comb: 0.5, street: 0.5 }, { church: 3, cloister: 2.2, comb: 0.3, ravine: 0 }, { ravine: 2.4, comb: 2.2, church: 0.3, street: 0, cloister: 0.3 }, { cloister: 2.2, church: 1.8, street: 1.2, comb: 0.3, ravine: 0 },
    { cloister: 1.8, church: 1, street: 0.8, comb: 0.3, ravine: 0.2 }, { comb: 4, ravine: 0.8, church: 0.3, street: 0.4, cloister: 0.5 }, { ravine: 2.6, comb: 0.8, church: 1, street: 0.6, cloister: 0.4 }, { cloister: 1.6, comb: 1.6, street: 0.8, church: 0.5, ravine: 0.1 },
    { street: 1.8, church: 0.6, cloister: 1, comb: 0.2, ravine: 0 }, { cloister: 2, church: 1.6, street: 0.6, comb: 0.6, ravine: 0 }, { street: 3, church: 2.4, cloister: 0.6, comb: 0.2, ravine: 0.5 }, { cloister: 1.6, church: 1, street: 0.8, comb: 0.3, ravine: 0 }
  ];
  const ARENA_LIKES = [{ den: 2, plain: 2, rotunda: 1 }, { den: 4, rotunda: 1 }, { rotunda: 3, pillars: 2 }, { cross: 2, pillars: 2, rotunda: 1 }, { nave: 3, rotunda: 2 }, { nave: 4, cross: 2 }, { den: 4, rotunda: 1 }, { nave: 2, pillars: 2, cross: 2 }];
  /* the newer arenas turn up everywhere, unless an area's own `arenas` say otherwise */
  const ARENA_ALL = { crown: 0.6, ossuary: 0.6, theatre: 0.5 }, ARENA_LATER = [{ ossuary: 1.4, theatre: 0.3 }, { theatre: 0.2 }, { crown: 1 }, 0, { crown: 1 }, { crown: 1.2 }, { ossuary: 1, theatre: 0.2 }, { crown: 1, theatre: 1 }, { theatre: 1 }, 0, { ossuary: 1 }, { crown: 1.2 }, { theatre: 3 }, { theatre: 0.8 }];
  G.arenaOdds = function (biome) { const w = Object.assign({}, ARENA_ALL, ARENA_LATER[biome] || 0, biomeOf(biome).arenas || ARENA_LIKES[biome] || { plain: 1, rotunda: 1 }), out = {}; let sum = 0; for (const k in w) if (ARENAS[k] && w[k] > 0) sum += out[k] = w[k]; for (const k in out) out[k] /= sum; return out; };
  const biomeOf = i => (MD.DATA && MD.DATA.biomes && MD.DATA.biomes[i]) || {};
  /* chance of each style on a floor, for tests and for the curious */
  G.odds = function (floor, biome, last) {
    const like = Object.assign({}, ALL, LIKES[biome], LATER[biome], biomeOf(biome).layouts), out = {}; let sum = 0;
    for (const k in STYLES) if (floor >= STYLES[k].min && like[k] > 0) sum += out[k] = like[k] * (k === last ? 0.12 : 1);
    for (const k in out) out[k] /= sum; return out;
  };
  const pickFrom = (rng, w) => rng.weighted(Object.keys(w), k => w[k]);

  /* ---------- rare floors ---------- */
  G.SPECIALS = {
    vault: { name: 'A counting room', text: 'Somebody saved up. Somebody else is about to spend it.', min: 4, odds: 0.022 },
    silent: { name: 'A quiet floor', text: 'Only one thing lives here. It ate the others.', min: 4, odds: 0.018 },
    shrines: { name: 'A floor of shrines', text: 'Every god nobody wanted, under one roof.', min: 3, odds: 0.018 },
    lost: { name: 'Lost property', text: 'All of it well hidden. None of it by the owners.', min: 5, odds: 0.014 },
    snares: { name: 'A careful floor', text: 'Whoever lived here hated visitors. The floorboards still do.', min: 4, odds: 0.016 },
    queue: { name: 'A single file', text: 'One way in, one way out, and everybody was here before you.', min: 8, odds: 0.016 }
  };
  /* which kind this roll is, or null. The late ones (js/specials.js) take their share from all the others evenly, so there are as many rare floors as ever. Above the
     first of them the roll is read as it always was. away: he digs in another place, and his own first floor is not there */
  G.rare = function (floor, roll, away) {
    const on = k => { const q = G.SPECIALS[k]; return !q.late || floor >= q.min && !(away && q.home); }, all = Object.keys(G.SPECIALS).filter(on); let old = 0, late = 0, s = 0, got = null;
    for (const k of all) if (G.SPECIALS[k].late) late += G.SPECIALS[k].odds; else old += G.SPECIALS[k].odds; const part = late ? old / (old + late) : 1;
    for (const k of all) { const q = G.SPECIALS[k], w = q.odds * part; if (floor >= q.min && roll >= s && roll < s + w) got = k; s += w; } return got;
  };

  /* ================================================================ from sheet to floor */

  /* how far a hero walks who always goes to the nearest thing left to do, in cells */
  function tour(M) {
    const R = M.rooms, W = M.w, start = R.findIndex(r => r.kind === 'start'), exit = R.findIndex(r => r.kind === 'exit' || r.kind === 'boss'), left = []; R.forEach((r, i) => { if (r.kind === 'pack' || r.kind === 'exit' || r.kind === 'boss' || r.kind === 'side' && !r.idle) left.push(i); });
    let at = start, sum = 0; while (left.length) { const d = flood(M, R[at].mid[0], R[at].mid[1]); let b = 0, bd = 1e9; left.forEach((i, k) => { const v = d[R[i].mid[1] * W + R[i].mid[0]]; if (v < bd) { bd = v; b = k; } }); sum += bd; at = left.splice(b, 1)[0]; }
    if (at !== exit) { const d = flood(M, R[at].mid[0], R[at].mid[1]); sum += d[R[exit].mid[1] * W + R[exit].mid[0]]; }
    return sum;
  }
  /* what that came to, on average, on the floors this game was balanced on */
  const usual = G.usual = (f, bossy) => (27 + 47 * (1 - Math.exp(-(f - 1) / 9))) * (bossy ? 1.02 : 1);

  /* decides which room is what; returns how far floor 1 misses its pacing target (0 = good) */
  function assign(M, c, bossy) {
    const R = M.rooms, W = M.w, { rng } = c; let exit = 0, start = 0;
    const far = i => { const d = flood(M, R[i].mid[0], R[i].mid[1]); let b = i, bd = -1; R.forEach((r, j) => { const v = d[r.mid[1] * W + r.mid[0]]; if (j !== i && v > bd) { bd = v; b = j; } }); return b; };
    if (bossy) start = far(0); else if (M.line) { start = 0; exit = R.length - 1; } else { exit = far(rng.int(0, R.length - 1)); start = far(exit); }
    if (!bossy && !R[exit].roomy) { if (R[start].roomy) [start, exit] = [exit, start]; else return 99; }
    R[start].kind = 'start'; R[exit].kind = bossy ? 'boss' : 'exit';
    const rest = R.map((r, i) => i).filter(i => i !== start && i !== exit), ways = i => { const s = new Set(); for (const [x, y, d] of R[i].doors) s.add(R[i].bay ? M._rid[(y + DY[d]) * W + x + DX[d]] : x * 100 + y); return s.size; };
    const key = {}; for (const i of rest) key[i] = (R[i].roomy ? 100 : 0) + (R[i].hub ? 50 : 0) + ways(i) * 10 + R[i].cells * 0.1; rest.sort((a, b) => key[a] - key[b]);      // dead ends and small rooms make the best side rooms
    const packRooms = bossy ? c.packs : c.packs - 1, nSide = Math.max(0, rest.length - packRooms);
    rest.forEach((i, k) => { R[i].kind = k < nSide ? 'side' : 'pack'; if (k < nSide && k >= c.sides) R[i].idle = true; });
    if (rest.some(i => R[i].kind === 'pack' && !R[i].roomy) || R.some(r => r !== R[start] && r.kind !== 'side' && Math.hypot(r.cx - R[start].mid[0] - 0.5, r.cy - R[start].mid[1] - 0.5) < 3.6)) return 99;
    if (c.floor !== 1) return 0;
    const s = R[start].mid, d = flood(M, s[0], s[1]); let near = 1e9; for (const r of R) if (r.kind === 'pack' || r.kind === 'exit') near = Math.min(near, d[r.mid[1] * W + r.mid[0]]);
    return near < 10 ? 10 - near : near > 12 ? near - 12 : 0;
  }

  /* three rooms on a string, in case everything better failed */
  function plainFloor(bossy) {
    const M = sheet(23, 11); addRoom(M, 2, 3, 3, 4); addRoom(M, 8, 3, 4, 5); addRoom(M, 15, 2, 6, 6); for (let x = 5; x < 15; x++) dig(M, x, 5);
    settle(M); M.rooms[0].kind = 'start'; M.rooms[2].kind = bossy ? 'boss' : 'exit'; return M;
  }

  G.make = function (rng, floor, opts) {
    opts = opts || {}; const boss = floor % 10 === 0, bossy = boss || floor % 10 === 5, grow = Math.min(1, (floor - 1) / 14), biome = opts.biome == null ? Math.floor((floor - 1) / 10) % 8 : opts.biome, deepest = opts.deepest == null ? 99 : opts.deepest;
    const c = { rng, floor, grow }; let special = null;
    if (!bossy && !opts.style) { special = G.rare(floor, rng(), opts.place); }
    if (opts.special !== undefined) special = opts.special; if (bossy && special && G.SPECIALS[special].late) special = null; let own = G.SPECIALS[special] || {};
    c.packs = bossy ? 3 + (floor > 30 ? 1 : 0) : Math.min(6, 3 + rng.int(0, floor < 3 ? 0 : Math.min(3, 1 + Math.floor(floor / 6))));
    c.sides = floor === 1 ? 1 : rng.int(1, 2 + (grow > 0.5 ? 1 : 0));
    if (special === 'shrines') { c.packs = 3; c.sides = 3; } if (special === 'silent') { c.packs = 3; c.sides = 1; }
    if (special === 'lost') { c.packs = Math.min(c.packs, 4); c.sides = 3; } if (special === 'snares') c.sides = 2; if (special === 'queue') { c.packs = 6; c.sides = 1; }
    if (!bossy) c.want = 1 + c.packs + c.sides; else c.want = c.packs + 1 + c.sides;
    // the very first descents are the plain ones; after that, whatever the biome likes
    const arena = bossy ? opts.arena || pickFrom(rng, G.arenaOdds(biome)) : null;
    let style = bossy ? 'arena' : opts.style || own.style || (special === 'queue' ? rng.pick(['ravine', 'ravine', 'spiral']) : floor === 1 && deepest < 5 ? 'rooms' : pickFrom(rng, G.odds(floor, biome, opts.last)));
    const goal = c.goal = usual(floor, bossy) * (own.walk || 1), slack = own.build ? 1.1 : 1.3; let best = null, score = 1e9;
    for (let round = 0; round < 2 && !best; round++) {
      for (let t = 0; t < (floor === 1 ? 60 : bossy ? 10 : style === 'rooms' ? 30 : own.build ? 40 : 16); t++) {
        let M = bossy ? arenaFloor(c, round ? 'plain' : arena) : (own.build || STYLES[style].build)(c); if (!M) continue;
        if (!bossy && style !== 'rooms') { const line = M.line; M = turn(M, rng); M.line = line; }
        if (!settle(M) || own.lay && !own.lay(M, c)) continue; const off = assign(M, c, bossy); if (off >= 99) continue; const fit = stairsFit(M); if (!fit) continue;
        const k = tour(M) / goal, s = floor === 1 ? off : Math.max(0, (k < 1 ? 1 / k : k) - slack) + (fit < 2 && floor > 1 ? 0.12 : 0);      // near enough is good enough: a floor should not always feel measured
        if (s < score) { best = M; score = s; } if (s <= 0) break;
      }
      if (!best && !bossy) { style = 'rooms'; if (own.build) special = null; own = own.build ? {} : Object.assign({}, own, { lay: null }); }
    }
    if (!best) { best = plainFloor(bossy); style = 'plain'; }
    if (own.biome != null) best.biome = own.biome;
    best.style = style; if (arena) best.arena = arena; best.special = special === 'queue' && !best.line ? null : special;
    furnish(best, rng, floor, opts); return best;
  };

  /* ================================================================ furniture, lights and errands */

  /* cells of room i that lie along its outer wall: [x, y, inward dir, isCorner, left, top]. In a niche (walls on two opposite sides) the
     way out is the inward direction, and it is no corner */
  function edgesOf(M, i) {
    const r = M.rooms[i], W = M.w, out = [], wall = (x, y) => M.cells[y * W + x] === 1 && !M._post[y * W + x], bare = (x, y) => M.cells[y * W + x] === 0;
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      if (M._rid[y * W + x] !== i) continue; const l = wall(x - 1, y), rr = wall(x + 1, y), t = wall(x, y - 1), b = wall(x, y + 1);
      if (!(l || rr || t || b)) continue; const d = t && bare(x, y + 1) ? 1 : b && bare(x, y - 1) ? 3 : l && bare(x + 1, y) ? 0 : rr && bare(x - 1, y) ? 2 : t ? 1 : b ? 3 : l ? 0 : 2;
      out.push([x, y, d, (l || rr) && (t || b) && !(l && rr) && !(t && b), l && !rr ? -1 : rr && !l ? 1 : 0, t && !b ? -1 : b && !t ? 1 : 0]);
    }
    return out;
  }
  /* may this cell be filled without cutting its neighbours off from each other? */
  function harmlessIn(M, x, y) {
    const ring = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(q => { const c = (y + q[1]) * M.w + x + q[0]; return M.cells[c] === 0 && !M._blocked[c]; }); let n = 0;
    for (let k = 0; k < 8; k += 2) { if (!ring[k]) continue; const nx = (k + 2) % 8; if (!(ring[nx] && ring[k + 1])) n++; }
    return n <= 1;
  }
  /* cells that must stay free so that rooms can be entered and left */
  function doorCells(M) {
    const keep = new Uint8Array(M.w * M.h);
    M.rooms.forEach((r, i) => { for (const [x, y, d] of r.doors) { keep[y * M.w + x] = 1; const c = (y - DY[d]) * M.w + x - DX[d]; if (!r.bay && M._rid[c] === i) keep[c] = 1; } });
    return keep;
  }
  /* a plain stretch of thick wall behind cell (x, y), which looks in direction d */
  function thickWall(M, x, y, d) {
    const rock = (a, b) => a < 0 || b < 0 || a >= M.w || b >= M.h || M.cells[b * M.w + a] === 1, bx = x - DX[d], by = y - DY[d];
    return (rock(bx + DY[d], by + DX[d]) && rock(bx - DY[d], by - DX[d]) ? 1 : 0) + (rock(bx - DX[d], by - DY[d]) ? 2 : 0);
  }
  /* the stairs go down into the wall behind them: 0 = the last room has no such wall and the floor is not used, 1 = a thin one, 2 = a good one */
  function stairsFit(M) {
    const i = M.rooms.findIndex(r => r.kind === 'exit' || r.kind === 'boss'), W = M.w, keep = doorCells(M), mid = M.rooms[i].mid; keep[mid[1] * W + mid[0]] = 1; const s = M.rooms.find(r => r.kind === 'start').mid; keep[s[1] * W + s[0]] = 1;
    const l = edgesOf(M, i).filter(([x, y, d]) => !keep[y * W + x] && M.cells[(y + DY[d]) * W + x + DX[d]] === 0 && harmlessIn(M, x, y));
    return !l.length ? 0 : l.some(([x, y, d]) => thickWall(M, x, y, d) === 3) ? 2 : 1;
  }

  function furnish(M, rng, floor, opts) {
    const { w, cells, rooms, props, _blocked: blk, _rid: rid, special } = M, at = (x, y) => y * w + x, plain = M.style === 'rooms';
    const keep = doorCells(M), lit = new Uint8Array(w * M.h); let pid = 1;
    const add = (type, x, y, ang, state, extra) => { const p = Object.assign({ id: pid++, type, x, y, ang, state: state || '' }, extra); if (SOLID[type]) p.solid = true; props.push(p); return p; };
    M.goals = [];
    const solid = (x, y) => cells[at(x, y)] === 1, open = (x, y) => cells[at(x, y)] === 0 && !blk[at(x, y)];
    const harmless = (x, y) => harmlessIn(M, x, y), edges = i => edgesOf(M, i);

    /* the wall spot furthest from the doors, for things the hero walks up to */
    const feature = (i, stairs) => {
      const r = rooms[i]; let best = null, bs = -1;
      for (const e of edges(i)) {
        if (keep[at(e[0], e[1])] || blk[at(e[0], e[1])] || !open(e[0] + DX[e[2]], e[1] + DY[e[2]]) || !harmless(e[0], e[1])) continue;
        let s = 99; for (const d of r.doors) s = Math.min(s, Math.abs(d[0] - e[0]) + Math.abs(d[1] - e[1]));
        s += (e[2] % 2 ? 1 - Math.abs(e[0] - (r.x + (r.w - 1) / 2)) / r.w : 1 - Math.abs(e[1] - (r.y + (r.h - 1) / 2)) / r.h) + rng() * 0.2 - (e[3] ? 6 : 0); if (stairs) { const k = thickWall(M, e[0], e[1], e[2]); s += (k & 1 ? 6 : 0) + (k & 2 ? 4 : 0); }
        if (s > bs || !best) { bs = s; best = e; }
      }
      return best;
    };
    const placeFeature = (i, type, state, back) => {
      const e = feature(i, type === 'stairs'); if (!e) return null; const [x, y, d] = e, p = add(type, x + 0.5 - DX[d] * back, y + 0.5 - DY[d] * back, Math.atan2(DY[d], DX[d]), state);
      blk[at(x, y)] = 1; keep[at(x, y)] = 1; keep[at(x + DX[d], y + DY[d])] = 1; return { prop: p, cell: [x + DX[d], y + DY[d]], from: at(x, y), dir: d };
    };

    const start = rooms.findIndex(r => r.kind === 'start'), exit = rooms.findIndex(r => r.kind === 'exit' || r.kind === 'boss'), sc = rooms[start].mid;
    M.start = { x: sc[0] + 0.5, y: sc[1] + 0.5 }; for (const r of rooms) keep[at(r.mid[0], r.mid[1])] = 1;
    const st = placeFeature(exit, 'stairs', '', 0.1) || { prop: add('stairs', rooms[exit].mid[0] + 0.5, rooms[exit].mid[1] + 0.5, 0), cell: rooms[exit].mid };
    M.exit = { x: st.prop.x, y: st.prop.y }; M._exitCell = st.cell;

    /* errands. A vault keeps its chests in one room; a floor of shrines has one in every side room */
    const isPack = r => r.kind === 'pack' || r.kind === 'exit' || r.kind === 'boss'; let sideN = 0, hid = 0;
    if (special === 'silent') { const p = rooms.map((r, i) => i).filter(i => rooms[i].kind === 'pack'); for (const i of p) { rooms[i].kind = 'side'; rooms[i].idle = true; } }
    let vault = -1; if (special === 'vault') rooms.forEach((r, i) => { if (r.kind === 'side' && (vault < 0 || r.cells > rooms[vault].cells)) vault = i; }); if (vault < 0 && special === 'vault') M.special = null;
    rooms.forEach((r, i) => {
      if (isPack(r)) M.goals.push({ type: 'pack', room: i, cell: r.mid });
      if (r.kind !== 'side') return; let g = null;
      if (i === vault) { let n = rng.int(3, 5); r.kind = 'vault'; for (; n > 0; n--) { const q = placeFeature(i, 'chest', 'closed', 0.2); if (!q) break; q.prop.rich = true; M.goals.push({ type: 'chest', room: i, cell: q.cell, prop: q.prop }); } if (!M.goals.some(q => q.room === i)) { r.kind = 'side'; M.special = null; } return; }
      if (special === 'shrines' && sideN++ < 3) { g = placeFeature(i, 'shrine', 'ready', 0.2); if (g) r.kind = 'shrine'; }
      else if (special === 'lost' && hid < 3) { const q = placeFeature(i, 'cache', 'hidden', 0.25); if (q) { hid++; M.goals.push({ type: 'cache', room: i, cell: q.cell, prop: q.prop }); return; } }
      else if (special === 'snares' && !sideN++) { g = placeFeature(i, 'chest', 'closed', 0.2); if (g) { r.kind = 'chest'; g.prop.rich = true; } }
      else if (!r.idle) {
        if (rng.chance(opts.chestChance == null ? 25 : opts.chestChance)) { r.kind = 'chest'; g = placeFeature(i, 'chest', 'closed', 0.2); }
        else if (rng.chance(floor === 1 ? 35 : 45)) { r.kind = 'shrine'; g = placeFeature(i, 'shrine', 'ready', 0.2); }
      }
      if (g) M.goals.push({ type: r.kind, room: i, cell: g.cell, prop: g.prop });
      else { if (r.kind !== 'side') r.kind = 'side'; if (!r.idle && rng.chance(55)) M.goals.push({ type: 'look', room: i, cell: r.mid }); }
    });
    if (special === 'lost' && !hid || special === 'snares' && !M.goals.some(g => g.prop && g.prop.rich)) M.special = null;
    if (rng.chance(opts.secretChance || 0) && !hid) {
      const spots = rooms.map((r, i) => i).filter(i => rooms[i].kind === 'side' && !rooms[i].idle || rooms[i].kind === 'pack');
      if (spots.length) { const i = rng.pick(spots), g = placeFeature(i, 'cache', 'hidden', 0.25); if (g) M.goals.push({ type: 'cache', room: i, cell: g.cell, prop: g.prop }); }
    }

    /* torches: on straight stretches of wall, two cells clear of any opening or corner. Bays with no wall of their own get one on a pillar */
    const faces = [];
    rooms.forEach((r, i) => {
      const list = [], rag = [], post = [];
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
        if (rid[at(x, y)] !== i) continue;
        for (let d = 0; d < 4; d++) {
          const wx = x - DX[d], wy = y - DY[d]; if (!solid(wx, wy) || st.dir === d && st.from === at(x, y)) continue;      // no lamp over the stairwell
         
          const sx = DY[d] ? 1 : 0, sy = DX[d] ? 1 : 0, f = { x: x + 0.5 - DX[d] * 0.5, y: y + 0.5 - DY[d] * 0.5, nx: DX[d], ny: DY[d], cell: at(x, y), room: i, d };
          if (M._post[at(wx, wy)]) post.push(f); else if (solid(wx + sx, wy + sy) && solid(wx - sx, wy - sy)) { if (!solid(x + sx, y + sy) && !solid(x - sx, y - sy) && rid[at(x + sx, y + sy)] === i && rid[at(x - sx, y - sy)] === i) list.push(f); else rag.push(f); }
        }
      }
      let l = rng.shuffle(list).sort((a, b) => blk[a.cell] - blk[b.cell]); if (l.length < 2) l = l.concat(rng.shuffle(rag)); if (!l.length) l = rng.shuffle(post).filter(f => !blk[f.cell]).slice(0, 1);
      // a wide room between columns is lit from its columns, one to a side, as near the middle of the side as they go
      if (r.lamps) { const off = f => (f.d % 2 ? Math.abs(f.x - r.x - r.w / 2) : Math.abs(f.y - r.y - r.h / 2)), good = rng.shuffle(post).filter(f => !blk[f.cell] && !solid(f.cell % w + (f.d % 2), (f.cell / w | 0) + (f.d % 2 ? 0 : 1)) && !solid(f.cell % w - (f.d % 2), (f.cell / w | 0) - (f.d % 2 ? 0 : 1)) && (r.x + r.w / 2 - f.x) * f.nx + (r.y + r.h / 2 - f.y) * f.ny > 1).sort((a, b) => off(a) - off(b)), d0 = rng.int(0, 1); for (let k = 0; k < r.lamps; k++) { const f = good.find(q => q.d === (r.lamps > 2 ? k : d0 + k * 2)); if (f) faces.push([0, f]); } if (faces.some(q => q[1].room === i)) return; }
      if (l[0]) faces.push([0, l[0]]); const opp = l.find(f => l[0] && f.d === (l[0].d + 2) % 4) || l.find(f => l[0] && f.d !== l[0].d); if (opp) faces.push([r.cells >= 16 ? 1 : 2, opp]);
      if (r.kind === 'boss') for (const f of l) if (f !== l[0] && f !== opp && f.d !== l[0].d && f.d !== (opp || l[0]).d) { faces.push([0, f]); break; }
    });
    const halls = [], lamps = [];
    for (let y = 1; y < M.h - 1; y++) for (let x = 1; x < w - 1; x++) {
      if (solid(x, y) || rid[at(x, y)] >= 0) continue;
      const hor = [-1, 0, 1].every(k => !solid(x + k, y) && rid[at(x + k, y)] < 0 && solid(x + k, y - 1) && solid(x + k, y + 1)), ver = [-1, 0, 1].every(k => !solid(x, y + k) && rid[at(x, y + k)] < 0 && solid(x - 1, y + k) && solid(x + 1, y + k));
      if (hor || ver) halls.push([x, y, hor ? (rng() < 0.5 ? 1 : 3) : (rng() < 0.5 ? 0 : 2)]);
      else if ((M.wide || M.style === 'cells') && rid[at(x, y)] < 0) for (const d of [1, 3, 0, 2]) { const sx = DY[d] ? 1 : 0, sy = DX[d] ? 1 : 0; if (solid(x - DX[d], y - DY[d]) && solid(x - DX[d] + sx, y - DY[d] + sy) && solid(x - DX[d] - sx, y - DY[d] - sy) && !solid(x + sx, y + sy) && !solid(x - sx, y - sy)) { halls.push([x, y, d, 1]); break; } }
    }
    for (const [x, y, d] of rng.shuffle(halls)) { if (lamps.length >= 4) break; if (lamps.some(l => Math.abs(l.cx - x) + Math.abs(l.cy - y) < 5)) continue; lamps.push({ x: x + 0.5 - DX[d] * 0.5, y: y + 0.5 - DY[d] * 0.5, nx: DX[d], ny: DY[d], cell: at(x, y), cx: x, cy: y }); }
    const target = MD.clamp(rooms.length + 3, 6, 12), order = faces.filter(f => f[0] === 0).map(f => f[1]).concat(lamps.slice(0, 2), faces.filter(f => f[0] === 1).map(f => f[1]), lamps.slice(2), faces.filter(f => f[0] === 2).map(f => f[1]));
    if (order.length < 6) for (let c = w; c < cells.length - w && order.length < 6; c++) if (!cells[c]) for (let d = 0; d < 4; d++) if (cells[c - DX[d] - DY[d] * w] && !order.some(f => Math.abs(f.cell % w - c % w) + Math.abs((f.cell / w | 0) - (c / w | 0)) < 3)) { order.push({ x: c % w + 0.5 - DX[d] * 0.5, y: (c / w | 0) + 0.5 - DY[d] * 0.5, nx: DX[d], ny: DY[d], cell: c }); break; }
    for (const f of order.slice(0, target)) { M.torches.push({ x: f.x, y: f.y, nx: f.nx, ny: f.ny }); lit[f.cell] = 1; }

    /* traps: on corridor floors, never next to a room. Floors without corridors hide them where one bay meets the next */
    M._traps = []; const nTraps = floor < 2 || special === 'shrines' ? 0 : special === 'snares' ? rng.int(6, 8) : rng.int(0, Math.min(3, 1 + Math.floor(floor / 8)));
    const lanes = halls.filter(h => !h[3]).map(h => [h[0], h[1]]); if (lanes.length < 4 || special === 'snares') rooms.forEach(r => { for (const [x, y, d] of r.doors) if (Math.abs(x - r.mid[0]) + Math.abs(y - r.mid[1]) > 1 && !solid(x + DX[d], y + DY[d])) lanes.push([x, y]); });
    for (const [x, y] of rng.shuffle(lanes)) { if (M._traps.length >= nTraps) break; if (blk[at(x, y)] || Math.abs(x - sc[0]) + Math.abs(y - sc[1]) < 3 || M._traps.some(t => Math.abs(t.x - x - 0.5) + Math.abs(t.y - y - 0.5) < (special === 'snares' ? 3 : 5))) continue; M._traps.push(add('trapspikes', x + 0.5, y + 0.5, 0, 'armed')); }

    /* furniture: corners first, then along the walls, all from the biome's set. Nothing is put where it would close a way */
    const own = G.SPECIALS[special] || {}, home = own.set || own.biome != null && biomeOf(own.biome).propset || opts.propset; if (own.furnish) own.furnish(M, { rng, add, open: (x, y) => open(x, y) && !keep[at(x, y)] && !lit[at(x, y)] && harmless(x, y) });
    const set = (home && home.length ? home : ['bones', 'coffin', 'tombstone', 'candles']).filter(p => !MARKERS[p]);
    if (set.length) rooms.forEach((r, i) => {
      const spots = rng.shuffle(edges(i)).filter(e => !keep[at(e[0], e[1])] && !blk[at(e[0], e[1])] && !lit[at(e[0], e[1])]); spots.sort((a, b) => (b[3] ? 1 : 0) - (a[3] ? 1 : 0));
      let n = Math.min(spots.length, Math.round(r.cells * rng.range(0.14, 0.26)) + (r.kind === 'start' ? 0 : 1)); const main = rng.pick(set);
      for (const [x, y, d, c, l, t] of spots) {
        if (n <= 0) break; if (!c && rng() < 0.35 || !harmless(x, y)) continue;
        const type = rng() < 0.45 ? main : rng.pick(set), off = SOLID[type] ? 0.16 : 0.24; let ox = -DX[d] * off, oy = -DY[d] * off; if (c) { ox = l * off; oy = t * off; }
        add(type, x + 0.5 + ox, y + 0.5 + oy, c ? Math.atan2(-oy, -ox) : Math.atan2(DY[d], DX[d])); blk[at(x, y)] = 1; n--;
      }
    });

    /* nothing above may cut the hero off: if it did, clear the furniture out of the way */
    const need = M.goals.map(g => g.cell).concat([M._exitCell]), reach = () => { const d = flood(M, sc[0], sc[1]); return need.filter(q => d[at(q[0], q[1])] < 0); };
    let bad = reach();
    if (bad.length) {
      const fixed = new Set(M.goals.filter(g => g.prop).map(g => g.prop).concat([st.prop]));
      M.props = props.filter(p => { if (fixed.has(p) || p.type === 'trapspikes') return true; blk[at(Math.floor(p.x), Math.floor(p.y))] = 0; return false; }); bad = reach(); M.goals = M.goals.filter(g => !bad.includes(g.cell)); M.cleared = true;
    }
    M.seen = new Uint8Array(w * M.h);
  }
  /* Something to look at in the rooms he walks into for nothing: a goal of type 'look' becomes one of type 'sight' with a prop on its cell. js/things.js calls it when the
     floor is finished, laws and meetings included, so that they find the rooms as empty as ever. Its dice come from the drawing itself: the map's own are left alone, and a
     map always shows the same. One room in three stays empty. It blocks nothing. name(j, x, y) says what the j-th one on this floor is: fields for the prop. Returns the props */
  G.sights = function (M, name, empty) {
    const w = M.w, out = []; let h = Math.imul(w * 31 + M.h, 0x9E3779B1) ^ M.rooms.length, id = 0; const cellOf = p => Math.floor(p.y) * w + Math.floor(p.x), full = new Set(M.props.map(cellOf));
    for (const r of M.rooms) h = Math.imul(h ^ r.x * 131 + r.y * 17 + r.w * 5 + r.h, 0x85EBCA6B) ^ h >>> 13; for (const p of M.props) id = Math.max(id, p.id || 0);
    for (const g of M.goals) {
      if (g.type !== 'look') continue; const c = g.cell[1] * w + g.cell[0], rng = MD.rng(Math.imul(h ^ c, 0xC2B2AE35) >>> 0 || 1); if (rng() < (empty == null ? 1 / 3 : empty) || full.has(c) || M._blocked[c] || M.cells[c]) continue;
      const p = Object.assign({ id: ++id, type: 'sight', x: g.cell[0] + 0.5, y: g.cell[1] + 0.5, ang: 0, state: '' }, name && name(out.length, g.cell[0], g.cell[1])); g.type = 'sight'; g.prop = p; M.props.push(p); full.add(c); out.push(p);
    }
    return out;
  };
  Object.assign(G, { edgesOf, flood, doorsOf, tour, sheet, addRoom, tunnel, clearOf, apart });
})(typeof window !== 'undefined' ? window : globalThis);
