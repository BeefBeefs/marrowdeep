/* Marrowdeep, pictures for the shrines: ten figures, each with the same lit bowl at its feet, so that a shrine is known from afar and the god in it from close by. Same contract as props.js, which it extends in place.
   'god_' + a name from MD.DATA.shrines[id].look; with '_out' behind it the bowl is cold, which is what js/shrines.js does to it once somebody has prayed. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props; if (!K || !Old) return;
  const n1 = K.noise(17), n2 = K.noise(61), stone = (x, y) => n1(x >> 1, y >> 1) * 0.6 + n2(x, y) * 0.3, cloth = (x, y) => n1(x >> 1, y >> 2) * 0.35, fold = (x, y) => n2(x >> 1, y >> 4) * 0.6, earth = (x, y) => n1(x >> 1, y) * 0.8, brick = (x, y) => (y % 7 === 0 || (x + (y / 7 & 1) * 5) % 11 === 0 ? -0.75 : n2(x, y) * 0.35);
  const INK = '#1c0f1c', PALE = '#a49a94', STONE = '#847c86', DEEP = '#5c5462', BONE = '#e4d8bc', GOLD = '#dcae4e', IRON = '#8f95a6', LIGHT = '#63d3b4', WAX = '#e8d9b0', FLAT = { bevel: 0, edge: false, dither: 0 }, ON = { bevel: 0, edge: false, dither: 0, clip: true }, dark = (c, t) => K.mix(c, '#140b16', t);
  const curve = (p, c, w, list, o) => p.part(c, g => { g.lineWidth = w; g.moveTo(list[0], list[1]); for (let i = 2; i < list.length; i += 4) g.quadraticCurveTo(list[i], list[i + 1], list[i + 2], list[i + 3]); g.stroke(); return 'stroked'; }, o || ON);
  const ring = (p, x, y, rx, ry, w, c, o) => p.part(c, g => { g.lineWidth = w; g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); return 'stroked'; }, o || { bevel: 2 });
  const plinth = p => { p.rect(5, 101, 70, 10, dark(STONE, 0.22), { bevel: 3, tex: stone }); p.rect(13, 93, 54, 9, STONE, { bevel: 3, tex: stone }); p.line([[58, 95], [54, 99], [56, 104], [51, 109]], 1, '#3a323e', { clip: true }); };
  function fire(p, x, y, w, h, c, f) {
    const s = [0, 1.6, 0.4, -1.5][f], H = h * [1, 1.1, 0.94, 1.05][f], t = (k, col) => p.glowPath(col, g => { g.moveTo(x - w * 0.42 * k, y); g.quadraticCurveTo(x - w * 0.9 * k, y - H * 0.45 * k, x + s * k, y - H * k); g.quadraticCurveTo(x + w * 0.9 * k, y - H * 0.45 * k, x + w * 0.42 * k, y); });
    p.glow(x, y - H * 0.4, 0.5, c, Math.min(15, h)); t(1, K.mix(c, '#123048', 0.3)); t(0.72, c); t(0.4, K.mix(c, '#fffbe8', 0.75));
  }
  /* the bowl, and two scratched signs below it that burn with it */
  function bowl(p, lit, f, x) {
    x = x || 40; p.rect(x - 3, 90, 6, 5, dark(GOLD, 0.35), { bevel: 2 }); p.part(lit ? GOLD : '#8a7450', g => { g.moveTo(x - 13, 82); g.lineTo(x + 13, 82); g.quadraticCurveTo(x + 11, 92, x, 92); g.quadraticCurveTo(x - 11, 92, x - 13, 82); }, { bevel: 3, sheen: lit ? 0.7 : 0.2 }); p.limb(x - 13, 82, x + 13, 82, 1.6, 1.6, lit ? '#f0cd78' : '#a08a62', { bevel: 2 });
    if (!lit) { p.ellipse(x, 81.6, 10, 1.6, '#2a2226', FLAT); return; }
    fire(p, x, 82, 15, 21, LIGHT, f); p.glowPath(LIGHT, g => { g.lineWidth = 1; for (const u of [16, 60]) { g.moveTo(u, 96); g.lineTo(u + 3, 98); g.lineTo(u, 100); g.moveTo(u + 5, 96); g.lineTo(u + 5, 100); } g.stroke(); return 'stroked'; });
  }
  const eyes = (p, l, r, y, s) => { for (const x of [l, r]) p.ellipse(x, y, s || 1.7, (s || 1.7) * 1.15, INK, FLAT); };

  const LOOK = {
    /* hooded, nobody at home under it, and a sickle for the ends */
    sickle(p) {
      p.blob([[40, 20], [52, 26], [56, 44], [60, 70], [62, 94], [18, 94], [20, 70], [24, 44], [28, 26]], STONE, { bevel: 9, tex: fold }); p.blob([[40, 14], [53, 22], [55, 38], [48, 47], [32, 47], [25, 38], [27, 22]], PALE, { bevel: 7, tex: cloth }); p.blob([[40, 23], [47, 28], [47, 38], [40, 44], [33, 38], [33, 28]], INK, { bevel: 2, edge: false }); p.px(36, 33, '#5b6a72', 2, 2); p.px(43, 33, '#5b6a72', 2, 2);
      for (const l of [[31, 50, 28, 70, 26, 92], [48, 50, 53, 70, 54, 92], [40, 52, 41, 60, 38, 72]]) curve(p, dark(STONE, 0.45), 1.4, l);
      p.limb(28, 50, 22, 62, 5.4, 4.6, PALE, { bevel: 4, tex: cloth }); p.limb(22, 62, 33, 66, 4.4, 3.6, PALE, { bevel: 4, tex: cloth }); p.limb(52, 50, 60, 60, 5.4, 4.4, PALE, { bevel: 4, tex: cloth }); p.limb(63, 72, 61, 46, 1.9, 1.9, '#7a5236', { bevel: 2 }); p.ellipse(61.6, 60, 4, 4, BONE, { bevel: 3 });
      p.part(IRON, g => { g.moveTo(60, 47); g.quadraticCurveTo(75, 40, 70, 22); g.quadraticCurveTo(62, 8, 47, 10); g.quadraticCurveTo(62, 15, 64, 27); g.quadraticCurveTo(66, 39, 58, 43); }, { bevel: 2, sheen: 0.9 });
    },
    /* one neck too many. They have not spoken since the argument about the parking */
    twoheads(p) {
      p.blob([[40, 36], [58, 44], [63, 66], [62, 94], [18, 94], [17, 66], [22, 44]], STONE, { bevel: 9, tex: fold }); for (const l of [[40, 46, 39, 70, 40, 92], [28, 50, 25, 72, 26, 92], [52, 50, 55, 72, 54, 92]]) curve(p, dark(STONE, 0.45), 1.4, l);
      p.mirror(40, () => {      // a profile, looking left
        p.limb(35, 42, 32, 34, 5.4, 5, PALE, { bevel: 4 }); p.blob([[37, 14], [38, 30], [33, 38], [24, 38], [19, 35], [20, 31], [17, 28], [20, 23], [20, 17], [27, 11]], PALE, { bevel: 6, tex: stone }); p.ellipse(24, 24, 1.7, 1.4, INK, FLAT); p.line([[20, 21], [26, 20.4]], 1.3, dark(PALE, 0.5)); p.line([[20, 33.6], [25, 34]], 1.2, INK); p.part(DEEP, g => { g.moveTo(39, 12); g.quadraticCurveTo(28, 6, 21, 15); g.quadraticCurveTo(30, 14, 33, 22); g.lineTo(34, 32); g.lineTo(39, 34); }, { bevel: 4, tex: cloth }); p.ellipse(31, 25, 2, 3, dark(PALE, 0.12), { bevel: 1 });
        p.limb(22, 48, 24, 62, 5.6, 5, STONE, { bevel: 5, tex: cloth }); p.limb(24, 62, 36, 58, 4.6, 3.4, PALE, { bevel: 4 });
      }); p.line([[40, 12], [40, 38]], 1.4, INK, { clip: true });
    },
    /* sat down some centuries ago and has been given things ever since */
    openhand(p) {
      p.ellipse(40, 86, 31, 9, dark(STONE, 0.08), { bevel: 6, tex: stone }); p.ellipse(40, 66, 24, 23, STONE, { bevel: 14, tex: stone }); p.limb(19, 55, 13, 72, 6.6, 5.4, STONE, { bevel: 5, tex: stone }); p.limb(13, 72, 25, 78, 5, 4.2, STONE, { bevel: 5, tex: stone }); p.ellipse(40, 35, 13.6, 13, PALE, { bevel: 9, tex: stone }); p.mirror(40, () => { p.ellipse(27, 37, 3, 6, PALE, { bevel: 3 }); });
      p.line([[31, 33], [36, 34.6]], 1.6, INK); p.line([[44, 34.6], [49, 33]], 1.6, INK); curve(p, INK, 1.5, [33, 40, 40, 46, 47, 40]); for (const [x, y] of [[33, 25], [40, 22.6], [47, 25], [36, 21], [44, 21]]) p.ellipse(x, y, 3.2, 2.8, DEEP, { bevel: 2 }); p.ellipse(40, 71, 1.6, 2, INK, FLAT); curve(p, dark(STONE, 0.45), 1.3, [25, 58, 40, 68, 55, 58]);
      p.limb(60, 54, 66, 64, 6.6, 5, STONE, { bevel: 5, tex: stone }); p.limb(66, 64, 68, 50, 4.8, 4, PALE, { bevel: 4, tex: stone }); for (const [x, y] of [[60, 42], [64, 39], [68, 38.4], [72, 40]]) p.limb(68, 47, x, y, 2, 1.6, PALE, { bevel: 2 }); p.limb(68, 49, 76, 47, 2, 1.7, PALE, { bevel: 2 }); p.ellipse(67, 47.6, 5.4, 2.6, dark(PALE, 0.3), { bevel: 1, edge: false }); for (const [x, y] of [[65, 46.6], [69.4, 46], [67, 44.4]]) p.ellipse(x, y, 2.8, 1.5, GOLD, { bevel: 1, sheen: 0.8 });
    },
    /* veiled, and very careful with the candle */
    veil(p, f, lit) {
      p.blob([[40, 13], [50, 18], [53, 32], [58, 58], [63, 94], [17, 94], [22, 58], [27, 32], [30, 18]], '#b9b2b6', { bevel: 9, tex: fold }); for (const l of [[31, 30, 27, 60, 23, 92], [36, 34, 35, 62, 33, 92], [45, 34, 47, 62, 49, 92], [50, 30, 54, 60, 57, 92]]) curve(p, '#7c7482', 1.3, l);
      p.ellipse(40, 28, 8.4, 11, '#cdc6c8', { bevel: 7, edge: false }); p.ellipse(36, 27, 2.2, 2.6, '#8b8390', { bevel: 1, edge: false }); p.ellipse(44, 27, 2.2, 2.6, '#8b8390', { bevel: 1, edge: false }); p.line([[37, 35], [43, 35]], 1.3, '#8b8390'); p.limb(26, 22, 54, 22, 1.7, 1.7, '#8f7a4c', { bevel: 2 });
      p.limb(28, 52, 34, 62, 5, 4, '#b9b2b6', { bevel: 4, tex: cloth }); p.limb(52, 52, 46, 62, 5, 4, '#b9b2b6', { bevel: 4, tex: cloth }); p.poly([[37, 64], [37, 47], [43, 47], [43, 64]], WAX, { bevel: 2 }); p.limb(37, 50, 36, 56, 1.4, 1.6, WAX, { bevel: 1, edge: false }); p.rect(39.4, 43, 1.4, 4, INK, FLAT); p.ellipse(36, 63, 4, 3.4, PALE, { bevel: 3 }); p.ellipse(44, 63, 4, 3.4, PALE, { bevel: 3 }); if (lit) fire(p, 40, 45, 7, 11, '#ffc062', (f + 2) % 4);
    },
    /* a tower no higher than a man's chest. It has seen the time and does not think much of it */
    bells(p) {
      p.rect(23, 50, 34, 45, STONE, { bevel: 4, tex: brick }); for (const x of [23, 51]) p.rect(x, 28, 6, 24, STONE, { bevel: 3, tex: stone }); p.rect(29, 28, 22, 22, INK, FLAT); p.rect(20, 47, 40, 5, PALE, { bevel: 2, tex: stone }); p.poly([[17, 30], [40, 7], [63, 30]], '#6a4a56', { bevel: 4, tex: (x, y) => (y % 5 === 0 ? -0.6 : 0) }); p.limb(40, 9, 40, 2, 1.2, 1.2, IRON, { bevel: 1 }); p.limb(37, 4.4, 43, 4.4, 1.1, 1.1, IRON, { bevel: 1 });
      p.limb(30, 32, 50, 32, 1.7, 1.7, '#7a5236', { bevel: 1 }); p.part(GOLD, g => { g.moveTo(37, 33); g.quadraticCurveTo(33, 35, 33, 42); g.lineTo(31, 45); g.lineTo(49, 45); g.lineTo(47, 42); g.quadraticCurveTo(47, 35, 43, 33); }, { bevel: 4, sheen: 0.7 }); p.ellipse(40, 46.4, 2.2, 1.8, dark(GOLD, 0.4), { bevel: 1 });
      p.mirror(40, () => { p.ellipse(32.6, 60, 4, 3.6, dark(STONE, 0.3), { bevel: 2 }); p.ellipse(32.8, 60.6, 2.7, 2.3, '#e9dfc8', { bevel: 1, edge: false }); p.ellipse(33.4, 61, 1.2, 1.4, INK, FLAT); p.limb(28, 55.6, 37, 57.4, 1.5, 1.4, PALE, { bevel: 1 }); }); p.poly([[38.4, 60], [41.6, 60], [43.4, 67], [36.6, 67]], PALE, { bevel: 2 }); curve(p, INK, 2, [33, 74, 40, 69.6, 47, 74]);
    },
    /* somebody was buried with an opinion */
    hand(p) {
      p.blob([[12, 95], [17, 87], [28, 82], [40, 79], [53, 82], [64, 88], [69, 95]], '#5a4238', { bevel: 6, tex: earth }); p.poly([[31, 88], [32, 56], [49, 56], [50, 88]], PALE, { bevel: 7, tex: stone }); p.rect(29, 70, 23, 7, DEEP, { bevel: 3, tex: cloth }); p.blob([[27, 38], [40, 34], [54, 38], [54, 54], [48, 62], [33, 62], [27, 52]], PALE, { bevel: 8, tex: stone });
      for (const [x, y, u, v, r] of [[30, 42, 26, 19, 3.7], [37, 38, 35, 11, 3.9], [44, 38, 45, 12, 3.8], [51, 41, 54, 20, 3.5]]) { p.limb(x, y, (x + u) / 2, (y + v) / 2 + 1, r + 0.4, r, PALE, { bevel: 4, tex: stone }); p.limb((x + u) / 2, (y + v) / 2 + 1, u, v, r, r - 0.7, PALE, { bevel: 4, tex: stone }); p.line([[x + (u - x) * 0.5 - 2.4, y + (v - y) * 0.5], [x + (u - x) * 0.5 + 2.4, y + (v - y) * 0.5]], 1, dark(PALE, 0.4), { clip: true }); p.ellipse(u, v - 0.6, 1.7, 2, BONE, { bevel: 1, edge: false }); }
      p.limb(29, 52, 19, 44, 4.4, 3.8, PALE, { bevel: 4, tex: stone }); p.limb(19, 44, 14, 34, 3.6, 2.8, PALE, { bevel: 4, tex: stone }); curve(p, dark(PALE, 0.45), 1.3, [31, 48, 41, 44, 50, 49]); curve(p, dark(PALE, 0.45), 1.3, [33, 58, 35, 48, 43, 45]); for (const [x, y] of [[20, 90], [58, 87], [62, 92], [27, 85]]) p.ellipse(x, y, 2.2, 1.6, '#7a6258', { bevel: 1 });
    },
    /* he has just stepped out, and he will not be long, and that was in the spring of 1602 */
    niche(p) {
      p.part(STONE, g => { g.moveTo(17, 95); g.lineTo(17, 38); g.arc(40, 38, 23, Math.PI, 0); g.lineTo(63, 95); }, { bevel: 5, tex: stone }); p.part('#2a1d2e', g => { g.moveTo(25, 84); g.lineTo(25, 39); g.arc(40, 39, 15, Math.PI, 0); g.lineTo(55, 84); }, { bevel: 2, edge: false }); p.part('#3d2c40', g => { g.moveTo(30, 84); g.lineTo(30, 50); g.arc(40, 50, 10, Math.PI, 0); g.lineTo(50, 84); }, { bevel: 0, edge: false, clip: true }); p.poly([[35, 12], [45, 12], [43.6, 25], [36.4, 25]], PALE, { bevel: 2 });
      for (let i = 0; i < 5; i++) { const a = Math.PI * (1.12 + i * 0.19); p.line([[40 + Math.cos(a) * 16, 38 + Math.sin(a) * 16], [40 + Math.cos(a) * 22, 38 + Math.sin(a) * 22]], 1, dark(STONE, 0.5), { clip: true }); } p.rect(25, 64, 30, 21, dark(STONE, 0.12), { bevel: 2, tex: stone }); p.rect(20, 60, 40, 6, PALE, { bevel: 2, tex: stone });
      const shoe = (x, s) => p.with({ x, y: -17, sx: s, ox: 0 }, () => { p.blob([[-4, 60], [3, 60], [4, 69], [11, 72], [12, 77], [-5, 77]], '#7a4a32', { bevel: 4, sheen: 0.4 }); p.rect(-5, 75.4, 17, 2.4, INK, FLAT); p.ellipse(-0.6, 60.6, 3.6, 1.5, INK, FLAT); for (const y of [64, 67]) p.line([[1, y], [5, y + 1.4]], 1, '#d8c08a'); }); shoe(34, -0.86); shoe(46, 0.86); p.line([[50, 26], [47, 32], [50, 38]], 1, '#cfc6cc', { clip: true });
    },
    /* it was here first */
    cat(p) {
      ring(p, 40, 12, 15, 4.4, 2.6, GOLD, { bevel: 2, sheen: 0.9 }); p.tube([[56, 88], [68, 84], [69, 70], [64, 62]], 4, 3, DEEP, { bevel: 3, tex: cloth }); p.blob([[40, 40], [51, 48], [58, 70], [58, 94], [22, 94], [22, 70], [29, 48]], DEEP, { bevel: 10, tex: cloth }); p.blob([[40, 52], [46, 60], [46, 74], [40, 82], [34, 74], [34, 60]], '#8d8390', { bevel: 5, edge: false, tex: cloth }); p.mirror(40, () => { p.limb(32, 72, 32, 91, 4.4, 4, DEEP, { bevel: 4 }); p.ellipse(31, 92, 5.4, 3, '#8d8390', { bevel: 3 }); });
      p.mirror(40, () => { p.poly([[25, 34], [25, 15], [37, 25]], DEEP, { bevel: 3 }); p.poly([[28, 30], [27.4, 21], [33, 26]], '#a5727c', { bevel: 1, edge: false }); }); p.ellipse(40, 35, 16.6, 13, DEEP, { bevel: 9, tex: cloth }); p.mirror(40, () => { p.ellipse(33, 34, 4, 3.8, '#d9c45a', { bevel: 1 }); p.ellipse(33.4, 34, 1.2, 3.4, INK, FLAT); p.ellipse(37, 41, 3.8, 2.8, '#8d8390', { bevel: 2, edge: false }); for (const y of [40, 43]) p.line([[32, y], [20, y - 1.6 + (y - 40)]], 1, '#cfc6cc'); }); p.poly([[38, 38], [42, 38], [40, 40.6]], '#d58a90', FLAT); p.line([[40, 41], [40, 43.6]], 1, INK);
    },
    /* the cushion is newer than the rest of it. Somebody cares */
    skull(p, f, lit) {
      p.poly([[24, 74], [56, 74], [60, 95], [20, 95]], STONE, { bevel: 5, tex: stone }); p.rect(17, 70, 46, 6, PALE, { bevel: 2, tex: stone }); p.blob([[11, 66], [16, 56], [40, 53], [64, 56], [69, 66], [62, 72], [40, 73], [18, 72]], '#9a2c40', { bevel: 7, tex: cloth }); curve(p, '#d9a94c', 1.6, [14, 66, 40, 72, 66, 66]); p.mirror(40, () => { p.ellipse(12, 65, 2.6, 2.6, GOLD, { bevel: 2 }); p.poly([[10, 67], [14, 67], [15.4, 75], [8.6, 75]], '#d9a94c', { bevel: 1, tex: fold }); });
      p.blob([[40, 14], [54, 18], [61, 32], [57, 45], [51, 50], [50, 60], [30, 60], [29, 50], [23, 45], [19, 32], [26, 18]], BONE, { bevel: 12 }); p.mirror(40, () => { p.ellipse(31.4, 37, 5.8, 6.4, INK, { bevel: 1, edge: false }); p.ellipse(24.6, 44, 2.4, 3, dark(BONE, 0.3), { bevel: 1, edge: false }); }); p.poly([[40, 42], [43.4, 49], [36.6, 49]], INK, FLAT); for (const x of [33.6, 38, 42.2, 46.6]) p.line([[x, 53], [x, 60]], 1.2, '#6b4d48'); p.line([[31, 53], [49, 53]], 1, '#8a6a5c'); p.line([[49, 16], [46, 22], [50, 26], [47, 30]], 1, '#8a6a5c', { clip: true });
      if (lit) for (const x of [31.4, 48.6]) p.glow(x, 38, 1.2, LIGHT, 5);
    },
    /* the prayers have worn off the rest */
    feet(p) {
      p.rect(20, 62, 40, 33, STONE, { bevel: 4, tex: stone }); p.rect(16, 58, 48, 7, dark(PALE, 0.12), { bevel: 3, tex: stone }); p.with({ x: 0, y: -27 }, () => { p.mirror(40, () => { p.poly([[26, 82], [27, 62], [30, 58], [34, 61], [37, 57], [37.6, 82]], PALE, { bevel: 5, tex: stone }); p.poly([[27, 62], [30, 58], [34, 61], [37, 57], [37, 60], [34, 64], [30, 61.6]], dark(PALE, 0.42), { bevel: 0, edge: false, clip: true }); p.blob([[26, 78], [38, 77], [38.4, 87], [20, 87.6], [19, 84]], PALE, { bevel: 5, tex: stone }); for (let i = 0; i < 4; i++) p.ellipse(21 + i * 4.2, 86, 2.4, 2.1, PALE, { bevel: 2 }); p.limb(26, 72, 37, 71, 1.5, 1.5, '#8f7a4c', { bevel: 1 }); p.limb(27, 76, 37, 79, 1.4, 1.4, '#8f7a4c', { bevel: 1 }); }); p.mirror(40, () => { p.limb(31, 55, 28, 48, 0.8, 0.6, '#6f8a5a', { bevel: 0 }); p.ellipse(27.6, 47, 2.2, 1.4, '#7fa066', { bevel: 1 }); }); });
      p.poly([[7, 95], [9, 86], [16, 84], [19, 90], [17, 95]], STONE, { bevel: 3, tex: stone }); p.blob([[60, 95], [61, 87], [68, 83], [74, 88], [73, 95]], PALE, { bevel: 4, tex: stone }); p.ellipse(66.4, 88.6, 1.5, 1.7, INK, FLAT); p.line([[69, 92], [72, 91.4]], 1, INK);
    }
  };

  const RX = /^god_([a-z]+)(_out)?$/, memo = {}, was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get }, parse = id => { const m = RX.exec(id); return m && LOOK[m[1]] ? m : null; };
  Old.has = id => !!parse(String(id)) || was.has(id);
  Old.ids = () => was.ids().concat(...Object.keys(LOOK).map(k => ['god_' + k, 'god_' + k + '_out']));
  Old.variants = id => (parse(String(id)) ? [String(id)] : was.variants(id));
  Old.frames = id => { const m = parse(String(id)); return m ? (m[2] ? 1 : 4) : was.frames(id); };
  Old.get = function (id, frame, flame) {
    const m = parse(String(id)); if (!m) return was.get.call(Old, id, frame, flame); const lit = !m[2], f = lit ? (((frame | 0) % 4) + 4) % 4 : 0, k = id + '/' + f;
    return memo[k] || (memo[k] = Object.assign(K.draw(80, 112, p => { plinth(p); LOOK[m[1]](p, f, lit); bowl(p, lit, f); }), { scale: 1.06, lift: 0, frames: lit ? 4 : 1 }));
  };
})(typeof window !== 'undefined' ? window : globalThis);
