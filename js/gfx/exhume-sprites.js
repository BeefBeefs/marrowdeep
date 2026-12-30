/* Marrowdeep enemies, the two places above ground: 14 The Sleeping Parish and 15 The Museum (js/data/exhume.js).
   One function(p, pose) per enemy, three poses each, painted with the brushes of sprites-e.js. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit; if (!K || !K.brush) return;
  const { FLAT, CLIP, opt, tex, mottle, strokes, polys, dots, rects, teeth, shag, hem, flame, hand, joint, def, skull, ring, DARK, HOLE, BONE, PI } = K.brush;
  const GOLD = '#d8aa48', BRASS = '#c8923e', IRON = '#5d5b66', STEEL = '#98a0b0', PAPER = '#efe3cf', SKIN = '#c99a7c', PALE = '#cfc4bc', STRAW = '#d8b45a', WOOD = '#7a5436';
  const wood = (x, y) => tex(61)(x, y >> 3) * 0.6, woodH = (x, y) => tex(61)(x >> 3, y) * 0.6, cloth = (s, a) => mottle(s, 2, a == null ? 0.4 : a);
  const lantern = (p, x, y, s, c, on) => { p.with({ x, y, sx: s, sy: s }, () => { ring(p, 0, -11, 3, 3, 1.4, IRON); p.poly([[-6, -6], [6, -6], [3, -10], [-3, -10]], IRON, { bevel: 2 }); p.rect(-5, -6, 10, 14, '#ffdf9a', { bevel: 2 }); p.glowPath(c, g => g.rect(-4, -4, 8, 10)); p.glow(0, 1, 2.4 * on, '#fff2c8', 17 * on); for (const k of [-5.4, 4.4]) p.rect(k, -6, 1.4, 14, IRON, FLAT); p.rect(-6.4, 7, 12.8, 3, IRON, { bevel: 1 }); }); };

  /* =====================================================================================
     14. The Sleeping Parish
     ===================================================================================== */
  /* everybody's dog: ribs, manners, and somebody's femur */
  function dog(p, o) {
    const c = '#8a6a4e', d = '#5a4236', lt = '#c8ac88', n = mottle(71, 2, 0.6), b = o.b, H = { x: o.hx, y: o.hy + b, ox: 40, oy: 30, rot: o.r, sx: o.s, sy: o.s };
    p.tube([[78, 38 + b], [90, 28], [95 + o.t * 0.4, 16], [92 + o.t, 6]], 3.4, 2, d, { bevel: 2, tex: n });
    // back end, sitting on nothing in particular
    for (const [x, k] of [[84, 0.3], [70, 0.12]]) joint(p, [x - 4, 48 + b], [x + 4, 60], [x, 76], 8, 4, 3, c, { bevel: 4, dark: k, tex: n });
    for (const x of [84, 70]) p.ellipse(x - 2, 76, 5.4, 3, d, { bevel: 2 });
    p.blob([[36, 32 + b], [56, 25 + b], [78, 29 + b], [88, 42 + b], [80, 56 + b], [58, 56 + b], [38, 58 + b]], c, { bevel: 10, tex: n }); shag(p, 62, 29 + b, 22, 5, 11, 0.5, d, { bevel: 3, tex: n }, 4);
    strokes(p, [[[58, 36 + b], [55, 46 + b], [58, 54 + b]], [[66, 35 + b], [64, 45 + b], [66, 53 + b]], [[73, 36 + b], [72, 45 + b], [73, 51 + b]]], 1.6, d);
    // front legs and a chest that has been through hedges
    for (const [x, u, k] of [[56, o.f2, 0.18], [30, o.f1, 0]]) { joint(p, [x, 50 + b], [x + (x > 40 ? 3 : -3), 62 + b * 0.5 - u], [x + (x > 40 ? 1 : -2) - u * 0.6, 75 - u], 7.4, 4, 3.4, c, { bevel: 4, dark: k, tex: n }); p.ellipse(x - 2 - u * 0.6, 76 - u, 6, 3.4, lt, { bevel: 2, dark: k }); strokes(p, [[[x - 4 - u * 0.6, 75 - u], [x - 5 - u * 0.6, 78 - u]], [[x - u * 0.6, 75 - u], [x - u * 0.6, 78 - u]]], 1, d); }
    shag(p, 43, 46 + b, 15, 14, 11, 0.22, lt, { bevel: 7, tex: n }, 8);
    // collar with somebody else's name on it
    p.tube([[29, 37 + b], [42, 43 + b], [55, 37 + b]], 2.4, 2.4, '#a3302c', { bevel: 2 }); p.ellipse(42, 47 + b, 3.4, 3.6, GOLD, { bevel: 2, sheen: 1 });
    p.with(H, () => {
      p.poly([[22, 20], [14, 26 + o.ear], [13, 40 + o.ear], [23, 32]], d, { bevel: 4, tex: n }); p.poly([[56, 16], [64, 2 - o.ear], [68, 18], [59, 27]], d, { bevel: 4, tex: n }); p.poly([[59, 16], [63, 7 - o.ear], [65, 18], [60, 22]], '#a87468', { bevel: 2 });
      p.blob([[20, 24], [26, 13], [40, 9], [54, 13], [60, 24], [54, 36], [40, 40], [26, 36]], c, { bevel: 9, tex: n, light: 0.08 }); p.blob([[36, 10], [44, 10], [45, 24], [40, 30], [35, 24]], lt, opt(CLIP, { bevel: 3 }));
      if (o.j) { p.blob([[27, 38], [53, 38], [50, 46 + o.j], [40, 50 + o.j], [30, 46 + o.j]], c, { bevel: 4, dark: 0.2 }); p.blob([[29, 34], [51, 34], [48, 44 + o.j], [40, 47 + o.j], [32, 44 + o.j]], '#3a0f1c', FLAT); p.blob([[34, 41 + o.j * 0.6], [46, 41 + o.j * 0.6], [45, 47 + o.j], [40, 50 + o.j], [35, 47 + o.j]], '#d8686a', { bevel: 2, sheen: 1 }); teeth(p, [30, 45 + o.j], [40, 48 + o.j], [50, 45 + o.j], 6, -4.6, '#f4ead2', { fang: [0, 5] }); }
      p.blob([[27, 30], [33, 25], [40, 24], [47, 25], [53, 30], [53, 38], [46, 41], [40, 38], [34, 41], [27, 38]], lt, { bevel: 5, tex: n }); if (o.j) teeth(p, [29, 38], [40, 37], [51, 38], 8, 5.4, '#f4ead2', { fang: [1, 6], vary: 0.4 });
      p.blob([[34, 25], [40, 23], [46, 25], [43, 31], [37, 31]], '#201520', { bevel: 3, sheen: 1 }); dots(p, [[31, 35, 0.8], [34, 37, 0.8], [46, 37, 0.8], [49, 35, 0.8]], d);
      for (const s of [-1, 1]) { p.ellipse(40 + s * 11, 20, 4.4, 4, '#20141c', { bevel: 1 }); p.glow(40 + s * 11, 20.4, 2 * o.e, '#ffcf6a', 8); polys(p, [[[40 + s * 5, 16], [40 + s * 16, 12.6], [40 + s * 16, 15.6], [40 + s * 6, 19.4]]], d, { bevel: 1, tex: n }); }
      if (!o.j) { // the bone
        p.with({ rot: -0.1, ox: 40, oy: 39 }, () => { p.limb(20, 39, 60, 39, 3, 3, BONE, { bevel: 3 }); dots(p, [[19, 36.4, 3.6], [18, 41.4, 3.4], [61, 36.6, 3.6], [62, 41.4, 3.4]], BONE, { bevel: 3, edge: true }); }); teeth(p, [31, 36], [40, 35.4], [49, 36], 5, 4.4, '#f8f0dc', { fang: [0, 4] });
      }
    });
    if (o.j) strokes(p, [[[30, 54 + o.hy], [28, 62 + o.hy]], [[50, 55 + o.hy], [51, 65 + o.hy]]], 1.2, '#d8e8e8', { clip: false });
  }
  def('parish_dog', 104, 80, 0.66, dog, [{ b: 0, hx: 0, hy: 0, r: -0.05, s: 1, t: 0, ear: 0, j: 0, e: 1, f1: 0, f2: 0 }, { b: 1, hx: 0, hy: 1, r: 0.05, s: 1, t: 6, ear: 2, j: 0, e: 0.75, f1: 0, f2: 0 }, { b: -2, hx: -3, hy: 2, r: 0.06, s: 1.16, t: -5, ear: -3, j: 7, e: 1.4, f1: 11, f2: 3 }]);

  /* nightshirt, nightcap, candle. Has the look of somebody checking the stove */
  function sleeper(p, o) {
    const S = '#d8d8e4', sh = '#8a8cac', C = '#5a78b0', b = o.b, n = cloth(72, 0.3);
    for (const [x, k] of [[36, 0], [55, 0.15]]) { p.limb(x, 92, x + o.l * (x < 40 ? 1 : -1), 106, 4, 3.4, SKIN, { bevel: 3, dark: k }); p.blob([[x - 7 + o.l, 113], [x - 6 + o.l, 107], [x + 2 + o.l, 104], [x + 6 + o.l, 108], [x + 6 + o.l, 113]], '#a3404c', { bevel: 3, dark: k }); p.ellipse(x - 3 + o.l, 107, 3, 2.4, PAPER, { bevel: 2 }); }
    p.poly([[32, 44 + b], [46, 39 + b], [60, 44 + b], [65, 66], [71, 92], ...hem(71, 98, 20, 98, 7, 3, 7), [21, 92], [27, 66]], S, { bevel: 10, tex: n });
    strokes(p, [[[38, 58 + b], [31, 96]], [[46, 62 + b], [45, 98]], [[55, 58 + b], [62, 96]]], 2, sh); strokes(p, [[[34, 60 + b], [27, 90]], [[59, 62 + b], [66, 92]]], 1.2, '#f8f6ff'); p.line([[46, 46 + b], [46, 66 + b]], 1.4, sh); dots(p, [[46, 51, 1.3], [46, 58, 1.3], [46, 65, 1.3]].map(q => [q[0], q[1] + b, q[2]]), C); p.poly([[36, 42 + b], [46, 50 + b], [56, 42 + b], [46, 45 + b]], '#f4f2fc', { bevel: 2 });
    p.poly([[25, 76 + b], [38, 78 + b], [37, 88 + b], [24, 86 + b]], C, { bevel: 2, tex: n });
    // far arm, feeling for a door that is not there
    joint(p, [59, 50 + b], o.elR, o.haR, 7.4, 7, 7.6, S, { bevel: 6, dark: 0.12, tex: n }); hand(p, o.haR[0], o.haR[1], o.raR, 1.25, SKIN, { spread: o.open ? 1 : 0.6, claws: o.open ? '#f0e0c8' : null, clawLen: 2.4 });
    // candle arm
    joint(p, [33, 50 + b], o.elL, o.haL, 7.6, 7.2, 7.8, S, { bevel: 6, tex: n }); p.with({ x: o.haL[0], y: o.haL[1] }, () => { p.ellipse(0, -5, 11, 3.8, GOLD, { bevel: 2, sheen: 1 }); ring(p, 10, -3, 3.6, 3.6, 1.6, GOLD, { sheen: 1 }); p.rect(-3.2, -19, 6.4, 14, PAPER, { bevel: 2 }); p.limb(-3, -18, -4, -10, 1.4, 1, PAPER, { bevel: 1 }); p.line([[0, -19], [0, -21.6]], 1, DARK); flame(p, 0, -20, 4.6, o.fl, o.ln, null, o.open ? 17 : 21); }); hand(p, o.haL[0] - 2, o.haL[1] + 1, -0.3, 1.1, SKIN, { curl: 0.7, width: 2.8 });
    p.with({ x: o.hx, y: o.hy + b, ox: 46, oy: 40, rot: o.r }, () => {
      p.limb(46, 42, 46, 34, 5, 5, SKIN, { bevel: 3, dark: 0.2 });
      p.tube([[54, 11], [66, 9 + o.c * 0.3], [73, 20 + o.c * 0.6], [76 + o.c * 0.4, 35 + o.c]], 7, 2.6, C, { bevel: 5, tex: n }); shag(p, 76.5 + o.c * 0.4, 38 + o.c, 5, 5, 8, 0.3, PAPER, { bevel: 3 }, 3);
      p.blob([[32, 24], [35, 15], [46, 11], [57, 15], [60, 24], [57, 35], [50, 41 + o.j], [42, 41 + o.j], [35, 35]], SKIN, { bevel: 8, tex: mottle(73, 2, 0.3), light: 0.06 }); p.ellipse(31.6, 26, 2.8, 4, SKIN, { bevel: 2 }); p.ellipse(60.4, 26, 2.8, 4, SKIN, { bevel: 2, dark: 0.15 });
      p.blob([[30, 19], [33, 9], [46, 3], [58, 7], [62, 18], [46, 15]], C, { bevel: 6, tex: n }); strokes(p, [[[36, 9], [39, 15]], [[46, 4], [47, 14]], [[55, 7], [54, 15]]], 2, '#e8e4f4'); p.tube([[29, 20], [46, 15.6], [63, 20]], 3, 3, PAPER, { bevel: 2, tex: n });
      strokes(p, [[[35, 28], [38, 30.4], [42, 29]], [[50, 29], [54, 30.4], [57, 28]]], 1.4, '#8a5a50');
      for (const s of [-1, 1]) { if (o.open) { p.ellipse(46 + s * 7, 25, 4.8, 4.8, '#f8f4e4', { bevel: 2 }); p.glow(46 + s * 7, 25, 1.7, '#8ad0ff', 9); p.ellipse(46 + s * 7, 25, 0.9, 0.9, DARK, FLAT); } else { p.ellipse(46 + s * 7, 25, 4.4, 3.6, SKIN, { bevel: 3, light: 0.14 }); strokes(p, [[[46 + s * 7 - 4, 25.6], [46 + s * 7, 27.6], [46 + s * 7 + 4, 25.6]]], 1.4, '#3a2028'); } }
      p.blob([[43.6, 26], [48.4, 26], [50, 32], [46, 34], [42, 32]], SKIN, { bevel: 3, light: 0.1 }); p.poly([[35, 32], [40, 34], [46, 33.4], [52, 34], [57, 32], [54, 37], [46, 35.4], [38, 37]], '#b8a898', { bevel: 2, tex: n }); p.ellipse(46, 38.4 + o.j * 0.5, 2.6 + o.j * 0.5, 1.4 + o.j * 0.8, '#3a141c', FLAT); if (o.j > 2) teeth(p, [42, 36.6 + o.j * 0.1], [46, 36], [50, 36.6 + o.j * 0.1], 4, 2.6, PAPER, { blunt: 1 });
      if (!o.open) for (const [i, z] of [[63, 6, 1], [70, -1, 1.4]].entries()) p.with({ x: z[0], y: z[1] - o.z, sx: z[2], sy: z[2] }, () => p.part('#bcd0ff', g => { g.lineWidth = 1.5; g.moveTo(-3, -3); g.lineTo(3, -3); g.lineTo(-3, 3); g.lineTo(3, 3); g.stroke(); return 'stroked'; }, FLAT));
    });
  }
  def('parish_sleeper', 100, 122, 1.07, (p, o) => p.with({ x: 6, y: 8 }, () => sleeper(p, o)), [
    { b: 0, l: 0, elL: [21, 60], haL: [15, 60], elR: [70, 60], haR: [77, 62], raR: 0.2, fl: 13, ln: 1, hx: 0, hy: 0, r: 0.1, c: 0, j: 0, z: 0 }, { b: 1, l: -1, elL: [21, 61], haL: [15, 63], elR: [70, 61], haR: [78, 60], raR: 0, fl: 11, ln: -1.4, hx: 0, hy: 1, r: 0.18, c: 3, j: 1, z: 3 },
    { b: 2, l: 2, open: 1, elL: [18, 54], haL: [13, 45], elR: [72, 46], haR: [75, 29], raR: -1.3, fl: 17, ln: 3, hx: -1, hy: 3, r: -0.1, c: -5, j: 7, z: 0 }]);

  /* paid by the hour to shout it */
  function watchman(p, o) {
    const C = '#3e4c74', D = '#26304e', b = o.b, n = cloth(74, 0.4), F = '#c88872';
    // bill hook, behind, until it is wanted
    const bill = () => p.with({ x: o.haR[0], y: o.haR[1], rot: o.pr }, () => { p.limb(0, o.chop ? 28 : 44, 0, -58, 2, 2, WOOD, { bevel: 2, tex: wood }); p.poly([[-2, -54], [8, -62], [11, -76], [15, -60], [10, -48], [2, -44]], STEEL, { bevel: 2, sheen: 0.9 }); p.poly([[-2, -56], [-12, -60], [-2, -48]], STEEL, { bevel: 2, sheen: 0.8 }); p.poly([[-2, -62], [0, -80], [3, -62]], STEEL, { bevel: 1, sheen: 1 }); p.rect(-3.4, -48, 7, 5, BRASS, { bevel: 1, sheen: 0.8 }); }); if (!o.chop) bill();
    for (const s of [-1, 1]) p.blob([[54 + s * 5, 113], [54 + s * 5, 104], [54 + s * 16, 102], [54 + s * 22, 108], [54 + s * 22, 113]], '#2a2028', { bevel: 4, sheen: 0.5 });
    p.poly([[34, 48 + b], [54, 42 + b], [74, 48 + b], [82, 76], [84, 102], ...hem(84, 106, 24, 106, 7, 2, 4), [24, 102], [27, 76]], C, { bevel: 12, tex: n }); strokes(p, [[[54, 58 + b], [54, 106]], [[42, 74], [37, 104]], [[66, 74], [71, 104]]], 2, D); dots(p, [66, 76, 86].flatMap(y => [[49, y + b, 1.8], [59, y + b, 1.8]]), BRASS, { bevel: 1, sheen: 1 });
    p.line([[28, 78 + b], [81, 78 + b]], 5, '#4a3028', { clip: true }); p.rect(49, 75 + b, 11, 7, BRASS, { bevel: 2, sheen: 1 }); p.rect(52, 77 + b, 5, 3, DARK, FLAT);
    const armR = () => { joint(p, [75, 54 + b], o.elR, o.haR, 9, 7.4, 6.4, C, { bevel: 6, tex: n, dark: 0.16 }); if (o.chop) bill(); p.ellipse(o.haR[0], o.haR[1], 5.8, 5.6, F, { bevel: 4 }); strokes(p, [[[o.haR[0] - 4, o.haR[1] - 2], [o.haR[0] + 4, o.haR[1] - 2]], [[o.haR[0] - 4, o.haR[1] + 1.6], [o.haR[0] + 4, o.haR[1] + 1.6]]], 1, '#7a4038'); }; if (!o.chop) armR();
    // three capes, because of the weather and the wages
    for (const [w, y] of [[33, 70], [29, 62]]) p.blob([[54 - w, y + b], [54 - w * 0.6, 48 + b], [54, 42 + b], [54 + w * 0.6, 48 + b], [54 + w, y + b], [54 + w * 0.5, y + 4 + b], [54, y + 6 + b], [54 - w * 0.5, y + 4 + b]], C, { bevel: 7, tex: n, light: w < 30 ? 0.12 : 0 });
    p.blob([[35, 46 + b], [54, 40 + b], [73, 46 + b], [66, 55 + b], [54, 58 + b], [42, 55 + b]], '#a3302c', { bevel: 4, tex: n }); p.poly([[56, 54 + b], [64, 54 + b], [66, 72 + b], [58, 74 + b]], '#a3302c', { bevel: 3, tex: n }); if (o.chop) armR();
    joint(p, [33, 54 + b], o.elL, o.haL, 9.4, 7.6, 6.6, C, { bevel: 6, tex: n }); lantern(p, o.haL[0] + o.sw, o.haL[1] + 18, 1.3, '#ffb84a', o.on); p.ellipse(o.haL[0], o.haL[1], 5.8, 5.6, F, { bevel: 4 }); strokes(p, [[[o.haL[0] - 3, o.haL[1] - 4], [o.haL[0] - 3, o.haL[1] + 4]], [[o.haL[0] + 1, o.haL[1] - 4], [o.haL[0] + 1, o.haL[1] + 4]]], 1, '#7a4038');
    p.with({ x: o.hx, y: o.hy + b, ox: 54, oy: 42, rot: o.r }, () => {
      p.blob([[38, 28], [42, 17], [54, 14], [66, 17], [70, 28], [67, 39], [54, 47 + o.j * 0.6], [41, 39]], F, { bevel: 8, tex: mottle(75, 2, 0.35) }); for (const x of [38, 70]) p.ellipse(x, 29, 3, 4.6, F, { bevel: 2 });
      if (o.j) { p.blob([[45, 38], [63, 38], [61, 45 + o.j], [54, 48 + o.j], [47, 45 + o.j]], '#3a0f18', FLAT); teeth(p, [46, 38.6], [54, 38], [62, 38.6], 6, 3.4, '#e8dcb8', { blunt: 1, vary: 0.4 }); p.ellipse(54, 44 + o.j, 4.4, 2.4, '#b84a50', { bevel: 1 }); }
      // moustache that arrives first
      p.part('#d8ccc0', g => { g.moveTo(54, 33); g.bezierCurveTo(46, 31, 40, 34, 32, 42 - o.j); g.bezierCurveTo(42, 43, 50, 41, 54, 38); g.bezierCurveTo(58, 41, 66, 43, 76, 42 - o.j); g.bezierCurveTo(68, 34, 62, 31, 54, 33); }, { bevel: 4, tex: mottle(76, 1, 0.5) });
      p.ellipse(54, 31, 4.8, 4.4, '#d06858', { bevel: 3, sheen: 0.6 }); for (const s of [-1, 1]) { p.ellipse(54 + s * 8, 25, 4, 3.4, HOLE, { bevel: 1 }); p.glow(54 + s * 8, 25.4, 1.5 * o.e, '#ffe08a', 7); p.poly([[54 + s * 3, 23.6], [54 + s * 13, 18.6], [54 + s * 13.4, 21.6], [54 + s * 4, 25.6]], '#d8ccc0', { bevel: 1 }); }
      p.ellipse(54, 17, 30, 6.4, D, { bevel: 4, tex: n }); p.blob([[37, 17], [39, 4], [54, 0], [69, 4], [71, 17], [54, 20]], D, { bevel: 7, tex: n }); p.tube([[37, 15], [54, 19], [71, 15]], 2, 2, BRASS, { bevel: 1, sheen: 0.8 }); p.poly([[50, 8], [58, 8], [58, 14], [54, 18], [50, 14]], BRASS, { bevel: 2, sheen: 1 });
    });
  }
  def('parish_watchman', 118, 130, 1.22, (p, o) => p.with({ x: 6, y: 16 }, () => watchman(p, o)), [
    { b: 0, elL: [20, 66], haL: [16, 58], sw: 0, on: 1, elR: [88, 68], haR: [89, 72], pr: 0.04, hx: 0, hy: 0, r: 0, j: 0, e: 1 }, { b: 1, elL: [20, 67], haL: [16, 60], sw: 2, on: 0.88, elR: [88, 69], haR: [89, 74], pr: 0.07, hx: 0, hy: 1, r: -0.05, j: 0, e: 0.75 },
    { b: 2, chop: 1, elL: [15, 51], haL: [19, 33], sw: -2, on: 1.02, elR: [91, 66], haR: [78, 75], pr: -1.95, hx: -1, hy: 3, r: 0.08, j: 9, e: 1.4 }]);

  /* it was facing the other way a minute ago */
  function scarecrow(p, o) {
    const S = '#c0a070', C = '#5a4a62', b = o.b, n = cloth(77, 0.5), str = (x, y, a, k, l) => { const L = []; for (let i = 0; i < k; i++) { const u = a + (i / (k - 1) - 0.5) * 1.5, q = l * (0.7 + (i * 7 % 4) * 0.12); L.push([[x, y], [x + Math.cos(u) * q * 0.6, y + Math.sin(u) * q * 0.6 + 1], [x + Math.cos(u) * q, y + Math.sin(u) * q + 2]]); } strokes(p, L, 2.2, STRAW, { clip: false, bevel: 1, edge: true }); strokes(p, L.filter((_, i) => i % 2), 1, '#f4dc90', { clip: false }); };
    p.limb(56, 60, 56, 114, 3.2, 3.6, WOOD, { bevel: 3, tex: wood }); p.ellipse(56, 113, 13, 3.4, '#4a3a30', { bevel: 2, tex: n });
    // crossbar arms: they bend, which crossbars should not
    for (const [s, e, h, r] of [[1, o.elR, o.haR, o.raR], [-1, o.elL, o.haL, o.raL]]) { joint(p, [56 + s * 15, 46 + b], e, h, 7.4, 6.6, 6, C, { bevel: 5, tex: n, dark: s > 0 ? 0.15 : 0 }); p.poly([[h[0] - 6, h[1] - 6], [h[0] + 6, h[1] - 6], [h[0] + 6, h[1] + 6], [h[0] - 6, h[1] + 6]].map(q => [q[0], q[1]]), C, { bevel: 2, tex: n, dark: 0.2 }); str(h[0], h[1], r, 6, 18); const m = [(e[0] + h[0]) / 2, (e[1] + h[1]) / 2]; p.poly([[m[0] - 4, m[1] - 4], [m[0] + 4, m[1] - 3], [m[0] + 3, m[1] + 5], [m[0] - 4, m[1] + 4]], '#a3544a', { bevel: 1, tex: n }); }
    str(47, 92, 1.7, 6, 17); str(64, 92, 1.4, 6, 16);
    p.poly([[38, 43 + b], [56, 38 + b], [74, 43 + b], [77, 62], [80, 90], ...hem(80, 94, 33, 94, 6, 6, 3), [33, 90], [35, 62]], C, { bevel: 10, tex: n }); p.poly([[50, 42 + b], [62, 42 + b], [60, 92], [52, 92]], '#b0a080', opt(CLIP, { bevel: 3, tex: n })); strokes(p, [[[50, 46 + b], [51, 92]], [[62, 46 + b], [61, 92]], [[42, 60], [39, 90]], [[70, 60], [74, 90]]], 1.6, '#2e2438');
    p.poly([[37, 66], [48, 64], [49, 75], [38, 77]], '#7a8a58', { bevel: 1, tex: n }); strokes(p, [[[36, 68], [39, 68]], [[36, 72], [39, 72]], [[47, 67], [50, 67]], [[47, 72], [50, 72]]], 1, PAPER); str(55, 78, 0.4, 4, 10); p.line([[34, 82], [79, 82]], 3, '#a08050', { clip: true });
    str(56, 40 + b, 1.57, 8, 12); str(47, 40 + b, 2.6, 4, 10); str(65, 40 + b, 0.5, 4, 10);
    p.with({ x: o.hx, y: o.hy + b, ox: 56, oy: 40, rot: o.r }, () => {
      p.blob([[39, 24], [44, 11], [56, 8], [69, 11], [73, 24], [69, 36], [62, 41 + o.j], [50, 41 + o.j], [42, 36]], S, { bevel: 9, tex: (x, y) => ((x + y) % 3 === 0 ? -0.4 : 0) + n(x, y) * 0.5 }); p.tube([[45, 39 + o.j], [56, 42 + o.j], [67, 39 + o.j]], 2, 2, '#8a6a40', { bevel: 1 });
      // face: sewn shut, then sewn open
      for (const [x, k] of [[48, 1], [64, 0]]) { p.ellipse(x, 22, k ? 5.4 : 4.4, k ? 5.8 : 4.8, HOLE, { bevel: 1 }); p.glow(x, 22.4, (k ? 2.4 : 1.8) * o.e, '#ffa040', 9); } strokes(p, [[[44, 14], [52, 17]], [[69, 15], [61, 18]]], 1.6, '#4a3028'); p.poly([[56, 25], [59, 31], [53, 31]], '#7a5038', { bevel: 1 });
      p.blob([[44, 32], [50, 34], [56, 34.6], [63, 34], [69, 31], [66, 36 + o.j], [56, 39 + o.j * 1.1], [47, 36 + o.j]], '#2a0f18', FLAT); if (o.j > 2) { teeth(p, [45, 32.6], [56, 35.6], [68, 31.6], 9, 5, STRAW, { vary: 0.4 }); p.glow(56, 37 + o.j * 0.4, 1, '#ff8a30', 10); } strokes(p, [46, 50, 54, 58, 62, 66].map((x, i) => [[x, 30.4 + (i % 2)], [x + 0.6, 36 + o.j + (i % 2)]]), 1.1, '#4a3028');
      p.poly([[27, 16], [40, 10], [56, 9], [74, 10], [87, 17], [72, 19], [56, 17], [42, 19]], '#6a5438', { bevel: 3, tex: n }); p.poly([[41, 13], [45, -6], [52, -9], [66, -3], [72, 13], [56, 16]], '#6a5438', { bevel: 6, tex: n }); p.tube([[42, 11], [56, 14], [71, 11]], 2.4, 2.4, '#a3302c', { bevel: 1 }); str(66, -3, -0.7, 4, 8);
    });
    // his associate
    const c = o.crow; p.with({ x: c[0], y: c[1], rot: c[2] }, () => { if (o.fly) { p.poly([[2, 0], [-16, -14], [-26, -10], [-20, -4], [-22, 0], [-12, 2], [0, 7]], '#241c30', { bevel: 3, sheen: 0.5 }); p.poly([[4, 0], [14, -18], [24, -20], [22, -12], [25, -8], [16, -1], [6, 7]], '#241c30', { bevel: 3, sheen: 0.5 }); } p.blob([[-7, 2], [0, -6], [8, -4], [9, 5], [0, 10], [-8, 8]], '#2c2438', { bevel: 5, sheen: 0.5 }); if (!o.fly) { p.poly([[4, -2], [14, 10], [8, 9], [1, 4]], '#241c30', { bevel: 2, sheen: 0.6 }); p.poly([[7, 6], [18, 14], [10, 12]], '#241c30', { bevel: 1 }); } p.ellipse(-6, -6, 5, 4.8, '#2c2438', { bevel: 3, sheen: 0.6 }); p.poly([[-9, -8], [-18, -5 + (o.fly ? 3 : 0)], [-9, -3]], '#d8a040', { bevel: 1 }); if (o.fly) p.poly([[-10, -8], [-18, -10], [-9, -6]], '#d8a040', { bevel: 1 }); p.glow(-7, -7, 1, '#ff5040', 4); });
  }
  def('parish_scarecrow', 136, 130, 1.18, (p, o) => p.with({ x: 12, y: 15 }, () => scarecrow(p, o)), [
    { b: 0, elL: [24, 42], haL: [10, 47], raL: 2.6, elR: [88, 42], haR: [101, 47], raR: 0.5, hx: 0, hy: 0, r: 0.12, j: 0, e: 1, crow: [90, 30, 0] }, { b: 0, elL: [24, 43], haL: [10, 50], raL: 2.3, elR: [88, 43], haR: [101, 50], raR: 0.8, hx: 0, hy: 0, r: -0.1, j: 1, e: 0.7, crow: [90, 32, 0.2] },
    { b: 3, elL: [20, 34], haL: [15, 14], raL: -1.9, elR: [92, 34], haR: [98, 16], raR: -1.2, hx: 0, hy: 4, r: 0.05, j: 9, e: 1.5, fly: 1, crow: [88, 72, -0.3] }]);

  /* same tools, same hours, other direction */
  function snatcher(p, o) {
    const C = '#5c5a42', D = '#33322a', b = o.b, n = cloth(78, 0.45), F = '#b89a84', J = '#c2aa7c';
    // the sack, and the person in it, who had other plans
    p.blob([[60, 26 + b], [78, 14 + b], [98, 20 + b], [106, 44 + b], [102, 72 + b], [84, 80 + b], [66, 68 + b], [58, 46 + b]], J, { bevel: 14, tex: (x, y) => ((x + y) % 4 === 0 ? -0.35 : 0) + n(x, y) * 0.5 }); strokes(p, [[[70, 30 + b], [76, 52 + b], [70, 66 + b]], [[88, 24 + b], [92, 46 + b], [88, 72 + b]], [[62, 44 + b], [82, 50 + b], [104, 46 + b]]], 1.6, '#80683e'); p.poly([[82, 52 + b], [95, 50 + b], [96, 62 + b], [84, 64 + b]], '#9a7a8a', { bevel: 1, tex: n });
    for (const [x, y, r] of [[80, 14, -0.5 + o.k], [93, 17, 0.1 - o.k]]) p.with({ x, y: y + b, rot: r }, () => { p.limb(0, 2, 0, -9, 3.6, 3, PALE, { bevel: 3 }); p.blob([[-4, -8], [-4, -15], [0, -18], [5, -15], [4, -8]], PALE, { bevel: 3 }); dots(p, [[-3, -17.6, 1.5], [0, -19, 1.3], [3, -18, 1.1]], PALE, { bevel: 1, edge: true }); p.line([[2, -6], [8, -1]], 1, '#d8ccb0'); p.poly([[7, -2], [13, 0], [11, 5], [5, 3]], PAPER, { bevel: 1 }); });
    p.tube([[60, 40 + b], [52, 44 + b], [47, 51 + b]], 5, 4, J, { bevel: 3, tex: n });
    for (const [x, k] of [[35, 0], [57, 0.15]]) { p.poly([[x - 7, 84], [x + 7, 84], [x + 6, 106], [x - 6, 106]], '#4a3e3a', { bevel: 5, dark: k, tex: n }); p.blob([[x - 10, 114], [x - 9, 106], [x + 2, 103], [x + 7, 107], [x + 8, 114]], '#2e2226', { bevel: 4, sheen: 0.4, dark: k }); }
    // coat with other people's pockets
    p.poly([[28, 50 + b], [44, 42 + b], [62, 50 + b], [68, 72], [72, 96], ...hem(72, 100, 20, 100, 6, 5, 5), [20, 96], [23, 72]], C, { bevel: 11, tex: n }); strokes(p, [[[45, 56 + b], [44, 98]], [[34, 70], [29, 98]], [[57, 70], [62, 98]]], 1.8, D); p.poly([[25, 74 + b], [38, 76 + b], [37, 87 + b], [24, 85 + b]], C, { bevel: 2, light: 0.1, tex: n }); p.limb(29, 76 + b, 28, 68 + b, 1.6, 1.4, GOLD, { bevel: 1, sheen: 1 }); p.limb(34, 77 + b, 35, 70 + b, 1.4, 1.2, STEEL, { bevel: 1, sheen: 1 }); p.line([[22, 82 + b], [70, 84 + b]], 2.6, '#a08050', { clip: true });
    // arm over the shoulder, holding the neck of the sack
    joint(p, [59, 54 + b], [66, 60 + b], [50, 54 + b], 8, 6.6, 5.4, C, { bevel: 5, tex: n, dark: 0.1 }); hand(p, 50, 54 + b, -2.4, 1.2, F, { curl: 0.8, width: 2.8 });
    // shovel arm
    joint(p, [31, 54 + b], o.elL, o.haL, 8.4, 6.8, 5.6, C, { bevel: 5, tex: n }); const sg = o.big ? 9 : 0, S = Math.sin(o.sr) * sg, Q = Math.cos(o.sr) * sg; p.with({ x: o.haL[0] - S, y: o.haL[1] + Q, rot: o.sr, sx: o.big || 1, sy: o.big || 1 }, () => { p.limb(0, 26, 0, -28, 2, 2, WOOD, { bevel: 2, tex: wood }); p.limb(-6, 27, 6, 27, 2.2, 2.2, WOOD, { bevel: 2 }); p.poly([[-8, -28], [8, -28], [9, -44], [0, -53], [-9, -44]], STEEL, { bevel: 4, sheen: 0.8, tex: mottle(79, 2, 0.4) }); p.line([[0, -29], [0, -44]], 1.4, '#5a6070'); p.blob([[-7, -40], [0, -44], [7, -40], [6, -48], [0, -52], [-6, -48]], '#5a4030', opt(CLIP, { bevel: 2 })); }); if (!o.big) hand(p, o.haL[0], o.haL[1], o.sr - 0.4, 1.25, F, { curl: 0.85, width: 2.9 });
    p.with({ x: o.hx, y: o.hy + b, ox: 42, oy: 44, rot: o.r }, () => {
      p.blob([[28, 30], [31, 19], [43, 15], [55, 19], [58, 30], [55, 41], [43, 48 + o.j * 0.5], [32, 41]], F, { bevel: 8, tex: mottle(80, 2, 0.4) }); p.ellipse(57.6, 31, 3, 4.6, F, { bevel: 2, dark: 0.15 }); dots(p, [[36, 40, 0.8], [39, 42, 0.8], [47, 42, 0.8], [51, 40, 0.8], [43, 44, 0.8], [35, 37, 0.8], [52, 37, 0.8]], '#5a4a44');
      // scarf up, cap down, and the bit in the middle very pleased
      p.blob([[27, 42], [43, 47 + o.j * 0.6], [59, 42], [62, 52], [43, 58], [25, 52]], '#8a3444', { bevel: 5, tex: n }); strokes(p, [[[29, 47], [43, 52], [58, 47]]], 1.4, '#c86a6a'); p.poly(o.big ? [[50, 54], [58, 52], [64, 66], [56, 70]] : [[30, 52], [38, 54], [36, 70], [28, 68]], '#8a3444', { bevel: 3, tex: n });
      p.blob([[34, 38], [43, 39.6], [53, 37], [51, 41 + o.j], [43, 43 + o.j], [36, 41 + o.j]], '#2a0c14', FLAT); teeth(p, [35, 38.6], [43, 40], [52, 37.8], 6, 2.8, '#d8c070', { blunt: 1, vary: 0.6 }); if (o.j > 2) teeth(p, [37, 41 + o.j], [43, 43.4 + o.j], [50, 41 + o.j], 4, -2.4, '#d8c070', { blunt: 1 }); p.blob([[41, 27], [46, 27], [49, 34], [44, 37], [39, 34]], '#c8806c', { bevel: 3, sheen: 0.4 });
      for (const s of [-1, 1]) { p.ellipse(43 + s * 7.4, 28, 4.2, 3.2, HOLE, { bevel: 1 }); p.glow(43 + s * 7.4, 28.4, 1.5 * o.e, '#b8f070', 7); }
      p.blob([[26, 24], [30, 12], [44, 8], [57, 13], [60, 23], [44, 20]], D, { bevel: 6, tex: n }); p.poly([[23, 26], [33, 19], [46, 19], [47, 24], [34, 27], [24, 30]], D, { bevel: 3, light: 0.1 }); p.ellipse(44, 9, 2.4, 1.6, C, { bevel: 1 });
    });
    if (o.big) K.grip(p, o.haL[0], o.haL[1], o.sr, 1.15, F);
  }
  def('parish_snatcher', 122, 122, 1.14, (p, o) => p.with({ x: 10, y: 7 }, () => snatcher(p, o)), [
    { b: 0, k: 0, elL: [16, 66], haL: [12, 78], sr: -0.1, hx: 0, hy: 0, r: -0.05, j: 0, e: 1 }, { b: 1, k: 0.16, elL: [16, 67], haL: [12, 80], sr: -0.14, hx: 0, hy: 1, r: 0.04, j: 0.6, e: 0.7 }, { b: 3, k: -0.3, elL: [14, 74], haL: [30, 68], sr: -0.78, big: 1.16, hx: -2, hy: 4, r: 0.1, j: 5, e: 1.4 }]);

  /* thirty years in the trade. He has brought the good one */
  function undertaker(p, o) {
    const C = '#2e2a3c', L = '#4a4460', F = '#c8c4b4', b = o.b, n = cloth(81, 0.35), O = '#6a4630';
    // the coffin, upright, waiting. The lid is on a hinge and in a hurry
    p.poly([[96, 20], [112, 4], [134, 4], [150, 20], [156, 56], [142, 158], [104, 158], [90, 56]], O, { bevel: 5, tex: wood }); p.poly([[101, 24], [114, 10], [132, 10], [145, 24], [150, 56], [138, 152], [108, 152], [96, 56]], '#180c18', FLAT); p.poly([[104, 60], [146, 60], [136, 150], [110, 150]], '#7a2c44', opt(CLIP, { bevel: 5, tex: cloth(82, 0.4) })); strokes(p, [[[112, 66], [114, 148]], [[122, 64], [122, 148]], [[132, 66], [130, 148]]], 1.6, '#4a1430');
    if (o.lid) { for (const [x, y, e] of [[116, 32, 1], [132, 34, 1]]) p.glow(x, y, 2.2 * e, '#b8a0ff', 11); for (const q of [[[117, 60], [106, 74], [113, 92], 1.9], [[134, 60], [147, 76], [138, 98], 1.5]]) { joint(p, q[0], q[1], q[2], 4.4, 3.4, 3, '#9a98a8', { bevel: 3 }); hand(p, q[2][0], q[2][1], q[3], 1.5, '#9a98a8', { spread: 1, claws: '#2a2030', clawLen: 4 }); } }
    p.with({ x: o.lid, y: 0, ox: 150, oy: 80, sx: 1 - Math.abs(o.lid) * 0.02 }, () => { p.poly(o.lid ? [[132, 3], [149, 19], [155, 56], [141, 158], [151, 159], [171, 54], [163, 13], [141, -3]] : [[96, 20], [112, 4], [134, 4], [150, 20], [156, 56], [142, 158], [104, 158], [90, 56]], O, { bevel: o.lid ? 4 : 6, tex: wood, light: 0.08 }); if (o.lid) p.poly([[143, 5], [159, 19], [166, 55], [149, 150], [146, 150], [159, 56], [153, 19]], '#7a2c44', opt(CLIP, { bevel: 2 })); if (!o.lid) { p.poly([[103, 26], [115, 11], [131, 11], [143, 26], [148, 56], [137, 150], [109, 150], [98, 56]], '#7c5438', { bevel: 3, tex: wood }); p.rect(114, 30, 18, 12, GOLD, { bevel: 2, sheen: 1 }); strokes(p, [[[117, 34], [129, 34]], [[117, 38], [125, 38]]], 1, '#6a4a20'); p.rect(121, 54, 5, 34, GOLD, { bevel: 2, sheen: 1 }); p.rect(114, 62, 19, 5, GOLD, { bevel: 2, sheen: 1 }); } for (const y of [54, 112]) { if (!o.lid) ring(p, 104, y, 4, 6, 1.8, GOLD, { sheen: 1 }); } });
    // legs like a pair of compasses
    for (const [x, k] of [[56, 0], [80, 0.15]]) { p.poly([[x - 7, 112], [x + 7, 112], [x + 5, 150], [x - 5, 150]], C, { bevel: 4, dark: k, tex: n }); p.blob([[x - 12, 158], [x - 11, 151], [x + 2, 148], [x + 7, 152], [x + 8, 158]], '#16101c', { bevel: 4, sheen: 0.9 }); }
    // frock coat
    p.poly([[42, 56 + b], [68, 46 + b], [94, 56 + b], [94, 84], [102, 122], ...hem(102, 128, 36, 128, 6, 4, 9), [36, 122], [44, 84]], C, { bevel: 14, tex: n }); p.poly([[58, 52 + b], [78, 52 + b], [73, 92 + b], [68, 98 + b], [63, 92 + b]], '#e4e0dc', opt(CLIP, { bevel: 4 })); p.poly([[60, 72 + b], [76, 72 + b], [73, 94 + b], [68, 100 + b], [63, 94 + b]], '#4c4260', opt(CLIP, { bevel: 3 })); p.poly([[68, 54 + b], [58, 48 + b], [58, 60 + b]], '#201a2c', { bevel: 2 }); p.poly([[68, 54 + b], [78, 48 + b], [78, 60 + b]], '#201a2c', { bevel: 2 }); p.poly([[57, 48 + b], [46, 60 + b], [62, 96 + b], [66, 98 + b]], L, { bevel: 3, tex: n }); p.poly([[79, 48 + b], [90, 60 + b], [74, 96 + b], [70, 98 + b]], L, { bevel: 3, tex: n });
    dots(p, [[63, 104, 1.8], [73, 104, 1.8], [63, 112, 1.8], [73, 112, 1.8]].map(q => [q[0], q[1] + b * 0.5, q[2]]), '#8a84a4', { bevel: 1, sheen: 1 }); strokes(p, [[[50, 88], [44, 124]], [[86, 88], [94, 124]], [[68, 100], [68, 126]]], 1.8, '#17121f'); p.part(GOLD, g => { g.lineWidth = 1.5; g.moveTo(62, 82 + b); g.quadraticCurveTo(54, 92 + b, 50, 82 + b); g.stroke(); return 'stroked'; }, { bevel: 1, sheen: 1 }); p.ellipse(54, 71 + b, 4, 4, '#e8e4ec', { bevel: 3 }); p.ellipse(54, 71 + b, 1.6, 1.6, '#a89cbc', { bevel: 1 }); // a white carnation
    // tape measure from hand to hand
    const A = o.haL, B = o.haR; joint(p, [91, 62 + b], o.elR, B, 8.6, 6.4, 5, C, { bevel: 6, tex: n, dark: 0.1 });
    p.part('#f0d468', g => { g.lineWidth = 4.4; g.moveTo(A[0], A[1]); g.quadraticCurveTo(o.tp[0], o.tp[1], B[0], B[1]); g.stroke(); return 'stroked'; }, { bevel: 1 }); { const L2 = []; for (let i = 1; i < 16; i++) { const t = i / 16, u = 1 - t, x = u * u * A[0] + 2 * u * t * o.tp[0] + t * t * B[0], y = u * u * A[1] + 2 * u * t * o.tp[1] + t * t * B[1]; L2.push([[x, y - 2], [x, y + (i % 4 ? 0 : 2)]]); } strokes(p, L2, 1, '#6a4420'); }
    p.tube([[A[0], A[1]], [A[0] - 5, A[1] + 14], [A[0] + 1, A[1] + 26], [A[0] - 4, A[1] + 34 + o.sw]], 2.2, 2, '#f0d468', { bevel: 1 });
    joint(p, [45, 62 + b], o.elL, A, 9, 6.6, 5.2, C, { bevel: 6, tex: n }); for (const [h, e, r, k] of [[A, o.elL, o.raL, 0], [B, o.elR, o.raR, 0.1]]) { const a = Math.atan2(h[1] - e[1], h[0] - e[0]); p.with({ x: h[0], y: h[1], rot: a }, () => p.poly([[-8, -6], [-2, -6.4], [-2, 6.4], [-8, 6]], '#e4e0dc', { bevel: 2 })); hand(p, h[0], h[1], r, 1.6, '#e8e4e0', { spread: o.open ? 0.9 : 0.35, curl: o.open ? 0 : 0.35, width: 2.6, len: 1.2 }); }
    // the face you want to see at a time like this
    p.with({ x: o.hx, y: o.hy + b, ox: 68, oy: 48, rot: o.r }, () => {
      p.limb(68, 52, 68, 42, 6, 6, F, { bevel: 4, dark: 0.2 }); p.poly([[57, 52], [68, 58], [79, 52], [77, 46], [59, 46]], '#e4e0dc', { bevel: 2 });
      p.blob([[53, 20], [56, 10], [68, 7], [80, 10], [83, 20], [81, 34], [75, 45 + o.j * 0.6], [68, 49 + o.j], [61, 45 + o.j * 0.6], [55, 34]], F, { bevel: 9, tex: mottle(83, 2, 0.3) }); p.ellipse(52, 24, 2.8, 5, F, { bevel: 2 }); p.ellipse(84, 24, 2.8, 5, F, { bevel: 2, dark: 0.15 }); p.blob([[53, 12], [51, 28], [55, 34], [57, 18]], '#5a5668', { bevel: 3, tex: n }); p.blob([[83, 12], [85, 28], [81, 34], [79, 18]], '#5a5668', { bevel: 3, tex: n });
      p.blob([[57, 32], [60, 30], [62, 38], [60, 42]], '#98908c', opt(CLIP, { bevel: 2 })); p.blob([[79, 32], [76, 30], [74, 38], [76, 42]], '#98908c', opt(CLIP, { bevel: 2 }));
      for (const s of [-1, 1]) { p.ellipse(68 + s * 7.4, 22, 5, 4.6, '#4a3e50', { bevel: 2 }); p.ellipse(68 + s * 7.4, 22.6, 3.4, 2.8, HOLE, FLAT); p.glow(68 + s * 7.4, 22.8, 1.7 * o.e, '#c0a8ff', 10); strokes(p, [[[68 + s * 3, 17 - o.j * 0.2], [68 + s * 8, 14], [68 + s * 13, 17]]], 1.8, '#3a3444', { clip: true }); strokes(p, [[[68 + s * 4, 28], [68 + s * 8, 29], [68 + s * 11, 27]]], 1, '#8a8480'); }
      p.blob([[66, 20], [70, 20], [72, 32], [68, 34.6], [64, 32]], F, { bevel: 3, light: 0.12 });
      p.blob([[59, 38], [68, 40.4], [77, 38], [75, 41 + o.j], [68, 43 + o.j * 1.15], [61, 41 + o.j]], '#22101c', FLAT); teeth(p, [60, 38.4], [68, 41], [76, 38.4], 8, 2.4 + o.j * 0.2, '#e8e0c4', { blunt: 1 }); if (o.j > 3) teeth(p, [62, 41 + o.j], [68, 43.6 + o.j], [74, 41 + o.j], 5, -3, '#e8e0c4', { blunt: 1 }); strokes(p, [[[56, 35], [58, 40]], [[80, 35], [78, 40]]], 1.2, '#8a8480');
      // hat: a day's walk from brim to top, with crape
      p.ellipse(68, 11, 25, 5.6, '#1c1626', { bevel: 3, sheen: 0.7 }); p.poly([[52, 10], [49, -19], [87, -19], [84, 10], [68, 13]], '#1f192a', { bevel: 7, sheen: 0.6 }); p.ellipse(68, -19, 19, 3.6, '#322a42', { bevel: 2, sheen: 0.6 }); p.poly([[52, 1], [84, 1], [84, 9], [68, 12], [52, 9]], '#5a5074', opt(CLIP, { bevel: 2, tex: n })); p.tube([[83, 6], [92, 10], [95, 22], [91, 34 + o.sw]], 4, 2.4, '#5a5074', { bevel: 2, tex: n });
    });
  }
  def('parish_undertaker', 180, 184, 1.16, (p, o) => p.with({ x: 6, y: 24 }, () => undertaker(p, o)), [
    { b: 0, lid: 0, elL: [26, 82], haL: [22, 104], raL: 1.3, elR: [92, 86], haR: [80, 106], raR: 1.8, tp: [50, 122], sw: 0, hx: 0, hy: 0, r: -0.06, j: 0, e: 1 }, { b: 1, lid: 0, elL: [25, 83], haL: [21, 106], raL: 1.4, elR: [92, 87], haR: [81, 108], raR: 1.7, tp: [50, 118], sw: 3, hx: 0, hy: 1, r: 0.05, j: 0.5, e: 0.7 },
    { b: 3, lid: 1, open: 1, elL: [18, 62], haL: [8, 38], raL: -1.7, elR: [98, 82], haR: [66, 118], raR: 2.2, tp: [6, 96], sw: -5, hx: -2, hy: 5, r: 0.09, j: 9, e: 1.6 }]);

  /* =====================================================================================
     15. The Museum
     ===================================================================================== */
  const label = (p, x, y, w, h, r, t) => p.with({ x, y, rot: r || 0 }, () => { p.rect(-w / 2, -h / 2, w, h, PAPER, { bevel: 1 }); const l = []; for (let i = 0; i < (t || 2); i++) l.push([[-w / 2 + 2, -h / 2 + 2.6 + i * 2.6], [w / 2 - 2 - (i % 2) * 3, -h / 2 + 2.6 + i * 2.6]]); strokes(p, l, 1, '#6a4a3a'); });

  /* case forty, row two. It has kept the pin */
  function moth(p, o) {
    const W = '#b08a5c', D = '#6a4a3c', n = tex(91, 0.5), b = o.b, dust = mottle(92, 2, 0.45);
    for (const s of [-1, 1]) p.with({ ox: 56, oy: 42, sx: s * o.w, x: 0, y: b }, () => {

      p.poly([[60, 46], [78, 50], [96, 60], [98, 74], [88, 84], [74, 82], [62, 66]], '#a07448', { bevel: 5, tex: dust, dark: 0.1 }); p.poly([[59, 36], [72, 20 - o.u], [92, 7 - o.u], [108, 8 - o.u], [109, 26 - o.u * 0.5], [101, 44], [86, 54], [64, 50]], W, { bevel: 6, tex: dust });
      strokes(p, [[[62, 40], [84, 26 - o.u], [106, 12 - o.u]], [[62, 43], [86, 38 - o.u * 0.5], [107, 26 - o.u * 0.5]], [[63, 46], [82, 48], [100, 44]], [[64, 52], [78, 62], [90, 80]]], 1, D); strokes(p, [[[102, 10 - o.u], [104, 26 - o.u * 0.5], [96, 44], [86, 51]]], 3, D, { tex: dust }); dots(p, [[105, 14 - o.u, 1.6], [105, 21 - o.u, 1.6], [103, 29 - o.u * 0.5, 1.6], [99, 37, 1.6]], '#f0dcae', { clip: true });
      // an eye that is not one, on each wing
      p.ellipse(86, 30 - o.u * 0.6, 9, 8, '#2c1a28', opt(CLIP, { bevel: 2 })); p.ellipse(86, 30 - o.u * 0.6, 6.6, 5.8, '#d8a040', opt(CLIP, { bevel: 2 })); p.ellipse(86, 30 - o.u * 0.6, 3.4, 4, '#1c0f1c', CLIP); p.glow(84.6, 28 - o.u * 0.6, 1.4 * o.e, '#ffe6a0', 7); p.ellipse(82, 68, 5, 4.6, '#2c1a28', CLIP); p.ellipse(82, 68, 3, 2.8, '#c8604a', CLIP);
    });
    // six legs' worth of grasp
    for (const s of [-1, 1]) for (const [y, a] of o.out ? [[44, 0]] : [[44, 0], [51, 7], [58, 13]]) p.tube([[56 + s * 5, y + b], [56 + s * (15 + o.g), y + 2 + a * 0.4 + b], [56 + s * (12 + o.g * 0.4), y + 13 + a * 0.3 + b]], 1.7, 0.9, D, { bevel: 1 });
    p.blob([[56, 40 + b], [65, 50 + b], [64, 66 + b], [56, 82 + b], [48, 66 + b], [47, 50 + b]], '#c8a878', { bevel: 7, tex: n }); strokes(p, [56, 62, 68, 74].map(y => [[47, y + b], [56, y + 3 + b], [65, y + b]]), 1.8, D); shag(p, 56, 42 + b, 14, 11, 13, 0.3, '#e4cfa4', { bevel: 6, tex: n }, 6);
    // the pin: brass head, and a point that has been put to use
    if (!o.out) { p.limb(56, 46 + b, 56 + o.pn * 0.4, 87 + b, 1.6, 0.6, '#c8d0dc', { bevel: 1, sheen: 1 }); p.ellipse(56, 45 + b, 5, 5, '#d23c3c', { bevel: 4, sheen: 1 }); }
    else { p.ellipse(56, 55, 2.6, 3, '#2a0c18', { bevel: 1 }); p.with({ x: 53, y: 64, rot: 0.5 }, () => { p.poly([[-2.4, -18], [2.4, -18], [1.6, 12], [0, 26], [-1.6, 12]], '#c8d0dc', { bevel: 2, sheen: 1 }); p.ellipse(0, -21, 6.4, 6, '#d23c3c', { bevel: 5, sheen: 1 }); }); for (const [q, r, s] of [[[70, 54], [73, 64], [58, 61]], [[68, 62], [68, 73], [52, 68]], [[43, 56], [38, 68], [48, 73]]]) p.tube([q, r, s], 2.2, 1.6, D, { bevel: 1 }); }
    p.with({ x: o.hx, y: o.hy + b, ox: 56, oy: 32 }, () => {
      for (const s of [-1, 1]) { p.tube([[56 + s * 4, 24], [56 + s * 11, 12 - o.a], [56 + s * 20, 7 - o.a]], 1.3, 0.8, D, { bevel: 1 }); strokes(p, [0.3, 0.5, 0.7, 0.9].map(t => [[56 + s * (4 + 16 * t), 24 - 17 * t - o.a * t], [56 + s * (3 + 18 * t), 17 - 17 * t - o.a * t]]), 1, D, { clip: false }); }
      shag(p, 56, 29, 11, 9.4, 11, 0.24, '#e4cfa4', { bevel: 5, tex: n }, 9); for (const s of [-1, 1]) { p.ellipse(56 + s * 6.4, 28, 5.2, 5.6, '#3a1420', { bevel: 4, sheen: 1 }); p.glow(56 + s * 6.4, 27.4, 1.9 * o.e, '#ff7a50', 8); }
      if (o.j) { p.blob([[51, 34], [61, 34], [59, 39 + o.j], [56, 41 + o.j], [53, 39 + o.j]], '#2a0c18', FLAT); teeth(p, [51.6, 34.6], [56, 36], [60.4, 34.6], 4, 5, PAPER); } p.tube([[56, 36], [54 + o.j * 0.2, 41 + o.j], [57, 45 + o.j], [59, 42 + o.j]], 1.4, 0.8, '#5a3038', { bevel: 1 });
    });
  }
  def('museum_moth', 124, 94, 0.72, (p, o) => p.with({ x: 6, y: 4 }, () => moth(p, o)), [{ b: 0, w: 1, u: 0, g: 0, pn: 0, hx: 0, hy: 0, a: 0, j: 0, e: 1 }, { b: 2, w: 0.82, u: -5, g: 1, pn: 2, hx: 0, hy: 0, a: 2, j: 0, e: 0.8 }, { b: -1, out: 1, w: 1.02, u: 5, g: 7, pn: -4, hx: 0, hy: 2, a: -4, j: 5, e: 1.6 }]);

  /* follow the umbrella */
  function guide(p, o) {
    const J = '#2f6a68', D = '#1d4448', F = '#d8a88c', b = o.b, n = cloth(93, 0.35);
    for (const [x, k] of [[41, 0], [57, 0.15]]) { p.limb(x, 90, x, 108, 4.4, 3.4, '#8a6a70', { bevel: 3, dark: k }); p.blob([[x - 7, 115], [x - 6, 110], [x + 1, 107], [x + 5, 110], [x + 5, 115]], '#2a1c26', { bevel: 3, sheen: 0.7, dark: k }); }
    // the umbrella: raised so that nobody gets lost, closed so that somebody might be found
    const um = () => p.with({ x: o.haR[0], y: o.haR[1], rot: o.ur }, () => { p.limb(0, 14, 0, -48, 1.5, 1.4, '#5a3a2c', { bevel: 1 }); p.tube([[0, 12], [1, 19], [7, 20], [8, 14]], 1.8, 1.6, '#a8683c', { bevel: 1, sheen: 0.6 }); p.poly([[-3, -8], [3, -8], [6.4, -26], [2, -52], [-2, -52], [-6.4, -26]], '#c83c4c', { bevel: 4, tex: n }); strokes(p, [[[0, -9], [0, -50]], [[-3, -10], [-3.6, -28], [-1.4, -48]], [[3, -10], [3.6, -28], [1.4, -48]]], 1, '#7a1c34'); p.line([[-6, -20], [6, -20]], 2, '#f0d890', { clip: true }); p.limb(0, -52, 0, -61, 1.3, 0.5, STEEL, { bevel: 1, sheen: 1 }); });
    if (!o.stab) um();
    joint(p, [64, 50 + b], o.elR, o.haR, 7.4, 6, 5, J, { bevel: 5, tex: n, dark: 0.12 }); hand(p, o.haR[0], o.haR[1], -1.2, 1.15, F, { curl: 0.85, width: 2.6 });
    p.poly([[32, 74 + b], [66, 74 + b], [68, 96], [30, 96]], '#3a3448', { bevel: 6, tex: n }); strokes(p, [[[49, 78], [49, 95]]], 1.4, '#1e1a2a');
    p.poly([[32, 46 + b], [49, 40 + b], [66, 46 + b], [66, 62 + b], [70, 80 + b], [28, 80 + b], [32, 62 + b]], J, { bevel: 9, tex: n }); p.poly([[42, 43 + b], [56, 43 + b], [49, 62 + b]], '#f0ece0', { bevel: 2 }); p.poly([[44, 46 + b], [54, 46 + b], [51, 51 + b], [55, 60 + b], [49, 63 + b], [43, 60 + b], [47, 51 + b]], '#e0b03c', { bevel: 2 }); strokes(p, [[[42, 44 + b], [49, 63 + b], [49, 80 + b]], [[56, 44 + b], [49, 63 + b]]], 1.4, D); dots(p, [[52, 68 + b, 1.4], [52, 74 + b, 1.4]], GOLD, { bevel: 1, sheen: 1 });
    // badge: it says ask me
    p.ellipse(38, 58 + b, 5, 5, '#f0d050', { bevel: 2, sheen: 0.8 }); strokes(p, [[[36, 56.4 + b], [38, 55 + b], [40, 56.6 + b], [38, 59 + b]]], 1.2, '#5a2a30'); dots(p, [[38, 61 + b, 0.8]], '#5a2a30');
    joint(p, [34, 50 + b], o.elL, o.haL, 7.6, 6.2, 5, J, { bevel: 5, tex: n }); hand(p, o.haL[0], o.haL[1], o.raL, 1.25, F, { spread: o.stab ? 1 : 0.2, width: 2.4, claws: o.stab ? '#c83c4c' : null, clawLen: 3 }); if (!o.stab) p.with({ x: o.haL[0] - 2, y: o.haL[1] + 2, rot: -0.3 }, () => { for (const [k, c] of [[-0.24, '#c8dcd4'], [0, PAPER], [0.24, '#e8c8b0']]) p.with({ rot: k }, () => { p.rect(-4, -16, 9, 14, c, { bevel: 1 }); p.rect(-2.4, -14, 6, 4, '#8a3444', { bevel: 0, clip: true }); }); });
    p.with({ x: o.hx, y: o.hy + b, ox: 49, oy: 42, rot: o.r }, () => {
      p.limb(49, 44, 49, 36, 4.4, 4.4, F, { bevel: 3, dark: 0.2 }); p.blob([[31, 26], [36, 10], [50, 5], [63, 10], [68, 26], [66, 38], [58, 34], [40, 34], [33, 38]], '#7a3a28', { bevel: 6, tex: cloth(94, 0.5) });
      p.blob([[36, 24], [39, 14], [49, 11], [59, 14], [62, 24], [59, 34], [49, 41 + o.j * 0.7], [39, 34]], F, { bevel: 7, light: 0.06 }); p.poly([[35, 22], [38, 12], [50, 9], [62, 13], [63, 21], [54, 15], [46, 18], [42, 15]], '#7a3a28', { bevel: 3 }); for (const s of [-1, 1]) p.ellipse(49 + s * 8.6, 29, 3, 2, '#e07868', opt(CLIP, { alpha: 0.6 }));
      // eyes that have not blinked since the ten o'clock party
      for (const s of [-1, 1]) { p.ellipse(49 + s * 5.6, 23, 4.2, 4.8, '#f8f4e8', { bevel: 2 }); p.glow(49 + s * 5.6, 23.4, 1.8 * o.e, '#7ae8e0', 7); p.ellipse(49 + s * 5.6, 23.4, 0.9, 1.1, DARK, FLAT); strokes(p, [[[49 + s * 2, 17.4], [49 + s * 6, 15.6], [49 + s * 10, 17.6]]], 1.3, '#5a2418'); }
      p.poly([[49, 24], [51, 29], [47, 29]], F, { bevel: 1, dark: 0.15 }); p.blob([[39.6, 29], [49, 32], [58.4, 29], [56, 35 + o.j], [49, 38 + o.j * 1.1], [42, 35 + o.j]], '#3a0c18', { bevel: 1 }); teeth(p, [40, 29.4], [49, 32.4], [58, 29.4], 9, 3.4 + o.j * 0.15, '#fffaf0', { blunt: 1 }); teeth(p, [42.6, 35 + o.j], [49, 38.4 + o.j * 1.05], [55.4, 35 + o.j], 7, -3, '#fffaf0', { blunt: 1 }); p.part('#c83c4c', g => { g.lineWidth = 1.3; g.moveTo(39, 28.6); g.quadraticCurveTo(49, 32, 59, 28.6); g.quadraticCurveTo(57, 36 + o.j, 49, 38.6 + o.j * 1.1); g.quadraticCurveTo(41, 36 + o.j, 39, 28.6); g.stroke(); return 'stroked'; }, FLAT);
      p.ellipse(49, 8, 17, 4, D, { bevel: 2 }); p.poly([[36, 8], [37, 0], [49, -3], [61, 0], [62, 8], [49, 11]], J, { bevel: 4, tex: n }); p.poly([[36, 9], [49, 12], [62, 9], [57, 15], [49, 16], [41, 15]], '#17202c', { bevel: 2, sheen: 1 }); p.ellipse(49, 4, 3, 3, GOLD, { bevel: 2, sheen: 1 });
    });
    if (o.stab) um();
  }
  def('museum_guide', 106, 146, 1.24, (p, o) => p.with({ x: 4, y: 30 }, () => guide(p, o)), [
    { b: 0, elL: [22, 64], haL: [28, 74], raL: 0.4, elR: [77, 48], haR: [79, 34], ur: 0.1, hx: 0, hy: 0, r: 0.08, j: 0, e: 1 }, { b: 1, elL: [22, 65], haL: [27, 76], raL: 0.4, elR: [77, 48], haR: [80, 35], ur: -0.06, hx: 0, hy: 1, r: -0.1, j: 0.5, e: 0.8 },
    { b: 2, stab: 1, elL: [18, 50], haL: [13, 38], raL: -1.9, elR: [76, 62], haR: [64, 72], ur: -2.42, hx: -1, hy: 3, r: 0.02, j: 8, e: 1.5 }]);

  /* gift of an anonymous donor, who is thought to be still in it */
  function armour(p, o) {
    const S = '#8e98b0', D = '#5a6480', b = o.b, n = mottle(95, 2, 0.25), P = (l, x, y, rx, ry, k) => p.ellipse(x, y, rx, ry, S, { bevel: Math.min(rx, ry), sheen: 1, dark: k || 0, tex: n });
    // poleaxe
    const axe = () => p.with({ x: o.haR[0], y: o.haR[1], rot: o.pr, sx: o.fr ? -1.15 : 1, sy: o.fr ? 1.15 : 1 }, () => { p.limb(0, o.fr ? 24 : 42, 0, -56, 2.2, 2.2, '#6a3a34', { bevel: 2, tex: wood }); p.poly([[2, -52], [18, -60], [23, -44], [18, -30], [2, -38]], o.fr ? '#d6deea' : '#b8c0d0', { bevel: 3, sheen: 1 }); p.poly([[17, -58], [23, -44], [18, -31], [20, -44]], '#f0f6ff', opt(CLIP, {})); p.poly([[-2, -50], [-14, -45], [-2, -40]], S, { bevel: 2, sheen: 0.8 }); p.poly([[-3, -56], [0, -74], [3, -56]], '#b8c0d0', { bevel: 2, sheen: 1 }); for (const y of [-54, -36]) p.rect(-3.4, y, 7, 3, GOLD, { bevel: 1, sheen: 1 }); });
    if (!o.fr) axe();
    for (const [s, k] of [[1, 0.15], [-1, 0]]) { const x = 56 + s * 13; p.poly([[x - 8, 78], [x + 8, 78], [x + 7, 96], [x - 7, 96]], S, { bevel: 7, sheen: 1, dark: k, tex: n }); P(0, x, 96, 7.6, 6, k); p.poly([[x - 3, 90], [x + s * 10, 94], [x - 3, 100]], S, { bevel: 2, sheen: 0.8, dark: k }); p.poly([[x - 6, 99], [x + 6, 99], [x + 7, 112], [x - 7, 112]], S, { bevel: 6, sheen: 1, dark: k, tex: n }); p.poly([[x - 8 + s * 2, 117], [x - 7 + s * 2, 111], [x + s * 3, 109], [x + 7 + s * 2, 111], [x + 9 + s * 3, 117]], S, { bevel: 3, sheen: 0.8, dark: k }); strokes(p, [[[x - 6, 104], [x + 6, 104]], [[x - 6, 87], [x + 6, 87]]], 1, D); }
    p.poly([[36, 70 + b * 0.5], [76, 70 + b * 0.5], [80, 90], [68, 95], [56, 88], [44, 95], [32, 90]], S, { bevel: 6, sheen: 0.9, tex: n }); strokes(p, [[[34, 78], [56, 80], [78, 78]], [[33, 84], [56, 86], [79, 84]]], 1.4, D); p.poly([[50, 74], [62, 74], [62, 96], [56, 100], [50, 96]], '#8a2c44', { bevel: 3, tex: cloth(96, 0.4) });
    const armR = () => { joint(p, [83, 47 + b], o.elR, o.haR, 6.4, 6, 5.4, D, { bevel: 4, dark: 0.1 }); P(0, o.elR[0], o.elR[1], 7.6, 7.4, 0.12); { const a = o.elR, h = o.haR; p.limb(a[0] + (h[0] - a[0]) * 0.35, a[1] + (h[1] - a[1]) * 0.35, h[0], h[1], 6, 7.4, S, { bevel: 5, sheen: 1, dark: 0.1 }); } p.ellipse(o.haR[0], o.haR[1], 6.6, 6.2, D, { bevel: 4, sheen: 0.8 }); }; if (!o.fr) armR();
    // breastplate with a small brass tag and a large dent
    p.blob([[32, 46 + b], [42, 38 + b], [70, 38 + b], [80, 46 + b], [79, 62 + b], [70, 76 + b], [42, 76 + b], [33, 62 + b]], S, { bevel: 13, sheen: 1, tex: n }); p.poly([[56, 40 + b], [59, 58 + b], [56, 76 + b], [53, 58 + b]], '#c8d0e0', opt(CLIP, { bevel: 2 })); strokes(p, [[[38, 44 + b], [44, 62 + b], [46, 74 + b]], [[74, 44 + b], [68, 62 + b], [66, 74 + b]]], 1.2, D); p.blob([[63, 50 + b], [70, 48 + b], [72, 56 + b], [66, 58 + b]], D, opt(CLIP, { bevel: 2 })); dots(p, [[37, 50, 1.2], [38, 58, 1.2], [75, 50, 1.2], [74, 58, 1.2]].map(q => [q[0], q[1] + b, q[2]]), GOLD, { bevel: 1, sheen: 1 }); if (o.fr) label(p, 68, 65 + b, 14, 8, 0.05, 2); else label(p, 46, 68 + b, 14, 8, 0.05, 2);
    for (const [s, k] of [[1, 0.15], [-1, 0]]) { p.blob([[56 + s * 18, 37 + b], [56 + s * 30, 35 + b], [56 + s * 40, 44 + b], [56 + s * 38, 56 + b], [56 + s * 28, 54 + b], [56 + s * 20, 47 + b]], S, { bevel: 8, sheen: 1, dark: k, tex: n }); strokes(p, [[[56 + s * 22, 47 + b], [56 + s * 38, 50 + b]], [[56 + s * 20, 42 + b], [56 + s * 38, 44 + b]]], 1.4, D); }
    if (o.fr) { armR(); axe(); p.ellipse(o.haR[0], o.haR[1], 6.6, 6.6, S, { bevel: 4, sheen: 1, dark: 0.1 }); strokes(p, [[[o.haR[0] - 2, o.haR[1] - 5], [o.haR[0] - 2, o.haR[1] + 5]], [[o.haR[0] + 2, o.haR[1] - 5], [o.haR[0] + 2, o.haR[1] + 5]]], 1, D); }
    joint(p, [29, 47 + b], o.elL, o.haL, 6.4, 6, 5.4, D, { bevel: 4 }); P(0, o.elL[0], o.elL[1], 7.8, 7.6, 0); { const a = o.elL, h = o.haL; p.limb(a[0] + (h[0] - a[0]) * 0.35, a[1] + (h[1] - a[1]) * 0.35, h[0], h[1], 6, o.fr ? 6 : 7.6, S, { bevel: 5, sheen: 1 }); } if (o.fr) { p.ellipse(o.haL[0] + 3, o.haL[1] + 5, 6.8, 6.8, S, { bevel: 4, sheen: 1 }); strokes(p, [-1, 3, 7].map(q => [[o.haL[0] + q, o.haL[1]], [o.haL[0] + q, o.haL[1] + 10]]), 1, D); } else hand(p, o.haL[0], o.haL[1], o.raL, 1.5, S, { spread: 0.3, curl: 0.5, width: 3 });
    p.with({ x: o.hx, y: o.hy + b, ox: 56, oy: 38, rot: o.r }, () => {
      p.tube([[54, 8], [62, -6], [76, -9], [86, 2 + o.pl], [88, 14 + o.pl]], 6, 3, '#a82c44', { bevel: 4, tex: cloth(97, 0.6) }); strokes(p, [[[56, 6], [64, -4], [76, -7], [85, 4 + o.pl]]], 1.4, '#e06a70');
      p.poly([[44, 34], [68, 34], [72, 44], [56, 48], [40, 44]], S, { bevel: 4, sheen: 0.9 }); p.blob([[40, 22], [43, 9], [56, 3], [69, 9], [72, 22], [69, 36], [56, 41], [43, 36]], S, { bevel: 10, sheen: 1, tex: n }); p.poly([[54, 2], [58, 2], [59, 18], [53, 18]], '#c8d0e0', { bevel: 2, sheen: 1 });
      // behind the visor: nobody, looking out
      p.blob([[43, 17], [69, 17], [69, 24 + o.v], [56, 27 + o.v * 1.3], [43, 24 + o.v]], '#0e0a18', { bevel: 1 }); for (const s of [-1, 1]) p.glow(56 + s * 6.4, 20.6 + o.v * 0.36, 1.9 * o.e, '#6ab8ff', 11); if (o.v > 4) { p.glow(56, 27, 1, '#6ab8ff', 15); strokes(p, [[[47, 25], [52, 28], [56, 25], [61, 29], [65, 25]]], 1, '#bfe4ff', { clip: true }); }
      p.with({ y: o.v * 1.05, rot: 0 }, () => { p.poly([[42, 23], [56, 26], [70, 23], [66, 35], [56, 42], [46, 35]], S, { bevel: 5, sheen: 1, light: 0.08 }); strokes(p, [[[50, 29], [50, 35]], [[54, 30], [54, 37]], [[58, 30], [58, 37]], [[62, 29], [62, 35]]], 1.5, HOLE); }); for (const s of [-1, 1]) p.ellipse(56 + s * 14.6, 21, 2.6, 2.6, GOLD, { bevel: 2, sheen: 1 });
    });
  }
  def('museum_armour', 130, 134, 1.18, (p, o) => p.with({ x: 8, y: 16 }, () => armour(p, o)), [
    { b: 0, elL: [16, 64], haL: [20, 82], raL: 1.3, elR: [96, 64], haR: [94, 74], pr: 0.03, hx: 0, hy: 0, r: 0, pl: 0, v: 0, e: 1 }, { b: 1, elL: [16, 65], haL: [20, 84], raL: 1.3, elR: [96, 65], haR: [94, 76], pr: 0.06, hx: 0, hy: 1, r: 0.09, pl: 3, v: 0.6, e: 0.7 },
    { b: 3, fr: 1, elL: [17, 61], haL: [55, 71], raL: 0.6, elR: [99, 64], haR: [86, 76], pr: -1.62, hx: 0, hy: 4, r: -0.08, pl: -5, v: 7, e: 1.7 }]);

  /* shot in 1840, stuffed in 1841, annoyed ever since */
  function bear(p, o) {
    const F = '#7c563c', D = '#4c3228', LT = '#b08a60', b = o.b, n = mottle(98, 2, 0.75), SAW = '#e0c080';
    p.poly([[22, 124], [106, 124], [112, 136], [16, 136]], '#5a3428', { bevel: 3, tex: woodH }); label(p, 64, 131, 26, 7, 0, 2); for (const x of [26, 102]) { p.ellipse(x, 137, 5, 4.6, IRON, { bevel: 2, sheen: 0.6 }); p.ellipse(x, 137, 1.6, 1.6, BRASS, FLAT); }
    for (const [s, k] of [[1, 0.15], [-1, 0]]) { shag(p, 64 + s * 19, 106, 16, 18, 12, 0.14, F, { bevel: 10, tex: n, dark: k }, 3 + s); p.blob([[64 + s * 6, 126], [64 + s * 8, 116], [64 + s * 22, 114], [64 + s * 33, 120], [64 + s * 33, 126]], F, { bevel: 5, tex: n, dark: k }); polys(p, [12, 18, 24, 30].map(q => [[64 + s * q - 2, 122], [64 + s * q + 2, 122], [64 + s * (q + 1), 129]]), '#d8c8a8', { bevel: 1, edge: true }); }
    shag(p, 64, 76 + b, 37, 40, 22, 0.1, F, { bevel: 18, tex: n }, 12); p.blob([[46, 58 + b], [64, 50 + b], [82, 58 + b], [87, 82 + b], [78, 104 + b * 0.5], [64, 109 + b * 0.5], [50, 104 + b * 0.5], [41, 82 + b]], LT, opt(CLIP, { bevel: 8, tex: n }));
    // the seam, going
    strokes(p, [[[65, 52 + b], [62, 72 + b], [66, 90 + b], [63, 107]]], 2, '#5a3424'); strokes(p, [58, 66, 74, 98, 104].map(y => [[58, y + b], [69, y + 2 + b]]), 1.2, '#2a1820'); p.blob([[60, 78 + b], [65, 74 + b], [71, 80 + b], [70, 92 + b], [64, 96 + b], [59, 90 + b]], SAW, opt(CLIP, { bevel: 3, tex: tex(99, 0.9) })); strokes(p, [[[64, 92 + b], [63, 102], [65, 116 + o.s]], [[67, 90 + b], [69, 106 + o.s]]], 2.2, SAW, { clip: false }); p.ellipse(66, 124, 10, 2.6, SAW, { bevel: 1, tex: tex(99, 0.8) }); dots(p, [[72, 112 + o.s, 1.2], [58, 108 - o.s, 1.2], [76, 100 + o.s, 1]], SAW);
    const paw = (h, e, sh, k, r) => { joint(p, sh, e, h, 14, 12, 10.4, F, { bevel: 9, tex: n, dark: k }); shag(p, (sh[0] + e[0]) / 2, (sh[1] + e[1]) / 2, 13, 10, 10, 0.2, F, opt({ bevel: 7, tex: n, dark: k }), 5); p.with({ x: h[0], y: h[1], rot: r }, () => { p.ellipse(3, 0, 12.6, 11.6, F, { bevel: 7, tex: n, dark: k }); p.ellipse(5, 0.6, 6.4, 6, '#3a2028', { bevel: 3 }); dots(p, [-6.4, -2.4, 2.4, 6.4].map(q => [12.4 - Math.abs(q) * 0.22, q, 2.2, 2]), '#3a2028', { bevel: 1 }); polys(p, [-7.4, -2.6, 2.6, 7.4].map(q => [[13, q - 2], [13, q + 2], [25 - Math.abs(q) * 0.4, q * 1.2 + 1]]), '#ece0c4', { bevel: 1, edge: true }); }); };
    paw(o.haR, o.elR, [95, 58 + b], 0.14, o.raR); paw(o.haL, o.elL, [33, 58 + b], 0, o.raL);
    // moth holes; a rosette, for best in show
    dots(p, [[42, 92 + b, 3, 2.4], [92, 88 + b, 2.4], [88, 96 + b, 1.6]], '#2a1820', { clip: true }); stamp2(p, 45, 66 + b);
    p.with({ x: o.hx, y: o.hy + b, ox: 64, oy: 46, rot: o.r }, () => {
      for (const s of [-1, 1]) { p.ellipse(64 + s * 20, 12, 8, 8, F, { bevel: 5, tex: n, dark: s > 0 ? 0.12 : 0 }); p.ellipse(64 + s * 20, 13, 4.4, 4.6, '#3a2028', { bevel: 2 }); }
      shag(p, 64, 28, 25, 22, 18, 0.12, F, { bevel: 12, tex: n, light: 0.05 }, 7);
      if (o.j) { p.blob([[48, 38], [80, 38], [77, 50 + o.j], [64, 55 + o.j], [51, 50 + o.j]], F, { bevel: 6, tex: n, dark: 0.15 }); p.blob([[50, 34], [78, 34], [74, 48 + o.j], [64, 52 + o.j], [54, 48 + o.j]], '#3c0c18', FLAT); p.blob([[57, 44 + o.j * 0.7], [71, 44 + o.j * 0.7], [70, 50 + o.j], [64, 52.6 + o.j], [58, 50 + o.j]], '#c85a5c', { bevel: 3, sheen: 0.8 }); teeth(p, [52, 47 + o.j], [64, 53 + o.j], [76, 47 + o.j], 8, -6, '#f4e8cc', { fang: [0, 7] }); }
      p.blob([[50, 32], [56, 25], [64, 23.6], [72, 25], [78, 32], [77, 42], [70, 45.6], [64, 43], [58, 45.6], [51, 42]], LT, { bevel: 7, tex: n }); if (o.j) teeth(p, [51, 41.6], [64, 42], [77, 41.6], 10, 7, '#f4e8cc', { fang: [1, 8], vary: 0.3 }); else { teeth(p, [54, 42.6], [64, 42], [74, 42.6], 6, 4.4, '#f4e8cc', { fang: [0, 5] }); strokes(p, [[[64, 33], [64, 42]]], 1.4, D, { clip: true }); }
      p.blob([[57, 26], [64, 23.4], [71, 26], [67, 32.4], [61, 32.4]], '#231620', { bevel: 3, sheen: 1 });
      // one glass eye, one button
      p.ellipse(52, 20, 5.2, 5, '#2a1820', { bevel: 1 }); p.ellipse(52, 20, 4, 4, '#c87a28', { bevel: 3, sheen: 1 }); p.glow(52, 20, 1.9 * o.e, '#ffb84a', 9); p.ellipse(76, 20, 5, 5, '#38608a', { bevel: 2, sheen: 0.6 }); ring(p, 76, 20, 3.8, 3.8, 1, '#7aa4c8', CLIP); strokes(p, [[[74.4, 18.6], [77.6, 21.6]], [[77.6, 18.6], [74.4, 21.6]]], 1.1, '#e8e0d0'); polys(p, [[[45, 12], [58, 16], [58, 19], [45, 15.6]], [[83, 12], [70, 16], [70, 19], [83, 15.6]]], D, { bevel: 1, tex: n }); strokes(p, [[[66, 6], [70, 14], [68, 22]]], 1.3, '#5a3424'); strokes(p, [[[65, 9], [71, 8]], [[66, 13], [72, 12]]], 1, '#2a1820');
    });
  }
  const stamp2 = (p, x, y) => { p.poly([[x - 3, y + 4], [x + 1, y + 4], [x + 1, y + 16], [x - 2, y + 13], [x - 6, y + 15]], '#a82c44', { bevel: 1 }); p.poly([[x + 1, y + 4], [x + 5, y + 4], [x + 8, y + 14], [x + 4, y + 13], [x + 2, y + 16]], '#c83c4c', { bevel: 1 }); shag(p, x, y, 6.4, 6.4, 9, 0.16, '#c83c4c', { bevel: 3 }, 2); p.ellipse(x, y, 3.4, 3.4, GOLD, { bevel: 2, sheen: 1 }); };
  def('museum_bear', 146, 146, 1.24, (p, o) => p.with({ x: 9, y: 4 }, () => bear(p, o)), [
    { b: 0, s: 0, elL: [19, 76], haL: [22, 92], raL: 1.4, elR: [109, 76], haR: [106, 92], raR: 1.74, hx: 0, hy: 0, r: 0.03, j: 0, e: 1 }, { b: 1, s: 3, elL: [18, 77], haL: [21, 94], raL: 1.35, elR: [110, 77], haR: [107, 94], raR: 1.8, hx: 0, hy: 1, r: -0.05, j: 0, e: 0.75 },
    { b: 3, s: 6, elL: [14, 48], haL: [14, 28], raL: -1.4, elR: [114, 50], haR: [116, 32], raR: -1.75, hx: 0, hy: 3, r: 0.02, j: 11, e: 1.5 }]);

  /* king for eleven years, school trip for ninety */
  function mummy(p, o) {
    const W = '#d8c89c', D = '#8a7450', b = o.b, n = mottle(100, 2, 0.4), wrap = (pts, w) => strokes(p, pts, w || 1.3, D);
    for (const [x, k, l] of [[60, 0.15, 0], [42, 0, o.l]]) { p.limb(x, 76, x + l * 0.4, 94, 7.4, 6, W, { bevel: 5, tex: n, dark: k }); p.limb(x + l * 0.4, 94, x + l, 108, 6, 5.4, W, { bevel: 5, tex: n, dark: k }); p.blob([[x - 9 + l, 115], [x - 8 + l, 108], [x + l, 106], [x + 6 + l, 109], [x + 6 + l, 115]], W, { bevel: 4, tex: n, dark: k }); wrap([[[x - 7, 82], [x + 7, 86]], [[x - 7 + l * 0.3, 90], [x + 7, 92]], [[x - 6 + l * 0.6, 99], [x + 6 + l * 0.6, 97]], [[x - 6 + l, 105], [x + 6 + l, 107]]]); }
    joint(p, [69, 50 + b], o.elR, o.haR, 7.4, 6, 5, W, { bevel: 5, tex: n, dark: 0.15 }); { const e = o.elR, h = o.haR; wrap([0.25, 0.55, 0.85].map(t => { const x = e[0] + (h[0] - e[0]) * t, y = e[1] + (h[1] - e[1]) * t; return [[x - 6, y - 3], [x + 6, y + 3]]; })); } hand(p, o.haR[0], o.haR[1], o.raR, 1.35, '#7a6048', { spread: o.o ? 1 : 0.6, claws: '#e8c050', clawLen: 3, hook: 0.6 });
    p.poly([[32, 48 + b], [51, 42 + b], [70, 48 + b], [69, 62 + b], [66, 80], [36, 80], [33, 62 + b]], W, { bevel: 9, tex: n }); wrap([[[32, 56 + b], [50, 62 + b], [70, 58 + b]], [[33, 64 + b], [52, 68 + b], [69, 66 + b]], [[34, 72], [52, 75], [68, 72]], [[36, 60 + b], [64, 78]]]); p.blob([[43, 66 + b], [50, 63 + b], [55, 69 + b], [49, 74 + b]], '#2a1622', { bevel: 2 }); strokes(p, [[[44, 67 + b], [53, 68 + b]], [[45, 70.6 + b], [53, 71.6 + b]]], 1.4, BONE);
    // collar: gold and blue, and the only thing the thieves were caught with
    p.blob([[30, 48 + b], [40, 42 + b], [62, 42 + b], [72, 48 + b], [66, 58 + b], [51, 63 + b], [36, 58 + b]], GOLD, { bevel: 4, sheen: 0.9 }); p.part('#2a6aa8', g => { g.lineWidth = 3; g.moveTo(34, 50 + b); g.quadraticCurveTo(51, 64 + b, 68, 50 + b); g.stroke(); return 'stroked'; }, opt(CLIP, { bevel: 1 })); p.part('#b83c44', g => { g.lineWidth = 2; g.moveTo(39, 46 + b); g.quadraticCurveTo(51, 57 + b, 63, 46 + b); g.stroke(); return 'stroked'; }, opt(CLIP, { bevel: 1 })); p.ellipse(51, 60 + b, 4, 3.4, '#2ab0a0', { bevel: 2, sheen: 1 });
    p.line([[36, 79], [66, 79]], 4, GOLD, { clip: true }); p.poly([[46, 78], [56, 78], [58, 98], [51, 102], [44, 98]], '#2a6aa8', { bevel: 3, tex: n }); strokes(p, [[[45, 84], [57, 84]], [[45, 90], [57, 90]], [[45, 96], [57, 96]]], 1.4, GOLD);
    joint(p, [33, 50 + b], o.elL, o.haL, 7.6, 6.2, 5, W, { bevel: 5, tex: n }); { const e = o.elL, h = o.haL; wrap([0.2, 0.5, 0.8].map(t => { const x = e[0] + (h[0] - e[0]) * t, y = e[1] + (h[1] - e[1]) * t; return [[x - 6, y - 3], [x + 6, y + 3]]; })); } hand(p, o.haL[0], o.haL[1], o.raL, 1.4, '#7a6048', { spread: o.o ? 1 : 0.6, claws: '#e8c050', clawLen: 3, hook: 0.6 });
    for (const t of o.tr) p.tube(t, 2.8, 1.8, W, { bevel: 1, tex: n });
    // the ticket
    p.line([[o.elL[0], o.elL[1] - 3], [o.elL[0] - 6, o.elL[1] + 6 + o.tg]], 1, '#a83c40'); p.with({ x: o.elL[0] - 7, y: o.elL[1] + 13 + o.tg, rot: 0.15 + o.tg * 0.04 }, () => { p.poly([[-5, -4], [0, -8], [5, -4], [5, 8], [-5, 8]], PAPER, { bevel: 1 }); p.part('#8a2c34', g => { g.lineWidth = 1.7; g.arc(0, -0.4, 2.4, 0, 7); g.moveTo(2.4, -0.4); g.lineTo(1.4, 5.4); g.stroke(); return 'stroked'; }, FLAT); });
    p.with({ x: o.hx, y: o.hy + b, ox: 51, oy: 42, rot: o.r }, () => {
      // nemes, striped, with one side of it eaten
      p.poly([[36, 16], [51, 4], [66, 16], [73, 34], [70, 50], [60, 50], [59, 28], [43, 28], [42, 50], [32, 50], [29, 34]], '#e0b040', { bevel: 5, tex: n }); strokes(p, [[[33, 24], [41, 24]], [[31, 31], [41, 31]], [[31, 38], [41, 38]], [[32, 45], [42, 45]], [[61, 24], [69, 24]], [[61, 31], [71, 31]], [[60, 38], [71, 38]], [[60, 45], [70, 45]], [[43, 9], [47, 18]], [[51, 5], [51, 16]], [[59, 9], [55, 18]]], 2.4, '#2a5a98');
      p.blob([[40, 22], [43, 15], [51, 13], [59, 15], [62, 22], [60, 34], [51, 41 + o.j], [42, 34]], W, { bevel: 7, tex: n }); if (o.j) { p.blob([[44, 33], [58, 33], [56, 39 + o.j], [51, 42 + o.j], [46, 39 + o.j]], '#22101c', FLAT); teeth(p, [44.6, 33.4], [51, 32.8], [57.4, 33.4], 6, 3.6, '#d8c080', { blunt: 1, vary: 0.4 }); teeth(p, [46.6, 39 + o.j], [51, 42 + o.j], [55.4, 39 + o.j], 4, -3, '#d8c080', { blunt: 1 }); strokes(p, [[[46, 33], [47, 40 + o.j]], [[55, 33], [54.4, 40 + o.j]]], 1.6, W); }
      wrap([[[41, 18], [51, 20], [61, 17]], [[40, 29], [51, 31.4], [61, 28]], [[42, 34], [51, 36], [60, 33]]], 1.2); for (const s of [-1, 1]) { p.ellipse(51 + s * 5.4, 24, 4, 3.6, '#22101c', { bevel: 1 }); p.glow(51 + s * 5.4, 24, 1.8 * o.e, '#8af0c0', 9); }
      p.tube([[38, 17], [51, 12.4], [64, 17]], 2.4, 2.4, GOLD, { bevel: 2, sheen: 1 }); p.tube([[51, 13], [51, 6], [54, 2], [51, -1]], 2.2, 1.6, GOLD, { bevel: 1, sheen: 1 }); dots(p, [[51.6, -0.4, 0.8]], '#d23c3c');
    });
  }
  def('museum_mummy', 110, 120, 1.08, (p, o) => p.with({ x: 5, y: 5 }, () => mummy(p, o)), [
    { b: 0, l: -2, elL: [20, 60], haL: [16, 72], raL: 1.2, elR: [80, 58], haR: [86, 66], raR: 0.8, tr: [[[86, 60], [92, 74], [88, 88], [92, 98]], [[40, 80], [34, 92], [37, 104]]], tg: 0, hx: 0, hy: 0, r: 0.12, j: 0, e: 1 }, { b: 1, l: -1, elL: [20, 61], haL: [15, 74], raL: 1.3, elR: [80, 59], haR: [87, 68], raR: 0.95, tr: [[[86, 62], [94, 74], [91, 90], [96, 98]], [[40, 80], [33, 93], [34, 105]]], tg: 1.6, hx: 0, hy: 1, r: 0.02, j: 0.5, e: 0.7 },
    { b: 2, l: 3, o: 1, elL: [15, 46], haL: [14, 29], raL: -1.4, elR: [81, 47], haR: [84, 30], raR: -1.4, tr: [[[86, 34], [97, 46], [92, 60], [99, 72]], [[16, 34], [6, 48], [9, 64], [3, 74]]], tg: -2, hx: 0, hy: 3, r: -0.1, j: 7, e: 1.7 }]);

  /* the air is cleaner in there */
  function curator(p, o) {
    const C = '#4a2438', L = '#7a3a50', b = o.b, n = cloth(101, 0.35), G = '#f0ece4', GL = '#a8e0e4', SK = '#b8a8b0';
    // coat tails and a floor plan's worth of keys
    for (const [x, k] of [[70, 0], [100, 0.15]]) { p.poly([[x - 7, 118], [x + 7, 118], [x + 5, 152], [x - 5, 152]], '#3a3444', { bevel: 4, dark: k, tex: n }); p.blob([[x - 11, 160], [x - 10, 153], [x + 2, 150], [x + 8, 154], [x + 9, 160]], '#1c121e', { bevel: 4, sheen: 0.9 }); p.poly([[x - 7, 149], [x + 6, 149], [x + 6, 153], [x - 8, 153]], G, { bevel: 1 }); }
    p.poly([[46, 100], [124, 100], [136, 138], ...hem(134, 146, 104, 142, 3, 4, 7), [92, 120], [78, 120], ...hem(66, 142, 36, 146, 3, 4, 8), [34, 138]], C, { bevel: 10, tex: n });
    // two spare arms, for holding things up to the light
    const cuff = (e, h) => p.with({ x: h[0], y: h[1], rot: Math.atan2(h[1] - e[1], h[0] - e[0]) }, () => { p.poly([[-9, -7], [-3, -7.4], [-3, 7.4], [-9, 7]], G, { bevel: 2 }); dots(p, [[-6, 5, 1.2]], GOLD, { bevel: 1 }); });
    const arm = (sh, e, h, k, r) => { joint(p, [sh[0], sh[1] + b], e, h, r || 9, 7, 5.6, C, { bevel: 6, tex: n, dark: k }); cuff(e, h); };
    arm([116, 86], o.e2, o.h2, 0.2, 8); p.with({ x: o.h2[0], y: o.h2[1], rot: o.r2 }, () => { p.limb(0, 4, 0, -14, 2.2, 2, '#6a3a2c', { bevel: 2, sheen: 0.6 }); ring(p, 0, -27, 13, 13, 3, GOLD, { sheen: 1 }); p.ellipse(0, -27, 11.6, 11.6, '#bfeaf0', { bevel: 5, sheen: 1, alpha: 0.95 }); p.ellipse(0, -27, 8, 8, '#f8f4e8', { bevel: 3 }); p.ellipse(o.ex, -26, 4.4, 4.6, '#5a8ab0', { bevel: 2 }); p.ellipse(o.ex, -26, 2, 2.4, DARK, FLAT); p.glow(o.ex + 1, -27, 1.6 * o.e, '#c8f8ff', 11); strokes(p, [[[-7, -30], [-4, -28]], [[7, -23], [4, -25]]], 0.9, '#c86a68'); }); hand(p, o.h2[0], o.h2[1], -1.2, 1.5, G, { curl: 0.85, width: 2.8 });
    arm([54, 86], o.e1, o.h1, 0.12, 8); p.with({ x: o.h1[0], y: o.h1[1], rot: o.r1 }, () => { p.limb(0, 5, 0, -16, 1.8, 1.8, '#6a3a2c', { bevel: 1 }); shag(p, 0, -26, 8, 13, 13, 0.4, '#5a7a90', { bevel: 5, tex: tex(102, 0.8) }, 6); shag(p, 0, -20, 6, 7, 9, 0.4, '#8ab0c0', { bevel: 3 }, 4); p.rect(-3, -13, 6, 4, GOLD, { bevel: 1, sheen: 1 }); }); hand(p, o.h1[0], o.h1[1], -1.9, 1.5, G, { curl: 0.85, width: 2.8 });
    // the coat, buttoned over something wider than one person
    p.poly([[52, 68 + b], [68, 60 + b], [102, 60 + b], [118, 68 + b], [122, 88 + b], [118, 116], [104, 124], [66, 124], [52, 116], [48, 88 + b]], C, { bevel: 14, tex: n }); p.poly([[70, 62 + b], [100, 62 + b], [90, 98 + b], [85, 106 + b], [80, 98 + b]], G, opt(CLIP, { bevel: 4 })); p.poly([[72, 84 + b], [98, 84 + b], [92, 112], [85, 120], [78, 112]], '#b08a3c', opt(CLIP, { bevel: 4, tex: (x, y) => ((x + y) % 6 < 1 ? -0.7 : (x - y + 200) % 6 < 1 ? -0.7 : 0) })); p.poly([[70, 60 + b], [56, 76 + b], [76, 110], [82, 112]], L, { bevel: 4, tex: n }); p.poly([[100, 60 + b], [114, 76 + b], [94, 110], [88, 112]], L, { bevel: 4, tex: n }); for (const y of [92, 100, 108]) p.ellipse(85, y + b * 0.5, 1.8, 1.8, GOLD, { bevel: 1, sheen: 1 });
    p.poly([[85, 70 + b], [73, 63 + b], [73, 78 + b]], '#2a6a70', { bevel: 3, tex: n }); p.poly([[85, 70 + b], [97, 63 + b], [97, 78 + b]], '#2a6a70', { bevel: 3, tex: n }); p.ellipse(85, 70.6 + b, 4, 4.4, '#3a8a90', { bevel: 3 }); strokes(p, [[[56, 98], [54, 118]], [[114, 98], [116, 118]]], 1.6, '#28101e');
    // medals for finding things that were not lost
    for (const [i, c] of ['#c83c4c', '#3c78b0', '#5a9a50'].entries()) { p.rect(101 + i * 5, 82 + i * 2 + b, 4, 7, c, { bevel: 1 }); p.ellipse(103 + i * 5, 92 + i * 2 + b, 2.6, 2.6, GOLD, { bevel: 2, sheen: 1 }); }
    p.part(GOLD, g => { g.lineWidth = 1.5; g.moveTo(66, 118); g.quadraticCurveTo(56, 128, 52, 116); g.stroke(); return 'stroked'; }, { bevel: 1, sheen: 1 }); strokes(p, [[[56, 122], [54, 134 + o.k]], [[59, 123], [60, 136 - o.k]], [[63, 121], [66, 132 + o.k]]], 2, BRASS, { clip: false, bevel: 1, edge: true });
    // the near arms: the card, and the pointing
    arm([117, 74], o.e4, o.h4, 0.1); hand(p, o.h4[0], o.h4[1], o.r4, 1.85, G, { spread: o.o ? 0.95 : 0.3, curl: o.o ? 0 : 0.4, width: 2.7 }); if (!o.o) { label(p, o.h4[0] - 4, o.h4[1] - 10, 24, 16, -0.08, 4); p.ellipse(o.h4[0] + 3, o.h4[1] - 3, 3, 2.4, G, { bevel: 2 }); }
    arm([53, 74], o.e3, o.h3, 0); if (o.o) hand(p, o.h3[0], o.h3[1], o.r3, 1.85, G, { spread: 0.95, width: 2.7 }); else { hand(p, o.h3[0], o.h3[1], o.r3, 1.5, G, { curl: 0.85, width: 2.8 }); p.limb(o.h3[0] + 3, o.h3[1] - 2, o.h3[0] + 16, o.h3[1] - 10, 2.6, 2, G, { bevel: 2 }); }
    // the jar, and in it, the head of the department
    p.with({ x: o.hx, y: o.hy + b, ox: 85, oy: 62, rot: o.r }, () => {
      p.poly([[60, 60], [110, 60], [113, 68], [57, 68]], '#5a3424', { bevel: 3, tex: woodH, sheen: 0.5 }); p.rect(75, 61.6, 20, 5, GOLD, { bevel: 1, sheen: 1 }); p.part(GL, g => { g.moveTo(63, 60); g.lineTo(63, 14); g.bezierCurveTo(63, -22, 107, -22, 107, 14); g.lineTo(107, 60); g.closePath(); }, { bevel: 7, dark: 0.35, sheen: 0.4 }); p.part('#2c4a58', g => { g.moveTo(66, 59); g.lineTo(66, 14); g.bezierCurveTo(66, -17, 104, -17, 104, 14); g.lineTo(104, 59); g.closePath(); }, FLAT);
      p.tube([[80, 60], [79, 53], [83, 47]], 2.4, 1.6, '#8a4a58', { bevel: 1 }); p.tube([[89, 60], [92, 54], [88, 47]], 2.2, 1.4, '#8a4a58', { bevel: 1 }); p.tube([[85, 60], [85, 48]], 3.4, 3, SK, { bevel: 2 });
      p.blob([[70, 18], [73, 4], [85, -2], [97, 4], [100, 18], [97, 34], [91, 43 + o.j], [85, 45 + o.j], [79, 43 + o.j], [73, 34]], SK, { bevel: 9, tex: mottle(103, 2, 0.35) }); p.blob([[71, 14], [68, 20], [69, 30], [74, 26]], '#d8d4d8', { bevel: 3, tex: tex(104, 0.7) }); p.blob([[99, 14], [102, 20], [101, 30], [96, 26]], '#d8d4d8', { bevel: 3, tex: tex(104, 0.7) }); strokes(p, [[[76, 6], [85, 3], [94, 6]], [[77, 10], [85, 8], [93, 10]]], 1, '#8a7884');
      p.ellipse(78, 20, 4.6, 4.4, HOLE, { bevel: 1 }); p.glow(78, 20.4, 1.9 * o.e, '#8af4ff', 10); ring(p, 92, 20, 6, 6, 2, GOLD, { sheen: 1 }); p.ellipse(92, 20, 4.8, 4.8, '#c8f4f8', { bevel: 2, sheen: 1 }); p.glow(92, 20.4, 2.3 * o.e, '#8af4ff', 11); strokes(p, [[[97, 23], [101, 34], [99, 46], [101, 58]]], 1, GOLD, { clip: false }); strokes(p, [[[72.6, 13.6], [78, 12], [83, 15]], [[87, 13], [92, 9.6], [98, 12]]], 2, '#d8d4d8', { clip: true });
      p.blob([[83, 20], [87, 20], [89, 30], [85, 32], [81, 30]], SK, { bevel: 3, light: 0.12 }); p.blob([[78, 34.6], [85, 33.4], [92, 34.6], [90, 38 + o.j], [85, 40 + o.j * 1.05], [80, 38 + o.j]], '#2a0e1c', FLAT); if (o.j > 2) { teeth(p, [78.6, 35], [85, 34.4], [91.4, 35], 7, 4, PAPER, { blunt: 1 }); teeth(p, [80, 38 + o.j], [85, 41 + o.j], [90, 38 + o.j], 5, -3, PAPER, { blunt: 1 }); } p.poly([[76, 34], [85, 31.6], [94, 34], [90, 36], [85, 34.4], [80, 36]], '#d8d4d8', { bevel: 2, tex: tex(104, 0.7) });
      if (o.o) p.blob([[72, 48], [80, 46], [90, 48], [99, 46], [103, 59], [67, 59]], '#e8fbff', opt(FLAT, { alpha: 0.28 }));
      // glass on top of him: two long shines, a knob, and in a bad mood, cracks
      p.poly([[67, 14], [71, 2], [73.4, 4], [70.4, 18], [70, 50], [67, 52]], '#f0feff', opt(FLAT, { alpha: 0.75 })); p.poly([[101, 24], [103, 22], [103, 48], [101, 46]], '#f0feff', opt(FLAT, { alpha: 0.6 })); p.ellipse(85, -14.6, 5, 4.4, GL, { bevel: 4, sheen: 1 }); if (o.o) { strokes(p, [[[104, 6], [97, 12], [99, 20], [93, 25]], [[97, 12], [90, 8]], [[99, 20], [104, 26]]], 1.2, '#f8ffff', { clip: false }); p.glow(85, 52, 1, '#8af4ff', 26); for (const l of [[[70, 58], [76, 50], [73, 44], [80, 37]], [[100, 58], [95, 50], [99, 42], [93, 36]]]) p.glowPath('#d8fcff', g => { l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); l.slice().reverse().forEach(q => g.lineTo(q[0] + 1.6, q[1] + 1)); g.closePath(); }); }
    });
  }
  def('museum_curator', 184, 188, 1.16, (p, o) => p.with({ x: 7, y: 27 }, () => curator(p, o)), [
    { b: 0, k: 0, e1: [34, 92], h1: [22, 82], r1: -0.25, e2: [138, 92], h2: [148, 80], r2: 0.2, ex: 0, e3: [38, 94], h3: [58, 104], r3: -0.4, e4: [130, 96], h4: [118, 108], r4: 2.6, hx: 0, hy: 0, r: 0.03, j: 0, e: 1 }, { b: 1, k: 2, e1: [34, 93], h1: [22, 84], r1: -0.05, e2: [138, 93], h2: [149, 82], r2: 0.12, ex: -2, e3: [38, 95], h3: [59, 105], r3: -0.4, e4: [130, 97], h4: [118, 110], r4: 2.6, hx: 0, hy: 1, r: -0.04, j: 0.5, e: 0.75 },
    { b: 3, k: -3, o: 1, e1: [30, 96], h1: [18, 88], r1: -0.35, e2: [140, 96], h2: [150, 90], r2: 0.3, ex: 1, e3: [32, 58], h3: [26, 34], r3: -1.75, e4: [138, 58], h4: [146, 36], r4: -1.35, hx: 0, hy: 4, r: 0.05, j: 6, e: 1.7 }]);
})(typeof window !== 'undefined' ? window : globalThis);
