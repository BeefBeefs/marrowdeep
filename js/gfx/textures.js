/* Marrowdeep textures: every wall, floor and ceiling is painted here as a height field plus materials, then shaded with the
   same 6-step ramps as the sprites. Each set is 64x64 and tiles. Besides the canvases of the public contract, a set carries
   `layers`: raw RGBA arrays for the renderer (colour + emissive in alpha, normal.xy + height + gloss). */
(function (root) {
  'use strict';
  const MD = root.MD;
  const N = 64, N2 = N * N;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const hex = c => '#' + c.map(v => ('0' + Math.round(clamp(v, 0, 255)).toString(16)).slice(-2)).join('');
  const luma = c => (c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15) / 255;
  const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return hex([0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t)); };
  /* keep the hue a biome asked for, but bring its brightness into the range the lighting is tuned for */
  function tone(c, lo, hi) {
    const v = rgb(c), l = Math.max(0.01, luma(v)), t = clamp(l, lo, hi), k = t / l;
    return hex(v.map(x => x * k));
  }

  /* ---------- painting surface ---------- */
  function hash(x, y, s) { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
  /* tiling value noise: f lattice cells across the texture, -1..1. The four corners are hashed in place: this runs a million times per set */
  function noise(x, y, f, s, fy) {
    fy = fy || f; x = x / N * f; y = y / N * fy;
    const x0 = Math.floor(x), y0 = Math.floor(y); let u = x - x0, v = y - y0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    let X0 = x0, X1 = x0 + 1, Y0 = y0, Y1 = y0 + 1;
    if (X0 < 0 || X1 >= f) { X0 = ((X0 % f) + f) % f; X1 = ((X1 % f) + f) % f; } if (Y0 < 0 || Y1 >= fy) { Y0 = ((Y0 % fy) + fy) % fy; Y1 = ((Y1 % fy) + fy) % fy; }
    X0 = Math.imul(X0, 374761393); X1 = Math.imul(X1, 374761393); const S = Math.imul(s | 0, 1442695041); Y0 = Math.imul(Y0, 668265263) ^ S; Y1 = Math.imul(Y1, 668265263) ^ S;
    let a = X0 ^ Y0, b = X1 ^ Y0, c = X0 ^ Y1, d = X1 ^ Y1;
    a = Math.imul(a ^ a >>> 13, 1274126177); b = Math.imul(b ^ b >>> 13, 1274126177); c = Math.imul(c ^ c >>> 13, 1274126177); d = Math.imul(d ^ d >>> 13, 1274126177);
    a = ((a ^ a >>> 16) >>> 0) / 4294967296; b = ((b ^ b >>> 16) >>> 0) / 4294967296; c = ((c ^ c >>> 16) >>> 0) / 4294967296; d = ((d ^ d >>> 16) >>> 0) / 4294967296;
    return ((a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v) * 2 - 1;
  }
  const fbm = (x, y, f, s, o) => { let v = 0, a = 0.55; for (let i = 0; i < (o || 3); i++) { v += noise(x, y, f, s + i * 17) * a; f *= 2; a *= 0.5; } return v; };

  function Tex(seed) {
    this.seed = seed; this.r = MD.rng(seed + 77);
    this.H = new Float32Array(N2); this.L = new Float32Array(N2); this.E = new Float32Array(N2); this.S = new Float32Array(N2);
    this.M = new Uint8Array(N2); this.mats = [];
  }
  const T = Tex.prototype;
  T.mat = function (c) { let i = this.mats.indexOf(c); if (i < 0) i = this.mats.push(c) - 1; return i; };
  T.each = function (fn) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) fn(x, y, y * N + x); return this; };
  /* wrapped cellular noise: per pixel distance to the nearest cell border (px) and the cell id */
  T.cells = function (nx, ny, seed, jitter) {
    const d = new Float32Array(N2), id = new Int32Array(N2), f1a = new Float32Array(N2), j = jitter == null ? 0.8 : jitter, cw = N / nx, ch = N / ny;
    // the points of all cells once, two more on every side, instead of twenty-five times for every pixel
    const W = Math.ceil(nx) + 5, PX = new Float64Array(W * (Math.ceil(ny) + 5)), PY = new Float64Array(PX.length), ID = new Int32Array(PX.length);
    for (let q = 0; q < PX.length; q++) { const gx = q % W - 2, gy = Math.floor(q / W) - 2, wx = ((gx % nx) + nx) % nx, wy = ((gy % ny) + ny) % ny; PX[q] = (gx + 0.5 + (hash(wx, wy, seed) - 0.5) * j) * cw; PY[q] = (gy + 0.5 + (hash(wx, wy, seed + 9) - 0.5) * j) * ch; ID[q] = wy * nx + wx; }
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
      const q0 = Math.floor(y / ch) * W + Math.floor(x / cw); let f1 = 1e18, f2 = 1e18, best = 0;
      for (let b = 0; b < 5; b++) for (let a = 0, q = q0 + b * W; a < 5; a++, q++) { const u = x + 0.5 - PX[q], v = y + 0.5 - PY[q], k = u * u + v * v; if (k < f1) { f2 = f1; f1 = k; best = ID[q]; } else if (k < f2) f2 = k; }
      f1 = Math.sqrt(f1); d[i] = (Math.sqrt(f2) - f1) / 2; id[i] = best; f1a[i] = f1;
    }
    return { d, id, f1: f1a };
  };
  /* running-bond bricks: distance to the brick's edge (px, rounded corners), id, and position inside */
  T.brick = function (x, y, rows, cols, off, wob) {
    if (wob) { x += noise(x, y, 8, this.seed + 5) * wob; y += noise(x, y, 8, this.seed + 6) * wob; }
    const rh = N / rows, cw = N / cols, yy = ((y % N) + N) % N, row = Math.min(rows - 1, Math.floor(yy / rh)), xx = ((x + (row & 1) * cw * off) % N + N) % N, col = Math.min(cols - 1, Math.floor(xx / cw));
    const u = xx - col * cw, v = yy - row * rh, dx = Math.min(u, cw - u), dy = Math.min(v, rh - v), R = 2;
    const d = dx < R && dy < R ? R - Math.hypot(R - dx, R - dy) : Math.min(dx, dy);
    return { d, id: row * 31 + col, u: u / cw, v: v / rh, row, col };
  };
  /* fn(x, y, i, distance) wherever the shape is nearer than `reach` (at most REACH). A shape that knows its parts is only measured where one of them can be */
  const FAR = new Float64Array(N2).fill(1e9);
  T.near = function (sdf, reach, fn) {
    const parts = sdf.parts; let X0 = N, Y0 = N, X1 = -1, Y1 = -1;
    if (!parts) return this.each((x, y, i) => { const d = sdf(x + 0.5, y + 0.5); if (d < reach) fn(x, y, i, d); });
    for (const q of parts) {
      const x0 = Math.max(0, Math.floor(q.x0 - 0.5)), y0 = Math.max(0, Math.floor(q.y0 - 0.5)), x1 = Math.min(N - 1, Math.ceil(q.x1 - 0.5)), y1 = Math.min(N - 1, Math.ceil(q.y1 - 0.5)); if (x0 > x1 || y0 > y1) continue;
      const f = q.f, dx = q.dx + 0.5, dy = q.dy + 0.5; if (x0 < X0) X0 = x0; if (y0 < Y0) Y0 = y0; if (x1 > X1) X1 = x1; if (y1 > Y1) Y1 = y1;
      for (let y = y0; y <= y1; y++) for (let x = x0, i = y * N + x0; x <= x1; x++, i++) { const d = f(x + dx, y + dy); if (d < FAR[i]) FAR[i] = d; }
    }
    for (let y = Y0; y <= Y1; y++) for (let x = X0, i = y * N + X0; x <= X1; x++, i++) { const d = FAR[i]; FAR[i] = 1e9; if (d < reach) fn(x, y, i, d); }
    return this;
  };
  /* raise a shape given by a signed distance function out of (or into) the surface */
  T.stamp = function (sdf, o) {
    const m = o.c != null ? this.mat(o.c) : -1, bev = o.bev || 3, hb = o.up == null ? 0.4 : o.up, l = o.l || 0, e = o.e, { H, L, E, S, M } = this;
    return this.near(sdf, o.noShadow ? 0 : REACH, (x, y, i, d) => {
      if (d < 0) {
        const k = Math.min(1, -d / bev), p = Math.sqrt(1 - (1 - k) * (1 - k));
        H[i] = (o.h == null ? H[i] : o.h) + hb * p;
        if (m >= 0) M[i] = m;
        L[i] = (o.keep ? L[i] : 0) + l + (o.tex ? o.tex(x, y) : 0) + (d > -1 && !o.soft ? -0.22 : 0);
        S[i] = o.s || 0; E[i] = e ? (typeof e === 'function' ? e(x, y, d) : e) : 0;
      } else { L[i] -= 0.26 * (1 - d / REACH); E[i] *= 0.4; }
    });
  };
  /* signed distance shapes */
  /* A shape may carry `parts`: [{ f, dx, dy, x0, y0, x1, y1 }], the pieces whose smallest value it is. Outside its box a piece is farther than
     the longest shadow (REACH), so stamp() need not ask it there. Shapes without parts are measured everywhere. */
  const REACH = 2.2, FARTHER = REACH + 0.01, len = (a, b) => Math.sqrt(a * a + b * b);      // much faster than Math.hypot, but not always the same in the last place: on the very rim the shapes ask hypot, so that no pixel changes sides
  /* says of any function that the shape stays inside this box */
  const within = (f, x0, y0, x1, y1) => { f.parts = [{ f, dx: 0, dy: 0, x0: x0 - FARTHER, y0: y0 - FARTHER, x1: x1 + FARTHER, y1: y1 + FARTHER }]; return f; };
  const ell = (cx, cy, rx, ry) => { const m = Math.min(rx, ry), f = (x, y) => { const a = (x - cx) / rx, b = (y - cy) / ry, k = len(a, b) - 1; return (k < 1e-9 && k > -1e-9 ? Math.hypot(a, b) - 1 : k) * m; }; if (!(m > 0)) return f; const u = rx + rx / m * FARTHER - FARTHER, v = ry + ry / m * FARTHER - FARTHER; return within(f, cx - u, cy - v, cx + u, cy + v); };
  const box = (cx, cy, hw, hh, r) => { r = r || 0; const f = (x, y) => { const a = Math.abs(x - cx) - hw + r, b = Math.abs(y - cy) - hh + r; return len(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }; return within(f, cx - Math.abs(hw), cy - Math.abs(hh), cx + Math.abs(hw), cy + Math.abs(hh)); };
  const seg = (ax, ay, bx, by, ra, rb) => {
    const dx = bx - ax, dy = by - ay, n = dx * dx + dy * dy || 1, w = (rb == null ? ra : rb) - ra, R = Math.max(ra, ra + w, 0);
    return within((x, y) => { const px = x - ax, py = y - ay, h = clamp((px * dx + py * dy) / n, 0, 1); const u = px - dx * h, v = py - dy * h, r = ra + w * h, d = len(u, v) - r; return d < 1e-9 && d > -1e-9 ? Math.hypot(u, v) - r : d; }, Math.min(ax, bx) - R, Math.min(ay, by) - R, Math.max(ax, bx) + R, Math.max(ay, by) + R);
  };
  const uni = (...f) => { const g = (x, y) => { let m = 1e9; for (let i = 0; i < f.length; i++) { const d = f[i](x, y); if (d < m) m = d; } return m; }; if (f.every(q => q.parts)) g.parts = [].concat(...f.map(q => q.parts)); return g; };
  /* the part of the plane where both can be */
  const hull = f => f.parts && f.parts.reduce((h, q) => [Math.min(h[0], q.x0), Math.min(h[1], q.y0), Math.max(h[2], q.x1), Math.max(h[3], q.y1)], [1e9, 1e9, -1e9, -1e9]);
  const cut = (f, a, b) => { const p = hull(a) || b && hull(b), q = b && hull(b) || p; if (p) f.parts = [{ f, dx: 0, dy: 0, x0: Math.max(p[0], q[0]), y0: Math.max(p[1], q[1]), x1: Math.min(p[2], q[2]), y1: Math.min(p[3], q[3]) }]; return f; };
  const sub = (a, b) => cut((x, y) => Math.max(a(x, y), -b(x, y)), a);
  const inter = (a, b) => cut((x, y) => Math.max(a(x, y), b(x, y)), a, b);
  /* the same shape again one texture further on, on every side where it reaches in */
  const again = (g, f, down) => {
    if (f.parts) { g.parts = []; for (const q of f.parts) for (const a of [0, -N, N]) for (const b of down ? [0, -N, N] : [0]) if (q.x0 - a < N && q.x1 - a > 0 && q.y0 - b < N && q.y1 - b > 0) g.parts.push({ f: q.f, dx: q.dx + a, dy: q.dy + b, x0: q.x0 - a, y0: q.y0 - b, x1: q.x1 - a, y1: q.y1 - b }); }
    return g;
  };
  const wrapX = f => again((x, y) => Math.min(f(x, y), f(x - N, y), f(x + N, y)), f, false);
  const wrapXY = f => again((x, y) => { let m = 1e9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) m = Math.min(m, f(x + a * N, y + b * N)); return m; }, f, true);
  const arch = (cx, base, hw, h) => uni(box(cx, base - (h - hw) / 2, hw, (h - hw) / 2), inter(ell(cx, base - h + hw, hw, hw), (x, y) => y - (base - h + hw)));
  const lancet = (cx, base, hw, h) => (x, y) => { const sp = base - h * 0.62, ax = Math.abs(x - cx); if (y > sp) return Math.max(ax - hw, y - base); return Math.hypot(ax + hw * 0.9, (y - sp) * 0.9) - hw * 1.9; };
  /* any outline of straight edges */
  const poly = pts => {
    const n = pts.length, E = new Float64Array(n * 5); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0, j = n - 1; i < n; j = i++) { const a = pts[i], b = pts[j], dx = b[0] - a[0], dy = b[1] - a[1]; E.set([a[0], a[1], dx, dy, dx * dx + dy * dy || 1], i * 5); x0 = Math.min(x0, a[0]); y0 = Math.min(y0, a[1]); x1 = Math.max(x1, a[0]); y1 = Math.max(y1, a[1]); }
    return within((x, y) => {
      let d = 1e18, inside = false;
      for (let i = 0; i < E.length; i += 5) { const ax = E[i], ay = E[i + 1], dx = E[i + 2], dy = E[i + 3], px = x - ax, py = y - ay, h = clamp((px * dx + py * dy) / E[i + 4], 0, 1), u = px - dx * h, v = py - dy * h, k = u * u + v * v; if (k < d) d = k; if ((ay > y) !== (ay + dy > y) && x < dx * py / dy + ax) inside = !inside; }
      d = Math.sqrt(d); return inside ? -d : d;
    }, x0, y0, x1, y1);
  };
  /* a shape drawn round 0, 0, put at cx, cy and turned by a */
  const turned = (cx, cy, a, f) => { const c = Math.cos(a), s = Math.sin(a), g = (x, y) => { const u = x - cx, v = y - cy; return f(u * c + v * s, v * c - u * s); }, h = hull(f); if (h) { const r = len(Math.max(-h[0], h[2]), Math.max(-h[1], h[3])); g.parts = [{ f: g, dx: 0, dy: 0, x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r }]; } return g; };
  /* flat paint inside a shape: colour, light, and height, gloss or glow where asked for */
  const daub = (t, f, c, l, o) => { const m = t.mat(c); o = o || {}; t.near(f, 0, (x, y, i, d) => { t.M[i] = m; t.L[i] = l + (o.tex ? o.tex(x, y, d) : 0); if (o.s != null) t.S[i] = o.s; t.E[i] = o.e == null ? 0 : typeof o.e === 'function' ? o.e(x, y, d) : o.e; if (o.h != null) t.H[i] = o.h; }); };
  /* a wandering tapered line (roots, veins, cracks) */
  function wander(r, x, y, ang, len, r0, r1, turn) {
    const parts = [], n = Math.max(2, Math.round(len / 5));
    for (let i = 0; i < n; i++) { const nx = x + Math.cos(ang) * 5, ny = y + Math.sin(ang) * 5; parts.push(seg(x, y, nx, ny, r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n)); x = nx; y = ny; ang += (r() - 0.5) * (turn || 0.9); }
    const f = uni(...parts); f.end = [x, y, ang]; return f;
  }
  T.skull = function (cx, cy, s, c, l) {
    this.stamp(uni(ell(cx, cy, 5 * s, 4.7 * s), box(cx, cy + 4.6 * s, 2.9 * s, 2.3 * s, 1.2)), { c, h: 0.45, up: 0.5, bev: 4 * s, l: l || 0.04 });
    this.stamp(uni(ell(cx - 2 * s, cy + 1 * s, 1.55 * s, 1.6 * s), ell(cx + 2 * s, cy + 1 * s, 1.55 * s, 1.6 * s), box(cx, cy + 3.3 * s, 0.6 * s, 0.8 * s)), { c, h: 0.25, up: -0.1, l: -0.62, noShadow: true, soft: true });
    for (const k of [-1.4, 0, 1.4]) this.stamp(box(cx + k * s, cy + 6 * s, 0.35, 1.1 * s), { c, h: 0.4, up: 0, l: -0.45, noShadow: true, soft: true });
  };

  /* height field + materials -> pixels */
  T.bake = function (o) {
    o = o || {}; const { H, L, E, S, M } = this, ramp = MD.SpriteKit.ramp, ramps = this.mats.map(c => ramp(c));
    const col = new Uint8Array(N2 * 4), nor = new Uint8Array(N2 * 4), k = o.bump || 2.4, five = new Float64Array(N + 4);
    for (let y = 0; y < N; y++) {
      const r = q => (y + q & 63) * N, r0 = r(-2), r1 = r(-1), r2 = r(0), r3 = r(1), r4 = r(2);
      for (let x = 0; x < N + 4; x++) { const q = x - 2 & 63; five[x] = H[r0 + q] + H[r1 + q] + H[r2 + q] + H[r3 + q] + H[r4 + q]; }      // the five rows around this one, column by column
      for (let x = 0; x < N; x++) {
        const i = r2 + x, b = five[x] + five[x + 1] + five[x + 2] + five[x + 3] + five[x + 4], cav = H[i] - b / 25, dx = H[r2 + (x - 1 & 63)] - H[r2 + (x + 1 & 63)], dy = H[r1 + x] - H[r3 + x];
        // a hint of painted light from above so surfaces read even in flat light
        const lum = 0.56 + L[i] + clamp(cav * 1.1, -0.3, 0.22) + clamp(-dy * 0.35 - dx * 0.0, -0.16, 0.16);
        const q = clamp(Math.round(lum * 5 + BAYER[(y & 3) * 4 + (x & 3)] * 0.7), 0, 5), c = ramps[M[i]][q], p = i * 4;
        col[p] = c[0]; col[p + 1] = c[1]; col[p + 2] = c[2]; col[p + 3] = clamp(E[i], 0, 1) * 255;
        const nx = dx * k, ny = dy * k, il = 1 / Math.sqrt(nx * nx + ny * ny + 1);
        nor[p] = (nx * il * 0.5 + 0.5) * 255; nor[p + 1] = (ny * il * 0.5 + 0.5) * 255; nor[p + 2] = clamp(H[i], 0, 1) * 255; nor[p + 3] = clamp(S[i], 0, 1) * 255;
      }
    }
    return { col, nor };
  };

  /* ---------- shared surfaces ---------- */
  function earth(t, c, stone, o) {
    o = o || {}; const s = t.seed, m = t.mat(c), m2 = t.mat(stone), w = t.cells(6, 6, s + 3, 0.9);
    t.each((x, y, i) => {
      const n = fbm(x, y, 5, s, 4), st = o.strata ? Math.sin((y + n * 9) * 0.42) * 0.09 : 0;
      t.M[i] = m; t.H[i] = 0.3 + n * 0.22; t.L[i] = n * 0.2 + st - 0.02;
      if (hash(w.id[i], 4, s) < (o.stones == null ? 0.4 : o.stones)) { const R = 2.2 + hash(w.id[i], 8, s) * 2.6, d = R - w.f1[i] - noise(x, y, 16, s) * 0.7; if (d > 0) { t.M[i] = m2; t.H[i] = 0.45 + 0.35 * Math.sqrt(Math.min(1, d / 2.6)); t.L[i] = (hash(w.id[i], 1, s) - 0.5) * 0.2 + (d < 0.9 ? -0.2 : 0.03); } else if (d > -1.3) t.L[i] -= 0.2; }
    });
  }
  function brickwall(t, rows, cols, c, mortar, o) {
    o = o || {}; const s = t.seed, m = t.mat(c), mm = t.mat(mortar), alt = t.mat(o.alt || c);
    t.each((x, y, i) => {
      const b = t.brick(x, y, rows, cols, o.off == null ? 0.5 : o.off, o.wob == null ? 0.7 : o.wob), h = hash(b.id, 3, s), n = fbm(x, y, 8, s + b.id, 3), gap = o.gap || 1.1;
      if (b.d < gap) { t.M[i] = mm; t.H[i] = 0.12 + n * 0.05; t.L[i] = -0.22 + n * 0.12; }
      else {
        const e = Math.min(1, (b.d - gap) / (o.bev || 1.8));
        t.M[i] = h > 0.8 ? alt : m; t.H[i] = 0.42 + Math.sqrt(e) * 0.3 + (h - 0.5) * 0.14 + n * (o.rough || 0.1); t.L[i] = (h - 0.5) * (o.vary || 0.24) + n * 0.13; t.S[i] = o.s || 0;
        if (hash(b.id, 11, s) < (o.chips || 0) && noise(x, y, 9, s + 31) > 0.35) { t.H[i] -= 0.2; t.L[i] -= 0.16; }
      }
    });
  }
  function flags(t, nx, ny, c, gapc, o) {
    o = o || {}; const s = t.seed, w = t.cells(nx, ny, s + 1, o.jitter == null ? 0.62 : o.jitter), m = t.mat(c), g = t.mat(gapc);
    t.each((x, y, i) => {
      const n = fbm(x, y, 7, s, 3), h = hash(w.id[i], 2, s), d = w.d[i] + noise(x, y, 14, s + 8) * 0.35;
      if (d < (o.gap || 1)) { t.M[i] = g; t.H[i] = 0.12 + n * 0.08; t.L[i] = -0.16 + n * 0.14; t.E[i] = o.ember ? o.ember(x, y, n) : 0; if (t.E[i] > 0) { t.M[i] = t.mat(o.emberC); t.L[i] = 0.1 + t.E[i] * 0.3; } }
      else { t.M[i] = m; t.H[i] = 0.42 + Math.sqrt(Math.min(1, (d - 1) / 2)) * 0.25 + (h - 0.5) * 0.16 + n * 0.08; t.L[i] = (h - 0.5) * 0.22 + n * 0.14; t.S[i] = o.s || 0; }
    });
    return w;
  }
  function moss(t, c, amt, f, down) {
    const m = t.mat(c), s = t.seed + 41;
    t.each((x, y, i) => { const v = fbm(x, y, f || 5, s, 4) + (down ? (y / 63 - 0.5) * down : 0) - (t.H[i] - 0.4) * 0.5; if (v > amt) { t.M[i] = m; t.L[i] = clamp((v - amt) * 0.9, 0, 0.26) - 0.1 + noise(x, y, 32, s) * 0.1; t.H[i] += 0.06; t.S[i] = 0; t.E[i] = 0; } });
  }
  function planks(t, c, n, o) {
    o = o || {}; const m = t.mat(c), s = t.seed, w = N / n;
    t.each((x, y, i) => {
      const a = o.vert ? x : y, b = o.vert ? y : x, k = Math.floor(a / w), u = a - k * w, d = Math.min(u, w - u - 0.01), g = noise(a * 1, b * 1, 16, s + k, 3) * 0.5 + noise(a, b, 32, s + 3 + k, 4) * 0.5;
      t.M[i] = m; if (d < 1) { t.H[i] = 0.1; t.L[i] = -0.42; } else { t.H[i] = 0.5 + Math.min(1, d / 2) * 0.15 + g * 0.09; t.L[i] = (hash(k, 1, s) - 0.5) * 0.18 + g * 0.15; }
    });
  }
  function roots(t, c, list) {
    for (const p of list) { const f = wander(t.r, p[0], p[1], p[2], p[3], p[4], p[5] == null ? 0.7 : p[5], p[6]); t.stamp(wrapX(f), { c, h: 0.5, up: 0.5, bev: p[4], tex: (x, y) => noise(x, y, 20, t.seed) * 0.12 }); if (p[4] > 2) { const e = f.end; for (const q of [-0.7, 0.6]) t.stamp(wrapX(wander(t.r, e[0], e[1], e[2] + q, p[3] * 0.4, 1.2, 0.5, 1)), { c, h: 0.4, up: 0.3, bev: 1.4 }); } }
  }
  const rivets = (t, c, pts) => { for (const p of pts) t.stamp(ell(p[0], p[1], 1.7, 1.7), { c, h: 0.55, up: 0.35, bev: 1.6, l: 0.12, s: 0.7 }); };

  /* trims share one 64x64 sheet of four 16px bands: plinth, cornice, stair tread, curb */
  function trimSheet(t, c, o) {
    o = o || {}; const m = t.mat(c), s = t.seed, a = t.mat(o.accent || c);
    t.each((x, y, i) => {
      const b = y >> 4, v = y & 15, n = fbm(x, y, 10, s + b, 3) * (o.smooth ? 0.4 : 1), bx = b === 1 ? 64 : b === 2 ? 32 : 21.34, u = x % bx, joint = b !== 1 && Math.min(u, bx - u) < 0.9;
      let h = 0.6, l = 0;
      if (b === 0) { h = v < 2 ? 0.35 + v * 0.15 : v < 5 ? 0.72 : v < 6 ? 0.4 : 0.6; l = v < 2 ? 0.2 : v === 5 ? -0.25 : v > 13 ? -0.18 : 0; }
      if (b === 1) { h = v < 4 ? 0.8 : v < 5 ? 0.35 : v < 11 ? 0.58 + Math.sin((v - 5) / 6 * 3.14) * 0.15 : v < 12 ? 0.3 : 0.45; l = v < 1 ? 0.1 : v === 4 || v === 11 ? -0.3 : v > 11 ? -0.12 : 0.02; if (o.dentil && v > 4 && v < 11 && (x & 7) < 2) { h = 0.3; l = -0.3; } }
      if (b === 2) { h = v < 3 ? 0.8 : 0.55; l = v < 2 ? 0.2 : v === 3 ? -0.3 : 0; }
      if (b === 3) { h = 0.5 + Math.sin(v / 15 * 3.14) * 0.3; }
      t.M[i] = (o.accent && ((b === 0 && v < 5) || (b === 1 && v < 4))) ? a : m; t.H[i] = h + n * 0.12 - (joint ? 0.3 : 0); t.L[i] = l + n * 0.16 - (joint ? 0.3 : 0) + (hash(Math.floor(x / bx), b, s) - 0.5) * 0.12; t.S[i] = o.s || 0;
    });
    if (o.ember) t.each((x, y, i) => { const v = Math.abs(noise(x, y, 6, s + 77)); if (v < 0.05 && fbm(x, y, 4, s + 5) > 0.05) { t.M[i] = t.mat('#ff8a3a'); t.L[i] = 0.1; t.E[i] = 0.9; } });
  }
  function post(t, c, style, o) {
    o = o || {}; const m = t.mat(c), s = t.seed;
    if (style === 'wood') { planks(t, c, 8, { vert: true }); return; }
    t.each((x, y, i) => {
      const n = fbm(x, y, 9, s, 3), block = y % 21.34, j = block < 1.1, fl = style === 'flute' ? Math.abs(Math.sin(x * Math.PI / 4)) : 1;
      t.M[i] = m; t.H[i] = (j ? 0.2 : 0.6) * (0.5 + 0.5 * fl) + n * 0.1 * (o.smooth ? 0.4 : 1); t.L[i] = n * 0.14 + (j ? -0.32 : (hash(Math.floor(y / 21.34), 1, s) - 0.5) * 0.14) + (fl < 0.35 ? -0.22 : 0); t.S[i] = o.s || 0;
    });
    if (style === 'bone') for (let k = 0; k < 4; k++) t.stamp(wrapXY(uni(ell(32, k * 16 + 8, 40, 5))), { c, h: 0.4, up: 0.35, bev: 5 });
  }

  /* ---------- trims and posts of an area's own ---------- */
  T.put = function (i, q) { this.M[i] = this.mat(q[0]); this.H[i] = q[1]; this.L[i] = q[2]; this.S[i] = q[3] || 0; this.E[i] = q[4] || 0; };
  /* the trim sheet, band by band: plinth, cornice, stair tread, curb. Each fn(x, v, n) gets the place in its band and a little noise, and answers [colour, height, light, gloss, glow] */
  T.bands = function (...f) { return this.each((x, y, i) => { const b = y >> 4; this.put(i, f[b](x, y & 15, fbm(x, y, 10, this.seed + b, 3))); }); };
  /* the posts: shafts w px wide, side by side. A doorway shows seven px of one of them from the front and thirteen from the side. Rows 57 to 63 stand on the floor and come again
     right under the lintel, so one moulding there is foot and head. fn(u, y, k, n, r) gets the place across the shaft, the row, which shaft, a little noise, and the light on a round one */
  T.shafts = function (w, fn) { return this.each((x, y, i) => { const u = x % w, k = (x / w) | 0, a = (u + 0.5) / w * 2 - 1; this.put(i, fn(u, y, k, fbm(x, y, 9, this.seed, 3), Math.sqrt(1 - a * a) * 0.5 - 0.4 - a * 0.13)); }); };
  /* a row cut into pieces at these places: which piece, how far into it, how wide it is */
  const run = (x, cuts) => { const n = cuts.length; let k = n - 1; for (let j = 0; j < n; j++) if (x >= cuts[j]) k = j; const a = x < cuts[0] ? cuts[n - 1] - N : cuts[k], b = x < cuts[0] ? cuts[0] : k + 1 < n ? cuts[k + 1] : cuts[0] + N; return { k, u: x - a, w: b - a }; };
  /* one course of stones in rows v0 to v1 of a band, each its own width and colour */
  const course = (s, x, v, v0, v1, cuts, n, cols, gap) => { const q = run(x, cuts), h = hash(q.k, v0 + 7, s), a = Math.min(q.u, q.w - q.u), b = Math.min(v - v0 + 1, v1 - v), e = Math.min(a, b); return e < 1 || a + b < 3 ? [gap, 0.15, -0.3 + n * 0.1] : [cols[Math.floor(h * cols.length)], 0.4 + Math.sqrt(Math.min(1, e / 3)) * 0.32 + n * 0.08, (h - 0.5) * 0.18 + n * 0.16 + (b === v - v0 + 1 && b < 2 ? 0.1 : 0)]; };
  /* small patterns are drawn by hand: rows of letters, repeated to the right */
  const pick = (rows, x, v) => { const r = rows[v]; return r ? r[x % r.length] : ' '; };
  const grainX = (t, x, y) => noise(x, y, 4, t.seed + 3, 40) * 0.22, grainY = (t, x, y) => noise(x, y, 32, t.seed + 3, 5) * 0.2;

  /* ---------- the eight biomes ---------- */
  /* p = palette (data colours where given): wall floor ceil trim plus my own extras */
  const BUILTIN = [
    { wall: '#7a5c48', floor: '#6a5242', ceil: '#54423a', trim: '#8d8274', fog: '#1d1518', torch: '#ffb066', ambient: 0.3 },
    { wall: '#8c5b45', floor: '#75685a', ceil: '#5c4634', trim: '#6a4c34', fog: '#141a12', torch: '#ffbe62', ambient: 0.3 },
    { wall: '#4f8a8a', floor: '#4a7078', ceil: '#48605e', trim: '#6b8580', fog: '#0c1f26', torch: '#a8e6b0', ambient: 0.34 },
    { wall: '#54424a', floor: '#4c3f42', ceil: '#40343a', trim: '#6a5450', fog: '#240e0a', torch: '#ff8a3c', ambient: 0.28 },
    { wall: '#86b2d0', floor: '#8fb6cc', ceil: '#6f98b8', trim: '#a9c8da', fog: '#14263c', torch: '#9fd8ff', ambient: 0.4 },
    { wall: '#8c3038', floor: '#a58a6c', ceil: '#7a5a34', trim: '#d0a04c', fog: '#241408', torch: '#ffd27a', ambient: 0.36 },
    { wall: '#a8505a', floor: '#8c4048', ceil: '#7c3a48', trim: '#c78a7c', fog: '#260c16', torch: '#ff8f8a', ambient: 0.34 },
    { wall: '#4a4460', floor: '#443e5a', ceil: '#383350', trim: '#9a94b4', fog: '#120c22', torch: '#b79cff', ambient: 0.32 }
  ];
  const RANGE = { wall: [0.25, 0.44], floor: [0.23, 0.42], ceil: [0.16, 0.3], trim: [0.32, 0.58] };
  function palette(i) {
    const d = (MD.DATA && MD.DATA.biomes && MD.DATA.biomes[i]) || {}, b = BUILTIN[i], p = {};
    for (const k of ['wall', 'floor', 'ceil', 'trim']) { const c = /^#[0-9a-f]{6}$/i.test(d[k] || '') ? d[k] : b[k]; p[k] = tone(mix(c, tone(b[k], luma(rgb(c)), luma(rgb(c)) + 0.01), 0.36), RANGE[k][0], RANGE[k][1]); }
    // the darkest biomes stay dark so their glow means something
    if (i === 3 || i === 7) for (const k of ['wall', 'floor', 'ceil']) p[k] = tone(p[k], 0.2, i === 3 ? 0.27 : 0.29);
    p.cloth = tone(b.wall, 0.26, 0.3); p.cream = '#b59f80';
    return p;
  }
  const BONE = '#d9c9a4', STONE = '#8d8478';

  /* a small wet place, not a puddle that crosses the seam */
  const wetSpot = (t, cx, cy, rx, ry) => t.each((x, y, i) => { const d = Math.hypot((x - cx) / rx, (y - cy) / ry) + noise(x, y, 12, t.seed + 6) * 0.3; if (d < 1) { t.H[i] = 0.32; t.L[i] = d > 0.8 ? 0.06 : -0.16; t.S[i] = 1; } });

  const PAINT = [
    /* 0 Potter's Field: packed grave earth, skull niches, a coffin end poking out */
    {
      wall0(t, p) { earth(t, p.wall, STONE, { strata: true, stones: 0.42 }); t.stamp(seg(8, 47, 17, 43, 1.3), { c: BONE, h: 0.5, up: 0.3, bev: 1.5 }); t.stamp(uni(ell(7, 46, 2, 1.6), ell(18, 43, 2, 1.8)), { c: BONE, h: 0.5, up: 0.4, bev: 1.6 }); roots(t, '#6b4a34', [[45, 0, 1.6, 26, 1.7], [52, 0, 1.3, 16, 1.1]]); },
      wall1(t, p) {
        earth(t, p.wall, STONE, { strata: true, stones: 0.25 });
        const a = arch(32, 56, 19, 47);
        t.stamp((x, y) => Math.max(a(x, y) - 5, -a(x, y)), { c: STONE, h: 0.55, up: 0.35, bev: 2.4, tex: (x, y) => { const g = Math.atan2(y - 30, x - 32) * 5; return Math.abs(g - Math.round(g)) < 0.09 && y < 34 ? -0.35 : (y >= 34 && (y | 0) % 9 === 0 ? -0.32 : noise(x, y, 12, 5) * 0.12); } });
        t.stamp(a, { c: p.wall, h: 0.12, up: -0.08, l: -0.46, soft: true, noShadow: true, bev: 6 });
        for (const q of [[22, 47], [32, 48], [42, 47], [27, 36], [37, 36.5], [32, 25]]) t.skull(q[0], q[1], 1.02, BONE, q[1] < 30 ? 0 : 0.05);
        t.stamp(box(32, 57, 25, 2.6, 1), { c: STONE, h: 0.7, up: 0.3, bev: 2, l: 0.08 });
      },
      wall2(t, p) {
        earth(t, p.wall, STONE, { strata: true, stones: 0.3 });
        const c = (x, y) => { const v = (y - 12) / 38, hw = v < 0.3 ? 8 + v / 0.3 * 7 : 15 - (v - 0.3) / 0.7 * 6; return Math.max(Math.abs(x - 31) - hw, 12 - y, y - 50); };
        t.stamp((x, y) => c(x, y) - 2.4, { c: '#4a3226', h: 0.5, up: 0.3, bev: 2 });
        t.stamp(c, { c: '#8a5c3c', h: 0.7, up: 0.2, bev: 3, tex: (x, y) => ((x | 0) % 8 === 7 ? -0.34 : noise(x, y, 24, 9, 4) * 0.16) });
        t.stamp(uni(box(31, 28, 1.6, 9, 0.5), box(31, 25, 6, 1.6, 0.5)), { c: '#c9b27c', h: 0.9, up: 0.2, bev: 1.4, l: 0.08, s: 0.5 });
        roots(t, '#6b4a34', [[12, 0, 1.4, 44, 2.4], [55, 0, 1.8, 36, 1.8]]);
      },
      floor0(t, p) { earth(t, p.floor, STONE, { stones: 0.55 }); t.stamp(seg(40, 14, 49, 19, 1.1), { c: BONE, h: 0.4, up: 0.25, bev: 1.2, l: -0.05 }); },
      floor1(t, p) { earth(t, p.floor, STONE, { stones: 0.3 }); t.skull(20, 40, 0.8, BONE, -0.04); for (let k = 0; k < 4; k++) { const a = -0.9 + k * 0.5; t.stamp(seg(38 + k * 4, 18 + k * 3, 38 + k * 4 + Math.cos(a) * 9, 18 + k * 3 + Math.sin(a) * 9, 0.9), { c: BONE, h: 0.35, up: 0.25, bev: 1, l: -0.06 }); } },
      ceil(t, p) { earth(t, p.ceil, STONE, { stones: 0.2 }); roots(t, '#6b4a34', [[0, 20, 0.3, 60, 2.2, 1.4], [20, 0, 1.3, 50, 1.6]]); },
      wall3(t, p) {                                       // a stone has been put on the bone, and something small has moved in
        this.wall0(t, p); t.stamp((x, y) => ell(12.5, 45, 4.6, 3.8)(x, y) + noise(x, y, 14, 3) * 0.8, { c: STONE, h: 0.6, up: 0.35, bev: 3, tex: (x, y) => noise(x, y, 14, 9) * 0.14 });
        daub(t, (x, y) => ell(40, 37, 7, 3)(x, y) + noise(x, y, 12, 5) * 1.6, p.wall, 0.1); t.stamp((x, y) => ell(40, 33, 4.8, 4.2)(x, y) + noise(x, y, 12, 4), { c: p.wall, h: 0.08, up: -0.04, l: -0.46, soft: true, bev: 3 }); t.stamp(seg(47, 27, 54, 24, 0.8), { c: BONE, h: 0.45, up: 0.2, bev: 1, l: -0.08 });
      },
      floor2(t, p) {                                      // somebody began to dig here, and thought about it
        this.floor0(t, p); const m = t.mat(p.floor), f = turned(27, 36, 0.12, box(0, 0, 15, 8, 1.5)); t.each((x, y, i) => { const d = f(x + 0.5, y + 0.5) + noise(x, y, 14, 7) * 0.8; if (d < 0) { t.M[i] = m; t.H[i] = 0.16 + noise(x, y, 12, 8) * 0.05; t.L[i] = -0.13 + noise(x, y, 16, 9) * 0.1 - (y < 31 ? 0.1 : 0); } else if (d < 1.4) t.L[i] += 0.04; });
        t.stamp(uni(ell(47, 30, 2.6, 2), ell(50, 33, 2, 1.6), ell(46, 34, 1.6, 1.4)), { c: p.floor, h: 0.5, up: 0.25, bev: 2, l: 0.08 });
      },
      band(t, p) {                                        // boards on fieldstone, and a beam pegged with what there was
        const W = '#634430', D = mix(p.wall, '#1c1014', 0.4), S = ['#7c7468', '#6c6358', '#74685c'], s = t.seed;
        t.bands((x, v, n) => v < 5 ? [W, v < 4 ? 0.8 : 0.35, (v === 0 ? 0.1 : v === 4 ? -0.32 : 0) + grainX(t, x, v) - (x === 34 || x === 35 ? 0.3 : 0)] : course(s, x, v, 5, 16, [4, 14, 22, 36, 45, 57], n, S, D),
          (x, v, n) => { const g = Math.hypot((x & 31) - 11.5, v - 5.5); if (g < 2.4) return [BONE, 0.95, g > 1.5 ? -0.3 : -0.08]; if (v < 11) return [W, 0.6 + Math.sin((v + 1) / 12 * 3.14) * 0.2, (v === 0 ? 0.08 : v > 9 ? -0.2 : 0) + grainX(t, x, v + 16) * 1.2 - (g < 3.4 ? 0.2 : 0)]; const r = hash(x, 5, s); return r > 0.72 && v - 11 < 1 + (r - 0.72) * 14 ? ['#6b4a34', 0.5, -0.04] : [D, 0.2, -0.2 + n * 0.1]; },
          (x, v, n) => v < 4 ? [W, 0.75, (v === 0 ? 0.14 : v === 3 ? -0.3 : 0) + grainX(t, x, v)] : n > 0.3 ? [S[0], 0.6, 0] : [p.floor, 0.45 + n * 0.12, n * 0.3 - 0.02],
          (x, v, n) => course(s, x, v, 0, 15, [0, 11, 26, 35, 48], n, S, D));
      },
      column(t, p) {                                      // young trees with the bark on, tied with rope
        const s = t.seed; t.shafts(8, (u, y, k, n, r) => { const x = k * 8 + u, rope = y > 56 || (y > 22 && y < 28); if (rope) return ['#8a7452', 0.9, r * 0.8 - 0.02 + ((u + y * 2 + k) % 4 < 1 ? -0.26 : 0.02)]; if (y === 28 || y === 56) return ['#5e4230', 0.4, -0.32]; const b = noise(x, y, 32, s + 2, 9), kn = Math.hypot(u - 3, y - 40 - (k & 1) * 6); return k % 3 === 0 && kn < 1.7 ? ['#5e4230', 0.3, -0.4] : [k & 1 ? '#6a4c36' : '#5e4230', 0.6 + r * 0.4, r + b * 0.24 + (b > 0.4 ? 0.06 : b < -0.42 ? -0.14 : 0)]; });
      }
    },
    /* 1 Root Cellar: old brick that the roots are winning against */
    {
      wall0(t, p) { brickwall(t, 8, 4, p.wall, '#5c5148', { alt: mix(p.wall, '#4a3a34', 0.4), chips: 0.3 }); moss(t, '#5f7a3c', 0.42, 4, 0.5); },
      wall1(t, p) { brickwall(t, 8, 4, p.wall, '#5c5148', { alt: mix(p.wall, '#4a3a34', 0.4), chips: 0.3 }); moss(t, '#5f7a3c', 0.36, 4, 0.3); roots(t, '#7d5a3a', [[14, -2, 1.5, 70, 4.2, 1.6, 0.6], [44, -2, 1.7, 64, 3.2, 1, 0.8], [30, -2, 1.3, 40, 2]]); },
      wall2(t, p) {
        brickwall(t, 8, 4, p.wall, '#5c5148', { alt: mix(p.wall, '#4a3a34', 0.4) });
        const hole = (x, y) => ell(32, 34, 17, 19)(x, y) + noise(x, y, 10, 3) * 3.5;
        moss(t, '#5f7a3c', 0.46, 4, 0.5); t.stamp(hole, { c: '#4a3526', h: 0.1, up: -0.06, l: -0.32, soft: true, bev: 5, tex: (x, y) => fbm(x, y, 9, 4) * 0.2 });
        roots(t, '#7d5a3a', [[24, 16, 1.8, 34, 1.7], [42, 16, 1.5, 30, 1.4]]);
        for (const q of [[24, 47, 4.4], [34, 50, 5.4], [43, 46, 3.6], [30, 40, 3]]) { t.stamp(box(q[0], q[1] + q[2] * 0.8, 1.1, q[2] * 0.8), { c: '#d8cfae', h: 0.5, up: 0.2, bev: 1.2 }); t.stamp(inter(ell(q[0], q[1], q[2], q[2] * 0.8), (x, y) => y - q[1] - 0.8), { c: '#58d0a8', h: 0.7, up: 0.3, bev: 2.6, e: 0.6, l: 0.05 }); }
      },
      floor0(t, p) { flags(t, 3, 3, p.floor, '#4a4030'); moss(t, '#5f7a3c', 0.29, 4); },
      floor1(t, p) { flags(t, 3, 3, p.floor, '#4a4030'); moss(t, '#5f7a3c', 0.2, 4); roots(t, '#7d5a3a', [[0, 40, -0.2, 66, 2.6, 1.2, 0.7], [30, 0, 1.4, 34, 1.6]]); },
      ceil(t, p) { planks(t, p.ceil, 4); roots(t, '#7d5a3a', [[10, 0, 1.2, 68, 2.4, 1.2], [50, 0, 1.9, 40, 1.6]]); },
      wall3(t, p) {                                       // one brick is out, and the hole is let to a snail
        this.wall0(t, p); t.stamp(box(16.5, 28, 6.8, 3, 0.8), { c: '#3a2c22', h: 0.06, up: -0.03, l: -0.4, soft: true }); t.stamp(uni(seg(13, 30, 20, 30, 0.9), seg(12.4, 29, 12, 27, 0.5)), { c: '#8a8a5c', h: 0.4, up: 0.2, bev: 1 }); t.stamp(ell(17, 28, 2.7, 2.5), { c: '#9a7448', h: 0.5, up: 0.3, bev: 2, tex: (x, y) => (Math.abs(Math.hypot(x - 16.6, y - 27.6) - 1.4) < 0.5 ? -0.3 : 0) });
        const c = wander(t.r, 40, 14, 1.2, 26, 0.5, 0.3, 1.1); daub(t, c, '#5c5148', -0.36, { h: 0.2 }); const m = t.mat('#5f7a3c'); t.each((x, y, i) => { const d = Math.hypot((x - 46) / 9, (y - 44) / 6) + noise(x, y, 11, 6) * 0.6; if (d < 0.8) { t.M[i] = m; t.L[i] = noise(x, y, 32, 4) * 0.12 + 0.02; t.H[i] += 0.05; } });
      },
      floor2(t, p) {                                      // one flag has given way to what pushed from below
        this.floor0(t, p); daub(t, uni(wander(t.r, 22, 24, 0.5, 26, 0.7, 0.4, 0.9), wander(t.r, 32, 30, 1.9, 14, 0.6, 0.3, 0.8)), '#4a4030', -0.34, { h: 0.12 }); for (const q of [[33, 30, -1.9], [34, 31, -1.1], [32, 31, -2.7]]) t.stamp(seg(q[0], q[1], q[0] + Math.cos(q[2]) * 5, q[1] + Math.sin(q[2]) * 4, 1, 0.4), { c: '#6d8a44', h: 0.6, up: 0.2, bev: 1, l: 0.04 });
      },
      band(t, p) {                                        // mossy blocks below, bricks on end above, and roots looking for a way round both
        const s = t.seed, G = '#3a3428', S = ['#6b5c40', '#5c5238', '#74644a'], M = '#5f7a3c';
        t.bands((x, v, n) => v < 2 + n * 4 + (hash(x >> 1, 2, s) > 0.7 ? 2 : 0) ? [M, 0.75, 0.02 + n * 0.3] : course(s, x, v, 0, 16, [6, 27, 41], n, S, G),
          (x, v, n) => { const u = x % 8, r = hash(x >> 1, 6, s), root = r > 0.84 && v > 2 && v < 5 + (r - 0.84) * 60; if (root) return ['#7d5a3a', 0.95, (x & 1 ? -0.12 : 0.08)]; if (v < 3) return [S[1], 0.85, (v === 0 ? 0.12 : v === 2 ? -0.28 : 0) + n * 0.2]; if (v > 13) return [G, 0.15, -0.25]; return u < 1 ? [G, 0.2, -0.26] : [hash(x >> 3, 3, s) > 0.6 ? '#6e4a34' : S[0], 0.6 + Math.min(1, Math.min(u - 1, 7 - u) / 2) * 0.12, n * 0.2 + (hash(x >> 3, 4, s) - 0.5) * 0.2 - (v === 13 ? 0.2 : 0)]; },
          (x, v, n) => v < 3 ? [S[2], 0.8, (v === 0 ? 0.12 : v === 2 ? -0.24 : 0) + n * 0.2] : n > 0.22 && v > 9 ? [M, 0.6, n * 0.2] : course(s, x, v, 3, 16, [12, 44], n, S, G),
          (x, v, n) => n > 0.24 ? [M, 0.7, n * 0.2 - 0.02] : course(s, x, v, 0, 16, [2, 20, 33, 50], n, S, G));
      },
      column(t, p) {                                      // not posts. The roots came down and took the job
        const s = t.seed, bark = ['#6e5034', '#5c432c'].map(c => t.mat(c)), m = t.mat('#5f7a3c'), d = t.mat('#33261c');
        t.each((x, y, i) => { const a = (x + noise(x, y, 4, s, 3) * 3) / 64 * 10 + y / 64 * 4, q = ((a % 2) + 2) % 2, f = Math.sin((q % 1) * Math.PI), g = noise(x, y, 32, s + 2, 12), sw = y > 56 ? 0.1 : 0; t.M[i] = f < 0.3 ? d : bark[q | 0]; t.H[i] = 0.35 + f * 0.45 + sw; t.L[i] = f * 0.26 - 0.2 - ((q % 1) - 0.5) * 0.16 + g * 0.14 + (y === 57 ? 0.12 : 0) - (y > 60 ? 0.1 : 0); if (fbm(x, y, 4, s + 8, 2) > 0.3 && f > 0.5) { t.M[i] = m; t.L[i] = noise(x, y, 32, s + 5) * 0.14; t.H[i] += 0.06; } });
      }
    },
    /* 2 Drowned Cisterns: glazed tile, algae and a tide line */
    {
      tiles(t, p, broken) {
        const m = t.mat(p.wall), g = t.mat('#2e4244'), alt = t.mat(mix(p.wall, '#d8e8d0', 0.32)), dk = t.mat(mix(p.wall, '#1c4a5c', 0.45)), s = t.seed;
        t.each((x, y, i) => {
          const b = t.brick(x, y, 8, 8, 0, 0), h = hash(b.id, 3, s), n = fbm(x, y, 6, s, 3);
          if (b.d < 0.9) { t.M[i] = g; t.H[i] = 0.2; t.L[i] = -0.1 + n * 0.1; return; }
          t.M[i] = b.row === 1 ? alt : h > 0.78 ? dk : m; t.H[i] = 0.5 + Math.min(1, (b.d - 0.9) / 1.4) * 0.2 + (h - 0.5) * 0.08; t.L[i] = (h - 0.5) * 0.26 + n * 0.12 + (b.u + b.v < 0.5 ? 0.16 : 0); t.S[i] = 0.75;
        });
        if (broken) {
          const br = new Tex(s + 1); brickwall(br, 8, 4, '#7a6258', '#3c4442', { chips: 0.3 }); const off = t.mats.length; t.mats.push(...br.mats);
          t.each((x, y, i) => { const v = fbm(x, y, 3, s + 60, 4); if (v > 0.06) { t.M[i] = br.M[i] + off; t.H[i] = br.H[i] - 0.35; t.L[i] = br.L[i] - 0.14; t.S[i] = 0.15; } else if (v > 0) t.L[i] -= 0.22; });
        }
        t.each((x, y, i) => { const tide = 44 + noise(x, 0, 6, s + 2) * 4; if (y > tide) { t.L[i] -= 0.12; t.S[i] = Math.min(1, t.S[i] + 0.25); } });
        moss(t, '#4f8a4a', 0.44, 4, 1.1);
        const a = t.mat('#4f8a4a'); for (let k = 0; k < 7; k++) { const x0 = Math.floor(t.r() * N), len = 5 + t.r() * 14, y0 = 40 + t.r() * 8; for (let y = 0; y < len; y++) { const i = Math.floor(y0 + y) % N * N + x0; t.M[i] = a; t.L[i] = 0; } }
      },
      wall0(t, p) { this.tiles(t, p, false); },
      wall1(t, p) { this.tiles(t, p, true); },
      wall2(t, p) {
        this.tiles(t, p, false);
        t.stamp((x, y) => Math.abs(Math.hypot(x - 32, y - 28) - 16.5) - 3.4, { c: '#7f8c84', h: 0.6, up: 0.35, bev: 3, s: 0.6, tex: (x, y) => noise(x, y, 14, 2) * 0.14 });
        t.stamp(ell(32, 28, 13.4, 13.4), { c: '#1c3034', h: 0.05, up: -0.05, l: -0.4, soft: true, noShadow: true });
        for (const k of [-7.5, -2.5, 2.5, 7.5]) t.stamp(inter(box(32 + k, 28, 1.2, 14), ell(32, 28, 14, 14)), { c: '#8a6a50', h: 0.4, up: 0.3, bev: 1.2, s: 0.4 });
        // what comes out, in its own time
        t.stamp(uni(ell(31.5, 43, 7, 2.4), seg(27, 43, 26.4, 54, 1.9, 1.2), ell(26.4, 55, 1.7, 2.2), seg(32, 43, 32.4, 59, 2.6, 1.5), ell(32.4, 60, 2.1, 2.6), seg(36.6, 43, 37, 49, 1.5, 1), ell(37, 50, 1.4, 1.8)), { c: '#4a8a68', h: 0.5, up: 0.3, bev: 2.4, s: 1, tex: (x, y) => ((x | 0) === 26 || (x | 0) === 31 ? 0.18 : 0) });
      },
      wet(t, amt) { const s = t.seed + 5; t.each((x, y, i) => { const v = fbm(x, y, 3, s, 3); if (v > amt) { t.H[i] = 0.32; t.L[i] = v - amt < 0.05 ? 0.04 : y % 5 === 2 && noise(x, y, 5, s + 9, 21) > 0.24 ? 0.06 : -0.16; t.S[i] = 1; } }); },
      floor0(t, p) { brickwall(t, 4, 4, p.floor, '#2a3c40', { off: 0, wob: 0.3, alt: mix(p.floor, '#28505c', 0.5), s: 0.6, vary: 0.2, rough: 0.05 }); this.wet(t, 0.2); },
      floor1(t, p) { brickwall(t, 4, 4, p.floor, '#2a3c40', { off: 0, wob: 0.6, alt: mix(p.floor, '#28505c', 0.5), s: 0.6, chips: 0.5 }); this.wet(t, -0.05); },
      ceil(t, p) { brickwall(t, 8, 3, p.ceil, '#2c3836', { chips: 0.4 }); moss(t, '#4f7a4a', 0.34, 5); },
      wall3(t, p) {                                       // three tiles down, one of them recently
        this.wall0(t, p); const g = t.mat('#4c5a54'), s = t.seed; t.each((x, y, i) => { const a = x >> 3, b = y >> 3; if (!(b === 3 && (a === 3 || a === 4) || b === 4 && a === 4)) return; const n = noise(x, y, 12, s + 5); t.M[i] = g; t.H[i] = 0.18 + n * 0.05; t.L[i] = -0.14 + n * 0.12 + ((y & 7) % 3 === 0 ? -0.1 : 0) - (y === 24 ? 0.16 : 0); t.S[i] = 0.1; });
        daub(t, uni(wander(t.r, 18, 36, 0.3, 14, 0.4, 0.4, 0.8), wander(t.r, 44, 18, 2.2, 12, 0.4, 0.4, 0.8)), '#2e4244', -0.24); for (const [x, y, l] of [[47, 12, 16], [50, 12, 8]]) daub(t, seg(x, y, x, y + l, 0.7, 0.3), '#8a5a40', -0.08);
      },
      floor2(t, p) {                                      // a drain, doing what it can
        this.floor0(t, p); t.stamp(box(40, 40, 5.4, 5.4, 1), { c: '#4a5c5c', h: 0.5, up: 0.1, bev: 1.4, s: 0.6 }); for (const k of [-3, -1, 1, 3]) daub(t, box(40.5 + k, 40, 0.5, 4), '#101c22', -0.4, { h: 0.1 }); daub(t, uni(wander(t.r, 12, 14, 0.7, 16, 0.5, 0.3, 0.9)), '#2a3c40', -0.3, { h: 0.2 });
      },
      band(t, p) {                                        // slate with a tide line, and waves in glazed tile, for anybody who has not noticed the water
        const s = t.seed, G = '#1e2e32', S = ['#3f5a5a', '#38504f', '#466262'], A = '#4a7c48', W = '#8aa8a0', B = '#235468', wave = ['................', '......####......', '.....##..##.....', '....##....##....', '...##..##..#....', '..###..#...#....', '.####...####....', '################'];
        t.bands((x, v, n) => { const r = hash(x >> 1, 3, s); return v < 3 ? [S[2], 0.8, (v === 0 ? 0.14 : v === 2 ? -0.26 : 0) + n * 0.12, 0.7] : r > 0.55 && v < 3 + (r - 0.5) * 16 ? [A, 0.7, n * 0.2 - (x & 1) * 0.08, 0.5] : course(s, x, v, 3, 16, [9, 30, 52], n, S, G).concat([0.6]); },
          (x, v, n) => v < 3 || v > 12 ? [S[v < 3 ? 2 : 1], v < 3 ? 0.85 : 0.5, (v === 0 ? 0.12 : v === 2 || v === 13 ? -0.28 : 0) + n * 0.12, 0.5] : v < 12 && pick(wave, x, v - 4) === '#' ? [W, 0.66, -0.12 + n * 0.12, 0.9] : [B, 0.5, n * 0.14 - ((x & 15) === 15 ? 0.2 : 0), 0.9],
          (x, v, n) => v < 3 ? [W, 0.8, -0.1 + (v === 2 ? -0.26 : n * 0.1), 0.8] : course(s, x, v, 3, 16, [0, 16, 32, 48], n, [B, '#2b5f6a'], G).concat([0.8]),
          (x, v, n) => course(s, x, v, 0, 15, [5, 26, 47], n, S, G).concat([0.7]));
      },
      column(t, p) {                                      // iron pipes in and out, flanges, rust, and a few barnacles with tenancy
        const s = t.seed; t.shafts(8, (u, y, k, n, r) => { const x = k * 8 + u, fl = y > 56 || (y > 23 && y < 28), top = y === 57 || y === 24, rust = noise(x, 0, 32, s + 4) > 0.1 && ((y > 27 && y < 38 + (hash(x, 1, s) * 12)) || y < 3 + hash(x, 2, s) * 10); if (fl) return ['#4c6a66', 0.95, (top ? 0.12 : y === 60 || y === 27 ? -0.3 : 0) + ((u === 1 || u === 5) && (y === 59 || y === 62 || y === 26) ? 0.24 : -0.04) + n * 0.1 - (u === 7 ? 0.2 : 0), 0.6]; if (y > 44 && y < 57 && hash(x >> 1, y >> 1, s + 3) > 0.9) return ['#8c948a', 0.9, (x & 1) + (y & 1) ? -0.02 : -0.34, 0.2]; return [rust ? '#7a4a34' : '#35605e', 0.5 + r * 0.6, r * 1.1 + 0.02 + n * 0.16 + (u === 2 ? 0.1 : 0) - (y === 28 || y === 56 ? 0.2 : 0), rust ? 0.2 : 0.8]; });
      }
    },
    /* 3 The Kilns: soot brick with fire still in the cracks */
    {
      crack(t, amt, f) { const m = t.mat('#ff7a2c'), hot = t.mat('#ffd070'), s = t.seed + 9; t.each((x, y, i) => { const v = Math.abs(fbm(x, y, f || 4, s, 3)), k = fbm(x, y, 3, s + 4, 2); if (k > amt && v < 0.045) { t.M[i] = v < 0.018 ? hot : m; t.L[i] = 0.08; t.E[i] = 0.75 + (v < 0.018 ? 0.25 : 0); t.H[i] = 0.1; } else if (k > amt && v < 0.1) { t.E[i] = 0; t.L[i] -= 0.12; } }); },
      wall0(t, p) { brickwall(t, 7, 3, p.wall, '#2c2024', { vary: 0.3, chips: 0.4, alt: mix(p.wall, '#7a4034', 0.45), bev: 2.2 }); this.crack(t, 0.12); },
      wall1(t, p) {
        brickwall(t, 7, 3, p.wall, '#2c2024', { vary: 0.3, alt: mix(p.wall, '#7a4034', 0.45), bev: 2.2 });
        const a = arch(32, 57, 18, 42);
        t.stamp((x, y) => Math.max(a(x, y) - 6, -a(x, y)), { c: mix(p.wall, '#a0563c', 0.6), h: 0.62, up: 0.3, bev: 2.6, tex: (x, y) => { const g = Math.atan2(y - 33, x - 32) * 4.5; return (y < 36 ? Math.abs(g - Math.round(g)) < 0.1 : (y | 0) % 8 === 0) ? -0.34 : noise(x, y, 14, 3) * 0.12; } });
        t.stamp(a, { c: '#ff8430', h: 0.05, up: 0, soft: true, noShadow: true, l: 0, tex: (x, y) => clamp((y - 34) / 50, -0.4, 0.35) + fbm(x, y, 6, 8) * 0.28, e: (x, y) => clamp(0.32 + (y - 24) / 40 + fbm(x, y, 5, 3) * 0.35, 0.12, 1) });
        for (const k of [-12, -4, 4, 12]) t.stamp(inter(box(32 + k, 40, 1.5, 24), a), { c: '#3a2c30', h: 0.5, up: 0.3, bev: 1.4, s: 0.6 });
        t.stamp(inter(box(32, 36, 18, 1.5), a), { c: '#3a2c30', h: 0.6, up: 0.3, bev: 1.4, s: 0.6 });
      },
      wall2(t, p) {
        const m = t.mat(mix(p.wall, '#6a5a60', 0.4)), s = t.seed, rust = t.mat('#8a4a30');
        t.each((x, y, i) => { const u = x % 32, v = (y + (x >> 5) * 16) % 32, d = Math.min(u, 31.9 - u, v, 31.9 - v), n = fbm(x, y, 6, s, 4); t.M[i] = n > 0.3 ? rust : m; t.H[i] = d < 1 ? 0.15 : 0.5 + n * 0.08 + ((x >> 5) + (((y + (x >> 5) * 16) % 64) >> 5) & 1) * 0.12; t.L[i] = d < 1 ? -0.42 : n * 0.2 + (d < 2 ? 0.12 : 0); t.S[i] = 0.55; });
        const r = []; for (const x of [4, 28, 36, 60]) for (const y of [4, 28, 36, 60]) r.push([x, x < 32 ? y : (y + 16) % 64]); rivets(t, '#7d6a68', r); this.crack(t, 0.25, 3);
      },
      floor0(t, p) { const s = t.seed; flags(t, 3, 3, p.floor, '#241a1e', { gap: 1.3, emberC: '#ff7a2c', ember: (x, y) => { const v = fbm(x, y, 3, s + 7, 2); return v > 0.12 ? clamp((v - 0.12) * 5, 0.3, 1) : 0; } }); },
      floor1(t, p) { const s = t.seed; flags(t, 4, 4, p.floor, '#241a1e', { gap: 1.5, emberC: '#ff8a34', ember: (x, y) => clamp(0.6 + fbm(x, y, 3, s + 7, 2), 0.25, 1) }); },
      ceil(t, p) { brickwall(t, 8, 4, p.ceil, '#1e1618', { vary: 0.3, chips: 0.4 }); },
      wall3(t, p) {                                       // a flue has been here. It went, the soot stayed
        this.wall0(t, p); const s = t.seed; t.each((x, y, i) => { const d = Math.hypot((x - 33) / 13, (y - 30) / 22) + noise(x, y, 9, s + 40) * 0.25; if (d < 1 && x > 6 && x < 58 && y > 6 && y < 58) { t.L[i] -= Math.min(0.2, (1 - d) * 0.5); if (t.E[i] && d < 0.7) { t.E[i] = 0; t.M[i] = 0; } } });
        t.stamp(box(33, 32, 6, 3.4, 0.8), { c: '#2c2024', h: 0.06, up: 0, l: -0.4, soft: true }); daub(t, uni(ell(31, 34.4, 2.4, 1), ell(36, 34.6, 1.8, 0.9)), '#6a4a44', 0, { h: 0.2 }); daub(t, uni(box(31.4, 34, 0.8, 0.6), box(35.5, 34.4, 0.5, 0.5)), '#ff7a2c', 0.1, { e: 0.8 });
      },
      floor2(t, p) {                                      // ash, swept into a heap by an optimist
        this.floor0(t, p); const s = t.seed, a = t.mat('#5e4a46'), f = uni(ell(34, 40, 9.5, 7), ell(26.5, 43.6, 6, 4), ell(41.5, 43.4, 5.6, 3.6)), q = (x, y) => (hash(x, y, 8) > 0.93 ? 0 : 1) * 2 + f(x + 0.5, y + 0.5) + noise(x, y, 13, s + 30) * 2.2 - 2;
        t.each((x, y, i) => { if (q(x, y) >= 0) { if (y > 40 && q(x, y - 1) < 0) { t.L[i] = -0.6; t.E[i] = 0; } return; } const k = (x - 33) / 12 + (y - 39.6) / 6.4 + noise(x, y, 14, s + 31) * 0.45; t.M[i] = a; t.H[i] = 0.62; t.S[i] = 0; t.E[i] = 0; t.L[i] = k < -0.55 ? 0.24 : k < 0.4 ? 0.04 : -0.2; });
        for (const [x, y] of [[30, 41], [38, 43]]) daub(t, box(x, y + 0.5, 1, 0.5), '#ff8a3a', 0.1, { e: 0.7 });
      },
      band(t, p) {                                        // boiler plate with the fire looking out, firebrick on end above it
        const s = t.seed, I = '#4e4046', G = '#1c1418', B = ['#7a3e2c', '#663426', '#4e2c28'];
        t.bands((x, v, n) => { const u = x & 31, sl = u > 8 && u < 24, bar = (u & 3) === 0; if (v < 3) return [I, 0.85, (v === 0 ? 0.14 : v === 2 ? -0.3 : 0) + n * 0.12, 0.5]; if (sl && v > 6 && v < 12) return bar ? [G, 0.6, 0.05, 0.4] : ['#ff7a2c', 0.1, (v - 9) * 0.06, 0, 0.45 + (v - 7) * 0.09]; if (sl && (v === 6 || v === 12) || u === 0) return [G, 0.3, -0.2]; return Math.hypot(u % 28 - 3.5, v - 8.5) < 1.5 ? ['#7d6a68', 0.8, 0.06, 0.7] : [n > 0.3 ? '#74402c' : I, 0.55, n * 0.2 - (v > 13 ? 0.12 : 0), 0.5]; },
          (x, v, n) => { const u = x % 8, k = x >> 3; if (v < 4) return [I, 0.85, (v === 0 ? 0.12 : v === 3 ? -0.32 : 0) + n * 0.12 + (x % 16 === 7 && v === 1 ? 0.2 : 0), 0.6]; if (v > 13) return [G, 0.2, -0.2]; return u < 1 ? [G, 0.2, -0.22] : [B[Math.floor(hash(k, 2, s) * 3)], 0.62 + Math.min(1, Math.min(u - 1, 7 - u) / 2) * 0.1 + (hash(k, 5, s) - 0.5) * 0.14, n * 0.22 - (v - 4) * 0.012]; },
          (x, v, n) => v < 3 ? [I, 0.85, (v === 0 ? 0.18 : v === 2 ? -0.24 : 0) + n * 0.1, 0.7] : course(s, x, v, 3, 16, [0, 16, 32, 48], n, B, G),
          (x, v, n) => course(s, x, v, 0, 15, [0, 13, 26, 39, 51], n, B, G));
      },
      column(t, p) {                                      // girders. The foot is where the heat gets in
        const s = t.seed; t.shafts(8, (u, y, k, n) => { const I = n > 0.28 ? '#74402c' : '#4a3c42', f = u < 2 || u > 5; if (y > 56) return [I, 0.9, (y === 57 ? 0.14 : y === 63 ? -0.2 : 0) + n * 0.14 + ((u === 1 || u === 5) && y === 60 ? 0.2 : 0) - (u === 7 ? 0.24 : 0), 0.6]; if (f) return [I, 0.85, (u === 0 ? 0.14 : u === 6 ? 0.06 : u === 7 ? -0.26 : -0.04) + n * 0.16 + (u !== 7 && u !== 0 && y % 8 === 3 ? 0.18 : 0), 0.6]; const hot = Math.max(0, (y - 42) / 14); return hot > 0.1 && u > 2 && u < 5 && noise(k * 8 + u, y, 16, s + 6) + hot * 1.4 > 0.8 ? ['#ff7a2c', 0.2, 0.04, 0, 0.4 + hot * 0.4] : [I, 0.3, -0.2 + n * 0.16 + (y % 16 === 12 ? -0.16 : 0) + hot * 0.12, 0.3]; });
      }
    },
    /* 4 Rimevault: blocks of old ice with things in them */
    {
      ice(t, p, rows, cols) {
        const s = t.seed, m = t.mat(p.wall), w = t.mat('#e4f2fa'), fr = t.mat(mix(p.wall, '#e4f2fa', 0.62)), d = t.mat(mix(p.wall, '#2c5a90', 0.5)), c = t.cells(5, 6, s, 1);
        t.each((x, y, i) => {
          const b = rows ? t.brick(x, y, rows, cols, 0.5, 1.2) : { d: 9, id: 0 }, h = hash(c.id[i], 2, s), hb = hash(b.id, 6, s), n = fbm(x, y, 4, s, 3);
          t.M[i] = h < 0.3 ? d : m; t.H[i] = 0.5 + (h - 0.5) * 0.25 + Math.min(1, b.d / 3) * 0.2 + n * 0.08; t.L[i] = (h - 0.5) * 0.24 + n * 0.16 + (hb - 0.5) * 0.14; t.S[i] = 0.95;
          if (c.d[i] < 0.5 && h < 0.7) { t.L[i] += 0.2; }
          if (b.d < 1) { t.H[i] = 0.2; t.L[i] = -0.32; t.S[i] = 0.3; t.M[i] = d; } else if (b.d < 2.4) { t.M[i] = rows ? fr : w; t.L[i] = -0.06 + n * 0.2; t.S[i] = 0.4; }
        });
      },
      snow(t, amt, down) { const m = t.mat('#eef6fb'), s = t.seed + 3; t.each((x, y, i) => { const v = fbm(x, y, 4, s, 4) + down * (y / 63 - 0.5); if (v > amt) { t.M[i] = m; t.H[i] = 0.62 + (v - amt) * 0.4; t.L[i] = -0.04 + noise(x, y, 24, s) * 0.08; t.S[i] = 0.12; } }); },
      wall0(t, p) { this.ice(t, p, 4, 2); this.snow(t, 0.62, 0.8); },
      wall1(t, p) {
        this.ice(t, p, 0, 0); const L0 = t.L.slice(), sh = mix(p.wall, '#1c3454', 0.72), rim = mix(p.wall, '#c8d8c8', 0.45);
        const inIce = (f, c, l) => { const m = t.mat(c); t.each((x, y, i) => { const d = f(x + 0.5, y + 0.5); if (d < 0) { t.M[i] = m; t.L[i] = l + L0[i] * 0.7; } }); };
        inIce(uni(ell(32, 32, 15, 25)), sh, 0.02);
        inIce(uni(ell(32, 17, 6.4, 7), box(32, 24, 3.6, 3.6, 1.4)), rim, 0.02);
        inIce(uni(ell(29.4, 18, 1.9, 2.1), ell(34.8, 18, 1.9, 2.1), box(32, 21.6, 0.8, 1)), sh, -0.3);
        inIce(box(32, 41, 1.3, 13), rim, -0.02);
        for (let k = 0; k < 4; k++) inIce((x, y) => { const e = ell(32, 33 + k * 5, 9.5 - k, 4); return y > 33 + k * 5 ? 9 : Math.abs(e(x, y)) - 0.9; }, rim, 0);
        inIce(uni(seg(23, 31, 17, 46, 1.4), seg(41, 31, 47, 44, 1.4)), rim, -0.04);
        t.stamp(wander(t.r, 6, 4, 0.9, 50, 0.7, 0.4, 0.8), { c: '#eef8ff', h: 0.7, up: 0.1, bev: 1, s: 0.9, l: 0.1, soft: true, noShadow: true });
        t.stamp(wander(t.r, 60, 20, 2.3, 34, 0.7, 0.4, 0.8), { c: '#eef8ff', h: 0.7, up: 0.1, bev: 1, s: 0.9, l: 0.1, soft: true, noShadow: true });
        this.snow(t, 0.55, 0.9);
      },
      wall2(t, p) {
        this.ice(t, p, 0, 0); const m = t.mat('#dceefa');
        t.each((x, y, i) => { const w = 8, k = Math.floor(x / w), len = 26 + hash(k, 1, t.seed) * 34, u = Math.abs(x + 0.5 - (k + 0.5) * w), rr = (w / 2 - 0.2) * Math.pow(clamp(1 - y / len, 0, 1), 0.55); if (u < rr) { t.H[i] = 0.55 + 0.45 * Math.sqrt(1 - (u / rr) * (u / rr)); t.L[i] = (x + 0.5 < (k + 0.5) * w ? 0.14 : -0.1) - (u > rr - 1 ? 0.14 : 0); t.S[i] = 1; if (y < 5 + hash(k, 2, 4) * 5 + noise(x, y, 16, 3) * 2 - u * 0.8) { t.M[i] = m; t.L[i] += 0.04; } } else if (u < rr + 1.4 && y < len) t.L[i] -= 0.2; });
        this.snow(t, 0.5, 0.9);
      },
      floor0(t, p) { this.ice(t, Object.assign({}, p, { wall: p.floor }), 0, 0); t.stamp(wrapXY(uni(wander(t.r, 10, 10, 0.6, 60, 0.6, 0.4, 0.9), wander(t.r, 40, 50, -0.8, 46, 0.6, 0.4, 0.9))), { c: '#eef8ff', h: 0.5, up: -0.1, bev: 1, s: 0.9, l: 0.06, soft: true, noShadow: true }); this.snow(t, 0.34, 0); },
      floor1(t, p) {                                      // a drift with one line of footprints in it. They stop
        this.ice(t, Object.assign({}, p, { wall: p.floor }), 0, 0); const m = t.mat('#b9cbdc'), s = t.seed + 3;
        t.each((x, y, i) => { const v = 1 - Math.hypot((x - 32) / 31, (y - 32) / 29) + fbm(x, y, 5, s, 3) * 0.42; if (v > 0.12) { const e = Math.min(1, (v - 0.12) * 4); t.M[i] = m; t.H[i] = 0.5 + e * 0.24 + fbm(x, y, 5, s + 7, 2) * 0.12; t.L[i] = -0.1 + e * 0.12 + noise(x, y, 7, s + 5) * 0.08; t.S[i] = 0.12; } else if (v > 0.06) t.L[i] -= 0.16; });
        for (const [x, y] of [[16, 44], [25, 41], [30, 32], [39, 29]]) t.stamp(turned(x, y, 0.95, ell(0, 0, 1.7, 3.2)), { c: '#7f98b4', h: 0.36, up: -0.05, bev: 2, l: -0.14, soft: true, noShadow: true });
      },
      ceil(t, p) { this.ice(t, Object.assign({}, p, { wall: p.ceil }), 3, 3); },
      wall3(t, p) {                                       // a trout, for later
        this.wall0(t, p); const L0 = t.L.slice(), m = t.mat(mix(p.wall, '#1c3454', 0.72)), e = t.mat(mix(p.wall, '#c8d8c8', 0.45)), a = ell(32, 24, 13.5, 5.6), f = uni(ell(30, 24, 7.4, 2.9), poly([[36, 24], [42, 20.6], [41, 24], [42, 27.4]]), poly([[27, 22], [33, 19.4], [33, 22.4]]));
        t.each((x, y, i) => { const d = f(x + 0.5, y + 0.5); if (d < 0) { t.M[i] = e; t.L[i] = (y < 23 ? -0.2 : 0) + L0[i] * 0.4 + ((x + y) % 4 === 0 && x > 27 && x < 36 ? -0.12 : 0); } else if (a(x + 0.5, y + 0.5) < 0) { t.M[i] = m; t.L[i] = L0[i] * 0.7 + 0.02; } }); daub(t, box(25.5, 23.5, 0.6, 0.6), '#1c2c44', -0.3);
      },
      floor2(t, p) {                                      // somebody has been skating. Badly
        this.floor0(t, p); const ring = (x0, y0, r) => (x, y) => Math.abs(Math.hypot(x - x0, y - y0) - r) - 0.5; daub(t, uni(ring(24, 24, 9), ring(36, 39, 10)), '#c4d8e6', 0.06, { s: 0.9, h: 0.5 }); daub(t, uni(seg(43, 47, 52, 53, 0.9, 0.4), seg(44, 45, 54, 49, 0.7, 0.4)), '#a9c0d4', 0.02, { s: 0.6 });
      },
      band(t, p) {                                        // sawn ice with snow on the ledge; above it the drip that never landed
        const s = t.seed, G = '#26406a', S = ['#5c80aa', '#4c6e9a', '#6a8cb0'], F = '#a9c0d4';
        t.bands((x, v, n) => v < 2.4 + noise(x, 0, 12, s) * 2.2 ? [F, 0.9, -0.04 + n * 0.14 - (v > 2 ? 0.1 : 0), 0.1] : course(s, x, v, 1, 16, [7, 29, 50], n, S, G).concat([0.9]),
          (x, v, n) => { const u = x % 4, k = x >> 2, len = 6 + hash(k, 3, s) * 10; if (v < 5) return [v < 2 ? F : S[1], 0.85, (v === 4 ? -0.26 : v < 2 ? -0.04 : 0.04) + n * 0.14, 0.5]; const w = v < len - 3 ? 2 : v < len ? 1 : 0, on = w === 2 ? u < 3 : w === 1 && u === 1; return on ? [S[2], 0.8, (u === 0 ? 0.1 : u === 1 ? 0.18 : -0.1) - (v - 5) * 0.01, 1] : [G, 0.2, -0.2, 0.3]; },
          (x, v, n) => v < 3 ? [F, 0.8, (v === 2 ? -0.2 : 0) + n * 0.12, 0.3] : course(s, x, v, 3, 16, [10, 42], n, S, G).concat([0.9]),
          (x, v, n) => [F, 0.5 + Math.sin(v / 15 * 3.14) * 0.3, n * 0.24 - (v > 12 ? 0.16 : 0.02), 0.1]);
      },
      column(t, p) {                                      // pillars of clear ice, cut six-sided, with the bubbles still on their way up
        const s = t.seed; t.shafts(8, (u, y, k, n) => { const x = k * 8 + u, fr = 57 + noise(x, 0, 16, s) * 2, F = '#a9c0d4'; if (y > fr) return [F, 0.9, -0.06 + n * 0.16 - (u === 7 ? 0.2 : 0) - (y === 63 ? 0.14 : 0), 0.2]; const f = (y + u * 2 + k * 19) % 32, side = u < 1 ? 0 : u < 3 ? 1 : u < 6 ? 2 : 3, bub = hash(x, y, s) > 0.965 && side === 2; return [side === 1 ? '#7c9ec0' : side === 2 ? '#4f76a4' : '#34557f', side === 1 ? 0.75 : side === 2 ? 0.7 : 0.45, (f === 0 ? 0.26 : f === 1 ? -0.16 : 0) + n * 0.2 + (bub ? 0.3 : 0) - (y > fr - 1.4 ? 0.2 : 0) - (side === 0 ? 0.12 : 0), 1]; });
      }
    },
    /* 5 Gilded Reliquary: gold frames round red damask, saints in niches */
    {
      damask(t, p) {
        const m = t.mat(p.cloth), m2 = t.mat(mix(p.cloth, '#e0903c', 0.32));
        t.each((x, y, i) => { const u = ((x + 0) % 16) - 7.5, v = ((y + ((x >> 4) & 1) * 10) % 20) - 9.5, a = Math.abs(u), f = a + Math.abs(v) * 0.7 < 6 && !(a + Math.abs(v) * 0.7 < 3.6 && a > 0.8) || Math.hypot(a - 5, v - 6) < 1.6; t.M[i] = f ? m2 : m; t.H[i] = f ? 0.36 : 0.3; t.L[i] = (f ? 0.02 : -0.08) + noise(x, y, 32, t.seed) * 0.07; t.S[i] = f ? 0.3 : 0.05; });
      },
      wall0(t, p) {
        this.damask(t, p); const g = p.trim, fr = (hw, hh, w) => (x, y) => Math.abs(box(32, 32, hw, hh, 2)(x, y)) - w;
        t.stamp(fr(29, 29.5, 3), { c: g, h: 0.55, up: 0.4, bev: 3, s: 0.9, tex: (x, y) => ((x + y | 0) % 6 === 0 ? -0.12 : 0) });
        t.stamp(fr(22.5, 23, 1), { c: g, h: 0.4, up: 0.3, bev: 1.2, s: 0.9 });
        for (const q of [[3, 3], [61, 3], [3, 61], [61, 61]]) { t.stamp(ell(q[0], q[1], 5.4, 5.4), { c: g, h: 0.7, up: 0.4, bev: 4, s: 0.9 }); }
      },
      wall1(t, p) {
        this.damask(t, p); const g = p.trim, a = arch(32, 58, 20, 52);
        t.stamp((x, y) => Math.max(a(x, y) - 5, -a(x, y)), { c: g, h: 0.6, up: 0.4, bev: 2.8, s: 0.9 });
        t.stamp(a, { c: '#3c5a72', h: 0.14, up: -0.08, l: -0.24, soft: true, noShadow: true, bev: 7, tex: (x, y) => { const q = Math.atan2(y - 24, x - 32) * 16 / Math.PI; return (Math.round(q) & 1) ? 0.13 : 0; } });
        t.stamp((x, y) => { const q = Math.atan2(y - 24, x - 32), r = Math.hypot(x - 32, y - 24); return r - 10.5 - 2.6 * Math.max(0, Math.cos(q * 12)); }, { c: '#ffce62', h: 0.3, up: 0.2, bev: 3, s: 0.8, e: 0.42, l: 0.06 });
        t.stamp((x, y) => { const v = (y - 32) / 26; return Math.abs(x - 32) - (5 + v * 9) + (v < 0 ? 9 : 0); }, { c: '#e2d6c0', h: 0.4, up: 0.4, bev: 5, tex: (x, y) => ((x + (y >> 3)) % 5 < 1 ? -0.2 : 0) });
        t.stamp(ell(32, 25, 5.4, 6.4), { c: '#caa27c', h: 0.6, up: 0.4, bev: 4 });
        t.stamp((x, y) => Math.max(ell(32, 24, 7.4, 9)(x, y), -ell(32, 26.5, 4.6, 6)(x, y)), { c: '#8c3038', h: 0.7, up: 0.3, bev: 2.4 });
        t.stamp(uni(box(29.8, 25.4, 1.2, 0.5), box(34.2, 25.4, 1.2, 0.5)), { c: '#2a1820', h: 0.6, up: 0, l: -0.3, soft: true, noShadow: true });
        t.stamp(uni(seg(26, 44, 32, 39, 2), seg(38, 44, 32, 39, 2)), { c: '#caa27c', h: 0.8, up: 0.2, bev: 2 });
        t.stamp(box(32, 60, 25, 3), { c: g, h: 0.8, up: 0.3, bev: 2, s: 0.9 });
      },
      wall2(t, p) {
        const m = t.mat('#c9b79c'); t.each((x, y, i) => { const n = fbm(x, y, 5, t.seed, 4), f = Math.abs(((x + 4) % 8) - 4) / 4; t.M[i] = m; t.H[i] = 0.3 + Math.sqrt(1 - f * f) * 0.5; t.L[i] = -0.1 + n * 0.12 - (f > 0.8 ? 0.26 : 0) + (Math.abs(n) < 0.03 ? -0.14 : 0); t.S[i] = 0.6; });
        t.stamp(box(32, 5, 40, 5), { c: p.trim, h: 0.7, up: 0.3, bev: 3, s: 0.9 }); t.stamp(box(32, 59, 40, 5), { c: p.trim, h: 0.7, up: 0.3, bev: 3, s: 0.9 });
        for (let k = 0; k < 4; k++) t.stamp(uni(ell(8 + k * 16, 5, 3, 3.4)), { c: '#8c3038', h: 0.9, up: 0.3, bev: 2.6, s: 1, l: 0.08 });
        t.stamp((x, y) => Math.abs(y - 13 - Math.pow(Math.abs(((x % 32) - 16) / 16), 2) * -7 - 7) - 1.6, { c: p.trim, h: 0.9, up: 0.3, bev: 1.6, s: 0.9 });
      },
      floor0(t, p) {
        const a = t.mat(p.cream), b = t.mat(p.cloth), g = t.mat(p.trim);
        t.each((x, y, i) => { const u = x % 32, v = y % 32, d = Math.min(u, 31.9 - u, v, 31.9 - v), n = fbm(x, y, 5, t.seed + (x >> 5) + (y >> 5) * 2, 4), k = (x >> 5) + (y >> 5) & 1; if (d < 1.2) { t.M[i] = g; t.H[i] = 0.55; t.L[i] = 0; t.S[i] = 1; } else { t.M[i] = k ? b : a; t.H[i] = 0.5; t.L[i] = n * 0.14 - 0.06 - (Math.abs(n) < 0.035 ? 0.16 : 0); t.S[i] = 0.9; } });
      },
      floor1(t, p) { this.floor0(t, p); t.stamp(ell(32, 32, 15, 15), { c: p.trim, h: 0.5, up: 0.06, bev: 2, s: 1, noShadow: true }); t.stamp(ell(32, 32, 12.5, 12.5), { c: p.cream, h: 0.5, up: 0, s: 0.9, noShadow: true, soft: true }); t.stamp((x, y) => Math.hypot(x - 32, y - 32) - 5 - 5 * Math.max(0, Math.cos(Math.atan2(y - 32, x - 32) * 8)), { c: p.trim, h: 0.5, up: 0.05, s: 1, noShadow: true }); },
      ceil(t, p) { const g = t.mat(tone(p.ceil, 0.3, 0.4)), r = t.mat(mix(p.cloth, '#3c1a30', 0.3)); t.each((x, y, i) => { const u = x % 32, v = y % 32, d = Math.min(u, 31.9 - u, v, 31.9 - v); t.M[i] = d < 5 ? g : r; t.H[i] = d < 5 ? 0.8 - (d > 3.6 ? 0.2 : 0) : 0.25; t.L[i] = d < 5 ? (d > 3.6 ? -0.2 : 0.05) : -0.12 + noise(x, y, 16, 4) * 0.06; t.S[i] = d < 5 ? 0.8 : 0.1; }); for (const x of [16, 48]) for (const y of [16, 48]) t.stamp((a, b) => Math.hypot(a - x, b - y) - 3 - 3 * Math.max(0, Math.cos(Math.atan2(b - y, a - x) * 6)), { c: p.trim, h: 0.4, up: 0.4, s: 0.9 }); },
      wall3(t, p) {                                       // the cloth has kept its colour where a picture hung. The nail is still very sure of itself
        this.wall0(t, p); const m = t.mat(mix(p.cloth, '#5a1420', 0.45)); t.each((x, y, i) => { if (x < 24 || x > 40 || y < 22 || y > 43) return; if (t.M[i] === 0) t.M[i] = m; t.L[i] -= x === 24 || y === 22 || x === 40 || y === 43 ? 0.2 : 0.07; }); t.stamp(ell(32, 18.6, 1.3, 1.3), { c: '#8a8078', h: 0.7, up: 0.2, bev: 1, s: 0.9 }); daub(t, box(33, 21.4, 0.5, 1.4), '#2a1018', -0.3);
      },
      floor2(t, p) {                                      // candle wax, and the tile it fell on
        this.floor0(t, p); daub(t, uni(wander(t.r, 40, 6, 1.1, 22, 0.5, 0.3, 0.7), wander(t.r, 44, 14, 0.2, 10, 0.4, 0.3, 0.7)), '#5c4438', -0.34, { h: 0.3 }); for (const q of [[17, 47, 3.2], [24, 43, 1.3], [12, 41, 1], [45, 46, 1.6]]) t.stamp(ell(q[0], q[1], q[2] * 1.15, q[2]), { c: '#b09a74', h: 0.52, up: 0.1, bev: 1.6, s: 0.7, noShadow: true, l: -0.04 });
      },
      band(t, p) {                                        // dark porphyry between gold fillets, egg and dart above
        const g = mix(p.trim, '#6a4a1c', 0.3), R = '#4e1c2a', M = '#a89272', egg = ['................', '.oooo..|.oooo..|', 'o####o.|o####o.|', 'o####o.|o####o.|', 'o####o.|o####o.|', 'o####o|||####o||', '.o##o..|.o##o..|', '..oo...|..oo...|'], line = (v, a, b, n) => [g, 0.85, (v === a ? 0.12 : v === b ? -0.3 : 0) + n * 0.06, 0.9];
        t.bands((x, v, n) => { if (v < 4) return line(v, 0, 3, n); if (v > 12) return line(v, 13, 15, n); const u = x & 31, e = Math.min(u, 31 - u); return e < 1 ? [g, 0.75, -0.1, 0.9] : [R, 0.45, n * 0.24 + (Math.abs(n) < 0.03 ? 0.2 : 0) + (v === 4 || e < 2 ? -0.16 : 0), 0.9]; },
          (x, v, n) => { if (v < 3) return line(v, 0, 2, n); if (v > 12) return line(v, 13, 15, n); const c = pick(egg, x, v - 4); return c === '#' ? [g, 0.9, (x % 8 < 3 ? 0.14 : 0) - (v > 9 ? 0.12 : 0), 0.9] : c === 'o' ? [g, 0.6, -0.16, 0.8] : c === '|' ? [g, 0.7, -0.04, 0.8] : [R, 0.2, -0.2, 0.3]; },
          (x, v, n) => v < 4 ? line(v, 0, 3, n) : [M, 0.55, n * 0.18 - (Math.abs(n) < 0.03 ? 0.18 : 0) - (v > 13 ? 0.14 : 0), 0.9],
          (x, v, n) => [g, 0.5 + Math.sin(v / 15 * 3.14) * 0.3, ((x + v) % 8 < 1 ? -0.34 : (x + v) % 8 < 3 ? 0.08 : -0.06) - (v > 12 ? 0.12 : 0), 0.9]);
      },
      column(t, p) {                                      // green marble in gold collars, a garnet in every one
        const g = mix(p.trim, '#6a4a1c', 0.25), s = t.seed; t.shafts(8, (u, y, k, n, r) => { const col = y > 56 || (y > 23 && y < 31), v = y > 56 ? y - 57 : y - 24, x = k * 8 + u; if (col) return v > 1 && v < 5 && u > 1 && u < 5 ? ['#9c2c3c', 0.9, u === 2 && v === 2 ? 0.4 : 0.02 - (u - 2) * 0.08, 1] : [g, 0.85, r * 0.7 + (v === 0 ? 0.14 : v === 1 || v === 5 ? -0.12 : v === 6 ? -0.26 : 0), 1]; const a = Math.abs(fbm(x, y, 4, s + 9, 3)); return [a < 0.045 ? '#7fa088' : a < 0.1 ? '#2c5a48' : '#1f4a3c', 0.5 + r * 0.5, r + 0.04 + n * 0.12 + (u === 2 ? 0.1 : 0) - (y === 56 || y === 31 ? 0.2 : 0), 1]; });
      }
    },
    /* 6 Weeping Hollow: something swallowed the corridor, or the corridor is the something */
    {
      flesh(t, c, f, k) {
        const s = t.seed, m = t.mat(c), d = t.mat(mix(c, '#5a1838', 0.5)), pale = t.mat(mix(c, '#e0a8a0', 0.16));
        t.each((x, y, i) => { const w = fbm(x, y, 3, s, 3), v = fbm(x, y, f || 4, s + 20, 3), r = Math.sin((y / 64 * (k || 5) + w * 1.5) * Math.PI * 2); t.M[i] = r < -0.72 ? d : r > 0.7 ? pale : m; t.H[i] = 0.5 + r * 0.2 + v * 0.1; t.L[i] = r * 0.08 + v * 0.14 - 0.06; t.S[i] = 0.7; });
        const vein = t.mat('#7a3a72'); t.each((x, y, i) => { const v = Math.abs(fbm(x, y, 3, s + 50, 4)); if (v < 0.022 && t.H[i] > 0.35) { t.M[i] = vein; t.L[i] = 0; t.H[i] += 0.14; } });
      },
      eye(t, x, y, r) {
        t.stamp(ell(x, y, r * 1.45, r * 1.15), { c: '#c26a66', h: 0.6, up: 0.4, bev: r * 0.5, s: 0.7 });
        t.stamp(ell(x, y, r * 1.02, r * 0.78), { c: '#eadfc4', h: 0.7, up: 0.4, bev: r * 0.7, s: 1, l: 0.06 });
        t.stamp(ell(x + 0.6, y, r * 0.5, r * 0.55), { c: '#e8c23c', h: 1, up: 0.1, bev: 2, s: 1, e: 0.55, soft: true, noShadow: true });
        t.stamp(ell(x + 0.6, y, r * 0.16, r * 0.46), { c: '#20101a', h: 1, up: 0, l: -0.4, soft: true, noShadow: true });
      },
      wall0(t, p) { this.flesh(t, p.wall, 4, 4); },
      wall1(t, p) { this.flesh(t, p.wall, 4, 3); this.eye(t, 24, 25, 9.5); this.eye(t, 47, 42, 6.4); this.eye(t, 14, 49, 4.4); },
      wall2(t, p) {
        this.flesh(t, p.wall, 4, 4); const mouth = (x, y) => Math.abs(x - 32 + Math.sin(y * 0.12) * 2) - 9.5 * Math.sqrt(clamp(1 - Math.pow((y - 32) / 27, 2), 0, 1)) + (Math.abs(y - 32) > 27 ? 6 : 0);
        t.stamp((x, y) => mouth(x, y) - 4, { c: '#cf7a72', h: 0.6, up: 0.4, bev: 4, s: 0.9 });
        t.stamp(mouth, { c: '#3c0c20', h: 0.05, up: 0, l: -0.4, soft: true, noShadow: true });
        for (let k = 0; k < 8; k++) { const y = 11 + k * 6; const w = 9.5 * Math.sqrt(1 - Math.pow((y - 32) / 27, 2)), o = Math.sin(y * 0.12) * -2; for (const q of [-1, 1]) t.stamp((x, yy) => { const u = (x - (32 + o + q * (w + 1))) * -q; return Math.max(-u, Math.abs(yy - y) - 2.4 * (1 - u / 7.5), u - 7.5); }, { c: '#efe3c4', h: 0.7, up: 0.3, bev: 1.6, s: 0.7 }); }
      },
      floor0(t, p) { const s = t.seed, w = t.cells(6, 6, s, 1), m = t.mat(p.floor), d = t.mat(mix(p.floor, '#4a1430', 0.5)); t.each((x, y, i) => { const h = hash(w.id[i], 1, s), n = fbm(x, y, 5, s, 3), q = Math.min(1, w.d[i] / 4); t.M[i] = q < 0.16 ? d : m; t.H[i] = 0.25 + Math.sqrt(q) * 0.45 + n * 0.1; t.L[i] = (h - 0.5) * 0.16 + n * 0.14 + (q < 0.16 ? -0.16 : 0); t.S[i] = 0.85; }); },
      floor1(t, p) { this.floor0(t, p); PAINT[2].wet(t, 0.02); for (const q of [[20, 21, 7.4], [45, 43, 6], [47, 19, 3.6]]) { const a = (x, y) => Math.atan2(y - q[1], x - q[0]); t.stamp((x, y) => (Math.hypot(x - q[0], (y - q[1]) * 1.15) - q[2]) * 0.8 - Math.cos(a(x, y) * 7) * 0.5, { c: '#a8505a', h: 0.45, up: 0.4, bev: q[2] * 0.7, s: 0.9, tex: (x, y) => (Math.cos(a(x, y) * 7) < -0.5 ? -0.24 : 0.02) }); t.stamp(ell(q[0], q[1], q[2] * 0.36, q[2] * 0.3), { c: '#3c0c20', h: 0.1, up: 0, l: -0.4, soft: true, noShadow: true }); } },      // pores. They close when you look away
      ceil(t, p) { this.flesh(t, p.ceil, 4, 3); for (const y of [10, 42]) t.stamp((a, b) => Math.abs(b - y - Math.sin(a / 64 * 6.283) * 2) - 3, { c: '#d6bfa0', h: 0.6, up: 0.45, bev: 3 }); },
      wall3(t, p) {                                       // it has been opened, and somebody neat has closed it again
        this.wall0(t, p); const y0 = x => 33 + Math.sin((x - 14) * 0.12) * 5; t.stamp((x, y) => Math.max(Math.abs(y - y0(x)) - 2.6, Math.abs(x - 32) - 17), { c: '#c98c80', h: 0.6, up: 0.25, bev: 2.4, s: 0.7, noShadow: true, soft: true, l: 0.04 }); daub(t, (x, y) => Math.max(Math.abs(y - y0(x)) - 0.5, Math.abs(x - 32) - 16), '#7a2c44', -0.2); for (let k = 0; k < 6; k++) { const x = 18.5 + k * 5.4, y = y0(x); daub(t, seg(x - 0.8, y - 3.2, x + 0.8, y + 3.2, 0.55), '#2c1a2c', -0.12, { h: 0.9 }); }
      },
      floor2(t, p) {                                      // a tooth. Nobody has reported it missing
        this.floor0(t, p); t.stamp(turned(27, 33, 0.35, uni(box(0, -2, 4, 2.8, 1.3), seg(-2.6, 0, -2.8, 5, 1.5, 0.7), seg(2.6, 0, 2.8, 5, 1.5, 0.7))), { c: '#b8a07e', h: 0.7, up: 0.3, bev: 2.4, s: 0.8, tex: (x, y) => (y < 30.4 && Math.abs(x - 28) < 1 ? -0.24 : 0) }); wetSpot(t, 44, 24, 7, 4.4);
      },
      band(t, p) {                                        // gums and molars at the foot of the wall, sinew under the roof
        const s = t.seed, F = '#94424e', D = '#3c1026', B = '#b8a07e', tooth = ['.######.', '########', '########', '########', '###..###', '.##..##.'];
        t.bands((x, v, n) => { const k = x >> 3, h = Math.floor(hash(k, 3, s) * 2); if (v > 6 + h && v < 13 + h) { const c = pick(tooth, x, 12 + h - v); if (c === '#') return [hash(k, 5, s) > 0.86 ? '#9c7c34' : B, 0.75, ((x & 7) < 2 ? 0.08 : (x & 7) > 5 ? -0.14 : 0) + n * 0.14 - (v < 8 + h ? 0.12 : 0), 0.8]; } return v < 9 ? [F, 0.6 + Math.sin(v / 9 * 3.14) * 0.24, 0.02 + n * 0.2 - (v > 6 ? 0.16 : 0) + ((x & 7) === 0 ? -0.1 : 0), 0.9] : [v > 13 ? F : D, v > 13 ? 0.5 : 0.1, v > 13 ? -0.1 : -0.3, 0.6]; },
          (x, v, n) => { const a = v + Math.sin(x / 64 * 6.283 * 2) * 1.6 + n * 1.4, q = ((a % 5) + 5) % 5, f = Math.sin(q / 5 * 3.14); return f < 0.35 ? [D, 0.2, -0.2, 0.6] : [Math.floor((a + 5) / 5) % 2 ? '#b07870' : F, 0.4 + f * 0.4, f * 0.18 - 0.12 + ((x + v * 2) % 8 < 1 ? -0.14 : 0) - (q - 2.5) * 0.04, 0.9]; },
          (x, v, n) => [F, 0.6 + (hash(x >> 1, v >> 1, s) - 0.5) * 0.2, (v < 2 ? 0.12 : 0) + (hash(x >> 1, v >> 1, s) - 0.5) * 0.22 + (x % 32 === 16 ? -0.24 : 0) - (v > 12 ? 0.14 : 0), 0.8],
          (x, v, n) => ['#a85c60', 0.4 + Math.sin(v / 15 * 3.14) * 0.4, n * 0.2 - (x % 8 === 0 ? 0.18 : 0.02), 0.9]);
      },
      column(t, p) {                                      // backbones, one each side of the door. You are walking the right way up
        const F = '#6e2a40', D = '#3c1026', B = '#6c4a4e', half = [6, 7, 7, 7, 6, 5, 5, 6, 7, 7, 7]; t.shafts(8, (u, y, k, n, r) => { const x = k * 8 + u, m = x > 15 && x < 48, w = m ? (x - 31.5) * 1.5 : ((x + 32) & 63) - 31.5, v = y % 14, q = Math.abs(w), side = w < -2.5 ? 0.2 : w < 2.5 ? 0 : -0.2;
          if (y > 55) return [F, 0.7, (y === 56 ? 0.24 : y === 63 ? -0.16 : 0.04), 0.9]; if (v > 11) return q < 6 ? [F, 0.44, 0.04 + side + (v === 12 ? 0.1 : -0.1), 0.9] : [D, 0.36, -0.1, 0.6];
          return v === 11 ? [D, 0.36, -0.1, 0.6] : q > half[v] ? [F, 0.5, -0.16, 0.8] : [B, 0.6, 0.04 + side + (v === 0 ? 0.2 : v === 4 || v > 8 ? -0.2 : 0), 0.4]; });
      }
    },
    /* 7 Black Court: black marble, violet veins, windows onto nothing good */
    {
      marble(t, c, rows, cols, off) {
        const s = t.seed, m = t.mat(c), v1 = t.mat('#8a6cd0'), v2 = t.mat('#c9c2dc'), dk = t.mat(mix(c, '#100818', 0.35));
        t.each((x, y, i) => {
          const b = rows ? t.brick(x, y, rows, cols, off == null ? 0.5 : off, 0) : { d: 9, id: 0 }, sh = b.id * 13, a = Math.abs(fbm(x, y, 3, s + sh, 2)), e = Math.abs(fbm(x, y, 2, s + 40 + sh, 3)), n = fbm(x, y, 4, s + 80, 3), thin = fbm(x, y, 3, s + 90, 2);
          t.M[i] = n > 0.18 ? dk : m; t.H[i] = 0.55 + Math.min(1, b.d / 1.6) * 0.15; t.L[i] = n * 0.14 + (hash(b.id, 1, s) - 0.5) * 0.12; t.S[i] = 0.9;
          if (a < 0.026 && thin > -0.12) { t.M[i] = v1; t.L[i] = -0.16; } else if (e < 0.014 && thin < 0.05) { t.M[i] = v2; t.L[i] = -0.2; }
          if (b.d < 0.8) { t.H[i] = 0.25; t.L[i] = -0.36; t.M[i] = dk; t.S[i] = 0; } else if (b.d < 1.8) t.L[i] += 0.12;
        });
      },
      wall0(t, p) { this.marble(t, p.wall, 4, 2); t.stamp(box(32, 32, 40, 1), { c: p.trim, h: 0.7, up: 0.1, bev: 1, s: 1, l: -0.05 }); },
      wall1(t, p) {
        this.marble(t, p.wall, 4, 2); const a = lancet(32, 58, 13, 52);
        t.stamp((x, y) => Math.max(a(x, y) - 4.5, -a(x, y)), { c: p.trim, h: 0.65, up: 0.35, bev: 2.4, s: 0.8, l: -0.04 });
        const w = t.cells(7, 9, t.seed + 4, 0.9), cols = ['#8a5cf0', '#c04a9a', '#5a6cf0', '#a07cff'].map(c => t.mat(c)), ld = t.mat('#2a2238');
        t.each((x, y, i) => { const d = a(x + 0.5, y + 0.5); if (d < 0) { const lead = w.d[i] < 0.55 || Math.abs(x - 31.5) < 0.9 || Math.abs(y - 30) < 0.9, h = hash(w.id[i], 1, 9); t.H[i] = lead ? 0.5 : 0.25; t.M[i] = lead ? ld : cols[Math.floor(h * 4)]; t.L[i] = lead ? -0.1 : (h - 0.5) * 0.3 + (58 - y) / 58 * 0.22 - 0.06; t.E[i] = lead ? 0 : 0.3 + (58 - y) / 58 * 0.45; t.S[i] = 0.6; } });
        t.stamp(box(32, 60, 20, 2.6), { c: p.trim, h: 0.75, up: 0.3, bev: 2, s: 0.8 });
      },
      wall2(t, p) {
        this.marble(t, p.wall, 0, 0); const g = { c: '#a884ff', h: 0.3, up: -0.1, bev: 1.4, s: 0.4, l: 0.1, e: 0.7, soft: true, noShadow: true };
        t.stamp((x, y) => Math.abs(box(32, 32, 27, 28, 3)(x, y)) - 2, { c: p.trim, h: 0.6, up: 0.35, bev: 2, s: 0.9 });
        t.stamp((x, y) => Math.abs(Math.hypot(x - 32, y - 32) - 17) - 0.9, g);
        t.stamp(uni(seg(22, 40, 42, 40, 1.2), seg(22, 40, 20, 26, 1.1), seg(42, 40, 44, 26, 1.1), seg(20, 26, 27, 33, 1.1), seg(44, 26, 37, 33, 1.1), seg(27, 33, 32, 22, 1.1), seg(37, 33, 32, 22, 1.1)), g);
        t.stamp(uni(ell(26, 44, 1.2, 1.2), ell(32, 44.5, 1.4, 1.4), ell(38, 44, 1.2, 1.2)), g);
      },
      floor0(t, p) { this.marble(t, p.floor, 2, 2, 0); for (const q of [[0, 0], [32, 0], [0, 32], [32, 32]]) t.stamp(wrapXY((x, y) => Math.abs(x - q[0]) + Math.abs(y - q[1]) - 5), { c: p.trim, h: 0.62, up: 0.06, bev: 2, s: 1, noShadow: true, l: -0.06 }); },
      floor1(t, p) { this.floor0(t, p); const g = { c: '#8f6cf0', h: 0.4, up: 0, s: 0.6, l: 0, e: 0.45, soft: true, noShadow: true }; t.stamp((x, y) => Math.abs(Math.hypot(x - 32, y - 32) - 22) - 0.8, g); t.stamp((x, y) => { const a = Math.atan2(y - 32, x - 32), r = Math.hypot(x - 32, y - 32); return Math.abs(r - 13 - 7 * Math.abs(Math.cos(a * 2.5))) - 0.7; }, g); },
      ceil(t, p) { this.marble(t, p.ceil, 2, 2, 0); for (const k of [0, 32]) { t.stamp(wrapXY((x, y) => Math.abs(y - k) - 2.6), { c: p.trim, h: 0.6, up: 0.4, bev: 2.6, s: 0.8, l: -0.16 }); t.stamp(wrapXY((x, y) => Math.abs(x - k) - 2.6), { c: p.trim, h: 0.6, up: 0.4, bev: 2.6, s: 0.8, l: -0.16 }); } },
      wall3(t, p) {                                       // cracked once, and mended in silver, which was the expensive way of saying nothing happened
        this.wall0(t, p); const c = wander(t.r, 14, 14, 0.7, 40, 0.8, 0.5, 0.9), e = c.end; const o = { c: '#8a80a8', h: 0.72, up: 0.08, bev: 0.8, s: 1, l: 0, noShadow: true }; t.stamp(inter(uni(c, wander(t.r, 28, 24, -0.5, 16, 0.6, 0.3, 0.8)), box(32, 32, 25, 25)), o); daub(t, ell(e[0] > 50 ? 48 : e[0], 40, 2.6, 1.6), mix(p.wall, '#100818', 0.4), -0.1);
      },
      floor2(t, p) {                                      // a card, face up. It is the wrong one
        this.floor0(t, p); const sh = [48, 36.6, 0.55], out = f => inter(f, box(48, 48, 15, 14.8)); t.stamp(out(turned(...sh, box(0, 0, 3.6, 5.2))), { c: '#5c5474', h: 0.62, up: 0.02, bev: 1, l: 0.02 }); daub(t, out(turned(...sh, (x, y) => Math.abs(x) * 1.3 + Math.abs(y) - 2.2)), '#5c2444', 0); daub(t, wander(t.r, 14, 40, 0.4, 16, 0.4, 0.3, 0.6), mix(p.floor, '#100818', 0.4), -0.2);
      },
      band(t, p) {                                        // a key pattern let into black marble, and a row of pointed arches with nobody in them
        const s = t.seed, K = '#2f2748', V = '#75689c', D = '#140e24', key = ['################', '#.......#.......', '#.#####.#.#####.', '#.#...#.#.#...#.', '#.#.###.#.#.###.', '#.#.....#.#.....'], gothic = ['...##...', '..####..', '..####..', '.######.', '.######.', '.######.', '.######.', '.######.'];
        t.bands((x, v, n) => v < 3 ? [K, 0.85, (v === 0 ? 0.2 : v === 2 ? -0.24 : 0.02) + n * 0.12, 0.9] : v > 5 && v < 12 && pick(key, x, v - 6) === '#' ? [V, 0.6, -0.12 + n * 0.12, 0.9] : [K, 0.5, n * 0.16 - 0.06 - (v === 3 || v > 13 ? 0.14 : 0), 0.9],
          (x, v, n) => { if (v < 4) return [V, 0.85, (v === 0 ? 0.06 : v === 3 ? -0.34 : -0.12) + n * 0.1, 0.9]; if (v > 13) return [K, 0.75, v === 14 ? 0.14 : -0.1, 0.9]; const c = v > 4 && v < 13 ? pick(gothic, x, v - 5) : '.', o = v > 4 && v < 13 ? pick(gothic, x + 1, v - 5) : '.'; return c === '#' ? [D, 0.08, -0.3, 0.2] : [V, 0.6, (o === '#' ? 0.02 : -0.16) + n * 0.1, 0.8]; },
          (x, v, n) => v < 2 ? [V, 0.8, -0.04, 0.9] : [K, 0.55, n * 0.2 + (v === 2 ? -0.26 : 0) - (v > 13 ? 0.14 : 0) + (Math.abs(n) < 0.02 ? 0.16 : 0), 0.9],
          (x, v, n) => { const u = (x & 15) - 7.5, w = v - 7.5, q = Math.max(Math.abs(u), Math.abs(w)); return [K, 0.9 - q * 0.08, (Math.abs(w) > Math.abs(u) ? (w < 0 ? 0.2 : -0.18) : u < 0 ? 0.08 : -0.08) + n * 0.1, 0.9]; });
      },
      column(t, p) {                                      // bundles of thin black shafts tied with silver. The marks read downwards, which is all anybody will say
        const s = t.seed, V = '#75689c'; t.shafts(4, (u, y, k, n) => { const v = y > 56 ? y - 57 : y > 25 && y < 31 ? y - 25 : -1; if (v >= 0) return [V, 0.9, (v === 0 ? 0.08 : v === 3 ? -0.32 : v === 6 || v === 5 && y < 56 ? -0.2 : -0.1) + (u === 1 ? 0.06 : u === 3 ? -0.16 : 0) + n * 0.1, 0.9]; const mark = (k & 1) === 0 && u > 0 && u < 3 && y > 33 && y < 54 && hash(k, y >> 1, s + 4) > 0.62 && (y & 1); return mark ? ['#8f6cf0', 0.4, -0.04, 0.3, 0.5] : [u === 3 ? '#140e24' : '#30284c', 0.35 + [0.3, 0.4, 0.3, 0][u], [0.02, 0.2, -0.04, -0.2][u] + n * 0.14, 1]; });
      }
    }
  ];

  /* the graveyard at the top of the pit */
  const CAMP = {
    wall0(t) { brickwall(t, 6, 3, '#7f8076', '#3c3a40', { chips: 0.5, vary: 0.3, wob: 1.2 }); moss(t, '#5a7a4a', 0.3, 4, -0.6); },
    wall1(t) { earth(t, '#6a4e40', STONE, { strata: true, stones: 0.5 }); },
    wall2(t) { earth(t, '#6a4e40', STONE, { strata: true }); roots(t, '#6b4a34', [[20, 0, 1.4, 40, 2]]); },
    floor0(t) {
      const s = t.seed, a = t.mat('#4a6650'), b = t.mat('#5a7650'), d = t.mat('#5c4a40');
      t.each((x, y, i) => { const n = fbm(x, y, 4, s, 4), g = hash(x, y >> 1, s); t.M[i] = n < -0.28 ? d : g > 0.7 ? b : a; t.H[i] = 0.4 + n * 0.2 + (n < -0.28 ? -0.1 : g * 0.16); t.L[i] = n * 0.2 + (g - 0.5) * 0.17 - 0.06; });
    },
    floor1(t) { earth(t, '#6e5546', STONE, { stones: 0.5 }); },
    ceil(t) { brickwall(t, 4, 4, '#8a8478', '#3c3a40', { wob: 1, vary: 0.24, chips: 0.4 }); },
    trim: {}, post: 'wood', postC: '#6a4c38'
  };

  /* ---------- assembling a set ---------- */
  const canvasOf = data => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }), im = x.createImageData(N, N); for (let i = 0; i < N2; i++) { const k = i * 4; im.data[k] = data[k]; im.data[k + 1] = data[k + 1]; im.data[k + 2] = data[k + 2]; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); return c; };
  const normalView = data => { const o = new Uint8Array(N2 * 4); for (let i = 0; i < N2; i++) { const k = i * 4, x = data[k] / 127.5 - 1, y = data[k + 1] / 127.5 - 1; o[k] = data[k]; o[k + 1] = data[k + 1]; o[k + 2] = (Math.sqrt(Math.max(0, 1 - x * x - y * y)) * 0.5 + 0.5) * 255; } return o; };
  const cache = {}, NAMES = ['wall0', 'wall1', 'wall2', 'floor0', 'floor1', 'ceil'];
  /* A set may paint two sheets more: wall3, a second plain wall, and floor2, a second plain floor (both or neither). They start from the seed of the first,
     so the same stones lie at the seams and the two can stand side by side. band(t, p) paints the trim sheet itself, column(t, p) the posts */
  function sheet(key, P, p, i) {
    const base = (key === 'camp' ? 90 : key) * 100 + 11; let t;
    if (i < 6) { t = new Tex(base + (i < 3 ? 0 : i)); P[NAMES[i]](t, p); return t.bake({ bump: 2.4 }); }
    if (i > 7) { t = new Tex(base + (i === 8 ? 0 : 3)); P[i === 8 ? 'wall3' : 'floor2'](t, p); return t.bake({ bump: 2.4 }); }
    if (i === 6 && P.band) { t = new Tex(base + 20); P.band(t, p); return t.bake(); }
    if (i === 6) { t = new Tex(base + 20); trimSheet(t, p.trim, P.trim); return t.bake(); }
    if (P.column) { t = new Tex(base + 22); P.column(t, p); return t.bake(); }
    t = new Tex(base + 21); post(t, P.postC || p.trim, P.post, P.postO); return t.bake();
  }
  /* The eight sheets of a set, one after the other. While prepare() asks, only the next one is painted and the answer is null until the last is there:
     every get() on the way down keeps nothing for null, so it asks again next time. The canvases are for the interface and are made when it wants them */
  const half = {}; let single = false;
  function build(key, P, p) {
    const layers = half[key] || (half[key] = []), many = P.wall3 && P.floor2 ? 10 : 8;
    while (layers.length < many) { layers.push(sheet(key, P, p, layers.length)); if (single) { single = false; if (layers.length < many) return null; } }
    delete half[key]; const made = {}, set = { size: N, layers }, view = (name, i, nor) => made[name + i] || (made[name + i] = canvasOf(nor ? normalView(layers[i].nor) : layers[i].col)), give = (name, fn) => Object.defineProperty(set, name, { get: fn, enumerable: true });
    give('wall', () => made.walls || (made.walls = [0, 1, 2].map(i => view('c', i)))); give('wallN', () => [0, 1, 2].map(i => view('n', i, true)));
    ['floor', 'floor2', 'ceil', 'trim', 'post'].forEach((n, i) => { give(n, () => view('c', i + 3)); give(n + 'N', () => view('n', i + 3, true)); });
    if (many > 8) { give('wall3', () => view('c', 8)); give('floor3', () => view('c', 9)); }
    let sum = 0; for (const l of layers.slice(0, 3)) for (let i = 0; i < N2 * 4; i += 4) for (let k = 0; k < 3; k++) sum += l.col[i + k] * l.col[i + k] * [0.3, 0.55, 0.15][k]; set.pale = sum / (3 * N2 * 65025);      // how much light these walls give back, 0 to 1
    return set;
  }
  MD.Textures = {
    size: N, BUILTIN,
    kit: { Tex, tone, mix, noise, fbm, hash, smooth, clamp, within, ell, box, seg, uni, sub, inter, wrapX, wrapXY, arch, lancet, poly, turned, daub, wander, earth, brickwall, flags, moss, planks, roots, rivets, trimSheet, post, build },
    LAYER: { wall: 0, floor: 3, floor2: 4, ceil: 5, trim: 6, post: 7, wall3: 8, floor3: 9, count: 8 },
    get(i) { i = ((i | 0) % 8 + 8) % 8; return cache[i] || (cache[i] = build(i, PAINT[i], palette(i))); },
    /* has it a second plain wall and floor? Paints the set if it is not there yet */
    more: i => MD.Textures.get(i).layers.length > 8,
    /* paint one more sheet of a set. True when it is whole; it costs a few milliseconds, never the whole set */
    prepare(i) { single = true; try { return !!(i === 'camp' ? MD.Textures.camp() : MD.Textures.get(i)); } finally { single = false; } },
    camp() { return cache.camp || (cache.camp = build('camp', CAMP, { trim: '#8a867a' })); },
    /* resolved look of a biome: data colours with built-in fallbacks */
    look(i) { i = ((i | 0) % 8 + 8) % 8; const d = (MD.DATA && MD.DATA.biomes && MD.DATA.biomes[i]) || {}, b = BUILTIN[i], ok = c => /^#[0-9a-f]{6}$/i.test(c || ''); return { fog: ok(d.fog) ? d.fog : b.fog, torch: ok(d.torch) ? d.torch : b.torch, ambient: typeof d.ambient === 'number' ? d.ambient : b.ambient }; }
  };
  Object.assign(MD.Textures.kit, { run, course, pick, grainX, grainY });
})(typeof window !== 'undefined' ? window : globalThis);
