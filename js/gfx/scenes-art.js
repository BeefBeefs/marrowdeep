/* Marrowdeep, what the crowds are caught with (js/scenes.js): furniture that stands on the floor, and what they wear or hold. Same contract as props.js, which it extends in place, as errand-props.js does.
   Ids: scene_table, scene_coffin, ... never more than 48 pixels wide. Things on the floor have their feet on the bottom row; worn ones (hat, paper hat, fan, sheet) fill their canvas and are held up by whoever draws them.
   In the hand unless MD.Worn (read by the renderer) says otherwise: [to the side in widths of his, its lower edge in heights of his, size]. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, Old = MD.Props; if (!K || !Old) return;
  const n1 = K.noise(41), n2 = K.noise(67), rough = (x, y) => n1(x, y) * 0.7, woodV = (x, y) => n2(x, y >> 3) * 0.7, woodH = (x, y) => n2(x >> 3, y) * 0.7, cloth = (x, y) => n1(x >> 1, y >> 1) * 0.3;
  const INK = '#1c0f1c', BONE = '#ece0c4', OLD = '#cbb892', IRON = '#74727e', WOOD = '#9a6640', PALE = '#c79c62', PAPER = '#f2e8cc', RED = '#c23a34', TALLOW = '#ecdfb8', GOLD = '#e0b450', FLAME = '#ffb24a', FELT = '#5b4a5e', SOIL = '#5a4036';
  const FLAT = { bevel: 0, edge: false, dither: 0 }, ON = { bevel: 0, edge: false, dither: 0, clip: true }, dark = (c, t) => K.mix(c, '#140b16', t), DEFS = {};
  const def = (id, w, h, scale, draw, o) => { DEFS[id] = Object.assign({ w, h, scale, draw, n: 1, lift: 0 }, o); };
  const lines = (p, c, w, list, o) => p.part(c, g => { g.lineWidth = w; for (const l of list) l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); return 'stroked'; }, o || ON);
  /* a small face, about a dozen pixels wide at s = 1. shut: his eyes are, for as long as it lasts */
  const skull = (p, x, y, s, o) => p.with({ x, y, sx: s, sy: s, rot: (o && o.rot) || 0 }, () => {
    p.blob([[0, -6], [4.6, -4.6], [6, -0.6], [4.4, 2.6], [3, 5.4], [-3, 5.4], [-4.4, 2.6], [-6, -0.6], [-4.6, -4.6]], BONE, { bevel: 3 });
    if (o && o.shut) lines(p, INK, 1.2, [[[-4, 0], [-1.2, 0.6]], [[1.2, 0.6], [4, 0]]], FLAT); else { p.ellipse(-2.4, 0, 1.7, 1.8, INK, FLAT); p.ellipse(2.4, 0, 1.7, 1.8, INK, FLAT); } p.rect(-0.6, 2.2, 1.2, 1.4, INK, FLAT);
  });
  /* a candle with a flame in three pictures, or put out */
  function candle(p, x, y, h, lit, f) {
    p.poly([[x - 1.8, y], [x - 1.6, y - h], [x + 1.6, y - h], [x + 1.8, y]], TALLOW, { bevel: 2 }); p.rect(x - 0.5, y - h - 2, 1.2, 2, INK, FLAT);
    if (!lit) { lines(p, '#8b8088', 1, [[[x, y - h - 3], [x + 1.5, y - h - 5], [x, y - h - 7]]], FLAT); return; }
    const t = [7, 8.4, 7.6][f || 0], s = [0, 1, -0.9][f || 0], tongue = (w, k, c) => p.glowPath(c, g => { g.moveTo(x - w * 0.4, y - h); g.quadraticCurveTo(x - w, y - h - k * 0.4, x + s, y - h - k); g.quadraticCurveTo(x + w, y - h - k * 0.4, x + w * 0.4, y - h); }); p.glow(x, y - h - 3, 0.5, FLAME, Math.min(10, x, y - h - 3)); tongue(2.7, t, FLAME); tongue(1.5, t * 0.55, '#fff2c0');
  }

  /* ---------- things on the floor ---------- */
  def('table', 48, 38, 0.52, (p, f) => {
    for (const [x, y] of [[8, 36], [40, 36], [13, 32], [35, 32]]) p.limb(x, 24, x, y, 1.9, 1.5, WOOD, { bevel: 1, tex: woodV }); p.ellipse(24, 24, 23, 7, dark(WOOD, 0.35), { bevel: 2 }); p.ellipse(24, 22, 23, 7, PALE, { bevel: 2, tex: woodH });
    for (const [x, y, c] of [[9, 21, '#a8503c'], [39, 21, '#7c8a4a'], [31, 25.4, '#a8503c'], [16, 25.4, '#7c8a4a']]) { p.poly([[x - 5, y - 2], [x + 5, y - 2], [x + 3, y + 2], [x - 3, y + 2]], BONE, { bevel: 1 }); p.ellipse(x, y - 2, 5, 1.7, BONE, FLAT); p.ellipse(x, y - 2, 3.6, 1, c, FLAT); }
    candle(p, 24, 21, 8, 1, f);
  }, { n: 3 });
  def('crate', 48, 36, 0.48, p => {
    p.rect(8, 14, 32, 21, WOOD, { bevel: 2, tex: woodH }); for (const y of [15, 22, 29]) p.rect(8, y, 32, 1.4, INK, ON); for (const x of [8, 35]) p.rect(x, 14, 5, 21, PALE, { bevel: 1, tex: woodV }); p.poly([[8, 14], [40, 14], [44, 8], [4, 8]], PALE, { bevel: 1, tex: woodH });
    for (const [x, y, r, red] of [[8.6, 9.4, -0.3, 1], [15, 8.4, 0.15, 0], [21.4, 9, -0.1, 1], [27.6, 8.2, 0.2, 0], [33.4, 9.4, -0.15, 1]]) p.with({ x, y, rot: r }, () => { p.rect(-3, -4.4, 6, 8.4, dark(PALE, 0.6), FLAT); p.rect(-2.2, -3.6, 4.6, 7, PAPER, { bevel: 0 }); p.rect(-0.8, -1.4, 2, 2.6, red ? RED : INK, ON); });
    for (const [x, y] of [[39, 12], [42, 11.4], [40.4, 9.8], [40.6, 7.8], [40, 5.8]]) p.ellipse(x, y, 3, 1.5, GOLD, { bevel: 1, sheen: 0.7 });
  });
  const box = p => {      // on two trestles, the lid leaning behind it
    p.poly([[33, 26], [42, 3], [47, 6], [44, 28]], dark(WOOD, 0.25), { bevel: 2, tex: woodV }); for (const x of [9, 37]) { p.limb(x, 30, x - 5, 41, 1.5, 1.5, PALE, { bevel: 1 }); p.limb(x, 30, x + 5, 41, 1.5, 1.5, PALE, { bevel: 1 }); }
    p.poly([[1, 20], [9, 17], [47, 20], [47, 24], [9, 26], [1, 24]], '#7c2e3c', { bevel: 1, tex: cloth });
  }, front = p => { p.poly([[1, 24], [9, 26], [47, 24], [46, 33], [9, 36], [2, 33]], WOOD, { bevel: 2, tex: woodH }); lines(p, dark(WOOD, 0.45), 1.2, [[[9, 27], [9, 36]]]); for (const x of [17, 28, 39]) p.rect(x, 29, 3, 1.6, GOLD, ON); };
  def('coffin', 48, 42, 0.68, p => { box(p); p.blob([[14, 23], [18, 18.4], [32, 18.6], [43, 21], [43, 25], [14, 26]], '#46485e', { bevel: 3, tex: cloth }); skull(p, 9.6, 19, 1.12, { rot: -0.25 }); front(p); for (const x of [21, 25]) for (const d of [0, 2.2]) p.limb(x + d, 20, x + d + 1.4, 23, 1, 0.9, BONE, { bevel: 0.6, edge: false }); lines(p, '#6fae5a', 1.2, [[[24, 20], [25, 14]]], FLAT); p.ellipse(25.2, 13, 2.2, 2, RED, { bevel: 1 }); });
  def('coffin_empty', 48, 42, 0.68, p => { box(p); p.poly([[4, 19], [12, 18], [13, 23], [5, 23]], BONE, { bevel: 2, tex: cloth }); front(p); p.ellipse(25, 24, 2.2, 1.8, RED, { bevel: 1 }); });
  def('rope', 48, 40, 0.6, p => {
    for (const x of [6, 42]) { p.ellipse(x, 37, 5.4, 2.4, GOLD, { bevel: 1, sheen: 0.4 }); p.limb(x, 36, x, 9, 1.8, 1.6, GOLD, { bevel: 1, sheen: 0.6 }); p.ellipse(x, 7, 3, 3, GOLD, { bevel: 2, sheen: 0.8 }); }
    p.tube([[7, 12], [15, 20], [24, 23], [33, 20], [41, 12]], 2.1, 2.1, RED, { bevel: 1, tex: (x, y) => ((x + y) >> 1) % 2 ? 0.7 : -0.7 });
  });
  const camera = (p, flash) => {
    p.limb(18, 24, 7, 47, 1.3, 1.1, PALE, { bevel: 1 }); p.limb(18, 24, 29, 47, 1.3, 1.1, PALE, { bevel: 1 }); p.limb(18, 24, 19, 45, 1.4, 1.1, WOOD, { bevel: 1 }); p.poly([[22, 8], [33, 9], [35, 27], [30, 30], [23, 24]], FELT, { bevel: 3, tex: cloth });
    p.rect(7, 9, 19, 16, WOOD, { bevel: 2, tex: woodH }); for (const [x, y] of [[7, 9], [23, 9], [7, 22], [23, 22]]) p.rect(x, y, 3, 3, GOLD, ON); p.ellipse(13.6, 17, 5.4, 5.4, IRON, { bevel: 2, sheen: 0.7 }); p.ellipse(13.6, 17, 3.4, 3.4, INK, FLAT); p.rect(11.8, 14.8, 1.6, 1.6, '#cfe6ee', ON);
    p.limb(26, 9, 26, 5, 0.9, 0.9, IRON, { bevel: 0 }); p.rect(21, 3, 11, 2.4, IRON, { bevel: 1 });
    if (flash === 1) { p.glow(26, 9, 5, '#fff6dc', 9); p.glow(13.6, 17, 2.4, '#fff6dc', 7); } else if (flash) p.glow(13.6, 17, 2.2, '#ffe9b8', 5);
  };
  def('camera', 36, 48, 0.82, p => camera(p, 0)); def('camera_flash', 36, 48, 0.82, p => camera(p, still() ? 2 : 1));
  def('slate', 46, 48, 1, p => {      // the soft parts are marked
    p.limb(11, 32, 5, 47, 1.5, 1.3, PALE, { bevel: 1 }); p.limb(35, 32, 41, 47, 1.5, 1.3, PALE, { bevel: 1 }); p.rect(2, 2, 42, 33, PALE, { bevel: 2, tex: woodH }); p.rect(5, 5, 36, 27, '#3a4a48', { bevel: 1, edge: false, dither: 0.4 });
    const CHALK = '#e6e4d6'; p.part(CHALK, g => { g.lineWidth = 1.2; g.arc(23, 10.4, 3.2, 0, 7); g.stroke(); return 'stroked'; }, ON); lines(p, CHALK, 1.2, [[[23, 14], [18, 15.4], [12, 22]], [[23, 14], [28, 15.4], [34, 22]], [[18.6, 16], [19.6, 23], [17, 31]], [[27.4, 16], [26.4, 23], [29, 31]], [[23, 25], [23, 31]]]);
    for (const [x, y] of [[23, 10], [21.4, 17.6], [24, 21.6]]) lines(p, '#f0685c', 1.5, [[[x - 1.8, y - 1.8], [x + 1.8, y + 1.8]], [[x + 1.8, y - 1.8], [x - 1.8, y + 1.8]]]); lines(p, '#f0685c', 1, [[[26, 21], [36, 13]], [[35, 9], [38, 9]]]); p.rect(16, 35, 12, 2, WOOD, { bevel: 1 }); p.rect(18, 34, 4, 1.4, CHALK, FLAT);
  });
  const cake = (p, lit, f) => { p.ellipse(18, 31, 17, 3.6, IRON, { bevel: 1, sheen: 0.6 }); p.rect(5, 19, 26, 11, '#b87a58', { bevel: 3 }); p.rect(5, 24, 26, 2, '#8c2c38', ON); p.poly([[4, 16], [32, 16], [32, 21], [29, 23], [26, 20], [22, 24], [18, 20], [13, 23], [9, 20], [6, 22], [4, 20]], '#f3e4e0', { bevel: 1 }); p.ellipse(18, 16, 14, 3.4, '#fbf0ea', { bevel: 1 }); for (const [x, y] of [[8, 16], [13, 18], [23, 18], [28, 16]]) p.ellipse(x, y - 0.6, 1.6, 1.5, RED, { bevel: 1, edge: false }); candle(p, 18, 16.4, 6, lit, f); };
  def('cake', 36, 34, 0.42, (p, f) => cake(p, 1, f), { n: 3 }); def('cake_out', 36, 34, 0.42, p => cake(p, 0));
  const bone = (p, a, b, c, d, r) => { p.limb(a, b, c, d, r, r, BONE, { bevel: 1 }); const t = Math.atan2(d - b, c - a) + Math.PI / 2; for (const [x, y] of [[a, b], [c, d]]) for (const k of [-1, 1]) p.ellipse(x + Math.cos(t) * k * r, y + Math.sin(t) * k * r, r, r, BONE, { bevel: 1 }); };
  def('heap', 48, 28, 0.36, p => {      // and one foot that is not quite part of it
    p.blob([[2, 26], [8, 17], [19, 10], [31, 11], [42, 19], [46, 26], [24, 28]], dark(OLD, 0.45), { bevel: 5, tex: rough }); bone(p, 6, 23, 20, 15, 1.7); bone(p, 30, 13, 42, 22, 1.7); bone(p, 12, 25, 27, 22, 1.6); bone(p, 27, 25, 39, 26, 1.5);
    for (let i = 0; i < 3; i++) p.tube([[29 + i * 4, 23], [28 + i * 4, 17], [32 + i * 4, 14 + i]], 1.1, 0.9, OLD, { bevel: 1 }); skull(p, 21, 11.6, 1.2, { rot: 0.18 }); skull(p, 10, 21, 0.72, { rot: -0.5, shut: 1 }); for (const [x, y] of [[43, 25], [44.6, 23.6], [46, 22.4]]) p.ellipse(x, y, 1.3, 1.2, BONE, { bevel: 0.6 });
  });
  def('felled', 48, 28, 0.4, p => {      // on his back, with the print of a spade in his middle
    p.ellipse(24, 25, 22, 2.8, SOIL, { bevel: 1, tex: rough }); p.limb(33, 21, 46, 24, 2, 1.7, BONE, { bevel: 1 }); p.limb(33, 23, 45, 27, 2, 1.6, OLD, { bevel: 1 }); p.limb(15, 23, 6, 26, 1.5, 1.3, OLD, { bevel: 1 }); p.blob([[13, 24], [14, 16], [22, 13], [32, 16], [35, 24], [24, 26]], '#6a5a6c', { bevel: 4, tex: cloth }); skull(p, 8.4, 19, 1.15, { rot: -1.1, shut: 1 });
    p.poly([[20, 13], [28, 14], [28.6, 19], [24.4, 23.4], [20.4, 18.6]], INK, FLAT); p.poly([[21.6, 14.4], [26.6, 15], [27, 18.4], [24.4, 21], [21.8, 18]], '#8c2c38', FLAT); lines(p, INK, 1.6, [[[24, 13], [24.4, 8]]], FLAT); p.limb(18, 23, 25, 25.6, 1.3, 1.2, BONE, { bevel: 1 });
  });
  /* over their heads, not on the floor */
  def('notes', 48, 32, 0.4, (p, f) => { const N = '#ffe2a0'; [[6, 23, 0], [16, 13, 1], [30, 22, 0], [38, 12, 1]].forEach(([x, y, two], i) => { const q = y + [0, 1.6, -1.4][(f + i) % 3], b = [0, 0.12, -0.1][(f + i) % 3]; p.with({ x, y: q, rot: b }, () => { p.ellipse(0, 0, 2.6, 2, N, { bevel: 1, rot: -0.35 }); p.rect(1.6, -9, 1.3, 9, N, FLAT); if (two) { p.ellipse(6, 1, 2.4, 1.9, N, { bevel: 1, rot: -0.35 }); p.rect(7.4, -8, 1.3, 9, N, FLAT); p.poly([[1.6, -10], [8.7, -9], [8.7, -6.6], [1.6, -7.6]], N, FLAT); } else p.poly([[2.4, -9], [6, -6], [5.2, -3.6], [2.4, -6.4]], N, FLAT); }); }); }, { n: 3, lift: 1 });

  /* ---------- worn and held ---------- */
  const hat = p => { p.ellipse(15, 15, 14, 3.6, FELT, { bevel: 2 }); p.poly([[7, 15], [8, 4], [12, 2], [19, 2], [22, 4], [23, 15]], FELT, { bevel: 3, tex: cloth }); p.poly([[7, 11], [23, 11], [23, 14.4], [7, 14.4]], '#8c2c38', ON); lines(p, dark(FELT, 0.4), 1.2, [[[12, 3], [15, 5], [19, 3]]]); }; def('hat', 30, 20, 0.2, hat); def('hat_on', 30, 20, 0.22, hat);
  def('paperhat', 28, 26, 0.25, p => { p.poly([[14, 3], [24, 23], [4, 23]], '#e8b84a', { bevel: 2 }); for (const [a, b] of [[8, 11.4], [14, 17]]) p.poly([[14 - (b - 3) * 0.5, b], [14 + (a - 3) * 0.5, a], [14 + (a) * 0.5, a + 3], [14 - (b) * 0.5, b + 3]], RED, ON); p.poly([[3, 21], [25, 21], [25, 24], [3, 24]], '#3f8f86', { bevel: 1 }); for (const [x, y] of [[14, 2.6], [11.8, 4], [16.2, 4]]) p.ellipse(x, y, 2, 1.8, '#f2ece0', { bevel: 1 }); });
  def('fan', 30, 24, 0.24, p => { for (let i = 0; i < 5; i++) p.with({ x: 15, y: 25, rot: (i - 2) * 0.36 }, () => { p.rect(-3.6, -21, 7.4, 15, PAPER, { bevel: 1 }); if (i % 2) p.poly([[0, -18], [2, -15.6], [0, -13], [-2, -15.6]], RED, ON); else { p.ellipse(0, -15, 1.9, 1.7, INK, ON); p.rect(-0.5, -15, 1.2, 3.6, INK, ON); } }); for (const x of [10.4, 13.4, 16.4, 19.4]) p.limb(x, 23, x + (15 - x) * 0.2, 20, 1.3, 1.1, BONE, { bevel: 1 }); });
  def('sheet', 24, 28, 0.3, p => { p.poly([[3, 3], [20, 2], [21, 25], [4, 26]], PAPER, { bevel: 1, tex: cloth }); for (const y of [7, 14, 21]) for (const d of [0, 2]) lines(p, '#a0927e', 0.8, [[[5.4, y + d], [18.8, y + d - 0.6]]]); for (const [x, y] of [[8, 8], [13, 6.6], [16.6, 8], [7.6, 15], [12, 16], [17, 14], [9, 22], [14.4, 21]]) { p.ellipse(x, y, 1.4, 1.1, INK, ON); p.rect(x + 0.6, y - 3.6, 0.9, 3.6, INK, ON); } });

  /* ---------- answer for these ids, pass everything else on ---------- */
  const still = () => { try { return !!(MD.Meta && MD.Meta.save && MD.Meta.save.prefs && MD.Meta.save.prefs.reducedMotion) || !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } };
  const PRE = 'scene_', memo = {}, was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get }, of = id => { id = String(id); return id.startsWith(PRE) && Object.prototype.hasOwnProperty.call(DEFS, id.slice(6)) ? DEFS[id.slice(6)] : null; };
  Old.has = id => !!of(id) || was.has.call(Old, id);
  Old.ids = () => was.ids.call(Old).concat(Object.keys(DEFS).map(k => PRE + k));
  Old.variants = id => (of(id) ? [String(id)] : was.variants.call(Old, id));
  Old.frames = id => { const d = of(id); return d ? d.n : was.frames.call(Old, id); };
  Old.get = function (id, frame, flame) { const d = of(id); if (!d) return was.get.call(Old, id, frame, flame); const f = (((frame | 0) % d.n) + d.n) % d.n, k = id + '/' + f + (id === 'scene_camera_flash' && still() ? 'q' : ''); return memo[k] || (memo[k] = Object.assign(K.draw(d.w, d.h, p => d.draw(p, f)), { scale: d.scale, lift: d.lift, frames: d.n })); };
  const Worn = MD.Worn = MD.Worn || {}; Worn.scene_paperhat = [0, 0.93, 1]; Worn.scene_hat_on = [0, 0.92, 1.1];
  const L = MD.PropLights = MD.PropLights || {}; L.scene_table = [0.5, 2.2, 0.32, '#ffb860', 0.1]; L.scene_cake = [0.45, 1.9, 0.32, '#ffb860', 0.12];
})(typeof window !== 'undefined' ? window : globalThis);
