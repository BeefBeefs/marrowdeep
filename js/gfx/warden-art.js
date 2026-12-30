/* Marrowdeep, what the wardens hold: one small thing for each office of js/data/wardens.js, 'warden_<id>'. Same contract as props.js, which it extends in place.
   20 to 32 pixels, one picture each, with one highlight. They are painted large for their size, because all that is ever seen of them is the outline and one bright spot by torchlight.
   grip: where the hand is, as a share of width and height, for whoever wants to hang it on somebody. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props; if (!K || !Old) return;
  const INK = '#1c0f1c', BRASS = '#e0a83e', IRON = '#8a8894', WOOD = '#9a6638', PALE = '#cf9f62', PAPER = '#f2e8cc', RED = '#c23a34', LEAF = '#4f8a4a', WHITE = '#fffdf0';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, dark = (c, t) => K.mix(c, '#140b16', t);
  const loop = (p, x, y, rx, ry, w, c, o) => p.part(c, g => { g.lineWidth = w; g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); return 'stroked'; }, o || { bevel: 1, sheen: 0.6 });
  const dot = (p, x, y, w, h, c) => p.rect(x, y, w || 1, h || 1, c || WHITE, FLAT);
  const DEFS = {}, def = (id, w, h, grip, draw) => { DEFS['warden_' + id] = { w, h, grip, draw }; };

  const key = (p, x, y, rot, len, c) => p.with({ x, y, rot }, () => { p.limb(0, 1, 0, len, 1.4, 1.4, c, { bevel: 1, sheen: 0.6 }); p.rect(0, len - 5, 4.6, 2, c, FLAT); p.rect(0, len - 1, 4.6, 2.4, c, FLAT); });
  def('keys', 28, 32, [0.5, 0.12], p => { key(p, 9, 13, 0.55, 14, dark(BRASS, 0.25)); key(p, 19, 13, -0.5, 14, IRON); key(p, 14, 14, 0.02, 15, BRASS); loop(p, 14, 8.5, 6.4, 6.4, 2.6, IRON); dot(p, 10, 4, 2, 2); });
  def('toll', 30, 26, [0.5, 0.95], p => { p.rect(3, 9, 24, 15, WOOD, { bevel: 2 }); p.poly([[2, 9], [6, 3], [24, 3], [28, 9]], PALE, { bevel: 1 }); p.rect(9, 5, 12, 2.4, INK, FLAT); p.rect(3, 13, 24, 2, dark(IRON, 0.35), FLAT); p.rect(12, 12, 6, 6, BRASS, { bevel: 1, sheen: 0.7 }); p.rect(14, 14, 2, 3, INK, FLAT); dot(p, 12, 12, 2, 1); });
  def('lamps', 20, 32, [0.35, 0.8], p => {
    p.limb(6.4, 29, 10, 11, 1.5, 1.3, WOOD, { bevel: 1 }); p.poly([[6.6, 12], [14, 12], [12.4, 15], [8.2, 15]], IRON, { bevel: 1 }); p.glow(10.4, 7, 0.5, '#ffb24a', 9);
    p.glowPath('#ff9a3a', g => { g.moveTo(6.6, 11.6); g.quadraticCurveTo(5, 6, 10.6, 0.6); g.quadraticCurveTo(16, 6, 14.2, 11.6); g.closePath(); }); p.glowPath('#fff2c0', g => { g.moveTo(8.6, 11.6); g.quadraticCurveTo(8.2, 8, 10.6, 5.4); g.quadraticCurveTo(12.8, 8, 12.2, 11.6); g.closePath(); });
  });
  def('register', 32, 28, [0.5, 0.95], p => { p.poly([[4, 6], [24, 2], [30, 20], [10, 26]], '#8a2f3c', { bevel: 2 }); p.poly([[10, 26], [30, 20], [29, 17], [9, 22.6]], PAPER, { bevel: 0, edge: false }); p.poly([[4, 6], [7.4, 5.3], [13, 24.8], [10, 26]], dark('#8a2f3c', 0.4), FLAT); p.poly([[11.5, 9.5], [21, 7.6], [22, 11], [12.6, 13]], PAPER, FLAT); dot(p, 14, 10, 5, 1, INK); p.rect(24.5, 3.5, 3, 3, BRASS, { bevel: 1, sheen: 0.7 }); dot(p, 25, 4, 1, 1); });
  def('rats', 30, 32, [0.5, 0.18], p => {
    p.blob([[15, 10], [25, 15], [28, 25], [22, 31], [8, 31], [2, 25], [5, 15]], '#a98a5e', { bevel: 5 }); p.ellipse(5, 24, 3.6, 3.2, '#a98a5e', { bevel: 2 }); p.ellipse(24.5, 19, 3.2, 3, '#a98a5e', { bevel: 2 }); p.poly([[9, 3], [21, 3], [18, 10], [12, 10]], '#a98a5e', { bevel: 2 }); p.rect(11, 9, 8, 2.6, '#5a3a28', FLAT);
    p.tube([[19, 27], [25, 29], [27, 24], [29, 25]], 1.2, 0.8, '#e39a94', { bevel: 0 }); dot(p, 12, 19, 2, 2, INK); dot(p, 17, 19, 2, 2, INK); dot(p, 12, 19); dot(p, 17, 19);
  });
  def('bells', 28, 32, [0.5, 0.15], p => { p.limb(14, 2.6, 14, 12, 2.4, 1.9, WOOD, { bevel: 1 }); p.poly([[10, 12], [18, 12], [20.5, 21], [25, 26], [3, 26], [7.5, 21]], BRASS, { bevel: 4, sheen: 0.7 }); p.rect(3, 25, 22, 2.4, dark(BRASS, 0.3), FLAT); p.ellipse(14, 28.8, 2.4, 2.2, IRON, { bevel: 1 }); p.rect(9.6, 14, 2, 7, WHITE, FLAT); });
  def('measures', 32, 26, [0.25, 0.85], p => { const slat = (a, b) => p.limb(a[0], a[1], b[0], b[1], 2.3, 2.3, '#e6bd4e', { bevel: 1 }); slat([3, 23], [12, 4]); slat([12, 4], [19, 22]); slat([19, 22], [28.6, 4]); for (const [x, y] of [[6, 17], [9, 11], [14, 9.4], [16.4, 15.4], [21.6, 17], [25, 10.6]]) dot(p, x, y, 2, 1, INK); for (const [x, y] of [[12, 4], [19, 22]]) p.ellipse(x, y, 1.6, 1.6, IRON, FLAT); dot(p, 11, 3, 1, 1); });
  def('ladder', 22, 32, [0.5, 0.5], p => { for (const y of [5, 11.5, 18, 24.5]) p.rect(4, y, 14, 2.6, dark(PALE, 0.12), { bevel: 1 }); p.limb(4, 2.6, 3.2, 28.6, 1.8, 1.8, PALE, { bevel: 1 }); p.limb(18, 2.6, 18.8, 28.6, 1.8, 1.8, PALE, { bevel: 1 }); p.rect(13, 12, 6, 7, RED, { bevel: 0 }); dot(p, 3, 3, 1, 4); });
  def('lost', 24, 32, [0.5, 0.06], p => { p.tube([[13, 1], [9, 5], [15, 8], [12, 13]], 1, 1, '#e2cf9c', { bevel: 0 }); p.poly([[12, 9], [20, 15], [20, 30], [4, 30], [4, 15]], PAPER, { bevel: 1 }); loop(p, 12, 14.4, 1.9, 1.9, 1.4, RED, FLAT); for (const [y, w] of [[19, 11], [22, 8], [25, 11]]) dot(p, 6.5, y, w, 1, '#5a4038'); dot(p, 5, 16, 1, 2); });
  def('wreaths', 30, 30, [0.5, 0.06], p => {
    loop(p, 15, 14.5, 10, 10, 5.4, LEAF, { bevel: 3 }); for (let i = 0; i < 10; i++) { const a = i * 0.628 + 0.2, r = i % 2 ? 12.6 : 7.8; p.ellipse(15 + Math.cos(a) * r, 14.5 + Math.sin(a) * r, 2, 1.6, i % 2 ? '#6ba85a' : dark(LEAF, 0.35), { bevel: 1 }); }
    for (const [x, y] of [[8, 8], [22.5, 9], [6.6, 18]]) { p.ellipse(x, y, 2.9, 2.7, '#f4ece2', { bevel: 1 }); dot(p, x - 0.5, y - 0.5, 2, 2, BRASS); } p.poly([[13, 23], [18, 23], [21.5, 29.4], [17, 27.6], [15.5, 25.4], [13.6, 28], [9.4, 29.4]], RED, { bevel: 1 }); dot(p, 7, 6, 1, 1);
  });
  def('silence', 20, 32, [0.5, 0.62], p => { p.limb(9.2, 29, 10, 10, 1.7, 1.7, '#6a3c2c', { bevel: 1 }); p.rect(7, 11, 6, 2.6, BRASS, { bevel: 0 }); p.ellipse(10, 6, 5, 5, BRASS, { bevel: 3, sheen: 0.8 }); dot(p, 7, 3, 2, 2); });
  def('doors', 30, 24, [0.2, 0.6], p => { p.rect(3, 2, 9, 20, dark(BRASS, 0.3), { bevel: 2, sheen: 0.4 }); dot(p, 6.5, 15, 2, 4, INK); p.ellipse(7.5, 8.5, 3, 3, BRASS, { bevel: 1, sheen: 0.6 }); p.tube([[8, 8.5], [18, 8.5], [25, 9.6], [27, 12.6]], 2.4, 2, BRASS, { bevel: 2, sheen: 0.8 }); dot(p, 13, 6.6, 6, 1); });
  def('soup', 24, 32, [0.7, 0.1], p => { p.tube([[21, 4], [18, 2.2], [16, 5], [13, 20]], 1.7, 1.6, IRON, { bevel: 1, sheen: 0.6 }); p.poly([[2, 19], [20, 19], [18, 26], [14, 29.6], [8, 29.6], [4, 26]], IRON, { bevel: 4, sheen: 0.6 }); p.ellipse(11, 19, 9, 2.8, dark(IRON, 0.4), { bevel: 0 }); p.ellipse(11, 19.4, 7, 1.8, '#d98a3a', FLAT); p.tube([[8, 15], [6.4, 12], [8.4, 9]], 0.9, 0.6, '#e8dccc', FLAT); dot(p, 4, 22, 2, 2); });
  def('spades', 22, 32, [0.5, 0.35], p => { p.limb(11, 5, 11, 18, 1.6, 1.6, PALE, { bevel: 1 }); p.rect(6, 1.6, 10, 3.2, PALE, { bevel: 1 }); p.poly([[4, 17], [18, 17], [18, 25], [11, 31], [4, 25]], '#b9c6d4', { bevel: 2, sheen: 0.8 }); p.rect(8.6, 14.6, 4.8, 3.6, BRASS, { bevel: 1, sheen: 0.6 }); p.poly([[6, 19], [8, 19], [8, 25], [6, 24]], WHITE, FLAT); });

  /* he is not in the list of offices: js/again.js. What you would keep by you, if you had been bandaged as often as he has */
  def('friend', 30, 28, [0.5, 0.1], p => { p.tube([[9, 9], [10, 3], [20, 3], [21, 9]], 1.6, 1.6, IRON, { bevel: 1 }); p.rect(2, 8, 26, 19, WHITE, { bevel: 3 }); p.rect(2, 14, 26, 1.6, dark('#cfc4a8', 0.35), FLAT); p.rect(12.6, 10.6, 5, 14, RED, FLAT); p.rect(8, 15.2, 14, 5, RED, FLAT); p.rect(4, 13, 3, 4, BRASS, { bevel: 1 }); p.rect(23, 13, 3, 4, BRASS, { bevel: 1 }); dot(p, 4, 10, 3, 2); });

  const was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get }, memo = {}, mine = id => Object.prototype.hasOwnProperty.call(DEFS, id);
  Old.has = id => mine(id) || was.has(id);
  Old.ids = () => was.ids().concat(Object.keys(DEFS));
  Old.variants = id => (mine(id) ? [id] : was.variants(id));
  Old.frames = id => (mine(id) ? 1 : was.frames(id));
  Old.get = function (id, frame, flame) {
    if (!mine(id)) return was.get.call(Old, id, frame, flame); const d = DEFS[id];
    return memo[id] || (memo[id] = Object.assign(K.draw(d.w, d.h, d.draw), { scale: 0.42 * d.h / 32, lift: 0, frames: 1, grip: d.grip }));
  };
})(typeof window !== 'undefined' ? window : globalThis);
