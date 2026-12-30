/* Pictures of what comes along from a burial, part a (js/company-a.js): sprites 'compa_*' in the contract of props.js, and who stands where. Both views draw them through MD.Passing.watch, which hook() puts itself in front of
   when the first descent of such a life begins, and what lies on the floor through MD.SnailArt.trail and .flat, so that neither view has to know them. Everything here only reads run.compA; nothing is remembered and nothing decided.
   MD.CompanyArtA = { hook(), tied(run): is there a ribbon on what he holds, look(id): the sprites of a way }. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props, V = MD.CompanyArtA = { hook() {}, tied: () => false, look: () => [] }; if (!K || !Old) return;
  const n1 = K.noise(47), n2 = K.noise(91), cloth = (x, y) => n1(x >> 1, y >> 1) * 0.35, fold = (x, y) => n2(x >> 2, y >> 1) * 0.6, soil = (x, y) => n1(x >> 1, y >> 1) * 0.9 + n2(x, y) * 0.4, grain = (x, y) => n2(x, y >> 3) * 0.7;
  const INK = '#1c0f1c', BONE = '#e4d8bc', SKIN = '#d9a888', PALE = '#aebfae', GOLD = '#e0b450', IRON = '#8c8a98', SILVER = '#c6ccd8', PAPER = '#f2e8cc', RED = '#b8322e', SOIL = '#7a5238', GRASS = '#6a8a44', WAX = '#ecdfb8', FLAME = '#ffb24a', WOOD = '#8a5a36', ROOT = '#94683e';
  const F0 = { bevel: 0, edge: false, dither: 0 }, B1 = { bevel: 1 }, B2 = { bevel: 2 }, B3 = { bevel: 3 }, dark = (c, t) => K.mix(c, '#140b16', t), DEFS = {}, def = (id, w, h, scale, n, draw) => { DEFS['compa_' + id] = { w, h, scale, n, draw }; };

  /* ================================================================ who and what */
  /* the band: four coats out of one bolt of cloth. at: the head, f: up or down with the beat */
  const COAT = '#8c2c3c', TROUSER = '#33324a';
  const man = (p, f, o) => {
    const y = f; p.rect(16, 50, 6, 13, TROUSER, B2); p.rect(24, 50, 6, 13, TROUSER, B2); p.rect(13, 62, 9, 4, '#241a24', B1); p.rect(24, 62, 9, 4, '#241a24', B1);
    p.blob([[12, 31 + y], [23, 27 + y], [34, 31 + y], [35, 44], [33, 54], [13, 54], [11, 44]], COAT, { bevel: 7, tex: cloth }); for (const q of [34, 39, 44, 49]) p.px(22, q + (q < 45 ? y : 0), GOLD, 2, 2); p.rect(12, 51, 22, 2, GOLD, F0); for (const x of [10, 30]) p.rect(x, 30 + y, 6, 3, GOLD, B1);
    p.ellipse(23, 19 + y, 7, 7.6, o.skin || SKIN, { bevel: 5 }); p.rect(15, 9 + y, 16, 6, COAT, B2); p.rect(15, 13 + y, 16, 2, GOLD, F0); p.rect(14, 15 + y, 18, 2, INK, B1); p.px(22, 9 + y, GOLD, 2, 3); p.px(19, 18 + y, INK, 2, 2); p.px(25, 18 + y, INK, 2, 2);
    if (o.beard) p.blob([[16, 21 + y], [23, 24 + y], [30, 21 + y], [28, 29 + y], [23, 31 + y], [18, 29 + y]], o.beard, B2); if (o.lip) { p.rect(17, 22 + y, 12, 3, o.lip, B1); p.px(16, 21 + y, o.lip, 2, 2); p.px(28, 21 + y, o.lip, 2, 2); }
  };
  const brass = { bevel: 3, sheen: 0.7 }, arm = (p, a, b, c, d) => { p.limb(a, b, c, d, 3.4, 2.8, COAT, B2); p.ellipse(c, d, 2.8, 2.6, SKIN, B1); };
  def('tuba', 52, 68, 0.94, 2, (p, f) => { p.with({ y: 2 }, () => {
    man(p, f, { lip: '#4a3428' }); p.tube([[21, 24 + f], [14, 27], [13, 47], [22, 53], [33, 49], [36, 38], [37, 22]], 3, 4.4, GOLD, brass); p.tube([[17, 34], [18, 46], [28, 46], [30, 36], [24, 32]], 2.2, 2.2, dark(GOLD, 0.15), brass); p.poly([[33, 24], [41, 24], [51, 3 + f], [24, 3 + f]], GOLD, { bevel: 4, sheen: 0.6 }); p.ellipse(37.5, 4 + f, 13.6, 4, dark(GOLD, 0.6), B1); p.ellipse(37.5, 3.4 + f, 13.6, 3.6, dark(GOLD, 0.45), { bevel: 1, edge: false }); arm(p, 13, 34 + f, 19, 41); arm(p, 35, 35 + f, 31, 43); }); });
  def('drum', 52, 68, 0.94, 2, (p, f) => { p.with({ y: 2 }, () => {
    man(p, f, { beard: '#7a3a22' }); p.ellipse(24, 46, 16, 14.6, WOOD, { bevel: 3, tex: grain }); p.ellipse(24, 46, 13.4, 12.2, '#eadfc6', { bevel: 3 }); p.ellipse(24, 46, 8, 7.2, '#d8c8a8', { bevel: 1, edge: false }); p.ellipse(24, 46, 3, 2.8, RED, F0); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.4; p.line([[24 + Math.cos(a) * 13.6, 46 + Math.sin(a) * 12.4], [24 + Math.cos(a) * 16, 46 + Math.sin(a) * 14.6]], 1.4, GOLD); }
    arm(p, 12, 33 + f, 6, 38 - f * 5); p.limb(6, 38 - f * 5, 12, 44 - f * 11, 1.2, 1.2, PAPER, B1); p.ellipse(13, 45 - f * 11, 3.2, 3, '#c8b8a0', B2); arm(p, 35, 33 + f, 42, 32 + f * 6); p.limb(42, 32 + f * 6, 37, 24 + f * 19, 1.2, 1.2, PAPER, B1); p.ellipse(36, 23 + f * 20, 3.2, 3, '#c8b8a0', B2); }); });
  def('trombone', 60, 68, 0.94, 2, (p, f) => { p.with({ x: 12, y: 2 }, () => {
    const s = f ? 9 : 0; man(p, f, { lip: '#8a8078', skin: '#c89478' }); for (const y of [25, 29]) p.limb(24, y + f, -2 - s + 3, y + 6 + f, 1.4, 1.4, GOLD, { bevel: 1, sheen: 0.7 }); p.limb(1 - s, 31 + f, 1 - s, 35 + f, 1.5, 1.5, GOLD, B1); p.limb(24, 24 + f, 37, 20 + f, 1.6, 2, GOLD, B1); p.poly([[34, 18 + f], [34, 23 + f], [46, 29 + f], [46, 11 + f]], GOLD, { bevel: 3, sheen: 0.6 }); p.ellipse(45.6, 20 + f, 2.2, 9, dark(GOLD, 0.45), B1); arm(p, 13, 34 + f, 8 - s, 30 + f); arm(p, 34, 34 + f, 25, 29 + f); }); });
  def('cornet', 48, 68, 0.9, 2, (p, f) => { p.with({ y: 2 }, () => {
    man(p, f, { skin: '#e0b496' }); p.with({ rot: f ? 0.16 : 0, ox: 24, oy: 24 }, () => { p.limb(21, 24 + f, 9, 27 + f, 1.6, 1.8, GOLD, { bevel: 1, sheen: 0.7 }); p.poly([[10, 25 + f], [10, 29 + f], [1, 34 + f], [1, 21 + f]], GOLD, { bevel: 2, sheen: 0.6 }); p.ellipse(1.8, 27.5 + f, 1.6, 6.4, dark(GOLD, 0.45), B1); for (const x of [12, 15, 18]) p.rect(x, 21 + f, 2, 4, SILVER, B1); p.tube([[20, 25 + f], [18, 30 + f], [11, 30 + f], [10, 27 + f]], 1, 1, GOLD, B1); }); arm(p, 12, 34 + f, 14, 28 + f); arm(p, 34, 34 + f, 19, 29 + f); }); });
  /* a note, and two of them holding hands */
  const NOTE = '#ffd87a'; def('note', 14, 20, 0.15, 1, p => { p.rect(8, 2, 2, 14, NOTE, F0); p.poly([[10, 2], [13, 6], [13, 10], [10, 7]], NOTE, F0); p.ellipse(6, 16, 3.6, 2.8, NOTE, F0); });
  def('notes', 22, 20, 0.15, 1, p => { p.rect(7, 3, 2, 13, NOTE, F0); p.rect(18, 2, 2, 13, NOTE, F0); p.poly([[7, 3], [20, 1], [20, 5], [7, 7]], NOTE, F0); p.ellipse(5.4, 16, 3.4, 2.6, NOTE, F0); p.ellipse(16.4, 15, 3.4, 2.6, NOTE, F0); });

  /* the rich man, in what he was buried in. 0 holds out his hand, 1 counts */
  def('richman', 52, 74, 1, 3, (p, f) => {
    const step = f === 2 ? 3 : 0; p.limb(20, 54, 19 - step, 69, 3.4, 2.8, '#3a3644', B2); p.limb(29, 54, 30 + step, 69, 3.4, 2.8, '#3a3644', B2); p.rect(13 - step, 69, 10, 4, INK, B1); p.rect(27 + step, 69, 10, 4, INK, B1);
    p.blob([[14, 33], [25, 28], [36, 33], [39, 48], [37, 60], [31, 62], [26, 54], [21, 62], [13, 60], [11, 47]], '#3c2c48', { bevel: 8, tex: cloth }); p.poly([[21, 31], [29, 31], [30, 50], [20, 50]], '#e8dcc4', B2); p.poly([[20, 40], [30, 40], [31, 52], [19, 52]], '#8a6a2c', B2); for (const y of [43, 48]) p.px(24, y, GOLD, 2, 2); p.tube([[19, 46], [24, 50], [31, 46]], 0.8, 0.8, GOLD, F0);
    p.blob([[12, 33], [20, 29], [23, 38], [19, 44], [14, 41]], '#a89a88', { bevel: 3, tex: soil }); p.blob([[37, 33], [30, 29], [27, 38], [31, 44], [36, 41]], '#a89a88', { bevel: 3, tex: soil }); p.poly([[22, 30], [28, 34], [28, 29], [22, 34]], RED, B1);
    p.ellipse(25, 21, 8, 8.6, PALE, { bevel: 5 }); p.blob([[17, 22], [20, 24], [21, 30], [18, 28]], '#dcdcd0', B1); p.blob([[33, 22], [30, 24], [29, 30], [32, 28]], '#dcdcd0', B1); p.rect(20, 25, 10, 2, '#dcdcd0', B1); p.px(20, 19, INK, 3, 2); p.ellipse(28.6, 20, 3.4, 3.4, GOLD, B1); p.ellipse(28.6, 20, 2.3, 2.3, '#e8f4e8', F0); p.px(28, 20, INK, 2, 2); p.line([[31, 23], [33, 33]], 0.8, GOLD); p.line([[18, 16], [23, 17]], 1.2, '#8c948a');
    p.rect(14, 12, 22, 3, '#241c2c', B1); p.rect(17, 0, 16, 13, '#241c2c', { bevel: 3, sheen: 0.3 }); p.rect(17, 9, 16, 3, '#7a2c44', F0);
    p.limb(36, 36, 42, 47, 3.6, 3, '#3c2c48', B2); p.limb(42, 44, 44, 72, 1.3, 1.1, WOOD, B1); p.ellipse(42, 45, 3, 2.8, GOLD, { bevel: 2, sheen: 0.8 }); p.ellipse(41, 48, 2.8, 2.6, PALE, B1);
    if (f === 1) { p.limb(14, 37, 7, 40, 3.6, 3, '#3c2c48', B2); p.limb(7, 40, 8, 29, 2.9, 2.4, '#3c2c48', B2); p.ellipse(8, 26, 3, 3, PALE, B1); for (const [x, h] of [[5, 5], [8, 7], [11, 6]]) p.limb(x, 25, x, 26 - h, 1.1, 1, PALE, B1); }
    else { p.limb(14, 37, 6, 43, 3.6, 3, '#3c2c48', B2); p.poly([[0, 42], [7, 40], [8, 44], [1, 45]], PALE, B1); for (const x of [0, 3]) p.px(x, 41, PALE, 2, 2); }
  });
  def('spoon', 34, 14, 0.14, 1, p => { p.limb(11, 8, 31, 4, 1.3, 1.8, SILVER, { bevel: 1, sheen: 0.8 }); p.ellipse(7, 8.6, 6.4, 4.2, SILVER, { bevel: 2, sheen: 0.8 }); p.ellipse(7, 8.6, 4.2, 2.4, dark(SILVER, 0.35), { bevel: 1, edge: false }); p.px(4, 7, '#ffffff', 2, 1); p.px(29, 3, '#ffffff', 2, 1); });

  /* the student: 0 and 1 the pencil, 2 looks up at how it lies, 3 on his way */
  def('student', 48, 68, 0.94, 4, (p, f) => {
    const s = f === 3 ? 4 : 0; p.limb(20, 48, 19 - s, 62, 2.6, 2.2, '#4a4454', B2); p.limb(26, 48, 27 + s, 62, 2.6, 2.2, '#4a4454', B2); p.rect(13 - s, 62, 9, 4, '#5a3c2c', B1); p.rect(24 + s, 62, 9, 4, '#5a3c2c', B1);
    p.blob([[14, 30], [23, 26], [32, 30], [34, 44], [33, 54], [13, 54], [12, 44]], '#5c6a50', { bevel: 6, tex: cloth }); p.blob([[14, 27], [23, 25], [32, 27], [31, 32], [23, 33], [15, 32]], '#c08a3a', B2); p.rect(28, 31, 5, 15, '#c08a3a', { bevel: 2, tex: fold }); p.rect(28, 38, 5, 2, RED, F0); p.rect(28, 43, 5, 2, RED, F0);
    p.ellipse(22, 17, 7, 8, '#e2b898', { bevel: 5 }); p.blob([[14, 15], [15, 7], [22, 4], [30, 7], [31, 17], [28, 14], [24, 10], [18, 11]], '#7a4a2a', { bevel: 3, tex: fold }); const e = f === 2 ? 16 : 18; for (const x of [18, 25]) { p.ellipse(x, e, 3.2, 3, INK, F0); p.ellipse(x, e, 2.2, 2, '#e8f0ec', F0); p.px(x - (f === 2 ? 0 : 1), e + (f === 2 ? -1 : 0), INK, 1, 2); } p.px(21, e, INK, 1, 1); p.px(20, 23, '#8a4a40', f === 2 ? 2 : 4, f === 2 ? 2 : 1);
    p.limb(32, 34, 27, 43, 3.2, 2.6, '#5c6a50', B2); p.with({ rot: -0.12, ox: 16, oy: 42 }, () => { p.rect(3, 33, 22, 17, '#4a3020', B2); p.rect(5, 34, 18, 14, PAPER, B1); p.line([[8, 40], [12, 37], [17, 38], [20, 42], [13, 44]], 1.1, INK); p.line([[9, 44], [11, 46], [18, 45]], 1.1, '#8a7a6c'); }); p.ellipse(25, 46, 2.6, 2.4, '#e2b898', B1);
    const q = f === 1 ? [17, 38] : f === 2 ? [9, 26] : [12, 43]; p.limb(14, 34, 8, 40, 3.2, 2.6, '#5c6a50', B2); p.limb(8, 40, q[0] - 2, q[1] + 1, 2.4, 2, '#5c6a50', B1); p.ellipse(q[0] - 1, q[1], 2.4, 2.2, '#e2b898', B1); p.limb(q[0], q[1] - 1, q[0] + 4, q[1] - 7, 0.9, 0.9, GOLD, F0); p.px(28, 12, GOLD, 5, 1);
  });
  /* what he leaves behind: 0 a likeness, 1 a blot */
  def('sheet', 40, 20, 0.17, 2, (p, f) => { p.poly([[8, 2], [38, 3], [32, 18], [1, 16]], PAPER, B1); if (f) { p.blob([[13, 8], [20, 5], [27, 8], [25, 13], [15, 13]], INK, F0); p.px(29, 6, INK, 2, 1); p.px(10, 13, INK, 2, 1); } else { p.ellipse(13, 9, 3.4, 2.4, INK, F0); p.ellipse(13, 9, 2.2, 1.4, PAPER, F0); p.line([[16, 9], [26, 10], [32, 7]], 1.1, INK); p.line([[26, 10], [31, 13]], 1.1, INK); p.line([[19, 9], [21, 5]], 1.1, INK); p.line([[19, 9], [20, 14]], 1.1, INK); } });

  /* the eleven, in four chairs. 0 sits, 1 has something to say about it */
  const chair = (p, c) => { p.rect(9, 20, 5, 46, dark(WOOD, 0.35), { bevel: 2, tex: grain }); p.rect(38, 20, 5, 46, dark(WOOD, 0.35), { bevel: 2, tex: grain }); p.blob([[10, 44], [10, 14], [18, 7], [26, 4], [34, 7], [42, 14], [42, 44]], WOOD, { bevel: 3, tex: grain }); p.blob([[14, 42], [14, 17], [26, 9], [38, 17], [38, 42]], c, { bevel: 4, tex: cloth }); p.ellipse(26, 6, 3, 2.6, GOLD, B1); };
  const skull = (p, x, y, f) => { p.blob([[x - 7, y - 3], [x - 4, y - 8], [x + 4, y - 8], [x + 7, y - 3], [x + 6, y + 3], [x + 4, y + 6], [x - 4, y + 6], [x - 6, y + 3]], BONE, { bevel: 4 }); for (const u of [-3, 3]) p.ellipse(x + u, y - 0.6, 2.1, 2.3, INK, F0); p.px(x - 1, y + 3, INK, 2, 1); p.rect(x - 4, y + 6 + (f ? 2 : 0), 8, 3, BONE, B1); if (f) p.rect(x - 3, y + 6, 6, 2, INK, F0); for (const u of [-2, 0, 2]) p.px(x + u, y + 5, '#7a6a58', 1, 1); };
  const gown = (p, c) => { p.blob([[15, 32], [26, 27], [37, 32], [39, 44], [43, 54], [44, 66], [8, 66], [9, 54], [13, 44]], c, { bevel: 8, tex: fold }); for (const x of [18, 34]) p.rect(x - 4, 65, 9, 4, INK, B1); }, hand = (p, x, y) => p.ellipse(x, y, 2.6, 2.4, BONE, B1);
  def('kin', 52, 70, 0.92, 2, (p, f) => {      // the great-aunt, knitting something for somebody else
    chair(p, '#6a3448'); gown(p, '#4a3c5c'); skull(p, 26, 21, f); p.blob([[17, 21], [18, 12], [26, 8], [34, 12], [35, 21], [32, 15], [26, 13], [20, 15]], '#e8e0d0', { bevel: 3, tex: fold }); p.poly([[20, 29], [26, 32], [32, 29], [30, 35], [22, 35]], '#e8e0d0', B1); p.ellipse(26, 32, 2, 2, GREEN, B1);
    p.blob([[20, 47], [32, 47], [34, 62], [28, 64], [19, 61]], RED, { bevel: 3, tex: soil }); for (const y of [51, 55, 59]) p.rect(20, y, 13, 1, PAPER, F0); p.line([[13, 40 + f * 3], [30, 49]], 1.4, SILVER); p.line([[39, 43 - f * 3], [22, 49]], 1.4, SILVER); p.limb(15, 36, 19, 45, 3.4, 2.6, '#4a3c5c', B2); p.limb(37, 36, 33, 45, 3.4, 2.6, '#4a3c5c', B2); hand(p, 20, 46 + f); hand(p, 32, 47 - f);
  });
  const GREEN = '#5f8a78';
  def('kin1', 52, 70, 0.92, 2, (p, f) => {      // the uncle with the ear trumpet
    chair(p, '#3c4a3c'); p.rect(15, 52, 9, 15, '#3a3a48', B2); p.rect(28, 52, 9, 15, '#3a3a48', B2); p.rect(12, 65, 12, 4, INK, B1); p.rect(28, 65, 12, 4, INK, B1); p.blob([[14, 33], [26, 28], [38, 33], [39, 48], [37, 56], [15, 56], [13, 48]], '#6a5a3c', { bevel: 7, tex: cloth }); p.poly([[22, 30], [30, 30], [26, 42]], PAPER, B1); p.poly([[24, 31], [28, 31], [27, 40], [25, 40]], RED, F0);
    skull(p, 26, 21, f); p.blob([[18, 25], [20, 26], [20, 32], [16, 30]], '#d8d4cc', B1); p.blob([[34, 25], [32, 26], [32, 32], [36, 30]], '#d8d4cc', B1); p.rect(21, 25, 10, 2, '#d8d4cc', B1); p.limb(34, 21, 41, 18 - f, 1.4, 2, GOLD, { bevel: 1, sheen: 0.6 }); p.poly([[39, 16 - f], [41, 20 - f], [51, 21 - f], [48, 8 - f]], GOLD, { bevel: 3, sheen: 0.6 }); p.ellipse(49.4, 14.6 - f, 2, 6.4, dark(GOLD, 0.5), B1); p.limb(37, 37, 44, 30, 3.4, 2.6, '#6a5a3c', B2); p.limb(44, 30, 39, 20 - f, 2.6, 2.2, '#6a5a3c', B1); hand(p, 39, 19 - f); p.limb(15, 37, 12, 48, 3.4, 2.6, '#6a5a3c', B2); hand(p, 13, 50);
  });
  def('kin2', 52, 70, 0.92, 2, (p, f) => {      // the grandfather: a beard, a rug, a pipe that went out in the spring of his death
    chair(p, '#5c4428'); p.blob([[14, 33], [26, 28], [38, 33], [40, 50], [12, 50]], '#34384c', { bevel: 7, tex: cloth }); p.blob([[9, 50], [26, 46], [43, 50], [45, 66], [7, 66]], '#7c4434', { bevel: 5, tex: fold }); for (const x of [15, 24, 33]) p.rect(x, 48, 3, 18, '#c0a050', { bevel: 0, edge: false, clip: true }); p.rect(8, 56, 36, 3, '#3c5044', { bevel: 0, edge: false, clip: true }); for (const x of [17, 35]) p.rect(x - 4, 65, 9, 4, INK, B1);
    skull(p, 26, 20, f); p.blob([[18, 24], [22, 25], [30, 25], [34, 24], [33, 36], [26, 44], [19, 36]], '#cfccc4', { bevel: 4, tex: fold }); p.rect(20, 10, 12, 4, '#7c2c3c', B2); p.ellipse(26, 9, 6, 3, '#7c2c3c', B2); p.line([[32, 10], [37, 14]], 1, GOLD); p.limb(21, 27, 13, 31, 1.1, 1.1, INK, B1); p.poly([[9, 27], [14, 27], [14, 33], [10, 33]], '#6a3c24', B1); p.limb(15, 37, 11, 38, 3, 2.6, '#34384c', B1); hand(p, 11, 35); if (f) { p.limb(37, 37, 45, 32, 3.4, 2.6, '#34384c', B2); hand(p, 46, 30); p.limb(46, 29, 46, 22, 1.2, 1, BONE, B1); } else { p.limb(37, 37, 39, 48, 3.4, 2.6, '#34384c', B2); hand(p, 38, 50); }
  });
  def('kin3', 52, 70, 0.92, 2, (p, f) => {      // the cousin, behind a fan, looking through something on a stick
    chair(p, '#3c3456'); gown(p, '#3c5c54'); p.tube([[20, 32], [26, 36], [32, 32]], 1.4, 1.4, PAPER, B1); skull(p, 26, 21, 0); p.blob([[18, 18], [17, 9], [26, 2], [35, 9], [34, 18], [30, 13], [22, 13]], '#c0b8b0', { bevel: 4, tex: fold }); p.ellipse(26, 4, 4, 3.4, '#c0b8b0', B2); p.limb(31, 5, 38, 0, 1.6, 0.8, RED, B1);
    for (const x of [23, 30]) { p.ellipse(x, 20.6, 3.4, 3.2, GOLD, B1); p.ellipse(x, 20.6, 2.3, 2.1, '#dfeee8', F0); p.px(x, 20, INK, 2, 2); } p.line([[33, 22], [40, 32]], 1.2, GOLD); p.limb(37, 37, 42, 36, 3.2, 2.4, '#3c5c54', B1); hand(p, 41, 33);
    p.with({ rot: f ? -0.5 : 0.05, ox: 14, oy: 44 }, () => { p.part(PAPER, c => { c.moveTo(14, 44); c.arc(14, 44, 14, Math.PI * 1.02, Math.PI * 1.72); c.closePath(); }, B1); for (let i = 0; i < 5; i++) { const a = Math.PI * (1.06 + i * 0.155); p.line([[14, 44], [14 + Math.cos(a) * 13, 44 + Math.sin(a) * 13]], 0.9, '#8a5a6a'); } }); p.limb(15, 36, 13, 43, 3.2, 2.4, '#3c5c54', B1); hand(p, 14, 45);
  });

  /* a leech. 0 stretched, 1 bunched up, 2 and 3 on its hind end, waving */
  def('leech', 30, 30, 0.27, 4, (p, f) => {
    const c = '#6e3444', o = { bevel: 3, sheen: 0.6 }; if (f < 2) { if (f) { p.tube([[5, 26], [10, 21], [15, 15], [20, 21], [25, 26]], 3, 3.6, c, o); p.tube([[9, 22], [15, 14], [20, 20]], 0.7, 0.7, '#c88a4a', F0); } else { p.tube([[2, 26], [10, 25], [20, 25], [28, 26]], 2.6, 3.8, c, o); p.line([[5, 24], [24, 23]], 1.1, '#c88a4a'); } p.px(f ? 3 : 1, 24, '#fff2d0', 2, 2); p.px(f ? 3 : 1, 25, INK, 1, 1); return; }
    const s = f === 2 ? -5 : 5; p.ellipse(15, 27, 6, 2.6, c, o); p.tube([[15, 26], [15 - s * 0.3, 19], [15 + s * 0.4, 12], [15 + s, 6]], 4.2, 3, c, o); p.tube([[15, 24], [15 - s * 0.3, 18], [15 + s * 0.4, 12], [15 + s, 8]], 0.8, 0.8, '#c88a4a', F0); p.ellipse(15 + s, 5, 3.6, 3.2, c, o); for (const u of [-2, 1]) { p.px(14.6 + s + u, 3, '#fff2d0', 2, 2); p.px(15 + s + u, 4, INK, 1, 1); } p.px(14 + s, 7, '#f0a0a0', 3, 1);
  });
  /* the earth he brought: 0 for whole, 1, 2 for what is left of it */
  def('heap', 120, 40, 0.42, 3, (p, f) => {
    const h = [0, 8, 16][f]; p.blob([[2, 39], [12, 30 + h * 0.4], [28, 17 + h * 0.8], [46, 11 + h], [64, 8 + h], [82, 14 + h], [100, 24 + h * 0.6], [117, 39]], SOIL, { bevel: 12, tex: soil }); for (const [x, y, r] of [[6, 37, 4], [22, 35, 3], [40, 36, 3.6], [71, 36, 4.4], [94, 36, 3.4], [113, 37, 3.4]]) p.ellipse(x, y, r, r * 0.75, dark(SOIL, 0.12), B2); for (const [x, y] of [[34, 26], [58, 23], [80, 27], [50, 33], [92, 31]]) p.ellipse(x, y + h * 0.3, 2.6, 2, '#9a8c80', B1);
    if (f < 2) for (const x of [46, 52, 58, 66, 72]) { const y = 12 + h + Math.abs(x - 62) * 0.12; p.line([[x, y], [x - 3, y - 7]], 1.6, GRASS); p.line([[x, y], [x + 1, y - 9]], 1.6, '#8aa856'); p.line([[x, y], [x + 4, y - 5]], 1.6, GRASS); }
    p.tube([[82, 20 + h], [87, 15 + h], [92, 19 + h], [95, 14 + h]], 1.8, 1.5, '#d08a80', B1);      // somebody lives in it
  });
  /* the root: out of the floor, up, and round. 0 to 2 as it comes, 3 and 4 while he pulls */
  def('root', 56, 44, 0.42, 5, (p, f) => {
    const o = { bevel: 2, tex: grain }; p.blob([[4, 43], [12, 38], [28, 36], [44, 38], [52, 43]], SOIL, { bevel: 2, tex: soil }); if (!f) { p.limb(20, 41, 17, 31, 3, 1.4, ROOT, o); p.limb(36, 41, 40, 34, 2.4, 1.2, ROOT, o); return; }
    if (f === 1) { p.tube([[17, 42], [12, 31], [16, 20], [25, 17]], 4, 1.6, ROOT, o); p.tube([[39, 42], [43, 33], [38, 26]], 3.2, 1.4, ROOT, o); return; }
    const s = f === 3 ? 2 : f === 4 ? -2 : 0; p.tube([[42, 42], [48, 31], [42, 22 - s], [30, 19]], 3.4, 1.8, dark(ROOT, 0.2), o); p.tube([[14, 42], [7, 30], [12, 17 + s], [27, 13 + s], [40, 18], [41, 27], [29, 31], [18, 27]], 4.6, 1.5, ROOT, o); p.limb(8, 27, 2, 21 + s, 1.6, 0.8, ROOT, B1); p.limb(33, 14 + s, 38, 7 + s, 1.6, 0.8, ROOT, B1); p.poly([[38, 7 + s], [46, 2 + s], [47, 8 + s], [41, 10 + s]], GRASS, B1); p.poly([[2, 21 + s], [0, 13 + s], [6, 15 + s]], GRASS, B1);
  });
  def('sprout', 24, 30, 0.33, 3, (p, f) => { p.blob([[2, 29], [8, 26], [16, 26], [22, 29]], SOIL, { bevel: 1, tex: soil }); const h = [6, 13, 20][f]; p.tube([[11, 28], [8, 28 - h * 0.4], [13, 28 - h * 0.75], [11, 28 - h]], 2.6, 1.1, ROOT, B1); if (f) { p.poly([[11, 28 - h], [4, 24 - h], [3, 30 - h], [8, 31 - h]], GRASS, B1); p.poly([[12, 28 - h], [19, 25 - h], [20, 31 - h], [15, 31 - h]], '#8aa856', B1); } });
  /* one of the box, on a saucer somebody will miss */
  def('candle', 26, 48, 0.42, 3, (p, f) => {
    p.ellipse(13, 44, 12, 3.6, '#d8d4dc', { bevel: 2, sheen: 0.4 }); p.ellipse(13, 43, 8, 2.2, '#9a94a4', { bevel: 1, edge: false }); p.blob([[7, 44], [9, 40], [9, 18], [17, 18], [17, 40], [20, 44], [13, 45.4]], WAX, B3); p.limb(9, 20, 8, 29, 1.4, 1.9, WAX, { bevel: 1, edge: false }); p.limb(17, 20, 18, 25, 1.2, 1.6, WAX, { bevel: 1, edge: false }); p.rect(12, 14, 2, 4, INK, F0);
    const s = [0, 1.4, -1.2][f], H = [12, 13.6, 12.4][f], fl = (w, h, c, way) => way(c, g => { g.moveTo(13 - w * 0.4, 16); g.quadraticCurveTo(13 - w, 16 - h * 0.45, 13 + s, 16 - h); g.quadraticCurveTo(13 + w, 16 - h * 0.45, 13 + w * 0.4, 16); }); fl(5, H, FLAME, (c, g) => p.part(c, g, F0)); p.glow(13, 11, 0.5, FLAME, 11); fl(5, H, FLAME, p.glowPath.bind(p)); fl(2.6, H * 0.55, '#fff2c0', p.glowPath.bind(p));
  });
  def('flies', 34, 26, 0.24, 3, (p, f) => { for (let i = 0; i < 6; i++) { const a = i * 1.9 + f * 2.2, x = Math.round(17 + Math.cos(a) * (6 + (i * 5 + f * 3) % 9)), y = Math.round(13 + Math.sin(a * 1.3) * (4 + (i * 3 + f * 5) % 7)); p.px(x, y, '#16101a', 3, 2); p.px(x + (f & 1 ? -1 : 2), y - 1, '#c8d0c8', 2, 1); } });
  /* the smell, as far as it can be painted */
  def('stink', 20, 44, 0.4, 3, (p, f) => { for (const [x, o, c] of [[6, 0, '#a8c04a'], [14, 2, '#8aa63c']]) { const l = []; for (let y = 3 + o * 2; y < 42 - o * 3; y += 1) l.push([x + Math.sin(y * 0.33 + f * 2.1 + o) * 2.8, y]); p.line(l, 2.4, c); } });
  def('puff', 44, 38, 0.5, 3, (p, f) => { const r = [6, 10, 13][f]; for (const [x, y, k] of [[22, 20, 1], [13, 24, 0.7], [31, 23, 0.75], [18, 12, 0.6], [28, 13, 0.55]]) if (f < 2 || k < 0.8) p.ellipse(22 + (x - 22) * (0.5 + f * 0.35), 20 + (y - 20) * (0.5 + f * 0.35), r * k, r * k * 0.85, ['#d8d0cc', '#b8b0ae', '#8e8688'][f], { bevel: 4, dither: 1.4, edge: false }); for (const [x, y] of [[8, 10], [37, 12], [34, 31], [9, 31]]) p.px(x, y, '#ff8a3c', 2, 2); });
  def('flake', 6, 6, 0.05, 1, p => p.rect(1, 1, 4, 3, '#b4acaa', F0)); def('clod', 10, 9, 0.08, 1, p => p.blob([[1, 6], [3, 1], [8, 2], [9, 7], [4, 8]], SOIL, B1));

  const memo = {}, was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get, weapon: Old.weapon }, of = id => (Object.prototype.hasOwnProperty.call(DEFS, id) ? DEFS[id] : null);
  Old.has = id => !!of(id) || was.has.call(Old, id); Old.ids = () => was.ids.call(Old).concat(Object.keys(DEFS)); Old.variants = id => (of(id) ? [id] : was.variants.call(Old, id)); Old.frames = id => { const d = of(id); return d ? d.n : was.frames.call(Old, id); };
  Old.get = function (id, frame, flame) { const d = of(id); if (!d) return was.get.call(Old, id, frame, flame); const f = (((frame | 0) % d.n) + d.n) % d.n, k = id + '/' + f; return memo[k] || (memo[k] = Object.assign(K.draw(d.w, d.h, p => d.draw(p, f)), { scale: d.scale, lift: 0, frames: d.n })); };

  /* ---------- the ribbon of a wreath and one lily, still tied to what they folded his hands round */
  V.tied = run => !!(run && run.compA && run.compA.way === 'arms');
  Old.weapon = function (type, tier, frame) {
    const s = was.weapon.call(Old, type, tier, frame); if (!s || !s.color || !V.tied(MD.run)) return s; const k = 'tied/' + type + tier + frame; if (memo[k]) return memo[k];
    const g = frame === 'swing' ? [s.w * 0.62, s.h * 0.63] : [s.w * 0.69, s.h * 0.74], tip = s.tip || [s.w * 0.4, s.h * 0.2], x = g[0] + (tip[0] - g[0]) * 0.36, y = g[1] + (tip[1] - g[1]) * 0.36, t = K.draw(s.w, s.h, p => {
      const R = '#2c2232', E = '#c8a24c', tail = (l, c) => { p.poly(l, R, { bevel: 2, tex: fold }); p.line(c, 1.2, E); }; tail([[x - 3, y], [x - 15, y + 17], [x - 19, y + 33], [x - 12, y + 30], [x - 8, y + 34], [x + 3, y + 5]], [[x - 4, y + 5], [x - 11, y + 18], [x - 14, y + 29]]); tail([[x + 1, y + 1], [x - 1, y + 19], [x + 3, y + 30], [x + 7, y + 25], [x + 12, y + 28], [x + 7, y + 3]], [[x + 3, y + 5], [x + 4, y + 18], [x + 8, y + 25]]);
      p.blob([[x, y], [x - 10, y - 9], [x - 17, y - 5], [x - 14, y + 4]], R, { bevel: 3 }); p.blob([[x, y], [x + 9, y - 9], [x + 17, y - 5], [x + 13, y + 5]], R, { bevel: 3 }); p.line([[x - 14, y - 4], [x - 4, y - 1]], 1.2, E); p.line([[x + 14, y - 4], [x + 4, y - 1]], 1.2, E);
      const X = x + 1, Y = y - 2; for (const [a, b] of [[-10, -9], [-3, -14], [7, -12], [-12, 0], [10, -3]]) p.blob([[X, Y + 2], [X + a * 0.5 - b * 0.25, Y + b * 0.5 + a * 0.25], [X + a, Y + b], [X + a * 0.5 + b * 0.25, Y + b * 0.5 - a * 0.25]], '#f4efe4', B2); p.ellipse(X, Y, 3, 3, '#e8c84a', B1);
    }), c = K.cv(s.w, s.h), q = c.getContext('2d'); q.drawImage(s.color, 0, 0); q.drawImage(t.color, 0, 0); return memo[k] = Object.assign({}, s, { color: c });
  };

  /* ================================================================ where they are */
  const LOOKS = { cremated: ['puff', 'flake'], atsea: [], vault: ['kin', 'kin1', 'kin2', 'kin3'], arms: [], bog: ['flies', 'stink'], mound: ['heap', 'clod'], candles: ['candle'], bled: ['leech'], science: ['student', 'sheet'], richman: ['richman', 'spoon'], undertree: ['root', 'sprout'], withband: ['trombone', 'tuba', 'drum', 'cornet', 'note', 'notes'] }; V.look = id => (LOOKS[id] || []).map(l => 'compa_' + l);
  const MEN = { vault: 1, science: ['student'], richman: ['richman'], withband: LOOKS.withband.slice(0, 4) }, TAU = Math.PI * 2, turn = (a, b) => { const d = (a - b) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; }, clamp = MD.clamp;
  let kit = null, Z = null, calm = false; const TV = MD.TradeView; if (TV && TV.bind) { const bind = TV.bind; TV.bind = k => { bind(k); kit = k; }; }      // the tools of the renderer, which it lends to js/gfx/trades-art.js
  const pool = [], out = []; for (let i = 0; i < 40; i++) pool.push({ id: '', frame: 0, x: 0, z: 0, y: 0, k: 1, flip: 1, roll: 0, alpha: 1, lit: 1, light: null });
  const put = (id, frame, x, z, y, o) => { if (out.length >= 48 || put.n >= pool.length) return; const q = pool[put.n++]; q.id = 'compa_' + id; q.frame = frame; q.x = x; q.z = z; q.y = y; q.k = o && o.k || 1; q.flip = o && o.flip || 1; q.roll = o && o.roll || 0; q.alpha = o && o.alpha != null ? o.alpha : 1; q.lit = o && o.lit || 1.25; q.light = o && o.light || null; out.push(q); };
  const open = (M, x, y) => { const a = Math.floor(x), b = Math.floor(y); return a >= 0 && b >= 0 && a < M.w && b < M.h && !M.cells[b * M.w + a] && !(M._blocked && M._blocked[b * M.w + a]); }, sees = (M, x, y, a, b) => { const n = Math.ceil(Math.hypot(a - x, b - y) / 0.15); for (let i = 1; i < n; i++) if (M.cells[Math.floor(y + (b - y) * i / n) * M.w + Math.floor(x + (a - x) * i / n)]) return false; return true; }, room = (M, x, y) => M._rid[Math.floor(y) * M.w + Math.floor(x)];

  /* n places that can be seen from (x, y) past those who stand there, rather before him than beside him: a phone shows a narrow piece of the room */
  function gaps(M, x, y, face, n, others, wide) {
    const l = [], r0 = room(M, x, y), stuff = M.props.filter(p => p.state !== 'hidden' && p.type !== 'trapspikes'), ok = (a, b) => { for (const u of [-0.2, 0.2]) for (const v of [-0.2, 0.2]) if (!open(M, a + u, b + v) || r0 >= 0 && room(M, a + u, b + v) !== r0) return false; return sees(M, x, y, a, b) && stuff.every(p => Math.hypot(p.x - a, p.y - b) > 0.42); };
    for (let i = 0; i < n; i++) {
      let best = null, least = 1e9; for (const r of [2.4, 2.8, 3.2, 3.6, 4.1, 4.6, 2]) for (let k = -11; k <= 11; k++) {
        const t = k * 0.06, a = x + Math.cos(face + t) * r, b = y + Math.sin(face + t) * r; let cost = Math.max(0, Math.abs(t) - 0.25) * 2.4 + Math.abs(r - 3) * 0.22 + (Math.hypot(a - x, b - y) < 1.5 ? 1 : 0); if (cost >= least) continue;
        for (const [ox, oy, w] of others) { const d = Math.hypot(ox - x, oy - y) || 1; if (d > r + 0.2) { if (Math.hypot(ox - a, oy - b) < 0.5) cost += 2; if (w > 1.4 && Math.abs(turn(Math.atan2(oy - y, ox - x), face + t)) < 0.23) cost += 1.6; continue; } const need = 0.42 * w / d + 0.24 / r, g = Math.abs(turn(Math.atan2(oy - y, ox - x), face + t)); if (g < need) cost += (1 - g / need) * 2.2; if (Math.hypot(ox - a, oy - b) < 0.55) cost += 2; }
        for (const p of stuff) { const d = Math.hypot(p.x - x, p.y - y); if (d < r && d > 0.3 && Math.abs(turn(Math.atan2(p.y - y, p.x - x), face + t)) < 0.3 / d) cost += 0.7; } for (const q of l) { const g = Math.hypot(q[0] - a, q[1] - b); if (g < wide) cost += (1 - g / wide) * 6; }
        if (cost < least && ok(a, b)) { least = cost; best = [a, b]; }
      }
      if (best) l.push(best);
    }
    return l;
  }
  const bulk = e => (e.boss ? 2.2 : e.champion ? 1.2 : 1);
  /* the next room with somebody in it, or the one with the stairs: where he will come in, which way he will look, who is there */
  function next(run) {
    const M = run.map, h = run.hero, w = M.w, near = MD.MapGen.flood(M, Math.floor(h.x), Math.floor(h.y)); let to = null, far = 1e9; const l = run.enemies.filter(e => !e.dead && e._pack >= 0);
    for (const e of l) { const d = near[Math.floor(e._y) * w + Math.floor(e._x)]; if (d >= 0 && d < far) { far = d; to = e; } } const pack = to ? l.filter(e => e._pack === to._pack) : []; if (!to && !(to = M.exit)) return null;
    const tx = to._x == null ? to.x : to._x, ty = to._y == null ? to.y : to._y, rid = room(M, tx, ty); if (rid < 0) return null; let a = Math.floor(tx), b = Math.floor(ty), g = 0; let ex = a, ey = b;      // back along the way he will come, as long as it is this room
    while (near[b * w + a] > 0 && g++ < 400) { const q = near[b * w + a] - 1; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (near[(b + j) * w + a + i] === q) { a += i; b += j; break; } if (M._rid[b * w + a] !== rid) break; ex = a; ey = b; }
    let cx = tx, cy = ty; if (pack.length) { cx = pack.reduce((s, e) => s + e._x, 0) / pack.length; cy = pack.reduce((s, e) => s + e._y, 0) / pack.length; } return { x: ex + 0.5, y: ey + 0.5, face: Math.atan2(cy - ey - 0.5, cx - ex - 0.5), others: pack.map(e => [e._x, e._y, bulk(e)]) };
  }
  function men(run, v) {
    const l = v.way === 'vault' ? [['kin', 'kin1', 'kin2', 'kin3'][MD.CompanyA.KIN[v.kin | 0][1]]] : MEN[v.way]; if (!l) return; const M = run.map, h = run.hero, t = run.time, sits = v.way === 'vault', fighting = run.state === 'combat', c = Math.cos(h.ang), s = Math.sin(h.ang);
    if (!Z.men) Z.men = l.map((look, i) => ({ look, x: 0, y: 0, tx: 0, ty: 0, on: false, since: 0, i })); const G = Z.men, shown = q => { const dx = q.x - h.x, dy = q.y - h.y, d = Math.hypot(dx, dy); return q.on && d < 7 && dx * c + dy * s > -0.2 && sees(M, h.x, h.y, q.x, q.y); };
    if (fighting && v.at && Z.seq !== v.seq) {      // they find a place from which something can be seen
      Z.seq = v.seq; const act = run.enemies.filter(e => e.active && !e.dead), n = act.length || 1, cx = act.reduce((a, e) => a + e.home.x, 0) / n, cy = act.reduce((a, e) => a + e.home.y, 0) / n, face = Math.atan2(cy - v.at[1], cx - v.at[0]); if (!(sits && !v.owed && G[0].on && t - v.t > 0.5)) { const at = gaps(M, v.at[0], v.at[1], face, G.length, act.map(e => [e.home.x, e.home.y, bulk(e)]), 0.55);
        G.forEach((q, i) => { const p = at[i]; if (!p) { if (!q.on || Math.hypot(q.x - h.x, q.y - h.y) > 5) q.on = false; return; } const near = q.on && Math.hypot(q.x - p[0], q.y - p[1]) < 3.2 && room(M, q.x, q.y) === room(M, p[0], p[1]); q.tx = p[0]; q.ty = p[1]; if (sits) { if (!near || Math.hypot(q.x - p[0], q.y - p[1]) > 0.7) { q.x = p[0]; q.y = p[1]; q.since = t; } else { q.tx = q.x; q.ty = q.y; } } else if (!near) { q.x = p[0]; q.y = p[1]; q.since = t; } q.on = true; }); }
    } else if (!fighting && (Z.look -= 1) < 0 && !(sits && !v.owed)) {      // and are in the next room before him, once he has turned his back
      Z.look = 12; if (G.every(q => !shown(q))) { const to = next(run); if (to && !(Math.hypot(to.x - h.x, to.y - h.y) < 1.5)) { const key = to.x + '/' + to.y; if (key !== Z.room || !G[0].on) { const at = gaps(M, to.x, to.y, to.face, G.length, to.others, 0.55); G.forEach((q, i) => { q.on = !!at[i]; if (at[i]) { q.x = q.tx = at[i][0]; q.y = q.ty = at[i][1]; q.since = -9; } }); if (G.some(shown)) for (const q of G) q.since = t; Z.room = key; } } }
    }
    if (v.drawn && v.drawn !== Z.drawn && G[0].on) { Z.drawn = v.drawn; const q = G[0], d = Math.hypot(v.drawn.x - h.x, v.drawn.y - h.y) || 1, x = h.x + (v.drawn.x - h.x) / d * (d + 0.6), y = h.y + (v.drawn.y - h.y) / d * (d + 0.6); if (open(M, x, y)) { q.tx = x; q.ty = y; } }
    for (const q of G) {
      if (!q.on) continue; const dx = q.tx - q.x, dy = q.ty - q.y, d = Math.hypot(dx, dy), go = d > 0.02 && !calm; if (d > 0.02) { const m = calm ? d : Math.min(d, Z.dt * 1.5); q.x += dx / d * m; q.y += dy / d * m; }
      const a = clamp((t - q.since) / 0.4, 0, 1), hop = go ? Math.abs(Math.sin(t * 9)) * 0.03 : 0, beat = Math.floor(t * 3.2) & 1; let f = 0, roll = 0;
      if (v.way === 'withband') { f = calm ? 0 : (beat + q.i) & 1; if (fighting && t < (v.until || 0) && !calm) roll = (f ? 1 : -1) * 0.05; } else if (v.way === 'science') f = go ? 3 : calm ? 0 : Math.floor(t * 0.4) % 4 === 3 ? 2 : Math.floor(t * 4) & 1; else if (v.way === 'richman') f = go ? 2 : Math.floor(t * 0.5) & 1; else { f = t - v.t < 1.6 ? 1 : calm ? 0 : Math.floor(t * 0.7) % 5 === 4 ? 1 : 0; const hit = t - v.t; if (hit < 0.5 && !calm) roll = Math.sin(hit * 40) * 0.1 * (1 - hit * 2); }
      put(q.look, f, q.x, q.y, hop, { alpha: a, roll, lit: 1.5 });
      if (v.way === 'withband' && !calm) for (let k = 0; k < 2; k++) { const u = (t * 0.45 + q.i * 0.37 + k * 0.5) % 1; if (q.i % 2 === k) put(k ? 'notes' : 'note', 0, q.x + -s * Math.sin(u * 7 + q.i) * 0.08, q.y + c * Math.sin(u * 7 + q.i) * 0.08, 0.95 + u * 0.35, { alpha: a * Math.min(1, u * 5, (1 - u) * 3), lit: 1.9 }); }
    }
  }

  /* ---------- on the floor: single pixels, 32 to a tile. [x, y, colour, since] */
  const GRID = 32, INKS = [[0.66, 0.63, 0.62, '#a8a2a0'], [0.5, 0.8, 0.95, '#a8d8e8'], [0.5, 0.31, 0.19, '#7e5434']], MOST = 190, REACH = 5.5, FOOT = ['x.x', '.xx', 'xxx', 'xxx', '.xx', '.x.', '.xx', 'xxx', '.xx'], q24 = v => (Math.floor(v * GRID) + 0.5) / GRID;
  const dab = (x, y, c, t) => { Z.dabs.push([q24(x), q24(y), c, t]); if (Z.dabs.length > MOST) Z.dabs.shift(); };
  function print(x, y, ang, side, t) { const c = Math.cos(ang), s = Math.sin(ang), had = new Set(); FOOT.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '.') return; const u = (4 - j) / GRID, v = ((side < 0 ? 2 - i : i) - 1) / GRID + side * 0.09, X = q24(x + c * u - s * v), Y = q24(y + s * u + c * v), k = X + '/' + Y; if (!had.has(k)) { had.add(k); dab(X, Y, 1, t); } })); }
  const shade = (d, x, y, dist) => { const k = 0.12 + 1.15 / (1 + dist * dist * 0.35); return d[2] === 1 ? k * (Math.sin((d[0] * 31 + d[1] * 17) + (x + y) * 4) > 0.55 ? 1.7 : 0.75) : k * 0.8; }, fade = (d, t) => (d[2] === 1 ? clamp((26 - (t - d[3])) / 8, 0, 1) : 1) * clamp((t - d[3]) / 0.12, 0, 1);
  /* whatever comes down off him as he goes. In the full view particles of the renderer, in the plain one small pictures */
  function crumbs(run, v, c, s) {
    const h = run.hero, ash = v.way === 'cremated', M = run.map, dt = Z.dt; if (calm || run.state !== 'walk' && run.state !== 'combat') return; const rnd = (a, b) => a + Math.random() * (b - a), spot = () => { const f = rnd(0.7, 1.5), w = rnd(-0.42, 0.42) * f * 0.7; return [h.x + c * f - s * w, h.y + s * f + c * w]; };
    Z.fall += dt * (ash ? 15 : 3); while (Z.fall >= 1) {
      Z.fall--; const [x, y] = spot(); if (!open(M, x, y)) continue; if (Math.random() < (ash ? 0.3 : 0.7)) dab(x, y, ash ? 0 : 2, run.time + (ash ? 1.6 : 0.4));
      if (kit && !MD.FlatView.up) { const p = kit.part(x, rnd(0.8, 1.1), y, ash ? (Math.random() < 0.12 ? '#ff8a3c' : Math.random() < 0.5 ? '#c4bcb8' : '#8c8486') : Math.random() < 0.5 ? SOIL : '#5c3c28', ash ? 3 : 0.9, ash ? rnd(0.009, 0.019) : rnd(0.014, 0.032)); p.add = 0; p.lit = true; if (ash) { p.vy = -0.36; p.wob = 0.2; } else { p.grav = 5; p.bounce = true; } } else if (Z.air.length < 14) Z.air.push([x, y, rnd(0.8, 1.1), ash ? -0.36 : 0, ash]);
    }
    for (let i = Z.air.length; i--;) { const a = Z.air[i]; if (!a[4]) a[3] -= 5 * dt; a[2] += a[3] * dt; if (a[2] <= 0) Z.air.splice(i, 1); else put(a[4] ? 'flake' : 'clod', 0, a[0], a[1], a[2]); }
  }

  /* ---------- what each of them looks like, once a picture */
  const SHOW = {
    cremated(run, v, h, c, s) {
      crumbs(run, v, c, s); const u = (run.time - v.t) / 0.55, e = v.uid != null && u < 3 && run.enemies.find(q => q.uid === v.uid); if (u >= 0 && u < 1 && e) put('puff', Math.floor(u * 3), e.x - c * 0.12, e.y - s * 0.12, 0.42 + u * 0.12, { k: 1 + u * 0.4, alpha: 1 - u * 0.4, lit: 1.6 });
      if (Z.fresh && e && kit && !calm) kit.burst(e.x, 0.65, e.y, '#d8d0cc', 22, 1.2, 0.026, 1, { grav: 2, solid: true, up: 0.6 });
    },
    atsea(run, v, h, c, s) {
      const M = run.map, t = run.time, L = Z.last; if (run.state === 'walk') {      // they go before him, and nobody is in them
        const x = h.x + c * 1.75, y = h.y + s * 1.75; if ((!L || Math.hypot(x - L[0], y - L[1]) >= 0.3) && open(M, x, y) && sees(M, h.x, h.y, x, y) && Math.abs(turn(h.ang, Z.ang == null ? h.ang : Z.ang)) < 0.06) { const a = L && Math.hypot(x - L[0], y - L[1]) < 0.7 ? Math.atan2(y - L[1], x - L[0]) : h.ang; Z.foot = -Z.foot; print(x, y, a, Z.foot, t); Z.last = [x, y]; } Z.ang = h.ang;
      }
      if (run.state === 'combat' && v.at && Z.seq !== v.seq) { Z.seq = v.seq; Z.pool = t; } if (Z.pool != null) { const a = Math.min(1, (t - Z.pool) / 1.2), n = Math.floor(a * 60); for (; Z.wet < n; Z.wet++) { const r = Math.sqrt(Z.wet / 60), b = Z.wet * 2.4; dab(v.at[0] + c * 1.3 + (Math.cos(b) * 0.26 * -s + Math.sin(b) * 0.12 * c) * r, v.at[1] + s * 1.3 + (Math.cos(b) * 0.26 * c + Math.sin(b) * 0.12 * s) * r, 1, t); } if (a >= 1) { Z.pool = null; Z.wet = 0; } }
      if (Z.fresh && kit && !calm) { const x = h.x + c * 1.3, y = h.y + s * 1.3; for (const [r, k] of [[0.28, 0.5], [0.55, 0.8]]) kit.ring(x, 0.03, y, 0.05, r, k, '#8fd4ea', 0.1); kit.burst(x, 0.05, y, '#a8e0f0', 26, 1.9, 0.02, 0.8, { grav: 6, up: 1.6 }); }
    },
    vault: men, science(run, v) { men(run, v); if (v.drawn) put('sheet', v.drawn.good ? 0 : 1, v.drawn.x, v.drawn.y, 0.001, { lit: 1.6, alpha: clamp((run.time - v.t - 1.2) / 0.4, 0, 1) }); },
    richman(run, v) { men(run, v); if (v.spoon) { const u = run.time - v.t, y = calm || u > 0.7 ? 0.004 : u < 0.4 ? 0.7 * (1 - u * u / 0.16) : 0.09 * Math.sin((u - 0.4) / 0.3 * Math.PI); put('spoon', 0, v.spoon.x, v.spoon.y, Math.max(0.004, y), { lit: 1.8, roll: u < 0.7 && !calm ? (0.7 - u) * 9 : 0 }); if (Z.fresh && kit && !calm) kit.burst(v.spoon.x, 0.1, v.spoon.y, '#e8f0ff', 8, 0.9, 0.014, 0.5, { up: 1, boost: 1.6 }); } },
    withband(run, v, h, c, s) {
      men(run, v); if (calm || run.state !== 'walk') return; const G = Z.men, near = G && G.some(q => q.on && Math.hypot(q.x - h.x, q.y - h.y) < 5 && sees(run.map, h.x, h.y, q.x, q.y)); if (near) return;      // one room behind: the tune is ahead of them
      for (let i = 0; i < 3; i++) { const u = (run.time * 0.28 + i / 3) % 1, f = 0.7 + u * 1.9, w = (i & 1 ? 0.3 : -0.3) * (1 - u * 0.3) + Math.sin(u * 9 + i * 2) * 0.06; put(i & 1 ? 'notes' : 'note', 0, h.x + c * f - s * w, h.y + s * f + c * w, 0.5 + u * 0.42 + Math.sin(u * 11 + i) * 0.03, { alpha: Math.min(1, u * 6, (1 - u) * 3) * 0.95, lit: 1.8 }); }
    },
    arms(run, v, h, c, s) { if (Z.fresh && kit && !calm) kit.burst(h.x + c * 0.9 - s * 0.12, 0.6, h.y + s * 0.9 + c * 0.12, '#f4efe4', 16, 1, 0.026, 1.3, { grav: 1.6, solid: true, up: 0.8 }); },
    bog(run, v, h, c, s) {
      const t = calm ? 0 : run.time, fighting = run.state === 'combat', act = fighting ? run.enemies.filter(e => e.active && !e.dead) : [], hold = run.time - v.t; for (let i = 0; i < 3; i++) { const u = t * (0.9 + i * 0.23) + i * 2.1, f = 1.15 + i * 0.35 + Math.sin(u) * 0.12, w = [-0.24, 0.22, 0.02][i] * f + Math.cos(u * 1.3) * 0.07; put('flies', Math.floor(t * 12 + i) % 3, h.x + c * f - s * w, h.y + s * f + c * w, 0.62 + i * 0.09 + Math.sin(u * 1.7) * 0.06, { lit: 1.5 }); }
      for (const e of act.slice(0, 3)) put('flies', Math.floor(t * 12 + e.uid % 3) % 3, e.x - c * 0.1 + Math.sin(t * 2 + (e.uid | 0)) * 0.08, e.y - s * 0.1, 0.75, { lit: 1.5 });
      const n = hold < 1.6 ? 6 : 3; for (let i = 0; i < n; i++) { const u = (t * 0.3 + i / n) % 1, f = 0.95 + u * 1.5, w = ((i * 0.37) % 1 - 0.5) * 0.75; if (calm && i) break; put('stink', Math.floor(t * 4 + i) % 3, h.x + c * f - s * w, h.y + s * f + c * w, 0.3 + u * 0.25, { alpha: Math.min(1, u * 5, (1 - u) * 2.5) * 0.7, lit: 1.7 }); }
    },
    mound(run, v, h, c, s) {
      crumbs(run, v, c, s); if (run.state === 'combat' && v.at && v.left > 0 && Z.seq !== v.seq) { Z.seq = v.seq; Z.heap = { x: v.at[0], y: v.at[1], t: run.time, left: 3 }; } const q = Z.heap; if (!q) return; if (q.a == null) { const e = run.enemies.filter(o => o.active && !o.dead), n = e.length || 1; q.a = Math.atan2(e.reduce((k, o) => k + o.home.y, 0) / n - q.y, e.reduce((k, o) => k + o.home.x, 0) / n - q.x); }
      const u = clamp((run.time - q.t) / 0.5, 0, 1), gone = v.left <= 0 ? clamp((run.time - v.t - 0.3) / 0.6, 0, 1) : 0; if (gone >= 1) { Z.heap = null; return; } const f = Math.min(2, 3 - Math.max(1, v.left)); put('heap', f, q.x + Math.cos(q.a) * 1.4, q.y + Math.sin(q.a) * 1.4, -(1 - u) * 0.4 - gone * 0.3, { lit: 1.35 });
      if (q.left !== v.left) { q.left = v.left; if (kit && !calm) kit.burst(q.x + Math.cos(q.a) * 1.15, 0.28, q.y + Math.sin(q.a) * 1.15, SOIL, 22, 1.7, 0.034, 0.9, { grav: 7, solid: true, up: 1.2 }); }
    },
    candles(run, v, h) { for (const [i, q] of (v.lit || []).entries()) { const d = Math.hypot(q.x - h.x, q.y - h.y); if (d < 11) put('candle', calm ? 0 : Math.floor(run.time * 8 + i) % 3, q.x, q.y, 0, { lit: 1.3, k: clamp((run.time - q.t) / 0.25, 0.2, 1), light: d < 9 ? [2.6, 1.15, '#ffbe6a'] : null }); } },
    bled(run, v, h, c, s) {
      const M = run.map, t = run.time, fighting = run.state === 'combat', wave = fighting || t - v.t < 3.2 || run.state === 'event'; for (let i = 0; i < 3; i++) { const f = fighting ? [1.36, 1.5, 1.42][i] : [1.55, 1.7, 1.95][i], w = (fighting ? [-0.05, 0.14, 0.36] : [-0.33, 0.36, -0.4])[i], x = h.x + c * f - s * w, y = h.y + s * f + c * w, L = Z.slugs[i] || (Z.slugs[i] = { x, y, on: false, d: 0 }); if (Math.hypot(L.x - x, L.y - y) > 1.3) L.on = false; if (!L.on) { if (!open(M, x, y)) continue; L.on = true; L.x = x; L.y = y; } const k = 1 - Math.exp(-Z.dt * 6), dx = (x - L.x) * k, dy = (y - L.y) * k; if (open(M, L.x + dx, L.y + dy)) { L.x += dx; L.y += dy; L.d += Math.hypot(dx, dy); } if (!sees(M, h.x, h.y, L.x, L.y)) continue; put('leech', wave ? 2 + (calm ? 0 : Math.floor(t * 3 + i * 0.6) & 1) : calm ? 0 : Math.floor(L.d * 6 + i * 0.5) & 1, L.x, L.y, 0, { lit: 1.5, k: [1, 0.86, 1.1][i], flip: i === 1 ? -1 : 1 }); }
      if (Z.fresh && kit && !calm) for (const L of Z.slugs) if (L && L.on) kit.burst(L.x, 0.25, L.y, '#e0404a', 8, 1, 0.02, 0.8, { up: 1.4, grav: 2, boost: 1.4 });
    },
    undertree(run, v, h, c, s) {
      const t = run.time, M = run.map; if (run.state === 'walk') { const L = Z.last; if (!L || Math.hypot(h.x - L[0], h.y - L[1]) > 1.1) { const w = Z.foot * 0.34, x = h.x + c * 3.1 - s * w, y = h.y + s * 3.1 + c * w; if (open(M, x, y) && sees(M, h.x, h.y, x, y) && M.props.every(p => Math.hypot(p.x - x, p.y - y) > 0.4)) { Z.foot = -Z.foot; Z.last = [h.x, h.y]; Z.up.push([x, y, t]); if (Z.up.length > 9) Z.up.shift(); } } }
      for (const [x, y, a] of Z.up) if (Math.hypot(x - h.x, y - h.y) < 9) put('sprout', calm ? 2 : clamp(Math.floor((t - a) * 3), 0, 2), x, y, 0, { lit: 2.2 });
      const e = v.uid != null && run.enemies.find(q => q.uid === v.uid), b = t - v.t; if (!e || !e._slide && e.dead && t - e.deadT > 0.6) return; if (e._slide > 0.1) return; if (Z.root == null) Z.root = t; const u = t - Z.root, off = t - v.until; if (off > 0.35) return; const f = off > 0 ? (off > 0.18 ? 0 : 1) : u < 0.12 ? 0 : u < 0.26 ? 1 : calm ? 2 : 3 + (Math.floor(t * 6) & 1); put('root', f, e.x - c * 0.1, e.y - s * 0.1, 0, { lit: 1.5, k: e.boss ? 1.4 : 1 }); if (Z.root === t && kit && !calm && b >= 0) kit.burst(e.x, 0.06, e.y, SOIL, 16, 1.3, 0.03, 0.8, { grav: 6, solid: true, up: 1.2 });
    }
  };
  function draw(run, dt) {
    out.length = 0; put.n = 0; const v = run && run.compA; if (!v || !run.map || v.map !== run.map || run.ended || !SHOW[v.way]) return; const p = MD.Meta && MD.Meta.save && MD.Meta.save.prefs; calm = !!(p && p.reducedMotion) || !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches);
    if (!Z || Z.v !== v || Z.map !== run.map) Z = { v, map: run.map, t: v.t, seq: 0, dabs: [], air: [], slugs: [], up: [], fall: 0, foot: 1, last: null, wet: 0, look: 0, room: '', men: null, dt: 0, was: run.time }; Z.dt = clamp(run.time - Z.was, 0, 0.25); Z.was = run.time; Z.fresh = Z.t !== v.t && run.time - v.t < 0.6; Z.t = v.t; const h = run.hero; SHOW[v.way](run, v, h, Math.cos(h.ang), Math.sin(h.ang));
  }

  /* ---------- both views ask js/gfx/passing.js and js/gfx/snail-art.js with every picture. Those load after this file, so it stands in front of them when the first such descent begins */
  let hooked = false; V.hook = function () {
    if (hooked || !MD.Passing || !MD.Passing.watch || !MD.SnailArt) return; hooked = true; const watch = MD.Passing.watch, S = MD.SnailArt, trail = S.trail, flat = S.flat, mine = run => run && run.compA && Z && Z.map === run.map && Z.dabs.length;
    MD.Passing.watch = (run, dt, speed) => { const l = watch(run, dt, speed); draw(run, dt); if (!out.length) return l; for (const q of l) out.push(q); return out; };
    S.trail = function (run, decals, cam, fog, PX) { trail.apply(S, arguments); if (!mine(run)) return; const H = 0.5 / GRID; for (const d of Z.dabs) { const x = d[0] - cam.x, y = d[1] - cam.z, r = Math.hypot(x, y); if (r > REACH || x * cam.f[0] + y * cam.f[2] < -0.1) continue; const k = shade(d, cam.x, cam.z, r) * 0.7, c = INKS[d[2]], a = fade(d, run.time) * Math.min(1, (REACH - r) / 2) * 0.85; if (a > 0.02) decals.ground(d[0], 0.012, d[1], H, c[0] * k, c[1] * k, c[2] * k, a, PX, 0, 0); } };
    S.flat = function (run, cx, W, unit, mid, eye, c, s, depth) { flat.apply(S, arguments); if (!mine(run)) return; const h = run.hero; for (const d of Z.dabs) { const x = d[0] - h.x, y = d[1] - h.y, f = x * c + y * s; if (f < 0.4 || f > REACH) continue; const u = unit / f, X = Math.round(W / 2 + (y * c - x * s) * u); if (X < 0 || X >= W || depth[X] < f - 0.12) continue; const n = Math.max(1, Math.round(u / GRID)); cx.globalAlpha = clamp(shade(d, h.x, h.y, f) * fade(d, run.time), 0, 0.9); cx.fillStyle = INKS[d[2]][3]; cx.fillRect(X, Math.round(mid + eye * u), n, Math.max(1, n >> 1)); } cx.globalAlpha = 1; };
  };
})(typeof window !== 'undefined' ? window : globalThis);
