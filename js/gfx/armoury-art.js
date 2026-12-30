/* Marrowdeep armoury art: glyphs, inventory icons and first-person view-models for everything js/data/armoury.js adds.
   Loads after icons.js and props.js. Extends MD.Icons, MD.WeaponArt and MD.Props by wrapping their public functions, and hands
   anything it does not know straight on. Weapons are drawn with the same Pen as the old ones: u runs along the weapon from the
   grip, v across it, v < 0 is the side that faces the enemy. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, MATS = MD.Materials, Pen = MD.WeaponArt.Pen, FRAME = 32;
  const n1 = K.noise(5), n2 = K.noise(91), cloth = (x, y) => n1(x, y) * 0.25, rough = (x, y) => n1(x, y) * 0.7, woodV = (x, y) => n2(x, y >> 3) * 0.75;
  const FLAT = { bevel: 0, edge: false, dither: 0 }, darker = (c, t) => K.mix(c, '#140b16', t), BONE = '#e8dcbc';

  /* ================= weapons ================= */
  /* frame: 'icon', 'hold', 'swing' or 'rest' (straight down or straight up, js/ui/doll.js), for the ones that hang from a chain or are loaded and then not */
  const chain = (a, pts, n) => {      // links along a polyline
    const at = f => { const k = f * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), q = k - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q]; };
    for (let i = 0; i <= n; i++) { const c = at(i / n); if (!a.hi) a.orb(i % 2 ? 'trim' : 'metal', c[0], c[1], 0.95, { bevel: 0, light: i % 2 ? 0 : 0.3 }); else if (i % 2) { const d = at(Math.min(1, (i + 0.8) / n)), e = at((i - 0.8) / n); a.limb('trim', e[0], e[1], d[0], d[1], 0.5, 0.5, { bevel: 2, light: 0.4 }); } else a.ring('metal', c[0], c[1], 0.85, 0.62); }
  };
  const face = (a, u, v, r, c) => { for (const s of [-1, 1]) { a.orb('dark', u, v + s * r * 0.42, r * 0.28, { bevel: 0 }); if (c && a.hi) a.glow(u, v + s * r * 0.42, 0.36, r > 4 ? 2 : 0.9, c); } a.orb('dark', u - r * 0.5, v, r * 0.14, { bevel: 0 }); };
  const grip = (a, u0, u1, r) => { const t = a.tier; a.limb(t === 0 ? 'wood' : 'wrap', u0, 0, u1, 0, r, r * 0.94); if (a.hi) for (let u = u0; u < u1; u += 1.5) a.line('dark', [[u, -r], [u + 0.8, r]], 0.3); };
  const pommel = (a, u) => { const t = a.tier; if (t === 4) a.orb('metal', u, -1, 1.5).orb('metal', u, 1, 1.5); else if (t === 6) a.poly('metal', [[u - 2.4, 0], [u, -1.9], [u + 1.6, 0], [u, 1.9]]); else a.orb(t === 7 ? 'metal' : 'trim', u, 0, 1.8); if (t === 5) a.orb('gem', u, 0, 0.9); if (t === 7) a.glow(u, 0, 0.7); };

  const WEAPONS = {
    scythe(a, t) {
      const hi = a.hi, w = [4.2, 4.2, 4.6, 5.4, 4.8, 5.2, 5.2, 5.6][t], reach = [16, 18.4, 19.6, 19, 19.6, 20.4, 20.6, 21.4][t];
      a.haft(-13, 24, 1.3);
      a.limb('wood', 6.4, 0.4, 8, 3.8, 0.9, 1.2);                 // the second grip
      const tip = [16.6, -reach], back = [[24.6, 1.2], [27, -3], [27, -8], [24, -12.6]], edge = [[19.4, -11.4], [27 - w - 0.4, -8.4], [27 - w - 0.6, -4], [21.4, 0.6]];
      a.blob('metal', [back[0], back[1], back[2], back[3], tip, edge[0], edge[1], edge[2], edge[3]], { bevel: hi ? 4 : 2 });
      a.blob('metal', [[23.4 - w * 0.2, -4], [25 - w * 0.5, -8], [22, -12], tip, edge[0], edge[1], edge[2]], { bevel: 0, edge: false, light: 0.85, clip: true });      // honed inner edge
      if (t === 0) { a.rust([[24.8, -4, 1.4], [24.6, -8.6, 1.6], [21.4, -12, 1.1]]); for (const u of [21, 23]) a.line('wrap', [[u, -1.6], [u + 0.8, 1.6]], 0.8); }
      if (t === 2 && hi) a.line('trim', [[25.6, -2], [25.8, -8], [23, -12]], 0.4, { clip: true });
      if (t === 3) { a.poly('metal', [[26.4, -3], [29.4, -5.4], [27, -7]], { light: 0.2 }).poly('metal', [[26.6, -8], [28.6, -11], [25.4, -11.6]], { light: 0.2 }); a.tube('#a3372c', [[20.4, 1], [18, 3.4], [15, 3]], 1.2, 0.5); }
      if (t === 4) { for (const [u, v] of [[22.4, -3], [22.4, -5.6], [22, -8.2], [20.6, -10.6]]) a.poly('metal', [[u + 0.6, v + 1], [u - 2.2, v - 0.4], [u + 0.6, v - 1]]); a.orb('metal', 24, 0.6, 3); face(a, 24, 0.6, 3, '#ff6a4a'); }
      if (t === 5) { a.line('#fff6d8', [[25.8, -2], [26, -8], [23.2, -12.4]], hi ? 0.6 : 0.9, { clip: true }); a.orb('trim', 24, 0, 2.4).orb('gem', 24, 0, 1.3); }
      if (t === 6) { for (const [u, v, l] of [[27, -3, 4], [26.6, -6.4, 5], [25, -10, 4]]) a.poly('metal', [[u - 0.4, v + 1.2], [u + l, v - 1.4], [u - 0.6, v - 1.6]], { light: 0.3 }); a.streak([[24, -3], [24.4, -8], [20.6, -13]], 0.5); }
      if (t === 7) { a.streak([[25, -2], [25.4, -7.6], [22.4, -12], [17.4, -17]], 0.7); a.tube('metal', [[24, 0], [28, 2], [31, -1]], 1.4, 0.4); a.glow(24, 0, 1.1, hi ? 7 : 4); }
      else if (t !== 4 && t !== 5) a.limb('trim', 22, 0, 26, 0, 1.8);
    },

    flail(a, t, frame) {
      const hi = a.hi, end = 10, r = [5.2, 5, 4.4, 4.6, 5, 4.8, 4.6, 4.6][t] * (frame === 'icon' ? 1.08 : 1);
      const c = frame === 'hold' ? [5.6, -12.4] : frame === 'swing' ? [21, -3.6] : frame === 'rest' ? [end + 7.6 + r, 0]  : [10.6, 12.4], links = frame === 'hold' ? [[end, 0], [14, -3.4], [14.6, -8], [c[0] + r, c[1] + 0.6]] : frame === 'swing' ? [[end, 0], [13.4, 1.8], [c[0] - r, c[1] + 0.4]] : frame === 'rest' ? [[end, 0], [c[0] - r, 0]] : [[end, 0], [15, 1], [17, 5.4], [c[0] + r * 0.7, c[1] - r * 0.7]];
      a.haft(-9, end, 1.5); a.limb('trim', end - 1, 0, end + 0.8, 0, 1.9); if (t === 5) a.orb('gem', end, 0, 1);
      if (frame === 'icon') { const at = f => { const k = f * 3, i = Math.min(2, Math.floor(k)); return [0, 1].map(q => links[i][q] + (links[i + 1][q] - links[i][q]) * (k - i)); }; for (let i = 0; i < 7; i++) a.limb(i % 2 ? 'trim' : 'metal', ...at(i / 7), ...at((i + 0.8) / 7), 0.95, 0.95, { bevel: 0, light: i % 2 ? 0.1 : 0.5 }); }      // small: no gaps
      else chain(a, links, frame === 'swing' ? 4 : 7);
      const [u, v] = c, spikes = (n, l, w, mat, off) => { for (let i = 0; i < n; i++) { const g = i / n * 6.283 + (off || 0.3), x = Math.cos(g), y = Math.sin(g); if (frame === 'icon' && !i) l *= 0.72; a.poly(mat || 'metal', [[u + x * r * 0.7 - y * w, v + y * r * 0.7 + x * w], [u + x * (r + l), v + y * (r + l)], [u + x * r * 0.7 + y * w, v + y * r * 0.7 - x * w]], { light: y < 0 ? 0.3 : -0.1 }); } };
      if (t === 0) {            // it is a bucket
        const d = frame === 'hold' ? [-0.95, -0.3] : frame === 'icon' ? [-0.71, 0.71] : [0.98, -0.12], n = [-d[1], d[0]], q = (x, y) => [u + d[0] * x + n[0] * y, v + d[1] * x + n[1] * y], z = hi ? 1 : 1.08, ring = (x, a, b) => Array.from({ length: 14 }, (_, i) => q((x + Math.cos(i * 0.4488) * a) * z, Math.sin(i * 0.4488) * b * z));
        a.tube('trim', [q(-1.8, -4.6), q(-4.8, -3), q(-5.8, 0), q(-4.8, 3), q(-1.8, 4.6)], 0.55, 0.55); a.poly('metal', [q(-2 * z, -4.8 * z), q(-2 * z, 4.8 * z), q(5.4 * z, 3.4 * z), q(5.4 * z, -3.4 * z)], { sheen: 0.2, light: 0.2 });
        a.poly('metal', ring(-2, 1.7, 4.9), { light: 0.6, bevel: hi ? 2 : 0 }); a.poly('dark', ring(-1.9, 1, 3.9), { bevel: 0, edge: false }); for (const [x, w] of [[1.6, 4.3], [4.2, 3.8]]) a.line('trim', [q(x * z, -w * z), q(x * z, w * z)], hi ? 0.7 : 0.9, { clip: true }); const [e, f] = [q(2.8, 1.8), q(0.6, -2.2)]; a.rust([[e[0], e[1], 1.4], [f[0], f[1], 1.1]]);
      }
      if (t === 1) {            // the kind they thresh with, and iron round the end that does the threshing
        const d = frame === 'hold' ? [-0.95, -0.3] : frame === 'icon' ? [-0.71, 0.71] : [0.98, -0.12], q = (x, y) => [u + d[0] * x - d[1] * y, v + d[1] * x + d[0] * y], [b, c1] = [q(-4.4, 0), q(5.4, 0)]; a.limb('#9a6e44', b[0], b[1], c1[0], c1[1], 2.2, 3.1, { bevel: hi ? 7 : 2 });
        for (const [x, w] of [[-3.6, 2.1], [0.9, 2.5], [5.6, 2.8]]) { const [e, f] = [q(x, -w), q(x, w)]; a.limb('metal', e[0], e[1], f[0], f[1], hi ? 0.9 : 0.8, hi ? 0.9 : 0.8, { sheen: 0.4, light: 0.35 }); } if (hi) for (const [x, y] of [[3.2, -1.4], [3.2, 1.4], [-1.4, 0]]) a.orb('metal', ...q(x, y), 0.6, { light: 0.3 });
      }
      if (t === 2) { spikes(9, 3.4, 1.3, 'trim'); a.orb('metal', u, v, r); if (hi) a.poly('trim', [[u, v - 1.6], [u + 1.6, v], [u, v + 1.6], [u - 1.6, v]], { light: 0.6 }); }
      if (t === 3) { a.orb('metal', u, v, r); for (let i = 0; i < 5; i++) { const g = i * 1.2566 + 0.3; a.orb('trim', u + Math.cos(g) * r * 0.86, v + Math.sin(g) * r * 0.86, 1.5); } a.orb('trim', u, v, 1.6); }
      if (t === 4) { a.orb('metal', u, v, r); a.limb('metal', u - r * 0.8, v - 1, u - r * 0.8, v + 1, 1.7); face(a, u + 0.4, v, r, '#ff6a4a'); if (hi) a.line('trim', [[u + 4, v - 1], [u + 2, v], [u + 2.4, v + 1.4]], 0.3); }
      if (t === 5) { spikes(6, 3.4, 1.7); a.orb('metal', u, v, r); a.ring('trim', u, v, r * 0.72, 0.7); a.orb('gem', u, v, 1.9); }
      if (t === 6) { spikes(7, 5, 2, 'metal', 0.1); a.orb('trim', u, v, r * 0.72, { light: 0.2 }); a.glow(u, v, 1.2, hi ? 8 : 5); }
      if (t === 7) { for (const s of [-1, 1]) a.tube('metal', [[u - s * 1, v + s * r], [u + s * r * 1.1, v + s * r * 0.5], [u + s * r, v - s * r * 0.9]], 1.7, 0.5); a.orb('dark', u, v, r * 0.76); a.glow(u, v, hi ? 2.3 : 2, hi ? 9 : 6); }
    },

    crossbow(a, t, frame) {
      const hi = a.hi, shot = frame === 'swing', bow = 14.6, wide = [9, 9.6, 10.4, 10.6, 10.6, 11.4, 11, 11.4][t], bend = [3.4, 3.6, 4.4, 5.4, 5, 5.6, 5, 6][t], nock = shot ? 11 : 6.4;
      // limbs first, the stock lies over them
      const limbs = (c, r1, r2, o) => { for (const s of [-1, 1]) a.tube(c, [[bow, 0], [bow + 1.2, s * wide * 0.4], [bow + 0.2, s * wide * 0.75], [bow - bend, s * wide]], r1, r2, o); };
      if (t === 6) for (const s of [-1, 1]) { a.poly('metal', [[bow - 1.4, 0], [bow + 2.8, s * wide * 0.4], [bow + 0.6, s * wide * 0.8], [bow - bend - 1, s * (wide + 1)], [bow - 2.6, s * wide * 0.6]], { light: s < 0 ? 0.3 : -0.2 }); a.poly('metal', [[bow + 1.4, s * wide * 0.3], [bow + 5, s * wide * 0.62], [bow + 0.4, s * wide * 0.7]], { light: 0.2 }); }
      else if (t === 0) limbs('wood', 1.5, 1); else if (t === 1) limbs('trim', 1.5, 0.9, { light: 0.2 }); else limbs('metal', t === 4 ? 2 : 1.8, 0.8);
      if (t === 4) for (const s of [-1, 1]) for (const k of [0.4, 0.66]) a.limb('metal', bow + 1, s * wide * k, bow + 3.4, s * wide * (k + 0.08), 0.8, 0.4);
      if (t === 5) for (const s of [-1, 1]) a.orb('metal', bow - bend, s * wide, 1.5).orb('trim', bow + 1.2, s * wide * 0.45, 1.1);
      if (t === 7) for (const s of [-1, 1]) a.streak([[bow + 0.4, s * 2.6], [bow + 1, s * wide * 0.5], [bow - bend + 1, s * wide * 0.94]], 0.6);
      a.line(t === 7 ? '#c874ff' : t === 6 ? '#eaffff' : '#d8ccb0', [[bow - bend, -wide], [nock, 0], [bow - bend, wide]], hi ? 0.35 : 0.6);
      a.poly('wood', [[-9, -1.6], [-6, -2.2], [0, -1.8], [10, -1.8], [17, -1.5], [17.6, 0], [17, 1.5], [10, 1.8], [0, 1.8], [-6, 2.2], [-9, 1.6]], { bevel: hi ? 4 : 2 });
      a.poly('dark', [[3, -0.5], [17, -0.4], [17, 0.4], [3, 0.5]], { bevel: 0, clip: true });
      if (hi) { a.limb('metal', nock > 8 ? 6.4 : nock, -1.1, nock > 8 ? 6.4 : nock, 1.1, 0.8); for (const u of [-6, -4.6]) a.line('wrap', [[u, -2.2], [u + 0.7, 2.2]], 0.7); }
      a.limb(t === 0 ? 'wrap' : 'trim', bow, -2.2, bow, 2.2, 1.3);
      a.ring('trim', 18.6, 0, 1.7, 0.8);                           // stirrup
      if (t === 0 && hi) a.line('wrap', [[bow - 1, -2.4], [bow + 1.4, 2.4]], 0.6).line('wrap', [[bow + 1.4, -2.4], [bow - 1, 2.4]], 0.6);
      if (t === 3) a.tube('#a3372c', [[-8, 1], [-10, 3.2], [-7.4, 5]], 1.2, 0.5);
      if (t === 4) { a.orb('metal', bow, 0, 2.7); face(a, bow, 0, 2.7, '#ff6a4a'); }
      if (t === 5) a.orb('gem', bow, 0, 1.5);
      if (t === 7) a.glow(bow, 0, 1.2, hi ? 7 : 4);
      if (!shot) {                                                // the bolt
        const head = t === 7 ? null : t === 6 ? '#eaffff' : t === 4 ? BONE : '#c9d2da';
        a.limb(t >= 6 ? 'metal' : '#b98e5c', nock, 0, 20, 0, 0.7, 0.7, { bevel: 1, light: 0.2 }); for (const s of [-1, 1]) a.poly(t === 5 ? '#d8344e' : 'wrap', [[nock + 0.4, 0], [nock - 0.8, s * 1.8], [nock + 2.6, s * 1.6], [nock + 3.6, 0]], { bevel: 1, light: 0.3 });
        if (head) a.poly(head, [[19.4, -1.6], [24, 0], [19.4, 1.6]], { bevel: 1, light: 0.3 }); else { a.poly('metal', [[19, -1.7], [24, 0], [19, 1.7]]); a.glow(22, 0, 0.7, 5); }
        if (t === 6) a.glow(22.6, 0, 0.5, hi ? 5 : 0);
      }
    },

    wand(a, t) {
      const hi = a.hi, f = a.M.flame, halo = hi ? 9 : 5;
      if (t === 0) { a.tube('wood', [[-6, 0.4], [0, -0.3], [6, 0.7], [11, -0.4], [16.6, 0.5]], 1.4, 0.8); a.tube('wood', [[8, 0.4], [10.6, 2.6], [12, 4.4]], 0.8, 0.4); a.blob('#7dbb52', [[12, 4.2], [14, 4], [15.6, 6.2], [13, 6.4]], { bevel: 2 }); a.blob('#7dbb52', [[9, -0.6], [10, -3], [12.4, -4], [11.4, -1]], { bevel: 2 }); a.glow(18, 0.6, 1.1, halo, f); return; }
      if (t === 4) {              // a finger, still pointing
        grip(a, -6, 2.4, 1.5); a.limb('trim', 2, -1.6, 2, 1.6, 1); const J = [[3, 0], [9.4, 0.3], [14.4, 0], [18.6, -0.4]];
        for (let i = 0; i < 3; i++) { const [u0, v0] = J[i], [u1, v1] = J[i + 1], r = 1.5 - i * 0.2; a.limb('metal', u0 + 0.6, v0, u1 - 0.6, v1, r, r * 0.9); a.orb('metal', u0 + 0.6, v0 - 0.7, r * 1.15).orb('metal', u0 + 0.6, v0 + 0.7, r * 1.15); }
        a.poly('metal', [[18, -1.4], [21.6, -0.5], [18, 0.6]]); a.line('wrap', [[8, -1.6], [8.8, 1.8]], 0.8); a.glow(22.4, -0.5, 1.2, halo, f); pommel(a, -7); return;
      }
      grip(a, -6.4, 2.4, 1.45); pommel(a, -7.4); a.limb('trim', 3, -1.5, 3, 1.5, 1);
      if (t === 1) { a.limb('wood', 3.6, 0, 15.6, 0, 1.3, 0.8); if (hi) for (const u of [6, 9, 12]) a.line('dark', [[u, -1.1], [u + 1.6, 1.1]], 0.35); a.limb('metal', 14.4, 0, 16, 0, 1.4, 1.2); a.glow(18, 0, 1.4, halo, f); }
      if (t === 2) { a.limb('metal', 3.6, 0, 15, 0, 1.15, 0.8); for (const u of [6, 10.4]) a.orb('metal', u, 0, 1.8); a.orb('trim', 15.6, 0, 1.5); for (const s of [-1, 1]) a.tube('metal', [[15.4, s * 0.6], [17.6, s * 2.8], [20.4, s * 1.6]], 0.8, 0.4); a.glow(18.6, 0, 1.5, halo, f); }
      if (t === 3) { a.limb('metal', 3.6, 0, 16, 0, 1.1, 0.8); a.tube('trim', [[4, 1.6], [6, -2], [8.6, 2], [11.2, -1.9], [13.6, 1.7], [16, -1.4], [18.6, -0.6]], 1.2, 0.8); a.orb('trim', 18.8, -0.6, 1.5); a.line('#a3372c', [[20, -0.6], [21.4, -1.2]], 0.4); a.glow(16.4, 1.6, 1.3, halo, f); }
      if (t === 5) { a.limb('metal', 3.6, 0, 14, 0, 1.4, 1); a.line('trim', [[4, -0.9], [7, 0.9], [10, -0.9], [13, 0.9]], hi ? 0.5 : 0.8); for (let i = 0; i < 5; i++) { const g = i * 1.2566, x = Math.cos(g), y = Math.sin(g); a.poly('metal', [[17.6 - y * 1.7, x * 1.7], [17.6 + x * 5, y * 5], [17.6 + y * 1.7, -x * 1.7]], { light: 0.2 }); } a.orb('gem', 17.6, 0, 1.7); a.glow(17.6, 0, 0.8, halo, f); }
      if (t === 6) { a.poly('metal', [[3.4, -1.7], [7, -1.1], [11, -1.9], [20.6, 0], [12, 1.6], [7.4, 1.2], [3.4, 1.7]]); a.poly('metal', [[5, -1.2], [10.6, -4.4], [9, -1]], { light: 0.3 }).poly('metal', [[7, 1.2], [13, 4.2], [11, 1]]); a.streak([[5, 0], [18, 0]], 0.5); a.glow(20.6, 0, 1.1, halo, f); }
      if (t === 7) { a.tube('metal', [[3.4, 0], [7, -1.2], [11, 1], [14, 0]], 1.5, 0.9); for (const s of [-1, 1]) a.tube('metal', [[13.6, 0], [15.4, s * 3.4], [19.4, s * 3.4], [21.4, s * 0.8]], 1, 0.3); a.orb('dark', 18, 0, 1.9); a.streak([[5, -0.4], [8, -0.8], [11, 0.8]], 0.4); a.glow(18, 0, 0.9, halo, f); }
    },

    censer(a, t, frame) {
      const hi = a.hi, f = a.M.flame, r = 5, hook = [23, -5.4], down = frame === 'hold' ? [-0.917, -0.4] : frame === 'swing' ? [-0.1, -0.995] : frame === 'rest' ? [-1, 0] : [-0.71, -0.71], L = frame === 'icon' ? 8.6 : 9.6;
      a.haft(-13, 18, 1.25); a.tube(t === 0 ? 'wood' : 'metal', [[17, 0], [22, 0.6], [25.4, -2.2], [hook[0], hook[1]]], 1.4, 0.8); a.limb('trim', 16, 0, 18, 0, 1.7);
      const P = (x, y) => [hook[0] + down[0] * x + down[1] * y, hook[1] + down[1] * x - down[0] * y];   // hanging frame: x away from the hook, y across
      const poly = (c, q, o) => a.poly(c, q.map(e => P(e[0], e[1])), o), orb = (c, x, y, rr, o) => { const e = P(x, y); a.orb(c, e[0], e[1], rr, o); };
      const line = (c, q, w) => a.line(c, q.map(e => P(e[0], e[1])), w), glow = (x, y, rr, h, c) => { const e = P(x, y); a.glow(e[0], e[1], rr, h, c); };
      // smoke goes up from it, or trails behind
      if (hi && frame !== 'rest') { const up = frame === 'swing' ? [[L, 0], [L - 1, 5], [L + 3, 10], [L + 1, 15]] : [[L - 4, -2], [L - 10, -7], [L - 15, 0], [L - 21, -5]], q = up.map(e => a.map(...P(e[0], e[1]))); for (const [w, al] of [[5, 0.15], [2.6, 0.24]]) { const g = a.p.g; a.p.lit = true; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = al; g.strokeStyle = t === 7 ? '#a070d0' : t === 6 ? '#bfeaf4' : '#d8cdbb'; g.lineCap = 'round'; g.lineWidth = w * 1.7; g.beginPath(); g.moveTo(q[0][0], q[0][1]); g.bezierCurveTo(q[1][0], q[1][1], q[2][0], q[2][1], q[3][0], q[3][1]); g.stroke(); g.restore(); } }
      for (const y of [-1, 0, 1]) if (hi || y) line(y ? 'metal' : 'trim', [[0, 0], [L - r * 0.7, y * r * 0.7]], hi ? 0.4 : 0.6);
      if (t === 0) { poly('metal', [[L - 3.6, -3.6], [L - 3.6, 3.6], [L + 4.6, 3.4], [L + 4.6, -3.4]]); poly('trim', [[L - 4.4, -4], [L - 4.4, 4], [L - 2.8, 4], [L - 2.8, -4]]); for (const [x, y] of [[-0.6, -1.6], [-0.6, 1.4], [2.4, -0.2]]) glow(L + x, y, 0.9, hi ? 6 : 0, f); return; }
      if (t === 6) { for (const [y, l, w] of [[-3.4, 5, 1.8], [3.4, 5, 1.8], [0, 7.4, 2.6]]) poly('metal', [[L - 3, y - w], [L - 3.6, y], [L - 3, y + w], [L + l * 0.4, y * 0.9 + w], [L + l, y * 0.6], [L + l * 0.4, y * 0.9 - w]], { light: y < 0 ? 0.3 : 0 }); poly('trim', [[L - 5, -2], [L - 5, 2], [L - 2.4, 5.4], [L - 2.4, -5.4]]); glow(L + 0.6, 0, 1.6, hi ? 11 : 6, f); return; }
      if (t === 7) { orb('dark', L + 0.4, 0, r * 0.8); glow(L + 0.4, 0, hi ? 2.6 : 2.2, hi ? 11 : 6, f); for (const y of [-1, 1]) a.tube('metal', [P(L - 5, y * 0.6), P(L - 3, y * 4.6), P(L + 2.4, y * 5.2), P(L + 6, y * 1)], 1.5, 0.4); a.tube('metal', [P(L - 5, 0), P(L, 1), P(L + 6, 0)], 1, 0.4); return; }
      // bowl, lid, foot
      poly('trim', [[L + 3.4, -1.4], [L + 3.4, 1.4], [L + 7, 2.8], [L + 7, -2.8]]);
      if (t === 4) { orb('metal', L, 0, r); for (const y of [-2, 2]) { orb('dark', L + 0.6, y, 1.4, { bevel: 0 }); glow(L + 0.6, y, 0.8, hi ? 7 : 0, f); } poly('dark', [[L + 2.2, -0.5], [L + 2.2, 0.5], [L + 3.6, 0.9], [L + 3.6, -0.9]], { bevel: 0 }); poly('trim', [[L - 5.4, -1.4], [L - 5.4, 1.4], [L - 3.4, 3.2], [L - 3.4, -3.2]]); return; }
      orb('metal', L, 0, r); poly('metal', [[L - 6.4, -1], [L - 6.4, 1], [L - 3, 4], [L - 0.6, 5], [L - 0.6, -5], [L - 3, -4]], { light: 0.15 }); poly('trim', [[L - 0.9, -5.4], [L - 0.9, 5.4], [L + 0.7, 5.4], [L + 0.7, -5.4]], { bevel: hi ? 2 : 0 });
      orb('trim', L - 6.6, 0, 1.2);
      for (const y of t === 1 ? [-1.8, 1.8] : [-2.7, 0, 2.7]) { orb('dark', L - 2.6, y * 0.8, 0.8, { bevel: 0 }); glow(L - 2.6, y * 0.8, 0.6, hi ? 6 : 0, f); }
      if (t === 3 && hi) for (const y of [-2.6, 0, 2.6]) line('trim', [[L + 1.4, y], [L + 3.6, y * 0.6]], 0.5);
      if (t === 5) { orb('gem', L + 2.6, 0, 1.2); for (const y of [-1, 1]) a.tube('trim', [P(L, y * 5), P(L - 2, y * 7.2), P(L - 4.6, y * 5.8)], 0.8, 0.4); }
    },

    bell(a, t) {
      const hi = a.hi, W = [5.4, 7.6, 7.4, 7.8, 7, 8.4, 7.6, 8][t], u0 = 7, u1 = [18, 21, 21.6, 21, 21, 22, 22, 22.4][t], c = t === 1 ? 'trim' : 'metal';
      if (t === 0) { a.tube('wrap', [[-6, -1.4], [-1, -2.2], [5, -1.4]], 1, 1); a.tube('wrap', [[-6, 1.4], [-1, 2.2], [5, 1.4]], 1, 1); a.limb('wrap', -7, -1.2, -7, 1.2, 1); } else { a.limb('wood', -8, 0, 5, 0, 1.35, 1.6); a.orb('wood', -2, 0, 2); if (t === 5 || t === 3) a.limb('metal', -9, 0, -8, 0, 1.8); pommel(a, -9.4); if (hi) for (const u of [-6, -4.6, 1, 2.4]) a.line('wrap', [[u, -1.6], [u + 0.7, 1.6]], 0.55); }
      a.limb('trim', 5, 0, 7.4, 0, 1.9, 2.4);
      if (t === 6) { for (const s of [-1, 1]) a.poly('metal', [[u0 - 1, s * 2], [u1 - 6, s * 4.4], [u1 + 3, s * (W + 1.6)], [u1, s * 2]], { light: s < 0 ? 0.4 : -0.2 }); }
      // body: straight for goats, flared for churches
      const body = t === 0 ? [[u0 - 0.6, -3], [u0, -3.8], [u1, -W], [u1, W], [u0, 3.8], [u0 - 0.6, 3]] : [[u0, -2.4], [u0 + 1.6, -4], [u0 + 7, -4.8], [u1 - 3, -W * 0.8], [u1, -W], [u1, W], [u1 - 3, W * 0.8], [u0 + 7, 4.8], [u0 + 1.6, 4], [u0, 2.4]];
      a.poly(c, body, { bevel: hi ? 7 : 3, light: t === 1 ? 0.25 : 0 });
      // the mouth, turned a little towards us, and the clapper in it
      const mouth = []; for (let i = 0; i < 14; i++) { const g = i / 14 * 6.283; mouth.push([u1 + Math.cos(g) * 2.5, Math.sin(g) * W]); } a.poly(c, mouth, { light: 0.35, bevel: 2 }); a.poly('dark', mouth.map(q => [u1 + (q[0] - u1) * 0.62, q[1] * 0.8]), { bevel: 0, edge: false });
      if (t === 7) { a.glow(u1 + 0.6, 0, 1.6, hi ? 11 : 6); } else a.orb(t === 5 ? 'trim' : t === 4 ? 'wrap' : 'trim', u1 + 0.8, W * 0.22, hi ? 1.6 : 1.5, { light: 0.3 });
      if (t === 0) { a.rust([[11, -2, 1.5], [15, 1.6, 1.7], [13, 3.6, 1]]); return; }
      if (t !== 6 && t !== 4 && t !== 7) { a.line(t === 1 ? 'metal' : 'trim', [[u1 - 3.4, -W * 0.72], [u1 - 3.4, W * 0.72]], hi ? 0.7 : 0.9); if (hi) a.line(t === 1 ? 'metal' : 'trim', [[u0 + 3, -3.6], [u0 + 3, 3.6]], 0.5); }
      if (t === 2 && hi) a.line('trim', [[u0 + 5, 0], [u1 - 5, 0]], 0.7).line('trim', [[u0 + 8.4, -2], [u0 + 8.4, 2]], 0.7);
      if (t === 3) for (const v of [-2.6, 2.6]) a.orb('trim', u0 + 6.6, v, 1.1);
      if (t === 4) { a.line('trim', [[u1 - 2, -2], [u1 - 5, -1.4], [u1 - 4.4, 0.4]], hi ? 0.4 : 0.6); face(a, u0 + 5.4, 0, 4.4, '#ff6a4a'); for (const s of [-1, 1]) a.orb('metal', 5.6, s * 1.8, 1.7); }
      if (t === 5) { a.orb('gem', u0 + 7, 0, 1.6); for (const s of [-1, 1]) a.tube('trim', [[u0 + 7, s * 2.4], [u0 + 5.4, s * 4], [u0 + 8.6, s * 4.2]], 0.6, 0.4); }
      if (t === 6) a.streak([[u0 + 2, 0], [u0 + 8, -0.8], [u1 - 3, 0.6]], 0.5);
      if (t === 7) { a.streak([[u0 + 2, -1.8], [u0 + 7, -0.6], [u0 + 9, -2.6]], 0.6); a.streak([[u0 + 3, 2.4], [u0 + 8, 1.6], [u1 - 3, 3.4]], 0.5); for (const s of [-1, 1]) a.tube('metal', [[7, s * 2], [5, s * 5], [8.6, s * 7]], 1.2, 0.4); }
    },

    pickaxe(a, t) {
      const hi = a.hi, c = 21.6, L = [11.6, 12.6, 13.4, 13.4, 13.6, 14, 14.2, 14.4][t], drop = [5, 6.4, 6.6, 7, 6, 7.2, 5.4, 8][t], w = [2, 2, 2.1, 2.3, 1.9, 2.4, 2.6, 2.3][t];
      a.haft(-13, 24.6, 1.4);
      const arm = s => [[c + w, 0], [c + w * 0.9, s * L * 0.35], [c + w * 0.2 - drop * 0.35, s * L * 0.72], [c - drop, s * L], [c - w - drop * 0.3, s * L * 0.62], [c - w, s * L * 0.3], [c - w, 0]];
      if (t === 6) { for (const [s, l] of [[-1, 1], [1, 0.86]]) { a.poly('metal', [[c + 2.4, 0], [c + 2, s * 5], [c - drop, s * L * l], [c - 2.6, s * 5], [c - 2.6, 0]], { light: s < 0 ? 0.4 : -0.1 }); a.poly('metal', [[c + 1.6, s * 3], [c + 6, s * 6], [c + 0.6, s * 7]], { light: 0.3 }); } }
      else if (t === 4) for (const s of [-1, 1]) { a.tube('metal', [[c, 0], [c + 0.4, s * 5], [c - 2, s * 9.6], [c - drop, s * L]], 1.9, 0.5); if (s > 0) a.orb('metal', c - drop + 1, s * (L - 1.6), 1.6); }
      else { a.poly('metal', arm(-1)); if (t === 1 || t === 2 || t === 5) { a.poly('metal', [[c + w, 0], [c + w * 0.8, 5], [c + 1 - drop * 0.4, L * 0.8], [c - 2.4 - drop * 0.5, L * 0.86], [c - w - 0.8, 5], [c - w, 0]]); } else a.poly('metal', arm(1)); }
      if (t !== 4 && t !== 6) for (const s of [-1, 1]) a.poly('metal', [[c + w, 0], [c + w * 0.9, s * L * 0.35], [c + w * 0.2 - drop * 0.35, s * L * 0.72], [c - drop + 0.4, s * (L - 0.4)], [c + 0.2 - drop * 0.4, s * L * 0.64], [c + 0.2, s * L * 0.3], [c + 0.2, 0]], { bevel: 0, edge: false, light: s < 0 ? 0.6 : 0.25, clip: true });
      if (t === 0) { a.rust([[c, -5, 1.5], [c - 2, -8.4, 1.1], [c + 0.6, 4.6, 1.4], [c - 1.6, 8, 1]]); for (const u of [19.6, 21.6, 23.4]) a.line('wrap', [[u, -1.8], [u + 0.7, 1.8]], 0.8); return; }
      if (t === 3) { a.tube('#a3372c', [[18.6, 1], [16.4, 3], [13.6, 2.6]], 1.2, 0.5); if (hi) for (const s of [-1, 1]) a.line('trim', [[c, s * 3], [c - 1.4, s * 7.6]], 0.6); }
      if (t === 5) { a.line('trim', [[c - 0.6, -9], [c + 0.6, -4], [c + 0.6, 4], [c - 0.6, 8]], hi ? 0.6 : 0.8, { clip: true }); }
      if (t === 6) { a.streak([[c - drop + 1, -L + 2], [c, -4], [c, 4], [c - drop + 2, L * 0.7]], 0.5); }
      if (t === 7) { a.streak([[c - drop + 1, -L + 1], [c, -6], [c + 0.6, 0], [c, 6], [c - drop + 1, L - 1]], 0.6); for (const s of [-1, 1]) a.tube('metal', [[c + 1, s * 2], [c + 5, s * 3.6], [c + 7.4, s * 1.4]], 1, 0.3); }
      a.limb('trim', c - 2.6, 0, c + 2.6, 0, 2); if (t < 3 && hi) a.orb('dark', c, 0, 0.6); if (t === 5) a.orb('gem', c, 0, 1.4); if (t === 7) a.glow(c, 0, 1.1, hi ? 7 : 4); if (t === 4) { a.orb('metal', c, 0, 2.5); face(a, c, 0, 2.5, '#ff6a4a'); }
    },

    cleaver(a, t) {
      const hi = a.hi, L = [17.4, 17.6, 18.6, 18.6, 18, 19.4, 19.4, 20][t], W = [6.6, 6.8, 7.2, 7.4, 6.8, 7.6, 7.4, 7.6][t];
      grip(a, -7, 3, 1.5); pommel(a, -8);
      if (hi && t && t < 6) for (const u of [-5, -1.6]) a.orb('metal', u, 0, 0.6);
      a.limb('trim', 2.8, -1.4, 2.8, 1.4, 1.2);
      const S = [
        [[4, 1.8], [L, 2.2], [L, -W + 0.4], [L - 3, -W], [L - 5, -W + 1.2], [L - 6.4, -W], [6.6, -W + 0.4], [5, -3], [4, -2]],
        [[4, 1.8], [L, 2.2], [L, -W], [6.4, -W], [5, -3], [4, -2]], [[4, 2], [L - 1, 2.4], [L, 1], [L - 0.4, -W], [7, -W], [5.2, -3.4], [4, -2]],
        [[4, 2], [L - 3, 2.6], [L, 0], [L + 1, -W * 0.6], [L - 2, -W], [7, -W], [6, -3], [4, -2]],
        [[4, 2], [9, 2.8], [L - 2, 2], [L, 0], [L - 1, -W + 1.6], [7, -W + 1.6], [5, -3], [4, -2]],
        [[4, 2], [10, 2.6], [L - 2, 1.6], [L + 2, 3], [L + 0.4, -2], [L, -W], [7, -W], [6.4, -4], [4, -2]],
        [[4, 2], [8, 3.2], [L, 2.2], [L + 2.4, -2], [L - 1, -W], [8, -W - 0.4], [5, -3], [4, -2]],
        [[4, 2], [8, 2.4], [10, 4.4], [12, 2.4], [L, 2], [L + 2.4, -2.4], [L - 1, -W], [7, -W], [5.4, -3], [4, -2]]][t];
      a.poly('metal', S, { bevel: hi ? 5 : 2 });
      if (t === 4) { for (let u = 7.6; u < L - 1; u += 2.2) a.poly('metal', [[u - 1, -W + 2], [u, -W - 1.2], [u + 1, -W + 2]], { light: 0.35 }); a.orb('dark', 12, -1, 1.5, { bevel: 0 }); if (hi) { a.line('trim', [[8, 0.6], [10.4, -0.6]], 0.4); a.glow(12, -1, 0.5, 3, '#ff6a4a'); } }
      else a.poly('metal', [[6.8, -W], [L + 1, -W], [L - 0.2, -W + 2], [7.2, -W + 2]], { bevel: 0, edge: false, light: 0.95, clip: true });   // ground edge
      if (t !== 4 && t !== 7) a.orb('dark', L - 2.4, -0.4, 1, { bevel: 0 });
      if (t === 0) a.rust([[7.4, -1.4, 1.5], [11.4, -3.6, 1.8], [15.4, -2.6, 1.3], [9, 1, 0.9]]);
      if (hi && t === 1) a.blob('#8e2432', [[9, -W], [10.4, -W + 2.6], [12, -W + 1.4], [13.4, -W + 3.4], [15, -W + 1], [15.6, -W]], { bevel: 1, edge: false, clip: true });
      if (t === 2 && hi) a.line('trim', [[6, 0.6], [L - 4, 0.8]], 0.5);
      if (t === 3) { a.line('trim', [[6.4, 0.4], [10, -1], [13, 0.6]], hi ? 0.7 : 0.9); if (hi) for (const u of [8, 11, 14]) a.orb('trim', u, -2.8, 0.7); }
      if (t === 5) { a.line('#fff6d8', [[6.4, 0.2], [L - 4, 0.2]], hi ? 0.6 : 0.9); a.orb('gem', 9, -2.4, 1.3); if (hi) a.line('trim', [[11, -2.4], [14, -3.6], [16, -2]], 0.5); }
      if (t === 6) { a.poly('metal', [[7, 1], [13, -1], [10, -W + 1.4]], { bevel: 0, edge: false, light: 0.5, clip: true }); a.streak([[6, 0], [12, -1.6], [L, -2]], 0.5); }
      if (t === 7) { a.orb('dark', 13.4, -2, 2.3, { bevel: 1 }); a.glow(13.4, -2, 1.2, hi ? 8 : 4); a.streak([[7.4, -W + 1], [L - 1.4, -W + 1]], 0.5); }
    },

    /* off hand only, held the same way */
    hook(a, t) {
      const hi = a.hi, c = t === 0 ? 'metal' : t === 1 ? 'trim' : 'metal', r = [1.2, 1.3, 1.35, 1.5, 1.6, 1.6, 1.6, 1.6][t];
      a.limb('metal', 1, 0, 9, 0, r * 0.9, r); a.limb('wood', 0, -4.6, 0, 4.6, 1.6); for (const s of [-1, 1]) a.orb(t === 5 ? 'gem' : 'trim', 0, s * 5, t === 5 ? 1.4 : 1.5);
      if (hi) for (const v of [-3, -1.4, 1.4, 3]) a.line('wrap', [[-1.5, v], [1.5, v + 0.6]], 0.6);
      a.tube(c, [[8, 0], [13, 2.6], [18, 1.8], [20.6, -3], [18.4, -8], [13.4, -8.8], [9.6, -6.4]], r * 1.05, 0.5, { light: t === 1 ? 0.25 : 0 });
      a.poly(c, [[11.4, -8.4], [6.8, -4.4], [11.6, -5.6], [13, -7.2]], { light: 0.4 });      // barb
      if (t === 0) a.rust([[13, 2.4, 1.2], [19.6, 0, 1.2], [18.4, -7.4, 1]]);
      if (t === 2 || t === 3) a.limb('trim', 7.4, 0, 9.4, 0, r * 1.5);
      if (t === 3) a.tube('trim', [[9, 0.6], [12, 4], [16, 4]], 0.7, 0.4);
      if (t === 4) { for (const [u, v, x, y] of [[13, 3.6, 13.4, 6.6], [17.6, 3, 19.4, 5.8], [20.8, -1.6, 23.8, -1]]) a.poly('metal', [[u - 1, v - 0.4], [x, y], [u + 1, v - 0.8]]); a.orb('metal', 7, 0, 2.4); face(a, 7, 0, 2.4, '#ff6a4a'); }
      if (t === 5) { a.orb('metal', 8.4, 0, 2.2).orb('gem', 8.4, 0, 1.2); a.line('trim', [[12, 2.6], [17.4, 2], [20, -2.4]], 0.6, { clip: true }); }
      if (t === 6) { for (const [u, v, x, y] of [[14, 3, 15.4, 6.4], [19.6, 0.4, 23.4, 1.6], [20, -5, 23.6, -7]]) a.poly('metal', [[u - 1.2, v], [x, y], [u + 1.2, v - 0.6]], { light: 0.3 }); a.streak([[10, 0.8], [17.6, 1.8], [20.4, -3], [17, -8.4]], 0.45); }
      if (t === 7) { a.streak([[9, 0.6], [17.8, 1.8], [20.6, -3], [17.6, -8.2], [12, -8]], 0.6); a.glow(5.6, 0, 1, hi ? 6 : 4); }
    }
  };

  /* wrap the shared drawing entry, so anything that draws a weapon by type finds the new ones */
  let frameNow = 'icon';
  const oldDraw = MD.WeaponArt.draw;
  MD.WeaponArt.draw = function (p, type, tier, map, hi, frame) {
    if (!WEAPONS[type]) return oldDraw.call(this, p, type, tier, map, hi);
    const t = MD.clamp(tier | 0, 0, 7), a = new Pen(p, MATS[t], map, hi); a.tier = t; WEAPONS[type](a, t, frame || frameNow); return a;
  };
  /* how each is swung: recoil, raise, or nothing for the usual arc */
  MD.WeaponArt.style = Object.assign(MD.WeaponArt.style || {}, { crossbow: 'recoil', wand: 'raise' });

  /* ================= off hands that are things rather than tools ================= */
  /* both drawn around the origin, about 30 units tall, y down */
  const OBJECTS = {
    skull(p, t, M, hi) {
      const c = [BONE, '#d8cba8', '#efe6cf', '#dccda4', M.metal, '#f0dca0', '#bfe6f0', '#cdbfe0'][t], ey = t >= 6 ? M.glow : t === 0 ? null : t === 4 ? '#ff6a4a' : '#63d3b4', o = b => ({ bevel: hi ? b * 1.7 : b, edge: hi });
      if (t === 7) p.mirror(0, () => p.tube([[8, -9], [13, -13], [11, -19]], 2, 0.5, M.metal, o(2)));
      p.blob([[0, -15], [9, -13], [13, -5], [11, 2], [8, 5], [-8, 5], [-11, 2], [-13, -5], [-9, -13]], c, o(7)); p.poly([[-7, 3], [7, 3], [6, 12], [-6, 12]], c, o(3)); if (t !== 0) p.poly([[-7, 9], [7, 9], [5, 14], [-5, 14]], c, Object.assign({ dark: 0.15 }, o(3)));
      for (const s of [-1, 1]) p.ellipse(s * 5.4, -1.4, 3.7, 4, '#1d1219', { bevel: 1, edge: false }); p.poly([[0, 2], [2, 6], [-2, 6]], '#1d1219', FLAT); for (const x of [-4, -1.4, 1.4, 4]) p.line([[x, 8], [x, 11]], hi ? 1.4 : 1, '#3a2a30');
      if (t === 0) p.line([[3, -15], [1, -10], [5, -7], [3, -4]], hi ? 1.4 : 1, '#4a3a38'); if (t === 1 && hi) { p.line([[-9, -9], [-4, -11]], 1.2, '#8a7a68'); p.line([[4, -11], [9, -9]], 1.2, '#8a7a68'); }
      if (t === 2) p.mirror(0, () => p.line([[2, -13], [9, -9]], 1.2, '#fffbee')); if (t === 3) { p.poly([[-12, -6], [-9, -13], [0, -16], [9, -13], [12, -6], [0, -9]], M.metal, Object.assign({ sheen: 0.5 }, o(4))); p.ellipse(0, -12, 1.8, 1.8, M.trim, o(2)); }
      if (t === 4) { for (const x of [-7, 0, 7]) p.ellipse(x, -10 - (x ? 0 : 1.6), 1.7, 1.7, '#94363a', o(2)); p.line([[-10, -7], [0, -9], [10, -7]], hi ? 1.6 : 1, '#94363a'); }
      if (t === 5) { p.poly([[-12, -8], [-13, -17], [-6, -13], [0, -20], [6, -13], [13, -17], [12, -8], [0, -11]], M.metal, Object.assign({ sheen: 0.8 }, o(3))); p.ellipse(0, -13, 2, 2.2, M.gem, o(2)); p.rect(1.4, 7.6, 2.4, 3.6, M.metal, FLAT); }
      if (t === 6) for (const [x, y, l] of [[-7, -11, 8], [0, -13, 10], [7, -11, 7]]) p.poly([[x - 2.6, y + 2], [x + x * 0.2, y - l], [x + 2.6, y + 2]], M.metal, Object.assign({ light: x < 1 ? 0.4 : -0.1 }, o(2)));
      if (ey) for (const s of [-1, 1]) p.glow(s * 5.4, -1, t >= 6 ? 2 : 1.5, ey, hi ? 7 : 0);
    },
    idol(p, t, M, hi) {
      const c = ['#8a744f', M.metal, M.metal, M.trim, M.metal, M.metal, M.metal, M.metal][t], o = b => ({ bevel: hi ? b * 1.7 : b, edge: hi, sheen: M.sheen * 0.6, tex: t === 0 && hi ? woodV : null }), ink = darker(c, 0.62);
      // halo, robe, hands, hood, face
      if (t === 0) p.part('#6a5a40', g => { g.lineWidth = 1.6; g.ellipse(0, -13, 7, 7, 0, 0, 7); g.stroke(); return 'stroked'; }, o(1));
      else if (t === 6) for (let i = 0; i < 7; i++) { const g = Math.PI + i / 6 * Math.PI, x = Math.cos(g), y = Math.sin(g); p.poly([[x * 5 - y * 1.6, -12 + y * 5 + x * 1.6], [x * 12, -12 + y * (i % 2 ? 9 : 12)], [x * 5 + y * 1.6, -12 + y * 5 - x * 1.6]], M.metal, Object.assign(o(1), { light: 0.3 })); }
      else if (t === 7) p.mirror(0, () => p.tube([[4, -8], [10, -12], [8, -19], [3, -21]], 1.7, 0.4, M.metal, o(2)));
      else if (t === 4) { for (let i = 0; i < 7; i++) { const g = Math.PI + i / 6 * Math.PI; p.limb(Math.cos(g) * 6, -12 + Math.sin(g) * 6, Math.cos(g) * 10.6, -12 + Math.sin(g) * 10.6, 1.4, 0.7, M.metal, o(1)); } }
      else p.ellipse(0, -13, t === 5 ? 9.4 : 8, t === 5 ? 9.4 : 8, t === 5 ? M.trim : M.trim, o(2));
      if (t === 5) for (let i = 0; i < 9; i++) { const g = Math.PI * 0.9 + i / 8 * Math.PI * 1.2; p.limb(Math.cos(g) * 7, -13 + Math.sin(g) * 7, Math.cos(g) * 11.6, -13 + Math.sin(g) * 11.6, 1.1, 0.5, M.metal, o(1)); }
      p.poly([[-9, 15], [9, 15], [9, 12], [-9, 12]], t === 0 ? c : M.trim, o(2)); p.blob([[0, -9], [6, -6], [7, 2], [8, 13], [-8, 13], [-7, 2], [-6, -6]], c, o(5)); p.line([[-3, 4], [-4, 12]], hi ? 1.6 : 1, ink); p.line([[3, 4], [4, 12]], hi ? 1.6 : 1, ink); p.line([[0, 6], [0, 12]], hi ? 1.4 : 1, ink);
      p.blob([[0, -20], [5, -17], [5.6, -10], [3, -6], [-3, -6], [-5.6, -10], [-5, -17]], c, Object.assign(o(4), { light: 0.12 })); p.ellipse(0, -12, 3.2, 4.2, t === 7 ? '#120a1c' : t === 4 ? '#4a3236' : K.mix(c, '#fff3da', t === 6 ? 0.6 : 0.42), { bevel: hi ? 3 : 1, edge: false });
      p.mirror(0, () => p.limb(5.6, -3, 1.2, 1.4, hi ? 2.2 : 2, 1.6, c, Object.assign(o(2), { light: 0.15 }))); p.poly([[-1.6, 2], [0, -4], [1.6, 2]], K.mix(c, '#fff3da', 0.4), Object.assign(o(1), { light: 0.2 }));
      if (t === 7) p.glow(0, -12, 1.4, M.glow, hi ? 9 : 5); else if (t === 6) { p.glow(0, -0.6, 1, M.glow, hi ? 8 : 4); for (const x of [-2.4, 1.2]) p.rect(x, -12.2, 1.2, 1.5, '#1e4468', FLAT); } else if (t === 5 && !hi) for (const x of [-2.4, 1.2]) p.rect(x, -12.6, 1.2, 1.5, '#5a3414', FLAT); else { p.line([[-2, -12.4], [-0.8, -12.4]], 1, ink); p.line([[0.8, -12.4], [2, -12.4]], 1, ink); if (hi) p.line([[-1, -9.6], [1, -9.6]], 1, ink); }
      if (t === 3) p.glowPath('#8adfff', g => { g.rect(-1.8, -11.4, 1, hi ? 5 : 3); g.rect(1, -11.4, 1, hi ? 7 : 4); }); if (t === 5) p.ellipse(0, 7, 1.8, 2, M.gem, o(1)); if (t === 2) p.rect(-0.6, -17, 1.4, 3, '#eef4f8', FLAT);
    }
  };

  /* ================= armour, 32x32 =================
     over: starts from an existing icon and adds to it, so the new pieces belong to the same wardrobe */
  const B = { bevel: 3, edge: false }, H = o => Object.assign({}, o && o.bevel === 0 ? FLAT : B, o);
  const STUD = ['#a89a7c', '#c2c6cc', '#dfe7ee', '#e8b06a', '#f3ead0', '#ffe08a', '#d6fbff', '#d59cff'];
  const ART = {
    skull: { draw: (p, t, M) => p.with({ x: 16, y: [17, 17, 17, 17, 17, 18.5, 19.4, 18.3][t] }, () => p.with({ sx: t > 4 ? 0.88 : 0.94, sy: [0.94, 0.94, 0.94, 0.94, 0.94, 0.86, 0.8, 0.88][t] }, () => OBJECTS.skull(p, t, M, false))) },
    idol: { draw: (p, t, M) => p.with({ x: 16, y: [18.6, 18.6, 18.6, 18.6, 18.8, 19.4, 19.2, 18.4][t], sx: t > 3 ? 0.84 : 0.88, sy: [0.83, 0.83, 0.83, 0.83, 0.79, 0.75, 0.76, 0.82][t] }, () => OBJECTS.idol(p, t, M, false)) },
    helm_crown: { draw(p, t, M) {
      const m = M.metal, o = x => H(Object.assign({ sheen: M.sheen }, x)), y0 = 25, band = (h, c) => p.part(c || m, g => { g.moveTo(4, y0 - h); g.quadraticCurveTo(16, y0 - h + 5, 28, y0 - h); g.lineTo(27, y0); g.quadraticCurveTo(16, y0 + 5, 5, y0); g.closePath(); }, o({ bevel: 3 }));
      if (t !== 3) p.part(darker(m, 0.45), g => { g.ellipse(16, y0 - 7, 12, 3.6, 0, 0, 7); }, H({ bevel: 1 }));       // far side of the ring
      if (t === 0) { for (const [x, h] of [[5.4, 9], [12, 6], [19, 10], [26, 7]]) p.poly([[x - 3, 19], [x + (x < 16 ? -1 : 1), 19 - h], [x + 3, 20]], m, o()); band(7); p.line([[9, 22], [10, 27]], 1, '#5a3a2a'); p.line([[20, 22], [23, 25]], 1, '#8a4a2c'); return; }
      if (t === 1) { band(6); p.poly([[12, 21], [16, 9], [20, 21]], m, o()); p.px(15, 16, '#d8dade', 2, 2); for (const x of [7, 24]) p.px(x, 22, '#d8dade', 2, 2); return; }
      if (t === 2) { for (const x of [5.6, 11, 21, 26.4]) { p.limb(x, 20, x, 12, 1.4, 1, m, o({ bevel: 2 })); p.ellipse(x, 11, 1.8, 1.8, m, o({ bevel: 2 })); } p.poly([[12.6, 21], [16, 6], [19.4, 21]], m, o()); band(6); p.ellipse(16, 24.6, 1.9, 1.9, M.gem, H({ sheen: 1, bevel: 2 })); return; }
      if (t === 3) {      // two branches and a ribbon, open at the top
        p.mirror(16, () => { p.tube([[16, 26.6], [7.6, 24], [5, 16], [8.6, 7]], 1.2, 0.7, m, B); for (const [x, y, r, l] of [[11.4, 26.4, -1.9, 4.4], [6.8, 24, -1.2, 5], [4.8, 18.8, -0.5, 5], [5.4, 13, 0, 5], [7.6, 8, 0.5, 4.6]]) { p.with({ x, y, rot: r }, () => p.blob([[0, 2.4], [-2.2, -0.6], [-0.4, -l], [1.8, -0.8]], M.trim, H({ bevel: 2, light: 0.25 }))); p.with({ x: x + 1.4, y: y - 0.6, rot: r + 1.3 }, () => p.blob([[0, 1.6], [-1.8, -0.8], [0, -l + 0.6], [1.8, -0.8]], M.trim, H({ bevel: 2, dark: 0.15 }))); } p.px(9, 17, '#e2533a', 2, 2); p.px(12, 22, '#e2533a', 2, 2); });
        p.mirror(16, () => p.poly([[16, 26], [11.6, 24], [11.6, 29.4]], '#a3372c', H({ bevel: 1 }))); p.ellipse(16, 26.4, 2, 2, m, o({ bevel: 1, light: 0.5 })); return;
      }
      if (t === 4) { for (const [x, l] of [[5.4, 10], [10.6, 13], [16, 15], [21.4, 13], [26.6, 10]]) { p.limb(x, 20, x, 20 - l * 0.55, 1.7, 1.4, m, B); p.limb(x, 20 - l * 0.6, x + (x - 16) * 0.05, 20 - l, 1.6, 1, m, B); p.px(x - 1, 20 - l * 0.58, M.dark, 2, 1); } band(6, '#94363a'); for (const x of [8, 13, 18, 23]) p.px(x, 23.6, m, 2, 2); return; }
      if (t === 5) { p.mirror(16, () => { p.poly([[3.4, 21], [2, 9], [10, 18]], m, o()); p.ellipse(2.6, 8.6, 1.8, 1.8, M.trim, B); }); p.poly([[9, 21], [16, 4], [23, 21]], m, o()); p.ellipse(16, 4.4, 2, 2, M.trim, B); band(7); p.poly([[16, 12], [19, 16], [16, 20], [13, 16]], M.gem, H({ sheen: 1, bevel: 2 })); for (const x of [8, 22]) p.ellipse(x + 1, 24, 1.6, 1.6, '#7a58c8', H({ bevel: 1, sheen: 1 })); return; }
      if (t === 6) { for (const [x, l, w] of [[5, 12, 2.6], [26.6, 10, 2.6], [10.6, 10, 2.8], [21.6, 13, 2.8], [16, 18, 3.2]]) { p.poly([[x - w, 21], [x + (x - 16) * 0.12, 21 - l], [x + w, 21]], m, H({ sheen: 1, bevel: 1, light: x < 17 ? 0.4 : -0.1 })); } band(6, M.trim); p.glow(16, 24, 1.1, M.glow, 5); return; }
      p.mirror(16, () => { p.tube([[6, 21], [2.4, 14], [6, 6]], 2.4, 0.5, m, B); p.tube([[11, 21], [9.6, 14], [13, 9]], 1.8, 0.4, m, B); }); band(6); p.glow(16, 14, 2, M.glow, 7); p.glowPath(M.glow, g => { g.rect(8, 23, 2, 1); g.rect(15, 25, 2, 1); g.rect(22, 23, 2, 1); });
    } },
    chest_bone: { draw(p, t, M) {
      const m = t === 0 ? '#cbb990' : t === 7 ? '#cdbfe0' : M.metal, vest = ['#6f5a40', '#4a3a34', '#46505e', '#5a3426', '#5b3438', '#47234a', '#2f4a74', '#2c1b42'][t], sh = o => H(Object.assign({ sheen: M.sheen * 0.7, bevel: 2 }, o)), n = t === 0 ? 5 : 4, step = t === 0 ? 3.7 : 4.6;
      p.poly([[9, 5], [23, 5], [26, 13], [24, 28], [16, 30], [8, 28], [6, 13]], vest, H({ bevel: 4 })); p.ellipse(16, 5.4, 4.4, 2.6, M.dark, FLAT);
      p.mirror(16, () => { for (let i = 0; i < n; i++) p.tube([[15.4, 10.6 + i * step], [10, 8.6 + i * step], [4.8 + i * 0.5, 12 + i * step], [6.6 + i * 0.6, 15.4 + i * step]], t === 0 ? 1.2 : 1.7, 0.8, m, sh()); });
      p.limb(16, 9, 16, 27, 1.8, 1.3, m, sh({ bevel: 2 })); 
      p.mirror(16, () => { if (t === 2) p.poly([[8, 9], [1, 11], [3, 4], [10, 5]], m, sh({ light: 0.2 })); else if (t === 3) p.ellipse(6, 7.6, 4.4, 3.4, m, sh({ bevel: 3 })); else if (t === 6) p.poly([[8, 10], [0, 2], [11, 5]], m, sh({ light: 0.3, sheen: 1 })); else if (t === 7) p.tube([[8, 8], [3.8, 6], [3, 2]], 2.4, 0.5, M.metal, B); else p.tube([[13, 7], [8, 5], [4, 7]], 1.6, 1.4, m, sh()); });
      if (t === 0) { p.line([[8, 5], [7, 1]], 1, '#94835f'); p.line([[24, 5], [25, 1]], 1, '#94835f'); }
      if (t === 1) for (const y of [12, 21]) p.px(15, y, '#e0e2e6', 2, 2);
      if (t === 3) p.ellipse(16, 13, 2.4, 2.4, M.trim, H({ bevel: 2 }));
      if (t === 4) { p.ellipse(16, 11.6, 3.6, 3.6, m, B); p.px(14, 11, M.dark, 1, 2); p.px(17, 11, M.dark, 1, 2); }
      if (t === 5) { p.poly([[16, 13], [20, 17.6], [16, 24], [12, 17.6]], M.gem, H({ sheen: 1 })); p.px(14, 16, '#ffb0b8', 2, 1); }
      if (t === 6) p.glow(16, 17, 1.5, M.glow, 7); if (t === 7) { p.glow(16, 17.4, 2.6, M.glow, 8); p.glowPath('#1a0c28', g => g.rect(15.5, 15.4, 1, 4)); }
    } },
    gloves_claws: { over: { slot: 'gloves', type: 'gloves_leather', base: 'gloves_leather' }, draw(p, t, M) {
      const m = t === 0 ? '#c8bab0' : M.metal, long = [6, 7, 7.6, 7.6, 7, 7.8, 8, 7][t];
      p.with({ rot: 0.16, ox: 16, oy: 16, sx: 0.94, sy: 0.94 }, () => {
        [[8.2, 9], [12.6, 6.6], [17, 6.4], [21.2, 8.4]].forEach(([x, y], i) => { if (t === 0) { p.poly([[x - 1.2, y + 2], [x + (i % 2 ? 0.8 : -0.8), y - long], [x + 1.4, y + 2]], m, H({ bevel: 0, light: 0.2 })); p.rect(x - 2, y + 1, 4.2, 1.8, '#7a5040', H({ bevel: 1 })); } else if (t === 4 || t === 7) p.tube([[x, y + 3], [x + 0.4, y - 2], [x - 2.4, y - long + 1]], 2, 0.5, m, H({ bevel: 2, light: 0.25 })); else p.poly([[x - 1.9, y + 3], [x - 1.4, y - long * 0.4], [x - 1, y - long + 1], [x + 1, y - long * 0.4], [x + 1.9, y + 3]], m, H({ bevel: 1, sheen: M.sheen, light: 0.3 })); });
        if (t) { p.poly([[6.6, 12], [23, 11.4], [23, 15], [7, 15.6]], t === 5 ? M.trim : M.trim, H({ bevel: 2, sheen: M.sheen * 0.6 })); for (const x of [9, 13, 17, 20.6]) p.px(x, 13, STUD[t], 1, 1); }
        if (t === 5) p.ellipse(15, 18.6, 2, 2, M.gem, H({ sheen: 1, bevel: 2 })); if (t === 6) p.glow(15, 13.4, 1, M.glow, 5); if (t === 7) for (const x of [9, 13, 17, 21]) p.glow(x, 13.4, 0.7, M.glow, 3);
      });
    } },
    boots_spurs: { over: { slot: 'boots', type: 'boots_leather', base: 'boots_leather' }, draw(p, t, M) {
      const m = M.metal, x = 6.4, y = 24, r = [3, 3.4, 4, 4.4, 4.2, 4.4, 5, 4.6][t], n = t === 1 ? 6 : t === 6 ? 5 : 8;
      p.tube([[17, 20.4], [11, 22.4], [x + 1, y]], 1.3, 1.1, t === 0 ? M.wrap : M.trim, H({ bevel: 1, light: 0.2 }));
      for (let i = 0; i < n; i++) { const a = i / n * 6.283 + 0.2, c = Math.cos(a), s = Math.sin(a); p.poly([[x + c * 1.2 - s * 1.2, y + s * 1.2 + c * 1.2], [x + c * r, y + s * r], [x + c * 1.2 + s * 1.2, y + s * 1.2 - c * 1.2]], m, H({ bevel: 1, sheen: M.sheen, light: 0.25 })); }
      p.ellipse(x, y, 1.7, 1.7, t === 5 ? M.gem : M.trim, H({ bevel: 1 })); p.rect(15, 18.4, 8, 3, t === 0 ? M.wrap : M.trim, H({ bevel: 1 })); p.rect(18, 18, 3.4, 3.6, m, H({ bevel: 1, sheen: M.sheen }));
      if (t >= 6) p.glow(x, y, 0.9, M.glow, 4); if (t === 0) for (const q of [18, 22, 26]) p.px(q, 27, '#c2b8a8', 1, 2);
    } },
    bandolier: { draw(p, t, M) {
      const strap = ['#8a7450', M.wrap, '#5f4030', '#7a4a34', M.wrap, M.wood, M.trim, M.trim][t], m = M.metal, L = [['#8fae5a'], ['#c97a3a'], ['#d8344e', '#5a9ad0'], ['#63d3b4', '#e0a03a'], ['#c9504a', '#e8dcbc'], ['#d8344e', '#ffd23a', '#7a58c8'], ['#9df6ff', '#d8f8ff'], ['#c874ff', '#8a4ad8']][t];
      p.part(strap, g => { g.lineWidth = 7; g.moveTo(5, 5.6); g.quadraticCurveTo(12.4, 20, 27, 26.6); g.stroke(); return 'stroked'; }, H({ bevel: 3, tex: t === 0 ? rough : null })); p.part(darker(strap, 0.4), g => { g.lineWidth = 1; g.moveTo(3.4, 8.4); g.quadraticCurveTo(11.4, 23, 26, 29.4); g.stroke(); return 'stroked'; }, Object.assign({ clip: true }, FLAT));
      [[6.2, 9.4, 0.62], [11.4, 15.8, 0.5], [18, 20.8, 0.4], [25, 24.4, 0.3]].forEach(([x, y, rot], i) => p.with({ x, y, rot: rot + 0.1 }, () => {
        const c = L[i % L.length], big = t === 5 || t === 7;
        if (t === 1) { p.rect(-2.6, -6, 5.2, 11, m, H({ bevel: 2 })); p.rect(-2.6, -6, 5.2, 2.4, M.trim, H({ bevel: 1 })); p.rect(-0.6, -9, 1.2, 3, '#e8dcbc', FLAT); return; }
        if (t === 4) { p.limb(0, -4, 0, 5, 1.8, 1.8, m, H({ bevel: 2 })); for (const s of [-1, 1]) { p.ellipse(s * 1.4, -5, 1.6, 1.6, m, H({ bevel: 1 })); } p.rect(-1.2, -1, 2.6, 4.6, c, FLAT); return; }
        if (t === 6) { p.poly([[-2.8, -4], [0, -10], [2.8, -4], [1.8, 6], [-1.8, 6]], M.metal, H({ bevel: 1, sheen: 1, light: 0.2 })); p.glow(0, 0, 1, M.glow, 3); return; }
        p.rect(-1.4, -8.4, 2.8, 4, c, H({ bevel: 1, light: 0.3 })); p.rect(-1.8, -10, 3.6, 2.2, t === 5 ? m : '#b98e5c', H({ bevel: 1 })); if (big) p.ellipse(0, 0.6, 3.6, 4.6, c, H({ bevel: 3, sheen: 1 })); else p.rect(-2.6, -5, 5.2, 10, c, H({ bevel: 2, sheen: 0.9 })); p.rect(-1.4, -2.6, 1, 4, '#fff8e6', FLAT); if (t === 7) p.glow(0.4, 1, 1.1, M.glow, 4); if (t === 0 && i === 2) p.rect(-2.6, 0, 5.2, 3, '#e8dcbc', FLAT);
      }));
      p.part(strap, g => { g.lineWidth = 2.4; g.moveTo(4.6, 11.6); g.quadraticCurveTo(13, 24.6, 25, 28.8); g.stroke(); return 'stroked'; }, H({ bevel: 1, light: 0.15 })); if (t > 1) for (const [x, y] of [[8.6, 17.8], [15.4, 23.6], [22.4, 28]]) p.ellipse(x, y, 1.3, 1.3, STUD[t], H({ bevel: 1 }));
    } },
    vial: { draw(p, t, M) {
      cord(p, t, M); const m = M.metal, L = ['#8f9a5a', '#7a8fa0', '#c22a3e', '#7ac04a', '#f0a09a', '#9a3ad0', '#9df6ff', '#c874ff'][t], y = 22;
      if (t === 3) p.tube([[10, 30], [6, 24], [12, 20], [22, 24], [26, 19], [20, 15]], 1.5, 0.9, M.trim, B);
      p.rect(13.6, 13, 4.8, 3, t === 0 ? '#b98e5c' : m, H({ bevel: 1, sheen: M.sheen }));
      const body = t === 5 ? [[14, 16], [18, 16], [23, 21], [21, 27], [16, 30], [11, 27], [9, 21]] : t === 6 ? [[14, 16], [18, 16], [21, 21], [16, 30.6], [11, 21]] : t === 4 ? [[13, 16], [19, 16], [19, 28], [16, 30], [13, 28]] : [[14, 16], [18, 16], [20, 19], [21, 29], [11, 29], [12, 19]];
      p.poly(body, K.mix(L, '#e8f0f0', 0.42), H({ bevel: 3, sheen: 1 })); p.poly([[11.6, 22], [20.4, 22], [20.4, 28], [16, 30], [11.6, 28]], L, H({ bevel: 2, sheen: 0.6, clip: true })); p.rect(12.6, 18, 1.2, 7, '#fffaf0', H({ bevel: 0, clip: true }));
      if (t === 1) { p.rect(10.6, 17, 11, 2, m, H({ bevel: 1 })); p.rect(10.6, 27, 11, 2.6, m, H({ bevel: 1 })); } if (t === 2) { p.poly([[10.6, 28], [21.4, 28], [20, 30.4], [12, 30.4]], m, H({ bevel: 1, sheen: 0.6 })); p.mirror(16, () => p.line([[11, 17], [11, 29]], 1, m)); }
      if (t === 4) { p.mirror(16, () => { p.ellipse(13.4, 16.6, 2.2, 2, m, B); p.ellipse(13.4, 29.4, 2.2, 2, m, B); }); } if (t === 5) { p.mirror(16, () => p.tube([[15, 15], [8, 18], [8, 25], [14, 29.6]], 1.2, 0.9, m, H({ bevel: 1, sheen: 0.8 }))); p.ellipse(16, 14, 1.8, 1.8, M.gem, B); }
      if (t === 7) p.mirror(16, () => p.tube([[14, 15], [8, 19], [10, 27], [15, 31]], 1.7, 0.5, m, B)); if (t >= 6) p.glow(16, y + 2, 1.6, M.glow, 7); if (t === 0) p.rect(12, 23, 7, 3, '#e8dcbc', H({ bevel: 0, clip: true }));
    } },
    key: { draw(p, t, M) {
      cord(p, t, M, 11); const m = M.metal, sh = o => H(Object.assign({ sheen: M.sheen, bevel: 2 }, o)), rod = 1.6, bow = (r, w, c) => p.part(c || m, g => { g.lineWidth = w; g.ellipse(16, 13.6, r, r, 0, 0, 7); g.stroke(); return 'stroked'; }, sh());
      if (t === 0) { p.tube([[16, 18], [17, 23], [15.4, 30]], 1.5, 1.3, m, sh()); bow(3.6, 2.4); p.rect(16, 26, 5, 2, m, sh({ bevel: 1 })); p.rect(16, 29, 3.4, 2, m, sh({ bevel: 1 })); p.px(17, 21, '#a85c34', 1, 3); return; }
      p.limb(16, 17, 16, 30, rod, rod, t === 4 ? BONE : m, sh());
      if (t === 4) { p.ellipse(16, 12.6, 5, 5, m, B); p.ellipse(14, 12.6, 1.5, 1.7, M.dark, FLAT); p.ellipse(18, 12.6, 1.5, 1.7, M.dark, FLAT); p.rect(14, 16.4, 4, 2.4, m, FLAT); p.px(15, 17, M.dark, 1, 2); p.px(17, 17, M.dark, 1, 2); for (const y of [21, 25]) p.ellipse(16, y, 2.4, 1.6, m, H({ bevel: 1 })); }
      else if (t === 6) { p.poly([[16, 6], [22, 12.6], [16, 19], [10, 12.6]], m, sh({ sheen: 1 })); p.poly([[16, 6], [16, 19], [10, 12.6]], m, H({ bevel: 0, light: 0.8 })); p.glow(16, 12.6, 1.2, M.glow, 6); }
      else if (t === 7) { p.mirror(16, () => p.tube([[16, 18], [9.6, 16], [9, 9], [14, 6]], 1.8, 0.5, m, B)); p.glow(16, 12.4, 2, M.glow, 7); p.glowPath('#1a0c28', g => g.rect(15.5, 10.6, 1, 3.6)); }
      else if (t === 5) { p.mirror(16, () => { p.part(m, g => { g.lineWidth = 2; g.ellipse(12, 13, 3.6, 3.6, 0, 0, 7); g.stroke(); return 'stroked'; }, sh()); }); p.part(m, g => { g.lineWidth = 2; g.ellipse(16, 8.6, 2.6, 2.6, 0, 0, 7); g.stroke(); return 'stroked'; }, sh()); p.ellipse(16, 13.6, 2.2, 2.2, M.gem, H({ sheen: 1, bevel: 2 })); }
      else { bow(t === 3 ? 4.8 : 4.6, t === 3 ? 2.8 : 2.4); if (t === 2) { p.rect(15.2, 9, 1.8, 9, m, sh({ bevel: 1 })); p.rect(11.6, 12.8, 9, 1.8, m, sh({ bevel: 1 })); } if (t === 3) p.ellipse(16, 13.6, 1.8, 1.8, M.trim, B); p.limb(13.6, 19.4, 18.4, 19.4, 1.2, 1.2, M.trim, B); }
      const bits = [[25, 6], [28.4, 4.6]]; for (const [y, w] of bits) p.rect(17, y - 0.6, w, 2.4, t === 4 ? BONE : m, sh({ bevel: 1 })); if (t === 5 || t === 7 || t === 3) p.rect(21, 24, 2, 5, m, sh({ bevel: 1 }));
    } },
    coil: { draw(p, t, M) {
      const m = t === 0 ? '#a07a5a' : M.metal, th = [1.1, 1.7, 1.7, 1.9, 2.1, 2.1, 1.8, 1.9][t], sh = o => H(Object.assign({ sheen: M.sheen, bevel: 2 }, o)), arc = (y, k) => [[7, y], [10, y - 5.6 * k], [16, y - 7.4 * k], [22, y - 5.6 * k], [25, y]], fr = y => [[7, y], [10, y + 4.4], [16, y + 6], [22, y + 4.4], [25, y - 3]];
      for (const y of [22, 17.6, 13]) p.tube(arc(y, 0.8), th * 0.9, th * 0.9, darker(m, 0.4), H({ bevel: 1 })); for (const y of [22.6, 18, 13.4]) p.tube(fr(y), th, th, t === 3 && y === 18 ? M.trim : m, sh(t === 4 ? { tex: (x) => (x % 4 ? 0.3 : -1.4) } : null));
      if (t === 0) { p.tube([[25, 10], [28, 6], [26, 3]], 1, 0.5, m, B); p.tube([[7, 23], [4, 27], [6, 30]], 1, 0.5, m, B); }
      if (t === 1 || t === 2) { p.ellipse(25, 10, 2.2, 2.2, m, sh()); p.ellipse(7, 23, 2.2, 2.2, m, sh()); if (t === 2) p.ellipse(16, 8.4, 2.6, 2.6, M.gem, H({ sheen: 1 })); }
      if (t === 3) p.ellipse(16, 24, 2.6, 2.6, M.trim, B); if (t === 4) { p.ellipse(25, 9, 3.4, 3.2, m, B); p.px(24, 8, M.dark, 1, 2); p.px(26, 8, M.dark, 1, 2); }
      if (t === 5) { p.poly([[21, 11], [22, 5], [27, 3], [30, 7], [27, 11]], m, sh()); p.px(26, 6, M.gem, 2, 2); p.line([[29, 5], [31, 3]], 1, M.gem); p.tube([[7, 23], [4, 27], [8, 30]], 1.7, 0.4, m, sh()); }
      if (t === 6) for (const [x, y, l] of [[8, 11, 7], [16, 9, 8], [24, 9, 8]]) p.poly([[x - 2, y + 2], [x + (x - 16) * 0.2, y - l], [x + 2, y + 2]], m, H({ sheen: 1, bevel: 1, light: 0.3 })); if (t === 6) p.glow(16, 22, 1, M.glow, 5);
      if (t === 7) { p.mirror(16, () => p.tube([[24, 12], [28, 8], [25, 3]], 1.6, 0.4, m, B)); p.glow(16, 6.6, 1.8, M.glow, 7); p.glowPath(M.glow, g => { g.rect(11, 22, 2, 1); g.rect(16, 23.4, 2, 1); g.rect(20, 21, 2, 1); }); }
    } }
  };
  function cord(p, t, M, y) { y = y || 13; p.part(['#a5946c', M.metal, M.metal, M.metal, '#94363a', M.metal, M.trim, M.wrap][t], g => { g.lineWidth = t === 0 || t === 4 ? 1.6 : 2; for (const s of [-1, 1]) { g.moveTo(16, y); g.bezierCurveTo(16 + s * 5, y - 2, 16 + s * 13.4, y * 0.72, 16 + s * 11, 4.8); g.quadraticCurveTo(16 + s * 8, 2.8, 16, 2.8); } g.stroke(); return 'stroked'; }, H({ bevel: 1, tex: t === 0 || t === 4 ? null : (a, b) => ((a + b) % 3 ? 0.8 : -1.6) })); }

  /* ================= inventory icons ================= */
  /* on the diagonal: [middle along, zoom, haft squeeze, shift across] */
  const FIT = { scythe: [13, 0.94, 0.46, 6.4], flail: [9.3, 1.01, 0.68, -4.2], crossbow: [8.6, 0.98, 0.9, 0], wand: [7.6, 1.18, 1, 0], censer: [13.2, 1, 0.48, 3.3, -1], bell: [8, 1.14, 0.8, 0], pickaxe: [13.4, 0.96, 0.55, 0], cleaver: [8.2, 1.12, 0.86, 2.2], hook: [8.4, 1.1, 1, 2.4] };
  /* and where one metal is so much larger than the others that it would not fit */
  const FITS = { scythe7: [15, 0.92, 0.42, 6.4], bell6: [13.4, 0.96, 0.72, 0] }; for (const t of [1, 2, 3, 4, 5, 7]) FITS['bell' + t] = [12, 1.02, 0.74, 0];
  Object.assign(MD.WeaponArt.FIT, FIT); const mine = kind => !!(FIT[kind] || ART[kind]);
  const old = Object.assign({}, MD.Icons), gearCache = {}, itemCache = {}, hexA = (c, v) => 'rgba(' + K.hex(c).map(Math.round).join(',') + ',' + v + ')';
  const kindOf = it => (it && (it.slot === 'offhand' ? it.type !== 'dagger' : true) && mine(it.type) ? it.type : it && !it.type && mine(it.base) ? it.base : null);
  const enlarge = (src, w, near) => { const c = K.cv(w, w, near), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, w, w); return c; };
  function gearSprite(kind, t) {
    const key = kind + t; if (gearCache[key]) return gearCache[key];
    let s;
    if (FIT[kind]) {
      const [mid, z, sq, dv, turn] = FITS[key] || FIT[kind], at = u => (u < 10 ? 10 - (10 - u) * sq : u) - mid, c = Math.SQRT1_2, wide = 1.05 * (turn || 1); frameNow = 'icon';
      s = K.draw(FRAME, FRAME, p => MD.WeaponArt.draw(p, kind, t, (u, v) => [16 + (at(u) + (v + dv) * wide) * c * z, 16 + ((v + dv) * wide - at(u)) * c * z, z], false));
    } else {
      s = K.draw(FRAME, FRAME, p => ART[kind].draw(p, t, MATS[t]));
      if (ART[kind].over) {                                          // lay it over the plain piece
        const b = old.itemSprite(Object.assign({ tier: t }, ART[kind].over)), c = K.cv(FRAME, FRAME), g = K.cv(FRAME, FRAME), x = c.getContext('2d'), y = g.getContext('2d');
        x.drawImage(b.color, 0, 0); x.drawImage(s.color, 0, 0); y.drawImage(b.glow, 0, 0); y.globalCompositeOperation = 'destination-out'; y.drawImage(s.color, 0, 0); y.globalCompositeOperation = 'source-over'; y.drawImage(s.glow, 0, 0); s = { w: FRAME, h: FRAME, color: c, glow: g };
      }
    }
    return gearCache[key] = s;
  }
  /* rarity trim, as icons.js does it: haze and halo behind, brackets and glints in front */
  function itemCanvas(it) {
    const kind = kindOf(it); if (!kind) return old.itemCanvas(it);
    const t = old.itemTier(it), r = MD.clamp(it.rarity | 0, 0, 4), uq = !!it.unique, key = [kind, t, r, uq, MD.RARITIES[r].color].join('/'); if (itemCache[key]) return itemCache[key];
    const s = gearSprite(kind, t), c = K.cv(FRAME, FRAME), x = c.getContext('2d'), a = v => hexA(MD.RARITIES[r].color, v);
    if (r || uq) { const g = x.createRadialGradient(16, 17, 2, 16, 17, 17); g.addColorStop(0, a(0.16 + r * 0.07)); g.addColorStop(1, a(0)); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }
    if (uq) {
      const d = s.color.getContext('2d').getImageData(0, 0, 32, 32).data, on = (i, j) => i >= 0 && j >= 0 && i < 32 && j < 32 && d[(j * 32 + i) * 4 + 3];
      const near = (i, j, q) => { for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) if (u * u + v * v <= q * q && on(i + u, j + v)) return true; return false; };
      for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) if (!on(i, j)) { if (near(i, j, 1)) { x.fillStyle = a(0.95); x.fillRect(i, j, 1, 1); } else if (near(i, j, 2)) { x.fillStyle = a(0.4); x.fillRect(i, j, 1, 1); } }
    }
    x.drawImage(s.color, 0, 0); x.drawImage(s.glow, 0, 0);
    const len = r ? 2 + r : 0; x.fillStyle = a(0.95);
    if (len) for (const [i, j, sx, sy] of [[0, 0, 1, 1], [31, 0, -1, 1], [0, 31, 1, -1], [31, 31, -1, -1]]) { if (r < 3 && (i > 0) !== (j > 0)) continue; for (let k = 0; k < len; k++) { x.fillRect(i + sx * k, j, 1, 1); x.fillRect(i, j + sy * k, 1, 1); } }
    if (r >= 2 || uq) {
      const star = (i, j, q) => { x.fillStyle = a(0.9); for (let k = 1; k <= q; k++) { x.fillRect(i - k, j, 1, 1); x.fillRect(i + k, j, 1, 1); x.fillRect(i, j - k, 1, 1); x.fillRect(i, j + k, 1, 1); } x.fillStyle = '#fffaf0'; x.fillRect(i, j, 1, 1); if (q > 1) { x.fillRect(i - 1, j, 1, 1); x.fillRect(i + 1, j, 1, 1); x.fillRect(i, j - 1, 1, 1); x.fillRect(i, j + 1, 1, 1); } };
      const spot = FIT[kind] ? [[23, 7], [8, 9], [26, 24]] : [[25, 7], [6, 22], [26, 26]]; star(spot[0][0], spot[0][1], r >= 3 || uq ? 3 : 2); if (r >= 4 || uq) star(spot[1][0], spot[1][1], 2); if (uq) star(spot[2][0], spot[2][1], 1);
    }
    return itemCache[key] = c;
  }

  /* ================= 20x20 glyphs for the weapon bases ================= */
  const N = 20, RAD = Math.PI / 180;
  const E = (cx, cy, r) => (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
  const Y = (...p) => (x, y) => { let a = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) a = !a; return a; };
  const Ln = (x1, y1, x2, y2, w1, w2) => { w2 = w2 == null ? w1 : w2; const dx = x2 - x1, dy = y2 - y1, q = dx * dx + dy * dy || 1; return (x, y) => { const t = MD.clamp(((x - x1) * dx + (y - y1) * dy) / q, 0, 1); return Math.hypot(x - x1 - dx * t, y - y1 - dy * t) <= (w1 + (w2 - w1) * t) / 2; }; };
  const Arc = (cx, cy, r, w, a0, a1) => (x, y) => { if (Math.abs(Math.hypot(x - cx, y - cy) - r) > w / 2) return false; let a = Math.atan2(y - cy, x - cx) / RAD; while (a < a0) a += 360; return a <= a1; };
  const T = (ox, oy, deg, ...p) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), o = []; for (let i = 0; i < p.length; i += 2) o.push(ox + p[i] * c - p[i + 1] * s, oy + p[i] * s + p[i + 1] * c); return Y(...o); };
  const Un = (...f) => (x, y) => f.some(g => g(x, y));
  function Glyph() { this.t = new Uint8Array(N * N); }
  Glyph.prototype = {
    add(f, gap) {
      const m = (x, y) => x >= 0 && y >= 0 && x < N && y < N && f(x + 0.5, y + 0.5);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (!m(x, y)) { if (gap !== false && (m(x - 1, y) || m(x + 1, y) || m(x, y - 1) || m(x, y + 1))) this.t[i] = 0; continue; } const lit = !m(x - 1, y) || !m(x, y - 1), dim = !m(x + 1, y) || !m(x, y + 1); this.t[i] = lit && !dim ? 3 : dim && !lit ? 1 : 2; }
      return this;
    },
    fill(f, tone) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (f(x + 0.5, y + 0.5)) this.t[y * N + x] = tone; return this; }
  };
  const G = {
    scythe: g => g.add(Ln(5.4, 19, 15, 3, 2.4)).add(Ln(8.6, 12.6, 12, 14.4, 2), false).add(Y(19.4, 1.4, 14, 0.4, 7, 1, 2.4, 3.6, 0.2, 8.6, 5, 6.4, 10, 5.4, 15, 6, 19, 5.4)),
    flail: g => g.add(Ln(3.6, 18.6, 7, 4, 2.6)).add(E(9.6, 2.4, 1.5)).add(E(12.8, 3.4, 1.5)).add((() => { const s = []; for (let a = 0; a < 360; a += 45) s.push(T(14, 12, a, 3, -1.5, 5.9, 0, 3, 1.5)); return Un(E(14, 12, 4), ...s); })()).fill(E(14.6, 12.6, 2.4), 2),
    crossbow: g => g.add(Un(Arc(10, 11.4, 9, 2.6, -168, -12))).add(Un(Ln(1.4, 10.4, 10, 13, 1), Ln(18.6, 10.4, 10, 13, 1))).add(Un(Ln(10, 6, 10, 18.6, 3), Ln(10, 17.6, 12.4, 18.4, 2))).add(Y(10, 0, 12.4, 4.6, 7.6, 4.6)),
    wand: g => g.add(Ln(2.8, 17.2, 7, 13, 3)).add(Ln(8, 12, 12.4, 7.6, 1.9)).add(Un(T(14.6, 5.4, 0, 5.2, 0, 1.3, 1.3, 0, 5.2, -1.3, 1.3, -5.2, 0, -1.3, -1.3, 0, -5.2, 1.3, -1.3))).fill(E(14.6, 5.4, 1.2), 3).add(E(6.2, 5.4, 1)).add(E(17.4, 13, 1)),
    censer: g => g.add(Un(Ln(10, 1.4, 3.6, 10, 1.2), Ln(10, 1.4, 16.4, 10, 1.2), Ln(10, 1.4, 10, 8, 1.2)), false).add(E(10, 1.6, 1.6), false).add(Y(2.4, 10, 17.6, 10, 16, 14.4, 12.6, 16.8, 7.4, 16.8, 4, 14.4)).add(Y(8, 17, 12, 17, 13.6, 19.4, 6.4, 19.4)),
    bell: g => g.add(Un(Ln(10, 1.6, 10, 5.6, 2.4), E(10, 1.8, 1.7))).add(E(10, 17.4, 2)).add(Y(8, 5.4, 12, 5.4, 14.2, 8, 14.8, 12.4, 17.6, 15.4, 17.6, 16.6, 2.4, 16.6, 2.4, 15.4, 5.2, 12.4, 5.8, 8)).fill(Y(3, 14, 17, 14, 17, 14.9, 3, 14.9), 1).fill(Ln(8, 8, 7.4, 12.4, 1.2), 3),
    pickaxe: g => g.add(Ln(3, 18.4, 13.4, 5.4, 2.4)).add(Un(Y(2.6, 3.4, 8, 1.2, 13.4, 2.4, 17.4, 6.4, 18.8, 11.8, 17.6, 17.2, 16.4, 12, 14, 8.4, 10.8, 5.8, 7.6, 4.2))).add(T(13.6, 5.6, -51, -2.4, -2, 2.6, -2, 2.6, 2, -2.4, 2)),
    cleaver: g => g.add(Ln(2.6, 17.4, 7, 13, 3)).add(Y(6, 11.6, 3.4, 8.6, 12.6, 0.8, 19.2, 7, 10.6, 15.4, 8.6, 14)).fill(Ln(4.4, 8.6, 12.6, 1.8, 1.2), 3).fill(E(15.4, 7, 1.2), 0)
  };
  const DARK = [38, 22, 32], PALE = [255, 248, 232], pix = {}, urls = {};
  const okColor = c => (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : typeof c === 'string' && /^#[0-9a-f]{3}$/i.test(c) ? '#' + c.slice(1).replace(/./g, '$&$&') : '#efe3cf');
  function glyph(id, color, near) {
    if (!pix[id]) { const g = new Glyph(); G[id](g); pix[id] = g.t; }
    const t = pix[id], c = K.cv(N, N, near), x = c.getContext('2d'), im = x.createImageData(N, N), tn = [null, K.mix(color, DARK, 0.48), K.hex(color), K.mix(color, PALE, 0.55)];
    for (let i = 0; i < t.length; i++) if (t[i]) { const v = tn[t[i]]; im.data[i * 4] = v[0]; im.data[i * 4 + 1] = v[1]; im.data[i * 4 + 2] = v[2]; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); return c;
  }

  Object.assign(MD.Icons, {
    has: id => !!G[id] || old.has(id),
    canvas: (id, size, color) => (G[id] ? enlarge(glyph(id, okColor(color)), size || N) : old.canvas.call(MD.Icons, id, size, color)),
    url(id, color, scale) { if (!G[id]) return old.url.call(MD.Icons, id, color, scale); color = okColor(color); const k = id + color + (scale || 1); return urls[k] || (urls[k] = (scale > 1 ? enlarge(glyph(id, color, true), N * scale, true) : glyph(id, color, true)).toDataURL()); },
    itemKind: it => kindOf(it) || old.itemKind(it),
    itemCanvas,
    itemSprite: it => { const k = kindOf(it); return k ? gearSprite(k, old.itemTier(it)) : old.itemSprite(it); },
    itemPaint(it) { const k = kindOf(it), t = old.itemTier(it); if (!k) return old.itemPaint(it); if (!ART[k]) return null; const b = ART[k].over && old.itemPaint(Object.assign({ tier: t }, ART[k].over)); return p => { if (b) b(p); ART[k].draw(p, t, MATS[t]); }; },
    item(it) { if (!kindOf(it)) return old.item.call(MD.Icons, it); const c = itemCanvas(it); return c.url || (c.url = c.toDataURL()); },
    itemHtml(it, o) {
      if (!kindOf(it)) return old.itemHtml.call(MD.Icons, it, o);
      o = o || {}; const s = o.size || 32, k = s * (root.devicePixelRatio || 1) / FRAME, even = k >= 1 && Math.abs(k - Math.round(k)) < 0.01, c = itemCanvas(it), src = even ? this.item(it) : c.big || (c.big = enlarge(c, FRAME * 4).toDataURL());
      return '<img class="ico-item' + (o.cls ? ' ' + o.cls : '') + '" src="' + src + '" width="' + s + '" height="' + s + '" alt="" draggable="false"' + (even ? ' style="image-rendering:pixelated"' : '') + '>';
    }
  });

  /* ================= first person =================
     The same hand, coat and camera as props.js, which keeps its own to itself. */
  const GLOVE = '#7d5539', GLOVE_D = '#5d3c2b', COAT = '#4a4058', GOLD = '#dcae4e';
  function fist(p, x, y, rot, s) {
    p.with({ x, y, rot, sx: s, sy: s }, () => {
      p.blob([[2, -23], [15, -23], [24, -10], [25, 8], [18, 21], [2, 23]], GLOVE_D, { bevel: 8, tex: cloth });
      for (let i = 3; i >= 0; i--) { const v = -16.4 + i * 10.8, l = [-12, -13.4, -12.6, -10][i]; p.limb(6, v, l, v + 0.8, 5.9, 5.7, GLOVE, { bevel: 5, tex: cloth, dark: i * 0.07 }); p.line([[l + 6.4, v - 4], [l + 5.6, v + 4]], 1, darker(GLOVE, 0.45)); }
      p.blob([[12, -8], [24, -8], [28, 6], [22, 20], [12, 21], [7, 8]], GLOVE, { bevel: 9, tex: cloth });
      p.limb(18, 3, 10, -12, 8.2, 6.4, GLOVE, { bevel: 6, tex: cloth, light: 0.08 }); p.limb(10, -12, -5, -14.6, 6.6, 5.4, GLOVE, { bevel: 5, tex: cloth, light: 0.14 });
      p.line([[8, -17.4], [11.4, -8.6]], 1, darker(GLOVE, 0.4)); p.line([[23, -4], [19, 7], [20, 17]], 1, '#b98a5c', { alpha: 0.7 }); p.rect(15, 8, 7, 7, '#8f6a4c', { bevel: 1, edge: false }); for (const [a, b] of [[14, 9], [14, 13], [22, 8], [22, 13]]) p.px(a, b, '#d9b98a');
    });
  }
  function sleeve(p, x, y, tx, ty, r1, r2) {
    const a = Math.atan2(ty - y, tx - x), c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + c * u - s * v, y + s * u + c * v], len = Math.hypot(tx - x, ty - y);
    p.poly([at(6, -r1), at(len, -r2), at(len, r2), at(6, r1)], COAT, { bevel: 13, tex: (i, j) => Math.sin((i * c + j * s) * 0.32 + n1(i >> 2, j >> 2)) * 0.45 });
    p.poly([at(2, -r1 - 2.4), at(13, -r1 - 4), at(13, r1 + 4), at(2, r1 + 2.4)], '#5d5170', { bevel: 6, light: 0.1 }); p.line([at(4.6, -r1 - 1), at(4.6, r1 + 1)], 1, '#8a7da0'); const b = at(17, -r1 * 0.2); p.ellipse(b[0], b[1], 2, 2, GOLD, { bevel: 2 });
  }
  const HOLD = { x: 104, y: 112, dx: -0.4, dy: -0.917, k: 0.0125, s: 4.5, fs: 0.84 }, SLASH = { x: 98, y: 98, dx: -0.95, dy: -0.31, k: 0.021, s: 4.6, fs: 0.92 }, THRUST = { x: 88, y: 92, dx: -0.44, dy: -0.898, k: 0.036, s: 5.2, fs: 0.98 };
  /* tip: where sparks and light start. hold / swing override the shared poses. */
  const POSE = {
    scythe: { grip: -3, tip: [22, -10], s: 1 }, flail: { grip: -3, tip: [24, -2], swing: Object.assign({}, SLASH, { k: 0.015, x: 103 }) }, censer: { grip: -3, tip: [20, -8], swing: Object.assign({}, SLASH, { k: 0.03, x: 104 }) }, pickaxe: { grip: -3, head: [15, 21, 1.12], tip: [21, -10] },
    bell: { grip: -2.4, s: 1.04, tip: [21, 0] }, cleaver: { grip: -2.2, s: 1.24, tip: [15, -5] },
    wand: { grip: -2, s: 1.12, tip: [18, 0], swing: Object.assign({}, THRUST, { k: 0.024, y: 98 }) },
    crossbow: { grip: -3, s: 1.2, tip: [21, 0], hold: Object.assign({}, HOLD, { k: 0.024 }), swing: Object.assign({}, THRUST, { k: 0.03, y: 100, x: 94 }) }
  };
  function project(o, grip, mul, head) {
    const S = o.s * (mul || 1), px = -o.dy, py = o.dx;
    return (u, v) => { if (head && u > head[0]) { u = head[1] + (u - head[1]) * head[2]; v *= head[2]; } const t = u - grip, w = 1 / (1 + Math.max(-0.4, o.k * t)); return [o.x + (o.dx * t + px * v) * S * w, o.y + (o.dy * t + py * v) * S * w, S * w]; };
  }
  const cache = {}, memo = (k, fn) => cache[k] || (cache[k] = fn()), P0 = { weapon: MD.Props.weapon, offhand: MD.Props.offhand };
  /* type, or type!name for a piece with a picture of its own (js/gfx/named.js) */
  function weapon(full, tier, frame) {
    const type = String(full).split('!')[0]; if (!POSE[type]) return P0.weapon.call(MD.Props, full, tier, frame);
    const t = MD.clamp(tier | 0, 0, 7); frame = frame === 'swing' ? 'swing' : 'hold';
    return memo('w/' + full + t + frame, () => {
      const P = POSE[type]; let own = null; const o = P[frame] || (frame === 'hold' ? HOLD : SLASH), map = project(o, P.grip, P.s, P.head), s = K.draw(150, 150, p => {
        frameNow = frame; MD.WeaponArt.draw(p, full, t, map, true, frame); frameNow = 'icon'; own = MD.Props.body(p);
        const a = Math.atan2(o.dy, o.dx) + Math.PI / 2, wx = o.x + 17 * Math.cos(a) - 8 * Math.sin(a), wy = o.y + 17 * Math.sin(a) + 8 * Math.cos(a);
        sleeve(p, wx, wy, 162, frame === 'hold' ? 168 : 158, 15 * o.fs, 25); fist(p, o.x, o.y, a, o.fs);
      }), tip = map(P.tip[0], P.tip[1]);
      return Object.assign(s, { scale: 1, anchor: 'br', tip: [tip[0], tip[1]], body: own });
    });
  }
  function offhand(full, tier) {
    const [kind, name] = String(full).split('!'), mine = name && MD.Named && MD.Named.of(name); if (!OBJECTS[kind] && kind !== 'hook') return P0.offhand.call(MD.Props, full, tier);
    const t = MD.clamp(tier == null ? 1 : tier | 0, 0, 7), M = MATS[t];
    return memo('o/' + full + t, () => { let own = null; const s = K.draw(116, 124, p => {
      if (kind === 'hook') {             // the right-hand pose seen in a mirror, knuckles over the crossbar
        const o = { x: 78, y: 88, dx: -0.36, dy: -0.933, k: 0.014, s: 4.3, fs: 0.8 };
        p.flipX(58, () => { MD.WeaponArt.draw(p, full, t, project(o, -4, 1), true); own = MD.Props.body(p); const a = Math.atan2(o.dy, o.dx) + Math.PI / 2; sleeve(p, o.x + 17 * Math.cos(a) - 6 * Math.sin(a), o.y + 17 * Math.sin(a) + 6 * Math.cos(a), 130, 140, 12, 21); fist(p, o.x, o.y, a, o.fs); });
        return;
      }
      const skull = kind === 'skull', x = skull ? 58 : 54, y = skull ? 60 : 56 + (!mine && t > 3 && t < 7 ? 3 : 0), tall = !skull && !mine && t > 3 && t < 7 ? 2.2 : 2.35;
      sleeve(p, 40, 98, -8, 140, 14, 23);
      if (skull) p.blob([[30, 82], [50, 76], [76, 80], [82, 92], [66, 106], [40, 108], [28, 98]], GLOVE_D, { bevel: 8, tex: cloth });                    // open palm
      else p.blob([[34, 78], [54, 74], [70, 80], [70, 100], [54, 108], [36, 104]], GLOVE_D, { bevel: 8, tex: cloth });
      const arm = MD.Props.body(p); p.with({ x, y, rot: skull ? 0.08 : 0.06, sx: skull ? 1.95 : 2.35, sy: skull ? 1.95 : tall }, () => (mine && mine.object ? mine.object(p, true, mine.M) : OBJECTS[kind](p, t, M, true))); own = MD.Props.body(p, arm);
      if (skull) { for (const [a, b, c, d] of [[74, 98, 84, 80], [64, 102, 73, 86], [52, 104, 60, 90]]) { p.limb(a, b, c, d, 6, 5, GLOVE, { bevel: 5, tex: cloth }); p.line([[(a + c) / 2 - 4, (b + d) / 2 - 1], [(a + c) / 2 + 4, (b + d) / 2 + 2]], 1, darker(GLOVE, 0.45)); } p.limb(36, 100, 31, 78, 7, 5.4, GLOVE, { bevel: 5, tex: cloth, light: 0.12 }); }
      else { for (let i = 0; i < 4; i++) { const v = 76 + i * 8.6; p.limb(70, v + 1, 44, v + 3, 5.2, 4.8, GLOVE, { bevel: 5, tex: cloth, dark: i * 0.06 }); p.line([[56, v - 2], [55, v + 6]], 1, darker(GLOVE, 0.45)); } p.limb(38, 100, 40, 76, 7.4, 5.8, GLOVE, { bevel: 5, tex: cloth, light: 0.12 }); p.limb(40, 76, 52, 72, 5.8, 4.8, GLOVE, { bevel: 5, tex: cloth, light: 0.16 }); }
    }); return Object.assign(s, { scale: 1, anchor: 'bl', body: own }); });
  }
  MD.Props.weapon = weapon; MD.Props.offhand = offhand;
  if (MD.Armoury) MD.Armoury.art = { weapons: Object.keys(POSE), kinds: Object.keys(FIT).concat(Object.keys(ART)), glyphs: Object.keys(G) };
})(typeof window !== 'undefined' ? window : globalThis);
