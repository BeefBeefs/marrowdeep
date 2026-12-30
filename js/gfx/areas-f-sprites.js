/* Marrowdeep enemies, biomes 26 and 27 (The Bone Orchard, The Drain). Walls and furniture are in areas-f.js.
   Every enemy is one function(p, pose). The brushes come from sprites-e.js, which must load first. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit; if (!K || !K.brush) return;
  const { FLAT, CLIP, opt, tex, mottle, strokes, polys, dots, rects, teeth, stamp, shag, hem, hand, joint, def, skull, ring, DARK, PI } = K.brush;
  const BONE = '#f0e0c4', GOLD = '#e8b84a', ROSE = '#ff94a6', PALE = '#ffd0d0', DEEP = '#d23c62', LEAF = '#5fa84a', stroke = (p, c, w, f, o) => p.part(c, g => { g.lineWidth = w; f(g); g.stroke(); return 'stroked'; }, o);
  const leaf = (p, x, y, r, s, c) => p.with({ x, y, rot: r, sx: s, sy: s }, () => { p.blob([[0, 0], [5, -4], [12, -3.4], [17, 1], [11, 4.4], [4, 4]], c || LEAF, { bevel: 2 }); strokes(p, [[[1, 0.4], [8, 0], [15, 1]], [[6, 0], [9, -3]], [[8, 0.4], [11, 3]]], 1, '#2f6a34'); });
  /* a cluster of knuckles in flower. r across, k picks the arrangement */
  const bloom = (p, x, y, r, k, o) => { const L = [], n = Math.round(r * 1.5); for (let i = 0; i < n; i++) { const a = i * 2.4 + k, d = Math.sqrt((i + 0.5) / n) * r; L.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 2.6 + ((i * 7 + k) % 3) * 0.5]); } for (const [c, m] of [[DEEP, 0], [ROSE, 1], [PALE, 2]]) dots(p, L.filter((q, i) => (i + k) % 3 === m), c, opt({ bevel: 2, edge: true }, o)); dots(p, L.filter((q, i) => (i + k) % 3 === 2).map(q => [q[0], q[1], 0.9]), '#f0b030'); };
  const petals = (p, list) => { for (const [x, y, r, c] of list) p.with({ x, y, rot: r }, () => p.blob([[-3.4, 0], [0, -2.2], [3.4, 0], [0, 2]], c || ROSE, { bevel: 1 })); };
  /* a bone with a knuckle at either end */
  const longbone = (p, x0, y0, x1, y1, r, c, o) => { const a = Math.atan2(y1 - y0, x1 - x0) + PI / 2, u = Math.cos(a) * r * 0.9, v = Math.sin(a) * r * 0.9, k = r * 1.3; p.part(c || BONE, g => { g.moveTo(x0 + u, y0 + v); g.lineTo(x1 + u, y1 + v); g.lineTo(x1 - u, y1 - v); g.lineTo(x0 - u, y0 - v); g.closePath(); for (const [X, Y] of [[x0 + u, y0 + v], [x0 - u, y0 - v], [x1 + u, y1 + v], [x1 - u, y1 - v]]) { g.moveTo(X + k, Y); g.arc(X, Y, k, 0, 7); } }, Object.assign({ bevel: r }, o)); };

  /* =====================================================================================
     26. The Bone Orchard
     ===================================================================================== */
  /* ripe on one side */
  function windfall(p, o) {
    const G = '#a8cc48', R = '#e0443c', n = tex(12, 0.25), sp = (x, y) => (((x * 7 + y * 13) % 23) === 0 ? 1.2 : n(x, y));
    if (o.open) { dots(p, [[34, 99, 5, 3], [42, 97, 4, 3], [60, 98, 5, 3.4], [69, 100, 4, 2.4], [26, 101, 3, 2]], '#8a6470', { bevel: 2, edge: true, tex: mottle(4, 2, 0.6) }); petals(p, [[8, 70, 0.4], [100, 70, -0.8, PALE], [92, 96, 0.2]]); } else petals(p, [[14, 96, 0.2], [90, 97, -0.2, PALE], [99, 93, 0.6]]);
    p.with({ x: 53, y: 57 + o.y, rot: o.r, sx: o.s, sy: o.s * (o.q || 1) }, () => {
      p.blob([[-14, -31], [-29, -28], [-39, -12], [-38, 8], [-29, 27], [-13, 37], [0, 34], [13, 37], [29, 27], [38, 8], [39, -12], [29, -28], [14, -31], [0, -26]], G, { bevel: 17, tex: sp, sheen: 0.35 });
      p.blob([[8, -28], [29, -27], [39, -12], [38, 8], [29, 27], [13, 37], [20, 20], [25, 2], [18, -14]], R, { clip: true, bevel: 9, tex: sp, sheen: 0.35, edge: false }); strokes(p, [[[13, -25], [20, -12], [24, 2]], [[17, -20], [27, -8], [28, 6]], [[14, -29], [31, -18], [34, 0]], [[23, 16], [18, 28]]], 1.8, '#f08a48'); strokes(p, [[[-30, -20], [-35, -8], [-34, 4]], [[-25, -24], [-29, -16]]], 2.4, '#e4f08c');
      p.blob([[-37, 6], [-28, 4], [-24, 14], [-28, 24], [-34, 18]], '#8a5a34', opt(CLIP, { tex: mottle(7, 2, 0.6) })); p.ellipse(-31, 13, 2.6, 3, '#5c3424', CLIP);
      // the stalk, and who has been at it
      p.tube([[0, -25], [2, -34], [8, -42]], 3, 2.4, '#7a5030', { bevel: 2, tex: n }); leaf(p, 5, -35, -0.35 + o.l, 1.25); leaf(p, 1, -33, PI + 0.5 - o.l, 0.95, '#7cbc50');
      p.blob([[-23, -13], [-17, -20], [-9, -17], [-1, -21], [8, -18], [16, -20], [23, -12], [21, -4], [25, 5], [19, 13], [20, 22], [10, 24], [2, 29], [-7, 25], [-16, 26], [-19, 17], [-25, 9], [-20, -2]], '#ffeebc', { bevel: 3 }); p.ellipse(0, 3, 17, 20, '#dca468', { bevel: 1 });
      // what was inside all along
      const J = o.j; p.blob([[-11, 10], [11, 10], [10, 20 + J], [0, 25 + J], [-10, 20 + J]], BONE, { bevel: 3, dark: 0.22 }); if (J > 1) p.blob([[-9, 8], [9, 8], [8, 17 + J], [0, 20 + J], [-8, 17 + J]], '#4a1030', { bevel: 1 }); if (J > 4) p.ellipse(0, 17 + J, 5, 2.6, '#e87088', { bevel: 2 }); teeth(p, [-8, 19 + J], [0, 24 + J], [8, 19 + J], 6, -5, '#fff8e4', { blunt: 1, bevel: 1, edge: true });
      p.blob([[-18, -3], [-14, -14], [0, -18], [14, -14], [18, -3], [14, 7], [11, 13], [0, 14.4], [-11, 13], [-14, 7]], BONE, { bevel: 9, tex: n }); dots(p, [[-12, 6.4, 3.6, 2.6], [12, 6.4, 3.6, 2.6]], '#f09a78', CLIP); for (const s of [-1, 1]) { p.blob([[s * 2.6, -1], [s * 6, -6], [s * 13, -5], [s * 14, 1], [s * 9, 4], [s * 4, 3]], '#2a1024', FLAT); p.glow(s * 8.4, -0.8, 2.5 * o.e, '#58f0b8', 8); p.ellipse(s * 8, -0.4, 1.1, 1.6, '#0c2018', FLAT); strokes(p, [[[s * 3, -5.4], [s * 14, -9]]], 2.2, '#c09a78'); } p.poly([[0, 3], [2.8, 8], [-2.8, 8]], '#2a1024', FLAT); teeth(p, [-9, 12.6], [0, 15], [9, 12.6], 7, 4.4, '#fff8e4', { blunt: 1, bevel: 1, edge: true });
      // the tenant
      const w = o.w; p.tube([[-20, -20], [-26, -29], [-34, -31 - w], [-36, -23 - w]], 3.6, 3.4, '#f0a0b4', { bevel: 3, tex: (x, y) => ((x + y) % 4 < 1 ? -0.9 : 0) }); p.ellipse(-36, -22 - w, 4.6, 4.2, '#f0a0b4', { bevel: 3 }); dots(p, [[-38, -22.4 - w, 1.1], [-34.6, -22.4 - w, 1.1]], DARK); p.rect(-41, -28 - w, 10, 2, '#2a2030', { bevel: 0 }); p.rect(-39, -33 - w, 6, 5, '#2a2030', { bevel: 1 });
    });
  }
  def('orchard_windfall', 110, 110, 0.846, (p, o) => p.with({ y: 6 }, () => windfall(p, o)), [
    { y: 3, r: 0.03, s: 0.96, j: 0, l: 0, w: 0, e: 1 }, { y: 4, r: 0.17, s: 0.96, q: 0.97, j: 2, l: 0.14, w: -2, e: 0.75 }, { y: -4, r: -0.22, s: 1.04, j: 9, l: -0.3, w: 3, open: 1, e: 1.35 }]);

  /* they come in late, at the back */
  function wasp(p, o) {
    const Y = '#f6c23c', B = '#3a2436', E = '#fff6e2', W = '#7ce0dc', n = tex(17, 0.25), b = o.b, X = 66;
    for (const s of [-1, 1]) for (const [a, l, w, y] of [[o.w1, 50, 15, 42], [o.w2, 38, 12, 52]]) p.with({ x: X + s * 12, y: y + b, rot: s * a, sx: s }, () => { p.blob([[0, 0], [l * 0.3, -w * 0.8], [l * 0.75, -w], [l, -w * 0.35], [l * 0.9, w * 0.35], [l * 0.45, w * 0.5]], W, { bevel: 4, sheen: 0.9, light: 0.1 }); strokes(p, [[[0, 0], [l * 0.45, -w * 0.4], [l * 0.92, -w * 0.4]], [[l * 0.2, -1], [l * 0.6, w * 0.1], [l * 0.86, w * 0.1]], [[l * 0.45, -w * 0.4], [l * 0.6, w * 0.1]], [[l * 0.65, -w * 0.45], [l * 0.75, -w * 0.9]], [[l * 0.3, -w * 0.25], [l * 0.42, -w * 0.8]]], 1.2, '#2a7c88'); });
    // the back half: gum and enamel by turns
    const T = o.t, at = i => { const u = i / 5; return [X + T[0] * u * u, 62 + b + u * T[1] - u * u * T[2], o.open ? 14 + Math.min(i, 3) * 1.6 - Math.max(0, i - 3) * 2.6 : 15.6 - Math.abs(i - 1.4) * 2.5]; };
    for (const i of o.open ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0]) { const [x, y, r] = at(i); p.ellipse(x, y, r + 1.4, r * 0.74, i & 1 ? '#e0647c' : Y, { bevel: 5, tex: n, sheen: 0.4 }); if (i & 1) teeth(p, [x - r, y + 1], [x, y + r * 0.7], [x + r, y + 1], 5, 6.4, E, { blunt: 1, bevel: 2, edge: true }); else strokes(p, [[[x - r, y + 3.6], [x, y + r * 0.7], [x + r, y + 3.6]]], 2.4, B); }
    const q = at(5.4); p.with({ x: q[0], y: q[1] + 2, rot: o.sr, sx: o.open ? 1.7 : 1, sy: o.open ? 1.45 : 1 }, () => { p.poly([[-4.6, -3], [4.6, -3], [3, 8], [0, 21], [-3, 8]], E, { bevel: 3, sheen: 0.6 }); p.poly([[-1.6, 10], [1.6, 10], [0, 21]], '#b8f060', { bevel: 1, sheen: 1 }); });
    for (const s of [-1, 1]) for (const [u, v, k] of [[21, 76, 0], [28, 66, 2], [15, 86, 1]]) p.tube([[X + s * 9, 58 + b], [X + s * (u + 5), 58 + b + k * 2 - o.lg], [X + s * (u + o.lg * 0.4), v + b - o.lg]], 2.4, 1.4, B, { bevel: 2 });
    p.ellipse(X, 54 + b, 17, 14, B, { bevel: 7, tex: n }); shag(p, X, 50 + b, 17, 10, 14, 0.2, Y, { bevel: 5, tex: mottle(3, 2, 0.5) }, 4);
    p.with({ x: X, y: 34 + b + o.hy, sx: o.s, sy: o.s, rot: o.r }, () => {
      for (const s of [-1, 1]) { p.tube([[s * 6, -15], [s * 12, -27], [s * 22, -30 + o.an], [s * 27, -24 + o.an]], 2.4, 1.6, B, { bevel: 2 }); p.ellipse(s * 27.6, -22.6 + o.an, 3, 3.2, ROSE, { bevel: 2 }); }
      // a molar, with a good deal on its mind
      p.blob([[-20, -10], [-17, -19], [-9, -20], [-4, -15], [0, -17.4], [4, -15], [9, -20], [17, -19], [20, -10], [19, 4], [15, 14], [0, 17], [-15, 14], [-19, 4]], E, { bevel: 9, tex: n, sheen: 0.5 }); p.blob([[-3, -14], [2, -13], [4, -8], [0, -5], [-4, -9]], '#5a3a34', { bevel: 1 }); strokes(p, [[[-14, -17], [-10, -12], [-9, -8]], [[14, -17], [10, -12], [9, -8]]], 1.4, '#d0b898');
      for (const s of [-1, 1]) { p.blob([[s * 5, -5], [s * 13, -10], [s * 21, -6], [s * 21, 4], [s * 14, 8], [s * 6, 4]], '#4a1a48', { bevel: 4, sheen: 0.8, tex: (x, y) => ((x + (y & 1)) % 3 === 0 ? 0.5 : -0.2) }); p.glow(s * 13, -1.4, 2.6 * o.e, '#ff5a78', 9); p.ellipse(s * 12.4, -1.2, 1, 1.9, '#2a0818', FLAT); p.poly([[s * 3, -5], [s * 6, -10], [s * 23, -13], [s * 23, -8.6]], Y, { bevel: 2 }); }
      if (o.open) { p.blob([[-8, 7], [8, 7], [7, 17], [0, 21], [-7, 17]], '#5a1030', { bevel: 1 }); p.ellipse(0, 17, 4, 2.6, '#f08098', { bevel: 1 }); }
      for (const s of [-1, 1]) p.with({ x: s * 7, y: 11, rot: -s * o.m }, () => p.poly([[-4 * s, -4], [5 * s, -3], [3 * s, 7], [-3 * s, 15], [-3.4 * s, 5]], E, { bevel: 3, sheen: 0.7 })); p.blob([[-9, 6], [9, 6], [8, 11], [0, 13], [-8, 11]], '#e0647c', { bevel: 3, sheen: 0.4 });
    });
  }
  def('orchard_wasp', 132, 122, 0.86, wasp, [
    { b: 5, w1: -0.42, w2: 0.24, t: [2, 38, 4], sr: 0, lg: 0, hy: 0, s: 1, r: 0, an: 0, m: 0.1, e: 1 }, { b: 2, w1: -0.1, w2: 0.5, t: [-3, 38, 6], sr: 0.14, lg: 3, hy: 0, s: 1, r: 0.07, an: 2, m: -0.08, e: 0.8 },
    { b: 7, w1: -0.86, w2: -0.2, t: [-8, 20, 3], sr: 0.12, lg: 9, hy: 1, s: 1.12, r: -0.08, an: 0, m: 0.55, open: 1, e: 1.4 }]);

  /* seven rungs, and it has got as far as you */
  function ladder(p, o) {
    const P = '#3aa098', PD = '#22665f', W = '#c0885a', n = (x, y) => tex(9)(x, y >> 3) * 0.7, L = o.L, R = o.R, top = [[L[0], L[1]], [R[0], R[1]]], bot = [[L[2], L[3]], [R[2], R[3]]];
    const on = (s, u) => [top[s][0] + (bot[s][0] - top[s][0]) * u, top[s][1] + (bot[s][1] - top[s][1]) * u];
    // the back legs, one step behind
    p.poly([[o.B[0], o.B[1]], [o.B[0] + 6, o.B[1]], [o.B[2] + 6, o.B[3]], [o.B[2], o.B[3]]], PD, { bevel: 2, tex: n, dark: 0.3 });
    // rungs were bone before they were rungs
    const rung = (u, r) => { const a = on(0, u), b = on(1, u); longbone(p, a[0] + 3, a[1], b[0] - 3, b[1], r || 2.6); };
    { const a = on(0, 0.1), b = on(1, 0.1), c = on(1, 0.36), d = on(0, 0.36); p.poly([a, b, c, d], '#241026', { bevel: 1 }); const e = on(0, 0.44), f = on(1, 0.44), g = on(1, 0.62), h = on(0, 0.62); p.blob([[e[0] + 2, e[1]], [f[0] - 2, f[1]], [g[0] - 2, g[1] + o.j], [h[0] + 2, h[1] + o.j]], '#5a1030', { bevel: 1 }); }
    rung(0.8); rung(0.97 - 0.02, 2.4);
    for (const s of [0, 1]) { const a = top[s], b = bot[s], t = Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2, u = Math.cos(t) * 4.6, v = Math.sin(t) * 4.6; p.poly([[a[0] - u, a[1] - v - 3], [a[0] + u, a[1] + v - 3], [b[0] + u, b[1] + v], [b[0] - u, b[1] - v]], P, { bevel: 3, tex: n }); for (const k of [0.2, 0.5, 0.73, 0.9]) { const q = on(s, k); p.with({ x: q[0], y: q[1], rot: t }, () => p.blob([[-3, -5], [3, -4], [2, 5], [-3.4, 4]], W, opt(CLIP, { tex: n }))); } }
    // a face, by accident at first
    { const a = on(0, 0.23), b = on(1, 0.23), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, w = (b[0] - a[0]) * 0.27, t = Math.atan2(b[1] - a[1], b[0] - a[0]); p.with({ x: cx, y: cy, rot: t }, () => { for (const s of [-1, 1]) { p.ellipse(s * w, 1, 7, 6.4, '#fff4d4', { bevel: 3 }); p.glow(s * w * 0.9, 1.6, 2.7 * o.e, '#ff7a3a', 8); p.ellipse(s * w * 0.86, 1.8, 1.3, 1.9, '#2a0c10', FLAT); p.poly([[s * (w - 8), -3 + o.br], [s * (w - 6), -7 + o.br], [s * (w + 9), -11], [s * (w + 9), -6]], W, { bevel: 2, tex: n }); } }); }
    rung(0.1); rung(0.4, 3); rung(0.63 + o.j * 0.006, 3);
    { const a = on(0, 0.4), b = on(1, 0.4), c = on(0, 0.63), d = on(1, 0.63), j = o.j; teeth(p, [a[0] + 5, a[1] + 2], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2], [b[0] - 5, b[1] + 2], 7, 9 + j * 0.3, '#fff6e0', { bevel: 1, edge: true, vary: 0.4 }); teeth(p, [c[0] + 5, c[1] + j * 0.7 - 1], [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2 + j * 0.7 - 1], [d[0] - 5, d[1] + j * 0.7 - 1], 6, -8 - j * 0.3, '#fff6e0', { bevel: 1, edge: true, vary: 0.4 }); }
    // boots. Somebody was still using them
    for (const [q, s, u] of [[bot[0], -1, o.fL], [bot[1], 1, o.fR]]) p.with({ x: q[0], y: q[1] + 2, sx: s, rot: u * s }, () => { p.poly([[-6, -13], [6, -13], [6, -3], [15, 0], [17, 6], [-6, 6]], '#7a4030', { bevel: 4, tex: mottle(5, 2, 0.4) }); p.rect(-7, 5, 25, 3, '#2c1a24', { bevel: 1 }); p.rect(-7, -15, 14, 4, '#a85c40', { bevel: 2 }); strokes(p, [[[-1, -9], [5, -8]], [[0, -5], [7, -4]]], 1.2, '#f0d8a8'); });
    // hands
    for (const [s, q, r, l] of [[-1, o.hL, o.rL, o.op], [1, o.hR, o.rR, o.op]]) { const a = top[s < 0 ? 0 : 1]; joint(p, [a[0], a[1]], [(a[0] + q[0]) / 2 + s * 7, (a[1] + q[1]) / 2 - (l && s > 0 ? 20 : 1)], q, 4.6, 3.6, 3, P, { bevel: 3, tex: n }); hand(p, q[0], q[1], r, l ? (s > 0 ? 2.1 : 1.7) : 1.35, BONE, { spread: l ? 0.95 : 0.3, claws: l ? '#fff4dc' : null, clawLen: 4, thumb: l ? 1 : -s, width: 2.4 }); }
    // the day's picking
    p.with({ x: on(1, 0.68)[0] + 7, y: on(1, 0.68)[1], rot: o.bg }, () => { stroke(p, '#8a5a34', 2, g => { g.moveTo(-6, -8); g.quadraticCurveTo(2, -17, 9, -7); }, { bevel: 1 }); skull(p, 2, -8, 0.62, { color: '#f4b880', eyes: '#58f0b8', glow: 0.7 }); p.poly([[-9, -4], [13, -4], [11, 15], [-6, 15]], '#d8a454', { bevel: 4, tex: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.35 : -0.35) }); leaf(p, 8, -8, -0.4, 0.6); });
  }
  def('orchard_ladder', 148, 158, 1.2, (p, o) => p.with({ x: 22, y: 14 }, () => ladder(p, o)), [
    { L: [36, 24, 22, 133], R: [66, 24, 82, 133], B: [60, 28, 92, 126], j: 0, br: 0, fL: 0, fR: 0, hL: [42, 17], hR: [60, 17], rL: 0.4, rR: PI - 0.4, bg: 0, e: 1 }, { L: [38, 22, 18, 126], R: [68, 26, 78, 134], B: [62, 30, 94, 124], j: 1.4, br: 1, fL: 0.3, fR: 0, hL: [43, 15], hR: [62, 19], rL: 0.5, rR: PI - 0.3, bg: 0.12, e: 0.75 },
    { L: [32, 34, 12, 134], R: [70, 32, 92, 130], B: [50, 38, 50, 124], j: 9, br: 4, fL: 0, fR: -0.3, hL: [3, 17], hR: [107, 46], rL: -1.8, rR: PI - 1.35, op: 1, bg: -0.4, e: 1.4 }]);

  /* they had the hat to begin with, and worked down */
  const CROW = '#3a3a5c', CROWL = '#7a80b8', COAT = '#3a78b8', STRAW = '#f0cc68';
  const crow = (p, x, y, s, f, o) => p.with({ x, y, sx: s * f, sy: s }, () => { o = o || {}; p.poly([[-7, 3], [-19, 9], [-17, 12], [-5, 8]], CROW, { bevel: 2 }); p.blob([[-9, 2], [-4, -7], [5, -8], [9, -1], [5, 7], [-4, 8]], CROW, { bevel: 5, sheen: 0.5 }); p.poly([[-9, -1], [2, -4], [3, 4], [-13, 8]], CROWL, { bevel: 2 }); p.ellipse(8, -10, 6, 5.6, CROW, { bevel: 4, sheen: 0.5 }); if (o.caw) { p.poly([[12, -13], [23, -15], [13, -9.6]], STRAW, { bevel: 1 }); p.poly([[12, -8], [21, -4], [11, -6]], STRAW, { bevel: 1 }); } else p.poly([[12, -13], [23, -8], [12, -7]], STRAW, { bevel: 2 }); p.ellipse(9, -11, 1.9, 1.9, '#fff4c8', FLAT); p.ellipse(9.6, -11, 0.9, 1, DARK, FLAT); for (const u of [-1, 3]) p.limb(u, 7, u, 12, 0.8, 0.8, STRAW, { bevel: 0 }); });
  const feathers = (p, x, y, r, s, n, l) => p.with({ x, y, rot: r }, () => { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * s, L = l * (1 - Math.abs(i - (n - 1) / 2) * 0.07); p.with({ rot: a }, () => { p.blob([[0, -2.4], [L * 0.6, -4.4], [L, 0], [L * 0.6, 4], [0, 2.4]], i & 1 ? CROW : '#50527c', { bevel: 2, sheen: 0.4 }); strokes(p, [[[2, 0], [L * 0.9, 0]]], 1, CROWL); }); } });
  function scarefolk(p, o) {
    const n = tex(31, 0.3), b = o.b, X = 74, wd = (x, y) => tex(9)(x >> 1, y >> 3) * 0.7;
    p.poly([[X - 4, 60], [X + 4, 60], [X + 5, 142], [X - 5, 142]], '#8a5c3c', { bevel: 3, tex: wd }); p.ellipse(X, 142, 17, 5, '#4c3442', { bevel: 3, tex: mottle(5, 2, 0.6) }); leaf(p, X + 8, 140, -0.5, 0.6);
    // what they had by way of legs
    for (const s of [-1, 1]) { const k = s < 0 ? o.lL : o.lR; joint(p, [X + s * 9, 92 + b], [X + s * 14 + k * 0.4, 110], [X + s * 13 + k, 124], 8.4, 7, 6, '#7c5a48', { bevel: 5, tex: n }); rects(p, [[X + s * 13 - 4, 104, 7, 7]], '#c85a48', { bevel: 1, clip: true }); for (const u of [-3, 0, 3]) p.limb(X + s * 13 + k + u, 126, X + s * 13 + k + u * (o.open ? 3 : 1.7), o.open ? 137 : 133, o.open ? 2 : 1.2, 0.8, STRAW, { bevel: 1 }); }
    // sleeves on a broom handle
    p.with({ x: X, y: 58 + b, rot: 0 }, () => {
      for (const s of [-1, 1]) { const a = s < 0 ? o.aL : o.aR; p.with({ rot: s * a, sx: s }, () => { p.limb(4, 0, 58, 0, 2.6, 2.4, '#8a5c3c', { bevel: 2, tex: wd }); feathers(p, 47, 1, o.fa, o.fs, 7, o.fl); for (const u of [-5, -1, 4, 8]) p.limb(44, u * 0.6, 51, u, 1.1, 0.7, STRAW, { bevel: 1 }); p.poly([[2, -11], [30, -10], [48, -8], [49, 9], ...hem(46, 12, 8, 19, 4, 5, 5)], COAT, { bevel: 7, tex: n }); strokes(p, [[[14, -6], [18, 10]], [[28, -6], [30, 9]], [[39, -5], [40, 8]]], 1.8, '#1f4c80'); p.rect(43, -9, 6, 19, '#e0b050', { bevel: 2 }); }); }
    });
    // the coat, open to show the workmanship
    p.blob([[X - 21, 50 + b], [X - 12, 45 + b], [X + 12, 45 + b], [X + 21, 50 + b], [X + 25, 92 + b], [X, 98 + b], [X - 25, 92 + b]], COAT, { bevel: 9, tex: n }); p.poly([[X - 9, 48 + b], [X + 9, 48 + b], [X + 14, 95 + b], [X - 14, 95 + b]], STRAW, { bevel: 4, tex: (x, y) => ((x * 3 + (y >> 2)) % 5 < 2 ? -0.7 : 0.3) }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.tube([[X + s * 1.6, 59 + i * 6.4 + b], [X + s * 9, 58 + i * 6.4 + b], [X + s * 11, 63 + i * 6.4 + b], [X + s * 5, 65 + i * 6.4 + b]], 1.7, 1.2, BONE, { bevel: 1 }); p.limb(X, 55 + b, X, 86 + b, 2, 2, BONE, { bevel: 2 });
    p.ellipse(X + 5, 71 + b, 5, 5, '#e8d8a0', { bevel: 3, sheen: 1 }); ring(p, X + 5, 71 + b, 5, 5, 1.6, GOLD, { bevel: 1, sheen: 1 }); strokes(p, [[[X + 5, 71 + b], [X + 5, 68 + b]], [[X + 5, 71 + b], [X + 7.4, 72 + b]]], 1, DARK);
    for (const s of [-1, 1]) { p.poly([[X + s * 8, 47 + b], [X + s * 22, 51 + b], [X + s * 18, 72 + b], [X + s * 13, 70 + b]], '#5c9cd8', { bevel: 3, tex: n }); } polys(p, [...hem(X - 25, 91 + b, X + 25, 91 + b, 7, 9, 3).map((q, i, l) => i < l.length - 1 ? [[q[0], 88 + b], q, l[i + 1], [l[i + 1][0], 88 + b]] : [q, q, q])], COAT, { bevel: 1 }); p.rect(X - 21, 80 + b, 9, 9, '#c85a48', { bevel: 1, clip: true }); strokes(p, [[[X - 22, 83 + b], [X - 19, 83 + b]], [[X - 14, 86 + b], [X - 11, 86 + b]]], 1, '#f4e0b0');
    p.part('#d8485a', g => { g.moveTo(X - 14, 44 + b); g.quadraticCurveTo(X, 56 + b, X + 14, 44 + b); g.lineTo(X + 10, 53 + b); g.lineTo(X, 60 + b); g.lineTo(X - 10, 53 + b); g.closePath(); }, { bevel: 3, tex: (x, y) => ((x + y) % 5 < 1 ? 1 : 0) });
    if (o.crows) for (const [x, y, s, f, c] of o.crows) crow(p, x, y, s, f, { caw: c });
    // and a head of their own, so that somebody would be in charge
    p.with({ x: X + o.hx, y: 30 + b + o.hy, rot: o.r, sx: o.s, sy: o.s }, () => {
      shag(p, 0, 2, 20, 18, 17, 0.2, CROW, { bevel: 8, tex: n, sheen: 0.4 }, 7); strokes(p, [[[-15, 8], [-11, 14]], [[-8, 12], [-5, 18]], [[8, 12], [5, 18]], [[15, 8], [11, 14]]], 1.8, CROWL);
      for (const s of [-1, 1]) { p.ellipse(s * 11, 0, 7.6, 7.2, '#1c1630', FLAT); p.ellipse(s * 11, 0, 6.4, 6.2, '#fff6d8', { bevel: 2 }); p.glow(s * 10.4, 0.6, 3 * o.e, '#ff7a3a', 5); p.ellipse(s * 10, 0.8, 1.5, 2.2, '#200c18', FLAT); p.poly([[s * 2, -4 + o.br], [s * 5, -9 + o.br], [s * 19, -8], [s * 18, -3]], CROW, { bevel: 2, light: 0.1 }); }
      if (o.open) { p.blob([[-7, 5], [7, 5], [6, 17], [0, 27], [-6, 17]], '#e0a03c', { bevel: 3, dark: 0.12 }); p.blob([[-5, 4], [5, 4], [4, 15], [0, 22], [-4, 15]], '#5a1030', FLAT); p.blob([[-2.4, 9], [2.4, 9], [1.6, 17], [-1.6, 17]], '#e87088', { bevel: 1 }); p.with({ y: -5 }, () => p.blob([[-9, 2], [0, -4], [9, 2], [6, 9], [0, 17], [-6, 9]], '#e0a03c', { bevel: 5, sheen: 0.6 })); } else p.blob([[-9, 3], [0, -3], [9, 3], [6, 13], [0, 28], [-6, 13]], '#e0a03c', { bevel: 5, sheen: 0.7 }); strokes(p, o.open ? [] : [[[-7, 7], [0, 11], [7, 7]]], 1.3, '#9a7030'); dots(p, [[-3, 1 - (o.open ? 4 : 0), 1], [3, 1 - (o.open ? 4 : 0), 1]], '#7a5424');
      // the hat was right first time
      p.blob([[-31, -9], [-14, -15], [14, -15], [31, -9], [22, -4], [0, -7], [-22, -4]], STRAW, { bevel: 4, tex: (x, y) => ((x + (y >> 1) * 2) % 4 < 1 ? -0.8 : 0.1) }); p.blob([[-15, -12], [-14, -26], [-5, -31], [8, -30], [15, -24], [15, -12], [0, -9]], STRAW, { bevel: 6, tex: (x, y) => ((x + (y >> 1) * 2) % 4 < 1 ? -0.8 : 0.1) }); stroke(p, '#d8485a', 4, g => { g.moveTo(-15, -14); g.quadraticCurveTo(0, -9, 15, -14); }, { bevel: 1, clip: true }); p.blob([[3, -30], [9, -31], [11, -25], [6, -23]], '#5a3a34', FLAT); for (const [x, y, u, v] of [[5, -29, 2, -36], [8, -29, 11, -36], [28, -9, 35, -11], [-29, -8, -35, -6]]) p.limb(x, y, x + (u - x), v, 1, 0.7, STRAW, { bevel: 1 }); leaf(p, -10, -16, -2.1, 0.7, '#e07088');
    });
  }
  def('orchard_scarefolk', 182, 160, 1.2, (p, o) => p.with({ x: 17, y: 12 }, () => scarefolk(p, o)), [
    { b: 0, aL: 0.05, aR: 0.02, fa: 1, fs: 0.2, fl: 24, lL: 0, lR: 0, hx: 0, hy: 0, r: 0.03, s: 1, br: 0, e: 1, crows: [[27, 38, 1, -1], [124, 41, 0.9, 1]] }, { b: 1.4, aL: 0.12, aR: 0.08, fa: 1.1, fs: 0.16, fl: 24, lL: 3, lR: 3, hx: 1, hy: 1, r: 0.12, s: 1, br: 1, e: 0.7, crows: [[26, 41, 1, -1], [123, 44, 0.9, 1, 1]] },
    { b: 5, aL: -0.36, aR: -0.36, fa: 0.1, fs: 0.36, fl: 36, lL: -10, lR: 10, hx: 0, hy: 5, r: -0.05, s: 1.26, br: 3, open: 1, e: 1.4 }]);

  /* nine generations, no gaps */
  function familytree(p, o) {
    const T = '#ead8ba', TD = '#b89c84', n = tex(41, 0.35), b = o.b, X = 98, bark = (x, y) => (Math.sin(x * 0.9 + Math.sin(y * 0.16) * 2.4) > 0.72 ? -0.9 : 0) + n(x, y), CR = '#a82450';
    // roots. They have been out before
    for (const [q, r] of [[[[86, 140], [62, 152], [46 - o.f, 160], [22 - o.f, 170]], 10], [[[110, 140], [134, 152], [150 + o.f, 161], [174 + o.f, 170]], 10], [[[92, 148], [82, 164], [66, 172]], 8], [[[104, 148], [118, 164], [130, 172]], 8]]) p.tube(q, r, 3, T, { bevel: 6, tex: bark, dark: 0.1 });
    // the back of the crown
    for (const [x, y, rx, ry] of [[44, 46, 36, 28], [98, 30, 44, 26], [152, 46, 36, 28], [24, 66, 20, 17], [172, 66, 20, 17]]) shag(p, x + (x - 98) * o.sp, y + b, rx, ry, 16, 0.16, CR, { bevel: 12, tex: mottle(9, 3, 0.7) }, x);
    // the older branches
    for (const [q, r, e] of [[[[90, 96], [74, 74 + b], [50, 60 + b], [28 - o.sp * 40, 50 + b]], 9, 3], [[[106, 96], [122, 74 + b], [146, 60 + b], [168 + o.sp * 40, 50 + b]], 9, 3], [[[94, 90], [86, 60 + b], [74, 36 + b], [70, 18 + b]], 7, 2.6], [[[102, 90], [110, 60 + b], [122, 36 + b], [128, 18 + b]], 7, 2.6]]) p.tube(q, r, e, T, { bevel: 5, tex: bark });
    for (const [x0, y0, x1, y1] of [[32, 52, 27, 66], [164, 52, 169, 66], [56, 63, 55, 76], [140, 63, 141, 76]]) longbone(p, x0, y0 + b, x1, y1 + b, 2.4, T);
    const B = [[16, 56, 11, 1], [36, 34, 14, 4], [62, 18, 13, 2], [84, 34, 10, 5], [98, 14, 13, 3], [116, 36, 10, 1], [134, 18, 13, 4], [160, 34, 14, 2], [180, 56, 11, 5], [54, 46, 9, 6], [142, 46, 9, 7]]; for (const [x, y, r, k] of B) bloom(p, x + (x - 98) * o.sp, y + b, r, k);
    // great-grandfather
    p.blob([[78, 84], [84, 72], [98, 68], [112, 72], [118, 84], [124, 108], [120, 128], [128, 150], [112, 160], [98, 157], [84, 160], [68, 150], [76, 128], [72, 108]], T, { bevel: 17, tex: bark }); for (const s of [-1, 1]) p.blob([[X + s * 23, 112], [X + s * 31, 116], [X + s * 29, 126], [X + s * 21, 126]], T, { bevel: 4, tex: bark });
    const J = o.j; p.with({ x: X, y: 104 + o.hy, rot: o.r }, () => {
      for (const s of [-1, 1]) { p.ellipse(s * 12, 0, 9, 8, '#4a2434', { bevel: 1 }); p.ellipse(s * 12, 0.6, 6.6, 6, '#fff2d0', { bevel: 3 }); p.glow(s * 11.6, 1, 3.4 * o.e, '#3ce0c0', 12); p.ellipse(s * 11, 1.2, 1.7, 2.6, '#062420', FLAT); p.blob([[s * 2, -4 + o.br], [s * 6, -12 + o.br], [s * 18, -15], [s * 25, -9], [s * 20, -6], [s * 8, -5 + o.br * 0.6]], '#fff2dc', { bevel: 3, tex: tex(3, 0.7) }); strokes(p, [[[s * 5, 10], [s * 12, 12], [s * 19, 9]], [[s * 7, 14], [s * 13, 16]]], 1.4, TD); }
      ring(p, 12, 0.6, 9.4, 8.8, 2, GOLD, { bevel: 1, sheen: 1 }); p.tube([[21, 3], [26, 12], [24, 24], [18, 34]], 0.9, 0.9, GOLD, { bevel: 1 });
      // branch of the family with the nose
      p.blob([[-5, -2], [5, -2], [9, 13], [4, 19], [-4, 19], [-9, 13]], T, { bevel: 5, tex: n, light: 0.12 });
      p.blob([[-17, 22], [17, 22], [16, 34 + J], [0, 42 + J], [-16, 34 + J]], '#4a0f28', { bevel: 1 }); if (J > 4) { p.ellipse(0, 35 + J, 10, 5, '#e87088', { bevel: 3 }); teeth(p, [-14, 25], [0, 28], [14, 25], 7, 7, '#fff6e0', { blunt: 1, bevel: 1, edge: true }); } teeth(p, [-14, 35 + J], [0, 43 + J], [14, 35 + J], 7, -7, '#fff6e0', { blunt: 1, bevel: 1, edge: true });
      for (const s of [-1, 1]) p.blob([[0, 18], [s * 8, 17], [s * 18, 21], [s * 28, 17 - o.mo], [s * 31, 11 - o.mo], [s * 33, 19 - o.mo], [s * 25, 28], [s * 12, 29], [0, 25]], '#fff2dc', { bevel: 4, tex: tex(3, 0.7) });
    });
    // the rest of them, in order of who fell out with whom
    const PIC = [[27, 72, 0, '#58b8c8'], [169, 72, 1, '#e0a040'], [55, 82, 2, '#7a68c0'], [141, 82, 3, '#6ab060']];
    for (const [x, y, k, c] of PIC) p.with({ x: x + (x - X) * o.sp, y: y + b, rot: (k & 1 ? 1 : -1) * o.sw }, () => { const z = k < 2 ? 1.12 : 0.92; p.line([[0, -8], [0, 4]], 1.4, '#6a3040'); p.with({ y: 19, sx: z, sy: z }, () => { p.ellipse(0, 0, 14.4, 17, GOLD, { bevel: 4, sheen: 1 }); ring(p, 0, 0, 11.6, 14, 1.2, '#8a5a28', CLIP); p.ellipse(0, 0, 11, 13.4, c, { bevel: 1, dark: 0.35 }); p.blob([[-9, 12], [-6, 7], [6, 7], [9, 12], [0, 14]], ['#3a3048', '#c84a60', '#f0e0d0', '#5a4030'][k], opt(CLIP, {})); skull(p, 0, -1, 0.62, { jaw: o.open ? 5 : 0, eyes: o.open ? '#ff8a5a' : null, glow: 0.7 });
      if (k === 0) { p.rect(-9, -10, 18, 2.4, '#241a2c', { bevel: 0 }); p.rect(-6, -17, 12, 8, '#241a2c', { bevel: 1 }); } if (k === 1) { p.part('#f8ecf0', g => { g.moveTo(-10, 2); g.quadraticCurveTo(-12, -13, 0, -13); g.quadraticCurveTo(12, -13, 10, 2); g.quadraticCurveTo(6, -7, 0, -7); g.quadraticCurveTo(-6, -7, -10, 2); }, { bevel: 2 }); p.ellipse(0, 9, 3, 2, '#e07090', { bevel: 1 }); } if (k === 2) { dots(p, [[-5, -9, 3.4], [0, -11, 4], [5, -9, 3.4], [-8, -5, 2.6], [8, -5, 2.6]], '#c8783c', { bevel: 2, edge: true }); } if (k === 3) { strokes(p, [[[-7, 5], [-3, 3.6], [0, 5], [3, 3.6], [7, 5]]], 2.4, '#5a3424', { clip: false }); } p.ellipse(0, -17, 3, 2.6, GOLD, { bevel: 2, sheen: 1 }); p.rect(-6, 14, 12, 4.4, '#fff0cc', { bevel: 1 }); p.rect(-4, 15.6, 8, 1, '#7a4040', FLAT); }); });
    // arms
    for (const [s, e, q, r] of [[-1, o.eL, o.pL, o.rL], [1, o.eR, o.pR, o.rR]]) { joint(p, [X + s * 22, 122], e, q, 8, 6.4, 4.6, T, { bevel: 5, tex: bark }); p.ellipse(e[0], e[1], 7, 6.4, T, { bevel: 4, tex: n }); hand(p, q[0], q[1], r, 2, T, { spread: o.open ? 1 : 0.5, claws: DEEP, clawLen: 4, thumb: -s, width: 2.4, len: 1.25 }); bloom(p, e[0] + s * 3, e[1] - 4, 6, 3); }
    // a hat, for occasions
    p.with({ x: 98 + o.hx, y: 14 + b, rot: 0.1 + o.r }, () => { p.ellipse(0, 0, 20, 5, '#30283e', { bevel: 3 }); p.poly([[-12, -1], [-14, -22], [14, -22], [12, -1]], '#30283e', { bevel: 5, sheen: 0.7 }); p.ellipse(0, -22, 14, 3.4, '#4a4060', { bevel: 2 }); p.poly([[-12.6, -9], [12.6, -9], [12.2, -2], [-12.2, -2]], '#c83c5c', { bevel: 1 }); leaf(p, 8, -6, -1.2, 0.8); });
    if (o.open) petals(p, [[14, 104, 0.4], [6, 132, -0.4, PALE], [186, 108, 0.7], [192, 138, 0.1, PALE], [50, 142, 0.9], [148, 144, -0.6, DEEP]]); else petals(p, [[36, 176, 0.2], [160, 177, -0.2, PALE], [98, 172, 0.1, DEEP], [188, 175, 0.5]]);
  }
  def('orchard_familytree', 232, 202, 1.402, (p, o) => p.with({ x: 18, y: 19 }, () => familytree(p, o)), [
    { b: 0, f: 0, sp: 0, sw: 0.02, hy: 0, r: 0, j: 0, br: 0, mo: 0, e: 1, eL: [48, 134], pL: [36, 144], rL: 2.2, eR: [148, 134], pR: [160, 144], rR: 0.94, hx: 0 }, { b: 2, f: 3, sp: -0.015, sw: 0.12, hy: 1, r: 0.03, j: 1.6, br: 2, mo: 1.4, e: 0.7, eL: [47, 136], pL: [38, 148], rL: 2, eR: [150, 133], pR: [160, 141], rR: 0.8, hx: 1 },
    { b: -1, f: 6, sp: 0.02, sw: 0.4, hy: -3, r: -0.04, j: 11, br: 4, mo: 5, open: 1, e: 1.35, eL: [44, 128], pL: [20, 126], rL: -2.3, eR: [152, 126], pR: [176, 120], rR: -0.85, hx: -1 }]);

  /* =====================================================================================
     27. The Drain
     ===================================================================================== */
  const CU = '#e08850', VERD = '#58b89c', CYAN = '#54e8ff', IRON = '#74848e', splash = (p, list, c) => { for (const [x, y, r, a] of list) p.with({ x, y, rot: a || 0 }, () => p.blob([[0, -r * 1.8], [r, 0], [0, r], [-r, 0]], c || '#8ceaf8', { bevel: 2, sheen: 1 })); };
  const drip = (p, x, y, l, c) => { p.limb(x, y, x, y + l, 1, 1.5, c || '#8ceaf8', { bevel: 1, sheen: 1 }); };

  /* a woollen one and a rubber one. It is serious */
  function gloves(p, o) {
    const RED = '#e0485c', KN = (x, y) => ((x >> 1) + (y >> 1)) % 2 ? 0.5 : -0.4, YE = '#f4c838', b = o.b;
    // string, still through somebody's sleeves
    p.tube([[38, 22 + b], [50, 10 + b + o.st], [68, 8 + b], [84, 20 + b]], 1.8, 1.8, '#f0dcc0', { bevel: 1, tex: x => ((x >> 1) & 1 ? 0.7 : -0.7) });
    const one = (G, s) => p.with({ x: G.x, y: G.y + b, rot: G.r, sx: G.s * s, sy: G.s }, () => {
      const wool = s > 0, C = wool ? RED : YE, t = wool ? KN : tex(23, 0.2), sh = wool ? 0 : 0.9;
      // fingers for feet
      G.f.forEach((q, i) => { const x = -17 + i * 11.4; joint(p, [x, 20], [x + q[0] * 0.5 - 2, 32 + q[1] * 0.4], [x + q[0], 44 + q[1]], 7, 6.6, 6, C, { bevel: 5, tex: t, sheen: sh, dark: i === 0 ? 0.12 : 0 }); if (wool && i === 2) { dots(p, [[x + q[0], 47 + q[1], 4, 3.4]], BONE, { bevel: 2, edge: true }); strokes(p, [[[x + q[0] - 3, 44 + q[1]], [x + q[0] + 3, 44.6 + q[1]]]], 1.4, '#8a2038'); } });
      joint(p, [-18, 8], [G.t[0], G.t[1]], [G.t[2], G.t[3]], 8, 6.6, 6, C, { bevel: 5, tex: t, sheen: sh });
      p.blob([[-23, 4], [-19, -14], [0, -18], [19, -14], [23, 6], [20, 24], [0, 28], [-20, 24]], C, { bevel: 11, tex: t, sheen: sh });
      if (wool) { polys(p, [[[-9, 13], [-5, 9], [-1, 13], [-5, 17]], [[1, 13], [5, 9], [9, 13], [5, 17]], [[-4, 20], [0, 16], [4, 20], [0, 24]]], '#ffeed8', { clip: true }); } else { for (const y of [8, 14, 20]) strokes(p, [[[-15, y], [0, y + 2.4], [15, y]]], 1.6, '#c08a20'); p.ellipse(-12, -3, 2.4, 5, '#fff4b0', CLIP); }
      // the cuff, and what has moved in
      p.poly([[-20, -14], [20, -14], [23, -34], [-23, -34]], wool ? '#ffeed8' : YE, { bevel: 5, tex: wool ? x => (x % 4 < 2 ? 0.4 : -0.7) : tex(23, 0.2), sheen: sh }); if (!wool) p.rect(-22, -31, 44, 3, '#f8dc78', { bevel: 1, clip: true }); p.ellipse(0, -34, 23, 9, wool ? '#ffeed8' : YE, { bevel: 3, tex: wool ? x => (x % 4 < 2 ? 0.4 : -0.7) : null, sheen: sh }); p.ellipse(0, -34, 18.6, 6.4, '#180c20', FLAT);
      for (const u of [-1, 1]) { p.ellipse(u * 8, -36 - G.up, 6.4, 6, '#fff8ea', { bevel: 3 }); p.glow(u * 7.6, -35.4 - G.up, 2.5 * o.e, wool ? CYAN : '#ff6a8a', 6); p.ellipse(u * 7.4, -35.2 - G.up, 1.2, 1.7, '#14081c', FLAT); }
      p.part(wool ? '#ffeed8' : YE, g => { g.moveTo(-23, -34); g.quadraticCurveTo(0, -21, 23, -34); g.lineTo(22, -27); g.quadraticCurveTo(0, -17, -22, -27); g.closePath(); }, { bevel: 2, tex: wool ? x => (x % 4 < 2 ? 0.4 : -0.7) : null, sheen: sh });
      if (o.open) { p.blob([[-13, -2], [0, -7], [13, -2], [11, 12], [0, 17], [-11, 12]], '#4a0f28', { bevel: 1 }); p.ellipse(0, 11, 6, 3.4, '#e87088', { bevel: 2 }); teeth(p, [-12, -2], [0, -8], [12, -2], 6, 6, '#fff6e0', { bevel: 1, edge: true }); teeth(p, [-10, 12], [0, 19], [10, 12], 5, -5, '#fff6e0', { bevel: 1, edge: true }); }
    });
    one(o.B, -1); one(o.A, 1);
    // spoken for
    p.with({ x: o.ring[0], y: o.ring[1] + b }, () => ring(p, 0, 0, 5.4, 3.2, 2.6, GOLD, { bevel: 1, sheen: 1 }));
    if (o.open) splash(p, [[8, 40, 3, -0.8], [118, 36, 3, 0.8], [62, 92, 3.4, 0.1], [18, 90, 2.4, -0.4], [108, 92, 2.6, 0.4]]);
  }
  def('drain_gloves', 146, 112, 0.86, (p, o) => p.with({ x: 10, y: 8 }, () => gloves(p, o)), [
    { b: 0, st: 0, e: 1, ring: [31, 93], A: { x: 38, y: 51, r: -0.06, s: 0.95, up: 0, f: [[-5, 0], [-2, 3], [2, 3], [6, 0]], t: [-29, 14, -33, 24] }, B: { x: 87, y: 52, r: 0.07, s: 0.95, up: 1, f: [[-5, 0], [-2, 3], [2, 3], [6, 0]], t: [-28, 6, -36, -2] } },
    { b: 0, st: -4, e: 0.75, ring: [34, 91], A: { x: 40, y: 53, r: 0.08, s: 0.95, up: -1.4, f: [[-7, -4], [0, 1], [2, -4], [8, 0]], t: [-29, 12, -33, 22] }, B: { x: 86, y: 50, r: -0.05, s: 0.95, up: 2, f: [[-3, 4], [-4, 0], [4, 5], [4, 0]], t: [-29, 2, -34, -9] } },
    { b: 0, st: -5, open: 1, e: 1.35, ring: [24, 88], A: { x: 37, y: 47, r: -0.24, s: 1.02, up: 3, f: [[-13, -6], [-5, 4], [4, 4], [12, -4]], t: [-32, 4, -30, -10] }, B: { x: 89, y: 46, r: 0.26, s: 1.02, up: 3, f: [[-13, -6], [-5, 4], [4, 4], [12, -4]], t: [-32, 2, -31, -12] } }]);

  /* it opens indoors. It opens everywhere */
  function umbrella(p, o) {
    const C = '#8c4ac0', CL = '#b878e0', S = '#d0dce4', n = tex(51, 0.3), b = o.b, X = 76;
    // the stick, and the end of it that people hold
    p.limb(X, 40 + b, X + o.tail * 0.3, 92 + b, 2.4, 2.4, S, { bevel: 2, sheen: 1 }); p.with({ x: X + o.tail * 0.3, y: 92 + b, rot: -o.tail * 0.03 }, () => { p.part('#c8743c', g => { g.lineWidth = 7; g.moveTo(0, -4); g.lineTo(0, 12); g.arc(-9, 12, 9, 0, PI); g.stroke(); return 'stroked'; }, { bevel: 3, sheen: 0.7, tex: tex(9, 0.4) }); p.rect(-4.4, -6, 8.8, 4, GOLD, { bevel: 1, sheen: 1 }); if (o.open) { const e = [-18, 12]; polys(p, [[[e[0] - 4, 10], [e[0] + 4, 10], [e[0] - 1, -1]]], '#fff4dc', { bevel: 1, edge: true }); } });
    // wings: four ribs and the cloth between them, either side
    for (const s of [-1, 1]) p.with({ x: X, y: 44 + b, sx: s }, () => {
      const R = o.ribs, pt = (a, l) => [Math.cos(a) * l, Math.sin(a) * l], tips = R.map(([a, l]) => pt(a, l)), root = [[4, -16], [6, 18]];
      p.part(C, g => { g.moveTo(...root[0]); g.quadraticCurveTo(tips[0][0] * 0.45, tips[0][1] * 0.6 - 12, ...tips[0]); for (let i = 1; i < tips.length; i++) { const u = tips[i - 1], v = tips[i], m = [(u[0] + v[0]) / 2 * 0.8, (u[1] + v[1]) / 2 * 0.8]; g.quadraticCurveTo(m[0], m[1], v[0], v[1]); } g.lineTo(...root[1]); g.closePath(); }, { bevel: 7, tex: (x, y) => n(x, y) + ((x + y) % 11 < 1 ? 0.5 : 0) });
      for (let i = 0; i < tips.length; i++) { const v = tips[i]; strokes(p, [[[4, -8 + i * 6], [v[0] * 0.5, v[1] * 0.5 - (i ? 3 : 8)], v]], 2, S, { bevel: 1, sheen: 1, clip: false }); p.ellipse(v[0], v[1], 2.6, 2.6, GOLD, { bevel: 2, sheen: 1 }); } strokes(p, [[[8, -10], [tips[0][0] * 0.5, tips[0][1] * 0.6 - 5], [tips[0][0] * 0.9, tips[0][1] * 0.94]]], 2, CL);
      const h = pt((R[1][0] + R[2][0]) / 2, R[1][1] * 0.52); p.blob([[h[0] - 5, h[1] - 3], [h[0] + 2, h[1] - 5], [h[0] + 6, h[1] + 1], [h[0], h[1] + 5]], '#2a1238', { bevel: 1 }); strokes(p, [[[h[0] - 7, h[1] - 5], [h[0] - 3, h[1] - 1]], [[h[0] + 3, h[1] + 6], [h[0] + 1, h[1] + 2]], [[h[0] + 8, h[1] - 4], [h[0] + 4, h[1]]]], 1.4, '#f0d8a0', { clip: false });
    });
    p.ellipse(X, 52 + b, 14, 18, C, { bevel: 8, tex: n }); shag(p, X, 50 + b, 12, 12, 14, 0.24, CL, { bevel: 5, tex: n }, 5);
    p.with({ x: X + o.hx, y: 34 + b + o.hy, sx: o.s, sy: o.s, rot: o.r }, () => {
      p.poly([[-3, -19], [3, -19], [1, -34], [-1, -34]], S, { bevel: 1, sheen: 1 }); p.ellipse(0, -20, 6, 3, GOLD, { bevel: 2, sheen: 1 }); for (const s of [-1, 1]) { p.poly([[s * 4, -12], [s * 17, -32 + o.ear], [s * 21, -7]], C, { bevel: 4, tex: n }); p.poly([[s * 9, -12], [s * 16, -26 + o.ear], [s * 18, -9]], '#f0a0c0', { bevel: 2 }); }
      p.blob([[-20, 1], [-17, -13], [0, -19], [17, -13], [20, 1], [13, 14], [0, 18], [-13, 14]], C, { bevel: 9, tex: n, light: 0.12 }); strokes(p, [[[0, -18], [0, -8]], [[-6, -17], [-11, -8]], [[6, -17], [11, -8]]], 1.4, S);
      for (const s of [-1, 1]) { p.ellipse(s * 9, -2, 7.4, 6.8, '#2a1238', FLAT); p.ellipse(s * 9, -2, 6, 5.6, '#fff8d8', { bevel: 3 }); p.glow(s * 8.4, -1.4, 2.7 * o.e, '#ffd23a', 8); p.ellipse(s * 8, -1.2, 1.2, 2.1, '#1c0a24', FLAT); p.poly([[s * 2, -6 + o.br], [s * 3.6, -10 + o.br], [s * 18, -12], [s * 18, -7]], CL, { bevel: 2 }); }
      if (o.open) { p.blob([[-12, 6], [12, 6], [10, 19], [0, 25], [-10, 19]], '#5a1030', { bevel: 1 }); p.ellipse(0, 19, 6, 3.6, '#f08098', { bevel: 2 }); teeth(p, [-11, 6], [0, 8], [11, 6], 6, 6, '#fff8ea', { bevel: 1, edge: true, fang: [1, 4] }); teeth(p, [-8, 20], [0, 26], [8, 20], 4, -4, '#fff8ea', { bevel: 1, edge: true }); } else { strokes(p, [[[-10, 8], [0, 11], [10, 8]]], 1.6, '#2a1238'); teeth(p, [-8, 9], [0, 11], [8, 9], 5, 3.4, '#fff8ea', { bevel: 1, edge: true, fang: [0, 4] }); } p.blob([[-4, 3], [0, 1], [4, 3], [2, 6.4], [-2, 6.4]], '#f0a0c0', { bevel: 2 });
      // still has the ticket on
      if (!o.open) { p.line([[13, 10], [18, 18]], 1, '#f0d8a0'); p.with({ x: 20, y: 24, rot: 0.3 + o.r * 3 }, () => { p.rect(-6, -6, 12, 13, '#f4e4b8', { bevel: 1 }); rects(p, [[-4, -3, 8, 1.4], [-4, 0, 6, 1.4], [-4, 3, 8, 1.4]], '#a84050'); }); }
    });
    if (o.open) splash(p, [[X - 30, 82, 2.6, 0.5], [X + 34, 86, 3, -0.4], [X - 48, 70, 2, 0.6], [X + 54, 72, 2.2, -0.6]]); else splash(p, [[X - 40, 88 + b * 2, 2.2], [X + 44, 82 + b * 2, 2.4], [X + 22, 94, 1.8]]);
  }
  def('drain_umbrella', 156, 128, 0.92, (p, o) => p.with({ x: 2, y: 9 }, () => umbrella(p, o)), [
    { b: 2, ribs: [[-0.42, 66], [0.05, 62], [0.5, 50], [0.95, 38]], tail: 0, hx: 0, hy: 0, s: 1, r: 0, ear: 0, br: 1, e: 1 }, { b: -1, ribs: [[-0.02, 66], [0.4, 60], [0.78, 50], [1.14, 40]], tail: 8, hx: 0, hy: 1, s: 1, r: 0.08, ear: 3, br: 0, e: 0.75 },
    { b: 4, ribs: [[-0.62, 74], [-0.18, 66], [0.28, 56], [0.8, 42]], tail: -14, hx: 0, hy: 4, s: 1.2, r: -0.06, ear: 5, br: 4, open: 1, e: 1.35 }]);

  /* it was between eight and one when he went under */
  function plumber(p, o) {
    const SK = '#9cc4ac', W = '#f0e4cc', ST = '#d84a50', n = tex(61, 0.3), b = o.b, X = 66, str = (x, y) => (((y + 200) % 7) < 4 ? 2.6 : -0.3) + n(x, y) * 0.4;
    for (const [s, k] of [[-1, o.lL], [1, o.lR]]) { joint(p, [X + s * 11, 94 + b], [X + s * 14, 108 - k * 0.4], [X + s * 15, 122 - k], 11, 10, 9.4, W, { bevel: 7, tex: n, dark: s > 0 ? 0.1 : 0 }); p.blob([[X + s * 15 - 9, 131 - k], [X + s * 15 - 9, 118 - k], [X + s * 15 + 8, 118 - k], [X + s * 15 + 9 + s * 4, 126 - k], [X + s * 15 + 10 + s * 5, 132 - k]], '#38708c', { bevel: 5, sheen: 0.7 }); p.rect(X + s * 15 - 10, 116 - k, 20, 4, '#4c90b0', { bevel: 2 }); }
    // the arm that brought the spanner
    joint(p, [X + 19, 56 + b], o.eR, o.pR, 9.6, 9, 7.4, '#d84a58', { bevel: 6, tex: str, dark: 0.08 });
    p.with({ x: o.pR[0], y: o.pR[1], rot: o.rR }, () => { p.rect(-3.6, -6, 7.2, 32, '#e0483c', { bevel: 2 }); p.rect(-4.4, -24, 8.8, 20, IRON, { bevel: 2, sheen: 1 }); p.poly([[-6, -20], [-8, -33], [-3, -41], [8, -42], [15, -36], [14, -30], [8, -34], [2, -31], [1, -20]], IRON, { bevel: 3, sheen: 1 }); p.poly([[0, -26], [9, -27], [14, -23], [13, -17], [0, -15]], '#94a4ae', { bevel: 3, sheen: 1 }); polys(p, [0, 1, 2].map(i => [[6 + i * 3, -27.6 + i], [8.4 + i * 3, -26.6 + i], [7.4 + i * 3, -30 + i]]), '#dce8ee'); p.ellipse(0, -11, 6, 3.4, GOLD, { bevel: 2, sheen: 1 }); p.ellipse(0, 4, 7.6, 7, SK, { bevel: 4, tex: n }); strokes(p, [[[-6, 1], [6, 1]], [[-6, 4.6], [6, 4.6]], [[-5, 8], [5, 8]]], 1.2, '#5a8070'); });
    // waterlogged
    p.blob([[X - 20, 52 + b], [X, 46 + b], [X + 20, 52 + b], [X + 27, 74 + b * 1.4], [X + 25, 94 + b], [X, 102 + b], [X - 25, 94 + b], [X - 27, 74 + b * 1.4]], '#d84a58', { bevel: 14, tex: str }); p.blob([[X - 15, 66 + b], [X + 15, 66 + b], [X + 26, 78 + b * 1.4], [X + 25, 95 + b], [X, 103 + b], [X - 25, 95 + b], [X - 26, 78 + b * 1.4]], W, { bevel: 13, tex: n }); for (const s of [-1, 1]) { p.poly([[X + s * 11, 68 + b], [X + s * 16, 67 + b], [X + s * 19, 50 + b], [X + s * 14, 49 + b]], W, { bevel: 2, tex: n }); p.ellipse(X + s * 13, 69 + b, 3, 3, GOLD, { bevel: 2, sheen: 1 }); } p.blob([[X - 21, 88 + b], [X - 13, 84 + b], [X - 10, 93 + b], [X - 18, 96 + b]], '#8aa884', opt(CLIP, { tex: mottle(6, 2, 0.6) })); p.blob([[X + 12, 92 + b], [X + 21, 88 + b], [X + 22, 96 + b], [X + 13, 99 + b]], '#8aa884', opt(CLIP, { tex: mottle(6, 2, 0.6) }));
    // he found the leak
    p.ellipse(X + 1, 82 + b, 9, 8, '#3a5c58', { bevel: 1 }); p.limb(X + 1, 82 + b, X + 1, 88 + b, 5.6, 5.6, CU, { bevel: 4, sheen: 1 }); p.rect(X - 7, 77 + b, 16, 6, '#f0a468', { bevel: 2, sheen: 1 }); p.rect(X - 1, 70 + b, 4, 8, CU, { bevel: 1, sheen: 1 }); p.rect(X - 6, 68 + b, 14, 3.4, ST, { bevel: 1 }); drip(p, X + 1, 93 + b, 5 + o.dr); if (o.open) { for (const [u, w, c] of [[-13, 3.4, '#38a8c8'], [14, 3.4, '#38a8c8'], [-7, 3.6, '#6ce0f4'], [8, 3.6, '#6ce0f4'], [0, 4, '#c8fbff']]) p.tube([[X + 1 + u * 0.16, 93 + b], [X + 1 + u * 0.5, 100], [X + 1 + u, 118]], 2, w, c, { bevel: 2, sheen: 1 }); dots(p, [[X - 9, 119, 4, 2.4], [X + 1, 121, 5, 2.6], [X + 11, 119, 4, 2.4]], '#c8fbff', { bevel: 1, edge: true }); splash(p, [[X - 14, 117, 3, -0.6], [X + 17, 116, 3, 0.6], [X + 1, 120, 3]]); }
    p.with({ x: X + o.hx, y: 32 + b + o.hy, sx: o.s, sy: o.s, rot: o.r }, () => {
      for (const s of [-1, 1]) p.ellipse(s * 20, 2, 5, 6.4, SK, { bevel: 3, tex: n }); p.blob([[-20, -2], [-17, -14], [0, -18], [17, -14], [20, -2], [21, 11], [13, 20], [0, 23], [-13, 20], [-21, 11]], SK, { bevel: 10, tex: n, sheen: 0.3 }); dots(p, [[-15, 9, 4.6, 3.6], [15, 9, 4.6, 3.6]], '#7a9ec8', opt(CLIP, { tex: tex(4, 0.5) }));
      const J = o.j; p.blob([[-9, 12], [9, 12], [8, 19 + J], [0, 22 + J], [-8, 19 + J]], '#1c3438', { bevel: 1 }); if (J > 3) { p.ellipse(0, 18 + J, 5, 2.6, '#7a88b8', { bevel: 1 }); rects(p, [[-6, 12, 3.6, 4], [2, 12, 3.6, 4]], '#f8f0d0', { bevel: 1 }); }
      for (const s of [-1, 1]) { p.ellipse(s * 8.4, -2, 6.4, 6, '#3c6058', { bevel: 1 }); p.ellipse(s * 8.4, -2, 5, 4.8, '#f8fff0', { bevel: 2 }); p.glow(s * 8, -1.6, 2.2 * o.e, CYAN, 8); p.ellipse(s * 7.8, -1.4, 1, 1.5, '#06242c', FLAT); p.poly([[s * 2, -7 + o.br], [s * 4, -11 + o.br], [s * 15, -10], [s * 15, -6]], '#3f7a48', { bevel: 1 }); }
      // a moustache, or a passenger
      p.blob([[-6, 1], [6, 1], [7, 8], [0, 11], [-7, 8]], '#c8a0b0', { bevel: 5, sheen: 0.6 }); for (const s of [-1, 1]) { p.tube([[s * 2, 11], [s * 9, 12], [s * 15, 16], [s * 15 + o.ms * s, 25]], 4, 1.8, '#3f8a50', { bevel: 3, tex: n }); p.tube([[s * 3, 12], [s * 7, 15], [s * 9 + o.ms * s, 22]], 2.8, 1.4, '#58a860', { bevel: 2 }); }
      p.blob([[-21, -9], [-19, -22], [-6, -29], [10, -28], [20, -20], [21, -9], [0, -14]], '#4c5a88', { bevel: 6, tex: (x, y) => ((x + y) % 6 < 1 || (x - y + 300) % 6 < 1 ? 0.8 : -0.1) }); p.blob([[-23, -7], [0, -15], [23, -7], [15, -3], [0, -8], [-15, -3]], '#36406a', { bevel: 3 }); p.with({ x: 13, y: -22, rot: 0.3 }, () => { p.blob([[-8, 3], [-4, -4], [4, -4], [8, 3], [0, 6]], '#f0784c', { bevel: 3, tex: tex(5, 0.6) }); for (const s of [-1, 1]) { p.line([[s * 3, -3], [s * 4, -8]], 1.2, '#f0784c'); p.ellipse(s * 4, -9, 1.7, 1.7, '#ffffff', FLAT); p.ellipse(s * 4, -9, 0.8, 0.8, DARK, FLAT); p.limb(s * 7, 2, s * 12, -1, 1.4, 1, '#f0784c', { bevel: 1 }); p.ellipse(s * 13, -3, 3, 2.6, '#f0784c', { bevel: 2 }); } });
    });
    // the other tool
    joint(p, [X - 19, 56 + b], o.eL, o.pL, 9.6, 9, 7.4, '#d84a58', { bevel: 6, tex: str }); p.with({ x: o.pL[0], y: o.pL[1], rot: o.rL }, () => { p.limb(0, o.open ? 16 : 38, 0, -30, 2.8, 2.8, '#d8a45c', { bevel: 2, tex: (x, y) => tex(9)(x, y >> 3) * 0.6 }); if (o.open) { p.ellipse(0, -29, 23, 21, '#d8503c', { bevel: 8, sheen: 0.8 }); p.ellipse(0, -30, 18, 16.4, '#e87058', { bevel: 2, sheen: 0.8 }); p.ellipse(0, -30, 15, 13.4, '#4a1420', FLAT); p.ellipse(3, -27, 8, 7, '#7c2430', { bevel: 3 }); p.ellipse(3, -27, 3, 2.8, '#d8a45c', { bevel: 1 }); } else p.blob([[-4, -28], [4, -28], [8, -36], [17, -42], [18, -52], [-18, -52], [-17, -42], [-8, -36]], '#d8503c', { bevel: 6, sheen: 0.8 }); if (!o.open) { p.ellipse(0, -52, 18, 5, '#e87058', { bevel: 2, sheen: 0.8 }); p.ellipse(0, -52, 14, 3, '#4a1420', FLAT); } p.ellipse(0, 1, 7.6, 7, SK, { bevel: 4, tex: n }); strokes(p, [[[-6, -2], [6, -2]], [[-6, 1.6], [6, 1.6]], [[-5, 5], [5, 5]]], 1.2, '#5a8070'); });
  }
  def('drain_plumber', 150, 154, 1.21, (p, o) => p.with({ x: 6, y: 18 }, () => plumber(p, o)), [
    { b: 0, lL: 0, lR: 0, hx: 0, hy: 0, r: 0, s: 1, j: 0, br: 0, ms: 0, dr: 0, e: 1, eL: [33, 74], pL: [27, 90], rL: -0.12, eR: [99, 74], pR: [106, 88], rR: 0.5 }, { b: 2, lL: 4, lR: 0, hx: 1, hy: 1, r: 0.1, s: 1, j: 1, br: 1, ms: 3, dr: 5, e: 0.7, eL: [32, 76], pL: [27, 87], rL: -0.05, eR: [100, 75], pR: [106, 91], rR: 0.62 },
    { b: 0, lL: 0, lR: 5, hx: 2, hy: 3, r: 0.06, s: 1.14, j: 9, br: 3, ms: -2, dr: 0, open: 1, e: 1.4, eL: [28, 66], pL: [40, 86], rL: -0.86, eR: [106, 46], pR: [112, 28], rR: 0.42 }]);

  /* one job */
  function plug(p, o) {
    const R = '#e8586c', RD = '#b03850', S = '#c8d4dc', n = tex(71, 0.25), b = o.b, X = 66;
    const beads = (pts, m) => { const at = t => { const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), u = f - i, a = pts[Math.max(0, i - 1)], q = pts[i], d = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)]; return [0, 1].map(k => 0.5 * (2 * q[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * q[k] + 4 * d[k] - e[k]) * u * u + (3 * q[k] - a[k] - 3 * d[k] + e[k]) * u * u * u)); }; const L = Array.from({ length: m }, (_, i) => at(i / (m - 1))); p.line(L, 1.4, '#68747e'); for (const k of [0, 1]) dots(p, L.filter((q, i) => i % 2 === k).map(q => [q[0], q[1], 3]), S, { bevel: 2, edge: true, sheen: 1 }); return L[m - 1]; };
    { p.blob([[X - 46, 117], [X - 30, 112], [X, 110], [X + 34, 112], [X + 50, 117], [X + 20, 121], [X - 24, 121]], '#2a90a8', { bevel: 3, sheen: 1 }); strokes(p, [[[X - 40, 117], [X - 30, 115.6], [X - 18, 117]], [[X + 26, 117.6], [X + 36, 116], [X + 44, 117]]], 1.2, '#b8f8ff'); }
    // feet, such as they are
    for (const [s, k] of [[-1, o.lL], [1, o.lR]]) p.blob([[X + s * 10, 112 - k], [X + s * 12, 102 - k], [X + s * 26, 102 - k], [X + s * 34, 109 - k], [X + s * 34, 114 - k], [X + s * 10, 114 - k]], RD, { bevel: 5, sheen: 0.7 });
    // the wide end on top. It was built to be stood on
    p.with({ x: X, y: 66 + b, rot: o.r, sx: 1, sy: o.sq }, () => {
      p.part(R, g => { g.moveTo(-41, -26); g.lineTo(-37, -10); g.lineTo(-38.4, -7); g.lineTo(-32, 14); g.lineTo(-33.4, 17); g.lineTo(-25, 38); g.quadraticCurveTo(0, 47, 25, 38); g.lineTo(33.4, 17); g.lineTo(32, 14); g.lineTo(38.4, -7); g.lineTo(37, -10); g.lineTo(41, -26); g.closePath(); }, { bevel: 14, sheen: 0.9, tex: n }); strokes(p, [[[-37, -10], [-30, -8]], [[37, -10], [30, -8]], [[-32, 14], [-23, 18]], [[32, 14], [23, 18]], [[-26, 32], [0, 40], [26, 32]]], 2.4, RD); p.ellipse(-27, 3, 2.6, 9, '#ffb0b4', opt(CLIP, { alpha: 0.8 }));
      p.blob([[-50, -30], [-47, -36], [47, -36], [50, -30], [43, -22], [0, -13], [-43, -22]], R, { bevel: 5, sheen: 0.9, tex: n }); p.ellipse(0, -35, 48, 11, '#f0707c', { bevel: 4, sheen: 0.6 }); p.ellipse(0, -35.4, 38, 7.6, RD, { bevel: 2 }); p.ellipse(0, -36, 33, 6, '#f0707c', { bevel: 2 }); p.ellipse(0, -36, 13, 3.6, S, { bevel: 2, sheen: 1 });
      // face
      const J = o.j; for (const s of [-1, 1]) { p.ellipse(s * 13, 0, 9, 8.4, '#5a1430', FLAT); p.ellipse(s * 13, 0, 7.6, 7, '#fff8ec', { bevel: 3 }); p.glow(s * 12.4, 0.6, 3 * o.e, CYAN, 9); p.ellipse(s * 12, 0.8, 1.5, 2.4, '#06202c', FLAT); p.poly([[s * 3, -4 + o.br], [s * 5, -10 + o.br], [s * 25, -14], [s * 25, -8]], RD, { bevel: 3, sheen: 0.7 }); }
      p.blob([[-17, 14], [0, 11 - J * 0.3], [17, 14], [15, 22 + J], [0, 27 + J], [-15, 22 + J]], '#4a0c24', { bevel: 1 }); if (J > 4) p.ellipse(0, 22 + J, 8, 3.6, '#ff9aa8', { bevel: 2 }); teeth(p, [-15, 14.6], [0, 12 - J * 0.3], [15, 14.6], 7, 6, '#fff6e4', { blunt: 1, bevel: 1, edge: true }); teeth(p, [-13, 22 + J], [0, 28 + J], [13, 22 + J], 6, -5, '#fff6e4', { blunt: 1, bevel: 1, edge: true });
      p.blob([[-14, 32], [-6, 29], [-2, 35], [-8, 40]], VERD, opt(CLIP, { tex: mottle(5, 2, 0.6) }));
    });
    // the ring and the chain, which it does the talking with
    const top = [X + Math.sin(o.r) * 40, 28 + b + (1 - o.sq) * 40]; ring(p, top[0], top[1] - 5, 7, 8, 3.4, S, { bevel: 2, sheen: 1 }); p.ellipse(top[0], top[1] + 2, 6, 3.4, S, { bevel: 2, sheen: 1 }); const E = beads([[top[0], top[1] - 12], ...o.ch], o.n);
    p.with({ x: E[0], y: E[1], rot: o.er }, () => { ring(p, 0, 9, 8, 8, 4, GOLD, { bevel: 2, sheen: 1 }); p.poly([[-4, 1], [4, 1], [6, -4], [0, -7], [-6, -4]], '#a8f4ff', { bevel: 2, sheen: 1 }); p.glow(0, -3, 0.8, '#d8fcff', 7); });
    if (o.open) { strokes(p, [[[E[0] - 9, E[1] + 21], [E[0] - 15, E[1] + 24]], [[E[0] + 9, E[1] + 21], [E[0] + 14, E[1] + 24]], [[E[0] + 12, E[1] + 9], [E[0] + 17, E[1] + 8]]], 2.4, '#d8fcff', { clip: false, bevel: 1 }); splash(p, [[X - 44, 104, 3, -0.8], [X + 42, 100, 3, 0.8], [X + 52, 113, 2.4, 0.4]]); } 
  }
  def('drain_plug', 162, 130, 1.02, (p, o) => p.with({ x: 6, y: 7 }, () => plug(p, o)), [
    { b: 0, lL: 0, lR: 0, r: 0, sq: 1, j: 0, br: 0, e: 1, n: 25, er: 0, ch: [[80, 3], [104, 6], [124, 30], [122, 62], [127, 86]] }, { b: 2, lL: 4, lR: 0, r: 0.05, sq: 0.96, j: 1.6, br: 1, e: 0.75, n: 25, er: 0.2, ch: [[82, 6], [106, 9], [123, 34], [119, 62], [121, 84]] },
    { b: 0, lL: 0, lR: 5, r: -0.1, sq: 1.04, j: 9, br: 4, open: 1, e: 1.4, n: 30, er: 0.3, ch: [[74, 5], [102, 3], [130, 20], [136, 54], [131, 88]] }]);

  /* it was hair to begin with */
  function blockage(p, o) {
    const H = '#b0582c', HL = '#e08a44', HD = '#6a2c20', WD = '#5a2c3c', n = tex(81, 0.4), b = o.b, X = 100, J = o.j;
    const lock = (pts, a, c, k) => p.tube(pts, a, 1.2, c, { bevel: 4, tex: (x, y) => (((x + (y >> 2)) % 4) < 1 ? -0.9 : 0.15) + n(x, y) * 0.3, dark: k || 0 });
    // what trails behind, and a good deal of what it stands in
    p.ellipse(X, 172, 88, 6, '#2a90a8', { bevel: 2, sheen: 1 }); for (const [x, s, k] of [[22, -1, 0], [44, -1, 1], [156, 1, 1], [178, 1, 0], [70, -1, 2], [130, 1, 2]]) lock([[X + (x - X) * 0.6, 120], [x, 142], [x + s * (10 + o.w), 158 - k * 2], [x + s * (3 - o.w), 173]], 12, H, 0.2);
    // a mound of it
    shag(p, X, 96 + b, 76, 72, 34, 0.13, H, { bevel: 22, tex: (x, y) => (Math.sin(x * 0.55 + Math.sin(y * 0.11) * 3.4) > 0.6 ? -0.9 : 0) + n(x, y) * 0.6 }, 5);
    for (const [q, w] of [[[[92, 28], [58, 40], [34, 76], [32, 118]], 4], [[[108, 28], [142, 40], [166, 76], [168, 118]], 4], [[[96, 26], [72, 46], [54, 78], [50, 112]], 3], [[[104, 26], [130, 46], [146, 78], [152, 112]], 3], [[[60, 34], [40, 56], [28, 92]], 3], [[[140, 34], [160, 56], [172, 92]], 3], [[[44, 120], [40, 136], [48, 152]], 3], [[[156, 120], [160, 138], [152, 154]], 3]]) strokes(p, [q.map(u => [u[0], u[1] + b])], w, HL, { bevel: 1, clip: true }); for (const q of [[[88, 30], [60, 54], [44, 92]], [[112, 30], [140, 54], [156, 92]], [[70, 30], [44, 50], [34, 66]], [[132, 32], [158, 52], [166, 68]]]) strokes(p, [q.map(u => [u[0], u[1] + b])], 2, HD);
    // soap, combs, somebody's teeth
    p.with({ x: 40, y: 58 + b, rot: -0.6 }, () => { p.rect(-13, -5, 26, 6, '#58c8c0', { bevel: 2, sheen: 0.7 }); polys(p, Array.from({ length: 9 }, (_, i) => [[-12 + i * 2.8, 0], [-10.4 + i * 2.8, 0], [-10.8 + i * 2.8, 9], [-11.8 + i * 2.8, 9]]), '#58c8c0', { bevel: 1 }); }); p.with({ x: 164, y: 66 + b, rot: 0.5 }, () => { p.ellipse(0, 0, 12, 8, '#ff9cb8', { bevel: 5, sheen: 0.8 }); strokes(p, [[[-6, -1], [0, 1.6], [6, -1]]], 1.4, '#c85c80'); for (const [x, y, r] of [[-10, -8, 4], [-3, -11, 5], [5, -9, 3.6]]) { ring(p, x, y, r, r, 1, '#d8fcff', { bevel: 0, edge: false, clip: false }); } });
    for (const [x, y] of [[62, 34], [146, 112], [54, 126], [138, 40], [26, 92]]) ring(p, x, y + b, 4.4, 4.4, 2.4, GOLD, { bevel: 1, sheen: 1 }); p.with({ x: 176, y: 102 + b, rot: 0.9 }, () => { p.limb(0, 0, 0, -18, 1.8, 1.6, '#d0dce4', { bevel: 1, sheen: 1 }); p.ellipse(0, 4, 5, 7, '#d0dce4', { bevel: 3, sheen: 1 }); });
    // bath, for a hat
    p.with({ x: X + o.bx, y: 22 + b, rot: o.br * 0.012 + o.t }, () => { p.poly([[-24, 4], [-31, 9], [-28, 13], [-20, 8]], GOLD, { bevel: 2, sheen: 1 }); p.poly([[24, 4], [31, 9], [28, 13], [20, 8]], GOLD, { bevel: 2, sheen: 1 }); p.blob([[-36, -14], [36, -14], [33, 1], [22, 10], [-22, 10], [-33, 1]], '#f0ece4', { bevel: 8, sheen: 0.8, tex: tex(4, 0.15) }); p.ellipse(0, -14, 38, 5.4, '#fffaf0', { bevel: 2, sheen: 0.8 }); p.ellipse(0, -13.4, 33, 3.6, '#40c8e0', { bevel: 1, sheen: 1 }); p.glow(0, -13, 0.4, CYAN, 20); p.blob([[-6, 10], [2, 6], [6, 1], [9, 9], [4, 12]], VERD, CLIP); p.ellipse(11, -20, 6, 5, '#ffd43a', { bevel: 3 }); p.ellipse(15, -26, 4, 3.8, '#ffd43a', { bevel: 3 }); p.poly([[18, -27], [23, -25], [18, -24]], '#f0783a', { bevel: 1 }); dots(p, [[16, -27, 0.9]], DARK); p.limb(-24, -14, -24, -27, 2.2, 2.2, CU, { bevel: 2, sheen: 1 }); p.tube([[-24, -26], [-19, -31], [-13, -28], [-13, -23]], 2.2, 2.6, CU, { bevel: 2, sheen: 1 }); });
    // eyes, out on their own
    for (const s of [-1, 1]) { const x = X + s * 25, y = 66 + b + o.ey; p.ellipse(x, y, 18, 16.4, HD, { bevel: 2 }); p.ellipse(x, y, 14.4, 13.4, '#fff6dc', { bevel: 6, sheen: 0.6 }); strokes(p, [[[x + s * 13, y - 5], [x + s * 8, y - 3]], [[x + s * 13, y + 4], [x + s * 8, y + 3]], [[x - s * 3, y + 12], [x - s * 2, y + 7]]], 1.2, '#e08070'); p.glow(x - s * 1.6, y + 1, 5.4 * o.e, '#3ce8e0', 15); p.ellipse(x - s * 2.2, y + 1.4, 2.6, 4, '#04222a', FLAT); lock([[x - s * 14, y - 5 + o.br], [x - s * 2, y - 15 + o.br * 0.4], [x + s * 19, y - 16], [x + s * 27, y - 7]], 6.6, HL); }
    // an upright. Some of the keys are its own
    p.with({ x: X, y: 114 + b + o.py, rot: o.t * 0.6 }, () => {
      p.blob([[-50, 2], [50, 2], [47, 22 + J], [0, 32 + J], [-47, 22 + J]], '#380c22', { bevel: 1 }); if (J > 6) { p.ellipse(0, 18 + J * 0.7, 24, 9, '#e87088', { bevel: 5 }); strokes(p, [[[0, 12 + J * 0.6], [0, 24 + J * 0.7]]], 1.8, '#a84060'); }
      const keys = (y, h, up) => { for (let i = 0; i < 14; i++) p.rect(-45.5 + i * 6.5, y, 6, h, (i * 5) % 11 === 3 ? '#e8c878' : '#fffaee', { bevel: 2, sheen: 0.5 }); for (const i of [0, 1, 3, 4, 5, 7, 8, 10, 11, 12]) if (!(up && i === 5)) p.rect(-41.4 + i * 6.5, up ? y : y + h * 0.42, 4, h * 0.58, '#241826', { bevel: 1, sheen: 0.8 }); };
      p.poly([[-54, -14], [54, -14], [51, 1], [-51, 1]], WD, { bevel: 4, sheen: 0.8, tex: (x, y) => tex(9)(x >> 3, y) * 0.6 }); rects(p, [[-14, -10, 28, 5]], GOLD, { bevel: 1, sheen: 1 }); rects(p, [[-10, -8.4, 3, 1.6], [-5, -8.4, 5, 1.6], [2, -8.4, 3, 1.6], [7, -8.4, 3, 1.6]], '#5a3020'); for (const s of [-1, 1]) { p.ellipse(s * 42, -7, 3, 2.6, GOLD, { bevel: 2, sheen: 1 }); } keys(1, 12, 1);
      p.with({ y: 14 + J }, () => { keys(0, 10); p.poly([[-53, 9], [53, 9], [49, 20], [-49, 20]], WD, { bevel: 4, sheen: 0.8, tex: (x, y) => tex(9)(x >> 3, y) * 0.6 }); for (const s of [-1, 1]) p.ellipse(s * 38, 15, 3.4, 3, GOLD, { bevel: 2, sheen: 1 }); });
      for (const s of [-1, 1]) p.poly([[s * 47, -15], [s * 56, -15], [s * 55, 34 + J * 0.8], [s * 47, 34 + J * 0.8]], '#7a3c48', { bevel: 3, sheen: 0.7 });
    });
    // arms, plaited
    for (const [s, e, q, r] of [[-1, o.eL, o.pL, o.rL], [1, o.eR, o.pR, o.rR]]) { joint(p, [X + s * 66, 104 + b], e, q, 13, 10, 8, H, { bevel: 7, tex: (x, y) => ((x + y) % 7 < 2 || (x - y + 400) % 7 < 2 ? -0.8 : 0.3) }); const G = s < 0 ? '#e0485c' : '#f4c838', k = o.open && s > 0 ? 1.5 : 1; p.with({ x: q[0], y: q[1], rot: r, sx: k, sy: k }, () => { p.rect(-9, -8.6, 9, 17.2, s < 0 ? '#ffeed8' : G, { bevel: 3 }); }); hand(p, q[0], q[1], r, 2 * k, G, { spread: o.open ? 0.9 : 0.4, thumb: -s, width: 3.2, len: 1.05 }); }
    lock([[X - 4, 30 + b], [X - 14, 44 + b], [X - 5, 58 + b + o.w]], 5, HL); lock([[X + 5, 30 + b], [X + 13, 42 + b], [X + 6, 54 + b - o.w]], 4, H); 
    if (o.open) splash(p, [[12, 60, 4, -0.8], [190, 56, 4, 0.8], [30, 164, 4.4, -0.5], [172, 164, 4.4, 0.5], [66, 24, 3, -0.6], [142, 18, 3.4, 0.5]]); else splash(p, [[16, 150 + o.w * 2, 3], [186, 146 + o.w * 2, 3]]);
  }
  def('drain_blockage', 224, 190, 1.36, (p, o) => p.with({ x: 12, y: 10 }, () => blockage(p, o)), [
    { b: 8, w: 0, bx: 0, t: 0, br: 0, ey: 0, py: 0, j: 0, e: 1, eL: [18, 128], pL: [24, 148], rL: 1.3, eR: [182, 128], pR: [176, 148], rR: 1.84 }, { b: 10, w: 3, bx: 2, t: 0.03, br: 2, ey: 1, py: 1, j: 4, e: 0.75, eL: [17, 131], pL: [26, 150], rL: 1.1, eR: [183, 126], pR: [177, 145], rR: 2 },
    { b: 6, w: 5, bx: -2, t: -0.05, br: 5, ey: -2, py: -2, j: 18, open: 1, e: 1.3, eL: [14, 92], pL: [18, 66], rL: -1.75, eR: [192, 80], pR: [178, 112], rR: 1.95 }]);
})(typeof window !== 'undefined' ? window : globalThis);
