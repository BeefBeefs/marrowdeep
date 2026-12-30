/* Marrowdeep, the things on the five rare floors that come with depth (js/specials.js): what the crowds gather round, what stands along the walls, and what they hold.
   Same contract as props.js, which it extends in place, as scenes-art.js does. Ids sp_*; a number behind it is another look of the same thing, picked by where it stands.
   Things have their feet on the bottom row. sp_table, sp_stall, sp_chairs and sp_grave stand in rows, one to a cell, so they are a little wider than a cell. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props; if (!K || !Old) return;
  const n1 = K.noise(23), n2 = K.noise(59), rough = (x, y) => n1(x, y) * 0.7, earth = (x, y) => n1(x >> 1, y) * 0.8, woodV = (x, y) => n2(x, y >> 3) * 0.7, woodH = (x, y) => n2(x >> 3, y) * 0.7, cloth = (x, y) => n1(x >> 1, y >> 2) * 0.35;
  const INK = '#1c0f1c', BONE = '#ece0c4', OLD = '#c4b28e', IRON = '#74727e', STEEL = '#a9a8b1', WOOD = '#8a5a3a', PALE = '#c79c62', LINEN = '#d9d0c0', PAPER = '#f2e8cc', RED = '#b83a38', GREEN = '#5f8050', BLUE = '#5a7898', GOLD = '#e0b450', TALLOW = '#ecdfb8', SOIL = '#5a4036', STONE = '#8a8290', FELT = '#4a3c50', FLAME = '#ffb24a';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, ON = { bevel: 0, edge: false, dither: 0, clip: true }, dark = (c, t) => K.mix(c, '#140b16', t), DEFS = {};
  /* def(id, {w, h, scale, n, grip}, look, look ...) */
  const def = (id, o, ...looks) => looks.forEach((l, i) => { DEFS['sp_' + id + (i || '')] = Object.assign({ n: 1, looks: looks.length }, o, typeof l === 'function' ? { draw: l } : l); });
  const lines = (p, c, w, list, o) => p.part(c, g => { g.lineWidth = w; for (const l of list) l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); return 'stroked'; }, o || ON);
  const skull = (p, x, y, s, rot) => p.with({ x, y, sx: s, sy: s, rot: rot || 0 }, () => {
    p.blob([[0, -7], [5, -5.4], [7, -0.6], [5, 3], [3.4, 6.4], [-3.4, 6.4], [-5, 3], [-7, -0.6], [-5, -5.4]], BONE, { bevel: 4 }); p.ellipse(-2.8, 0, 2, 2.1, INK, FLAT); p.ellipse(2.8, 0, 2, 2.1, INK, FLAT); p.rect(-0.6, 2.6, 1.3, 1.6, INK, FLAT); for (const u of [-1.8, 0.8]) p.rect(u, 4.8, 0.9, 1.6, INK, FLAT);
  });
  const bone = (p, a, b, c, d, r) => { p.limb(a, b, c, d, r, r, BONE, { bevel: 1 }); const t = Math.atan2(d - b, c - a) + Math.PI / 2; for (const [x, y] of [[a, b], [c, d]]) for (const k of [-1, 1]) p.ellipse(x + Math.cos(t) * k * r, y + Math.sin(t) * k * r, r, r, BONE, { bevel: 1 }); };
  /* a candle, burning in three pictures */
  function candle(p, x, y, h, f) {
    p.poly([[x - 1.8, y], [x - 1.6, y - h], [x + 1.6, y - h], [x + 1.8, y]], TALLOW, { bevel: 2 }); p.rect(x - 0.5, y - h - 2, 1.2, 2, INK, FLAT); const t = [7, 8.4, 7.6][f || 0], s = [0, 1, -0.9][f || 0];
    const tongue = (w, k, c) => p.glowPath(c, g => { g.moveTo(x - w * 0.4, y - h); g.quadraticCurveTo(x - w, y - h - k * 0.4, x + s, y - h - k); g.quadraticCurveTo(x + w, y - h - k * 0.4, x + w * 0.4, y - h); }); p.glow(x, y - h - 3, 0.5, FLAME, Math.min(10, x, y - h - 3)); tongue(2.7, t, FLAME); tongue(1.5, t * 0.55, '#fff2c0');
  }
  /* letters of three by five, for boards */
  const ABC = { A: '010101111101101', B: '110101110101110', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', 1: '010110010010111', 3: '110001010001110', 4: '101101111001001', 7: '111001010010010', ' ': '000000000000000' };
  const write = (p, t, cx, y, c, k, glow) => { k = k || 1; let x = Math.round(cx - (t.length * 4 - 1) * k / 2); for (const q of t) { [...(ABC[q] || ABC[' '])].forEach((b, i) => { if (b !== '1') return; const u = x + i % 3 * k, v = y + (i / 3 | 0) * k; if (glow) p.glowPath(c, g => g.rect(u, v, k, k)); else p.px(u, v, c, k, k); }); x += 4 * k; } };
  const spade = (p, x, y, rot, s) => p.with({ x, y, rot: rot || 0, sx: s || 1, sy: s || 1 }, () => { p.limb(0, -4, 0, -46, 1.7, 1.6, PALE, { bevel: 1, tex: woodV }); p.rect(-4.4, -50, 9, 4, WOOD, { bevel: 2 }); p.poly([[-6, -6], [6, -6], [6, 5], [0, 12], [-6, 5]], STEEL, { bevel: 3, sheen: 0.6 }); });

  /* ================================================================ the long table */
  const board = p => {      // the cloth hangs down to the floor and is the same on every length of it, so that they look like one
    p.poly([[2, 16], [98, 16], [99, 47], [1, 47]], LINEN, { bevel: 2, tex: cloth }); for (const x of [11, 23, 36, 50, 64, 77, 89]) lines(p, dark(LINEN, 0.3), 1.4, [[[x, 22], [x - 1, 47]]]); p.poly([[1, 41], [99, 41], [99, 44], [1, 44]], dark(RED, 0.25), ON);
    p.poly([[7, 9], [93, 9], [99, 19], [1, 19]], '#efe7d8', { bevel: 1, tex: cloth }); lines(p, dark(LINEN, 0.35), 1, [[[1, 20], [99, 20]]]);
  };
  const plate = (p, x, y, c) => { p.ellipse(x, y, 8, 2.8, BLUE, { bevel: 1 }); p.ellipse(x, y - 0.6, 6.6, 2, '#e6e2dc', FLAT); if (c) p.ellipse(x, y - 1.4, 3.8, 1.8, c, { bevel: 1 }); }, mug = (p, x, y) => { p.rect(x - 2.6, y - 7, 5.6, 7, IRON, { bevel: 2, sheen: 0.4 }); p.rect(x - 2.6, y - 8, 5.6, 1.8, PAPER, ON); lines(p, IRON, 1.2, [[[x + 3, y - 5.6], [x + 5, y - 4], [x + 3, y - 2]]], FLAT); };
  def('table', { w: 100, h: 48, scale: 0.54 }, p => {      // the ham
    board(p); plate(p, 16, 14.6, '#a8503c'); p.ellipse(50, 14.6, 17, 3.8, STEEL, { bevel: 1, sheen: 0.6 }); p.blob([[37, 12], [42, 3.4], [54, 1.6], [62, 6], [63, 12.6], [50, 15]], '#c4685a', { bevel: 5 }); p.limb(62, 8, 69, 5.4, 1.6, 1.8, BONE, { bevel: 1 }); p.ellipse(44, 8, 1.6, 1.6, '#f6ead8', ON); p.rect(43.6, 7.6, 1.2, 1.2, INK, ON); mug(p, 80, 14.6); plate(p, 90, 17.4, 0);
  }, { n: 3, draw: (p, f) => { board(p); plate(p, 14, 15, '#7c8a4a'); mug(p, 29, 14); candle(p, 50, 15.6, 5.4, f); plate(p, 73, 14.4, '#a8503c'); p.poly([[84, 16], [84, 8], [86, 5], [86, 1.4], [89, 1.4], [89, 5], [91, 8], [91, 16]], '#3f6a50', { bevel: 2, sheen: 0.7 }); } }, p => {      // a pie with something in it
    board(p); mug(p, 13, 15); plate(p, 29, 14, 0); p.ellipse(55, 14.6, 14, 3.6, IRON, { bevel: 1 }); p.blob([[42, 13], [44, 7], [55, 4.6], [66, 7], [68, 13], [55, 15]], PALE, { bevel: 4, tex: rough }); for (const [a, b] of [[52, 5], [56, 2.6], [60, 5]]) p.limb(a, 9, b === 2.6 ? a : a + 0.6, b, 1.1, 1, BONE, { bevel: 0.6 }); plate(p, 84, 15.4, '#7c8a4a');
  });
  def('guest', { w: 78, h: 104, scale: 1.2, n: 3 }, (p, f) => {      // the honoured dead, in the good chair
    for (const x of [13, 58]) p.rect(x, 66, 7, 37, WOOD, { bevel: 2, tex: woodV }); p.poly([[15, 12], [39, 2], [63, 12], [63, 72], [15, 72]], '#6e2834', { bevel: 3, tex: cloth }); p.part(PALE, g => { g.lineWidth = 4; g.moveTo(14, 73); g.lineTo(14, 12); g.lineTo(39, 2.6); g.lineTo(64, 12); g.lineTo(64, 73); g.stroke(); return 'stroked'; }, { bevel: 2, tex: woodV }); for (const x of [14, 64]) p.ellipse(x, 10, 3.6, 3.6, GOLD, { bevel: 2, sheen: 0.7 });
    p.blob([[26, 44], [39, 38], [52, 44], [56, 74], [39, 80], [22, 74]], '#3c3a4c', { bevel: 6, tex: cloth }); p.poly([[35, 44], [43, 44], [41, 60], [37, 60]], PAPER, { bevel: 1 }); p.poly([[37.4, 46], [40.6, 46], [41.4, 54], [39, 58], [36.6, 54]], RED, ON); p.limb(24, 50, 16, 66, 4, 3, '#3c3a4c', { bevel: 3 }); p.limb(54, 50, 62, 66, 4, 3, '#3c3a4c', { bevel: 3 }); for (const x of [15, 63]) p.ellipse(x, 68, 3, 2.4, BONE, { bevel: 1 });
    p.limb(31, 76, 28, 98, 5, 4, '#2f2d3c', { bevel: 3 }); p.limb(47, 76, 50, 98, 5, 4, '#2f2d3c', { bevel: 3 }); for (const x of [26, 52]) p.ellipse(x, 100, 6, 3, INK, { bevel: 2 }); skull(p, 39.6, 28, 1.5, 0.12);
    p.poly([[27, 18], [28, 8], [33, 13], [39, 5], [45, 13], [51, 8], [52, 18]], GOLD, { bevel: 2, sheen: 0.5 }); for (const x of [33, 39, 46]) p.rect(x, 13.6, 2, 2, RED, ON);      // paper
    for (const [x, y] of [[29, 70], [33, 72], [38, 73], [43, 73], [48, 71]]) p.ellipse(x, y, 3, 2.6, x % 2 ? GREEN : '#c8a4c0', { bevel: 1 }); candle(p, 8, 102, 14, f); candle(p, 70, 102, 11, (f + 1) % 3);
  });
  def('wreath', { w: 50, h: 76, scale: 0.86 }, p => {
    p.limb(25, 20, 10, 75, 1.7, 1.5, PALE, { bevel: 1 }); p.limb(25, 20, 40, 75, 1.7, 1.5, PALE, { bevel: 1 }); p.part(GREEN, g => { g.lineWidth = 9; g.arc(25, 25, 16, 0, 7); g.stroke(); return 'stroked'; }, { bevel: 4, tex: rough });
    for (let i = 0; i < 9; i++) { const a = i * 0.7, x = 25 + Math.cos(a) * 16, y = 25 + Math.sin(a) * 16; p.ellipse(x, y, 3, 2.8, ['#e8dcd0', '#c8a4c0', RED][i % 3], { bevel: 1 }); p.rect(x - 0.6, y - 0.6, 1.4, 1.4, GOLD, ON); }
    p.poly([[9, 41], [42, 34], [44, 41], [11, 49]], PAPER, { bevel: 1 }); lines(p, INK, 1.2, [[[14, 45.6], [22, 44]], [[25, 43], [30, 42]], [[33, 41], [39, 39.6]]]);
  });
  def('coats', { w: 48, h: 96, scale: 1.1 }, p => {
    p.limb(24, 92, 24, 6, 2.2, 1.8, WOOD, { bevel: 2, tex: woodV }); for (const x of [10, 38]) p.limb(24, 84, x, 94, 1.8, 1.6, WOOD, { bevel: 1 }); for (const [x, y] of [[12, 12], [36, 12], [14, 24], [35, 25]]) p.limb(24, y + 6, x, y, 1.4, 1.3, WOOD, { bevel: 1 });
    p.poly([[8, 24], [22, 22], [23, 70], [5, 72]], FELT, { bevel: 4, tex: cloth }); p.poly([[27, 24], [40, 25], [44, 64], [28, 66]], '#6c5148', { bevel: 4, tex: cloth }); lines(p, dark(FELT, 0.5), 1, [[[14, 26], [13, 70]]]); for (const y of [34, 42, 50]) p.rect(33, y, 2, 2, GOLD, ON);
    const hat = (x, y, c) => { p.ellipse(x, y, 10, 2.6, c, { bevel: 1 }); p.poly([[x - 6, y], [x - 5, y - 8], [x + 5, y - 8], [x + 6, y]], c, { bevel: 2 }); p.rect(x - 6, y - 3, 12, 2, RED, ON); }; hat(12, 13, FELT); hat(36, 12, '#5a4650'); hat(24, 9, '#3e3344');
  });

  /* ================================================================ the flea market */
  const awning = (p, c) => { const N = 7; for (let i = 0; i < N; i++) { const a = 5 + i * 94 / N, b = a + 94 / N, col = i % 2 ? '#e6dcc4' : c; p.poly([[12 + i * 80 / N, 4], [12 + (i + 1) * 80 / N, 4], [b, 28], [a, 28]], col, { bevel: 1, tex: cloth, edge: false }); p.part(dark(col, 0.18), g => { g.arc((a + b) / 2, 28, (b - a) / 2, 0, Math.PI); }, { bevel: 1, edge: false }); } p.poly([[11, 2], [93, 2], [93, 6], [11, 6]], WOOD, { bevel: 1 }); };
  const stall = (p, c, f) => {
    for (const x of [8, 93]) p.rect(x, 26, 4, 90, WOOD, { bevel: 1, tex: woodV }); p.rect(12, 44, 81, 34, dark(WOOD, 0.72), { bevel: 0, edge: false, tex: woodH }); awning(p, c); p.poly([[8, 76], [97, 76], [101, 84], [4, 84]], PALE, { bevel: 1, tex: woodH }); p.poly([[5, 84], [100, 84], [98, 117], [7, 117]], c, { bevel: 2, tex: cloth }); for (const x of [20, 36, 52, 68, 84]) lines(p, dark(c, 0.35), 1.6, [[[x, 90], [x, 117]]]);
    const h = [0, 0.6, -0.5][f || 0]; lines(p, IRON, 1, [[[52, 32], [52, 40]]], FLAT); p.rect(48, 40, 9, 11, dark(IRON, 0.4), { bevel: 1 }); p.glow(52.4, 46 + h, 2.6, FLAME, 11);
  };
  const tag = (p, x, y, t) => { const w = t.length * 4 + 3; p.rect(Math.round(x - w / 2), y - 4, w, 9, PAPER, { bevel: 0 }); write(p, t, Math.round(x - w / 2) + w / 2, y - 2, RED); };
  def('stall', { w: 105, h: 118, scale: 1.3, n: 3 }, (p, f) => {      // heads, one careful owner
    stall(p, RED, f); for (const [x, y, r] of [[18, 70, -0.1], [34, 71, 0.12], [71, 70, 0.05], [87, 71, -0.16]]) skull(p, x, y, 1.05, r); for (const x of [24, 40, 64, 80]) lines(p, STEEL, 1, [[[x, 38], [x, 46]]], FLAT); p.ellipse(24, 51, 5, 6, '#8c6a50', { bevel: 2 }); p.ellipse(80, 51, 5, 6, '#5a7868', { bevel: 2 }); tag(p, 52, 96, 'BOGOF');
  }, (p, f) => {      // boots, in ones
    stall(p, BLUE, f); const boot = (x, y, c, s) => { p.poly([[x - 5, y - 15], [x + 3, y - 15], [x + 3, y - 5], [x + 10 * s, y - 3], [x + 10 * s, y + 1], [x - 5, y + 1]], c, { bevel: 3 }); p.rect(x - 5, y, 15 * s, 2, INK, ON); }; boot(17, 75, '#7a4a30', 0.8); boot(33, 75, '#4a4654', 0.9); boot(66, 75, '#8a5a3a', 0.8); boot(83, 75, '#5c3a40', 0.9); p.limb(86, 60, 87, 52, 2.2, 1.8, BONE, { bevel: 1 }); tag(p, 52, 96, 'PAIRS');
  }, (p, f) => {      // lamps, clocks and bottles from under other people
    stall(p, GREEN, f); p.ellipse(22, 66, 9, 9, PALE, { bevel: 3 }); p.ellipse(22, 66, 6.4, 6.4, PAPER, FLAT); lines(p, INK, 1.2, [[[22, 61], [22, 66], [26, 68]]], FLAT); for (const [x, c] of [[37, '#3f6a50'], [44, '#7a4460'], [64, '#4a6a88']]) { p.poly([[x - 3, 76], [x - 3, 66], [x - 1.2, 63], [x - 1.2, 58], [x + 1.4, 58], [x + 1.4, 63], [x + 3, 66], [x + 3, 76]], c, { bevel: 2, sheen: 0.8 }); }
    p.poly([[74, 76], [76, 60], [92, 60], [94, 76]], GOLD, { bevel: 2, sheen: 0.4 }); p.ellipse(84, 60, 8, 2, dark(GOLD, 0.5), FLAT); p.ellipse(82, 58, 4, 3, BONE, { bevel: 1 }); tag(p, 52, 96, 'LIVE');
  });
  def('rummage', { w: 98, h: 54, scale: 0.62 }, p => {
    for (const x of [12, 86]) { p.limb(x, 26, x - 6, 53, 1.8, 1.6, WOOD, { bevel: 1 }); p.limb(x, 26, x + 6, 53, 1.8, 1.6, WOOD, { bevel: 1 }); } p.poly([[6, 22], [92, 22], [97, 29], [1, 29]], PALE, { bevel: 1, tex: woodH }); p.rect(1, 29, 96, 3, dark(PALE, 0.35), { bevel: 1 });
    p.blob([[8, 26], [14, 15], [26, 11], [36, 18], [40, 26]], '#7c5870', { bevel: 4, tex: cloth }); p.blob([[20, 26], [30, 17], [42, 16], [48, 26]], '#6a7c5a', { bevel: 3, tex: cloth }); bone(p, 46, 24, 62, 16, 2); bone(p, 50, 16, 64, 24, 2); skull(p, 73, 18, 1, 0.2); p.rect(82, 12, 9, 14, IRON, { bevel: 2, sheen: 0.5 }); p.rect(84, 14, 5, 5, '#cfe6ee', ON); tag(p, 50, 38, 'ALL 1');
  });
  def('rack', { w: 76, h: 84, scale: 1 }, p => {      // evening wear
    for (const x of [6, 70]) { p.limb(x, 8, x, 80, 1.6, 1.6, IRON, { bevel: 1, sheen: 0.4 }); p.limb(x - 5, 81, x + 5, 81, 1.8, 1.8, IRON, { bevel: 1 }); } p.limb(5, 9, 71, 9, 1.7, 1.7, STEEL, { bevel: 1, sheen: 0.6 });
    for (const [x, c, l] of [[14, FELT, 60], [25, '#7a3444', 54], [36, '#e0d6c4', 64], [59, '#4c6458', 56]]) { lines(p, STEEL, 1, [[[x, 9], [x, 14]]], FLAT); p.poly([[x - 2, 13], [x + 2, 13], [x + 7, 19], [x + 6, l], [x - 6, l], [x - 7, 19]], c, { bevel: 3, tex: cloth }); }
    lines(p, STEEL, 1, [[[48, 9], [48, 14]]], FLAT); skull(p, 48, 21, 0.8, 0.1); p.limb(48, 28, 48, 46, 1.6, 1.4, OLD, { bevel: 1 }); for (const y of [31, 35, 39]) lines(p, BONE, 1.6, [[[43, y + 1], [48, y], [53, y + 1]]], FLAT); p.limb(46, 47, 45, 64, 1.4, 1.2, BONE, { bevel: 1 }); p.limb(50, 47, 51, 64, 1.4, 1.2, BONE, { bevel: 1 }); tag(p, 58, 40, 'XL');
  });
  def('crates', { w: 62, h: 66, scale: 0.8 }, p => {
    const box = (x, y, w, h, c) => { p.rect(x, y, w, h, c, { bevel: 2, tex: woodH }); for (let v = y + 7; v < y + h - 3; v += 8) p.rect(x, v, w, 1.3, INK, ON); for (const u of [x, x + w - 4]) p.rect(u, y, 4, h, PALE, { bevel: 1, tex: woodV }); }; box(3, 38, 34, 27, WOOD); box(32, 34, 28, 31, dark(WOOD, 0.12)); box(12, 12, 30, 26, WOOD); p.blob([[14, 13], [20, 5], [28, 8], [34, 3], [41, 13]], OLD, { bevel: 3, tex: rough }); bone(p, 20, 10, 32, 5, 1.6); tag(p, 46, 48, 'SALE');
  });

  /* ================================================================ the waiting room */
  const chair = (p, x, c) => { for (const u of [2, 34]) p.limb(x + u, 46, x + u, 67, 1.6, 1.5, IRON, { bevel: 1, sheen: 0.4 }); p.poly([[x + 1, 6], [x + 35, 6], [x + 36, 36], [x, 36]], c, { bevel: 4, tex: cloth }); p.poly([[x, 38], [x + 36, 38], [x + 39, 48], [x - 3, 48]], c, { bevel: 3, light: 0.25 }); p.rect(x - 3, 48, 42, 3, dark(c, 0.4), { bevel: 1 }); };
  const pair = p => { p.limb(4, 52, 96, 52, 1.7, 1.7, IRON, { bevel: 1, sheen: 0.4 }); chair(p, 7, '#4e8078'); chair(p, 56, '#4e8078'); };
  def('chairs', { w: 100, h: 69, scale: 0.76 }, p => pair(p), p => {      // somebody who has not been called yet
    pair(p); p.limb(74, 28, 74, 42, 3, 3, OLD, { bevel: 1 }); p.blob([[63, 24], [74, 20], [85, 24], [84, 42], [64, 42]], '#6a5a6c', { bevel: 4, tex: cloth }); p.limb(68, 43, 66, 62, 2.2, 1.8, BONE, { bevel: 1 }); p.limb(80, 43, 82, 62, 2.2, 1.8, BONE, { bevel: 1 }); for (const x of [64, 84]) p.ellipse(x, 65, 4, 2, BONE, { bevel: 1 }); skull(p, 72, 12, 1.25, -0.22); p.rect(76, 36, 9, 7, PAPER, { bevel: 1 }); write(p, '1', 81, 37, INK); lines(p, '#b8b0b4', 0.9, [[[64, 14], [60, 24]], [[80, 16], [86, 30]]], FLAT);
  }, p => { pair(p); p.poly([[62, 40], [80, 37], [84, 43], [66, 46]], PAPER, { bevel: 1 }); p.poly([[63, 40], [71, 38.6], [74, 44], [66, 45.6]], RED, ON); }, p => { pair(p); p.ellipse(25, 41, 11, 2.8, FELT, { bevel: 1 }); p.poly([[18, 41], [19, 31], [31, 31], [32, 41]], FELT, { bevel: 3 }); p.rect(18, 37, 14, 2.4, RED, ON); });
  def('plant', { w: 46, h: 72, scale: 0.86 }, p => {      // it was here first
    p.poly([[13, 50], [33, 50], [30, 71], [16, 71]], '#a85a3c', { bevel: 3 }); p.rect(11, 47, 24, 5, '#a85a3c', { bevel: 2, light: 0.15 }); p.ellipse(23, 47.6, 9.6, 1.8, SOIL, FLAT); const LEAF = '#9a8448'; for (const [a, b, c, d] of [[23, 24, 16, 8], [23, 22, 31, 5], [22, 28, 8, 18], [24, 28, 38, 20], [22, 34, 5, 38], [24, 34, 41, 40]]) { p.tube([[23, 47], [a, b], [c, d]], 1.4, 0.9, '#6c5a3a', { bevel: 1 }); p.blob([[c - 4, d + 6], [c, d - 3], [c + 4, d + 6], [c + (c < 23 ? -2 : 2), d + 12]], LEAF, { bevel: 2 }); } p.blob([[36, 66], [41, 65], [44, 70], [38, 71]], LEAF, { bevel: 1 });
  });
  def('papers', { w: 66, h: 40, scale: 0.46 }, p => {
    for (const x of [8, 57]) p.limb(x, 20, x, 38, 1.8, 1.6, IRON, { bevel: 1 }); p.poly([[8, 14], [58, 14], [64, 22], [2, 22]], PALE, { bevel: 1, tex: woodH }); p.rect(2, 22, 62, 3, dark(PALE, 0.35), { bevel: 1 }); [[12, 17, RED], [16, 14.6, BLUE], [13, 12, GOLD], [15, 9.6, GREEN]].forEach(([x, y, c]) => { p.poly([[x + 2, y - 2], [x + 20, y - 2], [x + 22, y + 2], [x, y + 2]], c, { bevel: 1 }); p.rect(x, y + 1.4, 22, 1, PAPER, ON); }); p.poly([[39, 15], [50, 13], [55, 18], [43, 20]], PAPER, { bevel: 1 }); lines(p, INK, 0.9, [[[43, 16], [50, 15]], [[45, 18], [51, 17]]]);
  });
  def('board', { w: 74, h: 100, scale: 1.18 }, p => {      // whose turn it is
    p.limb(37, 40, 37, 96, 2.4, 2.4, IRON, { bevel: 2, sheen: 0.4 }); p.ellipse(37, 96, 16, 3.4, IRON, { bevel: 2 }); p.rect(2, 3, 70, 42, WOOD, { bevel: 3, tex: woodH }); p.rect(6, 7, 62, 34, '#17242a', { bevel: 1, edge: false }); write(p, 'NOW', 37, 10, '#d8d0bc'); write(p, '3113', 37, 19, '#8ff0c4', 4, true); p.glow(37, 29, 0.4, '#63d3b4', 24);
    p.rect(27, 58, 21, 17, RED, { bevel: 3 }); p.poly([[33, 72], [42, 72], [43, 82], [32, 82]], PAPER, { bevel: 1 }); write(p, '7', 38, 75, INK); lines(p, INK, 1.4, [[[31, 72], [44, 72]]], FLAT);
  });

  /* ================================================================ the staff plot */
  const mound = (p, x, y, w, h) => { p.blob([[x - w, y], [x - w * 0.7, y - h * 0.8], [x, y - h], [x + w * 0.7, y - h * 0.8], [x + w, y], [x, y + 1.6]], SOIL, { bevel: 6, tex: earth }); for (const [u, v] of [[-0.5, 0.3], [0.1, 0.5], [0.55, 0.25]]) p.ellipse(x + u * w, y - v * h, 2, 1.4, STONE, { bevel: 1 }); };
  def('grave', { w: 88, h: 72, scale: 0.86 }, p => {
    p.poly([[25, 58], [25, 20], [31, 9], [44, 4], [57, 9], [63, 20], [63, 58]], STONE, { bevel: 5, tex: rough }); write(p, 'RIP', 44, 17, dark(STONE, 0.6), 2); lines(p, dark(STONE, 0.5), 1.2, [[[32, 33], [56, 33]], [[35, 38], [53, 38]]]); mound(p, 44, 70, 41, 20);
  }, p => { p.rect(40, 3, 8, 56, PALE, { bevel: 2, tex: woodV }); p.rect(24, 16, 40, 8, PALE, { bevel: 2, tex: woodH }); p.ellipse(44, 20, 3, 3, IRON, { bevel: 1 }); p.part(GREEN, g => { g.lineWidth = 4; g.arc(44, 34, 8, 0, 7); g.stroke(); return 'stroked'; }, { bevel: 2, tex: rough }); mound(p, 44, 70, 41, 20); }, p => {      // finished, and signed
    p.poly([[20, 58], [21, 28], [66, 25], [67, 58]], dark(STONE, 0.12), { bevel: 4, tex: rough }); lines(p, dark(STONE, 0.6), 1.4, [[[28, 36], [58, 34]], [[28, 42], [50, 41]]]); mound(p, 44, 70, 41, 20); spade(p, 70, 54, 0.16, 0.86);
  });
  def('hole', { w: 104, h: 62, scale: 0.68 }, p => {      // six feet, near enough
    mound(p, 80, 46, 22, 25); spade(p, 88, 22, 0.24, 0.4); p.ellipse(46, 49, 44, 12, SOIL, { bevel: 3, tex: earth }); p.poly([[12, 44], [80, 44], [87, 55], [5, 55]], '#0c0709', FLAT); p.poly([[12, 44], [80, 44], [81, 47], [11, 47]], dark(SOIL, 0.45), FLAT); for (const x of [24, 38]) p.limb(x, 54, x + 3, 16, 1.7, 1.6, PALE, { bevel: 1, tex: woodV }); for (const y of [22, 30, 38, 46]) p.limb(24.6 + (54 - y) * 0.07, y, 38.6 + (54 - y) * 0.07, y, 1.4, 1.4, PALE, { bevel: 1 });
    p.poly([[50, 53], [92, 50], [94, 54], [51, 58]], WOOD, { bevel: 1, tex: woodH });
  });
  def('barrow', { w: 92, h: 58, scale: 0.66 }, p => {
    p.limb(8, 24, 40, 36, 1.8, 1.8, PALE, { bevel: 1 }); p.limb(30, 38, 26, 56, 1.8, 1.6, WOOD, { bevel: 1 }); p.blob([[24, 22], [34, 8], [50, 4], [66, 10], [76, 22]], SOIL, { bevel: 6, tex: earth }); bone(p, 44, 12, 58, 5, 1.8); p.poly([[18, 20], [82, 20], [70, 42], [32, 42]], WOOD, { bevel: 3, tex: woodH }); for (const y of [27, 34]) lines(p, dark(WOOD, 0.45), 1.2, [[[20, y], [78, y]]]);
    p.limb(62, 42, 76, 47, 1.8, 1.8, PALE, { bevel: 1 }); p.ellipse(76, 47, 10, 10, IRON, { bevel: 3 }); p.ellipse(76, 47, 6, 6, INK, FLAT); lines(p, STEEL, 1.4, [[[70, 47], [82, 47]], [[76, 41], [76, 53]]], FLAT); p.ellipse(76, 47, 2, 2, STEEL, { bevel: 1 });
  });
  def('tools', { w: 62, h: 82, scale: 0.94 }, p => {
    mound(p, 31, 80, 27, 9); spade(p, 16, 66, -0.1, 1.1); p.limb(33, 74, 34, 14, 1.9, 1.7, WOOD, { bevel: 1, tex: woodV }); p.part(IRON, g => { g.moveTo(16, 21); g.quadraticCurveTo(34, 4, 52, 21); g.lineTo(50, 23); g.quadraticCurveTo(34, 13, 18, 23); g.closePath(); }, { bevel: 2, sheen: 0.6 }); spade(p, 50, 68, 0.12, 0.92); p.poly([[42, 40], [58, 42], [56, 60], [44, 58]], '#7a6a48', { bevel: 3, tex: cloth });      // and somebody's cap
  });
  def('lunch', { w: 62, h: 40, scale: 0.46 }, p => {
    p.poly([[2, 30], [54, 26], [60, 37], [6, 39]], '#7c5a4c', { bevel: 3, tex: cloth }); p.rect(8, 16, 22, 16, '#5c7a8a', { bevel: 2, sheen: 0.4 }); p.rect(8, 21, 22, 1.4, INK, ON); p.part(IRON, g => { g.lineWidth = 1.6; g.arc(19, 16, 5, Math.PI, 0); g.stroke(); return 'stroked'; }, FLAT); p.poly([[33, 33], [43, 24], [53, 33]], PAPER, { bevel: 2 }); p.poly([[35, 33], [51, 33], [50, 35], [36, 35]], '#a8503c', ON); p.rect(35, 34.6, 16, 1.4, PAPER, ON); mug(p, 46, 22);
  });
  const signpost = (p, w, rows, o) => { p.rect(w / 2 - 3, 30, 6, 60, PALE, { bevel: 2, tex: woodV }); p.with({ rot: o && o.rot || 0, ox: w / 2, oy: 24 }, () => { p.rect(2, 4, w - 4, 8 + rows.length * 12, WOOD, { bevel: 3, tex: woodH }); for (const x of [5, w - 7]) p.rect(x, 8, 2, 2, STEEL, ON); }); rows.forEach(([t, c, k], i) => write(p, t, w / 2, 9 + i * 12, c || PAPER, k)); };
  def('yours', { w: 92, h: 94, scale: 1.06 }, p => { signpost(p, 92, [['RESERVED', 0, 2], ['FOR YOU', GOLD, 2]], { rot: -0.03 }); mound(p, 46, 92, 24, 9); });
  /* ================================================================ his first floor, again */
  def('again', { w: 92, h: 94, scale: 1.06 }, p => { signpost(p, 92, [['YOU ARE', 0, 2], ['HERE', 0, 2]], { rot: 0.02 }); p.with({ rot: -0.05, ox: 46, oy: 48 }, () => { p.rect(14, 40, 64, 17, PALE, { bevel: 2, tex: woodH }); }); write(p, 'AGAIN', 46, 44, RED, 2); mound(p, 46, 92, 22, 8); });

  /* ================================================================ in their hands */
  def('mug', { w: 20, h: 22, scale: 0.21 }, p => { p.rect(3, 7, 11, 14, IRON, { bevel: 3, sheen: 0.6 }); p.part(IRON, g => { g.lineWidth = 2; g.arc(14, 13, 4, -1.4, 1.4); g.stroke(); return 'stroked'; }, FLAT); for (const [x, y, r] of [[5, 6, 3], [9, 4.6, 3.2], [12.4, 6.4, 2.6]]) p.ellipse(x, y, r, r * 0.9, PAPER, { bevel: 1 }); });
  def('tag', { w: 22, h: 30, scale: 0.27 }, p => { lines(p, PALE, 1.2, [[[11, 1], [8, 6], [11, 10]]], FLAT); p.poly([[11, 6], [20, 12], [20, 29], [2, 29], [2, 12]], PAPER, { bevel: 2 }); p.ellipse(11, 11, 1.6, 1.6, INK, ON); lines(p, INK, 1, [[[5, 17], [16, 16]]]); write(p, '1', 11, 20, RED, 1); lines(p, RED, 1.2, [[[4, 19], [17, 26]]]); });
  def('ticket', { w: 20, h: 24, scale: 0.23 }, ...[...'4137'].map(q => p => { p.poly([[2, 3], [17, 1], [18, 21], [15, 19], [12, 22], [9, 20], [6, 23], [3, 21]], '#f6d8a0', { bevel: 1 }); write(p, q, 10, 6, INK, 2); }));
  def('spade', { w: 20, h: 72, scale: 0.82, grip: [0.5, 0.42] }, p => spade(p, 10, 56, 0, 1.06));

  /* ---------- answer for these ids, pass everything else on ---------- */
  const memo = {}, was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get }, of = id => (Object.prototype.hasOwnProperty.call(DEFS, id) ? DEFS[id] : null);
  Old.has = id => !!of(id) || was.has.call(Old, id);
  Old.ids = () => was.ids.call(Old).concat(Object.keys(DEFS).filter(k => !/\d$/.test(k)));
  Old.variants = id => { const d = of(id); return d ? Array.from({ length: d.looks }, (_, i) => id + (i || '')) : was.variants.call(Old, id); };
  Old.frames = id => { const d = of(id); return d ? d.n : was.frames.call(Old, id); };
  Old.get = function (id, frame, flame) { const d = of(id); if (!d) return was.get.call(Old, id, frame, flame); const f = (((frame | 0) % d.n) + d.n) % d.n, k = id + '/' + f; return memo[k] || (memo[k] = Object.assign(K.draw(d.w, d.h, p => d.draw(p, f)), { scale: d.scale, lift: 0, frames: d.n }, d.grip ? { grip: d.grip } : null)); };
  const L = MD.PropLights = MD.PropLights || {}; L.sp_guest = [0.5, 3.4, 1, '#ffb860', 0.1]; L.sp_stall = [0.8, 2, 0.4, '#ffc070', 0.08]; L.sp_board = [0.95, 2.6, 0.7, '#7fe0b8', 0.03];
})(typeof window !== 'undefined' ? window : globalThis);
