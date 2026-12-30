/* Marrowdeep, the look of biomes 20 (The Sunken Observatory) and 21 (The Glasshouse): walls, furniture, and whoever is met there.
   Three parts, each of which wraps the module it adds to and passes on every id that is not its own. The enemies are in areas-c-sprites.js. */
(function (root) {
  'use strict';
  const MD = root.MD, T0 = MD.Textures, kit = T0 && T0.kit; if (!T0) return;
  const oldGet = T0.get, oldLook = T0.look, valid = c => /^#[0-9a-f]{6}$/i.test(c || ''), cache = {}, mine = i => i === 20 || i === 21; let PAINT = null;
  const bandOf = i => { const b = MD.DATA.biomes[i]; return b && b.band != null ? b.band : i % 8; };
  T0.get = i => { i |= 0; if (!mine(i)) return oldGet(i); const P = PAINT && PAINT[i]; return cache[i] || (cache[i] = P ? kit.build(i, P, P.p) : oldGet(bandOf(i))); };
  T0.look = i => { i |= 0; if (!mine(i)) return oldLook(i); const d = MD.DATA.biomes[i], b = oldLook(bandOf(i)); return d ? { fog: valid(d.fog) ? d.fog : b.fog, torch: valid(d.torch) ? d.torch : b.torch, ambient: typeof d.ambient === 'number' ? d.ambient : b.ambient } : b; };
  T0.look.count = Math.max(22, oldLook.count || 0); if (!kit) return;
  const { mix, noise, fbm, hash, clamp, daub, poly, turned, within, ell, box, seg, uni, sub, inter, wrapX, wrapXY, arch, wander, earth } = kit, N = 64, PI = Math.PI, BONE = '#e0d2ae';
  const dot = (t, x, y, c, l, e) => { const i = ((Math.round(y) % N) + N) % N * N + ((Math.round(x) % N) + N) % N; t.M[i] = t.mat(c); t.L[i] = l; t.E[i] = e; };
  /* a star with rays: r pixels long up and across, half of that aslant when it is a large one */
  const star = (t, x, y, r, c, e) => { dot(t, x, y, '#ffffff', 0.4, e); for (let k = 1; k <= r; k++) for (const [a, b] of [[k, 0], [-k, 0], [0, k], [0, -k]]) dot(t, x + a, y + b, c, 0.3 - k * 0.07, e * (1 - k / (r + 1.4))); if (r > 2) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) dot(t, x + a, y + b, c, 0.14, e * 0.55); };
  /* a constellation: points [x, y, size], joined in pairs. ox, oy move it, k scales it */
  function figure(t, pts, joins, c, e, ox, oy, k) {
    k = k || 1; const P = pts.map(q => [q[0] * k + (ox || 0), q[1] * k + (oy || 0), q[2]]); const m = t.mat(c);
    for (const [a, b] of joins) { const u = P[a], v = P[b], n = Math.ceil(Math.hypot(v[0] - u[0], v[1] - u[1])); for (let i = 0; i <= n; i++) { if (i % 4 === 3) continue; const x = Math.round(u[0] + (v[0] - u[0]) * i / n), y = Math.round(u[1] + (v[1] - u[1]) * i / n), j = ((y % N) + N) % N * N + ((x % N) + N) % N; t.M[j] = m; t.L[j] = 0; t.E[j] = e * 0.45; } }
    for (const q of P) star(t, q[0], q[1], q[2], c, e);
  }
  const SPADE = [[[0, -17, 1], [-5, -20, 1], [5, -20, 1], [0, 0, 2], [-9, 3, 2], [9, 3, 1], [-8, 13, 1], [8, 13, 2], [0, 21, 3]], [[1, 2], [0, 3], [4, 3], [3, 5], [4, 6], [5, 7], [6, 8], [7, 8]]];


  /* ---------- leaves: a pointed one with a rib, a frond of many, and a flower to go with them ---------- */
  function leaf(t, x, y, a, len, w, c, o) {
    o = o || {}; const cs = Math.cos(a), sn = Math.sin(a), W = o.wrap || wrapX, uv = (X, Y) => { let dx = X - x; if (W === wrapX || W === wrapXY) dx -= Math.round(dx / N) * N; let dy = Y - y; if (W === wrapXY) dy -= Math.round(dy / N) * N; return [dx * cs + dy * sn, -dx * sn + dy * cs]; };
    const rim = len + w + Math.abs(o.bend || 0) + 4, far = rim * rim, f = (X, Y) => { const DX = X - x, DY = Y - y; if (DX * DX + DY * DY > far) return 9; const u = DX * cs + DY * sn, v = -DX * sn + DY * cs, k = u / len; if (k < 0 || k > 1) return Math.max(-u, u - len, 0.1) + Math.abs(v); return (Math.abs(v - Math.sin(k * 2.4) * (o.bend || 0)) - w * Math.sin(Math.pow(k, 0.62) * PI) - (o.saw ? Math.abs((u % 4) - 2) * 0.35 : 0)) * 0.9; };
    t.stamp(W(within(f, x - rim, y - rim, x + rim, y + rim)), { c, h: o.h || 0.55, up: 0.14, bev: 2, s: o.s == null ? 0.45 : o.s, l: o.l || 0, e: o.e, noShadow: o.flat, tex: (X, Y) => { const [u, v] = uv(X + 0.5, Y + 0.5), b = v - Math.sin(u / len * 2.4) * (o.bend || 0); return Math.abs(b) < 0.6 ? 0.2 : (b < 0 ? 0.08 : -0.08) + (o.veins !== 0 && Math.abs(((u - Math.abs(b) * 0.9) % 4 + 4) % 4) < 0.9 ? -0.1 : 0); } });
  }
  function frond(t, x, y, a, len, n, c, o) {
    o = o || {}; const b = o.curl || 0; for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, q = a + b * k, u = k * len, px = x + Math.cos(a + b * k * 0.5) * u, py = y + Math.sin(a + b * k * 0.5) * u, l = (o.w || 9) * Math.sin(Math.pow(k * 0.92 + 0.06, 0.7) * PI) + 2; for (const s of [-1, 1]) leaf(t, px, py, q + s * (1.15 - k * 0.5), l, o.lw || 1.3, c, Object.assign({ veins: 0, flat: i % 2 }, o, { l: (o.l || 0) + (s < 0 ? 0.05 : -0.05) })); }
    const parts = []; for (let i = 0; i < 6; i++) { const p = k => [x + Math.cos(a + b * k * 0.5) * k * len, y + Math.sin(a + b * k * 0.5) * k * len], u = p(i / 6), v = p((i + 1) / 6); parts.push(seg(u[0], u[1], v[0], v[1], 0.8)); } t.stamp((o.wrap || wrapX)(uni(...parts)), { c: mix(c, '#f0f0b0', 0.4), h: 0.7, up: 0.08, bev: 1, noShadow: true, e: o.e });
  }
  /* broad leaf with slits, the sort that gets given to dentists */
  function monstera(t, x, y, a, r, c, o) {
    o = o || {}; const cs = Math.cos(a), sn = Math.sin(a), uv = (X, Y) => { let dx = X - x; dx -= Math.round(dx / N) * N; const dy = Y - y; return [dx * cs + dy * sn, -dx * sn + dy * cs]; };
    const f = (X, Y) => { const [u, v] = uv(X, Y), k = (u + r * 0.55) / (r * 1.8); if (k < 0 || k > 1) return 9; const w = r * (k < 0.3 ? 0.55 + k * 1.5 : 1 - Math.pow((k - 0.3) / 0.7, 1.7)); const d = Math.abs(v) - w; const slit = Math.abs(v) > w * 0.38 && Math.abs((((u - Math.abs(v) * 0.5) % 5) + 5) % 5 - 2.5) < 0.62; return slit ? Math.max(d, 0.4) : d < 0 ? d * 0.8 : d; }, R = r * 1.7 + 3; t.stamp(x > R && x + R < N ? within(f, x - R, y - R, x + R, y + R) : f, { c, h: 0.6, up: 0.18, bev: 2.4, s: 0.6, l: o.l || 0, e: o.e, tex: (X, Y) => { const [, v] = uv(X + 0.5, Y + 0.5); return Math.abs(v) < 0.7 ? 0.2 : v < 0 ? 0.07 : -0.07; } });
  }
  function bloom(t, x, y, r, c, o) {
    o = o || {}; const n = o.n || 5, a0 = o.a || 0; for (let i = 0; i < n; i++) { const a = a0 + i / n * 2 * PI, px = x + Math.cos(a) * r * 0.52, py = y + Math.sin(a) * r * 0.52, petal = turned(px, py, a, ell(0, 0, r * 0.62, r * 0.42)); t.stamp(wrapX(petal), { c, h: 0.86, up: 0.16, bev: 2, s: 0.3, e: o.e == null ? 0.16 : o.e, l: 0.03 + (i % 2) * 0.05, noShadow: i > 0, tex: (X, Y) => { let dx = X + 0.5 - x; dx -= Math.round(dx / N) * N; const d = Math.hypot(dx, Y + 0.5 - y) / r; return d < 0.4 ? -0.22 : d > 0.85 ? 0.12 : 0; } }); }
    t.stamp(wrapX(ell(x, y, r * 0.24, r * 0.24)), { c: o.eye || '#ffe25a', h: 1, up: 0.1, bev: 1.4, e: 0.3, l: 0.1, noShadow: true });
  }

  PAINT = {
    /* 20 The Sunken Observatory: a painted night over violet panelling, a chart of the only constellation anybody down here needs,
       and the slit in the dome, which looks out on rock. Somebody has been out there with chalk */
    20: {
      p: { wall: '#4a359c', floor: '#7a70b4', ceil: '#251a5c', trim: '#b4b8d2', deep: '#30247a', neb: '#6a3fae', silver: '#b8bed8' },
      night(t, p, o) {
        o = o || {}; const s = t.seed, a = t.mat(p.wall), d = t.mat(p.deep), v = t.mat(p.neb); t.each((x, y, i) => { const n = fbm(x, y, 3, s, 4), q = fbm(x, y, 2, s + 40, 4) + (o.band ? 0.34 - Math.abs(y - 20 - Math.sin(x / N * 2 * PI) * 7) * 0.05 : 0), g = noise(x, y, 32, s + 9); t.M[i] = q > 0.2 ? v : n < -0.12 ? d : a; t.H[i] = 0.46 + n * 0.05; t.L[i] = n * 0.1 + g * 0.05 - 0.02 + (q > 0.2 ? clamp((q - 0.2) * 0.5, 0, 0.1) - 0.03 : 0); t.S[i] = 0.25; });
        for (let k = 0; k < (o.n || 26); k++) { const x = hash(k, 1, s) * 64, y = 5 + hash(k, 2, s) * 36, g = hash(k, 3, s); dot(t, x, y, g > 0.6 ? '#f0ecff' : '#a8a0e8', g * 0.3, 0.3 + g * 0.4); }
      },
      dado(t, p) {
        const s = t.seed, m = t.mat('#5a4a9c'), d = t.mat('#3a2c78'); t.each((x, y, i) => { if (y < 45) return; const u = x % 16, e = Math.min(u, 15.9 - u, y - 46, 63 - y), n = noise(x, y, 8, s + 4, 28); t.M[i] = e < 1 ? d : m; t.S[i] = 0.55; t.H[i] = e < 1 ? 0.24 : e < 3 ? 0.6 : 0.46; t.L[i] = n * 0.1 + (e < 1 ? -0.26 : e < 3 ? 0.08 : u > 11 || y > 59 ? 0.02 : -0.06); });
        t.stamp((x, y) => Math.abs(y - 45) - 1.8, { c: p.silver, h: 0.8, up: 0.2, bev: 1.8, s: 1 }); for (const x of [8, 24, 40, 56]) t.stamp((X, Y) => (Math.abs(X - x) + Math.abs(Y - 54.5) - 2.8) * 0.7, { c: p.silver, h: 0.6, up: 0.2, bev: 1.4, s: 1, l: -0.04 });
      },
      wall0(t, p) { this.night(t, p, { band: 1 }); this.dado(t, p); const L = '#c8ccf2'; figure(t, [[4, 14, 2], [13, 9, 1], [22, 13, 1], [27, 24, 2], [18, 27, 1], [38, 27, 1], [47, 21, 1], [54, 30, 3]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 2], [3, 5], [5, 6], [6, 7]], L, 0.8, 2, 2); figure(t, [[42, 8, 1], [52, 6, 1], [60, 12, 2]], [[0, 1], [1, 2]], L, 0.6); },
      wall1(t, p) {                                       // the Great Spade, rising. Everybody down here is born under it
        this.night(t, p, { n: 14 }); this.dado(t, p); const c = ell(32, 25, 22, 22), S = { c: p.silver, h: 0.72, up: 0.3, bev: 2.2, s: 1 };
        t.stamp((x, y) => Math.abs(c(x, y)) - 2.6, Object.assign({ tex: (x, y) => { const a = Math.atan2(y - 24.5, x - 31.5) / PI * 24; return Math.abs(a - Math.round(a)) < 0.16 ? -0.4 : 0; } }, S));
        daub(t, (x, y) => c(x, y) + 2.6, '#1c1250', -0.05, { h: 0.2, s: 0.8, e: (x, y) => 0.12 + clamp(fbm(x, y, 4, 7, 3) * 0.5, 0, 0.2), tex: (x, y) => fbm(x, y, 4, 7, 3) * 0.24 }); daub(t, inter(x => 0, (x, y) => Math.abs(Math.hypot(x - 32, y - 25) - 13) - 0.5), '#5a4ab0', 0, { e: 0.2, h: 0.2 });
        for (let k = 0; k < 16; k++) { const a = hash(k, 5, 3) * 6.3, r = Math.sqrt(hash(k, 6, 3)) * 17; dot(t, 32 + Math.cos(a) * r, 25 + Math.sin(a) * r, '#b8b0f0', 0.1, 0.5); } // what the points are supposed to look like, filled in by an enthusiast
        const wash = (f, l) => daub(t, f, '#4636a4', l, { e: (x, y) => 0.2 + clamp((44 - y) * 0.006, 0, 0.12), h: 0.2, tex: (x, y, d) => (x < 32 ? 0.12 : -0.1) + fbm(x, y, 7, 11, 3) * 0.34 + (d > -1.3 ? 0.16 : 0) }); wash(seg(32, 9, 32, 25, 1.9), 0); wash(seg(27, 7, 37, 7, 1.7), 0.04); wash(poly([[32, 24], [27, 24.6], [23.6, 26.6], [24.6, 34.2], [27.6, 38.6], [32, 42.4], [36.4, 38.6], [39.4, 34.2], [40.4, 26.6], [37, 24.6]]), 0); figure(t, SPADE[0], SPADE[1], '#e8ecff', 1, 32, 24, 0.86);
        for (const [x, y] of [[32, 1.6], [32, 48.4], [8.6, 25], [55.4, 25]]) t.stamp(ell(x, y, 3, 3), { c: p.silver, h: 1, up: 0.2, bev: 2.4, s: 1 });
      },
      wall2(t, p) {                                       // the shutter is open. The view is of rock, and of somebody who would not be told
        this.night(t, p, { n: 14 }); const a = arch(32, 58, 18, 55), R = '#6e5a5c'; t.stamp((x, y) => a(x, y) - 3.6, { c: p.silver, h: 0.75, up: 0.25, bev: 2.4, s: 1, tex: (x, y) => ((y | 0) % 7 === 0 && y > 20 ? -0.3 : 0) });
        const w = t.cells(6, 6, 31, 0.9), m = [R, '#584a56', '#847068'].map(c => t.mat(c)), g = t.mat('#2a2030'); t.each((x, y, i) => { if (a(x + 0.5, y + 0.5) > 0) return; const d = w.d[i] + noise(x, y, 14, 3) * 0.4, h = hash(w.id[i], 2, 5), n = fbm(x, y, 8, 3, 3); t.S[i] = 0.1; t.E[i] = 0; if (d < 0.7) { t.M[i] = g; t.H[i] = 0.05; t.L[i] = -0.2; } else { t.M[i] = m[Math.floor(h * 2.99)]; t.H[i] = 0.16 + Math.sqrt(Math.min(1, d / 3)) * 0.24; t.L[i] = (h - 0.5) * 0.2 + n * 0.16 - 0.04; } });
        const ch = '#fff4c8', K = (f, l) => daub(t, inter(f, a), ch, 0.12, { e: 0.5, tex: (x, y) => (hash(x, y, 7) > 0.84 ? -0.3 : 0) + (l || 0) });
        const five = (x, y, r, a0) => { const P = [0, 2, 4, 1, 3, 0].map(k => [x + Math.cos(a0 + k * PI * 0.4) * r, y + Math.sin(a0 + k * PI * 0.4) * r]); return uni(...P.slice(1).map((q, k) => seg(P[k][0], P[k][1], q[0], q[1], 0.62))); };
        K(five(24, 22, 7.6, -1.6)); K(five(42, 31, 5.4, -1.35)); K(five(21, 40, 3.6, -1.8)); K(sub(ell(39, 14, 6, 6), ell(41.8, 12.4, 5.2, 5.2)));
        // himself, pointing
        const man = uni((x, y) => Math.abs(Math.hypot(x - 32, y - 39.5) - 2.7) - 0.7, seg(32, 42.4, 32, 49.5, 0.8), seg(32, 49.5, 28.4, 56, 0.8), seg(32, 49.5, 35.6, 56, 0.8), seg(32, 45, 27, 48.6, 0.75), seg(32, 45, 38, 40.4, 0.75)); daub(t, inter((x, y) => man(x, y) - 0.9, a), '#30242e', -0.12, {}); K(man, 0.06);
        t.stamp(box(32, 59.6, 23, 3.2, 1), { c: p.silver, h: 0.95, up: 0.2, bev: 2, s: 1 }); for (const x of [10.6, 53.4]) t.stamp(ell(x, 30, 2.6, 2.6), { c: p.silver, h: 1, up: 0.2, bev: 2, s: 1 });
        // the stub of chalk
        t.stamp(seg(43, 55.4, 47, 55, 1.2), { c: '#fff4e0', h: 1, up: 0.2, bev: 1, l: 0.08 });
      },
      floor0(t, p, calm) {                                // polished tile with the orbits let into it in silver
        const s = t.seed, a = t.mat(p.floor), b = t.mat('#463a86'), g = t.mat('#2a2058'), sv = t.mat(p.silver); t.each((x, y, i) => { const u = x % 32, w = y % 32, k = ((x >> 5) + (y >> 5)) & 1, e = Math.min(u, 31.9 - u, w, 31.9 - w), n = fbm(x, y, 5, s + k * 7, 4), v = Math.abs(fbm(x, y, 3, s + 30 + k * 9, 4)); t.M[i] = e < 0.9 ? g : k ? b : a; t.H[i] = e < 0.9 ? 0.34 : 0.5; t.L[i] = e < 0.9 ? -0.2 : n * 0.1 - 0.05 + (v < 0.03 ? 0.14 : 0); t.S[i] = 0.95;
          let r = 1e9; for (const [cx, cy, R] of [...(calm ? [] : [[32, 32, 20], [32, 32, 12]]), [0, 0, 12], [64, 0, 12], [0, 64, 12], [64, 64, 12]]) r = Math.min(r, Math.abs(Math.hypot(x + 0.5 - cx, y + 0.5 - cy) - R)); if (r < 0.62) { t.M[i] = sv; t.L[i] = -0.02; t.H[i] = 0.54; } });
        for (const [x, y, r] of calm ? [] : [[32, 12, 2.6], [46, 46, 2], [20, 32, 1.6]]) t.stamp(ell(x, y, r, r), { c: p.silver, h: 0.52, up: 0.08, bev: 1.6, s: 1, noShadow: true }); for (const [x, y, c] of [[32, 32, 4.4], [0, 0, 3], [64, 0, 3], [0, 64, 3], [64, 64, 3]]) t.stamp((X, Y) => (Math.abs(X - x) + Math.abs(Y - y) - c) * 0.7, { c: '#efe6b8', h: 0.52, up: 0.06, bev: 1.4, s: 1, noShadow: true, e: 0.12 });
      },
      floor1(t, p) {                                      // a sun, with an expression
        this.floor0(t, p); const c = ell(32, 32, 26, 26); t.stamp(c, { c: '#32267a', h: 0.5, up: 0.04, bev: 1.4, s: 1, l: -0.06, tex: (x, y) => fbm(x, y, 5, 3) * 0.12 }); daub(t, (x, y) => Math.abs(c(x, y) + 2) - 0.9, p.silver, 0.02, { s: 1 });
        t.stamp((x, y) => { const a = Math.atan2(y - 32, x - 32), r = Math.hypot(x - 32, y - 32), k = Math.abs(((a / PI * 8) % 2 + 2) % 2 - 1); return (r - 11 - k * 9) * 0.55; }, { c: '#e6cf86', h: 0.52, up: 0.08, bev: 2, s: 0.9, noShadow: true, tex: (x, y) => noise(x, y, 32, 4) * 0.1 }); t.stamp(ell(32, 32, 10, 10), { c: '#f4e2a4', h: 0.56, up: 0.08, bev: 2.4, s: 0.9 });
        daub(t, uni(seg(26, 30, 30, 30, 0.8), seg(34, 30, 38, 30, 0.8), seg(28.6, 37, 35.4, 36, 0.8), seg(32, 31, 31.4, 34, 0.6)), '#5a3a5c', -0.24);
      },
      ceil(t, p) {
        const s = t.seed, m = t.mat(p.ceil), v = t.mat('#3c2788'), k = t.mat('#7a3c9c'), h = t.mat('#a85ab0'); t.each((x, y, i) => { const n = fbm(x, y, 2, s, 4), b = 0.42 - Math.abs(((y - x * 1 - Math.sin(x / N * 2 * PI) * 5 + 128) % N) - 32) * 0.04 + fbm(x, y, 4, s + 40, 4) * 0.6; t.M[i] = b > 0.46 ? h : b > 0.22 ? k : n > 0.02 ? v : m; t.H[i] = 0.4; t.L[i] = n * 0.12 + (b > 0.22 ? -0.02 + (b - 0.22) * 0.16 : -0.08); t.E[i] = b > 0.46 ? 0.42 : b > 0.22 ? 0.3 : 0.2; t.S[i] = 0; });
        for (let q = 0; q < 70; q++) { const g = hash(q, 3, s); dot(t, hash(q, 1, s) * 64, hash(q, 2, s) * 64, g > 0.7 ? '#c8d4ff' : g < 0.15 ? '#ffd8a8' : '#ffffff', g * 0.3, 0.45 + g * 0.5); }
        figure(t, [[6, 10, 2], [17, 6, 1], [28, 12, 3], [24, 24, 1], [38, 20, 1]], [[0, 1], [1, 2], [2, 3], [2, 4]], '#dce4ff', 1); figure(t, [[44, 40, 1], [52, 48, 3], [60, 42, 1], [50, 60, 2]], [[0, 1], [1, 2], [1, 3]], '#ffe8d8', 1); figure(t, [[10, 44, 1], [20, 52, 2], [31, 47, 1]], [[0, 1], [1, 2]], '#dce4ff', 1);
      },
      wall3(t, p) {                                       // the Box, setting. It is the other one everybody down here is born under
        this.night(t, p, { band: 1 }); this.dado(t, p); const L = '#c8ccf2'; figure(t, [[27, 10, 1], [36, 10, 1], [41, 17, 2], [36, 37, 1], [27, 37, 1], [22, 17, 1]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]], '#a8ace0', 0.55); figure(t, [[42, 8, 1], [52, 6, 1], [60, 12, 2]], [[0, 1], [1, 2]], L, 0.6);
      },
      floor2(t, p) { this.floor0(t, p, 1); for (const [x, y] of [[17, 22], [22, 17], [27, 20], [46, 41], [41, 46]]) daub(t, ell(x + 0.5, y + 0.5, 0.9, 0.9), p.silver, 0, { s: 1, h: 0.53 }); },      // between orbits there is nothing. It is polished all the same
      band(t, p) {                                        // a scale in degrees, all the way round the room, and the moon going through her month above it
        const { courses, lay, wash, steps, stone } = kit.mason, I = '#403486', v = '#969ac0'; courses(t, 0, [[2, v, 'round', 0, 1], [1, '#1c1448', 'gap'], [10, I, 'flat', 0, 0.8], [1, '#1c1448', 'gap'], [2, '#5c50a0', 'round', 0, 0.8]], stone(t)); for (let x = 0; x < 64; x += 4) wash(t, 0, box(x + 0.5, x % 16 === 0 ? 7 : x % 8 === 0 ? 6 : 5, 0.5, x % 16 === 0 ? 4 : x % 8 === 0 ? 3 : 2), v, 0.04, { s: 1 }); for (const x of [8.5, 40.5]) lay(t, 0, (X, Y) => Math.abs(X - x) + Math.abs(Y - 10.5) * 0.8 - 1.8, { c: '#c0b078', h: 0.7, up: 0.1, bev: 1, s: 1, noShadow: true });
        courses(t, 16, [[2, v, 'round', -0.04, 1], [12, '#251a5c', 'cove', 0.02, 0.6], [2, '#5c50a0', 'round', 0, 0.8]]); for (let k = 0; k < 8; k++) { const x = 4 + k * 8, d = ell(x, 24, 2.9, 4.9), o = (k - 4) * 1.7; wash(t, 1, d, '#463a80', -0.08); if (k) { const b = ell(x + o, 24, 2.9, 4.9); wash(t, 1, k === 4 ? d : sub(d, ell(x - (k < 4 ? k * 1.5 : -(8 - k) * 1.5), 24, 3.1, 5.2)), '#aeb2cc', 0.04, { e: 0.16 }); } }
        steps(t, '#4c428c', '#6c6ca4', stone(t), [0, 32]);
      },
      column(t, p) {                                      // a telescope. It was the right length for a pillar and has a view of the ceiling
        const s = t.seed; kit.mason.shaft(t, (x, y, u) => { const b = (y + 10) & 31, r = [-0.3, 0.06, 0.2, 0.12, 0.04, 0.04, -0.1, -0.24][u]; if (b < 3 || b === 9) return ['#8f93ba', r * 0.6 + [0.16, 0.04, -0.1, 0.04][b & 3], 0.9, 1]; if (b === 3 || b === 8 || b === 10) return ['#1c1448', -0.3, 0.3]; if (b < 8) return ['#767aa4', (x & 1 ? 0.14 : -0.2) + r * 0.3, 0.8, 1]; return ['#4a3c88', r * 0.7 + fbm(x, y, 9, s, 3) * 0.12 + (u === 4 && y & 1 ? 0.3 : 0), 0.62, 0.3]; });
      }
    },

    /* 21 The Glasshouse: white iron, a great deal of leaf with the light behind it, red tile, and one pane that let the hill in */
    21: {
      p: { wall: '#4fa038', floor: '#c4663c', ceil: '#9ad0ac', trim: '#dfe6d8', iron: '#a6b09e', lime: '#9ad24a', mid: '#4fa03a', deep: '#2a7038', brick: '#b85c3a' },
      /* what is on the other side of the glass, back to front: glare, then shade, then the ones that want a look at you */
      jungle(t, p, k) {
        const s = t.seed + k * 7, a = t.mat('#a2c86a'), b = t.mat('#6cb04a'), c = t.mat('#3c8c40'); t.each((x, y, i) => { const n = fbm(x, y, 5, s, 4), g = n - (y - 24) * 0.012; t.M[i] = g > 0.16 ? a : g > -0.12 ? b : c; t.H[i] = 0.2; t.L[i] = n * 0.12; t.S[i] = 0.5; t.E[i] = g > 0.16 ? 0.4 : g > -0.12 ? 0.32 : 0.2; });
        const r = MD.rng(s * 13 + 5), cs = ['#2f7c3c', '#48983a', '#74bc42', '#a4d850']; for (let i = 0; i < 15; i++) leaf(t, r() * 64, 26 + r() * 24, -PI / 2 + (r() - 0.5) * 1.9, 16 + r() * 12, 2.4 + r() * 2, cs[i % 3], { h: 0.24, e: 0.08, bend: (r() - 0.5) * 6, flat: i % 3 });
      },
      low(t, p) {
        const s = t.seed; t.each((x, y, i) => { if (y < 48) return; const q = t.brick(x, y - 48 + 64, 13, 5, 0.5, 0.4), h = hash(q.id, 3, s), n = fbm(x, y, 8, s, 3); t.M[i] = t.mat(q.d < 0.9 ? '#e0c8a8' : h > 0.72 ? '#d07a4c' : p.brick); t.H[i] = q.d < 0.9 ? 0.4 : 0.62; t.L[i] = q.d < 0.9 ? -0.18 : (h - 0.5) * 0.2 + n * 0.14; t.S[i] = 0.1; t.E[i] = 0; });
        t.stamp((x, y) => Math.abs(y - 47) - 2.6, { c: p.iron, h: 0.9, up: 0.24, bev: 2.2, s: 0.5, l: 0.02 }); daub(t, box(32, 50.5, 40, 0.5), '#3a2420', -0.2);
      },
      bars(t, p, vs, hs) { const f = []; for (const x of vs) f.push(box(x, 22, 1.5, 28)); for (const y of hs) f.push(within((X, Y) => Math.abs(Y - y) - 1.4, -N, y - 1.4, 2 * N, y + 1.4)); t.stamp(wrapX(uni(...f)), { c: p.iron, h: 0.8, up: 0.24, bev: 1.5, s: 0.5, l: 0.03 }); const r = []; for (const x of vs) for (const y of hs) r.push(ell(x, y, 2.6, 2.6)); t.stamp(wrapX(uni(...r)), { c: p.iron, h: 0.95, up: 0.2, bev: 2, s: 0.6, l: 0.03 }); },
      glare(t, l) { t.each((x, y, i) => { if (y > 44 || t.H[i] > 0.7) return; for (const [k, w] of l) { const u = ((x + y * 0.8 - k) % N + N) % N; if (u < w) { t.L[i] += 0.1; t.E[i] = Math.min(0.5, t.E[i] + 0.08); } } }); },
      wall0(t, p, bare) { this.jungle(t, p, 1); this.glare(t, [[8, 5], [17, 2], [44, 6]]); bloom(t, 53, 12, 5.4, '#f0389a', { a: 0.5, e: 0.3 }); if (bare) { t.stamp((x, y) => ell(32, 14, 9, 7.6)(x, y) + noise(x, y, 14, 5) * 2, { c: '#17402a', h: 0.22, up: 0, soft: true, noShadow: true, l: -0.16, e: 0.06 }); for (const x of [28.6, 35]) { daub(t, ell(x, 13.4, 1.9, 1.7), '#e0bc3c', 0.1, { e: 0.35 }); daub(t, box(x, 13.4, 0.5, 1.5), '#10200c', -0.4); } leaf(t, 25, 21, -1.2, 11, 2.2, '#48983a', { h: 0.24, e: 0.08, bend: 3 }); } else { bloom(t, 12, 33, 4.8, '#ffd02e', { n: 6, eye: '#c8501e', e: 0.3 }); bloom(t, 31.5, 9, 3.4, '#ff8a3c', { a: 0.2, e: 0.3 }); } this.bars(t, p, [0, 21.3, 42.6, 64], [3, 24]); this.low(t, p); frond(t, 34, 52, -1.9, 25, 7, '#74ac3e', { w: 9, curl: -0.6, h: 0.9 }); frond(t, 36, 52, -1.1, 21, 6, '#5cae3c', { w: 8, curl: 0.7, h: 0.9 }); leaf(t, 62, 50, -1.9, 17, 3.2, '#4a9c3a', { h: 0.92, bend: -4 }); leaf(t, 2, 50, -1.3, 14, 3, '#68a63c', { h: 0.92, bend: 3 }); },
      wall1(t, p) {                                       // the best window, and what has come out through it
        this.jungle(t, p, 2); this.glare(t, [[2, 4], [30, 7]]); this.bars(t, p, [0, 64], [3]); this.bars(t, p, [32], [24]); this.low(t, p);
        monstera(t, 11, 34, -2.0, 11, '#3f9440', { l: 0.02 }); monstera(t, 53, 36, -1.0, 11, '#58aa3c', { l: 0.02 }); monstera(t, 33, 17, -1.5, 10, '#74bc42'); frond(t, 30, 50, -2.6, 24, 6, '#94d04a', { w: 8, h: 0.9 }); leaf(t, 36, 48, -0.5, 20, 3.6, '#a8dc54', { h: 0.92, bend: -4 }); for (const [x, y, a, l] of [[22, 32, -0.9, 13], [46, 30, -2.3, 13], [40, 44, -1.9, 10]]) leaf(t, x, y, a, l, 2.6, '#2f7c3c', { h: 0.9 });
        bloom(t, 20, 24, 10, '#f0389a', { a: 0.3, eye: '#ffe25a' }); bloom(t, 45, 20, 8, '#ffd02e', { a: 0.9, n: 6, eye: '#c8501e' }); bloom(t, 36, 38, 7.4, '#ff5cb8', { a: 0.1 }); bloom(t, 55, 40, 5.6, '#ffe04a', { a: 0.4, n: 6, eye: '#c8501e' }); bloom(t, 8, 42, 5.4, '#ff8a3c', { a: 0.6 });
        t.stamp(seg(20, 24, 26, 18, 0.8, 0.5), { c: '#ffe98a', h: 1.05, up: 0.1, bev: 1, e: 0.4 });
      },
      wall2(t, p) {                                       // one pane went. The hill is quite settled now, and has put somebody at the window
        this.jungle(t, p, 3); this.low(t, p); const a = arch(32, 45, 23, 43), E = kit.Tex; const s = new E(77); earth(s, '#7a4e34', '#a89078', { strata: true, stones: 0.5 }); const off = t.mats.length; t.mats.push(...s.mats); t.each((x, y, i) => { if (a(x + 0.5, y + 0.5) > 0) return; t.M[i] = s.M[i] + off; t.H[i] = 0.1 + s.H[i] * 0.4; t.L[i] = s.L[i] - 0.02; t.E[i] = 0; t.S[i] = 0; });
        // glass that is still in, on the left, with leaf behind it
        const g = t.mat('#a8e070'), g2 = t.mat('#5cac48'); t.each((x, y, i) => { const X = x + 0.5, Y = y + 0.5; if (a(X, Y) > 0) return; const edge = 25 + Math.abs(((y * 1.3) % 11) - 5.5) * 1.3 - (y > 30 ? (y - 30) * 0.9 : 0); if (X < edge) { const n = fbm(x, y, 6, 21, 3); t.M[i] = n > 0 ? g : g2; t.H[i] = 0.3; t.L[i] = n * 0.2 + ((x + y) % 14 < 4 ? 0.12 : 0) + (X > edge - 1.4 ? 0.3 : 0); t.E[i] = 0.24; t.S[i] = 1; } });
        for (const q of [[52, 6, 2.2, 22, 1.5], [44, 3, 1.7, 14, 1.2]]) t.stamp(inter(wander(t.r, ...q, 0.6, 0.9), a), { c: '#a8744c', h: 0.4, up: 0.2, bev: 1.2 });
        t.skull(41, 30, 1.6, BONE, 0.04); t.stamp(uni(seg(48, 41, 52, 36, 1.4), seg(35, 42, 44, 40, 1.5)), { c: BONE, h: 0.5, up: 0.25, bev: 1.4 }); leaf(t, 44, 22, -0.5, 9, 1.8, '#58b03c', { h: 0.8 }); leaf(t, 43, 22, -2.4, 9, 1.8, '#8ccc46', { h: 0.8 }); t.stamp(seg(43, 24, 42, 15, 0.8), { c: '#58b03c', h: 0.8, up: 0.1 }); bloom(t, 42, 13.4, 5.2, '#f0389a', { a: 0.5 });
        for (const x of [20.6, 32, 43.4]) t.stamp(inter(box(x, 24, 1.2, 24), (X, Y) => Math.max(a(X, Y), x > 25 ? 12 - Y + 0 : -1, x > 25 ? Y - 13 - (x > 40 ? 3 : 0) : -1)), { c: p.iron, h: 0.8, up: 0.2, bev: 1.2, s: 0.5 }); t.stamp(inter((X, Y) => Math.abs(Y - 22) - 1.2, (X, Y) => Math.max(a(X, Y), X - 26)), { c: p.iron, h: 0.8, up: 0.2, bev: 1.2, s: 0.5 }); t.stamp(inter(box(32, 45, 24, 2), box(32, 45, 24, 2)), { c: p.iron, h: 0.8, up: 0.2, bev: 1.4 });
        t.stamp((x, y) => Math.max(a(x, y) - 3.2, -a(x, y)), { c: p.iron, h: 0.9, up: 0.26, bev: 2, s: 0.5, l: 0.03 }); for (const k of [0.25, 0.5, 0.75]) { const q = -PI * k; t.stamp(seg(32 + Math.cos(q) * 23, 25 + Math.sin(q) * 23, 32 + Math.cos(q) * 28, 25 + Math.sin(q) * 28, 1), { c: p.iron, h: 0.9, up: 0.2, bev: 1, noShadow: true }); }
        // what came through and stayed
        t.stamp((x, y) => Math.max((y - 64), 50 - (1 - Math.pow((x - 47) / 17, 2)) * 13 - y + noise(x, y, 14, 5) * 1.6, Math.abs(x - 47) - 17), { c: '#8a5a3c', h: 0.8, up: 0.3, bev: 4, tex: (x, y) => fbm(x, y, 10, 6) * 0.3 }); for (const [x, y] of [[38, 52], [55, 53]]) { leaf(t, x, y, -2.1, 9, 1.8, '#8ccc46', { h: 1 }); leaf(t, x, y, -1.1, 9, 1.8, '#58b03c', { h: 1 }); }
      },
      floor0(t, p, swept) {                               // quarry tile, warm, swept yesterday
        const s = t.seed, a = [p.floor, '#d27a4a', '#b0562f'].map(c => t.mat(c)), g = t.mat('#7c5a40'), m = t.mat('#6a9c3c'); t.each((x, y, i) => { const b = t.brick(x, y, 4, 4, 0, 0.3), h = hash(b.id, 2, s), n = fbm(x, y, 7, s, 3); if (b.d < 1) { const v = fbm(x, y, 4, s + 9, 3) > 0.06; t.M[i] = v ? m : g; t.H[i] = v ? 0.36 : 0.22; t.L[i] = -0.14 + n * 0.2; } else { t.M[i] = a[Math.floor(h * 2.99)]; t.H[i] = 0.5 + Math.min(1, (b.d - 1) / 1.6) * 0.12 + (h - 0.5) * 0.06; t.L[i] = (h - 0.5) * 0.16 + n * 0.13 + (b.d < 2.2 && b.u + b.v < 0.6 ? 0.12 : 0) + (hash(x, y, s) > 0.965 ? -0.2 : 0); t.S[i] = 0.4; } });
        if (!swept) for (const [x, y, a2, c] of [[13, 21, 0.4, '#f052a8'], [17, 24, 1.8, '#f880c4'], [46, 9, 2.4, '#ffd84a'], [54, 49, 0.9, '#f052a8']]) leaf(t, x, y, a2, 5, 1.5, c, { wrap: wrapXY, veins: 0, h: 0.6 }); leaf(t, 32, 44, -0.6, 11, 2.4, '#74b840', { wrap: wrapXY, h: 0.6 });
      },
      floor1(t, p) {                                      // the hot-air grating. Something has been posting itself up through it
        this.floor0(t, p); const c = ell(32, 32, 23, 23), I = '#dfe6d8'; t.stamp(c, { c: '#14241c', h: 0.05, up: 0, l: -0.4, soft: true, noShadow: true }); t.stamp((x, y) => Math.abs(c(x, y) + 1) - 2, { c: I, h: 0.6, up: 0.1, bev: 1.6, s: 0.6 });
        const P = []; for (let k = 0; k < 8; k++) { const a = k * PI / 4; P.push(seg(32 + Math.cos(a) * 6, 32 + Math.sin(a) * 6, 32 + Math.cos(a) * 22, 32 + Math.sin(a) * 22, 0.9)); const q = a + PI / 8, X = 32 + Math.cos(q) * 15.6, Y = 32 + Math.sin(q) * 15.6; P.push((x, y) => Math.abs(Math.hypot(x - X, y - Y) - 4) - 0.9); } P.push((x, y) => Math.abs(Math.hypot(x - 32, y - 32) - 6) - 1.2); t.stamp(uni(...P), { c: I, h: 0.56, up: 0.12, bev: 1.2, s: 0.6 });
        for (const [x, y, a, l, q] of [[25, 38, 2.4, 14, '#8ccc46'], [26, 37, 3.4, 13, '#58b03c'], [27, 40, 1.5, 15, '#74bc42'], [40, 24, -0.6, 13, '#8ccc46'], [39, 23, -1.6, 12, '#58b03c'], [41, 25, 0.4, 11, '#74bc42']]) leaf(t, x, y, a, l, 2, q, { wrap: wrapXY, h: 0.7 }); bloom(t, 26, 38, 5.4, '#ffd84a', { n: 6, eye: '#c8501e', e: 0.1 });
      },
      ceil(t, p) {                                        // more glass, the lamps on the other side of it, and the tops of the palms
        const s = t.seed, a = t.mat('#b4dabc'), b = t.mat('#8cc4a8'), c = t.mat('#dcecbc'); t.each((x, y, i) => { const n = fbm(x, y, 3, s, 3), g = Math.max(0, 1 - Math.hypot(((x + 48) % 64) - 32, ((y + 16) % 64) - 32) / 26); t.M[i] = g > 0.45 ? c : n > 0 ? a : b; t.H[i] = 0.2; t.L[i] = n * 0.1 - 0.08 + g * 0.22; t.E[i] = 0.32 + g * 0.28; t.S[i] = 0.5; });
        for (const [x, y, q, l, k] of [[-2, 30, 0.5, 34, -0.7], [30, 2, 1.2, 30, 0.6], [62, 60, -2.5, 34, 0.7]]) frond(t, x, y, q, l, 8, '#4a9c3c', { w: 11, lw: 1.6, curl: k, wrap: wrapXY, h: 0.3, e: 0.12, l: -0.04 });
        t.stamp(wrapXY(uni(...[0, 32].map(k => (X, Y) => Math.abs(X - k) - 1.5), ...[0, 32].map(k => (X, Y) => Math.abs(Y - k) - 1.5))), { c: p.iron, h: 0.8, up: 0.2, bev: 1.5, s: 0.5, e: 0.14 }); t.stamp(wrapXY(uni(...[0, 32].flatMap(x => [0, 32].map(y => ell(x, y, 3.4, 3.4))))), { c: p.iron, h: 0.9, up: 0.2, bev: 2.4, s: 0.5, e: 0.14 });
      },
      wall3(t, p) { this.wall0(t, p, 1); },               // nothing in flower, and something in the third pane that is not a plant
      floor2(t, p) {                                      // a tile up, and somebody straight into the gap
        this.floor0(t, p, 1); const e = box(24, 24, 7, 7); t.stamp(e, { c: '#4e3022', h: 0.26, up: 0, soft: true, l: -0.1, tex: (x, y) => fbm(x, y, 11, 4) * 0.34 }); leaf(t, 24, 27, -2.3, 8, 1.8, '#74b840', { wrap: wrapXY, h: 0.6 }); leaf(t, 24, 27, -0.8, 8, 1.8, '#58a03c', { wrap: wrapXY, h: 0.6 }); leaf(t, 24, 28, -1.6, 5, 1.2, '#a0d050', { wrap: wrapXY, h: 0.65 });
      },
      band(t, p) {                                        // painted iron: a grating for the hot pipes below, rings and tendrils above
        const { courses, lay, wash, steps, metal } = kit.mason, c = '#849c84', d = '#22382c', o = { c, h: 0.7, up: 0.2, bev: 1, s: 0.4 }; courses(t, 0, [[3, c, 'round', 0, 0.4], [10, d, 'gap', 0.06], [3, '#6c846e', 'round', 0, 0.4]], metal(t)); for (let x = 0; x < 64; x += 8) { lay(t, 0, box(x, 8, 0.8, 6), o); lay(t, 0, (X, Y) => Math.max(Math.abs(Math.hypot(X - x - 4, Y - 7.6) - 2.6) - 0.7, Y - 7.6), o); lay(t, 0, ell(x + 4, 10.6, 1, 1.2), Object.assign({}, o, { h: 0.6 })); }
        for (const [x, y, a] of [[21, 13, -2.4], [23, 13, -1], [52, 13, -2]]) leaf(t, x, y, a, 6, 1.6, '#5c9c40', { h: 0.95 });
        courses(t, 16, [[3, c, 'round', 0, 0.4], [10, d, 'gap', 0.06], [3, '#748c76', 'round', 0, 0.4]], metal(t)); for (let x = 8; x < 64; x += 16) { lay(t, 1, (X, Y) => Math.abs(Math.hypot(X - x, (Y - 24) * 0.55) - 2.5) - 0.7, o); for (const k of [-1, 1]) { lay(t, 1, seg(x + k * 3, 24, x + k * 8, k > 0 ? 19.6 : 28.4, 0.7), o); lay(t, 1, seg(x + k * 3, 24, x + k * 7, k > 0 ? 28 : 20, 0.7, 0.5), o); } }
        steps(t, '#8a6a54', '#a88870', kit.mason.stone(t), [0, 32]);
      },
      column(t, p) {                                      // cast iron, painted every spring, and a runner bean that has taken it as an invitation
        const s = t.seed; kit.mason.shaft(t, (x, y, u) => { const b = y & 31, r = [-0.34, 0.06, 0.2, 0.04, -0.14, 0.06, 0.04, -0.2][u]; if (b < 5) return ['#8ea68c', [0.2, 0.1, 0.04, -0.06, -0.24][b] + (u === 0 ? -0.2 : 0), 0.85, 0.4]; if (b === 5) return ['#2c4034', -0.3, 0.3]; const h = fbm(x, y, 5, s, 3); return h > 0.42 ? ['#8a5a40', r - 0.04, 0.5] : ['#789078', r + h * 0.08, 0.6, 0.4]; });
        for (const [b, q] of [[4, 0], [60, 2], [28, 1], [36, 3]]) { const X = y => b + Math.sin(y / 32 * 2 * PI + q) * 2.3, P = []; for (let y = 0; y < 64; y += 4) P.push(seg(X(y), y, X(y + 4), y + 4, 0.7)); t.stamp(uni(...P), { c: '#4a8038', h: 0.9, up: 0.15, bev: 0.9 }); for (const [y, a] of [[9, -0.5], [24, 2.7], [39, 0.4], [54, 3.5]]) leaf(t, X(y + q), y + q, a, 4.6, 1.8, y % 2 ? '#62a040' : '#74ac48', { wrap: wrapXY, h: 1, veins: 0 }); for (const y of [17, 47]) t.stamp(ell(X(y + q), y + q, 1.5, 1.6), { c: '#c8443c', h: 1.05, up: 0.15, bev: 1.2 }); }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ==================== furniture ==================== */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props; if (!K || !Old) return;
  const n1 = K.noise(23), n2 = K.noise(71), PI = Math.PI, DARK = '#1a1022', BONE = '#e4d8bc', SILVER = '#b9bdd6', WOOD = '#6f4c44', IRONW = '#e8ede0', POT = '#c8683c', GOLD = '#e2c070';
  const rough = (x, y) => n1(x, y) * 0.6, stone = (x, y) => n1(x >> 1, y >> 1) * 0.6 + n2(x, y) * 0.3, woodV = (x, y) => n2(x, y >> 3) * 0.75, woodH = (x, y) => n2(x >> 3, y) * 0.75, cloth = (x, y) => n1(x, y) * 0.25;
  const FLAT = { bevel: 0, edge: false, dither: 0 }, CLIP = { bevel: 0, edge: false, dither: 0, clip: true }, opt = (a, b) => Object.assign({}, a, b), darker = (c, t) => K.mix(c, '#140b16', t), MET = { bevel: 3, sheen: 0.9 };
  const strokes = (p, lines, w, c, o) => p.part(c, g => { g.lineWidth = w; for (const l of lines) l.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); return 'stroked'; }, opt(FLAT, o));
  const dots = (p, l, c, o) => p.part(c, g => { for (const d of l) { g.moveTo(d[0] + d[2], d[1]); g.ellipse(d[0], d[1], d[2], d[3] || d[2], 0, 0, 7); } }, opt(FLAT, o));
  const ring = (p, x, y, rx, ry, w, c, o) => p.part(c, g => { g.lineWidth = w; g.ellipse(x, y, rx, ry, (o && o.rot) || 0, (o && o.a0) || 0, o && o.a1 != null ? o.a1 : 7); g.stroke(); return 'stroked'; }, opt({ bevel: 2, sheen: 0.8 }, o));
  function skull(p, x, y, s, o) { o = o || {}; p.with({ x, y, sx: s * (o.flip ? -1 : 1), sy: s, rot: o.rot || 0 }, () => { p.blob([[0, -11], [8, -9], [11, -1], [8, 5], [5, 10], [-5, 10], [-8, 5], [-11, -1], [-8, -9]], o.color || BONE, { bevel: 7 * s }); p.ellipse(-4.4, 1, 3, 3.3, DARK, { bevel: 1, edge: false }); p.ellipse(4.4, 1, 3, 3.3, DARK, { bevel: 1, edge: false }); p.poly([[0, 3.6], [1.8, 7], [-1.8, 7]], DARK, FLAT); for (const u of [-3, 0, 3]) p.line([[u, 8.4], [u, 11]], 1, DARK); }); }
  const star5 = (g, x, y, r, a) => { for (let i = 0; i < 10; i++) { const q = (a || -PI / 2) + i * PI / 5, k = i % 2 ? r * 0.45 : r; i ? g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k) : g.moveTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.closePath(); };
  /* leaves: one with a rib, a whole frond, a flower */
  const leaf = (p, x, y, a, l, w, c, o) => p.with({ x, y, rot: a }, () => { const b = (o && o.bend) || 0; p.part(c, g => { g.moveTo(0, 0); g.bezierCurveTo(l * 0.25, -w * 1.3, l * 0.7, -w * 1.1 + b, l, b); g.bezierCurveTo(l * 0.65, w * 1.1 + b, l * 0.25, w * 1.2, 0, 0); g.closePath(); }, opt({ bevel: 3, sheen: 0.3 }, o)); p.part(K.mix(c, '#f4f8b0', 0.42), g => { g.lineWidth = 1; g.moveTo(1, 0); g.quadraticCurveTo(l * 0.6, b * 0.3, l * 0.92, b); g.stroke(); return 'stroked'; }, FLAT); });
  function frond(p, x, y, a, l, n, w, c, o) {
    o = o || {}; const b = o.curl || 0, at = k => [x + Math.cos(a + b * k * 0.5) * k * l, y + Math.sin(a + b * k * 0.5) * k * l], set = s => p.part(c, g => { for (let i = 0; i < n; i++) { const k = (i + 0.6) / n, q = at(k), h = w * Math.sin(Math.pow(k * 0.9 + 0.08, 0.7) * PI) + 2.4, d = a + b * k + s * (1.25 - k * 0.65), T = [q[0] + Math.cos(d) * h, q[1] + Math.sin(d) * h + h * 0.12], e = o.e || 1.7; g.moveTo(q[0] - Math.cos(a + b * k) * e, q[1] - Math.sin(a + b * k) * e); g.quadraticCurveTo((q[0] + T[0]) / 2 + Math.sin(d) * 1.6 * s, (q[1] + T[1]) / 2 - Math.cos(d) * 1.6 * s, T[0], T[1]); g.lineTo(q[0] + Math.cos(a + b * k) * e, q[1] + Math.sin(a + b * k) * e); g.closePath(); } }, { bevel: 1.6, dark: s > 0 ? 0.18 : 0, light: s < 0 ? 0.12 : 0 });
    set(1); set(-1); p.tube([0, 0.25, 0.5, 0.75, 1].map(at), 1.3, 0.6, K.mix(c, '#f0f0a0', 0.4), FLAT);
  }
  function bloom(p, x, y, r, c, o) { o = o || {}; const n = o.n || 5; for (let i = 0; i < n; i++) { const a = (o.a || 0) + i / n * 2 * PI; p.with({ x: x + Math.cos(a) * r * 0.54, y: y + Math.sin(a) * r * 0.54 * (o.sq || 1), rot: a }, () => p.ellipse(0, 0, r * 0.56, r * 0.42, c, { bevel: 4, light: 0.1 })); } dots(p, [[x, y, r * 0.36, r * 0.36 * (o.sq || 1)]], darker(c, 0.35)); p.ellipse(x, y, r * 0.24, r * 0.24, o.eye || '#ffe25a', { bevel: 2 }); }
  const pot = (p, x, y, w, h, c) => { p.poly([[x - w * 0.84, y - h], [x + w * 0.84, y - h], [x + w * 0.62, y], [x - w * 0.62, y]], c || POT, { bevel: 5, tex: stone }); p.rect(x - w, y - h - 2, w * 2, h * 0.28 + 2, c || POT, { bevel: 2.4, tex: rough, light: 0.12 }); };

  const DEFS = {}, def = (id, o, ...draws) => { DEFS[id] = draws.map(d => (typeof d === 'function' ? Object.assign({}, o, { draw: d }) : Object.assign({}, o, d))); };

  /* ---------- The Sunken Observatory ---------- */
  const barrel = (p, len, r0, r1, o) => { p.poly([[0, -r0], [len * 0.42, -r0 - 1], [len * 0.42, r0 + 1], [0, r0]], SILVER, { bevel: r0, sheen: 0.8 }); p.poly([[len * 0.4, -r1], [len, -r1 - 1.4], [len, r1 + 1.4], [len * 0.4, r1]], '#8d86c8', { bevel: r1, sheen: 0.9 }); for (const [u, r] of [[0, r0], [len * 0.4, r1 + 0.6], [len * 0.7, r1 + 0.6], [len, r1 + 2]]) p.rect(u - 2, -r - 1.6, 4.6, r * 2 + 3.2, GOLD, { bevel: 2, sheen: 1 }); };
  def('bigscope', { w: 124, h: 116, scale: 1.0 }, p => {
    // pointed as high as it will go, which is the ceiling
    for (const [x, d] of [[-20, 0], [22, 0.1], [2, -0.1]]) { p.limb(58, 62, 58 + x * 1.5, 112, 2.8, 2.2, '#7a5a86', { bevel: 3, tex: woodV, dark: d }); p.ellipse(58 + x * 1.5, 112, 4, 2.4, SILVER, { bevel: 2, sheen: 0.8 }); } p.limb(40, 92, 78, 92, 1.4, 1.4, SILVER, { bevel: 1, sheen: 0.8 });
    p.ellipse(58, 62, 8, 8, SILVER, MET); ring(p, 58, 62, 12, 12, 2.6, GOLD); p.with({ x: 28, y: 86, rot: -0.72 }, () => { barrel(p, 96, 6.6, 10.4); p.limb(-9, 0, -2, 0, 3.4, 4, GOLD, { bevel: 2, sheen: 1 }); p.limb(14, -11, 50, -13.4, 2.2, 2.6, SILVER, { bevel: 2, sheen: 0.8 }); p.ellipse(98, 0, 3.6, 12, '#2a2070', { bevel: 1 }); p.ellipse(99, -3, 1.6, 6, '#c8b8ff', FLAT); }); p.glow(100, 21, 1, '#d8c8ff', 11); p.ellipse(58, 62, 4, 4, GOLD, MET);
    p.poly([[4, 102], [18, 102], [16, 106], [6, 106]], WOOD, { bevel: 2 }); for (const x of [6, 15]) p.limb(x + 0.6, 106, x + (x < 10 ? -2 : 3), 114, 1.4, 1.2, WOOD, { bevel: 1 });
  }, p => {
    // he found something, and has not liked to stop
    for (const [x, d] of [[-18, 0], [20, 0.1], [2, -0.1]]) { p.limb(70, 58, 70 + x * 1.5, 112, 2.8, 2.2, '#7a5a86', { bevel: 3, tex: woodV, dark: d }); p.ellipse(70 + x * 1.5, 112, 4, 2.4, SILVER, { bevel: 2, sheen: 0.8 }); } p.ellipse(70, 58, 8, 8, SILVER, MET);
    p.poly([[4, 92], [28, 92], [30, 97], [2, 97]], WOOD, { bevel: 2, tex: woodH }); for (const x of [6, 25]) p.limb(x, 97, x + (x < 10 ? -3 : 3), 113, 2, 1.6, WOOD, { bevel: 2 });
    p.blob([[4, 92], [6, 66], [14, 54], [26, 56], [30, 70], [28, 92]], '#b8842e', { bevel: 7, tex: cloth }); strokes(p, [[[12, 66], [11, 90]], [[20, 64], [21, 90]]], 1.4, '#6a4420', CLIP); p.tube([[24, 64], [36, 68], [44, 60]], 4, 3, '#a87628', { bevel: 3 }); for (const k of [0, 3, 6]) p.limb(44, 59 + k * 0.5, 50, 55 + k, 1.3, 1, BONE, { bevel: 1 }); p.tube([[16, 90], [32, 92], [36, 110]], 4, 3, '#4a3a6a', { bevel: 3 }); p.blob([[32, 113], [33, 108], [40, 108], [44, 113]], '#2c2036', { bevel: 2 });
    p.with({ x: 38, y: 46, rot: -0.12 }, () => { barrel(p, 78, 6, 9.4); p.limb(-7, 0, 0, 0, 3.2, 3.8, GOLD, { bevel: 2, sheen: 1 }); p.ellipse(79, 0, 3.4, 11, '#2a2070', { bevel: 1 }); p.ellipse(80, -3, 1.4, 5, '#c8b8ff', FLAT); }); skull(p, 22, 46, 1.02, { rot: 0.1 }); p.tube([[14, 52], [10, 62], [14, 70]], 3, 0.8, '#d8d4dc', { bevel: 2, tex: woodV }); p.poly([[9, 40], [34, 36], [28, 32], [20, 10], [13, 34]], '#5a3c9c', { bevel: 5, tex: cloth }); p.part(GOLD, g => star5(g, 20, 27, 3.6), CLIP); p.poly([[52, 74], [62, 70], [66, 82], [55, 86]], BONE, { bevel: 1 });
  });
  def('armillary', { w: 88, h: 112, scale: 0.94, n: 4 }, (p, f) => {
    const a = f / 4 * PI * 0.5; p.poly([[28, 100], [60, 100], [66, 110], [22, 110]], '#5a4a86', { bevel: 3, tex: stone }); p.poly([[40, 74], [48, 74], [52, 100], [36, 100]], SILVER, { bevel: 4, sheen: 0.8 }); p.ellipse(44, 86, 7.4, 4.4, GOLD, MET);
    const C = [44, 42], back = { a0: PI, a1: 2 * PI }, fr = { a0: 0, a1: PI }; ring(p, ...C, 33, 9, 3, SILVER, opt(back, { dark: 0.3, rot: -0.4 })); ring(p, ...C, 28, 11, 2.4, GOLD, opt(back, { dark: 0.3, rot: 0.6 })); ring(p, ...C, 11 + Math.abs(Math.cos(a)) * 18, 30, 2.6, '#9a92d8', opt({ a0: -PI / 2, a1: PI / 2 }, { dark: 0.3 }));
    p.ellipse(...C, 10, 10, '#6a4ad0', { bevel: 7, sheen: 0.8 }); p.glow(44, 42, 4, '#c8b0ff', 24); ring(p, ...C, 11 + Math.abs(Math.cos(a)) * 18, 30, 2.6, '#9a92d8', { a0: PI / 2, a1: PI * 1.5 }); ring(p, ...C, 28, 11, 2.4, GOLD, opt(fr, { rot: 0.6 })); ring(p, ...C, 33, 9, 3, SILVER, opt(fr, { rot: -0.4 })); ring(p, ...C, 34, 34, 3.4, SILVER, { sheen: 1 });
    p.limb(26, 72, 62, 12, 1, 1, GOLD, { bevel: 1 }); p.poly([[66, 6], [64, 15], [58, 11]], GOLD, { bevel: 1 }); for (const q of [0.5, 1.6, 3.4, 5.2]) p.ellipse(44 + Math.cos(q + a * 0.6) * 34, 42 + Math.sin(q + a * 0.6) * 34, 2.6, 2.6, GOLD, MET);
  }, { w: 80, h: 100, scale: 0.8, n: 1, draw(p) {
    // the night, for people who like it to hold still
    for (const [x, d] of [[-20, -8], [20, 8], [0, 0]]) p.limb(40 + x * 0.8, 62, 40 + x + d, 96, 2.6, 2, WOOD, { bevel: 2, tex: woodV }); p.limb(20, 84, 60, 84, 1.6, 1.6, WOOD, { bevel: 1 }); p.ellipse(40, 38, 28, 28, '#3a2a96', { bevel: 18, sheen: 0.6, tex: (x, y) => n1(x >> 2, y >> 2) * 0.3 });
    const S = [[28, 22, 2], [36, 17, 1.4], [46, 24, 2.2], [44, 35, 1.4], [30, 34, 1.4], [54, 40, 2], [50, 52, 1.6], [30, 50, 2], [38, 46, 1.4]]; strokes(p, [[[28, 22], [36, 17], [46, 24], [44, 35], [30, 34], [28, 22]], [[44, 35], [54, 40], [50, 52]], [[30, 34], [38, 46], [30, 50]]], 1, '#b8b4f0', CLIP); for (const s of S) { p.part('#f8f0d0', g => star5(g, s[0], s[1], s[2] * 1.9), CLIP); p.glow(s[0], s[1], 0.7, '#fff4d0', 4); }
    p.part(SILVER, g => { g.lineWidth = 5; g.ellipse(40, 58, 35, 6, 0, 0, PI); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 0.8 }); ring(p, 40, 38, 31, 31, 2.4, GOLD); p.ellipse(40, 6, 3.4, 3.4, GOLD, MET);
  } });
  def('starchart', { w: 104, h: 116, scale: 1.0 }, p => {
    // a full account of where everything was
    for (const [a, b] of [[24, 6], [80, 98]]) p.limb(a, 10, b, 114, 2.6, 2.2, WOOD, { bevel: 2, tex: woodV }); p.limb(52, 8, 56, 104, 2, 2, darker(WOOD, 0.3), { bevel: 2 }); p.poly([[8, 18], [96, 18], [96, 84], [8, 84]], WOOD, { bevel: 3, tex: woodH }); p.poly([[12, 22], [92, 22], [92, 80], [12, 80]], '#2c2070', { bevel: 1, tex: (x, y) => n1(x >> 2, y >> 2) * 0.35 });
    ring(p, 52, 51, 25, 25, 1.2, '#7a70c8', CLIP); ring(p, 52, 51, 15, 15, 1.2, '#7a70c8', CLIP); strokes(p, [[[22, 51], [82, 51]], [[52, 24], [52, 78]]], 1, '#5a50a8', CLIP);
    const L = [[[24, 32], [34, 28], [42, 36], [36, 46], [24, 32]], [[60, 30], [70, 34], [80, 30]], [[70, 34], [72, 46], [64, 56], [74, 68]], [[28, 62], [38, 58], [46, 68]]]; strokes(p, L, 1.2, '#d8dcf8', CLIP); for (const [x, y] of L.flat()) p.part('#fff0c0', g => star5(g, x, y, 3), CLIP); p.part('#e0483c', g => star5(g, 64, 56, 5), CLIP);
    // the red one is where we are now, and there is an arrow
    strokes(p, [[[86, 74], [70, 61]], [[70, 61], [76, 61]], [[70, 61], [71, 67]]], 1.6, '#e0483c', CLIP); p.poly([[6, 84], [98, 84], [96, 90], [8, 90]], WOOD, { bevel: 2, tex: woodH }); p.limb(30, 83, 38, 83, 1.3, 1.3, '#fff4e0', { bevel: 1 }); p.poly([[66, 76], [84, 78], [82, 90], [65, 88]], '#e8e0cc', { bevel: 1 }); strokes(p, [[[69, 80], [79, 81]], [[69, 84], [76, 85]]], 1, '#6a5a78', CLIP);
  }, { w: 92, h: 96, scale: 0.78, draw(p) {
    // charts, by the yard
    p.poly([[8, 40], [84, 40], [82, 92], [10, 92]], '#6a4a6e', { bevel: 4, tex: woodH }); p.poly([[4, 34], [88, 34], [86, 42], [6, 42]], '#7e5a80', { bevel: 3, tex: woodH }); for (const y of [46, 61, 76]) for (const x of [13, 49]) { p.rect(x, y, 30, 12, '#8a648a', { bevel: 2.4, tex: woodH }); p.ellipse(x + 15, y + 7, 2.4, 2.4, SILVER, MET); p.rect(x + 10, y + 1.6, 10, 3, '#e8e0cc', FLAT); }
    const roll = (x, y, a, l, c) => p.with({ x, y, rot: a }, () => { p.limb(0, 0, l, 0, 4, 4, c, { bevel: 4 }); p.ellipse(l + 1, 0, 2.4, 4, darker(c, 0.3), { bevel: 1 }); p.rect(l * 0.45, -4.4, 3, 8.8, '#c83a5a', CLIP); }); roll(8, 30, -0.1, 44, '#e8dfc8'); roll(38, 28, 0.06, 42, '#d8cca8'); roll(20, 21, -0.08, 48, '#f0e8d4'); roll(16, 34, -1.9, 26, '#d8cca8');
    p.poly([[46, 60], [79, 60], [82, 74], [44, 74]], '#8a648a', { bevel: 2.4, tex: woodH }); p.poly([[48, 61], [58, 54], [70, 56], [77, 61]], '#e8dfc8', { bevel: 1 }); p.ellipse(63, 69, 2.6, 2.6, SILVER, MET); skull(p, 70, 26, 0.72, { rot: 0.15 });
  } });
  const crater = (p, x, y, w) => { p.ellipse(x, y, w, w * 0.2, '#4a4078', { bevel: 3, tex: stone }); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + 0.2; p.with({ x: x + Math.cos(a) * w * 0.9, y: y + Math.sin(a) * w * 0.16, rot: Math.cos(a) * 0.7 }, () => p.poly([[-6, 3], [-3, -5 - (i % 3) * 2], [5, -4], [7, 4]], i % 2 ? '#7a70ac' : '#625894', { bevel: 2 })); } };
  const rock = (p, x, y, s, hot) => p.with({ x, y, sx: s, sy: s }, () => { p.poly([[-28, 12], [-32, -4], [-22, -22], [-4, -30], [16, -26], [30, -10], [29, 10], [14, 20], [-12, 21]], '#4a3a4e', { bevel: 9, tex: stone }); dots(p, [[-14, -8, 5, 4], [8, -16, 4, 3], [14, 4, 6, 5], [-6, 8, 4, 3]], '#2c2032', { clip: true }); for (const l of [[[-26, -2], [-14, 2], [-6, -4], [4, -2]], [[-4, -4], [-2, -18], [4, -26]], [[4, -2], [10, 10], [8, 18]], [[4, -2], [18, -8], [28, -4]], [[-14, 2], [-16, 14]]]) p.glowPath(hot, g => { g.lineWidth = 2.2; l.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); return 'stroked'; }); p.glow(0, -2, 1.4, '#ffe8b0', 30); });
  def('fallenrock', { w: 104, h: 76, scale: 0.6 }, { h: 100, scale: 0.79, draw: q => q.with({ y: 24 }, () => {
    // it came down on somebody's telescope. Somebody else has claimed it
    const p = q; crater(p, 52, 62, 46); for (const [x, y, u, v] of [[24, 50, 8, 26], [80, 46, 97, 24], [84, 56, 101, 50]]) p.limb(x, y, u, v, 2.8, 2.2, '#7a5a86', { bevel: 3, tex: woodV }); p.ellipse(8, 25, 3.6, 3, SILVER, MET); p.ellipse(97, 23, 3.6, 3, SILVER, MET);
    p.limb(60, 14, 66, -16, 1.7, 1.5, WOOD, { bevel: 2 }); p.blob([[66, -18], [76, -20], [84, -15], [96, -17], [92, -9], [95, -2], [83, 0], [75, -5], [64, -3]], '#b8842e', { bevel: 3, tex: cloth }); p.part('#4a2a72', g => star5(g, 78, -10, 5), CLIP); p.ellipse(66.4, -18, 2.4, 2.4, GOLD, MET);
    p.with({ sx: -1, ox: 52 }, () => rock(p, 52, 38, 1.08, '#ff9a5a')); p.with({ x: 22, y: 66, rot: 0.16 }, () => { p.limb(-14, 0, 6, 0, 5, 5.6, '#8d86c8', { bevel: 4, sheen: 0.9 }); p.rect(-16, -6.4, 4, 13, GOLD, { bevel: 2, sheen: 1 }); p.rect(4, -7, 4, 14, GOLD, { bevel: 2, sheen: 1 }); p.ellipse(8, 0, 2.6, 6, '#2a2070', { bevel: 1 }); p.part('#c8b8ff', g => { g.lineWidth = 1; g.moveTo(8, -5); g.lineTo(7, 0); g.lineTo(10, 3); g.moveTo(7, 0); g.lineTo(6.4, 5); g.stroke(); return 'stroked'; }, FLAT); });
    for (const [x, y, r] of [[44, 62, 5], [68, 61, 6]]) p.poly([[x - r, y + 3], [x - r * 0.4, y - r], [x + r, y - 1], [x + r * 0.7, y + 4]], '#5a4a5e', { bevel: 2 });
  }) }, p => {
    // he was told it would be visible from here
    crater(p, 52, 62, 46); for (const [x, d] of [[78, 0.1], [90, 0.3]]) { p.limb(62, 58, x, 57 + d * 14, 4.4, 3.8, '#b8842e', { bevel: 3 }); p.with({ x: x + 4, y: 58 + d * 14, rot: -0.1 }, () => p.blob([[-3, 5], [-4, -4], [0, -13], [6, -12], [6, 0], [7, 5]], '#3a2a40', { bevel: 3, sheen: 0.4 })); } rock(p, 44, 38, 1.14, '#ff9a5a'); p.limb(18, 60, 7, 66, 3, 2.4, '#b8842e', { bevel: 2 }); for (const k of [-3, 0, 3]) p.limb(7, 66, 1.6, 67 + k, 1.2, 1, '#c8a88c', { bevel: 1 }); p.with({ x: 20, y: 70, rot: 0.3 }, () => { p.limb(-8, 0, 7, 0, 2.6, 3.4, SILVER, { bevel: 2, sheen: 1 }); p.rect(-2, -3.4, 2.4, 7, GOLD, { bevel: 1 }); });
  });
  def('moonlamp', { w: 92, h: 130, scale: 1.15, sh: 1 }, p => {
    p.ellipse(32, 114, 16, 4.6, '#5a4a86', { bevel: 3, tex: stone }); p.limb(32, 54, 32, 112, 2.2, 2.8, SILVER, { bevel: 2, sheen: 0.9 }); for (const y of [64, 86, 106]) p.ellipse(32, y, 4.4, 2.6, GOLD, MET); p.tube([[32, 60], [20, 58], [16, 50]], 1.6, 1.2, SILVER, { bevel: 1, sheen: 0.8 }); p.tube([[32, 60], [44, 58], [48, 50]], 1.6, 1.2, SILVER, { bevel: 1, sheen: 0.8 });
    const m = g => { g.arc(31, 30, 23, PI * 0.36, PI * 1.55, false); g.bezierCurveTo(20, 16, 18, 42, 42, 51.6); g.closePath(); }; p.part('#d8d4f4', m, { bevel: 5, sheen: 0.6 }); p.glowPath('#7a6ca8', g => { g.arc(31, 30, 20.6, PI * 0.42, PI * 1.47, false); g.bezierCurveTo(16, 18, 15, 42, 36, 50); g.closePath(); }); p.glow(20, 32, 0.5, '#9c90c4', 30);
    dots(p, [[17, 26, 1.8]], '#4a3a78'); p.part('#6a58a0', g => { g.arc(15, 25, 1.7, 0, 7); g.moveTo(20, 36); g.quadraticCurveTo(15, 41, 12, 37); }, FLAT); for (const [x, y, r, q] of [[47, 27, 5.4, 11], [38, 24, 3.4, 13]]) { p.line([[x - (x > 40 ? 5 : 4), q], [x, q + 3], [x, y - r]], 1, SILVER); p.part('#ffe8a8', g => star5(g, x, y, r), { bevel: 1 }); p.glow(x, y, 1.4, '#ffe8b0', 9); }
  }, p => {
    // full, and not very happy about it
    p.ellipse(32, 114, 16, 4.6, '#5a4a86', { bevel: 3, tex: stone }); p.limb(32, 54, 32, 112, 2.2, 2.8, SILVER, { bevel: 2, sheen: 0.9 }); for (const y of [64, 86, 106]) p.ellipse(32, y, 4.4, 2.6, GOLD, MET); p.poly([[20, 52], [44, 52], [38, 62], [26, 62]], SILVER, { bevel: 3, sheen: 0.9 }); p.ellipse(32, 30, 24, 24, '#c4b8ec', { bevel: 14 }); p.glow(32, 30, 0.5, '#8a7cba', 32); p.glowPath('#64589a', g => g.ellipse(32, 30, 22, 22, 0, 0, 7));
    const D = (c, f) => p.part(c, f, FLAT); D('#9484cc', g => { for (const [x, y, r] of [[20, 18, 4], [44, 40, 5], [42, 16, 3], [16, 36, 3]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } }); D('#1c0e44', g => { g.ellipse(24, 28, 2, 3, 0, 0, 7); g.moveTo(41, 28); g.ellipse(39, 28, 2, 3, 0, 0, 7); }); D('#1c0e44', g => { g.lineWidth = 1.8; g.moveTo(26, 42); g.quadraticCurveTo(32, 37, 38, 42); g.moveTo(20, 23); g.lineTo(27, 22); g.moveTo(43, 23); g.lineTo(36, 22); g.stroke(); return 'stroked'; });
  });

  /* ---------- The Glasshouse ---------- */
  const tub = (p, x, y, w, h) => { p.poly([[x - w, y - h], [x + w, y - h], [x + w * 0.9, y], [x - w * 0.9, y]], IRONW, { bevel: 3, tex: (a, b) => (((a - x + 200) % 7) < 1 ? -0.9 : 0) + n1(a, b) * 0.2 }); p.rect(x - w - 2, y - h - 3, w * 2 + 4, 5, IRONW, { bevel: 2, light: 0.1 }); p.rect(x - w + 1, y - h * 0.38, w * 2 - 2, 2.6, '#7c8a78', CLIP); for (const s of [-1, 1]) p.ellipse(x + s * (w + 1), y - h - 4, 3, 3, IRONW, { bevel: 2 }); };
  def('palmtub', { w: 116, h: 128, scale: 1.14 }, p => {
    p.tube([[58, 104], [54, 84], [60, 64], [57, 44]], 6, 4.4, '#9a6a40', { bevel: 4, tex: (x, y) => ((y % 6) < 2 ? -0.8 : n1(x, y) * 0.3) }); for (const [a, l, c, k] of [[-2.7, 46, '#2f7c3c', -1], [-0.5, 46, '#2f7c3c', 1], [-2.2, 48, '#3f9440', -0.9], [-0.95, 48, '#3f9440', 0.9], [-3.4, 38, '#48983a', -1.1], [0.25, 38, '#48983a', 1.1], [-1.75, 42, '#6cba3e', -0.5], [-1.3, 42, '#6cba3e', 0.6]]) frond(p, 57, 42, a, l, 13, 15, c, { curl: k, e: 2.6 });
    dots(p, [[51, 47, 3.4], [58, 49, 3.8], [64, 46, 3.4]], '#8a4a2c', { bevel: 2, edge: true }); tub(p, 58, 124, 22, 24); p.poly([[36, 98], [80, 98], [78, 102], [38, 102]], '#5a3a2a', { bevel: 1, tex: rough });
  }, { w: 84, h: 112, scale: 0.94, draw(p) {
    // a cactus that somebody has made the best of
    pot(p, 42, 110, 22, 24); p.ellipse(42, 87, 18, 3, '#d8b888', { bevel: 1, tex: rough }); const G = '#3f9a5c', T = (x, y) => (((x + 100) % 6) < 1.4 ? -0.7 : 0.1); p.tube([[56, 62], [68, 62], [70, 44]], 6.6, 5.4, G, { bevel: 6, tex: T }); p.tube([[28, 70], [15, 70], [13, 50]], 6.6, 5.4, G, { bevel: 6, tex: T }); p.limb(42, 88, 42, 32, 14.6, 13.6, G, { bevel: 12, tex: T }); const N = []; for (let i = 0; i < 26; i++) { const x = 30 + (i * 7 % 25), y = 30 + (i * 11 % 54); N.push([[x, y], [x + (i % 2 ? 2.4 : -2.4), y - 2]]); } strokes(p, N, 1, '#f4f0c0');
    p.ellipse(36, 48, 2, 2.6, DARK, FLAT); p.ellipse(47, 48, 2, 2.6, DARK, FLAT); strokes(p, [[[37, 57], [42, 55.4], [47, 57]]], 1.4, DARK); p.blob([[22, 28], [30, 24], [54, 24], [62, 28], [54, 32], [30, 32]], '#e0b850', { bevel: 3, tex: (x, y) => ((x + y) % 3 ? 0 : -0.5) }); p.blob([[31, 26], [32, 14], [42, 11], [52, 14], [53, 26]], '#e0b850', { bevel: 5, tex: (x, y) => ((x + y) % 3 ? 0 : -0.5) }); strokes(p, [[[31, 24], [53, 24]]], 3, '#c8307a', CLIP); bloom(p, 70, 38, 7, '#f0389a', { a: 0.3 }); bloom(p, 12, 45, 5, '#ffd02e', { n: 6, eye: '#c8501e' }); p.poly([[30, 94], [52, 94], [52, 103], [30, 103]], '#f4eed8', { bevel: 1 }); strokes(p, [[[33, 97], [49, 97]], [[33, 100], [44, 100]]], 1, '#6a4a3a', CLIP);
  } });
  const basin = p => { p.ellipse(60, 52, 57, 17, '#cfd4c0', { bevel: 5, tex: stone }); p.poly([[3, 52], [117, 52], [112, 66], [8, 66]], '#b8beaa', { bevel: 5, tex: stone }); p.ellipse(60, 66, 52, 9, '#b8beaa', { bevel: 4, tex: stone }); p.ellipse(60, 50, 57, 17, '#dfe4d0', { bevel: 3, tex: stone }); p.ellipse(60, 50, 50, 13, '#1f7a8c', { bevel: 2, sheen: 0.8 }); strokes(p, [[[22, 48], [34, 45]], [[78, 58], [94, 54]], [[50, 42], [60, 41]]], 1.2, '#9ae8e8', CLIP); for (const x of [18, 40, 62, 84, 104]) strokes(p, [[[x, 60 + (60 - Math.abs(x - 60)) * 0.1], [x + 1, 72]]], 1.2, '#7c8670', CLIP); };
  const pad = (p, x, y, r) => p.part('#58b048', g => { g.ellipse(x, y, r, r * 0.34, 0, 0.5, 6.5); g.lineTo(x, y); g.closePath(); }, { bevel: 2, light: 0.05 }), lily = (p, x, y, r) => { for (const [d, c] of [[1, '#f07ab8'], [0.7, '#ffb8d8']]) for (const a of [-2.7, -0.45, -2.2, -0.95, -1.57]) leaf(p, x, y, a, r * d, r * 0.26, c, { bevel: 2 }); p.ellipse(x, y - 1.6, r * 0.2, r * 0.2, '#ffe04a', { bevel: 1 }); };
  def('lilypond', { w: 120, h: 78, scale: 0.6 }, p => {
    basin(p); pad(p, 34, 52, 13); pad(p, 84, 48, 15); pad(p, 62, 58, 11); lily(p, 86, 46, 15); lily(p, 30, 50, 10); p.ellipse(61, 53, 7, 4.6, '#8cc83c', { bevel: 3 }); for (const s of [-1, 1]) { p.ellipse(61 + s * 3.6, 48, 2.6, 2.6, '#8cc83c', { bevel: 2 }); p.ellipse(61 + s * 3.8, 47.6, 1.2, 1.4, DARK, FLAT); p.ellipse(61 + s * 7, 56, 3, 1.8, '#74b030', { bevel: 1 }); } strokes(p, [[[57, 53], [61, 54.4], [65, 53]]], 1, '#3c6a1c');
  }, { w: 120, h: 100, scale: 0.78, draw(p) {
    // still watering
    p.with({ y: 22 }, () => { basin(p); pad(p, 88, 50, 14); pad(p, 26, 48, 10); lily(p, 90, 47, 13); }); p.tube([[52, 72], [50, 52], [54, 36]], 6.4, 4.6, '#7ab0b8', { bevel: 4, tex: cloth }); p.poly([[43, 74], [44, 56], [57, 55], [60, 74]], '#38508a', { bevel: 4, tex: cloth }); ring(p, 51, 73, 14, 3, 1.4, '#9ae8e8', FLAT); for (const k of [-4, -1, 2, 5]) p.limb(54 + k, 34, 53 + k, 29, 1.9, 1.6, '#7ab0b8', { bevel: 1 });
    p.with({ x: 58, y: 24, rot: 0.42 }, () => { p.poly([[-14, -8], [10, -8], [12, 12], [-16, 12]], '#d8a030', { bevel: 5, sheen: 0.7 }); ring(p, -2, -9, 11, 8, 2.6, '#d8a030', { a0: PI, a1: 2 * PI }); p.limb(10, 8, 28, -6, 2.8, 2, '#d8a030', { bevel: 2, sheen: 0.7 }); p.poly([[26, -9], [31, -12], [34, -2], [29, -1]], '#d8a030', { bevel: 2, sheen: 0.8 }); }); for (const [x, y, l] of [[91, 34, 9], [94, 31, 13], [88, 38, 8], [92, 50, 8], [96, 52, 6]]) p.limb(x, y, x + 1.6, y + l, 1, 1.2, '#a8ecf0', FLAT);
  } });
  def('pottingbench', { w: 116, h: 100, scale: 0.8 }, p => {
    for (const x of [12, 100]) p.rect(x - 3, 56, 7, 43, '#7e9a78', { bevel: 2, tex: woodV }); p.rect(10, 82, 96, 5, '#7e9a78', { bevel: 2, tex: woodH }); p.poly([[4, 50], [112, 50], [114, 58], [2, 58]], '#94b08a', { bevel: 3, tex: woodH }); for (const [x, w, h] of [[26, 10, 14], [48, 9, 12], [92, 9, 15]]) { pot(p, x, 82, w, h); if (x !== 48) p.with({ y: -h - 1 }, () => pot(p, x, 82, w * 0.9, h * 0.6)); } p.poly([[58, 66], [80, 64], [82, 82], [56, 82]], '#c0a878', { bevel: 6, tex: cloth }); strokes(p, [[[62, 72], [75, 71]]], 2, '#3c7c3c', CLIP);
    pot(p, 20, 50, 11, 15); for (const [a, l] of [[-2.2, 20], [-1.6, 26], [-1, 21]]) leaf(p, 20, 34, a, l, 4.6, '#58b03c'); pot(p, 46, 50, 9, 12); p.limb(46, 37, 45, 20, 1.2, 1, '#3f9440', { bevel: 1 }); leaf(p, 46, 32, -0.5, 9, 3, '#74bc42'); bloom(p, 45, 16, 9, '#ffd02e', { n: 7, eye: '#a8481e' }); pot(p, 70, 50, 9, 12); p.tube([[70, 37], [70, 28], [74, 22]], 1.2, 1, '#3f9440', { bevel: 1 }); bloom(p, 75, 19, 8, '#f0389a', { a: 0.4 });
    // seedlings, and a finger that took
    p.poly([[84, 44], [110, 44], [108, 51], [86, 51]], '#8a5a3c', { bevel: 2 }); p.ellipse(97, 44, 11, 2, '#4a2e20', FLAT); for (const x of [88, 92, 105]) { strokes(p, [[[x, 44], [x, 38]]], 1, '#74bc42'); leaf(p, x, 39, -2.4, 4.6, 1.5, '#8cd04a', { bevel: 1 }); leaf(p, x, 39, -0.7, 4.6, 1.5, '#8cd04a', { bevel: 1 }); } p.limb(98.4, 44, 98.4, 34, 2.4, 2, '#d8a88c', { bevel: 2 }); p.rect(97, 31.6, 3, 3, '#f4d8c8', FLAT);
  }, { w: 116, h: 88, scale: 0.68, draw: q => q.with({ y: 8 }, () => { const p = q;
    // compost. It is mostly leaves
    p.ellipse(28, 64, 13, 13, '#5a4a44', { bevel: 3 }); p.ellipse(28, 64, 8.4, 8.4, '#c8d0bc', { bevel: 2 }); p.ellipse(28, 64, 2.6, 2.6, '#5a4a44', { bevel: 1 }); p.limb(80, 44, 90, 78, 2.6, 2.2, '#8a3a2c', { bevel: 2 }); p.limb(74, 50, 82, 78, 2.4, 2, '#a84430', { bevel: 2 }); p.poly([[14, 26], [90, 26], [80, 58], [32, 58]], '#d05038', { bevel: 5, sheen: 0.4 }); p.limb(80, 40, 114, 30, 2.4, 2.4, '#9a6a44', { bevel: 2, tex: woodH });
    p.blob([[14, 27], [24, 14], [42, 10], [62, 12], [80, 18], [90, 27]], '#6a4630', { bevel: 6, tex: stone }); for (const [x, y, a, l, c] of [[26, 18, -2.4, 16, '#58b03c'], [36, 14, -1.9, 15, '#8ccc46'], [72, 18, -0.6, 17, '#58b03c'], [48, 14, -1.2, 14, '#3f9440'], [84, 25, -0.2, 14, '#8ccc46']]) leaf(p, x, y, a, l, 4, c); p.tube([[56, 18], [58, 8], [56, 3]], 3, 2.4, '#c8b89c', { bevel: 2 }); for (const [a, b] of [[51, -1], [55, -4], [59, -3]]) p.limb(56, 5, a, b + 2, 1.5, 1.1, '#c8b89c', { bevel: 1 }); bloom(p, 30, 22, 6.6, '#f0389a', { a: 0.2 }); bloom(p, 70, 22, 6, '#ffd02e', { n: 6, eye: '#c8501e' }); p.rect(13, 25, 78, 4, '#e0644a', { bevel: 2 });
  }) });
  def('sunlamp', { w: 84, h: 134, scale: 1.17, sh: 1, dx: 6 }, p => {
    p.poly([[22, 118], [50, 118], [54, 126], [18, 126]], IRONW, { bevel: 3 }); p.limb(36, 48, 36, 118, 2.4, 3.4, IRONW, { bevel: 3 }); for (const y of [58, 88, 112]) p.ellipse(36, y, 5.4, 3, IRONW, { bevel: 2 }); p.tube([[36, 82], [22, 76], [26, 66], [33, 72]], 1.4, 1, IRONW, { bevel: 1 }); p.tube([[36, 82], [50, 76], [46, 66], [39, 72]], 1.4, 1, IRONW, { bevel: 1 });
    // daylight, on a timer
    p.part('#ffd84a', g => { for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, k = i % 2 ? 21 : 33; i ? g.lineTo(36 + Math.cos(a) * k, 34 + Math.sin(a) * k) : g.moveTo(36 + Math.cos(a) * k, 34 + Math.sin(a) * k); } g.closePath(); }, { bevel: 2, sheen: 0.6 }); p.ellipse(36, 34, 21, 21, IRONW, { bevel: 3 }); p.ellipse(36, 34, 17.4, 17.4, '#ffe27a', { bevel: 9, sheen: 0.5 }); p.glow(36, 34, 0.5, '#c8b070', 34); p.glowPath('#b0964c', g => g.ellipse(36, 34, 17.4, 17.4, 0, 0, 7)); p.part('#ff9a6a', g => { for (const x of [24.6, 47.4]) { g.moveTo(x + 3, 38); g.ellipse(x, 38, 3, 2.2, 0, 0, 7); } }, FLAT);
    // it is cheerful on a timer as well
    p.part('#6a2a10', g => { g.lineWidth = 2; for (const x of [29.4, 42.6]) { g.moveTo(x - 3.4, 31.6); g.quadraticCurveTo(x, 26, x + 3.4, 31.6); } g.stroke(); return 'stroked'; }, FLAT); p.part('#6a2a10', g => { g.moveTo(25, 38); g.quadraticCurveTo(36, 52, 47, 38); g.closePath(); }, FLAT); p.rect(29, 39, 14, 2.4, '#fffaf0', FLAT); p.part('#58b03c', g => { g.lineWidth = 2; g.moveTo(34, 118); g.bezierCurveTo(26, 104, 46, 98, 36, 86); g.bezierCurveTo(30, 78, 42, 72, 38, 60); g.stroke(); return 'stroked'; }, { bevel: 1 }); for (const [x, y, a] of [[30, 106, -2.6], [42, 98, -0.5], [38, 86, 0.2], [32, 80, -2.8], [41, 70, -0.4]]) leaf(p, x, y, a, 9, 3, '#74bc42', { bevel: 2 }); bloom(p, 30, 94, 4.6, '#f0389a', { a: 0.3 });
  }, { w: 112, h: 122, scale: 1.08, sh: 1, dx: 14, draw(p) {
    p.poly([[28, 110], [56, 110], [60, 118], [24, 118]], IRONW, { bevel: 3 }); p.limb(42, 16, 42, 110, 2.4, 3.4, IRONW, { bevel: 3 }); for (const y of [50, 82, 104]) p.ellipse(42, y, 5.4, 3, IRONW, { bevel: 2 }); p.poly([[42, 2], [46, 12], [38, 12]], IRONW, { bevel: 2 }); for (const s of [-1, 1]) p.tube([[42, 26], [42 + s * 14, 12], [42 + s * 28, 14], [42 + s * 28, 24]], 2, 1.6, IRONW, { bevel: 2 });
    const globe = (x, y, r) => { p.poly([[x - 5, y - r - 4], [x + 5, y - r - 4], [x + 7, y - r + 2], [x - 7, y - r + 2]], '#7cb06a', { bevel: 2, sheen: 0.6 }); p.ellipse(x, y, r, r, '#fff4c8', { bevel: 5 }); p.glow(x, y, 0.5, '#d8d0a8', r * 2.1); p.glowPath('#c4b888', g => g.ellipse(x, y, r - 1.4, r - 1.4, 0, 0, 7)); p.glow(x, y, r * 0.4, '#e8dcb0'); }; globe(14, 38, 11); globe(70, 38, 11); globe(42, 40, 13); for (const [x, y] of [[62, 30], [8, 48]]) { p.ellipse(x, y, 3, 1.8, '#e8d8b0', { bevel: 1 }); p.ellipse(x + 3, y - 1, 2.4, 1.4, '#d8c898', { bevel: 1 }); }
  } });
  def('bigblooms', { w: 112, h: 108, scale: 0.92 }, p => {
    for (const [a, l, c] of [[-2.8, 44, '#2f7c3c'], [-0.35, 44, '#2f7c3c'], [-2.4, 46, '#3f9440'], [-0.8, 44, '#3f9440'], [-1.9, 40, '#58aa3c'], [-1.2, 42, '#58aa3c']]) leaf(p, 56, 104, a, l, 9, c, { bend: a < -1.57 ? -7 : 7 }); p.tube([[52, 104], [44, 70], [32, 42]], 2.4, 1.8, '#4aa03c', { bevel: 2 }); p.tube([[58, 104], [62, 64], [66, 30]], 2.4, 1.8, '#4aa03c', { bevel: 2 }); p.tube([[62, 104], [78, 80], [90, 62]], 2.2, 1.6, '#4aa03c', { bevel: 2 }); p.tube([[50, 104], [32, 92], [20, 82]], 2.2, 1.6, '#4aa03c', { bevel: 2 });
    bloom(p, 29, 36, 24, '#f0389a', { a: 0.25 }); p.tube([[29, 36], [34, 24], [42, 20]], 1.6, 1.2, '#ffe25a', { bevel: 1 }); dots(p, [[41, 17, 1.6], [45, 20, 1.6], [42, 22, 1.4]], '#fff2a0'); bloom(p, 70, 24, 21, '#ffcc28', { n: 7, a: 0.1, eye: '#b8481c' }); bloom(p, 92, 58, 16, '#ff7a34', { a: 0.6 }); bloom(p, 18, 80, 13, '#c84ae0', { n: 6, a: 0.2 }); leaf(p, 58, 104, -2.05, 30, 8, '#8ccc46', { bend: -5 }); leaf(p, 60, 104, -0.95, 30, 8, '#8ccc46', { bend: 5 }); p.ellipse(58, 103, 26, 4, '#5a3a2a', { bevel: 2, tex: rough });
  }, { w: 96, h: 112, scale: 0.96, draw(p) {
    // pitchers. One of them is still finishing
    for (const [a, l] of [[-2.7, 40], [-0.5, 40], [-2.1, 34], [-1, 34]]) leaf(p, 48, 108, a, l, 8, '#3f9440', { bend: a < -1.57 ? -6 : 6 }); const jug = (x, y, w, h, c, r, feet) => p.with({ x, y, rot: r }, () => { if (feet) for (const s of [-1, 1]) { p.limb(s * 3.6, -h + 2, s * 5, -h - 14, 3.2, 2.8, '#4a5a86', { bevel: 2 }); p.blob([[s * 2, -h - 14], [s * 3, -h - 22], [s * 9, -h - 23], [s * 10, -h - 17], [s * 7.4, -h - 13]], '#3a2a34', { bevel: 2 }); } p.blob([[-w * 0.4, 0], [-w, -h * 0.3], [-w * 0.86, -h * 0.8], [-w, -h], [w, -h], [w * 0.86, -h * 0.8], [w, -h * 0.3], [w * 0.4, 0]], c, { bevel: 7, sheen: 0.4, tex: (a, b) => (n1(a >> 1, b >> 2) > 0.45 ? -0.9 : 0) }); strokes(p, [[[-w * 0.3, -h * 0.9], [-w * 0.36, -h * 0.4], [0, -2]], [[w * 0.36, -h * 0.9], [w * 0.4, -h * 0.4], [2, -2]]], 1, '#c03060', CLIP); if (!feet) p.ellipse(0, -h, w * 0.9, w * 0.34, '#3a0c28', FLAT); ring(p, 0, -h, w, w * 0.4, 3, '#e83a7c', feet ? { a0: 0, a1: PI } : {}); if (!feet) p.blob([[-w * 0.7, -h - 3], [-w * 0.8, -h - w * 1.1], [0, -h - w * 1.5], [w * 0.8, -h - w * 1.1], [w * 0.5, -h - 4], [0, -h - 7]], c, { bevel: 4, light: 0.1 }); });
    jug(26, 96, 12, 40, '#c8dc58', -0.16); jug(72, 98, 11, 34, '#b8d44c', 0.18); jug(48, 106, 15, 52, '#e0e060', 0, 1); jug(18, 108, 7, 20, '#a8cc4c', -0.2); p.ellipse(48, 107, 34, 4.4, '#5a3a2a', { bevel: 2, tex: rough }); for (const [x, a] of [[24, -2.2], [70, -1], [40, -1.9]]) leaf(p, x, 106, a, 16, 4, '#74bc42');
  } });

  MD.PropLights = Object.assign(MD.PropLights || {}, {
    bigscope: [0.8, 1.8, 0.35, '#d8c8ff', 0.02], armillary: [0.6, 2.8, 0.8, '#c0a8ff', 0.03], fallenrock: [0.35, 2.8, 1, '#ffa860', 0.1], moonlamp: [0.85, 3.4, 0.7, '#e4d8ff', 0.02], sunlamp: [0.85, 4.2, 0.85, '#fff8dc', 0.01]
  });

  const memo = {}, parse = id => { if (DEFS[id]) return [id, 0]; const m = /^(.*?)(\d+)$/.exec(id); return m && DEFS[m[1]] ? [m[1], +m[2]] : null; };
  const was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get };
  Old.has = id => !!parse(String(id)) || was.has(id);
  Old.ids = () => was.ids().concat(Object.keys(DEFS));
  Old.variants = id => { const q = parse(String(id)); return q ? DEFS[q[0]].map((_, i) => (i ? q[0] + i : q[0])) : was.variants(id); };
  Old.frames = id => { const q = parse(String(id)); return q ? DEFS[q[0]][q[1] % DEFS[q[0]].length].n || 1 : was.frames(id); };
  Old.get = function (id, frame, flameColor) {
    const q = parse(String(id)); if (!q) return was.get.call(Old, id, frame, flameColor); const v = q[1] % DEFS[q[0]].length, d = DEFS[q[0]][v], n = d.n || 1, f = (((frame | 0) % n) + n) % n, k = [q[0], v, f].join('/');
    return memo[k] || (memo[k] = Object.assign(K.draw(d.w, d.h, p => d.sh ? p.with({ x: d.dx == null ? 14 : d.dx, y: d.w === 92 ? 9 : d.h === 134 ? 7 : 3 }, () => d.draw(p, f)) : d.draw(p, f)), { scale: d.scale, lift: d.lift || 0, frames: n }));
  };
})(typeof window !== 'undefined' ? window : globalThis);


/* ==================== who is met ====================
   The kit of body parts follows js/gfx/encounter-art-more.js, which keeps its own to itself. Locals are copied in from their sprites. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, A = MD.EncounterArt; if (!K || !A) return;
  const n1 = K.noise(17), n2 = K.noise(53);
  const stone = (x, y) => n1(x >> 1, y >> 1) * 0.6 + n2(x, y) * 0.3, rough = (x, y) => n1(x, y) * 0.7, cloth = (x, y) => n1(x >> 1, y >> 3) * 0.55, woodV = (x, y) => n2(x, y >> 3) * 0.75, woodH = (x, y) => n2(x >> 3, y) * 0.75;
  const INK = '#1c0f1c', BONE = '#e4d8bc', OLD = '#cbbd9c', IRON = '#5d5b66', STEEL = '#8d8b98', WOOD = '#6f4c34', STONE = '#7c7480', GOLD = '#dcae4e', PAPER = '#efe3cf', SKIN = '#c99a7c', GORE = '#8e2f35', RED = '#a3302c';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, ON = { bevel: 0, edge: false, dither: 0, clip: true };
  const dark = (c, t) => K.mix(c, '#140b16', t == null ? 0.35 : t);
  const S = (p, c, d, o) => p.part(c, new Path2D(d), o);
  const lines = (p, c, w, list, o) => p.part(c, g => { g.lineWidth = w; for (const l of list) l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); return 'stroked'; }, o || ON);
  const ring = (p, x, y, rx, ry, w, c, o) => p.part(c, g => { g.lineWidth = w; g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); return 'stroked'; }, Object.assign({ bevel: 2 }, o));

  /* ---------- a sprite that exists already, set down at x, y. cut: [left, top, right, bottom] of the part that is wanted ---------- */
  function stamp(p, s, x, y, cut) {
    if (!s) return; x = Math.round(x); y = Math.round(y); const [l, t, r, b] = cut || [0, 0, s.w, s.h], im = s.color.getContext('2d').getImageData(0, 0, s.w, s.h).data, D = p.data, g = p.g;
    for (let j = Math.max(t, -y); j < b && j + y < p.h; j++) for (let i = Math.max(l, -x); i < r && i + x < p.w; i++) {
      const k = (j * s.w + i) * 4, q = ((j + y) * p.w + i + x) * 4; if (im[k + 3] < 128) continue;
      if (im[k] === 20 && im[k + 1] === 11 && im[k + 2] === 22 && !D[q + 3]) continue;          // its outline: only where it lies over something, the kit draws the outer one
      D[q] = im[k]; D[q + 1] = im[k + 1]; D[q + 2] = im[k + 2]; D[q + 3] = 1;
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x + l, y + t, r - l, b - t); g.clip(); g.globalCompositeOperation = 'destination-out'; g.drawImage(s.color, x, y); g.globalCompositeOperation = 'source-over'; g.drawImage(s.glow, x, y); g.restore(); p.lit = true;
  }
  const local = (p, id, x, y, cut) => stamp(p, MD.Sprites && MD.Sprites.get(id, 'idle0'), x, y, cut);

  /* ---------- signs: capitals five pixels high and three wide, but for a few that need more ---------- */
  const FONT = { B: [6, 5, 6, 5, 6], K: [5, 5, 6, 5, 5], H: [5, 5, 7, 5, 5], M: [17, 27, 21, 17, 17], X: [5, 5, 2, 5, 5], 1: [2, 6, 2, 2, 7], Z: [7, 1, 2, 4, 7], 2: [6, 1, 2, 4, 7], 9: [7, 5, 7, 1, 6], A: [2, 5, 7, 5, 5], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], I: [7, 2, 2, 2, 7], L: [4, 4, 4, 4, 7], N: [9, 13, 11, 9, 9], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [17, 17, 21, 21, 10], Y: [5, 5, 2, 2, 2], 3: [7, 1, 3, 1, 7], 6: [7, 4, 7, 5, 7], 8: [7, 5, 7, 5, 7], T: [7, 2, 2, 2, 2] };
  const WIDE = { M: 5, N: 4, W: 5 }, word = (p, t, x, y, c, k) => { k = k || 1; p.part(c, g => { for (const ch of t) { const w = WIDE[ch] || 3; (FONT[ch] || []).forEach((row, j) => { for (let b = 0; b < w; b++) if (row & 1 << w - 1 - b) g.rect(x + b * k, y + j * k, k, k); }); x += (w + 1) * k; } }, FLAT); };

  /* ---------- parts of people ---------- */
  function skull(p, x, y, s, o) {
    o = o || {}; const c = o.c || BONE;
    p.with({ x, y, sx: s * (o.flip ? -1 : 1), sy: s, rot: o.rot || 0 }, () => {
      const j = o.open || 0; if (j) p.rect(-6, 5, 12, 4 + j, '#3a1420', FLAT);
      S(p, c, `M-7 ${5 + j} L-6.5 ${11 + j} Q0 ${15 + j} 6.5 ${11 + j} L7 ${5 + j} Q0 ${10 + j} -7 ${5 + j}Z`, { bevel: 3, dark: 0.15 });
      p.blob([[0, -13], [8, -11], [12, -3], [9, 4], [6, 9], [-6, 9], [-9, 4], [-12, -3], [-8, -11]], c, { bevel: 8 * s, tex: o.tex });
      p.ellipse(-4.6, 0, 3.4, 3.6, INK, FLAT); p.ellipse(4.6, 0, 3.4, 3.6, INK, FLAT); p.poly([[0, 3], [1.9, 6.6], [-1.9, 6.6]], INK, FLAT);
      lines(p, '#6b4d48', 1, [-3.6, -1.2, 1.2, 3.6].map(u => [[u, 7.6], [u, 9.6]]));
      if (o.eyes) { p.glow(-4.6, 0.4, 1.5, o.eyes, 6); p.glow(4.6, 0.4, 1.5, o.eyes, 6); }
    });
  }
  /* look, up: where the eyes point. shut: they do not. */
  function face(p, x, y, s, o) {
    o = o || {}; const c = o.c || SKIN;
    p.with({ x, y, sx: s, sy: s, rot: o.rot || 0 }, () => {
      p.ellipse(-11.5, 1, 2.6, 3.8, c, { bevel: 2 }); p.ellipse(11.5, 1, 2.6, 3.8, c, { bevel: 2 });
      p.blob([[0, -13], [8, -11], [11, -2], [9, 7], [4, 13], [-4, 13], [-9, 7], [-11, -2], [-8, -11]], c, { bevel: 8 * s });
      const q = o.sad ? 1.4 : 0, r = o.cross ? 1.6 : 0; lines(p, o.brow || dark(c, 0.55), 1.6, [[[-8, -3.4 + q - r], [-3, -4 - q * 0.7 + r]], [[8, -3.4 + q - r], [3, -4 - q * 0.7 + r]]]);
      if (o.shut) lines(p, INK, 1.4, [[[-7, 0], [-4.6, 1.2], [-2.6, 0]], [[7, 0], [4.6, 1.2], [2.6, 0]]]);
      else for (const u of [-4.8, 4.8]) { p.ellipse(u, 0, 2.6, 2.1, PAPER, FLAT); p.rect(u - 1 + (o.look || 0), -1.2 + (o.up || 0), 2.2, 2.4, INK, FLAT); }
      p.poly([[-0.6, -1], [1.4, -1], [2.6, 4.6], [-1.6, 4.8]], c, { bevel: 2, light: 0.3, edge: false }); lines(p, dark(c, 0.5), 1, [[[-1.6, 5], [2.4, 5]]]);
      if (o.grin) { S(p, INK, 'M-5 7.4 Q0 11.4 5 7.4 Q0 9 -5 7.4Z', FLAT); p.rect(-3, 8, 6, 1, PAPER, FLAT); } else lines(p, dark(c, 0.65), 1.4, [o.sad ? [[-3.4, 9.6], [0, 8.4], [3.4, 9.6]] : [[-3.4, 8.8], [0, 9], [3.6, 8.4]]]);
    });
  }
  const fist = (p, x, y, c, r) => { p.ellipse(x, y, r || 4.4, (r || 4.4) * 0.9, c || SKIN, { bevel: 3 }); lines(p, dark(c || SKIN, 0.5), 1, [[[x - 1.6, y + 1], [x - 1.6, y + 3]], [[x + 1.2, y + 1], [x + 1.2, y + 3]]]); };
  const arm = (p, a, b, c, r, col) => { p.limb(a[0], a[1], b[0], b[1], r, r * 0.92, col, { bevel: 5, tex: cloth }); p.limb(b[0], b[1], c[0], c[1], r * 0.92, r * 0.82, col, { bevel: 5, tex: cloth, light: 0.08 }); };
  function candle(p, x, y, w, h, o) { o = o || {}; const f = o.f || '#ffcf7a'; p.rect(x - w / 2, y - h, w, h, o.c || '#e2d2ae', { bevel: Math.min(3, w / 2) }); p.ellipse(x, y, w * 0.8 + 1, 2, o.c || '#e2d2ae', { bevel: 1 }); p.glow(x, y - h - 5, 1, f, 12); p.glowPath(K.mix(f, '#c0401c', 0.4), g => { g.moveTo(x - 2.6, y - h); g.quadraticCurveTo(x - 3.4, y - h - 5, x, y - h - 11); g.quadraticCurveTo(x + 3.4, y - h - 5, x + 2.6, y - h); }); p.glowPath('#fff3cf', g => g.ellipse(x, y - h - 3, 1.3, 2.8, 0, 0, 7)); }
  const openBook = (p, x, y, s, c) => p.with({ x, y, sx: s, sy: s }, () => { p.poly([[-20, -5], [0, -1], [20, -5], [23, 7], [0, 10], [-23, 7]], c, { bevel: 2 }); p.poly([[-18, -6], [0, -2], [0, 7], [-20, 4]], PAPER, { bevel: 2 }); p.poly([[18, -6], [0, -2], [0, 7], [20, 4]], '#e2d6ba', { bevel: 2 }); lines(p, '#6a5a5a', 1, [-2, 1].flatMap(v => [[[-15, v - 1], [-4, v + 2]], [[4, v + 2], [15, v - 1]]])); });
  const SILVER = '#bcc0d8', MUST = '#d09a34', NIGHT = '#2c2070', LEAF = '#4ca03c', PINK = '#ee3c98', YEL = '#ffcf32', TWEED = '#7a7448', PI = Math.PI;
  const star5 = (g, x, y, r) => { for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * 0.45 : r; i ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
  const spark = (p, x, y, r, c) => { p.part(c || '#ffe8a8', g => star5(g, x, y, r), { bevel: 1 }); p.glow(x, y, r * 0.3, '#fff4d0', r * 2.4); };
  const leaf = (p, x, y, a, l, w, c, b) => p.with({ x, y, rot: a }, () => { b = b || 0; p.part(c, g => { g.moveTo(0, 0); g.bezierCurveTo(l * 0.25, -w * 1.3, l * 0.7, -w * 1.1 + b, l, b); g.bezierCurveTo(l * 0.65, w * 1.1 + b, l * 0.25, w * 1.2, 0, 0); g.closePath(); }, { bevel: 3, sheen: 0.3 }); lines(p, K.mix(c, '#f4f8b0', 0.42), 1, [[[1, 0], [l * 0.55, b * 0.35], [l * 0.92, b]]], FLAT); });
  const petals = (p, x, y, r, c, n, eye) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + 0.3; p.with({ x: x + Math.cos(a) * r * 0.54, y: y + Math.sin(a) * r * 0.54, rot: a }, () => p.ellipse(0, 0, r * 0.56, r * 0.42, c, { bevel: 3 })); } p.ellipse(x, y, r * 0.27, r * 0.27, eye || '#ffe25a', { bevel: 2 }); };
  const rose = (p, x, y, r, c) => { for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + 0.2; p.ellipse(x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.5, r * 0.56, r * 0.5, i % 2 ? c : K.mix(c, '#ffffff', 0.1), { bevel: 5 }); } p.ellipse(x, y, r * 0.68, r * 0.62, c, { bevel: 6, light: 0.12 }); p.part(dark(c, 0.42), g => { g.lineWidth = 1.8; for (const [q, a, b] of [[0.54, 0.4, 3.4], [0.36, 2.8, 6], [0.18, 0, 4.6]]) { g.moveTo(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q); g.arc(x, y, r * q, a, b); } g.stroke(); return 'stroked'; }, ON); };
  const straw = (x, y) => ((x * 2 + y + 400) % 5 < 2 ? -0.5 : 0.1);

  const DEFS = {}, def = (id, w, h, scale, draw) => { DEFS[id] = { w, h, scale, draw }; };

  /* 20 The Sunken Observatory */
  def('eyepiece', 130, 126, 1.14, p => {
    // the far end is in the rock, and has been for some time
    S(p, '#5a4c84', 'M2 6 L20 0 L46 4 L56 20 L48 40 L30 48 L10 42 L0 26Z', { bevel: 8, tex: stone }); for (const [x, y, r] of [[14, 48, 6], [40, 50, 5], [54, 34, 4]]) p.poly([[x - r, y + 3], [x - 2, y - r], [x + r, y], [x + 3, y + r]], '#6c5e98', { bevel: 2 }); lines(p, '#33285a', 1.4, [[[8, 20], [18, 16], [22, 8]], [[42, 12], [46, 24], [40, 36]], [[14, 34], [22, 40]]]);
    for (const [x, d] of [[-34, 0], [26, 0.1], [-6, 0.2]]) { p.limb(72, 68, 72 + x, 120, 3.6, 2.8, '#7a5a86', { bevel: 3, tex: woodV, dark: d }); p.ellipse(72 + x, 121, 5, 3, SILVER, { bevel: 2, sheen: 0.8 }); }
    p.with({ x: 28, y: 22, rot: 0.6 }, () => { p.poly([[-4, -8], [38, -14], [38, 14], [-4, 8]], '#8d86c8', { bevel: 12, sheen: 0.8 }); p.poly([[36, -18], [76, -23], [76, 23], [36, 18]], SILVER, { bevel: 18, sheen: 0.9 }); for (const [x, r] of [[14, 12], [36, 20], [58, 22.6]]) p.rect(x, -r, 5, r * 2, GOLD, { bevel: 3, sheen: 1 }); p.limb(2, -15, 34, -21, 2.4, 3, SILVER, { bevel: 2, sheen: 0.9 }); });
    // and this is the end you are supposed to use
    p.ellipse(90, 65, 31, 31, '#4a4478', { bevel: 5 }); ring(p, 90, 65, 28, 28, 6, GOLD, { bevel: 3, sheen: 1 }); ring(p, 90, 65, 24, 24, 4, SILVER, { bevel: 2, sheen: 1 }); p.ellipse(90, 65, 21.6, 21.6, '#f4ece4', { bevel: 14, sheen: 0.7 }); lines(p, '#d8485a', 1, [[[70, 60], [77, 62], [80, 58]], [[72, 74], [79, 71]], [[110, 60], [103, 63]], [[107, 75], [101, 71], [99, 74]], [[88, 85], [89, 79]]]);
    p.ellipse(86, 67, 11.6, 11.6, '#7a3ae0', { bevel: 3 }); lines(p, '#c8a0ff', 1, Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 2 * PI; return [[86 + Math.cos(a) * 6, 67 + Math.sin(a) * 6], [86 + Math.cos(a) * 10.6, 67 + Math.sin(a) * 10.6]]; })); p.glow(86, 67, 6, '#c090ff', 22); p.glowPath('#1c0c34', g => g.ellipse(86, 67, 4.6, 5.6, 0, 0, 7)); p.glowPath('#ffffff', g => g.ellipse(82, 62, 2.4, 2, 0, 0, 7));
    S(p, '#b88cb0', 'M68.4 64 A21.6 21.6 0 0 1 111.6 64 Q104 52 90 53 Q76 53 68.4 64Z', { bevel: 5, tex: rough }); S(p, '#a87ca4', 'M70 73 Q88 88 110 73 A21.6 21.6 0 0 1 70 73Z', { bevel: 3, tex: rough }); lines(p, INK, 1.4, [[[68.6, 64], [76, 56], [90, 53], [104, 56], [111.4, 64]], [[74, 57], [70, 51]], [[82, 54], [80, 47]], [[91, 53], [92, 46]], [[100, 54], [104, 48]], [[107, 59], [112, 54]]], FLAT);
    // a stool, moved up
    p.ellipse(104, 105, 16, 4.6, '#8a4a5c', { bevel: 3 }); for (const [x, d] of [[93, -3], [114, 3], [104, 0]]) p.limb(x, 108, x + d, 122, 2.2, 1.8, WOOD, { bevel: 2, tex: woodV });
  });
  def('starclerk', 124, 126, 1.12, p => {
    const SK = '#d8b8a0'; for (const [x, y, r, l] of [[14, 30, 7, 1], [110, 26, 6, 1], [104, 48, 4.4, 1], [22, 54, 4, 1]]) { lines(p, SILVER, 1, [[[x, 0], [x, y - r]]], FLAT); spark(p, x, y, r); p.poly([[x + 2, y + r], [x + 10, y + r + 1], [x + 9, y + r + 7], [x + 1, y + r + 6]], PAPER, { bevel: 1 }); }
    S(p, MUST, 'M36 86 Q32 56 48 50 L76 50 Q92 56 88 86Z', { bevel: 9, tex: cloth }); p.poly([[52, 51], [62, 64], [72, 51]], PAPER, { bevel: 2 }); p.poly([[58, 57], [66, 57], [64, 72], [60, 72]], '#5a3a8c', { bevel: 2 });
    // one eye, and all of it on the ledger
    for (const s of [-1, 1]) p.ellipse(62 + s * 18, 32, 4, 6, SK, { bevel: 3 }); p.blob([[44, 28], [50, 14], [62, 10], [74, 14], [80, 28], [77, 42], [70, 51], [54, 51], [47, 42]], SK, { bevel: 9, tex: rough }); for (const s of [-1, 1]) S(p, '#e4e0ea', `M${62 + s * 13} 40 Q${62 + s * 24} 40 ${62 + s * 21} 24 Q${62 + s * 16} 28 ${62 + s * 13} 40Z`, { bevel: 3, tex: cloth }); ring(p, 62, 32, 13, 13, 4, SILVER, { sheen: 1 }); p.ellipse(62, 32, 11, 11, '#f6eee6', { bevel: 7, sheen: 0.7 }); lines(p, '#d8485a', 1, [[[52, 28], [56, 30]], [[72, 28], [68, 31]], [[53, 38], [57, 36]]]); p.ellipse(61, 35, 5.6, 5.6, '#7a3ae0', { bevel: 2 }); p.glow(61, 35, 2.4, '#7a58b0', 10); p.ellipse(61, 35.4, 2.4, 2.8, '#1c0c34', FLAT); lines(p, dark(SK, 0.6), 1.6, [[[56, 48], [62, 47], [68, 48.6]]]); S(p, '#3f8a5c', 'M40 20 Q62 8 84 20 L82 25 Q62 15 42 25Z', { bevel: 2, sheen: 0.6 }); p.rect(44, 13, 36, 5, dark('#3f8a5c', 0.3), { bevel: 2 });
    arm(p, [42, 60], [28, 74], [40, 84], 6, MUST); arm(p, [82, 60], [98, 70], [88, 80], 6, MUST);
    p.poly([[12, 86], [112, 86], [118, 96], [6, 96]], '#7e5a80', { bevel: 3, tex: woodH }); p.poly([[8, 96], [116, 96], [114, 126], [10, 126]], '#6a4a6e', { bevel: 4, tex: woodV }); p.rect(26, 101, 72, 19, NIGHT, { bevel: 2 }); word(p, 'STARS', 31, 106, '#ffe8a8', 2); word(p, '9', 78, 106, '#b8b0f0', 2); word(p, '8', 88, 106, '#f4f0ff', 2);
    lines(p, '#ff5040', 1.6, [[[75, 117], [86, 105]]], ON); openBook(p, 58, 84, 1.1, '#8a3a50'); fist(p, 38, 84, SK); fist(p, 86, 82, SK); p.with({ x: 86, y: 80, rot: 0.5 }, () => { p.limb(0, 5, 0, -8, 0.9, 0.9, INK, { bevel: 0 }); S(p, '#f4f0fa', 'M-1 -4 Q-7 -16 1 -30 Q8 -18 1 -4Z', { bevel: 2, tex: cloth }); }); candle(p, 106, 90, 5, 14); p.rect(16, 79, 10, 10, '#3a2a60', { bevel: 3, sheen: 0.7 });
  });
  def('horoscope', 136, 126, 1.16, p => {
    local(p, 'observatory_orrery', 0, 0);
    // two boxes. It has plenty of lead left
    p.with({ x: 36, y: 104 }, () => { p.poly([[-29, -20], [29, -20], [30, 21], [-30, 21]], WOOD, { bevel: 2, tex: woodH }); p.poly([[-26, -17], [26, -17], [27, 18], [-27, 18]], PAPER, { bevel: 1 }); ring(p, -12, -4, 11, 10, 1.4, '#5a3a9c', ON); ring(p, -12, -4, 6, 5.4, 1.2, '#5a3a9c', ON); lines(p, '#5a3a9c', 1, [[[-23, -4], [-1, -4]], [[-12, -14], [-12, 6]], [[-20, -11], [-4, 3]], [[-4, -11], [-20, 3]]]); p.part('#e0483c', g => star5(g, -7, -9, 3), ON); word(p, 'BORN', 4, -14, INK); word(p, 'DIED', 5, -2, RED); lines(p, INK, 1, [[[5, -6], [23, -6]], [[5, 6], [23, 6]], [[5, 6], [5, 3]], [[23, 6], [23, 3]]]); lines(p, '#8a7a70', 1, [[[-22, 11], [20, 11]], [[-22, 14], [8, 14]]]); });
    p.tube([[72, 86], [88, 96], [84, 106], [74, 100]], 2.6, 2.2, SILVER, { bevel: 2, sheen: 1 }); for (const [x, y] of [[88, 96], [74, 100]]) p.ellipse(x, y, 3.4, 3.4, GOLD, { bevel: 2, sheen: 1 }); p.with({ x: 70, y: 98, rot: 0.9 }, () => { p.rect(-2.4, -22, 5, 22, '#e8a02c', { bevel: 2 }); p.rect(-2.4, -26, 5, 5, '#e87a8c', { bevel: 1 }); p.poly([[-2.4, 0], [2.6, 0], [0, 7]], '#f0d8b0', { bevel: 1 }); p.poly([[-1, 4], [1, 4], [0, 8]], INK, FLAT); });
  });
  def('comedown', 128, 122, 0.98, p => {
    for (let i = 0; i < 11; i++) { const a = PI + i / 10 * PI, x = 64 + Math.cos(a) * 54, y = 98 + Math.sin(a) * 15; p.poly([[x - 8, y + 5], [x - 5, y - 7 - (i % 3) * 3], [x + 5, y - 5], [x + 9, y + 6]], i % 2 ? '#7a70ac' : '#625894', { bevel: 2, tex: rough }); } p.ellipse(64, 104, 58, 16, '#3a3064', { bevel: 3, tex: stone }); p.glow(64, 92, 0.5, '#ff9a40', 46);
    local(p, 'observatory_star', 6, -6, [0, 0, 116, 97]);
    // feet out in front. It has had a long day
    for (const s of [-1, 1]) { p.limb(64 + s * 18, 88, 64 + s * 32, 104, 8, 6.4, '#eeb03c', { bevel: 6, tex: rough }); p.ellipse(64 + s * 34, 106, 8, 7, '#c8842c', { bevel: 4 }); lines(p, '#ff8a30', 1.6, [[[64 + s * 22, 90], [64 + s * 27, 97]]]); }
    for (let i = 0; i < 8; i++) { const x = 8 + i * 16, y = 112 + Math.sin(i / 7 * PI) * 5; p.poly([[x - 9, y + 5], [x - 5, y - 6 - (i % 3) * 2], [x + 5, y - 4], [x + 9, y + 5]], i % 2 ? '#6c6298' : '#8278b4', { bevel: 3, tex: rough }); }
    // the last one's pony, what there was of it
    p.part('#c4c8d8', g => { g.lineWidth = 4; g.arc(108, 92, 8, 2.4, 7.1); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 1 }); for (const a of [2.9, 3.9, 4.71, 5.5, 6.5]) p.px(108 + Math.cos(a) * 8, 92 + Math.sin(a) * 8, INK, 1, 1); p.tube([[116, 112], [122, 100], [117, 92]], 3, 1.4, '#6a4430', { bevel: 2, tex: woodV });
  });

  /* 21 The Glasshouse */
  def('produceshow', 134, 126, 1.12, p => {
    // bunting: they do make an effort
    lines(p, '#e8ede0', 1.2, [[[0, 6], [34, 14], [67, 6], [100, 14], [134, 6]]], FLAT); [[10, 9], [26, 13], [43, 12], [59, 8], [76, 8], [92, 12], [109, 12], [125, 8]].forEach(([x, y], i) => p.poly([[x - 6, y], [x + 6, y], [x, y + 12]], [PINK, YEL, '#48b0c8', '#8cd04a'][i % 4], { bevel: 1 }));
    S(p, TWEED, 'M40 86 Q36 56 52 50 L82 50 Q98 56 94 86Z', { bevel: 9, tex: (x, y) => ((x % 7 < 1) || (y % 7 < 1) ? -0.7 : 0) + n1(x, y) * 0.4 }); p.poly([[56, 51], [67, 68], [78, 51]], PAPER, { bevel: 2 }); p.poly([[63, 56], [71, 56], [70, 70], [64, 70]], '#b0244c', { bevel: 2 }); skull(p, 67, 35, 1.24, { rot: -0.05 }); S(p, '#b87838', 'M67 41 Q58 37 48 46 Q58 50 67 45 Q76 50 86 46 Q76 37 67 41Z', { bevel: 3, tex: woodH }); S(p, '#4a3a3c', 'M44 24 Q67 16 90 24 L88 28 Q67 21 46 28Z', { bevel: 2, sheen: 0.5 }); S(p, '#4a3a3c', 'M52 23 Q52 8 67 8 Q82 8 82 23 Q67 18 52 23Z', { bevel: 5, sheen: 0.5 }); ring(p, 72, 35, 5.4, 5.4, 1.6, GOLD, { sheen: 1 }); petals(p, 88, 62, 5, PINK, 5);
    arm(p, [90, 58], [108, 62], [106, 46], 6, TWEED); fist(p, 106, 42, BONE); arm(p, [44, 58], [28, 68], [36, 80], 6, TWEED);
    // red, and still going begging
    p.with({ x: 108, y: 34 }, () => { for (const s of [-1, 1]) p.poly([[s, 5], [s * 7, 4], [s * 10, 24], [s * 5, 21], [s * 2, 25]], '#d8283c', { bevel: 2 }); p.part('#e83448', g => { for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, k = i % 2 ? 9 : 12; i ? g.lineTo(Math.cos(a) * k, Math.sin(a) * k) : g.moveTo(Math.cos(a) * k, Math.sin(a) * k); } g.closePath(); }, { bevel: 3 }); p.ellipse(0, 0, 7.4, 7.4, PAPER, { bevel: 2 }); word(p, '1', -3, -5, RED, 2); });
    for (const x of [16, 118]) { p.limb(x, 96, x - 6, 124, 2.6, 2.4, WOOD, { bevel: 2 }); p.limb(x, 96, x + 7, 124, 2.6, 2.4, WOOD, { bevel: 2 }); } p.poly([[8, 82], [126, 82], [132, 92], [2, 92]], '#f4f6ec', { bevel: 2 }); S(p, '#e4eadc', 'M2 92 L132 92 L130 106 Q116 112 104 106 Q86 112 67 106 Q48 112 30 106 Q16 112 4 106Z', { bevel: 4, tex: cloth }); for (let x = 8; x < 130; x += 12) p.rect(x, 93, 5, 13, '#6cb84c', ON);
    const leek = (x, y, l) => { for (const [a, w] of [[-2.5, 13], [-2, 16], [-1.57, 17], [-1.1, 16], [-0.6, 13]]) leaf(p, x, y - l, a, w, 3.4, a < -1.6 ? LEAF : '#3a8448', a < -1.6 ? -3 : 3); p.limb(x, y - l, x, y - 3, 3.6, 4, '#d8f0b0', { bevel: 3 }); p.limb(x, y - l * 0.5, x, y - 3, 3.8, 4.4, '#fbfbec', { bevel: 3 }); lines(p, '#d8c8a0', 1, [[[x - 2, y], [x - 4, y + 4]], [[x, y], [x, y + 5]], [[x + 2, y], [x + 4, y + 4]]], FLAT); }; leek(13, 82, 22); leek(27, 84, 17); leek(118, 84, 20);
    for (const [x, y, c] of [[78, 84, '#c86a34'], [90, 85, '#d88a3c'], [84, 77, '#c86a34']]) { p.ellipse(x, y, 6.6, 6, c, { bevel: 5, sheen: 0.6 }); p.limb(x, y - 6, x + 1, y - 10, 1.2, 0.8, '#d8b070', { bevel: 1 }); } for (const x of [44, 64, 104]) { p.poly([[x - 5, 84], [x + 6, 84], [x + 7, 91], [x - 6, 91]], PAPER, { bevel: 1 }); lines(p, RED, 1, [[[x - 2, 87], [x + 4, 87]]]); }
    p.ellipse(54, 82, 8, 3, '#d8e8f0', { bevel: 1 }); p.ellipse(52, 79, 3.4, 3, '#e04848', { bevel: 2, sheen: 0.6 }); p.ellipse(57, 79.6, 3, 2.8, '#e04848', { bevel: 2, sheen: 0.6 }); fist(p, 37, 82, BONE);
  });
  def('centuryplant', 136, 132, 1.2, p => {
    // the event itself
    for (const [a, l, c] of [[-2.95, 54, '#2f7c4c'], [-0.2, 54, '#2f7c4c'], [-2.6, 50, '#3f9450'], [-0.55, 50, '#3f9450']]) leaf(p, 68, 94, a, l, 11, c, a < -1.57 ? -8 : 8); p.limb(68, 100, 68, 66, 7, 9, '#7ab848', { bevel: 6, sheen: 0.3 });
    p.blob([[68, 2], [78, 14], [94, 34], [98, 54], [88, 70], [68, 77], [48, 70], [38, 54], [42, 34], [58, 14]], '#d03a80', { bevel: 16, sheen: 0.4, tex: woodV }); for (const d of [-1, 1]) { S(p, '#e85a9c', `M68 4 Q${68 + d * 38} 34 ${68 + d * 26} 70 Q${68 + d * 8} 76 ${68 + d * 3} 70 Q${68 + d * 16} 36 68 4Z`, { bevel: 7, tex: woodV, dark: d > 0 ? 0.14 : 0 }); lines(p, '#8a1c58', 1.2, [[[68 + d * 8, 18], [68 + d * 19, 40], [68 + d * 16, 68]], [[68 + d * 13, 24], [68 + d * 25, 44], [68 + d * 22, 66]]]); } p.glowPath('#ffe070', g => { g.moveTo(68, 10); g.quadraticCurveTo(76, 40, 70, 68); g.lineTo(66, 68); g.quadraticCurveTo(61, 40, 68, 10); }); p.glow(68, 42, 1, '#ffd860', 28); S(p, '#7ab848', 'M44 62 Q46 78 68 80 Q90 78 92 62 Q88 72 80 68 Q76 78 68 70 Q60 78 56 68 Q48 72 44 62Z', { bevel: 4, sheen: 0.3 });
    // and the house, which is full
    const chair = (x, y, d) => { for (const u of [-7, 7]) p.limb(x + u, y, x + u * 1.15, y + 20, 1.7, 1.5, '#e8ede0', { bevel: 1 }); p.rect(x - 9, y - 1, 18, 4, '#e8ede0', { bevel: 2 }); }, sit = (x, y, c, o) => { chair(x, y); S(p, c, `M${x - 10} ${y} Q${x - 13} ${y - 24} ${x - 5} ${y - 27} L${x + 5} ${y - 27} Q${x + 13} ${y - 24} ${x + 10} ${y}Z`, { bevel: 6, tex: cloth }); for (const u of [-1, 1]) { p.limb(x + u * 5, y, x + u * 6, y + 15, 3.4, 2.6, dark(c, 0.25), { bevel: 2 }); p.ellipse(x + u * 7, y + 18, 4.6, 2.6, '#4a3440', { bevel: 2 }); } skull(p, x + (o.dx || 0), y - 36 + (o.dy || 0), 0.82, { rot: o.rot || 0, flip: o.flip }); };
    sit(16, 98, '#48689c', { rot: 0.12 }); sit(120, 98, '#8a5a3c', { rot: 0.5, dx: 4, dy: 4 }); sit(38, 108, '#a8447c', { rot: 0.1 }); S(p, '#f0d060', 'M22 66 Q38 58 54 66 L52 70 Q38 65 24 70Z', { bevel: 2, tex: straw }); S(p, '#f0d060', 'M29 65 Q30 55 38 55 Q46 55 47 65 Q38 61 29 65Z', { bevel: 3, tex: straw }); petals(p, 46, 63, 4.6, '#48b0c8', 5); sit(98, 108, '#4a7a50', { rot: -0.1 }); p.rect(89, 52, 18, 10, '#3a2c40', { bevel: 3, sheen: 0.5 }); p.rect(84, 61, 28, 3.4, '#3a2c40', { bevel: 1, sheen: 0.5 });
    for (const [x, y] of [[118, 48], [125, 42], [131, 34]]) word(p, 'Z', x, y, PAPER, 1); p.poly([[33, 89], [45, 88], [46, 98], [34, 99]], PAPER, { bevel: 1 }); p.part(PINK, g => g.ellipse(39, 93, 2.6, 3, 0, 0, 7), ON);
    // yours
    chair(68, 110); p.part('#e8ede0', g => { g.lineWidth = 2.6; g.moveTo(59, 110); g.lineTo(59, 90); g.quadraticCurveTo(68, 80, 77, 90); g.lineTo(77, 110); g.moveTo(68, 85); g.lineTo(68, 110); g.stroke(); return 'stroked'; }, { bevel: 1 }); p.poly([[61, 98], [76, 98], [76, 106], [61, 106]], PAPER, { bevel: 1 }); word(p, 'YOU', 63, 99.6, RED, 1);
  });
  def('lilyhat', 136, 104, 0.9, p => {
    p.ellipse(68, 80, 66, 20, '#b8beaa', { bevel: 6, tex: stone }); p.ellipse(68, 72, 66, 20, '#dfe4d0', { bevel: 3, tex: stone }); p.ellipse(68, 72, 58, 15.6, '#1f7a8c', { bevel: 2, sheen: 0.8 }); for (const x of [14, 36, 58, 80, 102, 124]) lines(p, '#7c8670', 1.2, [[[x, 84 + (60 - Math.abs(x - 68)) * 0.13], [x + 1, 100]]]); ring(p, 62, 75, 34, 8, 1.4, '#9ae8e8', FLAT); ring(p, 62, 75, 26, 5.6, 1.2, '#5cc0cc', FLAT);
    const pad = (x, y, r) => p.part('#58b048', g => { g.ellipse(x, y, r, r * 0.34, 0, 0.5, 6.5); g.lineTo(x, y); g.closePath(); }, { bevel: 2 }), lily = (x, y, r) => { for (const [k, c] of [[1, '#f07ab8'], [0.72, '#ffb8d8']]) for (const a of [-2.7, -0.45, -2.2, -0.95, -1.57]) leaf(p, x, y, a, r * k, r * 0.27, c); p.ellipse(x, y - 1.6, r * 0.2, r * 0.2, YEL, { bevel: 1 }); }; pad(24, 70, 11); lily(25, 68, 11); pad(98, 66, 10);
    // still pouring. It is about the principle
    p.tube([[104, 74], [106, 58], [102, 46]], 6, 4.6, '#8cbcc4', { bevel: 4 }); p.with({ x: 100, y: 34, rot: 0.3 }, () => { ring(p, 0, -10, 10, 8, 2.8, '#d84a3c', { sheen: 0.8 }); p.poly([[-12, -7], [11, -7], [13, 13], [-14, 13]], '#d84a3c', { bevel: 5, sheen: 0.7 }); p.rect(-13, 0, 25, 2.4, '#f0a090', ON); p.limb(11, 8, 25, -7, 2.8, 2, '#d84a3c', { bevel: 2, sheen: 0.7 }); p.poly([[22, -10], [27, -13], [30, -4], [26, -2]], '#d84a3c', { bevel: 2, sheen: 0.8 }); }); for (const u of [-1, 1, 3]) p.limb(98 + u * 3, 44, 97 + u * 3, 48, 2, 1.8, '#8cbcc4', { bevel: 1 }); for (const [x, y, h] of [[126, 36, 14], [129, 34, 24], [126, 56, 12], [130, 63, 8]]) p.limb(x, y, x + 1, y + h, 1, 1.2, '#a8ecf4', FLAT);
    // as much of him as is up
    p.blob([[44, 76], [42, 60], [50, 50], [74, 50], [82, 60], [80, 76], [62, 79]], '#8cbcc4', { bevel: 8, tex: rough, sheen: 0.5 }); for (const s of [-1, 1]) { p.ellipse(62 + s * 9.4, 63, 6, 5.6, '#5a8494', { bevel: 1 }); p.ellipse(62 + s * 9.4, 63, 5, 4.8, '#f0fbe8', { bevel: 3, sheen: 0.8 }); p.glow(62 + s * 9.4 + 1, 64, 1.5, '#c8ff6a', 7); p.ellipse(62 + s * 9.4 + 1, 64, 1, 1.3, INK, FLAT); } p.ellipse(62, 70, 4.6, 4, '#a8d0d0', { bevel: 3, sheen: 0.6 }); S(p, '#1f7a8c', 'M36 75 Q62 71 88 75 Q86 82 62 83 Q38 82 36 75Z', { bevel: 1, sheen: 0.8, edge: false }); lines(p, '#9ae8e8', 1.2, [[[42, 76], [62, 74], [82, 76]]], FLAT); for (const [x, y, r] of [[56, 79, 1.6], [62, 78, 2.2], [68, 80, 1.4]]) ring(p, x, y, r, r, 1, '#d8fbff', FLAT);
    S(p, '#e8c050', 'M22 56 Q40 42 62 42 Q86 42 102 56 Q84 61 62 55 Q40 61 22 56Z', { bevel: 4, tex: straw }); S(p, '#e8c050', 'M40 49 Q40 24 52 21 L72 21 Q84 24 84 49 Q62 56 40 49Z', { bevel: 8, tex: straw }); lines(p, '#3c4c80', 4.6, [[[40, 44], [50, 48], [62, 49.6], [74, 48], [84, 44]]]);
    p.ellipse(56, 20, 7.4, 5, '#8cd040', { bevel: 4, sheen: 0.5 }); for (const s of [-1, 1]) { p.ellipse(56 + s * 4, 14.6, 3, 3, '#8cd040', { bevel: 2 }); p.ellipse(56 + s * 4.2, 14.4, 1.5, 1.6, INK, FLAT); p.ellipse(56 + s * 8, 24, 3.6, 2, '#74b030', { bevel: 1 }); } lines(p, '#3c6a1c', 1, [[[51, 20], [56, 21.6], [61, 20]]]); lily(76, 24, 10); pad(34, 82, 9); pad(90, 82, 12); lily(91, 80, 12);
  });
  def('grafting', 134, 128, 1.16, p => {
    const AP = '#3f7050', SH = '#e8e0c4', TW = '#d8b878';
    // the gardener
    S(p, SH, 'M20 118 Q14 56 34 48 L58 48 Q74 56 70 118Z', { bevel: 9, tex: cloth }); S(p, AP, 'M30 62 L60 62 L70 120 L18 120Z', { bevel: 6, tex: cloth }); lines(p, dark(AP, 0.35), 2.4, [[[31, 62], [36, 49]], [[59, 62], [55, 49]]], FLAT); p.poly([[32, 88], [56, 88], [57, 104], [31, 104]], '#4f8a62', { bevel: 3 }); for (const [x, a, c] of [[38, -1.9, '#6cb84c'], [44, -1.57, '#8cd04a'], [50, -1.2, '#6cb84c']]) leaf(p, x, 90, a, 13, 3, c); for (const s of [-1, 1]) p.ellipse(44 + s * 14, 122, 12, 5, '#5a4030', { bevel: 3 });
    face(p, 46, 32, 1.36, { c: '#c0a878', look: 1.2, up: 0.8, brow: '#e8e4dc' }); S(p, '#ece8e0', 'M46 40 Q36 36 28 46 Q34 52 38 48 Q42 52 46 46 Q50 52 54 48 Q58 52 64 46 Q56 36 46 40Z', { bevel: 3, tex: woodV }); S(p, '#8a6a44', 'M22 22 Q46 12 70 22 L68 27 Q46 18 24 27Z', { bevel: 2, tex: rough }); S(p, '#8a6a44', 'M31 20 Q31 4 46 4 Q61 4 61 20 Q46 14 31 20Z', { bevel: 5, tex: rough }); petals(p, 59, 15, 5.6, YEL, 6, '#c8501e');
    // the stock. It is taking very well
    for (const x of [82, 112]) p.limb(x, 104, x + (x < 90 ? -3 : 4), 125, 2.6, 2.2, WOOD, { bevel: 2, tex: woodV }); p.rect(76, 98, 44, 6, WOOD, { bevel: 2, tex: woodH }); S(p, '#5a6a9c', 'M80 100 Q74 66 88 60 L108 60 Q122 66 116 100Z', { bevel: 8, tex: cloth }); p.poly([[92, 60], [98, 70], [104, 60]], PAPER, { bevel: 1 }); for (const y of [76, 86]) p.ellipse(98, y, 1.6, 1.6, GOLD, { bevel: 1 }); for (const s of [-1, 1]) { p.limb(98 + s * 9, 100, 98 + s * 11, 118, 5, 4, '#4a3a4e', { bevel: 3 }); p.ellipse(98 + s * 13, 122, 8, 4, '#2c2036', { bevel: 2 }); }
    p.limb(98, 60, 98, 48, 4.6, 4.2, '#d8a88c', { bevel: 3 }); p.limb(98, 50, 98, 38, 3, 2.8, LEAF, { bevel: 2 }); for (const [x, y, a, l] of [[98, 44, -2.7, 20], [98, 46, -0.4, 20], [98, 42, 0.5, 14]]) leaf(p, x, y, a, l, 5.6, LEAF); rose(p, 98, 24, 20, '#e8304c'); for (const y of [50, 53, 56]) lines(p, TW, 1.8, [[[92.6, y + 1], [98, y + 2], [103.6, y]]], FLAT); p.tube([[103, 54], [110, 58], [108, 66]], 1.2, 1, TW, { bevel: 1 });
    // pleased with it, as far as anybody can tell
    arm(p, [114, 68], [126, 82], [118, 90], 5, '#5a6a9c'); fist(p, 116, 90, '#d8a88c', 5); p.limb(114, 88, 113, 82, 3, 2.8, '#d8a88c', { bevel: 2 }); arm(p, [66, 60], [80, 70], [88, 58], 6, SH); fist(p, 90, 55, '#c0a878', 5);
    arm(p, [26, 60], [10, 74], [14, 92], 6, SH); fist(p, 15, 96, '#c0a878', 5); p.with({ x: 15, y: 100, rot: 0.2 }, () => { for (const s of [-1, 1]) { p.tube([[0, 4], [s * 5, -2], [s * 3.4, -9]], 1.7, 1.7, '#e8642c', { bevel: 1, sheen: 0.6 }); p.poly([[0, 3], [s * 4, 8], [s * 1, 20]], '#c4ccd8', { bevel: 1.4, sheen: 1 }); } });
  });

  const was = { get: A.get, has: A.has, ids: A.ids }, cache = {};
  A.has = id => !!DEFS[id] || was.has(id);
  A.ids = () => was.ids().concat(Object.keys(DEFS));
  A.get = (id, frame, flame) => { const d = DEFS[id]; return d ? cache[id] || (cache[id] = Object.assign(K.draw(d.w, d.h, d.draw), { scale: d.scale, lift: 0, frames: 1 })) : was.get(id, frame, flame); };
})(typeof window !== 'undefined' ? window : globalThis);
