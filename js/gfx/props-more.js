/* Marrowdeep props, second load: furniture for biomes 8 to 13. Same contract as props.js, which it extends in place.
   MD.PropLights is merged into the renderer's PROP_LIGHT table: z, radius, strength, colour, flicker. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props; if (!K || !Old) return;
  const n1 = K.noise(15), n2 = K.noise(61), PI = Math.PI;
  const stone = (x, y) => n1(x >> 1, y >> 1) * 0.6 + n2(x, y) * 0.3, rough = (x, y) => n1(x, y) * 0.7, woodV = (x, y) => n2(x, y >> 3) * 0.75, woodH = (x, y) => n2(x >> 3, y) * 0.75, cloth = (x, y) => n1(x, y) * 0.25;
  const DARK = '#1d1219', BONE = '#e4d8bc', IRON = '#5d5b66', WOOD = '#6f4c34', BRASS = '#c8923e', HONEY = '#ff9c14', SALT = '#e8b8aa';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, CLIP = { bevel: 0, edge: false, dither: 0, clip: true }, darker = (c, t) => K.mix(c, '#140b16', t), opt = (a, b) => Object.assign({}, a, b);
  const strokes = (p, lines, w, c, o) => p.part(c, g => { g.lineWidth = w; for (const l of lines) l.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); return 'stroked'; }, opt(FLAT, o));
  const dots = (p, l, c, o) => p.part(c, g => { for (const d of l) { g.moveTo(d[0] + d[2], d[1]); g.ellipse(d[0], d[1], d[2], d[3] || d[2], 0, 0, 7); } }, opt(FLAT, o));
  const ring = (p, x, y, rx, ry, w, c, o) => p.part(c, g => { g.lineWidth = w; g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); return 'stroked'; }, o || { bevel: 2 });
  const slab = (p, x, y, w, h, c, o) => p.rect(x, y, w, h, c, opt({ bevel: 2, tex: rough }, o));
  function skull(p, x, y, s, o) {
    o = o || {}; p.with({ x, y, sx: s * (o.flip ? -1 : 1), sy: s, rot: o.rot || 0 }, () => {
      p.blob([[0, -11], [8, -9], [11, -1], [8, 5], [5, 10], [-5, 10], [-8, 5], [-11, -1], [-8, -9]], o.color || BONE, { bevel: 7 * s }); p.ellipse(-4.4, 1, 3, 3.3, DARK, { bevel: 1, edge: false }); p.ellipse(4.4, 1, 3, 3.3, DARK, { bevel: 1, edge: false }); p.poly([[0, 3.6], [1.8, 7], [-1.8, 7]], DARK, FLAT);
      for (const u of [-3, 0, 3]) p.line([[u, 8.4], [u, 11]], 1, DARK); if (o.eyes) { p.glow(-4.4, 1.2, 1.4, o.eyes, 5); p.glow(4.4, 1.2, 1.4, o.eyes, 5); }
    });
  }
  function cog(p, x, y, r, n, c, a0, o) {
    o = o || {}; const sq = o.sq || 1; p.with({ x, y, sx: sq }, () => {
      p.part(c, g => { for (let i = 0; i < n * 4; i++) { const a = a0 + i / (n * 4) * 2 * PI, k = (i % 4) < 2 ? r + r * 0.16 + 1 : r - 0.6; const q = [Math.cos(a) * k, Math.sin(a) * k]; i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.closePath(); }, { bevel: 3, sheen: 0.8, tex: rough, dark: o.dark || 0 });
      ring(p, 0, 0, r * 0.62, r * 0.62, r * 0.32, darker(c, 0.62), CLIP); p.part(c, g => { g.lineWidth = r * 0.17 + 1; for (let i = 0; i < 5; i++) { const a = a0 + i / 5 * 2 * PI; g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); } g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 0.6, dark: o.dark || 0 });
      p.ellipse(0, 0, r * 0.26 + 1, r * 0.26 + 1, c, { bevel: 3, sheen: 1 }); p.ellipse(0, 0, r * 0.1 + 0.6, r * 0.1 + 0.6, DARK, FLAT);
    });
  }
  function flame(p, x, y, w, h, c, ph) {
    const s = Math.sin(ph * 1.7) * w * 0.25, H = h * (1 + Math.sin(ph * 2.9 + 1) * 0.1), t = (ww, hh, col) => p.glowPath(col, g => { g.moveTo(x - ww * 0.3, y); g.bezierCurveTo(x - ww * 0.75, y - hh * 0.35, x - ww * 0.2 + s * 0.3, y - hh * 0.6, x + s, y - hh); g.bezierCurveTo(x + ww * 0.2 + s * 0.5, y - hh * 0.6, x + ww * 0.75, y - hh * 0.35, x + ww * 0.3, y); g.closePath(); });
    p.glow(x, y - H * 0.35, 0.5, c, Math.max(w, h) * 0.8); t(w, H, c); t(w * 0.5, H * 0.55, K.mix(c, '#fffbe8', 0.72));
  }
  const drip = (p, x, y, l, w, c) => { p.limb(x, y, x, y + l, w, w * 0.7, c || HONEY, { bevel: 2, sheen: 1 }); p.ellipse(x, y + l, w * 1.25, w * 1.6, c || HONEY, { bevel: 2, sheen: 1, edge: false }); };

  const DEFS = {}; const def = (id, o, ...draws) => { DEFS[id] = draws.map(d => (typeof d === 'function' ? Object.assign({}, o, { draw: d }) : Object.assign({}, o, d))); };

  /* ---------- Pest House ---------- */
  const frameBed = (p, c) => { p.limb(7, 26, 7, 74, 2.4, 2.4, c, { bevel: 2, sheen: 0.4 }); p.limb(103, 40, 103, 76, 2.4, 2.4, c, { bevel: 2, sheen: 0.4 }); p.limb(7, 60, 103, 62, 2.2, 2.2, darker(c, 0.2), { bevel: 2 }); for (const x of [16, 24]) p.limb(7 + (x - 16) * 0.2, 28 + (x - 16), 7, 60, 1.2, 1.2, c, { bevel: 1 }); p.ellipse(7, 25, 3.4, 3.4, c, { bevel: 2, sheen: 0.8 }); p.ellipse(103, 39, 3.2, 3.2, c, { bevel: 2, sheen: 0.8 }); };
  def('sickbed', { w: 112, h: 80, scale: 0.66 }, p => {
    // occupied, in the sense that a seat on a train is occupied by a coat
    frameBed(p, '#a7a69a'); p.poly([[9, 48], [100, 50], [102, 62], [8, 61]], '#cfc7a4', { bevel: 4, tex: cloth }); p.blob([[10, 48], [14, 39], [30, 38], [34, 47], [24, 51]], '#e6dfc4', { bevel: 5, tex: cloth }); skull(p, 25, 38, 0.92, { rot: -0.7, color: '#cdbf9a' });
    p.blob([[33, 50], [40, 37], [56, 33], [72, 38], [84, 32], [94, 42], [104, 52], [104, 66], [92, 72], [60, 69], [36, 70]], '#6f8f78', { bevel: 8, tex: cloth }); strokes(p, [[[46, 40], [50, 66]], [[62, 37], [60, 66]], [[80, 40], [86, 68]]], 1.4, '#3f5a4a', CLIP); p.blob([[34, 48], [44, 40], [48, 44], [46, 56], [36, 56]], '#d9d2b4', { bevel: 3 });
    p.tube([[56, 40], [58, 58], [54, 72]], 3, 2.4, '#b9ab88', { bevel: 3 }); for (const k of [-3, 0, 3]) p.limb(54 + k * 0.6, 71, 54 + k, 77, 1.2, 0.9, '#b9ab88', { bevel: 1 }); dots(p, [[72, 52, 5, 3.4], [78, 58, 2.4], [68, 60, 1.6]], '#7d2c26', CLIP); p.poly([[96, 56], [106, 54], [107, 64], [97, 66]], '#e8e2cc', { bevel: 1 }); strokes(p, [[[98, 59], [105, 57]], [[98, 62], [104, 61]]], 1, '#6a5a44', CLIP);
  }, p => {
    // stripped, stained, and with the straps left on
    frameBed(p, '#a7a69a'); p.poly([[9, 46], [100, 48], [102, 61], [8, 60]], '#c4b88c', { bevel: 5, tex: cloth }); strokes(p, [[[20, 47], [19, 60]], [[36, 47], [35, 60]], [[52, 48], [52, 60]], [[68, 48], [68, 60]], [[84, 48], [85, 60]]], 2, '#7f94a2', CLIP);
    p.blob([[40, 49], [54, 47], [70, 50], [66, 57], [48, 58]], '#8a4a2c', opt(CLIP, { alpha: 0.75 })); for (const x of [30, 74]) { p.poly([[x, 45], [x + 7, 45], [x + 9, 64], [x + 2, 72], [x - 2, 71], [x + 2, 62]], '#5f3c26', { bevel: 2 }); p.rect(x + 1, 50, 7, 6, BRASS, { bevel: 1, sheen: 0.8 }); p.rect(x + 3, 52, 3, 2, DARK, FLAT); } p.blob([[10, 47], [14, 38], [28, 38], [31, 46], [22, 50]], '#ddd4b2', { bevel: 5, tex: cloth }); dots(p, [[20, 43, 4, 2]], '#8a4a2c', opt(CLIP, { alpha: 0.6 }));
  });
  def('screen', { w: 96, h: 112, scale: 0.94 }, p => {
    const pane = (x, w, y, sk, l) => { p.poly([[x, y], [x + w, y + sk], [x + w, 100 + sk], [x, 100]], '#c9c6a8', { bevel: 5, tex: (a, b) => Math.sin(a * 0.9) * 0.22 + n1(a, b) * 0.15, light: l }); };
    for (const x of [6, 34, 62, 90]) { p.limb(x, 9, x, 106, 2, 2, '#8f9a94', { bevel: 2, sheen: 0.6 }); p.ellipse(x, 107, 3, 2.4, '#3a3a3e', { bevel: 1 }); p.ellipse(x, 7, 2.6, 2.6, '#8f9a94', { bevel: 2, sheen: 0.8 }); }
    pane(8, 24, 13, 0, 0.1); pane(36, 24, 13, 0, -0.1); pane(64, 24, 13, 0, 0.05);
    // the shape on the other side has far too many fingers
    p.blob([[42, 98], [40, 64], [44, 46], [48, 36], [54, 38], [57, 52], [58, 98]], '#7c8466', opt(CLIP, { bevel: 4, alpha: 0.55 })); strokes(p, [[[46, 60], [38, 48], [37, 36]], [[46, 60], [41, 44], [42, 33]], [[56, 60], [70, 50], [74, 34]], [[56, 60], [72, 54], [80, 42]], [[56, 60], [70, 57], [82, 52]]], 2, '#7c8466', opt(CLIP, { alpha: 0.6 }));
    p.blob([[66, 74], [74, 70], [80, 78], [76, 90], [68, 92]], '#8c2c28', opt(CLIP, { alpha: 0.85 })); strokes(p, [[[70, 90], [70, 100]], [[75, 88], [76, 97]]], 1.6, '#8c2c28', CLIP); strokes(p, [[[8, 12], [32, 12]], [[36, 12], [60, 12]], [[64, 12], [88, 12]]], 2.4, '#8f9a94', { bevel: 1 });
  });
  def('leechjar', { w: 72, h: 84, scale: 0.56 }, p => {
    // three legs of a table and a week's supply
    p.poly([[8, 60], [64, 60], [66, 66], [6, 66]], '#7a5a3a', { bevel: 2, tex: woodH }); for (const x of [12, 58]) p.poly([[x, 66], [x + 5, 66], [x + (x < 30 ? 1 : 7), 83], [x + (x < 30 ? -2 : 4), 83]], '#5f4430', { bevel: 2, tex: woodV });
    const jar = (x, y, w, h, c) => { p.poly([[x - w, y], [x - w, y - h + 5], [x - w * 0.6, y - h], [x + w * 0.6, y - h], [x + w, y - h + 5], [x + w, y]], c, { bevel: 5, sheen: 0.8, alpha: 1 }); p.rect(x - w * 0.62, y - h - 4, w * 1.24, 5, '#d8d0b0', { bevel: 1 }); p.line([[x - w + 2.6, y - h + 7], [x - w + 2.6, y - 5]], 1.4, '#e8fff0'); };
    jar(22, 60, 12, 34, '#5c9470'); p.tube([[17, 56], [24, 50], [17, 44], [24, 38]], 3, 1.6, '#3a1c24', { bevel: 2, sheen: 0.6 }); p.tube([[28, 57], [29, 48], [27, 43]], 2.4, 1.2, '#5a2430', { bevel: 2, sheen: 0.6 }); p.poly([[14, 46], [30, 46], [30, 52], [14, 52]], '#e6dfc4', { bevel: 1, alpha: 0.9 }); strokes(p, [[[16, 48.5], [27, 48.5]], [[16, 50.5], [24, 50.5]]], 1, '#5a4634', CLIP);
    jar(46, 60, 9, 24, '#a8b060'); p.ellipse(46, 50, 5.6, 5.6, '#efe6cc', { bevel: 4, sheen: 0.7 }); p.ellipse(44.6, 50, 2.4, 2.6, '#4a7a6a', FLAT); p.ellipse(44.2, 50, 1.1, 1.4, DARK, FLAT); p.tube([[62, 59], [58, 62], [60, 70], [57, 75]], 2.6, 1.4, '#5a2430', { bevel: 2, sheen: 0.8 });
  }, { w: 48, h: 116, scale: 0.98, draw(p) {
    // a drip on a stand. It is not water and it is running the wrong way
    p.mirror(24, () => p.tube([[24, 98], [14, 105], [7, 112]], 2.4, 2, IRON)); p.limb(24, 12, 24, 106, 1.8, 2.4, '#8f9a94', { bevel: 2, sheen: 0.6 }); p.tube([[10, 16], [16, 10], [24, 12], [32, 10], [38, 16]], 1.8, 1.6, '#8f9a94', { bevel: 1, sheen: 0.6 });
    p.blob([[4, 20], [10, 16], [17, 20], [18, 38], [11, 45], [3, 38]], '#8c2c30', { bevel: 5, sheen: 0.9 }); p.poly([[5, 26], [15, 26], [15, 33], [5, 33]], '#e6dfc4', { bevel: 1 }); p.line([[7, 29.5], [13, 29.5]], 1, '#5a4634'); p.blob([[33, 20], [38, 16], [44, 20], [45, 34], [39, 40], [32, 34]], '#b0b858', { bevel: 5, sheen: 0.9 });
    p.tube([[11, 45], [12, 62], [22, 74], [14, 90], [22, 101], [34, 104]], 1.2, 1.2, '#a8483c', { bevel: 1 }); p.tube([[39, 40], [38, 58], [28, 66], [32, 84]], 1.1, 1, '#c8cc80', { bevel: 1 }); p.ellipse(38, 106, 8, 3.4, '#7a2028', { bevel: 2, sheen: 1 });
  } });

  /* ---------- Humming Tombs ---------- */
  const bee = (p, x, y, s, f) => { p.ellipse(x - 1.5 * s, y - 2.6 * s, 2.4 * s, 1.4 * s, '#f2ecd0', { bevel: 1, rot: f ? 0.6 : -0.2 }); p.ellipse(x, y, 2.6 * s, 1.8 * s, '#e8b020', { bevel: 1 }); p.rect(x - 0.4 * s, y - 1.8 * s, 1 * s, 3.4 * s, '#2a1810', CLIP); };
  def('hive', { w: 84, h: 92, scale: 0.78, n: 2 }, (p, f) => {
    // a skep: straw rope wound round and round a stool made of somebody
    for (const [x, d] of [[18, -4], [62, 4]]) { p.limb(x, 74, x + d, 90, 3, 2.6, BONE, { bevel: 2 }); p.ellipse(x + d, 90, 4, 2, BONE, { bevel: 1 }); } p.poly([[8, 68], [76, 68], [78, 76], [6, 76]], '#7a5530', { bevel: 3, tex: woodH });
    const C = '#d8a848'; for (let i = 0; i < 9; i++) { const y = 66 - i * 6.4, w = 30 * Math.sqrt(1 - Math.pow(i / 9, 1.9)); p.limb(42 - w, y, 42 + w, y, 4, 4, C, { bevel: 4, tex: (x, yy) => (((x + (yy >> 1)) % 5) < 1 ? -0.7 : n1(x, yy) * 0.3) }); } p.limb(42, 14, 42, 8, 3, 2, C, { bevel: 2 });
    p.poly([[33, 70], [33, 60], [42, 52], [51, 60], [51, 70]], '#2a140a', FLAT); p.glow(42, 63, 2, '#ffb020', 13); drip(p, 36, 68, 9, 2.2); drip(p, 47, 68, 15, 2.6); drip(p, 41, 70, 5, 1.6); skull(p, 66, 60, 0.7, { rot: 0.15, color: '#e8d090' });
    const o = f ? 3 : 0; bee(p, 14 + o, 30 - o, 1.5, f); bee(p, 70 - o, 22 + o, 1.5, !f); bee(p, 58 + o, 44, 1.3, f); bee(p, 24, 50 + o, 1.2, !f);
  });
  def('honeypot', { w: 60, h: 72, scale: 0.5 }, p => {
    p.blob([[9, 34], [16, 22], [30, 20], [44, 22], [51, 34], [50, 56], [40, 68], [20, 68], [10, 56]], '#8f4a2c', { bevel: 10, tex: stone, sheen: 0.4 }); p.limb(15, 22, 45, 22, 4, 4, '#a85a34', { bevel: 3 }); p.ellipse(30, 21, 13, 3, HONEY, { bevel: 1, sheen: 1 }); p.glow(30, 21, 1, '#ffb030', 9);
    drip(p, 20, 23, 17, 2.8); drip(p, 27, 24, 8, 2.2); drip(p, 41, 23, 26, 3); p.poly([[23, 40], [38, 40], [38, 52], [23, 52]], '#e6d6ac', { bevel: 1 }); strokes(p, [[[25, 43], [36, 43]], [[25, 46], [34, 46]], [[25, 49], [31, 49]]], 1, '#6a4a30', CLIP); p.limb(33, 19, 48, 3, 1.8, 1.8, WOOD, { bevel: 2 }); p.ellipse(31, 19, 4, 3, HONEY, { bevel: 2, sheen: 1 }); p.ellipse(12, 68, 9, 3, HONEY, { bevel: 2, sheen: 1 });
  }, { w: 84, h: 72, scale: 0.5, draw(p) {
    p.ellipse(46, 66, 34, 5, '#d8800c', { bevel: 2, sheen: 1 }); p.with({ rot: -1.25, ox: 30, oy: 50 }, () => { p.blob([[10, 34], [16, 24], [30, 22], [44, 24], [50, 34], [49, 56], [40, 66], [20, 66], [11, 56]], '#8f4a2c', { bevel: 10, tex: stone, sheen: 0.4 }); p.limb(17, 24, 43, 24, 4, 4, '#a85a34', { bevel: 3 }); p.ellipse(30, 23, 12, 3, DARK, FLAT); });
    p.blob([[4, 60], [10, 50], [20, 54], [40, 64], [60, 66], [40, 69], [12, 69]], HONEY, { bevel: 3, sheen: 1 }); skull(p, 66, 54, 0.9, { rot: 0.3, color: '#e8c070' }); drip(p, 60, 48, 10, 2.4); drip(p, 71, 46, 6, 2); bee(p, 30, 14, 1.8, 0); bee(p, 52, 26, 1.5, 1);
  } });
  def('honeytomb', { w: 92, h: 116, scale: 1.02 }, p => {
    // one careful owner, sealed for freshness
    p.poly([[18, 10], [32, 3], [62, 3], [76, 10], [82, 46], [74, 112], [20, 112], [12, 46]], '#7a4a1c', { bevel: 4, tex: rough }); p.poly([[24, 14], [35, 8], [59, 8], [70, 14], [75, 46], [68, 106], [26, 106], [19, 46]], '#e88a10', { bevel: 6, sheen: 0.9 }); p.glow(47, 58, 0.5, '#ffb030', 38);
    p.blob([[36, 40], [47, 36], [58, 40], [60, 62], [56, 100], [38, 100], [34, 62]], '#a8662a', opt(CLIP, { bevel: 7, alpha: 0.85 })); skull(p, 47, 28, 1.1, { color: '#e8b860' }); p.tube([[36, 46], [34, 60], [48, 66]], 3, 2.4, '#c88a3c', { bevel: 2 }); p.tube([[58, 46], [60, 58], [44, 62]], 3, 2.4, '#d09444', { bevel: 2 }); strokes(p, [[[40, 74], [54, 72]], [[39, 82], [55, 80]], [[40, 90], [54, 88]]], 1.6, '#7a4418', CLIP);
    p.poly([[27, 16], [35, 11], [30, 60], [24, 60]], '#ffe0a0', opt(CLIP, { alpha: 0.42 })); dots(p, [[62, 34, 2.4], [66, 52, 1.6], [30, 84, 2], [60, 92, 1.7], [28, 70, 1.2]], '#ffe6a8', opt(CLIP, { alpha: 0.7 }));
    for (const [x, y, l] of [[22, 104, 6], [40, 108, 4], [66, 100, 9]]) drip(p, x, y, l, 2.4); const w = '#e8c070'; p.blob([[14, 12], [26, 4], [47, 1], [68, 4], [80, 12], [74, 16], [64, 11], [56, 17], [47, 11], [38, 18], [28, 12], [20, 20]], w, { bevel: 4, sheen: 0.5 });
  });

  /* ---------- Old Salt Mine ---------- */
  const spar = (p, x, y, a, len, w, c, l) => { const cs = Math.cos(a), sn = Math.sin(a), at = (u, v) => [x + cs * u - sn * v, y + sn * u + cs * v]; const A = at(0, -w * 0.8), B = at(len * 0.72, -w), T = at(len, -w * 0.1), C = at(len * 0.66, w), D = at(0, w * 0.8), M = at(len * 0.6, w * 0.1), R = at(0, w * 0.1); p.poly([A, B, T, C, D], c, { bevel: 1, dark: 0.35 + (l || 0) }); p.poly([A, B, T, M, R], c, { bevel: 0, light: 0.4 - (l || 0), edge: false }); p.line([M, T], 1, '#fff8f2'); p.line([R, M], 1, '#fff2ea'); };
  def('saltcrystal', { w: 96, h: 92, scale: 0.78 }, p => {
    p.ellipse(48, 84, 42, 7, '#a8746a', { bevel: 3, tex: rough }); for (const c of [[30, 80, -2.05, 50, 8, 0.2], [64, 80, -1.0, 54, 9, 0.25], [46, 82, -1.75, 74, 11, 0], [58, 82, -1.32, 62, 9, 0.1], [22, 84, -2.5, 28, 6, 0.1], [76, 84, -0.6, 28, 6, 0.2], [38, 86, -1.95, 36, 7, -0.1], [56, 87, -1.1, 30, 7, -0.05]]) spar(p, c[0], c[1], c[2], c[3], c[4], SALT, c[5]);
    p.glow(50, 50, 0.5, '#ffd8c8', 26); dots(p, [[14, 86, 3, 2], [30, 88, 4, 2.4], [70, 88, 4.4, 2.6], [84, 86, 2.6, 2]], '#fbe6dc', { bevel: 1 });
  }, { w: 88, h: 72, scale: 0.56, draw(p) {
    // a hand, some way in
    p.ellipse(44, 65, 40, 6, '#a8746a', { bevel: 3, tex: rough }); p.blob([[8, 64], [14, 44], [30, 34], [52, 34], [74, 46], [82, 64]], SALT, { bevel: 6, sheen: 0.4 }); for (const pts of [[[14, 46], [30, 35], [36, 50], [20, 60]], [[52, 35], [72, 46], [60, 54], [46, 48]]]) p.poly(pts, SALT, opt(CLIP, { light: 0.4 })); p.poly([[60, 54], [72, 46], [81, 63], [62, 64]], SALT, opt(CLIP, { dark: 0.5 }));
    p.limb(44, 48, 46, 22, 4.4, 3.6, '#9c8a72', { bevel: 3 }); for (const [x, y] of [[36, 8], [42, 3], [49, 3], [55, 9]]) p.limb(46, 20, x, y, 2, 1.4, '#9c8a72', { bevel: 2 }); p.limb(44, 26, 34, 20, 2, 1.4, '#9c8a72', { bevel: 2 }); p.poly([[38, 30], [53, 30], [54, 40], [38, 40]], '#4f5a6a', { bevel: 3, tex: cloth }); spar(p, 34, 52, -2.2, 22, 5, SALT, 0); spar(p, 58, 54, -0.9, 24, 5, SALT, 0.15); spar(p, 46, 56, -1.4, 16, 5, SALT, -0.1);
  } });
  def('minecart', { w: 108, h: 88, scale: 0.68 }, p => {
    p.poly([[2, 82], [106, 82], [106, 86], [2, 86]], '#6a4a30', { bevel: 1 }); for (const x of [30, 80]) { p.ellipse(x, 73, 11, 11, '#4a4650', { bevel: 3, sheen: 0.5 }); ring(p, x, 73, 7, 7, 2, '#2a2630', CLIP); p.ellipse(x, 73, 3, 3, '#8a8690', { bevel: 2, sheen: 0.8 }); }
    p.poly([[16, 34], [94, 34], [86, 66], [24, 66]], '#7a5030', { bevel: 5, tex: woodH }); strokes(p, [[[18, 45], [92, 45]], [[21, 56], [89, 56]]], 1.6, '#3a2418', CLIP); for (const x of [18, 50, 82]) p.poly([[x, 33], [x + 8, 33], [x + (x < 40 ? 11 : x > 70 ? 5 : 8), 67], [x + (x < 40 ? 4 : x > 70 ? -2 : 0), 67]], IRON, { bevel: 2, tex: rough }); p.limb(13, 34, 97, 34, 3.2, 3.2, '#7b7884', { bevel: 3 });
    for (const [x, y, r] of [[30, 28, 9], [46, 24, 11], [64, 25, 10], [78, 29, 8], [54, 15, 8]]) { p.poly([[x - r, y + 4], [x - r * 0.6, y - r * 0.8], [x + r * 0.4, y - r], [x + r, y - 2], [x + r * 0.7, y + 7], [x - r * 0.5, y + 8]], SALT, { bevel: 2 }); p.poly([[x - r, y + 4], [x - r * 0.6, y - r * 0.8], [x, y]], SALT, opt(CLIP, { light: 0.5 })); } p.limb(24, 24, 12, 6, 2, 1.6, WOOD, { bevel: 2 }); p.tube([[2, 12], [12, 5], [24, 4]], 2.4, 1.2, '#8a8690', { bevel: 2, sheen: 0.6 }); p.limb(13, 34, 97, 34, 2.4, 2.4, '#8b8894', { bevel: 2 });
  });
  def('pitprop', { w: 84, h: 120, scale: 1.12 }, p => {
    const W = '#7d5230'; p.poly([[14, 14], [25, 13], [22, 118], [9, 118]], W, { bevel: 4, tex: woodV }); p.poly([[60, 13], [71, 14], [76, 118], [63, 118]], darker(W, 0.12), { bevel: 4, tex: woodV }); p.poly([[2, 5], [82, 2], [83, 13], [2, 16]], '#8f6038', { bevel: 4, tex: woodH }); p.poly([[22, 34], [40, 15], [47, 15], [23, 42]], W, { bevel: 3, tex: woodV }); p.poly([[62, 34], [46, 15], [53, 15], [63, 28]], W, { bevel: 3, tex: woodV });
    for (const [x, y] of [[19, 10], [66, 8]]) p.ellipse(x, y, 2, 2, '#a7a3ae', { bevel: 1 }); strokes(p, [[[16, 60], [20, 66], [15, 74], [19, 84]]], 1.4, '#3a2418', CLIP); p.limb(43, 15, 43, 34, 1, 1, IRON, { bevel: 0 });
    // the lamp has been burning since the accident
    p.rect(37, 38, 12, 16, '#ffe6b0', { bevel: 1 }); p.glowPath('#ffd890', g => g.rect(39, 40, 8, 12)); p.glow(43, 47, 2, '#fff0c8', 16); for (const y of [36, 54]) p.rect(35, y, 16, 3, IRON, { bevel: 1 }); p.line([[43, 39], [43, 54]], 1, IRON); spar(p, 6, 118, -2, 16, 4, SALT, 0); spar(p, 14, 119, -1.4, 20, 4, SALT, 0.1); spar(p, 74, 119, -1.2, 18, 4, SALT, 0.1);
  });

  /* ---------- Clockwork Crypt ---------- */
  def('cogs', { w: 100, h: 84, scale: 0.64, n: 4 }, (p, f) => {
    const a = f / 4 * (2 * PI / 12); p.ellipse(50, 78, 46, 5, '#1c1a22', { bevel: 2 }); cog(p, 66, 42, 25, 14, '#9c6a2c', -a * 12 / 14, { dark: 0.2 }); cog(p, 30, 50, 21, 12, BRASS, a); cog(p, 74, 68, 11, 9, '#a8b0b8', 0.2); p.with({ rot: 0.1 }, () => cog(p, 46, 72, 12, 10, '#c07038', 0.3, { sq: 0.5 }));
    p.tube([[8, 76], [16, 72], [22, 78], [30, 74]], 1.6, 1.6, '#a8b0b8', { bevel: 1, sheen: 0.8 }); p.tube([[82, 80], [90, 76], [96, 80]], 2, 1.6, BRASS, { bevel: 1 });
  });
  def('longcase', { w: 60, h: 124, scale: 1.12, n: 4 }, (p, f) => {
    const W = '#5f3a26', s = [-1, 0, 1, 0][f]; p.poly([[10, 118], [50, 118], [53, 123], [7, 123]], W, { bevel: 2 }); p.poly([[12, 92], [48, 92], [49, 118], [11, 118]], W, { bevel: 4, tex: woodV }); p.poly([[16, 46], [44, 46], [44, 92], [16, 92]], W, { bevel: 3, tex: woodV }); p.rect(20, 50, 20, 38, '#120c14', FLAT);
    p.limb(30, 50, 30 + s * 5, 78, 1, 1, BRASS, { bevel: 0 }); p.ellipse(30 + s * 5.4, 79, 5, 5, BRASS, { bevel: 3, sheen: 1 }); for (const [x, y] of [[24, 62], [36, 57]]) { p.line([[x, 50], [x, y]], 1, '#8a8690'); p.rect(x - 2, y, 4, 9, '#b8a070', { bevel: 1, sheen: 0.6 }); }
    p.poly([[8, 14], [52, 14], [52, 48], [8, 48]], darker(W, -0.1), { bevel: 4, tex: woodV }); p.part(W, g => { g.moveTo(6, 15); g.bezierCurveTo(14, 13, 16, 3, 24, 6); g.lineTo(36, 6); g.bezierCurveTo(44, 3, 46, 13, 54, 15); g.closePath(); }, { bevel: 3 }); p.ellipse(30, 5, 3.6, 3.6, BRASS, { bevel: 2, sheen: 1 });
    p.ellipse(30, 31, 15, 15, BRASS, { bevel: 2, sheen: 0.8 }); p.ellipse(30, 31, 12.4, 12.4, '#f0e4c0', { bevel: 1, edge: false }); p.glowPath('#c8b880', g => { g.arc(30, 31, 11, 0, 7); }); strokes(p, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => { const a = i * PI / 6; return [[30 + Math.cos(a) * 11.6, 31 + Math.sin(a) * 11.6], [30 + Math.cos(a) * 9.4, 31 + Math.sin(a) * 9.4]]; }), 1.2, '#3a2a20'); strokes(p, [[[30, 31], [26, 24]], [[30, 31], [33, 21]]], 1.6, '#1c1420'); p.ellipse(30, 31, 1.6, 1.6, '#8a2c30', FLAT);
  });
  def('boiler', { w: 84, h: 112, scale: 0.98, n: 4, flame: '#ffa040' }, (p, f, c) => {
    for (const x of [18, 58]) p.poly([[x, 96], [x + 8, 96], [x + 6, 110], [x + 1, 110]], IRON, { bevel: 2 }); p.poly([[34, 4], [48, 4], [48, 26], [34, 26]], '#3f5668', { bevel: 5, tex: rough }); p.limb(32, 6, 50, 6, 2.6, 2.6, BRASS, { bevel: 2, sheen: 0.8 }); p.tube([[48, 14], [64, 14], [70, 26], [70, 46]], 3, 3, BRASS, { bevel: 3, sheen: 0.8 });
    p.blob([[12, 40], [22, 24], [42, 20], [62, 24], [72, 40], [73, 82], [62, 98], [42, 101], [22, 98], [11, 82]], '#46607a', { bevel: 13, tex: rough, sheen: 0.4 }); for (const y of [36, 88]) { p.part(BRASS, g => { g.lineWidth = 3.4; g.moveTo(13, y); g.quadraticCurveTo(42, y + 7, 71, y); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 0.8 }); for (const x of [20, 31, 42, 53, 64]) p.ellipse(x, y + 5 - Math.abs(x - 42) * 0.14, 1.3, 1.3, '#f0d090', FLAT); }
    p.ellipse(42, 68, 17, 15, BRASS, { bevel: 3, sheen: 0.7 }); p.ellipse(42, 68, 13, 11.4, '#1c0c0c', FLAT); p.glowPath(K.mix(c, '#7a1408', 0.5), g => { g.ellipse(42, 70, 11.5, 8.6, 0, 0, 7); }); flame(p, 37, 77, 9, 14, c, f * 1.6); flame(p, 46, 77, 10, 17, c, f * 1.6 + 2); for (const x of [34, 42, 50]) p.limb(x, 58, x, 79, 1.3, 1.3, IRON, { bevel: 1 });
    p.ellipse(27, 47, 6, 6, BRASS, { bevel: 2, sheen: 1 }); p.ellipse(27, 47, 4, 4, '#f0e4c0', FLAT); p.line([[27, 47], [27 + [2, 3, 2.4, 3][f], 45 - f % 2]], 1.2, '#8a2020'); if (f % 2) for (const [x, y, r] of [[62, 8, 3], [68, 4, 2]]) p.ellipse(x, y, r, r * 0.8, '#c8ccd0', { bevel: 2, edge: false });
  });

  /* ---------- Buried Theatre ---------- */
  def('footlight', { w: 76, h: 52, scale: 0.38, n: 4, flame: '#f4ffd0' }, (p, f, c) => {
    p.poly([[2, 40], [74, 40], [72, 50], [4, 50]], '#7a5232', { bevel: 3, tex: woodH }); for (let i = 0; i < 3; i++) { const x = 14 + i * 24; flame(p, x, 38, 7, 14, c, f * 1.6 + i); p.glow(x, 32, 2.6, c, 15); p.part(BRASS, g => { g.moveTo(x - 12, 42); g.bezierCurveTo(x - 13, 24, x - 6, 14, x, 14); g.bezierCurveTo(x + 6, 14, x + 13, 24, x + 12, 42); g.lineTo(x + 7, 42); g.bezierCurveTo(x + 6, 30, x + 4, 24, x, 24); g.bezierCurveTo(x - 4, 24, x - 6, 30, x - 7, 42); g.closePath(); }, { bevel: 3, sheen: 1 }); strokes(p, [[[x, 15], [x, 23]], [[x - 6, 18], [x - 4, 26]], [[x + 6, 18], [x + 4, 26]]], 1, '#8a5c20', CLIP); }
  });
  def('scenery', { w: 100, h: 116, scale: 1.0 }, p => {
    // a tree, in the opinion of the paint department
    p.limb(26, 112, 70, 74, 2.4, 2, '#8c6238', { bevel: 2 }); p.poly([[43, 60], [57, 60], [62, 112], [38, 112]], '#8a5c3a', { bevel: 1, tex: woodV }); strokes(p, [[[46, 64], [45, 108]], [[52, 64], [54, 108]]], 1.6, '#4a2c20', CLIP);
    p.blob([[10, 48], [6, 32], [18, 26], [20, 10], [38, 10], [50, 2], [64, 9], [80, 8], [84, 24], [95, 32], [90, 50], [78, 58], [66, 66], [50, 62], [34, 67], [20, 60]], '#4a8a4c', { bevel: 1.5, tex: (x, y) => n1(x >> 2, y >> 2) * 0.35 }); for (const [x, y, r] of [[28, 28, 10], [54, 20, 11], [76, 32, 10], [42, 46, 11], [66, 50, 9]]) p.part('#8cc060', g => { g.lineWidth = 2; g.arc(x, y, r, PI * 0.95, PI * 1.75); g.stroke(); return 'stroked'; }, CLIP);
    for (const [x, y] of [[24, 42], [46, 30], [68, 22], [72, 44], [36, 18], [54, 54]]) p.ellipse(x, y, 4, 4, '#d83a34', { bevel: 1 }); p.poly([[84, 24], [95, 32], [90, 50], [84, 54]], '#c8b088', opt(CLIP, { dark: 0.1 })); p.poly([[30, 104], [70, 104], [74, 114], [26, 114]], '#4e7c3e', { bevel: 1 });
    for (const x of [30, 40, 60, 68]) p.poly([[x, 106], [x + 2, 97], [x + 5, 106]], '#6aa04c', { bevel: 0 }); p.poly([[58, 82], [76, 78], [78, 90], [60, 94]], '#e8ddc0', { bevel: 1 }); strokes(p, [[[62, 85], [73, 82.6]], [[63, 89], [71, 87]]], 1.2, '#6a3a2c', CLIP);
  }, { w: 112, h: 92, scale: 0.76, draw(p) {
    // the sea, two waves of it and a ship
    p.poly([[4, 82], [108, 82], [108, 90], [4, 90]], '#8c6238', { bevel: 2, tex: woodH }); p.limb(58, 60, 58, 8, 1.8, 1.4, '#8c6238', { bevel: 1 }); p.poly([[60, 12], [86, 44], [60, 46]], '#efe2c4', { bevel: 1, tex: cloth }); p.poly([[56, 18], [36, 44], [56, 46]], '#e0c8a0', { bevel: 1, tex: cloth }); p.poly([[58, 4], [70, 8], [58, 12]], '#c02c3a', { bevel: 1 }); p.poly([[30, 50], [92, 50], [82, 68], [38, 68]], '#9c4a34', { bevel: 2, tex: woodH }); strokes(p, [[[34, 56], [88, 56]]], 2, '#e0b050', CLIP);
    const wave = (y, c, o) => p.part(c, g => { g.moveTo(4, 86); g.lineTo(4, y); for (let i = 0; i < 5; i++) { const x = 4 + i * 20.8 + o; g.quadraticCurveTo(x + 8, y - 14, x + 16, y - 6); g.quadraticCurveTo(x + 12, y - 4, x + 20.8, y + 2); } g.lineTo(108, 86); g.closePath(); }, { bevel: 1.5, tex: (x, yy) => n1(x >> 2, yy >> 1) * 0.25 }); wave(66, '#3a6ca8', -4); wave(76, '#5494c4', 0); strokes(p, [0, 1, 2, 3, 4].map(i => [[8 + i * 20.8, 73], [13 + i * 20.8, 68], [19 + i * 20.8, 69]]), 1.6, '#e8f4f4', CLIP);
  } });
  def('costumes', { w: 100, h: 108, scale: 0.92 }, p => {
    for (const x of [8, 92]) { p.limb(x, 12, x, 100, 2, 2, IRON, { bevel: 2, sheen: 0.5 }); p.limb(x - 6, 102, x + 6, 102, 2, 2, IRON, { bevel: 1 }); p.ellipse(x - 5, 105, 2, 2, DARK, FLAT); p.ellipse(x + 5, 105, 2, 2, DARK, FLAT); } p.limb(8, 13, 92, 13, 2.2, 2.2, '#8a8690', { bevel: 2, sheen: 0.8 });
    const gown = (x, c, w, l, trim) => { p.line([[x, 13], [x, 20]], 1.4, '#c8c4cc'); p.poly([[x - 7, 24], [x, 19], [x + 7, 24], [x + 6, 44], [x + w, l], [x + w * 0.5, l + 3], [x, l], [x - w * 0.5, l + 3], [x - w, l], [x - 6, 44]], c, { bevel: 5, tex: cloth }); strokes(p, [[[x - 2, 46], [x - w * 0.5, l]], [[x + 2, 46], [x + w * 0.4, l]]], 1.4, darker(c, 0.5), CLIP); if (trim) { p.line([[x - w, l - 3], [x + w, l - 3]], 2.4, trim, { clip: true }); p.line([[x - 6, 43], [x + 6, 43]], 2.4, trim, { clip: true }); } };
    gown(78, '#3c5a9c', 12, 88, '#d8dce8'); gown(20, '#8c3a7a', 12, 92, '#d8b050'); gown(36, '#d8a838', 11, 84, '#a02c34'); gown(63, '#3a7a5c', 12, 94); gown(49, '#c02c3a', 14, 90, '#f0e4c8');
    // one of them has not taken it off
    skull(p, 49, 24, 0.72, { color: '#d8c8a4' }); p.poly([[40, 18], [40, 6], [44.6, 12], [49, 3], [53.4, 12], [58, 6], [58, 18]], '#e0b040', { bevel: 2, sheen: 0.8 }); p.tube([[60, 46], [66, 58], [64, 70]], 1.8, 1.4, '#d8c8a4', { bevel: 1 });
  });

  /* ---------- Drowned Library ---------- */
  const COVERS = ['#8c2f33', '#2f6652', '#a87a2c', '#38568c', '#7a4468', '#b89c74', '#5a6a38'];
  const book = (p, x, y, w, h, c, r) => p.with({ x, y, rot: r || 0 }, () => { p.rect(-w / 2, -h, w, h, c, { bevel: 2, tex: cloth }); p.rect(w / 2 - 3, -h + 1.4, 3, h - 2.8, '#e6dab8', { bevel: 0 }); p.rect(-w / 2 + 4, -h, 2, h, '#e0b45c', CLIP); });
  def('bookstack', { w: 72, h: 100, scale: 0.8 }, p => {
    p.ellipse(36, 95, 32, 4, '#16142a', { bevel: 1, sheen: 1 }); let y = 95; const l = [[38, 11, 0, 2], [34, 9, 1, -3], [40, 10, 2, 1], [30, 8, 3, 4], [36, 11, 4, -2], [28, 8, 5, 3], [32, 9, 6, -4], [24, 7, 0, 0]]; l.forEach(([w, h, c, o], i) => { book(p, 36 + o, y, w, h, COVERS[c], (i % 3 - 1) * 0.04); y -= h - 0.4; });
    skull(p, 35, y - 9, 0.92, { rot: -0.08 }); p.poly([[23, y - 16], [35, y - 21], [48, y - 16], [36, y - 11]], '#2a2430', { bevel: 1 }); p.tube([[46, y - 15], [50, y - 9], [49, y - 4]], 0.9, 0.9, '#c02c3a', FLAT); book(p, 60, 97, 7, 22, COVERS[3], 0.3); book(p, 10, 97, 22, 6, COVERS[1], -0.05);
  }, { w: 96, h: 60, scale: 0.46, draw(p) {
    p.ellipse(48, 54, 44, 5, '#16142a', { bevel: 1, sheen: 1 }); book(p, 24, 54, 34, 9, COVERS[0], 0.06); book(p, 28, 46, 28, 8, COVERS[2], -0.08); book(p, 74, 54, 30, 8, COVERS[4], -0.04); p.with({ x: 52, y: 40, rot: -0.1 }, () => { p.poly([[-26, 4], [-14, -8], [0, -2], [14, -9], [27, 2], [14, -1], [0, 6], [-13, 0]], '#e8dcba', { bevel: 2 }); p.poly([[-26, 4], [-13, 0], [0, 6], [14, -1], [27, 2], [27, 6], [14, 4], [0, 11], [-13, 5], [-26, 8]], COVERS[3], { bevel: 1 }); strokes(p, [[[-20, -0.4], [-6, -3]], [[-18, 2], [-4, 0]], [[6, -3], [18, -4]], [[6, 0], [17, -2]]], 1, '#6a5a48', CLIP); });
    p.poly([[66, 30], [78, 24], [84, 34], [72, 40]], '#e8dcba', { bevel: 1 }); strokes(p, [[[69, 32], [78, 28]], [[71, 35], [79, 32]]], 1, '#6a5a48', CLIP);
  } });
  def('lectern', { w: 68, h: 108, scale: 0.94, n: 2, flame: '#74f0a0' }, (p, f, c) => {
    const W = '#7a5030'; p.poly([[16, 98], [52, 98], [58, 106], [10, 106]], W, { bevel: 3, tex: woodH }); p.poly([[28, 60], [40, 60], [43, 98], [25, 98]], W, { bevel: 4, tex: woodV }); p.ellipse(34, 78, 8, 4, '#9a7440', { bevel: 2 }); p.poly([[8, 50], [58, 46], [62, 58], [10, 64]], darker(W, 0.1), { bevel: 3, tex: woodH });
    p.poly([[10, 48], [22, 41], [34, 46], [46, 40], [58, 44], [58, 49], [46, 46], [34, 52], [22, 47], [10, 54]], '#ece0be', { bevel: 2 }); strokes(p, [[[14, 48], [30, 45]], [[38, 45], [54, 43]]], 1, '#6a5a48', CLIP); p.poly([[32, 46], [36, 46], [37, 64], [34, 60], [31, 64]], '#b02c38', { bevel: 1 });
    p.tube([[54, 46], [58, 30], [50, 18], [38, 16]], 1.6, 1.4, BRASS, { bevel: 1, sheen: 1 }); p.glow(35, 26, 3, '#f4ffe0', 20 + f * 2); p.part('#2fae6a', g => { g.moveTo(20, 24); g.bezierCurveTo(24, 10, 46, 10, 50, 24); g.closePath(); }, { bevel: 4, sheen: 1 }); p.glowPath(c, g => { g.moveTo(21, 24); g.bezierCurveTo(26, 17, 44, 17, 49, 24); g.closePath(); }); p.limb(20, 24.6, 50, 24.6, 1.3, 1.3, BRASS, { bevel: 1, sheen: 1 });
  });
  def('globe', { w: 72, h: 96, scale: 0.78 }, p => {
    const W = '#7a5030'; for (const [x, d] of [[22, -6], [50, 6], [36, 0]]) p.poly([[x - 2.6, 64], [x + 2.6, 64], [x + d + 2, 94], [x + d - 2, 94]], W, { bevel: 2, tex: woodV }); p.limb(18, 80, 54, 80, 1.8, 1.8, W, { bevel: 1 }); p.ellipse(36, 37, 26, 26, '#4a8088', { bevel: 16, sheen: 0.4 });
    p.blob([[18, 26], [26, 16], [38, 17], [36, 27], [42, 34], [34, 42], [26, 38], [20, 36]], '#c0a058', opt(CLIP, { bevel: 2 })); p.blob([[44, 40], [54, 36], [60, 42], [54, 54], [46, 52]], '#c0a058', opt(CLIP, { bevel: 2 })); p.blob([[24, 48], [34, 48], [36, 56], [28, 58]], '#a88848', opt(CLIP, { bevel: 1 })); strokes(p, [[[34, 30], [31, 35], [36, 40]], [[31, 35], [25, 32]]], 1.4, '#a02c30', CLIP); dots(p, [[25, 32, 2.2]], '#a02c30', CLIP);
    // the ring reads the horizon, which has not been seen in some time
    ring(p, 36, 37, 29, 29, 2.6, BRASS, { bevel: 2, sheen: 1 }); p.part(W, g => { g.lineWidth = 6; g.ellipse(36, 58, 33, 6.4, 0, 0, PI); g.stroke(); return 'stroked'; }, { bevel: 3, tex: woodH }); p.ellipse(36, 7, 3.4, 3.4, BRASS, { bevel: 2, sheen: 1 }); p.tube([[47, 12], [55, 20], [58, 30]], 1.4, 0.8, '#eef6f0', opt(FLAT, { alpha: 0.5 }));
  });

  MD.PropLights = {
    hive: [0.35, 2, 0.5, '#ffb030', 0.03], honeytomb: [0.6, 2.4, 0.6, '#ffa020', 0.03], pitprop: [0.75, 3.4, 1.0, '#ffdca0', 0.05], saltcrystal: [0.4, 2, 0.35, '#ffd0c0', 0.01], boiler: [0.45, 3.2, 1.1, '#ff9a40', 0.14],
    longcase: [0.9, 1.8, 0.35, '#ffe0a0', 0.02], footlight: [0.35, 3.4, 1.2, '#f4ffd0', 0.06], lectern: [0.7, 3.4, 1.1, '#74f0a0', 0.02]
  };

  /* ---------- answer for these ids, pass everything else on ---------- */
  const memo = {}, parse = id => { if (DEFS[id]) return [id, 0]; const m = /^(.*?)(\d+)$/.exec(id); return m && DEFS[m[1]] ? [m[1], +m[2]] : null; };
  const was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get };
  Old.has = id => !!parse(String(id)) || was.has(id);
  Old.ids = () => was.ids().concat(Object.keys(DEFS));
  Old.variants = id => { const q = parse(String(id)); return q ? DEFS[q[0]].map((_, i) => (i ? q[0] + i : q[0])) : was.variants(id); };
  Old.frames = id => { const q = parse(String(id)); return q ? DEFS[q[0]][q[1] % DEFS[q[0]].length].n || 1 : was.frames(id); };
  Old.get = function (id, frame, flameColor) {
    const q = parse(String(id)); if (!q) return was.get.call(Old, id, frame, flameColor); const v = q[1] % DEFS[q[0]].length, d = DEFS[q[0]][v], n = d.n || 1, f = (((frame | 0) % n) + n) % n, c = d.flame ? flameColor || d.flame : '', k = [q[0], v, f, c].join('/');
    return memo[k] || (memo[k] = Object.assign(K.draw(d.w, d.h, p => d.draw(p, f, c)), { scale: d.scale, lift: d.lift || 0, frames: n }));
  };
})(typeof window !== 'undefined' ? window : globalThis);
