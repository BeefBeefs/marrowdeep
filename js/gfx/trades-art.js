/* Marrowdeep, what a trade leaves behind where the largest crowd of a floor fell (js/trades.js): graves, the laid out, turned out pockets, a low fire, a circle with nobody in it, a kneeler, candles and a bill.
   Pictures in the contract of props.js, which this extends in place, as scenes-art.js does. They have to be right for anybody: whatever is under the earth, the linen or the canvas, it does not show.
   MD.TradeView: what moves about them. js/gfx/renderer.js lends its tools (bind) and asks up(p) may it be seen yet, pose(p, SP) while drawing it, live(p) once a picture, nod(dt) how far the hands are down. The flat view shows the pictures only. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props; if (!K || !Old) return;
  const n1 = K.noise(83), n2 = K.noise(29), soil = (x, y) => n1(x >> 1, y >> 1) * 0.9 + n2(x, y) * 0.4, woodV = (x, y) => n2(x, y >> 3) * 0.7, woodH = (x, y) => n2(x >> 3, y) * 0.7, cloth = (x, y) => n1(x >> 1, y >> 1) * 0.35, fold = (x, y) => n2(x >> 2, y >> 1) * 0.6;
  const INK = '#1c0f1c', BONE = '#ece0c4', SOIL = '#7a5238', WOOD = '#a87248', PALE = '#cfa468', IRON = '#8c8a98', GOLD = '#e0b450', LINEN = '#d8cfc0', PAPER = '#f6ecd0', RED = '#c23a34', BLOOD = '#a8242c', WAX = '#ecdfb8', FLAME = '#ffb24a', GRAVE = '#63d3b4', CANVAS = '#6e7058', HIDE = '#8a5a40';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, ON = { bevel: 0, edge: false, dither: 0, clip: true }, dark = (c, t) => K.mix(c, '#140b16', t), DEFS = {};
  const def = (id, w, h, scale, draw, n) => { DEFS['trade_' + id] = { w, h, scale, draw, n: n || 1 }; };
  const lines = (p, c, w, list, o) => p.part(c, g => { g.lineWidth = w; for (const l of list) l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); return 'stroked'; }, o || ON);
  const tongue = (p, x, y, w, h, s, c) => p.glowPath(c, g => { g.moveTo(x - w * 0.42, y); g.quadraticCurveTo(x - w * 0.9, y - h * 0.45, x + s, y - h); g.quadraticCurveTo(x + w * 0.9, y - h * 0.45, x + w * 0.42, y); });

  /* ---------- the gravedigger: fresh earth, patted flat, and a board nobody has written on ---------- */
  const mound = p => {
    p.blob([[2, 45], [6, 37], [15, 31], [26, 30], [37, 33], [44, 39], [46, 45]], SOIL, { bevel: 8, tex: soil }); for (const [x, y, r] of [[4, 45, 2.4], [12, 46, 1.8], [43, 45, 2.6], [35, 46, 1.6]]) p.ellipse(x, y, r, r * 0.7, SOIL, { bevel: 1 });
    lines(p, dark(SOIL, 0.4), 1.4, [[[14, 36], [20, 35]], [[27, 36], [34, 37]], [[19, 41], [27, 41]]]);      // the back of a spade
  };
  def('grave', 48, 48, 0.62, p => { p.rect(21, 6, 6, 32, WOOD, { bevel: 2, tex: woodV }); p.with({ rot: -0.06, ox: 24, oy: 16 }, () => p.rect(12, 13, 24, 6, PALE, { bevel: 2, tex: woodH })); p.px(23, 15, IRON, 2, 2); mound(p); });
  def('grave_b', 48, 48, 0.62, p => { p.with({ rot: 0.09, ox: 24, oy: 36 }, () => { p.rect(21, 20, 5, 18, WOOD, { bevel: 2, tex: woodV }); p.rect(11, 9, 26, 14, PALE, { bevel: 2, tex: woodH }); lines(p, dark(PALE, 0.35), 1, [[[13, 14], [35, 13.6]], [[13, 19], [27, 18.6]]]); for (const x of [14, 33]) p.px(x, 15, IRON, 2, 2); }); mound(p); });
  def('grave_c', 48, 48, 0.62, p => { p.with({ rot: -0.05, ox: 24, oy: 36 }, () => { p.part(PALE, g => { g.moveTo(16, 38); g.lineTo(16, 14); g.quadraticCurveTo(24, 3, 32, 14); g.lineTo(32, 38); }, { bevel: 3, tex: woodV }); lines(p, dark(PALE, 0.4), 1.2, [[[24, 8], [23, 36]]]); }); mound(p); });

  /* ---------- the hedge knight: wrapped in a clean sheet, head on a cushion, feet together, hands crossed on a sword as on the tombs of better people ---------- */
  const laid = (p, posy) => {
    p.blob([[1, 27], [2, 21], [9, 19], [18, 20], [20, 27]], '#8c3440', { bevel: 3, tex: cloth }); p.blob([[14, 28], [16, 19], [24, 15], [36, 15], [50, 19], [60, 19], [66, 28]], LINEN, { bevel: 5, tex: fold }); p.blob([[58, 28], [58, 17], [62, 11], [66, 11], [68, 17], [68, 28]], LINEN, { bevel: 3, tex: cloth });
    p.ellipse(11.5, 14.6, 7, 6.4, LINEN, { bevel: 4, tex: cloth }); lines(p, dark(LINEN, 0.4), 1.2, [[[8, 9.6], [7.4, 19.6]], [[13.6, 9], [14.4, 20]]]);
    for (const x of [25, 44, 54]) { lines(p, dark(LINEN, 0.5), 2.6, [[[x, 14], [x + 1.4, 28]]]); lines(p, PALE, 1.4, [[[x, 14], [x + 1.4, 28]]]); }
    p.poly([[33, 11.6], [62, 14.4], [64.4, 16], [62, 17], [33, 15.4]], '#b9c0d0', { bevel: 1, sheen: 0.6 }); p.limb(33, 7.6, 32, 19, 1.5, 1.5, GOLD, { bevel: 1 }); p.limb(32, 13.2, 26, 12.6, 1.4, 1.2, HIDE, { bevel: 1 }); p.ellipse(24.4, 12.4, 2, 2, GOLD, { bevel: 1 });
    p.limb(20, 21, 30, 13.4, 2.5, 2.1, IRON, { bevel: 2, sheen: 0.4 }); p.limb(39, 22, 29, 15.4, 2.5, 2.1, IRON, { bevel: 2, sheen: 0.4 }); for (const [x, y] of [[31, 12.4], [27.6, 14.8]]) p.ellipse(x, y, 2.5, 2.1, HIDE, { bevel: 1 });
    if (posy) { p.limb(47, 17, 52, 11, 0.9, 0.9, '#5f8a48', { bevel: 0 }); for (const [x, y, c] of [[52, 9.6, '#e8d24a'], [55.4, 11.4, '#f0f0e8'], [49, 9.8, '#c86a8a']]) p.ellipse(x, y, 2, 1.9, c, { bevel: 1 }); }
  };
  def('laid', 72, 30, 0.42, p => laid(p, false)); def('laid_b', 72, 30, 0.42, p => laid(p, true));

  /* ---------- the cutpurse: everything with a lining, inside out ---------- */
  const button = (p, x, y, c) => { p.ellipse(x, y, 2.4, 1.7, c, { bevel: 1, sheen: 0.5 }); p.px(x - 1, y, INK); p.px(x + 1, y, INK); }, lining = (p, l) => p.blob(l, '#f0e6d2', { bevel: 3, tex: cloth });
  def('pockets', 44, 34, 0.44, p => {      // a coat
    p.blob([[8, 30], [11, 16], [18, 9], [27, 9], [33, 16], [36, 30]], '#6a4658', { bevel: 7, tex: fold }); p.poly([[17, 9], [22, 16], [27, 9], [24, 7], [20, 7]], dark('#6a4658', 0.4), { bevel: 2 }); lines(p, dark('#6a4658', 0.45), 1.3, [[[22, 16], [22, 30]]]); for (const y of [20, 25]) p.px(24, y, GOLD, 2, 2);
    lining(p, [[12, 19], [6, 21], [2, 27], [5, 32], [10, 30], [13, 24]]); lining(p, [[32, 19], [38, 21], [42, 27], [39, 32], [34, 30], [31, 24]]); lines(p, '#a89a88', 1, [[[9, 22], [6, 29]], [[35, 22], [38, 29]]]); button(p, 20, 32, IRON);
  });
  def('pockets_b', 44, 34, 0.44, p => {      // a purse
    p.blob([[13, 28], [14, 20], [20, 16], [27, 17], [32, 22], [32, 29], [23, 32]], HIDE, { bevel: 5, tex: cloth }); lining(p, [[15, 18], [11, 10], [16, 5], [23, 8], [30, 4], [34, 10], [30, 18], [22, 20]]); p.ellipse(22.4, 10, 5, 2.4, dark(HIDE, 0.55), { bevel: 1, edge: false }); lines(p, GOLD, 1.3, [[[14, 19], [22, 21], [31, 18], [37, 23], [35, 29]]], FLAT); button(p, 8, 30, GOLD); button(p, 40, 31, IRON); button(p, 5, 25, '#c86a8a');
  });
  def('pockets_c', 44, 34, 0.44, p => {      // a boot, held upside down and shaken
    p.blob([[8, 31], [7, 24], [14, 20], [24, 20], [27, 24], [27, 31]], HIDE, { bevel: 5, tex: cloth }); p.poly([[22, 31], [21, 14], [34, 11], [36, 31]], HIDE, { bevel: 5, tex: cloth }); p.rect(7, 29, 30, 3, dark(HIDE, 0.5), { bevel: 1 }); lining(p, [[21, 15], [16, 10], [18, 3], [26, 5], [34, 1], [39, 7], [35, 14], [28, 13]]); lines(p, INK, 1.2, [[[24, 18], [31, 17]], [[24, 22], [32, 21]]]); button(p, 41, 30, GOLD);
  });

  /* ---------- the ash witch: one fire for everybody, burning low ---------- */
  def('pyre', 76, 56, 0.72, (p, f) => {
    p.ellipse(38, 49, 37, 6.6, '#3a3036', { bevel: 3, tex: soil }); for (const [x, y, r] of [[7, 50, 3], [68, 50, 3.4], [20, 53, 2.4], [56, 53, 2.6]]) p.ellipse(x, y, r, r * 0.6, '#8d8580', { bevel: 1 });
    p.blob([[12, 48], [18, 36], [29, 30], [40, 32], [52, 29], [60, 38], [65, 48]], '#2c2026', { bevel: 6, tex: soil }); for (const [a, b, c, d] of [[8, 47, 48, 33], [68, 47, 27, 34], [18, 50, 56, 43], [60, 51, 22, 43]]) { p.limb(a, b, c, d, 3.4, 2.8, dark(WOOD, 0.45), { bevel: 3, tex: woodH }); p.ellipse(a, b, 2.4, 2.6, dark(PALE, 0.25), { bevel: 1 }); }
    const s = [0, 1.8, 0.4, -1.8][f]; for (const [x, y, w, h, k] of [[25, 41, 9, 14, 1], [52, 41, 9, 13, -1], [38, 42, 13, 21, 1], [32, 47, 7, 9, -1], [46, 47, 7, 9, 1]]) { const H = h * [1, 1.16, 0.9, 1.06][(f + (x & 3)) & 3]; p.glow(x, y - H * 0.4, 0.5, '#ff7a2a', h); tongue(p, x, y, w, H, s * k, '#e2532a'); tongue(p, x, y, w * 0.72, H * 0.72, s * k, '#ff9a3a'); tongue(p, x, y, w * 0.38, H * 0.42, 0, '#ffe9a0'); }
    p.glowPath('#ff6a2a', g => { for (const [x, y] of [[17, 47], [30, 50], [44, 50], [58, 48], [38, 49]]) g.rect(x + (f & 1), y, 3, 1); });
  }, 4);

  /* ---------- the bone caller: a circle, two candles, and whoever lay in it has got up ---------- */
  def('circle', 84, 40, 0.52, (p, f) => {
    p.ellipse(42, 28, 40, 11, '#3a3038', { bevel: 2, tex: soil }); p.ellipse(42, 28, 16, 5, INK, { bevel: 1, edge: false }); for (const [x, y, r] of [[25, 29, 3], [29, 24, 2.6], [58, 29, 3.2], [54, 24, 2.4], [33, 33, 2.6], [50, 33, 3], [42, 34, 2.2]]) p.ellipse(x, y, r, r * 0.75, SOIL, { bevel: 1 });
    p.glowPath(GRAVE, g => { g.lineWidth = 1.6; g.ellipse(42, 28, 36, 9.4, 0, 0, 7); g.stroke(); return 'stroked'; }); p.glowPath(GRAVE, g => { g.lineWidth = 1.1; g.ellipse(42, 28, 27, 6.8, 0, 0, 7); for (let i = 0; i < 10; i++) { const a = i * 0.628 + 0.2; g.moveTo(42 + Math.cos(a) * 28.6, 28 + Math.sin(a) * 7.3); g.lineTo(42 + Math.cos(a + (i & 1 ? 0.12 : -0.12)) * 34, 28 + Math.sin(a) * 8.8); } g.stroke(); return 'stroked'; });
    for (const [x, y, h] of [[8, 31, 11], [76, 31, 9]]) { p.blob([[x - 5, y - 6], [x, y - 8], [x + 5, y - 6], [x + 5.4, y - 1], [x + 3, y + 4], [x - 3, y + 4], [x - 5.4, y - 1]], BONE, { bevel: 3 }); p.ellipse(x - 2.2, y - 2, 1.5, 1.6, INK, FLAT); p.ellipse(x + 2.2, y - 2, 1.5, 1.6, INK, FLAT); p.rect(x - 1.6, y - 7 - h, 3.4, h, WAX, { bevel: 1 }); p.glow(x, y - 9 - h, 0.5, GRAVE, 8); tongue(p, x, y - 7 - h, 4, 8 + (f + (x > 40 ? 1 : 0)) % 3, [0, 1, -0.8][f], GRAVE); tongue(p, x, y - 7 - h, 2, 4.4, 0, '#dffbee'); }
    for (const [x, y] of [[41, 37.6], [47, 38.4]]) p.ellipse(x, y, 2, 1.1, dark(SOIL, 0.5), FLAT);      // where he has stepped out of it
  }, 3);

  /* ---------- the flagellant: the board he knelt on, and what they were lent for it ---------- */
  def('kneeler', 64, 40, 0.52, p => {
    for (const [x, y, r] of [[8, 35, 3.6], [15, 38, 1.8], [55, 36, 4], [60, 32, 1.6], [47, 38.6, 1.6], [4, 31, 1.4]]) p.ellipse(x, y, r, r * 0.45, BLOOD, { bevel: 0, edge: false });
    for (const x of [15, 45]) p.rect(x, 27, 5, 10, dark(WOOD, 0.3), { bevel: 2, tex: woodV }); p.poly([[14, 19], [50, 19], [56, 27], [8, 27]], WOOD, { bevel: 2, tex: woodH }); p.rect(8, 27, 48, 4, dark(WOOD, 0.2), { bevel: 1, tex: woodH }); for (const x of [23, 41]) p.ellipse(x, 23, 6.4, 2.4, dark(WOOD, 0.42), { bevel: 1, edge: false });      // two dents
    lines(p, BLOOD, 1.6, [[[27, 21], [30, 25], [29, 31]], [[46, 22], [48, 26]]]); p.limb(40, 4, 33, 20, 2.3, 2.1, HIDE, { bevel: 2 }); lines(p, GOLD, 1.4, [[[37.6, 6], [41.4, 7.6]], [[35.6, 11], [39.4, 12.6]]]);
    for (const [a, b, c, d] of [[27, 23, 20, 34], [31, 27, 28, 37], [35, 26, 36, 37], [38, 24, 43, 35]]) { p.tube([[33, 20], [a, b], [c, d]], 1.1, 0.9, '#5c4a48', { bevel: 1, edge: false }); p.ellipse(c, d, 1.9, 1.7, IRON, { bevel: 1, sheen: 0.8 }); }
  });

  /* ---------- the lamplighter: one each ---------- */
  const candle = (p, f, h, lean) => {
    const y = 40 - h; p.ellipse(13, 42, 11, 3.6, '#8a6a4a', { bevel: 2, sheen: 0.4 }); p.ellipse(13, 41, 8.6, 2.2, dark('#8a6a4a', 0.4), { bevel: 1, edge: false }); p.blob([[7, 42], [9, 39], [10 + lean, y], [16 + lean, y], [17, 39], [20, 42], [13, 43.4]], WAX, { bevel: 3 }); p.limb(9.8 + lean * 0.6, y + 2, 8.8, y + 9, 1.3, 1.7, WAX, { bevel: 1, edge: false }); p.rect(12.4 + lean, y - 3, 1.4, 3, INK, FLAT);
    const x = 13 + lean, s = [0, 1.2, -1][f], H = [10, 11.6, 10.6][f]; p.glow(x, y - 5, 0.5, FLAME, 9); tongue(p, x, y - 1, 5.6, H, s, FLAME); tongue(p, x, y - 1, 3, H * 0.56, 0, '#fff2c0');
  };
  def('candle', 26, 46, 0.5, (p, f) => candle(p, f, 26, 0), 3); def('candle_b', 26, 46, 0.5, (p, f) => candle(p, f, 13, 0), 3); def('candle_c', 26, 46, 0.5, (p, f) => candle(p, f, 19, 1), 3);

  /* ---------- the tollkeeper: tied up neatly, with the bill where it can be seen ---------- */
  def('bill', 72, 58, 0.68, p => {
    p.blob([[2, 56], [6, 40], [16, 30], [30, 25], [44, 26], [57, 32], [66, 42], [70, 56]], CANVAS, { bevel: 12, tex: fold }); for (const l of [[[17, 32], [12, 55]], [[56, 34], [61, 55]], [[4, 48], [22, 46], [50, 47], [68, 49]]]) { lines(p, dark(PALE, 0.55), 3, [l]); lines(p, PALE, 1.4, [l]); }
    p.with({ rot: 0.07, ox: 36, oy: 24 }, () => { p.poly([[22, 4], [50, 4], [50, 40], [46, 43], [41, 40], [36, 43], [31, 40], [26, 43], [22, 40]], PAPER, { bevel: 1 }); lines(p, INK, 2.2, [[[28, 10], [44, 10]]]); for (const y of [16, 20.4, 24.8]) { lines(p, '#8c7c70', 1.3, [[[26, y], [37, y]]]); lines(p, INK, 1.4, [[[42, y], [46, y]]]); } lines(p, INK, 1.2, [[[26, 29], [46, 29]]]); p.ellipse(43, 35, 4.6, 4.4, RED, { bevel: 2 }); lines(p, dark(RED, 0.5), 1, [[[41, 35], [45, 35]], [[43, 33], [43, 37]]]); lines(p, RED, 1.8, [[[26, 34], [34, 34]]]); });
    p.ellipse(36, 5, 2.4, 2.2, IRON, { bevel: 1, sheen: 0.8 }); for (const [x, y] of [[8, 56], [12, 54.6], [15, 56.4]]) p.ellipse(x, y, 3, 1.5, GOLD, { bevel: 1, sheen: 0.7 });
  });

  /* ---------- answer for these ids, pass everything else on ---------- */
  const memo = {}, was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get }, of = id => { id = String(id); return Object.prototype.hasOwnProperty.call(DEFS, id) ? DEFS[id] : null; };
  Old.has = id => !!of(id) || was.has.call(Old, id); Old.ids = () => was.ids.call(Old).concat(Object.keys(DEFS)); Old.variants = id => (of(id) ? [String(id)] : was.variants.call(Old, id)); Old.frames = id => { const d = of(id); return d ? d.n : was.frames.call(Old, id); };
  Old.get = function (id, frame, flame) { const d = of(id); if (!d) return was.get.call(Old, id, frame, flame); const f = (((frame | 0) % d.n) + d.n) % d.n, k = id + '/' + f; return memo[k] || (memo[k] = Object.assign(K.draw(d.w, d.h, p => d.draw(p, f)), { scale: d.scale, lift: 0, frames: d.n })); };

  /* ================================================================ what moves about them */
  const LIST = MD.Trades ? MD.Trades.LIST : {}, V = MD.TradeView = {}, RISE = 0.34, LATE = 3; let kit = null, born = new WeakMap(), bent = 0;
  const LIGHT = { ashwitch: [0.35, 3, '#ff8a3c', 1.1, 0.2], bonecaller: [0.35, 1.9, '#63d3b4', 0.6, 0.06], lamplighter: [0.4, 1.7, '#ffbe6a', 0.42, 0.14] };      // height, radius, colour, strength, flicker
  const DUST = { gravedigger: '#7a5238', hedgeknight: '#d8cfc0', cutpurse: '#c8bca8', ashwitch: '#ff8a3c', bonecaller: '#63d3b4', flagellant: '#c22a30', lamplighter: '#ffc870', tollkeeper: '#f2e8cc' }, GLOWS = { ashwitch: 1, bonecaller: 1, lamplighter: 1 };
  Object.assign(V, { LIGHT, DUST, GLOWS });      // js/gfx/trades-art-more.js adds to them
  V.bind = k => { kit = k; }; V.forget = () => { born = new WeakMap(); bent = 0; };
  /* played fast the sim is further on than the picture of whoever falls: nothing stands there before he is down */
  V.up = function (p, now, time) {
    if (born.has(p)) return true; const near = LIST[p.trade] && LIST[p.trade].lay === 'one' ? 0.75 : 0.45; for (const v of kit.vis.values()) if (v.dead >= 0 && Math.hypot(v.x - p.x, v.z - p.y) < near) return false;
    if (now - p.at > LATE) { born.set(p, -99); return true; } born.set(p, time); const { part, burst, ring, count, rnd, SH } = kit, c = DUST[p.trade], lit = GLOWS[p.trade];
    burst(p.x, 0.05, p.y, c, lit ? 10 : 12, 1.1, 0.024, 0.6, lit ? { boost: 1.4, grav: 2, up: 1 } : { grav: 5, solid: true, up: 1 }); if (p.trade === 'bonecaller') ring(p.x, 0.04, p.y, 0.2, 1.2, 0.7, GRAVE, 0.14);
    if (p.trade === 'gravedigger') for (let i = 0; i < count(3); i++) { const s = part(p.x + rnd(-0.2, 0.2), 0.1, p.y + rnd(-0.1, 0.1), '#8a7a6c', rnd(0.6, 1), 0.06); s.shape = SH.smoke; s.add = 0; s.a = 0.4; s.s1 = 0.22; s.vy = rnd(0.15, 0.35); s.lit = true; } return true;
  };
  V.pose = function (p, SP, time, reduced) { const t = born.get(p), k = t == null || reduced ? 1 : Math.min(1, Math.max(0, (time - t) / RISE)), up = 1 - (1 - k) * (1 - k); SP.sy = Math.max(0.05, up + (k < 1 ? Math.sin(k * Math.PI) * 0.1 : 0)); if (LIGHT[p.trade]) { SP.glow = 1.8; SP.base = 0.7; } };
  V.live = function (p, dt, d) {
    const L = LIGHT[p.trade]; if (!L || d > 9) return; const { part, putLight, flicker, lin, times, rnd, boost, SH } = kit, c = lin(L[2]), f = L[3] * flicker(p.x * 5 + p.y, L[4]) * Math.min(1, (9 - d) / 2) * 2; putLight(p.x, L[0], p.y, L[1], c[0] * f, c[1] * f, c[2] * f, -1, 0, 0); if (p.trade !== 'ashwitch' || d > 6) return;
    for (let i = times(dt * 5); i > 0; i--) { const q = part(p.x + rnd(-0.22, 0.22), rnd(0.15, 0.35), p.y + rnd(-0.1, 0.1), Math.random() < 0.5 ? '#ffb050' : '#ff6a2a', rnd(0.6, 1.2), rnd(0.012, 0.022)); q.vy = rnd(0.3, 0.7); q.wob = 0.25; q.s1 = 0; boost(q, 1.5); }
    for (let i = times(dt * 2.4); i > 0; i--) { const q = part(p.x + rnd(-0.15, 0.15), 0.45, p.y, '#6c6064', rnd(1, 1.6), 0.06); q.shape = SH.smoke; q.add = 0; q.a = 0.28; q.s1 = 0.24; q.vy = rnd(0.25, 0.45); q.lit = true; }
  };
  /* the gesture. A spade digs, a sword salutes, everybody else bends down to it */
  V.act = function (d) { if (d.paid || d.spent) return; if (d.id === 'gravedigger') kit.swing(); else if (d.id === 'hedgeknight') kit.swing('raise'); else bent = 1; if (d.id === 'flagellant') kit.wound(0.45, 'phys'); };
  V.nod = (dt, reduced) => { if (bent <= 0) return 0; bent = Math.max(0, bent - dt * 1.7); return reduced ? 0 : Math.sin(bent * Math.PI) * 0.4; };
})(typeof window !== 'undefined' ? window : globalThis);
