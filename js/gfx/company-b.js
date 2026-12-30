/* Pictures of what comes along from a burial, part b (js/company-b.js): things that lie by his way (ids bury_...), figures and things that come and go, and his own footprints the wrong way round.
   MD.CompanyArtB.hang() is called by the first descent of somebody who is buried like that, and puts these pictures behind what passes by (MD.Passing.watch, drawn by both views) and behind the snail's trail
   (MD.SnailArt.trail and flat). For everybody else nothing is different, not even the calls. It reads run.burial and changes nothing of the descent. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props, A = MD.CompanyArtB = {}; if (!K || !Old) { A.hang = () => {}; return; }
  const n1 = K.noise(47), n2 = K.noise(91), soil = (x, y) => n1(x >> 1, y >> 1) * 0.9 + n2(x, y) * 0.4, woodV = (x, y) => n2(x, y >> 3) * 0.7, woodH = (x, y) => n2(x >> 3, y) * 0.7, cloth = (x, y) => n1(x >> 1, y >> 1) * 0.35, wool = (x, y) => n2(x >> 1, y >> 1) * 0.5;
  const INK = '#1c0f1c', BONE = '#ece0c4', SOIL = '#7a5238', WOOD = '#a06a40', PALE = '#cfa468', IRON = '#8c8a98', GOLD = '#e0b450', PAPER = '#f6ecd0', RED = '#c8342e', GRAVE = '#63d3b4', HAM = '#d87468', FAT = '#f4dcc6';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, ON = { bevel: 0, edge: false, dither: 0, clip: true }, B1 = { bevel: 1 }, B2 = { bevel: 2 }, dark = (c, t) => K.mix(c, '#140b16', t), DEFS = {};
  const def = (id, w, h, scale, draw, n) => { DEFS['bury_' + id] = { w, h, scale, draw, n: n || 1 }; };
  const lines = (p, c, w, list, o) => p.part(c, g => { g.lineWidth = w; for (const l of list) l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); return 'stroked'; }, o || ON);

  /* ---------- after a long wake: a stool, a plate, a card with a black edge ---------- */
  const stool = p => { for (const [x, y] of [[15, 57], [28, 59], [41, 57]]) p.limb(28 + (x - 28) * 0.6, 38, x, y, 2.4, 2, dark(WOOD, 0.15), { bevel: 2, tex: woodV }); p.ellipse(28, 38, 21, 5.4, WOOD, { bevel: 2, tex: woodH }); p.ellipse(28, 35.4, 21, 5, PALE, { bevel: 2, tex: woodH }); }, plate = p => { p.ellipse(26, 33.6, 17, 4.4, '#dfe4ea', { bevel: 1, sheen: 0.5 }); p.ellipse(26, 32.8, 12, 2.8, '#b9c2cc', { bevel: 1, edge: false }); };
  const card = p => p.with({ x: 45, y: 27, rot: 0.1 }, () => { p.rect(-6, -9, 12, 16, INK, FLAT); p.rect(-4.6, -7.6, 9.4, 13.2, PAPER, { bevel: 0 }); for (const y of [-5, -2, 1]) p.rect(-3, y, y ? 6 : 4, 1, '#7a6a60', FLAT); });
  def('plate', 56, 62, 0.62, p => {
    stool(p); card(p); plate(p); p.limb(9, 21, 17, 24, 2.2, 2.2, BONE, B1); for (const y of [18.8, 22.4]) p.ellipse(7.4, y, 2.6, 2.4, BONE, B1);
    p.blob([[14, 28], [15, 17], [24, 11], [35, 14], [40, 23], [37, 31], [25, 33.6]], FAT, { bevel: 4 }); p.blob([[18, 28], [19, 19], [26, 14.6], [34, 17], [37, 23.6], [34, 29.6], [25, 31.4]], HAM, { bevel: 5, tex: cloth }); p.ellipse(29, 22, 3.6, 3, FAT, B1); p.ellipse(29, 22, 1.6, 1.4, BONE, FLAT); lines(p, '#a84848', 1.2, [[[21, 26], [25, 18]], [[26, 29], [33, 27]]]);
  });
  def('plate_out', 56, 62, 0.62, p => { stool(p); card(p); plate(p); p.limb(18, 30, 30, 27.6, 2, 2, BONE, B1); for (const [x, y] of [[16.6, 28.6], [17.6, 31.8], [31.4, 25.8], [32, 29.4]]) p.ellipse(x, y, 2.4, 2.2, BONE, B1); for (const [x, y] of [[23, 33], [36, 32], [27, 34]]) p.px(x, y, HAM, 2, 1); });

  /* ---------- in two boxes ---------- */
  const COFFIN = (x, y, w, h) => [[x + w * 0.27, y], [x + w * 0.73, y], [x + w, y + h * 0.26], [x + w * 0.78, y + h], [x + w * 0.22, y + h], [x, y + h * 0.26]];
  const inner = (p, x, y, w, h) => { p.poly(COFFIN(x, y, w, h), PALE, { bevel: 3, tex: woodV }); lines(p, dark(PALE, 0.4), 1.2, [COFFIN(x + 3, y + 3, w - 6, h - 6).concat([[x + 3 + (w - 6) * 0.27, y + 3]])]); p.rect(x + w / 2 - 1.4, y + h * 0.2, 3, h * 0.36, GOLD, { bevel: 1, sheen: 0.6 }); p.rect(x + w * 0.3, y + h * 0.29, w * 0.4, 3, GOLD, { bevel: 1, sheen: 0.6 }); for (const u of [0.13, 0.8]) p.rect(x + w * u, y + h * 0.36, 2, 5, IRON, ON); };
  def('box', 64, 96, 1.02, p => { p.poly([[46, 4], [60, 8], [62, 88], [50, 92]], dark(WOOD, 0.3), { bevel: 2, tex: woodV }); p.poly(COFFIN(2, 1, 50, 93), WOOD, { bevel: 4, tex: woodV }); p.poly(COFFIN(8, 8, 38, 80), dark(WOOD, 0.72), { bevel: 1, edge: false }); inner(p, 13, 16, 28, 70); for (const [x, y] of [[5, 28], [47, 28], [14, 90], [38, 90]]) p.rect(x, y, 3, 3, IRON, ON); });
  def('box_small', 40, 76, 0.8, p => inner(p, 3, 2, 34, 73));
  def('box_broken', 84, 46, 0.6, p => {
    p.ellipse(42, 40, 40, 5, dark(SOIL, 0.25), { bevel: 2, tex: soil }); for (const [x, y, w, r, c] of [[4, 32, 46, -0.12, 0.2], [34, 34, 44, 0.16, 0.05], [12, 24, 40, 0.22, 0], [30, 22, 48, -0.3, 0.12]]) p.with({ x, y, rot: r }, () => { p.poly([[0, 1], [w - 5, 0], [w, 3], [w - 4, 5], [w - 1, 8], [0, 9], [3, 6], [-1, 4]], dark(WOOD, c), { bevel: 2, tex: woodH }); p.px(4, 4, IRON, 2, 2); p.px(w - 10, 4, IRON, 2, 2); });
    p.with({ x: 34, y: 1, rot: 0.24 }, () => { p.poly([[2, 0], [18, 1], [22, 12], [15, 16], [17, 22], [10, 34], [4, 34], [0, 12]], WOOD, { bevel: 3, tex: woodV }); p.rect(8, 7, 3, 12, GOLD, { bevel: 1, sheen: 0.6 }); p.rect(4, 10, 11, 3, GOLD, { bevel: 1, sheen: 0.6 }); });
  });

  /* ---------- in his good coat: what the admirer holds up ---------- */
  def('mirror', 34, 48, 0.44, p => {
    p.limb(17, 33, 17, 45, 2.6, 3, GOLD, { bevel: 2, sheen: 0.6 }); p.ellipse(17, 18, 15.4, 17, GOLD, { bevel: 3, sheen: 0.7 }); p.ellipse(17, 18, 11.6, 13.2, '#a9c6d2', { bevel: 1, edge: false }); p.ellipse(17, 1.8, 3, 1.8, GOLD, B1);
    p.part('#2f3656', g => { g.moveTo(5, 32); g.lineTo(8, 19); g.lineTo(13, 15.4); g.lineTo(21, 15.4); g.lineTo(26, 19); g.lineTo(29, 32); }, { bevel: 2, clip: true, edge: false }); p.part(GOLD, g => { g.lineWidth = 3.6; g.ellipse(17, 18, 13.4, 15, 0, 0, 7); g.stroke(); return 'stroked'; }, { bevel: 1, sheen: 0.7, clip: true });
    p.poly([[13.4, 16], [20.6, 16], [17, 26]], PAPER, FLAT); p.poly([[16, 17], [18, 17], [18.6, 23], [17, 25], [15.4, 23]], '#6a1e2c', FLAT); p.ellipse(17, 11.6, 3.8, 4.2, BONE, { bevel: 2 }); p.px(15, 11, INK, 1, 2); p.px(18, 11, INK, 1, 2); p.ellipse(23.4, 20.6, 1.9, 1.8, RED, FLAT); p.part('#f2fbff', g => { g.lineWidth = 1.3; g.moveTo(8.4, 13); g.lineTo(12, 7.6); g.stroke(); return 'stroked'; }, ON);
  });

  /* ---------- in soft ground: he has moved the spikes ---------- */
  const hill = p => { p.blob([[1, 47], [6, 37], [16, 30], [30, 27], [45, 30], [55, 38], [60, 47]], SOIL, { bevel: 9, tex: soil }); for (const [x, y, r] of [[5, 47, 2.6], [56, 46.6, 2.8], [47, 47, 1.8], [15, 47.4, 2]]) p.ellipse(x, y, r, r * 0.7, SOIL, B1); };
  const mole = p => {
    p.ellipse(30, 31, 13, 4.4, dark(SOIL, 0.7), { bevel: 1, edge: false }); p.blob([[20, 34], [20, 21], [25, 13], [34, 13], [40, 21], [40, 34], [30, 36]], '#4c4258', { bevel: 6, tex: cloth }); p.blob([[23, 25], [26, 21], [34, 21], [37, 25], [30, 29.6]], '#6a5e78', { bevel: 3 }); p.ellipse(30, 24.6, 3.2, 2.4, '#f09a9a', { bevel: 1, sheen: 0.6 }); for (const x of [24.6, 34.4]) p.px(x, 19, '#fff2d0', 2, 1);
    for (const [x, s] of [[17, 1], [43, -1]]) { p.ellipse(x, 33, 5, 3.6, '#e89a90', { bevel: 2 }); for (const k of [-3, 0, 3]) p.limb(x + k, 35, x + k - s * 0.4, 38.4, 1, 0.7, BONE, FLAT); }
    p.blob([[21, 15], [23, 8], [37, 8], [39, 15], [30, 16.4]], '#c89a3a', { bevel: 3, sheen: 0.3 }); p.rect(19, 14, 22, 2, '#a87c2c', B1); p.ellipse(30, 10, 3, 3, IRON, B1); p.glow(30, 10, 1.7, '#ffd890', 7);      // he works here
  };
  def('mole', 62, 50, 0.52, p => { hill(p); mole(p); for (const [x, y] of [[13, 42], [48, 42], [30, 43]]) p.ellipse(x, y, 2.4, 1.6, dark(SOIL, 0.3), B1); });
  def('mole_trap', 62, 50, 0.52, p => { for (const [a, b, c, d] of [[8, 42, 3, 23], [52, 42, 59, 20], [46, 38, 50, 15]]) p.poly([[a - 3, b], [a + 3, b], [c, d]], '#b8bcc8', { bevel: 2, sheen: 0.7 }); hill(p); mole(p); p.poly([[10, 47], [17, 45], [5, 32]], '#b8bcc8', { bevel: 2, sheen: 0.7 }); p.poly([[45, 46], [51, 47], [57, 33]], '#b8bcc8', { bevel: 2, sheen: 0.7 }); });

  /* ---------- at a crossroads: it stays in for as long as the fight lasts ---------- */
  def('stake', 46, 46, 0.44, p => { p.ellipse(8, 38, 6.4, 5, '#7a1c26', { bevel: 1 }); p.ellipse(8, 38, 4, 3, INK, FLAT); p.part(PALE, g => { g.moveTo(6, 40); g.lineTo(10, 30); g.lineTo(33, 5); g.lineTo(42, 13); g.lineTo(17, 37); }, { bevel: 4, tex: (x, y) => n2((x - y) >> 3, (x + y) >> 1) * 0.7 }); p.poly([[31, 6], [35, 2], [44, 10], [40, 15]], WOOD, { bevel: 2 }); lines(p, RED, 3, [[[24, 14], [33, 23]]]); lines(p, dark(PALE, 0.4), 1, [[[14, 34], [30, 17]], [[34, 12], [37, 11]]]); });

  /* ---------- buried alive: from the ceiling, on its string ---------- */
  def('bell', 48, 100, 0.66, (p, f) => {
    const s = [0, 0.34, -0.34][f], turn = (r, fn) => p.with({ rot: r, ox: 24, oy: 60 }, fn); lines(p, '#d8c090', 2.2, [[[24, 0], [24, 60]]], FLAT); for (let y = 2; y < 58; y += 5) p.px(23, y, '#8a6a40', 2, 2);
    turn(s * 1.7, () => { p.limb(24, 78, 24, 91, 1.4, 1.4, IRON, B1); p.ellipse(24, 92, 3.4, 3.4, IRON, { bevel: 2, sheen: 0.6 }); }); turn(s, () => { p.ellipse(24, 61, 4.4, 4, GOLD, { bevel: 2, sheen: 0.6 }); p.part(GOLD, g => { g.moveTo(17, 64); g.quadraticCurveTo(24, 58, 31, 64); g.quadraticCurveTo(34, 76, 40, 85); g.lineTo(8, 85); g.quadraticCurveTo(14, 76, 17, 64); }, { bevel: 7, sheen: 0.7 }); p.rect(6, 84, 36, 4, GOLD, { bevel: 2, sheen: 0.6 }); lines(p, dark(GOLD, 0.45), 1.4, [[[13, 80], [35, 80]]]); });
    if (f) for (const x of f === 1 ? [[2, 70, 1], [44, 92, -1]] : [[46, 70, -1], [4, 92, 1]]) p.part('#ffe9a8', g => { g.lineWidth = 1.8; g.arc(x[0] + x[2] * 6, x[1], 6, x[2] > 0 ? 2.3 : -0.9, x[2] > 0 ? 4 : 0.9); g.stroke(); return 'stroked'; }, FLAT);
  }, 3);

  /* ---------- without a stone: the list goes on ---------- */
  def('list', 36, 58, 0.58, p => {
    p.poly([[4, 6], [31, 3], [32, 40], [28, 50], [33, 56], [9, 57], [5, 50], [3, 40]], PAPER, { bevel: 1, tex: cloth }); p.ellipse(18, 5, 15, 3, dark(PAPER, 0.18), { bevel: 2 }); p.ellipse(21, 55, 13, 2.6, dark(PAPER, 0.18), { bevel: 2 });
    for (let y = 11, i = 0; y < 50; y += 4.4, i++) { p.rect(7, y, [15, 12, 17, 13][i % 4], 1.6, '#5a4a48', ON); p.rect(26, y - 0.6, 3, 2.6, i % 3 === 1 ? RED : '#8a7a6c', ON); } lines(p, RED, 2, [[[6, 34.6], [24, 33.4]]]); p.limb(28, 24, 34, 14, 1.4, 1.4, '#d8a03a', B1); p.px(26, 25, INK, 2, 2);
  });

  /* ---------- in two places ---------- */
  const heart = (p, x, y, k, c, o) => p.part(c, g => { g.moveTo(x, y + 6 * k); g.bezierCurveTo(x - 9 * k, y - 1 * k, x - 5 * k, y - 8 * k, x, y - 3 * k); g.bezierCurveTo(x + 5 * k, y - 8 * k, x + 9 * k, y - 1 * k, x, y + 6 * k); }, o || { bevel: 3, sheen: 0.4 });
  def('parcel', 60, 52, 0.52, p => {
    p.poly([[3, 20], [16, 9], [57, 12], [47, 24]], '#d8aa70', { bevel: 1, tex: cloth }); p.poly([[3, 20], [47, 24], [46, 50], [4, 46]], '#c08c54', { bevel: 2, tex: cloth }); p.poly([[47, 24], [57, 12], [56, 37], [46, 50]], '#94663c', { bevel: 2, tex: cloth });
    lines(p, PAPER, 2, [[[24, 22], [24, 48]], [[24, 22], [36, 10.6]], [[4, 33], [46, 37]], [[46, 37], [57, 25]]]); for (const s of [-1, 1]) p.part(PAPER, g => { g.lineWidth = 2.2; g.ellipse(31 + s * 7, 11, 6, 3.6, s * 0.35, 0, 7); g.stroke(); return 'stroked'; }, FLAT); p.ellipse(31, 13, 2.4, 2, PAPER, B1);
    heart(p, 24, 34.6, 1.5, RED); p.rect(34, 25.6, 9, 8, PAPER, ON); p.rect(35.6, 27, 6, 5, '#4a7a9a', ON); lines(p, INK, 1, [[[31, 27], [41, 29]], [[31, 29.4], [41, 31.4]]]); lines(p, '#6a4a30', 1.2, [[[8, 40], [18, 41]], [[8, 43], [15, 43.8]]]);
  });
  def('parcel_out', 60, 52, 0.52, p => {
    p.poly([[4, 44], [1, 34], [12, 38], [14, 27], [27, 36], [40, 25], [44, 37], [58, 33], [54, 46], [30, 51]], '#c08c54', { bevel: 3, tex: cloth }); p.poly([[14, 44], [20, 38], [40, 38], [46, 44], [30, 48]], '#e8d6b0', { bevel: 1, tex: cloth }); lines(p, PAPER, 1.8, [[[6, 48], [14, 46], [18, 50], [27, 49]]], FLAT); heart(p, 47, 41, 1.1, RED);
  });

  /* ---------- on the wrong side of the wall: a rope for a tie ---------- */
  def('neighbour', 58, 92, 0.98, (p, f) => {
    const C = '#7fb8aa', S = '#a9d8ca', H = '#4a5a62', up = f ? 1 : 0; p.blob([[17, 36], [28, 31], [39, 36], [43, 60], [42, 82], [36, 88], [31, 82], [26, 90], [20, 82], [14, 87], [13, 60]], C, { bevel: 8, tex: cloth, dark: 0.12 }); p.poly([[24, 34], [32, 34], [30, 58], [26, 58]], S, { bevel: 1 });
    p.limb(17, 40, 10, 56, 3.6, 2.8, C, B2); p.limb(10, 56, 16, 64, 2.6, 2.4, C, B2); p.ellipse(17, 66, 2.8, 2.6, S, B1);
    if (up) { p.limb(39, 40, 49, 30, 3.6, 2.8, C, B2); p.limb(49, 30, 45, 15, 2.6, 2.2, C, B2); p.ellipse(44.4, 13, 3, 2.8, S, B1); } else { p.limb(39, 40, 46, 55, 3.6, 2.8, C, B2); p.ellipse(46, 58, 2.8, 2.8, S, B1); }
    p.ellipse(28, 22, 9.4, 10, S, { bevel: 5 }); for (const x of [24, 32]) { p.ellipse(x, 21, 2, 2.4, INK, FLAT); p.px(x - 0.5, 20, '#e8fff6', 1, 1); } p.limb(23, 26.6, 33, 26.6, 1.3, 1.3, H, FLAT); p.part(INK, g => { g.lineWidth = 1.1; g.moveTo(25, 29); g.quadraticCurveTo(28, 31.4, 31.4, 28.6); g.stroke(); return 'stroked'; }, ON);
    p.tube([[19, 33], [28, 36], [37, 33]], 1.8, 1.8, PALE, B1); p.tube([[29, 36], [30, 44], [28, 54]], 1.7, 1.5, PALE, B1); for (const y of [39, 43, 47, 51]) p.px(28, y, '#8a6438', 3, 1);
    p.with(up ? { x: 9, y: 0, rot: 0.42, ox: 28, oy: 12 } : {}, () => { p.poly([[20, 12], [21, 1], [35, 1], [36, 12]], H, { bevel: 3, tex: cloth }); p.rect(20, 8.4, 16, 2.6, '#2e3a44', ON); p.ellipse(28, 12.4, 13, 2.8, H, B2); });
  }, 2);

  /* ---------- on the parish's money ---------- */
  def('coin', 34, 34, 0.27, (p, f) => { const w = [14, 9, 3.4, 9][f]; p.ellipse(17, 31, 13, 2, dark(SOIL, 0.4), FLAT); p.ellipse(17 + (w < 14 ? 1.6 : 0), 16, w, 14, dark(GOLD, 0.35), B1); p.ellipse(17, 16, w, 14, GOLD, { bevel: 3, sheen: 0.9 }); if (w > 5) { const k = w / 14; p.ellipse(17, 14, 6.2 * k, 6, dark(GOLD, 0.25), { bevel: 2 }); p.rect(17 - 3.4 * k, 17, 6.8 * k, 5, dark(GOLD, 0.25), B1); for (const s of [-1, 1]) p.ellipse(17 + s * 2.6 * k, 14, 1.7 * k, 2, INK, FLAT); } if (!f) { p.glow(10, 7, 1.3, '#fff2c0', 6); } }, 4);
  def('boy', 46, 66, 0.72, (p, f) => {      // 0, 1: he runs, seen from behind. 2: he looks round
    const run = f < 2, a = f ? -1 : 1, SHIRT = '#c4b8a0', SKIN = '#e0a888', BOOT = '#4a2c20', TRS = '#5a5470'; const boot = (x, y, up) => { p.with({ x, y, rot: up ? 0.7 : 0 }, () => { p.rect(-5, -11, 10, 11, BOOT, { bevel: 3, tex: cloth }); p.blob([[-6, -4], [6, -4], [9, 1], [7, 4], [-6, 4]], BOOT, { bevel: 3 }); p.rect(-6, 3, 14, 2, INK, ON); p.rect(-5, -11, 10, 2.4, '#7a5038', ON); }); };
    if (run) { p.limb(20, 42, 17 - a * 2, 52, 3, 2.4, TRS, B2); p.limb(27, 42, 30 - a * 2, 52, 3, 2.4, TRS, B2); boot(16, a > 0 ? 61 : 55, a < 0); boot(31, a > 0 ? 55 : 61, a > 0); } else { p.limb(20, 42, 18, 52, 3, 2.4, TRS, B2); p.limb(27, 42, 30, 52, 3, 2.4, TRS, B2); boot(15, 61); boot(31, 61); }
    p.blob([[14, 25], [23, 22], [33, 25], [34, 42], [23, 46], [13, 42]], SHIRT, { bevel: 5, tex: cloth }); lines(p, '#6a4a38', 2, [[[18, 24], [27, 45]], [[29, 24], [20, 45]]]); p.poly([[25, 34], [31, 33], [31, 40], [26, 41]], '#8a5a6a', B1);
    if (run) { p.limb(14, 27, 8, 34 - a * 5, 2.8, 2.2, SHIRT, B2); p.ellipse(7, 35 - a * 6, 2.4, 2.4, SKIN, B1); p.limb(33, 27, 39, 34 + a * 5, 2.8, 2.2, SHIRT, B2); p.ellipse(40, 35 + a * 6, 2.4, 2.4, SKIN, B1); } else { p.limb(14, 27, 11, 37, 2.8, 2.2, SHIRT, B2); p.ellipse(11, 39, 2.4, 2.4, SKIN, B1); p.limb(33, 27, 37, 37, 2.8, 2.2, SHIRT, B2); p.ellipse(37, 39, 2.4, 2.4, SKIN, B1); }
    p.ellipse(23, 14, 8.4, 9, run ? '#7a4a2c' : SKIN, { bevel: 4 }); p.ellipse(14.6, 15, 1.8, 2.4, SKIN, B1); p.ellipse(31.4, 15, 1.8, 2.4, SKIN, B1); p.blob([[14, 12], [16, 4], [24, 2], [31, 5], [32.6, 12], [23, 13.4]], '#6e6a4e', { bevel: 3, tex: cloth }); p.ellipse(23.6, 3, 2, 1.4, '#6e6a4e', B1);
    if (!run) { p.poly([[14, 11], [32, 11], [35, 14], [22, 14.6], [12, 14]], dark('#6e6a4e', 0.25), B1); p.px(19, 16, INK, 2, 3); p.px(26, 16, INK, 2, 3); p.ellipse(23, 21, 1.8, 1.3, '#7a3030', FLAT); } else p.rect(20, 21, 7, 3, SKIN, B1);
  }, 3);

  /* ---------- standing up ---------- */
  def('sheep', 58, 46, 0.5, (p, f) => {
    const j = f === 1, W = '#dfe6f0', D = '#3c3a50'; for (const [x, d] of [[16, -1], [22, -0.6], [35, 0.6], [41, 1]]) p.limb(x, 32, x + (j ? d * 7 : d), j ? 38 : 44, 2, 1.6, D, B1);
    for (const [x, y, r] of [[16, 25, 8], [24, 21, 9], [34, 21, 9], [42, 25, 8], [22, 29, 8], [32, 30, 8.6], [40, 30, 7], [49, 24, 3.6]]) p.ellipse(x, y, r, r * 0.92, W, { bevel: 4, tex: wool, edge: false }); p.blob([[4, 17], [8, 12], [15, 13], [17, 20], [13, 27], [6, 25]], D, { bevel: 3 }); p.ellipse(17, 13, 3.4, 1.8, D, B1); p.ellipse(11, 11.6, 5, 3.6, W, { bevel: 2, tex: wool, edge: false }); p.ellipse(8, 18, 1.8, f === 2 ? 2 : 1.5, '#fff2d0', FLAT); p.px(7, 18, INK, 1, 1);
  }, 3);
  def('fence', 50, 30, 0.34, p => { for (const x of [6, 38]) p.rect(x, 2, 6, 28, '#b9b2c8', { bevel: 2, tex: woodV }); for (const y of [8, 18]) p.rect(0, y, 50, 5, '#cfc9dc', { bevel: 2, tex: woodH }); });
  def('z', 16, 16, 0.13, p => p.part('#dff0ff', g => { g.lineWidth = 3; g.moveTo(3, 3); g.lineTo(13, 3); g.lineTo(3, 13); g.lineTo(13, 13); g.stroke(); return 'stroked'; }, FLAT));

  /* ---------- answer for these ids, pass everything else on ---------- */
  const memo = {}, was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get }, of = id => { id = String(id); return Object.prototype.hasOwnProperty.call(DEFS, id) ? DEFS[id] : null; };
  Old.has = id => !!of(id) || was.has.call(Old, id); Old.ids = () => was.ids.call(Old).concat(Object.keys(DEFS)); Old.variants = id => (of(id) ? [String(id)] : was.variants.call(Old, id)); Old.frames = id => { const d = of(id); return d ? d.n : was.frames.call(Old, id); };
  Old.get = function (id, frame, flame) { const d = of(id); if (!d) return was.get.call(Old, id, frame, flame); const f = (((frame | 0) % d.n) + d.n) % d.n, k = id + '/' + f; return memo[k] || (memo[k] = Object.assign(K.draw(d.w, d.h, p => d.draw(p, f)), { scale: d.scale, lift: 0, frames: d.n })); };

  /* ================================================================ what comes and goes. Pieces as in js/gfx/passing.js: where, which picture, how much of it is there. No moment of it is needed by the descent */
  const pool = [], out = []; for (let i = 0; i < 10; i++) pool.push({ id: '', frame: 0, x: 0, z: 0, y: 0, k: 1, flip: 1, roll: 0, alpha: 1, lit: 1, light: null });
  let kit = null, seen = null, now = 0; if (MD.TradeView) { const bind = MD.TradeView.bind; MD.TradeView.bind = k => { kit = k; bind(k); }; }      // the renderer's tools
  const ease = v => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }, still = () => { const p = MD.Meta && MD.Meta.save && MD.Meta.save.prefs; return !!(p && p.reducedMotion) || !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches); };
  const put = (id, frame, x, z, y, o) => { if (out.length >= pool.length) return null; const q = pool[out.length]; q.id = 'bury_' + id; q.frame = frame; q.x = x; q.z = z; q.y = y; q.k = o && o.k || 1; q.flip = o && o.flip || 1; q.roll = o && o.roll || 0; q.alpha = o && o.alpha != null ? Math.max(0, Math.min(1, o.alpha)) : 1; q.lit = o && o.lit || 1.3; q.light = null; if (q.alpha > 0.02) out.push(q); return q; };
  const at = (R, i) => R[Math.max(0, Math.min(R.length - 1, Math.round(i)))], sideOf = (h, x, z) => (z - h.y) * Math.cos(h.ang) - (x - h.x) * Math.sin(h.ang);
  const DRAW = {
    crossroads(q, run) {
      const s = q.stake, e = s && run.enemies.find(o => o.uid === s.uid); if (!e || e.dead || s.off) return; const i = MD.Sprites.info(e.looks || e.id), t = (i && i.scale || 0.8) * (e.boss ? 1.05 : e.champion ? 1.2 : 1), h = run.hero, d = Math.hypot(h.x - e.x, h.y - e.y) || 1, u = Math.min(1, (now - s.at) / 0.12), far = (1 - u) * 0.8 + 0.16;
      put('stake', 0, e.x + (h.x - e.x) / d * far - Math.sin(h.ang) * 0.1, e.y + (h.y - e.y) / d * far + Math.cos(h.ang) * 0.1, Math.min(0.62, t * 0.42), { k: Math.max(0.9, Math.min(1.4, t)), lit: 1.6 });
    },
    alive(q, run) {
      const b = q.bell; if (!b) return; const t = now - b.at, gone = b.off ? ease((now - b.off) / 0.5) : 0; if (gone >= 1) return; const H = DEFS.bury_bell.scale, down = still() ? 1 : ease(t / 0.3), c = Math.cos(b.ang), s = Math.sin(b.ang), side = 0.26, ahead = 0.95;
      put('bell', still() || t > 2.6 ? 0 : [1, 0, 2, 0][Math.floor(t * 11) & 3], b.x + c * ahead - s * side, b.y + s * ahead + c * side, 1.3 - H * down * (1 - gone), { lit: 1.7 });
    },
    unhallowed(q, run) {
      const h = run.hero; for (const n of q.hats || []) { const d = Math.hypot(h.x - n.x, h.y - n.y), t = now - n.at, off = n.off ? ease((now - n.off) / 0.8) : 0; if (t < 0 || off >= 1) continue; put('neighbour', n.foot ? (t > 0.2 && t < 1.5 ? 1 : 0) : d < 2.3 ? 1 : 0, n.x, n.y, still() ? 0 : 0.02 + 0.02 * Math.sin(now * 2 + n.x), { alpha: 0.86 * ease(t / 0.35) * (1 - off) * (n.foot ? 1 : ease((d - 0.35) / 0.4)), flip: sideOf(h, n.x, n.y) > 0 ? -1 : 1, lit: 1.5 }); }
    },
    pauper(q, run) {
      const b = q.coin, R = q.way; if (!b || !R || !R.length) return; const h = run.hero, c = at(R, b.i), near = Math.hypot(h.x - c[0], h.y - c[1]); if (!b.off && near < 2.2) b.off = now; const t = b.off ? now - b.off : -1; if (t > 2.4) return;
      const i = b.i + (t > 0 ? t * 34 : 0), p = at(R, i), l = i >= R.length - 1; if (l) return; put('boy', t < 0 ? 2 : Math.floor(t * 8) & 1, p[0], p[1], t < 0 || still() ? 0 : Math.abs(Math.sin(t * 25)) * 0.03, { alpha: t < 0 ? 1 : 1 - ease((t - 1.6) / 0.8), lit: 1.5 });
    },
    /* it is his dream, so it goes with his eyes: always as large, and nearer where there is a wall */
    standing(q, run) {
      const n = q.nap, h = run.hero, t = n ? now - n.at - 0.35 : -1, T = 1.7, M = run.map; if (t < 0 || t > T) return; const c = Math.cos(h.ang), z = Math.sin(h.ang); let far = 0.6; while (far < 1.7 && !M.cells[Math.floor(h.y + z * (far + 0.2)) * M.w + Math.floor(h.x + c * (far + 0.2))]) far += 0.1;
      const u = t / T, k = far / 1.7, calm = still(), a = Math.min(1, u * 6) * Math.min(1, (1 - u) * 5), s = calm ? 0.1 : 0.62 - 1.24 * u, up = calm ? 0 : Math.max(0, 1 - (s * 2.6) * (s * 2.6)) * 0.36, lift = 0.5 * (1 - k), X = (f, r) => h.x + (c * f - z * r) * k, Y = (f, r) => h.y + (z * f + c * r) * k;
      put('fence', 0, X(1.7, 0), Y(1.7, 0), lift, { k, alpha: a * 0.85, lit: 1.7 }); put('sheep', calm ? 2 : up > 0.03 ? 1 : Math.floor(t * 9) & 1 ? 2 : 0, X(1.66, calm ? 0.42 : s), Y(1.66, calm ? 0.42 : s), lift + up * k, { k, alpha: a, lit: 1.9 });
      if (!calm) for (let i = 0; i < 3; i++) { const v = u * 1.5 - i * 0.24; if (v <= 0 || v >= 1) continue; const r = 0.2 + 0.1 * Math.sin(v * 7 + i) + v * 0.08; put('z', 0, X(0.95, r), Y(0.95, r), 0.5 + (v * 0.6 - 0.2) * k, { k: (0.6 + v * 0.8) * k, alpha: Math.min(1, (1 - v) * 3), lit: 2 }); }
    },
    twice(q) { const b = q.burst; if (!b || b.done) return; b.done = true; if (!kit || now - b.at > 1) return; kit.burst(b.x, 0.7, b.y, '#a06a40', 26, 2.2, 0.05, 0.9, { grav: 6, solid: true, up: 1.4 }); kit.burst(b.x, 0.4, b.y, '#cfa468', 14, 1.6, 0.03, 0.7, { grav: 5, solid: true, up: 1 }); }
  };
  A.pieces = function (run, dt) {
    out.length = 0; const q = run && run.burial; if (!q || q.map !== run.map || !DRAW[q.id] || run.state === 'dead') return out; if (seen !== run || Math.abs(run.time - now) > 0.6) { seen = run; now = run.time; } else now += (run.time - now) * Math.min(1, (dt || 0) * 14);      // the clock of the descent goes in steps, the picture does not
    DRAW[q.id](q, run); return out;
  };

  /* ---------- face down: bare feet, toes towards him. Seven squares for each: heel, arch, ball, big toe and three more. The nearest ones only, the batch of the floor is shared with everybody's shadows ---------- */
  const STEP = 5, FAR = 5.2, MOST = 14, NONE = [];
  function prints(run) {
    const q = run.burial; if (!q || !q.prints || q.map !== run.map) return NONE; if (q.feet) return q.feet; const R = q.way, l = q.feet = [];
    for (let i = 5, s = 1; i < R.length - 4; i += STEP, s = -s) { const n = Math.round(i), a = R[n - 2], b = R[n + 2], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 0.2) continue; const x = -(b[0] - a[0]) / d, y = -(b[1] - a[1]) / d, X = R[n][0] - y * s * 0.15, Y = R[n][1] + x * s * 0.15; if (l.some(o => Math.hypot(o.x - X, o.y - Y) < 0.26)) continue; l.push({ x: X, y: Y, dx: x, dy: y, s }); } return l;
  }
  /* f: forward, r: to its right, h: half its size */
  const FOOT = [[-0.19, 0, 0.044], [-0.115, 0.022, 0.026], [-0.025, 0.012, 0.062], [0.085, -0.052, 0.026], [0.095, 0.006, 0.017], [0.08, 0.052, 0.015], [0.055, 0.09, 0.013]], near = [];
  function nearest(run, x, y, c, s) { near.length = 0; for (const o of prints(run)) { const a = (o.x - x) * c + (o.y - y) * s; if (a > 0.25 && a < FAR) { o.d = a; near.push(o); } } near.sort((a, b) => a.d - b.d); if (near.length > MOST) near.length = MOST; return near; }
  A.feet = function (run, decals, cam, PX) {
    for (const o of nearest(run, cam.x, cam.z, cam.f[0], cam.f[2])) { const k = 0.6 / (1 + o.d * o.d * 0.1), a = 0.9 * Math.min(1, (FAR - o.d) / 1.6); for (const [f, r, h] of FOOT) decals.ground(o.x + o.dx * f - o.dy * r * o.s, 0.011, o.y + o.dy * f + o.dx * r * o.s, h, 0.55 * k, 1 * k, 0.86 * k, a, PX, 0, 0); }
  };
  A.flat = function (run, cx, W, unit, mid, eye, c, s, depth) {
    const h = run.hero; cx.fillStyle = '#63b8a0'; for (const o of nearest(run, h.x, h.y, c, s)) for (const [f, r, z] of FOOT) { const X = o.x + o.dx * f - o.dy * r * o.s - h.x, Y = o.y + o.dy * f + o.dx * r * o.s - h.y, d = X * c + Y * s; if (d < 0.35) continue; const u = unit / d, x = Math.round(W / 2 + (Y * c - X * s) * u); if (x < 0 || x >= W || depth[x] < d - 0.12) continue; const w = Math.max(1, Math.round(z * 2 * u)); cx.globalAlpha = 0.8 * Math.min(1, (FAR - o.d) / 1.6); cx.fillRect(x - (w >> 1), Math.round(mid + eye * u), w, Math.max(1, Math.round(w * 0.5))); } cx.globalAlpha = 1;
  };

  A.own = id => !!of(id);
  let hung = false; const both = [];
  A.hang = function () {
    if (hung || !MD.Passing || !MD.Passing.watch) return; hung = true; const watch = MD.Passing.watch, S = MD.SnailArt;
    MD.Passing.watch = function (run, dt, speed) { const l = watch(run, dt, speed), m = A.pieces(run, dt); if (!m.length) return l; both.length = 0; for (const q of l) both.push(q); for (const q of m) both.push(q); return both; };
    if (S) { const trail = S.trail, flat = S.flat; S.trail = function (run, decals, cam, fog, PX) { trail(run, decals, cam, fog, PX); A.feet(run, decals, cam, PX); }; S.flat = function (run, cx, W, unit, mid, eye, c, s, depth) { flat(run, cx, W, unit, mid, eye, c, s, depth); A.flat(run, cx, W, unit, mid, eye, c, s, depth); }; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
