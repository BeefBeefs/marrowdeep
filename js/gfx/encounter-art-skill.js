/* Marrowdeep encounter art, continued: whoever wants to know what he is good at (js/data/encounters-skill.js).
   Loads after encounter-art.js and encounter-art-more.js and answers for its own pieces through MD.EncounterArt, as the second one does.
   The small kit of body parts follows the ones in those two files, which keep theirs to themselves. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, A = MD.EncounterArt; if (!K || !A) return;
  const n1 = K.noise(17), n2 = K.noise(53);
  const stone = (x, y) => n1(x >> 1, y >> 1) * 0.6 + n2(x, y) * 0.3, rough = (x, y) => n1(x, y) * 0.7, cloth = (x, y) => n1(x >> 1, y >> 3) * 0.55, woodV = (x, y) => n2(x, y >> 3) * 0.75, woodH = (x, y) => n2(x >> 3, y) * 0.75;
  const INK = '#1c0f1c', BONE = '#e4d8bc', OLD = '#cbbd9c', IRON = '#5d5b66', STEEL = '#8d8b98', WOOD = '#6f4c34', STONE = '#7c7480', GOLD = '#dcae4e', PAPER = '#efe3cf', SKIN = '#c99a7c', GORE = '#8e2f35', RED = '#a3302c', LAMP = '#ffcf7a', DROWNED = '#8fb8a4', TOMB = '#8d7f74';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, ON = { bevel: 0, edge: false, dither: 0, clip: true };
  const dark = (c, t) => K.mix(c, '#140b16', t == null ? 0.35 : t);
  const S = (p, c, d, o) => p.part(c, new Path2D(d), o);
  const lines = (p, c, w, list, o) => p.part(c, g => { g.lineWidth = w; for (const l of list) l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); return 'stroked'; }, o || ON);
  const ring = (p, x, y, rx, ry, w, c, o) => p.part(c, g => { g.lineWidth = w; g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); return 'stroked'; }, Object.assign({ bevel: 2 }, o));

  /* signs: capitals five pixels high and three wide, but for a few that need more */
  const FONT = { A: [2, 5, 7, 5, 5], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], I: [7, 2, 2, 2, 7], L: [4, 4, 4, 4, 7], N: [9, 13, 11, 9, 9], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [17, 17, 21, 21, 10], Y: [5, 5, 2, 2, 2], 3: [7, 1, 3, 1, 7], 6: [7, 4, 7, 5, 7], 8: [7, 5, 7, 5, 7], T: [7, 2, 2, 2, 2] };
  const WIDE = { N: 4, W: 5 }, word = (p, t, x, y, c, k) => { k = k || 1; p.part(c, g => { for (const ch of t) { const w = WIDE[ch] || 3; (FONT[ch] || []).forEach((row, j) => { for (let b = 0; b < w; b++) if (row & 1 << w - 1 - b) g.rect(x + b * k, y + j * k, k, k); }); x += (w + 1) * k; } }, FLAT); };

  /* ---------- parts of people ---------- */
  function skull(p, x, y, s, o) {
    o = o || {}; const c = o.c || BONE;
    p.with({ x, y, sx: s * (o.flip ? -1 : 1), sy: s, rot: o.rot || 0 }, () => {
      const j = o.open || 0; if (j) p.rect(-6, 5, 12, 4 + j, '#3a1420', FLAT);
      S(p, c, `M-7 ${5 + j} L-6.5 ${11 + j} Q0 ${15 + j} 6.5 ${11 + j} L7 ${5 + j} Q0 ${10 + j} -7 ${5 + j}Z`, { bevel: 3, dark: 0.15 });
      p.blob([[0, -13], [8, -11], [12, -3], [9, 4], [6, 9], [-6, 9], [-9, 4], [-12, -3], [-8, -11]], c, { bevel: 8 * s, tex: o.tex });
      p.ellipse(-4.6, 0, 3.4, 3.6, INK, FLAT); p.ellipse(4.6, 0, 3.4, 3.6, INK, FLAT); p.poly([[0, 3], [1.9, 6.6], [-1.9, 6.6]], INK, FLAT);
      lines(p, '#6b4d48', 1, [-3.6, -1.2, 1.2, 3.6].map(u => [[u, 7.6], [u, 9.6]]));
      if (o.eyes) { p.glow(-4.6, 0.4, 1.5, o.eyes, 6); p.glow(4.6, 0.4, 1.5, o.eyes, 6); }
    });
  }
  /* look, up: where the eyes point. shut: they do not. */
  function face(p, x, y, s, o) {
    o = o || {}; const c = o.c || SKIN;
    p.with({ x, y, sx: s, sy: s, rot: o.rot || 0 }, () => {
      p.ellipse(-11.5, 1, 2.6, 3.8, c, { bevel: 2 }); p.ellipse(11.5, 1, 2.6, 3.8, c, { bevel: 2 });
      p.blob([[0, -13], [8, -11], [11, -2], [9, 7], [4, 13], [-4, 13], [-9, 7], [-11, -2], [-8, -11]], c, { bevel: 8 * s });
      const q = o.sad ? 1.4 : 0, r = o.cross ? 1.6 : 0; lines(p, o.brow || dark(c, 0.55), 1.6, [[[-8, -3.4 + q - r], [-3, -4 - q * 0.7 + r]], [[8, -3.4 + q - r], [3, -4 - q * 0.7 + r]]]);
      if (o.shut) lines(p, INK, 1.4, [[[-7, 0], [-4.6, 1.2], [-2.6, 0]], [[7, 0], [4.6, 1.2], [2.6, 0]]]);
      else for (const u of [-4.8, 4.8]) { p.ellipse(u, 0, 2.6, 2.1, PAPER, FLAT); p.rect(u - 1 + (o.look || 0), -1.2 + (o.up || 0), 2.2, 2.4, INK, FLAT); }
      p.poly([[-0.6, -1], [1.4, -1], [2.6, 4.6], [-1.6, 4.8]], c, { bevel: 2, light: 0.3, edge: false }); lines(p, dark(c, 0.5), 1, [[[-1.6, 5], [2.4, 5]]]);
      if (o.grin) { S(p, INK, 'M-5 7.4 Q0 11.4 5 7.4 Q0 9 -5 7.4Z', FLAT); p.rect(-3, 8, 6, 1, PAPER, FLAT); } else lines(p, dark(c, 0.65), 1.4, [o.sad ? [[-3.4, 9.6], [0, 8.4], [3.4, 9.6]] : [[-3.4, 8.8], [0, 9], [3.6, 8.4]]]);
    });
  }
  const fist = (p, x, y, c, r) => { p.ellipse(x, y, r || 4.4, (r || 4.4) * 0.9, c || SKIN, { bevel: 3 }); lines(p, dark(c || SKIN, 0.5), 1, [[[x - 1.6, y + 1], [x - 1.6, y + 3]], [[x + 1.2, y + 1], [x + 1.2, y + 3]]]); };
  const claw = (p, x, y, d, c) => { p.ellipse(x, y, 3.4, 3, c || BONE, { bevel: 2 }); for (const a of [-0.6, 0, 0.6]) p.limb(x, y, x + Math.cos(a) * 7 * d, y + Math.sin(a) * 7 + 2, 1.3, 1, c || BONE, { bevel: 1 }); };
  const hand = (p, x, y, c, o) => p.with({ x, y, rot: o && o.rot || 0, sx: o && o.s || 1, sy: o && o.s || 1 }, () => { p.rect(-3.4, 3, 6.8, 9, c, Object.assign({ bevel: 2 }, o)); p.ellipse(0, 0, 5.4, 5, c, Object.assign({ bevel: 3 }, o)); for (const [u, v] of [[-4.4, -8], [-1.5, -11], [1.6, -10.6], [4.4, -7]]) p.limb(u * 0.8, -2, u, v, 1.6, 1.3, c, Object.assign({ bevel: 1 }, o)); p.limb(4, 1, 8.6, -3, 1.7, 1.3, c, Object.assign({ bevel: 1 }, o)); });
  /* body in a long coat or robe. o: {c, cx, top (shoulder y), foot, sh (half shoulder), hem (half hem), l, r: hand positions, sleeve, hand colour, belt, open: lining colour} */
  function robe(p, o) {
    const x = o.cx || 44, t = o.top || 48, f = o.foot || 116, s = o.sh || 17, h = o.hem || 23, c = o.c, y = k => t + (f - t) * k;
    if (o.feet !== false) p.mirror(x, () => p.ellipse(x + 8, f - 1, 7, 3.4, o.feet || '#2a1a1c', { bevel: 2 }));
    S(p, c, `M${x - s * 0.55} ${t - 5} Q${x} ${t - 8} ${x + s * 0.55} ${t - 5} Q${x + s} ${t - 1} ${x + s} ${y(0.2)} Q${x + s * 0.8} ${y(0.5)} ${x + h} ${f - 3} Q${x + h * 0.6} ${f} ${x + h * 0.4} ${f - 3} Q${x + h * 0.15} ${f + 1} ${x - h * 0.1} ${f - 3} Q${x - h * 0.4} ${f + 1} ${x - h * 0.6} ${f - 3} Q${x - h * 0.8} ${f} ${x - h} ${f - 3} Q${x - s * 0.8} ${y(0.5)} ${x - s} ${y(0.2)} Q${x - s} ${t - 1} ${x - s * 0.55} ${t - 5}Z`, { bevel: 9, tex: cloth });
    if (o.open) { S(p, o.open, `M${x - 4} ${t - 4} L${x + 4} ${t - 4} L${x + 8} ${f - 3} L${x - 7} ${f - 3}Z`, Object.assign({}, ON, { bevel: 3 })); }
    lines(p, dark(c, 0.45), 1.3, [[[x - h * 0.5, f - 6], [x - s * 0.45, y(0.45)]], [[x + h * 0.55, f - 6], [x + s * 0.5, y(0.4)]], [[x + h * 0.1, f - 6], [x + 1, y(0.6)]]]);
    if (o.belt) { p.part(o.belt, g => g.rect(x - s - 3, y(0.36), s * 2 + 6, 4), { bevel: 2, clip: true }); p.rect(x - 3, y(0.36) - 1, 6, 6, GOLD, { bevel: 2 }); }
    if (o.arms !== false) arms(p, o);
  }
  function arms(p, o) {
    const x = o.cx || 44, t = o.top || 48, s = o.sh || 17, c = o.sleeve || o.c, w = o.arm || 6.4;
    for (const [q, d] of [[o.l, -1], [o.r, 1]]) { if (!q) continue; const sx = x + d * (s - 3), ex = (sx + q[0]) / 2 + d * 4, ey = (t + q[1]) / 2 + 6; p.limb(sx, t + 2, ex, ey, w, w * 0.92, c, { bevel: 6, tex: cloth }); p.limb(ex, ey, q[0], q[1], w * 0.92, w * 0.9, c, { bevel: 6, tex: cloth, light: 0.08 }); if (o.bony) claw(p, q[0] + d * 0, q[1] + 2, -d, o.hand); else if (o.hand !== false) fist(p, q[0], q[1] + 1, o.hand); }
  }
  const spade = (p, x1, y1, x2, y2, o) => { o = o || {}; const a = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; p.limb(x1, y1, x2, y2, 1.9, 1.9, WOOD, { bevel: 2, tex: woodV }); p.with({ x: x2, y: y2, rot: a }, () => { S(p, o.c || STEEL, 'M-7 -2 L7 -2 L7 11 Q4 18 0 20 Q-4 18 -7 11Z', { bevel: 3, sheen: 0.6 }); p.limb(0, -4, 0, 5, 2.2, 1.4, IRON, { bevel: 2 }); }); p.with({ x: x1, y: y1, rot: a }, () => p.limb(-5, 0, 5, 0, 1.9, 1.9, WOOD, { bevel: 2 })); };
  function candle(p, x, y, w, h, o) { o = o || {}; const f = o.f || '#ffcf7a'; p.rect(x - w / 2, y - h, w, h, o.c || '#e2d2ae', { bevel: Math.min(3, w / 2) }); p.ellipse(x, y, w * 0.8 + 1, 2, o.c || '#e2d2ae', { bevel: 1 }); p.glow(x, y - h - 5, 1, f, 12); p.glowPath(K.mix(f, '#c0401c', 0.4), g => { g.moveTo(x - 2.6, y - h); g.quadraticCurveTo(x - 3.4, y - h - 5, x, y - h - 11); g.quadraticCurveTo(x + 3.4, y - h - 5, x + 2.6, y - h); }); p.glowPath('#fff3cf', g => g.ellipse(x, y - h - 3, 1.3, 2.8, 0, 0, 7)); }
  const coins = (p, x, y, n) => { for (let i = 0; i < n; i++) p.ellipse(x + (i % 2) * 0.8, y - i * 2.4, 4, 2, GOLD, { bevel: 1, sheen: 0.8 }); };
  const openBook = (p, x, y, s, c) => p.with({ x, y, sx: s, sy: s }, () => { p.poly([[-20, -5], [0, -1], [20, -5], [23, 7], [0, 10], [-23, 7]], c, { bevel: 2 }); p.poly([[-18, -6], [0, -2], [0, 7], [-20, 4]], PAPER, { bevel: 2 }); p.poly([[18, -6], [0, -2], [0, 7], [20, 4]], '#e2d6ba', { bevel: 2 }); lines(p, '#6a5a5a', 1, [-2, 1].flatMap(v => [[[-15, v - 1], [-4, v + 2]], [[4, v + 2], [15, v - 1]]])); });
  /* somebody with nothing left on: x, y is the middle of the skull, foot the ground, l and r the hands, s the size. o.kneel leaves the legs to whoever calls */
  function bones(p, x, y, foot, l, r, s, o) {
    o = o || {}; const c = o.c || OLD, sh = y + 20 * s, hip = o.hip || y + 47 * s, L = (a, b, w) => p.limb(a[0], a[1], b[0], b[1], w * s, w * s * 0.9, c, { bevel: 2 });
    if (o.legs !== false) for (const d of [-1, 1]) { const k = [x + d * 7 * s, (hip + foot) / 2], f = [x + d * (o.wide || 6) * s, foot - 3]; L([x + d * 4 * s, hip], k, 2.4); L(k, f, 2.1); p.ellipse(k[0], k[1], 3 * s, 2.8 * s, c, { bevel: 2 }); p.ellipse(f[0] + d * 2, foot - 2, 5 * s, 2.4, c, { bevel: 2 }); }
    L([x, y + 12 * s], [x, hip], 2.2); S(p, c, `M${x - 7 * s} ${hip - 4 * s} Q${x} ${hip - 1 * s} ${x + 7 * s} ${hip - 4 * s} L${x + 5 * s} ${hip + 3 * s} Q${x} ${hip + 1 * s} ${x - 5 * s} ${hip + 3 * s}Z`, { bevel: 2 });
    for (let i = 0; i < 4; i++) { const w = (10 - i * 1.1) * s, v = sh + 1 * s + i * 5 * s; p.part(c, g => { g.lineWidth = 2.3 * s; g.moveTo(x - w, v - 1); g.quadraticCurveTo(x, v + 4 * s, x + w, v - 1); g.stroke(); return 'stroked'; }, { bevel: 1, dark: i * 0.05 }); }
    L([x - 10 * s, sh - 2 * s], [x + 10 * s, sh - 2 * s], 2.1); if (o.wear) o.wear(p, x, sh, hip, s);
    for (const [q, d] of [[l, -1], [r, 1]]) { if (!q) continue; const a = [x + d * 11 * s, sh - 1], e = [(a[0] + q[0]) / 2 + d * 3 * s, (a[1] + q[1]) / 2 + 5 * s]; L(a, e, 2.1); L(e, q, 1.9); p.ellipse(q[0], q[1], 3.2 * s, 2.8 * s, c, { bevel: 2 }); }
    skull(p, x, y, s, Object.assign({ c }, o.head));
  }
  const cap = (p, x, y, c, s) => p.with({ x, y, sx: s || 1, sy: Math.abs(s || 1) }, () => { S(p, c, 'M-12 0 Q-13 -12 0 -13 Q13 -12 12 0Z', { bevel: 5, tex: cloth }); p.ellipse(4, 0, 13, 3, dark(c, 0.2), { bevel: 2 }); });
  const topper = (p, x, y, c, h, s) => p.with({ x, y, sx: s || 1, sy: s || 1 }, () => { p.ellipse(0, 0, 17, 4, c, { bevel: 3 }); S(p, c, `M-10 0 L-12 ${-h} Q0 ${-h - 4} 12 ${-h} L10 0Z`, { bevel: 5, sheen: 0.3 }); p.part(GORE, g => g.rect(-14, -6, 28, 3), ON); });
  const glasses = (p, x, y) => { ring(p, x - 5, y, 4.4, 4, 1.4, GOLD, FLAT); ring(p, x + 5, y, 4.4, 4, 1.4, GOLD, FLAT); lines(p, GOLD, 1.2, [[[x - 1, y], [x + 1, y]]], FLAT); };
  const bottle = (p, x, y, w, h, c) => { p.rect(x - w / 2, y - h, w, h, c, { bevel: 3, sheen: 0.7 }); p.rect(x - w / 4, y - h - 4, w / 2, 5, c, { bevel: 1, sheen: 0.7 }); p.rect(x - w / 4, y - h - 6, w / 2, 3, '#a8784c', { bevel: 1 }); };
  const coffin = (p, x, y, w, h, c) => { p.poly([[x, y + h * 0.2], [x + w * 0.26, y], [x + w, y + h * 0.12], [x + w, y + h * 0.88], [x + w * 0.26, y + h], [x, y + h * 0.8]], c, { bevel: 4, tex: woodH }); };

  const DEFS = {}, def = (id, w, h, scale, draw) => { DEFS[id] = { w, h, scale, draw }; };

  /* ==================== anywhere ==================== */
  def('headcount', 112, 124, 1.06, p => {
    const coat = '#8a3036'; for (const [x, y, s] of [[12, 104, 0.62], [97, 100, 0.66], [104, 112, 0.6]]) skull(p, x, y, s, { c: OLD });      // the ones that have been counted
    robe(p, { c: coat, cx: 56, top: 52, foot: 120, sh: 18, hem: 20, l: [30, 74], r: [85, 60], hand: OLD, feet: '#241719' }); lines(p, PAPER, 4, [[[42, 48], [70, 82]], [[70, 48], [42, 82]]]); p.ellipse(56, 65, 4, 4, GOLD, { bevel: 2, sheen: 0.7 }); for (const y of [88, 97, 106]) p.ellipse(56, y, 1.8, 1.8, GOLD, { bevel: 1 });
    p.mirror(56, () => p.ellipse(39, 50, 8, 4.4, GOLD, { bevel: 3, sheen: 0.6 })); skull(p, 56, 34, 1.08, {}); S(p, '#d8d4c8', 'M56 40 Q48 38 42 45 Q50 47 56 43 Q62 47 70 45 Q64 38 56 40Z', { bevel: 2 });
    S(p, '#2c2230', 'M42 25 L44 5 Q56 1 68 5 L70 25Z', { bevel: 5, sheen: 0.3 }); p.ellipse(56, 26, 17, 3.6, '#1f1824', { bevel: 2, sheen: 0.6 }); p.ellipse(56, 14, 5, 5.4, GOLD, { bevel: 3, sheen: 0.7 }); S(p, RED, 'M53 4 Q50 -2 57 0 Q63 -1 60 5Z', { bevel: 2 });
    S(p, PAPER, 'M20 66 L42 64 L44 100 Q46 116 34 119 Q24 121 14 118 Q24 116 23 104Z', { bevel: 2 }); lines(p, '#6a5a5a', 1.2, [72, 79, 86, 93, 100].flatMap(y => [0, 1, 2, 3].map(i => [[26 + i * 2.6, y], [26 + i * 2.6, y + 4]]).concat([[[24.6, y + 4], [35.6, y]]]))); lines(p, RED, 1.6, [[[38, 104], [40, 108]], [[40, 104], [38, 108]]]);
    fist(p, 31, 72, OLD); lines(p, '#d8a83c', 2.6, [[[83, 58], [97, 50]]], { bevel: 1 }); lines(p, INK, 1.6, [[[97, 50], [100, 48.4]]], FLAT); fist(p, 86, 60, OLD);
  });

  def('ledgerwife', 122, 122, 1.04, p => {
    p.limb(110, 6, 106, 120, 2, 2.2, '#8a6a48', { bevel: 2, tex: woodV }); S(p, '#8a6a48', 'M105 0 L117 0 L115 28 L108 28Z', { bevel: 3, tex: woodV });      // his other oar
    S(p, '#4a3a5c', 'M34 84 Q30 56 46 52 L68 52 Q84 56 80 84Z', { bevel: 8, tex: cloth }); S(p, PAPER, 'M46 52 L57 64 L68 52 L64 49 L50 49Z', { bevel: 2 }); face(p, 57, 34, 1.1, { c: '#c9a48c', cross: 1, look: -0.4 }); S(p, '#a8a0a8', 'M43 34 Q40 16 57 16 Q74 16 71 34 Q68 24 57 24 Q46 24 43 34Z', { bevel: 3, tex: woodV }); p.ellipse(57, 13, 8, 6.4, '#a8a0a8', { bevel: 4, tex: woodV }); lines(p, GOLD, 1.4, [[[48, 11], [66, 15]]], FLAT); glasses(p, 57, 34.4);
    p.limb(77, 58, 88, 66, 6, 5.4, '#4a3a5c', { bevel: 5, tex: cloth }); p.limb(88, 66, 78, 47, 5.4, 4.6, '#4a3a5c', { bevel: 5, tex: cloth }); fist(p, 75, 44, '#c9a48c', 4.2); p.limb(74, 43, 67, 41, 1.5, 1.4, '#c9a48c', { bevel: 1 });      // the wet finger
    p.poly([[10, 82], [98, 82], [106, 94], [2, 94]], '#8a5c3a', { bevel: 2, tex: woodH }); p.rect(6, 94, 96, 27, '#5c3a26', { bevel: 4, tex: woodH }); p.rect(14, 99, 36, 17, dark('#5c3a26', 0.25), { bevel: 3, tex: woodH }); p.rect(58, 99, 36, 17, dark('#5c3a26', 0.25), { bevel: 3, tex: woodH }); for (const x of [32, 76]) p.ellipse(x, 107, 2.6, 2.2, GOLD, { bevel: 1, sheen: 0.7 });
    openBook(p, 54, 82, 1.35, '#7a3a40'); lines(p, RED, 1.2, [[[60, 80], [74, 77]], [[60, 84], [70, 82]]]); p.limb(33, 60, 25, 72, 6, 5, '#4a3a5c', { bevel: 5, tex: cloth }); p.limb(25, 72, 36, 80, 5, 4.4, '#4a3a5c', { bevel: 4, tex: cloth }); fist(p, 38, 80, '#c9a48c', 4.2); lines(p, PAPER, 1.8, [[[39, 78], [31, 60]]], FLAT); coins(p, 92, 86, 5); coins(p, 84, 90, 3); candle(p, 14, 88, 6, 14);
  });

  def('edgeboys', 124, 98, 0.82, p => {
    S(p, '#6a5648', 'M2 78 Q6 58 34 58 L92 58 Q120 58 122 78 Q122 97 62 97 Q2 97 2 78Z', { bevel: 5, tex: rough }); S(p, '#0c060c', 'M11 79 Q14 66 40 66 L86 66 Q110 66 113 79 Q110 92 62 92 Q14 92 11 79Z', { bevel: 1, edge: false }); lines(p, '#3a2a28', 1.6, [[[18, 74], [22, 86]], [[36, 68], [38, 76]], [[90, 68], [88, 75]], [[106, 73], [101, 84]]], ON);
    const boy = (x, y, c, hair, lean, o) => p.with({ rot: lean, ox: x, oy: y + 48 }, () => {
      for (const d of [-1, 1]) { p.limb(x + d * 4.6, y + 34, x + d * 5, y + 48, 3, 2.6, '#a9b8a4', { bevel: 2 }); p.ellipse(x + d * 6, y + 50, 5.4, 3, '#4a3428', { bevel: 2 }); } S(p, dark(c, 0.35), `M${x - 9} ${y + 27} L${x + 9} ${y + 27} L${x + 10} ${y + 40} L${x + 1} ${y + 40} L${x} ${y + 35} L${x - 1} ${y + 40} L${x - 10} ${y + 40}Z`, { bevel: 3 }); S(p, c, `M${x - 9} ${y + 30} Q${x - 12} ${y + 14} ${x} ${y + 13} Q${x + 12} ${y + 14} ${x + 9} ${y + 30}Z`, { bevel: 5, tex: cloth });
      p.limb(x - 9, y + 17, x - 20, y + (o.up ? 8 : 20), 3.2, 2.8, c, { bevel: 3 }); fist(p, x - 22, y + (o.up ? 6 : 21), '#a9b8a4', 3); p.limb(x + 9, y + 17, x + 20, y + (o.up ? 10 : 18), 3.2, 2.8, c, { bevel: 3 }); fist(p, x + 22, y + (o.up ? 8 : 18), '#a9b8a4', 3); face(p, x, y, 0.94, Object.assign({ c: '#a9b8a4' }, o.f)); S(p, hair, `M${x - 11} ${y - 1} Q${x - 13} ${y - 14} ${x} ${y - 14} Q${x + 13} ${y - 14} ${x + 11} ${y - 1} Q${x + 7} ${y - 7} ${x + 1} ${y - 6} Q${x - 6} ${y - 9} ${x - 11} ${y - 1}Z`, { bevel: 3, tex: woodV }); });
    boy(36, 18, '#6a7a94', '#5a3a28', -0.07, { f: { look: 1, grin: 1 } }); boy(86, 20, '#94704a', '#c8a45c', 0.1, { up: 1, f: { look: -1, sad: 1 } });
    p.limb(70, 91, 70, 84, 1.6, 1.4, '#a9b8a4', { bevel: 1 }); hand(p, 70, 83, '#a9b8a4', { s: 0.62, rot: 0.1 });      // one of the other three
  });

  def('godstall', 128, 122, 1.04, p => {
    S(p, '#5c6a4c', 'M46 70 Q42 44 54 40 L74 40 Q86 44 82 70Z', { bevel: 7, tex: cloth }); lines(p, dark('#5c6a4c', 0.5), 1.4, [[[64, 42], [64, 66]]]); face(p, 64, 25, 0.98, { c: '#b9ab9c', grin: 1, look: 0.6 }); S(p, '#6a4a34', 'M55 33 Q64 30 73 33 Q74 42 64 44 Q54 42 55 33Z M60 36 L68 36 L66 38 L62 38Z', { bevel: 3, tex: woodV }); cap(p, 64, 17, '#7a4a3a');
    p.rect(4, 82, 120, 20, '#7a5236', { bevel: 3, tex: woodH }); lines(p, '#4a2e20', 1.4, [[[5, 92], [123, 92]]]); p.poly([[8, 72], [120, 72], [125, 83], [3, 83]], '#93683f', { bevel: 2, tex: woodH }); p.limb(116, 98, 126, 110, 2.4, 2.4, WOOD, { bevel: 2 }); p.limb(110, 100, 110, 119, 2.8, 2.6, WOOD, { bevel: 2 }); ring(p, 30, 104, 16, 16, 3.6, WOOD, { bevel: 2 }); lines(p, WOOD, 2, [0, 1, 2, 3].map(i => { const a = i * Math.PI / 4; return [[30 - Math.cos(a) * 14, 104 - Math.sin(a) * 14], [30 + Math.cos(a) * 14, 104 + Math.sin(a) * 14]]; }), { bevel: 1 }); p.ellipse(30, 104, 4, 4, IRON, { bevel: 2 });
    const jade = '#5f9a7a', clay = '#b8643c', pale = '#c9c0b4'; p.rect(9, 72, 26, 5, dark(GOLD, 0.3), { bevel: 1 }); p.ellipse(22, 64, 13, 9.6, GOLD, { bevel: 6, sheen: 0.6 }); p.ellipse(22, 49, 8, 8, GOLD, { bevel: 5, sheen: 0.6 }); lines(p, INK, 1.4, [[[17, 48], [20, 49.4]], [[24, 49.4], [27, 48]], [[18, 53], [22, 55], [26, 53]]], FLAT); p.ellipse(22, 66, 1.6, 1.6, INK, FLAT); p.mirror(22, () => p.limb(11, 60, 14, 69, 3, 2.6, GOLD, { bevel: 2, sheen: 0.5 }));      // the round one, who is pleased
    p.mirror(46, () => { for (const [u, v] of [[34, 48], [33, 56], [36, 64]]) p.limb(43, 58, u, v, 1.8, 1.5, jade, { bevel: 1 }); }); p.rect(41, 52, 10, 22, jade, { bevel: 4 }); p.ellipse(46, 47, 5.4, 6.4, jade, { bevel: 4 }); p.glow(43.8, 46.4, 0.9, '#ffe08a', 3); p.glow(48.2, 46.4, 0.9, '#ffe08a', 3); S(p, jade, 'M40 42 L42 35 L46 40 L50 35 L52 42Z', { bevel: 2 });      // the one with the arms
    p.rect(76, 56, 14, 20, clay, { bevel: 4 }); p.ellipse(83, 51, 9, 8, clay, { bevel: 5 }); p.ellipse(83, 50, 5.4, 4.4, PAPER, { bevel: 1 }); p.ellipse(83.6, 50.4, 2, 2.6, INK, FLAT);      // the one that watches
    S(p, pale, 'M98 76 Q96 58 106 55 Q116 58 114 76Z', { bevel: 5, tex: stone }); skull(p, 106, 48, 0.66, { c: pale }); p.mirror(106, () => S(p, pale, 'M99 42 Q94 38 96 31 Q101 34 102 39Z', { bevel: 2 }));
    p.with({ rot: 0.08, ox: 74, oy: 94 }, () => { p.rect(58, 86, 36, 13, PAPER, { bevel: 1 }); word(p, 'GODS', 60, 88, RED, 2); });
  });

  def('duellist', 116, 124, 1.08, p => {
    const c = '#3f5578'; for (const d of [-1, 1]) { p.limb(56 + d * 6, 84, 56 + d * 8, 112, 4.6, 3.8, PAPER, { bevel: 3 }); p.ellipse(56 + d * 10, 119, 8, 4, '#241719', { bevel: 3, sheen: 0.4 }); p.rect(54 + d * 9, 115.4, 5, 3, GOLD, { bevel: 1 }); } S(p, c, 'M36 52 Q40 44 56 44 Q72 44 76 52 L74 78 Q82 98 80 110 L66 106 L60 82 L52 82 L46 106 L32 110 Q30 98 38 78Z', { bevel: 8, tex: cloth }); S(p, '#e8d8b0', 'M49 48 L63 48 L62 82 L50 82Z', { bevel: 3 }); for (const y of [60, 68, 76]) p.ellipse(56, y, 1.5, 1.5, GOLD, { bevel: 1 }); lines(p, GOLD, 1.6, [[[47, 50], [48, 82], [44, 104]], [[65, 50], [64, 82], [68, 104]]]);
    S(p, PAPER, 'M48 46 Q56 42 64 46 L61 58 L56 54 L51 58Z', { bevel: 2, tex: cloth }); skull(p, 56, 30, 1.05, {}); for (const [u, v, r] of [[0, -14, 11], [-9, -10, 7], [9, -10, 7], [-14, 0, 5.4], [14, 0, 5.4], [-14.6, 9, 5], [14.6, 9, 5]]) p.ellipse(56 + u, 30 + v, r, r * 0.8, '#dcd6cc', { bevel: 4 }); ring(p, 61, 30, 5, 5, 1.6, GOLD, FLAT); lines(p, GOLD, 1, [[[65, 33], [69, 42], [66, 50]]], FLAT);
    const pistol = (x, y, a, f) => p.with({ x, y, rot: a, sx: f, sy: 1 }, () => { p.rect(-3, -4, 27, 4.4, STEEL, { bevel: 2, sheen: 0.9 }); S(p, '#7a4a2c', 'M-7 -4 L12 -1 L12 2 L-1 3 L-6 12 Q-12 13 -12 7Z', { bevel: 3 }); p.rect(-1, -8, 3, 5, GOLD, { bevel: 1 }); ring(p, 3, 4, 2.6, 2.6, 1.2, GOLD, FLAT); });
    p.limb(74, 52, 88, 60, 6, 5.4, c, { bevel: 5, tex: cloth }); p.limb(88, 60, 91, 42, 5.4, 4.8, c, { bevel: 5, tex: cloth }); S(p, PAPER, 'M86 42 L96 42 L97 36 L85 36Z', { bevel: 1 }); pistol(92, 30, -1.35, 1); fist(p, 91, 33, OLD); p.limb(38, 52, 26, 64, 6, 5.4, c, { bevel: 5, tex: cloth }); p.limb(26, 64, 19, 76, 5.4, 4.8, c, { bevel: 5, tex: cloth }); S(p, PAPER, 'M13 74 L23 78 L20 84 L11 80Z', { bevel: 1 }); pistol(17, 85, 1.15, 1); fist(p, 16, 84, OLD);      // butt first, for you
  });

  def('sleeper', 128, 82, 0.72, p => {
    S(p, '#4a3a34', 'M2 78 Q64 70 126 78 Q122 82 64 81 Q6 82 2 78Z', { bevel: 2, tex: rough }); S(p, '#b8763c', 'M84 74 Q82 56 98 55 Q118 54 120 66 Q122 78 104 79 Q88 80 84 74Z', { bevel: 6, tex: cloth }); lines(p, '#5a3420', 1.8, [[[116, 58], [123, 54]], [[117, 60], [124, 60]]], FLAT); for (const [x, y] of [[90, 77], [95, 79], [112, 78]]) p.ellipse(x, y, 3, 2, GOLD, { bevel: 1, sheen: 0.8 });
    S(p, '#d8cbb0', 'M12 74 Q14 46 40 34 Q62 24 78 40 Q88 50 90 74Z', { bevel: 12, tex: cloth });
    for (const [x, y] of [[9, 58], [18, 62]]) { p.ellipse(x, y, 6.6, 11, '#c99a7c', { bevel: 4, rot: -0.12 }); for (const [u, v] of [[-4.4, -9.6], [-1.4, -11.4], [1.8, -11.6], [4.6, -10]]) p.ellipse(x + u, y + v, 1.9, 2.1, '#c99a7c', { bevel: 1 }); }      // bare feet towards us
    S(p, '#7a4a56', 'M22 76 Q22 48 44 37 Q62 28 76 44 Q70 60 74 77Z', { bevel: 10, tex: cloth }); for (const [x, y, c] of [[34, 56, '#b88a5c'], [50, 44, '#5c7a6a'], [56, 64, '#b88a5c'], [40, 69, '#5c7a6a'], [66, 52, '#8a94a8']]) p.with({ x, y, rot: -0.3 }, () => { p.rect(-5, -5, 10, 10, c, Object.assign({}, ON, { bevel: 1 })); });
    p.limb(76, 46, 66, 62, 6, 5.4, '#d8cbb0', { bevel: 5, tex: cloth }); p.limb(66, 62, 54, 58, 5.4, 5, '#d8cbb0', { bevel: 5, tex: cloth }); fist(p, 50, 57, SKIN, 5.4);
    p.with({ rot: 0.62, ox: 99, oy: 48 }, () => { face(p, 99, 46, 1.28, { c: '#cfa084', shut: 1, grin: 1 }); S(p, '#8a5a34', 'M86 53 Q90 58 95 56 Q99 53 103 56 Q108 58 112 53 Q112 68 99 72 Q86 68 86 53Z M95 60 L103 60 L101 62 L97 62Z', { bevel: 4, tex: woodV }); S(p, '#5c7a94', 'M85 40 Q84 26 99 25 Q114 26 113 40 Q99 34 85 40Z', { bevel: 5, tex: cloth }); S(p, '#5c7a94', 'M106 27 Q118 24 122 36 L118 39 Q114 32 108 33Z', { bevel: 3, tex: cloth }); p.ellipse(120, 40, 4, 4, PAPER, { bevel: 2 }); });
    lines(p, PAPER, 1.8, [[[76, 24], [82, 24], [76, 31], [82, 31]]], FLAT); lines(p, PAPER, 1.8, [[[62, 9], [71, 9], [62, 19], [71, 19]]], FLAT);
  });

  def('digcrew', 128, 118, 0.98, p => {
    S(p, '#5c4636', 'M6 106 Q30 96 64 98 Q104 96 122 106 Q120 117 64 117 Q8 117 6 106Z', { bevel: 4, tex: rough });
    bones(p, 62, 22, 102, [46, 58], [82, 50], 1.05, { head: { rot: -0.05 }, wear: (q, x, sh, hip, s) => { S(q, '#6a7a5c', `M${x - 12} ${sh - 2} L${x - 3} ${sh} L${x - 4} ${hip - 6} L${x - 12} ${hip - 6}Z M${x + 12} ${sh - 2} L${x + 3} ${sh} L${x + 4} ${hip - 6} L${x + 12} ${hip - 6}Z`, { bevel: 3, tex: cloth }); } }); cap(p, 62, 12, '#6a5240', -1); spade(p, 86, 34, 82, 88);
    bones(p, 24, 42, 108, [10, 74], [40, 72], 0.9, { c: BONE, head: { rot: 0.16 } }); S(p, '#a34a3c', 'M12 36 Q12 26 24 27 Q36 26 36 36 Q24 31 12 36Z M12 35 L4 41 L10 42Z', { bevel: 3, tex: cloth }); spade(p, 40, 60, 38, 97);
    bones(p, 104, 40, 108, [90, 66], [118, 74], 0.9, { c: '#d6c8a4', head: { rot: -0.12, flip: 1 } }); spade(p, 92, 52, 96, 96); p.ellipse(104, 31, 14, 3, '#c8a45c', { bevel: 2, tex: woodH }); S(p, '#c8a45c', 'M96 31 Q95 21 104 21 Q113 21 112 31Z', { bevel: 3, tex: woodH });
    p.ellipse(64, 109, 13, 4.6, '#0c060c', { bevel: 1 }); S(p, '#7a5c44', 'M80 112 Q84 102 91 104 Q97 106 98 113Z', { bevel: 3, tex: rough });
  });

  def('apothecary', 122, 124, 1.08, p => {
    p.rect(6, 10, 110, 4, WOOD, { bevel: 1, tex: woodH }); p.rect(6, 44, 26, 4, WOOD, { bevel: 1 }); p.rect(90, 44, 26, 4, WOOD, { bevel: 1 }); for (const x of [6, 113]) p.rect(x, 0, 4, 96, dark(WOOD, 0.2), { bevel: 2, tex: woodV }); for (const [x, y, w, h, c] of [[17, 44, 9, 18, '#6a9a5c'], [28, 44, 8, 13, '#9a5c7a'], [98, 44, 10, 15, '#c08c3a'], [109, 44, 7, 20, '#5c7a9a'], [16, 78, 10, 16, '#9a5c4a'], [106, 78, 11, 14, '#6a9a8a']]) bottle(p, x, y, w, h, c); p.rect(6, 78, 24, 4, WOOD, { bevel: 1 }); p.rect(92, 78, 24, 4, WOOD, { bevel: 1 });
    robe(p, { c: '#3f4a3c', cx: 60, top: 52, foot: 118, sh: 15, hem: 19, l: [38, 72], r: [84, 68], hand: '#b4b48c', open: '#d8cbb0' }); p.with({ sx: 0.86, sy: 1.16, ox: 60, oy: 32 }, () => face(p, 60, 31, 1.05, { c: '#b4b48c', sad: 1, look: 0.4 })); S(p, '#d8d4c8', 'M47 30 Q42 14 50 18 L51 28Z M73 30 Q78 14 70 18 L69 28Z', { bevel: 2, tex: woodV }); glasses(p, 60, 31.4); S(p, '#5a3a4a', 'M49 18 Q50 10 60 10 Q70 10 71 18 Q60 15 49 18Z', { bevel: 3, tex: cloth }); lines(p, GOLD, 1.2, [[[70, 14], [76, 20], [75, 24]]], FLAT);
    bottle(p, 87, 67, 14, 24, '#7ab04a'); p.glow(87, 55, 1, '#c8f08a', 8); p.rect(80.6, 51, 13, 10, PAPER, { bevel: 1 }); lines(p, INK, 1.4, [[[84, 53.4], [86, 55.4]], [[86, 53.4], [84, 55.4]], [[88, 53.4], [90, 55.4]], [[90, 53.4], [88, 55.4]], [[84.6, 58.4], [89.6, 58.4]]], FLAT); fist(p, 85, 69, '#b4b48c'); p.limb(37, 71, 24, 62, 1.4, 1.3, STEEL, { bevel: 1, sheen: 0.7 }); p.ellipse(20, 60, 5.4, 3.4, STEEL, { bevel: 2, sheen: 0.8, rot: 0.6 }); p.ellipse(20, 59.4, 3.4, 1.8, '#7ab04a', { bevel: 1, rot: 0.6 });
    p.limb(8, 118, 44, 119, 4.6, 5, '#5c6a80', { bevel: 3, tex: cloth }); p.limb(8, 122, 40, 122, 3, 3, '#4c5a70', { bevel: 2 }); for (const x of [46, 53]) { p.rect(x - 3, 106, 7, 16, '#4a3428', { bevel: 2 }); p.ellipse(x + 1, 105, 4.4, 5, '#4a3428', { bevel: 3 }); }      // toes up
  });

  def('procession', 128, 116, 1, p => {
    const bear = (x, c, d) => { for (const [u, k] of [[-5, 0], [6, 1]]) { p.limb(x + u * 0.6, 82, x + u * 1.5, 108, 4.6, 3.6, dark(c, 0.3), { bevel: 3 }); p.ellipse(x + u * 1.5 + d * 3, 112, 7, 3.4, '#241719', { bevel: 2 }); } S(p, c, `M${x - 13} 90 Q${x - 15} 62 ${x - 7} 58 L${x + 7} 58 Q${x + 15} 62 ${x + 13} 90 Q${x} 94 ${x - 13} 90Z`, { bevel: 7, tex: cloth }); };
    bear(28, '#3c3444', 1); bear(98, '#443a34', 1);
    skull(p, 30, 50, 0.95, { c: BONE, rot: 0.1 }); skull(p, 100, 50, 0.95, { c: OLD, rot: -0.06 });
    skull(p, 58, 9, 0.78, { c: BONE, rot: -0.1 });                                                                                  // he looks out
    coffin(p, 4, 14, 120, 25, '#8a5a38'); p.rect(4, 24, 120, 2, dark('#8a5a38', 0.4), ON); for (const x of [36, 72, 108]) { p.ellipse(x, 31, 5, 2.4, GOLD, { bevel: 1, sheen: 0.7 }); }
    p.with({ rot: -0.1, ox: 100, oy: 14 }, () => { p.poly([[70, 10], [124, 12], [124, 17], [70, 16]], '#a06c44', { bevel: 2, tex: woodH }); }); p.limb(42, 14, 30, 6, 2.2, 2, BONE, { bevel: 2 }); p.limb(30, 6, 14, 9, 2, 1.6, BONE, { bevel: 2 }); p.limb(14, 9, 6, 10, 1.4, 1.2, BONE, { bevel: 1 }); p.ellipse(15, 9, 3, 2.6, BONE, { bevel: 2 });      // that way
    for (const [x, c] of [[28, '#3c3444'], [98, '#443a34']]) { p.limb(x - 11, 64, x - 15, 44, 4.6, 4, c, { bevel: 4, tex: cloth }); fist(p, x - 15, 38, x < 60 ? BONE : OLD, 4); p.limb(x + 11, 64, x + 16, 45, 4.6, 4, c, { bevel: 4, tex: cloth }); fist(p, x + 16, 38, x < 60 ? BONE : OLD, 4); }
  });

  def('deathbed', 128, 112, 0.92, p => {
    p.rect(102, 0, 9, 46, IRON, { bevel: 3, sheen: 0.3 }); S(p, '#4a4854', 'M90 46 L122 46 L124 104 L88 104Z', { bevel: 6, sheen: 0.3 }); p.rect(86, 42, 40, 6, IRON, { bevel: 2, sheen: 0.4 }); p.rect(94, 58, 24, 22, '#1c0f16', { bevel: 2 }); p.glow(106, 70, 1, '#ff9a48', 18); p.glowPath('#ff8a3a', g => { g.moveTo(98, 79); g.quadraticCurveTo(99, 68, 104, 65); g.quadraticCurveTo(105, 70, 108, 62); g.quadraticCurveTo(114, 70, 114, 79); }); p.glowPath('#ffe0a0', g => g.ellipse(106, 76, 4, 4, 0, 0, 7)); lines(p, IRON, 1.6, [[[100, 58], [100, 80]], [[106, 58], [106, 80]], [[112, 58], [112, 80]]], FLAT); for (const x of [93, 119]) p.rect(x - 2, 102, 5, 9, IRON, { bevel: 1 });
    p.rect(4, 26, 6, 84, WOOD, { bevel: 2, tex: woodV }); p.rect(4, 30, 10, 46, '#7a5236', { bevel: 3, tex: woodV }); p.ellipse(7, 24, 5, 5, WOOD, { bevel: 3 }); S(p, PAPER, 'M12 58 Q12 40 28 40 Q44 42 42 62Z', { bevel: 6, tex: cloth });
    p.with({ rot: -0.22, ox: 30, oy: 50 }, () => { face(p, 30, 48, 1.08, { c: '#c4b8a0', sad: 1, look: 0.8 }); S(p, '#e4ddcc', 'M18 44 Q17 31 30 31 Q43 31 42 44 Q30 38 18 44Z', { bevel: 4, tex: cloth }); S(p, '#e4ddcc', 'M22 34 Q10 28 10 42 L15 44 Q16 36 25 38Z', { bevel: 3, tex: cloth }); S(p, '#d8d4c8', 'M24 58 Q30 55 36 58 Q36 66 30 69 Q24 66 24 58Z M27 60 L33 60 L32 61.4 L28 61.4Z', { bevel: 2, tex: woodV }); });
    S(p, '#6a4a6a', 'M16 74 Q24 62 46 66 Q62 62 80 72 L84 92 L14 92Z', { bevel: 7, tex: cloth }); S(p, PAPER, 'M16 74 Q24 62 46 66 L50 73 Q30 70 16 82Z', { bevel: 3, tex: cloth }); for (const [x, y, c] of [[30, 84, '#b88a5c'], [44, 78, '#5c7a6a'], [58, 84, '#b88a5c'], [70, 77, '#5c7a6a']]) p.rect(x - 4, y - 4, 8, 8, c, Object.assign({}, ON, { bevel: 1 })); p.rect(8, 90, 78, 7, WOOD, { bevel: 2, tex: woodH }); p.rect(80, 66, 6, 44, WOOD, { bevel: 2, tex: woodV }); fist(p, 40, 70, '#c4b8a0', 4); fist(p, 32, 72, '#c4b8a0', 4);
    p.ellipse(68, 105, 14, 4, '#1f1820', { bevel: 2 }); S(p, '#2c2430', 'M52 108 Q50 78 58 68 L72 68 Q82 78 82 108Z', { bevel: 8, tex: cloth }); face(p, 65, 54, 0.98, { c: '#c9a48c', sad: 1, look: -0.9 }); S(p, '#2c2430', 'M52 62 Q46 38 65 38 Q84 38 78 62 L74 66 Q77 46 65 46 Q53 46 56 66Z', { bevel: 4, tex: cloth }); S(p, PAPER, 'M58 82 L74 80 L76 88 L60 90Z', { bevel: 1 }); S(p, '#c88a6a', 'M58 85 L75 83 L75.6 85.6 L58.6 87.6Z', FLAT); fist(p, 59, 87, '#c9a48c', 3.6); fist(p, 76, 85, '#c9a48c', 3.6);      // ham
  });

  def('strongbox', 124, 100, 0.84, p => {
    p.poly([[52, 44], [112, 44], [120, 54], [46, 54]], '#6a6874', { bevel: 3, sheen: 0.5 }); p.rect(46, 54, 74, 43, '#565460', { bevel: 5, sheen: 0.4 }); for (const x of [54, 104]) { p.rect(x, 52, 8, 45, IRON, { bevel: 2, sheen: 0.6 }); for (const y of [58, 70, 82, 92]) p.ellipse(x + 4, y, 1.8, 1.8, STEEL, { bevel: 1, sheen: 0.6 }); } p.rect(46, 66, 74, 4, IRON, { bevel: 1, sheen: 0.5 }); p.rect(72, 60, 24, 24, GOLD, { bevel: 4, sheen: 0.7 }); p.ellipse(84, 69, 3.4, 3.4, INK, FLAT); p.poly([[82.4, 70], [85.6, 70], [87, 79], [81, 79]], INK, FLAT); word(p, 'NO', 78, 89, OLD);
    const c = OLD; p.limb(28, 84, 48, 74, 2.8, 2.6, c, { bevel: 2 }); p.limb(48, 74, 50, 94, 2.6, 2.2, c, { bevel: 2 }); p.ellipse(54, 96, 6, 2.6, c, { bevel: 2 }); p.limb(24, 86, 12, 74, 2.8, 2.6, c, { bevel: 2 }); p.limb(12, 74, 10, 93, 2.6, 2.2, c, { bevel: 2 }); p.ellipse(8, 96, 6, 2.6, c, { bevel: 2 });
    bones(p, 27, 36, 0, [12, 72], [50, 47], 0.98, { legs: false, hip: 86, head: { rot: 0.18 } }); S(p, '#5a4a6a', 'M16 54 L22 55 L23 76 L15 76Z M38 54 L32 55 L31 76 L39 76Z', { bevel: 3, tex: cloth }); cap(p, 25, 27, '#4a4a5c');
    const link = (x, y, i) => ring(p, x, y, i % 2 ? 2 : 3.6, i % 2 ? 3 : 2.4, 1.6, STEEL, { bevel: 1, sheen: 0.6 }); for (let i = 0; i < 9; i++) link(29 + i * 5.4, 62 + Math.sin(i / 8 * Math.PI) * 12 + i * 1.2, i); ring(p, 26, 59, 12, 4, 3, STEEL, { bevel: 2, sheen: 0.6 }); claw(p, 50, 46, 1, c);
  });

  def('exam', 128, 118, 0.98, p => {
    ring(p, 64, 14, 11, 11, 3.4, WOOD, { bevel: 2 }); p.ellipse(64, 14, 9.4, 9.4, PAPER, { bevel: 1 }); lines(p, INK, 1.6, [[[64, 14], [64, 7]], [[64, 14], [69, 16]]], FLAT);
    const desk = (x, y, s) => p.with({ x, y, sx: s, sy: s }, () => { for (const u of [-19, 19]) p.rect(u - 2, 6, 4, 34, dark(WOOD, 0.2), { bevel: 1, tex: woodV }); p.poly([[-22, -3], [22, -3], [26, 6], [-26, 6]], '#93683f', { bevel: 2, tex: woodH }); p.rect(-26, 6, 52, 8, '#6a4630', { bevel: 2, tex: woodH }); });
    const pupil = (x, y, c) => S(p, c, `M${x - 13} ${y + 28} Q${x - 15} ${y + 10} ${x - 5} ${y + 7} L${x + 5} ${y + 7} Q${x + 15} ${y + 10} ${x + 13} ${y + 28}Z`, { bevel: 6, tex: cloth });
    pupil(30, 40, '#4c5a78'); desk(30, 66, 0.92); skull(p, 34, 52, 0.95, { rot: 1.25, c: BONE }); p.poly([[8, 62], [20, 61], [21, 66], [7, 66]], PAPER, { bevel: 1 }); p.limb(14, 52, 20, 62, 3, 2.6, '#4c5a78', { bevel: 2 }); claw(p, 21, 62, 1);
    pupil(98, 40, '#5a4a40'); skull(p, 98, 36, 0.95, { rot: -0.3, open: 4, c: OLD }); desk(98, 66, 0.92); p.poly([[92, 62], [106, 61], [107, 66], [91, 66]], PAPER, { bevel: 1 }); lines(p, '#6a5a5a', 1, [[[94, 63.4], [103, 63]]], FLAT);
    desk(64, 84, 1.12); p.poly([[52, 80], [73, 79], [76, 87], [51, 88]], PAPER, { bevel: 2 }); p.poly([[70, 79.6], [73, 79], [74, 82]], '#c8b894', FLAT); lines(p, '#d8a83c', 2.4, [[[80, 81], [86, 87]]], { bevel: 1 }); lines(p, INK, 1.6, [[[86, 87], [87.6, 88.4]]], FLAT); p.rect(56, 92, 16, 5, '#4a2e20', FLAT);
    p.rect(46, 110, 36, 5, WOOD, { bevel: 2, tex: woodH }); p.rect(50, 113, 4, 4, WOOD, { bevel: 1 }); p.rect(74, 113, 4, 4, WOOD, { bevel: 1 });
  });

  /* ==================== in the areas ==================== */
  def('allotment', 128, 122, 1.04, p => {
    S(p, '#4a3426', 'M2 112 Q30 100 64 102 Q100 100 126 112 Q124 121 64 121 Q4 121 2 112Z', { bevel: 4, tex: rough }); for (const [a, b] of [[8, 20], [30, 18]]) p.limb(a, 108, b + 1, 18, 1.6, 1.4, '#a8845c', { bevel: 1 }); p.limb(4, 34, 34, 34, 1.2, 1.2, '#a8845c', { bevel: 1 }); const vine = '#5c8a3c'; p.tube([[8, 106], [14, 88], [9, 72], [17, 56], [14, 40], [19, 24]], 1.6, 1.2, vine, { bevel: 1 }); p.tube([[30, 106], [24, 90], [28, 74], [21, 58], [24, 42], [19, 28]], 1.6, 1.2, vine, { bevel: 1 }); for (const [x, y, r] of [[8, 84, 0.4], [18, 70, -0.6], [10, 54, 0.5], [22, 44, -0.4], [28, 86, 0.7], [26, 62, -0.7], [14, 98, 0], [20, 30, 0.3]]) p.ellipse(x, y, 5, 3.4, '#6fa04a', { bevel: 2, rot: r }); for (const [x, y] of [[13, 64], [25, 52], [20, 80]]) p.limb(x, y, x + 1, y + 9, 1.4, 1.2, '#94c05c', { bevel: 1 });
    robe(p, { c: '#7a6a4a', cx: 66, top: 50, foot: 108, sh: 17, hem: 17, l: [48, 82], r: [90, 66], hand: '#a9b08c', feet: '#3a2a24' }); S(p, '#5a6a84', 'M56 56 L76 56 L80 102 L52 102Z', { bevel: 4, tex: cloth }); lines(p, '#5a6a84', 3.4, [[[58, 46], [58, 60]], [[74, 46], [74, 60]]], { bevel: 1 }); face(p, 66, 33, 1.04, { c: '#a9b08c', grin: 1, look: -0.4 }); S(p, '#d8d4c8', 'M55 38 Q60 36 66 39 Q72 36 77 38 Q76 50 66 53 Q56 50 55 38Z M62 41 L70 41 L68 43 L64 43Z', { bevel: 3, tex: woodV }); p.ellipse(66, 22, 21, 4.6, '#d0a858', { bevel: 3, tex: woodH }); S(p, '#d0a858', 'M55 22 Q53 9 66 9 Q79 9 77 22Z', { bevel: 5, tex: woodH }); p.part(RED, g => g.rect(52, 17, 28, 3), ON);
    p.limb(94, 32, 90, 112, 1.9, 1.9, WOOD, { bevel: 2, tex: woodV }); S(p, STEEL, 'M94 30 L108 34 L107 39 L93 35Z', { bevel: 2, sheen: 0.6 }); fist(p, 91, 67, '#a9b08c'); fist(p, 49, 83, '#a9b08c');
    const marrow = (x, y, rx, ry, rot) => p.with({ x, y, rot }, () => { p.ellipse(0, 0, rx, ry, '#4f8a3e', { bevel: ry * 0.9, sheen: 0.4 }); for (const v of [-0.5, 0, 0.5]) p.part('#b8cf72', g => { g.lineWidth = 2; g.moveTo(-rx * 0.86, v * ry * 0.5); g.quadraticCurveTo(0, v * ry * 1.5, rx * 0.86, v * ry * 0.5); g.stroke(); return 'stroked'; }, ON); p.limb(rx - 1, 0, rx + 6, -3, 2, 1.4, '#6a7a3c', { bevel: 1 }); });
    marrow(50, 107, 25, 10, -0.06); marrow(103, 110, 19, 8.6, 0.05); S(p, '#6fa04a', 'M72 100 Q80 92 90 98 Q86 106 76 106Z', { bevel: 3 }); lines(p, dark('#6fa04a', 0.35), 1.2, [[[74, 104], [87, 98]]]); for (const x of [94, 103]) { p.ellipse(x, 108, 3.4, 3, PAPER, { bevel: 1 }); p.px(x - 1, 107, INK, 2, 3); }      // one of them is of the other sort
  });

  def('twofunerals', 128, 120, 1.02, p => {
    const who = (x, c, l, r, hem) => robe(p, { c, cx: x, top: 48, foot: 104, sh: 14, hem: hem || 16, l, r, hand: '#c0a894', arm: 5.4 });
    who(28, '#2c2634', [14, 70], [46, 66]); face(p, 28, 33, 0.94, { c: '#c0a894', cross: 1, look: 0.9 }); topper(p, 28, 25, '#231c28', 17, 0.95); for (const [u, a] of [[-6, -0.3], [0, 0], [6, 0.3]]) p.with({ x: 28 + u, y: 10, rot: a }, () => S(p, '#4a3a5c', 'M-3 0 Q-6 -8 0 -12 Q6 -8 3 0Z', { bevel: 3, tex: woodV })); S(p, '#e8d8e0', 'M42 62 Q44 52 50 54 Q56 50 57 58 Q62 62 55 66 Q48 70 42 62Z', { bevel: 2 }); for (const [x, y] of [[47, 58], [53, 57], [51, 63]]) p.ellipse(x, y, 2.6, 2.2, '#b85c6a', { bevel: 1 }); fist(p, 47, 67, '#c0a894', 4);
    who(100, '#6a5a44', [83, 68], [116, 70]); face(p, 100, 33, 0.94, { c: '#c99a7c', cross: 1, look: -0.9 }); S(p, '#5a3a28', 'M91 38 Q100 35 109 38 Q108 47 100 49 Q92 47 91 38Z M96 40 L104 40 L102 42 L98 42Z', { bevel: 3, tex: woodV }); cap(p, 100, 26, '#5c6a4c', -0.95); spade(p, 81, 44, 83, 92); fist(p, 82, 68, '#c99a7c', 4);
    S(p, '#5c4636', 'M4 104 Q20 94 44 97 L84 97 Q110 94 124 104 Q124 119 64 119 Q4 119 4 104Z', { bevel: 5, tex: rough }); S(p, '#0e070e', 'M42 101 L86 101 L94 113 L34 113Z', { bevel: 1 }); lines(p, '#7a6048', 1.6, [[[42, 101], [86, 101]]], FLAT);
    p.with({ rot: -0.16, ox: 24, oy: 106 }, () => { coffin(p, 2, 96, 42, 15, '#3a2a34'); lines(p, GOLD, 1.4, [[[6, 103.6], [42, 103.6]]], ON); }); p.with({ rot: 0.16, ox: 104, oy: 106 }, () => p.with({ sx: -1, ox: 104 }, () => { coffin(p, 82, 96, 42, 15, '#a8784c'); lines(p, dark('#a8784c', 0.4), 1.2, [[[92, 99], [122, 101]], [[92, 108], [122, 107]]], ON); }));
  });

  def('badger', 100, 104, 0.8, p => {
    const grey = '#8a8690', blk = '#2c2630', wht = '#e8e2d6'; S(p, grey, 'M18 100 Q8 66 28 52 Q50 42 72 52 Q92 66 82 100 Q50 106 18 100Z', { bevel: 14, tex: woodV }); S(p, blk, 'M34 100 Q28 70 42 60 L58 60 Q72 70 66 100Z', { bevel: 8, tex: woodV }); for (const d of [-1, 1]) { S(p, blk, `M${50 + d * 18} 62 Q${50 + d * 34} 72 ${50 + d * 24} 88 L${50 + d * 14} 88 Q${50 + d * 18} 76 ${50 + d * 12} 68Z`, { bevel: 5, tex: woodV }); for (const u of [-3, 0, 3]) p.limb(50 + d * 19 + u, 87, 50 + d * 19 + u, 92, 1.3, 1, OLD, { bevel: 1 }); p.ellipse(50 + d * 20, 99, 12, 5, blk, { bevel: 4 }); for (const u of [-5, 0, 5]) p.limb(50 + d * 22 + u, 100, 50 + d * 22 + u + d, 103, 1.4, 1, OLD, { bevel: 1 }); }
    p.mirror(50, () => { p.ellipse(28, 34, 6.4, 6, blk, { bevel: 3 }); p.ellipse(28, 35, 3.4, 3, wht, { bevel: 1 }); }); S(p, wht, 'M26 40 Q26 26 50 25 Q74 26 74 40 Q72 54 60 60 Q56 68 50 68 Q44 68 40 60 Q28 54 26 40Z', { bevel: 9 }); p.mirror(50, () => S(p, blk, 'M34 28 Q42 28 44 42 Q45 54 42 60 Q34 56 31 44Z', { bevel: 2, clip: true, edge: false })); p.mirror(50, () => { p.ellipse(39, 43, 3.2, 3, INK, FLAT); p.ellipse(39.4, 42.6, 2, 2, '#e8a83c', FLAT); p.px(39, 42, INK, 2, 2); }); p.ellipse(50, 61, 5.4, 4, INK, { bevel: 2, sheen: 0.9 }); lines(p, INK, 1.4, [[[45, 66], [50, 64.6], [55, 66]]], FLAT); lines(p, wht, 0.8, [[[42, 62], [31, 60]], [[42, 64], [32, 66]], [[58, 62], [69, 60]], [[58, 64], [68, 66]]], FLAT);
    p.with({ rot: -0.12, ox: 50, oy: 26 }, () => { p.ellipse(50, 26, 23, 5, '#4a3a5c', { bevel: 3 }); S(p, '#4a3a5c', 'M37 26 L35 3 Q50 -1 65 3 L63 26Z', { bevel: 6, sheen: 0.2, tex: cloth }); p.part(GOLD, g => g.rect(32, 19, 36, 4), ON); S(p, '#c85c4a', 'M60 20 Q64 4 74 6 Q72 16 64 22Z', { bevel: 2, tex: woodV }); });
  });

  def('breathman', 112, 122, 1.02, p => {
    const c = '#86b0b4', suit = '#4a5a78'; S(p, '#2c5a6a', 'M4 104 Q30 94 56 98 Q84 94 108 104 L108 118 Q56 124 4 118Z', { bevel: 3, sheen: 0.8 }); S(p, suit, 'M32 110 Q26 72 42 66 L70 66 Q86 72 80 110Z', { bevel: 10, tex: cloth }); for (const y of [76, 88, 100]) lines(p, '#d8d0bc', 4, [[[30, y + 4], [56, y + 7], [82, y + 4]]]);
    p.ellipse(56, 42, 20, 19, c, { bevel: 9 }); p.mirror(56, () => { p.ellipse(39, 49, 10, 9.4, c, { bevel: 6, light: 0.1 }); p.ellipse(47, 37, 5.4, 5.8, PAPER, { bevel: 2 }); p.rect(47, 36, 3, 3.4, INK, FLAT); lines(p, dark(c, 0.55), 1.8, [[[41, 29], [48, 27.4]]], FLAT); }); p.ellipse(56, 55, 3.2, 2.4, dark(c, 0.55), { bevel: 1 }); S(p, '#2f4a40', 'M37 34 Q33 18 56 18 Q80 18 75 34 Q70 24 62 25 Q58 30 54 24 Q42 24 37 34Z', { bevel: 4, tex: woodV, sheen: 0.4 }); p.tube([[70, 22], [80, 26], [78, 36], [83, 42]], 2.2, 1.4, '#5c8a4a', { bevel: 1 });
    p.limb(78, 74, 92, 84, 6, 5.4, suit, { bevel: 5, tex: cloth }); p.limb(92, 84, 82, 62, 5.4, 4.6, suit, { bevel: 5, tex: cloth }); fist(p, 80, 60, c, 4.4); lines(p, GOLD, 1.4, [[[81, 62], [92, 66], [96, 76]]], FLAT); ring(p, 97, 82, 6.4, 6.4, 2.4, GOLD, { bevel: 2, sheen: 0.7 }); p.ellipse(97, 82, 5, 5, PAPER, { bevel: 1 }); lines(p, INK, 1.2, [[[97, 82], [97, 78]], [[97, 82], [100, 83]]], FLAT);
    p.limb(34, 74, 20, 84, 6, 5.4, suit, { bevel: 5, tex: cloth }); p.limb(20, 84, 30, 98, 5.4, 4.6, suit, { bevel: 5, tex: cloth }); fist(p, 33, 100, c, 4.4); for (const [x, y, r] of [[88, 20, 3], [96, 10, 2], [20, 28, 2.4], [14, 14, 3.4], [90, 32, 1.6]]) ring(p, x, y, r, r, 1.2, '#9fe0e8', FLAT); lines(p, '#9fe0e8', 1.6, [[[10, 106], [24, 104], [34, 107]], [[78, 107], [92, 104], [104, 107]]], FLAT);
  });

  def('stoker', 128, 124, 1.1, p => {
    p.rect(26, 0, 22, 22, '#4a4854', { bevel: 5, sheen: 0.3 }); S(p, '#565460', 'M4 122 L4 44 Q4 18 38 17 Q74 18 74 44 L74 122Z', { bevel: 9, sheen: 0.35, tex: stone }); lines(p, IRON, 3, [[[5, 42], [73, 42]], [[5, 104], [73, 104]]], { bevel: 1, sheen: 0.5 }); for (const x of [11, 22, 33, 44, 55, 66]) { p.ellipse(x, 42, 2, 2, STEEL, { bevel: 1, sheen: 0.7 }); p.ellipse(x, 104, 2, 2, STEEL, { bevel: 1, sheen: 0.7 }); }
    p.rect(16, 54, 44, 38, IRON, { bevel: 3, sheen: 0.4 }); p.rect(21, 59, 34, 28, '#0e070c', { bevel: 1 }); S(p, '#4a4448', 'M22 87 Q28 76 38 79 Q48 75 54 87Z', { bevel: 3, tex: rough }); for (const [x, y] of [[32, 83], [44, 84]]) p.px(x, y, '#8a4a2c', 2, 1); lines(p, '#9a949c', 1.2, [[[37, 76], [34, 70], [39, 65], [36, 60]]], FLAT); S(p, '#6a6874', 'M60 54 L78 58 L78 98 L60 92Z', { bevel: 3, sheen: 0.4 }); p.ellipse(74, 78, 2.4, 2.4, GOLD, { bevel: 1 }); ring(p, 38, 31, 6, 6, 2, GOLD, { bevel: 1, sheen: 0.7 }); p.ellipse(38, 31, 5, 5, PAPER, { bevel: 1 }); lines(p, RED, 1.4, [[[38, 31], [34.6, 33]]], FLAT);      // nought
    S(p, '#241c20', 'M80 122 Q84 108 98 112 Q116 104 126 122Z', { bevel: 5, tex: rough }); robe(p, { c: '#4c4a58', cx: 98, top: 56, foot: 118, sh: 15, hem: 14, l: [82, 78], r: [114, 80], hand: '#a89c94', feet: '#241719', arm: 5.6 }); S(p, '#7a5a3c', 'M90 64 L106 64 L110 104 L86 104Z', { bevel: 4, tex: cloth }); face(p, 97, 42, 1, { c: '#a89c94', sad: 1, look: -0.4, up: 0.8 }); for (const [x, y] of [[90, 46], [104, 38], [101, 50]]) p.ellipse(x, y, 2.4, 1.6, '#4a4448', Object.assign({}, ON)); cap(p, 97, 33, '#3c3a48', -1);
    p.limb(80, 60, 84, 100, 1.8, 1.8, WOOD, { bevel: 2, tex: woodV }); S(p, STEEL, 'M76 98 L92 96 L94 112 Q86 118 79 114Z', { bevel: 3, sheen: 0.5 }); fist(p, 82, 78, '#a89c94', 4); fist(p, 114, 82, '#a89c94', 4);
  });

  def('stairpriest', 126, 130, 1.16, p => {
    const ice = '#a8cce0', n = 6; for (let i = n - 1; i >= 0; i--) { const x = 4 + i * 19, y = 118 - i * 15; p.rect(x, y, 122 - x, 130 - y, K.mix(ice, '#4a6a94', i * 0.09), { bevel: 3, sheen: 0.6, tex: stone }); p.rect(x, y, 122 - x, 4, '#d8ecf4', { bevel: 1, sheen: 0.6 }); }
    lines(p, '#e8f4fa', 1.2, [[[40, 112], [52, 120]], [[72, 96], [84, 110], [80, 122]], [[100, 76], [108, 96]]], ON); p.limb(88, 62, 88, 26, 1.8, 1.8, '#8ab4d0', { bevel: 1, sheen: 0.6 }); p.limb(110, 46, 110, 10, 1.8, 1.8, '#8ab4d0', { bevel: 1, sheen: 0.6 }); p.tube([[84, 28], [98, 18], [114, 6]], 2.2, 2.2, '#c8e0ec', { bevel: 1, sheen: 0.6 });
    robe(p, { c: '#2c2832', cx: 54, top: 42, foot: 90, sh: 14, hem: 17, l: [36, 60], r: [70, 62], hand: '#b9b4c0', arm: 5.4 }); S(p, '#e8e2f0', 'M46 38 L52 40 L51 74 L45 74Z M62 38 L56 40 L57 74 L63 74Z', { bevel: 2, tex: cloth }); for (const x of [48, 60]) { p.rect(x - 0.8, 65, 2, 7, GOLD, FLAT); p.rect(x - 2.6, 67, 5.6, 2, GOLD, FLAT); } face(p, 54, 24, 1, { c: '#b9b4c0', sad: 1, up: -1, look: 0.7 }); S(p, '#d8d4dc', 'M42 24 Q40 14 46 13 L45 22Z M66 24 Q68 14 62 13 L63 22Z', { bevel: 2, tex: woodV }); S(p, '#2c2832', 'M44 14 L46 5 L54 8 L62 5 L64 14Z', { bevel: 3 }); p.ellipse(54, 5, 2.4, 2.4, RED, { bevel: 1 });
    openBook(p, 71, 64, 0.62, '#5a2a34'); fist(p, 72, 69, '#b9b4c0', 3.6); p.limb(35, 60, 28, 50, 4.6, 4, '#2c2832', { bevel: 3 }); fist(p, 27, 47, '#b9b4c0', 3.8);
  });

  def('nurse', 112, 124, 1.06, p => {
    const gown = '#8aa4a0', c = '#a9b890'; robe(p, { c: gown, cx: 50, top: 52, foot: 120, sh: 17, hem: 22, l: [28, 80], r: [80, 70], hand: c }); S(p, PAPER, 'M38 54 L62 54 L64 72 L70 112 Q50 118 30 112 L36 72Z', { bevel: 5, tex: cloth }); S(p, GORE, 'M40 86 Q48 82 52 88 Q54 96 46 97 Q38 95 40 86Z M56 100 L60 100 L59 108 L57 108Z', { bevel: 1, clip: true }); lines(p, dark(PAPER, 0.4), 1.4, [[[35, 73], [65, 73]]]); p.rect(48, 58, 5, 11, '#3f8a5c', FLAT); p.rect(45, 61, 11, 5, '#3f8a5c', FLAT);
    face(p, 50, 34, 1.1, { c, grin: 1, look: 0.8 }); S(p, '#5a4438', 'M37 40 Q32 18 50 18 Q68 18 63 40 Q62 26 50 26 Q38 26 37 40Z', { bevel: 4, tex: woodV }); S(p, PAPER, 'M36 22 Q36 8 50 7 Q64 8 64 22 Q50 16 36 22Z', { bevel: 4, tex: cloth }); p.rect(48.4, 9, 3.4, 9, '#3f8a5c', FLAT); p.rect(45.6, 11.8, 9, 3.4, '#3f8a5c', FLAT);
    p.with({ x: 82, y: 58, rot: 0.32 }, () => { p.rect(-7, -20, 14, 34, '#cfe4dc', { bevel: 4, sheen: 0.8 }); p.rect(-5, -4, 10, 16, '#a0c84a', { bevel: 3, sheen: 0.6 }); for (const y of [-14, -9, -4, 1]) p.rect(-6, y, 5, 1.4, INK, FLAT); p.rect(-10, 13, 20, 4, STEEL, { bevel: 1, sheen: 0.7 }); p.rect(-2, 17, 4, 12, STEEL, { bevel: 1, sheen: 0.7 }); p.rect(-8, 28, 16, 4, STEEL, { bevel: 1, sheen: 0.7 }); p.poly([[-4, -20], [4, -20], [1.4, -26], [-1.4, -26]], STEEL, { bevel: 1 }); p.rect(-0.9, -50, 1.9, 25, '#dfe4ec', { bevel: 0 }); }); p.ellipse(100, 7, 1.8, 2.8, '#a0c84a', { bevel: 1, sheen: 0.8 }); fist(p, 78, 74, c); fist(p, 86, 70, c, 4);
    S(p, STEEL, 'M14 82 L42 82 Q40 94 28 94 Q16 94 14 82Z', { bevel: 4, sheen: 0.7 }); p.ellipse(28, 82, 14, 3, '#6a6874', { bevel: 1 }); p.ellipse(23, 80, 3.4, 3.2, PAPER, { bevel: 2 }); p.px(23, 79, INK, 2, 2); p.ellipse(33, 80, 3.4, 3.2, PAPER, { bevel: 2 }); p.px(32, 80, INK, 2, 2); fist(p, 15, 86, c, 4);
  });

  def('ringers', 126, 126, 1.12, p => {
    const rope = '#c8a870', pull = (x, y0, y1) => { p.limb(x, 0, x, y1, 1.5, 1.5, rope, { bevel: 1 }); lines(p, dark(rope, 0.4), 1, Array.from({ length: Math.ceil(y1 / 6) }, (_, i) => [[x - 1.2, i * 6 + 3], [x + 1.2, i * 6]]), ON); p.rect(x - 3, y0, 6, 24, '#b8443c', { bevel: 2, tex: cloth }); lines(p, PAPER, 2, [[[x - 3, y0 + 6], [x + 3, y0 + 4]], [[x - 3, y0 + 13], [x + 3, y0 + 11]], [[x - 3, y0 + 20], [x + 3, y0 + 18]]]); };
    pull(28, 34, 96); pull(64, 24, 92); pull(100, 36, 98);
    const vest = c => (q, x, sh, hip, s) => S(q, c, `M${x - 11 * s} ${sh - 2} L${x - 2} ${sh} L${x - 3} ${hip - 6} L${x - 10 * s} ${hip - 6}Z M${x + 11 * s} ${sh - 2} L${x + 2} ${sh} L${x + 3} ${hip - 6} L${x + 10 * s} ${hip - 6}Z`, { bevel: 3, tex: cloth });
    bones(p, 26, 62, 124, [22, 46], [33, 38], 0.98, { c: BONE, head: { rot: -0.1 }, wear: vest('#5c6a84') }); cap(p, 25, 53, '#5a4a3c', -0.95);
    bones(p, 66, 40, 104, [61, 32], [70, 24], 0.98, { c: OLD, wide: 12, head: { rot: 0.16, open: 5 }, wear: vest('#7a5a3c') }); topper(p, 68, 30, '#3a3040', 11, 0.85);      // his feet have left the ground
    for (const [x, y] of [[54, 114], [66, 118], [78, 114]]) lines(p, '#8a7a6c', 1.4, [[[x - 3, y], [x + 3, y]]], FLAT);
    S(p, '#4a3a5c', 'M94 66 L107 66 L109 80 Q101 84 92 80Z', { bevel: 3, tex: cloth }); S(p, PAPER, 'M94 63 L107 63 L108 68 L93 68Z', { bevel: 1 }); p.rect(96, 52, 9, 13, BONE, { bevel: 2 }); for (const y of [44, 48, 52, 56]) p.limb(95, y, 105, y - 1, 2.2, 2.2, BONE, { bevel: 2 }); p.limb(94, 54, 97, 44, 2, 1.8, BONE, { bevel: 1 });      // on time
    S(p, '#5a4438', 'M86 124 L114 124 L112 114 L88 114Z', { bevel: 2, tex: woodH });
  });

  /* ---------- the same doors as before, with more behind them ---------- */
  const was = { get: A.get, has: A.has, ids: A.ids }, cache = {};
  A.has = id => !!DEFS[id] || was.has(id);
  A.ids = () => was.ids().concat(Object.keys(DEFS));
  A.get = (id, frame, flame) => { const d = DEFS[id]; return d ? cache[id] || (cache[id] = Object.assign(K.draw(d.w, d.h, d.draw), { scale: d.scale, lift: 0, frames: 1 })) : was.get(id, frame, flame); };
})(typeof window !== 'undefined' ? window : globalThis);
