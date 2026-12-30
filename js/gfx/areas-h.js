/* Walls, furniture and meetings of 29 The Left Luggage Office (js/data/areas-h.js).
   Three parts, each wrapping what was there before and passing on every id that is not its own, as in areas-a.js.
   Who lives there is in areas-h-sprites.js, which loads first and leaves its letters, cases and umbrellas on MD.SpriteKit.lug. */
(function (root) {
  'use strict';
  const MD = root.MD, T0 = MD.Textures, kit = T0 && T0.kit, U = MD.SpriteKit && MD.SpriteKit.lug; if (!T0) return;
  const oldGet = T0.get, oldLook = T0.look, was = oldLook.count || 0, valid = c => /^#[0-9a-f]{6}$/i.test(c || ''), cache = {}; let PAINT = null;
  T0.get = i => { i |= 0; const P = PAINT && PAINT[i]; return P ? cache[i] || (cache[i] = kit.build(i, P, P.p)) : oldGet(i); };
  T0.look = i => { i |= 0; const d = i === 29 && MD.DATA.biomes[i], b = oldLook(d ? 5 : i); return d ? { fog: valid(d.fog) ? d.fog : b.fog, torch: valid(d.torch) ? d.torch : b.torch, ambient: typeof d.ambient === 'number' ? d.ambient : b.ambient } : b; };
  T0.look.count = Math.max(30, was); if (!kit || !U) return;
  const { noise, fbm, hash, clamp, daub, poly, within, ell, box, seg, uni, sub, inter, wrapX, wrapXY, arch, brickwall } = kit, N = 64, PI = Math.PI, BONE = '#e6dabb', BRASS = '#d8a83c';
  const write = (t, s, x, y, c, l, e) => { const m = t.mat(c); for (const ch of s) { const w = U.wide(ch); U.ABC[ch].forEach((r, j) => { for (let b = 0; b < w; b++) if (r >> (w - 1 - b) & 1) { const i = (y + j) * N + ((x + b) & 63); t.M[i] = m; t.L[i] = l; t.E[i] = e || 0; } }); x += w + 1; } };

  PAINT = {
    29: {
      p: { wall: '#b07c2c', floor: '#8a6032', ceil: '#2f6a4e', trim: '#2f7a56', ox: '#8c2c34', must: '#c48e30', tan: '#a05e34', green: '#2f8258', deep: '#22100f' },
      hide(k) { return (x, y) => noise(x, y, 16, k, 16) * 0.12 + (hash(x, y, k) > 0.93 ? -0.16 : 0); },
      /* a case: middle x, foot y, half its width, height */
      trunk(t, p, x, y, w, h, c, o) {
        o = o || {}; const cy = y - h / 2, k = Math.round(x * 7 + y), hi = o.hi || 0.5; if (o.grip) { const b = box(x, y - h - 0.4, 3.2, 2.4, 1); t.stamp(wrapX(within((X, Y) => Math.abs(b(X, Y)) - 0.8, x - 4, y - h - 3.6, x + 4, y - h + 2.8)), { c: '#5a3020', h: 0.4, up: 0.15, bev: 0.8 }); }
        t.stamp(wrapX(box(x, cy, w, h / 2, 1.6)), { c, h: hi, up: 0.22, bev: 2, tex: this.hide(k), s: 0.25, l: o.l || 0 }); daub(t, wrapX(box(x, y - h * 0.68, w - 0.4, 0.5)), c, -0.34, { h: hi + 0.08 });
        if (o.strap) for (const s of [-1, 1]) t.stamp(wrapX(box(x + s * w * 0.55, cy, 1.4, h / 2)), { c: o.strap, h: hi + 0.18, up: 0.1, bev: 1, noShadow: true, tex: (X, Y) => ((Y | 0) % 3 ? 0 : -0.12) }); for (const s of [-1, 1]) t.stamp(wrapX(box(x + s * w * 0.55, y - h * 0.68, 1.2, 1.5)), { c: BRASS, h: hi + 0.3, up: 0.1, bev: 0.8, s: 1, l: 0.1, noShadow: true });
        const cs = []; for (const s of [-1, 1]) for (const v of [0, 1]) cs.push(inter((X, Y) => Math.abs(X - x - s * w) + Math.abs(Y - (y - v * h)) - 3.6, box(x, cy, w, h / 2))); if (h > 9) t.stamp(wrapX(uni(...cs)), { c: BRASS, h: hi + 0.2, up: 0.08, bev: 1, s: 1, noShadow: true });
        if (o.label) { daub(t, wrapX(box(x + o.label, y - h * 0.32, 3.2, 1.9)), '#e8d8b0', 0, { h: hi + 0.24 }); daub(t, wrapX(box(x + o.label - 0.4, y - h * 0.32, 1.9, 0.5)), '#7a2a34', -0.1, { h: hi + 0.24 }); }
      },
      hat(t, p, x, y, w, h, c, c2, hi) { const m = t.mat(c2); hi = hi || 0.5; t.stamp(wrapX(box(x, y - h / 2, w, h / 2, 1)), { c, h: hi, up: 0.4, bev: w * 0.8, tex: this.hide(4) }); t.each((X, Y, i) => { if (Math.abs(((X + 0.5 - x + 96) % 64) - 32) < w - 0.6 && Y + 0.5 > y - h && Y + 0.5 < y && ((X - Math.round(x) + 64) % 5) < 2) t.M[i] = m; }); t.stamp(wrapX(box(x, y - h + 1, w + 1.2, 2, 1)), { c: c2, h: hi + 0.1, up: 0.25, bev: 1.6 }); },
      /* green iron: a shelf */
      shelf(t, p, y) { t.stamp((x, Y) => Math.abs(Y - y) - 1.8, { c: p.green, h: 0.85, up: 0.18, bev: 1.4, s: 0.6, l: 0.03 }); daub(t, (x, Y) => Math.abs(Y - y - 1.2) - 0.5, p.green, -0.3, { h: 0.85 }); },
      tiles(t, p) {                                        // glazed, two colours, for wiping down after excursions
        brickwall(t, 8, 4, p.wall, '#4a2a18', { alt: '#c08c38', vary: 0.14, wob: 0, rough: 0.03, s: 0.7, gap: 0.7, bev: 1.4 }); const ox = t.mat(p.ox), ox2 = t.mat('#9c3a3a'), mo = t.mat('#3a141a'), w = t.mat(p.wall), a = t.mat('#c08c38'); t.each((x, y, i) => { if (y > 39) t.M[i] = t.M[i] === w ? ox : t.M[i] === a ? ox2 : mo; if (fbm(x, y, 4, 91, 3) > 0.34) t.L[i] -= 0.1; });
        t.stamp((x, y) => Math.abs(y - 40) - 2.2, { c: p.green, h: 0.8, up: 0.14, bev: 1.6, s: 0.8, tex: x => ((x | 0) % 8 === 0 ? -0.2 : 0) });
      },
      wall0(t, p, gap) {                                   // nobody has been told that they may go
        const d = t.mat(p.deep); t.each((x, y, i) => { t.M[i] = d; t.H[i] = 0.05; t.L[i] = -0.2 + noise(x, y, 8, 3, 32) * 0.08; });
        this.trunk(t, p, 16.5, 18.6, 11.6, 14, p.ox, { strap: '#d8a24a', label: 0 }); this.hat(t, p, 36.6, 18.6, 6.6, 10, '#d8b468', '#2f8258'); this.trunk(t, p, 53, 18.6, 7.4, 12, p.must, { grip: 1, label: 1 });
        this.trunk(t, p, 11, 40.6, 7, 16, p.must, { strap: '#6a2a22' }); if (!gap) this.trunk(t, p, 32.4, 40.6, 12.6, 11, p.tan, { grip: 1, strap: '#5a2a1c', label: 0 }); else { t.stamp(uni(ell(31, 40, 6.6, 1.5), inter(ell(31, 39.4, 4.4, 6), (x, y) => y - 39.4)), { c: '#4e4058', h: 0.5, up: 0.3, bev: 2.4, s: 0.2 }); daub(t, box(31, 38.2, 4.2, 0.7), '#8c2c34', 0); } this.trunk(t, p, 53.4, 40.6, 7.2, 9, p.ox, {}); this.trunk(t, p, 53, 31.8, 6, 5.6, '#3a7a5a', {});
        this.trunk(t, p, 20.6, 62, 15.6, 15, '#b47a2c', { strap: '#7a2a28', label: 0.5 }); this.trunk(t, p, 49.6, 62, 10.8, 11, p.ox, { grip: 1, label: -1 });
        this.shelf(t, p, 20.4); this.shelf(t, p, 42.4); this.shelf(t, p, 63); t.stamp(wrapX((x, y) => Math.abs(x) - 2.6), { c: p.green, h: 0.95, up: 0.2, bev: 1.8, s: 0.6 }); for (const y of [20.4, 42.4, 63]) t.stamp(wrapX(ell(0, y, 1.5, 1.5)), { c: BRASS, h: 1.05, up: 0.15, bev: 1.2, s: 1, l: 0.1 });
        // a ticket on every shelf, and none of them for you
        for (const [x, y] of [[16, 20], [44, 42], [30, 63]]) { daub(t, box(x, y, 4.6, 1.5), BRASS, 0.06, { h: 1.05, s: 1 }); daub(t, box(x, y, 3.4, 0.7), '#f0e4c4', 0, { h: 1.05 }); }
      },
      wall1(t, p) {                                        // closed for lunch
        this.tiles(t, p); t.stamp(box(32, 9.4, 28, 7, 2), { c: BRASS, h: 0.8, up: 0.15, bev: 1.4, s: 1 }); t.stamp(box(32, 9.4, 26.4, 5.4, 1.4), { c: '#28704a', h: 0.95, up: 0.06, bev: 1, s: 0.9 }); write(t, 'LEFT LUGGAGE', 10, 7, '#f4ecd4', 0.08);
        t.stamp(box(32, 35.4, 22.6, 16.4, 1), { c: '#6a3a24', h: 0.85, up: 0.16, bev: 2, tex: (x, y) => noise(x, y, 14, 4, 14) * 0.18 }); daub(t, box(32, 35.4, 19.4, 13.4), '#1c0b10', -0.3, { h: 0.05, e: (x, y) => (y > 34 ? 0.12 : 0) });
        // somebody is in
        const IN = f => inter(f, box(32, 35.4, 19.4, 13.4)); daub(t, IN(ell(32, 42, 8, 7)), '#5a6a50', -0.2, { h: 0.1 }); for (const x of [28.5, 36.5]) { daub(t, ell(x, 40.5, 2.8, 2.3), '#9af8b0', 0.2, { e: 0.95 }); daub(t, box(x, 40.5, 0.6, 1.4), '#12200f', -0.4, { e: 0 }); }
        t.stamp(box(32, 28.6, 19.4, 6.8), { c: p.green, h: 0.5, up: 0.08, bev: 1, s: 0.5, tex: (x, y) => ((y | 0) % 3 === 0 ? -0.34 : (y | 0) % 3 === 1 ? 0.08 : 0) }); t.stamp(box(32, 35.4, 19.4, 1.2), { c: BRASS, h: 0.65, up: 0.12, bev: 1, s: 1 });
        for (const x of [19, 21.6, 24.2, 26.8]) t.stamp(uni(seg(x, 47, x, 50.6, 1.1)), { c: '#a8b890', h: 1, up: 0.15, bev: 1 }); daub(t, box(32, 47.4, 19.4, 1.4), '#1c0b10', -0.3, { h: 0.05 });
        t.stamp(box(32, 51.4, 26, 2.6, 0.6), { c: '#c08a3a', h: 1, up: 0.2, bev: 1.6, tex: (x, y) => noise(x, y, 6, 3, 32) * 0.2, s: 0.3 }); for (const x of [19, 21.6, 24.2, 26.8]) t.stamp(seg(x, 48.4, x, 50.6, 1.15), { c: '#a8b890', h: 1.1, up: 0.12, bev: 1, noShadow: true });
        t.stamp(inter(ell(42, 48.6, 4.6, 4.8), (x, y) => y - 48.6), { c: '#e8bc4c', h: 1.1, up: 0.25, bev: 2.4, s: 1, l: 0.06 }); t.stamp(ell(42, 43.6, 1.1, 1), { c: '#f0d890', h: 1.15, up: 0.1, bev: 1, s: 1 }); daub(t, box(34, 57.6, 12, 2.4), '#e8dcc0', 0, { h: 0.85 }); daub(t, uni(box(33, 56.8, 9, 0.5), box(31, 58.6, 7, 0.5)), '#8a2a34', -0.1, { h: 0.85 });
      },
      wall2(t, p) {                                        // the lamp is left on for them
        this.tiles(t, p); const a = arch(32, 60, 25.6, 55); t.stamp((x, y) => Math.max(a(x, y) - 3.4, -a(x, y)), { c: '#8a4a28', h: 0.85, up: 0.22, bev: 1.8, tex: (x, y) => (y > 30 ? noise(x, y, 14, 4, 5) * 0.2 : ((Math.atan2(y - 30, x - 32) * 6 + 40) % 2 < 0.24 ? -0.3 : 0)) });
        daub(t, a, '#4a1c1c', -0.12, { h: 0.05, e: (x, y) => clamp(0.34 - Math.hypot(x - 32, (y - 19) * 0.9) / 80, 0, 0.3), tex: (x, y) => -Math.hypot(x - 32, y - 18) / 110 + ((x | 0) % 7 === 0 ? -0.14 : 0) });
        const S = y => { t.stamp(inter(box(32, y, 26, 1.7), a), { c: p.green, h: 0.6, up: 0.16, bev: 1.2, s: 0.6 }); };
        // a cage. It is not for birds
        const cage = uni(ell(17.5, 25.4, 6.7, 6.6), box(17.5, 29.4, 6.7, 4.6)), CI = f => inter(f, cage); daub(t, CI(() => -1), '#1c0b10', -0.2, { h: 0.1 }); daub(t, CI(ell(17, 30.6, 3.6, 4.4)), '#e0d6b8', -0.04, { h: 0.2 }); for (const x of [15.6, 18.6]) daub(t, ell(x, 28.6, 0.9, 0.9), '#ffb040', 0.2, { e: 1 }); daub(t, poly([[16.2, 30], [18, 30], [17.1, 33]]), '#d88a30', 0); for (const u of [-6, -3, 0, 3, 6]) t.stamp((x, y) => Math.max(Math.abs(x - 17.5 - u * Math.sqrt(clamp((y - 18.6) / 5, 0.05, 1))) - 0.5, cage(x, y) - 0.6), { c: '#e0b850', h: 0.4, up: 0.05, bev: 0.6, s: 1, noShadow: true, soft: true, l: 0.06 }); t.stamp(uni(box(17.5, 34.2, 7.5, 1), ell(17.5, 18, 1.4, 1.4)), { c: '#e0b850', h: 0.45, up: 0.14, bev: 1, s: 1 });
        this.hat(t, p, 44.6, 35, 7.6, 9, '#c8424a', '#f0dcb0', 0.3); this.trunk(t, p, 45, 25.8, 5.4, 5, p.must, { hi: 0.3 }); S(36);
        // he kept his hat on
        t.skull(19, 48.6, 1.15, BONE, 0.02); t.stamp(uni(ell(19, 42.4, 7.6, 1.5), inter(ell(19, 42, 5.2, 6), (x, y) => y - 42.4)), { c: '#5a4660', h: 0.8, up: 0.25, bev: 2, s: 0.3, l: 0.08 }); daub(t, box(19, 41, 5, 0.8), p.ox, 0, { h: 0.95 }); for (const x of [16.7, 21.3]) daub(t, ell(x, 49.8, 0.9, 0.9), '#9af8b0', 0.2, { e: 0.9 });
        this.trunk(t, p, 42.6, 57.6, 11, 11, p.ox, { strap: '#d8a24a', label: 0, hi: 0.35 }); t.stamp(seg(33, 56, 29.8, 41, 1.7, 0.8), { c: '#4a7ab0', h: 0.55, up: 0.15, bev: 1.4 }); t.stamp((x, y) => Math.max(Math.abs(Math.hypot(x - 31.6, y - 40.4) - 2) - 0.7, y - 41), { c: '#c8844a', h: 0.6, up: 0.1, bev: 0.8 }); S(59);
        // the lamp
        t.stamp(box(32, 7.6, 0.8, 3.4), { c: BRASS, h: 0.7, up: 0.1, bev: 0.8, s: 1 }); t.stamp(poly([[29.6, 10.4], [34.4, 10.4], [41, 16.4], [23, 16.4]]), { c: '#38a068', h: 0.8, up: 0.25, bev: 2.4, s: 0.9, l: 0.08, e: 0.25 }); daub(t, inter(ell(32, 16.6, 6.6, 2.8), (x, y) => 16.4 - y), '#fff0a8', 0.3, { e: 1 });
      },
      floor0(t, p) {                                       // eight sides and a small green one in between. The pattern goes on for longer than the building
        const s = t.seed, A = t.mat(p.floor), B = t.mat('#6e2a2c'), C = t.mat('#2c6a4a'), G = t.mat('#2a1614'); t.each((x, y, i) => {
          const u = ((x + 8) % 16) - 7.5, v = ((y + 8) % 16) - 7.5, cx = (x + 8) >> 4 & 3, cy = (y + 8) >> 4 & 3, q = Math.abs(u) + Math.abs(v), d = Math.min(7.6 - Math.abs(u), 7.6 - Math.abs(v), (11 - q) * 0.72), g = fbm(x, y, 4, s + 3, 4), h = hash(cx, cy, s);
          const k = q > 11.8 ? 1 : 0; t.M[i] = k ? C : d < 0.7 ? G : (cx + cy) & 1 ? B : A; t.H[i] = k ? 0.5 : d < 0.7 ? 0.25 : 0.46 + Math.min(1, d / 2) * 0.1 + (h - 0.5) * 0.06; t.L[i] = (d < 0.7 && !k ? -0.12 : (h - 0.5) * 0.16) + g * 0.2 - 0.03; t.S[i] = k ? 0.6 : d < 0.7 ? 0 : 0.35; if (g > 0.36) { t.L[i] -= 0.1; t.S[i] = 0; }
        });
        for (const [x, y, c] of [[11, 44, '#d8c89c'], [52, 19, '#d89a9c']]) { t.stamp(wrapXY(box(x, y, 2.6, 1.5)), { c, h: 0.6, up: 0.04, bev: 1, l: -0.04 }); daub(t, box(x, y, 1.4, 0.4), '#6a2a34', -0.1); }
      },
      floor1(t, p) {                                       // where it was found
        this.floor0(t, p); const f = uni((x, y) => Math.abs(box(32, 35, 17, 11.6, 3)(x, y)) - 0.8, (x, y) => Math.max(Math.abs(box(32, 23, 5.4, 4.4, 2)(x, y)) - 0.8, y - 23.6)); daub(t, (x, y) => f(x, y) + (hash(x | 0, y | 0, 7) > 0.8 ? 1.4 : 0), '#f0e8d4', 0.1, { h: 0.6 }); daub(t, uni(seg(20, 28, 25, 24.6, 0.4), seg(46, 30, 40, 26, 0.4)), '#f0e8d4', 0);
        t.stamp(poly([[45, 46], [57, 46], [60, 55], [42, 55]]), { c: '#e0b040', h: 0.7, up: 0.2, bev: 2 }); write(t, '7', 50, 48, '#3a1a1c', -0.3); t.stamp(uni(ell(26, 37, 5, 2.6), ell(32, 39, 4, 2)), { c: '#7a1c2c', h: 0.5, up: 0.02, bev: 1, s: 0.8, l: -0.1, noShadow: true });
      },
      ceil(t, p) {                                         // the roof of a great station, as seen by what is under it
        const s = t.seed, a = ['#20302c', '#3a3c2c', '#6a5a30', '#94783a'].map(c => t.mat(c)), sky = t.mat('#141024'), star = t.mat('#fff0d0'); t.each((x, y, i) => { const px = x >> 4, py = y >> 5, h = hash(px, py, s + 2), n = clamp(fbm(x, y, 3, s, 4) * 0.9 + 0.36 + (h - 0.5) * 0.24, 0, 0.99), gone = px === 2 && py === 1; t.M[i] = gone ? sky : a[Math.floor(n * 4)]; t.H[i] = gone ? 0 : 0.12; t.L[i] = gone ? -0.1 : noise(x, y, 16, s + 4, 4) * 0.12; t.E[i] = gone ? 0.1 : 0.1 + n * 0.2; t.S[i] = gone ? 0 : 0.5; if (gone && hash(x, y, 5) > 0.965) { t.M[i] = star; t.L[i] = 0.2; t.E[i] = 0.9; } });
        daub(t, poly([[33, 34], [39, 34], [35, 41]]), '#8a7a4a', 0, { e: 0.2 }); daub(t, poly([[46, 62], [40, 62], [46, 52]]), '#8a7a4a', 0, { e: 0.2 });
        for (const k of [16, 32, 48, 0]) t.stamp(wrapXY((x, y) => Math.abs(x - k) - 1.1), { c: '#2f6a4e', h: 0.5, up: 0.16, bev: 1, s: 0.4 }); for (const k of [0, 32]) { t.stamp(wrapXY((x, y) => Math.abs(y - k) - 3.6), { c: '#387a5a', h: 0.8, up: 0.2, bev: 2, s: 0.5, l: 0.03 }); daub(t, wrapXY((x, y) => Math.abs(y - k) - 0.6), '#2f6a4e', -0.24, { h: 0.8 }); } for (const k of [0, 32]) for (let x = 4; x < 64; x += 8) t.stamp(wrapXY(ell(x, k + (x & 8 ? 2.2 : -2.2), 1.1, 1.1)), { c: BRASS, h: 1, up: 0.15, bev: 1, s: 1 });
      },
      wall3(t, p) { this.wall0(t, p, 1); },                // somebody came back for one. It has upset the others
      floor2(t, p) {                                       // one lifted, to look for the ticket
        this.floor0(t, p); t.stamp(uni(box(32, 32, 6.6, 3.4), box(32, 32, 3.4, 6.6), box(32, 32, 5.2, 5.2)), { c: '#4a3226', h: 0.24, up: 0, soft: true, l: -0.1, tex: (x, y) => ((x + (y >> 1)) % 4 < 1 ? 0.16 : 0) + noise(x, y, 20, 4) * 0.12 }); t.stamp(kit.turned(44, 27, 0.5, uni(box(0, 0, 6, 3), box(0, 0, 3, 6), box(0, 0, 4.8, 4.8))), { c: '#7c3234', h: 0.8, up: 0.12, bev: 1.6, s: 0.4 });
      },
      band(t, p) {                                         // station ironwork: a brass strip where the trolleys hit it, a lattice girder where they do not
        const { courses, joints, lay, wash, steps, metal } = kit.mason, g = '#2f6e50', d = '#1c100f'; courses(t, 0, [[3, '#387a5a', 'round', 0, 0.6], [1, d, 'gap'], [4, g, 'flat', 0, 0.5], [5, '#9c7430', 'flat', 0, 0.9], [3, '#24523e', 'flat', 0, 0.5]], metal(t)); joints(t, 0, 16, [48]); for (let x = 4; x < 64; x += 8) lay(t, 0, ell(x, 10.4, 0.9, 1), { c: '#d0a850', h: 0.8, up: 0.15, bev: 0.9, s: 1 }); wash(t, 0, uni(seg(12, 9.6, 27, 11.4, 0.4), seg(30, 11.6, 41, 9.4, 0.4)), '#5c421e', -0.1); wash(t, 0, uni(seg(16, 14, 24, 13.6, 0.5), seg(52, 6, 58, 5.4, 0.4)), '#8aa08c', -0.04);
        courses(t, 16, [[3, '#387a5a', 'round', 0, 0.6], [10, d, 'gap', 0.04], [3, '#2c664a', 'round', 0, 0.6]], metal(t)); for (let x = 0; x < 64; x += 16) { for (const k of [-1, 1]) lay(t, 1, seg(x - k * 7, 19, x + k * 7, 29, 0.9), { c: k > 0 ? g : '#387a5a', h: 0.5 + k * 0.08, up: 0.15, bev: 0.9, s: 0.5 }); lay(t, 1, ell(x, 24, 2, 3.2), { c: '#387a5a', h: 0.8, up: 0.2, bev: 1.4, s: 0.6 }); wash(t, 1, ell(x, 24, 0.8, 1.4), '#c4943a', 0.06, { s: 1 }); lay(t, 1, box(x + 8, 24, 1.2, 6), { c: '#387a5a', h: 0.7, up: 0.15, bev: 1, s: 0.6 }); }
        steps(t, '#6a4a34', '#8e6c44', kit.mason.wood(t), [0, 32]);
      },
      column(t, p) {                                       // cast for a much larger station. Someone has left a ticket on every one
        kit.mason.shaft(t, (x, y, u) => { const b = (y + 20) & 31, r = [-0.3, 0.02, 0.2, 0.2, 0.04, 0.04, -0.12, -0.26][u]; if (b < 5) return ['#a07832', r * 0.5 + [0.18, 0.04, -0.24, 0.1, -0.14][b], 0.88, 1]; if (b === 5) return ['#12201a', -0.3, 0.3]; if (b > 26) return ['#357556', r + (b === 27 ? 0.14 : 0), 0.8, 0.6]; return ['#2b6549', r + noise(x, y, 9, 4) * 0.05 + ((b === 9 || b === 23) && u === 3 ? 0.24 : 0), 0.62, 0.5]; });
        for (const [x, y] of [[4, 29], [60, 31], [28, 28], [36, 30]]) { t.stamp(box(x, y, 1.9, 3.2), { c: '#c4b088', h: 0.8, up: 0.06, bev: 0.8 }); daub(t, uni(box(x, y - 1, 1, 0.4), box(x, y + 1, 1, 0.4)), '#7a2a34', -0.1); }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ===================================================================================== furniture */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props, Q = K && K.brush, U = K && K.lug; if (!K || !Old || !Q || !U) return;
  const { FLAT, CLIP, opt, strokes, dots, rects, polys, skull, ring, joint, mottle } = Q, { say, word, tag, bag, roundbox, brolly, glove, dk, BRASS, OX, MUST, ENAMEL, CREAM, PAPER, STEEL, INKR } = U, PI = Math.PI;
  const n1 = K.noise(23), n2 = K.noise(71), woodV = (x, y) => n2(x, y >> 3) * 0.7, woodH = (x, y) => n2(x >> 3, y) * 0.7, rough = (x, y) => n1(x, y) * 0.5, leather = mottle(61, 2, 0.45), DARK = '#1d1018', TAN = '#b06c3c', WOOD = '#a8683a', WOODD = '#6e3e28', CORAL = '#c8424a', BONE = '#e8dcc0';
  const eyes = (p, x, y, d, c, r) => { for (const s of [-1, 1]) p.glow(x + s * d, y, r || 1.6, c || '#ffd27a', 6); };
  const wheel = (p, x, y, r) => { ring(p, x, y, r, r, 3, '#5a3020', { bevel: 2 }); strokes(p, [[[x - r, y], [x + r, y]], [[x, y - r], [x, y + r]], [[x - r * 0.7, y - r * 0.7], [x + r * 0.7, y + r * 0.7]], [[x - r * 0.7, y + r * 0.7], [x + r * 0.7, y - r * 0.7]]], 1.5, '#5a3020', { clip: false, bevel: 1 }); p.ellipse(x, y, 2.8, 2.8, BRASS, { bevel: 2, sheen: 1 }); };
  /* a brass bell on its foot */
  const bell = (p, x, y, s) => p.with({ x, y, sx: s, sy: s }, () => { p.ellipse(0, 0, 12, 3.4, '#5a2a24', { bevel: 2 }); p.part(BRASS, g => { g.moveTo(-10, -1); g.bezierCurveTo(-10, -15, 10, -15, 10, -1); g.quadraticCurveTo(0, 3, -10, -1); }, { bevel: 5, sheen: 1 }); p.limb(0, -11, 0, -14, 1.5, 1.5, STEEL, { bevel: 1 }); p.ellipse(0, -15, 3, 2, STEEL, { bevel: 1, sheen: 1 }); });
  const web = (p, x, y, s) => strokes(p, [[[x, y], [x + 16 * s, y + 3]], [[x, y], [x + 11 * s, y + 11]], [[x, y], [x + 3 * s, y + 16]], [[x + 8 * s, y + 1.6], [x + 6.4 * s, y + 6.4], [x + 1.6 * s, y + 8.4]], [[x + 13 * s, y + 2.4], [x + 9.6 * s, y + 9.6], [x + 2.4 * s, y + 13]]], 0.9, '#d8d0cc', { clip: false });
  const cage = (p, x, y, s, f) => p.with({ x, y, sx: s, sy: s }, () => {
    p.part('#2a1420', g => { g.moveTo(-15, 0); g.lineTo(-15, -22); g.bezierCurveTo(-15, -42, 15, -42, 15, -22); g.lineTo(15, 0); }, { bevel: 1 }); p.limb(-13, -11, 13, -11, 1.2, 1.2, TAN, { bevel: 1 });
    // still on the perch. A matter of balance
    p.blob([[-6, -13], [-7, -20], [-2, -25], [5, -22], [7, -14], [2, -10]], BONE, { bevel: 3 }); strokes(p, [[[-3, -20], [4, -19]], [[-4, -17], [5, -16]], [[-3, -14], [4, -13]]], 1, '#6a5058'); p.ellipse(-3, -28, 6, 5.6, BONE, { bevel: 3 }); p.poly([[-8, -28], [-14, -25], [-8, -24.6]], '#f0a840', { bevel: 1 }); p.ellipse(-4.6, -28.6, 2.2, 2.2, DARK, FLAT); p.glow(-4.6, -28.6, 1.1, '#ffb040', 5); if (f) dots(p, [[3, -8, 1]], BONE);
    p.part(BRASS, g => { g.lineWidth = 1.5; for (const u of [-15, -9.6, -4, 4, 9.6, 15]) { g.moveTo(0, -37); g.bezierCurveTo(u * 0.8, -36, u, -30, u, -20); g.lineTo(u, 0); } g.moveTo(-15, -20); g.lineTo(15, -20); g.stroke(); return 'stroked'; }, { bevel: 1, sheen: 1 }); p.rect(-17, -3, 34, 5, BRASS, { bevel: 2, sheen: 1 }); ring(p, 0, -41, 3.4, 3.4, 1.8, BRASS, { bevel: 1, sheen: 1 });
  });
  const DEFS = {}, def = (id, o, ...draws) => { DEFS[id] = draws.map(d => (typeof d === 'function' ? Object.assign({}, o, { draw: d }) : Object.assign({}, o, d))); };

  def('trunkpile', { w: 128, h: 112, scale: 0.96 }, p => {
    // platform four, any minute now
    p.limb(116, 88, 121, 32, 2.6, 2.4, ENAMEL, { bevel: 2, sheen: 0.7 }); p.limb(110, 88, 114, 32, 2.6, 2.4, ENAMEL, { bevel: 2, sheen: 0.7, dark: 0.2 }); p.limb(110, 32, 124, 32, 3, 3, WOOD, { bevel: 2 });
    p.rect(6, 86, 114, 8, ENAMEL, { bevel: 3, sheen: 0.5, tex: rough }); for (const x of [24, 98]) wheel(p, x, 100, 10); for (let x = 16; x < 116; x += 12) dots(p, [[x, 90, 1.1]], BRASS, CLIP);
    bag(p, 41, 86, 66, 30, OX, { straps: '#e0b050', label: 1, handle: 0 }); bag(p, 93, 86, 34, 25, MUST, { stripe: OX }); bag(p, 33, 56, 46, 20, TAN, { label: 1, straps: '#5a2a1c', rot: 0.02 }); p.with({ x: 74, y: 56 }, () => roundbox(p, 0, 0, 30, 16, '#2f8f5c', '#f0dcac', '#3aa86c')); bag(p, 93, 57, 24, 15, '#d8b880', { rot: 0.1 }); bag(p, 33, 32, 32, 14, '#c8424a', { straps: '#5a1a28', rot: -0.07 }); p.with({ x: 74, y: 38 }, () => { p.ellipse(0, 0, 15, 3.4, '#33262e', { bevel: 1 }); p.part('#33262e', g => { g.moveTo(-9, 0); g.bezierCurveTo(-10, -17, 10, -17, 9, 0); }, { bevel: 4, sheen: 0.4 }); p.rect(-9, -5, 18, 3.4, OX, { bevel: 1, clip: true }); });
    tag(p, 60, 72, 1.3); tag(p, 104, 76, 1.75); p.with({ x: 53, y: 62, rot: 1.15 }, () => brolly(p, 0, 34, 0, 44, '#3a68a8', 0));
  }, { w: 92, h: 138, scale: 1.18, n: 2, draw(p, f) {
    // she packed for every weather and one funeral
    p.with({ x: 44, y: 134 }, () => roundbox(p, 0, 0, 74, 28, OX, '#e8c070', '#b03a42')); p.with({ x: 47, y: 105 }, () => roundbox(p, 0, 0, 60, 24, '#2f8f5c', '#f0dcac', '#3aa86c')); p.with({ x: 42, y: 79, rot: -0.03 }, () => roundbox(p, 0, 0, 48, 19, '#e0a83c', '#8a2c34', '#f0c050'));
    cage(p, 45, 56, 1.12, f); strokes(p, [[[8, 118], [44, 128], [80, 118]]], 3, BRASS, { clip: true, bevel: 1 }); tag(p, 76, 96, 1.2); p.poly([[36, 117], [54, 117], [54, 126], [36, 126]], PAPER, { bevel: 1 }); strokes(p, [[[39, 120], [51, 120]], [[39, 123], [47, 123]]], 1, OX);
    for (const [x, y, r] of [[18, 58, -0.5], [76, 61, 0.6]]) p.with({ x, y, rot: r }, () => glove(p, 0, 0, r > 0 ? 2.6 : -2.4, 0.85, '#f0ece4', { sp: 0.16 }));
  } });
  def('casefile', { w: 116, h: 126, scale: 1.1, n: 2 }, (p, f) => {
    // aisle nine, bay forty, shelf four: a pair of eyes
    p.rect(10, 8, 96, 112, '#2c1214', { bevel: 1 }); const S = [[36, [[27, 26, 20, OX, 1], [54, 22, 14, MUST, 0], [82, 26, 18, TAN, 1]]], [64, [[25, 22, 16, MUST, 1], [87, 28, 19, OX, 1]]], [92, [[32, 36, 18, TAN, 1], [68, 24, 21, '#2f8f5c', 0], [93, 18, 14, MUST, 0]]], [118, [[29, 30, 17, OX, 1], [66, 34, 14, '#c89040', 1], [93, 21, 15, CORAL, 0]]]];
    for (const [y, l] of S) { for (const [x, w, h, c, s] of l) bag(p, x, y, w, h, c, { straps: s ? dk(c, 0.5) : null, label: w > 25 ? 1 : 0, handle: h < 17 ? 1 : 0 }); }
    p.with({ x: 54, y: 22 }, () => roundbox(p, 0, 0, 18, 10, '#f0dcac', OX, '#c8424a')); p.ellipse(55, 57, 11, 8, '#4a3a44', { bevel: 4 }); eyes(p, 55, f ? 55.6 : 55, 4, '#ffd060', f ? 1.3 : 2); if (!f) dots(p, [[51.6, 55, 0.8], [59.6, 55, 0.8]], DARK); for (const u of [-9, -6, 6, 9]) p.limb(55 + u, 60, 55 + u, 65, 1.6, 1.4, '#a8b890', { bevel: 1 });
    for (const y of [36, 64, 92, 118]) { p.rect(6, y, 104, 5, ENAMEL, { bevel: 2, sheen: 0.7 }); for (const x of [30, 58, 86]) { p.rect(x - 7, y, 14, 5, BRASS, { bevel: 1, sheen: 1 }); p.rect(x - 5, y + 1.4, 10, 2.4, PAPER, FLAT); } } for (const x of [8, 108]) { p.rect(x - 4, 2, 8, 123, ENAMEL, { bevel: 3, sheen: 0.7 }); for (const y of [38, 66, 94]) dots(p, [[x, y, 1.6]], BRASS, { bevel: 1 }); } p.rect(4, 2, 108, 8, ENAMEL, { bevel: 3, sheen: 0.7 }); p.rect(39, 1, 38, 12, CREAM, { bevel: 2, sheen: 0.6 }); say(p, 'BAY 40', 58, 5, OX);
  }, { w: 92, h: 124, scale: 1.08, n: 2, draw(p, f) {
    // sorted by what is left
    p.poly([[4, 12], [46, 2], [88, 12], [88, 18], [4, 18]], '#c88a3c', { bevel: 3, tex: woodH }); p.rect(7, 17, 78, 98, WOOD, { bevel: 4, tex: woodV }); p.poly([[3, 113], [89, 113], [91, 123], [1, 123]], WOODD, { bevel: 3, tex: woodH }); let k = 0;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const x = 12 + i * 23.4, y = 22 + j * 23, cx = x + 10.6, lit = k === 7; k++; p.rect(x, y, 21, 15, '#24101a', { bevel: 1 }); if (lit) p.glow(cx, y + 9, 0.4, '#8af0a8', 15);
      const it = [() => { bag(p, cx, y + 15, 16, 10, OX, { handle: 0 }); }, () => { glove(p, cx, y + 10, 0.2, 0.62, '#5a9ae0', { sp: 0.2 }); }, () => { p.poly([[cx - 8, y + 15], [cx - 7, y + 4], [cx + 1, y + 3], [cx + 2, y + 9], [cx + 9, y + 11], [cx + 9, y + 15]], '#6a3a2c', { bevel: 3, sheen: 0.6 }); }, () => { skull(p, cx, y + 8, 0.62, { eyes: 0 }); }, () => { roundbox(p, cx, y + 15, 14, 8, MUST, OX, '#f0c050'); }, () => { p.poly([[cx - 8, y + 15], [cx - 6, y + 7], [cx + 6, y + 6], [cx + 8, y + 15]], PAPER, { bevel: 2 }); p.rect(cx - 1, y + 6, 2, 9, INKR, { bevel: 0, clip: true }); },
        () => { p.poly([[cx - 8, y + 8], [cx + 8, y + 8], [cx + 6, y + 14], [cx - 6, y + 14]], '#e08a98', { bevel: 2 }); rects(p, [-5, -2, 1, 4].map(u => [cx + u, y + 6, 2.4, 4]), '#fff8ec', { bevel: 1 }); }, () => { eyes(p, cx, y + 8, 4, '#8af0a8', f ? 1.2 : 2); }, () => { p.with({ x: cx, y: y + 9, rot: 1.45 }, () => brolly(p, 0, 8, 0, 15, '#8a5ac0', 0)); }, () => { p.ellipse(cx, y + 9, 6, 6, BRASS, { bevel: 2, sheen: 1 }); p.ellipse(cx, y + 9, 4.4, 4.4, '#fffaf0', { bevel: 1 }); p.line([[cx, y + 5.6], [cx, y + 9], [cx + 2.4, y + 9]], 1, DARK); }, () => { bag(p, cx, y + 15, 15, 9, '#2f8f5c', { handle: 1 }); }, () => { p.with({ x: cx, y: y + 9 }, () => { ring(p, -4, 0, 3.6, 3.6, 1.6, BRASS, { bevel: 1, sheen: 1 }); ring(p, 4, 0, 3.6, 3.6, 1.6, BRASS, { bevel: 1, sheen: 1 }); }); }][k - 1]; it();
      p.rect(cx - 7, y + 16, 14, 5, BRASS, { bevel: 1, sheen: 1 }); p.rect(cx - 5, y + 17, 10, 3, PAPER, FLAT); }
  } });
  /* the shade every booking office had */
  const shade = (p, x, y, w, h, f) => { p.part('#fff2c0', g => g.ellipse(x, y, w * 0.72, h * 0.26, 0, 0, 7), FLAT); p.glow(x, y, 0.5, '#ffd86a', w * 1.5); p.glowPath(f ? '#fff0b0' : '#ffe898', g => g.ellipse(x, y + 0.5, w * 0.7, h * 0.25, 0, 0, 7)); p.part('#2f9a62', g => { g.moveTo(x - w, y); g.bezierCurveTo(x - w * 0.9, y - h * 0.8, x - w * 0.34, y - h, x - w * 0.24, y - h); g.lineTo(x + w * 0.24, y - h); g.bezierCurveTo(x + w * 0.34, y - h, x + w * 0.9, y - h * 0.8, x + w, y); g.quadraticCurveTo(x, y + h * 0.18, x - w, y); }, { bevel: 7, sheen: 1 }); p.glowPath('#8af0b4', g => { g.lineWidth = 1.2; g.moveTo(x - w * 0.9, y - 1.4); g.quadraticCurveTo(x, y + h * 0.12, x + w * 0.9, y - 1.4); g.stroke(); return 'stroked'; }); p.rect(x - w * 0.24 - 1, y - h - 3, w * 0.48 + 2, 4, BRASS, { bevel: 1, sheen: 1 }); };
  def('greenlamp', { w: 100, h: 134, scale: 1.12, n: 2, flame: '#ffd86a' }, (q, f) => { q.with({ x: 8 }, p => {
    // trains are shown in white
    p.ellipse(42, 128, 19, 4.6, '#2a5c44', { bevel: 3, sheen: 0.6 }); p.poly([[34, 126], [38, 112], [46, 112], [50, 126]], '#2f7a56', { bevel: 3, sheen: 0.6 }); p.limb(42, 114, 42, 12, 3, 2.4, '#2f7a56', { bevel: 2, sheen: 0.8 }); for (const y of [108, 88, 48]) p.ellipse(42, y, 5, 2.6, BRASS, { bevel: 2, sheen: 1 }); p.tube([[42, 14], [42, 5], [30, 4], [21, 8], [20, 15]], 2.2, 2, '#2f7a56', { bevel: 2, sheen: 0.8 }); p.tube([[42, 14], [42, 5], [54, 4], [63, 8], [64, 15]], 2.2, 2, '#2f7a56', { bevel: 2, sheen: 0.8 });
    shade(p, 20, 32, 18, 14, f); shade(p, 64, 32, 18, 14, 1 - f); p.ellipse(16 + f * 6, 40 - f * 2, 1.6, 1.2, '#f4e8c8', { bevel: 0 }); p.ellipse(68 - f * 5, 41 + f, 1.4, 1.1, '#f4e8c8', { bevel: 0 });
    p.rect(14, 54, 56, 32, '#5a2a24', { bevel: 3 }); p.rect(17, 57, 50, 26, '#1c1420', { bevel: 1 }); word(p, 'LAST TRAIN', 21, 60, '#f4ecd4'); word(p, 'GONE', 35, 67, '#ffcf5a'); word(p, 'SORRY', 32, 74, '#f4ecd4');
  }); }, { w: 98, h: 100, scale: 0.84, n: 2, flame: '#ffd86a', draw(p, f) {
    // he has just stepped out
    p.poly([[8, 58], [90, 58], [94, 66], [4, 66]], MUST, { bevel: 3, tex: woodH }); p.rect(9, 65, 80, 31, WOOD, { bevel: 4, tex: woodV }); for (const x of [14, 58]) { p.rect(x, 69, 26, 10, WOODD, { bevel: 2, tex: woodH }); p.rect(x, 82, 26, 10, WOODD, { bevel: 2, tex: woodH }); p.rect(x + 8, 72, 10, 4, BRASS, { bevel: 1, sheen: 1 }); p.rect(x + 8, 85, 10, 4, BRASS, { bevel: 1, sheen: 1 }); } p.with({ x: 71, y: 82 }, () => { p.poly([[-9, 3], [8, 0], [10, 9], [-8, 12]], PAPER, { bevel: 1 }); });
    p.ellipse(30, 58, 11, 3, BRASS, { bevel: 2, sheen: 1 }); p.limb(30, 57, 30, 30, 2, 1.8, BRASS, { bevel: 1, sheen: 1 }); p.part('#fff2c0', g => g.rect(11, 29, 38, 5), FLAT); p.glow(30, 33, 0.5, '#ffd86a', 30); p.glowPath('#fff0b0', g => g.rect(13, 30, 34, 4)); p.part('#2f9a62', g => g.roundRect(8, 14, 44, 17, 8), { bevel: 8, sheen: 1 }); p.glowPath('#8af0b4', g => g.rect(11, 29, 38, 1.4)); p.limb(30, 14, 30, 11, 2, 1.6, BRASS, { bevel: 1, sheen: 1 }); p.line([[44, 34], [44, 44 + f]], 1, BRASS); dots(p, [[44, 46 + f, 1.7]], BRASS, { bevel: 1 });
    p.poly([[48, 58], [50, 50], [66, 53], [83, 49], [87, 58], [67, 61]], PAPER, { bevel: 1 }); p.line([[66, 53], [67, 61]], 1.2, '#a89078'); strokes(p, [[[53, 53.4], [63, 55]], [[52, 56], [63, 57.6]], [[70, 55], [81, 52.4]]], 1, '#5a3a5a'); p.with({ x: 79, y: 52, rot: 0.7 }, () => { p.blob([[0, 4], [-4, -8], [0, -26], [5, -10]], '#e8f0ff', { bevel: 2 }); strokes(p, [[[0, 3], [0, -22]]], 1, '#8a94b8'); }); p.with({ x: 63, y: 47 }, () => { p.poly([[-5, -6], [5, -6], [4, 5], [-4, 5]], CREAM, { bevel: 2 }); ring(p, 6.4, -1, 3, 3, 1.6, CREAM, { bevel: 1 }); p.ellipse(0, -6, 5, 1.4, '#5a3a24', { bevel: 0 }); }); web(p, 10, 66, 1);
  } });
  def('weighbridge', { w: 104, h: 126, scale: 1.06 }, p => {
    // over by one passenger
    p.rect(6, 106, 74, 12, ENAMEL, { bevel: 3, sheen: 0.5, tex: rough }); p.rect(4, 102, 78, 6, STEEL, { bevel: 2, sheen: 0.8, tex: (x, y) => ((x + y) % 5 < 1 ? -0.8 : 0) }); for (const x of [14, 70]) p.ellipse(x, 120, 6, 4, '#3a2a30', { bevel: 2, sheen: 0.6 }); p.rect(76, 40, 12, 80, ENAMEL, { bevel: 4, sheen: 0.7 }); p.rect(72, 114, 22, 9, ENAMEL, { bevel: 3, sheen: 0.6 }); for (const y of [56, 76, 96]) p.rect(75, y, 14, 3, BRASS, { bevel: 1, sheen: 1 });
    p.ellipse(82, 24, 21, 21, BRASS, { bevel: 4, sheen: 1 }); p.ellipse(82, 24, 16.4, 16.4, '#fff8e8', { bevel: 2 }); for (let i = 0; i < 10; i++) { if (i === 4 || i === 5) continue; const a = PI * 0.75 + i / 9 * PI * 1.5; p.line([[82 + Math.cos(a) * 11.6, 24 + Math.sin(a) * 11.6], [82 + Math.cos(a) * 15, 24 + Math.sin(a) * 15]], i > 7 ? 2 : 1.2, i > 7 ? INKR : DARK); } say(p, 'TOO', 82, 14, DARK); say(p, 'MUCH', 82, 29, DARK); p.limb(80, 24, 94, 27, 2, 1, INKR, { bevel: 1 }); p.ellipse(82, 24.4, 2.8, 2.8, BRASS, { bevel: 1, sheen: 1 });
    bag(p, 41, 102, 64, 34, OX, { straps: '#e0b050', label: 1 }); bag(p, 37, 68, 44, 22, MUST, { straps: '#7a2a28', rot: -0.02 }); p.rect(43, 74, 17, 3.4, DARK, FLAT); for (const [u, l] of [[45.4, 6], [49.4, 8], [53.4, 8.4], [57.4, 6.4]]) p.limb(u, 76, u, 76 + l, 2, 1.7, '#b4c49a', { bevel: 1.6 }); tag(p, 20, 86, 1.4);
    p.with({ x: 37, y: 47 }, () => skull(p, 0, -12, 0.86, { rot: -0.12 }));
  }, { w: 82, h: 130, scale: 1.1, draw(p) {
    // this way up
    p.limb(16, 118, 16, 14, 3, 2.6, ENAMEL, { bevel: 2, sheen: 0.8 }); p.limb(66, 118, 66, 14, 3, 2.6, ENAMEL, { bevel: 2, sheen: 0.8 }); p.tube([[16, 16], [14, 8], [6, 5]], 3, 2.8, WOOD, { bevel: 2 }); p.tube([[66, 16], [68, 8], [76, 5]], 3, 2.8, WOOD, { bevel: 2 }); wheel(p, 12, 117, 11); wheel(p, 70, 117, 11);
    const C = [[28, 116], [54, 116], [66, 84], [58, 14], [24, 14], [16, 84]]; p.poly(C, WOODD, { bevel: 5, tex: woodV }); p.part('#c08048', g => { [[30, 112], [52, 112], [62, 83], [55, 18], [27, 18], [20, 83]].forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); }, { bevel: 3, tex: (x, y) => (x % 9 < 1 ? -1.3 : woodV(x, y)) }); p.rect(9, 119, 64, 6, STEEL, { bevel: 2, sheen: 0.8 });
    for (const y of [36, 96]) { p.rect(14, y, 54, 6, '#7a2a28', { bevel: 2 }); p.rect(44, y - 1.4, 9, 9, BRASS, { bevel: 2, sheen: 1 }); p.rect(46.4, y + 1, 4, 4, '#7a2a28', FLAT); }
    // handled by a professional
    p.rect(20, 52, 42, 32, PAPER, { bevel: 1 }); p.part(INKR, g => { g.lineWidth = 1.6; g.rect(22, 54, 38, 28); g.stroke(); return 'stroked'; }, CLIP); p.with({ x: 41, y: 68, sx: -1, sy: -1 }, () => { word(p, 'THIS WAY', -15, 4, INKR); polys(p, [[[0, -11], [8, -3], [3, -3], [3, 2], [-3, 2], [-3, -3], [-8, -3]]], INKR, CLIP); }); tag(p, 66, 60, 1.4);
  } });
  def('servicebell', { w: 122, h: 104, scale: 0.88 }, p => {
    // it was 1926
    p.rect(8, 58, 106, 42, ENAMEL, { bevel: 4, sheen: 0.4, tex: rough }); for (const x of [14, 82]) { p.rect(x, 64, 26, 29, dk(ENAMEL, 0.4), { bevel: 1 }); p.rect(x + 2.6, 66.6, 21, 24, '#43b078', { bevel: 3, tex: rough }); } p.rect(6, 97, 110, 6, WOODD, { bevel: 2, tex: woodH }); p.poly([[8, 49], [114, 49], [119, 58], [3, 58]], MUST, { bevel: 3, tex: woodH }); p.poly([[3, 57], [119, 57], [118, 62], [4, 62]], '#b07c34', { bevel: 2, tex: woodH });
    p.rect(43, 65, 36, 27, CREAM, { bevel: 2, sheen: 0.7 }); p.part(OX, g => { g.lineWidth = 1.4; g.rect(45.4, 67.4, 31, 22); g.stroke(); return 'stroked'; }, CLIP); say(p, 'QUEUE', 61, 71, OX); say(p, 'HERE', 61, 79, OX);
    bell(p, 34, 53, 1.1); p.with({ x: 82, y: 53 }, () => { p.poly([[-21, 0], [-15, -26], [21, -26], [24, 0]], CREAM, { bevel: 2 }); p.poly([[-18, -3], [-13, -23], [18, -23], [21, -3]], '#8a2c34', { bevel: 1 }); say(p, 'BACK IN', 3, -20, CREAM); say(p, '5 MIN', 3, -12, '#ffcf5a'); }); web(p, 113, 62, -1); web(p, 9, 62, 1); 
    // and somebody who believed it
    p.tube([[58, 52], [57, 44], [60, 38]], 3, 2.6, BONE, { bevel: 2 }); p.ellipse(60, 35, 5, 4, BONE, { bevel: 2 }); for (const [u, h] of [[-4, 7], [-1.4, 9.4], [1.4, 9.4], [4, 7]]) p.limb(60 + u * 0.7, 33, 60 + u, 33 - h, 1.4, 1.1, BONE, { bevel: 1 }); p.rect(51, 49, 13, 6, '#4a5a78', { bevel: 2 }); 
  }, { w: 104, h: 136, scale: 1.14, draw(p) {
    // all of them are correct
    p.ellipse(52, 130, 20, 5, '#2a5c44', { bevel: 3, sheen: 0.6 }); p.limb(52, 128, 52, 10, 3.8, 3.2, '#2f7a56', { bevel: 3, sheen: 0.8 }); p.ellipse(52, 8, 6, 6, BRASS, { bevel: 4, sheen: 1 }); for (const y of [118, 104]) p.ellipse(52, y, 6, 3, BRASS, { bevel: 2, sheen: 1 });
    const arm = (y, s, r, t, c) => p.with({ x: 52, y, rot: r }, () => { const w = 44, a = s * w; p.poly([[-s * 26, -9], [a - s * 8, -9], [a, 0], [a - s * 8, 9], [-s * 26, 9]], CREAM, { bevel: 2, sheen: 0.5 }); p.poly([[-s * 23.4, -6.4], [a - s * 9.4, -6.4], [a - s * 3.6, 0], [a - s * 9.4, 6.4], [-s * 23.4, 6.4]], c, { bevel: 1, sheen: 0.5 }); say(p, t, s * 7, -2, CREAM); });
    arm(24, 1, 0, 'TRAINS', ENAMEL); strokes(p, [[[30, 31], [88, 17]]], 2, INKR); arm(47, -1, 0, 'WAY OUT', OX); arm(96, -1, 0, 'YOU', '#33262e');
    // hung by one nail, and never so accurate before
    p.with({ x: 74, y: 72, rot: PI / 2 }, () => { p.poly([[-24, -9], [27, -9], [36, 0], [27, 9], [-24, 9]], CREAM, { bevel: 2, sheen: 0.5 }); p.poly([[-21.4, -6.4], [25.6, -6.4], [32.4, 0], [25.6, 6.4], [-21.4, 6.4]], ENAMEL, { bevel: 1, sheen: 0.5 }); say(p, 'WAY IN', 3, -2, CREAM); dots(p, [[-18, -4, 1.2]], '#5a3020', CLIP); }); p.limb(63, 52, 73, 52, 1.8, 1.8, BRASS, { bevel: 1, sheen: 1 });
    // a crow, waiting for a connection
    p.with({ x: 30, y: 38 }, () => { p.blob([[-9, 0], [-4, -9], [5, -9], [10, -3], [16, 1], [4, 2]], '#2e2836', { bevel: 3, sheen: 0.4 }); p.ellipse(-6, -10, 5, 4.6, '#2e2836', { bevel: 2 }); p.poly([[-10, -11], [-17, -8.6], [-10, -7.6]], '#c89a4a', { bevel: 1 }); p.glow(-7.4, -10.6, 1, '#ffcf5a', 4); });
  } });

  MD.PropLights = Object.assign(MD.PropLights || {}, { greenlamp: [0.72, 4, 1.35, '#ffd47a', 0.03], casefile: [0.7, 1.8, 0.3, '#a8f0b0', 0.02], trunkpile: [0.7, 1.6, 0.22, '#ffb860', 0.02] });
  const memo = {}, parse = id => { if (DEFS[id]) return [id, 0]; const m = /^(.*?)(\d+)$/.exec(id); return m && DEFS[m[1]] ? [m[1], +m[2]] : null; }, was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get };
  Old.has = id => !!parse(String(id)) || was.has(id);
  Old.ids = () => was.ids().concat(Object.keys(DEFS));
  Old.variants = id => { const q = parse(String(id)); return q ? DEFS[q[0]].map((_, i) => (i ? q[0] + i : q[0])) : was.variants(id); };
  Old.frames = id => { const q = parse(String(id)); return q ? DEFS[q[0]][q[1] % DEFS[q[0]].length].n || 1 : was.frames(id); };
  Old.get = function (id, frame, flameColor) {
    const q = parse(String(id)); if (!q) return was.get.call(Old, id, frame, flameColor); const v = q[1] % DEFS[q[0]].length, d = DEFS[q[0]][v], n = d.n || 1, f = (((frame | 0) % n) + n) % n, k = [q[0], v, f].join('/');
    return memo[k] || (memo[k] = Object.assign(K.draw(d.w + 4, d.h, p => p.with({ x: 2 }, () => d.draw(p, f))), { scale: d.scale, lift: d.lift || 0, frames: n }));
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ===================================================================================== meetings */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, A = MD.EncounterArt, Q = K && K.brush, U = K && K.lug; if (!K || !A || !Q || !U) return;
  const { FLAT, CLIP, opt, tex, mottle, strokes, dots, rects, polys, teeth, skull, joint, ring, flame, hem, PI } = Q, { say, word, tag, bag, roundbox, dk, BRASS, OX, MUST, ENAMEL, CREAM, PAPER, STEEL, INKR } = U, INK = '#1c0f1c', BONE = '#ecdfc4', WOOD = '#a8683a', WOODD = '#6e3e28';
  const cloth = tex(17, 0.35), woodV = (x, y) => tex(71)(x, y >> 3) * 0.75, woodH = (x, y) => tex(71)(x >> 3, y) * 0.75;
  // no piece is over 126 by 134: that is what fits a portrait without being shrunk, and shrunk lettering cannot be read
  const DEFS = {}, def = (id, w, h, scale, draw) => { DEFS[id] = { w, h, scale, draw }; };

  def('ringonce', 126, 134, 1.08, p => p.with({ x: -1, y: 6 }, () => {
    // the shutter
    p.rect(10, 4, 108, 80, WOOD, { bevel: 4, tex: woodV }); p.rect(18, 12, 92, 70, '#1a0c14', { bevel: 1 }); p.glow(64, 66, 0.4, '#ffd47a', 34); p.ellipse(64, 74, 21, 15, '#7c8c74', { bevel: 6, dark: 0.25 }); for (const s of [-1, 1]) { p.ellipse(64 + s * 8.4, 68, 6, 4.6, '#1a1420', FLAT); p.glow(64 + s * 8.4, 68.4, 3.8, '#9af8b0', 10); p.ellipse(64 + s * 8.4, 69, 1.5, 1.9, INK, FLAT); }
    // the counter
    p.rect(4, 92, 120, 34, ENAMEL, { bevel: 4, sheen: 0.4, tex: tex(9, 0.3) }); for (const x of [10, 92]) { p.rect(x, 99, 26, 21, dk(ENAMEL, 0.4), { bevel: 1 }); p.rect(x + 2.4, 101.4, 21, 16, '#43b078', { bevel: 3, tex: tex(9, 0.4) }); } p.poly([[9, 80], [119, 80], [125, 91], [3, 91]], MUST, { bevel: 3, tex: woodH }); p.poly([[3, 90], [125, 90], [124, 96], [4, 96]], '#a87430', { bevel: 2, tex: woodH });
    // a hand, feeling about
    p.limb(101, 52, 96, 80, 9, 7, '#5a6e9a', { bevel: 5, tex: cloth }); p.poly([[88, 76], [104, 78], [103, 84], [87, 82]], '#ffffff', { bevel: 2 }); p.ellipse(94, 86, 8, 5.4, '#b4c2a0', { bevel: 3 }); for (const [u, v] of [[-17, 0], [-18, 3.6], [-15, 7], [-8, 8.6]]) p.limb(92, 86 + v * 0.3, 94 + u, 84.6 + v, 2.4, 1.8, '#b4c2a0', { bevel: 1.8 });
    p.rect(18, 12, 92, 49, ENAMEL, { bevel: 2, sheen: 0.4, tex: (x, y) => (y % 7 < 1 ? -1.8 : y % 7 < 2 ? 0.8 : 0) }); p.rect(18, 57, 92, 6, BRASS, { bevel: 2, sheen: 1 }); p.rect(52, 48, 24, 5, BRASS, { bevel: 2, sheen: 1 }); p.rect(30, 1, 68, 13, CREAM, { bevel: 2, sheen: 0.6 }); say(p, 'LEFT LUGGAGE', 64, 5, OX);
    // the bell, and the card
    p.with({ x: 31, y: 90 }, () => { p.ellipse(0, 0, 17, 4.4, '#5a2a24', { bevel: 2 }); p.part(BRASS, g => { g.moveTo(-14.6, -1); g.bezierCurveTo(-14.6, -22, 14.6, -22, 14.6, -1); g.quadraticCurveTo(0, 4, -14.6, -1); }, { bevel: 7, sheen: 1 }); p.limb(0, -16, 0, -20, 2, 2, STEEL, { bevel: 1 }); p.ellipse(0, -21, 4.4, 2.6, STEEL, { bevel: 2, sheen: 1 }); });
    p.with({ x: 64, y: 109 }, () => { p.rect(-22, -14, 44, 27, PAPER, { bevel: 1 }); say(p, 'RING ONCE', 0, -10, INK); say(p, 'ONCE', -1, -1, INKR, 1); strokes(p, [[[-14, 7], [0, 6], [14, 7.4]], [[-12, 9.4], [2, 8.6], [13, 10]]], 1.4, INKR); });
  }));
  def('yourcase', 126, 134, 1.07, p => p.with({ x: 3, y: 22 }, () => {
    // everything you will need
    const C = '#a8653a', n = mottle(61, 2, 0.5); p.poly([[8, 98], [112, 98], [118, 110], [2, 110]], ENAMEL, { bevel: 3, sheen: 0.5, tex: tex(9, 0.4) }); p.rect(6, 95, 108, 5, BRASS, { bevel: 2, sheen: 0.9 });
    // the good spade, strapped behind
    p.with({ x: 84, y: 34, rot: 0.2 }, () => { p.limb(0, 10, 0, -14, 2.8, 2.8, '#c89058', { bevel: 2, tex: woodV }); p.poly([[-12, -16], [-11, -40], [0, -52], [11, -40], [12, -16]], '#c4ccda', { bevel: 4, sheen: 1 }); p.rect(-13, -18, 26, 4, STEEL, { bevel: 2, sheen: 1 }); p.rect(-3, -28, 6, 14, STEEL, { bevel: 2, sheen: 0.8 }); p.blob([[-8, -46], [0, -54], [8, -46], [11, -36], [4, -34], [-2, -38], [-10, -35]], '#7a5238', opt(CLIP, { bevel: 1, tex: tex(3, 0.8) })); });
    // light, where there is not supposed to be a lamp
    p.poly([[14, 44], [106, 44], [106, 52], [14, 52]], '#4a1c1a', { bevel: 1 }); p.glow(60, 48, 0.4, '#ffd98a', 40); p.glowPath('#ffe9a8', g => g.rect(20, 46.4, 80, 3.6)); p.with({ x: 60, y: 45, rot: -0.045 }, () => { p.part('#6a3a24', g => { g.lineWidth = 5; g.moveTo(-10, -22); g.quadraticCurveTo(0, -34, 10, -22); g.stroke(); return 'stroked'; }, { bevel: 2 }); p.part(C, g => g.roundRect(-49, -23, 98, 24, 5), { bevel: 6, tex: n, light: 0.08 }); strokes(p, [[[-46, -4], [46, -4]]], 1, '#f0d0a0', { tex: x => (x % 4 < 2 ? 0 : -3) }); for (const s of [-1, 1]) p.poly([[s * 49, -23], [s * 37, -23], [s * 49, -11]], BRASS, { bevel: 2, sheen: 1, clip: true }); });
    p.part(C, g => g.roundRect(10, 51, 100, 45, 5), { bevel: 6, tex: n }); strokes(p, [[[14, 56], [106, 56]], [[14, 91], [106, 91]]], 1, '#f0d0a0', { tex: x => (x % 4 < 2 ? 0 : -3) }); for (const s of [-1, 1]) { p.poly([[60 + s * 50, 96], [60 + s * 37, 96], [60 + s * 50, 83]], BRASS, { bevel: 2, sheen: 1, clip: true }); p.rect(60 + s * 31 - 5, 22, 9, 74, '#5a2a1c', { bevel: 2, clip: true }); p.rect(60 + s * 31 - 7, 58, 13, 11, BRASS, { bevel: 2, sheen: 1 }); p.rect(60 + s * 31 - 3, 61, 5, 5, '#5a2a1c', FLAT); }
    // a sleeve that was in a hurry
    p.poly([[42, 47], [58, 48], [61, 62], [58, 70], [46, 69], [45, 60]], '#eef0f8', { bevel: 3, tex: (x, y) => (x % 5 < 1 ? -1.6 : 0) }); p.poly([[44, 67], [60, 68], [60, 75], [44, 74]], '#ffffff', { bevel: 2 }); dots(p, [[56, 71.4, 1.3]], BRASS, { bevel: 1 });
    // thumb, four fingers, churchyard
    dots(p, [[84, 80, 4.4, 5], [79, 72, 1.7, 3.4], [83, 70.6, 1.7, 3.6], [87, 71, 1.7, 3.6], [91, 74, 1.6, 3.2]], '#5a3322', opt(CLIP, { tex: tex(3, 0.9) }));
    p.line([[60, 25], [70, 34], [66, 78]], 1.2, '#e8d8b0'); p.with({ x: 60, y: 86, rot: -0.05 }, () => { p.poly([[-30, -9], [22, -9], [30, 0], [22, 9], [-30, 9]], PAPER, { bevel: 2 }); ring(p, 23, 0, 2.4, 2.4, 1.4, BRASS, { bevel: 0, edge: false }); }); word(p, 'GRAVEDIGGER', 33, 81, '#5a1a2a'); rects(p, [[34, 89, 36, 1], [34, 91, 22, 1]], '#c08a7a', { clip: true }); 
  }));
  def('lasttrain', 126, 134, 1.06, p => p.with({ x: -1, y: 2 }, () => {
    // she was told to wait here
    const V = '#6a4a9a', SK = BONE, n = tex(29, 0.25); p.limb(108, 128, 108, 24, 3, 2.6, '#2f7a56', { bevel: 2, sheen: 0.8 }); p.ellipse(108, 129, 10, 3.4, '#2a5c44', { bevel: 2 }); p.ellipse(107, 20, 18, 18, BRASS, { bevel: 4, sheen: 1 }); p.ellipse(107, 20, 14, 14, '#fff8e8', { bevel: 2 }); for (let i = 0; i < 12; i++) { const a = i / 6 * PI; dots(p, [[107 + Math.cos(a) * 11.4, 20 + Math.sin(a) * 11.4, i % 3 ? 0.8 : 1.4]], INK, CLIP); } p.line([[107, 11.6], [107, 20], [101, 24]], 2, INK); p.glow(108, 20, 0.3, '#fff0b8', 20);
    // bench
    for (const y of [70, 82]) p.rect(4, y, 100, 7, ENAMEL, { bevel: 2, sheen: 0.4, tex: woodH }); p.rect(2, 98, 104, 8, ENAMEL, { bevel: 3, sheen: 0.4, tex: woodH }); for (const x of [8, 96]) { p.rect(x, 64, 6, 66, '#3a3440', { bevel: 2, sheen: 0.7 }); p.poly([[x - 4, 126], [x + 10, 126], [x + 11, 131], [x - 5, 131]], '#3a3440', { bevel: 2 }); }
    // skirts, and boots under them
    for (const x of [40, 58]) p.blob([[x - 6, 131], [x - 5, 122], [x + 4, 122], [x + 12, 128], [x + 12, 131]], '#33262e', { bevel: 3, sheen: 0.7 }); p.poly([[32, 92], [68, 92], [76, 124], ...hem(76, 124, 26, 124, 7, 3, 3), [26, 124]], V, { bevel: 8, tex: n }); strokes(p, [[[42, 98], [38, 122]], [[52, 98], [52, 122]], [[62, 98], [66, 122]]], 1.8, dk(V, 0.45)); p.blob([[32, 62], [42, 54], [60, 54], [70, 62], [68, 96], [34, 96]], V, { bevel: 9, tex: n }); strokes(p, [[[51, 60], [51, 94]]], 1.2, dk(V, 0.5)); for (const y of [66, 74, 82]) dots(p, [[51, y, 1.6]], BRASS, { bevel: 1 }); polys(p, [-10, -5, 0, 5, 10].map(u => [[51 + u - 4, 54], [51 + u + 4, 54], [51 + u, 63]]), '#fff8f0', { bevel: 1, edge: true });
    p.limb(50, 56, 50, 48, 3.4, 3, SK, { bevel: 2 }); p.with({ x: 50, y: 34, rot: 0.07 }, () => { skull(p, 0, 0, 1.14, { color: SK, eyes: '#c8a0ff', glow: 1.1 }); dots(p, [[-9, 6, 3, 2.2], [9, 6, 3, 2.2]], '#e88a94', CLIP); for (const s of [-1, 1]) for (const [x, y] of [[13, 1], [14, 8]]) p.ellipse(s * x, y, 4, 4, '#a8a0b4', { bevel: 2, tex: mottle(33, 1, 0.5) });
      p.ellipse(0, -9, 30, 7.4, '#8a2c40', { bevel: 3, tex: n }); p.blob([[-15, -10], [-15, -21], [-6, -27], [8, -27], [15, -20], [15, -10], [0, -6]], '#a8364c', { bevel: 6, tex: n }); p.part('#f0dcac', g => { g.lineWidth = 5; g.moveTo(-15, -12); g.quadraticCurveTo(0, -7, 15, -12); g.stroke(); return 'stroked'; }, { bevel: 2, clip: true });
      // a bird. It came with the hat and is having second thoughts
      p.with({ x: -11, y: -22 }, () => { p.blob([[-7, 2], [-4, -5], [4, -4], [8, 2], [15, 0], [8, 7], [-3, 7]], '#4a9ad0', { bevel: 3 }); p.ellipse(-6, -5, 4.4, 4.2, '#4a9ad0', { bevel: 2 }); p.poly([[-10, -6], [-15, -4], [-10, -3]], '#f0b040', { bevel: 1 }); dots(p, [[-7, -5.6, 1.5]], '#fff8e8', CLIP); dots(p, [[-7.3, -5.4, 0.8]], INK, CLIP); }); p.tube([[10, -14], [15, -25], [24, -31], [33, -26], [35, -18]], 4.4, 2.2, '#fff0dc', { bevel: 3, tex: (x, y) => ((x + y) % 4 < 1 ? -0.7 : 0.1) }); });
    // on her knees: sandwiches
    for (const s of [-1, 1]) { joint(p, [51 + s * 17, 64], [51 + s * 24, 80], [51 + s * 13, 90], 6.4, 5.6, 4, V, { bevel: 4, tex: n }); p.ellipse(51 + s * 11, 91, 4.4, 3.6, '#f4ece0', { bevel: 2 }); for (const u of [-1.6, 1, 3.4]) p.limb(51 + s * 10, 90 + u, 51 + s * 5, 90.6 + u, 1.4, 1.2, '#f4ece0', { bevel: 1 }); } p.poly([[36, 93], [66, 93], [70, 100], [32, 100]], '#f8f8ff', { bevel: 1 }); p.poly([[42, 95], [52, 85], [61, 95]], '#e8c890', { bevel: 2 }); p.poly([[43, 95], [60, 95], [59, 91.6], [44, 91.6]], '#7ac060', { bevel: 0 }); p.poly([[41, 98], [51, 89], [62, 98]], '#f4e0b0', { bevel: 2 });
    // and what came with her
    bag(p, 95, 131, 32, 25, OX, { straps: '#e0b050', label: 1 }); p.with({ x: 90, y: 101 }, () => roundbox(p, 0, 5, 24, 13, '#e0a83c', '#8a2c34', '#f0c050')); strokes(p, [[[70, 56], [92, 66]], [[70, 56], [90, 76]], [[70, 56], [80, 72]], [[78, 60], [78, 64], [76, 66]], [[86, 63], [85, 70], [80, 73]]], 0.9, '#e0d8d4', { clip: false });
  }));
  def('weighed', 104, 134, 1.14, p => p.with({ x: 1, y: 4 }, () => {
    // it has heard every excuse
    const G = '#2f8f5c'; p.poly([[14, 119], [88, 119], [94, 129], [8, 129]], G, { bevel: 3, sheen: 0.5, tex: tex(9, 0.3) }); p.poly([[18, 112], [84, 112], [90, 120], [12, 120]], STEEL, { bevel: 2, sheen: 0.8, tex: (x, y) => ((x + y) % 5 < 1 ? -0.9 : 0) });
    p.poly([[36, 58], [66, 58], [72, 113], [30, 113]], G, { bevel: 7, sheen: 0.6, tex: tex(9, 0.2) }); p.rect(26, 107, 50, 9, BRASS, { bevel: 3, sheen: 1 }); p.rect(34, 58, 34, 5, BRASS, { bevel: 2, sheen: 1 });
    // a plate, a slot, and what is behind the slot
    p.rect(38, 77, 26, 17, CREAM, { bevel: 2, sheen: 0.7 }); say(p, 'ONE', 51, 79, OX); say(p, 'COIN', 51, 86, OX); p.rect(44, 97, 14, 8, BRASS, { bevel: 2, sheen: 1 }); p.rect(47, 100, 8, 2, INK, FLAT);
    // the face
    p.poly([[33, 5], [51, -3], [69, 5], [64, 12], [38, 12]], BRASS, { bevel: 3, sheen: 1 }); p.ellipse(51, 34, 33, 32, BRASS, { bevel: 6, sheen: 1 }); p.ellipse(51, 34, 27, 26, G, { bevel: 2, sheen: 0.5 }); p.ellipse(51, 34, 24.6, 23.6, '#fff6e0', { bevel: 3 }); for (let i = 0; i < 17; i++) { const a = PI + i / 16 * PI, l = i % 4 ? 3 : 5.4; p.line([[51 + Math.cos(a) * 22.6, 33 + Math.sin(a) * 21.6], [51 + Math.cos(a) * (22.6 - l), 33 + Math.sin(a) * (21.6 - l)]], i % 4 ? 1 : 1.8, i > 12 ? INKR : INK); }
    for (const s of [-1, 1]) { p.ellipse(51 + s * 9.6, 31, 7.4, 6.8, '#3a2a30', FLAT); p.ellipse(51 + s * 9.6, 31, 6.2, 5.6, '#ffffff', FLAT); p.glow(51 + s * 9.6, 33, 3.2, '#6af09a', 9); p.ellipse(51 + s * 9.6, 33.6, 1.5, 1.8, INK, FLAT); p.poly([[51 + s * 2, 27.4], [51 + s * 3, 22], [51 + s * 18, 21.6], [51 + s * 17.4, 28.4]], '#e8d8b0', { bevel: 2 }); }
    p.poly([[48.6, 36], [53.4, 36], [57, 15.6]], INKR, { bevel: 1 }); p.ellipse(51, 37, 4.4, 4.2, BRASS, { bevel: 3, sheen: 1 });
    // the card
    p.poly([[37, 45], [65, 45], [62, 52], [40, 52]], INK, { bevel: 1 }); teeth(p, [38, 45], [51, 45.6], [64, 45], 7, 3, '#fff8e8', { blunt: 1 }); p.with({ x: 52, y: 50, rot: 0.1 }, () => { p.poly([[-10, -1], [10, -1], [10, 23], [-10, 23]], PAPER, { bevel: 1 }); rects(p, [[-7, 11, 14, 1], [-7, 14, 11, 1], [-7, 17, 14, 1]], '#a86a6a', { clip: true }); }); say(p, 'YOU', 51, 53, INKR);
    // the last customer's
    for (const [x, r] of [[34, -0.05], [66, 0.06]]) p.with({ x, y: 115, rot: r }, () => { p.poly([[-7, 2], [-7, -17], [5, -17], [5, -7], [13, -4], [14, 2]], '#6a3a28', { bevel: 4, sheen: 0.4, tex: mottle(5, 2, 0.4) }); p.ellipse(-1, -17, 6.4, 2.2, INK, FLAT); strokes(p, [[[0, -13], [5, -12]], [[0, -9.6], [5, -8.6]]], 1.2, '#f0dcac'); p.rect(-8, 1, 23, 3, '#33201c', { bevel: 1 }); if (r > 0) for (const u of [-3, 1]) p.limb(u, -17, u + 0.4, -23, 1.8, 1.8, BONE, { bevel: 1 }); });
  }));
  def('lotnine', 126, 134, 1.09, p => p.with({ x: -2, y: 1 }, () => {
    // any advance on nothing
    const CO = '#4a4a7c', n = tex(37, 0.25), SK = '#e0c4a0'; bag(p, 111, 131, 29, 30, MUST, { straps: '#7a2a28', label: 1 }); p.with({ x: 111, y: 101 }, () => roundbox(p, 0, 0, 25, 17, OX, '#e8c070', '#b03a42')); p.with({ x: 110, y: 73 }, () => { p.rect(-5, 8, 12, 4, WOODD, { bevel: 1 }); p.limb(1, 8, 1, 2, 1.4, 1.4, BRASS, { bevel: 1 }); p.blob([[-9, -4], [-2, -10], [8, -6], [14, 2], [4, 4], [-4, 3]], '#4aa8a0', { bevel: 3 }); p.ellipse(-7, -9, 5, 4.6, '#4aa8a0', { bevel: 2 }); p.poly([[-11, -10], [-18, -8], [-11, -6.6]], '#f0b040', { bevel: 1 }); strokes(p, [[[-9.6, -11.4], [-6.6, -8.4]], [[-6.6, -11.4], [-9.6, -8.4]]], 1.2, INK); });
    // the hammer arm
    joint(p, [72, 60], [93, 50], [90, 33], 9, 8, 6.4, CO, { bevel: 5, tex: n }); p.with({ x: 89, y: 28, rot: 0.5 }, () => { p.limb(0, 6, 0, -15, 2.2, 2, '#c08048', { bevel: 1 }); p.rect(-13, -23, 26, 13, '#a85c34', { bevel: 4, sheen: 0.5, tex: woodH }); for (const x of [-9, 6]) p.rect(x, -23.6, 3, 14, BRASS, { bevel: 1, sheen: 1 }); p.ellipse(0, 0, 6.6, 6, SK, { bevel: 3 }); strokes(p, [[[-6, -1.6], [6, -2]], [[-6, 1.8], [6, 1.4]]], 1, '#9a7058'); }); p.with({ x: 89, y: 35, rot: 0.1 }, () => p.rect(-7, -1, 14, 6, '#ffffff', { bevel: 2 }));
    p.blob([[30, 62], [42, 52], [66, 52], [78, 62], [80, 100], [28, 100]], CO, { bevel: 10, tex: n }); p.poly([[46, 52], [62, 52], [58, 82], [50, 82]], '#ffffff', { bevel: 2 }); for (const s of [-1, 1]) p.poly([[54 + s * 6, 52], [54 + s * 17, 56], [54 + s * 5, 86]], dk(CO, 0.2), { bevel: 3 }); p.poly([[54, 58], [46, 54], [46, 62]], INKR, { bevel: 2 }); p.poly([[54, 58], [62, 54], [62, 62]], INKR, { bevel: 2 }); p.ellipse(74, 68, 4, 4, '#ffffff', { bevel: 2 });
    p.with({ x: 53, y: 34, rot: -0.06 }, () => {
      for (const s of [-1, 1]) { p.ellipse(s * 17, 2, 4, 6, SK, { bevel: 2 }); p.blob([[s * 13, -8], [s * 22, -11], [s * 24, -1], [s * 20, 8], [s * 14, 6]], '#e8e0d8', { bevel: 3, tex: mottle(9, 1, 0.5) }); } p.blob([[-15, -4], [-12, -17], [0, -22], [12, -17], [15, -4], [13, 8], [6, 17], [-6, 17], [-13, 8]], SK, { bevel: 7, tex: tex(53, 0.2) }); dots(p, [[-9, 6, 4, 3], [9, 6, 4, 3]], '#e07a68', opt(CLIP, { tex: tex(5, 0.5) }));
      for (const s of [-1, 1]) { p.ellipse(s * 6.4, -2, 4.2, 3.8, '#fff8ee', { bevel: 1 }); p.ellipse(s * 6.4, -1.4, 1.7, 1.9, INK, FLAT); p.limb(s * 2.6, -7 - s, s * 11, -8.4 + s * 0.6, 1.8, 1.2, '#e8e0d8', { bevel: 1 }); } ring(p, 6.4, -2, 5.4, 5, 1.6, BRASS, { bevel: 1, sheen: 1 }); p.line([[11.4, 0], [14, 9], [12, 18]], 0.9, BRASS);
      p.blob([[-3, 0], [3, 0], [5, 6], [0, 8.6], [-5, 6]], '#d88a70', { bevel: 3 }); p.blob([[-7, 9.4], [7, 9.4], [5, 15], [0, 16.6], [-5, 15]], '#4a1024', FLAT); rects(p, [[-5, 9.4, 3, 2.2], [-1, 9.4, 3, 2.4], [3, 9.4, 2.4, 2]], '#fff4dc'); });
    // the desk, with your number on it
    p.poly([[14, 84], [94, 84], [98, 92], [10, 92]], '#c88a48', { bevel: 3, tex: woodH }); p.poly([[17, 91], [91, 91], [87, 130], [21, 130]], WOOD, { bevel: 5, tex: woodV }); p.poly([[14, 126], [94, 126], [96, 131], [12, 131]], WOODD, { bevel: 2, tex: woodH }); p.rect(30, 97, 48, 26, CREAM, { bevel: 2, sheen: 0.6 }); p.part(OX, g => { g.lineWidth = 1.6; g.rect(32.6, 99.6, 43, 21); g.stroke(); return 'stroked'; }, CLIP); say(p, 'LOT 9', 54, 105, OX, 2);
    // you, sir
    joint(p, [36, 62], [14, 56], [16, 66], 9, 9, 9.6, CO, { bevel: 5, tex: n }); p.ellipse(16, 69, 11, 9, '#ffffff', { bevel: 3 }); p.ellipse(16, 72, 10.4, 9.4, SK, { bevel: 5 }); p.limb(6, 70, 14, 66, 3.2, 3, SK, { bevel: 2 }); for (const [u, v] of [[10, 78], [16, 80.6], [22, 78.6]]) { p.ellipse(u, v, 3.6, 3.8, SK, { bevel: 2, dark: 0.12 }); } p.limb(20, 70, 25, 75, 5, 7.6, SK, { bevel: 4 }); p.ellipse(26, 76, 7.6, 7.4, SK, { bevel: 5, light: 0.2 }); p.part('#9a7058', g => { g.lineWidth = 1; g.arc(26.4, 76.4, 4.6, 0.5, 2.6); g.moveTo(29, 76.6); g.arc(26.4, 76.6, 2.4, 0, PI); g.stroke(); return 'stroked'; }, CLIP);
  }));
  def('handbag', 122, 128, 1.02, p => p.with({ x: 1, y: 9 }, () => {
    // the line is immaterial
    const L = '#443c56', n = mottle(61, 2, 0.28), W = '#fff6ec', SK = '#f0c0a4'; p.poly([[14, 108], [106, 108], [114, 116], [6, 116]], MUST, { bevel: 3, tex: woodH });
    p.part('#2c2634', g => { g.lineWidth = 6; g.moveTo(30, 50); g.bezierCurveTo(24, 6, 96, 6, 90, 50); g.stroke(); return 'stroked'; }, { bevel: 3, sheen: 0.6 }); p.poly([[14, 56], [28, 42], [92, 42], [106, 56], [100, 66], [20, 66]], '#8a2c34', { bevel: 4, tex: cloth });
    // the occupant
    p.blob([[32, 66], [38, 50], [82, 50], [88, 66], [84, 78], [36, 78]], W, { bevel: 7, tex: cloth }); p.with({ x: 60, y: 36, rot: 0.05 }, () => {
      const f = []; for (let i = 0; i < 26; i++) { const a = PI * 0.86 + i / 25 * PI * 1.28, r = i % 2 ? 29 : 24.6; f.push([Math.cos(a) * r, 2 + Math.sin(a) * r]); } p.poly(f, W, { bevel: 4, tex: cloth }); p.blob([[-21, 4], [-18, -13], [0, -21], [18, -13], [21, 4], [16, 17], [0, 22], [-16, 17]], SK, { bevel: 9, tex: tex(53, 0.15) }); p.part('#8ac8e0', g => { g.lineWidth = 3; g.moveTo(-21, 6); g.bezierCurveTo(-24, -26, 24, -26, 21, 6); g.stroke(); return 'stroked'; }, { bevel: 1 }); dots(p, [[-12, 8, 5.4, 4.4], [12, 8, 5.4, 4.4]], '#e87a74', opt(CLIP, { tex: tex(5, 0.5) }));
      strokes(p, [[[-2, -15], [2, -17], [5, -14], [2, -12]]], 1.6, '#c08a50'); for (const s of [-1, 1]) { p.ellipse(s * 8, -1, 5, 4.6, '#fffaf0', { bevel: 1 }); p.ellipse(s * 8 + 1, -0.4, 2, 2.3, '#3a5a7a', FLAT); dots(p, [[s * 8 + 0.4, -1.2, 0.7]], '#ffffff', CLIP); p.poly([[s * 2, -2], [s * 3, -7], [s * 14, -7], [s * 14, -3.4]], SK, { bevel: 2, dark: 0.1 }); p.limb(s * 3, -7.4, s * 13, -9.4, 1.8, 1.2, '#c08a50', { bevel: 1 }); strokes(p, [[[s * 4, 4.6], [s * 8, 5.8], [s * 12, 4]]], 1, '#b87a6c'); }
      p.ellipse(0, 4, 3.2, 2.6, '#e8988a', { bevel: 2 }); strokes(p, [[[-7, 13], [-2, 10.8], [4, 11], [8, 13.4]]], 2, '#6a2a34'); p.limb(5, 12, 19, 15, 3.2, 3.2, '#8a5028', { bevel: 2, tex: mottle(3, 1, 0.6) }); p.rect(10, 9.6, 3, 7, BRASS, { bevel: 1 }); p.ellipse(20.6, 15.4, 2.8, 3.2, '#c8c0bc', { bevel: 1 }); p.glow(21.4, 15.6, 1.9, '#ff7a3a', 9); });
    p.tube([[84, 48], [89, 38], [84, 28], [92, 16], [88, 5]], 2.6, 4.4, '#cfc6d0', { bevel: 2, dark: 0.05, tex: tex(8, 0.4) }); p.poly([[60, 60], [48, 54], [47, 66]], '#8ac8e0', { bevel: 2 }); p.poly([[60, 60], [72, 54], [73, 66]], '#8ac8e0', { bevel: 2 }); p.ellipse(60, 60, 3.6, 3.4, '#8ac8e0', { bevel: 2 });
    // the bag
    p.blob([[14, 64], [60, 71], [106, 64], [113, 88], [106, 109], [60, 112], [14, 109], [7, 88]], L, { bevel: 14, sheen: 0.35, dark: 0.12, tex: n }); p.part(BRASS, g => { g.lineWidth = 5; g.moveTo(13, 62); g.quadraticCurveTo(60, 78, 107, 62); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 1 }); p.rect(52, 66, 16, 13, BRASS, { bevel: 3, sheen: 1 }); dots(p, [[60, 71, 1.8]], INK, CLIP); rects(p, [[59.4, 71, 1.6, 4.6]], INK, { clip: true }); for (const s of [-1, 1]) { strokes(p, [[[60 + s * 26, 72], [60 + s * 30, 90], [60 + s * 27, 108]]], 1.4, '#5a5268'); p.ellipse(60 + s * 40, 106, 5, 3, BRASS, { bevel: 2, sheen: 1 }); }
    // both hands on the rail, like a chairman
    for (const x of [36, 80]) { p.ellipse(x, 66, 7, 5.4, SK, { bevel: 3 }); strokes(p, [-3, 0, 3].map(u => [[x + u, 66], [x + u, 71]]), 1, '#b87a6c'); } p.line([[92, 72], [98, 84]], 1.2, '#e8d8b0'); p.with({ x: 97, y: 93, rot: 1.36 }, () => { p.poly([[-12, -8], [8, -8], [13, 0], [8, 8], [-12, 8]], PAPER, { bevel: 1 }); }); p.with({ x: 97, y: 92 }, () => { rects(p, [[-4, -4, 9, 1], [-4, 6, 9, 1]], '#c08a7a', { clip: true }); word(p, '96', -3, -1, OX); });
  }));

  const was = { get: A.get, has: A.has, ids: A.ids }, cache = {};
  A.has = id => !!DEFS[id] || was.has(id); A.ids = () => was.ids().concat(Object.keys(DEFS));
  A.get = (id, frame, flameColor) => { const d = DEFS[id]; return d ? cache[id] || (cache[id] = Object.assign(K.draw(d.w, d.h, d.draw), { scale: d.scale, lift: 0, frames: 1 })) : was.get(id, frame, flameColor); };
})(typeof window !== 'undefined' ? window : globalThis);
