/* Marrowdeep textures, the two places above ground: 14 The Sleeping Parish, 15 The Museum. Same brushes as textures-more.js. */
(function (root) {
  'use strict';
  const MD = root.MD, T0 = MD.Textures, kit = T0 && T0.kit; if (!T0) return;
  const oldGet = T0.get, oldLook = T0.look, valid = c => /^#[0-9a-f]{6}$/i.test(c || ''), cache = {}; let PAINT = null;
  T0.get = i => { i |= 0; const P = PAINT && PAINT[i]; return P ? cache[i] || (cache[i] = kit.build(i, P, P.p)) : oldGet(i); };
  T0.look = i => { i |= 0; const d = i > 13 && MD.DATA.biomes[i], b = oldLook(i); return d ? { fog: valid(d.fog) ? d.fog : b.fog, torch: valid(d.torch) ? d.torch : b.torch, ambient: typeof d.ambient === 'number' ? d.ambient : b.ambient } : b; };
  T0.look.count = Math.max(16, oldLook.count || 0); if (!kit) return;
  const { mix, noise, fbm, hash, clamp, daub, poly, ell, box, seg, uni, sub, inter, wrapX, wrapXY, arch, wander, brickwall, flags, moss } = kit, N = 64, PI = Math.PI, BONE = '#e0d2ae', { course, grainX, grainY, pick } = kit;

  PAINT = {
    /* 14 The Sleeping Parish: whitewash and timber, somebody's window still lit, the churchyard wall, and a front door with a mat */
    14: {
      p: { wall: '#b0a8b4', floor: '#6a6c78', ceil: '#141d44', trim: '#6a5060', beam: '#4c3638', grass: '#48683e' },
      render(t, p, foot) {
        const s = t.seed, m = t.mat(p.wall), old = t.mat('#8a7078'), b = t.mat('#7a7686');
        t.each((x, y, i) => { const n = fbm(x, y, 5, s, 4), q = fbm(x, y, 3, s + 30, 4); t.M[i] = m; t.H[i] = 0.46 + n * 0.09; t.L[i] = n * 0.13 - 0.02 - (y > 44 ? (y - 44) * 0.004 : 0); if (q > 0.36) { t.M[i] = old; t.H[i] = 0.32; t.L[i] = -0.08 + n * 0.12; } });
        if (foot) t.each((x, y, i) => { if (y < 52) return; const k = t.brick(x, y, 10, 5, 0.5, 0.8); t.M[i] = b; t.H[i] = k.d < 1 ? 0.2 : 0.66; t.L[i] = k.d < 1 ? -0.34 : (hash(k.id, 2, s) - 0.5) * 0.24; });
      },
      beams(t, p, list) { for (const q of list) t.stamp(seg(...q), { c: p.beam, h: 0.72, up: 0.14, bev: 1.8, tex: (x, y) => noise(x, y, 32, 5, 6) * 0.16 }); },
      ivy(t, list, seed) {
        const v = [], l = []; let k = 0; for (const q of list) { const f = wander(t.r, q[0], q[1], q[2], q[3], 1.1, 0.5, 0.8); v.push(f); for (let i = 0; i < q[3] / 2.2; i++) { const a = hash(k++, 3, seed) * 6.3, u = i * 2.2, x = q[0] + Math.cos(q[2]) * u + Math.cos(a) * 3.6, y = q[1] + Math.sin(q[2]) * u + Math.sin(a) * 3; l.push([x, y, 1.5 + hash(k, 4, seed) * 1.3, hash(k, 5, seed)]); } }
        t.stamp(wrapX(uni(...v)), { c: '#4a3a30', h: 0.7, up: 0.2, bev: 1 }); for (const q of l) t.stamp(wrapX(uni(ell(q[0], q[1], q[2] * 1.2, q[2]), ell(q[0], q[1] + q[2] * 0.7, q[2] * 0.6, q[2]))), { c: q[3] > 0.7 ? '#6a8a48' : q[3] > 0.25 ? '#456a40' : '#2f4e3a', h: 0.8, up: 0.24, bev: 1.6, l: (q[3] - 0.4) * 0.12 });
      },
      wall0(t, p) {                                       // the churchyard wall: flint, coping, ivy
        const s = t.seed, w = t.cells(7, 9, s + 3, 0.85), a = ['#7c7a8a', '#9a96a2', '#5e5e70'].map(c => t.mat(c)), g = t.mat('#4e4a58');
        t.each((x, y, i) => { const n = fbm(x, y, 7, s, 3), d = w.d[i] + noise(x, y, 14, s) * 0.3, h = hash(w.id[i], 2, s); if (d < 0.8) { t.M[i] = g; t.H[i] = 0.2 + n * 0.05; t.L[i] = -0.2 + n * 0.1; } else { t.M[i] = a[h > 0.72 ? 1 : h > 0.24 ? 0 : 2]; t.H[i] = 0.42 + Math.sqrt(Math.min(1, d / 3)) * 0.34; t.L[i] = (h - 0.5) * 0.2 + n * 0.12; t.S[i] = 0.35; } });
        for (const c of [10.6, 32, 53.4]) t.stamp(wrapX(box(c, 5, 10.2, 4.6, 1.6)), { c: '#a09ca8', h: 0.9, up: 0.24, bev: 3, tex: (x, y) => fbm(x, y, 7, 5) * 0.16 }); this.ivy(t, [[6, 2, 1.5, 34], [16, 4, 1.7, 20], [52, 0, 1.45, 48], [60, 6, 1.7, 26]], 9);
      },
      wall1(t, p) {                                       // a cottage: one of these windows is always lit
        this.render(t, p, true); this.beams(t, p, [[-2, 4, 66, 4, 3.2], [-2, 50, 66, 50, 2.6], [3, 4, 3, 50, 3], [61, 4, 61, 50, 3], [14, 48, 5, 34, 2], [50, 48, 59, 34, 2]]);
        t.stamp(box(32, 26, 16, 14, 1), { c: '#5a4040', h: 0.8, up: 0.18, bev: 2 }); daub(t, box(32, 26, 13.4, 11.4), '#ffcf74', 0.04, { h: 0.3, e: (x, y) => clamp(0.72 - Math.hypot(x - 32, y - 28) * 0.02, 0.3, 0.75), tex: (x, y) => noise(x, y, 10, 3) * 0.06 });
        // curtains, and the outline of somebody asleep in a chair
        for (const k of [-1, 1]) daub(t, (x, y) => Math.max(Math.abs((x - 32) * k - 10.6) - 2.9 - (y - 14) * 0.05, Math.abs(y - 26) - 11.4), '#a8485a', 0, { h: 0.34, e: 0.16, tex: x => Math.sin(x * 2.1) * 0.16 });
        daub(t, inter(uni(ell(33, 28, 3.6, 3.8), ell(31.5, 38, 7, 7), box(38, 34, 2, 9, 1.6)), box(32, 26, 13.4, 11.4)), '#6a3a34', -0.24, { e: 0.1 }); for (const f of [box(32, 26, 0.9, 12), box(32, 26, 14, 0.9)]) t.stamp(f, { c: '#5a4040', h: 0.7, up: 0.1, bev: 1, noShadow: true });
        t.stamp(box(32, 42, 18, 2.4, 1), { c: '#8a7a88', h: 0.9, up: 0.2, bev: 1.6 }); for (const [x, c] of [[20, '#d86a7a'], [26, '#e8d0a0'], [31, '#d86a7a'], [38, '#b88ae0'], [44, '#e8d0a0']]) { t.stamp(ell(x, 39, 2.4, 2), { c: '#456a40', h: 0.9, up: 0.15, bev: 1.2 }); t.stamp(ell(x, 37.4, 1.6, 1.6), { c, h: 1, up: 0.1, bev: 1.2, l: 0.08 }); }
      },
      wall2(t, p) {                                       // a front door. The mat says welcome, to somebody
        this.render(t, p, true); this.beams(t, p, [[-2, 4, 66, 4, 3.2], [4, 4, 4, 64, 3], [60, 4, 60, 64, 3], [6, 22, 16, 6, 1.8], [58, 22, 48, 6, 1.8]]);
        const d = arch(32, 62, 13, 46); t.stamp(sub((x, y) => d(x, y) - 3.6, d), { c: '#8c8896', h: 0.82, up: 0.2, bev: 2, tex: (x, y) => { const a = Math.atan2(y - 29, x - 32) * 4.4; return y < 29 ? (Math.abs(a - Math.round(a)) < 0.1 ? -0.3 : 0) : (y | 0) % 8 === 0 ? -0.3 : 0; } });
        t.stamp(d, { c: '#3c6a5c', h: 0.4, up: 0.06, bev: 2, s: 0.3, tex: (x, y) => (Math.abs(((x - 32) % 6.5 + 6.5) % 6.5) < 0.9 ? -0.32 : 0) + noise(x, y, 26, 3, 5) * 0.13 }); for (const y of [30, 50]) t.stamp(uni(seg(20, y, 36, y, 1.4), ell(37, y, 2, 2)), { c: '#4a4654', h: 0.6, up: 0.2, bev: 1.4, s: 0.7 });
        t.stamp(ell(41, 43, 1.9, 1.9), { c: '#d8a848', h: 0.7, up: 0.3, bev: 1.6, s: 1 }); t.stamp(box(32, 38.6, 5, 1.6, 0.6), { c: '#d8a848', h: 0.6, up: 0.15, bev: 1.2, s: 1 }); daub(t, box(32, 38.6, 3, 0.5), '#241a20', -0.3); daub(t, uni(ell(32, 24, 3.4, 3.4)), '#ffd070', 0.05, { e: 0.5, h: 0.3 }); t.stamp(uni(box(32, 24, 0.6, 3.4), box(32, 24, 3.4, 0.6)), { c: '#2c4a44', h: 0.6, up: 0.1, noShadow: true });
        t.stamp(box(32, 61.8, 17, 2), { c: '#8c8896', h: 0.95, up: 0.2, bev: 1.4 }); this.ivy(t, [[52, 14, 1.4, 44], [55, 26, 1.6, 34]], 4);
      },
      floor0(t, p) {                                      // cobbles, wet
        const s = t.seed, w = t.cells(8, 8, s + 1, 0.55), a = [p.floor, '#5a5c6c', '#7a7678'].map(c => t.mat(c)), g = t.mat('#33333f'), m = t.mat(p.grass);
        t.each((x, y, i) => { const n = fbm(x, y, 7, s, 3), d = w.d[i], h = hash(w.id[i], 2, s); if (d < 0.8) { t.M[i] = hash(w.id[i], 6, s) > 0.6 ? m : g; t.H[i] = 0.12; t.L[i] = -0.24 + n * 0.16; } else { t.M[i] = a[Math.floor(h * 2.99)]; t.H[i] = 0.34 + Math.sqrt(Math.min(1, d / 3.2)) * 0.42; t.L[i] = (h - 0.5) * 0.18 + n * 0.1; t.S[i] = 0.75; } });
      },
      floor1(t, p) {                                      // grass, and flat stones for people who keep off it
        const s = t.seed, m = t.mat(p.grass), d = t.mat('#35503a'), l = t.mat('#6c8a4c'); t.each((x, y, i) => { const n = fbm(x, y, 6, s, 4), b = noise(x, y, 32, s + 3, 13); t.M[i] = b > 0.42 ? l : n < -0.18 ? d : m; t.H[i] = 0.34 + n * 0.14 + b * 0.07; t.L[i] = n * 0.16 + b * 0.14; });
        for (const [x, y, a, b, k] of [[15, 15, 11, 9, 1], [47, 21, 12, 10, 2], [20, 47, 12, 10, 3], [51, 53, 9, 8, 4]]) t.stamp(wrapXY((X, Y) => ell(x, y, a, b)(X, Y) + noise(X, Y, 9, k * 7) * 1.4), { c: p.floor, h: 0.5, up: 0.16, bev: 2.4, s: 0.5, tex: (X, Y) => fbm(X, Y, 6, k) * 0.16 });
        for (const [x, y, c] of [[33, 8, '#f0e8d8'], [36, 34, '#f0e8d8'], [5, 33, '#e8c86a'], [61, 38, '#f0e8d8'], [34, 60, '#e8c86a']]) { t.stamp(ell(x, y, 1.5, 1.5), { c, h: 0.6, up: 0.1, bev: 1, l: 0.1, noShadow: true }); }
      },
      ceil(t, p) {                                        // no ceiling. This is unusual enough to mention
        const s = t.seed, m = t.mat(p.ceil), v = t.mat('#26306a'), c = t.mat('#3c4478'), st = t.mat('#f4f0ff'), bl = t.mat('#a8c4ff'), gd = t.mat('#ffe2a8');
        t.each((x, y, i) => { const n = fbm(x, y, 2, s, 4), k = fbm(x + 20, y, 3, s + 40, 4); t.M[i] = k > 0.26 ? c : n > 0.06 ? v : m; t.H[i] = 0.4; t.L[i] = n * 0.16 + (k > 0.26 ? -0.04 : -0.1); t.E[i] = k > 0.26 ? 0.1 : 0.16; });
        for (let k = 0; k < 46; k++) { const x = Math.floor(hash(k, 1, s) * 64), y = Math.floor(hash(k, 2, s) * 64), g = hash(k, 3, s), i = y * N + x; t.M[i] = g > 0.75 ? bl : g < 0.15 ? gd : st; t.L[i] = 0.12 + g * 0.2; t.E[i] = 0.5 + g * 0.5; if (g > 0.86) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = ((y + b + N) % N) * N + ((x + a + N) % N); t.M[q] = bl; t.L[q] = 0; t.E[q] = 0.45; } }
      },
      wall3(t, p) {                                       // where the flint fell out, the parish found three bricks
        this.wall0(t, p); t.stamp((x, y) => box(33, 38, 9.6, 7.4, 2)(x, y) + noise(x, y, 10, 4) * 1.2, { c: '#4e4a58', h: 0.24, up: 0.02, l: -0.16, soft: true }); for (const [x, y, w, c] of [[28.4, 34.4, 4, '#745256'], [37.2, 34.6, 4, '#62464c'], [32.6, 40.6, 4.4, '#6c4c50']]) t.stamp(box(x, y, w, 2.4, 0.7), { c, h: 0.5, up: 0.24, bev: 1.6, tex: (X, Y) => noise(X, Y, 14, 5) * 0.16 });
      },
      floor2(t, p) {                                      // a puddle with some of the sky in it
        this.floor0(t, p); const m = t.mat('#232b4c'), st = t.mat('#d8dcff'), s = t.seed; t.each((x, y, i) => { const d = Math.hypot((x - 30) / 13, (y - 34) / 8.4) + noise(x, y, 7, s + 6) * 0.4; if (d < 1 && (d < 0.55 || t.H[i] < 0.66)) { t.M[i] = m; t.H[i] = 0.3; t.L[i] = d > 0.9 ? 0.12 : -0.1 + noise(x, y, 4, s + 2, 16) * 0.1; t.S[i] = 1; } else if (d < 1.14) t.L[i] -= 0.1; }); for (const [x, y] of [[26, 32], [33, 36], [36, 31]]) { const i = y * N + x; t.M[i] = st; t.L[i] = 0.06; t.E[i] = 0.3; }
      },
      band(t, p) {                                        // kerbstones with the verge getting at them, and two courses of slate along the top of everything
        const s = t.seed, G = '#33303e', S = ['#6c6878', '#5c5a6a', '#757080'], R = ['#4a4664', '#3e3c58', '#56506c'], V = '#48683e';
        t.bands((x, v, n) => { const h = hash(x, 4, s); return v > 15 - h * h * 7 ? [h > 0.7 ? '#5c7c46' : V, 0.7, (h - 0.5) * 0.2 - (15 - v) * -0.01, 0] : course(s, x, v, 0, 16, [8, 31, 47], n, S, G); },
          (x, v, n) => { const low = q => 8 - Math.pow(Math.abs((q & 7) - 3.5), 2) * 0.24, r = v < low(x) ? 0 : 1, X = x + r * 4, w = v - r * 7, e = low(X) - w, k = (X >> 3 & 7) + r * 9; return e < 0 ? [G, 0.12, -0.28] : [R[Math.floor(hash(k, 2, s) * 3)], 0.4 + w * 0.05, (r && v - low(x) < 1.4 ? -0.3 : 0) + (e < 1.2 ? 0.16 : 0) - ((X & 7) === 0 && e > 1 ? 0.24 : 0) + n * 0.16 + (hash(k, 6, s) - 0.5) * 0.12, 0.5]; },
          (x, v, n) => v < 3 ? [S[2], 0.8, (v === 0 ? 0.14 : v === 2 ? -0.22 : 0) + n * 0.2, 0.3] : course(s, x, v, 3, 16, [6, 38], n, S, G),
          (x, v, n) => n > 0.26 ? [V, 0.7, n * 0.2 - 0.02] : course(s, x, v, 0, 16, [3, 17, 30, 49], n, S, G));
      },
      column(t, p) {                                      // oak posts on a stone each, pegged, and the ivy has made an offer
        const s = t.seed, W = '#463a3e'; kit.mason.shaft(t, (x, y) => { const u = kit.mason.face(x), k = Math.floor(x / 7), j = noise(k * 7, y, 8, s + 4, 6) > 0.1 ? 1 : 0; if (y > 56) return ['#5e5a6a', y === 57 ? 0.24 : y === 63 ? -0.2 : u === 6 ? -0.16 : 0.04, 0.8, 0.3]; if (u === 3 && (y === 12 || y === 13)) return ['#6a5a58', y === 12 ? 0.24 : -0.16, 0.6, 0.1];
          return [W, u === 0 ? 0.24 : u === 6 ? -0.36 : u === 2 || u === 3 + j ? -0.16 : 0.04, 0.6, 0.1]; });
        for (const o of [0, 29]) { const X = y => o + 3.4 + Math.sin(y * 0.3) * 1.3, P = []; for (let y = 32; y < 57; y += 3) P.push(seg(X(y), y, X(y + 3), Math.min(57, y + 3), 0.5)); daub(t, uni(...P), '#4a5a3a', 0.04); for (const [y, a] of [[31, 0], [36, 1.8], [42, -1.8], [47, 1.8], [52, -1.6]]) daub(t, uni(ell(X(y) + a, y, 2.1, 1.7), ell(X(y) + a, y + 1.6, 1, 1.3)), '#3c5e3c', 0.04, { tex: (x, Y) => (Y < y && x < X(y) + a ? 0.2 : Y > y + 0.8 ? -0.2 : 0) }); }
      }
    },

    /* 15 The Museum: red damask, gilt, marble, and very good lighting on things that would prefer less */
    15: {
      p: { wall: '#96303e', floor: '#d6ccb8', ceil: '#b0a68e', trim: '#c9a24e', gold: '#d8ae52', wood: '#5a3428' },
      damask(t, p) {
        const s = t.seed, m = t.mat(p.wall), d = t.mat('#74202f'), w = t.mat(p.wood);
        const motif = (u, v) => { u = Math.abs(u); return Math.min(ell(0, 0, 3.4, 6)(u, v), ell(4.6, -2, 2, 3.8)(u + v * 0.3, v), ell(3.6, 5.4, 2.6, 1.4)(u, v), ell(0, -8.6, 1.4, 2)(u, v)); };
        t.each((x, y, i) => {
          const n = fbm(x, y, 8, s, 3) * 0.08, row = Math.floor(y / 16), u = ((x + (row & 1) * 8) % 16 + 16) % 16 - 7.5, v = (y % 16) - 7.5, f = motif(u, v), stripe = ((x % 32) < 16) ? 0.02 : -0.02;
          t.M[i] = f < 0 ? d : m; t.H[i] = f < 0 ? 0.5 : 0.46; t.L[i] = n + stripe + (f < 0 ? (f > -0.9 ? 0.14 : 0.04) : 0); t.S[i] = f < 0 ? 0.55 : 0.12;
          if (y > 45) { const px = x % 32, e = Math.min(px, 31.9 - px, y - 46, 62 - y); t.M[i] = w; t.S[i] = 0.5; t.H[i] = e < 3 ? 0.62 : e < 5 ? 0.62 - (e - 3) * 0.12 : 0.44; t.L[i] = noise(x, y, 8, s + 4, 32) * 0.13 + (e < 3 ? 0.04 : e < 5 ? (y > 54 ? 0.14 : -0.16) : -0.02); }
        });
        t.stamp((x, y) => Math.abs(y - 45) - 1.9, { c: p.gold, h: 0.8, up: 0.2, bev: 1.8, s: 0.9 }); t.stamp((x, y) => Math.abs(y - 3) - 2.4, { c: p.gold, h: 0.85, up: 0.2, bev: 2, s: 0.9, tex: x => ((x >> 1) % 3 ? 0.04 : -0.18) });
      },
      frame(t, p, cx, cy, w, h) { for (const x of [cx - w * 0.5, cx + w * 0.5]) t.stamp(seg(x, 4, cx + (x - cx) * 0.6, cy - h, 0.4), { c: '#8a6a30', h: 0.6, up: 0.1, noShadow: true }); t.stamp(box(cx, cy, w + 3.6, h + 3.6, 1), { c: p.gold, h: 0.85, up: 0.3, bev: 2.6, s: 1, tex: (x, y) => (((x + y) >> 1) % 3 === 0 ? -0.16 : 0.03) }); t.stamp(box(cx, cy, w + 0.6, h + 0.6), { c: '#6a4a24', h: 0.5, up: 0, noShadow: true, l: -0.2 }); return box(cx, cy, w, h); },
      wall0(t, p) { this.damask(t, p); t.stamp(uni(box(32, 24, 7, 4.4, 1)), { c: p.gold, h: 0.7, up: 0.2, bev: 1.6, s: 1 }); daub(t, uni(box(32, 22.4, 4.6, 0.55), box(32, 24.4, 5, 0.55), box(31, 26.4, 3.6, 0.55)), '#4a3018', -0.26); },     // a label, for something that has left
      wall1(t, p) {                                       // portrait of a benefactor, who follows you with what he has
        this.damask(t, p); const f = this.frame(t, p, 32, 23, 15, 15), IN = (g, c, l, o) => daub(t, inter(g, f), c, l, Object.assign({ h: 0.45, s: 0.4 }, o));
        IN(() => -1, '#3c3a34', -0.04, { tex: (x, y) => fbm(x, y, 5, 8, 4) * 0.22 - Math.hypot(x - 30, y - 20) * 0.006 + 0.08 }); IN(uni(ell(32, 41, 14, 12), ell(32, 33, 8, 5)), '#2a2430', -0.04, { tex: (x, y) => fbm(x, y, 8, 3) * 0.14 }); IN(poly([[28, 28], [36, 28], [34, 40], [32, 42], [30, 40]]), '#e6dcc8', 0); IN(poly([[32, 30], [28, 28], [28, 33]]), '#8c2c3c', 0); IN(poly([[32, 30], [36, 28], [36, 33]]), '#8c2c3c', 0);
        IN(uni(ell(32, 18.6, 6.4, 6.6), box(32, 25, 3.8, 3.2, 1.2)), BONE, 0.03, { tex: (x, y) => -(x - 32) * 0.022 + noise(x, y, 14, 2) * 0.1 }); IN(uni(ell(29.4, 19.6, 1.9, 2.1), ell(34.8, 19.6, 1.9, 2.1), poly([[32, 21.6], [33.2, 24], [30.8, 24]])), '#1c1418', -0.4); IN(uni(ell(29.6, 19.8, 0.8, 0.8), ell(35, 19.8, 0.8, 0.8)), '#ffe08a', 0.2, { e: 0.7 }); for (const x of [30, 32, 34]) IN(box(x, 27, 0.35, 1.4), '#5a4838', -0.3);
        IN(uni(ell(26.4, 21, 1.6, 4), ell(37.6, 21, 1.6, 4), ell(32, 25.4, 4.4, 1)), '#a8a09c', 0, { tex: (x, y) => noise(x, y, 32, 2) * 0.2 }); IN(uni(box(32, 10.6, 6.4, 3.4, 0.6), box(32, 13.8, 9.4, 0.9, 0.6)), '#1c161e', -0.02, { s: 0.7 });
        t.stamp(box(32, 6.2, 9, 1.4, 1), { c: '#c8923e', h: 1, up: 0.2, bev: 1.2, s: 1 }); daub(t, box(32, 8.2, 8, 0.7), '#fff2c0', 0.2, { e: 0.8 });
      },
      wall2(t, p) {                                       // a lit niche with a jaw in it larger than the door
        this.damask(t, p); const d = arch(32, 44, 17, 37); t.stamp(sub((x, y) => d(x, y) - 3.4, d), { c: '#e2d8c4', h: 0.8, up: 0.25, bev: 2.4, s: 0.6, tex: (x, y) => fbm(x, y, 6, 3) * 0.1 }); t.stamp(uni(ell(32, 6.8, 3.6, 3.4), box(32, 46, 22, 2)), { c: '#e2d8c4', h: 0.95, up: 0.25, bev: 2, s: 0.6 });
        t.stamp(d, { c: '#3a2c3c', h: 0.12, up: -0.05, soft: true, noShadow: true, l: 0, bev: 6, tex: (x, y) => clamp(0.16 - Math.hypot(x - 32, y - 16) * 0.012, -0.22, 0.2), e: (x, y) => clamp(0.34 - Math.hypot(x - 32, y - 16) * 0.013, 0, 0.4) }); const e = o => Object.assign({ s: 0.3, bev: 2, e: 0.12 }, o);
        t.stamp(seg(32, 44, 32, 34, 1), { c: '#5a4a48', h: 0.4, up: 0.1 });
        t.stamp(uni(poly([[18, 22], [22, 15], [31, 12], [41, 14], [47, 20], [48, 26], [40, 27], [30, 26], [20, 27]])), e({ c: BONE, h: 0.5, up: 0.35, bev: 4, tex: (x, y) => noise(x, y, 12, 4) * 0.12 })); t.stamp(poly([[19, 36], [24, 33], [34, 33.4], [44, 30], [47, 25], [49, 27], [47, 34], [40, 38], [26, 39.4]]), e({ c: BONE, h: 0.5, up: 0.3, bev: 2.6 })); daub(t, uni(ell(39, 19, 2.6, 2.8), ell(30, 18.6, 2.6, 1.8), ell(21.4, 21, 1.2, 1)), '#241820', -0.36);
        for (let k = 0; k < 7; k++) { t.stamp(poly([[20 + k * 3.2, 25.6], [22.6 + k * 3.2, 25.6], [21 + k * 3.2, 30.4]]), e({ c: '#f4ead0', h: 0.7, up: 0.1, bev: 1, noShadow: true })); t.stamp(poly([[21 + k * 3.2, 35], [23.4 + k * 3.2, 35], [22.4 + k * 3.2, 30.8]]), e({ c: '#f4ead0', h: 0.7, up: 0.1, bev: 1, noShadow: true })); }
      },
      marble(x, y, s) { const v = Math.abs(fbm(x, y, 3, s, 5)); return fbm(x, y, 4, s + 9, 3) * 0.08 - (v < 0.035 ? 0.2 : v < 0.08 ? 0.06 : 0); },
      floor0(t, p) { const s = t.seed, a = t.mat('#b8ac9c'), b = t.mat('#3a323c'), g = t.mat('#8a7a5a'); t.each((x, y, i) => { const u = x % 32, w = y % 32, k = ((x >> 5) + (y >> 5)) & 1, e = Math.min(u, 31.9 - u, w, 31.9 - w); t.M[i] = e < 0.9 ? g : k ? b : a; t.H[i] = e < 0.9 ? 0.36 : 0.5; t.L[i] = e < 0.9 ? -0.16 : this.marble(x + k * 9, y, s + k * 5) + 0.04; t.S[i] = 1; }); for (const x of [0, 32, 64]) for (const y of [0, 32, 64]) t.stamp((X, Y) => (Math.abs(X - x) + Math.abs(Y - y) - 5.4) * 0.7, { c: p.gold, h: 0.52, up: 0.04, bev: 1, s: 1, noShadow: true }); },
      floor1(t, p) {                                      // the carpet. Do not step off it, do not step on it
        this.floor0(t, p); const s = t.seed, IN = (h) => (x, y) => Math.max(Math.abs(x - 32), Math.abs(y - 32)) - h; t.stamp(IN(29), { c: '#8c2434', h: 0.56, up: 0.08, bev: 2, tex: (x, y) => noise(x, y, 32, s) * 0.14 }); daub(t, sub(IN(27), IN(24.6)), p.gold, -0.06, { tex: (x, y) => ((x + y) % 4 < 2 ? 0.08 : -0.12) }); daub(t, sub(IN(22), IN(21)), '#c8a060', -0.12);
        for (let k = 0; k < 8; k++) { const a = k * PI / 4; daub(t, (x, y) => { const u = (x - 32) * Math.cos(a) + (y - 32) * Math.sin(a), v = -(x - 32) * Math.sin(a) + (y - 32) * Math.cos(a); return ell(11, 0, 6, 2.8)(u, v); }, k & 1 ? '#d8b05a' : '#3c5a7c', -0.02, { tex: (x, y) => noise(x, y, 32, 4) * 0.16 }); } daub(t, ell(32, 32, 5, 5), p.gold, 0, { tex: (x, y) => noise(x, y, 32, 4) * 0.16 }); daub(t, ell(32, 32, 2.6, 2.6), '#5a1626', 0);
      },
      ceil(t, p) {                                        // coffers with a rosette each
        const s = t.seed, m = t.mat(p.ceil), d = t.mat('#5a3040'); t.each((x, y, i) => { const u = x % 32, w = y % 32, e = Math.min(u, 31.9 - u, w, 31.9 - w), n = fbm(x, y, 6, s, 3); t.M[i] = e > 7 ? d : m; t.H[i] = e < 3 ? 0.8 : e < 7 ? 0.8 - (e - 3) * 0.14 : 0.18; t.L[i] = n * 0.1 + (e < 3 ? 0 : e < 7 ? (w < 16 ? -0.18 : 0.1) : -0.06); });
        for (const x of [16, 48]) for (const y of [16, 48]) { const q = []; for (let k = 0; k < 6; k++) q.push(ell(x + Math.cos(k * PI / 3) * 3.4, y + Math.sin(k * PI / 3) * 3.4, 2.2, 2.2)); t.stamp(uni(...q), { c: p.gold, h: 0.4, up: 0.3, bev: 2, s: 0.8 }); t.stamp(ell(x, y, 1.8, 1.8), { c: '#fff0c0', h: 0.6, up: 0.2, bev: 1.4, e: 0.35 }); } for (const x of [0, 32, 64]) for (const y of [0, 32, 64]) t.stamp(ell(x, y, 2.4, 2.4), { c: p.gold, h: 0.9, up: 0.2, bev: 2, s: 0.8 });
      },
      wall3(t, p) {                                       // a picture hung here. The paper behind it has kept its colour, which is more than the picture did
        this.damask(t, p); const a = t.mat(p.wall), b = t.mat('#ac2a42'), c = t.mat('#821a30'); t.near(box(31, 23.5, 12, 12.5), 0, (x, y, i, d) => { t.M[i] = t.M[i] === a ? b : c; if (d > -1) t.L[i] -= 0.2; });
        t.stamp(ell(31, 8.6, 1.3, 1.3), { c: p.gold, h: 0.8, up: 0.2, bev: 1, s: 1 }); daub(t, uni(seg(31, 9.6, 28.6, 13, 0.4), seg(28.6, 13, 29.6, 17, 0.4)), '#c8a878', 0.04);
      },
      floor2(t, p) {                                      // one cracked, one brass lozenge gone to a good home, one ticket
        this.floor0(t, p); daub(t, uni(seg(10, 8, 15, 14, 0.5), seg(15, 14, 14, 21, 0.5), seg(14, 21, 20, 27, 0.5), seg(15, 14, 22, 15, 0.4)), '#6a5c58', -0.2, { h: 0.3 }); t.stamp((X, Y) => (Math.abs(X - 32) + Math.abs(Y - 32) - 5.4) * 0.7, { c: '#4a3c3c', h: 0.3, up: -0.06, bev: 1, l: -0.2, noShadow: true });
        t.stamp(poly([[43, 12], [49, 10], [50, 13.6], [44, 15.6]]), { c: '#b87860', h: 0.6, up: 0.04, bev: 1, l: 0.02 });
      },
      band(t, p) {                                        // mahogany on a foot of black marble. Egg and dart above, in gilt that has been dusted and never cleaned
        const { courses, joints, lay, wash, steps, wood, stone } = kit.mason, g = '#a47e38', w = '#643a2c', k = '#3e3440';
        courses(t, 0, [[2, '#7a4a34', 'round'], [1, w, 'gap'], [6, w], [2, g, 'round', 0, 1], [1, k, 'gap'], [4, k, 'flat', 0, 0.9]], wood(t)); wash(t, 0, uni(seg(6, 12, 13, 16, 0.4), seg(27, 16, 38, 12, 0.4), seg(50, 13, 56, 16, 0.4)), '#8a7c84', -0.04); joints(t, 12, 4, [0, 32]);
        courses(t, 16, [[3, g, 'round', 0, 0.9], [1, k, 'gap'], [9, '#5a2030', 'cove'], [1, k, 'gap'], [2, g, 'round', -0.04, 0.9]]); for (let x = 4; x < 64; x += 8) { lay(t, 1, ell(x, 24, 2.6, 4.6), { c: g, h: 0.5, up: 0.4, bev: 2.4, s: 0.9 }); lay(t, 1, seg(x + 4, 20.6, x + 4, 27.6, 0.7, 0.4), { c: g, h: 0.5, up: 0.2, bev: 0.7, s: 0.9, noShadow: true }); }
        steps(t, '#5e5050', '#786860', stone(t), [0, 32]);
      },
      column(t, p) {                                      // grey marble in flutes, brass collars, and a small plate that asks you not to
        const { shaft, face } = kit.mason; shaft(t, (x, y) => { const b = y & 31, u = face(x); if (b < 3) return ['#94713a', [0.24, 0.04, -0.16][b], 0.8, 1]; if (b === 3 || b === 31) return ['#2e2428', -0.2, 0.5];
          const vein = (x > 56 || x > 27 && x < 35) && y > 6 && y < 26 && u === Math.round(5.4 - (y - 6) * 0.26); return ['#625560', u === 0 ? 0.24 : u === 6 ? -0.36 : u === 5 ? -0.16 : vein ? 0.24 : 0.04, 0.6, 0.6]; });
        for (const x of [31.5, 60.5]) { t.stamp(box(x, 41, 2.5, 2.5), { c: '#94713a', h: 0.7, up: 0.14, bev: 1, s: 1, l: 0.06, noShadow: true }); daub(t, uni(box(x, 40.5, 1.5, 0.5), box(x, 42.5, 1.5, 0.5)), '#3c2818', -0.3); }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
