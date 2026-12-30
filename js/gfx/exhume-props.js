/* Marrowdeep props for the two places above ground: hedge, gravelamp, handcart, washline, pumpkins; vitrine, velvetrope, bust, dinosaur, gallerylamp.
   Extends MD.Props in place, like props-more.js. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props; if (!K || !Old) return;
  const n1 = K.noise(33), n2 = K.noise(85);
  const rough = (x, y) => n1(x, y) * 0.7, stone = (x, y) => n1(x >> 1, y >> 1) * 0.6 + n2(x, y) * 0.3, woodV = (x, y) => n2(x, y >> 3) * 0.75, woodH = (x, y) => n2(x >> 3, y) * 0.75, cloth = (x, y) => n1(x, y) * 0.25;
  const DARK = '#1d1219', BONE = '#e4d8bc', IRON = '#5d5b66', WOOD = '#7a5236', GOLD = '#d8aa48', MARBLE = '#e6dfd2', PAPER = '#efe3cf';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, CLIP = { bevel: 0, edge: false, dither: 0, clip: true }, opt = (a, b) => Object.assign({}, a, b), darker = (c, t) => K.mix(c, '#140b16', t);
  const strokes = (p, lines, w, c, o) => p.part(c, g => { g.lineWidth = w; for (const l of lines) l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); return 'stroked'; }, opt(FLAT, o));
  const dots = (p, l, c, o) => p.part(c, g => { for (const d of l) { g.moveTo(d[0] + d[2], d[1]); g.ellipse(d[0], d[1], d[2], d[3] || d[2], 0, 0, 7); } }, opt(FLAT, o));
  const ring = (p, x, y, rx, ry, w, c, o) => p.part(c, g => { g.lineWidth = w; g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); return 'stroked'; }, o || { bevel: 2 });
  const card = (p, x, y, w, h, n) => { p.rect(x - w / 2, y - h / 2, w, h, PAPER, { bevel: 1 }); const l = []; for (let i = 0; i < (n || 2); i++) l.push([[x - w / 2 + 2, y - h / 2 + 2.6 + i * 2.6], [x + w / 2 - 2 - (i % 2) * 4, y - h / 2 + 2.6 + i * 2.6]]); strokes(p, l, 1, '#6a4a3a', CLIP); };
  const leaves = (p, cx, cy, rx, ry, n, seed, cols, o) => { for (let i = 0; i < n; i++) { const h = k => { const v = Math.sin((i * 12.9898 + k * 78.233 + seed) * 1.7) * 43758.5453; return v - Math.floor(v); }, an = h(1) * 6.283, r = Math.sqrt(h(2)), x = cx + Math.cos(an) * r * rx, y = cy + Math.sin(an) * r * ry; p.ellipse(x, y, 4 + h(3) * 3, 3 + h(4) * 2.4, cols[Math.floor(h(5) * cols.length)], opt({ bevel: 3, tex: rough, light: (cy - y) / ry * 0.16 }, o)); } };
  const GREEN = ['#3c5c3a', '#486c40', '#2f4c36', '#567c46'];
  const DEFS = {}; const def = (id, o, ...draws) => { DEFS[id] = draws.map(d => (typeof d === 'function' ? Object.assign({}, o, { draw: d }) : Object.assign({}, o, d))); };

  /* ---------- The Sleeping Parish ---------- */
  def('hedge', { w: 104, h: 84, scale: 0.72 }, p => {
    // clipped on Thursdays. Something in it is not a hedge
    p.poly([[10, 24], [94, 24], [98, 80], [6, 80]], '#2f4c36', { bevel: 8, tex: rough }); leaves(p, 52, 48, 46, 30, 120, 3, GREEN); for (let i = 0; i < 9; i++) p.ellipse(12 + i * 10, 21 + (i % 2) * 1.6, 7, 5, GREEN[(i * 3) % 4], { bevel: 4, tex: rough, light: 0.1 });
    dots(p, [[24, 38, 2], [70, 32, 2], [84, 58, 2], [36, 64, 2], [58, 50, 2]], '#f0c8d0', { bevel: 1, edge: true }); p.ellipse(50, 60, 9, 6, '#141a18', FLAT); p.glow(46.6, 60, 1.6, '#ffe08a', 7); p.glow(53.6, 60, 1.6, '#ffe08a', 7);
  }, { w: 76, h: 118, scale: 1.0, draw(p) {
    // topiary: it was a peacock, then the gardener retired
    p.limb(38, 90, 38, 112, 3, 3.6, WOOD, { bevel: 3, tex: woodV }); p.poly([[18, 104], [58, 104], [54, 117], [22, 117]], '#a8644a', { bevel: 4, tex: rough }); p.rect(16, 101, 44, 5, '#b8745a', { bevel: 2 }); leaves(p, 38, 80, 24, 15, 60, 5, GREEN); leaves(p, 38, 52, 17, 12, 44, 8, GREEN); leaves(p, 40, 28, 11, 10, 28, 2, GREEN); p.poly([[28, 28], [16, 31], [28, 34]], '#567c46', { bevel: 2 }); strokes(p, [[[40, 18], [38, 8]], [[44, 18], [45, 7]], [[48, 19], [52, 10]]], 1.4, '#486c40', { bevel: 1 }); dots(p, [[38, 7, 1.8], [45, 6, 1.8], [52, 9, 1.8]], '#d86a7a', { bevel: 1, edge: true }); p.glow(35, 27, 1.3, '#ffe08a', 6);
  } });
  def('gravelamp', { w: 44, h: 112, scale: 0.98, n: 3 }, (p, f) => {
    // a street lamp somebody has put flowers under
    p.poly([[12, 104], [32, 104], [35, 111], [9, 111]], IRON, { bevel: 2, sheen: 0.4 }); p.limb(22, 104, 22, 34, 2.8, 2, '#4a4854', { bevel: 2, sheen: 0.6 }); for (const y of [96, 70, 44]) p.ellipse(22, y, 4, 2.2, '#4a4854', { bevel: 2, sheen: 0.8 }); p.tube([[13, 46], [18, 42], [26, 42], [31, 46]], 1.4, 1.4, '#4a4854', { bevel: 1 });
    p.glow(22, 23, 4, '#ffdc96', 21 + f * 1.4); p.poly([[13, 14], [31, 14], [28, 32], [16, 32]], '#ffe8b0', { bevel: 2 }); p.glowPath('#ffd070', g => { g.rect(16.5, 16, 11, 14); }); strokes(p, [[[13, 14], [16, 32]], [[31, 14], [28, 32]], [[22, 14], [22, 32]]], 1.4, '#3a3844', {}); p.poly([[10, 14], [34, 14], [27, 6], [17, 6]], '#4a4854', { bevel: 3, sheen: 0.7 }); p.ellipse(22, 5, 2.4, 2.8, GOLD, { bevel: 2, sheen: 1 }); p.rect(14, 32, 16, 3, '#4a4854', { bevel: 1 });
    dots(p, [[11, 104, 3], [16, 101, 2.6], [7, 107, 2.4]], '#e8dcd0', { bevel: 2, edge: true }); dots(p, [[13, 106, 2.4], [31, 105, 2.6], [36, 107, 2.2]], '#c8607a', { bevel: 2, edge: true }); strokes(p, [[[10, 107], [16, 111]], [[33, 107], [30, 111]]], 1.2, '#486c40', {}); if (f) p.ellipse(33 - f * 2, 12 + f * 3, 1.8, 1.2, '#d8c8a8', { bevel: 1 });
  });
  def('handcart', { w: 116, h: 78, scale: 0.7 }, p => {
    // two wheels, one passenger, no return ticket
    const wheel = (x, y, d) => { ring(p, x, y, 17, 17, 4, darker(WOOD, d), { bevel: 2, tex: rough }); const l = []; for (let i = 0; i < 4; i++) { const a = i * 0.785 + 0.3; l.push([[x - Math.cos(a) * 16, y - Math.sin(a) * 16], [x + Math.cos(a) * 16, y + Math.sin(a) * 16]]); } strokes(p, l, 2.2, darker(WOOD, d + 0.1), { bevel: 1 }); p.ellipse(x, y, 4, 4, IRON, { bevel: 2, sheen: 0.7 }); }; wheel(66, 56, 0.4);
    p.blob([[20, 34], [34, 24], [58, 21], [78, 26], [92, 36], [90, 44], [22, 44]], '#c8c0b0', { bevel: 9, tex: cloth }); strokes(p, [[[36, 26], [40, 42]], [[56, 22], [54, 42]], [[74, 26], [72, 42]]], 1.6, '#8a8478', CLIP); strokes(p, [[[27, 32], [90, 34]]], 2, '#8a6a48', CLIP);
    for (const [x, r] of [[90, 0], [96, 0.25]]) p.with({ x, y: 34, rot: r }, () => { p.blob([[-3, 4], [-3.4, -5], [0, -9], [4, -6], [3.4, 4]], '#cfc4bc', { bevel: 3 }); dots(p, [[-2, -8.6, 1.3], [0.6, -9.6, 1.1], [3, -8.4, 1]], '#cfc4bc', { bevel: 1, edge: true }); }); p.poly([[8, 40], [98, 40], [94, 54], [16, 54]], WOOD, { bevel: 4, tex: woodH }); strokes(p, [[[12, 47], [96, 47]], [[34, 41], [35, 53]], [[72, 41], [71, 53]]], 1.2, darker(WOOD, 0.5), CLIP); p.limb(10, 44, 0, 62, 2.2, 2, WOOD, { bevel: 2 }); p.limb(94, 44, 112, 36, 2, 2, WOOD, { bevel: 2 }); wheel(48, 60, 0.05); card(p, 82, 47, 14, 8, 2);
  });
  def('washline', { w: 120, h: 104, scale: 0.94 }, p => {
    // Monday's washing. The shirt has five arms and all of them are dry
    for (const [x, d] of [[8, 0], [112, 0.2]]) { p.limb(x, 14, x, 102, 2.4, 3, WOOD, { bevel: 2, tex: woodV, dark: d }); p.limb(x - 6, 18, x + 6, 18, 2, 2, WOOD, { bevel: 2 }); p.ellipse(x, 102, 6, 2, '#456a40', { bevel: 1 }); } p.part('#d8ccb0', g => { g.lineWidth = 1.3; g.moveTo(8, 18); g.quadraticCurveTo(60, 30, 112, 18); g.stroke(); return 'stroked'; }, FLAT);
    const S = '#dcdce8'; p.poly([[20, 21], [31, 23], [44, 25], [52, 37], [44, 42], [42, 36], [42, 68], [20, 66], [21, 36], [16, 42], [10, 34]], S, { bevel: 5, tex: cloth }); for (const q of [[[24, 38], [14, 52], [18, 56], [27, 46]], [[39, 44], [52, 54], [48, 60], [38, 52]], [[23, 52], [13, 66], [18, 69], [27, 58]]]) p.poly(q, S, { bevel: 3, dark: 0.08 }); strokes(p, [[[31, 28], [31, 64]]], 1.2, '#8a8cac', CLIP); dots(p, [[31, 34, 1], [31, 44, 1], [31, 54, 1]], '#5a78b0', CLIP);
    p.poly([[56, 26], [74, 25], [73, 70], [66, 71], [65, 44], [63, 71], [55, 70]], '#a8485a', { bevel: 4, tex: cloth }); strokes(p, [[[56, 34], [73, 34]], [[56, 42], [73, 42]], [[56, 50], [73, 50]], [[56, 58], [73, 58]]], 1.8, '#e8c8b8', CLIP); p.poly([[80, 24], [102, 21], [104, 58], [92, 56], [82, 60]], '#e8e0c8', { bevel: 5, tex: cloth }); strokes(p, [[[88, 25], [88, 56]], [[96, 23], [97, 56]]], 1.4, '#a8a088', CLIP); dots(p, [[92, 38, 3.2], [94, 47, 2]], '#8c2c30', opt(CLIP, { alpha: 0.7 })); for (const [x, y] of [[23, 21], [42, 24], [58, 25], [72, 24], [82, 23], [100, 21]]) p.rect(x - 1.2, y - 3, 2.6, 7, '#c8a060', { bevel: 1 });
  });
  def('pumpkins', { w: 88, h: 60, scale: 0.5, n: 2 }, (p, f) => {
    // carved from life
    const pk = (x, y, s, lit) => p.with({ x, y, sx: s, sy: s }, () => { for (const [q, w, d] of [[-13, 9, 0.2], [13, 9, 0.25], [-7, 9, 0.08], [7, 9, 0.12], [0, 10, 0]]) p.ellipse(q, 0, w, 14, '#d8782c', { bevel: 7, tex: rough, dark: d }); p.limb(0, -13, 3, -21, 2.8, 2, '#5a7a40', { bevel: 2 }); if (lit) { const k = lit + f * 0.3; for (const q of [-7, 7]) p.poly([[q - 4, -1], [q, -7], [q + 4, -1]], '#3a1408', FLAT); p.poly([[-12, 3], [12, 3], [8, 10], [4, 7], [0, 11], [-4, 7], [-8, 10]], '#3a1408', FLAT); p.glow(0, 2, 0.6, '#ffa030', 20); for (const q of [-7, 7]) p.glowPath('#ffc050', g => { g.moveTo(q - 3, -1.8); g.lineTo(q, -6); g.lineTo(q + 3, -1.8); }); p.glowPath(k > 1.1 ? '#ffd070' : '#ffc050', g => { g.moveTo(-10, 4); g.lineTo(10, 4); g.lineTo(7.4, 8); g.lineTo(4, 5.6); g.lineTo(0, 9); g.lineTo(-4, 5.6); g.lineTo(-7.4, 8); }); } });
    p.tube([[14, 52], [30, 57], [52, 54], [74, 58], [84, 52]], 1.8, 1.4, '#486c40', { bevel: 1 }); pk(66, 42, 0.9, 0); pk(28, 38, 1.2, 1); pk(52, 49, 0.66, 0); for (const [x, y] of [[10, 54], [78, 54], [44, 56]]) p.ellipse(x, y, 6, 3.4, '#3c5c3a', { bevel: 2, tex: rough });
  });

  /* ---------- The Museum ---------- */
  const caseOf = (p, w, top, base, inside) => {
    p.poly([[6, base], [w - 6, base], [w - 4, base + 5], [4, base + 5]], GOLD, { bevel: 2, sheen: 0.9 }); p.rect(8, base + 5, w - 16, 108 - base - 5, '#5a3428', { bevel: 4, tex: woodH }); strokes(p, [[[14, base + 11], [w - 14, base + 11], [w - 14, 102], [14, 102], [14, base + 11]]], 1.6, GOLD, CLIP); p.rect(8, top, w - 16, base - top, '#223844', FLAT); p.glow(w / 2, top + 4, 1, '#fff0c0', w * 0.24); inside();
    p.poly([[11, top + 3], [19, top + 3], [13, base - 3], [11, base - 3]], '#e8fcff', opt(FLAT, { alpha: 0.42 })); p.poly([[w - 22, top + 3], [w - 17, top + 3], [w - 28, base - 3], [w - 33, base - 3]], '#e8fcff', opt(FLAT, { alpha: 0.2 })); for (const x of [8, w - 11]) p.rect(x, top, 3, base - top, GOLD, { bevel: 1, sheen: 1 }); p.rect(6, top - 4, w - 12, 5, GOLD, { bevel: 2, sheen: 1 });
  };
  def('vitrine', { w: 84, h: 112, scale: 0.98 }, p => caseOf(p, 84, 12, 70, () => {
    // somebody's teeth, in order of size, then of regret
    const g = [[42, 54, 0.95]]; for (const [x, y, s] of g) p.with({ x, y, sx: s * 1.5, sy: s * 1.5 }, () => { p.blob([[0, -14], [9, -11], [12, -1], [9, 6], [5, 11], [-5, 11], [-9, 6], [-12, -1], [-9, -11]], BONE, { bevel: 8 }); p.ellipse(-4.6, 0, 3.4, 3.6, DARK, FLAT); p.ellipse(4.6, 0, 3.4, 3.6, DARK, FLAT); p.poly([[0, 3], [2, 7], [-2, 7]], DARK, FLAT); for (const u of [-4, -1.4, 1.4, 4]) p.line([[u, 8.4], [u, 11.4]], 1, DARK); p.poly([[-10, -9], [-12, -20], [-5, -13]], '#c8b48c', { bevel: 2 }); p.poly([[10, -9], [12, -20], [5, -13]], '#c8b48c', { bevel: 2 }); }); card(p, 42, 90, 26, 13, 3);
  }), p => caseOf(p, 84, 12, 70, () => {
    // three jars, and what is left of the argument
    for (const [x, h, c, k] of [[24, 30, '#6aa088', 0], [43, 38, '#a8b060', 1], [62, 28, '#7a88b8', 2]]) { p.poly([[x - 8, 69], [x - 8, 69 - h + 4], [x - 5, 69 - h], [x + 5, 69 - h], [x + 8, 69 - h + 4], [x + 8, 69]], c, { bevel: 4, sheen: 0.9 }); p.rect(x - 6, 65 - h, 12, 5, '#3a2c34', { bevel: 1 }); if (k === 0) hand(p, x, 60); else if (k === 1) { dots(p, [[x, 46, 4.4], [x - 1, 57, 4.4]], '#efe6cc', { bevel: 2, edge: true }); dots(p, [[x + 1, 46, 1.8], [x - 2, 58, 1.8]], '#3a6a78'); } else p.tube([[x - 3, 66], [x + 3, 60], [x - 3, 54], [x + 2, 48]], 2.6, 1.6, '#c87a8a', { bevel: 2 }); } card(p, 42, 90, 26, 13, 3);
  }));
  function hand(p, x, y) { p.blob([[x - 3.4, y + 8], [x - 4, y - 2], [x + 4, y - 2], [x + 3, y + 8]], '#d8b0a0', { bevel: 2 }); for (const k of [-3, -1, 1, 3]) p.limb(x + k, y - 2, x + k * 1.5, y - 10 + Math.abs(k), 1.2, 1, '#d8b0a0', { bevel: 1 }); }
  def('velvetrope', { w: 108, h: 66, scale: 0.58 }, p => {
    for (const x of [12, 54, 96]) { p.ellipse(x, 61, 9, 3.6, GOLD, { bevel: 2, sheen: 1 }); p.limb(x, 59, x, 16, 2.2, 2, GOLD, { bevel: 2, sheen: 1 }); p.ellipse(x, 11, 4.4, 4.4, GOLD, { bevel: 3, sheen: 1 }); ring(p, x, 19, 3.6, 2.6, 1.6, GOLD, { sheen: 1 }); }
    p.tube([[14, 20], [22, 33], [33, 37], [44, 33], [52, 20]], 3.2, 3.2, '#a82c44', { bevel: 3, tex: cloth }); p.tube([[56, 20], [62, 34], [72, 52], [80, 60], [86, 58]], 3.2, 2.8, '#a82c44', { bevel: 3, tex: cloth });   // this end has been climbed over
    card(p, 33, 47, 24, 12, 3);
  });
  def('bust', { w: 64, h: 116, scale: 1.0 }, p => {
    // a founder. The nose is in another case, and has its own ticket
    p.poly([[12, 108], [52, 108], [55, 115], [9, 115]], MARBLE, { bevel: 2, tex: stone }); p.poly([[17, 66], [47, 66], [49, 108], [15, 108]], '#8a3c48', { bevel: 5, tex: stone, sheen: 0.5 }); p.rect(13, 60, 38, 7, MARBLE, { bevel: 2, tex: stone }); card(p, 32, 84, 18, 11, 2); p.poly([[24, 52], [40, 52], [42, 60], [22, 60]], MARBLE, { bevel: 2 });
    p.blob([[11, 48], [18, 40], [32, 37], [46, 40], [53, 48], [44, 55], [20, 55]], MARBLE, { bevel: 7, tex: stone }); strokes(p, [[[20, 42], [30, 53]], [[45, 41], [36, 53]]], 1.6, '#a49c94', CLIP); p.limb(32, 42, 32, 34, 6, 5.6, MARBLE, { bevel: 4, dark: 0.12 }); p.blob([[20, 18], [24, 8], [32, 5], [41, 8], [45, 18], [42, 30], [32, 37], [23, 30]], MARBLE, { bevel: 8, tex: stone }); for (let i = 0; i < 9; i++) p.ellipse(19.6 + i * 3.1, 11 - Math.sin(i / 8 * 3.14) * 5, 3.6, 3.4, MARBLE, { bevel: 2, dark: (i % 3) * 0.06 });
    for (const x of [26.6, 38]) { p.ellipse(x, 18, 3, 2.4, '#a49c94', { bevel: 1, edge: false }); p.ellipse(x, 18, 1, 1, '#6a625c', FLAT); } p.poly([[32, 17], [35, 25], [29, 25]], '#a8a098', { bevel: 1, tex: rough }); strokes(p, [[[28, 30], [32, 28.8], [37, 30]]], 1.4, '#857c74', CLIP); strokes(p, [[[41, 9], [38, 16], [42, 23]]], 1, '#857c74', CLIP);
  }, { draw(p) {
    // a founder's wife. She turned to look at something, and kept it
    p.poly([[12, 108], [52, 108], [55, 115], [9, 115]], MARBLE, { bevel: 2, tex: stone }); p.poly([[17, 66], [47, 66], [49, 108], [15, 108]], '#3c6a64', { bevel: 5, tex: stone, sheen: 0.5 }); p.rect(13, 60, 38, 7, MARBLE, { bevel: 2, tex: stone }); card(p, 32, 84, 18, 11, 2); p.poly([[24, 52], [40, 52], [42, 60], [22, 60]], MARBLE, { bevel: 2 }); p.blob([[13, 50], [18, 42], [32, 39], [46, 42], [51, 50], [44, 55], [20, 55]], MARBLE, { bevel: 7, tex: stone });
    p.limb(32, 44, 30, 32, 5, 4.6, MARBLE, { bevel: 4, dark: 0.12 }); p.blob([[18, 18], [22, 9], [31, 6], [39, 10], [41, 19], [36, 30], [28, 34], [21, 28]], MARBLE, { bevel: 7, tex: stone }); p.blob([[24, 9], [34, 2], [46, 7], [48, 20], [43, 28], [38, 18], [30, 11]], MARBLE, { bevel: 5, dark: 0.08, tex: stone }); p.ellipse(49, 12, 6, 6, MARBLE, { bevel: 4, dark: 0.1 }); for (const x of [24.6, 34]) { p.ellipse(x, 18, 2.6, 2, '#a49c94', { bevel: 1, edge: false }); } p.limb(28, 18, 26, 24, 1.4, 1.8, MARBLE, { bevel: 2, light: 0.1 }); p.ellipse(28, 29, 2.6, 1.4, '#8a7870', FLAT); strokes(p, [[[24, 21], [23, 32], [25, 40]], [[34, 21], [35, 34]]], 1.4, '#7a2430', CLIP);
  } });
  def('dinosaur', { w: 176, h: 124, scale: 1.1 }, p => {
    // assembled from four animals and a chair
    const B = '#d8c49c'; p.poly([[14, 114], [162, 114], [168, 123], [8, 123]], '#5a3428', { bevel: 3, tex: woodH }); card(p, 88, 118.6, 30, 7, 1); for (const [x, y] of [[66, 58], [104, 60]]) p.limb(x, y, x, 114, 1.4, 1.6, IRON, { bevel: 1, sheen: 0.8 });
    p.tube([[40, 30], [52, 44], [70, 52], [92, 52], [112, 56], [134, 68], [152, 74], [170, 66]], 4.4, 1.6, B, { bevel: 3, tex: rough }); for (let i = 0; i < 17; i++) { const t = i / 16, x = 46 + t * 116, y = t < 0.2 ? 36 + t * 60 : t < 0.55 ? 48 + (t - 0.2) * 10 : 52 + Math.sin((t - 0.55) * 3.2) * 20; p.poly([[x - 2.4, y], [x, y - 9 + t * 5], [x + 2.4, y]], B, { bevel: 1 }); }
    for (let i = 0; i < 7; i++) { const x = 64 + i * 6.4, l = 28 - Math.abs(i - 2) * 3; p.tube([[x, 54], [x - 6, 54 + l * 0.5], [x - 1, 54 + l]], 1.7, 1.2, B, { bevel: 1 }); } p.blob([[104, 52], [120, 52], [124, 64], [112, 70], [102, 64]], B, { bevel: 4, tex: rough });
    for (const [x, d] of [[118, 0.25], [108, 0]]) { p.limb(x, 64, x + 9, 86, 4.4, 3.4, B, { bevel: 3, dark: d }); p.limb(x + 9, 86, x - 2, 102, 3.4, 2.6, B, { bevel: 3, dark: d }); p.limb(x - 2, 102, x - 5, 112, 2.6, 2, B, { bevel: 2, dark: d }); for (const k of [-10, -4, 2]) p.limb(x - 5, 112, x - 5 + k, 114, 1.8, 1, B, { bevel: 1, dark: d }); } p.tube([[62, 60], [54, 70], [60, 78]], 2, 1.4, B, { bevel: 1 }); for (const k of [-3, 1]) p.limb(60, 78, 58 + k, 84, 1.2, 0.7, B, { bevel: 1 });
    p.blob([[4, 28], [12, 16], [30, 10], [44, 14], [48, 28], [38, 34], [20, 33], [6, 34]], B, { bevel: 7, tex: rough }); p.blob([[8, 44], [22, 41], [38, 40], [46, 30], [49, 36], [42, 47], [26, 51], [10, 50]], B, { bevel: 4, tex: rough }); p.ellipse(34, 21, 5, 4.6, DARK, FLAT); p.glow(33, 21, 1.4, '#ff9a5a', 7); p.ellipse(20, 22, 4, 2.8, DARK, FLAT); p.ellipse(9, 25, 1.6, 1.4, DARK, FLAT); for (let i = 0; i < 9; i++) { p.poly([[7 + i * 3.6, 32], [10.4 + i * 3.6, 32], [8.4 + i * 3.6, 39 + (i % 2) * 1.6]], '#f4ead2', { bevel: 1 }); if (i < 8) p.poly([[10 + i * 3.4, 45], [13 + i * 3.4, 44], [11.6 + i * 3.4, 39]], '#f4ead2', { bevel: 1 }); } p.poly([[138, 74], [146, 74], [146, 114], [142, 114], [141, 80], [134, 80]], WOOD, { bevel: 2, tex: woodV });   // the chair
  });
  def('gallerylamp', { w: 52, h: 116, scale: 1.0, n: 2 }, (p, f) => {
    // brass lady, glass globe, no opinion
    p.poly([[12, 104], [40, 104], [44, 115], [8, 115]], MARBLE, { bevel: 3, tex: stone }); p.ellipse(26, 103, 11, 3, GOLD, { bevel: 2, sheen: 1 }); const B = '#b8823c'; p.poly([[20, 66], [32, 66], [38, 102], [14, 102]], B, { bevel: 6, sheen: 0.9 }); strokes(p, [[[24, 70], [21, 100]], [[28, 70], [30, 100]]], 1.4, '#6a4420', CLIP); p.blob([[18, 54], [26, 50], [34, 54], [32, 68], [20, 68]], B, { bevel: 5, sheen: 0.9 }); p.limb(33, 56, 40, 66, 3, 2.4, B, { bevel: 2, sheen: 0.9 }); p.limb(40, 66, 34, 72, 2.4, 2, B, { bevel: 2, sheen: 0.9 });
    p.limb(19, 56, 13, 42, 3, 2.4, B, { bevel: 2, sheen: 0.9 }); p.limb(13, 42, 22, 28, 2.4, 2.2, B, { bevel: 2, sheen: 0.9 }); p.limb(26, 52, 27, 46, 2.6, 2.6, B, { bevel: 2 }); p.ellipse(28, 41, 5.4, 6, B, { bevel: 4, sheen: 1 }); p.ellipse(32, 38, 4, 3.6, B, { bevel: 2, sheen: 0.8 }); p.ellipse(22, 27, 6, 2, GOLD, { bevel: 1, sheen: 1 }); p.glow(22, 16, 6, '#fff0c0', 19 + f); p.ellipse(22, 16, 10, 10, '#fff6dc', { bevel: 5, sheen: 1 }); p.glowPath('#ffeec0', g => { g.arc(22, 16, 7, 0, 7); });
  });

  Object.assign(MD.PropLights = MD.PropLights || {}, { gravelamp: [1.05, 3.6, 1.15, '#ffd890', 0.04], pumpkins: [0.3, 2.2, 0.8, '#ff9a30', 0.12], vitrine: [0.9, 2.2, 0.55, '#ffeec0', 0.01], gallerylamp: [1.1, 3.8, 1.2, '#ffeec4', 0.01] });

  /* ---------- answer for these ids, pass everything else on ---------- */
  const memo = {}, parse = id => { if (DEFS[id]) return [id, 0]; const m = /^(.*?)(\d+)$/.exec(id); return m && DEFS[m[1]] ? [m[1], +m[2]] : null; };
  const was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get };
  Old.has = id => !!parse(String(id)) || was.has(id);
  Old.ids = () => was.ids().concat(Object.keys(DEFS));
  Old.variants = id => { const q = parse(String(id)); return q ? DEFS[q[0]].map((_, i) => (i ? q[0] + i : q[0])) : was.variants(id); };
  Old.frames = id => { const q = parse(String(id)); return q ? DEFS[q[0]][q[1] % DEFS[q[0]].length].n || 1 : was.frames(id); };
  Old.get = function (id, frame, flameColor) {
    const q = parse(String(id)); if (!q) return was.get.call(Old, id, frame, flameColor); const v = q[1] % DEFS[q[0]].length, d = DEFS[q[0]][v], n = d.n || 1, f = (((frame | 0) % n) + n) % n, k = [q[0], v, f].join('/');
    return memo[k] || (memo[k] = Object.assign(K.draw(d.w, d.h, p => d.draw(p, f)), { scale: d.scale, lift: 0, frames: n }));
  };
})(typeof window !== 'undefined' ? window : globalThis);
