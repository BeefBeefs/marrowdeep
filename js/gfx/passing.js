/* Marrowdeep, pictures for what passes by (js/data/passing.js): small sprites, two to four pictures each, and what each of them does with its few seconds.
   Sprites join MD.Props as 'pass_rat' and so on, same contract. MD.Passing.stage() is one player: begin(id, run, n, speed), step(dt, run) -> pieces, stop().
   A piece: { id, frame, x, z, y, k, flip, roll, alpha, lit, light }, in tiles of the map, y above the floor, k times its own height. The renderer and the flat view only draw them. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props, Pass = MD.Passing; if (!K || !Old || !Pass) return;
  const n1 = K.noise(61), n2 = K.noise(19), wood = (x, y) => n1(x >> 3, y) * 0.7, cloth = (x, y) => n2(x >> 1, y >> 2) * 0.4, stone = (x, y) => n1(x, y) * 0.6;
  const INK = '#1c0f1c', BONE = '#e4d8bc', OLD = '#c4b594', PAPER = '#efe4c6', IRON = '#77727e', WOOD = '#8a5a36', SOIL = '#5a4334', RED = '#c8382e', FLAT = { bevel: 0, edge: false, dither: 0 }, B1 = { bevel: 1 }, B2 = { bevel: 2 };
  const DEFS = {}, def = (id, w, h, scale, n, draw) => { DEFS['pass_' + id] = { w, h, scale, n, draw }; };
  const skull = (p, x, y, s, o) => p.with({ x, y, sx: s, sy: s, rot: o && o.rot || 0 }, () => { p.blob([[0, -8], [6, -6], [8, 0], [5, 4], [4, 8], [-4, 8], [-5, 4], [-8, 0], [-6, -6]], BONE, { bevel: 4 }); p.ellipse(-3, 0, 2.3, 2.5, INK, FLAT); p.ellipse(3, 0, 2.3, 2.5, INK, FLAT); p.px(-0.5, 3, INK, 1, 2); for (const u of [-2, 0, 2]) p.px(u, 6, '#7a6a58', 1, 2); });

  /* everybody who walks looks to the left */
  def('rat', 40, 30, 0.34, 3, (p, f) => {
    const s = f === 2; p.tube([[29, 23], [35, 21], [39, 25 - f]], 1.4, 0.7, '#c08a86', B1);
    for (const [x, d] of [[14, 1], [18, -1], [25, 1], [29, -1]]) p.limb(x, 23, x + (s ? 0 : (f ? d : -d) * 2.4), 28.5, 1.6, 1.1, '#6a5450', B1);
    p.blob([[9, 20], [14, 14], [24, 13], [31, 18], [31, 25], [18, 26], [10, 25]], '#7c6660', { bevel: 5, tex: cloth }); p.blob([[1, 21], [6, 15], [12, 14], [15, 19], [11, 24], [4, 23]], '#8a736c', { bevel: 3 }); p.ellipse(12.5, 14, 2.6, 2.8, '#c08a86', B1);
    p.px(6, 18, INK, 2, 2); p.px(6, 18, '#fff2d0', 1, 1); p.px(1, 20, '#e0a09a', 2, 2); for (const y of [21, 23]) p.line([[4, y], [0, y + 1]], 0.7, '#d8cabc');
    p.rect(4, 12, 11, 2, '#2c2230', B1); p.rect(6, 3, 7, 10, '#3a2e40', { bevel: 2 }); p.rect(6, 10, 7, 2, RED, FLAT);      // the hat
  });
  def('hand', 34, 40, 0.42, 2, (p, f) => {
    const c = '#b0a98a'; p.limb(17, 40, 17, 22, 4.4, 3.8, c, { bevel: 3, tex: stone }); p.rect(12, 30, 11, 6, '#4c3a48', { bevel: 2, tex: cloth }); p.ellipse(17, 18, 6, 6, c, { bevel: 3 });
    const F = f ? [[12, 15, 6, 6], [15, 13, 13, 3], [19, 13, 20, 3], [22, 15, 27, 7]] : [[12, 15, 9, 5], [15, 13, 15, 2], [19, 13, 20, 2], [22, 15, 25, 5]]; for (const [a, b, x, y] of F) p.limb(a, b, x, y, 2, 1.3, c, B1); p.limb(22, 20, f ? 30 : 28, f ? 15 : 14, 2.1, 1.4, c, B1);
    p.blob([[2, 40], [8, 35], [17, 34], [27, 36], [33, 40]], SOIL, { bevel: 3, tex: stone });
  });
  def('coffin', 60, 34, 0.5, 3, (p, f) => {
    for (let i = 0; i < 6; i++) { const x = 8 + i * 8.6, a = (i + f) % 3 - 1; p.limb(x, 22, x + a * 2.4, 30 - (a === 0 ? 2 : 0), 1.5, 1.2, i & 1 ? OLD : BONE, B1); p.limb(x + a * 2.4, 31 - (a === 0 ? 2 : 0), x + a * 2.4 - 3, 32 - (a === 0 ? 2 : 0), 1.3, 1, i & 1 ? OLD : BONE, B1); }
    p.poly([[2, 14], [11, 6], [57, 9], [59, 21], [11, 24], [2, 20]], WOOD, { bevel: 3, tex: wood }); p.poly([[3, 13], [12, 5], [57, 8], [57, 11], [12, 9]], '#a87048', { bevel: 1, tex: wood }); for (const x of [18, 32, 46]) p.rect(x, 15, 5, 2, IRON, { sheen: 0.7, bevel: 1 }); p.rect(24, 3, 4, 3, IRON, B1);
  });
  def('candle', 18, 30, 0.3, 3, (p, f) => {
    p.ellipse(9, 27, 7, 2.4, IRON, { bevel: 1, sheen: 0.5 }); p.rect(6, 13, 6, 14, '#e8d9b0', { bevel: 2 }); p.limb(5.6, 16, 5.2, 21, 1.1, 1.3, '#f2e6c4', B1); p.rect(8.5, 10, 1, 3, INK, FLAT); const s = [0, 1, -1][f], h = [7, 8.5, 7.5][f];
    p.glow(9 + s * 0.4, 8, 1.2, '#ffb24a', 8); p.glowPath('#ffb24a', g => { g.moveTo(6.8, 10); g.quadraticCurveTo(6, 6, 9 + s, 11 - h - 1); g.quadraticCurveTo(12, 6, 11.2, 10); }); p.glowPath('#fff2c0', g => { g.moveTo(8, 10); g.quadraticCurveTo(7.6, 8, 9 + s * 0.5, 6); g.quadraticCurveTo(10.4, 8, 10, 10); });
  });
  def('mice', 78, 24, 0.27, 2, (p, f) => {
    p.poly([[17, 4], [26, 1], [40, 3], [56, 4], [62, 8], [50, 11], [32, 10], [17, 11]], BONE, { bevel: 3 }); p.poly([[53, 4], [71, 2], [62, 8]], OLD, { bevel: 1 }); p.poly([[53, 10], [70, 12], [58, 7]], OLD, { bevel: 1 });
    for (let i = 0; i < 9; i++) { const x = 5 + i * 8, u = (i + f) & 1, y = 17 - u, c = ['#8a7a78', '#a59288', '#6e6064'][i % 3]; p.tube([[x + 4, y + 1], [x + 7, y + 2 - u]], 0.7, 0.5, '#c08a86', B1); p.ellipse(x + 1, y, 3.8, 3.2, c, { bevel: 2 }); p.ellipse(x - 2.2, y - 0.6, 2.1, 2, c, B1); p.ellipse(x - 1, y - 2.8, 1.3, 1.3, '#c08a86', FLAT); p.px(x - 3, y - 1, INK, 1, 1); p.limb(x - 1 + u, y + 3, x - 1 - u, y + 5.6, 0.8, 0.7, '#c08a86', FLAT); p.limb(x + 3 - u, y + 3, x + 3 + u, y + 5.6, 0.8, 0.7, '#c08a86', FLAT); }
  });
  def('ball', 20, 20, 0.2, 1, p => { p.ellipse(10, 10, 9, 9, RED, { bevel: 7, sheen: 0.5 }); p.tube([[2, 7], [8, 11], [18, 9]], 1.3, 1.3, '#f0dcc0', FLAT); p.px(5, 4, '#ffd8c8', 2, 2); });
  def('lantern', 24, 44, 0.86, 2, (p, f) => {
    p.blob([[13, 12], [21, 18], [22, 40], [9, 43], [8, 20]], '#241a26', { bevel: 3, tex: cloth }); p.ellipse(15, 9, 5, 5.4, '#2c2030', { bevel: 3 }); p.rect(8, 5, 14, 2, '#1c1420', B1); p.rect(11, 0, 8, 6, '#1c1420', B1); p.limb(11, 20, 4, 21, 1.6, 1.3, '#241a26', B1);
    p.rect(1, 23, 6, 8, f ? '#3a3036' : '#d09a50', B1); p.rect(0, 22, 8, 1.6, IRON, FLAT); p.rect(0, 31, 8, 1.6, IRON, FLAT); if (!f) { p.glow(4, 27, 2.4, '#ffcf80', 9); p.px(13, 9, '#fff2c0', 1, 1); p.px(17, 9, '#fff2c0', 1, 1); }
  });
  def('bucket', 26, 30, 0.34, 2, (p, f) => {
    p.tube([[4, 13], [13, 1], [22, 13]], 1, 1, IRON, B1); if (f) { p.ellipse(13, 11, 9, 4, '#8a2c34', { bevel: 3 }); p.limb(9, 11, 6, 4, 1.6, 1.2, BONE, B1); p.ellipse(16, 8, 3.4, 3.2, BONE, { bevel: 2 }); p.px(15, 7, INK, 1, 2); p.px(17, 7, INK, 1, 2); }
    p.poly([[3, 12], [23, 12], [20, 29], [6, 29]], '#8a6040', { bevel: 4, tex: (x, y) => n1(x, y >> 3) * 0.7 }); p.rect(3, 15, 20, 2, IRON, { sheen: 0.6, bevel: 1 }); p.rect(5, 24, 16, 2, IRON, { sheen: 0.6, bevel: 1 }); if (!f) p.ellipse(13, 12, 9, 2.4, INK, FLAT); else for (const x of [7, 17]) p.limb(x, 14, x, 19 + x % 3, 1, 0.7, '#8a2c34', FLAT);
  });
  def('rope', 6, 64, 1.3, 1, p => { p.rect(2, 0, 2, 64, '#b89a68', B1); for (let y = 0; y < 64; y += 4) p.px(2, y, '#6e5636', 2, 1); });
  def('ghost', 44, 60, 0.92, 2, (p, f) => {
    const c = '#b8d8d0'; p.blob([[18, 25], [27, 23], [33, 30], [34, 48], [31, 57 + f], [27, 52], [22, 58 - f], [18, 52], [13, 57 + f], [12, 40]], c, { bevel: 6, dark: 0.05 }); p.ellipse(22, 24, 7, 7, '#d0ece4', { bevel: 4 }); p.ellipse(18.6, 24, 1.6, 2, '#24403c', FLAT); p.ellipse(23.4, 24, 1.6, 2, '#24403c', FLAT); p.ellipse(20.6, 28, 1.4, 0.9, '#24403c', FLAT);
    p.limb(28, 34, 21, 36, 2.4, 1.8, c, B1); p.line([[20, 40], [20, 3]], 1.4, '#5c5068'); p.tube([[20, 40], [22, 43], [24, 41]], 1, 0.9, '#5c5068', B1); p.poly([[1, 16], [6, 7], [20, 2], [34, 7], [39, 16], [33, 14], [27, 16], [20, 13], [13, 16], [7, 14]], '#6a4a74', { bevel: 4 }); for (const x of [13, 27]) p.line([[20, 3], [x, 15]], 0.8, '#4a3252'); p.glow(18.6, 24, 0.6, '#8ff0d4', 4); p.glow(23.4, 24, 0.6, '#8ff0d4', 4);
  });
  def('letter', 34, 14, 0.13, 2, (p, f) => { p.poly([[5, 2], [32, 1], [29, 12], [1, 13]], PAPER, { bevel: 1 }); p.line([[5, 2], [17, 8], [32, 1]], 0.9, '#a08a6c'); p.ellipse(17, 8, 2.4, 1.8, RED, B1); if (f) { p.px(7, 10, '#6a5648', 6, 1); p.px(20, 10, '#6a5648', 5, 1); } });
  /* one of the two who carry it, and a yard of what they carry */
  def('bearer', 34, 60, 0.92, 2, (p, f) => {
    const a = f ? 5 : -5; for (const [s, c] of [[-1, OLD], [1, BONE]]) { p.limb(17, 40, 17 + a * s, 49, 1.8, 1.5, c, B1); p.limb(17 + a * s, 49, 17 + a * s + 2, 57, 1.6, 1.3, c, B1); p.limb(17 + a * s + 2, 58, 17 + a * s - 2, 58.4, 1.3, 1, c, B1); }
    p.limb(17, 24, 17, 40, 1.8, 1.8, OLD, B1); for (let i = 0; i < 4; i++) p.tube([[12, 26 + i * 3], [17, 24.5 + i * 3], [22, 26 + i * 3]], 1.2, 1.2, BONE, B1); p.ellipse(17, 40, 5, 2.6, BONE, B2); p.limb(21, 25, 25, 18, 1.6, 1.4, BONE, B1); p.limb(25, 18, 19, 14, 1.4, 1.2, BONE, B1); skull(p, 15, 14, 0.86); p.poly([[8, 7], [15, 3], [22, 7]], '#5a4a6a', B2); p.rect(6, 7, 17, 1.6, '#5a4a6a', B1);
  });
  def('rung', 40, 14, 0.2, 1, p => { p.rect(0, 1, 40, 3, '#b08450', { bevel: 1, tex: wood }); p.rect(0, 10, 40, 3, '#94683c', { bevel: 1, tex: wood }); for (const x of [6, 19, 32]) p.rect(x, 3, 3, 8, '#a87a48', B1); });
  def('maud', 46, 66, 1.02, 2, (p, f) => {      // broad, unhurried, better equipped than you
    const a = f ? 4 : -4; for (const s of [-1, 1]) { p.limb(24 + s * 2, 50, 24 + a * s, 61, 3.4, 2.8, '#3c3038', B2); p.limb(24 + a * s, 62.6, 24 + a * s - 5, 63.4, 2.4, 2, '#5a3c2c', B1); }
    p.limb(30, 34, 39, 13, 1.6, 1.5, '#8a5c3c', B1); p.poly([[36, 14], [43, 12], [45, 4], [41, 1], [37, 3]], '#b7bcc8', { sheen: 0.8, bevel: 2 }); p.blob([[14, 26], [24, 20], [35, 26], [37, 50], [30, 56], [15, 55], [11, 42]], '#5c4636', { bevel: 8, tex: cloth }); p.rect(12, 41, 25, 3, '#2c2024', B1);
    p.limb(27, 28, 32, 36, 4, 3, '#6a5240', B2); p.ellipse(31, 34, 2.6, 2.4, '#b98468', B1); p.ellipse(20, 16, 8, 8.4, '#b98468', { bevel: 5 }); p.blob([[14, 11], [22, 6], [30, 11], [30, 21], [25, 21], [24, 13]], '#6e5c58', { bevel: 3 }); p.px(12, 15, INK, 4, 1); p.poly([[11, 17], [14, 16], [14, 20]], '#a87058', B1); p.line([[13, 22], [18, 21]], 1, '#5a2c28');      // the eyes shut, the corner of the mouth not
    p.poly([[10, 10], [31, 9], [31, 12], [8, 13]], '#4a3a44', B1); p.blob([[13, 10], [16, 3], [26, 2], [29, 9]], '#4a3a44', { bevel: 3 });
  });
  def('snail', 32, 24, 0.24, 3, (p, f) => {
    const u = f === 1 ? 1 : 0, n = f === 2 ? 4 : 0; p.poly([[1 + u, 22], [5, 18], [26, 18], [31 - u, 22.6], [2, 23]], '#a8a07c', B2); p.limb(7, 20, 5, 13 + n, 2.8, 2.2, '#b8b08a', B1); p.ellipse(18, 12, 9, 9, '#a0643c', { bevel: 5 }); p.tube([[18, 12], [21, 12], [20, 8.4], [15, 9], [14, 14], [19, 17], [24, 13]], 1, 0.9, '#5c3424', FLAT);
    for (const [x, d] of [[3, -1.6], [7, 1]]) { p.line([[x + 2 - (x > 5 ? 1 : 0), 12 + n], [x + d, 5 + n + u]], 1, '#b8b08a'); p.px(x + d - 1, 4 + n + u, INK, 2, 2); }
  });
  def('skull', 22, 22, 0.22, 1, p => skull(p, 11, 11, 1.2));
  def('bat', 40, 46, 0.52, 2, (p, f) => {
    p.limb(17, 0, 18, 6, 1, 1.2, '#4a3a4a', B1); p.limb(23, 0, 22, 6, 1, 1.2, '#4a3a4a', B1); p.blob([[14, 6], [26, 6], [27, 20], [23, 27], [17, 27], [13, 20]], '#5a4658', { bevel: 5, tex: cloth }); p.ellipse(20, 30, 6.4, 6, '#6a5468', { bevel: 4 }); p.poly([[14, 33], [13, 42], [18, 36]], '#5a4658', B1); p.poly([[26, 33], [27, 42], [22, 36]], '#5a4658', B1); p.ellipse(20, 28, 2.4, 1.6, '#8a6a7a', B1); p.ellipse(17, 31, 2.4, 2.2, '#e8d8a0', FLAT); p.ellipse(23, 31, 2.4, 2.2, '#e8d8a0', FLAT); p.px(17, 31, INK, 1, 1); p.px(23, 31, INK, 1, 1);
    p.poly(f ? [[2, 11], [20, 9], [20, 25], [4, 26]] : [[3, 10], [20, 12], [20, 27], [3, 25]], PAPER, B1); p.poly(f ? [[20, 9], [27, 13], [26, 27], [20, 25]] : [[20, 12], [37, 10], [37, 25], [20, 27]], '#dccfae', B1); for (let i = 0; i < 4; i++) { p.px(5, 14 + i * 3, '#6a5c54', 12, 1); if (!f) p.px(23, 14 + i * 3, '#6a5c54', 11, 1); } p.px(5, 14, INK, 9, 2); p.limb(3, 17, 6, 18, 1.5, 1.2, '#5a4658', B1); p.limb(f ? 28 : 37, 18, f ? 25 : 34, 19, 1.5, 1.2, '#5a4658', B1);
  });
  def('stone', 36, 44, 0.6, 1, p => { p.part('#8d8a90', c => { c.moveTo(5, 42); c.lineTo(5, 17); c.arc(18, 17, 13, Math.PI, 0); c.lineTo(31, 42); }, { bevel: 5, tex: stone }); p.rect(11, 17, 14, 2, '#4c4852', FLAT); p.rect(9, 22, 18, 2, '#4c4852', FLAT); p.rect(13, 27, 10, 2, '#4c4852', FLAT); p.line([[24, 6], [21, 12], [25, 16]], 0.9, '#4c4852'); p.blob([[1, 44], [6, 40], [18, 41], [30, 40], [35, 44]], SOIL, { bevel: 2, tex: stone }); });

  const memo = {}, was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get };
  Old.has = id => !!DEFS[id] || was.has(id); Old.ids = () => was.ids().concat(Object.keys(DEFS)); Old.variants = id => (DEFS[id] ? [id] : was.variants(id)); Old.frames = id => (DEFS[id] ? DEFS[id].n : was.frames(id));
  Old.get = function (id, frame, flame) { const d = DEFS[id]; if (!d) return was.get.call(Old, id, frame, flame); const f = (((frame | 0) % d.n) + d.n) % d.n, k = id + f; return memo[k] || (memo[k] = Object.assign(K.draw(d.w, d.h, p => d.draw(p, f)), { scale: d.scale, lift: 0, frames: d.n })); };

  /* ---------- what they do. put(id, frame, along, side, y, o): along in tiles beyond the spot, away from him; side in tiles to his right; u runs from 0 to 1, t in seconds of theirs, s is 1 or -1 */
  const ease = v => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }, part = (u, a, b) => (u - a) / (b - a), OUT = 0.78, step = (t, n) => Math.floor(t * n) & 1;
  const across = (u, s) => s * OUT * (1 - 2 * u), hop = (t, n) => Math.abs(Math.sin(t * n)) * 0.02;
  const DO = {
    rat: (put, u, t, s) => { const stop = u > 0.4 && u < 0.64, q = u < 0.4 ? u / 0.4 * 0.5 : stop ? 0.5 : 0.5 + part(u, 0.64, 1) * 0.5; put('rat', stop ? 2 : step(t, 9), 0, across(q, s), 0, { flip: s }); },
    hand: (put, u, t) => { const up = ease(part(u, 0, 0.16)) * (1 - ease(part(u, 0.86, 1))); put('hand', step(t, 3.4), 0, 0.12, (up - 1) * 0.42, { roll: Math.sin(t * 7.5) * 0.2 * up }); },
    coffin: (put, u, t, s) => put('coffin', Math.floor(t * 12) % 3, 0, across(u, s) * 1.25, hop(t, 12), { flip: s }),
    candle: (put, u, t, s, w) => { const a = ease(part(u, 0, 0.7)) * w.room; put('candle', Math.floor(t * 8) % 3, a, 0.12 * s - s * ease(part(u, 0.62, 1)) * 0.9, 0.34 + Math.sin(t * 3) * 0.03, { light: [2.4, 1.1, '#ffbe6a'], lit: 1.2 }); },
    mice: (put, u, t, s) => put('mice', step(t, 8), 0, across(u, s) * 1.2, 0, { flip: s }),
    ball: (put, u, t, s, w) => { const near = -(w.far - 1.4), q = u < 0.45 ? 1 - Math.pow(1 - u / 0.45, 2) : u < 0.62 ? 1 : 1 - Math.pow(part(u, 0.62, 1), 2), a = w.room + (near - w.room) * q; put('ball', 0, a, 0.1 * s, 0, { roll: a * 9 * s, lit: 0.6 }); },
    lantern: (put, u, t, s) => { const on = u < 0.55, a = on ? 1 : 1 - ease(part(u, 0.6, 0.95)); if (a > 0.02) put('lantern', on ? 0 : 1, 0, 0.14 * s, 0, { flip: s, alpha: a, lit: on ? 1 : 0.4, light: on ? [3.4, 1.3, '#ffb860'] : null }); },
    bucket: (put, u, t) => { const y = 0.1 + 1.25 * (1 - ease(part(u, 0, 0.36)) + ease(part(u, 0.58, 1))); put('bucket', u > 0.5 ? 1 : 0, 0, 0, y, { roll: Math.sin(t * 4) * 0.04 }); put('rope', 0, 0.01, 0, y + 0.31); },
    ghost: (put, u, t, s) => put('ghost', step(t, 3), 0, across(u, s) * 1.15, 0.08 + Math.sin(t * 2.4) * 0.03, { flip: s, alpha: 0.72, lit: 1.3 }),
    letter: (put, u, t, s) => { const q = ease(part(u, 0.05, 0.2)) * 0.45 + ease(part(u, 0.36, 0.52)) * 0.55; put('letter', u > 0.36 ? 1 : 0, 0, s * (0.68 - q * 0.44), 0.005, { flip: s }); },
    ladder: (put, u, t, s) => {
      const L = 4.2, x = OUT + 0.2 - u * (L + 2 * OUT + 0.4), at = q => s * q; put('bearer', step(t, 5), 0.02, at(x), hop(t, 8), { flip: s });
      for (let i = 0; i < 8; i++) { const q = x + 0.3 + i * 0.52; if (Math.abs(q) < 1.1) put('rung', 0, 0, at(q), 0.62 + hop(t, 8) * 0.5); } put('bearer', step(t + 0.1, 5), 0.02, at(x + L), hop(t + 0.1, 8), { flip: s });
    },
    maud: (put, u, t, s) => put('maud', step(t, 3.6), 0, across(u, s) * 1.15, hop(t, 5.6), { flip: s }),
    snail: (put, u, t, s, w) => put('snail', w.nods && u > 0.4 && u < 0.62 ? 2 : step(t, 1.6), 0, s * (0.28 - u * 0.16), 0, { flip: s }),
    skull: (put, u, t, s, w) => { const N = 4, q = Math.min(1, u * 1.18) * N, i = Math.min(N - 1, Math.floor(q)), f = Math.min(1, q - i), y = Math.max(0, (N - 1 - i) * 0.2) + Math.sin(f * Math.PI) * 0.12 - (i < N - 1 ? 0.2 * f * f : 0); put('skull', 0, -0.9 + (0.9 + w.room) * q / N, 0.08 * s, Math.max(0, y), { roll: -q * 2.6 * s }); },
    bat: (put, u) => put('bat', u > 0.5 && u < 0.86 ? 1 : 0, 0, 0.05, 0.73),
    stone: (put, u, t, s, w) => { const i = Math.min(4, Math.floor(u * 5)), f = Math.min(1, part(u * 5, i, i + 0.16)); w.dim = i && u * 5 - i < 0.14 ? 0.45 : 1; const a = w.room + (-(w.far - 1.5) - w.room) * (i - 1 + f) / 4; put('stone', 0, i ? a : w.room, -0.14 * s, f < 1 && i ? Math.sin(f * Math.PI) * 0.05 : 0, { roll: (i & 1 ? 1 : -1) * 0.05 }); }
  };

  Pass.stage = function () {
    const pool = [], out = []; for (let i = 0; i < 12; i++) pool.push({ id: '', frame: 0, x: 0, z: 0, y: 0, k: 1, flip: 1, roll: 0, alpha: 1, lit: 1, light: null });
    let bx = 0, bz = 0, dx = 1, dz = 0; const w = { id: null, t: 0, sec: 1, rate: 1, far: 0, room: 0, s: 1, nods: false, dim: 1 };
    const put = (id, frame, along, side, y, o) => { if (out.length >= pool.length) return; const q = pool[out.length]; q.id = 'pass_' + id; q.frame = frame; q.x = bx + dx * along - dz * side; q.z = bz + dz * along + dx * side; q.y = y; q.flip = o && o.flip || 1; q.roll = o && o.roll || 0; q.alpha = o && o.alpha != null ? o.alpha : 1; q.lit = o && o.lit || 1; q.light = o && o.light || null; out.push(q); };
    return {
      get id() { return w.id; }, get dim() { return w.id ? w.dim : 1; },
      /* n: cells he can see ahead (Pass.corridor), speed: tiles a second he covers. The faster he comes the further off and the quicker it is */
      begin(id, run, n, speed, nods) {
        const d = MD.DATA.passing[id], h = run.hero; w.id = id; w.t = 0; w.sec = d.sec; w.far = Math.max(1.9, Math.min(n - 0.2, d.far + Math.min(2.4, speed * 0.7))); w.rate = Math.max(1, Math.min(2.4, d.sec / Math.max(0.6, (w.far - 0.9) / Math.max(0.1, speed)))); w.room = Math.max(0.4, Math.min(2.6, n - w.far)); w.s = (run.floor + Math.floor(run.time)) & 1 ? 1 : -1; w.nods = !!nods; w.dim = 1;
        dx = Math.round(Math.cos(h.ang)); dz = Math.round(Math.sin(h.ang)); bx = dx ? h.x + dx * w.far : Math.floor(h.x) + 0.5; bz = dz ? h.y + dz * w.far : Math.floor(h.y) + 0.5;
      },
      stop() { w.id = null; out.length = 0; },
      step(dt, run, fine) {
        out.length = 0; if (!w.id) return out; w.t += dt * w.rate; const u = w.t / w.sec; if (u >= 1 || run.state !== 'walk' || !fine && Math.abs(Math.cos(run.hero.ang) * dx + Math.sin(run.hero.ang) * dz) < 0.5) { w.id = null; return out; }
        const gap = (bx - run.hero.x) * dx + (bz - run.hero.y) * dz; if (gap < 1.15) { bx += dx * (1.15 - gap); bz += dz * (1.15 - gap); }      // nobody walks through it
        w.dim = 1; DO[w.id](put, u, w.t, w.s, w); return out;
      }
    };
  };
  /* the one that both views share: asked with every picture of a descent, it keeps the time, begins and draws. speed: tiles a second. Everything he meets ends it at once */
  let clock = null, stage = null, was2 = null; const NONE = [], seen = { get snail() { const s = MD.Meta && MD.Meta.save; return s && s.seenTips && s.seenTips.snail || 0; }, set snail(n) { const s = MD.Meta && MD.Meta.save; if (s && s.seenTips) s.seenTips.snail = n; } };
  const busy = run => run.state !== 'walk' || run.ended || !!run.draft || !!run.encounter;
  /* nobody and nothing on the way he can see down: whatever crosses here has the passage to itself */
  function room(run, any) {
    if (busy(run) || MD.App && MD.App.pace && MD.App.pace() > 4) return 0; const n = any ? any(run) : Pass.corridor(run); if (!n) return 0; const h = run.hero, dx = Math.cos(h.ang), dy = Math.sin(h.ang);
    for (const e of run.enemies) if (!e.dead) { const a = (e.x - h.x) * dx + (e.y - h.y) * dy; if (e.active || a > 0 && a < 5.5 && Math.abs((e.y - h.y) * dx - (e.x - h.x) * dy) < 1.6) return 0; } for (const p of run.map.props || []) { if (p.type === 'trapspikes') continue; const a = (p.x - h.x) * dx + (p.y - h.y) * dy; if (a > 0 && a < 4.5 && Math.abs((p.y - h.y) * dx - (p.x - h.x) * dy) < 0.6) return 0; } return n;
  }
  function begin(run, id, n, speed) { const line = clock.line(id); stage.begin(id, run, n, speed, id === 'snail' && seen.snail >= 5); MD.bus.emit('passing', { id, line }); }
  let asked = null, n = 0; const ready = () => (n = room(asked)) > 0;
  Pass.watch = function (run, dt, speed) {
    const row = MD.SnailArt && run.snail ? MD.SnailArt.row(run) : NONE;      // it is on this floor (js/snail.js), and stays where it is whatever he meets
    if (!clock) { clock = Pass.clock(MD.rng((run.seed | 0) * 31 + run.floor * 977 + 5), seen); stage = Pass.stage(); } if (was2 !== run) { was2 = run; stage.stop(); } if (busy(run) || MD.App && MD.App.paused) { if (stage.id && busy(run)) stage.stop(); return row; }
    asked = run; if (!stage.id && MD.Snail && MD.Snail.comes(run, dt, () => (n = room(run, MD.Snail.ahead)) > 0)) { const line = clock.line('snail'); MD.Snail.cross(run, n, seen.snail >= 5); MD.bus.emit('passing', { id: 'snail', line }); return row; }
    n = 0; const id = clock.step(dt, ready); if (id) begin(run, id, n, speed); if (!stage.id) return row; const l = stage.step(dt, run); if (row.length) l.push(row[0]); return l;
  };
  Object.defineProperty(Pass, 'dim', { get: () => (stage ? stage.dim : 1) });
  Pass.soon = () => { if (clock) clock.soon(); };      // for tests: the next fitting moment
  /* for test pages: this one now, wherever he stands */
  Pass.now = function (run, id, n) { if (!clock) Pass.watch(run, 0, 1); begin(run, id, n || Math.max(4, Pass.corridor(run)), 1); };
})(typeof window !== 'undefined' ? window : globalThis);
