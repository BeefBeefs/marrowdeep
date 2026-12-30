/* Marrowdeep: pictures of the pieces of the eighteen sets. What a def may say stands at the top of js/gfx/named.js.
   Every set keeps to its own two or three colours, and one mark comes back on each of its pieces: the comment before a set says which. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, def = MD.Named && MD.Named.def; if (!K || !def) return;
  const PI = Math.PI, FLAT = { bevel: 0, edge: false, dither: 0 }, CLIP = Object.assign({ clip: true }, FLAT), INK = '#1a1018';
  const S = o => Object.assign({ bevel: 3, edge: false }, o), E = o => Object.assign({ bevel: 3 }, o);      // S runs into its neighbours, E keeps a dark rim of its own
  const n = K.noise(233), cloth = (x, y) => n(x, y) * 0.3, rough = (x, y) => n(x, y) * 0.75, mail = (x, y) => ((x + (y >> 1) * 2) % 4 < 2 ? 0.8 : -0.9), weave = (x, y) => ((x + y) % 3 ? 0.35 : -1), rope = (x, y) => ((x + y) % 3 ? 0.4 : -1.5);
  const str = (p, c, w, fn, o) => p.part(c, g => { g.lineWidth = w; fn(g); g.stroke(); return 'stroked'; }, S(Object.assign({ bevel: 1 }, o)));
  const ln = (p, c, a, w) => p.line(a, w || 1, c, { clip: true }), dot = (p, c, x, y, w, h) => p.part(c, g => g.rect(x, y, w || 1, h || 1), CLIP);
  const hoop = (p, c, x, y, r, w, o) => str(p, c, w, g => g.ellipse(x, y, r, r * 0.96, 0, 0, 7), Object.assign({ bevel: 2 }, o));
  /* a chain or cord, closed behind the neck, its lowest point at 16,y */
  const loop = (p, c, y, w, o, x) => { x = x == null ? 1 : x; str(p, c, w || 1.6, g => { for (const s of [-1, 1]) { g.moveTo(16, 4); g.bezierCurveTo(16 - s * (17 - x), 3.4, 16 - s * (15 - x), y - 4, 16, y); } }, o); };
  /* a finger, with a dark gap to whatever lies under it */
  const finger = (p, x, y, u, v, r, q, c, o) => { p.limb(x, y, u, v, r + 1, q + 1, INK, CLIP); p.limb(x, y, u, v, r, q, c, S(Object.assign({ bevel: 2 }, o))); };
  /* a hand, fingers up. f: tips, r: thickness, thumb: its tip, cuff: its colour, w: how far the cuff stands out */
  function hand(p, c, o) {
    const r = o.r || 1.8; p.with({ rot: o.rot == null ? 0.12 : o.rot, ox: 16, oy: 17 }, () => {
      o.f.forEach(([x, y], i) => finger(p, x, y, 10 + i * 4, 16, r, r + 0.1, o.fc && o.fc[i] || c, { tex: o.tex, sheen: o.sheen }));
      if (o.thumb) finger(p, o.thumb[0], o.thumb[1], 20.6, 19, r, r + 0.5, o.tc || c, { tex: o.tex, sheen: o.sheen });
      p.blob([[8.4, 14.4], [16, 13], [23, 14], [23.6, 18.6], [21, 23.4], [11, 23.4], [8, 18.6]], c, S({ bevel: 4, tex: o.tex, sheen: o.sheen })); if (o.on) o.on(p);
      if (o.cuff) { const w = o.w || 0; p.poly([[10.4, 21.6], [21.4, 21.6], [22.4 + w, 28.4], [9.4 - w, 28.4]], o.cuff, E({ tex: o.ct, sheen: o.sheen })); if (o.cu) o.cu(p); }
    });
  }
  /* two boots: b(p, dark) draws one with the heel at 0,24 and the toe at 20,24, the top at 0 */
  const pair = (p, b, o) => { o = o || {}; p.with({ x: o.x || 9.8, y: o.y || 4.2, sx: 0.88, sy: 0.88 }, () => b(p, 0.7, 1)); p.with({ x: 3.9, y: 6.4, sx: 0.9, sy: 0.9 }, () => { for (const [x, y] of [[1.3, -1.2], [0.4, -1.4], [1.4, 0]]) p.with({ x, y }, () => p.blob(o.gap || BOOT, INK, CLIP)); b(p, 0, 0); }); };
  const BOOT = [[1, 0], [10, 0], [9.4, 10], [11, 14.6], [17, 16.4], [20, 20], [20, 23.6], [1, 23.6], [0, 13]];
  /* the front of a belt, and the bit that goes round behind */
  const back = (p, c) => str(p, c, 3.4, g => { g.moveTo(5, 10); g.quadraticCurveTo(16, 5, 27, 10); }), front = (p, c, w, dy, o) => str(p, c, w, g => { g.moveTo(5.6, 10.6 + dy); g.quadraticCurveTo(16, 20.4 + dy, 26.4, 10.6 + dy); }, Object.assign({ bevel: 2 }, o));
  const drop = (p, c, x, y, r, o) => p.part(c, g => { g.moveTo(x, y - r * 2); g.quadraticCurveTo(x + r * 1.4, y, x, y + r); g.quadraticCurveTo(x - r * 1.4, y, x, y - r * 2); }, S(Object.assign({ bevel: 1, sheen: 1 }, o)));
  /* pen: where a weapon lies in its icon, worked out from its two ends. sq: how much of the haft is left out */
  const lay = (u0, u1, sq, len) => { const a = 10 - (10 - u0) * sq, z = (len || 32.5) / (u1 - a); return [(a + u1) / 2, z, sq]; }, clip = o => Object.assign({ bevel: 0, edge: false, clip: true }, o), both = a => a.map(q => [q[0], -q[1]]).concat(a.slice().reverse());

  /* ---------- the sexton: yellow oilskin, black rubber, graveyard mud. The mark: the worm, who comes with the job ---------- */
  const OIL = '#e6b22e', RUBBER = '#4c5850', MUD = '#7a5236', WORM = '#f09aa4';
  const worm = (p, a, r) => p.tube(a, r || 1.2, 0.7, WORM, S({ bevel: 1, light: 0.15 }));
  def('sexton.weapon', {
    like: 1, mat: { metal: '#aab0b8', trim: '#5c5f69', wood: '#94663e', wrap: OIL }, fit: [10.2, 0.92, 0.56],
    draw(a, hi) {
      a.limb('wood', -13.4, -3.8, -13.4, 3.8, 1.5); a.limb('wood', -12, 0, 15, 0, 1.35, 1.3); a.limb('wrap', 4, 0, 9.4, 0, 1.7); if (hi) for (const u of [4.4, 6, 7.6, 9.2]) a.line('#8a6414', [[u, -1.6], [u + 0.9, 1.6]], 0.35);
      if (hi) for (let i = 0; i < 4; i++) a.line('dark', [[10.8 + i * 0.8, -1], [10.8 + i * 0.8, 0.6]], 0.3);      // the weeks
      // worn down on the side he likes
      const B = hi ? [[14.4, -5.2], [14.4, 5.2], [21.6, 5.4], [25.6, 4], [28.4, 0.4], [26, -3], [21.6, -5]] : both([[14, 5.2], [22, 5.4], [26, 3.8], [28.8, 0]]); a.poly('metal', B, { bevel: hi ? 6 : 2 }); if (hi) a.poly('metal', [[17.4, -2.6], [17.4, 3], [22.4, 3], [25, 0.4], [22, -2.6]], clip({ dark: 0.45 })); else a.line('#6e747e', [[17, 0], [23.4, 0]], 0.9, { clip: true });
      a.poly('metal', [[14.2, -5.4], [16, -5.4], [16, 5.4], [14.2, 5.4]], { bevel: 1, light: 0.5 }); a.limb('trim', 11.6, 0, 17.6, 0, 1.9, 1.2);
      for (const [u, v, r] of hi ? [[26.6, 0.8, 1.9], [24.4, 2.8, 1.5], [24.6, -1.6, 1.1], [22.4, 4.2, 0.9]] : [[27.4, 0, 2], [26, 2, 1.4], [26, -2, 1.2]]) a.orb(MUD, u, v, r, clip({ bevel: 2 }));
      a.tube(WORM, hi ? [[20, 0.4], [21.8, 2.6], [20, 4.6], [19.6, 6.8], [17.6, 7.6]] : [[20.4, 2.6], [20.6, 5.4], [18.6, 7], [16.4, 6.8]], hi ? 0.75 : 0.95, hi ? 0.5 : 0.8, { light: 0.2 }); if (hi) a.line('#c8646e', [[20.6, 3.4], [21.4, 4]], 0.5, { clip: true });
    }
  });
  def('sexton.chest', { icon(p) {
    p.mirror(16, () => { p.poly([[10, 6], [4.4, 11], [3.4, 21], [8, 22.4], [10, 14]], OIL, E()); p.rect(3.6, 19.6, 4.4, 2.6, '#a87a1c', CLIP); }); p.poly([[10, 5], [22, 5], [24, 13], [26, 28], [6, 28], [8, 13]], OIL, S({ bevel: 4 })); p.poly([[16, 8], [22, 6], [24, 13], [26, 28], [16, 28]], OIL, S({ bevel: 0, dark: 0.35, clip: true }));
    p.ellipse(16, 5.8, 3.8, 2.4, INK, FLAT); p.mirror(16, () => p.poly([[12, 3.4], [16, 9.6], [13.4, 13], [8.8, 6.4]], RUBBER, E({ bevel: 2, light: 0.2 }))); ln(p, '#8a6414', [[16, 11], [16, 28]]);
    for (const y of [14, 18, 22]) { p.rect(14, y, 5, 1.4, '#6a4a30', FLAT); p.px(18, y - 0.4, '#f6e2a0', 1, 2); } p.poly([[8.4, 19], [13, 19], [13, 24.4], [8, 24.4]], OIL, E({ bevel: 1 })); worm(p, [[11.4, 19], [11.6, 16.4], [9.4, 15.4], [8.4, 17]], 1);
    for (const [x, y, r] of [[8, 27.6, 2.6], [13, 28.4, 2], [19, 28, 2.6], [24.4, 26.6, 2.6], [21.6, 24, 1]]) p.ellipse(x, y, r, r, MUD, S({ bevel: 1, clip: true, tex: rough })); p.rect(5.4, 28.4, 22, 2, MUD, Object.assign({}, CLIP));
  } });
  def('sexton.gloves', { icon(p) {
    hand(p, '#b07a48', { f: [[8, 7.6], [13, 5.2], [18.2, 5.2], [23, 7.8]], r: 2, thumb: [26.4, 14], cuff: OIL, w: 1.4, on() {
      for (const [x, y] of [[10.2, 14.8], [14.2, 14], [18.2, 14], [22, 15]]) p.ellipse(x, y, 1.6, 1.3, '#f4d2a0', FLAT); for (const [x, y] of [[8, 8], [13, 5.6], [18.2, 5.6], [23, 8.2]]) p.px(x - 1, y, '#f4d2a0', 2, 2);
      worm(p, [[9.4, 21.4], [12.4, 18.6], [15.6, 21], [19, 18.6], [21.8, 20.4]], 1.2);
    }, cu() { ln(p, '#8a6414', [[8, 26], [24, 26]]); for (const [x, r] of [[10, 1.6], [14, 1], [21, 1.8]]) p.ellipse(x, 28.4, r, r, MUD, S({ clip: true, bevel: 1 })); } });
  } });
  def('sexton.boots', { icon(p) {
    pair(p, (q, dk, far) => {
      q.blob([[1, 0], [10, 0], [9.6, 10], [11, 14.6], [17, 16.4], [20.6, 20], [20, 23.6], [1, 23.6], [0.6, 13]], RUBBER, S({ bevel: 4, sheen: 1, dark: dk * 0.4 })); q.rect(0.6, -0.4, 10, 3.4, OIL, S({ bevel: 1, dark: dk * 0.5 })); q.line([[3, 5], [3, 13]], 1.2, '#b0c0b4', { clip: true });
      for (const [x, y, r] of [[4, 22, 3], [10, 22.6, 3], [16, 22, 3], [18.4, 21, 2.2]]) q.ellipse(x, y, r, r * 0.9, MUD, S({ bevel: 2, tex: cloth, dark: dk * 0.5 })); if (!far) worm(q, [[6.4, 1], [7, -1.6], [10, -1.4], [11, 1.6], [10, 5]], 1.3);
    });
  } });

  /* ---------- the kiln widow: soot, fired brick, and embers in everything ---------- */
  const SOOT = '#5a5058', BRICK = '#b8502e', EMBER = '#ff9a3c';
  const coal = (p, x, y, r) => { p.blob([[x - r, y - r * 0.2], [x - r * 0.4, y - r], [x + r * 0.6, y - r * 0.8], [x + r, y + r * 0.1], [x + r * 0.4, y + r], [x - r * 0.6, y + r * 0.8]], SOOT, S({ bevel: 2, dark: 0.1 })); p.glowPath(EMBER, g => { g.lineWidth = 1; g.moveTo(x - r * 0.5, y - r * 0.4); g.lineTo(x + r * 0.1, y + r * 0.1); g.lineTo(x + r * 0.5, y - r * 0.2); if (r > 2) { g.moveTo(x + r * 0.1, y + r * 0.1); g.lineTo(x - r * 0.1, y + r * 0.6); } g.stroke(); return 'stroked'; }); };
  def('kilnwidow.weapon', {
    like: 1, mat: { metal: '#837a88', trim: SOOT, wood: '#837a88', wrap: BRICK, flame: '#ff8a34', sheen: 0.5 }, fit: lay(-16, 29.6, 0.56, 31),
    draw(a, hi) {
      a.ring('metal', -14.4, 0, 2.2, 1.2); a.limb('metal', -12, 0, 20, 0, 1.25, 1.2); if (hi) for (let u = 5; u < 13; u += 1.2) a.line('dark', [[u, -1.1], [u + 1.3, 1.1]], 0.4);      // twisted
      a.limb('wrap', -5, 0, 3, 0, 1.6); if (hi) a.tube('trim', [[14, 0.6], [12, 3.6], [8.6, 4]], 1.4, 0.5).tube('trim', [[14, 0.4], [14.4, 4], [11.6, 6.6]], 1.3, 0.4); else a.tube('trim', [[14, 0.6], [12.6, 3.4], [9.6, 4]], 1.2, 0.8); a.limb('trim', 14, -0.8, 14, 0.8, 1.5);      // crape
      a.limb('#a8402a', 18.6, 0, 21, 0, 1.25); a.tube('#a8402a', [[19, 0.4], [20.6, 5], [24.6, 6.2], [27.6, 3.8]], 1.2, 0.6); a.tube(EMBER, [[23.6, 6], [26, 5.6], [27.6, 3.8]], 0.8, 0.5, { bevel: 0 });
      a.poly('#ff8a34', [[25, -1.4], [30, 0], [25, 1.4]], { bevel: 0, light: 0.4 }); a.blob(SOOT, [[19.8, -1], [21.4, -3.6], [24.6, -3.4], [26.6, -0.6], [25.4, 2.6], [22, 2.8]]); a.streak([[21.4, -1.4], [23, 0], [25.4, -0.8]], hi ? 0.5 : 0.8, '#ffc060'); a.streak([[23, 0], [22.8, 1.8]], hi ? 0.5 : 0.8, EMBER); a.streak([[23, 0], [23.6, -2.4]], 0.4, EMBER);
      a.glow(29, 0, hi ? 0.9 : 0.8, hi ? 9 : 5, '#ff9a3c'); if (hi) a.glow(23, 0, 0.7, 10, '#ff7a2c').glow(28, 3.4, 0.4, 4, EMBER);
    }
  });
  def('kilnwidow.helm', { icon(p) {
    const mesh = (x, y) => ((x + y) % 2 ? 0.35 : -0.75);
    p.blob([[16, 6], [22, 8], [25.4, 15], [27.4, 26], [24, 28], [20, 25.6], [16, 28.4], [12, 25.6], [8, 28], [4.6, 26], [6.6, 15], [10, 8]], SOOT, S({ bevel: 6, tex: mesh, light: 0.1 })); p.blob([[16, 10.6], [20.6, 13], [20.4, 18], [16, 21.4], [11.6, 18], [11.4, 13]], '#2a1c26', FLAT); for (const x of [10, 16, 22]) ln(p, '#3c323e', [[x + (16 - x) * 0.1, 22], [x, 28]]);
    for (let y = 12; y < 21; y += 2) for (let x = 11 + (y >> 1) % 2 * 2; x < 22; x += 4) dot(p, '#75697a', x, y); p.glow(13.6, 16.6, 0.9, EMBER, 4); p.glow(18.6, 16.6, 0.9, EMBER, 4);
    p.poly([[8, 11], [8.4, 5.4], [12, 7.6], [16, 3.2], [20, 7.6], [23.6, 5.4], [24, 11], [16, 13]], BRICK, E({ bevel: 2 })); ln(p, '#74301e', [[9, 9.4], [16, 11], [23, 9.4]]); p.glow(16, 7.6, 1.2, EMBER, 4);
    p.glowPath(EMBER, g => { for (const [x, y] of [[5, 25], [8, 27], [11, 25], [15, 27], [20, 25], [23, 27], [26, 25], [7, 19], [24, 20]]) g.rect(x, y, 1, 1); }); p.glowPath('#d8502a', g => { for (const [x, y] of [[6, 26], [10, 26], [14, 27], [17, 27], [21, 25], [24, 27], [8, 19], [24, 21]]) g.rect(x, y, 1, 1); });
  } });
  def('kilnwidow.gloves', { icon(p) {
    p.with({ rot: 0.1, ox: 16, oy: 17 }, () => {
      p.limb(25, 12, 21, 18.6, 2.6, 3.2, BRICK, E({ tex: cloth })); p.blob([[8, 9], [11, 5], [16, 3.8], [20.4, 5.4], [22, 10], [22.4, 18], [20.6, 23], [10, 23], [7.6, 17]], BRICK, S({ bevel: 5, tex: cloth }));
      for (const a of [[[9, 15], [22, 14]], [[9, 19], [22, 18.4]], [[13, 10], [13, 22]], [[17.6, 10], [17.6, 22]]]) ln(p, '#84361f', a);      // quilted
      p.part(SOOT, g => { g.moveTo(6, 3); g.lineTo(24, 3); g.lineTo(23, 9.4); g.lineTo(20, 8); g.lineTo(17.6, 11); g.lineTo(14, 8.6); g.lineTo(11, 11); g.lineTo(7, 9); }, S({ clip: true, bevel: 2 })); p.ellipse(25.4, 11, 2.6, 2, SOOT, S({ clip: true, bevel: 1 }));
      p.glowPath(EMBER, g => { for (const [x, y] of [[9, 9], [12, 10], [16, 10], [20, 8], [14, 6], [18, 6], [25, 13]]) g.rect(x, y, 1, 1); }); p.glowPath('#d8502a', g => { for (const [x, y] of [[11, 10], [17, 10], [21, 9], [15, 6]]) g.rect(x, y, 1, 1); });
      p.poly([[9.6, 22], [21.4, 22], [23.4, 28], [20, 27], [18, 28.6], [15.6, 27], [13, 28.6], [11, 27], [7.6, 28]], SOOT, E({ tex: (x, y) => ((x + y) % 2 ? 0.7 : -0.6), light: 0.2 }));
    });
  } });
  def('kilnwidow.amulet', { icon(p) {
    str(p, '#8a7a80', 1.2, g => g.ellipse(16, 13.6, 10, 9, 0, 0, 7)); for (let i = 0; i < 9; i++) { const a = PI / 2 + (i + 0.5) / 10 * 6.283 + 0.31, r = 1.6 + Math.abs(Math.abs(i - 4) - 0) * 0.16; coal(p, 16 + 10 * Math.cos(a), 13.8 + 9 * Math.sin(a), r); }
    p.glow(16, 24, 0.6, '#ff7a2c', 7); coal(p, 16, 24, 4.4); p.glow(16.4, 24.4, 0.8, '#ffd070', 0); p.rect(14.4, 18.4, 3.2, 2, BRICK, E({ bevel: 1 }));
  } });
  def('kilnwidow.ring', { icon(p) {
    hoop(p, BRICK, 16, 19.4, 7.2, 4.6, { tex: rough }); for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i + 0.5) / 9 * 6.283, c = Math.cos(a), s = Math.sin(a); ln(p, '#5c2a22', [[16 + c * 4.6, 19.4 + s * 4.4], [16 + c * 9.8, 19.4 + s * 9.4]]); } hoop(p, SOOT, 16, 19.4, 4.9, 0.9, FLAT);
    p.glow(16, 8.6, 0.6, '#ff7a2c', 7); p.mirror(16, () => p.tube([[9.6, 13], [9.4, 9], [11.4, 6]], 1.3, 0.8, SOOT, E({ bevel: 1, light: 0.3 }))); coal(p, 16, 8.8, 4.8); p.glow(16.4, 9.2, 0.9, '#ffd070', 0);
  } });

  /* ---------- the long winter: ice, snow and a very dark blue. Icicles hang from all of it ---------- */
  const ICE = '#a4dcf2', SNOW = '#eef6fb', NAVY = '#41608e';
  const icicle = (p, x, y, l, w) => { p.poly([[x - (w || 1.4), y], [x + (w || 1.4), y], [x + 0.3, y + l]], ICE, S({ bevel: 1, light: 0.35 })); dot(p, '#ffffff', x - 1, y, 1, Math.max(1, l * 0.4)); };
  def('longwinter.weapon', {
    like: 6, mat: { metal: '#ace2f6', trim: NAVY, wood: '#6f86ac', wrap: SNOW, glow: '#d8f6ff' }, fit: lay(-15, 32, 0.52, 33),
    draw(a, hi) {
      a.limb('wood', -15, 0, 15, 0, 1.25, 1.2); a.limb('trim', -15, 0, -13.6, 0, 1.6); if (hi) for (const [u, r] of [[5.6, 1.1], [7.4, 0.8], [9.4, 1.2]]) a.orb('wrap', u, -1, r, { light: 0.2 });
      a.poly('metal', [[13, -2.4], [16, -3.2], [18.4, -2.6], [20.6, -2.6], [23, -1.8], [25.6, -1.7], [28, -0.9], [33, 0.2], [27, 1.1], [24, 1.4], [21.6, 2.3], [19, 2.2], [16, 3.2], [13, 2.4]], { bevel: hi ? 4 : 2 });
      a.poly('metal', [[14, -2], [22, -1.4], [31, 0], [22, -0.3], [14, -0.4]], clip({ light: 0.9 })); if (hi) { a.line('#5a9ac4', [[15, 1.4], [20, 1], [26, 0.6]], 0.4, { clip: true }); for (const u of [18.6, 23, 27]) a.line('#e8faff', [[u, -2], [u + 0.6, 1.8]], 0.35, { clip: true }); }
      for (const [u, v, l] of [[14.6, 3, 4.4], [16.8, 2.8, 3], [12.4, 2.2, 3]]) a.poly('metal', [[u - 0.9, v - 0.6], [u - 1.6, v + l], [u + 0.9, v - 0.6]], { light: 0.2 });      // the drips froze on the way down
      a.blob('wrap', [[11.4, -1.6], [13, -3.4], [16, -3.6], [17.4, -1.4], [16, 0.6], [13.6, 0.4], [12, 1.4]], { light: 0.1 }); if (hi) a.glow(32, 0.2, 0.4, 5);
    }
  });
  def('longwinter.helm', { icon(p) {
    p.poly([[8, 8], [24, 8], [25.4, 25], [16, 28.4], [6.6, 25]], '#7a9cc8', S({ bevel: 5, sheen: 0.7 })); p.poly([[16, 8], [24, 8], [25.4, 25], [16, 28.4]], '#7a9cc8', S({ bevel: 0, dark: 0.5, clip: true })); p.rect(8, 14.6, 16, 3.4, '#14182c', FLAT); p.rect(15, 14, 2, 8, NAVY, S({ bevel: 1 }));
    dot(p, '#ffffff', 11, 16, 2, 1); dot(p, '#ffffff', 19, 16, 2, 1);      // still in there
    p.blob([[4, 28.2], [4.8, 23], [8, 20.6], [11.6, 23], [15, 24.6], [19, 22.4], [23, 19.6], [27, 22], [28.4, 28.2], [16, 28.6]], SNOW, S({ bevel: 4 })); p.blob([[5.4, 11], [6.6, 6.4], [11, 3.4], [17, 4], [22, 3.2], [26, 7], [26.6, 11.4], [23, 12.4], [20, 10.8], [16, 12.8], [12, 11], [8.6, 12.8]], SNOW, S({ bevel: 4 }));
    for (const [x, l] of [[9, 4], [13, 2.4], [19.4, 3], [23, 4.6]]) icicle(p, x, 11.6, l, 1.1); ln(p, '#b8d4ea', [[9, 26], [13, 27], [20, 26.6]]);
  } });
  def('longwinter.chest', { icon(p) {
    p.mirror(16, () => p.poly([[10, 6], [4, 10], [4, 18], [9, 17.4]], '#7fa8d0', S({ tex: mail }))); p.poly([[10, 5], [22, 5], [24.6, 13], [24.4, 23.4], [7.6, 23.4], [7.4, 13]], '#7fa8d0', S({ bevel: 4, tex: mail })); p.ellipse(16, 5.8, 4, 2.4, INK, FLAT); ln(p, NAVY, [[9.6, 8], [9.4, 17]]); ln(p, NAVY, [[22.4, 8], [22.6, 17]]);
    p.blob([[9.6, 13], [15, 11.6], [21.4, 13.4], [22, 19], [16, 21], [10.6, 19]], ICE, S({ bevel: 3, sheen: 1, light: 0.2 })); ln(p, '#ffffff', [[11.4, 14.6], [14, 13.4]]); ln(p, '#5a9ac4', [[17, 12.6], [15.4, 16], [18, 18], [17, 20.6]]);      // one block, more or less
    for (const [x, l] of [[8.8, 4.4], [12, 3], [15.4, 5.4], [19, 3.6], [22.8, 5]]) icicle(p, x, 23, l, 1.7); for (const [x, l] of [[5, 5], [7.6, 3.4], [24.6, 3.6], [27, 5.4]]) icicle(p, x, 17.4, l, 1.1);
    p.mirror(16, () => p.blob([[3.4, 11.6], [5.4, 7.4], [10, 4.6], [12.6, 6.4], [10, 9.6], [6.6, 10.4]], SNOW, S({ bevel: 2 })));
  } });
  def('longwinter.boots', { icon(p) {
    p.poly([[3.4, 25.4], [28.4, 22.6], [28.6, 26.4], [23, 28.8], [6, 28.8]], ICE, S({ bevel: 2, sheen: 1 }));
    pair(p, (q, dk, far) => {
      const o = S({ bevel: 4, sheen: 1, dark: dk * 0.35 }); q.blob([[1, 0], [10, 0], [9.4, 9], [11, 13.4], [17, 15.4], [20, 19], [20, 21.4], [1, 21.4], [0, 12]], '#34486e', o); for (const y of [7.4, 13]) q.line([[0, y + 0.6], [11, y]], 1, '#121c34', { clip: true }); q.line([[14.6, 14], [13.6, 22]], 1, '#121c34', { clip: true });
      q.poly([[2, 1], [4.4, 1], [3.4, 11], [2, 12]], '#c8ecff', CLIP); q.poly([[12, 15.6], [17, 17], [18, 19], [13, 17.4]], '#c8ecff', CLIP); q.blob([[-0.2, 1.4], [1.4, -1.8], [6, -2.2], [10.6, -1.4], [11, 1.6], [6, 2.6]], SNOW, S({ bevel: 2, dark: dk * 0.3 })); if (!far) { icicle(q, 1.6, 2, 4.4, 1.1); icicle(q, 8.6, 1.6, 5, 1.2); }
    }, { y: 5 });
    ln(p, '#ffffff', [[8, 27.4], [18, 27]]);
  } });
  def('longwinter.ring', { icon(p) {
    hoop(p, NAVY, 16, 20.6, 6.8, 3.4, { sheen: 0.8, light: 0.2 }); for (const [x, y, l] of [[10.4, 25, 3], [13.6, 27, 2]]) icicle(p, x, y, l, 1);
    p.mirror(16, () => p.tube([[11, 16.6], [9.6, 13], [11, 10]], 1.4, 0.8, NAVY, E({ bevel: 1, light: 0.3 }))); p.blob([[16, 3.4], [20.6, 4.8], [22.6, 9], [21, 13.6], [16.4, 15.4], [11.4, 14], [9.4, 9.6], [11, 5]], ICE, S({ bevel: 5, sheen: 1 })); str(p, '#dff4fc', 1, g => g.ellipse(16, 9.4, 3.4, 3.2, 0, 0, 7), FLAT); p.ellipse(16, 9.4, 1.4, 1.4, '#ffffff', FLAT); ln(p, '#5a9ac4', [[20, 11], [18, 13.6]]); ln(p, '#ffffff', [[12, 7], [14, 5.4]], 1.4);
    p.ellipse(24.6, 16, 2, 1.9, SNOW, S({ bevel: 1 })); p.ellipse(26.4, 21.6, 1.4, 1.4, ICE, S({ bevel: 1 }));
  } });

  /* ---------- full pockets: indigo, quiet as the hour, and gold. The mark: a coin that was somebody's ---------- */
  const IND = '#5458a0', GOLD = '#f2c245', SKIN = '#e8b490';
  const coin = (p, x, y, r, o) => { p.ellipse(x, y, r, r, GOLD, S(Object.assign({ bevel: 1, sheen: 1 }, o))); if (r > 2) { str(p, '#a8762a', 0.9, g => g.ellipse(x, y, r * 0.62, r * 0.62, 0, 0, 7), FLAT); dot(p, '#fff4c8', Math.floor(x - r * 0.4), Math.floor(y - r * 0.5), 1, 2); } };
  def('fullpockets.weapon', {
    like: 2, mat: { metal: '#cdd4e4', trim: GOLD, wrap: IND, dark: '#2a2850' }, fit: [5.7, 1.1, 1],
    draw(a, hi) {
      a.limb('wrap', -6.6, 0, 3, 0, 1.6, 1.4); for (let u = -5; u < 3; u += hi ? 1.5 : 3) a.line('dark', [[u, -1.4], [u + 0.8, 1.4]], hi ? 0.3 : 0.6);
      a.orb('trim', -8, 0, 2.2, { bevel: hi ? 3 : 1 }); a.ring('#a8762a', -8, 0, 1.1, 0.4);
      // hooked at the end, for strings
      a.poly('metal', [[4, 1.9], [12, 2], [17, 1.2], [20.4, -2.8], [17.4, -1.7], [16.6, -3], [14.6, -1.5], [10, -1.7], [4, -1.9]], { bevel: hi ? 4 : 2 }); a.poly('metal', [[4, 1.9], [12, 2], [17, 1.2], [20.4, -2.8], [16.4, 0.2], [11, 0.8], [4, 0.6]], clip({ light: 0.8 }));
      for (const s of [-1, 1]) a.tube('trim', [[3.4, 0], [3, s * 2.6], [5, s * 4.6]], 1.2, 0.9); a.orb('trim', 5.6, -3.6, 1.4).orb('trim', 5.6, 3.6, 1.4);      // a purse clasp
      a.tube('#d8b48c', hi ? [[15.6, -1.6], [15, -4], [12, -5], [10.6, -7]] : [[16, -2.4], [14.6, -5], [11, -6]], hi ? 0.45 : 0.7, hi ? 0.4 : 0.6); a.orb('trim', 9.6, hi ? -8.2 : -6.6, hi ? 1.7 : 1.9, { bevel: hi ? 3 : 1, light: 0.2 }); if (hi) a.ring('#a8762a', 9.6, -8.2, 0.9, 0.3);
    }
  });
  def('fullpockets.gloves', { icon(p) {
    // two fingers, somebody's coin, nobody the wiser
    p.limb(9.6, 18, 9.4, 13, 1.9, 1.7, IND, S({ bevel: 2 })); p.limb(9.4, 13, 13, 9.4, 1.7, 1.5, IND, S({ bevel: 2 })); p.limb(17.6, 18, 19, 13, 1.9, 1.7, IND, S({ bevel: 2 })); p.limb(19, 13, 16.4, 9.4, 1.7, 1.5, IND, S({ bevel: 2 })); p.limb(12, 10.4, 13.2, 8.8, 1.5, 1.4, SKIN, S({ bevel: 1 })); p.limb(17.6, 10.4, 16.6, 8.8, 1.5, 1.4, SKIN, S({ bevel: 1 }));
    p.ellipse(15, 5.4, 2.6, 3.4, GOLD, S({ bevel: 1, sheen: 1, dither: 0 })); p.px(15, 4, '#a8762a', 1, 3); p.px(13, 4, '#fff4c8', 1, 2);
    p.blob([[8, 16.4], [14, 15.6], [22, 16], [24.6, 18], [24, 21.4], [21.6, 24.4], [10.4, 24.4], [7.4, 20.6]], IND, S({ bevel: 4 })); for (const x of [14.4, 18.6, 22.8]) { p.ellipse(x, 18.6, 2.4, 2.8, INK, CLIP); p.ellipse(x, 18.4, 1.6, 2, '#767cc8', S({ bevel: 1 })); }
    p.poly([[10, 23.6], [22, 23.6], [23, 28.6], [9, 28.6]], IND, E({ dark: 0.1 })); p.rect(9, 25.4, 14, 1.4, GOLD, CLIP);
  } });
  def('fullpockets.boots', { icon(p) {
    // on the toes, going
    const b = (q, dk) => { q.blob([[2, 0], [11, 1], [11.4, 9], [13.4, 14], [18, 18], [20.4, 22], [18, 23.8], [13, 23.6], [8, 19.6], [3.4, 17], [1.6, 9]], IND, S({ bevel: 4, tex: cloth, dark: dk * 0.5 })); q.part('#b4b0d8', g => { g.moveTo(3, 16.4); g.lineTo(8, 19); g.lineTo(13, 23); g.lineTo(18.6, 23); g.lineTo(18, 25); g.lineTo(12, 25); g.lineTo(6.4, 21); g.lineTo(2.4, 18.6); }, S({ bevel: 1, dark: dk * 0.5 })); q.poly([[1, -1], [12, 0.4], [12, 4.4], [1.6, 3.4]], '#7a6a9a', S({ bevel: 2, dark: dk * 0.5 })); for (const y of [7.6, 11]) q.line([[2, y], [12, y + 1]], 1, '#2e2e60', { clip: true }); };
    p.with({ x: 10.6, y: 3.6, sx: 0.88, sy: 0.88 }, () => b(p, 0.7)); p.with({ x: 3, y: 6, sx: 0.9, sy: 0.9 }, () => { for (const [x, y] of [[1.3, -1.2], [1.4, 0]]) p.with({ x, y }, () => p.blob([[2, 0], [11, 1], [11.4, 9], [13.4, 14], [18, 18], [20.4, 22], [18, 23.8], [13, 23.6], [8, 19.6], [3.4, 17], [1.6, 9]], INK, CLIP)); b(p, 0); coin(p, 7, 0.4, 2.6); p.poly([[1.4, 1], [12, 2], [12, 4.4], [1.6, 3.4]], '#7a6a9a', S({ bevel: 1 })); });
  } });
  def('fullpockets.belt', { icon(p) {
    back(p, '#3a3a70'); const sash = (c, y, x2, y2, y3) => { const go = g => { g.moveTo(5, y); g.quadraticCurveTo(x2, y2, 27, y3); }; str(p, INK, 5.6, go, CLIP); str(p, c, 3.6, go, { bevel: 2 }); }, buckle = (x, y, r, c) => p.with({ x, y, rot: r }, () => { p.rect(-3.4, -3.2, 6.8, 6.4, INK, CLIP); str(p, c, 1.6, g => g.strokeRect(-2.2, -2, 4.4, 4), { sheen: 0.8 }); p.rect(-2, -0.5, 3.4, 1, '#fff0c0', FLAT); });
    sash('#8a5e6e', 10.4, 9, 32, 12); sash('#a87848', 11.6, 23, 32, 11); sash(IND, 10, 16, 18.6, 10); for (const [x, y] of [[8, 11], [11, 12.6], [21, 12.6], [24, 11]]) dot(p, '#f6dc90', x, y);
    buckle(16, 14.2, 0, GOLD); buckle(11, 19.6, 0.55, '#d4dae6'); buckle(22, 20, -0.7, GOLD);
  } });
  def('fullpockets.ring', { icon(p) {
    const H = '#dccdb4'; hand(p, H, { f: [[7, 10], [12.2, 4.6], [17.6, 5.6], [22.6, 9.4]], r: 1.7, thumb: [26.4, 15.4], rot: 0.04, cuff: IND, w: 1 }); for (const [x, y] of [[7, 8], [12, 3], [17, 4], [22, 8]]) p.px(x, y, '#fbf4ec', 2, 2); ln(p, '#a4a8e4', [[9, 27], [24, 27]]);
    p.px(10, 9, INK, 6, 5); p.px(10, 10, GOLD, 6, 3); p.px(10, 10, '#fff0b4', 3, 1); p.px(10, 12, '#a8762a', 6, 1); p.px(11, 7, INK, 4, 3); p.px(11, 7, '#d8344e', 3, 3); p.px(11, 7, '#ffc0b8', 1, 1);
  } });

  /* ---------- morning rounds: waxed olive, bone, and one drop of the green stuff ---------- */
  const WAX = '#7c7a3c', BEAK = '#e8d8ae', LIME = '#b2ea4c';
  const goo = (p, x, y, r, h) => { drop(p, LIME, x, y, r || 1.4, { light: 0.2 }); if (h) p.glow(x, y - 0.4, 0.6, LIME, h); };
  def('houserounds.weapon', {
    like: 2, mat: { metal: '#c4d2d8', trim: BEAK, wrap: WAX, gem: LIME }, fit: lay(-8.6, 20.6, 1, 32),
    draw(a, hi) {
      a.poly('trim', [[-9, -1], [-7, -2], [2, -1.4], [4, -1.8], [4, 1.8], [2, 1.4], [-7, 2], [-9, 1]], { bevel: hi ? 4 : 1 }); a.limb('wrap', -2, -0.6, -2, 0.6, 1.4).limb('wrap', 4, -1, 4, 1, 1.2); if (hi) { for (const u of [-7, -4.6, 0.6]) a.orb('#7a5f3a', u, 0, 0.5); }
      a.limb('metal', 5, 0, 10, 0, 1.1, 0.8); a.blade('metal', [[9.6, 0.8], [12, 2.7], [15, 2.6], [18, 1.4], [20, 0]]);
      a.poly('gem', [[15.4, -2.6], [21, -1], [21, 1], [16.6, 2.4], [17.6, 0.2]], clip({ light: 0.2 })); a.orb('gem', hi ? 21.2 : 20.4, 0.4, hi ? 0.9 : 1.1, { light: 0.3 }); if (hi) { a.orb('gem', 22.8, 0.8, 0.45); a.glow(21.2, 0.2, 0.35, 5, LIME); a.line('#7a8a94', [[11, 0], [15, 0]], 0.3); }
    }
  });
  def('houserounds.helm', { icon(p) {
    p.blob([[8, 10], [17, 9], [20.6, 14], [19.6, 21], [18, 27], [19.6, 28.6], [4, 28.6], [3.6, 20], [5, 13]], WAX, S({ bevel: 5, tex: cloth })); ln(p, '#4a4a22', [[7, 14], [6, 27]]); ln(p, '#4a4a22', [[13, 24], [13, 28]]);
    p.part(BEAK, g => { g.moveTo(9.4, 12); g.quadraticCurveTo(17, 9, 21, 13.4); g.quadraticCurveTo(28, 17, 28.8, 26.4); g.quadraticCurveTo(23, 21.4, 17, 23); g.quadraticCurveTo(9, 23.4, 9.4, 12); }, S({ bevel: 4 })); ln(p, '#8f7a50', [[17, 20], [23, 19.6], [28, 25]]); for (const [x, y] of [[20, 18], [22.4, 18], [24.6, 19.6]]) dot(p, '#5a4830', x, y, 1, 3);      // mended
    dot(p, INK, 22, 15, 1, 1); p.ellipse(13.4, 15.6, 3.7, 3.6, '#5f4a34', S({ bevel: 1 })); p.ellipse(13.4, 15.6, 2.4, 2.4, '#5e8a2a', FLAT); p.glow(13.4, 15.6, 1.1, LIME, 5); dot(p, '#ffffff', 12, 14);
    p.poly([[8.4, 9], [9.4, 3.4], [18.6, 3.4], [19.4, 8.6]], '#5c5a30', S({ bevel: 3 })); p.rect(8.4, 6.8, 11, 1.6, BEAK, CLIP); p.ellipse(13.4, 9.6, 10, 2, '#68662f', S({ bevel: 1, light: 0.2 })); goo(p, 27.8, 28, 0.9);
  } });
  def('houserounds.chest', { icon(p) {
    p.mirror(16, () => { p.poly([[9, 8], [5.4, 10.6], [2.8, 22], [7.6, 24], [10, 15]], WAX, E({ sheen: 0.4 })); p.poly([[3, 20], [8.2, 22], [7.6, 25], [2.4, 23]], BEAK, E({ bevel: 1 })); }); p.poly([[10, 6], [22, 6], [22.6, 14], [26, 29], [6, 29], [9.4, 14]], INK, CLIP); p.poly([[10.6, 6], [21.4, 6], [22, 16], [24.8, 29], [7.2, 29], [10, 16]], WAX, S({ bevel: 4, sheen: 0.7 })); p.poly([[16, 21], [17.2, 29], [14.8, 29]], INK, FLAT); p.rect(9, 17.4, 14, 1.8, '#4a4a22', CLIP);
    p.blob([[16, 4], [21.6, 5.4], [25.4, 9.4], [24.4, 12.6], [20, 12], [16, 14.4], [12, 12], [7.6, 12.6], [6.6, 9.4], [10.4, 5.4]], '#96944e', E({ bevel: 3, sheen: 0.6 })); p.ellipse(16, 5.8, 3.6, 2, INK, FLAT); p.mirror(16, () => p.poly([[12, 3.4], [15.6, 8], [12, 10], [9.6, 6]], BEAK, E({ bevel: 1 }))); for (const y of [11, 15, 20]) p.px(15, y, BEAK, 2, 2);
    p.rect(18.4, 19.6, 3.4, 4.6, '#8ac03c', E({ bevel: 1, sheen: 1 })); p.rect(19.2, 18.4, 1.8, 1.6, '#b98e5c', FLAT); p.glow(20.2, 22, 0.8, LIME, 3);
  } });
  def('houserounds.gloves', { icon(p) {
    p.with({ rot: PI + 0.1, ox: 16, oy: 16 }, () => {
      [[8.4, 9.6], [13, 7], [18.2, 7.2], [23, 10]].forEach(([x, y], i) => { finger(p, x, y, 10.4 + i * 3.8, 17, 1.8, 1.9, WAX, { sheen: 0.6 }); p.ellipse(x, y, 2.2, 2.4, '#94b83c', S({ clip: true, bevel: 1, light: 0.1 })); }); finger(p, 5.4, 15, 11, 20.4, 1.9, 2.4, WAX, { sheen: 0.6 });
      p.blob([[8.6, 15.6], [16, 14.4], [23, 15.6], [22.6, 21], [20.6, 25], [11.4, 25], [9, 21]], WAX, S({ bevel: 4, sheen: 0.6 })); p.blob([[14, 16], [18, 15], [19.4, 18], [16, 20], [13.6, 18.6]], '#94b83c', S({ clip: true, bevel: 1 })); p.poly([[10.6, 24], [21.4, 24], [23, 28.8], [9, 28.8]], BEAK, E({ bevel: 2 })); ln(p, '#8f7a50', [[10, 26.4], [22, 26.4]]);
    });
    goo(p, 9, 26.6, 1.1); goo(p, 13.8, 27.6, 1, 3); goo(p, 22, 25.8, 1); for (const [x, y] of [[26.4, 7], [4.6, 20], [27, 19]]) { p.px(x, y, '#3a3640', 2, 1); p.px(x, y - 1, '#c8ccd0', 1, 1); }      // regulars
  } });
  def('houserounds.amulet', { icon(p) {
    loop(p, '#a89868', 13, 1.4, { tex: rope }, 2); p.ellipse(16, 14, 2, 1.7, BEAK, E({ bevel: 1 })); p.glow(16, 21.6, 0.6, LIME, 8); p.ellipse(16, 21.8, 6.6, 6.4, BEAK, S({ bevel: 5 })); for (const [x, y, r] of [[13, 18.6, 1.1], [18.4, 18.4, 1.1], [11.4, 23.4, 1.2], [16, 24.8, 1.4], [20.6, 23.4, 1.2]]) { p.ellipse(x, y, r + 0.3, r + 0.3, '#4e5c22', FLAT); p.glow(x, y, r * 0.7, LIME, 0); }
    p.rect(9, 20.6, 14, 1.4, '#9a8450', CLIP); p.poly([[15, 20], [17.4, 20], [17.4, 23], [15, 23]], '#9a8450', S({ bevel: 1, light: 0.3 })); p.mirror(16, () => p.tube([[15, 15], [11, 15.6], [8.4, 13.4]], 1.2, 0.5, '#8aa844', S({ bevel: 1 }))); str(p, '#c4dc8c', 0.9, g => { g.moveTo(23, 17); g.quadraticCurveTo(26, 14.6, 24.4, 12); }, { alpha: 0.7 });
  } });

  /* ---------- the buried choir: cassock teal, wet linen, some earth. The mark: the note ---------- */
  const TEAL = '#2f8f96', LINEN = '#e4ece8', EARTH = '#75543e', PIPE = '#d4dee6';
  const note = (p, c, x, y, s) => { p.ellipse(x, y, 2 * s, 1.5 * s, c, Object.assign({ rot: -0.4 }, FLAT)); p.part(c, g => { g.rect(x + 1 * s, y - 7 * s, Math.max(1, 0.9 * s), 7 * s); }, FLAT); p.part(c, g => { g.moveTo(x + 1.6 * s, y - 7 * s); g.lineTo(x + 4.4 * s, y - 4.6 * s); g.lineTo(x + 4 * s, y - 2.6 * s); g.lineTo(x + 1.6 * s, y - 4.8 * s); }, FLAT); };
  def('buriedchoir.offhand', { mat: { metal: PIPE, trim: TEAL }, held: { cover: '#2a7a82', ink: '#a4f0ea' }, icon(p, M) {
    p.with({ rot: -0.12, ox: 16, oy: 16 }, () => {
      p.part('#d8d4b8', g => { g.moveTo(9, 6); g.lineTo(26, 5); g.lineTo(26, 27); g.lineTo(9, 28); }, S({ bevel: 1, tex: (x, y) => (y % 2 ? 0.4 : -0.9) })); p.poly([[6, 5], [22.6, 5], [24, 7], [24, 26], [6, 26]], TEAL, S({ bevel: 3, tex: cloth })); p.rect(6, 5, 3, 21, '#1f656c', S({ bevel: 1 }));
      // how high it stood, twice
      p.part('#1f656c', g => { g.moveTo(9, 19); g.quadraticCurveTo(13, 16.6, 17, 19.4); g.quadraticCurveTo(21, 21, 24, 18); g.lineTo(24, 26); g.lineTo(9, 26); }, CLIP); str(p, '#9cd8d4', 0.9, g => { g.moveTo(9, 19); g.quadraticCurveTo(13, 16.6, 17, 19.4); g.quadraticCurveTo(21, 21, 24, 18); }, CLIP); note(p, LINEN, 15, 17.4, 1.35);
      p.mirror(16.5, () => p.poly([[21, 5], [24, 5], [24, 8.4]], PIPE, FLAT)); for (const [x, y, r] of [[8, 26, 2.2], [12, 26.4, 1.6], [22.6, 25.6, 2]]) p.ellipse(x, y, r, r * 0.8, EARTH, S({ bevel: 1, clip: true }));
    }); drop(p, '#8ad4e0', 26, 27.4, 1); drop(p, '#8ad4e0', 18, 28.2, 0.8);
  } });
  def('buriedchoir.helm', { icon(p) {
    p.blob([[18, 3.2], [22.6, 8], [25.6, 17], [27.8, 27.6], [16, 28.6], [4.2, 27.6], [6.4, 17], [10, 8.6]], TEAL, S({ bevel: 5, tex: cloth })); p.blob([[16, 9.4], [22, 13.4], [21.8, 21], [16, 26.4], [10.2, 21], [10, 13.4]], LINEN, S({ bevel: 2 })); p.blob([[16, 11.4], [20.2, 14.4], [20, 20.4], [16, 24.6], [12, 20.4], [11.8, 14.4]], '#122a30', FLAT);
    p.ellipse(16, 17.8, 3.6, 5, '#c4d4cc', S({ bevel: 3 })); for (const x of [13, 17]) dot(p, '#3a4a4c', x, 16, 2, 1); p.ellipse(16, 20.4, 1.5, 2, INK, FLAT);      // the one hymn
    ln(p, '#1f656c', [[8, 16], [7, 27]]); ln(p, '#1f656c', [[24, 16], [25, 27]]); ln(p, '#8ad0d0', [[17, 5], [12, 9]]); for (const [x, r] of [[6, 2], [10, 1.4], [23, 1.8], [26.4, 1.6]]) p.ellipse(x, 28, r, r, EARTH, S({ clip: true, bevel: 1 })); note(p, LINEN, 22.4, 26.4, 0.7);
  } });
  def('buriedchoir.chest', { icon(p) {
    p.poly([[9, 16], [23, 16], [24.6, 28.6], [7.4, 28.6]], TEAL, S({ tex: cloth })); for (const x of [12, 16, 20]) ln(p, '#1f656c', [[x, 24], [x + (x - 16) * 0.2, 28.6]]); p.poly([[10, 4.6], [22, 4.6], [23, 13], [23.6, 22.4], [20.6, 21.6], [18, 23], [14, 21.6], [11.4, 23], [8.4, 22], [9, 13]], LINEN, S({ bevel: 4, tex: cloth }));
    p.mirror(16, () => { p.poly([[10.6, 5], [6.4, 7.6], [2.6, 20], [10.4, 21.6], [12, 12]], INK, CLIP); p.poly([[10, 5], [6.6, 7.4], [3.2, 19.4], [9.2, 20.4], [10.4, 12]], LINEN, S({ bevel: 3, tex: cloth })); p.poly([[3.4, 18.4], [9.6, 19.4], [9, 21.4], [3, 20.4]], TEAL, S({ bevel: 1 })); });
    p.ellipse(16, 5.6, 4, 2.4, TEAL, S({ bevel: 1 })); p.ellipse(16, 5.2, 2.6, 1.4, INK, FLAT); note(p, '#256f76', 14.4, 18.4, 1.1); for (const [x, y, r] of [[8, 28, 2], [12, 28.8, 1.6], [18, 29, 2], [23, 28, 2.2], [20.4, 22, 1]]) p.ellipse(x, y, r, r, EARTH, S({ clip: true, bevel: 1, tex: rough }));
  } });
  def('buriedchoir.amulet', { icon(p) {
    loop(p, TEAL, 13, 1.7, { tex: rope, light: 0.2 }, 2); for (const [x, l] of [[7.4, 3], [24.6, 3]]) str(p, TEAL, 1, g => { const d = x < 16 ? -1 : 1; g.moveTo(x, 20); g.quadraticCurveTo(x + d * 1.6, 23, x, 26); g.moveTo(x + d * 2.6, 18.6); g.quadraticCurveTo(x + d * 4.6, 23, x + d * 2.6, 27.4); }, { light: 0.4 });
    str(p, PIPE, 2.4, g => { g.moveTo(16, 13.4); g.lineTo(16, 17.4); g.moveTo(12, 27.6); g.lineTo(12, 21); g.quadraticCurveTo(12, 18, 16, 18); g.quadraticCurveTo(20, 18, 20, 21); g.lineTo(20, 27.6); }, { sheen: 1, bevel: 1 }); p.ellipse(16, 13.4, 1.9, 1.8, PIPE, S({ bevel: 1, sheen: 1 }));
  } });
  def('buriedchoir.ring', { icon(p) {
    p.with({ rot: -0.42, ox: 13, oy: 21 }, () => p.part(PIPE, g => { g.ellipse(13, 21, 8.6, 6.8, 0, 0, 7); g.closePath(); g.moveTo(18.4, 21); g.ellipse(13, 21, 5.4, 3.6, 0, 7, 0, true); }, S({ bevel: 2, sheen: 0.8 })));
    p.limb(20.6, 18, 20.6, 5, 1.4, 1.3, PIPE, S({ bevel: 1, sheen: 0.6 })); p.part(TEAL, g => { g.moveTo(20.6, 3.6); g.quadraticCurveTo(22, 8, 27, 9.6); g.quadraticCurveTo(29, 13, 26.4, 17.4); g.quadraticCurveTo(26.6, 12, 20.8, 11); }, S({ bevel: 2, light: 0.2 })); for (const y of [18, 24]) str(p, TEAL, 1, g => { g.moveTo(3.4, y); g.lineTo(6, y); g.moveTo(21.4, y); g.lineTo(24, y); }, { light: 0.4 });
  } });

  /* ---------- the toll gate: iron, the red and white of a barrier. The mark: a brass slot, and the right money in it ---------- */
  const IRON = '#8d95a3', RED = '#cc3a36', CHALKW = '#f2ead8', BRASS = '#e2b04a';
  const bars = (p, x, y, w, h, s) => { p.rect(x, y, w, h, CHALKW, S({ bevel: 1, clip: true })); p.part(RED, g => { for (let i = x - h; i < x + w; i += s * 2) { g.moveTo(i + h * 0.7, y); g.lineTo(i + s + h * 0.7, y); g.lineTo(i + s, y + h); g.lineTo(i, y + h); g.closePath(); } }, { bevel: 0, edge: false, clip: true, dither: 0 }); };
  const slot = (p, x, y, w, h) => { p.rect(x, y, w, h, BRASS, E({ bevel: 1, sheen: 0.8 })); p.rect(x + 1.6, y + h / 2 - 0.6, w - 3.2, 1.4, INK, FLAT); };
  def('tollgate.offhand', {
    like: 1, mat: { metal: IRON, trim: BRASS, wood: '#7a5a40', rough: 0 },
    held: { metal: IRON, trim: '#5c6470', face: '#7a5a40', out: [[9, 30], [9, 22], [24, 17], [59, 14], [94, 17], [108, 22], [108, 32], [108, 72], [108, 112], [106, 124], [59, 124], [11, 124], [9, 112], [9, 72]], back(p) {
      for (const x of [26, 48, 70, 92]) p.limb(x, 22, x, 118, 2.6, 2.6, IRON, { bevel: 3, sheen: 0.4 }); p.rect(12, 58, 94, 13, CHALKW, { bevel: 3 }); for (let x = 14; x < 104; x += 24) p.poly([[x + 8, 58], [x + 20, 58], [x + 12, 71], [x, 71]], RED, { bevel: 0, edge: false, clip: true }); for (const x of [15, 103]) p.ellipse(x, 64, 3, 3, BRASS, { bevel: 2 });
    } },
    icon(p) {
      p.poly([[4, 8], [8, 4.6], [24, 4.6], [28, 8], [28, 28.4], [4, 28.4]], IRON, S({ bevel: 2, sheen: 0.4 })); p.poly([[6.6, 9], [9, 7], [23, 7], [25.4, 9], [25.4, 26], [6.6, 26]], '#7a5a40', S({ bevel: 1, tex: rough, dark: 0.2 })); for (const x of [9.6, 14, 18.4, 22.8]) p.rect(x - 0.6, 7, 1.6, 19.4, IRON, S({ bevel: 1 })); p.rect(6, 22.6, 20, 1.6, IRON, S({ bevel: 1 }));
      p.with({ rot: -0.14, ox: 16, oy: 14 }, () => { p.rect(3.6, 11.4, 24.8, 5, CHALKW, S({ bevel: 1 })); for (const x of [4.4, 11.6, 18.8, 26]) p.poly([[x + 2.4, 11.4], [x + 6, 11.4], [x + 3.4, 16.4], [x - 0.2, 16.4]], RED, Object.assign({}, CLIP)); }); p.poly([[24, 9], [28, 9], [28, 28.4], [24, 28.4]], IRON, S({ bevel: 1, clip: true }));
      p.ellipse(16, 18.6, 2.4, 2.4, GOLD, S({ bevel: 1, sheen: 1 })); slot(p, 11.4, 19, 9.2, 6.4);
    }
  });
  def('tollgate.helm', { icon(p) {
    p.poly([[7, 4.6], [25, 4.6], [26.2, 25], [16, 28.8], [5.8, 25]], IRON, S({ bevel: 5, sheen: 0.5 })); p.poly([[16, 4.6], [25, 4.6], [26.2, 25], [16, 28.8]], IRON, S({ bevel: 0, dark: 0.45, clip: true })); bars(p, 5, 6, 22, 4, 3); ln(p, '#4c5460', [[6, 10.6], [26, 10.6]]);
    p.ellipse(16, 14.6, 3.6, 3.6, GOLD, S({ bevel: 1, sheen: 1 })); str(p, '#a8762a', 0.9, g => g.arc(16, 14.6, 2.1, PI, 0), FLAT); p.rect(6.6, 14.4, 18.8, 5.6, BRASS, E({ bevel: 1, sheen: 0.8 })); p.rect(8.6, 16.4, 14.8, 1.8, INK, FLAT); dot(p, '#fff0b0', 11, 17); dot(p, '#fff0b0', 20, 17); for (const x of [7.4, 23.6]) dot(p, '#7a5420', x, 15.4);
    for (const [x, y] of [[10, 23], [13, 24], [18, 24], [21, 23], [11.4, 25.4], [19.6, 25.4]]) dot(p, '#3a4050', x, y);
  } });
  def('tollgate.chest', { icon(p) {
    p.mirror(16, () => { p.ellipse(7, 10, 4, 4.4, IRON, E({ sheen: 0.5 })); p.rect(5, 13, 4, 1, '#4c5460', CLIP); }); p.poly([[10, 4.6], [13, 7], [19, 7], [22, 4.6], [25.4, 9], [24.4, 15], [24.8, 27], [16, 28.8], [7.2, 27], [7.6, 15], [6.6, 9]], IRON, S({ bevel: 4, sheen: 0.5 })); p.poly([[16, 7], [22, 5], [25.4, 9], [24.8, 27], [16, 28.8]], IRON, S({ bevel: 0, dark: 0.4, clip: true })); p.ellipse(16, 5.4, 4, 2.2, INK, FLAT);
    p.rect(13.4, 8.4, 5.4, 8.6, BRASS, E({ bevel: 1, sheen: 0.8 })); p.rect(15.4, 10, 1.4, 5.4, INK, FLAT); p.poly([[7, 18], [25, 18], [25, 22], [7, 22]], CHALKW, S({ bevel: 1, clip: true })); for (const x of [6, 12, 18, 24]) p.poly([[x + 2, 18], [x + 5, 18], [x + 3, 22], [x, 22]], RED, CLIP);
    p.rect(12, 23.6, 8.4, 4.2, '#3a4050', E({ bevel: 1 })); p.ellipse(15, 26.4, 1.8, 1.4, GOLD, S({ bevel: 1, sheen: 1 })); p.ellipse(18, 26, 1.4, 1.2, GOLD, S({ bevel: 1, sheen: 1 }));      // change, exact
  } });
  def('tollgate.gloves', { icon(p) {
    p.blob([[5, 12], [7, 7], [14, 5.4], [22, 5.6], [26, 9], [26.4, 15], [24, 21], [9, 21.4], [5, 17]], IRON, S({ bevel: 4, sheen: 0.5 })); [7.8, 12.8, 17.8, 22.8].forEach((x, i) => { const y = [8.4, 6.6, 6.6, 8.2][i]; p.limb(x, y, x, 15.4, 2.4, 2.4, IRON, E({ bevel: 2, sheen: 0.5 })); p.px(x - 1, y - 0.4, BRASS, 2, 2); ln(p, '#4c5460', [[x - 2, 12], [x + 2, 12]]); });
    coin(p, 17.4, 16.4, 3.4); p.limb(6.4, 18, 16.4, 18.6, 2.5, 2.3, IRON, E({ bevel: 2, sheen: 0.5 })); ln(p, '#4c5460', [[11, 16.6], [11, 21]]); p.poly([[9.4, 20.6], [22.6, 20.6], [25, 28.6], [7, 28.6]], IRON, E({ sheen: 0.5 })); bars(p, 7, 23, 18, 3.6, 3);
  } });
  def('tollgate.belt', { icon(p) {
    for (const [x, y] of [[8, 8.4], [12, 7], [16, 6.6], [20, 7], [24, 8.4]]) p.ellipse(x, y, 1.7, 1.2, '#5c6470', S({ bevel: 1 }));
    [[6.6, 11, 0.9], [9.2, 15, 0.75], [12.8, 17.8, 0.35], [19.2, 17.8, -0.35], [22.8, 15, -0.75], [25.4, 11, -0.9]].forEach(([x, y, r], i) => p.with({ x, y, rot: r }, () => str(p, [CHALKW, RED, IRON, IRON, RED, CHALKW][i], 1.9, g => g.ellipse(0, 0, 3, 2, 0, 0, 7), { sheen: 0.4, bevel: 1 })));
    str(p, IRON, 2, g => { g.moveTo(12.6, 19); g.lineTo(12.6, 16.6); g.arc(16, 16.6, 3.4, PI, 0); g.lineTo(19.4, 19); }, { sheen: 0.8 }); p.ellipse(16, 19.4, 2.6, 2.6, GOLD, S({ bevel: 1, sheen: 1 })); p.rect(10.4, 19.4, 11.2, 9, BRASS, E({ bevel: 2, sheen: 0.8 })); p.rect(12.6, 22, 6.8, 1.6, INK, FLAT); p.rect(15.4, 25, 1.4, 2, INK, FLAT);
  } });

  /* ---------- the penitent: sackcloth, rust and cold iron. The mark: a thorn, with a red bead on it ---------- */
  const SACK = '#a08558', RUST = '#86727a', BEAD = '#d23c40';
  const thorn = (p, x, y, u, v, c) => { p.limb(x, y, u, v, 1.2, 0.5, c || '#d8c8a0', S({ bevel: 1, light: 0.2 })); }, bead = (p, x, y) => p.px(x, y, BEAD, 1, 1);
  def('penitent.weapon', {
    like: 1, mat: { metal: '#8d8088', trim: '#665a62', wood: '#8a6e4a', wrap: SACK, sheen: 0.3, rough: 0.3 }, fit: lay(-13, 27.4, 0.6, 29).concat(1.4),
    draw(a, hi) {
      const c = 20.6; a.limb('wood', -13, 0, 25.6, 0, 1.4, 1.3); a.limb('wrap', -13, 0, -11.6, 0, 1.8);
      for (const [u, s] of hi ? [[4.8, 1], [6.8, -1], [9, 1], [11.2, -1], [13.4, 1]] : [[3, 1], [8, -1], [12.4, 1]]) { a.limb('#d8c8a0', u, s, u + 0.8, s * (hi ? 3 : 3.4), 0.7, 0.3, { light: 0.2 }); if (hi) a.orb(BEAD, u + 0.8, s * 3.1, 0.35, { bevel: 0 }); }      // where the other hand goes
      a.poly('metal', [[c + 2, -1], [c + 2.2, -3], [c + 6.2, -5.4], [c + 4.6, -7.8], [c + 2.6, -8.6], [c + 1.4, -7.2], [c, -9], [c - 1.4, -7.2], [c - 2.8, -8.4], [c - 5, -7.4], [c - 5.8, -4.6], [c - 2.2, -3], [c - 2, -1]]);
      a.poly('metal', [[c + 6.2, -5.4], [c + 4.6, -7.8], [c + 2.6, -8.6], [c + 1.4, -7.2], [c, -9], [c - 1.4, -7.2], [c - 2.8, -8.4], [c - 5, -7.4], [c - 5.8, -4.6], [c - 3, -6.2], [c, -6.4], [c + 3, -6.8]], clip({ light: 0.9 })); a.line(BEAD, [[c + 4.6, -7.4], [c + 2.6, -8.2]], hi ? 0.6 : 0.9, { clip: true }); if (!hi) a.orb(BEAD, c - 4, -7, 0.8, clip());
      for (const [u, x, y] of hi ? [[c + 1.8, c + 3.4, 6], [c, c, 7.4], [c - 1.8, c - 3.4, 6]] : [[c + 1.4, c + 3, 6], [c - 1.4, c - 2.4, 6]]) a.limb('trim', u, 1.4, x, y, 1, hi ? 0.35 : 0.7, { light: 0.4 });      // and it has a side for you
      if (hi) a.rust([[c + 1, -4.4, 1.3], [c - 2.6, -5.6, 1], [c + 3.4, -5.6, 0.8]]); a.limb('trim', c - 2.6, 0, c + 2.6, 0, 1.9); if (hi) a.tube('wrap', [[17.4, 1], [15.6, 3.4], [16.4, 5.6]], 0.8, 0.6).orb('wrap', 16.4, 6, 1.1); for (const u of [16, 17.4]) a.line('wrap', [[u, -1.6], [u + 0.6, 1.6]], 0.9);
    }
  });
  def('penitent.chest', { icon(p) {
    const hair = (x, y) => n(x * 3, y >> 2) * 1.1; p.mirror(16, () => p.poly([[10, 5.4], [4, 11], [3.4, 13.6], [5, 14], [4.4, 16.4], [6.4, 16.2], [7, 18.4], [10, 15]], SACK, S({ tex: hair })));
    p.poly([[10, 4.6], [22, 4.6], [24, 12], [25.6, 25], [24, 28.6], [22, 26.4], [20, 28.8], [17.6, 26.6], [15.4, 28.8], [13, 26.4], [11, 28.6], [9, 26.6], [6.6, 27.6], [8, 12]], SACK, S({ bevel: 4, tex: hair })); p.poly([[12, 4.4], [20, 4.4], [17, 11], [15, 11]], INK, FLAT);
    for (const [x, y, u, v] of [[5, 9.4, 3.4, 7.4], [27, 9.4, 28.6, 7.4], [7.4, 19, 5, 18], [24.6, 19, 27, 17.6], [7, 23, 4.6, 23.6], [25, 23.4, 27.4, 24]]) p.line([[x, y], [u, v]], 1, '#c8b080'); for (const [x, y] of [[11, 10], [20, 9], [12, 14], [21, 14], [14, 23], [19, 24], [10, 23]]) { ln(p, '#e0cc9c', [[x, y], [x - 1, y + 3]]); ln(p, '#5f4c30', [[x + 1, y], [x, y + 3]]); }
    for (const x of [13, 18]) ln(p, '#5f4c30', [[x, 7], [16, 9]]); str(p, '#d8c8a0', 2.2, g => { g.moveTo(7.6, 18.6); g.quadraticCurveTo(16, 21, 24.4, 18.6); }, { tex: rope }); p.ellipse(18, 20, 1.8, 1.8, '#d8c8a0', E({ bevel: 1 })); p.limb(18, 21, 18.6, 25.4, 0.8, 0.8, '#d8c8a0', S({ bevel: 1 })); for (const [x, y] of [[12, 12], [20, 12], [14, 16], [18, 15], [11, 21]]) bead(p, x, y);
  } });
  def('penitent.boots', { icon(p) {
    pair(p, (q, dk) => {
      const o = S({ bevel: 2, sheen: 0.6, light: 0.15 - dk * 0.35 }), cut = y => q.rect(-1, y, 13, 1, INK, CLIP); q.blob(BOOT, '#6d4a3c', S({ bevel: 4, dark: dk * 0.4 })); q.rect(0, 0, 10.6, 4.4, RUST, o); cut(4.4); q.rect(0, 9, 10.6, 4, RUST, o); cut(13); q.poly([[13, 15], [17.4, 16.2], [20.4, 20], [20.4, 24], [13, 24]], RUST, o); q.rect(12, 15, 1, 9, INK, CLIP); q.rect(0.4, 21.8, 20, 2.2, '#4c4048', S({ bevel: 1 }));
      for (const y of [2.2, 11]) { q.limb(0.6, y, -1, y - 0.6, 1, 0.6, '#e4d4ac', S({ bevel: 0 })); q.px(3, y - 1, '#e4d4ac', 1, 2); q.px(7, y - 1, '#e4d4ac', 1, 2); } q.px(3, 6, BEAD, 1, 3); q.px(7, 14, BEAD, 1, 2);
    });
    str(p, '#c4b8c0', 1.3, g => { g.ellipse(15, 17.6, 2, 1.5, 0.5, 0, 7); g.moveTo(20.6, 18.6); g.ellipse(18.6, 18.6, 2, 1.5, -0.2, 0, 7); }, { bevel: 0 });
  } });
  def('penitent.belt', { icon(p) {
    const HEMP = '#c0a26e', twist = (x, y, d) => ln(p, '#77603c', [[x - 1.6, y + 1.4 * d], [x + 1.6, y - 1.4 * d]]), knot = (x, y) => { p.px(x - 1, y, '#e0c48c', 4, 3); p.px(x, y - 1, '#e0c48c', 2, 5); p.px(x - 1, y + 2, '#8a6e44', 4, 1); p.px(x, y + 1, '#77603c', 2, 1); };
    back(p, '#77603c'); front(p, HEMP, 4.4, -1, { bevel: 2 }); for (const [x, y] of [[6.4, 9.8], [9, 11.8], [12, 13], [20.6, 13.4], [23.4, 11.8], [26, 9.8]]) twist(x, y, 1);
    for (const [x, y, l] of [[12, 15, 9], [19, 15, 13]]) { p.px(x, y, HEMP, 2, l); for (let i = 1; i < l; i += 2) p.px(x + (i >> 1 & 1), y + i, '#8a6e44'); p.px(x - 1, y + l - 1, '#e0c896', 1, 2); p.px(x + 2, y + l - 1, '#e0c896', 1, 2); } knot(12, 19); knot(19, 18); knot(19, 23); p.ellipse(16, 14.4, 3.2, 2.4, HEMP, E({ bevel: 2, light: 0.3 })); ln(p, '#77603c', [[14.4, 15.4], [17.4, 13.4]]);
    thorn(p, 8.6, 12.4, 6.6, 16.4); thorn(p, 23.6, 12.4, 25.6, 16.4); thorn(p, 6, 8, 3.8, 5.4); thorn(p, 26, 8, 28, 5.4); for (const [x, y] of [[6, 17], [25.4, 17], [3, 4.6], [28, 4.6]]) bead(p, x, y);
  } });
  def('penitent.ring', { icon(p) {
    const w = s => { const a = []; for (let i = 0; i <= 24; i++) { const g = i / 24 * 6.283 + s, r = 8 + 1.4 * Math.sin(g * 5 + s * 2); a.push([16 + r * Math.cos(g), 16.4 + r * Math.sin(g)]); } return a; };
    for (let i = 0; i < 9; i++) { const g = i / 9 * 6.283 + 0.4, c = Math.cos(g), s = Math.sin(g), t = i % 2 ? 0.5 : -0.5, x = 16 + 11.6 * Math.cos(g + t * 0.4), y = 16.4 + 11.4 * Math.sin(g + t * 0.4); thorn(p, 16 + 8 * c, 16.4 + 8 * s, x, y); if (i % 3 === 0) p.px(x - 0.5, y - 0.5, BEAD, 1, 1); } for (let i = 0; i < 5; i++) { const g = i / 5 * 6.283 + 0.9; thorn(p, 16 + 7 * Math.cos(g), 16.4 + 7 * Math.sin(g), 16 + 4 * Math.cos(g + 0.3), 16.4 + 4 * Math.sin(g + 0.3)); }
    p.tube(w(0), 1.3, 1.3, '#6e5442', S({ bevel: 1 })); p.tube(w(PI / 2 + 0.4), 2, 2, INK, CLIP); p.tube(w(PI / 2 + 0.4), 1.2, 1.2, '#a08058', S({ bevel: 1, light: 0.15 })); drop(p, BEAD, 16, 27.4, 1.4); p.ellipse(16, 25, 1.4, 1, BEAD, FLAT);
  } });

  /* ---------- harvest home: straw, a poppy, a little green. The mark: an ear of corn that came along ---------- */
  const STRAW = '#ead08a', POPPY = '#dc4630', LEAF = '#7d9a48', ASH = '#c49c66';
  /* an ear of corn: from x,y in the direction r, stalk l long */
  const ear = (p, x, y, r, l) => p.with({ x, y, rot: r }, () => { p.line([[0, 0], [0, -l]], 1, '#b08c48'); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) p.part('#f2c452', g => g.ellipse(s * 1, -l - i * 1.8, 1, 1.4, s * 0.5, 0, 7), S({ bevel: 1, light: s < 0 ? 0.3 : -0.2 })); p.part('#f2c452', g => g.ellipse(0, -l - 5.4, 0.8, 1.4, 0, 0, 7), S({ bevel: 1, light: 0.3 })); });
  const poppy = (p, x, y, r) => { for (const [a, b] of [[-0.5, -0.3], [0.5, -0.4], [-0.4, 0.4], [0.5, 0.4]]) p.ellipse(x + a * r, y + b * r, r * 0.66, r * 0.6, POPPY, S({ bevel: 1, light: a < 0 ? 0.25 : -0.05 })); p.ellipse(x, y, r * 0.34, r * 0.34, INK, FLAT); };
  def('harvesthome.weapon', {
    like: 2, mat: { metal: '#a8b4b8', trim: STRAW, wood: ASH, wrap: POPPY }, fit: [14.4, 0.88, 0.5, 2.8],
    draw(a, hi) {
      a.limb('wood', -13, 0, 24.6, 0, 1.4, 1.25); a.limb('wood', 6.4, 0.4, 8, 3.8, 0.9, 1.2); a.orb('wood', -13, 0, 1.7);
      const tip = [15.6, -19.6], edge = [[19.4, -11.4], [22, -8.4], [21.8, -4], [21.4, 0.6]]; a.blob('metal', [[24.6, 1.2], [27, -3], [27, -8], [23.8, -13], tip, tip, ...edge], { bevel: hi ? 4 : 2 }); a.blob('metal', [[22.6, -4], [22.8, -8], [21.6, -12], tip, tip, ...edge], clip({ light: 0.9 }));
      if (hi) for (const [u, v] of [[21.8, -5], [21.6, -9]]) a.poly('dark', [[u - 0.7, v], [u + 0.7, v + 0.5], [u - 0.7, v + 1]], { bevel: 0 });      // a stone in every field
      a.limb('trim', 20.8, 0, 26, 0, 1.9); for (const u of hi ? [21, 22.4, 23.8, 25.2] : [22, 24.6]) a.line('#a8843e', [[u, -1.8], [u + 0.8, 1.8]], hi ? 0.35 : 0.7);
      a.tube('wrap', [[20.6, 0.8], [18.4, 3], [15.4, 2.6]], 1.2, 0.5); if (hi) a.tube('wrap', [[20.6, 0.8], [20, 4], [17.4, 5.4]], 1.1, 0.4);
      // what it missed the first time
      for (const [u, v, x, y] of hi ? [[25.4, 0.6, 29.4, 4.4], [24.6, 1.4, 26, 6.4], [25.8, -0.4, 31, 1]] : [[22.4, 1.4, 23.8, 4.4]]) { a.line('#b08c48', [[u, v], [x, y]], 0.4); const d = Math.hypot(x - u, y - v), c = (x - u) / d, s = (y - v) / d; for (let i = 0; i < 4; i++) for (const w of i < 3 ? [-1, 1] : [0]) a.orb('#f2c452', x + c * i * 0.9 - s * w * 0.55, y + s * i * 0.9 + c * w * 0.55, hi ? 0.62 : 0.9, { light: w < 0 ? 0.4 : 0 }); }
    }
  });
  def('harvesthome.helm', { icon(p) {
    ear(p, 22, 15, 0.75, 4); p.ellipse(16, 21.4, 12.8, 5.6, '#a8843e', S({ bevel: 1 })); p.ellipse(16, 20.6, 12.8, 5.2, STRAW, S({ bevel: 3, tex: weave })); str(p, '#b8944c', 0.9, g => g.ellipse(16, 20.6, 10, 3.6, 0, 0, 7), CLIP);
    p.blob([[8.6, 19.6], [9.6, 11], [12.6, 7], [16.6, 6], [20.4, 7.6], [22.6, 11.4], [23.4, 19.6], [16, 21.4]], STRAW, S({ bevel: 5, tex: weave })); str(p, '#b8944c', 0.9, g => { g.moveTo(10, 12); g.quadraticCurveTo(16, 14, 22.4, 12); }, CLIP); str(p, POPPY, 2.6, g => { g.moveTo(8.6, 17.6); g.quadraticCurveTo(16, 20.6, 23.4, 17.6); }, { bevel: 1 });
    for (const [x, y, u, v] of [[14, 7, 12.6, 4], [17, 6.6, 18, 3.4], [4, 22, 3, 25], [9, 25.4, 8, 28], [24, 24.6, 26, 27], [28, 21, 29, 23.6]]) p.line([[x, y], [u, v]], 1, '#f2dc9c'); poppy(p, 10.6, 17, 3.2); p.px(13, 14.6, LEAF, 2, 1);
  } });
  def('harvesthome.gloves', { icon(p) {
    p.with({ rot: 0.08, ox: 16, oy: 17 }, () => {
      for (const [x, d] of [[8.8, -0.6], [15.4, 0], [22, 0.6]]) { p.tube([[x, 16], [x + d, 9], [x + 1 + d, 4.6], [x + 4 + d, 4.4], [x + 4.6 + d, 7.6]], 2, 1.2, INK, CLIP); p.tube([[x, 16], [x + d, 9], [x + 1 + d, 4.8], [x + 4 + d, 4.6], [x + 4.4 + d, 8]], 1.3, 0.6, '#b0b8bc', S({ bevel: 1, sheen: 0.8, light: 0.1 })); }
      finger(p, 25.4, 15, 21, 20, 1.9, 2.4, '#94683e'); p.blob([[7.6, 13.6], [16, 12.4], [23.6, 13.4], [23.8, 18.6], [21, 24], [11, 24], [8, 19]], '#94683e', S({ bevel: 4, tex: cloth })); for (const y of [13.4, 16.6]) { str(p, STRAW, 2, g => { g.moveTo(7, y + 0.8); g.lineTo(24.4, y); }, { tex: rope }); } p.ellipse(16, 15.4, 2.2, 1.8, STRAW, E({ bevel: 1 }));
      p.poly([[10.4, 22.6], [21.6, 22.6], [23.6, 28.4], [8.4, 28.4]], LEAF, E({ tex: cloth })); for (const [x, y] of [[10, 28.4], [13, 28.8], [20, 28.8]]) p.line([[x + 1, 22], [x, y]], 1, STRAW);
    }); ear(p, 9.4, 24, -0.9, 0.4);
  } });
  def('harvesthome.belt', { icon(p) {
    back(p, '#8a6a34'); for (const [x, r, l] of [[20.4, 0, 3.4], [23, 0.2, 2.6]]) ear(p, x, 13, r, l); p.with({ x: 0.8, sx: 0.95 }, () => front(p, '#6a4a24', 6.4, 0, FLAT)); for (const dy of [-2.2, 0, 2.2]) front(p, STRAW, 1.5, dy, { bevel: 0, clip: true });
    // tied in a bow, which is more than the bales got
    const TWINE = '#e8702c', loop2 = [[16, 16.6], [11.4, 12.6], [7.6, 13.4], [7.4, 19], [10.6, 20.4]]; for (const l of [[[15.6, 17], [13, 22], [12.4, 27.6]], [[16.4, 17], [19, 21.4], [20, 25.6]]]) { p.line(l, 4, INK, CLIP); p.line(l, 1.9, TWINE); }
    p.mirror(16, () => { p.with({ ox: 12, oy: 16.6, sx: 1.3, sy: 1.3 }, () => p.blob(loop2, INK, CLIP)); p.blob(loop2, TWINE, S({ bevel: 3, light: 0.1 })); p.poly([[14, 16.8], [9.6, 15.4], [9.6, 18]], '#7a2e14', CLIP); }); p.ellipse(16, 16.8, 2.4, 2.3, '#ff9a50', E({ bevel: 1 }));
  } });
  def('harvesthome.boots', { icon(p) {
    pair(p, (q, dk, far) => {
      q.blob([[1.6, 3], [10, 3], [9.4, 11], [11, 14.6], [17, 15.8], [20.6, 19.4], [20.4, 22], [1, 22], [0.6, 13]], '#8a6038', S({ bevel: 4, tex: cloth, dark: dk * 0.5 })); q.rect(0.6, 21.4, 20.4, 2.6, '#4c3a2a', S({ bevel: 1 })); for (const x of [2, 6, 10, 14, 18]) q.px(x, 23, '#c8c0b0', 1, 1); q.poly([[13.4, 15.6], [17.6, 16.4], [20.6, 20], [20.4, 21.6], [14, 21.6]], '#a87a4c', S({ bevel: 2, dark: dk * 0.5 }));
      for (const [x, u, v] of [[2, -0.4, 0], [4, 3, -1.4], [6, 6.4, -0.6], [8, 9.6, -1.4], [9.4, 12, 0.6]]) q.line([[x, 4], [u, v]], 1.2, x % 4 ? STRAW : '#c8a458'); q.rect(0.8, 3.4, 10, 2, LEAF, S({ bevel: 1, dark: dk * 0.5 })); for (const y of [8, 11, 14]) q.line([[6, y], [10.6, y + 0.8]], 1, STRAW, { clip: true });
    }); poppy(p, 7, 13.6, 2.6);
  } });

  /* ---------- the pendulum: mahogany, brass and white enamel. The mark: the dial, five minutes to ---------- */
  const MAHOG = '#8c4630', BRASS2 = '#ecbc54', DIAL = '#f6eedc';
  /* a dial with its hands. h and m: where they point, in turns */
  const dial = (p, x, y, r, h, m, o) => { o = o || {}; p.ellipse(x, y, r + 1.7, r + 1.7, BRASS2, S({ bevel: 2, sheen: 1 })); p.ellipse(x, y, r, r, DIAL, S({ bevel: 1 })); const at = (a, q) => [x + Math.sin(a * 6.283) * q, y - Math.cos(a * 6.283) * q]; for (let i = 0; i < 12; i += r < 5 ? 3 : 1) { const [u, v] = at(i / 12, r * 0.82); dot(p, i % 3 ? '#a8988c' : '#4a3630', Math.round(u - 0.5), Math.round(v - 0.5)); } p.line([[x, y], at(m, r * 0.72)], 1, INK, CLIP); p.line([[x, y], at(h, r * 0.5)], r > 6 ? 1.6 : 1, INK, CLIP); };
  def('pendulum.weapon', {
    like: 5, mat: { metal: BRASS2, trim: '#b8843a', wood: MAHOG, wrap: '#6a2f24', dark: INK, sheen: 0.7 }, fit: [8.6, 0.95, 0.72, -3.4],
    draw(a, hi, frame) {
      const end = 10, r = 5, c = frame === 'hold' ? [5.6, -12.4] : frame === 'swing' ? [21, -3.6] : frame === 'rest' ? [end + 12.6, 0] : [14.4, 8.6], from = frame === 'hold' ? [14.8, -8.6] : frame === 'swing' ? [13.4, 1.6] : frame === 'rest' ? [end + 2, 0] : [16.6, 1.2];
      a.limb('wood', -9, 0, end, 0, 1.5, 1.4); for (const u of [-9, end]) a.limb('metal', u - 0.4, 0, u + 0.6, 0, 1.9); if (hi) for (const u of [5, 6.6, 8]) a.limb('wood', u, -0.4, u, 0.4, 1.7);
      a.tube('trim', frame === 'swing' || frame === 'rest' ? [[end + 0.6, 0], from] : [[end + 0.6, 0], [end + 4.4, frame === 'hold' ? -2 : 0], from], 0.9, 0.9);
      // a rod where others have a chain, and the bob on it
      const d = Math.hypot(c[0] - from[0], c[1] - from[1]), x = (c[0] - from[0]) / d, y = (c[1] - from[1]) / d, P = (s, t) => [c[0] + x * s - y * t, c[1] + y * s + x * t]; a.limb('metal', from[0], from[1], c[0] - x * 2, c[1] - y * 2, 0.8, 0.8); if (hi) for (const s of [-0.9, 0.9]) a.line('trim', [[from[0] - y * s, from[1] + x * s], P(-4, s)], 0.4); a.orb('trim', from[0], from[1], 1.2);
      a.poly('trim', [P(r - 0.4, -1.4), P(r + 2.6, 0), P(r - 0.4, 1.4)]); a.orb('metal', c[0], c[1], r + 0.5); a.orb(DIAL, c[0], c[1], r - 1.2, { bevel: 1 }); if (hi) for (let i = 0; i < 12; i++) { const g = i / 12 * 6.283; a.line(i % 3 ? '#a8988c' : '#4a3630', [[c[0] + Math.cos(g) * 2.9, c[1] + Math.sin(g) * 2.9], [c[0] + Math.cos(g) * 3.4, c[1] + Math.sin(g) * 3.4]], 0.3); }
      a.line('dark', [c, P(-2.9, -1.4)], hi ? 0.4 : 0.8); a.line('dark', [c, P(-2, 0.6)], hi ? 0.6 : 0.8); if (hi) a.orb('trim', c[0], c[1], 0.5);
    }
  });
  const cog = (p, x, y, r, c, w) => p.part(c, g => { const k = 10; for (let i = 0; i < k * 4; i++) { const a = i / (k * 4) * 6.283, q = i % 4 < 2 ? r : r * 0.8; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.moveTo(x + r * w, y); g.arc(x, y, r * w, 0, -6.283, true); }, { bevel: 3, sheen: 0.8 });
  def('pendulum.offhand', {
    like: 5, mat: { metal: BRASS2, trim: '#b8843a', wood: MAHOG, glow: null },
    held: { metal: BRASS2, trim: '#a8743a', face: '#7a3c2a', out: Array.from({ length: 12 }, (_, i) => [59 + 49 * Math.sin(i / 12 * 6.283), 70 - 52 * Math.cos(i / 12 * 6.283)]), back(p) {      // seen from behind it is all works
      p.ellipse(59, 70, 36, 38, '#3a2220', { bevel: 3 }); cog(p, 36, 56, 15, '#c8923e', 0.42); cog(p, 84, 88, 17, BRASS2, 0.4); cog(p, 82, 54, 11, '#b0a8a0', 0.36); cog(p, 38, 92, 11, '#b0a8a0', 0.36); p.ellipse(84, 88, 4, 4, '#cc3a36', { bevel: 2, sheen: 1 }); p.ellipse(36, 56, 3.4, 3.4, '#cc3a36', { bevel: 2, sheen: 1 });
    } },
    icon(p) { p.ellipse(16, 16, 12.8, 12.8, MAHOG, S({ bevel: 3, sheen: 0.4 })); dial(p, 16, 16, 9.2, 0.985, 0.92); for (const [x, y] of [[16, 4.2], [16, 27.8], [4.2, 16], [27.8, 16]]) p.ellipse(x, y, 1.1, 1.1, BRASS2, S({ bevel: 1 })); p.ellipse(16, 16, 1.4, 1.4, BRASS2, S({ bevel: 1 })); dot(p, '#ffffff', 10, 11, 2, 1); }
  });
  def('pendulum.helm', { icon(p) {
    p.poly([[6.6, 12], [25.4, 12], [25.4, 28.6], [6.6, 28.6]], MAHOG, S({ bevel: 3, sheen: 0.4 })); p.mirror(16, () => { p.part(MAHOG, g => { g.moveTo(4, 13); g.lineTo(4.6, 10); g.quadraticCurveTo(9, 9.6, 11, 5.6); g.quadraticCurveTo(14, 4.4, 14, 7.4); g.quadraticCurveTo(13.6, 9, 14.6, 11); g.lineTo(16, 13); }, E({ bevel: 2, light: 0.15 })); p.rect(6.4, 14, 2, 13, BRASS2, S({ bevel: 1, sheen: 0.8 })); p.ellipse(12.6, 7, 1, 1, BRASS2, FLAT); }); p.rect(4, 12, 24, 1.6, BRASS2, S({ bevel: 1 })); p.rect(5, 27, 22, 1.8, '#5e2c22', S({ bevel: 1 }));
    p.limb(16, 10, 16, 6, 1, 0.8, BRASS2, S({ bevel: 1 })); p.ellipse(16, 5.4, 1.9, 1.9, BRASS2, S({ bevel: 1, sheen: 1 }));
    // twenty past eight, and he looks it
    dial(p, 16, 20.4, 5.6, 0.68, 0.32); for (const x of [13, 18]) p.rect(x, 17, 1.4, 2, INK, FLAT);
  } });
  def('pendulum.gloves', { icon(p) {
    p.with({ rot: 0.04, ox: 16, oy: 17 }, () => {
      for (const [x, y, u] of [[21.8, 9.4, 21], [25.6, 14.6, 21]]) finger(p, x, y, u, x > 24 ? 20 : 17, 1.8, 2.1, BRASS2, { sheen: 0.8 }); p.limb(6.6, 12.4, 10, 17, 1.8, 2, BRASS2, S({ bevel: 2, sheen: 0.8 }));
      p.poly([[7.4, 12.8], [16, 11.4], [23.4, 12.8], [24, 18.4], [21, 23.8], [11, 23.8], [8, 19]], BRASS2, S({ bevel: 4, sheen: 0.7 }));
      // two of the fingers are the hands
      const hand2 = (x, y, a, l) => p.with({ x, y, rot: a }, () => { p.part('#98a4d8', g => { g.rect(-1, -l, 2, l); g.moveTo(0, -l - 5); g.lineTo(2.8, -l - 1); g.lineTo(0, -l + 1.4); g.lineTo(-2.8, -l - 1); g.closePath(); }, S({ bevel: 1, sheen: 1, light: 0.15 })); }); hand2(12.6, 14, -0.12, 5.4); hand2(17.4, 14, 0.12, 3.2);
      dial(p, 15.8, 17.4, 3.8, 0.99, 0.9); p.poly([[10.4, 23], [21.6, 23], [23.6, 28.4], [8.4, 28.4]], MAHOG, E({ sheen: 0.4 })); p.rect(8, 26.6, 16, 1.4, BRASS2, CLIP);
    });
  } });
  def('pendulum.boots', { icon(p) {
    pair(p, (q, dk, far) => {
      const o = S({ bevel: 3, sheen: 1, dark: dk * 0.4 }); q.blob([[1, 14], [10, 14], [17, 16.4], [20.6, 20], [20.4, 23.6], [0.6, 23.6]], MAHOG, S({ bevel: 3, sheen: 0.5, dark: dk * 0.5 })); q.rect(0.6, 21.8, 20, 2.2, '#a8743a', S({ bevel: 1, dark: dk * 0.5 }));
      q.rect(0, 2, 10.8, 13, BRASS2, o); for (const y of [4.4, 12.6]) q.line([[0, y], [11, y]], 1, '#9a6a2c', { clip: true }); q.ellipse(5.4, 2, 5.4, 1.4, '#f8dc94', S({ bevel: 0, dark: dk * 0.4 })); str(q, '#b8b0a8', 1.4, g => g.ellipse(5.4, 0.8, 1.9, 1.7, 0, 0, 7), { dark: dk * 0.4 }); if (!far) dial(q, 5.4, 8.6, 2.6, 0.99, 0.75);
    }, { gap: [[-0.4, 2], [10.8, 2], [11, 14], [17, 16.4], [20.6, 20], [20.4, 23.6], [0.6, 23.6]] });
  } });

  /* ---------- the long shot: racing cerise and cream. The mark: the pips of a die ---------- */
  const SILK = '#cf3c70', CREAM = '#f4e6c8', TAN = '#7a4c3a';
  def('longshot.weapon', {
    like: 1, mat: { metal: CREAM, trim: '#d8ac50', wood: SILK, wrap: CREAM, dark: '#451428' }, fit: [8.6, 0.92, 0.9, 0],
    draw(a, hi, frame) {
      const shot = frame === 'swing', bow = 14.6, w = 10.4, nock = shot ? 11 : 6.4;
      for (const s of [-1, 1]) { a.tube('metal', [[bow, 0], [bow + 1.6, s * w * 0.4], [bow + 0.4, s * w * 0.75], [bow - 4.6, s * w]], 1.9, 1); a.orb('wood', bow - 4.6, s * w, 1.3); for (const [k, u] of hi ? [[0.32, 1.1], [0.5, 1.2], [0.68, 0.6]] : [[0.42, 1]]) a.orb('wood', bow + u, s * w * k, hi ? 0.55 : 0.8, { bevel: 0 }); }
      a.line('#fff6e0', [[bow - 4.6, -w], [nock, 0], [bow - 4.6, w]], hi ? 0.35 : 0.6); a.poly('wood', [[-9, -1.8], [-6, -2.4], [0, -1.8], [10, -1.8], [17, -1.5], [17.6, 0], [17, 1.5], [10, 1.8], [0, 1.8], [-6, 2.4], [-9, 1.8]], { bevel: hi ? 4 : 2 }); a.poly('dark', [[3, -0.5], [17, -0.4], [17, 0.4], [3, 0.5]], clip()); a.limb('trim', bow, -2.2, bow, 2.2, 1.2); a.ring('trim', 18.6, 0, 1.7, 0.8);
      if (!shot) { a.limb('#c89a60', nock, 0, 20, 0, 0.7, 0.7, { bevel: 1, light: 0.2 }); for (const s of [-1, 1]) a.poly('metal', [[nock + 0.4, 0], [nock - 0.8, s * 1.8], [nock + 2.6, s * 1.6], [nock + 3.6, 0]], { bevel: 1 }); a.poly('#d4dce4', [[19.4, -1.6], [24.4, 0], [19.4, 1.6]], { bevel: 1, light: 0.3 }); }
      // the slip, so there is no argument later
      if (hi) { a.line('trim', [[3, 1.6], [2.4, 3]], 0.35); a.poly('metal', [[3.4, 2.8], [0.6, 3.4], [2.2, 8.4], [5.2, 7.6]], { bevel: 1 }); for (const k of [0, 1.2, 2.4]) a.line('wood', [[2 + k * 0.4, 4.2 + k], [3.8 + k * 0.3, 3.8 + k]], 0.3, { clip: true }); } else a.poly('metal', [[4, 2.2], [0.4, 2.8], [1.6, 6.6], [5.4, 6]], { bevel: 0 });
    }
  });
  def('longshot.helm', { icon(p) {
    p.blob([[8, 13], [24, 13], [25, 21], [22, 28], [10, 28], [7, 21]], TAN, S({ bevel: 4, tex: cloth })); p.blob([[5.4, 14], [7, 7.6], [11.6, 4], [16, 3.4], [20.4, 4], [25, 7.6], [26.6, 14], [16, 16]], SILK, S({ bevel: 5, sheen: 0.6 })); p.part(CREAM, g => { g.moveTo(16, 3); g.quadraticCurveTo(21, 6, 21.6, 16); g.lineTo(28, 16); g.lineTo(26, 4); g.closePath(); g.moveTo(16, 3); g.quadraticCurveTo(11, 6, 10.4, 16); g.lineTo(16, 16); g.closePath(); }, S({ clip: true, bevel: 1 })); p.ellipse(16, 4, 1.7, 1.2, SILK, S({ bevel: 1 }));
    p.part(SILK, g => { g.moveTo(4, 14.6); g.quadraticCurveTo(16, 10.4, 28, 14.6); g.quadraticCurveTo(16, 18, 4, 14.6); }, E({ bevel: 1, dark: 0.1 }));
    ln(p, INK, [[9.4, 20], [12, 21.4], [14.6, 20]], 1.4); ln(p, '#4a2c24', [[9.4, 23], [14, 22.6]]); ln(p, '#4a2c24', [[9.6, 18], [13.4, 18.8]]);
    // this one he trusts
    p.ellipse(21, 20.4, 5, 5, '#d8ac50', E({ bevel: 2, sheen: 1 })); p.ellipse(21, 20.4, 3.2, 3.2, '#f8f0dc', FLAT); str(p, SILK, 0.9, g => g.ellipse(21, 20.4, 2, 2, 0, 0, 7), FLAT); p.px(20.5, 19.9, INK, 1, 1); p.rect(12, 25, 8, 1.4, '#4a2c24', CLIP);
  } });
  def('longshot.boots', { icon(p) {
    const star = (q, x, y) => { q.tube([[2, 17], [-1, 18.6]], 1, 0.9, '#d8ac50', S({ bevel: 1 })); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; q.limb(x, y, x + Math.cos(a) * 3, y + Math.sin(a) * 3, 0.9, 0.4, '#f0d080', S({ bevel: 0 })); } q.px(x - 0.5, y - 0.5, SILK, 1, 1); };
    const b = (q, dk) => { q.blob([[1, 0], [9.4, 0], [9, 10], [10.6, 14.6], [16, 17], [19, 20.4], [19, 23], [8, 23], [7, 21], [6, 23], [1.6, 23], [1, 13]], TAN, S({ bevel: 4, sheen: 0.7, dark: dk * 0.5, light: 0.15 })); q.rect(0.6, -0.4, 9.4, 6.6, SILK, S({ bevel: 2, dark: dk * 0.5 })); q.rect(0.6, 5, 9.4, 1.4, CREAM, S({ bevel: 0, dark: dk * 0.5 })); for (const [x, y] of [[2.6, 1.4], [5, 2.6], [7.4, 3.8]]) q.px(x, y - 0.4, CREAM, 1, 1); star(q, -1.4, 19); };
    // the other one has already left
    p.with({ x: 12.6, y: 3.6, sx: 0.8, sy: 0.8, rot: 0.16 }, () => b(p, 0.5)); p.with({ x: 7.6, y: 7.4, sx: 0.88, sy: 0.88 }, () => { p.with({ x: 1.4, y: -1.2 }, () => p.blob([[1, 0], [9.4, 0], [9, 10], [10.6, 14.6], [16, 17], [19, 20.4], [19, 23], [1.6, 23], [1, 13]], INK, CLIP)); b(p, 0); }); for (const [x, y, w] of [[3, 10.6, 3], [3.4, 14.4, 2]]) p.px(x, y, CREAM, w, 1);
  } });
  def('longshot.amulet', { icon(p) {
    loop(p, SILK, 11, 1.5, { tex: rope, light: 0.15 }, 3); p.mirror(16, () => { p.limb(14, 15, 12.4, 9.8, 1.7, 1.4, CREAM, E({ bevel: 1 })); p.line([[13.8, 14], [12.8, 10.6]], 1, '#e8a0a8', { clip: true }); }); p.rect(14.6, 10.4, 3, 1.8, '#d8ac50', S({ bevel: 1 }));
    p.blob([[12, 20], [20, 20], [21.6, 24], [19.6, 27.4], [12.4, 27.4], [10.4, 24]], CREAM, S({ bevel: 4 })); p.ellipse(16, 16.8, 4.6, 3.9, CREAM, E({ bevel: 3 })); p.px(13, 16, INK, 2, 1); p.px(18, 15, INK, 1, 1); p.px(17, 16, INK, 1, 1); p.px(19, 16, INK, 1, 1); p.px(18, 17, INK, 1, 1); p.px(15.6, 18, SILK, 1, 1);
    p.poly([[13, 20.4], [16, 21.4], [19, 20.4], [19, 22.6], [16, 21.6], [13, 22.6]], SILK, FLAT); p.ellipse(9.6, 22.6, 1.8, 1.4, CREAM, E({ bevel: 1 })); p.ellipse(22.4, 22.6, 1.8, 1.4, CREAM, E({ bevel: 1 })); p.ellipse(12, 27.6, 2.6, 1.5, CREAM, E({ bevel: 1 }));      // three out of four
    p.rect(18.4, 26, 1.8, 2.6, '#a8703c', S({ bevel: 1 })); ln(p, SILK, [[17.6, 25.6], [21, 25.6]]); 
  } });
  def('longshot.ring', { icon(p) {
    hoop(p, '#d8ac50', 16, 21.4, 6, 3.2, { sheen: 0.8 }); p.part(SILK, g => { g.moveTo(3.6, 11); g.quadraticCurveTo(16, -4.6, 28.4, 11); g.quadraticCurveTo(16, 23.4, 3.6, 11); }, S({ bevel: 2 })); p.part('#fbf4e4', g => { g.moveTo(6, 11); g.quadraticCurveTo(16, 0.6, 26, 11); g.quadraticCurveTo(16, 19, 6, 11); }, S({ bevel: 2 }));
    p.ellipse(16, 10.6, 4, 4, '#d8ac50', S({ bevel: 1 })); p.ellipse(16, 10.6, 2.7, 2.7, '#5a2036', FLAT); p.px(15, 8.6, '#ffffff', 1, 2); for (const [x, y, w, h] of [[15.5, 4, 1, 3], [15.5, 14, 1, 3], [9, 10, 3, 1], [20, 10, 3, 1]]) p.px(x, y, SILK, w, h); p.mirror(16, () => p.px(10, 23, CREAM, 1, 1));
  } });

  /* ---------- the last lesson: blackboard green, ruler yellow. The mark: chalk, on everything ---------- */
  const BOARD = '#3c7a60', CHALK = '#f4f6ec', RULER = '#dcac58';
  const tally = (p, x, y, c, s) => { s = s || 1; for (let i = 0; i < 4; i++) p.px(x + i * 2 * s, y, c || CHALK, 1, 4); p.line([[x - 1, y + 3.4], [x + 7 * s + 1, y + 0.6]], 1, c || CHALK, { clip: true }); };
  def('lastlesson.weapon', {
    like: 1, mat: { metal: CHALK, trim: '#c8d0c8', wood: RULER, wrap: BOARD, flame: '#e4ffe8' }, fit: lay(-8, 20.6, 1, 32),
    draw(a, hi) {
      a.limb('wrap', -6.4, 0, 2.4, 0, 1.5, 1.4); if (hi) for (let u = -6; u < 2.4; u += 1.5) a.line('dark', [[u, -1.4], [u + 0.8, 1.4]], 0.3); a.orb('trim', -7.4, 0, 1.6); a.limb('trim', 3, -1.4, 3, 1.4, 0.9);
      a.poly('wood', [[3.6, -1.6], [14, -1.2], [14, 1.2], [3.6, 1.6]], { bevel: hi ? 3 : 1 }); for (let u = 5; u < 14; u += hi ? 0.9 : 2.4) a.line('#5a3c20', [[u, -1.5], [u, Math.round(u / 0.9) % 3 && hi ? -0.7 : 0]], hi ? 0.25 : 0.7, { clip: true });      // twelve inches of it
      a.limb('trim', 14, 0, 15.6, 0, 1.4, 1.3); a.limb('metal', 16, 0, 19, 0, 1.15, 1, { light: 0.2 }); a.glow(19.6, 0, hi ? 0.7 : 0.9, hi ? 9 : 5, '#e4ffe8'); if (hi) for (const [u, v, r] of [[21.6, 1.6, 0.3], [22.4, -1.4, 0.25], [20.4, 3, 0.25], [18.4, 2.6, 0.2]]) a.glow(u, v, r, 0, CHALK);
    }
  });
  def('lastlesson.offhand', { mat: { metal: RULER, trim: '#a87a34' }, held: { cover: BOARD, ink: '#c8ffd8' }, icon(p) {
    p.poly([[8, 5], [27, 5], [28.4, 7], [28.4, 28], [8, 28]], '#e8e2c8', S({ bevel: 1, tex: (x, y) => (x % 2 ? 0.4 : -0.7) })); p.rect(4, 3.6, 22.4, 24, RULER, S({ bevel: 2 })); p.rect(7, 6.4, 16.6, 18.4, BOARD, S({ bevel: 1, tex: cloth, dark: 0.15 })); p.rect(4, 3.6, 1.8, 24, '#a87a34', S({ bevel: 1 }));
    // nobody, nobody, nobody, one
    tally(p, 9, 8.4); tally(p, 9, 14.4); for (const x of [18.4]) { p.line([[x, 9], [x + 3, 12]], 1.2, '#f08070', { clip: true }); p.line([[x + 3, 9], [x, 12]], 1.2, '#f08070', { clip: true }); p.line([[x, 15], [x + 3, 18]], 1.2, '#f08070', { clip: true }); p.line([[x + 3, 15], [x, 18]], 1.2, '#f08070', { clip: true }); } p.line([[9, 21.6], [11, 23], [14.6, 19.8]], 1.3, CHALK, { clip: true }); ln(p, '#7fae98', [[16.4, 22], [22, 21.6]]);
    p.limb(19, 26, 26.4, 21, 1.1, 1.1, CHALK, E({ bevel: 1 }));
  } });
  def('lastlesson.helm', { icon(p) {
    p.poly([[8, 14], [24, 14], [25, 22], [21, 27], [16, 28.4], [11, 27], [7, 22]], '#2c5c48', S({ bevel: 4 })); p.ellipse(16, 25.6, 6.4, 2.8, INK, S({ bevel: 0 })); p.poly([[3, 12], [16, 19.4], [29, 12], [29, 13.8], [16, 21.4], [3, 13.8]], '#255040', S({ bevel: 1 })); p.poly([[16, 4], [29, 12], [16, 20], [3, 12]], BOARD, S({ bevel: 2, light: 0.1 })); str(p, RULER, 0.9, g => { g.moveTo(3.6, 12.6); g.lineTo(16, 20); g.lineTo(28.4, 12.6); }, FLAT);
    p.line([[9, 11], [13, 9]], 1.1, CHALK, { clip: true }); p.line([[11, 13], [15, 10.6]], 1.1, CHALK, { clip: true }); p.line([[13.4, 14.8], [16, 13.2]], 1.1, '#a8ccb8', { clip: true });      // he wrote it on his hat
    str(p, RULER, 1.3, g => { g.moveTo(18, 11.6); g.quadraticCurveTo(24, 11.6, 26, 14); g.lineTo(26, 21); }, { bevel: 1 }); p.ellipse(18, 11.4, 1.5, 1.2, RULER, S({ bevel: 1 })); p.poly([[25, 20.6], [27.2, 20.6], [28.4, 28], [23.8, 28]], RULER, S({ bevel: 1, tex: x => (x % 2 ? 0.5 : -0.9) })); p.rect(24.8, 20, 2.6, 1.6, CHALK, FLAT);
  } });
  def('lastlesson.gloves', { icon(p) {
    // a fist, a stick of chalk, and twenty years of the stuff
    p.limb(15, 12, 21.6, 5, 1.8, 1.7, CHALK, S({ bevel: 2, light: 0.2 })); for (const [x, y] of [[25, 4], [26, 8], [23.4, 9.6], [18, 3.6], [27, 12]]) p.px(x, y, '#c8dccc', 1, 1);
    p.blob([[8.6, 12], [12, 9.8], [18, 10.6], [22, 13], [22, 20], [10, 21], [8, 17]], SKIN, S({ bevel: 3 })); for (const y of [13.4, 16.6, 19.6]) finger(p, 21.4, y, 15, y + 0.2, 1.5, 1.5, SKIN, { light: 0.1 }); p.limb(9.6, 15.4, 15.8, 10.4, 2.8, 2.6, INK, CLIP); p.limb(9.6, 15.6, 15.6, 10.6, 1.9, 1.7, SKIN, S({ bevel: 2, light: 0.2 })); for (const [x, y] of [[16, 10], [21, 13], [21, 17]]) p.px(x, y, CHALK, 2, 1);
    p.poly([[8.6, 20.6], [22.4, 20.6], [25.4, 28.6], [5.6, 28.6]], BOARD, E({ tex: cloth })); p.rect(7.4, 20, 16.2, 2.8, CHALK, E({ bevel: 1, tex: rough })); for (const [x, y, r] of [[10, 25.4, 1.5], [17, 26, 1.9], [21.6, 25, 1.1]]) p.ellipse(x, y, r, r * 0.8, '#c4dccc', S({ clip: true, bevel: 0, alpha: 0.7, tex: rough })); for (const x of [8, 23]) p.px(x, 27, RULER, 1, 1);
  } });
  def('lastlesson.ring', { icon(p) {
    // a hundred lines, bound and worn: the band is the wire of the exercise book
    hoop(p, BOARD, 16, 20.4, 6.8, 3, { sheen: 0.7, light: 0.15 }); for (let i = 0; i < 9; i++) { const a = i * 0.7 - 0.2, c = Math.cos(a), d = Math.sin(a); p.line([[16 + c * 5.4, 20.4 + d * 5.2], [16 + Math.cos(a + 0.2) * 8.2, 20.4 + Math.sin(a + 0.2) * 7.9]], 1, RULER, CLIP); }
    p.poly([[8.4, 4.8], [23.6, 4.8], [23.6, 14.6], [8.4, 14.6]], RULER, E({ bevel: 1 })); p.poly([[9.6, 6], [22.6, 6], [22.6, 13.6], [9.6, 13.6]], '#fbf8ea', S({ bevel: 1 })); for (let x = 10; x < 23; x += 3) p.px(x, 4, '#b8c4c8', 1, 3);
    for (const x of [11, 13, 15, 17]) p.px(x, 8, BOARD, 1, 4); ln(p, '#e0604c', [[10.4, 11.8], [18.6, 8.2]]); p.px(20, 8, BOARD, 1, 4);
  } });

  /* ---------- evening mass: old ivory, gold, and wax over both. The mark: a small flame ---------- */
  const IVORY = '#efe4ca', AURUM = '#e6b650', DUSK = '#6c5496', FLAME = '#ffc45a';
  const lit = (p, x, y, s) => { s = s || 1; p.glow(x, y, 0.5 * s, '#ff9a3c', 4 * s); p.glowPath(FLAME, g => { g.moveTo(x, y - 3 * s); g.quadraticCurveTo(x + 1.9 * s, y, x, y + 1.4 * s); g.quadraticCurveTo(x - 1.9 * s, y, x, y - 3 * s); }); p.glowPath('#fff6d8', g => g.rect(x - 0.5, y - 0.6 * s, 1, 1.4 * s)); };
  const candle = (p, x, y, h, w, c) => { p.rect(x - w / 2, y - h, w, h, c || IVORY, S({ bevel: 1, light: 0.15 })); };
  def('eveningmass.weapon', {
    like: 5, mat: { metal: AURUM, trim: '#b8852f', wood: IVORY, wrap: DUSK, dark: '#3a2440', flame: '#ffb84a', sheen: 0.7 }, fit: [12.4, 0.92, 0.5, 3.6, -1],
    draw(a, hi, frame) {
      const hook = [23, -5.4], down = frame === 'hold' ? [-0.917, -0.4] : frame === 'swing' ? [-0.1, -0.995] : frame === 'rest' ? [-1, 0] : [-0.71, -0.71], L = frame === 'icon' ? 9 : 9.6, P = (x, y) => [hook[0] + down[0] * x + down[1] * y, hook[1] + down[1] * x - down[0] * y], poly = (c, q, o) => a.poly(c, q.map(e => P(e[0], e[1])), o), line = (c, q, w) => a.line(c, q.map(e => P(e[0], e[1])), w), glow = (x, y, r, h, c) => a.glow(...P(x, y), r, h, c), orb = (c, x, y, r, o) => a.orb(c, ...P(x, y), r, o);
      a.limb('wood', -13, 0, 18, 0, 1.4, 1.3); a.limb('metal', -13, 0, -11.6, 0, 1.8); if (hi) for (const [u, v, l] of [[14, 1, 2.6], [12, -1, 1.8]]) a.limb('wood', u, v, u - l, v * 1.1, 0.6, 0.8, { light: 0.2 }); a.tube('metal', [[17, 0], [22, 0.6], [25.4, -2.2], hook], 1.4, 0.8); a.limb('trim', 16, 0, 18, 0, 1.7);
      if (hi && frame !== 'rest') { const up = frame === 'swing' ? [[L - 6, 0], [L - 3, 6], [L + 3, 10], [L + 1, 15]] : [[L - 6, 1], [L - 10, 6], [L - 14, 3], [L - 20, 6]], q = up.map(e => a.map(...P(e[0], e[1]))), g = a.p.g; a.p.lit = true; for (const [w, al] of [[5, 0.12], [2.6, 0.2]]) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = al; g.strokeStyle = '#f0e6d8'; g.lineCap = 'round'; g.lineWidth = w * 1.7; g.beginPath(); g.moveTo(...q[0]); g.bezierCurveTo(...q[1], ...q[2], ...q[3]); g.stroke(); g.restore(); } }
      for (const y of hi ? [-1, 0, 1] : [-1, 1]) line('metal', [[0, 0], [L - 3, y * 4]], hi ? 0.4 : 0.6);
      // a chapel, and somebody is in
      poly('wood', [[L - 2.4, -3.8], [L - 2.4, 3.8], [L + 4.4, 3.8], [L + 4.4, -3.8]]); poly('metal', [[L - 7, 0], [L - 1.4, 5.2], [L - 0.8, 4.4], [L - 0.8, -4.4], [L - 1.4, -5.2]]); poly('metal', [[L + 3.8, -4.8], [L + 3.8, 4.8], [L + 5.8, 4.4], [L + 5.8, -4.4]]);
      if (hi) { line('trim', [[L - 5, -1.8], [L - 5, 1.8]], 0.35); line('trim', [[L - 3, -3.4], [L - 3, 3.4]], 0.35); line('metal', [[L - 9, 0], [L - 6.6, 0]], 0.5); line('metal', [[L - 8.2, -0.8], [L - 8.2, 0.8]], 0.5); }
      for (const y of hi ? [-2.2, 0, 2.2] : [-1.8, 1.8]) { a.limb('dark', ...P(L + 0.8, y), ...P(L + 2.8, y), 0.75, 0.75, { bevel: 0 }); if (hi) glow(L + 2, y, 0.5, 6, '#ffb84a'); else glow(L + 2, y, 0.7, 3, '#ffb84a'); }
    }
  });
  def('eveningmass.offhand', { like: 5, object: (p, hi) => p.with({ sx: hi ? 1 : 0.95, sy: hi ? 1 : 0.95, y: hi ? 0 : -0.8 }, () => row(p, hi)), icon(p) {
    // the same three, drawn for a small window
    const one = (x, y, c, k) => { const w = k ? 5.2 : 4.2; p.blob([[x, y + 5], [x + w - 1, y + 7], [x + w, 26], [x - w, 26], [x - w + 1, y + 7]], c, E({ bevel: 3, dither: 0.3 })); p.ellipse(x, y, k ? 5 : 4.4, k ? 5 : 4.4, '#c88c2c', E({ bevel: 1, sheen: 0.6, dither: 0 })); p.ellipse(x, y + 0.5, 3.1, 3.6, c, FLAT); p.px(x - 2, y - 1, '#eebc98', 4, 4); p.px(x - 2, y, '#4a2c34'); p.px(x + 1, y, '#4a2c34'); p.px(x - 1, y + 9, '#eebc98', 2, 3); };
    one(6, 11, '#c4b496', 0); one(26, 11, '#c4b496', 0); one(16, 8, IVORY, 1); p.poly([[2.6, 24], [29.4, 24], [28.6, 28.6], [3.4, 28.6]], '#8a5a3c', E({ bevel: 1 })); p.rect(2, 23.4, 28, 2, '#b88254', S({ bevel: 0, light: 0.2 }));
    for (const x of [11, 21]) { p.px(x - 1, 20, '#fff6e0', 2, 4); lit(p, x, 18.4, 0.7); }
  } });
  function row(p, hi) {
    const o = (b, x) => Object.assign({ bevel: hi ? b * 1.7 : b, edge: hi }, x), ink = '#6a5a5c';
    const one = (x, y, s, dk) => p.with({ x, y, sx: s, sy: s }, () => {
      if (!hi) { p.ellipse(0, -11, 6.8, 6.8, INK, CLIP); p.blob([[0, -8], [6, -5], [6.4, 1], [7.6, 7], [7.6, 11], [-7.6, 11], [-7.6, 7], [-6.4, 1], [-6, -5]], INK, CLIP); }
      p.ellipse(0, -11, 5.6, 5.6, AURUM, o(2, { sheen: 0.8, dark: dk })); p.ellipse(0, -11, 4.2, 4.2, '#c08a34', FLAT); p.blob([[0, -8], [4.6, -5], [5, 1], [6.4, 7], [6.4, 11], [-6.4, 11], [-6.4, 7], [-5, 1], [-4.6, -5]], IVORY, o(4, { dark: dk })); p.blob([[0, -15], [3.8, -13], [4, -8.4], [0, -6.4], [-4, -8.4], [-3.8, -13]], IVORY, o(3, { dark: dk, light: 0.1 })); p.ellipse(0, -10.4, 2.3, 2.9, '#e0b898', { bevel: hi ? 2 : 1, edge: false, dark: dk });
      p.line([[-1.7, -10.6], [-0.7, -10.6]], hi ? 0.8 : 1, ink); p.line([[0.7, -10.6], [1.7, -10.6]], hi ? 0.8 : 1, ink); p.mirror(0, () => p.limb(4, -3, 1, -0.4, 1.7, 1.3, IVORY, o(2, { dark: dk, light: 0.1 }))); p.poly([[-1.3, 0], [0, -4.6], [1.3, 0]], '#e0b898', { bevel: hi ? 2 : 0, edge: false }); if (hi) for (const s of [-1, 1]) p.line([[s * 2.4, 2], [s * 3, 9]], 0.9, '#a8987e');
    });
    // the ones who came early
    one(-8.4, -0.4, hi ? 0.86 : 0.9, 0.3); one(8.4, -0.4, hi ? 0.86 : 0.9, 0.3); one(0, 2.4, 1.02, 0); p.poly([[-14, 9], [14, 9], [14, hi ? 14 : 11.8], [-14, hi ? 14 : 11.8]], '#8a5a3c', o(2)); p.poly([[-14.6, 7.6], [14.6, 7.6], [14.6, 9.8], [-14.6, 9.8]], '#a8744c', o(1, { light: 0.2 })); if (hi) for (const x of [-9, 0, 9]) p.line([[x, 10.4], [x, 13.4]], 0.8, '#5a3626');
    for (const x of [-12, 12]) { p.rect(x - 1.1, 3, 2.2, 5, '#fff6e0', o(1)); if (hi) p.glow(x, 1.2, 1, FLAME, 7); else lit(p, x, 1.6, 0.8); }
  }
  def('eveningmass.helm', { icon(p) {
    // a square cap with three ridges, and a tuft that has seen the candle
    p.ellipse(16, 25, 9, 3, INK, FLAT); p.poly([[8, 13], [24, 13], [25, 17], [7, 17]], '#6e6054', FLAT); p.poly([[5, 16], [27, 16], [25, 25], [16, 26.6], [7, 25]], IVORY, S({ bevel: 3, dither: 0.3 })); p.poly([[19.4, 16], [27, 16], [25, 25], [18.6, 27]], IVORY, S({ bevel: 0, dark: 0.45, clip: true, dither: 0 }));
    const ridge = (a, b, y, l) => p.part(IVORY, g => { g.moveTo(a, 19); g.lineTo(a - 0.4, y + 3); g.quadraticCurveTo(a, y, (a + b) / 2, y); g.quadraticCurveTo(b, y, b + 0.4, y + 3); g.lineTo(b, 19); g.closePath(); }, S({ bevel: 2, light: l, dither: 0.3 })); ridge(5, 10.4, 8, 0.15); ridge(21.6, 27, 8, -0.4); ridge(13, 19, 10, 0.1); for (const [x, c] of [[11, '#a8987e'], [20, '#7c6e60']]) p.px(x, 15, c, 1, 6);
    p.poly([[5.6, 20.8], [16, 22.8], [26.4, 20.8], [25.4, 25], [16, 27], [6.6, 25]], AURUM, S({ bevel: 1, sheen: 0.8, clip: true })); p.poly([[8, 25], [16, 26.6], [24, 25], [22, 27.6], [10, 27.6]], INK, FLAT); p.ellipse(16, 9.4, 3, 2.2, DUSK, E({ bevel: 1, light: 0.35 })); lit(p, 16, 6, 1); p.limb(8, 12.4, 8, 16.4, 0.9, 1.1, '#ffffff', S({ bevel: 0 }));
  } });
  def('eveningmass.chest', { icon(p) {
    p.poly([[9, 18], [23, 18], [24.4, 28.6], [7.6, 28.6]], '#d8ccb4', S({ tex: cloth })); p.rect(7, 26.4, 18, 1.4, AURUM, CLIP); for (const x of [12, 20]) ln(p, '#a8987e', [[x, 24], [x, 28]]); p.mirror(16, () => p.poly([[8, 10], [3.6, 21.4], [9.6, 23.6], [11, 16]], DUSK, S({ bevel: 2 })));
    p.part(IVORY, g => { g.moveTo(11, 4.4); g.lineTo(6.6, 7.4); g.lineTo(3.2, 19); g.quadraticCurveTo(6, 21.4, 9.6, 21.6); g.lineTo(16, 25.4); g.lineTo(22.4, 21.6); g.quadraticCurveTo(26, 21.4, 28.8, 19); g.lineTo(25.4, 7.4); g.lineTo(21, 4.4); }, E({ bevel: 4, tex: cloth })); str(p, AURUM, 1.2, g => { g.moveTo(4.2, 18.4); g.quadraticCurveTo(6.4, 20.4, 9.8, 20.4); g.lineTo(16, 24); g.lineTo(22.2, 20.4); g.quadraticCurveTo(25.6, 20.4, 27.8, 18.4); }, CLIP);
    p.rect(14.2, 6, 3.8, 18.4, AURUM, S({ bevel: 1, sheen: 0.8, clip: true })); p.rect(9.4, 11.6, 13.4, 3.4, AURUM, S({ bevel: 1, sheen: 0.8, clip: true })); p.ellipse(16.1, 13.3, 1.7, 1.7, DUSK, E({ bevel: 1, light: 0.35 })); p.poly([[12, 3.6], [20, 3.6], [16, 8.6]], INK, FLAT); p.mirror(16, () => p.line([[12, 4.4], [16, 9.2]], 1.4, AURUM));
    p.rect(20.4, 15.8, 4, 3.8, '#c8a878', E({ bevel: 1 })); for (const [x, y] of [[19.4, 17], [24.6, 17.6], [22, 20]]) dot(p, '#6a4a5a', x, y); for (const [x, l] of [[7.8, 3], [10, 1.6]]) p.limb(x, 12, x, 12 + l, 0.9, 1.1, '#ffffff', S({ bevel: 0 }));      // the best one is at the cleaner's
  } });
  def('eveningmass.amulet', { icon(p) {
    const bead2 = (x, y, r, i) => { p.ellipse(x, y, r, r, i % 4 === 0 ? AURUM : IVORY, S({ bevel: 1, sheen: 1 })); }; str(p, '#a88450', 1, g => { g.ellipse(16, 12.4, 11, 8.4, 0, 0, 7); g.moveTo(22, 11.4); g.ellipse(16, 11, 6, 5, 0, 0, 7); }, FLAT); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + PI / 2; bead2(16 + 11 * Math.cos(a), 12.4 + 8.4 * Math.sin(a), 1.5, i); } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + PI / 2; bead2(16 + 6 * Math.cos(a), 11 + 5 * Math.sin(a), 1.2, i + 2); }      // once for him, once for her
    p.rect(15, 20.4, 2.2, 8.4, AURUM, E({ bevel: 1, sheen: 0.8 })); p.rect(12.4, 22.6, 7.4, 2.2, AURUM, E({ bevel: 1, sheen: 0.8 })); p.ellipse(16, 20.4, 2, 1.7, DUSK, E({ bevel: 1, light: 0.4 })); p.glow(16.1, 23.7, 0.9, FLAME, 4);
  } });

  /* ---------- the ninth bell: bronze gone green, and rope. Everything has the green ---------- */
  const BRONZE = '#c68c4a', VERD = '#6fbaa0', HEMP = '#d6b984';
  const patina = (p, l) => { for (const [x, y, r] of l) p.ellipse(x, y, r, r * 0.8, VERD, S({ clip: true, bevel: 1, tex: rough })); };
  const littleBell = (p, x, y, s, c) => { p.ellipse(x, y + 3.4 * s, 1.1 * s, 1.1 * s, '#6a4a30', FLAT); p.part(c || BRONZE, g => { g.moveTo(x - 1.4 * s, y - 3.4 * s); g.lineTo(x + 1.4 * s, y - 3.4 * s); g.quadraticCurveTo(x + 2.6 * s, y - 2.6 * s, x + 2.4 * s, y + 0.4 * s); g.lineTo(x + 3.8 * s, y + 3 * s); g.lineTo(x - 3.8 * s, y + 3 * s); g.lineTo(x - 2.4 * s, y + 0.4 * s); g.quadraticCurveTo(x - 2.6 * s, y - 2.6 * s, x - 1.4 * s, y - 3.4 * s); }, S({ bevel: 2, sheen: 0.8 })); };
  def('ninthbell.weapon', {
    like: 3, mat: { metal: BRONZE, trim: VERD, wood: '#6b4630', wrap: HEMP, dark: '#2e1f22', sheen: 0.5, rough: 0.15 }, fit: lay(-10, 24.6, 0.8, 28),
    draw(a, hi) {
      const W = 7.8, u0 = 7, u1 = 21; a.limb('wood', -8, 0, 5, 0, 1.4, 1.6); a.limb('wrap', -6, 0, 3.6, 0, 1.8); for (let u = -6; u < 4; u += hi ? 1.4 : 2.6) a.line('#8a6a40', [[u, -1.8], [u + 1, 1.8]], hi ? 0.4 : 0.6); a.tube('wrap', [[-8, 0], [-9.6, 2], [-8, 4.4]], 1, 1.2); a.orb('wrap', -9, 0, 1.7); a.limb('trim', 5, 0, 7.4, 0, 1.9, 2.4);
      a.poly('metal', [[u0, -2.4], [u0 + 1.6, -4], [u0 + 7, -4.8], [u1 - 3, -W * 0.8], [u1, -W], [u1, W], [u1 - 3, W * 0.8], [u0 + 7, 4.8], [u0 + 1.6, 4], [u0, 2.4]], { bevel: hi ? 7 : 3 }); const M = k => { const m = []; for (let i = 0; i < 14; i++) { const g = i / 14 * 6.283; m.push([u1 + Math.cos(g) * 2.5 * k, Math.sin(g) * W * (k < 1 ? 0.8 : 1)]); } return m; }; a.poly('metal', M(1), { light: 0.35, bevel: 2 }); a.poly('dark', M(0.62), { bevel: 0, edge: false });
      a.orb('#ece2cc', u1 + 0.8, 1.6, hi ? 1.7 : 1.5, { light: 0.2 }); if (hi) for (const v of [1, 2.2]) a.orb('dark', u1 + 0.8, v, 0.36, { bevel: 0 });      // whoever forgot to look up
      for (const [u, v, r] of [[8.6, 1.4, 1.7], [10, 3, 1.4], [12.4, -3.6, 1.3], [17.6, 5, 1.9], [19.6, 6.8, 1.3], [16, -5, 0.9]]) a.orb('trim', u, v, r, clip({ bevel: hi ? 2 : 0, tex: hi ? rough : null }));
      if (hi) { for (let i = 0; i < 9; i++) if (i % 5 !== 4) a.line('dark', [[15.4, -4 + i * 0.95], [17.4, -4.2 + i * 1]], 0.35, { clip: true }); a.line('dark', [[17.6, -4.4], [15.2, -0.4]], 0.35, { clip: true }); a.line('dark', [[17.6, 0.6], [15.2, 4.4]], 0.35, { clip: true }); a.line('trim', [[u0 + 3, -3.6], [u0 + 3, 3.6]], 0.5); } else a.line('dark', [[u1 - 5, -3.6], [u1 - 5, 3.6]], 0.7);
    }
  });
  def('ninthbell.offhand', { like: 3, object: (p, hi) => p.with({ sx: hi ? 1 : 0.84, sy: hi ? 1 : 0.84, y: hi ? 0 : -0.8 }, () => ringer(p, hi)) });
  function ringer(p, hi) {
    const C = '#e6dabc', o = (b, x) => Object.assign({ bevel: hi ? b * 1.7 : b, edge: hi }, x);
    // still has the rope between his teeth
    p.tube([[-14, 5], [-9, 9.4], [0, 9], [8, 9.6], [12, 13]], 1.7, 1.7, HEMP, o(1, { dark: 0.3 })); p.blob([[0, -12], [9, -11], [12.4, -4], [11, 2], [8, 5], [-8, 5], [-11, 2], [-12.4, -4], [-9, -11]], C, o(7)); p.poly([[-7, 3], [7, 3], [6, 9], [-6, 9]], C, o(3)); for (const s of [-1, 1]) p.ellipse(s * 5.2, -0.6, 3.5, 3.7, '#1d1219', { bevel: 1, edge: false }); p.poly([[0, 2.4], [1.8, 5.6], [-1.8, 5.6]], '#1d1219', FLAT); for (const x of [-4, -1.4, 1.4, 4]) p.line([[x, 7], [x, 9.4]], hi ? 1.2 : 1, '#3a2a30');
    p.tube([[-13.6, 6], [-8, 10.4], [0, 10], [8, 10.6], [13, 15]], 1.6, 1.6, HEMP, o(1, { tex: rope })); p.poly([[-6, 11.6], [6, 11.6], [5, 14.6], [-5, 14.6]], C, o(2, { dark: 0.15 })); for (const s of [-1, 1]) { p.ellipse(s * 12, -1, 1.9, 2.4, '#fbf6ea', o(1)); p.glow(s * 5.2, -0.4, 1.4, '#7de0b8', hi ? 7 : 0); }      // cotton wool, since the eighth
    p.part(BRONZE, g => { g.moveTo(-2, -16.6); g.lineTo(2, -16.6); g.quadraticCurveTo(7, -15.6, 7.6, -10); g.lineTo(12, -6.4); g.quadraticCurveTo(0, -3.4, -12, -6.4); g.lineTo(-7.6, -10); g.quadraticCurveTo(-7, -15.6, -2, -16.6); }, o(4, { sheen: 0.6 })); p.poly([[-12, -7.6], [0, -5.6], [12, -7.6], [12, -6], [0, -4], [-12, -6]], VERD, S({ bevel: 1, clip: true })); for (const [x, y, r] of [[4, -13, 2], [-5, -9.6, 1.5], [7, -9, 1.6]]) p.ellipse(x, y, r, r * 0.8, VERD, S({ clip: true, bevel: 1, tex: hi ? cloth : null })); p.ellipse(0, -17, 1.6, 1.4, VERD, o(1));
  }
  def('ninthbell.helm', { icon(p) {
    const stick = (x, y, h, w) => { p.rect(x - w / 2 - 1, y - h, w + 2, h, INK, CLIP); candle(p, x, y, h, w, '#f0e2c4'); p.px(x + (x % 2 ? 0 : -1), y - h + 1, '#fffaf0', 1, 2); lit(p, x, y - h - 1.6, 0.8); }; p.ellipse(16, 19.4, 11.4, 3.4, '#6a4a30', S({ bevel: 1 })); for (const [x, h] of [[9.6, 7], [14, 9.4], [18.6, 8], [22.8, 9.6]]) stick(x, 18.4, h, 2);
    p.part(BRONZE, g => { g.moveTo(4, 19.6); g.quadraticCurveTo(16, 25.6, 28, 19.6); g.lineTo(27, 25.4); g.quadraticCurveTo(16, 31, 5, 25.4); }, S({ bevel: 3, sheen: 0.7 })); patina(p, [[6, 21.6, 1.7], [20, 26.6, 2], [13, 24, 1.3], [26, 22.6, 1.6]]); for (const [x, y, h] of [[5.6, 20, 7], [10.6, 21.4, 5.4], [16, 22, 8], [21.4, 21.4, 5], [26.4, 20, 7.6]]) stick(x, y, h, 2.6);      // nine
    for (const [x, y] of [[10.6, 21.6], [16.6, 22], [21, 21.6]]) p.limb(x, y, x, y + 2, 0.9, 1, '#fffaf0', S({ bevel: 0 }));
  } });
  def('ninthbell.chest', { icon(p) {
    p.poly([[10, 6], [22, 6], [25, 13], [23.6, 28], [8.4, 28], [7, 13]], '#33242c', S({ bevel: 2 })); p.mirror(16, () => { p.poly([[11, 4.6], [5, 6], [3.2, 11.4], [9.4, 13]], BRONZE, E({ sheen: 0.6 })); for (const y of [8, 10.4]) ln(p, '#6a4428', [[4, y + 1], [10.4, y + 1.6]]); });
    p.ellipse(16, 5.8, 4, 2.2, INK, FLAT); p.line([[16, 9], [16, 12]], 1.4, HEMP); littleBell(p, 16, 15.6, 1.35); patina(p, [[14, 13.4, 1.4], [18.6, 18.4, 1.4]]);
    // ribs for louvres, and it does carry
    p.mirror(16, () => { for (let i = 0; i < 4; i++) p.tube([[11.6, 10.6 + i * 4.4], [7.4, 11.4 + i * 4.4], [7.6, 14.6 + i * 4.2], [11, 16.6 + i * 3.9]], 1.5, 0.9, '#e6dabc', S({ bevel: 1 })); }); p.mirror(16, () => p.poly([[9.4, 26], [16, 24.6], [16, 28.6], [9, 28.6]], BRONZE, S({ bevel: 2, sheen: 0.6 }))); p.line([[16, 21], [16, 27]], 1.4, HEMP); p.ellipse(16, 27, 1.5, 1.7, VERD, E({ bevel: 1 })); patina(p, [[6, 7.4, 1.6], [25.6, 9.6, 1.6], [11, 27, 1.4]]); p.limb(12, 8.6, 20, 8.6, 1, 1, '#6b4630', S({ bevel: 1 }));
  } });
  def('ninthbell.ring', { icon(p) {
    const w = (s, c, o) => p.part(c, g => { for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, k = Math.sin(a * 9 + s); if (k < -0.35) continue; const r = 7.4 + k * 1.1; g.moveTo(16 + r * Math.cos(a) + 1.6, 18 + r * Math.sin(a)); g.arc(16 + r * Math.cos(a), 18 + r * Math.sin(a), 1.6, 0, 7); } }, S(Object.assign({ bevel: 1 }, o))); hoop(p, '#a07c48', 16, 18, 7.4, 3.6); w(0, HEMP); w(PI, '#b8955c');
    // the soft part, where the hands go
    str(p, INK, 6.4, g => g.arc(16, 18, 7.4, 2.5, 3.9), CLIP); str(p, VERD, 5, g => g.arc(16, 18, 7.4, 2.6, 3.8), { bevel: 2, tex: rough }); str(p, '#f0e6cc', 5, g => g.arc(16, 18, 7.4, 3.05, 3.35), { bevel: 2, tex: rough }); p.ellipse(16, 10, 3.4, 2.8, INK, CLIP); p.ellipse(16, 9.6, 2.7, 2.4, HEMP, S({ bevel: 1, light: 0.2 })); p.tube([[17, 9], [21, 5], [24, 5.6]], 1.3, 1.2, HEMP, S({ bevel: 1, tex: rope })); p.tube([[15, 9], [12, 5.4], [9.6, 5]], 1.3, 1.1, HEMP, S({ bevel: 1, tex: rope })); littleBell(p, 25, 9.4, 0.95); patina(p, [[26, 11.6, 1]]);
  } });

  /* ---------- the staked claim: hill grey, and the gold that is in it. The mark: the vein ---------- */
  const HILL = '#9a93a8', ORE = '#f8cc40', PINE = '#b07c48';
  const vein = (p, a, w) => { p.line(a, w || 1.4, ORE, { clip: true }); const q = a[1]; dot(p, '#fff8c8', q[0], q[1]); }, nugget = (p, x, y, r) => { p.blob([[x - r, y], [x - r * 0.4, y - r], [x + r * 0.6, y - r * 0.8], [x + r, y + r * 0.2], [x + r * 0.2, y + r], [x - r * 0.8, y + r * 0.8]], ORE, S({ bevel: 1, sheen: 1 })); };
  def('stakedclaim.weapon', {
    like: 2, mat: { metal: HILL, trim: '#6a6478', wood: PINE, wrap: '#f0e2c4', gem: ORE, sheen: 0.5 }, fit: [13.6, 0.9, 0.55, 0.6],
    draw(a, hi) {
      const c = 21.4, w = 2.2, L = 13.6, d = 6.6; a.limb('wood', -13, 0, 25, 0, 1.45, 1.4); a.limb('trim', -13, 0, -11.8, 0, 1.8);
      a.poly('metal', [[c + w, 0], [c + w * 0.9, -L * 0.35], [c + w * 0.2 - d * 0.35, -L * 0.72], [c - d, -L], [c - w - d * 0.3, -L * 0.62], [c - w, -L * 0.3], [c - w, 0]]); a.poly('metal', [[c + w, 0], [c + w * 0.8, 5], [c + 1.6 - d * 0.4, L * 0.78], [c - 3 - d * 0.5, L * 0.86], [c - w - 0.8, 5], [c - w, 0]]);
      for (const s of [-1, 1]) a.poly('metal', [[c + w, 0], [c + w * 0.9, s * L * 0.35], [c + w * 0.2 - d * 0.35, s * L * 0.72], [c + 0.2 - d * 0.4, s * L * 0.64], [c + 0.2, s * L * 0.3], [c + 0.2, 0]], clip({ light: s < 0 ? 0.7 : 0.3 }));
      // it found some already
      a.line('gem', [[c + 0.6, -3], [c - 0.6, -5.4], [c - 0.2, -7.4], [c - 2.4, -9.4]], hi ? 0.6 : 0.9, { clip: true }); a.line('gem', [[c + 0.4, 3], [c - 1, 5.6], [c - 0.4, 8]], hi ? 0.6 : 0.9, { clip: true }); if (hi) a.line('gem', [[c - 0.6, -5.4], [c - 1.8, -5]], 0.4, { clip: true }).line('gem', [[c - 1, 5.6], [c + 0.6, 7]], 0.4, { clip: true });
      a.blob('gem', [[c - d + 1.6, -L + 0.4], [c - d + 0.6, -L - 1.8], [c - d - 1.8, -L - 1.6], [c - d - 2.6, -L + 0.4], [c - d - 1, -L + 2]], { sheen: 1, light: 0.15 }); a.limb('trim', c - 2.4, 0, c + 2.6, 0, 2); if (hi) a.orb('gem', c, 0, 0.8);
      // the paper that says so
      a.line('#c8503c', [[17.4, 0.8], [15, 3]], hi ? 0.4 : 0.7); a.poly('wrap', hi ? [[15.8, 2.4], [13.4, 1.8], [11.4, 6.2], [14.2, 7.2]] : [[16, 2.4], [12.6, 2], [11.4, 5.6], [14.8, 6.4]], { bevel: 1 }); if (hi) { a.line('dark', [[13.4, 3], [14.2, 5.8]], 0.4, { clip: true }); a.line('dark', [[14.8, 3.6], [12.6, 5.2]], 0.4, { clip: true }); }
    }
  });
  def('stakedclaim.helm', { icon(p) {
    p.blob([[7, 21], [7.6, 14], [11.4, 9.6], [16, 8.6], [20.6, 9.6], [24.4, 14], [25, 21], [16, 23]], HILL, S({ bevel: 5, sheen: 0.6 })); ln(p, '#665f76', [[10, 11.4], [9.4, 20]]); ln(p, '#665f76', [[22, 11.4], [22.6, 20]]); vein(p, [[20, 11], [21, 14], [19.4, 16], [21.6, 19.4]], 1.3); p.ellipse(16, 23.6, 12.8, 4.6, '#5e586c', S({ bevel: 1 })); p.ellipse(16, 22.6, 12.8, 4.2, HILL, S({ bevel: 2, sheen: 0.6 })); p.part('#665f76', g => { g.moveTo(7, 20); g.quadraticCurveTo(16, 24.6, 25, 20); g.lineTo(25, 21.4); g.quadraticCurveTo(16, 26, 7, 21.4); }, CLIP); for (const x of [6, 25.6]) p.ellipse(x, 22.6, 0.9, 0.8, ORE, FLAT);
    p.rect(12.6, 9.6, 5.8, 11, INK, CLIP); candle(p, 15.4, 20, 11, 3.8, '#f4e8cc'); p.blob([[11.4, 21.4], [12.6, 18.6], [15.4, 19.4], [18.4, 18.4], [19.6, 21.4], [16, 23]], '#f4e8cc', S({ bevel: 2, light: 0.15 })); p.limb(13.8, 10, 13.8, 14, 0.8, 1, '#fffaf0', S({ bevel: 0 })); lit(p, 15.4, 6.6, 1.15); dot(p, INK, 15, 9);
    p.mirror(16, () => p.limb(8.4, 26, 10, 28.6, 0.9, 0.7, PINE, S({ bevel: 1 })));
  } });
  def('stakedclaim.belt', { icon(p) {
    back(p, '#5c4a40'); front(p, '#8a6446', 5.4, 0, { bevel: 2, tex: cloth }); for (const [x, y] of [[8, 11], [11, 13.4], [23.6, 11.4]]) dot(p, ORE, x, y);
    p.rect(6.4, 12.4, 3, 9, INK, CLIP); p.limb(7.8, 13, 8.4, 26, 1.1, 1.1, PINE, S({ bevel: 1 })); p.poly([[4, 9.6], [11.6, 9], [11.8, 12.4], [4.2, 13]], HILL, E({ bevel: 1, sheen: 0.8 })); p.poly([[5.6, 15.4], [11, 15.8], [11, 18], [5.6, 17.6]], '#5c4a40', S({ bevel: 1 }));      // hammer
    p.poly([[18.6, 16], [27, 13.6], [28.4, 23], [24.6, 26.6], [19.6, 25.6]], '#a87a52', E({ bevel: 3, tex: cloth })); for (const [x, y, r] of [[21, 14.8, 1.7], [23.8, 13.2, 1.9], [26, 13, 1.4]]) nugget(p, x, y, r); p.poly([[18.6, 17], [27.2, 14.6], [27.8, 18], [23.4, 20.6], [19, 19.6]], '#8a6446', E({ bevel: 1 })); p.px(23, 18.6, ORE, 1, 2);
    p.poly([[12.4, 13.6], [18.4, 13.6], [18.4, 20.4], [12.4, 20.4]], HILL, E({ bevel: 2, sheen: 0.8 })); vein(p, [[13.4, 19], [15.4, 17], [15, 15.4], [17.4, 14.6]], 1.3); p.limb(14.6, 21, 14.8, 24, 0.9, 0.9, PINE, S({ bevel: 1 })); p.poly([[13.6, 23.6], [16, 23.6], [15.6, 28.4], [13.8, 28.4]], HILL, S({ bevel: 1, sheen: 0.8 }));
  } });
  def('stakedclaim.amulet', { icon(p) {
    loop(p, PINE, 12, 1.5, { tex: rope }, 3); p.rect(14.6, 17, 3, 12, ORE, S({ bevel: 1, sheen: 0.8 })); p.rect(17, 23, 4.6, 2, ORE, S({ bevel: 1 })); p.rect(17, 26.6, 5.6, 2.2, ORE, S({ bevel: 1 })); p.rect(20, 24, 1.8, 3, ORE, S({ bevel: 1 })); p.rect(12.8, 18.6, 6.6, 1.8, '#c08a24', S({ bevel: 1 }));
    // the box it is for, as far as anyone knows
    p.poly([[9.4, 11.6], [22.6, 11.6], [22.6, 19], [9.4, 19]], HILL, E({ bevel: 2, sheen: 0.7 })); p.part(HILL, g => { g.moveTo(9.4, 12.4); g.quadraticCurveTo(10, 8, 16, 8); g.quadraticCurveTo(22, 8, 22.6, 12.4); }, E({ bevel: 2, sheen: 0.7, light: 0.15 })); for (const x of [11, 20]) p.rect(x, 8.6, 1.4, 10, '#665f76', CLIP); p.rect(9.4, 12.4, 13.4, 1, INK, CLIP); p.rect(14.4, 12, 3.4, 4.4, ORE, E({ bevel: 1 })); p.px(15.6, 13.6, INK, 1, 2);
  } });
  def('stakedclaim.ring', { icon(p) {
    hoop(p, HILL, 16, 20.4, 7, 3.6, { sheen: 0.7 }); vein(p, [[8.6, 18], [9, 21], [11, 24], [13, 27]], 1.2); for (const s of [-1, 1]) p.limb(16 + s * 6, 15.6, 16 + s * 6.6, 12, 1.2, 0.8, HILL, E({ bevel: 1, light: 0.2 }));
    // a very good cube. That is the trouble with it
    const cube = (x, y, s) => { p.poly([[x, y - s], [x + s, y - s * 0.5], [x + s, y + s * 0.6], [x, y + s * 1.1], [x - s, y + s * 0.6], [x - s, y - s * 0.5]], INK, FLAT); p.poly([[x, y - s], [x + s, y - s * 0.5], [x, y], [x - s, y - s * 0.5]], '#fff0a0', FLAT); p.poly([[x - s, y - s * 0.5], [x, y], [x, y + s * 1.1], [x - s, y + s * 0.6]], ORE, FLAT); p.poly([[x + s, y - s * 0.5], [x, y], [x, y + s * 1.1], [x + s, y + s * 0.6]], '#9a6c28', FLAT); for (const k of [0.3, 0.75]) p.line([[x - s, y + s * (k - 0.45)], [x, y + s * k]], 0.9, '#d8a030', CLIP); }; cube(22.6, 12, 3.4); cube(14.6, 9.6, 5.8); dot(p, '#ffffff', 13, 6, 2, 1); ln(p, '#6a8a5a', [[11, 9.6], [12.4, 12.4], [11.6, 14]]);
  } });

  /* ---------- the back kitchen: copper pans and the blue butcher's stripe. The mark: a bay leaf ---------- */
  const COPPER = '#dc8048', BLUE = '#4a78bc', APRON = '#f0eee4', BAY = '#6f9c4a';
  const leaf = (p, x, y, r, s) => p.with({ x, y, rot: r, sx: s || 1, sy: s || 1 }, () => { p.part(BAY, g => { g.moveTo(0, -4.4); g.quadraticCurveTo(2.8, -1, 0, 3.4); g.quadraticCurveTo(-2.8, -1, 0, -4.4); }, S({ bevel: 1, light: 0.1 })); p.line([[0, -2.6], [0, 4.6]], 0.8, '#c4d89c', { clip: false }); });
  def('backkitchen.weapon', {
    like: 2, mat: { metal: '#ccd4da', trim: COPPER, wood: BLUE, wrap: BLUE, dark: '#241a24' }, fit: lay(-8.6, 19.4, 0.9, 27.6).concat(2.2),
    draw(a, hi) {
      const L = 19, W = 7.4; a.limb('wrap', -7, 0, 3, 0, 1.7, 1.6); for (let u = -6.6; u < 3; u += hi ? 2 : 3.4) a.limb(APRON, u, -1.2, u, 1.2, hi ? 0.45 : 0.7, null, clip()); a.orb('trim', -8, 0, 2); a.limb('trim', 3, -1.4, 3, 1.4, 1.3);
      const S1 = [[4, 2], [L - 1, 2.6], [L + 0.4, 1], [L, -W], [7, -W], [5.2, -3.4], [4, -2]]; a.poly('metal', S1, { bevel: hi ? 5 : 2 }); a.poly('trim', [[4, 2.2], [L - 1, 2.8], [L + 0.4, 1], [L - 1, 1.2], [4, 0.8]], clip({ light: 0.1 })); a.poly('metal', [[6.8, -W], [L + 1, -W], [L - 0.2, -W + 2], [7.2, -W + 2]], clip({ light: 0.95 }));
      // a hole to hang it by, cut with feeling
      const hx = 14.6, hy = -2.2, s = hi ? 1 : 1.35; for (const v of [-1, 1]) a.orb('dark', hx + 0.9 * s, hy + v * 0.95 * s, 1.1 * s, { bevel: 0, edge: false }); a.poly('dark', [[hx + 0.9 * s, hy - 2 * s], [hx + 0.9 * s, hy + 2 * s], [hx - 1.9 * s, hy]], { bevel: 0, edge: false });
      if (hi) { for (const u of [6.4, 8.6]) a.orb('trim', u, -0.8, 0.6); a.blob(BAY, [[9, -W + 0.6], [11.6, -W - 1.4], [13.8, -W - 0.4], [11.4, -W + 1.2]], { bevel: 1 }); a.line('#c4d89c', [[9.4, -W + 0.4], [13, -W - 0.4]], 0.25); } else a.limb(BAY, 10, -W + 0.6, 12, -W + 0.2, 1, 0.7, { bevel: 0, light: 0.2 });
    }
  });
  def('backkitchen.offhand', {
    like: 3, mat: { metal: COPPER, trim: '#a8502c', wood: BLUE, wrap: APRON, sheen: 0.8 }, fit: [9.6, 1.02, 1, 0.5],
    draw(a, hi) {
      const r = 1.4; a.limb('metal', 1, 0, 9, 0, r * 0.95, r); a.limb('metal', 0, -5.6, 0, 5.6, 1.5); for (const v of hi ? [-4.4, -2.8, 2.8, 4.4] : [-3.4, 3.4]) a.limb('wood', -0.9, v, 0.9, v, hi ? 0.6 : 0.8, null, clip()); for (const s of [-1, 1]) a.orb('metal', 0, s * 5.8, 1.8);
      a.tube('metal', [[8, 0], [13, 2.6], [18, 1.8], [20.6, -3], [18.4, -8], [13.4, -8.8], [9.6, -6.4]], r * 1.05, 0.6);
      // what is left of the week
      a.tube('#cc5a60', [[19.4, 1], [15.6, 5.6], [11.6, 6.6]], 1.7, 1.6, { sheen: 0.4 }); a.tube('#cc5a60', [[10.6, 6.4], [7, 5.8], [4.4, 7.4]], 1.6, 1.4, { sheen: 0.4 }); a.orb(APRON, 11.2, 6.6, 0.7); a.orb(APRON, 19.6, 0.8, hi ? 0.9 : 1); if (hi) a.line('#f4b4b0', [[17, 3.4], [13, 5.6]], 0.4).line('#f4b4b0', [[9, 5.6], [6, 5.8]], 0.4);
      if (hi) { a.blob(BAY, [[7.4, 0], [8.4, -3], [11, -4.4], [10, -1]], { bevel: 2 }); a.line('#c4d89c', [[8, -0.6], [10.4, -3.6]], 0.3); a.limb('trim', 6.4, 0, 8.4, 0, 1.9); } else a.limb(BAY, 8, -1, 9.6, -3, 1.1, 0.6, { light: 0.2 });
    }
  });
  def('backkitchen.gloves', { icon(p) {
    const st = (x, y) => (Math.floor(x / 2) % 2 ? 0 : 1); str(p, '#a8502c', 7.4, g => { g.moveTo(9, 20); g.lineTo(9, 12); g.quadraticCurveTo(9, 6.6, 16, 6.6); g.quadraticCurveTo(23, 6.6, 23, 12); g.lineTo(23, 20); }, { bevel: 2 }); str(p, APRON, 5.4, g => { g.moveTo(9, 20); g.lineTo(9, 12); g.quadraticCurveTo(9, 6.6, 16, 6.6); g.quadraticCurveTo(23, 6.6, 23, 12); g.lineTo(23, 20); }, { bevel: 2 }); str(p, BLUE, 1.4, g => { g.moveTo(9, 20); g.lineTo(9, 12); g.quadraticCurveTo(9, 6.6, 16, 6.6); g.quadraticCurveTo(23, 6.6, 23, 12); g.lineTo(23, 20); }, { bevel: 0 });
    p.mirror(16, () => { p.limb(13.4, 23.4, 10, 20, 1.6, 2, APRON, E({ bevel: 1 })); p.blob([[4.4, 16], [13, 16], [13.4, 22], [12, 27], [8.6, 28.6], [5.2, 27], [3.8, 22]], APRON, S({ bevel: 4 })); for (const x of [5, 8, 11]) p.rect(x, 17, 1.6, 12, BLUE, S({ bevel: 0, clip: true })); p.rect(3.6, 14.6, 10.4, 2.8, COPPER, E({ bevel: 1 })); }); leaf(p, 16, 7.6, 1.2, 0.9); p.ellipse(9, 26, 2, 1.4, '#7a5a48', S({ clip: true, bevel: 0, tex: rough }));      // it was hot
  } });
  def('backkitchen.belt', { icon(p) {
    p.part(BLUE, g => { g.lineWidth = 6.6; g.moveTo(6.2, 8); g.quadraticCurveTo(12, 19, 25.6, 24.8); g.stroke(); return 'stroked'; }, S({ bevel: 2 })); str(p, APRON, 1.4, g => { g.moveTo(7, 6.6); g.quadraticCurveTo(13, 17.4, 26.4, 23); }, CLIP);
    [[8.6, 9.6, 0.6, '#d8502c'], [13.4, 14.6, 0.52, '#f0b430'], [18.8, 18.4, 0.42, '#7da04a'], [24.4, 21.4, 0.32, '#8a5a3c']].forEach(([x, y, r, c]) => p.with({ x, y, rot: r }, () => { p.rect(-3.4, -6.4, 6.8, 11.8, INK, CLIP); p.rect(-2.5, -3.6, 5, 8.6, '#dce8e8', S({ bevel: 1, sheen: 1 })); p.rect(-2.5, -1.6, 5, 6.6, c, S({ bevel: 1, tex: rough })); p.rect(-2.9, -5.4, 5.8, 2.4, COPPER, S({ bevel: 1, sheen: 0.8 })); p.px(-2, -2.4, '#ffffff', 1, 3); }));
    str(p, APRON, 2, g => { g.moveTo(5.6, 13.4); g.quadraticCurveTo(12.6, 23, 24.6, 27.4); }, { bevel: 1 }); str(p, BLUE, 1, g => { g.setLineDash([1.6, 2.2]); g.moveTo(5.6, 13.4); g.quadraticCurveTo(12.6, 23, 24.6, 27.4); }, CLIP); leaf(p, 9, 22.6, -0.7, 1.1);
  } });
  def('backkitchen.amulet', { icon(p) {
    loop(p, APRON, 11.6, 1.6, { tex: (x, y) => ((x + y) % 4 < 2 ? 0.2 : -1.6) }, 3); p.poly([[10.4, 14], [21.6, 14], [23.4, 18], [22.4, 27], [19, 28.8], [13, 28.8], [9.6, 27], [8.6, 18]], '#c8dcdc', S({ bevel: 3, sheen: 1 })); p.poly([[9, 18.6], [23, 18.6], [22, 26.6], [19, 28.2], [13, 28.2], [10, 26.6]], '#d08a34', S({ bevel: 3, sheen: 0.7, clip: true })); ln(p, '#f8d488', [[9, 18.6], [23, 18.6]]);
    p.rect(9.4, 11.4, 13.2, 3.4, COPPER, E({ bevel: 1, sheen: 1 })); p.ellipse(16, 11.2, 1.6, 1.4, COPPER, S({ bevel: 1 }));
    // the inspector's hat, and one of his
    p.ellipse(13, 18.4, 3, 1, '#3a2c34', FLAT); p.part('#3a2c34', g => { g.moveTo(11, 18.4); g.quadraticCurveTo(11, 15.4, 13, 15.4); g.quadraticCurveTo(15, 15.4, 15, 18.4); }, S({ bevel: 1, light: 0.3 })); p.limb(17.6, 25.6, 20, 21.4, 0.9, 0.8, '#f4ecd4', S({ bevel: 0 })); p.px(16.6, 25.4, '#f4ecd4', 1, 1); p.px(20, 20.4, '#f4ecd4', 2, 1); leaf(p, 13.4, 24, 0.9, 0.85); p.px(10, 16, '#ffffff', 1, 3);
  } });

  /* ---------- the understudy: black and white lozenges, one crimson ribbon ---------- */
  const PALE = '#eee8e2', COAL = '#5a5264', RIBBON = '#d42e50';
  /* lozenges over whatever is there already, inside a box */
  const loz = (p, c, x0, y0, x1, y1, w, h) => p.part(c, g => { for (let y = y0; y < y1; y += h * 2) for (let x = x0; x < x1; x += w * 2) { g.moveTo(x, y - h); g.lineTo(x + w, y); g.lineTo(x, y + h); g.lineTo(x - w, y); g.closePath(); } }, Object.assign({}, CLIP));
  def('understudy.weapon', {
    like: 2, mat: { metal: PALE, trim: '#b8b4c4', wrap: COAL, gem: RIBBON, dark: '#2c2634', sheen: 0.5 }, fit: lay(-9.4, 30, 1, 33),
    draw(a, hi) {
      a.poly('metal', [[4, -1.9], [25, -1.5], [28.4, 0], [25, 1.5], [4, 1.9]], { bevel: hi ? 3 : 1 }); a.poly('metal', [[4, 0], [28.4, 0], [25, 1.5], [4, 1.9]], clip({ dark: 0.5 })); for (let i = 0; i < (hi ? 6 : 3); i++) { const u = (hi ? 8.4 : 10.4) + i * (hi ? 2.8 : 5), k = hi ? 1.2 : 1.9; a.poly('wrap', [[u - k, 0], [u, -k * 0.95], [u + k, 0], [u, k * 0.95]], clip()); }
      a.orb('gem', 28.8, 0, hi ? 1.1 : 1.3);      // so nobody gets hurt
      a.limb('wrap', -7, 0, 3, 0, 1.5, 1.4); for (let u = -6; u < 3; u += hi ? 1.8 : 3) a.line('metal', [[u, -1.4], [u + 0.8, 1.4]], hi ? 0.35 : 0.7); a.orb('metal', -8.4, 0, 1.9);
      // a cup, half and half
      a.poly('metal', [[2, 0], [2.4, -4.6], [4.4, -5.8], [6, -3], [6.2, 0]]); a.poly('wrap', [[2, 0], [2.4, 4.6], [4.4, 5.8], [6, 3], [6.2, 0]], { light: 0.1 }); a.tube('trim', [[3, 5], [-1, 5.4], [-6, 3.4], [-8, 1]], 0.7, 0.6);
      a.tube('gem', hi ? [[3, -4.6], [0.4, -6.6], [-2.4, -5.4], [-5, -7.4]] : [[3, -4.6], [0.6, -6], [-2, -4.6], [-4.4, -5]], 1.1, 0.6); if (hi) a.tube('gem', [[3, -4.6], [2, -8], [-0.6, -9], [-1.4, -11.4]], 1, 0.4);
    }
  });
  def('understudy.offhand', {
    like: 2, mat: { metal: COAL, trim: PALE, wrap: PALE, gem: RIBBON, dark: '#2c2634', sheen: 0.7 }, fit: lay(-9, 19.6, 1, 30),
    draw(a, hi) {
      a.poly('metal', both([[4, 2.6], [12, 2.2], [15, 1.7], [18, 0]]), { bevel: hi ? 3 : 1, light: 0.15 }); a.poly('metal', [[4, 0], [18, 0], [15, 1.7], [12, 2.2], [4, 2.6]], clip({ dark: 0.4 })); for (const [u, k] of hi ? [[6.4, 1.7], [9.9, 1.6], [13.1, 1.4], [15.7, 1]] : [[7.6, 1.9], [12.4, 1.7]]) a.poly('trim', [[u - k, 0], [u, -k * 0.95], [u + k, 0], [u, k * 0.95]], clip());
      a.orb('gem', 18.6, 0, hi ? 1 : 1.2); for (const s of [-1, 1]) { a.tube('trim', [[3, 0], [3, s * 3.6], [6, s * 5.4], [8.6, s * 5]], 1.2, 0.7); a.orb('trim', 8.8, s * 5, 1); }      // it catches the other one
      a.limb('wrap', -7, 0, 3, 0, 1.6, 1.4); for (let u = -6; u < 3; u += hi ? 1.8 : 3) a.line('metal', [[u, -1.4], [u + 0.8, 1.4]], hi ? 0.4 : 0.8); a.orb('metal', -8.2, 0, 1.9, { light: 0.2 }); a.tube('gem', [[-7.6, 1], [-7.6, 3.6], [-4.6, hi ? 6.4 : 4.4]], 1.1, 0.5); if (hi) a.tube('gem', [[-8, 1], [-6, 4], [-3.6, 4.4]], 1, 0.4);
    }
  });
  def('understudy.helm', { icon(p) {
    p.mirror(16, () => p.tube([[7, 11], [4.2, 14], [6, 19], [3.8, 25]], 1.5, 0.8, RIBBON, S({ bevel: 1 }))); p.part(PALE, g => { g.moveTo(6.4, 6); g.quadraticCurveTo(16, 2.4, 25.6, 6); g.quadraticCurveTo(27, 16, 22, 24); g.quadraticCurveTo(18, 28.8, 16, 28.8); g.quadraticCurveTo(14, 28.8, 10, 24); g.quadraticCurveTo(5, 16, 6.4, 6); }, S({ bevel: 5 })); p.part(COAL, g => { g.rect(16, 2, 12, 28); }, S({ clip: true, bevel: 3, light: 0.1 })); loz(p, PALE, 19.6, 7, 24, 9, 1.9, 2.8); loz(p, PALE, 23, 24, 24, 25, 1.9, 2.8);
    // tragedy. Comedy was taken
    p.part(INK, g => { g.moveTo(8.6, 15.4); g.quadraticCurveTo(10.6, 11.4, 14, 12.4); g.quadraticCurveTo(13, 16, 8.6, 15.4); }, FLAT); p.part('#1a1018', g => { g.moveTo(23.4, 15.4); g.quadraticCurveTo(21.4, 11.4, 18, 12.4); g.quadraticCurveTo(19, 16, 23.4, 15.4); }, FLAT); ln(p, '#a89ca4', [[8.6, 11.6], [13, 9]]); ln(p, PALE, [[23.4, 11.6], [19, 9]]); p.poly([[15, 13], [17, 13], [18, 19], [14, 19]], '#d4ccca', S({ bevel: 1, clip: true })); p.part(INK, g => { g.moveTo(11, 25); g.quadraticCurveTo(16, 17.4, 21, 25); g.quadraticCurveTo(16, 21.6, 11, 25); }, FLAT); ln(p, PALE, [[17, 21], [20.4, 24.4]]); drop(p, RIBBON, 10.6, 19.6, 1.2);
  } });
  def('understudy.chest', { icon(p) {
    p.mirror(16, () => { p.blob([[10, 7], [5.4, 7.6], [3.4, 12], [5, 16.4], [9.4, 16]], PALE, E({ bevel: 3 })); p.limb(6.4, 16.4, 6.6, 22, 1.9, 1.7, COAL, E({ bevel: 2, light: 0.2 })); }); p.poly([[9.6, 6.6], [22.4, 6.6], [24, 13], [22.6, 19], [25.4, 28], [16, 28.8], [6.6, 28], [9.4, 19], [8, 13]], PALE, S({ bevel: 4 })); loz(p, COAL, 9, 10.6, 25, 30, 3.5, 4.4); p.poly([[16, 7], [22.4, 7], [25.4, 28], [16, 28.8]], INK, Object.assign({}, CLIP, { alpha: 0.2 })); str(p, RIBBON, 2.4, g => { g.moveTo(9, 19.2); g.quadraticCurveTo(16, 21, 23, 19.2); }, { bevel: 1 }); p.poly([[20, 20], [24, 24.6], [22.4, 25], [21.4, 27.6], [19, 20.6]], RIBBON, E({ bevel: 1 }));
    for (let i = 0; i < 7; i++) p.ellipse(9.4 + i * 2.2, 6.4 + Math.sin(i / 6 * PI) * 2, 1.9, 2.4, '#ffffff', E({ bevel: 1 })); p.ellipse(16, 5, 3.6, 1.6, INK, FLAT); p.line([[8, 21], [6, 24]], 1, '#d8c8a8'); p.poly([[4, 23.4], [8, 24], [7.4, 28.4], [3.4, 27.8]], '#e0c48c', E({ bevel: 1 })); p.px(5, 25.4, '#7a5a40', 2, 1);      // the hire was for one night
  } });
  def('understudy.boots', { icon(p) {
    const SHOE = [[1, 3], [9, 3], [8.6, 10], [10, 15], [15, 17], [19, 18.4], [22.4, 15], [22.6, 19.6], [18, 22.4], [9.4, 21.4], [6, 20.6], [5.6, 24], [1.4, 24], [0.8, 13]], b = (q, c, d, dk) => {
      q.blob(SHOE, c, S({ bevel: 4, dark: dk })); for (const [x, y, w, h] of [[4.8, 9.6, 2.7, 3.6], [4.6, 17, 2.7, 3.4], [12.4, 19, 2.6, 2.4]]) q.poly([[x, y - h], [x + w, y], [x, y + h], [x - w, y]], d, S({ bevel: 0, clip: true, dark: dk })); q.poly([[0, 1], [10, 1], [10.4, 4.6], [7.6, 6.8], [5, 4.8], [2.4, 6.8], [-0.2, 4.6]], RIBBON, S({ bevel: 1, dark: dk })); q.rect(1, 22, 4.8, 2.4, RIBBON, S({ bevel: 1, dark: dk })); q.ellipse(22.6, 14.4, 1.7, 1.7, RIBBON, S({ bevel: 1, sheen: 1 }));
    };
    // one of them is already in the wings
    p.with({ x: 11.8, y: 4, sx: 0.66, sy: 0.7, rot: -0.12 }, () => b(p, COAL, PALE, -0.15)); p.with({ x: 3.6, y: 9, sx: 0.8, sy: 0.8 }, () => { for (const [x, y] of [[1.5, -1.2], [0.4, -1.6]]) p.with({ x, y }, () => p.blob(SHOE, INK, CLIP)); b(p, PALE, COAL, 0); });
  } });

  /* ---------- the empty chair: plum plush, white linen, and somebody brought confetti ---------- */
  const PLUM = '#a0508c', NAPKIN = '#f4f0ec', TINSEL = '#64d4c4', LEMON = '#f8d450';
  const confetti = (p, l) => l.forEach(([x, y], i) => p.px(x, y, [TINSEL, LEMON, '#ff8a9c'][i % 3], 1 + i % 2, 1));
  def('emptychair.offhand', { like: 5, object: (p, hi) => p.with({ sx: hi ? 1 : 0.92, sy: hi ? 1 : 0.92, y: hi ? 0 : -0.6 }, () => seat(p, hi)) });
  function seat(p, hi) {
    const o = (b, x) => Object.assign({ bevel: hi ? b * 1.7 : b, edge: hi }, x), GILT = '#e0b458', b = (x, y, w, h, x2) => p.rect(x, y, w, h, GILT, o(1.4, Object.assign({ sheen: 0.7 }, x2)));
    // the halo is there. He is expected
    p.part('#ffe08a', g => { g.lineWidth = hi ? 1.4 : 1.6; g.ellipse(0, -14, 6.4, 2.2, 0, 0, 7); g.stroke(); return 'stroked'; }, o(1, { sheen: 1 })); p.glow(0, -14, 0.01, '#ffe08a', hi ? 11 : 7);
    b(-9.4, 5, 2.4, 9, { dark: 0.3 }); b(7, 5, 2.4, 9, { dark: 0.3 }); p.part(GILT, g => { g.moveTo(-9, 5); g.lineTo(-9.6, -7); g.quadraticCurveTo(-5, -9, 0, -11); g.quadraticCurveTo(5, -9, 9.6, -7); g.lineTo(9, 5); }, o(2, { sheen: 0.7 })); p.part(PLUM, g => { g.moveTo(-6.6, 4); g.lineTo(-7.2, -5.6); g.quadraticCurveTo(0, -10, 7.2, -5.6); g.lineTo(6.6, 4); }, o(3)); for (const [x, y] of [[-3.6, -4], [3.6, -4], [0, -1], [-3.6, 2], [3.6, 2]]) p.ellipse(x, y, hi ? 0.7 : 0.6, hi ? 0.7 : 0.6, '#5e2a52', FLAT); for (const s of [-1, 1]) p.ellipse(s * 9.4, -8, 1.7, 1.7, GILT, o(1, { sheen: 1 }));
    p.poly([[-10.6, 4], [10.6, 4], [12, 8.6], [-12, 8.6]], PLUM, o(2, { light: 0.2 })); p.poly([[-12, 8], [12, 8], [12, 10.4], [-12, 10.4]], GILT, o(1, { sheen: 0.7 })); b(-12, 10, 2.8, 5); b(9.2, 10, 2.8, 5);
    p.poly([[-4.6, 7], [0, -1.4], [4.6, 7], [0, 8.2]], NAPKIN, o(2)); p.line([[0, 0], [0, 7.4]], hi ? 0.8 : 1, '#b4a8b4'); for (const [x, y, c] of [[-8, 6, TINSEL], [7.4, 6.4, LEMON], [-6.4, 7.4, '#ff8a9c'], [8.6, 5, TINSEL]]) p.rect(x, y, hi ? 1.2 : 1, hi ? 0.8 : 1, c, FLAT);
  }
  def('emptychair.helm', { icon(p) {
    p.poly([[16.4, 6], [24.6, 24], [16, 26], [7.6, 24]], PLUM, S({ bevel: 5 })); for (const [x, y, c] of [[15.6, 11, LEMON], [18.6, 14.4, TINSEL], [13, 16, TINSEL], [16.6, 18, NAPKIN]]) p.ellipse(x, y, 1.3, 1.3, c, S({ clip: true, bevel: 0 })); p.ellipse(16.4, 5.8, 2.6, 2.4, NAPKIN, S({ bevel: 2 })); for (const [x, y] of [[14, 4], [18.6, 7]]) p.px(x, y, TINSEL, 1, 1); p.px(17, 3.4, LEMON, 1, 1);
    // the paper crown out of the cracker, worn as well
    p.part(LEMON, g => { g.moveTo(6, 27); g.lineTo(4.4, 16.6); g.lineTo(8.6, 21); g.lineTo(11.4, 16.6); g.lineTo(16, 22); g.lineTo(20.6, 16.6); g.lineTo(23.4, 21); g.lineTo(27.6, 16.6); g.lineTo(26, 27); g.quadraticCurveTo(16, 30, 6, 27); }, E({ bevel: 2 })); str(p, '#c08a28', 1, g => { g.moveTo(6, 25); g.quadraticCurveTo(16, 28, 26, 25); }, CLIP); for (const [x, c] of [[10.6, PLUM], [16, TINSEL], [21.4, PLUM]]) p.ellipse(x, 24, 1.2, 1.2, c, FLAT); confetti(p, [[5, 11], [25.4, 9], [8, 7], [26.6, 13]]);
  } });
  def('emptychair.chest', { icon(p) {
    // over the back of the chair, where it has been since
    const GILT = '#d8a850'; for (const x of [4.6, 27.4]) { p.rect(x - 1, 7, 2, 21.6, GILT, S({ bevel: 1 })); p.ellipse(x, 6, 1.7, 1.9, GILT, S({ bevel: 1, sheen: 0.8 })); } p.rect(4, 8, 24, 2.4, GILT, S({ bevel: 1 })); p.rect(4, 23.4, 24, 1.8, GILT, S({ bevel: 1 }));
    p.poly([[10.6, 4.6], [21.4, 4.6], [23.6, 12], [22.4, 18], [24.4, 28.6], [17, 28.6], [16, 26.4], [15, 28.6], [7.6, 28.6], [9.6, 18], [8.4, 12]], PLUM, S({ bevel: 4 })); p.mirror(16, () => { p.limb(9.4, 8, 8.4, 20.6, 3.4, 3.2, INK, CLIP); p.limb(9, 8, 8, 20, 2.4, 2.2, PLUM, S({ bevel: 3, light: 0.1 })); p.rect(5.6, 20, 4.8, 2.2, NAPKIN, S({ bevel: 1 })); });
    p.poly([[12.4, 4.4], [19.6, 4.4], [18.4, 14], [16, 18], [13.6, 14]], NAPKIN, S({ bevel: 1 })); p.mirror(16, () => p.poly([[12.6, 4], [13.6, 9], [16, 18.6], [11.4, 13], [12.4, 11], [10.8, 9.6]], '#6e2e60', S({ bevel: 1, light: 0.25 }))); ln(p, '#5e2a52', [[16, 18], [16, 27]]); p.poly([[13.4, 6.4], [16, 7.6], [18.6, 6.4], [18.6, 9.6], [16, 8.6], [13.4, 9.6]], LEMON, S({ bevel: 1 })); p.px(15, 11, '#8a7a88', 1, 1); p.px(15, 14, '#8a7a88', 1, 1);
    for (const y of [20, 23]) { p.px(13, y, LEMON, 1, 1); p.px(18, y, LEMON, 1, 1); } p.ellipse(20.6, 12, 1.5, 1.4, TINSEL, S({ bevel: 1 })); confetti(p, [[11, 25], [20, 26], [12, 16]]);
  } });
  def('emptychair.amulet', { icon(p) {
    const G = '#d8a8c8'; loop(p, '#e0b458', 11, 1.5, { tex: (x, y) => ((x + y) % 3 ? 0.8 : -1.4) }, 3); for (const [x, r] of [[10, -0.1], [22, 0.1]]) p.with({ x, y: 20, rot: r }, () => { p.ellipse(0, 0, 6.2, 8, '#e0b458', E({ bevel: 2, sheen: 0.8 })); }); p.rect(15, 14, 2, 11, '#b08438', S({ bevel: 1 })); p.ellipse(16, 12, 1.8, 1.6, '#e0b458', E({ bevel: 1 }));
    // hers, and where he was
    p.ellipse(10, 20, 4.2, 6, PLUM, S({ bevel: 0, light: 0.1 })); p.blob([[6.4, 25.4], [7.4, 22.6], [10, 21.6], [12.6, 22.6], [13.6, 25.4], [10, 26.4]], '#5e2a52', S({ bevel: 1, clip: true })); p.ellipse(10, 18.8, 2.7, 3.2, '#5c3428', S({ bevel: 1 })); p.ellipse(10, 19.4, 1.9, 2.4, SKIN, S({ bevel: 1 })); p.px(9, 19, INK, 1, 1); p.px(11, 19, INK, 1, 1);
    p.ellipse(22, 20, 4.2, 6, NAPKIN, S({ bevel: 0 })); p.blob([[18.4, 25.4], [19.4, 22.6], [22, 21.6], [24.6, 22.6], [25.6, 25.4], [22, 26.4]], '#c8bcc4', S({ bevel: 0, clip: true })); p.ellipse(22, 18.8, 2.5, 3, INK, FLAT); ln(p, '#8a7a88', [[20, 16.4], [20.4, 21]]); p.px(4.6, 13, TINSEL, 1, 1);
  } });
  def('emptychair.ring', { icon(p) {
    p.part(NAPKIN, g => { g.moveTo(13, 17); g.quadraticCurveTo(6, 11, 5.6, 5.4); g.lineTo(10.4, 7.6); g.lineTo(12, 3.6); g.lineTo(16, 7); g.lineTo(20, 3.6); g.lineTo(21.6, 7.6); g.lineTo(26.4, 5.4); g.quadraticCurveTo(26, 11, 19, 17); }, S({ bevel: 3, tex: cloth })); for (const [x, y] of [[10.4, 8], [16, 7.4], [21.6, 8]]) p.line([[x, y], [16 + (x - 16) * 0.3, 16]], 1, '#b4a8b8', { clip: true }); p.part(NAPKIN, g => { g.moveTo(13, 21); g.lineTo(9.4, 28); g.lineTo(13.6, 27); g.lineTo(16, 28.8); g.lineTo(18.4, 27); g.lineTo(22.6, 28); g.lineTo(19, 21); }, S({ bevel: 2 })); ln(p, '#b4a8b8', [[16, 22], [16, 28]]);
    p.part('#5e2a52', g => g.ellipse(16, 15.6, 7.4, 2.6, 0, 0, 7), CLIP); p.part('#e8b850', g => { g.moveTo(8.4, 15.4); g.quadraticCurveTo(16, 20, 23.6, 15.4); g.lineTo(23.6, 20.6); g.quadraticCurveTo(16, 25.4, 8.4, 20.6); }, E({ bevel: 2, sheen: 1 })); str(p, PLUM, 1.6, g => { g.moveTo(8.4, 18); g.quadraticCurveTo(16, 22.6, 23.6, 18); }, CLIP); p.ellipse(16, 20, 2.8, 2, '#fff0c0', E({ bevel: 1 }));      // no name on it yet
    confetti(p, [[5, 19], [26, 20.6], [25.4, 14], [7, 24]]);
  } });

})(typeof window !== 'undefined' ? window : globalThis);
