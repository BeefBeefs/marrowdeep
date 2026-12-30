/* Marrowdeep encounter art: everybody and everything the hero can meet, as sprites that stand in the dungeon and as portraits.
   Loads after props.js and adds its sprites to MD.Props as 'enc_<art>', so the renderer draws them like any other prop.
   MD.EncounterArt.portrait(encounter) -> canvas: the same sprite in a small painted scene of the biome it was met in.
   A few encounters borrow an enemy or a prop that already exists (BORROW). Shapes are painted back to front, feet on the bottom row. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, P = MD.Props; if (!K || !P) return;
  const n1 = K.noise(17), n2 = K.noise(53);
  const stone = (x, y) => n1(x >> 1, y >> 1) * 0.6 + n2(x, y) * 0.3, rough = (x, y) => n1(x, y) * 0.7, cloth = (x, y) => n1(x >> 1, y >> 3) * 0.55, woodV = (x, y) => n2(x, y >> 3) * 0.75, woodH = (x, y) => n2(x >> 3, y) * 0.75, fleshy = (x, y) => n1(x >> 2, y >> 2) * 0.5 + n2(x, y) * 0.2;
  const INK = '#1c0f1c', BONE = '#e4d8bc', OLD = '#cbbd9c', IRON = '#5d5b66', STEEL = '#8d8b98', WOOD = '#6f4c34', STONE = '#7c7480', GOLD = '#dcae4e', LAMP = '#ffcf7a', GRAVELIGHT = '#63d3b4', SKIN = '#c99a7c', PALE = '#b9ab9c', GORE = '#8e2f35';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, ON = { bevel: 0, edge: false, dither: 0, clip: true };
  const dark = (c, t) => K.mix(c, '#140b16', t == null ? 0.35 : t);
  const S = (p, c, d, o) => p.part(c, new Path2D(d), o);
  const lines = (p, c, w, list, o) => p.part(c, g => { g.lineWidth = w; for (const l of list) l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); return 'stroked'; }, o || ON);
  const ring = (p, x, y, rx, ry, w, c, o) => p.part(c, g => { g.lineWidth = w; g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); return 'stroked'; }, Object.assign({ bevel: 2 }, o));
  const ground = (p, x, y, r, c) => p.ellipse(x, y, r, 4.5, c || '#33242a', { bevel: 3 });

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
  /* a living (or nearly living) face from the front, about 24 wide */
  function face(p, x, y, s, o) {
    o = o || {}; const c = o.c || SKIN;
    p.with({ x, y, sx: s, sy: s, rot: o.rot || 0 }, () => {
      p.ellipse(-11.5, 1, 2.6, 3.8, c, { bevel: 2 }); p.ellipse(11.5, 1, 2.6, 3.8, c, { bevel: 2 });
      p.blob([[0, -13], [8, -11], [11, -2], [9, 7], [4, 13], [-4, 13], [-9, 7], [-11, -2], [-8, -11]], c, { bevel: 8 * s });
      lines(p, dark(c, 0.55), 1.6, [[[-8, -3.4 + (o.sad ? 1.4 : 0)], [-3, -4 - (o.sad ? 1 : 0)]], [[8, -3.4 + (o.sad ? 1.4 : 0)], [3, -4 - (o.sad ? 1 : 0)]]]);
      if (o.shut) lines(p, INK, 1.4, [[[-7, 0], [-4.6, 1.2], [-2.6, 0]], [[7, 0], [4.6, 1.2], [2.6, 0]]]);
      else for (const u of [-4.8, 4.8]) { p.ellipse(u, 0, 2.6, 2.1, '#efe3cf', FLAT); p.rect(u - 1 + (o.look || 0), -1.2, 2.2, 2.4, INK, FLAT); }
      p.poly([[-0.6, -1], [1.4, -1], [2.6, 4.6], [-1.6, 4.8]], c, { bevel: 2, light: 0.3, edge: false }); lines(p, dark(c, 0.5), 1, [[[-1.6, 5], [2.4, 5]]]);
      if (o.grin) { S(p, INK, 'M-5 7.4 Q0 11.4 5 7.4 Q0 9 -5 7.4Z', FLAT); p.rect(-3, 8, 6, 1, '#efe3cf', FLAT); } else lines(p, dark(c, 0.65), 1.4, [o.sad ? [[-3.4, 9.6], [0, 8.4], [3.4, 9.6]] : [[-3.4, 8.8], [0, 9], [3.6, 8.4]]]);
      if (o.beard) S(p, o.beard, 'M-10 3 Q-8 8 -4 7 Q0 6 4 7 Q8 8 10 3 Q11 14 5 20 Q0 26 -5 20 Q-11 14 -10 3Z M-3 9 L3 9 L2 11 L-2 11Z', { bevel: 4, tex: woodV });
      if (o.tache) S(p, o.tache, 'M0 6 Q-5 5 -9 9 Q-4 10 0 8 Q4 10 9 9 Q5 5 0 6Z', { bevel: 2 });
    });
  }
  /* a hand at the end of a sleeve */
  const fist = (p, x, y, c, r) => { p.ellipse(x, y, r || 4.4, (r || 4.4) * 0.9, c || SKIN, { bevel: 3 }); lines(p, dark(c || SKIN, 0.5), 1, [[[x - 1.6, y + 1], [x - 1.6, y + 3]], [[x + 1.2, y + 1], [x + 1.2, y + 3]]]); };
  /* boned fingers */
  const claw = (p, x, y, d, c) => { p.ellipse(x, y, 3.4, 3, c || BONE, { bevel: 2 }); for (const a of [-0.6, 0, 0.6]) p.limb(x, y, x + Math.cos(a) * 7 * d, y + Math.sin(a) * 7 + 2, 1.3, 1, c || BONE, { bevel: 1 }); };
  /* body in a long coat or robe. o: {c, cx, top (shoulder y), foot, sh (half shoulder), hem (half hem), l, r: hand positions, sleeve, hand colour, belt, open: lining colour} */
  function robe(p, o) {
    const x = o.cx || 44, t = o.top || 48, f = o.foot || 116, s = o.sh || 17, h = o.hem || 23, c = o.c, y = k => t + (f - t) * k;
    if (o.feet !== false) p.mirror(x, () => p.ellipse(x + 8, f - 1, 7, 3.4, o.feet || '#2a1a1c', { bevel: 2 }));
    S(p, c, `M${x - s * 0.55} ${t - 5} Q${x} ${t - 8} ${x + s * 0.55} ${t - 5} Q${x + s} ${t - 1} ${x + s} ${y(0.2)} Q${x + s * 0.8} ${y(0.5)} ${x + h} ${f - 3} Q${x + h * 0.6} ${f} ${x + h * 0.4} ${f - 3} Q${x + h * 0.15} ${f + 1} ${x - h * 0.1} ${f - 3} Q${x - h * 0.4} ${f + 1} ${x - h * 0.6} ${f - 3} Q${x - h * 0.8} ${f} ${x - h} ${f - 3} Q${x - s * 0.8} ${y(0.5)} ${x - s} ${y(0.2)} Q${x - s} ${t - 1} ${x - s * 0.55} ${t - 5}Z`, { bevel: 9, tex: cloth });
    if (o.open) { S(p, o.open, `M${x - 4} ${t - 4} L${x + 4} ${t - 4} L${x + 8} ${f - 3} L${x - 7} ${f - 3}Z`, Object.assign({}, ON, { bevel: 3 })); }
    lines(p, dark(c, 0.45), 1.3, [[[x - h * 0.5, f - 6], [x - s * 0.45, y(0.45)]], [[x + h * 0.55, f - 6], [x + s * 0.5, y(0.4)]], [[x + h * 0.1, f - 6], [x + 1, y(0.6)]]]);
    if (o.belt) { p.part(o.belt, g => g.rect(x - s - 3, y(0.36), s * 2 + 6, 4), { bevel: 2, clip: true }); p.rect(x - 3, y(0.36) - 1, 6, 6, GOLD, { bevel: 2 }); }
    if (o.arms !== false) arms(p, o);
  }
  function arms(p, o) {
    const x = o.cx || 44, t = o.top || 48, s = o.sh || 17, c = o.sleeve || o.c, w = o.arm || 6.4;
    for (const [q, d] of [[o.l, -1], [o.r, 1]]) { if (!q) continue; const sx = x + d * (s - 3), ex = (sx + q[0]) / 2 + d * 4, ey = (t + q[1]) / 2 + 6; p.limb(sx, t + 2, ex, ey, w, w * 0.92, c, { bevel: 6, tex: cloth }); p.limb(ex, ey, q[0], q[1], w * 0.92, w * 0.9, c, { bevel: 6, tex: cloth, light: 0.08 }); if (o.bony) claw(p, q[0] + d * 0, q[1] + 2, -d, o.hand); else if (o.hand !== false) fist(p, q[0], q[1] + 1, o.hand); }
  }
  /* a hood with nothing (much) in it */
  function hood(p, x, y, s, c, o) {
    o = o || {};
    p.with({ x, y, sx: s, sy: s }, () => {
      S(p, c, 'M0 -20 Q15 -18 16 0 Q17 12 12 19 Q0 24 -12 19 Q-17 12 -16 0 Q-14 -17 0 -20Z', { bevel: 9, tex: cloth }); S(p, INK, 'M0 -10 Q10 -9 10 3 Q9 14 0 16 Q-9 14 -10 3 Q-10 -9 0 -10Z', { bevel: 1, edge: false });
      if (o.face) o.face(p); if (o.eyes) { p.glow(-4, 1, 1.6, o.eyes, 7); p.glow(4, 1, 1.6, o.eyes, 7); }
      lines(p, dark(c, 0.4), 1.2, [[[-12, -6], [-13, 10]], [[12, -8], [13.4, 9]]]);
    });
  }
  /* hats: origin at the middle of the brim */
  const HAT = {
    digger(p, x, y, c) { p.ellipse(x, y, 19, 4.4, c, { bevel: 3 }); S(p, c, `M${x - 11} ${y} Q${x - 13} ${y - 13} ${x - 4} ${y - 12} Q${x} ${y - 9} ${x + 4} ${y - 13} Q${x + 13} ${y - 13} ${x + 11} ${y}Z`, { bevel: 5, tex: rough }); p.part('#3b2a24', g => g.rect(x - 14, y - 4, 28, 3), ON); },
    top(p, x, y, c, h) { h = h || 26; p.ellipse(x, y, 17, 4, c, { bevel: 3 }); S(p, c, `M${x - 10} ${y} L${x - 12} ${y - h} Q${x} ${y - h - 4} ${x + 12} ${y - h} L${x + 10} ${y}Z`, { bevel: 5, sheen: 0.3 }); p.part('#8e2f35', g => g.rect(x - 14, y - 7, 28, 4), ON); },
    crown(p, x, y, c) { S(p, c, `M${x - 12} ${y} L${x - 14} ${y - 12} L${x - 7} ${y - 6} L${x} ${y - 15} L${x + 7} ${y - 6} L${x + 14} ${y - 12} L${x + 12} ${y}Z`, { bevel: 3, sheen: c === GOLD ? 0.7 : 0 }); },
    wig(p, x, y, c) { for (const [u, v, r] of [[0, -9, 13], [-12, -2, 7], [12, -2, 7], [-15, 8, 7], [15, 8, 7], [-15, 18, 6.4], [15, 18, 6.4]]) { p.ellipse(x + u, y + v, r, r * 0.8, c, { bevel: 4 }); lines(p, dark(c, 0.3), 1, [[[x + u - r * 0.5, y + v + 1], [x + u, y + v - 2], [x + u + r * 0.5, y + v + 1]]]); } },
    cap(p, x, y, c) { S(p, c, `M${x - 12} ${y} Q${x - 13} ${y - 12} ${x} ${y - 13} Q${x + 13} ${y - 12} ${x + 12} ${y}Z`, { bevel: 5, tex: cloth }); p.ellipse(x + 5, y, 12, 3, dark(c, 0.2), { bevel: 2 }); },
    veil(p, x, y, c) { S(p, c, `M${x} ${y - 14} Q${x + 15} ${y - 12} ${x + 16} ${y + 6} Q${x + 19} ${y + 24} ${x + 13} ${y + 34} Q${x} ${y + 40} ${x - 13} ${y + 34} Q${x - 19} ${y + 24} ${x - 16} ${y + 6} Q${x - 15} ${y - 12} ${x} ${y - 14}Z`, { bevel: 7, tex: cloth }); }
  };
  const lampAt = (p, x, y, c) => { p.line([[x, y - 13], [x, y - 8]], 1.4, IRON); p.rect(x - 5, y - 8, 10, 13, '#3c3440', { bevel: 2 }); p.poly([[x - 6, y - 8], [x, y - 13], [x + 6, y - 8]], IRON, { bevel: 2 }); p.rect(x - 6, y + 4, 12, 3, IRON, { bevel: 1 }); p.glowPath(c || LAMP, g => g.rect(x - 3, y - 6, 6, 9)); p.glow(x, y - 2, 2, c || LAMP, 13); };
  const spade = (p, x1, y1, x2, y2, o) => { o = o || {}; const a = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; p.limb(x1, y1, x2, y2, 1.9, 1.9, WOOD, { bevel: 2, tex: woodV }); p.with({ x: x2, y: y2, rot: a }, () => { S(p, o.c || STEEL, 'M-7 -2 L7 -2 L7 11 Q4 18 0 20 Q-4 18 -7 11Z', { bevel: 3, sheen: 0.6 }); p.limb(0, -4, 0, 5, 2.2, 1.4, IRON, { bevel: 2 }); }); p.with({ x: x1, y: y1, rot: a }, () => p.limb(-5, 0, 5, 0, 1.9, 1.9, WOOD, { bevel: 2 })); };
  const coin = (p, x, y) => p.ellipse(x, y, 2.6, 1.9, GOLD, { bevel: 1, sheen: 0.8 });
  function candle(p, x, y, w, h, o) { o = o || {}; p.rect(x - w / 2, y - h, w, h, o.c || '#e2d2ae', { bevel: Math.min(3, w / 2) }); p.ellipse(x, y, w * 0.8 + 1, 2, o.c || '#e2d2ae', { bevel: 1 }); if (o.out) { p.line([[x, y - h], [x, y - h - 3]], 1, INK); return; } const f = o.f || '#ffcf7a', k = o.k || 1; p.glow(x, y - h - 5 * k, 1, f, 12 * k); p.glowPath(K.mix(f, '#c0401c', 0.4), g => { g.moveTo(x - 2.6 * k, y - h); g.quadraticCurveTo(x - 3.4 * k, y - h - 5 * k, x, y - h - 11 * k); g.quadraticCurveTo(x + 3.4 * k, y - h - 5 * k, x + 2.6 * k, y - h); }); p.glowPath('#fff3cf', g => g.ellipse(x, y - h - 3 * k, 1.3 * k, 2.8 * k, 0, 0, 7)); }
  const box = (p, x, y, w, h, c, o) => p.rect(x, y, w, h, c || WOOD, Object.assign({ bevel: 3, tex: woodH }, o));

  /* ---------- the cast ---------- */
  const DEFS = {}, def = (id, w, h, scale, draw, o) => { DEFS[id] = Object.assign({ w, h, scale, draw }, o); };

  def('skull', 78, 84, 0.72, p => {
    ground(p, 39, 79, 32); p.rect(10, 68, 56, 11, '#5a3042', { bevel: 3 }); p.rect(13, 70, 52, 6, '#d8c9a4', { bevel: 1, tex: woodH }); p.rect(10, 68, 5, 11, '#7a4458', { bevel: 2 }); p.with({ rot: -0.05, ox: 39, oy: 60 }, () => { p.rect(16, 57, 48, 11, '#35586a', { bevel: 3 }); p.rect(20, 59, 45, 6, '#d8c9a4', { bevel: 1, tex: woodH }); }); p.with({ rot: 0.06, ox: 39, oy: 50 }, () => { p.rect(19, 47, 40, 10, '#7a5a2c', { bevel: 3 }); p.rect(23, 49, 37, 5, '#d8c9a4', { bevel: 1, tex: woodH }); p.poly([[52, 54], [56, 54], [56, 64], [54, 61], [52, 64]], GORE, FLAT); });
    skull(p, 39, 27, 1.65, { eyes: GRAVELIGHT, open: 3 }); lines(p, '#8d7f66', 1, [[[48, 9], [45, 14], [49, 18]]]); candle(p, 68, 68, 6, 13); candle(p, 9, 79, 6, 20);
  });
  def('ferryman', 96, 124, 1.08, p => {
    p.limb(80, 4, 74, 121, 2.2, 2.4, '#8a6a48', { bevel: 2, tex: woodV }); S(p, '#4b5a4c', 'M8 104 Q30 122 66 118 L72 110 Q40 112 16 98Z', { bevel: 4, tex: woodH });
    robe(p, { c: '#46505c', cx: 44, top: 48, foot: 116, sh: 18, hem: 24, l: [23, 74], r: [76, 62], hand: OLD, bony: 1, belt: '#6b5a40' }); hood(p, 43, 30, 1.08, '#3c4652', { face: q => { q.poly([[-3, 6], [3, 6], [1, 13], [-1, 13]], OLD, { bevel: 2 }); }, eyes: '#9fd8e8' }); lampAt(p, 19, 92, LAMP);
  });
  const maud = (p, o) => {                             // Maud. Broad, unhurried, better equipped than you
    robe(p, { c: '#5c4636', cx: 46, top: 50, foot: 116, sh: 20, hem: 21, l: [24, 78], r: [70, 78], hand: '#b98468', belt: '#33241f', open: '#7d6a52', feet: '#241719' }); lines(p, '#8a7454', 3, [[[33, 45], [43, 72]], [[59, 45], [50, 72]]]);
    S(p, '#a34a2c', 'M31 24 Q27 40 32 46 L38 44 L37 26Z M61 24 Q65 40 60 46 L54 44 L55 26Z', { bevel: 4, tex: woodV }); face(p, 46, 31, 1.05, { c: '#c48c6c', grin: o.grin }); HAT.digger(p, 46, 20, '#6a5240');
  };
  def('maud', 92, 120, 1, p => { spade(p, 80, 28, 76, 96, { c: '#b7bcc8' }); maud(p, { grin: 1 }); fist(p, 78, 68, '#b98468'); p.limb(66, 72, 76, 68, 5, 4.6, '#5c4636', { bevel: 4 }); lampAt(p, 15, 104, '#ffb060'); });
  def('maudsnare', 92, 124, 1.18, p => {
    p.line([[46, 0], [46, 26]], 2.4, '#b59a68'); lines(p, '#7d6a44', 1, [2, 7, 12, 17, 22].map(y => [[45, y + 2], [47.4, y]]), ON);
    p.with({ sy: -1, oy: 60 }, () => { p.limb(38, 88, 28, 70, 5.4, 5, '#5c4636', { bevel: 4 }); }); p.limb(46, 30, 46, 56, 5.6, 7, '#4a382c', { bevel: 5 }); p.ellipse(46, 27, 6, 5, '#241719', { bevel: 3 }); p.limb(51, 58, 66, 44, 6.4, 5, '#4a382c', { bevel: 5 }); p.ellipse(69, 41, 6.6, 4.4, '#241719', { bevel: 3 });
    S(p, '#5c4636', 'M32 54 Q46 48 61 54 L64 84 Q46 92 28 84Z', { bevel: 8, tex: cloth }); p.part('#33241f', g => g.rect(26, 60, 42, 4), ON); p.limb(31, 80, 22, 104, 6, 5, '#5c4636', { bevel: 5 }); p.limb(62, 80, 72, 103, 6, 5, '#5c4636', { bevel: 5 }); fist(p, 21, 108, '#b98468'); fist(p, 73, 107, '#b98468');
    p.with({ rot: Math.PI, ox: 46, oy: 98 }, () => { face(p, 46, 98, 1.05, { c: '#cf8468', sad: 0 }); }); S(p, '#a34a2c', 'M35 106 Q30 118 36 121 L44 114 L56 120 Q62 116 57 105 Q46 114 35 106Z', { bevel: 3, tex: woodV });
  });
  def('merchant', 104, 128, 1.14, p => {
    box(p, 4, 62, 26, 60, '#5a3f2c', { tex: woodV }); box(p, 76, 62, 24, 60, '#5a3f2c', { tex: woodV }); for (const [x, y] of [[10, 74], [23, 74], [10, 96], [23, 96], [82, 74], [94, 74], [82, 96], [94, 96]]) { p.rect(x - 5, y - 12, 10, 13, '#7fa8a0', { bevel: 3, sheen: 0.6 }); p.rect(x - 4, y - 15, 8, 3, '#7a5a2c', { bevel: 1 }); p.glow(x, y - 5, 1.6, '#ffe0a0', 6); } for (const y of [75, 97]) { p.rect(4, y, 26, 3, WOOD, { bevel: 1 }); p.rect(76, y, 24, 3, WOOD, { bevel: 1 }); }
    robe(p, { c: '#6a2f48', cx: 52, top: 60, foot: 124, sh: 16, hem: 21, l: [34, 86], r: [70, 82], open: '#c9a14c', hand: PALE }); face(p, 52, 44, 1, { c: PALE, grin: 1, tache: '#3a2630', look: 0.6 }); HAT.top(p, 52, 34, '#33222e', 30);
    p.with({ x: 74, y: 74 }, () => { p.poly([[-5, -8], [5, -8], [1, 0], [5, 8], [-5, 8], [-1, 0]], '#a8c8c0', { bevel: 2, sheen: 0.7 }); p.rect(-6, -10, 12, 3, GOLD, { bevel: 1 }); p.rect(-6, 7, 12, 3, GOLD, { bevel: 1 }); p.poly([[-3, 7], [0, 3], [3, 7]], '#ffe0a0', FLAT); });
  });
  const plate = '#8f98a8', knight = (p, sit) => {
    face(p, 44, 28, 0.95, { c: '#d4b09c', tache: '#8a5a34', grin: !sit, sad: sit }); S(p, plate, 'M30 30 Q28 9 44 8 Q60 9 58 30 L54 30 Q54 17 44 16 Q34 17 34 30Z', { bevel: 4, sheen: 0.8 }); S(p, '#c23b4a', 'M44 9 Q40 -1 52 0 Q66 2 66 16 Q58 7 47 10Z', { bevel: 3, tex: woodV });
  };
  def('knight', 104, 100, 0.86, p => {
    S(p, '#7a1f2a', 'M8 94 Q20 84 52 88 Q90 84 98 93 Q80 100 50 99 Q18 100 8 94Z', { bevel: 1, sheen: 0.5 }); p.limb(46, 78, 78, 74, 8, 7, plate, { bevel: 6, sheen: 0.8 }); p.limb(78, 74, 88, 92, 6.6, 5.4, plate, { bevel: 5, sheen: 0.8 }); p.ellipse(78, 73, 7, 7, STEEL, { bevel: 4, sheen: 0.8 }); p.limb(38, 80, 58, 90, 8, 6.6, plate, { bevel: 6, sheen: 0.8 }); p.ellipse(92, 92, 8, 4.6, IRON, { bevel: 3 }); p.ellipse(64, 92, 7, 4.6, IRON, { bevel: 3 });
    S(p, plate, 'M24 46 Q44 38 62 46 L62 78 Q44 88 26 80Z', { bevel: 8, sheen: 0.8 }); lines(p, '#565e6c', 1.4, [[[44, 44], [44, 80]], [[28, 64], [62, 64]]]); S(p, GORE, 'M46 56 Q56 54 58 64 Q60 78 52 86 Q44 78 46 56Z', { bevel: 1, clip: true, sheen: 0.4 });
    p.limb(27, 50, 18, 74, 7, 6, plate, { bevel: 5, sheen: 0.8 }); fist(p, 18, 78, STEEL, 5); p.limb(60, 50, 64, 68, 7, 6, plate, { bevel: 5, sheen: 0.8 }); fist(p, 56, 70, '#d4b09c', 5); p.ellipse(25, 48, 8, 7, STEEL, { bevel: 5, sheen: 0.8 }); p.ellipse(62, 48, 8, 7, STEEL, { bevel: 5, sheen: 0.8 }); knight(p, true);
    p.limb(8, 92, 14, 40, 2, 1.8, STEEL, { bevel: 2, sheen: 0.9 }); p.limb(4, 52, 22, 54, 2, 2, GOLD, { bevel: 2 }); p.ellipse(15, 38, 3, 3, GOLD, { bevel: 2 });
  });
  def('knightup', 92, 120, 1.02, p => {
    for (const x of [34, 54]) { p.limb(x, 80, x + (x < 44 ? -2 : 2), 110, 8, 6.4, plate, { bevel: 6, sheen: 0.8 }); p.ellipse(x, 94, 7, 6, STEEL, { bevel: 4, sheen: 0.8 }); p.ellipse(x + (x < 44 ? -4 : 4), 115, 9, 4.6, IRON, { bevel: 3 }); }
    S(p, plate, 'M25 46 Q44 38 63 46 L60 84 Q44 92 28 84Z', { bevel: 8, sheen: 0.8 }); lines(p, '#565e6c', 1.4, [[[44, 44], [44, 86]], [[28, 66], [62, 66]]]); S(p, '#d9cbb0', 'M27 62 L62 54 L62 62 L28 71Z', { bevel: 2, clip: true }); p.rect(44, 59, 7, 5, GORE, FLAT);
    p.limb(26, 50, 14, 68, 7, 6, plate, { bevel: 5, sheen: 0.8 }); p.limb(14, 68, 24, 78, 6, 5, plate, { bevel: 5, sheen: 0.8 }); fist(p, 26, 79, STEEL, 5); p.limb(62, 50, 76, 40, 7, 6, plate, { bevel: 5, sheen: 0.8 }); p.limb(76, 40, 78, 22, 6, 5, plate, { bevel: 5, sheen: 0.8 }); fist(p, 78, 18, STEEL, 5); p.ellipse(25, 48, 8, 7, STEEL, { bevel: 5, sheen: 0.8 }); p.ellipse(62, 48, 8, 7, STEEL, { bevel: 5, sheen: 0.8 }); knight(p, false);
  });
  def('cards', 128, 100, 0.84, p => {
    const sit = (x, y, s, c, o) => { S(p, c, `M${x - 15 * s} ${y + 40 * s} Q${x - 16 * s} ${y + 12 * s} ${x} ${y + 9 * s} Q${x + 16 * s} ${y + 12 * s} ${x + 15 * s} ${y + 40 * s}Z`, { bevel: 7, tex: cloth }); skull(p, x, y, 0.9 * s, o); };
    sit(46, 22, 1, '#4c5a50', { c: OLD }); HAT.top(p, 46, 13, '#2c2230', 13); sit(82, 23, 1, '#6a3a40', { c: BONE, rot: 0.1 }); HAT.cap(p, 82, 15, '#5a6a80');
    sit(17, 34, 1.1, '#5a4a66', { c: BONE, rot: 0.15 }); sit(111, 34, 1.1, '#6a5a3a', { c: OLD, rot: -0.15 }); HAT.digger(p, 111, 24, '#4a3a34');
    p.poly([[14, 60], [40, 48], [92, 48], [114, 60], [110, 68], [18, 68]], WOOD, { bevel: 4, tex: woodH, light: 0.15 }); p.poly([[18, 68], [110, 68], [106, 90], [24, 90]], dark(WOOD, 0.25), { bevel: 4, tex: woodH }); p.poly([[60, 50], [67, 50], [67, 54], [84, 54], [85, 58], [67, 58], [67, 66], [60, 66], [60, 58], [43, 58], [44, 54], [60, 54]], '#8a6a3c', { bevel: 1 });
    const cd = (x, y, r, red) => p.with({ x, y, rot: r }, () => { p.rect(-4, -5, 8, 10, '#efe3cf', { bevel: 1 }); p.rect(-1.4, -2, 3, 3.6, red ? '#c23b3b' : INK, FLAT); }); for (const [x, y, r, q] of [[34, 56, 0.2, 1], [44, 53, -0.4, 0], [90, 55, 0.5, 0], [78, 63, -0.2, 1], [52, 63, 0.9, 0]]) cd(x, y, r, q);
    for (const [x, y, d] of [[32, 57, 1], [97, 57, -1]]) { claw(p, x, y, d); for (const a of [-0.5, 0, 0.5]) p.with({ x: x + d * 6, y: y - 6, rot: a * 0.7 + d * 0.1 }, () => p.rect(-3, -10, 7, 10, a ? '#d8cbb0' : '#efe3cf', { bevel: 1 })); }
    for (const [x, y] of [[63, 60], [68, 61], [65, 57], [71, 57], [60, 56]]) coin(p, x, y); candle(p, 100, 58, 6, 9); p.limb(40, 98, 40, 84, 2, 2, WOOD, { bevel: 1 }); p.limb(88, 98, 88, 84, 2, 2, WOOD, { bevel: 1 }); p.rect(38, 80, 52, 5, '#8a6a48', { bevel: 2 }); S(p, '#5a3f2c', 'M40 82 L42 62 L86 62 L88 82 L82 82 L80 70 L48 70 L46 82Z', { bevel: 3 });
  });
  const planks = (p, x, y, w, h, c) => { p.rect(x, y, w, h, c, { bevel: 3, tex: woodV }); lines(p, dark(c, 0.55), 1.4, [1, 2, 3, 4].map(i => [[x + w * i / 5, y + 1], [x + w * i / 5, y + h - 1]])); };
  def('door', 92, 124, 1.16, p => {
    S(p, STONE, 'M4 124 L4 42 Q6 4 46 3 Q86 4 88 42 L88 124 L76 124 L76 44 Q74 17 46 16 Q18 17 16 44 L16 124Z', { bevel: 5, tex: stone }); lines(p, '#443b4a', 1.2, [[[4, 60], [16, 60]], [[4, 84], [16, 84]], [[4, 106], [16, 106]], [[76, 56], [88, 56]], [[76, 80], [88, 80]], [[76, 102], [88, 102]], [[28, 8], [32, 19]], [[64, 8], [60, 19]]]);
    p.part('#5a3a2c', g => { g.moveTo(16, 124); g.lineTo(16, 44); g.quadraticCurveTo(18, 17, 46, 16); g.quadraticCurveTo(74, 17, 76, 44); g.lineTo(76, 124); }, { bevel: 3, tex: woodV }); lines(p, '#2c1a18', 1.6, [28, 40, 52, 64].map(x => [[x, 18], [x, 124]]), ON);
    for (const y of [42, 96]) { p.part(IRON, g => g.rect(16, y, 60, 7), { bevel: 2, clip: true, sheen: 0.4 }); for (const x of [22, 34, 46, 58, 70]) p.ellipse(x, y + 3.5, 1.7, 1.7, STEEL, { bevel: 1 }); }
    p.rect(33, 54, 27, 14, IRON, { bevel: 2, sheen: 0.4 }); p.rect(36, 57, 21, 8, '#0c060c', FLAT); p.glow(42, 61, 1.8, '#ffb040', 6); p.glow(51, 61, 1.8, '#ffb040', 6);
    lines(p, STEEL, 3, [[[14, 74], [46, 86], [78, 74]]], { bevel: 1, sheen: 0.4 }); lines(p, STEEL, 3, [[[14, 92], [46, 82], [78, 92]]], { bevel: 1, sheen: 0.4 }); for (let i = 0; i < 7; i++) lines(p, '#3a3844', 1, [[[18 + i * 9, 73 + Math.abs(i - 3) * -1 + 8], [21 + i * 9, 82 - Math.abs(i - 3)]]], ON); p.rect(39, 79, 14, 13, GOLD, { bevel: 3, sheen: 0.7 }); p.ellipse(46, 84, 1.8, 1.8, INK, FLAT); p.rect(45, 84, 2, 5, INK, FLAT);
  });
  def('altar', 104, 104, 0.92, p => {
    p.mirror(52, () => { candle(p, 92, 58, 7, 16, { f: '#ff7a4a' }); }); p.rect(16, 92, 72, 11, dark(STONE, 0.2), { bevel: 3, tex: stone }); p.rect(24, 64, 56, 30, '#6a5c6a', { bevel: 5, tex: stone }); p.rect(10, 56, 84, 11, STONE, { bevel: 4, tex: stone, light: 0.1 });
    S(p, GORE, 'M30 57 L74 57 L72 62 L70 76 L67 63 L58 62 L56 86 L52 88 L50 62 L40 62 L38 72 L35 62Z', { bevel: 1, sheen: 0.4, clip: true }); skull(p, 52, 80, 0.72, { c: '#8f8794' }); lines(p, '#443b4a', 1.4, [[[30, 72], [36, 84], [30, 90]], [[74, 72], [68, 84], [74, 90]]]);
    p.poly([[46, 57], [58, 57], [55, 48], [49, 48]], '#a8843c', { bevel: 2 }); S(p, GOLD, 'M28 32 L76 32 Q74 50 52 51 Q30 50 28 32Z', { bevel: 7, sheen: 0.7 }); p.ellipse(52, 32, 24, 5.6, '#a8843c', { bevel: 2, sheen: 0.5 }); p.ellipse(52, 32.6, 20, 4, '#240c14', FLAT); p.glow(52, 33, 1, '#e2533a', 22); p.glowPath('#7a1a1a', g => g.ellipse(52, 34, 14, 1.8, 0, 0, 7)); for (const x of [38, 52, 66]) p.ellipse(x, 42 + (x === 52 ? 2 : 0), 2.4, 2.4, '#c23b3b', { bevel: 1, sheen: 0.9 });
  });
  def('well', 100, 116, 1.02, p => {
    p.mirror(50, () => p.limb(82, 72, 80, 22, 3, 3, WOOD, { bevel: 2, tex: woodV })); p.limb(20, 38, 80, 38, 3.4, 3.4, '#8a6a48', { bevel: 3, tex: woodH }); p.line([[50, 38], [50, 74]], 2, '#b59a68'); p.rect(42, 34, 16, 8, '#b59a68', { bevel: 2 }); p.limb(82, 38, 92, 38, 2, 2, IRON, { bevel: 1 }); p.limb(92, 38, 92, 48, 2, 2, IRON, { bevel: 1 });
    p.poly([[4, 26], [50, 2], [96, 26], [90, 31], [50, 12], [10, 31]], '#6a3a34', { bevel: 4, tex: woodH }); p.poly([[50, 12], [86, 29], [14, 29]], '#3a2228', { bevel: 2 });
    p.ellipse(50, 72, 38, 10, STONE, { bevel: 4, tex: stone }); p.ellipse(50, 72, 29, 7, '#0c060e', FLAT); p.glow(43, 73, 1.4, GRAVELIGHT, 9); p.glow(56, 73, 1.4, GRAVELIGHT, 9); S(p, STONE, 'M12 72 Q14 82 50 83 Q86 82 88 72 L84 108 Q70 115 50 115 Q30 115 16 108Z', { bevel: 6, tex: stone });
    lines(p, '#443b4a', 1.4, [[[14, 90], [50, 96], [86, 90]], [[16, 102], [50, 107], [84, 102]], [[30, 82], [31, 94]], [[52, 84], [52, 96]], [[72, 82], [71, 93]], [[40, 95], [41, 106]], [[62, 95], [61, 106]], [[22, 92], [24, 103]], [[78, 92], [77, 103]]]); S(p, '#5f7040', 'M66 74 Q74 72 84 76 L82 86 Q76 80 74 90 Q70 82 66 74Z', { bevel: 2, clip: true });
    for (const [x, y] of [[43, 71], [57, 71]]) p.limb(x, y, x + (x < 50 ? -2 : 2), y + 7, 1.6, 1.3, OLD, { bevel: 1 });
  });
  def('mirror', 80, 124, 1.12, p => {
    p.mirror(40, () => { p.limb(58, 104, 70, 120, 3.4, 3, '#a8843c', { bevel: 3 }); }); p.ellipse(40, 58, 33, 54, GOLD, { bevel: 5, sheen: 0.6, tex: rough }); p.mirror(40, () => { for (const [x, y] of [[66, 24], [73, 48], [71, 76], [60, 100]]) p.ellipse(x, y, 4.4, 4.4, '#e8c06a', { bevel: 3, sheen: 0.6 }); }); S(p, GOLD, 'M28 8 Q32 -1 40 2 Q48 -1 52 8 Q46 14 40 11 Q34 14 28 8Z', { bevel: 3, sheen: 0.7 });
    p.ellipse(40, 58, 26, 46, '#5a7a90', { bevel: 2, sheen: 0.4 }); p.part('#3c5468', g => g.ellipse(40, 58, 24, 44, 0, 0, 7), ON);
    p.with({ x: 0, y: 0 }, () => { S(p, '#6a4a3c', 'M20 98 Q18 70 28 64 Q40 58 52 64 Q62 70 60 98 Q40 106 20 98Z', { bevel: 7, clip: true, tex: cloth }); face(p, 40, 46, 1.05, { c: '#d8b8a0', grin: 1 }); HAT.digger(p, 40, 35, '#5a4a44'); }); lines(p, '#cfe6ff', 2, [[[22, 40], [34, 20]], [[27, 44], [36, 29]]], Object.assign({}, ON, { alpha: 0.5 })); p.glow(40, 58, 0.5, '#9ad4ff', 26);
  });
  def('hanged', 72, 128, 1.25, p => {
    p.line([[36, 0], [36, 30]], 2.6, '#b59a68'); lines(p, '#7d6a44', 1, [2, 8, 14, 20, 26].map(y => [[35, y + 2], [37.4, y]]), ON); for (const x of [30, 42]) { p.limb(x, 88, x + (x < 36 ? -1 : 1), 114, 5, 4, '#3e3a48', { bevel: 4 }); p.ellipse(x + (x < 36 ? -1 : 1), 121, 4.4, 6, '#241719', { bevel: 3 }); }
    S(p, '#59606c', 'M22 52 Q36 45 50 52 L51 90 Q36 96 21 90Z', { bevel: 7, tex: cloth }); lines(p, '#3a3f4a', 1.4, [[[36, 50], [36, 92]]]); for (const y of [60, 70, 80]) p.ellipse(39, y, 1.4, 1.4, GOLD, { bevel: 1 }); p.limb(23, 55, 17, 84, 5, 4.4, '#59606c', { bevel: 4, tex: cloth }); p.limb(49, 55, 58, 72, 5, 4.4, '#59606c', { bevel: 4, tex: cloth }); p.limb(58, 72, 62, 56, 4.4, 4, '#59606c', { bevel: 4 }); fist(p, 17, 88, '#a8b08c'); fist(p, 63, 52, '#a8b08c'); p.limb(63, 50, 63, 43, 1.7, 1.5, '#a8b08c', { bevel: 1 });
    p.with({ rot: 0.28, ox: 36, oy: 44 }, () => { face(p, 37, 34, 0.98, { c: '#a8b08c', grin: 1 }); S(p, '#5a4634', 'M26 30 Q24 18 37 18 Q50 18 48 30 Q44 22 37 23 Q30 22 26 30Z', { bevel: 3, tex: woodV }); }); ring(p, 36, 48, 8, 3.6, 3, '#b59a68');
  }, { lift: 0 });
  const GH = '#a9d6e0', wisp = { alpha: 1, tex: cloth };
  def('ghostgirl', 68, 92, 0.72, p => {
    S(p, GH, 'M22 44 Q34 38 46 44 L56 78 Q50 90 46 82 Q42 92 36 83 Q30 92 25 83 Q18 90 12 78Z', { bevel: 8, tex: cloth }); p.limb(23, 48, 12, 62, 4, 3.4, GH, { bevel: 3 }); p.limb(45, 48, 56, 62, 4, 3.4, GH, { bevel: 3 }); face(p, 34, 28, 1, { c: '#c4e4ea', sad: 1 }); S(p, '#6f9fb4', 'M22 32 Q17 10 34 10 Q51 10 46 32 Q45 20 38 18 Q28 20 24 22 Q22 26 22 32Z', { bevel: 4, tex: woodV }); p.mirror(34, () => { p.ellipse(51, 28, 4, 7, '#6f9fb4', { bevel: 3, tex: woodV }); p.ellipse(49, 20, 3.4, 2.4, '#e08a86', { bevel: 2 }); });
    p.glow(34, 50, 0.5, '#9fd8e8', 32); p.glow(29.2, 28, 1, '#eaffff', 5); p.glow(38.8, 28, 1, '#eaffff', 5); p.ellipse(58, 84, 7, 7, '#c23b4a', { bevel: 5, sheen: 0.5 }); lines(p, '#efe3cf', 1.6, [[[52, 82], [58, 86], [64, 82]]]);
  });
  def('ghostmum', 92, 128, 1.24, p => {
    S(p, '#8fc0d0', 'M30 40 Q46 32 62 40 L78 112 Q70 126 64 114 Q58 128 48 115 Q40 128 32 114 Q24 127 14 112Z', { bevel: 10, tex: cloth }); lines(p, '#5c8ea2', 1.6, [[[36, 60], [28, 106]], [[56, 60], [64, 106]], [[46, 62], [46, 108]]]);
    p.limb(32, 44, 14, 66, 5.4, 4, '#8fc0d0', { bevel: 5 }); p.limb(14, 66, 26, 82, 4, 3, '#8fc0d0', { bevel: 4 }); p.limb(60, 44, 80, 60, 5.4, 4, '#8fc0d0', { bevel: 5 }); p.limb(80, 60, 74, 80, 4, 3, '#8fc0d0', { bevel: 4 }); for (const [x, y, d] of [[27, 84, 1], [73, 82, -1]]) for (const a of [0, 1, 2]) p.limb(x, y, x + d * (a * 3 - 2), y + 11 - a, 1.6, 0.9, '#c4e4ea', { bevel: 1 });
    S(p, '#3d6678', 'M26 58 Q22 10 46 8 Q70 10 66 58 Q62 70 58 56 L56 26 L36 26 L34 56 Q30 70 26 58Z', { bevel: 5, tex: woodV }); p.ellipse(46, 28, 11, 15, '#c4e4ea', { bevel: 7 }); p.ellipse(41, 26, 3.4, 4.6, '#0c1a24', FLAT); p.ellipse(51, 26, 3.4, 4.6, '#0c1a24', FLAT); p.ellipse(46, 37, 2.6, 4, '#0c1a24', FLAT); p.glow(41, 27, 1.4, '#eaffff', 8); p.glow(51, 27, 1.4, '#eaffff', 8); p.glow(46, 60, 0.5, '#9fd8e8', 40);
  });
  const desk = (p, y, c) => { p.poly([[6, y + 7], [14, y], [98, y], [106, y + 7]], c, { bevel: 2, tex: woodH, light: 0.2 }); p.rect(6, y + 7, 100, 5, dark(c, 0.1), { bevel: 2 }); p.rect(10, y + 12, 92, 116 - y - 13, dark(c, 0.2), { bevel: 4, tex: woodH }); p.mirror(56, () => p.rect(62, y + 17, 34, 116 - y - 24, dark(c, 0.32), { bevel: 3, tex: woodH })); p.mirror(56, () => p.ellipse(79, y + 24, 2.2, 2.2, GOLD, { bevel: 1 })); };
  def('clerk', 112, 116, 1, p => {
    robe(p, { c: '#3d4a58', cx: 56, top: 46, foot: 112, sh: 17, hem: 18, arms: false }); S(p, '#e6dcc4', 'M50 40 L56 52 L62 40Z', { bevel: 1 }); p.poly([[54, 46], [58, 46], [59, 60], [56, 64], [53, 60]], '#7a2f35', { bevel: 1 }); face(p, 56, 27, 1.02, { c: '#c4b29c', sad: 1 }); ring(p, 51, 27, 4, 3.6, 1.2, GOLD, FLAT); ring(p, 61, 27, 4, 3.6, 1.2, GOLD, FLAT); S(p, '#5a564e', 'M43 28 Q42 18 48 16 L46 26Z M69 28 Q70 18 64 16 L66 26Z', { bevel: 2 });
    desk(p, 70, '#75503a'); for (let i = 0; i < 7; i++) p.with({ rot: (i % 3 - 1) * 0.05, ox: 22, oy: 66 }, () => p.rect(12 + (i % 2) * 2, 66 - i * 4, 22, 4, i % 2 ? '#e2d6ba' : '#cdbf9e', { bevel: 1 })); for (let i = 0; i < 3; i++) p.rect(82 - i, 66 - i * 4, 18, 4, i % 2 ? '#e2d6ba' : '#cdbf9e', { bevel: 1 });
    p.poly([[42, 74], [46, 66], [72, 66], [76, 74]], '#efe3cf', { bevel: 1 }); lines(p, '#7a6a5c', 1, [[[49, 68], [69, 68]], [[48, 70.4], [66, 70.4]], [[47, 72.6], [70, 72.6]]]); p.limb(41, 50, 34, 66, 6, 5, '#3d4a58', { bevel: 5 }); p.limb(34, 66, 46, 70, 5, 4.4, '#3d4a58', { bevel: 4 }); fist(p, 48, 70, '#c4b29c', 4); p.limb(71, 50, 80, 64, 6, 5, '#3d4a58', { bevel: 5 }); p.limb(80, 64, 70, 68, 5, 4.4, '#3d4a58', { bevel: 4 }); fist(p, 69, 68, '#c4b29c', 4); p.limb(69, 68, 79, 48, 1, 2.6, '#efe3cf', { bevel: 1 }); candle(p, 91, 55, 6, 10);
  });
  def('scribe', 112, 116, 1, p => {
    robe(p, { c: '#5c4a30', cx: 56, top: 48, foot: 112, sh: 18, hem: 18, arms: false }); hood(p, 56, 30, 1.05, '#6a5638', { face: q => { q.with({ x: 0, y: 3, sx: 0.8, sy: 0.8 }, () => face(q, 0, 0, 1, { c: '#b9a68c', look: -0.6 })); } });
    desk(p, 70, '#5a4238'); p.with({ x: 56, y: 66 }, () => { p.poly([[-24, -8], [0, -3], [24, -8], [28, 8], [0, 11], [-28, 8]], '#7a3a40', { bevel: 2 }); p.poly([[-22, -9], [0, -4], [0, 8], [-25, 5]], '#efe3cf', { bevel: 2 }); p.poly([[22, -9], [0, -4], [0, 8], [25, 5]], '#e2d6ba', { bevel: 2 }); lines(p, '#6a5a5a', 1, [-4, -1, 2].flatMap(y => [[[-19, y - 1], [-4, y + 2]], [[5, y + 2], [19, y - 1]]])); });
    p.limb(40, 52, 32, 66, 6, 5, '#5c4a30', { bevel: 5 }); fist(p, 34, 68, '#b9a68c', 4); p.limb(72, 52, 84, 62, 6, 5, '#5c4a30', { bevel: 5 }); p.limb(84, 62, 74, 64, 5, 4, '#5c4a30', { bevel: 4 }); fist(p, 73, 64, '#b9a68c', 4); S(p, '#d8e4ea', 'M73 62 Q76 42 90 32 Q92 46 75 62Z', { bevel: 2, tex: woodV }); p.rect(92, 60, 9, 9, '#3a4a5a', { bevel: 2, sheen: 0.6 }); candle(p, 17, 72, 7, 18);
  });
  def('owngrave', 92, 104, 0.9, p => {
    p.part(dark(STONE, 0.35), g => { g.moveTo(26, 72); g.lineTo(26, 30); g.arc(50, 28, 24, Math.PI, 0); g.lineTo(74, 72); }, { bevel: 2 }); p.part(STONE, g => { g.moveTo(20, 72); g.lineTo(20, 28); g.arc(44, 27, 24, Math.PI, 0); g.lineTo(68, 72); }, { bevel: 5, tex: stone }); lines(p, '#38303e', 2, [[[34, 16], [34, 23]], [[34, 16], [38, 16], [38, 19], [34, 19]], [[35.4, 19], [38.4, 23]], [[44, 16], [44, 23]], [[52, 23], [52, 16], [56, 16], [56, 19], [52, 19]]]); lines(p, '#38303e', 3.4, [[[30, 31], [38, 38], [38, 44]], [[46, 31], [38, 38]]], ON); lines(p, '#38303e', 3.4, [[[50, 31], [50, 44], [58, 44], [58, 31]]], ON); lines(p, '#443b4a', 1.4, [[[28, 52], [60, 52]], [[33, 58], [55, 58]]]);
    S(p, '#5a4234', 'M2 92 Q8 70 24 72 Q46 66 68 72 Q86 72 90 92 Q70 104 46 103 Q18 104 2 92Z', { bevel: 8, tex: rough }); S(p, '#0e070c', 'M18 86 L28 77 L66 77 L76 86 L70 98 L24 98Z', FLAT); S(p, '#38261f', 'M18 86 L28 77 L66 77 L76 86 L72 88 L64 81 L30 81 L22 88Z', { bevel: 1, edge: false }); spade(p, 86, 40, 82, 74); for (const [x, y] of [[10, 90], [16, 80], [80, 94], [50, 74]]) p.ellipse(x, y, 3, 2, '#7a5a46', { bevel: 2 });
  });
  def('dog', 96, 80, 0.62, p => {
    const B = BONE; p.tube([[18, 40], [8, 28], [10, 14]], 2.2, 1.2, B, { bevel: 2 }); for (const [x, y] of [[13, 34], [8, 26], [9, 18]]) p.ellipse(x, y, 2.6, 2.2, B, { bevel: 2 }); for (const [x, k] of [[26, -3], [58, 3]]) { p.limb(x, 46, x + k - 2, 62, 2.4, 2, OLD, { bevel: 2 }); p.limb(x + k - 2, 62, x + k + 2, 75, 2, 1.8, OLD, { bevel: 2 }); }
    for (let i = 0; i < 6; i++) p.tube([[28 + i * 6, 34], [24 + i * 6, 46], [30 + i * 6, 55]], 1.8, 1, i % 2 ? B : OLD, { bevel: 1 }); p.tube([[18, 40], [34, 33], [52, 34], [64, 38]], 3, 3.4, B, { bevel: 3 }); for (let i = 0; i < 8; i++) p.ellipse(20 + i * 6, 37 - Math.sin(i / 7 * 3.1) * 4, 2.4, 3, B, { bevel: 2 }); p.ellipse(22, 44, 7, 6, B, { bevel: 4 });
    for (const [x, k] of [[18, -4], [64, 4]]) { p.limb(x, 46, x + k, 62, 2.8, 2.2, B, { bevel: 2 }); p.limb(x + k, 62, x + k + 3, 76, 2.2, 2, B, { bevel: 2 }); p.ellipse(x + k + 5, 77, 5, 2.4, B, { bevel: 2 }); } p.limb(62, 38, 70, 26, 3.4, 3, B, { bevel: 3 });
    S(p, B, 'M62 22 Q62 8 74 9 Q82 10 84 17 L94 22 Q95 28 88 29 L76 31 Q64 31 62 22Z', { bevel: 6 }); S(p, OLD, 'M70 30 L90 30 Q88 36 78 36 Q70 36 70 30Z', { bevel: 2 }); p.ellipse(75, 19, 3.2, 3.2, INK, FLAT); p.glow(75, 19, 1.4, GRAVELIGHT, 6); p.ellipse(92, 24, 1.8, 1.6, INK, FLAT); S(p, OLD, 'M64 12 L60 2 L71 9Z', { bevel: 2 }); p.limb(77, 33, 95, 36, 2, 2, '#f0e6c8', { bevel: 2 }); for (const y of [34, 38]) p.ellipse(95, y, 2.6, 2.4, '#f0e6c8', { bevel: 2 }); for (const y of [31, 35]) p.ellipse(76, y, 2.6, 2.4, '#f0e6c8', { bevel: 2 }); p.rect(62, 31, 8, 4, '#a33c2b', { bevel: 1 }); p.ellipse(68, 37, 2.2, 2.4, GOLD, { bevel: 1 });
  });
  def('mimic', 88, 78, 0.68, p => {
    ground(p, 44, 74, 40); p.rect(8, 40, 72, 34, WOOD, { bevel: 5, tex: woodH }); S(p, WOOD, 'M6 34 Q8 8 44 7 Q80 8 82 34 L80 38 L8 38Z', { bevel: 7, tex: woodH, light: 0.1 }); S(p, '#2a0a14', 'M10 36 L78 36 L78 46 L10 46Z', FLAT); S(p, '#c25068', 'M34 44 Q46 38 56 45 Q62 56 54 64 Q46 60 44 50 Q38 48 34 44Z', { bevel: 4, sheen: 0.6 });
    p.part('#efe3cf', g => { for (let i = 0; i < 10; i++) { const x = 11 + i * 6.8; g.moveTo(x, 35); g.lineTo(x + 6, 35); g.lineTo(x + 3, 42 - (i % 2)); g.closePath(); if (i > 2 && i < 7) continue; g.moveTo(x, 48); g.lineTo(x + 6, 48); g.lineTo(x + 3, 41 + (i % 2)); g.closePath(); } }, { bevel: 1 }); for (const x of [14, 66]) { p.rect(x, 9, 8, 27, GOLD, { bevel: 2, sheen: 0.5, clip: true }); p.rect(x, 47, 8, 27, GOLD, { bevel: 2, sheen: 0.5 }); } p.glow(30, 24, 2.6, '#ffd35c', 9); p.glow(56, 24, 2.6, '#ffd35c', 9); p.glowPath('#2a0a14', g => { g.rect(29.4, 21, 1.4, 6); g.rect(55.4, 21, 1.4, 6); }); S(p, '#d8e8ea', 'M52 62 Q56 70 54 74 Q50 73 51 66Z', { bevel: 1, sheen: 0.8 });
  });
  def('fiddler', 92, 120, 1, p => {
    p.mirror(44, () => { p.limb(50, 80, 53, 112, 4.4, 3.4, '#3e3a48', { bevel: 4 }); p.ellipse(56, 116, 8, 3.6, '#241719', { bevel: 2 }); }); S(p, '#4a6a5a', 'M28 50 Q44 42 60 50 L62 84 L70 104 L54 96 L44 88 L34 96 L20 104 L26 84Z', { bevel: 7, tex: cloth }); S(p, '#d8c9a4', 'M38 47 L50 47 L46 78 L42 78Z', { bevel: 2, clip: true }); for (let i = 0; i < 3; i++) lines(p, '#8d7f66', 1.2, [[[39, 56 + i * 7], [49, 56 + i * 7]]]);
    skull(p, 46, 28, 1.05, { rot: 0.22, open: 2 }); p.with({ rot: 0.2, ox: 46, oy: 20 }, () => HAT.cap(p, 46, 20, '#8a3a4a')); S(p, '#d9b25f', 'M34 8 Q26 -2 22 6 Q28 8 34 14Z', { bevel: 2 });
    p.with({ x: 62, y: 46, rot: 0.42 }, () => { p.blob([[-12, 0], [-8, -7], [0, -5], [6, -6], [10, 0], [6, 6], [0, 5], [-8, 7]], '#a5532c', { bevel: 5, sheen: 0.6 }); p.limb(8, 0, 28, 0, 1.8, 1.6, '#3a221c', { bevel: 1 }); lines(p, '#efe3cf', 0.8, [[[-8, -1], [27, -1]], [[-8, 1], [27, 1]]]); }); p.limb(59, 52, 74, 68, 5, 4.4, '#4a6a5a', { bevel: 4 }); p.limb(74, 68, 84, 58, 4.4, 3.6, '#4a6a5a', { bevel: 4 }); claw(p, 85, 56, -1);
    p.limb(29, 53, 22, 70, 5, 4.4, '#4a6a5a', { bevel: 4 }); p.limb(22, 70, 40, 62, 4.4, 3.6, '#4a6a5a', { bevel: 4 }); p.limb(30, 70, 76, 34, 1, 1, '#d8c9a4', { bevel: 1 }); claw(p, 42, 61, 1);
  });
  def('coffinman', 108, 124, 1.08, p => {
    p.poly([[62, 10], [90, 8], [104, 38], [96, 120], [66, 121], [54, 40]], dark(WOOD, 0.1), { bevel: 5, tex: woodV }); p.poly([[66, 17], [87, 15], [98, 39], [91, 114], [70, 115], [60, 41]], '#8e3a50', { bevel: 5, tex: cloth }); for (const y of [34, 54, 74, 94]) for (const x of [70, 79, 88]) p.ellipse(x + (y % 20 ? 0 : 3), y, 1.6, 1.6, GOLD, { bevel: 1 }); p.ellipse(77, 26, 9, 5, '#e6dcc4', { bevel: 3 });
    robe(p, { c: '#4a3a5a', cx: 34, top: 50, foot: 118, sh: 16, hem: 19, l: [14, 84], r: [60, 64], hand: SKIN, open: '#c9a878' }); p.poly([[28, 44], [34, 50], [40, 44], [40, 52], [34, 50], [28, 52]], '#c23b4a', { bevel: 2 }); face(p, 34, 31, 1, { grin: 1, tache: '#2c1c20' }); S(p, '#2c1c20', 'M22 28 Q20 16 34 16 Q48 16 46 28 Q42 21 34 22 Q26 21 22 28Z', { bevel: 3, sheen: 0.8 }); p.rect(6, 82, 14, 18, '#efe3cf', { bevel: 1 }); lines(p, '#8d7f66', 1, [[[8, 86], [18, 86]], [[8, 90], [16, 90]], [[8, 94], [18, 94]]]);
  });
  def('tapeboy', 72, 100, 0.78, p => {
    p.mirror(36, () => { p.limb(41, 72, 43, 92, 3.8, 3, '#d4b09c', { bevel: 3 }); p.ellipse(46, 96, 7, 3.4, '#241719', { bevel: 2 }); }); S(p, '#3a3442', 'M22 48 Q36 41 50 48 L52 76 Q36 81 20 76Z', { bevel: 7, tex: cloth }); p.poly([[30, 44], [36, 50], [42, 44], [40, 54], [36, 51], [32, 54]], '#efe3cf', { bevel: 1 }); face(p, 36, 29, 1, { c: '#d9bca6' }); S(p, '#7a5a34', 'M23 28 Q20 12 36 12 Q52 12 49 28 Q46 19 40 19 L30 21 Q25 21 23 28Z', { bevel: 3, tex: woodV }); HAT.top(p, 36, 16, '#241a26', 12);
    p.limb(23, 51, 12, 66, 4.4, 3.8, '#3a3442', { bevel: 4 }); p.limb(49, 51, 60, 64, 4.4, 3.8, '#3a3442', { bevel: 4 }); S(p, '#e8c65a', 'M10 66 Q36 86 62 64 L62 69 Q36 91 10 71Z', { bevel: 1 }); lines(p, INK, 1, [16, 22, 28, 34, 40, 46, 52].map((x, i) => [[x, 71 + [2, 5, 7, 7.5, 6.5, 4, 1][i]], [x, 74 + [2, 5, 7, 7.5, 6.5, 4, 1][i]]])); fist(p, 10, 68, '#d9bca6', 4); fist(p, 62, 66, '#d9bca6', 4); p.tube([[62, 68], [66, 80], [60, 90]], 2, 1.6, '#e8c65a', { bevel: 1 });
  });
  def('hole', 104, 88, 0.72, p => {
    S(p, '#5a4234', 'M4 70 Q8 54 40 54 Q82 52 98 66 Q104 80 82 85 Q46 90 16 84 Q2 80 4 70Z', { bevel: 6, tex: rough }); p.ellipse(50, 70, 36, 10.6, '#38261f', { bevel: 2, edge: false }); p.ellipse(50, 71.6, 32, 8.6, '#07030a', FLAT); p.limb(84, 74, 84, 30, 2.6, 2.4, WOOD, { bevel: 2, tex: woodV }); p.with({ rot: -0.06, ox: 72, oy: 24 }, () => { box(p, 46, 10, 52, 24, '#8a6a48'); lines(p, '#2c1a18', 2.6, [[[53, 16], [53, 28]], [[60, 16], [60, 28]], [[53, 22], [60, 22]], [[71, 28], [71, 16]], [[71, 28], [77, 28]], [[90, 16], [83, 16], [83, 28], [90, 28]], [[83, 22], [88, 22]]]); ring(p, 65.6, 22, 2.4, 5, 2.4, '#2c1a18', FLAT); for (const [x, y] of [[49, 13], [95, 13], [49, 31], [95, 31]]) p.px(x, y, '#d8d4dc', 2, 2); });
    for (const [x, y] of [[14, 78], [24, 82], [74, 83], [92, 72], [12, 66]]) p.ellipse(x, y, 3.4, 2.4, '#7a5a46', { bevel: 2 });
  });
  def('teeth', 96, 118, 0.98, p => {
    robe(p, { c: '#7a4a5a', cx: 42, top: 50, foot: 114, sh: 18, hem: 25, l: [22, 78], hand: '#c9a68c', open: '#a87a68' }); face(p, 42, 31, 1.06, { c: '#c9a68c', grin: 1 }); p.rect(37, 38, 11, 3, '#fff8e4', FLAT); lines(p, INK, 1, [[[40, 38], [40, 41]], [[43, 38], [43, 41]], [[46, 38], [46, 41]]]); S(p, '#a3483c', 'M27 32 Q24 12 42 11 Q60 12 57 32 L60 46 L52 42 Q56 24 42 20 Q28 24 32 42 L24 46Z', { bevel: 5, tex: cloth }); for (const [x, y] of [[33, 20], [42, 15], [51, 20]]) p.ellipse(x, y, 1.8, 1.8, '#efe3cf', { bevel: 1 });
    S(p, '#8a7454', 'M58 80 Q54 60 68 58 Q84 58 86 78 Q96 104 84 114 Q68 118 56 112 Q50 98 58 80Z', { bevel: 9, tex: cloth }); p.limb(62, 60, 78, 60, 3, 3, '#6a5638', { bevel: 2 }); p.part('#efe3cf', g => { for (const [x, y] of [[64, 54], [70, 51], [76, 54], [67, 49], [73, 47]]) { g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.lineTo(x + 2, y + 6); g.lineTo(x, y + 3); g.lineTo(x - 2, y + 6); } }, { bevel: 1 }); p.limb(58, 54, 70, 62, 6, 5, '#7a4a5a', { bevel: 5 }); fist(p, 72, 61, '#c9a68c'); p.with({ x: 20, y: 72 }, () => S(p, '#efe3cf', 'M-5 -5 Q0 -2 5 -5 L6 1 L3 8 L1 2 L-1 2 L-3 8 L-6 1Z', { bevel: 2 })); lines(p, IRON, 2, [[[17, 84], [24, 74]], [[24, 84], [18, 74]]], { bevel: 1 });
  });
  const guard = (p, x, c, o) => { p.mirror(x, () => { p.limb(x + 5, 84, x + 6, 110, 4.6, 4, '#4a4650', { bevel: 4, sheen: 0.4 }); p.ellipse(x + 8, 114, 6.6, 3.4, '#241719', { bevel: 2 }); }); S(p, c, `M${x - 15} 50 Q${x} 43 ${x + 15} 50 L${x + 16} 90 Q${x} 95 ${x - 16} 90Z`, { bevel: 7, tex: cloth }); p.part('#c9a14c', g => g.rect(x - 2, 46, 4, 48), ON); face(p, x, 32, 0.96, o); S(p, IRON, `M${x - 13} 28 Q${x - 13} 13 ${x} 12 Q${x + 13} 13 ${x + 13} 28Z`, { bevel: 5, sheen: 0.7 }); p.ellipse(x, 28, 16, 3.4, STEEL, { bevel: 2, sheen: 0.7 }); };
  def('guards', 116, 120, 1.02, p => {
    planks(p, 42, 24, 32, 92, '#5a3a2c'); S(p, STONE, 'M36 118 L36 30 Q38 14 58 13 Q78 14 80 30 L80 118 L74 118 L74 32 Q72 22 58 21 Q44 22 42 32 L42 118Z', { bevel: 3, tex: stone }); p.ellipse(68, 72, 2.2, 2.2, GOLD, { bevel: 1 });
    p.limb(8, 116, 8, 18, 1.8, 1.8, WOOD, { bevel: 1 }); p.poly([[8, 2], [13, 18], [8, 22], [3, 18]], STEEL, { bevel: 2, sheen: 0.7 }); guard(p, 26, '#7a3040', { look: 0.8, tache: '#5a3a24' }); p.limb(13, 54, 9, 70, 5, 4, '#7a3040', { bevel: 4 }); fist(p, 9, 72, SKIN); guard(p, 92, '#30587a', { shut: 1 }); p.limb(79, 54, 80, 74, 5, 4, '#30587a', { bevel: 4 }); p.limb(80, 74, 92, 68, 4, 4, '#30587a', { bevel: 4 }); p.limb(105, 54, 106, 72, 5, 4, '#30587a', { bevel: 4 }); p.limb(106, 72, 96, 70, 4, 4, '#30587a', { bevel: 4 }); p.poly([[84, 62], [102, 62], [100, 72], [86, 72]], '#d8a860', { bevel: 3 }); p.rect(85, 66, 16, 2.4, '#7aa04a', FLAT);
  });
  def('beggarking', 92, 108, 0.88, p => {
    S(p, '#5e5a4a', 'M22 54 Q42 44 62 54 L76 100 Q60 108 42 106 Q22 108 8 100Z', { bevel: 9, tex: cloth }); for (const [x, y, c] of [[24, 76, '#7a4a3a'], [54, 84, '#4a5a6a'], [40, 94, '#7a6a3a']]) { p.with({ x, y, rot: 0.2 }, () => p.rect(-6, -5, 12, 11, c, { bevel: 2, clip: true })); lines(p, '#d8c9a4', 1, [[[x - 6, y - 5], [x - 4, y - 7]], [[x + 6, y + 5], [x + 8, y + 3]]], FLAT); }
    p.limb(26, 58, 16, 78, 6, 5, '#6a6654', { bevel: 5 }); p.limb(16, 78, 30, 86, 5, 4.4, '#6a6654', { bevel: 4 }); fist(p, 32, 86, '#b98c70'); p.limb(60, 58, 74, 70, 6, 5, '#6a6654', { bevel: 5 }); p.limb(74, 70, 80, 60, 5, 4.4, '#6a6654', { bevel: 4 }); fist(p, 80, 57, '#b98c70'); S(p, '#a8843c', 'M70 48 L90 48 Q88 58 80 58 Q72 58 70 48Z', { bevel: 3, sheen: 0.4 }); for (const x of [76, 81, 85]) coin(p, x, 47);
    face(p, 42, 36, 1.06, { c: '#b98c70', beard: '#a39a8c', grin: 1 }); HAT.crown(p, 42, 26, '#efe3cf'); lines(p, '#c23b3b', 1.4, [[[33, 22], [38, 22]], [[46, 22], [51, 22]]]); lines(p, '#9a8d78', 1, [[[36, 16], [36, 25]], [[49, 16], [48, 25]]]);
  });
  def('lastbody', 112, 72, 0.56, p => {
    S(p, '#5a1a24', 'M6 64 Q30 52 60 58 Q100 52 108 63 Q90 72 54 71 Q20 72 6 64Z', { bevel: 1, sheen: 0.5 }); p.limb(66, 56, 92, 50, 7, 5.6, '#4a3a40', { bevel: 5, tex: cloth }); p.limb(66, 60, 90, 64, 7, 5.6, '#4a3a40', { bevel: 5, tex: cloth }); p.limb(92, 50, 104, 44, 5, 5, '#2c1c1e', { bevel: 3 }); p.limb(90, 64, 105, 62, 5, 5, '#2c1c1e', { bevel: 3 }); S(p, '#6a4a3c', 'M30 44 Q48 36 70 46 Q76 56 70 66 Q48 70 32 64 Q26 54 30 44Z', { bevel: 8, tex: cloth }); p.part('#33241f', g => g.rect(62, 40, 5, 30), ON);
    p.limb(40, 60, 24, 67, 5, 4, '#6a4a3c', { bevel: 4 }); fist(p, 20, 67, PALE, 4); p.with({ rot: -1.25, ox: 20, oy: 46 }, () => face(p, 20, 46, 0.95, { c: PALE, shut: 1 })); p.with({ rot: -0.25, ox: 14, oy: 30 }, () => HAT.digger(p, 16, 32, '#5a4a44')); p.limb(52, 40, 58, 14, 1.8, 1.6, WOOD, { bevel: 1, tex: woodV }); S(p, STEEL, 'M46 34 L58 37 L55 47 Q50 50 45 46Z', { bevel: 2, sheen: 0.6 }); p.limb(53, 13, 63, 15, 1.8, 1.8, WOOD, { bevel: 1 }); lampAt(p, 92, 34, '#3a4a4a'); p.glow(92, 32, 0.6, GRAVELIGHT, 5);
  });
  def('union', 92, 120, 1, p => {
    robe(p, { c: '#38506a', cx: 44, top: 50, foot: 116, sh: 17, hem: 19, l: [28, 76], r: [66, 72], hand: '#8f6248', belt: '#2c1c1e', open: '#d8c9a4' }); face(p, 44, 31, 1.04, { c: '#8f6248' }); S(p, '#33222a', 'M31 34 Q26 13 44 13 Q62 13 57 34 Q56 21 44 21 Q32 21 31 34Z', { bevel: 4, tex: rough }); HAT.cap(p, 44, 20, '#a3483c'); p.ellipse(31, 58, 4.4, 4.4, GOLD, { bevel: 2, sheen: 0.7 }); lines(p, '#7a5a20', 1.4, [[[29, 58], [33, 58]], [[31, 56], [31, 60.6]]]);
    p.with({ rot: -0.12, ox: 46, oy: 78 }, () => { p.rect(32, 64, 28, 32, '#7a5a3c', { bevel: 2 }); p.rect(35, 68, 22, 26, '#efe3cf', { bevel: 1 }); lines(p, '#6a5a5a', 1.2, [73, 78, 83, 88].map((y, i) => [[42, y], [[54, 50, 55, 48][i], y]])); lines(p, '#c23b3b', 1.4, [[[37, 73], [39, 75], [41, 71]], [[37, 78], [39, 80], [41, 76]]]); p.rect(41, 61, 10, 5, STEEL, { bevel: 1, sheen: 0.7 }); }); fist(p, 32, 82, '#8f6248'); fist(p, 63, 74, '#8f6248'); p.limb(62, 76, 70, 60, 1.1, 1.3, '#e8c65a', { bevel: 1 });
  });
  def('strike', 120, 118, 1.02, p => {
    const board = (x, y, r, rows) => { p.limb(x, y + 14, x + Math.sin(-r) * -20, 76, 1.8, 1.8, WOOD, { bevel: 1 }); p.with({ x, y, rot: r }, () => { p.rect(-20, -13, 40, 26, '#e2d6ba', { bevel: 2 }); rows(p); }); }, dead = (x, y, s, c, o) => { robe(p, { c, cx: x, top: y, foot: 116, sh: 12 * s, hem: 15 * s, l: null, r: null }); skull(p, x, y - 16, 0.92 * s, o); };
    dead(60, 48, 1, '#4c5a50', { c: OLD, open: 2 }); dead(24, 54, 1, '#6a4a3c', { c: BONE, rot: -0.12, open: 3 }); HAT.digger(p, 23, 29, '#5a4a44'); dead(96, 54, 1, '#4a4a66', { c: BONE, rot: 0.12, open: 3 }); HAT.cap(p, 97, 30, '#a3483c');
    board(60, 15, 0.03, () => { lines(p, '#a3302c', 3, [[[-13, -7], [-13, 6]], [[-13, -7], [-4, 6]], [[-4, -7], [-4, 6]]]); ring(p, 6, -0.5, 4.4, 6, 3, '#a3302c', FLAT); lines(p, '#a3302c', 3, [[[15, -7], [15, 2]], [[15, 5.4], [15, 7]]]); }); for (const [x, y] of [[50, 66], [70, 62]]) claw(p, 60, 64 + (x > 60 ? 6 : 0), x > 60 ? 1 : -1);
    p.limb(14, 58, 10, 78, 5, 4, '#6a4a3c', { bevel: 4 }); claw(p, 10, 82, 1); p.limb(34, 58, 42, 72, 5, 4, '#6a4a3c', { bevel: 4 }); p.limb(86, 58, 80, 74, 5, 4, '#4a4a66', { bevel: 4 }); p.limb(106, 58, 112, 44, 5, 4, '#4a4a66', { bevel: 4 }); p.ellipse(113, 40, 4.4, 4.4, BONE, { bevel: 3 }); p.poly([[20, 76], [44, 80], [42, 100], [18, 96]], '#e2d6ba', { bevel: 1 }); lines(p, '#38303e', 1.8, [[[24, 82], [38, 84]], [[24, 87], [36, 89]], [[23, 92], [37, 94]]]);
  });
  def('candle', 104, 92, 0.74, p => {
    p.mirror(52, () => p.poly([[84, 74], [90, 74], [86, 90], [84, 90]], IRON, { bevel: 2 })); box(p, 4, 68, 96, 8, '#6a4a34'); for (const [x, h, w, c] of [[14, 40, 9, '#e2d2ae'], [30, 27, 9, '#cdbb98'], [72, 48, 10, '#e2d2ae'], [90, 33, 9, '#d8c49c']]) { candle(p, x, 68, w, h, { c }); p.rect(x - 5, 58, 10, 6, '#efe3cf', { bevel: 1 }); lines(p, '#6a5a5a', 1, [[[x - 3, 61], [x + 3, 61]]]); }
    p.ellipse(51, 67, 11, 3.4, '#e8a08a', { bevel: 2 }); candle(p, 51, 67, 11, 9, { c: '#e8b09a', f: GRAVELIGHT, k: 1.25 }); p.rect(43, 69, 17, 7, '#efe3cf', { bevel: 1 }); lines(p, '#a3302c', 1.6, [[[46, 72.6], [57, 72.6]]]); p.limb(33, 68, 33, 76, 1.8, 1, '#cdbb98', { bevel: 1 }); p.limb(75, 68, 75, 80, 2, 1, '#e2d2ae', { bevel: 1 });
  });
  def('grinder', 104, 112, 0.94, p => {
    robe(p, { c: '#5a5548', cx: 34, top: 50, foot: 108, sh: 17, hem: 21, hand: '#b98c70', arms: false }); S(p, '#7a5a3c', 'M24 60 L46 60 L50 104 L20 104Z', { bevel: 5, clip: true }); face(p, 34, 32, 1.04, { c: '#b98c70', beard: '#d0c8b8', shut: 1 }); p.rect(22, 27, 25, 6, '#d8cbb0', { bevel: 2 }); S(p, '#d8cbb0', 'M22 28 L14 24 L16 34Z', { bevel: 1 });
    p.mirror(76, () => p.limb(82, 72, 92, 108, 2.8, 2.6, WOOD, { bevel: 2 })); p.ellipse(76, 70, 22, 22, '#8a8490', { bevel: 6, tex: stone }); p.ellipse(76, 70, 15, 15, '#74707c', { bevel: 3, tex: stone }); p.ellipse(76, 70, 4, 4, IRON, { bevel: 2, sheen: 0.6 }); p.limb(76, 70, 94, 76, 2, 2, IRON, { bevel: 1 }); p.limb(94, 76, 94, 84, 2, 2.4, WOOD, { bevel: 1 });
    p.limb(48, 52, 58, 40, 6, 5, '#5a5548', { bevel: 5 }); fist(p, 60, 39, '#b98c70'); p.limb(22, 54, 26, 70, 6, 5, '#5a5548', { bevel: 5 }); p.limb(26, 70, 42, 58, 5, 4.4, '#5a5548', { bevel: 4 }); fist(p, 44, 56, '#b98c70'); p.poly([[42, 53], [66, 43], [97, 37], [68, 50], [45, 59]], '#c8ced8', { bevel: 2, sheen: 0.9 }); p.limb(38, 57, 50, 53, 2.2, 2, '#3a221c', { bevel: 1 });
    p.glow(78, 46, 1.6, '#ffd070', 11); p.glowPath('#ffb040', g => { for (const [x, y, w] of [[84, 40, 4], [90, 34, 3], [94, 42, 3], [98, 30, 2], [86, 30, 2], [92, 26, 2], [100, 38, 2]]) g.rect(x, y, w, 1.4); });
  });
  def('mound', 104, 60, 0.46, p => {
    S(p, '#5a4234', 'M4 52 Q12 26 36 24 Q56 12 74 26 Q96 32 101 52 Q80 60 52 59 Q22 60 4 52Z', { bevel: 12, tex: rough }); for (const [x, y] of [[24, 38], [48, 28], [70, 40], [36, 50], [84, 48], [58, 48]]) p.ellipse(x, y, 4, 2.8, '#7a5a46', { bevel: 2 }); S(p, '#a8b08c', 'M56 34 L55 22 Q55 19 57.4 19 L58 27 L59 14 Q60 11 62 14 L62 26 L64 12 Q66 9 67.6 13 L66.6 27 L69 17 Q71.6 15 72 19 L69 36Z', { bevel: 3 }); S(p, '#5a4234', 'M50 36 Q62 30 76 38 L76 44 L50 44Z', { bevel: 4, tex: rough }); spade(p, 18, 6, 22, 34); for (const x of [8, 14, 90, 96]) p.poly([[x - 1.5, 53], [x + 2, 42], [x + 1.5, 53]], '#5a6a3c', { bevel: 1 });
  });
  def('planted', 80, 104, 0.88, p => {
    S(p, '#5a4234', 'M8 100 Q14 86 40 85 Q66 86 72 100 Q40 107 8 100Z', { bevel: 6, tex: rough }); p.tube([[40, 92], [36, 76], [44, 62], [40, 48]], 4, 3, '#5f8040', { bevel: 3 }); S(p, '#6f9448', 'M38 76 Q20 62 8 72 Q18 86 38 78Z', { bevel: 4, tex: woodH }); S(p, '#6f9448', 'M42 68 Q60 52 73 62 Q62 78 42 72Z', { bevel: 4, tex: woodH }); lines(p, '#4a6830', 1.2, [[[12, 73], [36, 77]], [[70, 63], [44, 70]]]);
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; p.with({ x: 40 + Math.cos(a) * 21, y: 30 + Math.sin(a) * 20, rot: a }, () => p.ellipse(0, 0, 9, 6, i % 2 ? '#d86a7a' : '#e88a8a', { bevel: 3 })); } face(p, 40, 31, 1.3, { c: '#e6c48c', grin: 1 });
  });
  def('book', 100, 104, 0.86, p => {
    S(p, STONE, 'M34 101 L66 101 L60 92 L55 60 L45 60 L40 92Z', { bevel: 4, tex: stone }); p.poly([[24, 62], [76, 62], [70, 70], [30, 70]], STONE, { bevel: 3, tex: stone, light: 0.1 }); p.poly([[4, 34], [50, 48], [96, 34], [93, 62], [50, 73], [7, 62]], '#54306a', { bevel: 3 }); p.poly([[8, 28], [30, 28], [50, 40], [50, 68], [10, 57]], '#efe3cf', { bevel: 4 }); p.poly([[92, 28], [70, 28], [50, 40], [50, 68], [90, 57]], '#e2d6ba', { bevel: 4 }); lines(p, '#a89a84', 1.4, [[[50, 41], [50, 68]]]);
    lines(p, '#6a5a6a', 1.2, [36, 52].flatMap(y => [[[15, y - 1], [42, y + 8]], [[85, y - 1], [58, y + 8]]])); S(p, INK, 'M20 46 Q30 41 41 53 Q30 55 20 46Z M80 46 Q70 41 59 53 Q70 55 80 46Z', FLAT); p.glow(30, 48, 2, '#b48cff', 8); p.glow(70, 48, 2, '#b48cff', 8); S(p, '#c25068', 'M44 62 Q50 60 56 62 L55 80 Q50 85 46 79Z', { bevel: 3, sheen: 0.5 }); p.glow(50, 30, 0.5, '#b48cff', 24); p.glowPath('#cdb0ff', g => { for (const [x, y, s] of [[26, 18, 3], [40, 10, 2], [58, 16, 3], [74, 10, 3], [50, 4, 2], [84, 18, 2]]) { g.rect(x, y, s, 1.4); g.rect(x, y, 1.4, s + 1); } });
  });

  /* 0 Potter's Field */
  def('queue', 124, 116, 1, p => {
    const one = (x, y, s, c, sk, tk) => { p.with({ x, y, sx: s, sy: s, ox: 0, oy: 0 }, () => { S(p, c, 'M-14 24 Q0 17 14 24 L17 84 Q8 90 0 85 Q-8 90 -17 84Z', { bevel: 7, tex: cloth }); face(p, 0, 6, 0.98, { c: sk, sad: 1, look: -0.8 }); S(p, dark(sk, 0.45), 'M-11 2 Q-12 -9 0 -9 Q12 -9 11 2 Q6 -5 0 -5 Q-6 -5 -11 2Z', { bevel: 2, tex: woodV }); p.limb(-12, 28, -15, 46, 4.4, 3.8, c, { bevel: 4 }); p.limb(-15, 46, -4, 48, 3.8, 3.4, c, { bevel: 3 }); fist(p, -3, 48, sk, 3.6); p.rect(-9, 38, 11, 8, tk, { bevel: 1 }); p.rect(-6, 41, 5, 2, '#a3302c', FLAT); }); };
    one(102, 14, 0.92, '#5a5262', '#9aa890', '#e8dcc0'); one(72, 16, 1.02, '#6a5a44', '#b0a88c', '#e8c65a'); one(32, 18, 1.14, '#4c6058', '#a2b094', '#efe3cf'); S(p, '#d8cbb0', 'M18 40 Q32 34 47 41 L46 46 Q32 40 19 46Z', { bevel: 2, clip: true });
  });
  def('widow', 100, 112, 0.94, p => {
    p.with({ rot: 0.05, ox: 74, oy: 100 }, () => p.part(STONE, g => { g.moveTo(56, 104); g.lineTo(56, 52); g.arc(75, 50, 19, Math.PI, 0); g.lineTo(94, 104); }, { bevel: 5, tex: stone })); lines(p, '#443b4a', 1.6, [[[64, 54], [86, 55]], [[67, 61], [83, 62]]]); S(p, '#4a3830', 'M46 108 Q56 98 78 98 Q96 100 99 108Z', { bevel: 4, tex: rough }); p.limb(82, 100, 84, 90, 2.4, 2, '#a8b08c', { bevel: 2 }); p.ellipse(84, 87, 4, 4.4, '#a8b08c', { bevel: 3 });
    S(p, '#332a3a', 'M20 50 Q34 40 50 50 L62 104 Q48 112 34 108 Q18 112 4 104Z', { bevel: 10, tex: cloth }); face(p, 35, 32, 0.95, { c: '#d9c4b0', shut: 1, sad: 1 }); HAT.veil(p, 35, 26, '#4a4054'); S(p, '#d9c4b0', 'M27 26 Q35 21 43 26 L42 38 Q35 44 28 38Z', { bevel: 4 }); lines(p, INK, 1.4, [[[29, 31], [31.6, 32.4], [33.6, 31]], [[41, 31], [38.6, 32.4], [36.6, 31]], [[32.6, 38.6], [35, 37.4], [37.6, 38.6]]]); p.glow(31, 35, 0.9, '#9fd8e8', 3); p.glow(39.4, 36, 0.9, '#9fd8e8', 3); p.limb(48, 56, 54, 70, 5, 4.4, '#332a3a', { bevel: 4 }); p.limb(54, 70, 44, 54, 4.4, 4, '#332a3a', { bevel: 4 }); S(p, '#efe3cf', 'M38 44 L48 42 L52 52 L46 60 L40 54Z', { bevel: 2 }); fist(p, 45, 52, '#d9c4b0', 4);
  });
  def('bellgrave', 88, 100, 0.84, p => {
    S(p, '#5a4234', 'M4 90 Q14 72 44 71 Q74 72 84 90 Q64 99 44 99 Q20 99 4 90Z', { bevel: 8, tex: rough }); p.limb(56, 84, 56, 22, 2.4, 2.2, IRON, { bevel: 2 }); p.tube([[56, 22], [50, 8], [34, 9], [30, 18]], 2.2, 2, IRON, { bevel: 2 }); p.line([[30, 18], [30, 24]], 1.4, STEEL); p.with({ rot: 0.24, ox: 30, oy: 24 }, () => { S(p, GOLD, 'M30 23 Q38 25 38 38 Q39 46 44 50 L16 50 Q21 46 22 38 Q22 25 30 23Z', { bevel: 6, sheen: 0.8 }); p.ellipse(30, 50, 14, 2.6, '#a8843c', { bevel: 1 }); p.ellipse(31, 54, 3, 3, '#7a5a20', { bevel: 2 }); }); lines(p, '#d8c9a4', 1.4, [[[24, 53], [20, 64], [30, 82]]], FLAT);
    p.glowPath('#ffe0a0', g => { g.lineWidth = 1.6; g.moveTo(8, 34); g.quadraticCurveTo(4, 40, 7, 47); g.moveTo(50, 30); g.quadraticCurveTo(55, 37, 52, 45); g.stroke(); return 'stroked'; }); p.ellipse(30, 83, 4, 2, INK, FLAT); p.part(STONE, g => { g.moveTo(62, 82); g.lineTo(62, 58); g.arc(72, 57, 10, Math.PI, 0); g.lineTo(82, 82); }, { bevel: 3, tex: stone }); lines(p, '#443b4a', 1.2, [[[67, 60], [77, 60]], [[68, 65], [76, 65]]]);
  });
  def('shed', 108, 120, 1.08, p => {
    planks(p, 14, 40, 80, 78, '#6a4e38'); p.poly([[2, 44], [54, 10], [106, 44], [100, 50], [54, 20], [8, 50]], '#4a3438', { bevel: 4, tex: woodH }); p.poly([[54, 20], [92, 44], [16, 44]], '#5a4232', { bevel: 2, tex: woodH }); p.ellipse(54, 34, 5, 5, INK, { bevel: 1 }); p.glow(54, 34, 1.4, GRAVELIGHT, 7); planks(p, 28, 56, 38, 62, '#4a3228'); p.rect(26, 53, 42, 4, WOOD, { bevel: 1 }); p.ellipse(61, 88, 2.4, 2.4, STEEL, { bevel: 1 }); p.with({ rot: 0.08, ox: 47, oy: 66 }, () => { p.line([[40, 66], [47, 60], [54, 66]], 1.2, '#b59a68'); p.rect(33, 66, 28, 14, '#d8c9a4', { bevel: 1 }); lines(p, '#3a2a2c', 1.5, [[[36, 71], [48, 71]], [[51, 71], [58, 71]], [[38, 76], [54, 76]]]); });
    spade(p, 82, 52, 80, 98, { c: '#c8ced8' }); p.limb(98, 116, 92, 62, 1.8, 1.8, WOOD, { bevel: 1 }); for (const x of [84, 88, 92, 96]) p.limb(x, 62, x - 1, 52, 1.2, 0.8, IRON, { bevel: 1 }); p.limb(83, 62, 97, 62, 1.4, 1.4, IRON, { bevel: 1 }); S(p, '#5f7040', 'M8 118 Q14 104 20 118Z M96 118 Q100 106 106 118Z', { bevel: 2 });
  });

  /* 1 Root Cellar */
  def('jam', 108, 108, 0.94, p => {
    box(p, 4, 4, 100, 102, '#4a3426', { tex: woodV }); p.rect(9, 9, 90, 92, '#23161a', { bevel: 1 }); const cs = ['#a3303c', '#d08a2c', '#6a3a7a', '#7a9a3c', '#c25068', '#d8b04a', '#8a3a24', '#4a6a9a']; let i = 0;
    for (const y of [36, 67, 98]) { for (const x of [21, 43, 65, 87]) { if (y === 67 && x === 43) { i++; continue; } const c = cs[i++ % 8], big = (x + y) % 3; p.rect(x - 8, y - 19 - big, 16, 19 + big, c, { bevel: 4, sheen: 0.7 }); p.rect(x - 7, y - 24 - big, 14, 5, i % 3 ? '#d8cbb0' : '#a3483c', { bevel: 2 }); p.rect(x - 6, y - 13, 12, 7, '#efe3cf', { bevel: 1 }); lines(p, '#6a5a5a', 1, [[[x - 4, y - 9.6], [x + 3, y - 9.6]]]); } p.rect(6, y, 96, 5, WOOD, { bevel: 2, tex: woodH }); }
    p.rect(34, 43, 18, 24, '#5fae8c', { bevel: 5, sheen: 0.9 }); p.rect(35, 38, 16, 6, '#e8dcc0', { bevel: 2 }); p.rect(36, 53, 14, 9, '#fff4da', { bevel: 1 }); lines(p, '#a3302c', 1.4, [[[38, 56], [48, 56]], [[38, 59], [46, 59]]]); p.glow(43, 49, 1.4, GRAVELIGHT, 14);
  });
  def('turnip', 112, 104, 0.92, p => {
    for (const [a, x] of [[-0.6, 30], [-0.25, 44], [0.1, 58], [0.45, 72], [0.75, 84]]) p.with({ x: 56, y: 36, rot: a }, () => { S(p, x % 4 ? '#6f9448' : '#5a8040', 'M-3 0 Q-13 -18 -4 -34 Q4 -40 8 -28 Q11 -14 3 0Z', { bevel: 4, tex: woodV }); lines(p, '#a8c070', 1.4, [[[0, -2], [1, -28]]]); });
    S(p, '#e4dcc8', 'M56 30 Q100 28 102 58 Q100 88 66 96 L56 103 L46 96 Q12 88 10 58 Q12 28 56 30Z', { bevel: 16, tex: fleshy }); S(p, '#9a4a7a', 'M56 30 Q100 28 102 56 Q82 48 70 56 Q56 46 42 56 Q28 48 10 56 Q12 28 56 30Z', { bevel: 14, tex: fleshy, clip: true, edge: false }); S(p, '#5a4234', 'M2 98 Q28 86 40 94 Q56 100 72 94 Q90 86 110 98 Q84 105 56 104 Q24 105 2 98Z', { bevel: 5, tex: rough });
    lines(p, '#6a4a5a', 2, [[[34, 64], [40, 66], [46, 64]], [[66, 64], [72, 66], [78, 64]]]); lines(p, '#6a4a5a', 2, [[[48, 76], [56, 79], [66, 75]]]); lines(p, '#b8a894', 1.2, [[[16, 70], [26, 74]], [[88, 76], [97, 70]], [[30, 84], [40, 87]]]);
    p.poly([[80, 60], [86, 82], [90, 76], [97, 80], [91, 58]], '#c23b4a', { bevel: 1 }); p.ellipse(86, 58, 8, 8, '#c23b4a', { bevel: 3 }); p.ellipse(86, 58, 5, 5, GOLD, { bevel: 2, sheen: 0.7 }); lines(p, '#7a5a20', 1.6, [[[86, 55.4], [86, 61]]]);
  });
  def('hive', 84, 116, 0.98, p => {
    p.mirror(42, () => { p.limb(48, 90, 51, 110, 3.2, 2.8, BONE, { bevel: 2 }); p.ellipse(54, 113, 7, 3, BONE, { bevel: 2 }); }); p.ellipse(42, 88, 14, 7, OLD, { bevel: 4 }); p.blob([[42, 46], [56, 52], [59, 66], [54, 80], [42, 84], [30, 80], [25, 66], [28, 52]], '#d99a2c', { bevel: 10, sheen: 0.4 }); for (const y of [54, 61, 68, 75]) p.part('#a86a1c', g => { g.lineWidth = 1.6; g.ellipse(42, y, 16, 3, 0, 0, Math.PI); g.stroke(); return 'stroked'; }, ON); for (const [x, y] of [[36, 62], [48, 70], [40, 76]]) p.ellipse(x, y, 3, 2.4, '#3a1c10', FLAT);
    for (let i = 0; i < 5; i++) p.mirror(42, () => p.tube([[42, 48 + i * 8], [58, 46 + i * 8], [62 - i, 54 + i * 8], [52, 58 + i * 7]], 1.9, 1.3, i % 2 ? BONE : OLD, { bevel: 2 })); p.limb(42, 44, 42, 58, 2, 2, BONE, { bevel: 1 }); p.mirror(42, () => { p.limb(56, 46, 68, 64, 2.6, 2.2, BONE, { bevel: 2 }); }); p.limb(68, 64, 62, 84, 2.2, 2, BONE, { bevel: 2 }); claw(p, 61, 87, -1); p.limb(16, 64, 8, 46, 2.2, 2, BONE, { bevel: 2 }); claw(p, 8, 42, 1); skull(p, 42, 25, 1.15, { open: 4 }); S(p, '#d99a2c', 'M37 40 L47 40 L46 47 L43 45 L41 50 L38 45Z', { bevel: 2, sheen: 0.7 });
    p.part('#e8b83c', g => { for (const [x, y] of [[14, 20], [70, 30], [66, 12], [22, 50], [74, 74], [12, 80], [56, 40], [26, 8]]) { g.moveTo(x + 2.6, y); g.ellipse(x, y, 2.6, 1.9, 0, 0, 7); } }, FLAT); p.part('#d8e8ea', g => { for (const [x, y] of [[14, 20], [70, 30], [66, 12], [22, 50], [74, 74], [12, 80], [56, 40], [26, 8]]) g.rect(x - 1, y - 3, 3, 1.4); }, FLAT); p.glow(42, 66, 0.5, '#ffb83c', 18);
  });

  /* 2 Drowned Cisterns */
  def('angler', 108, 112, 0.92, p => {
    p.poly([[56, 92], [104, 92], [108, 108], [50, 108]], IRON, { bevel: 3 }); p.poly([[60, 94], [101, 94], [104, 106], [55, 106]], '#081820', FLAT); lines(p, IRON, 2.4, [66, 74, 82, 90, 98].map(x => [[x, 93], [x + (x - 79) * 0.08, 107]]), { bevel: 1 }); p.glow(80, 101, 0.5, '#4a9dff', 16); p.rect(12, 84, 32, 24, '#6a4a34', { bevel: 4, tex: woodH }); p.part(IRON, g => { g.rect(12, 88, 32, 3); g.rect(12, 101, 32, 3); }, ON);
    p.limb(34, 82, 54, 84, 7, 6, '#4a4a56', { bevel: 5 }); p.limb(54, 84, 52, 102, 6, 5, '#4a4a56', { bevel: 5 }); p.ellipse(56, 106, 8, 4, '#2c2420', { bevel: 3 }); S(p, '#c9a63c', 'M16 48 Q30 40 44 48 L48 86 Q30 92 12 86Z', { bevel: 8, sheen: 0.4 }); face(p, 30, 32, 1, { c: '#c49a80', beard: '#d8d4c8', look: 0.8 }); S(p, '#c9a63c', 'M10 28 Q12 9 30 8 Q48 9 51 28 Q40 22 30 23 Q20 22 10 28Z', { bevel: 5, sheen: 0.4 });
    p.limb(42, 52, 54, 64, 5.4, 4.8, '#c9a63c', { bevel: 4 }); p.limb(54, 64, 60, 58, 4.8, 4.2, '#c9a63c', { bevel: 4 }); p.limb(50, 70, 92, 20, 1.8, 1, '#8a6a48', { bevel: 1 }); fist(p, 60, 57, '#c49a80'); fist(p, 53, 66, '#c49a80'); lines(p, '#d8e8ea', 1, [[[92, 20], [84, 98]]], FLAT); lampAt(p, 8, 76, LAMP);
  });
  def('bath', 120, 92, 0.8, p => {
    p.mirror(60, () => { p.ellipse(98, 86, 6, 5, GOLD, { bevel: 3, sheen: 0.6 }); }); const hair = '#2f5a4c'; S(p, hair, 'M20 48 Q12 14 34 10 Q56 10 54 44 Q58 62 50 64 L20 64Z', { bevel: 6, tex: woodV }); face(p, 36, 30, 1.05, { c: '#8fb8b0' }); S(p, hair, 'M23 30 Q22 12 36 12 Q51 12 49 30 Q46 18 38 19 Q28 18 23 30Z', { bevel: 3, tex: woodV }); p.limb(26, 48, 46, 48, 6, 6, '#8fb8b0', { bevel: 4 });
    p.limb(76, 46, 82, 32, 6, 6.6, '#7aa49c', { bevel: 5 }); p.limb(82, 32, 90, 48, 6.6, 5, '#7aa49c', { bevel: 5 }); p.limb(100, 48, 103, 38, 3.4, 3, '#a8b08c', { bevel: 3 }); p.ellipse(103, 34, 4, 5, '#a8b08c', { bevel: 3 }); p.ellipse(60, 49, 50, 6, '#3a8a94', { bevel: 1, sheen: 0.7 }); lines(p, '#a8dce0', 1.4, [[[60, 48], [72, 48]], [[90, 50], [98, 50]], [[30, 51], [40, 51]]]);
    S(p, '#e2dcd0', 'M6 48 Q8 45 14 48 Q60 58 106 48 Q112 45 114 48 Q114 80 92 85 L28 85 Q6 80 6 48Z', { bevel: 9, sheen: 0.5 }); p.part('#c0b8ac', g => { g.lineWidth = 2; g.moveTo(7, 52); g.quadraticCurveTo(60, 63, 113, 52); g.stroke(); return 'stroked'; }, ON); S(p, '#5a8a6a', 'M76 50 Q80 56 78 66 Q82 74 80 80 Q74 74 75 66 Q72 58 76 50Z', { bevel: 2 }); p.limb(14, 50, 11, 60, 4, 3, '#8fb8b0', { bevel: 3 }); for (const x of [8, 11, 14]) p.limb(x, 60, x, 67, 1.4, 1, '#8fb8b0', { bevel: 1 });
    p.limb(112, 46, 112, 26, 2.4, 2.4, GOLD, { bevel: 2, sheen: 0.6 }); p.tube([[112, 26], [108, 20], [100, 22], [99, 28]], 2.4, 2.2, GOLD, { bevel: 2, sheen: 0.6 }); p.ellipse(99, 40, 1.4, 2.2, '#a8dce0', FLAT);
  });
  def('bottle', 100, 74, 0.56, p => {
    S(p, '#1f5a68', 'M2 62 Q20 52 50 54 Q84 50 98 61 Q86 74 48 73 Q12 74 2 62Z', { bevel: 1, sheen: 0.6 }); lines(p, '#8fd0dc', 1.4, [[[8, 64], [24, 66]], [[74, 66], [92, 63]], [[40, 70], [58, 70]]]);
    p.with({ rot: -0.32, ox: 46, oy: 44 }, () => { S(p, '#3f8a62', 'M10 32 Q8 30 14 28 L56 28 Q64 30 70 37 L88 38 L88 49 L70 50 Q64 57 56 60 L14 60 Q6 58 8 44Z', { bevel: 8, sheen: 0.9 }); p.rect(87, 37, 9, 13, '#b98c5c', { bevel: 2, tex: rough }); p.rect(20, 36, 32, 16, '#f0e4c4', { bevel: 5 }); lines(p, '#7a5a4a', 1.2, [[[25, 41], [46, 41]], [[25, 45], [42, 45]], [[25, 49], [46, 49]]]); p.rect(34, 35, 4, 18, '#c23b3b', { bevel: 1 }); lines(p, '#c8f0d8', 2, [[[16, 32], [54, 32]]], Object.assign({}, ON, { alpha: 0.8 })); }); S(p, '#5a8a4a', 'M14 58 Q26 66 38 56 Q34 70 24 69 Q16 68 14 58Z', { bevel: 2 });
  });
  def('valve', 100, 116, 1, p => {
    const cu = '#8a6a4c'; p.limb(26, 114, 26, 4, 9, 9, cu, { bevel: 7, sheen: 0.5, tex: rough }); p.limb(26, 64, 96, 64, 8, 8, cu, { bevel: 7, sheen: 0.5, tex: rough }); for (const y of [16, 98]) p.rect(14, y, 24, 8, dark(cu, 0.1), { bevel: 3, sheen: 0.4 }); p.rect(84, 52, 8, 24, dark(cu, 0.1), { bevel: 3, sheen: 0.4 }); p.ellipse(56, 64, 14, 14, dark(cu, 0.1), { bevel: 6, sheen: 0.4 });
    ring(p, 56, 62, 25, 25, 6, '#a3382c', { bevel: 3, sheen: 0.5 }); for (let i = 0; i < 3; i++) { const a = 0.5 + i * 2.094; p.limb(56, 62, 56 + Math.cos(a) * 24, 62 + Math.sin(a) * 24, 2.6, 2.6, '#a3382c', { bevel: 2, sheen: 0.4 }); } p.ellipse(56, 62, 5.4, 5.4, GOLD, { bevel: 3, sheen: 0.7 });
    p.with({ rot: -0.07, ox: 60, oy: 20 }, () => { S(p, '#e2d6ba', 'M38 8 L92 8 L92 34 L84 30 L76 36 L66 31 L56 36 L48 31 L38 34Z', { bevel: 2 }); lines(p, '#a3302c', 2.8, [[[43, 13], [43, 24], [47, 24], [49.6, 18.6], [47, 13], [43, 13]], [[66, 24], [66, 13], [73, 24], [73, 13]], [[84.6, 13], [90, 13]], [[87.4, 13], [87.4, 24]]]); ring(p, 57, 18.6, 3.4, 5, 2.6, '#a3302c', FLAT); ring(p, 79, 18.6, 2.6, 5, 2.4, '#a3302c', FLAT); }); p.ellipse(30, 80, 2, 3, '#8fd0dc', { bevel: 1, sheen: 0.8 }); S(p, '#4f9a86', 'M18 40 Q24 44 22 54 L18 52Z M88 70 L96 72 L92 80Z', { bevel: 1, clip: true });
  });

  /* 3 The Kilns */
  def('potter', 108, 116, 0.98, p => {
    robe(p, { c: '#6a4a40', cx: 48, top: 48, foot: 112, sh: 17, hem: 22, arms: false }); S(p, '#b9a68c', 'M37 54 L59 54 L64 108 L32 108Z', { bevel: 5, clip: true, tex: cloth }); for (const [x, y] of [[42, 78], [54, 70], [50, 92]]) p.ellipse(x, y, 4, 3, '#a35a3a', Object.assign({}, ON)); face(p, 48, 30, 1.02, { c: '#a87458', look: 0.4 }); S(p, '#3a2420', 'M35 30 Q32 12 48 11 Q64 12 61 30 Q56 20 48 20 Q40 20 35 30Z', { bevel: 3, tex: woodV }); p.ellipse(48, 8, 8, 6, '#3a2420', { bevel: 4, tex: woodV }); p.limb(40, 9, 58, 5, 0.9, 0.9, '#e2d2ae', { bevel: 1 });
    const mask = (x, y, r, c, o) => p.with({ x, y, rot: r }, () => { p.blob([[0, -13], [9, -9], [10, 2], [5, 12], [-5, 12], [-10, 2], [-9, -9]], c, { bevel: 6 }); p.ellipse(-4, -2, 2.4, 2, INK, FLAT); p.ellipse(4, -2, 2.4, 2, INK, FLAT); if (o) S(p, INK, 'M-4 5 Q0 9 4 5 Q0 6.6 -4 5Z', FLAT); else p.ellipse(0, 6.4, 2, 2.6, INK, FLAT); }); p.limb(34, 52, 24, 66, 5.4, 5, '#6a4a40', { bevel: 4 }); p.limb(24, 66, 36, 74, 5, 4, '#a87458', { bevel: 4 }); p.limb(62, 52, 74, 66, 5.4, 5, '#6a4a40', { bevel: 4 }); p.limb(74, 66, 60, 76, 5, 4, '#a87458', { bevel: 4 }); mask(48, 76, 0, '#d08a5c', 1); fist(p, 38, 80, '#a87458', 4); fist(p, 58, 80, '#a87458', 4);
    p.limb(88, 112, 88, 20, 2.6, 2.4, WOOD, { bevel: 2 }); p.limb(76, 26, 102, 26, 1.8, 1.8, WOOD, { bevel: 1 }); p.limb(74, 62, 104, 62, 1.8, 1.8, WOOD, { bevel: 1 }); mask(80, 40, 0.05, '#c87850', 0); mask(100, 41, -0.05, '#dcc09c', 1); mask(89, 78, 0.03, '#b8623c', 1); mask(12, 98, -0.35, '#dcc09c', 0); p.ellipse(100, 76, 6, 1.6, '#3a221c', FLAT);
  });
  def('kiln', 108, 120, 1.08, p => {
    S(p, '#a34e34', 'M6 118 L10 60 Q18 18 40 14 L42 2 L66 2 L68 14 Q90 18 98 60 L102 118Z', { bevel: 12, tex: stone }); lines(p, '#6a2a20', 1.3, [[[12, 56], [96, 56]], [[9, 76], [30, 76]], [[78, 76], [99, 76]], [[8, 96], [28, 96]], [[80, 96], [101, 96]], [[18, 38], [90, 38]], [[30, 22], [78, 22]], [[40, 22], [38, 38]], [[60, 22], [61, 38]], [[28, 38], [26, 56]], [[50, 38], [50, 52]], [[74, 38], [76, 56]], [[18, 56], [17, 76]], [[90, 56], [91, 76]], [[18, 76], [17, 96]], [[90, 76], [91, 96]]]);
    p.part('#5a2a22', g => { g.moveTo(26, 118); g.lineTo(26, 78); g.arc(54, 78, 28, Math.PI, 0); g.lineTo(82, 118); }, { bevel: 4 }); p.part('#2a0c0a', g => { g.moveTo(32, 114); g.lineTo(32, 80); g.arc(54, 80, 22, Math.PI, 0); g.lineTo(76, 114); }, FLAT); p.glow(54, 94, 2, '#ff7a26', 34); p.glowPath('#d8391c', g => { g.moveTo(34, 113); g.quadraticCurveTo(32, 92, 42, 84); g.quadraticCurveTo(44, 94, 50, 88); g.quadraticCurveTo(52, 74, 57, 70); g.quadraticCurveTo(58, 84, 64, 90); g.quadraticCurveTo(70, 88, 69, 82); g.quadraticCurveTo(76, 96, 74, 113); }); p.glowPath('#ff9a35', g => { g.moveTo(38, 113); g.quadraticCurveTo(38, 100, 44, 96); g.quadraticCurveTo(50, 98, 54, 84); g.quadraticCurveTo(58, 98, 65, 98); g.quadraticCurveTo(70, 104, 69, 113); }); p.glowPath('#fff3c4', g => { g.ellipse(47, 98, 3.4, 4.4, 0.2, 0, 7); g.moveTo(64, 98); g.ellipse(61, 98, 3.4, 4.4, -0.2, 0, 7); g.moveTo(45, 107); g.quadraticCurveTo(54, 113, 63, 107); g.quadraticCurveTo(54, 109, 45, 107); });
    p.poly([[82, 84], [104, 78], [106, 116], [82, 116]], IRON, { bevel: 3, sheen: 0.4 }); for (const y of [88, 110]) p.rect(82, y, 23, 4, STEEL, { bevel: 1 }); p.rect(24, 114, 60, 5, STONE, { bevel: 2, tex: stone });
  });
  def('smith', 112, 116, 0.98, p => {
    robe(p, { c: '#4a4048', cx: 44, top: 50, foot: 112, sh: 20, hem: 20, arms: false }); S(p, '#7a4a2c', 'M30 56 L58 56 L64 108 L26 108Z', { bevel: 6, clip: true, tex: rough }); for (const x of [38, 44, 50]) lines(p, '#d8c9a4', 1.4, [[[x - 3, 52], [x + 3, 52]]]); skull(p, 44, 28, 1.12, { eyes: '#ff9a48' }); S(p, '#8a7a6a', 'M34 36 Q32 52 44 56 Q56 52 54 36 Q50 44 44 44 Q38 44 34 36Z', { bevel: 4, tex: woodV }); p.part('#a3382c', g => g.rect(30, 14, 28, 5), ON);
    S(p, IRON, 'M62 78 L106 78 Q108 84 98 86 L94 88 L92 100 L98 112 L68 112 L74 100 L72 88 Q60 88 62 78Z', { bevel: 4, sheen: 0.5 }); p.rect(64, 74, 42, 6, STEEL, { bevel: 2, sheen: 0.6 }); p.poly([[70, 70], [102, 70], [104, 74], [68, 74]], '#d8562c', { bevel: 1 }); p.glow(84, 72, 1.6, '#ff9a48', 16); p.glowPath('#ffc060', g => g.rect(72, 71, 28, 2)); p.limb(62, 54, 76, 64, 6, 5, BONE, { bevel: 3 }); claw(p, 78, 67, 1);
    p.limb(26, 54, 12, 44, 5, 4, BONE, { bevel: 3 }); p.limb(12, 44, 18, 26, 4, 3.4, BONE, { bevel: 3 }); p.limb(8, 30, 32, 12, 2, 2, WOOD, { bevel: 1, tex: woodH }); claw(p, 18, 23, 1); p.with({ x: 34, y: 10, rot: -0.65 }, () => p.rect(-5, -9, 12, 18, STEEL, { bevel: 3, sheen: 0.7 })); p.glowPath('#ffb040', g => { for (const [x, y] of [[96, 62], [104, 66], [90, 58], [108, 58]]) g.rect(x, y, 2, 2); });
  });
  def('ash', 100, 68, 0.5, p => {
    S(p, '#85808a', 'M4 62 Q14 48 26 44 Q38 20 50 18 Q62 20 72 42 Q90 48 97 62 Q74 68 50 67 Q22 68 4 62Z', { bevel: 14, tex: rough }); for (const [x, y, r] of [[30, 54, 0.4], [70, 56, -0.3]]) p.with({ x, y, rot: r }, () => { p.limb(-7, 0, 7, 0, 1.8, 1.8, '#d8ccb0', { bevel: 1 }); for (const u of [-8, 8]) p.ellipse(u, 0, 2.4, 2.8, '#d8ccb0', { bevel: 1 }); }); skull(p, 84, 54, 0.5, { c: '#c0b6a4', rot: 0.4 }); p.glow(42, 40, 1.4, '#ff7a26', 6); p.glow(60, 50, 1.4, '#ff7a26', 6); p.glow(22, 58, 1, '#ff7a26', 5);
    p.limb(50, 34, 50, 12, 1.6, 1.4, WOOD, { bevel: 1 }); p.with({ rot: 0.05, ox: 50, oy: 12 }, () => { p.rect(30, 4, 42, 16, '#e2d6ba', { bevel: 2 }); lines(p, '#3a2a2c', 2.2, [[[35, 16], [35, 8], [38.4, 12], [42, 8], [42, 16]], [[47, 8], [47, 16]], [[57, 8], [52, 8], [52, 12], [57, 12], [57, 16], [52, 16]], [[67, 8], [62, 8], [62, 16], [67, 16]]]); });
  });

  /* 4 Rimevault */
  const ICE = '#9cc4e8';
  const sheet = (p, d, a) => S(p, ICE, d, { bevel: 8, sheen: 0.7, alpha: a == null ? 0.5 : a, tex: (x, y) => (n1((x + y) >> 2, (x - y + 64) >> 3) > 0.4 ? 0.8 : 0) });
  def('iceguest', 88, 120, 1.02, p => {
    p.ellipse(44, 114, 40, 5, '#cfe2f4', { bevel: 3 }); robe(p, { c: '#4a3a7a', cx: 42, top: 50, foot: 112, sh: 17, hem: 18, l: [22, 78], hand: '#a8c4d8', open: '#d8c890' }); p.limb(56, 52, 68, 42, 6, 5, '#4a3a7a', { bevel: 4 }); p.limb(68, 42, 66, 24, 5, 4.4, '#4a3a7a', { bevel: 4 }); fist(p, 66, 21, '#a8c4d8'); face(p, 42, 31, 1.02, { c: '#a8c4d8', grin: 1, look: 0.9 }); HAT.wig(p, 42, 20, '#d8dce4');
    sheet(p, 'M10 112 L12 40 L24 10 L52 4 L78 14 L82 60 L78 112Z', 0.42); lines(p, '#eaf6ff', 1.4, [[[12, 42], [24, 12]], [[76, 18], [78, 60]], [[24, 12], [30, 40], [22, 70]], [[70, 70], [62, 96]]], Object.assign({}, ON, { alpha: 0.7 })); p.poly([[60, 6], [74, 6], [70, 16], [68, 17], [68, 22], [66, 22], [66, 17], [63, 16]], '#e8f4ff', { bevel: 2, sheen: 0.9 }); p.rect(63, 9, 8, 4, '#a3303c', FLAT); p.glow(37.6, 31, 1, '#eaffff', 4); p.glow(47.4, 31, 1, '#eaffff', 4);
  });
  def('snowman', 84, 108, 0.86, p => {
    const SN = '#dbe8f6'; p.ellipse(42, 103, 38, 5, '#b8cce4', { bevel: 3 }); p.ellipse(42, 80, 29, 25, SN, { bevel: 16, tex: rough }); p.ellipse(42, 48, 21, 18, SN, { bevel: 13, tex: rough }); p.ellipse(42, 25, 15, 14, SN, { bevel: 11, tex: rough }); p.part('#a3483c', g => { g.moveTo(26, 34); g.quadraticCurveTo(42, 43, 58, 34); g.lineTo(58, 40); g.quadraticCurveTo(42, 49, 26, 40); }, { bevel: 2, tex: cloth }); S(p, '#a3483c', 'M50 40 L60 38 L64 62 L55 64Z', { bevel: 2, tex: cloth }); lines(p, '#e2b06a', 1.4, [[[55, 57], [63, 55]], [[54, 51], [62, 49]]]);
    p.ellipse(36, 22, 2.4, 2.8, INK, { bevel: 1, sheen: 0.8 }); p.ellipse(48, 22, 2.4, 2.8, INK, { bevel: 1, sheen: 0.8 }); p.poly([[41, 25], [60, 29], [41, 30]], '#e08a3c', { bevel: 2 }); for (const [x, y] of [[34, 32], [38, 34.4], [43, 35], [48, 33.6]]) p.ellipse(x, y, 1.4, 1.4, INK, FLAT); for (const y of [50, 58, 74, 84]) p.ellipse(42, y, 2.4, 2.4, INK, { bevel: 1 }); p.with({ rot: -0.12, ox: 42, oy: 12 }, () => HAT.top(p, 42, 13, '#2c2230', 13)); p.glow(36, 22, 0.8, '#9fd8ff', 3); p.glow(48, 22, 0.8, '#9fd8ff', 3);
  });
  def('lady', 92, 122, 1.04, p => {
    S(p, '#7a9ad0', 'M32 52 Q44 46 56 52 Q58 66 54 72 Q82 88 86 116 Q44 126 4 116 Q8 88 36 72 Q30 66 32 52Z', { bevel: 12, tex: cloth }); for (const [x, a] of [[18, 112], [34, 116], [54, 116], [72, 112]]) lines(p, '#5474ac', 1.6, [[[44 + (x - 44) * 0.25, 76], [x, a]]]); S(p, '#d8e6f8', 'M4 114 Q14 106 22 114 Q32 107 42 116 Q52 107 62 114 Q74 106 86 114 L86 118 Q44 126 4 118Z', { bevel: 3 }); face(p, 44, 32, 0.98, { c: '#b8d0e8' });
    S(p, '#e4ecf8', 'M30 34 Q26 12 36 6 Q44 0 54 6 Q62 12 58 34 Q56 22 44 21 Q32 22 30 34Z', { bevel: 6, tex: woodV }); p.ellipse(44, 7, 11, 8, '#e4ecf8', { bevel: 5, tex: woodV }); HAT.crown(p, 44, 16, '#9ad4ff'); p.limb(33, 55, 18, 66, 4.4, 3.8, '#b8d0e8', { bevel: 3 }); p.limb(18, 66, 14, 82, 3.8, 3, '#b8d0e8', { bevel: 3 }); p.limb(55, 55, 72, 62, 4.4, 3.8, '#b8d0e8', { bevel: 3 }); p.limb(72, 62, 86, 54, 3.8, 3, '#b8d0e8', { bevel: 3 }); for (const a of [-0.5, 0, 0.5]) p.limb(86, 54, 91, 52 + a * 6, 1.4, 1, '#b8d0e8', { bevel: 1 });
    ring(p, 44, 50, 8, 3, 1.6, '#eaf6ff', { bevel: 1 }); p.glow(44, 55, 1.4, '#9ad4ff', 8); p.part('#eaf6ff', g => { for (const [x, y, l] of [[18, 70, 8], [14, 84, 7], [60, 60, 6], [76, 64, 9], [28, 38, 6]]) { g.moveTo(x - 1.6, y); g.lineTo(x + 1.6, y); g.lineTo(x, y + l); g.closePath(); } }, { bevel: 1, sheen: 0.6 });
  });
  def('icewindow', 112, 76, 0.6, p => {
    p.blob([[8, 50], [24, 28], [58, 20], [92, 28], [106, 50], [90, 68], [54, 73], [20, 68]], '#d6e6f6', { bevel: 6, tex: rough }); p.blob([[18, 50], [30, 34], [58, 28], [86, 34], [97, 50], [84, 63], [54, 67], [28, 63]], '#2a4a78', { bevel: 2 }); face(p, 57, 46, 1.25, { c: '#7fa8c4', sad: 0 }); p.ellipse(57, 57, 4, 3.4, '#0c1a30', FLAT); p.limb(28, 48, 34, 40, 3, 2.4, '#7fa8c4', { bevel: 2 }); for (const a of [-3, 0, 3]) p.limb(34, 40, 37 + a, 34 + Math.abs(a), 1.4, 1.1, '#7fa8c4', { bevel: 1 });
    sheet(p, 'M18 50 L30 34 L58 28 L86 34 L97 50 L84 63 L54 67 L28 63Z', 0.32); lines(p, '#eaf6ff', 1.3, [[[70, 30], [78, 42], [92, 46]], [[78, 42], [74, 54], [82, 62]], [[24, 56], [32, 54], [36, 64]]], Object.assign({}, ON, { alpha: 0.8 })); p.glow(51, 45, 1.2, '#cfe6ff', 6); p.glow(63, 45, 1.2, '#cfe6ff', 6); for (const [x, y, h] of [[10, 52, 18], [102, 52, 22], [96, 34, 14], [20, 34, 13]]) p.poly([[x - 5, y + 4], [x + 1, y - h], [x + 6, y + 4]], ICE, { bevel: 3, sheen: 0.8 });
  });

  /* 5 Gilded Reliquary */
  def('pardoner', 104, 118, 1, p => {
    robe(p, { c: '#8a2f3c', cx: 48, top: 50, foot: 114, sh: 20, hem: 24, arms: false, open: '#e2c890' }); face(p, 48, 31, 1.14, { c: '#d8a488', grin: 1 }); S(p, '#e8dcc0', 'M36 46 Q48 54 60 46 L62 54 Q48 62 34 54Z', { bevel: 3 }); S(p, '#d9b25f', 'M34 24 Q32 8 48 4 Q64 8 62 24 Q48 18 34 24Z', { bevel: 5, sheen: 0.4 }); lines(p, '#8a2f3c', 2, [[[48, 6], [48, 19]], [[43, 12], [53, 12]]]);
    box(p, 18, 82, 62, 10, '#a8843c'); lines(p, '#6a4a24', 2, [[[20, 82], [32, 54]], [[78, 82], [64, 54]]], { bevel: 1 }); for (const [x, r] of [[26, -0.2], [34, 0.1], [42, 0]]) p.with({ x, y: 78, rot: r }, () => { p.limb(0, 3, 0, -6, 2, 1.6, OLD, { bevel: 1 }); p.rect(-2.6, 0, 5, 3, GOLD, { bevel: 1 }); }); skull(p, 54, 76, 0.5, {}); for (const x of [64, 70]) { p.with({ x, y: 78, rot: 0.2 }, () => { p.rect(-3, -7, 6, 10, '#efe3cf', { bevel: 1 }); p.ellipse(0, 1, 2, 2, '#c23b3b', FLAT); }); } p.limb(31, 54, 20, 72, 6, 5, '#8a2f3c', { bevel: 5 }); fist(p, 20, 84, '#d8a488');
    p.limb(65, 54, 84, 60, 6, 5, '#8a2f3c', { bevel: 5 }); p.limb(84, 60, 90, 42, 5, 4.4, '#8a2f3c', { bevel: 4 }); fist(p, 90, 38, '#d8a488'); lines(p, GOLD, 1.8, [[[90, 34], [90, 26]], [[78, 26], [102, 26]]], { bevel: 1 }); lines(p, '#d8c27a', 1, [[[79, 26], [75, 48]], [[79, 26], [84, 48]], [[101, 26], [97, 42]], [[101, 26], [104, 42]]], FLAT); S(p, GOLD, 'M73 48 L86 48 Q84 54 79.6 54 Q75 54 73 48Z M95 42 L104 42 Q103 47 99.6 47 Q96 47 95 42Z', { bevel: 1, sheen: 0.6 }); p.ellipse(80, 46, 4, 3, INK, { bevel: 1 });
  });
  def('finger', 84, 100, 0.84, p => {
    p.rect(14, 86, 56, 12, '#8a2f3c', { bevel: 3 }); p.rect(20, 74, 44, 13, GOLD, { bevel: 4, sheen: 0.6 }); for (const x of [28, 42, 56]) p.ellipse(x, 80, 2.8, 2.8, x === 42 ? '#c23b3b' : '#3f8ac2', { bevel: 1, sheen: 0.9 }); p.mirror(42, () => { p.limb(64, 74, 64, 26, 2.6, 2.6, GOLD, { bevel: 2, sheen: 0.6 }); p.ellipse(64, 23, 3.6, 4, GOLD, { bevel: 2, sheen: 0.7 }); }); S(p, GOLD, 'M20 26 Q22 6 42 4 Q62 6 64 26 L58 26 Q56 12 42 11 Q28 12 26 26Z', { bevel: 3, sheen: 0.7 }); lines(p, GOLD, 2.6, [[[42, 5], [42, -2]]], { bevel: 1 }); p.rect(25, 26, 34, 48, '#3a2430', { bevel: 1 });
    p.glow(42, 48, 0.5, '#ffd873', 26); p.rect(34, 66, 16, 8, '#a83a50', { bevel: 3 }); p.limb(42, 68, 42, 54, 5, 4.4, '#d8bc90', { bevel: 4 }); p.limb(42, 54, 43, 36, 4.6, 3.6, '#d8bc90', { bevel: 4 }); lines(p, '#8a6a48', 1.2, [[[38, 53], [46, 54]], [[39, 55.6], [45, 56]], [[40, 44], [46, 44.6]]]); p.ellipse(43.4, 36, 2.4, 3, '#efe3cf', { bevel: 1 }); p.rect(37, 60, 10, 3, GOLD, { bevel: 1, sheen: 0.7 }); lines(p, '#cfe0ea', 1.6, [[[28, 34], [34, 28]], [[28, 42], [40, 29]]], Object.assign({}, ON, { alpha: 0.6 }));
    p.glowPath('#ffe9a8', g => { for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; g.moveTo(43 + Math.cos(a) * 9, 32 + Math.sin(a) * 9); g.lineTo(43 + Math.cos(a) * 14, 32 + Math.sin(a) * 14); } g.lineWidth = 1.2; g.stroke(); return 'stroked'; });
  });
  def('booth', 104, 122, 1.12, p => {
    p.poly([[4, 26], [52, 4], [100, 26], [98, 34], [6, 34]], '#7a4a2c', { bevel: 5, tex: woodH }); lines(p, GOLD, 2.4, [[[52, 2], [52, 22]], [[46, 9], [58, 9]]], { bevel: 1 }); planks(p, 8, 32, 88, 88, '#6a3f28'); p.rect(4, 114, 96, 7, WOOD, { bevel: 2 }); p.part('#120810', g => { g.moveTo(14, 114); g.lineTo(14, 56); g.arc(28, 56, 14, Math.PI, 0); g.lineTo(42, 114); }, FLAT); S(p, '#8a2436', 'M14 114 L14 54 Q18 46 24 44 Q22 80 30 114Z M42 114 L42 54 Q40 48 36 46 Q36 90 38 114Z', { bevel: 4, tex: cloth });
    S(p, '#8a2436', 'M62 114 L62 54 Q66 43 76 42 Q88 43 90 54 L90 114Z', { bevel: 5, tex: cloth }); for (const x of [69, 76, 83]) lines(p, '#5a1424', 1.6, [[[x, 50], [x + 1, 112]]]); p.rect(44, 52, 16, 26, GOLD, { bevel: 2, sheen: 0.4 }); p.rect(47, 55, 10, 20, '#120810', FLAT); lines(p, '#a8843c', 1, [[[47, 60], [57, 60]], [[47, 65], [57, 65]], [[47, 70], [57, 70]], [[50.4, 55], [50.4, 75]], [[53.8, 55], [53.8, 75]]]); p.glow(50, 63, 1, '#ffd873', 5); p.glow(55, 63, 1, '#ffd873', 5); p.mirror(76, () => p.limb(82, 110, 85, 115, 3.4, 4, '#241719', { bevel: 2 })); for (const x of [10, 94]) p.limb(x, 34, x, 114, 3, 3, '#8a5a38', { bevel: 2 });
  });
  def('plate', 76, 104, 0.88, p => {
    p.glow(38, 52, 0.5, '#ffd873', 30); p.mirror(38, () => { p.limb(56, 60, 70, 74, 2.2, 1.6, '#e8dcc0', { bevel: 1, alpha: 0.5 }); }); S(p, '#a8843c', 'M6 50 Q38 58 70 50 Q66 72 38 73 Q10 72 6 50Z', { bevel: 7, sheen: 0.6 }); p.ellipse(38, 50, 33, 9, GOLD, { bevel: 4, sheen: 0.7 }); p.ellipse(38, 50, 25, 6, '#8a2f3c', { bevel: 1 }); for (const [x, y] of [[28, 50], [36, 52], [44, 49], [40, 46], [32, 46], [50, 51], [24, 48]]) coin(p, x, y); p.ellipse(47, 45, 3, 3, '#efe3cf', { bevel: 1 }); p.px(46, 44, INK); p.px(48, 44, INK); p.px(46, 46, INK); p.px(48, 46, INK); for (const [x, y] of [[30, 34], [44, 28], [38, 18], [52, 36], [22, 26]]) coin(p, x, y);
    lines(p, '#ffe9a8', 1.2, [[[30, 40], [30, 43]], [[44, 34], [44, 38]], [[38, 24], [38, 28]]], FLAT); p.ellipse(38, 98, 22, 3.4, '#241418', { bevel: 1 });
  });

  /* 6 Weeping Hollow */
  const MEAT = '#b04a68';
  def('mouth', 108, 92, 0.86, p => {
    p.blob([[6, 48], [18, 18], [52, 6], [88, 14], [104, 44], [92, 76], [56, 88], [18, 78]], '#8a3454', { bevel: 12, tex: fleshy }); p.blob([[14, 46], [30, 24], [54, 28], [78, 22], [96, 44], [80, 68], [54, 74], [28, 68]], '#d0607c', { bevel: 8, sheen: 0.6, tex: fleshy }); p.blob([[22, 46], [36, 33], [54, 37], [74, 32], [88, 45], [74, 60], [54, 64], [34, 60]], '#2a0814', { bevel: 1 });
    p.part('#f0e4c8', g => { for (let i = 0; i < 9; i++) { const x = 27 + i * 6.6, u = 36 + [2, -1, -1, 1, 1, 0, -2, -1, 3][i]; g.rect(x, u, 5.6, 8 + (i % 2) * 2); const d = 58 + [-3, 1, 2, 3, 3, 3, 2, 0, -4][i]; if (i !== 6) g.rect(x, d - 7, 5.6, 8); } }, { bevel: 2 }); S(p, '#d8506e', 'M40 60 Q46 50 56 52 Q68 50 72 58 Q58 66 40 60Z', { bevel: 4, sheen: 0.7 }); lines(p, '#6a2038', 1.4, [[[18, 28], [26, 34]], [[90, 26], [82, 32]], [[16, 66], [26, 62]], [[92, 66], [82, 62]], [[52, 10], [53, 20]]]); S(p, '#d8e8ea', 'M44 66 Q46 78 44 84 Q40 82 42 70Z', { bevel: 1, sheen: 0.9 }); for (const [x, y] of [[12, 36], [98, 58], [30, 80]]) p.ellipse(x, y, 3, 2.6, '#e88aa0', { bevel: 2, sheen: 0.6 });
  });
  def('heart', 92, 128, 1.25, p => {
    p.tube([[34, 40], [24, 20], [28, 0]], 6, 5, '#7a2440', { bevel: 5, sheen: 0.4 }); p.tube([[50, 38], [54, 18], [46, 0]], 7, 6, '#a83a50', { bevel: 5, sheen: 0.4 }); p.tube([[64, 46], [78, 28], [74, 0]], 5, 4, '#7a2440', { bevel: 4, sheen: 0.4 }); p.tube([[20, 56], [6, 44], [4, 20]], 3, 2, '#5a3a7a', { bevel: 3 });
    p.blob([[44, 42], [66, 38], [84, 54], [82, 78], [64, 102], [46, 116], [28, 100], [12, 78], [12, 56], [28, 42]], '#c23b58', { bevel: 20, sheen: 0.6, tex: fleshy }); S(p, '#e07a8c', 'M20 60 Q28 48 42 52 Q36 58 34 68 Q24 74 20 60Z', { bevel: 4, clip: true, edge: false }); const v = '#6a2a6a'; for (const l of [[[60, 44], [54, 62], [60, 78], [52, 100]], [[56, 66], [72, 70], [76, 82]], [[56, 74], [40, 78], [34, 94]], [[24, 74], [32, 84], [30, 92]]]) p.tube(l, 2, 0.8, v, { bevel: 1, clip: true, edge: false }); lines(p, '#d8c9a4', 1.4, [[[68, 56], [76, 64]], [[66, 62], [70, 54]], [[72, 66], [76, 58]]]); p.glow(46, 76, 1, '#ff5f7e', 40); S(p, '#a8283c', 'M44 114 L48 114 L47 124 Q46 127 45 124Z', { bevel: 1, sheen: 0.8 });
  });
  def('eye', 112, 100, 0.95, p => {
    p.blob([[4, 50], [20, 18], [56, 6], [92, 18], [108, 50], [92, 82], [56, 95], [20, 82]], '#8a3454', { bevel: 12, tex: fleshy }); S(p, '#e8dcd0', 'M12 50 Q30 20 56 19 Q82 20 100 50 Q82 80 56 81 Q30 80 12 50Z', { bevel: 14, sheen: 0.7 }); for (const l of [[[16, 50], [28, 46], [34, 50]], [[20, 60], [32, 58]], [[96, 50], [84, 54], [78, 50]], [[90, 38], [80, 42]], [[34, 30], [40, 36]], [[78, 72], [72, 66]]]) lines(p, '#c23b4a', 1.3, [l]); p.ellipse(56, 50, 20, 21, '#d99a2c', { bevel: 6, sheen: 0.5 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; lines(p, i % 2 ? '#8a4a1c' : '#ffd35c', 1.4, [[[56 + Math.cos(a) * 9, 50 + Math.sin(a) * 10], [56 + Math.cos(a) * 18, 50 + Math.sin(a) * 19]]]); }
    p.ellipse(56, 50, 5, 15, '#120610', { bevel: 1 }); p.glow(49, 40, 2.4, '#fff8e8', 5); p.glow(56, 50, 0.5, '#ffd04a', 22); S(p, '#b04a68', 'M8 48 Q28 12 56 11 Q84 12 104 48 Q82 24 56 24 Q30 24 8 48Z', { bevel: 5, tex: fleshy }); S(p, '#b04a68', 'M8 52 Q28 88 56 89 Q84 88 104 52 Q82 77 56 77 Q30 77 8 52Z', { bevel: 5, tex: fleshy }); p.part('#2a0c18', g => { for (let i = 0; i < 9; i++) { const t = i / 8, x = 18 + t * 76, y = 34 - Math.sin(t * 3.14) * 19, d = (t - 0.5) * 14; g.moveTo(x - 1.6, y + 2); g.lineTo(x + d, y - 10); g.lineTo(x + 1.6, y + 2); g.closePath(); } }, { bevel: 1 });
  });
  def('bigtooth', 84, 116, 1, p => {
    p.blob([[4, 100], [16, 84], [42, 80], [68, 84], [80, 100], [62, 112], [22, 112]], MEAT, { bevel: 9, sheen: 0.5, tex: fleshy }); S(p, '#5a1a30', 'M16 98 Q42 84 68 98 Q42 110 16 98Z', { bevel: 1 }); p.with({ rot: 0.1, ox: 42, oy: 96 }, () => { S(p, '#ece0c0', 'M16 26 Q14 8 28 8 Q38 8 42 15 Q46 8 58 8 Q70 9 68 28 Q66 46 64 62 Q63 88 57 97 Q51 98 50 84 Q48 70 42 70 Q36 70 34 84 Q32 98 26 97 Q20 88 20 62 Q18 46 16 26Z', { bevel: 12, sheen: 0.4 }); S(p, '#6a4a2c', 'M52 24 Q60 20 62 30 Q58 38 51 34Z', { bevel: 2 }); lines(p, '#b8a47c', 1.4, [[[42, 17], [42, 28]], [[24, 50], [26, 74]], [[60, 48], [58, 72]]]); });
    S(p, '#d0607c', 'M2 104 Q8 90 24 96 Q34 104 50 98 Q68 90 82 104 Q70 116 42 115 Q14 116 2 104Z', { bevel: 6, sheen: 0.6, tex: fleshy }); S(p, '#a8283c', 'M30 98 Q32 106 29 111 Q26 108 28 100Z', { bevel: 1, sheen: 0.8 });
  });

  /* 7 Black Court */
  def('footman', 92, 122, 1.06, p => {
    p.mirror(44, () => { p.limb(50, 86, 51, 112, 4, 3.4, '#e8dcc8', { bevel: 3 }); p.ellipse(54, 117, 7, 3.4, '#120a14', { bevel: 2, sheen: 0.6 }); }); S(p, '#4a2f7a', 'M27 50 Q44 42 61 50 L63 84 L72 106 L52 94 L36 94 L16 106 L25 84Z', { bevel: 7, tex: cloth }); S(p, '#e8dcc8', 'M37 46 L51 46 L47 64 L44 68 L41 64Z', { bevel: 2 }); p.mirror(44, () => { lines(p, GOLD, 1.8, [[[52, 50], [51, 90]]]); p.ellipse(61, 50, 6, 3.6, GOLD, { bevel: 2, sheen: 0.6 }); }); for (const y of [70, 77, 84]) p.ellipse(44, y, 1.6, 1.6, GOLD, { bevel: 1 });
    face(p, 44, 31, 1, { c: '#b8a8c8', shut: 1 }); HAT.wig(p, 44, 20, '#d4ccd8'); p.limb(27, 53, 18, 70, 5, 4.4, '#4a2f7a', { bevel: 4 }); p.limb(18, 70, 32, 72, 4.4, 4, '#4a2f7a', { bevel: 4 }); p.limb(61, 53, 72, 66, 5, 4.4, '#4a2f7a', { bevel: 4 }); p.limb(72, 66, 60, 60, 4.4, 4, '#4a2f7a', { bevel: 4 }); S(p, '#efe3cf', 'M30 62 L58 56 L58 98 Q50 104 46 98 Q38 108 34 100 L31 112 L30 90Z', { bevel: 2 }); lines(p, '#6a5a6a', 1.2, [68, 74, 80, 86, 92].map((y, i) => [[34, y], [54 - (i % 2) * 5, y - 3]])); lines(p, '#a3302c', 1.6, [[[34, 81], [52, 77]]]); fist(p, 32, 72, '#e8dcc8', 4); fist(p, 58, 60, '#e8dcc8', 4);
  });
  def('judge', 116, 126, 1.18, p => {
    robe(p, { c: '#5a1f34', cx: 58, top: 52, foot: 122, sh: 22, hem: 24, arms: false }); S(p, '#e8dcc8', 'M42 47 Q58 56 74 47 L78 56 Q58 68 38 56Z', { bevel: 3, tex: (x, y) => ((x + y) % 9 ? 0 : -1) }); skull(p, 58, 32, 1.2, { c: OLD, eyes: '#c08aff' }); HAT.wig(p, 58, 20, '#ded6cc'); skull(p, 58, 33, 1.02, { c: OLD, eyes: '#c08aff', open: 3 });
    p.poly([[6, 82], [16, 74], [100, 74], [110, 82]], '#4a2c40', { bevel: 2, tex: woodH, light: 0.2 }); p.rect(6, 82, 104, 6, '#5a384c', { bevel: 2 }); p.rect(10, 88, 96, 37, '#3a2234', { bevel: 5, tex: woodH }); p.mirror(58, () => p.rect(68, 94, 32, 26, '#2c1828', { bevel: 3 })); S(p, GOLD, 'M58 92 L62 100 L70 101 L64 106 L66 114 L58 110 L50 114 L52 106 L46 101 L54 100Z', { bevel: 2, sheen: 0.6 });
    p.limb(38, 56, 26, 70, 7, 6, '#5a1f34', { bevel: 5 }); claw(p, 27, 75, 1, OLD); p.limb(78, 56, 96, 60, 7, 6, '#5a1f34', { bevel: 5 }); p.limb(96, 60, 98, 42, 5, 4, '#5a1f34', { bevel: 5 }); claw(p, 98, 38, -1, OLD); p.limb(98, 42, 100, 18, 1.8, 1.8, WOOD, { bevel: 1 }); p.with({ x: 100, y: 16, rot: 0.1 }, () => { p.rect(-11, -7, 22, 13, '#7a4a34', { bevel: 3 }); p.rect(-6, -8, 3, 15, GOLD, { bevel: 1 }); p.rect(4, -8, 3, 15, GOLD, { bevel: 1 }); }); p.rect(40, 70, 26, 5, '#efe3cf', { bevel: 1 }); p.rect(42, 66, 24, 4, '#d8cbb0', { bevel: 1 });
  });
  def('invitation', 92, 104, 0.86, p => {
    p.glow(46, 50, 0.5, '#a259ff', 34); p.with({ rot: -0.12, ox: 46, oy: 50 }, () => { p.rect(12, 26, 68, 48, '#e8dcc8', { bevel: 3 }); p.rect(16, 30, 60, 40, '#f4ead4', { bevel: 1 }); ring(p, 46, 50, 27, 17, 1.4, '#8652d6', Object.assign({}, ON)); HAT.crown(p, 46, 45, '#8652d6'); lines(p, '#4a3a5a', 1.4, [[[28, 52], [64, 52]], [[32, 57], [60, 57]], [[36, 62], [56, 62]]]); S(p, '#120a14', 'M12 26 L46 26 L12 40Z M80 74 L50 74 L80 62Z', { bevel: 1 }); p.ellipse(68, 70, 9, 8.4, '#a3203c', { bevel: 4, sheen: 0.6 }); p.with({ x: 68, y: 70, sx: 0.42, sy: 0.42 }, () => skull(p, 0, 0, 1, { c: '#d8506a' })); S(p, '#a3203c', 'M62 77 L60 90 L66 85 L70 91 L73 77Z', { bevel: 2 }); });
    p.part('#8652d6', g => { for (const [x, y, s] of [[10, 14, 3], [82, 18, 3], [6, 76, 2], [84, 92, 2], [30, 8, 2], [60, 98, 3]]) { g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); } }, FLAT); p.ellipse(46, 100, 24, 3, '#1a1024', { bevel: 1 });
  });

  /* hardly ever */
  def('devil', 96, 122, 1.06, p => {
    p.tube([[60, 100], [82, 104], [90, 88], [84, 74]], 2.6, 1.6, '#8a2420', { bevel: 2 }); p.poly([[84, 64], [90, 76], [78, 76]], '#8a2420', { bevel: 2 }); p.mirror(44, () => { p.limb(50, 86, 52, 110, 4.8, 4, '#2c2230', { bevel: 4 }); p.poly([[46, 112], [58, 112], [60, 120], [53, 118], [46, 120]], '#120a0e', { bevel: 2 }); }); S(p, '#2c2230', 'M25 50 Q44 42 63 50 L64 92 Q54 98 44 92 Q34 98 24 92Z', { bevel: 7, tex: cloth }); S(p, '#e8dcc8', 'M36 46 L52 46 L46 74 L42 74Z', { bevel: 2 }); p.poly([[38, 50], [44, 54], [50, 50], [50, 58], [44, 54], [38, 58]], '#c23b3b', { bevel: 2 });
    face(p, 44, 32, 1.06, { c: '#c0402c', grin: 1 }); S(p, '#1c1018', 'M31 28 Q32 16 44 24 Q56 16 57 28 Q58 18 52 15 Q44 11 36 15 Q30 18 31 28Z', { bevel: 3, sheen: 0.8 }); p.mirror(44, () => p.tube([[52, 18], [62, 14], [63, 2]], 3.4, 0.8, '#e2d2ae', { bevel: 2 })); S(p, '#1c1018', 'M41 45 L47 45 L44 53Z', { bevel: 1 }); p.glow(39, 32, 1.2, '#ffd35c', 5); p.glow(49.2, 32, 1.2, '#ffd35c', 5);
    p.limb(26, 53, 16, 70, 5.4, 4.6, '#2c2230', { bevel: 4 }); p.limb(16, 70, 24, 78, 4.6, 4, '#2c2230', { bevel: 4 }); S(p, '#efe3cf', 'M6 66 Q12 62 30 66 L34 104 Q30 112 24 106 L12 108 Q6 104 8 98Z', { bevel: 3 }); lines(p, '#6a4a4a', 1.2, [74, 79, 84, 89, 94].map((y, i) => [[11, y], [28 - (i % 3) * 3, y + 1]])); p.ellipse(25, 101, 3.4, 3.2, '#c23b3b', { bevel: 1 }); fist(p, 28, 76, '#c0402c', 4); p.limb(62, 53, 76, 60, 5.4, 4.6, '#2c2230', { bevel: 4 }); p.limb(76, 60, 74, 46, 4.6, 4, '#2c2230', { bevel: 4 }); fist(p, 74, 43, '#c0402c', 4); S(p, '#1c1018', 'M73 42 Q74 24 86 14 Q90 28 76 42Z', { bevel: 2, tex: woodV });
  });
  def('death', 104, 116, 0.98, p => {
    p.limb(12, 112, 18, 10, 2.2, 2, '#6a5a4a', { bevel: 2, tex: woodV }); S(p, '#b8c0cc', 'M14 14 Q34 -4 66 10 Q40 6 20 20Z', { bevel: 3, sheen: 0.9 }); p.rect(34, 88, 48, 22, STONE, { bevel: 4, tex: stone }); S(p, '#2c2836', 'M36 54 Q56 44 74 54 L80 84 Q92 90 90 110 L70 114 L42 112 L30 108 Q28 86 36 54Z', { bevel: 10, tex: cloth }); lines(p, '#16121e', 1.6, [[[46, 74], [42, 108]], [[66, 80], [70, 110]]]); p.ellipse(80, 111, 9, 4, BONE, { bevel: 2 }); p.ellipse(58, 112, 9, 4, BONE, { bevel: 2 });
    hood(p, 56, 32, 1.14, '#38324a', { face: q => skull(q, 0, 2, 0.8, { eyes: '#9fd8e8' }) }); p.rect(44, 80, 34, 7, '#a3483c', { bevel: 2 }); p.part('#efe3cf', g => { for (let i = 0; i < 6; i++) g.rect(44 + i * 6, 80 + (i % 2) * 3, 3, 3); }, FLAT); p.limb(38, 58, 34, 74, 6, 5, '#38324a', { bevel: 5 }); p.limb(34, 74, 50, 66, 5, 4.4, '#38324a', { bevel: 4 }); p.limb(74, 58, 80, 72, 6, 5, '#38324a', { bevel: 5 }); p.limb(80, 72, 68, 66, 5, 4.4, '#38324a', { bevel: 4 });
    p.poly([[46, 60], [70, 56], [71, 61], [47, 65]], '#d8b078', { bevel: 2 }); p.poly([[47, 64], [71, 60.4], [71, 63], [47, 67]], '#f4d85a', { bevel: 1 }); p.poly([[47, 66], [71, 62], [70, 67], [48, 71]], '#d8b078', { bevel: 2 }); claw(p, 50, 66, 1); claw(p, 68, 63, -1); p.rect(84, 92, 14, 17, '#4a6a8a', { bevel: 3, sheen: 0.6 }); p.rect(85, 88, 12, 4, STEEL, { bevel: 1 });
  });
  def('goose', 84, 96, 0.66, p => {
    const W = '#efe9dc'; for (const x of [36, 50]) { p.limb(x, 78, x + 1, 90, 1.8, 1.6, '#e08a3c', { bevel: 1 }); p.poly([[x - 5, 95], [x + 1, 88], [x + 10, 95]], '#e08a3c', { bevel: 2 }); } S(p, W, 'M10 52 Q4 44 2 48 Q6 66 22 78 Q42 88 60 78 Q74 66 66 50 Q56 42 40 46 Q22 50 10 52Z', { bevel: 13, tex: cloth }); S(p, '#d4ccc0', 'M14 56 Q32 46 52 54 Q54 68 40 72 Q22 72 14 56Z', { bevel: 6, tex: woodH }); lines(p, '#a89f94', 1.4, [[[20, 62], [44, 62]], [[24, 67], [42, 67]]]);
    p.tube([[60, 58], [68, 44], [58, 30], [62, 16]], 8, 5, W, { bevel: 6 }); p.ellipse(63, 14, 8.4, 7.4, W, { bevel: 6 }); p.poly([[69, 10], [83, 15], [82, 18], [69, 19]], '#e08a3c', { bevel: 2 }); lines(p, '#8a4a1c', 1, [[[70, 15.4], [81, 16.6]]]); p.ellipse(65, 11.6, 2, 2.2, INK, FLAT); p.px(65, 10, '#fff'); lines(p, INK, 1.6, [[[60, 7], [68, 9.6]]]);
  });

  /* ---------- sprites that already exist somewhere else ---------- */
  const BORROW = { skeleton: ['enemy', 'skeleton'], witch: ['enemy', 'rootwitch'], campfire: ['prop', 'campfire'], throne: ['prop', 'throne'] };
  const cache = {}, A = MD.EncounterArt = { ids: () => Object.keys(DEFS).concat(Object.keys(BORROW)), has: id => !!(DEFS[id] || BORROW[id]) };
  A.get = function (id, frame, flame) {
    if (cache[id]) return cache[id]; const b = BORROW[id];
    if (b && b[0] === 'prop') return base.get(b[1], frame, flame);
    if (b) { const s = MD.Sprites && MD.Sprites.get(b[1], 'idle0'); return s ? cache[id] = Object.assign({}, s, { scale: MD.Sprites.info(b[1]).scale, lift: 0, frames: 1 }) : null; }
    const d = DEFS[id]; return d ? cache[id] = Object.assign(K.draw(d.w, d.h, d.draw), { scale: d.scale, lift: d.lift || 0, frames: 1 }) : null;
  };
  /* the renderer asks MD.Props for whatever stands on a floor, so that is where these answer from */
  const base = { get: P.get.bind(P), has: P.has, variants: P.variants, frames: P.frames }, mine = id => { id = String(id); return id.startsWith('enc_') ? id.slice(4) : null; };
  P.get = (id, frame, flame) => { const m = mine(id); return m == null ? base.get(id, frame, flame) : A.get(m, frame, flame); };
  P.has = id => { const m = mine(id); return m == null ? base.has(id) : A.has(m); };
  P.variants = id => (mine(id) == null ? base.variants(id) : [id]);
  P.frames = id => { const m = mine(id); return m == null ? base.frames(id) : BORROW[m] && BORROW[m][0] === 'prop' ? base.frames(BORROW[m][1]) : 1; };

  /* ---------- portraits: a niche of the biome's own stone, its light, and whoever is in it ---------- */
  const W = 132, H = 140, scenes = {};
  function scene(b) {
    if (scenes[b]) return scenes[b]; const d = (MD.DATA.biomes || [])[b] || { wall: '#5e4048', floor: '#4b3833', fog: '#170d14', torch: '#63d3b4', trim: '#84605c' }, r = MD.rng(b * 77 + 5), wall = K.mix(d.wall, d.fog, 0.35), floor = K.mix(d.floor, d.fog, 0.2);
    const s = K.draw(W, H, p => {
      p.rect(0, 0, W, H, d.fog, FLAT); const low = 104;
      if (b === 6) { p.rect(0, 0, W, low, wall, { bevel: 0, tex: fleshy, edge: false }); for (let i = 0; i < 9; i++) p.tube([[r() * W, 0], [r() * W, low * 0.5], [r() * W, low]], 3 + r() * 3, 2, K.mix(d.wall, d.trim, r() * 0.4), { bevel: 3, tex: fleshy, edge: false, dark: 0.25 }); }
      else for (let y = 0, k = 0; y < low; y += 15, k++) for (let x = -(k % 2) * 13; x < W; ) { const w = 21 + Math.floor(r() * 9); p.rect(x + 1, y + 1, w - 2, 13, K.mix(wall, d.fog, r() * 0.35), { bevel: 3, tex: stone, dark: 0.1 }); x += w; }
      for (let k = 0, y = low; y < H; k++) { const h = 7 + k * 5; for (let x = -20 - (k % 2) * 14, w = 26 + k * 9; x < W; x += w) p.poly([[66 + (x - 66) * 0.96, y], [66 + (x + w - 2 - 66) * 0.96, y], [66 + (x + w - 2 - 66) * 1.05, y + h - 1], [66 + (x - 66) * 1.05, y + h - 1]], K.mix(floor, d.fog, r() * 0.25), { bevel: 2, tex: rough }); y += h; }
    }, { outline: false });
    const c = K.cv(W, H), g = c.getContext('2d'); g.drawImage(s.color, 0, 0);
    const light = (x, y, rad, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, rad), h = K.hex(col).map(Math.round); q.addColorStop(0, 'rgba(' + h + ',' + a + ')'); q.addColorStop(1, 'rgba(' + h + ',0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); };
    g.globalCompositeOperation = 'soft-light'; light(66, 62, 78, d.torch, 0.95); g.globalCompositeOperation = 'screen'; light(66, 58, 62, d.torch, 0.2); g.globalCompositeOperation = 'multiply'; const v = g.createRadialGradient(66, 70, 40, 66, 70, 100); v.addColorStop(0, '#ffffff'); v.addColorStop(1, '#2a1a26'); g.fillStyle = v; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
    return scenes[b] = c;
  }
  A.portrait = function (en) {
    const c = K.cv(W, H), g = c.getContext('2d'), s = A.get(en.art, 0); g.imageSmoothingEnabled = false; g.drawImage(scene(en.biome | 0), 0, 0); if (!s) return c;
    const f = K.flat(s), k = Math.min(1, (W - 6) / s.w, (H - 6) / s.h), w = Math.round(s.w * k), h = Math.round(s.h * k), x = Math.round((W - w) / 2), hung = /^(hanged|maudsnare|heart)$/.test(en.art), y = hung ? 0 : H - 8 - h - (h < 90 ? 6 : 0);
    if (!hung) { g.fillStyle = 'rgba(10,4,10,.5)'; g.beginPath(); g.ellipse(W / 2, y + h - 2, w * 0.46, 6, 0, 0, 7); g.fill(); }
    g.drawImage(f, x, y, w, h); return c;
  };
  A.scene = scene;
})(typeof window !== 'undefined' ? window : globalThis);
