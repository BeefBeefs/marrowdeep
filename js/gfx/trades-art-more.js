/* Marrowdeep, what the four late trades leave behind (js/trades.js): one coffin for all of them, jars with labels, a barrel for the medical school and a very small theatre.
   Same contract as js/gfx/trades-art.js, which it follows: right for anybody, so whoever is in there does not show. The movement comes from there too (MD.TradeView). */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props, V = MD.TradeView; if (!K || !Old || !V) return;
  const n1 = K.noise(41), n2 = K.noise(67), soil = (x, y) => n1(x >> 1, y >> 1) * 0.9 + n2(x, y) * 0.4, woodV = (x, y) => n2(x, y >> 3) * 0.7, woodH = (x, y) => n2(x >> 3, y) * 0.7, cloth = (x, y) => n1(x >> 1, y >> 1) * 0.35, folds = (x, y) => n2(x >> 1, y >> 4) * 0.5;
  const INK = '#1c0f1c', SOIL = '#7a5238', WOOD = '#a87248', PALE = '#cfa468', IRON = '#8c8a98', GOLD = '#e0b450', LINEN = '#d8cfc0', PAPER = '#f6ecd0', RED = '#b8343a', WAX = '#ecdfb8', FLAME = '#ffb24a', STRAW = '#d9b860';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, ON = { bevel: 0, edge: false, dither: 0, clip: true }, dark = (c, t) => K.mix(c, '#140b16', t), light = (c, t) => K.mix(c, '#fff2d8', t), DEFS = {};
  const def = (id, w, h, scale, draw, n) => { DEFS['trade_' + id] = { w, h, scale, draw, n: n || 1 }; };
  const lines = (p, c, w, list, o) => p.part(c, g => { g.lineWidth = w; for (const l of list) l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); return 'stroked'; }, o || ON);
  const tongue = (p, x, y, w, h, s, c) => p.glowPath(c, g => { g.moveTo(x - w * 0.42, y); g.quadraticCurveTo(x - w * 0.9, y - h * 0.45, x + s, y - h); g.quadraticCurveTo(x + w * 0.9, y - h * 0.45, x + w * 0.42, y); });

  /* ---------- the pallbearer: a tight fit on two trestles, and a cushion where he sat ---------- */
  def('bier', 84, 50, 0.68, p => {
    p.ellipse(42, 47, 38, 3, dark(SOIL, 0.35), { bevel: 1, tex: soil, edge: false });
    for (const x of [19, 63]) { p.limb(x - 1, 34, x - 6, 47, 1.9, 1.6, dark(WOOD, 0.3), { bevel: 1 }); p.limb(x + 1, 34, x + 6, 47, 1.9, 1.6, dark(WOOD, 0.3), { bevel: 1 }); p.rect(x - 8, 33, 16, 3, WOOD, { bevel: 1, tex: woodH }); }
    p.poly([[4, 21], [22, 17], [80, 19], [80, 32], [22, 35], [4, 31]], WOOD, { bevel: 3, tex: woodH }); p.poly([[4, 21], [22, 17], [80, 19], [78, 14], [24, 11], [7, 16]], PALE, { bevel: 2, tex: woodH });      // the side and the lid
    lines(p, dark(WOOD, 0.45), 1.2, [[[4, 22], [22, 18.4], [80, 20.4]], [[22, 18], [22, 35]]]); for (const x of [11, 30, 49, 68]) p.px(x, 18 - (x > 22 ? 2 : 0) + (x >> 5), IRON, 2, 1);
    for (const x of [33, 51, 69]) { p.tube([[x - 5, 25], [x - 4, 29], [x + 4, 29], [x + 5, 25]], 1.1, 1.1, GOLD, { bevel: 1, sheen: 0.7 }); p.px(x - 6, 24, dark(GOLD, 0.3), 2, 2); p.px(x + 4, 24, dark(GOLD, 0.3), 2, 2); }
    p.blob([[42, 13], [43, 8], [51, 9], [59, 8], [60, 13], [51, 14.5]], '#8c3440', { bevel: 3, tex: cloth }); p.px(50, 10, dark('#8c3440', 0.4), 2, 1);      // sat on
    p.poly([[79, 23], [83, 24], [82, 29], [79, 28]], LINEN, { bevel: 1, tex: cloth });      // it did not quite close
  });

  /* ---------- the embalmer: one each, cork on, label straight ---------- */
  const jar = (p, w, h, c, what, tie) => {
    const x = 15, y = 40, t = y - h; p.blob([[x - w, y - 2], [x - w, t + 5], [x - w * 0.62, t], [x + w * 0.62, t], [x + w, t + 5], [x + w, y - 2], [x + w - 2, y], [x - w + 2, y]], light(c, 0.35), { bevel: 3, sheen: 0.8 });
    p.blob([[x - w + 2, y - 3], [x - w + 2, t + 9], [x + w - 2, t + 8], [x + w - 2, y - 3], [x, y - 1.6]], c, { bevel: 2, edge: false, tex: cloth }); p.rect(x - w + 2, t + 8, w * 2 - 4, 1, light(c, 0.6), FLAT); what(p, x, y, t);
    p.rect(x - w * 0.62, t - 4, w * 1.24, 5, tie ? LINEN : PALE, { bevel: 1, tex: tie ? cloth : woodH }); if (tie) { lines(p, RED, 1.2, [[[x - w * 0.6, t], [x + w * 0.6, t]]], FLAT); p.blob([[x - w * 0.8, t + 3], [x - w * 0.5, t], [x + w * 0.5, t], [x + w * 0.8, t + 3]], LINEN, { bevel: 1, tex: cloth }); }
    p.poly([[x - 6, y - 14], [x + 6, y - 14.6], [x + 6, y - 5.4], [x - 6, y - 5]], PAPER, { bevel: 0 }); lines(p, INK, 1.1, [[[x - 4, y - 12], [x + 3, y - 12.3]]]); lines(p, '#8c7c70', 1, [[[x - 4, y - 9.4], [x + 4, y - 9.7]], [[x - 4, y - 7.2], [x + 1, y - 7.4]]]); p.rect(x - w + 2.4, t + 6, 1.6, h - 11, light(c, 0.75), FLAT);
  };
  const drops = l => (p, x, y, t) => { for (const [a, b, r, c] of l) p.ellipse(x + a, t + b, r, r * 0.9, c, { bevel: 1, edge: false }); };
  def('jar', 30, 42, 0.42, p => jar(p, 10, 27, '#8fae52', drops([[-4, 12, 2, '#c8dc8a'], [4, 10.6, 1.4, '#c8dc8a']]), false)); def('jar_b', 30, 42, 0.42, p => jar(p, 8, 33, '#b0704a', drops([[2, 13, 1.6, '#e0a878'], [-2, 17, 1.2, '#e0a878']]), true)); def('jar_c', 30, 42, 0.42, p => jar(p, 12, 23, '#5f9a92', drops([[6, 11, 1.5, '#a8d8cc'], [-7, 11.6, 1.2, '#a8d8cc']]), true));

  /* ---------- the resurrectionist: straw, a lid that is nailed down, and a fish on the side so that nobody asks ---------- */
  def('barrel', 56, 60, 0.66, p => {
    p.ellipse(28, 56, 24, 3.4, dark(SOIL, 0.35), { bevel: 1, tex: soil, edge: false }); p.blob([[11, 13], [45, 13], [50, 34], [46, 56], [10, 56], [6, 34]], WOOD, { bevel: 9, tex: woodV }); lines(p, dark(WOOD, 0.42), 1.1, [[[18, 14], [15, 34], [17.4, 56]], [[28, 14], [28, 56]], [[38, 14], [41, 34], [38.6, 56]]]);
    for (const [y, w] of [[19, 19.6], [49, 20]]) p.poly([[28 - w, y - 1.6], [28, y + 0.4], [28 + w, y - 1.6], [28 + w, y + 2.4], [28, y + 4.4], [28 - w, y + 2.4]], IRON, { bevel: 1, sheen: 0.6 });
    p.ellipse(28, 12, 18, 4.6, PALE, { bevel: 1, tex: woodH }); lines(p, dark(PALE, 0.4), 1, [[[14, 11], [42, 11]], [[13, 14], [43, 14]]]); for (const [a, b, c, d] of [[12, 13, 6, 9], [15, 15, 9, 18], [44, 13, 50, 8], [41, 15, 48, 17], [22, 9, 19, 4], [35, 9, 38, 5]]) p.limb(a, b, c, d, 0.9, 0.7, STRAW, { bevel: 0 });
    p.poly([[14, 28], [42, 28], [42, 43], [14, 43]], PAPER, { bevel: 1 }); p.blob([[18, 35], [23, 31.4], [30, 31.6], [35, 35], [30, 38.6], [23, 38.6]], INK, FLAT); p.poly([[34, 35], [39, 31.6], [38, 35], [39, 38.6]], INK, FLAT); p.px(21, 34, PAPER, 2, 1); lines(p, '#8c7c70', 1, [[[20, 41], [36, 41]]]);      // a fish
    for (const [x, y] of [[15, 29], [40, 29], [15, 41], [40, 41]]) p.px(x, y, IRON, 1, 1); p.poly([[41, 41], [49, 44], [47, 50], [39, 47]], '#c23a34', { bevel: 1 });      // sealed
  });

  /* ---------- the understudy: the curtain comes down, and the candles stay on for the applause ---------- */
  def('curtain', 80, 58, 0.72, (p, f) => {
    p.poly([[4, 50], [76, 50], [79, 56], [1, 56]], WOOD, { bevel: 2, tex: woodH }); for (const x of [8, 69]) p.rect(x, 8, 4, 43, dark(WOOD, 0.15), { bevel: 2, tex: woodV }); for (const x of [10, 71]) p.ellipse(x, 6.6, 3, 3, GOLD, { bevel: 1, sheen: 0.8 });
    p.poly([[13, 12], [68, 12], [70, 50], [11, 50]], RED, { bevel: 2, tex: folds }); lines(p, dark(RED, 0.42), 2, [17, 24, 31, 47, 54, 61].map(x => [[x, 13], [x + (x < 40 ? -1 : 1), 49]])); lines(p, light(RED, 0.18), 1.4, [21, 28, 35, 44, 51, 58, 65].map(x => [[x, 14], [x + (x < 40 ? -1 : 1), 49]])); lines(p, INK, 1.4, [[[40, 13], [40, 50]]]);
    p.blob([[10, 9], [70, 9], [71, 15], [63, 20], [55, 15.6], [48, 21], [40, 16], [32, 21], [25, 15.6], [17, 20], [9, 15]], dark(RED, 0.12), { bevel: 3, tex: cloth }); lines(p, GOLD, 1.5, [[[10, 16], [17, 20.6], [25, 16.4], [32, 21.6], [40, 16.8], [48, 21.6], [55, 16.4], [63, 20.6], [70, 16]], [[11, 48.6], [69, 48.6]]]);
    for (const [i, x] of [[0, 19], [1, 40], [2, 61]]) { p.poly([[x - 5, 52], [x + 5, 52], [x + 4, 56], [x - 4, 56]], GOLD, { bevel: 1, sheen: 0.6 }); p.rect(x - 1.5, 48, 3, 4, WAX, { bevel: 0 }); const k = (f + i) % 3; p.glow(x, 45, 0.5, FLAME, 8); tongue(p, x, 48, 4.4, [7, 8.2, 7.4][k], [0, 0.9, -0.8][k], FLAME); tongue(p, x, 48, 2.2, 4, 0, '#fff2c0'); }
  }, 3);

  /* ---------- answer for these ids, pass everything else on ---------- */
  const memo = {}, was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get }, of = id => { id = String(id); return Object.prototype.hasOwnProperty.call(DEFS, id) ? DEFS[id] : null; };
  Old.has = id => !!of(id) || was.has.call(Old, id); Old.ids = () => was.ids.call(Old).concat(Object.keys(DEFS)); Old.variants = id => (of(id) ? [String(id)] : was.variants.call(Old, id)); Old.frames = id => { const d = of(id); return d ? d.n : was.frames.call(Old, id); };
  Old.get = function (id, frame, flame) { const d = of(id); if (!d) return was.get.call(Old, id, frame, flame); const f = (((frame | 0) % d.n) + d.n) % d.n, k = id + '/' + f; return memo[k] || (memo[k] = Object.assign(K.draw(d.w, d.h, p => d.draw(p, f)), { scale: d.scale, lift: 0, frames: d.n })); };
  Object.assign(V.DUST, { pallbearer: '#a87248', embalmer: '#a8d8cc', resurrectionist: '#d9b860', understudy: '#ffc870' }); V.LIGHT.understudy = [0.35, 1.8, '#ffbe6a', 0.5, 0.12]; V.GLOWS.understudy = 1;
})(typeof window !== 'undefined' ? window : globalThis);
