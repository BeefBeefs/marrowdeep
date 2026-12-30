/* Marrowdeep encounter art, once more: who turns up in the stories that go on (js/data/encounters-again.js), and the knight who has found work (js/again.js), who is
     the sprite 'scarfknight' while he fights and the prop 'friend_kneels' when he has had enough. Both of them, and he off duty, are painted by the same few functions, so that he is the same man everywhere.
   Loads after encounter-art-more.js and every file with sprites, and answers for its own pieces through MD.EncounterArt and MD.Props. Whoever has been met before is not drawn twice: old() copies the picture there is into the scene. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, A = MD.EncounterArt, P = MD.Props; if (!K || !A || !P) return;
  const n1 = K.noise(17), n2 = K.noise(53);
  const rough = (x, y) => n1(x, y) * 0.7, cloth = (x, y) => n1(x >> 1, y >> 3) * 0.55, woodV = (x, y) => n2(x, y >> 3) * 0.75, woodH = (x, y) => n2(x >> 3, y) * 0.75, knit = (x, y) => (x + y & 1) * 0.35 + n1(x >> 1, y >> 1) * 0.3, stone = (x, y) => n1(x >> 1, y >> 1) * 0.6 + n2(x, y) * 0.3;
  const INK = '#1c0f1c', BONE = '#e4d8bc', OLD = '#cbbd9c', IRON = '#5d5b66', STEEL = '#8d8b98', WOOD = '#6f4c34', STONE = '#7c7480', GOLD = '#dcae4e', PAPER = '#efe3cf', SKIN = '#d4b09c', PLATE = '#8f98a8', PLUME = '#c23b4a', WOOL = '#c9402e', WOOL2 = '#efd9a8', GRAVELIGHT = '#63d3b4';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, ON = { bevel: 0, edge: false, dither: 0, clip: true }, METAL = { bevel: 5, sheen: 0.8 };
  const dark = (c, t) => K.mix(c, '#140b16', t == null ? 0.35 : t);
  const S = (p, c, d, o) => p.part(c, new Path2D(d), o);
  const lines = (p, c, w, list, o) => p.part(c, g => { g.lineWidth = w; for (const l of list) l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); return 'stroked'; }, o || ON);
  const ring = (p, x, y, rx, ry, w, c, o) => p.part(c, g => { g.lineWidth = w; g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); return 'stroked'; }, Object.assign({ bevel: 2 }, o));
  const fist = (p, x, y, c, r) => { r = r || 4.4; p.ellipse(x, y, r, r * 0.9, c || SKIN, { bevel: 3 }); lines(p, dark(c || SKIN, 0.5), 1, [[[x - 1.6, y + 1], [x - 1.6, y + 3]], [[x + 1.2, y + 1], [x + 1.2, y + 3]]]); };
  function skull(p, x, y, s, o) {
    o = o || {}; const c = o.c || BONE;
    p.with({ x, y, sx: s, sy: s, rot: o.rot || 0 }, () => {
      const j = o.open || 0; if (j) p.rect(-6, 5, 12, 4 + j, '#3a1420', FLAT);
      S(p, c, `M-7 ${5 + j} L-6.5 ${11 + j} Q0 ${15 + j} 6.5 ${11 + j} L7 ${5 + j} Q0 ${10 + j} -7 ${5 + j}Z`, { bevel: 3, dark: 0.15 });
      p.blob([[0, -13], [8, -11], [12, -3], [9, 4], [6, 9], [-6, 9], [-9, 4], [-12, -3], [-8, -11]], c, { bevel: 8 * s });
      p.ellipse(-4.6, 0, 3.4, 3.6, INK, FLAT); p.ellipse(4.6, 0, 3.4, 3.6, INK, FLAT); p.poly([[0, 3], [1.9, 6.6], [-1.9, 6.6]], INK, FLAT); lines(p, '#6b4d48', 1, [-3.6, -1.2, 1.2, 3.6].map(u => [[u, 7.6], [u, 9.6]]));
      if (o.eyes) { p.glow(-4.6, 0.4, 1.5, o.eyes, 6); p.glow(4.6, 0.4, 1.5, o.eyes, 6); }
    });
  }
  function face(p, x, y, s, o) {
    o = o || {}; const c = o.c || SKIN;
    p.with({ x, y, sx: s, sy: s, rot: o.rot || 0 }, () => {
      p.ellipse(-11.5, 1, 2.6, 3.8, c, { bevel: 2 }); p.ellipse(11.5, 1, 2.6, 3.8, c, { bevel: 2 }); p.blob([[0, -13], [8, -11], [11, -2], [9, 7], [4, 13], [-4, 13], [-9, 7], [-11, -2], [-8, -11]], c, { bevel: 8 * s });
      const q = o.sad ? 1.4 : 0; lines(p, dark(c, 0.55), 1.6, [[[-8, -3.4 + q], [-3, -4 - q * 0.7]], [[8, -3.4 + q], [3, -4 - q * 0.7]]]);
      if (o.shut) lines(p, INK, 1.4, [[[-7, 0], [-4.6, 1.2], [-2.6, 0]], [[7, 0], [4.6, 1.2], [2.6, 0]]]); else for (const u of [-4.8, 4.8]) { p.ellipse(u, 0, 2.6, 2.1, PAPER, FLAT); p.rect(u - 1 + (o.look || 0), -1.2 + (o.up || 0), 2.2, 2.4, INK, FLAT); }
      p.poly([[-0.6, -1], [1.4, -1], [2.6, 4.6], [-1.6, 4.8]], c, { bevel: 2, light: 0.3, edge: false }); lines(p, dark(c, 0.5), 1, [[[-1.6, 5], [2.4, 5]]]);
      if (o.grin) { S(p, INK, 'M-5 7.4 Q0 11.8 5 7.4 Q0 9 -5 7.4Z', FLAT); p.rect(-3, 8, 6, 1.2, PAPER, FLAT); } else lines(p, dark(c, 0.65), 1.4, [o.sad ? [[-3.4, 9.6], [0, 8.4], [3.4, 9.6]] : [[-3.4, 8.8], [0, 9], [3.6, 8.4]]]);
      if (o.tache) S(p, o.tache, 'M0 6 Q-5 5 -9 9 Q-4 10 0 8 Q4 10 9 9 Q5 5 0 6Z', { bevel: 2 });
    });
  }
  const hat = (p, x, y, c, s) => p.with({ x, y, sx: s || 1, sy: s || 1 }, () => { p.ellipse(0, 0, 19, 4.4, c, { bevel: 3 }); S(p, c, 'M-11 0 Q-13 -13 -4 -12 Q0 -9 4 -13 Q13 -13 11 0Z', { bevel: 5, tex: rough }); p.part('#3b2a24', g => g.rect(-14, -4, 28, 3), ON); });
  /* a picture that exists already, set down at x, y */
  function old(p, s, x, y) {
    if (!s) return; const im = s.color.getContext('2d').getImageData(0, 0, s.w, s.h).data, D = p.data, g = p.g;
    for (let j = Math.max(0, -y); j < s.h && j + y < p.h; j++) for (let i = Math.max(0, -x); i < s.w && i + x < p.w; i++) {
      const k = (j * s.w + i) * 4, q = ((j + y) * p.w + i + x) * 4; if (im[k + 3] < 128 || im[k] === 20 && im[k + 1] === 11 && im[k + 2] === 22 && !D[q + 3]) continue;      // of its outline only what lies over something, the kit draws the outer one
      D[q] = im[k]; D[q + 1] = im[k + 1]; D[q + 2] = im[k + 2]; D[q + 3] = 1;
    }
    if (s.glow) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s.glow, x, y); g.restore(); p.lit = true; }
  }

  /* ---------- the knight and the scarf ---------- */
  const helm = (p, x, y, o) => p.with({ x: x - 44, y: y - 28, rot: o && o.rot || 0, ox: 44, oy: 40 }, () => {
    face(p, 44, 28, 0.95, Object.assign({ tache: '#8a5a34' }, o)); S(p, PLATE, 'M30 30 Q28 9 44 8 Q60 9 58 30 L54 30 Q54 17 44 16 Q34 17 34 30Z', { bevel: 4, sheen: 0.8 }); S(p, PLUME, 'M44 9 Q40 -1 52 0 Q66 2 66 16 Q58 7 47 10Z', { bevel: 3, tex: woodV });
  });
  /* twice round the neck and one end down to l: a list of points. It is the brightest thing on him, because it is what he is known by */
  function scarf(p, x, y, l, w) {
    w = w || 6.4; p.tube(l, w, w * 0.92, WOOL, { bevel: 4, tex: knit });
    for (let i = 0; i < l.length - 1; i++) { const a = l[i], b = l[i + 1], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = -(b[1] - a[1]) / n * w, v = (b[0] - a[0]) / n * w; for (const k of n > 12 ? [0.3, 0.8] : [0.55]) { const cx = a[0] + (b[0] - a[0]) * k, cy = a[1] + (b[1] - a[1]) * k; lines(p, WOOL2, 2.6, [[[cx - u, cy - v], [cx + u, cy + v]]]); } }
    const e = l[l.length - 1]; for (const k of [-0.7, 0, 0.7]) p.limb(e[0] + k * w, e[1] + 1, e[0] + k * w * 1.1, e[1] + 7, 1.3, 1, WOOL2, { bevel: 1 });
    p.ellipse(x, y + 4, 17, 6.4, WOOL, { bevel: 4, tex: knit }); p.ellipse(x + 1, y - 1, 15, 5.6, WOOL, { bevel: 4, tex: knit }); lines(p, WOOL2, 2.4, [[[x - 10, y - 5], [x - 12, y + 9]], [[x + 1, y - 6], [x + 1, y + 10]], [[x + 11, y - 5], [x + 13, y + 9]]]);
  }
  const sword = (p, x1, y1, x2, y2) => {      // from the pommel to the point
    const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a); p.limb(x1 + c * 12, y1 + s * 12, x2, y2, 3.6, 1.4, '#b8bcc8', { bevel: 3, sheen: 0.9 }); lines(p, dark(STEEL, 0.3), 1, [[[x1 + c * 15, y1 + s * 15], [x2 - c * 8, y2 - s * 8]]]);
    p.limb(x1, y1, x1 + c * 12, y1 + s * 12, 2, 2, WOOD, { bevel: 1 }); p.limb(x1 + c * 12 - s * 9, y1 + s * 12 + c * 9, x1 + c * 12 + s * 9, y1 + s * 12 - c * 9, 2.2, 2.2, GOLD, { bevel: 2 }); p.ellipse(x1, y1, 3.2, 3.2, GOLD, { bevel: 2 });
  };
  const chest = (p, x, y, f) => { S(p, PLATE, `M${x - 19} ${y} Q${x} ${y - 8} ${x + 19} ${y} L${x + 16} ${f} Q${x} ${f + 8} ${x - 16} ${f}Z`, { bevel: 8, sheen: 0.8 }); lines(p, '#565e6c', 1.4, [[[x, y - 2], [x, f + 2]], [[x - 17, y + 22], [x + 17, y + 22]]]); };
  const plated = (p, l, r) => { for (let i = 0; i < l.length - 1; i++) p.limb(l[i][0], l[i][1], l[i + 1][0], l[i + 1][1], r - i, r - 1 - i, PLATE, METAL); }, cap = (p, x, y, r) => p.ellipse(x, y, r || 8, (r || 8) * 0.88, STEEL, METAL);

  function standing(p, o) {
    const d = o.dy || 0, x = 58 + (o.dx || 0), t = 56 + d, knee = o.step || 0;
    for (const s of [-1, 1]) { const k = x + s * 10, f = k + s * (6 + (s < 0 ? knee : 0)); plated(p, [[k, 92 + d], [f, 122]], 8.4); cap(p, (k + f) / 2, 106 + d / 2, 7); p.ellipse(f + s * 3, 127, 9, 4.6, IRON, { bevel: 3 }); }
    const hand = o.hand, el = o.elbow; if (o.up) { plated(p, [[x - 19, t + 4], el, hand], 7.4); sword(p, hand[0], hand[1], o.tip[0], o.tip[1]); fist(p, hand[0] + (o.tip[0] - hand[0]) * 0.08, hand[1] + (o.tip[1] - hand[1]) * 0.08, STEEL, 5.6); }
    chest(p, x, t, 94 + d); S(p, '#d9cbb0', `M${x - 17} ${t + 17} L${x + 18} ${t + 8} L${x + 18} ${t + 16} L${x - 16} ${t + 26}Z`, { bevel: 2, clip: true }); p.rect(x + 1, t + 14, 7, 5, '#8e2f35', FLAT); p.part('#4a2c24', g => g.rect(x - 18, 88 + d, 36, 5), { bevel: 2, clip: true }); ring(p, x - 15, 94 + d, 4, 4, 1.8, IRON); for (const a of [-0.35, 0.4]) p.with({ x: x - 15, y: 97 + d, rot: a }, () => { p.limb(0, 0, 0, 12, 1.3, 1.3, GOLD, { bevel: 1, sheen: 0.7 }); p.rect(0, 9, 4, 2, GOLD, FLAT); });
    if (!o.up) { plated(p, [[x - 19, t + 4], el, hand], 7.4); sword(p, hand[0], hand[1], o.tip[0], o.tip[1]); fist(p, hand[0] + (o.tip[0] - hand[0]) * 0.08, hand[1] + (o.tip[1] - hand[1]) * 0.08, STEEL, 5.6); }
    plated(p, [[x + 19, t + 4], [x + 28, t + 20], [x + 33, t + 31]], 7.4); fist(p, x + 34, t + 34, STEEL, 5.4); cap(p, x - 19, t + 2); cap(p, x + 19, t + 2);
    helm(p, x, 36 + d, { grin: o.grin, sad: !o.grin, look: o.look || 0 }); scarf(p, x, 53 + d, o.tail || [[x + 8, t + 2], [x + 12, t + 22], [x + 9, t + 40]]);
  }
  if (MD.Sprites && MD.Sprites.def) MD.Sprites.def('scarfknight', { w: 116, h: 133, scale: 1.16, frames: {
    idle0: p => standing(p, { elbow: [28, 74], hand: [24, 88], tip: [8, 34] }), idle1: p => standing(p, { dy: 2, elbow: [27, 77], hand: [24, 91], tip: [6, 38], tail: [[66, 60], [71, 80], [69, 99]] }),
    attack: p => standing(p, { up: 1, dx: 4, step: 6, look: -0.6, elbow: [26, 42], hand: [36, 20], tip: [84, 2], tail: [[70, 60], [80, 76], [90, 88]] }) } });

  (MD.Worn = MD.Worn || {}).warden_friend = [0.31, 0.1, 0.74];      // it hangs from his free hand

  /* ---------- props that nobody talks to ---------- */
  const PROPS = {
    /* on one knee, both hands on the sword, and the end of the scarf on the floor */
    friend_kneels: { w: 112, h: 104, scale: 1.09, draw: p => {
      p.limb(66, 74, 90, 80, 8.4, 7.4, PLATE, METAL); p.limb(90, 80, 104, 97, 7, 5.6, PLATE, METAL); p.ellipse(104, 99, 6, 4.4, IRON, { bevel: 3 }); chest(p, 56, 44, 78); p.part('#4a2c24', g => g.rect(38, 72, 36, 5), { bevel: 2, clip: true });
      plated(p, [[46, 80], [27, 74], [25, 96]], 8.4); cap(p, 27, 74, 8); p.ellipse(21, 99, 9, 4.6, IRON, { bevel: 3 }); sword(p, 46, 48, 46, 102);
      plated(p, [[38, 48], [30, 62], [44, 60]], 7.4); plated(p, [[75, 48], [72, 64], [50, 62]], 7.4); fist(p, 46, 60, STEEL, 5.6); fist(p, 47, 54, STEEL, 5.2); cap(p, 37, 46); cap(p, 75, 46);
      helm(p, 53, 31, { shut: 1, rot: -0.14 }); scarf(p, 56, 45, [[66, 48], [77, 68], [79, 86], [90, 97]]);
    } }
  };

  /* ---------- people to talk to ---------- */
  const DEFS = {}, def = (id, w, h, scale, draw) => { DEFS[id] = { w, h, scale, draw }; };
  /* he has a stool, a mug and his boots off */
  def('knightoff', 116, 118, 0.98, p => {
    p.rect(34, 84, 46, 6, WOOD, { bevel: 2, tex: woodH }); for (const [a, b] of [[39, 34], [75, 80]]) p.limb(a, 90, b, 115, 2.6, 2.4, dark(WOOD, 0.2), { bevel: 2 }); sword(p, 14, 44, 9, 114);
    for (const s of [-1, 1]) { const x = 57 + s * 9; plated(p, [[x, 82], [x + s * 9, 88], [x + s * 11, 108]], 8.2); cap(p, x + s * 9, 87, 7.4); p.ellipse(x + s * 13, 114, 8, 3.8, '#c8a894', { bevel: 3 }); for (const k of [0, 3, 6]) p.ellipse(x + s * (14 + k * 0.9), 116 - k * 0.2, 1.7, 1.4, '#d9bca6', { bevel: 1 }); }
    for (const x of [94, 104]) { p.limb(x, 98, x, 112, 5, 5, IRON, { bevel: 3 }); p.ellipse(x + 2, 114, 7, 3.4, IRON, { bevel: 2 }); p.ellipse(x, 97, 5, 2.4, INK, FLAT); }
    chest(p, 57, 46, 82); plated(p, [[38, 50], [28, 66], [40, 76]], 7.2); fist(p, 43, 77, STEEL, 5); plated(p, [[76, 50], [88, 62], [80, 74]], 7.2); p.rect(72, 63, 11, 12, '#b98a4e', { bevel: 2, tex: woodV }); ring(p, 85, 69, 3.4, 4, 1.8, '#8a6230'); p.ellipse(77.5, 63, 5.5, 2, '#f0e4c8', { bevel: 1 }); fist(p, 78, 74, STEEL, 5); cap(p, 38, 48); cap(p, 76, 48);
    helm(p, 57, 30, { grin: 1, look: 0.6 }); scarf(p, 57, 46, [[49, 50], [46, 68], [50, 88], [46, 100]]);
  });
  /* everything about him is new except the years */
  def('youngman', 118, 122, 1.04, p => {
    const c = '#3f7f78', x = 50; p.mirror(x, () => { p.limb(x + 7, 78, x + 9, 112, 6.4, 5.4, '#d9b25f', { bevel: 5, tex: cloth }); p.limb(x + 9, 104, x + 10, 116, 6.4, 6, '#4a2c24', { bevel: 4, sheen: 0.4 }); p.ellipse(x + 13, 118, 8, 3.6, '#4a2c24', { bevel: 3, sheen: 0.4 }); });
    S(p, c, 'M32 50 Q50 42 68 50 L70 82 Q74 96 78 100 L60 96 L50 82 L40 96 L22 100 Q27 94 30 82Z', { bevel: 8, tex: cloth }); S(p, PAPER, 'M43 46 L57 46 L55 80 L50 84 L45 80Z', { bevel: 3 }); 
    p.limb(34, 53, 20, 66, 6.4, 5.8, c, { bevel: 5, tex: cloth }); p.limb(20, 66, 31, 77, 5.8, 5.2, c, { bevel: 5, tex: cloth }); fist(p, 34, 79, '#e0b494', 4.8); p.limb(66, 53, 82, 44, 6.4, 5.8, c, { bevel: 5, tex: cloth }); p.limb(82, 44, 84, 28, 5.8, 5.2, c, { bevel: 5, tex: cloth }); fist(p, 84, 23, '#e0b494', 4.8);
    face(p, x, 29, 1.02, { c: '#e6b898', grin: 1, look: 0.5 }); p.ellipse(43, 33, 2.4, 1.6, '#e08a78', FLAT); p.ellipse(57, 33, 2.4, 1.6, '#e08a78', FLAT); S(p, '#a86a34', 'M37 30 Q33 10 48 9 Q58 4 64 14 Q66 22 62 30 Q61 20 54 19 Q46 22 41 20 Q38 24 37 30Z', { bevel: 4, tex: woodV });
    lines(p, GOLD, 1.4, [[[41, 47], [40, 58], [50, 66], [60, 58], [59, 47]]]); for (const [a, b, k] of [[39, 65, '#fff0c0'], [50, 72, '#ffd98a'], [61, 65, '#fff0c0']]) { p.poly([[a - 3.4, b - 6], [a + 3.4, b - 6], [a + 0.8, b], [a + 3.4, b + 6], [a - 3.4, b + 6], [a - 0.8, b]], '#b8d8d0', { bevel: 2, sheen: 0.7 }); p.rect(a - 4.4, b - 7.6, 8.8, 2.4, GOLD, { bevel: 1 }); p.rect(a - 4.4, b + 5.4, 8.8, 2.4, GOLD, { bevel: 1 }); p.glow(a, b + 3, 1, k, 8); }
    /* the dog there was in one of them. It has never looked better either */
    const D = '#b87a42'; for (const u of [88, 94, 103, 108]) p.limb(u, 104, u, 117, 2.6, 2.2, D, { bevel: 2 }); S(p, D, 'M84 94 Q96 88 110 94 Q114 102 108 108 Q96 112 86 107Z', { bevel: 6, tex: rough }); p.tube([[109, 97], [115, 90], [114, 82]], 2.6, 1.6, D, { bevel: 2 }); p.ellipse(84, 89, 7.6, 7, D, { bevel: 5, tex: rough }); p.ellipse(78, 92, 4.6, 3.4, '#e0b27a', { bevel: 2 }); p.ellipse(75, 90.6, 1.8, 1.6, INK, FLAT); p.ellipse(82, 87, 1.5, 1.7, INK, FLAT); S(p, dark(D, 0.35), 'M86 83 Q94 84 92 95 Q87 95 85 88Z', { bevel: 2 }); S(p, '#c9505a', 'M77 95 L81 95 L80 100 Q78 101 77 99Z', FLAT); p.part(GOLD, g => g.rect(87, 94, 3, 8), ON);
  });
  /* Maud as she was, and somebody whose hat came with the job */
  def('maudboy', 134, 120, 1, p => {
    old(p, A.get('maud'), 0, 0); const x = 109; p.limb(125, 58, 122, 104, 1.6, 1.6, WOOD, { bevel: 1, tex: woodV }); S(p, STEEL, 'M117 100 L128 101 L127 111 Q122 118 117 111Z', { bevel: 2, sheen: 0.6 }); p.limb(120, 57, 130, 58, 1.6, 1.6, WOOD, { bevel: 1 });
    p.mirror(x, () => { p.limb(x + 4, 96, x + 5, 113, 4, 3.6, '#4a4354', { bevel: 3 }); p.ellipse(x + 7, 117, 6, 3, '#241719', { bevel: 2 }); }); S(p, '#6b7a5a', 'M97 78 Q109 72 121 78 L122 101 Q109 106 96 101Z', { bevel: 6, tex: cloth }); p.limb(99, 80, 94, 94, 4.4, 4, '#6b7a5a', { bevel: 4 }); fist(p, 94, 97, '#d9b098', 3.4); p.limb(119, 80, 123, 88, 4.4, 4, '#6b7a5a', { bevel: 4 }); fist(p, 124, 90, '#d9b098', 3.4); lines(p, '#a3483c', 2.4, [[[102, 76], [109, 82], [116, 76]]]);
    face(p, x, 64, 0.82, { c: '#e0b8a0', look: -0.8, up: -0.6, sad: 1 }); hat(p, x, 57, '#6a5240', 0.98);
  });
  /* it is not going to be kicked from here */
  def('examiner', 112, 112, 0.98, p => {
    p.rect(6, 62, 100, 7, '#7a4a30', { bevel: 3, tex: woodH }); p.rect(12, 69, 88, 40, '#5e3826', { bevel: 3, tex: woodH }); for (const u of [18, 60]) p.rect(u, 75, 34, 28, '#6d432d', { bevel: 3, tex: woodH }); p.ellipse(35, 89, 3, 3, GOLD, { bevel: 1, sheen: 0.7 }); p.ellipse(77, 89, 3, 3, GOLD, { bevel: 1, sheen: 0.7 });
    p.poly([[62, 60], [88, 57], [94, 63], [66, 66]], PAPER, { bevel: 1 }); lines(p, '#6a5a5a', 1, [[[68, 61], [84, 59.4]], [[69, 63], [86, 61.2]]]); p.poly([[14, 60], [30, 59], [32, 65], [13, 66]], '#d9ccb0', { bevel: 1 });
    p.rect(26, 53, 40, 9, IRON, { bevel: 3, sheen: 0.5 }); skull(p, 46, 33, 1.62, { eyes: GRAVELIGHT, open: 1 }); S(p, IRON, 'M22 56 L24 22 Q26 9 46 8 Q66 9 68 22 L70 56 L63 56 L62 25 Q60 16 46 15 Q32 16 30 25 L29 56Z', { bevel: 3, sheen: 0.5 }); for (const [u, v] of [[25.6, 50], [66.4, 50], [27, 26], [65, 26], [46, 11.4]]) { p.ellipse(u, v, 3.2, 3, '#a8a6b2', { bevel: 2, sheen: 0.8 }); lines(p, INK, 1, [[[u - 1.6, v], [u + 1.6, v]]]); }
    p.ellipse(97, 60, 8, 3, '#8a6230', { bevel: 2 }); S(p, GOLD, 'M89 58 Q89 46 97 46 Q105 46 105 58Z', { bevel: 4, sheen: 0.9 }); p.rect(95.6, 42, 3, 4, GOLD, { bevel: 1 });
    p.with({ x: 84, y: 56, rot: 0.5 }, () => { S(p, '#e8dcc6', 'M-2 0 Q-6 -14 2 -28 Q8 -16 2 0Z', { bevel: 2, tex: woodV }); lines(p, '#8a7a6a', 1, [[[0, 2], [2, -24]]]); }); p.rect(76, 52, 9, 8, '#3a3a52', { bevel: 2, sheen: 0.5 });
  });
  /* flat on its belly, chin on its paws. Everything that could wag is still attached */
  def('doggrave', 124, 100, 0.86, p => {
    S(p, STONE, 'M72 88 L72 26 Q74 8 94 8 Q114 9 115 28 L116 88Z', { bevel: 6, tex: stone }); lines(p, dark(STONE, 0.5), 2, [[[84, 26], [104, 26]], [[80, 34], [108, 34]], [[86, 42], [101, 42]]]); S(p, '#5f7a4a', 'M70 84 Q74 74 80 86 Q84 78 88 88 L70 90Z', { bevel: 2, tex: rough });
    p.ellipse(60, 91, 58, 9, '#4b3530', { bevel: 6, tex: rough }); p.ellipse(52, 85, 40, 6, '#5a4038', { bevel: 4, tex: rough });
    const B = BONE, W = { bevel: 2 }; p.tube([[84, 77], [94, 74], [101, 66], [99, 58]], 2, 1.3, B, W); p.tube([[40, 68], [56, 64], [72, 67], [85, 76]], 3.4, 2.8, B, { bevel: 3 }); for (let i = 0; i < 6; i++) p.tube([[47 + i * 5.6, 66], [43 + i * 5.6, 75], [47 + i * 5.6, 83]], 1.7, 1.2, i % 2 ? OLD : B, W);
    p.limb(84, 77, 74, 86, 3.2, 2.4, B, W); p.limb(74, 86, 90, 88, 2.4, 2, B, W); p.ellipse(93, 88, 4, 2.4, B, W); p.limb(46, 72, 38, 84, 3, 2.4, B, W); p.limb(38, 84, 17, 88, 2.4, 2.2, B, W); p.ellipse(14, 88, 4.6, 2.6, B, W);
    p.tube([[42, 68], [34, 66]], 3.4, 3.4, OLD, W); S(p, B, 'M38 52 Q28 48 23 58 L7 67 Q3 72 7 76 L26 79 Q38 78 40 67 Q42 58 38 52Z', { bevel: 6 }); S(p, dark(OLD, 0.12), 'M34 53 Q43 50 45 60 Q42 66 36 63Z', { bevel: 3 }); p.ellipse(25, 64, 3.4, 3, INK, FLAT); p.glow(24, 64.6, 1, '#9fd8e8', 6); p.ellipse(7, 70, 2.4, 2, INK, FLAT); lines(p, '#6b4d48', 1.2, [[[8, 76], [27, 75]], [[13, 74], [13, 77]], [[18, 74], [18, 77]], [[23, 74], [23, 77]]]);
    p.part('#a3302c', g => g.rect(36, 61, 4, 14), Object.assign({}, ON, { bevel: 2 })); p.ellipse(37, 77, 2.4, 2.4, GOLD, { bevel: 1, sheen: 0.8 }); p.limb(98, 82, 114, 84, 2, 2, OLD, W); p.ellipse(98, 81, 3, 3, OLD, W); p.ellipse(115, 84, 3, 3, OLD, W);
  });
  /* his likeness, as far as anybody had one */
  def('elected', 142, 124, 1.02, p => {
    p.limb(96, 60, 88, 121, 2.2, 2, WOOD, { bevel: 2, tex: woodV }); p.limb(128, 60, 136, 121, 2.2, 2, WOOD, { bevel: 2, tex: woodV }); p.rect(90, 84, 44, 4, WOOD, { bevel: 2, tex: woodH }); p.rect(89, 20, 47, 64, GOLD, { bevel: 4, sheen: 0.5 }); p.rect(95, 26, 35, 52, '#4a3a4a', FLAT);
    S(p, '#6a4a3c', 'M97 78 Q97 57 112 56 Q128 57 128 78Z', { bevel: 6, tex: cloth }); p.ellipse(112.6, 47, 9.6, 10, '#c99a7c', { bevel: 5 }); S(p, '#4a3028', 'M103 49 Q102 38 112.6 37 Q123 38 122.4 49 Q121 58 112.6 58 Q104 58 103 49Z', { bevel: 4, tex: woodV }); p.limb(121, 76, 126, 46, 1.4, 1.4, WOOD, { bevel: 1 }); hat(p, 112.4, 41, '#5a4a44', 0.8);
    for (let i = 0; i <= 12; i++) { const a = i / 12, u = 88 + a * 49, v = 20 + Math.sin(a * Math.PI) * 11; p.ellipse(u, v, 4, 3.4, i % 3 === 1 ? '#c9402e' : '#5f8a4e', { bevel: 2 }); } p.rect(97, 90, 31, 9, PAPER, { bevel: 1 }); lines(p, INK, 1.4, [[[101, 93], [124, 93]], [[104, 96], [121, 96]]]);
    old(p, A.get('union'), 0, 4);
  });

  const was = { has: A.has, ids: A.ids, get: A.get }, own = (o, id) => Object.prototype.hasOwnProperty.call(o, id), done = {}, paint = (l, id) => done[id] || (done[id] = Object.assign(K.draw(l[id].w, l[id].h, l[id].draw), { scale: l[id].scale, lift: 0, frames: 1 }));
  A.has = id => own(DEFS, id) || was.has(id); A.ids = () => was.ids().concat(Object.keys(DEFS)); A.get = (id, frame, flame) => (own(DEFS, id) ? paint(DEFS, id) : was.get(id, frame, flame));
  const wasP = { has: P.has, ids: P.ids, get: P.get, variants: P.variants, frames: P.frames };
  P.has = id => own(PROPS, id) || wasP.has(id); if (wasP.ids) P.ids = () => wasP.ids().concat(Object.keys(PROPS)); P.get = (id, frame, flame) => (own(PROPS, id) ? paint(PROPS, id) : wasP.get(id, frame, flame)); P.variants = id => (own(PROPS, id) ? [id] : wasP.variants(id)); P.frames = id => (own(PROPS, id) ? 1 : wasP.frames(id));
})(typeof window !== 'undefined' ? window : globalThis);
