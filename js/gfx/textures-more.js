/* Marrowdeep textures, biomes 8 to 13: Pest House, Humming Tombs, Old Salt Mine, Clockwork Crypt, Buried Theatre, Drowned Library.
   Painted with the brushes of textures.js, which hands them over as MD.Textures.kit. Without the kit the biome each one stands in for is shown. */
(function (root) {
  'use strict';
  const MD = root.MD, T0 = MD.Textures, kit = T0 && T0.kit; if (!T0) return;
  const oldGet = T0.get, oldLook = T0.look, bandOf = i => { const b = MD.DATA.biomes[i]; return b && b.band != null ? b.band : i % 8; }, valid = c => /^#[0-9a-f]{6}$/i.test(c || '');
  const cache = {}; let PAINT = null;
  T0.get = i => { i |= 0; if (i < 8) return oldGet(i); const P = PAINT && PAINT[i]; return cache[i] || (cache[i] = P ? kit.build(i, P, P.p) : oldGet(bandOf(i))); };
  T0.look = i => { i |= 0; if (i < 8) return oldLook(i); const d = MD.DATA.biomes[i], b = oldLook(d ? bandOf(i) : i); return d ? { fog: valid(d.fog) ? d.fog : b.fog, torch: valid(d.torch) ? d.torch : b.torch, ambient: typeof d.ambient === 'number' ? d.ambient : b.ambient } : b; };
  T0.look.count = 14; if (!kit) return;
  const { mix, noise, fbm, hash, clamp, within, ell, box, seg, uni, sub, inter, wrapX, wrapXY, arch, lancet, wander, earth, brickwall, flags, moss, planks, rivets } = kit, N = 64;
  const BONE = '#e0d2ae', PI = Math.PI, { course, pick, grainX, grainY, turned, poly } = kit;

  /* paint a flat colour inside a shape without touching its height much */
  const daub = (t, f, c, l, o) => { const m = t.mat(c); o = o || {}; t.near(f, 0, (x, y, i, d) => { t.M[i] = m; t.L[i] = l + (o.tex ? o.tex(x, y, d) : 0); if (o.s != null) t.S[i] = o.s; if (o.e != null) t.E[i] = typeof o.e === 'function' ? o.e(x, y, d) : o.e; if (o.h != null) t.H[i] = o.h; }); };
  const drip = (t, c, x0, y0, len, w, s) => t.stamp(uni(seg(x0, y0, x0, y0 + len, w, w * 0.7), ell(x0, y0 + len, w * 1.25, w * 1.5)), { c, h: 0.6, up: 0.3, bev: w, s: s == null ? 1 : s, l: 0.06 });
  /* a cog: signed distance */
  const cog = (cx, cy, r, n, d, a0) => (x, y) => { const a = Math.atan2(y - cy, x - cx) + (a0 || 0), q = Math.cos(a * n); return Math.hypot(x - cx, y - cy) - r - clamp(q * 2.4, -1, 1) * d; };
  function gear(t, cx, cy, r, n, c, a0, h, wrap) {
    const w = wrap ? wrapXY : f => f, d = r > 9 ? 2 : 1.4;
    t.stamp(w(cog(cx, cy, r, n, d, a0)), { c, h, up: 0.3, bev: 2, s: 0.9, tex: (x, y) => noise(x, y, 14, 3) * 0.1 });
    if (r > 8) { t.stamp(w((x, y) => Math.abs(Math.hypot(x - cx, y - cy) - r * 0.56) - r * 0.2), { c: mix(c, '#241408', 0.55), h: h - 0.1, up: -0.06, l: -0.26, soft: true, noShadow: true }); const k = r > 13 ? 6 : 5, sp = []; for (let i = 0; i < k; i++) { const a = i / k * 2 * PI + (a0 || 0); sp.push(seg(cx, cy, cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78, r * 0.09 + 0.5)); } t.stamp(w(uni(...sp)), { c, h: h + 0.05, up: 0.25, bev: 1.4, s: 0.9 }); }
    t.stamp(w(ell(cx, cy, r * 0.27 + 0.6, r * 0.27 + 0.6)), { c, h: h + 0.2, up: 0.3, bev: 2, s: 0.9, l: 0.08 }); t.stamp(w(ell(cx, cy, r * 0.1 + 0.4, r * 0.1 + 0.4)), { c: '#2a1c18', h: h + 0.2, up: 0, l: -0.2, soft: true, noShadow: true });
  }
  /* honeycomb over the whole tile: calls fn(i, d, id, u, v) with d the distance to the wall of the cell and u, v from its middle */
  function comb(t, cols, rows, fn) {
    const cw = N / cols, rh = N / rows, k = cw * 0.866 / rh;
    t.each((x, y, i) => {
      let b1 = 1e9, b2 = 1e9, id = 0, U = 0, V = 0; const r0 = Math.floor(y / rh);
      for (let r = r0 - 1; r <= r0 + 2; r++) { const o = (((r % 2) + 2) % 2) * 0.5, c0 = Math.floor(x / cw - o); for (let c = c0 - 1; c <= c0 + 1; c++) { const u = x + 0.5 - (c + 0.5 + o) * cw, v = (y + 0.5 - (r + 0.5) * rh) * k, q = u * u + v * v; if (q < b1) { b2 = b1; b1 = q; id = ((r % rows) + rows) % rows * 31 + ((c % cols) + cols) % cols; U = u; V = v; } else if (q < b2) b2 = q; } }
      const au = Math.abs(U), av = Math.abs(V), hex = Math.max(au, au * 0.5 + av * 0.866); fn(i, cw / 2 - hex, id, U, V, x, y);
    });
  }
  /* cut salt: every lump is a flat facet at its own angle */
  function facets(t, nx, ny, cols, o) {
    o = o || {}; const s = t.seed, w = t.cells(nx, ny, s + 2, 0.95), ms = cols.map(c => t.mat(c)), white = t.mat('#e2bcae');
    t.each((x, y, i) => {
      const id = w.id[i], a = hash(id, 1, s) * 6.283, n = fbm(x, y, 6, s, 3), cx = (id % nx + 0.5) * N / nx, cy = (Math.floor(id / nx) + 0.5) * N / ny; let dx = x - cx, dy = y - cy; if (dx > 32) dx -= 64; if (dx < -32) dx += 64; if (dy > 32) dy -= 64; if (dy < -32) dy += 64;
      const tilt = (Math.cos(a) * dx + Math.sin(a) * dy) / (N / nx), band = o.band ? Math.sin((y + fbm(x, y, 3, s + 9, 3) * 14) * o.band) : -1;
      t.M[i] = ms[band > 0.55 ? 1 : Math.floor(hash(id, 3, s) * ms.length * 0.999)]; t.H[i] = clamp(0.45 + tilt * 0.36 + (hash(id, 4, s) - 0.5) * 0.24, 0.05, 1); t.L[i] = -Math.sin(a) * 0.2 - Math.cos(a) * 0.06 + n * 0.07 + (o.l || 0); t.S[i] = 0.7;
      if (w.d[i] < 0.6) { if (Math.sin(a) < 0.1) { t.M[i] = white; t.L[i] = 0.08; } else t.L[i] -= 0.2; }
    });
    return w;
  }
  const spike = (t, x, y, a, len, w, c) => { const cs = Math.cos(a), sn = Math.sin(a), f = side => (X, Y) => { const u = (X - x) * cs + (Y - y) * sn, v = -(X - x) * sn + (Y - y) * cs, hw = u < len * 0.62 ? w : w * (1 - (u - len * 0.62) / (len * 0.38)); return Math.max(-u, side === 0 ? Math.abs(v) - hw : side > 0 ? Math.max(-v, v - hw) : Math.max(v, -v - hw), u - len); }; t.stamp(f(0), { c, h: 0.75, up: 0.2, bev: 2, s: 1 }); t.stamp(f(sn * -0.5 + cs * 0.7 > 0 ? -1 : 1), { c: '#fff4ee', h: 0.8, up: 0.2, bev: 2, s: 1, l: 0.02, noShadow: true, soft: true }); };
  /* one shelf of books between x0 and x1 with its foot at y */
  function books(t, x0, x1, y, hgt, seed, o) {
    o = o || {}; const cols = ['#8c2f33', '#2f5f52', '#8a6a2c', '#33507c', '#6a3a5c', '#a8906a', '#4a5a34', '#7a4426']; let x = x0, k = 0;
    while (x < x1 - 1.4) {
      const w = Math.min(x1 - x, 2.6 + hash(k, 1, seed) * 3.2), h = hgt * (0.68 + hash(k, 2, seed) * 0.3), c = cols[Math.floor(hash(k, 3, seed) * 8)], g = hash(k, 5, seed);
      if (g < 0.09 && x1 - x > 11 && !o.full) { t.skull(x + 5.5, y - 6.6, 0.92, BONE, 0); x += 11.5; k++; continue; }
      const cx = x + w / 2, lean = g > 0.92 ? 1.6 : 0;
      t.stamp((X, Y) => { const q = X - lean * (y - Y) / h; return Math.max(Math.abs(q - cx) - w / 2 + 0.15, y - h - Y, Y - y); }, { c, h: 0.5 + g * 0.12, up: 0.2, bev: 1.6, s: 0.25, noShadow: true, l: (hash(k, 6, seed) - 0.5) * 0.18 });
      if (w > 2.9) { const b = t.mat(g > 0.5 ? '#d8b05a' : '#d8ccb0'); for (const f of [0.18, 0.26, 0.8]) { const Y = Math.round(y - h * (1 - f)); for (let X = Math.round(x + 0.6); X < x + w - 0.6; X++) { const i = ((Y % N) + N) % N * N + ((X % N) + N) % N; if (g > 0.35 || f === 0.18) { t.M[i] = b; t.L[i] = 0; } } } }
      x += w; k++;
    }
  }
  const paper = (t, x, y, a) => { const cs = Math.cos(a), sn = Math.sin(a), f = wrapXY((X, Y) => { const u = (X - x) * cs + (Y - y) * sn, v = -(X - x) * sn + (Y - y) * cs; return Math.max(Math.abs(u) - 3.4, Math.abs(v) - 4.6); }); t.stamp(f, { c: '#d8ccb0', h: 0.6, up: 0.06, bev: 1, l: 0.03, s: 0, tex: (X, Y) => { const v = -(X - x) * sn + (Y - y) * cs; return Math.abs(((v + 40) % 2)) < 0.8 ? -0.16 : 0; } }); };
  const wet = (t, amt, c, s0) => { const s = t.seed + (s0 || 5), m = c && t.mat(c), hi = c && t.mat(mix(c, '#ffe8c0', 0.24)); t.each((x, y, i) => { const v = fbm(x, y, 3, s, 3); if (v > amt) { t.H[i] = 0.3; const gl = v - amt > 0.045 && y % 5 === 2 && noise(x, y, 5, s + 9, 21) > 0.24; if (m) t.M[i] = gl ? hi : m; t.L[i] = v - amt < 0.045 ? 0.1 : gl ? 0.04 : -0.16; t.S[i] = 1; t.E[i] = 0; } }); };

  PAINT = {
    /* 8 The Pest House: whitewash over older whitewash, a bottle-green dado, crosses for the ones they gave up on */
    8: {
      p: { wall: '#a39e86', floor: '#968f76', ceil: '#6e6b58', trim: '#3f6f52', tile: '#2f6a4c' },
      ward(t, p) {
        const s = t.seed, m = t.mat(p.wall), old = t.mat('#93795e'), st = t.mat('#a89a62'), g = t.mat(p.tile), g2 = t.mat('#3d7d58'), gr = t.mat('#23352a');
        t.each((x, y, i) => {
          const n = fbm(x, y, 5, s, 4), q = fbm(x, y, 3, s + 30, 4);
          t.M[i] = m; t.H[i] = 0.55 + n * 0.08; t.L[i] = n * 0.12 + 0.04; t.S[i] = 0.05;
          if (q > 0.34) { t.M[i] = old; t.H[i] = 0.34; t.L[i] = -0.1 + ((y % 5) < 1 ? -0.14 : 0) + n * 0.1; } else if (q > 0.3) t.L[i] -= 0.2; else if (fbm(x, y, 2, s + 50, 3) > 0.3) { t.M[i] = st; t.L[i] -= 0.04; }
          if (Math.abs(fbm(x, y, 3, s + 70, 4)) < 0.012) { t.L[i] -= 0.26; t.H[i] -= 0.15; }
          if (y >= 40) { const b = t.brick(x, y, 8, 6, 0.5, 0.15), h = hash(b.id, 3, s); if (b.d < 0.9) { t.M[i] = gr; t.H[i] = 0.3; t.L[i] = -0.12; } else { t.M[i] = h > 0.75 ? g2 : g; t.H[i] = 0.62 + (h > 0.93 ? -0.24 : 0); t.L[i] = (h - 0.5) * 0.18 + (b.u + b.v < 0.5 ? 0.18 : 0) - (h > 0.93 ? 0.24 : 0); t.S[i] = 0.9; } }
        });
        t.stamp(box(32, 38, 40, 2), { c: '#2a4a3a', h: 0.8, up: 0.15, bev: 1.6, s: 0.8, l: 0.04 });
      },
      wall0(t, p) { this.ward(t, p); },
      wall1(t, p) {
        this.ward(t, p); const n = (x, y) => noise(x, y, 16, 3) * 1.1, r = '#a32a26';
        daub(t, (x, y) => uni(box(32, 18.5, 4, 14.5, 1), box(32, 15.5, 13, 3.8, 1))(x, y) + n(x, y), r, 0.04, { tex: (x, y) => noise(x, y, 20, 8, 5) * 0.2 });
        for (const q of [[21, 19, 9], [28.5, 32, 5], [35, 32, 14], [42.5, 19, 13]]) daub(t, seg(q[0], q[1], q[0], q[1] + q[2], 0.8, 0.5), r, -0.02);
      },
      wall2(t, p) {
        this.ward(t, p); const a = arch(32, 35, 15, 33), g = '#e6e6a8';
        t.stamp((x, y) => Math.max(a(x, y) - 3.6, -a(x, y)), { c: '#8c8870', h: 0.7, up: 0.25, bev: 2 });
        t.stamp(a, { c: g, h: 0.2, up: 0, soft: true, noShadow: true, l: 0.05, s: 0.4, tex: (x, y) => fbm(x, y, 5, 4) * 0.3 - (y - 14) * 0.008, e: (x, y) => clamp(0.52 + fbm(x, y, 4, 6) * 0.5 - (y - 10) * 0.007, 0.08, 0.8) });
        t.stamp(inter(uni(box(27, 18, 0.9, 20), box(37, 18, 0.9, 20), box(32, 14, 20, 0.9), box(32, 25, 20, 0.9)), a), { c: '#4c5a48', h: 0.5, up: 0.3, bev: 1 });
        // somebody's hand, on the far side of the frosted glass
        daub(t, inter(uni(ell(32.5, 23, 3, 3.2), seg(30.4, 21, 29, 15.6, 1), seg(32, 20.5, 31.6, 13.8, 1), seg(33.8, 20.6, 34.6, 14.6, 1), seg(35, 22, 37.6, 17.2, 0.9), seg(30.4, 24, 26.4, 21.6, 1)), a), '#5a6440', -0.08, { e: 0.16 });
        t.stamp(box(32, 36, 20, 2.2, 0.6), { c: '#a8a48a', h: 0.9, up: 0.2, bev: 1.6 });
      },
      floor0(t, p) { const s = t.seed, a = t.mat(p.floor), b = t.mat('#3c5a48'), g = t.mat('#3a3a30'); t.each((x, y, i) => { const u = x % 16, v = y % 16, d = Math.min(u, 15.9 - u, v, 15.9 - v), k = (x >> 4) + (y >> 4) & 1, h = hash(x >> 4, y >> 4, s), n = fbm(x, y, 5, s, 4); if (d < 0.8) { t.M[i] = g; t.H[i] = 0.3; t.L[i] = -0.15; } else { t.M[i] = k ? b : a; t.H[i] = 0.5 + (h - 0.5) * 0.1; t.L[i] = n * 0.18 + (h - 0.5) * 0.14 - (Math.abs(n) < 0.02 && h > 0.5 ? 0.24 : 0) - 0.02; t.S[i] = 0.6; } }); const st = t.mat('#7a5a34'); t.each((x, y, i) => { if (fbm(x, y, 3, s + 8, 3) > 0.34) { t.M[i] = st; t.L[i] -= 0.1; t.S[i] = 0.2; } }); },
      floor1(t, p) { this.floor0(t, p); t.stamp(ell(32, 32, 8, 8), { c: '#5c5a50', h: 0.5, up: 0.05, bev: 2, s: 0.7 }); t.stamp((x, y) => Math.max(Math.hypot(x - 32, y - 32) - 6, Math.abs(((x + 1) % 4) - 2) - 0.9), { c: '#14140f', h: 0.1, up: 0, l: -0.4, soft: true, noShadow: true }); daub(t, (x, y) => ell(38, 35, 11, 6)(x, y) + noise(x, y, 9, 2) * 4, '#7c2a24', -0.12, { s: 0.9 }); },
      ceil(t, p) { const s = t.seed, m = t.mat(p.ceil), d = t.mat('#4c4636'); t.each((x, y, i) => { const n = fbm(x, y, 5, s, 4); t.M[i] = fbm(x, y, 2, s + 6, 3) > 0.24 ? d : m; t.H[i] = 0.4 + n * 0.1; t.L[i] = n * 0.14 - (Math.abs(fbm(x, y, 3, s + 9, 4)) < 0.012 ? 0.3 : 0); }); for (const k of [8, 40]) t.stamp(box(32, k, 40, 3.4), { c: '#5a5844', h: 0.7, up: 0.25, bev: 2 }); },
      wall3(t, p) {                                       // a patch of newer whitewash, and somebody who was counting
        this.wall0(t, p); const d = t.mat('#6a5e4c'), l = t.mat('#b0ab94'), dot = (x, y, m, v) => { const i = y * N + x; t.M[i] = m; t.L[i] = v; t.S[i] = 0.05; };
        for (const [x, y, n] of [[17, 13, 5], [34, 12, 5], [18, 24, 3]]) { for (let k = 0; k < Math.min(4, n); k++) for (let v = 0; v < 7; v++) { dot(x + k * 3 + (k & 1 && v > 4 ? 1 : 0), y + v, d, -0.2); dot(x + k * 3 + 1 + (k & 1 && v > 4 ? 1 : 0), y + v, l, 0.04); } if (n > 4) for (let u = -1; u < 12; u++) dot(x + u, y + 5 - Math.round(u * 0.35), d, -0.2); }
      },
      floor2(t, p) {                                      // one tile has been replaced, from another house
        this.floor0(t, p); const s = t.seed, a = t.mat('#74564a'), b = t.mat('#97866a'); t.each((x, y, i) => { const u = x - 32, v = y - 16; if (u < 1 || v < 1 || u > 14 || v > 14) return; const X = Math.abs(u - 7.5), Y = Math.abs(v - 7.5); t.M[i] = X + Y < 3 || Math.abs(X + Y - 6.5) < 1 ? b : a; t.H[i] = 0.5; t.L[i] = -0.06 + noise(x, y, 12, s) * 0.12; t.S[i] = 0.6; }); daub(t, uni(wander(t.r, 12, 36, 0.5, 18, 0.5, 0.3, 0.8), wander(t.r, 20, 40, 1.8, 10, 0.4, 0.3, 0.7)), '#2c2c24', -0.3, { h: 0.3 });
      },
      band(t, p) {                                        // bullnose tile, never quite clean, and a rail of pegs for the coats of people who are staying
        const s = t.seed, G = '#1c2c24', S = ['#2f6248', '#28563e', '#356a50'], W = '#4a5e4a', B = '#7c7864';
        t.bands((x, v, n) => { const u = x & 15; if (v < 4) return [S[1], 0.6 + Math.sin((v + 1) / 5 * 3.14) * 0.3, (v < 1 ? 0.16 : v === 3 ? -0.3 : 0.04) + n * 0.1 - (u === 0 ? 0.24 : 0), 0.9]; const q = u === 0 || v === 15; return q ? [G, 0.25, -0.2] : [n > 0.2 && v > 9 ? '#5a5236' : S[Math.floor(hash(x >> 4, 3, s) * 3)], 0.55, n * 0.18 + (v === 4 || u === 1 ? 0.1 : 0) - (v > 12 ? 0.1 : 0), 0.8]; },
          (x, v, n) => { const u = (x & 15) - 7.5, peg = Math.abs(u) < 1.6 && v > 5 && v < 11, sh = Math.abs(u - 1) < 2 && v > 6 && v < 13; if (v < 3) return [W, 0.85, (v === 0 ? 0.12 : v === 2 ? -0.26 : 0) + n * 0.12, 0.4]; if (peg) return [B, 1, (u < 0 ? 0.1 : -0.12) - (v === 10 ? 0.16 : 0), 0.6]; if (v > 13) return [G, 0.2, -0.24]; return [W, 0.55, grainX(t, x, v) - 0.04 - (sh ? 0.24 : 0) - (v === 13 ? 0.18 : 0) + (v === 3 ? 0.08 : 0), 0.3]; },
          (x, v, n) => v < 3 ? ['#8a7440', 0.85, (v === 0 ? 0.12 : v === 2 ? -0.24 : 0) + (x % 4 < 1 ? -0.14 : 0), 0.8] : [B, 0.5, n * 0.2 + (hash(x >> 1, v >> 1, s) > 0.8 ? -0.2 : hash(x >> 1, v >> 1, s) < 0.12 ? 0.14 : 0) - (v > 13 ? 0.14 : 0), 0.4],
          (x, v, n) => (x & 15) === 0 || v === 0 || v === 15 ? [G, 0.25, -0.2] : [S[0], 0.55, n * 0.18 + ((x & 15) === 1 || v === 1 ? 0.12 : 0), 0.8]);
      },
      column(t, p) {                                      // painted deal: green to the dado, cream above, and wood wherever a trolley has been
        const s = t.seed; t.shafts(8, (u, y, k, n) => { const x = k * 8 + u, e = Math.min(u, 7 - u), chip = fbm(x, y, 9, s + 6, 3) + (e === 0 ? 0.1 : 0) + (y > 34 && y < 48 ? 0.08 : 0) > 0.36; if (y > 56) return ['#40382c', 0.9, (y === 57 ? 0.14 : y > 61 ? -0.14 : 0) + n * 0.16 - (u === 7 ? 0.2 : 0), 0.3]; const lo = y > 33, ln = y > 31 && y < 34, ed = u === 0 ? -0.24 : u === 1 ? 0.12 : u === 5 ? -0.14 : u === 6 ? 0.06 : u === 7 ? -0.3 : 0; if (chip) return ['#5e4832', 0.4, -0.1 + ed * 0.5 + grainY(t, x, y), 0.1]; return [ln ? '#23352a' : lo ? '#2f6048' : '#8b8770', 0.55 + (e > 0 && e < 2 ? 0.14 : 0), ed + n * 0.14 - (y === 56 ? 0.16 : 0) - (!lo && y > 26 ? 0.05 : 0), 0.4]; });
      }
    },

    /* 9 The Humming Tombs: comb over everything, honey in the low cells, the dead put up like preserves */
    9: {
      p: { wall: '#8a5a1e', floor: '#7d5524', ceil: '#583a14', trim: '#d8a03c', wax: '#b4853a', honey: '#f0900f' },
      hive(t, p, cols, rows, o) {
        o = o || {}; const s = t.seed, w = t.mat(p.wax), w2 = t.mat(p.wall), d = t.mat('#4a2608'), hn = t.mat(p.honey), cap = t.mat('#96692e'), cw = N / cols;
        comb(t, cols, rows, (i, q, id, u, v, x, y) => {
          const h = hash(id, 1, s), n = fbm(x, y, 6, s, 3), rim = cw * 0.13 + 0.5;
          if (q < rim) { t.M[i] = n > 0.1 ? w : w2; t.H[i] = 0.7 + n * 0.12; t.L[i] = 0.02 + n * 0.12 + (v < 0 && q > rim * 0.5 ? -0.05 : 0.05); t.S[i] = 0.55; return; }
          const k = Math.min(1, (q - rim) / (cw * 0.16)), full = h < (o.full == null ? 0.42 : o.full), lid = h > (o.lid == null ? 0.82 : o.lid);
          if (lid) { t.M[i] = cap; t.H[i] = 0.56 + k * 0.16; t.L[i] = -0.02 + n * 0.16 + (hash(x, y, 4) > 0.93 ? -0.2 : 0); t.S[i] = 0.3; }
          else if (full && v > (h * 5 - 1.4) * cw * 0.1 - cw * 0.12) { t.M[i] = hn; t.H[i] = 0.34 + k * 0.1; t.L[i] = -0.06 + (v < (h * 5 - 1.4) * cw * 0.1 - cw * 0.12 + 1.2 ? 0.26 : 0) + (u < -cw * 0.14 && u > -cw * 0.26 ? 0.18 : 0); t.S[i] = 1; t.E[i] = o.glow == null ? 0.42 : o.glow; }
          else { t.M[i] = d; t.H[i] = 0.42 - k * 0.36; t.L[i] = -0.1 - k * 0.22 + (v > 0 ? 0.12 : -0.06); t.S[i] = 0.2; }
        });
      },
      wall0(t, p) { this.hive(t, p, 4, 4, { full: 0.4, lid: 0.66 }); drip(t, p.honey, 13, -2, 22, 1.7); drip(t, p.honey, 19, -2, 11, 1.3); drip(t, p.honey, 50, -2, 31, 1.9); },
      wall1(t, p) {
        this.hive(t, p, 4, 4, { full: 0.2, lid: 0.6 });
        // two large cells, each with somebody in it
        const hx = (cx, cy, r) => (x, y) => { const a = Math.abs(x - cx), b = Math.abs(y - cy); return Math.max(a, a * 0.5 + b * 0.866) - r; };
        for (const q of [[19, 22, 15], [46, 42, 15]]) {
          t.stamp(hx(q[0], q[1], q[2]), { c: '#cc9a44', h: 0.8, up: 0.12, bev: 2, s: 0.6, tex: (x, y) => noise(x, y, 14, 2) * 0.1 });
          t.stamp(hx(q[0], q[1], q[2] - 3), { c: '#8a4a08', h: 0.2, up: -0.05, soft: true, noShadow: true, l: -0.12, s: 1, e: (x, y) => clamp(0.1 + (y - q[1]) / 40, 0.02, 0.34) });
          t.skull(q[0], q[1] - 2.4, 1.36, '#e8c884', 0.02); for (const k of [-1, 1]) t.stamp(seg(q[0] + k * 7.4, q[1] + 8.6, q[0] - k * 1.4, q[1] + 6.4, 1.1), { c: '#e0bc78', h: 0.5, up: 0.3, bev: 1.2 });
          t.stamp(inter(hx(q[0], q[1], q[2] - 3), (x, y) => q[1] + 7.6 + Math.sin(x * 0.5) * 0.8 - y), { c: p.honey, h: 0.5, up: 0.1, s: 1, e: 0.5, l: 0.02, noShadow: true });
        }
      },
      wall2(t, p) {
        this.hive(t, p, 4, 4, { full: 0.36, lid: 0.66 }); const a = arch(32, 60, 17, 48);
        t.stamp((x, y) => a(x, y) - 3 + noise(x, y, 8, 4) * 1.6, { c: '#a07838', h: 0.6, up: 0.2, bev: 2.4, s: 0.5 });
        t.stamp(a, { c: '#b7a284', h: 0.7, up: 0.2, bev: 2.6, tex: (x, y) => fbm(x, y, 7, 5) * 0.24 });
        // the inscription, and a bee where the cherub was
        for (let k = 0; k < 4; k++) daub(t, box(32, 38 + k * 4.4, 11 - k * 1.6, 0.8), '#6a543c', -0.2, { tex: (x) => (hash(x >> 1, k, 3) > 0.3 ? 0 : 0.3) });
        t.stamp(uni(ell(24, 24, 5.6, 3), ell(40, 24, 5.6, 3)), { c: '#d8cbae', h: 0.85, up: 0.15, bev: 2, l: 0.04 }); t.stamp(ell(32, 27, 3.6, 6), { c: '#c08a2a', h: 0.9, up: 0.2, bev: 3, tex: (x, y) => (((y | 0) % 4) < 1.6 ? -0.5 : 0.1) }); t.stamp(ell(32, 20, 2.8, 2.6), { c: '#8a6a3a', h: 0.95, up: 0.2, bev: 2 });
        for (const q of [[19, 12, 20, 2], [25, 10, 9, 1.5], [42, 10, 27, 2.1], [47, 14, 12, 1.4]]) drip(t, p.honey, q[0], q[1], q[2], q[3]);
      },
      floor0(t, p) { const s = t.seed, a = t.mat(p.floor), b = t.mat('#a87830'), g = t.mat('#3c2208'); comb(t, 4, 4, (i, q, id, u, v, x, y) => { const h = hash(id, 1, s), n = fbm(x, y, 6, s, 3); if (q < 0.9) { t.M[i] = g; t.H[i] = 0.25; t.L[i] = -0.1; } else { t.M[i] = h > 0.66 ? b : a; t.H[i] = 0.5 + Math.min(1, q / 3) * 0.12 + (h - 0.5) * 0.14; t.L[i] = (h - 0.5) * 0.2 + n * 0.16 + (q < 2 && v < 0 ? 0.14 : 0); t.S[i] = 0.4; } }); wet(t, 0.26, '#c8740c'); },
      floor1(t, p) { this.floor0(t, p); wet(t, 0.02, '#d8800c', 9); for (const q of [[18, 40, 0.4], [44, 20, 2.2]]) { t.stamp(ell(q[0], q[1], 3, 2.2), { c: '#4a2a0c', h: 0.6, up: 0.2, bev: 2 }); t.stamp(uni(ell(q[0] - 3, q[1] - 2, 2.4, 1.3), ell(q[0] + 3, q[1] - 2, 2.4, 1.3)), { c: '#e8d8b0', h: 0.7, up: 0.05, bev: 1 }); } },
      ceil(t, p) { this.hive(t, Object.assign({}, p, { wax: '#8a5c1c', wall: '#6a4414' }), 4, 4, { full: 0.3, glow: 0.3 }); },
      wall3(t, p) {                                       // off duty
        this.wall0(t, p); const bee = ['....ww..ww....', '...wwww.www...', '...wwwwwww....', '...yddwwdykk..', '..yyddyyddkkk.', '.dyyddyyddkekk', '..yyddyyddkkk.', '....d..d..d...'], col = { w: '#b8ac8c', y: '#b87e1c', d: '#2c1808', k: '#4a2c14', e: '#e0d0a0' };
        t.each((x, y, i) => { const u = x - 18, v = y - 47, c = u >= 0 && u < 14 && v >= 0 && bee[v] ? bee[v][u] : '.', sh = u >= 0 && u < 15 && v > 0 && bee[v - 1] && (bee[v - 1][u - 1] || '.') !== '.'; if (c !== '.') t.put(i, [col[c], 0.86, c === 'w' ? 0.04 : v === 4 ? 0.12 : v > 5 ? -0.14 : 0, 0.5]); else if (sh) t.L[i] -= 0.2; });
        for (const [a, b, l] of [[22, 40, 9], [26, 42, 5]]) drip(t, '#96692e', a, b, l, 1.3, 0.4);
      },
      floor2(t, p) {                                      // a footprint. The shoe is still being argued over
        this.floor0(t, p); const f = turned(26, 30, 0.35, uni(ell(0, -4, 3.4, 5), ell(0, 5.4, 2.6, 3))); t.stamp((x, y) => f(x, y) - 1.2, { c: '#c8740c', h: 0.4, up: 0.1, bev: 1.4, s: 1, l: 0.02, noShadow: true }); t.stamp(f, { c: '#7a4408', h: 0.34, up: -0.04, bev: 2, s: 1, l: -0.1, soft: true, noShadow: true, tex: (x, y) => (((x * 0.34 + y * 0.94) | 0) % 3 === 0 ? 0.1 : 0) });
      },
      band(t, p) {                                        // old wood under run wax, and the top bar of a hive frame with this year's comb under it
        const s = t.seed, W = '#5e3c18', X = '#a87a34', D = '#2e1806', cell = ['##....##', '#......#', '#......#', '##....##', '.##..##.', '..#..#..', '..#..#..', '.##..##.'];
        const run = (x, f) => 3 + noise(x, 0, 16, s + f) * 3 + (hash(Math.floor((x + 1) / 3), f, s) > 0.7 ? 6 : 0) - Math.abs((x + 1) % 3 - 1);
        t.bands((x, v, n) => v < run(x, 2) + 2 ? [X, 0.85, (v === 0 ? 0.12 : 0) + n * 0.2 + ((x + 1) % 3 === 0 ? 0.08 : (x + 1) % 3 === 2 ? -0.08 : 0), 0.7] : v < run(x, 2) + 3 ? [D, 0.4, -0.2] : [W, 0.5, grainX(t, x, v) - (x % 32 === 9 ? 0.3 : 0) - (v > 13 ? 0.14 : 0), 0.3],
          (x, v, n) => { if (v < 6) return [W, 0.85, (v === 0 ? 0.16 : v === 5 ? -0.32 : 0.04) + grainX(t, x, v + 16) + (x % 32 === 16 && v === 2 ? -0.3 : 0), 0.4]; const c = pick(cell, x, v - 6 & 7), h = hash(x >> 3, v > 9 ? 1 : 0, s) > 0.6; return c === '#' ? [X, 0.6, n * 0.16 - 0.02, 0.5] : h ? [p.honey, 0.3, -0.06 + (v === 6 ? 0.2 : 0), 1, 0.3] : [D, 0.1, -0.14, 0.3]; },
          (x, v, n) => v < 3 ? [X, 0.8, (v === 0 ? 0.14 : v === 2 ? -0.24 : 0) + n * 0.14, 0.6] : v < run(x, 5) + 4 ? ['#c8740c', 0.7, (x + 1) % 3 === 0 ? 0.14 : -0.04, 1, 0.16] : [W, 0.5, grainX(t, x, v) - (v > 13 ? 0.14 : 0), 0.3],
          (x, v, n) => [X, 0.4 + Math.sin((v % 8 + 0.5) / 8 * 3.14) * 0.4, Math.sin((v % 8 + 0.5) / 8 * 3.14) * 0.3 - 0.28 + ((x + v) % 6 < 1 ? -0.2 : n * 0.16), 0.2]);
      },
      column(t, p) {                                      // coiled straw, bound with bramble: a skep that was not told where to stop
        const s = t.seed; t.each((x, y, i) => { const c = (y + x * 0.125) % 8, f = Math.sin((c + 0.5) / 8 * 3.1416), k = Math.floor((y + x * 0.125) / 8), b = ((x + c * 0.6 + k * 2.7) % 5.333 + 5.333) % 5.333 < 1.1, g = noise(x, y, 8, s, 40) * 0.24, u = (x & 7) - 3.5; t.put(i, f < 0.24 ? ['#3a2410', 0.2, -0.24] : [b ? '#5a3a16' : hash(k, 4, s) > 0.6 ? '#7c5824' : '#8c652a', 0.3 + f * 0.5 + (b ? 0.08 : 0), f * 0.3 - 0.24 - (c - 4) * 0.035 + g - u * 0.02 - (b ? 0.06 : 0), 0.25]); });
      }
    },

    /* 10 The Old Salt Mine: rose salt cut into flats, timber that has been holding its breath, saints carved on somebody's day off */
    10: {
      p: { wall: '#b27468', floor: '#94675f', ceil: '#7a5052', trim: '#7d5232' },
      wall0(t, p) { facets(t, 5, 6, [p.wall, '#c08e7e', '#9c605a', p.wall], { band: 0.24 }); },
      wall1(t, p) {
        facets(t, 5, 6, [p.wall, '#c08e7e', '#9c605a'], { l: -0.06 });
        const wood = (f, vert) => t.stamp(f, { c: '#7d5230', h: 0.75, up: 0.25, bev: 2.4, tex: (x, y) => noise(vert ? x : x * 0.2, vert ? y * 0.2 : y, 32, 6) * 0.24 });
        wood(box(7, 32, 4.4, 40), 1); wood(box(57, 32, 4.4, 40), 1); for (const y of [23, 44]) wood((x, Y) => Math.abs(Y - y - (x - 32) * 0.03) - 3.4, 0); wood(box(32, 5, 40, 4.4), 0);
        rivets(t, '#9a8478', [[7, 23], [57, 24], [7, 43], [57, 45], [7, 5], [57, 5]]);
        for (const q of [[22, 63, -1.8, 17, 3], [27, 64, -1.35, 22, 3.6], [33, 64, -1.0, 14, 2.8], [48, 64, -1.7, 13, 2.8]]) spike(t, q[0], q[1], q[2], q[3], q[4], '#efc4b4');
      },
      wall2(t, p) {
        facets(t, 5, 6, [p.wall, '#c08e7e', '#9c605a'], { band: 0.24 }); const a = arch(32, 60, 17, 54), S = '#f4dcd0';
        t.stamp((x, y) => Math.max(a(x, y) - 4, -a(x, y)), { c: '#e8c0b0', h: 0.75, up: 0.25, bev: 2.4, s: 0.6, tex: (x, y) => ((Math.round(Math.atan2(y - 23, x - 32) * 6) & 1) && y < 30 || y >= 30 && ((y / 6 | 0) & 1) ? -0.1 : 0.03) });
        t.stamp(a, { c: '#9c5c58', h: 0.12, up: -0.05, l: -0.24, soft: true, noShadow: true, bev: 7 });
        // the saint of getting out again: hood, lamp, pick
        t.stamp((x, y) => Math.abs(Math.hypot(x - 32, y - 20) - 9.6) - 1.1, { c: S, h: 0.3, up: 0.2, bev: 1.2, s: 0.7, l: 0.04 });
        t.stamp((x, y) => { const v = clamp((y - 25) / 34, 0, 1); return Math.max(Math.abs(x - 32) - (4.6 + v * 6.4), 25 - y, y - 59); }, { c: S, h: 0.45, up: 0.4, bev: 5, s: 0.5, tex: (x, y) => (Math.abs(((x - 32) * (1.3 - (y - 25) / 70) + 40) % 4) < 1 ? -0.24 : 0) });
        t.stamp(ell(32, 20, 5.4, 6.4), { c: S, h: 0.65, up: 0.35, bev: 4, s: 0.5 }); t.stamp(ell(32, 21.6, 3.2, 3.9), { c: '#b47a70', h: 0.6, up: 0.1, bev: 3, l: -0.12, soft: true, noShadow: true });
        t.stamp(seg(43, 28, 41, 58, 1.2), { c: '#c89080', h: 0.7, up: 0.3, bev: 1.4 }); t.stamp((x, y) => Math.abs(Math.hypot(x - 43, y - 37) - 10) - 1.5 + (y > 31 ? 9 : 0), { c: '#c89080', h: 0.8, up: 0.2, bev: 1.5 });
        t.stamp(uni(seg(27, 33, 24, 40, 2.2), seg(37, 33, 42, 38, 2.2)), { c: S, h: 0.8, up: 0.2, bev: 2.2, s: 0.5 }); t.stamp(box(23, 45, 2.8, 3.8, 1), { c: '#ffd890', h: 0.8, up: 0.2, bev: 2, s: 0.6, e: 0.75 }); t.stamp(box(32, 61, 21, 2.4), { c: '#e8c0b0', h: 0.85, up: 0.2, bev: 1.8 });
      },
      floor0(t, p) { const s = t.seed; earth(t, p.floor, '#b98c7e', { stones: 0.5 }); const w = t.mat('#c4a094'); t.each((x, y, i) => { const v = fbm(x, y, 4, s + 6, 3); if (v > 0.22) { t.M[i] = w; t.H[i] += 0.05; t.L[i] = v < 0.27 ? 0.08 : -0.08 + noise(x, y, 14, s + 3) * 0.18 + (hash(x, y, 3) > 0.95 ? 0.24 : 0); t.S[i] = 0.6; } }); },
      floor1(t, p) { this.floor0(t, p); const sv = { M: t.M.slice(), H: t.H.slice(), L: t.L.slice(), S: t.S.slice() }; planks(t, '#80552f', 4); const s = t.seed; t.each((x, y, i) => { const e = noise(0, y - y % 16, 16, s + 2) * 5; if (x < 7 + e || x > 57 + e || fbm(x, y, 5, s + 3, 3) > 0.34) { t.M[i] = sv.M[i]; t.H[i] = sv.H[i]; t.L[i] = sv.L[i]; t.S[i] = sv.S[i]; } }); },
      ceil(t, p) { facets(t, 5, 5, [p.ceil, '#a87672', '#74484c'], { l: -0.04 }); for (const k of [12, 44]) t.stamp(box(32, k, 40, 4), { c: '#6a4428', h: 0.8, up: 0.2, bev: 2.4, tex: (x, y) => noise(x * 0.25, y, 32, 6) * 0.2 }); },
      wall3(t, p) {                                       // a hole drilled for the powder, and the fuse nobody came back to light
        this.wall0(t, p); { const x = 34.5, y = 25.5; daub(t, ell(x, y + 1.2, 3, 2.9), '#c89a8c', 0.2, { h: 0.6 }); daub(t, ell(x, y, 2.7, 2.7), '#6e3a38', -0.2, { h: 0.5 }); for (const [a, l] of [[-1, 3], [0, 6], [1, 2]]) daub(t, box(x + a, y + 4 + l / 2, 0.5, l / 2), '#d8b0a2', 0.04, { h: 0.6 }); }
        daub(t, uni(seg(34.5, 25, 38.5, 29, 0.8), seg(38.5, 29, 39.5, 37, 0.8), seg(39.5, 37, 43, 41, 0.8), seg(43, 41, 47.5, 39.5, 0.8)), '#8a5c38', 0.04, { h: 0.75 });
      },
      floor2(t, p) {                                      // salt that somebody dropped, and swept up, and dropped
        this.floor0(t, p); for (const q of [[[20, 40], [24, 36], [29, 37], [29, 42], [23, 44]], [[31, 43], [34, 40], [37, 43], [34, 46]], [[25, 47], [28, 45], [30, 48], [27, 50]]]) { t.stamp(poly(q), { c: '#a87c70', h: 0.55, up: 0.3, bev: 1.4, s: 0.7 }); daub(t, poly([q[0], q[1], q[2]]), '#cfa798', 0); } daub(t, uni(seg(38, 20, 50, 26, 0.7, 0.4), seg(40, 17, 51, 22, 0.6, 0.4)), '#6e4a48', -0.2, { h: 0.2 });
      },
      band(t, p) {                                        // sleepers with salt growing on them; above, the ends of the joists, which is as much as you will see of what holds this up
        const s = t.seed, W = '#6a4629', D = '#2c1a1c', C = '#c49a8c';
        t.bands((x, v, n) => { const c = 1.6 + noise(x, 0, 12, s) * 3.4 + (hash(x >> 1, 3, s) > 0.7 ? 1.6 : 0); return v < c ? [C, 0.9, (hash(x >> 1, v, s) - 0.5) * 0.24, 0.6] : (x + 9) % 32 === 0 ? [D, 0.2, -0.2] : v > 14 ? [D, 0.3, -0.2] : [W, 0.62, grainX(t, x, v) * 1.2 - (v < c + 1 ? 0.2 : 0) - ((x + 9) % 32 < 3 ? 0.08 : 0) - (Math.hypot((x + 9) % 32 - 4, v - 9) < 1.2 ? 0.34 : 0)]; },
          (x, v, n) => { const u = (x & 15) - 7.5, w = v - 10, q = Math.max(Math.abs(u), Math.abs(w) * 1.1), r = Math.hypot(u, w); if (v < 5) return [W, 0.9, (v === 0 ? 0.12 : v === 4 ? -0.32 : 0) + grainX(t, x, v + 16)]; return q < 5.4 ? ['#8a6440', 0.75, (q > 4.4 ? (u < 0 || w < 0 ? 0.08 : -0.2) : ((r + n) % 2 < 0.8 ? -0.16 : 0)) - (Math.abs(u - w) < 0.8 && r > 1.5 && u > 0 ? 0.24 : 0)] : [D, 0.1, -0.16 + n * 0.1]; },
          (x, v, n) => v < 3 ? [W, 0.8, (v === 0 ? 0.18 : v === 2 ? -0.24 : 0) + grainX(t, x, v)] : n > 0.3 ? [C, 0.6, 0] : [W, 0.55, grainX(t, x, v) - ((x + 20) % 32 === 0 ? 0.3 : 0) - (v > 13 ? 0.14 : 0)],
          (x, v, n) => v < 6 ? ['#6c6468', v < 2 ? 0.95 : 0.7, (v === 0 ? 0.16 : v === 2 ? -0.24 : v === 5 ? -0.1 : -0.04) + n * 0.16, 0.7] : (x & 15) < 9 ? [W, 0.5, grainX(t, x, v) - ((x & 15) === 0 ? 0.2 : 0)] : [p.floor, 0.25, n * 0.2 - 0.14]);
      },
      column(t, p) {                                      // squared props, still showing the axe, with an iron shoe
        const s = t.seed; t.shafts(8, (u, y, k, n) => { const x = k * 8 + u, W = k & 1 ? '#6e4a2c' : '#644124'; if (y > 56) return ['#5c5458', 0.95, (y === 57 ? 0.16 : y === 63 ? -0.2 : 0) + n * 0.16 + (u === 3 && y === 60 ? 0.26 : 0) - (u === 7 ? 0.22 : 0), 0.7]; if (y > 51 - hash(x, 5, s) * 5 && hash(x, y >> 1, s) > 0.4) return ['#b48a7c', 0.85, (x & 1 ? -0.14 : 0.06), 0.6]; const r = Math.floor((y + hash(k, 1, s) * 9) / 7), a = (y + hash(k, 1, s) * 9) % 7, cut = hash(k, r, s + 2); const split = Math.abs(u - 3 - noise(k * 8, y, 8, s + 4, 5) * 2) < 0.6 && hash(k, y >> 4, s) > 0.45; return [W, split ? 0.25 : 0.55 + (a / 7) * 0.12, (u === 0 ? 0.12 : u === 7 ? -0.34 : u === 6 ? -0.1 : 0) + grainY(t, x, y) + (split ? -0.32 : 0) + (cut > 0.4 ? a < 1 ? -0.18 : a < 2.2 ? 0.1 : 0 : 0)]; });
      }
    },

    /* 11 The Clockwork Crypt: gunmetal, brass, and something behind the panels keeping count */
    11: {
      p: { wall: '#3c566e', floor: '#3c4656', ceil: '#28323f', trim: '#b8843a', brass: '#c8923e' },
      plate(t, p, c) {
        const s = t.seed, m = t.mat(c || p.wall), d = t.mat('#263746'), v = t.mat('#3f7c72');
        t.each((x, y, i) => { const u = x % 32, w = y % 32, e = Math.min(u, 31.9 - u, w, 31.9 - w), n = fbm(x, y, 6, s, 4), h = hash(x >> 5, y >> 5, s); t.M[i] = fbm(x, y, 3, s + 5, 3) > 0.3 ? v : e < 1 ? d : m; t.H[i] = e < 1 ? 0.2 : 0.5 + (e < 3.2 ? 0.1 : 0) + n * 0.04; t.L[i] = e < 1 ? -0.34 : n * 0.13 + (h - 0.5) * 0.14 + (e > 3.2 && e < 4.2 ? -0.16 : 0); t.S[i] = 0.8; });
        const r = []; for (const a of [3, 29, 35, 61]) for (const b of [3, 29, 35, 61]) r.push([a, b]); rivets(t, p.brass, r);
      },
      pipe(t, p, x0, r) { t.stamp((x) => Math.abs(x - x0) - r, { c: p.brass, h: 0.75, up: 0.35, bev: r, s: 1, tex: (x, y) => noise(x, y, 10, 3) * 0.12 }); for (const y of [14, 46]) t.stamp(box(x0, y, r + 1.6, 2.4, 0.8), { c: '#a06c2a', h: 1, up: 0.2, bev: 1.6, s: 0.9 }); },
      wall0(t, p) { this.plate(t, p); this.pipe(t, p, 16, 2.6); this.pipe(t, p, 23, 1.6); },
      wall1(t, p) {
        this.plate(t, p); t.stamp(box(32, 32, 28, 28, 3), { c: '#a4742e', h: 0.75, up: 0.2, bev: 2, s: 0.9 }); t.stamp(box(32, 32, 25, 25, 2), { c: '#16202a', h: 0.05, up: 0, l: -0.3, soft: true, noShadow: true });
        const w = box(32, 32, 25, 25, 2), old = t.stamp; t.stamp = function (f, o) { return old.call(this, inter(f, w), o); };      // the works stay inside their window
        gear(t, 45, 46, 14, 16, '#8a5a24', 0.1, 0.2); gear(t, 24, 26, 15.5, 18, p.brass, 0, 0.4); gear(t, 47, 19, 8.6, 11, '#a8b0b4', 0.2, 0.5); gear(t, 17, 49, 7, 9, '#c87a3a', 0.3, 0.45); t.stamp = old;
      },
      wall2(t, p) {
        this.plate(t, p); const c = [32, 30], ring = (r, w) => (x, y) => Math.abs(Math.hypot(x - c[0], y - c[1]) - r) - w;
        t.stamp(ell(c[0], c[1], 25, 25), { c: p.brass, h: 0.7, up: 0.35, bev: 3, s: 1 }); t.stamp(ell(c[0], c[1], 21, 21), { c: '#f0e2b8', h: 0.4, up: 0, soft: true, noShadow: true, l: 0.02, s: 0.5, tex: (x, y) => fbm(x, y, 4, 6) * 0.12, e: (x, y) => clamp(0.52 - Math.hypot(x - c[0], y - c[1]) * 0.012, 0.1, 0.6) });
        const tk = []; for (let k = 0; k < 12; k++) { const a = k * PI / 6, l = k % 3 ? 2.2 : 4.4; tk.push(seg(c[0] + Math.cos(a) * 18.6, c[1] + Math.sin(a) * 18.6, c[0] + Math.cos(a) * (18.6 - l), c[1] + Math.sin(a) * (18.6 - l), k % 3 ? 0.6 : 1)); } daub(t, uni(...tk, ring(14, 0.35)), '#4a3020', -0.2, { e: 0.05 });
        t.stamp(uni(seg(c[0], c[1], c[0] - 4, c[1] - 11, 1.5, 0.8), seg(c[0], c[1], c[0] + 6, c[1] - 15.4, 1, 0.5)), { c: '#1c1a28', h: 0.6, up: 0.1, bev: 1, l: -0.1, s: 0.6 }); t.stamp(ell(c[0], c[1], 2.2, 2.2), { c: p.brass, h: 0.8, up: 0.2, bev: 1.6, s: 1 });
        t.stamp(box(32, 59, 13, 3.4, 1), { c: p.brass, h: 0.7, up: 0.2, bev: 2, s: 0.9 }); daub(t, uni(box(27, 59, 2.4, 0.6), box(35, 59, 3.6, 0.6)), '#4a3020', -0.3);
      },
      floor0(t, p) { const s = t.seed, m = t.mat(p.floor), d = t.mat('#1c242e'), b = t.mat(p.brass); t.each((x, y, i) => { const u = x % 32, w = y % 32, e = Math.min(u, 31.9 - u, w, 31.9 - w), n = fbm(x, y, 6, s, 4), a = ((x + y) % 8), c = ((x - y + 64) % 8), k = ((x + y) >> 3) + ((x - y + 64) >> 3) & 1, tread = e > 4 && (k ? Math.abs(a - 4) < 1.1 && c > 1.5 && c < 6.5 : Math.abs(c - 4) < 1.1 && a > 1.5 && a < 6.5); t.M[i] = e < 0.9 ? d : e < 2.6 ? b : m; t.H[i] = e < 0.9 ? 0.2 : tread ? 0.72 : 0.5; t.L[i] = e < 0.9 ? -0.3 : e < 2.6 ? -0.1 + n * 0.14 : n * 0.16 + (tread ? 0.14 : -0.06); t.S[i] = 0.8; }); },
      floor1(t, p) { this.floor0(t, p); t.stamp(ell(32, 32, 24, 24), { c: p.brass, h: 0.6, up: 0.1, bev: 2, s: 1 }); t.stamp(ell(32, 32, 21, 21), { c: '#140e0c', h: 0.05, up: 0, l: -0.35, soft: true, noShadow: true, e: 0.02 }); const w = ell(32, 32, 21, 21), old = t.stamp; t.stamp = function (f, o) { return old.call(this, inter(f, w), Object.assign({}, o, { e: 0.14 })); }; gear(t, 26, 27, 13, 15, '#c07a30', 0, 0.12); gear(t, 45, 43, 9, 11, '#d89a48', 0.2, 0.14); t.stamp = old; t.stamp(inter(uni(...[-15, -5, 5, 15].map(k => box(32 + k, 32, 1.1, 24))), w), { c: '#3a4452', h: 0.6, up: 0.2, bev: 1.2, s: 0.9 }); },
      ceil(t, p) { this.plate(t, Object.assign({}, p, { brass: '#7a5a2c' }), p.ceil); t.stamp((x, y) => Math.abs(y - 16) - 2.4, { c: '#8a6430', h: 0.8, up: 0.3, bev: 2.4, s: 0.9 }); gear(t, 46, 46, 11, 13, '#6a4c26', 0, 0.55); },
      wall3(t, p) {                                       // a repair, with one rivet left over
        this.wall0(t, p); t.stamp(box(47, 47, 8.4, 7, 1), { c: '#54707c', h: 0.68, up: 0.08, bev: 1.4, s: 0.8, tex: (x, y) => noise(x, y, 6, 4, 30) * 0.14 }); rivets(t, '#8a6a34', [[41, 42.4], [53, 42.4], [41, 51.6]]); t.stamp(ell(53, 51.6, 1.3, 1.3), { c: '#16202a', h: 0.3, up: 0, l: -0.4, soft: true, noShadow: true }); daub(t, seg(53, 53, 53.4, 58, 0.7, 0.3), '#7a4a2c', -0.06);
        t.stamp(ell(19.5, 30, 4.2, 4.2), { c: '#8a6430', h: 0.9, up: 0.25, bev: 1.6, s: 0.9 }); daub(t, ell(19.5, 30, 2.7, 2.7), '#cfc09a', -0.06, { h: 1 }); daub(t, seg(19.5, 30.4, 21, 28.4, 0.4), '#6a2020', -0.1);
      },
      floor2(t, p) {                                      // a drop of oil, and what it was meant for
        this.floor0(t, p); t.each((x, y, i) => { const d = Math.hypot((x - 45) / 8, (y - 17) / 6) + noise(x, y, 9, 5) * 0.3; if (d < 1) { t.L[i] = d > 0.86 ? 0.02 : -0.2 + (Math.hypot(x - 42, y - 15) < 1.6 ? 0.3 : 0); t.S[i] = 1; t.H[i] = 0.5; } }); gear(t, 18, 47, 4.6, 8, '#8a5e2a', 0.2, 0.55);
      },
      band(t, p) {                                        // a rack for something very large to climb along, and the chain that pulls it
        const s = t.seed, I = '#34465a', D = '#151d28', b = '#96692c', link = ['..............', '..####........', '.######.......', '##....########', '##....########', '.######.......', '..####........'], teeth = ['.######.', '.######.', '..####..', '..####..'];
        t.bands((x, v, n) => v < 4 ? [b, 0.85, (v === 0 ? 0.14 : v === 3 ? -0.24 : 0) + n * 0.1, 0.9] : v < 8 ? (pick(teeth, x, v - 4) === '#' ? [b, 0.8, ((x & 7) < 3 ? 0.1 : (x & 7) > 4 ? -0.14 : 0) + n * 0.1, 0.9] : [D, 0.1, -0.2, 0.4]) : [I, 0.5, n * 0.16 + (v === 8 ? -0.2 : 0) - ((x & 31) === 0 ? 0.3 : 0) + (Math.hypot((x & 15) - 7.5, v - 12) < 1.4 ? 0.22 : 0), 0.8],
          (x, v, n) => { if (v < 3 || v > 12) return [I, 0.85, (v === 0 || v === 13 ? 0.18 : v === 2 || v === 15 ? -0.26 : 0) + n * 0.1, 0.9]; const X = Math.floor(x * 7 / 8), c = pick(link, X % 14, v - 4); return c === '#' ? [b, 0.75, (v < 7 ? 0.1 : -0.08) + n * 0.1, 0.9] : [D, 0.12, -0.18, 0.4]; },
          (x, v, n) => v < 3 ? [b, 0.85, (v === 0 ? 0.16 : v === 2 ? -0.24 : 0) + (x % 4 === 0 ? -0.14 : 0), 0.9] : [I, (x + v * 2) % 8 < 2 ? 0.7 : 0.5, (x + v * 2) % 8 < 2 ? 0.1 : n * 0.16 - 0.06 - (v > 13 ? 0.14 : 0), 0.8],
          (x, v, n) => { const q = (x & 31) < 5, f = Math.sin((v + 0.5) / 16 * 3.14); return [q ? b : I, 0.4 + f * 0.4 + (q ? 0.1 : 0), f * 0.24 - 0.18 - (v - 8) * 0.015 + ((x & 31) === 5 ? -0.24 : (x & 31) === 0 ? 0.1 : 0) + n * 0.08, 0.9]; });
      },
      column(t, p) {                                      // lead screws with a brass nut on each. If they turn, leave
        t.shafts(8, (u, y, k, n, r) => { const v = y > 56 ? y - 57 : y > 22 && y < 32 ? y - 23 : -1, h = y > 56 ? 7 : 9; if (v >= 0) return ['#96692c', 0.95, (u < 2 ? 0.04 : u < 6 ? 0.12 : -0.2) + (v === 0 ? 0.12 : v === h - 1 ? -0.26 : 0) + (u === 1 || u === 5 ? -0.12 : 0) + n * 0.1, 0.95]; const q = (y + u * 0.5 + (k & 1) * 2) % 4; return [q < 1 ? '#1c2632' : '#4e6072', q < 1 ? 0.25 : 0.7, q < 1 ? -0.24 + r * 0.4 : r + (q < 2 ? 0.16 : q > 3 ? -0.08 : 0.02) + n * 0.1 - (y === 32 || y === 56 ? 0.2 : 0), 0.95]; });
      }
    },

    /* 12 The Buried Theatre: plush, painted sky, two faces that have seen the reviews */
    12: {
      p: { wall: '#a01f36', floor: '#a87848', ceil: '#2c3a66', trim: '#d0a042', gold: '#dcae4c' },
      drape(t, p, foot) {
        const s = t.seed, m = t.mat(p.wall), g = t.mat(p.gold), d = t.mat('#5e1030');
        t.each((x, y, i) => {
          const sway = noise(x, y, 4, s, 2) * 1.8, a = (x + sway) / 64 * 2 * PI * 6, f = Math.cos(a) * 0.72 + Math.cos(a * 0.5 + 1) * 0.28, n = noise(x, y, 32, s + 2) * 0.05;
          t.M[i] = f < -0.62 ? d : m; t.H[i] = 0.45 + f * 0.34; t.L[i] = f * 0.13 - Math.sin(a) * 0.12 + n - 0.02; t.S[i] = 0.25;
          if (foot && y > 53) { const fr = y > 57; t.M[i] = g; t.H[i] += 0.1; t.L[i] = f * 0.14 + (fr ? ((x & 1) ? -0.22 : 0.06) : (y === 54 || y === 57 ? -0.2 : 0.06)); t.S[i] = 0.7; }
        });
      },
      wall0(t, p) {
        this.drape(t, p, true);
        const sw = c => (x, y) => { const u = (x - c) / 16; return Math.max(y - (8 + (1 - u * u) * 7), Math.abs(u) - 1); };
        for (const c of [16, 48]) t.stamp(sw(c), { c: '#b32a40', h: 0.8, up: 0.15, bev: 3, s: 0.3, tex: (x, y) => { const u = (x - c) / 16; return Math.sin((y + u * u * 7) * 1.5) * 0.13; } });
        t.stamp((x, y) => { const u = ((x % 32) - 16) / 16; return Math.abs(y - (8.6 + (1 - u * u) * 7)) - 1.4; }, { c: p.gold, h: 0.9, up: 0.1, bev: 1.4, s: 0.8, tex: (x) => ((x & 1) ? -0.14 : 0.06) });
        for (const c of [0, 32, 64]) { t.stamp(uni(ell(c, 9, 2.8, 2.8), box(c, 16, 1.8, 5)), { c: p.gold, h: 0.95, up: 0.2, bev: 2, s: 0.8, tex: (x, y) => (y > 12 && (x & 1) ? -0.2 : 0) }); }
        t.stamp(box(32, 2, 40, 2.4), { c: p.gold, h: 0.95, up: 0.2, bev: 2, s: 0.9 });
      },
      wall1(t, p) {
        // a painted flat: evening over a country that never existed
        const s = t.seed, sky = ['#22386e', '#34548c', '#5a7ca4', '#c08a72'].map(c => t.mat(c));
        t.each((x, y, i) => { const v = clamp((y + noise(x, y, 5, s) * 4) / 46, 0, 0.99), n = noise(x, y, 26, s + 3, 5); t.M[i] = sky[Math.floor(v * 4)]; t.H[i] = 0.5 + noise(x, y, 32, s) * 0.03; t.L[i] = n * 0.12 + 0.02; });
        const hill = (f, c, l) => daub(t, (x, y) => f(x) - y, c, l, { tex: (x, y) => noise(x, y, 18, 4, 6) * 0.16 });
        hill(x => 43 - Math.sin(x / 64 * 2 * PI) * 5, '#4a5a7a', 0); hill(x => 49 + Math.sin(x / 64 * 4 * PI + 1) * 3, '#3c6a52', 0.02); hill(x => 55 - Math.sin(x / 64 * 2 * PI + 2) * 3, '#4e7c3e', 0.02);
        daub(t, ell(45, 15, 7, 7), '#f2e6b4', 0.12, { e: 0.3 }); for (const q of [[42.6, 13.4], [47.4, 13.4]]) daub(t, ell(q[0], q[1], 0.9, 1.1), '#8a7a4c', -0.1); daub(t, (x, y) => Math.abs(Math.hypot(x - 45, y - 15) - 3.4) - 0.5 + (y < 16.2 ? 5 : 0), '#8a7a4c', -0.1);
        const st = (x, y, r) => daub(t, (X, Y) => Math.hypot(X - x, Y - y) - r * (0.42 + 0.58 * Math.pow(Math.abs(Math.cos(Math.atan2(Y - y, X - x) * 2.5 + 0.8)), 2)), '#ffe9a0', 0.12, { e: 0.45 }); st(13, 11, 4); st(26, 21, 2.8); st(30, 7, 2.4); st(7, 25, 2.4); st(58, 28, 2.6);
        daub(t, uni(ell(16, 33, 9, 2.6), ell(22, 31, 5, 3), ell(12, 31.4, 4, 2.4)), '#c8c4cc', 0.02, { tex: (x, y) => noise(x, y, 16, 7) * 0.14 });
        // the cottage is one inch thick
        daub(t, box(20, 48, 5, 4.4), '#c8b088', 0); daub(t, (x, y) => Math.max(Math.abs(x - 20) - (y - 37) * 1.15, y - 44), '#8c3a2c', 0); daub(t, box(20, 48.6, 1.4, 2), '#ffd070', 0.1, { e: 0.5 });
        t.stamp((x, y) => Math.min(x + 0.5, 64 - x + 0.5) - 2.6, { c: '#8c6238', h: 0.8, up: 0.2, bev: 1.6 }); t.stamp(box(32, 61.6, 40, 2.6), { c: '#8c6238', h: 0.8, up: 0.2, bev: 1.6 }); t.stamp(box(32, 1.6, 40, 2), { c: '#8c6238', h: 0.8, up: 0.2, bev: 1.6 });
      },
      wall2(t, p) {
        this.drape(t, p, false); const g = p.gold, IV = '#efe2c4';
        t.stamp((x, y) => Math.abs(box(32, 32, 28.6, 29, 5)(x, y)) - 2.8, { c: g, h: 0.8, up: 0.3, bev: 2.6, s: 0.9, tex: (x, y) => ((x + y) % 7 < 1 ? -0.16 : 0) });
        const mask = (cx, cy, sad, c) => {
          t.stamp((x, y) => { const v = (y - cy) / 13, w = 10.4 * Math.sqrt(clamp(1 - Math.pow(Math.max(v, -0.7) < 0 ? v / 1 : v, 2) * (v > 0 ? 1 : 0.55), 0, 1)); return Math.max(Math.abs(x - cx) - w, Math.abs(y - cy) - 12.6); }, { c, h: 0.75, up: 0.35, bev: 5, s: 0.7 });
          const dk = { c: '#1c0a1c', h: 0.3, up: 0, l: -0.4, soft: true, noShadow: true }, q = sad ? 1 : -1;
          for (const k of [-1, 1]) t.stamp((x, y) => Math.abs(y - (cy - 3 + q * -1.1 * (1 - Math.pow((x - cx - k * 4.3) / 3.2, 2)) * 1.4 + (sad ? k * (x - cx - k * 4.3) * 0.36 : 0))) - 1.25 + (Math.abs(x - cx - k * 4.3) > 3.2 ? 5 : 0), dk);
          t.stamp((x, y) => { const u = (x - cx) / 6.4, c0 = cy + 5 + (sad ? 2.4 * u * u : -2.8 * u * u + 1.2); return Math.abs(y - c0) - 2.1 * Math.sqrt(clamp(1 - u * u, 0, 1)) + (Math.abs(u) > 1 ? 5 : 0); }, dk);
          t.stamp(seg(cx, cy - 2, cx, cy + 1.6, 0.9, 1.5), { c, h: 1, up: 0.2, bev: 1.4, s: 0.7, noShadow: true });
        };
        // ribbons first
        t.stamp(uni(seg(13, 36, 9, 50, 1.6), seg(50, 40, 55, 53, 1.6), seg(30, 48, 26, 57, 1.5)), { c: '#3c6aa0', h: 0.7, up: 0.2, bev: 1.6 });
        mask(41, 38, true, '#d8b45c'); mask(23, 24, false, IV); daub(t, seg(48, 38, 48.4, 43, 0.9, 1.3), '#7ac0e8', 0.1, { e: 0.2 });
      },
      floor0(t, p) { planks(t, p.floor, 5); const s = t.seed; t.each((x, y, i) => { t.S[i] = 0.4; if (fbm(x, y, 3, s + 4, 3) > 0.3) t.L[i] -= 0.12; }); for (const q of [[4, 6], [36, 6], [20, 19], [52, 19], [4, 32], [36, 32], [20, 45], [52, 45], [4, 58], [36, 58]]) t.stamp(ell(q[0], q[1], 0.9, 0.9), { c: '#4a3a34', h: 0.6, up: 0.1, bev: 1, noShadow: true }); },
      floor1(t, p) { this.floor0(t, p); if (hash(1, 2, t.seed) < 2) { daub(t, (x, y) => Math.min(seg(24, 24, 40, 40, 1.1)(x, y), seg(40, 24, 24, 40, 1.1)(x, y)) + noise(x, y, 20, 3) * 0.7, '#e8e4da', 0.05); } daub(t, (x, y) => Math.abs(Math.hypot(x - 32, y - 32) - 17) - 0.8 + noise(x, y, 18, 6) * 0.8, '#e8e4da', 0); },
      ceil(t, p) { const s = t.seed, m = t.mat(p.ceil); t.each((x, y, i) => { const n = fbm(x, y, 5, s, 3); t.M[i] = m; t.H[i] = 0.4 + n * 0.06; t.L[i] = n * 0.13 - 0.05; }); for (let k = 0; k < 9; k++) { const x0 = hash(k, 1, 7) * 64, y0 = (k * 7.1 + hash(k, 2, 7) * 4) % 64, r = 2 + hash(k, 3, 7) * 2.4; t.stamp(wrapXY(within((X, Y) => Math.hypot(X - x0, Y - y0) - r * (0.42 + 0.58 * Math.pow(Math.abs(Math.cos(Math.atan2(Y - y0, X - x0) * 2.5 + 0.8)), 2)), x0 - r, y0 - r, x0 + r, y0 + r)), { c: p.gold, h: 0.55, up: 0.15, bev: 1.4, s: 0.9, e: 0.25 }); } },
      wall3(t, p) {                                       // moths, and a patch by somebody from wardrobe
        this.wall0(t, p); const m = t.mat('#b03c34'), th = t.mat('#d0a87a'); t.each((x, y, i) => { const a = (x - 40) + (y - 38) * 0.12, b = (y - 38) - (x - 40) * 0.12, q = Math.max(Math.abs(a), Math.abs(b)); if (q > 7) return; const st = q > 5.4 && q < 6.4 && (Math.abs(a) > Math.abs(b) ? (Math.round(b) & 3) < 2 : (Math.round(a) & 3) < 2); t.M[i] = st ? th : m; t.L[i] = t.L[i] * 0.7 + (st ? 0 : q > 6.2 ? -0.24 : ((Math.round(a) >> 2) + (Math.round(b) >> 2) & 1 ? -0.1 : 0)); }); for (const [x, y, r] of [[21, 31, 1.6], [24, 36, 1], [18, 43, 1.2]]) t.stamp(ell(x, y, r, r * 1.2), { c: '#1c0a1c', h: 0.1, up: 0, l: -0.36, soft: true });
      },
      floor2(t, p) {                                      // a trap, let into the boards. Closed, at the moment
        this.floor0(t, p); const f = box(34, 32.4, 13.6, 12.4), d = t.mat('#5a3826'); t.each((x, y, i) => { const q = Math.abs(f(x + 0.5, y + 0.5)); if (q < 0.5) { t.M[i] = d; t.L[i] = -0.2; t.H[i] = 0.3; } else if (f(x + 0.5, y + 0.5) < 0) t.L[i] -= 0.05; }); t.stamp((x, y) => Math.abs(Math.hypot(x - 34, y - 39) - 2.4) - 0.8, { c: '#8a7040', h: 0.6, up: 0.15, bev: 1, s: 0.9 }); for (const x of [26, 42]) t.stamp(box(x, 21.4, 2.4, 1.4, 0.4), { c: '#5c5450', h: 0.6, up: 0.1, bev: 1, s: 0.7 });
      },
      band(t, p) {                                        // mahogany with a gilt bead, and running lamps. One in every so many has gone, as they do
        const s = t.seed, W = '#50222a', D = '#24101a', g = '#a67c34';
        t.bands((x, v, n) => { const u = x & 31, e = Math.min(u, 31 - u, v - 5, 14 - v); if (v < 4) return [W, 0.9, (v === 0 ? 0.2 : v === 3 ? -0.24 : 0.04) + grainX(t, x, v), 0.6]; if (v === 4 || v === 15) return [D, 0.3, -0.2]; return e === 1 || e === 2 && false ? [g, 0.75, (v < 9 && u < 28 ? 0.06 : -0.1) + ((x + v) & 1 ? -0.1 : 0), 0.9] : [W, e < 1 ? 0.7 : 0.5, grainX(t, x, v) - (e < 1 ? 0 : 0.08), 0.6]; },
          (x, v, n) => { const u = (x & 7) - 3.5, r = Math.hypot(u, v - 7.5), out = hash(x >> 3, 4, s) > 0.8; if (v < 3 || v > 11) return [g, 0.85, (v === 0 || v === 12 ? 0.08 : v === 2 || v > 13 ? -0.28 : -0.04) + n * 0.1 + (v === 13 && (x & 3) === 0 ? -0.16 : 0), 0.9]; if (r < 2.6) return out ? ['#5c5048', 0.8, r < 1.4 ? 0 : -0.16, 0.9] : ['#f0c878', 0.8, r < 1.3 ? 0.14 : -0.12, 0.8, r < 1.3 ? 0.6 : 0.28]; return r < 3.6 ? [g, 0.5, -0.2, 0.7] : [D, 0.25, -0.1, 0.4]; },
          (x, v, n) => v < 3 ? [g, 0.85, (v === 0 ? 0.12 : v === 2 ? -0.26 : 0) + ((x & 3) === 0 ? -0.12 : 0), 0.9] : ['#7a5030', 0.55, grainX(t, x, v) - (v > 13 ? 0.14 : 0) - (x % 32 === 20 ? 0.3 : 0), 0.4],
          (x, v, n) => { const u = (x & 15) - 7.5, r = Math.hypot(u, v - 15), a = Math.atan2(15 - v, u) * 3.2; return r < 14.5 && r / 14.5 < 1 && Math.abs(u) < 7.4 ? [g, 0.4 + Math.abs(Math.sin(a)) * 0.4, Math.abs(Math.sin(a)) * 0.24 - 0.2 + (r > 13 ? 0.1 : 0), 0.9] : [D, 0.1, -0.2]; });
      },
      column(t, p) {                                      // barley sugar, gilt on crimson. The gilt is paint, and the marble was never going to be marble
        t.shafts(8, (u, y, k, n, r) => { const v = y > 56 ? y - 57 : -1; if (v >= 0) return ['#a67c34', 0.95, r * 0.6 + (v === 0 || v === 4 ? 0.14 : v === 3 || v === 6 ? -0.3 : 0.02), 0.95]; const a = ((u * 1.0 + y * 0.5 + 0.25) % 8), g = a < 3.4, e = g ? a < 1 || a > 2.6 : a < 4.4; return [g ? '#a67c34' : '#6e1c30', (g ? 0.85 : 0.5) - (e ? 0.12 : 0), r + 0.02 + (g ? (a < 1 ? 0.14 : a > 2.6 ? -0.16 : 0.04) : e ? -0.22 : 0) + n * 0.1 - (y === 56 ? 0.2 : 0), g ? 0.95 : 0.4]; });
      }
    },

    /* 13 The Drowned Library: shelves to the ceiling, ink to the ankles */
    13: {
      p: { wall: '#6a452c', floor: '#5a4030', ceil: '#3c2a22', trim: '#8f6a3a', shelf: '#7a5030' },
      press(t, p, seed, skip, o) {
        const m = t.mat('#1c120e'); t.each((x, y, i) => { t.M[i] = m; t.H[i] = 0.05; t.L[i] = -0.2; });
        [16, 32, 48, 64].forEach((y, k) => { if (!(skip && skip.includes(k))) books(t, 3, 61, y - 3, 12.4, seed + k * 7, o); });
        const w = (x, y) => noise(x * 0.3, y, 32, 5) * 0.2;
        [16, 32, 48, 64].forEach(y => t.stamp(box(32, y - 1.5, 40, 1.5), { c: p.shelf, h: 0.8, up: 0.15, bev: 1.4, tex: w, s: 0.3 })); for (const x of [0, 64]) t.stamp((X) => Math.abs(X - x) - 3.2, { c: p.shelf, h: 0.85, up: 0.2, bev: 2, tex: (x, y) => noise(x, y * 0.3, 32, 5) * 0.2, s: 0.3 });
        // the tide mark, and what it left
        const s = t.seed; t.each((x, y, i) => { const v = y - 52 - noise(x, 0, 5, s) * 5; if (v > 0) { t.L[i] -= 0.1 + Math.min(0.12, v * 0.02); t.S[i] = 0.9; } });
      },
      wall0(t, p) { this.press(t, p, 11, null, { full: true }); },
      wall1(t, p) {
        this.press(t, p, 40); const a = arch(32, 46, 13, 38), W = '#8f6234';
        t.stamp((x, y) => Math.max(a(x, y) - 3.6, -a(x, y)), { c: W, h: 0.9, up: 0.2, bev: 2.2, s: 0.4 }); t.stamp(a, { c: '#1f4a38', h: 0.1, up: -0.05, l: -0.1, soft: true, noShadow: true, e: (x, y) => clamp(0.34 - Math.hypot(x - 32, y - 25) * 0.02, 0, 0.4) });
        // a green shaded lamp, still lit, on principle
        t.stamp(uni(box(32, 38, 1.2, 7), box(32, 44, 6, 1.6, 1)), { c: '#d8a84a', h: 0.6, up: 0.3, bev: 1.5, s: 1 }); t.stamp((x, y) => Math.max(Math.abs(x - 32) - (3.4 + (y - 20) * 0.62), 20 - y, y - 30), { c: '#5af090', h: 0.7, up: 0.3, bev: 4, s: 1, e: 0.8, l: 0.06 }); t.stamp(ell(32, 31, 3, 1.6), { c: '#f4ffd8', h: 0.6, up: 0.1, e: 1, noShadow: true });
        t.stamp(box(32, 47.6, 18, 2), { c: W, h: 0.95, up: 0.2, bev: 1.6 });
      },
      wall2(t, p) {
        this.press(t, p, 77, [1, 2, 3]); const W = '#8a5c34', s = t.seed;
        for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) {
          const cx = 11 + k * 14, cy = 20.6 + j * 11.6, out = hash(j * 4 + k, 3, 5) > 0.84;
          t.stamp(box(cx, cy, 6.6, 5.3, 0.6), { c: W, h: out ? 0.95 : 0.6, up: 0.25, bev: 1.6, s: 0.35, tex: (x, y) => noise(x * 0.4, y, 32, 5 + k) * 0.18 }); t.stamp(box(cx, cy - 1.6, 3.4, 1.7), { c: '#e0d4b0', h: out ? 1.1 : 0.85, up: 0, l: 0.02, noShadow: true, tex: (x) => (x % 2 ? -0.16 : 0) });
          t.stamp((x, y) => Math.abs(Math.hypot(x - cx, y - cy - 2) - 1.8) - 0.6 + (y < cy + 2 ? 4 : 0), { c: '#dcae4c', h: 1, up: 0.2, bev: 1, s: 1 }); if (out) t.stamp(box(cx, cy - 5.8, 5, 1.6), { c: '#e0d4b0', h: 0.8, up: 0.1, bev: 1 });
        }
        // ink has got in at the top and is on its way down
        for (const q of [[18, 14, 26, 1.7], [22, 14, 12, 1.2], [47, 14, 36, 2]]) drip(t, '#1a1830', q[0], q[1], q[2], q[3]);
      },
      floor0(t, p) { const s = t.seed, m = t.mat(p.floor), a = t.mat('#6e5038'), g = t.mat('#1c1412'); t.each((x, y, i) => { const X = x % 32, Y = (y + (x >> 5) * 0) % 32, u = X + Y, v = X - Y + 32, h1 = Math.floor(u / 8), k = (Math.floor(v / 16) + h1) & 1, a0 = k ? u : v, b0 = k ? v : u, d = Math.min(a0 % 8, 8 - a0 % 8), id = Math.floor(a0 / 8) * 17 + Math.floor(b0 / 16) * 5 + k, h = hash(id, 2, s), n = noise(k ? b0 : a0, k ? a0 : b0, 30, s + id, 5); t.M[i] = d < 0.6 ? g : h > 0.6 ? a : m; t.H[i] = d < 0.6 ? 0.3 : 0.5 + (h - 0.5) * 0.08; t.L[i] = d < 0.6 ? -0.2 : (h - 0.5) * 0.22 + n * 0.12; t.S[i] = 0.55; }); wet(t, 0.18, '#16142a'); },
      floor1(t, p) { this.floor0(t, p); wet(t, -0.06, '#16142a', 9); paper(t, 18, 20, 0.5); paper(t, 44, 40, -0.8); paper(t, 26, 50, 1.9); },
      ceil(t, p) { const s = t.seed, a = t.mat(p.ceil), g = t.mat('#24402f'); t.each((x, y, i) => { const u = x % 32, v = y % 32, d = Math.min(u, 31.9 - u, v, 31.9 - v), n = noise(x, y * 0.3, 32, s); t.M[i] = d < 5 ? a : g; t.H[i] = d < 5 ? 0.75 - (d > 3.6 ? 0.2 : 0) : 0.25; t.L[i] = d < 5 ? (d > 3.6 ? -0.2 : 0.04) + n * 0.1 : -0.1 + fbm(x, y, 5, s, 3) * 0.14; t.S[i] = 0.3; }); },
      wall3(t, p) {                                       // a gap where some are out on loan, and the last reader, who did not return his either
        this.wall0(t, p); t.stamp(box(33, 39, 12.5, 5.6), { c: '#1c120e', h: 0.05, up: 0, l: -0.24, soft: true, noShadow: true }); t.skull(30, 38, 0.94, '#c8b994', -0.04); t.stamp(turned(41, 39.2, 0.42, box(0, 0, 1.7, 5.2)), { c: '#6a3a5c', h: 0.5, up: 0.2, bev: 1.4, s: 0.25 }); daub(t, turned(41, 39.2, 0.42, box(0, -3, 1.7, 0.5)), '#b8944c', 0); daub(t, uni(seg(21.4, 33.6, 25, 34, 0.35), seg(21.4, 33.6, 21.8, 37, 0.35), seg(21.6, 36, 24, 33.8, 0.35)), '#7c7468', -0.1);
      },
      floor2(t, p) {                                      // a bookmark
        this.floor0(t, p); t.stamp(turned(41, 36, 0.8, box(0, 0, 1.6, 6)), { c: '#8c2f33', h: 0.58, up: 0.04, bev: 1, l: 0.02 }); daub(t, turned(41, 36, 0.8, box(0, -4.4, 1.6, 0.5)), '#c89c4c', 0); daub(t, turned(41, 36, 0.8, uni(seg(-0.8, 6, -1.6, 9, 0.4), seg(0.4, 6, 0.6, 9.4, 0.4))), '#c89c4c', -0.06);
      },
      band(t, p) {                                        // panelled oak with a tide mark in ink; brackets above, and the numbers of shelves that are now under something
        const s = t.seed, W = '#6a4a2a', K = '#1a1830', g = '#94743a';
        t.bands((x, v, n) => { const u = x & 15, e = Math.min(u, 15 - u, v - 4, 15 - v), ink = v > 9.5 + noise(x, 0, 8, s) * 3; const l = v < 4 ? (v === 0 ? 0.16 : v === 3 ? -0.28 : 0.02) : e < 2 ? 0.02 : e < 3 ? (v < 9 || u < 8 ? -0.24 : 0.1) : -0.04; return [ink ? K : W, v < 4 ? 0.88 : e < 2 ? 0.65 : 0.45, l + grainX(t, x, v) + (ink ? 0.06 : 0), ink ? 1 : 0.35]; },
          (x, v, n) => { const u = x & 7, X = (x & 31) - 15.5, tag = Math.abs(X) < 6 && v > 4 && v < 12; if (v < 4) return [W, 0.9, (v === 0 ? 0.14 : v === 3 ? -0.3 : 0.02) + grainX(t, x, v), 0.4]; if (tag) { const e = Math.min(6 - Math.abs(X), v - 4, 12 - v); return e < 1.2 ? [g, 0.85, v < 8 ? 0.06 : -0.12, 0.9] : ['#a89a78', 0.7, v === 8 && Math.abs(X) < 3.6 && (x & 3) !== 1 ? -0.4 : -0.04, 0.1]; } if (v > 13) return [W, 0.6, v === 14 ? 0.1 : -0.16, 0.3]; return u > 0 && u < 6 && v < 7 + (u < 3 ? 5 : 5 - (u - 3)) ? [W, 0.8, (u === 1 ? 0.1 : u === 5 ? -0.16 : 0) - (v - 4) * 0.016 + n * 0.1, 0.4] : ['#241610', 0.15, -0.16]; },
          (x, v, n) => v < 3 ? [g, 0.85, (v === 0 ? 0.1 : v === 2 ? -0.26 : -0.04) + n * 0.1, 0.8] : v > 12 ? [K, 0.4, -0.1, 0.9] : [W, 0.55, grainX(t, x, v) - (x % 32 === 24 ? 0.3 : 0), 0.4],
          (x, v, n) => [v > 11 + noise(x, 0, 8, s + 3) * 2 ? K : W, 0.4 + Math.sin((v + 0.5) / 16 * 3.14) * 0.4, grainX(t, x, v) - (v - 7) * 0.02, 0.5]);
      },
      column(t, p) {                                      // reeded oak with a brass number on it. The ink has climbed as far as it could be bothered
        const s = t.seed, W = '#6e4a2a', K = '#1a1830', g = '#94743a', num = ['..#..', '.##..', '..#..', '..#..', '.###.']; t.shafts(8, (u, y, k, n) => { const x = k * 8 + u, ink = y > 50 + noise(x, 0, 16, s) * 5, c = ink ? K : W; if (y > 56) return [c, 0.92, (y === 57 ? 0.16 : y === 60 ? -0.24 : y === 63 ? -0.16 : 0.02) + n * 0.1 - (u === 7 ? 0.2 : 0), ink ? 1 : 0.4]; if (y > 17 && y < 28) { const e = Math.min(u, 6 - u, y - 18, 27 - y); if (e >= 0 && u < 7) { const d = pick(num, u - 1, y - 20); return e < 1 ? [g, 0.9, y < 20 || u === 0 ? 0.1 : -0.14, 0.9] : [g, 0.8, u > 0 && y > 19 && y < 25 && d === '#' ? -0.44 : -0.04, 0.8]; } } const rd = u === 7 ? -0.34 : u === 0 ? 0.08 : u % 2 ? -0.16 : 0.06; return [c, u % 2 ? 0.45 : 0.65, rd + grainY(t, x, y) - (y === 56 || y === 28 ? 0.18 : 0) + (ink ? 0.05 : 0), ink ? 1 : 0.35]; });
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
