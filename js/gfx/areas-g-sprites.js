/* Marrowdeep enemies of floor 200 (js/data/areas-g.js) and the two of js/data/endgame.js who are the reason for it: 'the_knocker' and 'you_before'.
   Every enemy is one function(p, pose). The brushes come from sprites-e.js, which must load first. Walls and furniture are in areas-g.js.
   The knocker has two frames more than anybody else, for when the lantern goes out: 'dark' and 'darkattack', where only eyes and flames are lit. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit; if (!K || !K.brush) return;
  const { FLAT, CLIP, opt, tex, mottle, strokes, polys, dots, rects, teeth, hem, flame, hand, joint, def, ring, DARK, BONE, PI } = K.brush;
  const COAT = '#74629a', HOOD = '#5f4f82', SKIN = '#dcbc9c', BEARD = '#c4b8ae', GLOVE = '#94683f', GOLD = '#e8b84a', IRON = '#a4a7b6', WOOD = '#a8713f', LID = '#b0733f', LIDD = '#744830', EARTH = '#5a5262', RED = '#ea4a3c', TEAL = '#63d3b4', EYE = '#8ff5da', TEALF = ['#2a9a80', '#63d3b4', '#dcfff6'];
  const cloth = tex(17, 0.4), dirt = mottle(5, 2, 0.8), woodV = (x, y) => tex(71)(x, y >> 3) * 0.75, dk = (c, t) => K.mix(c, '#140b16', t);
  const ABC = { Y: [5, 5, 2, 2, 2], O: [7, 5, 5, 5, 7], U: [5, 5, 5, 5, 7] }, word = (p, s, x, y, c) => rects(p, [...s].flatMap((ch, i) => ABC[ch].flatMap((r, j) => [0, 1, 2].filter(b => r & 4 >> b).map(b => [x + i * 4 + b, y + j, 1, 1]))), c, { clip: true });

  /* ---------- the man himself, in parts ---------- */
  /* his face in his hood, 34 across at s = 1. o: c hood, rot, open (mouth), e eyes, lid 0..1 how far they are down, bone: what became of it (0 none, 1 half, 2 all), look */
  function him(p, x, y, s, o) {
    p.with({ x, y, sx: s, sy: s, rot: o.rot || 0 }, () => {
      const c = o.c || HOOD, sk = o.bone === 2 ? BONE : o.skin || SKIN, m = o.open || 0, lid = o.lid == null ? 0.4 : o.lid, e = o.e == null ? 1 : o.e;
      p.blob([[0, -23], [11, -19], [17, -5], [16, 9], [9, 19], [0, 22], [-9, 19], [-16, 9], [-17, -5], [-11, -19]], c, { bevel: 8 * Math.min(1.2, s), tex: cloth }); strokes(p, [[[-10, -16], [-14, -4], [-13, 9]], [[10, -16], [14, -4], [13, 9]], [[0, -22], [1, -16]]], 1.3, dk(c, 0.42)); p.ellipse(0, 1.4, 12, 15.4, '#120c18', { bevel: 1 });
      p.blob([[-9, -6], [-5, -10], [0, -11], [5, -10], [9, -6], [9.4, 3], [6, 12], [-6, 12], [-9.4, 3]], sk, { bevel: 4 * s, dark: 0.08, tex: tex(3, 0.15) });
      if (o.bone === 1) p.part(BONE, g => { g.moveTo(1, -12); g.lineTo(10, -8); g.lineTo(10, 14); g.lineTo(2, 13); g.lineTo(-1, 6); g.lineTo(2, 0); g.lineTo(-1, -5); }, opt(CLIP, { bevel: 3, tex: tex(3, 0.2) }));
      if (o.bone === 2) { p.ellipse(-4.4, 0, 3.4, 3.4, DARK, FLAT); p.ellipse(4.4, 0, 3.4, 3.4, DARK, FLAT); p.poly([[0, 3], [2, 7], [-2, 7]], DARK, FLAT); p.blob([[-6, 10 + m], [6, 10 + m], [4, 15 + m], [-4, 15 + m]], BONE, { bevel: 2 }); if (m) p.rect(-5, 9.6, 10, m + 1, DARK, FLAT); teeth(p, [-5, 8.6], [0, 9.6], [5, 8.6], 5, 2.6, '#f6eed8', { blunt: 1 }); for (const u of [-1, 1]) if (e) p.glow(u * 4.4, 0.6, 1.5 * e, EYE, 5 * s); return; }
      for (const u of [-1, 1]) { const B = o.bone === 1 && u > 0; p.ellipse(u * 4.6, 0.8, 3.6, 3.2, B ? DARK : '#93666c', FLAT); if (!B) { p.ellipse(u * 4.6, 0, 3, 2.3, '#f4ecdc', FLAT); } if (e && lid < 1) { p.glow(u * 4.6 + (o.look || 0), 0.2, 1.5 * e, EYE, 5 * s); if (s > 0.85) p.ellipse(u * 4.6 + (o.look || 0), 0.4, 0.7, 1, DARK, FLAT); } if (!B) { p.part(dk(sk, 0.16), g => { g.rect(u * 4.6 - 3.6, -3.6, 7.2, 1.4 + 3.4 * lid); }, FLAT); strokes(p, [[[u * 4.6 - 3, 3.6], [u * 4.6, 4.8], [u * 4.6 + 3, 3.4]]], 1, '#7c5058'); p.limb(u * 8, -3.4 + (m ? -1 : 0), u * 2.4, -5.6 + (m ? 3 : 0), 1.3, 1.1, BEARD, { bevel: 1 }); } }
      if (o.bone === 1) teeth(p, [1, 9], [5, 10], [8, 8], 3, 3, '#f6eed8', { blunt: 1 });
      p.blob([[-1.8, -2], [1.8, -2], [3.2, 4.4], [0, 6.2], [-3.2, 4.4]], '#d49c7c', { bevel: 2.4 });
      const hb = o.bone === 1 ? 0 : 9; p.blob([[-9.2, 3], [-6, 6], [0, 7], [hb * 0.66, 6], [hb, 3], [hb * 0.92, 11 + m * 0.4], [hb * 0.55, 17 + m], [0, 20 + m], [-5, 17 + m], [-8.4, 11 + m * 0.4]], BEARD, { bevel: 4, tex: (x, y) => tex(9)(x, y >> 2) * 0.7 }); if (m) p.ellipse(o.bone === 1 ? -1 : 0, 9.6 + m * 0.5, 3.4, 1.6 + m * 0.6, '#3a1018', FLAT); else p.line([[-3, 10.4], [0, 9.6], [3, 10.4]], 1.2, '#5a3a3c');
      p.blob([[-6.4, 8], [-3, 5.6], [0, 6.6], [3, 5.6], [o.bone === 1 ? 2 : 6.4, 8], [3, 8.6], [0, 7.8], [-3, 8.6]], '#d8cec4', { bevel: 1.6 });
    });
  }
  /* a fist, as the door sees it: 40 across at s = 1 */
  function fist(p, x, y, s, a, c) {
    c = c || GLOVE; p.with({ x, y, sx: s, sy: s, rot: a || 0 }, () => {
      p.blob([[-19, -8], [-12, -15], [12, -16], [20, -8], [20, 10], [12, 18], [-13, 18], [-20, 8]], dk(c, 0.3), { bevel: 7, tex: cloth }); for (let i = 0; i < 4; i++) { const u = -14 + i * 9.4, h = [0, -2, -1.6, 1][i]; p.limb(u, -7 + h, u + 0.6, 8 + h * 0.4, 5.6, 5, c, { bevel: 5, tex: cloth, dark: i * 0.04 }); p.ellipse(u, -8 + h, 5, 4, c, { bevel: 4, light: 0.3, edge: false }); strokes(p, [[[u - 3.4, 1.6 + h], [u, 2.8 + h], [u + 3.6, 1.6 + h]]], 1.2, dk(c, 0.5)); }
      p.limb(17, 7, -3, 14, 6.2, 5.2, c, { bevel: 5, tex: cloth, light: 0.1 }); p.ellipse(-4.6, 13.4, 2.8, 2.4, '#d8b088', { bevel: 1 });
    });
  }
  const cuff = (p, x, y, a, w, c) => p.with({ x, y, rot: a }, () => { p.poly([[-4, -w], [5, -w - 1], [5, w + 1], [-4, w]], c || '#9684b8', { bevel: 3 }); p.ellipse(0, -w * 0.3, 1.7, 1.7, GOLD, { bevel: 1, sheen: 1 }); });
  const mitt = (p, x, y, s, a, c) => p.with({ x, y, sx: s, sy: s, rot: a || 0 }, () => { c = c || GLOVE; for (const [u, v] of [[-6, 7], [-2, 9], [2.4, 9], [6.6, 7]]) p.limb(u * 0.8, 0, u, v, 2.8, 2.4, c, { bevel: 2 }); p.limb(6, -2, 10, 3, 2.8, 2.3, c, { bevel: 2 }); p.ellipse(0, -1, 7.6, 6.4, c, { bevel: 4, tex: cloth }); });
  /* spade from grip (x1, y1) to tip (x2, y2) */
  function spade(p, x1, y1, x2, y2, s, o) {
    o = o || {}; const L = Math.hypot(x2 - x1, y2 - y1); p.with({ x: x2, y: y2, rot: Math.atan2(y2 - y1, x2 - x1) - PI / 2 }, () => {
      p.limb(0, -L + 2, 0, -18 * s, 2 * s, 2.3 * s, o.w || WOOD, { bevel: 2, tex: woodV }); if (!o.broke) p.limb(-6 * s, -L, 6 * s, -L, 2.2 * s, 2.2 * s, o.w || WOOD, { bevel: 2 }); else polys(p, [[[-3, -L + 4], [-2, -L - 5], [0, -L], [2, -L - 7], [3, -L + 4]]], o.w || WOOD, { bevel: 1, edge: true });
      p.poly([[-9 * s, -20 * s], [9 * s, -20 * s], [9.4 * s, -6 * s], [5 * s, -1 * s], [0, 1.6 * s], [-5 * s, -1 * s], [-9.4 * s, -6 * s]], o.c || IRON, { bevel: 3, sheen: 0.7, tex: mottle(31, 2, 0.6) }); if (o.rust !== 0) p.blob([[-9 * s, -5 * s], [-3 * s, -8 * s], [4 * s, -5 * s], [9 * s, -10 * s], [9 * s, 2 * s], [-8 * s, 2 * s]], '#a85a36', { clip: true, bevel: 0, edge: false, tex: mottle(9, 1, 1.4) }); p.limb(0, -28 * s, 0, -14 * s, 3 * s, 2 * s, '#6e7082', { bevel: 2, sheen: 0.6 });
    });
  }
  /* his lantern: out: nobody in */
  function lamp(p, x, y, s, a, out) {
    p.with({ x, y, rot: a || 0, sx: s, sy: s }, () => {
      p.part(IRON, g => { g.lineWidth = 2; g.moveTo(-8, 14); g.quadraticCurveTo(-8, 0, 0, 0); g.quadraticCurveTo(8, 0, 8, 14); g.stroke(); return 'stroked'; }, { bevel: 1 }); p.rect(-8, 17, 16, 18, '#16262c', { bevel: 1 });
      if (!out) { p.glow(0, 26, 0.5, EYE, 24); p.glowPath('#236a5e', g => g.rect(-7, 18, 14, 16)); flame(p, 0, 34, 6, 15, 1, TEALF); } else { strokes(p, [[[-6, 20], [0, 26], [-3, 34]], [[0, 26], [6, 22]]], 1, '#8fb4b4', CLIP); p.glow(1, 32, 1, TEAL, 5); }
      for (const u of [-8, 8]) p.limb(u, 16, u, 35, 1.3, 1.3, '#8b8e9e', { bevel: 1 }); p.poly([[-4, 9], [4, 9], [11, 18], [-11, 18]], '#8b8e9e', { bevel: 3, sheen: 0.6 }); p.poly([[-10, 34], [10, 34], [12, 39], [-12, 39]], '#8b8e9e', { bevel: 2, sheen: 0.6 });
    });
  }
  const bloom = (p, x, y, s, dead) => p.with({ x, y, sx: s, sy: s }, () => { dots(p, [0, 1, 2, 3, 4].map(k => [Math.cos(k * 1.257 - 1.57) * 2.6, Math.sin(k * 1.257 - 1.57) * 2.6, 2.1]), dead ? '#8a4436' : RED, { bevel: 1, edge: true }); p.ellipse(0, 0, 1.5, 1.4, dead ? '#a08040' : '#ffd24a', FLAT); });

  /* =====================================================================================
     Whoever knocked. Bottom row first: he has been standing on them for years
     ===================================================================================== */
  const patch = (p, x, y, w, h, a, c) => p.with({ x, y, rot: a }, () => { p.rect(-w / 2, -h / 2, w, h, c, { bevel: 1, tex: cloth, clip: true }); strokes(p, [-1, 1].flatMap(u => [0, 1, 2].map(i => [[-w / 2 + 1.5 + i * (w - 3) / 2, u * h / 2 - 1.6], [-w / 2 + 1.5 + i * (w - 3) / 2, u * h / 2 + 1.6]])), 1, '#d8c8a8'); });
  const buttons = (p, l) => dots(p, l.map(q => [q[0], q[1], 1.9]), GOLD, { bevel: 1, edge: true, sheen: 1 });
  const mound = (p, x, y, w, h, a, k) => p.with({ x, y, rot: a }, () => p.blob([[-w / 2, 1], [-w * 0.34, -h * 0.6], [-w * 0.08, -h], [w * 0.2, -h * 0.8], [w * 0.4, -h * 0.5], [w / 2, 1], [w * 0.3, 4], [0, 2.6], [-w * 0.3, 4.4]], EARTH, { bevel: 4, tex: mottle(k, 2, 0.8) }));
  function knocker(p, o) {
    const b = o.b, C0 = COAT, C1 = '#685988', C2 = '#605580', C3 = '#5b5474', C4 = '#645a7c', m = o.m, F = o.f, folds = (l, c) => strokes(p, l, 1.6, dk(c, 0.42)), lit = (l, c) => strokes(p, l, 1.4, K.mix(c, '#f0dcd0', 0.24));
    // behind: two arms that are still trying the other way out
    for (const [s, h] of [[-1, o.h1], [1, o.h2]]) { joint(p, [105 + s * 26, 88 + b], [105 + s * 41, 60 + b], h, 9, 7.6, 6.4, '#564b70', { bevel: 6, tex: cloth, dark: 0.15 }); cuff(p, h[0], h[1] - 1, -PI / 2, 6.4, '#7a6c98'); if (s < 0) hand(p, h[0], h[1] - 5, -PI / 2 + o.h3, 1.05, '#7e5a3c', { spread: 0.7, width: 3.4 }); else { hand(p, h[0], h[1] - 5, -PI / 2 - o.h3, 1.05, BONE, { spread: 0.8, thumb: -1, width: 2.4 }); } }
    // the top one: chest, belt, buttons
    p.blob([[66, 96 + b], [82, 80 + b], [105, 75 + b], [128, 80 + b], [144, 96 + b], [150, 134], [60, 134]], C0, { bevel: 13, tex: cloth }); folds([[[105, 86 + b], [105, 132]], [[86, 88 + b], [89, 104], [85, 128]], [[124, 88 + b], [121, 104], [125, 128]]], C0); lit([[[88, 90 + b], [91, 104], [87, 126]], [[126, 90 + b], [123, 104]]], C0); buttons(p, [[109, 92 + b], [109, 101 + b], [109, 110 + b]]); p.poly([[70, 116], [140, 116], [141, 123], [69, 123]], '#8a5c3a', { bevel: 2, clip: true }); p.rect(99, 114, 12, 11, GOLD, { bevel: 2, sheen: 1 }); p.rect(102, 117, 6, 5, '#6a4a30', FLAT);
    // his lantern arm
    joint(p, [74, 92 + b], [46, 84 + b], o.l, 12, 10, 8.4, C0, { bevel: 7, tex: cloth }); folds([[[60, 80 + b], [64, 96 + b]], [[50, 78 + b], [54, 92 + b]], [[37, 74 + b], [50, 70 + b]]], C0); cuff(p, (46 + o.l[0] * 2) / 3 + 1, (84 + b + o.l[1] * 2) / 3 - 1, Math.atan2(o.l[1] - 84 - b, o.l[0] - 46), 9); lamp(p, o.l[0] - 1, o.l[1] - 1, 1.12, o.la); fist(p, o.l[0], o.l[1] - 1, 0.56, 0.06);
    him(p, 105 + o.tx, 48 + b, 1.62, { c: HOOD, rot: o.tr, open: m * 1.3, e: 1.25, lid: o.tl });
    // the second row leans in
    p.blob([[36, 154], [40, 126 + b], [58, 111 + b], [84, 111 + b], [103, 128 + b], [106, 162], [70, 172]], C1, { bevel: 11, tex: cloth }); folds([[[60, 126 + b], [57, 140], [50, 158]], [[86, 124 + b], [87, 140], [95, 160]], [[72, 136 + b], [72, 160]]], C1); lit([[[62, 128 + b], [59, 141], [53, 156]], [[88, 126 + b], [89, 140], [96, 156]]], C1); buttons(p, [[76, 139 + b], [77, 148 + b]]);
    p.blob([[106, 162], [106, 128 + b], [124, 112 + b], [150, 112 + b], [170, 126 + b], [176, 156], [140, 172]], C2, { bevel: 11, tex: cloth }); folds([[[126, 128 + b], [123, 142], [116, 160]], [[156, 126 + b], [158, 142], [166, 158]], [[139, 138 + b], [139, 160]]], C2); lit([[[128, 130 + b], [125, 143], [119, 158]]], C2); buttons(p, [[143, 141 + b], [143, 150 + b]]); patch(p, 118, 140, 11, 11, 0.2, '#8a6a58');
    him(p, 70 + o.ax, 110 + b, 1.12, { c: '#574a76', rot: -0.16 + o.ar, open: m * 0.9, lid: 0.5, look: -0.6 }); him(p, 140 - o.ax, 113 + b, 1.12, { c: '#534a6e', rot: 0.2 - o.ar, open: m * 0.7, lid: o.sleep ? 1 : 0.62, look: 0.6 });
    // the right of the second row holds up his own head
    joint(p, [48, 128 + b], [26, 148 + b], [21, 124 + b], 9.4, 8, 7, C1, { bevel: 6, tex: cloth }); if (!F.front) { joint(p, [166, 132 + b], [180, 153 + b], [164, 134 + b], 9, 8, 6.4, C2, { bevel: 6, tex: cloth }); cuff(p, 166, 137 + b, -2.1, 6.8, '#7f7098'); mitt(p, 160, 127 + b, 0.86, 2.6); }
    // the bottom row, who carry
    p.poly([[6, 199], [10, 176], [20, 163], [40, 153], [62, 152], [84, 160], [96, 176], ...hem(102, 198, 6, 198, 9, 3, 4)], C3, { bevel: 12, tex: cloth }); p.poly([[108, 199], [118, 172], [130, 158], [150, 152], [176, 154], [192, 164], [201, 180], ...hem(204, 198, 108, 198, 9, 3, 7)], C4, { bevel: 12, tex: cloth });
    folds([[[27, 172], [30, 184], [24, 199]], [[78, 172], [76, 184], [84, 198]], [[15, 178], [14, 192]], [[62, 190], [66, 199]], [[42, 190], [38, 199]]], C3); lit([[[30, 174], [33, 184], [28, 196]], [[80, 174], [79, 184]]], C3); folds([[[133, 172], [136, 184], [128, 199]], [[186, 172], [184, 186], [192, 198]], [[152, 190], [150, 199]], [[172, 190], [176, 199]]], C4); lit([[[136, 174], [139, 184], [133, 196]], [[188, 174], [187, 186]]], C4); patch(p, 172, 178, 10, 9, 0.16, '#5f7a6c');
    p.poly([[80, 199], [86, 168], [105, 156], [124, 168], [130, 199]], '#544c68', { bevel: 9, tex: cloth }); folds([[[92, 188], [88, 199]], [[118, 188], [122, 199]], [[105, 192], [105, 199]]], '#544c68'); him(p, 105, 170, 0.98, { c: '#4c465e', bone: 2, open: m * 0.8, e: 0.9 });
    him(p, 50, 168 + b * 0.4, 1.06, { c: '#504868', rot: -0.1, open: m * 0.6, lid: 0.7, skin: '#c8b09c', look: 0.5 }); him(p, 162, 169 + b * 0.4, 1.06, { c: '#5a5070', rot: 0.12, bone: 1, open: m * 0.6, lid: 0.55, skin: '#b8b094', look: -0.5 });
    // what they were buried with
    mound(p, 21, 165, 24, 9, -0.62, 4); mound(p, 190, 164, 24, 9, 0.6, 6); for (const [x, y] of [[11, 156], [18, 150], [25, 152]]) { p.limb(x, y + 1, 20, 163, 0.9, 0.9, '#5c9a62', { bevel: 1 }); bloom(p, x, y, 1.1); } for (const [x, y] of [[190, 149], [198, 153]]) { p.limb(x, y + 1, 192, 162, 0.9, 0.9, '#6a5c44', { bevel: 1 }); bloom(p, x, y, 1, 1); }
    for (const [x, w, k] of [[14, 24, 5], [68, 40, 3], [140, 36, 8], [192, 24, 9]]) mound(p, x, 198, w, 6, 0, k);
    // the left of the second row has the spade
    spade(p, 23, 84 + b, 11, 197, 1.05, { rust: 0 }); cuff(p, 21.6, 131 + b, -PI / 2, 7.4, '#8676a6'); fist(p, 20, 119 + b, 0.5, -1.45);
    for (const [x, y, a] of [[36, 192, 0.1], [82, 193, -0.1], [130, 193, 0.1], [186, 192, -0.1]]) mitt(p, x, y, 0.94, a, '#7e5a3c');
    // three times
    if (F.front) { joint(p, [138, 92 + b], [186, 90], [F.x + 18, F.y - 14], 13, 13, 15, C0, { bevel: 9, tex: cloth }); folds([[[160, 80], [164, 100]], [[174, 80], [180, 98]]], C0); cuff(p, F.x + 20, F.y - 16, Math.atan2(F.y - 100, F.x - 178), 17); fist(p, F.x, F.y, F.s, F.a); for (const a of [2.5, 2.95, 3.4, -0.5, 0.05, 0.6]) p.glowPath('#c8fff0', g => { g.lineWidth = 2.4; const q = 25 * F.s, r = 33 * F.s; g.moveTo(F.x + Math.cos(a) * q, F.y + Math.sin(a) * q * 0.86); g.lineTo(F.x + Math.cos(a) * r, F.y + Math.sin(a) * r * 0.86); g.stroke(); return 'stroked'; }); }
    else { joint(p, [137, 88 + b], [179, 84 + b], [F.x, F.y + 18], 11.6, 10.6, 10, C0, { bevel: 7, tex: cloth }); folds([[[153, 76 + b], [156, 96 + b]], [[165, 75 + b], [168, 92 + b]], [[170, 74 + b], [186, 71 + b]]], C0); cuff(p, F.x - 0.5, F.y + 20, -1.6, 11.5); fist(p, F.x, F.y, F.s, F.a); }
  }
  /* everything he has, minus the light: what is lit by the flames near by keeps a little of its colour, in three steps */
  function unlit(fn) {
    return p => {
      fn(p); const { w, h, data: D } = p, G = p.g.getImageData(0, 0, w, h).data, src = []; for (let y = 2; y < h; y += 4) for (let x = 2; x < w; x += 4) { const k = (y * w + x) * 4; if (G[k + 3] > 200 && G[k + 1] > 150) src.push([x, y]); }
      const C = new Uint8Array(w * h); for (let i = 0; i < C.length; i++) C[i] = D[i * 4 + 3] > 0 ? 1 : 0; const bare = (x, y) => x < 0 || y < 0 || x >= w || (y < h && !C[y * w + x]);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; if (!D[k + 3]) continue; let l = 0; for (const s of src) { const d = (s[0] - x) ** 2 + (s[1] - y) ** 2; if (d < 900) l += (1 - d / 900) ** 2; } l = Math.min(1, l * 0.17) + (((x + y) & 1) ? 0.05 : -0.05); const q = l > 0.62 ? 0.62 : l > 0.3 ? 0.36 : l > 0.1 ? 0.24 : 0.15, rim = bare(x, y - 1) || bare(x - 1, y) || bare(x + 1, y) ? 1 : bare(x, y - 2) || bare(x - 2, y) ? 0.45 : 0; D[k] = D[k] * q * 0.55 + 6 + rim * 10; D[k + 1] = D[k + 1] * q + 7 + rim * 58; D[k + 2] = D[k + 2] * q * 0.95 + 13 + rim * 50; }
    };
  }
  const NOCK = [
    { b: 0, l: [30, 34], la: 0, h1: [66, 34], h2: [145, 32], h3: 0, tx: 0, tr: 0, tl: 0.4, ax: 0, ar: 0, m: 0, f: { x: 182, y: 37, s: 1.06, a: 0.06 } },
    { b: 2, l: [30, 37], la: 0.1, h1: [65, 38], h2: [146, 35], h3: -0.2, tx: 0, tr: 0.05, tl: 0.62, ax: 1, ar: 0.05, m: 0, sleep: 1, f: { x: 180, y: 46, s: 1.12, a: -0.12 } },
    { b: -2, l: [28, 27], la: -0.22, h1: [62, 27], h2: [158, 26], h3: -0.3, tx: -2, tr: -0.07, tl: 0, ax: -1, ar: -0.06, m: 4, f: { front: 1, x: 148, y: 128, s: 1.62, a: -0.08 } }];
  MD.Sprites.def('the_knocker', { w: 210, h: 200, scale: 1.5, frames: { idle0: p => knocker(p, NOCK[0]), idle1: p => knocker(p, NOCK[1]), attack: p => knocker(p, NOCK[2]), dark: unlit(p => knocker(p, NOCK[0])), darkattack: unlit(p => knocker(p, NOCK[2])) } });

  /* =====================================================================================
     Somebody you were
     ===================================================================================== */
  function before(p, o) {
    const b = o.b, C = '#76668e', CD = '#5a4e70', n = cloth, sp = o.sp;
    if (o.up) { spade(p, sp[0], sp[1], sp[2], sp[3], 1.1, { broke: 1, c: '#94909c', w: '#8a6444' }); }
    // one boot, one not
    joint(p, [50, 100 + b], [46 - o.st, 114], [44 - o.st, 124], 8, 6, 5, '#54434e', { bevel: 4 }); p.blob([[34 - o.st, 137], [35 - o.st, 128], [42 - o.st, 122], [50 - o.st, 124], [51 - o.st, 137]], '#7a5038', { bevel: 4, tex: dirt }); p.poly([[38 - o.st, 119], [52 - o.st, 119], [51 - o.st, 125], [39 - o.st, 125]], '#96684a', { bevel: 2 });
    joint(p, [74, 100 + b], [79 + o.st, 114], [79 + o.st, 128], 4, 3.4, 2.6, BONE, { bevel: 3 }); p.ellipse(79 + o.st, 114, 4.6, 4, BONE, { bevel: 3 }); for (const u of [-5, -1, 3, 7]) p.limb(79 + o.st, 130, 80 + o.st + u * 1.2, 136, 1.9, 1.4, BONE, { bevel: 1 });
    // the coat, what there is of it
    p.poly([[36, 56 + b], [48, 47 + b], [76, 47 + b], [88, 56 + b], [91, 80 + b], [96, 106], ...hem(94, 116, 30, 116, 7, 8, o.hs || 3), [28, 104], [34, 80 + b]], C, { bevel: 11, tex: n }); p.poly([[56, 104 + b], [66, 104 + b], [70, 124], [62, 116], [55, 124]], '#2a1e30', { bevel: 1 });
    strokes(p, [[[43, 66 + b], [45, 84 + b], [37, 112]], [[80, 90 + b], [80, 100 + b], [86, 114]], [[50, 92 + b], [48, 114]]], 1.6, dk(C, 0.45)); strokes(p, [[[46, 68 + b], [48, 84 + b], [41, 110]]], 1.3, '#a898b8');
    // you can see where it hurt
    p.blob([[60, 58 + b], [72, 55 + b], [84, 62 + b], [85, 76 + b], [77, 87 + b], [64, 84 + b], [58, 72 + b]], '#1d1224', { bevel: 1 }); p.limb(62, 60 + b, 64, 84 + b, 2.2, 2, BONE, { bevel: 2 }); for (const [y, w] of [[62, 19], [69, 20], [76, 17], [82, 11]]) p.tube([[62, y + b], [62 + w * 0.6, y - 2 + b], [62 + w, y + 3 + b]], 2.1, 1.5, BONE, { bevel: 1 }); strokes(p, [[[59, 58 + b], [72, 54 + b], [85, 61 + b], [87, 76 + b], [78, 88 + b], [64, 86 + b]]], 1.6, '#9a88b0', { clip: true, bevel: 0 });
    p.poly([[31, 88 + b], [93, 88 + b], [94, 95 + b], [30, 95 + b]], '#7a5038', { bevel: 2, clip: true, tex: dirt }); p.rect(56, 86 + b, 11, 10, '#c09448', { bevel: 2, sheen: 0.7 }); p.rect(59, 89 + b, 5, 4, '#4a3428', FLAT); dots(p, [[53, 64 + b, 2], [53, 73 + b, 2]], GOLD, { bevel: 1, edge: true });
    // the lantern arm. It is out, and he still carries it
    joint(p, [40, 58 + b], o.le, o.lh, 9, 7.6, 6, C, { bevel: 6, tex: n }); cuff(p, o.lh[0], o.lh[1] - 2, Math.atan2(o.lh[1] - o.le[1], o.lh[0] - o.le[0]), 6.6, '#9686ae'); lamp(p, o.lh[0], o.lh[1] + 6, 0.98, o.la, 1); fist(p, o.lh[0], o.lh[1] + 5, 0.46, 0, '#86603e');
    // the other one is down to essentials
    joint(p, [84, 58 + b], [(84 + o.re[0]) / 2 + 2, (58 + b + o.re[1]) / 2], o.re, 8.6, 7.8, 7, C, { bevel: 6, tex: n }); polys(p, [[-5, 3], [0, -4], [5, 2]].map(q => [[o.re[0] + q[0] - 3, o.re[1] - 1], [o.re[0] + q[0] + 3, o.re[1] - 2], [o.re[0] + q[0] + q[1], o.re[1] + (o.up ? -9 : 9)]]), C, { bevel: 1, edge: true }); p.limb(o.re[0], o.re[1], o.rh[0], o.rh[1], 3, 2.4, BONE, { bevel: 2 });
    if (!o.up) spade(p, sp[0], sp[1], sp[2], sp[3], 1.05, { broke: 1, c: '#94909c', w: '#8a6444' }); fist(p, o.rh[0], o.rh[1], 0.48, o.up ? 0.3 : -0.1, BONE);
    // topsoil
    mound(p, 41, 53 + b, 24, 9, -0.35, 4); for (const [x, y, d] of [[31, 42, 0], [39, 38, 1], [47, 41, 0]]) { p.limb(x, y + b, 40, 50 + b, 0.9, 0.9, '#5c9a62', { bevel: 1 }); bloom(p, x, y + b, 1.15, d); }
    him(p, 62 + o.hx, 31 + b, 1.28, { c: '#62547e', rot: o.t, bone: 1, open: o.m, e: 1.15, lid: o.lid, skin: '#b9b48e' });
    p.with({ x: 62 + o.hx, y: 31 + b, rot: o.t }, () => { p.poly([[9, -28], [16, -22], [12, -20], [15, -14], [8, -19]], '#1d1224', { bevel: 1, clip: true }); p.tube([[-15, -20], [-20, -26], [-18, -33]], 1.5, 0.7, '#8a7060', { bevel: 1 }); });
  }
  def('you_before', 130, 146, 1.164, (p, o) => p.with({ x: 2, y: 8 }, () => before(p, o)), [
    { b: 0, st: 0, le: [24, 74], lh: [20, 84], la: 0, re: [96, 78], rh: [102, 92], sp: [106, 60, 108, 135], hx: 0, t: 0, m: 0, lid: 0.55 },
    { b: 2, st: 0, le: [24, 76], lh: [21, 87], la: 0.12, re: [97, 80], rh: [103, 95], sp: [107, 62, 108, 135], hx: 0, t: 0.13, m: 0, lid: 0.9, hs: 3 },
    { b: 1, st: 5, le: [20, 66], lh: [22, 62], la: -0.3, re: [100, 44], rh: [100, 26], sp: [116, 58, 84, 3], up: 1, hx: -2, t: -0.1, m: 5, lid: 0 }]);

  /* =====================================================================================
     28. The locals
     ===================================================================================== */
  const eye = (p, x, y, r, c, o) => { p.glow(x, y, r, c, r * 3.4); p.ellipse(x + (o || 0), y + r * 0.1, r * 0.36, r * 0.55, '#12181c', FLAT); };
  /* one careless owner */
  function coffin(p, o) {
    const b = o.b, wd = (x, y) => ((x + 3) % 11 === 0 ? -1.3 : woodV(x, y)), B = BONE;
    // feet through the bottom, arms through the sides
    for (const s of [-1, 1]) { p.limb(66 + s * 13, 112, 66 + s * (15 + o.st), 128, 3.6, 3.2, B, { bevel: 2 }); p.with({ x: 66 + s * (16 + o.st), y: 137, sx: s }, () => { p.poly([[-7, -13], [4, -13], [4, -6], [11, -4], [13, 0], [-7, 0]], '#7a5038', { bevel: 3, tex: dirt }); p.rect(-7, -2.4, 20, 2.6, '#33222a', { bevel: 1 }); }); }
    p.with({ x: 0, y: b, rot: o.r, ox: 66, oy: 112 }, () => {
      p.poly([[46, 4], [86, 4], [108, 38], [92, 122], [40, 122], [24, 38]], LIDD, { bevel: 4, tex: woodV });
      if (o.open) {                                        // satin, buttoned, and a set of splinters
        p.poly([[48, 9], [84, 9], [102, 38], [88, 117], [44, 117], [30, 38]], '#3a1526', { bevel: 2 }); p.poly([[52, 16], [80, 16], [94, 40], [83, 110], [49, 110], [38, 40]], '#7c2a44', { bevel: 5, tex: cloth }); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const x = 53 + i * 13 + (j & 1) * 3, y = 58 + j * 13; if (x < 86) { strokes(p, [[[x, y], [x + 7, y + 6]], [[x, y], [x - 7, y + 6]]], 1, '#4a1830'); dots(p, [[x, y, 1.6]], '#e08a98', { bevel: 1 }); } }
        for (const s of [-1, 1]) eye(p, 66 + s * 13, 36, 5, TEAL, 0); for (const s of [-1, 1]) p.limb(66 + s * 22, 27, 66 + s * 6, 32, 2.4, 2, '#d89a5c', { bevel: 1 });
        teeth(p, [46, 14], [66, 20], [86, 14], 7, 11, '#eec88e', { vary: 0.5, bevel: 1, edge: true }); teeth(p, [33, 104], [38, 70], [33, 40], 8, 10, '#eec88e', { vary: 0.5, bevel: 1, edge: true }); teeth(p, [99, 40], [94, 70], [90, 104], 8, 10, '#eec88e', { vary: 0.5, bevel: 1, edge: true }); teeth(p, [86, 114], [66, 108], [46, 114], 7, 11, '#eec88e', { vary: 0.5, bevel: 1, edge: true });
        p.blob([[56, 80], [66, 76], [76, 80], [79, 98], [77, 118], [70, 129], [61, 128], [55, 116], [53, 98]], '#e06a80', { bevel: 6, sheen: 0.6, tex: cloth }); strokes(p, [[[66, 82], [67, 100], [66, 118]]], 1.6, '#9a3450'); strokes(p, [[[59, 90], [58, 108]]], 1.3, '#ffb0b4');
      } else {
        p.poly([[49, 9], [83, 9], [102, 38], [88, 117], [44, 117], [30, 38]], LID, { bevel: 2, tex: wd }); for (const y of [16, 104]) p.poly([[26, y], [106, y], [106, y + 7], [26, y + 7]], LIDD, { bevel: 2, clip: true, tex: (x, y) => tex(71)(x >> 3, y) * 0.7 });
        // where he came out
        p.blob([[44, 62], [54, 57], [66, 60], [80, 56], [89, 63], [87, 77], [76, 84], [64, 81], [52, 85], [43, 76]], '#f0ca90', { bevel: 1 }); p.blob([[47, 64], [55, 60], [66, 63], [79, 60], [86, 65], [84, 75], [75, 80], [64, 78], [53, 81], [46, 74]], '#140c18', FLAT); teeth(p, [47, 63], [66, 60], [86, 64], 7, 8 + o.g, '#f0ca90', { vary: 0.6, edge: true, bevel: 1 }); teeth(p, [84, 77], [66, 80], [47, 77], 7, 7, '#d8a86c', { vary: 0.6, edge: true, bevel: 1 });
        for (const s of [-1, 1]) { p.ellipse(66 + s * 16, 42, 7, 6.4, LIDD, { bevel: 2 }); p.ellipse(66 + s * 16, 42, 5.2, 4.8, '#140c18', FLAT); eye(p, 66 + s * 16, 42, 3 * o.e, TEAL, 0); strokes(p, [0, 1, 2, 3].map(k => [[66 + s * (8 + k * 3.4), 29 - k * 0.7], [66 + s * (12 + k * 3.4), 36 - k * 1.6]]), 1.5, '#f4dcb0'); }
        p.poly([[62, 20], [70, 20], [70, 28], [76, 28], [76, 33], [70, 33], [70, 50], [62, 50], [62, 33], [56, 33], [56, 28], [62, 28]].map(q => [66 + (q[0] - 66) * 0.62, 27 + (q[1] - 27) * 0.62]), GOLD, { bevel: 1, sheen: 0.9 });
        strokes(p, [0, 1, 2, 3].map(k => [[52 + k * 3.2, 89 + (k % 3 ? 0 : 1.4)], [55 + k * 3.2, 101 - (k % 3 ? 0 : 2)]]), 1.4, '#f4dcb0'); strokes(p, [0, 1, 2, 3].map(k => [[72 + k * 3.2, 89 + (k % 3 ? 0 : 1.4)], [70 + k * 3.2, 101 - (k % 3 ? 0 : 2)]]), 1.4, '#f4dcb0');
      }
      dots(p, [[50, 12, 1.7], [82, 12, 1.7], [31, 40, 1.7], [101, 40, 1.7], [46, 113, 1.7], [86, 113, 1.7]], IRON, { bevel: 1 });
      if (o.open) p.with({ x: 96, y: 38 }, () => { p.limb(22, 62, 36, 50, 3.4, 3, B, { bevel: 2 }); p.ellipse(36, 49, 4.4, 4.2, B, { bevel: 3 }); p.limb(35, 48, 28, 28, 2.4, 2.2, B, { bevel: 2 }); p.poly([[0, -30], [15, -34], [25, 0], [14, 84], [-4, 78], [4, 0]], LID, { bevel: 3, tex: woodV }); p.poly([[15, -34], [19, -33], [29, 0], [18, 85], [14, 84], [25, 0]], LIDD, { bevel: 1 }); for (const y of [-16, 40]) p.rect(-7, y, 13, 5, GOLD, { bevel: 1, sheen: 1 });
        for (let i = 0; i < 4; i++) { const y = 12 + i * 5.4, e = i === 0 || i === 3 ? 1.6 : 0; p.limb(31 - i * 0.7, y, 20 + e, y + 1.4, 2.5, 2.2, B, { bevel: 2 }); p.limb(18 + e, y + 1.7, 14.5 + e, y + 2.2, 1.4, 0.7, '#cbb890', { bevel: 1 }); } });   // the other hand has the door
    });
    for (const [s, e, h, a] of [[-1, o.le, o.lh, o.lr], [1, o.re, o.rh, o.rr]]) { if (o.open && s > 0) continue; const x = 66 + s * 33; p.ellipse(x, 66 + b, 6.4, 7.4, '#f0ca90', { bevel: 1 }); p.ellipse(x, 66 + b, 4.6, 5.6, '#140c18', FLAT); p.limb(x, 66 + b, e[0], e[1], 3.4, 3, B, { bevel: 2 }); p.ellipse(e[0], e[1], 4.4, 4.2, B, { bevel: 3 }); p.limb(e[0] - s, e[1], h[0] - s * 1.4, h[1], 2.2, 2, B, { bevel: 2 }); p.limb(e[0] + s * 1.6, e[1] + 1, h[0] + s * 1.8, h[1], 1.7, 1.6, B, { bevel: 1 }); hand(p, h[0], h[1], a, o.open ? 1.7 : 1.2, B, { spread: 0.8, width: 2.6, thumb: s, claws: '#cbb890', clawLen: 3 }); }
  }
  def('bottom_coffin', 148, 144, 1.169, (p, o) => p.with({ x: 8, y: 6 }, () => coffin(p, o)), [
    { b: 0, r: 0, st: 0, e: 1, g: 0, le: [14, 82], lh: [10, 98], lr: 1.7, re: [118, 82], rh: [122, 98], rr: 1.44 }, { b: 2, r: 0.04, st: 0, e: 0.8, g: 2, le: [13, 84], lh: [12, 101], lr: 1.5, re: [118, 82], rh: [124, 97], rr: 1.3 },
    { b: -3, r: -0.05, st: 5, open: 1, e: 1, g: 0, le: [6, 50], lh: [12, 30], lr: -1.25, re: [118, 50], rh: [116, 30], rr: -1.8 }]);

  /* three for the price of one, and that was too much */
  function flowers(p, o) {
    const G = '#4f9a5c', PAPER = '#efe9d6', b = o.b;
    // stems for feet
    for (const [x, d] of [[40, -7], [49, -2], [58, 3], [66, 9]]) { const k = o.st * (d > 0 ? 1 : -1); p.tube([[x, 96], [x + d * 0.6 + k * 0.5, 108], [x + d + k, 117]], 2.8, 2, G, { bevel: 2 }); p.ellipse(x + d + k + (d > 0 ? 2 : -2), 118, 4, 2, '#3c7a4a', { bevel: 1 }); }
    for (const [i, h] of o.h.entries()) p.tube([[53 + (i - 1) * 7, 74 + b], [53 + (i - 1) * 13, 58 + b], [h[0], h[1] + b]], 3, 2.6, G, { bevel: 2 });
    // leaves, up
    for (const s of [-1, 1]) p.with({ x: 53 + s * 17, y: 66 + b, rot: s * o.lf }, () => { p.blob([[0, 5], [s * 8, -7], [s * 22, -12], [s * 34, -6], [s * 27, 5], [s * 12, 9]], '#5cae68', { bevel: 4, tex: cloth }); strokes(p, [[[s * 2, 3], [s * 16, -2], [s * 31, -5]], [[s * 12, -1], [s * 15, -8]], [[s * 20, -3], [s * 24, 3]]], 1.3, '#2f6a42'); polys(p, [0, 1, 2].map(k => [[s * (24 + k * 3), -9 + k * 4], [s * (36 + k), -12 + k * 6], [s * (26 + k * 2), -5 + k * 4]]), '#5cae68', { bevel: 1, edge: true }); });
    p.poly([[26, 56 + b], [34, 52 + b], [42, 57 + b], [53, 51 + b], [64, 57 + b], [72, 52 + b], [80, 56 + b], [67, 102], [39, 102]], PAPER, { bevel: 7, tex: cloth }); strokes(p, [[[40, 60 + b], [46, 98]], [[53, 56 + b], [53, 100]], [[67, 60 + b], [60, 98]]], 1.4, '#b4aa9c'); strokes(p, [[[42, 60 + b], [48, 98]], [[69, 60 + b], [62, 98]]], 1, '#ffffff'); dots(p, [[34, 66 + b, 1.6], [47, 72 + b, 1.6], [59, 68 + b, 1.6], [71, 65 + b, 1.6], [42, 82, 1.6], [64, 82, 1.6]], RED); p.part('#c8a03c', g => { g.lineWidth = 3; g.moveTo(37, 91); g.quadraticCurveTo(53, 96, 69, 91); g.stroke(); return 'stroked'; }, { bevel: 1 });
    p.with({ x: 73, y: 86, rot: 0.24 + o.tg }, () => { p.poly([[-9, -7], [9, -7], [9, 8], [-9, 8]], '#ffd24a', { bevel: 1 }); p.line([[-10, -8], [-15, -5]], 1, '#8a6a3a'); strokes(p, [[[-6, -3], [6, -3]], [[-6, 0.6], [2, 0.6]]], 1, '#6a3a30'); strokes(p, [[[-7, 5], [7, -6]]], 1.6, RED); });
    // the faces. The middle one does the talking
    const face = (x, y, s, t, m, e, pet) => p.with({ x, y, sx: s, sy: s, rot: t }, () => {
      for (const [r, c, k, q] of [[14.6, '#b02c34', 9, 0.3], [12, RED, 8, 0]]) for (let i = 0; i < k; i++) { const a = i / k * 2 * PI + q; p.with({ x: Math.cos(a) * r, y: Math.sin(a) * r, rot: a }, () => { p.blob([[-6, -5], [2, -6.4], [7 + pet, -3.4], [5.4 + pet, 0], [7 + pet, 3.4], [2, 6.4], [-6, 5]], c, { bevel: 3, tex: cloth }); p.line([[-2, 0], [4, 0]], 1, '#8a1c2c'); }); }
      p.ellipse(0, 0, 11.4, 11, '#e8b03c', { bevel: 5, tex: (X, Y) => ((X + Y) % 3 === 0 ? -0.5 : 0.2) }); for (const u of [-1, 1]) { p.ellipse(u * 4.6, -3, 3, 2.8, '#fff6dc', FLAT); p.ellipse(u * 4 , -2.6, 1.3, 1.6, '#1b0f1c', FLAT); p.limb(u * 8.4, -7.4, u * 1.8, -4.6, 1.2, 1.1, '#7a3a20', { bevel: 0 }); if (e) p.glow(u * 4, -2.8, 0.7, '#fff0a0', 3); }
      if (m) { p.ellipse(0, 5, 7 + m * 0.4, 3.4 + m, '#4a0e1c', FLAT); teeth(p, [-6.6 - m * 0.3, 3], [0, 1.6 - m * 0.3], [6.6 + m * 0.3, 3], 6, 3.4 + m * 0.4, '#fff4dc'); teeth(p, [6.4 + m * 0.3, 6 + m * 0.5], [0, 9 + m], [-6.4 - m * 0.3, 6 + m * 0.5], 5, 3 + m * 0.4, '#fff4dc'); } else { p.part('#5a1a20', g => { g.lineWidth = 1.8; g.moveTo(-5, 5); g.quadraticCurveTo(0, 2.6, 5, 5); g.stroke(); return 'stroked'; }, FLAT); polys(p, [[[-3, 4], [-1.4, 3.6], [-2, 7]], [[1.4, 3.6], [3, 4], [2, 7]]], '#fff4dc'); }
    });
    face(o.h[0][0], o.h[0][1] + b, o.s0, o.t0, o.m0, 1, 0); face(o.h[2][0], o.h[2][1] + b, o.s2, o.t2, o.m0, 1, 0); face(o.h[1][0], o.h[1][1] + b, o.s1, o.t1, o.m, 1, o.pet || 0); for (const [x, y, a] of o.fall || []) p.ellipse(x, y, 4, 2.4, RED, { bevel: 1, rot: a });
  }
  def('bottom_flowers', 124, 122, 0.98, (p, o) => p.with({ x: 9 }, () => flowers(p, o)), [
    { b: 0, st: 0, h: [[24, 42], [53, 27], [82, 41]], lf: 0, tg: 0, s0: 0.86, s1: 1.04, s2: 0.88, t0: -0.2, t1: 0, t2: 0.2, m0: 0, m: 0 }, { b: 1.6, st: 0, h: [[23, 44], [54, 26], [83, 40]], lf: 0.12, tg: 0.1, s0: 0.86, s1: 1.04, s2: 0.88, t0: -0.34, t1: 0.1, t2: 0.06, m0: 0, m: 0 },
    { b: 0, st: 4, h: [[18, 31], [53, 40], [90, 30]], lf: -0.5, tg: -0.3, s0: 0.84, s1: 1.52, s2: 0.86, t0: -0.4, t1: -0.05, t2: 0.4, m0: 1.6, m: 4, pet: 1, fall: [[8, 78, 0.5], [100, 84, -0.6]] }]);

  /* table for one */
  function worm(p, o) {
    const C = '#e4949c', L = '#f0b48c', D = '#a85468', n = (x, y) => tex(21)(x, y) * 0.25, b = o.b;
    mound(p, 62, 118, 104, 8, 0, 5);
    // the far coil, the tail with the fork in it
    p.tube([[96, 104], [112, 92], [112, 74], o.tail], 9, 4.4, C, { bevel: 6, sheen: 0.5, tex: n }); strokes(p, [[[100, 92], [108, 101]], [[104, 84], [118, 88]], [[105, 76], [118, 76]]], 1.8, D); p.tube([[28, 106], [58, 96], [94, 104]], 12, 11, C, { bevel: 8, sheen: 0.5, tex: n }); p.with({ x: o.tail[0], y: o.tail[1], rot: o.fr }, () => { p.limb(0, 14, 0, -16, 2, 2, IRON, { bevel: 1, sheen: 1 }); p.poly([[-7, -20], [7, -20], [4, -13], [-4, -13]], IRON, { bevel: 2, sheen: 1 }); for (const u of [-6, -2, 2, 6]) p.limb(u, -20, u, -31, 1.3, 0.8, IRON, { bevel: 1, sheen: 1 }); p.tube([[-6, 4], [2, 7], [7, 2], [0, -2]], 4, 3, C, { bevel: 2, sheen: 0.5 }); });
    p.tube([[96, 104], [70, 112], [36, 108], [24, 94], [34, 78], [o.nx, 58 + b], [o.hx, o.hy + 8]], 11.5, 16, C, { bevel: 10, sheen: 0.55, tex: n });
    strokes(p, [[[84, 98], [86, 117]], [[74, 99], [75, 118]], [[64, 98], [63, 118]], [[54, 97], [50, 117]], [[45, 94], [37, 114]], [[38, 90], [25, 106]], [[37, 86], [14, 96]], [[38, 83], [16, 82]]], 1.9, D); strokes(p, [[[80, 101], [81, 106]], [[70, 102], [70, 107]], [[59, 101], [58, 106]], [[49, 100], [46, 105]]], 2, '#ffd8d0');
    strokes(p, [[[34, 80 + b], [48, 92]], [[39, 70 + b], [56, 80 + b]]], 1.4, D);
    // the bib
    p.with({ x: o.nx + (o.hx - o.nx) * 0.5, y: (58 + o.hy) / 2 + 9 + b, rot: o.bt }, () => { for (const s of [-1, 1]) p.poly([[s * 12, -4], [s * 24, -9], [s * 21, 1]], '#f4efe0', { bevel: 2 }); p.poly([[-16, -5], [0, -1], [16, -5], [17, 10], [11, 21], [0, 26], [-11, 21], [-17, 10]], '#f4efe0', { bevel: 5, tex: (x, y) => ((x >> 2) + (y >> 2) & 1 ? -0.1 : 0.1) }); strokes(p, [[[-13, 8], [-8, 17], [0, 21], [8, 17], [13, 8]]], 1.4, RED); p.blob([[-6, 5], [-2, 7], [1, 3], [3, 8], [8, 8], [4, 11], [3, 16], [0, 12], [-5, 13], [-3, 9]], '#7a4a3c', { clip: true, bevel: 0, edge: false }); dots(p, [[9, 4, 1.2], [-9, 9, 1], [6, 15, 0.9]], '#7a4a3c', CLIP); });
    p.with({ x: o.hx, y: o.hy + b, rot: o.t, sx: o.s, sy: o.s }, () => {
      p.blob([[-17, 4], [-15, -11], [0, -18], [15, -11], [17, 4], [11, 15], [0, 18], [-11, 15]], C, { bevel: 10, sheen: 0.6, tex: n }); strokes(p, [[[-12, -13], [0, -9], [12, -13]], [[-15, -8], [-10, -5]], [[15, -8], [10, -5]]], 1.6, D);
      if (o.open) { p.ellipse(0, 6, 13.4, 12.4, '#c86a7c', { bevel: 3, sheen: 0.8 }); p.ellipse(0, 6.4, 11, 10.2, '#3a0a1c', FLAT); for (const [r, k, l, q] of [[10.8, 13, 4.4, 0], [6.4, 9, 3, 0.3]]) polys(p, Array.from({ length: k }, (_, i) => { const a = i / k * 2 * PI + q, at = (d, u) => [Math.cos(a + d) * u, 6.4 + Math.sin(a + d) * u * 0.93]; return [at(-0.2, r), at(0.2, r), at(0, r - l)]; }), '#fff2dc'); }
      else { p.blob([[-10, 5], [0, 3], [10, 5], [8, 12], [0, 14], [-8, 12]], '#f4b4b0', { bevel: 3, sheen: 0.6 }); p.part('#7a2a40', g => { g.lineWidth = 1.8; g.moveTo(-8, 7.4); g.quadraticCurveTo(0, 12, 8, 7); g.stroke(); return 'stroked'; }, FLAT); if (o.lick) p.blob([[3, 9], [9, 7], [12, 11], [8, 14], [4, 12]], '#d8485c', { bevel: 2, sheen: 0.8 }); else teeth(p, [-5, 9], [0, 10.6], [5, 9], 4, 2.6, '#fff2dc', { blunt: 1 }); }
      for (const s of [-1, 1]) { const y = o.open ? -8 : -4; p.ellipse(s * 7, y, 5.4, 5.2, '#fff6e6', { bevel: 2 }); p.ellipse(s * 6.4, y + 0.6, 2, 2.6, '#1b0f1c', FLAT); p.glow(s * 6.4 - 0.8, y - 0.6, 0.8, '#ffffff'); p.part(D, g => { g.ellipse(s * 7, y - 0.8, 5.8, 5, 0, PI, 2 * PI); }, opt(FLAT, { dither: 1 })); if (o.open) p.limb(s * 12, y - 6, s * 3, y - 2.4, 1.6, 1.4, D, { bevel: 1 }); }
    });
  }
  def('bottom_worm', 130, 126, 1.029, (p, o) => p.with({ x: 3 }, () => worm(p, o)), [
    { b: 0, nx: 50, hx: 56, hy: 26, s: 1.08, t: 0.04, bt: 0.06, tail: [106, 56], fr: 0.14 }, { b: 1.6, nx: 49, hx: 54, hy: 27, s: 1.08, t: -0.08, bt: 0, tail: [106, 59], fr: -0.06, lick: 1 },
    { b: 0, nx: 54, hx: 60, hy: 36, s: 1.5, t: 0.05, bt: 0.02, tail: [104, 48], fr: 0.5, open: 1 }]);

  /* there were minutes, and an apology for absence */
  function spades(p, o) {
    const b = o.b, cols = [['#b4b8c6', WOOD], ['#9a8c84', '#8a6444'], ['#a4a7b6', '#94683e'], ['#8a7a72', '#7a5a40'], ['#c0c4d0', '#bc8248'], ['#9a96a2', '#8a6444']];
    // back legs, then the ones in front
    o.legs.forEach((l, i) => { const c = cols[i]; if (l[2] != null) { const kx = l[2], ky = l[3] + b; p.limb(66 + (kx < 66 ? -6 : 6), 52 + b, kx, ky, 3, 2.7, c[1], { bevel: 2, tex: woodV }); } spade(p, l[2], l[3] + b, l[0], l[1], l[4] || 0.98, { c: c[0], w: c[1], rust: i % 3 ? 1 : 0, }); p.ellipse(l[2], l[3] + b, 4, 3.8, '#d0b078', { bevel: 2, tex: x => ((x >> 1) & 1 ? 0.7 : -0.7) }); });
    // bound where a heart would go
    p.with({ x: 66, y: 56 + b, rot: o.r }, () => { for (const [a, l] of [[-0.9, 25], [0.9, 25], [-0.4, 31], [0.4, 31]]) p.limb(0, 6, Math.sin(a) * l, -Math.cos(a) * l, 2.6, 2.6, '#8a6444', { bevel: 2, tex: woodV }); });
    p.blob([[50, 48 + b], [66, 42 + b], [82, 48 + b], [85, 60 + b], [78, 71 + b], [66, 75 + b], [54, 71 + b], [47, 60 + b]], '#c8a670', { bevel: 8, tex: (x, y) => (((x + y * 2) % 6) < 2 ? -0.9 : 0.4) }); strokes(p, [[[49, 54 + b], [66, 61 + b], [83, 54 + b]], [[48, 62 + b], [66, 70 + b], [84, 62 + b]]], 1.6, '#7a5a38'); p.tube([[70, 72 + b], [75, 82 + b], [71, 90 + b]], 1.8, 1.3, '#c8a670', { bevel: 1 }); p.tube([[63, 73 + b], [60, 81 + b], [64, 88 + b]], 1.8, 1.3, '#c8a670', { bevel: 1 });
    // the chair
    p.with({ x: 66 + o.hx, y: 34 + b + o.hy, rot: o.t, sx: o.s, sy: o.s }, () => {
      p.limb(0, 12, 0, 30, 3.4, 3, WOOD, { bevel: 2, tex: woodV }); p.poly([[-19, -20], [-14, -23], [14, -23], [19, -20], [20, 2], [14, 14], [0, 21], [-14, 14], [-20, 2]], '#b4b8c6', { bevel: 5, sheen: 0.8, tex: mottle(31, 2, 0.6) }); p.poly([[-19, -20], [19, -20], [19, -15], [-19, -15]], '#d4d8e2', { bevel: 1, sheen: 0.6 }); p.blob([[-20, 2], [-12, 6], [-4, 12], [6, 11], [15, 5], [20, -2], [18, 12], [0, 22], [-18, 12]], '#a85a36', { clip: true, bevel: 0, edge: false, tex: mottle(9, 1, 1.4) }); p.limb(0, -30, 0, -18, 4, 3.4, '#7e8092', { bevel: 3, sheen: 0.7 }); p.limb(0, -18, 0, -9, 3.4, 1.6, '#7e8092', { bevel: 2, sheen: 0.7 }); dots(p, [[0, -25, 1.2], [0, -19, 1.2]], '#3a3444');
      for (const s of [-1, 1]) { p.poly([[s * 4, -7], [s * 15, -12], [s * 16, -3], [s * 6, 0]], '#1b1420', { bevel: 1 }); flame(p, s * 10.4, -2.6, 3.8, 11 + o.fl, s * 2, TEALF, 9); p.limb(s * 17, -13.4, s * 3, -7.6, 1.7, 1.5, '#5d5f70', { bevel: 1 }); }
      if (o.open) { p.blob([[-10, 4], [0, 2], [10, 4], [9, 13], [0, 17], [-9, 13]], '#1b1420', { bevel: 1 }); teeth(p, [-9, 4.4], [0, 2.6], [9, 4.4], 6, 5, '#d8dce6', { edge: true, bevel: 1 }); teeth(p, [8, 13], [0, 17], [-8, 13], 5, 4, '#d8dce6', { edge: true, bevel: 1 }); } else { strokes(p, [[[-9, 8], [-5, 6], [-1, 8.6], [4, 6], [9, 8]]], 2.2, '#1b1420'); }
    });
  }
  def('bottom_spades', 134, 122, 0.98, (p, o) => p.with({ x: 1, y: 6 }, () => spades(p, o)), [
    { b: 0, r: 0, hx: 0, hy: 0, s: 1, t: 0, fl: 0, legs: [[36, 98, 34, 42], [96, 98, 98, 42], [13, 106, 17, 50], [119, 106, 115, 50], [42, 114, 32, 60], [90, 114, 100, 60]] },
    { b: 2.4, r: 0.05, hx: 0, hy: 0, s: 1, t: 0.1, fl: 3, legs: [[36, 98, 33, 43], [96, 98, 99, 41], [13, 106, 15, 51], [119, 106, 117, 48], [42, 114, 31, 61], [90, 114, 101, 58]] },
    { b: 0, r: -0.05, hx: 0, hy: 8, s: 1.16, t: -0.06, fl: 4, open: 1, legs: [[36, 102, 34, 50], [96, 102, 98, 50], [20, 112, 20, 58], [112, 112, 112, 58], [14, -1, 28, 54, 1.06], [118, -1, 104, 54, 1.06]] }]);
})(typeof window !== 'undefined' ? window : globalThis);
