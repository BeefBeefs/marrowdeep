/* Marrowdeep: pictures of relics that are held: weapons and off hands. What a def may say stands at the top of js/gfx/named.js. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, def = MD.Named && MD.Named.def; if (!K || !def) return;
  const FLAT = { bevel: 0, edge: false, dither: 0 }, CLIP = Object.assign({ clip: true }, FLAT), H = o => Object.assign({ bevel: 2, sheen: 0.6 }, o);
  const n1 = K.noise(23), cloth = (x, y) => n1(x, y) * 0.3, PI = Math.PI, GOLD = '#e8b44c', GOLDD = '#9a6a30', STEEL = '#b4bccb', PAPER = '#efe4c8', RED = '#c8303c', INK = '#2a1c26', BONE = '#e8dcbc';

  /* ---------- small tools. Points are [u, v] as in icons.js: u along the weapon from the grip, v across it ---------- */
  const sym = s => s.map(q => [q[0], -q[1]]).concat(s.map(q => [q[0], q[1]]).reverse()), box = (u0, u1, w, v) => [[u0, (v || 0) - w], [u1, (v || 0) - w], [u1, (v || 0) + w], [u0, (v || 0) + w]];
  const oval = (u, v, ru, rv) => Array.from({ length: 16 }, (_, i) => [u + Math.cos(i * PI / 8) * ru, v + Math.sin(i * PI / 8) * rv]);
  const fr = (u, v, g) => { const c = Math.cos(g), s = Math.sin(g), f = (x, y) => [u + x * c - y * s, v + x * s + y * c]; f.all = l => l.map(q => f(q[0], q[1])); return f; };      // a frame of its own, x away from u, v along g
  /* something that stands upright on the screen, whichever way the weapon points */
  const upright = (a, u, v, fn) => { const q = a.map(u, v); a.p.with({ x: q[0], y: q[1], sx: q[2], sy: q[2] }, () => fn(a.p)); };
  const flame = (a, u, v, l, w, c, halo) => upright(a, u, v, p => { p.glow(0, -l * 0.35, 0.01, c, halo); const f = (k, d) => g => { g.moveTo(0, d - l * k); g.bezierCurveTo(w * 0.4 * k, d - l * 0.6 * k, w * k, d - l * 0.4 * k, w * 0.7 * k, d - l * 0.12 * k); g.quadraticCurveTo(0, d + l * 0.1 * k, -w * 0.7 * k, d - l * 0.12 * k); g.bezierCurveTo(-w * k, d - l * 0.4 * k, -w * 0.2 * k, d - l * 0.6 * k, 0, d - l * k); }; p.glowPath(c, f(1, 0)); p.glowPath(K.mix(c, '#ffffff', 0.7), f(0.5, -l * 0.04)); });
  const grip = (a, u0, u1, r, c, d) => { a.limb(c, u0, 0, u1, 0, r, r * 0.94); if (a.hi) for (let u = u0; u < u1; u += 1.5) a.line(d, [[u, -r], [u + 0.8, r]], 0.3); else for (let u = u0 + 2; u < u1; u += 3) a.line(d, [[u, -r], [u + 0.8, r]], 0.6, { clip: true }); };
  const bands = (a, u0, u1, step, r, c) => { for (let u = u0; u < u1; u += step * 2) a.poly(c, box(u, Math.min(u1, u + step), r + 0.4), Object.assign({}, CLIP)); };
  const tee = (a, c, r) => a.limb(c, -13.4, -3.6, -13.4, 3.6, r || 1.3);
  const smoke = (a, q, c) => { if (!a.hi) return; const m = q.map(e => a.map(e[0], e[1])), g = a.p.g; a.p.lit = true; for (const [w, al] of [[5, 0.16], [2.4, 0.26]]) { g.save(); g.setTransform(...a.p.tf); g.globalAlpha = al; g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = w * 1.5; g.beginPath(); g.moveTo(m[0][0], m[0][1]); g.bezierCurveTo(m[1][0], m[1][1], m[2][0], m[2][1], m[3][0], m[3][1]); g.stroke(); g.restore(); } };

  /* ================= spades ================= */
  const spade = (a, s, o) => { a.poly('metal', sym(s), Object.assign({ bevel: a.hi ? 6 : 2 }, o)); };
  def('sundaybest', { like: 2, mat: { metal: '#d9e1ea', trim: '#97a2b4', wood: '#51465c', dark: '#241c2c' }, fit: [13, 1, 0.5], draw(a, hi) {
    tee(a, 'metal'); a.limb('wood', -12.2, 0, 15, 0, 1.4); if (hi) a.line('#8d7fa0', [[-10, -0.7], [13, -0.7]], 0.35, { clip: true });
    spade(a, [[14, 2], [14.8, 5.2], [21.4, 5.4], [25.6, 4.2], [28.6, 2], [29.8, 0]]); a.poly('metal', [[15.6, 1.4], [22, -4], [25, -3.4], [16.4, 4.2]], Object.assign({ light: 1 }, CLIP)); a.line('trim', [[16.4, -3.8], [21.6, -4], [26.6, -1.6], [27.6, 0], [26.6, 1.6], [21.6, 4], [16.4, 3.8]], hi ? 0.4 : 0.6, { clip: true });
    a.limb('trim', 12.6, 0, 17, 0, 1.9, 1.3);
    // crape, and a lily for the ones who came
    const c = '#40364e'; for (const s of [-1, 1]) { a.tube(c, [[11, s * 0.6], [8, s * 3], [4.6, s * 3.2]], 1.2, 0.8, { light: 0.2 }); a.blob(c, [[11.4, s * 0.4], [13.4, s * 3], [12.4, s * 6], [9.6, s * 5.4], [10, s * 2]], { light: s < 0 ? 0.6 : 0.2 }); }
    for (let i = 0; i < 5; i++) { const g = i * 1.257; a.orb('#f6f0ea', 11.2 + Math.cos(g) * 1.3, Math.sin(g) * 1.3, 1.1, { bevel: hi ? 2 : 0 }); } a.orb('#e8b44c', 11.2, 0, 0.7, FLAT);
  } });
  /* no relic: the ordinary spade in rotten iron, so that it is not the one he borrowed (js/gfx/named.js, id). A board with a shoe on it */
  def('plainspade', { like: 0, mat: { metal: '#8d8a90', wood: '#a07c50', trim: '#5e4a3a' }, fit: [14.2, 0.98, 0.5], draw(a, hi) {
    a.limb('wood', -13.4, -3.2, -13.4, 3.2, 1.2); a.limb('wood', -12.2, 0, 15, 0, 1.3); a.poly('metal', sym([[15, 1.6], [16, 4.9], [21.4, 5.3], [25.6, 3.8], [28.4, 1.8], [30, 0]]), { bevel: hi ? 4 : 1, light: 0.15 });
    a.poly('wood', sym([[14, 1.6], [15, 4.6], [17, 4.8], [18, 3.6], [21.6, 3.3], [23.8, 1.7], [24.6, 0]]), { bevel: hi ? 4 : 2, light: 0.1 }); a.line('trim', [[17, 1.2], [21.6, 1.4]], hi ? 0.4 : 0.7, { clip: true }); if (hi) a.line('trim', [[17.4, -1.8], [22, -1.4]], 0.4, { clip: true });
    a.rust([[26.4, -1.6, 1.2], [27, 1.4, 0.9], [21.4, 4.6, 0.8]]); if (!hi) for (const [u, v] of [[26.6, -2], [23, 4.4]]) a.orb('#a4552e', u, v, 0.9, Object.assign({}, CLIP)); if (hi) for (const v of [-4.3, 4.3]) a.orb('dark', 20, v, 0.45, FLAT);
    for (const u of [12, 13.4, 14.8]) a.line('wrap', [[u, -1.6], [u + 0.8, 1.6]], hi ? 0.7 : 0.8);
  } });
  def('undertow', { like: 1, mat: { metal: '#6f9fae', trim: '#c8d8dc', wood: '#e6bf52', dark: '#1f2c38', rough: 0.15, sheen: 0.4 }, fit: [13, 1, 0.5], draw(a, hi) {
    tee(a, '#7d5838'); a.limb('wood', -12.2, 0, 14.4, 0, 1.4); bands(a, -11, 14, hi ? 2.6 : 4, 1.4, '#33304a');
    // the blade is as long as they come, and cut to the shape of what it is for
    spade(a, [[13.6, 2.6], [24, 5.6], [29.8, 3.2], [29.8, 0]]); a.poly('metal', sym([[15.4, 1.6], [23.8, 4], [28.2, 2.2], [28.2, 0]]), Object.assign({ dark: 0.7 }, CLIP)); a.line('trim', [[16.6, 0], [27, 0]], hi ? 0.7 : 1, { clip: true }); a.line('trim', [[24.2, -2.1], [24.2, 2.1]], hi ? 0.7 : 1, { clip: true });
    if (hi) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) a.orb('trim', 16.4 + i * 3.4, s * (2.7 + i * 0.75), 0.4, { bevel: 1, clip: true }); a.limb('trim', 12.4, 0, 15.4, 0, 2, 1.7);
  } });

  /* ================= swords ================= */
  def('longgoodbye', { like: 2, mat: { metal: '#c6d2e4', trim: '#8a94b8', wrap: '#4a5a94', dark: '#232842' }, fit: [11.4, 0.93, 0.76], draw(a, hi) {
    // it goes on and on
    a.blade('metal', [[4, 1.9], [27, 1.35], [31, 0]]); if (hi) a.line('trim', [[5, 0], [23, 0]], 0.6); grip(a, -7, 3, 1.4, 'wrap', 'dark'); a.orb('trim', -8.6, 0, 1.8); a.tube('trim', [[5.4, -5], [3.6, -2.4], [3.2, 0], [3.6, 2.4], [5.4, 5]], 1, 1);
    // waved after the ones who left
    const c = '#f4efe6'; a.poly(c, [[5.4, -4.2], [7.6, -7.4], [7.8, -10.2], [5.6, -9.8], [4, -11.6], [1.6, -10.4], [-0.6, -11.6], [-1, -9], [-3, -7.4], [0.4, -6.4], [3.4, -4]], { bevel: hi ? 3 : 1, tex: hi ? cloth : null }); a.line('#5a7ad0', [[7, -8.8], [5.2, -8.6], [3.8, -10.2], [1.6, -9.2], [0.2, -10], [-0.2, -8.2], [-1.6, -7.4]], hi ? 0.5 : 0.8, { clip: true }); if (hi) a.line('#b8b0b4', [[4.6, -5], [5, -8]], 0.35, { clip: true }).line('#b8b0b4', [[4, -5], [1.8, -8.4]], 0.35, { clip: true }); a.orb(c, 4.8, -4.4, 1.3, { light: 0.1 });
  } });
  def('secondedition', { like: 2, mat: { metal: '#a9b8d0', trim: '#e8b44c', wrap: '#5c3a86', dark: '#2a1c3c' }, fit: [11.8, 0.95, 0.78], draw(a, hi) {
    a.blade('metal', [[5, 2.3], [25, 2], [30.4, 0]]); const RUNE = '#8ff0ff';
    for (const [u, k] of hi ? [[9, 1], [12, -1], [15, 1], [18, -1], [21, 1], [24, -1]] : [[10, 1], [15, -1], [20, 1], [25, 0]]) a.streak(hi ? [[u, -0.8 * k], [u + 1.2, 0.8 * k], [u + 1.8, -0.5 * k]] : [[u, 0], [u + 1.2, 0]], hi ? 0.35 : 0.8, RUNE); if (hi) a.glow(17, 0, 0.01, 7, RUNE);
    grip(a, -7, 2, 1.45, 'wrap', 'dark'); a.poly('trim', [[-10.4, -1.6], [-7.4, -1.6], [-7.4, 1.6], [-10.4, 1.6]]);
    // the guard is a book, open at the good part
    a.tube(RED, [[2, 1.4], [-1, 3.4], [-4.4, 3]], 0.7, 0.6); for (const s of [-1, 1]) { a.poly('wrap', [[1, 0], [0.4, s * 7.8], [6.8, s * 8.4], [6.4, 0]], { light: 0.1 }); a.poly(PAPER, [[2, 0], [2.8, s * 3.4], [1.6, s * 7], [6.8, s * 7.4], [7.6, s * 3.6], [6.4, 0]], { bevel: hi ? 3 : 1, dark: s > 0 ? 0.3 : 0 }); if (hi) for (const u of [3.8, 5.2]) a.line('#8a7560', [[u, s * 1.4], [u + 0.6, s * 3.6], [u - 0.2, s * 6]], 0.3, { clip: true }); else a.line('#a08a70', [[4.4, s * 2], [4.2, s * 6]], 0.7, { clip: true }); } a.line('#7a6250', [[2, 0], [7, 0]], hi ? 0.5 : 0.8);
  } });

  /* ================= axes. Everything of the head stays above u = 15: the hand draws that part larger ================= */
  def('oldargument', { like: 0, mat: { metal: '#8e98aa', trim: '#6a4a38', wood: '#8a6a48', wrap: '#d0b480', rough: 0.3 }, fit: [14.6, 0.98, 0.6], draw(a, hi) {
    a.tube('wood', [[-13, 0.4], [-3, -0.6], [8, 0.7], [18, -0.3], [27, 0.4]], 1.5, 1.2); if (hi) for (const u of [4, 5.4, 6.8]) a.line('wrap', [[u, -1.5], [u + 0.7, 1.5]], 0.5);
    // two sides to it: a flint older than the parish, and somebody's answer in bronze
    a.poly('metal', [[23.4, -0.8], [24.4, -3.6], [27, -7], [25, -8], [23.6, -9.4], [21.4, -8.6], [19.4, -9.4], [16.8, -7.4], [18.6, -3.4], [19.4, -0.8]], { bevel: hi ? 3 : 1 }); a.poly('metal', [[27, -7], [25, -8], [23.6, -9.4], [21.4, -8.6], [19.4, -9.4], [16.8, -7.4], [19, -6.4], [21.6, -6], [24.4, -6.2]], Object.assign({ light: 0.8 }, CLIP)); if (hi) a.line('#5d6678', [[24.6, -6], [22.4, -3], [22.6, -1]], 0.35, { clip: true }).line('#5d6678', [[19.4, -6.2], [20.4, -3], [22.4, -3]], 0.35, { clip: true });
    a.poly('#c8803c', [[23.2, 0.8], [24, 3.6], [27.4, 6.6], [25, 8.8], [21.4, 9.4], [17.8, 8.4], [15.8, 6], [18.8, 3.6], [19.2, 0.8]], { sheen: 0.4 }); a.poly('#c8803c', [[27.4, 6.6], [25, 8.8], [21.4, 9.4], [17.8, 8.4], [15.8, 6], [18.4, 6.8], [21.4, 7.4], [24.6, 6.8]], Object.assign({ light: 0.8 }, CLIP)); if (hi) a.orb('#5fae92', 21, 4.4, 0.9, CLIP).orb('#5fae92', 19.4, 6.2, 0.6, CLIP);
    for (const [p, q] of [[18.4, 24], [24, 18.4]]) a.line('wrap', [[p, -2.4], [q, 2.4]], hi ? 0.9 : 1); a.line('wrap', [[21.2, -2.6], [21.2, 2.6]], hi ? 0.9 : 1); a.tube('wrap', [[18, 1.6], [16, 3], [15.4, 4.6]], 0.5, 0.4);
  } });
  def('redtide', { like: 2, mat: { metal: '#b9c0cd', trim: '#6c7080', wood: '#6e4a36', wrap: '#4a2c30', dark: '#2a1620' }, fit: [14, 0.92, 0.49, 3.4, 1], draw(a, hi) {
    a.limb('wood', -13, 0, 26, 0, 1.4); a.limb('trim', -13, 0, -11.6, 0, 1.8);
    // seven days, and the second of them
    for (let i = 0; i < 7; i++) if (hi || i % 2) a.line(i === (hi ? 1 : 3) ? '#ff4a52' : '#e0ceb0', [[3.4 + i * 1.8, -1.6], [3.4 + i * 1.8, 1.6]], hi ? 0.5 : 0.8, { clip: true });
    const e = [[29, -9.4], [26.4, -11.6], [22, -12.6], [18, -11.6], [15.4, -8.8]]; a.poly('metal', [[23.8, -0.8], [24.6, -4.4], [29, -9.4], ...e.slice(1), [18.4, -4.8], [18.8, -0.8]], { bevel: hi ? 5 : 2 }); a.poly('metal', [e[0], e[1], e[2], e[3], e[4], [18, -9.6], [22, -10.8], [26, -9.8]], Object.assign({ light: 0.9 }, CLIP));
    a.blob('#c4283a', [[29, -9.6], [26.4, -11.8], [22, -12.8], [18, -11.8], [15.2, -8.8], [17, -8], [19, -9.2], [19.6, -6], [21, -8.6], [22.6, -8.8], [23.8, -5.6], [25, -8.4], [26.6, -8]], { clip: true, bevel: hi ? 2 : 0, edge: false, sheen: 1 }); if (hi) a.line('#ff9a94', [[26.4, -10.6], [22, -11.6], [18.4, -10.6]], 0.4, { clip: true });
    a.poly('metal', [[23, 0.8], [23.4, 3.6], [18.8, 3.6], [19, 0.8]], { dark: 0.3 }); a.limb('trim', 18.6, 0, 23.6, 0, 1.9);
  } });

  /* ================= maces ================= */
  def('dinnerbell', { like: 3, mat: { metal: '#e0a848', trim: '#b4732e', wood: '#7a4a34', wrap: '#b83a3c', dark: '#3a2018', sheen: 0.8, rough: 0 }, fit: [15.4, 0.94, 0.54], draw(a, hi) {
    a.limb('wood', -12, 0, 15, 0, 1.45); a.orb('trim', -12.4, 0, 1.9); if (hi) for (const u of [4, 5.3, 6.6]) a.line('wrap', [[u, -1.5], [u + 0.7, 1.5]], 0.5); a.limb('trim', 13, 0, 15.4, 0, 1.9, 2.4);
    a.poly('metal', sym([[15.2, 2.2], [16.4, 4.2], [20.6, 4.8], [23.4, 6.2], [25, 7.6]]), { bevel: hi ? 7 : 3 }); a.line('trim', [[17.6, -4.4], [17.6, 4.4]], hi ? 0.6 : 0.8, { clip: true }); a.line('trim', [[22.6, -5.8], [22.6, 5.8]], hi ? 0.6 : 0.8, { clip: true });
    a.poly('metal', oval(25, 0, 2.3, 7.4), { light: 0.35 }); a.poly('dark', oval(25.2, 0, 1.4, 6), FLAT);
    // the clapper is the part they come for
    const s = '#d8e0ea', o = { sheen: 0.8 }; a.limb(s, 25, 0, 28, 0, 0.8, 0.9, o); if (hi) { a.limb(s, 28, -2.2, 28, 2.2, 0.9, 0.9, o); for (const v of [-2.4, 0, 2.4]) a.limb(s, 28, v, 32.2, v, 0.72, 0.5, o); } else { a.line(s, [[26, 0], [32.6, 0]], 1.3, { light: 0.4 }); for (const v of [-3.2, 3.2]) a.line(s, [[28, 0], [28, v], [32, v]], 1.2); }
  } });
  def('paperweight', { like: 2, mat: { metal: '#9fd6e2', trim: '#d8a040', wood: '#5a3c3a', wrap: '#7a4a34', dark: '#2a2030', sheen: 1 }, fit: [14.4, 1.04, 0.54], draw(a, hi) {
    a.limb('wood', -12, 0, 16, 0, 1.45); a.orb('trim', -12.4, 0, 1.9);
    // the one sheet it ever had to do with
    a.poly(PAPER, [[8, -5.4], [12.6, -6.6], [14, -2], [13.4, 5.8], [9.4, 6.4], [7.6, 1]], { bevel: 1, tex: hi ? cloth : null }); if (hi) for (const u of [9.6, 11, 12.4]) a.line('#9a8a80', [[u, -4.6], [u + 0.4, 4.8]], 0.3, { clip: true }); else a.line('#a89888', [[10.8, -4.4], [11, 4.6]], 0.7, { clip: true }); a.limb('wood', 12, 0, 16, 0, 1.45);
    a.orb('metal', 23, 0, 6.6, { bevel: hi ? 14 : 5, sheen: 1 }); a.orb('#4f98b4', 23.6, 0.8, 4.6, Object.assign({}, CLIP));
    // a flower in it, and it will never need watering
    for (let i = 0; i < 6; i++) { const g = i * PI / 3 + 0.3; a.orb(i % 2 ? '#e04a62' : '#f4e6da', 23.4 + Math.cos(g) * 2.3, 0.4 + Math.sin(g) * 2.3, 1.5, { bevel: hi ? 3 : 0, edge: false }); } a.orb('#f0c04a', 23.4, 0.4, 1.4, { bevel: hi ? 3 : 0, edge: false });
    a.line('#ffffff', [[21.4, -5], [24.2, -5.2], [26.4, -4]], hi ? 0.7 : 1, { clip: true }); for (const v of [-4.4, 0, 4.4]) a.tube('trim', [[15.4, v * 0.3], [17, v * 0.9], [19.6, v * 1.1]], 1.2, 0.7); a.limb('trim', 15.6, -2.4, 15.6, 2.4, 1.3);
  } });

  /* ================= daggers ================= */
  def('lastword', { like: 5, mat: { metal: '#e6bd62', trim: '#f2d890', wrap: '#4a4468', dark: '#221a30' }, fit: [4.8, 1.24, 1], draw(a, hi) {
    // a nib, and it is loaded
    a.blade('metal', [[4, 1.6], [6, 2.9], [9.4, 3.3], [13, 2.1], [19.6, 0]]); a.poly('#3248b8', [[14.6, -3], [21, -1], [21, 1], [15.6, 3], [15, 0.6]], Object.assign({ sheen: 1 }, CLIP)); a.line('dark', [[9.6, 0], [18.6, 0]], hi ? 0.4 : 0.8, { clip: true }); a.orb('dark', 9.2, 0, 1.1, FLAT); if (hi) for (const s of [-1, 1]) a.line('#a87428', [[6, s * 1.8], [9.6, s * 2.2], [13, s * 1.2]], 0.35, { clip: true });
    a.limb('wrap', -8, 0, 3.6, 0, 1.5, 1.9, { sheen: 0.8 }); a.line('#9a92c0', [[-7, -0.8], [3, -0.9]], hi ? 0.4 : 0.7, { clip: true }); a.limb('trim', 3.6, -1.7, 3.6, 1.7, 0.9); a.limb('metal', -8.4, 0, -9, 0, 1.7); a.line('trim', [[-3.4, -1.6], [-3.4, 1.6]], hi ? 0.7 : 1, { clip: true });
  } });
  def('housekey', { like: 3, mat: { metal: '#d8a044', trim: '#a8702c', wrap: '#7a3438', dark: '#33201c', sheen: 0.7, rough: 0 }, fit: [3.3, 1.06, 1], draw(a, hi) {
    a.limb('metal', 3, 0, 16, 0, 1.25); a.poly('metal', [[15.6, -1.2], [20, 0], [15.6, 1.2]], { light: 0.3 }); a.poly('metal', [[10, -0.8], [10, -5.4], [12, -5.4], [12, -3.4], [13.4, -3.4], [13.4, -6], [15.8, -6], [15.8, -0.8]], { bevel: hi ? 3 : 1, light: 0.15 }); for (const u of [5.4, 8.4]) a.limb('metal', u, -1.4, u, 1.4, 0.8, 0.8, { light: 0.2 });
    grip(a, -6.6, 2, 1.4, 'wrap', 'dark'); a.poly('trim', [[2, -2.2], [3.4, -3.4], [5, -2], [5, 2], [3.4, 3.4], [2, 2.2]]); if (hi) a.orb('dark', 3.9, 0, 0.7, FLAT).line('dark', [[3.9, 0], [2.4, 0]], 0.5);
    // the bow of it, as big as they were in houses with staff
    a.limb('trim', -7.6, -1.6, -7.6, 1.6, 0.9); for (const [u, v, r] of hi ? [[-9.8, -2.2, 1.7], [-9.8, 2.2, 1.7], [-12.4, 0, 1.7]] : [[-10.6, 0, 2.9]]) a.ring('metal', u, v, r, hi ? 1.2 : 1.9);
  } });

  /* ================= spears ================= */
  def('tenfoot', { like: 2, mat: { metal: '#c2cad6', trim: '#6c7484', wood: '#efe6d6', dark: '#3a2c30' }, fit: [13.6, 0.98, 0.58], draw(a, hi) {
    a.limb('wood', -15, 0, 18, 0, 1.35); bands(a, -13.6, 17, hi ? 1.75 : 3, 1.4, '#c8323a'); a.limb('trim', -15.4, 0, -14.4, 0, 1.6);
    // a point to poke with and a hook to pull it closer, on reflection
    a.tube('metal', [[19.6, 0.8], [23, 3], [24.4, 5.2], [22.4, 7], [19.2, 6]], 1.1, 0.5); a.blade('metal', [[18, 1.4], [22, 1.8], [30.6, 0]]); a.limb('trim', 16.8, 0, 19.6, 0, 1.8);
  } });
  def('stormrod', { like: 3, mat: { metal: '#d08850', trim: '#6fb79c', wood: '#8a5a3c', dark: '#2c2030', sheen: 0.6, rough: 0.1 }, fit: [20.6, 1.14, 0.22], draw(a, hi) {
    if (!hi) {      // small: the fork, the point, and what it was put there for
      a.limb('wood', -15, 0, 14, 0, 1.2); for (const s of [-1, 1]) { a.tube('metal', [[14, 0], [15, s * 4], [17.4, s * 5.8], [20.4, s * 5.4]], 1.1, 0.9, { light: 0.2 }); a.orb('trim', 21.4, s * 5.4, 1.7, { light: 0.3 }); } a.limb('metal', 13, 0, 21, 0, 1.2, 1); a.limb('#e8eef2', 11.4, -1.9, 11.4, 1.9, 1, 1, { sheen: 0.8 });
      a.poly('#f0dcc0', [[20, -1.9], [23, -2.1], [30.6, 0], [23, 2.1], [20, 1.9]], { bevel: 0, light: 0.2 }); a.poly('#c07a48', [[20, 0.4], [30.6, 0], [23, 2.1], [20, 1.9]], CLIP); a.orb('#5a9ad8', 18, 0, 2.4, { sheen: 1 }); [[25, 6, 2], [26, 7, 2], [27, 8, 2], [28, 9, 2], [25, 10, 4], [26, 11, 2], [27, 12, 2], [28, 13, 1]].forEach(([x, y, w], i) => { a.p.px(x, y, '#8cccff', w, 1); a.p.px(x, y, '#ffffff', i === 4 ? 4 : 1, 1); }); return;
    }
    a.limb('wood', -15, 0, 14, 0, 1.2); a.limb('metal', 11, 0, 20, 0, 1.1, 0.9); if (hi) for (const u of [4, 5.4, 6.8]) a.line('trim', [[u, -1.3], [u + 0.7, 1.3]], 0.5);
    for (const u of [11.6, 14]) a.limb('#e8eef2', u, -2.4, u, 2.4, 1.1, 1.1, { sheen: 0.8 }); if (hi) for (const s of [-1, 1]) { a.tube('metal', [[16.6, 0], [17.6, s * 3.4], [21.6, s * 4.6]], 0.9, 0.7); a.orb('trim', 22.4, s * 4.7, 1.3); } a.blade('metal', [[18, 1], [31, 0]]); a.orb('#5a9ad8', 19, 0, 2.4, { sheen: 1 });
    // whoever holds it is second in line
    const Z = '#d8f0ff'; if (hi) { a.streak([[30.6, 0], [27.4, -3], [26.6, -1], [23, -7], [20.6, -5.8], [15.6, -9.6]], 0.7, Z); a.streak([[29.4, 0.4], [27.6, 4.6], [25, 4], [22, 9]], 0.45, '#8fc8ff'); } else for (const [c, q] of [['#fff2a8', [[11, 3], [16, 6.4], [13.4, 8.4], [24.4, 7.4]]], ['#a8d8ff', [[25.6, 9], [28, 13], [24.6, 14.6], [27.4, 20]]]]) a.p.glowPath(c, g => { g.lineWidth = 1.2; q.forEach((e, i) => g[i ? 'lineTo' : 'moveTo'](e[0], e[1])); g.stroke(); return 'stroked'; }); a.glow(30.4, 0, 0.9, hi ? 9 : 4, Z);
  } });

  /* ================= staves ================= */
  def('candlemas', { like: 5, mat: { metal: '#e0ae4e', trim: '#b87c34', wood: '#6a4636', wrap: '#8c2f38', dark: '#38201c', sheen: 0.7, glow: '#ffd27a' }, fit: [13.4, 1.02, 0.53], draw(a, hi) {
    a.limb('wood', -15, 0, 12, 0, 1.35); a.limb('metal', -15.4, 0, -14, 0, 1.7); if (hi) for (const u of [4, 5.3, 6.6]) a.line('wrap', [[u, -1.4], [u + 0.7, 1.4]], 0.5); a.limb('metal', 9.6, 0, 11, 0, 1.9); a.poly('metal', [[11, -1.6], [13.4, -5.2], [14.8, -5.4], [14.8, 5.4], [13.4, 5.2], [11, 1.6]], { bevel: hi ? 3 : 1 });
    // most of it has gone down the sides since
    const w = '#f2e2bc'; a.poly(w, [[14.4, -3.4], [23, -3], [24.4, -1.6], [23.6, 0], [24, 2.6], [22, 3], [14.4, 3.4]], { bevel: hi ? 6 : 2 }); for (const [u0, u1, v, r] of [[23, 17.4, -3, 1], [22, 13.4, 3.2, 1.1], [20, 12.6, -3.8, 0.9], [22.6, 18.6, 0.6, 0.9]]) { a.limb(w, u0, v * 0.94, u1, v, r * 0.8, r, { light: 0.15 }); a.orb(w, u1, v, r * 1.1, { light: 0.3 }); } a.poly('#ffcf7a', [[22.2, -2.6], [23.4, -2.6], [23, 2.4], [21.6, 2.4]], Object.assign({ alpha: 0.7 }, CLIP));
    a.tube(INK, [[23.4, 0.2], [25, 0.4], [26, -0.4]], 0.5, 0.5); flame(a, 25.6, -0.2, 6.4, 2.1, '#ffb84a', hi ? 11 : 7);
  } });
  def('hollowcrook', { like: 4, mat: { metal: '#e6dcc0', trim: '#b99f78', wood: '#a88a62', wrap: '#5a6a54', dark: '#2c2a26', flame: '#9adf7a', rough: 0.15 }, fit: [13.4, 0.92, 0.48, 3.4, 1], draw(a, hi, frame) {
    a.tube('wood', [[-15, 0.3], [-4, -0.3], [8, 0.3], [18, 0], [24, -0.6], [27.6, -4], [26.8, -8.6], [22.6, -10.4], [20, -8.6]], 1.45, 1); if (hi) for (const u of [4, 5.4, 6.8]) a.line('wrap', [[u, -1.5], [u + 0.7, 1.5]], 0.5); a.orb('trim', 19.8, -8.4, 1.3);
    // number one hundred, back with the rest
    const g = frame === 'swing' ? PI + 0.3 : frame === 'icon' ? PI * 0.75 : PI + 0.3, f = fr(17.6, -7.4, g); if (hi) a.line('trim', [[19.6, -8.4], f(-1.6, 0)], 0.4);
    for (const s of [-1, 1]) a.tube('trim', f.all([[-0.6, s * 2], [-2, s * 4.6], [1, s * 6], [3, s * 4.4], [1.6, s * 3.4]]), 1.2, 0.5); a.blob('metal', f.all([[-2, 0], [-1.6, 2.2], [1.4, 2.7], [5, 1.6], [7.2, 1.2], [7.2, -1.2], [5, -1.6], [1.4, -2.7], [-1.6, -2.2]]), { bevel: hi ? 4 : 2 }); for (const s of [-1, 1]) { a.orb('dark', ...f(1.2, s * 1.5), hi ? 0.9 : 0.8, FLAT); if (hi) a.orb('dark', ...f(6.4, s * 0.5), 0.35, FLAT); a.glow(...f(1.2, s * 1.5), hi ? 0.45 : 0.6, hi ? 3 : 0, '#9adf7a'); }
  } });

  /* ================= scythes ================= */
  /* the blade: how far it reaches, how broad it is. tip: the last point is sharp */
  const mow = (a, c, reach, w, o) => {
    const tip = [16.6, -reach], back = [[24.6, 1.2], [27, -3], [27, -8], [24, -12.6]], edge = [[19.4, -11.4], [26.6 - w, -8.4], [26.4 - w, -4], [21.4, 0.6]], b = a.hi ? 4 : 2;
    a.blob(c, [...back, tip, ...edge], Object.assign({ bevel: b }, o)); a.blob(c, [[23.4 - w * 0.2, -4], [25 - w * 0.5, -8], [22, -12], tip, ...edge.slice(0, 3)], Object.assign({ light: 0.85 }, CLIP));
  };
  const snath = (a, o) => { a.limb('wood', -13, 0, 24, 0, 1.35); a.limb('trim', -13.2, 0, -12, 0, 1.7); a.limb('wood', 6.4, 0.4, 8, 3.8, 0.9, 1.2); if (a.hi) for (const u of [2.4, 3.8, 9.8, 11.2]) a.line('wrap', [[u, -1.4], [u + 0.7, 1.4]], 0.5); };
  def('rentday', { like: 1, mat: { metal: '#a4adb8', trim: '#626a78', wood: '#6b4a34', wrap: '#3f6a4c', dark: '#2a2228', sheen: 0.5, rough: 0.1 }, fit: [13, 0.92, 0.43, 6.2, 1], draw(a, hi) {
    snath(a); mow(a, 'metal', 18.6, 4.4);
    // what everyone owes so far
    a.line('trim', [[22.4, -1.6], [19.6, -4.6]], hi ? 0.4 : 0.7); a.blob('#a86c3a', [[18.8, -4.8], [17.6, -7.4], [14.4, -8.6], [11.6, -6.6], [11.8, -3.6], [14.4, -2], [17.6, -3]], { bevel: hi ? 6 : 2, tex: hi ? cloth : null }); a.poly('#a86c3a', [[18.4, -3.6], [20.8, -2.8], [20.4, -5], [20.6, -7], [18.2, -6]], { light: 0.2 }); a.limb('wrap', 18.6, -3.8, 18.4, -5.8, 0.6);
    a.orb(GOLD, 14.4, -5.4, 1.5, { sheen: 1, bevel: hi ? 3 : 1 }); a.orb(GOLD, 24, 0, 3.4, { sheen: 1, bevel: hi ? 4 : 2 }); if (hi) { a.ring('#a8742c', 24, 0, 2.3, 0.4); a.poly('#a8742c', [[22.8, -0.4], [25.2, -0.4], [25.2, 0.4], [22.8, 0.4]], FLAT); } else a.orb('#a8742c', 24, 0, 1, FLAT);
  } });
  def('lastsheaf', { like: 0, mat: { metal: '#a8a49a', trim: '#7a5a3a', wood: '#8a6a3c', wrap: '#c23a3a', dark: '#3a2c1c', rough: 0.25, sheen: 0.2 }, fit: [13.6, 0.88, 0.46, 4.4, 1], draw(a, hi) {
    mow(a, 'metal', 18, 4); snath(a); if (hi) a.rust([[24, -6, 1], [21, -11.4, 0.9]]); a.limb('trim', 21.6, 0, 25.4, 0, 1.8);
    // the one they left standing
    const S = '#e4bc58', ears = [[22.4, 7.6], [24.4, 5.4], [20.4, 8.8], [25.2, 3], [21.8, 5.4], [23, 2.8]]; for (const [u, v] of ears) a.tube('#c89c42', [[9, 1.8 - v * 0.14], [15, 1.4 + v * 0.16], [u - 3, v * 0.86]], 0.6, 0.5); for (const [u, v] of ears) { const d = v / 14; a.limb(S, u - 3.4, v - d * 3.2, u, v, 1.3, 0.7, { light: 0.25 }); if (hi) { for (const k of [0.6, 1.8, 3]) a.line('#a87a2c', [[u - k, v - d * k - 1], [u - k + 0.8, v - d * k], [u - k, v - d * k + 1]], 0.3, { clip: true }); a.line(S, [[u, v], [u + 2.2, v + d * 2.4]], 0.25); } }
    a.limb('wrap', 14, -1.4, 14, 3.6, 1.1); a.tube('wrap', [[13.6, 3.2], [11.4, 5.6], [9, 5.2]], 0.9, 0.5); a.tube('wrap', [[13.8, 3.4], [12.6, 7], [10.8, 8]], 0.9, 0.5);
  } });
  def('quietmower', { like: 6, mat: { metal: '#c8dcf0', trim: '#7c86b0', wood: '#4c4268', wrap: '#7a6ea0', dark: '#1c1830', glow: '#bfd8ff', sheen: 0.8 }, fit: [13, 0.9, 0.43, 5.8, 1], draw(a, hi) {
    snath(a); for (const u of [0.6, 14, 17]) a.line('#d8d0e8', [[u, -1.4], [u, 1.4]], hi ? 0.5 : 0.8, { clip: true });
    a.poly('metal', [[25, 1], [28, -4], [28, -9.4], [24.6, -14.4], [18.4, -18.4], [13, -19.4], [18.4, -16.2], [22, -12.2], [23.8, -8], [23.6, -4], [22, 0]], { bevel: hi ? 4 : 2 }); a.streak([[23.8, -4], [24, -8], [22, -12.2], [18.4, -16.2]], hi ? 0.45 : 0.7, '#ffffff');
    // muffled
    const W = ['#3f8a80', '#efe2c0']; for (let i = 0; i < 4; i++) a.limb(W[i % 2], 20.6 + i * 1.5, -2, 20.8 + i * 1.5, 2, 1.1, 1.1, { tex: hi ? cloth : null }); for (let i = 0; i < 5; i++) a.poly(W[i % 2], [[20 - i * 1.8, 1.8 + i * 0.9], [18.2 - i * 1.8, 2.7 + i * 0.9], [19 - i * 1.8, 5.4 + i * 0.8], [20.8 - i * 1.8, 4.6 + i * 0.8]], { bevel: 1, edge: false }); if (hi) for (const k of [0, 1, 2]) a.line(W[0], [[11.6 + k * 0.2, 6.4 + k * 1.1], [9.8, 6.8 + k * 1.2]], 0.35);
  } });

  /* ================= flails ================= */
  /* where the head hangs in each picture, the way there, and which way is down for it. As in armoury-art.js */
  const hang = (frame, r) => (frame === 'hold' ? { c: [5.6, -12.4], w: [[10, 0], [14, -3.4], [14.6, -8], [5.6 + r, -11.8]], g: PI + 0.3 } : frame === 'swing' ? { c: [21, -3.6], w: [[10, 0], [13.4, 1.8], [21 - r, -3.2]], g: -0.12 } : frame === 'rest' ? { c: [17.6 + r, 0], w: [[10, 0], [17.6, 0]], g: 0 } : { c: [10.6, 12.6], w: [[10, 0], [15, 1], [17, 5.4], [10.6 + r * 0.7, 12.6 - r * 0.7]], g: PI * 0.75 });
  const chain = (a, pts, n, big) => {
    const at = f => { const k = f * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), q = k - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q]; }, z = big || 1;
    for (let i = 0; i <= n; i++) { const c = at(i / n); if (!a.hi) a.orb(i % 2 ? 'trim' : 'metal', c[0], c[1], 0.95 * z, { bevel: 0, light: i % 2 ? 0 : 0.5 }); else if (i % 2) { const d = at(Math.min(1, (i + 0.8) / n)), e = at((i - 0.8) / n); a.limb('trim', e[0], e[1], d[0], d[1], 0.5 * z, 0.5 * z, { bevel: 2, light: 0.4 }); } else a.ring('metal', c[0], c[1], 0.85 * z, 0.62 * z); }
  };
  const swing = frame => (frame === 'icon' ? 6 : frame === 'swing' ? 4 : 7), burr = (a, c, u, v, r, l, n, w, off) => { for (let i = 0; i < n; i++) { const g = i / n * 2 * PI + (off || 0.3), x = Math.cos(g), y = Math.sin(g); a.poly(c, [[u + x * r * 0.7 - y * w, v + y * r * 0.7 + x * w], [u + x * (r + l), v + y * (r + l)], [u + x * r * 0.7 + y * w, v + y * r * 0.7 - x * w]], { light: y < 0 ? 0.3 : -0.1 }); } };
  const stick = (a, c) => { a.limb(c || 'wood', -9, 0, 10, 0, 1.5); a.orb('trim', -9.4, 0, 1.9); a.limb('trim', 9, 0, 10.8, 0, 1.9); if (a.hi) for (const u of [3, 4.4, 5.8]) a.line('wrap', [[u, -1.5], [u + 0.7, 1.5]], 0.5); };
  def('secondthoughts', { like: 2, mat: { metal: '#b8c0d0', trim: '#7c8498', wood: '#5a4668', wrap: '#c8a058', dark: '#241c30' }, draw(a, hi, frame) {
    const r = 5, h = hang(frame, r), q = frame === 'hold' ? [[10, 0], [12.6, -2.8], [11, -5.6], [8.4, -6.4]] : frame === 'swing' ? [[10, 0], [12.6, 3.4], [15.4, 5]] : frame === 'rest' ? [[10, 0], [11.6, 3], [14, 4]] : [[10, 0], [12, 2.6], [8.6, 5.4]], [u, v] = q[q.length - 1], s = frame === 'hold' ? [u - 1.8, v - 0.4] : frame === 'icon' ? [u - 1.2, v + 1.2] : [u + 2, v + 0.6];
    stick(a); chain(a, h.w, swing(frame)); burr(a, '#d8404a', h.c[0], h.c[1], r, hi ? 3.6 : 2.4, 8, 1.6); a.orb('#a82c3c', h.c[0], h.c[1], r, { sheen: 0.7 }); a.orb('#e0606a', h.c[0], h.c[1], 1.7, { light: 0.2 });
    // the first one, which only asks
    chain(a, q, hi ? 4 : 3, 0.8); a.orb('metal', s[0], s[1], 2.7, { sheen: 0.8 }); if (hi) upright(a, s[0], s[1], p => { for (const k of [-1, 1]) { p.ellipse(k * 0.9, -0.2, 0.38, 0.5, INK, FLAT); p.line([[k * 0.6, -1.6], [k * 1.5, -1.1]], 0.3, INK); } p.ellipse(0, 1.3, 0.5, 0.4, INK, FLAT); });
  } });
  def('everyoneturn', { like: 3, mat: { metal: '#e0a83c', trim: '#c87a30', wood: '#f0e4cc', wrap: '#3f7ab8', dark: '#3a2030', sheen: 0.6, rough: 0 }, draw(a, hi, frame) {
    const h = hang(frame, 5), f = fr(h.c[0], h.c[1], h.g), z = hi ? 1 : 0.98; stick(a); bands(a, -8, 9, 1.8, 1.5, '#d23c44'); chain(a, h.w, swing(frame));
    // a top, humming
    const s = [[-4.4, 1.2], [-3.4, 2], [-2.6, 5.4], [-0.4, 6.6], [1.8, 5.6], [5.4, 1.4], [8, 0]].map(q => [q[0] * z, q[1] * z]); a.poly('#d23c44', f.all(sym(s)), { bevel: hi ? 6 : 3, sheen: 0.8 }); const band = (x0, x1, c) => a.poly(c, f.all(box(x0, x1, 8)), { clip: true, bevel: 0, edge: false, dither: 0, alpha: 0.9 }); band(-1.6, 0.2, '#f6e8c8'); band(1.8, 3.4, '#3f86c8'); band(5.2, 9, '#d8dfe8'); a.line('#ffffff', f.all([[-2.4, -3.8], [0.4, -5], [2.4, -3.6]]), hi ? 0.6 : 0.8, { clip: true }); a.limb('metal', ...f(-4.8, -1.4), ...f(-4.8, 1.4), 1);
  } });
  def('griefchain', { like: 1, mat: { metal: '#7d88a4', trim: '#565e78', wood: '#4a4460', wrap: '#8a94b8', dark: '#1e1a2c', sheen: 0.5, rough: 0.15 }, draw(a, hi, frame) {
    const h = hang(frame, 5.4), f = fr(h.c[0], h.c[1], h.g); stick(a); chain(a, h.w, frame === 'swing' ? 3 : 5, 1.35);
    // heavier than it was
    a.blob('metal', f.all([[-3.4, 0], [-5.6, 2.4], [-5, 5.6], [-1.6, 6.8], [2.4, 4.8], [7, 0], [2.4, -4.8], [-1.6, -6.8], [-5, -5.6], [-5.6, -2.4]]), { bevel: hi ? 8 : 3, sheen: 0.8 }); a.poly('trim', f.all([[-2.4, -7], [0, -7], [0, 7], [-2.4, 7]]), { clip: true, bevel: hi ? 2 : 0, edge: hi }); if (hi) for (const y of [-4.6, 4.6]) a.orb('#c2cadc', ...f(-1.2, y), 0.6, { bevel: 2 });
    a.streak(f.all([[-3, 0], [-1, 1.2], [0.8, -0.8], [2.6, 0.8], [4.6, 0]]), hi ? 0.5 : 0.8, '#ff5a6a'); if (hi) a.glow(...f(0.6, 0), 0.01, 7, '#ff5a6a');
  } });

  /* ================= crossbows. In the swing it has been shot, and what lay on it is gone ================= */
  def('returned', { like: 2, mat: { metal: '#d8a848', trim: '#f0d080', wood: '#355c94', wrap: '#c8303c', dark: '#1c2438', sheen: 0.7 }, fit: [11.6, 1.2, 0.5, 0], draw(a, hi, frame, plain) {
    if (!hi) {      // small: a whole bow, and the envelope the right way up
      a.line('#e8dcc0', [[9.6, -10], [5.6, 0], [9.6, 10]], 0.8); a.tube('metal', [[9.4, -10.4], [13, -8.4], [14.8, -4], [14.8, 4], [13, 8.4], [9.4, 10.4]], 1.3, 1.3, { bevel: 1 }); a.poly('wood', [[-9, -1.6], [-6, -2], [17, -1.5], [17, 1.5], [-6, 2], [-9, 1.6]], { bevel: 2 }); a.limb('wrap', 6, -0.8, 6, 0.8, 1.1); a.poly('#dfe6ee', [[18, -2], [25.4, 0], [18, 2]], { bevel: 1, light: 0.4 });
      upright(a, 15.4, 0, p => { p.rect(-4, -2.6, 8, 5.4, PAPER, { bevel: 1, edge: false, dither: 0 }); p.line([[-3.6, -2.2], [0, 0.4], [3.6, -2.2]], 0.9, '#a08870'); p.rect(-0.9, -0.2, 1.7, 1.7, '#d02c3c', FLAT); }); return;
    }
    plain(2); if (frame === 'swing') return;
    // the reply
    a.poly(PAPER, box(12.6, 20.2, 4.8), { bevel: hi ? 2 : 1 }); a.line('#a8947c', [[20, -4.6], [15.8, 0], [20, 4.6]], hi ? 0.4 : 0.8, { clip: true }); if (hi) { for (let i = 0; i < 6; i++) a.poly(i % 2 ? '#3f6ab0' : '#d04450', [[12.6, -4.8 + i * 1.6], [13.5, -4.8 + i * 1.6], [13.5, -3.6 + i * 1.6], [12.6, -3.6 + i * 1.6]], CLIP); } a.orb('#c8303c', 16, 0, hi ? 1.5 : 1.7, { sheen: 0.8, light: 0.2 });
    a.poly('#dfe6ee', [[20.6, -1.6], [25.4, 0], [20.6, 1.6]], { bevel: 1, light: 0.3 });
  } });
  def('onegoodshot', { like: 0, mat: { metal: '#8a7a6c', trim: '#7a6a5c', wood: '#8a6f4c', wrap: '#b8a070', dark: '#30241e' }, fit: [9.6, 0.94, 0.86, 0], draw(a, hi, frame, plain) {
    plain(0); if (hi) { a.poly('#b0a290', [[10.4, -2], [13, -1.8], [12.8, 1.9], [10.2, 1.7]], { bevel: 2 }); for (const [u, v] of [[10.9, -1.4], [12.4, -1.2], [10.8, 1.1], [12.2, 1.3]]) a.orb('dark', u, v, 0.3, FLAT); } a.line('wrap', [[10, 7.4], [11, 9], [9.2, 9.4]], hi ? 0.5 : 0.8);
    if (frame === 'swing') return;
    // all of the money went into this
    const G = '#f0c050', o = { sheen: 1, light: 0.15 }; a.limb('#c8382e', 6, 0, 21, 0, 0.95, 0.9); for (const u of [10, 13.4, 16.8]) a.limb(G, u, -0.9, u, 0.9, 0.6, 0.6, o); for (const s of [-1, 1]) for (const u of hi ? [4.6, 6.4, 8.2] : [5, 7.6]) a.poly('#f4ead8', [[u + 1, s * 0.6], [u - 1, s * 2.6], [u + 0.6, s * 2.7], [u + 2.4, s * 0.6]], { bevel: 1, light: s < 0 ? 0.2 : -0.3 });
    a.poly(G, [[19.4, -3.8], [27, 0], [19.4, 3.8], [20.8, 0]], o); a.orb('#e04a5a', 21.6, 0, 1.1, { sheen: 1 }); a.glow(26, 0, 0.5, hi ? 7 : 4, '#fff0b0');
  } });
  def('castleletter', { like: 1, mat: { metal: '#a19cab', trim: '#6e6a7c', wood: '#5c4438', wrap: '#7a3a34', dark: '#2a2430', rough: 0.3 }, fit: [9, 0.92, 0.86, 0], draw(a, hi, frame) {
    const shot = frame === 'swing', nock = shot ? 11 : 6.4;
    // walls to left and right of it, with a tower at each end
    for (const s of [-1, 1]) {
      a.poly('metal', [[13, 0], [16.4, 0], [15.6, s * 7.4], [12.2, s * 7.4]], { bevel: hi ? 3 : 1, light: s < 0 ? 0.15 : -0.1 }); for (const v of [2.4, 5]) a.poly('metal', [[15.8, s * (v - 0.8)], [17.6, s * (v - 0.8)], [17.4, s * (v + 0.8)], [15.6, s * (v + 0.8)]], { bevel: hi ? 2 : 0 });
      a.poly('metal', [[8.4, s * 7], [15.6, s * 7], [15.6, s * 11], [8.4, s * 11]], { bevel: hi ? 3 : 1, light: s < 0 ? 0.3 : 0 }); for (const v of [7.2, 10]) a.poly('metal', [[15, s * v], [17.6, s * v], [17.6, s * (v + 1.2)], [15, s * (v + 1.2)]], { bevel: hi ? 2 : 0, light: 0.2 }); if (hi) { a.poly('dark', [[11.4, s * 8.4], [13.4, s * 8.4], [13.4, s * 9.4], [11.4, s * 9.4]], FLAT); a.line('trim', [[10, s * 7.4], [10, s * 10.8]], 0.3, { clip: true }); a.line('trim', [[14.6, s * 1.6], [14.2, s * 6.8]], 0.3, { clip: true }); }
    }
    a.line('#d8ccb0', [[8.8, -9], [nock, 0], [8.8, 9]], hi ? 0.35 : 0.6); a.poly('wood', [[-9, -1.7], [-6, -2.3], [0, -1.9], [10, -1.9], [17, -1.6], [17, 1.6], [10, 1.9], [0, 1.9], [-6, 2.3], [-9, 1.7]], { bevel: hi ? 4 : 2 }); a.poly('dark', [[3, -0.5], [16.6, -0.4], [16.6, 0.4], [3, 0.5]], CLIP); a.limb('trim', 14.6, -2.2, 14.6, 2.2, 1.3); if (hi) { a.limb('metal', 6.4, -1.1, 6.4, 1.1, 0.8); for (const u of [-6, -4.6]) a.line('wrap', [[u, -2.2], [u + 0.7, 2.2]], 0.7); }
    if (shot) return; a.limb('#b98e5c', nock, 0, 20, 0, 0.8); for (const s of [-1, 1]) a.poly('wrap', [[nock + 0.4, 0], [nock - 0.8, s * 2], [nock + 2.6, s * 1.8], [nock + 3.6, 0]], { bevel: 1, light: 0.4 });
    // urgent
    a.poly(PAPER, box(12.4, 18, 2.4), { bevel: hi ? 5 : 1 }); a.line('#a8947c', [[13.4, -2.2], [13.4, 2.2]], hi ? 0.4 : 0.7, { clip: true }); a.orb(RED, 15.4, 0, 1, { sheen: 0.8 }); a.poly('#6a5048', [[17.4, -2.4], [19, -1.6], [18.4, 0], [19, 1.6], [17.4, 2.4]], FLAT); flame(a, 19.6, 0, hi ? 7.4 : 9, hi ? 2.8 : 3.4, '#ff8a3a', hi ? 11 : 7);
  }, icon(p) {      // held upright, or the battlements are no squares
    const m = '#a8a4b4'; p.line([[5, 16.5], [15.5, 22.5], [26, 16.5]], 1, '#e0d4b8'); p.poly([[13.6, 12], [18.4, 12], [18.4, 24], [19.4, 26], [19.4, 29], [12.6, 29], [12.6, 26], [13.6, 24]], '#7a5a48', { bevel: 2, dither: 0.4 }); p.px(15.5, 17, '#2a2430', 1, 7); p.rect(13, 21, 6, 2, '#7a3a34', FLAT);
    p.rect(3, 13, 26, 4, m, { bevel: 1, dither: 0 }); for (const x of [3, 8, 21, 26]) { p.px(x, 9, m, 3, 4); p.px(x, 9, '#dcd8e4', 3, 1); p.px(x, 9, '#c8c4d2', 1, 4); } p.px(4, 13, '#c4c0d0', 24, 1); for (const [x, y] of [[7, 15], [12, 14], [20, 15], [25, 14]]) p.px(x, y, '#6e6a7c', 1, 1); 
    p.px(11, 9, '#140b16', 10, 7); p.rect(12, 9, 8, 7, PAPER, { bevel: 1, edge: false, dither: 0 }); p.line([[12.4, 9.5], [16, 12.6], [19.6, 9.5]], 1, '#a8947c'); p.px(15, 12, RED, 2, 2); p.px(17, 9, '#6a5048', 4, 1); p.poly([[17, 9.4], [16.4, 6.4], [18, 5.4], [18.4, 2.2], [20.8, 4.8], [22.4, 6.4], [22, 9], [20, 10.6]], '#f0702c', FLAT); p.poly([[18.4, 9], [18.2, 7.2], [19.6, 5.4], [20.8, 7.4], [20, 9.4]], '#ffe08a', FLAT); p.glow(19.6, 7, 0.01, '#ff8a3a', 7);
  } });

  /* ================= wands ================= */
  const note = (a, u, v, z, c) => upright(a, u, v, p => p.glowPath(c, g => { g.ellipse(-0.7 * z, 1.4 * z, 1 * z, 0.75 * z, -0.4, 0, 7); g.closePath(); g.rect(0, -2 * z, 0.5 * z, 3.4 * z); g.rect(0, -2 * z, 1.8 * z, 0.9 * z); }));
  def('baton', { like: 2, mat: { metal: '#f4f0e8', trim: '#b8b4c0', wrap: '#c98e56', dark: '#5a3624', glow: '#c8d4ff' }, fit: [6.2, 1.14, 1, 0], draw(a, hi) {
    a.limb('metal', 1, 0, 19.6, 0, 0.95, 0.5, { bevel: hi ? 3 : 1 }); a.blob('wrap', [[-8.6, 0], [-7.6, -2.2], [-4, -2.4], [0, -1.3], [2.6, -1], [2.6, 1], [0, 1.3], [-4, 2.4], [-7.6, 2.2]], { tex: hi ? cloth : null }); if (hi) for (const [u, v] of [[-6.4, -0.8], [-3.6, 0.9], [-1, 0.2], [-4.8, 1.4]]) a.orb('dark', u, v, 0.25, FLAT);
    // out of respect
    const c = '#453b52'; a.limb(c, 4.6, -1, 4.6, 1.1, 1.3, 1.3, { light: 0.5 }); for (const [u, v] of [[2.2, -5], [-0.4, -4]]) a.tube(c, [[4.8, -1], [4.6, -3], [u, v]], 0.9, 0.7, { light: 0.4 });
    note(a, 12.6, -5.4, hi ? 1.2 : 1.35, '#c8d4ff'); note(a, 14.8, 5.4, hi ? 0.95 : 1.35, '#a8b8f8'); a.glow(19.6, 0, 0.8, hi ? 9 : 5, '#dfe6ff');
  } });
  def('chalkstub', { like: 3, mat: { metal: '#f2f0ea', trim: '#d0a048', wrap: '#7a5a44', dark: '#33241e', glow: '#cfe8ff', rough: 0.1 }, fit: [6.4, 1.14, 1, 0], draw(a, hi) {
    a.limb('wrap', -7, 0, 3, 0, 1.6); if (hi) for (let u = -6.6; u < 3; u += 1.5) a.line('dark', [[u, -1.5], [u + 0.8, 1.5]], 0.3); a.orb('trim', -7.8, 0, 1.8); a.poly('trim', [[2, -1.7], [5.4, -2.4], [7.4, -2.4], [7.4, 2.4], [5.4, 2.4], [2, 1.7]], { sheen: 0.7 }); a.line('#8a5f28', [[5.4, -2.4], [5.4, 2.4]], hi ? 0.4 : 0.7, { clip: true });
    // worn down on one side, the side that worked
    a.poly('metal', [[7.2, -2.1], [11.4, -2.1], [13.8, 0.6], [13.2, 2.1], [7.2, 2.1]], { bevel: hi ? 5 : 2 }); a.poly('metal', [[11.4, -2.1], [13.8, 0.6], [13.2, 2.1], [12, 1.2]], Object.assign({ light: 0.9 }, CLIP));
    const C = '#cfe8ff', q = a.map(14.6, 0), s = q[2], R = 5.4 * s; a.p.glowPath(C, g => { g.lineWidth = Math.max(1, 0.45 * s); if (hi) g.setLineDash([3.4 * s, 0.7 * s]); g.ellipse(q[0], q[1], R, R, 0, 0, 7); g.stroke(); g.setLineDash([]); return 'stroked'; }); if (hi) { a.p.glowPath(C, g => { g.lineWidth = 0.35 * s; for (let i = 0; i < 4; i++) { const t = i * PI * 2 / 3 - 1.57; g[i ? 'lineTo' : 'moveTo'](q[0] + Math.cos(t) * R * 0.9, q[1] + Math.sin(t) * R * 0.9); } g.stroke(); return 'stroked'; }); a.glow(14.6, 0, 0.01, 10, C); } else a.glow(14, 0.6, 0.5, 6, C);
  } });
  def('indexfinger', { like: 2, mat: { metal: '#a9b08c', trim: '#c4ccd8', wrap: '#5a3a52', dark: '#4a4a3a', glow: '#b6ff9a', sheen: 0.2 }, fit: [7, 1.07, 1, 0], draw(a, hi) {
    grip(a, -7, 2, 1.5, 'wrap', 'dark'); a.orb('trim', -8, 0, 1.8); const J = [[4, 0], [9.6, 0.3], [14.4, 0], [18, -0.7]], o = { sheen: 0 };
    for (let i = 0; i < 3; i++) a.limb('metal', J[i][0], J[i][1], J[i + 1][0], J[i + 1][1], 2.1 - i * 0.2, 1.9 - i * 0.25, o); for (const [u, v] of [J[1], J[2]]) { a.orb('metal', u, v - 0.2, 2.2 - u * 0.02, { sheen: 0, light: 0.1 }); if (hi) for (const d of [-0.6, 0.4]) a.line('dark', [[u + d, v - 1.4], [u + d + 0.3, v + 0.4]], 0.3, { clip: true }); }
    a.poly('#e4d890', [[16.8, -2.2], [21.4, -1.6], [17.4, 0]], { bevel: 1, sheen: 0.6 });
    // somebody's cuff, somebody's ring, and a string so as not to forget
    for (const v of [-2.6, -0.9, 0.9, 2.6]) a.orb('#f0eadc', 3.4, v, 1.3); a.limb('#d8d0c4', 2.2, -2, 2.2, 2, 0.9); a.limb(GOLD, 6.6, -1.8, 6.6, 1.9, 0.8, 0.8, { sheen: 1 }); a.orb('#d8344e', 6.8, -1.9, 1, { sheen: 1 });
    a.limb(RED, 12, -1.6, 12, 1.7, 0.6); for (const [u, v] of [[14, 3.6], [10.4, 4]]) a.tube(RED, [[12, 1.6], [u, v], [12.2, 3.8 + (u < 12 ? 1.4 : 0)]], 0.6, 0.5); a.glow(21.4, -1.6, 0.7, hi ? 8 : 5, '#b6ff9a');
  } });

  /* ================= censers ================= */
  /* the arm, and a frame in which x is away from the hook and y across. L: middle of the bowl */
  const thurible = (a, frame, arm, hook) => {
    hook = hook || [23, -5.4]; const d = frame === 'hold' ? [-0.917, -0.4] : frame === 'swing' ? [-0.1, -0.995] : frame === 'rest' ? [-1, 0] : [-0.71, -0.71], P = (x, y) => [hook[0] + d[0] * x + d[1] * y, hook[1] + d[1] * x - d[0] * y]; P.all = l => l.map(q => P(q[0], q[1])); P.L = frame === 'icon' ? 8.6 : 9.6;
    P.puff = (x, y, c) => { if (frame === 'swing') smoke(a, P.all([[x, y], [x - 1, y + 6], [x + 3, y + 11], [x + 1, y + 16]]), c); else if (frame === 'hold') smoke(a, P.all([[x, y], [x - 6, y - 5], [x - 11, y + 2], [x - 17, y - 3]]), c); };
    a.limb('wood', -13, 0, 18, 0, 1.3); if (a.hi) for (const u of [3, 4.4, 5.8, 7.2]) a.line('wrap', [[u, -1.3], [u + 0.7, 1.3]], 0.5); if (arm) arm(); else { a.tube('metal', [[17, 0], [22, 0.6], [25.4, -2.2], hook], 1.4, 0.8); } a.limb('trim', 16, 0, 18, 0, 1.8); a.limb('trim', -13.4, 0, -12.4, 0, 1.7); return P;
  };
  const chains = (a, P, x, w) => { for (const y of [-1, 0, 1]) if (a.hi || y) a.line(y ? 'metal' : 'trim', P.all([[0, 0], [x, y * w]]), a.hi ? 0.4 : 0.6); };
  def('vespers', { like: 5, mat: { metal: '#e8bc58', trim: '#f4dc98', wood: '#33406e', wrap: '#c8a048', dark: '#1a2040', flame: '#ffe6a0', sheen: 0.7 }, draw(a, hi, frame) {
    const P = thurible(a, frame), L = P.L + 0.6; P.puff(L - 5, -2, '#b8b0e0'); chains(a, P, L - 5, 2.6);
    // the evening star, which is not a star, and it is early
    const star = (R, r) => P.all(Array.from({ length: 16 }, (_, i) => { const g = i * PI / 8, k = i % 2 ? r : i % 4 ? R * 0.72 : R; return [L - Math.cos(g) * k, Math.sin(g) * k]; })); a.poly('metal', star(hi ? 7.8 : 7, 3.6), { bevel: hi ? 4 : 1 }); a.poly('#3a4c94', star(5.2, 2.6), { bevel: hi ? 3 : 1, edge: false }); if (hi) for (let i = 0; i < 4; i++) { const g = i * PI / 2; a.orb('trim', ...P(L - Math.cos(g) * 4.2, Math.sin(g) * 4.2), 0.5, { bevel: 2 }); }
    a.glow(...P(L, 0), hi ? 1.7 : 1.6, hi ? 11 : 6, '#ffe6a0'); a.orb('trim', ...P(L - (hi ? 7.8 : 7), 0), 1); a.orb('trim', ...P(L + (hi ? 7.8 : 7), 0), 0.9);
  } });
  def('bishopcough', { like: 5, mat: { metal: '#e6b850', trim: '#f2da94', wood: '#6c3a7c', wrap: '#e6b850', dark: '#38183c', sheen: 0.7 }, fit: [13.6, 0.95, 0.47, 3.5, -1], draw(a, hi, frame) {
    const P = thurible(a, frame, () => a.tube('metal', [[17, 0], [22, 1.6], [26.4, 0.4], [28, -3.4], [26, -6.6], [22.4, -6.4], [21.4, -3.8], [23.4, -2.6]], 1.4, 0.8), [22.6, -6.8]), L = P.L - 0.6;
    P.puff(L + 4, -3, '#d8d0b8'); if (hi && frame === 'hold') smoke(a, P.all([[L + 2, -4], [L - 1, -5.5], [L + 2, -7.5], [L - 2, -9]]), '#d8d0b8'); chains(a, P, L - 1, 4.4);
    // his hat still has it
    a.poly('#a89cb4', P.all([[L - 7.4, 1.6], [L - 4.4, 4.2], [L - 1, 5.2], [L + 1, 0], [L - 4, -1]]), { bevel: 1 }); a.poly('#f2ecdf', P.all([[L - 8, -0.6], [L - 5, -3], [L - 1.6, -4.8], [L + 1.6, -4.9], [L + 5, -3.8], [L + 5, 3.8], [L + 1.6, 4.9], [L - 1, 4.4], [L - 5, 1.8]]), { bevel: hi ? 6 : 2, tex: hi ? cloth : null }); a.line(GOLD, P.all([[L - 7, -0.6], [L + 4, 0]]), hi ? 1.2 : 1, { clip: true }); if (hi) a.line(GOLD, P.all([[L - 1.6, -5], [L - 1.6, 5]]), 0.9, { clip: true }); a.poly(GOLD, P.all([[L + 2.6, -5], [L + 5.2, -5], [L + 5.2, 5], [L + 2.6, 5]]), Object.assign({}, CLIP)); if (hi) { a.line(GOLDD, P.all([[L + 2.4, -5], [L + 2.4, 5]]), 0.35, { clip: true }); }
    a.orb('#8a3aa8', ...P(L - 1.6, 0), hi ? 1.4 : 1.2, { sheen: 1, light: 0.2 }); for (const y of [-2, 2]) a.poly('#8a3aa8', P.all([[L + 5, y - 0.9], [L + 9, y * 1.3 - 1], [L + 9, y * 1.3 + 1], [L + 5, y + 0.9]]), { bevel: 1, light: 0.2 });
  } });
  def('houseofash', { like: 1, mat: { metal: '#8d8792', trim: '#5c5662', wood: '#8a6848', wrap: '#b8484a', dark: '#2a2026', flame: '#ff9a4a', rough: 0.2 }, fit: [13, 0.91, 0.46, 3.3, -1], draw(a, hi, frame) {
    // it has been swept with this
    a.poly('#d8b060', [[-9, -1.4], [-12, -3], [-16, -4.2], [-15.6, -2], [-16.6, 0], [-15.6, 2], [-16, 4.2], [-12, 3], [-9, 1.4]], { bevel: hi ? 3 : 1 }); const P = thurible(a, frame), L = P.L; a.limb('#d8b060', -13.4, 0, -12, 0, 1.9); a.limb('wrap', -10.4, -1.7, -10.4, 1.7, 0.8);
    P.puff(L - 7, 2.8, '#c8c0c0'); chains(a, P, L - 5.4, 1);
    a.poly('#6a4a48', P.all([[L - 6.4, 2], [L - 6.4, 4.2], [L - 2, 4.2], [L - 2, 2]]), { bevel: hi ? 2 : 0 }); a.poly('metal', P.all([[L - 1.4, -4.4], [L - 1.4, 4.4], [L + 5.6, 4.4], [L + 5.6, -4.4]]), { bevel: hi ? 4 : 1 }); a.poly('#a84a40', P.all([[L - 6, 0], [L - 0.4, -6.4], [L + 0.6, -6], [L + 0.6, 6], [L - 0.4, 6.4]]), { bevel: hi ? 4 : 1 }); if (hi) for (const x of [-3.4, -1.4]) a.line('#6e2c30', P.all([[L + x, -5], [L + x, 5]]), 0.35, { clip: true });
    a.poly('dark', P.all([[L + 2.2, -0.9], [L + 2.2, 0.9], [L + 5.6, 0.9], [L + 5.6, -0.9]]), FLAT); for (const y of [-2.7, 2.7]) { a.poly('dark', P.all([[L + 1.6, y - 0.9], [L + 1.6, y + 0.9], [L + 3.6, y + 0.9], [L + 3.6, y - 0.9]]), FLAT); a.glow(...P(L + 2.6, y), 0.7, hi ? 5 : 2, '#ff9a4a'); }
    a.blob('#c8c2c4', P.all([[L + 5.2, -6], [L + 6.2, -3], [L + 5.4, 0], [L + 6.2, 3], [L + 5.2, 6], [L + 7.4, 5], [L + 7.6, 0], [L + 7.4, -5]]), { bevel: hi ? 2 : 1, tex: hi ? cloth : null });
  } });

  /* ================= bells ================= */
  const bell = (a, c, W, u1, prof, o) => { a.limb('trim', 5, 0, 7.4, 0, 1.9, 2.4); a.poly(c, sym(prof || [[7, 2.4], [8.6, 4], [14, 4.8], [u1 - 3, W * 0.8], [u1, W]]), Object.assign({ bevel: a.hi ? 7 : 3 }, o)); }, lip = (a, c, W, u1, d) => { a.poly(c, oval(u1, 0, d, W), { light: 0.35, bevel: 2 }); a.poly('dark', oval(u1, 0, d * 0.62, W * 0.8), FLAT); };
  const handle = a => { a.limb('wood', -8, 0, 5, 0, 1.35, 1.6); a.orb('wood', -2, 0, 2); a.orb('trim', -9.2, 0, 1.8); if (a.hi) for (const u of [-6, -4.6, 1, 2.4]) a.line('wrap', [[u, -1.6], [u + 0.7, 1.6]], 0.55); };
  def('deadringer', { like: 3, mat: { metal: '#dcae7c', trim: '#a87848', wood: '#4a4a62', wrap: '#8a90a8', dark: '#33202a', sheen: 0.35, rough: 0 }, fit: [11.6, 1.02, 0.74, 0], draw(a, hi) {
    handle(a); for (const s of [-1, 1]) a.blob('metal', [[12, s * 4.4], [15.6, s * 4.8], [16.4, s * 7.2], [13.6, s * 8], [11.6, s * 6.4]], { light: s < 0 ? 0.2 : -0.2 }); bell(a, 'metal', 7, 21, [[7, 2.4], [8.4, 4.6], [14, 5.6], [18.4, 5.8], [21, 7]]); lip(a, 'metal', 7, 21, 2.3); a.orb('trim', 21.8, 1.8, 1.5, { light: 0.3 });
    // it is him. It is his moustache
    const D = '#5a3440'; if (!hi) { for (const s of [-1, 1]) { a.line('#3a2430', [[15.4, s * 1.5], [15.4, s * 4]], 1.2); a.line('#8a5a40', [[17.4, s * 1.4], [17.4, s * 4.2]], 0.8); a.limb('#3f3a4a', 10.8, s * 0.6, 10.6, s * 4.4, 1.2, 0.9, FLAT); } a.line('#a87848', [[14.8, 0], [12.8, 0]], 1); return; }
    for (const s of [-1, 1]) { a.line(D, [[14.6, s * 1.4], [13.8, s * 2.6], [14.6, s * 3.9]], hi ? 0.5 : 0.9); a.line('#6a4430', [[16.4, s * 1.2], [16.8, s * 2.6], [16.2, s * 4]], hi ? 0.7 : 0.9); a.blob('#4a4450', [[10.6, s * 0.2], [11.4, s * 1.6], [10.4, s * 3.6], [11.8, s * 5], [9.6, s * 4.4], [9.2, s * 1.6]], { bevel: 1, light: 0.4 }); } a.limb('metal', 15, 0, 12.2, 0, 0.7, 1.2, { light: 0.3 }); if (hi) a.line(D, [[8.4, -1.2], [8.2, 0], [8.4, 1.2]], 0.45);
  }, icon(p) {      // held upright: a face lying on its side is nobody's
    const c = '#dcae7c', h = '#3a2430', sk = { bevel: 2, edge: false, sheen: 0.3, dither: 0.3 }; p.limb(16, 22, 16, 28, 1.7, 1.5, '#5a5a78', { bevel: 1, edge: false }); p.ellipse(16, 28, 2, 1.4, '#a87848', { bevel: 1, edge: false }); p.rect(13, 21, 6, 2.6, '#a87848', { bevel: 1, edge: false }); for (const s of [-1, 1]) p.ellipse(16 + s * 8, 14.6, 2, 2.6, c, Object.assign({ light: s < 0 ? 0.2 : -0.3 }, sk));
    p.poly([[6.6, 7], [25.4, 7], [23.4, 11], [23, 17], [20.6, 21.6], [11.4, 21.6], [9, 17], [8.6, 11]], c, { bevel: 4, edge: false, sheen: 0.3, dither: 0.3 }); p.ellipse(16, 6.6, 9.6, 3.2, '#f0c898', { bevel: 1, edge: false, dither: 0 }); p.ellipse(16, 6.8, 7.8, 2, '#33202a', FLAT); p.ellipse(18, 7, 1.7, 1.5, '#c89058', { bevel: 1, edge: false });
    for (const x of [11, 18]) { p.px(x, 13, h, 1, 1); p.px(x + 1, 14, h, 2, 1); p.px(x + 3, 13, h, 1, 1); p.px(x, 11, '#8a5a40', 4, 1); } p.px(15, 13, '#f0c898', 1, 3); p.px(16, 13, '#b88054', 1, 3); p.px(13, 17, '#4a4252', 7, 1); p.px(11, 18, '#4a4252', 11, 1); p.px(10, 19, '#4a4252', 4, 1); p.px(19, 19, '#4a4252', 4, 1); p.px(13, 17, '#8a8298', 2, 1); p.px(18, 17, '#6a6278', 1, 1);
  } });
  def('passingbell', { like: 1, mat: { metal: '#5d5b74', trim: '#c4cbd8', wood: '#4a3a4c', wrap: '#8a7aa0', dark: '#17121e', sheen: 0.7, rough: 0 }, fit: [11.8, 1.02, 0.74, 0], draw(a, hi) {
    handle(a); bell(a, 'metal', 8, 21, [[7, 2.6], [8, 5], [13, 5.8], [17.4, 6.2], [21, 8]], { light: 0.1 }); lip(a, 'trim', 8, 21, 2.4); a.orb('trim', 21.8, 2, 1.7, { light: 0.3 }); a.line('trim', [[18.2, -6.6], [18.2, 6.6]], hi ? 0.6 : 0.9, { clip: true });
    // nine
    if (hi) for (const k of [0, 1]) { const u = 9.4 + k * 4.2, n = k ? 5 : 4; for (let i = 0; i < 4; i++) a.line('trim', [[u, -3 + i * 1.7], [u + 2.8, -3 + i * 1.7]], 0.4); if (n > 4) a.line('trim', [[u + 0.4, -3.8], [u + 2.6, 3]], 0.4); } else { for (const v of [-3, -0.8, 1.4]) a.line('trim', [[11, v], [15, v]], 0.7); a.line('trim', [[11, 3.4], [15.4, -4]], 0.7); }
    const c = '#8a3a4c'; a.limb(c, 6, -2, 6, 2, 1.1); for (const [u, v] of [[2.4, 5.6], [0.2, 4.4]]) a.tube(c, [[6, 1.6], [4.6, 3.8], [u, v]], 0.9, 0.6);
  } });
  def('noanswer', { like: 3, mat: { metal: '#5fa88e', trim: '#b07a44', wood: '#5a4030', wrap: '#7fc0a4', dark: '#0e0a14', sheen: 0.3, rough: 0.3 }, fit: [11.4, 1.02, 0.74, 0], draw(a, hi) {
    handle(a); bell(a, 'metal', 7.8, 19); if (hi) { for (const [u, v, r] of [[11, -2, 1.4], [14.6, 2.4, 1.7], [9.6, 2, 1]]) a.orb('trim', u, v, r, Object.assign({ alpha: 0.6 }, CLIP)); a.line('dark', [[18, 3], [15, 2], [13.6, 3], [11.4, 2.2]], 0.35, { clip: true }); } a.line('trim', [[16.4, -6.4], [16.4, 6.4]], hi ? 0.6 : 0.8, { clip: true });
    // no clapper. Somebody else is in
    a.poly('metal', oval(19.6, 0, 4.4, 7.8), { light: 0.35, bevel: 2 }); a.poly('dark', oval(19.8, 0, 3.4, 6.6), FLAT); for (const s of [-1, 1]) a.glow(19.8, s * 2.5 - 0.3, hi ? 1.1 : 1.2, hi ? 4 : 0, '#ffe27a'); if (hi) { for (const s of [-1, 1]) a.streak([[19, s * 2.5 - 0.3], [20.6, s * 2.5 - 0.3]], 0.35, '#1a0c10'); } for (const v of [-5.4, -4, 4.6]) a.limb('#c8b4a8', 16.4, v, 17.8, v * 0.95, 0.7, 0.6);
  } });

  /* ================= pickaxes. c: where the head sits ================= */
  const C = 21.6, arm = (s, L, drop, w) => [[C + w, 0], [C + w * 0.9, s * L * 0.35], [C + w * 0.2 - drop * 0.35, s * L * 0.72], [C - drop, s * L], [C - w - drop * 0.3, s * L * 0.62], [C - w, s * L * 0.3], [C - w, 0]], shaft = a => { a.limb('wood', -13, 0, 24.6, 0, 1.4); a.limb('trim', -13.2, 0, -12, 0, 1.75); if (a.hi) for (const u of [3, 4.4, 5.8]) a.line('wrap', [[u, -1.4], [u + 0.7, 1.4]], 0.55); };
  def('motherlode', { like: 1, mat: { metal: '#8b91a0', trim: '#5c6070', wood: '#6e4c36', wrap: '#c8a050', dark: '#2a242c', sheen: 0.4 }, fit: [14.2, 0.94, 0.54, 0], draw(a, hi) {
    shaft(a); for (const s of [-1, 1]) { a.poly('metal', arm(s, 13, 6.6, 2.3)); a.poly(GOLD, [[C + 0.9, s * 2], [C + 0.6, s * 6], [C - 1.6, s * 8.6], [C - 4.4, s * 11.6], [C - 3, s * 8], [C - 0.8, s * 5.4]], Object.assign({ light: 0.3 }, CLIP)); }
    // some of her came along
    const o = { sheen: 1, bevel: hi ? 5 : 2 }; for (const [u, v, r, l] of [[C - 1.6, 2.6, 2.4, -0.2], [C + 2.6, 2, 2.3, 0], [C - 1.4, -2.6, 2.3, 0.1], [C + 2.4, -2, 2.8, 0.25], [C + 0.4, 0.2, 2.8, 0.1]]) a.poly('#f0bc48', Array.from({ length: 6 }, (_, i) => { const g = i * PI / 3 + u + v, k = r * (i % 2 ? 1.12 : 0.92); return [u + Math.cos(g) * k, v + Math.sin(g) * k]; }), Object.assign({ light: l }, o)); a.orb('#7a6a5c', C - 3.4, 0.4, 1.4); a.orb('#7a6a5c', C + 4.4, 0.4, 1.2); a.glow(C + 3, -2.6, hi ? 0.5 : 0.6, hi ? 5 : 3, '#fff4c0'); if (hi) a.glow(C - 0.4, 2.2, 0.35, 3, '#fff4c0');
  } });
  def('canary', { like: 3, mat: { metal: '#f2cc3c', trim: '#c89a2c', wood: '#6e5238', wrap: '#3a3444', dark: '#2a1c18', sheen: 0.2, rough: 0 }, fit: [14.2, 0.94, 0.54, 0], draw(a, hi) {
    shaft(a); a.limb('trim', 17.4, 0, 19, 0, 1.9);
    // the tail works as a pick. So does the beak
    for (const [d, l, w] of [[7, 14, 1.5], [4.6, 14.6, 1.6], [2, 14, 1.5]]) a.poly('trim', [[C + 0.6 - d * 0.1, 4], [C - d + w, l - 2], [C - d - 0.4, l], [C - d - 0.8, l - 2.4], [C - 1.6 - d * 0.2, 4]], { light: d < 3 ? 0.4 : 0.1 }); a.poly('#e8803c', [[C + 2, -8], [C - 0.8, -11.4], [C - 6.4, -14.6], [C - 3.6, -10.4], [C - 1.4, -7.4]], { sheen: 0.6 }); if (hi) a.line('#8a4020', [[C - 0.4, -8.6], [C - 2.6, -11.2]], 0.35, { clip: true });
    a.blob('metal', [[C + 3.2, -3], [C + 3.4, 1.6], [C + 1.6, 5.6], [C - 1.6, 6.4], [C - 3.2, 2.6], [C - 3.4, -2.4]], { bevel: hi ? 9 : 3 }); a.orb('metal', C + 0.8, -6, 3.7, { light: 0.1 }); a.blob('trim', [[C + 1.6, -1.6], [C + 1.4, 3], [C - 1.4, 7.4], [C - 1.8, 2]], { light: 0.2 }); if (hi) a.line('#8a6418', [[C + 0.4, 0], [C - 0.6, 5.4]], 0.35, { clip: true });
    // no further comment
    for (const s of [-1, 1]) a.line(INK, [[C + 2.4, -6.6 - s * 0.9], [C + 0.6, -6.6 + s * 0.9]], hi ? 0.45 : 0.7); a.limb('#e8803c', C + 2.8, 1.2, C + 5.4, 1, 0.5); a.limb('#e8803c', C + 2.8, 3, C + 5, 3.4, 0.5); if (hi) for (const v of [1, 3.4]) for (const d of [-1, 0, 1]) a.line('#e8803c', [[C + 5, v], [C + 6.4, v + d]], 0.35);
  } });
  def('bedrock', { like: 1, mat: { metal: '#8a8494', trim: '#4a4656', wood: '#5c4636', wrap: '#e6dcc8', dark: '#241e28', rough: 0.4, sheen: 0.1 }, fit: [14.2, 0.94, 0.54, 0], draw(a, hi) {
    shaft(a);
    // cut from the other party, layer by layer
    const S = [[-1, [[C + 3.6, 0], [C + 3.4, -5], [C + 0.6, -9.4], [C - 2, -11.4], [C - 6.4, -13.6], [C - 5, -10], [C - 7, -9.4], [C - 4, -6.4], [C - 3.6, 0]]], [1, [[C + 3.6, 0], [C + 3.6, 5], [C + 1.6, 9.4], [C + 2.2, 12], [C - 0.8, 11.4], [C - 1.6, 12.8], [C - 3.4, 9.6], [C - 3.6, 4], [C - 3.6, 0]]]];
    for (const [s, q] of S) { a.poly('metal', q, { bevel: hi ? 4 : 1 }); for (const [d, c, w] of [[1.7, '#b08a5c', 1], [-0.4, '#5a5468', 0.9], [-2.2, '#a4a0b0', 0.8]]) a.line(c, [[C + d, 0], [C + d, s * 4.4], [C + d - 2.4, s * 9], [C + d - (s < 0 ? 6 : 3), s * 13]], hi ? w : 0.9, { clip: true }); if (hi) a.line('dark', [[C + 3.6, s * 6], [C + 1.4, s * 5], [C + 0.6, s * 6.6], [C - 1.4, s * 6]], 0.35, { clip: true }); }
    a.limb('trim', C - 3, 0, C + 3.4, 0, 2.1, 2.1, { light: 0.2 }); if (hi) { for (const u of [C - 2, C + 2.2]) a.orb('#c0bccb', u, 0, 0.6, { bevel: 2 }); for (const [u, v] of [[C + 4.6, 11], [C - 0.6, 14.4]]) a.poly('metal', [[u, v], [u + 1.2, v + 0.6], [u + 0.2, v + 1.4]], { bevel: 1 }); }
    for (const u of [13, 14.6, 16.2]) a.line('wrap', [[u, -1.7], [u + 0.9, 1.7]], hi ? 1 : 0.9);
  } });

  /* ================= cleavers ================= */
  const whet = (a, u0, u1, W) => a.poly('metal', [[u0, -W - 0.4], [u1, -W - 0.4], [u1 - 1, -W + 1.8], [u0 + 0.4, -W + 1.8]], Object.assign({ light: 0.95 }, CLIP));
  def('sundayroast', { like: 2, mat: { metal: '#c4ccd6', trim: '#8a93a0', wrap: BONE, dark: '#4a3030', sheen: 0.5 }, fit: [8, 1.05, 0.82, 2.2], draw(a, hi, frame) {
    // carved from the joint, frill and all
    a.limb('wrap', -7, 0, 2.6, 0, 1.4, 1.5); if (frame !== 'swing') a.orb('wrap', -8.2, -1.3, 1.7).orb('wrap', -8.2, 1.3, 1.7); a.blob('#a85a30', [[0, -1.4], [2.6, -2.8], [5.4, -3.2], [6, 2.4], [2.6, 2.8], [0, 1.6]], { sheen: 0.8 });
    a.poly('metal', [[5, 2], [18.8, 2.4], [19.6, 1], [19.4, -7], [7, -7], [5, -3.4]], { bevel: hi ? 5 : 2 }); whet(a, 6.8, 20, 7); a.orb('dark', 17, 0, 1, FLAT); for (const v of [-2.8, -0.9, 0.9, 2.8]) a.orb('#f6f0e8', 4.4, v, 1.35, { bevel: hi ? 3 : 1 });
    // six served
    for (let i = 0; i < 6; i++) { const u = 8.4 + (i % 3) * 2.6, v = i < 3 ? -3.8 : -0.8; if (hi) a.ring('#9a3438', u, v, 0.7, 0.4); else a.poly('#9a3438', box(u - 0.5, u + 0.5, 0.5, v), FLAT); }
    a.blob('#7a3a20', [[20, -7.4], [17, -7.4], [16.6, -4.6], [15.6, -7.4], [14.4, -7.4], [14, -5.6], [13, -7.4]], { clip: true, bevel: hi ? 2 : 0, edge: false, sheen: 1 });
  } });
  def('neverwashed', { like: 0, mat: { metal: '#7f8460', trim: '#6a4c34', wrap: '#6e5a40', dark: '#2c2a1c', rough: 0.6, sheen: 0.1 }, fit: [8.2, 1.08, 0.9, 1.6], draw(a, hi) {
    grip(a, -7, 3, 1.6, 'wrap', 'dark'); a.orb('trim', -8, 0, 1.8); a.limb('trim', 2.8, -1.4, 2.8, 1.4, 1.2);
    a.poly('metal', [[4, 1.8], [18.4, 2.4], [18.8, -1], [18, -6.8], [15, -6.4], [14.2, -5.4], [12.8, -6.8], [6.6, -6.6], [5, -3], [4, -2]], { bevel: hi ? 5 : 2 });
    for (const [u, v, r, c] of [[8, -3, 1.9, '#5a4a2c'], [13.6, -1, 2.3, '#6a3a2c'], [16.6, -4.4, 1.7, '#5a4a2c'], [10.6, 0.4, 1.3, '#8a9a3c'], [11, -5.2, 1.4, '#8a9a3c'], [16.8, 0.6, 1.2, '#a8b04a']]) a.orb(c, u, v, r, { bevel: 0, edge: false, clip: true, dither: 1 });
    // it has begun to grow its own garnish
    for (const [u, v, z, c] of hi ? [[7.6, 2, 1, '#e0d4b0'], [12, 2.2, 1.35, '#c8584a'], [15.8, 2.3, 0.9, '#e0d4b0']] : [[8, 2, 1, '#e0d4b0'], [13.6, 2.2, 1.5, '#d8483e']]) { a.limb('#e8dcc0', u, v, u + 0.2, v + 2 * z, 0.6 * z, 0.5 * z); a.blob(c, [[u - 1.9 * z, v + 1.8 * z], [u - 1 * z, v + 3.4 * z], [u + 1.2 * z, v + 3.4 * z], [u + 2.1 * z, v + 1.8 * z]], { bevel: hi ? 3 : 1 }); if (hi || z > 1) a.orb('#fff0dc', u - 0.4 * z, v + 2.7 * z, hi ? 0.35 : 0.6, FLAT); }
    a.limb('#9ac04a', 10.4, -6.6, 9.4, -8.6, 0.7, 0.4); a.orb('#9ac04a', 9, -9.2, 0.8, { sheen: 1 }); if (hi) for (const [u, v] of [[20.6, -4.6], [21.4, 0.4], [16, -10]]) { a.orb(INK, u, v, 0.45, FLAT); a.line('#b8b8c8', [[u - 0.2, v - 0.9], [u + 0.2, v + 0.9]], 0.25); }
  } });
  def('housespecial', { like: 7, mat: { metal: '#6c5a90', trim: '#d8a848', wrap: '#7c2c40', dark: '#1c1024', sheen: 0.5, glow: null }, fit: [8.6, 1.06, 0.87, 2.2], draw(a, hi) {
    grip(a, -7, 3, 1.5, 'wrap', 'dark'); a.orb('trim', -8, 0, 1.8); a.limb('trim', 2.8, -1.6, 2.8, 1.6, 1.2);
    a.poly('metal', [[4, 1.8], [8, 2.8], [17, 2.4], [20.4, 0.4], [20.6, -4.6], [17.6, -7.4], [8.4, -7], [5.4, -4], [4, -2]], { bevel: hi ? 6 : 2, light: 0.1 });
    // it is smiling because it knows
    a.blob('dark', [[6.6, -4.6], [9, -7.6], [17.4, -8], [20, -4.6], [17, -4.4], [12.6, -3.6], [9, -3.8]], CLIP); for (let i = 0; i < 6; i++) { const u = 8 + i * 1.95; a.poly('#f4e8cc', [[u - 0.85, -4 + (i === 0 || i === 5 ? 0.1 : 0)], [u + 0.85, -4], [u + 0.6, -6.6], [u - 0.6, -6.6]], { bevel: hi ? 2 : 0, edge: hi }); }
    for (const u of [10.4, 15.6]) { a.poly('dark', [[u - 1.7, -0.2], [u, -1.9], [u + 1.7, -1.4], [u + 1.2, 0.6], [u - 1, 0.8]], FLAT); a.glow(u, -0.6, hi ? 0.45 : 0.6, hi ? 2.4 : 0, '#ffb04a'); }
    // parsley, so it counts as cooking
    for (const [u, v] of [[18.4, 2.6], [19.8, 1.4], [19.4, 3.6], [17.4, 4], [20.8, 2.8]]) a.orb('#6fae4a', u, v, 1.1, { light: v < 2 ? 0.3 : 0 }); a.limb('#5a8a3c', 16, 2.4, 18.4, 3, 0.4);
  } });

  /* ================= the other hand: knives ================= */
  def('otherhand', { like: 2, mat: { metal: '#cad4e2', trim: '#8a92a4', wrap: '#4c405c', dark: '#1e1826' }, fit: [5.2, 1.16, 1], draw(a, hi) {
    // look at the cards
    for (const [g, c, k] of [[-1.05, RED, 0], [1.05, '#33283c', 1], [-0.5, '#33283c', 1], [0.5, RED, 0]]) { const f = fr(2.6, 0, g); a.poly('#f6efe0', f.all(box(1, 9.4, 2.5)), { bevel: 1, dark: g > 0 ? 0.15 : 0 }); const m = f(6.4, 0); if (k) a.orb(c, m[0], m[1], 1.2, FLAT).line(c, [f(5, 0), f(7.8, 0)], 0.6, { clip: true }); else a.poly(c, f.all([[4.6, 0], [6.4, -1.4], [8.2, 0], [6.4, 1.4]]), FLAT); if (hi) a.orb(c, ...f(8.7, -1.8), 0.35, FLAT); }
    a.blade('metal', [[4, 1.5], [7, 1.1], [20, 0]]); a.limb('trim', 3.2, -1.8, 3.2, 1.8, 0.9); grip(a, -7, 2.4, 1.3, 'wrap', 'dark'); a.orb('trim', -8.2, 0, 1.6);
  } });
  def('apology', { like: 2, mat: { metal: '#d0d8e4', trim: '#c8a0b8', wrap: '#8a5a78', dark: '#3a2434' }, fit: [5, 1.18, 1], draw(a, hi) {
    a.blade('metal', [[5, 2.1], [13, 1.8], [19.8, 0]]); if (hi) a.line('trim', [[8, 0], [15, 0]], 0.5); grip(a, -7, 1, 1.35, 'wrap', 'dark'); a.orb('trim', -8.2, 0, 1.7);
    // with flowers, naturally
    for (const [u, v, x, y] of [[4, -3, 9.4, -7.4], [4, 3, 9, 7.6], [5, 0, 10.6, -4], [5, 1, 10.4, 4.4]]) a.poly('#5a9a4c', [[u, v - 0.8], [(u + x) / 2 + 0.8, (v + y) / 2 - 1.2], [x, y], [(u + x) / 2 - 0.8, (v + y) / 2 + 1.2], [u, v + 0.8]], { bevel: 1 });
    a.poly('#d8cce8', [[-0.4, -1.5], [4, -5.4], [6, -6], [5.4, -2], [6.4, 1.4], [5.4, 6], [4, 5.4], [-0.4, 1.5]], { bevel: hi ? 3 : 1, tex: hi ? cloth : null });
    for (const [u, v, c] of [[7, -4.6, '#e8587c'], [7, 4.6, '#f4ece4'], [5.6, -0.2, '#f4ece4'], [8.2, -1.8, '#f0a83c'], [8, 2, '#e8587c']]) { for (let i = 0; i < 5; i++) { const g = i * 1.257 + v; a.orb(c, u + Math.cos(g) * 1.2, v + Math.sin(g) * 1.2, 1, { bevel: hi ? 2 : 0 }); } a.orb(c === '#f0a83c' ? '#8a4a24' : '#f0c850', u, v, 0.8, FLAT); }
    a.limb('#c8405c', 0.6, -1.4, 0.6, 1.4, 0.9); a.tube('#c8405c', [[0.6, 1.4], [-1, 4], [-3.4, 4.2]], 0.8, 0.5); a.tube('#c8405c', [[0.6, -1.4], [-0.8, -4.2], [-3, -4.6]], 0.8, 0.5);
  } });

  /* ================= hooks ================= */
  def('gotaway', { like: 2, mat: { metal: '#c0c8d2', trim: '#7a8494', wood: '#8a6240', wrap: '#5f7a8a', dark: '#2a2830', sheen: 0.7 }, fit: [8.8, 1.04, 1, 2.2], draw(a, hi) {
    a.limb('metal', 1, 0, 9, 0, 1.2, 1.3); a.limb('wood', 0, -4.6, 0, 4.6, 1.6); for (const s of [-1, 1]) a.orb('trim', 0, s * 5, 1.5); if (hi) for (const v of [-3, -1.4, 1.4, 3]) a.line('wrap', [[-1.5, v], [1.5, v + 0.6]], 0.6);
    a.tube('metal', [[8, 0], [14, 2.6], [19, 1.6], [21, -3], [19, -8], [14, -9], [10.6, -7]], 1.4, 0.6); a.poly('metal', [[12.2, -8.8], [7, -5], [12, -6], [13.4, -7.4]], { light: 0.4 });
    // the float, and as much of it as came down again
    a.orb('#f2ead8', 6.8, 0, 2.7, { sheen: 0.6 }); a.poly('#d23c44', [[6.8, -3.4], [10, -3.4], [10, 3.4], [6.8, 3.4]], { clip: true, bevel: hi ? 3 : 0, edge: false, light: 0.1 });
    const B = '#efe6cc'; a.tube(B, [[11, -7.6], [7.6, -7.8], [3.6, -8.6]], 0.6, 0.5); for (const [u, l] of [[9.6, 2.2], [7.6, 2], [5.6, 1.5]]) a.line(B, [[u - 0.9, -7.9 - l], [u, -7.9], [u - 0.9, -7.9 + l]], hi ? 0.5 : 0.8); a.poly(B, [[3.8, -8.4], [0.6, -11], [1.6, -8.8], [0.2, -6.6]], { bevel: 1 }); a.blob(B, [[10.8, -9.6], [13.8, -9], [14, -7], [10.8, -5.8]], { light: 0.1 }); a.orb(INK, 12.2, -8, 0.6, FLAT);
  } });
  def('coatrack', { like: 5, mat: { metal: '#dca848', trim: '#f0ece0', wood: '#7a4a34', wrap: '#3f5a86', dark: '#33201c', sheen: 0.8 }, fit: [9.4, 1, 1, 0.6], draw(a, hi) {
    a.limb('wood', 0, -4.4, 0, 4.4, 1.6); for (const s of [-1, 1]) a.orb('trim', 0, s * 4.8, 1.5); a.limb('wood', 1, 0, 19, 0, 1.6, 1.3); if (hi) for (const u of [3.4, 9.6, 15.4]) a.limb('metal', u, -1.3, u, 1.3, 0.6);
    // eleven, if you count the ones on the other side
    const hook = (u, s, z) => { a.tube('metal', [[u, s], [u - 1.4 * z, s * (1 + 2.6 * z)], [u + 0.8 * z, s * (1 + 4.8 * z)], [u + 3.4 * z, s * (1 + 4.6 * z)]], 0.95, 0.7); a.orb('trim', u + 3.8 * z, s * (1 + 4.6 * z), 1.2, { sheen: 0.8 }); }; for (const s of [-1, 1]) hook(9.4, s, 1.1); if (hi) for (const s of [-1, 1]) hook(4.8, s, 0.6);
    a.tube('metal', [[18, 0], [22, 1.6], [24, -1.6], [22.4, -5.6], [18.4, -6.4], [16, -4.6]], 1.5, 0.6); a.poly('metal', [[17.6, -7], [13.8, -4], [17, -4.4]], { light: 0.3 });
    // a scarf nobody came back for
    a.tube('wrap', [[12.4, 6.6], [8, 8], [2.4, 8]], 1.3, 1.3, { tex: hi ? cloth : null }); a.line('#e8dcc0', [[4.4, 6.6], [4.4, 9.4]], hi ? 0.8 : 1, { clip: true }); if (hi) for (const v of [7, 8, 9]) a.line('wrap', [[1.4, v], [0, v]], 0.35);
  } });

  /* ================= shields ================= */
  const slab = [[13, 30], [14, 12], [32, 9], [84, 11], [102, 14], [104, 32], [102, 100], [100, 119], [84, 121], [32, 120], [13, 117], [11, 100]];      // a door, a table: square at the corners
  def('frontdoor', { like: 3, mat: { metal: '#2f7a66', trim: '#dca848' }, icon(p) {
    p.with({ rot: -0.05, ox: 16, oy: 16 }, () => {
      const D = '#2f8a74', o = { bevel: 1, sheen: 0.4 }; for (const y of [6.4, 22]) { p.poly([[4, y], [8, y - 0.6], [8, y + 2.6], [4, y + 2]], '#b0b6c0', { bevel: 1 }); p.px(5, y + 0.4, INK, 1, 1); }
      p.rect(7, 3, 18, 26, D, H({ bevel: 2, sheen: 0.2 })); for (const x of [9.4, 17]) { p.rect(x, 9.6, 5.6, 5.4, K.mix(D, '#140b16', 0.4), FLAT); p.rect(x + 1, 10.6, 4.6, 4.4, K.mix(D, '#fff0d0', 0.14), FLAT); p.rect(x, 21.4, 5.6, 5.4, K.mix(D, '#140b16', 0.4), FLAT); p.rect(x + 1, 22.4, 4.6, 4.4, K.mix(D, '#fff0d0', 0.14), FLAT); }
      // number seven. There is post
      p.rect(14.4, 4.4, 4, 4.2, GOLD, o); p.px(15, 5, INK, 3, 1); p.px(17, 6, INK, 1, 1); p.px(16, 7, INK, 1, 1); p.rect(11, 16.6, 10, 3.2, GOLD, H({ bevel: 1, sheen: 0.8 })); p.rect(12.4, 17.6, 7, 1.2, INK, FLAT); p.poly([[13, 18], [18.6, 17.6], [19, 21], [13.4, 21.4]], '#f4ecd8', FLAT); p.px(17, 19, RED, 1, 1); p.ellipse(22.6, 18.4, 1.5, 1.5, GOLD, H({ bevel: 1, sheen: 1 }));
    });
  }, held: { metal: '#3f9a80', trim: '#a8895a', face: '#2c6a5a', out: slab, back(p) {
    for (const [x, y, w, h] of [[22, 20, 30, 16], [62, 20, 30, 16], [66, 98, 26, 16]]) { p.rect(x, y, w, h, '#1d4a40', { bevel: 1 }); p.rect(x + 3, y + 3, w - 3, h - 3, '#3a806c', { bevel: 2 }); }
    p.line([[96, 24], [90, 34], [98, 40], [94, 48]], 2.4, '#d8dce4'); p.rect(92, 16, 8, 9, GOLD, H()); p.rect(76, 70, 24, 11, GOLD, H()); p.rect(79, 73, 18, 4, INK, FLAT); p.poly([[80, 74], [95, 73], [97, 88], [82, 90]], '#f4ecd8', { bevel: 1 }); p.line([[80, 75], [89, 82], [96, 74]], 1, '#b8a890', { clip: true });
  } } });
  def('hedgewall', { like: 1, mat: { metal: '#8a6444', trim: '#5c4030' }, icon(p) {
    const ring = (n, r0, r1, c, w, off, o) => { for (let i = 0; i < n; i++) { const g = i / n * 2 * PI + off, x = Math.cos(g), y = Math.sin(g); p.poly([[16 + x * r0 - y * w, 16 + y * r0 + x * w], [16 + x * r1, 16 + y * r1], [16 + x * r0 + y * w, 16 + y * r0 - x * w]], c, Object.assign({ bevel: 1, edge: false, light: (-x - y) * 0.35 }, o)); } };
    ring(18, 7, 13.4, '#d8bc8c', 1.7, 0.1); p.ellipse(16, 16, 9.4, 9.4, '#6e4a34', { bevel: 5 }); ring(13, 5.4, 10.6, '#c8a676', 1.4, 0.3); ring(9, 2.4, 7, '#e4cca0', 1.4, 0);
    // the hedgehog
    p.blob([[16, 15], [20.4, 17], [21, 21], [18.4, 24.6], [16, 26], [13.6, 24.6], [11, 21], [11.6, 17]], '#e8cfa4', { bevel: 3 }); p.line([[12, 18.4], [14.6, 19.8]], 1, '#5a3a28'); p.line([[20, 18.4], [17.4, 19.8]], 1, '#5a3a28'); p.px(13, 20, INK, 2, 2); p.px(18, 20, INK, 2, 2); p.px(13, 20, '#ffffff', 1, 1); p.px(18, 20, '#ffffff', 1, 1); p.ellipse(16, 24, 1.7, 1.3, INK, FLAT);
  }, held: { metal: '#8a6444', trim: '#c8a070', face: '#6e4a34', out: [[24, 34], [58, 22], [92, 34], [102, 66], [92, 100], [58, 112], [26, 100], [14, 66]], back(p) {
    for (let i = 0; i < 26; i++) { const g = i / 26 * 2 * PI, x = Math.cos(g), y = Math.sin(g), a = [58 + x * 41, 67 + y * 42], r = i % 2 ? 57 : 51; p.poly([[a[0] - y * 4.4, a[1] + x * 4.4], [58 + x * r, 67 + y * r * 0.98], [a[0] + y * 4.4, a[1] - x * 4.4]], i % 2 ? '#d8bc8c' : '#b08c5c', { bevel: 2, light: (-x - y) * 0.25 }); }
  } } });
  def('tabletop', { like: 1, mat: { metal: '#a87448', trim: '#7a4e30' }, icon(p) {
    p.with({ rot: 0.07, ox: 16, oy: 16 }, () => {
      const W = '#a87448'; for (const x of [6.6, 22.4]) p.poly([[x, 24], [x + 3.4, 24], [x + 2.8, 29.4], [x + 0.8, 29.4]], '#7a4e30', { bevel: 1 }); for (const y of [7, 19]) p.poly([[25, y], [29, y + 0.6], [29, y + 2.4], [25, y + 3.4]], '#7a4e30', { bevel: 1 });
      p.rect(4, 4, 22, 21, W, H({ bevel: 2, sheen: 0.2 })); p.rect(6, 6, 18, 17, '#f2e8d8', FLAT); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2 === 0) p.px(6 + i * 3, 6 + j * 3, i % 2 ? '#e08078' : '#c8404a', 3, Math.min(3, 23 - 6 - j * 3 || 3));
      // laid for one, and he is holding on
      p.ellipse(15, 14.4, 5.6, 5.4, '#dfe6ee', H({ bevel: 2 })); p.ellipse(15, 14.4, 3.4, 3.2, '#b4c0d0', FLAT); p.ellipse(15.4, 14.8, 2.6, 2.4, '#eef2f6', FLAT); p.poly([[13, 13], [17, 13.4], [16.6, 16.2], [13.6, 16]], '#8a4a28', { bevel: 1 });
      p.line([[22.6, 7], [22, 20]], 1.2, '#7e8898'); p.rect(21.4, 7, 1.8, 6, '#c8d2de', FLAT); p.line([[7.4, 12], [7.6, 21]], 1.2, '#7e8898'); p.rect(6.4, 8, 3, 4, '#aab4c2', FLAT); p.px(7, 8, '#7e3a40', 1, 2);
    });
  }, held: { metal: '#a87448', trim: '#6a4228', face: '#8a5c3a', out: slab, back(p) {
    p.rect(22, 20, 72, 6, '#6a4228', { bevel: 2 }); p.rect(20, 106, 74, 6, '#6a4228', { bevel: 2 });
    // the legs come this way
    for (const [x, y, dx, dy] of [[24, 25, -8, -8], [92, 25, 10, -9], [92, 106, 12, 8]]) { p.poly([[x - 5, y - 5], [x + 5, y - 5], [x + 5, y + 5], [x - 5, y + 5]], '#5a3822', { bevel: 1 }); p.limb(x, y, x + dx, y + dy, 4.4, 6.4, '#b8804e', { bevel: 5 }); p.ellipse(x + dx, y + dy, 5, 5, '#d09c68', { bevel: 1 }); }
    p.poly([[84, 118], [103, 112], [107, 122], [98, 123]], '#e8dcd0', { bevel: 1 }); p.poly([[92, 115], [98, 113], [101, 121], [96, 122]], '#c8404a', FLAT);
  } } });

  /* ================= lanterns ================= */
  def('gravelight', { like: 1, mat: { metal: '#8b9a8c', trim: '#6a7a6c', flame: '#8af06a', rough: 0.2 }, icon(p) {
    const S = '#8b9a8c', L = '#8af06a'; p.part('#aab8a8', g => { g.lineWidth = 1.8; g.arc(16, 6, 3.4, PI, 0); g.stroke(); return 'stroked'; }, H({ bevel: 1 }));
    // somebody went to some trouble over the roof
    p.poly([[16, 5], [25.6, 13], [6.4, 13]], S, H({ bevel: 2 })); p.rect(15.2, 6.6, 1.8, 5, '#e4ecd8', FLAT); p.rect(13.4, 8, 5.4, 1.6, '#e4ecd8', FLAT); p.rect(7.6, 13, 17, 13, '#122418', FLAT);
    p.glow(16, 19, 0.5, L, 10); p.poly([[11.6, 26], [11.6, 20.4], [13, 18], [16, 17], [19, 18], [20.4, 20.4], [20.4, 26]], '#5c7060', H({ bevel: 1, light: 0.4 })); p.line([[14, 21.4], [18, 21.4]], 1, '#26382c'); p.line([[14, 23.4], [17, 23.4]], 1, '#26382c');
    p.glowPath(L, g => { g.moveTo(16.4, 10.8); g.quadraticCurveTo(20, 15.4, 17.8, 18); g.lineTo(14.4, 18); g.quadraticCurveTo(12, 15.4, 16.4, 10.8); }); p.glowPath('#eaffd8', g => g.ellipse(16.1, 16.4, 1, 1.6, 0, 0, 7)); p.rect(15.2, 6.6, 1.8, 5, '#e4ecd8', FLAT);
    for (const x of [6.8, 22.4]) p.rect(x, 13, 3, 13, S, H({ bevel: 1 })); p.poly([[5.6, 25.4], [26.4, 25.4], [28, 29], [4, 29]], S, H({ bevel: 2 })); p.px(8, 26, '#5f9a4c', 3, 1); p.px(20, 27, '#5f9a4c', 4, 1); p.px(7, 27, '#5f9a4c', 1, 1);
  }, held: { iron: '#6d7a70', lid: '#8b9a8c', bail: '#9aa89c', edge: '#c8d4c4', light: '#8af06a', inside(p, x, y) {
    p.poly([[x - 9, 94], [x - 9, 83], [x - 6, 78.6], [x, 77], [x + 6, 78.6], [x + 9, 83], [x + 9, 94]], '#5c7060', { bevel: 3, light: 0.3 }); p.line([[x - 5, 84], [x + 5, 84]], 1.2, '#26382c'); p.line([[x - 5, 87.4], [x + 3, 87.4]], 1.2, '#26382c'); p.line([[x - 5, 90.6], [x + 4, 90.6]], 1.2, '#26382c');
  } } });
  def('lightout', { like: 1, mat: { metal: '#79809a', trim: '#565c74', flame: '#2a3044' }, icon(p) {
    const S = '#79809a'; p.part('#9aa2ba', g => { g.lineWidth = 1.8; g.arc(16, 7, 4, PI, 0); g.stroke(); return 'stroked'; }, H({ bevel: 1 })); p.poly([[13, 5], [19, 5], [25, 11], [7, 11]], S, H()); p.rect(8, 11, 16, 15, '#232a40', FLAT); p.poly([[10.4, 11], [14.4, 11], [10.4, 19]], '#46506e', FLAT); p.poly([[21.6, 17], [21.6, 23], [18.6, 25.6]], '#36405c', FLAT);
    // it was like this when he found it
    p.rect(13.6, 20, 5, 6, '#d8ccb0', H({ bevel: 1 })); p.rect(13, 21, 1.6, 3.4, '#d8ccb0', FLAT); p.line([[16, 20], [16.4, 18]], 1, INK); 
    for (const x of [8, 22]) p.rect(x, 11, 2.4, 15, S, H({ bevel: 1 })); p.poly([[7, 25], [25, 25], [27, 29.4], [5, 29.4]], S, H()); p.line([[10.4, 24], [12, 21.4], [11, 19.6]], 1, '#dfe6f4'); p.line([[12, 21.4], [13, 21]], 1, '#dfe6f4');
    // and somebody has moved in
    p.line([[22, 14.6], [18.8, 11.4]], 0.8, '#7e88a6'); p.px(21, 11, '#7e88a6', 1, 3); p.px(19, 12, '#7e88a6', 2, 1); for (const [x, y, w, c] of [[16, 17, 1, '#c0c8de'], [15, 16, 2, '#c0c8de'], [15, 15, 1, '#a4adc8'], [15, 14, 2, '#a4adc8'], [16, 13, 2, '#8089a8'], [17, 12, 1, '#8089a8']]) p.glowPath(c, g => g.rect(x, y, w, 1));
  }, held: { iron: '#626a84', lid: '#79809a', bail: '#9aa2ba', edge: '#b8c0d8', light: '#3c4564', inside(p, x, y) {
    p.rect(x - 6, 80, 12, 14, '#d8ccb0', { bevel: 3 }); p.limb(x - 6, 82, x - 6, 89, 1.8, 2, '#d8ccb0', { bevel: 2 }); p.limb(x + 5, 82, x + 5.4, 86, 1.6, 1.8, '#d8ccb0', { bevel: 2 }); p.line([[x, 80], [x + 1, 75]], 1.4, INK); p.line([[40, 92], [44, 85], [41, 80]], 1, '#aab4d0', { clip: true });
  } } });

  /* ================= books ================= */
  /* closed, a little turned, as the ordinary ones. draw: on the cover, straight, middle at 15.4, 15 */
  const book = (p, cover, o) => {
    p.poly([[7, 5], [23.4, 2.6], [27, 25.6], [11, 29]], o.pages || '#efe3cf', { bevel: 1, tex: (x, y) => (y % 2 ? 0.3 : -0.4) }); p.poly([[4, 5.4], [21, 3], [24, 25], [7, 28]], cover, { bevel: 3, tex: o.tex || null }); p.poly([[4, 5.4], [7.4, 4.9], [10.4, 27.4], [7, 28]], cover, { bevel: 1, dark: 0.7, edge: false });
    p.with({ rot: -0.15, ox: 14.6, oy: 15 }, () => o.draw(p));
  };
  def('debtbook', { like: 5, mat: { metal: '#e0ae4e', trim: '#f0d080' }, icon(p) {
    book(p, '#2f6a50', { draw() {
      const x = 15.4, y = 15; p.mirror(x, () => { p.poly([[20.4, 5], [23.6, 5], [23.6, 9]], GOLD, FLAT); p.poly([[20.4, 26], [23.6, 26], [23.6, 22]], GOLD, FLAT); });
      p.rect(x - 5, 7.4, 10, 2, GOLD, H({ bevel: 1, sheen: 1 })); p.rect(x - 5, 20.8, 10, 2, GOLD, H({ bevel: 1, sheen: 1 })); p.poly([[x - 3.8, 9.4], [x + 3.8, 9.4], [x + 0.7, y + 0.2], [x + 3.8, 20.8], [x - 3.8, 20.8], [x - 0.7, y + 0.2]], '#cfe6e4', FLAT); p.poly([[x - 1.6, 12.4], [x + 1.8, 12.4], [x + 0.4, 15], [x - 0.4, 15]], '#e8b860', FLAT); p.poly([[x - 3.8, 20.8], [x, 16.8], [x + 3.8, 20.8]], '#e8b860', FLAT); p.line([[x, 14.6], [x, 18]], 1, '#e8b860');
    } });
    // it does not open until you sign
    for (const [x, y] of [[22.6, 14.6], [24.6, 15.2], [26, 16.6]]) p.ellipse(x, y, 1.2, 1.2, '#c8d0dc', H({ bevel: 1 })); p.rect(23.4, 17.4, 5, 5, '#aab2c0', H({ bevel: 1, sheen: 0.8 })); p.px(25, 19, INK, 2, 2);
  }, held: { cover: '#2f6a50', ink: '#ffc85a' } });
  def('bloodpsalm', { like: 2, mat: { metal: '#a83040', trim: '#e0606a' }, icon(p) {
    const R = '#d02c40'; book(p, '#dccbb0', { pages: '#e88a86', tex: (x, y) => n1(x, y) * 0.35, draw() {
      const x = 15.4; p.mirror(x, () => { p.poly([[20.6, 5], [23.6, 5], [23.6, 8.6]], '#7a2434', FLAT); p.poly([[20.6, 26], [23.6, 26], [23.6, 22.4]], '#7a2434', FLAT); });
      // staves, and what they are written in
      for (const y of [9, 12, 15, 18, 21]) p.line([[x - 6, y], [x + 6, y]], 0.9, '#b48c78'); p.rect(x - 3, 8, 1.6, 11, R, FLAT); p.rect(x + 3, 8, 1.6, 9.6, R, FLAT); p.rect(x - 3, 8, 7.6, 2.4, R, FLAT); p.ellipse(x - 3.8, 19, 2.6, 2, R, H({ bevel: 1, sheen: 1 })); p.ellipse(x + 2.4, 17.6, 2.6, 2, R, H({ bevel: 1, sheen: 1 })); p.limb(x - 4.4, 20, x - 4.4, 23.4, 0.7, 0.9, R, FLAT);
    } });
    for (const [x, y, l] of [[13, 27.8, 1], [18, 26.8, 2.2], [22.6, 25.8, 1.4], [25.6, 25, 3]]) { p.limb(x, y, x, y + l, 0.8, 1, R, H({ bevel: 1, sheen: 1 })); } p.glow(16, 16, 0.01, '#ff4a5a', 10);
  }, held: { cover: '#c8b498', ink: '#ff3a50' } });
  def('feedingeight', { like: 4, mat: { metal: '#c8a878', trim: '#a87848' }, icon(p) {
    book(p, '#c8504a', { draw() {
      const x = 15.4; for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if ((i + j) % 2) p.px(x - 6.6 + i * 3, 4.6 + j * 3.2, '#e89a88', 3, 3);
      // the list, as it stands
      p.poly([[x - 5.4, 6.4], [x + 6, 6.4], [x + 6, 23.6], [x + 4, 24.6], [x - 5.4, 23.6]], '#f6eedc', { bevel: 1 }); for (let i = 0; i < 8; i++) { const X = x - 4 + (i >> 2) * 5.2, y = 8 + (i & 3) * 4; p.rect(X, y, 3.8, 1.6, i < 2 ? '#a89890' : '#4a3a48', FLAT); if (i < 2) p.line([[X - 1, y + 2], [X + 4.6, y - 0.6]], 1.2, RED); }
    } });
    p.with({ x: 24.6, y: 20, rot: 0.22 }, () => { p.ellipse(0, -7, 2.3, 3, '#d8b080', H({ bevel: 1 })); p.ellipse(0, -7, 1, 1.6, '#a87c50', FLAT); p.limb(0, -4, 0, 6.4, 0.9, 1.1, '#c89a68', H({ bevel: 1 })); });
  }, held: { cover: '#c8504a', ink: '#ffb27a' } });

  /* ================= colleagues ================= */
  const skull = (p, hi, c, o) => {      // the ordinary one, without the jaw: that is where they differ
    o = o || {}; const b = k => ({ bevel: hi ? k * 1.7 : k, edge: hi }); p.blob([[0, -13], [9, -11.4], [12.4, -4], [10.6, 2.4], [7.6, 5], [-7.6, 5], [-10.6, 2.4], [-12.4, -4], [-9, -11.4]], c, b(7)); p.poly([[-6.6, 3], [6.6, 3], [6, 8.6], [-6, 8.6]], c, b(3));
    for (const s of [-1, 1]) p.ellipse(s * 5.1, -0.8, o.eye || 3.5, (o.eye || 3.5) * 1.08, '#1d1219', { bevel: 1, edge: false }); p.poly([[0, 2], [1.8, 5.4], [-1.8, 5.4]], '#1d1219', FLAT);
  }, bv = (hi, k, x) => Object.assign({ bevel: hi ? k * 1.7 : k, edge: hi }, x);
  def('goodlistener', { like: 2, object(p, hi) {
    const c = '#e6d8b4', L = '#f4ecdc'; p.poly([[-6.4, 8], [6.4, 8], [5, 13], [-5, 13]], c, bv(hi, 3, { dark: 0.1 })); skull(p, hi, c); for (const x of [-4, -1.4, 1.4, 4]) p.line([[x, 6.8], [x, 10]], hi ? 1.3 : 1, '#3a2a30');
    // tied up, so that he lets you finish
    p.mirror(0, () => p.tube([[0.6, -13], [6.6, -10], [10.4, -3], [9, 5], [5, 12.4], [0, 14]], hi ? 1.8 : 1.6, hi ? 1.9 : 1.6, L, bv(hi, 1.6, { tex: hi ? cloth : null }))); for (const s of [-1, 1]) { p.poly([[0, -13.4], [s * 5.4, -18], [s * 6.4, -13.6]], L, bv(hi, 1.6, { light: s < 0 ? 0.1 : -0.15 })); } p.ellipse(0, -13.6, 1.8, 1.7, L, bv(hi, 1.4)); if (!hi) for (const x of [-3, 0, 3]) p.line([[x, 7], [x, 9.6]], 1, '#3a2a30');
    // and hears every word
    p.poly([[8.6, -1.4], [12, -4.4], [15.4, -10.6], [18, -8.4], [15.8, -3], [11, 1.6]], '#d8a040', bv(hi, 2.4, { sheen: 0.8 })); p.with({ x: 16.8, y: -9.4, rot: 0.7 }, () => { p.ellipse(0, 0, 3.6, 1.7, '#f0c868', bv(hi, 1, { sheen: 0.8 })); p.ellipse(0, -0.2, 2.4, 0.9, '#3a2018', FLAT); });
    for (const s of [-1, 1]) p.glow(s * 5, -0.4, 1.5, '#8ad8ff', hi ? 6 : 0);
  }, icon(p) { p.with({ x: 14, y: 17.4, sx: 0.8, sy: 0.8 }, () => MD.Named.of('goodlistener').object(p, false)); } });
  def('secondopinion', { like: 2, object(p, hi) {
    const c = '#d6dcc8'; p.poly([[-6.4, 7], [6.4, 7], [5, 13.4], [-5, 13.4]], '#1d1219', FLAT); p.part(c, g => { g.moveTo(-7.6, 5); g.lineTo(-6, 5); g.lineTo(-4.8, 11.4); g.lineTo(4.8, 11.4); g.lineTo(6, 5); g.lineTo(7.6, 5); g.lineTo(6, 14.6); g.lineTo(-6, 14.6); g.closePath(); }, bv(hi, 2)); skull(p, hi, c, { eye: 4.1 }); for (const x of [-4, -1.4, 1.4, 4]) p.line([[x, 7], [x, 9]], hi ? 1.3 : 1, '#3a2a30'); for (const x of [-3.2, 0, 3.2]) p.rect(x - 1, 9.8, 2, 2.2, '#f2ecd8', bv(hi, 0));
    // the doctor is in, and would rather not be
    p.part('#8a3a44', g => { g.moveTo(-11.8, -7.4); g.quadraticCurveTo(0, -11.4, 11.8, -7.4); g.lineTo(11, -4.6); g.quadraticCurveTo(0, -8.6, -11, -4.6); g.closePath(); }, bv(hi, 1.4)); p.ellipse(0, -10.6, 5.4, 5.4, '#9aa6b8', bv(hi, 1.4, { sheen: 0.8 })); p.ellipse(0, -10.6, 4, 4, '#dfe9f4', bv(hi, 1.4, { sheen: 1 })); p.ellipse(0, -10.6, 1.3, 1.3, '#26202e', FLAT); p.line([[-2.8, -12.4], [-1, -13.4]], 1, '#ffffff');
    for (const s of [-1, 1]) p.glow(s * 5.1, -0.6, 1.1, '#ffb04a', hi ? 5 : 0); 
  }, icon(p) { p.with({ x: 16, y: 16.4, sx: 0.86, sy: 0.82 }, () => MD.Named.of('secondopinion').object(p, false)); } });

  /* ================= saints ================= */
  def('lostcause', { like: 2, object(p, hi) {
    const W = '#e8e0d4', B = '#5a86b8', d = '#4a4458'; p.with({ x: 1.4, y: 0.4, rot: 0.24 }, () => { p.part(GOLD, g => { g.lineWidth = 2; g.arc(0, -12, 7, -3.4, 0.5); g.stroke(); return 'stroked'; }, bv(hi, 1.2, { sheen: 0.8 })); });
    p.poly([[-9, 15], [9, 15], [9, 12], [-9, 12]], '#a89c90', bv(hi, 2)); p.blob([[0, -8], [6, -5], [6.6, 3], [7.6, 13], [-7.6, 13], [-6.6, 3], [-6, -5]], B, bv(hi, 5)); p.poly([[-2.4, -5], [2.4, -5], [3.4, 13], [-3.4, 13]], W, bv(hi, 2)); for (const x of [-1.2, 1.2]) p.line([[x, 3], [x * 1.4, 12]], hi ? 1.2 : 1, '#b8aeb0');
    p.blob([[0, -18], [4.6, -15.4], [5, -9.4], [3, -5.6], [-3, -5.6], [-5, -9.4], [-4.6, -15.4]], B, bv(hi, 4, { light: 0.15 })); p.ellipse(0, -10.6, 3.2, 4, '#f0dcc8', bv(hi, 2, { edge: false })); p.line([[-2.2, -11.6], [-0.8, -11]], 1, d); p.line([[0.8, -11], [2.2, -11.6]], 1, d); if (hi) p.line([[-1.2, -8], [0, -8.6], [1.2, -8]], 1, d);
    // one arm short, and still at it
    p.ellipse(-5.6, -2.4, 1.9, 2.2, '#f2ece4', bv(hi, 1)); p.limb(5.4, -2.4, 9, -4.6, 2, 1.6, B, bv(hi, 2, { light: 0.1 })); p.limb(9.6, 6, 10.4, -15.4, 0.8, 0.8, '#a87c50', bv(hi, 1)); p.blob([[10.6, -16], [14, -17], [17, -15.4], [17.4, -9], [14, -10], [10.6, -8.4]], '#fbf6ec', bv(hi, 2, { tex: hi ? cloth : null })); p.ellipse(9.8, -4.8, 1.6, 1.6, '#f0dcc8', bv(hi, 1)); p.line([[-4, 5], [-2.6, 8], [-4.4, 11]], hi ? 1.2 : 1, '#2f4a6c'); if (hi) p.line([[3.6, -17], [2, -14]], 1.2, '#2f4a6c');
    for (const [x, h] of [[-11.4, 5], [-8, 3.4]]) { p.rect(x - 1.3, 15 - h, 2.6, h, '#f4e4bc', bv(hi, 1)); p.glow(x, 13.4 - h, 0.9, '#ffbe5a', hi ? 5 : 3); }
  }, icon(p) { p.with({ x: 13.4, y: 17.2, sx: 0.8, sy: 0.8 }, () => MD.Named.of('lostcause').object(p, false)); } });
  def('smallgod', { like: 5, object(p, hi) {
    const S = '#8d8798', G = '#f0c050', d = '#5a3a1c';
    // the pedestal was ordered from the prophecy
    p.poly([[-10, 15], [10, 15], [10, 11.6], [-10, 11.6]], S, bv(hi, 2)); p.poly([[-7, 11.6], [7, 11.6], [7, 0.4], [-7, 0.4]], S, bv(hi, 3, { tex: hi ? cloth : null, dark: 0.1 })); p.poly([[-9.4, 1], [9.4, 1], [9.4, -2.6], [-9.4, -2.6]], S, bv(hi, 2, { light: 0.2 })); p.rect(-3.6, 4, 7.2, 4.6, '#c8a050', bv(hi, 1)); for (const x of [-5.6, 5.6]) p.line([[x, 2], [x, 11]], 1, '#5c566c');
    p.glow(0, -7, 0.01, '#ffe08a', hi ? 13 : 12); for (let i = 0; i < 7; i++) { const g = PI + (i + 0.0) / 6 * PI, x = Math.cos(g), y = Math.sin(g); p.glowPath('#ffe9a0', c => { c.lineWidth = hi ? 0.7 : 1; c.moveTo(x * 7.4, -7 + y * 7.4); const l = hi ? (i % 2 ? 9.4 : 10.8) : 8.4; c.lineTo(x * l, -7 + y * l); c.stroke(); return 'stroked'; }); }
    p.blob([[-4, -2.4], [-4.4, -4.6], [-2, -6.4], [2, -6.4], [4.4, -4.6], [4, -2.4]], G, bv(hi, 2, { sheen: 0.8 })); p.ellipse(0, -8.4, 3.2, 3, G, bv(hi, 2, { sheen: 0.8, light: 0.1 })); p.poly([[-2, -10.8], [0, -13.4], [2, -10.8]], G, bv(hi, 1, { light: 0.3 })); for (const s of [-1, 1]) p.ellipse(s * 3.4, -8.2, 0.9, 1.4, G, bv(hi, 0.6)); p.rect(-1.9, -9, 1.2, 1.4, d, FLAT); p.rect(0.8, -9, 1.2, 1.4, d, FLAT); if (hi) p.line([[-0.8, -6.6], [0.8, -6.6]], 0.8, d); p.limb(3.4, -4.8, 5, -8, 0.9, 0.7, G, bv(hi, 1)); p.limb(-3.4, -4.6, -2, -3.4, 0.9, 0.8, G, bv(hi, 1));
  }, icon(p) { p.with({ x: 16, y: 15.4, sx: 0.92, sy: 0.9 }, () => MD.Named.of('smallgod').object(p, false)); } });
})(typeof window !== 'undefined' ? window : globalThis);
