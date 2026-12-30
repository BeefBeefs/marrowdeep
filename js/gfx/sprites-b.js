/* Marrowdeep enemies, biomes 4 to 7 (Rimevault, Gilded Reliquary, Weeping Hollow, Black Court).
   Every enemy is one function(p, pose): the three frames differ only by the pose object handed to it. */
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
  /* the same picture on a larger canvas, dx in from the left and dy down from the top, for poses that need more room */
  const roomy = (fn, dx, dy) => (p, o) => p.with({ x: dx, y: dy }, () => fn(p, o));
  const UP = -PI / 2, DOWN = PI / 2;

  /* =====================================================================================
     4. Rimevault
     ===================================================================================== */
  const ICE = '#8fd3ea', DEEPICE = '#4f8fc4', SNOW = '#dfeef4', COLD = '#a8f4ff';

  /* a corpse the frost would not let go of: one arm has frozen into a blade */
  function icewight(p, o) {
    const skin = '#8196ad', rag = '#7a3348', bone = '#d9dccb', b = o.b;
    // spears of ice through the back
    crystals(p, [[36, 44 + b, -2.35, 30, 5], [31, 50 + b, -2.8, 24, 4], [62, 42 + b, -0.85, 26, 5], [67, 50 + b, -0.35, 18, 4], [44, 38 + b, -1.95, 26, 4]], DEEPICE);
    // legs: one frozen into a block of ice
    joint(p, [56, 72], [61, 86], [59, 100], 5, 3.6, 3, skin, { bevel: 3, dark: 0.15 });
    p.blob([[55, 99], [62, 97], [68, 102], [66, 104], [54, 104]], skin, { bevel: 2 });
    joint(p, [40, 72], [36, 86], [37, 100], 5, 4, 3.4, skin, { bevel: 3 });
    p.poly([[29, 104], [27, 95], [32, 88], [38, 92], [43, 86], [47, 96], [46, 104]], ICE, { bevel: 3, sheen: 0.5 });
    p.line([[32, 90], [35, 97], [33, 103]], 1, '#f0fbff'); p.line([[42, 89], [41, 98]], 1, '#f0fbff');
    // loincloth rag
    p.poly([[36, 66 + b], [60, 66 + b], ...hem(63, 82, 34, 84, 4, 9, 3)], rag, { bevel: 4, tex: mottle(4, 2, 0.5) });
    strokes(p, [[[42, 69], [41, 84]], [[49, 69], [50, 82]], [[56, 69], [58, 84]]], 1, '#3d1426');
    // far arm
    joint(p, [62, 46 + b], o.elR, o.haR, 4.6, 3.2, 2.6, skin, { bevel: 3, dark: 0.2 });
    hand(p, o.haR[0], o.haR[1], o.raR, 0.9, skin, { claws: '#2b2436', spread: o.open ? 1 : 0.5, hook: 1, len: 1.15 });
    // torso: caved-in belly, ribs through the skin
    p.blob([[34, 42 + b], [48, 37 + b], [63, 42 + b], [62, 55 + b], [55, 64 + b], [57, 72], [39, 72], [41, 63 + b], [33, 54 + b]], skin, { bevel: 8, tex: mottle(2, 2, 0.6) });
    p.blob([[42, 58 + b], [54, 58 + b], [52, 68], [44, 68]], '#4a5570', { bevel: 3, dark: 0.3 });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.tube([[48 + s * 1, 46 + i * 4.4 + b], [48 + s * 8, 45 + i * 4.6 + b], [48 + s * (11 - i), 49 + i * 4.2 + b]], 1.5, 1, bone, { bevel: 2, edge: false, dark: s > 0 ? 0.35 : 0 });
    strokes(p, [[[48, 42 + b], [48, 60 + b]]], 2, bone, { dark: 0.2 });
    // scarf frozen mid flap
    p.blob([[37, 40 + b], [48, 37 + b], [60, 40 + b], [59, 46 + b], [48, 48 + b], [37, 46 + b]], rag, { bevel: 3 });
    p.poly([[56, 44 + b], [62, 43 + b], [70, 58], [65, 60], [64, 66], [59, 57]], rag, { bevel: 2 });
    // blade arm
    joint(p, [34, 46 + b], o.elL, o.haL, 5.2, 4, 3.6, skin, { bevel: 3 });
    crystal(p, o.haL[0], o.haL[1], o.raL, o.bl, 5.6, ICE, { sheen: 0.4 });
    crystal(p, o.haL[0] + 2, o.haL[1], o.raL + 0.5, 17, 3.5, ICE); crystal(p, o.haL[0] - 2, o.haL[1], o.raL - 0.6, 14, 3.5, ICE);
    // head, tilted, lower jaw hanging
    p.with({ x: o.hx, y: o.hy + b, rot: o.tilt, ox: 47, oy: 32 }, () => {
      p.blob([[40, 33], [47, 31], [55, 33], [54, 40 + o.jaw], [48, 43 + o.jaw], [41, 40 + o.jaw]], skin, { bevel: 3, dark: 0.2 });
      p.blob([[42, 33], [53, 33], [52, 38 + o.jaw], [47, 40 + o.jaw], [43, 38 + o.jaw]], '#1d1024', FLAT);
      teeth(p, [43, 39 + o.jaw], [47, 42 + o.jaw], [52, 39 + o.jaw], 5, -3, bone);
      p.blob([[36, 20], [41, 13], [50, 12], [58, 18], [58, 27], [54, 33], [47, 35], [40, 33], [36, 27]], skin, { bevel: 7, light: 0.15 });
      teeth(p, [41, 33], [47, 35.5], [54, 33], 6, 3.4, bone, { fang: [1, 4] });
      p.blob([[38, 23], [42, 21], [46, 24], [44, 28], [39, 28]], '#1d1024', FLAT); p.blob([[49, 24], [53, 21], [57, 23], [56, 28], [51, 28]], '#1d1024', FLAT);
      p.poly([[46, 28], [49, 28], [47.5, 32]], '#1d1024', FLAT);
      p.glow(42, 25, o.eye, COLD, 8); p.glow(53, 25, o.eye, COLD, 8);
      // frost cap and crown of shards
      p.poly([[35, 22], [36, 15], [41, 10], [50, 9], [58, 14], [60, 22], [56, 19], [53, 22], [49, 18], [45, 21], [41, 18], [38, 23]], SNOW, { bevel: 3 });
      crystals(p, [[38, 15, -2.3, 13, 3], [43, 12, -1.85, 14, 3], [48, 12, -1.5, 10, 3], [53, 12, -1.2, 15, 3], [57, 16, -0.75, 12, 3]], ICE);
    });
    // icicles hanging from the shoulders
    polys(p, [[[31, 50 + b], [35, 50 + b], [33, 58 + b]], [[60, 50 + b], [63, 50 + b], [62, 57 + b]]], SNOW);
  }
  def('icewight', 108, 110, 1.0577, roomy(icewight, 6, 6), [
    { b: 0, elL: [22, 60], haL: [18, 72], raL: 1.75, bl: 31, elR: [73, 58], haR: [74, 70], raR: 1.5, hx: 0, hy: 0, tilt: -0.1, jaw: 0, eye: 1.8 },
    { b: 1, elL: [20, 60], haL: [15, 73], raL: 1.86, bl: 30, elR: [75, 58], haR: [77, 71], raR: 1.3, hx: 0, hy: 1, tilt: -0.04, jaw: 1, eye: 1.4 },
    { b: 2, elL: [15, 47], haL: [13, 33], raL: -1.72, bl: 34, elR: [78, 54], haR: [84, 44], raR: -0.9, hx: 2, hy: 5, tilt: 0.12, jaw: 6, eye: 2.4, open: 1 }
  ]);

  /* front-on wolf, all shoulders and hackles */
  function frostwolf(p, o) {
    const fur = '#a9bccb', dark = '#4b5a78', b = o.b, n = mottle(6, 2, 0.7);
    // tail and hindquarters behind
    const t = o.tail; p.tube([[72, 48], [84, 45], [93, 36 + t * 0.6]], 6, 8, dark, { bevel: 5, tex: n });
    p.poly([[84, 40 + t * 0.5], [87, 29 + t], [84, 28 + t], [89, 20 + t], [87, 17 + t], [97, 6 + t], [98, 15 + t], [102, 17 + t], [101, 25 + t], [103, 30 + t], [99, 35 + t], [100, 42 + t * 0.6], [90, 46]], dark, { bevel: 4, tex: n }); p.poly([[87, 17 + t], [97, 6 + t], [98, 15 + t], [102, 17 + t], [98, 21 + t], [95, 18 + t], [92, 23 + t], [89, 20 + t]], '#d6e2ea', { bevel: 2 });
    joint(p, [74, 50], [82, 64], [76, 80], 8, 5, 3.4, dark, { bevel: 4 }); joint(p, [32, 50], [24, 64], [29, 80], 8, 5, 3.4, dark, { bevel: 4 });
    for (const x of [28, 77]) { p.blob([[x - 7, 83], [x - 5, 77], [x + 4, 77], [x + 7, 83]], dark, { bevel: 3 }); polys(p, [-5, -1, 3].map(q => [[x + q, 80], [x + q + 2.6, 80], [x + q + 1.3, 84]]), '#20182c'); }
    // ice hackles
    crystals(p, [[36, 26, -2.2, 20, 4], [44, 23, -1.85, 19, 4.6], [60, 22, -1.35, 19, 4.6], [69, 25, -0.9, 20, 4], [77, 34, -0.55, 18, 4], [28, 34, -2.6, 17, 4], [52, 23, -1.55, 21, 5]].map(c => [c[0], c[1] + b, c[2], c[3], c[4]]), DEEPICE);
    // barrel of the body and ruff
    shag(p, 52, 40 + b, 29, 25, 15, 0.17, dark, { bevel: 11, tex: n }, 4);
    // forelegs, planted wide
    for (const s of [-1, 1]) {
      const L = s < 0 ? o.legL : o.legR;
      joint(p, [52 + s * 19, 46 + b], L[0], L[1], 9.5, 6, 4.6, fur, { bevel: 5, tex: n, dark: s > 0 ? 0.25 : 0 });
      p.blob([[L[1][0] - 8, L[1][1] + 4], [L[1][0] - 5, L[1][1] - 2], [L[1][0] + 5, L[1][1] - 2], [L[1][0] + 8, L[1][1] + 4]], fur, { bevel: 4, dark: s > 0 ? 0.2 : 0 });
      polys(p, [-6, -1.5, 3].map(q => [[L[1][0] + q, L[1][1] + 1], [L[1][0] + q + 3, L[1][1] + 1], [L[1][0] + q + 1.5, L[1][1] + 6]]), '#20182c');
    }
    shag(p, 52, 50 + b, 21, 19, 11, 0.24, fur, { bevel: 8, tex: n }, 8);
    // somebody's, once: the collar, and a tag nobody reads
    p.tube([[34, 58 + b], [42, 66 + b], [52, 70 + b], [62, 66 + b], [70, 58 + b]], 2.4, 2.4, '#b8323c', { bevel: 2 }); if (o.jaw > 3) p.line([[70, 59 + b], [o.tag, 66 + b]], 2, '#6b3d1c'); const ty = o.jaw > 3 ? 68 : 75; p.ellipse(o.tag, ty + b, 3.6, 3.8, '#dba336', { bevel: 2, sheen: 0.8 }); rects(p, [[o.tag - 1, ty - 1 + b, 2, 2]], '#6b3d1c');
    p.with({ x: o.hx, y: o.hy + b, ox: 52, oy: 44, sx: o.hs, sy: o.hs, rot: o.tilt }, () => {
      const j = o.jaw;
      // ears, one torn
      p.poly([[31, 36], [27, 8], [47, 25]], fur, { bevel: 3 }); p.poly([[33, 30], [30, 15], [41, 26]], '#c07f8c', FLAT);
      p.poly([[73, 36], [77, 13], [73, 15], [71, 8], [57, 25]], fur, { bevel: 3, dark: 0.15 }); p.poly([[70, 30], [72, 17], [63, 26]], '#a5667a', FLAT);
      // lower jaw first, then the open mouth, then the muzzle over it
      p.blob([[41, 52], [63, 52], [61, 62 + j], [56, 67 + j], [48, 67 + j], [43, 62 + j]], fur, { bevel: 5, dark: 0.35, tex: n });
      if (j > 3) {
        p.blob([[42, 50], [62, 50], [60, 60 + j], [55, 64 + j], [49, 64 + j], [44, 60 + j]], '#5c1430', { bevel: 5 });
        p.blob([[47, 56 + j * 0.4], [57, 56 + j * 0.4], [57, 62 + j], [52, 64 + j], [47, 62 + j]], '#d8627a', { bevel: 3, sheen: 0.6 });
        strokes(p, [[[52, 57 + j * 0.4], [52, 62 + j]]], 1, '#8d2c4a');
        teeth(p, [44, 58 + j], [52, 69 + j], [60, 58 + j], 6, -3.6, '#fff3dc', { fang: [0, 5] });
      }
      // skull: wedge with cheek fur
      p.poly([[33, 28], [42, 23], [52, 26], [62, 23], [71, 28], [73, 38], [78, 46], [70, 47], [72, 54], [64, 52], [60, 56], [44, 56], [40, 52], [32, 54], [34, 47], [26, 46], [31, 38]], fur, { bevel: 8, tex: n });
      // dark mask running down the brow
      p.poly([[52, 24], [58, 28], [56, 40], [60, 47], [52, 44], [44, 47], [48, 40], [46, 28]], dark, { bevel: 3, clip: true });
      // muzzle
      p.blob([[43, 43], [52, 38], [61, 43], [63, 52], [57, 57], [52, 56], [47, 57], [41, 52]], '#d6e2ea', { bevel: 6, light: 0.1 });
      strokes(p, [[[45, 46], [49, 44]], [[59, 46], [55, 44]], [[44, 49], [48, 47]], [[60, 49], [56, 47]]], 1, '#6d7f98');
      p.blob([[47, 42], [52, 40], [57, 42], [55, 47], [52, 48.5], [49, 47]], '#241a30', { bevel: 2, sheen: 1, edge: false });
      strokes(p, [[[52, 48], [52, 53]], [[42, 52], [47, 56], [52, 53], [57, 56], [62, 52]]], 1.4, '#31182e');
      polys(p, [[[43.5, 54], [47.5, 55.5], [45, 63]], [[60.5, 54], [56.5, 55.5], [59, 63]], [[49, 55], [51.5, 54], [50.2, 58.5]], [[52.5, 54], [55, 55], [53.8, 58.5]]], '#fff3dc');
      // brows down, eyes lit
      polys(p, [[[35, 31], [47, 37], [46, 42], [37, 38]], [[69, 31], [57, 37], [58, 42], [67, 38]]], '#1e1630', { clip: true });
      p.glowPath(COLD, c => { c.moveTo(38, 35.5); c.lineTo(46, 39.5); c.lineTo(41, o.blink ? 38.5 : 41); c.closePath(); c.moveTo(66, 35.5); c.lineTo(58, 39.5); c.lineTo(63, o.blink ? 38.5 : 41); c.closePath(); });
      p.glow(43, 38.7, o.blink ? 0.6 : 1.3, '#ffffff', 9); p.glow(61, 38.7, o.blink ? 0.6 : 1.3, '#ffffff', 9);
    });
    // breath smoking in the cold
    if (o.puff) p.glow(52, 70, 0.01, '#cfeeff', o.puff);
  }
  def('frostwolf', 104, 84, 0.75, frostwolf, [
    { b: 0, tail: 0, tag: 52, legL: [[29, 62], [31, 78]], legR: [[75, 62], [73, 78]], hx: 0, hy: 2, hs: 0.95, tilt: 0, jaw: 0 },
    { b: 1, tail: 4, tag: 54, legL: [[28, 62], [31, 78]], legR: [[76, 62], [73, 78]], hx: 0, hy: 3, hs: 0.95, tilt: 0.03, jaw: 0, blink: 1, puff: 10 },
    { b: -1, tail: -5, tag: 71, legL: [[18, 46], [15, 36]], legR: [[80, 60], [80, 78]], hx: 0, hy: -1, hs: 1.12, tilt: -0.08, jaw: 9, puff: 14 }
  ]);

  /* a walking glacier with a previous visitor still in it */
  function glacier(p, o) {
    const b = o.b, face = (pts, l, col) => p.poly(pts, col || ICE, { bevel: 2, dither: 0.25, light: l > 0 ? l : 0, dark: l < 0 ? -l : 0, sheen: 0.3 });
    const facet = (pts, l) => p.poly(pts, ICE, opt(CLIP, { light: l > 0 ? l : 0, dark: l < 0 ? -l : 0 }));
    // legs: stub columns
    face([[30, 78], [50, 76], [52, 92], [54, 108], [24, 108], [28, 94]], -0.3, DEEPICE); facet([[30, 78], [38, 78], [36, 108], [24, 108], [28, 94]], 0.1);
    face([[60, 76], [82, 78], [84, 94], [90, 108], [59, 108], [62, 92]], -0.6, DEEPICE); facet([[60, 76], [68, 77], [68, 108], [59, 108], [62, 92]], -0.1);
    // back spines
    crystals(p, [[30, 34, -2.3, 24, 7], [42, 25, -1.9, 23, 8], [70, 25, -1.25, 24, 9], [84, 32, -0.75, 24, 7], [56, 20, -1.6, 20, 7]].map(c => [c[0], c[1] + b, c[2], c[3], c[4]]), DEEPICE);
    const arm = (S, E, H, k, flip) => {
      const d = H[1] > E[1] ? 1 : -1;
      face([[E[0] - 8, E[1] - d * 4], [E[0] + 8, E[1] - d * 4], [H[0] + 11, H[1]], [H[0] - 11, H[1]]], k - 0.45, DEEPICE); facet([[E[0] - 8, E[1] - d * 4], [E[0] - 1, E[1] - d * 4], [H[0] - 3, H[1]], [H[0] - 11, H[1]]], k - 0.1);
      face([[S[0] - 9, S[1] - 6], [S[0] + 9, S[1] - 8], [E[0] + 9, E[1] - 1], [E[0] + 4, E[1] + 5], [E[0] - 9, E[1] + 3]], k - 0.2, DEEPICE);
      // fist: a boulder with split knuckles
      p.with({ x: H[0], y: H[1], sx: flip, rot: 0 }, () => {
        face([[-14, -9], [-4, -15], [10, -12], [16, 0], [12, 12], [-2, 15], [-14, 9]], k); facet([[-14, -9], [-4, -15], [0, -4], [-10, 2]], k + 0.5); facet([[0, -4], [16, 0], [12, 12], [2, 8]], k - 0.4);
        strokes(p, [[[-9, 5], [-8, 13]], [[-1, 7], [0, 14]], [[7, 4], [8, 12]]], 1.5, '#23406c'); p.line([[-13, -8], [-4, -14], [9, -11]], 1, '#f4fdff', { clip: true });
      });
    };
    arm([84, 42 + b], o.elR, o.haR, -0.25, 1);
    // torso: one huge cracked block
    face([[24, 40 + b], [36, 26 + b], [58, 22 + b], [82, 28 + b], [92, 44 + b], [84, 66 + b], [80, 82], [56, 86], [32, 82], [27, 62 + b]], 0);
    facet([[24, 40 + b], [36, 26 + b], [58, 22 + b], [44, 42 + b], [30, 56 + b]], 0.55); facet([[82, 28 + b], [92, 44 + b], [84, 66 + b], [74, 48 + b]], -0.45); facet([[84, 66 + b], [80, 82], [56, 86], [66, 70 + b]], -0.7); facet([[32, 82], [27, 62 + b], [44, 70 + b], [56, 86]], -0.3);
    // the visitor: seen dimly, one hand flat against the ice
    p.blob([[42, 44 + b], [56, 38 + b], [72, 44 + b], [74, 64 + b], [68, 80], [46, 80], [40, 62 + b]], '#2d5688', opt(CLIP, { alpha: 0.75 }));
    p.with({ y: b }, () => {
      p.blob([[46, 80], [47, 68], [58, 64], [68, 69], [69, 80]], '#5b4a44', opt(CLIP, { bevel: 5, alpha: 0.8 }));
      p.blob([[50, 52], [57, 46], [64, 51], [64, 60], [58, 66], [51, 61]], '#b98f7d', { bevel: 5, clip: true, edge: false, alpha: 0.9 });
      p.blob([[48, 52], [50, 45], [58, 42], [66, 46], [67, 53], [58, 49]], '#5a4031', { bevel: 3, clip: true, edge: false });
      dots(p, [[54, 54.5, 1.9], [61, 54.5, 1.9]], '#e9e4d2', { clip: true }); dots(p, [[54.5, 55, 0.8], [61, 55, 0.8]], '#1c1026', { clip: true });
      dots(p, [[57.7, 61, 2.2, o.scream ? 3 : 1.6]], '#2a1020', { clip: true });
      p.part('#c79d88', c => { c.lineWidth = 2.2; [[[43, 66], [40, 59]], [[45, 65], [44, 57]], [[48, 65], [48, 58]], [[50, 67], [52, 61]]].forEach(l => trace(c, l)); c.stroke(); return 'stroked'; }, { bevel: 0, clip: true });
      p.ellipse(46.5, 69, 4, 4, '#c79d88', { bevel: 2, clip: true, edge: false });
      // glare over the window
      polys(p, [[[62, 40], [68, 41], [52, 80], [47, 80]], [[71, 45], [73, 47], [62, 78], [60, 78]]], '#d9f4ff', { clip: true, alpha: 0.28 });
    });
    strokes(p, [[[74, 28 + b], [77, 38 + b], [73, 46 + b], [78, 58 + b]], [[30, 60 + b], [35, 66 + b], [33, 74]], [[77, 38 + b], [84, 43 + b]]], 1, '#f0fbff');
    // head: a small angry wedge sunk between the shoulders
    p.with({ x: o.hx, y: o.hy + b, ox: 57, oy: 22 }, () => {
      face([[43, 18], [50, 6], [64, 5], [72, 16], [69, 30], [58, 35], [46, 30]], 0.1); facet([[43, 18], [50, 6], [57, 15], [54, 24]], 0.6); facet([[64, 5], [72, 16], [69, 30], [62, 18]], -0.4);
      p.poly([[45, 17], [56, 20], [70, 16], [69, 23], [58, 24], [46, 24]], '#1a2f58', FLAT);
      p.glowPath('#ffffff', c => { c.moveTo(47.5, 18.5); c.lineTo(55, 21.5); c.lineTo(49, 23); c.closePath(); c.moveTo(68, 18); c.lineTo(60, 21.5); c.lineTo(66, 23); c.closePath(); }); p.glow(51, 21, 0.6, COLD, o.eye); p.glow(65, 21, 0.6, COLD, o.eye);
      const m = o.mouth; p.poly([[50, 27], [66, 27], [64, 30 + m], [52, 30 + m]], '#1a2f58', FLAT); teeth(p, [50, 27], [58, 27.5], [66, 27], 5, 3, SNOW); if (m > 2) teeth(p, [52, 30 + m], [58, 31 + m], [64, 30 + m], 4, -3, SNOW);
    });
    arm([28, 44 + b], o.elL, o.haL, 0.15, 1);
    // snow settled on the shoulders
    p.blob([[22, 41 + b], [30, 32 + b], [40, 28 + b], [42, 33 + b], [36, 38 + b], [34, 45 + b], [28, 42 + b], [25, 48 + b]], SNOW, { bevel: 3 }); p.blob([[76, 29 + b], [84, 30 + b], [93, 43 + b], [89, 43 + b], [88, 48 + b], [84, 39 + b], [78, 36 + b]], SNOW, { bevel: 3 });
  }
  def('glacier', 112, 108, 1.05, glacier, [
    { b: 0, elL: [17, 64], haL: [16, 85], elR: [95, 64], haR: [94, 85], hx: 0, hy: 0, eye: 9, mouth: 1 },
    { b: 1, elL: [16, 65], haL: [16, 87], elR: [96, 65], haR: [94, 87], hx: 0, hy: 1, eye: 6, mouth: 1 },
    { b: 4, elL: [14, 28], haL: [19, 16], elR: [98, 30], haR: [94, 17], hx: 0, hy: 5, eye: 13, mouth: 6, scream: 1 }
  ]);

  /* a pilgrim who looked at the snow too long. He navigates by sound, and by hitting things */
  function snowblind(p, o) {
    const coat = '#3f7472', furc = '#a58c78', band = '#f2ead8', dk = '#3a2f44', b = o.b, n = mottle(11, 2, 0.6);
    // coat back flaps and boots
    p.poly([[28, 62], [60, 62], [66, 92], [22, 92]], '#24404a', { bevel: 4 });
    for (const s of [-1, 1]) { p.limb(44 + s * 8, 78, 44 + s * 9, 95, 6, 5, dk, { bevel: 4 }); p.blob([[44 + s * 9 - 7, 97], [44 + s * 9, 92], [44 + s * 9 + 7, 97], [44 + s * 9 + 8, 103], [44 + s * 9 - 8, 103]], '#7a4a38', { bevel: 4 }); strokes(p, [[[44 + s * 9 - 5, 88], [44 + s * 9 + 5, 90]], [[44 + s * 9 - 5, 92], [44 + s * 9 + 5, 94]]], 1.5, band); }
    // far arm holding the cold lantern
    joint(p, [60, 48 + b], o.elR, o.haR, 7.5, 6, 5, coat, { bevel: 5, dark: 0.25, tex: n });
    shag(p, o.haR[0], o.haR[1], 6, 5, 8, 0.25, furc, { bevel: 3, dark: 0.15 }, 3);
    // coat: heavy, crossed over, belted with rope
    p.poly([[25, 48 + b], [34, 40 + b], [54, 40 + b], [63, 48 + b], [63, 64], [68, 84], ...hem(69, 88, 19, 88, 6, 6, 5), [24, 64]], coat, { bevel: 10, tex: n });
    strokes(p, [[[30, 68], [26, 86]], [[38, 70], [36, 88]], [[56, 69], [61, 86]], [[47, 70], [49, 88]]], 1.4, '#1f3d46');
    p.poly([[48, 44 + b], [56, 44 + b], [44, 70], [46, 90], [40, 90], [37, 68]], furc, { bevel: 3, tex: n });
    shag(p, 44, 88, 23.5, 4, 18, 0.18, furc, { bevel: 3, tex: n }, 6);
    p.tube([[24, 66], [36, 70], [52, 70], [64, 65]], 2.2, 2.2, '#c6a46a', { bevel: 2 }); strokes(p, [[[28, 66], [31, 70]], [[36, 68], [39, 72]], [[46, 68], [49, 72]], [[55, 67], [58, 70]]], 1, '#6b4a30');
    // rope tail, tin cup and a frostbitten finger or two kept for later
    p.line([[34, 70], [32, 80]], 1.5, '#c6a46a'); p.poly([[28, 79], [36, 79], [35, 86], [29, 86]], '#8d97a4', { bevel: 2, sheen: 0.8 });
    // near arm with the ice axe
    const ax = o.axe; p.with({ x: ax[0], y: ax[1], rot: ax[2], sx: ax[3], sy: ax[3] }, () => {
      p.limb(0, 22, 0, -30, 1.8, 1.8, '#8a6242', { bevel: 2 }); p.poly([[-1.6, 21], [1.6, 21], [0, 28]], '#aebdca', { bevel: 1, sheen: 0.9 });
      // long toothed pick one way, adze the other
      p.poly([[-20, -20], [-15, -28], [-6, -33], [3, -34], [4, -28], [-3, -27], [-5, -25], [-7, -27], [-9, -24], [-11, -26], [-14, -21]], '#aebdca', { bevel: 2, sheen: 0.9 }); p.poly([[3, -34], [10, -36], [12, -27], [4, -28]], '#aebdca', { bevel: 2, sheen: 0.9, dark: 0.15 }); p.poly([[-20, -20], [-17, -25], [-13, -25], [-14, -21]], '#c33a34', FLAT);
      rects(p, [[-2, -26, 4, 2], [-2, -10, 4, 2], [-2, -6, 4, 2]], band);
    });
    joint(p, [28, 49 + b], o.elL, o.haL, 8, 6.4, 5.4, coat, { bevel: 5, tex: n });
    shag(p, o.haL[0], o.haL[1], 6.5, 5.5, 9, 0.25, furc, { bevel: 3 }, 2);
    p.with({ x: o.haL[0], y: o.haL[1], rot: ax[2] }, () => { p.ellipse(0, 2, 4.6, 5, '#5c4038', { bevel: 3 }); strokes(p, [[[-3, 1], [3, 0]], [[-3, 4], [3, 3]]], 1, '#2c1a20'); });
    p.ellipse(o.haR[0] + 2, o.haR[1] + 1, 4.4, 4.6, '#5c4038', { bevel: 3, dark: 0.1 });
    // lantern
    p.with({ x: o.haR[0], y: o.haR[1] + 3, rot: o.swing }, () => {
      p.line([[0, 0], [0, 6]], 1.4, '#3a3040'); p.poly([[-5, 9], [0, 4], [5, 9]], '#59647a', { bevel: 2, sheen: 0.5 }); p.rect(-6, 9, 12, 15, '#59647a', { bevel: 2, sheen: 0.4 }); p.rect(-4, 11, 8, 11, '#1b2c48', FLAT); p.rect(-6, 23, 12, 3, '#59647a', { bevel: 1 });
      flame(p, 0, 21, 3.4, 9 + o.fl, o.fl * 0.4, ['#3b8ed0', '#8fe6ff', '#ffffff'], 17); p.line([[-0.5, 10], [-0.5, 23]], 1, '#59647a');
    });
    p.blob([[21, 47 + b], [27, 40 + b], [33, 40 + b], [32, 45 + b], [28, 46 + b], [26, 51 + b], [22, 51 + b]], SNOW, { bevel: 2 }); p.blob([[58, 41 + b], [64, 43 + b], [68, 50 + b], [64, 50 + b], [62, 53 + b], [59, 47 + b]], SNOW, { bevel: 2 });
    // hood
    p.with({ x: o.hx, y: o.hy + b, rot: o.tilt, ox: 44, oy: 40 }, () => {
      p.blob([[26, 38], [27, 20], [36, 8], [47, 5], [57, 11], [62, 24], [61, 39], [53, 46], [35, 46]], coat, { bevel: 9, tex: n, dark: 0.1 });
      // snow that has settled and seen no reason to leave
      p.blob([[28, 19], [31, 9], [39, 3], [49, 1], [58, 7], [62, 18], [56, 14], [52, 17], [47, 11], [41, 15], [35, 13]], SNOW, { bevel: 4 });
      shag(p, 44, 29, 15.5, 17, 14, 0.2, furc, { bevel: 5, tex: n }, 12);
      p.blob([[32, 28], [35, 23], [44, 23], [53, 23], [56, 28], [53, 39], [44, 43], [35, 39]], '#2a1722', { bevel: 0 });
      // face: blue nose, frozen beard, bandage over the eyes with something showing through
      p.blob([[34, 27], [37, 24], [44, 24], [51, 24], [54, 27], [51, 36], [44, 40], [37, 36]], '#b58d86', { bevel: 4, edge: false });
      p.poly([[31, 21], [44, 19], [57, 21], [57, 31], [44, 32], [31, 31]], band, { bevel: 2, light: 0.2 }); strokes(p, [[[33, 24], [44, 22.6], [55, 25]], [[34, 29], [46, 28], [55, 29]]], 1, '#b3a593');
      dots(p, [[39, 26.5, 2.3, 2], [49.5, 26.5, 2.3, 2]], '#b3283a', { clip: true }); strokes(p, [[[38.6, 28], [38, 38]], [[50, 28], [50.6, 36]]], 1, '#b3283a'); dots(p, [[39, 26.5, 1], [49.5, 26.5, 1]], '#4a0f22', { clip: true });
      p.ellipse(44.3, 32, 2.4, 2.8, '#6d86cc', { bevel: 2, edge: false });
      const m = o.mouth; dots(p, [[44, 36 + m * 0.3, 3.2, 1.2 + m * 0.6]], '#2a0f1c'); if (m) rects(p, [[42, 34, 1.5, 2], [45, 34, 1.5, 2]], '#e8dcc0');
      polys(p, [[[36, 35], [40, 38], [38, 47]], [[39, 38 + m], [43, 40 + m], [41, 52 + m]], [[42, 39 + m], [46, 39 + m], [44, 55 + m]], [[45, 40 + m], [49, 38 + m], [47, 51 + m]], [[48, 38], [52, 35], [50.5, 46]]], '#e8f4f8', { bevel: 1, light: 0.1 });
    });
  }
  def('snowblind', 116, 116, 1.1154, roomy(snowblind, 14, 12), [
    { b: 0, elL: [16, 60], haL: [17, 72], axe: [16, 74, -0.3, 1], elR: [72, 56], haR: [77, 48], swing: 0.06, fl: 0, hx: 0, hy: 0, tilt: 0.05, mouth: 0 },
    { b: 1, elL: [15, 61], haL: [17, 73], axe: [16, 75, -0.36, 1], elR: [73, 57], haR: [77, 49], swing: -0.08, fl: 1.5, hx: 1, hy: 0, tilt: 0.1, mouth: 0 },
    { b: 1, elL: [10, 52], haL: [14, 36], axe: [14, 37, -0.2, 1.18], elR: [70, 60], haR: [73, 68], swing: -0.25, fl: 3, hx: -1, hy: 3, tilt: -0.12, mouth: 3 }
  ]);

  /* the Pale Queen: a gown like a calving ice shelf, held open over a crinoline of ribs */
  function palequeen(p, o) {
    const gown = '#b9c6ea', navy = '#2c3166', white = '#eef2fb', skin = '#dfe3f0', hair = '#cfe4f2', b = o.b, black = '#181026';
    // halo of ice behind her
    crystals(p, [[57, 89.5, -2.68, 60, 8.6], [54, 76, -2.28, 62, 9], [66, 72, -1.9, 68, 9], [80, 74, -1.57, 72, 9], [94, 72, -1.24, 68, 9], [106, 76, -0.86, 62, 9], [103, 89.5, -0.46, 60, 8.6]].map(c => [c[0], c[1], c[2], c[3] * o.halo, c[4]]), '#4668ae');
    // train and gown, pulled aside like curtains
    p.blob([[66, 84], [94, 84], [112, 104], [132, 138], [154, 166], [80, 170], [6, 166], [28, 138], [48, 104]], navy, { bevel: 8 });
    // crinoline: spine, ribs and what she keeps in there
    p.glow(80, 134, 0.01, '#5fb8ff', 34);
    p.poly([[70, 94], [90, 94], [108, 167], [52, 167]], '#1a1636', { bevel: 3 });
    p.glow(80, 140, 0.01, '#4f9fff', 26 + o.fl * 3);
    // three small frozen faces
    [[66.5, 156, 6], [94, 156, 6.4], [68, 140.5, 5.2], [91.5, 141, 5.4]].forEach((f, i) => { p.blob([[f[0] - f[2], f[1] - 3], [f[0], f[1] - f[2] * 1.2], [f[0] + f[2], f[1] - 3], [f[0] + f[2] * 0.7, f[1] + 5], [f[0], f[1] + f[2] * 1.3], [f[0] - f[2] * 0.7, f[1] + 5]], '#7fa9d0', { bevel: 4 }); dots(p, [[f[0] - f[2] * 0.42, f[1] - 1, 1.6, 2], [f[0] + f[2] * 0.42, f[1] - 1, 1.6, 2], [f[0], f[1] + f[2] * 0.7, 1.5, o.scream ? 3.2 : 1.4 + i * 0.3]], '#152044'); });
    p.tube([[80, 92], [80, 130], [80, 168]], 2.4, 2, '#d8d4c4', { bevel: 2 });
    for (let i = 0; i < 5; i++) { const y = 98 + i * 15.5, w = 9 + i * 5.6; for (const s of [-1, 1]) p.tube([[80, y], [80 + s * w * 0.7, y - 1], [80 + s * w, y + 7]], 2.1, 1.4, '#e4dfcc', { bevel: 2, dark: s > 0 ? 0.25 : 0 }); }
    for (const s of [-1, 1]) p.with({ sx: s, ox: 80 }, () => {
      const dk = s > 0 ? 0.3 : 0;
      p.poly([[90, 82], [97, 88], [116, 106], [134, 136], [158, 168], [146, 162], [138, 168], [128, 161], [118, 168], [110, 160], [103, 167], [98, 134], [91, 104], [84, 90]], gown, { bevel: 9, dark: dk });
      strokes(p, [[[95, 92], [108, 124], [118, 164]], [[101, 94], [120, 128], [137, 162]], [[92, 96], [100, 128], [107, 160]]], 1.6, '#7382bd', { dark: dk }); strokes(p, [[[97, 90], [113, 124], [127, 158]], [[104, 98], [128, 134], [147, 160]]], 1.2, white);
      // frost lace hem and hip panniers of ice
      polys(p, [[[146, 158], [156, 160], [152, 168]], [[128, 157], [136, 158], [133, 167]], [[111, 156], [118, 157], [115, 167]]], white);
      crystals(p, [[98, 96, 0.05, 22, 5], [100, 100, 0.55, 26, 5], [106, 110, 0.95, 24, 4]], ICE);
    });
    // long hair behind the shoulders
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.tube([[80 + s * 9, 32 + o.hy], [80 + s * (17 + i * 4), 50 + b], [80 + s * (15 + i * 6), 74 + b], [80 + s * (20 + i * 7 + o.sway * s), 96 + i * 5]], 4, 1, hair, { bevel: 3, dark: s > 0 ? 0.3 : 0.05 });
    // bodice
    p.blob([[66, 60 + b], [80, 56 + b], [94, 60 + b], [92, 74 + b], [88, 84], [96, 93], [80, 98], [64, 93], [72, 84], [68, 74 + b]], navy, { bevel: 7, light: 0.1 });
    strokes(p, [[[80, 64 + b], [80, 96]], [[73, 66 + b], [76, 84], [72, 94]], [[87, 66 + b], [84, 84], [88, 94]]], 1, '#8fa4e0'); strokes(p, [[[77, 70 + b], [83, 73 + b]], [[83, 70 + b], [77, 73 + b]], [[77, 77 + b], [83, 80 + b]], [[83, 77 + b], [77, 80 + b]], [[77, 84], [83, 87]], [[83, 84], [77, 87]]], 1, white);
    // arms: too long, with one elbow more than is polite
    const arm = (S, E, W, r, dk, op) => { joint(p, S, E, W, 4.4, 3, 2.4, skin, { bevel: 3, dark: dk }); const a = Math.atan2(W[1] - E[1], W[0] - E[0]); hand(p, W[0], W[1], r, 1.15, skin, { claws: '#6fb6e8', len: 1.5, clawLen: 6, spread: op, hook: 0.6, thumb: S[0] < 80 ? 1 : -1, width: 1.9 }); const at = t => [E[0] + (W[0] - E[0]) * t, E[1] + (W[1] - E[1]) * t]; const m = at(0.35), q = at(0.05); p.poly([[q[0] - Math.sin(a) * 5, q[1] + Math.cos(a) * 5], [q[0] + Math.sin(a) * 5, q[1] - Math.cos(a) * 5], [m[0] + Math.sin(a) * 6, m[1] - Math.cos(a) * 6], [m[0] - Math.sin(a) * 6, m[1] + Math.cos(a) * 6 + 6]], navy, { bevel: 2 }); };
    arm([95, 62 + b], o.elR, o.haR, o.raR, 0.2, o.open);
    arm([65, 62 + b], o.elL, o.haL, o.raL, 0, o.open);
    // the heart, still going. It is not hers
    p.with({ x: o.heart[0], y: o.heart[1] }, () => { p.blob([[-6, -3], [-3, -7], [0, -4], [4, -7], [7, -2], [3, 5], [0, 9], [-4, 4]], '#c42b46', { bevel: 4, sheen: 0.7 }); p.tube([[1, -5], [2, -10], [5, -11]], 1.6, 1.2, '#8f1d3a', { bevel: 1 }); p.glow(0, 0, 0.01, '#ff4668', 13 + o.fl * 2); p.glowPath('#ff8c9c', c => { c.lineWidth = 1; trace(c, [[-3, -3], [-1, 0], [-2, 4]]); trace(c, [[-1, 0], [3, -2]]); c.stroke(); return 'stroked'; }); });
    // icicle ruff
    crystals(p, Array.from({ length: 11 }, (v, i) => { const a = PI + 0.12 + i / 10 * (PI - 0.24); return [80 + Math.cos(a) * 6, 59 + b + Math.sin(a) * 2, a, 19 + (i % 2) * 5, 3.2]; }), '#a3d8ee');
    p.tube([[80, 60 + b], [80 + o.hx * 0.5, 50 + b]], 4.2, 3.6, skin, { bevel: 3, dark: 0.25 });
    p.blob([[69, 60 + b], [80, 56 + b], [91, 60 + b], [80, 67 + b]], '#c8e6f4', { bevel: 3 });
    // head
    p.with({ x: o.hx, y: o.hy, rot: o.tilt, ox: 80, oy: 46 }, () => {
      const j = o.jaw;
      p.blob([[66, 32], [68, 20], [80, 14], [92, 20], [94, 32], [92, 48], [87, 42], [73, 42], [68, 48]], hair, { bevel: 5, dark: 0.15 });
      p.blob([[70, 28], [73, 20], [80, 18], [87, 20], [90, 28], [88, 38], [84, 46 + j], [80, 49 + j], [76, 46 + j], [72, 38]], '#eef0f6', { bevel: 6, light: 0.2 });
      strokes(p, [[[80, 18], [72, 24], [70, 36]], [[80, 18], [88, 24], [90, 36]]], 2, hair, { dark: 0.2 });
      p.blob([[72.5, 29], [76, 27], [79, 30], [77, 33], [73, 32.5]], black, FLAT); p.blob([[87.5, 29], [84, 27], [81, 30], [83, 33], [87, 32.5]], black, FLAT);
      strokes(p, [[[74.5, 32], [74, 38], [75, 43]], [[85.5, 32], [86, 37], [85.5, 41]], [[76.5, 33], [77, 37]]], 1, black);
      p.glow(76, 30.4, o.eye, '#8fdcff', 6); p.glow(84, 30.4, o.eye, '#8fdcff', 6);
      strokes(p, [[[80, 31], [79, 36], [81, 36.5]]], 1, '#a5aecb');
      if (j > 3) { p.blob([[76, 39], [84, 39], [84, 44 + j * 0.9], [80, 47 + j], [76, 44 + j * 0.9]], black, FLAT); teeth(p, [76, 39], [80, 38], [84, 39], 5, 4, white, { fang: [0, 4] }); teeth(p, [76.4, 44 + j * 0.8], [80, 47 + j], [83.6, 44 + j * 0.8], 4, -4, white); p.glow(80, 43 + j * 0.5, 0.8, COLD, 9); }
      else { p.poly([[76, 41], [79, 39.6], [80, 40.4], [81, 39.6], [84, 41], [80, 43.4]], '#3b1838', FLAT); }
      // crown: black iron band, tall ice
      crystals(p, [[70, 19, -2.05, 20, 3], [75, 16, -1.8, 26, 3.4], [80, 15, -1.57, 32, 4], [85, 16, -1.35, 26, 3.4], [90, 19, -1.1, 20, 3]].map(c => [c[0], c[1], c[2], Math.min(c[3], c[1] + o.hy + 1), c[4]]), ICE);
      p.poly([[68, 22], [73, 17], [80, 15], [87, 17], [92, 22], [90, 25], [86, 21], [80, 19], [74, 21], [70, 25]], '#4a4f7e', { bevel: 2, sheen: 0.8 }); p.glow(80, 17.5, 1.3, '#ff4668', 4);
    });
    // spears hanging in the air
    if (o.spears) { crystals(p, o.spears.map(q => [q[0], q[1], q[2], q[3], 4.4]), ICE, { sheen: 0.5 }); crystals(p, o.spears.map(q => [q[0], q[1], q[2] + PI, 9, 3]), DEEPICE); for (const q of o.spears) p.glow(q[0], q[1], 0.01, COLD, 11); }
  }
  def('palequeen', 170, 172, 1.3105, roomy(palequeen, 5, 4), [
    { b: 0, halo: 1, sway: 0, hx: 0, hy: 0, tilt: 0.05, jaw: 0, eye: 1.4, fl: 0, elL: [48, 82], haL: [60, 94], raL: -0.5, elR: [114, 82], haR: [119, 106], raR: 1.4, heart: [73, 86], open: 0.6 },
    { b: 1, halo: 1.02, sway: 2, hx: 0, hy: 1, tilt: 0.09, jaw: 0, eye: 1, fl: 1.5, elL: [47, 83], haL: [60, 95], raL: -0.45, elR: [115, 83], haR: [120, 107], raR: 1.55, heart: [73, 87], open: 0.75 },
    { b: -1, halo: 1.08, sway: 6, hx: 0, hy: 3, tilt: -0.05, jaw: 9, eye: 2, fl: 3, elL: [41, 71], haL: [28, 44], raL: -1.9, elR: [119, 71], haR: [132, 44], raR: -1.2, heart: [80, 74], open: 1.2, scream: 1, spears: [[14, 72, 1.25, 30], [146, 72, 1.89, 30], [36, 106, 1.4, 26], [124, 106, 1.74, 26]] }
  ]);

  /* =====================================================================================
     5. Gilded Reliquary
     ===================================================================================== */
  const GOLD = '#dba336', DEEPGOLD = '#9a6426', WAX = '#ece0c0', CRIMSON = '#a8283a', BONE = '#e2d4b2';
  const GLINT = '#fff0b0';

  function candle(p, x, y, w, h, fl, seed) {
    p.rect(x - w / 2, y - h, w, h, WAX, { bevel: 2, edge: w > 3 }); const r = MD.rng(seed || 3);
    rects(p, [[x - w / 2, y - h + 1, 1, h * (0.4 + r() * 0.4)], [x + w / 2 - 1, y - h, 1, h * (0.3 + r() * 0.5)]], '#fff6dc');
    p.line([[x, y - h], [x, y - h - 1.5]], 1, '#2a1820'); flame(p, x, y - h - 0.5, Math.max(1.8, w * 0.5), 6 + (fl || 0), (fl || 0) * 0.5, FIRE, 9);
  }

  /* candle-headed zealot in a sun mask */
  function acolyte(p, o) {
    const robe = CRIMSON, dk = '#5a1430', b = o.b;
    const chain = (a, c) => { const n = 7, L = []; for (let i = 0; i <= n; i++) L.push([a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n, 1.1]); p.line([a, c], 1, DEEPGOLD); dots(p, L, GOLD); };
    // robe
    p.poly([[25, 50 + b], [56, 50 + b], [60, 74], [67, 100], [58, 98], [52, 103], [44, 99], [36, 103], [28, 99], [20, 102], [13, 99], [21, 74]], robe, { bevel: 11 });
    strokes(p, [[[30, 62], [24, 98]], [[36, 70], [33, 100]], [[50, 70], [54, 100]], [[55, 64], [62, 96]]], 1.6, dk); strokes(p, [[[27, 64], [19, 96]], [[52, 68], [57, 98]]], 1, '#cf4a50');
    // bare feet
    for (const s of [-1, 1]) { p.blob([[40 + s * 9 - 5, 103], [40 + s * 9 - 3, 98], [40 + s * 9 + 3, 98], [40 + s * 9 + 5, 103]], '#c49a86', { bevel: 2 }); }
    // stole with sun signs
    p.poly([[33, 48 + b], [48, 48 + b], [47, 92], [40, 97], [34, 92]], GOLD, { bevel: 2, sheen: 0.3 }); rects(p, [[35.5, 50 + b, 10, 38]], '#e9d6a8', { clip: true }); [62, 74, 86].forEach(y => { dots(p, [[40.5, y, 2.6]], CRIMSON); rects(p, [[40, y - 5, 1, 10], [35.5, y - 0.5, 10, 1]], CRIMSON); dots(p, [[40.5, y, 1.1]], GOLD); });
    // right arm: sleeve and dagger
    joint(p, [55, 52 + b], o.elR, o.haR, 7, 7, 8.5, robe, { bevel: 5, dark: 0.25 });
    p.ellipse(o.haR[0], o.haR[1], 6, 6, '#2c0c20', FLAT);
    p.with({ x: o.haR[0], y: o.haR[1], rot: o.knife, sx: o.ks, sy: o.ks }, () => { p.poly([[4, -2], [22, -2.6], [29, 0], [22, 2.6], [4, 2]], '#d8dce4', { bevel: 1, sheen: 1 }); p.line([[6, 0], [26, 0]], 1, '#8a90a8'); p.poly([[2, -6], [5, -6], [5, 6], [2, 6]], GOLD, { bevel: 1 }); p.rect(-4, -1.5, 7, 3, dk, FLAT); });
    hand(p, o.haR[0] - Math.cos(o.knife) * 3, o.haR[1] - Math.sin(o.knife) * 3, o.knife, 0.8 * o.ks, '#c49a86', { curl: 1.1, spread: 0.2 });
    // left arm swings the censer
    joint(p, [26, 52 + b], o.elL, o.haL, 7, 7, 8.5, robe, { bevel: 5 }); p.ellipse(o.haL[0], o.haL[1] + 1, 6, 5, '#2c0c20', FLAT);
    chain(o.haL, o.cen);
    p.with({ x: o.cen[0], y: o.cen[1], rot: o.ca, sx: o.cs, sy: o.cs }, () => {
      p.poly([[-7, 3], [7, 3], [5, 10], [2, 12], [-2, 12], [-5, 10]], GOLD, { bevel: 3, sheen: 0.7 }); p.poly([[-5.5, 0], [0, -6], [5.5, 0], [5.5, 3], [-5.5, 3]], DEEPGOLD, { bevel: 2, sheen: 0.7 }); flame(p, 0, 4, 5.5, 14 + o.fl, o.fl, FIRE, 18); flame(p, -3.6, 4, 3, 8 - o.fl, -1); flame(p, 3.6, 4, 3, 9, 1.5);
    });
    hand(p, o.haL[0], o.haL[1] - 1, 1.6, 0.8, '#c49a86', { curl: 0.9, spread: 0.3 });
    // cowl
    p.blob([[21, 54 + b], [26, 44 + b], [40, 40 + b], [55, 44 + b], [60, 54 + b], [51, 60 + b], [40, 63 + b], [30, 60 + b]], robe, { bevel: 6, light: 0.1 }); strokes(p, [[[27, 55 + b], [40, 60 + b], [54, 55 + b]]], 1.2, GOLD);
    p.with({ x: o.hx, y: o.hy + b, rot: o.tilt, ox: 40, oy: 46 }, () => {
      p.blob([[24, 40], [25, 27], [32, 19], [49, 19], [56, 27], [57, 40], [50, 50], [31, 50]], robe, { bevel: 7, dark: 0.15 });
      // wax-smothered candles for hair
      p.blob([[26, 24], [30, 17], [40, 14], [51, 17], [55, 24], [52, 30], [49, 25], [45, 27], [41, 24], [36, 28], [33, 24], [29, 31]], WAX, { bevel: 3 });
      [[29, 21, 4, 6], [35, 18, 4, 7], [41, 17, 5, 9], [47, 19, 4, 6], [52, 22, 4, 5]].forEach((c, i) => candle(p, c[0], c[1], c[2], c[3], [o.fl, -o.fl, o.fl, 1 - o.fl, o.fl][i] * 0.8, i + 2));
      // sun mask
      const rays = []; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + 0.22, L = i % 2 ? 16 : 20; rays.push([[40.5 + Math.cos(a - 0.24) * 11, 38 + Math.sin(a - 0.24) * 11], [40.5 + Math.cos(a) * L, 38 + Math.sin(a) * L], [40.5 + Math.cos(a + 0.24) * 11, 38 + Math.sin(a + 0.24) * 11]]); }
      p.part(DEEPGOLD, c => rays.forEach(t => { t.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); }), { bevel: 1.5, edge: false, sheen: 0.5, light: 0.35 });
      p.ellipse(40.5, 38, 11.8, 12.4, GOLD, { bevel: 5, sheen: 0.5 });
      // serene face beaten into the gold, eye slits lit from behind, one crack
      strokes(p, [[[32.6, 31.6], [36.5, 31.4], [39.4, 34]], [[41.6, 34], [44.5, 31.4], [48.4, 31.6]], [[40.5, 36], [39.5, 41], [42, 41.5]]], 1, '#6b3d1c');
      p.blob([[31.6, 36], [36, 34.4], [39.4, 38], [35, 39.6]], '#2a0d18', FLAT); p.blob([[49.4, 36], [45, 34.4], [41.6, 38], [46, 39.6]], '#2a0d18', FLAT);
      p.glowPath('#ff7a2a', c => { c.rect(35, 36, 2, 2); c.rect(44, 36, 2, 2); }); p.glow(36, 37, 0.01, '#ff7a2a', 3 + o.eye); p.glow(45, 37, 0.01, '#ff7a2a', 3 + o.eye);
      if (o.shout) { p.blob([[37, 44], [40.5, 42.5], [44, 44], [43, 48], [38, 48]], '#2a0d18', FLAT); p.glow(40.5, 46, 1, '#ff8a2a', 5); } else p.poly([[36.5, 45], [40.5, 44], [44.5, 45], [40.5, 46.6]], '#4a1f18', FLAT);
      strokes(p, [[[49, 41], [46.5, 43], [48, 45.5], [45.5, 48]]], 1, '#4a1f18');
      strokes(p, [[[35, 24], [34, 30], [34.5, 32]], [[46, 25], [46.5, 29]]], 2, WAX);
    });
  }
  def('acolyte', 88, 106, 1.0192, roomy(acolyte, 4, 2), [
    { b: 0, elL: [18, 64], haL: [17, 72], cen: [15, 88], ca: 0.05, cs: 1, elR: [63, 64], haR: [58, 72], knife: 1.15, ks: 0.85, hx: 0, hy: 0, tilt: 0.04, fl: 0, eye: 1.1 },
    { b: 1, elL: [18, 65], haL: [17, 73], cen: [19, 89], ca: -0.12, cs: 1, elR: [63, 65], haR: [58, 73], knife: 1.2, ks: 0.85, hx: 0, hy: 0, tilt: -0.02, fl: 1.5, eye: 0.8 },
    { b: 2, elL: [15, 58], haL: [19, 64], cen: [14, 82], ca: 0.25, cs: 1.4, elR: [66, 50], haR: [68, 34], knife: -1.85, ks: 1.15, hx: 0, hy: 3, tilt: 0.1, fl: 3, eye: 1.7, shout: 1 }
  ]);

  /* bat wing: root, wrist, finger tips in order from leading edge inwards */
  function batWing(p, R, W, tips, skin, bone, o) {
    o = o || {}; const mid = (a, b) => [(a[0] + b[0]) / 2 + (W[0] - (a[0] + b[0]) / 2) * 0.22, (a[1] + b[1]) / 2 + (W[1] - (a[1] + b[1]) / 2) * 0.22];
    p.part(skin, c => { c.moveTo(R[0], R[1]); c.lineTo(W[0], W[1]); c.lineTo(tips[0][0], tips[0][1]); for (let i = 1; i < tips.length; i++) { const m = mid(tips[i - 1], tips[i]); c.quadraticCurveTo(m[0], m[1], tips[i][0], tips[i][1]); } c.closePath(); }, { bevel: 5, dark: o.dark || 0, tex: o.tex });
    strokes(p, tips.map(t => [W, [(W[0] + t[0]) / 2 + (o.bow || 0), (W[1] + t[1]) / 2 - 1], t]), 2.4, bone, { bevel: 1.5, clip: false, dark: o.dark || 0 });
    p.limb(R[0], R[1], W[0], W[1], 4, 2.6, bone, { bevel: 3, dark: o.dark || 0 });
    p.poly([[W[0] - 2, W[1] + 1], [W[0] + 2, W[1] + 1], [W[0] + (o.hook || 1), W[1] - 8]], '#e9dcb4', { bevel: 1 });
  }

  /* waterspout with ambitions. Spits what the roof used to */
  function gargoyle(p, o) {
    const st = '#8b8a99', dk = '#5a586e', b = o.b, n = mottle(21, 2, 0.8);
    const leaf = list => p.part(GOLD, c => list.forEach(q => c.rect(q[0], q[1], q[2], q[3])), opt(CLIP, { light: 0.1 }));
    batWing(p, [46, 46 + b], o.wL[0], o.wL.slice(1), '#8a4a52', dk, { tex: n, hook: -3 });
    batWing(p, [66, 46 + b], o.wR[0], o.wR.slice(1), '#8a4a52', dk, { tex: n, dark: 0.3, hook: 3 });
    // tail curling round
    p.tube([[70, 76], [90, 84], [102, 76], [100, 64 + o.tail], [94, 62 + o.tail]], 4.5, 2, st, { bevel: 3, dark: 0.3 }); p.poly([[96, 66 + o.tail], [88, 66 + o.tail], [92, 57 + o.tail], [99, 58 + o.tail]], st, { bevel: 2 });
    // haunches like a toad's, knees up by the ears
    for (const s of [-1, 1]) {
      const k = [56 + s * 27, 54 + b], f = [56 + s * 24, 89], d = s > 0 ? 0.3 : 0;
      p.tube([[56 + s * 10, 74], [56 + s * 24, 70], [k[0], k[1]]], 11, 8, st, { bevel: 6, tex: n, dark: d }); p.limb(k[0], k[1], f[0] + s * 3, f[1] - 4, 7.5, 4.5, st, { bevel: 5, tex: n, dark: d });
      p.blob([[f[0] - 9, 95], [f[0] - 6, 87], [f[0] + 6, 87], [f[0] + 9, 95]], st, { bevel: 4, dark: d }); polys(p, [-7, -1.5, 4].map(q => [[f[0] + q - 1, 91], [f[0] + q + 4, 91], [f[0] + q + 1 + s, 97]]), '#2a2436');
    }
    // chest
    p.blob([[36, 48 + b], [56, 42 + b], [76, 48 + b], [74, 66 + b], [66, 82], [46, 82], [38, 66 + b]], st, { bevel: 10, tex: n });
    strokes(p, [[[56, 54 + b], [56, 78]], [[42, 58 + b], [55, 62 + b], [70, 58 + b]], [[47, 68], [56, 70], [65, 68]], [[48, 75], [56, 76], [64, 75]]], 1, '#45435a');
    leaf([[42, 52, 5, 2], [41, 54, 4, 3], [44, 57, 2, 2], [66, 66, 4, 3], [64, 69, 4, 2], [51, 72, 3, 2], [68, 50, 3, 2]]);
    // arms: near one down between the feet, or up and coming at you
    for (const s of [-1, 1]) {
      const A = s < 0 ? o.aL : o.aR, d = s > 0 ? 0.2 : 0;
      joint(p, [56 + s * 17, 50 + b], A[0], A[1], 7, 5.5, 4.4, st, { bevel: 5, tex: n, dark: d });
      hand(p, A[1][0], A[1][1], A[2], A[3], st, { claws: '#2a2436', spread: A[4], clawLen: 5, hook: 0.5, width: 3, thumb: s });
    }
    p.with({ x: o.hx, y: o.hy + b, ox: 56, oy: 36, sx: o.hs, sy: o.hs, rot: o.tilt }, () => {
      const j = o.jaw;
      // horns, one snapped and gilded
      p.tube([[45, 24], [34, 18], [31, 8], [36, 1]], 4.6, 1, '#c9bfa2', { bevel: 3 }); p.tube([[67, 24], [78, 19], [80, 11]], 4.6, 3, '#c9bfa2', { bevel: 3, dark: 0.2 }); p.ellipse(80, 11, 3.6, 2.6, GOLD, { bevel: 2, sheen: 0.8 });
      strokes(p, [[[38, 24], [41, 19]], [[33, 18], [37, 15]], [[31, 12], [35, 11]], [[72, 24], [70, 20]], [[78, 20], [75, 16]]], 1, '#7d6f5c');
      // ears
      p.poly([[42, 32], [22, 24], [27, 34], [24, 38], [42, 42]], st, { bevel: 3 }); p.poly([[40, 34], [27, 27], [31, 35], [40, 39]], '#8a4a52', FLAT); p.poly([[70, 32], [90, 24], [85, 34], [88, 38], [70, 42]], st, { bevel: 3, dark: 0.2 }); p.poly([[72, 34], [85, 27], [81, 35], [72, 39]], '#6e3a48', FLAT);
      // jaw and mouth
      p.blob([[42, 40], [70, 40], [70, 48 + j], [64, 54 + j], [56, 56 + j], [48, 54 + j], [42, 48 + j]], st, { bevel: 5, tex: n, dark: 0.15 });
      p.blob([[45, 42], [67, 42], [66, 47 + j], [61, 51 + j], [51, 51 + j], [46, 47 + j]], '#2c1024', FLAT);
      if (o.spit) p.blob([[49, 44 + j], [56, 42 + j], [63, 44 + j], [61, 50 + j], [51, 50 + j]], '#3a6480', { bevel: 2 });
      else p.tube([[56, 46], [58, 53], [55, 60], [58, 65 + o.tail]], 4.4, 3, '#c94f5c', { bevel: 3, sheen: 0.8 });
      if (!o.spit) { strokes(p, [[[56, 47], [58, 53], [55, 60]]], 1, '#7d2440'); p.ellipse(58, 70 + o.tail, 1.6, 2.2, '#a8d8e8', { bevel: 1 }); if (o.tail) p.ellipse(57, 82, 1.4, 2, '#a8d8e8', { bevel: 1 }); }
      teeth(p, [46, 50 + j], [56, 55 + j], [66, 50 + j], 6, -4, '#e9dcb4', { fang: [0, 5] });
      // brow and snout
      p.blob([[40, 28], [48, 20], [56, 22], [64, 20], [72, 28], [73, 38], [66, 44], [56, 42], [46, 44], [39, 38]], st, { bevel: 7, tex: n, light: 0.05 });
      teeth(p, [44, 42.5], [56, 42], [68, 42.5], 7, 4, '#e9dcb4', { fang: [1, 5] });
      p.blob([[49, 35], [56, 30], [63, 35], [62, 41], [56, 42], [50, 41]], st, { bevel: 4, light: 0.1 }); dots(p, [[53, 38, 1.6, 1.2], [59, 38, 1.6, 1.2]], '#241a30');
      strokes(p, [[[50, 32], [56, 34], [62, 32]], [[52, 29], [56, 31], [60, 29]]], 1, '#45435a');
      p.poly([[39, 28], [53, 32], [52, 36], [43, 35]], '#241a30', FLAT); p.poly([[73, 28], [59, 32], [60, 36], [69, 35]], '#241a30', FLAT);
      p.glow(47.5, 32.8, o.eye, '#ffb02e', 7); p.glow(64.5, 32.8, o.eye, '#ffb02e', 7);
      p.blob([[37, 28], [44, 23], [54, 29], [53, 32], [44, 28]], st, { bevel: 2, light: 0.1 }); p.blob([[75, 28], [68, 23], [58, 29], [59, 32], [68, 28]], st, { bevel: 2 });
      leaf([[58, 23, 5, 2], [60, 25, 4, 2], [40, 36, 3, 2], [41, 38, 2, 2]]);
      strokes(p, [[[50, 21], [52, 25], [50, 28]]], 1, '#2f2b40');
      // rainwater: four hundred years of it, with leaves
      if (o.spit) {
        const y = 46 + j * 0.5; p.poly([[49, y], [56, y - 3], [63, y], [66, 64], [71, 90], [41, 90], [46, 64]], '#6fa6c0', { bevel: 5, sheen: 0.7 });
        polys(p, [[[51, y + 1], [54, y], [52, 66], [48, 88], [45, 88], [49, 64]], [[58, y], [61, y + 1], [64, 66], [67, 88], [63, 88], [60, 66]]], '#d8eef4'); strokes(p, [[[56, y + 2], [56, 66], [55, 88]], [[54, 60], [51, 86]]], 1, '#3a6480');
        p.part('#e4f4f8', c => { for (const q of [[38, 88, 5], [46, 90, 5], [55, 91, 6], [65, 90, 5], [73, 88, 5], [33, 91, 3], [79, 91, 3]]) { c.moveTo(q[0] + q[2], q[1]); c.arc(q[0], q[1], q[2], 0, 7); } }, { bevel: 3 }); dots(p, [[33, 79, 1.6], [37, 72, 1.1], [78, 77, 1.6], [74, 70, 1.1], [29, 84, 1.1], [83, 83, 1.2]], '#d8eef4');
        p.poly([[50, 70], [54, 66], [59, 68], [55, 72]], '#b8782c', { bevel: 1 }); p.poly([[60, 81], [65, 78], [67, 82], [62, 84]], '#8a4a2c', { bevel: 1 });
      }
    });
  }
  def('gargoyle', 128, 100, 0.9896, roomy(gargoyle, 8, 4), [
    { b: 0, tail: 0, wL: [[26, 22], [8, 14], [6, 40], [14, 62], [34, 66]], wR: [[86, 22], [104, 14], [106, 40], [98, 62], [78, 66]], aL: [[41, 68], [45, 82], 1.7, 1, 0.5], aR: [[71, 68], [67, 82], 1.4, 1, 0.5], hx: 0, hy: 0, hs: 1, tilt: 0.05, jaw: 0, eye: 1.6 },
    { b: 1, tail: 2, wL: [[25, 24], [7, 18], [5, 43], [14, 64], [34, 67]], wR: [[87, 24], [105, 18], [107, 43], [98, 64], [78, 67]], aL: [[40, 69], [45, 82], 1.7, 1, 0.5], aR: [[72, 69], [67, 82], 1.4, 1, 0.5], hx: 0, hy: 1, hs: 1, tilt: -0.02, jaw: 1, eye: 1.2 },
    { b: 0, tail: -5, wL: [[22, 14], [2, 4], [1, 34], [8, 56], [32, 62]], wR: [[90, 14], [110, 4], [111, 34], [104, 56], [80, 62]], aL: [[25, 56], [20, 74], 1.9, 1.45, 1.1], aR: [[87, 56], [92, 74], 1.25, 1.45, 1.1], hx: 0, hy: -1, hs: 1.06, tilt: 0, jaw: 9, eye: 2.2, spit: 1 }
  ]);

  /* a saint's box that got tired of being carried */
  function reliquary(p, o) {
    const b = o.b, LAPIS = '#2f62ac', sway = o.sway;
    // legs: four forearms, walking on their fingers
    const leg = (hip, kn, ft, d, dir) => { joint(p, hip, kn, ft, 3.4, 2.6, 2, BONE, { bevel: 2, dark: d }); p.ellipse(kn[0], kn[1], 3.6, 3.4, BONE, { bevel: 2, dark: d }); hand(p, ft[0], ft[1], DOWN + dir * 0.35, 0.78, BONE, { spread: 1.1, len: 1, width: 2, thumb: -dir }); };
    leg([34, 72], [22, 76], [29, 90], 0.45, -0.6); leg([56, 72], [67, 76], [60, 90], 0.55, 0.6);
    p.with({ y: b, rot: sway, ox: 44, oy: 80 }, () => {
      // open doors behind the frame
      const dw = o.door; for (const s of [-1, 1]) { const x = 44 + s * 17, X = x + s * dw, d = s > 0 ? 0.35 : 0.05; p.poly([[x, 40], [X, 36], [X, 74], [x, 72]], GOLD, { bevel: 2, dark: d }); p.poly([[x + s * 1.5, 42.5], [X - s * 1.8, 39.5], [X - s * 1.8, 70], [x + s * 1.5, 69]], LAPIS, { bevel: 0, dither: 0, dark: d }); if (dw > 7) { const c = (x + X) / 2; dots(p, [[c, 48, 2.2], [c, 47.5, 1.2]], GLINT); p.poly([[c - 2.4, 66], [c - 2, 53], [c, 51], [c + 2, 53], [c + 2.4, 66]], CRIMSON, FLAT); dots(p, [[c, 48, 1.3, 1.5]], '#d9a98c'); } }
      // steep roof with crockets and a finial
      p.poly([[18, 36], [44, 8], [70, 36]], GOLD, { bevel: 4, sheen: 0.4 }); p.poly([[26, 33.5], [44, 14], [62, 33.5]], LAPIS, { bevel: 2, dither: 0.3 });
      p.part(GOLD, c => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const t = i / 5 + 0.08, x = 44 + s * 26 * t, y = 8 + 28 * t; c.moveTo(x + 2.6, y - 1); c.arc(x + s * 1.2, y - 1, 2.6, 0, 7); } }, { bevel: 2, sheen: 0.8, light: 0.1 });
      p.rect(42.5, 1, 3, 9, GOLD, { bevel: 1, light: 0.2 }); p.rect(40, 3, 8, 2.6, GOLD, { bevel: 1, light: 0.2 });
      // rose window: an eye in a trefoil
      p.ellipse(44, 26, 6, 6, GOLD, { bevel: 2, sheen: 0.8 }); p.ellipse(44, 26, 4, 4, '#2a0d18', FLAT); p.glow(44 + o.look, 26, 1.8, '#ff5a3c', 6);
      // body
      p.rect(24, 35, 40, 42, GOLD, { bevel: 4, sheen: 0.4 });
      // interior
      p.part('#2a0a1a', c => { c.moveTo(29, 74); c.lineTo(29, 48); c.quadraticCurveTo(30, 40, 44, 37); c.quadraticCurveTo(58, 40, 59, 48); c.lineTo(59, 74); c.closePath(); }, FLAT);
      p.glow(44, 60, 0.01, '#ff8a2a', 15 + o.fl);
      p.poly([[29, 74], [31, 67], [44, 65], [57, 67], [59, 74]], CRIMSON, { bevel: 3, light: 0.1 });
      // side buttresses with niches, plinth, gems
      for (const s of [-1, 1]) { const x = 44 + s * 21; p.rect(x - 3.5, 32, 7, 46, GOLD, { bevel: 2, sheen: 0.6, dark: s > 0 ? 0.25 : 0 }); p.poly([[x - 4, 33], [x, 23], [x + 4, 33]], GOLD, { bevel: 1, dark: s > 0 ? 0.25 : 0, light: s < 0 ? 0.2 : 0 }); dots(p, [[x, 42, 1.8, 2.2], [x, 66, 1.8, 2.2]], CRIMSON); dots(p, [[x, 54, 1.8, 2.2]], '#3f9f86'); dots(p, [[x - 0.7, 41, 0.7], [x - 0.7, 53, 0.7], [x - 0.7, 65, 0.7]], '#ffffff'); }
      p.poly([[19, 76], [69, 76], [72, 83], [16, 83]], GOLD, { bevel: 2, sheen: 0.7 }); dots(p, [[26, 79.6, 1.7], [35, 79.6, 1.7], [44, 79.6, 2.2], [53, 79.6, 1.7], [62, 79.6, 1.7]], LAPIS);
      strokes(p, [[[66, 60], [63, 66], [67, 72]], [[22, 38], [26, 43], [23, 47]]], 1, '#5e3518');
    });
    leg([26, 80 + b], [13, 74], [16, 91], 0, -0.4); leg([62, 80 + b], [76, 74], [72, 91], 0.25, 0.4);
    // the saint
    if (o.lunge) for (let i = 0; i < 5; i++) p.ellipse(44 + (o.sk[0] - 44) * i / 5, 68 + (o.sk[1] - 58) * i / 5, 3.4, 2.6, BONE, { bevel: 2, dark: 0.3 });
    const arm = (S, E, H, r, s, dk, th) => { joint(p, S, E, H, 2.4, 2, 2, BONE, { bevel: 2, dark: dk }); hand(p, H[0], H[1], r, s, BONE, { spread: o.lunge ? 1.1 : 0.5, claws: '#e8c25a', clawLen: 3, width: 2, thumb: th, hook: 0.5 }); };
    if (o.lunge) { arm([34, 64], [22, 58], [15, 45], -1.9, 1.35, 0, 1); arm([54, 64], [67, 58], [73, 46], -1.2, 1.35, 0.2, -1); }
    else { arm([33, 62 + b], [26, 66 + b], [27, 69 + b], 1.5, 0.75, 0, 1); }
    p.with({ x: o.sk[0], y: o.sk[1] + b, sx: o.ss, sy: o.ss, rot: o.tilt }, () => {
      const j = o.jaw;
      p.blob([[-7, 2], [7, 2], [6, 9 + j], [0, 11.5 + j], [-6, 9 + j]], BONE, { bevel: 3, dark: 0.25 }); p.poly([[-5, 4], [5, 4], [4.4, 7 + j], [-4.4, 7 + j]], '#2a0a1a', FLAT); teeth(p, [-4.6, 8 + j], [0, 9.5 + j], [4.6, 8 + j], 5, -2.6, '#fff3dc', { blunt: 1 });
      p.blob([[-10, -4], [-6, -11], [1, -12.5], [8, -10], [10, -3], [7.5, 4], [4, 6], [-4, 6], [-7.5, 4]], BONE, { bevel: 6, light: 0.15 });
      p.blob([[-7.6, -3], [-4, -4.6], [-1, -2], [-2.4, 1.6], [-6.4, 1.4]], '#2a0a1a', FLAT); p.blob([[7.6, -3], [4, -4.6], [1, -2], [2.4, 1.6], [6.4, 1.4]], '#2a0a1a', FLAT); p.poly([[-1.2, 4], [1.2, 4], [0, 1]], '#2a0a1a', FLAT);
      teeth(p, [-5, 5], [0, 6.5], [5, 5], 5, 2.8, '#fff3dc', { blunt: 1 });
      p.glow(-4.2, -1.2, o.eye, '#ff7a30', 6); p.glow(4.2, -1.2, o.eye, '#ff7a30', 6);
      // laurel, slipped over one eyebrow
      p.with({ rot: -0.16 }, () => { p.poly([[-10.5, -5], [10, -5], [10.4, -8.4], [-10, -8.4]], GOLD, { bevel: 1, light: 0.2 }); polys(p, [-9, -5, -1, 3, 7].map(x => [[x - 1.6, -8], [x + 1.8, -8], [x + 0.2, -13]]), GOLD, { light: 0.3 }); dots(p, [[0, -6.7, 1.6]], CRIMSON); });
    });
  }
  def('reliquary', 100, 104, 0.988, roomy(reliquary, 6, 4), [
    { b: 0, sway: 0, door: 11, sk: [44, 58], ss: 0.95, tilt: 0.08, jaw: 0, eye: 1.4, fl: 0, look: 0 },
    { b: 1, sway: 0.025, door: 9, sk: [44, 58], ss: 0.95, tilt: 0.16, jaw: 1.5, eye: 1, fl: 2, look: 1.4 },
    { b: -2, sway: -0.05, door: 20, sk: [44, 50], ss: 1.75, tilt: -0.1, jaw: 6, eye: 1.8, fl: 4, look: 0, lunge: 1 }
  ]);

  /* feathers fanned from a root, drawn in two passes so neighbours keep their edges */
  function featherFan(p, x, y, a0, a1, n, l0, l1, w, color, o) {
    const f = i => { const t = i / (n - 1), a = a0 + (a1 - a0) * t, L = l0 + (l1 - l0) * t + Math.sin(t * PI) * (o && o.belly || 0); return [a, L]; };
    for (const odd of [1, 0]) p.part(color, c => { for (let i = odd; i < n; i += 2) { const [a, L] = f(i), k = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + k * u - s * v, y + s * u + k * v]; const A = at(0, -w * 0.4), B = at(L * 0.75, -w), T = at(L, 0), C = at(L * 0.75, w), D = at(0, w * 0.4); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.quadraticCurveTo(...at(L * 0.96, -w * 0.9), T[0], T[1]); c.quadraticCurveTo(...at(L * 0.96, w * 0.9), C[0], C[1]); c.lineTo(D[0], D[1]); c.closePath(); } }, opt({ bevel: 2.5 }, opt(o, { dark: (o && o.dark || 0) + odd * 0.3 })));
  }

  /* be not afraid, it says. It has forty eyes and none of them blink together */
  function seraph(p, o) {
    const W = '#b2bfcc', COP = '#b46a3c', shade = '#7a4a34', b = o.b, cx = 56, cy = 48 + b;
    const eye = (x, y, r, open, lx, ly) => { p.ellipse(x, y, r * 1.5, r * open + 0.6, '#5c1f2c', { bevel: 1, edge: false }); if (open > 0.4) { p.ellipse(x, y, r * 1.2, r * open, '#fffaf0', FLAT); p.glow(x + (lx || 0), y + (ly || 0), r * 0.5, '#ff3c3c', r * 2.4); } };
    const pair = fn => p.mirror(cx, fn);
    // turning wheel behind
    const wheel = (r, sq, rot, col) => { p.part(col, c => { c.lineWidth = 3.4; c.ellipse(cx, cy, r, r * sq, rot, 0, 7); c.stroke(); return 'stroked'; }, { bevel: 2, sheen: 0.7 }); };
    pair((q, s) => featherFan(p, cx + 5, cy - 4, -1.5 + o.up, -0.75 + o.up, 5, 44, 48, 5.4, W, { dark: s < 0 ? 0.25 : 0.05, dither: 0.4, sheen: 0.5 }));
    pair((q, s) => { featherFan(p, cx + 6, cy + 2, -0.5 + o.mid, 0.6 + o.mid, 7, 50, 36, 5.4, W, { dark: s < 0 ? 0.25 : 0, dither: 0.4, sheen: 0.5 }); featherFan(p, cx + 4, cy + 1, -0.45 + o.mid, 0.7 + o.mid, 6, 32, 24, 4.6, COP, { dark: s < 0 ? 0.25 : 0, dither: 0.4, sheen: 0.5 }); });
    // lower wings folded over whatever is left of the body
    pair((q, s) => { featherFan(p, cx + 3, cy + 10, 1.75 + o.low, 0.95 + o.low, 5, 48, 36, 5.2, W, { dark: s < 0 ? 0.25 : 0.05, dither: 0.4, sheen: 0.5 }); });
    // tin, cut with shears: a rivet to every feather
    { const q = []; for (const [x, y, a0, a1, n, L] of [[5, -4, -1.5 + o.up, -0.75 + o.up, 5, 37], [6, 2, -0.5 + o.mid, 0.6 + o.mid, 7, 38], [3, 10, 1.75 + o.low, 0.95 + o.low, 5, 35]]) for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = a0 + (a1 - a0) * i / (n - 1); q.push([Math.round(cx + s * (x + Math.cos(a) * L)), Math.round(cy + y + Math.sin(a) * L), 2, 2]); } rects(p, q, '#4c5668', { clip: true }); rects(p, q.map(e => [e[0], e[1], 1, 1]), '#eef6fa', { clip: true }); }
    p.blob([[46, cy + 4], [56, cy], [66, cy + 4], [64, cy + 20], [56, cy + 38], [48, cy + 20]], shade, { bevel: 5 }); featherFan(p, cx, cy + 8, 2.1, 1.04, 5, 27, 27, 4.6, COP, { dither: 0.4, sheen: 0.5 });
    p.ellipse(cx, cy - 4, 20, 21, '#7a2436', { bevel: 6 });
    wheel(31, o.w1, o.rot, GOLD); wheel(25, o.w2, -o.rot * 1.4 - 0.5, DEEPGOLD);
    // eyes in the plumage
    [[-33, 15, 2.5, 0, 0.5], [-39, 2, 2.8, 1, 0.5], [33, 15, 2.5, 1, -0.5], [40, 2, 2.8, 0, -0.5], [-18, -33, 2.6, 1, 0], [19, -33, 2.6, 1, 0], [-12, 27, 2.4, 1, 0], [12, 28, 2.4, 0, 0], [0, 35, 2.6, 1, 0]].forEach((e, i) => { const y = cy + e[1] + (Math.abs(e[0]) > 20 ? o.mid * 18 : 0); eye(cx + e[0], y, e[2], o.all ? 1 : (e[3] + o.blink) % 2 ? 1 : 0.25, e[4], 0); });
    // halo spikes
    const hal = []; for (let i = 0; i < 9; i++) { const a = PI + (i + 0.5) / 9 * PI, L = i % 2 ? 22 : 26; hal.push([[cx + Math.cos(a - 0.09) * 14, cy - 5 + Math.sin(a - 0.09) * 14], [cx + Math.cos(a) * L, cy - 5 + Math.sin(a) * L], [cx + Math.cos(a + 0.09) * 14, cy - 5 + Math.sin(a + 0.09) * 14]]); }
    p.part(GOLD, c => hal.forEach(t => { t.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); }), { bevel: 1, light: 0.2 });
    // enamel face; it has a horn where the mouth should be, and throws its head back to use it
    p.with({ y: o.blow ? -8 : 0 }, () => {
      p.part('#f3ead9', c => { c.moveTo(cx, cy - 19); c.bezierCurveTo(cx + 13, cy - 19, cx + 15, cy - 6, cx + 12, cy + 4); c.quadraticCurveTo(cx + 8, cy + 14, cx, cy + 16); c.quadraticCurveTo(cx - 8, cy + 14, cx - 12, cy + 4); c.bezierCurveTo(cx - 15, cy - 6, cx - 13, cy - 19, cx, cy - 19); }, { bevel: 7, light: 0.15, dither: 0.6 });
      for (const s of [-1, 1]) {
        p.blob([[cx + s * 2.4, cy - 3], [cx + s * 6, cy - 5], [cx + s * 9, cy - 2.6], [cx + s * 6, cy - 0.8]], '#2a0d18', FLAT); p.glow(cx + s * 5.6, cy - 2.8, o.blow ? 1.5 : 1, '#ffcf5a', 4);
        strokes(p, [o.blow ? [[cx + s * 2, cy - 6], [cx + s * 6, cy - 8], [cx + s * 10, cy - 10]] : [[cx + s * 2, cy - 7], [cx + s * 6, cy - 9.5], [cx + s * 10, cy - 7]]], o.blow ? 1.6 : 1, DEEPGOLD); strokes(p, [[[cx + s * 5.6, cy - 0.5], [cx + s * 5.2, cy + 5], [cx + s * 6, cy + 9]]], 1.3, GOLD); dots(p, [[cx + s * 8, cy + 3, 2, 1.4]], '#e0a08c', { clip: true });
      }
      strokes(p, [[[cx - 6, cy - 17], [cx - 4, cy - 12], [cx - 8, cy - 9]]], 1, '#7a5648'); if (!o.blow) strokes(p, [[[cx, cy - 4], [cx - 1, cy + 1], [cx + 1, cy + 1.6]]], 1, '#b99a80');
    });
    const B = o.blow, by = cy + (B ? 17 : 10), R = B ? 18 : 6.4 + o.blink * 0.6;
    p.ellipse(cx, by, R, R * 0.96, GOLD, { bevel: B ? 6 : 2.6, sheen: 0.8, light: 0.1 }); p.ellipse(cx, by + (B ? 1 : 0), R * 0.74, R * 0.7, DEEPGOLD, { bevel: B ? 5 : 1, edge: false, dark: 0.2 }); p.ellipse(cx, by + (B ? 1.5 : 0.4), R * 0.5, R * 0.48, '#2a0d18', FLAT);
    if (B) {
      p.glow(cx, by + 1, 3.6, '#ffe08a', 15); rects(p, [[cx - 1, by - 17, 2, 3], [cx - 1, by + 14, 2, 3], [cx - 17, by - 1, 3, 2], [cx + 14, by - 1, 3, 2]], '#6b3d1c');
      p.glowPath('#ffe9a8', c => { c.lineWidth = 1.6; for (const [k, w] of [[25, 0.55], [32, 0.42]]) for (const a of [0.1, PI - 0.1, PI / 2]) { c.moveTo(cx + Math.cos(a - w) * k, by + Math.sin(a - w) * k * 0.9); c.ellipse(cx, by, k, k * 0.9, 0, a - w, a + w); } c.stroke(); return 'stroked'; });
    }
  }
  def('seraph', 112, 112, 1.0, seraph, [
    { b: 3, up: 0, mid: 0, low: 0, w1: 0.42, w2: 0.9, rot: 0.35, blink: 0 },
    { b: 4, up: 0.06, mid: 0.12, low: -0.06, w1: 0.5, w2: 0.8, rot: 0.5, blink: 1 },
    { b: 6, up: -0.1, mid: -0.42, low: -0.35, w1: 0.95, w2: 0.35, rot: 0.9, blink: 0, blow: 1, all: 1 }
  ]);

  /* the Hierophant: a mountain of vestments carried about by whoever is underneath */
  function hierophant(p, o) {
    const b = o.b, LAPIS = '#2f62ac', FLESH = '#c3a08e', cx = 84;
    // halo: a beaten gold sunburst on a pole
    const rays = []; for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, L = (i % 2 ? 47 : 56) + o.fl, w = 0.075; rays.push([[cx + Math.cos(a - w) * 32, 52 + Math.sin(a - w) * 32], [cx + Math.cos(a) * L, 52 + Math.sin(a) * L], [cx + Math.cos(a + w) * 32, 52 + Math.sin(a + w) * 32]]); }
    p.part(DEEPGOLD, c => rays.forEach(t => { t.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); }), { bevel: 2, sheen: 0.6, dither: 0.4 });
    p.part(GOLD, c => { c.lineWidth = 7; c.arc(cx, 52, 34, 0, 7); c.stroke(); return 'stroked'; }, { bevel: 3, sheen: 0.7 });
    p.ellipse(cx, 52, 31, 31, '#6b1a30', { bevel: 6, dither: 0.5 });
    // slippers and bare feet of the bearers
    for (const bare of [0, 1]) stamp(p, [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => (i % 3 === 1) === !!bare).map(i => [22 + i * 15.5, 171 - ((i + o.step) % 2 ? 2 : 0)]), c => { c.moveTo(-7, 0); c.bezierCurveTo(-7, -6, -4, -9, 0, -9); c.bezierCurveTo(4, -9, 7, -5, 7, 0); c.closePath(); }, bare ? FLESH : CRIMSON, { bevel: 3 });
    // alb and what shows between the curtains of the cope
    p.poly([[62, 78], [106, 78], [124, 164], [44, 164]], '#e8dcc6', { bevel: 6, dither: 0.6 });
    strokes(p, [[[70, 100], [60, 163]], [[78, 104], [74, 163]], [[90, 104], [95, 163]], [[98, 100], [108, 163]]], 1.6, '#b09a8e');
    p.poly([[74, 80], [94, 80], [97, 152], [84, 160], [71, 152]], CRIMSON, { bevel: 3 }); strokes(p, [[[76, 84], [73, 150]], [[92, 84], [95, 150]]], 1.6, GOLD);
    // hanging tithe: a skull, a key, a purse
    dots(p, [[84, 128, 4.6, 4.8]], GOLD); p.ellipse(84, 128, 6.2, 6.4, GOLD, { bevel: 3, sheen: 0.8 }); dots(p, [[81.6, 128, 1.6], [86.4, 128, 1.6]], '#2a0d18'); rects(p, [[81, 132, 1.3, 2], [83.4, 132, 1.3, 2], [85.8, 132, 1.3, 2]], '#2a0d18'); p.part(GOLD, c => { for (let i = 0; i < 8; i++) { const a = i * PI / 4; c.moveTo(84 + Math.cos(a) * 4.5, 146 + Math.sin(a) * 4.5); c.lineTo(84 + Math.cos(a) * 7.5, 146 + Math.sin(a) * 7.5); } c.lineWidth = 1.4; c.stroke(); return 'stroked'; }, CLIP); dots(p, [[84, 146, 3]], GOLD);
    // cope: two vast curtains of cloth of gold
    for (const s of [-1, 1]) p.with({ sx: s, ox: cx }, () => {
      const dk = s > 0 ? 0.32 : 0, sp = o.spread;
      p.poly([[88, 66 + b], [104, 62 + b], [120, 72 + b], [134 + sp * 0.4, 104], [150 + sp * 0.6, 140], [160 + sp * 0.4, 163], [150, 160], [140, 165], [130, 160], [120, 165], [111, 161], [103 + sp, 164], [100 + sp, 130], [96 + sp, 100], [90, 80]], GOLD, { bevel: 10, dark: dk, sheen: 0.15, dither: 0.7 });
      strokes(p, [[[112, 84], [128, 124], [140, 162]], [[108, 90], [116, 128], [120, 162]], [[122, 86], [142, 126], [152, 158]]], 2, DEEPGOLD, { dark: dk }); strokes(p, [[[116, 82], [134, 124], [147, 160]], [[108, 100], [111, 130], [113, 158]]], 1.2, GLINT, { dark: dk });
      // orphrey: embroidered band with a row of saints who have seen enough
      p.poly([[88, 68 + b], [94, 66 + b], [104 + sp, 100], [109 + sp, 130], [112 + sp, 161], [103 + sp, 164], [100 + sp, 130], [96 + sp, 100]], LAPIS, { bevel: 2, dark: dk * 0.7, dither: 0.3 });
      const saints = [[99, 98], [103, 118], [106, 138], [107, 154]].map(q => [q[0] + sp, q[1]]); dots(p, saints.map(q => [q[0], q[1], 4, 4.6]), GLINT, { clip: true }); dots(p, saints.map(q => [q[0], q[1] + 0.5, 2.5, 3]), '#d2a98e', { clip: true });
      rects(p, saints.flatMap(q => { const x = Math.round(q[0]), y = Math.round(q[1]); return [[x - 2, y - 1, 1, 1], [x + 1, y - 1, 1, 1], [x - 1, y + 1, 2, 1]]; }), '#3a1420', { clip: true });
      // embroidered suns
      const suns = [[123, 104, 4], [133, 134, 5], [121, 142, 3.6], [146, 152, 3.6]]; dots(p, suns.map(q => [q[0], q[1], q[2] * 0.55]), CRIMSON, { clip: true });
      p.part(CRIMSON, c => { for (const q of suns) for (let i = 0; i < 8; i++) { const a = i * PI / 4; c.moveTo(q[0] + Math.cos(a) * q[2] * 0.8, q[1] + Math.sin(a) * q[2] * 0.8); c.lineTo(q[0] + Math.cos(a) * q[2] * 1.5, q[1] + Math.sin(a) * q[2] * 1.5); } c.lineWidth = 1; c.stroke(); return 'stroked'; }, CLIP);
      // fringe
      p.part(CRIMSON, c => { for (let i = 0; i < 14; i++) c.rect(108 + i * 3.7, 158 + (i % 2), 2, 6); }, CLIP);
    });
    // little dead hands at prayer, poking out where a heart should be
    p.with({ y: b + o.pray }, () => { for (const s of [-1, 1]) { p.limb(84 + s * 12, 104, 84 + s * 3, 97, 3, 2.4, BONE, { bevel: 2, dark: s > 0 ? 0.25 : 0 }); hand(p, 84 + s * (3 + o.part), 97, UP - s * 0.12 + s * o.part * 0.06, 0.85, BONE, { spread: 0.15 + o.part * 0.1, width: 2, thumb: -s }); } });
    // arms in lined sleeves
    const arm = (S, E, H, dk) => {
      joint(p, S, E, H, 11, 11, 13, GOLD, { bevel: 7, dark: dk, dither: 0.7 }); const a = Math.atan2(H[1] - E[1], H[0] - E[0]);
      p.with({ x: H[0], y: H[1], rot: a }, () => { p.ellipse(5, 0, 7, 13, CRIMSON, { bevel: 3 }); p.ellipse(8, 0, 4.4, 9.6, '#2c0c20', FLAT); p.limb(5, 0, 16, 0, 5, 4.4, FLESH, { bevel: 3, dark: dk }); });
      return [H[0] + Math.cos(a) * 17, H[1] + Math.sin(a) * 17, a];
    };
    const fat = (h, r, s, op, th) => { hand(p, h[0], h[1], r, s, FLESH, { spread: op, width: 3.6, curl: op < 0.3 ? 1 : 0, thumb: th, len: 0.95 }); };
    const R = arm([110, 78 + b], o.elR, o.haR, 0.28); fat(R, o.raR, 1.35, o.open, -1);
    p.with({ x: R[0], y: R[1], rot: o.raR }, () => { dots(p, [[10, -5, 1.6], [12, 0, 1.8]], CRIMSON); dots(p, [[11, 3.6, 1.6]], '#3f9f86'); });
    if (o.orb) { const x = R[0] + Math.cos(o.raR) * 16, y = R[1] + Math.sin(o.raR) * 16; p.glow(x, y, 6, '#ffb02e', 20); p.glow(x, y, 3.4, '#ffe9a0', 0); }
    // crozier: a gilt spiral with an eye in the crook
    const cro = () => p.with({ x: o.cz[0], y: o.cz[1], rot: o.cz[2], sx: o.cz[3], sy: o.cz[3] }, () => {
      p.limb(0, -46, 0, 84, 2.4, 2.2, GOLD, { bevel: 2, sheen: 0.6 }); p.part(CRIMSON, c => { for (let i = 0; i < 9; i++) c.rect(-3, -20 + i * 11, 6, 2); }, CLIP);
      p.tube([[0, -44], [-3, -56], [2, -68], [14, -69], [19, -59], [13, -51], [7, -54]], 3.4, 2.4, GOLD, { bevel: 3, sheen: 0.8 });
      p.part(GOLD, c => { for (const q of [[-6, -57, 2.4], [-1, -71, 2.4], [15, -74, 2.4], [24, -62, 2.4]]) { c.moveTo(q[0] + q[2], q[1]); c.arc(q[0], q[1], q[2], 0, 7); } }, { bevel: 2, light: 0.2 });
      p.poly([[-5, -44], [5, -44], [3, -36], [-3, -36]], LAPIS, { bevel: 2 }); p.ellipse(10, -60, 4.6, 4.6, '#fffaf0', { bevel: 2 }); p.glow(10 + o.look, -60, 2.3, '#ff3c2c', 10 + o.fl * 2);
    });
    if (!o.beam) cro();
    const L = arm([58, 78 + b], o.elL, o.haL, 0); if (o.beam) { cro(); K.grip(p, L[0], L[1] - 3, o.cz[2], 1.35, FLESH); } else fat(L, L[2] - 0.5, 1.3, 0.1, 1);
    // collar: pearls and fat
    p.blob([[56, 70 + b], [66, 58 + b], [84, 56 + b], [102, 58 + b], [112, 70 + b], [98, 80 + b], [84, 86 + b], [70, 80 + b]], CRIMSON, { bevel: 6 }); p.part('#fff3dc', c => { for (let i = 0; i < 15; i++) { const t = i / 14 * 2 - 1, x = 84 + t * 25, y = 83 + b - t * t * 14; c.moveTo(x + 2, y); c.arc(x, y, 2, 0, 7); } }, { bevel: 1.5, edge: false });
    p.poly([[78, 80 + b], [90, 80 + b], [92, 86 + b], [84, 93 + b], [76, 86 + b]], GOLD, { bevel: 3, sheen: 0.8 }); p.ellipse(84, 85 + b, 3, 3, CRIMSON, { bevel: 2, sheen: 1 });
    p.with({ x: o.hx, y: o.hy + b, rot: o.tilt, ox: 84, oy: 62 }, () => {
      const j = o.jaw;
      // lappets
      for (const s of [-1, 1]) p.poly([[84 + s * 15, 38], [84 + s * 20, 38], [84 + s * 24, 70], [84 + s * 17, 72]], CRIMSON, { bevel: 2, dark: s > 0 ? 0.3 : 0 });
      // three chins, then the face
      p.blob([[64, 56], [84, 52], [104, 56], [103, 68 + j], [94, 75 + j], [84, 77 + j], [74, 75 + j], [65, 68 + j]], FLESH, { bevel: 7, dark: 0.12 }); strokes(p, [[[68, 65 + j], [84, 73 + j], [100, 65 + j]]], 1.2, '#7d5550');
      p.blob([[66, 44], [72, 36], [84, 34], [96, 36], [102, 44], [104, 56], [97, 65 + j], [84, 69 + j], [71, 65 + j], [64, 56]], FLESH, { bevel: 9, light: 0.08 });
      p.part('#a34f56', c => { for (const s of [-1, 1]) { const x = 84 + s * 14; c.moveTo(x + 4, 56); c.ellipse(x, 56, 4, 3, 0, 0, 7); } }, opt(CLIP, { alpha: 0.5 }));
      // coins on the eyes, light leaking out from behind
      for (const s of [-1, 1]) {
        const x = 84 + s * 8.5, d = o.beam ? 7 : 0; dots(p, [[x, 47.5, 6, 5.4]], '#5b2434');
        if (o.beam) { p.glow(x, 47.5, 3.4, '#ffcf5a', 13); p.glowPath('#ffe9a0', c => { const g = c.createLinearGradient(0, 47, 0, 150); g.addColorStop(0, 'rgba(255,240,180,1)'); g.addColorStop(0.45, 'rgba(255,214,120,.8)'); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.moveTo(x - 1.6, 47); c.lineTo(x + 1.6, 47); c.lineTo(x + s * 25 + 9, 150); c.lineTo(x + s * 25 - 9, 150); c.closePath(); }); }
        else { p.ellipse(x, 47.5, 5.2, 4.8, GOLD, { bevel: 2, sheen: 0.9, light: s < 0 ? 0.1 : 0 }); strokes(p, [[[x, 45], [x, 50]], [[x - 2, 47.5], [x + 2, 47.5]]], 1, '#6b3d1c'); p.glowPath('#ffd873', c => { c.lineWidth = 1; c.arc(x, 47.5, 5.4, PI * 0.15, PI * 0.85); c.stroke(); return 'stroked'; }); p.glow(x, 52, 0.01, '#ffcf5a', 5 + o.fl); }
        if (d) p.with({ x: x + s * 15, y: 36, rot: s * 0.7 }, () => { p.ellipse(0, 0, 3, 4.8, GOLD, { bevel: 2, sheen: 0.9 }); });
      }
      p.blob([[81, 48], [84, 46], [87, 48], [89, 56], [84, 58.5], [79, 56]], FLESH, { bevel: 3, light: 0.12, edge: false }); strokes(p, [[[80, 57], [82, 58]], [[86, 58], [88, 57]]], 1, '#7d5550');
      if (j > 4) { p.blob([[73, 60], [84, 58.5], [95, 60], [94, 64 + j], [84, 67 + j], [74, 64 + j]], '#3a0d1c', FLAT); p.blob([[78, 61 + j], [84, 58 + j], [90, 61 + j], [88, 66 + j], [80, 66 + j]], '#b8485a', { bevel: 2, sheen: 0.6 }); teeth(p, [74, 60], [84, 58], [94, 60], 8, 4, '#f5d67c', { blunt: 1 }); teeth(p, [75, 64 + j], [84, 68 + j], [93, 64 + j], 7, -3, '#f5d67c', { blunt: 1 }); }
      else { p.blob([[76, 61], [84, 59.4], [92, 61], [88, 64.5], [80, 64.5]], '#3a0d1c', FLAT); rects(p, [[79, 60.6, 2.4, 2], [82.4, 60.4, 2.4, 2.4], [86, 60.6, 2.4, 2]], '#f5d67c'); }
      // mitre: too tall, too heavy, very full of itself
      p.poly([[64, 39], [59, 20], [70, 3], [84, -8 + 6], [98, 3], [109, 20], [104, 39], [94, 36], [84, 35], [74, 36]], CRIMSON, { bevel: 5, dark: 0.3 });
      p.poly([[65, 39], [61, 21], [72, 8], [84, 1], [96, 8], [107, 21], [103, 39], [94, 36], [84, 35], [74, 36]], '#efe2c4', { bevel: 5, dither: 0.6 });
      p.poly([[65, 39], [63.6, 31], [74, 28], [84, 27], [94, 28], [104.4, 31], [103, 39], [94, 36], [84, 35], [74, 36]], GOLD, { bevel: 3, sheen: 0.6 }); p.poly([[80, 3], [84, 1], [88, 3], [88, 29], [80, 29]], GOLD, { bevel: 2, sheen: 0.5 });
      p.part(GOLD, c => { c.lineWidth = 2.6; c.moveTo(62, 21); c.lineTo(72, 8); c.lineTo(84, 1.5); c.lineTo(96, 8); c.lineTo(106, 21); c.stroke(); return 'stroked'; }, { bevel: 1.5, light: 0.15 });
      dots(p, [[72, 32.6, 2, 2.4], [96, 32.6, 2, 2.4]], '#3f9f86'); dots(p, [[78, 31.6, 1.8, 2.2], [90, 31.6, 1.8, 2.2]], CRIMSON); dots(p, [[84, 31.4, 2, 2.4]], LAPIS);
      // the middle eye
      p.blob([[84, 7], [90, 15], [84, 23], [78, 15]], '#fffaf0', { bevel: 2 }); p.glow(84 + o.look * 0.7, 15, 2.8, '#ff3c2c', 11 + o.fl * 2); p.glowPath('#2a0510', c => c.ellipse(84 + o.look * 0.7, 15, 0.9, 2.6, 0, 0, 7));
      strokes(p, [[[69, 18], [73, 22], [69, 26]], [[99, 18], [95, 22], [99, 26]]], 1.4, CRIMSON);
    });
  }
  def('hierophant', 176, 180, 1.3605, roomy(hierophant, 4, 8), [
    { b: 0, fl: 0, step: 0, spread: 0, pray: 0, part: 0, look: 0, elL: [36, 92], haL: [33, 102], cz: [31, 84, 0, 1], elR: [134, 92], haR: [133, 86], raR: -1.35, open: 0.35, hx: 0, hy: 3, tilt: 0.03, jaw: 0 },
    { b: 1, fl: 1.6, step: 1, spread: 1, pray: 1, part: 0.6, look: 1.2, elL: [36, 93], haL: [33, 103], cz: [31, 85, 0.02, 1], elR: [134, 93], haR: [133, 88], raR: -1.2, open: 0.5, hx: 0, hy: 3, tilt: -0.02, jaw: 0 },
    { b: 0, fl: 3, step: 1, spread: 6, pray: -3, part: 5, look: 0, elL: [42, 93], haL: [36, 81], cz: [23, 86, 0.2, 1.08], elR: [136, 78], haR: [142, 64], raR: -1.2, open: 1.1, hx: 0, hy: 2, tilt: 0, jaw: 9, beam: 1, orb: 1 }
  ]);

  /* =====================================================================================
     6. Weeping Hollow
     ===================================================================================== */
  const MEAT = '#a83f4c', PINK = '#cf7d84', PUS = '#e6cf6a', TOOTH = '#fff0d2', GORE = '#4a1026';
  /* wet eyeball with iris, veins and optional lids. look = [dx,dy] in px */
  function eyeball(p, x, y, r, iris, look, o) {
    o = o || {}; p.ellipse(x, y, r, r, '#efe2cf', { bevel: r * 0.8, sheen: 0.4, dither: 0.6 });
    if (r > 6) strokes(p, [[[x - r * 0.9, y + r * 0.2], [x - r * 0.5, y + r * 0.35], [x - r * 0.35, y + r * 0.1]], [[x + r * 0.85, y - r * 0.3], [x + r * 0.55, y - r * 0.35]], [[x + r * 0.7, y + r * 0.6], [x + r * 0.45, y + r * 0.4]], [[x - r * 0.6, y - r * 0.7], [x - r * 0.4, y - r * 0.45]]], 1, '#c8505a');
    const ix = x + look[0], iy = y + look[1], ir = r * (o.iris || 0.52);
    p.ellipse(ix, iy, ir, ir, iris, { bevel: ir * 0.6, clip: true }); p.glow(ix, iy, 0.01, iris, r * 1.3);
    p.part('#160814', c => c.ellipse(ix, iy, o.slit ? ir * 0.28 : ir * 0.5, ir * (o.slit ? 0.85 : 0.5), 0, 0, 7), CLIP);
    p.glowPath('#ffffff', c => c.rect(Math.round(ix - ir * 0.6), Math.round(iy - ir * 0.7), Math.max(1, Math.round(r * 0.16)), Math.max(1, Math.round(r * 0.16))));
    if (o.lid) for (const s of [-1, 1]) { const k = o.lid; p.part(o.lidColor || MEAT, c => { c.moveTo(x - r - 1.4, y); c.bezierCurveTo(x - r - 1, y + s * r * 1.45, x + r + 1, y + s * r * 1.45, x + r + 1.4, y); c.quadraticCurveTo(x, y + s * r * 2 * (1 - k) * (s < 0 ? 0.9 : 0.95), x - r - 1.4, y); c.closePath(); }, { bevel: 2.5, dark: s > 0 ? 0.25 : 0 }); }
  }

  /* a bouquet of eyes that grew where somebody cried for a long time */
  function eyestalk(p, o) {
    const b = o.b, n = mottle(31, 2, 0.6), skin = '#6c74ac', main = o.main;
    // rear stalks
    const stalk = (pts, r, e, iris, look, lid, dk) => { p.tube(pts, r[0], r[1], skin, { bevel: 4, tex: n, dark: dk }); const m = pts[pts.length - 2], t = pts[pts.length - 1]; const a = Math.atan2(t[1] - m[1], t[0] - m[0]); p.with({ x: t[0], y: t[1], rot: a + PI / 2 }, () => { polys(p, [[[-e * 0.9, 3], [-e * 1.3, -e * 0.4], [-e * 0.2, 0]], [[e * 0.9, 3], [e * 1.3, -e * 0.4], [e * 0.2, 0]]], skin, { bevel: 1.5 }); }); eyeball(p, t[0] + Math.cos(a) * e * 0.5, t[1] + Math.sin(a) * e * 0.5, e, iris, look, { lid, lidColor: skin, slit: iris === PUS }); };
    stalk([[36, 78], [22, 62], [14, 46], [17, 30 + o.s1]], [5, 3], 7, '#59b8a0', o.l1, o.k[0], 0.25);
    stalk([[54, 78], [70, 64], [78, 48], [71, 33 - o.s1]], [5, 3], 6.4, '#59b8a0', o.l2, o.k[1], 0.35);
    stalk([[30, 82], [14, 78], [9, 70], [11, 62 + o.s1]], [4, 2.6], 4.6, PUS, o.l1, o.k[2], 0.1);
    stalk([[60, 82], [74, 82], [80, 76], [78, 67 - o.s1]], [4, 2.6], 5, PUS, o.l2, o.k[3], 0.3);
    // root mass: knotted tentacles gripping the floor
    [[[36, 80], [22, 86], [12, 88], [4, 94]], [[54, 80], [68, 87], [78, 88], [85, 94]], [[40, 82], [30, 91], [22, 94], [16, 91]], [[50, 82], [60, 91], [68, 94], [74, 90]], [[45, 82], [46, 90], [40, 94], [34, 93]]].forEach((t, i) => p.tube(t, 6, 1.6, skin, { bevel: 4, tex: n, dark: i % 2 ? 0.3 : 0.05 }));
    p.blob([[28, 82], [34, 70], [45, 66], [56, 70], [62, 82], [56, 91], [45, 93], [34, 91]], skin, { bevel: 8, tex: n });
    // main stalk, and the big one
    p.tube([[45, 80], ...main.path], 9, 6.4, skin, { bevel: 6, tex: n });
    strokes(p, [[[42, 78], ...main.path.map(q => [q[0] - 2, q[1]])]], 1.4, '#a8b4dc'); strokes(p, [[[48, 80], ...main.path.map(q => [q[0] + 3, q[1] + 1])]], 1.2, '#2c2c5c');
    // suckered lashes behind the eye
    const [x, y, r] = main.eye; const la = []; for (let i = 0; i < 9; i++) { const a = PI + (i + 0.5) / 9 * PI, L = r + 7 + (i % 2) * 3 + o.lash; la.push([[x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8], [x + Math.cos(a + 0.05) * (r + 3), y + Math.sin(a + 0.05) * (r + 3)], [x + Math.cos(a + 0.14) * L, y + Math.sin(a + 0.14) * L]]); }
    strokes(p, la, 2.6, skin, { clip: false, bevel: 1.5 });
    p.ellipse(x, y, r + 3, r + 3, skin, { bevel: 5, tex: n, dark: 0.1 });
    if (o.bite) {
      // the pupil was a mouth all along
      p.ellipse(x, y, r, r, '#efe2cf', { bevel: r * 0.7, sheen: 0.4 }); strokes(p, [0.3, 1.2, 2, 2.9, 3.7, 4.6, 5.5].map(a => [[x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95], [x + Math.cos(a + 0.12) * r * 0.75, y + Math.sin(a + 0.12) * r * 0.75]]), 1, '#c8505a');
      p.ellipse(x, y + 1, r * 0.74, r * 0.78, PUS, { bevel: 3 }); p.ellipse(x, y + 1, r * 0.58, r * 0.64, GORE, { bevel: 2 }); 
      const T = []; for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2, w = 0.24, R1 = r * 0.6, R2 = r * (i % 2 ? 0.16 : 0.27); T.push([[x + Math.cos(a - w) * R1, y + 1 + Math.sin(a - w) * R1 * 1.08], [x + Math.cos(a) * R2, y + 1 + Math.sin(a) * R2 * 1.08], [x + Math.cos(a + w) * R1, y + 1 + Math.sin(a + w) * R1 * 1.08]]); } polys(p, T, TOOTH);
      p.glow(x, y + 1, 1.2, '#ff4a5c', 7);
    } else eyeball(p, x, y, r, PUS, main.look, { lid: main.lid, lidColor: skin, slit: 1, iris: 0.56 });
    // weeping
    p.glowPath('#8fd9e8', c => { for (const t of o.tears) { c.moveTo(t[0], t[1]); c.quadraticCurveTo(t[0] + 2.4, t[1] + 4, t[0], t[1] + 5.4); c.quadraticCurveTo(t[0] - 2.4, t[1] + 4, t[0], t[1]); } });
    p.part('#5f9cb4', c => { for (const q of [[45, 94.4, 9, 1.5], [57, 95, 4, 1], [33, 95, 3, 1]]) { c.moveTo(q[0] + q[2], q[1]); c.ellipse(q[0], q[1], q[2], q[3], 0, 0, 7); } }, FLAT);
  }
  def('eyestalk', 90, 96, 0.8, eyestalk, [
    { b: 0, main: { path: [[40, 62], [47, 48], [45, 36]], eye: [45, 27, 15], look: [0, 1], lid: 0.28 }, s1: 0, l1: [1, 1], l2: [-2, 0], k: [0.35, 0.2, 0.3, 0.25], lash: 0, tears: [[39, 45], [53, 56]] },
    { b: 0, main: { path: [[41, 62], [46, 49], [46, 37]], eye: [46, 28, 15], look: [-3, 2], lid: 0.42 }, s1: 2, l1: [2, -1], l2: [1, 2], k: [0.2, 0.95, 0.3, 0.6], lash: 1, tears: [[40, 50], [54, 47]] },
    { b: 0, main: { path: [[36, 66], [50, 58], [46, 48]], eye: [45, 44, 22], look: [0, 0], lid: 0 }, s1: -7, l1: [2, 3], l2: [-2, 3], k: [0.1, 0.1, 0.1, 0.1], lash: 3, tears: [[28, 70], [62, 72], [45, 78]], bite: 1 }
  ]);

  /* a dog somebody forgot to put the outside on. The head is only shut out of politeness */
  function fleshhound(p, o) {
    const b = o.b, n = mottle(41, 2, 0.7), bone = '#eadbbd', sinew = '#e7b0a4', dk = '#7a2a3e';
    // whip tail of vertebrae
    p.tube([[72, 40], [88, 34], [98, 22 + o.tail], [92, 10 + o.tail]], 5, 1.4, MEAT, { bevel: 3, dark: 0.2 }); polys(p, [[78, 36], [85, 33.5], [91, 28 + o.tail * 0.6], [95, 21 + o.tail]].map(q => [[q[0] - 2.4, q[1]], [q[0] + 2.4, q[1] + 1], [q[0] + 2, q[1] - 7]]), bone);
    // hind legs
    for (const s of [-1, 1]) { joint(p, [54 + s * 18, 46], [54 + s * 34, 58], [54 + s * 27, 76], 9, 5, 3, dk, { bevel: 4, dark: 0.15 }); hand(p, 54 + s * 27, 76, DOWN + s * -0.4, 0.75, dk, { spread: 0.8, thumb: s, width: 2.4 }); }
    // spine spikes over the haunches
    [[40, 24, -1.95, 13], [47, 19, -1.75, 16], [54, 17, -1.57, 18], [61, 19, -1.4, 16], [68, 24, -1.2, 13]].forEach(c => p.poly([[c[0] - 3, c[1] + 4 + b], [c[0] + 3, c[1] + 4 + b], [c[0] + Math.cos(c[2]) * c[3], c[1] + Math.sin(c[2]) * c[3] + b]], bone, { bevel: 2 }));
    // barrel: slabs of muscle either side of an open ribcage
    p.blob([[28, 40 + b], [38, 24 + b], [54, 19 + b], [70, 24 + b], [80, 40 + b], [74, 58 + b], [54, 66 + b], [34, 58 + b]], MEAT, { bevel: 11, tex: n });
    for (const s of [-1, 1]) { strokes(p, [[[54 + s * 6, 22 + b], [54 + s * 18, 30 + b], [54 + s * 24, 44 + b]], [[54 + s * 5, 27 + b], [54 + s * 14, 33 + b], [54 + s * 19, 46 + b]], [[54 + s * 14, 23 + b], [54 + s * 23, 33 + b], [54 + s * 26, 42 + b]]], 1, s < 0 ? sinew : '#b9606a'); }
    // forelegs ending in somebody's hands
    for (const s of [-1, 1]) {
      const L = s < 0 ? o.legL : o.legR, d = s > 0 ? 0.25 : 0;
      joint(p, [54 + s * 20, 42 + b], L[0], L[1], 10, 6, 3.6, MEAT, { bevel: 5, tex: n, dark: d });
      strokes(p, [[[54 + s * 17, 38 + b], L[0], L[1]], [[54 + s * 23, 38 + b], [L[0][0] + s * 3, L[0][1]], [L[1][0] + s, L[1][1]]]], 1, sinew, { dark: d }); p.ellipse(L[0][0], L[0][1], 3, 3, bone, { bevel: 2, dark: d });
      hand(p, L[1][0], L[1][1], L[2], o.paw, MEAT, { spread: 1, claws: '#2a1424', clawLen: 4, thumb: s, width: 2.8 });
    }
    // stray eyes in the shoulders, all wide awake
    eyeball(p, 30, 36 + b, 4.6, '#6fc4d8', o.look, { lid: 0.15 }); eyeball(p, 79, 34 + b, 3.8, '#6fc4d8', o.look, { lid: o.wink }); eyeball(p, 72, 27 + b, 2.8, PUS, o.look, { lid: 0.1, lidColor: dk });
    // neck
    p.tube([[54, 40 + b], [54, 46 + b], [o.hd[0], o.hd[1]]], 14, 12, MEAT, { bevel: 8, dark: 0.15, tex: n });
    strokes(p, [-10, -5, 0, 5, 10].map(q => [[54 + q * 0.8, 30 + b], [54 + q, 40 + b], [o.hd[0] + q * 1.1, o.hd[1]]]), 1, '#6d2238');
    const [x, y, r] = o.hd;
    // head: four petals. open = 0 shut, 1 flung wide
    const petal = (a, len, w, dkk) => p.with({ x, y, rot: a }, () => {
      p.blob([[-2, -w * 0.7], [len * 0.4, -w * 1.1], [len * 0.85, -w * 0.62], [len * 1.08, 0], [len * 0.85, w * 0.62], [len * 0.4, w * 1.1], [-2, w * 0.7]], MEAT, { bevel: 5, dark: dkk, tex: n });
      p.blob([[0, -w * 0.55], [len * 0.4, -w * 0.82], [len * 0.82, -w * 0.4], [len * 0.98, 0], [len * 0.82, w * 0.4], [len * 0.4, w * 0.82], [0, w * 0.55]], PINK, { bevel: 3, sheen: 0.5, dark: dkk });
      strokes(p, [[[4, 0], [len * 0.86, 0]]], 1.2, '#8e3a4c');
      teeth(p, [2, -w * 0.62], [len * 0.55, -w * 1.15], [len * 0.98, -1], 6, 4.6, TOOTH); teeth(p, [len * 0.98, 1], [len * 0.55, w * 1.15], [2, w * 0.62], 6, 4.6, TOOTH);
    });
    if (o.open) {
      petal(UP - 0.85, r * 1.75, r * 0.72, 0.05); petal(UP + 0.85, r * 1.75, r * 0.72, 0.2); petal(DOWN + 0.8, r * 1.65, r * 0.7, 0.15); petal(DOWN - 0.8, r * 1.65, r * 0.7, 0.3);
      p.ellipse(x, y, r * 0.72, r * 0.72, GORE, { bevel: 3 }); p.glow(x, y, 0.01, '#ff5a4a', r * 1.1);
      const T = []; for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + 0.2, w = 0.26; T.push([[x + Math.cos(a - w) * r * 0.72, y + Math.sin(a - w) * r * 0.72], [x + Math.cos(a) * r * 0.34, y + Math.sin(a) * r * 0.34], [x + Math.cos(a + w) * r * 0.72, y + Math.sin(a + w) * r * 0.72]]); } polys(p, T, TOOTH);
      p.tube([[x, y], [x + 4, y + 9], [x - 3, y + 17], [x + 3, y + 25]], 3.4, 1.6, '#d8506a', { bevel: 2.5, sheen: 0.8 });
    } else {
      // two petals never quite close: they stand up like ears, and that is what makes it a dog
      petal(UP - 0.7, r * 1.75, r * 0.42, 0.05); petal(UP + 0.7, r * 1.75, r * 0.42, 0.25);
      p.blob([[x - r, y - 2], [x - r * 0.7, y - r * 0.85], [x, y - r * 1.02], [x + r * 0.7, y - r * 0.85], [x + r, y - 2], [x + r * 0.72, y + r * 0.85], [x, y + r * 1.15], [x - r * 0.72, y + r * 0.85]], '#d98a80', { bevel: 9, tex: n, light: 0.1, sheen: 0.3 });
      strokes(p, [[[x - 4, y - r * 0.9], [x - r * 0.55, y - r * 0.5], [x - r * 0.85, y]], [[x + 4, y - r * 0.9], [x + r * 0.55, y - r * 0.5], [x + r * 0.85, y]], [[x - 3, y + r * 0.95], [x - r * 0.5, y + r * 0.55], [x - r * 0.8, y + r * 0.35]], [[x + 3, y + r * 0.95], [x + r * 0.5, y + r * 0.55], [x + r * 0.8, y + r * 0.35]]], 1, '#a8485a');
      // the seam, an X with teeth not quite meeting
      const g = o.gap, S = r * 0.74; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.line([[x, y], [x + sx * S, y + sy * S]], 3.2 + g, GORE, { clip: true }); }
      p.ellipse(x, y, 4 + g, 4 + g, GORE, FLAT);
      const T = []; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (let i = 0; i < 4; i++) { const t = 0.2 + i * 0.2, px = x + sx * S * t, py = y + sy * S * t, k = i % 2 ? 1 : -1, nx = -sy * 0.7 * k, ny = sx * 0.7 * k; T.push([[px + nx * 2.4 - sx * 1.4, py + ny * 2.4 - sy * 1.4], [px + nx * 2.4 + sx * 1.4, py + ny * 2.4 + sy * 1.4], [px - nx * 2.6, py - ny * 2.6]]); } polys(p, T, TOOTH);
      // the nose they did remember, wet, in very nearly the right place
      p.blob([[x - 5.5, y - 3], [x, y - 5], [x + 5.5, y - 3], [x + 3, y + 2.6], [x, y + 4], [x - 3, y + 2.6]], '#241a30', { bevel: 2.4, sheen: 1 }); rects(p, [[x - 3, y, 2, 1], [x + 1, y, 2, 1]], '#0c0610');
      for (const q of [-1, 1]) { p.ellipse(x + q * r * 0.6, y - r * 0.08, 4, 3.2, '#3a0c1e', { bevel: 1, rot: q * 0.5 }); p.glow(x + q * r * 0.6, y - r * 0.08, 1.9, '#ffd24a', 6); }
      p.part('#d9c0c4', c => { c.rect(x - 5, y + r * 0.95, 1, 7 + o.drool); c.rect(x + 3, y + r, 1, 4 + o.drool * 1.5); }, FLAT);
    }
  }
  def('fleshhound', 108, 88, 0.75, fleshhound, [
    { b: 2, tail: 0, legL: [[33, 60], [31, 76], 1.65], legR: [[75, 60], [77, 76], 1.45], paw: 1, look: [0, 1], wink: 0.2, hd: [54, 49, 19], gap: 0.4, drool: 0 },
    { b: 3, tail: 4, legL: [[32, 61], [31, 76], 1.65], legR: [[76, 61], [77, 76], 1.45], paw: 1, look: [1, 0], wink: 1, hd: [54, 50, 19], gap: 2, drool: 3 },
    { b: -1, tail: -6, legL: [[18, 48], [12, 36], -1.8], legR: [[82, 58], [80, 74], 1.4], paw: 1.15, look: [0, 1], wink: 0, hd: [54, 47, 17], open: 1 }
  ]);

  /* a doorway that wants something. The lamp at the end of the passage is his, and so is the carpet */
  function maw(p, o) {
    const b = o.b, n = mottle(43, 2, 0.6), skin = '#c4876e', dk = '#6d3440', cx = 52, r = o.rear, W = o.w, top = o.top + b;
    const arch = (w, t, bot) => c => { const h = t + w * 0.95; c.moveTo(cx - w, bot); c.lineTo(cx - w, h); c.bezierCurveTo(cx - w, t + w * 0.25, cx - w * 0.55, t, cx, t); c.bezierCurveTo(cx + w * 0.55, t, cx + w, t + w * 0.25, cx + w, h); c.lineTo(cx + w, bot); c.closePath(); };
    // the wall of him, settled on ten toes
    p.blob([[9, 88], [7, 60 + b], [10, 34 + b], [24, 16 + b - r], [40, 11 + b - r], [52, 13 + b - r], [66, 10 + b - r], [82, 18 + b - r], [95, 36 + b], [97, 60 + b], [95, 88], [84, 94], [20, 94]], skin, { bevel: 12, tex: n });
    for (const s of [-1, 1]) p.part(skin, c => { for (let i = 0; i < 4; i++) { const x = cx + s * (45 - i * 6.4); c.moveTo(x + 3.8, 92); c.ellipse(x, 92, 3.8, 3.6, 0, 0, 7); } }, { bevel: 2.4, dark: s > 0 ? 0.25 : 0 });
    rects(p, [-1, 1].flatMap(s => [0, 1, 2, 3].map(i => [Math.round(cx + s * (45 - i * 6.4)) - 1, 93, 3, 2])), '#e6cf9a');
    // folds that pass for stonework, and a wart that passes for a boss
    const F = []; for (let i = 0; i < 9; i++) { const a = PI * (1.02 + i / 8 * 0.96), k = Math.cos(a), q = Math.sin(a); F.push([[cx + k * (W + 5), top + W * 0.95 + q * (W * 0.9 + 4)], [cx + k * (W + 12) + (i % 2), top + W * 0.95 + q * (W * 0.9 + 12)], [cx + k * 58, top + W * 0.95 + q * 58]]); }
    for (const s of [-1, 1]) for (const y of [66, 79]) F.push([[cx + s * (W + 4), y], [cx + s * (W + 9), y + 2], [cx + s * 46, y + 1]]); strokes(p, F, 1.4, dk); strokes(p, F.map(l => l.map(q => [q[0] + 1, q[1] + 1.4])), 1, '#e6b496');
    dots(p, [[17, 52 + b, 2.4], [89, 47 + b, 2.6], [85, 70, 1.8]], dk); dots(p, [[16.5, 51.4 + b, 1.2], [88.5, 46.4 + b, 1.3]], '#e6b496');
    // lips, then the passage: three rooms deep and getting darker
    p.part('#b8404e', arch(W + 5, top - 5, 93), { bevel: 4, sheen: 0.6 }); p.part(GORE, arch(W, top, 94), { bevel: 2 });
    const rooms = [[0.8, 7, 88, '#5e1c30'], [0.62, 14, 82, '#34101f'], [0.44, 21, 77, '#180812']]; rooms.forEach(q => p.part(q[3], arch(W * q[0], top + q[1], q[2]), { bevel: 0, edge: false, dither: 0, clip: true })); strokes(p, [-1, 1].flatMap(s => [[[cx + s * W, 93], [cx + s * W * 0.44, 77]], [[cx + s * W * 0.72, top + 9], [cx + s * W * 0.34, top + 25]]]), 1, '#180812');
    // the light down there
    p.tube([[cx, top + 4], [cx + o.sw * 0.5, top + 11], [cx + o.sw, top + 18]], 1.6, 3.4, '#c9505e', { bevel: 2, sheen: 0.6 }); p.glow(cx + o.sw, top + 20, o.lamp, o.bite ? '#ff5a3c' : '#ffb04a', o.bite ? 22 : 15);
    if (o.bite) { p.limb(cx + 11, 76, cx + 9, top + 34, 3, 2.6, '#9fb8ac', { bevel: 2 }); hand(p, cx + 9, top + 34, UP - 0.1, 0.8, '#9fb8ac', { spread: 1.1, width: 2.2 }); }
    // the carpet, rolled out for guests, gold down both edges
    if (o.bite) { p.poly([[cx - 9, 74], [cx + 9, 74], [cx + 15, 94], [cx - 15, 94]], '#d8506a', { bevel: 5, sheen: 0.7 }); p.tube([[cx, 80], [cx - 4, 90], [cx - 18, 90], [cx - 30, 80], [cx - 33, 66]], 9, 4, '#d8506a', { bevel: 5, sheen: 0.7 }); strokes(p, [[[cx, 78], [cx - 5, 88], [cx - 18, 89], [cx - 29, 80], [cx - 32, 69]]], 1.3, '#8e2846'); }
    else { p.poly([[cx - 8, 72], [cx + 8, 72], [cx + 13, 84], [cx + 18 + o.sw * 0.5, 95], [cx - 18 + o.sw * 0.5, 95], [cx - 13, 84]], '#d8506a', { bevel: 5, sheen: 0.7 }); strokes(p, [[[cx, 74], [cx + 1, 95]]], 1.4, '#8e2846'); strokes(p, [-1, 1].map(k => [[cx + k * 5.4, 75], [cx + k * 9.6, 84], [cx + k * 14 + o.sw * 0.5, 94]]), 1.4, '#e8b44a'); rects(p, [-12, -7, -2, 3, 8, 13].map(x => [Math.round(cx + x + o.sw * 0.5), 93, 2, 3]), '#e8b44a'); }
    // teeth all the way round, one of them gold
    const T = [], G = [], add = (x, y, a, L, w) => { const k = Math.cos(a), q = Math.sin(a), e = [[x + q * w, y - k * w], [x - q * w, y + k * w], [x - q * w * 0.45 + k * L, y + k * w * 0.45 + q * L], [x + q * w * 0.45 + k * L, y - k * w * 0.45 + q * L]]; (T.length + G.length === 6 ? G : T).push(e); };
    for (let i = 0; i < 9; i++) { const a = PI * (1.04 + i / 8 * 0.92); add(cx + Math.cos(a) * (W + 1), top + W * 0.95 + Math.sin(a) * (W * 0.95 + 1), Math.atan2(top + W * 1.5 - (top + W * 0.95 + Math.sin(a) * W), -Math.cos(a) * W * 0.8), o.tl * (i % 2 ? 1 : 0.76), 4.4); }
    for (const s of [-1, 1]) { for (const y of [66, 77]) add(cx + s * (W + 1), y, s > 0 ? PI : 0, o.tl * 0.6, 4); for (const x of [W - 4, W - 13]) add(cx + s * x, 95, UP + s * -0.1, o.tl * (x === W - 4 ? 1.1 : 0.8), 4.2); }
    polys(p, T, TOOTH, { bevel: 2, edge: true }); polys(p, G, GOLD, { bevel: 2, edge: true, sheen: 0.8 });
    p.part('#d9c6cc', c => { c.rect(cx - 13, top + 8 + o.tl * 0.7, 1, 6 + o.drool); c.rect(cx + 14, top + 9 + o.tl * 0.7, 1, 4 + o.drool * 1.6); }, FLAT);
    // eyes up on the lintel, where nobody looks
    for (const [x, y, e, l] of [[33, 13, 6, o.lidL], [70, 13, 4.8, o.lidR]]) { p.ellipse(x, y + 2 + b - r, e + 3, e + 2, skin, { bevel: 3 }); eyeball(p, x, y + b - r, e, '#8fbf5a', o.look, { lid: l, lidColor: skin }); }
  }
  def('maw', 104, 96, 0.9, maw, [
    { b: 0, rear: 0, w: 28, top: 28, tl: 9, sw: 0, lamp: 2.4, look: [0, 1.6], lidL: 0.35, lidR: 0.4, drool: 0 },
    { b: 1, rear: 0, w: 29, top: 27, tl: 8, sw: 2.5, lamp: 1.8, look: [2, 1], lidL: 0.3, lidR: 0.95, drool: 4 },
    { b: 0, rear: 3, w: 35, top: 20, tl: 16, sw: -3, lamp: 3, look: [0, 1.6], lidL: 0, lidR: 0, drool: 7, bite: 1 }
  ]);

  /* seamstress to the damned. Measures twice, cuts whoever is nearest */
  function weaver(p, o) {
    const b = o.b, skin = '#d6c3b8', dress = '#4a3f78', thread = '#e2364a', cx = 56, lace = '#e6dccb';
    // walking arms: three pairs, elbows high
    const leg = (s, k, f, d) => { joint(p, [cx + s * 10, 74 + b], [cx + s * k[0], k[1] + b], [cx + s * f[0], f[1]], 5, 3.8, 2.8, skin, { bevel: 3, dark: d }); p.ellipse(cx + s * k[0], k[1] + b, 4.2, 4, skin, { bevel: 3, dark: d }); hand(p, cx + s * f[0], f[1], DOWN + s * -0.25, 0.8, skin, { spread: 1.2, claws: '#6b2a44', clawLen: 3, thumb: -s, width: 2 }); };
    for (const s of [-1, 1]) { const d = s > 0 ? 0.35 : 0.2; leg(s, [30, 54 + o.st * s], [27, 88], d + 0.2); leg(s, [42, 62 - o.st * s], [45, 93], d); }
    // abdomen: a pincushion
    p.blob([[30, 70 + b], [40, 60 + b], [56, 57 + b], [72, 60 + b], [82, 70 + b], [78, 84 + b], [56, 92 + b], [34, 84 + b]], '#8d3a56', { bevel: 10, tex: mottle(51, 2, 0.5) });
    strokes(p, [[[56, 58 + b], [42, 74 + b], [44, 88 + b]], [[56, 58 + b], [70, 74 + b], [68, 88 + b]], [[56, 58 + b], [56, 92 + b]]], 1.4, '#c9697c');
    for (const q of [[36, 68, -2.5], [41, 80, -2.8], [75, 67, -0.6], [72, 82, -0.3], [50, 86, 1.9], [64, 87, 1.2]]) { const e = [q[0] + Math.cos(q[2]) * 9, q[1] + Math.sin(q[2]) * 9 + b]; p.line([[q[0], q[1] + b], e], 1, '#c9d0dc'); dots(p, [[e[0], e[1], 1.7]], [36, 72, 64].includes(q[0]) ? GOLD : '#63b8c4'); }
    for (const s of [-1, 1]) leg(s, [26, 72], [15, 95], s > 0 ? 0.2 : 0);
    // bodice, narrow, high collar, row of buttons that are teeth
    p.blob([[44, 40 + b], [56, 37 + b], [68, 40 + b], [66, 54 + b], [62, 64 + b], [70, 74 + b], [56, 80 + b], [42, 74 + b], [50, 64 + b], [46, 54 + b]], dress, { bevel: 7 });
    strokes(p, [[[49, 44 + b], [53, 62 + b], [47, 74 + b]], [[63, 44 + b], [59, 62 + b], [65, 74 + b]]], 1.2, '#8577bd'); rects(p, [0, 1, 2, 3, 4].map(i => [cx - 1, 46 + i * 6 + b, 2, 3]), TOOTH);
    p.poly([[42, 73 + b], [56, 78 + b], [70, 73 + b], ...hem(73, 80 + b, 39, 80 + b, 7, 4, 4)], lace, { bevel: 2 });
    // tape measure
    strokes(p, [[[47, 42 + b], [45, 54 + b], [49, 66 + b]], [[65, 42 + b], [68, 56 + b], [64, 70 + b]]], 2.4, '#d9b04a', { clip: false }); p.part('#4a2a20', c => { for (let i = 0; i < 6; i++) { c.rect(45 + (i > 3 ? 1.5 : 0), 46 + i * 3.6 + b, 1.6, 1); c.rect(66, 46 + i * 4 + b, 1.6, 1); } }, CLIP);
    // working arms
    const H = [];
    o.arms.forEach((A, i) => {
      const s = i < 2 ? -1 : 1, S = [cx + s * 11, (i % 2 ? 50 : 44) + b], d = s > 0 ? 0.25 : 0;
      joint(p, S, A[0], A[1], 3.8, 2.8, 2.2, skin, { bevel: 3, dark: d }); const m = [S[0] + (A[0][0] - S[0]) * 0.5, S[1] + (A[0][1] - S[1]) * 0.5]; p.limb(S[0], S[1], m[0], m[1], 5.4, 4.6, dress, { bevel: 3, dark: d }); dots(p, [[m[0] + s, m[1], 3, 3]], lace);
      const tip = [A[1][0] + Math.cos(A[2]) * 9 * o.hs, A[1][1] + Math.sin(A[2]) * 9 * o.hs]; H.push(tip);
      // needle under the fingers
      const nl = A[3], na = A[4]; p.with({ x: tip[0], y: tip[1], rot: na }, () => { p.poly([[-nl * 0.35, -1.6], [nl * 0.5, -1.3], [nl, 0], [nl * 0.5, 1.3], [-nl * 0.35, 1.6]], '#cfd6e2', { bevel: 1, sheen: 1, edge: false }); p.line([[-nl * 0.28, 0], [-nl * 0.16, 0]], 1, '#3a2a3c'); });
      hand(p, A[1][0], A[1][1], A[2], 0.8 * o.hs, skin, { spread: 0.4, curl: 0.35, thumb: s, width: 2 });
    });
    // red thread: a cat's cradle between the hands, glowing faintly
    p.glowPath(thread, c => { c.lineWidth = 1; const j = (a, d, k) => { c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + d[0]) / 2, (a[1] + d[1]) / 2 + k, d[0], d[1]); }; j(H[0], H[2], o.sag); j(H[1], H[3], o.sag); j(H[0], H[3], 2); j(H[1], H[2], 2); c.stroke(); return 'stroked'; });
    p.glow((H[0][0] + H[3][0]) / 2, (H[0][1] + H[3][1]) / 2, 0.01, thread, 14);
    // neck and head
    p.tube([[56, 42 + b], [56 + o.hx * 0.5, 36 + b], [56 + o.hx, 30 + o.hy]], 3.6, 3, skin, { bevel: 2, dark: 0.2 }); p.poly([[48, 42 + b], [50, 36 + b], [62, 36 + b], [64, 42 + b], [56, 46 + b]], lace, { bevel: 2 });
    p.with({ x: o.hx, y: o.hy, rot: o.tilt, ox: 56, oy: 30 }, () => {
      const j = o.jaw, hair = '#7d7488';
      p.blob([[43, 20], [47, 9], [56, 6], [65, 9], [69, 20], [66, 30], [46, 30]], hair, { bevel: 6 }); p.ellipse(56, 5, 8, 5.4, hair, { bevel: 4, light: 0.1 }); strokes(p, [[[49, 5], [56, 2.4], [62, 4]], [[50, 7], [57, 5], [63, 7]]], 1, '#4f485c');
      for (const q of [[45, -1, 66, 9], [67, -1, 47, 9]]) { p.line([[q[0], q[1] + 1], [q[2], q[3]]], 1, '#d5dbe6'); dots(p, [[q[0], q[1] + 1.4, 1.6]], thread); }
      p.blob([[45, 21], [49, 13], [56, 11], [63, 13], [67, 21], [64, 30], [60, 36 + j], [56, 37.6 + j], [52, 36 + j], [48, 30]], skin, { bevel: 7, light: 0.12, dither: 0.6 });
      strokes(p, [[[56, 11], [49, 14], [45.5, 21]], [[56, 11], [63, 14], [66.5, 21]]], 2.2, hair); strokes(p, [[[48, 27], [50, 31]], [[64, 27], [62, 31]]], 1, '#a58b86');
      // eyes sewn shut with the good thread
      p.part('#5b2a3c', c => { for (const s of [-1, 1]) { c.moveTo(56 + s * 5.4 + 3.6, 21.5); c.ellipse(56 + s * 5.4, 21.5, 3.6, 2.6, 0, 0, 7); } }, FLAT);
      p.part('#2a0d18', c => { c.lineWidth = 1; for (const s of [-1, 1]) trace(c, [[56 + s * 2, 21], [56 + s * 5.4, 22.6], [56 + s * 9, 20.6]]); c.stroke(); return 'stroked'; }, FLAT);
      p.glowPath(thread, c => { for (const s of [-1, 1]) for (const k of [3, 5.4, 7.8]) c.rect(Math.round(56 + s * k - (s < 0 ? 1 : 0)), 19, 1, 5); }); p.glow(50.6, 21.5, 0.01, thread, 6); p.glow(61.4, 21.5, 0.01, thread, 6);
      p.poly([[55, 23], [57.4, 23], [58, 27.4], [54.6, 27.4]], skin, { bevel: 1, light: 0.2, edge: false }); rects(p, [[54.6, 27, 1, 1], [57, 27, 1, 1]], '#7d5550');
      if (j > 2) { p.blob([[51, 29.5], [56, 28.4], [61, 29.5], [60, 33 + j], [56, 35 + j], [52, 33 + j]], '#2a0716', FLAT); teeth(p, [51.4, 29.6], [56, 28.4], [60.6, 29.6], 5, 3.4, TOOTH); teeth(p, [52, 33 + j], [56, 36 + j], [60, 33 + j], 4, -3, TOOTH); p.glowPath(thread, c => { c.lineWidth = 1; for (const x of [53, 56, 59]) { c.moveTo(x, 29); c.lineTo(x - 0.6, 34 + j); } c.stroke(); return 'stroked'; }); }
      else { strokes(p, [[[50, 30], [56, 32.6], [62, 30]]], 1.2, '#5b1a2c'); p.glowPath(thread, c => { for (const x of [51, 54, 57, 60]) c.rect(x, x === 51 || x === 60 ? 29 : 30, 1, 4); }); }
    });
  }
  def('weaver', 116, 114, 1.0413, roomy(weaver, 2, 10), [
    { b: 0, st: 0, hs: 1, arms: [[[32, 48], [30, 36], -0.9, 15, -1.3], [[36, 62], [44, 58], 0.2, 13, 0.4], [[80, 48], [82, 36], -2.24, 15, -1.84], [[76, 62], [68, 58], 2.94, 13, 2.7]], sag: 7, hx: 0, hy: 2, tilt: 0.12, jaw: 0 },
    { b: 1, st: 1, hs: 1, arms: [[[31, 49], [29, 38], -0.8, 15, -1.2], [[36, 63], [43, 60], 0.1, 13, 0.3], [[80, 48], [82, 34], -2.3, 15, -1.9], [[76, 63], [69, 59], 3, 13, 2.8]], sag: 4, hx: 0, hy: 3, tilt: 0.19, jaw: 0 },
    { b: -3, st: -2, hs: 1.25, arms: [[[28, 32], [18, 18], -1.9, 19, -2.1], [[28, 56], [20, 68], 2, 26, 1.9], [[84, 32], [94, 18], -1.24, 19, -1.04], [[84, 56], [92, 68], 1.14, 26, 1.24]], sag: 10, hx: 0, hy: 4, tilt: -0.1, jaw: 7 }
  ]);

  /* molar standing on its roots, crown up, about 12px across at s = 1 */
  const MOLAR = c => { c.moveTo(-6, -2); c.bezierCurveTo(-7, -8, -5, -10, -3, -9); c.quadraticCurveTo(0, -6.5, 3, -9); c.bezierCurveTo(5, -10, 7, -8, 6, -2); c.lineTo(4.6, 8); c.quadraticCurveTo(3.4, 9.6, 2.4, 7); c.lineTo(0, 2); c.lineTo(-2.4, 7); c.quadraticCurveTo(-3.4, 9.6, -4.6, 8); c.closePath(); };
  const molars = (p, list, color, o) => stamp(p, list, MOLAR, color, opt({ bevel: 3, sheen: 0.4 }, o));   // list of [x, y, rot, scale]
  const molar = (p, x, y, s, rot, color, o) => molars(p, [[x, y, rot, s]], color, o);

  /* everybody's mother, eventually. She kept every one you lost */
  function toothmother(p, o) {
    const b = o.b, GUM = '#c9606e', DGUM = '#8a3048', n = mottle(61, 2, 0.5), cx = 88, skin = '#d9958f', lace = '#efe4d2';
    // skirts of root and tentacle
    [[[60, 128], [36, 138], [20, 154], [6, 152]], [[116, 128], [140, 138], [156, 154], [170, 152]], [[66, 134], [48, 150], [30, 157], [22, 150]], [[110, 134], [128, 150], [146, 157], [154, 150]], [[78, 138], [66, 154], [52, 157]], [[98, 138], [110, 154], [124, 157]], [[88, 138], [90, 152], [84, 157]]].forEach((t, i) => p.tube(t.map((q, k) => [q[0], q[1] + (k === t.length - 1 ? o.sw * (i % 2 ? 1 : -1) : 0)]), 14, 3, DGUM, { bevel: 7, tex: n, dark: i % 2 ? 0.2 : 0 }));
    // far row of shoulder molars
    molars(p, [[38, 60 + b, -0.8, 1.5], [52, 44 + b, -0.45, 1.6], [124, 44 + b, 0.45, 1.6], [138, 60 + b, 0.8, 1.5]], TOOTH, { dark: 0.2, dither: 0.5 });
    // the bulk of her
    p.blob([[30, 104], [32, 74 + b], [48, 54 + b], [70, 45 + b], [106, 45 + b], [128, 54 + b], [144, 74 + b], [146, 104], [138, 128], [116, 144], [88, 148], [60, 144], [38, 128]], GUM, { bevel: 20, tex: n });
    strokes(p, [[[36, 84 + b], [44, 72 + b], [58, 64 + b]], [[140, 84 + b], [132, 72 + b], [118, 64 + b]], [[40, 122], [48, 134], [62, 141]], [[136, 122], [128, 134], [114, 141]]], 1.4, '#e9a49c');
    // near teeth erupting from the shoulders, a little mouth here and there
    [[42, 74, 1.15, -0.7], [60, 56, 1.2, -0.35], [134, 74, 1.15, 0.7], [116, 56, 1.2, 0.35]].forEach(t => { p.ellipse(t[0], t[1] + 5 + b, 9, 5, DGUM, { bevel: 2, edge: false }); molar(p, t[0], t[1] + b, t[2], t[3], TOOTH, { dark: t[0] > cx ? 0.2 : 0 }); });
    for (const q of [[50, 126, 7, 3 + o.nib], [127, 124, 8, 4 - o.nib], [68, 137, 5, 2 + o.nib]]) { p.ellipse(q[0], q[1], q[2] + 2, q[3] + 2.4, DGUM, { bevel: 2 }); p.ellipse(q[0], q[1], q[2], q[3], '#2a0716', FLAT); teeth(p, [q[0] - q[2], q[1] - 1], [q[0], q[1] - q[3] * 1.6], [q[0] + q[2], q[1] - 1], 5, 3, TOOTH, { blunt: 1 }); teeth(p, [q[0] - q[2], q[1] + 1], [q[0], q[1] + q[3] * 1.6], [q[0] + q[2], q[1] + 1], 5, -2.4, TOOTH, { blunt: 1 }); }
    // the lap that is a mouth
    const m = o.m, oval = (k, j) => c => { const w = m.w * k, h = m.h * k; c.moveTo(cx - w, m.y - (j || 0)); c.bezierCurveTo(cx - w * 0.8, m.y - h * 1.25, cx + w * 0.8, m.y - h * 1.25, cx + w, m.y - (j || 0)); c.bezierCurveTo(cx + w * 0.8, m.y + h * 1.4, cx - w * 0.8, m.y + h * 1.4, cx - w, m.y - (j || 0)); c.closePath(); };
    p.part('#e0747c', oval(1.17), { bevel: 6, sheen: 0.6 }); p.part(DGUM, oval(1.04), { bevel: 3 }); p.part('#3a0a1c', oval(0.98), { bevel: 4 });
    p.glow(cx, m.y + 4, 0.01, '#ff4a3c', m.w * 0.8);
    const ringTeeth = (k, cnt, len, col, off) => { const T = []; for (let i = 0; i < cnt; i++) { const a = (i + off) / cnt * PI * 2, w = PI / cnt * 0.86, rx = m.w * k, ry = m.h * k * 1.0; const f = (t, q) => [cx + Math.cos(t) * (rx - q), m.y + 1 + Math.sin(t) * (ry - q * (m.h / m.w + 0.25))]; T.push([f(a - w, 0), f(a - w * 0.3, len), f(a + w * 0.3, len), f(a + w, 0)]); } polys(p, T, col); };
    ringTeeth(0.97, 22, m.t, TOOTH, 0); p.part('#7a1830', oval(0.68), { bevel: 3 }); ringTeeth(0.68, 15, m.t * 0.85, '#d9a878', 0.5); p.part('#2a0716', oval(0.42), { bevel: 2 });
    if (o.scream) { ringTeeth(0.42, 10, m.t * 0.7, '#a8684e', 0); p.glow(cx, m.y + 2, 4, '#ff6a3c', 13); p.tube([[cx, m.y + 6], [cx - 8, m.y + 22], [cx + 6, m.y + 34], [cx - 4, m.y + 44]], 8, 4, '#d8506a', { bevel: 5, sheen: 0.8 }); strokes(p, [[[cx, m.y + 8], [cx - 8, m.y + 22], [cx + 5, m.y + 34]]], 1.4, '#8e2846'); }
    else p.glow(cx, m.y + 1, 1.5 + o.nib * 0.5, '#ff6a3c', 10);
    // apron bib of lace over the bosom, with a string of milk teeth
    p.blob([[62, 58 + b], [76, 50 + b], [100, 50 + b], [114, 58 + b], [106, 72 + b], [88, 78 + b], [70, 72 + b]], lace, { bevel: 5, dither: 0.6 }); p.part(lace, c => { for (let i = 0; i < 9; i++) { const t = i / 8 * 2 - 1, x = 88 + t * 25, y = 76 + b - t * t * 15; c.moveTo(x + 3.6, y); c.arc(x, y, 3.6, 0, 7); } }, { bevel: 2 }); dots(p, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const t = i / 8 * 2 - 1; return [88 + t * 25, 76.5 + b - t * t * 15, 1.1]; }), '#a58b86');
    const milk = i => { const t = i / 8 * 2 - 1; return [88 + t * 22, 66 + b - t * t * 10, -t * 0.7, 0.55]; }; molars(p, [0, 1, 2, 3, 4, 6, 7, 8].map(milk), '#fff8e6', { bevel: 1.5 }); molars(p, [milk(5)], GOLD, { bevel: 1.5 });
    // arms: vast, then suddenly dainty
    const arm = (S, E, H, r, s, dk, th, op) => { joint(p, S, E, H, 13, 9, 5, GUM, { bevel: 8, tex: n, dark: dk }); const a = Math.atan2(H[1] - E[1], H[0] - E[0]); p.with({ x: H[0], y: H[1], rot: a }, () => { p.part(lace, c => { for (let i = 0; i < 5; i++) { const y = (i - 2) * 3.6; c.moveTo(-0.6 + 3, y); c.arc(-1, y, 3.2, 0, 7); } }, { bevel: 2, dark: dk }); }); hand(p, H[0] + Math.cos(a) * 2, H[1] + Math.sin(a) * 2, r, s, skin, { spread: op, curl: op < 0.4 ? 0.7 : 0, thumb: th, claws: '#f6e7c8', clawLen: 3, width: 2.4 }); };
    // pliers
    p.with({ x: o.pl[0], y: o.pl[1], rot: o.pl[2], sx: o.pl[3], sy: o.pl[3] }, () => {
      const g = o.grip; for (const s of [-1, 1]) p.with({ rot: s * g }, () => { p.tube([[0, 0], [s * 7, 10], [s * 5, 26]], 2.2, 2, '#7a3a42', { bevel: 2 }); p.poly([[0, 3], [-s * 1, -6], [s * 6, -12], [s * 4, -22], [s * 0.6, -24], [s * 1, -10]], '#9aa4b4', { bevel: 2, sheen: 0.9 }); }); p.ellipse(0, -1, 3.4, 3.4, '#c6cedb', { bevel: 2, sheen: 1 }); if (!o.scream) molar(p, 0, -24, 0.7, 0.4, TOOTH, {});
      p.part(GORE, c => { c.rect(-3, -22, 2, 4); c.rect(2, -19, 1, 5); }, CLIP);
    });
    arm([132, 78 + b], o.elR, o.haR, o.raR, 1.25, 0.22, -1, 0.25);
    arm([44, 78 + b], o.elL, o.haL, o.raL, 1.25, 0, 1, o.open);
    // the youngest, swaddled
    if (o.baby) p.with({ x: o.baby[0], y: o.baby[1], rot: o.baby[2] }, () => { p.blob([[-13, 2], [-9, -9], [2, -13], [12, -8], [14, 6], [6, 17], [-6, 16]], '#6fa8a4', { bevel: 6 }); strokes(p, [[[-12, 4], [0, 9], [13, 3]], [[-8, 12], [2, 13], [11, 9]]], 1.2, '#3f6f78'); p.ellipse(0, -4, 8.4, 8, '#4a7f84', { bevel: 2 }); molar(p, 0, -1, 1.05, 0, '#fff8e6', {}); dots(p, [[-2.6, -3, 1], [2.8, -3, 1]], '#2a0d18'); p.part('#2a0d18', c => { c.ellipse(0.2, 0.4, 1.6, 1.4 + o.nib, 0, 0, 7); }, FLAT); dots(p, [[-4.4, -1, 1.1], [4.6, -1, 1.1]], '#e58f8f', { clip: true }); });
    // head: kindly, if you do not count
    p.with({ x: o.hx, y: o.hy + b, rot: o.tilt, ox: 88, oy: 50 }, () => {
      const j = o.jaw;
      // bonnet
      p.part(lace, c => { for (let i = 0; i < 13; i++) { const a = PI * 0.86 + i / 12 * PI * 1.28, x = 88 + Math.cos(a) * 25, y = 32 + Math.sin(a) * 24; c.moveTo(x + 5.6, y); c.arc(x, y, 5.6, 0, 7); } }, { bevel: 3, dark: 0.1 });
      p.ellipse(88, 32, 24, 23, '#7f6fa8', { bevel: 7 }); strokes(p, [[[72, 16], [68, 28], [69, 42]], [[104, 16], [108, 28], [107, 42]], [[80, 11], [75, 20]], [[96, 11], [101, 20]]], 1.2, '#4c3f78');
      p.part(lace, c => { for (let i = 0; i < 11; i++) { const a = PI * 0.95 + i / 10 * PI * 1.1, x = 88 + Math.cos(a) * 18.5, y = 34 + Math.sin(a) * 18.5; c.moveTo(x + 3.4, y); c.arc(x, y, 3.4, 0, 7); } }, { bevel: 2 });
      p.blob([[70, 32], [75, 20], [88, 16], [101, 20], [106, 32], [105, 42 + j * 0.5], [98, 51 + j], [88, 54 + j], [78, 51 + j], [71, 42 + j * 0.5]], skin, { bevel: 9, light: 0.1, dither: 0.7 });
      strokes(p, [[[74, 24], [81, 18], [88, 22]], [[102, 24], [95, 18], [88, 22]]], 2, '#d8d0d6');
      dots(p, [[76.5, 39, 3.6, 2.6], [99.5, 39, 3.6, 2.6]], '#d8646e', { clip: true, alpha: 0.6 });
      // spectacles on eyes that are teeth
      for (const s of [-1, 1]) { const x = 88 + s * 8; dots(p, [[x, 31, 6, 5.6]], '#3a0a1c'); molar(p, x, 31.6, 0.62, 0, '#fff8e6', { bevel: 2 }); p.glow(x, 30, 1.2, '#ff5a3c', 3.5 + o.nib); p.part(GOLD, c => { c.lineWidth = 1.2; c.arc(x, 31, 6.4, 0, 7); c.stroke(); return 'stroked'; }, FLAT); }
      p.line([[86, 30], [90, 30]], 1.2, GOLD); strokes(p, [[[77, 23], [81, 21.6], [85, 23.4]], [[99, 23], [95, 21.6], [91, 23.4]]], 1.2, '#a55a5e');
      p.blob([[86, 33], [88, 32], [90, 33], [91.6, 38], [88, 39.4], [84.4, 38]], skin, { bevel: 2, light: 0.15, edge: false }); strokes(p, [[[85, 39], [88, 40], [91, 39]]], 1, '#a55a5e');
      // smile: wider than the face strictly allows
      if (j > 3) { p.blob([[74, 40], [88, 41], [102, 40], [100, 46 + j], [88, 51 + j], [76, 46 + j]], '#3a0a1c', FLAT); teeth(p, [74.5, 41], [88, 41.5], [101.5, 41], 11, 5, TOOTH, { blunt: 1 }); teeth(p, [76, 45 + j], [88, 53 + j], [100, 45 + j], 9, -4.4, TOOTH, { blunt: 1 }); p.glow(88, 46 + j * 0.6, 0.01, '#ff4a3c', 9); }
      else { p.blob([[72.5, 39.6], [80, 42], [88, 42.8], [96, 42], [103.5, 39.6], [98, 47], [88, 50], [78, 47]], '#3a0a1c', FLAT); teeth(p, [74, 41], [88, 44], [102, 41], 11, 4, TOOTH, { blunt: 1 }); teeth(p, [77, 45.6], [88, 51], [99, 45.6], 9, -3, TOOTH, { blunt: 1 }); }
      // bonnet bow
      p.poly([[88, 56 + j], [76, 51 + j], [75, 62 + j]], '#7f6fa8', { bevel: 3 }); p.poly([[88, 56 + j], [100, 51 + j], [101, 62 + j]], '#7f6fa8', { bevel: 3, dark: 0.2 }); p.ellipse(88, 56.5 + j, 3, 3.4, '#7f6fa8', { bevel: 2, light: 0.2 });
    });
  }
  def('toothmother', 176, 170, 1.36, roomy(toothmother, 0, 10), [
    { b: 0, sw: 0, nib: 0, m: { y: 110, w: 40, h: 25, t: 10 }, elR: [160, 106], haR: [158, 86], raR: -1.6, pl: [159, 74, 0.12, 1.1], grip: 0.1, elL: [18, 106], haL: [33, 120], raL: 0.05, open: 0.7, baby: [37, 103, -0.3], hx: 0, hy: 0, tilt: 0.06, jaw: 0 },
    { b: 1, sw: 3, nib: 1.4, m: { y: 110, w: 41, h: 27, t: 9 }, elR: [161, 107], haR: [158, 88], raR: -1.6, pl: [159, 76, 0.06, 1.1], grip: 0.16, elL: [18, 107], haL: [33, 121], raL: 0.05, open: 0.7, baby: [37, 104, -0.14], hx: 0, hy: 0, tilt: -0.02, jaw: 0 },
    { b: 0, sw: -6, nib: 1, m: { y: 106, w: 50, h: 38, t: 14 }, elR: [160, 64], haR: [156, 40], raR: -1.8, pl: [152, 26, -0.12, 1.2], grip: 0.35, elL: [16, 64], haL: [22, 40], raL: -1.3, open: 1.2, hx: 0, hy: 1, tilt: 0, jaw: 8, scream: 1 }
  ]);

  /* =====================================================================================
     7. Black Court
     ===================================================================================== */
  const PLATE = '#4d4a60', BLOOD = '#a3223a', EMBER = '#ff7a2a', GRAVELIGHT = '#63d3b4';

  /* black plate with somebody burning inside it */
  function hellknight(p, o) {
    const b = o.b, cx = 50, trim = '#b98a3e', M = { bevel: 4, sheen: 0.75 }, met = k => opt(M, { dark: k });
    const lit = lines => p.glowPath(EMBER, c => { c.lineWidth = 1; for (const l of lines) trace(c, l); c.stroke(); return 'stroked'; });
    // cape
    p.poly([[28, 34 + b], [72, 34 + b], [82, 62], [90 + o.cape, 100], ...hem(88 + o.cape, 106, 12 - o.cape * 0.4, 106, 7, 6, 8), [18, 62]], BLOOD, { bevel: 9 });
    strokes(p, [[[26, 50], [20, 100]], [[33, 60], [31, 104]], [[74, 50], [82, 100]], [[67, 60], [70, 104]]], 1.8, '#5a1028');
    // legs
    for (const s of [-1, 1]) {
      const d = s > 0 ? 0.3 : 0, k = [cx + s * 13, 84], f = [cx + s * 14, 105];
      p.limb(cx + s * 9, 66, k[0], k[1], 8, 6.4, PLATE, met(d)); p.limb(k[0], k[1] + 2, f[0], f[1] - 3, 6.4, 5, PLATE, met(d));
      p.poly([[k[0] - 7, k[1] - 3], [k[0], k[1] - 9], [k[0] + 7, k[1] - 3], [k[0] + 4, k[1] + 5], [k[0] - 4, k[1] + 5]], PLATE, opt(M, { light: 0.25 - d })); p.poly([[k[0] - 1.6, k[1] - 5], [k[0] + 1.6, k[1] - 5], [k[0], k[1] - 14]], trim, { bevel: 1 });
      p.poly([[f[0] - 7, 111], [f[0] - 6, 104], [f[0] + 5, 104], [f[0] + 7, 111], [f[0] + s * 2, 112]], PLATE, met(d)); lit([[[f[0] - 4, 107], [f[0], 109], [f[0] + 4, 107]], [[k[0] - 2, k[1] + 9], [k[0] + 1, k[1] + 13]]]);
    }
    // tassets and mail
    p.poly([[33, 60 + b], [67, 60 + b], [72, 80], [60, 77], [50, 84], [40, 77], [28, 80]], '#2f2c40', { bevel: 3, tex: (x, y) => ((x + y) & 1 ? 0.7 : -0.7) });
    for (const s of [-1, 1]) for (const i of [0, 1]) p.poly([[cx + s * 5, 60 + b + i * 7], [cx + s * 19, 58 + b + i * 7], [cx + s * 22, 70 + i * 6], [cx + s * 8, 73 + i * 6]], PLATE, met(s > 0 ? 0.3 : 0.05));
    p.poly([[45, 60 + b], [55, 60 + b], [54, 84], [50, 91], [46, 84]], BLOOD, { bevel: 2 }); strokes(p, [[[50, 64 + b], [50, 86]]], 1, trim);
    // cuirass, cracked over the heart
    p.blob([[31, 40 + b], [40, 33 + b], [60, 33 + b], [69, 40 + b], [66, 53 + b], [61, 63 + b], [39, 63 + b], [34, 53 + b]], PLATE, { bevel: 9, sheen: 0.8 });
    strokes(p, [[[50, 36 + b], [50, 62 + b]], [[36, 52 + b], [50, 57 + b], [64, 52 + b]]], 1, '#1c1828'); strokes(p, [[[35, 43 + b], [42, 48 + b], [50, 46 + b], [58, 48 + b], [65, 43 + b]]], 1.6, trim);
    p.glow(43, 45 + b, 0.01, EMBER, 9 + o.fl); lit([[[43, 38 + b], [41, 43 + b], [45, 46 + b], [42, 51 + b], [46, 56 + b]], [[45, 46 + b], [50, 44 + b], [53, 47 + b]], [[41, 43 + b], [37, 45 + b]]]); p.glowPath('#ffe08a', c => { c.lineWidth = 1; trace(c, [[41, 43 + b], [45, 46 + b], [43, 49 + b]]); c.stroke(); return 'stroked'; });
    // sword
    const sword = () => p.with({ x: o.sw[0], y: o.sw[1], rot: o.sw[2], sx: o.sw[3], sy: o.sw[3] }, () => {
      // drawn pointing up from the grip; idle rests it point down
      p.poly([[-7, -8], [-8, -50], [-5.4, -63], [0, -72], [5.4, -63], [8, -50], [7, -8]], '#140b16', FLAT);
      p.poly([[-5.5, -9], [-6.5, -50], [-4, -62], [0, -69], [4, -62], [6.5, -50], [5.5, -9]], '#7d7a96', { bevel: 3, sheen: 0.9 }); p.poly([[-5.5, -30], [-9, -34], [-6, -38]], '#6f6c86', { bevel: 1 }); p.poly([[5.5, -42], [9, -46], [6, -50]], '#6f6c86', { bevel: 1 });
      p.poly([[-1.4, -10], [-1.4, -56], [0, -62], [1.4, -56], [1.4, -10]], '#1c1828', FLAT); p.glow(0, -34, 0.01, EMBER, 15 + o.fl); p.glowPath(EMBER, c => { for (let i = 0; i < 7; i++) { const y = -14 - i * 6.4; c.rect(-1, y - 3.6, 2, 3); } });
      if (o.burn) for (let i = 0; i < 6; i++) p.with({ x: i % 2 ? 5 : -5, y: -18 - i * 8, rot: i % 2 ? 0.8 : -0.8 }, () => flame(p, 0, 0, 4.4, 11 + (i % 3) * 3, 3, FIRE, 8));
      p.poly([[-15, -10], [-11, -13], [0, -11], [11, -13], [15, -10], [11, -6], [0, -7], [-11, -6]], trim, { bevel: 2, sheen: 0.7 }); p.limb(0, -6, 0, 9, 1.9, 1.9, '#5a2430', { bevel: 1 }); p.ellipse(0, 11, 3.2, 3.2, trim, { bevel: 2, sheen: 0.8 });
    });
    const arm = (s, E, H, r) => { const d = s > 0 ? 0.25 : 0; joint(p, [cx + s * 20, 43 + b], E, H, 7, 6, 5.4, PLATE, met(d)); p.poly([[E[0] - 5, E[1] - 5], [E[0] + 5, E[1] - 5], [E[0] + s * 9, E[1] + 1], [E[0], E[1] + 6]], PLATE, opt(M, { light: 0.2 - d })); p.with({ x: H[0], y: H[1], rot: r }, () => { p.poly([[-9, -6.5], [1, -5.5], [1, 5.5], [-9, 6.5]], PLATE, opt(M, { light: 0.15 - d })); }); hand(p, H[0], H[1], r, 1.05, PLATE, { curl: s > 0 && o.reach ? 0 : 0.9, spread: s > 0 && o.reach ? 1 : 0.15, thumb: s, width: 3.2, claws: s > 0 && o.reach ? '#1c1828' : null }); };
    if (!o.burn) sword();
    arm(1, o.elR, o.haR, o.raR); if (!o.burn) arm(-1, o.elL, o.haL, o.raL);
    // pauldrons: layered, spiked
    for (const s of [-1, 1]) { const d = s > 0 ? 0.25 : 0; for (const q of [[27, 30, -0.55], [32, 34, -0.15], [21, 28, -1]]) p.poly([[cx + s * (q[0] - 4), 38 + b], [cx + s * (q[0] - 3 + 6), 40 + b], [cx + s * (q[0] + 6), 26 + b + q[2] * 4]], '#d6cbb0', { bevel: 1.5, dark: d }); p.blob([[cx + s * 13, 37 + b], [cx + s * 22, 31 + b], [cx + s * 33, 38 + b], [cx + s * 34, 48 + b], [cx + s * 24, 49 + b], [cx + s * 15, 45 + b]], PLATE, opt(M, { bevel: 6, light: 0.05 - d })); strokes(p, [[[cx + s * 15, 44 + b], [cx + s * 24, 47 + b], [cx + s * 33, 46 + b]]], 1.6, trim); lit([[[cx + s * 22, 36 + b], [cx + s * 25, 40 + b], [cx + s * 23, 43 + b]]]); }
    // helm
    p.with({ x: o.hx, y: o.hy + b, rot: o.tilt, ox: 50, oy: 32 }, () => {
      p.poly([[40, 30], [60, 30], [62, 38], [50, 42], [38, 38]], PLATE, met(0.2));
      p.tube([[41, 18], [31, 17], [24, 11], [24, 2]], 4.4, 1, '#d6cbb0', { bevel: 3 }); p.tube([[59, 18], [69, 17], [76, 11], [76, 2]], 4.4, 1, '#d6cbb0', { bevel: 3, dark: 0.25 }); strokes(p, [[[35, 15], [33, 20]], [[29, 12], [26, 16]], [[65, 15], [67, 20]], [[71, 12], [74, 16]]], 1, '#7d6f5c');
      p.blob([[38, 24], [40, 13], [50, 8], [60, 13], [62, 24], [59, 34], [50, 38], [41, 34]], PLATE, { bevel: 7, sheen: 0.9 });
      p.poly([[48, 7], [52, 7], [52, 22], [50, 25], [48, 22]], trim, { bevel: 1.5, sheen: 0.6 });
      // fire where a face would go, seen through visor slots
      p.poly([[39.5, 20], [48.5, 23.5], [48.5, 27], [41, 25]], '#120a14', FLAT); p.poly([[60.5, 20], [51.5, 23.5], [51.5, 27], [59, 25]], '#120a14', FLAT);
      p.glowPath(EMBER, c => { c.moveTo(41, 21.6); c.lineTo(48, 24.4); c.lineTo(48, 26); c.lineTo(42, 24.2); c.closePath(); c.moveTo(59, 21.6); c.lineTo(52, 24.4); c.lineTo(52, 26); c.lineTo(58, 24.2); c.closePath(); }); p.glow(45, 24, 1.1, '#ffe08a', 8 + o.fl); p.glow(55, 24, 1.1, '#ffe08a', 8 + o.fl);
      p.part('#120a14', c => { for (const x of [43.5, 46.5, 52.5, 55.5]) c.rect(x, 28.5, 1.2, 5); }, FLAT); p.glowPath(o.burn ? '#ffb04a' : '#c8501c', c => { for (const x of [43.5, 46.5, 52.5, 55.5]) c.rect(Math.round(x), 30, 1, 3); });
      // flame plume
      flame(p, 50, 10, 6, 12 + o.fl * 1.4, o.lean, FIRE, 14); flame(p, 46, 12, 3.6, 8 + o.fl, o.lean - 2); flame(p, 54, 12, 3.6, 8.5 - o.fl * 0.4, o.lean + 2);
    });
    // arm up, blade alight, and only one way for it to go
    if (o.burn) { sword(); arm(-1, o.elL, o.haL, o.raL); }
  }
  def('hellknight', 142, 134, 1.3161, roomy(hellknight, 21, 22), [
    { b: 0, cape: 0, fl: 0, lean: 1, sw: [50, 48, PI, 0.85], elL: [24, 58], haL: [42, 56], raL: 0.05, elR: [76, 58], haR: [58, 58], raR: 3.05, hx: 0, hy: 2, tilt: 0 },
    { b: 1, cape: 3, fl: 1.6, lean: -1.5, sw: [50, 48, PI, 0.85], elL: [23, 59], haL: [42, 56], raL: 0.05, elR: [77, 59], haR: [58, 58], raR: 3.05, hx: 0, hy: 2, tilt: 0.03 },
    { b: 2, cape: 7, fl: 3, lean: 3, sw: [9, 34, -0.35, 0.8], burn: 1, reach: 1, elL: [11, 53], haL: [10, 37], raL: -1.8, elR: [82, 56], haR: [84, 70], raR: 1.3, hx: 1, hy: 4, tilt: 0.08 }
  ]);

  /* what is left of a person once the person has been used up: the coat, the gloves and the grudge */
  function shade(p, o) {
    const b = o.b, C = '#a59a82', D = '#6b6058', LIN = '#4a3350', VOID = '#0c0714', GLOVE = '#e9e2d2', cx = 44, w = o.sw, n = mottle(17, 2, 0.5);
    // back of the coat, seen from inside, and nobody in the way
    p.poly([[cx - 17, 38 + b], [cx + 17, 38 + b], [cx + 22, 62], [cx + 25 + w, 88], ...hem(cx + 24 + w, 94, cx - 22 + w, 94, 6, 8, 11), [cx - 23, 62]], LIN, { bevel: 5, dark: 0.35 }); strokes(p, [[[cx - 8, 60], [cx - 10 + w, 90]], [[cx + 1, 62], [cx + w, 92]], [[cx + 9, 60], [cx + 12 + w, 88]]], 1.4, '#241430');
    p.poly([[cx - 8, 40 + b], [cx + 8, 40 + b], [cx + 9, 56], [cx + 5, 78], [cx, 70], [cx - 6, 80], [cx - 9, 56]], VOID, FLAT);
    // the last of him trickling out underneath
    p.tube([[cx + w * 0.5, 84], [cx - 5 + w, 92], [cx + 4 + w, 98], [cx + w * 2, 103]], 5, 0.8, '#2a1c3c', { bevel: 3 });
    // two front panels hanging off no shoulders
    p.poly([[cx - 20, 37 + b], [cx - 7, 32 + b], [cx - 5, 58], [cx - 8 + w * 0.4, 78], [cx - 10 + w, 90], [cx - 14 + w, 84], [cx - 18 + w, 95], [cx - 22 + w, 86], [cx - 29 + w, 93], [cx - 27, 68], [cx - 23, 56]], C, { bevel: 7, tex: n });
    p.poly([[cx + 20, 37 + b], [cx + 7, 32 + b], [cx + 5, 58], [cx + 9 + w * 0.4, 78], [cx + 11 + w, 92], [cx + 16 + w, 85], [cx + 20 + w, 94], [cx + 25 + w, 86], [cx + 31 + w, 91], [cx + 27, 68], [cx + 23, 56]], C, { bevel: 7, tex: n, dark: 0.3 });
    strokes(p, [[[cx - 15, 46 + b], [cx - 17, 64], [cx - 20 + w, 84]], [[cx + 15, 46 + b], [cx + 17, 66], [cx + 21 + w, 86]], [[cx - 10, 62], [cx - 13 + w, 80]]], 1.4, D);
    // moth holes, a darn, and the belt still done up on its usual notch
    dots(p, [[cx - 18, 72, 2.2, 1.7], [cx - 14, 80, 1.3], [cx + 18, 76, 2.4, 1.8], [cx + 22, 67, 1.3]], VOID, { clip: true }); strokes(p, [[[cx + 11, 69], [cx + 15, 72]], [[cx + 15, 69], [cx + 11, 72]]], 1, '#e0c890');
    p.tube([[cx - 24, 57], [cx - 10, 61], [cx + 10, 61], [cx + 24, 57]], 2.4, 2.4, '#6a3a2c', { bevel: 2 }); p.part(GOLD, c => { c.lineWidth = 1.4; c.rect(cx - 4, 58, 7, 6); c.stroke(); return 'stroked'; }, FLAT);
    // sleeves with gloves in them, and a kitchen knife
    const knife = () => p.with({ x: o.kn[0], y: o.kn[1], rot: o.kn[2], sx: o.kn[3], sy: o.kn[3] }, () => { p.poly([[4, -3.6], [17, -3.8], [22, -2], [26, 2.4], [20, 3.8], [4, 3.8]], '#d4dce6', { bevel: 2, sheen: 1 }); p.line([[6, 2.8], [23, 2.6]], 1, '#ffffff'); p.limb(-7, 0, 3, 0, 2.4, 2.2, '#5a3226', { bevel: 1.6 }); rects(p, [[-5, -0.5, 1, 1], [-1, -0.5, 1, 1]], GOLD); });
    const arm = (s, E, H, r, sp) => { const d = s > 0 ? 0.28 : 0, S = [cx + s * 17, 42 + b], a = Math.atan2(H[1] - E[1], H[0] - E[0]), u = Math.cos(a), v = Math.sin(a), q = [H[0] - u * 5, H[1] - v * 5]; joint(p, S, E, q, 7, 6, 6.6, C, { bevel: 5, dark: d, tex: n }); p.poly([[q[0] - v * 7, q[1] + u * 7], [q[0] + v * 7, q[1] - u * 7], [E[0] + s * 3, E[1] + 9], [E[0] - s * 1, E[1] + 13]], C, { bevel: 2, dark: d + 0.1 }); p.with({ x: q[0], y: q[1], rot: a }, () => p.ellipse(1, 0, 3, 6.4, VOID, { bevel: 0 })); p.limb(q[0], q[1], H[0], H[1], 2.4, 2, '#2a1c3c', { bevel: 1 }); if (s < 0) knife(); hand(p, H[0], H[1], r, o.hs, GLOVE, { spread: sp, curl: sp < 0.3 ? 0.9 : 0, len: 1.15, thumb: s, width: 2.6, dark: d }); };
    arm(1, o.elR, o.haR, o.raR, o.spread); if (!o.wail) arm(-1, o.elL, o.haL, o.raL, 0.2);
    // hood, collar up, nothing in it but the looking
    p.blob([[cx - 21, 42 + b], [cx - 14, 34 + b], [cx, 32 + b], [cx + 14, 34 + b], [cx + 21, 42 + b], [cx + 10, 48 + b], [cx + 3, 55 + b], [cx - 3, 55 + b], [cx - 10, 48 + b]], C, { bevel: 4, tex: n, light: 0.05 }); p.poly([[cx - 6, 42 + b], [cx + 6, 42 + b], [cx + 2, 54 + b], [cx - 2, 54 + b]], VOID, FLAT);
    p.with({ x: o.hx, y: o.hy + b, rot: o.tilt, ox: cx, oy: 34 }, () => {
      p.blob([[cx - 17, 36], [cx - 17, 21], [cx - 10, 9], [cx + 1, 3], [cx + 12, 9], [cx + 17, 21], [cx + 17, 36], [cx + 9, 45], [cx - 9, 45]], C, { bevel: 7, light: 0.08, tex: n });
      p.blob([[cx - 12, 24], [cx - 8, 13], [cx, 9], [cx + 8, 13], [cx + 12, 24], [cx + 10, 36], [cx, 43], [cx - 10, 36]], VOID, { bevel: 0, dither: 0 }); strokes(p, [[[cx - 14, 35], [cx - 14.5, 22], [cx - 9, 11], [cx, 6]], [[cx + 14, 35], [cx + 14.5, 22]]], 1.2, D); strokes(p, [[[cx - 11, 32], [cx - 11, 24], [cx - 7, 15]]], 1, LIN);
      p.poly([[cx - 1, 3], [cx + 3, 3], [cx + 2, 9], [cx, 8]], D, FLAT);
      for (const s of [-1, 1]) { const e = [[cx + s * 1.8, 26.4], [cx + s * 7.6, o.wail ? 20.6 : o.blink ? 24.6 : 23], [cx + s * 6.8, 27.6], [cx + s * 3, 28.4]]; p.poly(e, '#cfeaff', FLAT); p.glowPath('#cfeaff', c => { e.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); }); p.glow(cx + s * 4.8, 25.8, o.eye, '#ffffff', 8); }
    });
    if (o.wail) arm(-1, o.elL, o.haL, o.raL, 0.2);
    // the moths have stayed on
    for (const [x, y, k] of o.moths) { p.poly([[x, y], [x - 4, y - 2 - k], [x - 3, y + 2]], '#e0d2b0', { bevel: 1 }); p.poly([[x, y], [x + 4, y - 2 - k], [x + 3, y + 2]], '#e0d2b0', { bevel: 1, dark: 0.2 }); p.px(x, y - 1, '#4a3a30', 1, 3); }
  }
  def('shade', 116, 114, 1.0962, roomy(shade, 14, 10), [
    { b: 0, sw: 0, spread: 0.6, hs: 0.95, elL: [16, 56], haL: [14, 71], raL: 0.5, kn: [14, 74, 2.35, 0.95], elR: [72, 56], haR: [75, 72], raR: 1.5, hx: 0, hy: 0, tilt: 0.05, eye: 1.3, moths: [[74, 22, 2], [12, 34, 0]] },
    { b: -1, sw: 3, spread: 0.85, hs: 0.95, elL: [15, 55], haL: [12, 70], raL: 0.6, kn: [12, 73, 2.5, 0.95], elR: [73, 55], haR: [77, 71], raR: 1.35, hx: 0, hy: 0, tilt: -0.03, eye: 1, blink: 1, moths: [[71, 18, 0], [15, 30, 2]] },
    { b: 3, sw: -5, spread: 1.15, hs: 1.2, elL: [9, 40], haL: [10, 24], raL: -1.5, kn: [10, 21, -1.45, 1.2], elR: [76, 50], haR: [84, 38], raR: -0.9, hx: 1, hy: 2, tilt: 0.09, eye: 2, wail: 1, moths: [[66, 8, 2], [30, 0, 1]] }
  ]);

  /* the last season's fashion, worn by the last season's nobility */
  function courtier(p, o) {
    const b = o.b, coat = '#2c7d84', dkc = '#174a5a', gild = '#e0b04a', wig = '#ebe2e4', powder = '#efe0d6', cx = 42, fur = '#7a4f42';
    const rapier = () => p.with({ x: o.sw[0], y: o.sw[1], rot: o.sw[2], sx: o.sw[3], sy: o.sw[3] }, () => { p.poly([[3, -1.4], [40, -0.8], [46, 0], [40, 0.8], [3, 1.4]], '#dfe4ee', { bevel: 1, sheen: 1, edge: false }); p.line([[5, 0], [38, 0]], 1, '#8a90a8'); p.part(gild, c => { c.lineWidth = 1.6; c.ellipse(0, 0, 3, 7, 0, 0, 7); c.moveTo(1, 6); c.quadraticCurveTo(-6, 9, -7, 1); c.stroke(); return 'stroked'; }, FLAT); p.limb(-7, 0, 0, 0, 1.4, 1.4, dkc, { bevel: 1 }); if (o.blood) { p.poly([[34, -1], [46, 0], [34, 1]], '#c22f3c', FLAT); } });
    // coat tails
    p.poly([[25, 56], [59, 56], [68, 88], [58, 92], [42, 84], [26, 92], [15, 88]], dkc, { bevel: 5 }); p.poly([[25, 58], [34, 58], [30, 88], [26, 92], [15, 88]], BLOOD, { bevel: 2, dark: 0.2 });
    // legs: silk breeches, then goat
    for (const s of [-1, 1]) {
      const d = s > 0 ? 0.25 : 0, F = s < 0 ? o.fL : o.fR; const K = [(cx + s * 7 + F[0]) / 2 + s * 5, 80];
      joint(p, [cx + s * 6, 66], K, [F[0], 94], 7, 5.6, 3, fur, { bevel: 4, tex: mottle(71, 2, 0.8), dark: d }); p.limb(cx + s * 6, 66, K[0], K[1] - 3, 7.6, 7, '#d8b0b8', { bevel: 4, dark: d }); p.rect(K[0] - 7, K[1] - 1, 14, 3, gild, { bevel: 1, dark: d }); p.poly([[K[0] + s * 6, K[1] + 1], [K[0] + s * 10, K[1] - 3], [K[0] + s * 10, K[1] + 5]], BLOOD, { bevel: 1 });
      p.limb(F[0], 93, F[0] - s * 1, 100, 3, 3.4, fur, { bevel: 2, dark: d }); p.poly([[F[0] - 5, 107], [F[0] - 4, 99], [F[0] + 4, 99], [F[0] + 5, 107]], '#2a1c28', { bevel: 2, sheen: 0.7 }); p.line([[F[0], 101], [F[0], 107]], 1, '#120a14'); p.rect(F[0] - 3, 100, 6, 3, gild, { bevel: 1 });
    }
    if (!o.lunge) rapier();
    // coat body
    p.blob([[23, 42 + b], [32, 36 + b], [52, 36 + b], [61, 42 + b], [58, 56 + b], [60, 68], [42, 73], [24, 68], [26, 56 + b]], coat, { bevel: 8 });
    p.poly([[36, 40 + b], [48, 40 + b], [50, 68], [42, 73], [34, 68]], '#e6cfa0', { bevel: 3 }); strokes(p, [[[35, 40 + b], [32, 56 + b], [33, 69]], [[49, 40 + b], [52, 56 + b], [51, 69]]], 1.8, gild); dots(p, [0, 1, 2, 3].map(i => [42, 52 + i * 5 + b * 0.5, 1.2]), BLOOD); strokes(p, [[[28, 46 + b], [27, 56 + b], [29, 66]], [[56, 46 + b], [57, 56 + b], [55, 66]]], 1, '#59b0ae');
    p.part(gild, c => { for (const q of [[27, 61], [57, 61]]) { c.rect(q[0] - 3, q[1], 6, 1.4); c.rect(q[0] - 3, q[1] + 3, 6, 1.4); } }, CLIP);
    // medals, for attendance
    rects(p, [[52, 46 + b, 2, 4], [55, 47 + b, 2, 4]], BLOOD, { clip: true }); dots(p, [[53, 51 + b, 1.6], [56, 52 + b, 1.6]], GLINT);
    const arm = (s, S, E, H, r, op) => { const d = s > 0 ? 0.25 : 0; joint(p, S, E, H, 6.6, 5.6, 5, coat, { bevel: 4, dark: d }); const a = Math.atan2(H[1] - E[1], H[0] - E[0]); p.with({ x: H[0], y: H[1], rot: a }, () => { p.poly([[-6, -7], [0, -7.6], [0, 7.6], [-6, 7]], gild, { bevel: 2, dark: d }); p.poly([[0, -6], [5, -7], [3, -3.6], [6, -1], [3.4, 1.6], [6, 4.4], [2, 7], [-1, 6]], wig, { bevel: 1.5, dark: d }); }); hand(p, H[0] + Math.cos(a) * 3, H[1] + Math.sin(a) * 3, r, 0.85, powder, { curl: op ? 0 : 0.8, spread: op ? 0.9 : 0.2, thumb: s, claws: op ? BLOOD : null, clawLen: 3, width: 2.2 }); };
    if (!o.lunge) arm(-1, [27, 44 + b], o.elL, o.haL, o.raL, 0);
    // ruff
    p.part(wig, c => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, x = cx + Math.cos(a) * 14, y = 40 + b + Math.sin(a) * 5; c.moveTo(x + 4.4, y); c.arc(x, y, 4.4, 0, 7); } }, { bevel: 2.5 }); p.part('#a99aa8', c => { c.lineWidth = 1; for (let i = 0; i < 9; i++) { const x = cx - 14 + i * 3.5; c.moveTo(x, 41 + b); c.lineTo(cx + (x - cx) * 1.15, 46 + b); } c.stroke(); return 'stroked'; }, CLIP);
    p.with({ x: o.hx, y: o.hy + b, rot: o.tilt, ox: cx, oy: 36 }, () => {
      const j = o.jaw;
      // wig: a tower of curls with a small shipwreck of ornaments
      p.blob([[25, 28], [24, 14], [31, 3], [42, 0], [54, 3], [60, 14], [59, 28], [52, 32], [32, 32]], wig, { bevel: 8 });
      p.part(wig, c => { for (const s of [-1, 1]) for (const q of [[18, 24], [18.5, 31], [17, 38]]) { c.moveTo(cx + s * q[0] + 5, q[1]); c.ellipse(cx + s * q[0], q[1], 5, 3.8, 0, 0, 7); } }, { bevel: 3 }); p.part('#a99aa8', c => { c.lineWidth = 1; for (const s of [-1, 1]) for (const q of [[18, 24], [18.5, 31], [17, 38]]) { c.moveTo(cx + s * q[0] + 2, q[1]); c.arc(cx + s * q[0], q[1], 2, 0, 5); } for (const l of [[[30, 22], [29, 12], [36, 4]], [[37, 18], [37, 9], [42, 3]], [[47, 18], [48, 9], [44, 3]], [[54, 22], [55, 12], [49, 4]]]) trace(c, l); c.stroke(); return 'stroked'; }, CLIP);
      // horns the wig was supposed to hide
      p.tube([[30, 13], [22, 9], [17, 13], [18, 20]], 3.6, 1, '#6e5a4e', { bevel: 2 }); p.tube([[54, 13], [62, 9], [67, 13], [66, 20]], 3.6, 1, '#6e5a4e', { bevel: 2, dark: 0.2 });
      p.poly([[36, 9], [48, 9], [45, 13], [39, 13]], fur, { bevel: 1 }); p.line([[42, 9], [42, 2]], 1, fur); p.poly([[43, 2], [48, 7], [43, 7]], '#c22f3c', FLAT);
      // long powdered face, goat bones under it
      p.blob([[32, 20], [36, 15], [42, 14], [48, 15], [52, 20], [50, 28], [47, 36 + j * 0.7], [42, 39 + j], [37, 36 + j * 0.7], [34, 28]], powder, { bevel: 6, dither: 0.6 });
      strokes(p, [[[35, 17], [38, 15.6], [41, 18]], [[49, 17], [46, 15.6], [43, 18]]], 1, '#5b2434');
      p.poly([[33.5, 21], [39, 20], [40.4, 23.4], [36, 24.6]], '#2a0d18', FLAT); p.poly([[50.5, 21], [45, 20], [43.6, 23.4], [48, 24.6]], '#2a0d18', FLAT); p.glowPath('#ffd23c', c => { c.rect(35, 21, 4, 2); c.rect(45, 21, 4, 2); }); p.glow(37, 22, 0.01, '#ffd23c', 5); p.glow(47, 22, 0.01, '#ffd23c', 5); p.glowPath('#2a0d18', c => { c.rect(36, 21.6, 2, 1); c.rect(46, 21.6, 2, 1); });
      dots(p, [[36, 28, 2.6, 2], [48, 28, 2.6, 2]], '#e2647a', { clip: true }); p.px(46, 31, '#2a0d18', 1.4, 1.4);
      p.blob([[39.6, 27], [42, 25], [44.4, 27], [45, 30.5], [42, 32], [39, 30.5]], '#d8a8a0', { bevel: 2, edge: false }); rects(p, [[40, 29.6, 1, 1.4], [43, 29.6, 1, 1.4]], '#5b2434');
      if (j > 3) { p.blob([[36, 32], [42, 31.6], [48, 32], [47, 36 + j], [42, 39 + j], [37, 36 + j]], '#3a0a1c', FLAT); teeth(p, [36, 32], [42, 31.6], [48, 32], 6, 4, '#e9cf8a', { fang: [0, 5] }); teeth(p, [37.4, 35 + j], [42, 40 + j], [46.6, 35 + j], 5, -3.4, '#e9cf8a'); p.tube([[42, 34 + j], [44, 41 + j], [40, 47 + j], [43, 52 + j]], 2.4, 1, '#d8506a', { bevel: 2, sheen: 0.6 }); }
      else { p.poly([[38, 34], [40.6, 33], [42, 33.6], [43.4, 33], [46, 34], [42, 36.4]], '#c22f4c', FLAT); }
      polys(p, [[[39, 37.6 + j], [45, 37.6 + j], [42.4, 46 + j * 0.9]]], o.lunge ? '#c9b8b0' : '#c9b8b0');
    });
    // mask on a stick
    const m = o.mask; p.with({ x: m[0], y: m[1], rot: m[2] }, () => { p.limb(0, 4, 0, 24, 1, 1, gild, { bevel: 1 }); p.blob([[-9, -4], [-3, -7], [4, -7], [10, -4], [8, 3], [3, 4], [0, 1], [-4, 4], [-8, 2]], '#8c2f6a', { bevel: 3 }); dots(p, [[-4, -1.6, 2.4, 1.6], [4.6, -1.6, 2.4, 1.6]], '#1a0a18'); p.part(gild, c => { c.lineWidth = 1; c.ellipse(-4, -1.6, 3, 2.2, 0, 0, 7); c.moveTo(7.6, -1.6); c.ellipse(4.6, -1.6, 3, 2.2, 0, 0, 7); c.stroke(); return 'stroked'; }, FLAT); polys(p, [[[4, -7], [7, -16], [9, -6]], [[7, -6], [13, -13], [11, -3]], [[2, -7], [2, -14], [6, -7]]], '#59b0ae', { bevel: 1 }); });
    arm(1, [57, 44 + b], o.elR, o.haR, o.raR, 0);
    if (o.lunge) { rapier(); arm(-1, [27, 44 + b], o.elL, o.haL, o.raL, 0); }
  }
  def('courtier', 100, 110, 1.0694, roomy(courtier, 6, 2), [
    { b: 0, fL: [32, 0], fR: [54, 0], sw: [15, 68, 1.72, 0.85], elL: [15, 57], haL: [15, 65], raL: 1.7, elR: [73, 56], haR: [68, 46], raR: -1.8, mask: [64, 26, 0.12], hx: 0, hy: 2, tilt: -0.07, jaw: 0 },
    { b: 1, fL: [32, 0], fR: [54, 0], sw: [15, 69, 1.64, 0.85], elL: [15, 58], haL: [15, 66], raL: 1.7, elR: [73, 57], haR: [67, 46], raR: -1.8, mask: [59, 26, -0.05], hx: 0, hy: 2, tilt: 0.02, jaw: 0 },
    { b: 2, fL: [26, 0], fR: [62, 0], sw: [18, 62, 0.95, 1.15], lunge: 1, blood: 1, elL: [12, 48], haL: [16, 57], raL: 1.2, elR: [75, 46], haR: [74, 34], raR: -1.5, mask: [75, 15, 0.3], hx: 1, hy: 2, tilt: 0.1, jaw: 9 }
  ]);

  /* he looked into it. It moved in */
  function voidpriest(p, o) {
    const b = o.b, robe = '#cfc3aa', dk = '#241a3c', trim = '#c8742c', bone = '#cfc6d8', fold = '#8a7a72', cx = 46, STAR = '#ffc27a';
    // robe hovering just clear of the floor, hem dissolving
    p.poly([[cx - 15, 40 + b], [cx + 15, 40 + b], [cx + 19, 66], [cx + 29, 96], ...hem(cx + 28, 104, cx - 28, 104, 8, 8, 14), [cx - 29, 96], [cx - 19, 66]], robe, { bevel: 10 });
    strokes(p, [[[cx - 10, 56], [cx - 20, 100]], [[cx - 5, 62], [cx - 9, 102]], [[cx + 5, 62], [cx + 9, 102]], [[cx + 11, 56], [cx + 21, 100]]], 1.6, fold); strokes(p, [[[cx - 15, 56], [cx - 25, 96]], [[cx + 8, 66], [cx + 15, 100]]], 1, '#f6eedc');
    // rents in the cloth with night sky behind them
    p.part('#0f0a24', c => { for (const t of [[[cx - 20, 80], [cx - 13, 74], [cx - 14, 90], [cx - 21, 96]], [[cx + 13, 84], [cx + 20, 78], [cx + 22, 95], [cx + 16, 99]]]) { t.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); } }, CLIP);
    p.glowPath('#d9ccff', c => { for (const q of [[cx - 17, 82], [cx - 19, 89], [cx - 15, 87], [cx + 17, 85], [cx + 19, 92], [cx + 16, 95]]) c.rect(q[0], q[1] + (o.tw ? 1 : 0), 1, 1); }); p.glowPath(STAR, c => { c.rect(cx - 16, 78, 1, 1); c.rect(cx + 19, 88, 1, 1); });
    // stole with the phases of a moon nobody has
    p.poly([[cx - 6, 46 + b], [cx + 6, 46 + b], [cx + 8, 92], [cx, 98], [cx - 8, 92]], dk, { bevel: 2 }); strokes(p, [[[cx - 6, 48 + b], [cx - 8, 91]], [[cx + 6, 48 + b], [cx + 8, 91]]], 1.4, trim);
    dots(p, [[cx, 89, 3.4]], '#e8dcf4'); dots(p, [[cx + 1.6, 88, 2.8]], dk);
    // rosary of little skulls
    p.part(bone, c => { for (let i = 0; i < 7; i++) { const t = i / 6 * 2 - 1, x = cx + t * 13, y = 60 + b - t * t * 10; c.moveTo(x + 2.4, y); c.arc(x, y, 2.4, 0, 7); } }, { bevel: 1.5, edge: false }); p.part('#241c4c', c => { for (let i = 0; i < 7; i++) { const t = i / 6 * 2 - 1, x = Math.round(cx + t * 13), y = Math.round(60 + b - t * t * 10); c.rect(x - 1.4, y - 1, 1, 1.4); c.rect(x + 0.6, y - 1, 1, 1.4); } }, FLAT);
    // tall collar: points like a closing flower
    for (const s of [-1, 1]) { const d = s > 0 ? 0.3 : 0; p.poly([[cx + s * 6, 44 + b], [cx + s * 14, 20 + b], [cx + s * 27, 6 + b], [cx + s * 26, 28 + b], [cx + s * 18, 48 + b]], robe, { bevel: 4, dark: d }); p.poly([[cx + s * 8, 43 + b], [cx + s * 15, 23 + b], [cx + s * 25, 11 + b], [cx + s * 23, 28 + b], [cx + s * 15, 46 + b]], '#8f2c3c', { bevel: 2, dark: d }); strokes(p, [[[cx + s * 11, 44 + b], [cx + s * 18, 27 + b], [cx + s * 24, 13 + b]]], 1, '#4e1626'); p.glow(cx + s * 26.4, 7 + b, 1.2, STAR, 4); }
    // sleeves
    const arm = (s, E, H, r, sp) => { const d = s > 0 ? 0.25 : 0; const S = [cx + s * 15, 47 + b]; joint(p, S, E, H, 7, 7, 8, robe, { bevel: 5, dark: d }); const a = Math.atan2(H[1] - E[1], H[0] - E[0]); p.poly([[H[0] - Math.sin(a) * 8, H[1] + Math.cos(a) * 8], [H[0] + Math.sin(a) * 8, H[1] - Math.cos(a) * 8], [E[0] + s * 2, E[1] + 14], [E[0] - s * 5, E[1] + 18]], robe, { bevel: 3, dark: d + 0.1 }); p.with({ x: H[0], y: H[1], rot: a }, () => { p.ellipse(2, 0, 4, 8.4, trim, { bevel: 2, dark: d }); p.ellipse(3, 0, 2.6, 6.4, '#0f0a24', FLAT); }); hand(p, H[0] + Math.cos(a) * 5, H[1] + Math.sin(a) * 5, r, o.hs, bone, { spread: sp, len: 1.4, claws: '#2a1f4a', clawLen: 4, hook: 0.6, thumb: -s, width: 1.9 }); };
    arm(1, o.elR, o.haR, o.raR, o.spread); arm(-1, o.elL, o.haL, o.raL, o.spread);
    // cowl, and the hole
    p.with({ x: o.hx, y: o.hy + b, rot: o.tilt, ox: cx, oy: 36 }, () => {
      const R = o.hole;
      p.poly([[cx, -1 + 2], [cx - 9, 12], [cx - 16, 24], [cx - 15, 38], [cx - 8, 47], [cx + 8, 47], [cx + 15, 38], [cx + 16, 24], [cx + 9, 12]], robe, { bevel: 7, light: 0.05 }); strokes(p, [[[cx, 4], [cx - 11, 18], [cx - 13, 34], [cx - 6, 45]], [[cx, 4], [cx + 11, 18], [cx + 13, 34], [cx + 6, 45]]], 1.6, trim);
      p.ellipse(cx, 29, 10.5, 14, '#0a0618', { bevel: 0, dither: 0 });
      const y = 28; p.glow(cx, y, 0.01, '#ff7a2a', R + 12);
      // accretion ring: light being swallowed on a tilt
      for (const [k, w, c1] of [[1, 3, '#b8381c'], [0.8, 2.2, '#ff8a2a'], [0.6, 1.6, '#ffe08a']]) p.glowPath(c1, c => { c.lineWidth = w; c.ellipse(cx, y, R * 1.35 * k, R * 0.6 * k, -0.45 + o.spin * 0.08, 0, 7); c.stroke(); return 'stroked'; });
      p.glowPath('#05020e', c => c.arc(cx, y, R * 0.5, 0, 7)); p.glowPath('#ffe9c8', c => { c.lineWidth = 1; c.arc(cx, y, R * 0.52, 0, 7); c.stroke(); return 'stroked'; });
      p.glowPath('#ffffff', c => { for (let i = 0; i < 5; i++) { const a = i * 1.26 + o.spin * 0.5, q = R * (0.95 + (i % 2) * 0.3); c.rect(Math.round(cx + Math.cos(a) * q * 0.75), Math.round(y + Math.sin(a) * q), 1, 1); } });
      // whatever is coming out to see who knocked
      for (const t of o.feelers || []) { p.tube(t, 3, 1, '#7a2a7c', { bevel: 2, sheen: 0.6 }); strokes(p, [t.map(q => [q[0] - 0.6, q[1] - 0.6])], 1, '#e07ac8'); }
      // three-eyed circlet
      p.poly([[cx - 11, 15], [cx, 11], [cx + 11, 15], [cx + 10, 18], [cx, 14.4], [cx - 10, 18]], '#c9a24a', { bevel: 1.4, sheen: 0.8, light: 0.15 }); for (const q of [-7, 0, 7]) p.glow(cx + q, 12.6 + Math.abs(q) * 0.36, 0.9, STAR, 3);
    });
    // orb between the hands
    const [ox, oy, r] = o.orb; p.glow(ox, oy, 0.01, '#ff7a2a', r * 2.6); p.glowPath('#b8381c', c => { c.lineWidth = 2; c.ellipse(ox, oy, r * 1.5, r * 0.42, -0.4 + o.spin * 0.05, 0, 7); c.stroke(); return 'stroked'; }); p.glowPath('#ff8a2a', c => c.arc(ox, oy, r, 0, 7)); p.glowPath('#12062a', c => c.arc(ox, oy, r * 0.78, 0, 7)); p.glowPath('#ffe08a', c => { c.lineWidth = 2; c.ellipse(ox, oy, r * 1.5, r * 0.42, -0.4 + o.spin * 0.05, 0.1, PI - 0.1); c.stroke(); return 'stroked'; }); p.glowPath('#ffffff', c => { c.rect(Math.round(ox - r * 0.4), Math.round(oy - r * 0.4), 1, 1); c.rect(Math.round(ox + r * 0.3), Math.round(oy - r * 0.1), 1, 1); });
    // rubble that has stopped believing in the floor
    for (const q of o.rocks) { p.poly([[q[0] - q[2], q[1]], [q[0] - q[2] * 0.3, q[1] - q[2]], [q[0] + q[2], q[1] - q[2] * 0.4], [q[0] + q[2] * 0.6, q[1] + q[2] * 0.8], [q[0] - q[2] * 0.5, q[1] + q[2] * 0.7]], '#75688a', { bevel: 1.5 }); }
  }
  def('voidpriest', 104, 114, 1.0688, roomy(voidpriest, 6, 2), [
    { b: 0, tw: 0, spin: 0, hole: 7, elL: [20, 62], haL: [23, 74], raL: 0.1, elR: [72, 62], haR: [69, 74], raR: 3.04, spread: 0.8, hs: 0.8, hx: 0, hy: 2, tilt: 0, orb: [46, 73, 8], rocks: [[8, 90, 3], [84, 78, 2.6], [12, 62, 2]] },
    { b: -1, tw: 1, spin: 2, hole: 7.8, elL: [19, 61], haL: [22, 73], raL: 0, elR: [73, 61], haR: [70, 73], raR: 3.14, spread: 0.95, hs: 0.8, hx: 0, hy: 2, tilt: 0.04, orb: [46, 71, 9], rocks: [[8, 87, 3], [84, 81, 2.6], [12, 59, 2]] },
    { b: 2, tw: 0, spin: 5, hole: 10, elL: [14, 46], haL: [14, 32], raL: -1.35, elR: [78, 46], haR: [78, 32], raR: -1.8, spread: 1.15, hs: 1.1, hx: 0, hy: 2, tilt: 0, orb: [46, 76, 14], rocks: [[8, 74, 4], [84, 70, 3.6], [16, 92, 2.6], [78, 94, 3]], feelers: [[[42, 32], [30, 38], [24, 30], [18, 34]], [[50, 32], [62, 40], [68, 32], [75, 37]], [[45, 34], [40, 46], [30, 50], [27, 58]], [[49, 34], [54, 47], [64, 50], [66, 59]]] }
  ]);

  /* the King Below. The first grave anybody dug, and it has been filling up since */
  function kingbelow(p, o) {
    const b = o.b, cx = 88, IRON = '#4b4a5c', GILD = '#c99a45', DEAD = '#8d9c94', FUR = '#ece2d0', M = { bevel: 6, sheen: 0.7 }, met = k => opt(M, { dark: k }), GREEN = ['#1f7a68', '#54cfae', '#e2fff2'];
    const n = mottle(81, 2, 0.6);
    // mantle, trailing out to the edges of the floor
    p.poly([[60, 52 + b], [116, 52 + b], [138, 78], [156, 118], [172, 160], [168, 171], [8, 171], [4, 160], [20, 118], [38, 78]], '#7d1a34', { bevel: 14 });
    strokes(p, [[[44, 82], [30, 122], [18, 166]], [[52, 96], [44, 130], [38, 168]], [[132, 82], [146, 122], [158, 166]], [[124, 96], [132, 130], [138, 168]]], 2.4, '#43102a'); strokes(p, [[[40, 88], [24, 128], [12, 160]], [[49, 100], [38, 134], [28, 166]], [[136, 88], [151, 126], [163, 158]]], 1.4, '#c23a4c');
    // subjects: the hem is made of them
    const subj = [[20, 160, 6.4, -0.25], [38, 164, 6, 0.1], [140, 164, 6, -0.1], [157, 160, 6.4, 0.25], [54, 167, 5, 0.2], [122, 167, 5, -0.15]];
    const heads = subj.map((f, i) => [f[0], f[1] - ((i + o.st) % 2), f[3], f[2] / 6, o.roar || (i + o.st) % 3 === 0 ? 2.8 : 1.2]);
    stamp(p, heads, c => { c.moveTo(-6, -3); c.bezierCurveTo(-5.6, -8, 5.6, -8, 6, -3); c.bezierCurveTo(6.4, 1, 4.6, 5, 3, 7); c.quadraticCurveTo(0, 9, -3, 7); c.bezierCurveTo(-4.6, 5, -6.4, 1, -6, -3); c.closePath(); }, DEAD, { bevel: 4 });
    stamp(p, heads, (c, t) => { for (const e of [[-2.5, -1.4, 1.5, 1.7], [2.5, -1.4, 1.5, 1.7], [0, 3.3, 1.5, t[4]]]) { c.moveTo(e[0] + e[2], e[1]); c.ellipse(e[0], e[1], e[2], e[3], 0, 0, 7); } }, '#1b1220', FLAT);
    [[10, 150, -1.9, 0.8], [28, 150, -1.5, 0.75], [48, 156, -1.2, 0.7], [128, 156, -1.9, 0.7], [148, 150, -1.6, 0.75], [167, 150, -1.3, 0.8]].forEach((h, i, all) => { if (!i) p.part(DEAD, c => { for (const q of all) c.rect(q[0] - 2.4, q[1], 4.8, 13); }, { bevel: 2 }); hand(p, h[0], h[1] - ((i + o.st) % 2) * 1.5, h[2], h[3], DEAD, { spread: o.roar ? 1.1 : 0.7, width: 2 }); });
    // greaves
    for (const s of [-1, 1]) { const d = s > 0 ? 0.3 : 0.05, x = cx + s * 17; p.limb(cx + s * 13, 108, x, 134, 13, 10, IRON, met(d)); p.limb(x, 134, x + s * 2, 160, 10, 8, IRON, met(d)); p.poly([[x - 11, 132], [x, 120], [x + 11, 132], [x + 6, 143], [x - 6, 143]], IRON, opt(M, { light: 0.2 - d })); p.blob([[x - 4, 131], [x, 127], [x + 4, 131], [x, 137]], GILD, { bevel: 2, sheen: 0.8 }); p.poly([[x - 11 + s * 2, 171], [x - 9 + s * 2, 159], [x + 8 + s * 2, 159], [x + 11 + s * 2, 171]], IRON, met(d)); strokes(p, [[[x - 8 + s * 2, 164], [x + 8 + s * 2, 164]], [[x - 7, 148], [x + 7, 148]]], 1.4, GILD); }
    // war skirt
    p.poly([[62, 98 + b], [114, 98 + b], [120, 124], [108, 130], [98, 124], [88, 138], [78, 124], [68, 130], [56, 124]], '#35304a', { bevel: 5 }); strokes(p, [[[62, 118], [78, 114], [88, 126], [98, 114], [114, 118]]], 1.6, GILD);
    p.poly([[80, 100 + b], [96, 100 + b], [95, 140], [88, 150], [81, 140]], BLOOD, { bevel: 3 }); p.part(GILD, c => { c.moveTo(82, 128); c.lineTo(84, 120); c.lineTo(86, 124); c.lineTo(88, 118); c.lineTo(90, 124); c.lineTo(92, 120); c.lineTo(94, 128); c.closePath(); c.rect(82, 130, 12, 2.4); }, FLAT);
    // breastplate with a furnace for a heart: the dead go in, he stays up
    p.blob([[52, 64 + b], [66, 54 + b], [110, 54 + b], [124, 64 + b], [121, 84 + b], [112, 104 + b], [88, 109 + b], [64, 104 + b], [55, 84 + b]], IRON, { bevel: 13, sheen: 0.7, dither: 0.7 });
    strokes(p, [[[58, 72 + b], [64, 88 + b], [68, 102 + b]], [[118, 72 + b], [112, 88 + b], [108, 102 + b]]], 1.6, GILD);
    p.part(GILD, c => { c.moveTo(70, 97 + b); c.lineTo(69, 78 + b); c.quadraticCurveTo(72, 67 + b, 88, 63 + b); c.quadraticCurveTo(104, 67 + b, 107, 78 + b); c.lineTo(106, 97 + b); c.quadraticCurveTo(88, 107 + b, 70, 97 + b); }, { bevel: 3, sheen: 0.8 });
    p.part('#0c1a1e', c => { c.moveTo(73.5, 95 + b); c.lineTo(72.5, 79 + b); c.quadraticCurveTo(75, 70 + b, 88, 66.5 + b); c.quadraticCurveTo(101, 70 + b, 103.5, 79 + b); c.lineTo(102.5, 95 + b); c.quadraticCurveTo(88, 103 + b, 73.5, 95 + b); }, FLAT);
    p.glow(88, 86 + b, 0.01, GREEN[1], 24 + o.fl * 2); flame(p, 88, 100 + b, 13, 28 + o.fl * 2, o.lean, GREEN); flame(p, 79, 99 + b, 6, 15 - o.fl, -1, GREEN); flame(p, 97, 99 + b, 6, 16 + o.fl, 1, GREEN);
    p.glowPath('#0c1a1e', c => { for (const q of [[82, 86, 0], [94, 89, 1]]) { const y = q[1] + b - (q[2] ? o.fl : -o.fl); c.rect(q[0] - 2, y, 1.6, 2); c.rect(q[0] + 1, y, 1.6, 2); c.rect(q[0] - 0.6, y + 4, 2, 3); } });
    p.part(IRON, c => { for (const x of [77, 84.5, 91.5, 99]) c.rect(x - 1, 66 + b, 2, 36); }, { bevel: 1, light: 0.2 });
    // sword: a headstone-grey slab as long as a man
    const sword = () => p.with({ x: o.sw[0], y: o.sw[1], rot: o.sw[2], sx: o.sw[3], sy: o.sw[3] }, () => {
      p.poly([[-9.6, -11], [-10.6, -73], [-14.4, -81], [0, -101], [14.4, -81], [10.6, -73], [9.6, -11]], '#140b16', FLAT);
      p.poly([[-8, -12], [-9, -74], [-12, -80], [0, -98], [12, -80], [9, -74], [8, -12]], '#84859a', { bevel: 4, sheen: 0.8 }); p.poly([[-8.6, -36], [-5, -38], [-8.6, -42]], '#241d2c', FLAT); p.poly([[8.8, -58], [4.6, -60], [8.8, -65]], '#241d2c', FLAT);
      p.poly([[-2.4, -14], [-2.4, -78], [0, -88], [2.4, -78], [2.4, -14]], '#241d2c', FLAT); p.glow(0, -48, 0.01, GREEN[1], o.roar ? 14 : 22 + o.fl * 2);
      p.glowPath(GREEN[1], c => { c.lineWidth = 1.2; for (let i = 0; i < 7; i++) { const y = -20 - i * 8.6; if (i % 3 === 0) { c.moveTo(-1.6, y); c.lineTo(1.6, y - 3); c.lineTo(-1.6, y - 5); } else if (i % 3 === 1) { c.moveTo(0, y); c.lineTo(0, y - 5); c.moveTo(-1.6, y - 2.4); c.lineTo(1.6, y - 2.4); } else { c.moveTo(-1.6, y); c.lineTo(0, y - 5); c.lineTo(1.6, y); } } c.stroke(); return 'stroked'; });
      if (o.roar) for (let i = 0; i < 7; i++) p.with({ x: i % 2 ? 7 : -7, y: -22 - i * 9.5, rot: i % 2 ? 2 : -2 }, () => flame(p, 0, 0, 5.4, 14 + (i % 3) * 4, 4, GREEN, 8));
      p.poly([[-24, -10], [-20, -16], [-8, -13], [8, -13], [20, -16], [24, -10], [18, -7], [0, -8], [-18, -7]], GILD, { bevel: 3, sheen: 0.8 }); p.limb(0, -7, 0, 14, 2.6, 2.6, '#5a2430', { bevel: 2 }); strokes(p, [[[-2, -3], [2, -1]], [[-2, 2], [2, 4]], [[-2, 7], [2, 9]]], 1, GILD);
      p.ellipse(0, -11, 4.4, 4.4, FUR, { bevel: 3 }); dots(p, [[-1.6, -11, 1.1], [1.6, -11, 1.1]], '#1b1220'); p.ellipse(0, 18, 5, 5, GILD, { bevel: 3, sheen: 0.9 }); p.glow(0, 18, 1.6, GREEN[1], 6);
    });
    const arm = (s, E, H, r, sc, op, shut) => { const d = s > 0 ? 0.25 : 0; joint(p, [cx + s * 40, 70 + b], E, H, 13, 10, 8.4, IRON, met(d)); p.poly([[E[0] - 9, E[1] - 7], [E[0] + 8, E[1] - 8], [E[0] + s * 17, E[1] + 1], [E[0] - 1, E[1] + 9]], IRON, opt(M, { light: 0.2 - d })); p.with({ x: H[0], y: H[1], rot: r }, () => { p.poly([[-15, -11], [2, -8.6], [2, 8.6], [-15, 11]], IRON, opt(M, { light: 0.12 - d })); p.poly([[-2, -9.4], [2, -9], [2, 9], [-2, 9.4]], GILD, { bevel: 2, sheen: 0.7 }); }); if (!shut) hand(p, H[0] + Math.cos(r) * 2, H[1] + Math.sin(r) * 2, r, sc, op ? DEAD : IRON, { curl: op ? 0 : 0.9, spread: op ? 1.05 : 0.15, thumb: s, width: 2.9, len: op ? 1.25 : 1, claws: op ? '#1b1220' : null, clawLen: 4, hook: op ? 0.5 : 0 }); };
    if (!o.roar) sword();
    arm(1, o.elR, o.haR, o.raR, o.hsR, o.open);
    if (!o.roar) arm(-1, o.elL, o.haL, o.raL, 1.6, 0);
    // the other hand weighs a skull like a man buying melons
    if (o.orb) p.with({ x: o.orb[0], y: o.orb[1], rot: 0.12 }, () => { p.blob([[-9, 2], [-9, -8], [0, -13], [9, -8], [9, 2], [6, 5], [5, 10], [-5, 10], [-6, 5]], FUR, { bevel: 6 }); p.blob([[-7, -2], [-4, -4.6], [-1, -1.6], [-2.4, 2], [-6, 1.6]], '#1b1220', FLAT); p.blob([[7, -2], [4, -4.6], [1, -1.6], [2.4, 2], [6, 1.6]], '#1b1220', FLAT); p.poly([[-1.2, 5], [1.2, 5], [0, 2]], '#1b1220', FLAT); rects(p, [[-4, 7, 1, 3], [-1.6, 7, 1, 3], [0.8, 7, 1, 3], [3.2, 7, 1, 3]], '#6d5a5a'); p.glow(-3.8, -1, 1, GREEN[1], 4); p.glow(3.8, -1, 1, GREEN[1], 4); p.poly([[-7, -9], [-8, -16], [-3, -12], [0, -18], [3, -12], [8, -16], [7, -9]], GILD, { bevel: 1.5, sheen: 0.7 }); });
    // ermine collar
    p.poly([[40, 66 + b], [46, 54 + b], [62, 45 + b], [88, 42 + b], [114, 45 + b], [130, 54 + b], [136, 66 + b], [137, 80 + b], [128, 84 + b], [118, 74 + b], [106, 66 + b], [88, 70 + b], [70, 66 + b], [58, 74 + b], [48, 84 + b], [39, 80 + b]], FUR, { bevel: 8, tex: n, dither: 0.7 });
    p.part('#241d2c', c => { for (const q of [[46, 72, 0.4], [50, 60, 0.6], [60, 66, 0.3], [64, 54, 0.4], [76, 60, 0.1], [100, 60, -0.1], [112, 54, -0.4], [116, 66, -0.3], [126, 60, -0.6], [130, 72, -0.4]]) { c.moveTo(q[0] - 1.6, q[1] + b); c.lineTo(q[0] + 1.6, q[1] + b); c.lineTo(q[0] - q[2] * 6, q[1] + 6 + b); c.closePath(); } }, CLIP);
    p.part(GILD, c => { for (let i = 0; i < 11; i++) { const t = i / 10 * 2 - 1, x = 88 + t * 36, y = 78 + b - t * t * 12; if (Math.abs(t) > 0.35) { c.moveTo(x + 3, y); c.arc(x, y, 3, 0, 7); } } }, { bevel: 2, sheen: 0.8 });
    // head
    p.with({ x: o.hx, y: o.hy + b, rot: o.tilt, ox: 88, oy: 50 }, () => {
      const j = o.jaw, hair = '#b9b3b8';
      p.blob([[66, 38], [70, 26], [88, 20], [106, 26], [110, 38], [114, 58], [106, 66], [70, 66], [62, 58]], hair, { bevel: 6, dark: 0.35 });
      // lower jaw drops inside the beard
      p.blob([[72, 46], [88, 50], [104, 46], [105, 56 + j], [100, 72 + j], [93, 84 + j], [88, 96 + j], [83, 84 + j], [76, 72 + j], [71, 56 + j]], hair, { bevel: 7 });
      strokes(p, [[[76, 56 + j], [80, 72 + j], [86, 90 + j]], [[100, 56 + j], [96, 72 + j], [90, 90 + j]], [[83, 60 + j], [86, 76 + j]], [[93, 60 + j], [90, 76 + j]], [[74, 54 + j], [77, 68 + j], [82, 80 + j]]], 1.4, '#77707e'); strokes(p, [[[80, 58 + j], [83, 72 + j], [87, 84 + j]], [[96, 58 + j], [94, 70 + j]]], 1, '#efe9e4'); p.part(GILD, c => { c.rect(84, 80 + j, 8, 2.4); c.rect(85, 86 + j, 6, 2); }, opt(CLIP, { light: 0.2 }));
      // face: skull under parchment
      p.blob([[72, 34], [75, 27], [88, 24], [101, 27], [104, 34], [102, 44], [97, 51], [92, 54], [84, 54], [79, 51], [74, 44]], DEAD, { bevel: 7, light: 0.12, dither: 0.7 });
      p.blob([[75, 36], [80, 34.6], [85, 38], [83, 44], [77, 43]], '#0f1118', FLAT); p.blob([[101, 36], [96, 34.6], [91, 38], [93, 44], [99, 43]], '#0f1118', FLAT);
      p.poly([[73, 33], [84, 36], [85, 39], [74, 36]], DEAD, { bevel: 1.5, light: 0.2 }); p.poly([[103, 33], [92, 36], [91, 39], [102, 36]], DEAD, { bevel: 1.5 });
      p.glow(80.4, 40, o.eye, GREEN[1], 8 + o.fl); p.glow(95.6, 40, o.eye, GREEN[1], 8 + o.fl);
      p.poly([[86, 46.6], [88, 41.6], [90, 46.6]], '#0f1118', FLAT); strokes(p, [[[76, 45], [79, 50]], [[100, 45], [97, 50]], [[88, 27], [87, 32]]], 1, '#5c6c6c');
      if (j > 4) { p.blob([[79, 50], [88, 48.6], [97, 50], [97, 56 + j], [88, 61 + j], [79, 56 + j]], '#0f1118', FLAT); p.glow(88, 56 + j * 0.5, 0.01, GREEN[1], 13); teeth(p, [80, 50], [88, 48.8], [96, 50], 7, 4.4, FUR, { blunt: 1, vary: 0.3 }); teeth(p, [80.6, 56 + j], [88, 63 + j], [95.4, 56 + j], 6, -4, FUR, { blunt: 1, vary: 0.4 }); flame(p, 88, 58 + j, 5, 9, 0, GREEN); }
      else { p.poly([[80, 50], [96, 50], [94, 54], [82, 54]], '#0f1118', FLAT); teeth(p, [81, 50], [88, 50.6], [95, 50], 7, 3, FUR, { blunt: 1 }); }
      p.blob([[76, 55], [82, 51.6], [88, 53.6], [94, 51.6], [100, 55], [95, 57 + j * 0.2], [88, 55.6], [81, 57 + j * 0.2]], j > 4 ? hair : '#cfc9cb', { bevel: 2, light: 0.1 });
      // crown: iron, nailed on, burning
      for (const q of [[70, 20, 5, 11], [79, 15, 6, 16], [88, 12, 7, 19], [97, 15, 6, 16], [106, 20, 5, 11]]) flame(p, q[0], q[1], q[2], Math.min(q[3] + (q[0] % 2 ? o.fl : -o.fl) * 1.4, q[1] + o.hy + 2), o.lean, GREEN, 12);
      p.poly([[67, 33], [65, 14], [72, 21], [77, 8], [83, 18], [88, 4], [93, 18], [99, 8], [104, 21], [111, 14], [109, 33], [99, 28], [88, 26.6], [77, 28]], IRON, { bevel: 3, sheen: 0.9, light: 0.1 });
      strokes(p, [[[68, 31], [77, 26.4], [88, 25], [99, 26.4], [108, 31]]], 1.8, GILD); dots(p, [[77, 21.4, 2, 2.4], [99, 21.4, 2, 2.4]], BLOOD); p.glow(88, 18.6, 2.2, GREEN[1], 6); rects(p, [[71, 26, 2, 2], [103, 26, 2, 2]], '#d6cbb0');
      strokes(p, [[[72, 28], [71.6, 34]], [[104, 28], [104.4, 33]]], 1, BLOOD, { clip: true });
    });
    // the whole sword in front of the arm that swings it, and a fist round the grip
    if (o.roar) { arm(-1, o.elL, o.haL, o.raL, 1.6, 0, 1); sword(); K.grip(p, 33, 60, o.sw[2], 1.55, IRON, { dark: -0.3 }); }
  }
  def('kingbelow', 184, 176, 1.3302, roomy(kingbelow, 4, 4), [
    { b: 0, st: 0, fl: 0, lean: 1, sw: [42, 74, PI, 0.95], elL: [26, 92], haL: [37, 84], raL: 0.1, elR: [150, 94], haR: [142, 84], raR: -1.7, hsR: 1.25, open: 1, orb: [139, 60], hx: 0, hy: 0, tilt: 0, jaw: 0, eye: 1.9 },
    { b: 1, st: 1, fl: 1.4, lean: -2, sw: [42, 75, PI, 0.95], elL: [25, 93], haL: [37, 85], raL: 0.1, elR: [150, 95], haR: [142, 85], raR: -1.65, hsR: 1.25, open: 1, orb: [139.5, 61], hx: 0, hy: 0, tilt: 0.03, jaw: 0, eye: 1.5 },
    { b: 1, st: 1, fl: 3, lean: 4, sw: [36, 62, 2.45, 1.0], roar: 1, elL: [14, 84], haL: [25, 69], raL: -0.95, elR: [158, 86], haR: [150, 64], raR: -1.6, hsR: 1.9, open: 1, hx: 2, hy: 6, tilt: 0.05, jaw: 11, eye: 2.6 }
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
