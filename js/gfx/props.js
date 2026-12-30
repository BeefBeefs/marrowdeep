/* Marrowdeep props: dungeon furniture, projectiles and pickups, plus the first-person hands and weapons.
   World sprites: MD.Props.get(id, frame, flame) -> {w,h,scale,lift,color,glow}
     scale = height of the whole canvas in tiles, lift = tiles between the floor and the bottom of the canvas (0 = stands on it).
     Ids take a variant number: tombstone, tombstone1, tombstone2 ... any number wraps around the variants that exist.
     frame = 0..n-1 for flickering or spinning things. flame = hex colour for fire, so torches can match their biome.
   View-models: weapon(type,tier,'hold'|'swing') hangs from the bottom right corner of the screen,
     lantern(frame,tier) and offhand(kind,tier) from the bottom left. The lantern without a tier is the plain iron one.
     rim(sprite,color,wide) -> the same view-model with a line in that colour round the thing he holds, not round his arm. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit;
  const n1 = K.noise(5), n2 = K.noise(91);
  const stone = (x, y) => n1(x >> 1, y >> 1) * 0.6 + n2(x, y) * 0.3, rough = (x, y) => n1(x, y) * 0.7;
  const woodV = (x, y) => n2(x, y >> 3) * 0.75, woodH = (x, y) => n2(x >> 3, y) * 0.75, cloth = (x, y) => n1(x, y) * 0.25;
  const ice = (x, y) => (n1((x + y) >> 2, (x - y + 64) >> 3) > 0.35 ? 0.7 : 0);
  const DARK = '#1d1219', BONE = '#e4d8bc', IRON = '#5d5b66', WOOD = '#6f4c34', STONE = '#7c7480', GOLD = '#dcae4e', GRAVELIGHT = '#63d3b4';
  const FLAT = { bevel: 0, edge: false, dither: 0 };
  const darker = (c, t) => K.mix(c, '#140b16', t);

  /* a tongue of fire at (x,y) = base centre. ph moves the tip. */
  function flame(p, x, y, w, h, color, ph) {
    const s = Math.sin(ph * 1.7) * w * 0.28, k = 1 + Math.sin(ph * 2.9 + 1) * 0.09, H = h * k;
    const tongue = (cx, ww, hh, sw, c) => p.glowPath(c, g => { g.moveTo(cx - ww * 0.32, y); g.bezierCurveTo(cx - ww * 0.75, y - hh * 0.3, cx - ww * 0.25 + sw * 0.3, y - hh * 0.55, cx + sw, y - hh); g.bezierCurveTo(cx + ww * 0.18 + sw * 0.5, y - hh * 0.6, cx + ww * 0.75, y - hh * 0.35, cx + ww * 0.32, y); g.quadraticCurveTo(cx, y + ww * 0.16, cx - ww * 0.32, y); });
    p.glow(x, y - H * 0.35, 0.5, color, Math.min(Math.max(w, h) * 0.95, x, p.w - x, y - H * 0.35));   // the halo must fade out before the canvas ends
    tongue(x, w, H, s, K.mix(color, '#5a1030', 0.38)); tongue(x - w * 0.3, w * 0.5, H * 0.62, s - w * 0.12, K.mix(color, '#5a1030', 0.38)); tongue(x + w * 0.3, w * 0.5, H * 0.55, s * 0.6 + w * 0.14, K.mix(color, '#5a1030', 0.38));
    tongue(x, w * 0.74, H * 0.74, s * 0.8, color); tongue(x, w * 0.4, H * 0.44, s * 0.5, K.mix(color, '#fffbe8', 0.72));
    for (let i = 0; i < 3; i++) { const t = (ph * 0.23 + i / 3) % 1; p.glowPath(color, g => g.rect(Math.round(x + Math.sin(i * 9 + ph) * w * 0.5), Math.round(y - H * (0.75 + t * 0.55)), 1, 2)); }
  }
  function skull(p, x, y, s, o) {
    o = o || {}; const c = o.color || BONE;
    p.with({ x, y, sx: s * (o.flip ? -1 : 1), sy: s, rot: o.rot || 0 }, () => {
      p.blob([[0, -11], [8, -9], [11, -1], [8, 5], [5, 10], [-5, 10], [-8, 5], [-11, -1], [-8, -9]], c, { bevel: 7 * s, tex: o.tex });
      p.ellipse(-4.4, 1, 3, 3.3, DARK, { bevel: 1, edge: false }); p.ellipse(4.4, 1, 3, 3.3, DARK, { bevel: 1, edge: false }); p.poly([[0, 3.6], [1.8, 7], [-1.8, 7]], DARK, FLAT);
      if (o.teeth !== false) for (const u of [-3, 0, 3]) p.line([[u, 8.4], [u, 11]], 0.9 / s > 1 ? 1 : 0.9, DARK);
      if (o.eyes) { p.glow(-4.4, 1.2, 1.4, o.eyes, 5); p.glow(4.4, 1.2, 1.4, o.eyes, 5); }
    });
  }
  function bone(p, x1, y1, x2, y2, r, c, o) {
    const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * r * 0.9, ny = Math.cos(a) * r * 0.9; c = c || BONE; o = Object.assign({ bevel: Math.max(2, r) }, o);
    p.limb(x1, y1, x2, y2, r, r, c, o); for (const [x, y] of [[x1, y1], [x2, y2]]) { p.ellipse(x + nx, y + ny, r * 1.35, r * 1.35, c, o); p.ellipse(x - nx, y - ny, r * 1.35, r * 1.35, c, o); }
  }
  const slab = (p, x, y, w, h, c, o) => p.rect(x, y, w, h, c, Object.assign({ bevel: 2, tex: stone }, o));
  function candle(p, x, y, w, h, c, ph, f) { p.ellipse(x, y, w * 0.9 + 2, 2.6, c, { bevel: 2 }); p.poly([[x - w / 2, y], [x - w / 2, y - h + 2], [x + w / 2, y - h], [x + w / 2, y]], c, { bevel: 3, light: 0.1 }); p.limb(x - w * 0.36, y - h + 2, x - w * 0.42, y - h * 0.55, 1.3, 1.6, c, { bevel: 2, light: 0.3, edge: false }); p.line([[x, y - h], [x, y - h - 2]], 1, DARK); flame(p, x, y - h - 1, w * 0.9, 10, f, ph); }
  const crack = (p, pts, c) => p.line(pts, 1, c || '#3a323e');

  /* ---------- definitions ----------
     def(id, {w,h,scale,lift?,n? frames, flame? default fire colour}, draw(p, frame, flame, variant), variants?) */
  const DEFS = {};
  const def = (id, o, ...draws) => { DEFS[id] = draws.map(d => (typeof d === 'function' ? Object.assign({}, o, { draw: d }) : Object.assign({}, o, d))); };

  def('torch', { w: 48, h: 92, scale: 0.66, lift: 0.36, n: 4, flame: GRAVELIGHT }, (p, f, c) => {
    p.rect(16, 54, 16, 26, IRON, { bevel: 3, tex: rough }); p.poly([[16, 80], [32, 80], [24, 90]], IRON, { bevel: 3 }); for (const y of [58, 74]) p.ellipse(24, y, 2, 2, '#9a98a4', { bevel: 2 });
    p.tube([[24, 72], [24, 64], [24, 58]], 3.4, 3, darker(IRON, 0.2));
    p.poly([[20, 38], [28, 38], [26.4, 78], [21.6, 78]], WOOD, { bevel: 3, tex: woodV }); p.limb(18, 66, 30, 66, 2.6, 2.6, IRON, { bevel: 2 });
    p.poly([[14, 33], [34, 33], [30, 46], [18, 46]], '#4a4650', { bevel: 4 }); for (const x of [16, 24, 32]) p.poly([[x - 2, 36], [x, 26], [x + 2, 36]], IRON, { bevel: 2 }); p.limb(14, 36, 34, 36, 2, 2, '#77747f', { bevel: 2 });
    flame(p, 24, 34, 21, 30, c, f * 1.57);
  });
  def('brazier', { w: 72, h: 100, scale: 0.86, n: 4, flame: '#ff8a3a' }, (p, f, c) => {
    p.mirror(36, () => { p.tube([[30, 56], [22, 74], [20, 90], [14, 98]], 3, 2.6, IRON); p.ellipse(13, 97, 4, 2.6, IRON, { bevel: 2 }); }); p.limb(36, 56, 36, 94, 3, 2.6, darker(IRON, 0.2)); p.limb(23, 78, 49, 78, 1.8, 1.8, IRON, { bevel: 2 });
    p.poly([[12, 44], [60, 44], [52, 60], [20, 60]], '#514d58', { bevel: 7, tex: rough }); p.limb(11, 45, 61, 45, 3.4, 3.4, '#7b7884', { bevel: 3 }); p.mirror(36, () => { p.part(IRON, g => { g.lineWidth = 2.4; g.arc(10, 53, 5, 0, 7); g.stroke(); return 'stroked'; }, { bevel: 2 }); });
    for (const x of [18, 25, 33, 41, 49, 54]) { p.ellipse(x, 42 + (x % 3), 4.4, 3.6, '#3a2a2e', { bevel: 3 }); p.glowPath(c, g => g.rect(x - 1, 42 + (x % 3), 3, 1)); }
    flame(p, 36, 43, 40, 40, c, f * 1.57);
  });
  def('campfire', { w: 92, h: 76, scale: 0.6, n: 4, flame: '#ff9a45' }, (p, f, c) => {
    p.ellipse(46, 66, 36, 7, '#2c2026', { bevel: 3 });
    for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; p.ellipse(46 + 34 * Math.cos(a), 62 + 7 * Math.sin(a), 6.4, 5, STONE, { bevel: 4, tex: stone, dark: 0.3 }); }
    p.limb(24, 66, 62, 54, 4.6, 4, WOOD, { tex: woodH }); p.limb(68, 66, 30, 54, 4.6, 4, '#5f4030', { tex: woodH }); p.limb(36, 68, 50, 50, 4, 3.4, '#4a3028', { tex: woodV });
    for (const [x, y] of [[40, 60], [47, 57], [53, 61], [35, 62]]) p.glow(x, y, 1.5, c, 5);
    flame(p, 46, 60, 34, 44, c, f * 1.57);
    for (let i = 0; i < 6; i++) p.ellipse(16 + i * 12, 69 + (i % 2) * 2, 6.6, 5.4, STONE, { bevel: 4, tex: stone, light: i < 3 ? 0.1 : -0.1 });
    bone(p, 72, 72, 88, 66, 2);
  });
  def('candles', { w: 64, h: 60, scale: 0.44, n: 4, flame: '#ffcf7a' }, (p, f, c) => {
    p.ellipse(32, 55, 28, 4.6, '#cdbb98', { bevel: 3 });
    candle(p, 20, 52, 9, 24, '#e2d2ae', f * 1.5, c); candle(p, 44, 50, 10, 32, '#d8c49c', f * 1.5 + 2, c); skull(p, 32, 42, 0.95); candle(p, 32, 32, 7, 9, '#e8dabb', f * 1.5 + 4, c); candle(p, 11, 56, 7, 12, '#d8c49c', f * 1.5 + 1, c); candle(p, 54, 56, 8, 17, '#e2d2ae', f * 1.5 + 3, c);
  }, { w: 64, h: 112, scale: 0.95, draw(p, f, c) {
    p.mirror(32, () => p.tube([[32, 98], [24, 104], [14, 109]], 3, 2.4, IRON)); p.limb(32, 40, 32, 106, 2.8, 3.2, IRON); p.ellipse(32, 70, 4.6, 4, IRON); p.ellipse(32, 92, 4.6, 4, IRON); p.mirror(32, () => p.tube([[32, 62], [16, 58], [11, 44]], 2.4, 2, IRON)); p.mirror(32, () => p.tube([[32, 54], [24, 52], [21, 40]], 2, 1.8, IRON));
    for (const [x, y, h] of [[11, 44, 15], [53, 44, 11], [21, 39, 13], [43, 39, 17], [32, 38, 21]]) { p.limb(x - 5, y, x + 5, y, 1.8, 1.8, '#7b7884', { bevel: 2 }); candle(p, x, y - 1, 6, h, '#e2d2ae', f * 1.5 + x, c); }
  } });

  /* graveyard */
  def('coffin', { w: 72, h: 118, scale: 1.02 }, p => {
    p.poly([[24, 6], [50, 4], [66, 34], [58, 114], [22, 116], [10, 36]], darker(WOOD, 0.45), { bevel: 3 });
    p.poly([[20, 6], [45, 5], [60, 35], [53, 114], [18, 116], [6, 37]], WOOD, { bevel: 5, tex: woodV }); for (const x of [22, 34, 46]) p.line([[x - 2, 9], [x - 1, 113]], 1, darker(WOOD, 0.5));
    p.poly([[30, 24], [36, 24], [36, 38], [48, 38], [48, 44], [36, 44], [35, 78], [30, 78], [30, 44], [18, 44], [18, 38], [30, 38]], '#9a7a44', { bevel: 2 });
    for (const [x, y] of [[21, 11], [43, 10], [11, 38], [55, 37], [22, 110], [49, 109]]) p.ellipse(x, y, 1.8, 1.8, '#a7a3ae', { bevel: 1 }); p.poly([[44, 92], [54, 90], [52, 116], [46, 116]], DARK, FLAT);
  }, { draw(p) {
    p.poly([[22, 5], [50, 5], [66, 36], [56, 116], [16, 116], [6, 36]], darker(WOOD, 0.1), { bevel: 5, tex: woodV }); p.poly([[25, 11], [47, 11], [59, 37], [50, 111], [22, 111], [13, 37]], DARK, { bevel: 0, edge: false }); p.poly([[25, 11], [47, 11], [59, 37], [55, 60], [17, 60], [13, 37]], '#3a1f2c', { bevel: 3, edge: false });
    p.blob([[24, 58], [36, 46], [48, 58], [50, 108], [22, 108]], '#8f8272', { bevel: 6, tex: cloth }); for (let y = 62; y < 106; y += 9) p.line([[23, y + 3], [49, y - 3]], 1, '#5a4d48'); p.mirror(36, () => p.tube([[46, 60], [50, 74], [37, 80]], 4, 3, '#a2947f')); skull(p, 36, 34, 1.15, { eyes: GRAVELIGHT });
  } }, { w: 112, h: 58, scale: 0.5, draw(p) {
    p.poly([[4, 30], [30, 16], [86, 12], [108, 24], [106, 46], [84, 54], [30, 56], [6, 48]], darker(WOOD, 0.25), { bevel: 4, tex: woodH }); p.poly([[4, 30], [30, 14], [86, 10], [108, 23], [84, 32], [30, 36]], WOOD, { bevel: 4, tex: woodH, light: 0.15 });
    p.poly([[24, 24], [48, 22], [50, 15], [56, 15], [55, 21.6], [90, 19], [90, 23], [55, 25.4], [54, 32], [48, 32], [48, 26], [24, 28]], '#9a7a44', { bevel: 1 }); for (const x of [36, 74]) p.part('#a7a3ae', g => { g.lineWidth = 2.4; g.arc(x, 44, 5, 0, Math.PI); g.stroke(); return 'stroked'; }, { bevel: 1 });
  } });
  const grass = (p, xs, y) => xs.forEach((x, i) => p.poly([[x - 1.5, y], [x + (i % 2 ? 3 : -3), y - 7 - (i % 3) * 2], [x + 1.5, y]], '#4d5a38', { bevel: 1 }));
  const mound = p => p.ellipse(34, 82, 31, 7, '#4a3830', { bevel: 4, tex: rough });
  def('tombstone', { w: 68, h: 88, scale: 0.74 }, p => {
    mound(p); p.part(darker(STONE, 0.35), g => { g.moveTo(17, 82); g.lineTo(17, 30); g.arc(37, 28, 20, Math.PI, 0); g.lineTo(57, 82); g.closePath(); }, { bevel: 2 }); p.part(STONE, g => { g.moveTo(12, 82); g.lineTo(12, 28); g.arc(32, 27, 20, Math.PI, 0); g.lineTo(52, 82); g.closePath(); }, { bevel: 5, tex: stone });
    skull(p, 32, 27, 0.85, { color: '#8f8794' }); for (const [y, a, b] of [[46, 20, 44], [52, 23, 41], [58, 20, 38]]) p.line([[a, y], [b, y]], 1.4, '#443b4a'); crack(p, [[52, 40], [45, 45], [47, 52], [42, 58]]); grass(p, [10, 15, 50, 56, 60], 84);
  }, p => {
    mound(p); slab(p, 20, 70, 28, 13, darker(STONE, 0.15)); p.part(STONE, g => { g.lineWidth = 5; g.arc(34, 27, 13, 0, 7); g.stroke(); return 'stroked'; }, { bevel: 3, tex: stone }); p.poly([[29, 4], [39, 4], [38, 21], [55, 20], [55, 33], [38, 32], [40, 72], [28, 72], [30, 32], [13, 33], [13, 20], [30, 21]], STONE, { bevel: 4, tex: stone, light: 0.1 });
    p.ellipse(34, 27, 3.6, 3.6, '#a59cab', { bevel: 2 }); for (const y of [42, 50, 58]) p.line([[32, y], [36, y + 4], [32, y + 4], [36, y]], 1, '#443b4a'); p.blob([[14, 18], [20, 17], [22, 22], [17, 25], [13, 23]], '#5f7040', { bevel: 2, clip: true }); grass(p, [12, 18, 52, 58], 84);
  }, p => {
    mound(p); p.with({ rot: -0.13, ox: 34, oy: 80 }, () => { p.poly([[10, 84], [10, 36], [18, 30], [27, 37], [34, 29], [46, 38], [54, 34], [54, 84]], STONE, { bevel: 5, tex: stone }); for (const y of [48, 55, 62]) p.line([[17, y], [y % 2 ? 44 : 38, y]], 1.4, '#443b4a'); crack(p, [[34, 30], [31, 40], [35, 47]]); p.blob([[10, 60], [16, 58], [20, 68], [14, 76], [10, 74]], '#5f7040', { bevel: 2, clip: true }); });
    p.with({ rot: 0.5, ox: 54, oy: 76 }, () => p.poly([[44, 70], [50, 64], [62, 66], [66, 74], [62, 82], [46, 82]], STONE, { bevel: 4, tex: stone })); grass(p, [8, 14, 40, 45], 85);
  }, p => {
    mound(p); slab(p, 12, 70, 44, 13, darker(STONE, 0.2)); slab(p, 17, 62, 34, 9, STONE); p.poly([[23, 62], [27, 14], [34, 5], [41, 14], [45, 62]], STONE, { bevel: 5, tex: stone }); p.poly([[34, 5], [41, 14], [45, 62], [36, 62], [35, 16]], STONE, { bevel: 0, edge: false, dark: 0.7, clip: true });
    p.part('#c9a14c', g => { g.arc(32, 31, 5, 0, 7); }, { bevel: 2 }); p.part(DARK, g => { g.arc(34, 30, 4, 0, 7); }, Object.assign({ clip: true }, FLAT)); p.line([[27, 46], [38, 46]], 1.4, '#443b4a'); p.line([[27, 52], [36, 52]], 1.4, '#443b4a'); grass(p, [8, 14, 56, 61], 85);
  });
  def('bones', { w: 88, h: 48, scale: 0.38 }, p => {
    p.ellipse(44, 42, 40, 5, '#3a2a2c', { bevel: 3 }); bone(p, 10, 38, 34, 30, 2.4); bone(p, 50, 34, 80, 40, 2.6); for (let i = 0; i < 4; i++) p.tube([[50 + i * 7, 40], [47 + i * 7, 24 + i * 2], [58 + i * 7, 20 + i * 3]], 2.2, 1, '#cfc09e', { bevel: 2 }); bone(p, 22, 42, 52, 40, 2.6); skull(p, 34, 26, 1.25, { rot: -0.15 }); skull(p, 66, 34, 0.85, { rot: 0.4, color: '#cbbd9c' }); bone(p, 4, 44, 20, 42, 1.8);
  }, { w: 80, h: 68, scale: 0.54, draw(p) {
    p.ellipse(40, 62, 36, 5, '#3a2a2c', { bevel: 3 }); for (let i = 0; i < 5; i++) { p.tube([[40, 58 - i * 9], [20 + i, 56 - i * 9], [16 + i * 2, 44 - i * 8]], 2.6, 1.3, i % 2 ? BONE : '#d3c5a3', { bevel: 2 }); p.tube([[40, 58 - i * 9], [60 - i, 54 - i * 9], [64 - i * 2, 42 - i * 8]], 2.6, 1.3, i % 2 ? '#d3c5a3' : BONE, { bevel: 2, dark: 0.15 }); }
    for (let i = 0; i < 6; i++) p.ellipse(40, 60 - i * 9, 4, 4.2, BONE, { bevel: 3 }); skull(p, 22, 56, 0.85, { rot: -0.5 }); bone(p, 54, 63, 76, 60, 2.2);
  } }, { w: 72, h: 62, scale: 0.48, draw(p) {
    p.ellipse(36, 57, 33, 4.6, '#3a2a2c', { bevel: 3 }); for (const [x, y, s, r] of [[14, 48, 0.8, -0.2], [34, 49, 0.9, 0.1], [55, 48, 0.85, 0.25], [24, 33, 0.8, 0.15], [45, 33, 0.85, -0.15], [35, 17, 0.9, 0]]) skull(p, x, y, s * 1.05, { rot: r, color: (x * 7) % 3 ? BONE : '#cbbd9c' }); bone(p, 4, 58, 24, 59, 1.8);
  } });

  /* root cellar */
  def('roots', { w: 96, h: 100, scale: 0.86 }, p => {
    const c = '#6d5636', d = '#523f2a'; p.tube([[12, 98], [16, 66], [34, 40], [48, 10]], 6, 2, d, { tex: woodV }); p.tube([[86, 98], [82, 62], [60, 46], [54, 14]], 6.4, 2, d, { tex: woodV }); p.tube([[30, 99], [36, 72], [58, 56], [66, 24], [78, 10]], 8, 1.6, c, { tex: woodV }); p.tube([[66, 99], [58, 76], [38, 60], [28, 32], [14, 20]], 8, 1.6, c, { tex: woodV });
    p.tube([[48, 99], [50, 80], [46, 62], [52, 44], [46, 26]], 7, 2, '#7d6540', { tex: woodV }); for (const [x, y, u, v] of [[58, 56, 80, 50], [38, 60, 18, 56], [28, 34, 34, 22], [66, 28, 58, 12]]) p.tube([[x, y], [(x + u) / 2, y - 5], [u, v]], 2.2, 0.8, c, { bevel: 2 });
    for (const [x, y] of [[80, 48], [18, 54], [45, 24], [14, 18]]) p.glow(x, y, 2.4, '#d6e24a', 8);
  }, p => {
    const c = '#6d5636'; p.blob([[48, 34], [70, 46], [78, 70], [70, 94], [26, 94], [18, 70], [26, 46]], c, { bevel: 16, tex: woodV }); p.blob([[36, 62], [48, 54], [60, 62], [58, 80], [48, 86], [38, 80]], DARK, { bevel: 2, edge: false }); p.glow(43, 68, 2, '#d6e24a', 6); p.glow(54, 68, 2, '#d6e24a', 6);
    for (const [a, b] of [[[34, 60], 90], [[62, 60], 90]]) p.tube([a, [a[0] + (a[0] > 48 ? 4 : -4), 76], [48 + (a[0] > 48 ? 8 : -8), b]], 2.6, 1.6, '#7d6540', { bevel: 2 }); for (const [x, y, u, v] of [[34, 42, 14, 10], [44, 36, 40, 6], [56, 36, 64, 8], [66, 44, 88, 20], [22, 84, 3, 97], [74, 84, 94, 97], [36, 92, 28, 98], [60, 92, 68, 98]]) p.tube([[x, y], [(x + u) / 2 + 4, (y + v) / 2], [u, v]], 5, 1, c, { tex: woodV, bevel: 3 });
  });
  def('mushrooms', { w: 80, h: 70, scale: 0.52 }, p => {
    const cap = (x, y, w, h, c) => { p.tube([[x + 1, 66], [x - 1, y + 14], [x, y]], w * 0.24, w * 0.17, '#d6c8a4', { bevel: 4 }); p.part('#a5976f', g => g.ellipse(x, y + 1, w * 0.82, h * 0.34, 0, 0, 7), { bevel: 2 }); p.part(c, g => { g.moveTo(x - w, y + 1); g.quadraticCurveTo(x - w * 0.8, y - h, x, y - h); g.quadraticCurveTo(x + w * 0.8, y - h, x + w, y + 1); g.quadraticCurveTo(x, y + h * 0.3, x - w, y + 1); }, { bevel: 7 }); for (const [a, b, r] of [[-0.4, -0.4, 0.13], [0.1, -0.7, 0.12], [0.5, -0.3, 0.1]]) p.ellipse(x + a * w, y + b * h, r * w + 0.8, r * w * 0.8 + 0.6, '#efe0b8', { bevel: 1, edge: false }); };
    p.ellipse(40, 65, 36, 5, '#3e3022', { bevel: 3 }); cap(22, 32, 17, 16, '#a4513a'); cap(56, 24, 21, 20, '#b7603c'); cap(38, 48, 12, 11, '#c5733f'); cap(68, 50, 10, 9, '#a4513a'); cap(9, 54, 7, 7, '#c5733f'); for (const [x, y] of [[22, 35], [56, 28], [38, 50]]) for (let i = -2; i < 3; i++) p.glowPath('#d6e24a', g => g.rect(x + i * 4, y, 1, 2));
  }, p => {
    p.ellipse(40, 65, 36, 5, '#3e3022', { bevel: 3 }); for (const [x, h, l] of [[14, 24, -5], [26, 42, -3], [40, 54, 2], [54, 38, 4], [66, 26, 6]]) { p.tube([[x, 66], [x + l * 0.4, 66 - h * 0.5], [x + l, 66 - h]], 3.4, 2.4, '#c9d0b0', { bevel: 3 }); p.part('#7a9a8a', g => { g.moveTo(x + l - 9, 68 - h); g.quadraticCurveTo(x + l - 4, 50 - h, x + l, 52 - h); g.quadraticCurveTo(x + l + 5, 50 - h, x + l + 9, 68 - h); g.closePath(); }, { bevel: 5 }); p.glow(x + l, 67 - h, 1.6, '#b8f07a', 9); p.glowPath('#b8f07a', g => g.rect(x + l - 7, 67 - h, 14, 1)); }
  });
  const barrel = p => { p.part(WOOD, g => { g.moveTo(14, 10); g.quadraticCurveTo(4, 40, 14, 74); g.quadraticCurveTo(32, 80, 50, 74); g.quadraticCurveTo(60, 40, 50, 10); g.quadraticCurveTo(32, 4, 14, 10); }, { bevel: 12, tex: woodV }); for (const x of [18, 25, 39, 46]) p.line([[x, 12], [x + (x - 32) * 0.28, 42], [x, 74]], 1, darker(WOOD, 0.5)); for (const [y, w] of [[20, 21.6], [62, 22]]) p.part('#6a6773', g => { g.moveTo(32 - w, y - 3); g.quadraticCurveTo(32, y + 4, 32 + w, y - 3); g.lineTo(32 + w, y + 3); g.quadraticCurveTo(32, y + 10, 32 - w, y + 3); }, { bevel: 3 }); };
  def('barrel', { w: 64, h: 80, scale: 0.64 }, p => { barrel(p); p.part(darker(WOOD, 0.15), g => g.ellipse(32, 10, 18, 5, 0, 0, 7), { bevel: 2, tex: woodH }); p.line([[20, 10], [44, 10]], 1, darker(WOOD, 0.5)); p.ellipse(32, 42, 3, 3, '#3a2620', { bevel: 1 }); p.tube([[32, 44], [33, 54], [32, 60]], 1.8, 1, '#8a2f3a', { bevel: 1 }); },
    p => { barrel(p); p.part(DARK, g => g.ellipse(32, 10, 18, 5.4, 0, 0, 7), { bevel: 0, edge: false }); p.poly([[24, 6], [40, 4], [44, 28], [36, 22], [30, 34], [26, 20]], DARK, { bevel: 0, edge: false }); bone(p, 34, 26, 44, -1, 2.2); skull(p, 27, 9, 0.62, { rot: -0.2 }); p.part('#6a6773', g => { g.lineWidth = 4; g.moveTo(10, 17); g.quadraticCurveTo(20, 24, 24, 22); g.stroke(); return 'stroked'; }, { bevel: 2 }); p.with({ rot: 1.35, ox: 52, oy: 74 }, () => p.rect(48, 56, 6, 24, WOOD, { bevel: 2, tex: woodV })); });

  /* cisterns */
  def('pillar', { w: 64, h: 144, scale: 1.25 }, p => {
    p.poly([[17, 16], [47, 16], [46, 126], [18, 126]], STONE, { bevel: 12, tex: stone }); for (const x of [24, 32, 40]) p.line([[x, 20], [x, 124]], 1.4, darker(STONE, 0.45)); for (const y of [50, 86]) p.line([[18, y], [32, y + 3], [46, y]], 1, darker(STONE, 0.55)); slab(p, 8, 0, 48, 9, STONE, { bevel: 3 }); p.poly([[10, 9], [54, 9], [47, 19], [17, 19]], darker(STONE, 0.12), { bevel: 4, tex: stone }); p.poly([[17, 124], [47, 124], [54, 133], [10, 133]], STONE, { bevel: 4, tex: stone }); slab(p, 7, 132, 50, 12, darker(STONE, 0.1), { bevel: 3 }); crack(p, [[44, 60], [36, 68], [39, 76], [33, 82]]); skull(p, 32, 12, 0.6, { color: '#a59cab', teeth: false });
  }, { h: 92, scale: 0.8, draw(p) {
    p.poly([[18, 78], [17, 32], [23, 22], [29, 31], [35, 16], [41, 27], [47, 22], [46, 78]], STONE, { bevel: 12, tex: stone }); for (const x of [24, 32, 40]) p.line([[x, 34], [x, 74]], 1.4, darker(STONE, 0.45)); p.poly([[17, 72], [47, 72], [54, 81], [10, 81]], STONE, { bevel: 4, tex: stone }); slab(p, 7, 80, 50, 12, darker(STONE, 0.1), { bevel: 3 }); p.poly([[50, 82], [56, 72], [63, 78], [62, 91], [52, 91]], STONE, { bevel: 4, tex: stone }); p.poly([[2, 84], [9, 80], [13, 90], [3, 91]], STONE, { bevel: 3, tex: stone }); crack(p, [[29, 31], [33, 42], [29, 52]]);
  } });
  def('grate', { w: 88, h: 88, scale: 0.78 }, (p, f) => {
    p.part(STONE, g => { g.moveTo(4, 86); g.lineTo(4, 40); g.arc(44, 42, 40, Math.PI, 0); g.lineTo(84, 86); g.closePath(); }, { bevel: 6, tex: stone }); for (let i = 0; i <= 6; i++) { const a = Math.PI + i / 6 * Math.PI; p.line([[44 + 29 * Math.cos(a), 43 + 29 * Math.sin(a)], [44 + 40 * Math.cos(a), 43 + 40 * Math.sin(a)]], 1, darker(STONE, 0.55)); } for (const y of [58, 72]) { p.line([[4, y], [16, y]], 1, darker(STONE, 0.55)); p.line([[72, y], [84, y]], 1, darker(STONE, 0.55)); }
    p.part('#0d0a12', g => { g.moveTo(16, 80); g.lineTo(16, 42); g.arc(44, 43, 28, Math.PI, 0); g.lineTo(72, 80); g.closePath(); }, { bevel: 0, edge: false }); p.glow(35, 52, 1.7, '#e8d84a', 6); p.glow(45, 52, 1.7, '#e8d84a', 6);
    for (const x of [24, 34, 44, 54, 64]) p.limb(x, 44 - Math.sqrt(Math.max(0, 28 * 28 - (x - 44) * (x - 44))) + 2, x, 79, 2.4, 2.4, IRON, { bevel: 3, tex: rough }); for (const y of [34, 62]) p.limb(18, y, 70, y, 2, 2, IRON, { bevel: 2 });
    p.blob([[18, 80], [44, 76], [70, 80], [76, 87], [12, 87]], '#3f8a7a', { bevel: 3, sheen: 0.8 }); for (const x of [29, 49, 60]) p.limb(x, 62, x, 80, 1.6, 2.6, '#4fa08c', { bevel: 2, sheen: 0.8 });
  });

  /* kilns */
  def('anvil', { w: 88, h: 74, scale: 0.56 }, p => {
    p.poly([[26, 46], [64, 46], [67, 72], [23, 72]], WOOD, { bevel: 7, tex: woodV }); p.ellipse(45, 47, 19, 4, '#94704a', { bevel: 2 }); p.limb(24, 62, 66, 62, 2, 2, IRON, { bevel: 2 });
    p.poly([[32, 34], [60, 34], [64, 46], [28, 46]], '#4e4b57', { bevel: 4 }); p.poly([[2, 14], [22, 12], [22, 9], [78, 9], [78, 22], [62, 27], [58, 36], [36, 36], [32, 27], [16, 22]], '#6a6875', { bevel: 6, sheen: 0.3, tex: rough }); p.line([[22, 10], [77, 10]], 1.6, '#b9b6c4');
    p.with({ rot: -0.06, ox: 50, oy: 6 }, () => { p.poly([[30, 4], [66, 4], [66, 8], [30, 8]], '#8a4a34', { bevel: 1 }); p.glowPath('#ff8a3a', g => g.rect(32, 5, 26, 3)); p.glowPath('#ffe0a0', g => g.rect(36, 6, 14, 1)); p.glow(44, 6, 0.6, '#ff8a3a', 13); });
    p.with({ rot: 0.35, ox: 74, oy: 60 }, () => { p.limb(76, 34, 76, 70, 2, 2, WOOD, { bevel: 2 }); p.rect(67, 26, 18, 10, '#5d5b66', { bevel: 3 }); });
  });

  /* rimevault */
  const spike = (p, x, y, w, h, l) => { p.poly([[x - w, y], [x - w * 0.5, y - h * 0.6], [x + l, y - h], [x + w * 0.7, y - h * 0.5], [x + w, y]], '#8fc4e8', { bevel: 4, sheen: 0.9, tex: ice }); p.poly([[x - w * 0.5, y - h * 0.6], [x + l, y - h], [x, y], [x - w, y]], '#c4e6fa', { bevel: 0, edge: false, light: 0.3, clip: true, alpha: 0.65 }); };
  def('icicle', { w: 80, h: 92, scale: 0.8 }, p => { p.ellipse(40, 87, 37, 5, '#9cc0dc', { bevel: 3 }); spike(p, 24, 86, 9, 52, -8); spike(p, 56, 86, 10, 62, 7); spike(p, 40, 88, 13, 84, 0); spike(p, 12, 88, 6, 28, -5); spike(p, 68, 88, 7, 32, 5); spike(p, 30, 90, 7, 26, -2); spike(p, 52, 90, 6, 20, 2); },
    { w: 60, h: 144, scale: 1.25, draw(p) { p.part('#8fc4e8', g => { g.moveTo(6, 0); g.quadraticCurveTo(22, 38, 23, 72); g.quadraticCurveTo(20, 116, 4, 143); g.lineTo(56, 143); g.quadraticCurveTo(40, 116, 37, 72); g.quadraticCurveTo(38, 38, 54, 0); g.closePath(); }, { bevel: 9, sheen: 0.9, tex: ice }); p.with({ sy: -1, oy: 26 }, () => { spike(p, 14, 52, 5, 34, 0); spike(p, 46, 52, 5, 28, 0); }); p.part('#49648c', g => g.ellipse(30, 84, 6, 17, 0, 0, 7), { bevel: 4, alpha: 0.5 }); skull(p, 30, 76, 0.55, { color: '#a9c8de', teeth: false }); spike(p, 12, 143, 6, 22, -3); spike(p, 50, 143, 6, 26, 3); } },
    { w: 84, h: 72, scale: 0.62, lift: 0.63, draw(p) { p.with({ sy: -1, oy: 36 }, () => { p.rect(0, 66, 84, 6, '#b4d4ea', { bevel: 3 }); for (const [x, w, h] of [[8, 6, 30], [20, 8, 52], [33, 6, 36], [46, 9, 68], [59, 6, 34], [71, 8, 50], [80, 4, 24]]) spike(p, x, 70, w, h, 0); }); } });
  def('statue', { w: 76, h: 128, scale: 1.14 }, p => {
    // weeping angel
    const c = '#9a93a2'; slab(p, 12, 114, 52, 13, darker(STONE, 0.1), { bevel: 3 }); slab(p, 17, 107, 42, 8, STONE); p.mirror(38, () => { p.blob([[34, 36], [22, 22], [8, 14], [5, 34], [9, 58], [17, 82], [28, 60]], darker(c, 0.12), { bevel: 5, tex: stone }); for (const [a, b] of [[12, 60], [17, 70], [22, 62]]) p.line([[a - 1, 30], [a, b]], 1, darker(c, 0.5)); });
    p.blob([[38, 30], [50, 40], [52, 70], [57, 108], [19, 108], [24, 70], [26, 40]], c, { bevel: 11, tex: stone }); for (const [a, b] of [[32, 27], [38, 38], [44, 49]]) p.line([[a, 66], [b, 106]], 1.2, darker(c, 0.45)); p.ellipse(38, 23, 9.6, 11, c, { bevel: 8, tex: stone }); p.mirror(38, () => p.tube([[50, 44], [53, 56], [45, 42], [40, 26]], 4.4, 3, c, { bevel: 4 })); p.mirror(38, () => p.tube([[30, 14], [27, 24], [29, 34]], 3, 1.6, darker(c, 0.15), { bevel: 2 })); p.limb(34, 24, 42, 24, 3.6, 3.6, c, { bevel: 3 });
    p.line([[34, 30], [33, 40]], 1.4, '#443b4a'); p.line([[42, 30], [43, 38]], 1.4, '#443b4a');
  }, p => {
    // knight leaning on a sword
    const c = '#8d8996'; slab(p, 12, 114, 52, 13, darker(STONE, 0.1), { bevel: 3 }); p.poly([[24, 36], [52, 36], [60, 110], [16, 110]], darker(c, 0.35), { bevel: 5, tex: stone }); p.mirror(38, () => { p.limb(32, 74, 31, 108, 6, 5, c, { tex: stone }); p.ellipse(30, 110, 7, 4, c); }); p.poly([[26, 38], [50, 38], [48, 78], [28, 78]], c, { bevel: 7, tex: stone }); p.line([[38, 40], [38, 76]], 1.2, darker(c, 0.5)); p.mirror(38, () => { p.ellipse(24, 41, 8, 7.4, c, { bevel: 6, tex: stone }); p.limb(22, 46, 25, 60, 5, 4.4, c); p.limb(25, 60, 36, 64, 4.4, 4, c); });
    p.poly([[36, 66], [40, 66], [40, 108], [38, 113], [36, 108]], '#b5b0bd', { bevel: 2 }); p.limb(30, 65, 46, 65, 2, 2, '#a59fae', { bevel: 2 }); p.limb(38, 56, 38, 63, 2, 2, '#a59fae', { bevel: 2 }); p.poly([[28, 12], [38, 7], [48, 12], [48, 32], [38, 38], [28, 32]], c, { bevel: 6, tex: stone }); p.rect(30, 20, 16, 3, DARK, FLAT); p.line([[38, 9], [38, 36]], 1.2, darker(c, 0.5)); crack(p, [[46, 80], [52, 90], [49, 100]]);
  }, p => {
    // headless saint holding the head
    const c = '#a0958f'; slab(p, 12, 114, 52, 13, darker(STONE, 0.1), { bevel: 3 }); p.blob([[38, 28], [54, 36], [54, 74], [60, 113], [16, 113], [22, 74], [22, 36]], c, { bevel: 12, tex: stone }); for (const [a, b] of [[28, 24], [36, 35], [46, 50]]) p.line([[a, 78], [b, 111]], 1.2, darker(c, 0.45)); p.poly([[31, 28], [34, 20], [38, 24], [42, 19], [45, 28], [42, 33], [34, 33]], darker(c, 0.2), { bevel: 3 }); p.ellipse(38, 24, 5, 2.4, darker(c, 0.55), FLAT); p.part(GOLD, g => { g.lineWidth = 2.6; g.ellipse(38, 11, 13, 4.6, 0, 0, 7); g.stroke(); return 'stroked'; }, { bevel: 2, sheen: 0.7 });
    p.ellipse(38, 60, 9.4, 11, c, { bevel: 7, light: 0.15 }); for (const x of [34, 42]) p.line([[x - 2, 59], [x + 1.6, 59]], 1.4, '#443b4a'); p.line([[35, 66], [41, 66]], 1.2, '#443b4a'); p.line([[38, 60], [38, 63]], 1, '#6d625f'); p.mirror(38, () => p.tube([[52, 42], [58, 58], [50, 70], [41, 72]], 5.4, 3.6, c, { bevel: 4, tex: stone }));
  });

  /* reliquary */
  const pew = (p, bad) => {
    const c = '#7a4a34'; p.poly([[10, 10], [104, 10], [104, 36], [10, 36]], c, { bevel: 3, tex: woodV }); for (let x = 22; x < 104; x += 12) p.line([[x, 14], [x, 35]], 1.4, darker(c, 0.5)); p.limb(8, 10, 106, 10, 3.4, 3.4, '#a06a46', { bevel: 3 });
    p.poly([[12, 47], [102, 47], [102, 60], [12, 60]], darker(c, 0.62), { bevel: 1 }); p.poly([[12, 34], [102, 34], [111, 47], [3, 47]], '#b07a50', { bevel: 2, tex: woodH, light: 0.2 }); p.rect(3, 47, 108, 4, '#6a402d', { bevel: 2 });
    if (bad) p.poly([[48, 5], [64, 5], [70, 22], [61, 36], [54, 24], [45, 14]], DARK, FLAT);
    for (const x of [0, 101]) { p.part(c, g => { g.moveTo(x, 65); g.lineTo(x, 12); g.arc(x + 6.5, 9, 6.5, Math.PI, 0); g.lineTo(x + 13, 65); g.closePath(); }, { bevel: 4, tex: woodV, light: 0.1 }); p.rect(x + 5.4, 16, 2.4, 13, GOLD, { bevel: 1 }); p.rect(x + 2.6, 19, 8, 2.4, GOLD, { bevel: 1 }); }
  };
  def('pews', { w: 114, h: 66, scale: 0.56 }, p => { pew(p); p.with({ rot: 0.05 }, () => p.rect(42, 33, 14, 9, '#7a2440', { bevel: 2 })); p.line([[44, 35], [54, 36]], 1, GOLD); }, p => { p.with({ rot: -0.07, ox: 4, oy: 64, sy: 0.92 }, () => pew(p)); p.poly([[72, 44], [84, 30], [90, 34], [80, 62], [72, 64]], '#8a563a', { bevel: 3, tex: woodV }); skull(p, 46, 34, 0.75, { rot: 0.2 }); });
  const emblem = (p, x, y, s, c) => { p.with({ x, y, sx: s, sy: s }, () => { p.part(c, g => { g.arc(0, 0, 8, 0, 7); }, { bevel: 2, edge: false }); p.rect(-4.6, 5, 9.2, 5.4, c, { bevel: 1, edge: false }); p.poly([[-9, -7], [-9, -15], [-4, -10], [0, -17], [4, -10], [9, -15], [9, -7]], c, { bevel: 1, edge: false }); p.ellipse(-3.2, 0, 2.2, 2.6, DARK, FLAT); p.ellipse(3.2, 0, 2.2, 2.6, DARK, FLAT); p.line([[0, 7], [0, 10]], 1, DARK); }); };
  def('banner', { w: 64, h: 140, scale: 1.22 }, p => {
    const c = '#8a2a3c'; p.limb(32, 8, 32, 134, 2.4, 2.6, WOOD, { bevel: 3 }); p.mirror(32, () => p.tube([[32, 128], [24, 134], [16, 137]], 3, 2.4, IRON)); p.limb(6, 14, 58, 14, 2.6, 2.6, WOOD, { bevel: 2 }); p.ellipse(32, 6, 4.4, 5, GOLD, { bevel: 3 });
    p.part(c, g => { g.moveTo(9, 15); g.lineTo(55, 15); g.quadraticCurveTo(52, 60, 55, 100); g.lineTo(49, 92); g.lineTo(44, 110); g.lineTo(37, 97); g.lineTo(31, 117); g.lineTo(25, 98); g.lineTo(18, 107); g.lineTo(15, 92); g.lineTo(9, 101); g.quadraticCurveTo(12, 60, 9, 15); }, { bevel: 4, tex: (x, y) => Math.sin(x * 0.42 + y * 0.03) * 0.9 }); p.line([[12, 21], [52, 21]], 2, GOLD); emblem(p, 32, 56, 1.25, '#e0b75c'); p.poly([[44, 74], [49, 78], [47, 88], [43, 83]], DARK, FLAT);
  }, { w: 60, h: 100, scale: 0.88, lift: 0.3, draw(p) {
    const c = '#4a3270'; p.part(c, g => { g.moveTo(7, 9); g.lineTo(53, 9); g.lineTo(51, 82); g.lineTo(30, 97); g.lineTo(9, 80); g.closePath(); }, { bevel: 4, tex: (x, y) => Math.sin(x * 0.42 + y * 0.03) * 0.9 }); p.line([[11, 15], [49, 15]], 2, GOLD); p.line([[10, 77], [30, 91], [50, 78]], 2, GOLD); emblem(p, 30, 50, 1.2, '#e0b75c'); p.limb(3, 8, 57, 8, 3, 3, WOOD, { bevel: 3 }); p.mirror(30, () => p.ellipse(3.4, 8, 3.4, 4, GOLD, { bevel: 2 }));
  } });
  def('throne', { w: 92, h: 140, scale: 1.24 }, p => {
    const c = '#4b4160', g2 = GOLD; slab(p, 2, 128, 88, 12, darker(STONE, 0.25), { bevel: 3 }); p.poly([[16, 128], [18, 34], [28, 12], [46, 26], [64, 12], [74, 34], [76, 128]], c, { bevel: 6, tex: stone }); for (const [x, h] of [[18, 6], [32, 2], [46, -2], [60, 2], [74, 6]]) p.poly([[x - 5, 34 + h * 0.4], [x, 4 + h], [x + 5, 34 + h * 0.4]], c, { bevel: 3, light: 0.15 });
    p.poly([[28, 40], [46, 32], [64, 40], [63, 90], [29, 90]], '#7c1f38', { bevel: 6, tex: cloth }); for (const [x, y] of [[37, 52], [55, 52], [46, 64], [37, 76], [55, 76]]) p.ellipse(x, y, 1.6, 1.6, g2, { bevel: 1, edge: false }); skull(p, 46, 22, 0.95, { eyes: '#a259ff' }); p.poly([[22, 90], [70, 90], [78, 104], [14, 104]], '#8e2743', { bevel: 5 }); p.rect(16, 104, 60, 25, c, { bevel: 5, tex: stone }); p.line([[20, 110], [72, 110]], 1.6, g2);
    p.mirror(46, () => { p.poly([[8, 74], [24, 74], [24, 82], [22, 128], [8, 128]], c, { bevel: 5, tex: stone, light: 0.1 }); skull(p, 15, 76, 0.7, { color: '#c9b98f' }); p.line([[12, 90], [12, 124]], 1.4, g2); });
  });

  /* weeping hollow */
  def('gore', { w: 96, h: 60, scale: 0.46 }, p => {
    const c = '#a23a52'; p.ellipse(48, 54, 45, 5.6, '#5c1428', { bevel: 3, sheen: 0.8 }); p.blob([[12, 52], [18, 34], [34, 22], [50, 26], [62, 14], [78, 28], [86, 52], [48, 57]], c, { bevel: 13, sheen: 0.7, tex: rough }); for (let i = 0; i < 4; i++) p.tube([[36 + i * 9, 46], [30 + i * 10, 24], [40 + i * 10, 8 + i * 3]], 2.4, 1, BONE, { bevel: 2 }); p.blob([[20, 46], [32, 36], [46, 42], [44, 54], [26, 55]], '#c25a6c', { bevel: 6, sheen: 0.9 }); p.tube([[56, 48], [66, 40], [74, 50], [84, 46], [90, 54]], 3.6, 2.6, '#d8808a', { bevel: 3, sheen: 0.8 }); p.ellipse(31, 45, 5, 5, '#f0e4d0', { bevel: 4, sheen: 0.8 }); p.ellipse(32, 45, 2.2, 2.4, '#3a6a78', FLAT); p.px(32, 45, DARK);
  }, { w: 80, h: 96, scale: 0.8, draw(p) {
    const c = '#a23a52'; p.ellipse(40, 90, 36, 5, '#5c1428', { bevel: 3, sheen: 0.8 }); p.blob([[40, 6], [58, 18], [64, 48], [70, 88], [10, 88], [16, 48], [22, 18]], c, { bevel: 15, sheen: 0.6, tex: rough }); p.part('#4a0f20', g => g.ellipse(40, 46, 11, 22, 0, 0, 7), { bevel: 2, edge: false }); p.mirror(40, () => { for (let i = 0; i < 6; i++) { const a = -1.2 + i * 0.48; p.poly([[40 - 12 * Math.cos(a), 44 + 23 * Math.sin(a)], [40 - 5 * Math.cos(a), 46 + 19 * Math.sin(a)], [40 - 12 * Math.cos(a), 49 + 23 * Math.sin(a)]], BONE, { bevel: 1 }); } p.tube([[20, 24], [10, 44], [12, 76]], 2.4, 1.6, '#d8808a', { bevel: 2 }); }); p.glow(40, 48, 2.4, '#ff5f9e', 13);
  } });
  def('eyes', { w: 88, h: 92, scale: 0.78 }, p => {
    p.ellipse(44, 86, 40, 5.6, '#5c1428', { bevel: 3 }); p.blob([[10, 86], [20, 72], [44, 66], [68, 72], [78, 86]], '#8e3450', { bevel: 8, sheen: 0.4, tex: rough }); const e = (x, y, r, bx, dx, dy, c) => { p.tube([[bx, 78], [(bx + x) / 2 + 4, (78 + y) / 2 + 6], [x, y + r * 0.7]], r * 0.44, r * 0.32, '#b04a62', { bevel: 4, sheen: 0.5 }); p.ellipse(x, y, r + 1.6, r + 1.2, '#b04a62', { bevel: 5 }); p.ellipse(x + dx * 0.15, y + dy * 0.15, r, r * 0.92, '#f0e4d0', { bevel: 7, sheen: 0.8 }); p.tube([[x - r * 0.8, y - 1], [x - r * 0.4, y - 3], [x - r * 0.1, y - 1]], 0.7, 0.6, '#c23a4a', FLAT); p.ellipse(x + dx, y + dy, r * 0.5, r * 0.55, c, { bevel: 3 }); p.glow(x + dx, y + dy, r * 0.3, c, r * 1.1); p.ellipse(x + dx, y + dy, r * 0.18 + 0.5, r * 0.36, DARK, FLAT); };
    e(18, 40, 9, 30, 2, 1, '#e8b84a'); e(70, 34, 10, 58, -2, 2, '#63d3b4'); e(44, 20, 14, 44, 0, 3, '#ff5f9e'); e(30, 62, 6.5, 34, 1, 1, '#63d3b4'); e(62, 62, 7, 56, -1, 1, '#e8b84a');
  }, { w: 80, h: 84, scale: 0.72, lift: 0.3, draw(p) {
    p.blob([[40, 4], [66, 14], [76, 40], [62, 72], [40, 80], [16, 70], [4, 42], [14, 14]], '#8e3450', { bevel: 9, sheen: 0.4, tex: rough }); for (const [x, y, r, c] of [[40, 42, 17, '#ff5f9e'], [18, 26, 7, '#e8b84a'], [60, 20, 7.5, '#63d3b4'], [62, 62, 6.4, '#e8b84a'], [18, 60, 6, '#63d3b4'], [38, 14, 4.4, '#e8b84a']]) { p.ellipse(x, y, r + 2, r + 1, '#5c1428', { bevel: 1, edge: false }); p.ellipse(x, y, r, r * 0.86, '#f0e4d0', { bevel: 7, sheen: 0.8 }); p.ellipse(x, y, r * 0.5, r * 0.5, c, { bevel: 3 }); p.glow(x, y, r * 0.28, c, r); p.ellipse(x, y, r * 0.16 + 0.4, r * 0.38, DARK, FLAT); }
  } });

  /* things you touch */
  const lidBand = (p, x, y, h) => p.rect(x, y, 7, h, '#77747f', { bevel: 2, sheen: 0.3 });
  def('chest', { w: 84, h: 66, scale: 0.52 }, p => {
    const c = '#84563a'; p.poly([[6, 30], [78, 30], [75, 63], [9, 63]], c, { bevel: 5, tex: woodH }); for (const y of [41, 52]) p.line([[8, y], [76, y]], 1.4, darker(c, 0.55)); p.part(c, g => { g.moveTo(4, 32); g.quadraticCurveTo(4, 4, 24, 4); g.lineTo(60, 4); g.quadraticCurveTo(80, 4, 80, 32); g.closePath(); }, { bevel: 9, tex: woodH, light: 0.1 }); p.line([[8, 16], [76, 16]], 1.4, darker(c, 0.5)); p.line([[5, 25], [79, 25]], 1.4, darker(c, 0.5));
    for (const x of [13, 64]) { lidBand(p, x, 4, 60); for (const y of [9, 23, 38, 57]) p.px(x + 3, y, '#d8d5de', 2, 2); } p.rect(4, 29, 76, 4, '#77747f', { bevel: 2 }); p.poly([[34, 24], [50, 24], [50, 38], [42, 45], [34, 38]], GOLD, { bevel: 3, sheen: 0.7 }); p.ellipse(42, 32, 2.4, 2.4, DARK, FLAT); p.rect(41, 32, 2, 6, DARK, FLAT); p.mirror(42, () => p.poly([[4, 58], [12, 58], [12, 65], [4, 65]], '#77747f', { bevel: 2 }));
  });
  def('chestopen', { w: 84, h: 84, scale: 0.66 }, p => {
    const c = '#84563a'; p.part(darker(c, 0.25), g => { g.moveTo(8, 44); g.lineTo(10, 14); g.quadraticCurveTo(12, 4, 26, 4); g.lineTo(58, 4); g.quadraticCurveTo(72, 4, 74, 14); g.lineTo(76, 44); g.closePath(); }, { bevel: 5, tex: woodH }); p.poly([[14, 44], [16, 14], [68, 14], [70, 44]], '#33191f', { bevel: 3, edge: false }); for (const x of [15, 62]) lidBand(p, x, 4, 40);
    p.poly([[4, 44], [80, 44], [76, 52], [8, 52]], DARK, { bevel: 0, edge: false }); for (let i = 0; i < 15; i++) p.ellipse(14 + i * 4, 45 - Math.sin(i / 14 * 3.14) * 9 + (i % 3) * 1.6, 4, 2.8, GOLD, { bevel: 2, sheen: 0.8 }); p.poly([[50, 34], [56, 30], [61, 35], [55, 43]], '#d8344e', { bevel: 2, sheen: 1 }); bone(p, 24, 40, 34, 29, 1.8);
    p.glow(42, 40, 0.6, '#ffe2a0', 30); for (const [x, y] of [[30, 33], [44, 31], [60, 27], [22, 24], [50, 18]]) p.glowPath('#fff3cf', g => { g.rect(x, y - 1, 1, 3); g.rect(x - 1, y, 3, 1); });
    p.poly([[6, 48], [78, 48], [75, 81], [9, 81]], c, { bevel: 5, tex: woodH }); for (const y of [59, 70]) p.line([[8, y], [76, y]], 1.4, darker(c, 0.55)); for (const x of [13, 64]) lidBand(p, x, 48, 33); p.rect(4, 47, 76, 4, '#77747f', { bevel: 2 }); p.poly([[36, 50], [48, 50], [48, 58], [42, 62], [36, 58]], darker(GOLD, 0.2), { bevel: 2 });
  });
  const altar = p => { slab(p, 4, 99, 72, 12, darker(STONE, 0.15), { bevel: 3 }); slab(p, 12, 92, 56, 8, STONE); p.poly([[19, 62], [61, 62], [57, 93], [23, 93]], STONE, { bevel: 7, tex: stone }); p.part(darker(STONE, 0.5), g => { g.moveTo(30, 92); g.lineTo(30, 76); g.arc(40, 76, 10, Math.PI, 0); g.lineTo(50, 92); g.closePath(); }, { bevel: 1, edge: false }); p.poly([[10, 52], [70, 52], [66, 63], [14, 63]], STONE, { bevel: 4, tex: stone, light: 0.12 }); };
  def('shrine', { w: 80, h: 112, scale: 0.98, n: 4, flame: GRAVELIGHT }, (p, f, c) => {
    altar(p); skull(p, 40, 84, 0.72, { eyes: c }); p.mirror(40, () => { candle(p, 17, 52, 6, 11 + 2, '#e2d2ae', f * 1.5, c); }); p.part(GOLD, g => { g.moveTo(24, 40); g.lineTo(56, 40); g.quadraticCurveTo(53, 52, 40, 52); g.quadraticCurveTo(27, 52, 24, 40); }, { bevel: 4, sheen: 0.7 }); p.limb(23, 40, 57, 40, 1.8, 1.8, '#f0cd78', { bevel: 2 });
    flame(p, 40, 40, 25, 35, c, f * 1.57); p.glowPath(c, g => { g.lineWidth = 1; for (const x of [22, 58]) { g.moveTo(x, 67); g.lineTo(x + (x < 40 ? 3 : -3), 74); g.lineTo(x, 80); g.lineTo(x + (x < 40 ? 4 : -4), 87); } g.stroke(); return 'stroked'; });
  });
  def('shrineused', { w: 80, h: 112, scale: 0.98 }, p => {
    altar(p); skull(p, 40, 84, 0.72, { color: '#a99d88' }); p.mirror(40, () => { p.ellipse(17, 52, 6, 2.4, '#b8a988', { bevel: 2 }); p.rect(14, 47, 6, 5, '#b8a988', { bevel: 2 }); }); p.part('#8a7450', g => { g.moveTo(24, 40); g.lineTo(56, 40); g.quadraticCurveTo(53, 52, 40, 52); g.quadraticCurveTo(27, 52, 24, 40); }, { bevel: 4 }); p.ellipse(40, 40, 15, 2.6, '#3a3236', { bevel: 1 }); p.limb(23, 40, 57, 40, 1.8, 1.8, '#a08a62', { bevel: 2 }); p.ellipse(40, 39.4, 13, 2.2, '#2a2226', FLAT); crack(p, [[60, 54], [54, 62], [56, 72], [50, 80]]);
  });
  const plate = p => { p.poly([[10, 26], [82, 26], [91, 45], [1, 45]], darker(STONE, 0.2), { bevel: 3, tex: stone }); p.poly([[14, 28], [78, 28], [85, 42], [7, 42]], '#4d4752', { bevel: 1, edge: false, tex: stone }); };
  const HOLES = [[22, 32], [38, 32], [54, 32], [70, 32], [16, 39], [35, 39], [57, 39], [76, 39]];
  def('trapspikes', { w: 92, h: 60, scale: 0.5 }, p => p.with({ y: 12 }, () => {
    plate(p); p.line([[14, 28], [78, 28]], 1, '#7a7484');
    HOLES.forEach(([x, y], i) => {
      const h = [32, 38, 35, 31, 38, 44, 41, 36][i], tip = x + [2, -1, 1, -2, -2, 1, -1, 2][i], W = i < 4 ? 3.6 : 4.4, blood = i % 3 !== 1; p.ellipse(x, y, W + 2, 2.4, DARK, FLAT);
      p.poly([[x - W, y], [tip, y - h], [x + W, y]], '#aeb0c0', { bevel: 3, sheen: 0.8 }); p.poly([[tip, y - h], [x + W, y], [x + 0.5, y]], '#6f6f82', { bevel: 0, edge: false, dark: 0.4, clip: true }); p.line([[x - W * 0.45, y - 3], [tip - 0.4, y - h + 4]], 1, '#e8ebf2', { clip: true });
      if (blood) { p.poly([[x - 2.6, y - h * 0.5], [tip, y - h], [x + 2.6, y - h * 0.54], [x + 0.8, y - h * 0.36], [x - 0.8, y - h * 0.5]], '#b3202e', { bevel: 2, sheen: 0.6, edge: false, clip: true }); p.ellipse(x + W + 1, y + 1.5, 2.6, 1, '#7e1824', FLAT); }
      p.rect(x - W - 1, y - 1.6, W * 2 + 2, 2.6, '#5d5a69', { bevel: 1.4 });
    });
  }));
  def('trapsprung', { w: 92, h: 60, scale: 0.5 }, p => p.with({ y: 12 }, () => { plate(p); for (const [x, y] of HOLES) { p.ellipse(x, y, 5, 2, DARK, FLAT); p.px(x - 1, y - 1, '#a9a7b5', 2, 1); } p.blob([[40, 34], [52, 33], [56, 37], [46, 40], [38, 38]], '#6e1c28', { bevel: 1, edge: false, clip: true }); }));
  def('cache', { w: 80, h: 52, scale: 0.4 }, p => {
    p.ellipse(40, 46, 36, 5, '#3a2c2a', { bevel: 3, tex: rough }); p.poly([[10, 40], [44, 30], [74, 40], [42, 50]], DARK, { bevel: 0, edge: false }); p.blob([[30, 14], [42, 17], [52, 28], [52, 42], [40, 46], [24, 44], [20, 32]], '#8d6f48', { bevel: 8, tex: cloth }); p.blob([[28, 6], [38, 4], [42, 12], [38, 17], [30, 17]], '#8d6f48', { bevel: 3 }); p.limb(29, 16, 41, 17, 2, 2, '#5a3a2a', { bevel: 1 });
    for (const [x, y] of [[54, 41], [60, 43], [48, 45], [57, 38], [66, 45]]) p.ellipse(x, y, 4, 2.8, GOLD, { bevel: 2, sheen: 0.8 }); p.with({ rot: -0.35, ox: 14, oy: 40 }, () => slab(p, 2, 30, 24, 14, STONE, { bevel: 3 })); for (const [x, y] of [[57, 35], [34, 20], [66, 41]]) p.glowPath('#fff3cf', g => { g.rect(x, y - 2, 1, 5); g.rect(x - 2, y, 5, 1); }); p.glow(56, 40, 0.5, '#ffe2a0', 13);
  });
  def('cacheopen', { w: 80, h: 52, scale: 0.4 }, p => { p.ellipse(40, 46, 36, 5, '#3a2c2a', { bevel: 3, tex: rough }); p.poly([[12, 40], [44, 30], [72, 40], [42, 50]], DARK, { bevel: 0, edge: false }); p.blob([[44, 40], [58, 36], [66, 43], [54, 48], [40, 47]], '#8d6f48', { bevel: 3, tex: cloth }); p.with({ rot: -0.35, ox: 14, oy: 40 }, () => slab(p, 2, 30, 24, 14, STONE, { bevel: 3 })); });

  /* ways out */
  def('stairs', { w: 124, h: 128, scale: 1.22 }, p => {
    p.part(STONE, g => { g.moveTo(2, 127); g.lineTo(2, 58); g.arc(62, 60, 60, Math.PI, 0); g.lineTo(122, 127); g.closePath(); }, { bevel: 5, tex: stone }); const j = darker(STONE, 0.6);
    for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; p.line([[62 + 45 * Math.cos(a), 60 + 45 * Math.sin(a)], [62 + 60 * Math.cos(a), 60 + 60 * Math.sin(a)]], 1.4, j); } for (const y of [76, 92, 108]) { p.line([[2, y], [17, y]], 1.4, j); p.line([[107, y], [122, y]], 1.4, j); }
    p.part('#07050a', g => { g.moveTo(17, 127); g.lineTo(17, 60); g.arc(62, 60, 45, Math.PI, 0); g.lineTo(107, 127); g.closePath(); }, { bevel: 0, edge: false });
    // standing at the top of a flight that goes down and away: the nearest step is the widest and lies at your feet, every further one is narrower, higher in the picture and darker.
    // Roof and steps both run towards a point well below eye level, which is what says "down"
    const C = 88, STEP = 0.3, N = 9, at = (y, d) => C + (y - C) / d, half = d => 45 / d, depth = i => 1 + i * STEP + i * i * 0.035, gloom = d => Math.min(0.95, 0.1 + (d - 1) * 0.36);
    for (let i = 0; i < 7; i++) { const d = depth(i * 1.35), w = half(d), y = at(60, d), c = K.mix('#5d5464', '#07050a', Math.min(0.97, 0.3 + (d - 1) * 0.42)); p.part(c, g => { g.moveTo(62 - w, 127); g.lineTo(62 - w, y); g.arc(62, y, w, Math.PI, 0); g.lineTo(62 + w, 127); g.closePath(); }, { bevel: 0, edge: false, tex: stone, dither: 0.6 }); const e = darker(c, 0.6); p.line(Array.from({ length: 13 }, (_, k) => [62 + w * Math.cos(Math.PI + k / 12 * Math.PI), y + w * Math.sin(Math.PI + k / 12 * Math.PI)]), 1, e); }
    { const d = depth(N), w = half(d), y = at(60, d); p.part('#050408', g => { g.moveTo(62 - w, 127); g.lineTo(62 - w, y); g.arc(62, y, w, Math.PI, 0); g.lineTo(62 + w, 127); g.closePath(); }, { bevel: 0, edge: false }); p.glow(62, at(118, d) - 3, 0.5, '#2f8f7a', 15); }
    for (let i = N - 1; i >= 0; i--) {
      const d0 = depth(i), d1 = depth(i + 1), y0 = at(127, d0), y1 = at(127, d1), wn = half(d0 + (i ? (d1 - d0) * 0.4 : 0)), wf = half(d1), c = K.mix('#a89db0', '#0b0810', gloom(d0));
      p.poly([[62 - wn, y0], [62 + wn, y0], [62 + wf, y1], [62 - wf, y1]], c, { bevel: 0, edge: false, tex: stone, dither: 0.6 });                      // the tread, seen from above
      if (i) p.poly([[62 - wn, y0], [62 + wn, y0], [62 + wn, y0 - Math.max(1, 2.6 / d0)], [62 - wn, y0 - Math.max(1, 2.6 / d0)]], darker(c, 0.5), FLAT);    // in the shade of the step before it
      p.line([[62 - wf, y1 + 0.5], [62 + wf, y1 + 0.5]], d0 < 1.7 ? 1.6 : 1, K.mix(c, '#efe3cf', 0.5 * (1 - gloom(d0))));                                    // its worn front edge
    }
    p.part(STONE, g => { g.moveTo(50, 0); g.lineTo(74, 0); g.lineTo(71, 21); g.lineTo(53, 21); g.closePath(); }, { bevel: 4, tex: stone, light: 0.1 }); skull(p, 62, 10, 0.85, { color: '#a59cab', eyes: GRAVELIGHT }); p.mirror(62, () => { slab(p, 0, 114, 22, 14, STONE, { bevel: 3 }); slab(p, 0, 54, 19, 7, STONE, { bevel: 3 }); });
  });
  def('door', { w: 116, h: 144, scale: 1.25 }, p => {
    // open frame: the middle stays transparent, the leaf hangs swung back on the left
    p.part(STONE, g => { g.moveTo(2, 143); g.lineTo(2, 0); g.lineTo(114, 0); g.lineTo(114, 143); g.lineTo(98, 143); g.lineTo(98, 56); g.arc(58, 56, 40, 0, Math.PI, true); g.lineTo(18, 143); g.closePath(); }, { bevel: 5, tex: stone }); const j = darker(STONE, 0.6); for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; p.line([[58 + 41 * Math.cos(a), 56 + 41 * Math.sin(a)], [58 + 53 * Math.cos(a), 56 + 53 * Math.sin(a)]], 1.4, j); } for (const y of [72, 90, 108, 126]) { p.line([[2, y], [18, y]], 1.4, j); p.line([[98, y], [114, y]], 1.4, j); }
    p.poly([[18, 40], [34, 30], [34, 136], [18, 143]], WOOD, { bevel: 3, tex: woodV }); for (const y of [56, 116]) p.poly([[18, y], [34, y - 4], [34, y + 2], [18, y + 6]], IRON, { bevel: 2 }); p.line([[26, 36], [26, 139]], 1, darker(WOOD, 0.5)); p.part('#a7a3ae', g => { g.lineWidth = 1.8; g.arc(31, 88, 3.4, 0, 7); g.stroke(); return 'stroked'; }, { bevel: 1 }); skull(p, 58, 9, 0.75, { color: '#a59cab' });
  });

  /* ---------- spirits, missiles, pickups ---------- */
  def('minion', { w: 60, h: 72, scale: 0.46, lift: 0.34, n: 3 }, (p, f) => {
    const s = [0, 1.6, -1][f], bite = f === 2, c = GRAVELIGHT; p.glow(30, 28, 0.5, c, 29); const wisp = (col, w, l, o) => p.glowPath(col, g => { g.moveTo(30 - w, 30); g.bezierCurveTo(30 - w + s, 46, 24 + s * 2 + o, 48, 33 + s * 2 + o, l); g.bezierCurveTo(31 + s + o, 56, 41 + s + o, 50, 30 + w, 30); });
    wisp(K.mix(c, '#143038', 0.62), 14, 71, 4); wisp(K.mix(c, '#1c4a52', 0.34), 10, 66, 1); wisp(c, 5, 60, 0); for (const [x, y] of [[20, 52], [44, 47], [40, 62]]) p.glowPath(c, g => g.rect(x + s, y - s * 2, 2, 2));
    if (bite) p.blob([[20, 40], [40, 40], [37, 51], [30, 54], [23, 51]], '#d5dcc6', { bevel: 4 }); else p.blob([[21, 34], [39, 34], [36, 44], [30, 46], [24, 44]], '#c6cfb8', { bevel: 4 }); p.blob([[30, 6], [43, 11], [47, 24], [42, 33], [38, 39], [22, 39], [18, 33], [13, 24], [17, 11]], '#e3ead2', { bevel: 11 }); for (const x of [23.4, 36.6]) { p.ellipse(x, 25, 5, 5.4, '#0f2a2c', { bevel: 1, edge: false }); p.glow(x, 25.6, bite ? 2.8 : 2.2, c, 8); } p.poly([[30, 29], [33, 35], [27, 35]], '#0f2a2c', FLAT); for (const x of [25, 29, 33]) p.rect(x, 37, 1.6, bite ? 7 : 5, '#4a6a60', FLAT); if (bite) p.rect(23, 41, 14, 3, '#0f2a2c', FLAT);
  });
  const PROJ = { w: 44, h: 44, scale: 0.34, lift: 0.4, n: 3 };
  def('proj_fire', PROJ, (p, f) => { const c = '#ff8a3a', s = f * 2.1; p.glow(22, 22, 0.5, c, 21); p.glowPath('#c2331f', g => { for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, r = 10 + 4.4 * Math.sin(a * 5 + s) + 2 * Math.sin(a * 3 - s); g.lineTo(22 + r * Math.cos(a), 22 + r * Math.sin(a)); } }); p.glowPath(c, g => { for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, r = 7.6 + 2.6 * Math.sin(a * 4 - s); g.lineTo(22 + r * Math.cos(a), 22 + r * Math.sin(a)); } }); p.glow(21, 21, 4.6, '#ffe39a'); });
  def('proj_frost', PROJ, (p, f) => { p.glow(22, 22, 0.5, '#9df0ff', 20); p.with({ rot: f * 0.35, ox: 22, oy: 22 }, () => { for (let i = 0; i < 6; i++) p.with({ rot: i * 1.047, ox: 22, oy: 22 }, () => { p.poly([[19, 20], [22, i % 2 ? 7 : 2], [25, 20]], '#a9e2f8', { bevel: 2, sheen: 1 }); p.glowPath('#eaffff', g => g.rect(21.4, i % 2 ? 11 : 7, 1, 9)); }); p.ellipse(22, 22, 5, 5, '#d8f6ff', { bevel: 3, sheen: 1 }); p.glow(22, 22, 2.6, '#c8f8ff'); }); });
  def('proj_storm', PROJ, (p, f) => { const c = '#ffe45c', r = MD.rng(40 + f); p.glow(22, 22, 0.5, '#8fb4ff', 21); for (let k = 0; k < 6; k++) { let a = k * 1.047 + f * 0.5, x = 22, y = 22; const q = [[x, y]]; for (let i = 0; i < 4; i++) { a += r.range(-0.8, 0.8); x += Math.cos(a) * 4.9; y += Math.sin(a) * 4.9; q.push([x, y]); } p.glowPath(k % 2 ? '#a9c6ff' : c, g => { g.lineWidth = 2.3; q.forEach((e, i) => i ? g.lineTo(e[0], e[1]) : g.moveTo(e[0], e[1])); g.stroke(); return 'stroked'; }); } p.glow(22, 22, 5, '#fff6c0', 9); });
  def('proj_venom', PROJ, (p, f) => { p.glow(22, 22, 0.5, '#8fd84a', 19); p.blob([[22, 10], [33, 15], [35, 24], [30, 33], [21, 35], [12, 30], [10, 20], [14, 13]].map(([x, y], i) => [x + Math.sin(i * 2 + f * 2) * 1.4, y + Math.cos(i * 3 + f * 2) * 1.4]), '#5f9a34', { bevel: 9, sheen: 1 }); p.glowPath('#c8f07a', g => { g.arc(18, 17, 2.6, 0, 7); }); p.glowPath('#a8e05a', g => { g.moveTo(31, 26); g.arc(28, 26, 2, 0, 7); g.moveTo(22, 30); g.arc(20, 30, 1.6, 0, 7); }); for (const [x, y, r] of [[37, 12 + f, 2.4], [7, 32 - f, 2], [36, 36, 1.6]]) p.ellipse(x, y, r, r, '#7dbb44', { bevel: 2, sheen: 1 }); });
  def('proj_shadow', PROJ, (p, f) => { const c = '#b46bff'; p.glow(22, 22, 0.5, c, 21); p.with({ rot: f * 0.7, ox: 22, oy: 22 }, () => { for (let i = 0; i < 5; i++) p.with({ rot: i * 1.2566, ox: 22, oy: 22 }, () => p.glowPath(i % 2 ? '#7a34c8' : c, g => { g.moveTo(22, 14); g.quadraticCurveTo(33, 9, 36, 19); g.quadraticCurveTo(30, 14, 23, 21); })); }); p.ellipse(22, 22, 7, 7, '#1c0c2c', { bevel: 4 }); p.glow(19.4, 21, 1.4, '#e6c8ff'); p.glow(24.8, 21, 1.4, '#e6c8ff'); });
  def('proj_bone', PROJ, (p, f) => { p.glow(22, 22, 0.4, GRAVELIGHT, 17); p.with({ rot: f * 1.047, ox: 22, oy: 22 }, () => { bone(p, 11, 22, 33, 22, 3.4); p.line([[14, 21], [30, 21]], 1, '#fff6df'); }); });
  def('marrowmote', { w: 28, h: 32, scale: 0.19, lift: 0.3, n: 3 }, (p, f) => { const k = [0, 0.7, -0.5][f]; p.glow(14, 18, 0.5, '#e08a86', 13.5); p.part('#f3d9b8', g => { g.moveTo(14 + k, 4 - k); g.bezierCurveTo(16, 11, 22 + k, 14, 22 + k * 0.5, 20); g.arc(14, 20, 8 + k * 0.5, 0, Math.PI); g.bezierCurveTo(6 - k, 14, 12, 11, 14 + k, 4 - k); }, { bevel: 6, sheen: 0.6 }); p.glowPath('#c9606a', g => g.arc(14.5, 21, 4.6 + k * 0.5, 0, 7)); p.glowPath('#f0a09a', g => g.arc(13.8, 20.2, 3.2 + k * 0.4, 0, 7)); p.glowPath('#ffeadb', g => { g.rect(12, 18, 2, 2); g.rect(10, 13, 1, 3); }); });
  def('bonechip', { w: 22, h: 18, scale: 0.1 }, p => p.poly([[2, 11], [8, 3], [19, 6], [17, 11], [10, 15]], BONE, { bevel: 4 }), p => bone(p, 5, 13, 17, 5, 2), p => p.poly([[3, 14], [9, 2], [14, 8], [19, 9], [12, 15]], '#cfc09e', { bevel: 3 }));
  def('coin', { w: 24, h: 24, scale: 0.13, n: 4 }, (p, f) => { const rx = [9.4, 6.6, 2.6, 6.6][f]; p.ellipse(12.6, 12, rx, 9.4, darker(GOLD, 0.35), { bevel: 1 }); p.ellipse(12, 12, rx, 9.4, GOLD, { bevel: 3, sheen: 0.8 }); if (f !== 2) { p.part(darker(GOLD, 0.35), g => { g.lineWidth = 1; g.ellipse(12, 12, rx * 0.66, 6.2, 0, 0, 7); g.stroke(); return 'stroked'; }, FLAT); p.rect(12 - rx * 0.12, 9, Math.max(1, rx * 0.24), 6, darker(GOLD, 0.45), FLAT); } p.glowPath('#fff3cf', g => { g.rect(12 - rx * 0.6, 5, 1, 3); g.rect(12 - rx * 0.6 - 1, 6, 3, 1); }); });

  /* ================= first person ================= */
  const GLOVE = '#7d5539', GLOVE_D = '#5d3c2b', COAT = '#4a4058';
  /* right fist closed on a shaft that runs along local y. Seen from the wielder's side: fingertips curl in from the left,
     thumb locks over the first two. */
  function fist(p, x, y, rot, s) {
    p.with({ x, y, rot, sx: s, sy: s }, () => {
      p.blob([[2, -23], [15, -23], [24, -10], [25, 8], [18, 21], [2, 23]], GLOVE_D, { bevel: 8, tex: cloth });
      for (let i = 3; i >= 0; i--) { const v = -16.4 + i * 10.8, l = [-12, -13.4, -12.6, -10][i]; p.limb(6, v, l, v + 0.8, 5.9, 5.7, GLOVE, { bevel: 5, tex: cloth, dark: i * 0.07 }); p.line([[l + 6.4, v - 4], [l + 5.6, v + 4]], 1, darker(GLOVE, 0.45)); }
      p.blob([[12, -8], [24, -8], [28, 6], [22, 20], [12, 21], [7, 8]], GLOVE, { bevel: 9, tex: cloth });
      p.limb(18, 3, 10, -12, 8.2, 6.4, GLOVE, { bevel: 6, tex: cloth, light: 0.08 }); p.limb(10, -12, -5, -14.6, 6.6, 5.4, GLOVE, { bevel: 5, tex: cloth, light: 0.14 });
      p.line([[8, -17.4], [11.4, -8.6]], 1, darker(GLOVE, 0.4)); p.line([[23, -4], [19, 7], [20, 17]], 1, '#b98a5c', { alpha: 0.7 }); p.rect(15, 8, 7, 7, '#8f6a4c', { bevel: 1, edge: false }); for (const [a, b] of [[14, 9], [14, 13], [22, 8], [22, 13]]) p.px(a, b, '#d9b98a');
    });
  }
  function sleeve(p, x, y, tx, ty, r1, r2) {
    const a = Math.atan2(ty - y, tx - x), c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + c * u - s * v, y + s * u + c * v], len = Math.hypot(tx - x, ty - y);
    p.poly([at(6, -r1), at(len, -r2), at(len, r2), at(6, r1)], COAT, { bevel: 13, tex: (i, j) => Math.sin((i * c + j * s) * 0.32 + n1(i >> 2, j >> 2)) * 0.45 });
    p.poly([at(2, -r1 - 2.4), at(13, -r1 - 4), at(13, r1 + 4), at(2, r1 + 2.4)], '#5d5170', { bevel: 6, light: 0.1 }); p.line([at(4.6, -r1 - 1), at(4.6, r1 + 1)], 1, '#8a7da0'); const b = at(17, -r1 * 0.2); p.ellipse(b[0], b[1], 2, 2, GOLD, { bevel: 2 });
  }
  /* head: [from u, centre u, enlargement] swells the business end so it still reads when foreshortened. */
  /* poses: hand position, direction the weapon points, foreshortening k, px per unit at the hand */
  const HOLD = { x: 104, y: 112, dx: -0.4, dy: -0.917, k: 0.0125, s: 4.5, fs: 0.84 };
  const SLASH = { x: 98, y: 98, dx: -0.95, dy: -0.31, k: 0.021, s: 4.6, fs: 0.92 };
  const THRUST = { x: 88, y: 92, dx: -0.44, dy: -0.898, k: 0.036, s: 5.2, fs: 0.98 };
  const POSE = {
    spade: { grip: -2, head: [14, 20, 1.22] }, sword: { grip: -2.2 }, dagger: { grip: -2.2, s: 1.12, thrust: true }, axe: { grip: -3, head: [15, 20.4, 1.42] }, mace: { grip: -3, head: [15, 20, 1.1] },
    spear: { grip: 0, thrust: true }, staff: { grip: 0, thrust: true, up: true }
  };
  function project(o, grip, mul, head) {
    const S = o.s * (mul || 1), px = -o.dy, py = o.dx;   // across-axis, pointing right of the weapon
    return (u, v) => { if (head && u > head[0]) { u = head[1] + (u - head[1]) * head[2]; v *= head[2]; } const t = u - grip, w = 1 / (1 + Math.max(-0.4, o.k * t)); return [o.x + (o.dx * t + px * v) * S * w, o.y + (o.dy * t + py * v) * S * w, S * w]; };
  }
  const cache = {}, memo = (k, fn) => cache[k] || (cache[k] = fn());
  const W = 150, HH = 150;
  /* which pixels of the painting so far belong to the thing itself. before: an earlier answer, for what was already there */
  function body(p, before) { const n = p.w * p.h, m = new Uint8Array(n), D = p.data; for (let i = 0; i < n; i++) m[i] = D[i * 4 + 3] && !(before && before[i]) ? 1 : 0; return m; }
  /* one whole pixel outside the dark outline; wide adds a second, broken one. Painted lit and glowing, so it is there in the dark and before a bright wall */
  const RIM = [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]], RIM2 = [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -1], [-2, 1], [2, -1], [2, 1], [-1, -2], [1, -2], [-1, 2], [1, 2]];
  function rim(s, color, wide) {
    if (!s || !s.body) return s; const all = s.rims || (s.rims = {}), key = color + (wide ? 2 : 1); if (all[key]) return all[key];
    const w = s.w, h = s.h, m = s.body, c = K.cv(w, h, true), g = K.cv(w, h, true), x = c.getContext('2d'), y = g.getContext('2d'); x.drawImage(s.color, 0, 0); y.drawImage(s.glow, 0, 0);
    const im = x.getImageData(0, 0, w, h), gm = y.getImageData(0, 0, w, h), q = K.hex(color), near = (i, j, l) => { for (const [a, b] of l) { const X = i + a, Y = j + b; if (X >= 0 && Y >= 0 && X < w && Y < h && m[Y * w + X]) return true; } return false; };
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) {
      if (im.data[k + 3]) continue; const a = near(i, j, RIM) ? 235 : wide && (i + j) % 2 && near(i, j, RIM2) ? 150 : 0; if (!a) continue;
      for (let n = 0; n < 3; n++) { im.data[k + n] = q[n] * a / 255; gm.data[k + n] = q[n]; } im.data[k + 3] = 255; gm.data[k + 3] = a;
    }
    x.putImageData(im, 0, 0); y.putImageData(gm, 0, 0); return all[key] = Object.assign({}, s, { color: c, glow: g, rims: null });
  }
  /* type, or type!name for a piece with a picture of its own (js/gfx/named.js). The same for offhand */
  function weapon(full, tier, frame) {
    let type = String(full).split('!')[0]; if (!POSE[type]) type = full = 'spade'; const t = MD.clamp(tier | 0, 0, 7); frame = frame === 'swing' ? 'swing' : 'hold';
    return memo('w/' + full + t + frame, () => {
      const P = POSE[type]; let own = null, o = frame === 'hold' ? HOLD : P.thrust ? THRUST : SLASH;
      if (P.up) o = frame === 'hold' ? Object.assign({}, HOLD, { dx: -0.24, dy: -0.971 }) : Object.assign({}, THRUST, { k: 0.024, y: 98 });
      const map = project(o, P.grip, P.s, P.head), s = K.draw(W, HH, p => {
        MD.WeaponArt.draw(p, full, t, map, true, frame); own = body(p);
        const a = Math.atan2(o.dy, o.dx) + Math.PI / 2, wx = o.x + 17 * Math.cos(a) - 8 * Math.sin(a), wy = o.y + 17 * Math.sin(a) + 8 * Math.cos(a);
        sleeve(p, wx, wy, 162, frame === 'hold' ? 168 : 158, 15 * o.fs, 25); fist(p, o.x, o.y, a, o.fs);
      });
      const tip = map({ sword: 26, axe: 22, mace: 24, dagger: 17, spear: 28, staff: 23.4, spade: 25 }[type], 0);
      return Object.assign(s, { scale: 1, anchor: 'br', tip: [tip[0], tip[1]], body: own });
    });
  }
  /* left hand holding up an iron lantern; the arm leaves by the bottom left corner */
  function lantern(frame, tier, name) {
    const f = ((frame | 0) % 4 + 4) % 4, Q = name && MD.Named && MD.Named.of(name), O = Q && Q.held || {}, M = Q ? Q.M : tier == null ? null : MD.Materials[MD.clamp(tier | 0, 0, 7)], IRON = O.iron ? O.iron : M ? K.mix(M.metal, M.dark, 0.3) : '#5d5b66', LID = O.lid || (M ? M.metal : '#6a6773'), BAIL = O.bail || (M ? M.trim : '#8b8895'), EDGE = O.edge ? O.edge : M ? K.mix(M.metal, '#fff8e6', 0.35) : '#a9a6b4';
    return memo('l' + f + (Q ? '!' + name : M ? M.id : ''), () => {
      let own = null; const cx = 56, c = O.light || '#8af0c2', s = K.draw(90, 110, p => {
        sleeve(p, 27, 33, 2, 124, 11, 21); const arm = body(p), sw = [0, 0.012, 0, -0.012][f];
        p.with({ rot: sw, ox: 48, oy: 20 }, () => {
          p.part(BAIL, g => { g.lineWidth = 2.4; g.moveTo(40, 45); g.quadraticCurveTo(40, 21, 48, 19); g.quadraticCurveTo(68, 21, 72, 45); g.stroke(); return 'stroked'; }, { bevel: 2 });
          p.poly([[49, 33], [63, 33], [66, 39], [46, 39]], IRON, { bevel: 3 }); p.poly([[45, 39], [67, 39], [78, 51], [34, 51]], LID, { bevel: 5, tex: rough }); for (const x of [50, 56, 62]) p.line([[x, 41], [cx + (x - cx) * 1.6, 50]], 1, darker(IRON, 0.4));
          p.rect(38, 51, 36, 43, '#182a2a', { bevel: 0, edge: false, dither: 0 }); p.glow(cx, 76, 0.5, c, 21); p.glowPath(O.light ? K.mix(O.light, '#0c1418', 0.72) : '#1f5a50', g => g.rect(39, 52, 34, 41)); p.glowPath(O.light ? K.mix(O.light, '#0c1418', 0.45) : '#2f8a74', g => g.ellipse(cx, 74, 14, 17, 0, 0, 7));
          if (O.inside) O.inside(p, cx, 86, f); else skull(p, cx, 86, 0.72, { color: '#d8e6c8', teeth: false }); flame(p, cx, 80, 17, 25, c, f * 1.57); if (!O.inside) { p.glow(cx - 3.2, 87, 1.3, c); p.glow(cx + 3.2, 87, 1.3, c); }
          for (const x of [36, 73]) p.limb(x + 1.5, 51, x + 1.5, 94, 2.4, 2.4, IRON, { bevel: 3 }); p.limb(cx, 51, cx, 56, 1.4, 1.4, IRON, { bevel: 1 }); p.limb(38, 72, 74, 72, 1.1, 1.1, IRON, { bevel: 1 }); p.poly([[33, 93], [79, 93], [82, 102], [30, 102]], LID, { bevel: 4, tex: rough }); p.line([[34, 94.6], [78, 94.6]], 1, EDGE);
        }); own = body(p, arm);
        // left fist, mirrored, over the bail
        p.with({ x: 42, y: 21, sx: -0.66, sy: 0.66, rot: 0.12 }, () => { p.blob([[-2, -20], [15, -21], [24, -8], [25, 12], [16, 22], [-2, 20]], GLOVE_D, { bevel: 7 }); for (let i = 3; i >= 0; i--) { const u = -13 + i * 9.6; p.limb(u + 1, -10, u, 9, 5.4, 5.2, GLOVE, { bevel: 4, tex: cloth, dark: i * 0.06 }); p.line([[u - 4, 1], [u + 4, 1.6]], 1.5, darker(GLOVE, 0.45)); } p.limb(24, 12, 8, 15, 7.4, 5.6, GLOVE, { bevel: 5, tex: cloth, light: 0.12 }); });
      });
      return Object.assign(s, { scale: 1, anchor: 'bl', flame: [cx, 74], body: own });
    });
  }
  const FACE = ['#6f5d46', '#7d5838', '#7e3a30', '#3f6258', '#5b3438', '#5a2443', '#2f5478', '#2a1a40'];
  /* the outline of the shield in each metal, as on its icon: lid, round, heater, round, heater, crowned, cut, horned */
  const edgy = q => q.flatMap((a, i) => { const b = q[(i + 1) % q.length], l = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; return [a, l(0.18), l(0.82)]; }), round = Array.from({ length: 12 }, (_, i) => [58 + Math.cos(i * 0.5236) * 51, 67 + Math.sin(i * 0.5236) * 51]), heater = edgy([[9, 16], [58, 11], [107, 16], [106, 64], [92, 98], [58, 122], [24, 98], [10, 64]]);
  const OUTS = [edgy([[34, 11], [82, 11], [106, 44], [88, 121], [30, 121], [10, 44]]), round, heater, round, heater, edgy([[8, 18], [34, 24], [58, 11], [82, 24], [108, 18], [104, 70], [90, 101], [58, 122], [26, 101], [12, 70]]), edgy([[58, 9], [96, 26], [110, 66], [86, 104], [58, 122], [30, 104], [6, 66], [20, 26]]), edgy([[8, 10], [32, 22], [58, 15], [84, 22], [108, 10], [105, 88], [58, 122], [11, 88]])];
  function offhand(full, tier) {
    const name = String(full).split('!')[1], Q = name && MD.Named && MD.Named.of(name), O = Q && Q.held || {}; let kind = String(full).split('!')[0]; kind = /tome|book|grim/.test(kind) ? 'tome' : /dag|knife/.test(kind) ? 'dagger' : /lan|lamp/.test(kind) ? 'lantern' : 'shield'; const t = MD.clamp(tier == null ? 1 : tier | 0, 0, 7), M = Q ? Q.M : MD.Materials[t], face = O.face || FACE[t];
    if (kind === 'lantern') return lantern(0, tier, name);
    return memo('o/' + full + t, () => {
      let own = null; const s = K.draw(116, 124, p => {
        if (kind === 'dagger') {
          // the right-hand pose seen in a mirror
          const o = { x: 78, y: 86, dx: -0.36, dy: -0.933, k: 0.014, s: 4.4, fs: 0.8 };
          p.flipX(58, () => { MD.WeaponArt.draw(p, 'dagger' + (name ? '!' + name : ''), t, project(o, -2.2, 1), true); own = body(p); const a = Math.atan2(o.dy, o.dx) + Math.PI / 2; sleeve(p, o.x + 17 * Math.cos(a) - 6 * Math.sin(a), o.y + 17 * Math.sin(a) + 6 * Math.cos(a), 130, 140, 12, 21); fist(p, o.x, o.y, a, o.fs); });
        } else if (kind === 'shield') {
          // the back of the shield: planks, rim, straps, and the arm through them
          const out = O.out || OUTS[t];
          p.blob(out, M.metal, { bevel: 7, sheen: M.sheen, tex: M.rough ? rough : null }); p.blob(out.map(([x, y]) => [59 + (x - 59) * 0.87, 68 + (y - 68) * 0.87]), face, { bevel: 5, tex: t < 6 ? woodV : t === 6 ? ice : cloth, sheen: t === 6 ? 0.8 : 0 }); if (t < 6) for (const x of [28, 45, 62, 79, 94]) p.line([[x, 22], [x - 2, 116]], 1.2, darker(face, 0.55), { clip: true });
          if (O.back) O.back(p, M);
          for (const y of [40, 92]) p.poly([[16, y], [102, y - 4], [102, y + 3], [16, y + 7]], M.trim, { bevel: 2, sheen: M.sheen, clip: true }); for (const [x, y] of [[22, 43], [96, 39], [22, 95], [94, 91], [59, 41], [58, 93]]) p.ellipse(x, y, 2.2, 2.2, M.metal, { bevel: 2, sheen: 0.4, clip: true });
          if (M.glow && t > 5) { p.glowPath(M.glow, g => { g.lineWidth = 1.4; g.moveTo(86, 48); g.lineTo(93, 62); g.lineTo(86, 72); g.lineTo(92, 84); g.stroke(); return 'stroked'; }); }
          own = body(p); p.with({ rot: 0.02 }, () => { sleeve(p, 66, 72, -12, 132, 13, 22); p.poly([[30, 78], [42, 70], [57, 98], [45, 107]], GLOVE_D, { bevel: 4 }); }); p.flipX(74, () => fist(p, 74, 62, -0.55, 0.82)); p.limb(80, 38, 84, 45, 4, 4, GLOVE_D, { bevel: 3 }); p.limb(64, 84, 62, 91, 4, 4, GLOVE_D, { bevel: 3 });
        } else {
          sleeve(p, 40, 98, -8, 140, 14, 23); const cov = O.cover || ['#75634a', '#5c3d2c', '#5a3a6a', '#3f6258', '#cbb990', '#7a2440', '#35608c', '#35224a'][t], ink = O.ink || M.glow || GRAVELIGHT;
          p.blob([[30, 86], [52, 80], [70, 88], [72, 104], [50, 114], [32, 106]], GLOVE_D, { bevel: 8, tex: cloth }); const arm = body(p); p.poly([[6, 42], [54, 56], [108, 34], [112, 88], [58, 112], [10, 96]], cov, { bevel: 4 }); for (let i = 0; i < 3; i++) { p.part('#e9dcc0', g => { g.moveTo(10 + i, 40 - i * 2); g.quadraticCurveTo(36, 36 - i * 2, 56, 54 - i * 2); g.lineTo(58, 105 - i * 2); g.quadraticCurveTo(38, 86 - i * 2, 13 + i, 91 - i * 2); g.closePath(); }, { bevel: 2, dark: 0.25 - i * 0.12, tex: cloth }); p.part('#e9dcc0', g => { g.moveTo(105 - i, 33 - i * 2); g.quadraticCurveTo(74, 34 - i * 2, 56, 54 - i * 2); g.lineTo(58, 105 - i * 2); g.quadraticCurveTo(80, 84 - i * 2, 108 - i, 83 - i * 2); g.closePath(); }, { bevel: 2, dark: 0.3 - i * 0.12, tex: cloth }); }
          p.line([[56, 51], [58, 101]], 1.6, '#8a7560'); for (let i = 0; i < 6; i++) { const y = 45 + i * 7; p.line([[18, y - 2], [34, y], [48, y + 7]], 1.2, '#6a5a5a'); if (i !== 2 && i !== 3) p.line([[66, y + 5], [82, y - 5], [98, y - 8 + (i % 2)]], 1.2, '#6a5a5a'); }
          p.part('#8e2432', g => { g.lineWidth = 1.6; g.ellipse(84, 58, 10, 8.4, -0.25, 0, 7); g.stroke(); return 'stroked'; }, FLAT); p.glow(84.5, 58.5, 1.2, ink, 19); p.glowPath(ink, g => { g.lineWidth = 1; g.moveTo(84, 52); g.lineTo(79, 62); g.lineTo(90, 60); g.closePath(); g.moveTo(84, 48); g.lineTo(84, 45); g.moveTo(95, 56); g.lineTo(99, 55); g.moveTo(73, 61); g.lineTo(69, 62); g.moveTo(85, 68); g.lineTo(85, 71); g.stroke(); return 'stroked'; }); for (const [x, y] of [[84, 42], [92, 34], [77, 30], [87, 22]]) p.glowPath(ink, g => g.rect(x, y, 2, 2));
          for (const [x, y] of [[8, 41], [108, 35], [111, 86], [11, 94]]) p.ellipse(x, y, 3.6, 3.6, M.metal, { bevel: 2, sheen: M.sheen }); own = body(p, arm); p.limb(30, 104, 24, 86, 8, 6.4, GLOVE, { bevel: 6, tex: cloth }); p.limb(24, 86, 30, 74, 6.4, 5, GLOVE, { bevel: 5, tex: cloth, light: 0.12 }); p.line([[19, 88], [28, 85]], 1, darker(GLOVE, 0.45));
        }
      });
      return Object.assign(s, { scale: 1, anchor: 'bl', body: own });
    });
  }

  /* ---------- lookup ---------- */
  function parse(id) { if (DEFS[id]) return [id, 0]; const m = /^(.*?)(\d+)$/.exec(id); return m && DEFS[m[1]] ? [m[1], +m[2]] : null; }
  MD.Props = {
    has: id => !!parse(String(id)),
    ids: () => Object.keys(DEFS),
    /* ['tombstone','tombstone1',...]: every look a prop comes in */
    variants: id => { const q = parse(String(id)); return q ? DEFS[q[0]].map((_, i) => (i ? q[0] + i : q[0])) : []; },
    /* number of animation frames */
    frames: id => { const q = parse(String(id)); return q ? DEFS[q[0]][q[1] % DEFS[q[0]].length].n || 1 : 0; },
    get(id, frame, flameColor) {
      const q = parse(String(id)); if (!q) return null; const list = DEFS[q[0]], v = q[1] % list.length, d = list[v], n = d.n || 1, f = (((frame | 0) % n) + n) % n, c = d.flame ? flameColor || d.flame : '';
      return memo([q[0], v, f, c].join('/'), () => Object.assign(K.draw(d.w, d.h, p => d.draw(p, f, c)), { scale: d.scale, lift: d.lift || 0, frames: n }));
    },
    url(id, frame, flameColor) { const s = this.get(id, frame, flameColor); return s ? s.url || (s.url = K.flat(s).toDataURL()) : ''; },
    weapon, lantern, offhand, rim, body
  };
})(typeof window !== 'undefined' ? window : globalThis);
