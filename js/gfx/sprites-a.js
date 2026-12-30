/* Marrowdeep enemy sprites, part A: the twenty enemies of biomes 0 to 3.
   0 Potter's Field   bonerat shambler gravebat skeleton | sexton
   1 Root Cellar      thornling mycelid direboar rootwitch | oldmother
   2 Drowned Cisterns eelkin drowned bloattoad siren | leviathan
   3 The Kilns        cinderimp claygolem bellowsman furnace | kilnmaster
   Every enemy is one function (p, o) where o is the pose: {b: breath in px, blink, t: flicker phase, att: attacking}.
   Coordinates are canvas pixels, feet on the bottom row. Shapes are painted back to front. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit;
  if (!K || !MD.Sprites) return;

  /* ---------- drawing helpers ---------- */
  const INK = '#1c0f1c', GORE = '#8e2f35', BONE = '#e2d5b6';
  const FLAT = { bevel: 0, edge: false, dither: 0 };
  const DETAIL = { bevel: 0, edge: false, dither: 0, clip: true };

  /* p.part, with a shortcut: flat parts (bevel 0, no texture) need no distance field, which makes details nearly free */
  function part(p, color, path, o) {
    if (!o || o.bevel !== 0 || o.tex || o.light || o.dark) return p.part(color, path, o);
    const { w, h, m, g, data: D } = p, c = K.hex(color), alpha = o.alpha == null ? 1 : o.alpha;
    const paint = x => {
      x.setTransform(...p.tf); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round';
      if (path instanceof Path2D) x.fill(path); else { x.beginPath(); if (path(x) !== 'stroked') x.fill(); }
    };
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, w, h); paint(m);
    const a = m.getImageData(0, 0, w, h).data;
    for (let k = 0; k < a.length; k += 4) {
      if (a[k + 3] < 128 || (o.clip && !D[k + 3])) continue;
      const t = D[k + 3] ? alpha : 1;
      for (let n = 0; n < 3; n++) D[k + n] += (c[n] - D[k + n]) * t;
      D[k + 3] = 1;
    }
    // a solid part hides glow beneath it
    if (alpha === 1) { g.save(); g.globalCompositeOperation = 'destination-out'; paint(g); g.restore(); }
    return p;
  }
  /* SVG path string as a shaded part */
  const shape = (p, color, d, o) => part(p, color, new Path2D(d), o);
  /* flat wash of a colour over what is already there (cast shadows, stains, glazes) */
  const wash = (p, color, d, alpha) => part(p, color, new Path2D(d), { bevel: 0, edge: false, dither: 0, clip: true, alpha });
  /* open Catmull-Rom curve into the current path */
  function curve(c, pts) {
    const n = pts.length; c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(n - 1, i + 2)];
      c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
    }
  }
  /* many curves in one part: ribs, fingers, vines, whiskers */
  const strokes = (p, color, width, list, o) => part(p, color, c => { c.lineWidth = width; for (const l of list) curve(c, l); c.stroke(); return 'stroked'; }, o);
  /* many tapered tubes in one part: hair, weed, tentacles. r1 at the root, r2 at the tip */
  const tubes = (p, color, r1, r2, list, o) => part(p, color, c => {
    for (const l of list) {
      const n = l.length, at = (k, f) => { const i = Math.min(n - 2, Math.floor(f)), u = f - i, a = l[Math.max(0, i - 1)][k], b = l[i][k], d = l[i + 1][k], e = l[Math.min(n - 1, i + 2)][k]; return .5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u); };
      for (let i = 0; i <= n * 8; i++) { const t = i / (n * 8), x = at(0, t * (n - 1)), y = at(1, t * (n - 1)), r = Math.max(.6, r1 + (r2 - r1) * t); c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }
    }
  }, o);
  /* soft light with no bright core: throats, furnace mouths */
  function halo(p, x, y, r, color, a) {
    const g = p.g, c = K.hex(color); g.save(); g.setTransform(...p.tf);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${c},${a || .8})`); gr.addColorStop(.45, `rgba(${c},${(a || .8) * .45})`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
  }
  /* flat lines painted only on the sprite itself: folds, cracks, seams */
  const creases = (p, color, width, list) => strokes(p, color, width, list, DETAIL);
  /* many flat pixels or little rects [x, y, w, h] in one part */
  const dots = (p, color, list, o) => part(p, color, c => { for (const r of list) c.rect(Math.round(r[0]), Math.round(r[1]), r[2] || 1, r[3] || r[2] || 1); }, o || DETAIL);
  /* many ellipses [x, y, rx, ry] in one part */
  const ovals = (p, color, list, o) => part(p, color, c => { for (const e of list) { c.moveTo(e[0] + e[2], e[1]); c.ellipse(e[0], e[1], e[2], e[3] == null ? e[2] : e[3], 0, 0, 7); } }, o);
  /* many spikes [baseX, baseY, tipX, tipY, width] in one part: teeth, thorns, claws, bristles */
  const spikes = (p, color, list, o) => part(p, color, c => {
    for (const [x, y, tx, ty, w] of list) {
      const l = Math.hypot(tx - x, ty - y) || 1, nx = -(ty - y) / l * w / 2, ny = (tx - x) / l * w / 2;
      c.moveTo(x + nx, y + ny); c.lineTo(tx, ty); c.lineTo(x - nx, y - ny); c.closePath();
    }
  }, o || { bevel: 1.5 });
  /* a row of n teeth between two points, each len long (negative points up), lengths jittered by the pattern jag */
  function teeth(p, x1, y1, x2, y2, n, len, color, o) {
    const jag = [1, .72, 1.15, .8, .95, .65], list = [], w = Math.hypot(x2 - x1, y2 - y1) / n;
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; list.push([x, y, x + (i % 2 ? .5 : -.5), y + len * jag[i % 6], w * 1.05]); }
    return spikes(p, color, list, o);
  }
  /* glowing eye, or a slit when blinking */
  function eye(p, x, y, r, color, blink, halo) {
    if (blink) p.glowPath(color, c => c.rect(Math.round(x - r), Math.round(y), Math.max(2, Math.round(r * 2)), 1));
    else p.glow(x, y, r, color, halo == null ? r * 3.5 : halo);
  }
  const FIRE = ['#d8391c', '#ff8a2a', '#ffd35c', '#fff3c4'], WITCHFIRE = ['#1f8f78', '#4fd6ae', '#a6f7d2', '#f0fff4'];
  /* a tongue of flame standing on (x, y), w wide, h tall; t animates it */
  function flame(p, x, y, w, h, t, cols) {
    cols = cols || FIRE;
    p.glow(x, y - h * .35, 1, cols[1], Math.max(w, h) * .95);
    for (let i = 0; i < 4; i++) {
      const k = 1 - i * .23, ww = w * k * .5, hh = h * (1 - i * .24), s = Math.sin(t * 2.1 + i * .7) * w * .2, top = y - hh;
      p.glowPath(cols[i], c => {
        c.moveTo(x - ww * .6, y); c.bezierCurveTo(x - ww * 1.6, y - hh * .35, x - ww * .3, y - hh * .5, x + s, top);
        c.bezierCurveTo(x + ww * .4 + s * .3, y - hh * .62, x + ww * 1.6, y - hh * .32, x + ww * .6, y); c.closePath();
      });
    }
  }
  /* hand: origin at the wrist, fingers pointing down (+y). s = size, flip mirrors the thumb */
  function hand(p, x, y, rot, s, color, o) {
    o = o || {}; const sp = o.splay == null ? 1 : o.splay, len = o.len || 1;
    p.with({ x, y, rot, sx: o.flip ? -s : s, sy: s }, () => {
      const f = [[-4, 5, -4 - 3.2 * sp, 11 * len, -4 - 3.6 * sp, 15 * len], [-1.2, 6, -1.2 - sp, 13 * len, -1 - sp, 18 * len], [1.8, 6, 2 + 1.2 * sp, 13 * len, 2.2 + 1.8 * sp, 17 * len], [4, 2, 5 + 3.5 * sp, 5.5, 5.5 + 4.5 * sp, 10]];
      if (o.claw) spikes(p, o.claw, f.map(a => [a[4], a[5] - 1, a[4] + (a[4] - a[2]) * .8, a[5] + 5, 2.6]));
      strokes(p, color, 2.9, f.map(a => [[a[0], a[1]], [a[2], a[3]], [a[4], a[5]]]), { bevel: 2, dark: o.dark });
      p.blob([[-5, 0], [0, -2.5], [5, 0], [5.4, 6], [0, 9], [-5.2, 6.5]], color, { bevel: 4, dark: o.dark });
    });
  }
  /* closed hand round a shaft that runs up and down: four fingers over it, thumb on top */
  const fist = (p, x, y, rot, s, color, o) => p.with({ x, y, rot, sx: o && o.flip ? -s : s, sy: s }, () => {
    const d = (o && o.dark) || 0; p.blob([[-5.4, -6.6], [2, -7.4], [5, -4], [5, 5], [1, 7.4], [-5, 6.4]], color, { bevel: 3, dark: d + .2 });
    strokes(p, color, 3.7, [[[-3.4, -2], [4.6, -2.2]], [[-3, 5], [4, 5]]], { bevel: 1.9, dark: d + .1 }); strokes(p, color, 3.7, [[[-3.4, -5.4], [4.2, -5.8]], [[-3.4, 1.6], [4.6, 1.5]]], { bevel: 1.9, dark: d });
  });
  /* human skull from the front: origin between the eyes, about 26 wide and 34 tall. open drops the jaw by that many px */
  function skull(p, o) {
    const c = o.color || BONE, open = o.open || 0;
    if (open) shape(p, '#4a1622', `M-8 6 H8 V${12 + open} H-8Z`, { bevel: 0 });
    shape(p, c, `M-9 ${6 + open} L-9.5 ${12 + open} Q-6.5 ${20 + open} 0 ${20 + open} Q6.5 ${20 + open} 9.5 ${12 + open} L9 ${6 + open} Q6 ${11 + open} 0 ${11 + open} Q-6 ${11 + open} -9 ${6 + open}Z`, { bevel: 3, dark: .12 });
    if (open) teeth(p, -6, 12 + open, 6, 12 + open, 6, -3.4, '#f0e6c8', FLAT);
    shape(p, c, 'M-13 -3 C-14 -14 -7 -19 0 -19 C7 -19 14 -14 13 -3 C13 2 11 4 8.5 6 L7.5 12 H-7.5 L-8.5 6 C-11 4 -13 2 -13 -3Z', { bevel: 9, tex: o.tex });
    ovals(p, INK, [[-5.8, 0, 4.4, 4], [5.8, .4, 4.4, 4]], { bevel: 0 });
    p.poly([[0, 4], [2.2, 8], [-2.2, 8]], INK, FLAT);
    dots(p, '#6b4d48', [[-6, 10, 1, 3], [-3, 10, 1, 3], [0, 10, 1, 3], [3, 10, 1, 3], [6, 10, 1, 3]]);
  }
  /* open ribcage: origin at the breastbone top; n rib pairs, w half width */
  function ribs(p, w, n, step, color, o) {
    o = o || {}; const l = [];
    for (let i = 0; i < n; i++) { const y = i * step, k = w * (1 - Math.pow(Math.abs(i - 1.2) / n, 2) * .5); l.push([[0, y], [k * .7, y - 1.5], [k, y + 3], [k * .62, y + 7]], [[0, y], [-k * .7, y - 1.5], [-k, y + 3], [-k * .62, y + 7]]); }
    strokes(p, color, o.width || 2.6, l, { bevel: 2 });
    p.limb(0, -1, 0, (n - 1) * step + 1, 2.2, 1.5, color, { bevel: 2 });
  }

  /* ---------- surface textures: (x, y) => -1..1 ---------- */
  const N1 = K.noise(11), N2 = K.noise(29);
  const smooth = (n, s) => (x, y) => {
    const u = x / s, v = y / s, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    return (n(i, j) * (1 - a) + n(i + 1, j) * a) * (1 - b) + (n(i, j + 1) * (1 - a) + n(i + 1, j + 1) * a) * b;
  };
  const B1 = smooth(N1, 5), B2 = smooth(N2, 9);
  const T = {
    skin: (x, y) => B1(x, y) * .8 + N1(x, y) * .25,
    fur: (x, y) => N1(x + (y >> 1), y >> 2) * .9 + N2(x, y) * .3,
    cloth: (x, y) => N1(x, y >> 3) * .55 + B2(x, y) * .7,
    rust: (x, y) => B1(x, y) * 1.1 + N2(x, y) * .55,
    stone: (x, y) => N1(x, y) * .55 + B2(x, y) * .7,
    wood: (x, y) => N1(x >> 1, y >> 4) * .9 + N2(x, y >> 2) * .3,
    bark: (x, y) => N1(x >> 1, y >> 3) * 1.1 + N2(x, y) * .35,
    bone: (x, y) => B1(x, y) * .55 + (N2(x, y) > .8 ? -1.2 : 0),
    scales: (x, y) => { const r = y >> 2, u = (x + (r & 1) * 3) % 6, v = y & 3; return (v === 3 || (v === 2 && (u === 0 || u === 5))) ? -1 : v === 0 ? .7 : .1; },
    rings: (x, y) => ((x + y) % 5 === 0 ? -1.3 : 0)
  };

  /* last touches shared by all: a cool rim light down the right side and a little darkness around the feet */
  function finish(p, rim) {
    const { w, h, data: D } = p, c = K.hex(rim || '#7d6aa8');
    const solid = (x, y) => x >= 0 && x < w && y >= 0 && y < h && D[(y * w + x) * 4 + 3];
    for (let y = 0; y < h; y++) for (let x = w - 1; x >= 0; x--) {
      const k = (y * w + x) * 4; if (!D[k + 3]) continue;
      if (!solid(x + 1, y) && solid(x - 2, y)) for (let i = 0; i < 3; i++) D[k + i] += (c[i] - D[k + i]) * .62;
      const d = (y - h * .82) / (h * .18);
      if (d > 0) for (let i = 0; i < 3; i++) D[k + i] *= 1 - d * .3;
    }
  }
  const POSES = { idle0: { b: 0, t: 0 }, idle1: { b: 1, t: 1.6, alt: 1 }, attack: { b: 0, t: 3.1, att: 1 } };
  /* dy, dx shift the whole drawing: room for raised weapons and wide swings */
  function def(id, w, h, scale, rim, fn, dy, dx) {
    const frames = {};
    for (const f in POSES) frames[f] = p => { p.with({ x: dx || 0, y: dy || 0 }, () => fn(p, POSES[f])); finish(p, rim); };
    MD.Sprites.def(id, { w, h, scale, frames });
  }

  /* ================= biome 0: Potter's Field ================= */

  /* A rat that has moved into other people's bones. */
  function bonerat(p, o) {
    const A = o.att, fur = '#97765c', pink = '#d58d86', y = A ? -6 : -o.b;
    p.tube([[72, 64], [88, 62], [92, 46], [83 + (o.alt ? 3 : 0), 36], [88 + (o.alt ? 8 : A ? -6 : 0), A ? 14 : o.alt ? 23 : 20]], 3.4, 1, pink, { bevel: 3, tex: T.rings });
    {
      p.with({ y }, () => {
        shape(p, fur, 'M24 70 C16 46 30 22 50 17 C70 12 86 30 84 50 C84 64 78 70 66 70Z', { bevel: 16, tex: T.fur });
        spikes(p, BONE, [[37, 23, 32, 13, 6], [46, 18, 43, 7, 7], [56, 16, 56, 4, 7], [65, 18, 69, 7, 7], [73, 24, 79, 14, 6], [80, 33, 87, 26, 5]], { bevel: 2 });
        shape(p, GORE, 'M56 32 C68 28 78 36 76 50 C72 60 62 60 56 54Z', { bevel: 3, dark: .3 });
        strokes(p, BONE, 2.8, [[[56, 29], [62, 38], [58, 54]], [[63, 28], [70, 39], [66, 57]], [[70, 31], [77, 42], [74, 55]]], { bevel: 2 });
      });
      shape(p, fur, 'M62 72 C58 56 68 50 78 54 C88 58 86 70 80 73Z', { bevel: 9, tex: T.fur });
      shape(p, pink, 'M60 71 Q70 67 80 71 V75 H58Z', { bevel: 2 });
      if (A) { p.limb(46, 52, 60, 62, 8, 5, fur, { bevel: 6, tex: T.fur, dark: .1 }); }
      else {
        p.limb(24, 54, 17, 68, 7, 4, fur, { bevel: 6, tex: T.fur }); p.limb(44, 56, 47, 68, 7, 4, fur, { bevel: 6, tex: T.fur, dark: .1 });
        shape(p, pink, 'M10 70 Q17 65 24 70 V75 H8Z M41 70 Q48 65 55 70 V75 H40Z', { bevel: 2 });
        spikes(p, BONE, [[10, 72, 5, 75, 3], [15, 73, 13, 76, 3], [42, 73, 38, 76, 3], [48, 73, 48, 76, 3]]);
      }
    }
    const hx = A ? 38 : 33, hy = A ? 24 : 36 + (o.b ? 1 : 0);
    p.with({ x: hx, y: hy, rot: A ? -.05 : .06, sx: A ? 1.4 : 1.08, sy: A ? 1.36 : 1.08 }, () => {
      // ears, one chewed
      shape(p, fur, 'M-10 -8 C-26 -10 -27 -28 -17 -29 C-8 -29 -4 -20 -3 -12Z', { bevel: 5, dark: .1 });
      shape(p, pink, 'M-11 -11 C-20 -13 -21 -24 -16 -25 C-11 -25 -8 -18 -7 -13Z', { bevel: 3, dark: .15 });
      shape(p, fur, 'M10 -8 C26 -10 28 -22 23 -28 L18 -23 L16 -30 C8 -28 4 -20 3 -12Z', { bevel: 5, dark: .1 });
      shape(p, pink, 'M11 -11 C19 -13 21 -19 19 -21 L16 -19 L14 -25 C9 -22 8 -17 7 -13Z', { bevel: 3, dark: .15 });
      if (A) {
        shape(p, fur, 'M-14 2 C-16 18 -10 31 0 32 C10 31 16 18 14 2Z', { bevel: 6, tex: T.fur, dark: .1 }); shape(p, '#7a1a2c', 'M-11 2 H11 C13 16 8 27 0 28 C-8 27 -13 16 -11 2Z', { bevel: 4 }); shape(p, '#33081a', 'M-7 6 H7 Q8 15 0 18 Q-8 15 -7 6Z', { bevel: 0 });
        shape(p, '#e58a88', 'M-5 20 Q0 15 5 20 Q5 26 0 27 Q-5 26 -5 20Z', { bevel: 3, sheen: .4 }); spikes(p, '#f8e2a4', [[-2.4, 28, -2.8, 18, 4.6], [2.4, 28, 2.6, 19, 4.6], [-7, 25, -7.4, 19, 3], [7, 25, 7.4, 19, 3]], { bevel: 1.5 });
      }
      shape(p, fur, 'M-16 -4 C-18 -16 -8 -21 0 -21 C8 -21 18 -16 16 -4 C12 6 8 6 6 10 H-6 C-8 6 -12 6 -16 -4Z', { bevel: 9, tex: T.fur });
      // bare skull, the fur has given up from the brow down
      // (seen down the snout when it is coming at you)
      shape(p, BONE, 'M-14 -4 L-11 -13 L-7 -10 L-4 -15 L0 -11 L4 -16 L7 -10 L11 -13 L14 -4 ' + (A ? 'C14 3 11 6 8 9 Q0 5 -8 9 C-11 6 -14 3 -14 -4Z' : 'C13 3 8 6 6 13 C5 20 -5 20 -6 13 C-8 6 -13 3 -14 -4Z'), { bevel: 8, tex: T.bone });
      creases(p, '#a48a72', 1, A ? [[[2, -13], [1, -8], [3, -5]], [[-5, 1], [-3, 4]], [[5, 1], [3, 4]]] : [[[2, -13], [1, -8], [3, -5]], [[-4, 9], [-3, 13]], [[4, 9], [3, 13]]]);
      ovals(p, INK, [[-7, -3, 4.6, 4.2], [7, -3, 4.6, 4.2]], { bevel: 0 });
      ovals(p, A ? '#b04a58' : '#7a2f3c', [A ? [0, 4, 4.4, 3] : [0, 15.5, 3.4, 2.4]], { bevel: 2, sheen: .4 }); if (A) dots(p, INK, [[-3, 4, 2, 1], [1, 4, 2, 1]]);
      if (!A) spikes(p, '#f4dc9a', [[-2, 17, -2.4, 26, 3.8], [2, 17, 1.8, 25, 3.8]], { bevel: 1.5 });
      else spikes(p, '#f8e2a4', [[-2.6, 6.5, -3.2, 18, 5], [2.6, 6.5, 2.8, 17, 5], [-8, 7, -8.4, 13, 3], [8, 7, 8.4, 13, 3]], { bevel: 1.5 });
      if (!A) strokes(p, '#c9b49a', .9, [[[-6, 12], [-14, 11], [-21, 14]], [[-6, 14], [-14, 16], [-19, 21]], [[6, 12], [14, 10], [21, 12]], [[6, 14], [14, 16], [20, 20]]], FLAT);
      eye(p, -7, -3, 1.9, '#ff4f35', o.alt, 8); eye(p, 7, -3, 1.9, '#ff4f35', o.alt, 8);
    });
    // claws out in front
    if (A) { p.limb(22, 56, 14, 54, 7, 5.4, fur, { bevel: 5, tex: T.fur }); hand(p, 13, 54, .4, 1.15, pink, { claw: BONE, len: .7, splay: 1.5, flip: 1 }); hand(p, 61, 57, -.35, 1.1, pink, { claw: BONE, len: .7, splay: 1.5 }); }
  }

  /* Buried in his good suit. Has opinions about it. */
  function shambler(p, o) {
    const A = o.att, skin = '#97ad68', suit = '#4f7286', dark = '#33475c', y = o.b;
    // legs: one planted, one dragging a bare foot
    shape(p, dark, 'M32 66 H46 L44 100 H31Z', { bevel: 6, tex: T.cloth }); shape(p, dark, 'M44 64 H58 L63 88 L60 96 L55 92 L50 96Z', { bevel: 6, tex: T.cloth, dark: .15 });
    p.limb(57, 92, 60, 101, 3.4, 3, skin, { bevel: 3 }); shape(p, skin, 'M55 100 Q62 97 72 104 V107 H54Z', { bevel: 3 }); shape(p, '#4a3038', 'M27 107 V101 Q34 96 45 100 L46 107Z', { bevel: 3, sheen: .4 });
    creases(p, '#22303f', 1, [[[38, 70], [37, 84], [39, 98]], [[52, 70], [55, 84]]]);
    p.with({ y }, () => {
      // far arm
      if (A) { p.limb(57, 40, 70, 46, 7.5, 6, suit, { bevel: 6, tex: T.cloth, dark: .1 }); spikes(p, suit, [[73, 48, 72, 57, 6], [69, 50, 66, 57, 5]]); p.limb(71, 45, 72, 34, 4.2, 3.6, skin); hand(p, 71, 33, 3.0, 1.2, skin, { splay: 1.3, claw: '#d9c48e' }); }
      else { p.limb(58, 40, 66, 60, 7, 5, suit, { bevel: 6, tex: T.cloth, dark: .15 }); p.limb(66, 60, 67, 70, 3.2, 2.6, skin); hand(p, 67, 70, -.1, .85, skin, { claw: '#d9c48e', splay: .5, flip: 1 }); }
      // jacket, hanging open over a shirt and something the undertaker missed
      shape(p, suit, 'M22 36 Q30 28 42 30 Q56 28 62 38 L60 60 L63 78 L56 73 L52 80 L46 74 L36 75 L32 82 L28 75 L22 80 L24 56Z', { bevel: 9, tex: T.cloth });
      shape(p, '#e0d4bd', 'M36 30 L50 30 L49 60 L43 68 L36 60Z', { bevel: 4, tex: T.cloth });
      wash(p, '#8a6a48', 'M35 52 L50 50 L48 64 L42 69 L36 62Z', .45);
      shape(p, GORE, 'M36 50 Q42 46 48 51 L46 61 Q41 65 37 60Z', { bevel: 2, dark: .2 });
      strokes(p, BONE, 2, [[[37, 52], [42, 54], [47, 53]], [[37, 57], [42, 59], [46, 57.5]]], { bevel: 1.5 });
      shape(p, dark, 'M34 30 L30 40 L36 46 L34 56 L30 40 M50 30 L56 39 L50 46 L52 57 L57 39Z', { bevel: 2 });
      shape(p, suit, 'M35 29 L27 38 L33 42 L30 46 L37 58 L38 44Z M50 29 L58 38 L53 42 L55 46 L49 58 L48 44Z', { bevel: 2, light: .15 });
      shape(p, '#a8323a', 'M40 34 L45 34 L46 37 L48 49 L44 53 L41 49 L41 37Z', { bevel: 2 });
      // wilted buttonhole
      strokes(p, '#6d8a4a', 1.4, [[[56, 47], [58, 52], [61, 53]]], FLAT); ovals(p, '#d9596a', [[55, 45, 3.4, 3], [61, 54, 1.6, 1.4]], { bevel: 2 }); dots(p, '#f3a9a0', [[54, 44, 2]]);
      dots(p, '#8fb2bf', [[26, 52, 2, 1], [27, 60, 3, 1], [28, 61, 1, 3], [60, 64, 1, 3], [58, 66, 3, 1]]); // stitched patches
      // near arm, reaching for you
      if (A) { p.limb(26, 41, 16, 54, 8.5, 7.5, suit, { bevel: 7, tex: T.cloth }); spikes(p, suit, [[12, 58, 10, 68, 7], [18, 58, 19, 67, 7]]); p.limb(16, 53, 17, 42, 5.6, 5, skin); hand(p, 17, 42, 3.35, 1.65, skin, { claw: '#d9c48e', splay: 1.25, flip: 1 }); }
      else { p.limb(27, 41, 17, 52, 8, 7, suit, { bevel: 7, tex: T.cloth }); spikes(p, suit, [[12, 55, 8, 60, 6], [18, 57, 19, 63, 6]]); p.limb(15, 54, 14, 60, 5, 4.4, skin); hand(p, 14, 60, .25, 1.35, skin, { claw: '#d9c48e' }); }
      // head lolling on a neck that is mostly habit
      p.limb(43, 30, A ? 44 : 47, 22, 5, 4.6, skin, { dark: .3 });
      p.with({ x: A ? 43 : 48, y: A ? 14 : 16, rot: A ? -.08 : .3 }, () => {
        const j = A ? 7 : 2 + o.b;
        shape(p, '#4d1420', `M-8 4 H8 L7 ${13 + j} H-7Z`, { bevel: 0 });
        shape(p, skin, `M-9 ${5 + j} L-8 ${13 + j} Q0 ${19 + j} 8 ${13 + j} L9 ${5 + j} L6 ${9 + j} Q0 ${12 + j} -6 ${9 + j}Z`, { bevel: 3, dark: .15 });
        spikes(p, '#e8d9a0', [[-4, 10 + j, -4, 6 + j, 2.6], [1, 11.5 + j, 1, 7 + j, 2.6], [5, 10 + j, 5, 7 + j, 2.4]], FLAT);
        shape(p, skin, 'M-12 -4 C-13 -14 -6 -17 1 -16.5 C9 -16 13 -11 12 -2 C12 3 9 5 8 8 Q0 11 -7 8 C-9 5 -12 2 -12 -4Z', { bevel: 8, tex: T.skin });
        ovals(p, skin, [[-13, 0, 2.6, 4], [13, 1, 2.4, 3.6]], { bevel: 2, dark: .1 });
        shape(p, '#c98d78', 'M3 -16 Q11 -15 12 -6 L8 -8 L6 -5 L4 -10Z', { bevel: 2 }); dots(p, '#8a4a4c', [[7, -13, 2, 1], [8, -10, 2, 1], [5, -13, 1, 2]]);
        shape(p, '#3d2f33', 'M-13 -5 C-15 -14 -9 -19 0 -18 L4 -16 L-1 -15 L0 -12 L-5 -14 L-7 -10 L-10 -11Z', { bevel: 3 });
        ovals(p, INK, [[-5, -1, 4, 3.4], [6, -1, 3.4, 3]], { bevel: 0 });
        ovals(p, '#6f8a4c', [[-5, 3.4, 4, 1.2], [6, 3, 3.4, 1.2]], DETAIL);
        dots(p, '#43552f', [[-1, 3, 2, 3], [2, 4, 1, 2]]);
        spikes(p, '#e8d9a0', [[-5, 7.5, -5, 11, 2.6], [-1, 8.5, -1.5, 12.5, 2.6], [4, 8, 4, 12, 2.6]], FLAT);
        eye(p, -5, -1, 1.7, '#ffe36b', false, 7); if (!o.alt) eye(p, 6, -1, 1.2, '#ffe36b', false, 5);
      });
    });
  }

  /* Hangs in the vault with a skull it will not explain. */
  function gravebat(p, o) {
    const A = o.att, fur = '#c0793f', mem = '#8f3f62', bone = '#5e2d49', dy = o.alt ? 3 : 0;
    const wing = (q, s) => {
      // shoulder 63,34 ; wrist ; finger tips
      const W = A ? [84, 8] : o.alt ? [82, 20] : [84, 12], F = A ? [[110, 6], [108, 30], [92, 44], [76, 48]] : o.alt ? [[108, 32], [102, 52], [88, 58], [74, 56]] : [[110, 20], [107, 44], [91, 55], [75, 56]];
      const c = F.map((f, i) => { const g = F[i + 1] || [62, 48]; return `Q${(f[0] + g[0]) / 2 - 4} ${(f[1] + g[1]) / 2 - 8} ${g[0]} ${g[1]}`; }).join(' ');
      shape(p, mem, `M60 32 Q70 16 ${W[0]} ${W[1]} L${F[0][0]} ${F[0][1]} ${c} Z`, { bevel: 4, tex: (x, y) => B2(x, y) * .9, dark: s < 0 ? 0 : .1 });
      wash(p, '#d8685e', `M66 30 L${W[0]} ${W[1] + 3} L${F[1][0] - 6} ${F[1][1] - 10} L${F[2][0]} ${F[2][1] - 12} Z`, .3);
      strokes(p, bone, 1.6, F.map(f => [W, [(W[0] + f[0]) / 2 + 1, (W[1] + f[1]) / 2 - 1], f]), { bevel: 1.5, light: .3 });
      p.tube([[60, 34], [72, 24], W], 3.4, 2.2, fur, { bevel: 3 });
      spikes(p, BONE, [[W[0], W[1], W[0] + 1, W[1] - 8, 3.4]]);
      if (s > 0) dots(p, INK, [[92, 32 + dy, 3, 4], [93, 36 + dy, 2, 2], [99, 26 + dy, 2, 3]]); else dots(p, INK, [[88, 38 + dy, 3, 3], [98, 36 + dy, 2, 3]]);
    };
    p.mirror(56, wing);
    const bx = 56, by = (A ? 40 : 38) + dy * .7;
    // feet and their prize
    if (!A) {
      p.with({ x: bx + 1, y: by + 27, sx: .5, sy: .5, rot: .12 }, () => skull(p, { color: '#d9cba4' }));
      p.mirror(bx, () => { p.limb(bx + 5, by + 12, bx + 6, by + 18, 2.2, 1.6, '#7d4a3c'); });
      strokes(p, '#7d4a3c', 1.8, [[[bx - 6, by + 18], [bx - 7, by + 22], [bx - 5, by + 24]], [[bx - 5, by + 18], [bx - 3, by + 21]], [[bx + 6, by + 18], [bx + 7, by + 22], [bx + 5, by + 24]], [[bx + 5, by + 18], [bx + 3, by + 21]]], { bevel: 1.5 });
    } else p.mirror(bx, () => { p.limb(bx + 6, by + 12, bx + 12, by + 20, 2.6, 2, '#7d4a3c'); hand(p, bx + 12, by + 19, -.3, .62, '#7d4a3c', { claw: BONE, len: .8 }); });
    shape(p, fur, `M${bx - 11} ${by - 6} C${bx - 14} ${by + 8} ${bx - 8} ${by + 18} ${bx} ${by + 19} C${bx + 8} ${by + 18} ${bx + 14} ${by + 8} ${bx + 11} ${by - 6}Z`, { bevel: 9, tex: T.fur, dark: .1 });
    spikes(p, '#e0a866', [[bx - 6, by + 4, bx - 7, by + 10, 4], [bx, by + 5, bx, by + 13, 5], [bx + 6, by + 4, bx + 7, by + 10, 4], [bx - 3, by + 1, bx - 4, by + 8, 4], [bx + 3, by + 1, bx + 4, by + 8, 4]], { bevel: 1.5 });
    p.with({ x: bx, y: by - 9, sx: A ? 1.15 : 1, sy: A ? 1.15 : 1 }, () => {
      p.mirror(0, () => {
        shape(p, fur, 'M3 -6 C4 -20 14 -27 20 -28 C22 -18 18 -4 11 2Z', { bevel: 4 });
        shape(p, '#e08d84', 'M7 -7 C8 -17 14 -22 18 -24 C18 -16 15 -6 11 -2Z', { bevel: 3, dark: .15 });
        creases(p, '#a34f58', 1, [[[10, -8], [13, -14], [16, -20]]]);
      });
      if (A) { shape(p, '#5c1224', 'M-8 2 H8 L7 16 Q0 21 -7 16Z', { bevel: 2 }); shape(p, '#e0697a', 'M-3 12 Q0 9 3 12 L2 17 Q0 18 -2 17Z', { bevel: 2 }); shape(p, fur, 'M-9 5 L-8 17 Q0 24 8 17 L9 5 L6 14 Q0 19 -6 14Z', { bevel: 2, dark: .1 }); }
      shape(p, fur, 'M-11 -3 C-12 -12 -5 -14 0 -14 C5 -14 12 -12 11 -3 C11 3 8 7 5 8 H-5 C-8 7 -11 3 -11 -3Z', { bevel: 7, tex: T.fur });
      shape(p, '#e08d84', 'M0 -7 L3 -1 L5 4 Q0 7 -5 4 L-3 -1Z', { bevel: 2.5 }); dots(p, '#6e2436', [[-3, 2, 2, 2], [1, 2, 2, 2]]);
      ovals(p, INK, [[-6.5, -3, 3.3, 3.2], [6.5, -3, 3.3, 3.2]], { bevel: 0 });
      spikes(p, '#fff0cc', [[-3.6, 6, -4.2, A ? 14 : 12.5, 3], [3.6, 6, 4.2, A ? 14 : 12.5, 3]], FLAT);
      if (A) spikes(p, '#fff0cc', [[-3.5, 17, -3.5, 12, 2.4], [3.5, 17, 3.5, 12, 2.4]], FLAT);
      eye(p, -6.5, -3, 1.9, '#ffc53d', false, 8); eye(p, 6.5, -3, 1.9, '#ffc53d', false, 8);
    });
  }

  /* Coffin lid for a shield, somebody's sword, a helmet two sizes up. */
  function skeleton(p, o) {
    const A = o.att, bone = '#e4d7b8', old = '#cbb88f', y = o.b, rust = '#a35c3b';
    const sword = (x, yy, rot) => p.with({ x, y: yy, rot }, () => {
      shape(p, '#a9a7a4', 'M-3.6 -5 L-4 -36 L-2.5 -39 L-3.4 -42 L0 -50 L3.6 -42 L3.8 -30 L2.4 -27 L3.8 -24 L3.6 -5Z', { bevel: 3, sheen: .8, tex: (a, b) => B1(a, b) * .7 });
      creases(p, '#62606a', 1, [[[0, -6], [0, -40]]]); dots(p, rust, [[-3, -33, 2, 5], [1, -20, 2, 4], [-3, -14, 2, 3], [1, -39, 1, 3]]);
      shape(p, '#b98a3e', 'M-10 -6 L10 -6 L11 -2 H-11Z', { bevel: 2, sheen: .4 }); p.limb(0, 0, 0, 8, 2.2, 2.2, '#5b3a30', { bevel: 2 }); ovals(p, '#b98a3e', [[0, 10, 2.8]], { bevel: 2, sheen: .5 });
    });
    if (A) sword(72, 25, .3);
    // legs
    const leg = (hx, hy, kx, ky, fx, d) => {
      part(p, old, c => { c.lineWidth = 4; curve(c, [[hx, hy], [kx, ky]]); curve(c, [[kx, ky], [fx, 102]]); c.stroke(); return 'stroked'; }, { bevel: 2.4, dark: d });
      ovals(p, bone, [[kx, ky, 4, 3.6], [hx, hy, 3.6, 3.4]], { bevel: 3, dark: d }); shape(p, bone, `M${fx - 4} 107 L${fx - 3} 101 Q${fx} 99 ${fx + 3} 101 L${fx + 9} 107Z`, { bevel: 2.5, dark: d });
    };
    if (A) { p.flipX(35, () => leg(38, 66, 46, 82, 48, .05)); leg(48, 66, 60, 80, 62, .1); } else { p.flipX(35, () => leg(34, 66, 36, 84, 36, .05)); leg(47, 66, 50, 84, 50, .1); }
    p.with({ y }, () => {
      // spine, pelvis
      strokes(p, old, 4.4, [[[42, 34], [42, 62]]], { bevel: 2.4, tex: (a, b) => b % 4 === 0 ? -1.6 : .2 });
      shape(p, bone, 'M30 58 Q42 64 54 58 Q57 66 48 68 L42 73 L36 68 Q27 66 30 58Z', { bevel: 3 }); ovals(p, INK, [[37, 64.5, 2.2, 1.8], [47, 64.5, 2.2, 1.8]], { bevel: 0 });
      // what is left of the tabard
      shape(p, '#a8343a', 'M31 61 H53 L55 72 L51 90 L48 84 L45 94 L41 85 L37 90 L36 82 L31 86 L30 72Z', { bevel: 4, tex: T.cloth }); creases(p, '#6e1f2c', 1, [[[38, 65], [37, 82]], [[46, 65], [47, 84]]]);
      shape(p, '#5b3a30', 'M29 60 Q42 65 55 60 V64 Q42 69 29 64Z', { bevel: 2 }); shape(p, '#b98a3e', 'M39 62 h6 v6 h-6Z', { bevel: 1.5, sheen: .5 });
      // dark hollow, then ribs
      shape(p, '#331a2a', 'M30 34 Q42 30 54 34 L53 50 Q42 58 31 50Z', { bevel: 0 });
      strokes(p, old, 4, [[[42, 34], [42, 56]]], { bevel: 2 });
      p.with({ x: 42, y: 35 }, () => ribs(p, 14, 4, 5.6, bone));
      strokes(p, bone, 3.2, [[[28, 33], [36, 31], [42, 34], [48, 31], [56, 33]]], { bevel: 2 });
      // sword arm
      const arm = (sx, sy, ex, ey, hx, hy) => { strokes(p, bone, 3.6, [[[sx, sy], [ex, ey]], [[ex, ey], [hx, hy]]], { bevel: 2.2 }); ovals(p, bone, [[sx, sy, 4.4, 4], [ex, ey, 3.2, 3]], { bevel: 3 }); };
      if (A) { arm(57, 35, 68, 40, 72, 27); strokes(p, bone, 2.6, [[[68, 24], [73, 22], [77, 25]], [[68, 28], [73, 26], [77, 29]]], { bevel: 1.5 }); }
      else { arm(57, 35, 63, 50, 69, 60); sword(70, 62, .28); strokes(p, bone, 2.6, [[[66, 60], [70, 59], [74, 62]], [[65, 63], [69, 63], [73, 65]], [[65, 66], [69, 67], [72, 68]]], { bevel: 1.5 }); }
      // pauldron
      shape(p, rust, 'M50 36 Q50 26 59 27 Q67 29 66 39 L62 37 L59 41 L55 37Z', { bevel: 4, sheen: .3, tex: T.rust });
    });
    // coffin lid
    p.with(A ? { x: 14, y: 54, rot: -.32 } : { x: 19, y: 56 + y, rot: -.07 }, () => {
      shape(p, '#8a5a3a', 'M-9 -26 H9 L16 -14 L9 32 H-9 L-16 -14Z', { bevel: 3, tex: T.wood });
      creases(p, '#4b2c26', 1, [[[-5, -25], [-7, 8], [-5, 31]], [[5, -25], [6, 8], [5, 31]]]);
      shape(p, '#c9a14c', 'M-2 -20 H2 V-13 H8 V-9 H2 V8 H-2 V-9 H-8 V-13 H-2Z', { bevel: 1.5, sheen: .5 });
      dots(p, '#d8c9a4', [[-9, -24, 2], [8, -24, 2], [-14, -14, 2], [13, -14, 2], [-8, 28, 2], [7, 28, 2]]);
      creases(p, '#321a1e', 1.4, [[[8, 2], [3, 8], [9, 14]], [[-13, -6], [-8, -2]]]);
    });
    // skull and helmet
    p.with({ x: A ? 41 : 43, y: (A ? 17 : 18) + y, rot: A ? -.12 : .05, sx: .86, sy: .82 }, () => {
      skull(p, { color: bone, open: A ? 8 : o.alt ? 2 : 0, tex: T.bone });
      shape(p, rust, 'M-15 -6 C-15 -20 -7 -25 1 -25 C10 -25 16 -19 16 -8 L14 -7 Q0 -12 -14 -4Z', { bevel: 6, sheen: .45, tex: T.rust });
      shape(p, '#7e4632', 'M-20 -4 Q0 -14 20 -9 L20 -6 Q0 -10 -19 -0Z', { bevel: 2, sheen: .4 }); dots(p, '#e0a070', [[-13, -7, 1], [-4, -9, 1], [6, -10, 1], [14, -9, 1]]);
      spikes(p, INK, [[6, -24, 9, -15, 4]], DETAIL);
      eye(p, -5.6, .6, 2, '#58e0ff', false, 8); eye(p, 6, 1, 2, '#58e0ff', false, 8);
    });
  }

  /* Boss. Rings the bell, digs the hole, does not check first. */
  function sexton(p, o) {
    const A = o.att, coat = '#4f6b4a', dcoat = '#33473a', bronze = '#c08a3c', skin = '#d8c9a2', y = o.b;
    const spade = (x, yy, rot, s, len) => p.with({ x, y: yy, rot, sx: s, sy: s }, () => {
      strokes(p, '#8a5c3a', 5, [[[0, -30], [0, len]]], { bevel: 2.6, tex: T.wood });
      shape(p, '#8f949c', 'M-14 -34 L-15 -64 Q-10 -76 0 -80 Q10 -76 15 -64 L14 -34 L5 -32 L4 -20 H-4 L-5 -32Z', { bevel: 5, sheen: .7, tex: T.rust });
      wash(p, '#7a4630', 'M-14 -60 Q-2 -70 14 -62 L10 -78 H-10Z', .55); creases(p, '#4d4a58', 1.5, [[[0, -30], [0, -62]]]); creases(p, '#e3e6e4', 1, [[[-13, -62], [-9, -73], [0, -78]]]);
      dots(p, '#7c2230', [[-9, -70, 5, 4], [-5, -66, 3, 7], [4, -72, 4, 3], [6, -69, 2, 5]]);
    });
    p.with({ y: y * .5 }, () => {
      // the church bell strapped to his back, cracked
      p.with({ x: 111, y: 32, rot: A ? -1.12 : o.alt ? -.86 : -.8 }, () => {
        strokes(p, '#8d6230', 4.5, [[[-6, -22], [-6, -30], [0, -33], [6, -30], [6, -22]]], { bevel: 2.4, sheen: .4 });
        shape(p, bronze, 'M-12 -22 Q0 -29 12 -22 C17 -12 16 2 21 12 L29 20 Q0 32 -29 20 L-21 12 C-16 2 -17 -12 -12 -22Z', { bevel: 10, sheen: .6, tex: (a, b) => T.rust(a, b) * .6 });
        shape(p, '#2c1620', 'M-25 20 Q0 12 25 20 Q0 30 -25 20Z', { bevel: 0 }); p.limb(1, 18, 2, 27, 2, 4, '#8f949c', { bevel: 3, sheen: .5 });
        creases(p, '#7a4f28', 1.6, [[[-16, -12], [0, -16], [16, -12]], [[-22, 11], [0, 5], [22, 11]]]); creases(p, '#f3cf7c', 1, [[[-16, -14], [0, -18], [16, -14]], [[-21, 9], [0, 3], [21, 9]]]);
        wash(p, '#4f9a84', 'M-15 -10 L-9 -12 L-10 2 L-17 5Z M10 -12 L14 -10 L18 8 L12 4Z', .5);
        creases(p, INK, 1.4, [[[12, 14], [9, 4], [13, -2], [9, -9]]]);
      });
      // boots
      shape(p, '#4a3230', 'M40 158 V146 Q50 140 66 146 L68 158Z M80 158 V146 Q94 140 106 147 L108 158Z', { bevel: 4, sheen: .3 });
      if (!A) spade(22, 82, -.04, .9, 84);
      // coat skirts
      shape(p, dcoat, 'M42 96 H104 L108 144 L98 150 L90 144 L80 151 L72 143 L62 151 L52 145 L42 150 L36 142Z', { bevel: 8, tex: T.cloth, dark: .2 });
      shape(p, coat, 'M34 64 Q28 100 24 146 L34 141 L40 152 L50 144 L58 150 L66 100 L70 60Z', { bevel: 11, tex: T.cloth }); shape(p, coat, 'M112 64 Q120 100 122 142 L112 140 L106 151 L96 143 L88 150 L80 100 L76 60Z', { bevel: 11, tex: T.cloth, dark: .1 });
      creases(p, '#263529', 1.5, [[[46, 100], [42, 124], [40, 148]], [[56, 104], [52, 128], [50, 142]], [[100, 100], [104, 124], [106, 146]], [[90, 106], [94, 130], [96, 142]]]);
      // waistcoat
      shape(p, '#7a3340', 'M60 62 H86 L82 108 L73 114 L64 108Z', { bevel: 5, tex: T.cloth }); dots(p, BONE, [[72, 76, 3], [72, 85, 3], [72, 94, 3], [72, 103, 3]]);
      // belt, keys, a skull he is minding for someone
      shape(p, '#5a3a2c', 'M36 104 Q73 116 112 104 L113 111 Q73 124 35 111Z', { bevel: 3, sheen: .2 }); shape(p, '#d0a24a', 'M67 109 H79 V121 H67Z M70 112 V118 H76 V112Z', { bevel: 2, sheen: .5 });
      p.with({ x: 97, y: 124, sx: .55, sy: .55, rot: -.15 }, () => skull(p, { color: '#dccda8' }));
      strokes(p, '#d0a24a', 1.6, [[[48, 113], [43, 119], [46, 126], [53, 125], [54, 118], [48, 113]], [[45, 126], [42, 137]], [[49, 127], [50, 139]], [[53, 125], [58, 135]]], { bevel: 1, sheen: .4 }); dots(p, '#d0a24a', [[40, 134, 2, 3], [51, 136, 3, 3], [58, 132, 3, 2]], FLAT);
      // capelet
      shape(p, '#5d7c55', 'M26 78 C24 58 42 48 60 48 H88 C106 48 124 58 120 80 L110 76 L104 84 L94 76 L86 84 L74 72 L62 84 L52 76 L44 85 L36 77Z', { bevel: 9, tex: T.cloth });
      strokes(p, '#b59a6a', 3, [[[40, 54], [54, 70], [72, 82], [96, 98]]], { bevel: 2, tex: T.rings });
    });
    // right arm: the lantern
    const L = A ? [125, 82] : [124, 92 + y];
    p.limb(110, 66 + y, A ? 123 : 122, A ? 75 : 82 + y, 11, 8, coat, { bevel: 8, tex: T.cloth, dark: .1 });
    hand(p, L[0], L[1] - 5, A ? -.4 : 0, 1.1, skin, { len: .7, splay: .4 });
    p.with({ x: L[0] + (A ? 4 : 0), y: L[1] + 6, rot: A ? -.4 : o.alt ? .1 : -.04 }, () => {
      strokes(p, '#4e4650', 1.6, [[[-6, 12], [-6, 4], [0, 0], [6, 4], [6, 12]]], { bevel: 1 });
      shape(p, '#5d5560', 'M-9 12 L0 5 L9 12Z M-9 34 H9 V38 H-9Z', { bevel: 2, sheen: .5 }); shape(p, '#1f4a44', 'M-7 12 H7 V34 H-7Z', { bevel: 0 });
      p.glow(0, 24, 3, '#63e8bb', 24); flame(p, 0, 33, 9, 17, o.t, WITCHFIRE); p.glowPath('#2a7f6c', c => { c.rect(-7, 12, 1, 22); c.rect(6, 12, 1, 22); });
    });
    // head
    p.with({ x: 73, y: (A ? 47 : 52) + y, rot: A ? -.06 : 0 }, () => {
      const j = A ? 9 : 0;
      shape(p, '#33222c', 'M-22 -8 H22 L18 18 H-18Z', { bevel: 0 });
      shape(p, skin, `M-15 -10 H15 L15 4 L11 14 L8 ${22 + j} H-8 L-11 14 L-15 4Z`, { bevel: 7, tex: T.skin });
      if (A) shape(p, '#3c0f1c', 'M-6 12 Q0 9 6 12 C9 18 7 28 0 29 C-7 28 -9 18 -6 12Z', { bevel: 0 });
      // beard: grey ropes, some of them worms
      strokes(p, '#a8a59a', 4.4, [[[-11, 14 + j * .6], [-14, 26 + j], [-10, 38 + j]], [[-5, 19 + j], [-6, 32 + j], [-3, 46 + j]], [[5, 19 + j], [6, 33 + j], [2, 44 + j]], [[11, 14 + j * .6], [14, 27 + j], [9, 37 + j]]], { bevel: 2.4, tex: T.fur }); strokes(p, '#c9c5b4', 4, [[[0, 21 + j], [-1, 34 + j], [1, 50 + j]], [[-8, 17 + j], [-10, 29 + j], [-7, 42 + j]], [[8, 17 + j], [10, 30 + j], [6, 41 + j]]], { bevel: 2.2, tex: T.fur });
      if (!A) { strokes(p, '#c9c5b4', 4, [[[-1, 11], [-8, 12], [-14, 19]], [[1, 11], [8, 12], [14, 19]]], { bevel: 2 }); } else teeth(p, -5, 12, 5, 12, 4, 5, '#e8d59a', FLAT);
      strokes(p, '#d98a90', 2, [[[13, 27 + j], [17, 31 + j], [14, 36 + j], [18, 40 + j]]], { bevel: 1.5 });
      shape(p, skin, 'M-3 -3 L3 -3 L5 9 Q0 13 -5 9Z', { bevel: 3, light: .1 }); dots(p, '#7d5a50', [[-4, 9, 2, 1], [2, 9, 2, 1]]);
      ovals(p, INK, [[-8, 0, 5, 4], [8, 0, 5, 4]], { bevel: 0 });
      wash(p, '#2a1826', 'M-16 -11 H16 V-3 Q0 1 -16 -3Z', .75);
      // hat
      shape(p, '#4a3a4e', 'M-15 -14 L-12 -33 L-4 -36 L2 -33 L12 -37 L16 -14Z', { bevel: 6, tex: T.cloth }); shape(p, '#8a3440', 'M-16 -19 H16.5 L17 -12 H-17Z', { bevel: 2, tex: T.cloth });
      shape(p, '#55445a', 'M-38 -8 Q-28 -15 0 -15 Q28 -16 39 -11 Q30 -4 0 -4 Q-30 -3 -38 -8Z', { bevel: 3, tex: T.cloth }); spikes(p, INK, [[31, -6, 28, -12, 5]], DETAIL);
      flame(p, -18, -14, 5, 9, o.t + 1, FIRE); shape(p, '#e6dcc0', 'M-21 -15 H-15 V-8 H-21Z', { bevel: 2 });
      eye(p, -8, 1, 2.4, A ? '#ff6a3a' : '#7dffcf', false, 10); eye(p, 8, 1, 2.4, A ? '#ff6a3a' : '#7dffcf', false, 10);
    });
    // left arm: the spade
    if (A) {
      p.limb(34, 66, 20, 78, 13, 10, coat, { bevel: 9, tex: T.cloth });
      shape(p, dcoat, 'M9 74 L26 66 L34 78 L18 88Z', { bevel: 3 }); p.with({ x: 25, y: 84, rot: 2.42, sx: 1.4, sy: 1.02 }, () => spade(0, 0, 0, 1, 32)); fist(p, 24, 83, 2.42, 1.5, skin);
    } else { p.limb(34, 68 + y, 24, 92 + y, 12, 8.5, coat, { bevel: 9, tex: T.cloth }); shape(p, dcoat, `M14 ${90 + y} L33 ${93 + y} L31 ${101 + y} L14 ${98 + y}Z`, { bevel: 3 }); hand(p, 22, 98 + y, .1, 1.3, skin, { splay: .2, len: .75 }); }
  }

  def('bonerat', 110, 97, 0.78, '#8f7ac0', bonerat, 21, 9);
  def('shambler', 96, 114, 1.05, '#6f86b8', shambler, 6, 6);
  def('gravebat', 112, 90, .78, '#a07ad0', gravebat, 5);
  def('skeleton', 106, 133, 1.19, '#6fa0c0', skeleton, 25, 8);
  def('sexton', 160, 160, 1.26, '#63b8a0', sexton, 2, 5);

  /* ================= biome 1: Root Cellar ================= */

  /* A rose, if roses had been raised badly. */
  function thornling(p, o) {
    const A = o.att, vine = '#5f9142', dvine = '#3c6438', thorn = '#e0b27a', rose = '#c9304a', y = o.b;
    // bowed bramble legs ending in roots
    const legs = A ? [[[30, 56], [12, 46], [8, 74]], [[36, 58], [24, 58], [24, 75]], [[48, 58], [60, 58], [60, 75]], [[54, 56], [72, 46], [76, 74]]]
      : [[[30, 54], [10, 48], [9, 74]], [[36, 56], [24, 62], [27, 75]], [[48, 56], [60, 62], [57, 75]], [[54, 54], [74, 48], [75, 74]]];
    strokes(p, dvine, 5, legs, { bevel: 3, tex: T.bark });
    strokes(p, dvine, 2, legs.flatMap(l => { const [x, yy] = l[2]; return [[[x, yy - 4], [x - 6, yy + 1]], [[x, yy - 4], [x + 6, yy + 1]]]; }), { bevel: 1.5 });
    spikes(p, thorn, [[15, 50, 11, 42, 3.5], [8, 60, 1, 58, 3.5], [69, 50, 73, 42, 3.5], [76, 60, 83, 58, 3.5], [25, 66, 19, 64, 3], [59, 66, 65, 64, 3]], { bevel: 1 });
    p.with({ y }, () => {
      // the tangle
      shape(p, '#2b4030', 'M26 44 Q42 36 58 44 Q64 56 54 64 Q42 70 30 64 Q20 56 26 44Z', { bevel: 6 });
      strokes(p, vine, 5, [[[26, 48], [38, 60], [56, 60], [62, 50]], [[22, 56], [34, 46], [52, 50], [58, 64]]], { bevel: 2.6, tex: T.skin });
      strokes(p, '#7fae52', 4, [[[30, 64], [40, 54], [54, 44]], [[28, 52], [42, 66], [54, 56]]], { bevel: 2.2, tex: T.skin });
      spikes(p, thorn, [[30, 48, 25, 42, 3], [40, 56, 38, 49, 3], [52, 60, 56, 67, 3.4], [33, 62, 29, 69, 3], [46, 50, 49, 44, 3], [58, 54, 65, 55, 3]], { bevel: 1 });
      // arms
      const arms = A ? [[[27, 48], [10, 40], [7, 22]], [[57, 48], [74, 40], [77, 22]]] : [[[27, 50], [14, 54], [16, 40]], [[57, 50], [72, 56], [70, 42]]];
      strokes(p, vine, 4, arms, { bevel: 2.4, tex: T.skin });
      arms.forEach((a, i) => { const [x, yy] = a[2], s = i ? 1 : -1; spikes(p, thorn, [[x, yy + 1, x - 6, yy - 7, 3.6], [x, yy, x + (A ? 1 : 0), yy - 10, 3.6], [x, yy + 1, x + 6, yy - 6, 3.6], [x + s * 3, yy + 9, x + s * 9, yy + 7, 3]], { bevel: 1.2 }); });
    });
    // the head
    p.with({ x: 42, y: (A ? 26 : 27) + y, rot: o.alt ? .05 : A ? 0 : -.03, sx: A ? 1.1 : 1, sy: A ? 1.1 : 1 }, () => {
      const petal = (r, l, w, c, op, d) => p.with({ rot: r }, () => shape(p, c, `M-3 -2 C${-w} ${-l * .35} ${-w * 1.05} ${-l * .95} ${-w * .25} ${-l} L0 ${-l - 2.5} L${w * .3} ${-l * .98} C${w * 1.05} ${-l * .9} ${w} ${-l * .35} 3 -2Z`, Object.assign({ bevel: 4, dark: d }, op)));
      // sepals
      for (const r of [-2.5, -1.7, 1.8, 2.6, 3.14]) p.with({ rot: r }, () => shape(p, vine, 'M-4 -10 Q-6 -20 0 -29 Q6 -20 4 -10Z', { bevel: 2.5 }));
      if (A) {
        for (let i = 0; i < 7; i++) petal(i * .9 + .1, 25, 13, '#a32440', null, i % 2 ? .25 : .1);
        for (let i = 0; i < 6; i++) petal(i * 1.047 + .5, 19, 11, rose, null, i > 1 && i < 5 ? .15 : 0);
        p.ellipse(0, 1, 13, 12.5, '#4a0f22', { bevel: 3 }); p.ellipse(0, 2, 7.5, 7, '#1d0714', { bevel: 0 });
        const t = []; for (let i = 0; i < 13; i++) { const a = i * 6.283 / 13 + .2; t.push([Math.cos(a) * 13, 1 + Math.sin(a) * 12.5, Math.cos(a) * (i % 2 ? 6.5 : 8), 1 + Math.sin(a) * (i % 2 ? 6 : 7.5), 5]); }
        spikes(p, '#ffe9bd', t, { bevel: 1.5, light: .2 });
        eye(p, -9, -17, 2.2, '#ffd63d', false, 8); eye(p, 9, -17, 2.2, '#ffd63d', false, 8);
      } else {
        petal(-1.15, 23, 13, '#9c2340'); petal(1.15, 23, 13, '#9c2340', null, .1); petal(-.45, 25, 13, '#b52a45'); petal(.5, 25, 13, '#b52a45', null, .1);
        petal(-2.3, 17, 13, '#a32440', null, .1); petal(2.3, 17, 13, '#a32440', null, .2);
        shape(p, rose, 'M-15 -2 C-17 -14 -9 -20 0 -20 C9 -20 17 -14 15 -2 C14 11 7 17 0 17 C-7 17 -14 11 -15 -2Z', { bevel: 8 });
        shape(p, '#e0566a', 'M-9 -14 C-4 -20 7 -19 9 -12 C9 -6 2 -4 -3 -7 C-6 -9 -4 -13 1 -12', { bevel: 3 }); creases(p, '#7c1732', 1.2, [[[-9, -13], [-1, -17], [6, -14], [6, -9], [0, -8], [-2, -11]], [[-15, -4], [-9, -9], [0, -4], [9, -9], [15, -4]]]);
        shape(p, '#240a18', 'M-14 -3 Q-8 -8 0 -2 Q8 -8 14 -3 Q12 4 0 3 Q-12 4 -14 -3Z', { bevel: 0 });
        shape(p, '#3a0c1c', 'M-10 7 Q0 11 10 7 Q7 15 0 15 Q-7 15 -10 7Z', { bevel: 0 }); teeth(p, -8, 8, 8, 8, 6, 5, '#ffe9bd', FLAT);
        eye(p, -7, -1, 2, '#ffd63d', o.alt, 7); eye(p, 7, -1, 2, '#ffd63d', o.alt, 7);
      }
    });
    if (A) dots(p, rose, [[4, 8, 3, 2], [79, 12, 2, 3], [70, 4, 3, 2], [14, 3, 2, 2]], { bevel: 0, edge: false });
  }

  /* Slow, damp, and extremely sorry about the spores. */
  function mycelid(p, o) {
    const A = o.att, cap = '#d9772f', flesh = '#dccba0', y = o.b;
    // shuffling root feet
    strokes(p, '#a8926c', 4.5, [[[36, 92], [24, 98], [14, 103]], [[42, 94], [36, 101], [30, 103]], [[52, 94], [56, 101], [62, 103]], [[58, 92], [70, 97], [80, 103]], [[47, 94], [46, 103]]], { bevel: 2.4, tex: T.bark });
    // far arm
    const claw = (x, yy, rot, s, d) => p.with({ x, y: yy, rot, sx: s, sy: s }, () => strokes(p, '#c4ae80', 2.6, [[[0, 0], [-5, 7], [-8, 15]], [[0, 0], [-1, 9], [-3, 19]], [[0, 0], [3, 9], [3, 18]], [[0, 0], [6, 5], [9, 11]]], { bevel: 1.8, dark: d }));
    p.with({ y }, () => {
      if (A) p.tube([[62, 56], [77, 60], [85, 46]], 5.5, 3.5, flesh, { tex: T.bark, dark: .1 });
      else { p.tube([[62, 54], [74, 62], [75, 76]], 5.5, 3.2, flesh, { tex: T.bark, dark: .1 }); claw(75, 75, -.1, .95, .1); }
      // trunk, swelling at the base
      shape(p, flesh, 'M33 38 C32 56 26 74 25 90 Q34 99 46 97 Q60 99 68 90 C67 74 62 56 60 38Z', { bevel: 13, tex: T.bark });
      creases(p, '#9c8258', 1, [[[36, 62], [33, 78], [33, 92]], [[45, 72], [44, 84], [46, 94]], [[56, 62], [59, 78], [60, 92]], [[50, 70], [52, 82]]]);
      // frilled ring, like a collar
      shape(p, '#efe2ba', 'M28 58 Q46 50 65 58 L69 66 L63 71 L58 66 L53 74 L47 67 L41 74 L36 66 L30 71 L25 66Z', { bevel: 4, tex: T.cloth });
      creases(p, '#b59a68', 1, [[[34, 58], [32, 68]], [[41, 56], [41, 71]], [[48, 56], [48, 66]], [[55, 56], [56, 70]], [[61, 58], [63, 68]]]);
      // shelf fungus and moss on the hip
      ovals(p, '#b9573a', [[27, 80, 8, 3.6], [25, 86, 6, 3]], { bevel: 2.6 }); ovals(p, '#f0dcae', [[27, 82.4, 7, 1.2], [25, 88, 5, 1]], DETAIL);
      wash(p, '#6f8f48', 'M50 97 Q58 82 69 84 L70 98Z', .55);
      // face: hollows, sagging
      shape(p, '#ead9ae', 'M35 34 H59 L58 52 Q47 60 37 52Z', { bevel: 6, tex: T.skin });
      shape(p, '#2a1622', 'M36 39 Q42 36 46 41 L44 51 Q39 52 37 47Z M50 41 Q54 36 59 39 L58 48 Q55 53 51 50Z', { bevel: 0 });
      creases(p, '#9c8258', 1, [[[38, 49], [40, 53]], [[56, 50], [54, 54]], [[48, 41], [47, 47]]]);
      if (A) { shape(p, '#2a1622', 'M42 51 Q47 47 53 51 L54 63 Q48 70 41 63Z', { bevel: 0 }); p.glow(47.5, 58, 2, '#b9f25c', 9); } else shape(p, '#2a1622', 'M43 53 Q47 51 52 54 L50 56 Q47 54 44 56Z', { bevel: 0 });
      eye(p, 41.5, 45, 2.1, '#c6ff5a', o.alt, 8); eye(p, 54.5, 45, 2.1, '#c6ff5a', o.alt, 8);
      // near arm
      if (A) p.tube([[32, 56], [15, 62], [8, 48]], 6.5, 4.4, flesh, { tex: T.bark });
      else { p.tube([[32, 54], [18, 62], [17, 74]], 6.5, 4, flesh, { tex: T.bark }); claw(17, 73, .15, 1.2, 0); }
      // cap
      p.with({ x: 47, y: A ? 23 : 26, rot: A ? .12 : -.1, sy: A ? 1.05 : o.alt ? .97 : 1 }, () => {
        shape(p, '#7a4a58', 'M-38 0 Q0 -10 38 0 Q28 11 0 12 Q-28 11 -38 0Z', { bevel: 3 });
        const g = []; for (let i = -8; i <= 8; i++) g.push([[i * 2.2, 0], [i * 4.1, 10 - Math.abs(i) * .7]]); creases(p, '#e8c59a', 1, g);
        shape(p, '#2a1622', 'M-12 1 Q0 -2 12 1 L10 7 Q0 9 -10 7Z', { bevel: 0, alpha: .6, clip: true });
        shape(p, cap, 'M-42 2 C-42 -16 -22 -30 2 -30 C26 -30 43 -14 42 2 C41 8 34 4 26 4 Q0 -4 -26 5 C-34 6 -41 8 -42 2Z', { bevel: 15, tex: T.skin });
        ovals(p, '#f4e6c0', [[-20, -14, 7, 5], [6, -20, 8.5, 5], [26, -10, 5, 5.5], [-4, -7, 4.6, 2.6], [-34, -3, 3, 3.4], [15, -5, 3, 2], [-9, -25, 3, 1.8], [36, -1, 2, 2.6]], { bevel: 2.6 });
        wash(p, '#7c2f34', 'M-42 3 Q-20 -2 0 -3 Q22 -3 42 2 L41 9 Q20 0 0 0 Q-22 0 -41 9Z', .55);
        // one of the children
        shape(p, flesh, 'M17 -24 L18 -32 H22 L23 -23Z', { bevel: 2 }); shape(p, '#c9402f', 'M11 -30 C12 -39 28 -40 30 -28 Q20 -28 11 -30Z', { bevel: 3 }); dots(p, '#f4e6c0', [[17, -34, 2, 2], [22, -35, 2, 2], [25, -31, 2, 1]]);
      });
      if (A) { claw(8, 47, 3.3, 1.35, 0); claw(85, 46, 2.95, 1.15, .1); }
    });
    // spores
    const sp = A ? [[8, 60], [22, 66], [38, 74], [58, 76], [72, 66], [86, 58], [30, 84], [66, 86], [14, 80], [80, 78]] : o.alt ? [[12, 56], [80, 52], [70, 62]] : [[14, 50], [78, 58], [84, 46]];
    sp.forEach(([x, yy], i) => p.glow(x, yy, i % 3 ? .9 : 1.5, '#b9f25c', A ? 6 : 4));
  }

  /* Somebody left a pitchfork in it. Somebody was very briefly brave. */
  function direboar(p, o) {
    const A = o.att, fur = '#a45c38', mane = '#5a2f34', tusk = '#efe0b8', y = A ? -6 : o.b;
    // hind legs
    p.mirror(58, () => { p.limb(88, 60, 90, 82, 9, 5, fur, { dark: .45, tex: T.fur }); shape(p, '#4a3438', 'M84 82 H96 L98 91 H83Z', { bevel: 2 }); });
    // pitchfork
    p.with({ x: 88, y: 26 + y, rot: .62 }, () => { strokes(p, '#a77a48', 3, [[[0, 6], [0, -38]]], { bevel: 1.6, tex: T.wood }); strokes(p, '#9a9aa6', 2, [[[-6, 10], [-6, 2], [0, 0], [6, 2], [6, 10]]], { bevel: 1.2, sheen: .5 }); });
    p.with({ y }, () => {
      const m = []; for (let i = 0; i < 17; i++) { const a = -2.72 + i * .145, r = 45; m.push([58 + Math.cos(a) * r * 1.02, 48 + Math.sin(a) * 38, 58 + Math.cos(a) * r * 1.2 + (i % 2 ? 2 : -2), 48 + Math.sin(a) * (48 + (i % 3) * 3), 8]); }
      spikes(p, mane, m, { bevel: 2 });
      shape(p, fur, 'M10 58 C6 30 28 10 58 10 C88 10 110 30 106 58 C104 76 90 80 58 80 C26 80 12 76 10 58Z', { bevel: 20, tex: T.fur, dark: .1 });
      const m2 = []; for (let i = 0; i < 13; i++) { const a = -2.5 + i * .155; m2.push([58 + Math.cos(a) * 30, 44 + Math.sin(a) * 24, 58 + Math.cos(a) * 37, 42 + Math.sin(a) * (34 + (i % 3) * 2), 7]); }
      spikes(p, '#7a4038', m2, { bevel: 2 });
      // cellar growths and an old wound
      strokes(p, '#6e8c44', 2, [[[88, 34], [96, 44], [94, 58], [101, 66]], [[96, 44], [103, 48]]], { bevel: 1.4 }); ovals(p, '#d8c594', [[97, 34, 4, 2.4], [102, 40, 3, 2]], { bevel: 2 });
      creases(p, '#6b2230', 1.6, [[[16, 46], [24, 56]], [[20, 42], [28, 53]], [[14, 54], [20, 62]]]);
    });
    // front legs
    const lf = A ? [[28, 60, 11, 78], [88, 60, 104, 77]] : [[32, 62, 28, 82], [84, 62, 88, 82]];
    lf.forEach(([a, b, c, d], i) => { p.limb(a, b, c, d, 12, 6.5, fur, { bevel: 9, tex: T.fur, dark: i ? .15 : 0 }); spikes(p, mane, [[c - 5, d - 3, c - 6, d + 5, 5], [c, d - 2, c, d + 7, 5], [c + 5, d - 3, c + 6, d + 5, 5]], { bevel: 1.5 }); p.with({ x: c, y: d, rot: A ? (i ? -.16 : .16) : 0, sx: A ? 1.3 : 1, sy: A ? 1.3 : 1 }, () => { shape(p, '#55403f', 'M-7 3 H7 L8.5 10 H-8.5Z', { bevel: 2, sheen: .3 }); creases(p, '#22131a', 1.4, [[[0, 3], [0, 10]]]); }); });
    // head
    p.with({ x: 56, y: A ? 44 : 48 + y * 1.5, rot: A ? .1 : o.alt ? -.045 : 0, sx: A ? 1.36 : 1, sy: A ? 1.36 : 1 }, () => {
      shape(p, fur, 'M-18 -16 C-30 -20 -36 -30 -34 -36 C-26 -34 -16 -28 -11 -20Z M18 -16 C30 -20 36 -30 32 -35 L27 -30 L26 -34 C20 -31 14 -26 11 -20Z', { bevel: 4, dark: .1 });
      shape(p, '#c77a68', 'M-19 -19 C-26 -23 -30 -29 -30 -32 C-24 -30 -18 -26 -15 -21Z M19 -19 C24 -21 28 -25 27 -27 L24 -26 C20 -25 17 -23 15 -21Z', { bevel: 2, dark: .15 });
      if (A) { shape(p, fur, 'M-16 12 L-13 32 Q0 41 13 32 L16 12Z', { bevel: 5, dark: .25 }); shape(p, '#571222', 'M-13 10 H13 L10 30 Q0 36 -10 30Z', { bevel: 0 }); shape(p, '#d86a72', 'M-6 22 Q0 18 6 22 L6 30 Q0 34 -6 30Z', { bevel: 2 }); teeth(p, -9, 32, 9, 32, 6, -5, tusk, FLAT); }
      shape(p, fur, 'M-22 -10 C-22 -22 -10 -26 0 -26 C10 -26 22 -22 22 -10 C22 2 16 8 15 16 Q0 24 -15 16 C-16 8 -22 2 -22 -10Z', { bevel: 12, tex: T.fur });
      spikes(p, mane, [[-9, -22, -12, -32, 6], [-3, -23, -3, -35, 7], [4, -23, 5, -33, 7], [10, -22, 14, -31, 6], [-6, -20, -7, -10, 6], [1, -20, 1, -8, 7], [7, -20, 8, -11, 6]], { bevel: 2 });
      creases(p, '#6e3830', 1.2, [[[-9, 2], [0, -1], [9, 2]], [[-10, 6], [0, 3], [10, 6]]]);
      // snout, ring
      shape(p, '#d98e7a', 'M-14 9 Q0 3 14 9 Q17 18 10 22 Q0 25 -10 22 Q-17 18 -14 9Z', { bevel: 5, sheen: .35 }); ovals(p, '#4a1826', [[-6, 14, 2.6, 3.6], [6, 14, 2.6, 3.6]], { bevel: 0 });
      strokes(p, '#d9a94a', 2, [[[-4, 19], [-5, 25], [0, 28], [5, 25], [4, 19]]], { bevel: 1.2, sheen: .6 });
      // tusks, one broken
      p.tube([[-14, 18], [-25, 19], [-29, 6], [-26, -5]], 4.2, 1, tusk, { bevel: 3 }); p.tube([[14, 18], [24, 19], [27, 9]], 4.2, 2.6, tusk, { bevel: 3 }); spikes(p, tusk, [[25.5, 10, 26, 4, 3], [28, 10, 30, 6, 2.6]], { bevel: 1 }); p.tube([[-10, 20], [-15, 14], [-15, 9]], 2.4, .8, tusk, { bevel: 2 }); p.tube([[10, 20], [15, 14], [15, 8]], 2.4, .8, tusk, { bevel: 2 });
      shape(p, INK, 'M-19 -9 L-9 -5 L-11 0 L-18 -3Z M19 -9 L9 -5 L11 0 L18 -3Z', { bevel: 0 });
      eye(p, -13.5, -4, 1.8, '#ff4a2c', o.alt, 8); eye(p, 13.5, -4, 1.8, '#ff4a2c', o.alt, 8);
    });
  }

  /* Keeps a turnip lit so the potatoes can see her coming. */
  function rootwitch(p, o) {
    const A = o.att, moss = '#7d9440', dress = '#8a5a8c', skin = '#b98a62', root = '#d6c39a', y = o.b;
    const turnip = (x, yy, r) => p.with({ x, y: yy, rot: r }, () => {
      strokes(p, '#6a4a38', 1.4, [[[0, -18], [0, -9]]], FLAT);
      strokes(p, '#7da84a', 2, [[[0, -8], [-5, -13], [-8, -11]], [[0, -8], [4, -14], [8, -13]]], { bevel: 1.4 });
      shape(p, '#efe0cc', 'M-11 -1 C-11 -9 -4 -9 0 -8 C4 -9 11 -9 11 -1 C11 7 4 10 1 13 L0 19 L-1 13 C-4 10 -11 7 -11 -1Z', { bevel: 6 }); wash(p, '#c4568c', 'M-12 -1 Q0 3 12 -1 V-12 H-12Z', .75);
      p.glow(0, 2, 1, '#ff9a34', 14);
      p.glowPath('#ff8a2a', c => { c.moveTo(-7, -3); c.lineTo(-2, 0); c.lineTo(-7, 2); c.closePath(); c.moveTo(7, -3); c.lineTo(2, 0); c.lineTo(7, 2); c.closePath(); c.moveTo(-6, 5); c.lineTo(-3, 4); c.lineTo(-1, 6); c.lineTo(1, 4); c.lineTo(3, 6); c.lineTo(6, 4); c.lineTo(3, 9); c.lineTo(-3, 9); c.closePath(); });
      p.glowPath('#ffe07a', c => { c.rect(-5, -1, 2, 2); c.rect(3, -1, 2, 2); c.rect(-2, 7, 4, 1); });
    });
    // staff behind
    const staff = () => { p.tube(A ? [[76, 108], [82, 70], [84, 40], [82, 22], [90, 10], [102, 10], [105, 19]] : [[80, 109], [83, 70], [82, 40], [84, 22], [91, 10], [101, 10], [104, 19]], 3.2, 1.8, '#8a6242', { bevel: 2.6, tex: T.wood }); strokes(p, '#8a6242', 2, [[[84, 26], [76, 20], [75, 12]], [[82, 46], [89, 42]]], { bevel: 1.5 }); };
    staff();
    // dress of dried petals and mud, roots for feet
    strokes(p, skin, 3.4, [[[34, 100], [24, 106], [14, 110]], [[44, 102], [42, 110]], [[56, 102], [66, 107], [72, 111]]], { bevel: 2, tex: T.bark });
    p.with({ y }, () => {
      shape(p, dress, 'M32 56 Q24 80 18 104 L26 101 L31 107 L38 101 L45 108 L52 101 L59 107 L64 101 L71 104 Q68 78 60 56Z', { bevel: 10, tex: T.cloth }); creases(p, '#51305c', 1.4, [[[34, 72], [28, 100]], [[42, 76], [39, 102]], [[51, 76], [53, 100]], [[58, 72], [64, 100]]]);
      wash(p, '#4a3428', 'M16 96 Q44 88 74 96 V110 H16Z', .5);
      dots(p, '#c08abf', [[30, 84, 6, 1], [30, 84, 1, 5], [35, 84, 1, 5], [30, 89, 6, 1], [54, 90, 5, 1], [54, 90, 1, 4], [59, 90, 1, 4]]);
      // belt of drying things
      strokes(p, '#d8c08a', 2, [[[28, 70], [45, 76], [63, 70]]], { bevel: 1.2, tex: T.rings }); spikes(p, '#d9823a', [[35, 73, 34, 85, 5], [39, 74, 39, 84, 4]], { bevel: 1.5 }); strokes(p, '#7da84a', 1.2, [[[35, 73], [33, 70]], [[39, 74], [41, 70]]], FLAT); ovals(p, '#efe6d0', [[52, 78, 3.6, 3.4]], { bevel: 2 }); dots(p, INK, [[50, 77, 1, 2], [53, 77, 1, 2]]);
      // shawl
      shape(p, moss, 'M20 58 C16 38 28 28 46 28 C64 28 74 38 71 58 L64 68 L58 62 L52 74 L45 65 L39 74 L33 63 L26 70Z', { bevel: 10, tex: T.fur }); dots(p, '#b5c96a', [[28, 48, 2], [36, 60, 2], [60, 52, 2], [54, 64, 1], [24, 58, 1], [66, 58, 1], [44, 56, 1]]);
      strokes(p, '#a9bd5c', 1, [[[30, 62], [27, 76]], [[60, 62], [62, 74]], [[47, 66], [48, 80]]], FLAT);
      // staff arm
      p.limb(64, 46, A ? 78 : 76, A ? 50 : 56, 7, 4.5, moss, { tex: T.fur, dark: .1 }); 
    });
    fist(p, 83, A ? 50 : 56 + y, A ? -.05 : .02, 1.05, skin);
    p.with({ x: 104, y: 19, rot: A ? .34 : o.alt ? .1 : -.04 }, () => turnip(0, 18, 0));
    // casting arm: fingers that kept growing
    const f = A ? [[[14, 48], [7, 38], [8, 24]], [[15, 47], [13, 32], [16, 15]], [[17, 47], [21, 32], [26, 18]], [[18, 50], [26, 42], [33, 37]]] : [[[17, 74], [10, 80], [8, 93]], [[18, 75], [15, 85], [15, 99]], [[20, 75], [21, 86], [23, 97]], [[21, 73], [27, 80], [29, 88]]];
    p.limb(28, 46 + y, A ? 17 : 18, A ? 56 : 66 + y, 8, 5, moss, { tex: T.fur }); p.limb(A ? 17 : 18, A ? 57 : 66 + y, A ? 14 : 19, A ? 49 : 74, 3.8, 4.2, skin, { tex: T.bark }); strokes(p, skin, 2.6, f, { bevel: 1.8, tex: T.bark });
    if (A) { f.forEach(l => p.glow(l[2][0], l[2][1] - 1, 1.5, '#9dff57', 6)); flame(p, 20, 38, 12, 19, o.t, ['#3f8a2a', '#7fd63f', '#c9ff8a', '#f6ffd8']); }
    // head thrust forward
    p.with({ x: 43, y: (A ? 33 : 36) + y, rot: A ? -.08 : .06 }, () => {
      // twig crown and root hair
      strokes(p, '#7a5238', 2.6, [[[-10, -14], [-18, -24], [-16, -34]], [[-15, -20], [-24, -23]], [[9, -14], [16, -24], [14, -35]], [[14, -21], [22, -26]], [[0, -16], [-2, -28]]], { bevel: 1.6, tex: T.wood }); ovals(p, '#7da84a', [[-25, -24, 3, 2], [-16, -35, 2, 3], [23, -27, 3, 2]], { bevel: 1.5 });
      strokes(p, root, 3, A ? [[[-13, -4], [-24, 0], [-28, -10]], [[-13, 2], [-22, 10], [-30, 6]], [[13, -4], [24, -4], [27, -14]], [[13, 3], [23, 8], [30, 2]], [[12, 6], [17, 18], [25, 20]]] : [[[-13, -4], [-20, 8], [-17, 24]], [[-13, 2], [-16, 16], [-23, 28]], [[13, -4], [20, 8], [18, 26]], [[13, 3], [15, 18], [21, 30]]], { bevel: 1.8, tex: T.bark });
      if (A) { shape(p, skin, 'M-9 10 L-7 25 Q0 30 7 24 L9 10Z', { bevel: 3, dark: .15 }); shape(p, '#4a1222', 'M-6 10 H6 L5 22 Q0 25 -5 22Z', { bevel: 0 }); spikes(p, '#e8d9a0', [[-3, 22, -3, 17, 2.4], [3, 22, 3, 18, 2.4]], FLAT); }
      shape(p, skin, 'M-14 -4 C-15 -14 -8 -18 0 -18 C8 -18 15 -14 14 -4 C14 3 10 7 9 12 Q0 17 -8 12 C-10 7 -14 3 -14 -4Z', { bevel: 8, tex: T.bark });
      shape(p, moss, 'M-16 0 C-19 -16 -9 -22 0 -22 C10 -22 19 -15 16 0 L12 -7 L8 -11 L4 -9 L0 -13 L-4 -9 L-9 -11 L-12 -6Z', { bevel: 4, tex: T.fur });
      shape(p, INK, 'M-12 -4 Q-7 -8 -2 -3 Q-6 2 -11 0Z M12 -4 Q7 -8 2 -3 Q6 2 11 0Z', { bevel: 0 }); creases(p, '#7a4f38', 1, [[[-11, 3], [-6, 5], [-3, 3]], [[11, 3], [6, 5], [3, 3]], [[-8, 9], [-9, 13]]]);
      shape(p, '#cc9a6c', 'M-2 -4 L2 -4 L5 7 L3 15 L0 11 L-4 7Z', { bevel: 3 }); ovals(p, '#8fae4e', [[4, 9, 1.8, 1.6]], { bevel: 1.2 });
      if (!A) { creases(p, '#4a2028', 1.4, [[[-7, 12], [-3, 11]], [[4, 12], [8, 10]]]); spikes(p, '#e8d9a0', [[-5, 11, -5, 15, 2.2]], FLAT); }
      eye(p, -6.5, -2.5, 1.8, '#a6ff52', o.alt, 7); eye(p, 6.5, -2.5, 1.8, '#a6ff52', o.alt, 7);
    });
  }

  /* Boss. Has been down here since the first harvest and has saved you some. */
  function oldmother(p, o) {
    const A = o.att, tuber = '#c4935a', cream = '#e6dabd', red = '#c0424f', y = o.b, sprout = '#8fb850';
    // root legs, splayed like a spider that sat down
    strokes(p, '#8a5f3e', 7, [[[40, 108], [16, 104], [6, 140]], [[52, 118], [30, 122], [24, 142]], [[132, 108], [156, 104], [166, 140]], [[120, 118], [142, 122], [148, 142]]], { bevel: 4, tex: T.bark, dark: .1 });
    strokes(p, '#a87850', 5, [[[60, 124], [48, 132], [44, 143]], [[76, 128], [74, 143]], [[98, 128], [100, 143]], [[112, 124], [124, 132], [128, 143]]], { bevel: 3, tex: T.bark });
    strokes(p, '#8a5f3e', 2.4, [[[6, 136], [1, 143]], [[7, 136], [14, 143]], [[24, 138], [18, 143]], [[24, 138], [32, 143]], [[166, 136], [171, 143]], [[165, 136], [158, 143]], [[148, 138], [154, 143]], [[148, 138], [140, 143]]], { bevel: 1.5 });
    // back arms with knitting
    const needle = (x1, y1, x2, y2) => { p.limb(x1, y1, x2, y2, 1.6, .8, '#d8dde0', { bevel: 1.5, sheen: .8 }); ovals(p, red, [[x1, y1, 3]], { bevel: 2, sheen: .4 }); };
    if (A) { needle(12, 60, 34, 8); needle(158, 58, 138, 6); }
    p.with({ y }, () => {
      p.tube(A ? [[34, 78], [14, 70], [16, 50]] : [[34, 82], [14, 84], [20, 104]], 7, 4.4, tuber, { tex: T.bark, dark: .15 }); p.tube(A ? [[138, 78], [158, 70], [155, 48]] : [[138, 82], [158, 84], [151, 104]], 7, 4.4, tuber, { tex: T.bark, dark: .25 });
      if (A) { hand(p, 16, 52, 3.3, 1.2, '#a87850', { len: .8, splay: .8, claw: '#5a3a30' }); hand(p, 155, 50, 2.9, 1.2, '#a87850', { len: .8, splay: .8, claw: '#5a3a30' }); }
      // the tuber itself
      p.blob([[28, 72], [36, 40], [62, 24], [92, 20], [122, 30], [140, 56], [146, 88], [136, 116], [108, 130], [74, 132], [42, 122], [26, 100]], tuber, { bevel: 30, tex: (a, b) => T.skin(a, b) + (N2(a, b >> 1) > .75 ? -.8 : 0) });
      ovals(p, '#8f6238', [[38, 70, 5, 3], [132, 62, 5, 3], [136, 92, 4, 3], [44, 52, 4, 2], [120, 44, 4, 2]], { bevel: 1.6 });
      // shawl
      shape(p, '#6f4a72', 'M24 86 C22 70 30 62 40 60 C40 84 46 100 58 112 L48 128 C34 120 26 104 24 86Z M148 86 C150 70 142 62 132 60 C132 84 126 100 114 112 L124 128 C138 120 146 104 148 86Z', { bevel: 6, tex: (a, b) => (b % 4 === 0 ? -.7 : (a + (b >> 2 & 1) * 2) % 4 === 0 ? -.5 : .35) });
      strokes(p, '#b78ab0', 2, [[[41, 61], [42, 84], [48, 100], [59, 113]], [[131, 61], [130, 84], [124, 100], [113, 113]]], { bevel: 1.4 });
      // apron with the youngest in the pocket
      shape(p, '#7f9fb3', 'M56 110 Q86 120 116 110 L124 138 L114 134 L106 141 L96 135 L86 141 L76 135 L66 141 L58 134 L48 138Z', { bevel: 5, tex: (a, b) => ((a >> 2) + (b >> 2)) & 1 ? .5 : -.4 });
      shape(p, '#a9c2cc', 'M70 119 Q86 123 102 119 L99 134 Q86 138 73 134Z', { bevel: 2.5, tex: T.cloth });
      p.with({ y: o.alt ? 3 : 0 }, () => { p.blob([[77, 118], [82, 111], [91, 110], [96, 117], [95, 123], [78, 123]], '#d6a766', { bevel: 4 }); dots(p, INK, [[82, 115, 2, 2], [89, 115, 2, 2], [84, 119, 5, 1]]); strokes(p, sprout, 1.4, [[[87, 111], [88, 106], [92, 104]]], FLAT); }); if (o.alt) shape(p, '#a9c2cc', 'M70 121 Q86 125 102 121 L99 134 Q86 138 73 134Z', { bevel: 2.5, tex: T.cloth }); creases(p, '#d5e2e2', 1, [[[70, 120], [86, 124], [102, 120]]]);
      // face
      const my = A ? 74 : 86;
      if (A) {
        shape(p, '#a3693f', 'M48 78 C54 66 118 66 126 78 C130 102 118 126 87 126 C56 126 44 102 48 78Z', { bevel: 5, tex: T.skin }); shape(p, '#3c0d1c', 'M54 80 C62 72 112 72 120 80 C122 100 112 119 87 119 C62 119 52 100 54 80Z', { bevel: 0 });
        shape(p, '#b9485a', 'M68 108 Q86 92 106 108 Q100 118 87 118 Q74 118 68 108Z', { bevel: 5, sheen: .4 }); halo(p, 87, 92, 27, '#a8f04e', .9); teeth(p, 57, 77, 117, 77, 9, 13, '#efe0b0', { bevel: 1.8 });        spikes(p, '#efe0b0', [[60, 107, 61, 95, 7], [67, 113, 68, 104, 7], [75, 117, 75, 103, 8], [84, 119, 83, 109, 7], [92, 119, 93, 105, 8], [101, 117, 101, 107, 7], [109, 112, 108, 99, 8], [115, 105, 114, 97, 6]], { bevel: 1.8 });
      } else {
        shape(p, '#a3693f', 'M50 86 Q60 78 87 84 Q114 78 124 86 Q120 108 87 108 Q54 108 50 86Z', { bevel: 5, tex: T.skin }); shape(p, '#3c0d1c', 'M55 88 Q66 84 87 89 Q108 84 119 88 Q112 102 87 102 Q62 102 55 88Z', { bevel: 0 });
        spikes(p, '#efe0b0', [[62, 87, 61, 95, 6], [69, 88, 70, 98, 6], [84, 89, 83, 97, 6], [103, 87, 104, 98, 7], [111, 87, 111, 94, 5], [76, 102, 75, 94, 6], [92, 102, 93, 92, 7], [99, 101, 99, 95, 5]], { bevel: 1.8 });
      }
      creases(p, '#8a5834', 1.6, [[[47, my - 6], [43, my + 6], [47, my + 16]], [[127, my - 6], [131, my + 6], [127, my + 16]], [[64, 48], [76, 45]], [[96, 44], [110, 48]], [[62, 52], [70, 50]]]);
      shape(p, '#d5a468', `M80 ${A ? 58 : 66} Q87 ${A ? 54 : 60} 94 ${A ? 58 : 66} Q101 ${A ? 70 : 80} 87 ${A ? 71 : 82} Q73 ${A ? 70 : 80} 80 ${A ? 58 : 66}Z`, { bevel: 6, tex: T.skin });
      const ey = A ? 54 : 62;
      ovals(p, '#7a4a30', [[66, ey, 12, 9.5], [109, ey, 10, 8]], { bevel: 3 }); ovals(p, INK, [[66, ey + .5, 9, 6.5], [109, ey + .5, 7, 5.4]], { bevel: 0 });
      // little eyes, as potatoes will
      ovals(p, INK, [[52, ey - 9, 2.6, 2], [122, ey - 8, 2.6, 2], [86, ey - 10, 3, 2.2], [48, ey + 8, 2, 1.8]], { bevel: 0 });
      eye(p, 67, ey + .5, 4, '#b6ff5c', o.alt, 14); eye(p, 108, ey + .5, 3.2, '#b6ff5c', o.alt, 12); eye(p, 52, ey - 9, 1.1, '#e4ff9a', false, 4); eye(p, 122, ey - 8, 1.1, '#e4ff9a', o.alt, 4); eye(p, 86, ey - 10, 1.3, '#e4ff9a', false, 5);
      // mob cap
      shape(p, cream, 'M46 42 C38 20 58 4 86 3 C114 2 134 18 128 42 Q88 26 46 42Z', { bevel: 14, tex: T.cloth }); creases(p, '#a8977c', 1.4, [[[62, 34], [64, 22], [74, 10]], [[86, 30], [87, 18], [86, 6]], [[110, 33], [108, 22], [100, 10]], [[74, 31], [78, 22]], [[98, 31], [96, 22]]]);
      shape(p, red, 'M44 39 Q88 22 130 39 L131 45 Q88 29 43 45Z', { bevel: 2.5, tex: T.cloth });
      const fr = []; for (let i = 0; i <= 11; i++) { const t = i / 11, x = 40 + t * 94, yy = 48 - Math.sin(t * Math.PI) * 15; fr.push([x, yy, 5.6, 4.8]); } ovals(p, '#f2e9d2', fr, { bevel: 3 });
      shape(p, red, 'M120 34 L138 24 L140 38 L126 40 L136 52 L124 54 L118 40Z', { bevel: 3 }); ovals(p, '#dc6a70', [[122, 38, 4]], { bevel: 2.5 });
      // sprouts have come through the cap
      strokes(p, sprout, 2.6, [[[70, 14], [66, 5], [58, 3]], [[102, 10], [106, 2]], [[52, 26], [44, 18], [38, 20]]], { bevel: 1.6 }); ovals(p, '#b4d86a', [[57, 4, 4, 2.4], [37, 21, 3.6, 2.4], [109, 3, 3.6, 2.2]], { bevel: 1.6 });
      // knitting: a scarf that is mostly fingers
      if (!A) {
        shape(p, '#c9743c', 'M10 100 L30 100 L32 122 L26 136 L18 128 L12 134 L8 118Z', { bevel: 3, tex: (a, b) => (b % 3 === 0 ? -1 : a % 3 === 0 ? -.4 : .5) }); needle(4, 94, 38, 104); needle(36, 90, 8, 108); hand(p, 20, 98, -.5, 1.1, '#a87850', { len: .7, splay: .6 });
        p.with({ x: 153, y: 104, rot: .15 }, () => { shape(p, '#b9bdc4', 'M-3 -8 H16 V-34 H-1 Q-6 -20 -3 -8Z', { bevel: 3, sheen: .7, tex: T.rust }); dots(p, '#8a2430', [[2, -30, 4, 9], [9, -33, 3, 13], [5, -22, 2, 6]]); ovals(p, INK, [[12, -30, 1.6]], FLAT); p.limb(3, -7, 1, 10, 2.8, 3.2, '#6a4430', { bevel: 2.4 }); }); hand(p, 151, 100, .3, 1.1, '#a87850', { len: .7, splay: .2 });
      }
    });
  }

  def('thornling', 92, 82, 0.7, '#6fb08a', thornling, 6, 4);
  def('mycelid', 104, 118, 1.06, '#7f8fc8', mycelid, 15, 5);
  def('direboar', 128, 107, 0.93, '#a080b8', direboar, 15, 5);
  def('rootwitch', 120, 120, 1.1, '#7fb0a0', rootwitch, 8, 0);
  def('oldmother', 182, 147, 1.23, '#9a7ab8', oldmother, 3, 5);

  /* ================= biome 2: Drowned Cisterns ================= */

  /* Second set of jaws, for emergencies. */
  function eelkin(p, o) {
    const A = o.att, skin = '#2f8f8c', belly = '#e3c257', fin = '#e2654a', y = o.b;
    // crest down the back
    p.with({ y }, () => { spikes(p, fin, [[56, 42, 70, 30, 8], [59, 52, 74, 44, 8], [58, 62, 72, 60, 8], [58, 72, 70, 74, 7]], { bevel: 2.5 }); });
    // trident
    const pole = A ? { x: 80, y: 60, rot: .22 } : { x: 78, y: 62, rot: .04 };
    p.with(pole, () => { strokes(p, '#a9814e', 3, [[[0, -34], [0, 44]]], { bevel: 1.8, tex: T.wood }); strokes(p, '#a8b7b4', 2.8, [[[-8, -48], [-8, -38], [0, -34], [8, -38], [8, -48]], [[0, -34], [0, -52]]], { bevel: 1.8, sheen: .6 }); spikes(p, '#c8d6d0', [[-8, -46, -8, -55, 5], [0, -50, 0, -60, 5], [8, -46, 8, -55, 5]], { bevel: 1.6, sheen: .5 }); strokes(p, fin, 1.6, [[[-3, -30], [3, -28]], [[-3, -27], [3, -25]], [[3, -26], [8, -18]]], { bevel: 1 }); });
    // tail coils
    p.tube([[62, 84], [82, 88], [80, 100], [56, 99], [34, 92], [22, 88]], 9, 8, skin, { bevel: 8, sheen: .5, tex: T.skin, dark: .25 });
    p.tube([[54, 90], [66, 98], [46, 104], [22, 103], [7, 95], [9, 82], [4 + (o.alt ? 2 : 0), 70]], 10, 1.6, skin, { bevel: 8, sheen: .5, tex: T.skin });
    creases(p, belly, 2.4, [[[62, 105], [44, 111], [22, 110], [8, 102]]]); spikes(p, fin, [[8, 84, -1, 80, 6], [7, 78, -2, 70, 6], [5, 72, 0, 62, 5]], { bevel: 1.8 });
    p.with({ y }, () => {
      // torso
      p.tube([[50, 98], [57, 84], [46, 62], [45, 40]], 14, 11.5, skin, { bevel: 11, sheen: .5, tex: T.skin });
      p.tube([[48, 98], [53, 84], [41, 62], [41, 40]], 8, 6.5, belly, { bevel: 6, tex: (a, b) => (b % 5 === 0 ? -1.3 : 0) });
      wash(p, '#1c5a66', 'M52 40 L60 40 L60 62 L70 84 L66 98 L60 96 L62 84 L50 62Z', .35);
      dots(p, '#8fe0c8', [[56, 50, 2, 1], [55, 58, 2, 1], [59, 66, 2, 1], [63, 76, 2, 1], [57, 45, 1, 1]]);
      // spear arm
      p.limb(56, 50, A ? 72 : 70, A ? 56 : 62, 6, 4, skin, { sheen: .5, dark: .1 }); spikes(p, fin, [[64, 58, 68, 70, 7]], { bevel: 1.6 }); 
      fist(p, A ? 79 : 78, A ? 57 : 62, A ? .22 : .04, 1.05, skin); spikes(p, BONE, (A ? [[84, 53, 88, 56, 2.4], [83, 57, 87, 60, 2.4], [82, 60, 86, 63, 2.4]] : [[83, 57, 87, 60, 2.4], [83, 61, 87, 64, 2.4], [83, 64, 86, 67, 2.4]]), { bevel: 1 });
      // free arm, webbed
      const web = (x, yy, r, s) => p.with({ x, y: yy, rot: r, sx: s, sy: s }, () => { shape(p, fin, 'M-3 2 L-9 15 Q-6 12 -3 18 Q0 13 3 17 Q5 11 9 12 L4 2Z', { bevel: 2, dark: .1 }); hand(p, 0, 0, 0, 1, skin, { claw: BONE, len: .9 }); });
      if (A) { p.limb(34, 50, 18, 54, 6.5, 4.8, skin, { sheen: .5 }); p.limb(18, 54, 12, 42, 4.6, 3.4, skin, { sheen: .5 }); web(12, 42, 3.0, 1.15); }
      else { p.limb(34, 50, 20, 60, 6.5, 4.8, skin, { sheen: .5 }); p.limb(20, 60, 15, 70, 4.6, 3.2, skin, { sheen: .5 }); web(15, 69, .2, 1); }
    });
    // head
    p.with({ x: 44, y: (A ? 34 : 30) + y, rot: A ? .05 : -.05, sx: A ? 1.25 : 1.08, sy: A ? 1.2 : 1.08 }, () => {
      p.mirror(0, (q, s) => { shape(p, fin, `M8 -14 L25 ${A ? -24 : -20} L23 -14 L30 ${A ? -10 : -7} L24 -3 L28 6 L18 5 L10 8Z`, { bevel: 3, dark: s < 0 ? .1 : 0 }); creases(p, '#9c3440', 1, [[[12, -10], [23, -18]], [[13, -5], [27, -7]], [[12, 1], [24, 4]]]); });
      if (A) {
        shape(p, skin, 'M-13 0 C-16 16 -12 32 0 33 C12 32 16 16 13 0Z', { bevel: 6, sheen: .5 }); shape(p, belly, 'M-7 28 Q0 34 7 28 L5 33 Q0 36 -5 33Z', { bevel: 2, clip: true });
        shape(p, '#7a1c3a', 'M-12 -2 H12 C14 14 10 27 0 28 C-10 27 -14 14 -12 -2Z', { bevel: 4 }); shape(p, '#2a0a1c', 'M-8 2 H8 Q9 16 0 21 Q-9 16 -8 2Z', { bevel: 0 });
        // the spare
        shape(p, '#d9768a', 'M-5 6 Q0 2 5 6 L6 16 Q0 21 -6 16Z', { bevel: 3, sheen: .4 }); shape(p, '#2a0a1c', 'M-3 9 H3 L2 15 H-2Z', { bevel: 0 }); spikes(p, '#fff0cc', [[-2, 8.5, -1.5, 13, 2.4], [2, 8.5, 1.5, 13, 2.4]], FLAT);
        spikes(p, '#fff0cc', [[-10, 25, -9, 13, 3.4], [-6, 27, -5.5, 19, 3], [0, 29, 0, 22, 3], [6, 27, 5.5, 19, 3], [10, 25, 9, 13, 3.4]], { bevel: 1 });
      } else { shape(p, '#256f74', 'M-13 2 Q0 20 13 2 Q12 16 0 17 Q-12 16 -13 2Z', { bevel: 4, sheen: .4 }); }
      shape(p, skin, 'M-14 -4 C-16 -17 -8 -25 0 -25 C8 -25 16 -17 14 -4 C14 1 11 4 8 5 Q0 8 -8 5 C-11 4 -14 1 -14 -4Z', { bevel: 10, sheen: .6, tex: T.skin });
      if (!A) { shape(p, '#2a0a1c', 'M-13 0 Q-6 6 0 5 Q6 6 13 0 Q11 9 0 10 Q-11 9 -13 0Z', { bevel: 0 }); spikes(p, '#fff0cc', [[-10, 3, -10, 10, 2.6], [-6, 4.6, -6, 12, 2.6], [-2, 5, -2, 11, 2.4], [2, 5, 2, 12, 2.4], [6, 4.6, 6, 11, 2.6], [10, 3, 10, 9, 2.6], [-8, 10, -8, 5, 2], [4, 11, 4, 6, 2]], FLAT); }
      else spikes(p, '#fff0cc', [[-11, 2, -10, 13, 3.6], [-7, 4, -6.5, 12, 3], [-2.5, 5, -2.5, 9, 2.6], [2.5, 5, 2.5, 9, 2.6], [7, 4, 6.5, 12, 3], [11, 2, 10, 13, 3.6]], { bevel: 1 });
      strokes(p, skin, 2, [[[-3, -2], [-4, 2], [-6, 3]], [[3, -2], [4, 2], [6, 3]]], { bevel: 1.2, light: .2 });
      spikes(p, fin, [[0, -20, 0, -33, 7], [0, -14, 0, -22, 5]], { bevel: 2 }); dots(p, '#8fe0c8', [[-8, -17, 2, 1], [7, -18, 2, 1], [-4, -12, 1, 1], [5, -12, 1, 1]]);
      ovals(p, INK, [[-9, -8, 3.6, 3.4], [9, -8, 3.6, 3.4]], { bevel: 0 });
      eye(p, -9, -8, 2.1, '#fff07a', o.alt, 8); eye(p, 9, -8, 2.1, '#fff07a', o.alt, 8);
    });
    // static
    const z = (pts, w) => p.glowPath('#9ff6ff', c => { c.lineWidth = w; pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); return 'stroked'; });
    if (A) { z([[52, 2], [50, 9], [56, 12], [52, 20], [57, 26]], 1.4); z([[10, 22], [4, 28], [9, 32], [3, 40]], 1); z([[62, 78], [70, 82], [67, 88], [78, 92]], 1); p.glow(54, 6, 2, '#9ff6ff', 14); }
    else if (o.alt) { z([[62, 88], [68, 84], [71, 90], [78, 86]], 1); z([[12, 88], [17, 94], [13, 98]], 1); } else z([[28, 98], [34, 102], [40, 99], [46, 104]], 1);
  }

  /* Went down with the ship. The ship was a rowing boat. */
  function drowned(p, o) {
    const A = o.att, skin = '#9fc0b8', kelp = '#6f8f35', rust = '#b0643c', navy = '#3f5a86', y = o.b;
    const anchor = (x, yy, r) => p.with({ x, y: yy, rot: r }, () => {
      strokes(p, rust, 2.6, [[[0, -26], [-4, -30], [0, -34], [4, -30], [0, -26]]], { bevel: 1.4, tex: T.rust });
      strokes(p, rust, 5, [[[0, -26], [0, 16]], [[-10, -18], [10, -18]], [[-20, 2], [-14, 14], [0, 18], [14, 14], [20, 2]]], { bevel: 2.8, tex: T.rust, sheen: .2 });
      spikes(p, rust, [[-19, 4, -24, -7, 12], [19, 4, 24, -7, 12]], { bevel: 2.4, tex: T.rust }); strokes(p, kelp, 2, [[[-14, 13], [-17, 22], [-13, 28]], [[8, 16], [9, 26]]], { bevel: 1.4 }); ovals(p, '#ded3c0', [[-6, 16, 2, 1.8], [3, -8, 1.8]], { bevel: 1.4 });
    });
    const chain = pts => { strokes(p, '#7a5646', 3, [pts], { bevel: 1.5, tex: (a, b) => ((a + b) % 4 < 2 ? .8 : -1) }); };

    // legs in rolled trousers
    p.limb(38, 84, 34, 100, 6, 5, skin, { dark: .15 }); p.limb(60, 84, 63, 100, 6, 5, skin, { dark: .25 });
    shape(p, skin, 'M22 109 Q24 100 36 100 L40 109Z M58 109 Q60 100 70 101 L78 109Z', { bevel: 3, dark: .1 }); creases(p, '#54786f', 1, [[[26, 105], [25, 109]], [[30, 104], [30, 109]], [[72, 105], [73, 109]], [[68, 104], [69, 109]]]);
    shape(p, navy, 'M28 68 H72 L72 92 L66 90 L60 94 L54 88 L51 78 L46 90 L40 88 L34 93 L27 89Z', { bevel: 7, tex: T.cloth }); creases(p, '#22304f', 1.2, [[[36, 76], [34, 90]], [[64, 76], [65, 90]]]);
    p.with({ y }, () => {
      // far arm
      if (A) { p.limb(68, 44, 82, 32, 8, 6, skin, { dark: .15 }); p.limb(82, 32, 66, 12, 5.5, 4.6, skin, { dark: .1 }); }
      else { p.limb(72, 46, 84, 60, 8.5, 6.5, skin, { dark: .3, tex: T.skin }); p.limb(84, 60, 83, 76, 6, 5, skin, { dark: .3 }); hand(p, 83, 76, .05, 1.2, skin, { splay: .7, claw: '#4d5a4a', flip: 1 }); }
      // the belly, taut
      shape(p, skin, 'M24 46 C18 62 20 80 34 84 C46 88 62 86 70 80 C80 70 78 52 72 42Z', { bevel: 16, sheen: .35, tex: T.skin });
      wash(p, '#5a7fa0', 'M26 70 Q46 84 74 70 L70 84 H34Z', .35); creases(p, '#5f8f92', 1, [[[36, 72], [40, 78], [38, 82]], [[60, 74], [57, 79]], [[66, 66], [62, 70], [64, 75]]]); ovals(p, '#4f7870', [[49, 77, 2, 2.4]], DETAIL);
      // striped jersey, two sizes too small now
      const j = 'M22 46 C22 34 34 28 48 28 C62 28 76 32 76 46 L76 57 L70 62 L65 57 L57 65 L50 59 L43 65 L36 58 L28 62 L22 56Z';
      shape(p, '#e8dfc8', j, { bevel: 12, tex: T.cloth });
      part(p, '#b83d44', c => { for (let i = 0; i < 4; i++) { const yy = 34 + i * 7, e = i === 3 ? 2 : 0; c.moveTo(18 + e * 4, yy); c.quadraticCurveTo(48, yy + 6 - e * 2, 80 - e * 4, yy); c.lineTo(80 - e * 4, yy + 3.4 - e); c.quadraticCurveTo(48, yy + 9.4 - e * 3, 18 + e * 4, yy + 3.4 - e); c.closePath(); } }, { bevel: 0, edge: false, clip: true, alpha: .85 });
      creases(p, '#7e5a5c', 1, [[[36, 34], [35, 50], [37, 58]], [[64, 34], [66, 48], [65, 57]]]);
      // hole with a tenant
      shape(p, INK, 'M54 46 Q62 42 66 48 Q66 55 60 56 Q53 54 54 46Z', { bevel: 0 }); ovals(p, '#e0713f', [[60, 51.5, 4.6, 3]], { bevel: 2 }); strokes(p, '#e0713f', 1.4, [[[56, 52], [52, 54], [51, 51]], [[64, 52], [68, 54], [69, 51]], [[57, 54], [54, 58]], [[63, 54], [66, 58]]], { bevel: 1 }); dots(p, '#fff0cc', [[58, 48, 1, 2], [61, 48, 1, 2]]);
      // near arm
      if (A) { p.limb(28, 44, 16, 32, 9, 7, skin, { tex: T.skin }); p.limb(16, 32, 30, 16, 6.4, 5.4, skin); }
      else { p.limb(27, 46, 15, 60, 9, 7, skin, { tex: T.skin }); p.limb(15, 60, 17, 72, 6.4, 5.4, skin); }
      shape(p, '#e8dfc8', A ? 'M22 36 L34 32 L38 44 L26 54 L18 46Z' : 'M20 42 L34 34 L38 46 L30 56 L22 60 L16 52Z', { bevel: 5, tex: T.cloth }); shape(p, '#b83d44', A ? 'M21 42 L30 50 L27 53 L18 46Z M25 37 L36 43 L35 46 L23 40Z' : 'M20 45 L32 53 L30 56 L18 49Z M26 39 L36 45 L35 48 L23 42Z', DETAIL);
      ovals(p, '#ded3c0', [[24, 40, 3, 2.6], [29, 37, 2.2, 2], [73, 58, 2.6, 2.4], [70, 62, 2, 1.8]], { bevel: 1.8 }); dots(p, INK, [[24, 40], [29, 37], [73, 58]]);
      if (!A) chain([[8, 52], [18, 44], [34, 50], [52, 44], [66, 38]]); else chain([[34, 30], [46, 48], [64, 42]]);
    });
    if (!A) { p.with({ x: 8, y: 80 + y, rot: -.05, sx: 1.05, sy: 1.05 }, () => anchor(0, 5, 0)); hand(p, 15, 66 + y, .35, 1.25, skin, { splay: .3, len: .7, claw: '#4d5a4a' }); }

    // head: hair of weed, one eye reporting for duty
    p.with({ x: 49, y: (A ? 36 : 24) + y, rot: A ? .06 : -.12 }, () => {
      const g = A ? 8 : 0;
      strokes(p, kelp, 5, [[[-11, -6], [-18, 6], [-15, 20]], [[11, -6], [18, 8], [16, 22]]], { bevel: 2.4, tex: T.fur, dark: .2 });
      if (g) { shape(p, skin, 'M-10 8 L-9 22 Q0 29 9 22 L10 8Z', { bevel: 4, dark: .15 }); shape(p, '#23303a', 'M-7 7 H7 L6 19 Q0 23 -6 19Z', { bevel: 0 }); }
      shape(p, skin, 'M-14 -2 C-15 -14 -8 -19 0 -19 C8 -19 15 -14 14 -2 C15 6 10 13 6 14 H-6 C-10 13 -15 6 -14 -2Z', { bevel: 9, sheen: .3, tex: T.skin });
      if (!g) { shape(p, '#23303a', 'M-8 8 Q0 5 9 8 Q7 13 0 13 Q-7 13 -8 8Z', { bevel: 0 }); } dots(p, '#d9cfa0', [[-5, 7, 2, 3], [0, 7, 2, 2], [5, 7, 2, 3]], FLAT);
      if (g) dots(p, '#d9cfa0', [[-4, 17, 2, 3], [2, 18, 2, 3]], FLAT);
      ovals(p, INK, [[-5.5, -2, 4.4, 4], [6.5, -2, 3.6, 3.4]], { bevel: 0 }); shape(p, '#8fb0aa', 'M-2 1 L2 1 L3 6 Q0 8 -3 6Z', { bevel: 2 });
      strokes(p, kelp, 4, [[[2, -19], [-8, -16], [-14, -4], [-12, 8]], [[0, -19], [8, -16], [9, -4], [7, 5], [10, 14]], [[2, -20], [13, -14], [15, 0], [13, 12]], [[-4, -19], [-13, -12], [-19, 0], [-20, 12]]], { bevel: 2.2, tex: T.fur }); strokes(p, '#9bb84f', 2.4, [[[-2, -20], [-4, -12], [-2, -6]], [[4, -20], [5, -10], [4, -2], [6, 6]]], { bevel: 1.6 }); ovals(p, '#b4c85c', [[-12, 8, 2.2], [10, 14, 2.2], [-20, 13, 2]], { bevel: 1.6 });
      eye(p, -5.5, -2, 2.2, '#7ff0ff', o.alt, 9);
      // starfish hat
      p.with({ x: -2, y: -19, rot: .2 }, () => spikes(p, '#e58a52', [[0, 0, 0, -8, 6], [0, 0, 8, -2, 6], [0, 0, 5, 6, 6], [0, 0, -5, 6, 6], [0, 0, -8, -2, 6]], { bevel: 2 }));
    });
    if (A) { p.with({ x: 30, y: 10, sx: .9, sy: .9 }, () => anchor(0, 0, 1.52)); fist(p, 32, 11, 1.52, 1.2, skin); fist(p, 63, 10, 1.52, 1.15, skin, { dark: .1 }); }
    // it drips
    dots(p, '#8fd6e6', A ? [[20, 48, 1, 3], [82, 46, 1, 3], [36, 90, 1, 3], [90, 30, 1, 2]] : o.alt ? [[30, 96, 1, 3], [84, 96, 1, 3], [57, 97, 1, 2]] : [[31, 92, 1, 3], [83, 92, 1, 3], [70, 98, 1, 2]], FLAT);
  }

  /* Holds its breath out of spite. */
  function bloattoad(p, o) {
    const A = o.att, hide = '#8f9a3a', pale = '#e6cf8a', wart = '#d8627a', puff = o.alt ? 3 : 0, y = -puff * .4;
    const toes = (x, yy, s) => { strokes(p, hide, 4, [[[x, yy - 4], [x - 9 * s, yy]], [[x, yy - 4], [x - 1 * s, yy + 1]], [[x, yy - 4], [x + 7 * s, yy]]], { bevel: 2.2 }); ovals(p, '#b3bb58', [[x - 10 * s, yy, 3, 2.2], [x - 1 * s, yy + .5, 3, 2.2], [x + 8 * s, yy, 3, 2.2]], { bevel: 2 }); };
    p.with({ y: A ? -10 : 0 }, () => {
      // haunches
      p.mirror(56, (q, s) => {
        if (A) { p.limb(86, 60, 102, 74, 11, 5, hide, { bevel: 8, tex: T.skin, dark: .2 }); p.limb(102, 74, 92, 86, 5, 4, hide, { bevel: 4, dark: .2 }); toes(92, 90, 1); }
        else { shape(p, hide, 'M84 48 C100 40 112 54 109 70 C107 80 96 80 88 78Z', { bevel: 9, tex: T.skin, dark: .15 }); toes(98, 80, 1); }
      });
      p.with({ y, sx: 1 + puff * .012, ox: 56 }, () => {
        shape(p, hide, 'M12 56 C8 34 28 18 56 18 C84 18 104 34 100 56 C99 74 84 80 56 80 C28 80 13 74 12 56Z', { bevel: 22, sheen: .35, tex: T.skin });
        wash(p, '#4f6a2c', 'M20 30 Q30 20 42 20 L36 30 L24 38Z M70 20 Q86 22 94 34 L84 36 L74 28Z M50 18 H62 L60 25 H52Z', .55);
      });
      // front legs
      p.mirror(56, () => { p.limb(80, 60, 82, 76, 8, 5, hide, { bevel: 6, tex: T.skin, dark: .05 }); toes(82, 80, .9); });
      if (A) {
        // all mouth
        shape(p, pale, 'M18 50 C20 78 36 90 56 90 C76 90 92 78 94 50Z', { bevel: 9, tex: T.skin }); shape(p, '#6a1430', 'M20 42 Q56 26 92 42 C92 68 76 82 56 82 C36 82 20 68 20 42Z', { bevel: 5 }); shape(p, '#2b0818', 'M30 44 Q56 34 82 44 C80 60 70 68 56 68 C42 68 32 60 30 44Z', { bevel: 0 });
        p.glow(56, 52, 2, '#c8f04a', 16);
        shape(p, '#e2607e', 'M44 52 Q56 44 68 52 C72 64 80 76 74 88 Q64 98 50 94 C36 90 42 66 44 52Z', { bevel: 8, sheen: .7 }); creases(p, '#a83458', 1.4, [[[57, 52], [58, 68], [61, 84]]]);
        p.with({ x: 60, y: 80, sx: .72, sy: .72, rot: .25 }, () => skull(p, { color: '#e9dcb6', tex: T.bone }));
        strokes(p, '#f3a6b8', 1.2, [[[46, 74], [52, 72]], [[70, 90], [74, 84]]], FLAT);
        teeth(p, 26, 40, 86, 40, 11, 5, '#f0e6b8', FLAT);
        shape(p, hide, 'M14 46 C16 28 34 20 56 20 C78 20 96 28 98 46 Q56 26 14 46Z', { bevel: 6, sheen: .35, tex: T.skin });
      } else {
        // throat sac
        p.ellipse(56, 66 + puff * .3, 33 + puff * 1.3, 15 + puff, pale, { bevel: 14, sheen: .5, tex: T.skin }); creases(p, '#b89a5a', 1, [[[34, 62], [56, 68 + puff], [78, 62]], [[36, 69], [56, 75 + puff], [76, 69]]]); wash(p, '#e08a7a', 'M36 72 Q56 84 76 72 L72 82 H40Z', .4);
        shape(p, '#3a1426', 'M14 48 Q34 58 56 55 Q78 58 98 48 Q80 62 56 60 Q32 62 14 48Z', { bevel: 0 }); creases(p, '#b9c25c', 1, [[[15, 46], [34, 55], [56, 52], [78, 55], [97, 46]]]);
        // somebody's hand, nearly finished
        shape(p, '#5577a8', 'M66 53 L78 52 L79 62 L67 63Z', { bevel: 2.5, tex: T.cloth }); hand(p, 73, 61, -.12, .95, '#d99a84', { splay: .7, len: .85 });
      }
      ovals(p, '#4a2a34', [[49, 40, 1.4, 1], [63, 40, 1.4, 1]], DETAIL);
      // eyes on top
      const ey = A ? 18 : 24 + y;
      p.mirror(56, (q, s) => { p.ellipse(78, ey, 13, 12, hide, { bevel: 9, sheen: .4, tex: T.skin }); ovals(p, '#3a2030', [[78.5, ey + 1, 9, 7.6]], { bevel: 0 }); });
      for (const x of [34, 78]) {
        if (o.alt) { shape(p, hide, `M${x - 10} ${ey - 3} Q${x} ${ey - 11} ${x + 10} ${ey - 3} L${x + 9} ${ey + 5} Q${x} ${ey + 1} ${x - 9} ${ey + 5}Z`, { bevel: 3, light: .1 }); p.glowPath('#ffc93d', c => c.ellipse(x, ey + 5.4, 7, 1.4, 0, 0, 7)); }
        else { p.glow(x, ey + 1, 1, '#ffc93d', 14); p.glowPath('#ffc93d', c => c.ellipse(x, ey + 1, 7.4, 6, 0, 0, 7)); p.glowPath('#fff0a0', c => c.ellipse(x - 2, ey - 1, 3, 2, 0, 0, 7)); p.glowPath('#1c0f1c', c => c.ellipse(x, ey + 1, A ? 1.6 : 5.4, A ? 5 : 1.7, 0, 0, 7)); }
      }
      // boils, some lit from inside
      ovals(p, wart, [[22, 46, 4.4, 4], [92, 40, 4, 3.6], [52, 27, 3, 2.6], [64, 24, 4, 3.4], [16, 58, 3, 2.6], [96, 54, 3.4, 3], [103, 66, 3, 2.6], [8, 66, 3.4, 3]], { bevel: 3, sheen: .7 });
      [[22, 45], [92, 39], [64, 23], [96, 53], [8, 65]].forEach(([x, yy]) => p.glow(x, yy, 1.2, '#e2ff6a', 6));
    });
    if (A) dots(p, '#c8f04a', [[10, 30, 2, 2], [100, 26, 2, 3], [30, 88, 2, 2], [94, 84, 1, 3], [4, 48, 2, 1]], FLAT);
  }

  /* The song is about you. The last verse is short. */
  function siren(p, o) {
    const A = o.att, skin = '#d9d2dc', tail = '#3fa09a', hair = '#d8503f', dhair = '#a03447', y = o.b, sw = o.alt ? 3 : 0;
    // hair, floating as though still under water
    const back = A ? [[[42, 20], [22, 10], [8, 20], [2, 8]], [[42, 26], [22, 24], [10, 38], [2, 32]], [[44, 30], [26, 40], [16, 56], [5, 52]], [[60, 20], [80, 8], [94, 20], [100, 6]], [[60, 26], [80, 22], [94, 36], [101, 28]], [[58, 30], [76, 40], [86, 54], [98, 48]]]
      : [[[42, 18], [24, 20], [16 + sw, 38], [6, 44]], [[44, 26], [28, 38], [24, 58], [12 + sw, 66]], [[42, 28], [32, 48], [32, 70], [22, 82 + sw]], [[60, 18], [78, 18], [88 - sw, 32], [98, 32]], [[58, 26], [76, 36], [80, 54], [94 - sw, 62]], [[60, 28], [70, 48], [72, 66], [82, 78 + sw]]];
    tubes(p, dhair, 6.5, 1.5, back, { bevel: 4, tex: T.fur }); tubes(p, hair, 4, .8, back.map(l => l.map(([a, b], i) => [a + (i > 1 ? 1 : 0), b - 2])), { bevel: 2.8, tex: T.fur });
    // tail
    p.tube([[52, 72], [58, 90], [80, 96], [84, 108], [58, 111], [30, 108], [14, 98]], 11, 5, tail, { bevel: 8, sheen: .5, tex: T.scales });
    shape(p, '#e8885a', 'M17 101 C8 100 2 90 1 78 Q8 82 12 88 Q14 78 22 74 Q22 90 17 101Z', { bevel: 3 }); creases(p, '#a8453f', 1, [[[15, 98], [8, 90], [4, 82]], [[15, 98], [16, 88], [20, 78]]]);
    p.with({ y }, () => {
      p.mirror(51, () => { spikes(p, '#e8885a', [[60, 74, 72, 72, 8], [61, 80, 70, 83, 6]], { bevel: 2 }); });
      // torso: thin, gilled
      shape(p, skin, 'M36 42 C44 38 58 38 66 42 C66 52 61 58 61 66 L64 78 Q51 86 38 78 L41 66 C41 58 36 52 36 42Z', { bevel: 9, tex: T.skin });
      creases(p, '#8c7f9c', 1.2, [[[42, 58], [46, 60]], [[42, 62], [46, 64]], [[43, 66], [47, 67]], [[60, 58], [56, 60]], [[60, 62], [56, 64]], [[59, 66], [55, 67]]]);
      shape(p, tail, 'M37 72 L42 68 L46 74 L51 69 L56 74 L60 68 L65 72 L65 84 H37Z', { bevel: 5, sheen: .5, tex: T.scales });
      // net and shells
      p.mirror(51, () => { shape(p, '#e6b08a', 'M52 52 Q50 44 58 42 Q66 44 65 52 Q59 57 52 52Z', { bevel: 3 }); creases(p, '#a86a5a', 1, [[[58, 54], [54, 47]], [[58, 54], [58, 44]], [[58, 54], [62, 47]]]); });
      strokes(p, '#a99a6a', 1, [[[38, 46], [51, 60], [64, 46]], [[38, 54], [50, 68]], [[64, 54], [52, 68]]], DETAIL);
      strokes(p, '#e9dcb6', 1.6, [[[40, 40], [51, 46], [62, 40]]], { bevel: 1, tex: (a, b) => (a % 3 ? .6 : -1) });
      // the harp: a ribcage, restrung
      if (!A) {
        p.limb(64, 46, 78, 58, 5, 3.6, skin, { dark: .1 }); 
        p.with({ x: 24, y: 58, rot: -.1 }, () => {
          strokes(p, BONE, 3.6, [[[-13, 18], [-15, -4], [-8, -20], [6, -18]], [[-13, 18], [2, 14], [13, 4]]], { bevel: 2.2, tex: T.bone }); strokes(p, BONE, 2.4, [[[6, -18], [12, -12], [9, -6]]], { bevel: 1.6 });
          p.glowPath('#8ff0e6', c => { c.lineWidth = .8; for (let i = 0; i < 5; i++) { c.moveTo(-6 + i * 3.4, -17.5 + i * .4); c.lineTo(-8 + i * 4.4, 16 - i * 2.2); } c.stroke(); return 'stroked'; });
          p.with({ x: -15, y: -10, sx: .34, sy: .34 }, () => skull(p, {}));
        });
        p.limb(38, 46, 32, 62, 5, 3.6, skin); p.limb(32, 62, 24, 58, 3.4, 2.6, skin); hand(p, 25, 58, 1.7, .8, skin, { len: 1.1, claw: '#3a2a4a' });
        p.limb(78, 58, 74, 72, 3.4, 2.6, skin, { dark: .1 }); hand(p, 74, 72, .1, .85, skin, { len: 1.2, claw: '#3a2a4a' });
      } else p.mirror(51, (q, s) => { p.limb(64, 46, 80, 58, 5, 3.8, skin); p.limb(80, 58, 88, 44, 3.6, 2.8, skin); hand(p, 88, 45, 2.9, 1.15, skin, { len: 1.2, splay: 1.3, claw: '#3a2a4a' }); });
    });
    // face
    p.with({ x: 51, y: (A ? 26 : 24) + y, rot: A ? 0 : .07 }, () => {
      shape(p, dhair, 'M-15 4 C-20 -16 -10 -23 0 -23 C10 -23 20 -16 15 4 L12 12 H-12Z', { bevel: 5, tex: T.fur });
      p.mirror(0, () => { spikes(p, '#e8885a', [[11, -2, 22, -9, 6], [11, 1, 22, 0, 6], [11, 4, 19, 7, 5]], { bevel: 1.8 }); });
      if (A) {
        shape(p, skin, 'M-11 0 C-14 14 -12 30 0 32 C12 30 14 14 11 0Z', { bevel: 6 }); shape(p, '#8a1c3e', 'M-9 1 H9 C11 14 9 26 0 27 C-9 26 -11 14 -9 1Z', { bevel: 4 }); shape(p, '#22081c', 'M-6 5 H6 C7 14 5 20 0 21 C-5 20 -7 14 -6 5Z', { bevel: 0 });
        spikes(p, '#fff6e0', [[-7, 3, -6, 13, 3], [-3.4, 4, -3, 11, 2.6], [0, 4, 0, 10, 2.4], [3.4, 4, 3, 11, 2.6], [7, 3, 6, 13, 3], [-7.4, 22, -6, 14, 2.8], [-3.6, 25.5, -3, 18, 2.6], [0, 27, 0, 20, 2.6], [3.6, 25.5, 3, 18, 2.6], [7.4, 22, 6, 14, 2.8]], { bevel: 1 });
      }
      shape(p, '#efe8ea', A ? 'M-12 -4 C-13 -14 -7 -18 0 -18 C7 -18 13 -14 12 -4 C12 1 10 4 8 4 Q0 0 -8 4 C-10 4 -12 1 -12 -4Z' : 'M-12 -4 C-13 -14 -7 -18 0 -18 C7 -18 13 -14 12 -4 C12 5 6 13 0 15 C-6 13 -12 5 -12 -4Z', { bevel: 8 });
      shape(p, hair, 'M-14 -2 C-17 -18 -8 -24 1 -23 C11 -23 17 -15 14 0 C12 -8 8 -13 2 -15 C-4 -13 -11 -11 -14 -2Z', { bevel: 4, tex: T.fur }); strokes(p, hair, 2.6, [[[-12, -8], [-16, 4], [-13, 14]], [[12, -8], [15, 4], [18, 12]]], { bevel: 1.6 });
      ovals(p, '#4a2f55', [[-5.4, -3, 3.6, 2.6], [5.4, -3, 3.6, 2.6]], { bevel: 0 }); creases(p, '#4a2f55', 1, [[[-10, -7], [-6, -8.4], [-2, -7]], [[10, -7], [6, -8.4], [2, -7]], [[-6, 0], [-6, 6]], [[-4, 0], [-4, 3]], [[6, 0], [6, 7]]]);
      if (!A) { shape(p, '#c73a52', 'M-4 7 Q-1.5 5 0 6.4 Q1.5 5 4 7 Q0 11 -4 7Z', { bevel: 1.5 }); dots(p, '#b9a8b8', [[-1, 2, 2, 1]]); creases(p, '#8c7f9c', 1, [[[4, 7], [8, 4]], [[-4, 7], [-8, 4]]]); }
      eye(p, -5.4, -3, 1.6, '#7ffff0', o.alt, 7); eye(p, 5.4, -3, 1.6, '#7ffff0', o.alt, 7);
      // coral crown
      strokes(p, '#f0b04a', 2, [[[-9, -18], [-12, -27]], [[-9, -20], [-6, -26]], [[0, -21], [0, -31]], [[0, -25], [4, -29]], [[9, -18], [12, -27]], [[10, -22], [15, -23]]], { bevel: 1.4, sheen: .3 });
    });
    if (A) p.glowPath('#8ff0e6', c => { for (const s of [-1, 1]) [-.24, .04, .32, .6].forEach((a, i) => { const x = Math.cos(a) * s, y = Math.sin(a), r = i % 2 ? 46 : 44, q = i % 2 ? 54 : 58, w = 1.6; c.moveTo(51 + x * q, 44 + y * q); c.lineTo(51 + x * r - y * w, 44 + y * r + x * w); c.lineTo(51 + x * r + y * w, 44 + y * r - x * w); c.closePath(); }); });
  }

  /* Boss. Put in as a tadpole. The cistern was bigger then. */
  function leviathan(p, o) {
    const A = o.att, hide = '#36679e', belly = '#e0cfa0', fin = '#d2604c', y = o.b * 2, up = A ? -4 : 0;
    // coils breaking the water behind
    const coil = (pts, r, d) => { p.tube(pts, r, r - 2, hide, { bevel: r - 1, sheen: .4, tex: T.scales, dark: d }); };
    spikes(p, fin, [[14, 82, 6, 68, 11], [26, 74, 24, 58, 11], [38, 76, 42, 62, 11], [134, 66, 128, 50, 12], [148, 60, 152, 42, 12], [160, 68, 171, 54, 12], [168, 82, 176, 72, 10]], { bevel: 3 });
    coil([[8, 152], [10, 98], [28, 80], [46, 98], [50, 152]], 14, .1); coil([[122, 152], [126, 88], [148, 68], [165, 92], [166, 152]], 15, .2);
    creases(p, '#7fb0c8', 1.4, [[[3, 110], [12, 86], [26, 74]], [[118, 100], [130, 72], [146, 60]]]);
    // neck, squeezed through a cistern grate it outgrew
    shape(p, hide, 'M46 152 C44 120 50 100 60 84 H118 C128 100 134 120 132 152Z', { bevel: 18, sheen: .35, tex: T.scales });
    shape(p, belly, 'M64 152 C62 126 66 108 72 96 H106 C112 108 116 126 114 152Z', { bevel: 12, tex: (a, b) => (b % 7 === 0 ? -1.4 : b % 7 === 1 ? .7 : 0) });
    strokes(p, '#8a5a48', 5, [[[44, 132], [66, 140], [89, 142], [112, 140], [134, 132]], [[52, 134], [50, 120]], [[74, 140], [74, 126]], [[104, 140], [104, 126]], [[126, 134], [128, 118]]], { bevel: 2.6, tex: T.rust, sheen: .2 });
    p.with({ y: y + up }, () => {
      // side fins
      p.mirror(89, (q, s) => { shape(p, fin, `M126 40 L${A ? 168 : 162} ${A ? 14 : 24} L${A ? 160 : 156} 34 L${A ? 175 : 170} ${A ? 40 : 46} L160 54 L${A ? 170 : 166} ${A ? 70 : 74} L148 70 L130 84Z`, { bevel: 4, dark: s < 0 ? .15 : 0 }); creases(p, '#8e3044', 1.6, [[[132, 46], [160, 26]], [[134, 54], [166, 45]], [[134, 64], [162, 72]]]); });
      const J = A ? 26 : 0;
      // lower jaw, a serious underbite
      if (A) { shape(p, hide, 'M40 60 C36 96 46 126 62 136 Q89 146 116 136 C132 126 142 96 138 60Z', { bevel: 9, sheen: .4, tex: T.scales, dark: .1 }); shape(p, belly, 'M52 116 Q89 140 126 116 L118 134 Q89 143 60 134Z', { bevel: 5, tex: (a) => (a % 6 === 0 ? -1.3 : .1) }); shape(p, '#8c2440', 'M46 62 H132 C134 92 124 116 112 122 Q89 130 66 122 C54 116 44 92 46 62Z', { bevel: 7 }); shape(p, '#26081c', 'M58 66 H120 C120 88 112 104 89 106 C66 104 58 88 58 66Z', { bevel: 0 });
        halo(p, 89, 84, 34, '#4fdcf5', .9); shape(p, '#d86a80', 'M68 112 Q74 92 89 92 Q104 92 110 112 Q100 122 89 122 Q78 122 68 112Z', { bevel: 7, sheen: .6 }); creases(p, '#a03a58', 1.6, [[[89, 95], [89, 118]]]);
      } else { shape(p, hide, 'M36 62 C34 88 46 106 62 112 Q89 120 116 112 C132 106 144 88 142 62 Q89 88 36 62Z', { bevel: 10, sheen: .4, tex: T.scales, dark: .05 }); shape(p, belly, 'M42 80 Q89 100 136 80 C132 98 122 106 114 109 Q89 116 64 109 C56 106 46 98 42 80Z', { bevel: 9, tex: (a) => (a % 6 === 0 ? -1.3 : .15) }); shape(p, '#26081c', 'M38 62 Q89 86 140 62 L139 74 Q89 96 39 74Z', { bevel: 0 }); }
      // upper head
      shape(p, hide, 'M36 62 C30 34 52 8 89 7 C126 8 148 34 142 62 Q132 74 118 72 Q108 66 100 74 Q89 80 78 74 Q70 66 60 72 Q46 74 36 62Z', { bevel: 24, sheen: .45, tex: T.scales });
      wash(p, '#1f3f74', 'M66 10 Q89 4 112 10 L104 34 L96 24 L89 40 L82 24 L74 34Z', .5); wash(p, '#5f9fc0', 'M40 50 Q46 28 64 18 L58 30 Q48 40 46 58Z', .3);
      // snout pits, brow ridges
      ovals(p, '#14243f', [[80, 58, 3.4, 2.2], [98, 58, 3.4, 2.2]], { bevel: 0 }); creases(p, '#1f3f74', 1.6, [[[74, 50], [89, 46], [104, 50]], [[72, 66], [76, 56]], [[106, 66], [102, 56]], [[78, 44], [89, 40], [100, 44]]]);
      // teeth
      const up1 = [[46, 68, 48, 82, 7], [55, 71, 56, 88, 8], [65, 69, 66, 80, 7], [74, 71, 74, 84, 7], [104, 71, 104, 84, 7], [113, 69, 112, 80, 7], [123, 71, 122, 88, 8], [132, 68, 130, 82, 7]];
      if (A) { spikes(p, '#efe4c4', up1.map(t => [t[0], t[1], t[2], t[3] + 8, t[4] + 2]).concat([[86, 76, 86, 86, 6], [93, 76, 93, 85, 6]]), { bevel: 2.2, sheen: .2 }); spikes(p, '#efe4c4', [[52, 106, 50, 84, 10], [62, 116, 62, 98, 9], [73, 121, 73, 108, 8], [106, 121, 105, 108, 8], [116, 116, 116, 97, 9], [126, 106, 128, 84, 10]], { bevel: 2.4, sheen: .2 }); }
      else { spikes(p, '#efe4c4', up1.map(t => [t[0], t[1], t[2], t[3] - 4, t[4]]), { bevel: 2.2, sheen: .2 }); spikes(p, '#f6ecd0', [[44, 80, 40, 56, 11], [60, 87, 59, 66, 9], [70, 90, 70, 76, 8], [82, 92, 82, 78, 7], [96, 92, 96, 79, 7], [108, 90, 109, 75, 8], [118, 87, 120, 65, 9], [134, 80, 139, 55, 11]], { bevel: 2.4, sheen: .2 }); }
      // eyes: two that hate you, four that are only curious
      p.mirror(89, () => { ovals(p, '#24477a', [[121, 40, 13, 9.6]], { bevel: 4, sheen: .3 }); shape(p, INK, 'M108 42 Q118 31 132 36 Q133 45 122 48 Q113 48 108 42Z', { bevel: 0 }); shape(p, hide, 'M105 40 Q118 26 136 33 L134 37 Q120 32 108 43Z', { bevel: 3, light: .1 }); ovals(p, INK, [[131, 54, 4, 3], [111, 26, 3.4, 2.6]], { bevel: 0 }); });
      for (const s of [-1, 1]) {
        const x = 89 + s * 32;
        if (o.alt) p.glowPath('#ffb43d', c => c.ellipse(x, 43, 8, 1.2, 0, 0, 7)); else { p.glow(x, 41, 2, '#ffb43d', 17); p.glowPath('#ffb43d', c => c.ellipse(x, 41, 7, 5, 0, 0, 7)); p.glowPath('#fff0a0', c => c.ellipse(x - 2, 39.5, 3, 1.6, 0, 0, 7)); p.glowPath('#2a0f14', c => c.ellipse(x, 41, 1.4, 4.6, 0, 0, 7)); }
        p.glow(89 + s * 42, 54, 1.7, '#ffd36b', 6); p.glow(89 + s * 22, 26, 1.5, '#ffd36b', 6);
      }
      // horns, barnacles, a harpoon nobody came back for
      p.mirror(89, () => { p.tube([[104, 14], [112, 4], [124, 3], [130, 9]], 5, 1.2, '#d8c8a0', { bevel: 3.4, tex: T.rings }); }); spikes(p, fin, [[80, 10, 76, -1, 9], [89, 9, 89, -4, 10], [98, 10, 102, -1, 9]], { bevel: 2.6 });
      ovals(p, '#d9d2c0', [[50, 32, 4, 3.6], [56, 26, 3, 2.6], [47, 39, 2.4, 2.2], [134, 62, 3, 2.6], [128, 66, 2.4, 2], [60, 104, 3, 2.6]], { bevel: 2.2 }); dots(p, INK, [[49, 31, 2, 2], [56, 26], [134, 62], [60, 104]]);
      p.with({ x: 70, y: 20, rot: -.75 }, () => { strokes(p, '#a77a48', 2.6, [[[0, 0], [0, -22]]], { bevel: 1.5, tex: T.wood }); strokes(p, '#a8b7b4', 2.6, [[[0, 5], [0, -4]]], { bevel: 1.3, sheen: .6 }); }); strokes(p, '#d8c08a', 1.4, [[[56, 6], [44, 16], [34, 14], [28, 30], [31, 44]]], { bevel: 1, tex: T.rings });
      // whiskers and a well bucket, still attached
      p.tube([[62, 74], [44, 88], [36, 104 + J * .4], [26, 106 + J * .4]], 2.6, 1, fin, { bevel: 2 }); p.tube([[116, 74], [134, 90], [142, 106 + J * .4], [154, 104 + J * .4]], 2.6, 1, fin, { bevel: 2 });
      if (!A) p.with({ x: 134, y: 84, rot: o.alt ? .1 : -.05 }, () => { strokes(p, '#d8c08a', 1.4, [[[0, -6], [0, 6]]], { bevel: 1 }); strokes(p, '#8d8f98', 1.4, [[[-7, 14], [-5, 6], [5, 6], [7, 14]]], { bevel: 1 }); shape(p, '#a77a48', 'M-8 13 H8 L6 28 H-6Z', { bevel: 3, tex: T.wood }); shape(p, '#8d8f98', 'M-8 16 H8 L7.5 19 H-7.5Z M-6.6 24 H6.6 L6 27 H-6Z', { bevel: 1.2, sheen: .5 }); });
    });
    // the water line
    shape(p, '#4fa7a8', `M0 150 V${143 + o.b} Q10 ${138 - o.b} 20 143 Q32 148 44 142 Q58 136 70 143 Q84 149 98 143 Q112 137 124 143 Q138 148 150 142 Q164 137 178 ${144 - o.b} V150Z`, { bevel: 3, sheen: .4 }); creases(p, '#c8f4ea', 1.4, [[[4, 143], [12, 141], [22, 145]], [[44, 144], [56, 140], [68, 145]], [[98, 145], [110, 140], [122, 145]], [[148, 144], [160, 140], [172, 144]]]);
    if (A) dots(p, '#a8ece8', [[20, 126, 2, 3], [30, 118, 2, 2], [40, 132, 3, 3], [146, 128, 2, 3], [156, 118, 2, 2], [138, 134, 3, 3], [10, 134, 2, 2], [168, 130, 2, 3]], FLAT);
  }

  def('eelkin', 110, 120, 1.1, '#c08ac0', eelkin, 8, 7);
  def('drowned', 124, 126, 1.12, '#8f9ad0', drowned, 16, 19);
  def('bloattoad', 112, 90, .8, '#6fb0a8', bloattoad, 6);
  def('siren', 118, 124, 1.12, '#8fa0e0', siren, 11, 8);
  def('leviathan', 196, 160, 1.33, '#c07aa8', leviathan, 11, 9);

  /* ================= biome 3: The Kilns ================= */

  const EMBER = '#ff8a2a';
  /* glowing cracks */
  const cracks = (p, color, w, list) => p.glowPath(color, c => { c.lineWidth = w; for (const l of list) l.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); return 'stroked'; });

  /* Plays with fire. Is winning. */
  function cinderimp(p, o) {
    const A = o.att, red = '#e2a03a', coal = '#5a4650', horn = '#6a5260', y = o.b;
    p.tube([[34, 62], [18, 74], [3, 70], [0, 56]], 3, 1.4, red, { bevel: 2.4, tex: T.skin }); flame(p, 0, 58, 8, 13, o.t);
    // wings, more for show
    p.mirror(40, (q, s) => p.with({ rot: A ? -.25 : o.alt ? .12 : 0, ox: 50, oy: 46 }, () => { shape(p, '#7c2c3e', 'M48 48 L58 24 L77 18 Q72 28 77 38 Q68 38 68 48 Q60 44 50 54Z', { bevel: 3, dark: s < 0 ? 0 : .15, tex: T.skin }); strokes(p, coal, 2, [[[48, 48], [58, 24], [77, 18]], [[58, 24], [76, 37]], [[58, 24], [67, 47]]], { bevel: 1.4 }); }));
    // legs, sooty to the knee
    p.mirror(40, () => { p.limb(48, 64, A ? 60 : 58, A ? 66 : 68, 6.5, 4.5, red, { bevel: 5 }); p.limb(A ? 60 : 58, A ? 66 : 68, 54, 78, 4.4, 3, coal, { bevel: 3, tex: T.stone }); shape(p, coal, 'M47 82 Q50 75 56 76 L67 82Z', { bevel: 2 }); spikes(p, EMBER, [[50, 80, 46, 83, 3], [57, 80, 57, 83, 3], [63, 80, 69, 83, 3]], FLAT); });
    p.with({ y }, () => {
      p.blob([[27, 54], [32, 44], [40, 42], [48, 44], [53, 54], [50, 66], [40, 71], [30, 66]], red, { bevel: 10, tex: T.skin });
      shape(p, '#f6dc9a', 'M32 55 Q40 48 48 55 Q49 66 40 68 Q31 66 32 55Z', { bevel: 6, tex: T.skin }); creases(p, '#a8432c', 1, [[[34, 58], [40, 60], [46, 58]], [[35, 63], [40, 65], [45, 63]]]); dots(p, '#7a2a20', [[40, 62]]);
      cracks(p, '#ff5a22', 1, [[[29, 52], [31, 56], [29, 60]], [[51, 50], [49, 54], [51, 59], [49, 63]]]);
      // arms
      const L = A ? [[29, 50], [14, 48], [13, 34]] : [[29, 50], [17, 58], [20, 68]], R = A ? [[51, 50], [67, 50], [67, 58]] : [[51, 50], [68, 58], [74, 46]];
      p.limb(...L[0], ...L[1], 4.6, 3.6, red); p.limb(...L[1], ...L[2], 3.8, 3.2, coal, { bevel: 3, tex: T.stone });
      p.limb(...R[0], ...R[1], 4.6, 3.6, red); p.limb(...R[1], ...R[2], 3.8, 3.2, coal, { bevel: 3, tex: T.stone });
      hand(p, L[2][0], L[2][1], A ? 3.0 : -.15, .78, coal, { claw: EMBER, splay: 1.2 }); hand(p, R[2][0], R[2][1], A ? .1 : 3.3, .85, coal, { claw: EMBER, splay: 1.2, flip: 1 });
      if (!A) flame(p, 76, 30, 11, 18, o.t + 2);
    });
    // head, most of him
    p.with({ x: 40, y: 32 + y, rot: A ? 0 : .07, sx: A ? 1.08 : 1, sy: A ? 1.08 : 1 }, () => {
      p.with({ y: -17.5 }, () => { p.with({ rot: -.5 }, () => flame(p, 0, 2, 11, 12, o.t + 1)); p.with({ rot: .5 }, () => flame(p, 0, 2, 11, 12, o.t + 2)); flame(p, 0, 3, 17, A ? 19 : 17, o.t); });
      p.mirror(0, (q, s) => { shape(p, red, `M14 -4 L30 ${s > 0 ? -12 : -9} Q29 2 16 7Z`, { bevel: 3 }); shape(p, '#7c2c3e', `M17 -2 L27 ${s > 0 ? -9 : -6} Q26 0 17 4Z`, { bevel: 1.5 }); });
      if (A) shape(p, red, 'M-14 6 C-13 24 -6 27 0 27 C6 27 13 24 14 6Z', { bevel: 5 });
      shape(p, red, 'M-18 -4 C-19 -16 -9 -19 0 -19 C9 -19 19 -16 18 -4 C18 6 11 14 0 15 C-11 14 -18 6 -18 -4Z', { bevel: 11, tex: T.skin });
      p.mirror(0, () => p.tube([[10, -13], [16, -18], [16, -27], [11, -31]], 3.6, .8, horn, { bevel: 2.6, tex: T.rings }));
      // grin
      if (A) { shape(p, '#4a0c12', 'M-13 2 Q0 7 13 2 C13 18 8 23 0 23 C-8 23 -13 18 -13 2Z', { bevel: 0 }); halo(p, 0, 14, 13, '#ff7a2a', .9); teeth(p, -11, 3.6, 11, 3.6, 8, 6, '#fff0cc', FLAT); teeth(p, -8, 21, 8, 21, 5, -5, '#fff0cc', FLAT); }
      else { shape(p, '#4a0c12', 'M-14 1 Q0 9 14 1 Q12 12 0 13 Q-12 12 -14 1Z', { bevel: 0 }); halo(p, 0, 9, 10, '#ff7a2a', .7); spikes(p, '#fff0cc', [[-11, 3, -10.5, 8, 3], [-7.6, 4.4, -7.6, 10, 3], [-4, 5, -4, 11, 3], [0, 5.3, 0, 11, 3.2], [4, 5, 4, 11, 3], [7.6, 4.4, 7.6, 10, 3], [11, 3, 10.5, 8, 3]], FLAT); }
      shape(p, red, 'M-2.5 -5 L2.5 -5 L4 1 L0 5 L-4 1Z', { bevel: 2.4, light: .2 });
      shape(p, INK, 'M-14 -9 L-4 -4 Q-5 1 -10 0 Q-14 -3 -14 -9Z M14 -9 L4 -4 Q5 1 10 0 Q14 -3 14 -9Z', { bevel: 0 });
      eye(p, -9, -3.6, 2.2, '#ffe04a', o.alt, 8); eye(p, 9, -3.6, 2.2, '#ffe04a', o.alt, 8);
      wash(p, '#4a3038', 'M-17 6 Q-12 12 -8 13 L-12 14 L-18 9Z M12 -14 L18 -10 L18 -6Z', .5);
    });
    // the ball, thrown: tails of flame streaming back to the hand
    if (A) { const x = 70, yy = 66; p.glow(x, yy, 1, '#ffb03a', 20); FIRE.forEach((col, i) => p.with({ x, y: yy, rot: -.62, sx: 1 - i * .23, sy: 1 - i * .23 }, () => p.glowPath(col, c => { c.moveTo(-12, 1); c.quadraticCurveTo(-13, -10, -17, -17); c.quadraticCurveTo(-9, -14, -7, -10); c.quadraticCurveTo(-5, -20, -2, -26); c.quadraticCurveTo(1, -16, 4, -10); c.quadraticCurveTo(7, -15, 12, -19); c.quadraticCurveTo(12, -8, 13, 1); c.quadraticCurveTo(10, 13, 0, 14); c.quadraticCurveTo(-10, 13, -12, 1); c.closePath(); }))); }
  }

  /* Fired once, badly. Glazed by somebody with taste. */
  function claygolem(p, o) {
    const A = o.att, clay = '#c06a42', glaze = '#3f7fc0', white = '#dbe6e6', y = o.b;
    const glazeDrip = d => shape(p, glaze, d, { bevel: 7, sheen: 1 });
    // legs like badly thrown pots
    shape(p, clay, 'M30 84 H50 L52 106 Q40 110 27 106Z', { bevel: 9, tex: T.stone }); shape(p, clay, 'M56 84 H76 L80 106 Q68 110 54 106Z', { bevel: 9, tex: T.stone, dark: .15 }); creases(p, '#7c3c2c', 1.4, [[[30, 95], [40, 98], [51, 95]], [[56, 95], [68, 98], [78, 95]]]);
    p.with({ y }, () => {
      // small arm: a jug where the hand should be
      const jug = (x, yy, r) => p.with({ x, y: yy, rot: r }, () => { strokes(p, white, 3, [[[7, 3], [14, 6], [13, 14], [7, 16]]], { bevel: 1.8, sheen: .6 }); shape(p, white, 'M-5 -3 H5 L10 8 Q10 18 6 20 L4 25 L0 19 L-4 26 L-6 19 Q-10 16 -10 8Z', { bevel: 6, sheen: .7 }); creases(p, glaze, 1.4, [[[-9, 5], [0, 7], [9, 5]], [[-9, 15], [0, 17], [9, 15]], [[-4, 11], [0, 9], [4, 11], [0, 13], [-4, 11]]]); shape(p, INK, 'M-6 19 L-4 26 L0 19 L4 25 L6 20 Q0 17 -6 19Z', { bevel: 0, clip: true, alpha: .75 }); });
      if (A) { p.limb(78, 46, 92, 34, 9, 7, clay, { tex: T.stone, dark: .1 }); jug(93, 28, 3.4); } else { p.limb(78, 46, 90, 62, 9, 7, clay, { tex: T.stone, dark: .15 }); jug(91, 68, -.1); }
      // body
      shape(p, clay, 'M24 40 C28 28 42 26 53 26 C66 26 78 28 82 40 C84 56 80 64 77 74 C76 88 66 92 53 92 C40 92 30 88 29 74 C26 64 22 56 24 40Z', { bevel: 20, tex: T.stone });
      creases(p, '#7c3c2c', 1.4, [[[27, 74], [53, 80], [78, 74]], [[29, 82], [53, 87], [76, 82]]]);
      // the maker's thumbprints and stamp
      ovals(p, '#9a4e34', [[36, 58, 3, 4], [42, 62, 3, 4], [70, 66, 3.4, 4]], { bevel: 1.5 });
      shape(p, white, 'M44 46 H64 L66 66 Q54 72 42 66Z', { bevel: 3, sheen: .5 }); creases(p, glaze, 1.4, [[[45, 48], [54, 50], [63, 48]], [[44, 65], [54, 69], [64, 65]], [[54, 52], [54, 65]], [[54, 56], [49, 53], [48, 57], [54, 60]], [[54, 56], [59, 53], [60, 57], [54, 60]], [[54, 63], [50, 61]], [[54, 63], [58, 61]]]);
      // cracks with the kiln still in them
      cracks(p, '#ff9a3a', 1.2, [[[31, 48], [35, 53], [32, 60], [36, 66]], [[74, 50], [71, 56], [75, 62], [72, 70], [76, 76]], [[46, 74], [50, 79], [48, 86]]]); halo(p, 33, 56, 9, EMBER, .4); halo(p, 74, 64, 10, EMBER, .4);
      glazeDrip('M24 42 C28 27 42 25 53 25 C66 25 78 27 82 42 Q80 52 77 50 Q75 44 72 44 Q70 44 69 52 Q67 58 65 51 Q64 42 58 42 Q48 41 42 42 Q40 44 39 54 Q37 60 35 52 Q34 44 31 45 Q30 54 27 54 Q25 50 24 42Z'); creases(p, '#a8d8f0', 1.2, [[[30, 34], [38, 30], [48, 28]]]);
      // the head: a jar with opinions
      p.with({ x: 53, y: A ? 17 : 19, rot: A ? .06 : -.07 }, () => {
        shape(p, clay, 'M-12 6 H12 L14 13 H-14Z', { bevel: 3, dark: .2 });
        shape(p, glaze, 'M-9 -15 H9 L11 -10 C19 -4 19 6 12 11 H-12 C-19 6 -19 -4 -11 -10Z', { bevel: 9, sheen: .9 }); shape(p, white, 'M-12 -18 H12 V-13 H-12Z', { bevel: 2, sheen: .6 }); shape(p, INK, 'M-9 -18 H7 L4 -15 L0 -17 L-4 -14Z', DETAIL);
        p.mirror(0, () => strokes(p, glaze, 3.4, [[[13, -7], [21, -7], [21, 2], [15, 4]]], { bevel: 2, sheen: .7 }));
        // a blank where the face goes, with the pencil marks for it. The kiln looks out through a crack; when he swings, the crack opens and does for a face
        shape(p, white, 'M-13 -9 Q0 -13 13 -9 Q17 1 11 9 Q0 13 -11 9 Q-17 1 -13 -9Z', { bevel: 6, sheen: .5 });
        creases(p, '#8398ac', 1, [[[0, -11], [0, 11]], [[-14, -1], [0, -2], [14, -1]], [[-6, 6], [0, 7], [6, 6]], [[-9.5, -1], [-6.5, -4], [-3.5, -1], [-6.5, 2], [-9.5, -1]], [[3.5, -1], [6.5, -4], [9.5, -1], [6.5, 2], [3.5, -1]]]);
        if (A) { const d = c => { [[-14, -4], [-9, -1], [-6, -5], [-1, 0], [3, -5], [8, -1], [14, -5], [11, 4], [6, 3], [4, 8], [-1, 4], [-5, 9], [-8, 3], [-13, 4]].forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); }; part(p, '#1a1024', d, FLAT); p.with({ y: 1, sx: .8, sy: .6 }, () => p.glowPath('#e2551c', d)); p.with({ y: 1, sx: .55, sy: .3 }, () => p.glowPath('#ffb03a', d)); creases(p, '#1a1024', 1, [[[3, -5], [5, -9], [3, -11]], [[-6, -5], [-9, -9]], [[-5, 8], [-4, 11]]]); halo(p, 0, 1, 15, EMBER, .4); }
        else { creases(p, '#1a1024', 3, [[[9, -10], [5, -5], [8, -1], [4, 4], [6, 9]], [[5, -5], [-1, -6]]]); cracks(p, o.alt ? '#c25a1c' : '#ffc04a', 1.5, [[[9, -10], [5, -5], [8, -1], [4, 4], [6, 9]], [[5, -5], [0, -6]]]); halo(p, 6, -1, o.alt ? 6 : 10, EMBER, .6); }
      });
    });
    // the big fist
    if (A) {
      p.limb(28, 44, 22, 60, 13, 14, clay, { bevel: 11, tex: T.stone }); glazeDrip('M16 40 Q22 28 36 34 L36 46 Q33 52 31 46 Q28 42 26 50 Q23 56 21 49 Q18 46 16 40Z');
      shape(p, clay, 'M2 66 C4 50 18 45 32 46 C48 46 58 54 58 70 C58 86 48 96 30 96 C12 96 2 84 2 66Z', { bevel: 12, tex: T.stone, dark: .3 });
      // four fingers curled at you, thumb across them
      [[9, 66, 13], [22, 63, 15], [35, 63, 15], [48, 66, 13]].forEach(([x, yy, r]) => { p.blob([[x - 6.5, yy - r + 5], [x, yy - r], [x + 6.5, yy - r + 5], [x + 6.4, yy + r - 4], [x, yy + r], [x - 6.4, yy + r - 4]], clay, { bevel: 7, tex: T.stone, light: .18 }); });
      creases(p, '#7c3c2c', 1.6, [[[4, 62], [9, 64], [14, 62]], [[17, 59], [22, 61], [27, 59]], [[30, 59], [35, 61], [40, 59]], [[43, 62], [48, 64], [53, 62]]]);
      p.limb(50, 78, 20, 84, 8.5, 7, clay, { bevel: 7, tex: T.stone, light: .22 }); ovals(p, '#dfa07a', [[17, 84, 3.6, 3]], { bevel: 2 });
      cracks(p, '#ff9a3a', 1.2, [[[20, 66], [24, 69], [21, 74]], [[46, 68], [50, 71], [47, 75]], [[34, 80], [38, 83], [36, 87]]]); dots(p, white, [[33, 53, 3, 2], [37, 56, 2, 2]]);
    } else {
      p.limb(27, 44 + y, 17, 66 + y, 12, 11, clay, { bevel: 10, tex: T.stone }); glazeDrip(`M15 ${42 + y} Q20 ${28 + y} 34 ${33 + y} L35 ${46 + y} Q32 ${52 + y} 30 ${46 + y} Q27 ${43 + y} 25 ${52 + y} Q22 ${58 + y} 20 ${50 + y} Q17 ${48 + y} 15 ${42 + y}Z`);
      shape(p, clay, 'M3 74 C4 64 14 62 22 64 C32 66 34 76 32 88 Q28 98 16 97 Q3 96 3 74Z', { bevel: 9, tex: T.stone }); shape(p, clay, 'M4 84 Q8 80 11 84 L12 97 Q8 101 4 97Z M12 85 Q16 81 20 85 L20 99 Q16 103 12 99Z M21 84 Q25 81 29 84 L28 97 Q24 101 20 97Z', { bevel: 4.5, tex: T.stone, light: .15 }); shape(p, clay, 'M25 72 Q33 72 34 82 Q32 90 28 86Z', { bevel: 4, tex: T.stone, light: .2 }); creases(p, '#5e2a28', 1.8, [[[12, 85], [12, 100]], [[20.5, 85], [20.5, 100]], [[4, 82], [12, 79], [21, 80], [28, 83]]]);
      cracks(p, '#ff9a3a', 1.2, [[[8, 72], [13, 76], [10, 81]]]);
    }
  }

  /* Breathes for the fire. Nobody breathes for him. */
  function bellowsman(p, o) {
    const A = o.att, leather = '#a35c3a', ox = '#4a7a94', wood = '#c08f52', brass = '#d8a544', cloth = '#5f7360', y = o.b, sq = A ? -7 : o.alt ? 4 : 0;
    // legs
    p.limb(42, 86, 37, 100, 7, 5, cloth, { tex: T.cloth }); p.limb(60, 86, 66, 100, 7, 5, cloth, { tex: T.cloth, dark: .15 }); dots(p, '#a8b08a', [[37, 92, 5, 1], [37, 92, 1, 4], [41, 92, 1, 4], [62, 90, 4, 1], [65, 90, 1, 5]]);
    shape(p, wood, 'M26 109 Q26 101 36 101 L44 103 L44 109Z M59 109 L59 103 L67 101 Q78 101 79 109Z', { bevel: 3, tex: T.wood });
    p.with({ y }, () => {
      // coal sack on his back
      shape(p, '#6b5648', 'M62 28 C78 22 90 34 86 56 L72 62Z', { bevel: 8, tex: T.cloth, dark: .15 }); ovals(p, '#3a2c38', [[72, 27, 5, 4], [80, 30, 5, 4.4], [77, 24, 4, 3.4]], { bevel: 2.5, sheen: .5 }); p.glow(77, 26, 1.2, EMBER, 6);
      // the pleats: he is mostly pleats
      const n = 6;
      for (let i = 0; i < n; i++) { const t = i / (n - 1), yy = 40 + i * 9, w = 22 + Math.sin(t * 2.6 + .3) * 13 + sq; shape(p, ox, `M${51 - w + 4} ${yy - 5} H${51 + w - 4} L${51 + w} ${yy} L${51 + w - 4} ${yy + 5} H${51 - w + 4} L${51 - w} ${yy}Z`, { bevel: 3.4, tex: T.skin, dark: i === n - 1 ? .2 : 0 }); }
      // front board, studs, valve
      shape(p, wood, 'M51 32 C58 34 62 42 68 54 C76 70 70 90 51 91 C32 90 26 70 34 54 C40 42 44 34 51 32Z', { bevel: 5, tex: T.wood }); creases(p, '#7a5230', 1, [[[44, 44], [41, 60], [43, 88]], [[58, 44], [61, 60], [59, 88]], [[51, 36], [51, 90]]]);
      dots(p, '#f0d080', [[50, 35, 2], [42, 45, 2], [59, 45, 2], [35, 56, 2], [66, 56, 2], [31, 68, 2], [69, 68, 2], [34, 80, 2], [66, 80, 2], [43, 87, 2], [57, 87, 2]]);
      ovals(p, brass, [[51, 68, 10, 10]], { bevel: 3, sheen: .7 }); ovals(p, '#2a1018', [[51, 68, 7, 7]], { bevel: 0 }); halo(p, 51, 68, A ? 16 : 11, EMBER, A ? 1 : .7); cracks(p, '#ffb04a', 1.4, [[[46, 65], [56, 65]], [[45, 68.5], [57, 68.5]], [[46, 72], [56, 72]]]);
      strokes(p, leather, 2, [[[40, 34], [36, 44], [30, 52]], [[62, 34], [66, 44], [72, 52]]], { bevel: 1.2 });
      // handles
      const hx = 34 + sq;
      p.mirror(51, () => p.limb(51 + hx - 6, 70, 51 + hx + 6, 68, 3, 3.4, wood, { bevel: 2, tex: T.wood }));
      // arms working him
      p.mirror(51, (q, s) => { const ex = 51 + hx + (A ? 9 : 8), ey = A ? 46 : 50; p.limb(66, 38, ex, ey, 6, 4.4, '#c99a7c', { tex: T.skin, dark: s < 0 ? .12 : 0 }); p.limb(ex, ey, 51 + hx + 4, 63, 5, 4.6, leather, { bevel: 3.4 }); hand(p, 51 + hx + 3, 62, .35, .9, leather, { len: .7, splay: .4 }); });
      // scarf
      shape(p, '#a83a40', 'M36 32 Q51 40 67 32 L68 40 Q51 48 35 40Z', { bevel: 3, tex: T.cloth }); shape(p, '#a83a40', 'M40 40 L48 43 L45 58 L41 54 L37 58Z', { bevel: 2.4, tex: T.cloth, dark: .1 });
    });
    // head: hood, goggles, nozzle
    p.with({ x: 51, y: (A ? 22 : 20) + y, rot: A ? 0 : -.09 }, () => {
      shape(p, leather, 'M-16 14 C-20 -4 -14 -19 0 -19 C14 -19 20 -4 16 14 Q0 20 -16 14Z', { bevel: 9, tex: T.skin }); creases(p, '#d89a6a', 1, [[[0, -19], [0, -8]]]); dots(p, '#e8c08a', [[-2, -16, 5, 1], [-2, -12, 5, 1]]); shape(p, leather, 'M-5 -17 L-3 -21 L-6 -25 L4 -26 L9 -22 L4 -20 L6 -17Z', { bevel: 2.4 }); strokes(p, '#d8c08a', 1.6, [[[-4, -19], [1, -20.5], [6, -18.5]]], { bevel: 1 });
      strokes(p, '#5a3430', 3, [[[-17, -2], [0, -5], [17, -2]]], { bevel: 1.4 });
      ovals(p, brass, [[-8.4, -2, 6.6, 6.4], [8.4, -2, 6.6, 6.4]], { bevel: 2.4, sheen: .7 }); ovals(p, '#30141a', [[-8.4, -2, 4.6, 4.4], [8.4, -2, 4.6, 4.4]], { bevel: 0 });
      for (const x of [-8.4, 8.4]) { if (o.alt) p.glowPath(EMBER, c => c.rect(x - 4, -1.5, 8, 1.2)); else { halo(p, x, -2, 9, EMBER, .6); p.glowPath('#ff9a34', c => c.arc(x, -2, 3.6, 0, 7)); p.glowPath('#ffe6a0', c => c.ellipse(x - 1, -3.2, 1.7, 1.2, 0, 0, 7)); } }
      // nozzle, foreshortened at you
      p.limb(0, 5, 0, 12, 6.5, 7.5, brass, { bevel: 4, sheen: .8 }); ovals(p, brass, [[0, 13, 9, 8]], { bevel: 2.6, sheen: .9 }); ovals(p, '#2a1018', [[0, 13.6, 5.6, 4.8]], { bevel: 0 }); dots(p, '#8a5f28', [[-6, 4, 2, 1], [5, 4, 2, 1]]);
      if (!A) { halo(p, 0, 14, 9, EMBER, .8); p.glowPath('#ff8a2a', c => c.ellipse(0, 14.6, 3.6, 2.4, 0, 0, 7)); p.glowPath('#ffe07a', c => c.ellipse(0, 15, 2, 1.2, 0, 0, 7)); }
    });
    if (A) {
      // a lungful, delivered
      halo(p, 51, 72, 40, '#ff7a2a', .55); const blast = new Path2D('M45 36 C42 52 27 58 14 78 C20 77 23 77 26 77 C21 88 21 94 24 104 C30 97 34 93 38 91 C38 99 42 105 47 109 C52 102 54 97 57 91 C62 95 67 99 74 104 C76 94 76 86 73 77 C78 79 83 82 88 85 C80 62 62 52 57 36Z');
      FIRE.forEach((c, i) => p.with({ x: 0, y: 0, ox: 51, oy: 37, sx: 1 - i * .23, sy: 1 - i * .13 }, () => { const g = p.g; p.lit = true; g.save(); g.setTransform(...p.tf); g.fillStyle = c; g.fill(blast); g.restore(); }));
      [[12, 62], [92, 66], [6, 92], [96, 96]].forEach(([a, b]) => p.glow(a, b, 1.2, '#ffc040', 5));
    }
  }

  /* A stove that got up. */
  function furnace(p, o) {
    const A = o.att, iron = '#66788c', dk = '#46546a', brass = '#d2a04a', y = o.b;
    const bricks = '#a8583e';
    // lion feet, from a better class of stove
    p.mirror(52, (q, s) => { p.tube([[66, 88], [78, 90], [77, 101], [82, 106]], 6, 4, brass, { bevel: 4, sheen: .6, dark: s < 0 ? 0 : .12 }); shape(p, brass, 'M73 109 Q74 102 81 102 Q91 103 92 109Z', { bevel: 2.6, sheen: .6 }); creases(p, '#7a5228', 1, [[[80, 105], [80, 109]], [[85, 105], [86, 109]]]); });
    p.with({ y }, () => {
      // chimney
      p.with({ rot: A ? .06 : 0, ox: 60, oy: 26 }, () => { strokes(p, dk, 11, [[[62, 28], [62, 14]], [[62, 14], [76, 8]]], { bevel: 5, sheen: .5, tex: T.rust }); strokes(p, brass, 2.4, [[[56, 21], [68, 21]], [[72, 3.4], [77, 14]]], { bevel: 1.4, sheen: .6 }); flame(p, 83, 9, 9, A ? 14 : 9, o.t); });
      // arms of jointed pipe
      const pipe = (pts, d) => { strokes(p, dk, 7, [pts], { bevel: 3.4, sheen: .5, dark: d, tex: T.rust }); ovals(p, brass, [[pts[1][0], pts[1][1], 5, 5]], { bevel: 3, sheen: .7 }); };
      const poker = (x, yy, r) => p.with({ x, y: yy, rot: r }, () => { strokes(p, '#8d8f9a', 2.6, [[[0, 10], [0, -30]], [[0, -24], [6, -26], [7, -31]]], { bevel: 1.4, sheen: .5 }); p.glowPath('#ff7a2a', c => { c.lineWidth = 2.4; c.moveTo(0, -26); c.lineTo(0, -33); c.moveTo(1, -24); c.lineTo(6, -26); c.lineTo(7, -31); c.stroke(); return 'stroked'; }); halo(p, 2, -30, 9, EMBER, .6); ovals(p, brass, [[0, 12, 3.4]], { bevel: 2, sheen: .6 }); });
      const shov = (x, yy, r) => p.with({ x, y: yy, rot: r }, () => { strokes(p, wood2, 3, [[[0, -16], [0, 10]]], { bevel: 1.6, tex: T.wood }); shape(p, '#8d8f9a', 'M-8 8 H8 L9 24 Q0 30 -9 24Z', { bevel: 3, sheen: .6, tex: T.rust }); ovals(p, '#3a2c38', [[-3, 14, 4, 3.4], [4, 16, 4, 3.6], [0, 20, 4.4, 3.4]], { bevel: 2.4, sheen: .5 }); p.glow(3, 15, 1.2, EMBER, 6); p.glow(-2, 20, 1, EMBER, 5); }), wood2 = '#a77a48';
      if (A) { poker(94, 32, .05); pipe([[76, 46], [92, 54], [94, 38]], .1); shov(8, 26, 3.05); pipe([[28, 46], [12, 50], [8, 32]], 0); }
      else { pipe([[76, 46], [92, 54], [93, 70]], .1); poker(94, 68, .12); pipe([[28, 46], [12, 54], [11, 68]], 0); shov(11, 70, .08); }
      p.mirror(52, () => { ovals(p, iron, [[A ? 95 : 93.5, A ? 35 : 70, 5, 4.6]], { bevel: 3, sheen: .5 }); });
      // belly
      shape(p, iron, 'M32 26 H72 C74 34 86 44 86 62 C86 80 76 90 72 94 H32 C28 90 18 80 18 62 C18 44 30 34 32 26Z', { bevel: 20, sheen: .55, tex: (a, b) => T.rust(a, b) * .75 });
      wash(p, '#a4502f', 'M22 70 Q28 88 34 94 H70 Q80 86 84 72 L80 92 H26Z', .4);
      // top plate, a skirt of brass, a kettle
      shape(p, dk, 'M26 22 H78 L80 29 H24Z', { bevel: 2.6, sheen: .6 }); shape(p, brass, 'M30 90 H74 L77 96 H27Z', { bevel: 2.4, sheen: .6 });
      p.with({ x: 39, y: A ? 14 : o.alt ? 16 : 17, rot: A ? -.3 : o.alt ? .1 : 0 }, () => { strokes(p, '#3f4656', 1.8, [[[-7, -4], [0, -13], [7, -4]]], { bevel: 1 }); p.tube([[7, 0], [13, -3], [15, -7]], 2.6, 1.4, '#b8674a', { bevel: 1.8, sheen: .7 }); shape(p, '#b8674a', 'M-9 4 C-10 -5 -5 -8 0 -8 C5 -8 10 -5 9 4Z', { bevel: 4, sheen: .9 }); ovals(p, brass, [[0, -8.6, 1.8]], { bevel: 1.2 }); });
      const riv = []; for (let i = 0; i < 9; i++) riv.push([28 + i * 6, 25, 2]); for (let i = 0; i < 7; i++) { riv.push([33 + i * 6, 92, 2]); } [[22, 50], [20, 60], [21, 70], [82, 50], [83, 60], [82, 70]].forEach(r => riv.push([r[0], r[1], 2])); dots(p, '#c4d0d8', riv);
      // vents for eyes, under an iron brow
      shape(p, dk, 'M29 36 L49 42 L48 47 L28 43Z M75 36 L55 42 L56 47 L76 43Z', { bevel: 2.4, sheen: .6 }); shape(p, '#260d14', 'M31 43 L47 47 Q44 53 37 52 Q32 50 31 43Z M73 43 L57 47 Q60 53 67 52 Q72 50 73 43Z', { bevel: 0 });
      eye(p, 39, 47.6, 2.4, '#ffb63a', o.alt, 9); eye(p, 65, 47.6, 2.4, '#ffb63a', o.alt, 9);
      // the door
      const mouth = 'M31 60 Q52 50 73 60 L72 80 Q52 88 32 80Z';
      if (A) {
        shape(p, dk, 'M28 57 Q52 46 76 57 L75 84 Q52 92 29 84Z', { bevel: 3, sheen: .5 }); shape(p, '#3a0c10', mouth, { bevel: 0 }); halo(p, 52, 70, 40, '#ff6a1f', .85);
        p.glowPath('#c8321a', c => { c.moveTo(32, 80); c.quadraticCurveTo(52, 88, 72, 80); c.lineTo(73, 62); c.lineTo(68, 66); c.lineTo(64, 56); c.lineTo(58, 63); c.lineTo(52, 52); c.lineTo(46, 63); c.lineTo(41, 56); c.lineTo(36, 66); c.lineTo(31, 62); c.closePath(); });
        [[38, 80, 15, 24], [66, 80, 15, 24], [52, 83, 22, 34], [45, 83, 12, 20], [60, 83, 12, 20]].forEach(([a, b, c, d], i) => { p.glowPath(FIRE[1], g => fl(g, a, b, c, d, i)); p.glowPath(FIRE[2], g => fl(g, a, b, c * .66, d * .66, i)); p.glowPath(FIRE[3], g => fl(g, a, b, c * .36, d * .4, i)); });
        spikes(p, '#8d9aa8', [[37, 57, 37, 67, 7], [47, 54, 47, 65, 7], [57, 54, 57, 65, 7], [67, 57, 67, 67, 7], [42, 84, 42, 75, 7], [52, 86, 52, 76, 7], [62, 84, 62, 75, 7]], { bevel: 2, sheen: .6 });
        // door flung wide
        shape(p, iron, 'M28 58 L12 54 L10 86 L29 83Z', { bevel: 3, sheen: .6, tex: T.rust }); strokes(p, brass, 2, [[[16, 66], [15, 74]]], { bevel: 1.2 });
      } else {
        shape(p, dk, 'M28 57 Q52 46 76 57 L75 84 Q52 92 29 84Z', { bevel: 3, sheen: .5 }); shape(p, '#3a0c10', mouth, { bevel: 0 }); halo(p, 52, 72, 24, '#ff6a1f', .8);
        [[40, 81, 14, 18], [64, 81, 14, 17], [52, 84, 18, 24]].forEach(([a, b, c, d], i) => { p.glowPath(FIRE[0], g => fl(g, a, b, c * 1.3, d * 1.2, i + o.t)); p.glowPath(FIRE[1], g => fl(g, a, b, c, d, i + o.t)); p.glowPath(FIRE[2], g => fl(g, a, b, c * .6, d * .62, i + o.t)); });
        // bars that happen to look like teeth
        spikes(p, '#8d9aa8', [[35, 58, 36, 72, 7], [43.5, 55, 44, 70, 7], [52, 53, 52, 69, 7], [60.5, 55, 60, 70, 7], [69, 58, 68, 72, 7], [39, 83, 39.5, 74, 6], [47.5, 86, 48, 76, 6], [56.5, 86, 56, 76, 6], [65, 83, 64.5, 74, 6]], { bevel: 2, sheen: .6 });
        strokes(p, brass, 2.4, [[[73, 68], [79, 68], [79, 74]]], { bevel: 1.4, sheen: .6 }); dots(p, brass, [[27, 62, 3, 5], [27, 76, 3, 5]]);
      }
      // bricks showing where the iron gave out
      shape(p, bricks, 'M76 78 L83 74 L80 86 L73 90 L70 85Z', { bevel: 1, tex: (a, b) => (b % 4 === 0 || (a + (b >> 2 & 1) * 3) % 6 === 0 ? -1.4 : .2) });
    });
    // smoke
    ovals(p, '#6a5a68', A ? [[88, -4, 6, 4], [94, 2, 3, 3]] : o.alt ? [[90, 0, 4, 3], [96, -4, 5, 3.4]] : [[88, -2, 5, 3.4], [95, -5, 3.4, 2.6]], { bevel: 3, dark: .1 });
  }
  /* bare flame outline for fires behind bars */
  function fl(c, x, y, w, h, i) {
    const s = Math.sin(i * 2.1) * w * .2; c.moveTo(x - w * .4, y);
    c.bezierCurveTo(x - w * .8, y - h * .35, x - w * .15, y - h * .5, x + s, y - h); c.bezierCurveTo(x + w * .2, y - h * .6, x + w * .8, y - h * .3, x + w * .4, y); c.closePath();
  }

  /* Boss. Runs a tight kiln. Has never lost a finger of his own. */
  function kilnmaster(p, o) {
    const A = o.att, skin = '#b8452f', soot = '#5a434c', apron = '#8a5a3a', iron = '#7a8494', brick = '#b0654a', brass = '#d8a544', y = o.b;
    const brickTex = (a, b) => (b % 6 === 0 || (a + (Math.floor(b / 6) & 1) * 5) % 10 === 0 ? -1.5 : B1(a, b) * .7);
    const hammer = (x, yy, r, s) => p.with({ x, y: yy, rot: r, sx: s, sy: s }, () => {
      strokes(p, '#9c6a40', 5.4, [[[0, -34], [0, 34]]], { bevel: 3, tex: T.wood }); strokes(p, '#5a3430', 6.4, [[[0, 14], [0, 30]]], { bevel: 3, tex: T.rings });
      shape(p, iron, 'M-22 -54 L-18 -58 H18 L22 -54 V-36 L18 -32 H-18 L-22 -36Z', { bevel: 6, sheen: .8, tex: T.rust }); shape(p, '#535c6c', 'M-8 -59 H8 V-31 H-8Z', { bevel: 3, sheen: .6 });
      cracks(p, '#ff9a3a', 1.6, [[[-19, -50], [-14, -46], [-17, -41], [-12, -37]], [[14, -54], [17, -47], [13, -42]]]); halo(p, -17, -45, 12, EMBER, .5); p.glowPath('#ffcf6a', c => { c.lineWidth = 1.4; c.moveTo(-3, -50); c.lineTo(3, -45); c.lineTo(-3, -40); c.stroke(); return 'stroked'; });
    });
    p.with({ y: y * .6 }, () => {
      // the kiln he wears, chimneys lit
      [[40, 8, 14], [124, 4, 15]].forEach(([x, t, w], i) => { flame(p, x + w / 2, t + 6, 15, A ? 25 - i * 4 : 17 + i * 2, o.t + i); shape(p, brick, `M${x} ${t + 4} H${x + w} L${x + w + 2} 60 H${x - 2}Z`, { bevel: 4, tex: brickTex, dark: i * .1 }); shape(p, brick, `M${x - 3} ${t + 2} H${x + w + 3} V${t + 8} H${x - 3}Z`, { bevel: 2, light: .1 }); });
      shape(p, brick, 'M36 92 C30 40 56 22 89 22 C122 22 148 40 142 92Z', { bevel: 14, tex: brickTex, dark: .1 }); strokes(p, iron, 3.6, [[[34, 74], [48, 44], [89, 30], [130, 44], [144, 74]]], { bevel: 2, sheen: .5, tex: T.rust });
      ovals(p, '#260d14', [[54, 44, 4, 5], [124, 44, 4, 5]], { bevel: 0 }); p.glow(54, 45, 2.4, EMBER, 10); p.glow(124, 45, 2.4, EMBER, 10);
      // legs
      shape(p, soot, 'M50 124 H82 L80 158 H46Z', { bevel: 9, tex: T.cloth }); shape(p, soot, 'M96 124 H128 L132 158 H98Z', { bevel: 9, tex: T.cloth, dark: .15 });
      shape(p, iron, 'M44 146 H82 L84 164 Q64 170 38 166 L40 156Z', { bevel: 6, sheen: .6, tex: T.rust }); shape(p, iron, 'M96 146 H134 L138 156 L142 166 Q116 170 94 164Z', { bevel: 6, sheen: .6, tex: T.rust, dark: .1 }); creases(p, '#3d4454', 1.6, [[[42, 157], [62, 160], [82, 156]], [[96, 156], [116, 160], [136, 157]]]);
      // torso
      shape(p, skin, 'M32 74 C36 56 58 50 89 50 C120 50 142 56 146 74 C148 96 136 108 134 128 C122 138 56 138 44 128 C42 108 30 96 32 74Z', { bevel: 24, sheen: .25, tex: T.skin });
      creases(p, '#7c2430', 1.8, [[[56, 78], [70, 88], [86, 84]], [[122, 78], [108, 88], [92, 84]], [[89, 62], [89, 84]], [[42, 92], [50, 102], [48, 116]], [[136, 92], [128, 102], [130, 116]]]);
      cracks(p, '#ffb04a', 1.5, [[[48, 70], [54, 76], [50, 84], [56, 92]], [[130, 68], [124, 75], [129, 82], [124, 90]], [[50, 104], [54, 110], [51, 118]]]); halo(p, 52, 80, 13, EMBER, .4); halo(p, 126, 78, 13, EMBER, .4);
      // apron
      shape(p, apron, 'M62 80 H116 L120 104 L128 112 L126 150 L116 146 L108 154 L97 148 L87 155 L77 148 L67 153 L60 146 L52 150 L50 112 L58 104Z', { bevel: 7, tex: T.skin }); strokes(p, '#5e3830', 4, [[[64, 82], [54, 66], [56, 54]], [[114, 82], [124, 66], [122, 54]]], { bevel: 2 });
      wash(p, '#3a2028', 'M54 128 Q90 116 126 130 L126 152 H52Z', .45); creases(p, '#c08a58', 1, [[[65, 84], [113, 84]], [[56, 113], [54, 146]], [[122, 113], [123, 146]]]); dots(p, brass, [[64, 82, 3], [112, 82, 3], [57, 108, 2], [120, 108, 2]]);
      // belt of tools and small urns that used to be staff
      shape(p, '#5e3830', 'M46 110 Q89 122 132 110 L133 118 Q89 131 45 118Z', { bevel: 3, sheen: .3 }); shape(p, brass, 'M80 113 H98 V127 H80Z', { bevel: 3, sheen: .8 }); shape(p, INK, 'M84 117 H94 V123 H84Z', DETAIL); p.glow(89, 120, 1.6, EMBER, 8);
      strokes(p, iron, 2.4, [[[58, 118], [57, 136]], [[63, 119], [66, 136]]], { bevel: 1.3, sheen: .6 }); [[112, 124], [123, 122]].forEach(([a, b]) => { shape(p, '#d9d2c0', `M${a - 3} ${b} H${a + 3} L${a + 5} ${b + 6} L${a + 3} ${b + 12} H${a - 3} L${a - 5} ${b + 6}Z`, { bevel: 3, sheen: .5 }); shape(p, '#3f7fc0', `M${a - 5} ${b + 5} H${a + 5} V${b + 7} H${a - 5}Z`, DETAIL); });
    });
    // tongs arm, with a work in progress
    const tx = A ? 158 : 152, ty = A ? 92 : 112 + y;
    p.limb(138, 72 + y, A ? 158 : 156, A ? 78 : 92 + y, 15, 11, skin, { bevel: 12, sheen: .25, tex: T.skin, dark: .1 }); p.limb(A ? 158 : 156, A ? 78 : 92 + y, tx, ty, 11, 8.5, soot, { bevel: 8, tex: T.stone });
    p.with({ x: tx, y: ty + 6, rot: A ? .35 : o.alt ? .04 : 0 }, () => {
      strokes(p, '#8d95a4', 3, [[[-4, -6], [3, 10], [-8, 22], [-6, 32]], [[4, -6], [-3, 10], [8, 22], [6, 32]]], { bevel: 1.8, sheen: .6 });
      p.with({ y: 36, sx: .62, sy: .62 }, () => { skull(p, { color: '#ffb060', open: A ? 5 : 0 }); }); halo(p, 0, 36, 18, '#ff7a2a', .75); p.glow(-3.6, 36, 1.5, '#fff3c4', 4); p.glow(3.6, 36, 1.5, '#fff3c4', 4);
    });
    hand(p, tx, ty, .1, 1.7, soot, { len: .62, splay: .3 });
    // pauldron
    shape(p, iron, `M118 ${64 + y} C120 ${50 + y} 142 ${46 + y} 154 ${60 + y} L158 ${78 + y} L146 ${72 + y} L138 ${80 + y} L128 ${70 + y}Z`, { bevel: 7, sheen: .6, tex: T.rust }); spikes(p, iron, [[134, 54 + y, 138, 42 + y, 8], [148, 58 + y, 158, 48 + y, 8]], { bevel: 2.4, sheen: .6 });

    // head
    p.with({ x: 89, y: (A ? 52 : 50) + y, rot: A ? .05 : -.03 }, () => {
      p.mirror(0, () => p.tube([[13, -14], [28, -16], [36, -28], [33, -42]], 6.5, 1, '#3f3a48', { bevel: 4.6, sheen: .5, tex: T.rings }));
      shape(p, skin, 'M-18 -12 C-18 -26 18 -26 18 -12 L19 14 H-19Z', { bevel: 8, tex: T.skin, dark: .1 });
      // beard of fire
      const fb = A ? 1.25 : 1; [[-13, 10, 12, 24], [13, 10, 12, 24], [-7, 12, 13, 32], [7, 12, 13, 31], [0, 12, 16, 40]].forEach(([a, b, c, d], i) => { for (let k = 0; k < 3; k++) p.glowPath(FIRE[k], g => { g.save(); g.translate(a, b); g.scale(1, -1); fl(g, 0, 0, c * (1.15 - k * .32), d * fb * (1.08 - k * .27) * (o.alt && i % 2 ? .9 : 1), i + o.t + a * .1); g.restore(); }); }); halo(p, 0, 22, 32, '#ff6a1f', .45);
      // welding mask
      shape(p, iron, A ? 'M-20 -18 Q0 -28 20 -18 L22 2 L12 8 H-12 L-22 2Z' : 'M-20 -18 Q0 -28 20 -18 L22 4 L13 18 Q0 23 -13 18 L-22 4Z', { bevel: 8, sheen: .75, tex: T.rust }); shape(p, '#535c6c', 'M-21 -10 Q0 -17 21 -10 L21 -1 Q0 -7 -21 -1Z', { bevel: 2, sheen: .5 }); shape(p, '#260d14', 'M-17 -8.4 Q0 -14 17 -8.4 L16 -3 Q0 -8 -16 -3Z', { bevel: 0 });
      const slit = o.alt ? 1.4 : 3.4; halo(p, 0, -8, 24, '#ffb03a', .6); p.glowPath('#ffb03a', c => { c.moveTo(-15, -7); c.quadraticCurveTo(0, -12.4, 15, -7); c.lineTo(15, -7 + slit); c.quadraticCurveTo(0, -12.4 + slit, -15, -7 + slit); c.closePath(); }); p.glowPath('#fff6d8', c => { c.ellipse(-8, -7.6, 3, slit * .5, -.2, 0, 7); c.ellipse(8, -7.6, 3, slit * .5, .2, 0, 7); });
      if (A) { shape(p, '#3a0c10', 'M-12 8 H12 L10 21 Q0 26 -10 21Z', { bevel: 0 }); halo(p, 0, 15, 14, '#ffb03a', 1); teeth(p, -10, 8, 10, 8, 6, 6, '#e8dcc0', FLAT); teeth(p, -8, 23, 8, 23, 4, -5, '#e8dcc0', FLAT); }
      else { p.glowPath('#ff8a2a', c => { for (let i = -2; i <= 2; i++) c.rect(i * 4 - 1, 7 + Math.abs(i), 2, 7); }); }
      dots(p, '#d6dee4', [[-18, -14, 2], [17, -14, 2], [-19, 1, 2], [18, 1, 2], [-1, -22, 2]]);
    });
    // hammer arm
    if (A) {
      // coming down on you, and close
      p.limb(38, 72, 18, 74, 17, 14, skin, { bevel: 13, sheen: .25, tex: T.skin }); p.limb(18, 74, 30, 92, 14, 12, soot, { bevel: 9, tex: T.stone });
      p.with({ x: 36, y: 90, rot: 2.72 }, () => { p.with({ sx: 1.75, sy: 1.18 }, () => hammer(0, 0, 0, 1)); });
      cracks(p, '#ff9a3a', 1.6, [[[12, 74], [18, 80], [15, 86], [22, 92]]]); fist(p, 37, 93, 2.72, 2, soot);
    }
    else { p.limb(40, 72 + y, 22, 92 + y, 16, 12, skin, { bevel: 12, sheen: .25, tex: T.skin }); hammer(22, 114 + y, .05, 1.05); p.limb(22, 92 + y, 24, 112 + y, 12, 9.5, soot, { bevel: 8, tex: T.stone }); cracks(p, '#ff9a3a', 1.4, [[[20, 90 + y], [24, 97 + y], [20, 102 + y], [25, 109 + y]]]); hand(p, 23, 114 + y, .1, 1.9, soot, { len: .6, splay: .3 }); }
    [[30, 30], [146, 22], [70, 10], [108, 14], [18, 60], [160, 64]].forEach(([a, b], i) => { if (A || (i + (o.alt || 0)) % 2) p.glow(a, b - (o.alt ? 3 : 0), 1, '#ffc040', 4); });
  }

  def('cinderimp', 98, 92, .75, '#a870b0', cinderimp, 9, 9);
  def('claygolem', 112, 113, 1.05, '#8f90d0', claygolem, 5, 2);
  def('bellowsman', 110, 119, 1.1, '#8a8ac0', bellowsman, 9, 4);
  def('furnace', 124, 122, 1.12, '#b07ab0', furnace, 12, 9);
  def('kilnmaster', 186, 182, 1.35, '#a078c8', kilnmaster, 14, 9);
})(typeof window !== 'undefined' ? window : globalThis);
