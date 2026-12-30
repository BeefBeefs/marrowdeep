/* Marrowdeep enemies, biomes 8 to 10 (Pest House, Humming Tombs, Old Salt Mine).
   Every enemy is one function(p, pose): the three frames differ only by the pose object handed to it.
   The shared brushes are left on MD.SpriteKit.brush for sprites-f.js. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, PI = Math.PI;

  /* ---------- shared brushes ---------- */
  const FLAT = { bevel: 0, edge: false, dither: 0 };
  const CLIP = { bevel: 0, edge: false, clip: true, dither: 0 };
  const opt = (a, b) => Object.assign({}, a, b);
  const NOISE = {};
  const tex = (seed, amp) => { const n = NOISE[seed] = NOISE[seed] || K.noise(seed); return amp == null || amp === 1 ? n : (x, y) => n(x, y) * amp; };
  /* coarse mottling: 2x2 or 3x3 px clumps instead of single-pixel grain */
  const mottle = (seed, size, amp) => { const n = tex(seed); return (x, y) => n(x / size | 0, y / size | 0) * (amp == null ? 1 : amp); };

  /* smooth open curve through points, for strokes */
  function trace(c, pts) {
    const n = pts.length; c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(n - 1, i + 2)];
      c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
    }
  }
  /* several curves of one width painted as a single part: cloth folds, cracks, veins, hair */
  const strokes = (p, lines, width, color, o) => p.part(color, c => { c.lineWidth = width; for (const l of lines) trace(c, l); c.stroke(); return 'stroked'; }, opt(CLIP, o));
  /* many polygons as one part */
  const polys = (p, list, color, o) => p.part(color, c => { for (const pts of list) { pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); } }, opt(FLAT, o));
  const dots = (p, list, color, o) => p.part(color, c => { for (const d of list) { c.moveTo(d[0] + d[2], d[1]); c.ellipse(d[0], d[1], d[2], d[3] || d[2], 0, 0, 7); } }, opt(FLAT, o));
  const rects = (p, list, color, o) => p.part(color, c => { for (const r of list) c.rect(r[0], r[1], r[2], r[3]); }, opt(FLAT, o));

  /* row of teeth along a quadratic curve a -> b with control m. len > 0 points to the right of travel (down when going left to right). */
  function teeth(p, a, m, b, n, len, color, o) {
    o = o || {}; const list = [], at = t => [0, 1].map(k => (1 - t) * (1 - t) * a[k] + 2 * t * (1 - t) * m[k] + t * t * b[k]);
    for (let i = 0; i < n; i++) {
      const u = at((i + 0.04) / n), v = at((i + 0.96) / n), dx = v[0] - u[0], dy = v[1] - u[1], L = Math.hypot(dx, dy) || 1;
      const k = len * (o.vary ? 1 - o.vary * ((i * 7 + 3) % 5) / 5 : 1) * (o.fang && (i === o.fang[0] || i === o.fang[1]) ? 1.8 : 1);
      const tx = (u[0] + v[0]) / 2 - dy / L * k + (o.lean || 0), ty = (u[1] + v[1]) / 2 + dx / L * k;
      if (o.blunt) list.push([u, v, [v[0] - dy / L * k - dx * 0.14, v[1] + dx / L * k - dy * 0.14], [u[0] - dy / L * k + dx * 0.14, u[1] + dx / L * k + dy * 0.14]]);
      else list.push([u, v, [tx, ty]]);
    }
    return polys(p, list, color, o);
  }
  /* faceted crystal growing from (x,y) towards angle a: dark body, lit facet, white ridge */
  function crystal(p, x, y, a, len, w, color, o) { crystals(p, [[x, y, a, len, w]], color, o); }
  /* many crystals [x, y, angle, length, width] in one colour. Odd and even ones go down in separate passes so neighbours keep their edges */
  function crystals(p, list, color, o) {
    for (const odd of [1, 0]) {
      const set = list.filter((c, i) => i % 2 === odd); if (!set.length) continue;
      const geo = set.map(([x, y, a, len, w]) => {
        const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + c * u - s * v, y + s * u + c * v];
        return { A: at(0, -w * 0.7), B: at(len * 0.6, -w), T: at(len, 0), C: at(len * 0.52, w), D: at(0, w * 0.7), M: at(len * 0.5, 0), R: at(0, 0), up: s * -0.5 + c * 0.72 > 0 };
      });
      polys(p, geo.map(g => [g.A, g.B, g.T, g.C, g.D]), color, opt({ bevel: 1, edge: true, dark: 0.5 }, o));
      polys(p, geo.map(g => g.up ? [g.A, g.B, g.T, g.M, g.R] : [g.D, g.C, g.T, g.M, g.R]), color, opt({ light: 0.55 }, o));
      p.part('#f4fdff', c => { c.lineWidth = 1; for (const g of geo) { c.moveTo(g.M[0], g.M[1]); c.lineTo(g.T[0], g.T[1]); } c.stroke(); return 'stroked'; }, CLIP);
    }
  }
  /* one small shape stamped at many places [x, y, rot, scale] as a single part */
  const stamp = (p, list, shape, color, o) => p.part(color, c => { for (const t of list) { c.save(); c.translate(t[0], t[1]); c.rotate(t[2] || 0); c.scale(t[3] || 1, t[3] || 1); shape(c, t); c.restore(); } }, o);
  /* shaggy blob: an ellipse with a jagged edge; tufts sag downwards */
  function shag(p, x, y, rx, ry, n, amp, color, o, seed) {
    const r = MD.rng(seed || 5), pts = [];
    for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * PI * 2 - PI / 2, k = i % 2 ? 1 + amp * (0.6 + r() * 0.6) : 1 - amp * 0.25; pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k + (i % 2 ? Math.abs(Math.cos(a)) * amp * ry * 0.5 : 0)]); }
    return p.poly(pts, color, o);
  }
  /* cloth hem: zigzag points from (x0,y0) to (x1,y1) for building ragged polygons */
  function hem(x0, y0, x1, y1, n, depth, seed) {
    const r = MD.rng(seed || 9), out = [];
    for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2); out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (i % 2 ? depth * (0.4 + r() * 0.6) : -depth * r() * 0.4)]); }
    return out;
  }
  /* flame in the glow layer: three nested tongues. lean shifts the tip sideways */
  const FIRE = ['#d8391c', '#ff8a2a', '#ffe08a'];
  function flame(p, x, y, w, h, lean, cols, halo) {
    cols = cols || FIRE; lean = lean || 0;
    if (halo) p.glow(x, y - h * 0.35, 0.01, cols[1], halo);
    [[1, 1], [0.68, 0.72], [0.36, 0.42]].forEach((k, i) => p.glowPath(cols[i], c => {
      const W = w * k[0], H = h * k[1], L = lean * k[1];
      c.moveTo(x, y); c.bezierCurveTo(x - W, y - H * 0.05, x - W * 0.75, y - H * 0.5, x + L, y - H); c.bezierCurveTo(x + W * 0.35 + L * 0.4, y - H * 0.6, x + W * 1.1, y - H * 0.3, x, y);
    }));
  }
  /* hand at the wrist (x,y) pointing along rot (0 = right). s = size, spread = finger fan, curl shortens, claws = colour */
  function hand(p, x, y, rot, s, color, o) {
    o = o || {}; const sp = o.spread == null ? 0.5 : o.spread, cl = o.curl || 0, th = (o.thumb || 1), len = (o.len || 1) * 8 * s * (1 - cl * 0.5), W = (o.width || 2.3) * s;
    p.with({ x, y, rot }, () => {
      const tips = [], F = [];
      for (let i = 0; i < 4; i++) { const a = (i - 1.5) * sp * 0.62, bx = 4.5 * s, by = (i - 1.5) * 1.9 * s, L = len * (i === 0 || i === 3 ? 0.82 : 1); const kx = bx + Math.cos(a) * L * 0.55, ky = by + Math.sin(a) * L * 0.55 - (o.hook || 0) * s, tx = bx + Math.cos(a) * L, ty = by + Math.sin(a) * L + (o.hook || 0) * 1.5 * s; F.push([[bx, by], [kx, ky], [tx, ty]]); tips.push([tx, ty, a]); }
      const ta = th * 1.05; F.push([[1.5 * s, th * 2 * s], [3 * s, th * 5 * s], [6 * s, th * (6 + sp) * s]]); tips.push([6 * s, th * (6 + sp) * s, ta * 0.5]);
      p.part(color, c => { c.lineWidth = W; for (const f of F) trace(c, f); c.stroke(); return 'stroked'; }, { bevel: 2, dark: 0.15 });
      p.ellipse(3 * s, 0, 4 * s, 3.8 * s, color, { bevel: 3 });
      if (o.claws) polys(p, tips.map(t => { const c = Math.cos(t[2]), k = Math.sin(t[2]), L = (o.clawLen || 4) * s; return [[t[0] - k * 1.2 * s, t[1] + c * 1.2 * s], [t[0] + c * L, t[1] + k * L + (o.hook || 0) * s], [t[0] + k * 1.2 * s, t[1] - c * 1.2 * s]]; }), o.claws);
    });
  }
  /* two-segment arm or leg through a joint, as one shape */
  const joint = (p, a, b, c, r1, r2, r3, color, o) => p.part(color, g => {
    for (const [u, v, r, q] of [[a, b, r1, r2], [b, c, r2, r3]]) { const t = Math.atan2(v[1] - u[1], v[0] - u[0]); g.moveTo(u[0] + Math.cos(t + PI / 2) * r, u[1] + Math.sin(t + PI / 2) * r); g.arc(u[0], u[1], r, t + PI / 2, t - PI / 2); g.arc(v[0], v[1], q, t - PI / 2, t + PI / 2); g.closePath(); }
  }, o);

  const def = (id, w, h, scale, fn, poses) => MD.Sprites.def(id, { w, h, scale, frames: { idle0: p => fn(p, poses[0]), idle1: p => fn(p, poses[1]), attack: p => fn(p, poses[2]) } });
  const UP = -PI / 2, DOWN = PI / 2;
  const DARK = '#1b0f1c', HOLE = '#1d1024', BONE = '#e2d5b4';
  /* a plain skull facing us, 24 wide at s = 1, centred on the brow. jaw drops the chin */
  function skull(p, x, y, s, o) {
    o = o || {}; const c = o.color || BONE, j = o.jaw || 0; p.with({ x, y, sx: s, sy: s, rot: o.rot || 0 }, () => {
      p.blob([[-7, 7], [7, 7], [6, 13 + j], [0, 15.4 + j], [-6, 13 + j]], c, { bevel: 3, dark: 0.2 }); if (j > 1) p.blob([[-5, 7], [5, 7], [4.4, 11 + j], [0, 12.6 + j], [-4.4, 11 + j]], HOLE, FLAT); teeth(p, [-4.6, 11.4 + j], [0, 13.6 + j], [4.6, 11.4 + j], 4, -2.6, '#f0e8d0', { blunt: 1 });
      p.blob([[-12, -2], [-9, -10], [0, -13], [9, -10], [12, -2], [9, 5], [7, 9], [0, 10], [-7, 9], [-9, 5]], c, { bevel: 7, tex: o.tex }); p.blob([[-9, -1], [-5, -3.6], [-1.6, 0], [-3, 4.4], [-7.6, 4]], HOLE, FLAT); p.blob([[9, -1], [5, -3.6], [1.6, 0], [3, 4.4], [7.6, 4]], HOLE, FLAT); p.poly([[0, 3.6], [1.8, 7], [-1.8, 7]], HOLE, FLAT); teeth(p, [-5, 8.8], [0, 10], [5, 8.8], 5, 2.8, '#f0e8d0', { blunt: 1 });
      if (o.eyes) { p.glow(-5, 0.8, 1.4 * (o.glow || 1), o.eyes, 7); p.glow(5, 0.8, 1.4 * (o.glow || 1), o.eyes, 7); }
    });
  }
  /* round thing stitched or riveted along a line of points */
  const ring = (p, x, y, rx, ry, w, c, o) => p.part(c, g => { g.lineWidth = w; g.ellipse(x, y, rx, ry, (o && o.rot) || 0, 0, 7); g.stroke(); return 'stroked'; }, opt({ bevel: 2 }, o));
  K.brush = { FLAT, CLIP, opt, tex, mottle, trace, strokes, polys, dots, rects, teeth, crystal, crystals, stamp, shag, hem, flame, hand, joint, def, skull, ring, DARK, HOLE, BONE, UP, DOWN, PI };

  /* =====================================================================================
     8. The Pest House
     ===================================================================================== */
  /* a leech reared up to see who is on the ward */
  function leech(p, o) {
    const c = '#5a2630', hi = '#7d3a3c', n = mottle(3, 2, 0.6), X = o.x, Y = o.y;
    p.ellipse(56, 74, 42, 4.6, '#7c2028', { bevel: 1, sheen: 1 });
    p.tube([[92, 70 + o.t], [80, 58 - o.t], [64, 66], [46, 62], [34, 48], [38 + X * 0.4, 32 + Y * 0.5], [46 + X, 26 + Y]], 5, 15.5, c, { bevel: 9, sheen: 0.55, tex: n });
    // rings of the body, a bright stripe down the back
    strokes(p, [[[82, 54 - o.t], [84, 68]], [[73, 56], [75, 73]], [[63, 54], [64, 76]], [[52, 52], [50, 76]], [[41, 48], [34, 68]], [[34, 40], [20, 56]], [[34 + X * 0.3, 32 + Y * 0.4], [20 + X * 0.3, 42]]], 1.6, '#2e0f1e');
    strokes(p, [[[86, 60], [78, 54], [64, 58], [50, 53], [42, 42], [47 + X * 0.5, 34 + Y * 0.6]]], 3, '#b8863c', { bevel: 1 }); strokes(p, [[[86, 60], [78, 54], [64, 58], [50, 53], [42, 42]]], 1, '#5a2630');
    // a luggage label, for returning it to the jar
    p.line([[60, 58], [70, 44]], 1, '#d8ccb0'); p.with({ x: 72, y: 40, rot: 0.25 + o.t * 0.05 }, () => { p.poly([[-9, -5], [7, -5], [10, 0], [7, 5], [-9, 5]], '#e6dcbc', { bevel: 1 }); strokes(p, [[[-6, -1.6], [4, -1.6]], [[-6, 1.6], [1, 1.6]]], 1, '#6a3a30'); });
    // head: a sucker with opinions
    p.with({ x: X, y: Y, ox: 46, oy: 26, rot: o.r, sx: o.s, sy: o.s }, () => {
      p.ellipse(46, 27, 19, 18, c, { bevel: 8, sheen: 0.6, tex: n }); p.ellipse(46, 28, 15.4, 14.6, '#c8685c', { bevel: 5, sheen: 0.8 }); p.ellipse(46, 28.6, 11.4 + o.m, 10.6 + o.m, '#2a0a18', FLAT);
      for (const [r, k, l] of [[11.4 + o.m, 12, 5], [7 + o.m * 0.7, 8, 3.4]]) polys(p, Array.from({ length: k }, (_, i) => { const a = i / k * 2 * PI + (r < 9 ? 0.3 : 0), w = 0.24, at = (q, u) => [46 + Math.cos(q) * u, 28.6 + Math.sin(q) * u * 0.94]; return [at(a - w, r), at(a + w, r), at(a, r - l)]; }), '#f4e8cc');
      p.ellipse(46, 29, 2.4, 2.4, '#8c2030', FLAT); for (const [x, y, r] of [[33, 12, 2.4], [41, 8.6, 2.8], [51, 8.6, 2.8], [59, 12, 2.4]]) { p.ellipse(x, y, r + 1, r + 1, hi, { bevel: 2 }); p.glow(x, y, r * 0.55 * o.e, '#f2e060', 5); }
    });
    if (o.m > 1) { p.tube([[40, 40 + Y], [38, 48 + Y], [40, 55 + Y]], 1.6, 0.8, '#b03038', { bevel: 1, sheen: 1 }); p.tube([[52, 42 + Y], [53, 48 + Y]], 1.4, 0.8, '#b03038', { bevel: 1, sheen: 1 }); }
  }
  def('pesthouse_leech', 100, 80, 0.64, leech, [{ x: 0, y: 0, r: -0.08, s: 0.94, m: 0, t: 0, e: 1 }, { x: 2, y: 2, r: 0.04, s: 0.92, m: -0.8, t: 3, e: 0.7 }, { x: -2, y: 7, r: 0, s: 1.26, m: 1.6, t: -3, e: 1.3 }]);

  /* gown, bandage, drip stand: checked himself back in */
  function outpatient(p, o) {
    const skin = '#93a383', gown = '#c9cfc0', b = o.b, n = mottle(5, 2, 0.6);
    // the drip stand he leans on
    const pole = k => { p.limb(78, 12, 78, 106, 1.7 * k, 1.7 * k, '#98a29e', { bevel: 2, sheen: 0.6 }); p.mirror(78, () => p.tube([[78, 102], [78 - 8 * k, 107], [78 - 13 * k, 109]], 1.8 * k, 1.5 * k, '#5d5b66', { bevel: 1 })); p.tube([[68, 17], [73, 11], [78, 13], [84, 11], [88, 17]], 1.5, 1.3, '#98a29e', { bevel: 1 }); };
    const bag = r => p.with({ rot: r, ox: 88, oy: 16 }, () => { p.blob([[82, 20], [88, 17], [94, 20], [95, 36], [88, 43], [82, 36]], '#a8b83c', { bevel: 5, sheen: 0.9 }); p.poly([[84, 26], [92, 26], [92, 32], [84, 32]], '#ece4c8', { bevel: 1 }); p.glow(88, 38, 0.5, '#d8f060', 7); });
    if (!o.hit) { p.with({ rot: o.pr, ox: 78, oy: 108 }, () => { pole(1); bag(o.bg); }); p.tube([[88 - o.bg * 26, 43], [90, 58], [80, 62], o.haR], 1.1, 1, '#c8d468', { bevel: 1 }); }
    // legs, one of them on loan
    joint(p, [52, 78], [55, 92], [52, 104], 4.6, 3.4, 3, skin, { bevel: 3, dark: 0.2 }); p.blob([[47, 106], [54, 102], [62, 106], [61, 110], [47, 110]], '#6d8296', { bevel: 3, dark: 0.1 }); joint(p, [36, 78], [31 + o.l, 92], [34 + o.l, 104], 5, 3.8, 3.2, skin, { bevel: 3, tex: n }); p.blob([[25 + o.l, 110], [25 + o.l, 106], [33 + o.l, 103], [38 + o.l, 106], [38 + o.l, 110]], '#8ba0b4', { bevel: 3 }); p.ellipse(27 + o.l, 106, 2.4, 2, '#e8e0c8', { bevel: 1 });
    const armR = () => { joint(p, [60, 46 + b], o.elR, o.haR, 5, 3.6, 3, skin, { bevel: 3, dark: 0.15, tex: n }); hand(p, o.haR[0], o.haR[1], o.raR, 0.85, skin, { curl: 0.7, claws: '#4a4030', clawLen: 2 }); }; if (!o.hit) armR();
    // gown: tied at the back, which is the side you have been spared
    p.poly([[30, 42 + b], [46, 37 + b], [62, 42 + b], [63, 60 + b], [66, 78], ...hem(66, 88, 24, 90, 6, 4, 4), [27, 74], [30, 58 + b]], gown, { bevel: 8, tex: (x, y) => ((x % 7 === 3 && y % 7 === 3) ? -1.2 : 0) + n(x, y) * 0.3 });
    strokes(p, [[[38, 58 + b], [34, 86]], [[47, 60 + b], [46, 88]], [[56, 58 + b], [59, 86]]], 1.4, '#7c8a80'); p.blob([[40, 60 + b], [52, 58 + b], [56, 68 + b], [47, 74 + b], [39, 69 + b]], '#8a9a34', opt(CLIP, { alpha: 0.55 })); dots(p, [[36, 78, 3.4, 2.4], [57, 80, 2]], '#8c2c28');
    p.poly([[38, 39 + b], [47, 46 + b], [56, 39 + b], [47, 41 + b]], '#7c8a80', { bevel: 1 });
    // or swung, wheels first, with the dose still going in
    if (o.hit) { p.with({ x: 85 - 88, y: 78 - 16 }, () => bag(0.12)); p.tube([[82, 105], [74, 106], [69, 94], [66, 72]], 1.1, 1, '#c8d468', { bevel: 1 }); p.with({ x: 52 - 78, y: 57 - 60, rot: 2.2, ox: 78, oy: 60 }, () => pole(1.35)); armR(); }
    // near arm with a wristband
    joint(p, [33, 47 + b], o.elL, o.haL, 5.6, 4, 3.4, skin, { bevel: 4, tex: n }); hand(p, o.haL[0], o.haL[1], o.raL, 1, skin, { spread: o.hit ? 0.3 : 0.45, curl: o.hit ? 0.7 : 0, hook: 1, claws: '#4a4030', clawLen: o.hit ? 2 : 3 }); { const a = Math.atan2(o.haL[1] - o.elL[1], o.haL[0] - o.elL[0]); p.with({ x: o.haL[0] - Math.cos(a) * 4, y: o.haL[1] - Math.sin(a) * 4, rot: a }, () => p.rect(-1.6, -4.4, 3.4, 8.8, '#f2e8d0', { bevel: 1 })); }
    p.with({ x: o.hx, y: o.hy + b, rot: o.tilt, ox: 46, oy: 34 }, () => {
      p.blob([[37, 32], [46, 30], [56, 32], [54, 40 + o.j], [47, 43 + o.j], [39, 40 + o.j]], skin, { bevel: 3, dark: 0.2 }); p.blob([[39, 32], [53, 32], [52, 38 + o.j], [46, 40.4 + o.j], [41, 38 + o.j]], HOLE, FLAT); teeth(p, [41, 38 + o.j], [46, 41 + o.j], [51, 38 + o.j], 4, -3, '#d8cc94'); if (o.j > 3) p.blob([[43, 36], [50, 36], [49, 43 + o.j], [46, 45 + o.j], [44, 42 + o.j]], '#8a9a34', { bevel: 2, sheen: 1 });
      p.blob([[33, 22], [36, 12], [46, 8], [57, 12], [60, 22], [57, 31], [50, 35], [41, 35], [35, 30]], skin, { bevel: 8, tex: n, light: 0.08 }); teeth(p, [40, 34], [46, 36], [53, 34], 6, 3, '#e6dcb4', { vary: 0.5 });
      // bandage round one eye, the other doing the work of two
      p.blob([[32, 20], [35, 11], [46, 7], [57, 10], [60, 16], [48, 19], [44, 27], [34, 29]], '#e2dac0', { bevel: 4, tex: cloth2 }); strokes(p, [[[34, 14], [46, 13], [58, 13]], [[33, 19], [42, 19], [50, 17]], [[33, 24], [44, 24]]], 1, '#9a8f74'); dots(p, [[38, 22, 3, 3.4]], '#9a2c28', { clip: true });
      p.tube([[57, 28], [64, 32], [63, 40]], 1.6, 1.2, '#e2dac0', { bevel: 1 }); p.ellipse(52, 24, 5.4, 5.6, '#5a6a50', { bevel: 2 }); p.ellipse(52, 24, 4.4, 4.6, '#efe8c8', { bevel: 3, sheen: 0.6 }); strokes(p, [[[48.4, 22], [51, 24]], [[55.6, 26], [53, 25]]], 0.8, '#b04038'); p.glow(52 + o.lx, 24.6, 1.5, '#e8f060', 6); p.ellipse(52 + o.lx, 24.6, 0.8, 1.1, DARK, FLAT); p.poly([[45.4, 28], [48, 28], [46.6, 31.6]], HOLE, FLAT);
    });
  }
  const cloth2 = (x, y) => tex(8)(x, y) * 0.25;
  def('pesthouse_outpatient', 100, 111, 1.0, outpatient, [
    { b: 0, l: 0, pr: 0, bg: 0.06, elL: [22, 60], haL: [20, 74], raL: 1.7, elR: [70, 58], haR: [77, 52], raR: -0.6, hx: 0, hy: 0, tilt: -0.12, j: 0, lx: 0 },
    { b: 1, l: -1, pr: 0.02, bg: -0.12, elL: [20, 61], haL: [18, 76], raL: 1.75, elR: [70, 59], haR: [77, 54], raR: -0.6, hx: 1, hy: 1, tilt: -0.02, j: 1, lx: 0.6 },
    { b: 2, l: 2, hit: 1, elL: [21, 58], haL: [27, 41], raL: -0.5, elR: [73, 63], haR: [62, 68], raR: -2.6, hx: 2, hy: 1, tilt: 0.12, j: 6, lx: -1.4 }]);

  /* most of him is forearm. The rest is apron */
  function orderly(p, o) {
    const skin = '#c49a86', ap = '#dcd8c4', shirt = '#5f7f74', b = o.b, n = mottle(7, 2, 0.5);
    for (const s of [-1, 1]) { p.poly([[56 + s * 4, 84], [56 + s * 24, 82], [56 + s * 24, 108], [56 + s * 6, 108]], '#3c4450', { bevel: 5, dark: s > 0 ? 0.2 : 0 }); p.blob([[56 + s * 4, 114], [56 + s * 5, 106], [56 + s * 18, 104], [56 + s * 29, 109], [56 + s * 29, 114]], '#2a2430', { bevel: 4, sheen: 0.5 }); }
    const arm = (sh, el, ha, k) => { p.blob([[sh[0] - 9, sh[1] - 7], [sh[0] + 9, sh[1] - 7], [el[0] + 10, el[1] - 2], [el[0] - 10, el[1] - 2]], shirt, { bevel: 7, dark: k }); p.limb(el[0], el[1], ha[0], ha[1], 10.5, 7.6, skin, { bevel: 7, tex: n, dark: k }); const a = Math.atan2(ha[1] - el[1], ha[0] - el[0]); p.with({ x: el[0], y: el[1], rot: a }, () => { p.rect(-5, -10.4, 6, 20.8, shirt, { bevel: 3, light: 0.12, dark: k }); strokes(p, [[[10, -6], [15, -2], [13, 4]], [[14, 5], [20, 2]]], 1.2, '#8a5a50', { clip: true }); }); };
    // bedpan arm behind, for reach
    arm([82, 44 + b], o.elR, o.haR, 0.18);
    p.with({ x: o.haR[0], y: o.haR[1], rot: o.pan, sx: o.open ? 1 : 0.86, sy: o.open ? 1 : 0.86 }, () => { p.limb(0, 0, 10, 0, 3, 3, '#aab4b4', { bevel: 2, sheen: 0.8 }); p.ellipse(25, 0, 17, 13, '#c8d0ce', { bevel: 6, sheen: 1 }); p.ellipse(25, 0, 11.4, 8, '#7c8a80', { bevel: 3 }); p.ellipse(26, 1, 8, 5, '#98a034', { bevel: 1, sheen: 1 }); p.poly([[16, -6], [20, -9], [22, -4]], '#8a9694', { bevel: 1 }); if (!o.open) { p.ellipse(-3, 0, 7.4, 10.4, '#7a5044', { bevel: 1 }); p.with({ x: -1, sx: 0.95, sy: 1.95 }, () => K.grip(p, 0, 0, 1.57, 1, skin, { dark: -0.14 })); } else { p.ellipse(0, 0, 7, 6.6, skin, { bevel: 4 }); strokes(p, [[[3, -5], [4, -1]], [[3, 0], [4, 4]]], 1.2, '#8a5a50'); } });
    // the bulk
    p.blob([[30, 36 + b], [56, 30 + b], [82, 36 + b], [90, 56 + b], [84, 88], [56, 92], [28, 88], [22, 56 + b]], shirt, { bevel: 13, tex: n });
    p.poly([[40, 42 + b], [72, 42 + b], [80, 60 + b], [82, 98], ...hem(80, 104, 32, 104, 5, 3, 6), [30, 98], [32, 60 + b]], ap, { bevel: 8, tex: n }); p.tube([[41, 44 + b], [44, 34 + b]], 2.4, 2, ap, { bevel: 1 }); p.tube([[71, 44 + b], [68, 34 + b]], 2.4, 2, ap, { bevel: 1 }); p.line([[28, 68 + b], [84, 68 + b]], 3, '#a8a48c', { clip: true });
    p.blob([[42, 52 + b], [52, 48 + b], [62, 54 + b], [58, 64 + b], [46, 64 + b]], '#9a2c28', opt(CLIP, { alpha: 0.85 })); strokes(p, [[[46, 62 + b], [45, 76]], [[53, 64 + b], [54, 84]], [[59, 62 + b], [60, 70]]], 2, '#9a2c28'); stamp(p, [[70, 82, 0.2, 1]], c => { c.ellipse(0, 0, 5, 5.6, 0, 0, 7); for (let i = 0; i < 4; i++) { c.moveTo(-4 + i * 2.6, -4); c.rect(-4.6 + i * 2.5, -13, 1.9, 9); } }, '#9a2c28', opt(CLIP, { alpha: 0.85 }));
    // keys, scissors
    ring(p, 34, 76, 4, 4, 1.4, '#c8a850'); strokes(p, [[[33, 80], [31, 90]], [[35, 80], [36, 91]]], 2, '#c8a850', { bevel: 1, clip: false });
    arm([30, 44 + b], o.elL, o.haL, 0); hand(p, o.haL[0], o.haL[1], o.raL, 1.7, skin, { spread: o.open || 0.4, curl: o.open ? 0 : 0.7, width: 2.8 });
    // head: low, bald, muzzled by regulation
    p.with({ x: o.hx, y: o.hy + b, ox: 56, oy: 30, rot: o.tilt }, () => {
      p.blob([[42, 22], [44, 10], [56, 5], [68, 10], [70, 22], [67, 33], [56, 38], [45, 33]], skin, { bevel: 8, tex: n, light: 0.06 }); p.ellipse(41, 23, 3, 4.6, skin, { bevel: 2 }); p.ellipse(71, 23, 3, 4.6, skin, { bevel: 2, dark: 0.2 }); strokes(p, [[[48, 11], [55, 9], [62, 11]], [[49, 14.4], [56, 13], [63, 14.4]]], 1, '#8a5a50');
      p.poly([[45, 24], [56, 22], [67, 24], [66, 35], [56, 41], [46, 35]], '#6a4a34', { bevel: 4 }); strokes(p, [[[43, 25], [47, 27]], [[69, 25], [65, 27]], [[56, 23], [56, 39]]], 2, '#3a2418', { clip: true }); dots(p, [[51, 30, 1], [51, 34, 1], [61, 30, 1], [61, 34, 1], [54, 32, 1], [58, 32, 1]], HOLE); polys(p, [[[46, 17], [55, 20.4], [55, 22.6], [46, 20.4]], [[66, 17], [57, 20.4], [57, 22.6], [66, 20.4]]], '#5a3028', { clip: true });
      p.glow(50.6, 21.4, 1.3 * o.e, '#f0e880', 5); p.glow(61.4, 21.4, 1.3 * o.e, '#f0e880', 5); });
  }
  def('pesthouse_orderly', 118, 115, 1.12, orderly, [
    { b: 0, elL: [18, 62], haL: [18, 82], raL: 1.6, elR: [97, 57], haR: [98, 77], pan: 1.5, hx: 0, hy: 0, tilt: 0, e: 1 }, { b: 1, elL: [17, 63], haL: [18, 84], raL: 1.5, elR: [98, 58], haR: [98, 78], pan: 1.62, hx: 0, hy: 1, tilt: 0.05, e: 0.7 },
    { b: 2, elL: [15, 60], haL: [22, 76], raL: 0.6, open: 0.9, elR: [104, 56], haR: [98, 43], pan: -1.9, hx: -2, hy: 3, tilt: -0.1, e: 1.4 }]);

  /* the beak is stuffed with lavender. It is not helping */
  function doctor(p, o) {
    const coat = '#3a3548', lea = '#241d2c', mask = '#d2c099', b = o.b, n = tex(9, 0.4);
    // coat: a black bell, with something stirring at the hem
    p.poly([[40, 40 + b], [62, 40 + b], [76, 70], [84, 104], ...hem(84, 108, 18, 108, 8, 5, 5), [20, 102], [28, 70]], coat, { bevel: 11, tex: n }); strokes(p, [[[40, 62], [30, 106]], [[48, 64], [44, 108]], [[60, 62], [70, 106]]], 2, '#1b1524'); strokes(p, [[[43, 60], [35, 106]], [[64, 64], [76, 104]]], 1, '#6a6480');
    p.blob([[30, 40 + b], [51, 32 + b], [73, 40 + b], [82, 58 + b], [72, 66 + b], [51, 62 + b], [30, 66 + b], [20, 58 + b]], lea, { bevel: 8, sheen: 0.3 }); strokes(p, [[[36, 44 + b], [30, 62 + b]], [[66, 44 + b], [73, 62 + b]]], 1, '#5a5068');
    // bandolier of little bottles
    p.line([[36, 62 + b], [66, 84 + b]], 5, '#6a4428', { bevel: 1, clip: true }); for (const [i, c] of [[0, '#7ac04a'], [1, '#c84a3a'], [2, '#d8b83c'], [3, '#5a9ac0']].values()) { const x = 40 + i * 7.4, y = 65 + i * 5.4 + b; p.rect(x - 2, y - 4, 5, 8, c, { bevel: 2, sheen: 0.9 }); p.rect(x - 1, y - 6, 3, 2, '#c8a878', FLAT); }
    // left arm: a smoking pomander on a chain
    joint(p, [32, 48 + b], o.elL, o.haL, 6.4, 5.4, 5, coat, { bevel: 5, tex: n }); p.ellipse(o.haL[0], o.haL[1], 4.6, 4.6, '#6a4428', { bevel: 3 }); p.line([o.haL, [o.haL[0] + o.sw, o.haL[1] + 16]], 1.2, '#c0a050'); p.ellipse(o.haL[0] + o.sw, o.haL[1] + 21, 6, 6, '#c09a40', { bevel: 4, sheen: 1 }); dots(p, [[-2, 0], [2, 0], [0, -2.6], [0, 2.6]].map(q => [o.haL[0] + o.sw + q[0], o.haL[1] + 21 + q[1], 1]), HOLE); p.glow(o.haL[0] + o.sw, o.haL[1] + 21, 1, '#c8f060', 11);
    for (const [i, r] of [5, 4, 2.6].entries()) p.ellipse(o.haL[0] + o.sw * 0.4 - 5 - i * 5, o.haL[1] + 10 - i * 8 - o.puff, r, r * 0.8, '#a8b878', { bevel: 2, edge: false });
    // right arm: a syringe meant for cattle
    const sy = o.haR; joint(p, [70, 48 + b], o.elR, sy, 6.4, 5.4, 5, coat, { bevel: 5, tex: n, dark: 0.2 }); p.with({ x: sy[0], y: sy[1], rot: o.raR }, () => { p.limb(-16, 0, -4, 0, 1.6, 1.6, '#98a0a4', { bevel: 1 }); p.rect(-18, -5, 3, 10, '#98a0a4', { bevel: 1, sheen: 0.8 }); p.rect(-4, -5.6, 26, 11.2, '#a8c8b0', { bevel: 4, sheen: 0.9 }); p.rect(4 + o.push, -4, 17 - o.push, 8, '#8ab830', { bevel: 2, sheen: 0.8 }); p.rect(-6, -6.4, 4, 12.8, '#c0a050', { bevel: 1, sheen: 0.8 }); p.rect(21, -6, 3, 12, '#c0a050', { bevel: 1, sheen: 0.8 }); p.limb(24, 0, 41, 0, 1.4, 0.6, '#d8e0e0', { bevel: 1 }); if (o.push > 4) p.glow(43, 0, 1.4, '#c8f060', 7); p.ellipse(0, 1, 5.2, 5.2, '#6a4428', { bevel: 3 }); });
    p.with({ x: o.hx, y: o.hy + b, ox: 51, oy: 34, rot: o.tilt }, () => {
      p.blob([[37, 22], [51, 17], [65, 22], [66, 36], [51, 44], [36, 36]], lea, { bevel: 7, sheen: 0.4 });
      // the beak, coming straight at us and a little to the left
      p.blob([[39, 21], [51, 18], [63, 21], [62, 32], [54, 38], [48, 38], [40, 32]], mask, { bevel: 5, tex: n }); p.poly([[42, 27], [58, 27], [52, 45], [40, 62 + o.bk], [37, 62 + o.bk], [40, 44]], mask, { bevel: 5, tex: n }); strokes(p, [[[52, 29], [47, 44], [39, 60 + o.bk]]], 1.2, '#6a5638'); strokes(p, [[[43, 33], [48, 34]], [[43, 38], [47, 39]], [[42, 43], [45, 44]]], 1, '#8a7450'); dots(p, [[55, 32, 1], [53, 36, 1], [51, 40, 1]], '#6a5638');
      for (const x of [43, 60]) { p.ellipse(x, 25, 5.2, 5.2, '#b08a3c', { bevel: 2, sheen: 1 }); p.ellipse(x, 25, 3.8, 3.8, '#1c2c1c', FLAT); p.glow(x, 25, 2.3 * o.e, '#b8f050', 8); }
      p.ellipse(51, 14, 28, 5.4, lea, { bevel: 3, sheen: 0.3 }); p.poly([[38, 13], [40, -1], [62, -1], [64, 13]], '#2c2438', { bevel: 5, sheen: 0.3 }); p.rect(38, 8, 26, 4, '#7a2c30', { bevel: 1, clip: true });
    });
  }
  def('pesthouse_doctor', 112, 114, 1.12, (p, o) => p.with({ x: 5, y: 3 }, () => doctor(p, o)), [
    { b: 0, elL: [22, 62], haL: [18, 70], sw: 0, puff: 0, elR: [80, 62], haR: [82, 72], raR: -0.9, push: 0, hx: 0, hy: 0, tilt: 0, bk: 0, e: 1 }, { b: 1, elL: [22, 63], haL: [18, 71], sw: 3, puff: 4, elR: [80, 63], haR: [82, 74], raR: -0.8, push: 0, hx: 0, hy: 1, tilt: -0.06, bk: 1, e: 0.75 },
    { b: 2, elL: [18, 58], haL: [12, 62], sw: -5, puff: 2, elR: [80, 58], haR: [66, 68], raR: 2.5, push: 7, hx: -2, hy: 4, tilt: 0.12, bk: 5, e: 1.3 }]);

  /* starch, keys and bedside manner: in that order */
  function matron(p, o) {
    const dress = '#4f6a78', ap = '#e6e2d0', skin = '#a9b590', cap = '#f0ecdc', b = o.b, n = mottle(4, 2, 0.5), cl = tex(12, 0.25), RED = '#b02c2c';
    // skirts like a church bell. Small feet of other people show underneath
    for (const [x, c] of [[36, 0], [50, 1], [104, 1], [118, 0]]) { p.limb(x, 134, x, 146, 2.6, 2.2, '#93a383', { bevel: 2, dark: c * 0.2 }); p.ellipse(x - 1, 147, 4.6, 2.4, '#93a383', { bevel: 1 }); }
    p.poly([[56, 70 + b], [98, 70 + b], [122, 104], [132, 138], ...hem(133, 142, 21, 142, 11, 4, 8), [22, 138], [32, 104]], dress, { bevel: 16, tex: n }); strokes(p, [[[46, 92], [32, 140]], [[104, 90], [122, 140]], [[112, 92], [128, 130]], [[40, 92], [26, 134]]], 2, '#26343e');
    p.poly([[58, 72 + b], [96, 72 + b], [106, 108], [110, 134], ...hem(110, 138, 44, 138, 6, 3, 9), [44, 134], [48, 108]], ap, { bevel: 9, tex: cl }); strokes(p, [[[62, 82], [54, 136]], [[77, 84], [77, 138]], [[92, 82], [100, 136]]], 1.6, '#a8a68e');
    p.blob([[56, 112], [66, 104], [82, 108], [94, 118], [86, 128], [66, 126]], '#96302a', opt(CLIP, { alpha: 0.75 })); strokes(p, [[[64, 122], [63, 134]], [[74, 126], [74, 137]], [[86, 124], [87, 133]]], 2.4, '#96302a'); stamp(p, [[62, 96, -0.3, 1], [96, 100, 0.4, 0.9]], c => { c.ellipse(0, 0, 4.6, 5, 0, 0, 7); for (let i = 0; i < 4; i++) c.rect(-4.2 + i * 2.3, -12, 1.7, 9); }, '#96302a', opt(CLIP, { alpha: 0.7 }));
    // far arm: the syringe
    const syr = () => { joint(p, [106, 60 + b], o.elR, o.haR, 11, 8, 6.6, dress, { bevel: 7, tex: n, dark: 0.15 }); p.with({ x: o.haR[0], y: o.haR[1], rot: o.raR }, () => {
      p.rect(-30, -8, 4, 16, '#a0a8ac', { bevel: 2, sheen: 0.8 }); p.limb(-28, 0, -8, 0, 2.2, 2.2, '#a0a8ac', { bevel: 2 }); p.rect(-8, -8.6, 42, 17.2, '#b8d4c0', { bevel: 6, sheen: 1 }); p.rect(4 + o.push, -6.4, 29 - o.push, 12.8, '#8cbc2c', { bevel: 3, sheen: 0.9 }); for (let i = 0; i < 5; i++) p.rect(4 + i * 6, -8, 1, 5, '#3a4a40', FLAT); p.rect(-11, -10, 5, 20, '#c8a448', { bevel: 2, sheen: 1 }); p.rect(33, -9, 5, 18, '#c8a448', { bevel: 2, sheen: 1 }); p.limb(38, 0, 62, 0, 2, 0.8, '#e0e8e8', { bevel: 1, sheen: 1 }); p.glow(63, 0, o.push > 4 ? 2.4 : 1.2, '#c8f060', o.push > 4 ? 14 : 6);
      if (o.push > 4) K.grip(p, 0, 0, 1.57, 1.5, skin); else hand(p, -6, 5, -0.5, 1.4, skin, { curl: 0.8, claws: '#8c2c2c', clawLen: 3 }); }); }; if (o.push < 5) syr();
    // bodice, bib, watch, keys
    p.blob([[48, 56 + b], [62, 46 + b], [77, 44 + b], [92, 46 + b], [106, 56 + b], [104, 72 + b], [94, 80 + b], [60, 80 + b], [50, 72 + b]], dress, { bevel: 11, tex: n }); p.poly([[62, 52 + b], [92, 52 + b], [95, 78 + b], [59, 78 + b]], ap, { bevel: 5, tex: cl }); p.rect(53, 76 + b, 48, 6, '#c9c5ae', { bevel: 2, clip: true }); rects(p, [[74, 56 + b, 6, 16], [69, 61 + b, 16, 6]], RED, { clip: true });
    p.line([[61, 56 + b], [61, 63 + b]], 1.4, '#c8a448'); p.ellipse(61, 66 + b, 4, 4, '#f0e8d0', { bevel: 1 }); ring(p, 61, 66 + b, 4, 4, 1.4, '#c8a448'); if (o.push > 4) syr(); else ring(p, 100, 86 + b, 6, 6, 1.8, '#c8a448', { sheen: 0.6 }); if (o.push < 5) for (const [x, l] of [[96, 14], [100, 17], [105, 13]]) { p.limb(x, 92 + b, x, 92 + l + b, 1.2, 1.2, '#c8a448', { bevel: 1, sheen: 0.8 }); p.rect(x, 89 + l + b, 4, 3, '#c8a448', { bevel: 1 }); }
    // near arm, palm up: come along now
    joint(p, [48, 60 + b], o.elL, o.haL, 11.6, 8.4, 7, dress, { bevel: 7, tex: n }); { const a = Math.atan2(o.haL[1] - o.elL[1], o.haL[0] - o.elL[0]); p.with({ x: o.haL[0], y: o.haL[1], rot: a }, () => p.rect(-6, -8.6, 7, 17.2, cap, { bevel: 3 })); } hand(p, o.haL[0], o.haL[1], o.raL, 2, skin, { spread: o.open, claws: '#8c2c2c', clawLen: 4.4, hook: 1, len: 1.15 });
    // head
    p.with({ x: o.hx, y: o.hy + b, ox: 77, oy: 44, rot: o.tilt }, () => {
      p.poly([[62, 44], [77, 40], [92, 44], [90, 53], [77, 57], [64, 53]], cap, { bevel: 3 });
      // the cornette: two white sails
      p.poly([[77, 6], [54, 10], [26, 4], [18, 14], [40, 22], [56, 34], [77, 26]], cap, { bevel: 6, tex: cl }); p.poly([[77, 6], [100, 10], [128, 4], [136, 14], [114, 22], [98, 34], [77, 26]], cap, { bevel: 6, tex: cl, dark: 0.12 }); strokes(p, [[[74, 14], [50, 14], [24, 10]], [[70, 22], [52, 20], [34, 16]], [[80, 14], [104, 14], [130, 10]], [[84, 22], [102, 20], [120, 16]]], 1.2, '#b0ac98');
      p.blob([[62, 28], [66, 17], [77, 13], [88, 17], [92, 28], [89, 42], [82, 50], [72, 50], [65, 42]], skin, { bevel: 8, tex: n, light: 0.06 }); p.poly([[62, 25], [67, 14], [77, 11], [87, 14], [92, 25], [84, 20], [77, 19], [70, 20]], cap, { bevel: 3 }); rects(p, [[75.4, 11, 3.2, 8], [73, 13.4, 8, 3.2]], RED);
      // sunk eyes, no brows, and a smile somebody has had to help with
      p.blob([[64, 28], [69, 25], [74, 28], [73, 33], [66, 33]], HOLE, FLAT); p.blob([[90, 28], [85, 25], [80, 28], [81, 33], [88, 33]], HOLE, FLAT); p.glow(69.4, 29.6, 2 * o.e, '#d8f070', 9); p.glow(84.6, 29.6, 2 * o.e, '#d8f070', 9); strokes(p, [[[65, 35], [69, 36.4], [73, 35]], [[81, 35], [85, 36.4], [89, 35]]], 1, '#6a7458', { clip: true }); p.poly([[77, 31], [79.4, 38], [74.6, 38]], '#6a7458', opt(CLIP, { dark: 0.2 }));
      const m = o.m; p.part(HOLE, c => { c.moveTo(65, 39); c.quadraticCurveTo(77, 46, 89, 39); c.quadraticCurveTo(77, 47 + m * 2, 65, 39); }, FLAT); teeth(p, [67, 40.6], [77, 45], [87, 40.6], 9, 3 + m * 0.2, '#ece2bc', { blunt: 1 }); strokes(p, [[[64, 37], [66.4, 41.4]], [[67.6, 38.6], [69, 43.4]], [[90, 37], [87.6, 41.4]], [[86.4, 38.6], [85, 43.4]]], 1.1, '#6a2028');
    });
  }
  def('pesthouse_matron', 160, 150, 1.28, (p, o) => p.with({ x: 3, y: 1 }, () => matron(p, o)), [
    { b: 0, elL: [32, 78], haL: [26, 98], raL: 1.7, open: 0.5, elR: [118, 78], haR: [122, 92], raR: -1.2, push: 0, hx: 0, hy: 0, tilt: 0, e: 1, m: 0 }, { b: 1, elL: [31, 79], haL: [24, 99], raL: 1.55, open: 0.7, elR: [119, 79], haR: [123, 94], raR: -1.12, push: 0, hx: 0, hy: 1, tilt: 0.06, e: 0.75, m: 0.5 },
    { b: 3, elL: [29, 87], haL: [20, 70], raL: -1.68, open: 0.95, elR: [122, 70], haR: [104, 90], raR: 2.55, push: 12, hx: -3, hy: 5, tilt: -0.09, e: 1.4, m: 4 }]);

  /* =====================================================================================
     9. The Humming Tombs
     ===================================================================================== */
  const HONEY = '#f09a18', WAX = '#ecc878', AMBER = '#ffb52e';
  const drip = (p, x, y, l, w, c) => { p.limb(x, y, x, y + l, w, w * 0.65, c || HONEY, { bevel: 2, sheen: 1 }); p.ellipse(x, y + l, w * 1.2, w * 1.6, c || HONEY, { bevel: 2, sheen: 1, edge: false }); };
  /* a small working bee, for company */
  const drone = (p, x, y, s, f) => { p.ellipse(x - s, y - 3 * s, 3 * s, 1.5 * s, '#f4efd8', { bevel: 1, rot: f ? 0.7 : -0.3 }); p.ellipse(x + 1.6 * s, y - 3 * s, 2.6 * s, 1.4 * s, '#dcd8c8', { bevel: 1, rot: f ? -0.6 : 0.4 }); p.ellipse(x, y, 3.2 * s, 2.3 * s, '#ecb424', { bevel: 2 }); p.rect(x - 1.4 * s, y - 2.3 * s, 1 * s, 4.6 * s, '#2a1810', { bevel: 0, clip: true }); p.rect(x + 0.8 * s, y - 2.3 * s, 1 * s, 4.6 * s, '#2a1810', { bevel: 0, clip: true }); };
  const bands = (p, cx, cy, rx, ry, list, c) => p.part(c, g => { g.lineWidth = list[0][2] || 5; for (const [y, k] of list) { g.moveTo(cx - rx * k, y); g.quadraticCurveTo(cx, y + 6, cx + rx * k, y); } g.stroke(); return 'stroked'; }, opt(CLIP, { bevel: 2 }));

  /* front on, all eyes, mid-hover */
  function bee(p, o) {
    const F = '#e8ac20', D = '#35201a', n = mottle(13, 2, 0.7), b = o.b;
    for (const s of [-1, 1]) p.with({ sx: s, ox: 56 }, () => { p.with({ x: 0, y: b, rot: o.w, ox: 66, oy: 34 }, () => { p.blob([[64, 34], [78, 16], [98, 8], [109, 14], [106, 26], [88, 36], [70, 38]], '#e6e2cc', { bevel: 3, sheen: 0.6, dark: s < 0 ? 0 : 0.1 }); strokes(p, [[[66, 34], [84, 22], [104, 13]], [[72, 35], [90, 29], [105, 23]], [[84, 22], [88, 34]]], 1, '#9a8c68'); p.blob([[66, 38], [82, 36], [96, 38], [96, 47], [84, 49], [70, 44]], '#d8d4bc', { bevel: 3, sheen: 0.6 }); }); });
    // abdomen swung underneath, sting first
    p.with({ x: o.ax, y: b + o.ay, rot: o.ar, ox: 56, oy: 50, sx: o.as || 1, sy: o.as || 1 }, () => { const q = o.sg || 0; p.poly([[52.6 - q * 0.4, 83], [59.4 + q * 0.4, 83], [56, 99 + q]], '#1c1216', { bevel: 1, sheen: 0.8 }); p.glow(56, 97 + q, 0.9 + q * 0.1, '#d8f060', 5 + q * 0.5); p.blob([[40, 52], [56, 46], [72, 52], [74, 66], [66, 80], [56, 87], [46, 80], [38, 66]], F, { bevel: 11, tex: n }); bands(p, 56, 0, 18, 0, [[60, 1, 5.4], [70, 0.95], [79, 0.7]], D); });
    for (const s of [-1, 1]) for (const [k, q] of [[0, o.l], [1, 0], [2, -o.l]]) p.tube([[56 + s * 12, 46 + k * 4 + b], [56 + s * (24 + k * 2), 50 + k * 8 + b + q], [56 + s * (20 + k * 2), 62 + k * 7 + b + q], [56 + s * (25 + k), 68 + k * 7 + b + q]], 2.6, 1.2, D, { bevel: 2, dark: s > 0 ? 0.2 : 0 });
    shag(p, 56, 40 + b, 22, 17, 17, 0.15, F, { bevel: 8, tex: n }, 6);
    p.with({ x: o.hx, y: o.hy + b, ox: 56, oy: 34, sx: o.s, sy: o.s }, () => {
      p.tube([[48, 20], [44, 8], [34, 4]], 1.8, 1.4, D, { bevel: 1 }); p.tube([[64, 20], [68, 8], [78, 4]], 1.8, 1.4, D, { bevel: 1 });
      p.blob([[38, 30], [44, 18], [56, 15], [68, 18], [74, 30], [68, 44], [56, 49], [44, 44]], D, { bevel: 7, tex: n }); shag(p, 56, 20, 12, 7, 9, 0.24, F, { bevel: 4, tex: n }, 3);
      for (const s of [-1, 1]) { p.blob([[56 + s * 7, 22], [56 + s * 15, 19], [56 + s * 20, 29], [56 + s * 16, 40], [56 + s * 9, 36]], '#7c1c24', { bevel: 6, sheen: 1, tex: (x, y) => ((x + (y & 1)) % 2 ? 0.3 : -0.3) }); p.glow(56 + s * 13, 28, 1.6 * o.e, '#ffd070', 7); }
      p.poly([[50, 36], [62, 36], [60, 44], [52, 44]], '#c89a4a', { bevel: 3 }); for (const s of [-1, 1]) p.poly([[56 + s * 2, 42], [56 + s * 9, 40], [56 + s * (9 - o.j), 49], [56 + s * (2 - o.j * 0.3), 53 + o.j * 0.4]], '#1c1216', { bevel: 2, sheen: 0.8 }); if (o.j < 0) p.blob([[53, 43], [59, 43], [58, 50], [54, 50]], '#a83038', { bevel: 1 });
    });
  }
  def('apiary_bee', 112, 104, 0.8, bee, [{ b: 0, w: -0.12, ax: 0, ay: 0, ar: 0.06, l: 0, hx: 0, hy: 0, s: 1, e: 1, j: 2 }, { b: 2, w: 0.3, ax: 0, ay: -2, ar: -0.05, l: 2, hx: 0, hy: 1, s: 1, e: 0.8, j: 1 }, { b: 0, w: -0.1, ax: -2, ay: -9, ar: 0.56, as: 1.24, sg: 6, l: -7, hx: 3, hy: 3, s: 1.08, e: 1.5, j: -4 }]);

  /* the veil is for the bees' protection now */
  function keeper(p, o) {
    const suit = '#cdbf98', b = o.b, n = tex(14, 0.35);
    for (const s of [-1, 1]) { p.poly([[50 + s * 3, 74], [50 + s * 17, 72], [50 + s * 18, 102], [50 + s * 5, 103]], suit, { bevel: 5, tex: n, dark: s > 0 ? 0.2 : 0 }); p.blob([[50 + s * 3, 110], [50 + s * 4, 101], [50 + s * 14, 100], [50 + s * 22, 106], [50 + s * 22, 110]], '#5f3c26', { bevel: 3 }); p.line([[50 + s * 4, 96], [50 + s * 18, 96]], 2, '#7a6a48', { clip: true }); }
    // smoker arm
    const smoker = () => { joint(p, [66, 46 + b], o.elR, o.haR, 6.4, 5.4, 4.6, suit, { bevel: 5, tex: n, dark: 0.15 }); p.with({ x: o.haR[0], y: o.haR[1], rot: o.rr, sx: o.puff ? -1.15 : 1, sy: o.puff ? 1.15 : 1 }, () => { p.poly([[-9, 2], [-3, -7], [4, -7], [2, 9], [-6, 11]], '#6f3c28', { bevel: 3, tex: n }); strokes(p, [[[-6, 0], [2, -3]], [[-7, 4], [2, 1]], [[-6, 8], [1, 5]]], 1, '#3a1c14'); p.poly([[4, -9], [16, -9], [16, 9], [4, 9]], '#a8b0b4', { bevel: 5, sheen: 0.8 }); p.poly([[5, -9], [15, -9], [22, -18], [18, -20]], '#8a9296', { bevel: 3, sheen: 0.8 }); p.glow(10, 5, 1.6, '#ff8a30', 7); hand(p, -4, 3, 0.4, 0.95, '#d8b050', { curl: 0.7, width: 3 }); }); }; if (!o.puff) smoker();
    if (!o.puff) { const sx = o.haR[0] + Math.cos(o.rr) * 20 + Math.sin(o.rr) * 19, sy = o.haR[1] + Math.sin(o.rr) * 20 - Math.cos(o.rr) * 19; for (const [i, r] of [3, 4.6, 6, 7].entries()) p.ellipse(sx + Math.sin(i * 1.4 + o.ph) * 4 + i * o.sm, sy - 3 - i * 6 + i * o.sm * 0.6, r, r * 0.85, '#b8b4a4', { bevel: 4, edge: false }); }
    // canvas suit, badly mended, honey at the seams
    p.blob([[30, 44 + b], [50, 38 + b], [70, 44 + b], [72, 62 + b], [68, 82], [50, 86], [32, 82], [28, 62 + b]], suit, { bevel: 11, tex: n }); p.line([[50, 44 + b], [50, 84]], 1.6, '#7a6a48', { clip: true }); p.poly([[56, 56 + b], [66, 54 + b], [68, 64 + b], [58, 66 + b]], '#a87a48', { bevel: 1 }); strokes(p, [[[54, 58 + b], [58, 57 + b]], [[55, 62 + b], [59, 61 + b]], [[66, 57 + b], [70, 56 + b]]], 1, '#4a3424'); p.line([[30, 74], [70, 74]], 4, '#6f4428', { clip: true }); p.rect(46, 71.6, 8, 6, '#c8a040', { bevel: 1, sheen: 0.8 });
    // a hole in the chest, tenanted
    p.blob([[34, 52 + b], [40, 48 + b], [46, 52 + b], [46, 62 + b], [39, 66 + b], [33, 61 + b]], '#4a2408', FLAT); for (const [x, y] of [[36.5, 53], [42, 53], [39.4, 57.6], [44, 57.6], [36.5, 62], [42, 62]]) { ring(p, x, y + b, 2.4, 2.2, 1, WAX, { bevel: 0, edge: false, clip: true }); } p.glow(40, 58 + b, 1.2, AMBER, 9); drip(p, 38, 64 + b, 9, 1.7); drip(p, 43, 63 + b, 5, 1.3);
    // full in the face, and the bees come with it
    if (o.puff) { smoker(); for (const [x, y, r] of [[35, 89, 5], [27, 83, 7], [19, 74, 8], [26, 92, 6], [11, 83, 9], [17, 93, 9]]) p.ellipse(x, y, r, r * 0.88, '#b8b4a4', { bevel: 5, edge: false }); }
    joint(p, [34, 46 + b], o.elL, o.haL, 6.6, 5.6, 4.8, suit, { bevel: 5, tex: n }); hand(p, o.haL[0], o.haL[1], o.raL, 1.25, '#d8b050', { spread: 0.4, curl: o.puff ? 0.6 : 0, width: 3.2, hook: 0.6 });
    p.with({ x: o.hx, y: o.hy + b, ox: 50, oy: 36, rot: o.tilt }, () => {
      p.poly([[34, 18], [66, 18], [69, 40], [60, 46], [40, 46], [31, 40]], '#584c38', { bevel: 7 }); skull(p, 50, 26, 0.98, { color: '#d8c494', jaw: o.j, eyes: '#ffc040', glow: o.e });
      p.part('#2c2418', c => { c.lineWidth = 0.8; for (let i = 0; i < 9; i++) { c.moveTo(33 + i * 4.2, 18); c.lineTo(32 + i * 4.6, 45); } for (let i = 0; i < 7; i++) { c.moveTo(32, 21 + i * 4); c.lineTo(69, 21 + i * 4); } c.stroke(); return 'stroked'; }, opt(CLIP, { alpha: 0.5 }));
      p.tube([[31, 41], [41, 47], [50, 48], [59, 47], [69, 41]], 2.4, 2.4, suit, { bevel: 2 }); p.ellipse(50, 17, 29, 5.6, '#d8b468', { bevel: 3, tex: (x, y) => ((x + y) % 4 ? 0.2 : -0.5) }); p.poly([[36, 16], [39, 3], [61, 3], [64, 16]], '#d8b468', { bevel: 5, tex: (x, y) => ((x + y) % 4 ? 0.2 : -0.5) }); p.rect(36, 11, 28, 4, '#7a3428', { bevel: 1, clip: true });
      drone(p, 61, 6.4, 1.1, o.f); });
    if (o.puff) { drone(p, 15, 86, 2.6, 1); drone(p, 14, 102, 2.1, 0); drone(p, 9, 62, 1.8, 0); }
    drone(p, 14 + o.f * 3, 32 - o.f * 4, 1.4, o.f); drone(p, 84 - o.f * 2, 26 + o.f * 5, 1.1, !o.f); drone(p, 20 - o.f * 4, 50 + o.f * 3, 1, !o.f);
  }
  def('apiary_keeper', 106, 112, 1.05, (p, o) => p.with({ x: 2, y: 1 }, () => keeper(p, o)), [
    { b: 0, elL: [22, 60], haL: [20, 74], raL: 1.7, elR: [78, 60], haR: [78, 68], rr: -0.1, sm: 0, ph: 0, hx: 0, hy: 0, tilt: 0, j: 0, e: 1, f: 0 }, { b: 1, elL: [21, 61], haL: [20, 76], raL: 1.6, elR: [78, 61], haR: [78, 70], rr: 0, sm: -0.6, ph: 1.6, hx: 0, hy: 1, tilt: 0.05, j: 1, e: 0.7, f: 1 },
    { b: 2, puff: 1, elL: [20, 64], haL: [45, 78], raL: 0.1, elR: [79, 62], haR: [59, 66], rr: -1.7, hx: -1, hy: 3, tilt: -0.1, j: 5, e: 1.4, f: 1 }]);

  /* lit from the top. Praying, dripping, and coming this way */
  function effigy(p, o) {
    const w = '#ecdcae', hot = '#f6b858', b = o.b, n = mottle(15, 3, 0.35);
    p.blob([[14, 106], [22, 98], [44, 95], [68, 98], [80, 106], [70, 111], [22, 111]], w, { bevel: 4, sheen: 0.4 });
    // robe, running at the bottom
    p.blob([[30, 46 + b], [47, 40 + b], [64, 46 + b], [70, 72], [72, 98], [64, 106], [56, 101], [48, 108], [38, 101], [30, 107], [22, 98], [25, 72]], w, { bevel: 12, tex: n, sheen: 0.3 }); strokes(p, [[[36, 60], [31, 98]], [[42, 66], [40, 100]], [[53, 66], [55, 100]], [[60, 60], [65, 98]]], 1.8, '#a8845a');
    for (const [x, y, l, k] of [[26, 70, 14, 2], [32, 84, 12, 2.2], [66, 66, 18, 2.2], [60, 86, 10, 1.8], [46, 88, 12, 2]]) drip(p, x, y, l + o.d, k, '#f4e6be');
    // sash of painted roses, one still red
    p.poly([[24, 78 + b], [47, 81 + b], [71, 78 + b], [72, 85 + b], [47, 88 + b], [23, 85 + b]], '#7a94a8', { bevel: 1, clip: true }); for (const [x, y, c] of [[34, 83, '#c84848'], [47, 85, '#c8a0a0'], [60, 83, '#c8a0a0']]) p.ellipse(x, y + b, 3, 3, c, { bevel: 2 });
    // arms: praying, until they are not
    const arm = (s, el, ha) => { joint(p, [47 + s * 16, 50 + b], el, ha, 7, 6, 4.4, w, { bevel: 5, sheen: 0.3, tex: n, dark: s > 0 ? 0.12 : 0 }); drip(p, el[0], el[1] + 3, 9 + o.d, 2, '#f4e6be'); }; arm(1, o.elR, o.haR); arm(-1, o.elL, o.haL);
    if (o.pray) { p.poly([[42, 66 + b], [47, 46 + b], [52, 66 + b], [47, 72 + b]], w, { bevel: 3, light: 0.1 }); p.line([[47, 48 + b], [47, 71 + b]], 1, '#a8845a'); } else { hand(p, o.haL[0], o.haL[1], o.raL, 1.2, w, { spread: 1, width: 3, len: 1.1 }); hand(p, o.haR[0], o.haR[1], o.raR, 1.2, w, { spread: 1, width: 3, len: 1.1, thumb: -1 }); for (const q of [[o.haL[0] - 4, o.haL[1] + 4, 8], [o.haR[0] + 3, o.haR[1] + 3, 11]]) drip(p, q[0], q[1], q[2], 1.6, '#f4e6be'); }
    p.with({ x: o.hx, y: o.hy + b, ox: 47, oy: 40, rot: o.tilt }, () => {
      ring(p, 47, 25, 19, 19, 2.6, '#d8a83c', { bevel: 2, sheen: 1 }); for (let i = 0; i < 9; i++) { const a = PI + (i + 0.5) / 9 * PI; p.limb(47 + Math.cos(a) * 19, 25 + Math.sin(a) * 19, 47 + Math.cos(a) * 24, 25 + Math.sin(a) * 24, 1.4, 0.7, '#d8a83c', { bevel: 1 }); }
      p.blob([[33, 26], [37, 14], [47, 10], [57, 14], [61, 26], [60, 40], [54, 46], [40, 46], [34, 40]], w, { bevel: 7, sheen: 0.3, tex: n }); p.blob([[38, 26], [42, 19], [47, 17], [52, 19], [56, 26], [54, 37], [47, 42 + o.j * 0.5], [40, 37]], hot, { bevel: 5, light: 0.15 });
      // the face has slipped
      p.blob([[39, 26], [45.6, 25], [45.6, 31], [40, 32]], HOLE, FLAT); p.blob([[48.6, 27.6], [55, 28], [54.6, 34], [49.6, 34.4]], HOLE, FLAT); p.glow(42.8, 28.8, 0.9 * o.e, '#ffc860', 3); p.glow(51.9, 31.2, 0.9 * o.e, '#ffc860', 3); p.poly([[47, 29], [48.6, 34], [45.6, 34]], '#a8703a', { bevel: 0, clip: true }); p.blob([[42, 36.6], [51, 37.4], [50.4, 39.6 + o.j], [43.4, 39.6 + o.j]], HOLE, FLAT); strokes(p, [[[41, 32], [40, 38]], [[53.4, 34], [54, 40]]], 1.4, '#f8eccc');
      drip(p, 36, 34, 12 + o.d, 2.2, '#f4e6be'); drip(p, 58, 32, 15 + o.d, 2.4, '#f4e6be'); drip(p, 41, 14, 7, 1.7, '#f4e6be'); drip(p, 55, 15, 5, 1.6, '#f4e6be'); p.line([[47, 11], [47, 6]], 1.6, '#2a1a18'); flame(p, 47, 9 , 6 + o.j * 0.4, o.f, o.lean, null, 20); });
  }
  def('apiary_effigy', 96, 124, 1.1, (p, o) => p.with({ x: 1, y: 12 }, () => effigy(p, o)), [
    { b: 0, pray: 1, d: 0, elL: [27, 66], haL: [42, 64], elR: [67, 66], haR: [52, 64], hx: 0, hy: 0, tilt: 0, j: 0, e: 1, f: 19, lean: 2 }, { b: 1, pray: 1, d: 3, elL: [27, 67], haL: [42, 65], elR: [67, 67], haR: [52, 65], hx: 0, hy: 1, tilt: 0.05, j: 1, e: 0.8, f: 16, lean: -3 },
    { b: 2, pray: 0, d: 5, elL: [18, 52], haL: [15, 34], raL: -1.4, elR: [77, 54], haR: [81, 38], raR: -1.7, hx: 0, hy: 3, tilt: -0.08, j: 6, e: 1.5, f: 21, lean: 5 }]);

  /* a man as a fly in amber, if the amber could walk */
  function mellified(p, o) {
    const am = '#e08a14', de = '#9a5210', b = o.b, n = mottle(16, 3, 0.3), G = { bevel: 9, sheen: 0.9, tex: n };
    p.blob([[10, 106], [24, 99], [56, 97], [88, 100], [100, 106], [84, 111], [26, 111]], am, { bevel: 4, sheen: 1 });
    p.blob([[32, 78], [50, 78], [50, 104], [28, 106], [27, 94]], am, G); p.blob([[60, 78], [78, 78], [83, 94], [82, 106], [60, 104]], am, opt(G, { dark: 0.15 }));
    const arm = (sh, el, ha, k) => { p.part(am, c => { trace(c, [sh, el, ha]); c.lineWidth = 17; c.stroke(); return 'stroked'; }, opt(G, { dark: k })); p.part('#c89858', c => { trace(c, [sh, el, ha]); c.lineWidth = 3; c.stroke(); return 'stroked'; }, opt(CLIP, { alpha: 0.7 })); };
    arm([80, 46 + b], o.elR, o.haR, 0.12);
    p.blob([[28, 38 + b], [54, 28 + b], [82, 38 + b], [90, 58 + b], [84, 84], [55, 92], [26, 84], [20, 58 + b]], am, { bevel: 15, sheen: 0.8, tex: n }); p.glow(55, 58 + b, 0.4, AMBER, 30);
    // the man himself, some way in
    p.blob([[42, 44 + b], [54, 40 + b], [67, 44 + b], [68, 62 + b], [62, 82], [48, 82], [41, 62 + b]], de, opt(CLIP, { bevel: 6, alpha: 0.75 })); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.tube([[54.6 + s * 1, 50 + i * 5 + b], [54.6 + s * 8, 48 + i * 5 + b], [54.6 + s * 11, 53 + i * 5 + b]], 1.4, 0.9, '#e8c080', { bevel: 1, clip: true, edge: false }); p.line([[54.6, 46 + b], [54.6, 78]], 2.4, '#e8c080', { clip: true });
    polys(p, [[[28, 44 + b], [36, 38 + b], [31, 70], [25, 68]], [[39, 36 + b], [42, 35 + b], [36, 74], [34, 73]]], '#ffe6a8', opt(CLIP, { alpha: 0.5 })); dots(p, [[74, 52 + b, 2.4], [78, 66, 1.6], [70, 76, 2], [34, 78, 1.8], [64, 42 + b, 1.4]], '#ffe6a8', opt(CLIP, { alpha: 0.7 })); p.poly([[60, 66], [70, 64], [71, 76], [61, 77]], '#efe0b8', { bevel: 1 }); strokes(p, [[[62, 69], [69, 67.6]], [[62.4, 72], [68, 71]]], 1, '#6a3a1c');
    arm([30, 46 + b], o.elL, o.haL, 0);
    for (const [h, r, s] of [[o.haL, o.raL, 1], [o.haR, o.raR, -1]]) { p.ellipse(h[0], h[1], 10.6, 10, am, { bevel: 7, sheen: 0.9 }); hand(p, h[0], h[1], r, 1.25, '#c88a40', { spread: o.open || 0.5, thumb: s, claws: '#5a3214', clawLen: 3 }); }
    // it comes away in strings
    for (const q of [[o.haL, [30, 66 + b]], [o.haR, [80, 68 + b]]]) p.part(HONEY, c => { c.lineWidth = 1.8; const [a, d] = q; for (const k of [-5, 0, 5]) { c.moveTo(a[0] + k * 0.6, a[1] + 6); c.quadraticCurveTo((a[0] + d[0]) / 2 + k, Math.max(a[1], d[1]) + 16 + Math.abs(k), d[0] + k * 0.5, d[1]); } c.stroke(); return 'stroked'; }, { bevel: 1, sheen: 1 }); for (const [x, y, l] of [[24, 72, 14], [86, 70, 16], [44, 88, 8], [66, 90, 7]]) drip(p, x, y, l + o.d, 2.4);
    p.with({ x: o.hx, y: o.hy + b, ox: 55, oy: 30, rot: o.tilt }, () => { p.blob([[38, 24], [42, 9], [55, 4], [68, 9], [72, 24], [69, 38 + o.j * 0.6], [55, 45 + o.j * 0.8], [41, 38 + o.j * 0.6]], am, { bevel: 10, sheen: 0.7, tex: n }); skull(p, 55, 21, 1.08, { color: '#e6b868', jaw: o.j, eyes: '#fff0b0', glow: o.e }); p.poly([[42, 14], [48, 8], [46, 22], [41, 26]], '#fff0c0', opt(CLIP, { alpha: 0.5 })); drip(p, 40, 30, 11 + o.d, 2.4); drip(p, 69, 28, 14 + o.d, 2.6); drip(p, 60, 6, 6, 2); if (o.j > 3) for (const x of [50, 55, 60]) p.limb(x, 31, x, 34 + o.j, 0.9, 0.9, HONEY, { bevel: 0 }); });
  }
  def('apiary_mellified', 112, 112, 1.1, (p, o) => p.with({ x: 1, y: 0 }, () => mellified(p, o)), [
    { b: 0, d: 0, elL: [17, 62], haL: [18, 82], raL: 1.6, elR: [94, 62], haR: [94, 80], raR: 1.55, hx: 0, hy: 0, tilt: -0.06, j: 0, e: 1 }, { b: 1, d: 4, elL: [16, 63], haL: [18, 84], raL: 1.5, elR: [95, 63], haR: [95, 82], raR: 1.65, hx: 0, hy: 1, tilt: 0.03, j: 1, e: 0.8 },
    { b: 3, d: 6, elL: [12, 48], haL: [18, 30], raL: -1.2, open: 1, elR: [100, 52], haR: [94, 36], raR: -1.9, hx: -1, hy: 5, tilt: 0.1, j: 7, e: 1.4 }]);

  /* eleven thousand children and a crown they made her out of the furniture */
  function queen(p, o) {
    const F = '#dc9a1c', D = '#3a2018', b = o.b, n = mottle(17, 2, 0.6), GOLD = '#f0c040';
    // abdomen: most of the room, coiled behind and to the right
    p.blob([[88, 84], [112, 66], [142, 70], [158, 94], [154, 124], [132, 142], [100, 144], [78, 128]], F, { bevel: 20, tex: n, sheen: 0.3 }); p.part(D, c => { c.lineWidth = 8; for (const [a, m, d] of [[[102, 70], [116, 104], [96, 144]], [[122, 66], [138, 104], [118, 144]], [[142, 72], [156, 102], [138, 140]]]) { c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], d[0], d[1]); } c.stroke(); return 'stroked'; }, opt(CLIP, { bevel: 3 }));
    p.poly([[152, 114], [160, 108], [170, 132 + o.st]], '#1c1216', { bevel: 2, sheen: 1 }); p.glow(167, 128 + o.st, 1.6, '#d8f060', 6); for (const [x, y] of [[96, 136], [110, 140], [124, 139]]) { p.ellipse(x, y, 5, 6.4, '#f4ecd0', { bevel: 4, sheen: 0.8 }); }
    // wings: folded like a cloak
    for (const s of [-1, 1]) p.with({ sx: s, ox: 76 }, () => p.with({ rot: o.w, ox: 88, oy: 58, y: b }, () => { p.blob([[86, 58], [104, 30], [130, 12], [146, 18], [146, 40], [122, 70], [98, 80]], '#e8dcb8', { bevel: 4, sheen: 0.7, dark: s < 0 ? 0 : 0.12 }); strokes(p, [[[88, 58], [112, 34], [142, 20]], [[92, 64], [118, 48], [146, 34]], [[96, 72], [118, 62], [134, 54]], [[112, 34], [120, 48], [116, 64]], [[128, 26], [134, 42]]], 1.2, '#a88a50'); }));
    // skirts of comb
    p.poly([[56, 78 + b], [96, 78 + b], [112, 118], [118, 146], ...hem(118, 148, 34, 148, 8, 3, 7), [34, 146], [40, 118]], WAX, { bevel: 13, tex: mottle(18, 2, 0.3) });
    { const hx = [], hc = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const y = 90 + j * 8.4, x = 42 + i * 9 + (j % 2) * 4.5; (((i * 5 + j * 3) % 7) < 3 ? hc : hx).push([x, y]); } const h = r => c => { for (let k = 0; k < 6; k++) { const a = k * PI / 3 + PI / 6; k ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }; stamp(p, hx, h(3.7), '#7a4410', CLIP); stamp(p, hc, h(3.7), '#f09a18', opt(CLIP, { light: 0.2 })); }
    p.poly([[56, 78 + b], [62, 78 + b], [44, 148], [34, 146]], WAX, { bevel: 4 }); p.poly([[96, 78 + b], [90, 78 + b], [108, 148], [118, 146]], WAX, { bevel: 4, dark: 0.15 });
    // four arms: orb, sceptre, and two for pointing
    const arm = (a, c, d, k) => { p.tube([a, c, d], 4, 2.4, D, { bevel: 3, sheen: 0.5, dark: k }); }; arm([92, 66 + b], o.a2[0], o.a2[1], 0.15); arm([60, 66 + b], o.a1[0], o.a1[1], 0);
    p.with({ x: o.a2[1][0], y: o.a2[1][1], rot: o.sr }, () => { p.limb(0, 26, 0, -34, 2, 2, GOLD, { bevel: 2, sheen: 1 }); p.ellipse(0, -40, 8, 8, HONEY, { bevel: 5, sheen: 1 }); p.glow(0, -40, 2.4, AMBER, 15); ring(p, 0, -40, 9.6, 9.6, 2, GOLD, { sheen: 1 }); for (const s of [-1, 0, 1]) p.poly([[s * 5 - 2, -48], [s * 7, -56], [s * 5 + 2, -48]], GOLD, { bevel: 1, sheen: 1 }); }); p.ellipse(o.a2[1][0], o.a2[1][1], 4.4, 4.4, D, { bevel: 3 }); hand(p, o.a1[1][0], o.a1[1][1], o.ra, 1.3, D, { spread: o.open || 0.6, claws: '#e8c860', clawLen: 4, hook: 1 });
    // thorax and ruff
    shag(p, 76, 66 + b, 23, 19, 19, 0.15, F, { bevel: 9, tex: n }, 6); p.rect(60, 82 + b, 32, 5, D, { bevel: 2, clip: true }); arm([90, 74 + b], o.a4[0], o.a4[1], 0.1); arm([62, 74 + b], o.a3[0], o.a3[1], 0); for (const q of [o.a3[1], o.a4[1]]) p.ellipse(q[0], q[1], 3.4, 3.4, D, { bevel: 2 });
    p.ellipse(76, 85 + b, 8, 8, HONEY, { bevel: 5, sheen: 1 }); p.glow(76, 85 + b, 2, AMBER, 12); p.poly(Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 2 * PI, r = i % 2 ? 1 : 0.76; return [76 + Math.cos(a) * 31 * r, 52 + b + Math.sin(a) * 12 * r]; }), '#f6ecd0', { bevel: 3 });
    p.with({ x: o.hx, y: o.hy + b, ox: 76, oy: 46, rot: o.tilt }, () => {
      p.tube([[66, 24], [58, 10], [44, 6 + o.an]], 2.2, 1.6, D, { bevel: 1 }); p.tube([[86, 24], [94, 10], [108, 6 - o.an]], 2.2, 1.6, D, { bevel: 1 }); p.blob([[54, 32], [62, 20], [76, 17], [90, 20], [98, 32], [91, 47], [76, 55], [61, 47]], D, { bevel: 9, tex: n }); shag(p, 76, 28, 11, 9, 9, 0.2, F, { bevel: 4, tex: n }, 3);
      for (const s of [-1, 1]) { p.blob([[76 + s * 9, 24], [76 + s * 19, 22], [76 + s * 25, 32], [76 + s * 20, 44], [76 + s * 11, 40]], '#8c1c2c', { bevel: 7, sheen: 1, tex: (x, y) => ((x + (y & 1)) % 2 ? 0.3 : -0.3) }); p.glow(76 + s * 16, 31, 2.2 * o.e, '#ffd070', 10); p.poly([[76 + s * 8, 21], [76 + s * 24, 20], [76 + s * 25, 27], [76 + s * 9, 25]], D, { bevel: 2 }); }
      p.blob([[68, 39], [76, 36], [84, 39], [82, 48], [76, 51], [70, 48]], '#e8c070', { bevel: 4 }); p.blob([[72, 44], [80, 44], [79, 47 + o.j], [73, 47 + o.j]], '#8a1c30', FLAT); for (const s of [-1, 1]) p.poly([[76 + s * 3, 48], [76 + s * 12, 45], [76 + s * (13 + o.j * 0.6), 56], [76 + s * (4 + o.j * 0.5), 62]], '#1c1216', { bevel: 2, sheen: 1 });
      p.poly([[60, 22], [57, 5], [65, 12], [69, 0], [76, 10], [83, 0], [87, 12], [95, 5], [92, 22], [76, 18]], GOLD, { bevel: 3, sheen: 1 }); dots(p, [[76, 14.6, 2.6], [66, 16.6, 1.8], [86, 16.6, 1.8]], '#c02c3c', { bevel: 1 }); drip(p, 63, 18, 6, 1.6); drip(p, 88, 18, 9, 1.8); });
    if (o.j > 3) { drone(p, 20, 96, 3.4, 1); drone(p, 58, 124, 4, 0); drone(p, 104, 112, 2.8, 1); }
    drone(p, 24 + o.f * 4, 22 + o.f * 3, 1.6, o.f); drone(p, 134 - o.f * 5, 52 - o.f * 4, 1.4, !o.f); drone(p, 18, 118 + o.f * 4, 1.3, !o.f);
  }
  def('apiary_queen', 176, 152, 1.22, (p, o) => p.with({ x: 2, y: 2 }, () => queen(p, o)), [
    { b: 0, w: 0, st: 0, a1: [[40, 70], [30, 58]], ra: -1.5, a2: [[108, 74], [116, 80]], sr: 0.1, a3: [[54, 88], [68, 90]], a4: [[98, 88], [84, 90]], hx: 0, hy: 0, tilt: 0, an: 0, e: 1, j: 0, f: 0 }, { b: 1, w: 0.05, st: 3, a1: [[40, 71], [29, 60]], ra: -1.35, a2: [[108, 75], [116, 82]], sr: 0.14, a3: [[54, 89], [68, 91]], a4: [[98, 89], [84, 91]], hx: 0, hy: 1, tilt: 0.05, an: 2, e: 0.75, j: 1, f: 1 },
    { b: 3, w: -0.22, st: -8, a1: [[34, 62], [16, 48]], ra: -2.1, open: 1.1, a2: [[110, 72], [124, 60]], sr: 0.3, a3: [[46, 88], [36, 100]], a4: [[106, 88], [116, 100]], hx: -2, hy: 5, tilt: -0.08, an: -4, e: 1.5, j: 5, f: 1 }]);

  /* =====================================================================================
     10. The Old Salt Mine
     ===================================================================================== */
  const SALT = '#ecc0b2', WHITE = '#fbeae2';
  const spars = (p, list, o) => crystals(p, list, SALT, opt({ sheen: 0.3 }, o));
  /* crust: ragged salt along a set of blobs, clipped to what is already there */
  const crust = (p, pts, o) => p.blob(pts, WHITE, opt({ bevel: 2, clip: true, edge: false, tex: mottle(21, 1, 0.5) }, o));
  const lamp = (p, x, y, r, k) => { p.ellipse(x, y, r + 1.6, r + 1.6, '#8a7a5a', { bevel: 2, sheen: 0.8 }); p.ellipse(x, y, r, r, '#fff0c0', { bevel: 1 }); p.glow(x, y, r * 0.8 * k, '#ffe6a0', r * 5 * k); };

  /* they put it in the cage. It has kept the cage */
  function canary(p, o) {
    const Y = '#e8c42c', D = '#a8801c', b = o.b, n = mottle(22, 2, 0.6), W = '#98948c';
    for (const [x, k] of [[40, -1], [58, 1]]) { p.limb(x, 74, x + k * 2 + (k > 0 ? o.ft : 0), 86, 2, 1.6, '#c87850', { bevel: 1 }); const X = x + k * 2 + (k > 0 ? o.ft : 0); for (const q of [-7, -1, 6]) p.poly([[X - 1.4, 86], [X + 1.4, 86], [X + q, 93]], '#c87850', { bevel: 1 }); }
    for (const s of [-1, 1]) p.with({ sx: s, ox: 49 }, () => p.with({ rot: s < 0 ? o.wL : o.wR, ox: 66, oy: 50, y: b }, () => { for (let i = 5; i >= 0; i--) { const a = -0.5 + i * 0.3, l = 32 - i * 2.4; p.poly([[66, 48 + i * 2], [66 + Math.cos(a) * l * 0.7 - 2, 48 + i * 2 + Math.sin(a) * l * 0.7 - 4], [66 + Math.cos(a) * l, 48 + i * 2 + Math.sin(a) * l], [66 + Math.cos(a) * l * 0.66, 50 + i * 2 + Math.sin(a) * l * 0.7 + 4]], i % 2 ? D : Y, { bevel: 2, tex: n, dark: s > 0 ? 0.12 : 0 }); } p.blob([[60, 44], [74, 42], [78, 52], [70, 60], [60, 58]], Y, { bevel: 4, tex: n }); }));
    // body, with some of it missing
    p.blob([[30, 48 + b], [38, 34 + b], [49, 30 + b], [61, 34 + b], [68, 48 + b], [66, 66 + b], [58, 77 + b], [40, 77 + b], [32, 66 + b]], Y, { bevel: 13, tex: n }); p.blob([[42, 52 + b], [50, 47 + b], [59, 52 + b], [58, 65 + b], [50, 70 + b], [43, 65 + b]], '#4a1c28', { bevel: 3, dark: 0.3 }); for (let i = 0; i < 3; i++) p.tube([[43, 54 + i * 4.6 + b], [50, 51 + i * 4.8 + b], [58, 54 + i * 4.6 + b]], 1.4, 1.2, BONE, { bevel: 1, edge: false }); p.glow(50, 60 + b, 1.2 * o.e, '#ffb070', 7);
    // what is left of the cage, worn round the middle
    p.part(W, c => { c.lineWidth = 2; for (const y of [44, 72]) { c.moveTo(27, y + b); c.quadraticCurveTo(49, y + 9 + b, 71, y + b); } for (const x of [28, 36, 45, 54, 63, 70]) { c.moveTo(x, 44 + b + 5 - Math.abs(x - 49) * 0.22); c.quadraticCurveTo(x + (x - 49) * 0.12, 60 + b, x, 72 + b + 5 - Math.abs(x - 49) * 0.22); } c.stroke(); return 'stroked'; }, { bevel: 2, sheen: 0.8 }); p.part(W, c => { c.lineWidth = 2; for (const [x, u, v] of [[28, 16, 33], [70, 84, 34], [36, 28, 30]]) { c.moveTo(x, 45 + b); c.quadraticCurveTo(x + (u - x) * 0.3, 36 + b, u, v + b); } c.stroke(); return 'stroked'; }, { bevel: 1, sheen: 0.8 });
    p.with({ x: o.hx, y: o.hy + b, ox: 49, oy: 34, rot: o.tilt, sx: o.s, sy: o.s }, () => {
      p.poly([[42, 10], [38, -1], [46, 6], [48, -3], [53, 6], [60, -1], [57, 10]], Y, { bevel: 2, tex: n }); p.blob([[32, 24], [36, 12], [49, 7], [62, 12], [66, 24], [60, 36], [49, 40], [38, 36]], Y, { bevel: 10, tex: n }); crust(p, [[34, 16], [44, 8], [54, 8], [50, 13], [42, 15], [37, 21]]);
      for (const s of [-1, 1]) { p.ellipse(49 + s * 9, 21, 5.4, 5.6, '#2a1618', { bevel: 1 }); p.glow(49 + s * 9, 21, 2.2 * o.e, '#fff0d0', 8); p.ellipse(49 + s * 8.4, 21.4, 0.9, 0.9, HOLE, FLAT); }
      p.poly([[42, 27], [56, 27], [53, 33 + o.j], [49, 38 + o.j * 1.2], [45, 33 + o.j]], '#7a2430', { bevel: 1 }); p.poly([[44, 32 + o.j], [54, 32 + o.j], [49, 40 + o.j * 1.2]], '#d88a4a', { bevel: 2 }); p.poly([[40, 25], [49, 21], [58, 25], [52, 33], [49, 37], [46, 33]], '#e8a058', { bevel: 3, sheen: 0.4 }); dots(p, [[47, 26, 0.8], [51, 26, 0.8]], '#6a3420'); });
    if (o.f) for (const [x, y, r] of [[14, 76, 0.4], [84, 72, 1], [22, 60, 1.6]]) p.with({ x, y, rot: r }, () => p.poly([[-5, 0], [0, -2], [6, 0], [0, 2]], Y, { bevel: 1 }));
  }
  def('saltmine_canary', 104, 96, 0.72, (p, o) => p.with({ x: 3, y: 3 }, () => canary(p, o)), [
    { b: 0, ft: 0, wL: 0.75, wR: 0.75, hx: 0, hy: 0, tilt: -0.1, s: 1, j: 0, e: 1 }, { b: 1, ft: 0, wL: 0.6, wR: 0.65, hx: 0, hy: 2, tilt: 0.18, s: 1, j: 1, e: 0.8 }, { b: -2, ft: 3, wL: -0.55, wR: -0.5, hx: 0, hy: 6, tilt: 0, s: 1.14, j: 7, e: 1.4, f: 1 }]);

  /* preserved, unpaid, and owed overtime */
  function miner(p, o) {
    const skin = '#a88a7c', shirt = '#6a5a5c', tr = '#4a4652', b = o.b, n = mottle(23, 2, 0.6);
    for (const s of [-1, 1]) { p.poly([[50 + s * 3, 74], [50 + s * 16, 72], [50 + s * 18, 102], [50 + s * 5, 103]], tr, { bevel: 5, tex: n, dark: s > 0 ? 0.2 : 0 }); p.blob([[50 + s * 3, 111], [50 + s * 4, 101], [50 + s * 14, 100], [50 + s * 22, 107], [50 + s * 22, 111]], '#4a3024', { bevel: 3 }); crust(p, [[50 + s * 4, 90], [50 + s * 12, 86], [50 + s * 17, 94], [50 + s * 10, 98]]); }
    // pick, held across or on its way down
    const pick = () => p.with({ x: o.px, y: o.py + b, rot: o.pr }, () => { p.limb(-34, 0, 32, 0, 2.2, 2.6, '#7a5230', { bevel: 2, tex: n }); p.tube([[-31, -20], [-37, -8], [-38, 2], [-34, 12], [-28, 22]], 3.4, 1, '#8c94a0', { bevel: 3, sheen: 0.8 }); p.tube([[-38, 0], [-36, -10], [-31, -21]], 3.4, 1, '#8c94a0', { bevel: 3, sheen: 0.8 }); p.rect(-41, -4.4, 8, 9, '#6a7078', { bevel: 2 }); spars(p, [[-34, -8, -0.9, 8, 2], [-35, 8, 0.6, 7, 2]]); });
    if (!o.front) pick();
    joint(p, [66, 46 + b], o.elR, o.haR, 6.6, 5, 4.4, skin, { bevel: 5, tex: n, dark: 0.18 });
    p.blob([[30, 42 + b], [50, 36 + b], [70, 42 + b], [72, 60 + b], [67, 80], [50, 84], [33, 80], [28, 60 + b]], shirt, { bevel: 11, tex: n }); for (const s of [-1, 1]) p.poly([[50 + s * 9, 38 + b], [50 + s * 14, 38 + b], [50 + s * 12, 82], [50 + s * 7, 82]], '#8a5a34', { bevel: 1, clip: true }); p.line([[30, 76], [70, 76]], 4, '#5a3a24', { clip: true }); p.rect(46, 73, 8, 6, '#b0a070', { bevel: 1, sheen: 0.8 });
    crust(p, [[28, 44 + b], [40, 38 + b], [44, 44 + b], [34, 50 + b], [30, 60 + b]]); crust(p, [[58, 62 + b], [70, 56 + b], [72, 70 + b], [62, 74]]); spars(p, [[32, 42 + b, -2.3, 13, 3.4], [37, 40 + b, -1.9, 10, 3], [28, 48 + b, -2.8, 9, 2.6], [70, 48 + b, -0.5, 12, 3], [68, 43 + b, -0.9, 9, 2.6]]);
    if (o.front) pick(); joint(p, [34, 46 + b], o.elL, o.haL, 7, 5.4, 4.6, skin, { bevel: 5, tex: n }); for (const [h, r] of [[o.haL, o.raL], [o.haR, o.raR]]) hand(p, h[0], h[1], r, 1.05, skin, { curl: 0.85, width: 2.8 }); crust(p, [[o.elL[0] - 6, o.elL[1] - 4], [o.elL[0] + 4, o.elL[1] - 6], [o.elL[0] + 5, o.elL[1] + 3], [o.elL[0] - 4, o.elL[1] + 6]]);
    p.with({ x: o.hx, y: o.hy + b, ox: 50, oy: 34, rot: o.tilt }, () => {
      p.blob([[36, 22], [40, 12], [50, 9], [60, 12], [64, 22], [61, 34], [50, 39], [39, 34]], skin, { bevel: 8, tex: n }); p.blob([[39, 22], [44, 20], [48, 23], [46, 27.6], [41, 27]], HOLE, FLAT); p.blob([[61, 22], [56, 20], [52, 23], [54, 27.6], [59, 27]], HOLE, FLAT); p.glow(43.6, 24, 1.5 * o.e, '#ffe0c0', 7); p.glow(56.4, 24, 1.5 * o.e, '#ffe0c0', 7); p.blob([[47, 26], [50, 24], [53, 26], [54, 31], [46, 31]], '#b8907c', { bevel: 3 });
      // the beard has set
      p.blob([[42, 33], [58, 33], [57, 37 + o.j], [43, 37 + o.j]], HOLE, FLAT); spars(p, [[38, 31, 2.0, 15, 3.2], [62, 31, 1.14, 15, 3.2], [42, 35 + o.j, 1.8, 18, 3.6], [58, 35 + o.j, 1.34, 17, 3.6], [47, 37 + o.j, 1.65, 22, 4], [53, 37 + o.j, 1.45, 20, 4], [50, 37 + o.j, 1.57, 26, 4.2]]); p.blob([[40, 31], [50, 29.4], [60, 31], [59, 35], [50, 33.6], [41, 35]], WHITE, { bevel: 3 });
      p.blob([[33, 17], [36, 5], [50, -1], [64, 5], [67, 17], [58, 19], [42, 19]], '#5c6a62', { bevel: 7, sheen: 0.4 }); p.ellipse(50, 18, 20, 3.6, '#4a564e', { bevel: 2, sheen: 0.4 }); lamp(p, 50, 9, 4, o.e); crust(p, [[36, 6], [44, 1], [43, 6], [38, 10]]); });
  }
  def('saltmine_miner', 112, 116, 1.08, (p, o) => p.with({ x: 6, y: 4 }, () => miner(p, o)), [
    { b: 0, px: 54, py: 66, pr: 0.5, front: 1, elL: [24, 60], haL: [36, 57], raL: 0.5, elR: [77, 62], haR: [66, 73], raR: 2.6, hx: 0, hy: 0, tilt: -0.05, j: 0, e: 1 }, { b: 1, px: 54, py: 67, pr: 0.55, front: 1, elL: [23, 61], haL: [36, 58], raL: 0.5, elR: [77, 63], haR: [66, 75], raR: 2.6, hx: 0, hy: 1, tilt: 0.05, j: 1, e: 0.8 },
    { b: 2, px: 40, py: 29, pr: 0.35, front: 0, elL: [22, 40], haL: [28, 22], raL: -1.3, elR: [72, 40], haR: [60, 32], raR: -2.2, hx: 3, hy: 4, tilt: 0.12, j: 6, e: 1.4 }]);

  /* she is mostly gown, and the gown is mostly mountain */
  function wife(p, o) {
    const b = o.b, n = mottle(24, 3, 0.4), DK = '#8f7f9c', SALT = '#e6dfe6', G = o.gr || 1, spars = (p, list, q) => crystals(p, list, SALT, opt({ sheen: 0.3 }, q)), S = { bevel: 10, tex: n, sheen: 0.3 }, facet = (pts, l) => p.poly(pts, SALT, opt(CLIP, { light: l > 0 ? l : 0, dark: l < 0 ? -l : 0 }));
    spars(p, [[26, 104, -2.3, 26 * G, 5], [18, 107, -2.6, 16, 4], [74, 104, -0.85, 27 * G, 5], [82, 107, -0.5, 16, 4], [32, 100, -1.95, 34 * G, 5], [68, 100, -1.15, 33 * G, 5]], { dark: 0.2 });
    p.poly([[38, 60 + b], [50, 56 + b], [62, 60 + b], [72, 84], [80, 109], [20, 109], [28, 84]], SALT, S); facet([[38, 60 + b], [44, 58 + b], [36, 108], [20, 109], [28, 84]], 0.3); facet([[56, 58 + b], [62, 60 + b], [72, 84], [80, 109], [62, 109]], -0.45); facet([[46, 70], [52, 76], [48, 108], [38, 108]], -0.2); strokes(p, [[[44, 62 + b], [36, 107]], [[52, 66 + b], [50, 108]], [[58, 62 + b], [66, 107]]], 1.4, '#8f7c94');
    // shawl, and what she was carrying
    const armR = () => { joint(p, [64, 48 + b], o.elR, o.haR, 6, 4.8, o.open ? 5 : 3.6, DK, { bevel: 4, tex: n }); hand(p, o.haR[0], o.haR[1], o.raR, o.open ? 1.6 : 1, SALT, { spread: o.open || 0.4, thumb: -1, claws: o.open ? '#4a3e58' : WHITE, clawLen: o.open ? 5 : 3 }); }; if (!o.open) armR();
    p.blob([[32, 46 + b], [50, 38 + b], [68, 46 + b], [71, 60 + b], [60, 68 + b], [50, 74 + b], [40, 68 + b], [29, 60 + b]], DK, { bevel: 8, tex: n }); strokes(p, [[[34, 48 + b], [46, 70 + b]], [[41, 43 + b], [50, 64 + b]], [[66, 48 + b], [54, 70 + b]]], 1.4, '#574a68'); spars(p, [[33, 46 + b, -2.5, 15, 3.6], [38, 42 + b, -2.1, 11, 3], [67, 46 + b, -0.65, 15, 3.6], [62, 42 + b, -1.05, 11, 3]]);
    if (o.open) armR(); joint(p, [36, 48 + b], o.elL, o.haL, 6, 5, o.open ? 5.4 : 3.8, DK, { bevel: 4, tex: n }); hand(p, o.haL[0], o.haL[1], o.raL, o.open ? 1.6 : 1, SALT, { spread: o.open || 0.5, claws: o.open ? '#4a3e58' : WHITE, clawLen: o.open ? 5 : 3 });
    // the head is the wrong way round, and working on it
    p.with({ x: o.hx, y: o.hy + b, ox: 50, oy: 38, rot: o.tilt }, () => {
      p.limb(50, 42, 50, 34, 5, 5, DK, { bevel: 3 }); p.blob([[33, 26], [36, 12], [50, 5], [64, 12], [67, 26], [66, 42], [58, 50], [42, 50], [34, 42]], DK, { bevel: 8, tex: n }); p.blob([[39, 25], [43, 15], [50, 12], [57, 15], [61, 25], [57, 36], [50, 40], [43, 36]], '#4a3e58', { bevel: 2 }); p.with({ x: o.tn }, () => { p.blob([[39, 25], [43, 15], [50, 12], [57, 15], [61, 25], [57, 36], [50, 40], [43, 36]], SALT, { bevel: 6, light: 0.18, clip: true }); facet([[43, 15], [50, 12], [47, 26], [39, 25]], 0.5);
      p.poly([[41, 22], [48, 24.6], [47, 28], [42, 26.6]], '#5a2430', FLAT); p.poly([[59, 22], [52, 24.6], [53, 28], [58, 26.6]], '#5a2430', FLAT); p.glow(45, 25.6, 1.2 * o.e, '#fff4e0', 6); p.glow(55, 25.6, 1.2 * o.e, '#fff4e0', 6); p.line([[50, 24], [49, 30], [51, 30.6]], 1, '#8f7c94'); p.blob([[46.6, 32.6], [53.4, 32.6], [52.6, 34.4 + o.j], [50, 35.6 + o.j], [47.4, 34.4 + o.j]], '#5a2430', FLAT);
      // tears, very appropriate
      p.limb(44, 28, 43, 36, 1.1, 1.5, '#ffffff', { bevel: 1 }); p.limb(56.6, 28, 58, 38, 1.1, 1.5, '#ffffff', { bevel: 1 }); }); spars(p, [[39, 13, -2.2, 13, 3], [45, 8, -1.85, 16, 3.4], [51, 7, -1.5, 19, 3.8], [57, 9, -1.2, 15, 3.4], [62, 14, -0.8, 12, 3]]); });
    strokes(p, [[[34, 80], [39, 86], [36, 94]], [[62, 78], [60, 88], [66, 96]]], 1, '#fff6f0');
  }
  def('saltmine_wife', 100, 124, 1.12, (p, o) => p.with({ x: 0, y: 14 }, () => wife(p, o)), [
    { b: 0, tn: -5, elL: [27, 62], haL: [40, 68], raL: 0.3, elR: [73, 62], haR: [60, 70], raR: 2.8, hx: 0, hy: 0, tilt: -0.1, j: 0, e: 1 }, { b: 1, tn: -1.6, elL: [27, 63], haL: [40, 70], raL: 0.3, elR: [73, 63], haR: [60, 72], raR: 2.8, hx: 0, hy: 0, tilt: 0.02, j: 0.6, e: 0.8 },
    { b: 2, tn: 0, gr: 1.25, elL: [19, 65], haL: [20, 50], raL: -1.66, open: 0.58, elR: [82, 64], haR: [80, 49], raR: -1.49, hx: 0, hy: 2, tilt: 0.14, j: 7, e: 1.6 }]);

  /* there is a good deal of tongue in it */
  function cart(p, o) {
    const W = '#83552f', I = '#6c6874', b = o.b, n = mottle(25, 2, 0.6), wd = (x, y) => tex(26)(x >> 3, y) * 0.7, j = o.j;
    p.poly([[2, 92], [118, 92], [118, 96], [2, 96]], '#5a3c28', { bevel: 1 }); for (const x of [30, 90]) { p.ellipse(x, 83, 12, 12, '#4a4650', { bevel: 4, sheen: 0.6 }); ring(p, x, 83, 8, 8, 2, '#24202c', CLIP); p.with({ x, y: 83, rot: o.wr }, () => strokes(p, [[[-8, 0], [8, 0]], [[0, -8], [0, 8]]], 2, '#6c6874')); p.ellipse(x, 83, 3, 3, '#9a96a2', { bevel: 2, sheen: 1 }); }
    // the load rears up like a lid: eyes in the rock
    p.with({ rot: o.lr, ox: 60, oy: 42, y: -j * 1.1 + b }, () => {
      p.blob([[14, 40], [20, 28], [36, 18], [60, 13], [84, 17], [100, 28], [106, 40], [84, 45], [36, 45]], '#c48a7c', { bevel: 8, tex: n }); for (const q of [[[20, 36], [28, 22], [44, 18], [50, 32], [36, 42]], [[50, 32], [56, 13], [74, 15], [78, 30], [64, 38]], [[78, 30], [86, 18], [100, 28], [102, 38], [88, 42]]]) { p.poly(q, SALT, { bevel: 2, tex: n }); p.poly([q[0], q[1], q[2], [(q[0][0] + q[2][0]) / 2 + 3, (q[0][1] + q[2][1]) / 2 + 5]], SALT, opt(CLIP, { light: 0.4 })); }
      spars(p, [[26, 24, -2.2, 17, 4], [46, 17, -1.8, 20, 4.6], [70, 15, -1.3, 21, 4.6], [92, 21, -0.85, 18, 4]]); for (const [x, y, r] of [[38, 31, 6.4], [66, 27, 7.4], [88, 33, 5]]) { p.ellipse(x, y, r + 1.6, r + 1.2, '#7a3440', { bevel: 2 }); p.ellipse(x, y, r, r * 0.92, '#f2e4c4', { bevel: 4, sheen: 0.8 }); p.glow(x + o.ex, y + 1, r * 0.42, '#ffb040', r * 1.6); p.ellipse(x + o.ex, y + 1, r * 0.16, r * 0.5, DARK, FLAT); }
      p.poly([[12, 38], [108, 38], [106, 45], [14, 45]], I, { bevel: 3, sheen: 0.4, tex: n }); teeth(p, [14, 45], [60, 47], [106, 45], 13, 8.5 + j * 0.2, '#f4e8d0', { vary: 0.35, fang: [3, 9] }); });
    // throat
    if (j > 1) { p.poly([[15, 44 + b - j * 0.6], [105, 44 + b - j * 0.6], [103, 56 + b], [17, 56 + b]], '#4a1020', { bevel: 3 }); }
    p.poly([[13, 50 + b], [107, 50 + b], [96, 80 + b], [24, 80 + b]], W, { bevel: 6, tex: wd }); strokes(p, [[[16, 60 + b], [104, 60 + b]], [[19, 70 + b], [101, 70 + b]]], 1.6, '#3a2216'); teeth(p, [14, 51 + b], [60, 53 + b], [106, 51 + b], 12, -8 - j * 0.2, '#e8dcc0', { vary: 0.4, fang: [2, 8] }); p.poly([[11, 48 + b], [109, 48 + b], [108, 54 + b], [12, 54 + b]], I, { bevel: 3, sheen: 0.4, tex: n }); for (const x of [18, 56, 92]) p.poly([[x, 50 + b], [x + 9, 50 + b], [x + (x < 40 ? 12 : x > 80 ? 5 : 8), 81 + b], [x + (x < 40 ? 4 : x > 80 ? -3 : 1), 81 + b]], I, { bevel: 2, sheen: 0.3, tex: n }); dots(p, [[23, 56, 1.4], [27, 74, 1.4], [60.5, 57, 1.4], [60.5, 74, 1.4], [96, 56, 1.4], [94, 74, 1.4]].map(q => [q[0], q[1] + b, q[2]]), '#b8b4c0');
    p.tube([[52, 48 + b], [50, 58 + b], o.t1, o.t2], 8.5, 4, '#c04a58', { bevel: 5, sheen: 0.9 }); p.line([[52, 52 + b], [50, 60 + b], o.t1], 1.2, '#7a2030'); drip(p, o.t2[0] + 1, o.t2[1] + 3, 6, 1.3, '#d8c8b0');
    // the last man to check it
    p.poly([[80, 46 + b], [90, 45 + b], [92, 60 + b], [82, 62 + b]], '#4a5a72', { bevel: 3 }); p.limb(87, 60 + b, 88, 68 + b, 3, 2.6, '#c0a090', { bevel: 2 }); for (const k of [-3, 0, 3]) p.limb(88 + k * 0.6, 68 + b, 88 + k, 74 + b, 1.2, 0.9, '#c0a090', { bevel: 1 });
  }
  def('saltmine_cart', 120, 112, 0.98, (p, o) => p.with({ x: 0, y: 15 }, () => cart(p, o)), [
    { b: 0, j: 2, lr: 0, wr: 0, ex: 0, t1: [44, 66], t2: [46, 76] }, { b: 1, j: 5, lr: -0.03, wr: 0.2, ex: 1.6, t1: [42, 68], t2: [48, 79] }, { b: 2, j: 12.5, lr: -0.08, wr: 0.9, ex: -1, t1: [36, 62], t2: [22, 72] }]);

  /* he will be docking you for this */
  function foreman(p, o) {
    const skin = '#b08a78', vest = '#3f4a5c', sh = '#cfc4b0', b = o.b, n = mottle(27, 2, 0.6);
    for (const s of [-1, 1]) { p.poly([[80 + s * 5, 106], [80 + s * 30, 102], [80 + s * 32, 138], [80 + s * 8, 140]], '#4a3a34', { bevel: 7, tex: n, dark: s > 0 ? 0.2 : 0 }); p.blob([[80 + s * 6, 150], [80 + s * 8, 138], [80 + s * 24, 136], [80 + s * 40, 144], [80 + s * 40, 150]], '#2c2024', { bevel: 5, sheen: 0.4 }); crust(p, [[80 + s * 8, 126], [80 + s * 24, 120], [80 + s * 30, 130], [80 + s * 16, 136]]); }
    // right arm is a drill made of the mine
    const drill = () => { joint(p, [112, 62 + b], o.elR, o.haR, 15, 13, 11, sh, { bevel: 9, tex: n, dark: 0.15 }); p.with({ x: o.haR[0], y: o.haR[1], rot: o.raR }, () => { spars(p, [[-2, -13, -0.5, 26, 7], [-2, 13, 0.5, 26, 7], [4, -8, -0.25, 40, 9], [4, 9, 0.22, 38, 9], [4, 0, 0, 58, 12]]); p.poly([[-10, -14], [5, -15], [7, 15], [-10, 14]], '#6c6874', { bevel: 4, sheen: 0.5, tex: n }); dots(p, [[-4, -9, 1.6], [-4, 0, 1.6], [-4, 9, 1.6]], '#c8c4d0'); }); }; if (!o.open) drill();
    p.blob([[42, 58 + b], [62, 46 + b], [80, 44 + b], [98, 46 + b], [118, 58 + b], [122, 84 + b], [112, 112], [80, 118], [48, 112], [38, 84 + b]], sh, { bevel: 18, tex: n }); p.poly([[52, 50 + b], [72, 48 + b], [80, 74 + b], [88, 48 + b], [108, 50 + b], [114, 84 + b], [106, 114], [80, 120], [54, 114], [46, 84 + b]], vest, { bevel: 10, tex: n, clip: true }); p.line([[80, 74 + b], [80, 118]], 1.6, '#1c2230', { clip: true }); for (const y of [80, 90, 100, 110]) p.ellipse(84, y + b * 0.5, 2, 2, '#c8a448', { bevel: 1, sheen: 1 });
    p.poly([[74, 50 + b], [86, 50 + b], [84, 72 + b], [80, 78 + b], [76, 72 + b]], '#8c2c30', { bevel: 3 }); p.part('#c8a448', c => { c.lineWidth = 1.8; c.moveTo(84, 92); c.quadraticCurveTo(98, 106, 106, 92); c.stroke(); return 'stroked'; }, { bevel: 1, sheen: 1 }); p.ellipse(106, 96, 6, 6, '#c8a448', { bevel: 3, sheen: 1 }); p.ellipse(106, 96, 4, 4, '#f4ecd0', FLAT); strokes(p, [[[106, 96], [106, 93]], [[106, 96], [108, 97]]], 1, DARK, { clip: true });
    // time cards in the pocket, one is yours
    for (const [i, c] of [[0, '#e8dcb8'], [1, '#d8c8a0'], [2, '#f0e6c8']]) p.with({ x: 58 + i * 4, y: 82 + b - i, rot: -0.2 + i * 0.2 }, () => { p.rect(-4, -9, 8, 12, c, { bevel: 1 }); p.line([[-2, -6], [2, -6]], 1, '#7a5a48'); }); p.rect(52, 84 + b, 19, 14, '#333d4e', { bevel: 2 });
    crust(p, [[40, 62 + b], [58, 48 + b], [64, 54 + b], [50, 64 + b], [44, 80 + b]]); spars(p, [[50, 54 + b, -2.2, 28, 6.4], [58, 48 + b, -1.85, 21, 5.6], [44, 62 + b, -2.7, 22, 5.6], [104, 50 + b, -1.15, 24, 6], [112, 56 + b, -0.75, 24, 6], [40, 72 + b, -3.0, 15, 4.6]]);
    if (o.open) drill(); joint(p, [46, 64 + b], o.elL, o.haL, 14, 11, 9.4, sh, { bevel: 9, tex: n }); { const a = Math.atan2(o.haL[1] - o.elL[1], o.haL[0] - o.elL[0]); p.with({ x: o.haL[0], y: o.haL[1], rot: a }, () => p.rect(-9, -10, 6, 20, '#8a7a68', { bevel: 3 })); } hand(p, o.haL[0], o.haL[1], o.raL, 2.1, skin, { spread: 0.3, curl: 0.75, width: 2.9 });
    if (o.open) p.with({ x: o.haL[0], y: o.haL[1], rot: o.raL }, () => { p.blob([[-3, -10], [10, -12], [18, -7], [19, 5], [12, 11], [-3, 10]], skin, { bevel: 7, tex: n }); strokes(p, [[[9, -6], [18, -5]], [[9, -1], [19, 0]], [[9, 5], [18, 5]]], 1.6, '#6e4c44'); p.tube([[0, 8], [8, 9], [13, 3]], 3.6, 3, skin, { bevel: 3 }); });
    p.with({ x: o.hx, y: o.hy + b, ox: 80, oy: 46, rot: o.tilt }, () => {
      p.blob([[60, 30], [65, 15], [80, 10], [95, 15], [100, 30], [98, 46], [80, 55], [62, 46]], skin, { bevel: 11, tex: n }); p.ellipse(59, 33, 4, 6, skin, { bevel: 3 }); p.ellipse(101, 33, 4, 6, skin, { bevel: 3, dark: 0.2 }); p.poly([[63, 27], [77, 31], [77, 36], [66, 35]], HOLE, FLAT); p.poly([[97, 27], [83, 31], [83, 36], [94, 35]], HOLE, FLAT); p.glow(71.6, 32.6, 2.1 * o.e, '#ffc080', 10); p.glow(88.4, 32.6, 2.1 * o.e, '#ffc080', 10); polys(p, [[[62, 23], [78, 28], [78, 32], [62, 28]], [[98, 23], [82, 28], [82, 32], [98, 28]]], WHITE, { bevel: 1 });
      p.blob([[75, 34], [80, 31], [85, 34], [87, 42], [80, 45], [73, 42]], '#c48a74', { bevel: 5 }); p.blob([[70, 44], [90, 44], [88, 50 + o.j], [80, 53 + o.j], [72, 50 + o.j]], HOLE, FLAT); teeth(p, [71, 49 + o.j], [80, 55 + o.j], [89, 49 + o.j], 6, -4, '#e8dcb8', { blunt: 1 });
      // moustache: load-bearing
      p.blob([[80, 41], [92, 41], [106, 46 + o.ms], [114, 40 + o.ms], [110, 52 + o.ms], [94, 52], [80, 48]], WHITE, { bevel: 5, tex: n, dark: 0.1 }); p.blob([[80, 41], [68, 41], [54, 46 + o.ms], [46, 40 + o.ms], [50, 52 + o.ms], [66, 52], [80, 48]], WHITE, { bevel: 5, tex: n }); spars(p, [[50, 46 + o.ms, 2.6, 12, 3], [58, 50 + o.ms, 2.0, 13, 3.4], [110, 46 + o.ms, 0.55, 12, 3], [102, 50 + o.ms, 1.1, 13, 3.4]]);
      p.blob([[56, 24], [60, 8], [80, -1], [100, 8], [104, 24], [92, 26], [68, 26]], '#c8a03c', { bevel: 9, sheen: 0.5, tex: n }); p.poly([[76, -2], [84, -2], [85, 22], [75, 22]], '#d8b44c', { bevel: 3, clip: true }); p.ellipse(80, 24, 28, 4.6, '#a8802c', { bevel: 2, sheen: 0.4 }); lamp(p, 80, 12, 6, o.e); crust(p, [[60, 10], [70, 3], [70, 9], [63, 16]]); });
  }
  def('saltmine_foreman', 176, 156, 1.25, (p, o) => p.with({ x: 6, y: 4 }, () => foreman(p, o)), [
    { b: 0, elL: [30, 86], haL: [32, 110], raL: 1.4, elR: [131, 80], haR: [131, 92], raR: 1.3, hx: 0, hy: 0, tilt: 0, j: 0, ms: 0, e: 1 }, { b: 2, elL: [29, 88], haL: [32, 113], raL: 1.4, elR: [132, 82], haR: [132, 94], raR: 1.42, hx: 0, hy: 1, tilt: 0.04, j: 0, ms: 3, e: 0.8 },
    { b: 3, elL: [22, 66], haL: [18, 36], raL: -1.2, open: 0.8, elR: [128, 88], haR: [106, 98], raR: 2.6, hx: -2, hy: 5, tilt: -0.08, j: 9, ms: -5, e: 1.4 }]);
})(typeof window !== 'undefined' ? window : globalThis);
