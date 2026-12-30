/* Marrowdeep enemies, biomes 24 and 25 (The Undersides, The Waiting List). Walls and furniture are in areas-e.js.
   Every enemy is one function(p, pose), three poses each. The brushes come from sprites-e.js, which must load first. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit; if (!K || !K.brush) return;
  /* small letters, three wide and five high: rows of bits. areas-e.js paints walls and furniture with them too */
  const wide = (w, ...r) => Object.assign(r, { w });
  K.tiny = { A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: wide(5, 17, 27, 21, 17, 17), N: wide(4, 9, 13, 11, 9, 9), O: [7, 5, 5, 5, 7], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: wide(5, 17, 17, 21, 21, 10), X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7],
    0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 3, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 2, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7], '-': [0, 0, 7, 0, 0], '.': [0, 0, 0, 0, 2], '?': [6, 1, 2, 0, 2] };
  const { FLAT, CLIP, opt, tex, mottle, strokes, polys, dots, rects, teeth, stamp, shag, hem, flame, hand, joint, def, skull, ring, DARK, HOLE, BONE, PI } = K.brush;
  const LIME = '#c8d894', EYE = '#e4ff80', ROOT = '#e2dea6', dk = (c, t) => K.mix(c, '#140b16', t);
  /* letters stay upright and on the grid whatever they are written on: a tilted line goes up in steps */
  const word = K.word = (p, s, x, y, c, k, o) => { const T = p.tf, l = []; k = k || 1; for (const ch of s) { const g = K.tiny[ch], w = g && g.w || 3, X = Math.round(T[0] * x + T[2] * y + T[4]), Y = Math.round(T[1] * x + T[3] * y + T[5]); (g || []).forEach((r, j) => { for (let b = 0; b < w; b++) if (r & 1 << w - 1 - b) l.push([X + b * k, Y + j * k, k, k]); }); x += (w + 1) * k / Math.max(1, Math.hypot(T[0], T[1])); } p.tf = [1, 0, 0, 1, 0, 0]; rects(p, l, c, opt({ clip: true }, o)); p.tf = T; };
  const wood = (seed, a) => (x, y) => tex(seed)(x, y >> 3) * (a || 0.7), woodH = (seed, a) => (x, y) => tex(seed)(x >> 3, y) * (a || 0.7);

  /* =====================================================================================
     24. The Undersides
     ===================================================================================== */
  /* one big foot, pointing the way s says. The tag was for the hospital */
  function bigfoot(p, x, y, s, c, o) {
    o = o || {}; p.with({ x, y, sx: s }, () => {
      p.blob([[-10, 9], [-11, 0], [-6, -8], [3, -8], [11, -2], [21, 1], [24, 6], [22, 10]], c, { bevel: 6, tex: tex(12, 0.25), dark: o.dark || 0 }); for (let i = 0; i < 4; i++) p.ellipse(23 - i * 4.4, 7.4 + i * 0.7, 3.4 - i * 0.2, 3.2 - i * 0.2, c, { bevel: 2, dark: o.dark || 0 }); dots(p, [[25, 6, 1.5, 1.2], [20.6, 7, 1.2, 1], [16, 7.8, 1.2, 0.9]], '#f6f0c8', { bevel: 0 }); strokes(p, [[[2, -6], [9, -1], [15, 2]], [[-3, -7], [3, -1], [7, 3]]], 1, dk(c, 0.4)); p.ellipse(-5, 3, 2.4, 2, dk(c, 0.12), { bevel: 1 });
    });
  }
  /* the sole of it, coming the other way */
  function sole(p, x, y, r, c) {
    p.with({ x, y, rot: r }, () => {
      p.blob([[-9, 22], [-12, 14], [-9, 2], [-15, -10], [-13, -19], [0, -22], [13, -19], [15, -8], [10, 4], [11, 14], [8, 22], [0, 25]], c, { bevel: 8, tex: tex(12, 0.25) }); p.blob([[-10, -9], [0, -14], [11, -9], [9, -2], [-8, -1]], '#e8b8a0', opt(CLIP, { bevel: 4, tex: tex(12, 0.2) })); p.ellipse(0, 17, 7, 5.6, '#e8b8a0', opt(CLIP, { bevel: 3 })); strokes(p, [[[-9, 1], [0, 3], [9, 0]], [[-8, 5], [0, 7], [8, 4]], [[-7, 10], [0, 11.6], [8, 9]]], 1.2, dk(c, 0.45));
      for (const [a, b, q] of [[-13, -25, 6.4], [-3.6, -29, 4.8], [4.6, -28.4, 4.4], [11.4, -25.6, 4], [16.6, -21, 3.6]]) { p.ellipse(a, b, q, q * 1.1, c, { bevel: 3, tex: tex(12, 0.2) }); p.ellipse(a, b + q * 0.2, q * 0.5, q * 0.5, '#e8b8a0', { bevel: 1, edge: false }); }
      p.rect(4, -8, 9, 5, '#f4ead0', { bevel: 1 }); dots(p, [[8.4, -5.6, 1.2]], '#d8a890');       // a plaster
    });
  }
  function feet(p, o) {
    const C = '#dcae68', CD = '#a8743e', SK = '#c8cc9c', SU = '#54425e', b = o.b, w = (x, y) => (((x - 62 + 90) % 9) < 1 ? -1.3 : wood(31)(x, y));
    const leg = (hx, k, f, s) => { joint(p, [hx, 98 + b], k, [f[0] - s * 2, f[1] - 4], 8.4, 6.6, 5.6, SK, { bevel: 5, tex: tex(12, 0.25), dark: s > 0 ? 0.14 : 0 }); strokes(p, [[-3, 0], [2, 3], [-2, 7], [3, 9]].map(q => [[k[0] + q[0], k[1] + q[1] - 2], [k[0] + q[0] + 1.4, k[1] + q[1] + 1]]), 0.9, '#6a5a50'); };
    if (!o.kick) { leg(74, [78, 116], o.fR, 1); bigfoot(p, o.fR[0], o.fR[1], 1, SK, { dark: 0.12 }); } leg(50, [45, 116], o.fL, -1); bigfoot(p, o.fL[0], o.fL[1], -1, SK);
    // paperwork
    if (!o.kick) { p.line([[o.fL[0] - 21, o.fL[1] + 4], [o.fL[0] - 24, o.fL[1] - 6], [o.fL[0] - 21, o.fL[1] - 13]], 1, '#f4ead0'); p.with({ x: o.fL[0] - 20, y: o.fL[1] - 18, rot: 0.2 }, () => { p.poly([[-6, 6], [-6, -5], [-2, -8], [2, -8], [6, -5], [6, 6]], '#f4ead0', { bevel: 1 }); strokes(p, [[[-3.6, -1], [3.6, -1]], [[-3.6, 2], [2, 2]]], 1, '#a83a40'); }); }
    p.with({ y: b, rot: o.t, ox: 62, oy: 100 }, () => {
      const arm = (s, e, h, r) => { p.ellipse(62 + s * 25, 56, 5, 9, '#2a0c18', FLAT); joint(p, [62 + s * 24, 56], e, h, 7, 6.6, 5.6, SU, { bevel: 4, tex: tex(13, 0.25), dark: s > 0 ? 0.15 : 0 }); const a = Math.atan2(h[1] - e[1], h[0] - e[0]); p.with({ x: h[0], y: h[1], rot: a }, () => p.rect(-1, -5.6, 5, 11, '#f0ead0', { bevel: 2 })); hand(p, h[0] + Math.cos(a) * 4, h[1] + Math.sin(a) * 4, r, 1.35, SK, { spread: o.kick ? 0.9 : 0.5, width: 2.8, thumb: -s, curl: o.kick ? 0 : 0.25 }); };
      p.poly([[79, 8], [87, 11], [99, 42], [86, 106], [78, 106], [92, 40]], CD, { bevel: 2, tex: w, dark: 0.25 }); p.poly([[45, 8], [79, 8], [92, 40], [79, 106], [46, 106], [32, 40]], C, { bevel: 5, tex: w });
      p.part(CD, g => { g.lineWidth = 2; g.moveTo(48, 13); g.lineTo(76, 13); g.lineTo(86.6, 40); g.lineTo(75, 102); g.lineTo(50, 102); g.lineTo(37.6, 40); g.closePath(); g.stroke(); return 'stroked'; }, CLIP); dots(p, [[47, 11, 1.3], [77, 11, 1.3], [35, 40, 1.3], [89, 40, 1.3], [41, 72, 1.3], [83, 72, 1.3]], '#6a4a34');
      // the bottom, where it gave
      p.poly([[46, 107], [48, 96], [53, 101], [57, 93], [62, 100], [67, 92], [72, 101], [76, 95], [79, 107]], '#2a0c18', opt(FLAT, { clip: true })); polys(p, [[[46, 107], [48, 95], [51, 107]], [[60, 107], [62, 97], [65, 107]], [[74, 107], [77, 94], [79, 107]]], '#f4d49a', { bevel: 1, clip: true });
      // face
      p.poly([[46, 30], [52, 24], [51, 18], [59, 21], [65, 16], [69, 22], [78, 21], [76, 29], [82, 36], [76, 42], [77, 51], [69, 50], [62, 56], [56, 50], [47, 52], [49, 43], [42, 38]], '#2a0c18', { bevel: 1 }); p.blob([[51, 34], [54, 24], [62, 21], [70, 24], [73, 34], [70, 45 + o.j * 0.4], [62, 50 + o.j * 0.5], [54, 45 + o.j * 0.4]], SK, { bevel: 6, tex: tex(12, 0.2) }); for (const s of [-1, 1]) { p.ellipse(62 + s * 5, 34, 3.6, 3.4, '#3a2030', FLAT); p.glow(62 + s * 5, 34, 1.6 * o.e, EYE, 6); p.limb(62 + s * 2, 29.4 + o.br, 62 + s * 10, 28.6 - o.br * 0.6, 1.8, 1.2, '#f0ead0', { bevel: 1 }); }
      if (o.j) { p.ellipse(62, 45, 5, 4.6, '#5a1024', FLAT); rects(p, [[59, 41.4, 2, 2.4], [63, 41.4, 2, 2.4]], '#f4ecc8'); } p.ellipse(62, 38, 2.6, 3.4, SK, { bevel: 2, light: 0.1 }); for (const s of [-1, 1]) p.blob([[62, 40.6], [62 + s * 4, 40], [62 + s * 9, 43.6 - o.j * 0.3], [62 + s * 12, 41 - o.j * 0.4], [62 + s * 8, 47 - o.j * 0.3], [62 + s * 2, 44]], '#f0ead0', { bevel: 2, tex: tex(12, 0.3) });
      // the undertaker was very particular about this
      const R = '#a8303a'; word(p, 'THIS', 54, 62, R); word(p, 'WAY', 55, 69, R); word(p, 'UP', 58, 76, R); for (const x of [47, 76]) polys(p, [[[x - 3, 72], [x, 66], [x + 3, 72], [x + 1, 72], [x + 1, 81], [x - 1, 81], [x - 1, 72]]], R, { clip: true }); 
      arm(1, o.eR, o.hR, o.rR); arm(-1, o.eL, o.hL, o.rL);
      p.blob([[42, 9], [48, 1], [58, 4], [66, -1], [76, 3], [83, 9], [74, 12], [62, 10], [52, 13]], '#8a2c44', { bevel: 4, tex: mottle(5, 2, 0.8) }); for (const q of [[[50, 6], [46, 14], [49, 21]], [[72, 6], [76, 12], [73, 17]]]) p.tube(q, 1.8, 0.8, ROOT, { bevel: 1 }); p.ellipse(60, 3, 2.6, 2.2, LIME, { bevel: 1 });
    });
    if (o.kick) { joint(p, [74, 100], [88, 98], [o.fR[0], o.fR[1]], 8.6, 8, 7, SK, { bevel: 5, tex: tex(12, 0.25), dark: 0.1 }); sole(p, o.fR[0], o.fR[1], o.rf, SK); }
  }
  def('undersides_feet', 166, 158, 1.24, (p, o) => p.with({ x: 24, y: 9 }, () => feet(p, o)), [
    { b: 0, t: 0, fL: [40, 137], fR: [84, 137], j: 0, br: 1, e: 1, eR: [104, 70], hR: [100, 86], rR: 1.9, eL: [20, 70], hL: [25, 86], rL: 1.2 }, { b: 2, t: 0.035, fL: [40, 137], fR: [86, 137], j: 0, br: 0, e: 0.8, eR: [105, 70], hR: [102, 87], rR: 1.7, eL: [20, 71], hL: [23, 87], rL: 1.4 },
    { b: 3, t: -0.2, kick: 1, fL: [44, 137], fR: [104, 100], rf: 0.22, j: 9, br: 3, e: 1.4, eR: [104, 48], hR: [112, 34], rR: -0.9, eL: [18, 52], hL: [10, 38], rL: -2 }]);

  /* it started at the feet and has been working up */
  function taproot(p, o) {
    const R = ROOT, D = '#a89a5e', b = o.b, n = (x, y) => ((y + (x >> 3) * 4) % 11 === 0 && (x & 7) < 6 ? -0.45 : 0) + tex(14)(x, y >> 1) * 0.4, tb = (pts, a, c, d) => p.tube(pts, a, c, R, { bevel: Math.max(2, a), tex: n, dark: d || 0 });
    // what it stands on, and what it is still drinking with
    for (const [q, d] of [[[[58, 92 + b], [40, 106], [30, 122], [14, 130]], 0.2], [[[66, 92 + b], [84, 104], [96, 122], [112, 130]], 0.25], [[[60, 94 + b], [54, 112], [44, 124], [34, 133]], 0], [[[64, 94 + b], [72, 112], [80, 124], [90, 133]], 0.05], [[[62, 94 + b], [64, 114], [60, 126], [66, 134]], 0.12]]) tb(q, 6.4, 1.6, d); for (const q of [[[44, 124], [50, 130], [52, 134]], [[80, 124], [76, 130], [76, 134]], [[30, 122], [24, 121], [18, 124]], [[96, 122], [103, 121], [108, 124]]]) tb(q, 2.2, 0.8, 0.1);
    const arm = (s, e, h, r, d) => { tb([[62 + s * 13, 46 + b], [62 + s * 26, 50 + b], e, h], 6, 4, d); tb([[e[0], e[1]], [e[0] + s * 6, e[1] - 4], [e[0] + s * 9, e[1] - 10]], 2.2, 0.8, d); p.with({ x: h[0], y: h[1], rot: r }, () => { for (const [a, l] of [[-0.75, 17], [-0.3, 23], [0.12, 24], [0.55, 18]]) tb([[0, 0], [Math.cos(a) * l * 0.55, Math.sin(a) * l * 0.55 - 2], [Math.cos(a) * l, Math.sin(a) * l + 2]], 3, 0.7, d); tb([[0, 2], [2, s * -8], [8, s * -12]], 2.6, 0.7, d); }); };
    arm(1, o.eR, o.hR, o.rR, 0.16);
    // spine, heart
    tb([[62, 98 + b], [60, 80 + b], [64, 62 + b], [62, 34 + b]], 6.4, 5.4, 0.25); const heart = () => { p.glow(62, 64 + b, 0.5, '#ff5a78', 26 + o.op); p.blob([[47, 58 + b], [51, 48 + b], [61, 52 + b], [71, 47 + b], [77, 57 + b], [73, 70 + b], [62, 82 + b], [51, 71 + b]], '#e04864', { bevel: 8, sheen: 0.8 }); p.glowPath('#ff9aa8', g => { g.ellipse(54, 57 + b, 3 * o.e, 4.6 * o.e, 0.4, 0, 7); }); strokes(p, [[[62, 54 + b], [61, 64 + b], [64, 78 + b]], [[61, 64 + b], [54, 72 + b]], [[62, 60 + b], [70, 66 + b]]], 1.4, '#8a1c3c'); tb([[60, 52 + b], [66, 45 + b], [62, 38 + b]], 3, 2.2, 0.1); tb([[62, 80 + b], [57, 87 + b], [61, 93 + b]], 2.6, 1.6, 0.1); }; if (!o.op) heart();
    // ribs: it has the number right
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const y = 44 + i * 9.4 + b, w = [19, 24, 26, 24, 18][i], q = o.op * (0.5 + i * 0.12); if (o.op) tb([[62 + s * 4, y], [62 + s * (w * 0.8), y - 3 - q * 0.2], [62 + s * (w + 7 + q * 0.3), y - 5 - q * 0.6], [62 + s * (w + 5 + q), y - 9 - q * 0.9]], 3.4, 1, s > 0 ? 0.14 : 0); else tb([[62 + s * 4, y - 2], [62 + s * (w * 0.8), y - 3], [62 + s * w, y + 4], [62 + s * w * 0.78, y + 8.6], [62 + s * w * 0.56, y + 9]], 2.7, 1.5, s > 0 ? 0.14 : 0); } if (o.op) heart();
    tb([[44, 42 + b], [54, 37 + b], [70, 37 + b], [81, 42 + b]], 5.4, 5.4, 0.05); arm(-1, o.eL, o.hL, o.rL, 0);
    // the face is only a first attempt
    p.with({ x: o.hx, y: o.hy + b, rot: o.t }, () => {
      for (const [a, l, k] of [[-0.6, 17, 1], [-0.2, 22, -1], [0.18, 20, 1], [0.6, 16, -1]]) { const X = Math.sin(a) * 8, Y = -21; p.tube([[X, Y], [X + Math.sin(a) * l * 0.5 + k, Y - l * 0.5], [X + Math.sin(a) * l + k * 2, Y - l]], 2.2, 1.2, '#b8d070', { bevel: 1 }); p.ellipse(X + Math.sin(a) * l + k * 2, Y - l, 3.6, 2.2, '#8cba4c', { bevel: 1, rot: a * 2 + k }); }
      p.blob([[0, 26 + o.j], [-7, 16 + o.j * 0.6], [-17, 4], [-19, -10], [-11, -22], [0, -24], [11, -22], [19, -10], [17, 4], [7, 16 + o.j * 0.6]], R, { bevel: 10, tex: n }); p.blob([[-18, -11], [-11, -23], [0, -25], [11, -23], [18, -11], [9, -14], [2, -11], [-8, -15]], '#c85a7c', opt(CLIP, { bevel: 8, tex: n })); strokes(p, [[[-17, -13], [-8, -15], [2, -13]], [[17, -9], [9, -8]], [[-16, 5], [-11, 7]], [[15, 7], [10, 9]], [[-5, 17 + o.j * 0.6], [4, 18 + o.j * 0.6]]], 1.2, D);
      p.blob([[-13, -4], [-8, -8], [-3, -4], [-5, 2], [-11, 2]], '#3a1424', { bevel: 1 }); p.blob([[13, -5], [8, -9], [3, -4], [5, 1], [11, 1]], '#3a1424', { bevel: 1 }); p.glow(-8, -2.6, 1.9 * o.e, EYE, 8); p.glow(8, -3.4, 1.5 * o.e, EYE, 7); tb([[0, -4], [2, 2], [-1, 5]], 2, 1.6, 0);
      if (o.j) { p.blob([[-9, 7], [0, 9], [9, 7], [6, 15 + o.j * 0.6], [0, 18 + o.j * 0.7], [-6, 15 + o.j * 0.6]], '#3a1424', { bevel: 1 }); teeth(p, [-8, 8], [0, 10], [8, 8], 6, 5, '#f8f4d0', { vary: 0.5 }); teeth(p, [-6, 14 + o.j * 0.6], [0, 19 + o.j * 0.6], [6, 14 + o.j * 0.6], 5, -4, '#f8f4d0', { vary: 0.5 }); } else { p.blob([[-9, 8], [0, 10.4], [9, 7], [7, 11], [0, 13.6], [-7, 12]], '#3a1424', FLAT); teeth(p, [-8, 8.6], [0, 10.6], [8, 7.8], 6, 2.8, '#f8f4d0', { vary: 0.6 }); }
      for (const [x, y, l, s] of [[-15, 8, 13, -1], [14, 9, 12, 1], [0, 25 + o.j, 14, 1], [-8, 18 + o.j * 0.6, 10, -1], [8, 18 + o.j * 0.6, 11, 1]]) p.tube([[x, y - 2], [x + s * 2, y + l * 0.5], [x + s * (o.sw + 1), y + l]], 1.5, 0.6, R, { bevel: 1, dark: 0.1 });
    });
  }
  def('undersides_taproot', 172, 174, 1.35, (p, o) => p.with({ x: 24, y: 36 }, () => taproot(p, o)), [
    { b: 0, op: 0, hx: 62, hy: 21, t: 0, j: 0, e: 1, sw: 0, eR: [100, 66], hR: [98, 84], rR: 1.5, eL: [24, 66], hL: [24, 84], rL: 1.6 }, { b: 1.6, op: 0, hx: 63, hy: 21, t: 0.1, j: 0, e: 1.2, sw: 2, eR: [101, 67], hR: [101, 85], rR: 1.35, eL: [23, 67], hL: [21, 85], rL: 1.8 },
    { b: -1, op: 11, hx: 62, hy: 25, t: -0.06, j: 9, e: 1.6, sw: 4, eR: [108, 36], hR: [116, 20], rR: -0.9, eL: [16, 36], hL: [8, 20], rL: -2.25 }]);

  /* the night shift. It is always the night shift */
  function mole(p, o) {
    const F = '#8c84a8', FD = '#6c6488', PK = '#f4a49c', n = mottle(15, 2, 0.35), b = o.b, HAT = '#d8c04c';
    for (const s of [-1, 1]) { p.ellipse(60 + s * 24, 103, 13, 5.4, PK, { bevel: 3, dark: s > 0 ? 0.12 : 0 }); polys(p, [-8, -3, 2, 7].map(u => [[60 + s * 24 + u - 2, 103], [60 + s * 24 + u + 2, 103], [60 + s * 24 + u, 110]]), '#f6f0d0', { bevel: 1, edge: true }); }
    p.tube([[92, 92], [106, 94], [114, 86 + o.tl]], 3, 1.4, PK, { bevel: 2 });
    shag(p, 60, 72 + b, 38, 34, 34, 0.07, F, { bevel: 16, tex: n }, 3); p.blob([[38, 80 + b], [60, 64 + b], [82, 80 + b], [76, 100], [44, 100]], '#b4acc8', opt(CLIP, { bevel: 8, tex: n }));
    // braces and a snap tin
    for (const s of [-1, 1]) p.part('#b83a44', g => { g.lineWidth = 4.4; g.moveTo(60 + s * 20, 50 + b); g.quadraticCurveTo(60 + s * 27, 72 + b, 60 + s * 21, 92); g.stroke(); return 'stroked'; }, opt(CLIP, { bevel: 1 })); p.poly([[25, 87], [95, 87], [89, 107], [66, 107], [60, 102], [54, 107], [31, 107]], '#5a4a44', { bevel: 5, tex: tex(4, 0.4) }); for (const s of [-1, 1]) p.ellipse(60 + s * 21, 91, 2.6, 2.6, '#e0b850', { bevel: 1, sheen: 1 });
    const claw = (s, e, h, r, k) => { joint(p, [60 + s * 30, 62 + b], e, h, 11, 10, 9, F, { bevel: 6, tex: n, dark: s > 0 ? 0.12 : 0 }); p.with({ x: h[0], y: h[1], rot: r, sx: k, sy: k * s }, () => { p.blob([[-6, -10], [8, -13], [17, -8], [18, 6], [10, 13], [-5, 10]], PK, { bevel: 6, tex: tex(5, 0.2) }); for (const [x, y, a] of [[11, -12, -0.5], [17, -7, -0.22], [19, -0.6, 0], [17, 6, 0.25], [10, 12, 0.6]]) p.with({ x, y, rot: a }, () => { p.poly([[-3, -3.2], [6, -3], [17, 0.4], [6, 3], [-3, 3.2]], '#f6f0d0', { bevel: 2 }); }); strokes(p, [[[2, -8], [11, -7]], [[2, -2], [13, -1]], [[2, 4], [11, 5]]], 1, '#b8605c'); }); };
    if (o.up) claw(1, o.eR, o.hR, o.rR, 1.2);
    // knotted by his mother
    if (o.j) p.with({ y: 11 }, () => { p.blob([[42, 58 + b], [60, 64 + b], [78, 58 + b], [72, 68 + b], [60, 71 + b], [48, 68 + b]], '#8cba4c', { bevel: 3 }); dots(p, [[50, 63 + b, 1.2], [57, 67 + b, 1.2], [65, 66 + b, 1.2], [71, 62 + b, 1.2]], '#f4f4d0', { clip: true }); p.poly([[60, 67 + b], [52, 78 + b], [58, 77 + b], [61, 80 + b], [66, 76 + b]], '#8cba4c', { bevel: 2 }); });
    p.with({ x: o.hx, y: o.hy + b, rot: o.t }, () => {
      shag(p, 0, 0, 25, 21, 26, 0.09, F, { bevel: 11, tex: n }, 7); p.blob([[-15, 6], [0, 0], [15, 6], [10, 18 + o.j * 0.3], [0, 21 + o.j * 0.4], [-10, 18 + o.j * 0.3]], '#b4acc8', { bevel: 6, tex: n });
      if (o.j) { p.blob([[-9, 14], [9, 14], [8, 24], [0, 29], [-8, 24]], '#5a1028', { bevel: 1 }); p.ellipse(0, 24.6, 4.6, 3, '#e8687c', { bevel: 1 }); teeth(p, [-8, 14], [0, 16], [8, 14], 5, 5, '#f8f4d8', { fang: [0, 4] }); teeth(p, [-6.6, 24], [0, 29], [6.6, 24], 5, -3, '#f8f4d8'); }
      else teeth(p, [-6, 17.6], [0, 19.6], [6, 17.6], 4, 3.4, '#f8f4d8', { fang: [1, 2] });
      // a nose with fingers
      p.part(PK, g => { for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI + o.st, r = (i % 2 ? 10.6 : 13) + o.j * 0.4, X = Math.cos(a), Y = Math.sin(a) * 0.86; for (let k = 0; k <= 8; k++) { const d = 4 + (r - 4) * k / 8, q = k > 6 ? 2.5 : 1.9; g.moveTo(X * d + q, 8 + Y * d); g.arc(X * d, 8 + Y * d, q, 0, 7); } } }, { bevel: 2, sheen: 0.3 }); p.ellipse(0, 8, 6, 5.2, '#f8bcb0', { bevel: 4, sheen: 0.6 }); dots(p, [[-2.2, 8.4, 1.3, 1.7], [2.2, 8.4, 1.3, 1.7]], '#6a1c34');
      for (const s of [-1, 1]) { p.ellipse(s * 13, -3, 4.6, 3, FD, { bevel: 1 }); strokes(p, [[[s * 9.4, -3], [s * 13, -1.6], [s * 16.6, -3.4]]], 1.6, '#1c1024'); strokes(p, [[[s * 15, 8], [s * 30, 5]], [[s * 15, 11], [s * 30, 13]]], 0.9, '#e8e0f0', { clip: false }); }
      // helmet, candle, dark
      p.part(HAT, g => { g.moveTo(-23, -9); g.bezierCurveTo(-22, -32, 22, -32, 23, -9); g.closePath(); }, { bevel: 9, sheen: 0.8, tex: tex(6, 0.3) }); p.part('#a88c30', g => { g.rect(-2, -26, 4, 16); }, opt(CLIP, { bevel: 1 })); p.limb(-27, -9, 27, -9, 3, 3, HAT, { bevel: 2, sheen: 0.8 }); p.poly([[-7, -23], [7, -23], [5.4, -15], [-5.4, -15]], '#5c5868', { bevel: 2, sheen: 0.8 }); p.rect(-3.4, -34, 6.8, 12, '#f4ecd0', { bevel: 2 }); p.limb(-3, -33, -3.4, -26, 1.3, 1.5, '#fff8e4', { bevel: 1 });
      const k = o.fk, X = o.fx; p.part('#b48cf0', g => { g.moveTo(0, -33); g.bezierCurveTo(-13 * k, -37, -11 * k, -50 * k, X, -62 * k); g.bezierCurveTo(5 * k + X * 0.4, -52 * k, 14 * k, -44 * k, 0, -33); }, { bevel: 0, edge: false, dither: 0 }); p.part('#0c0414', g => { g.moveTo(0, -34); g.bezierCurveTo(-10 * k, -38, -8.6 * k, -49 * k, X * 0.9, -58 * k); g.bezierCurveTo(4 * k + X * 0.4, -50 * k, 11 * k, -44 * k, 0, -34); }, { bevel: 0, edge: false, dither: 0 }); p.part('#4a2c7c', g => { g.moveTo(0, -35); g.bezierCurveTo(-5 * k, -38, -4 * k, -43 * k, X * 0.5, -48 * k); g.bezierCurveTo(3 * k, -43 * k, 5 * k, -40 * k, 0, -35); }, { bevel: 0, edge: false, dither: 0 }); dots(p, [[-13 * k, -48 * k, 1.8], [12 * k + X * 0.5, -55 * k, 2.2], [-6 * k + X, -66 * k + 2, 1.5]], '#0c0414', { edge: false });
    });
    // knotted by his mother
    if (!o.j) { p.blob([[42, 58 + b], [60, 64 + b], [78, 58 + b], [72, 68 + b], [60, 71 + b], [48, 68 + b]], '#8cba4c', { bevel: 3 }); dots(p, [[50, 63 + b, 1.2], [57, 67 + b, 1.2], [65, 66 + b, 1.2], [71, 62 + b, 1.2]], '#f4f4d0', { clip: true }); p.poly([[60, 67 + b], [52, 78 + b], [58, 77 + b], [61, 80 + b], [66, 76 + b]], '#8cba4c', { bevel: 2 }); }
    if (o.up) claw(-1, o.eL, o.hL, o.rL, 1.25); else { claw(1, o.eR, o.hR, o.rR, 1); claw(-1, o.eL, o.hL, o.rL, 1); }
  }
  def('undersides_mole', 168, 160, 1.16, (p, o) => p.with({ x: 23, y: o.up ? 49 : 44 }, () => mole(p, o)), [
    { b: 0, hx: 60, hy: 42, t: 0, j: 0, st: 0, fk: 1, fx: 2, tl: 0, eR: [100, 74], hR: [96, 86], rR: 1.35, eL: [20, 74], hL: [24, 86], rL: 1.8 }, { b: 1.6, hx: 59, hy: 42, t: -0.07, j: 0, st: 0.2, fk: 0.95, fx: -3, tl: -4, eR: [100, 75], hR: [98, 87], rR: 1.2, eL: [20, 75], hL: [22, 87], rL: 1.95 },
    { b: -2, hx: 60, hy: 45, t: 0.05, j: 9, st: 0.1, fk: 1.18, fx: 4, tl: 5, up: 1, eR: [106, 48], hR: [106, 28], rR: -1.3, eL: [2, 56], hL: [6, 67], rL: 0.95 }]);

  /* linen, second-hand */
  function shroudworm(p, o) {
    const W = '#f0a094', WL = '#fcc4b4', SH = '#efe8cc', L = '#a4ac84', b = o.b, seg = (x, y) => (((y + (x - 60) * (x - 60) * 0.004) | 0) % 6 === 0 ? -1.1 : 0) + tex(16)(x, y) * 0.2;
    // the rest of it, folded
    p.tube([[84, 116], [106, 122], [118, 112], [112, 100 + o.tl], [120, 92 + o.tl]], 9, 3, W, { bevel: 7, sheen: 0.4, dark: 0.14, tex: (x, y) => (x % 6 === 0 ? -1.1 : 0) }); p.tube([[36, 116], [60, 124], [90, 118], [100, 110]], 13, 10, W, { bevel: 9, sheen: 0.4, tex: (x, y) => (x % 7 === 0 ? -1.1 : 0) }); p.tube([[32, 112], [14, 118], [12, 126]], 9, 5, W, { bevel: 6, sheen: 0.4, dark: 0.08, tex: (x) => (x % 6 === 0 ? -1.1 : 0) });
    p.tube([[62, 116], [56, 92 + b], [66, 66 + b], [o.hx, o.hy + 10 + b]], 21, 17, W, { bevel: 12, sheen: 0.4, tex: seg }); p.tube([[62, 116], [55, 92 + b], [64, 66 + b], [o.hx, o.hy + 14 + b]], 9, 7, WL, opt(CLIP, { bevel: 5, tex: seg }));
    // the shroud: pins, creases, a monogram that is not its own
    const cape = (s, q, d) => { p.blob(q, SH, { bevel: 7, tex: tex(17, 0.2), dark: d }); }; cape(-1, o.cL, 0); cape(1, o.cR, 0.14); strokes(p, o.fold, 1.8, L); 
    if (!o.j) { p.with({ x: 82, y: 84 + b }, () => { word(p, 'M', -3, -3, '#a8485c'); ring(p, 0, 0, 6, 6, 1, '#a8485c', CLIP); }); p.blob([[34, 100 + b], [40, 97 + b], [42, 103 + b], [37, 106 + b]], '#3a1424', { bevel: 1 }); p.tube([[38, 102 + b], [33, 96 + b], [35, 90 + b + o.w]], 2.6, 2.2, WL, { bevel: 2 }); dots(p, [[34.4, 90 + b + o.w, 0.8], [36.6, 90 + b + o.w, 0.8]], DARK); }
    p.with({ x: o.hx, y: o.hy + b, rot: o.t }, () => {
      // hood
      p.blob([[-29, 14], [-28, -10], [-16, -25], [0, -30], [16, -25], [28, -10], [29, 14], [20, 25], [-20, 25]], SH, { bevel: 9, tex: tex(17, 0.2) }); strokes(p, [[[-23, 16], [-23, -4], [-14, -20]], [[23, 16], [23, -4], [14, -20]], [[0, -30], [-2, -24]], [[8, -28], [7, -23]]], 1.6, L); p.ellipse(0, 2, 21, 22, '#4a1a2c', { bevel: 2 }); p.ellipse(0, 3, 18.6, 19.6, W, { bevel: 11, sheen: 0.4, tex: (x, y) => tex(16)(x, y) * 0.2 });
      strokes(p, [[[-13, -11], [0, -14.6], [13, -11]], [[-8, -14], [0, -16.6], [8, -14]]], 1.2, '#b85c5c');
      if (o.j) { p.ellipse(0, 9, 15, 14, WL, { bevel: 3 }); p.ellipse(0, 9.6, 12.6, 11.6, '#5a0c24', { bevel: 2 }); for (const [r, m, l, c] of [[12.4, 14, 6, '#fff6dc'], [7.4, 9, 4, '#f0dcb8']]) polys(p, Array.from({ length: m }, (_, i) => { const a = i / m * 2 * PI, q = 0.19 * 14 / m; return [[Math.cos(a - q) * r, 9.6 + Math.sin(a - q) * r * 0.92], [Math.cos(a) * (r - l), 9.6 + Math.sin(a) * (r - l) * 0.92], [Math.cos(a + q) * r, 9.6 + Math.sin(a + q) * r * 0.92]]; }), c); p.ellipse(0, 10, 2.6, 2.4, '#1c0410', FLAT); }
      else { p.ellipse(0, 11, 7, 5.6, WL, { bevel: 3 }); p.ellipse(0, 11, 4.8, 3.6, '#5a0c24', FLAT); polys(p, Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 2 * PI; return [[Math.cos(a - 0.3) * 5, 11 + Math.sin(a - 0.3) * 3.8], [Math.cos(a) * 2.4, 11 + Math.sin(a) * 1.8], [Math.cos(a + 0.3) * 5, 11 + Math.sin(a + 0.3) * 3.8]]; }), '#fff6dc'); }
      for (const s of [-1, 1]) { const y = o.j ? -8 : -2; p.ellipse(s * 8.6, y, 4.8, 4.6, '#fff8e8', { bevel: 2 }); p.ellipse(s * 8.6 + o.lk, y + 0.6, 2.4, 2.8, DARK, FLAT); p.glow(s * 8.6 + o.lk, y + 0.4, 0.9 * o.e, EYE, 5); p.poly([[s * 3, y - 1.6 + o.br * 0.4], [s * 3.4, y - 5], [s * 14, y - 5.6], [s * 14, y - 1.8 - o.br * 0.4]], W, { bevel: 1, dark: 0.1 }); }
      // pinned at the top with a lily, since it was going spare
      p.with({ x: 21, y: -17, rot: 0.5 }, () => { for (const a of [-0.9, -0.3, 0.3, 0.9]) p.with({ rot: a }, () => p.blob([[-2.4, 0], [-3, -8], [0, -14], [3, -8], [2.4, 0]], '#fffbe8', { bevel: 2 })); p.limb(0, -2, 0, -9, 1, 1.2, '#e8c040', { bevel: 1 }); p.ellipse(-4, 2, 4.6, 2, '#8cba4c', { bevel: 1, rot: 0.4 }); });
    });
    // tied at the neck
    const nx = (o.hx + 64) / 2, ny = o.hy + 27 + b; if (!o.j) { p.blob([[nx, ny], [nx - 11, ny - 6], [nx - 13, ny + 5]], '#a8485c', { bevel: 2 }); p.blob([[nx, ny], [nx + 11, ny - 6], [nx + 13, ny + 5]], '#a8485c', { bevel: 2 }); p.tube([[nx, ny], [nx - 4, ny + 9], [nx - 3, ny + 16]], 2, 1.6, '#a8485c', { bevel: 1 }); p.tube([[nx, ny], [nx + 5, ny + 8], [nx + 6, ny + 14]], 2, 1.6, '#a8485c', { bevel: 1 }); p.ellipse(nx, ny, 3.4, 3.4, '#c8647a', { bevel: 2 }); }
  }
  const drape = (b, s) => ({ cL: [[52, 48 + b], [38, 56 + b], [27, 78 + b], [22 - s, 104 + b], [32, 112], [42, 106], [50, 112], [58, 104], [56, 78 + b]], cR: [[66, 50 + b], [84, 54 + b], [94, 76 + b], [101 + s, 102 + b], [94, 113], [84, 106], [77, 114], [70, 106], [64, 80 + b]], fold: [[[44, 58 + b], [36, 82 + b], [32, 106]], [[52, 60 + b], [47, 84 + b], [46, 108]], [[74, 60 + b], [78, 72 + b]], [[72, 92 + b], [77, 110]], [[90, 78 + b], [94, 94 + b], [93, 109]]] });
  def('undersides_worm', 150, 150, 1.22, (p, o) => p.with({ x: 13, y: 11 }, () => shroudworm(p, o)), [
    Object.assign({ b: 0, hx: 62, hy: 30, t: 0, j: 0, br: 1, e: 1, lk: 0, w: 0, tl: 0 }, drape(0, 0)), Object.assign({ b: 2, hx: 59, hy: 30, t: -0.1, j: 0, br: 0, e: 0.8, lk: 0.8, w: -3, tl: 5 }, drape(2, 3)),
    { b: 0, hx: 62, hy: 32, t: 0.06, j: 1, br: 3, e: 1.4, lk: 0, w: 0, tl: -5, cL: [[50, 58], [30, 48], [10, 30], [-6, 26], [-4, 44], [2, 50], [0, 62], [12, 68], [16, 80], [34, 82], [54, 84]], cR: [[72, 58], [92, 48], [110, 30], [128, 26], [126, 44], [119, 50], [122, 62], [110, 68], [106, 80], [88, 82], [68, 84]], fold: [[[48, 66], [22, 54], [-2, 36]], [[48, 74], [26, 66], [4, 56]], [[76, 66], [100, 54], [124, 36]], [[76, 74], [98, 66], [118, 56]]] }]);

  /* one of the boxes, from the side: l long, h high, k picks the wood */
  function box(p, x, y, l, h, r, k, o) {
    o = o || {}; const C = ['#dcae68', '#b87848', '#cfc8a0', '#a8705c', '#8c6a4c'][k % 5], w = (X, Y) => (((Y - Math.round(y) + 90) % 8) === 0 ? -1 : 0) + woodH(33 + k, 0.75)(X, Y); p.with({ x, y, rot: r }, () => {
      p.poly([[-l / 2, -h / 2 + 3], [l / 2, -h / 2], [l / 2, h / 2], [-l / 2, h / 2 - 2]], C, { bevel: 4, tex: w, dark: o.dark || 0 }); p.poly([[-l / 2 - 2, -h / 2 + 1], [l / 2 + 2, -h / 2 - 2.4], [l / 2 + 2, -h / 2 + 3], [-l / 2 - 2, -h / 2 + 6]], C, { bevel: 2, tex: w, light: 0.15, dark: o.dark || 0 }); p.rect(l / 2 - 5, -h / 2 + 3, 4, h - 4, dk(C, 0.3), opt(CLIP, { bevel: 1 })); p.rect(-l / 2 + 1, -h / 2 + 6, 4, h - 9, dk(C, 0.3), opt(CLIP, { bevel: 1 }));
      for (const u of o.hd || [-0.3, 0, 0.3]) { p.rect(u * l - 5, -1, 10, 2, '#e0b850', { bevel: 1, sheen: 1 }); p.part('#e0b850', g => { g.lineWidth = 1.8; g.moveTo(u * l - 4, 1); g.quadraticCurveTo(u * l, 7, u * l + 4, 1); g.stroke(); return 'stroked'; }, { bevel: 1, sheen: 1 }); }
    });
  }
  /* the last man in the procession. The rest went home */
  function bearer(p, o) {
    const G = '#b4be86', GD = '#7c8658', n = mottle(18, 2, 0.4), b = o.b, RP = '#e2cc94';
    const knuckle = (x, y, s, k) => { p.blob([[x - 15 * k, y + 8], [x - 16 * k, y - 4], [x - 8 * k, y - 11], [x + 8 * k, y - 11], [x + 16 * k, y - 4], [x + 15 * k, y + 8]], G, { bevel: 7, tex: n }); for (let i = 0; i < 4; i++) p.ellipse(x + (i - 1.5) * 7.6 * k, y + 6, 4.6 * k, 6, G, { bevel: 4, tex: n }); for (let i = 0; i < 4; i++) p.ellipse(x + (i - 1.5) * 7.6 * k, y + 10.4, 2.6 * k, 1.8, '#5c3040', { bevel: 1 }); };
    // fingers over the edge of whatever it is
    const grip = (x, y, s, r) => p.with({ x, y, sx: -s, rot: r }, () => { p.blob([[-9, -11], [2, -13], [7, -4], [7, 7], [2, 13], [-9, 11]], G, { bevel: 6, tex: n }); for (let i = 0; i < 4; i++) { const Y = -10.5 + i * 7, L = [15, 18, 17, 13][i]; p.limb(1, Y, L, Y + 0.6, 4, 3.4, G, { bevel: 3, tex: n }); p.ellipse(L + 0.6, Y + 0.4, 2, 2.2, '#5c3040', { bevel: 1 }); } });
    // feet, flat since the first hundred
    for (const s of [-1, 1]) { p.limb(94 + s * 22, 142, 94 + s * 27, 160, 14, 12, G, { bevel: 9, tex: n, dark: 0.2 }); p.blob([[94 + s * 14, 172], [94 + s * 14, 160], [94 + s * 30, 156], [94 + s * 46, 164], [94 + s * 47, 172]], G, { bevel: 6, tex: n, dark: 0.12 }); dots(p, [0, 1, 2, 3].map(i => [94 + s * (24 + i * 6.6), 170, 2.6, 2]), '#5c3040', { bevel: 1 }); }
    // the pile. o.pile: which of them are still up there
    const P = o.py + b, S = (x, y) => [x + o.px, y + P];
    const put = (x, y, l, h, r, k, q) => { const c = S(x, y); box(p, c[0], c[1], l, h, r + o.pr, k, q); };
    if (!o.thr) { put(98, 13, 78, 17, -0.05, 2, { hd: [-0.25, 0.25] }); }
    put(84, 32, 104, 20, 0.035, 1); 
    // tenants: an arm, a cat who came with the plot, eyes at a knothole
    { const c = S(134, 34); p.poly([[c[0] - 5, c[1] - 8], [c[0] + 30, c[1] - 11], [c[0] + 30, c[1] + 6], [c[0] - 5, c[1] + 6]], '#8a5c64', { bevel: 3, tex: woodH(40, 0.7) }); p.ellipse(c[0] + 14, c[1] - 2, 7, 5, '#2a0c18', FLAT); for (const u of [-2.6, 2.6]) p.glow(c[0] + 14 + u, c[1] - 2, 1.4 * o.e, EYE, 5); }
    put(98, 55, 138, 22, -0.03, 0, { hd: [-0.36, -0.12, 0.14, 0.36] }); put(92, 78, 128, 22, 0.02, 3, { dark: 0.1, hd: [-0.34, 0.34] });
    { const c = S(46, 41); joint(p, [c[0], c[1] + 6], [c[0] - 12, c[1] - 4 + o.wv], [c[0] - 9, c[1] - 17 + o.wv], 3.4, 3, 2.6, BONE, { bevel: 2 }); hand(p, c[0] - 9, c[1] - 18 + o.wv, -1.4 + o.wv * 0.05, 0.9, BONE, { spread: 0.8 }); }
    if (!o.thr) { const c = S(64, 3); p.poly([[c[0] - 8, c[1] + 4], [c[0] - 9, c[1] - 10], [c[0] - 5, c[1] - 16], [c[0] + 4, c[1] - 17], [c[0] + 9, c[1] - 11], [c[0] + 9, c[1] + 3]], '#d4d4bc', { bevel: 4, tex: mottle(19, 2, 0.6) }); strokes(p, [[[c[0], c[1] - 13], [c[0], c[1] - 3]], [[c[0] - 4, c[1] - 9], [c[0] + 4, c[1] - 9]]], 1.8, '#7c7a70'); 
      const q = S(116, 2); p.blob([[q[0] - 9, q[1] + 3], [q[0] - 9, q[1] - 5], [q[0], q[1] - 9], [q[0] + 10, q[1] - 5], [q[0] + 11, q[1] + 3]], '#4a4258', { bevel: 5 }); p.ellipse(q[0] - 7, q[1] - 10, 6.4, 5.6, '#4a4258', { bevel: 4 }); polys(p, [[[q[0] - 13, q[1] - 12], [q[0] - 12, q[1] - 19], [q[0] - 8, q[1] - 15]], [[q[0] - 6, q[1] - 15], [q[0] - 2, q[1] - 19], [q[0] - 1, q[1] - 12]]], '#4a4258', { bevel: 1, edge: true }); for (const u of [-9.6, -4.6]) p.glow(q[0] + u, q[1] - 10, 1.1 * o.e, '#ffd860', 4); p.tube([[q[0] + 9, q[1] + 1], [q[0] + 17, q[1] + 3], [q[0] + 18, q[1] + 11 + o.wv]], 2.2, 1.6, '#4a4258', { bevel: 1 }); }
    // rope: his own arrangement
    for (const x of [58, 128]) { const a = S(x, o.thr ? 23 : 6), c = S(x - 3, 92); p.part(RP, g => { g.lineWidth = 4; g.moveTo(a[0], a[1]); g.lineTo(a[0] + 2, (a[1] + c[1]) / 2); g.lineTo(c[0], c[1]); g.stroke(); return 'stroked'; }, opt(CLIP, { bevel: 2, tex: (x, y) => ((x + y) % 4 < 2 ? 0.6 : -0.7) })); }
    // a wreath, for somebody. The card has come off
    { const c = S(152, 74); p.with({ x: c[0] - 4, y: c[1] }, () => { ring(p, 0, 0, 10, 10, 6.4, '#6c9a48', { bevel: 3, tex: mottle(20, 2, 1.4) }); dots(p, [[-8, -6, 2], [8, -7, 2], [0, 11, 2.2], [10, 5, 2], [-10, 5, 2]], '#e04864', { bevel: 1, edge: true }); p.poly([[-3, 8], [3, 8], [6, 21], [0, 17], [-5, 21]], '#f0e8cc', { bevel: 1 }); }); }
    // upper pair: for holding
    const up = (s, e, h, r) => { joint(p, [94 + s * 40, 100 + b], e, h, 12, 9.4, 8, G, { bevel: 7, tex: n, dark: s > 0 ? 0.2 : 0.1 }); grip(h[0], h[1], s, r); };
    if (!o.thr) { up(-1, o.uL, o.vL, o.wL); up(1, o.uR, o.vR, o.wR); }
    // trunk: vest, braces of rope, and the shoulder that sits lower
    p.blob([[38, 104 + b], [50, 88 + b], [94, 82 + b], [138, 88 + b], [150, 104 + b], [140, 132 + b], [122, 152], [66, 152], [48, 132 + b]], G, { bevel: 22, tex: n }); p.poly([[60, 90 + b], [128, 90 + b], [132, 128 + b], [122, 154], [66, 154], [56, 128 + b]], '#8c2c48', opt(CLIP, { bevel: 12, tex: tex(21, 0.35) })); for (const s of [-1, 1]) strokes(p, [[[94 + s * 34, 92 + b], [94 + s * 33, 122 + b], [94 + s * 26, 152]]], 2, '#5c1830'); dots(p, [[80, 142, 2, 2], [94, 144, 2, 2], [108, 142, 2, 2]], '#e0b850', { bevel: 1 }); p.poly([[108, 122 + b], [124, 120 + b], [124, 134 + b], [110, 137 + b]], '#b8486a', opt(CLIP, { bevel: 2 })); strokes(p, [[[108, 122 + b], [124, 120 + b], [124, 134 + b], [110, 137 + b], [108, 122 + b]]], 1, '#f0d8b0', { tex: (x, y) => ((x + y) & 1 ? 2 : -4) });
    // lower pair: for standing
    const low = (s, e, h) => { p.ellipse(94 + s * 50, 105 + b, 18, 17, G, { bevel: 10, tex: n, dark: s > 0 ? 0.1 : 0 }); joint(p, [94 + s * 51, 106 + b], e, [h[0], h[1] - 4], 15, 12.6, 11, G, { bevel: 9, tex: n, dark: s > 0 ? 0.1 : 0 }); p.part(RP, g => { g.lineWidth = 3; g.moveTo(h[0] - 12, h[1] - 14); g.quadraticCurveTo(h[0], h[1] - 9, h[0] + 12, h[1] - 14); g.stroke(); return 'stroked'; }, opt(CLIP, { bevel: 1, tex: x => (x & 2 ? 0.6 : -0.6) })); knuckle(h[0], h[1], s, 1); };
    if (!o.thr) { low(1, o.eR, o.hR); low(-1, o.eL, o.hL); } else low(1, o.eR, o.hR), low(-1, o.eL, o.hL);
    // the face of somebody who said yes
    p.with({ x: o.hx, y: o.hy + b, rot: o.t, sx: o.hs, sy: o.hs }, () => {
      p.blob([[-20, 14], [-15, 28 + o.j], [0, 34 + o.j * 1.2], [15, 28 + o.j], [20, 14]], G, { bevel: 8, tex: n, dark: 0.12 }); for (const s of [-1, 1]) { p.blob([[s * 22, -2], [s * 36, -8], [s * 38, 2], [s * 30, 10], [s * 22, 8]], G, { bevel: 4, tex: n, dark: s > 0 ? 0.12 : 0 }); ring(p, s * 33, 7, 3, 3.6, 1.8, '#e0b850', { bevel: 1, sheen: 1 }); }
      p.blob([[-26, 6], [-24, -14], [-12, -25], [12, -25], [24, -14], [26, 6], [18, 18], [0, 22], [-18, 18]], G, { bevel: 12, tex: n });
      if (o.j) { p.blob([[-15, 13], [0, 11], [15, 13], [13, 24 + o.j], [0, 29 + o.j], [-13, 24 + o.j]], '#4a0c20', { bevel: 1 }); p.ellipse(0, 25 + o.j, 8, 4, '#d85a70', { bevel: 2 }); teeth(p, [-13, 13], [0, 12], [13, 13], 6, 5, '#f4eccc', { blunt: 1 }); } else { strokes(p, [[[-13, 20], [-6, 16], [0, 17], [7, 15], [14, 19]]], 2.4, '#3a2030'); }
      for (const s of [-1, 1]) p.poly([[s * 9, 21 + o.j * 0.9], [s * 15, 19 + o.j * 0.9], [s * 14, 7 + o.j * 0.5]], '#f8f0d0', { bevel: 2 });      // underbite
      p.blob([[-7, 9], [-8, 2], [-3, -4], [3, -4], [8, 2], [7, 9], [0, 11]], G, { bevel: 5, tex: n, light: 0.1 }); dots(p, [[-3.4, 7.6, 1.6, 1.2], [3.4, 7.6, 1.6, 1.2]], '#4a3440');
      for (const s of [-1, 1]) { p.ellipse(s * 13, -2, 7, 6, GD, { bevel: 2 }); p.blob([[s * 7, 3], [s * 13, 8], [s * 19, 3], [s * 13, 5]], '#8a5468', { bevel: 1 }); p.ellipse(s * 13, -2.6, 4.8, 4, '#2a1020', FLAT); p.glow(s * 13, -2, 2.1 * o.e, '#ffd860', 8 * o.e); p.poly([[s * 5, -5 + o.br], [s * 6, -9], [s * 20, -10], [s * 20, -3.4 - o.br * 0.6]], G, { bevel: 2, tex: n, dark: 0.06 }); p.limb(s * 4, -10 + o.br, s * 20, -12 - o.br * 0.4, 3, 2, '#e8e4c4', { bevel: 2, tex: tex(22, 0.4) }); }
      strokes(p, [[[-10, -18], [0, -16.6], [10, -18]], [[-8, -21.6], [0, -20.4], [8, -21.6]]], 1.4, GD);
      // the hat they gave him for the day
      p.with({ x: -2, y: -23, rot: -0.12 }, () => { p.ellipse(0, 0, 19, 4, '#38304a', { bevel: 2 }); p.poly([[-12, 0], [-11, -14], [11, -14], [12, 0]], '#38304a', { bevel: 4, sheen: 0.4 }); p.rect(-12, -5, 24, 4, '#c04864', { bevel: 1, clip: true }); });
      for (const [x, y] of o.sw) p.blob([[x, y - 4], [x + 2.4, y + 1], [x, y + 3], [x - 2.4, y + 1]], '#bce0e8', { bevel: 1, sheen: 1 });
    });
    if (o.thr) { // the lightest one first
      const c = o.thr; joint(p, [54, 98 + b], o.uL, o.vL, 12, 10, 8.6, G, { bevel: 7, tex: n }); joint(p, [134, 98 + b], o.uR, o.vR, 12, 10, 8.6, G, { bevel: 7, tex: n, dark: 0.12 }); p.with({ x: c[0], y: c[1], rot: c[2] }, () => {
        box(p, 0, 0, 120, 26, 0, 2, { hd: [-0.36, 0.36] }); p.poly([[-26, 0], [-20, -9], [-9, -7], [0, -11], [10, -7], [21, -10], [27, -1], [18, 9], [2, 8], [-16, 10]], '#2a0c18', { bevel: 1 }); skull(p, 0, -3, 0.82, { eyes: '#ffd860', jaw: 5 }); for (const s of [-1, 1]) for (const u of [0, 3.2, 6.4]) p.limb(s * (15 + u), 6, s * (15 + u), 13, 1.5, 1.3, BONE, { bevel: 1 }); });
      grip(o.vL[0], o.vL[1], -1, o.wL); grip(o.vR[0], o.vR[1], 1, o.wR); }
  }
  def('undersides_bearer', 196, 204, 1.3, (p, o) => p.with({ x: 4, y: 26 }, () => bearer(p, o)), [
    { b: 0, px: 0, py: 0, pr: 0, e: 1, wv: 0, hx: 94, hy: 114, hs: 1, t: 0, j: 0, br: 0, uL: [16, 88], vL: [23, 62], wL: 0.1, uR: [172, 88], vR: [165, 62], wR: -0.1, eL: [24, 134], hL: [28, 162], eR: [164, 134], hR: [160, 162], sw: [[27, -16]] },
    { b: 2.4, px: -2, py: 1, pr: -0.03, e: 0.75, wv: -3, hx: 93, hy: 115, hs: 1, t: -0.05, j: 0, br: -1, uL: [15, 91], vL: [21, 66], wL: 0.05, uR: [173, 89], vR: [164, 62], wR: -0.12, eL: [23, 136], hL: [28, 162], eR: [165, 135], hR: [160, 162], sw: [[28, -8], [-27, -14]] },
    { b: 5, px: 0, py: 14, pr: 0.03, e: 1.6, wv: 9, hx: 94, hy: 118, hs: 1.06, t: 0.04, j: 9, br: 4, thr: [94, 24, -0.1], uL: [12, 68], vL: [32, 30], wL: -0.1, uR: [176, 62], vR: [154, 20], wR: -0.1, eL: [24, 136], hL: [28, 162], eR: [164, 136], hR: [160, 162], sw: [[30, -20], [-31, -16]] }]);

  /* =====================================================================================
     25. The Waiting List
     ===================================================================================== */
  const MARB = '#d4d0d4', RAW = '#6c82ac', WAX = '#d8342e', WAXD = '#941c28', PAPER = '#f4ecd4', GOLD = '#e8b84a', vein = (x, y) => (Math.abs(tex(41)(x >> 3, (y + x) >> 3)) < 0.06 ? -0.5 : 0) + tex(42)(x, y) * 0.18, hewn = (x, y) => (((x * 2 + y + (y >> 3) * 5) % 9) < 1.5 ? -0.7 : 0) + mottle(43, 2, 0.6)(x, y);
  const chip = (p, pts, d, l) => p.poly(pts, RAW, { bevel: 3, tex: hewn, dark: d || 0, light: l || 0 });
  const waxseal = (p, x, y, r, rib) => { if (rib) for (const s of [-1, 1]) p.poly([[x, y], [x + s * r, y + 1], [x + s * r * 1.3, y + r * 2.8], [x + s * r * 0.7, y + r * 2.3], [x + s * r * 0.1, y + r * 2.8]], s < 0 ? '#b82c38' : WAXD, { bevel: 1 }); p.blob([0, 1, 2, 3, 4, 5, 6].map(i => { const a = i / 7 * 2 * PI, q = r * (i & 1 ? 1.18 : 0.98); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), WAX, { bevel: 2, sheen: 1 }); p.ellipse(x, y, r * 0.55, r * 0.55, WAXD, { bevel: 1 }); };

  /* one side of her is very moving */
  function angel(p, o) {
    const b = o.b, B = opt({ bevel: 5, tex: vein }, {});
    // plinth
    p.poly([[36, 154], [126, 154], [130, 166], [32, 166]], MARB, { bevel: 3, tex: vein, dark: 0.1 }); p.poly([[84, 154], [126, 154], [130, 166], [84, 166]], RAW, opt(CLIP, { bevel: 2, tex: hewn })); word(p, 'ON ACCOUNT', 39, 158, '#4a5470');
    // the wing that was paid for
    p.with({ x: 58, y: 62 + b, rot: o.w }, () => { const F = [[-2.75, 62], [-2.5, 66], [-2.25, 64], [-2.0, 58], [-1.75, 48]]; F.forEach(([a, l], i) => p.with({ rot: a + PI }, () => { p.blob([[2, -5], [-l * 0.5, -8], [-l * 0.92, -5], [-l, 1], [-l * 0.86, 5], [-l * 0.4, 6], [2, 5]], MARB, { bevel: 4, tex: vein, dark: 0.16 - i * 0.02 }); p.line([[-4, 0], [-l * 0.9, 0]], 1, '#a8a8b8', { clip: true }); })); [[-2.9, 38], [-2.6, 42], [-2.3, 40], [-1.95, 34]].forEach(([a, l]) => p.with({ rot: a + PI }, () => p.blob([[2, -5], [-l * 0.6, -7], [-l, -1], [-l * 0.8, 5], [2, 5]], '#e2dcd8', { bevel: 4, tex: vein }))); p.blob([[-14, -14], [2, -16], [8, -2], [2, 10], [-10, 6]], '#e2dcd8', { bevel: 6, tex: vein }); });
    // and the one that was not
    p.poly([[108, 58 + b], [126, 34 + b], [146, 30 + b], [150, 52 + b], [142, 76 + b], [118, 82 + b]], RAW, { bevel: 4, tex: hewn, dark: 0.22 }); p.part('#f8fbff', g => { g.lineWidth = 1.4; g.setLineDash([4, 3]); g.moveTo(114, 60 + b); g.quadraticCurveTo(132, 34 + b, 144, 38 + b); g.moveTo(116, 68 + b); g.quadraticCurveTo(134, 48 + b, 146, 50 + b); g.moveTo(118, 76 + b); g.quadraticCurveTo(134, 62 + b, 143, 64 + b); g.stroke(); g.setLineDash([]); return 'stroked'; }, CLIP);
    // finished: robe
    p.poly([[80, 58 + b], [60, 60 + b], [50, 74 + b], [50, 100], [42, 154], [80, 156]], MARB, { bevel: 9, tex: vein }); strokes(p, [[[62, 72 + b], [58, 108], [50, 152]], [[69, 80 + b], [66, 116], [60, 153]], [[76, 90 + b], [74, 120], [70, 153]]], 2.6, '#9c9cb0'); strokes(p, [[[65, 74 + b], [61, 110], [54, 152]], [[72, 84 + b], [69, 118], [64, 153]]], 1.3, '#ffffff'); p.part(GOLD, g => { g.lineWidth = 4; g.moveTo(48, 98); g.quadraticCurveTo(64, 104, 81, 100); g.stroke(); return 'stroked'; }, opt(CLIP, { bevel: 1, sheen: 1 })); p.ellipse(56, 153, 8, 4, '#e2dcd8', { bevel: 3 }); for (const u of [-5, -1.6, 1.8, 4.8]) p.ellipse(54 + u, 156, 2, 1.6, '#e2dcd8', { bevel: 1 });
    // not finished: rock, in the rough shape of the invoice
    p.poly([[80, 54 + b], [108, 50 + b], [118, 62 + b], [115, 96], [122, 118], [118, 156], [80, 156]], RAW, { bevel: 5, tex: hewn }); polys(p, [[[80, 60 + b], [96, 66 + b], [92, 96], [80, 104]], [[100, 104], [118, 98], [118, 126], [104, 134]], [[84, 128], [98, 138], [94, 156], [80, 156]]], dk(RAW, 0.16), { bevel: 2, clip: true, tex: hewn }); polys(p, [[[98, 54 + b], [112, 58 + b], [110, 84], [98, 92]], [[84, 108], [98, 104], [100, 130], [86, 124]]], K.mix(RAW, '#c8d8f0', 0.3), { bevel: 2, clip: true, tex: hewn });
    strokes(p, [[[80, 52 + b], [81, 156]]], 2, '#5c6a84'); p.part('#f8fbff', g => { g.lineWidth = 1.3; for (const y of [78, 100, 122, 144]) { g.moveTo(83, y); g.lineTo(119, y); } g.moveTo(99, 54); g.lineTo(99, 154); g.stroke(); return 'stroked'; }, opt(CLIP, { tex: (x, y) => ((x * 3 + y) % 7 < 2 ? -6 : 0) }));
    p.with({ x: 103, y: 112, rot: 0.1 }, () => { p.poly([[-12, -12], [12, -12], [12, 13], [-12, 13]], PAPER, { bevel: 1 }); word(p, 'UN', -4, -10, WAXD); word(p, 'PAID', -7, -3, WAXD); strokes(p, [[[-8, 5], [8, 5]]], 1, '#8a7c78', { clip: true }); waxseal(p, 6, 10, 4.4, 0); });
    // arms. That one is a hand, and that one is an estimate
    const rough = () => { p.poly([[102, 58 + b], [118, 58 + b], [o.rE[0] + 9, o.rE[1] - 4], [o.rE[0] - 6, o.rE[1] + 10], [100, 74 + b]], RAW, { bevel: 4, tex: hewn, dark: 0.08 }); p.with({ x: o.rE[0], y: o.rE[1], rot: o.rr }, () => { p.poly([[-10, -9], [12, -11], [38, -15], [44, 0], [40, 15], [12, 11], [-8, 10]], RAW, { bevel: 5, tex: hewn }); polys(p, [[[10, -8], [36, -12], [38, -2], [14, 0]]], K.mix(RAW, '#c8d8f0', 0.35), { bevel: 2, clip: true, tex: hewn }); strokes(p, [[[27, -13], [27, 13]], [[28, -5], [43, -5]], [[28, 1], [43, 1]], [[28, 7], [42, 7]]], 1.4, '#f8fbff'); }); };
    const fine = () => { joint(p, [60, 68 + b], o.lE, o.lH, 9, 7, 5, MARB, { bevel: 5, tex: vein }); p.blob([[52, 60 + b], [66, 60 + b], [70, 74 + b], [(o.lE[0] + 62) / 2, (o.lE[1] + 70) / 2 + 10], [o.lE[0] - 5, o.lE[1] + 4], [o.lE[0] - 4, o.lE[1] - 6]], '#e2dcd8', { bevel: 5, tex: vein }); hand(p, o.lH[0], o.lH[1], o.lr, 1.3, '#e2dcd8', { spread: o.j ? 1 : 0.3, width: 2.7, thumb: 1 }); };
    if (!o.j) { rough(); fine(); }
    p.with({ x: 81, y: 35 + b, rot: o.t, sx: 1.22, sy: 1.22 }, () => {
      // halo, half
      p.part(GOLD, g => { g.lineWidth = 4; g.ellipse(0, -24, 25, 6, 0, PI * 0.5, PI * 1.5); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 1 }); p.part('#f8fbff', g => { g.lineWidth = 1.6; g.setLineDash([5, 4]); g.ellipse(0, -24, 25, 6, 0, -PI * 0.5, PI * 0.5); g.stroke(); g.setLineDash([]); return 'stroked'; }, { bevel: 0, edge: false });
      p.poly([[-7, 10], [7, 10], [8, 24], [-9, 24]], MARB, { bevel: 4, tex: vein, dark: 0.15 });
      p.blob([[-17, -2], [-14, -14], [0, -19], [14, -14], [17, -2], [12, 11], [0, 18], [-12, 11]], '#e2dcd8', { bevel: 9, tex: vein }); for (const [x, y, r] of [[-15, 3, 5], [-17, -5, 5.6], [-14, -13, 6], [-7, -18, 6], [-1, -20, 5]]) p.ellipse(x, y, r, r, '#b4aec0', { bevel: 3, tex: vein }); p.ellipse(-9, 6, 3.6, 2.6, '#f0c0b8', CLIP);
      if (o.j) { p.ellipse(-7, -1, 4, 3.4, '#2a3048', FLAT); p.glow(-7, -1, 2 * o.e, '#a8e4ff', 9); } else { dots(p, [[-7, -1.6, 4, 2.6]], '#d8d4dc'); strokes(p, [[[-11, -0.6], [-7, 1.4], [-3, -0.2]]], 1.5, '#4a4c64'); } strokes(p, [[[-12, -6 + o.j], [-7, -7.4], [-2, -5.6 + o.j * 2]]], 1.2, '#8a8ca0');
      if (o.j) { p.blob([[-7, 8], [0, 7], [1, 14], [-5, 14]], '#2a3048', { bevel: 1 }); } else strokes(p, [[[-6, 9.6], [-3, 11.4], [0, 10.6]]], 1.8, '#c04858'); p.poly([[-2, -4], [0, -5], [0, 6], [-4, 5]], '#ffffff', { bevel: 1 });
      // the other half has got as far as the grid
      p.poly([[0, -22], [15, -22], [21, -8], [19, 12], [9, 20], [0, 19]], RAW, { bevel: 4, tex: hewn }); polys(p, [[[2, -16], [12, -18], [15, -6], [4, -4]], [[2, 7], [12, 6], [9, 16], [2, 15]]], K.mix(RAW, '#c8d8f0', 0.35), { bevel: 2, clip: true, tex: hewn }); p.part('#f8fbff', g => { g.lineWidth = 1; for (const v of [-13, 6]) { g.moveTo(1, v); g.lineTo(20, v); } g.moveTo(9, -21); g.lineTo(9, 18); g.stroke(); return 'stroked'; }, opt(CLIP, { alpha: 0.4 })); p.part('#f8fbff', g => { g.lineWidth = 1.6; g.ellipse(9, 0, 6, 4.4, 0, 0, 7); g.moveTo(3, -7); g.quadraticCurveTo(9, -10, 16, -6); if (o.j) g.ellipse(3, 11, 6, 4, 0, -PI / 2, PI / 2); else { g.moveTo(1, 12); g.quadraticCurveTo(6, 13, 10, 9); } g.stroke(); return 'stroked'; }, CLIP); p.ellipse(9, 0, 3, 3, '#1c2440', { bevel: 1 }); p.glow(9, 0, 1.6 * o.e, '#ff6a48', 7 * o.e); strokes(p, [[[0, -21], [0.6, 19]]], 1.6, '#5c6a84');
    });
    if (o.j) { fine(); rough(); for (const [x, y, r, a] of [[128, 12, 4, 0.4], [140, 26, 3, 1], [96, 6, 3, 0.7], [110, 2, 2.4, 0]]) p.with({ x, y, rot: a }, () => p.poly([[-r, r * 0.6], [-r * 0.4, -r], [r, -r * 0.4], [r * 0.6, r]], RAW, { bevel: 1 })); }
  }
  def('waitinglist_angel', 176, 176, 1.38, (p, o) => p.with({ x: 18, y: 6 }, () => angel(p, o)), [
    { b: 0, w: 0, t: 0, j: 0, e: 1, rE: [122, 82], rr: 1.45, lE: [42, 82], lH: [50, 94], lr: 0.2 }, { b: 1, w: -0.15, t: -0.06, j: 0, e: 1.4, rE: [122, 83], rr: 1.38, lE: [41, 83], lH: [50, 93], lr: 0 },
    { b: 2, w: 0.2, t: 0.09, j: 1, e: 1.7, rE: [126, 48], rr: -1.3, lE: [36, 72], lH: [24, 56], lr: -2.2 }]);

  /* he is on piece work */
  function mason(p, o) {
    const SK = '#c8bcb8', SH = '#e8e0d0', AP = '#a8643c', TR = '#5c4a50', ST = '#b8c0cc', b = o.b, n = tex(44, 0.25), dust = (x, y) => (tex(45)(x, y) > 0.62 ? 0.9 : tex(44)(x, y) * 0.25);
    for (const s of [-1, 1]) { p.limb(66 + s * 11, 94, 66 + s * 14, 120, 9, 7.4, TR, { bevel: 5, tex: dust, dark: s > 0 ? 0.14 : 0 }); p.blob([[66 + s * 6, 130], [66 + s * 8, 119], [66 + s * 20, 118], [66 + s * 31, 124], [66 + s * 32, 130]], '#4a3430', { bevel: 4, tex: dust }); strokes(p, [[[66 + s * 12, 120], [66 + s * 20, 122]], [[66 + s * 14, 124], [66 + s * 21, 125]]], 1, '#e0c8a0'); }
    const mallet = () => { joint(p, [88, 58 + b], o.eR, o.hR, 9, 8, 6, SH, { bevel: 5, tex: dust, dark: 0.12 }); p.with({ x: o.hR[0], y: o.hR[1], rot: o.rR }, () => { p.limb(0, 14, 0, -26, 2.8, 2.6, '#b88048', { bevel: 2, tex: wood(46) }); p.poly([[-13, -48], [13, -48], [16, -24], [-16, -24]], '#d8a868', { bevel: 6, tex: wood(47) }); p.ellipse(0, -48, 13, 3.4, '#e8c08c', { bevel: 2 }); strokes(p, [[[-14, -30], [14, -30]], [[-13, -42], [13, -42]]], 1.6, '#8a5c34'); p.ellipse(0, 0, 6.4, 6, SK, { bevel: 3, tex: n }); for (const u of [-3.6, 0, 3.6]) p.limb(-5, u, 4, u - 0.6, 1.9, 1.7, SK, { bevel: 1 }); }); };
    if (!o.j) mallet();
    p.blob([[40, 58 + b], [52, 50 + b], [80, 50 + b], [92, 58 + b], [92, 80 + b], [86, 100], [46, 100], [40, 80 + b]], SH, { bevel: 11, tex: dust }); strokes(p, [[[48, 58 + b], [50, 78 + b]], [[85, 58 + b], [83, 78 + b]]], 1.4, '#b8a898');
    p.poly([[52, 60 + b], [80, 60 + b], [84, 82 + b], [90, 112], [42, 112], [48, 82 + b]], AP, { bevel: 4, tex: dust }); strokes(p, [[[54, 61 + b], [56, 50 + b]], [[78, 61 + b], [76, 50 + b]]], 2.4, '#6a3c24'); strokes(p, [[[47, 85 + b], [66, 88 + b], [86, 85 + b]]], 2, '#6a3c24'); p.poly([[52, 92], [80, 92], [79, 105], [53, 105]], K.mix(AP, '#5a2c1c', 0.3), { bevel: 2, clip: true }); 
    // a pocket of capitals. He is hoping for a double-barrelled one
    for (const [x, y, c, r] of [[55, 84, 'R', -0.2], [64, 82, 'I', 0], [72, 84, 'P', 0.15]]) p.with({ x: x + 2, y: y + 5, rot: r }, () => { p.rect(-4, -5, 8.6, 12, '#d8dce4', { bevel: 1 }); word(p, c, -1, -3, '#3a4460'); }); p.poly([[52, 95], [80, 95], [79, 105], [53, 105]], K.mix(AP, '#5a2c1c', 0.22), { bevel: 2, clip: true, tex: dust });
    p.with({ x: o.hx, y: o.hy + b, rot: o.t }, () => {
      p.poly([[-7, 12], [7, 12], [8, 24], [-8, 24]], SK, { bevel: 3, dark: 0.2 }); p.blob([[-16, 19], [0, 25], [16, 19], [12, 28], [0, 32], [-12, 28]], WAX, { bevel: 3, tex: n }); dots(p, [[-8, 24, 1], [0, 28, 1], [8, 24, 1]], '#ffe8d8', { clip: true });
      for (const s of [-1, 1]) p.ellipse(s * 18, 1, 4, 6, SK, { bevel: 2, tex: n }); p.blob([[-17, 2], [-16, -10], [0, -17], [16, -10], [17, 2], [13, 13 + o.j * 0.5], [0, 19 + o.j], [-13, 13 + o.j * 0.5]], SK, { bevel: 8, tex: n }); dots(p, [[-11, 7, 3.4, 2.4], [11, 8, 3.4, 2.4]], '#f0ece8', opt(CLIP, { tex: tex(5, 0.8) }));
      // one eye for the line, one closed for the other line
      if (o.sq) { strokes(p, [[[-11, -0.6], [-7, 1], [-3, 0]]], 2, '#4a3440'); strokes(p, [[[-11, 3], [-7, 3.6]], [[-12, -2], [-14, -4]]], 1, '#8a7478'); } else { p.ellipse(-7, 0, 4, 3.6, '#3a2430', FLAT); p.glow(-7, 0, 1.6 * o.e, '#ffd070', 6); } p.ellipse(7, -0.4, 4.6, 4.4, '#3a2430', FLAT); p.glow(7, -0.4, 2 * o.e, '#ffd070', 7); p.limb(-3, -6 + o.br, -13, -5 - o.br * 0.4, 2, 1.4, '#f4f0ec', { bevel: 1 }); p.limb(3, -7 + o.br, 13, -8 - o.br * 0.6, 2, 1.4, '#f4f0ec', { bevel: 1 });
      p.ellipse(0, 4, 3.6, 4, SK, { bevel: 3, light: 0.15 });
      if (o.j) { p.blob([[-8, 10], [8, 10], [6, 17 + o.j * 0.6], [-6, 17 + o.j * 0.6]], '#4a1424', { bevel: 1 }); rects(p, [[-6, 10, 3, 3.4], [-1.4, 10, 3, 4], [4, 10, 2.4, 3]], '#f4e8c0'); } else { p.blob([[-8, 11], [0, 9.6], [8, 11], [6, 14], [-6, 14]], '#4a1424', FLAT); rects(p, [[-5, 11, 2.6, 2], [0, 10.6, 2.6, 2.6]], '#f4e8c0'); for (const [x, l] of [[4, 8], [5.6, 6]]) p.limb(x, 12.6, x + l, 14 + l * 0.5, 0.9, 0.8, ST, { bevel: 0 }); }
      // the hat, folded from yesterday
      p.poly([[-22, -9], [0, -36], [22, -9]], PAPER, { bevel: 3 }); p.poly([[-24, -8], [-20, -17], [20, -17], [24, -8], [0, -5]], PAPER, { bevel: 2, light: 0.1 }); word(p, 'DEATHS', -12, -14, '#5a5464'); strokes(p, [[[-6, -24], [6, -24]], [[-9, -21], [8, -21]]], 1, '#a89c94'); p.limb(-18, -3, -27, -13, 1.6, 1.4, '#e0a83c', { bevel: 1 }); p.ellipse(-27.6, -13.8, 1.3, 1.3, '#3a2430', FLAT);
    });
    // the other hand. He says that he hardly notices
    joint(p, [44, 58 + b], o.eL, o.hL, 9, 8, 7, SH, { bevel: 5, tex: dust }); p.with({ x: o.hL[0], y: o.hL[1], rot: o.rL, sx: o.sL, sy: o.sL }, () => { p.ellipse(1, 0, 7, 7, SK, { bevel: 3, tex: n }); p.rect(4, -7, 9, 14, '#8a5c3c', { bevel: 3, tex: n }); for (const u of [6, 10]) p.rect(u, -7.6, 1.8, 15, '#e0b850', { bevel: 1, sheen: 1 }); p.poly([[12, -4], [32, -4], [40, -8], [44, -8], [44, 8], [40, 8], [32, 4], [12, 4]], ST, { bevel: 3, sheen: 1 }); p.poly([[40, -8], [45, -8], [45, 8], [40, 8]], '#f4faff', opt(CLIP, { bevel: 1 })); });
    if (o.j) { mallet(); for (const [x, y, a, l] of [[o.hL[0] - 32, o.hL[1] + 4, 3.4, 8], [o.hL[0] - 28, o.hL[1] + 22, 2.4, 9], [o.hL[0] - 6, o.hL[1] + 30, 1.6, 8]]) p.limb(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 1.4, 0.6, '#fff0c0', { bevel: 0 }); }
  }
  def('waitinglist_mason', 174, 162, 1.26, (p, o) => p.with({ x: 25, y: 30 }, () => mason(p, o)), [
    { b: 0, hx: 66, hy: 28, t: 0, j: 0, e: 1, br: 0, eR: [107, 68], hR: [107, 78], rR: 2.72, eL: [26, 72], hL: [28, 86], rL: 1.9, sL: 1 }, { b: 1.6, hx: 65, hy: 28, t: -0.12, j: 0, sq: 1, e: 1.4, br: 0, eR: [107, 69], hR: [108, 79], rR: 2.66, eL: [24, 72], hL: [22, 82], rL: 0.9, sL: 1 },
    { b: -1, hx: 67, hy: 29, t: 0.08, j: 7, e: 1.5, br: 3, eR: [112, 44], hR: [108, 22], rR: 0.5, eL: [26, 74], hL: [32, 86], rL: 2.5, sL: 1.35 }]);

  /* she has brought sandwiches, a book, and a grievance */
  function ticket(p, o) {
    const CO = '#b85a3c', COD = '#8a3c30', FUR = '#e8d4b0', b = o.b, n = tex(48, 0.25), tw = (x, y) => (((x + y) & 3) === 0 ? 0.4 : 0) + (((x - y + 200) & 7) === 0 ? -0.5 : 0);
    for (const s of [-1, 1]) { p.limb(62 + s * 9, 110, 62 + s * 9, 124, 4, 3.4, '#d8c8b4', { bevel: 2, dark: 0.1 }); strokes(p, [[[62 + s * 9 - 3, 114], [62 + s * 9 + 3, 116]], [[62 + s * 9 - 3, 119], [62 + s * 9 + 3, 120]]], 1, '#8a7a78'); p.blob([[62 + s * 3, 131], [62 + s * 4, 123], [62 + s * 13, 122], [62 + s * 22, 128], [62 + s * 22, 131]], '#4a2838', { bevel: 3, sheen: 0.6 }); }
    const gamp = () => { joint(p, [80, 58 + b], o.eR, o.hR, 9, 8, 6.4, CO, { bevel: 5, tex: tw, dark: 0.16 }); p.with({ x: o.hR[0], y: o.hR[1], rot: o.rR }, () => { p.part('#c89050', g => { g.lineWidth = 3.4; g.moveTo(0, 4); g.lineTo(0, -9); g.arc(5, -9, 5, PI, 0.2); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 0.6 }); p.poly([[-3, 4], [3, 4], [7, 16], [4, 46], [0, 50], [-4, 46], [-7, 16]], '#2c5c74', { bevel: 4, tex: n }); strokes(p, [[[-2, 8], [-3, 44]], [[2, 8], [3, 44]]], 1.2, '#143444'); p.rect(-6, 26, 12, 3, WAX, { bevel: 1, clip: true }); p.limb(0, 48, 0, 58, 1.4, 0.8, '#c8d0dc', { bevel: 1, sheen: 1 }); p.ellipse(0, 0, 6, 5, '#f0e4cc', { bevel: 3 }); strokes(p, [[[-5, -1.6], [5, -1.6]], [[-5, 1.6], [5, 1.6]]], 1, '#a89480'); }); };
    if (!o.j) gamp();
    p.poly([[46, 54 + b], [78, 54 + b], [88, 84 + b], [94, 116], ...hem(94, 118, 30, 118, 7, 1.6, 4), [30, 116], [36, 84 + b]], CO, { bevel: 11, tex: tw }); strokes(p, [[[62, 66 + b], [62, 118]]], 2, COD); for (const y of [74, 86, 98]) p.ellipse(66, y + b * 0.5, 2.6, 2.6, GOLD, { bevel: 1, sheen: 1 }); for (const s of [-1, 1]) { p.poly([[62 + s * 10, 92], [62 + s * 24, 90], [62 + s * 25, 95], [62 + s * 10, 97]], COD, { bevel: 1, clip: true }); }
    // cobweb, elbow to pocket: she has not moved since the spring
    if (!o.j) { p.part('#e8eef4', g => { g.lineWidth = 1; for (const [x, y] of [[34, 104], [40, 110], [48, 113]]) { g.moveTo(31, 86); g.lineTo(x, y); } g.moveTo(32, 95); g.quadraticCurveTo(38, 94, 38, 100); g.quadraticCurveTo(40, 98, 41, 103); g.stroke(); return 'stroked'; }, CLIP); p.ellipse(44, 104, 1.8, 1.6, '#2a1c28', FLAT); }
    // a fox, or the front of one
    p.blob([[42, 56 + b], [52, 50 + b], [72, 50 + b], [84, 56 + b], [80, 66 + b], [62, 70 + b], [46, 66 + b]], FUR, { bevel: 5, tex: mottle(49, 2, 0.9) }); p.with({ x: 57, y: 70 + b, rot: 0.2, sx: 1.15, sy: 1.15 }, () => { p.blob([[-7, -6], [7, -6], [5, 4], [0, 11], [-5, 4]], '#d08840', { bevel: 4 }); polys(p, [[[-7, -5], [-7, -12], [-2, -7]], [[7, -5], [7, -12], [2, -7]]], '#d08840', { bevel: 1, edge: true }); p.poly([[-2, 3], [2, 3], [0, 11]], '#fff4e0', FLAT); dots(p, [[0, 10, 1.6]], DARK); strokes(p, [[[-5, -2], [-2, 0]], [[-5, 0], [-2, -2]], [[2, -2], [5, 0]], [[2, 0], [5, -2]]], 1, DARK); });
    p.with({ x: o.hx, y: o.hy + b, rot: o.t }, () => {
      p.blob([[-18, 4], [-19, -9], [0, -19], [19, -9], [18, 4], [15, 13], [-15, 13]], '#d4d8e4', { bevel: 6, tex: mottle(50, 2, 1) }); skull(p, 0, 0, 1.18, { color: '#f0e4cc', jaw: o.j }); p.blob([[-6.6, 9], [0, 7.6], [6.6, 9], [5, 11.6], [-5, 11.6]], WAX, { bevel: 1 }); if (!o.j) strokes(p, [[[-5, 10.4], [0, 10], [5, 10.4]]], 1, WAXD);
      for (const s of [-1, 1]) { p.glow(s * 6, 1, 1.9 * o.e, '#ff8a58', 7); p.part('#3a5c8c', g => { g.lineWidth = 2; g.moveTo(s * 1.6, -1); g.lineTo(s * 13, -5.6); g.quadraticCurveTo(s * 14, 5, s * 6.6, 6); g.quadraticCurveTo(s * 2, 5.6, s * 1.6, -1); g.stroke(); return 'stroked'; }, { bevel: 1, edge: false }); dots(p, [[s * 13.4, -6, 1.3], [s * 10, 8.6, 2.6, 2]], s ? '#e88a80' : DARK, { clip: true }); p.tube([[s * 14, -4], [s * 20, 4], [s * 17, 14]], 0.9, 0.9, GOLD, { bevel: 0 }); }
      // hat. The bird was alive when she sat down
      p.ellipse(0, -13, 27, 6, '#4a2838', { bevel: 3 }); p.blob([[-15, -14], [-14, -26], [0, -31], [14, -26], [15, -14]], '#4a2838', { bevel: 6, tex: n }); p.rect(-16, -19, 32, 5, WAX, { bevel: 1, clip: true });
      p.with({ x: 6, y: -29, rot: o.bd }, () => { p.blob([[-11, 1], [-5, -5], [6, -5], [12, 0], [6, 5], [-5, 5]], '#5a90b8', { bevel: 4 }); p.poly([[-10, 0], [-21, -6], [-18, 2]], '#3a6890', { bevel: 1 }); p.ellipse(11, -5, 5, 4.8, '#5a90b8', { bevel: 3 }); p.poly([[15, -6], [22, -4], [15, -3]], GOLD, { bevel: 1 }); strokes(p, [[[9, -7], [12.4, -4]], [[12.4, -7], [9, -4]]], 1, DARK); strokes(p, [[[-1, 4], [-2, 10], [-4, 11]], [[3, 4], [3, 10], [1, 12]]], 1.2, GOLD, { clip: false }); });
      for (const [x, y] of [[-18, -18], [-11, -30]]) { p.limb(x, y, x - 6, y - 8, 0.8, 0.8, '#d8dce8', { bevel: 0 }); p.ellipse(x - 6.6, y - 9, 2.2, 2.2, '#f4e8ff', { bevel: 1, sheen: 1 }); }
    });
    // the ticket. Look at it. Look at it
    joint(p, [45, 58 + b], o.eL, o.hL, 9, 8, 6.4, CO, { bevel: 5, tex: tw }); if (o.bag) p.with({ x: o.eL[0] + 3, y: o.eL[1] + 6, rot: o.bg }, () => { p.part('#4a2838', g => { g.lineWidth = 2.4; g.moveTo(-6, 13); g.quadraticCurveTo(0, -8, 6, 13); g.stroke(); return 'stroked'; }, { bevel: 1 }); p.poly([[-11, 12], [11, 12], [14, 32], [-14, 32]], '#6a3448', { bevel: 5, sheen: 0.7 }); p.ellipse(0, 13, 3, 2.6, GOLD, { bevel: 1, sheen: 1 }); });
    p.with({ x: o.hL[0], y: o.hL[1], rot: o.rL, sx: o.sL, sy: o.sL }, () => { p.poly([[-15, -23], [15, -23], [15, -18], [12.6, -16], [15, -14], [15, -4], [-15, -4], [-15, -14], [-12.6, -16], [-15, -18]], '#fff4d8', { bevel: 1 }); word(p, '4091', -7, -13, WAXD); word(p, 'NO.', -11, -21, '#8a7c78'); strokes(p, [[[2, -19], [12, -19]]], 1, '#b8a898', { clip: true }); p.ellipse(0, 0, 6, 6, '#f0e4cc', { bevel: 3 }); for (const u of [-4.4, -1.4, 1.6, 4.6]) p.limb(u, 0, u * 1.1, -6.4, 1.7, 1.4, '#f0e4cc', { bevel: 1 }); });
    if (o.j) gamp();
  }
  def('waitinglist_ticket', 158, 166, 1.24, (p, o) => p.with({ x: 22, y: 33 }, () => ticket(p, o)), [
    { b: 0, hx: 62, hy: 32, t: 0, j: 0, e: 1, bd: 0, eR: [96, 76], hR: [98, 76], rR: -0.04, eL: [28, 74], hL: [20, 56], rL: -0.1, sL: 1, bag: 1, bg: 0.06 }, { b: 1.6, hx: 62, hy: 32, t: 0.09, j: 0, e: 0.7, bd: 0.1, eR: [96, 77], hR: [98, 76], rR: 0.02, eL: [28, 73], hL: [18, 52], rL: 0.12, sL: 1, bag: 1, bg: -0.06 },
    { b: -1, hx: 63, hy: 33, t: -0.1, j: 8, e: 1.5, bd: -0.2, eR: [102, 44], hR: [110, 24], rR: 2.55, eL: [24, 64], hL: [16, 40], rL: -0.24, sL: 1.2, bag: 1, bg: 0.5 }]);

  /* he was told that it was a speaking likeness */
  function bust(p, o) {
    const M = '#dcd6d2', b = o.b, S = vein;
    // the column has started to get about
    for (const s of [-1, 1]) { p.tube([[66 + s * 12, 112], [66 + s * 22, 118], [66 + s * 20, 128 - (s < 0 ? o.ft : 0)]], 6, 5, '#98a6c4', { bevel: 4, tex: S }); p.blob([[66 + s * 12, 134 - (s < 0 ? o.ft : 0)], [66 + s * 14, 125 - (s < 0 ? o.ft : 0)], [66 + s * 25, 124 - (s < 0 ? o.ft : 0)], [66 + s * 33, 130 - (s < 0 ? o.ft : 0)], [66 + s * 32, 134 - (s < 0 ? o.ft : 0)]], '#98a6c4', { bevel: 3, tex: S }); strokes(p, [[[66 + s * 22, 127 - (s < 0 ? o.ft : 0)], [66 + s * 23, 134 - (s < 0 ? o.ft : 0)]], [[66 + s * 27, 128 - (s < 0 ? o.ft : 0)], [66 + s * 28, 134 - (s < 0 ? o.ft : 0)]]], 1.2, '#6a7894'); }
    p.with({ rot: o.lean, ox: 66, oy: 118, y: b * 0.4 }, () => {
      p.poly([[46, 112], [86, 112], [90, 121], [42, 121]], '#98a6c4', { bevel: 3, tex: S }); p.poly([[51, 84], [81, 84], [84, 113], [48, 113]], '#98a6c4', { bevel: 5, tex: (x, y) => ((x % 6) < 2 ? -0.8 : 0.1) }); p.poly([[44, 77], [88, 77], [84, 86], [48, 86]], '#c4c6d2', { bevel: 3, tex: S }); p.rect(52, 95, 28, 9, GOLD, { bevel: 1, sheen: 0.8 }); word(p, 'A MAN', 55, 97, '#6a4420');
      const arm = (s, e, h) => { joint(p, [66 + s * 25, 62 + b], e, h, 8, 6.6, 5.6, M, { bevel: 5, tex: S, dark: s > 0 ? 0.14 : 0 }); p.part('#8890a8', g => { g.lineWidth = 1.2; const a = Math.atan2(h[1] - e[1], h[0] - e[0]) + PI / 2; g.moveTo(e[0] + Math.cos(a) * 9, e[1] + Math.sin(a) * 9); g.lineTo(e[0] - Math.cos(a) * 9, e[1] - Math.sin(a) * 9); g.stroke(); return 'stroked'; }, CLIP); };
      if (!o.j) arm(1, o.eR, o.hR);
      p.blob([[32, 64 + b], [44, 52 + b], [88, 52 + b], [100, 64 + b], [94, 78 + b * 0.5], [66, 83 + b * 0.5], [38, 78 + b * 0.5]], M, { bevel: 11, tex: S }); p.blob([[34, 62 + b], [46, 54 + b], [70, 62 + b], [98, 70 + b], [92, 79 + b * 0.5], [66, 82 + b * 0.5], [40, 76 + b * 0.5]], WAX, opt(CLIP, { bevel: 6, tex: tex(48, 0.3) })); strokes(p, [[[42, 58 + b], [62, 70 + b], [90, 76 + b]], [[38, 66 + b], [56, 76 + b], [74, 80 + b]]], 1.6, WAXD); p.ellipse(44, 60 + b, 4.6, 4.6, GOLD, { bevel: 2, sheen: 1 });
      p.with({ x: o.hx, y: o.hy + b, rot: o.t }, () => {
        p.poly([[-10, 12], [10, 12], [13, 28], [-13, 28]], M, { bevel: 5, tex: S, dark: 0.12 }); for (const s of [-1, 1]) p.ellipse(s * 19, 1, 4, 6, M, { bevel: 2, tex: S });
        if (o.j) p.blob([[-15, 10], [15, 10], [13, 22 + o.j], [6, 27 + o.j], [-6, 27 + o.j], [-13, 22 + o.j]], M, { bevel: 5, tex: S, dark: 0.1 });
        p.blob([[-19, 0], [-17, -13], [0, -21], [17, -13], [19, 0], [16, 13], [8, 21], [-8, 21], [-16, 13]], M, { bevel: 9, tex: S });
        // the chin was extra
        if (!o.j) { p.blob([[-9, 13], [9, 13], [9, 21], [0, 25], [-9, 21]], M, { bevel: 4, tex: S, light: 0.1 }); strokes(p, [[[0, 19], [0, 23]]], 1.4, '#9098ac'); }
        for (const s of [-1, 1]) { p.ellipse(s * 8, -1, 5, 3.6, '#a4acc0', { bevel: 1 }); p.glow(s * 8, -0.6, 1.5 * o.e, '#a8e4ff', 7); p.poly([[s * 2, -3 + o.br], [s * 3, -8 + o.br * 0.4], [s * 15, -8.6], [s * 15, -3.6 - o.br * 0.4]], M, { bevel: 2, tex: S, light: 0.1 }); }
        p.poly([[-2.6, -5], [2.6, -5], [5, 7], [0, 9.6], [-5, 7]], '#ece6e0', { bevel: 3 }); if (o.j) { p.blob([[-10, 12], [10, 12], [9, 20 + o.j], [-9, 20 + o.j]], '#28304c', { bevel: 1 }); teeth(p, [-9, 12], [0, 13], [9, 12], 6, 3.6, '#fffaf0', { blunt: 1 }); teeth(p, [-8, 20 + o.j], [0, 21 + o.j], [8, 20 + o.j], 5, -3, '#fffaf0', { blunt: 1 }); } else strokes(p, [[[-7, 13], [-2, 12], [0, 13], [2, 12], [7, 14]]], 1.6, '#7c8498');
        for (const [x, y, r] of [[-17, -7, 5], [-13, -15, 6], [-5, -19, 6.6], [4, -20, 6.4], [12, -16, 6], [17, -8, 5], [-9, -11, 4], [0, -13, 4], [9, -12, 4]]) p.ellipse(x, y, r, r, '#c4c6d2', { bevel: 3, tex: S }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.ellipse(s * (20 - i * 3.6), -7 - i * 3.6, 4.4, 2.2, '#c8a03c', { bevel: 1, sheen: 0.8, rot: s * (1.1 - i * 0.2) });
      });
      if (o.j) arm(1, o.eR, o.hR); arm(-1, o.eL, o.hL);
      // Exhibit B. The nose is accurate
      p.with({ x: o.fx, y: o.fy, rot: o.fr, sx: o.fs, sy: o.fs }, () => {
        const F = '#e0b088'; p.rect(-19, -23, 38, 46, '#c8903c', { bevel: 4, sheen: 0.8, tex: (x, y) => ((x + y) % 5 < 1 ? -0.6 : 0) }); p.rect(-14, -18, 28, 36, '#5c7c6c', { bevel: 1 }); for (const [x, y] of [[-17, -21], [17, -21], [-17, 21], [17, 21]]) p.ellipse(x, y, 3.4, 3.4, GOLD, { bevel: 2, sheen: 1 });
        p.blob([[-13, 18], [-11, 10], [0, 7], [11, 10], [13, 18]], '#4a3440', { bevel: 3 }); p.poly([[-4, 9], [4, 9], [0, 15]], '#f4ecd4', { bevel: 1 }); p.ellipse(-10, -1, 3.4, 4.6, F, { bevel: 2 }); p.ellipse(10, -1, 3.4, 4.6, F, { bevel: 2 }); p.blob([[-9, -4], [-7, -12], [0, -14], [7, -12], [9, -4], [8, 5], [0, 10], [-8, 5]], F, { bevel: 5 }); strokes(p, [[[-6, -12], [-2, -15], [4, -13.4]], [[-7, -10], [0, -14], [7, -11]]], 1, '#5a3a34'); for (const s of [-1, 1]) { p.ellipse(s * 4, -4, 2.6, 2.4, '#fff8e8', FLAT); p.ellipse(s * 4 + o.lk, -3.6, 1.2, 1.4, DARK, FLAT); strokes(p, [[[s * 1.4, -6.6 + o.br * 0.3], [s * 7, -8 - o.br * 0.2]]], 1.4, '#5a3a34'); } p.ellipse(0, 0.6, 4, 4.4, '#e0806c', { bevel: 3 }); if (o.j) { p.ellipse(0, 6.4, 3.4, 2.6, '#4a1424', FLAT); } else strokes(p, [[[-4, 6.8], [0, 5.6], [4, 6.8]]], 1.2, '#6a2c30');
        p.poly([[-13, -4], [-3, -17], [2, -17], [-13, 4]], '#ffffff', opt(CLIP, { alpha: 0.22 })); });
      for (const [h, s] of [[o.hL, -1], [o.hR, 1]]) { p.ellipse(h[0], h[1], 6, 6, M, { bevel: 3, tex: S }); for (const u of [-3.6, 0, 3.6]) p.limb(h[0], h[1] + u, h[0] - s * 7, h[1] + u * 0.9, 1.9, 1.7, M, { bevel: 1 }); }
    });
  }
  def('waitinglist_bust', 168, 164, 1.28, (p, o) => p.with({ x: 18, y: 26 }, () => bust(p, o)), [
    { b: 0, ft: 0, lean: 0, hx: 66, hy: 28, t: 0, j: 0, e: 1, br: 0, eR: [116, 74], hR: [110, 84], eL: [42, 84], hL: [73, 83], fx: 92, fy: 78, fr: 0.08, fs: 1, lk: -0.8 }, { b: 1.4, ft: 0, lean: 0.02, hx: 66, hy: 28, t: 0.14, j: 0, e: 0.8, br: 2, eR: [116, 74], hR: [110, 82], eL: [42, 85], hL: [73, 81], fx: 92, fy: 76, fr: -0.04, fs: 1, lk: 0.8 },
    { b: 0, ft: 8, lean: -0.07, hx: 54, hy: 26, t: -0.14, j: 8, e: 1.6, br: 4, eR: [124, 62], hR: [134, 40], eL: [78, 76], hL: [96, 46], fx: 114, fy: 28, fr: 0.3, fs: 1.15, lk: 0 }]);

  /* stamped, sealed, and very nearly delivered */
  function registrar(p, o) {
    const RB = '#4c3a5c', RBL = '#6a4c70', SL = '#5c7cac', SLD = '#3c5480', b = o.b, n = tex(52, 0.25), slab = (x, y) => tex(53)(x >> 1, y >> 1) * 0.3 + (tex(54)(x, y) > 0.8 ? 0.7 : 0);
    // a gown, in a chair nobody has seen the back of
    p.poly([[58, 92 + b], [58, 30 + b], [66, 14 + b], [98, 6 + b], [130, 14 + b], [138, 30 + b], [138, 92 + b]], '#8a5c40', { bevel: 5, tex: wood(55), dark: 0.3 }); for (const s of [-1, 1]) { p.ellipse(98 + s * 37, 13 + b, 6, 6, WAX, { bevel: 3, sheen: 1 }); }
    const quill = () => { joint(p, [130, 80 + b], o.eR, o.hR, 14, 13, 10, RB, { bevel: 8, tex: n, dark: 0.14 }); const a = Math.atan2(o.hR[1] - o.eR[1], o.hR[0] - o.eR[0]); p.with({ x: o.hR[0], y: o.hR[1], rot: a }, () => { p.poly([[-7, -11], [2, -9], [2, 9], [-7, 11]], PAPER, { bevel: 3 }); }); p.with({ x: o.hR[0], y: o.hR[1], rot: o.rR }, () => {
      p.limb(0, 22, 0, -20, 1.8, 2, '#f4ecd4', { bevel: 1 }); p.poly([[-2.4, 18], [2.4, 18], [0.8, 31], [-0.8, 31]], '#2a2438', { bevel: 1 }); p.blob([[-3, -10], [-14, -24], [-13, -48], [-4, -68], [6, -78], [10, -62], [14, -44], [11, -24], [3, -10]], '#f4f6fa', { bevel: 7, tex: (x, y) => ((x * 2 - y + 400) % 8 < 1.4 ? -0.8 : 0.1) }); polys(p, [[[-14, -30], [-5, -34], [-15, -36]], [[14, -46], [5, -50], [13, -53]], [[-13, -50], [-4, -54], [-11, -56]]], SLD, { clip: true }); p.tube([[0, -8], [1, -40], [5, -74]], 1.6, 0.8, '#c8b8a0', { bevel: 1 }); p.ellipse(0, 29, 1.6, 2, WAX, { bevel: 0 });
      p.ellipse(0, 0, 9, 7, WAX, { bevel: 4, sheen: 1 }); for (const u of [-4.4, 0, 4.4]) p.limb(-6, u, 5, u - 0.6, 2.4, 2.1, WAX, { bevel: 2, sheen: 1 }); }); };
    if (!o.j) quill();
    p.blob([[52, 78 + b], [66, 64 + b], [98, 58 + b], [130, 64 + b], [144, 78 + b], [146, 118], [50, 118]], RB, { bevel: 16, tex: n }); for (const s of [-1, 1]) { p.poly([[98 + s * 10, 62 + b], [98 + s * 24, 63 + b], [98 + s * 22, 118], [98 + s * 8, 118]], RBL, opt(CLIP, { bevel: 4, tex: n })); strokes(p, [[[98 + s * 34, 74 + b], [98 + s * 38, 116]]], 2, '#2c2038'); } p.poly([[88, 66 + b], [108, 66 + b], [106, 100], [98, 106], [90, 100]], PAPER, { bevel: 3, tex: tex(56, 0.2) }); strokes(p, [[[98, 72 + b], [98, 103]]], 1.4, '#c0b090');
    // chain of office: all the ones he has done today
    for (const [x, y] of [[74, 80], [82, 88], [91, 93], [105, 93], [114, 88], [122, 80]]) waxseal(p, x, y + b * 0.7, 3.6, 0);
    // a collar he can be folded back into
    p.poly([[64, 66 + b], [58, 38 + b], [78, 50 + b], [98, 66 + b]], PAPER, { bevel: 4, tex: tex(56, 0.2) }); p.poly([[132, 66 + b], [138, 38 + b], [118, 50 + b], [98, 66 + b]], PAPER, { bevel: 4, tex: tex(56, 0.2), dark: 0.12 });
    p.with({ x: o.hx, y: o.hy + b, rot: o.t, sx: o.hs, sy: o.hs }, () => {
      // wick
      p.limb(0, -30, 1, -36, 2, 1.6, '#3a2430', { bevel: 1 }); flame(p, 1, -34, 8 * o.fk, 25 * o.fk, o.fl, ['#ff6a2c', '#ffc050', '#fff4c0'], 24);
      const pts = []; for (let i = 0; i < 15; i++) { const a = i / 15 * 2 * PI - 0.4, q = [33, 36, 32, 35, 33, 37, 33, 34, 37, 33, 35, 32, 36, 33, 35][i]; pts.push([Math.cos(a) * q * 1.04, Math.sin(a) * q * 0.94 + (o.j && Math.sin(a) > 0.3 ? o.j * 0.6 : 0)]); } p.blob(pts, WAX, { bevel: 9, sheen: 1 });
      for (const [x, y, l, r] of [[-27, 20, 13 + o.dr, 4], [-15, 30, 8, 3.4], [22, 25, 16 - o.dr, 4], [31, 12, 11, 3]]) { p.limb(x, y, x, y + l, r, r * 0.8, WAX, { bevel: 2, sheen: 1 }); p.ellipse(x, y + l + 1, r * 1.1, r * 1.2, WAX, { bevel: 2, sheen: 1 }); }
      p.ellipse(0, 1 + o.j * 0.2, 27, 25 + o.j * 0.3, WAXD, { bevel: 2 }); p.ellipse(0, 1.6 + o.j * 0.2, 25, 23.4 + o.j * 0.3, '#c42c2c', { bevel: 3, sheen: 0.8 });
      // what was on the ring: a likeness
      p.blob([[-18, -4], [-14, -17], [0, -21], [14, -17], [18, -4], [14, 6], [10, 14 + o.j * 0.6], [-10, 14 + o.j * 0.6], [-14, 6]], '#ec5444', { bevel: 6, sheen: 0.8 }); for (const s of [-1, 1]) { p.blob([[s * 3, -3], [s * 8, -8 + o.br * 0.3], [s * 14, -7], [s * 14, 1], [s * 7, 3]], '#4a0c1c', { bevel: 1 }); p.glow(s * 8.6, -2, 2.4 * o.e, '#ffe07a', 11 * o.e); p.limb(s * 3, -8 + o.br, s * 16, -11 - o.br * 0.5, 2.4, 1.8, '#ff7a60', { bevel: 2, sheen: 1 }); } p.poly([[0, 1], [3, 7], [-3, 7]], '#4a0c1c', FLAT);
      if (o.j) { p.blob([[-10, 10], [10, 10], [11, 18 + o.j], [0, 23 + o.j], [-11, 18 + o.j]], '#3a0814', { bevel: 1 }); teeth(p, [-9, 10], [0, 11], [9, 10], 6, 4.6, '#ffd8b8', { blunt: 1 }); teeth(p, [-8, 18 + o.j], [0, 22 + o.j], [8, 18 + o.j], 5, -3.6, '#ffd8b8', { blunt: 1 }); for (const x of [-6, 4]) p.limb(x, 12, x + 0.6, 17 + o.j, 1.3, 1, WAX, { bevel: 1, sheen: 1 }); } else { p.blob([[-10, 10], [0, 11], [10, 10], [8, 15], [-8, 15]], '#3a0814', FLAT); teeth(p, [-9, 10.4], [0, 11.4], [9, 10.4], 7, 3.6, '#ffd8b8', { blunt: 1 }); }
      for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI; p.ellipse(Math.cos(a) * 26, 1.4 + o.j * 0.2 + Math.sin(a) * (24.4 + o.j * 0.3), 1.5, 1.5, '#ff7a60', { bevel: 1, edge: false }); }
      // spectacles, for the small print
      if (!o.j) { p.part(GOLD, g => { g.lineWidth = 1.8; for (const s of [-1, 1]) { g.moveTo(s * 8.6 + 7, 4); g.ellipse(s * 8.6, 4, 7, 5, 0, 0, PI); g.moveTo(s * 1.6, 4); g.lineTo(s * 15.6, 4); } g.stroke(); return 'stroked'; }, { bevel: 1, sheen: 1, edge: false }); }
    });
    // the desk. It goes where he goes
    for (const s of [-1, 1]) { p.blob([[98 + s * 52, 196], [98 + s * 54, 184], [98 + s * 70, 182], [98 + s * 84, 190], [98 + s * 84, 196]], SL, { bevel: 4, tex: slab }); for (const u of [62, 70, 78]) strokes(p, [[[98 + s * u, 190], [98 + s * u, 196]]], 1.2, '#24365c'); }
    p.poly([[18, 122], [178, 122], [172, 188], [24, 188]], SL, { bevel: 5, tex: slab }); p.poly([[8, 110], [188, 110], [184, 123], [12, 123]], MARB, { bevel: 4, tex: vein }); p.poly([[20, 104], [176, 104], [188, 111], [8, 111]], MARB, { bevel: 2, tex: vein, light: 0.1 });
    // front: everybody, filed
    p.rect(30, 130, 40, 50, SLD, { bevel: 2, tex: slab }); p.rect(126, 130, 40, 50, SLD, { bevel: 2, tex: slab }); for (const x0 of [33, 129]) for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const x = x0 + i * 11.6, y = 133 + j * 11.4; p.rect(x, y, 10, 9, '#18223c', FLAT); if ((i * 3 + j * 5 + x0) % 4) { p.rect(x + 1, y + 2 + (i + j) % 2, 8, 7 - (i + j) % 2, (i + j) % 3 ? PAPER : '#e0c8a8', { bevel: 1 }); if ((i + j * 2 + x0) % 3 === 0) p.ellipse(x + 5, y + 6, 1.8, 1.8, WAX, { bevel: 1 }); } else if ((i + j) % 3 === 1) { p.glow(x + 3, y + 4.6, 0.9 * o.e, '#ffe07a', 3); p.glow(x + 7, y + 4.6, 0.9 * o.e, '#ffe07a', 3); } }
    p.rect(74, 130, 48, 26, PAPER, { bevel: 2 }); word(p, 'NEXT', 81, 134, WAXD, 2); word(p, 'PLEASE', 87, 148, '#5a5464'); p.rect(76, 160, 44, 20, SLD, { bevel: 2, tex: slab }); word(p, '0', 80, 164, '#ff6a48', 2); word(p, '0', 90, 164, '#ff6a48', 2); word(p, '1', 100, 164, '#ff6a48', 2); word(p, '2', 110, 164, '#ff6a48', 2);
    // on it: the book, the pot, the bell
    p.poly([[62, 109], [98, 104], [134, 109], [136, 114], [98, 110], [60, 114]], WAXD, { bevel: 2 }); p.poly([[64, 107], [80, 100], [98, 105], [98, 111], [66, 112]], PAPER, { bevel: 3 }); p.poly([[132, 107], [116, 100], [98, 105], [98, 111], [130, 112]], PAPER, { bevel: 3, dark: 0.08 }); strokes(p, [[[70, 106], [92, 105]], [[69, 109], [93, 108]], [[104, 105], [126, 106]], [[104, 108], [118, 108.6]]], 1, '#7a6c74'); p.poly([[96, 106], [100, 106], [102, 126], [98, 122], [94, 126]], WAX, { bevel: 1 });
    p.poly([[150, 97], [166, 97], [164, 109], [152, 109]], '#7c8498', { bevel: 3, sheen: 0.9 }); p.ellipse(158, 97, 8, 2.4, WAX, { bevel: 1, sheen: 1 }); p.limb(152, 98, 151, 105, 2, 1.6, WAX, { bevel: 1, sheen: 1 }); p.glow(158, 96, 0.4, '#ff7a40', 12); p.poly([[24, 107], [44, 107], [42, 98], [26, 98]], PAPER, { bevel: 2 }); strokes(p, [[[26, 101], [42, 101]], [[25, 104], [43, 104]]], 1, '#b8a898');
    if (o.j) quill();
    // the stamp
    joint(p, [66, 80 + b], o.eL, o.hL, 14, 13, 10, RB, { bevel: 8, tex: n }); { const a = Math.atan2(o.hL[1] - o.eL[1], o.hL[0] - o.eL[0]); p.with({ x: o.hL[0], y: o.hL[1], rot: a }, () => p.poly([[-7, -11], [2, -9], [2, 9], [-7, 11]], PAPER, { bevel: 3 })); }
    p.with({ x: o.hL[0], y: o.hL[1], rot: o.rL, sx: o.sL, sy: o.sL }, () => {
      p.limb(0, 14, 0, -4, 5, 4, '#a86a40', { bevel: 3, tex: wood(57), sheen: 0.4 }); p.ellipse(0, -9, 8.4, 7.6, '#a86a40', { bevel: 5, sheen: 0.7 });
      if (o.j) { p.poly([[-26, 12], [26, 12], [28, 40], [-28, 40]], '#a86a40', { bevel: 4, tex: woodH(58) }); p.poly([[-23, 15], [23, 15], [24, 37], [-24, 37]], WAX, { bevel: 2, sheen: 0.6 }); }
      else { p.poly([[-16, 12], [16, 12], [19, 24], [-19, 24]], '#a86a40', { bevel: 4, tex: woodH(58) }); p.rect(-18, 23, 36, 5, WAX, { bevel: 2, sheen: 0.8 }); }
      p.ellipse(0, 0, 9, 7, WAX, { bevel: 4, sheen: 1 }); for (const u of [-4.4, 0, 4.4]) p.limb(-5, u, 6, u - 0.6, 2.4, 2.1, WAX, { bevel: 2, sheen: 1 });
    });
    if (o.j) p.with({ x: o.hL[0], y: o.hL[1], rot: o.rL, sx: o.sL, sy: o.sL }, () => { word(p, 'DUE', -17, 19, '#ffe8d0', 3); });
  }
  def('waitinglist_registrar', 208, 230, 1.14, (p, o) => p.with({ x: 6, y: 32 }, () => registrar(p, o)), [
    { b: 0, hx: 98, hy: 38, hs: 1, t: 0, j: 0, e: 1, br: 0, fk: 1, fl: 2, dr: 0, eR: [158, 88], hR: [160, 70], rR: 0.12, eL: [34, 88], hL: [28, 78], rL: 0, sL: 1 }, { b: 2, hx: 98, hy: 38, hs: 1, t: 0.07, j: 0, e: 0.8, br: 1.4, fk: 0.92, fl: -3, dr: 3, eR: [158, 90], hR: [161, 73], rR: 0.02, eL: [34, 90], hL: [28, 84], rL: 0.04, sL: 1 },
    { b: 4, hx: 104, hy: 44, hs: 1.12, t: 0.08, j: 9, e: 1.5, br: 5, fk: 1.2, fl: 5, dr: 5, eR: [164, 78], hR: [174, 92], rR: 0.08, eL: [30, 52], hL: [38, 14], rL: -0.16, sL: 1.1 }]);
})(typeof window !== 'undefined' ? window : globalThis);
