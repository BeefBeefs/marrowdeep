/* Marrowdeep errand props: what the keepers send him for, each before and after he has seen to it. Same contract as props.js, which it extends in place.
   A thing on the floor is { type: 'errand', kind, done, i: which of them this is, from 0 }. MD.ErrandProps.id(thing) names its sprite: 'errand_stool2', 'errand_stool2_done'.
   Every place has a stub of candle that somebody left burning. He puts it out when he is finished: that is the sign, close by and from afar. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props; if (!K || !Old) return;
  const n1 = K.noise(29), n2 = K.noise(83), rough = (x, y) => n1(x, y) * 0.7, earth = (x, y) => n1(x >> 1, y) * 0.8, woodV = (x, y) => n2(x, y >> 3) * 0.75, woodH = (x, y) => n2(x >> 3, y) * 0.75, cloth = (x, y) => n1(x >> 1, y >> 2) * 0.35;
  const INK = '#1c0f1c', BONE = '#e4d8bc', OLD = '#cbbd9c', IRON = '#6a6874', WOOD = '#8a5a36', PALEWOOD = '#c39a62', PAPER = '#efe4c6', SOIL = '#4a342e', RED = '#c23a34', TALLOW = '#e8d9b0', STRING = '#d8c08a', WAX = '#a8283a', FLAME = '#ffb24a';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, ON = { bevel: 0, edge: false, dither: 0, clip: true }, dark = (c, t) => K.mix(c, '#140b16', t);
  const lines = (p, c, w, list, o) => p.part(c, g => { g.lineWidth = w; for (const l of list) l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); return 'stroked'; }, o || ON);
  const ring = (p, x, y, rx, ry, w, c, o) => p.part(c, g => { g.lineWidth = w; g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); return 'stroked'; }, o || { bevel: 2 });
  function skull(p, x, y, s, o) {
    o = o || {}; const j = o.open || 0, c = o.c || BONE; p.with({ x, y, sx: s * (o.flip ? -1 : 1), sy: s, rot: o.rot || 0 }, () => {
      if (j) p.rect(-6, 5, 12, 4 + j, '#3a1420', FLAT); p.poly([[-7, 5 + j], [-6, 12 + j], [0, 14 + j], [6, 12 + j], [7, 5 + j], [0, 9 + j]], c, { bevel: 3, dark: 0.15 }); p.blob([[0, -13], [8, -11], [12, -3], [9, 4], [6, 9], [-6, 9], [-9, 4], [-12, -3], [-8, -11]], c, { bevel: 8 * s });
      p.ellipse(-4.6, 0, 3.4, 3.6, INK, FLAT); p.ellipse(4.6, 0, 3.4, 3.6, INK, FLAT); p.poly([[0, 3], [1.9, 6.6], [-1.9, 6.6]], INK, FLAT); lines(p, '#6b4d48', 1, [-3.6, -1.2, 1.2, 3.6].map(u => [[u, 7.6], [u, 9.6]]));
    });
  }
  /* the stub: lit it flickers in three pictures, out it has only its wick */
  function stub(p, x, y, lit, f) {
    p.ellipse(x, y, 7, 2.6, dark(TALLOW, 0.12), { bevel: 2 }); p.poly([[x - 3.6, y], [x - 3.2, y - 9], [x + 2.4, y - 10], [x + 3.6, y]], TALLOW, { bevel: 3 }); p.limb(x - 3.4, y - 7, x - 4, y - 2, 1.2, 1.5, TALLOW, { bevel: 1, edge: false }); p.rect(x - 0.6, y - 12, 1.4, 3, INK, FLAT); if (!lit) return;
    const h = [10, 12, 11][f || 0], s = [0, 1.4, -1.2][f || 0], t = (w, k, c) => p.glowPath(c, g => { g.moveTo(x - w * 0.4, y - 11); g.quadraticCurveTo(x - w, y - 11 - k * 0.45, x + s, y - 11 - k); g.quadraticCurveTo(x + w, y - 11 - k * 0.45, x + w * 0.4, y - 11); }); p.glow(x, y - 15, 0.5, FLAME, 13); t(3.4, h, FLAME); t(1.9, h * 0.55, '#fff2c0');
  }
  const heap = (p, x, y, w, h, c) => p.blob([[x - w, y], [x - w * 0.62, y - h * 0.7], [x - w * 0.1, y - h], [x + w * 0.5, y - h * 0.75], [x + w, y], [x, y + 2.4]], c || SOIL, { bevel: 6, tex: earth });
  /* one of the three legs, turned on a lathe by somebody who had the time. (0, 0) is the foot */
  const leg = (p, x, y, rot, s) => p.with({ x, y, rot: rot || 0, sx: s || 1, sy: s || 1 }, () => { p.poly([[-3, 0], [3, 0], [4.4, -18], [3.2, -36], [-3.2, -36], [-4.4, -18]], PALEWOOD, { bevel: 3, tex: woodV }); for (const [u, w] of [[-9, 4.6], [-28, 5]]) p.limb(-w, u, w, u, 1.9, 1.9, PALEWOOD, { bevel: 2, light: 0.2 }); p.rect(-2, -41, 4, 6, PALEWOOD, { bevel: 1, dark: 0.2 }); });
  const finger = (p, a, b, c) => { p.limb(a[0], a[1], b[0], b[1], 1.7, 1.5, BONE, { bevel: 1 }); p.limb(b[0], b[1], c[0], c[1], 1.5, 1.1, BONE, { bevel: 1 }); };
  /* the surveyor's peg: squared, painted at the head, and numbered by nobody. (0, 0) is the point */
  const peg = (p, x, y, rot, len) => p.with({ x, y, rot: rot || 0 }, () => { p.poly([[0, 0], [4, -9], [4, -len], [-4, -len], [-4, -9]], PALEWOOD, { bevel: 2, tex: woodV }); p.rect(-4, -len, 8, 7, RED, { bevel: 2 }); p.rect(-4, -len + 9, 8, 2, dark(PALEWOOD, 0.5), ON); });
  const rag = (p, x, y) => { p.poly([[x, y], [x + 17, y + 2], [x + 12, y + 6], [x + 18, y + 11], [x, y + 9]], RED, { bevel: 2, tex: cloth }); };
  const mallet = (p, x, y) => { p.limb(x, y - 14, x + 2, y - 44, 1.9, 1.7, WOOD, { bevel: 1 }); p.rect(x - 10, y - 15, 20, 15, '#a87a48', { bevel: 3, tex: woodH }); for (const u of [-8, 5]) p.rect(x + u, y - 15, 3, 15, IRON, ON); };
  /* page two: staves, notes, and a corner somebody has licked */
  const page = (p, x, y, rot, s) => p.with({ x, y, rot: rot || 0, sx: s || 1, sy: s || 1 }, () => {
    p.poly([[-12, -16], [11, -16], [12, 15], [-7, 16], [-12, 11]], PAPER, { bevel: 1, tex: cloth }); p.poly([[-12, 11], [-7, 11], [-7, 16]], dark(PAPER, 0.3), { bevel: 0, edge: false }); for (const v of [-10, -2, 6]) lines(p, '#8a7060', 1, [0, 2.4].map(k => [[-9, v + k], [9, v + k]]));
    for (const [u, v] of [[-7, -9], [-2, -7], [4, -10], [-6, 0], [0, -2], [6, 0], [-3, 7], [3, 8]]) { p.rect(u, v, 2.6, 2.2, INK, ON); p.rect(u + 1.7, v - 4, 1, 4, INK, ON); }
  });

  const DEFS = {}, def = (kind, w, h, scale, ...looks) => { DEFS[kind] = looks.map(l => ({ w, h, scale, before: l[0], after: l[1] })); };

  /* ---------- a stool, in four places and four uses ---------- */
  const seat = (p, x, y) => { p.ellipse(x, y + 4, 27, 8, dark(PALEWOOD, 0.3), { bevel: 3, tex: woodH }); p.ellipse(x, y, 27, 8, PALEWOOD, { bevel: 3, tex: woodH }); ring(p, x, y, 18, 4.8, 1, dark(PALEWOOD, 0.32), ON); for (const [u, v] of [[-14, 1.6], [14, 1.6], [0, -4]]) p.ellipse(x + u, y + v, 2.6, 1.3, INK, FLAT); };
  def('stool', 92, 78, 0.66, [(p, f) => {      // the seat: a table for one, and the one is underneath
    p.tube([[18, 74], [30, 70], [40, 74]], 2.6, 2.2, OLD, { bevel: 2 }); skull(p, 42, 58, 1.12); seat(p, 42, 38); p.poly([[24, 32], [33, 32], [32, 38], [25, 38]], IRON, { bevel: 2, sheen: 0.6 }); p.ellipse(28.5, 32, 4.6, 1.5, '#5a1c2a', FLAT); stub(p, 54, 38, 1, f);
  }, p => { p.tube([[18, 74], [30, 70], [40, 74]], 2.6, 2.2, OLD, { bevel: 2 }); skull(p, 42, 58, 1.12); p.poly([[8, 69], [17, 67], [18, 74], [9, 76]], IRON, { bevel: 2, sheen: 0.6 }); p.ellipse(8.6, 72.4, 1.6, 3.6, '#5a1c2a', FLAT); stub(p, 68, 75, 0); }], [(p, f) => {      // the first leg marks a grave. Nobody has come to argue
    heap(p, 38, 75, 34, 16); leg(p, 36, 63, -0.06, 1.12); p.tube([[29, 38], [36, 41], [43, 37]], 1.7, 1.7, RED, { bevel: 1 }); p.poly([[42, 37], [50, 42], [46, 47], [40, 41]], RED, { bevel: 1, tex: cloth }); for (const [x, y] of [[18, 70], [54, 68], [27, 67]]) p.ellipse(x, y, 3, 2, '#7c7480', { bevel: 1 }); stub(p, 72, 75, 1, f);
  }, p => { heap(p, 38, 75, 34, 16); p.ellipse(36, 62, 6.4, 3, INK, FLAT); p.poly([[45, 66], [55, 69], [53, 73], [44, 70]], RED, { bevel: 1, tex: cloth }); for (const [x, y] of [[18, 70], [54, 66], [27, 67]]) p.ellipse(x, y, 3, 2, '#7c7480', { bevel: 1 }); stub(p, 72, 75, 0); }], [(p, f) => {      // the second is in good hands. In one, at any rate
    heap(p, 38, 75, 28, 9); p.limb(36, 70, 38, 46, 3.6, 3, BONE, { bevel: 2 }); p.limb(42, 71, 43, 48, 2.4, 2.2, OLD, { bevel: 2 }); leg(p, 60, 47, -1.12, 1.1); p.ellipse(40, 40, 6, 5, BONE, { bevel: 3 }); for (const [a, b] of [[-5, 33], [-1, 31], [3, 31], [7, 33]]) finger(p, [40 + a * 0.7, 38], [39 + a, b], [43 + a, b + 5]); stub(p, 72, 75, 1, f);
  }, p => { heap(p, 38, 75, 28, 9); p.limb(36, 70, 38, 46, 3.6, 3, BONE, { bevel: 2 }); p.limb(42, 71, 43, 48, 2.4, 2.2, OLD, { bevel: 2 }); p.ellipse(40, 41, 6, 5, BONE, { bevel: 3 }); for (const [a, b, c] of [[-6, -13, -17], [-2, -5, -7], [2, 3, 3], [6, 11, 14]]) finger(p, [40 + a * 0.7, 38], [40 + b, 29], [40 + c, 20 + Math.abs(b) * 0.5]); stub(p, 72, 75, 0); }], [(p, f) => {      // the third holds up a lid. It is all that does
    p.poly([[2, 66], [58, 66], [60, 76], [4, 77]], '#7c7480', { bevel: 3, tex: rough }); p.poly([[8, 67], [54, 67], [50, 62], [12, 62]], INK, FLAT); p.poly([[10, 64], [50, 36], [50, 65]], INK, FLAT); p.ellipse(33, 57, 1.8, 1.8, '#ffe0a0', FLAT); p.ellipse(40, 57, 1.8, 1.8, '#ffe0a0', FLAT); leg(p, 51, 66, 0.05, 0.86); p.poly([[0, 60], [57, 24], [62, 31], [4, 67]], '#8d8590', { bevel: 3, tex: rough }); stub(p, 72, 75, 1, f);
  }, p => { p.poly([[2, 66], [58, 66], [60, 76], [4, 77]], '#7c7480', { bevel: 3, tex: rough }); p.poly([[0, 56], [62, 57], [62, 66], [0, 65]], '#8d8590', { bevel: 3, tex: rough }); for (const x of [40, 45, 50]) finger(p, [x, 64], [x + 1, 68], [x + 1, 71]); stub(p, 72, 75, 0); }]);

  /* ---------- the surveyor's pegs ---------- */
  const cross = (p, x, y) => lines(p, '#e8e4dc', 2, [[[x - 9, y - 3], [x + 9, y + 3]], [[x + 9, y - 3], [x - 9, y + 3]]], FLAT);
  const ribs = p => { p.limb(20, 68, 62, 68, 2.6, 2.2, OLD, { bevel: 2 }); for (let i = 0; i < 5; i++) { const x = 27 + i * 8; p.tube([[x - 3, 69], [x - 4, 58 + i], [x + 3, 53 + i], [x + 6, 60 + i], [x + 5, 69]], 2, 1.6, BONE, { bevel: 2 }); } skull(p, 11, 65, 0.8, { rot: -1.2 }); };
  def('peg', 92, 78, 0.66, [(p, f) => {      // where the plan says
    p.ellipse(44, 71, 23, 5.4, SOIL, { bevel: 2, tex: earth }); cross(p, 46, 71); mallet(p, 14, 76); peg(p, 31, 76, -0.42, 42); stub(p, 72, 75, 1, f);
  }, p => { p.ellipse(40, 71, 25, 5.4, SOIL, { bevel: 2, tex: earth }); peg(p, 40, 76, 0.05, 48); p.ellipse(40, 72, 9, 3, SOIL, { bevel: 2, tex: earth }); rag(p, 45, 32); lines(p, STRING, 1, [[[38, 42], [18, 56], [1, 60]], [[44, 42], [66, 55], [91, 59]]], FLAT); stub(p, 72, 75, 0); }], [(p, f) => {      // somebody is lying there
    ribs(p); peg(p, 34, 54, 1.5, 34); stub(p, 76, 75, 1, f);
  }, p => { peg(p, 45, 77, 0.05, 56); rag(p, 50, 26); ribs(p); lines(p, STRING, 1, [[[43, 36], [20, 50], [1, 53]], [[49, 36], [68, 49], [91, 54]]], FLAT); stub(p, 76, 75, 0); }]);

  /* ---------- page two ---------- */
  const stand = p => { p.mirror(36, () => p.limb(36, 68, 20, 76, 1.8, 1.8, IRON, { bevel: 1, sheen: 0.4 })); p.limb(36, 76, 36, 38, 2, 2, IRON, { bevel: 1, sheen: 0.5 }); p.ellipse(36, 56, 3.4, 2.4, '#c8923e', { bevel: 1, sheen: 0.8 }); p.poly([[14, 12], [58, 12], [56, 40], [16, 40]], IRON, { bevel: 2, sheen: 0.4 }); for (const x of [22, 34, 46]) p.poly([[x, 16], [x + 7, 16], [x + 6, 36], [x + 1, 36]], INK, FLAT); p.rect(13, 39, 46, 4, IRON, { bevel: 2, sheen: 0.6 }); };
  /* one of the choir who did not make it to the landing. He has kept his place */
  const singer = (p, open) => { p.blob([[14, 77], [17, 56], [26, 46], [46, 46], [55, 56], [58, 77]], '#5a2e48', { bevel: 7, tex: cloth }); p.poly([[22, 48], [36, 43], [50, 48], [46, 55], [36, 58], [26, 55]], '#d8d0c4', { bevel: 2, tex: cloth }); skull(p, 36, 28, 1.05, { open }); };
  def('page', 92, 78, 0.72, [(p, f) => { stand(p); page(p, 36, 24, -0.04, 1); stub(p, 68, 75, 1, f); }, p => { stand(p); p.poly([[33, 10], [38, 10], [39, 15], [34, 16]], PAPER, { bevel: 0 }); stub(p, 68, 75, 0); }],
    [(p, f) => { singer(p, 5); page(p, 36, 63, 0.05, 0.86); for (const [x, d] of [[22, 1], [50, -1]]) { p.ellipse(x - d * 2, 66, 3.6, 3.4, BONE, { bevel: 2 }); for (const v of [62, 65, 68]) p.limb(x, v, x + d * 5, v + 0.6, 1.3, 1, BONE, { bevel: 1 }); } stub(p, 72, 75, 1, f); },
      p => { singer(p, 0); for (const [x, d] of [[25, 1], [47, -1]]) { p.ellipse(x - d * 2, 69, 3.6, 3.4, BONE, { bevel: 2 }); for (const v of [66, 69, 72]) p.limb(x, v, x + d * 6, v + 1, 1.3, 1, BONE, { bevel: 1 }); } stub(p, 72, 75, 0); }]);

  /* ---------- the note, on a door as high as his belt. It says to knock three times. Afterwards somebody looks to see who it was ---------- */
  const door = (p, open) => {
    p.poly([[6, 76], [6, 12], [14, 4], [54, 4], [62, 12], [62, 76]], '#7c7480', { bevel: 4, tex: rough }); p.poly([[13, 76], [13, 16], [18, 11], [50, 11], [55, 16], [55, 76]], '#4c5a52', { bevel: 3, tex: woodV }); lines(p, '#26302c', 1.4, [[[27, 12], [27, 76]], [[41, 12], [41, 76]]]); for (const y of [19, 66]) { p.rect(13, y, 32, 4, IRON, { bevel: 1, sheen: 0.4 }); for (const x of [17, 34]) p.rect(x, y + 1, 2, 2, INK, ON); }
    p.rect(20, 48, 28, 10, '#b8883c', { bevel: 2, sheen: 0.7 }); if (open) { p.rect(23, 50, 22, 6, INK, FLAT); p.with({ x: 34, y: 57 }, () => p.poly([[-11, 0], [11, 0], [13, 5], [-13, 5]], '#d8a852', { bevel: 1, sheen: 0.8 })); for (const x of [30, 38]) { p.ellipse(x, 53, 2.4, 1.8, '#f0ead8', FLAT); p.rect(x - 0.4, 52, 1.4, 2.4, INK, FLAT); } } else lines(p, INK, 1, [[[23, 53], [45, 53]]]);
  };
  const knocker = (p, x) => { p.ellipse(34, 28, 4, 4, '#b8883c', { bevel: 2, sheen: 0.8 }); ring(p, x, 35, 6, 7, 2.6, '#d8a852', { bevel: 1, sheen: 0.8 }); };
  def('note', 92, 78, 0.78, [(p, f) => { door(p, 0); knocker(p, 34); p.poly([[23, 60], [44, 61], [43, 74], [24, 73]], PAPER, { bevel: 1, tex: cloth }); p.rect(32, 61, 3, 2, WAX, ON); for (const x of [28, 33, 38]) p.rect(x, 66, 2, 4, INK, ON); stub(p, 74, 75, 1, f); },
    p => { door(p, 1); knocker(p, 36); for (const [x, y] of [[20, 34], [23, 38], [20, 42]]) p.ellipse(x, y, 1.6, 1.4, '#26302c', ON); p.rect(32, 63, 3, 2, WAX, ON); p.poly([[31, 65], [37, 65], [35, 68], [32, 67]], PAPER, ON); stub(p, 74, 75, 0); }]);

  /* ---------- a parcel, the linen ---------- */
  def('parcel', 92, 78, 0.58, [(p, f) => {
    p.poly([[8, 44], [22, 34], [58, 36], [46, 47]], '#b88a58', { bevel: 2, tex: cloth }); p.poly([[8, 44], [46, 47], [46, 76], [9, 73]], '#a87848', { bevel: 3, tex: cloth }); p.poly([[46, 47], [58, 36], [58, 64], [46, 76]], '#7e5634', { bevel: 3, tex: cloth }); lines(p, STRING, 1.8, [[[26, 75], [26, 46], [40, 35]], [[9, 58], [46, 61], [58, 50]]]);
    p.tube([[33, 40], [25, 34], [28, 30], [34, 38], [42, 31], [44, 36], [34, 40]], 1.3, 1.3, STRING, { bevel: 1 }); p.poly([[14, 62], [24, 63], [24, 70], [14, 69]], PAPER, { bevel: 1 }); lines(p, INK, 1, [[[16, 65], [22, 65.6]], [[16, 67.6], [20, 68]]]); stub(p, 72, 75, 1, f);
  }, p => { p.blob([[6, 73], [12, 62], [24, 66], [34, 58], [44, 67], [58, 63], [60, 74], [34, 77]], '#a87848', { bevel: 3, tex: cloth }); lines(p, dark('#a87848', 0.4), 1.2, [[[14, 66], [24, 74]], [[34, 61], [38, 74]], [[52, 67], [46, 74]]]); p.tube([[18, 74], [28, 70], [40, 75], [54, 70], [50, 77]], 1.3, 1.3, STRING, { bevel: 1 }); stub(p, 72, 75, 0); }]);
  const basket = p => { p.poly([[8, 50], [60, 50], [54, 76], [14, 76]], '#a07040', { bevel: 5, tex: (x, y) => ((x >> 2) + (y >> 2)) % 2 ? 0.5 : -0.5 }); p.limb(7, 50, 61, 50, 2.6, 2.6, '#b8844c', { bevel: 2, tex: woodH }); };
  def('linen', 92, 78, 0.62, [(p, f) => { for (const [y, w] of [[45, 24], [38, 23], [31, 22], [24, 20]]) { p.poly([[34 - w, y - 5], [34 + w, y - 5], [34 + w, y + 3], [34 - w, y + 3]], '#e6e2dc', { bevel: 3, tex: cloth }); p.limb(34 - w, y - 1, 34 - w + 2, y - 1, 3.6, 3.6, '#f2eee8', { bevel: 2 }); } basket(p); p.poly([[14, 48], [28, 49], [26, 60], [18, 58]], '#e6e2dc', { bevel: 1, tex: cloth }); stub(p, 73, 75, 1, f); },
    p => { p.ellipse(34, 49, 25, 4, INK, FLAT); basket(p); p.tube([[44, 48], [46, 55], [44, 61], [50, 63]], 3, 2.4, '#b8b0a8', { bevel: 2, tex: cloth }); p.rect(41, 48, 7, 3, RED, ON); stub(p, 73, 75, 0); }]);

  /* ---------- answer for these ids, pass everything else on ---------- */
  const RX = /^errand_([a-z]+)(\d*)(_done)?$/, SAME = { knock: 'note', door: 'note', leg: 'stool', seat: 'stool', pages: 'page', sheet: 'page', letter: 'note', pegs: 'peg' }, memo = {}, lit = {}, parse = id => { const m = RX.exec(id); return m && DEFS[m[1]] ? m : null; }, was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get };
  /* which of its looks: the stool is four different things in order, the third peg finds somebody lying there, every other page is held by a singer */
  const look = { stool: i => i % 4, peg: i => (i % 6 === 2 ? 1 : 0), page: i => i % 2 };
  const kindOf = q => { let k = String(q && q.kind || ''); k = SAME[k] || k; return DEFS[k] ? k : 'parcel'; };
  const name = (k, i, done) => 'errand_' + k + (i || '') + (done ? '_done' : '');
  /* a thing nobody has numbered gets the number of those he already has, once, so that all four parts of the stool turn up */
  const number = q => { if (q.i != null || q.type !== 'errand') return; let v = null; try { v = !q.done && MD.Errands && MD.Errands.hand && MD.Errands.hand(); } catch (e) { v = null; } q.i = v && v.have || 0; };
  const idOf = q => { number(q); const k = kindOf(q), n = Math.max(0, Math.floor(+q.i || 0)); return name(k, look[k] ? look[k](n) : 0, !!q.done || /done|used|open|taken/.test(String(q.state || ''))); };
  Old.has = id => !!parse(String(id)) || was.has(id);
  Old.ids = () => was.ids().concat(...Object.keys(DEFS).map(k => DEFS[k].flatMap((_, i) => [name(k, i), name(k, i, 1)])));
  Old.variants = id => (parse(String(id)) ? [id] : was.variants(id));
  Old.frames = id => { const m = parse(String(id)); return m ? (m[3] ? 1 : 3) : was.frames(id); };
  Old.get = function (id, frame, flame) {
    const m = parse(String(id)); if (!m) return was.get.call(Old, id, frame, flame); const l = DEFS[m[1]], d = l[(+m[2] || 0) % l.length], f = m[3] ? 0 : (((frame | 0) % 3) + 3) % 3, k = id + '/' + f;
    return memo[k] || (memo[k] = Object.assign(K.draw(d.w, d.h, p => (m[3] ? d.after(p) : d.before(p, f))), { scale: d.scale, lift: 0, frames: m[3] ? 1 : 3 }));
  };
  /* the stub lights its corner until it is put out. The renderer asks for the light by type when it is set and by sprite while it burns: both have to be the same one */
  const LIGHT = [0.3, 2.6, 0.7, '#ffb860', 0.1], L = MD.PropLights = MD.PropLights || {}; L.errand = LIGHT; for (const k in DEFS) DEFS[k].forEach((_, i) => { L[name(k, i)] = LIGHT; });

  MD.ErrandProps = {
    kinds: Object.keys(DEFS), looks: k => (DEFS[k] ? DEFS[k].length : 0), id: idOf,
    /* the thing by itself as a canvas, for a page or a toast */
    pic(kind, i, done) { const k = idOf({ kind, i, done }); return lit[k] || (lit[k] = K.flat(Old.get(k, 0))); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
