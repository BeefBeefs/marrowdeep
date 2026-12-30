/* Marrowdeep encounter art, continued: whoever is met in the six alternate biomes (js/data/encounters-more.js).
   Loads after encounter-art.js and answers for its own pieces through MD.EncounterArt, so portraits and the renderer find them the usual way.
   Locals who also turn up as enemies are not drawn twice: stamp() copies their sprite into the scene, pixel for pixel, and the rest is
   painted round them. That happens the first time a piece is asked for, when every sprite file has loaded.
   The small kit of body parts follows the one inside encounter-art.js, which keeps its own to itself. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, A = MD.EncounterArt; if (!K || !A) return;
  const n1 = K.noise(17), n2 = K.noise(53);
  const stone = (x, y) => n1(x >> 1, y >> 1) * 0.6 + n2(x, y) * 0.3, rough = (x, y) => n1(x, y) * 0.7, cloth = (x, y) => n1(x >> 1, y >> 3) * 0.55, woodV = (x, y) => n2(x, y >> 3) * 0.75, woodH = (x, y) => n2(x >> 3, y) * 0.75;
  const INK = '#1c0f1c', BONE = '#e4d8bc', OLD = '#cbbd9c', IRON = '#5d5b66', STEEL = '#8d8b98', WOOD = '#6f4c34', STONE = '#7c7480', GOLD = '#dcae4e', PAPER = '#efe3cf', SKIN = '#c99a7c', GORE = '#8e2f35', RED = '#a3302c';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, ON = { bevel: 0, edge: false, dither: 0, clip: true };
  const dark = (c, t) => K.mix(c, '#140b16', t == null ? 0.35 : t);
  const S = (p, c, d, o) => p.part(c, new Path2D(d), o);
  const lines = (p, c, w, list, o) => p.part(c, g => { g.lineWidth = w; for (const l of list) l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); return 'stroked'; }, o || ON);
  const ring = (p, x, y, rx, ry, w, c, o) => p.part(c, g => { g.lineWidth = w; g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); return 'stroked'; }, Object.assign({ bevel: 2 }, o));

  /* ---------- a sprite that exists already, set down at x, y. cut: [left, top, right, bottom] of the part that is wanted ---------- */
  function stamp(p, s, x, y, cut) {
    if (!s) return; x = Math.round(x); y = Math.round(y); const [l, t, r, b] = cut || [0, 0, s.w, s.h], im = s.color.getContext('2d').getImageData(0, 0, s.w, s.h).data, D = p.data, g = p.g;
    for (let j = Math.max(t, -y); j < b && j + y < p.h; j++) for (let i = Math.max(l, -x); i < r && i + x < p.w; i++) {
      const k = (j * s.w + i) * 4, q = ((j + y) * p.w + i + x) * 4; if (im[k + 3] < 128) continue;
      if (im[k] === 20 && im[k + 1] === 11 && im[k + 2] === 22 && !D[q + 3]) continue;          // its outline: only where it lies over something, the kit draws the outer one
      D[q] = im[k]; D[q + 1] = im[k + 1]; D[q + 2] = im[k + 2]; D[q + 3] = 1;
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x + l, y + t, r - l, b - t); g.clip(); g.globalCompositeOperation = 'destination-out'; g.drawImage(s.color, x, y); g.globalCompositeOperation = 'source-over'; g.drawImage(s.glow, x, y); g.restore(); p.lit = true;
  }
  const local = (p, id, x, y, cut) => stamp(p, MD.Sprites && MD.Sprites.get(id, 'idle0'), x, y, cut);

  /* ---------- signs: capitals five pixels high and three wide, but for a few that need more ---------- */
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
  /* an open hand, fingers up, cut off at the wrist */
  const hand = (p, x, y, c, o) => p.with({ x, y, rot: o && o.rot || 0, sx: o && o.s || 1, sy: o && o.s || 1 }, () => { p.rect(-3.4, 3, 6.8, 9, c, Object.assign({ bevel: 2 }, o)); p.ellipse(0, 0, 5.4, 5, c, Object.assign({ bevel: 3 }, o)); for (const [u, v] of [[-4.4, -8], [-1.5, -11], [1.6, -10.6], [4.4, -7]]) p.limb(u * 0.8, -2, u, v, 1.6, 1.3, c, Object.assign({ bevel: 1 }, o)); p.limb(4, 1, 8.6, -3, 1.7, 1.3, c, Object.assign({ bevel: 1 }, o)); });
  const arm = (p, a, b, c, r, col) => { p.limb(a[0], a[1], b[0], b[1], r, r * 0.92, col, { bevel: 5, tex: cloth }); p.limb(b[0], b[1], c[0], c[1], r * 0.92, r * 0.82, col, { bevel: 5, tex: cloth, light: 0.08 }); };
  /* ---------- and of rooms ---------- */
  function candle(p, x, y, w, h, o) { o = o || {}; const f = o.f || '#ffcf7a'; p.rect(x - w / 2, y - h, w, h, o.c || '#e2d2ae', { bevel: Math.min(3, w / 2) }); p.ellipse(x, y, w * 0.8 + 1, 2, o.c || '#e2d2ae', { bevel: 1 }); p.glow(x, y - h - 5, 1, f, 12); p.glowPath(K.mix(f, '#c0401c', 0.4), g => { g.moveTo(x - 2.6, y - h); g.quadraticCurveTo(x - 3.4, y - h - 5, x, y - h - 11); g.quadraticCurveTo(x + 3.4, y - h - 5, x + 2.6, y - h); }); p.glowPath('#fff3cf', g => g.ellipse(x, y - h - 3, 1.3, 2.8, 0, 0, 7)); }
  const coins = (p, x, y, n) => { for (let i = 0; i < n; i++) p.ellipse(x + (i % 2) * 0.8, y - i * 2.4, 4, 2, GOLD, { bevel: 1, sheen: 0.8 }); };
  const tome = (p, x, y, w, h, c) => { p.rect(x, y, w, h, c, { bevel: 3 }); p.rect(x + w - 5, y + 2, 4, h - 4, '#d8c9a4', { bevel: 1, tex: woodH }); p.rect(x + 5, y, 2, h, GOLD, ON); };
  const openBook = (p, x, y, s, c) => p.with({ x, y, sx: s, sy: s }, () => { p.poly([[-20, -5], [0, -1], [20, -5], [23, 7], [0, 10], [-23, 7]], c, { bevel: 2 }); p.poly([[-18, -6], [0, -2], [0, 7], [-20, 4]], PAPER, { bevel: 2 }); p.poly([[18, -6], [0, -2], [0, 7], [20, 4]], '#e2d6ba', { bevel: 2 }); lines(p, '#6a5a5a', 1, [-2, 1].flatMap(v => [[[-15, v - 1], [-4, v + 2]], [[4, v + 2], [15, v - 1]]])); });
  const bee = (p, x, y, s) => p.with({ x, y, sx: s || 1, sy: Math.abs(s || 1) }, () => { p.ellipse(-1, -3.4, 2.6, 1.8, '#d8e8ea', { bevel: 1 }); p.ellipse(2, -3.2, 2.2, 1.6, '#d8e8ea', { bevel: 1 }); p.ellipse(0, 0, 4, 2.8, '#e8b83c', { bevel: 2 }); p.rect(-1.4, -3, 1.4, 6, INK, ON); p.rect(1.6, -3, 1.2, 6, INK, ON); });
  const crystal = (p, x, y, w, h, a, c) => p.with({ x, y, rot: a }, () => { p.poly([[-w, 0], [-w * 0.8, -h * 0.72], [0, -h], [w * 0.8, -h * 0.72], [w, 0]], c, { bevel: 2, sheen: 0.5 }); p.poly([[0, -h], [w * 0.8, -h * 0.72], [w, 0], [w * 0.15, 0]], dark(c, 0.16), Object.assign({}, ON)); });
  const SALT = '#ecc4b8', SALT2 = '#d99f92', TOMB = '#8d7f74', BRASS = '#c08c3a', DROWNED = '#8fb8a4';

  const DEFS = {}, def = (id, w, h, scale, draw) => { DEFS[id] = { w, h, scale, draw }; };

  /* 8 The Pest House */
  def('waiting', 126, 118, 1, p => {
    lines(p, '#8a8270', 1.6, [[[44, 0], [44, 8]], [[82, 0], [82, 8]]], FLAT); p.rect(34, 6, 58, 27, '#3f7050', { bevel: 3 }); p.rect(37, 9, 52, 21, PAPER, { bevel: 1 }); word(p, 'NOW', 40, 13, '#3f5a48'); word(p, 'SERVING', 40, 21, '#3f5a48'); word(p, '3', 74, 12, RED, 3);
    p.rect(4, 62, 118, 7, WOOD, { bevel: 2, tex: woodH }); for (const x of [10, 63, 116]) p.rect(x - 2, 62, 4, 52, dark(WOOD, 0.2), { bevel: 2, tex: woodV });
    const sit = (x, c, legs) => { S(p, c, `M${x - 13} 90 Q${x - 16} 60 ${x - 6} 56 L${x + 6} 56 Q${x + 16} 60 ${x + 13} 90Z`, { bevel: 7, tex: cloth }); for (const d of [-1, 1]) { p.limb(x + d * 7, 90, x + d * 8, 108, 4.6, 3.6, legs, { bevel: 3 }); p.ellipse(x + d * 9, 113, 6, 3.4, '#a08c6c', { bevel: 2 }); } };
    sit(24, '#a9b8a4', '#93a68c'); sit(63, '#c9c0a4', BONE); sit(102, '#9db0b4', '#93a68c'); p.rect(2, 87, 122, 6, WOOD, { bevel: 2, tex: woodH, light: 0.1 });
    face(p, 24, 45, 0.95, { c: '#9fb088', shut: 1, rot: 0.16 }); p.part(PAPER, new Path2D('M12 34 Q24 27 36 36 L36 41 Q24 32 12 39Z'), { bevel: 2 }); p.ellipse(30, 35, 2.4, 2, GORE, FLAT); skull(p, 63, 46, 0.92, { rot: -0.04 }); face(p, 102, 45, 0.95, { c: '#b0b48c', shut: 1, sad: 1, rot: -0.14 }); for (const [u, v] of [[96, 50], [107, 41], [104, 53], [98, 39]]) p.ellipse(u, v, 1.6, 1.4, '#a3483c', FLAT);
    for (const [x, c] of [[24, '#9fb088'], [63, 0], [102, '#b0b48c']]) { p.poly([[x - 5, 66], [x + 5, 65], [x + 6, 78], [x - 4, 79]], '#f4d98a', { bevel: 1 }); lines(p, GORE, 1, [[[x - 2.6, 69], [x + 3, 68.4]], [[x - 2, 72], [x + 2, 71.6]]]); if (c) { fist(p, x - 5, 79, c, 3.8); fist(p, x + 6, 78, c, 3.8); } else { claw(p, x - 6, 76, 1); claw(p, x + 7, 76, -1); } }
  });
  def('surgeon', 126, 124, 1.08, p => {
    local(p, 'pesthouse_doctor', 6, 0); for (const x of [20, 108]) p.rect(x - 3, 96, 6, 27, dark(WOOD, 0.15), { bevel: 2, tex: woodV }); p.poly([[14, 84], [112, 84], [122, 95], [4, 95]], '#cfc8ae', { bevel: 2 }); S(p, '#bfb89e', 'M4 95 L122 95 L120 108 Q112 112 104 107 Q92 114 80 108 Q66 113 54 107 Q40 114 28 108 Q16 112 6 107Z', { bevel: 4, tex: cloth });
    S(p, GORE, 'M52 86 Q70 84 80 88 Q78 95 74 98 L73 107 Q70 110 69 98 Q56 97 52 86Z M34 95 L39 95 L38 103 Q36 105 35 101Z', { bevel: 1, clip: true }); lines(p, '#6b5a48', 3, [[[24, 84], [16, 95]], [[102, 84], [110, 95]]]);
    p.poly([[26, 88], [62, 83], [63, 87], [28, 93]], STEEL, { bevel: 1, sheen: 0.8 }); lines(p, '#4a4854', 1, [0, 1, 2, 3, 4, 5, 6, 7].map(i => [[30 + i * 4, 92.4 - i * 0.62], [32 + i * 4, 90.2 - i * 0.62]])); p.limb(20, 92, 27, 90, 3, 3, '#7a4a34', { bevel: 2 }); p.poly([[86, 88], [100, 90], [99, 92], [86, 91]], STEEL, { bevel: 1, sheen: 0.8 }); p.rect(99, 89, 8, 3, '#7a4a34', { bevel: 1 });
    S(p, IRON, 'M52 110 L74 110 L71 123 L55 123Z', { bevel: 3, sheen: 0.4 }); p.limb(58, 110, 56, 100, 2.6, 2.2, '#c8b094', { bevel: 2 }); p.ellipse(55, 98, 4.6, 2.6, '#c8b094', { bevel: 2 });      // somebody's foot
  });
  def('leechcot', 118, 106, 0.82, p => {
    const tin = '#c8ccb8'; for (const x of [8, 110]) { p.limb(x, 24, x, 102, 3, 3, tin, { bevel: 2, sheen: 0.4 }); p.ellipse(x, 20, 4.4, 4.4, GOLD, { bevel: 3, sheen: 0.6 }); } p.limb(8, 38, 110, 38, 2, 2, tin, { bevel: 2 }); for (let i = 1; i < 9; i++) p.limb(8 + i * 11.4, 38, 8 + i * 11.4, 80, 1.3, 1.3, dark(tin, 0.35), { bevel: 1 });
    S(p, '#e2dcc4', 'M14 56 Q30 46 58 52 Q90 48 104 58 L104 80 L14 80Z', { bevel: 6, tex: cloth }); local(p, 'pesthouse_leech', 8, 2, [0, 0, 100, 72]); S(p, '#6f9a86', 'M12 64 Q30 56 52 64 Q80 58 106 62 L108 92 L10 92Z', { bevel: 6, tex: cloth }); S(p, PAPER, 'M12 64 Q30 56 52 64 Q80 58 106 62 L106 69 Q80 65 52 71 Q30 63 12 71Z', { bevel: 3, tex: cloth }); for (const [x, y] of [[26, 80], [58, 84], [92, 78]]) p.rect(x, y, 7, 7, '#87b09a', Object.assign({}, ON));
    p.limb(6, 76, 112, 76, 2.4, 2.4, tin, { bevel: 2, sheen: 0.4 }); p.limb(6, 98, 112, 98, 2.4, 2.4, tin, { bevel: 2, sheen: 0.4 }); for (let i = 1; i < 9; i++) p.limb(8 + i * 11.4, 76, 8 + i * 11.4, 98, 1.5, 1.5, tin, { bevel: 1 });
    p.rect(56, 72, 42, 25, WOOD, { bevel: 2 }); p.rect(58, 75, 38, 20, PAPER, { bevel: 1 }); p.rect(73, 70, 8, 5, STEEL, { bevel: 1 }); word(p, 'UNDER', 60, 78, RED); word(p, 'FED', 60, 85, RED); lines(p, '#5a6a5a', 1, [[[76, 92], [81, 88], [85, 91], [92, 85]]]);
  });
  def('visitor', 126, 106, 0.84, p => {
    const tin = '#c8ccb8', gown = '#d5dcc6'; p.limb(12, 24, 12, 102, 3, 3, tin, { bevel: 2, sheen: 0.4 }); p.limb(12, 28, 12, 28, 5, 5, tin, { bevel: 3 }); p.limb(118, 50, 118, 102, 3, 3, tin, { bevel: 2, sheen: 0.4 }); p.ellipse(118, 48, 4.4, 4.4, GOLD, { bevel: 3, sheen: 0.6 }); p.ellipse(12, 22, 4.4, 4.4, GOLD, { bevel: 3, sheen: 0.6 }); p.rect(10, 80, 110, 8, dark(tin, 0.3), { bevel: 2 });
    S(p, PAPER, 'M14 44 Q22 34 32 42 Q40 60 36 76 L14 78Z', { bevel: 6, tex: cloth }); S(p, gown, 'M26 72 Q24 48 34 44 L52 44 Q62 48 60 74Z', { bevel: 7, tex: cloth }); lines(p, '#8aa08c', 1.2, [[[43, 46], [43, 72]]]); for (const y of [52, 60, 68]) p.ellipse(43, y, 1.4, 1.4, '#6f9a86', FLAT); face(p, 43, 30, 1.08, { c: '#b7b790', grin: 1, sad: 1, look: 0.8 }); S(p, '#7c7a5c', 'M30 26 Q30 14 43 15 Q56 14 56 26 Q50 20 43 21 Q36 20 30 26Z', { bevel: 3, tex: woodV });
    S(p, '#6f9a86', 'M20 70 Q40 64 60 71 Q88 73 114 72 L116 88 Q66 92 18 88Z', { bevel: 4, tex: cloth }); S(p, PAPER, 'M20 70 Q40 64 60 71 L60 77 Q40 70 20 77Z', { bevel: 2 }); lines(p, dark('#6f9a86', 0.35), 1.2, [[[70, 77], [106, 79]], [[74, 83], [98, 84]]]);         // flat all the way down
    arm(p, [28, 50], [20, 62], [30, 72], 4.6, gown); fist(p, 32, 72, '#b7b790', 4); arm(p, [58, 50], [70, 54], [76, 40], 4.6, gown); hand(p, 77, 34, '#b7b790', { s: 0.8, rot: 0.2 });
    S(p, '#b9a98c', 'M78 66 L102 66 Q100 76 90 76 Q80 76 78 66Z', { bevel: 3 }); p.ellipse(90, 66, 12, 3, '#a8784c', { bevel: 1 }); p.limb(94, 66, 106, 54, 1, 1.2, STEEL, { bevel: 1 }); p.ellipse(86, 65.6, 1.8, 1.4, PAPER, FLAT); p.px(86, 65, INK); lines(p, '#e8e4d0', 1, [[[86, 60], [84, 56], [87, 52]], [[93, 60], [95, 56], [92, 52]]], FLAT); for (const x of [18, 112]) ring(p, x, 100, 3.6, 3.6, 2.2, IRON);
  });

  /* 9 The Humming Tombs */
  def('tellbees', 126, 122, 1.04, p => {
    local(p, 'apiary_keeper', -4, 6); for (const x of [84, 114]) p.limb(x, 104, x + (x > 99 ? 2 : -2), 119, 2.6, 2.4, WOOD, { bevel: 2 }); p.rect(76, 102, 48, 5, WOOD, { bevel: 2, tex: woodH });
    for (let i = 0; i < 7; i++) { const w = [22, 22.5, 21.5, 20, 17, 13, 8][i]; p.ellipse(100, 98 - i * 7, w, 5.4, i % 2 ? '#d9a23c' : '#c68e2e', { bevel: 4, tex: woodH }); } S(p, '#2a160c', 'M93 102 Q93 90 100 90 Q107 90 107 102Z', { bevel: 1 }); p.glow(100, 98, 0.6, '#ffb83c', 9);
    S(p, '#241c28', 'M78 82 Q100 90 122 80 L122 86 Q100 97 78 88Z', { bevel: 2, clip: true }); S(p, '#2e2432', 'M100 86 Q88 76 87 84 Q87 92 100 88 Q113 92 113 84 Q112 76 100 86Z M98 88 L92 100 L97 99 L100 90 L104 99 L108 98 L102 88Z', { bevel: 2 }); for (const [x, y, s] of [[82, 62, 1], [116, 56, -1], [96, 46, 1], [120, 92, -0.9]]) bee(p, x, y, s);
  });
  def('waggle', 116, 134, 1.02, p => {
    p.ellipse(58, 128, 50, 6, '#5c3a18', { bevel: 4, tex: rough }); S(p, TOMB, 'M28 128 L28 98 Q30 78 58 78 Q86 78 88 98 L88 128Z', { bevel: 7, tex: stone }); word(p, 'RIP', 47, 107, dark(TOMB, 0.6), 2); S(p, '#e08a1c', 'M29 98 Q31 80 58 79 Q74 79 82 87 Q80 98 76 94 Q74 88 70 92 Q68 104 65 93 Q56 88 50 92 Q48 100 44 92 Q36 92 35 102 Q32 108 29 98Z', { bevel: 3, sheen: 0.8 });
    local(p, 'apiary_bee', 2, -2); p.part('#ffd24a', g => { for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, x = 58 + Math.sin(a) * 52, y = 104 + Math.sin(a * 2) * 11; if (x > 25 && x < 91) continue; g.rect(Math.round(x), Math.round(y), 2, 2); } }, FLAT);
  });
  def('mellified', 122, 126, 1.06, p => {
    S(p, dark(TOMB, 0.3), 'M12 80 L18 34 Q22 20 61 18 Q100 20 104 34 L110 80Z', { bevel: 6, tex: stone }); local(p, 'apiary_mellified', 5, 0, [0, 0, 112, 92]); p.ellipse(61, 84, 52, 8, '#f0a02a', { bevel: 3, sheen: 0.9 });
    S(p, TOMB, 'M4 80 Q61 100 118 80 L112 122 Q61 130 10 122Z', { bevel: 7, tex: stone }); p.part(dark(TOMB, 0.3), g => { g.lineWidth = 2; g.moveTo(9, 90); g.quadraticCurveTo(61, 108, 113, 90); g.stroke(); return 'stroked'; }, ON); S(p, '#f0a02a', 'M14 82 Q40 93 74 91 Q78 104 74 107 Q70 104 69 97 Q62 95 59 100 Q58 114 53 114 Q49 110 50 98 Q40 95 36 98 Q34 107 30 105 Q28 96 22 92 Q14 90 14 82Z', { bevel: 3, sheen: 0.9 });
    p.with({ rot: 0.08, ox: 94, oy: 104 }, () => { p.rect(80, 93, 28, 26, PAPER, { bevel: 2 }); lines(p, '#6a4a2c', 1.2, [98, 103, 108, 113].map((y, i) => [[84, y], [92 + (i % 2) * 3, y]])); lines(p, RED, 1.6, [98, 103, 108].map(y => [[100, y], [104, y]])); p.ellipse(94, 94, 1.6, 1.6, IRON, FLAT); });
    p.limb(104, 72, 114, 30, 1.6, 1.8, WOOD, { bevel: 2, tex: woodV }); S(p, STEEL, 'M103 20 Q104 32 113 33 Q121 32 122 22Z', { bevel: 3, sheen: 0.7 }); p.ellipse(112, 21, 9, 3, '#f0a02a', { bevel: 1, sheen: 0.9 }); S(p, '#f0a02a', 'M106 24 L109 25 L108 40 Q106 43 105.6 38Z', { bevel: 1, sheen: 0.8 });
  });
  def('waxsaint', 114, 112, 0.92, p => {
    const wax = '#ead9a8'; p.ellipse(57, 106, 54, 5.4, wax, { bevel: 3, sheen: 0.4 }); local(p, 'apiary_effigy', 9, 0, [0, 0, 96, 90]);
    S(p, wax, 'M10 106 Q14 98 24 97 Q28 82 38 84 Q42 76 50 82 Q58 76 64 83 Q72 76 78 84 Q88 84 90 96 Q102 97 106 106 Q58 113 10 106Z', { bevel: 8, sheen: 0.5 }); for (const [x, y, h] of [[36, 86, 14], [50, 84, 19], [66, 85, 15], [80, 88, 11]]) { p.limb(x, y, x, y + h, 2.6, 3.4, wax, { bevel: 2, sheen: 0.6, light: 0.2 }); } S(p, '#4a7aa4', 'M30 101 Q56 106 84 100 L84 103 Q56 109 30 104Z', { bevel: 1, clip: true }); p.ellipse(57, 104, 2.6, 2.4, RED, { bevel: 1, sheen: 0.8 });
    candle(p, 9, 106, 5, 9); candle(p, 104, 106, 6, 14); candle(p, 95, 109, 4, 5);
  });

  /* 10 The Old Salt Mine */
  def('rockfall', 126, 112, 0.94, p => {
    p.limb(6, 108, 40, 6, 5, 5, WOOD, { bevel: 4, tex: woodV }); p.limb(30, 12, 118, 34, 5, 4.6, WOOD, { bevel: 4, tex: woodH }); p.poly([[116, 29], [126, 28], [121, 33], [126, 38], [116, 39]], '#a87a50', { bevel: 1 }); const R = [SALT, SALT2, '#c98d82', '#e4b3a6'];
    [[22, 92, 22, 18], [104, 92, 21, 18], [40, 66, 19, 16], [92, 64, 20, 17], [66, 46, 21, 16], [44, 44, 13, 11], [90, 42, 12, 10], [66, 30, 11, 8]].forEach(([x, y, a, b], i) => p.blob([[x - a, y + b * 0.4], [x - a * 0.7, y - b * 0.6], [x - a * 0.1, y - b], [x + a * 0.8, y - b * 0.7], [x + a, y + b * 0.3], [x + a * 0.5, y + b], [x - a * 0.6, y + b]], R[i % 4], { bevel: 7, tex: stone, sheen: 0.2 }));
    S(p, '#1c0c12', 'M46 80 Q46 60 64 60 Q84 60 84 82 Q82 98 64 98 Q48 98 46 80Z', { bevel: 2 }); p.glow(58, 74, 1.9, '#ffe9b0', 8); p.glow(71, 74, 1.9, '#ffe9b0', 8); [[44, 100, 19, 11], [88, 101, 20, 11], [66, 105, 12, 7]].forEach(([x, y, a, b], i) => p.blob([[x - a, y + b * 0.3], [x - a * 0.6, y - b * 0.8], [x + a * 0.3, y - b], [x + a, y], [x + a * 0.7, y + b * 0.9], [x - a * 0.7, y + b * 0.9]], R[(i + 1) % 4], { bevel: 6, tex: stone, sheen: 0.2 }));
    p.limb(66, 88, 84, 78, 5.4, 4.4, '#46586a', { bevel: 4, tex: cloth }); p.limb(84, 78, 92, 74, 3.6, 3.4, '#aebc98', { bevel: 3 }); fist(p, 95, 73, '#aebc98', 5); lines(p, '#8a7454', 1, [[[96, 76], [99, 82]]], FLAT); p.ellipse(100, 92, 12, 11, GOLD, { bevel: 3, sheen: 0.7 }); word(p, '88', 93, 88, '#5a3414', 2); p.ellipse(100, 84, 1.3, 1.3, INK, FLAT); crystal(p, 10, 109, 4, 18, -0.2, SALT); crystal(p, 118, 110, 4, 16, 0.25, SALT); crystal(p, 18, 110, 3, 11, 0.2, SALT2);
  });
  def('payday', 122, 126, 1.12, p => {
    p.rect(8, 22, 106, 102, '#6a4a38', { bevel: 5, tex: woodV }); lines(p, dark('#6a4a38', 0.4), 1.2, [24, 98].map(x => [[x, 24], [x, 122]])); p.rect(4, 14, 114, 10, '#4f362a', { bevel: 3, tex: woodH }); p.rect(26, 34, 70, 52, '#1c1214', { bevel: 1 }); p.glow(84, 46, 1, '#ffd9a0', 24);
    S(p, '#4c5660', 'M36 86 Q34 68 50 66 L72 66 Q88 68 86 86Z', { bevel: 6, tex: cloth }); p.poly([[55, 66], [67, 66], [61, 76]], PAPER, { bevel: 1 }); face(p, 61, 53, 1.02, { c: '#cbb8a4', cross: 1, brow: SALT }); S(p, SALT, 'M50 58 Q55 66 61 63 Q67 66 72 58 Q74 74 66 77 Q61 81 56 77 Q48 74 50 58Z M57 62 L65 62 L64 64 L58 64Z', { bevel: 3, tex: rough, sheen: 0.4 }); S(p, '#3f7050', 'M47 48 Q48 38 61 38 Q74 38 75 48 Q61 42 47 48Z', { bevel: 2, sheen: 0.5 }); crystal(p, 40, 72, 2.4, 11, -0.4, SALT); crystal(p, 82, 72, 2.4, 12, 0.35, SALT);
    for (let i = 0; i < 6; i++) p.limb(31 + i * 12, 35, 31 + i * 12, 85, 1.5, 1.5, STEEL, { bevel: 1, sheen: 0.6 }); p.limb(27, 47, 95, 47, 1.5, 1.5, STEEL, { bevel: 1, sheen: 0.6 }); p.part(BRASS, g => { g.lineWidth = 4; g.rect(26, 34, 70, 52); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 0.5 });
    p.poly([[14, 86], [108, 86], [118, 96], [4, 96]], '#8a6246', { bevel: 2, tex: woodH }); p.rect(4, 96, 114, 6, '#75503a', { bevel: 2 }); coins(p, 28, 90, 6); coins(p, 38, 92, 3); coins(p, 21, 92, 2); p.poly([[52, 87], [84, 87], [88, 94], [50, 94]], PAPER, { bevel: 1 }); lines(p, '#6a5a5a', 1, [[[56, 89], [80, 89]], [[55, 91.4], [74, 91.4]]]); fist(p, 90, 87, '#cbb8a4', 4); p.limb(88, 87, 81, 91, 1, 0.7, '#d9b25f', { bevel: 1 });
    lines(p, '#4a4048', 1.4, [[[44, 2], [44, 8]], [[78, 2], [78, 8]]], FLAT); p.rect(38, 5, 46, 20, PAPER, { bevel: 2 }); word(p, 'PAY', 44, 8, RED, 3); p.mirror(61, () => p.rect(68, 106, 38, 15, dark('#6a4a38', 0.2), { bevel: 3, tex: woodH })); crystal(p, 8, 124, 4, 15, -0.15, SALT); crystal(p, 115, 124, 4, 19, 0.1, SALT); crystal(p, 107, 125, 3, 10, -0.25, SALT2);
  });
  def('canary', 88, 126, 0.96, p => {
    p.limb(14, 120, 14, 10, 2.8, 2.6, WOOD, { bevel: 2, tex: woodV }); p.limb(14, 12, 54, 6, 2.6, 2.2, WOOD, { bevel: 2, tex: woodH }); p.limb(14, 32, 32, 10, 1.8, 1.8, WOOD, { bevel: 1 }); p.ellipse(16, 121, 14, 4, STONE, { bevel: 3, tex: stone }); lines(p, IRON, 1.6, [[[52, 7], [52, 22]]], FLAT); ring(p, 52, 24, 4, 4, 1.8, IRON);
    const wire = '#b8a070'; for (const u of [-1, -0.45, 0.45, 1]) p.part(dark(wire, 0.45), g => { g.lineWidth = 1.4; g.moveTo(52, 28); g.bezierCurveTo(52 + u * 20, 32, 52 + u * 30, 44, 52 + u * 29, 92); g.stroke(); return 'stroked'; }, FLAT); p.rect(20, 90, 64, 9, '#8a6246', { bevel: 3, tex: woodH }); p.ellipse(52, 90, 31, 4.6, '#d8c08a', { bevel: 2, tex: rough });
    S(p, '#d8b43c', 'M30 82 Q28 70 42 69 Q56 66 66 74 Q74 78 82 77 L80 83 Q72 89 60 88 Q40 92 30 82Z', { bevel: 7, tex: cloth }); p.ellipse(33, 78, 9.4, 8.6, '#e2c04a', { bevel: 6 }); p.poly([[25, 75], [16, 71], [25, 81]], '#e08a3c', { bevel: 2 }); S(p, '#b08e2c', 'M44 78 Q56 74 66 81 Q56 88 46 86Z', { bevel: 3, tex: woodH }); p.ellipse(30, 76, 3, 3, PAPER, FLAT); p.rect(29, 75, 2, 2, INK, FLAT); lines(p, INK, 1, [[[37, 77], [41, 75]]]);
    for (const x of [50, 59]) { lines(p, '#c8742c', 1.6, [[[x, 71], [x + 2, 58]], [[x + 2, 58], [x - 3, 54]], [[x + 2, 58], [x + 2, 52]], [[x + 2, 58], [x + 7, 54]]], FLAT); } for (const [x, y] of [[36, 62], [46, 48], [70, 64]]) p.poly([[x, y], [x + 4, y - 2], [x + 5, y + 2]], '#e2c04a', FLAT);
    for (const u of [-0.76, -0.2, 0.2, 0.76]) p.part(wire, g => { g.lineWidth = 1.5; g.moveTo(52, 28); g.bezierCurveTo(52 + u * 22, 32, 52 + u * 33, 46, 52 + u * 31, 92); g.stroke(); return 'stroked'; }, FLAT); for (const [y, r] of [[48, 22.4], [68, 28.5]]) p.part(wire, g => { g.lineWidth = 1.5; g.ellipse(52, y, r, 4, 0, 0.15, Math.PI - 0.15); g.stroke(); return 'stroked'; }, FLAT); p.rect(20, 91, 64, 8, '#8a6246', { bevel: 3, tex: woodH }); lines(p, '#d8b43c', 1.4, [[[70, 106], [74, 112]], [[62, 108], [59, 114]]], FLAT);
  });
  def('lookback', 100, 126, 1.06, p => {
    p.glow(19, 60, 0.6, '#ff7a26', 19); p.glow(82, 52, 0.6, '#ff7a26', 18); p.glowPath('#ffb45c', g => { for (const [x, y] of [[8, 58], [14, 44], [22, 34], [12, 72], [80, 38], [90, 46], [88, 62], [76, 24], [26, 20]]) g.rect(x, y, 1, 1); }); p.ellipse(50, 119, 44, 6, SALT2, { bevel: 4, tex: rough }); S(p, SALT, 'M34 50 Q50 40 66 50 Q74 62 69 80 Q76 100 82 118 Q50 126 18 118 Q24 100 31 80 Q26 62 34 50Z', { bevel: 11, tex: stone, sheen: 0.3 }); for (const [x, a] of [[34, 114], [46, 117], [58, 117], [70, 113]]) lines(p, dark(SALT2, 0.25), 1.6, [[[50 + (x - 50) * 0.35, 82], [x, a]]]); lines(p, dark(SALT2, 0.3), 1.6, [[[32, 80], [50, 84], [68, 80]]]);
    p.limb(33, 54, 27, 74, 6, 5, SALT, { bevel: 5, tex: stone }); p.limb(27, 74, 42, 82, 5, 4, SALT, { bevel: 4, tex: stone }); p.limb(67, 54, 73, 74, 6, 5, SALT, { bevel: 5, tex: stone }); p.limb(73, 74, 58, 82, 5, 4, SALT, { bevel: 4, tex: stone }); p.ellipse(50, 82, 7, 4.4, '#f4d8cc', { bevel: 3 });      // hands clasped behind her
    p.limb(50, 40, 50, 48, 6, 7, SALT, { bevel: 4 }); p.ellipse(50, 27, 14, 15.4, '#d9a89a', { bevel: 9, tex: woodV }); p.ellipse(50, 14, 8, 6.4, '#d9a89a', { bevel: 5, tex: woodV }); S(p, '#c98d82', 'M45 30 Q50 36 55 30 Q60 48 54 64 Q50 70 47 63 Q41 46 45 30Z', { bevel: 4, tex: woodH }); p.rect(45, 60, 10, 4, '#a3665e', { bevel: 1 }); lines(p, '#a3766c', 1.2, [[[38, 22], [42, 34]], [[62, 22], [58, 34]], [[50, 13], [50, 24]]]);
    lines(p, '#8a5a54', 1.4, [[[60, 58], [56, 66], [61, 72], [57, 78]], [[30, 96], [36, 102], [33, 110]]]); for (const [x, y, w, h, a] of [[14, 120, 5, 24, -0.3], [24, 122, 4, 15, -0.1], [86, 120, 5, 28, 0.25], [76, 122, 4, 16, 0.05], [94, 121, 3, 13, 0.4], [34, 50, 2.6, 11, -0.6], [67, 50, 2.6, 13, 0.55]]) crystal(p, x, y, w, h, a, '#f0cfc4');
  });

  /* 11 The Clockwork Crypt */
  def('windup', 104, 122, 0.9, p => {
    const tin = '#4f7a94'; p.limb(28, 70, 14, 64, 2.6, 2.6, BRASS, { bevel: 2, sheen: 0.6 }); ring(p, 9, 52, 7, 7.4, 4.4, BRASS, { bevel: 3, sheen: 0.7 }); ring(p, 10, 72, 7, 7.4, 4.4, BRASS, { bevel: 3, sheen: 0.7 });
    for (const x of [40, 58]) { p.limb(x, 92, x, 112, 4.6, 4, STEEL, { bevel: 3, sheen: 0.7 }); p.ellipse(x, 101, 5, 4, BRASS, { bevel: 3, sheen: 0.6 }); p.ellipse(x + (x < 50 ? -3 : 3), 116, 8, 4.4, '#7a2f35', { bevel: 3, sheen: 0.6 }); } S(p, '#3a3450', 'M32 84 L66 84 L67 97 L52 98 L49 93 L46 98 L31 97Z', { bevel: 3 });
    S(p, tin, 'M30 60 Q32 52 49 52 Q66 52 68 60 L66 88 Q49 94 32 88Z', { bevel: 8, sheen: 0.7 }); p.ellipse(49, 73, 8.4, 8.4, '#141820', { bevel: 1 }); ring(p, 49, 73, 9, 9, 2, BRASS, { bevel: 1, sheen: 0.6 }); for (let i = 0; i < 8; i++) { const a = i * 0.785; p.ellipse(49 + Math.cos(a) * 4.6, 73 + Math.sin(a) * 4.6, 1.3, 1.3, GOLD, FLAT); } p.ellipse(49, 73, 3.6, 3.6, GOLD, { bevel: 2 }); for (const [x, y] of [[36, 60], [62, 60], [36, 84], [62, 84]]) p.ellipse(x, y, 1.4, 1.4, GOLD, FLAT);
    p.limb(31, 60, 24, 74, 4.6, 4, tin, { bevel: 3, sheen: 0.6 }); p.ellipse(24, 75, 4, 4, BRASS, { bevel: 2, sheen: 0.6 }); p.limb(24, 76, 26, 88, 3.8, 3.4, STEEL, { bevel: 3, sheen: 0.7 }); fist(p, 26, 91, '#e8d8c4', 4); p.limb(67, 60, 80, 68, 4.6, 4, tin, { bevel: 3, sheen: 0.6 }); p.ellipse(81, 68, 4, 4, BRASS, { bevel: 2, sheen: 0.6 }); p.limb(82, 68, 93, 62, 3.8, 3.2, STEEL, { bevel: 3, sheen: 0.7 }); hand(p, 97, 57, '#e8d8c4', { s: 0.62, rot: 0.9 });
    face(p, 49, 34, 1.16, { c: '#ecdcc8', brow: '#7a4a2c' }); p.ellipse(41, 40, 3, 2, '#d88a80', ON); p.ellipse(57, 40, 3, 2, '#d88a80', ON); lines(p, '#8a7464', 1, [[[44, 43], [44, 48]], [[54, 43], [54, 48]], [[58, 23], [55, 28], [59, 31]]]); S(p, '#7a4a2c', 'M35 32 Q34 20 49 20 Q64 20 63 32 Q58 25 49 26 Q40 25 35 32Z', { bevel: 3, tex: woodV }); S(p, '#7a2f35', 'M35 23 Q36 10 49 10 Q62 10 63 23 Q49 18 35 23Z', { bevel: 5, tex: cloth }); p.ellipse(56, 23, 11, 2.6, dark('#7a2f35', 0.2), { bevel: 1 }); p.ellipse(49, 9.6, 2.6, 2.2, GOLD, { bevel: 1 });
    lines(p, '#d8c8a0', 1.2, [[[42, 52], [38, 62]], [[57, 52], [44, 62]]]); p.with({ rot: -0.1, ox: 40, oy: 66 }, () => { p.poly([[30, 64], [36, 60], [50, 60], [50, 71], [30, 71]], '#f0dfae', { bevel: 1 }); word(p, '6', 40, 63, RED); lines(p, '#7a6a5c', 1, [[[33, 65.5], [37, 65.5]], [[33, 68.5], [37, 68.5]]]); });
  });
  def('fastclock', 100, 132, 1.2, p => {
    const oak = '#5a3a30'; p.rect(12, 118, 76, 13, oak, { bevel: 4, tex: woodH }); p.rect(20, 60, 60, 60, oak, { bevel: 5, tex: woodV }); S(p, oak, 'M10 64 L10 26 Q14 6 50 4 Q86 6 90 26 L90 64Z', { bevel: 7, tex: woodV }); p.mirror(50, () => { p.limb(86, 30, 86, 62, 2.6, 2.6, BRASS, { bevel: 2, sheen: 0.6 }); p.ellipse(82, 8, 4.4, 4.4, BRASS, { bevel: 3, sheen: 0.6 }); }); p.ellipse(50, 3, 5, 4, BRASS, { bevel: 3, sheen: 0.6 });
    p.ellipse(50, 37, 29, 28, BRASS, { bevel: 4, sheen: 0.6 }); p.ellipse(50, 37, 25, 24, '#e8dcb8', { bevel: 3 }); lines(p, INK, 1.8, Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283 - 1.57; return [[50 + Math.cos(a) * 18.4, 37 + Math.sin(a) * 17.6], [50 + Math.cos(a) * 22, 37 + Math.sin(a) * 21]]; })); lines(p, INK, 2.6, [[[50, 37], [50, 24]]]); lines(p, INK, 1.8, [[[50, 37], [61, 21]]]); lines(p, RED, 1.2, [[[50, 40], [36, 50]]]); p.ellipse(50, 37, 2.6, 2.6, RED, { bevel: 1 });
    p.rect(32, 72, 24, 30, '#120c12', { bevel: 1 }); p.with({ x: 32, y: 72 }, () => p.poly([[0, 0], [-13, 5], [-13, 36], [0, 30]], '#754c3c', { bevel: 2, tex: woodV })); p.ellipse(22, 92, 1.6, 1.6, GOLD, FLAT); arm(p, [44, 90], [50, 96], [62, 92], 4, '#3d5a78'); p.rect(58, 87, 4, 9, PAPER, { bevel: 1 }); fist(p, 66, 91, '#c8b094', 4.4); p.ellipse(68, 85, 4.4, 4.4, GOLD, { bevel: 2, sheen: 0.9 }); p.glow(43, 80, 0.5, '#ffd48a', 8);
    p.with({ rot: 0.09, ox: 50, oy: 110 }, () => { p.rect(24, 102, 54, 19, PAPER, { bevel: 2 }); word(p, 'DO', 29, 106, INK, 2); word(p, 'NOT', 50, 107, INK, 2); S(p, GORE, 'M66 118 Q72 113 78 116 L78 121 L64 121Z M28 119 Q32 116 36 119 L35 121 L29 121Z', { bevel: 1, clip: true }); p.ellipse(27, 104.6, 1.3, 1.3, IRON, FLAT); p.ellipse(75, 104.6, 1.3, 1.3, IRON, FLAT); });
  });
  def('musicbox', 120, 132, 1.12, p => {
    const lac = '#33506a'; S(p, lac, 'M10 108 L14 22 Q18 8 60 6 Q102 8 106 22 L110 108Z', { bevel: 6, sheen: 0.4 }); S(p, '#8a3a5a', 'M18 106 L21 27 Q24 15 60 13 Q96 15 99 27 L102 106Z', { bevel: 4, tex: cloth }); lines(p, '#6c2a48', 1.4, [30, 45, 60, 75, 90].map(x => [[60 + (x - 60) * 0.94, 18], [x, 104]])); p.part(GOLD, g => { for (let y = 30; y < 100; y += 14) for (let x = 30 + (y / 14 % 2 | 0) * 8; x < 96; x += 15) { g.moveTo(x + 1.3, y); g.arc(x, y, 1.3, 0, 7); } }, ON);
    p.poly([[10, 102], [110, 102], [117, 110], [3, 110]], '#24384a', { bevel: 2 }); p.ellipse(60, 106, 34, 3.6, BRASS, { bevel: 2, sheen: 0.7 }); local(p, 'clockwork_dancer', 9, 0, [0, 0, 104, 106]); p.ellipse(55.5, 30, 3.6, 3, '#f0dcd0', FLAT); lines(p, INK, 1.4, [[[52, 30], [55, 31.6], [58.6, 30]]], FLAT); p.rect(3, 110, 114, 21, lac, { bevel: 4, sheen: 0.4 }); p.rect(9, 115, 102, 11, dark(lac, 0.25), { bevel: 2 }); for (let i = 0; i < 6; i++) S(p, GOLD, `M${16 + i * 16} 120.5 l4 -3.6 l4 3.6 l-4 3.6Z`, { bevel: 1, sheen: 0.7 }); p.limb(117, 121, 120, 121, 2, 2, BRASS, { bevel: 1 });
    p.part('#ffd0e0', g => { for (const [x, y] of [[24, 40], [98, 78], [22, 84]]) { g.moveTo(x + 2.4, y); g.ellipse(x, y, 2.4, 1.9, 0, 0, 7); g.rect(x + 1.4, y - 9, 1.3, 9); g.rect(x + 1.4, y - 9, 4, 1.8); } }, FLAT);
  });
  def('sparehands', 126, 124, 1.06, p => {
    local(p, 'clockwork_apprentice', -5, 2); p.poly([[12, 92], [106, 92], [114, 104], [4, 104]], WOOD, { bevel: 2, tex: woodH }); p.rect(4, 104, 110, 7, dark(WOOD, 0.15), { bevel: 2, tex: woodH });
    const T = [[18, '#c99a7c'], [38, BONE], [59, BRASS], [80, '#8fae88'], [100, '#7a4c3a']]; T.forEach(([x, c], i) => { hand(p, x, 84, c, { rot: [-0.14, 0.06, 0, -0.05, 0.16][i], sheen: i === 2 ? 0.7 : 0 }); if (i === 0) p.rect(x - 2.4, 92, 5.4, 3, GORE, FLAT); if (i === 3) p.ellipse(x + 1.8, 78, 1.7, 1.3, GOLD, FLAT); }); p.poly([[8, 95], [110, 95], [113, 101], [5, 101]], '#5a2a34', { bevel: 1, clip: true });
    T.forEach(([x], i) => { lines(p, '#d8c8a0', 1, [[[x, 98], [x + 1, 105]]], FLAT); p.with({ rot: (i % 2 ? -1 : 1) * 0.08, ox: x, oy: 108 }, () => { p.rect(x - 7, 104, 14, 9, '#f0dfae', { bevel: 1 }); lines(p, '#7a6a5c', 1, [[[x - 4, 107], [x + 4, 107]], [[x - 4, 110], [x + 1 + i % 3, 110]]]); }); });
  });

  /* 12 The Buried Theatre */
  def('audition', 126, 112, 0.94, p => {
    const ruff = (x, y, w) => { for (let i = -3; i <= 3; i++) p.ellipse(x + i * w / 3.4, y + 2 - Math.abs(i) * 0.6, 4.4, 5.4, PAPER, { bevel: 3 }); }; const bust = (x, y, c) => S(p, c, `M${x - 19} 80 Q${x - 20} ${y + 22} ${x - 6} ${y + 17} L${x + 6} ${y + 17} Q${x + 20} ${y + 22} ${x + 19} 80Z`, { bevel: 7, tex: cloth });
    bust(24, 34, '#3d4a6a'); bust(102, 34, '#4f5a3c'); bust(63, 28, '#7a2236'); ruff(24, 50, 11); ruff(102, 50, 11); ruff(63, 45, 13); skull(p, 24, 35, 0.98, { c: OLD, rot: -0.06 }); skull(p, 102, 35, 0.98, { c: OLD, rot: 0.08 }); skull(p, 63, 27, 1.12, { open: 2, eyes: '#ffd35c' });
    ring(p, 19.6, 35, 4.4, 4.4, 1.4, GOLD, FLAT); ring(p, 28.8, 35, 4.4, 4.4, 1.4, GOLD, FLAT); S(p, '#24304e', 'M46 17 Q46 6 62 6 Q82 4 82 16 Q64 12 46 17Z', { bevel: 4, tex: cloth }); S(p, '#d8e4ea', 'M76 12 Q90 -4 98 6 Q90 8 80 15Z', { bevel: 2, tex: woodV }); S(p, '#5c2a3a', 'M88 27 Q90 18 102 18 Q114 18 116 27 Q102 22 88 27Z', { bevel: 4, tex: cloth }); p.ellipse(102, 17.4, 2.6, 2.4, GOLD, { bevel: 1 });
    p.poly([[10, 74], [116, 74], [124, 83], [2, 83]], '#9c1f34', { bevel: 2 }); S(p, '#8a1a2e', 'M2 83 L124 83 L122 108 Q112 112 104 107 Q94 112 84 107 Q74 112 63 107 Q52 112 42 107 Q32 112 22 107 Q12 112 4 108Z', { bevel: 5, tex: cloth }); p.part(GOLD, g => { for (let i = 0; i < 12; i++) { g.moveTo(3 + i * 10, 84); g.quadraticCurveTo(8 + i * 10, 93, 13 + i * 10, 84); } }, { bevel: 1, clip: true, sheen: 0.5 });
    for (const [x, r] of [[24, -0.1], [66, 0.06], [100, 0.12]]) p.with({ rot: r, ox: x, oy: 78 }, () => { p.poly([[x - 9, 75], [x + 8, 75], [x + 10, 82], [x - 10, 82]], PAPER, { bevel: 1 }); lines(p, '#6a5a5a', 1, [[[x - 6, 77.4], [x + 5, 77.4]], [[x - 7, 79.8], [x + 2, 79.8]]]); }); lines(p, RED, 1.6, [[[95, 76], [103, 81]], [[103, 76], [95, 81]]]); claw(p, 41, 74, 1, OLD); claw(p, 85, 74, -1, OLD); candle(p, 48, 80, 5, 13); S(p, BRASS, 'M111 80 Q111 71 116 71 Q121 71 121 80Z', { bevel: 2, sheen: 0.7 }); p.ellipse(116, 70, 1.6, 1.6, BRASS, { bevel: 1 });
  });
  def('curtain', 126, 132, 1.2, p => {
    p.rect(20, 12, 86, 118, '#170b18', FLAT); p.part('#ffecb8', g => { g.moveTo(60, 14); g.lineTo(72, 14); g.lineTo(98, 122); g.lineTo(34, 122); }, { bevel: 0, edge: false, alpha: 0.13 }); p.rect(2, 118, 122, 13, '#9a6a3e', { bevel: 3, tex: woodH }); lines(p, '#6a4424', 1, [24, 48, 74, 100].map(x => [[x, 120], [x + (x - 63) * 0.14, 130]])); const drape = d => { S(p, '#a3203a', 'M84 8 Q88 60 78 92 Q92 96 94 122 L126 124 L126 8Z', { bevel: 8, tex: cloth }); lines(p, '#64122a', 2, [[[94, 14], [96, 60], [90, 90]], [[104, 14], [106, 64], [100, 118]], [[115, 14], [116, 118]]]); lines(p, '#d0485c', 1.4, [[[99, 16], [101, 62], [96, 104]], [[110, 16], [111, 116]]]); S(p, GOLD, 'M77 90 Q94 94 126 82 L126 87 Q94 100 78 95Z', { bevel: 2, sheen: 0.6 }); }; p.mirror(63, drape);
    S(p, '#8a1a2e', 'M0 0 L126 0 L126 17 Q115 27 105 18 Q94 29 84 18 Q73 29 63 18 Q52 29 42 18 Q31 29 21 18 Q10 27 0 17Z', { bevel: 5, tex: cloth }); p.part(GOLD, g => { g.lineWidth = 2.4; g.moveTo(0, 16); for (let i = 0; i < 6; i++) g.quadraticCurveTo(10.5 + i * 21, 28, 21 + i * 21, 17); g.stroke(); return 'stroked'; }, { bevel: 1, sheen: 0.5 });
    const blk = '#3a3448'; S(p, blk, 'M46 66 Q62 56 78 66 Q82 84 79 96 L84 124 Q62 130 40 124 L45 96 Q42 84 46 66Z', { bevel: 8, tex: cloth }); lines(p, '#221d2c', 1.4, [[[54, 98], [50, 122]], [[70, 98], [73, 122]]]); p.part('#d8a840', g => g.rect(42, 91, 42, 3), ON); lines(p, '#c8c0a8', 1, [[[72, 94], [74, 104]]]); p.ellipse(74, 106, 2.4, 2.4, IRON, { bevel: 1 }); p.poly([[54, 62], [70, 62], [62, 74]], PAPER, { bevel: 1 });
    face(p, 62, 46, 1.04, { c: '#d0a88c', cross: 1, look: 0.7 }); S(p, '#8a8494', 'M49 46 Q46 30 62 30 Q78 30 75 46 Q72 36 62 37 Q52 36 49 46Z', { bevel: 3, tex: woodV }); p.ellipse(62, 28, 7, 5.6, '#8a8494', { bevel: 4, tex: woodV }); p.limb(55, 26, 70, 23, 0.9, 0.9, GOLD, { bevel: 1 }); arm(p, [47, 70], [34, 82], [44, 92], 5, blk); p.with({ rot: -0.16, ox: 48, oy: 92 }, () => { p.rect(40, 84, 20, 16, '#5a2a34', { bevel: 2 }); p.rect(42, 86, 16, 12, PAPER, { bevel: 1 }); lines(p, '#6a5a5a', 1, [[[45, 89], [55, 89]], [[45, 92], [53, 92]], [[45, 95], [55, 95]]]); }); fist(p, 42, 94, '#d0a88c', 4); arm(p, [77, 70], [90, 80], [94, 66], 5, blk); candle(p, 94, 62, 5, 10); fist(p, 94, 64, '#d0a88c', 4.2);
  });
  def('panto', 126, 112, 0.94, p => {
    local(p, 'theatre_horse', -13, 0, [0, 0, 74, 97]); local(p, 'theatre_horse', -13, 0, [0, 97, 69, 112]); local(p, 'theatre_horse', -2, 0, [74, 0, 128, 97]); local(p, 'theatre_horse', -2, 0, [69, 97, 128, 112]);
    S(p, '#e8dcc4', 'M59 50 Q64 47 65 53 Q69 56 65 61 Q68 66 63 70 Q59 72 58 66Z', { bevel: 3 }); S(p, '#e8dcc4', 'M75 52 Q69 52 70 58 Q66 62 70 67 Q70 73 76 72Z', { bevel: 3 }); lines(p, RED, 1, [[[61, 52], [66, 55]], [[62, 60], [68, 60], [71, 63]], [[62, 68], [66, 71], [65, 76]]], FLAT);
    p.with({ rot: 0.12, ox: 104, oy: 24 }, () => { S(p, PAPER, 'M84 8 Q84 4 90 4 L118 4 Q124 4 124 9 L124 24 Q124 29 118 29 L100 29 L94 37 L93 29 L90 29 Q84 29 84 24Z', { bevel: 2 }); word(p, 'NO', 93, 11, RED, 3); });
  });
  def('prompter', 122, 98, 0.8, p => {
    p.poly([[14, 70], [108, 70], [121, 96], [1, 96]], '#9a6a3e', { bevel: 3, tex: woodH }); lines(p, '#6a4424', 1.2, [[[34, 71], [26, 95]], [[88, 71], [96, 95]]]); S(p, '#7a5030', 'M24 82 Q22 14 61 10 Q100 14 98 82Z', { bevel: 10, tex: woodH }); p.part(GOLD, g => { g.lineWidth = 3; g.moveTo(28, 82); g.quadraticCurveTo(27, 20, 61, 17); g.quadraticCurveTo(95, 20, 94, 82); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 0.6, clip: true }); S(p, '#1c0f16', 'M34 82 Q33 28 61 25 Q89 28 88 82Z', { bevel: 2 }); lines(p, '#5a3a22', 1.4, [[[46, 13], [42, 20]], [[61, 10], [61, 17]], [[76, 13], [80, 20]]]);
    p.glow(61, 64, 0.5, '#ffecb8', 26); S(p, '#4a3a58', 'M40 82 Q40 66 54 64 L68 64 Q82 66 82 82Z', { bevel: 5, tex: cloth }); face(p, 61, 50, 1.1, { c: '#d4b494', grin: 1, brow: '#d8d4c8' }); S(p, '#d8d4c8', 'M48 46 Q45 36 52 36 L50 45Z M74 46 Q77 36 70 36 L72 45Z', { bevel: 2 }); ring(p, 55.6, 50, 4.4, 4.2, 1.3, GOLD, FLAT); ring(p, 66.4, 50, 4.4, 4.2, 1.3, GOLD, FLAT);
    openBook(p, 61, 77, 1.05, '#5a2a34'); lines(p, RED, 1.2, [[[45, 75], [55, 78]], [[68, 76], [76, 74]]]); fist(p, 40, 78, '#d4b494', 4); fist(p, 82, 78, '#d4b494', 4);
    for (const x of [12, 110]) { S(p, BRASS, `M${x - 9} 94 Q${x - 11} 74 ${x} 73 Q${x + 11} 74 ${x + 9} 94Z`, { bevel: 4, sheen: 0.6 }); p.glowPath('#ffe9a8', g => g.ellipse(x, 87, 4.4, 6.6, 0, 0, 7)); p.glow(x, 86, 2, '#fff6d0', 15); }
  });

  /* 13 The Drowned Library */
  def('lending', 124, 126, 1.1, p => {
    tome(p, 4, 66, 24, 7, '#5a3042'); tome(p, 6, 59, 22, 7, '#35586a'); tome(p, 3, 52, 23, 7, '#7a5a2c'); local(p, 'library_scribe', 4, -4, [0, 0, 116, 82]); const top = 74; p.ellipse(62, top + 1, 50, 6, '#1b2650', { bevel: 2, sheen: 0.9 }); lines(p, '#6a86d8', 1.3, [[[36, 75], [50, 77]], [[74, 77], [88, 75]]]);
    p.poly([[4, top + 2], [14, top + 2], [16, top + 8], [108, top + 8], [110, top + 2], [120, top + 2], [122, top + 13], [2, top + 13]], '#7a5236', { bevel: 2, tex: woodH }); p.rect(6, 87, 112, 38, '#5c3a26', { bevel: 5, tex: woodH }); p.mirror(62, () => p.rect(68, 92, 42, 27, dark('#5c3a26', 0.25), { bevel: 3, tex: woodH })); S(p, '#1b2650', 'M42 82 L60 82 Q61 92 58 97 Q59 108 55 110 Q52 106 53 98 Q49 93 48 104 Q45 108 44 100 Q41 92 42 82Z M80 82 L88 82 Q89 96 85 102 Q81 98 81 92Z', { bevel: 2, sheen: 0.8 });
    openBook(p, 82, 78, 0.8, '#7a3a40'); p.rect(26, 72, 12, 5, RED, { bevel: 1 }); p.limb(32, 72, 32, 64, 2.4, 3, WOOD, { bevel: 2 }); p.rect(102, 74, 12, 4, BRASS, { bevel: 1 }); p.limb(108, 74, 108, 60, 1.4, 1.4, BRASS, { bevel: 1 }); S(p, '#3f8a62', 'M97 61 Q99 50 108 50 Q117 50 119 61Z', { bevel: 3, sheen: 0.6 }); p.glowPath('#c8ffd8', g => g.ellipse(108, 62, 7, 1.8, 0, 0, 7)); p.glow(108, 64, 0.5, '#74f0a0', 16);
  });
  def('fines', 126, 128, 1.12, p => {
    local(p, 'library_catalogue', -5, 0); const oak = '#6a4630'; p.poly([[38, 90], [88, 90], [98, 104], [28, 104]], '#1c1010', { bevel: 1 }); p.poly([[38, 90], [41, 90], [33, 104], [28, 104]], oak, { bevel: 1 }); p.poly([[85, 90], [88, 90], [98, 104], [93, 104]], oak, { bevel: 1 }); for (let i = 0; i < 5; i++) p.poly([[42 - i, 91 + i * 2.4], [84 + i, 91 + i * 2.4], [85 + i, 98 + i * 2], [41 - i, 98 + i * 2]], i % 2 ? '#e2d6ba' : '#cdbf9e', { bevel: 1 });
    p.with({ rot: -0.08, ox: 63, oy: 88 }, () => { p.rect(45, 72, 36, 27, PAPER, { bevel: 2 }); word(p, 'YOU', 49, 76, INK, 2); lines(p, RED, 1.6, [[[49, 91], [76, 91]], [[49, 94.6], [68, 94.6]]]); }); p.rect(26, 103, 74, 17, oak, { bevel: 4, tex: woodH, light: 0.1 }); p.rect(50, 106, 26, 7, PAPER, { bevel: 1 }); lines(p, '#6a5a5a', 1, [[[54, 109.5], [71, 109.5]]]); p.ellipse(63, 116.6, 4, 2.4, BRASS, { bevel: 2, sheen: 0.7 });
  });
  def('spoiler', 126, 126, 1.04, p => {
    tome(p, 14, 112, 98, 13, '#5a3042'); tome(p, 24, 101, 84, 12, '#35586a'); p.rect(8, 119, 10, 6, '#7a5a2c', { bevel: 2 }); local(p, 'library_bookworm', 5, 1); p.with({ y: 5 }, () => { S(p, PAPER, 'M40 50 Q58 60 76 49 L80 56 Q66 62 64 66 L58 82 L50 66 Q46 60 38 57Z', { bevel: 3, tex: cloth }); p.part(RED, g => { for (const [x, y] of [[46, 56], [54, 59], [62, 60], [70, 56], [55, 67], [60, 72], [58, 65]]) g.rect(x, y, 3, 3); }, ON); }); for (const [x, y, r] of [[20, 58, 0.5], [104, 40, -0.4], [98, 70, 0.9], [26, 30, -0.7]]) p.with({ x, y, rot: r }, () => { p.poly([[-5, -4], [4, -5], [5, 3], [1, 2], [-1, 5], [-5, 4]], PAPER, { bevel: 1 }); lines(p, '#6a5a5a', 1, [[[-3, -2], [2, -2.4]], [[-3, 0.6], [1, 0.4]]]); });
  });
  def('silence', 126, 120, 1.02, p => {
    p.limb(63, 66, 63, 22, 2, 2, WOOD, { bevel: 2 }); p.rect(27, 3, 72, 22, '#7a5236', { bevel: 3, tex: woodH }); p.rect(30, 6, 66, 16, PAPER, { bevel: 1 }); word(p, 'SILENCE', 35, 9, INK, 2); const read = (x, y, c, hair, o) => { S(p, c, `M${x - 17} 90 Q${x - 18} ${y + 20} ${x - 6} ${y + 15} L${x + 6} ${y + 15} Q${x + 18} ${y + 20} ${x + 17} 90Z`, { bevel: 7, tex: cloth }); face(p, x, y, 1, Object.assign({ c: DROWNED }, o)); S(p, hair, `M${x - 13} ${y + 14} Q${x - 17} ${y - 14} ${x} ${y - 16} Q${x + 17} ${y - 14} ${x + 13} ${y + 14} Q${x + 9} ${y + 8} ${x + 10} ${y - 3} Q${x + 5} ${y - 10} ${x - 2} ${y - 7} Q${x - 9} ${y - 7} ${x - 10} ${y} Q${x - 9} ${y + 8} ${x - 13} ${y + 14}Z`, { bevel: 3, tex: woodV, sheen: 0.4 }); };
    read(24, 52, '#46505c', '#2f4a40', { shut: 1, rot: 0.08 }); read(102, 52, '#5a3a4a', '#4a4030', { shut: 1, rot: -0.08 }); read(63, 47, '#3d5a50', '#26343c', { look: 0.4, up: -0.5, cross: 1 }); p.poly([[8, 82], [118, 82], [125, 93], [1, 93]], '#7a5236', { bevel: 2, tex: woodH }); p.rect(1, 93, 124, 6, '#5c3a26', { bevel: 2 }); for (const x of [10, 116]) p.rect(x - 4, 99, 8, 20, '#4a2e20', { bevel: 3, tex: woodV });
    openBook(p, 24, 86, 0.8, '#7a3a40'); openBook(p, 63, 87, 0.9, '#35586a'); openBook(p, 102, 86, 0.8, '#5a5a2c'); for (const [x, y] of [[8, 84], [40, 85], [46, 86], [80, 86], [87, 85], [118, 84]]) p.ellipse(x, y, 4, 2.8, DROWNED, { bevel: 2 }); S(p, '#1f5a58', 'M14 119 Q30 110 62 113 Q100 109 112 119Z', { bevel: 1, sheen: 0.7 }); p.part('#8fd8c8', g => { for (const [x, y, h] of [[30, 99, 6], [58, 99, 9], [96, 99, 5], [74, 99, 7]]) { g.moveTo(x + 1.3, y + h); g.ellipse(x, y + h, 1.3, 2.4, 0, 0, 7); } }, FLAT);
    for (const [x, y, r] of [[38, 34, 2], [42, 28, 1.4], [84, 36, 1.8]]) ring(p, x, y, r, r, 1, '#8fd8c8', FLAT);
  });

  /* ---------- the same doors as before, with more behind them ---------- */
  const was = { get: A.get, has: A.has, ids: A.ids }, cache = {};
  A.has = id => !!DEFS[id] || was.has(id);
  A.ids = () => was.ids().concat(Object.keys(DEFS));
  A.get = (id, frame, flame) => { const d = DEFS[id]; return d ? cache[id] || (cache[id] = Object.assign(K.draw(d.w, d.h, d.draw), { scale: d.scale, lift: 0, frames: 1 })) : was.get(id, frame, flame); };
})(typeof window !== 'undefined' ? window : globalThis);
