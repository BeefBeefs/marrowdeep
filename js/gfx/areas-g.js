/* Walls, furniture and meetings of 28 Six feet under everything (js/data/areas-g.js): the bottom, floor 200. Black clay, pale stone, teal flames that
   have lost their lanterns, and one bunch of red flowers, over and over. Three parts, each wrapping what was there before and passing on every id that
   is not its own, as in areas-a.js. Who lives there, and who knocked, is in areas-g-sprites.js. */
(function (root) {
  'use strict';
  const MD = root.MD, T0 = MD.Textures, kit = T0 && T0.kit; if (!T0) return;
  const oldGet = T0.get, oldLook = T0.look, was = oldLook.count || 0, valid = c => /^#[0-9a-f]{6}$/i.test(c || ''), cache = {}; let PAINT = null;
  T0.get = i => { i |= 0; const P = PAINT && PAINT[i]; return P ? cache[i] || (cache[i] = kit.build(i, P, P.p)) : oldGet(i); };
  T0.look = i => { i |= 0; const d = i === 28 && MD.DATA.biomes[i], b = oldLook(d ? 7 : i); return d ? { fog: valid(d.fog) ? d.fog : b.fog, torch: valid(d.torch) ? d.torch : b.torch, ambient: typeof d.ambient === 'number' ? d.ambient : b.ambient } : b; };
  T0.look.count = Math.max(29, was); if (!kit) return;
  const { noise, fbm, hash, clamp, daub, poly, ell, box, seg, uni, inter, wrapX, wrapXY, arch, wander } = kit, N = 64, BONE = '#e6dabb', TEAL = '#63d3b4', HOT = '#c8fff0', RED = '#e2483c';
  /* letters three wide and five high, k times as large */
  const ABC = { Y: [5, 5, 2, 2, 2], O: [7, 5, 5, 5, 7], U: [5, 5, 5, 5, 7], A: [2, 5, 7, 5, 5], G: [7, 4, 5, 5, 7], I: [7, 2, 2, 2, 7], N: [6, 5, 5, 5, 5] };
  const write = (t, s, x, y, c, l, k) => { const m = t.mat(c); k = k || 1; for (const ch of s) { ABC[ch].forEach((r, j) => { for (let b = 0; b < 3; b++) if (r & 4 >> b) for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) { const i = (y + j * k + v) * N + x + b * k + u; t.M[i] = m; t.L[i] = l; t.E[i] = 0; t.S[i] = 0; } }); x += 3 * k + 1; } };

  PAINT = {
    28: {
      p: { wall: '#3d3a4b', floor: '#37343f', ceil: '#2e2b36', trim: '#5c5f70', stone: '#8f94a6', wood: '#8a5a3a', leaf: '#4a7a56' },
      /* clay, cut with a good spade by somebody who has done it before: one bite beside the other */
      cut(t, c) {
        const s = t.seed, m = t.mat(c), blue = t.mat('#4a4f66'), deep = t.mat('#262331');
        t.each((x, y, i) => {
          const wx = x + noise(x, y, 6, s + 4) * 1.5, col = (Math.floor(wx / 9.142) + 7) % 7, u = ((wx / 9.142) % 1 + 1) % 1 * 2 - 1, H = [22, 32, 22, 32, 21, 32, 21][col] === 32 ? 32 : 21.334, off = hash(col, 2, s) * H, yy = ((y + off) % 64 + 64) % 64, k = Math.floor(yy / H), v = yy / H - k, h = hash(col, k + 3, s), n = fbm(x, y, 7, s, 3), lip = 0.93 - u * u * 0.09, band = noise(0, y, 3, s + 11, 7);
          t.M[i] = h > 0.62 || band > 0.5 ? blue : m; t.S[i] = 0.5; t.H[i] = 0.3 + v * 0.3 + n * 0.06 + (h - 0.5) * 0.08; t.L[i] = (h - 0.5) * 0.2 + n * 0.13 + (u < -0.62 ? 0.1 : u > 0.72 ? -0.14 : 0) - (v < 0.12 ? 0.16 : 0) + (v < lip && v > lip - 0.055 ? 0.1 : 0) - 0.05;
          if (v > lip) { t.M[i] = deep; t.H[i] = 0.18; t.L[i] = -0.12; t.S[i] = 0.1; }
        });
        for (const q of [[7, 13, 1.8], [51, 30, 1.5], [26, 47, 1.6], [58, 57, 1.9], [36, 9, 1.3]]) t.stamp(wrapX(ell(q[0], q[1], q[2] * 1.3, q[2])), { c: '#77758a', h: 0.6, up: 0.25, bev: 1.6 });
      },
      /* the bunch. Every grave had one, and it was always this one */
      bunch(t, x, y, s) {
        for (const [a, b] of [[-5, -7], [0, -10], [5, -7.6]]) t.stamp(wrapX(seg(x, y, x + a * s, y + b * s, 0.7)), { c: '#4a7a56', h: 0.8, up: 0.1, bev: 0.8 });
        for (const [a, b] of [[-6, -3], [6, -3.4]]) t.stamp(wrapX(ell(x + a * s, y + b * s, 2.4 * s, 1.3 * s)), { c: '#5c9a62', h: 0.85, up: 0.12, bev: 1.2 });
        t.stamp(wrapX(poly([[x - 4.4 * s, y - 4.6 * s], [x + 4.4 * s, y - 4.6 * s], [x + 1.6 * s, y + 3 * s], [x - 1.6 * s, y + 3 * s]])), { c: '#e6e2d2', h: 0.95, up: 0.15, bev: 1.4 });
        for (const [a, b] of [[-5, -8], [0, -11], [5, -8.6]]) { t.stamp(wrapX(ell(x + a * s, y + b * s, 2.9 * s, 2.7 * s)), { c: RED, h: 1, up: 0.2, bev: 1.8, l: 0.04, tex: (X, Y) => ((X + Y) % 3 === 0 ? -0.16 : 0.04) }); daub(t, wrapX(ell(x + a * s, y + b * s, 0.9 * s, 0.9 * s)), '#ffd24a', 0.1); }
      },
      /* a flame without a lantern round it */
      flame(t, x, y, h, w, o) { const f = (k, K) => (X, Y) => { const v = (y - Y) / (h * K); return v < 0 || v > 1 ? 1 : Math.abs(X - x - Math.sin(v * 3.4 + x) * v * 1.4) - w * k * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.pow(v, 0.62)))); }; t.each((X, Y, i) => { const d = Math.hypot(X - x, (Y - y + h * 0.4) * 0.8); if (d < h && !(o && o.dull)) { t.L[i] += 0.16 * (1 - d / h); } }); daub(t, f(1, 1), '#2f9b84', 0.1, { e: 0.8 }); daub(t, f(0.66, 0.76), TEAL, 0.24, { e: 1 }); daub(t, f(0.34, 0.5), HOT, 0.3, { e: 1 }); },
      /* five and five and five. He lost count at some point and began again */
      tally(t, x, y, n, k) { const c = t.mat('#a4a8b4'), d = t.mat('#1c1926'), put = (X, Y, m, l) => { const i = Math.round(Y) * N + ((Math.round(X) + N) % N); t.M[i] = m; t.L[i] = l; t.S[i] = 0; t.H[i] = 0.3; }; for (const q of [d, c]) { for (let j = 0; j < Math.min(n, 4); j++) for (let v = 0; v < 9; v++) put(x + j * 3 + (q === d ? 1 : 0) + (v > 4 && hash(j, k, 3) > 0.5 ? 1 : 0), y + v + (hash(j, k, 5) > 0.5 ? 1 : 0), q, q === d ? -0.2 : 0.02); if (n > 4) for (let u = -2; u < 12; u++) put(x + u, y + 7.4 - u * 0.52 + (q === d ? 1 : 0), q, q === d ? -0.2 : 0.06); } },
      heap(t, y0, k) { const s = t.seed + k, m = t.mat('#37343f'), l = t.mat('#575364'); t.each((x, y, i) => { const h = y0 + noise(x, 0, 6, s) * 3 + noise(x, 9, 16, s) * 1.6; if (y > h) { const n = fbm(x, y, 9, s, 3); t.M[i] = n > 0.22 ? l : m; t.H[i] = 0.8 + n * 0.2; t.L[i] = n * 0.24 + (y - h < 1.4 ? 0.12 : -0.04); t.S[i] = 0.1; t.E[i] = 0; } }); },
      wall0(t, p, uncounted) {
        this.cut(t, p.wall); if (!uncounted) for (const [x, y, n, k] of [[8, 20, 5, 1], [24, 21, 5, 2], [40, 20, 2, 3]]) this.tally(t, x, y, n, k);
        t.stamp(wrapX(wander(t.r, 56, 0, 1.5, 26, 1.2, 0.5, 0.9)), { c: '#6a5a58', h: 0.6, up: 0.2, bev: 1.2 }); this.heap(t, 59, 3);
      },
      wall1(t, p) {                                        // the stone. They all say it
        this.cut(t, p.wall); const st = arch(32, 67, 21, 45), n = (x, y) => fbm(x, y, 6, 21, 4);
        t.stamp((x, y) => st(x, y) - 1.4, { c: '#1d1a26', h: 0.3, up: 0.1, bev: 2 }); t.stamp(st, { c: p.stone, h: 0.62, up: 0.35, bev: 4, tex: (x, y) => n(x, y) * 0.24 - (y - 30) * 0.003 });
        daub(t, (x, y) => Math.abs(st(x, y) + 4.4) - 0.55, '#5b5f72', -0.14); write(t, 'YOU', 22, 29, '#23202e', -0.16, 2); write(t, 'AGAIN', 23, 42, '#23202e', -0.16); t.each((x, y, i) => { if (y > 28 && y < 49 && x > 14 && x < 50 && t.M[i] === t.mat(p.stone) && y > 0 && t.M[i - N] === t.mat('#23202e')) t.L[i] += 0.2; });
        this.heap(t, 58, 8); this.bunch(t, 20, 59, 0.8); this.bunch(t, 44, 60, 0.8); this.flame(t, 32, 22, 13, 4.2);
      },
      wall2(t, p) {                                        // the lid, from the side that he knows best
        this.cut(t, p.wall); const C = poly([[21, 5], [43, 5], [54, 21], [46, 61], [18, 61], [10, 21]]), n = (x, y) => (((x + 60) % 8 | 0) === 4 ? -0.34 : 0) + noise(x, y, 26, 8, 4) * 0.17;
        t.stamp((x, y) => C(x, y) - 2.6, { c: '#5c3a2a', h: 0.5, up: 0.3, bev: 2, tex: (x, y) => noise(x, y, 7, 4, 28) * 0.2 }); t.stamp(C, { c: '#a26c46', h: 0.6, up: 0.1, bev: 2, tex: n });
        const hole = poly([[27, 25], [31, 22], [35, 24], [40, 23], [41, 29], [38, 33], [33, 32], [28, 34], [25, 30]]); t.stamp((x, y) => hole(x, y) - 1, { c: '#d8a878', h: 0.7, up: 0.06, bev: 1, noShadow: true }); daub(t, hole, '#0d2a2a', 0, { h: 0.1, e: (x, y, d) => clamp(0.5 + d * 0.14, 0.1, 0.5) });
        for (const x of [30, 36.4]) { daub(t, ell(x, 28, 1.7, 1.6), TEAL, 0.2, { e: 1 }); daub(t, ell(x, 28, 0.8, 0.8), HOT, 0.3, { e: 1 }); }
        // fingernails: four at a time, the thumb had other work
        for (const [x, y, a, l] of [[23, 8, -0.28, 14], [36, 9, 0.12, 12], [17, 37, 0.16, 19], [35, 36, -0.22, 21]]) { const f = o => inter(uni(...[0, 1, 2, 3].map(k => seg(x + o + k * 2.8, y + [2, 0, 0.6, 2.6][k], x + o + k * 2.8 + a * l, y + l - [3, 0, 1, 4][k], 0.7, 0.4))), C); daub(t, f(0.9), '#4a2c20', -0.1, { h: 0.4 }); daub(t, f(0), '#f4dcb0', 0.06, { h: 0.45 }); } for (const [x, y] of [[20, 8], [44, 9], [14, 24], [50, 24], [20, 57], [44, 57]]) t.stamp(ell(x, y, 1.3, 1.3), { c: '#9aa0b0', h: 0.9, up: 0.2, bev: 1.2, s: 0.9 });
        this.heap(t, 60, 5);
      },
      soil(t, c, o) {
        const s = t.seed, m = t.mat(c), l = t.mat('#4d4a5a'), d = t.mat('#24212b'), w = t.cells(8, 8, s + 3, 1); t.each((x, y, i) => { const n = fbm(x, y, 4, s, 4), g = hash(x, y, s), k = noise(x, y, 32, s + 6); t.M[i] = n > 0.26 || g > 0.93 ? l : n < -0.3 ? d : m; t.H[i] = 0.38 + n * 0.3 + k * 0.05; t.L[i] = n * 0.24 + k * 0.1 + (g < 0.05 ? -0.24 : 0) + (o && o.l || 0); t.S[i] = 0.12; if (hash(w.id[i], 4, s) < 0.17) { const e = 1.3 + hash(w.id[i], 8, s) * 1.5 - w.f1[i]; if (e > 0) { t.M[i] = t.mat('#7b7e90'); t.H[i] = 0.6 + e * 0.1; t.L[i] = e > 1 ? 0.1 : -0.06; } else if (e > -1.2) t.L[i] -= 0.2; } });
      },
      /* his boots, coming the other way */
      boot(t, x, y, k) { const f = wrapXY(uni(ell(x, y - 5, 4.2, 5.4), box(x + k * 0.6, y + 1.4, 2.8, 3.4, 1.4), box(x + k * 0.8, y + 8.4, 3.4, 3.2, 1.8))); daub(t, (X, Y) => f(X, Y) - 1.2, '#3c3947', 0, { h: 0.42 }); daub(t, f, '#1f1c27', -0.12, { h: 0.12, tex: (X, Y) => ((Y - Math.round(y) + 63) % 3 === 0 ? 0.22 : 0) }); daub(t, wrapXY(box(x + k * 0.7, y + 4.4, 3.4, 0.7)), '#4d4a5a', 0, { h: 0.4 }); },
      petal(t, x, y, a) { t.stamp(wrapXY((X, Y) => { const u = X - x, v = Y - y, c = Math.cos(a), s = Math.sin(a); return ell(0, 0, 2.3, 1.3)(u * c + v * s, v * c - u * s); }), { c: RED, h: 0.7, up: 0.1, bev: 1, l: 0.05 }); },
      floor0(t, p, untrodden) { this.soil(t, p.floor); if (untrodden) return this.petal(t, 8, 52, 1.1); this.boot(t, 19, 16, -1); this.boot(t, 34, 45, 1); for (const q of [[49, 12, 0.6], [55, 17, 2], [8, 52, 1.1]]) this.petal(t, ...q); },
      floor1(t, p) {                                       // one that did not get filled in. There is a light on
        this.soil(t, p.floor); const C = poly([[25, 4], [39, 4], [47, 17], [41, 60], [23, 60], [17, 17]]); t.stamp((x, y) => C(x, y) - 5 - noise(x, y, 9, 4) * 1.6, { c: '#4f4c5c', h: 0.6, up: 0.3, bev: 4, tex: (x, y) => fbm(x, y, 10, 6) * 0.3 }); t.stamp((x, y) => C(x, y) - 1, { c: '#17141d', h: 0.1, up: 0, l: -0.1, soft: true });
        t.stamp(C, { c: '#8a5a3a', h: 0.4, up: 0.12, bev: 2, tex: (x, y) => (((x + 60) % 7 | 0) === 0 ? -0.4 : 0) + noise(x, y, 26, 6, 4) * 0.2 }); daub(t, inter((x, y) => (((x + 60) % 7 | 0) === 0 ? -1 : 1), inter(C, (x, y) => C(x, y) + 2)), TEAL, 0.06, { h: 0.2, e: (x, y) => clamp(0.6 + noise(x, y, 5, 8) * 0.6, 0.15, 1) });
        t.stamp(uni(box(32, 24, 2, 12, 0.4), box(32, 20, 7, 2, 0.4)), { c: '#aab0c0', h: 0.8, up: 0.2, bev: 1.4, s: 0.9 }); for (const [x, y] of [[26, 8], [38, 8], [21, 19], [43, 19], [26, 56], [38, 56]]) t.stamp(ell(x, y, 1.3, 1.3), { c: '#aab0c0', h: 0.7, up: 0.2, bev: 1.2, s: 0.9 }); this.bunch(t, 33, 51, 0.8); this.petal(t, 55, 44, 0.4); this.petal(t, 8, 27, 2.2);
      },
      ceil(t, p) {                                         // everybody else's floor
        this.soil(t, p.ceil, { l: -0.08 }); const box1 = (x, y, w, h, c, o) => { const C = poly([[x - w * 0.62, y - h], [x + w * 0.62, y - h], [x + w, y - h * 0.5], [x + w * 0.66, y + h], [x - w * 0.66, y + h], [x - w, y - h * 0.5]]); t.stamp(wrapXY(q => 0) && wrapXY((X, Y) => C(X, Y) - 1.4), { c: '#17141d', h: 0.4, up: 0.1, bev: 1.4 }); t.stamp(wrapXY(C), { c, h: 0.7, up: 0.2, bev: 2.4, tex: (X, Y) => (((X - x + 65) % 6 | 0) === 0 ? -0.36 : 0) + noise(X, Y, 24, 7, 4) * 0.2 }); for (const k of [-0.42, 0.5]) t.stamp(wrapXY(box(x, y + k * h, w * 0.84, 1.5)), { c: '#4a2f24', h: 0.95, up: 0.15, bev: 1.2 }); if (o) daub(t, wrapXY(inter(C, (X, Y) => (((X - x + 65) % 6 | 0) === 0 ? -1 : 1))), TEAL, 0, { h: 0.6, e: (X, Y) => clamp(noise(X, Y, 4, 9) * 0.9, 0, 0.7) }); };
        box1(16, 28, 11, 25, '#6a4632', 1); box1(47, 58, 11.4, 26, '#5c4038');
        // a hand, for the straps
        for (let k = 0; k < 4; k++) t.stamp(seg(44 + k * 2.6, 20, 42 + k * 3.8, 12 + (k % 3 ? 0 : 1.6), 1.1, 0.8), { c: BONE, h: 0.8, up: 0.3, bev: 1.2 }); t.stamp(uni(ell(48, 21.6, 5, 3.4), seg(50, 24, 53, 30, 1.8)), { c: BONE, h: 0.75, up: 0.3, bev: 2.4 }); t.stamp(seg(43.6, 22, 40, 18.6, 1.1, 0.8), { c: BONE, h: 0.8, up: 0.3, bev: 1.2 });
      },
      wall3(t, p) {                                        // the spade that did it. He was not reckless with the second one
        this.wall0(t, p, 1); const f = g => kit.turned(29, 27, 0.5, g); t.stamp(f(poly([[-4.4, -5], [4.4, -5], [4.6, 2], [2.6, 6.4], [-3, 4.6]])), { c: '#6e7486', h: 0.75, up: 0.2, bev: 1.6, s: 0.8, tex: (x, y) => (fbm(x, y, 9, 4) > 0.2 ? -0.16 : 0) }); t.stamp(f(uni(seg(0, -5, 0.4, -11, 1.3, 1))), { c: '#7a5a44', h: 0.85, up: 0.2, bev: 1.4 }); daub(t, f(seg(-0.6, -11, 1, -12.6, 0.5)), '#b08a64', 0.06);
      },
      floor2(t, p) {                                       // begun, and thought better of
        this.floor0(t, p, 1); t.stamp((x, y) => box(32, 32, 9, 4, 1)(x, y) + noise(x, y, 16, 5) * 1, { c: '#1d1a24', h: 0.16, up: 0, l: -0.16, soft: true }); t.stamp((x, y) => ell(38, 40, 9, 4)(x, y) + noise(x, y, 12, 7) * 2, { c: '#46434f', h: 0.5, up: 0.4, bev: 4, tex: (x, y) => fbm(x, y, 11, 4) * 0.3 }); this.petal(t, 26, 40, 0.8);
      },
      band(t, p) {                                         // shoring boards, and at the top the only lawn he will ever see from this side
        const { courses, joints, lay, steps, wood, stone } = kit.mason, s = t.seed; courses(t, 0, [[7, '#625450', 'flat', -0.02], [1, '#17141d', 'gap'], [7, '#584c4a', 'flat', -0.04], [1, '#17141d', 'gap']], wood(t)); joints(t, 0, 7, [18, 50]); joints(t, 8, 7, [34]); for (const [x, y] of [[15, 3.5], [21, 3.5], [47, 3.5], [53, 3.5], [31, 11.5], [37, 11.5]]) lay(t, 0, ell(x, y, 0.9, 1), { c: '#8a8fa2', h: 0.8, up: 0.1, bev: 0.9, s: 0.6 }); const m = t.mat('#3c3947'); t.each((x, y, i) => { if (y < 16 && fbm(x, y, 5, s + 9, 3) + (y - 9) * 0.03 > 0.36) { t.M[i] = m; t.H[i] = 0.72; t.L[i] = 0.02 + fbm(x, y, 12, s) * 0.2; } });
        courses(t, 16, [[16, '#33303c', 'cove', 0.08]], stone(t)); const g = ['#3e5a48', '#4e7054', '#314a40'].map(c => t.mat(c)); t.each((x, y, i) => { if (y < 16 || y > 26) return; const l = 20 + hash(x, 4, s) * 3.4 + noise(x, 1, 6, s) * 2; if (y < l) { t.M[i] = g[Math.floor(hash(x, 6, s) * 2.99)]; t.H[i] = 0.8; t.L[i] = 0.14 - (y - 16) * 0.05; } }); for (let k = 0; k < 9; k++) { const x = 3 + k * 7 + hash(k, 1, 3) * 3, h = 4 + hash(k, 2, 3) * 5, d = (hash(k, 3, 3) - 0.5) * 5; lay(t, 1, seg(x, 21, x + d, 21 + h, 0.7, 0.4), { c: '#7a6a62', h: 0.7, up: 0.15, bev: 0.7 }); }
        steps(t, '#484a58', '#626676', stone(t), [0, 32]);
      },
      column(t, p) {                                       // a prop, put in by a careful man. He counted here as well
        const s = t.seed, { shaft, face } = kit.mason, W = '#4c423e'; shaft(t, (x, y) => { const u = face(x), j = noise(Math.floor(x / 7) * 7, y, 8, s, 6) > 0.1 ? 1 : 0; if (y === 14 || y === 15) return ['#444654', y === 14 ? 0.24 : 0.04, 0.7, 0.6]; if (y === 16) return [W, -0.36, 0.5];
          return [W, u === 0 ? 0.24 : u === 6 ? -0.36 : u === 2 || u === 3 + j ? -0.16 : 0.04, 0.6]; });
        // cut across the grain, on one side only: four, and one through them
        for (const o of [57, 28]) { for (let k = 0; k < 4; k++) daub(t, box(o + 2.5, 27.5 + k * 3, 2.5, 0.5), W, -0.46); for (let y = 26; y < 39; y++) daub(t, box(o + 4.5 - Math.floor((y - 26) / 3), y + 0.5, 0.5, 0.5), '#6e6462', 0.24); }
        const m = t.mat('#3c3947'); t.each((x, y, i) => { const e = Math.round(59 - fbm(x, 3, 8, s, 2) * 6); if (y >= e) { t.M[i] = m; t.L[i] = y === e ? 0.24 : 0.04; t.H[i] = 0.7; t.S[i] = 0; } });
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ===================================================================================== furniture */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props, Q = K && K.brush; if (!K || !Old || !Q) return;
  const { FLAT, CLIP, strokes, dots, rects, polys, ring, flame, tex, mottle } = Q, n1 = K.noise(23), n2 = K.noise(71);
  const stone = (x, y) => n1(x >> 1, y >> 1) * 0.6 + n2(x, y) * 0.3, woodV = (x, y) => n2(x, y >> 3) * 0.75, woodH = (x, y) => n2(x >> 3, y) * 0.75, cloth = tex(17, 0.35), soil = mottle(5, 2, 0.8);
  const DARK = '#15101c', EARTH = '#4b4858', STONE = '#9a9fb2', IRON = '#a9acba', IROND = '#6a6c7c', WOOD = '#a8713f', LID = '#a2693f', LIDD = '#6e4430', COAT = '#6a5a86', HOOD = '#574872', GOLD = '#e0b04a', RED = '#e8483c', TEAL = '#63d3b4', TEALF = ['#2a9a80', '#63d3b4', '#dcfff6'], BONE = '#e6dabb', dk = (c, t) => K.mix(c, '#140b16', t);
  const ABC = { Y: [5, 5, 2, 2, 2], O: [7, 5, 5, 5, 7], U: [5, 5, 5, 5, 7], A: [2, 5, 7, 5, 5], G: [7, 4, 5, 5, 7], I: [7, 2, 2, 2, 7], N: [6, 5, 5, 5, 5] };
  const word = (p, s, x, y, c, k) => rects(p, [...s].flatMap((ch, i) => ABC[ch].flatMap((r, j) => [0, 1, 2].filter(b => r & 4 >> b).map(b => [x + i * (3 * k + 1) + b * k, y + j * k, k, k]))), c, { clip: true });
  /* earth that has been moved, and will be again */
  const heap = (p, x, y, w, h, k) => p.blob([[x - w / 2, y], [x - w * 0.36, y - h * 0.6], [x - w * 0.1, y - h], [x + w * 0.2, y - h * 0.8], [x + w * 0.4, y - h * 0.5], [x + w / 2, y]], EARTH, { bevel: Math.min(5, h * 0.6), tex: mottle(k || 5, 2, 0.8) });
  /* the bunch: three red, white paper. dead: last time's */
  const bunch = (p, x, y, s, dead) => p.with({ x, y, sx: s, sy: s }, () => {
    const g = dead ? '#6a5c44' : '#4f8f5c', r = dead ? '#7a4436' : RED; for (const [a, b] of [[-6, -13], [0, -17], [6, -13.6]]) p.limb(0, -2, a, b, 1.1, 1, g, { bevel: 1 }); for (const [a, b, q] of [[-7, -7, 0.6], [7, -7.6, -0.6]]) p.ellipse(a, b, 4, 1.8, g, { bevel: 1, rot: q });
    p.poly([[-6, -9], [6, -9], [2.4, 2], [-2.4, 2]], dead ? '#a8a08c' : '#f0ecdc', { bevel: 2 }); p.line([[-1, -8], [-0.4, 0]], 1, '#b4ac9c', { clip: true });
    for (const [a, b, d] of dead ? [[-8, -10, 0], [0, -15, 0], [8, -9, 0]] : [[-6, -14, 0], [0, -18, 0], [6, -14.6, 0]]) { dots(p, [0, 1, 2, 3, 4].map(k => [a + Math.cos(k * 1.257 - 1.57) * 2.5, b + Math.sin(k * 1.257 - 1.57) * 2.4, 2]), r, { bevel: 1, edge: true }); p.ellipse(a, b, 1.5, 1.4, dead ? '#a08040' : '#ffd24a', FLAT); }
  });
  /* the stone. x: middle, y: foot, s: size */
  const you = (p, x, y, s, o) => { o = o || {}; p.with({ x, y, rot: o.rot || 0 }, () => {
    const w = 24 * s, h = 66 * s; p.part(o.c || STONE, g => { g.moveTo(-w, 0); g.lineTo(-w, -h + w); g.arc(0, -h + w, w, Math.PI, 0); g.lineTo(w, 0); g.closePath(); }, { bevel: 5 * s + 1, tex: stone, dark: o.dark || 0 }); p.part(dk(o.c || STONE, 0.35), g => { g.lineWidth = 1.2; const a = w - 4 * s; g.moveTo(-a, -2); g.lineTo(-a, -h + w); g.arc(0, -h + w, a, Math.PI, 0); g.lineTo(a, -2); g.stroke(); return 'stroked'; }, CLIP);
  }); const w = 24 * s, h = 66 * s, k = o.k || 3, mx = Math.round(x + Math.sin(o.rot || 0) * h * 0.62), my = Math.round(y - h + w * 0.72); word(p, 'YOU', mx - Math.round((9 * k + 2) / 2), my, '#211d2c', k); word(p, 'AGAIN', mx - 9, my + 5 * k + 4, '#211d2c', 1); };
  /* on its point in the ground. x, y: where it goes in, h: how much of it shows */
  const spade = (p, x, y, h, a, o) => { o = o || {}; p.with({ x, y, rot: a }, () => { p.limb(0, -h + 3, 0, -14, 2.1, 2.3, o.w || WOOD, { bevel: 2, tex: woodV }); p.limb(-5.4, -h + 1, 5.4, -h + 1, 2.1, 2.1, o.w || WOOD, { bevel: 2 }); p.poly([[-8, -17], [8, -17], [8.6, -2], [5, 3], [-5, 3], [-8.6, -2]], o.c || IRON, { bevel: 3, sheen: 0.8, tex: o.rust ? mottle(9, 2, 1) : null }); p.limb(0, -24, 0, -12, 2.8, 2, IROND, { bevel: 2, sheen: 0.6 }); if (o.rust) p.blob([[-8, -2], [-4, -5], [2, -3], [7, -7], [9, 1], [4, 4], [-5, 4]], '#a86040', { clip: true, bevel: 0, edge: false, tex: mottle(9, 1, 1.6) }); if (o.chip) p.poly([[8.8, -10], [4, -6], [8.8, -2]], EARTH, FLAT); }); };
  /* an iron lantern with nobody in. x, y: foot */
  const lamp = (p, x, y, s, a, o) => { o = o || {}; p.with({ x, y, rot: a, sx: s, sy: s }, () => { p.part(IRON, g => { g.lineWidth = 1.8; g.moveTo(-7, -19); g.quadraticCurveTo(-7, -31, 0, -31); g.quadraticCurveTo(7, -31, 7, -19); g.stroke(); return 'stroked'; }, { bevel: 1 }); p.rect(-7, -18, 14, 15, '#1c2a30', { bevel: 1 }); if (o.crack) strokes(p, [[[-5, -16], [0, -11], [-2, -5]], [[0, -11], [5, -13]]], 1, '#8fb4b4', { clip: true }); for (const u of [-7, 0, 7]) p.limb(u, -18, u, -3, 1.1, 1.1, IRON, { bevel: 1 }); p.poly([[-4, -24], [4, -24], [9.6, -17], [-9.6, -17]], '#8b8e9e', { bevel: 2, sheen: 0.6 }); p.poly([[-9, -4], [9, -4], [10.6, 0], [-10.6, 0]], '#8b8e9e', { bevel: 2, sheen: 0.6 }); }); };
  const boot = (p, x, y, d, s, a) => p.with({ x, y, sx: d * (s || 1), sy: s || 1, rot: a || 0 }, () => { p.poly([[-6, -17], [4, -17], [4.4, -7], [11, -5], [12.4, 0], [-6, 0]], '#7a5038', { bevel: 3, tex: soil }); p.poly([[-7, -19], [5, -19], [4.6, -14], [-6.6, -14]], '#96684a', { bevel: 2 }); p.rect(-6.4, -2, 19, 2.6, '#33222a', { bevel: 1 }); strokes(p, [[[0, -11], [4, -10]], [[0, -8], [5, -7]]], 1, '#e0c8a0'); });
  /* four at a time: what the inside of a lid looks like. list: [x, y, lean, length] */
  const nails = (p, list) => { for (const [o, c] of [[1, dk(LID, 0.55)], [0, '#f2d8ac']]) p.part(c, g => { g.lineWidth = 1.5; for (const [x, y, a, l] of list) [2, 0, 0.8, 3].forEach((d, k) => { g.moveTo(x + o + k * 3.2, y + d); g.lineTo(x + o + k * 3.2 + a * l, y + l - [3, 0, 1, 4][k]); }); g.stroke(); return 'stroked'; }, CLIP); };

  const DEFS = {}, def = (id, o, ...draws) => { DEFS[id] = draws.map(d => (typeof d === 'function' ? Object.assign({}, o, { draw: d }) : Object.assign({}, o, d))); };

  def('yourstone', { w: 78, h: 88, scale: 0.8 }, p => {
    // the mason has stopped asking
    heap(p, 39, 87, 76, 13, 5); you(p, 39, 82, 1.14); strokes(p, [[[58, 18], [54, 26], [57, 32]]], 1, dk(STONE, 0.5)); polys(p, [[[17, 82], [17, 68], [21, 74], [24, 82]], [[52, 82], [61, 72], [61, 82]]], '#5e7a6a', { clip: true, bevel: 1 }); heap(p, 40, 88, 72, 9, 8); bunch(p, 19, 83, 0.98); bunch(p, 59, 84, 0.94);
  }, { w: 112, h: 92, scale: 0.82, draw(p) {
    // cheaper by the dozen
    heap(p, 56, 91, 110, 12, 5); you(p, 92, 78, 0.66, { c: '#6c7084', k: 2, dark: 0.2, rot: 0.06 }); you(p, 62, 83, 0.86, { c: '#8287a0', k: 2, dark: 0.1, rot: -0.04 }); you(p, 28, 87, 1.1, { rot: -0.05 }); heap(p, 52, 92, 104, 9, 8); bunch(p, 48, 86, 0.9, 1); bunch(p, 80, 84, 0.7); bunch(p, 11, 88, 0.9); dots(p, [[24, 89, 1.6, 1], [67, 90, 1.8, 1.1], [100, 88, 1.6, 1]], RED, { bevel: 1 });
  } });
  def('spaderow', { w: 122, h: 92, scale: 0.84 }, p => {
    // one a life. The one on the right is quite good
    heap(p, 61, 90, 118, 11, 5); spade(p, 14, 80, 60, -0.1, { c: '#8a7a70', rust: 1, w: '#7a5a40', chip: 1 }); p.rect(6, 17, 1, 1, DARK, FLAT); spade(p, 38, 82, 68, 0.05, { rust: 1, c: '#9a8c84', w: '#8a6444' }); spade(p, 62, 83, 74, -0.03, { c: '#a0a2b0' }); spade(p, 85, 82, 71, 0.06, { rust: 1, w: '#94683e' }); spade(p, 107, 82, 77, -0.04, { c: '#c8ccd8', w: '#bc8248' });
    heap(p, 58, 92, 112, 10, 8); p.with({ x: 62, y: 11, rot: 0.1 }, () => { p.ellipse(0, 0, 14, 3.6, '#6a4c3c', { bevel: 2 }); p.blob([[-8, 0], [-8, -8], [-2, -9], [3, -9], [8, -7], [8, 0]], '#7a5846', { bevel: 3, tex: cloth }); p.rect(-8, -3, 16, 2.4, '#3a2a2c', FLAT); }); bunch(p, 25, 88, 0.72);
  }, { w: 84, h: 104, scale: 0.94, draw(p) {
    // brought in, and tied up in sheaves. It was a good year for it
    heap(p, 42, 103, 82, 11, 5); for (const [x, a, h, o] of [[14, 0.36, 84, { rust: 1, c: '#8a7a70', w: '#7a5a40' }], [70, -0.36, 84, { rust: 1, w: '#94683e' }], [25, 0.2, 92, { c: '#a0a2b0' }], [59, -0.2, 90, { rust: 1, c: '#9a8c84', w: '#8a6444' }], [42, 0, 95, { c: '#c8ccd8', w: '#bc8248' }]]) spade(p, x, 97, h, a, o);
    p.part('#d0b078', g => { g.lineWidth = 4.4; for (const y of [48, 53]) { g.moveTo(27, y - 1); g.quadraticCurveTo(42, y + 5, 57, y - 1); } g.stroke(); return 'stroked'; }, { bevel: 1, tex: x => ((x >> 1) & 1 ? 0.7 : -0.7) }); p.tube([[48, 54], [54, 62], [51, 71]], 1.7, 1.3, '#d0b078', { bevel: 1 }); p.tube([[46, 55], [47, 64], [43, 69]], 1.7, 1.3, '#d0b078', { bevel: 1 }); heap(p, 42, 104, 78, 8, 8); p.with({ x: 63, y: 76, rot: 0.14 }, () => { p.poly([[-7, -6], [8, -6], [8, 9], [-7, 9]], '#eee6d0', { bevel: 1 }); word(p, 'YOU', -5, -3, '#211d2c', 1); strokes(p, [[[-4, 5], [5, 5]]], 1, RED); });
  } });
  def('yourlid', { w: 72, h: 112, scale: 1 }, p => {
    // he has been told that it opens outwards
    heap(p, 36, 111, 70, 9, 5); p.with({ rot: 0.05, ox: 36, oy: 108 }, () => {
      p.poly([[24, 4], [52, 4], [66, 28], [57, 108], [19, 108], [10, 28]], LIDD, { bevel: 3, tex: woodV }); p.poly([[26, 8], [50, 8], [61, 29], [53, 104], [23, 104], [15, 29]], LID, { bevel: 2, tex: (x, y) => ((x + 2) % 9 === 0 ? -1.3 : woodV(x, y)) }); for (const y of [15, 92]) p.poly([[17, y], [59, y], [59, y + 6], [17, y + 6]], LIDD, { bevel: 2, clip: true, tex: woodH });
      nails(p, [[24, 25, -0.18, 20], [43, 24, 0.12, 17], [22, 62, 0.1, 25], [42, 60, -0.24, 27]]); p.blob([[28, 48], [34, 45], [39, 47], [47, 45], [49, 52], [44, 57], [36, 55], [29, 58], [26, 53]], '#ecc690', { bevel: 1 }); p.blob([[30, 49], [35, 47], [39, 49], [46, 47], [47, 52], [43, 55], [36, 53], [30, 56], [28, 53]], '#0b1a1e', FLAT); p.glow(33, 51.4, 1.8, TEAL, 8); p.glow(41, 50.8, 1.8, TEAL, 8);
      dots(p, [[27, 11, 1.4], [49, 11, 1.4], [18, 32, 1.4], [58, 32, 1.4], [25, 101, 1.4], [51, 101, 1.4]], IRON, { bevel: 1 });
    }); heap(p, 38, 112, 66, 8, 8); bunch(p, 11, 107, 0.86, 1);
  }, { w: 126, h: 70, scale: 0.6, draw(p) {
    // still warm
    heap(p, 63, 69, 124, 12, 5); p.poly([[12, 30], [112, 24], [120, 40], [110, 62], [16, 64], [4, 44]], LIDD, { bevel: 4, tex: woodH }); p.poly([[14, 28], [110, 22], [117, 33], [109, 43], [16, 48], [7, 38]], LID, { bevel: 2, tex: woodH }); p.poly([[19, 31], [107, 26], [112, 33], [105, 39], [20, 44], [13, 38]], '#1a1420', FLAT); p.poly([[20, 36], [106, 30], [109, 34], [105, 39], [20, 44], [15, 39]], '#c8bca8', { bevel: 2, tex: cloth, dark: 0.2 }); p.ellipse(28, 37, 10, 4.6, '#efe4cc', { bevel: 3, tex: cloth }); p.ellipse(28, 37, 4.6, 2, '#a89c88', { bevel: 1 }); p.glow(66, 34, 0.5, TEAL, 26); for (const x of [46, 72, 96]) flame(p, x, 36 - (x - 46) * 0.05, 3.2, 11, x % 3 - 1, TEALF, 12);
    p.poly([[16, 48], [109, 43], [110, 62], [16, 64]], LID, { bevel: 3, tex: (x, y) => (y === 54 ? -1.2 : woodH(x, y)) }); for (const x of [30, 60, 90]) { ring(p, x, 56, 6, 3.4, 1.8, GOLD, { bevel: 1, sheen: 1 }); dots(p, [[x - 6, 54, 1.7], [x + 6, 54, 1.7]], GOLD, { bevel: 1 }); }
    p.with({ x: 62, y: 20, rot: -0.1 }, () => { p.poly([[-52, 2], [44, -2], [50, 3], [44, 8], [-52, 10], [-57, 6]], LID, { bevel: 2, tex: woodH }); p.poly([[-57, 6], [-52, 10], [44, 8], [50, 3], [50, 6], [44, 12], [-52, 14], [-57, 10]], LIDD, { bevel: 1 }); }); p.with({ x: 82, y: 4 }, () => bunch(p, 0, 15, 0.7)); heap(p, 66, 70, 116, 7, 8);
  } });
  def('looseflame', { w: 64, h: 92, scale: 0.8, n: 2, flame: TEAL }, (p, f) => {
    // it got out. It has not gone far
    heap(p, 32, 91, 60, 9, 5); lamp(p, 22, 88, 1.1, 1.28, { crack: 1 }); polys(p, [[[6, 88], [10, 81], [13, 88]], [[14, 90], [17, 85], [20, 90]]], '#8fc4bc', { bevel: 1, edge: true });
    p.glow(28, 40, 0.5, TEAL, 31); flame(p, 28 + f, 58, 12, f ? 44 : 40, f ? 5 : -4, TEALF); p.glowPath('#0c3a38', g => { for (const s of [-1, 1]) { g.moveTo(28 + f + s * 4 + 1.6, 47); g.ellipse(28 + f + s * 4, 47, 1.6, 2.4, 0, 0, 7); } }); for (const [x, y, r] of f ? [[13, 38, 1.4], [44, 30, 1.2], [38, 66, 1.4], [20, 70, 1]] : [[12, 44, 1.2], [45, 36, 1.4], [36, 70, 1], [22, 66, 1.4]]) p.glow(x, y, r, '#a8f4de', 4);
  }, { w: 94, h: 88, scale: 0.76, n: 2, flame: TEAL, draw(p, f) {
    // one lantern a life, and nobody ever handed one back
    heap(p, 47, 87, 92, 9, 5); for (const [x, y, s, a, c] of [[34, 62, 0.86, -0.1, 1], [58, 61, 0.86, 0.12, 0], [20, 84, 1.1, 0.05, 0], [73, 84, 1.1, -0.06, 1], [46, 85, 1.2, 0, 0]]) lamp(p, x, y, s, a, { crack: c });
    p.glow(46, 30, 0.5, TEAL, 30); for (const [x, y, w, h, k] of [[14, 46, 6, 20, 0], [80, 44, 6.4, 22, 1], [46, 34, 8.4, 28, 0]]) { const q = (k + f) % 2; flame(p, x, y, w, h + q * 3, q ? 3 : -3, TEALF, 16); p.glowPath('#0c3a38', g => { for (const s of [-1, 1]) { g.moveTo(x + s * w * 0.34 + 1.1, y - h * 0.26); g.ellipse(x + s * w * 0.34, y - h * 0.26, 1.1, 1.7, 0, 0, 7); } }); }
  } });
  def('yourcoat', { w: 78, h: 112, scale: 0.98 }, p => {
    // left out for you, as always
    heap(p, 39, 111, 74, 10, 5); p.limb(39, 14, 39, 108, 2.6, 3, WOOD, { bevel: 2, tex: woodV }); p.limb(9, 41, 69, 41, 2.4, 2.4, WOOD, { bevel: 2, tex: woodH });
    p.poly([[24, 36], [54, 36], [60, 62], [63, 92], [55, 88], [50, 95], [43, 89], [36, 96], [29, 89], [23, 94], [15, 90], [19, 62]], COAT, { bevel: 9, tex: cloth }); for (const s of [-1, 1]) { p.poly([[39 + s * 14, 36], [39 + s * 27, 37], [39 + s * 33, 47], [39 + s * 32, 70], [39 + s * 22, 71], [39 + s * 20, 53], [39 + s * 13, 50]], COAT, { bevel: 6, tex: cloth }); p.poly([[39 + s * 21, 65], [39 + s * 33, 64], [39 + s * 33, 71], [39 + s * 21, 72]], '#8574a4', { bevel: 2 }); }
    strokes(p, [[[39, 48], [38, 90]], [[29, 62], [26, 88]], [[50, 60], [53, 86]]], 1.4, dk(COAT, 0.45)); dots(p, [[42, 53, 1.7], [42, 62, 1.7], [42, 71, 1.7]], GOLD, { bevel: 1, edge: true }); p.rect(20, 73, 38, 5, '#8a5c3a', { bevel: 2 }); p.rect(35, 72, 8, 7, GOLD, { bevel: 2, sheen: 0.9 }); p.poly([[24, 80], [32, 79], [32, 86], [25, 87]], '#8f7a58', { bevel: 1 }); strokes(p, [[[24, 81], [32, 80]], [[25, 86], [32, 85]]], 1, '#e0d0a8');
    p.blob([[39, 5], [53, 13], [57, 29], [52, 42], [39, 47], [26, 42], [21, 29], [25, 13]], HOOD, { bevel: 9, tex: cloth }); p.ellipse(39, 28, 11, 13, '#120c18', { bevel: 1 }); strokes(p, [[[30, 12], [27, 24]], [[48, 12], [51, 24]]], 1.2, dk(HOOD, 0.4)); p.limb(39, 2, 39, 8, 2.6, 2.6, WOOD, { bevel: 2 }); boot(p, 26, 109, -1, 0.92); boot(p, 52, 109, 1, 0.92);
  }, { w: 108, h: 74, scale: 0.66, draw(p) {
    // all the same size. Some of them have been walked in more than others
    heap(p, 54, 73, 106, 9, 5); p.poly([[30, 40], [78, 38], [80, 64], [28, 66]], '#7a5038', { bevel: 3, tex: (x, y) => (y % 9 === 0 ? -1.3 : woodH(x, y)) }); for (const [y, c, w] of [[38, COAT, 26], [31, '#5c4f74', 25], [24, '#75658f', 24], [17, '#64567e', 23]]) { p.blob([[54 - w, y], [54 - w + 2, y - 7], [54, y - 9], [54 + w - 2, y - 7], [54 + w, y], [54 + w - 4, y + 3], [54, y + 4], [54 - w + 4, y + 3]], c, { bevel: 4, tex: cloth }); strokes(p, [[[54 - w + 4, y - 1], [54, y + 1], [54 + w - 6, y - 1.6]]], 1.2, dk(c, 0.45)); p.ellipse(54 + w - 7, y - 3, 1.7, 1.7, GOLD, { bevel: 1, sheen: 1 }); }
    p.blob([[38, 12], [44, 3], [56, 2], [66, 7], [70, 13], [56, 16]], HOOD, { bevel: 5, tex: cloth }); p.ellipse(54, 11, 9, 3, '#120c18', FLAT); [[12, 71, -1, 0.94], [24, 72, -1, 0.94], [84, 71, 1, 0.96], [96, 72, 1, 0.96], [42, 72, -1, 1], [58, 72, 1, 1]].forEach(q => boot(p, ...q)); 
  } });

  MD.PropLights = Object.assign(MD.PropLights || {}, { looseflame: [0.55, 4.2, 1.5, TEAL, 0.12], yourlid: [0.4, 1.8, 0.35, TEAL, 0.05] });

  const memo = {}, parse = id => { if (DEFS[id]) return [id, 0]; const m = /^(.*?)(\d+)$/.exec(id); return m && DEFS[m[1]] ? [m[1], +m[2]] : null; }, was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get };
  Old.has = id => !!parse(String(id)) || was.has(id);
  Old.ids = () => was.ids().concat(Object.keys(DEFS));
  Old.variants = id => { const q = parse(String(id)); return q ? DEFS[q[0]].map((_, i) => (i ? q[0] + i : q[0])) : was.variants(id); };
  Old.frames = id => { const q = parse(String(id)); return q ? DEFS[q[0]][q[1] % DEFS[q[0]].length].n || 1 : was.frames(id); };
  Old.get = function (id, frame, flameColor) {
    const q = parse(String(id)); if (!q) return was.get.call(Old, id, frame, flameColor); const v = q[1] % DEFS[q[0]].length, d = DEFS[q[0]][v], n = d.n || 1, f = (((frame | 0) % n) + n) % n, k = [q[0], v, f].join('/');
    return memo[k] || (memo[k] = Object.assign(K.draw(d.w, d.h, p => d.draw(p, f)), { scale: d.scale, lift: d.lift || 0, frames: n }));
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ===================================================================================== meetings */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, A = MD.EncounterArt, Q = K && K.brush; if (!K || !A || !Q) return;
  const { FLAT, CLIP, strokes, dots, rects, polys, hem, flame, joint, tex, mottle, PI } = Q, INK = '#1c0f1c', GOLD = '#e8b84a', RED = '#ea4a3c', TEAL = '#63d3b4', TEALF = ['#2a9a80', '#63d3b4', '#dcfff6'], AMBERF = ['#c8602a', '#ffb060', '#fff0c0'], WOOD = '#a8713f', LID = '#a9703f', LIDD = '#6e4430', EARTH = '#4f4c5c', STONE = '#9a9fb2', IRON = '#a4a7b6';
  const cloth = tex(17, 0.35), dirt = mottle(5, 2, 0.8), stone = (x, y) => tex(23)(x >> 1, y >> 1) * 0.6 + tex(71)(x, y) * 0.3, woodV = (x, y) => tex(71)(x, y >> 3) * 0.75, woodH = (x, y) => tex(71)(x >> 3, y) * 0.75, dk = (c, t) => K.mix(c, '#140b16', t);
  const DEFS = {}, def = (id, w, h, scale, draw) => { DEFS[id] = { w, h, scale, draw }; }, at = (x, y, f) => p => p.with({ x, y }, () => f(p));
  const ABC = { Y: [5, 5, 2, 2, 2], O: [7, 5, 5, 5, 7], U: [5, 5, 5, 5, 7], A: [2, 5, 7, 5, 5], G: [7, 4, 5, 5, 7], I: [7, 2, 2, 2, 7], N: [6, 5, 5, 5, 5] };
  const word = (p, s, x, y, c, k) => rects(p, [...s].flatMap((ch, i) => ABC[ch].flatMap((r, j) => [0, 1, 2].filter(b => r & 4 >> b).map(b => [x + i * (3 * k + 1) + b * k, y + j * k, k, k]))), c, { clip: true });
  const bloom = (p, x, y, s) => p.with({ x, y, sx: s, sy: s }, () => { dots(p, [0, 1, 2, 3, 4].map(k => [Math.cos(k * 1.257 - 1.57) * 2.5, Math.sin(k * 1.257 - 1.57) * 2.4, 2]), RED, { bevel: 1, edge: true }); p.ellipse(0, 0, 1.5, 1.4, '#ffd24a', FLAT); });
  const bunch = (p, x, y, s, a) => p.with({ x, y, sx: s, sy: s, rot: a || 0 }, () => { for (const [u, v] of [[-6, -13], [0, -17], [6, -13.6]]) p.limb(0, -2, u, v, 1.1, 1, '#4f8f5c', { bevel: 1 }); for (const [u, v, q] of [[-7, -7, 0.6], [7, -7.6, -0.6]]) p.ellipse(u, v, 4, 1.8, '#4f8f5c', { bevel: 1, rot: q }); p.poly([[-6, -9], [6, -9], [2.4, 2], [-2.4, 2]], '#f0ecdc', { bevel: 2 }); for (const [u, v] of [[-6, -14], [0, -18], [6, -14.6]]) bloom(p, u, v, 1); });
  const you = (p, x, y, s, c, k) => { const w = 24 * s, h = 66 * s; p.with({ x, y }, () => { p.part(c, g => { g.moveTo(-w, 0); g.lineTo(-w, -h + w); g.arc(0, -h + w, w, PI, 0); g.lineTo(w, 0); g.closePath(); }, { bevel: 5 * s + 1, tex: stone }); p.part(dk(c, 0.35), g => { g.lineWidth = 1.2; const a = w - 4 * s; g.moveTo(-a, -2); g.lineTo(-a, -h + w); g.arc(0, -h + w, a, PI, 0); g.lineTo(a, -2); g.stroke(); return 'stroked'; }, CLIP); }); const my = Math.round(y - h + w * 0.72); word(p, 'YOU', x - Math.round((9 * k + 2) / 2), my, '#211d2c', k); if (s > 0.9) word(p, 'AGAIN', x - 17, my + 5 * k + 4, '#211d2c', 2); else strokes(p, [0, 1].map(j => [[x - (8 - j * 3) * s * 1.5, my + 5 * k + 5 + j * 5], [x + (8 - j * 3) * s * 1.5, my + 5 * k + 5 + j * 5]]), 2, dk(c, 0.55), CLIP); };
  const mound = (p, x, y, w, h, k) => p.blob([[x - w / 2, y], [x - w * 0.36, y - h * 0.6], [x - w * 0.1, y - h], [x + w * 0.2, y - h * 0.8], [x + w * 0.4, y - h * 0.5], [x + w / 2, y]], EARTH, { bevel: Math.min(6, h * 0.6), tex: mottle(k || 5, 2, 0.8) });
  const spade = (p, x, y, h, a, c) => p.with({ x, y, rot: a }, () => { p.limb(0, -h + 3, 0, -14, 2.1, 2.3, WOOD, { bevel: 2, tex: woodV }); p.limb(-5.4, -h + 1, 5.4, -h + 1, 2.1, 2.1, WOOD, { bevel: 2 }); p.poly([[-8, -17], [8, -17], [8.6, -2], [5, 3], [-5, 3], [-8.6, -2]], c || '#b7bcc8', { bevel: 3, sheen: 0.8 }); p.limb(0, -24, 0, -12, 2.8, 2, '#6a6c7c', { bevel: 2, sheen: 0.6 }); });

  /* a hundred at a time. She has a system */
  def('maudflowers', 164, 124, 1.02, at(9, 0, p => {
    p.ellipse(75, 119, 72, 4.6, EARTH, { bevel: 2, tex: dirt }); you(p, 31, 114, 0.98, STONE, 2); you(p, 8, 108, 0.6, '#6c7084', 1); mound(p, 30, 118, 58, 8, 5);
    spade(p, 146, 114, 92, -0.05, '#c8ccd8');
    // Maud on her knees, which she will mention later
    p.blob([[74, 116], [76, 104], [92, 98], [112, 100], [122, 110], [120, 118], [78, 119]], '#4a382e', { bevel: 6, tex: cloth }); p.poly([[108, 110], [124, 108], [128, 118], [106, 119]], '#3a2620', { bevel: 3 });
    p.blob([[78, 72], [88, 60], [104, 60], [114, 74], [118, 96], [108, 106], [86, 106], [76, 96]], '#6a5240', { bevel: 10, tex: cloth }); strokes(p, [[[96, 66], [92, 82], [94, 104]], [[108, 74], [109, 98]]], 1.5, dk('#6a5240', 0.45)); strokes(p, [[[86, 64], [90, 78]], [[104, 63], [101, 76]]], 3, '#8a7454'); p.poly([[78, 94], [116, 93], [117, 98], [78, 99]], '#33241f', { bevel: 1, clip: true }); p.rect(90, 92, 7, 7, GOLD, { bevel: 1, sheen: 1 });
    // hair, face, hat
    p.blob([[78, 40], [80, 28], [94, 24], [107, 30], [109, 46], [106, 62], [98, 58], [84, 60], [79, 58]], '#a8502e', { bevel: 5, tex: woodV }); p.blob([[80, 36], [88, 28], [100, 32], [103, 44], [98, 54], [89, 58], [81, 52]], '#cf9674', { bevel: 4, tex: tex(3, 0.12) }); p.ellipse(103, 46, 2.8, 4, '#cf9674', { bevel: 2 }); dots(p, [[84, 48, 2.6, 1.8], [96, 48, 2.6, 1.8]], '#e08a74', CLIP);
    for (const u of [84.6, 93.6]) { p.ellipse(u, 42, 2.8, 2.6, '#fff6e8', FLAT); p.ellipse(u - 0.8, 42.6, 1.4, 1.6, INK, FLAT); strokes(p, [[[u - 3, 37.8], [u + 3, 37.4]]], 1.5, '#8a3e22', { clip: false }); } p.blob([[86.6, 43], [89.6, 42], [91, 47.6], [88, 49], [85.4, 47.4]], '#dba482', { bevel: 2 }); strokes(p, [[[83.6, 52.6], [89, 54], [95, 51.4]]], 1.5, '#7a3428'); 
    p.ellipse(92, 30, 20, 4.6, '#7a6048', { bevel: 3 }); p.poly([[81, 30], [79, 18], [87, 14], [93, 18], [99, 14], [106, 18], [104, 30]], '#7a6048', { bevel: 5, tex: cloth }); p.rect(80, 25, 25, 3.6, '#3b2a24', { bevel: 0, clip: true }); bloom(p, 104, 24, 0.95);
    // one bunch down, several hundred to go
    joint(p, [84, 72], [70, 86], [58, 92], 7.4, 6.6, 5.4, '#7a6048', { bevel: 5, tex: cloth }); bunch(p, 47, 106, 1.2, -0.12); p.ellipse(54, 93, 4.6, 4.4, '#cf9674', { bevel: 3 }); for (const u of [-3, 0, 3]) p.limb(52, 93 + u, 47, 93.6 + u, 1.5, 1.3, '#cf9674', { bevel: 1 }); bunch(p, 14, 114, 1.05); 
    // the crate, and what it says on it
    p.poly([[96, 90], [140, 88], [138, 118], [100, 119]], '#2a1a1c', { bevel: 1 }); for (const [x, y] of [[102, 88], [111, 84], [121, 86], [131, 83], [106, 80], [117, 78], [127, 78], [136, 88], [113, 91], [124, 91]]) { p.limb(x, y, x, y + 9, 1, 1, '#4f8f5c', { bevel: 1 }); p.ellipse(x + 3, y + 5, 3, 1.5, '#5c9a62', { bevel: 1, rot: 0.6 }); bloom(p, x, y, 1.12); }
    p.poly([[94, 93], [142, 91], [140, 119], [97, 120]], '#b88650', { bevel: 3, tex: (x, y) => ((y - 92) % 9 === 0 ? -1.4 : woodH(x, y)) }); for (const x of [96, 136]) p.rect(x, 92, 5, 27, '#8a5c38', { bevel: 1, tex: woodV }); p.with({ x: 118, y: 106 }, () => { p.rect(-12, -7, 24, 14, '#f0e6cc', { bevel: 1 }); }); word(p, 'YOU', 108, 101, '#6a2a28', 2);
    // tea and a proper lamp
    p.with({ x: 68, y: 117 }, () => { p.part(IRON, g => { g.lineWidth = 1.8; g.moveTo(-6, -15); g.quadraticCurveTo(-6, -24, 0, -24); g.quadraticCurveTo(6, -24, 6, -15); g.stroke(); return 'stroked'; }, { bevel: 1 }); p.rect(-6, -14, 12, 12, '#3a2620', { bevel: 1 }); p.glow(0, -8, 0.5, '#ffb060', 22); flame(p, 0, -2.6, 4.4, 10.6, 1, AMBERF); for (const u of [-6, 6]) p.limb(u, -14, u, -2, 1, 1, '#6a6470', { bevel: 1 }); p.poly([[-3, -19], [3, -19], [8, -13], [-8, -13]], '#8b8e9e', { bevel: 2, sheen: 0.6 }); p.poly([[-7, -3], [7, -3], [8.6, 1], [-8.6, 1]], '#8b8e9e', { bevel: 2, sheen: 0.6 }); });
  }));

  /* there is a gap after it. There always is */
  def('nextplot', 156, 122, 1.04, at(4, 13, p => {
    you(p, 96, 70, 1.02, STONE, 3); you(p, 42, 62, 0.72, '#787c92', 2); you(p, 10, 57, 0.5, '#585b6e', 1);
    p.blob([[-1, 78], [6, 62], [30, 60], [70, 64], [118, 62], [144, 68], [149, 84], [147, 102], [120, 107], [60, 107], [10, 106], [-1, 96]], EARTH, { bevel: 5, tex: dirt }); mound(p, 48, 70, 80, 9, 5); mound(p, 118, 74, 54, 11, 8);
    // six feet, by eye
    p.poly([[24, 72], [122, 68], [140, 94], [20, 100]], dk(EARTH, 0.35), { bevel: 3, tex: dirt }); p.poly([[29, 75], [118, 71], [133, 92], [26, 97]], '#0f0c15', FLAT); p.poly([[29, 75], [118, 71], [121, 76], [29, 81]], '#33303d', { bevel: 1, tex: dirt });
    p.glow(78, 87, 0.5, TEAL, 34); p.poly([[38, 82], [104, 79], [122, 86], [112, 93], [38, 96], [31, 89]], LIDD, { bevel: 2, tex: woodH }); p.poly([[40, 83], [103, 80], [118, 86], [110, 91.4], [40, 94], [34, 88.6]], LID, { bevel: 2, tex: (x, y) => ((y - 82) % 4 === 0 ? -1.1 : woodH(x, y)) });
    // light, from the side where nobody ought to need one
    p.glowPath('#8ff5da', g => { g.lineWidth = 1.5; g.moveTo(33, 90.6); g.lineTo(39, 96); g.lineTo(111, 93); g.lineTo(121, 87); g.stroke(); return 'stroked'; }); p.glowPath(TEAL, g => { g.lineWidth = 1; g.moveTo(37, 87); g.lineTo(114, 83.8); g.stroke(); return 'stroked'; }); p.poly([[64, 84.6], [90, 83.4], [91, 86.8], [64, 88]], '#c8ccd8', { bevel: 1, sheen: 1 }); p.poly([[79, 81.4], [82.6, 81.2], [85, 91], [81, 91.2]], '#c8ccd8', { bevel: 1, sheen: 1 });
    mound(p, 20, 103, 36, 9, 4); mound(p, 128, 104, 40, 10, 6); mound(p, 74, 106, 80, 7, 9); bunch(p, 122, 72, 1.1, 0.08); bunch(p, 66, 72, 0.95, -0.06); bunch(p, 25, 63, 0.62);
    spade(p, 139, 100, 76, 0.1); flame(p, 96, 4, 5, 15, 1.6, TEALF, 13); dots(p, [[52, 103, 1.8, 1.1], [90, 104, 1.8, 1.1], [108, 100, 1.6, 1]], RED, { bevel: 1 });
  }));

  const was = { get: A.get, has: A.has, ids: A.ids }, cache = {};
  A.has = id => !!DEFS[id] || was.has(id); A.ids = () => was.ids().concat(Object.keys(DEFS));
  A.get = (id, frame, flameColor) => { const d = DEFS[id]; return d ? cache[id] || (cache[id] = Object.assign(K.draw(d.w, d.h, d.draw), { scale: d.scale, lift: 0, frames: 1 })) : was.get(id, frame, flameColor); };
})(typeof window !== 'undefined' ? window : globalThis);
