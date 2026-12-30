/* Marrowdeep enemies, biome 29 (The Left Luggage Office). Walls, furniture and meetings are in areas-h.js.
   Every enemy is one function(p, pose). The brushes come from sprites-e.js, which must load first; what the two files share is left on MD.SpriteKit.lug. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit; if (!K || !K.brush) return;
  const { FLAT, CLIP, opt, tex, mottle, strokes, polys, dots, rects, teeth, shag, hem, flame, hand, joint, def, ring, DARK, HOLE, BONE, PI } = K.brush;
  const BRASS = '#e8b84a', OX = '#9a2e36', MUST = '#dca238', ENAMEL = '#2f8f5c', NAVY = '#3a5aa8', CREAM = '#f4e8cc', PAPER = '#f6ead0', STEEL = '#b4bccc', INKR = '#d8364a';
  const dk = (c, t) => K.mix(c, '#140b16', t);

  /* ---------- letters three wide and five high, a few of them wider ---------- */
  const ABC = { A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [7, 4, 5, 5, 7], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [17, 27, 21, 17, 17], N: [9, 13, 11, 9, 9], O: [7, 5, 5, 5, 7], P: [7, 5, 7, 4, 4], Q: [14, 10, 10, 14, 3], R: [6, 5, 6, 5, 5], S: [7, 4, 7, 1, 7], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [17, 17, 21, 27, 17], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2], 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 3, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 8: [7, 5, 7, 5, 7], 7: [7, 1, 1, 2, 2], 9: [7, 5, 7, 1, 7], '.': [0, 0, 0, 0, 2], ' ': [0, 0, 0, 0, 0] };
  const wide = ch => (ch === 'M' || ch === 'W' ? 5 : ch === 'N' || ch === 'Q' ? 4 : ch === ' ' || ch === '.' ? 2 : 3), span = s => [...s].reduce((n, ch) => n + wide(ch) + 1, -1);
  const word = (p, s, x, y, c, k) => { k = k || 1; const l = []; for (const ch of s) { const w = wide(ch); ABC[ch].forEach((r, j) => { for (let b = 0; b < w; b++) if (r >> (w - 1 - b) & 1) l.push([x + b * k, y + j * k, k, k]); }); x += (w + 1) * k; } if (l.length) rects(p, l, c, { clip: true }); };
  /* centred on x */
  const say = (p, s, x, y, c, k) => word(p, s, Math.round(x - span(s) * (k || 1) / 2), y, c, k);

  /* ---------- luggage ---------- */
  const hide = mottle(61, 2, 0.45), weave = (x, y) => ((x + y) % 4 < 2 ? 0.16 : -0.14);
  const tag = (p, x, y, r, c) => p.with({ x, y, rot: r }, () => { p.poly([[-10, -5], [6, -5], [11, 0], [6, 5], [-10, 5]], c || PAPER, { bevel: 1 }); dots(p, [[6.6, 0, 1.3]], '#8a4a30', CLIP); strokes(p, [[[-7, -1.8], [3, -1.8]], [[-7, 1.6], [0, 1.6]]], 1, OX); });
  /* a suitcase seen from the front, standing on x, y. o: rot, straps, stripe, label, brass, handle */
  const bag = (p, x, y, w, h, c, o) => { o = o || {}; p.with({ x, y, rot: o.rot || 0 }, () => {
    if (o.handle !== 0) p.part(dk(c, 0.45), g => { g.lineWidth = 3; g.moveTo(-6, -h + 1); g.lineTo(-6, -h - 4); g.lineTo(6, -h - 4); g.lineTo(6, -h + 1); g.stroke(); return 'stroked'; }, { bevel: 1 });
    p.part(c, g => g.roundRect(-w / 2, -h, w, h, 3), { bevel: 4, tex: o.tex || hide }); strokes(p, [[[-w / 2, -h * 0.72], [w / 2, -h * 0.72]]], 1, dk(c, 0.5));
    if (o.stripe) rects(p, [[-w / 2 + 1, -h * 0.5, w - 2, 3]], o.stripe, { clip: true });
    if (o.straps) for (const s of [-1, 1]) { p.rect(s * w * 0.3 - 2, -h, 4, h, o.straps, { bevel: 1, clip: true }); p.rect(s * w * 0.3 - 3, -h * 0.72 - 2, 6, 5, BRASS, { bevel: 1, sheen: 1 }); }
    for (const s of [-1, 1]) { p.poly([[s * w / 2, -h], [s * (w / 2 - 6), -h], [s * w / 2, -h + 6]], BRASS, { bevel: 1, sheen: 0.8, clip: true }); p.poly([[s * w / 2, 0], [s * (w / 2 - 6), 0], [s * w / 2, -6]], BRASS, { bevel: 1, sheen: 0.8, clip: true }); if (!o.straps) p.rect(s * w * 0.27 - 2, -h * 0.72 - 2, 4, 5, BRASS, { bevel: 1, sheen: 1 }); }
    if (o.label) { p.rect(-6, -h * 0.56, 12, 7, PAPER, { bevel: 1 }); strokes(p, [[[-4, -h * 0.56 + 2.4], [4, -h * 0.56 + 2.4]], [[-4, -h * 0.56 + 4.8], [2, -h * 0.56 + 4.8]]], 1, OX); }
  }); };
  /* a round box, standing on x, y */
  const roundbox = (p, x, y, w, h, c, c2, lid) => p.with({ x, y }, () => { const q = w * 0.12; p.part(c, g => { g.moveTo(-w / 2, -h); g.lineTo(-w / 2, -q); g.quadraticCurveTo(0, q, w / 2, -q); g.lineTo(w / 2, -h); }, { bevel: 5, tex: (X, Y) => tex(4, 0.2)(X, Y) }); polys(p, [-0.36, -0.12, 0.12, 0.36].map(u => { const e = -q * 4 * u * u - 0.6; return [[u * w - w * 0.05, -h], [u * w + w * 0.05, -h], [u * w + w * 0.05, e], [u * w - w * 0.05, e]]; }), c2, CLIP); if (lid) { p.part(lid, g => { g.moveTo(-w / 2 - 2, -h - 1); g.lineTo(-w / 2 - 2, -h + 5); g.quadraticCurveTo(0, -h + 5 + q, w / 2 + 2, -h + 5); g.lineTo(w / 2 + 2, -h - 1); }, { bevel: 2 }); p.ellipse(0, -h - 1, w / 2 + 2, q, lid, { bevel: 2, light: 0.2 }); } });
  /* one glove. c colour, s size, sp how far the fingers spread, f mirrored */
  const glove = (p, x, y, r, s, c, o) => { o = o || {}; const sp = o.sp == null ? 0.22 : o.sp; p.with({ x, y, rot: r, sx: s * (o.f ? -1 : 1), sy: s }, () => {
    p.part(c, g => { g.lineWidth = 4.2; for (let i = 0; i < 4; i++) { const a = (i - 1.5) * sp - PI / 2, L = [10, 12.4, 12, 9.4][i] * (o.curl || 1); g.moveTo((i - 1.5) * 3.4, -5); g.lineTo((i - 1.5) * 3.4 + Math.cos(a) * L, -5 + Math.sin(a) * L); } g.moveTo(4, 2); g.lineTo(9.6, -2.4 - (o.th || 0)); g.lineTo(11, -6 - (o.th || 0)); g.stroke(); g.beginPath(); g.roundRect(-7, -8, 14, 15, 4); g.fill(); return 'stroked'; }, { bevel: 2.4, tex: o.tex || tex(19, 0.3), dark: o.dark || 0 });
    strokes(p, [[[-3.4, -4], [-3, 1]], [[0, -4], [0, 1]], [[3.4, -4], [3, 1]]], 1, dk(c, 0.4)); p.poly([[-6.6, 5], [6.6, 5], [7.6, 11], [-7.6, 11]], o.cuff || c, { bevel: 2, dark: o.dark || 0.1, tex: o.cuff ? (X, Y) => ((X + Y) % 3 < 1 ? -0.6 : 0.2) : null }); if (o.button) dots(p, [[3, 7.6, 1.3]], BRASS, { clip: true });
  }); };
  /* closed, tip on x, y, the handle at the other end. k: 0 hook, 1 duck */
  const brolly = (p, x, y, r, L, c, k) => p.with({ x, y, rot: r }, () => {
    p.limb(0, 0, 0, -L, 1.4, 1.4, STEEL, { bevel: 1, sheen: 1 }); p.blob([[-1.4, -6], [-6, -L * 0.5], [-4.4, -L * 0.72], [0, -L * 0.77], [4.4, -L * 0.72], [6, -L * 0.5], [1.4, -6]], c, { bevel: 3, tex: tex(13, 0.2) }); strokes(p, [[[-1, -8], [-2.6, -L * 0.45], [-1.4, -L * 0.74]], [[1, -8], [3, -L * 0.45], [1.8, -L * 0.74]]], 1, dk(c, 0.5)); p.part(BRASS, g => { g.rect(-5.4, -L * 0.6, 10.8, 2.6); }, { bevel: 1, clip: true, sheen: 1 });
    if (k === 1) { p.blob([[-3, -L + 2], [-5, -L - 6], [0, -L - 11], [6, -L - 8], [5, -L - 1], [2, -L + 3]], '#3f9a5c', { bevel: 3, sheen: 0.5 }); p.poly([[5, -L - 7], [14, -L - 5], [13, -L - 2], [5, -L - 2.4]], '#f0b040', { bevel: 1 }); dots(p, [[2.4, -L - 6.4, 1.7]], '#fff8e8', CLIP); dots(p, [[2.9, -L - 6.2, 0.9]], DARK, CLIP); }
    else p.part(k === 2 ? '#e8dcc4' : '#a8643a', g => { g.lineWidth = 3.6; g.moveTo(0, -L + 3); g.lineTo(0, -L - 5); g.arc(5, -L - 5, 5, PI, 0); g.lineTo(10, -L - 2); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 0.5 });
  });
  K.lug = { ABC, wide, span, word, say, hide, tag, bag, roundbox, glove, brolly, dk, BRASS, OX, MUST, ENAMEL, NAVY, CREAM, PAPER, STEEL, INKR };

  /* ===================================================================================== the locals */
  /* nobody said when they would be back */
  function trunk(p, o) {
    const C = '#4a70c0', W = '#d8a254', b = o.b, L = 60 - o.j + b, T = 68 + b, n = mottle(7, 2, 0.4), wd = (x, y) => tex(71)(x >> 3, y) * 0.6;
    // shirt sleeves. Whoever packed it packed in a hurry
    for (const [s, e, q] of [[-1, o.eL, o.pL], [1, o.eR, o.pR]]) {
      joint(p, [70 + s * 44, 72 + b], e, q, 7.6, 7, 6, '#f0ece4', { bevel: 5, tex: (x, y) => (x % 5 < 1 ? -0.9 : 0) }); const a = Math.atan2(q[1] - e[1], q[0] - e[0]);
      p.with({ x: q[0], y: q[1], rot: a }, () => { p.poly([[-3, -8], [5, -8.6], [5, 8.6], [-3, 8]], '#ffffff', { bevel: 2 }); dots(p, [[1.4, 4, 1.5]], BRASS, { bevel: 1 }); p.part(STEEL, g => { g.lineWidth = 3; g.moveTo(5, 0); g.lineTo(11, 0); g.arc(16, 0, 5.4, PI, PI * 2.45); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 1 }); });
    }
    for (const s of [-1, 1]) { p.ellipse(70 + s * 34, 114, 9, 4.6, BRASS, { bevel: 3, sheen: 1 }); strokes(p, [-3, 1, 5].map(u => [[70 + s * 34 + u - 1, 113], [70 + s * 34 + u - 1, 118]]), 1, '#7a5420'); }
    // lining
    p.poly([[20, L - 6], [120, L - 6], [116, T + 8], [24, T + 8]], '#5a1026', { bevel: 1, tex: (x) => (x % 8 < 2 ? 0.9 : -0.2) }); p.poly([[30, L + 2], [110, L + 2], [106, T + 4], [34, T + 4]], '#2a0814', { bevel: 1 });
    if (o.open) { p.with({ x: 46, y: T + 2, rot: -0.2 }, () => { p.poly([[-9, 0], [-9, -12], [9, -12], [9, 0]], CREAM, { bevel: 2 }); strokes(p, [[[-5, -8], [5, -8]], [[-5, -5], [3, -5]]], 1, OX); }); p.ellipse(94, T - 3, 9, 7, '#d86a8a', { bevel: 4, tex: weave }); }
    // the box
    p.part(C, g => g.roundRect(24, T, 92, 44, 4), { bevel: 6, tex: n }); p.rect(24, T + 17, 92, 6, W, { bevel: 2, tex: wd, clip: true }); for (const x of [34, 98]) p.rect(x, T, 8, 44, W, { bevel: 2, tex: (x2, y) => tex(71)(x2, y >> 3) * 0.6, clip: true });
    for (const s of [-1, 1]) { p.poly([[70 + s * 46, T + 44], [70 + s * 32, T + 44], [70 + s * 46, T + 31]], BRASS, { bevel: 2, sheen: 1, clip: true }); dots(p, [[70 + s * 42, T + 40, 1]], '#7a5420', CLIP); } const B = Math.round(T);
    rects(p, [[42, B + 25, 43, 9]], '#33508e', { clip: true }); word(p, 'NOT WANTED', 43, B + 27, CREAM); p.with({ x: 72, y: B + 10, rot: 0.2 }, () => { p.ellipse(0, 0, 6.6, 6.6, INKR, { bevel: 1 }); p.poly([[-4, 1], [4, 1], [2.4, 3.6], [-2.4, 3.6]], CREAM, FLAT); p.poly([[-0.6, 0], [-0.6, -4.4], [3.4, 0]], CREAM, FLAT); }); p.with({ x: 52, y: B + 9, rot: -0.14 }, () => { p.rect(-8, -5, 16, 10, '#f0c050', { bevel: 1 }); p.poly([[-7, 4], [-2, -3], [2, 1], [4, -1], [7, 4]], ENAMEL, FLAT); });
    teeth(p, [116, T + 1.4], [70, T + 2.4], [24, T + 1.4], 9, 8 + o.j * 0.16, '#fff4dc', { bevel: 1, edge: true, vary: 0.3, fang: [2, 6] });
    // somebody's best tie
    p.tube([[88, T - 3], [91, T + 2], [92 + o.tw * 0.5, T + 12], [92 + o.tw, T + 25 + o.tl]], 5.4, 6.6, '#d83c5c', { bevel: 3, tex: (x, y) => (((x + y) % 9 + 9) % 9 < 3 ? 1.6 : -0.1) }); p.poly([[85.4 + o.tw, T + 25 + o.tl], [98.6 + o.tw, T + 25 + o.tl], [92 + o.tw * 1.1, T + 36 + o.tl]], '#d83c5c', { bevel: 2, tex: (x, y) => (((x + y) % 9 + 9) % 9 < 3 ? 1.6 : -0.1) });
    p.with({ x: 70, y: L, rot: o.r }, () => {
      p.part(C, g => { g.moveTo(-50, 2); g.lineTo(-50, -16); g.quadraticCurveTo(-46, -36, -20, -39); g.lineTo(20, -39); g.quadraticCurveTo(46, -36, 50, -16); g.lineTo(50, 2); }, { bevel: 9, tex: n, light: 0.06 });
      for (const x of [-37, 29]) p.part(W, g => g.rect(x, -40, 8, 44), { bevel: 2, tex: (x2, y) => tex(71)(x2, y >> 3) * 0.6, clip: true }); p.part(BRASS, g => g.rect(-52, -5, 104, 7), { bevel: 2, sheen: 1, tex: (x) => (x % 9 < 1 ? -1.6 : 0) });
      for (const s of [-1, 1]) p.poly([[s * 50, -18], [s * 38, -40], [s * 54, -40]], BRASS, { bevel: 2, sheen: 1, clip: true }); p.part('#6a3a2c', g => { g.lineWidth = 4; g.moveTo(-10, -38); g.quadraticCurveTo(0, -46 - (o.open ? 4 : 0), 10, -38); g.stroke(); return 'stroked'; }, { bevel: 2 });
      // locks
      for (const s of [-1, 1]) { p.ellipse(s * 17, -16, 11, 11, BRASS, { bevel: 4, sheen: 1 }); p.ellipse(s * 17, -16, 7.4, 7.6, '#2a0f18', FLAT); p.glow(s * 17, -15.6, 5 * o.e, '#ffc23c', 12); p.ellipse(s * 17 + o.lk, -17, 1.9, 2, DARK, FLAT); p.poly([[s * 17 + o.lk - 0.8, -16.4], [s * 17 + o.lk + 0.8, -16.4], [s * 17 + o.lk + 2, -11.8], [s * 17 + o.lk - 2, -11.8]], DARK, FLAT); p.limb(s * 6, -24 + o.br, s * 27, -29.6, 2.8, 2.2, '#6a3a2c', { bevel: 2 }); dots(p, [[s * 24, -28.6, 1]], BRASS, CLIP); }
      p.rect(-4, -9, 8, 12, BRASS, { bevel: 2, sheen: 1 }); dots(p, [[0, -4, 1.4]], DARK, CLIP);
      teeth(p, [-46, 1.6], [0, 1.6], [46, 1.6], 9, 7 + o.j * 0.2, '#fff4dc', { bevel: 1, edge: true, vary: 0.3, fang: [1, 7] });
    });
  }
  def('luggage_trunk', 162, 132, 1.12, (p, o) => p.with({ x: 11, y: 12 }, () => trunk(p, o)), [
    { b: 0, j: 0, r: 0, tw: 0, tl: 0, eL: [10, 82], pL: [8, 94], eR: [130, 82], pR: [132, 94], e: 1, lk: 0, br: 1 }, { b: 1.4, j: 5, r: 0.03, tw: 3, tl: 2, eL: [9, 82], pL: [13, 95], eR: [131, 82], pR: [128, 95], e: 0.86, lk: 1.4, br: -1 },
    { b: 0, j: 17, r: -0.07, tw: 5, tl: 7, eL: [4, 60], pL: [2, 42], eR: [136, 60], pR: [138, 42], e: 1.2, lk: 0, br: 4, open: 1 }]);

  /* it keeps the good ones for itself */
  function stand(p, o) {
    const W = '#eef0f8', B1 = '#3a62c0', b = o.b, n = tex(23, 0.2);
    // the crowd at the back
    const q = o.fan; brolly(p, 50, 66 + b, -0.42 * q, 52, '#7a4ab8', 0); brolly(p, 72, 66 + b, 0.4 * q, 50, '#d85a8a', 2); brolly(p, 56, 64 + b, -0.14 * q, 60, '#3c3a50', 1); brolly(p, 66, 66 + b, 0.13 * q, 56, '#2f9aa0', 0);
    const arm = (s, e, h) => { joint(p, [60 + s * 25, 80 + b], e, h, 2.6, 2.2, 2, '#4a4660', { bevel: 1, sheen: 0.7 }); p.ellipse(e[0], e[1], 3.4, 3.4, BRASS, { bevel: 2, sheen: 1 }); };
    // left: closed, and pointed
    arm(-1, o.eL, o.pL); p.with({ x: o.pL[0], y: o.pL[1], rot: o.rL, sx: o.kL, sy: o.kL }, () => { brolly(p, 0, 44, 0, 56, '#c83c48', 0); p.ellipse(0, -11, 5, 4.4, '#4a4660', { bevel: 2, sheen: 0.8 }); });
    // the stand
    for (const s of [-1, 1]) { p.ellipse(60 + s * 19, 126, 9, 4.8, BRASS, { bevel: 3, sheen: 1 }); strokes(p, [-3, 1, 4.6].map(u => [[60 + s * 19 + u - 1, 125], [60 + s * 19 + u - 1, 130]]), 1, '#7a5420'); }
    p.blob([[31, 66 + b], [60, 64 + b], [89, 66 + b], [90, 92], [84, 122], [60, 126], [36, 122], [30, 92]], W, { bevel: 14, sheen: 0.6, tex: n });
    p.part(B1, g => { g.lineWidth = 3; for (const y of [73 + b, 116]) { g.moveTo(26, y); g.quadraticCurveTo(60, y + 7, 94, y); } g.stroke(); return 'stroked'; }, CLIP); for (let i = 0; i < 7; i++) { const x = 36 + i * 8, y = 121.6 + Math.sin(i / 6 * PI) * 2; dots(p, [[x, y - 1, 1.6]], B1, CLIP); }
    for (const s of [-1, 1]) { strokes(p, [[[60 + s * 27, 113], [60 + s * 25, 106], [60 + s * 22, 101]]], 1.2, B1); dots(p, [0, 1, 2, 3, 4].map(k => [60 + s * 22 + Math.cos(k * 1.257 - 1.57) * 3, 101 + Math.sin(k * 1.257 - 1.57) * 3, 1.7]), '#6a90e0', CLIP); dots(p, [[60 + s * 22, 101, 1.2]], '#f0c050', CLIP); dots(p, [[60 + s * 24, 109, 2.6, 1.3]], B1, CLIP); }
    p.ellipse(60, 65 + b, 30, 7, W, { bevel: 3, sheen: 0.7 }); p.ellipse(60, 65 + b, 25, 4.6, '#1a1428', FLAT); for (const [x, c] of [[48, '#7a4ab8'], [56, '#3c3a50'], [66, '#2f9aa0'], [74, '#d85a8a']]) p.poly([[x - 4, 60 + b], [x + 4, 60 + b], [x + 3, 68 + b], [x - 3, 68 + b]], c, { bevel: 2, clip: true, dark: 0.2 });
    // the face it pulls
    const y = 88 + b; for (const s of [-1, 1]) { p.ellipse(60 + s * 12, y, 7.4, 6.4 + (o.open ? 1.4 : 0), '#2a2038', { bevel: 1 }); p.ellipse(60 + s * 12, y, 5.6, 4.8 + (o.open ? 1.4 : 0), '#fff2c0', FLAT); p.glow(60 + s * 12, y, 4.4 * o.e, '#ffd45a', 10); p.ellipse(60 + s * 12 + o.lk, y + 0.6, 2.1, 2.4, DARK, FLAT); if (!o.open) p.poly([[60 + s * 4, y - 2.4], [60 + s * 5, y - 7.6], [60 + s * 20, y - 7.6], [60 + s * 20, y - 3]], W, { bevel: 2, sheen: 0.4, dark: 0.1 }); p.limb(60 + s * 4, y - 6 + o.br, 60 + s * 21, y - 10 - o.br * 0.5, 2.4, 1.4, B1, { bevel: 1 }); }
    p.poly([[57, y + 2], [63, y + 2], [65, y + 9], [60, y + 11], [55, y + 9]], W, { bevel: 2, sheen: 0.8 });
    if (o.open) { p.blob([[43, y + 14], [60, y + 11], [77, y + 14], [74, y + 27], [60, y + 31], [46, y + 27]], '#3a0f2a', { bevel: 1 }); p.ellipse(60, y + 27, 8, 3.4, '#d85a7a', { bevel: 2 }); teeth(p, [45, y + 14], [60, y + 11], [75, y + 14], 7, 6, '#ffffff', { bevel: 1, edge: true }); teeth(p, [73, y + 27], [60, y + 33], [47, y + 27], 5, 5, '#ffffff', { bevel: 1 }); }
    else { strokes(p, [[[47, y + 21], [53, y + 16], [60, y + 18], [67, y + 15.6], [74, y + 20]]], 2.6, '#2a2038'); strokes(p, [[[74, y + 20], [79, y + 17], [81, y + 21]], [[47, y + 21], [43, y + 24], [40, y + 22]], [[67, y + 16], [69, y + 11]]], 1, '#5a5a78'); }
    // right: open, for effect
    arm(1, o.eR, o.pR); if (!o.open) p.with({ x: o.pR[0], y: o.pR[1], rot: o.rR }, () => { brolly(p, 0, 34, 0, 44, '#d8a838', 0); p.ellipse(0, -11, 5, 4.4, '#4a4660', { bevel: 2, sheen: 0.8 }); });
    else p.with({ x: o.pR[0], y: o.pR[1], rot: 0.5 }, () => {
      p.limb(0, 14, 0, -20, 1.8, 1.8, STEEL, { bevel: 1, sheen: 1 }); p.part('#a8643a', g => { g.lineWidth = 3.6; g.moveTo(0, 12); g.lineTo(0, 18); g.arc(5, 18, 5, PI, 0, true); g.stroke(); return 'stroked'; }, { bevel: 2 }); const S = 27; p.part('#e0ac3c', g => { g.moveTo(-S, -14); g.bezierCurveTo(-S, -40, -12, -48, 0, -48); g.bezierCurveTo(12, -48, S, -40, S, -14); for (const [a, c] of [[S, S / 2], [S / 2, 0], [0, -S / 2], [-S / 2, -S]]) g.quadraticCurveTo((a + c) / 2, -21, c, -14); }, { bevel: 9 }); polys(p, [[[-S, -14], [-20, -40], [-6, -48], [-S / 2, -14]], [[0, -14], [0, -48], [9, -47], [S / 2, -14]]], '#b8323e', opt(CLIP, { tex: tex(5, 0.2), alpha: 1 })); strokes(p, [[[0, -48], [-20, -34], [-S, -14]], [[0, -48], [-9, -34], [-S / 2, -14]], [[0, -48], [0, -14]], [[0, -48], [9, -34], [S / 2, -14]]], 1.2, '#4a1420'); p.limb(0, -48, 0, -54, 1.6, 0.8, STEEL, { bevel: 1, sheen: 1 }); p.ellipse(0, 4, 5, 4.4, '#4a4660', { bevel: 2, sheen: 0.8 });
    });
  }
  def('luggage_stand', 184, 144, 1.22, (p, o) => p.with({ x: 32, y: 12 }, () => stand(p, o)), [
    { b: 0, fan: 1, eL: [22, 92], pL: [12, 82], rL: 0.06, kL: 1, eR: [98, 92], pR: [110, 88], rR: -0.06, br: 1, lk: -0.8, e: 1 }, { b: 1.6, fan: 1.16, eL: [21, 94], pL: [12, 84], rL: 0.12, kL: 1, eR: [99, 94], pR: [110, 90], rR: -0.13, br: -0.6, lk: 1.4, e: 0.9 },
    { b: -1, fan: 1.6, eL: [20, 74], pL: [14, 58], rL: 0.95, kL: 1.15, eR: [100, 74], pR: [108, 66], rR: 0, br: 4, lk: 0, e: 1.1, open: 1 }]);

  /* packed in a hurry */
  function hatbox(p, o) {
    const C = '#f2a2bc', C2 = '#fff0dc', T = '#2fa8a0', SK = '#a9c8ac', b = o.b, n = tex(29, 0.2), rim = 76 + b;
    // ribbon: it used to be a bow
    for (const [s, l] of [[-1, o.aL], [1, o.aR]]) { p.tube([[60 + s * 32, 92]].concat(l), 4.6, 2.6, T, { bevel: 2, sheen: 0.5, dark: 0.08 }); const e = l[l.length - 1], d = l[l.length - 2], a = Math.atan2(e[1] - d[1], e[0] - d[0]); p.with({ x: e[0], y: e[1], rot: a }, () => p.poly([[-3, -3.4], [9, -6], [5, 0], [9, 6], [-3, 3.4]], T, { bevel: 1, sheen: 0.5 })); }
    p.ellipse(60, rim, 39, 10, C, { bevel: 3 }); p.ellipse(60, rim, 35, 7.4, '#4a1430', { bevel: 1 });
    if (o.lid) p.with({ x: o.lid[0], y: o.lid[1], rot: o.lid[2] }, () => { p.ellipse(0, 4, 30, 9, C, { bevel: 2, dark: 0.15 }); p.ellipse(0, 0, 30, 9, C, { bevel: 3 }); strokes(p, [[[-29, 0], [0, 2], [29, 0]], [[0, -9], [2, 0], [0, 9]]], 4, T, { bevel: 1 }); p.ellipse(1, 0, 5, 3, T, { bevel: 2 }); });
    // tissue
    p.poly([[30, rim + 3], [25, rim - 9], [36, rim - 5], [40, rim - 14], [50, rim - 5], [60, rim - 10], [70, rim - 5], [80, rim - 14], [84, rim - 5], [95, rim - 9], [90, rim + 3], [60, rim + 8]], '#f8f8ff', { bevel: 3, tex: tex(31, 0.6), dark: 0.12 });
    p.with({ x: 60 + o.hx, y: 52 + b + o.hy, sx: o.s, sy: o.s, rot: o.t }, () => {
      // what is left of the neck, and the lace she had on it
      p.poly([[-9, 10], [9, 10], [11, 26 + o.nk], [-11, 26 + o.nk]], SK, { bevel: 4, dark: 0.25 }); if (o.open) { p.ellipse(0, 27 + o.nk, 11, 3.6, '#b8324a', { bevel: 1 }); p.ellipse(0, 27 + o.nk, 3.4, 1.6, BONE, { bevel: 1 }); } polys(p, [-10, -5, 0, 5, 10].map(u => [[u - 3.6, 16], [u + 3.6, 16], [u, 24]]), '#fff8f0', { bevel: 1, edge: true }); p.ellipse(0, 18, 3.6, 4, OX, { bevel: 2, sheen: 1 });
      // curls
      for (const s of [-1, 1]) for (const [x, y, r] of [[20, -5, 6], [22, 4, 5.6], [21, 12, 5]]) { p.ellipse(s * x, y, r, r, '#8a4426', { bevel: 3, tex: mottle(33, 1, 0.5) }); ring(p, s * x, y, r * 0.45, r * 0.45, 1, '#d08a50', opt(CLIP, {})); }
      p.blob([[-19, -6], [-14, -18], [14, -18], [19, -6], [17, 8], [8, 17], [0, 19], [-8, 17], [-17, 8]], SK, { bevel: 8, tex: n }); dots(p, [[-11, 6, 4.6, 3.6], [11, 6, 4.6, 3.6]], '#e8788a', opt(CLIP, { tex: tex(5, 0.5) }));
      for (const s of [-1, 1]) { p.ellipse(s * 8, -2, 5.8, 5.2, '#4a3a58', FLAT); p.ellipse(s * 8, -1.6, 4.6, 4.2, '#fff8e0', FLAT); if (o.shut && s > 0) p.poly([[2.6, -2], [13.6, -2.4], [13, 2.4], [3.4, 2.4]], '#7a9a98', { bevel: 1 }); else { p.glow(s * 8 + o.lk, -1.4, 2.8 * o.e, '#c068ff', 8); p.ellipse(s * 8 + o.lk, -1.4, 1.2, 1.7, DARK, FLAT); } if (!o.open) p.poly([[s * 2, -3.2], [s * 4, -7], [s * 13, -7], [s * 14.6, -2.4]], '#7a9a98', { bevel: 1 }); strokes(p, [[[s * 3, -8 + o.br], [s * 8, -11.4], [s * 14, -9]]], 1.6, '#5a2a1c'); strokes(p, [[[s * 13, -4], [s * 17, -6]], [[s * 13.4, -2], [s * 17, -2.6]]], 1.2, DARK, { clip: false }); }
      p.poly([[-2, 0], [2, 0], [3, 5.4], [0, 7], [-3, 5.4]], SK, { bevel: 2, light: 0.1 }); dots(p, [[-1.4, 6, 0.8], [1.4, 6, 0.8]], '#4a5a50', CLIP);
      if (o.open) { p.blob([[-9, 8], [0, 6.6], [9, 8], [8, 16], [0, 20], [-8, 16]], '#4a0f28', { bevel: 1 }); p.ellipse(0, 17, 4.6, 2.2, '#e0607c', { bevel: 1 }); teeth(p, [-8, 8.4], [0, 6.6], [8, 8.4], 6, 5, '#fffae8', { fang: [1, 4], bevel: 1 }); strokes(p, [[[-9.4, 8], [0, 6.2], [9.4, 8]]], 1.8, INKR); } else { p.poly([[-5, 11], [-2, 9.4], [0, 10.4], [2, 9.4], [5, 11], [0, 14]], INKR, { bevel: 1 }); strokes(p, [[[-5, 11], [0, 11.6], [5, 11]]], 1, '#6a1028'); }
      dots(p, [[11, 10, 1]], DARK, CLIP);
      // the hat
      p.with({ x: 0, y: -14, rot: -0.1 }, () => {
        p.ellipse(0, 1, 37, 8.4, '#5a3a9a', { bevel: 3, tex: n, dark: 0.12 }); p.blob([[-19, 0], [-20, -14], [-10, -21], [8, -22], [19, -15], [20, 0], [0, 4]], '#6e48b4', { bevel: 8, tex: n }); p.part(T, g => { g.lineWidth = 6; g.moveTo(-20, -3); g.quadraticCurveTo(0, 3, 20, -3); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 0.6, clip: true });
        p.tube([[13, -8], [18, -22], [28, -30], [38, -28 + o.pl], [42, -21 + o.pl]], 4.6, 2.4, '#fff4e4', { bevel: 3, tex: (x, y) => ((x + y) % 4 < 1 ? -0.7 : 0.1) }); strokes(p, [[[13, -8], [18, -22], [28, -30], [38, -28 + o.pl]]], 1, '#c8a8b8'); p.tube([[10, -8], [10, -24], [18, -36], [28, -38 + o.pl]], 4, 2, '#f08a9c', { bevel: 3, tex: (x, y) => ((x + y) % 4 < 1 ? -0.7 : 0.1) });
        for (const [x, y] of [[8, -7], [14, -9], [11, -3]]) p.ellipse(x, y, 4, 4, '#e0304a', { bevel: 2, sheen: 1 }); p.poly([[3, -10], [8, -16], [9, -8]], '#4aa858', { bevel: 1 }); p.poly([[17, -4], [24, -6], [19, 0]], '#4aa858', { bevel: 1 });
      });
    });
    // front of the box
    p.poly([[32, rim + 2], [44, rim - 3], [52, rim + 4], [62, rim - 2], [70, rim + 4], [80, rim - 3], [89, rim + 2], [60, rim + 13]], '#ffffff', { bevel: 3, tex: tex(31, 0.6) });
    p.part(C, g => { g.moveTo(21, rim); g.lineTo(24, 112); g.quadraticCurveTo(60, 125, 96, 112); g.lineTo(99, rim); g.quadraticCurveTo(60, rim + 19, 21, rim); }, { bevel: 7, tex: n }); const lip = x => rim + 9.5 * (1 - (x - 60) * (x - 60) / 1521); polys(p, [[29, 38, 31, 39], [48, 57, 49, 57], [66, 75, 65, 74], [84, 92, 82, 89]].map(q => [[q[0], lip(q[0])], [q[1], lip(q[1])], [q[3], 124], [q[2], 124]]), C2, opt(CLIP, { tex: n })); p.part(C, g => { g.lineWidth = 5; g.moveTo(21, rim + 1); g.quadraticCurveTo(60, rim + 20, 99, rim + 1); g.stroke(); return 'stroked'; }, { bevel: 2 });
    p.part(T, g => { g.lineWidth = 6; g.moveTo(23, 95); g.quadraticCurveTo(60, 109, 97, 95); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 0.6, clip: true }); const y = Math.round(97 + b * 0.5); p.rect(46, y, 28, 17, PAPER, { bevel: 1 }); p.rect(47, y + 1, 26, 15, OX, FLAT); p.rect(48, y + 2, 24, 13, PAPER, FLAT); say(p, '1 HAT', 60, y + 4, '#4a1a28'); rects(p, [[50, y + 11, 20, 1]], '#a86a6a', { clip: true });
  }
  def('luggage_hatbox', 148, 144, 1.1, (p, o) => p.with({ x: 13, y: 24 }, () => hatbox(p, o)), [
    { b: 0, hx: 0, hy: 0, s: 1, t: 0, nk: 0, pl: 0, br: 0, lk: 0, e: 1, aL: [[20, 90], [12, 98], [14, 110]], aR: [[100, 90], [108, 98], [106, 110]] }, { b: 1.5, hx: 0, hy: 5, s: 1, t: 0.09, nk: 0, pl: 3, br: -1, lk: 1, e: 1, shut: 1, aL: [[19, 88], [9, 92], [8, 104]], aR: [[101, 91], [112, 96], [113, 107]] },
    { b: 2, hx: -2, hy: -5, s: 1.16, t: -0.09, nk: 2, pl: -3, br: 3, lk: 0, e: 1.3, open: 1, lid: [106, 62, 0.9], aL: [[18, 84], [4, 76], [2, 60]], aR: [[102, 92], [116, 90], [122, 100]] }]);

  /* one minute, she said */
  function porter(p, o) {
    const N = '#3f62b4', SK = '#a8b48c', b = o.b, n = tex(37, 0.25), RED = '#d8383c';
    for (const [s, k] of [[-1, o.lL], [1, o.lR]]) { joint(p, [72 + s * 9, 104], [72 + s * 13, 118 - k * 0.5], [72 + s * 13, 134 - k], 8.4, 7.4, 6.4, dk(N, 0.18), { bevel: 5, tex: n }); strokes(p, [[[72 + s * 15, 104], [72 + s * 18, 118 - k * 0.5], [72 + s * 18, 132 - k]]], 2, RED); p.blob([[72 + s * 6, 142 - k], [72 + s * 7, 134 - k], [72 + s * 18, 133 - k], [72 + s * 28, 139 - k], [72 + s * 28, 142 - k]], '#2a2032', { bevel: 4, sheen: 0.9 }); }
    p.blob([[50, 66 + b], [60, 56 + b], [86, 56 + b], [97, 66 + b], [97, 100], [92, 114], [53, 114], [48, 98]], N, { bevel: 11, tex: n }); strokes(p, [[[73, 62 + b], [73, 113]]], 1.4, dk(N, 0.5)); for (const y of [70, 82, 94, 106]) dots(p, [[67, y + b * 0.5, 2.2], [79, y + b * 0.5, 2.2]], BRASS, { bevel: 1, sheen: 1 }); strokes(p, [[[50, 110], [72, 113], [95, 110]]], 2, RED);
    const face = (x, y, s, r) => p.with({ x, y, sx: s, sy: s, rot: r }, () => {
      for (const u of [-1, 1]) p.ellipse(u * 15, 2, 3.6, 5, SK, { bevel: 2 }); p.blob([[-15, -4], [-10, -12], [10, -12], [15, -4], [14, 8], [8, 17], [0, 19], [-8, 17], [-14, 8]], SK, { bevel: 6, tex: n }); strokes(p, [[[-8, -7], [0, -8], [8, -7]]], 1, '#6a7a58');
      for (const u of [-1, 1]) { p.ellipse(u * 6.6, -1, 5, 4.6, '#5a4a5c', FLAT); p.ellipse(u * 6.6, -1, 3.8, 3.4, '#fff6dc', FLAT); p.glow(u * 6.6 + o.lk, -0.8, 1.9 * o.e, '#ff8a3a', 7); p.ellipse(u * 6.6 + o.lk, -0.8, 0.9, 1.1, DARK, FLAT); strokes(p, [[[u * 3, 4.6], [u * 6.6, 6], [u * 10.4, 4]]], 1.2, '#6a5a6c'); p.limb(u * 2.6, -5.4 + o.br, u * 11, -7.4 - o.br * 0.4, 1.7, 1.2, '#d8d4cc', { bevel: 1 }); }
      if (o.open) { p.blob([[-8, 9], [8, 9], [7, 20], [0, 24], [-7, 20]], '#4a0f28', { bevel: 1 }); p.ellipse(0, 21, 4, 2, '#d85a70', { bevel: 1 }); teeth(p, [6, 19.6], [0, 23], [-6, 19.6], 4, 3.4, '#f6e6b8', { blunt: 1 }); }
      p.ellipse(0, 4, 3.8, 3.4, '#c88a78', { bevel: 2 }); p.blob([[0, 6.4], [6, 6], [13, 9], [18, 7 - (o.open ? 4 : 0)], [15, 13], [7, 13], [0, 10.4], [-7, 13], [-15, 13], [-18, 7 - (o.open ? 4 : 0)], [-13, 9], [-6, 6]], '#ece6dc', { bevel: 3, tex: (X, Y) => (X % 3 < 1 ? -0.6 : 0.1) });
      // the cap has a number, and the number has been given out
      p.blob([[-17, -8], [-18, -19], [-9, -25], [9, -25], [18, -19], [17, -8], [0, -5]], RED, { bevel: 5, tex: n }); p.part('#2a2032', g => { g.moveTo(-17, -9); g.quadraticCurveTo(0, -4, 17, -9); g.lineTo(15, -4); g.quadraticCurveTo(0, 0, -15, -4); }, { bevel: 2, sheen: 1 }); p.rect(-7, -19, 14, 9, BRASS, { bevel: 2, sheen: 0.8 }); word(p, '40', -3, -17, '#5a2a18');
    });
    const paw = (x, y, s, r) => p.with({ x, y, rot: r || 0 }, () => { p.poly([[-6, 3], [6, 3], [7, 10], [-7, 10]], RED, { bevel: 2 }); p.ellipse(0, 0, 6.6, 5.4, SK, { bevel: 3 }); for (const u of [-4.4, -1.5, 1.5, 4.4]) p.limb(u, -1, u * 1.06, -6, 1.9, 1.7, SK, { bevel: 1.6 }); });
    if (!o.open) {
      face(108 + o.hx, 46 + b, 1.08, 0.12 + o.t); p.poly([[92, 62 + b], [106, 60 + b], [104, 70 + b], [94, 74 + b]], N, { bevel: 3, tex: n });
      for (const [s, x] of [[-1, 33], [1, 92]]) joint(p, [72 + s * 21, 72 + b], [72 + s * 34, 92 + b], [x, 101 + b], 8.4, 7.6, 6.4, N, { bevel: 5, tex: n });
      const w = o.w; bag(p, 60, 99 + b, 82, 25, '#2f9a94', { straps: '#8a4a30', label: 1, handle: 0 }); bag(p, 57 + w, 74 + b, 60, 22, CREAM, { rot: w * 0.012, handle: 0, stripe: RED, tex: weave }); p.with({ x: 57 + w, y: 52 + b, rot: w * 0.02 }, () => roundbox(p, 0, 0, 42, 20, '#8a5ac0', '#c8a0ec', '#b88ae0')); p.with({ x: 55 + w * 1.7, y: 27 + b, rot: w * 0.03 - 0.05 }, () => { bag(p, 0, 2, 36, 17, '#d85a78', { straps: '#6a2438' }); });
      tag(p, 20 + w * 0.3, 88 + b + 10, 1.5 + w * 0.03); p.line([[23, 80 + b], [20.4 + w * 0.3, 89 + b]], 1, '#d8c8a0'); paw(33, 100 + b, 1); paw(88, 100 + b, 1);
      for (const [x, y] of [[126, 26 + o.sw], [131, 38 + o.sw]]) p.with({ x: x + o.hx, y }, () => p.blob([[0, -4], [2.4, 0.6], [0, 2.8], [-2.4, 0.6]], '#8ad8f0', { bevel: 1, sheen: 1 }));
    } else {
      // she is not coming back
      face(73, 50 + b, 1.24, -0.04); p.with({ x: 20, y: 112, rot: -0.7 }, () => bag(p, 0, 10, 40, 22, CREAM, { stripe: RED, tex: weave })); p.with({ x: 126, y: 96, rot: 0.6 }, () => roundbox(p, 0, 12, 34, 20, '#8a5ac0', '#c8a0ec', '#b88ae0')); p.with({ x: 134, y: 48, rot: 0.9 }, () => bag(p, 0, 8, 28, 16, '#d85a78', { straps: '#6a2438' })); 
      for (const s of [-1, 1]) joint(p, [73 + s * 22, 70 + b], [73 + s * 41, 54 + b], [73 + s * 35, 27 + b], 8.8, 8, 6.4, N, { bevel: 5, tex: n });
      p.with({ x: 73, y: 24 + b, rot: -0.09 }, () => { bag(p, 0, 0, 98, 31, '#2f9a94', { straps: '#8a4a30', label: 1 }); }); paw(38, 26 + b, 1, 0.1); paw(108, 22 + b, 1, -0.1);
    }
  }
  def('luggage_porter', 162, 158, 1.25, (p, o) => p.with({ x: 6, y: 13 }, () => porter(p, o)), [
    { b: 0, lL: 0, lR: 0, hx: 0, t: 0, w: 0, lk: -0.6, br: -1.4, e: 1, sw: 0 }, { b: 2, lL: 0, lR: 4, hx: 1, t: 0.07, w: 4, lk: 0.6, br: -2, e: 0.9, sw: 5 }, { b: 4, lL: 0, lR: 3, hx: 0, t: 0, w: 0, lk: 0, br: 3, e: 1.35, sw: 0, open: 1 }]);

  /* signed for */
  function parcel(p, o) {
    const C = '#d2a868', b = o.b, n = mottle(43, 2, 0.4), S = '#d8364a', cx = 56, cy = 60 + b, L = o.open;
    for (const s of [-1, 1]) { p.limb(cx + s * 20, 88 + b, cx + s * 24, 99 - (s < 0 ? o.lL : o.lR), 3.4, 2.6, BRASS, { bevel: 2, sheen: 1 }); p.ellipse(cx + s * 26, 101 - (s < 0 ? o.lL : o.lR), 6.4, 3.6, BRASS, { bevel: 2, sheen: 1 }); }
    // string, both ends of it
    p.tube([[24, 66 + b]].concat(o.aL), 2.4, 1.8, S, { bevel: 1, tex: (x, y) => ((x + y) % 4 < 2 ? 1.6 : 0) }); p.tube([[88, 66 + b]].concat(o.aR), 2.4, 1.8, S, { bevel: 1, tex: (x, y) => ((x + y) % 4 < 2 ? 1.6 : 0) }); tag(p, o.aR[2][0] + 1, o.aR[2][1] + 5, 1.35);
    // the bells
    p.with({ x: cx, y: 30 + b - (L ? 7 : 0) }, () => { p.limb(0, 4, 0, -7, 1.6, 1.6, STEEL, { bevel: 1, sheen: 1 }); p.with({ rot: o.hm }, () => { p.limb(0, 0, 0, -12, 1.4, 1.4, STEEL, { bevel: 1, sheen: 1 }); p.ellipse(0, -13, 4.4, 3.4, STEEL, { bevel: 2, sheen: 1 }); }); for (const s of [-1, 1]) p.with({ x: s * 17, y: -1, rot: s * 0.42 }, () => { p.limb(0, 6, 0, 0, 1.8, 1.8, STEEL, { bevel: 1 }); p.part(BRASS, g => { g.moveTo(-13, 1); g.bezierCurveTo(-13, -14, 13, -14, 13, 1); }, { bevel: 5, sheen: 1 }); p.ellipse(0, -11, 2.4, 2.2, BRASS, { bevel: 1, sheen: 1 }); }); });
    // the parcel
    p.with({ x: cx, y: cy, rot: o.t, sx: o.s, sy: o.s }, () => {
      p.poly([[-34, -26], [-28, -33], [36, -33], [34, -26]], C, { bevel: 2, light: 0.2, tex: n }); p.poly([[34, -26], [39, -31], [39, 26], [34, 32]], C, { bevel: 2, dark: 0.35, tex: n }); p.poly([[-35, -26], [35, -26], [35, 32], [-35, 32]], C, { bevel: 4, tex: n });
      strokes(p, [[[-34, -24], [-22, -14]], [[34, -24], [25, -15]], [[-34, 31], [-24, 22]], [[34, 31], [26, 23]]], 1, '#a88452'); for (const [x, y, w, h] of [[-3, -33, 5, 66], [-35, 1, 74, 5]]) p.rect(x, y, w, h, S, { bevel: 1, clip: true, tex: (X, Y) => ((X + Y) % 4 < 2 ? 1.5 : 0) });
      // sticks, where the paper has given
      p.with({ x: -24, y: 25, rot: 0.1 }, () => { p.poly([[-10, 6], [-9, -5], [-4, -8], [2, -6], [7, -8], [10, 0], [8, 7]], '#3a1a1c', { bevel: 1 }); for (const u of [-6, 0, 6]) { p.rect(u - 2.6, -6, 5.4, 13, '#c8303a', { bevel: 2, clip: true }); } });
      p.with({ x: 24, y: -17, rot: 0.08 }, () => { p.rect(-8, -7, 15, 13, '#fff6e4', { bevel: 1 }); p.rect(-6, -5, 11, 9, '#2f8fa8', FLAT); p.ellipse(-0.6, -1.4, 2.6, 2.8, '#fff6e4', FLAT); p.poly([[-4, 4], [-3, 1], [2, 1], [3, 4]], '#fff6e4', FLAT); }); strokes(p, [[[8, -20], [14, -22], [20, -20], [28, -22]], [[8, -16], [14, -18], [20, -16]]], 1, '#6a4a5a');
      // and the clock, which is what it was all about
      polys(p, [Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 2 * PI, r = i % 2 ? 29 : 24; return [Math.cos(a) * r, 3 + Math.sin(a) * r]; })], '#fff2d4', { bevel: 1, edge: true }); p.ellipse(0, 3, 23, 23, BRASS, { bevel: 4, sheen: 1 }); p.ellipse(0, 3, 19, 19, '#fffaf0', { bevel: 2 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; p.part('#3a2430', g => g.arc(Math.cos(a) * 16.4, 3 + Math.sin(a) * 16.4, i % 3 ? 0.9 : 1.6, 0, 7), CLIP); }
      if (L) { p.blob([[-9, 9], [9, 9], [8, 17], [0, 20], [-8, 17]], '#4a0f28', { bevel: 1 }); teeth(p, [-8, 9], [0, 9.6], [8, 9], 5, 4, '#fff4e0', { bevel: 1 }); teeth(p, [6, 17.4], [0, 20], [-6, 17.4], 4, 3, '#fff4e0'); }
      for (const s of [-1, 1]) { p.ellipse(s * 7.4, -3, 6, 6.6, '#3a2430', FLAT); p.ellipse(s * 7.4, -3, 5, 5.6, '#ffffff', FLAT); p.glow(s * 7.4 + o.lk, -2 + o.up, 2.6 * o.e, '#ff5a3a', 8); p.ellipse(s * 7.4 + o.lk, -2 + o.up, 1.2, 1.4, DARK, FLAT); if (!L) p.limb(s * 2.4, -10 + o.br, s * 13, -11, 1.4, 1.1, '#3a2430', { bevel: 0 }); else p.limb(s * 2.4, -9, s * 13, -14, 1.7, 1.2, '#3a2430', { bevel: 0 }); }
      // hands, worn as a moustache
      if (!L) for (const [a, l, w] of o.mm) p.limb(0, 7, Math.cos(a) * l, 7 + Math.sin(a) * l, 2.2, w, '#2a1a2c', { bevel: 1 }); else for (const [a, l] of [[-PI / 2, 15], [-PI / 2 - 0.1, 11]]) p.limb(0, 3, Math.cos(a) * l, 3 + Math.sin(a) * l, 1.6, 0.9, '#2a1a2c', { bevel: 0 }); p.ellipse(0, L ? 3 : 7, 3, 3, INKR, { bevel: 2, sheen: 1 });
    });
    if (L) { strokes(p, [[[18, 12], [10, 5]], [[14, 24], [4, 21]], [[94, 12], [102, 5]], [[98, 24], [108, 21]], [[46, 6], [43, -3]], [[66, 6], [69, -3]]], 2.4, '#fff0c0', { clip: false, bevel: 1 }); }
    flame(p, 32 - o.fz, 77 + b, 3, L ? 13 : 7, -2, null, L ? 18 : 10);
  }
  def('luggage_parcel', 132, 122, 0.91, (p, o) => p.with({ x: 10, y: 14 }, () => parcel(p, o)), [
    { b: 0, t: 0, s: 1, lL: 0, lR: 0, hm: -0.2, lk: 0, up: 0, br: 1, e: 1, fz: 0, mm: [[PI + 0.16, 13, 0.8], [-0.16, 11, 0.8]], aL: [[12, 72], [8, 82], [12, 90]], aR: [[100, 72], [106, 80], [104, 88]] }, { b: 1, t: 0.05, s: 1, lL: 3, lR: 0, hm: 0.2, lk: 1.6, up: 0.6, br: -1, e: 0.9, fz: 1, mm: [[PI - 0.3, 13, 0.8], [0.3, 11, 0.8]], aL: [[11, 70], [6, 79], [8, 88]], aR: [[101, 73], [109, 79], [108, 87]] },
    { b: -4, t: -0.06, s: 1.12, lL: 0, lR: 4, hm: 0.5, lk: 0, up: -0.6, br: 0, e: 1.4, fz: 2, open: 1, mm: [], aL: [[10, 56], [4, 44], [8, 34]], aR: [[102, 56], [110, 46], [108, 36]] }]);

  /* two of anything would have been something */
  function gloves(p, o) {
    const b = o.b, cols = ['#5a9ae0', '#f2f0ea', '#e07a9c', '#58b070', '#9a78d0', '#f0f0f8', '#46b4b4', '#4a4a68'], G = (x, y, r, s, c, q) => glove(p, x, y, r, s, cols[c], q);
    // feet: mittens
    for (const [s, k] of [[-1, o.lL], [1, o.lR]]) p.with({ x: 64 + s * 24, y: 104 - k }, () => { p.blob([[-13, 6], [-12, -4], [-4, -9], [6, -8], [13, -1], [14, 6]], s < 0 ? '#d84a54' : '#4a8ad0', { bevel: 5, tex: weave }); p.ellipse(s * -9, -4, 5, 4, s < 0 ? '#d84a54' : '#4a8ad0', { bevel: 3, tex: weave }); });
    // arms: one after another, up to somebody's boxing glove
    for (const [s, l] of [[-1, o.aL], [1, o.aR]]) { l.forEach((q, i) => { const pr = i ? l[i - 1] : [64 + s * 28, 62 + b], a = Math.atan2(q[1] - pr[1], q[0] - pr[0]) + PI / 2; if (i < l.length - 1) G(q[0], q[1], a, 0.92, s < 0 ? [4, 3][i % 2] : [6, 0][i % 2], { sp: 0.06, f: s < 0 }); else if (s > 0) p.with({ x: q[0], y: q[1], rot: a, sx: o.bx, sy: o.bx }, () => { p.blob([[-9, 8], [-12, -4], [-8, -15], [4, -17], [12, -10], [12, 2], [8, 8]], '#d8303c', { bevel: 7, sheen: 0.7 }); p.blob([[-12, 2], [-15, -6], [-10, -10], [-5, -4], [-7, 4]], '#d8303c', { bevel: 3, sheen: 0.7 }); p.poly([[-8, 6], [8, 6], [9, 14], [-9, 14]], '#fff2dc', { bevel: 2 }); strokes(p, [[[-3, 7], [3, 13]], [[3, 7], [-3, 13]]], 1, '#a83040'); }); else G(q[0], q[1], a, 1.18, 1, { sp: o.open ? 0.4 : 0.2, f: 1, button: 1 }); }); }
    // the crowd
    p.ellipse(64, 72 + b, 34, 31, '#3a2a48', { bevel: 12 }); const l = [[36, 84, -2.0, 3], [92, 84, 2.0, 4], [30, 70, -1.6, 0], [98, 70, 1.6, 2], [36, 50, -0.9, 5], [92, 50, 0.9, 6], [50, 40, -0.42, 2], [78, 40, 0.42, 3], [64, 36, 0.02, 4], [50, 90, 2.8, 6], [78, 90, -2.8, 1]]; l.forEach((q, i) => G(q[0] + Math.sin(i * 2 + o.w) * 1.4, q[1] + b + Math.cos(i * 3 + o.w) * 1.4, q[2] + Math.sin(i * 1.7 + o.w) * 0.1, 1.24, q[3], { sp: 0.26, f: i & 1, dark: 0.1, cuff: i % 4 === 1 ? '#f4e4d0' : null, button: i % 3 === 0 }));
    for (const [x, y, r, c] of [[45, 62, -0.6, 1], [83, 62, 0.6, 0], [64, 56, 0.1, 7], [40, 80, -1.2, 6], [88, 80, 1.2, 5]]) G(x, y + b, r, 1.2, c, { sp: 0.16, f: x > 64 });
    // two of them have somebody in
    for (const s of [-1, 1]) { const x = 64 + s * 14, y = 58 + b; p.ellipse(x, y, 11, 10, s < 0 ? '#e07a9c' : '#58b070', { bevel: 4, tex: (X, Y) => (X % 3 < 1 ? -0.5 : 0.1) }); p.ellipse(x, y, 7.6, 7, '#170c1c', FLAT); p.glow(x + o.lk, y + 0.4, 4.2 * o.e, '#fff08a', 11); p.ellipse(x + o.lk, y + 0.6, 1.7, 2.2, DARK, FLAT); p.limb(x - s * 8, y - 9 + o.br, x + s * 10, y - 12, 2.6, 2, cols[7], { bevel: 1 }); }
    // laced fingers
    const y = 82 + b, m = o.m; p.blob([[40, y], [64, y - 6 - m * 0.3], [88, y], [82, y + 10 + m], [64, y + 14 + m], [46, y + 10 + m]], '#1c0c1c', FLAT); if (m > 4) p.ellipse(64, y + 7 + m, 9, 4, '#d85a7a', { bevel: 2 });
    const fin = (x, yy, d, h, c) => { p.limb(x, yy, x, yy + d * h, 3.4, 2.9, c, { bevel: 2, tex: tex(19, 0.3) }); }; for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5; fin(64 + u * 19, y - 4 + Math.abs(u) * 4 - m * 0.3, 1, 9, '#8a4a2c'); } for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; fin(64 + u * 15.4, y + 13 - Math.abs(u) * 3 + m, -1, 8, '#f0c050'); } p.part('#8a4a2c', g => { g.lineWidth = 6.4; g.moveTo(40, y - 1 - m * 0.2); g.quadraticCurveTo(64, y - 14 - m * 0.5, 88, y - 1 - m * 0.2); g.stroke(); return 'stroked'; }, { bevel: 3, tex: tex(19, 0.3) }); p.part('#f0c050', g => { g.lineWidth = 6; g.moveTo(44, y + 9 + m * 0.8); g.quadraticCurveTo(64, y + 20 + m, 84, y + 9 + m * 0.8); g.stroke(); return 'stroked'; }, { bevel: 3, tex: tex(19, 0.3) });
  }
  def('luggage_gloves', 178, 137, 1.1, (p, o) => p.with({ x: 26, y: 21 }, () => gloves(p, o)), [
    { b: 0, w: 0, lL: 0, lR: 0, lk: 0, br: 0, m: 0, e: 1, bx: 1, aL: [[22, 62], [8, 70], [3, 84]], aR: [[106, 62], [120, 72], [124, 86]] }, { b: 1.6, w: 1.1, lL: 3, lR: 0, lk: 1.8, br: -1, m: 2, e: 0.9, bx: 1, aL: [[21, 60], [7, 66], [-2, 78]], aR: [[107, 64], [121, 74], [127, 88]] },
    { b: -3, w: 2.4, lL: 0, lR: 4, lk: 0, br: 5, m: 10, e: 1.25, bx: 1.5, open: 1, aL: [[24, 48], [12, 34], [8, 14]], aR: [[106, 50], [118, 38], [120, 20]] }]);

  /* ===================================================================================== the boss */
  /* he will be with you in a moment. It has been the same moment for some time */
  function clerk(p, o) {
    const SK = '#d8dcc4', SH = '#f2f0ec', V = '#2c2a40', b = o.b, n = tex(47, 0.22), cx = 88, wd = (x, y) => tex(71)(x >> 3, y) * 0.7;
    const sleeve = (a, e, q, d) => { joint(p, a, e, q, 9, 8.4, 6.6, SH, { bevel: 6, tex: n, dark: d || 0 }); const t = Math.atan2(e[1] - a[1], e[0] - a[0]), m = [a[0] + (e[0] - a[0]) * 0.55, a[1] + (e[1] - a[1]) * 0.55]; strokes(p, [[[m[0] - Math.sin(t) * 9, m[1] + Math.cos(t) * 9], [m[0] + Math.sin(t) * 9, m[1] - Math.cos(t) * 9]]], 4, INKR, { bevel: 1 }); const r = Math.atan2(q[1] - e[1], q[0] - e[0]); p.with({ x: q[0], y: q[1], rot: r }, () => { p.poly([[-7, -8], [3, -8.4], [3, 8.4], [-7, 8]], '#4a4a66', { bevel: 2 }); }); return r; };
    const grip = (q, r, s) => p.with({ x: q[0], y: q[1], rot: r, sx: s || 1, sy: s || 1 }, () => { p.ellipse(8, 0, 8, 6.8, SK, { bevel: 4 }); for (const u of [-4.4, -1.4, 1.6, 4.6]) p.limb(8, u, 14, u * 1.05, 1.9, 1.7, SK, { bevel: 1.4 }); p.limb(5, 6, 11, 8, 2, 1.6, SK, { bevel: 1 }); });
    // upper right: your entire file
    let r = sleeve([cx + 22, 66 + b], o.e4, o.p4, 0.12); p.with({ x: o.p4[0], y: o.p4[1], rot: o.r4 }, () => { ring(p, 4, 2, 9, 9, 2.4, STEEL, { bevel: 1, sheen: 1 }); for (const [a, L, c] of [[0.5, 22, BRASS], [1.1, 26, STEEL], [1.7, 21, '#c8743a'], [2.3, 24, BRASS]]) p.with({ x: 4 + Math.cos(a) * 9, y: 2 + Math.sin(a) * 9, rot: a - PI / 2 + o.sw }, () => { p.limb(0, 0, 0, L, 1.6, 1.6, c, { bevel: 1, sheen: 1 }); ring(p, 0, 0, 3.4, 3.4, 2, c, { bevel: 1, sheen: 1 }); p.rect(0, L - 6, 6, 3, c, { bevel: 1, sheen: 1 }); p.rect(0, L - 1, 5, 3, c, { bevel: 1, sheen: 1 }); }); }); grip(o.p4, r);
    // body: long, narrow, buttoned
    p.blob([[cx - 24, 62 + b], [cx - 12, 54 + b], [cx + 12, 54 + b], [cx + 24, 62 + b], [cx + 26, 92], [cx + 22, 130], [cx - 22, 130], [cx - 26, 92]], SH, { bevel: 12, tex: n }); p.poly([[cx - 22, 60 + b], [cx - 10, 56 + b], [cx, 84 + b], [cx + 10, 56 + b], [cx + 22, 60 + b], [cx + 23, 130], [cx - 23, 130]], V, { bevel: 6, tex: (x, y) => (x % 6 < 1 ? 0.9 : n(x, y)) }); for (const y of [90, 101, 112]) dots(p, [[cx, y + b * 0.4, 1.9]], BRASS, { bevel: 1, sheen: 1 }); p.part(BRASS, g => { g.lineWidth = 1.8; g.moveTo(cx + 1, 101); g.quadraticCurveTo(cx + 10, 112, cx + 17, 100); g.stroke(); return 'stroked'; }, { bevel: 1, sheen: 1 });
    p.tube([[cx, 62 + b], [cx + o.hx * 0.3, 54 + b], [cx + o.hx * 0.8, 44 + b + o.hy]], 7, 6.4, SK, { bevel: 4, tex: n, dark: 0.15 }); strokes(p, [[[cx - 4, 50 + b], [cx - 3, 58 + b]], [[cx + 4, 50 + b], [cx + 3, 58 + b]]], 1.2, '#8a8a78'); p.poly([[cx - 11, 54 + b], [cx + 11, 54 + b], [cx + 9, 62 + b], [cx - 9, 62 + b]], '#ffffff', { bevel: 2 }); for (const s of [-1, 1]) p.poly([[cx, 61 + b], [cx + s * 13, 55 + b], [cx + s * 13, 69 + b]], OX, { bevel: 2 }); p.ellipse(cx, 62 + b, 3.4, 3.4, OX, { bevel: 2 });
    p.with({ x: cx + o.hx, y: 30 + b + o.hy, sx: o.s, sy: o.s, rot: o.t }, () => {
      for (const s of [-1, 1]) { shag(p, s * 21, -3, 7, 9, 8, 0.4, '#b0acc0', { bevel: 3, tex: n }, 7 + s); p.ellipse(s * 20, 3, 4.6, 7, SK, { bevel: 3 }); }
      p.blob([[-19, -8], [-15, -24], [0, -31], [15, -24], [19, -8], [17, 8], [11, 22 + o.j * 0.5], [0, 27 + o.j], [-11, 22 + o.j * 0.5], [-17, 8]], SK, { bevel: 10, tex: n }); strokes(p, [[[-17, -13], [-12, -24], [0, -28.6], [12, -23]], [[-17, -11], [-10, -21], [1, -25.4], [13, -20]], [[-16, -10], [-8, -18.6], [2, -22], [14, -17]]], 1.5, '#5c566c'); dots(p, [[-4, -14, 1.6], [7, -16.6, 1.2]], '#b0a488', CLIP); dots(p, [[-6, -27, 2.4, 1.4]], '#fffff0', CLIP);
      strokes(p, [[[-14, 6], [-12, 14], [-13, 19]], [[14, 6], [12, 14], [13, 19]]], 1.4, '#9a9a84');
      // mouth: a slot for forms
      if (o.open) { p.blob([[-12, 11], [12, 11], [11, 21 + o.j], [0, 26 + o.j], [-11, 21 + o.j]], '#4a0f28', { bevel: 1 }); p.ellipse(0, 22 + o.j, 6, 2.8, '#d85a7a', { bevel: 1 }); teeth(p, [-11, 11.4], [0, 12], [11, 11.4], 9, 4.6, '#f4ecc8', { blunt: 1 }); teeth(p, [10, 21 + o.j], [0, 26 + o.j], [-10, 21 + o.j], 8, 4, '#f4ecc8', { blunt: 1 }); }
      else { p.blob([[-11, 15], [0, 12.4], [11, 15], [10, 19], [0, 17.4], [-10, 19]], '#4a0f28', FLAT); teeth(p, [-10, 15.4], [0, 13], [10, 15.4], 9, 2.8, '#f4ecc8', { blunt: 1 }); }
      // half-moon glasses, full-moon eyes
      for (const s of [-1, 1]) { p.ellipse(s * 9, -1, 8.4, 7.6, '#4a4a58', FLAT); ring(p, s * 9, -1, 7.8, 7, 2, BRASS, { bevel: 1, sheen: 1 }); p.ellipse(s * 9, -1, 6.4, 5.6, '#143a28', FLAT); p.glow(s * 9, -0.6, 5 * Math.min(1.1, o.e), '#7af0a0', 13); p.ellipse(s * 9 + o.lk, 0, 1.7, 2.2, DARK, FLAT); }
      p.line([[-2, -2], [0, -3.4], [2, -2]], 1.8, BRASS); p.poly([[-2.4, -1], [2.4, -1], [5, 9], [0, 12], [-5, 9]], SK, { bevel: 3, light: 0.1 }); dots(p, [[-2, 9.6, 1], [2, 9.6, 1]], '#6a6a58', CLIP);
      // the eyeshade
      p.part('#24744c', g => { g.lineWidth = 5; g.moveTo(-19, -9); g.quadraticCurveTo(0, -14, 19, -9); g.stroke(); return 'stroked'; }, { bevel: 2 }); p.part('#3fc07c', g => { g.moveTo(-18, -9); g.quadraticCurveTo(0, -14, 18, -9); g.quadraticCurveTo(31, -1, 24, 3 + o.br); g.quadraticCurveTo(0, -9 + o.br, -24, 3 + o.br); g.quadraticCurveTo(-31, -1, -18, -9); }, { bevel: 4, sheen: 0.9, alpha: 0.82 }); p.part('#a8f8cc', g => { g.lineWidth = 1.4; g.moveTo(-20, -5); g.quadraticCurveTo(-8, -10.6, 4, -10.6); g.stroke(); return 'stroked'; }, CLIP);
      // a pencil, for corrections
      p.with({ x: 21, y: -7, rot: 0.34 }, () => { p.limb(0, 5, 0, -14, 1.9, 1.9, '#f0c040', { bevel: 1 }); p.poly([[-1.9, 5], [1.9, 5], [0, 11]], '#f0dcb0', FLAT); p.rect(-2, -17, 4, 3.4, '#e07a8c', { bevel: 1 }); });
    });
    // counter
    const top = 122; p.rect(10, top + 6, 156, 48, ENAMEL, { bevel: 4, tex: tex(9, 0.2), sheen: 0.3 }); for (const x of [16, 118]) p.part(dk(ENAMEL, 0.35), g => { g.lineWidth = 2; g.rect(x + 2, top + 16, 38, 28); g.stroke(); return 'stroked'; }, { bevel: 1, clip: true }); for (const x of [19, 121]) p.part('#4ab87c', g => { g.rect(x + 2, top + 19, 32, 22); }, { bevel: 2, clip: true, tex: tex(9, 0.3) });
    p.rect(62, top + 14, 52, 31, CREAM, { bevel: 2, sheen: 0.8 }); p.part(OX, g => { g.lineWidth = 1.6; g.rect(65, top + 17, 46, 25); g.stroke(); return 'stroked'; }, CLIP); say(p, 'ONE AT', 88, top + 20, '#5a1a2a'); say(p, 'A TIME', 88, top + 27, '#5a1a2a'); rects(p, [[74, top + 35, 28, 1], [79, top + 37, 18, 1]], '#c07a6a', { clip: true }); for (const x of [68, 108]) dots(p, [[x, top + 39, 1]], BRASS, CLIP);
    p.poly([[6, top], [170, top], [174, top + 9], [2, top + 9]], MUST, { bevel: 3, tex: wd, sheen: 0.3 }); p.poly([[14, top - 5], [162, top - 5], [170, top + 1], [6, top + 1]], MUST, { bevel: 2, tex: wd, light: 0.25 }); p.rect(6, top + 50, 164, 6, '#5a2a24', { bevel: 2, tex: wd });
    // a spike for unpaid bills, and one unpaid finger
    p.with({ x: 146, y: top - 2 }, () => { p.ellipse(0, 1, 8, 2.6, STEEL, { bevel: 1, sheen: 1 }); p.limb(0, 0, 0, -26, 1.3, 0.7, STEEL, { bevel: 1, sheen: 1 }); [[-3, 0.1], [-7, -0.2], [-11, 0.16]].forEach((q, i) => p.with({ x: 0, y: q[0], rot: q[1] }, () => p.poly([[-9, -1.6], [9, -2.4], [10, 1.4], [-8, 2]], i & 1 ? '#f0c0c0' : PAPER, { bevel: 1 }))); p.with({ x: 0, y: -18, rot: 0.2 }, () => { p.limb(-5, 0, 6, 0, 2.8, 2.4, '#9ab88c', { bevel: 2 }); p.ellipse(-6, 0, 1.6, 2.4, INKR, { bevel: 1 }); }); });
    // lower left: the bell
    p.with({ x: 34, y: top - 2 }, () => { p.ellipse(0, 1, 13, 3.6, '#5a2a24', { bevel: 2 }); p.part(BRASS, g => { g.moveTo(-11, 0); g.bezierCurveTo(-11, -15, 11, -15, 11, 0); g.quadraticCurveTo(0, 4, -11, 0); }, { bevel: 5, sheen: 1 }); p.limb(0, -11, 0, -14, 1.6, 1.6, STEEL, { bevel: 1 }); p.ellipse(0, -15, 3, 2, STEEL, { bevel: 1, sheen: 1 }); }); r = sleeve([cx - 22, 74 + b], o.e1, o.p1, 0.1); p.with({ x: o.p1[0], y: o.p1[1], rot: 1.2 }, () => { p.ellipse(6, 0, 7.4, 6.4, SK, { bevel: 4 }); p.limb(9, -3, 21, -3, 2.1, 1.6, SK, { bevel: 1.6 }); for (const u of [0, 3, 6]) p.limb(8, u, 14 - u * 0.4, u + 1.6, 2, 1.7, SK, { bevel: 1.4 }); });
    // lower right: writing you down
    p.with({ x: 112, y: top - 1 }, () => { p.poly([[-19, 0], [-15, -8], [0, -6], [16, -8], [20, 0], [0, 3]], PAPER, { bevel: 1 }); p.line([[0, -6], [0, 3]], 1.2, '#a89078'); strokes(p, [[[-14, -4.6], [-4, -3.6]], [[-15, -1.8], [-4, -0.8]], [[4, -3.6], [13, -4.8]]], 1, '#5a3a5a'); }); r = sleeve([cx + 22, 76 + b], o.e2, o.p2, 0.06); p.with({ x: o.p2[0], y: o.p2[1] }, () => { p.with({ x: -4, y: 6, rot: -0.5 + o.q }, () => { p.limb(0, 5, 0, -4, 0.9, 1, '#3a2a40', { bevel: 0 }); p.blob([[0, 0], [-5, -14], [-2, -30], [3, -38], [6, -26], [5, -12]], '#e8f0ff', { bevel: 3, tex: (x, y) => ((x + y) % 4 < 1 ? -0.6 : 0) }); strokes(p, [[[0, 0], [1, -16], [3, -36]]], 1, '#8a94b8'); }); }); p.with({ x: o.p2[0], y: o.p2[1], rot: 2.2 }, () => { p.ellipse(5, 0, 7.4, 6.4, SK, { bevel: 4 }); for (const u of [-4, -1.2, 1.6, 4.4]) p.limb(6, u, 13, u * 0.6, 1.9, 1.6, SK, { bevel: 1.4 }); });
    // upper left: the decision
    r = sleeve([cx - 23, 64 + b], o.e3, o.p3); p.with({ x: o.p3[0], y: o.p3[1], rot: o.r3, sx: o.k3, sy: o.k3 }, () => {
      if (!o.open) { p.ellipse(0, -15, 6, 6, '#8a3a2c', { bevel: 4, sheen: 1 }); p.limb(0, -12, 0, 6, 3, 3.6, '#8a3a2c', { bevel: 2, sheen: 0.8 }); p.poly([[-14, 6], [14, 6], [16, 15], [-16, 15]], '#8a3a2c', { bevel: 3, sheen: 0.6 }); p.rect(-15, 15, 30, 4.4, INKR, { bevel: 1 }); }
      else { p.poly([[-16, -14], [16, -14], [20, -9], [20, 14], [-20, 14], [-20, -9]], '#8a3a2c', { bevel: 4, sheen: 0.6 }); p.part('#6a1424', g => g.roundRect(-17, -9, 34, 21, 2), { bevel: 1 }); p.part('#ff5a68', g => { g.lineWidth = 1.6; g.rect(-15, -7, 30, 17); g.stroke(); return 'stroked'; }, CLIP); say(p, 'NO', 0, -4, '#ff8a90', 2); p.glowPath('#ff4a5a', g => { for (const [ch, x] of [['N', -9], ['O', 2]]) ABC[ch].forEach((R, j) => { const w = wide(ch); for (let i = 0; i < w; i++) if (R >> (w - 1 - i) & 1) g.rect(x + i * 2.2, -4 + j * 2.2, 2.2, 2.2); }); }); }
      p.ellipse(o.open ? -2 : 0, o.open ? 17 : -4, 8, 6.4, SK, { bevel: 4 }); for (const u of [-5.4, -1.8, 1.8, 5.4]) p.limb(u, o.open ? 16 : -5, u, o.open ? 10 : 1, 2, 1.8, SK, { bevel: 1.4 });
    });
    if (o.open) { for (const [x, y, a, c] of [[60, 104, -0.5, PAPER], [160, 92, 0.6, '#f0c0c0'], [126, 98, 0.2, PAPER]]) p.with({ x, y, rot: a }, () => { p.poly([[-9, -6], [9, -6], [10, 6], [-8, 7]], c, { bevel: 1 }); strokes(p, [[[-6, -2.6], [6, -2.6]], [[-6, 0.4], [6, 0.4]], [[-6, 3.4], [2, 3.4]]], 1, '#7a4a5a'); }); }
  }
  def('luggage_clerk', 216, 192, 1.02, (p, o) => p.with({ x: 16, y: 13 }, () => clerk(p, o)), [
    { b: 0, hx: 0, hy: 0, s: 1.06, t: 0.03, j: 0, br: 0, lk: -1.4, e: 1, q: 0, sw: 0.05, e1: [42, 92], p1: [40, 100], e2: [134, 96], p2: [122, 110], e3: [36, 60], p3: [22, 46], r3: -0.08, k3: 1, e4: [138, 58], p4: [152, 44], r4: 0 }, { b: 2, hx: 3, hy: 1, s: 1.06, t: 0.1, j: 0, br: -1, lk: 1.6, e: 0.9, q: 0.14, sw: -0.12, e1: [41, 90], p1: [39, 95], e2: [135, 97], p2: [124, 109], e3: [35, 62], p3: [21, 50], r3: 0.06, k3: 1, e4: [139, 60], p4: [152, 47], r4: 0.1 },
    { b: 2, hx: 4, hy: 4, s: 1.2, t: -0.06, j: 6, br: 3, lk: 0, e: 1.1, q: -0.3, sw: 0.4, open: 1, e1: [38, 96], p1: [40, 104], e2: [136, 92], p2: [130, 104], e3: [36, 80], p3: [30, 46], r3: -0.14, k3: 1.5, e4: [142, 48], p4: [160, 26], r4: -0.3 }]);
})(typeof window !== 'undefined' ? window : globalThis);
