/* Marrowdeep enemies, biomes 16 and 17 (The Pets' Corner, The Abbot's Cellars). Walls and furniture are in areas-a.js.
   Every enemy is one function(p, pose). The brushes come from sprites-e.js, which must load first. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit; if (!K || !K.brush) return;
  const { FLAT, CLIP, opt, tex, mottle, strokes, polys, dots, rects, teeth, stamp, shag, hem, flame, hand, joint, def, skull, ring, DARK, HOLE, BONE, PI } = K.brush;
  const GOLD = '#e8b84a', LAWN = '#5a9a4c';
  const FONT = { A: [2, 5, 7, 5, 5], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], G: [7, 4, 5, 5, 7], I: [7, 2, 2, 2, 7], L: [4, 4, 4, 4, 7], R: [6, 5, 6, 5, 5], V: [5, 5, 5, 5, 2], X: [5, 5, 2, 5, 5], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 3, 1, 7], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7] };
  const word = (p, s, x, y, c) => rects(p, [...s].flatMap((ch, i) => FONT[ch].flatMap((r, j) => [0, 1, 2].filter(b => r & 4 >> b).map(b => [x + i * 4 + b, y + j, 1, 1]))), c, { clip: true });
  const blades = (p, x, y, w, h, k) => polys(p, Array.from({ length: Math.round(w / 2.4) }, (_, i) => { const u = x - w / 2 + i * 2.4, H = h * (0.5 + 0.5 * Math.abs(Math.sin(i * 2.3 + k))); return [[u - 1.4, y], [u + Math.sin(i * 1.7 + k) * 2, y - H], [u + 1.4, y]]; }), LAWN, { bevel: 1 });
  const daisy = (p, x, y, c, s) => { dots(p, [0, 1, 2, 3, 4].map(k => [x + Math.cos(k * 1.257 - 1.57) * 2 * s, y + Math.sin(k * 1.257 - 1.57) * 2 * s, 1.5 * s]), c, { bevel: 1 }); p.ellipse(x, y, 1.2 * s, 1.2 * s, '#ffd860', FLAT); };

  /* =====================================================================================
     16. The Pets' Corner
     ===================================================================================== */
  /* a stick, for a given value of stick */
  function branch(p) {
    const B = '#80522f', n = (x, y) => tex(9)(x >> 2, y) * 0.6; for (const q of [[-32, -1, -42, -13, 2], [-22, 0, -27, 11, 1.8], [24, -1, 33, -14, 2.2], [33, -13, 42, -14, 1.3], [35, 1, 42, 11, 1.8], [-42, -12, -45, -19, 1.2]]) p.limb(q[0], q[1], q[2], q[3], q[4], q[4] * 0.6, B, { bevel: 2, tex: n });
    p.tube([[-50, 3], [-30, -1], [-6, 1], [18, -1], [36, 1], [50, -4]], 3.2, 2.8, B, { bevel: 3, tex: n }); p.ellipse(-50, 3, 1.8, 2.6, '#dcb47c', { bevel: 1 }); for (const [x, y, r] of [[-46, -21, -1], [-39, -17, 0.5], [36, -18, -0.6], [45, -16, 0.3], [44, 13, 0.8], [-28, 13, 2]]) p.ellipse(x, y, 4.2, 2.3, '#7ab850', { bevel: 1, rot: r });
  }
  function terrier(p, o) {
    const W = '#f2e6d4', T = '#c07a40', n = mottle(12, 2, 0.35), b = o.b;
    p.tube([[66, 52 + b], [80, 42 + b], [83 + o.tl, 24 + b]], 4.6, 2.8, W, { bevel: 3, tex: n }); for (const s of [-1, 1]) { p.limb(52 + s * 16, 60 + b, 52 + s * 21, 78, 6.6, 4.4, W, { bevel: 4, tex: n, dark: 0.28 }); p.ellipse(52 + s * 22, 80.4, 6, 3.4, W, { bevel: 2, dark: 0.28 }); }
    shag(p, 52, 57 + b, 21, 19, 22, 0.16, W, { bevel: 8, tex: n }, 4); p.blob([[32, 50 + b], [40, 42 + b], [46, 52 + b], [42, 66 + b], [33, 64 + b]], T, opt(CLIP, { bevel: 2, tex: n }));
    // where the lawn got in
    p.blob([[57, 52 + b], [66, 50 + b], [71, 58 + b], [67, 68 + b], [58, 67 + b]], '#3a1a2c', { bevel: 1 }); strokes(p, [[[56, 55 + b], [64, 53 + b], [72, 56 + b]], [[56, 60 + b], [64, 58.6 + b], [72, 61 + b]], [[57, 65 + b], [64, 64 + b], [70, 66 + b]]], 2.2, BONE, { bevel: 1 });
    p.limb(41, 62 + b, o.pl[0], o.pl[1], 6.6, 5, W, { bevel: 4, tex: n }); if (o.open) { polys(p, [-5, 0, 5].map(u => [[o.pl[0] + u - 1.6, o.pl[1] - 5], [o.pl[0] + u * 1.3, o.pl[1] - 12 + Math.abs(u) * 0.3], [o.pl[0] + u + 1.6, o.pl[1] - 5]]), '#4a3440', { bevel: 1, edge: true }); p.ellipse(o.pl[0], o.pl[1], 8.4, 7.4, W, { bevel: 4, tex: n }); p.ellipse(o.pl[0], o.pl[1] + 2, 3.6, 2.8, '#d8788c', { bevel: 1 }); dots(p, [[o.pl[0] - 4.6, o.pl[1] - 2.4, 1.6], [o.pl[0], o.pl[1] - 4, 1.6], [o.pl[0] + 4.6, o.pl[1] - 2.4, 1.6]], '#d8788c'); }
    else { p.ellipse(o.pl[0] - 0.6, o.pl[1] + 1.4, 7, 4, W, { bevel: 3 }); strokes(p, [-2.4, 1.6].map(u => [[o.pl[0] + u, o.pl[1]], [o.pl[0] + u, o.pl[1] + 4]]), 1, '#6a4c48'); }
    p.limb(62, 64 + b, o.pr[0], o.pr[1], 3, 2.4, BONE, { bevel: 2 }); if (o.open) { for (const u of [-5, -1.6, 1.8, 5.2]) { p.limb(o.pr[0] + u * 0.5, o.pr[1], o.pr[0] + u, o.pr[1] - 7 + Math.abs(u) * 0.3, 1.9, 1.5, BONE, { bevel: 1 }); p.limb(o.pr[0] + u, o.pr[1] - 7 + Math.abs(u) * 0.3, o.pr[0] + u * 1.5, o.pr[1] - 12 + Math.abs(u) * 0.5, 1.2, 0.6, '#4a3440', { bevel: 1 }); } p.ellipse(o.pr[0], o.pr[1] + 0.6, 4.4, 3.8, BONE, { bevel: 2 }); }
    else dots(p, [[o.pr[0] - 3, o.pr[1] + 2, 2.6, 2], [o.pr[0] + 0.6, o.pr[1] + 2.6, 2.6, 2], [o.pr[0] + 4, o.pr[1] + 2, 2.6, 2]], BONE, { bevel: 2 }); p.limb(62, 62 + b, 62 + (o.pr[0] - 62) * 0.3, 64 + b + (o.pr[1] - 64) * 0.3, 6, 4.6, W, { bevel: 4, tex: n });
    if (o.drop) p.with({ x: 52, y: 78, rot: 0.03, sx: 0.98, sy: 0.7 }, () => branch(p));
    p.with({ x: o.hx, y: o.hy + b, sx: o.s, sy: o.s, rot: o.t }, () => {
      p.part('#4a90d8', g => { g.lineWidth = 4.6; g.moveTo(-14, 15); g.quadraticCurveTo(0, 24, 14, 15); g.stroke(); return 'stroked'; }, { bevel: 2 }); if (!o.open) p.ellipse(0, 24, 4, 4, GOLD, { bevel: 2, sheen: 1 });
      shag(p, 0, -3, 17, 15, 20, 0.12, T, { bevel: 7, tex: n }, 6); p.poly([[-3, -17], [3, -17], [5, 2], [-5, 2]], W, opt(CLIP, { tex: n }));
      for (const s of [-1, 1]) { p.poly([[s * 7, -15], [s * 15, -21 - o.ear], [s * 23, -9 - o.ear], [s * 20, 0 - o.ear], [s * 13, -8]], T, { bevel: 3, dark: 0.2, tex: n }); }
      if (o.open) { p.blob([[-10, 8], [10, 8], [11, 19], [5, 26], [-5, 26], [-11, 19]], W, { bevel: 4, tex: n, dark: 0.12 }); p.blob([[-8, 6], [8, 6], [8, 17], [0, 22], [-8, 17]], '#4a1024', { bevel: 1 }); p.blob([[-4.6, 13], [4.6, 13], [6, 22], [1, 29], [-4, 23]], '#e8788a', { bevel: 3 }); teeth(p, [-8, 18], [0, 23], [8, 18], 7, -4, '#fff6e0', { fang: [0, 6] }); }
      if (!o.open) { p.blob([[-10, 10], [10, 10], [8, 20], [0, 23], [-8, 20]], W, { bevel: 3, tex: n, dark: 0.18 }); if (!o.ball) p.with({ x: 0, y: 13, rot: o.st }, () => branch(p)); }
      shag(p, 0, 4, 13.6, 9, 16, 0.24, W, { bevel: 5, tex: n }, 9); if (o.open) teeth(p, [-9, 8], [0, 11], [9, 8], 7, 4, '#fff6e0', { fang: [1, 5] }); else teeth(p, [-9, 9.6], [0, 11.6], [9, 9.6], 7, 3.4, '#fff6e0', { fang: [1, 5] });
      p.ellipse(0, -1.4, 5, 3.8, '#241420', { bevel: 3, sheen: 1 }); strokes(p, [[[0, 2], [0, 6]]], 1.2, '#6a4c48');
      for (const s of [-1, 1]) { p.ellipse(s * 8.6, -7.4, 4, 3.8, '#2a1226', FLAT); p.glow(s * 8.6, -7.4, 2 * o.e, '#ffce60', 8); polys(p, [[[s * 3.4, -11], [s * 9, -14.4], [s * 14.6, -10.6], [s * 13, -9], [s * 5, -9]]], W, { bevel: 1, edge: true }); }
    });
  }
  K.goodBoy = terrier;                                     // he is also met, with a ball: areas-a.js
  def('petscorner_terrier', 112, 88, 0.8, (p, o) => p.with({ x: 4, y: 4 }, () => terrier(p, o)), [
    { b: 0, tl: -3, pl: [40, 79], pr: [63, 79], hx: 52, hy: 29, s: 1, t: 0, ear: 0, st: 0, e: 1 }, { b: 1.4, tl: 6, pl: [40, 79], pr: [63, 79], hx: 52, hy: 30, s: 1, t: 0.05, ear: 1, st: 0.05, e: 0.8 },
    { b: -6, tl: 2, pl: [22, 45], pr: [83, 44], hx: 52, hy: 33, s: 1.22, t: -0.04, ear: 5, open: 1, drop: 1, e: 1.35 }]);

  /* he has seen everything, and says so. The cage came with him */
  function budgie(p, o) {
    const G = '#62c24a', Y = '#f6dc4c', n = tex(17, 0.3), b = o.b, bar = '#e0c078';
    for (const s of [-1, 1]) { p.limb(46 + s * 9, 82, 46 + s * 11, 93, 2.4, 2, '#e8a090', { bevel: 2 }); for (const u of [-5, 0, 5]) p.limb(46 + s * 11, 93, 46 + s * 11 + u, 98, 1.7, 1.2, '#e8a090', { bevel: 1 }); }
    p.poly([[40, 78], [52, 78], [49, 98], [43, 98]], '#3a7ab0', { bevel: 2, dark: 0.2 });
    // wings, where the bars allow
    for (const s of [-1, 1]) p.with({ x: 46 + s * 24, y: 50 + b, rot: s * o.w, sx: s }, () => { p.blob([[-6, -8], [6, -9], [14 * o.wl, 6], [17 * o.wl, 24], [8 * o.wl, 20], [2, 22], [-5, 12]], G, { bevel: 5, tex: n }); strokes(p, [[[-2, -4], [8 * o.wl, 0]], [[-1, 1], [11 * o.wl, 6]], [[0, 7], [13 * o.wl, 13]], [[2, 13], [14 * o.wl, 19]]], 2, '#26402c'); strokes(p, [[[-2, -2], [8 * o.wl, 2]], [[-1, 4], [11 * o.wl, 9]], [[0, 10], [13 * o.wl, 16]]], 1.2, Y); });
    p.ellipse(46, 58 + b * 0.5, 25, 26, G, { bevel: 12, tex: (x, y) => ((x + (y >> 2 & 1) * 3) % 6 < 1 && y % 4 < 2 ? 0.7 : 0) + n(x, y) });
    // the cage
    p.part(bar, g => { g.lineWidth = 2.2; for (const u of [-28, -17, -6, 6, 17, 28]) { g.moveTo(46 + u * 0.5, 36); g.bezierCurveTo(46 + u * 1.05, 42, 46 + u * 1.08, 60, 46 + u, 83); } g.stroke(); return 'stroked'; }, { bevel: 1, sheen: 0.9 }); for (const [y, w] of [[56, 30], [70, 30]]) p.part(bar, g => { g.lineWidth = 2; g.moveTo(46 - w, y - 2); g.quadraticCurveTo(46, y + 5, 46 + w, y - 2); g.stroke(); return 'stroked'; }, { bevel: 1, sheen: 0.9 });
    p.poly([[14, 80], [78, 80], [76, 88], [16, 88]], '#c89848', { bevel: 3, sheen: 0.7 }); for (const x of [22, 34, 46, 58, 70]) p.ellipse(x, 84, 2, 1.6, '#8a5c28', FLAT);
    // little bell, little door, little sign
    p.poly([[38, 57], [54, 57], [54, 75], [38, 75]], '#fff2d8', { bevel: 1 }); strokes(p, [[[41, 61], [51, 61]], [[41, 65], [50, 65]], [[41, 69], [47, 69]]], 1.2, '#8a3a4a'); p.line([[46, 53], [46, 57]], 1.4, '#8a5c28');
    p.with({ x: o.hx, y: o.hy + b, sx: o.s, sy: o.s, rot: o.t }, () => {
      p.blob([[-19, 6], [-20, -10], [-12, -23], [0, -26], [12, -23], [20, -10], [19, 6], [12, 16], [0, 19], [-12, 16]], Y, { bevel: 9, tex: n }); strokes(p, [[[-19, -9], [-14, -12], [-10, -18]], [[-20, -4], [-13, -7]], [[-20, 1], [-14, -1]], [[19, -9], [14, -12], [10, -18]], [[20, -4], [13, -7]], [[20, 1], [14, -1]], [[-9, -24], [-6, -20]], [[9, -24], [6, -20]], [[0, -26], [0, -21]]], 2, '#3a3424');
      for (const s of [-1, 1]) { p.ellipse(s * 9.4, -5, 5.6, 5.8, '#fffbea', { bevel: 2 }); p.ellipse(s * 9.4 - s * 0.8, -5, 3, 3.2, '#1b0f1c', FLAT); p.glow(s * 9.4 - s * 0.8, -5, 1.5 * o.e, '#ff6a5a', 6); p.limb(s * 4, -11 + o.br, s * 15, -12.6 - o.br * 0.6, 1.4, 1, '#3a3424', { bevel: 0 }); p.ellipse(s * 13, 8.6, 3.6, 3, '#6a7ae0', { bevel: 1 }); dots(p, [[s * 7.4, 13.6, 1.5], [s * 11.6, 13.4, 1.4]], '#2a2430'); }
      if (o.open) { p.blob([[-6.6, 5], [6.6, 5], [6, 15], [0, 19], [-6, 15]], '#c88a3c', { bevel: 2 }); p.blob([[-5, 3], [5, 3], [4.4, 13], [0, 16], [-4.4, 13]], '#4a1024', FLAT); p.blob([[-2.6, 9], [2.6, 9], [2, 14.6], [-2, 14.6]], '#c8607a', { bevel: 1 }); }
      p.blob([[-6.4, -1], [0, -5], [6.4, -1], [5, 5], [1.6, o.open ? 8 : 12], [0, o.open ? 10 : 14], [-1.6, o.open ? 8 : 12], [-5, 5]], '#e8a848', { bevel: 4, sheen: 0.8 }); p.blob([[-6, -2], [0, -5.6], [6, -2], [4, 1], [-4, 1]], '#6aa8e0', { bevel: 2 }); dots(p, [[-2.6, -1.4, 0.8], [2.6, -1.4, 0.8]], DARK);
    });
    if (o.open) strokes(p, [[[8, 12], [15, 17]], [[2, 26], [11, 27]], [[84, 12], [77, 17]], [[90, 26], [81, 27]]], 2.2, '#fff2c8', { clip: false, bevel: 1 });
    // bent bars where the head came out
    p.part(bar, g => { g.lineWidth = 2.2; for (const s of [-1, 1]) { g.moveTo(46 + s * 15, 42 + b); g.quadraticCurveTo(46 + s * 25, 39 + b, 46 + s * 27, 31 + b); g.moveTo(46 + s * 9, 45 + b); g.quadraticCurveTo(46 + s * 14, 49 + b, 46 + s * 20, 45 + b); } g.stroke(); return 'stroked'; }, { bevel: 1, sheen: 0.9 });
  }
  def('petscorner_budgie', 124, 108, 0.79, (p, o) => p.with({ x: 16, y: 9 }, () => budgie(p, o)), [
    { b: 0, w: 0, wl: 1, hx: 46, hy: 25, s: 1, t: 0, br: 1, e: 1 }, { b: 1.6, w: 0.12, wl: 0.95, hx: 46, hy: 25, s: 1, t: 0.16, br: 0, e: 0.8 }, { b: -1, w: -1.15, wl: 1.35, hx: 46, hy: 25, s: 1.14, t: -0.06, br: 3, open: 1, e: 1.4 }]);

  /* October to March, and nobody so much as knocked */
  function tortoise(p, o) {
    const S = '#b88a40', SK = '#a8a878', n = tex(21, 0.4), wr = (x, y) => (y % 5 === 0 ? -0.8 : 0) + n(x, y), b = o.b;
    for (const [s, l] of [[-1, o.lL], [1, o.lR]]) { p.limb(56 + s * 30, 62, 56 + s * 41, 78, 9, 7, SK, { bevel: 5, tex: wr, dark: 0.25 }); joint(p, [56 + s * 24, 62 + b], [56 + s * 31, 70 - l * 0.4], [56 + s * 27, 80 - l], 10, 9, 8.6, SK, { bevel: 6, tex: wr }); polys(p, [-6, -1.6, 2.8].map(u => [[56 + s * 27 + u, 82 - l], [56 + s * 27 + u + 3.8, 82 - l], [56 + s * 27 + u + 2, 88 - l]]), '#efe2c4', { bevel: 1, edge: true }); }
    // earth, still on
    p.blob([[8, 60 + b], [10, 40 + b], [24, 20 + b], [44, 9 + b], [68, 9 + b], [88, 20 + b], [102, 40 + b], [104, 60 + b], [82, 68 + b], [30, 68 + b]], S, { bevel: 16, tex: n }); const D = '#6a4426';
    strokes(p, [[[56, 9 + b], [56, 20 + b]], [[38, 24 + b], [56, 20 + b], [74, 24 + b], [78, 42 + b], [56, 48 + b], [34, 42 + b], [38, 24 + b]], [[38, 24 + b], [24, 20 + b]], [[74, 24 + b], [88, 20 + b]], [[34, 42 + b], [14, 46 + b]], [[78, 42 + b], [98, 46 + b]]], 2.4, D); strokes(p, [[[42, 27 + b], [56, 24 + b], [70, 27 + b], [73, 40 + b]], [[18, 38 + b], [28, 26 + b]], [[94, 38 + b], [84, 26 + b]]], 1.6, '#e0b868');
    const B = Math.round(b); word(p, 'GERALD', 45, 29 + B, '#fff8e8'); rects(p, [[45, 36 + B, 23, 1]], '#fff8e8', { clip: true });
    p.blob([[14, 34 + b], [26, 17 + b], [44, 6 + b], [62, 7 + b], [54, 13 + b], [40, 15 + b], [30, 25 + b], [20, 36 + b]], '#6a4636', { bevel: 4, tex: mottle(5, 2, 0.8) }); blades(p, 40, 11 + b, 22, 10, 1); blades(p, 22, 27 + b, 12, 7, 3); daisy(p, 34, 5 + b, '#fff4f0', 1.2); daisy(p, 48, 2.6 + b, '#ff9cc4', 1.2);
    // two lolly sticks and some string
    p.limb(76, 16 + b, 80, -6 + b, 2, 2, '#e8cc98', { bevel: 1 }); p.limb(71, 0 + b, 87, 3 + b, 2, 2, '#e8cc98', { bevel: 1 }); p.ellipse(79, 1.4 + b, 2.6, 2.6, '#d8485a', { bevel: 1 });
    p.part(S, g => { g.lineWidth = 7; g.moveTo(9, 60 + b); g.quadraticCurveTo(56, 78 + b, 103, 60 + b); g.stroke(); return 'stroked'; }, { bevel: 3, tex: (x, y) => (x % 13 < 1 ? -1.4 : 0) + n(x, y) }); p.blob([[36, 66 + b], [56, 60 + b], [76, 66 + b], [70, 75 + b], [42, 75 + b]], '#3a2018', { bevel: 1 });
    p.tube([[56, 68 + b], [56 + (o.hx - 56) * 0.5, (68 + o.hy) / 2 + 5], [o.hx, o.hy + 6]], 11, 9.6 * o.s, SK, { bevel: 6, tex: wr });
    p.with({ x: o.hx, y: o.hy, sx: o.s, sy: o.s, rot: o.t }, () => {
      if (o.open) { p.blob([[-11, 6], [11, 6], [9, 18], [0, 21], [-9, 18]], SK, { bevel: 4, tex: n, dark: 0.15 }); p.blob([[-9, 4], [9, 4], [7, 15], [0, 17], [-7, 15]], '#6a1a34', { bevel: 1 }); p.ellipse(0, 13, 4.4, 3, '#e08a98', { bevel: 2 }); }
      p.blob([[-14, 2], [-13, -10], [-6, -16], [6, -16], [13, -10], [14, 2], [8, 8], [0, 10], [-8, 8]], SK, { bevel: 7, tex: n }); strokes(p, [[[-7, -13], [0, -11.6], [7, -13]], [[-6, -10], [0, -8.8], [6, -10]]], 1, '#6c6c48'); p.blob([[-10, 4], [0, 1], [10, 4], [6, 8], [0, 11.6], [-6, 8]], '#d8cc94', { bevel: 3 }); dots(p, [[-2, 2.6, 0.9], [2, 2.6, 0.9]], DARK); if (!o.open) strokes(p, [[[-11, 5.4], [-5, 8.6], [0, 10], [5, 8.6], [11, 5.4]]], 1.2, '#4a3c28');
      for (const s of [-1, 1]) { p.ellipse(s * 8, -4, 4.6, 4, '#2a1a20', FLAT); p.glow(s * 7.6, -3.4, 1.7 * o.e, '#ffd860', 6); p.poly([[s * 2, -4.6], [s * 4, -8.6], [s * 13, -8], [s * 13.6, -4.6]], SK, { bevel: 2, light: 0.1 }); dots(p, [[s * 9, -0.2, 2.4, 0.9]], '#7c7c54'); }
    });
  }
  def('petscorner_tortoise', 116, 100, 0.94, (p, o) => p.with({ x: 2, y: 11 }, () => tortoise(p, o)), [
    { b: 0, lL: 0, lR: 0, hx: 56, hy: 62, s: 1, t: 0, e: 1 }, { b: 1.2, lL: 5, lR: 0, hx: 54, hy: 64, s: 1, t: -0.08, e: 0.7 }, { b: -2, lL: 0, lR: 4, hx: 58, hy: 55, s: 1.5, t: 0.05, open: 1, e: 1.3 }]);

  /* he knows about the first two */
  function hamster(p, o) {
    const H = '#e09a48', W = '#fff0dc', ST = '#a4b0c4', n = mottle(31, 2, 0.35), b = o.b, cx = 48, cy = 47;
    p.part(ST, g => { g.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = o.a + i * PI / 4; g.moveTo(cx + Math.cos(a) * 41, cy + Math.sin(a) * 41); g.lineTo(cx - Math.cos(a) * 41, cy - Math.sin(a) * 41); } g.stroke(); return 'stroked'; }, { bevel: 1, dark: 0.35 }); ring(p, cx, cy, 41, 41, 6, ST, { bevel: 3, sheen: 0.9 }); p.part('#5c6880', g => { g.lineWidth = 1.6; for (let i = 0; i < 28; i++) { const a = o.a + i * PI / 14; g.moveTo(cx + Math.cos(a) * 38.6, cy + Math.sin(a) * 38.6); g.lineTo(cx + Math.cos(a) * 43.4, cy + Math.sin(a) * 43.4); } g.stroke(); return 'stroked'; }, CLIP);
    p.with({ x: cx, y: cy + b, sx: o.s, sy: o.s, rot: o.t }, () => {
      for (const s of [-1, 1]) { p.ellipse(s * 12, 33, 8.4, 4.4, '#f0a8a0', { bevel: 3 }); strokes(p, [[[s * 12 - 3, 32], [s * 12 - 3, 37]], [[s * 12 + 2, 32], [s * 12 + 2, 37]]], 1, '#a85c64'); }
      p.blob([[-20, 28], [-22, 12], [-14, 0], [14, 0], [22, 12], [20, 28], [0, 34]], H, { bevel: 9, tex: n }); p.blob([[-11, 30], [-12, 14], [0, 8], [12, 14], [11, 30]], W, { bevel: 4, tex: n }); strokes(p, [[[2, 14], [1, 22], [2, 31]]], 1.2, '#7a3a48'); strokes(p, [[[-1.6, 17], [5, 16]], [[-2, 21], [5, 20.6]], [[-2, 25], [5, 25]], [[-1, 29], [5, 29]]], 1.2, '#7a3a48');
      for (const s of [-1, 1]) { p.ellipse(s * 14, -21, 7.4, 7.6, H, { bevel: 4, tex: n }); p.ellipse(s * 14, -20, 4.2, 4.6, '#f0a8a0', { bevel: 2 }); } p.poly([[17, -29], [23, -27], [19, -22]], '#3a2438', FLAT);
      p.blob([[-19, -4], [-16, -18], [0, -25], [16, -18], [19, -4], [26 + o.ch, 6], [20, 16], [0, 17], [-20, 16], [-26 - o.ch, 6]], H, { bevel: 9, tex: n }); p.blob([[-4, -24], [4, -24], [6, -8], [16, 2], [14, 14], [0, 16], [-14, 14], [-16, 2], [-6, -8]], W, opt(CLIP, { bevel: 4, tex: n }));
      if (o.open) { p.blob([[-8, 3], [8, 3], [8, 13], [0, 17], [-8, 13]], '#4a1024', { bevel: 1 }); p.ellipse(0, 13.4, 5, 2.6, '#e8788a', { bevel: 1 }); }
      p.ellipse(0, -2, 3, 2.2, '#e87890', { bevel: 1, sheen: 1 }); strokes(p, [[[0, 0], [0, 3], [-5, 5]], [[0, 3], [5, 5]]], 1.2, '#7a4a40'); p.rect(-3.4, 3.4, 3.2, o.open ? 9 : 6.4, '#ffe8a0', { bevel: 1 }); p.rect(0.2, 3.4, 3.2, o.open ? 9 : 6.4, '#ffe8a0', { bevel: 1 });
      p.ellipse(-9, -8, 5, 5.2, '#1c0f1c', { bevel: 1 }); p.glow(-9, -8, 2.3 * o.e, '#ff8a4a', 8); p.poly([[-15, -13.4], [-4, -10], [-5, -14], [-13, -17]], H, { bevel: 1, tex: n }); strokes(p, [[[5.4, -12], [13, -4]], [[13, -12], [5.4, -4]]], 2.6, '#3a1c30');
      strokes(p, [[[-17, 3], [-29, 0]], [[-17, 6], [-29, 7]], [[17, 3], [29, 0]], [[17, 6], [29, 7]]], 0.9, '#fff4e4', { clip: false }); strokes(p, [[[14, 6], [21, 10]], [[15, 11], [19, 5]]], 1.2, '#7a3a48');
    });
    for (const [s, q] of [[-1, o.hL], [1, o.hR]]) { joint(p, [cx + s * 16, cy + 14 + b], [(cx + s * 16 + q[0]) / 2 + s * 3, (cy + 14 + q[1]) / 2 + 4], q, 5, 4.4, 3.6, H, { bevel: 3, tex: n }); for (const u of [-3, 0, 3]) p.limb(q[0] + u * 0.6, q[1], q[0] + u * 1.3 + s, q[1] - 5, 1.6, 1.2, '#f0a8a0', { bevel: 1 }); }
    p.with({ x: cx - 2, y: Math.round(cy + 24 + b) }, () => { p.rect(-5, 0, 10, 9, GOLD, { bevel: 2, sheen: 0.8 }); word(p, '3', -1, 2, '#5a3020'); });
  }
  def('petscorner_hamster', 100, 96, 0.7, (p, o) => p.with({ x: 2, y: 3 }, () => hamster(p, o)), [
    { b: 0, a: 0.1, s: 1, t: 0, ch: 0, hL: [15, 58], hR: [81, 58], e: 1 }, { b: 1.5, a: 0.48, s: 1, t: 0.07, ch: 2, hL: [14, 50], hR: [82, 64], e: 0.8 }, { b: -4, a: 0.3, s: 1.24, t: -0.05, ch: 0, hL: [13, 34], hR: [83, 32], open: 1, e: 1.4 }]);

  /* eight down */
  function duchess(p, o) {
    const G = '#e68c34', GD = '#a4501c', W = '#fff0e0', n = mottle(41, 2, 0.3), b = o.b, S = '#b0a0c4';
    const stone = (x, y, w, h, r, t) => p.with({ x, y, rot: r }, () => { p.part(S, g => { g.moveTo(-w, 0); g.lineTo(-w, -h + w); g.arc(0, -h + w, w, PI, 0); g.lineTo(w, 0); g.closePath(); }, { bevel: 4, tex: tex(6, 0.5) }); if (t) { let u = -[...t].reduce((a, ch) => a + (ch === 'I' ? 3 : 6), 0) / 2; const Y = -h + w - 3, L = []; for (const ch of t) { if (ch === 'I') L.push([[u + 1.5, Y], [u + 1.5, Y + 6]]); else L.push([[u + 0.6, Y], [u + 3, Y + (ch === 'V' ? 6 : 3)]], [[u + 5.4, Y], [u + 3, Y + (ch === 'V' ? 6 : 3)]]); if (ch === 'X') L.push([[u + 3, Y + 3], [u + 0.6, Y + 6]], [[u + 3, Y + 3], [u + 5.4, Y + 6]]); u += ch === 'I' ? 3 : 6; } strokes(p, L, 1.5, '#4a3860'); rects(p, [[-w + 4, -h + w + 5.4, w * 2 - 8, 1]], '#7c6a94', { clip: true }); } });
    p.tube(o.tail, 9, 6, G, { bevel: 6, tex: n }); const T = o.tail; for (let i = 1; i < T.length; i++) { const u = T[i - 1], v = T[i], m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], a = Math.atan2(v[1] - u[1], v[0] - u[0]) + PI / 2; strokes(p, [[[m[0] - Math.cos(a) * 9, m[1] - Math.sin(a) * 9], [m[0] + Math.cos(a) * 9, m[1] + Math.sin(a) * 9]]], 4, GD); } const E = T[T.length - 1]; p.ellipse(E[0], E[1], 7, 7, W, { bevel: 4, tex: n });
    stone(6, 144, 10, 40, -0.14, 'VII'); stone(161, 142, 11, 38, 0.16, 'VIII'); stone(26, 148, 12, 34, -0.1, 'II'); stone(146, 149, 13, 36, 0.12, 'VI');
    // the lady herself
    p.blob([[44, 153], [38, 128], [50, 98], [84, 84], [118, 98], [130, 128], [124, 153]], G, { bevel: 18, tex: n }); strokes(p, [[[40, 126], [54, 122], [60, 128]], [[41, 137], [54, 133], [60, 139]], [[48, 112], [60, 110], [64, 115]], [[127, 114], [118, 112]], [[46, 147], [56, 144]]], 4, GD);
    for (const s of [-1, 1]) { p.ellipse(84 + s * 32, 150, 15, 6, W, { bevel: 4 }); strokes(p, [-5, 0, 5].map(u => [[84 + s * 32 + u, 147], [84 + s * 32 + u, 156]]), 1.2, '#b0806c'); }
    // the side the moths had
    p.blob([[108, 112], [120, 110], [126, 124], [122, 140], [110, 140], [104, 126]], '#38142a', { bevel: 1 }); strokes(p, [0, 1, 2, 3].map(i => [[104, 116 + i * 7], [114, 113.6 + i * 7], [126, 118 + i * 7]]), 2.8, BONE, { bevel: 1 });
    stone(10, 153, 10, 26, -0.16, 'I'); stone(42, 154, 10, 25, 0.06, 'V'); stone(162, 153, 11, 28, 0.14, 'IV'); stone(128, 154, 10, 24, -0.06, 'III');
    shag(p, 84, 112 + b, 21, 24, 18, 0.2, W, { bevel: 8, tex: n }, 8);
    // the ninth
    p.with({ x: o.nx, y: 154 }, () => { p.part('#d8cce4', g => { g.moveTo(-17, 0); g.lineTo(-17, -16); g.arc(0, -16, 17, PI, 0); g.lineTo(17, 0); g.closePath(); }, { bevel: 5, tex: tex(6, 0.35) }); p.part('#a898bc', g => { g.lineWidth = 1.4; g.moveTo(-12, -4); g.lineTo(-12, -16); g.arc(0, -16, 12, PI, 0); g.lineTo(12, -4); g.closePath(); g.stroke(); return 'stroked'; }, CLIP); });
    const leg = (a, e, q, dk, u) => { joint(p, a, e, q, 12, 10, 8, G, { bevel: 7, tex: n, dark: dk }); const t = Math.atan2(q[1] - e[1], q[0] - e[0]); strokes(p, [0.2, 0.5, 0.8].map(k => { const x = e[0] + (q[0] - e[0]) * k, y = e[1] + (q[1] - e[1]) * k; return [[x - Math.sin(t) * 10 * u, y + Math.cos(t) * 10 * u], [x - Math.sin(t) * 2 * u, y + Math.cos(t) * 2 * u]]; }), 3.4, GD); };
    const paw = (q, r, cl) => p.with({ x: q[0], y: q[1], rot: r, sx: cl ? 1.35 : 1, sy: cl ? 1.35 : 1 }, () => { if (cl) polys(p, [-8, -2.8, 2.8, 8].map(u => [[u - 2, 7], [u * 1.35, 19 - Math.abs(u) * 0.3], [u + 2, 7]]), '#fff8e8', { bevel: 1, edge: true }); p.ellipse(0, 2, 10.6, 8, W, { bevel: 5 }); dots(p, [-7.6, -2.6, 2.6, 7.6].map(u => [u, 6.6 - Math.abs(u) * 0.16, 3.2, 3.2]), W, { bevel: 2, edge: true }); if (cl) { p.ellipse(0, 0, 5, 3.6, '#f08a9c', { bevel: 2 }); dots(p, [-6, -2, 2, 6].map(u => [u, 5.6, 1.6]), '#f08a9c'); } });
    leg([100, 100 + b], o.eR, o.pR, 0.12, -1); paw(o.pR, 0); leg([o.claw ? 60 : 68, 100 + b], o.eL, o.pL, 0, o.claw ? -1 : 1); if (!o.claw) paw(o.pL, 0);
    p.with({ x: o.hx, y: o.hy + b, sx: o.s, sy: o.s, rot: o.t }, () => {
      // for her own good, the vet said. He is the third stone
      p.part(W, g => { for (let i = 0; i < 44; i++) { const a = i / 44 * 2 * PI, k = i & 1 ? 50 : 45.6; i ? g.lineTo(Math.cos(a) * k, 8 + Math.sin(a) * k * 0.9) : g.moveTo(k, 8); } g.closePath(); }, { bevel: 4, }); p.part('#b8a4bc', g => { g.lineWidth = 1.5; for (let i = 0; i < 44; i += 2) { const a = i / 44 * 2 * PI; g.moveTo(Math.cos(a) * 24, 8 + Math.sin(a) * 21); g.lineTo(Math.cos(a) * 46, 8 + Math.sin(a) * 41); } g.stroke(); return 'stroked'; }, CLIP); ring(p, 0, 8, 41, 37, 1.6, '#e8a8c4', CLIP);
      const ear = o.er; for (const s of [-1, 1]) { p.poly([[s * 8, -20], [s * (27 + ear * 0.5), -42 + ear], [s * 31, -8]], G, { bevel: 5, tex: n }); p.poly([[s * 14, -19], [s * (25 + ear * 0.5), -34 + ear], [s * 27, -13]], '#f0a0a0', { bevel: 2, dark: 0.1 }); }
      p.blob([[-33, 2], [-30, -14], [-16, -24], [0, -26], [16, -24], [30, -14], [33, 2], [27, 18], [12, 27], [-12, 27], [-27, 18]], G, { bevel: 12, tex: n }); strokes(p, [[[-7, -26], [-6, -14]], [[0, -27], [0, -12]], [[7, -26], [6, -14]], [[-33, -2], [-22, -1]], [[-33, 6], [-22, 5]], [[33, -2], [22, -1]], [[33, 6], [22, 5]]], 3.4, GD);
      if (o.open) { p.blob([[-13, 12], [13, 12], [13, 26], [0, 33], [-13, 26]], G, { bevel: 4, tex: n, dark: 0.1 }); p.blob([[-11, 9], [11, 9], [10, 24], [0, 29], [-10, 24]], '#4a0f28', { bevel: 1 }); p.blob([[-5, 19], [5, 19], [5, 26], [-5, 26]], '#e8788a', { bevel: 2 }); teeth(p, [-9, 25], [0, 30], [9, 25], 6, -4, '#fff8e8', { fang: [0, 5] }); }
      for (const s of [-1, 1]) p.ellipse(s * 7.6, 12, 10, 7.4, W, { bevel: 5, tex: n }); if (o.open) polys(p, [[[-9, 16], [-4, 17.6], [-7, 28]], [[9, 16], [4, 17.6], [7, 28]]], '#fff8e8', { bevel: 1, edge: true }); else { p.ellipse(0, 20, 7, 4, W, { bevel: 2 }); strokes(p, [[[0, 9], [0, 14], [-6, 17.6], [-12, 16]], [[0, 14], [6, 17.6], [12, 16]]], 1.6, '#7a3c3c'); }
      p.poly([[-4.6, 4], [4.6, 4], [0, 9]], '#e87088', { bevel: 2, sheen: 0.8 }); dots(p, [[-11, 11, 0.9], [-8, 14, 0.9], [11, 11, 0.9], [8, 14, 0.9]], '#8a5040'); strokes(p, [[[-15, 11], [-40, 6]], [[-15, 14], [-41, 15]], [[-14, 16], [-37, 24]], [[15, 11], [40, 6]], [[15, 14], [41, 15]], [[14, 16], [37, 24]]], 1.2, '#7a5478', { clip: false });
      // one eye for you, one for somewhere else
      p.blob([[-24, -4], [-14, -11], [-5, -2], [-13, 4]], '#24101e', FLAT); p.glowPath('#b8f040', g => { g.moveTo(-22, -4); g.quadraticCurveTo(-14, -12, -6.4, -2); g.quadraticCurveTo(-13, 4.6, -22, -4); }); p.glow(-14, -3.6, 0.5, '#c8ff50', 12 * o.e); p.ellipse(-14, -3.6, o.open ? 2.6 : 1.4, 5, '#1a0a18', FLAT); p.poly([[-25, -8], [-16, -13], [-4, -6], [-5, -3], [-15, -9.6], [-24, -4.6]], GD, { bevel: 1 });
      p.blob([[24, -4], [14, -11], [5, -2], [13, 5]], '#24101e', { bevel: 1 }); strokes(p, [[[12, -18], [16, -6], [13, 9]]], 1.8, '#7a3040'); strokes(p, [[[9, -12], [18, -14]], [[11, 7], [18, 5]]], 1.8, '#7a3040');
      // a tiara, formerly a wren
      p.part(GOLD, g => { g.lineWidth = 4; g.moveTo(-15, -25); g.quadraticCurveTo(0, -30, 15, -25); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 1 }); polys(p, [[[-14, -27], [-13, -36], [-9, -28.4]], [[-7, -29], [-5, -40], [-2, -29.6]], [[14, -27], [13, -36], [9, -28.4]], [[7, -29], [5, -40], [2, -29.6]]], BONE, { bevel: 1, edge: true }); p.ellipse(0, -30, 3.4, 3.4, '#58c8d8', { bevel: 2, sheen: 1 });
    });
    if (o.claw) paw(o.pL, o.pr, 1); else { p.with({ x: 84 + (o.hx - 84) * 0.6, y: 98 + b }, () => { p.ellipse(0, 0, 6.6, 6.6, GOLD, { bevel: 4, sheen: 1 }); rects(p, [[-4, 1, 8, 1.6]], '#5a3020'); p.ellipse(0, 3.4, 1.4, 1.4, '#5a3020', FLAT); }); }
  }
  def('petscorner_duchess', 198, 164, 1.26, (p, o) => p.with({ x: 15, y: 9 }, () => duchess(p, o)), [
    { b: 0, tail: [[118, 140], [146, 122], [150, 92], [140, 68], [152, 50]], hx: 84, hy: 48, s: 1, t: 0, er: 0, eL: [68, 116], pL: [75, 126], eR: [101, 116], pR: [94, 126], nx: 84, e: 1 },
    { b: 2, tail: [[118, 140], [148, 124], [154, 96], [146, 72], [130, 58]], hx: 84, hy: 48, s: 1, t: 0.07, er: 3, eL: [67, 117], pL: [74, 127], eR: [102, 117], pR: [93, 127], nx: 84, e: 0.7 },
    { b: 4, tail: [[118, 140], [150, 120], [152, 84], [156, 52], [152, 18]], hx: 92, hy: 52, s: 1.08, t: 0.1, er: 14, open: 1, claw: 1, eL: [27, 94], pL: [18, 52], pr: -0.35, eR: [104, 118], pR: [98, 127], nx: 86, e: 1.4 }]);

  /* =====================================================================================
     17. The Abbot's Cellars
     ===================================================================================== */
  const OAK = '#d89a50', OAKD = '#9a6430', WINE = '#8e1450', WINEL = '#c83a78', WOOL = '#eee2c8', IRON = '#8a8a9c', FLESH = '#eab694', VERT = '#8cf06a';
  const foot = (p, x, y, s, c, d) => p.with({ x, y, sx: s }, () => { p.blob([[-7, 5], [-8, -1], [-3, -5], [4, -4], [11, 1], [12, 5]], c, { bevel: 3, dark: d || 0 }); dots(p, [[11, 3, 2.2], [8, 4, 1.8]], c, { bevel: 1, dark: d || 0 }); strokes(p, [[[-5, -3], [0, 0], [3, 5]], [[4, -4], [2, 0], [-3, 5]]], 2, '#6a3c20'); p.rect(-8, 4.4, 20, 2, '#6a3c20', { bevel: 1 }); });
  const splash = (p, list, c) => { for (const [x, y, r, a] of list) p.with({ x, y, rot: a || 0 }, () => p.blob([[0, -r * 1.8], [r, 0], [0, r], [-r, 0]], c || WINEL, { bevel: 2, sheen: 1 })); };

  /* poverty, chastity, and he would have to look the other one up */
  function friar(p, o) {
    const n = tex(51, 0.28), b = o.b, W = WOOL;
    for (const s of [-1, 1]) foot(p, 54 + s * 15, 110, s, FLESH, s > 0 ? 0.12 : 0);
    // the arm with the bottle
    joint(p, [74, 48 + b], o.eR, o.pR, 9, 10, 9, W, { bevel: 6, tex: n, dark: 0.16 }); p.with({ x: o.pR[0], y: o.pR[1], rot: o.rR }, () => { p.poly([[-3, -8], [3, -8], [3, 6], [8, 13], [8, 34], [-8, 34], [-8, 13], [-3, 6]], '#3f9a50', { bevel: 5, sheen: 1 }); p.rect(-3.4, -10, 7, 4, '#d8b080', { bevel: 1 }); p.rect(-7, 18, 14, 9, '#f4e8cc', { bevel: 1 }); rects(p, [[-5, 20, 9, 1], [-5, 23, 7, 1]], '#8a3a4a', { clip: true }); p.ellipse(0, 1, 6.4, 6, FLESH, { bevel: 4 }); strokes(p, [[[-6, -1], [6, -2]], [[-6, 2.6], [6, 1.6]]], 1, '#b06c58'); });
    // a habit, and what it is a habit of
    p.poly([[30, 68], [78, 68], [84, 100], ...hem(84, 105, 24, 105, 6, 4, 3), [24, 100]], W, { bevel: 7, tex: n, dark: 0.08 }); strokes(p, [[[38, 88], [36, 106]], [[54, 90], [54, 107]], [[70, 88], [73, 106]]], 2, '#b8a488');
    p.blob([[28, 46 + b], [40, 38 + b], [68, 38 + b], [80, 46 + b], [90, 66 + b * 1.6], [84, 86 + b * 1.6], [54, 94 + b * 1.6], [24, 86 + b * 1.6], [18, 66 + b * 1.6]], W, { bevel: 17, tex: n }); const B = b * 1.6;
    const ST = opt(CLIP, { tex: mottle(52, 2, 0.4) }); p.blob([[58, 62 + B], [66, 58 + B], [76, 63 + B], [80, 71 + B], [73, 77 + B], [62, 76 + B], [55, 70 + B]], '#a83068', ST); dots(p, [[50, 63 + B, 2], [54, 58 + B, 1.4], [83, 60 + B, 1.8], [46, 72 + B, 1.5], [40, 64 + B, 1.2], [78, 55 + B, 1.3]], '#a83068', ST); strokes(p, [[[62, 74 + B], [62, 86 + B]], [[69, 76 + B], [70, 82 + B]], [[75, 74 + B], [76, 87 + B]]], 2.6, '#a83068', ST); p.blob([[61, 65 + B], [67, 62 + B], [73, 66 + B], [73, 72 + B], [65, 73 + B]], WINE, ST);
    p.part('#b87838', g => { g.lineWidth = 4.4; g.moveTo(21, 78 + B); g.quadraticCurveTo(54, 98 + B, 87, 78 + B); g.stroke(); return 'stroked'; }, { bevel: 2, tex: x => ((x >> 1) & 1 ? 0.6 : -0.7) }); p.tube([[36, 88 + B], [33, 98], [36, 107]], 1.9, 1.7, '#b87838', { bevel: 1 }); for (const y of [95, 101]) p.ellipse(34, y, 3, 2.6, '#b87838', { bevel: 2 });
    p.with({ x: 62, y: 88 + B }, () => { p.poly([[-1.6, 0], [1.6, 0], [1.6, 4], [5, 4], [5, 7], [1.6, 7], [1.6, 15], [-1.6, 15], [-1.6, 7], [-5, 7], [-5, 4], [-1.6, 4]], OAKD, { bevel: 1 }); });
    p.blob([[30, 44 + b], [54, 36 + b], [78, 44 + b], [72, 56 + b], [54, 60 + b], [36, 56 + b]], W, { bevel: 6, tex: n, dark: 0.12 });
    p.with({ x: 54 + o.hx, y: 28 + b + o.hy, rot: o.t }, () => {
      p.blob([[-20, 6], [-15, 18], [0, 23], [15, 18], [20, 6]], FLESH, { bevel: 5, dark: 0.12 }); for (const s of [-1, 1]) p.ellipse(s * 21, 1, 4.6, 6, FLESH, { bevel: 3 });
      p.blob([[-20, 4], [-19, -10], [-11, -20], [0, -23], [11, -20], [19, -10], [20, 4], [14, 14], [0, 18], [-14, 14]], FLESH, { bevel: 9, tex: tex(53, 0.15) }); p.part('#8a4a24', g => { g.moveTo(-22, 0); g.bezierCurveTo(-24, -16, -14, -18, 0, -17); g.bezierCurveTo(14, -18, 24, -16, 22, 0); g.lineTo(17, -3); g.bezierCurveTo(16, -10, 10, -11.6, 0, -11.6); g.bezierCurveTo(-10, -11.6, -16, -10, -17, -3); g.closePath(); }, { bevel: 3, tex: (x, y) => (x % 3 ? 0.2 : -0.6) });
      if (o.fly) for (const [x, y] of [[-9, -29], [6, -31], [12, -27]]) p.ellipse(x, y, 1.6, 1.4, DARK, FLAT);
      dots(p, [[-12, 4, 5.4, 4], [12, 4, 5.4, 4]], '#e0685c', opt(CLIP, { tex: tex(5, 0.6) })); for (const s of [-1, 1]) { p.ellipse(s * 8, -3, 4.6, 3.8, '#fff6e0', { bevel: 1 }); p.ellipse(s * 8 + o.lk, -2 + (s > 0 ? 0.8 : -0.6), 1.7, 1.9, DARK, FLAT); if (!o.open) p.poly([[s * 8 - 5.4, -3.6 - s * 0.6], [s * 8 - 4, -8], [s * 8 + 4, -8], [s * 8 + 5.4, -3.6 + s * 0.6]], FLESH, { bevel: 1, dark: 0.12 }); p.limb(s * 3.6, -9 + o.br, s * 13, -9.6 - o.br * 0.6, 1.8, 1.2, '#8a4a24', { bevel: 1 }); }
      if (o.open) { p.blob([[-11, 6], [11, 6], [9, 16], [0, 20], [-9, 16]], '#5a1030', { bevel: 1 }); p.ellipse(0, 15.6, 5.6, 3, WINEL, { bevel: 1 }); rects(p, [[-8, 6, 4, 3.4], [-3.4, 6.4, 3.6, 3.6], [5, 6, 3.4, 3.2]], '#fff2d0', { bevel: 1 }); } else { p.blob([[-12, 6], [0, 10], [12, 6], [8, 13], [0, 15], [-8, 13]], '#5a1030', FLAT); rects(p, [[-7, 8.4, 3.4, 2.6], [-3, 9.4, 3, 2.6], [4, 8.6, 3, 2.6]], '#fff2d0'); }
      p.ellipse(0, 2.6, 5.2, 4.8, '#d83c3c', { bevel: 4, sheen: 1 });
    });
    // the arm with the point
    joint(p, [34, 48 + b], o.eL, o.pL, 9.4, 10.4, 9.4, W, { bevel: 6, tex: n }); p.with({ x: o.pL[0], y: o.pL[1], rot: o.rL }, () => { p.part('#b8b8c8', g => { g.lineWidth = 3.6; g.ellipse(-12, -3, 6, 8, 0, 0, 7); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 1 }); p.poly([[-9, -16], [9, -16], [11, 11], [-11, 11]], '#b8b8c8', { bevel: 5, sheen: 1 }); for (const y of [-10, 6]) p.rect(-11, y, 22, 2.4, '#7c7c92', { bevel: 1, clip: true }); p.ellipse(0, -16, 9.4, 2.8, WINE, { bevel: 1, sheen: 1 }); dots(p, [[-6, -18, 3.4], [-1, -20, 4], [5, -18, 3.6]], '#f0c8dc', { bevel: 2, edge: true }); if (!o.open) p.limb(7, -16, 8, -4, 2, 1.2, WINEL, { bevel: 1, sheen: 1 }); p.ellipse(-12, -2, 5, 7, FLESH, { bevel: 4 }); strokes(p, [[[-17, -5], [-8, -5]], [[-17, -1.6], [-8, -1.6]], [[-17, 2], [-8, 2]]], 1, '#b06c58'); });
    if (o.open) splash(p, [[o.pL[0] + 14, o.pL[1] - 16, 3, 1], [o.pL[0] + 24, o.pL[1] - 10, 2.4, 1.6], [o.pL[0] + 6, o.pL[1] - 26, 2.6, 0.4], [o.pL[0] + 20, o.pL[1] - 24, 1.8, 0.9]]); else for (const [x, y, r] of [[18 + o.bub, 14, 1.8], [12, 4 + o.bub, 2.6]]) ring(p, x, y, r, r, 1, '#f0c8dc', { bevel: 0, edge: false });
  }
  def('cellars_friar', 152, 130, 1.12, (p, o) => p.with({ x: 22, y: 13 }, () => friar(p, o)), [
    { b: 0, hx: 0, hy: 0, t: 0.03, lk: -0.6, br: 0, eL: [16, 60], pL: [18, 72], rL: 0, eR: [93, 58], pR: [92, 70], rR: -0.1, bub: 0 }, { b: 1.8, hx: 2, hy: 0, t: 0.13, lk: 0.6, br: -1, eL: [15, 61], pL: [19, 69], rL: 0.12, eR: [94, 60], pR: [91, 72], rR: 0.1, bub: 2 },
    { b: -2, hx: -1, hy: 1, t: -0.1, lk: 0, br: 2.6, open: 1, eL: [14, 36], pL: [20, 21], rL: 0.5, eR: [95, 48], pR: [98, 36], rR: -2.4, bub: 0 }]);

  /* the tasting works both ways */
  function maw(p, o) {
    const n = (x, y) => tex(61)(x, y >> 3) * 0.7, H = '#eec07c', b = o.b, cx = 56, cy = 48 + b, st = (x, y) => (((x - 56 + 80) % 10 + 10) % 10 < 1 ? -1.5 : n(x, y));
    for (const s of [-1, 1]) { p.poly([[56 + s * 14, 84], [56 + s * 32, 78], [56 + s * 35, 97], [56 + s * 17, 97]], OAKD, { bevel: 4, tex: n, dark: 0.12 }); p.blob([[56 + s * 13, 100], [56 + s * 15, 94], [56 + s * 30, 92], [56 + s * 40, 97], [56 + s * 40, 100]], IRON, { bevel: 3, sheen: 0.8 }); }
    // body, going back into the dark
    p.ellipse(cx + 5, cy - 6, 41, 40, IRON, { bevel: 3, dark: 0.4 }); p.ellipse(cx + 3, cy - 3, 43, 42, OAKD, { bevel: 4, dark: 0.15, tex: n }); p.ellipse(cx, cy, 43, 42, '#b4b4c4', { bevel: 3, sheen: 1 }); for (let i = 0; i < 10; i++) p.ellipse(cx + Math.cos(i * 0.628 + 0.2) * 41, cy + Math.sin(i * 0.628 + 0.2) * 40, 1.4, 1.4, '#5c5c70', FLAT);
    p.ellipse(cx, cy, 39, 38, OAKD, { bevel: 2 }); p.ellipse(cx, cy, 35.6, 34.6, H, { bevel: 4, tex: st }); word(p, '1652', cx - 8, Math.round(cy - 31), '#8a4a28');
    // the mouth in the end grain
    const m = o.m; p.blob([[cx - 29, cy + 2], [cx - 14, cy + 5 - m * 0.4], [cx, cy + 6 - m * 0.5], [cx + 14, cy + 5 - m * 0.4], [cx + 29, cy + 2], [cx + 23, cy + 15 + m], [cx + 10, cy + 21 + m], [cx - 10, cy + 21 + m], [cx - 23, cy + 15 + m]], '#3a0822', { bevel: 1 }); p.glow(cx, cy + 14 + m * 0.4, 0.5, WINEL, 16);
    p.tube([[cx - 2, cy + 16 + m * 0.6], [cx + 2 + o.tw, cy + 25 + m], [cx - 1 + o.tw * 2, cy + 34 + m * 1.2]], 8.4, 5, WINEL, { bevel: 4, sheen: 1 }); strokes(p, [[[cx - 1, cy + 18 + m * 0.6], [cx + 2 + o.tw, cy + 25 + m], [cx + o.tw * 2, cy + 33 + m]]], 1.4, WINE); splash(p, [[cx - 14, cy + 30 + m * 1.2, 2.4], [cx + 15, cy + 34 + m, 2]]);
    teeth(p, [cx - 28, cy + 2], [cx, cy + 9 - m], [cx + 28, cy + 2], 7, 11, '#fff0d0', { bevel: 2, edge: true, vary: 0.5, fang: [1, 5] }); teeth(p, [cx - 22, cy + 16 + m], [cx, cy + 25 + m], [cx + 22, cy + 16 + m], 6, -9, '#fff0d0', { bevel: 2, edge: true, vary: 0.5 });
    // knots, and what looks out of them
    for (const s of [-1, 1]) { p.ellipse(cx + s * 15, cy - 11, 8.4, 7.6, OAKD, { bevel: 2 }); p.ellipse(cx + s * 15, cy - 11, 6.4, 5.8, '#1c0a1a', FLAT); p.ellipse(cx + s * 14.4, cy - 10.6, 4.6, 4.4, '#ecffc8', { bevel: 2 }); p.glow(cx + s * 13.8, cy - 10.4, 2.2 * o.e, '#6ae040', 10); p.ellipse(cx + s * 13.6, cy - 10.4, 1.4, 1.8, DARK, FLAT); p.poly([[cx + s * 5, cy - 13 + o.br], [cx + s * 7, cy - 18 + o.br], [cx + s * 25, cy - 23 + o.br * 0.3], [cx + s * 26, cy - 18 + o.br * 0.3]], IRON, { bevel: 2, sheen: 0.9 }); }
    p.rect(cx - 4, cy - 6, 8, 5, GOLD, { bevel: 2, sheen: 1 }); p.limb(cx, cy - 2, cx, cy + 6 - m * 0.4, 3.4, 2.8, GOLD, { bevel: 2, sheen: 1 }); p.rect(cx - 6, cy - 10, 12, 3.4, GOLD, { bevel: 1, sheen: 1 });
    // hoop iron, straightened with a grudge
    for (const [s, e, q, r] of [[-1, o.eL, o.pL, o.rL], [1, o.eR, o.pR, o.rR]]) { joint(p, [cx + s * 38, cy + 4], e, q, 5, 4.4, 4, IRON, { bevel: 3, sheen: 0.9 }); p.ellipse(e[0], e[1], 5.6, 5.6, '#b4b4c4', { bevel: 3, sheen: 1 }); hand(p, q[0], q[1], r, 1.2, '#a4a4b8', { spread: 0.7, claws: '#e4e4f0', clawLen: 6, hook: s, width: 3, thumb: -s }); }
  }
  def('cellars_cask', 132, 110, 0.98, (p, o) => p.with({ x: 10, y: 8 }, () => maw(p, o)), [
    { b: 0, m: 0, tw: 0, br: 2, eL: [7, 66], pL: [8, 82], rL: 1.4, eR: [105, 66], pR: [104, 82], rR: 1.7, e: 1 }, { b: 1.6, m: 3, tw: 3, br: 1, eL: [6, 67], pL: [10, 83], rL: 1.2, eR: [106, 67], pR: [102, 84], rR: 1.9, e: 0.75 },
    { b: -3, m: 11, tw: -2, br: 5, eL: [4, 40], pL: [6, 18], rL: -1.2, eR: [108, 40], pR: [106, 18], rR: -1.95, e: 1.35 }]);

  /* it did not want to be wine anyway */
  function grapes(p, o) {
    const C = ['#8ad04c', '#6cb83c', '#a8e068'], V = '#8a5a30', b = o.b, n = tex(71, 0.2), R = [[-28, -14, -0, 14, 28], [-35, -21, -7, 7, 21, 35], [-28, -14, 0, 14, 28], [-21, -7, 7, 21], [-13, 0, 13], [-6, 7], [0]];
    // legs and arms of vine
    for (const s of [-1, 1]) p.tube([[52 + s * 8, 72 + b], [52 + s * 15, 84], [52 + s * 12, 93], [52 + s * 21, 97]], 3.4, 2, V, { bevel: 2, tex: n }); for (const s of [-1, 1]) for (const u of [-6, 6]) p.limb(52 + s * 14, 94, 52 + s * 14 + u, 98, 1.6, 1.2, V, { bevel: 1 });
    for (const [a, L] of [[o.aL, -1], [o.aR, 1]]) { p.tube(a, 3.6, 2.2, V, { bevel: 2, tex: n }); const e = a[a.length - 1]; p.part('#7ab850', g => { g.lineWidth = 2; for (let i = 0; i < 30; i++) { const t = i / 30 * 9, k = 8 - i * 0.24; g[i ? 'lineTo' : 'moveTo'](e[0] + Math.cos(t * L + 1.5) * k * 1 , e[1] - 6 + Math.sin(t * L + 1.5) * k); } g.stroke(); return 'stroked'; }, { bevel: 1 }); p.with({ x: a[1][0], y: a[1][1], rot: L * 0.6 }, () => p.poly([[0, -7], [4, -4], [8, -3], [5, 1], [5, 6], [0, 3], [-5, 6], [-5, 1], [-8, -3], [-4, -4]], '#4a9a40', { bevel: 2 })); }
    let k = 0; const G = []; R.forEach((r, j) => r.forEach(u => { k++; G.push([52 + u * o.w + Math.sin(k * 2.7) * 1.2 + o.sw * j * 0.7, 30 + j * 9.4 + b + Math.cos(k * 1.9) * 1.2, 8.6 + (k % 3) * 0.5, k]); }));
    G.sort((a, c) => a[1] - c[1]).forEach(q => p.ellipse(q[0], q[1], q[2], q[2], C[q[3] % 3], { bevel: 5, sheen: 1, tex: n })); for (const q of G) if (q[3] % 4 === 1) p.glow(q[0] - 2.4, q[1] - 3, 0.9, '#e8ffb0', 4);
    // two that went bad and one that is looking
    for (const i of [6, 18]) { const q = G[i]; p.ellipse(q[0], q[1], q[2], q[2], '#7a5a78', { bevel: 4, tex: mottle(4, 2, 0.7) }); }
    p.ellipse(77 + o.sw, 58 + b, 6, 6, '#fff8dc', { bevel: 3 }); p.ellipse(75.6 + o.sw, 58.4 + b, 2.4, 2.6, '#a02a5a', FLAT); p.ellipse(75.6 + o.sw, 58.4 + b, 1.2, 1.5, DARK, FLAT);
    const X = 52 + o.sw, Y = 41 + b;
    for (const s of [-1, 1]) { p.ellipse(X + s * 14, Y - 1, 10.4, 10, C[2], { bevel: 5, sheen: 1 }); p.ellipse(X + s * 13.4, Y, 7, 6.6, '#fffbe4', { bevel: 3 }); p.ellipse(X + s * 11.6, Y + 1, 3.4, 3.6, '#a02a5a', FLAT); p.ellipse(X + s * 11.6, Y + 1, 1.8, 2.2, DARK, FLAT); p.glow(X + s * 10.6, Y - 0.6, 0.8, '#ffffff', 2); p.poly([[X + s * 2, Y - 3 + o.br], [X + s * 5, Y - 10 + o.br * 0.6], [X + s * 24, Y - 9], [X + s * 24, Y - 4.6]], '#5a9c34', { bevel: 3 }); }
    if (o.open) { p.blob([[X - 15, Y + 14], [X, Y + 10], [X + 15, Y + 14], [X + 12, Y + 29], [X, Y + 34], [X - 12, Y + 29]], '#3a0f34', { bevel: 1 }); p.ellipse(X, Y + 28, 7, 4, '#c04a80', { bevel: 2 }); teeth(p, [X - 14, Y + 14], [X, Y + 9], [X + 14, Y + 14], 7, 5, '#f0ffd0', {}); teeth(p, [X - 11, Y + 29], [X, Y + 36], [X + 11, Y + 29], 5, -5, '#f0ffd0', {}); splash(p, [[X - 22, Y + 32, 2.4, 0.6], [X + 21, Y + 36, 2.8, -0.6], [X + 6, Y + 44, 2.2]], '#b8f060'); } else { p.part('#3a0f34', g => { g.lineWidth = 3.4; g.moveTo(X - 11, Y + 20); g.quadraticCurveTo(X, Y + 10, X + 11, Y + 20); g.stroke(); return 'stroked'; }, { bevel: 0 }); strokes(p, [[[X - 12, Y + 22], [X - 14, Y + 19]], [[X + 12, Y + 22], [X + 14, Y + 19]]], 1.6, '#3a0f34'); }
    // hair, more or less
    p.tube([[52, 28 + b], [54 + o.sw, 14 + b], [48 + o.sw * 2, 2 + b]], 4.6, 3.4, V, { bevel: 3, tex: n }); p.ellipse(48 + o.sw * 2, 1.6 + b, 4, 2, '#d8b078', { bevel: 1 }); for (const [x, y, r, q] of [[26, 18, -1.1, 1.25], [79, 17, 1.05, 1.3], [40, 12, -0.4, 0.9], [66, 11, 0.5, 0.9]]) p.with({ x: x + o.sw, y: y + b, rot: r, sx: q, sy: q }, () => { p.poly([[0, 12], [-9, 10], [-7, 3], [-13, -2], [-7, -5], [-7, -12], [-1, -9], [0, -16], [3, -9], [9, -12], [8, -5], [13, -2], [7, 3], [9, 10]], '#3f8a3c', { bevel: 3, tex: n }); strokes(p, [[[0, 11], [0, -13]], [[0, 4], [-9, -1]], [[0, 4], [9, -1]], [[0, 9], [-6, 7]], [[0, 9], [6, 7]]], 1.2, '#8ac860'); });
  }
  def('cellars_grapes', 124, 106, 0.84, (p, o) => p.with({ x: 10, y: 6 }, () => grapes(p, o)), [
    { b: 0, w: 1, sw: 0, br: 1, aL: [[24, 44], [11, 54], [8, 68]], aR: [[80, 44], [93, 54], [96, 68]] }, { b: 1.6, w: 1.02, sw: 1.6, br: 0, aL: [[24, 45], [12, 57], [11, 72]], aR: [[82, 45], [94, 52], [96, 65]] },
    { b: 1, w: 1.08, sw: -1.4, br: 4, open: 1, aL: [[22, 46], [4, 45], [-1, 27]], aR: [[82, 46], [100, 45], [105, 27]] }]);

  /* it does not say how she got in the bottle. It says 1652, and Serve Cold */
  function spirit(p, o) {
    const C = '#ffe6c4', R = '#f2b8b0', H = '#fff4e4', n = tex(81, 0.2), b = o.b, u = o.sw;
    p.glow(50, 54, 0.4, '#ffd8a8', 46);
    // bottle
    p.poly([[45, 92], [55, 92], [55, 100], [62, 106], [62, 124], [38, 124], [38, 106], [45, 100]], '#3a8a4a', { bevel: 6, sheen: 1 }); p.rect(43, 90, 14, 4, '#6ac070', { bevel: 2, sheen: 1 }); p.rect(39, 109, 22, 10, '#e8dcc0', { bevel: 1 }); word(p, '1652', 43, 112, '#7a2a40'); strokes(p, [[[62, 106], [72, 116], [70, 124]], [[62, 112], [70, 118]], [[55, 100], [68, 110], [76, 124]]], 0.9, '#d8d0dc', { clip: false }); p.ellipse(28, 122, 5.4, 2.6, '#d8b080', { bevel: 2 });
    // out she comes
    p.blob([[46, 93], [44, 86], [34 - u, 80], [24 - u, 68], [28, 52 + b], [40, 44 + b], [60, 44 + b], [72, 52 + b], [76 + u, 68], [68 + u, 80], [56, 86], [54, 93]], R, { bevel: 10, tex: n }); strokes(p, [[[40, 58 + b], [32 - u, 70], [46, 86], [49, 93]], [[50, 62 + b], [50, 92]], [[60, 58 + b], [68 + u, 70], [54, 86], [51, 93]]], 2.4, '#d08894'); strokes(p, [[[44, 58 + b], [39, 70], [48, 86]], [[56, 58 + b], [61, 70], [52, 86]]], 1.4, C);
    p.blob([[32, 50 + b], [40, 42 + b], [60, 42 + b], [68, 50 + b], [61, 64 + b], [50, 72 + b], [39, 64 + b]], '#c8506c', { bevel: 6, tex: n }); strokes(p, [[[45, 55 + b], [55, 58.4 + b]], [[55, 55 + b], [45, 58.4 + b]], [[45.6, 60 + b], [54.4, 63.4 + b]], [[54.4, 60 + b], [45.6, 63.4 + b]]], 1.2, C); strokes(p, [[[39, 48 + b], [40, 63 + b], [50, 71 + b], [60, 63 + b], [61, 48 + b]]], 1.2, '#8a2c50'); p.ellipse(50, 50 + b, 3.6, 4.4, '#6ad8c8', { bevel: 2, sheen: 1 });
    joint(p, [66, 50 + b], o.eR, o.pR, 7, 5, 3.6, C, { bevel: 4, tex: n, dark: 0.08 }); hand(p, o.pR[0], o.pR[1], o.rR, 1, H, { spread: o.open ? 0.9 : 0.3, claws: o.open ? '#fffaf0' : null, clawLen: 4, width: 2 });
    // collar, stiff since the funeral
    p.part(H, g => { for (let i = 0; i <= 24; i++) { const a = PI * 0.86 + i / 24 * PI * 1.28, k = i & 1 ? 27 : 23.6; g[i ? 'lineTo' : 'moveTo'](50 + Math.cos(a) * k, 40 + b + Math.sin(a) * k * 0.95); } g.lineTo(50, 50 + b); g.closePath(); }, { bevel: 3 }); strokes(p, Array.from({ length: 11 }, (_, i) => { const a = PI * 0.9 + i / 10 * PI * 1.2; return [[50 + Math.cos(a) * 12, 40 + b + Math.sin(a) * 11], [50 + Math.cos(a) * 24, 40 + b + Math.sin(a) * 23]]; }), 1.2, '#d8a0a8');
    p.with({ x: 50 + o.hx, y: 30 + b + o.hy, sx: o.s, sy: o.s, rot: o.t }, () => {
      p.limb(0, 8, 0, 19, 5, 6, '#e0b4a4', { bevel: 3, dark: 0.3 }); p.blob([[-15, -6], [-17, -18], [-12, -30], [0, -36], [12, -30], [17, -18], [15, -6], [0, 0]], '#e8a89c', { bevel: 8, tex: n }); strokes(p, [[[-10, -8], [-12, -20], [-5, -32]], [[-4, -10], [-4, -22], [0, -34]], [[4, -10], [5, -22], [2, -34]], [[10, -8], [12, -20], [6, -32]]], 1.6, '#b86c74'); for (const s of [-1, 1]) { p.ellipse(s * 15, 0, 4, 5, '#e8a89c', { bevel: 3 }); p.ellipse(s * 15, 7, 3, 4, '#e8a89c', { bevel: 2 }); }
      p.blob([[-12, -4], [-9, -13], [0, -16], [9, -13], [12, -4], [9, 7 + o.j * 0.6], [3, 13 + o.j], [-3, 13 + o.j], [-9, 7 + o.j * 0.6]], H, { bevel: 7, tex: n });
      if (o.open) { for (const s of [-1, 1]) { p.ellipse(s * 5, -3, 3.8, 4.4, '#3a1430', FLAT); p.glow(s * 5, -3, 1.6, '#a8f0ff', 8); } p.blob([[-4.6, 5], [4.6, 5], [5, 13 + o.j * 0.7], [0, 17 + o.j * 0.6], [-5, 13 + o.j * 0.7]], '#3a1430', { bevel: 1 }); teeth(p, [-4, 5.4], [0, 6], [4, 5.4], 4, 3, '#ffffff'); }
      else { for (const s of [-1, 1]) { strokes(p, [[[s * 2, -3.6], [s * 5, -1.6], [s * 9, -4]]], 1.6, '#7a3048'); strokes(p, [[[s * 1.6, -8.4], [s * 5, -11], [s * 9.4, -9.4]]], 1.4, '#a85868'); p.glow(s * 5.4, -2.6, 0.7 * o.e, '#a8f0ff', 5); } p.ellipse(0, 9.6, 3, 1.5, '#b83058', { bevel: 1 }); strokes(p, [[[-3, 9], [0, 8.2], [3, 9.6]]], 0.9, '#5a1030'); dots(p, [[7.4, 5, 1]], '#3a1430'); }
      p.poly([[-1.4, -5], [1.6, -5], [2.8, 3], [0, 5], [-2.6, 3]], H, { bevel: 2, dark: 0.12 });
      p.poly([[-14, -24], [-9, -36], [-4, -28], [0, -41], [4, -28], [9, -36], [14, -24], [0, -20]], '#e8c060', { bevel: 3, sheen: 1 }); dots(p, [[-9, -36, 2], [0, -41, 2.2], [9, -36, 2]], '#6ad8c8', { bevel: 1, edge: true });
    });
    joint(p, [34, 50 + b], o.eL, o.pL, 7, 5, 3.6, C, { bevel: 4, tex: n }); p.with({ x: o.pL[0], y: o.pL[1], rot: o.rL }, () => { p.limb(0, 6, 0, -4, 1, 1, '#d8f0f4', { bevel: 1, sheen: 1 }); p.ellipse(0, 7, 6, 1.8, '#d8f0f4', { bevel: 1, sheen: 1 }); p.blob([[-8, -18], [8, -18], [8, -9], [0, -3], [-8, -9]], '#c8e4ec', { bevel: 3, sheen: 1 }); p.blob([[-7, -12], [7, -13.4], [7, -9], [0, -4], [-7, -9]], WINE, { bevel: 2, sheen: 1 }); p.ellipse(0, -18, 8, 2.2, '#eefcff', { bevel: 1, sheen: 1 }); hand(p, 5, 3, PI, 0.85, H, { spread: 0.24, curl: 0.3, width: 2 }); });
    if (o.open) splash(p, [[o.pL[0] - 8, o.pL[1] - 26, 2.6, -0.6], [o.pL[0] + 3, o.pL[1] - 31, 2.2, 0.2], [o.pL[0] + 14, o.pL[1] - 26, 2, 0.8]]);
  }
  def('cellars_spirit', 112, 142, 1.07, (p, o) => p.with({ x: 6, y: 17 }, () => spirit(p, o)), [
    { b: 0, sw: 0, hx: 1, hy: 0, s: 1, t: 0.14, j: 0, eL: [19, 58], pL: [17, 42], rL: -0.08, eR: [82, 62], pR: [76, 72], rR: 2.5, e: 1 }, { b: -2, sw: 4, hx: 1, hy: 0, s: 1, t: 0.2, j: 0, eL: [19, 57], pL: [15, 41], rL: 0.12, eR: [83, 61], pR: [77, 71], rR: 2.6, e: 0.7 },
    { b: 3, sw: 6, hx: 0, hy: 1, s: 1.12, t: -0.04, j: 6, open: 1, eL: [14, 48], pL: [12, 32], rL: -0.3, eR: [86, 46], pR: [90, 30], rR: -1.2, e: 1.4 }]);

  /* they threw him a rope */
  function abbot(p, o) {
    const S = '#d0a4c8', CO = '#f6ecd4', VE = '#2f9058', n = tex(91, 0.3), b = o.b, wd = (x, y) => (((x + 7) % 13 + 13) % 13 < 1 ? -1.5 : tex(92)(x, y >> 3) * 0.7);
    // he has put his feet through the bottom of it
    for (const s of [-1, 1]) { p.limb(82 + s * 26, 142, 82 + s * 28, 152 - (s < 0 ? o.lL : o.lR), 9, 8, S, { bevel: 5 }); foot(p, 82 + s * 30, 155 - (s < 0 ? o.lL : o.lR), s * 1.25, S); }
    p.poly([[12, 92], [152, 92], [142, 146], [22, 146]], OAKD, { bevel: 4, dark: 0.35 }); p.ellipse(82, 93, 71, 13, OAKD, { bevel: 2 }); p.ellipse(82, 94, 66, 10.4, WINE, { bevel: 2, sheen: 1 });
    // the staff of office. It opens things
    const staff = () => p.with({ x: o.pR[0], y: o.pR[1], rot: o.rR }, () => { p.limb(-15, 22, 15, 22, 5, 5, '#a86434', { bevel: 4, tex: tex(9, 0.4) }); p.limb(0, 22, 0, -18, 3.4, 3.2, '#c8c8d8', { bevel: 2, sheen: 1 }); const h = []; for (let i = 0; i <= 40; i++) { const t = i / 40; h.push([Math.sin(t * PI * 7) * 9 * (1 - t * 0.55), -18 - t * 52]); } p.part('#c8c8d8', g => { g.lineWidth = 5; h.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.stroke(); return 'stroked'; }, { bevel: 3, sheen: 1 }); p.poly([[h[40][0] - 3, -69], [h[40][0] + 3, -69], [0, -80]], '#f4f4fc', { bevel: 1, sheen: 1 }); p.ellipse(0, -16, 6, 4, GOLD, { bevel: 3, sheen: 1 }); });
    joint(p, [112, 68 + b], o.eR, o.pR, 14, 13, 10, CO, { bevel: 8, tex: n, dark: 0.12 });
    // the cope, and all that is in it
    p.blob([[34, 96], [30, 78 + b], [44, 58 + b], [64, 50 + b], [100, 50 + b], [120, 58 + b], [134, 78 + b], [130, 96], [82, 104]], CO, { bevel: 16, tex: n }); p.poly([[70, 52 + b], [94, 52 + b], [98, 100], [66, 100]], VE, opt(CLIP, { bevel: 2, tex: n })); strokes(p, [[[69, 54 + b], [65, 101]], [[95, 54 + b], [99, 101]]], 3.4, GOLD, { clip: true, bevel: 1 }); p.with({ x: 82, y: 87 + b * 0.5 }, () => { dots(p, [[-5, -3, 3], [0, -4, 3], [5, -3, 3], [-2.6, 1.6, 3], [2.6, 1.6, 3], [0, 6, 3]], '#a03a84', { bevel: 2, edge: true }); p.poly([[-6, -7], [0, -11], [6, -7], [0, -5]], '#7ac850', { bevel: 1 }); }); p.blob([[34, 92], [82, 96], [130, 92], [130, 106], [34, 106]], WINE, opt(CLIP, { alpha: 0.55, dither: 1 }));
    strokes(p, [[[44, 64 + b], [42, 94]], [[56, 58 + b], [54, 98]], [[120, 64 + b], [122, 94]], [[108, 58 + b], [110, 98]]], 2.4, '#c4b090');
    staff(); p.ellipse(o.pR[0], o.pR[1], 9, 8.6, S, { bevel: 5 }); strokes(p, [-3.4, 0, 3.4].map(k => [[o.pR[0] - 8, o.pR[1] + k], [o.pR[0] + 6, o.pR[1] + k]]), 1.2, '#8a5480'); p.ellipse(o.pR[0] + 2, o.pR[1] + 1, 3, 2.6, '#d8385a', { bevel: 2, sheen: 1 });
    p.with({ x: 82 + o.hx, y: 38 + b + o.hy, sx: o.s, sy: o.s, rot: o.t }, () => {
      for (const [y, w] of [[24, 27], [17, 28]]) p.blob([[-w, y - 6], [-w + 4, y + 6], [0, y + 12 + o.j * 0.8], [w - 4, y + 6], [w, y - 6]], S, { bevel: 5, tex: n, dark: 0.1 });
      // mitre
      p.blob([[-24, -16], [-27, -34], [-14, -46], [0, -58], [14, -46], [27, -34], [24, -16], [0, -12]], CO, { bevel: 7, tex: n }); p.part(GOLD, g => { g.lineWidth = 4; g.moveTo(-24, -17); g.quadraticCurveTo(0, -11, 24, -17); g.moveTo(0, -14); g.lineTo(0, -56); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 1, clip: true }); p.part(GOLD, g => { g.lineWidth = 3; g.moveTo(-25, -18); g.quadraticCurveTo(-31, -40, 0, -58); g.quadraticCurveTo(31, -40, 25, -18); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 1 }); for (const s of [-1, 1]) p.ellipse(s * 13, -29, 4, 5, s < 0 ? '#d8385a' : '#4ac070', { bevel: 2, sheen: 1 }); p.ellipse(0, -36, 5, 5, '#a03a84', { bevel: 3, sheen: 1 });
      for (const s of [-1, 1]) p.ellipse(s * 28, 3, 5, 7, S, { bevel: 3 });
      p.blob([[-27, 8], [-25, -8], [-16, -16], [0, -18], [16, -16], [25, -8], [27, 8], [22, 20], [0, 24], [-22, 20]], S, { bevel: 11, tex: n }); strokes(p, [[[-14, -12], [0, -10.4], [14, -12]], [[-12, -8.6], [0, -7.4], [12, -8.6]], [[-24, 4], [-18, 6]], [[24, 4], [18, 6]]], 1.2, '#9a6a98'); dots(p, [[-17, 9, 7, 5], [17, 9, 7, 5]], '#b85a94', opt(CLIP, { tex: tex(5, 0.6) }));
      if (o.open) { const J = o.j; p.blob([[-17, 10], [17, 10], [16, 20 + J], [0, 27 + J], [-16, 20 + J]], '#3a0822', { bevel: 1 }); p.ellipse(0, 21 + J, 9, 5, WINEL, { bevel: 3, sheen: 1 }); teeth(p, [-15, 10.6], [0, 13], [15, 10.6], 7, 6, '#c890b4', { blunt: 1, bevel: 1, edge: true }); teeth(p, [-13, 21 + J], [0, 28 + J], [13, 21 + J], 6, -5, '#c890b4', { blunt: 1 }); } else { p.blob([[-15, 9], [0, 14], [15, 9], [11, 18], [0, 21], [-11, 18]], '#3a0822', FLAT); teeth(p, [-13, 10.4], [0, 15], [13, 10.4], 7, 3.4, '#c890b4', { blunt: 1 }); p.limb(9, 17, 10, 26 + o.dr, 1.7, 2.2, WINEL, { bevel: 1, sheen: 1 }); }
      for (const s of [-1, 1]) { p.ellipse(s * 10.6, -2, 7, 5.4, '#3a1238', FLAT); p.glow(s * 10, -1, 2.5 * o.e, VERT, 11); p.poly([[s * 3, -3.4 + o.br], [s * 5, -8 + o.br], [s * 18, -9], [s * 19, -2.6]], S, { bevel: 3, dark: 0.1 }); strokes(p, [[[s * 5, 4.6], [s * 11, 6], [s * 17, 3.6]]], 1.2, '#8a5480'); p.limb(s * 4, -8 + o.br, s * 19, -11, 2, 1.4, '#f4e8f0', { bevel: 1 }); }
      p.blob([[-5, 0], [5, 0], [8, 7], [0, 11.6], [-8, 7]], '#c0508c', { bevel: 5, sheen: 0.8 });
    });
    // one cup. He did ask
    joint(p, [52, 68 + b], o.eL, o.pL, 14, 13, 10, CO, { bevel: 8, tex: n }); p.with({ x: o.pL[0], y: o.pL[1], rot: o.rL }, () => { p.ellipse(0, 13, 9, 3, GOLD, { bevel: 2, sheen: 1 }); p.limb(0, 12, 0, -4, 2.6, 2.6, GOLD, { bevel: 2, sheen: 1 }); p.blob([[-13, -25], [13, -25], [11, -10], [0, -3], [-11, -10]], GOLD, { bevel: 6, sheen: 1 }); dots(p, [[-6, -15, 2.4], [0, -13.6, 2.4], [6, -15, 2.4]], '#4ac070', { bevel: 1, clip: true }); p.ellipse(0, -25, 13, 3.8, GOLD, { bevel: 2, sheen: 1 }); p.ellipse(0, -25, 10.6, 2.6, WINE, { bevel: 1, sheen: 1 }); p.ellipse(3, 3, 9, 7.6, S, { bevel: 5 }); strokes(p, [[[-5, 0], [9, 0]], [[-5, 3.4], [9, 3.4]], [[-4, 7], [8, 7]]], 1.2, '#8a5480'); });
    // the near side of the tub
    p.part(OAK, g => { g.moveTo(11, 93); g.quadraticCurveTo(82, 118, 153, 93); g.lineTo(144, 143); g.quadraticCurveTo(82, 160, 20, 143); g.closePath(); }, { bevel: 9, tex: wd }); p.part(OAKD, g => { g.lineWidth = 4; g.moveTo(11, 93); g.quadraticCurveTo(82, 118, 153, 93); g.stroke(); return 'stroked'; }, { bevel: 2 }); for (const [y, q, x] of [[108, 130, 14], [132, 152, 18.6]]) p.part('#a8a8bc', g => { g.lineWidth = 6; g.moveTo(x, y - 3); g.quadraticCurveTo(82, q, 164 - x, y - 3); g.stroke(); return 'stroked'; }, { bevel: 3, sheen: 1 });
    p.tube([[34, 99], [32, 110], [34, 118 + o.dr]], 3, 2.6, WINEL, { bevel: 2, sheen: 1 }); p.tube([[122, 101], [124, 112 + o.dr]], 2.6, 2.2, WINEL, { bevel: 2, sheen: 1 }); p.with({ x: 82, y: 131 }, () => { p.rect(-6, -4, 12, 8, GOLD, { bevel: 2, sheen: 1 }); p.limb(0, 2, 0, 13, 4, 3.4, GOLD, { bevel: 3, sheen: 1 }); p.rect(-10, -9, 20, 5, GOLD, { bevel: 2, sheen: 1 }); });
    if (o.open) splash(p, [[20, 84, 5, -0.6], [8, 76, 3.4, -0.9], [146, 82, 5, 0.6], [158, 72, 3.4, 0.9], [64, 100, 4, -0.3], [104, 100, 4, 0.3], [o.pL[0] - 14, o.pL[1] - 30, 4, -0.8], [o.pL[0], o.pL[1] - 40, 3.4, 0], [o.pL[0] + 12, o.pL[1] - 34, 3, 0.5]]);
  }
  def('cellars_abbot', 202, 195, 1.334, (p, o) => p.with({ x: 17, y: 33 }, () => abbot(p, o)), [
    { b: 0, lL: 0, lR: 0, hx: 0, hy: 0, s: 1, t: 0, j: 0, br: 0, eL: [26, 84], pL: [30, 66], rL: 0.06, eR: [140, 88], pR: [135, 76], rR: 0.08, dr: 0, e: 1 }, { b: 2, lL: 4, lR: 0, hx: 1, hy: 1, s: 1, t: 0.05, j: 0, br: -1, eL: [25, 85], pL: [31, 63], rL: -0.08, eR: [141, 89], pR: [134, 78], rR: 0.14, dr: 3, e: 0.75 },
    { b: -3, lL: 0, lR: 4, hx: -2, hy: 4, s: 1.12, t: -0.05, j: 8, br: 4, open: 1, eL: [20, 72], pL: [12, 52], rL: -0.4, eR: [146, 68], pR: [144, 50], rR: 0.26, dr: 4, e: 1.4 }]);
})(typeof window !== 'undefined' ? window : globalThis);
