/* Marrowdeep cutscenes: the beginning, being buried, being dug up, and the end with its credits. Each is a few shots on a small stage, one art pixel being several screen pixels.
   A shot paints its colours on S.g and whatever shines by itself on S.e; the stage then lights S.g with S.amb and the lamps of the shot, in steps and dithered like the dungeon.
   MD.Cutscene.play(id, then, short, start): then(how, shot) runs once, however it ends; how is 'away' when the tab was hidden, so that the ending can be shown again from that shot.
   Click, Space or Enter: next shot. Escape or the button: over. MD.Cutscene.credits(then) rolls the credits, MD.Cutscene.career() is what they say. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, C = MD.Cutscene = { playing: null }, hex = K.hex, PI = Math.PI, clamp = MD.clamp, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const TEAL = [99, 211, 180], AMBER = [255, 176, 92], LAV = [179, 165, 245], MOON = [150, 172, 235], ease = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t)), out = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), at = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const memo = new Map(), once = (k, f) => { let v = memo.get(k); if (!v) memo.set(k, v = f()); return v; };

  /* ================= actors and things ================= */
  const COAT = '#6f5a57', HOOD = '#5b4851', SKIN = '#dcc3a6', IRON = '#a9a8b1', WOOD = '#8f6542', tex = K.noise(11);
  const spade = (p, x, y, a) => p.with({ x, y, rot: a }, () => { p.limb(0, -44, 0, 6, 1.5, 1.5, WOOD, { bevel: 2 }); p.rect(-4, -47, 9, 3, WOOD, { bevel: 2 }); p.poly([[-6, 4], [7, 4], [7, 16], [0.5, 23], [-6, 16]], IRON, { bevel: 3, sheen: 0.7 }); });
  /* the gravedigger from the side, looking right. lean: how far over the work. sx, sy, sa: the spade and its angle. h1, h2: how far up its handle the hands are */
  const DIG = [{ lean: 0.34, sx: 76, sy: 72, sa: 0.18 }, { lean: 0.44, sx: 80, sy: 82, sa: 0.32 }, { lean: 0.16, sx: 84, sy: 62, sa: -0.75 }, { lean: -0.04, sx: 50, sy: 30, sa: -2.1 }, { lean: 0.1, sx: 72, sy: 74, sa: 0.06 }];
  const digger = (i, hired) => once('dig' + i + (hired || ''), () => K.flat(K.draw(120, 112, p => {
    const COAT = hired ? '#5d6a86' : '#6f5a57', HOOD = hired ? '#46506a' : '#5b4851', d = DIG[i], hx = 46, hy = 72, c = Math.cos(d.lean), s = Math.sin(d.lean), on = (x, y) => [hx + x * c - y * s, hy + x * s + y * c], hand = f => [d.sx + Math.sin(d.sa) * f, d.sy - Math.cos(d.sa) * f], sh = on(4, -30), a = hand(38), b = hand(18);
    const arm = (h, dark) => { const mx = (sh[0] + h[0]) / 2 - 2, my = (sh[1] + h[1]) / 2 + 7; p.limb(sh[0], sh[1], mx, my, 5.5, 4.6, COAT, { bevel: 4, tex, dark }); p.limb(mx, my, h[0], h[1], 4.6, 3.6, COAT, { bevel: 4, tex, dark }); p.ellipse(h[0], h[1], 3.6, 3.6, '#a47c5c', { bevel: 3 }); };
    p.limb(42, 78, 33, 103, 6, 4.6, '#54434a', { bevel: 5, dark: 0.3 }); p.blob([[28, 101], [41, 101], [43, 109], [26, 109]], '#43302b', { bevel: 3, dark: 0.3 }); arm(b, 0.35);
    p.limb(48, 78, 58, 103, 6.4, 5, '#54434a', { bevel: 5 }); p.blob([[53, 101], [65, 101], [70, 109], [52, 109]], '#43302b', { bevel: 3 });
    p.with({ rot: d.lean, ox: hx, oy: hy }, () => { p.blob([[36, 40], [54, 38], [60, 56], [61, 78], [58, 92], [44, 88], [31, 93], [31, 70]], COAT, { bevel: 10, tex }); p.rect(32, 68, 28, 4, '#93693f', { bevel: 2 }); p.rect(54, 67, 6, 6, '#d9b25f', { bevel: 2, sheen: 0.8 });
      p.blob([[44, 8], [58, 11], [65, 24], [62, 38], [52, 45], [38, 42], [32, 28], [35, 14]], HOOD, { bevel: 9, tex }); p.ellipse(58, 27, 6, 10, '#1d1218', { bevel: 2 }); p.ellipse(60, 27, 4.6, 7, SKIN, { bevel: 4, dark: 0.2 }); if (!hired) p.blob([[56, 31], [66, 30], [66, 38], [58, 43], [54, 37]], '#c5b5a6', { bevel: 3, tex }); else p.poly([[33, 14], [58, 8], [72, 19], [33, 22]], '#8a4a48', { bevel: 3 }); p.limb(63, 26, 67, 29, 2, 1.6, SKIN, { bevel: 2 }); p.px(61, 24, '#1d1218', 2, 2); });
    spade(p, d.sx, d.sy, d.sa); arm(a);
  })));
  /* seen from behind, a lantern in the left hand */
  const back = lit => once('back' + lit, () => K.draw(72, 104, p => {
    p.mirror(38, () => { p.limb(33, 74, 31, 95, 6, 5, '#4b3b3c', { bevel: 4 }); p.blob([[25, 93], [37, 92], [37, 101], [24, 101]], '#3a2a26', { bevel: 3 }); });
    p.limb(57, 14, 60, 92, 1.8, 1.8, WOOD, { bevel: 2 }); p.poly([[52, 1], [65, 1], [65, 13], [58.5, 19], [52, 13]], IRON, { bevel: 3, sheen: 0.7 });
    p.blob([[27, 38], [49, 38], [55, 62], [58, 86], [48, 83], [38, 88], [28, 83], [18, 86], [21, 62]], COAT, { bevel: 10, tex }); p.line([[38, 48], [38, 84]], 1, '#3d2e33'); p.rect(23, 59, 30, 5, '#7a5a3a', { bevel: 2 });
    p.limb(51, 44, 58, 62, 5.5, 4, COAT, { bevel: 4, tex }); p.ellipse(59, 63, 4, 4, '#8c6a50', { bevel: 3 }); p.limb(25, 44, 15, 60, 5.5, 4, COAT, { bevel: 4, tex }); p.ellipse(14, 62, 4, 4, '#8c6a50', { bevel: 3 });
    p.blob([[38, 9], [51, 15], [54, 30], [49, 42], [38, 45], [27, 42], [22, 30], [25, 15]], HOOD, { bevel: 10, tex }); p.line([[38, 11], [38, 40]], 1, '#3f3038');
    p.line([[14, 65], [13, 69]], 1.3, IRON); p.rect(8, 69, 11, 2, IRON, { bevel: 1 }); p.rect(9, 71, 9, 14, lit === 'teal' ? '#3d6d63' : '#7a5836', { bevel: 2 }); p.rect(8, 84, 11, 2, IRON, { bevel: 1 }); p.glow(13.5, 78, 2.8, lit === 'teal' ? '#8ff5da' : '#ffd28a', 0);
  }));
  /* from the front, arms free: climbing out, and pleased about it */
  const front = () => once('front', () => K.draw(96, 100, p => {
    p.blob([[34, 46], [62, 46], [70, 70], [74, 99], [22, 99], [26, 70]], COAT, { bevel: 12, tex }); p.line([[48, 54], [48, 99]], 1, '#3a2b30'); p.rect(29, 80, 38, 6, '#7a5a3a', { bevel: 3 }); p.rect(44, 79, 9, 8, '#d9b25f', { bevel: 2, sheen: 0.8 });
    p.limb(66, 54, 82, 72, 7, 6, COAT, { bevel: 5, tex }); p.limb(82, 72, 86, 90, 6, 5, COAT, { bevel: 5, tex }); p.ellipse(87, 93, 6, 5, '#a47c5c', { bevel: 4 }); p.limb(30, 54, 14, 72, 7, 6, COAT, { bevel: 5, tex }); p.limb(14, 72, 10, 90, 6, 5, COAT, { bevel: 5, tex }); p.ellipse(9, 93, 6, 5, '#a47c5c', { bevel: 4 });
    p.blob([[48, 4], [66, 14], [69, 36], [62, 52], [48, 56], [34, 52], [27, 36], [30, 14]], HOOD, { bevel: 11, tex }); p.ellipse(48, 34, 12, 14, '#1d1218', { bevel: 3 }); p.ellipse(48, 37, 9, 10, SKIN, { bevel: 7, dark: 0.25 }); p.blob([[40, 42], [56, 42], [54, 52], [48, 56], [42, 52]], '#c5b5a6', { bevel: 5, tex }); p.glow(44.5, 36, 1.3, '#8ff5da', 0); p.glow(52.5, 36, 1.3, '#8ff5da', 0);
  }));
  /* two men who do this for a living. dir: which way he leans to let the rope run */
  const mute = () => once('mute', () => K.flat(K.draw(70, 104, p => {
    p.limb(30, 72, 27, 97, 5, 4, '#3f3946', { bevel: 4 }); p.limb(40, 72, 42, 97, 5, 4, '#3f3946', { bevel: 4 }); p.blob([[21, 95], [32, 95], [34, 101], [20, 101]], '#33282b', { bevel: 3 }); p.blob([[37, 95], [48, 95], [51, 101], [37, 101]], '#33282b', { bevel: 3 });
    p.blob([[25, 34], [43, 34], [48, 56], [50, 84], [36, 80], [21, 84], [23, 56]], '#544e60', { bevel: 9, tex }); p.poly([[31, 35], [40, 35], [36, 47]], '#d8d2c8', { bevel: 1 });
    p.limb(40, 40, 56, 52, 4.8, 4, '#544e60', { bevel: 4, tex }); p.limb(27, 41, 47, 58, 4.8, 4, '#5f596c', { bevel: 4, tex }); p.ellipse(58, 53, 3.6, 3.6, '#c9b7a6', { bevel: 3 }); p.ellipse(49, 59, 3.6, 3.6, '#c9b7a6', { bevel: 3 });
    p.ellipse(35, 25, 8, 10, '#cbbbb0', { bevel: 6 }); p.px(36, 23, '#1d1218', 2, 2); p.px(41, 23, '#1d1218', 1, 2); p.line([[36, 31], [41, 32]], 1, '#6a4a48'); p.limb(42, 25, 45, 28, 1.6, 1.4, '#cbbbb0', { bevel: 2 }); p.rect(22, 16, 27, 3, '#3a3543', { bevel: 1 }); p.rect(27, 1, 17, 16, '#3a3543', { bevel: 3, sheen: 0.4 }); p.rect(27, 12, 17, 3, '#8a7a92', { bevel: 1 }); p.tube([[44, 17], [52, 20], [50, 32], [54, 40]], 1.6, 0.8, '#6f667c', { bevel: 1 });
  })));
  /* somebody from a university, with a lamp */
  const scholar = () => once('scholar', () => K.draw(78, 108, p => {
    p.limb(33, 76, 31, 100, 5.5, 4.4, '#6b5a44', { bevel: 4 }); p.limb(44, 76, 46, 100, 5.5, 4.4, '#6b5a44', { bevel: 4 }); p.blob([[24, 98], [37, 98], [38, 105], [23, 105]], '#4b2f22', { bevel: 3 }); p.blob([[41, 98], [53, 98], [56, 105], [41, 105]], '#4b2f22', { bevel: 3 });
    p.blob([[27, 38], [50, 38], [55, 60], [54, 80], [39, 77], [25, 80], [23, 60]], '#8a7350', { bevel: 9, tex }); p.poly([[34, 39], [44, 39], [39, 52]], '#e8dfcf', { bevel: 1 }); p.poly([[37, 42], [42, 42], [40, 49]], '#7a4a92', { bevel: 1 });
    p.limb(48, 44, 62, 40, 5, 4, '#8a7350', { bevel: 4, tex }); p.ellipse(64, 39, 3.8, 3.8, SKIN, { bevel: 3 }); p.limb(29, 45, 20, 62, 5, 4, '#8a7350', { bevel: 4, tex }); p.rect(13, 58, 13, 16, '#9a4a48', { bevel: 2 }); p.rect(15, 60, 9, 2, '#e8c878', { bevel: 0 }); p.ellipse(22, 64, 3.6, 3.6, SKIN, { bevel: 3 });
    p.ellipse(39, 26, 9.5, 11.5, SKIN, { bevel: 7 }); p.blob([[29, 14], [39, 9], [50, 13], [51, 22], [46, 17], [33, 17], [28, 24]], '#d9d5dd', { bevel: 3, tex }); p.blob([[32, 31], [40, 29], [48, 31], [46, 36], [40, 33], [34, 36]], '#d9d5dd', { bevel: 2 }); p.px(35, 24, '#1d1218', 2, 2); p.ellipse(44, 25, 3.6, 3.6, '#e6c06a', { bevel: 1 }); p.ellipse(44, 25, 2.4, 2.4, '#cfe0ff', { bevel: 1 });
    p.line([[64, 43], [64, 47]], 1.3, IRON); p.rect(58, 47, 12, 2, IRON, { bevel: 1 }); p.rect(59, 49, 10, 15, '#6c62a0', { bevel: 2 }); p.rect(58, 63, 12, 2, IRON, { bevel: 1 }); p.glow(64, 56, 3, '#d8ceff', 0);
  }));
  /* his face, much too close */
  const face = () => once('face', () => K.flat(K.draw(150, 150, p => {
    p.blob([[14, 140], [34, 116], [75, 108], [116, 116], [138, 140], [138, 149], [14, 149]], '#8a7350', { bevel: 12, tex }); p.poly([[58, 112], [92, 112], [75, 140]], '#e8dfcf', { bevel: 2 }); p.poly([[69, 116], [82, 116], [79, 138], [72, 138]], '#7a4a92', { bevel: 3 });
    p.ellipse(33, 70, 8, 13, SKIN, { bevel: 5 }); p.ellipse(117, 70, 8, 13, SKIN, { bevel: 5 }); p.blob([[75, 16], [104, 26], [114, 56], [110, 88], [92, 114], [75, 119], [58, 114], [40, 88], [36, 56], [46, 26]], SKIN, { bevel: 22 });
    p.blob([[30, 56], [30, 28], [52, 8], [82, 4], [108, 14], [121, 38], [119, 58], [108, 38], [86, 26], [58, 28], [42, 40]], '#d9d5dd', { bevel: 9, tex });
    p.mirror(75, () => { p.blob([[45, 50], [56, 44], [68, 49], [67, 54], [56, 51], [46, 56]], '#c3bfca', { bevel: 2, tex }); }); p.ellipse(57, 64, 9, 7, '#f1ece2', { bevel: 3 }); p.ellipse(59, 65, 4, 5, '#4a6a8a', { bevel: 1 }); p.px(58, 64, '#120a14', 3, 4); p.px(60, 62, '#ffffff', 1, 1);
    p.ellipse(94, 64, 15, 15, '#e6c06a', { bevel: 2, sheen: 0.9 }); p.ellipse(94, 64, 12, 12, '#dfe9ff', { bevel: 3 }); p.ellipse(93, 65, 7, 8, '#4a6a8a', { bevel: 2 }); p.ellipse(93, 65, 3, 4, '#120a14', { bevel: 0 }); p.line([[86, 56], [92, 52]], 1.6, '#ffffff'); p.tube([[108, 70], [118, 92], [112, 118]], 0.9, 0.9, '#e6c06a', { bevel: 1 });
    p.blob([[69, 62], [80, 62], [86, 84], [75, 90], [64, 84]], SKIN, { bevel: 6 }); p.blob([[44, 96], [58, 86], [75, 90], [92, 86], [106, 96], [98, 100], [86, 96], [75, 98], [64, 96], [52, 100]], '#d9d5dd', { bevel: 4, tex }); p.ellipse(75, 103, 9, 3.4, '#5a2a30', { bevel: 1 });
  })));
  const claw = () => once('claw', () => K.flat(K.draw(120, 150, p => {        // five fingers and most of an arm
    const B = '#e6dcc0', bone = (a, b, r) => { p.limb(a[0], a[1], b[0], b[1], r, r * 0.86, B, { bevel: 4 }); p.ellipse(a[0], a[1], r * 1.35, r * 1.3, B, { bevel: 4 }); };
    p.limb(52, 98, 50, 149, 5, 6, B, { bevel: 5 }); p.limb(66, 98, 70, 149, 4.4, 5, B, { bevel: 5 }); p.blob([[42, 84], [58, 76], [76, 82], [80, 96], [66, 105], [48, 103]], B, { bevel: 7 });
    for (const f of [[[40, 82], [20, 72], [8, 54], [5, 40]], [[46, 74], [34, 48], [28, 26], [34, 10]], [[57, 70], [54, 42], [54, 18], [62, 3]], [[68, 73], [74, 46], [80, 24], [88, 12]], [[77, 82], [92, 62], [102, 46], [111, 40]]]) { bone(f[0], f[1], 4.6); bone(f[1], f[2], 4); p.limb(f[2][0], f[2][1], f[3][0], f[3][1], 3.6, 1.4, B, { bevel: 3 }); p.ellipse(f[2][0], f[2][1], 4.6, 4.4, B, { bevel: 3 }); }
  })));
  const coffin = open => once('coffin' + open, () => K.draw(124, 44, p => {   // from the side
    p.poly([[4, 16], [30, 10], [118, 14], [121, 40], [30, 43], [6, 38]], '#8a5a38', { bevel: 6, tex }); for (const y of [20, 28, 35]) p.line([[8, y], [118, y - 1]], 1, '#5f3c26'); if (!open) p.poly([[2, 13], [30, 6], [120, 10], [122, 16], [30, 14], [4, 19]], '#a06c42', { bevel: 3 });
    for (const x of [38, 70, 102]) { p.rect(x - 5, 25, 11, 3, '#c9a04e', { bevel: 1, sheen: 0.8 }); p.rect(x - 6, 22, 2, 4, '#c9a04e', { bevel: 1 }); p.rect(x + 5, 22, 2, 4, '#c9a04e', { bevel: 1 }); }
  }));
  const stone = big => once('stone' + big, () => K.flat(big ? K.draw(132, 150, p => { const n = K.noise(21); p.part('#9a97a4', c => { c.moveTo(8, 149); c.lineTo(8, 56); c.bezierCurveTo(8, 18, 40, 5, 66, 5); c.bezierCurveTo(92, 5, 124, 18, 124, 56); c.lineTo(124, 149); c.closePath(); }, { bevel: 9, tex: n }); p.part('#88859a', c => { c.moveTo(18, 149); c.lineTo(18, 58); c.bezierCurveTo(18, 28, 44, 16, 66, 16); c.bezierCurveTo(88, 16, 114, 28, 114, 58); c.lineTo(114, 149); c.closePath(); }, { bevel: 2, tex: n }); p.tube([[20, 44], [32, 52], [30, 64], [38, 70]], 1, 0.6, '#5a5668', { bevel: 0 }); })
    : K.draw(40, 48, p => { const n = K.noise(23); p.part('#8d8a98', c => { c.moveTo(5, 47); c.lineTo(5, 18); c.bezierCurveTo(5, 2, 35, 2, 35, 18); c.lineTo(35, 47); c.closePath(); }, { bevel: 5, tex: n }); p.rect(18, 13, 4, 15, '#5f5b6d', { bevel: 0 }); p.rect(13, 17, 14, 4, '#5f5b6d', { bevel: 0 }); p.rect(10, 34, 20, 2, '#6d697c', { bevel: 0 }); })));
  const tree = seed => once('tree' + seed, () => K.flat(K.draw(110, 140, p => { const r = MD.rng(seed), grow = (x, y, a, l, w, d) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; p.tube([[x, y], [(x + X) / 2 + r.range(-3, 3), (y + Y) / 2], [X, Y]], w, w * 0.62, '#4f4353', { bevel: 3 }); if (d) for (let i = 0; i < 2 + (d > 1 ? 1 : 0); i++) grow(X, Y, a + r.range(-0.9, 0.9), l * r.range(0.55, 0.8), w * 0.62, d - 1); }; grow(55, 139, -PI / 2 + 0.06, 44, 6, 3); })));
  const bits = () => once('bits', () => { const r = MD.rng(5), l = []; for (let i = 0; i < 9; i++) { const w = r.int(6, 18), h = r.int(5, 11); l.push(K.flat(K.draw(w + 4, h + 4, p => p.ellipse(w / 2 + 2, h / 2 + 2, w / 2, h / 2, r.pick(['#8a8072', '#7a7080', '#957f66']), { bevel: 4, tex })))); } return l; });
  const lip = () => once('lip', () => K.flat(K.draw(36, 14, p => p.blob([[1, 13], [8, 5], [20, 3], [30, 7], [35, 13]], '#8a6148', { bevel: 5, tex }))));      // earth pushed aside
  const skull = () => once('skull', () => K.flat(K.draw(20, 20, p => { p.ellipse(10, 8, 7.5, 7, '#e6dcc0', { bevel: 5 }); p.rect(6, 13, 8, 5, '#e6dcc0', { bevel: 2 }); p.ellipse(7, 9, 2.2, 2.4, '#1d1218', { bevel: 0 }); p.ellipse(13, 9, 2.2, 2.4, '#1d1218', { bevel: 0 }); p.px(10, 12, '#1d1218', 1, 2); p.px(8, 16, '#1d1218', 1, 2); p.px(11, 16, '#1d1218', 1, 2); })));
  const thigh = () => once('thigh', () => K.flat(K.draw(30, 12, p => { p.limb(5, 6, 25, 6, 1.8, 1.8, '#e6dcc0', { bevel: 2 }); for (const x of [4, 26]) { p.ellipse(x, 4, 2.8, 2.6, '#e6dcc0', { bevel: 2 }); p.ellipse(x, 8, 2.8, 2.6, '#e6dcc0', { bevel: 2 }); } })));
  const lantern = c => once('lamp' + c, () => K.draw(18, 28, p => { p.tube([[4, 8], [9, 1], [14, 8]], 0.8, 0.8, IRON, { bevel: 1 }); p.rect(3, 8, 12, 3, IRON, { bevel: 1, sheen: 0.5 }); p.rect(4, 11, 10, 12, c === 'teal' ? '#3d6d63' : c === 'lav' ? '#5c5490' : '#7a5836', { bevel: 2 }); p.rect(2, 23, 14, 3, IRON, { bevel: 1, sheen: 0.5 }); p.glow(9, 17, 3.2, c === 'teal' ? '#8ff5da' : c === 'lav' ? '#d8ceff' : '#ffd28a', 0); }));

  /* ================= everybody you were ================= */
  /* one man in the clothes of eight trades, and what each of them died of. look 0: hood up, nobody in there; 1: on its way; 2: down, and it is him again */
  const SELVES = [{ coat: '#6f5a57', hood: '#5b4851' }, { coat: '#868d9e', hood: '#59607a', mark: 'arrow' }, { coat: '#55724c', hood: '#3c5540', mark: 'bite' }, { coat: '#94553a', hood: '#6b3a30', mark: 'soot' }, { coat: '#625e84', hood: '#474468', mark: 'ice' }, { coat: '#9a4a4c', hood: '#6e353b', mark: 'wrap' }, { coat: '#a98544', hood: '#7a5e30' }, { coat: '#4f7484', hood: '#3a5664', mark: 'knife' }];
  const self = (i, look) => once('self' + i + look, () => K.draw(96, 100, p => {
    const v = SELVES[i], { coat, hood, mark } = v, bald = look > 1;
    p.blob([[34, 46], [62, 46], [72, 64], [78, 99], [18, 99], [24, 64]], coat, { bevel: 12, tex }); p.line([[48, 60], [48, 99]], 1, '#33262c');
    for (const s of [-1, 1]) { const X = x => 48 + s * x; p.limb(X(19), 56, X(24), 76, 7, 6, coat, { bevel: 5, tex }); p.limb(X(24), 76, X(7), 88, 6, 5, coat, { bevel: 5, tex }); p.ellipse(X(4), 89, 5.4, 4.6, '#a47c5c', { bevel: 4 }); }
    if (i === 1) for (const s of [-1, 1]) p.ellipse(48 + s * 21, 54, 10, 7, '#b9bdc9', { bevel: 5, sheen: 0.8 }); if (i === 2) { p.limb(30, 52, 64, 84, 2.2, 2.2, '#7a5a3a', { bevel: 2 }); for (const q of [[38, 59], [46, 67], [54, 75]]) p.poly([[q[0], q[1]], [q[0] + 4, q[1] - 3], [q[0] + 1, q[1] + 9]], IRON, { bevel: 1, sheen: 0.7 }); }
    if (i === 3) for (const q of [[27, 94], [36, 97], [58, 95], [69, 92], [66, 82]]) p.px(q[0], q[1], '#ffb05a', 2, 1); if (i === 4) for (let k = -3; k < 4; k++) { p.ellipse(48 + k * 5.4, 66 - Math.abs(k) * 2.2, 2.6, 3, '#e6dcc0', { bevel: 2 }); }
    if (i === 5) { p.tube([[30, 76], [48, 81], [66, 76]], 2, 2, '#c9ab74', { bevel: 1 }); p.limb(56, 80, 58, 97, 1.6, 1.4, '#c9ab74', { bevel: 1 }); } else p.rect(27, 78, 42, 4, '#7a5a3a', { bevel: 2 }); if (i === 0) p.rect(44, 77, 8, 6, '#d9b25f', { bevel: 2, sheen: 0.8 });
    if (i === 6) { p.rect(66, 80, 10, 13, '#7a5836', { bevel: 2 }); p.rect(65, 78, 12, 3, IRON, { bevel: 1 }); p.rect(65, 92, 12, 3, IRON, { bevel: 1 }); p.glow(71, 86, 2.4, '#ffd28a', 0); } if (i === 7) { p.tube([[34, 54], [40, 68], [48, 72], [56, 68], [62, 54]], 1.6, 1.6, '#d9b25f', { bevel: 1, sheen: 0.9 }); p.ellipse(48, 74, 4, 4, '#d9b25f', { bevel: 2, sheen: 0.9 }); }
    if (look < 2) {
      const u = look ? -5 : 0; if (look) p.ellipse(48, 37, 11, 14, SKIN, { bevel: 7, dark: 0.1 }); p.blob([[48, 4 + u], [66, 14 + u], [69, 36 + u], [62, 52], [48, 56], [34, 52], [27, 36 + u], [30, 14 + u]], hood, { bevel: 11, tex });
      p.ellipse(48, 34, 12, look ? 17 : 14, '#1d1218', { bevel: 3 }); if (look) { p.ellipse(48, 39, 9.4, 11, SKIN, { bevel: 6, dark: 0.15 }); beard(p); } else { p.glow(44.5, 36, 1.3, '#8ff5da', 0); p.glow(52.5, 36, 1.3, '#8ff5da', 0); } return;
    }
    p.blob([[28, 46], [38, 40], [58, 40], [68, 46], [66, 55], [48, 60], [30, 55]], hood, { bevel: 6, tex }); p.ellipse(48, 48, 13, 5, '#1d1218', { bevel: 2 });
    p.ellipse(37, 34, 2.6, 4.6, SKIN, { bevel: 2 }); p.ellipse(59, 34, 2.6, 4.6, SKIN, { bevel: 2 }); p.blob([[48, 15], [57, 19], [60, 31], [57, 43], [48, 49], [39, 43], [36, 31], [39, 19]], SKIN, { bevel: 9 });
    p.blob([[36, 32], [35, 20], [42, 12], [54, 12], [61, 20], [60, 32], [57, 24], [50, 19], [43, 20], [39, 25]], '#b3a598', { bevel: 4, tex }); p.rect(41, 28, 5, 2, '#a59788', { bevel: 0 }); p.rect(50, 28, 5, 2, '#a59788', { bevel: 0 }); p.px(43, 31, '#1d1218', 2, 3); p.px(51, 31, '#1d1218', 2, 3); p.px(43, 31, '#fff6e4'); p.px(51, 31, '#fff6e4'); p.blob([[47, 31], [50, 31], [51, 37], [48, 39], [45, 37]], '#d0a482', { bevel: 2 }); beard(p, 2);
    if (mark === 'arrow') { p.line([[58, 18], [74, 6]], 1.6, WOOD); p.poly([[72, 3], [80, 1], [78, 9], [73, 9]], '#c9c2b4', { bevel: 1 }); } if (mark === 'knife') { p.with({ x: 55, y: 15, rot: 0.45 }, () => { p.rect(-2, -8, 4, 9, IRON, { bevel: 1, sheen: 0.7 }); p.rect(-5, -10, 10, 3, '#d9b25f', { bevel: 1 }); p.rect(-1.6, -17, 4, 8, WOOD, { bevel: 1 }); }); }
    if (mark === 'soot') { for (const q of [[39, 22, 5, 3], [52, 35, 5, 3], [38, 35, 3, 4], [47, 21, 3, 2]]) p.ellipse(q[0] + 2, q[1] + 1, q[2] * 0.7, q[3] * 0.7, '#4a3436', { bevel: 0 }); } if (mark === 'ice') { for (const q of [[42, 57], [46, 62], [50, 60], [54, 57]]) p.poly([[q[0] - 1.6, 51], [q[0] + 1.6, 51], [q[0], q[1] + 1]], '#bfe6ff', { bevel: 1, sheen: 0.8 }); p.px(40, 16, '#dff4ff', 6, 1); p.px(50, 15, '#dff4ff', 6, 1); }
    if (mark === 'wrap') { p.poly([[36, 21], [60, 17], [60, 23], [36, 28]], '#dccfb8', { bevel: 2 }); p.px(50, 20, '#a8352a', 4, 2); p.poly([[37, 27], [47, 26], [46, 34], [38, 34]], '#dccfb8', { bevel: 1 }); } if (mark === 'bite') { p.ellipse(61, 31, 2.6, 3.4, '#5a2a30', { bevel: 1 }); p.px(38, 38, '#7a3236', 1, 3); p.px(40, 37, '#7a3236', 1, 4); }
  }));
  function beard(p, d) { d = d || 0; p.blob([[38, 39 + d], [43, 41 + d], [48, 39 + d], [53, 41 + d], [58, 39 + d], [56, 49 + d], [48, 56 + d], [40, 49 + d]], '#c5b5a6', { bevel: 4, tex }); p.px(45, 44 + d, '#6a4a48', 6, 1); }
  /* the same, small and tired. lit: is anybody at home */
  const sitter = i => once('sit' + i, () => K.draw(46, 46, p => { const v = SELVES[i]; p.blob([[14, 22], [32, 22], [40, 34], [43, 45], [3, 45], [6, 34]], v.coat, { bevel: 8, tex }); p.limb(12, 36, 22, 40, 4, 3, v.coat, { bevel: 3, tex }); p.limb(34, 36, 24, 40, 4, 3, v.coat, { bevel: 3, tex }); p.ellipse(23, 41, 4, 3, '#a47c5c', { bevel: 2 }); p.blob([[23, 3], [33, 8], [35, 20], [30, 28], [23, 30], [16, 28], [11, 20], [13, 8]], v.hood, { bevel: 7, tex }); p.ellipse(23, 20, 6.4, 7, '#1d1218', { bevel: 2 }); p.blob([[18, 23], [23, 25], [28, 23], [26, 29], [23, 31], [20, 29]], '#a89a8c', { bevel: 2, tex }); p.glow(20.5, 19, 1.1, '#8ff5da', 0); p.glow(25.5, 19, 1.1, '#8ff5da', 0); }));
  /* the end of a coffin, looking out of a wall */
  const endOf = i => once('end' + i, () => K.flat(K.draw(30, 24, p => { p.poly([[7, 1], [23, 1], [29, 9], [23, 23], [7, 23], [1, 9]], i > 2 ? '#1a1016' : ['#8a5a38', '#7a5040', '#94683f'][i], { bevel: i > 2 ? 1 : 3, tex }); if (i > 2) p.line([[7, 1], [23, 1], [29, 9]], 1, '#5f3c26'); else { p.poly([[9, 4], [21, 4], [25, 10], [21, 20], [9, 20], [5, 10]], '#6b4530', { bevel: 1, tex }); p.rect(11, 9, 8, 5, '#c9a04e', { bevel: 1, sheen: 0.7 }); p.px(12, 11, '#5f3c26', 5, 1); } })));
  /* a wall with everybody in it. They were filed */
  const crypt = (W, h, seed) => { const c = earth(W, h, seed), g = c.getContext('2d'), r = MD.rng(seed + 1); g.fillStyle = '#1d1218'; g.globalAlpha = 0.35; g.fillRect(0, 0, W, h); g.globalAlpha = 1; for (let j = 0, y = h - 30; y > -24; y -= 28, j++) for (let x = (j & 1 ? -20 : 0) - 6; x < W; x += 38) if (r() < 0.9) put(g, endOf(r() < 0.14 ? 3 : r.int(0, 2)), x + r.int(-2, 2), y + r.int(-1, 1)); return c; };
  /* trodden earth, seen from a man's height */
  const ground = (W, h, seed) => { const n = K.noise(seed), e = wave(seed, 20); return fill(W, h, (x, y) => { const d = y - 2 - e(x) * 1.4; if (d < 0) return null; const v = n(x, y), f = n(x >> 3, y >> 1); return hex(d < 2 ? '#8a6148' : v > 0.84 ? '#8a7362' : v < -0.84 ? '#33242a' : f > 0.45 ? '#5a4038' : f < -0.5 ? '#46322f' : '#503a35'); }); };
  const small = () => once('smallstone', () => K.flat(K.draw(26, 30, p => { const n = K.noise(27); p.part('#817e90', c => { c.moveTo(3, 29); c.lineTo(3, 12); c.bezierCurveTo(3, 1, 23, 1, 23, 12); c.lineTo(23, 29); c.closePath(); }, { bevel: 4, tex: n }); p.rect(12, 8, 2, 9, '#57536a', { bevel: 0 }); p.rect(9, 11, 8, 2, '#57536a', { bevel: 0 }); })));
  const heap = () => once('heap', () => K.flat(K.draw(56, 16, p => p.blob([[1, 15], [10, 7], [26, 3], [44, 6], [55, 15]], '#6a4a3c', { bevel: 6, tex }))));
  /* standing on its foot with the lid off, lined, in your size */
  const vacancy = () => once('vacancy', () => K.draw(64, 112, p => { p.poly([[18, 2], [46, 2], [62, 32], [48, 111], [16, 111], [2, 32]], '#8a5a38', { bevel: 4, tex }); p.poly([[21, 7], [43, 7], [56, 33], [44, 107], [20, 107], [8, 33]], '#2a1420', { bevel: 1 }); p.poly([[23, 11], [41, 11], [52, 33], [42, 104], [22, 104], [12, 33]], '#5a2438', { bevel: 5, tex }); for (const y of [44, 60, 76, 92]) p.line([[14 + (y - 40) * 0.12, y], [50 - (y - 40) * 0.12, y]], 1, '#3f1828'); p.blob([[22, 20], [42, 20], [45, 32], [32, 37], [19, 32]], '#cbb9a6', { bevel: 6, tex }); }));
  /* lying down, seen from the side, feet first. up: the hand is on the lid */
  const lier = up => once('lier' + up, () => K.draw(128, 46, p => {
    p.limb(14, 34, 48, 33, 6, 7, '#54434a', { bevel: 5 }); p.blob([[4, 24], [13, 25], [15, 41], [4, 41]], '#43302b', { bevel: 3 }); p.blob([[44, 25], [70, 21], [92, 25], [96, 40], [70, 43], [42, 41]], COAT, { bevel: 8, tex }); p.rect(58, 23, 4, 19, '#93693f', { bevel: 2 });
    p.blob([[94, 22], [108, 17], [122, 22], [125, 38], [110, 44], [95, 41]], HOOD, { bevel: 8, tex }); p.ellipse(107, 25, 8, 6.6, SKIN, { bevel: 5 }); p.limb(110, 20, 111, 17, 1.8, 1.4, SKIN, { bevel: 2 }); p.blob([[96, 24], [101, 15], [105, 21], [106, 28], [98, 32]], '#c5b5a6', { bevel: 3, tex }); p.px(113, 22, '#1d1218', 2, 1);
    if (up) { p.limb(86, 27, 78, 16, 5, 4.4, COAT, { bevel: 4, tex }); p.limb(78, 16, 82, 6, 4.4, 3.6, COAT, { bevel: 4, tex }); p.ellipse(83, 4, 4, 3.8, '#a47c5c', { bevel: 3 }); } else { p.limb(86, 28, 76, 20, 5, 4.4, COAT, { bevel: 4, tex }); p.limb(76, 20, 68, 24, 4.4, 3.6, COAT, { bevel: 4, tex }); p.ellipse(66, 25, 4, 3.8, '#a47c5c', { bevel: 3 }); }
  }));
  /* the man at the top, leaning over the edge with a light. It is a coat you know */
  const looker = () => once('looker', () => K.draw(112, 96, p => {
    p.with({ x: 92, y: 46, rot: 0.16 }, () => spade(p, 0, 20, Math.PI)); p.blob([[20, 95], [26, 66], [44, 56], [66, 58], [80, 72], [86, 95]], COAT, { bevel: 12, tex }); p.limb(74, 72, 90, 60, 6, 5, COAT, { bevel: 5, tex }); p.ellipse(92, 58, 4.6, 4.4, '#a47c5c', { bevel: 3 }); p.limb(30, 72, 15, 66, 6, 5, COAT, { bevel: 5, tex }); p.ellipse(11, 65, 4.4, 4.4, '#a47c5c', { bevel: 3 });
    p.blob([[52, 8], [70, 16], [75, 38], [68, 56], [52, 62], [36, 56], [29, 38], [34, 16]], HOOD, { bevel: 11, tex }); p.ellipse(52, 40, 14, 15, '#1d1218', { bevel: 3 }); p.ellipse(52, 41, 10.6, 11.6, SKIN, { bevel: 7 }); p.blob([[41, 45], [46, 48], [52, 46], [58, 48], [63, 45], [61, 56], [52, 64], [43, 56]], '#c5b5a6', { bevel: 5, tex }); p.px(46, 38, '#1d1218', 3, 3); p.px(56, 38, '#1d1218', 3, 3); p.px(46, 38, '#fff6e4'); p.px(56, 38, '#fff6e4'); p.ellipse(52, 43, 2.6, 3, '#c79a78', { bevel: 1 }); p.ellipse(52, 52, 3, 2, '#4a2428', { bevel: 0 });
  }));
  const crow = i => once('crow' + i, () => K.flat(K.draw(20, 16, p => { const B = '#2c2536'; if (i < 2) { p.blob([[4, 9], [10, 7], [16, 9], [10, 12]], B, { bevel: 2 }); p.poly(i ? [[7, 8], [12, 8], [6, 1]] : [[7, 9], [13, 9], [8, 15]], '#3a3148', { bevel: 1 }); p.poly([[16, 8], [19, 9], [16, 10]], '#c79a4a', { bevel: 0 }); } else { p.blob([[5, 12], [7, 6], [12, 5], [13, 10], [9, 14]], B, { bevel: 2 }); p.ellipse(i > 2 ? 9 : 13, 4.6, 3, 2.8, B, { bevel: 2 }); if (i > 2) p.poly([[7, 4], [3, 5], [7, 6]], '#c79a4a', { bevel: 0 }); else p.poly([[15, 4], [19, 5], [15, 6]], '#c79a4a', { bevel: 0 }); p.px(i > 2 ? 8 : 13, 4, '#efe3cf'); p.line([[9, 13], [9, 16]], 1, '#6a5a50'); p.line([[11, 13], [11, 16]], 1, '#6a5a50'); } })));
  /* four steps of a man on his way somewhere, spade on his shoulder */
  const walker = i => once('walk' + i, () => K.draw(60, 64, p => {
    const a = [0.5, 0.12, -0.5, -0.12][i], lift = i & 1 ? 0 : 1, leg = (s, dark) => { const kx = 27 + Math.sin(s) * 8, fx = 27 + Math.sin(s) * 14 - (s < 0 ? 2 : 0); p.limb(27, 42, kx, 50, 3.6, 3, '#54434a', { bevel: 3, dark }); p.limb(kx, 50, fx, 58, 3, 2.6, '#54434a', { bevel: 3, dark }); p.blob([[fx - 3, 57], [fx + 3, 57], [fx + 6, 62], [fx - 4, 62]], '#43302b', { bevel: 2, dark }); };
    leg(-a, 0.3); p.limb(8, 18, 38, 34, 1.3, 1.3, WOOD, { bevel: 1 }); p.poly([[10, 13], [2, 9], [-1, 17], [2, 22], [8, 22]], IRON, { bevel: 2, sheen: 0.7 }); leg(a);
    p.with({ y: lift }, () => { p.blob([[21, 21], [32, 20], [36, 32], [36, 46], [26, 48], [18, 47], [18, 32]], COAT, { bevel: 6, tex }); p.rect(19, 37, 17, 2, '#93693f', { bevel: 1 }); p.blob([[27, 3], [35, 5], [39, 12], [37, 20], [31, 24], [23, 22], [20, 14], [22, 6]], HOOD, { bevel: 5, tex }); p.ellipse(35, 14, 3.6, 5.6, '#1d1218', { bevel: 1 }); p.ellipse(36, 14, 2.6, 4, SKIN, { bevel: 2, dark: 0.2 }); p.blob([[33, 17], [40, 16], [39, 21], [35, 23]], '#c5b5a6', { bevel: 2, tex }); p.limb(38, 13, 40, 15, 1.2, 1, SKIN, { bevel: 1 });
      p.limb(28, 27, 34, 35, 3.4, 2.8, COAT, { bevel: 3, tex }); p.limb(34, 35, 44, 33, 2.8, 2.2, COAT, { bevel: 3, tex }); p.ellipse(46, 33, 2.4, 2.4, '#a47c5c', { bevel: 2 }); p.line([[46, 35], [46, 38]], 1, IRON); p.rect(42, 38, 8, 2, IRON, { bevel: 0 }); p.rect(43, 40, 6, 8, '#7a5836', { bevel: 1 }); p.rect(42, 48, 8, 2, IRON, { bevel: 0 }); p.glow(46, 44, 1.8, '#ffd28a', 0); });
  }));
  /* any creature of the game, made to fit */
  const beast = (id, max, frame) => once('beast' + id + max + (frame || ''), () => { let s = null; try { s = MD.Sprites.get(id, frame || 'idle0'); } catch (e) { /* not drawn yet */ } if (!s) return null; const q = Math.ceil(s.h / max), f = c => layer(Math.floor(s.w / q), Math.floor(s.h / q), g => { g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, Math.floor(s.w / q) * q, Math.floor(s.h / q) * q, 0, 0, Math.floor(s.w / q), Math.floor(s.h / q)); }); return { color: f(s.color), glow: f(s.glow), w: Math.floor(s.w / q), h: Math.floor(s.h / q) }; });

  /* what it will measure once it is painted, or null when there is no such creature */
  const girth = (id, max) => { const d = MD.Sprites.info(id); if (!d) return null; const q = Math.ceil(d.h / max); return { w: Math.floor(d.w / q), h: Math.floor(d.h / q) }; };

  /* ================= places ================= */
  const px = (g, c, x, y, w, h) => { g.fillStyle = typeof c === 'string' ? c : K.css(c); g.fillRect(Math.round(x), Math.round(y), w || 1, h || 1); };
  const put = (g, c, x, y, flip) => { x = Math.round(x); y = Math.round(y); if (!flip) return g.drawImage(c, x, y); g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); };
  const actor = (S, s, x, y) => { put(S.g, s.color, x, y); put(S.e, s.glow, x, y); };
  const layer = (w, h, f) => { const c = K.cv(w, h); f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };
  /* paint every pixel: f(x, y) gives a colour, or nothing */
  const fill = (w, h, f) => layer(w, h, g => { const im = g.createImageData(w, h), D = im.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const c = f(x, y); if (c) { D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; } } g.putImageData(im, 0, 0); });
  const step = (list, u, x, y) => { u = clamp(u, 0, 0.9999) * (list.length - 1); const i = u | 0; return hex(list[u - i > B4[(y & 3) * 4 + (x & 3)] ? i + 1 : i]); };
  const wave = (seed, big) => { const r = MD.rng(seed), a = [1, 2.3, 4.9].map(k => [k / big, r() * 7, 1 / k]); return x => a.reduce((s, [f, p, k]) => s + Math.sin(x * f + p) * k, 0) / 1.6; };
  /* night sky, moon, hills, a chapel with somebody still up. gy: where the ground begins */
  function sky(W, H, gy, o) {
    o = o || {}; const mx = Math.round(W * (o.mx == null ? 0.76 : o.mx)), my = Math.round(gy * 0.34), mr = Math.round(Math.min(W, H) * 0.1), h1 = wave(3, 46), h2 = wave(8, 30), r = MD.rng(12), n = K.noise(9), stars = Array.from({ length: 60 }, () => [r.int(0, W), r.int(0, gy * 0.75 | 0), r()]), cols = o.cols || ['#0d0b1c', '#171532', '#26244c', '#3d3866', '#5a4a72'];
    const c = fill(W, H, (x, y) => {
      if (y >= gy) return null; const a = Math.hypot(x - mx, y - my), y1 = gy - 20 - h1(x) * 9, y2 = gy - 8 - h2(x) * 6; if (y > y2) return hex('#141024'); if (y > y1) return hex('#1f1a36');
      if (a <= mr) { const k = (x - mx + y - my) / mr; return Math.hypot(x - mx + mr * 0.3, y - my + mr * 0.2) < mr * 0.22 || Math.hypot(x - mx - mr * 0.35, y - my - mr * 0.3) < mr * 0.17 || Math.hypot(x - mx - mr * 0.3, y - my + mr * 0.45) < mr * 0.12 ? [196, 190, 176] : k > 0.7 + (x + y & 1) * 0.15 ? [205, 198, 184] : [240, 232, 210]; }
      return step(cols, y / gy + n(x >> 1, y) * 0.03 + Math.max(0, 1 - (a - mr) / (mr * 1.7)) * 0.42, x, y);
    }), g = c.getContext('2d'); for (const s of stars) if (Math.hypot(s[0] - mx, s[1] - my) > mr * 1.9) px(g, s[2] > 0.6 ? '#cfd4ff' : '#7f82b8', s[0], s[1]);
    const cx = Math.round(W * (o.chapel == null ? 0.2 : o.chapel)), cy = gy - 14 - Math.round(h1(cx) * 7); px(g, '#141024', cx, cy - 12, 22, 20); px(g, '#141024', cx - 8, cy - 22, 9, 30); for (let i = 0; i < 9; i++) px(g, '#141024', cx - 8 + (i >> 1), cy - 22 - i, 9 - (i & ~1), 1); px(g, '#141024', cx - 4, cy - 36, 1, 6); px(g, '#141024', cx - 5, cy - 34, 3, 1); for (let i = 0; i < 7; i++) px(g, '#141024', cx + i, cy - 12 - (i > 3 ? 3 : i), 22 - i * 2, 1); px(g, '#ffc46a', cx + 8, cy - 5, 3, 4); return c;
  }
  /* a lawn that has had other things on its mind. holes: [x0, x1] left out */
  const lawn = (W, H, gy, seed) => { const n = K.noise(seed), e = wave(seed, 24), c = fill(W, H, (x, y) => { const t = gy + e(x) * 1.6, d = y - t; if (d < 0) return null; const v = n(x, y); return hex(d < 2 ? (v > 0.1 ? '#8aa05a' : '#5f7a45') : v > 0.86 ? '#7d8f56' : v < -0.86 ? '#33402f' : d > 34 + v * 8 ? '#4c4438' : '#4d6040'); }), g = c.getContext('2d'), r = MD.rng(seed); for (let i = 0; i < W / 3; i++) { const x = r.int(0, W), y = r.int(gy, H), l = r.int(2, 4); px(g, r() > 0.5 ? '#7f9a55' : '#5b7446', x, y - l, 1, l); px(g, '#5b7446', x + 1, y - l + 1, 1, l - 1); } return c; };
  /* earth cut through: layers, stones, roots, and a few who were here before. w, h: size. top: grass on it */
  function earth(w, h, seed, top) {
    const n = K.noise(seed), a = wave(seed, 40), b = wave(seed + 5, 26), P = ['#6a4a38', '#7a5641', '#5f4640', '#6d5049', '#533d44', '#5d4450'], c = fill(w, h, (x, y) => { const v = n(x, y), f = n(x >> 2, y >> 1), d = y + a(x) * 7 + b(x + y * 0.4) * 2, q = clamp(Math.floor(d / 38), 0, 5); if (top && y < 5) return hex(y < 2 ? (v > 0 ? '#8aa05a' : '#5f7a45') : v > 0 ? '#4d6040' : '#3f4a34'); let p = hex(P[q]); if (d % 38 < 1.4) p = K.mix(p, '#1d1218', 0.45); return v > 0.82 ? K.mix(p, '#e0c0a0', 0.25) : v < -0.8 ? K.mix(p, '#1d1218', 0.45) : f > 0.5 ? K.mix(p, '#1d1218', 0.14) : p; });
    const g = c.getContext('2d'), r = MD.rng(seed), B = bits(); for (let i = 0; i < w * h / 1500; i++) { const k = r(), x = r.int(-6, w - 6), y = r.int(top ? 12 : 0, h - 6); put(g, k > 0.9 ? skull() : k > 0.78 ? thigh() : r.pick(B), x, y, k * 100 & 1); }
    if (top) for (let i = 0; i < w / 14; i++) { let x = r.int(0, w), y = 4; for (let k = r.int(8, 26); k--;) { px(g, '#93806a', x, y, 1, 2); y++; x += r.int(-1, 1); } } return c;
  }

  /* ================= particles ================= */
  function dust(S, list, dt) { for (const p of list) { p.t -= dt; p.vy += (p.g == null ? 170 : p.g) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.floor && p.y > p.floor) { p.y = p.floor; p.vx = p.vy = 0; } if (p.t > 0) px(p.lit ? S.e : S.g, p.c, p.x, p.y, p.s, p.s); } for (let i = list.length; i--;) if (list[i].t <= 0) list.splice(i, 1); }
  const SOIL = ['#8a6148', '#6a4a38', '#a47a58', '#5f4640'], spray = (S, l, n, x, y, o) => { for (let i = 0; i < n; i++) l.push({ x: x + S.r.range(-o.w || 0, o.w || 0), y, vx: S.r.range(o.x0, o.x1), vy: S.r.range(o.y0, o.y1), t: S.r.range(0.7, o.t || 1.5), s: S.r.int(1, 3), c: o.c || S.r.pick(SOIL), g: o.g, floor: o.floor, lit: o.lit }); };
  const motes = (S, l, dt, c, x, y, w, rate) => { S.mo = (S.mo || 0) + dt * rate; while (S.mo > 1) { S.mo--; l.push({ x: x + S.r.range(-w, w), y, vx: S.r.range(-5, 5), vy: S.r.range(-34, -12), g: -6, t: S.r.range(1, 2.6), s: S.r() > 0.75 ? 2 : 1, c, lit: true }); } };
  /* say something once, at a moment */
  const cue = (S, name, t, f) => { if (S.t >= t && !S.did[name]) { S.did[name] = 1; f(); } };
  const sfx = n => { if (MD.Audio) MD.Audio.play(n); };
  const ring = (g, x, y, r, c, k) => { for (let a = 0; a < 64; a++) if ((a + (r | 0)) % 4 < k) px(g, c, x + Math.cos(a / 32 * PI) * r, y + Math.sin(a / 32 * PI) * r * 0.55); };

  /* ================= the shots ================= */
  const nightYard = (S, o) => { const { W, H } = S, gy = S.gy = o && o.gy || Math.round(H * 0.62); S.sky = sky(W, H, gy, o); S.lawn = lawn(W, H, gy, 31); S.stones = [[0.06, 0.02, 1], [0.2, -0.01, 0], [0.9, 0.03, 1], [0.34, -0.03, 1], [0.7, -0.02, 0]]; };
  const drawYard = (S, few) => { const { g, W, H, gy } = S; g.drawImage(S.sky, 0, 0); put(g, tree(4), W * 0.02 - 40, gy - 124); put(g, tree(9), W - 74, gy - 118, true); g.drawImage(S.lawn, 0, 0); S.stones.forEach((q, i) => { if (!few || i < few) put(g, stone(0), W * q[0], gy - 40 + H * q[1], q[2]); }); S.e.drawImage(once('win' + W, () => layer(3, 4, q => px(q, '#ffc46a', 0, 0, 3, 4))), -9, -9); };
  /* the same yard for a page to stand in front of, by moonlight and holding still. gy: where the ground begins (js/ui/name.js) */
  const yard = (W, H, gy) => layer(W, H, g => { const S = { W, H, g, e: layer(1, 1, () => {}).getContext('2d') }; nightYard(S, { gy: clamp(gy, 40, H - 4) }); drawYard(S); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#6f6c98'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; });
  /* the name of the game, coming up out of the dark a pixel at a time */
  function title(S, a, b) { const s = at(S.t, a, b), { e, W, H } = S; if (s <= 0) return; const F = MD.PixelFont, k = W > 330 ? 4 : W > 240 ? 3 : 2, T = 'Marrowdeep', x0 = Math.round((W >> 1) - F.width(T, 'tall') * k / 2), y0 = Math.round(H * 0.1); for (const [dx, dy, c] of [[-1, 0, '#0e080b'], [1, 0, '#0e080b'], [0, -1, '#0e080b'], [0, 1, '#0e080b'], [0, 2, '#0e080b'], [0, 0, '']]) F.write(T, 'tall', 0, 0, (i, j) => { if (((i * 7 + j * 13) % 16) / 16 < s) for (let a = 0; a < k; a++) px(e, c || (j < 4 ? '#fff6e4' : j < 8 ? '#efe3cf' : '#c9a98d'), x0 + i * k + dx * 2, y0 + j * k + a + dy * 2, k, 1); }); cue(S, 'title', a, () => sfx('toll')); }
  const pit = (S, w, h) => once('pit' + w + h, () => fill(w, h, (x, y) => { const d = Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2)); return d > 1 ? null : d > 0.86 ? hex(y < h / 2 ? '#3b2a26' : '#8a6148') : hex(y < h * 0.4 ? '#2a1c1e' : '#140c12'); }));

  const SHOTS = {
    /* --- the beginning --- */
    work: {
      dur: 5.2, amb: [0.42, 0.45, 0.68], say: [[0.3, 'You dig graves for a living. It is quiet work, and nobody complains.']],
      init(S) { nightYard(S); S.p = []; S.last = -1; },
      draw(S, dt) {
        const { g, W, H, gy, t } = S, x = Math.round(W / 2 - 52), by = Math.round(gy + H * 0.2), k = t > (S.halt || 1e9) ? 4 : [0, 1, 1, 2, 3, 3, 4, 0][Math.floor(t * 4.6) % 8]; drawYard(S); put(g, pit(S, 112, 30), x + 6, by - 14);
        const c = digger(k); g.save(); g.beginPath(); g.rect(0, 0, W, by + 1); g.clip(); put(g, c, x, by - 78 + (k === 1 ? 1 : 0)); g.restore(); put(g, once('mound', () => K.flat(K.draw(70, 26, p => p.blob([[2, 25], [14, 12], [30, 5], [46, 8], [60, 15], [68, 25]], '#7d5a44', { bevel: 8, tex })))), x - 52, by - 17);
        if (k === 3 && S.last === 2) spray(S, S.p, 16, x + 44, by - 66, { w: 5, x0: -80, x1: -22, y0: -60, y1: -10, t: 1.4, floor: by - 4 }); if (k === 1 && S.last === 0) sfx('step'); S.last = k; dust(S, S.p, dt); actor(S, lantern('amber'), x + 116, by - 24);
      },
      lamps: S => [[S.W / 2 + 74, S.gy + S.H * 0.2 - 10, 120 + Math.sin(S.t * 9) * 3, AMBER, 1.25], [S.W * 0.76, 0, S.W * 0.5, MOON, 0.35]]
    },
    knock: {
      dur: 6.6, amb: [0.3, 0.29, 0.44], say: [[0.3, 'Last night, six feet down, the spade hit something.'], [3, 'It knocked back.']],
      init(S) { const { W, H } = S; S.gy = Math.round(H * 0.2); S.py = Math.round(H * 0.62); S.sky = sky(W, H, S.gy + 4); S.earth = earth(W, H - S.gy, 41, true); S.p = []; },
      draw(S, dt) {
        const { g, e, W, H, gy, py, t } = S, cx = W >> 1, k = t < 1.9 ? [0, 1, 2, 3, 4][Math.floor(t * 3.6) % 5] : t < 2.3 ? 1 : 4, hits = [3, 3.4, 3.8, 5, 5.35, 5.7]; let shake = 0; for (const h of hits) if (t > h && t < h + 0.14) shake = S.calm ? 0 : 1;
        g.save(); if (shake) g.translate(S.r.int(-1, 1), S.r.int(-1, 1)); g.drawImage(S.sky, 0, 0); g.drawImage(S.earth, 0, gy); g.fillStyle = '#2b1e22'; g.fillRect(cx - 58, gy, 116, py - gy); for (let y = gy; y < py; y += 3) { const q = Math.round(Math.sin(y * 1.7) * 1.4); px(g, '#8a6148', cx - 60 + q, y, 3, 3); px(g, '#4a3330', cx + 57 + q, y, 3, 3); } px(g, '#8a6148', cx - 58, py, 116, 2);
        put(g, digger(k), cx - 56, py - 109); actor(S, lantern('amber'), cx - 54, py - 26); cue(S, 'clang', 1.95, () => { sfx('enhance'); spray(S, S.p, 10, cx + 30, py - 2, { x0: -50, x1: 50, y0: -90, y1: -30, t: 0.8, c: '#ffe0a0', lit: true }); });
        const by = Math.round(H * 0.9); hits.forEach((h, i) => { cue(S, 'k' + i, h, () => { sfx('thud'); sfx('step'); spray(S, S.p, 14, cx, gy + 4, { w: 56, x0: -6, x1: 6, y0: 0, y1: 20, t: 1.3, floor: py - 1 }); }); if (t > h && t < h + 0.9) ring(e, cx, by, (t - h) * 90 + 6, TEAL, 3 - (t - h) * 3); });
        const gl = at(t, 3, 6.4); for (let i = 0; i < 5; i++) { let x = cx + (i - 2) * 9, y = by - 4; const r = MD.rng(70 + i); for (let q = 0; q < gl * (by - py) * 0.9; q++) { px(e, q % 5 ? TEAL : '#c8fff0', x, y); y--; x += r.int(-1, 1); } } dust(S, S.p, dt); g.restore();
      },
      lamps: S => [[(S.W >> 1) - 45, S.py - 12, 96 + Math.sin(S.t * 9) * 3, AMBER, 1.3], [S.W >> 1, S.H * 0.92, 40 + 70 * at(S.t, 2.9, 6), TEAL, 1.1 * at(S.t, 2.9, 4.4)], [S.W * 0.76, 0, 130, MOON, 0.4]]
    },
    hand: {
      dur: 5, amb: [0.26, 0.24, 0.36], say: [[1.2, 'Something at the bottom was digging too.']],
      init(S) { S.gy = Math.round(S.H * 0.66); S.earth = earth(S.W, S.H - S.gy, 57); S.wall = earth(S.W, S.gy, 58); S.p = []; },
      draw(S, dt) {
        const { g, e, W, H, gy, t } = S, cx = W >> 1, up = out(at(t, 0.8, 1.5)) - 0.12 * ease(at(t, 1.9, 2.6)) + 0.16 * ease(at(t, 3, 3.6)), c = claw(); g.save(); if (t > 0.8 && t < 1.3 && !S.calm) g.translate(S.r.int(-2, 2), S.r.int(-1, 1));
        g.drawImage(S.wall, 0, 0); g.fillStyle = '#1d1218a0'; g.fillRect(0, 0, W, gy); g.drawImage(S.earth, 0, gy); for (let x = 0; x < W; x++) px(g, x % 3 ? '#8a6148' : '#a47a58', x, gy - 2 + Math.sin(x * 0.7) * 1.5, 1, 4);
        const w = 20 + 26 * at(t, 0.5, 1.3); for (let y = 0; y < 16; y++) { const h = w * Math.sqrt(1 - Math.pow((y - 8) / 8.4, 2)); px(e, y < 5 ? '#2f9b84' : '#8ff5da', cx - h, gy + 4 + y, h * 2, 1); }
        g.save(); g.beginPath(); g.rect(0, 0, W, gy + 14); g.clip(); const sway = Math.round(Math.sin(t * 2.1) * 2 * (S.calm ? 0 : 1)); e.save(); e.globalCompositeOperation = 'destination-out'; e.beginPath(); e.rect(0, 0, W, gy + 13); e.clip(); put(e, c, cx - 58 + sway, gy + 16 - up * 138); e.restore(); put(g, c, cx - 58 + sway, gy + 16 - up * 138); g.restore();
        g.drawImage(S.earth, 0, 19, W, H - gy - 19, 0, gy + 19, W, H - gy - 19);
        g.save(); g.translate(cx + Math.min(96, W * 0.4), gy + 8); g.rotate(0.35); g.drawImage(once('sp', () => K.flat(K.draw(30, 120, p => p.with({ x: 14, y: 88, sx: 1.7, sy: 1.7 }, () => spade(p, 0, 0, 0))))), -14, -112); g.restore();
        cue(S, 'burst', 0.8, () => { sfx('bury'); spray(S, S.p, 60, cx, gy + 6, { w: 34, x0: -90, x1: 90, y0: -190, y1: -50, t: 1.9, floor: gy + 26 }); }); motes(S, S.p, dt, '#8ff5da', cx, gy + 8, 40, 14); dust(S, S.p, dt); g.restore();
      },
      lamps: S => [[S.W >> 1, S.gy + 10, 60 + 110 * at(S.t, 0.6, 1.4), TEAL, 1.5], [S.W * 0.1, S.H * 0.3, S.W * 0.5, AMBER, 0.6]]
    },
    edge: {
      dur: 5.4, amb: [0.34, 0.36, 0.56], say: [[0.3, 'By morning the hole went a long way down. The parish looked at it. Then the parish looked at you.']],
      init(S) { nightYard(S, { mx: 0.5, chapel: 0.12 }); S.p = []; },
      draw(S, dt) {
        const { g, e, W, H, gy, t } = S, cx = W >> 1, w = Math.round(Math.min(W * 0.84, 250)), h = Math.round(w * 0.3), y = Math.round(gy + H * 0.05); drawYard(S, 3);
        put(g, once('gulf' + w, () => { const n = wave(14, 9); return fill(w, h, (x, q) => { const a = (x - w / 2) / (w / 2), b = (q - h / 2) / (h / 2), d = Math.hypot(a, b) + n(x + q) * 0.03; return d > 1 ? null : d > 0.93 ? hex(b < 0 ? '#4a3330' : '#a47a58') : b < -0.2 + a * a * 0.3 ? hex((q >> 1) % 5 ? '#6a4a38' : '#8a6148') : hex('#120b12'); }); }), cx - w / 2, y);
        const pulse = Math.round(Math.sin(t * 2.4) * 3); put(e, once('shine' + w + 'p' + pulse, () => fill(w, h, (i, q) => { const b = (q - h / 2) / (h / 2), x = i - w / 2, hw = w * 0.45 * Math.sqrt(Math.max(0, 1 - b * b)), k = clamp((b + 0.35) * 0.72, 0, 1) * (0.86 + 0.04 * pulse); return Math.abs(x) < hw && k * (1 - Math.abs(x) / (w * 0.6)) > B4[(q & 3) * 4 + (i & 3)] ? hex(k > 0.6 ? '#8ff5da' : '#3bb498') : null; })), cx - w / 2, y);
        const f = ease(at(t, 1.4, 3)); g.save(); g.translate(cx - w * 0.34, y + h * 0.3 + f * 26); g.rotate(-0.1 - f * 0.75); g.globalAlpha = 1; g.drawImage(stone(0), -20, -44); g.restore(); cue(S, 'fall', 2.6, () => { sfx('bury'); spray(S, S.p, 18, cx - w * 0.34, y + h * 0.4, { w: 12, x0: -20, x1: 30, y0: -50, y1: -10, t: 1 }); });
        motes(S, S.p, dt, '#8ff5da', cx, y + h * 0.7, w * 0.34, 20); dust(S, S.p, dt); { const b = back(t > 3.4 ? 'teal' : 'amber'), Y = H - 96 + (S.calm ? 0 : Math.round(Math.sin(t * 1.6) * 0.8)); e.globalCompositeOperation = 'destination-out'; put(e, b.color, cx - 36, Y); e.globalCompositeOperation = 'source-over'; actor(S, b, cx - 36, Y); } cue(S, 'turn', 3.4, () => { sfx('shrine'); spray(S, S.p, 14, cx - 22, H - 20, { x0: -30, x1: 30, y0: -50, y1: 0, t: 1, g: -10, c: '#8ff5da', lit: true }); });
      },
      lamps: S => [[S.W >> 1, S.gy + S.H * 0.12, 130, TEAL, 1.2], [(S.W >> 1) - 22, S.H - 20, 70, S.t > 3.4 ? TEAL : AMBER, 1.1]]
    },
    down: {
      dur: 7, amb: [0.2, 0.19, 0.3], say: [[0.3, 'You took the lantern, and the spade, and went to see about it.']],
      init(S) { const { W } = S; S.len = 560; S.earth = earth(W, S.len, 91); S.wide = Math.round(Math.min(W * 0.52, 150)); S.eyes = Array.from({ length: 9 }, (_, i) => [S.r() < 0.5 ? S.r.range(0.03, 0.2) : S.r.range(0.8, 0.95), 90 + i * 52 + S.r.range(-10, 10), S.r() * 3]); S.p = []; },
      draw(S, dt) {
        const { g, e, W, H, t, len } = S, cx = W >> 1, go = Math.round(t * 46), hw = S.wide / 2, w = wave(33, 12); for (let y = -(go % len); y < H; y += len) g.drawImage(S.earth, 0, y);
        for (let y = 0; y < H; y++) { const q = Math.round(w((y + go) * 0.9) * 4); g.fillStyle = '#1a1016'; g.fillRect(cx - hw + q, y, hw * 2, 1); px(g, '#a47a58', cx - hw + q - 2, y, 2, 1); px(g, '#4a3330', cx + hw + q, y, 2, 1); }
        for (const s of S.eyes) { const y = s[1] * 1.4 - go, x = s[0] * W; if (y < -30 || y > H + 20) continue; g.drawImage(once('den', () => fill(34, 24, (a, b) => { const d = Math.hypot((a - 17) / 17, (b - 12) / 12); return d > 1 ? null : hex(d > 0.82 ? '#3b2a26' : '#0d070b'); })), Math.round(x - 17), Math.round(y - 12)); if ((t + s[2]) % 2.4 > 0.16) { px(e, s[2] > 1.5 ? '#ffb45a' : '#ff6a52', x - 6, y - 2, 3, 3); px(e, s[2] > 1.5 ? '#ffb45a' : '#ff6a52', x + 4, y - 2, 3, 3); } }
        for (let y = -(go % 12); y < H; y += 12) { px(g, '#8f6542', cx - 15, y, 31, 3); px(g, '#5f3c26', cx - 15, y + 3, 31, 1); } px(g, '#a47a52', cx - 17, 0, 3, H); px(g, '#7a5638', cx + 15, 0, 3, H);
        const y = Math.round(H * 0.2 + ease(at(t, 0, 5)) * H * 0.2) + (Math.floor(t * 4) & 1 && !S.calm ? 1 : 0); actor(S, back('teal'), cx - 36, y); S.ly = y + 78; motes(S, S.p, dt, '#5fbfa6', cx, H, hw, 8); dust(S, S.p, dt);
        title(S, 3.6, 4.6);
      },
      lamps: S => [[(S.W >> 1) - 22, S.ly || 60, 120 + Math.sin(S.t * 8) * 3, TEAL, 1.5], [S.W >> 1, S.H + 20, 90, [255, 106, 82], 0.5 * at(S.t, 2, 6)]]
    },

    /* --- being buried --- */
    lower: {
      dur: 6, amb: [0.38, 0.38, 0.54], say: [[0.3, 'This time they did it properly. There were flowers, and one of them was fresh.'], [3.2, 'Your coin went in with you, and your gear, and everything you had grown.']],
      init(S) { const { W, H } = S; S.gy = Math.max(Math.round(H * 0.44), Math.min(102, H - 56)); S.sky = sky(W, H, S.gy + 4, { mx: 0.5, chapel: 0.14 }); S.earth = earth(W, H - S.gy, 63, true); S.rain = Array.from({ length: 70 }, () => [S.r() * W, S.r() * H, S.r()]); },
      draw(S, dt) {
        const { g, W, H, gy, t } = S, cx = W >> 1, hw = 70, by = Math.min(H - 6, gy + 120), d = ease(at(t, 0.4, 5.4)), y = Math.round(gy - 34 + d * (by - gy - 12)), pull = Math.floor(t * 2.4) & 1; g.drawImage(S.sky, 0, 0); put(g, tree(4), W * 0.02 - 46, gy - 126); put(g, tree(9), W - 70, gy - 120, true); put(g, stone(0), cx - 20, gy - 44);
        g.drawImage(S.earth, 0, gy); g.fillStyle = '#241920'; g.fillRect(cx - hw, gy, hw * 2, by - gy); for (let q = gy; q < by; q += 3) { const o = Math.round(Math.sin(q * 1.9) * 1.4); px(g, '#8a6148', cx - hw - 2 + o, q, 3, 3); px(g, '#4a3330', cx + hw - 1 + o, q, 3, 3); }
        const L = [cx - hw - 58, gy - 98 + pull], R = [cx + hw - 12, gy - 98 + (1 - pull)]; for (const [ax, bx] of [[L[0] + 58, cx - 40], [R[0] + 12, cx + 40]]) for (let i = 0; i <= 40; i++) px(g, i % 3 ? '#d8c090' : '#a58a5a', ax + (bx - ax) * i / 40, gy - 45 + pull + (y + 12 - gy + 45) * i / 40, 1, 2 + (y - gy > 40 ? 1 : 0));
        actor(S, coffin(''), cx - 62, y); put(g, mute(), L[0], L[1]); put(g, mute(), R[0], R[1], true); px(g, '#b0405a', cx - 6, y + 6, 4, 3); px(g, '#e8d9b8', cx + 2, y + 5, 4, 3); px(g, '#6f8a4a', cx - 2, y + 8, 6, 1); cue(S, 'bell', 0.5, () => sfx('toll')); cue(S, 'thump', 5.3, () => sfx('thud'));
        if (!S.calm) for (const r of S.rain) { const q = (r[1] + t * (190 + r[2] * 80)) % H; px(g, '#8f97c8', (r[0] - t * 26 + W * 4) % W, q, 1, 3 + r[2] * 3); } actor(S, lantern('amber'), cx + 40, gy - 24);
      },
      lamps: S => [[(S.W >> 1) + 48, S.gy - 12, 130 + Math.sin(S.t * 9) * 3, AMBER, 1.2], [S.W >> 1, 0, S.W * 0.5, MOON, 0.45]]
    },
    above: {
      dur: 5, amb: [0.4, 0.4, 0.6], say: [[0.3, 'You had a good view of it.']],
      init(S) { S.p = []; const { W, H } = S, n = K.noise(17), cx = W / 2, cy = H * 0.46, w = S.w = Math.min(W * 0.27, 84), h = S.h = Math.min(H * 0.3, 62), sk = sky(W, H, H * 1.5, { mx: 0.5, chapel: 3 }).getContext('2d').getImageData(0, 0, W, H).data;
        S.room = fill(W, H, (x, y) => { const a = (x - cx) / w, b = (y - cy) / h, d = Math.max(Math.abs(a), Math.abs(b)); if (d < 1) { const i = (y * W + x) * 4; return [sk[i], sk[i + 1], sk[i + 2]]; } const v = n(x, y), z = Math.log(d) * 9, side = Math.abs(a) > Math.abs(b); let c = hex(['#7a5641', '#6d5049', '#5f4640', '#6a4a38'][Math.floor(z) & 3]); if (d < 1.06) c = hex('#8aa05a'); if (z % 1 < 0.1) c = K.mix(c, '#1d1218', 0.4); return K.mix(c, '#1d1218', clamp((side ? a > 0 ? 0.32 : 0.12 : b > 0 ? 0.05 : 0.42) + (v > 0.75 ? -0.2 : v < -0.75 ? 0.25 : 0), 0, 0.8)); });
        const r = MD.rng(6); S.clods = []; for (let i = 0; i < 150; i++) { const u = Math.pow(i / 150, 0.8), a = r() * 7, q = (1 - u) * 1.15 + r.range(-0.12, 0.12); S.clods.push([cx + Math.cos(a) * W * 0.6 * q, H * 0.5 + Math.sin(a) * H * 0.62 * q, r.int(12, 30), 1.1 + u * 3.1, r.int(0, 5)]); } S.lumps = SOIL.concat(SOIL).map((c, i) => K.flat(K.draw(64, 48, p => { const q = MD.rng(90 + i); p.blob(Array.from({ length: 8 }, (_, k) => { const a = k / 8 * PI * 2; return [32 + Math.cos(a) * q.range(20, 29), 24 + Math.sin(a) * q.range(14, 21)]; }), c, { bevel: 11, tex }); }))); },
      draw(S, dt) {
        const { g, W, H, t, w, h } = S, cx = W / 2, cy = H * 0.46; g.drawImage(S.room, 0, 0); const top = once('peer', () => K.flat(K.draw(56, 62, p => { p.blob([[6, 61], [12, 42], [28, 36], [44, 42], [50, 61]], '#544e60', { bevel: 8, tex }); p.ellipse(28, 30, 11, 12, '#cbbbb0', { bevel: 7 }); p.px(23, 30, '#1d1218', 3, 2); p.px(31, 30, '#1d1218', 3, 2); p.line([[25, 37], [32, 37]], 1, '#6a4a48'); p.ellipse(28, 20, 18, 5, '#3a3543', { bevel: 2 }); p.rect(17, 2, 22, 18, '#3a3543', { bevel: 5, sheen: 0.4 }); p.rect(17, 14, 22, 4, '#8a7a92', { bevel: 1 }); })));
        const bob = Math.round(Math.sin(t * 2.4)); g.save(); g.beginPath(); g.rect(cx - w, 0, w * 2, cy + h); g.clip(); put(g, top, cx - w * 0.72 - 20, cy + h - 50 + bob); put(g, top, cx + w * 0.72 - 36, cy + h - 53 - bob, true); g.restore();
        for (const [i, s] of [0.9, 2, 3].entries()) cue(S, 'throw' + i, s, () => { sfx('bury'); spray(S, S.p, 34, cx, cy - h * 0.4, { w: w * 0.7, x0: -70, x1: 70, y0: -40, y1: 60, t: 1.1 }); });
        for (const c of S.clods) if (t > c[3]) { const k = out(at(t, c[3], c[3] + 0.16)), z = c[2] / 24 * (2.2 - 1.2 * k); g.drawImage(S.lumps[c[4]], c[0] - 32 * z, c[1] - 24 * z, 64 * z, 48 * z); } dust(S, S.p, dt);
      },
      lamps: S => [[S.W / 2, S.H * 0.4, Math.min(S.W, S.H) * 0.62, MOON, 0.9 * (1 - at(S.t, 2.4, 4.3))], [S.W / 2 + S.w * 0.7, S.H * 0.4 + S.h, 70, AMBER, 0.9 * (1 - at(S.t, 2, 3.6))]]
    },
    rise: {
      dur: 7, amb: [0.32, 0.32, 0.48], get say() { const w = MD.Funeral && MD.Funeral.now && MD.Funeral.now(); return [[0.3, 'You slept very well, and learned a few things.'], [4.1, w && w.said || 'Then you got up.']]; },
      init(S) { const { W, H } = S; S.gy = Math.round(H * 0.5); S.cy = Math.min(H - 44, S.gy + Math.round(H * 0.26)); S.sky = sky(W, H, S.gy + 4, { chapel: 0.1 }); S.earth = earth(W, H - S.gy, 83, true); S.p = []; },
      draw(S, dt) {
        const { g, e, W, H, gy, cy, t } = S, cx = W >> 1, up = out(at(t, 4, 4.7)); g.save(); if (t > 3.9 && t < 4.4 && !S.calm) g.translate(S.r.int(-1, 1), S.r.int(-1, 1)); g.drawImage(S.sky, 0, 0); put(g, tree(4), W * 0.02 - 44, gy - 126); put(g, tree(9), W - 72, gy - 120, true); put(g, stone(0), cx - 62, gy - 42);
        if (up > 0) { const f = front(); g.save(); g.beginPath(); g.rect(0, 0, W, gy + 2); g.clip(); put(g, f.color, cx - 48, gy + 4 - up * 82); g.restore(); if (up > 0.5) put(e, f.glow, cx - 48, gy + 4 - up * 82); }
        g.drawImage(S.earth, 0, gy); g.fillStyle = '#1d1218'; g.fillRect(cx - 66, cy - 6, 132, 48); actor(S, coffin(''), cx - 62, cy - 3); const line = at(t, 2.6, 4); for (let k = -1; k < 2; k++) { let x = cx + k * 26, y = cy - 6; const r = MD.rng(20 + k); for (let i = 0; i < line * (cy - gy); i++) { px(e, i % 6 ? '#3bb498' : '#c8fff0', x, y, 1, 1); y--; x += Math.sign(cx - x) * (r() < 0.4 ? 1 : 0) + r.int(-1, 1); } }
        const IC = ['sigil', 'star', 'skull', 'moon', 'hourglass', 'key', 'heart'].filter(i => { try { return !!MD.Icons.canvas(i, 20, '#8ff5da'); } catch (q) { return false; } }), n = 5; for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + t * 0.7 * (S.calm ? 0.2 : 1), s = at(t, 0.7 + i * 0.32, 1.1 + i * 0.32), rx = 46 + 20 * s, x = cx + Math.cos(a) * rx - 10, y = cy + 8 + Math.sin(a) * 20 - 6; if (s > 0) { cue(S, 's' + i, 0.7 + i * 0.32, () => sfx('marrow')); if (s > (i * 0.13) % 0.5) e.drawImage(MD.Icons.canvas(IC[i % IC.length], 20, Math.sin(a) > 0 ? '#8ff5da' : '#3bb498'), Math.round(x), Math.round(y)); } }
        cue(S, 'up', 4, () => { sfx('bury'); sfx('level'); spray(S, S.p, 70, cx, gy, { w: 26, x0: -110, x1: 110, y0: -190, y1: -40, t: 1.9, floor: gy + 1 }); }); if (up > 0) { for (const s of [-1, 1]) put(g, lip(), cx + s * 34 - 18, gy - 8, s > 0); motes(S, S.p, dt, '#8ff5da', cx, gy, 36, 16); } dust(S, S.p, dt); g.restore();
      },
      lamps: S => [[S.W >> 1, S.cy + 8, 60 + 60 * at(S.t, 0.7, 2.4), TEAL, 1.3 * at(S.t, 0.5, 1.6)], [S.W >> 1, S.gy - 20, 100, TEAL, 1.1 * at(S.t, 3.9, 4.5)], [S.W * 0.76, 0, S.W * 0.45, MOON, 0.4]]
    },

    /* --- being dug up --- */
    seek: {
      dur: 6, amb: [0.34, 0.33, 0.55], say: [[0.3, 'You have been buried so often that people have begun to talk.'], [3.2, 'One of them has brought a lamp, and men with spades.']],
      init(S) { nightYard(S, { mx: 0.24, chapel: 0.74, cols: ['#120c22', '#1e1638', '#30244f', '#4a386c', '#6a5280'] }); S.p = []; S.last = -1; const n = wave(51, 30), m = wave(52, 17); S.fog = fill(S.W * 2, 40, (x, y) => { const d = (n(x) + m(x)) * 0.25 + 0.6 - Math.abs(y - 20) / 20; return d * 0.55 > B4[(y & 3) * 4 + (x & 3)] ? [168, 156, 200] : null; }); },
      draw(S, dt) {
        const { g, W, H, gy, t } = S, by = Math.round(gy + H * 0.2), wx = ease(at(t, 0, 2.4)), cx = W >> 1, k = [0, 1, 1, 2, 3, 3, 4, 0][Math.floor(t * 4.2) % 8]; drawYard(S); const fog = (y, v) => { const x = -Math.round((t * v + 40) % W); g.drawImage(S.fog, x, y); }; fog(gy - 26, 7);
        put(g, stone(0), cx - 20, by - 78); put(g, pit(S, 112, 30), cx - 50, by - 14); const sx = -80 + wx * (cx - 120 + 80); g.save(); g.beginPath(); g.rect(0, 0, W, by + 1); g.clip(); put(g, digger((k + 2) % 5, 'hired'), cx - 34, by - 80, true); g.restore();
        actor(S, scholar(), Math.max(sx, -80 + wx * 84), by - 92 + (wx < 1 && !S.calm ? Math.floor(t * 6) & 1 : 0)); S.lx = Math.max(sx, -80 + wx * 84) + 64; put(g, mute(), Math.min(W - 60, cx + 72), by - 92, true); if ((k + 2) % 5 === 3 && S.last !== 3) { sfx('step'); spray(S, S.p, 14, cx + 40, by - 60, { w: 5, x0: 10, x1: 70, y0: -60, y1: -10, t: 1.3, floor: by }); } S.last = (k + 2) % 5; dust(S, S.p, dt); fog(by - 6, 13);
      },
      lamps: S => [[S.lx || 0, S.gy + S.H * 0.2 - 36, 135 + Math.sin(S.t * 7) * 3, LAV, 1.35], [S.W * 0.24, 0, S.W * 0.5, MOON, 0.4]]
    },
    lid: {
      dur: 5.4, amb: [0.2, 0.19, 0.28], say: [[0.5, 'A lid is a door, if you are patient.'], [2.8, 'Somebody wanted to see whether it was true.']],
      init(S) { const { W, H } = S, n = K.noise(29); S.lid = fill(W, H, (x, y) => { const b = Math.floor(x / 34), v = n(x >> 1, y >> 3), s = x % 34; return s < 2 ? hex('#1d1218') : K.mix(s < 4 ? '#b58454' : '#8a5a38', '#1d1218', (v > 0.6 ? 0.28 : v < -0.5 ? 0.12 : 0) + (b & 1) * 0.08); }); S.sky = sky(W, H, H * 1.5, { mx: 0.2, chapel: 3, cols: ['#120c22', '#1e1638', '#30244f', '#4a386c', '#6a5280'] }); S.p = []; },
      draw(S, dt) {
        const { g, e, W, H, t } = S, open = (0.05 * ease(at(t, 0.6, 1.1)) + 0.95 * ease(at(t, 1.6, 2.6))) * W * 1.1, f = face(), k = H > 230 ? 1.5 : 1, y = H - f.height * k + 8 + (1 - out(at(t, 2.2, 3))) * 130; g.drawImage(S.sky, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(f, Math.round((W - f.width * k) / 2), Math.round(y + Math.sin(t * 1.7) * (S.calm ? 0 : 1.4)), f.width * k, f.height * k);
        if (MD.NoteUI) MD.NoteUI.glimpse(g, 14, H - 44, 2); g.drawImage(S.lid, Math.round(open), 0); if (open < W) { px(g, '#d9a66c', open - 2, 0, 3, H); if (open > 1) for (let q = 0; q < H; q++) if (B4[(q & 3) * 4] < 0.7) px(e, '#d8ceff', open - 4, q, 2, 1); } for (const s of [0, 1]) { g.fillStyle = '#2b1e22'; g.fillRect(s ? W - 7 : 0, 0, 7, H); g.fillStyle = '#6b2f45'; g.fillRect(s ? W - 7 : 5, 0, 2, H); }
        cue(S, 'creak', 0.6, () => { sfx('creak'); }); cue(S, 'open', 1.6, () => { sfx('chest'); spray(S, S.p, 40, W * 0.4, 0, { w: W * 0.4, x0: -10, x1: 40, y0: 0, y1: 50, t: 1.8 }); }); const gl = at(t, 3.4, 3.9); if (gl > 0 && gl < 1) { const X = Math.round((W - f.width * k) / 2 + 94 * k), Y = Math.round(y + 60 * k); for (let i = -9; i < 10; i++) { px(e, '#ffffff', X + i, Y); px(e, '#ffffff', X, Y + i); } } cue(S, 'glint', 3.4, () => sfx('coin')); dust(S, S.p, dt);
      },
      lamps: S => [[S.W * 0.5, S.H * 0.75, Math.max(S.W, S.H) * 0.62, LAV, 1.35 * at(S.t, 1.5, 2.7)], [S.W * 0.1, S.H * 0.2, S.H * 0.6, MOON, 0.7 * at(S.t, 1.5, 2.4)]]
    },
    carve: {
      dur: 6.4, amb: [0.36, 0.35, 0.55], say: [[0.3, 'It was. They have decided that your stone needs another line.'], [4.2, 'You are getting a reputation.']],
      init(S) { nightYard(S, { mx: 0.84, chapel: 0.1, cols: ['#120c22', '#1e1638', '#30244f', '#4a386c', '#6a5280'] }); S.p = []; S.text = ['Here lies', MD.Name && MD.Name.text() || 'a gravedigger']; S.more = 'most of the time'; S.n = 0; },
      draw(S, dt) {
        const { g, e, W, H, gy, t } = S, F = MD.PixelFont, cx = W >> 1, st = stone(1), y0 = Math.max(2, Math.round(H * 0.9 - 146)); g.drawImage(S.sky, 0, 0); put(g, tree(9), W - 74, gy - 118, true); g.drawImage(S.lawn, 0, 0); put(g, st, cx - 66, y0);
        const word = (s, f, y, c, lim) => { const x = Math.round(cx - F.width(s, f) / 2); F.write(s, f, x + 1, y + 1, (i, j) => { if (i <= lim) px(g, '#c4c1d0', i, j); }); F.write(s, f, x, y, (i, j) => { if (i <= lim) px(g, '#3a3648', i, j); if (c && i <= lim) px(e, i > lim - 6 ? '#ffffff' : c, i, j); }); return x; }; word(S.text[0], 'small', y0 + 40, null, 1e9); word(S.text[1], F.width(S.text[1], 'tall') > 88 ? 'small' : 'tall', y0 + 54, null, 1e9);
        const w = F.width(S.more, 'small'), done = at(t, 1.2, 4), x = cx - w / 2 + w * done; if (done > 0) word(S.more, 'small', y0 + 80, t < 4.6 || Math.floor(t * 3) & 1 ? '#cabfff' : '#b3a5f5', x); const beat = Math.floor((t - 1.2) / 0.28); if (t > 1.2 && done < 1 && beat !== S.n) { S.n = beat; sfx('enhance'); spray(S, S.p, 7, x, y0 + 84, { x0: -40, x1: 40, y0: -70, y1: 0, t: 0.8, c: '#e9e2ff', lit: true }); }
        if (done < 1) { const j = beat & 1; g.save(); g.translate(Math.round(x) + 3 + j, y0 + 82 - j); g.rotate(0.7); px(g, '#c9c7d2', 0, -2, 14, 3); px(g, '#8f6542', 12, -3, 5, 5); g.restore(); } put(g, once('grass', () => lawn(180, 14, 6, 4)), cx - 90, y0 + 139); actor(S, scholar(), Math.max(-6, cx - 150), H - 108); S.lx = Math.max(-6, cx - 150) + 64;
        const f = front(), q = Math.min(W - 70, cx + 62), rise = out(at(t, 0.4, 1.6)); g.save(); g.beginPath(); g.rect(0, 0, W, H - 6); g.clip(); put(g, f.color, q, H - 6 - rise * 78); if (MD.NoteUI) MD.NoteUI.glimpse(g, q + 26, H + 52 - rise * 78); g.restore(); if (rise > 0.4) put(e, f.glow, q, H - 6 - rise * 78); for (const s of [0, 1]) put(g, lip(), q + (s ? 56 : 4), H - 14, s); cue(S, 'end', 4.2, () => sfx('level')); motes(S, S.p, dt, '#b3a5f5', cx, y0 + 140, 60, 8); dust(S, S.p, dt);
      },
      lamps: S => [[S.lx || 0, S.H - 52, 120 + Math.sin(S.t * 7) * 3, LAV, 1.2], [S.W >> 1, S.H * 0.66, 90, LAV, 0.9 * at(S.t, 1.2, 4)], [S.W * 0.84, 0, S.W * 0.45, MOON, 0.4]]
    },

    /* --- the end. It is also the beginning --- */
    hush: {
      dur: 6.6, amb: [0.24, 0.23, 0.36], say: [[0.3, 'The last of them sat down, and it was quiet.'], [3.7, 'You stood among your own graves, with your own lantern.']],
      init(S) {
        const { W, H } = S, gy = S.gy = Math.round(H * 0.56), cx = W >> 1; S.wall = crypt(W, gy + 4, 71); S.floor = ground(W, H - gy, 72); S.p = []; const r = MD.rng(44); S.graves = []; const rows = Math.max(2, Math.floor((H - gy) / 44));
        for (let j = 0; j < rows; j++) { const y = gy + 12 + j * 36, big = j > 0, gap = big ? 64 : 46; for (let x = cx - Math.ceil(cx / gap) * gap + (j & 1 ? gap / 2 : 0); x < W + 20; x += gap) if (!(j && Math.abs(x - cx) < 48)) S.graves.push([x + r.int(-4, 4), y + r.int(-3, 3), big]); }
        // four, three, two, one: that is how tall it was
        const stack = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) stack.push([cx + (i - (3 - j) / 2) * 27, gy + 22 - j * 27]); S.men = stack.map((q, i) => { const s = i & 1 ? 1 : -1, k = i >> 1; return { i: i % 8, x0: q[0], y0: q[1], x1: cx + s * (62 + (k % 3) * Math.min(48, (W / 2 - 76) / 2)) + r.int(-5, 5), y1: gy + 26 + (k % 2) * 30 + r.int(0, 6), t: 1.1 + (9 - i) * 0.2 }; });
      },
      draw(S, dt) {
        const { g, e, W, H, gy, t } = S, cx = W >> 1; g.drawImage(S.wall, 0, 0); g.drawImage(S.floor, 0, gy);
        const things = S.graves.map(q => [q[1], () => { put(g, q[2] ? stone(0) : small(), q[0] - (q[2] ? 20 : 13), q[1] - (q[2] ? 46 : 29)); if (q[2]) put(g, heap(), q[0] - 28, q[1] - 6); }]);
        for (const m of S.men) { const u = at(t, m.t, m.t + 0.75), x = MD.lerp(m.x0, m.x1, u) + (t < m.t && !S.calm ? Math.sin(t * 5 + m.y0 * 0.05) * (gy + 26 - m.y0) * 0.03 : 0), y = MD.lerp(m.y0, m.y1, u * u) - Math.sin(u * PI) * 16, c = sitter(m.i), down = t > m.t + 0.75, late = at(t, m.t + 0.75, m.t + 1.5); things.push([down ? m.y1 : 1e4 + m.y0 * -1, () => { put(g, c.color, x - 23, y - 45 + (down && t < m.t + 0.85 ? 2 : 0)); if (!down || late < 1 && (t * 9 | 0) % 3) put(e, c.glow, x - 23, y - 45 + (down ? 1 : 0)); }]); cue(S, 'm' + m.t, m.t + 0.75, () => { sfx('step'); spray(S, S.p, 10, m.x1, m.y1 - 2, { w: 18, x0: -26, x1: 26, y0: -30, y1: -4, t: 0.9, floor: m.y1 + 1 }); }); }
        things.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); cue(S, 'last', 2.95, () => sfx('thud')); cue(S, 'quiet', 3.7, () => sfx('toll')); if (t > 3.4 && (S.warm | 0) < 24) { self(S.warm & 7, S.warm >> 3); S.warm = (S.warm | 0) + 1; } motes(S, S.p, dt, '#3bb498', cx, H, W * 0.45, 4); dust(S, S.p, dt);
        const b = back('teal'), Y = H - 92 + (S.calm ? 0 : Math.round(Math.sin(t * 1.5) * 0.8)); e.globalCompositeOperation = 'destination-out'; put(e, b.color, cx - 36, Y); e.globalCompositeOperation = 'source-over'; actor(S, b, cx - 36, Y);
      },
      lamps: S => [[(S.W >> 1) - 22, S.H - 18, Math.max(150, S.H * 0.38) + Math.sin(S.t * 8) * 3, TEAL, 1.35], [S.W >> 1, S.gy - 30, 90, TEAL, 0.9 * (1 - at(S.t, 1.4, 3.2))], [S.W >> 1, S.gy, Math.max(S.W, S.H) * 0.5, LAV, 0.4]]
    },
    hoods: {
      dur: 7.4, amb: [0.2, 0.2, 0.31], say: [[0.3, 'They took their hoods off, one after the other.'], [4, 'Every one of them was you. One or two had let themselves go.']],
      init(S) {
        const { W, H } = S, cx = W >> 1, n = Math.round(clamp((H - 40) / 52, 2, 9)); S.wall = crypt(W, H, 77); S.men = []; S.p = []; const r = MD.rng(15); let last = -1;
        for (let j = n - 1; j >= 0; j--) { const gap = 74, y = H + 16 - j * 52, half = Math.ceil(cx / gap) + 1; for (let i = -half; i <= half; i++) { const x = cx + (i + (j & 1 ? 0.5 : 0)) * gap; if (x < -40 || x > W + 40 || !j && !i) continue; let k; do k = r.int(0, 7); while (k === last); last = k; S.men.push({ x, y, j, k, t: 0.8 + Math.min(3, Math.abs(x - cx) / 150 + j * 0.42 + r() * 0.3), b: r() * 6 }); } }
      },
      draw(S, dt) {
        const { g, e, W, H, t } = S, cx = W >> 1; g.drawImage(S.wall, 0, 0); let row = -1;
        for (const m of S.men) { if (m.j !== row) { row = m.j; if (!row) { const v = vacancy(); e.globalCompositeOperation = 'destination-out'; put(e, v.color, cx - 32, H - 108); e.globalCompositeOperation = 'source-over'; put(g, v.color, cx - 32, H - 108); } } const u = t - m.t, look = u < 0 ? 0 : u < 0.2 ? 1 : 2, s = self(m.k, look), y = m.y - 100 + (u > 0 && u < 0.34 ? 1 : 0) + (S.calm ? 0 : Math.round(Math.sin(t * 1.3 + m.b) * 0.7)); e.globalCompositeOperation = 'destination-out'; put(e, s.color, m.x - 48, y); e.globalCompositeOperation = 'source-over'; actor(S, s, m.x - 48, y); if (look > 1 && (t + m.b) % 3.1 < 0.13) { px(g, '#c9a98a', m.x - 5, y + 31, 2, 3); px(g, '#c9a98a', m.x + 3, y + 31, 2, 3); } }
        for (let i = 0; i < 9; i++) cue(S, 'h' + i, 0.8 + i * 0.36, () => sfx(i % 3 ? 'step' : 'whoosh')); cue(S, 'all', 4, () => sfx('shrine')); motes(S, S.p, dt, '#5fbfa6', cx, H, W * 0.4, 5); dust(S, S.p, dt);
      },
      lamps: S => [[S.W >> 1, S.H + 6, 120 + Math.min(S.W, S.H * 1.6) * 0.32 + Math.sin(S.t * 8) * 3, TEAL, 0.95], [S.W >> 1, S.H * 0.6, Math.max(S.W, S.H) * 0.62, AMBER, 0.75 * at(S.t, 0.8, 4)]]
    },
    lie: {
      dur: 7.8, amb: [0.24, 0.24, 0.36], say: [[0.3, 'There was one place left, and it was your size.'], [4.4, 'You knew the lid. You had only ever seen it from this side.']],
      init(S) {
        const { W, H } = S, n = K.noise(17), cx = W / 2, cy = H * 0.47, w = S.w = Math.min(W * 0.34, 128), h = S.h = Math.min(H * 0.33, 118), mn = K.noise(29), sw = wave(37, 5), P = ['#7a5641', '#6d5049', '#5f4640', '#6a4a38']; S.p = [];
        // two hundred floors straight up, and at the top of them something the size of a coin
        S.room = fill(W, H, (x, y) => { const a = (x - cx) / w, b = (y - cy) / h, d = Math.max(Math.abs(a), Math.abs(b)), v = n(x, y); if (d < 1) { const q = Math.hypot(x - cx, (y - cy) * w / h) / w, z = Math.log(q + 0.02) * 5 + n(x >> 2, y >> 2) * 0.16 + sw((x - cx) / w * 40 + (y - cy) / h * 22) * 0.12; if (q < 0.045) return [214, 220, 250]; if (q < 0.075) return [70, 74, 120]; return K.mix(z - Math.floor(z) < 0.2 ? '#3f3040' : P[Math.floor(z) & 3], '#0d080d', clamp(0.94 - q * 0.46 + (v > 0.7 ? -0.12 : v < -0.7 ? 0.1 : 0), 0, 1)); } const z = Math.log(d) * 9, side = Math.abs(a) > Math.abs(b); let c = hex(P[Math.floor(z) & 3]); if (d < 1.05) c = hex('#a47a58'); if (z % 1 < 0.1) c = K.mix(c, '#1d1218', 0.4); return K.mix(c, '#1d1218', clamp((side ? a > 0 ? 0.3 : 0.12 : b > 0 ? 0.05 : 0.42) + (v > 0.75 ? -0.2 : v < -0.75 ? 0.25 : 0), 0, 0.8)); });
        S.lid = fill(W + 6, H, (x, y) => { const b = Math.floor(x / 38), v = mn(x >> 1, y >> 3), s = x % 38, k = Math.hypot((x - b * 38 - 19) * 1.3, (y - H * (0.2 + (b * 37 % 60) / 100)) * 0.7); if (x >= W + 3) return hex('#c9945c'); return s < 2 ? hex('#1d1218') : K.mix(s < 4 ? '#b58454' : k < 6 ? (k % 3 < 1.4 ? '#5f3c26' : '#7a4c30') : '#8a5a38', '#1d1218', (v > 0.6 ? 0.28 : v < -0.5 ? 0.12 : 0) + (b & 1) * 0.08); });
        const s = MD.Meta.save, m = S.marks = clamp((s.burials || 0) + (s.exh && s.exh.level || 0), 9, W * H > 90000 ? 160 : 85), per = Math.max(5, Math.floor((W - 60) / 32) * 5), r = MD.rng(3), g = S.lid.getContext('2d'), rows = Math.ceil(m / per), x0 = Math.round((W - Math.min(per, Math.ceil(m / 5) * 5) / 5 * 32) / 2) + 2, y0 = Math.round(H * 0.42 - rows * 13);
        S.at = i => { const q = i % per; return [x0 + Math.floor(q / 5) * 32 + (q % 5) * 5, y0 + Math.floor(i / per) * 26, q % 5 === 4]; }; S.cut = (g, i, k, c) => { const [x, y, over] = S.at(i), rr = MD.rng(i + 9), lean = rr.int(-1, 1); for (let j = 0; j < 17 * k; j++) { const X = over ? x - 21 + j * 1.35 : x + (j > 8 ? lean : 0), Y = over ? y + 15 - j * 0.8 : y + j; px(g, c || '#f0c690', X, Y, over ? 2 : 1, 1); px(g, '#3f261c', X + 1, Y + 1, 1, 1); } }; for (let i = 0; i < m - 1; i++) S.cut(g, i, 1); for (const q of [[9, 8], [W - 14, 8], [9, H - 14], [W - 14, H - 14]]) { px(g, '#1d1218', q[0], q[1], 5, 5); px(g, '#a9a8b1', q[0] + 1, q[1] + 1, 2, 2); }
      },
      draw(S, dt) {
        const { g, e, W, H, t, w, h } = S, cx = W / 2, cy = H * 0.47; g.drawImage(S.room, 0, 0); g.save(); g.beginPath(); g.rect(cx - w, cy - h, w * 2, h * 2); g.clip(); const head = i => once('head' + i, () => layer(96, 72, q => q.drawImage(self(i, 2).color, 0, 0)));
        const L = w > 100 ? [[-0.72, 4], [0, 0], [0.72, 6]] : [[-0.56, 4], [0.5, 6]]; L.forEach(([x, i], k) => { const up = out(at(t, 0.3 + k * 0.25, 0.9 + k * 0.25)); put(g, head(i), cx + x * w - 48, cy + h - up * 54 + (S.calm ? 0 : Math.round(Math.sin(t * 1.4 + k) * 1))); }); for (const [x, i, k] of w > 100 ? [[-0.42, 3, 0], [0.42, 5, 1]] : [[0, 3, 0]]) { const up = out(at(t, 0.6 + k * 0.3, 1.2 + k * 0.3)); g.save(); g.translate(Math.round(cx + x * w), Math.round(cy - h + up * 52)); g.rotate(PI); g.drawImage(head(i), -48, 0); g.restore(); } g.restore();
        const k = ease(at(t, 2.4, 3.7)), X = Math.round(-(W + 6) + k * (W + 5)); if (k > 0) { g.drawImage(S.lid, X, 0); cue(S, 'slide', 2.4, () => sfx('salvage')); } cue(S, 'shut', 3.65, () => { sfx('bury'); spray(S, S.p, 46, cx, 0, { w: W * 0.45, x0: -8, x1: 8, y0: 10, y1: 60, t: 1.8 }); }); const c = at(t, 6, 6.7); if (c > 0) { S.cut(g, S.marks - 1, c, '#fff0d0'); if (t < 7.2) S.cut(e, S.marks - 1, c, '#ffe2b0'); const q = S.at(S.marks - 1); if (c < 1) spray(S, S.p, 1, q[0], q[1] + 16 * c, { x0: -12, x1: 12, y0: -8, y1: 10, t: 0.8, c: '#e0b684' }); } cue(S, 'scratch', 6, () => sfx('step')); cue(S, 'scratch2', 6.35, () => sfx('step')); dust(S, S.p, dt);
      },
      lamps: S => [[S.W / 2, S.H * 0.47, Math.max(S.w, S.h) * 2, AMBER, 0.95 * (1 - at(S.t, 2.6, 3.6))], [S.W * 0.42, S.H * 1.02, Math.max(S.W * 0.62, S.H * 0.95), TEAL, 0.35 + 0.95 * at(S.t, 3.8, 4.9)]]
    },
    rap: {
      dur: 7.4, amb: [0.24, 0.22, 0.34], say: [[0.3, 'You knocked. Three times, in case somebody was in.'], [3.7, 'It was a long way up.']],
      init(S) {
        const { W, H } = S; S.len = 560; S.earth = earth(W, S.len, 91); S.by = Math.round(H * 0.74); S.far = S.calm ? 330 : 1050; S.p = []; const r = MD.rng(21), D = MD.DATA.biomes || [], side = Math.min(W * 0.3, 118); S.dens = [];
        // whoever lives on the way, from the bottom up
        ['shade', 'eyestalk', 'icewight', 'cinderimp', 'drowned', 'mycelid', 'skeleton', 'bonerat'].forEach((id, i) => { const E = MD.DATA.enemies[id], b = D[E ? E.biome : 0] || {}, w = Math.min(106, W * 0.36) | 0, h = 86, wall = b.wall || '#6a4a38'; S.dens.push({ id, x: Math.round(W / 2 + (i & 1 ? 1 : -1) * side - w / 2), y: -210 - i * 118 + r.int(-8, 8), w, h, i, lamp: hex(b.torch || '#ffb05c'), pic: once('den' + id + w, () => { const n = K.noise(60 + i), e = wave(61 + i, 9); return fill(w, h, (x, y) => { const q = Math.pow(Math.abs(x - w / 2) / (w / 2), 4) + Math.pow(Math.max(0, h * 0.55 - y) / (h * 0.55), 3) * (1 + e(x) * 0.08); if (q > 1 || y > h - 4 + e(x)) return null; if (q > 0.86) return hex('#1d1218'); const v = n(x, y); if (y > h - 15) return K.mix(b.floor || '#5f4640', '#1d1218', v > 0.5 ? 0.1 : v < -0.6 ? 0.4 : 0.2); const c = (y % 14 < 1 || (x + (y / 14 | 0) * 11) % 22 < 1); return K.mix(wall, '#1d1218', c ? 0.6 : 0.24 + (v > 0.7 ? -0.12 : v < -0.7 ? 0.14 : 0)); }); }) }); });
      },
      draw(S, dt) {
        const { g, e, W, H, t, len, by } = S, cx = W >> 1, u = at(t, 3.1, 7.5), cam = S.cam = Math.round((u * u * (2.4 - 1.4 * u)) * S.far), hits = [1.1, 1.65, 2.2]; let shake = 0; for (const h of hits) if (t > h && t < h + 0.13) shake = S.calm ? 0 : 1; g.save(); if (shake) g.translate(0, -1); for (let y = (cam % len) - len; y < H; y += len) g.drawImage(S.earth, 0, y);
        const reach = Math.max(0, t < 2.2 ? 0 : (t - 2.2) * 90 + cam * 1.04 + 30 * at(t, 2.2, 3)), top = by - 26 + cam;      // the knock goes on ahead
        for (const d of S.dens) { const y = by + d.y + cam; if (y > H || y + d.h < 0) continue; g.drawImage(d.pic, d.x, y); const hit = top - reach < y + d.h * 0.5, s = beast(d.id, 74, hit && MD.Sprites.info(d.id).frames.idle1 ? 'idle1' : 'idle0'); if (!hit) d.t = t; const j = hit && t - d.t < 0.22 ? 3 : 0; if (s) { g.save(); g.beginPath(); g.rect(d.x + 3, y, d.w - 6, d.h); g.clip(); put(g, s.color, d.x + d.w / 2 - s.w / 2, y + d.h - 6 - s.h - j, d.i & 1); g.restore(); put(e, s.glow, d.x + d.w / 2 - s.w / 2, y + d.h - 6 - s.h - j, d.i & 1); } }
        for (let i = 0; i < 5; i++) { let x = cx + (i - 2) * 10; const r = MD.rng(170 + i); for (let q = 0; q < reach * (1 - i * 0.03); q++) { const y = top - q; if (y < H && y > -2) { px(e, q % 5 ? TEAL : '#c8fff0', x, y); } if (y < -2) break; x += r.int(-1, 1) - Math.sign(x - cx) * (Math.abs(x - cx) > 30 ? 1 : 0); } }
        const Y = by + cam; if (Y - 40 < H) { g.fillStyle = '#150d12'; g.fillRect(cx - 74, Y - 22, 148, 52); const knock = hits.some(h => t > h - 0.08 && t < h + 0.16), lid = Y - 26 - (knock && t > 1 ? 1 : 0); actor(S, lier(knock ? 'y' : ''), cx - 66, Y - 18); actor(S, lantern('teal'), cx - 70, Y + 1); const box = once('box', () => K.flat(K.draw(160, 12, p => { p.rect(1, 1, 158, 10, '#8a5a38', { bevel: 3, tex }); }))); g.drawImage(box, cx - 80, Y + 29); g.drawImage(box, cx - 80, lid); for (const x of [cx - 80, cx + 73]) { px(g, '#6b4530', x, Y - 20, 7, 50); px(g, '#a06c42', x + 1, Y - 20, 2, 50); } for (const x of [cx - 50, cx + 44]) px(g, '#c9a04e', x, lid + 4, 7, 3); }
        hits.forEach((h, i) => { cue(S, 'k' + i, h, () => { sfx('thud'); sfx('step'); spray(S, S.p, 12, cx, Y - 14, { w: 62, x0: -6, x1: 6, y0: 0, y1: 16, t: 1.1, floor: Y + 28 }); }); if (t > h && t < h + 0.9) { e.save(); e.beginPath(); e.rect(0, 0, W, Y - 26); e.clip(); ring(e, cx + 16, Y - 24, (t - h) * 100 + 6, TEAL, 3 - (t - h) * 3); e.restore(); } }); cue(S, 'go', 3.2, () => sfx('shadow')); if (t < 4) dust(S, S.p, dt); g.restore();
      },
      lamps: S => { const l = [[(S.W >> 1) - 60, S.by + 10 + S.cam, 120 + Math.sin(S.t * 8) * 3, TEAL, 1.2], [(S.W >> 1) + 34, S.by + 2 + S.cam, 66, [190, 226, 196], 0.95], [S.W >> 1, S.H * 0.4, Math.max(120, S.H * 0.3), TEAL, 0.55 * at(S.t, 2.4, 4)]]; for (const d of S.dens) { const y = S.by + d.y + S.cam + 30; if (y > -90 && y < S.H + 90) l.push([d.x + d.w / 2, y, 82, d.lamp, 1.5]); } return l; }
    },
    reach: {
      dur: 7, amb: [0.24, 0.23, 0.36], say: [[0.3, 'So you put a hand up.'], [3, 'Something at the top was digging too.']],
      init(S) {
        const { W, H } = S, n = K.noise(19), cx = W / 2, cy = S.cy = H * 0.42, w = S.w = Math.min(W * 0.36, 130), h = S.h = Math.min(H * 0.36, 130), sk = sky(W, H, H * 1.5, { mx: 0.62, chapel: 3 }).getContext('2d').getImageData(0, 0, W, H).data, P = ['#7a5641', '#6d5049', '#5f4640', '#6a4a38'], e = wave(12, 14); S.p = []; S.k = H > 300 ? 2 : 1;
        S.room = fill(W, H, (x, y) => { const a = (x - cx) / w, b = (y - cy) / h, d = Math.max(Math.abs(a), Math.abs(b)) + e(x * 0.7 + y) * 0.018; if (d < 1) { const i = (Math.min(H - 1, Math.round(y + H * 0.16)) * W + x) * 4; return [sk[i], sk[i + 1], sk[i + 2]]; } const v = n(x, y), z = Math.log(d) * 9, side = Math.abs(a) > Math.abs(b); let c = hex(P[Math.floor(z) & 3]); if (d < 1.05) c = hex(v > 0 ? '#8aa05a' : '#5f7a45'); if (z % 1 < 0.1) c = K.mix(c, '#1d1218', 0.4); return K.mix(c, '#1d1218', clamp((side ? a > 0 ? 0.32 : 0.12 : b > 0 ? 0.05 : 0.42) + (v > 0.75 ? -0.2 : v < -0.75 ? 0.25 : 0), 0, 0.8)); });
      },
      draw(S, dt) {
        const { g, e, W, H, t, w, h, cy, k } = S, cx = W / 2; g.save(); if (t > 1.2 && t < 1.6 && !S.calm) g.translate(S.r.int(-1, 1), S.r.int(-1, 1)); g.drawImage(S.room, 0, 0); const l = looker(), lean = out(at(t, 0.2, 0.9)) * 72 - 16 * out(at(t, 1.7, 1.9)) + 24 * ease(at(t, 3.6, 5)), lx = cx - w * 0.42 - 52 - (t > 1.7 && t < 1.95 && !S.calm ? 2 : 0), ly = cy + h - lean; g.beginPath(); g.rect(cx - w, cy - h, w * 2, h * 2); g.save(); g.clip(); put(g, l.color, lx, ly); g.restore(); e.save(); e.beginPath(); e.rect(0, 0, W, cy + h); e.clip(); put(e, l.glow, lx, ly); e.restore(); const lamp = lantern('amber'), hy = ly + 68 + (S.calm ? 0 : Math.round(Math.sin(t * 2.3))); actor(S, lamp, lx + 1, hy); S.lx = lx + 10; S.ly = hy + 16;
        const up = out(at(t, 1.2, 1.8)) * 0.8 - 0.1 * ease(at(t, 2.2, 2.8)) + 0.3 * ease(at(t, 3.4, 6)), c = claw(), sway = Math.round(Math.sin(t * 2.1) * 2 * (S.calm ? 0 : 1)), x = Math.round(cx + w * 0.34 - 60 * k) + sway, y = Math.round(H + 6 - up * 122 * k); e.globalCompositeOperation = 'destination-out'; e.drawImage(c, x, y, 120 * k, 150 * k); e.globalCompositeOperation = 'source-over'; g.drawImage(c, x, y, 120 * k, 150 * k); S.hx = x + 60 * k; S.hy = y + 90 * k;
        cue(S, 'burst', 1.2, () => { sfx('bury'); spray(S, S.p, 50, cx + w * 0.34, H - 4, { w: 40 * k, x0: -90, x1: 90, y0: -170, y1: -40, t: 1.6 }); }); cue(S, 'gasp', 1.7, () => { sfx('step'); spray(S, S.p, 18, lx + 40, cy + h, { w: 40, x0: -10, x1: 20, y0: 0, y1: 20, t: 1.4 }); }); motes(S, S.p, dt, '#8ff5da', S.hx, H, 44 * k, 14); dust(S, S.p, dt); g.restore();
      },
      lamps: S => [[S.hx || S.W / 2, S.H + 10, 90 * S.k + 60, TEAL, 1.45 * at(S.t, 0.9, 1.7)], [S.lx || 0, S.ly || 0, 120 + Math.sin(S.t * 9) * 3, AMBER, 1.35 * at(S.t, 0.1, 0.8)], [S.W * 0.62, 0, S.W * 0.4, MOON, 0.5]]
    },
    dawn: {
      dur: 10.8, amb: S => { const u = ease(at(S.t, 0, 7)); return [0.52 + 0.46 * u, 0.46 + 0.44 * u, 0.62 + 0.24 * u]; }, say: [[0.4, 'By morning the hole went a long way down.'], [3.2, 'He took the lantern, and the spade, and went to see about it.']],
      init(S) {
        const { W, H } = S, gy = S.gy = Math.round(H * 0.62), n = K.noise(9), h1 = wave(3, 46), h2 = wave(8, 30), c1 = wave(23, 34), c2 = wave(29, 60), hill = hex('#4a3a5c'), hill2 = hex('#352a48'); S.p = []; S.last = 9; S.far = fill(W, gy, (x, y) => { const v = y / gy + n(x >> 1, y) * 0.02, b = Math.sin(y * 0.21 + c1(x) * 1.6) * 0.5 + c2(x + y * 2) * 0.5; if (b > 0.42 && v < 0.82 && v > 0.1 && (b - 0.42) * 3 > B4[(y & 3) * 4 + (x & 3)]) return hex(v < 0.34 ? '#8a5a7c' : v < 0.6 ? '#d98a7c' : '#ffd9a0'); return step(['#3a3262', '#5b4478', '#8f587f', '#cf7a74', '#f2a56c', '#ffd58a'], v, x, y); });
        S.sun = once('sun', () => fill(52, 52, (x, y) => { const d = Math.hypot(x - 25.5, y - 25.5); return d > 25 ? null : d > 23 && (x + y & 1) ? null : hex(d > 20 ? '#ffd27a' : '#fff0bd'); })); S.near = fill(W, gy + 5, (x, y) => (y > gy - 8 - h2(x) * 6 ? hill2 : y > gy - 20 - h1(x) * 9 ? hill : null)); const g = S.near.getContext('2d'), cx = Math.round(W * 0.12), cy = gy - 14 - Math.round(h1(cx) * 7), C1 = '#4a3a5c'; px(g, C1, cx, cy - 12, 22, 20); px(g, C1, cx - 8, cy - 22, 9, 30); for (let i = 0; i < 9; i++) px(g, C1, cx - 8 + (i >> 1), cy - 22 - i, 9 - (i & ~1), 1); px(g, C1, cx - 4, cy - 36, 1, 6); px(g, C1, cx - 5, cy - 34, 3, 1); for (let i = 0; i < 7; i++) px(g, C1, cx + i, cy - 12 - (i > 3 ? 3 : i), 22 - i * 2, 1); px(g, '#2a2038', cx + 8, cy - 5, 3, 4);
        S.lawn = lawn(W, H, gy, 31); S.stones = [[0.06, 0.02, 1], [0.2, -0.01, 0], [0.9, 0.03, 1], [0.34, -0.03, 1], [0.7, -0.02, 0]]; const m = wave(52, 26), m2 = wave(51, 15); S.mist = fill(W * 2, 30, (x, y) => { const d = (m(x) + m2(x)) * 0.25 + 0.5 - Math.abs(y - 15) / 15; return d * 0.6 > B4[(y & 3) * 4 + (x & 3)] ? [246, 206, 190] : null; });
      },
      draw(S, dt) {
        const { g, e, W, H, gy, t } = S, cx = W >> 1, w = Math.round(Math.min(W * 0.84, 250)), y = Math.round(gy + H * 0.05), h = Math.round(Math.min(w * 0.3, H - y - 9)); g.drawImage(S.far, 0, 0); g.drawImage(S.sun, Math.round(W * 0.5 - 26), Math.round(gy - 8 - 34 * ease(at(t, 0, 8)))); g.drawImage(S.near, 0, 0); put(g, tree(4), W * 0.02 - 40, gy - 124); put(g, tree(9), W - 74, gy - 118, true); g.drawImage(S.lawn, 0, 0); S.stones.forEach(q => put(g, stone(0), W * q[0], gy - 40 + H * q[1], q[2]));
        const n = wave(14, 9), nn = K.noise(66), bed = wave(15, 22); put(g, once('gulf' + w, () => fill(w, h, (x, q) => { const a = (x - w / 2) / (w / 2), b = (q - h / 2) / (h / 2), d = Math.hypot(a, b) + n(x + q) * 0.03; return d > 1 ? null : d > 0.93 ? hex(b < 0 ? (nn(x, q) > 0 ? '#5f7a45' : '#4a3330') : nn(x, q) > 0.3 ? '#c0906a' : '#a47a58') : b < -0.2 + a * a * 0.3 ? K.mix(['#7a5641', '#6a4a38', '#5f4640'][Math.floor((q + bed(x) * 3) / 6) % 3 & 3] || '#6a4a38', nn(x, q) > 0.7 ? '#a88a78' : '#1d1218', nn(x, q) > 0.7 ? 0.45 : nn(x, q) < -0.6 ? 0.4 : (b + 1) * 0.3) : b < -0.12 + a * a * 0.3 && (x + q & 1) ? hex('#2a1a1e') : hex('#120b12'); })), cx - w / 2, y);
        // off he goes: over the near edge and down
        const go = ease(at(t, 1.5, 3.4)), sink = ease(at(t, 3.4, 5.2)), rim = y + h - 3, Y = Math.round(MD.lerp(H - 96, rim - 92, go) + sink * 100 + (t > 1.5 && t < 5.2 && !S.calm ? Math.floor(t * 5) & 1 : 0)), b = back(t > 1 ? 'teal' : 'amber'), glow = 1 - at(t, 4.6, 6.4); S.lampY = Y + 78; S.glow = glow;
        const shine = Math.round(glow * 6); if (shine) put(e, once('dshine' + w + shine, () => fill(w, h, (i, q) => { const b2 = (q - h / 2) / (h / 2), x = i - w / 2, hw = w * 0.45 * Math.sqrt(Math.max(0, 1 - b2 * b2)), k = clamp((b2 + 0.35) * 0.72, 0, 1) * shine / 6; return Math.abs(x) < hw && k * (1 - Math.abs(x) / (w * 0.6)) > B4[(q & 3) * 4 + (i & 3)] ? hex(k > 0.6 ? '#8ff5da' : '#3bb498') : null; })), cx - w / 2, y);
        if (sink < 1) { const x = cx - 36, clip = c => { c.save(); c.beginPath(); c.rect(0, 0, W, sink > 0 ? rim : H); c.clip(); }; clip(e); e.globalCompositeOperation = 'destination-out'; put(e, b.color, x, Y); e.globalCompositeOperation = 'source-over'; put(e, b.glow, x, Y); e.restore(); clip(g); put(g, b.color, x, Y); g.restore(); } cue(S, 'turn', 1, () => sfx('shrine')); const beat = Math.floor(t * 2.5); if (t > 1.5 && t < 5 && beat !== S.last) { S.last = beat; sfx('step'); }
        const X = -Math.round((t * 6 + 30) % W); if (t < 7) g.drawImage(S.mist, 0, 0, S.mist.width, 30, X, gy - 12 + Math.round(at(t, 2, 7) * 8), S.mist.width, 30);
        // and somebody comes to look at the empty place
        const qx = Math.round(W * 0.2 + 12), qy = Math.round(gy - 40 + H * -0.01 - 10), f = out(at(t, 5.4, 7)); if (f > 0) put(g, crow(f < 1 ? Math.floor(t * 8) & 1 : t > 8.2 && t < 9.4 ? 3 : 2), MD.lerp(-24, qx, f), MD.lerp(gy * 0.3, qy, f) - Math.sin(f * PI) * 14); motes(S, S.p, dt * (glow > 0 ? 1 : 0), '#8ff5da', cx, y + h * 0.7, w * 0.34, 12); dust(S, S.p, dt); title(S, 6.6, 7.7);
      },
      lamps: S => [[(S.W >> 1) - 22, Math.min(S.lampY || S.H, S.gy + S.H * 0.05 + 70), 80, S.t > 1 ? TEAL : AMBER, 0.8 * (S.glow == null ? 1 : S.glow) * (1 - at(S.t, 3.6, 5))], [S.W >> 1, S.gy - 10, Math.max(S.W, S.H) * 0.5, [255, 206, 140], 0.35 * at(S.t, 1, 7)]]
    },

    /* --- what it came to. Scrolls by itself, a click goes on to the next line of it --- */
    roll: {
      dur: 60, amb: [0.13, 0.12, 0.18], say: [],
      init(S) {
        const { W, H } = S, F = MD.PixelFont, k = S.css >= 1.5 ? 1 : 2, room = Math.floor((W - 24) / k), A = S.A = H - 80; S.p = []; S.earth = earth(W, 560, 91); S.soil = ground(512, 16, 72); S.list = [];
        /* rows of words: [text, colour, face, scale] */
        const words = (rows, max) => { const l = []; let h = 0, w = 0; for (const [t, c, f, z] of rows) { if (!t) { h += 4 * k; continue; } let q = (z || 1) * k; if (q > k && Math.max(...t.split(' ').map(x => F.width(x, f))) * q > max * k) q = k; for (const s of F.wrap(t, f, Math.floor(max * k / q) - 1)) { l.push([s, c, f, q, h]); w = Math.max(w, F.width(s, f) * q); h += (f === 'tall' ? 14 : 10) * q; } h += k; } return { l, h, w: w + 2 * k }; };
        const add = (rows, o) => { o = o || {}; const pic = o.pic, side = pic && W / k > 250, t = words(rows, side ? Math.min(210, room - Math.ceil(pic.w / k) - 12) : Math.min(260, room)), w = side ? pic.w + 12 + t.w : Math.max(t.w, pic ? pic.w : 0), h = side ? Math.max(pic.h, t.h) : t.h + (pic ? pic.h + 6 : 0);
          const c = layer(w, h + 2, g => { const x0 = side ? pic.w + 12 : 0, y0 = side ? Math.round((h - t.h) / 2) : pic ? pic.h + 6 : 0, tw = side ? t.w : w; for (const [s, col, f, q, y] of t.l) for (const [dy, cc] of [[1, '#0e080b'], [0, col]]) F.write(s, f, 0, 0, (i, j) => px(g, cc, x0 + (side ? 0 : Math.round((tw - F.width(s, f) * q) / 2)) + i * q, y0 + y + (j + dy) * q, q, q)); }); S.list.push({ c, h: h + (o.gap == null ? 26 : o.gap), last: o.last, pic: pic && { id: pic.id, max: pic.max, x: side ? 0 : Math.round((w - pic.w) / 2), y: side ? Math.round((h - pic.h) / 2) : 0 } }); };
        const who = (id, max) => { const m = girth(id, max); return m && { id, max, w: m.w, h: m.h }; }, DIM = '#b39d93', BONE = '#efe3cf', C = MD.Cutscene.career(); for (const b of C) add(b.rows.map(([t, how]) => how === 'big' ? [t, b.color || '#fff6e4', 'tall', 2] : how === 'name' ? [t, b.color || '#fff6e4', 'tall', 1] : [t, how === 'dim' ? DIM : BONE, 'small', 1]), { pic: b.who ? who(b.who, Math.min(110, A * 0.62)) : null, gap: b.gap, last: b.last });
        let y = 0; for (const b of S.list) { b.y = y; y += b.h; } const end = S.list[S.list.length - 1]; S.text = C.map(b => b.rows.map(r => r[0]).join('. ')).join(' ');
        if (S.calm) { let page = 0, top = 0; for (const b of S.list) { if (b.last || b.y + b.c.height - top > A - 12) { page++; top = b.y; } b.page = page; b.at = b.y - top; } S.pages = page + 1; S.each = 6; S.dur = S.pages * S.each; const use = []; for (const b of S.list) use[b.page] = b.at + b.c.height; for (const b of S.list) b.at += Math.round((A - use[b.page]) / 2); }
        else { S.far = A + end.y + end.c.height / 2 - A / 2; S.v = Math.max(24, S.far / 88); S.dur = S.far / S.v + 6; }
        S.mask = Uint8Array.from({ length: W * (A + 6) }, (_, i) => (B4[((i / W | 0) & 3) * 4 + (i % W & 3)] > Math.min(i / W | 0, A + 6 - (i / W | 0)) / 18 ? 1 : 0)); S.well = fill(90, 18, (x, y) => { const a = (x - 45) / 45, b = (y - 9) / 9, d = Math.hypot(a, b); return d < 0.84 && b > -0.35 && (b + 0.5) * 0.7 * (1 - Math.abs(a) * 0.6) > B4[(y & 3) * 4 + (x & 3)] ? hex(b > 0.3 ? '#8ff5da' : '#3bb498') : null; });
        const r = MD.rng(8); S.road = Array.from({ length: Math.ceil(S.dur * 22 / 74) + 2 }, (_, i) => [W * 0.55 + i * 74 + r.int(-14, 14), r.int(0, 9)]).filter(q => q[0] < W * 0.27 - 90 + (S.dur - 6) * 22 || q[0] > W * 0.27 + 170 + (S.dur - 6) * 22);
      },
      draw(S, dt) {
        const { g, e, W, H, t, A, calm } = S, up = calm ? 0 : Math.min(S.far, S.v * t), stop = S.dur - 6, walk = Math.min(t, stop) * 22, gy = H - 14, wx = Math.round(W * 0.27), off = Math.round(up * 0.5) % 560; for (let y = -off; y < H; y += 560) g.drawImage(S.earth, 0, y);
        // the creatures are painted one a frame, whoever is next on the screen first: all of them at once would hold the picture for half a second
        const low = calm ? Math.min(S.pages - 1, Math.floor(t / S.each)) : up, due = S.list.find(b => b.pic && (calm ? b.page >= low : A + b.y + b.c.height > up)) || S.list.find(b => b.pic);
        if (due) { const p = due.pic, s = beast(p.id, p.max), q = due.c.getContext('2d'); due.pic = null; if (s) { q.drawImage(s.color, p.x, p.y); q.drawImage(s.glow, p.x, p.y); } }
        e.save(); e.beginPath(); e.rect(0, 0, W, A + 6); e.clip(); for (const b of S.list) { if (calm && b.page !== Math.min(S.pages - 1, Math.floor(t / S.each))) continue; const y = calm ? b.at : Math.round(A + b.y - up); if (y < A + 8 && y + b.c.height > 0) e.drawImage(b.c, Math.round((W - b.c.width) / 2), y); } e.restore();
        // the road, and somebody on it
        const roof = wave(5, 18), a = calm ? 0 : walk; for (let x = 0; x < W; x++) { const y = Math.round(H - 74 + roof(x + a) * 2); px(g, '#1a1016', x, y, 1, H - y); px(g, '#6a4a38', x, y - 1, 1, 2); } for (const q of S.road) { const x = Math.round(q[0] - a), z = q[1]; if (x < -130 || x > W + 10) continue; if (z < 4) put(g, stone(0), x, gy - 46, z & 1); else if (z < 6) put(g, small(), x, gy - 28); else if (z === 6) actor(S, lantern('teal'), x, gy - 26); else if (z === 7) put(g, skull(), x, gy - 16); else if (z === 8) put(g, thigh(), x, gy - 9); else actor(S, coffin(''), x, gy - 41); }
        const X = wx + 62 + Math.round(22 * stop - a); if (X < W + 90) { S.px = X + 45; } else S.px = -999;
        g.drawImage(S.soil, -Math.round(a % 512), gy); g.drawImage(S.soil, 512 - Math.round(a % 512), gy); if (X < W + 90) { put(g, pit(S, 90, 18), X, gy - 4); put(e, S.well, X, gy - 4); for (let i = 0; i < 4; i++) px(g, '#8f6542', X + 38, gy - 18 + i * 6, 15, 2); for (const s of [0, 1]) px(g, '#c0935f', X + 36 + s * 16, gy - 24, 3, 30); } const still = calm || t > stop; actor(S, walker(still ? 1 : Math.floor(t * 5) & 3), wx - 30, gy - 61); S.wx = wx + 16; if (!still) { const s = Math.floor(t * 2.5); if (s !== S.last) { S.last = s; } } cue(S, 'end', S.dur - 6.4, () => sfx('toll')); motes(S, S.p, dt, '#8ff5da', S.px, gy, 30, S.px > 0 ? 8 : 0); dust(S, S.p, dt);
      },
      lamps: S => [[S.wx || 0, S.H - 34, 92 + Math.sin(S.t * 9) * 3, AMBER, 1.3], [S.px || -999, S.H - 12, 70, TEAL, 1.2]],
      /* one line further on, or false when there is none */
      jump(S) { if (S.calm) { const p = Math.floor(S.t / S.each) + 1; if (p >= S.pages) return false; S.t = p * S.each; return true; } const up = S.v * S.t, b = S.list.find(q => S.A + q.y - up > S.A * 0.45); if (!b) return S.t < S.dur - 6 ? (S.t = S.dur - 6, true) : false; S.t = Math.min(S.dur - 6, (S.A + b.y - S.A * 0.3) / S.v); return true; }
    }
  };
  /* the first two pictures of the game again, to the pixel. Only it is somebody else now, and the knock is you */
  SHOTS.again = Object.assign({}, SHOTS.work, {
    dur: 6.2, say: [[0.3, 'Far above, a man dug graves for a living. It was quiet work, and nobody complained.']], init(S) { SHOTS.work.init(S); S.halt = 4.9; },
    draw(S, dt) { SHOTS.work.draw(S, dt); const { t, W, H, gy, e } = S, x = (W >> 1) + 8, y = Math.round(gy + H * 0.2); [4.3, 4.75, 5.2].forEach((h, i) => { cue(S, 'far' + i, h, () => { sfx('step'); spray(S, S.p, 7, x, y - 4, { w: 40, x0: -8, x1: 8, y0: -34, y1: -12, t: 0.7, floor: y - 2 }); }); if (t > h && t < h + 0.7) { e.save(); e.beginPath(); e.rect(0, 0, W, y + 1); e.clip(); ring(e, x, y, (t - h) * 60 + 8, TEAL, 3 - (t - h) * 4); e.restore(); } }); }
  });
  SHOTS.back = Object.assign({}, SHOTS.knock, { say: [[0.3, 'Six feet down, his spade hit something.'], [3, 'You knocked back.']] });
  C.SHOTS = SHOTS; C.kit = { yard, once, at, ease, px, put, actor, layer, cue, motes, dust, sfx, crypt, self, vacancy, TEAL, AMBER };      // for js/ui/note.js, which has a picture of its own in the ending
  C.SCENES = { intro: ['work', 'knock', 'hand', 'edge', 'down'], bury: ['lower', 'above', 'rise'], exhume: ['seek', 'lid', 'carve'], ending: ['hush', 'hoods', 'lie', 'rap', 'again', 'back', 'reach', 'dawn'], credits: ['roll'] };
  const SHORT = { bury: ['rise'], exhume: ['carve'], ending: ['reach', 'dawn'] };

  /* ================= what it all came to ================= */
  const BY = {
    undead: ['Older than you, and better at it.', 'You had buried this one yourself.', 'Nothing personal. It never is, with them.'], beast: ['It ate well that year.', 'Only wanted feeding. You obliged.', 'Good with children, apparently.'], construct: ['Did not notice.', 'Has been wiped down since.', 'Would do it again. It is all it does.'],
    heretic: ['Said it was for your own good.', 'Sent flowers. They were on fire.', 'Still has your boots.'], aberration: ['Saw you coming. It could hardly not.', 'Parts of you are still in there.', 'Best not described in company.'], demon: ['Billed you for it.', 'Speaks of you often, and loudly.', 'Had it in writing.'],
    boss: ['Did not get up for it.', 'Never learned your name.', 'Remembers the noise, not the face.'], trap: ['It was a floor. It won.'], sunrise: ['Came up every single time.'], other: ['Nobody got a good look at it.']
  };
  const JOBS = { gravedigger: 'Steady work. Some of it was your own.', hedgeknight: 'Excellent posture, right to the end.', cutpurse: 'Stole from the dead, who noticed.', ashwitch: 'Set fire to things. Some of them on purpose.', bonecaller: 'Good with people, once they were quiet.', flagellant: 'Nobody had asked you to.', lamplighter: 'Saw exactly what was about to happen.', tollkeeper: 'Everybody paid. You paid most often.', pallbearer: 'Never dropped anybody by accident.', embalmer: 'You look very well, considering.', resurrectionist: 'Sold people. Good ones, in one piece.', understudy: 'Went on every night. You were always ill.' };
  const PAST = { doorman: 'You were on the list after all.', tailor: 'The sleeves never did fit.', choir: 'Resting their voice.', surveyor: 'Correctly marked on his own plans.', landlady: 'Moved out. No notice given.', bottom: 'It was for you.' };
  /* the blocks of the credits: { rows: [[text, 'dim' | 'big' | 'name' | '']], color, who: creature to show, gap, last } */
  C.career = function () {
    const s = MD.Meta.save, D = MD.DATA, c = s.counters || {}, t = s.totals || {}, x = s.exh || {}, end = s.end || {}, f = n => ((n = Math.floor(n || 0)) < 1e6 ? n.toLocaleString('en-US') : MD.fmt(n)), out = [], times = n => (n === 1 ? 'Once' : n === 2 ? 'Twice' : f(n) + ' times'), one = (label, big, line, o) => out.push(Object.assign({ rows: [[label, 'dim'], [big, 'big'], [line, '']] }, o)), head = (a, b) => out.push({ rows: [[a, 'name'], [b, 'dim']], color: '#63d3b4', gap: 18 });
    const runs = Math.max(s.runs || 0, c.runs || 0), deaths = c.deaths || 0, home = runs - deaths, hours = (t.time || 0) / 3600, deep = s.maxFloorEver || 0; out.push({ rows: [['Marrowdeep', 'big'], [(MD.Name && MD.Name.text() || 'One gravedigger') + ', in order of disappearance', 'dim']], color: '#efe3cf', gap: 34 });
    one('Time underground', hours >= 1 ? f(Math.floor(hours)) + (hours < 2 ? ' hour' : ' hours') : MD.fmtTime(t.time || 0), 'None of it was paid.'); if (runs) one('You went down', times(runs), home > 0 ? 'You came back up on your own feet ' + (home === 1 ? 'once.' : home === 2 ? 'twice.' : f(home) + ' times.') : 'You never once came back up on your own feet.');
    if (deaths) one('You died', times(deaths), 'You got no better at it, only quicker.');
    let by = Object.keys(c).filter(k => /^by_/.test(k) && c[k] > 0).map(k => [k.slice(3), c[k]]); if (!by.length) { const m = {}; for (const h of s.history || []) if (typeof h.by === 'string') m[h.by] = (m[h.by] || 0) + 1; by = Object.entries(m); } by.sort((a, b) => b[1] - a[1]); by = by.slice(0, 5); const used = {};
    if (by.length) { head('Mostly of', 'In order of enthusiasm'); for (const [id, n] of by) { const e = D.enemies[id], q = e ? (e.boss ? 'boss' : e.family) : BY[id] ? id : 'other', l = BY[q] || BY.other, i = used[q] = (used[q] || 0) + 1; out.push({ rows: [[e ? e.name : id === 'trap' ? 'A trap' : id === 'sunrise' ? 'The sunrise' : 'Something in the dark', 'name'], [times(n), 'dim'], [l[(i - 1) % l.length], '']], who: e ? id : null }); } }
    if (t.kills) one('You put down', f(t.kills), 'Most of them had been put down before.'); if (s.burials) one('You were buried', times(s.burials), 'In the same coat.'); if (x.level || c.exhumations) one('And dug up again', times(c.exhumations || x.level), 'By people who should have known better.');
    const E = MD.Exhume && MD.Exhume.epitaph || {}, cut = (x.carved || []).filter(i => E[i]); if (cut.length) { head('Carved on your stone', cut.length > 6 ? 'They had to use the back' : 'There was room for more'); out.push({ rows: cut.map(i => ['“' + E[i].name + '”', '']) }); }
    if (deep) one('Deepest floor', f(deep), deep >= 200 ? 'There was a bottom. You went and checked.' : 'It went on without you.'); if (t.marrow) one('Marrow raised', f(t.marrow), 'It is best not to ask whose.', { color: '#f3d9b8' }); if (t.gold) one('Gold', f(t.gold), 'You could not take it with you. You did try.', { color: '#d9b25f' });
    const best = (s.items || []).slice().sort((a, b) => b.rarity - a.rarity || b.ilvl - a.ilvl)[0]; if (best && best.rarity > 0) out.push({ rows: [['Best find', 'dim'], [MD.Items.name(best), 'name'], ['Its last owner had no further use for it.', '']], color: (MD.RARITIES[best.rarity] || MD.RARITIES[0]).color });
    const past = (end.bolts || []).slice(), L = MD.DATA.endgame && MD.DATA.endgame.landings || []; if (past.length) { head('Doors you were let through', 'Eventually'); for (const l of L) if (past.includes(l.id) && D.enemies[l.who]) out.push({ rows: [[D.enemies[l.who].name, 'name'], [l.last ? 'floor ' + l.floor + ', from the inside' : 'floor ' + l.floor, 'dim'], [PAST[l.id] || '', '']], who: l.who }); }
    const jobs = Object.keys(s.vocs || {}).filter(i => D.vocations[i] && (s.vocs[i].l > 0 || i === s.voc)).sort((a, b) => s.vocs[b].l - s.vocs[a].l); if (jobs.length) { head('Employed as', 'References on request'); for (const i of jobs) out.push({ rows: [[D.vocations[i].name, 'name'], ['level ' + f(s.vocs[i].l), 'dim'], [JOBS[i] || '', '']], gap: 14 }); out[out.length - 1].gap = 34; }
    const slow = MD.Snail && MD.Snail.credit(); if (slow) out.push({ rows: slow });
    out.push({ rows: [['Any resemblance to persons living or dead is because you buried them.', 'dim']], gap: 60 }, { rows: [['The end.', 'big'], ['', ''], ['The hole is still there, if you want it.', '']], color: '#efe3cf', last: true }); return out;
  };

  /* ================= the stage ================= */
  const FPS = 24, IN = 0.45; let now = null;
  function size(P) {
    const r = P.box.getBoundingClientRect(), d = root.devicePixelRatio || 1, w = Math.max(80, Math.round(r.width * d)), h = Math.max(80, Math.round(r.height * d)), n = Math.max(1, Math.floor(Math.min(w / (w < h ? 200 : 300), h / 176))), key = w + 'x' + h; if (P.key === key) return false;
    P.key = key; P.css = n / d; P.W = Math.ceil(w / n); P.H = Math.ceil(h / n); P.c.width = P.W; P.c.height = P.H; P.c.style.width = P.W * n / d + 'px'; P.c.style.height = P.H * n / d + 'px'; P.gc = K.cv(P.W, P.H); P.ec = K.cv(P.W, P.H); return true;
  }
  function begin(P) {
    const id = P.list[P.i], q = SHOTS[id], S = P.S = { W: P.W, H: P.H, css: P.css, t: 0, did: {}, r: MD.rng(P.i * 91 + 7), calm: P.calm, g: P.gc.getContext('2d', { willReadFrequently: true }), e: P.ec.getContext('2d', { willReadFrequently: true }) }; for (const x of [S.g, S.e]) x.imageSmoothingEnabled = false; P.q = q; q.init(S); P.dur = S.dur || q.dur; P.said = -1; say(P); if (S.text && !q.say.length) { P.words.className = 'vh'; P.words.textContent = S.text; }
  }
  function say(P) { let i = -1; P.q.say.forEach((s, k) => { if (P.S.t >= s[0]) i = k; }); if (i !== P.said) { P.said = i; P.words.textContent = i < 0 ? '' : P.q.say[i][1]; P.words.classList.remove('in', 'vh'); if (i >= 0) { void P.words.offsetWidth; P.words.classList.add('in'); } } }
  /* light what was painted, in seven steps, then lay what shines over it */
  function light(P, fade) {
    const { S, q, W, H } = P, a = S.g.getImageData(0, 0, W, H), e = S.e.getImageData(0, 0, W, H).data, D = a.data, L = q.lamps(S).filter(l => l[4] > 0 && l[2] > 1), am = typeof q.amb === 'function' ? q.amb(S) : q.amb;
    /* it comes and goes in one of the ways of js/gfx/wipes.js: another for the start and for the end of every picture */
    const on = fade < 1 && MD.Wipes && !P.calm, back = S.t < P.dur / 2, m = on ? (S.wipe && S.wipe.back === back ? S.wipe : (S.wipe = Object.assign(MD.Wipes.next(W, H, back), { back }))) : null, R = m && m.rim;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
      const b = B4[(y & 3) * 4 + (x & 3)], gone = m ? MD.Wipes.at(m, i, 1 - fade) : fade < 1 && fade <= b ? 1 : 0; if (gone === 2) { D[i] = R[0] * 255; D[i + 1] = R[1] * 255; D[i + 2] = R[2] * 255; D[i + 3] = 255; continue; } if (gone) { D[i] = 10; D[i + 1] = 6; D[i + 2] = 9; D[i + 3] = 255; continue; } if (e[i + 3] > 127 && !(S.mask && S.mask[i >> 2])) { D[i] = e[i]; D[i + 1] = e[i + 1]; D[i + 2] = e[i + 2]; D[i + 3] = 255; continue; }
      let r = am[0], g = am[1], l = am[2]; for (const m of L) { const dx = x - m[0], dy = y - m[1], d2 = dx * dx + dy * dy, R = m[2]; if (d2 > R * R) continue; let f = 1 - Math.sqrt(d2) / R; f = Math.floor(f * f * 7 + b * 0.9) / 7 * m[4]; r += f * m[3][0] / 255; g += f * m[3][1] / 255; l += f * m[3][2] / 255; }
      D[i] *= r; D[i + 1] *= g; D[i + 2] *= l; D[i + 3] = 255;
    }
    P.x.putImageData(a, 0, 0);
  }
  function tick(ts) {
    const P = now; if (!P) return; P.raf = requestAnimationFrame(tick); let dt = Math.min(0.1, (ts - P.at) / 1000); if (dt < 1 / FPS - 0.004) return; P.at = ts; const t0 = performance.now();
    try {
      if (size(P)) { const t = P.S ? P.S.t : 0; begin(P); P.S.t = t; } const S = P.S; if (P.fast) dt *= P.fast; S.t += dt; say(P); S.g.setTransform(1, 0, 0, 1, 0, 0); S.g.fillStyle = '#0a0609'; S.g.fillRect(0, 0, P.W, P.H); S.e.clearRect(0, 0, P.W, P.H); P.q.draw(S, dt); light(P, Math.min(S.t / IN, (P.dur - S.t) / IN, 1)); P.ms = (P.ms || 0) + performance.now() - t0; P.n = (P.n || 0) + 1; if (S.t >= P.dur) next(true);
    } catch (e) { console.error(e); C.skip(); }        // a picture that will not draw must never keep anybody out of the hole
  }
  const next = over => { const P = now; if (!P || !P.gc) return; if (over !== true && P.S && P.q && P.q.jump && P.q.jump(P.S)) return; if (++P.i >= P.list.length) return C.skip(); P.q = null; begin(P); };
  /* he has had enough of it. Only the note he was buried with is shown first, once: it has waited longer than he has (js/note.js) */
  function leave() { const P = now, i = P ? P.list.indexOf('note') : -1; if (i >= 0 && i >= P.i && MD.Note.due()) { if (i > P.i) { P.i = i; if (!P.gc) return; P.q = null; begin(P); } if (P.q && P.q.jump(P.S)) return; } C.skip(); }
  /* ends it, wherever it is */
  let cut = -1e9;                                         // when the last one ended: another straight after it does not fade in over the game
  C.skip = function (how) { const P = now; if (!P) return; now = null; cut = performance.now(); C.playing = null; cancelAnimationFrame(P.raf); document.removeEventListener('keydown', P.keys, true); P.el.remove(); memo.clear(); if (P.back && P.back.isConnected && P.back.focus) P.back.focus({ preventScroll: true }); if (P.then) P.then(how === 'away' ? how : '', Math.min(P.i, P.list.length - 1)); };
  C.next = next; C.shot = () => now && now.list[now.i]; C.hurry = k => { if (now) now.fast = k; }; C.time = () => now && now.S ? now.S.t : 0; C.cost = () => now ? (now.ms / Math.max(1, now.n)).toFixed(1) + ' ms' : '';        // for the tests
  C.at = (i, t) => { const P = now; if (!P) return; size(P); P.i = i; begin(P); const S = P.S; while (S.t < t) { S.t += 0.05; say(P); S.g.setTransform(1, 0, 0, 1, 0, 0); S.e.clearRect(0, 0, P.W, P.H); P.q.draw(S, 0.05); S.g.getImageData(0, 0, 1, 1); S.e.getImageData(0, 0, 1, 1); } };      // for the tests
  C.play = function (id, then, short, start) {
    while (now) { const t = now.then; now.then = null; C.skip(); if (t) t(''); } let list = short && SHORT[id] || C.SCENES[id]; if (id === 'ending' && MD.NoteUI) list = MD.NoteUI.into(list, short); if (!list || document.hidden) { if (then) then(list ? 'away' : '', start || 0); return; }
    const el = document.createElement('div'); el.id = 'scene'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'A short scene'); el.innerHTML = '<div class="sc-box"><canvas aria-hidden="true"></canvas></div><div class="sc-say"><p aria-live="polite"></p><button type="button" class="btn small">Skip</button></div>'; document.body.append(el);
    const c = el.querySelector('canvas'), P = now = { id, list, i: clamp(start | 0, 0, list.length - 1), then, el, c, x: c.getContext('2d'), box: el.querySelector('.sc-box'), words: el.querySelector('p'), at: performance.now(), back: document.activeElement, calm: !!MD.Meta.save.prefs.reducedMotion || matchMedia('(prefers-reduced-motion:reduce)').matches }; C.playing = id; if (performance.now() - cut < 80) el.style.animation = 'none'; if (id === 'credits') { el.setAttribute('aria-label', 'Credits'); el.querySelector('.sc-say').style.cssText = 'position:absolute;right:0;top:0;min-height:0;padding:12px;border:0;background:none;display:block'; }
    const b = el.querySelector('button'); b.onclick = e => { e.stopPropagation(); leave(); }; el.focus({ preventScroll: true }); const from = performance.now(); el.onclick = () => { if (performance.now() - from > 350) next(); };
    P.keys = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); return b.focus(); } e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); if (!e.repeat) leave(); } else if (/^(Enter| |ArrowRight)$/.test(e.key)) { e.preventDefault(); if (!e.repeat) next(); } }; document.addEventListener('keydown', P.keys, true); P.raf = requestAnimationFrame(tick);
  };
  C.credits = then => C.play('credits', then);
  /* once in full, after that only the end of it. The save remembers */
  C.once = function (id, then) { const k = 'cut-' + id, s = MD.Meta.save.seenTips, had = !!s[k]; s[k] = 1; MD.Meta.persist(); if (had && !SHORT[id]) { if (then) then(); return; } C.play(id, then, had); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) C.skip('away'); });       // nobody is watching: get on with it
})(window);
