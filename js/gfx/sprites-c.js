/* Marrowdeep enemy sprites, part C: the second wave, biomes 0 to 3 (part D has 4 to 7).
   0 Potter's Field   gravecrow coffincrab corpselight mourner | hearse
   1 Root Cellar      preserve blindmole turnipknight larderpede | cellarman
   2 Drowned Cisterns brassdiver angler belljelly leechdoctor | admiral
   3 The Kilns        teapot salamander stoker glasswidow | pilotlight
   Every enemy is one function (p, o) where o is the pose: {b: breath in px, t: flicker phase, alt: second idle, att: attacking}.
   Coordinates are canvas pixels, feet on the bottom row, painted back to front. The brushes are shared with part D as MD.SpriteKit.brush. */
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
  K.grip = fist;   // for the other parts, which have only the open hand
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

  /* leaf shapes fanning out: feathers, petals, flames of cloth. [x, y, angle, length, width]; odd ones go down first so neighbours keep their edges */
  function leaves(p, color, list, o) {
    for (const odd of [1, 0]) {
      const set = list.filter((l, i) => i % 2 === odd); if (!set.length) continue;
      part(p, color, c => {
        for (const [x, y, a, len, w] of set) {
          const cs = Math.cos(a), sn = Math.sin(a), at = (u, v) => [x + cs * u - sn * v, y + sn * u + cs * v];
          const q = [at(0, -w * .35), at(len * .45, -w), at(len * .9, -w * .5), at(len, 0), at(len * .9, w * .5), at(len * .45, w), at(0, w * .35)];
          c.moveTo(...q[0]); c.bezierCurveTo(...q[1], ...q[2], ...q[3]); c.bezierCurveTo(...q[4], ...q[5], ...q[6]); c.closePath();
        }
      }, Object.assign({ bevel: 2.5 }, o, odd ? { dark: ((o && o.dark) || 0) + .2 } : null));
    }
  }
  /* faceted crystals [x, y, angle, length, width]: dark body, lit facet, white ridge */
  function crystals(p, list, color, o) {
    for (const [x, y, a, len, w] of list) {
      const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + c * u - s * v, y + s * u + c * v], up = s * -.5 + c * .72 > 0;
      const A = at(0, -w * .7), B = at(len * .6, -w), P = at(len, 0), C = at(len * .52, w), D = at(0, w * .7), M = at(len * .5, 0), R = at(0, 0);
      p.poly([A, B, P, C, D], color, Object.assign({ bevel: 1, dark: .45 }, o)); p.poly(up ? [A, B, P, M, R] : [D, C, P, M, R], color, Object.assign({ bevel: 0, edge: false, light: .5 }, o));
      p.line([M, P], 1, '#f4fdff', { clip: true });
    }
  }
  /* zigzag bolts in the glow layer */
  const bolts = (p, color, width, list) => p.glowPath(color, c => { c.lineWidth = width; for (const l of list) l.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); return 'stroked'; });
  /* limb with an elbow or knee, as one shape */
  const joint = (p, a, b, c, r1, r2, r3, color, o) => part(p, color, g => {
    for (const [u, v, r, q] of [[a, b, r1, r2], [b, c, r2, r3]]) { const t = Math.atan2(v[1] - u[1], v[0] - u[0]); g.moveTo(u[0] + Math.cos(t + 1.571) * r, u[1] + Math.sin(t + 1.571) * r); g.arc(u[0], u[1], r, t + 1.571, t - 1.571); g.arc(v[0], v[1], q, t - 1.571, t + 1.571); g.closePath(); }
  }, o);
  /* see-through colour over what is there: glass, veils, water */
  const glaze = (p, color, d, alpha) => part(p, color, new Path2D(d), { bevel: 0, edge: false, dither: 0, alpha });
  K.brush = { INK, GORE, BONE, FLAT, DETAIL, FIRE, WITCHFIRE, T, N1, N2, B1, B2, part, shape, wash, glaze, strokes, tubes, halo, creases, dots, ovals, spikes, teeth, eye, flame, hand, skull, ribs, leaves, crystals, bolts, joint, def };

  /* ================= biome 0: Potter's Field ================= */

  /* Dressed for the occasion. Every occasion. */
  function gravecrow(p, o) {
    const A = o.att, coat = '#4a68a8', deep = '#2f3f74', beak = '#eaa03a', y = o.b, cx = 56;
    // legs
    strokes(p, '#c9803a', 3, A ? [[[48, 74], [38, 84], [30, 92]], [[64, 74], [74, 84], [82, 90]]] : [[[48, 82], [46, 90], [45, 99]], [[64, 82], [67, 90], [67, 99]]], { bevel: 1.8 });
    if (A) { spikes(p, beak, [[30, 90, 19, 90, 4], [30, 91, 22, 98, 4], [30, 91, 31, 101, 4], [31, 90, 39, 96, 4], [82, 89, 93, 88, 4], [82, 90, 90, 97, 4], [82, 90, 81, 100, 4], [81, 90, 73, 95, 4]], { bevel: 1.4 }); }
    else spikes(p, beak, [[45, 98, 34, 103, 4], [45, 98, 44, 105, 4], [45, 98, 54, 103, 4], [67, 98, 57, 103, 4], [67, 98, 67, 105, 4], [67, 98, 78, 103, 4]], { bevel: 1.4 });
    // wings
    if (A) {
      p.mirror(cx, (q, s) => {
        leaves(p, deep, [[70, 44, .55, 30, 5], [74, 42, .3, 36, 5], [80, 38, .05, 38, 5.5], [84, 32, -.25, 38, 5.5], [86, 26, -.55, 36, 5.5], [86, 20, -.9, 30, 5]], { dark: s < 0 ? 0 : .1 });
        leaves(p, coat, [[64, 48, .75, 24, 5], [68, 44, .5, 26, 5], [73, 40, .2, 26, 5], [78, 34, -.1, 26, 5], [82, 28, -.4, 24, 5], [84, 22, -.75, 22, 4.5]], { dark: s < 0 ? 0 : .1 });
        p.tube([[62, 42], [74, 34], [86, 20]], 7, 3.4, coat, { bevel: 5, tex: T.fur });
      });
    } else leaves(p, deep, [[50, 80, 1.75, 22, 5], [56, 82, 1.57, 24, 5], [62, 80, 1.4, 22, 5]]);
    p.with({ y: A ? -2 : y }, () => {
      shape(p, coat, 'M34 52 C28 72 38 90 56 91 C74 90 84 72 78 52 C74 36 38 36 34 52Z', { bevel: 15, tex: T.fur });
      const br = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - (r & 1); i++) br.push([42 + i * 7 + (r & 1) * 3.5, 56 + r * 7, 42 + i * 7 + (r & 1) * 3.5, 65 + r * 7, 6]); spikes(p, '#6f8ccb', br, { bevel: 1.6, clip: true });
      if (!A) p.mirror(cx, (q, s) => {
        shape(p, coat, 'M70 42 C88 44 96 62 88 88 L82 80 L79 91 L73 81 L69 87 C62 74 62 56 64 46Z', { bevel: 6, tex: T.fur, dark: s < 0 ? 0 : .12 });
        leaves(p, deep, [[86, 66, 1.62, 25, 4], [81, 68, 1.7, 22, 4], [75, 68, 1.75, 18, 4]], { dark: s < 0 ? 0 : .1 }); creases(p, '#8fa9de', 1, [[[72, 48], [84, 56], [87, 66]], [[70, 54], [78, 60]]]);
      });
      // black tie, and a locket that opens on somebody else's grandmother
      strokes(p, '#d9596a', 3, [[[40, 48], [56, 57], [72, 48]]], { bevel: 1.6 }); shape(p, '#d9596a', 'M56 56 L46 51 V62Z M56 56 L66 51 V62Z', { bevel: 2 });
      const lk = A ? 73 : 56, ly = A ? 63 : 66; if (A) strokes(p, '#e6bb4c', 1.2, [[[62, 54], [70, 58]]], { bevel: 1 });
      ovals(p, '#e6bb4c', [[lk, ly, 5, 6]], { bevel: 3, sheen: .7 }); ovals(p, '#f3e4c4', [[lk, ly, 2.6, 3.4]], { bevel: 0 }); dots(p, '#6a3a40', [[lk - 1, ly - 1], [lk + 1, ly - 1]]);
    });
    // head
    p.with({ x: cx, y: (A ? 30 : 35) + y, rot: A ? 0 : o.alt ? .16 : -.12, sx: A ? 1.12 : 1, sy: A ? 1.12 : 1 }, () => {
      spikes(p, coat, [[-12, 6, -22, 14, 8], [-10, 11, -16, 20, 8], [12, 6, 22, 14, 8], [10, 11, 16, 20, 8], [0, 12, 0, 23, 9]], { bevel: 2, tex: T.fur });
      shape(p, coat, 'M-16 -2 C-17 -15 -8 -20 0 -20 C8 -20 17 -15 16 -2 C16 10 8 15 0 15 C-8 15 -16 10 -16 -2Z', { bevel: 10, tex: T.fur });
      if (A) {
        shape(p, '#7c1a30', 'M-8 2 H8 L4 26 Q0 30 -4 26Z', { bevel: 2 }); shape(p, '#e0697a', 'M-2 10 Q0 6 2 10 L1 23 H-1Z', { bevel: 1.5 });
        shape(p, beak, 'M-7 18 L0 34 L7 18 L4 24 H-4Z', { bevel: 2, dark: .15 });
        shape(p, beak, 'M-10 1 C-7 -8 7 -8 10 1 L4 8 L1 16 L-4 8Z', { bevel: 4, sheen: .4, light: .1 });
      } else { shape(p, '#b06a2a', 'M-8 4 L1 27 L8 4Z', { bevel: 2 }); shape(p, beak, 'M-9 0 C-7 -8 7 -8 9 0 C8 10 5 18 2 26 C-3 20 -8 10 -9 0Z', { bevel: 5, sheen: .5 }); creases(p, '#9a5a24', 1, [[[-7, 5], [-2, 9], [2, 24]]]); }
      dots(p, '#5a3020', [[-4, -2, 2, 1], [3, -2, 2, 1]]);
      ovals(p, INK, [[-9.5, -6, 4.6, 4.4], [9.5, -6, 4.6, 4.4]], { bevel: 0 }); eye(p, -9.5, -6, 2.4, '#ffdf6b', o.alt, 7); eye(p, 9.5, -6, 2.4, '#ffdf6b', o.alt, 7);
      shape(p, deep, 'M-17 -7 L-4 -10 L-5 -13 L-15 -13Z M17 -7 L4 -10 L5 -13 L15 -13Z', { bevel: 1.5 });
      // hat, with the crepe band
      p.with({ x: 2, y: -17, rot: .14 }, () => {
        shape(p, '#6a4a72', 'M-9 0 L-10 -17 Q0 -21 10 -17 L9 0Z', { bevel: 4, sheen: .4, tex: T.cloth }); shape(p, '#d9596a', 'M-9.5 -7 H9.5 L9 -2 H-9Z', { bevel: 1.5 });
        shape(p, '#7a5684', 'M-17 0 Q0 -6 17 0 Q0 6 -17 0Z', { bevel: 2, sheen: .4 }); strokes(p, '#d9596a', 2.4, [[[8, -4], [16, 0], [18, 10], [23, 15 + (o.alt ? 2 : 0)]]], { bevel: 1.4 });
      });
    });
    if (A) leaves(p, coat, [[14, 74, .4, 9, 2], [98, 80, 2.4, 9, 2], [50, 100, .2, 8, 2]]);
  }

  /* Found an empty shell. It was not empty when he found it. */
  function coffincrab(p, o) {
    const A = o.att, red = '#e0603a', pale = '#f0b27a', wood = '#8f6040', y = o.b, cx = 62;
    // back legs
    p.mirror(cx, (q, s) => { const d = s < 0 ? .1 : .25; for (const [a, b, c, e, f, g] of [[88, 70, 104, 62, 113, 82], [86, 76, 98, 72, 104, 92]]) { strokes(p, red, 5, [[[a, b], [c, e]]], { bevel: 2.6, dark: d }); spikes(p, red, [[c - 1, e - 2, f, g, 6]], { bevel: 2, dark: d }); ovals(p, pale, [[c, e, 3, 2.6]], { bevel: 2, dark: d }); } });
    // the coffin, worn upright
    p.with({ x: 60, y: 42 + y * .6 + (A ? -3 : 0), rot: A ? -.1 : .07 }, () => {
      shape(p, '#5a3a30', 'M-16 -40 H18 L32 -18 L22 38 H-20 L-28 -18Z', { bevel: 3 });
      shape(p, wood, 'M-19 -39 H14 L27 -18 L18 38 H-23 L-32 -18Z', { bevel: 3, tex: T.wood });
      shape(p, '#6b4232', 'M-14 -33 H9 L20 -16 L12 34 H-17 L-25 -16Z', { bevel: 2, tex: T.wood, dark: .1 }); creases(p, '#4b2c26', 1.2, [[[-7, -33], [-9, 33]], [[3, -33], [2, 33]]]);
      shape(p, '#e0b04a', 'M-13 -14 H8 V-2 H-13Z', { bevel: 2, sheen: .5 }); creases(p, '#7a4f28', 1, [[[-10, -10], [5, -10]], [[-10, -6], [1, -6]]]);
      shape(p, '#e0b04a', 'M-5 -30 H0 V-26 H4 V-22 H0 V-17 H-5 V-22 H-9 V-26 H-5Z', { bevel: 1.5, sheen: .5 });
      dots(p, '#e6d6ac', [[-19, -37, 2], [11, -37, 2], [-30, -18, 2], [23, -18, 2]]); strokes(p, '#7fae52', 2, [[[24, -20], [20, -8], [22, 4]], [[22, -4], [16, 2]]], { bevel: 1.4 }); ovals(p, '#7fae52', [[15, 3, 3, 2.4], [24, 5, 2.6, 2.2]], { bevel: 1.6 });
      // the previous owner's hand, still knocking
      if (A) { shape(p, INK, 'M10 -34 L24 -16 L22 -4 L14 -14Z', { bevel: 0 }); strokes(p, BONE, 3, [[[18, -16], [31, -25]]], { bevel: 1.8 }); hand(p, 31, -25, -2.3, .8, BONE, { splay: 1.2 }); }
    });
    // shell
    p.with({ y }, () => {
      shape(p, red, 'M24 74 C24 58 42 52 62 52 C82 52 100 58 100 74 C100 88 84 94 62 94 C40 94 24 88 24 74Z', { bevel: 13, sheen: .45, tex: T.skin });
      spikes(p, pale, [[27, 66, 18, 60, 6], [34, 58, 28, 50, 6], [90, 58, 96, 50, 6], [97, 66, 106, 60, 6]], { bevel: 1.8 }); dots(p, '#f6c890', [[42, 60, 3, 2], [50, 57, 2, 2], [76, 58, 3, 2], [83, 62, 2, 2], [36, 66, 2, 2]]); creases(p, '#93302c', 1.4, [[[36, 72], [48, 66], [62, 68], [76, 66], [88, 72]]]);
      shape(p, pale, 'M36 80 Q62 72 88 80 Q80 92 62 93 Q44 92 36 80Z', { bevel: 6 });
      // mouthparts
      if (A) { shape(p, '#5a1220', 'M46 78 H78 L74 92 Q62 97 50 92Z', { bevel: 2 }); teeth(p, 48, 79, 76, 79, 7, 5, '#fff0cc', FLAT); teeth(p, 51, 92, 73, 92, 5, -4, '#fff0cc', FLAT); }
      else strokes(p, '#a8402e', 3, [[[54, 80], [52, 87], [57, 90]], [[62, 80], [62, 90]], [[70, 80], [72, 87], [67, 90]]], { bevel: 1.8 });
      // eyes on stalks
      for (const [bx, ex, ey] of A ? [[54, 46, 38], [70, 80, 40]] : [[54, 50, 44], [70, 76, 41 + (o.alt ? 2 : 0)]]) { p.limb(bx, 60, ex, ey + 4, 3.2, 2.6, red, { bevel: 2 }); ovals(p, '#f7ecd0', [[ex, ey, 6, 6]], { bevel: 3 }); if (o.alt && ex < 60) { shape(p, red, `M${ex - 7} ${ey - 2} Q${ex} ${ey - 9} ${ex + 7} ${ey - 2} V${ey + 2} H${ex - 7}Z`, { bevel: 2 }); } p.glowPath('#3df0a8', c => c.ellipse(ex, ey + (o.alt && ex < 60 ? 3 : 0), 2.6, o.alt && ex < 60 ? 1.4 : 3.4, 0, 0, 7)); p.glowPath('#0c3a30', c => c.rect(ex - .5, ey - 2, 1.4, 4)); }
    });
    // front legs
    p.mirror(cx, (q, s) => { strokes(p, red, 5.5, [[[82, 84], [94, 84]]], { bevel: 2.8, dark: s < 0 ? 0 : .12 }); spikes(p, red, [[93, 82, 97, 99, 7]], { bevel: 2, dark: s < 0 ? 0 : .12 }); ovals(p, pale, [[94, 83, 3.4, 3]], { bevel: 2 }); });
    // claws: one for show, one for business
    const claw = (x, yy, rot, k, open) => p.with({ x, y: yy, rot, sx: k, sy: Math.abs(k) }, () => {
      p.with({ rot: open }, () => shape(p, red, 'M-2 -4 C8 -8 14 -18 12 -34 C4 -30 -2 -20 -4 -8Z', { bevel: 4, sheen: .4 })); 
      shape(p, red, 'M-7 4 C-16 -2 -20 -18 -12 -36 C-6 -28 -4 -20 0 -10 C4 -4 6 2 3 8 C0 11 -4 10 -7 4Z', { bevel: 6, sheen: .5, tex: T.skin, light: .05 });
      teeth(p, -10, -28, -3, -12, 4, 0, '#fff0cc', FLAT); dots(p, '#f7e6c0', [[-9, -25, 3, 2], [-7, -20, 3, 2], [-5, -15, 3, 2]]); dots(p, '#f6c890', [[-13, -12, 2, 3], [-11, -4, 2, 2]]);
    });
    if (A) { joint(p, [34, 76 + y], [16, 72], [18, 58], 5, 4.4, 4, red, { bevel: 3 }); claw(20, 54, -.25, 1.25, .5); joint(p, [90, 76 + y], [106, 70], [106, 60], 4.6, 4, 3.6, red, { bevel: 3, dark: .1 }); claw(105, 56, .3, -.85, .5); }
    else { joint(p, [34, 78 + y], [18, 84], [16, 76], 5, 4.4, 4, red, { bevel: 3 }); claw(20, 76 + y, .1, 1.1, .15); joint(p, [90, 78 + y], [106, 84], [106, 76], 4.6, 4, 3.6, red, { bevel: 3, dark: .1 }); claw(105, 74 + y, .25, -.72, .15); }
  }

  /* A light in the churchyard. Follow it and there will be two. */
  function corpselight(p, o) {
    const A = o.att, wax = '#efe0b8', y = o.b * 2 + (A ? 2 : 0), CF = ['#3a3fb8', '#5f8cf0', '#9fd8ff', '#f4fbff'], cx = 48;
    // the body: cold fire, all of it tail
    halo(p, cx, 58 + y, A ? 46 : 38, '#5f8cf0', .5);
    const w = o.alt ? 3 : 0, tongue = (c, x, yy, a, len, r, k) => { const L = len * (k * .6 + .4), R = r * k, cs = Math.cos(a), sn = Math.sin(a), at = (u, v) => [x + cs * u - sn * v, yy + y + sn * u + cs * v], b = v => v * R; c.moveTo(...at(0, b(-1))); c.bezierCurveTo(...at(L * .35, b(-1.3)), ...at(L * .5, b(.1)), ...at(L, b(-.5))); c.bezierCurveTo(...at(L * .72, b(.6)), ...at(L * .45, b(1.5)), ...at(0, b(1))); c.closePath(); };
    const fire = [[48, 50, 1.62 - w * .03, 56, 14], [38, 52, 1.95, 42, 10], [58, 52, 1.2 + w * .04, 44, 10], [33, 50, 2.55, 34, 8], [64, 50, .62, 36, 8], [30, 44, 3.35, 28, 7], [67, 44, -.35 + w * .04, 30, 7], [32, 47, 2.95, 24, 7], [65, 47, .15, 26, 7]];
    [[CF[0], 1], [CF[1], .68], [CF[2], .36]].forEach(([col, k]) => p.glowPath(col, c => { for (const f of fire) tongue(c, ...f, k); c.moveTo(cx + 20 * k, 48 + y); c.ellipse(cx, 48 + y, 20 * k + 4, 14 * k, 0, 0, 7); }));
    // funeral ribbon caught in it
    p.tube([[24, 56 + y], [38, 66 + y], [58, 66 + y], [74, 58 + y], [84, 66 + y], [80 + w, 78 + y], [88, 86 + y]], 3.4, 1.8, '#c2404e', { bevel: 2, tex: T.cloth }); shape(p, '#c2404e', `M30 ${60 + y} L24 ${74 + y} L30 ${72 + y} L34 ${80 + y} L38 ${66 + y}Z`, { bevel: 2 }); 
    // the skull
    p.with({ x: cx, y: 44 + y - (A ? 4 : 0), rot: A ? 0 : o.alt ? .1 : -.06, sx: 1.28, sy: 1.22 }, () => {
      const j = A ? 10 : 2;
      skull(p, { color: '#dfd3b4', open: j, tex: T.bone });
      if (A) { p.glowPath('#5f8cf0', c => c.ellipse(0, 15, 6, 6, 0, 0, 7)); p.glowPath('#d6f2ff', c => c.ellipse(0, 16, 3.4, 4, 0, 0, 7)); teeth(p, -6, 12, 6, 12, 5, 4, '#f7ecd0', FLAT); }
      creases(p, '#8f7a68', 1, [[[6, -17], [4, -10], [8, -6]]]);
      eye(p, -5.8, 0, 2.4, '#8fe0ff', false, 9); eye(p, 5.8, .4, o.alt ? 1.4 : 2.4, '#8fe0ff', false, 9);
      // wax over the crown, three stubs
      shape(p, wax, 'M-14 -8 C-13 -18 -7 -21 0 -21 C8 -21 13 -17 13.5 -9 L11 -3 L9.5 -11 L6 -9 L4 0 L1.5 -10 L-3 -11 L-6 -5 L-8 -12 L-11 -9 L-12 -1Z', { bevel: 4, sheen: .4 });
      for (const [x, yy, h, ww] of [[-8, -17, 7, 4.4], [1, -19, 13, 6.4], [9, -16, 5, 4]]) { shape(p, wax, `M${x - ww / 2} ${yy + 2} V${yy - h} H${x + ww / 2} V${yy + 2}Z`, { bevel: 2 }); dots(p, '#fff8e0', [[x - ww / 2 + 1, yy - h + 1, 1, h * .5]]); }
      dots(p, INK, [[1, -34, 1, 2], [-8, -26, 1, 2], [9, -23, 1, 2]]);
    });
    const fy = 44 + y - (A ? 4 : 0), k = A ? 1.45 : 1;
    flame(p, cx + 1.5 + (o.alt ? 3 : 0), fy - 41, 11 * k, 17, o.t, CF); flame(p, cx - 10, fy - 30, 6 * k, 10 * k, o.t + 1, CF); flame(p, cx + 12, fy - 26, 6 * k, 9 * k, o.t + 2, CF);
    if (A) for (const [x, yy, r] of [[16, 30, 1.8], [84, 26, 1.6], [12, 66, 1.4], [88, 92, 1.4], [30, 96, 1.3]]) p.glow(x, yy, r, '#9fd8ff', 7);
  }

  /* Hired by the hour. Nobody has told her the hour is up. */
  function mourner(p, o) {
    const A = o.att, dress = '#8a74c0', deep = '#54447e', lace = '#f0e6d8', skin = '#cfc6c8', y = o.b, cx = 52;
    // skirts: a bell with three flounces
    shape(p, deep, 'M34 62 C26 80 14 94 8 109 H96 C90 94 78 80 70 62Z', { bevel: 9, tex: T.cloth });
    for (const [yy, w, d] of [[106, 45, .1], [94, 36, .05], [82, 26, 0]]) {
      shape(p, dress, `M${cx - w * .62} ${yy - 20} C${cx - w * .8} ${yy - 12} ${cx - w} ${yy - 6} ${cx - w} ${yy} Q${cx} ${yy + 9} ${cx + w} ${yy} C${cx + w} ${yy - 6} ${cx + w * .8} ${yy - 12} ${cx + w * .62} ${yy - 20}Z`, { bevel: 8, tex: T.cloth, dark: d });
      const f = []; for (let i = -3; i <= 3; i++) f.push([[cx + i * w * .17, yy - 14], [cx + i * w * .27, yy + 1]]); creases(p, deep, 1.3, f);
      const l = []; for (let i = 0; i < Math.round(w / 3.2); i++) { const n = Math.round(w / 3.2), t = (i + .5) / n * 2 - 1; l.push([cx + t * w, yy + 4 - t * t * 4, 3.3, 2.6]); } ovals(p, lace, l, { bevel: 1.6 });
    }
    p.with({ y }, () => {
      // bodice, jet buttons, a brooch with hair in it
      shape(p, dress, 'M34 42 Q52 34 70 42 L67 58 L65 72 Q52 78 39 72 L37 58Z', { bevel: 9, tex: T.cloth }); shape(p, lace, 'M42 38 L52 58 L62 38 Q52 34 42 38Z', { bevel: 3, tex: T.cloth }); dots(p, INK, [[51, 60, 2], [51, 65, 2], [51, 70, 2]]);
      ovals(p, '#e0b04a', [[52, 48, 4, 4.4]], { bevel: 2, sheen: .6 }); ovals(p, '#7a2f3c', [[52, 48, 2, 2.4]], { bevel: 0 }); shape(p, '#c2404e', 'M38 70 Q52 77 66 70 L66 75 Q52 82 38 75Z', { bevel: 2 });
      // far arm
      if (A) { joint(p, [68, 45], [82, 40], [86, 24], 6, 5, 3.6, dress, { bevel: 4, tex: T.cloth, dark: .1 }); ovals(p, lace, [[86, 24, 5, 3]], { bevel: 1.6 }); hand(p, 86, 22, 3.3, 1.1, skin, { splay: 1.3, len: 1.1, claw: '#7a2f3c' }); }
      else { joint(p, [68, 45], [78, 58], [68, 68], 6, 5, 3.6, dress, { bevel: 4, tex: T.cloth, dark: .1 }); ovals(p, lace, [[67, 68, 3.6, 4.4]], { bevel: 1.6 }); hand(p, 66, 68, 1.4, .8, skin, { splay: .4, len: .8 });
        // prayer book, held upside down
        p.with({ x: 55, y: 71, rot: -.12 }, () => { shape(p, '#a8323a', 'M-9 -7 H9 V7 H-9Z', { bevel: 2 }); dots(p, '#f0e6d8', [[-8, 6, 16, 2]], FLAT); shape(p, '#e0b04a', 'M-1 -4 H1 V1 H4 V3 H1 V5 H-1 V3 H-4 V1 H-1Z', FLAT); }); }
    });
    // bonnet, face and veil
    const hy = (A ? 24 : 26) + y;
    p.with({ x: cx, y: hy, rot: A ? 0 : o.alt ? -.05 : .06 }, () => {
      const g = A ? 11 : 0;
      shape(p, '#6b5aa0', 'M-19 14 C-24 -8 -14 -23 0 -23 C14 -23 24 -8 19 14 L12 20 H-12Z', { bevel: 7, tex: T.cloth });
      const r = []; for (let i = 0; i < 11; i++) { const a = -3.3 + i * .347; r.push([Math.cos(a) * 14.5, Math.sin(a) * 15.5 - 1, 4, 4]); } ovals(p, lace, r, { bevel: 2 });
      shape(p, skin, `M-12 -4 C-13 -14 -6 -16 0 -16 C6 -16 13 -14 12 -4 C12 8 7 ${15 + g} 0 ${16 + g} C-7 ${15 + g} -12 8 -12 -4Z`, { bevel: 8, tex: T.skin });
      if (A) { shape(p, '#4d1024', `M-8 4 Q0 0 8 4 C9 16 6 24 0 25 C-6 24 -9 16 -8 4Z`, { bevel: 0 }); teeth(p, -6, 4, 6, 4, 6, 5, '#f7ecd0', FLAT); teeth(p, -5, 23, 5, 23, 5, -4, '#f7ecd0', FLAT); shape(p, '#c9566a', 'M-3 18 Q0 14 3 18 L2 23 H-2Z', { bevel: 1.5 }); }
      else { creases(p, '#7a2f3c', 1.4, [[[-4, 10], [0, 8], [4, 10]]]); }
      ovals(p, '#3a2440', [[-5, -3, 4.2, 4.6], [5, -3, 4.2, 4.6]], { bevel: 0 }); creases(p, '#8a7f92', 1, [[[-10, -9], [-5, -10], [-2, -7]], [[10, -9], [5, -10], [2, -7]]]); shape(p, skin, 'M-1.5 -1 H1.5 L2 4 H-2Z', { bevel: 1.5 });
      eye(p, -5, -2, 1.7, '#7fd8ff', false, 6); eye(p, 5, -2, 1.7, '#7fd8ff', false, 6);
      // tears, professionally regular
      p.glowPath('#8fe4ff', c => { for (const s of [-1, 1]) { c.rect(s * 5 - 1, 2, 2, A ? 22 : 7 + (o.alt ? 4 : 0)); c.rect(s * 5 - 1 + s, A ? 14 : 11, 1.4, A ? 18 : 3); } });
      // roses on the bonnet
      ovals(p, '#c2404e', [[-13, -17, 5, 4.4], [-6, -22, 4.4, 4]], { bevel: 2.4 }); creases(p, '#7a1f34', 1, [[[-15, -17], [-12, -19], [-11, -16]], [[-8, -22], [-5, -23], [-5, -20]]]); spikes(p, '#6f9a4a', [[-17, -14, -23, -13, 4], [-2, -22, 4, -25, 4]], { bevel: 1.4 });
      if (A) { // veil thrown back
        shape(p, '#5a4c86', 'M10 -20 C24 -26 34 -16 42 -22 C40 -8 34 2 26 6 C26 -6 20 -14 10 -20Z', { bevel: 3, tex: T.cloth }); shape(p, '#5a4c86', 'M-14 -14 C-28 -14 -32 0 -40 0 C-34 10 -26 12 -20 8 C-22 -2 -18 -8 -14 -14Z', { bevel: 3, tex: T.cloth });
      } else {
        const v = 'M-19 -10 C-10 -16 10 -16 19 -10 C24 4 22 18 26 30 L18 26 L12 33 L4 27 L-4 34 L-12 27 L-18 33 L-25 26 C-21 14 -23 2 -19 -10Z'; glaze(p, '#4a3d70', v, .42);
        part(p, '#a99ad4', c => { for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) c.rect(-20 + i * 5 + (j & 1) * 2.5, -8 + j * 4.4, 1, 1); }, Object.assign({ alpha: .8 }, DETAIL)); creases(p, '#a99ad4', 1, [[[-19, -10], [0, -14.5], [19, -10]]]);
      }
    });
    // near arm and the handkerchief
    if (A) { joint(p, [36, 45 + y], [20, 42], [16, 26], 6.4, 5.4, 4, dress, { bevel: 4, tex: T.cloth }); ovals(p, lace, [[16, 26, 5, 3]], { bevel: 1.6 }); hand(p, 16, 24, 3, 1.25, skin, { splay: 1.3, len: 1.1, claw: '#7a2f3c', flip: 1 }); }
    else { joint(p, [36, 45 + y], [22, 58 + y], [27, 44 + y], 6.4, 5.4, 4, dress, { bevel: 4, tex: T.cloth }); ovals(p, lace, [[27, 44 + y, 4.4, 3]], { bevel: 1.6 }); shape(p, '#f7f0e2', `M20 ${40 + y} L24 ${30 + y} L34 ${32 + y} L36 ${40 + y} L32 ${50 + y} L29 ${43 + y} L24 ${58 + y} L18 ${50 + y}Z`, { bevel: 3, tex: T.cloth }); hand(p, 26, 43 + y, 3, .8, skin, { splay: .3, len: .7, flip: 1 }); }
    if (A) for (const [x, yy] of [[30, 70], [76, 68], [22, 58], [84, 56]]) p.glowPath('#8fe4ff', c => { c.moveTo(x, yy - 4); c.lineTo(x + 2, yy + 1); c.arc(x, yy + 1, 2, 0, 3.2); c.closePath(); });
  }

  /* Boss. It used to come when it was called for. */
  function hearse(p, o) {
    const A = o.att, lac = '#3f4684', dk = '#272c58', gold = '#d9a63e', bone = '#e4d7b4', plume = '#c23a4a', y = o.b, cx = 90;
    // wheels
    p.mirror(cx, (q, s) => { p.ellipse(146, 142, 15, 31, '#7a4a34', { bevel: 3, tex: T.wood }); p.ellipse(145, 142, 10, 25, '#1d1224', { bevel: 0 }); strokes(p, '#a8683e', 2.6, [[[145, 118], [145, 166]], [[137, 126], [153, 158]], [[153, 126], [137, 158]], [[135, 142], [155, 142]]], { bevel: 1.4 }); ovals(p, gold, [[145, 142, 4.4, 6]], { bevel: 2, sheen: .5 }); });
    // the carriage
    p.with({ y: y * .6, rot: A ? -.03 : 0, ox: 90, oy: 170 }, () => {
      shape(p, dk, 'M34 146 V62 Q34 48 48 46 H132 Q146 48 146 62 V146Z', { bevel: 7, sheen: .4 });
      // window, the passenger, white lilies
      shape(p, '#1a2a3e', 'M48 60 H132 V122 H48Z', { bevel: 0 }); halo(p, 90, 104, 40, '#63e8bb', .55);
      shape(p, '#96643e', 'M66 122 V84 L74 74 H106 L114 84 V122Z', { bevel: 3, tex: T.wood, dark: .15 });
      shape(p, gold, 'M44 56 H136 V62 H50 V120 H44Z M136 56 V124 H44 V118 H130 V56Z', { bevel: 2, sheen: .5 });
      for (const x of [56, 124]) { shape(p, '#a83244', `M${x - 9} 62 H${x + 9} C${x + 6} 80 ${x + (x < 90 ? -3 : 9)} 96 ${x + (x < 90 ? -6 : 6)} 118 L${x + (x < 90 ? -9 : 9)} 118 V62Z`, { bevel: 3, tex: T.cloth }); }
      // roof, scrollwork and plumes
      shape(p, lac, 'M24 54 Q28 40 48 38 L60 28 H120 L132 38 Q152 40 156 54 L150 60 H30Z', { bevel: 6, sheen: .5 });
      strokes(p, gold, 2.4, [[[30, 53], [60, 48], [90, 52], [120, 48], [150, 53]], [[62, 32], [90, 28], [118, 32]]], { bevel: 1.4, sheen: .5 });
      for (const [x, yy, r] of [[36, 40, -.25], [144, 40, .25], [62, 28, -.12], [118, 28, .12]]) p.with({ x, y: yy, rot: r + (o.alt ? .06 : 0) + (A ? r : 0) }, () => { leaves(p, plume, [[0, 0, -2.3, 16, 4], [0, 0, -.85, 16, 4], [0, 0, -1.95, 21, 4.4], [0, 0, -1.2, 21, 4.4], [0, 0, -1.57, 25, 5]], { bevel: 2 }); ovals(p, gold, [[0, 2, 4, 3.4]], { bevel: 2, sheen: .6 }); });
      // driver: a hat, a coat, and no further details
      p.with({ x: 90, y: 34, rot: A ? .1 : 0 }, () => {
        shape(p, '#6a5a8a', 'M-26 14 C-26 -2 -14 -8 0 -8 C14 -8 26 -2 26 14Z', { bevel: 7, tex: T.cloth }); shape(p, '#4a3d66', 'M-10 -8 L0 6 L10 -8 L14 -4 L4 14 H-4 L-14 -4Z', { bevel: 2 }); shape(p, INK, 'M-8 -10 H8 L6 0 Q0 5 -6 0Z', { bevel: 0 });
        shape(p, '#5a4c78', 'M-10 -11 L-11 -29 Q0 -33 11 -29 L10 -11Z', { bevel: 4, sheen: .4 }); shape(p, plume, 'M-10.5 -18 H10.5 L10 -12 H-10Z', { bevel: 1.5 }); shape(p, '#66568a', 'M-19 -11 Q0 -17 19 -11 Q0 -5 -19 -11Z', { bevel: 2, sheen: .3 });
        eye(p, -3.6, -4, 1.4, '#63f0bb', o.alt, 6); eye(p, 3.6, -4, 1.4, '#63f0bb', o.alt, 6);
      });
      // side lamps
      p.mirror(cx, () => { strokes(p, gold, 2.4, [[[146, 84], [156, 80], [160, 86]]], { bevel: 1.4 }); shape(p, gold, 'M153 90 L160 84 L167 90Z M153 112 H167 L164 118 H156Z', { bevel: 2, sheen: .5 }); shape(p, '#1f4a44', 'M155 90 H165 V112 H155Z', { bevel: 0 }); });
      for (const x of [20, 160]) { p.glow(x, 102, 2, '#63e8bb', A ? 30 : 20); flame(p, x, 111, 8, A ? 19 : 15, o.t + x, WITCHFIRE); }
      shape(p, lac, 'M30 122 H150 L146 144 H34Z', { bevel: 5, sheen: .4 }); strokes(p, gold, 2, [[[40, 130], [58, 138], [76, 130]], [[104, 130], [122, 138], [140, 130]]], { bevel: 1.2, sheen: .4 });
    });
    // harness poles
    strokes(p, '#96643e', 5, [[[50, 130], [44, 156]], [[130, 130], [136, 156]]], { bevel: 2.6, tex: T.wood });
    // horse: legs
    if (A) { joint(p, [70, 118], [48, 112], [34, 128], 10, 6, 5, bone, { bevel: 5, tex: T.bone }); joint(p, [110, 118], [134, 108], [146, 92], 10, 6, 5, bone, { bevel: 5, tex: T.bone, dark: .1 }); shape(p, '#4a3a5a', 'M26 124 L40 122 L44 136 L28 140Z M138 82 L152 80 L156 94 L142 98Z', { bevel: 3, sheen: .5 }); strokes(p, '#c8ccd4', 2, [[[29, 138], [36, 142], [43, 136]], [[139, 84], [145, 79], [152, 83]]], { bevel: 1, sheen: .7 }); joint(p, [76, 132], [70, 150], [74, 168], 9, 5, 5, bone, { bevel: 4, dark: .25 }); joint(p, [104, 132], [112, 150], [106, 168], 9, 5, 5, bone, { bevel: 4, dark: .3 }); shape(p, '#4a3a5a', 'M66 175 L69 166 H80 L83 175Z M97 175 L100 166 H111 L114 175Z', { bevel: 3, sheen: .4 }); }
    else { joint(p, [68, 118 + y], [62, 144], [64, 168], 11, 6, 5, bone, { bevel: 5, tex: T.bone }); joint(p, [112, 118 + y], [118, 144], [116, 168], 11, 6, 5, bone, { bevel: 5, tex: T.bone, dark: .1 }); ovals(p, bone, [[62, 144, 7, 6], [118, 144, 7, 6]], { bevel: 4 }); shape(p, '#4a3a5a', 'M53 175 L57 164 H71 L75 175Z M105 175 L109 164 H123 L127 175Z', { bevel: 3, sheen: .5 }); }
    // chest: ribs behind a black apron
    p.with({ y: y + (A ? -4 : 0) }, () => {
      shape(p, '#2a1a34', 'M60 96 Q90 80 120 96 L116 134 Q90 148 64 134Z', { bevel: 6 }); p.with({ x: 90, y: 104 }, () => ribs(p, 27, 5, 7.4, bone, { width: 4 }));
      shape(p, '#a83244', 'M58 92 Q90 116 122 92 L126 104 Q90 132 54 104Z', { bevel: 5, tex: T.cloth }); spikes(p, gold, [[62, 108, 61, 117, 5], [72, 115, 71, 125, 5], [82, 119, 81, 130, 5], [98, 119, 99, 130, 5], [108, 115, 109, 125, 5], [118, 108, 119, 117, 5]], { bevel: 1.6, sheen: .4 }); strokes(p, gold, 2, [[[57, 95], [90, 118], [123, 95]]], { bevel: 1.2, sheen: .4 });
      ovals(p, gold, [[90, 121, 6, 6]], { bevel: 3, sheen: .7 }); p.with({ x: 90, y: 121, sx: .26, sy: .26 }, () => skull(p, {}));
    });
    // head
    p.with({ x: 90, y: (A ? 66 : 78) + y * 1.4, rot: A ? .1 : o.alt ? .04 : -.03, sx: A ? 1.3 : 1.08, sy: A ? 1.22 : 1.08 }, () => {
      const j = A ? 15 : 2;
      // mane
      tubes(p, '#8a2c48', 5, 1, [[[-6, -20], [-20, -10], [-24, 8], [-34, 18]], [[-6, -16], [-18, 0], [-20, 18], [-28, 32]], [[6, -20], [20, -10], [24, 8], [33, 14]], [[6, -16], [18, 0], [20, 20], [27, 30]]], { bevel: 3, tex: T.fur });
      // ears
      spikes(p, bone, [[-11, -20, -17, -36, 9], [11, -20, 16, -37, 9]], { bevel: 2.4 });
      // jaw
      shape(p, '#3c0f22', `M-10 24 H10 L8 ${44 + j} H-8Z`, { bevel: 0 }); if (A) p.glow(0, 44, 3, '#63e8bb', 22);
      shape(p, bone, `M-11 ${22 + j * .3} L-9 ${42 + j} Q0 ${52 + j} 9 ${42 + j} L11 ${22 + j * .3} L7 ${40 + j} Q0 ${45 + j} -7 ${40 + j}Z`, { bevel: 3, dark: .12 }); teeth(p, -7, 43 + j, 7, 43 + j, 5, -5, '#fff4d8', { bevel: 1 });
      // long face
      shape(p, bone, 'M-17 -12 C-18 -24 -8 -28 0 -28 C8 -28 18 -24 17 -12 C17 0 13 6 11 14 L10 34 Q8 42 0 42 Q-8 42 -10 34 L-11 14 C-13 6 -17 0 -17 -12Z', { bevel: 9, tex: T.bone });
      creases(p, '#a08a70', 1.2, [[[0, -26], [-1, -14], [1, -4]], [[-7, 10], [-5, 24]], [[7, 10], [5, 24]], [[-12, 8], [-8, 6]], [[12, 8], [8, 6]]]);
      ovals(p, INK, [[-11, -6, 5.4, 6], [11, -6, 5.4, 6]], { bevel: 0 }); shape(p, INK, 'M-7 28 Q-3 24 -2 34 Q-6 36 -7 28Z M7 28 Q3 24 2 34 Q6 36 7 28Z', { bevel: 0 }); teeth(p, -7, 40.5, 7, 40.5, 5, 5.6, '#fff4d8', { bevel: 1 });
      eye(p, -11, -5, A ? 3 : 2.4, A ? '#ff5a3a' : '#7dffcf', o.alt, 11); eye(p, 11, -5, A ? 3 : 2.4, A ? '#ff5a3a' : '#7dffcf', o.alt, 11);
      // bridle and its plume
      strokes(p, '#7a2f3c', 3, [[[-15, -16], [0, -19], [15, -16]], [[-10, 18], [0, 21], [10, 18]], [[-15, -14], [-14, 2], [-10, 18]], [[15, -14], [14, 2], [10, 18]]], { bevel: 1.6 }); ovals(p, gold, [[-10, 18, 3, 3], [10, 18, 3, 3], [0, -19, 4, 4]], { bevel: 1.8, sheen: .7 });
      leaves(p, plume, [[0, -24, -2.2, 18, 4.4], [0, -24, -.95, 18, 4.4], [0, -24, -1.85, 25, 5], [0, -24, -1.3, 25, 5], [0, -24, -1.57 + (o.alt ? .1 : 0), 30, 5]], { bevel: 2.4 });
    });
    // reins
    strokes(p, '#7a2f3c', 1.8, A ? [[[76, 90], [56, 78], [76, 44]], [[104, 90], [126, 78], [104, 44]]] : [[[79, 98 + y], [58, 86], [72, 46]], [[101, 98 + y], [122, 86], [108, 46]]], { bevel: 1 });
  }

  def('gravecrow', 136, 118, .94, '#8fa4e8', gravecrow, 12, 12);
  def('coffincrab', 140, 108, 0.95, '#b08ac8', coffincrab, 8, 12);
  def('corpselight', 104, 126, 1.14, '#8f8ae0', corpselight, 17, 4);
  def('mourner', 108, 126, 1.16, '#8fb8d8', mourner, 14, 2);
  def('hearse', 184, 184, 1.27, '#7fb0c0', hearse, 8, 2);

  /* ================= biome 1: Root Cellar ================= */

  /* Damson, laid down in the plague year. It has set. Then it unset. */
  function preserve(p, o) {
    const A = o.att, jam = '#a8285a', glass = '#a9d8d0', y = o.b, cx = 50;
    // little legs of pip and stalk
    const L = A ? [[[38, 84], [26, 88], [20, 98]], [[62, 84], [74, 90], [72, 101]]] : [[[38, 88], [30, 93], [32, 101]], [[62, 88], [70, 93], [68, 101]]];
    strokes(p, '#7a4a34', 4, L, { bevel: 2.2, tex: T.bark }); for (const l of L) strokes(p, '#7a4a34', 2.4, [[l[2], [l[2][0] - 6, l[2][1] + 2]], [l[2], [l[2][0] + 6, l[2][1] + 2]]], { bevel: 1.4 });
    // jam arms, coming over the shoulder of the jar
    if (A) { p.tube([[34, 34], [20, 38], [9, 32], [9, 18]], 7, 4, jam, { bevel: 5, sheen: .8 }); p.tube([[66, 34], [80, 37], [90, 30], [91, 14]], 7, 4, jam, { bevel: 5, sheen: .8, dark: .1 }); }
    p.with({ y, rot: A ? -.05 : 0, ox: 50, oy: 90 }, () => {
      // the jar
      shape(p, glass, 'M32 30 H68 C70 36 82 38 82 50 V80 C82 90 76 92 68 92 H32 C24 92 18 90 18 80 V50 C18 38 30 36 32 30Z', { bevel: 9, sheen: .8 });
      const lvl = A ? 38 : 46 + (o.alt ? 2 : 0);
      shape(p, jam, `M23 ${lvl + 2} Q36 ${lvl - 5} 50 ${lvl + 1} Q66 ${lvl + 6} 77 ${lvl} V79 C77 86 73 87 67 87 H33 C27 87 23 86 23 79Z`, { bevel: 10, sheen: .55, tex: (a, b) => B1(a, b) * .9 });
      wash(p, '#d9486e', `M23 ${lvl + 2} Q36 ${lvl - 5} 50 ${lvl + 1} Q66 ${lvl + 6} 77 ${lvl} V${lvl + 4} Q64 ${lvl + 9} 50 ${lvl + 5} Q36 ${lvl} 23 ${lvl + 6}Z`, .8);
      // fruit, mostly
      ovals(p, '#6b1840', [[31, 60, 5, 5], [70, 78, 5, 4.4], [34, 80, 4.4, 4], [69, 55, 3.6, 3.4]], { bevel: 3, sheen: .6 }); dots(p, '#f0c878', [[44, 82, 2], [57, 80, 2], [28, 71, 2], [73, 66, 2], [40, 54, 1], [60, 52, 2]]);
      // a finger somebody was looking for
      if (!A) { p.limb(72, 74, 66, 84, 3, 2.8, '#d9a28a', { bevel: 2 }); ovals(p, '#f3dcc0', [[66, 85, 2, 2]], { bevel: 0 }); }
      // face pressed to the glass
      if (A) { shape(p, '#3c0a24', 'M30 62 Q50 50 70 62 C72 78 62 86 50 86 C38 86 28 78 30 62Z', { bevel: 3 }); teeth(p, 32, 62, 68, 62, 8, 7, '#f7ecd0', { bevel: 1 }); teeth(p, 36, 82, 64, 82, 6, -6, '#f7ecd0', { bevel: 1 }); }
      else { shape(p, '#3c0a24', 'M36 70 Q50 78 65 68 Q62 80 50 80 Q40 80 36 70Z', { bevel: 0 }); teeth(p, 40, 73, 61, 72, 5, 4, '#f7ecd0', FLAT); }
      for (const [x, yy, r] of [[40, A ? 52 : 60, 6], [61, A ? 50 : 58, 7.4]]) { ovals(p, '#f4ead0', [[x, yy, r, r]], { bevel: 4, sheen: .6 }); creases(p, '#c8596a', 1, [[[x - r, yy + 1], [x - r * .5, yy + 2]], [[x + r, yy - 2], [x + r * .5, yy - 1]]]); if (o.alt) shape(p, jam, `M${x - r - 1} ${yy + 1} Q${x} ${yy - r * 1.6} ${x + r + 1} ${yy + 1}Z`, { bevel: 2, sheen: .5 }); else ovals(p, INK, [[x + (x < 50 ? 1 : -1), yy, r * .42, r * .42]], { bevel: 0 }); }
      p.glow(41, (A ? 52 : 60) + (o.alt ? 3 : 0), 1.2, '#ffb0c8', 5); p.glow(60, (A ? 50 : 58) + (o.alt ? 3 : 0), 1.4, '#ffb0c8', 6);
      // glass highlights and a crack
      glaze(p, '#eafff8', 'M22 50 Q23 42 30 39 L32 42 Q27 46 27 54 V74 H22Z', .55); glaze(p, '#eafff8', 'M75 46 H78 V62 H75Z', .5); creases(p, '#f0fffa', 1, [[[78, 86], [70, 76], [74, 70], [66, 62]], [[70, 76], [62, 78]]]);
      // label
      p.with({ x: 47, y: A ? 97 : 88, rot: -.07 }, () => { if (A) return; shape(p, '#efe0b8', 'M-15 -5 H15 V4 H-15Z', { bevel: 1.5 }); creases(p, '#7a3a44', 1.2, [[[-12, -2], [8, -2]], [[-12, 1], [12, 1]]]); });
      // lid: gingham and string
      p.with(A ? { x: 57, y: 14, rot: .42 } : { x: 50, y: 26, rot: o.alt ? .03 : 0 }, () => {
        const d = 'M-22 5 C-24 -6 -14 -13 0 -13 C14 -13 24 -6 22 5 L25 14 L18 10 L13 17 L7 11 L0 18 L-6 11 L-13 17 L-18 10 L-26 13Z'; shape(p, '#f0e4cc', d, { bevel: 5, tex: T.cloth });
        part(p, '#c93a48', c => { for (let i = -5; i < 6; i++) { c.rect(i * 5, -14, 2, 34); c.rect(-27, i * 5, 54, 2); } }, Object.assign({ alpha: .62 }, DETAIL)); strokes(p, '#b98a4a', 2.4, [[[-21, 5], [0, 9], [21, 5]]], { bevel: 1.4, tex: T.rings }); strokes(p, '#b98a4a', 1.6, [[[12, 8], [19, 13], [15, 18]], [[12, 8], [8, 14], [10, 20]]], { bevel: 1 });
      });
    });
    if (A) { p.tube([[42, 36], [46, 20], [40, 12], [46, 4]], 6, 3, jam, { bevel: 4, sheen: .8 }); for (const [x, v] of [[7, 0], [89, -4]]) spikes(p, jam, [[x + 1, 20 + v, x - 7, 11 + v, 5], [x + 2, 19 + v, x + 2, 5 + v, 5], [x + 3, 20 + v, x + 11, 11 + v, 5]], { bevel: 1.6, sheen: .6 }); ovals(p, jam, [[22, 58, 2, 3], [86, 56, 2, 3], [28, 12, 2.4, 2], [74, 8, 2, 2]], { bevel: 1.4, sheen: .7 }); }
    else { p.tube([[30, 36], [24, 42 + y], [22, 52 + y]], 3, 2.4, jam, { bevel: 2, sheen: .8 }); p.tube([[70, 36], [77, 46], [76, 58 + y * 2], [78, 66 + y * 3]], 3, 2, jam, { bevel: 2, sheen: .8 }); }
  }

  /* Comes up through the floor. Leaves by it too, if things go badly. */
  function blindmole(p, o) {
    const A = o.att, fur = '#6d6fa3', dfur = '#4a4a78', pink = '#ee9a92', y = o.b, cx = 60;
    // heap of his own making
    if (!A) { p.with({ y }, () => shape(p, fur, 'M22 100 C16 60 34 30 60 30 C88 30 104 60 98 100Z', { bevel: 20, tex: T.fur })); }
    else shape(p, fur, 'M24 104 C14 70 30 34 60 34 C92 34 106 70 96 104Z', { bevel: 20, tex: T.fur });
    wash(p, dfur, 'M24 70 Q60 40 98 70 L98 60 Q60 20 22 60Z', .35); shape(p, '#b9a8c8', 'M42 72 Q60 62 80 72 L84 102 H38Z', { bevel: 9, tex: T.fur });
    // work braces, one gone
    strokes(p, '#c9803a', 4, [[[38, 50], [42, 72], [40, 98]]], { bevel: 2 }); ovals(p, '#e0b04a', [[41, 78, 3, 3]], { bevel: 1.6, sheen: .6 });
    // earth
    shape(p, '#7a5230', 'M6 108 C6 98 18 96 26 90 C34 94 40 88 48 93 C56 96 62 90 72 94 C82 88 90 94 98 92 C108 96 114 100 114 108Z', { bevel: 7, tex: T.bark }); shape(p, '#96683c', 'M12 108 Q20 98 30 101 Q40 96 52 102 Q66 98 78 102 Q92 98 108 108Z', { bevel: 4, tex: T.bark }); ovals(p, '#b9a07c', [[24, 98, 4, 3], [90, 99, 4.4, 3], [68, 103, 3, 2]], { bevel: 2 }); strokes(p, '#e08a8a', 2.4, [[[100, 98], [106, 92], [110, 96], [114, 90 - o.b]]], { bevel: 1.4, tex: T.rings });
    // spade hands
    const paw = (x, yy, r, k, f) => p.with({ x, y: yy, rot: r, sx: k * f, sy: k }, () => { spikes(p, '#f3e6c4', [[-10, 8, -17, 20, 6], [-5, 11, -8, 27, 6.4], [1, 12, 1, 29, 6.4], [7, 11, 10, 26, 6.4], [11, 6, 19, 17, 6]], { bevel: 2, sheen: .3 }); shape(p, pink, 'M-9 -8 C-17 0 -16 12 -8 15 Q1 18 10 14 C17 10 15 -2 8 -9Z', { bevel: 7, tex: T.skin }); creases(p, '#b8605e', 1.2, [[[-5, 5], [-6, 13]], [[1, 5], [1, 15]], [[6, 5], [8, 13]]]); });
    if (A) { p.limb(32, 62, 18, 42, 12, 8, fur, { bevel: 8, tex: T.fur }); p.limb(90, 62, 106, 44, 12, 8, fur, { bevel: 8, tex: T.fur, dark: .1 }); paw(16, 34, 2.8, 1.15, 1); paw(108, 36, -2.8, 1.15, -1); }
    else { p.limb(28, 70 + y, 18, 82 + y, 12, 8, fur, { bevel: 8, tex: T.fur }); p.limb(94, 70 + y, 103, 82 + y, 12, 8, fur, { bevel: 8, tex: T.fur, dark: .1 }); paw(18, 84 + y, .2, .9, 1); paw(103, 84 + y, -.2, .9, -1); }
    // head: all nose
    p.with({ x: cx, y: (A ? 52 : 50) + y, rot: A ? 0 : o.alt ? .1 : -.06, sx: A ? 1.12 : 1, sy: A ? 1.12 : 1 }, () => {
      shape(p, fur, 'M-26 -8 C-26 -26 -12 -32 0 -32 C12 -32 26 -26 26 -8 C26 6 16 14 10 20 H-10 C-16 14 -26 6 -26 -8Z', { bevel: 13, tex: T.fur, light: .06 });
      if (A) { shape(p, '#5c1430', 'M-11 14 H11 C13 30 8 38 0 38 C-8 38 -13 30 -11 14Z', { bevel: 2 }); shape(p, '#e0697a', 'M-5 28 Q0 24 5 28 L4 36 H-4Z', { bevel: 2 }); spikes(p, '#fff0cc', [[-5, 16, -5, 27, 4.6], [5, 16, 5, 27, 4.6], [-8, 34, -7, 26, 3], [8, 34, 7, 26, 3]], { bevel: 1 }); }
      else { shape(p, '#5c1430', 'M-10 17 Q0 23 10 17 Q7 24 0 24 Q-7 24 -10 17Z', { bevel: 0 }); spikes(p, '#fff0cc', [[-3, 20, -3, 28, 4.4], [3, 20, 3, 28, 4.4]], { bevel: 1 }); }
      shape(p, '#c9b0b8', 'M-11 0 C-9 -6 9 -6 11 0 L9 14 Q0 19 -9 14Z', { bevel: 6, tex: T.skin });
      // star nose
      const st = []; const n = 14; for (let i = 0; i < n; i++) { const a = i * 6.283 / n + (o.alt ? .16 : 0), r = A ? 17 : 13; st.push([[Math.cos(a) * 4, 7 + Math.sin(a) * 4], [Math.cos(a + .12) * r * .65, 7 + Math.sin(a + .12) * r * .6], [Math.cos(a) * r, 7 + Math.sin(a) * r * .86]]); }
      tubes(p, '#f0607c', 2.8, 1.5, st.filter((s, i) => i % 2), { bevel: 2, sheen: .5, dark: .2 }); tubes(p, '#f0607c', 2.8, 1.5, st.filter((s, i) => !(i % 2)), { bevel: 2, sheen: .5 }); ovals(p, '#f58a98', [[0, 7, 5, 4.6]], { bevel: 3, sheen: .6 }); ovals(p, '#6e1a34', [[-2, 7, 1.2, 1.8], [2, 7, 1.2, 1.8]], { bevel: 0 });
      // dark glasses. It is only polite
      strokes(p, '#e0b04a', 1.6, [[[-5, -10], [0, -12], [5, -10]], [[-19, -11], [-25, -13]], [[19, -11], [25, -13]]], { bevel: 1, sheen: .5 }); ovals(p, '#e0b04a', [[-12, -10, 8, 7.6], [12, -10, 8, 7.6]], { bevel: 2, sheen: .6 }); ovals(p, '#241a34', [[-12, -10, 6.2, 5.8], [12, -10, 6.2, 5.8]], { bevel: 2, sheen: .9 }); glaze(p, '#7a86c0', 'M-16 -12 L-12 -15 L-10 -14 L-15 -8Z M8 -12 L12 -15 L14 -14 L9 -8Z', .8); if (A) { creases(p, '#e8e0f0', 1, [[[9, -14], [12, -10], [10, -6]], [[12, -10], [17, -8]]]); eye(p, -12, -9, 1.6, '#ff5a4a', false, 7); eye(p, 12, -9, 1.6, '#ff5a4a', false, 7); }
      // miner's candle, tied on
      strokes(p, '#a83a40', 3.4, [[[-24, -16], [0, -26], [24, -16]]], { bevel: 1.8 }); shape(p, '#c9803a', 'M-8 -26 Q0 -30 8 -26 L6 -21 Q0 -19 -6 -21Z', { bevel: 2, sheen: .4 }); shape(p, '#efe2ba', 'M-4 -26 V-38 H4 V-26Z', { bevel: 2 }); dots(p, '#fff8e0', [[-3, -36, 1, 6], [3, -34, 1, 5]]);
      flame(p, o.alt ? 1 : 0, -38, 9, A ? 17 : 15, o.t, FIRE);
    });
    if (A) { ovals(p, '#96683c', [[8, 72, 4, 3], [116, 74, 3, 3], [30, 18, 2.6, 2], [96, 14, 3, 2.4], [4, 50, 2, 2]], { bevel: 1.6 }); }
  }

  /* Enlisted in the root cellar militia. The rest of it was eaten in March. */
  function turnipknight(p, o) {
    const A = o.att, white = '#efe4cc', purple = '#a24a96', leaf = '#7fae44', tin = '#9aa6b8', y = o.b, cx = 56;
    // root legs
    const lg = A ? [[[44, 86], [34, 94], [24, 107]], [[66, 86], [78, 94], [82, 107]]] : [[[46, 90], [42, 98], [38, 108]], [[64, 90], [68, 98], [72, 108]]];
    tubes(p, '#d9c8a4', 5.4, 2.4, lg, { bevel: 3, tex: T.bark }); strokes(p, '#d9c8a4', 1.8, lg.flatMap(l => [[l[2], [l[2][0] - 8, l[2][1] + 2]], [l[2], [l[2][0] + 8, l[2][1] + 2]], [l[1], [l[1][0] + (l[1][0] < cx ? -7 : 7), l[1][1] + 4]]]), { bevel: 1.2 });
    p.tube([[56, 88], [57, 98], [53, 104]], 4, 1, '#d9c8a4', { bevel: 2 });
    // far arm with the rolling pin
    const pin = (x, yy, r) => p.with({ x, y: yy, rot: r }, () => { p.limb(0, 6, 0, -42, 2.6, 2.6, '#b98a4a', { bevel: 1.8 }); shape(p, '#d9a868', 'M-6 -8 Q0 -11 6 -8 V-34 Q0 -37 -6 -34Z', { bevel: 5, tex: T.wood }); ovals(p, '#a83244', [[-2, -28, 3, 4], [3, -21, 2, 3]], DETAIL); spikes(p, '#c8ccd4', [[-6, -14, -12, -16, 3], [6, -18, 12, -20, 3], [-6, -24, -12, -26, 3], [6, -29, 12, -31, 3]], { bevel: 1, sheen: .5 }); });
    if (A) { tubes(p, '#d9c8a4', 5, 3.4, [[[80, 62], [96, 54], [94, 36]]], { bevel: 3, tex: T.bark }); pin(94, 32, .5); strokes(p, '#d9c8a4', 3, [[[89, 34], [94, 31], [99, 34]], [[90, 38], [95, 36], [99, 38]]], { bevel: 1.6 }); }
    else pin(99, 82 + y, o.alt ? .07 : .16);
    p.with({ y, rot: A ? .08 : 0, ox: 56, oy: 90 }, () => {
      // leaves
      leaves(p, leaf, [[52, 24, -2.4, 26, 6], [60, 24, -.75, 26, 6], [54, 22, -1.95, 30, 6.5], [59, 22, -1.2, 30, 6.5]], { bevel: 3, tex: T.skin }); creases(p, '#c5dc8a', 1, [[[53, 22], [46, 6], [43, -4]], [[59, 22], [66, 6], [69, -4]], [[52, 24], [40, 14], [34, 8]], [[60, 24], [72, 14], [78, 8]]]);
      // the root itself
      shape(p, white, 'M56 24 C82 22 92 42 90 60 C88 78 72 92 56 94 C40 92 24 78 22 60 C20 42 30 22 56 24Z', { bevel: 20, tex: T.skin });
      const pd = 'M56 24 C82 22 92 42 90 66 Q84 54 76 58 Q66 54 56 64 Q46 54 36 58 Q28 54 22 68 C20 42 30 22 56 24Z'; wash(p, purple, pd, .8); wash(p, '#c878b4', 'M34 32 Q44 26 54 27 L46 36 L36 44Z', .5);
      creases(p, '#b9a684', 1, [[[30, 72], [40, 75]], [[70, 82], [80, 76]], [[46, 88], [56, 90]], [[24, 64], [30, 66]]]); ovals(p, '#8a6a4a', [[76, 70, 2, 1.4], [34, 80, 1.8, 1.2]], DETAIL);
      // a bite somebody took
      shape(p, '#fff6e2', 'M88 64 Q80 62 80 68 Q74 70 77 76 Q74 80 79 82 Q86 76 88 64Z', { bevel: 1.5 });
      // carved face: somebody had meant to put a candle in
      const d1 = 'M32 60 L48 66 L46 73 Q36 74 32 60Z M80 58 L64 66 L66 73 Q76 73 80 58Z'; shape(p, '#3a1430', d1, { bevel: 0 });
      if (A) { shape(p, '#3a1430', 'M38 78 L46 82 L50 76 L56 82 L62 76 L66 82 L74 77 Q72 91 56 92 Q42 91 38 78Z', { bevel: 0 }); p.glowPath('#e2701c', c => { c.moveTo(43, 83); c.lineTo(47, 84); c.lineTo(50, 79); c.lineTo(56, 84.5); c.lineTo(62, 79); c.lineTo(66, 84); c.lineTo(70, 82); c.quadraticCurveTo(67, 89.5, 56, 90); c.quadraticCurveTo(45, 89.5, 43, 83); c.closePath(); }); flame(p, 56, 90, 11, 9, o.t, FIRE); }
      else shape(p, '#3a1430', 'M42 80 L48 78 L52 82 L56 78 L61 82 L65 78 L70 80 Q66 86 56 86 Q46 86 42 80Z', { bevel: 0 });
      eye(p, 41, 68, 2.3, '#ffc23a', o.alt, 9); eye(p, 71, 68, 2.3, '#ffc23a', o.alt, 9);
      // colander helmet, strap and handles
      p.with({ y: -9 }, () => {
      strokes(p, tin, 3, [[[24, 42], [16, 40], [16, 48], [24, 50]], [[88, 42], [96, 40], [96, 48], [88, 50]]], { bevel: 1.6, sheen: .6 });
      shape(p, tin, 'M22 52 C20 30 38 18 56 18 C74 18 92 30 90 52 Q56 40 22 52Z', { bevel: 9, sheen: .7 }); shape(p, '#b9c4d4', 'M19 53 Q56 38 93 53 L92 58 Q56 44 20 58Z', { bevel: 2, sheen: .7 });
      dots(p, '#2a2038', [[34, 38, 2], [41, 33, 2], [48, 30, 2], [56, 29, 2], [64, 30, 2], [71, 33, 2], [78, 38, 2], [40, 40, 2], [48, 37, 2], [56, 36, 2], [64, 37, 2], [72, 40, 2]]); wash(p, '#c9803a', 'M74 22 Q86 28 89 42 L80 40Z', .45);
      leaves(p, leaf, [[54, 20, -2.05, 20, 4], [58, 20, -1.1, 20, 4], [56, 20, -1.57, 24, 4.4]], { bevel: 2 }); });
    });
    // the rolling pin's arm, in front of him so that it is seen to have one
    if (!A) { tubes(p, '#d9c8a4', 5, 3.6, [[[78, 76 + y], [88, 85 + y], [97, 84 + y]]], { bevel: 3, tex: T.bark }); strokes(p, '#d9c8a4', 3, [[[94, 80 + y], [99, 78 + y], [104, 81 + y]], [[94, 85 + y], [99, 84 + y], [103, 86 + y]]], { bevel: 1.6 }); }
    // near arm behind a saucepan lid
    if (A) tubes(p, '#d9c8a4', 5, 3.4, [[[30, 72], [18, 74], [10, 80]]], { bevel: 3, tex: T.bark }); else tubes(p, '#d9c8a4', 5, 3.4, [[[30, 76 + y], [22, 80 + y], [16, 86 + y]]], { bevel: 3, tex: T.bark });
    p.with(A ? { x: 11, y: 78, rot: -.25, sx: .8, sy: .84 } : { x: 14, y: 87 + y, rot: .08, sx: .78, sy: .8 }, () => {
      p.ellipse(0, 0, 21, 23, '#c2743a', { bevel: 6, sheen: .7, tex: T.rust }); p.ellipse(0, 0, 15.5, 17, '#d98a48', { bevel: 4, sheen: .8, tex: T.rust }); strokes(p, '#8a4a2a', 1.4, [[[-11, -12], [-4, -8], [-7, 0], [2, 4]]], DETAIL); strokes(p, tin, 4, [[[-7, 1], [0, -4], [7, 1]]], { bevel: 2, sheen: .7 }); dots(p, '#f3c890', [[-1, -21, 2], [-1, 19, 2], [-19, -1, 2], [17, -1, 2]]); ovals(p, '#6f8c3c', [[8, 12, 4, 3], [13, 5, 2.4, 2]], DETAIL);
    });
  }

  /* A leg for every jar it has been into. */
  function larderpede(p, o) {
    const A = o.att, seg = '#d9542e', plate = '#7c2434', leg = '#f0b03c', y = o.b, k = o.alt ? 2 : 0;
    // spine of the thing, from floor to face
    const S = A ? [[18, 90], [38, 91], [61, 89], [74, 78], [68, 66], [57, 57], [52, 46]] : [[16, 90], [36, 91], [60, 89], [75, 78], [69, 66], [54 + k, 55], [50, 42 + y]], P = [];
    for (let i = 0; i <= 12; i++) { const f = i / 12 * (S.length - 1), j = Math.min(S.length - 2, Math.floor(f)), u = f - j; P.push([S[j][0] + (S[j + 1][0] - S[j][0]) * u, S[j][1] + (S[j + 1][1] - S[j][1]) * u]); }
    // every foot in somebody's shoe: boot, court shoe, clog, slipper, wellington. [x, y, tilt, which way the toe points]
    const SHOE = ['#4f86c4', '#c65fa8', '#e9d9a8', '#4f9a5e', '#8a6ac0'], shoes = [], cobble = d => { const at = (s, u, v) => { const c = Math.cos(s[2]), n = Math.sin(s[2]); return [s[0] + (c * u - n * v) * s[3], s[1] + n * u + c * v]; }, run = (c, s, l) => { l.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...at(s, ...q))); c.closePath(); };
      SHOE.forEach((col, i) => { const l = shoes.filter((s, j) => j % 5 === i); if (l.length) part(p, col, c => { for (const s of l) run(c, s, i === 1 ? [[-4, -3], [-1, -3], [3, 0], [8, 1], [9, 4], [3, 4], [-1, 2], [-2, 5], [-4, 5]] : i === 2 || i === 3 ? [[-4, -2], [2, -2], [5, 0], [9, -2], [8, 4], [-4, 4]] : [[-4, -6], [2, -6], [2.6, -2], [7, -1], [9, 2], [9, 4], [-4, 4]]); }, { bevel: 2, sheen: .5, dark: d }); });
      dots(p, '#2a1a28', shoes.filter((s, j) => j % 5 !== 1).map(s => { const q = at(s, 2, 3.4); return [q[0] - 4, q[1], 9, 1]; })); dots(p, '#fff0cc', shoes.map(s => { const q = at(s, 3, .4); return [q[0], q[1], 2, 1]; })); shoes.length = 0; };
    // where the body lies along the floor the legs stand; where it rears they wave
    const stand = () => { const l = []; for (const x of [10, 24, 38, 52]) { l.push([[x + 5, 90], [x + 2, 97], [x, 101]]); shoes.push([x, 104, 0, -1]); } strokes(p, leg, 3, l, { bevel: 1.6 }); };
    const legs = (i, s, d) => { const [x, yy] = P[i], n = P[Math.min(12, i + 1)], m = P[Math.max(0, i - 1)], a = Math.atan2(n[1] - m[1], n[0] - m[0]), nx = -Math.sin(a) * s, ny = Math.cos(a) * s, w = Math.sin(i * 1.3 + o.t * 1.4) * 3; const kx = x + nx * 17, ky = yy + ny * 17 - 5 + w * .5; strokes(p, leg, 3, [[[x + nx * 7, yy + ny * 7], [kx, ky]]], { bevel: 1.6, dark: d }); const fx = x + nx * 24 + w, fy = Math.min(103, yy + ny * 21 + 7); spikes(p, leg, [[kx, ky, fx, fy, 4]], { bevel: 1.4, dark: d }); shoes.push([fx, fy, s > 0 ? .25 : .35, s]); };
    for (let i = 5; i < 10; i++) legs(i, 1, .2); cobble(.12);
    // tail prongs
    spikes(p, leg, [[12, 88, -2, 79 - k, 5], [12, 91, -4, 90 + k, 5]], { bevel: 1.8 });
    for (let i = 0; i <= 12; i++) {
      const [x, yy] = P[i], n = P[Math.min(12, i + 1)], m = P[Math.max(0, i - 1)], a = Math.atan2(n[1] - m[1], n[0] - m[0]), r = 7 + i * .45;
      p.with({ x, y: yy, rot: a }, () => { shape(p, seg, `M-7 ${-r} Q3 ${-r - 2} 6 ${-r * .7} L7 ${r * .7} Q3 ${r + 2} -7 ${r}Z`, { bevel: 5, sheen: .6 }); shape(p, plate, `M-6 ${-r} Q3 ${-r - 2} 5 ${-r * .7} L5 ${-r * .1} Q-1 ${-r * .3} -6 ${-r * .1}Z`, { bevel: 2.4, sheen: .8, clip: true }); });
    }
    stand(); for (let i = 9; i < 12; i++) legs(i, -1, 0); cobble(0);
    // pale belly where it rears
    for (let i = 7; i < 12; i++) { const [x, yy] = P[i]; shape(p, '#f3cf94', `M${x - 7} ${yy - 2} Q${x} ${yy + 3} ${x + 7} ${yy - 2} L${x + 6} ${yy + 3} Q${x} ${yy + 7} ${x - 6} ${yy + 3}Z`, { bevel: 2 }); }
    // label, from the last jar
    p.with({ x: 72, y: 81, rot: .5 }, () => { shape(p, '#efe0b8', 'M-9 -5 H9 V6 H-9Z', { bevel: 1.5 }); creases(p, '#a83a50', 1.2, [[[-6, -1], [5, -1]], [[-6, 3], [6, 3]]]); });
    // head
    p.with({ x: S[6][0], y: S[6][1] - 10, rot: A ? 0 : -.1 + k * .04, sx: A ? 1.2 : 1, sy: A ? 1.2 : 1 }, () => {
      strokes(p, leg, 2, [[[-7, -12], [-18, -26], [-30 - k, -24], [-36, -14 + k]], [[7, -12], [16, -28], [28 + k, -30], [38, -20 - k]]], { bevel: 1.4, tex: T.rings });
      if (A) { shape(p, '#4d0f20', 'M-11 4 H11 L8 22 Q0 27 -8 22Z', { bevel: 1 }); teeth(p, -8, 6, 8, 6, 5, 5, '#fff0cc', FLAT); p.glow(0, 18, 2, '#b9f25c', 7); }
      // the big hooks
      const h = A ? 1 : 0; for (const s of [-1, 1]) p.tube([[s * 10, 4], [s * (19 + h * 5), 11], [s * (15 + h * 5), 23 + h * 3], [s * (4 + h * 6), 26 + h * 4]], 4.6, 1, plate, { bevel: 3, sheen: .8 }); for (const s of [-1, 1]) p.glow(s * (4 + h * 6), 27 + h * 4, 1.2, '#b9f25c', 6);
      shape(p, seg, 'M-15 -2 C-16 -14 -8 -18 0 -18 C8 -18 16 -14 15 -2 C14 6 8 9 0 9 C-8 9 -14 6 -15 -2Z', { bevel: 8, sheen: .7 }); shape(p, plate, 'M-12 -10 Q0 -20 12 -10 Q8 -7 0 -9 Q-8 -7 -12 -10Z', { bevel: 2.4, sheen: .8 }); creases(p, '#8e2a24', 1.2, [[[0, -8], [0, 7]], [[-8, 4], [0, 1], [8, 4]]]);
      for (const [x, yy, r] of [[-9, -3, 3.4], [9, -3, 3.4], [-4, -6, 1.8], [4, -6, 1.8]]) { ovals(p, INK, [[x, yy, r + 1.2, r + 1]], { bevel: 0 }); eye(p, x, yy, r * .72, '#d8ff6a', o.alt && r > 2, 6); }
    });
  }

  /* Boss. Has been sampling the stock since before there was any. */
  function cellarman(p, o) {
    const A = o.att, skin = '#e08a6a', staves = '#a86a3c', iron = '#7f8a9c', shirt = '#e6dcc4', y = o.b, cx = 92;
    // short trousers and clogs
    for (const [x, d] of [[66, 0], [116, .12]]) { p.limb(x, 140, x + (x < cx ? -3 : 3), 164, 13, 10, '#4f6e9a', { bevel: 8, tex: T.cloth, dark: d }); shape(p, '#d9a24a', `M${x - 18} 178 Q${x - 18} 164 ${x - 2} 163 Q${x + 16} 163 ${x + 17} 178Z`, { bevel: 5, tex: T.wood, dark: d }); creases(p, '#8a5a2c', 1.2, [[[x - 12, 170], [x, 167], [x + 11, 170]]]); }
    // tankard, raised to your health, or to the end of it
    const tankard = (x, yy, r) => p.with({ x, y: yy, rot: r }, () => { strokes(p, iron, 4, [[[11, -14], [21, -12], [20, 2], [11, 4]]], { bevel: 2, sheen: .7 }); shape(p, iron, 'M-12 -20 H12 L14 10 H-14Z', { bevel: 5, sheen: .8 }); shape(p, '#c22c4e', 'M-12 -20 Q0 -24 12 -20 Q0 -16 -12 -20Z', { bevel: 1 }); ovals(p, '#f0c8cc', [[-8, -21, 4, 3], [-1, -23, 4, 3], [6, -21, 4, 3]], { bevel: 1.6 }); creases(p, '#4c5468', 1.4, [[[-13, -6], [13, -6]], [[-13, 2], [13, 2]]]); });
    // far arm
    if (A) { joint(p, [138, 78], [162, 62], [158, 36], 15, 12, 9, shirt, { bevel: 8, tex: T.cloth, dark: .1 }); tankard(156, 20, .22); fist(p, 154, 28, .22, 1.9, skin); }
    p.with({ y }, () => {
      // the barrel, which is him
      shape(p, staves, 'M46 62 C34 84 34 122 48 148 Q92 158 136 148 C150 122 150 84 138 62 Q92 50 46 62Z', { bevel: 22, tex: T.wood });
      const sv = []; for (const k of [-.86, -.58, -.3, 0, .3, .58, .86]) sv.push([[cx + k * 44, 56 + Math.abs(k) * 5], [cx + k * 58, 104], [cx + k * 43, 153 - Math.abs(k) * 5]]); creases(p, '#5e3524', 1.6, sv);
      for (const [yy, w, b] of [[70, 50, 7], [90, 56, 7], [124, 55, 7], [142, 47, 7]]) { shape(p, iron, `M${cx - w} ${yy - b * .5} Q${cx} ${yy + b * 1.4} ${cx + w} ${yy - b * .5} L${cx + w} ${yy + b * .5} Q${cx} ${yy + b * 2.4} ${cx - w} ${yy + b * .5}Z`, { bevel: 3, sheen: .6, tex: T.rust, clip: true }); dots(p, '#cfd8e4', [[cx - w * .6, yy + b * .7, 2], [cx + w * .6, yy + b * .7, 2], [cx - 1, yy + b * 1.1, 2]]); }
      // brand on the staves: a skull and a year
      p.with({ x: 118, y: 108, sx: .5, sy: .5, rot: .1 }, () => wash(p, '#4a2018', 'M-13 -3 C-14 -14 -7 -19 0 -19 C7 -19 14 -14 13 -3 C13 2 11 4 8 6 L7 14 H-7 L-8 6 C-11 4 -13 2 -13 -3Z', .75)); creases(p, '#4a2018', 1.8, [[[108, 118], [128, 119]]]);
      // the tap
      ovals(p, '#5e3524', [[84, 110, 8, 7]], { bevel: 2 }); shape(p, '#e0b04a', 'M79 106 H90 V112 L88 124 H80 L78 112Z', { bevel: 3, sheen: .8 }); shape(p, '#e0b04a', 'M74 101 H94 V105 H74Z', { bevel: 2, sheen: .8 }); if (o.alt || A) { p.tube([[84, 125], [84, 134], [85, A ? 160 : 142]], 2, 2.6, '#c22c4e', { bevel: 1.6, sheen: .9 }); } else ovals(p, '#c22c4e', [[84, 127, 2, 3]], { bevel: 1.4, sheen: .9 });
      // rolled sleeves and braces
      shape(p, shirt, 'M44 66 C40 50 58 42 74 44 H110 C128 42 144 50 140 66 Q92 80 44 66Z', { bevel: 10, tex: T.cloth }); strokes(p, '#a83244', 5, [[[62, 46], [58, 72]], [[122, 46], [126, 72]]], { bevel: 2.6 }); ovals(p, '#c22c4e', [[72, 62, 5, 4], [104, 66, 3, 3], [80, 68, 2, 2]], DETAIL);
      // ring of keys and corks
      strokes(p, '#e0b04a', 1.8, [[[50, 128], [44, 136], [48, 144], [56, 142], [57, 134], [50, 128]], [[48, 144], [46, 156]], [[54, 143], [57, 154]]], { bevel: 1.2, sheen: .5 });
    });
    // head, straight out of the top
    p.with({ x: cx, y: (A ? 40 : 42) + y * 1.4, rot: A ? .05 : o.alt ? -.04 : .02 }, () => {
      const j = A ? 14 : 0;
      shape(p, skin, `M-24 -6 C-26 10 -26 20 -18 ${27 + j} Q0 ${36 + j} 18 ${27 + j} C26 20 26 10 24 -6Z`, { bevel: 11, tex: T.skin, dark: .05 });
      if (A) { shape(p, '#4d0f20', 'M-15 14 Q0 8 15 14 C17 30 12 40 0 40 C-12 40 -17 30 -15 14Z', { bevel: 1 }); shape(p, '#d9596a', 'M-8 32 Q0 24 8 32 L6 40 H-6Z', { bevel: 3, sheen: .7 }); teeth(p, -12, 14, 12, 14, 6, 6, '#f0dca0', { bevel: 1 }); teeth(p, -10, 38, 10, 38, 4, -5, '#f0dca0', { bevel: 1 }); }
      shape(p, skin, 'M-23 -4 C-25 -22 -12 -30 0 -30 C12 -30 25 -22 23 -4 C23 6 16 12 0 12 C-16 12 -23 6 -23 -4Z', { bevel: 12, tex: T.skin });
      ovals(p, skin, [[-24, 0, 5, 7], [24, 0, 5, 7]], { bevel: 3 }); wash(p, '#c23a4a', 'M-21 2 Q-12 -2 -8 6 Q-12 14 -20 11Z M21 2 Q12 -2 8 6 Q12 14 20 11Z', .6); creases(p, '#a8323e', 1, [[[-18, 3], [-14, 6], [-16, 9]], [[17, 4], [13, 7], [15, 10]]]);
      // the nose
      shape(p, '#d8404a', 'M-5 -4 C-10 2 -9 12 0 13 C9 12 11 2 5 -4Z', { bevel: 6, sheen: .6, tex: T.skin }); dots(p, '#8e2434', [[-3, 9, 2], [2, 9, 2], [-5, 4], [5, 3]]);
      // moustache soaked at the ends
      const m = A ? -3 : 0; tubes(p, '#c98a3a', 5, 1.2, [[[-1, 13 + m], [-12, 15 + m], [-22, 22 + m], [-32, 18 + m]], [[1, 13 + m], [12, 15 + m], [22, 22 + m], [32, 18 + m]]], { bevel: 3, tex: T.fur }); ovals(p, '#c22c4e', [[-31, 18 + m, 2.4, 2], [31, 18 + m, 2.4, 2]], { bevel: 1.4 });
      if (!A) creases(p, '#7a2434', 2, [[[-7, 24], [0, 26], [7, 23]]]);
      ovals(p, INK, [[-10, -7, 6, 4.6], [10, -7, 6, 4.6]], { bevel: 0 }); shape(p, skin, o.alt ? 'M-18 -10 Q-10 -15 -3 -9 L-3 -4 Q-10 -8 -17 -4Z M18 -10 Q10 -15 3 -9 L3 -4 Q10 -8 17 -4Z' : 'M-18 -11 Q-10 -16 -3 -10 L-4 -7 Q-10 -12 -17 -7Z M18 -11 Q10 -16 3 -10 L4 -7 Q10 -12 17 -7Z', { bevel: 2 });
      eye(p, -10, -6, 2.4, '#ffe04a', o.alt, 9); eye(p, 10, -6, 2.4, '#ffe04a', false, 9);
      tubes(p, '#c98a3a', 3.4, 1.2, [[[-4, -12], [-11, -16], [-20, -12]], [[4, -12], [11, -17], [20, -14]]], { bevel: 2, tex: T.fur });
      // a cork wreath and one good bunch of grapes
      strokes(p, '#6f8c3c', 3, [[[-23, -15], [0, -30], [23, -15]]], { bevel: 1.8 }); leaves(p, '#8fae48', [[-22, -16, -2.6, 13, 4.4], [-14, -23, -2.1, 13, 4.4], [-4, -28, -1.8, 13, 4.4], [8, -27, -1.2, 13, 4.4], [18, -20, -.7, 13, 4.4]], { bevel: 2 });
      const g = [[20, -14], [26, -12], [22, -8], [28, -6], [24, -2], [29, 0], [26, 4]]; for (const q of g) ovals(p, '#7a3f9e', [[q[0], q[1], 3.8, 3.8]], { bevel: 2.4, sheen: .8 });
    });
    // near arm: the bung mallet, or the invitation
    const mallet = (x, yy, r, k) => p.with({ x, y: yy, rot: r, sx: k, sy: k }, () => { p.limb(0, 14, 0, -44, 3.4, 3, '#8a5a34', { bevel: 2, tex: T.wood }); shape(p, '#c98e52', 'M-22 -64 H22 Q26 -52 22 -40 H-22 Q-26 -52 -22 -64Z', { bevel: 7, tex: T.wood }); shape(p, iron, 'M-19 -65 H-12 V-39 H-19Z M12 -65 H19 V-39 H12Z', { bevel: 2, sheen: .6 }); ovals(p, '#c22c4e', [[23, -54, 2, 7], [20, -46, 3, 3]], DETAIL); });
    if (A) { joint(p, [48, 78], [18, 74], [24, 96], 16, 14, 10, shirt, { bevel: 9, tex: T.cloth }); mallet(30, 100, 2.18, 1.3); shape(p, '#cfc2a4', 'M12 88 L34 84 L38 94 L16 100Z', { bevel: 2 }); fist(p, 30, 100, 2.18, 2, skin); }
    else {
      mallet(24, 118 + y, -.1, 1); joint(p, [48, 76 + y], [26, 94 + y], [25, 108 + y], 16, 13, 9, shirt, { bevel: 9, tex: T.cloth }); shape(p, '#cfc2a4', `M14 ${100 + y} H37 V${108 + y} H14Z`, { bevel: 2 }); hand(p, 25, 108 + y, 0, 1.7, skin, { splay: .25, len: .7 });
      joint(p, [138, 76 + y], [160, 90 + y], [146, 104 + y], 15, 12, 9, shirt, { bevel: 8, tex: T.cloth, dark: .1 }); 
      tankard(146, 96 + y, -.1); hand(p, 151, 104 + y, 1.9, 1.6, skin, { splay: .2, len: .75 });
    }
    if (A) ovals(p, '#c22c4e', [[70, 164, 4, 2.4], [96, 170, 5, 2.4], [104, 158, 2, 3], [60, 154, 2, 3]], { bevel: 1.4, sheen: .9 });
  }

  def('preserve', 108, 110, .9, '#a8c8e0', preserve, 7, 5);
  def('blindmole', 152, 118, 1.02, '#a8a0e0', blindmole, 10, 14);
  def('turnipknight', 126, 128, 1.09, '#8fa8d8', turnipknight, 19, 7);
  def('larderpede', 116, 120, .94, '#c088b8', larderpede, 11, 6);
  def('cellarman', 196, 189, 1.305, '#9a98d0', cellarman, 10, 10);

  /* ================= biome 2: Drowned Cisterns ================= */

  /* Sent down to fix the leak. Paid by the hour since. */
  function brassdiver(p, o) {
    const A = o.att, brass = '#d08f36', suit = '#c9a878', dsuit = '#96744f', lead = '#6a6f82', y = o.b, cx = 58;
    // air hose, going nowhere now
    p.tube([[72, 24 + y], [96, 14], [106, 34], [98, 60], [108, 84], [100, 112]], 3.6, 3, '#b8433c', { bevel: 2.4, sheen: .4, tex: T.rings }); shape(p, '#b8433c', 'M96 108 L105 106 L107 118 L101 114 L97 119Z', { bevel: 1.5 });
    // lead boots
    for (const [x, d, lx] of [[42, 0, 0], [76, .15, A ? 4 : 0]]) { p.limb(x, 80, x + lx, 100, 11, 9, suit, { bevel: 7, tex: T.cloth, dark: d }); creases(p, dsuit, 1.4, [[[x - 9, 88], [x, 91], [x + 9, 88]], [[x - 8 + lx, 95], [x + lx, 98], [x + 8 + lx, 95]]]); shape(p, lead, `M${x - 13 + lx} 119 V109 Q${x - 11 + lx} 101 ${x + lx} 101 Q${x + 12 + lx} 101 ${x + 14 + lx} 110 V119Z`, { bevel: 4, sheen: .5, dark: d }); strokes(p, brass, 2.6, [[[x - 12 + lx, 110], [x + lx, 107], [x + 13 + lx, 110]]], { bevel: 1.4, sheen: .5 }); }
    // far arm: wrench
    const wrench = (x, yy, r) => p.with({ x, y: yy, rot: r }, () => { p.limb(0, 12, 0, -28, 2.6, 3.2, '#a8b0c0', { bevel: 2, sheen: .8 }); shape(p, '#a8b0c0', 'M-4 -26 L-9 -34 L-8 -44 L-3 -47 L-3 -38 L3 -36 L6 -45 L10 -40 L9 -31 L4 -25Z', { bevel: 2.4, sheen: .8 }); dots(p, '#b8433c', [[-2, 2, 4, 2], [-2, 6, 4, 2]]); });
    if (A) { joint(p, [82, 50], [98, 44], [96, 26], 10, 8.5, 7, suit, { bevel: 6, tex: T.cloth, dark: .15 }); wrench(97, 20, .35); p.ellipse(96, 21, 8, 7.4, dsuit, { bevel: 5, tex: T.skin }); }
    else { joint(p, [84, 52 + y], [98, 64 + y], [94, 78 + y], 10, 8.5, 7, suit, { bevel: 6, tex: T.cloth, dark: .15 }); wrench(96, 84 + y, .12); p.ellipse(95, 82 + y, 8, 7.4, dsuit, { bevel: 5, tex: T.skin }); shape(p, brass, `M86 ${74 + y} H102 V${78 + y} H86Z`, { bevel: 1.6, sheen: .6 }); }
    p.with({ y }, () => {
      shape(p, suit, 'M30 50 C26 64 28 82 34 90 Q58 98 84 90 C90 80 90 62 86 50Z', { bevel: 14, tex: T.cloth }); creases(p, dsuit, 1.6, [[[34, 76], [44, 80], [40, 90]], [[82, 72], [72, 78], [78, 88]], [[50, 84], [58, 88], [68, 84]]]);
      // belt of weights, and a patch with something behind it
      shape(p, '#6b4430', 'M31 78 Q58 88 87 78 V85 Q58 95 31 85Z', { bevel: 2 }); for (const [x, yy] of [[36, 79], [48, 83], [62, 83], [75, 80]]) shape(p, lead, `M${x} ${yy} h9 v9 h-9Z`, { bevel: 2, sheen: .5 }); shape(p, '#4f8f9a', 'M66 62 H80 V73 H66Z', { bevel: 1.6, tex: T.cloth }); dots(p, '#f0e4c4', [[65, 64, 2, 1], [65, 70, 2, 1], [80, 65, 2, 1], [80, 71, 2, 1], [70, 61, 1, 2], [76, 61, 1, 2], [70, 73, 1, 2], [76, 73, 1, 2]]);
      // corselet and bolts
      shape(p, brass, 'M24 56 Q26 38 44 38 H72 Q90 38 92 56 Q84 66 74 62 Q58 74 42 62 Q32 66 24 56Z', { bevel: 8, sheen: .8, tex: T.rust }); dots(p, '#f8dc98', [[29, 54, 3], [36, 58, 3], [46, 61, 3], [57, 65, 3], [68, 61, 3], [79, 58, 3], [86, 54, 3]]); wash(p, '#4f9a84', 'M28 46 L36 42 L34 54 L28 56Z M80 42 L86 46 L84 54 L78 50Z', .45);
      ovals(p, '#ded3c0', [[84, 48, 3, 2.6], [80, 45, 2.2, 2]], { bevel: 1.6 }); shape(p, '#efe4c8', 'M52 48 H64 V56 H52Z', { bevel: 1.4 }); creases(p, '#7a4430', 1.2, [[[54, 51], [62, 51]], [[54, 53], [60, 53]]]);
    });
    // helmet
    p.with({ x: cx, y: (A ? 25 : 23) + y, rot: A ? -.08 : o.alt ? .05 : 0 }, () => {
      shape(p, brass, 'M-25 6 C-27 -14 -14 -24 0 -24 C14 -24 27 -14 25 6 C24 16 16 21 0 21 C-16 21 -24 16 -25 6Z', { bevel: 13, sheen: .9, tex: T.rust }); wash(p, '#4f9a84', 'M-20 -10 L-10 -20 L-8 -14 L-18 0Z', .4);
      strokes(p, '#a8682a', 3, [[[-7, -24], [0, -29], [7, -24]]], { bevel: 1.8, sheen: .6 }); p.mirror(0, () => { p.ellipse(24, 0, 5, 8, '#a8682a', { bevel: 3, sheen: .7 }); p.ellipse(25, 0, 2.6, 5, '#1c3a48', { bevel: 0 }); });
      p.ellipse(0, 1, 16.5, 16, '#a8682a', { bevel: 4, sheen: .9 }); dots(p, '#f8dc98', [[-1, -15, 3], [-1, 14, 3], [-15, 0, 3], [13, 0, 3], [-11, -10, 2], [10, -10, 2], [-11, 10, 2], [10, 10, 2]]);
      p.ellipse(0, 1, 12.5, 12, '#123a4c', { bevel: 0 }); halo(p, 0, 2, 20, '#3fd0e0', A ? .7 : .4);
      if (A) {
        // glass out, eel in
        p.tube([[2, 6], [-6, 14], [-2, 26], [8, 32]], 7, 8, '#6fb04a', { bevel: 5, sheen: .7 }); p.with({ x: 8, y: 34, rot: -.2 }, () => { shape(p, '#4d0f20', 'M-9 -2 H9 L6 12 Q0 16 -6 12Z', { bevel: 0 }); shape(p, '#6fb04a', 'M-10 0 C-12 -10 -6 -14 0 -14 C6 -14 12 -10 10 0 Q0 4 -10 0Z', { bevel: 5, sheen: .7 }); shape(p, '#6fb04a', 'M-9 4 L-6 14 Q0 18 6 14 L9 4 L5 11 Q0 14 -5 11Z', { bevel: 2, sheen: .5 }); teeth(p, -8, 1, 8, 1, 6, 6, '#fff0cc', FLAT); teeth(p, -5, 12, 5, 12, 4, -4, '#fff0cc', FLAT); eye(p, -5, -6, 2, '#ffd84a', false, 7); eye(p, 5, -6, 2, '#ffd84a', false, 7); });
        spikes(p, '#c8f0f0', [[-9, -6, -20, -12, 4], [8, -8, 16, -18, 4], [10, 6, 21, 10, 4], [-10, 8, -20, 16, 4]], { bevel: 0 });
      } else {
        // still full to the brim, and occupied
        const w = o.alt ? 1.5 : 0; p.tube([[-9, 8], [-2, 10], [6, 6], [8, -2], [2, -6 - w], [-5, -4]], 2.8, 3.6, '#6fb04a', { bevel: 2.4, sheen: .6 }); eye(p, -6, -4, 1.5, '#ffd84a', o.alt, 5); eye(p, -1, -5, 1.2, '#ffd84a', false, 4);
        glaze(p, '#7fd8e4', 'M-11 -4 Q-9 -10 -2 -11 L-1 -9 Q-7 -8 -9 -2Z', .7); glaze(p, '#c8f4f4', 'M6 -8 L10 -4 L9 -2 L4 -7Z', .7); strokes(p, '#c98a3a', 2, [[[-12, 1], [12, 1]], [[0, -11], [0, 13]]], { bevel: 1, sheen: .7 });
      }
    });
    // near arm
    if (A) { joint(p, [34, 52], [14, 50], [12, 34], 11, 9.5, 8, suit, { bevel: 7, tex: T.cloth }); shape(p, brass, 'M3 36 L20 33 L21 38 L4 41Z', { bevel: 1.6, sheen: .6 }); hand(p, 11, 32, 2.9, 1.6, dsuit, { splay: 1.1, len: .72, flip: 1 }); }
    else { joint(p, [33, 53 + y], [17, 68 + y], [20, 84 + y], 11, 9.5, 8, suit, { bevel: 7, tex: T.cloth }); shape(p, brass, `M11 ${80 + y} H29 V${84 + y} H11Z`, { bevel: 1.6, sheen: .6 }); hand(p, 20, 86 + y, .1, 1.5, dsuit, { splay: .5, len: .72 }); }
    const drip = A ? [[10, 62, 1, 4], [50, 70, 1, 4], [84, 92, 1, 3]] : o.alt ? [[60, 70, 1, 3], [24, 104, 1, 3]] : [[48, 66, 1, 3], [90, 98, 1, 3]]; dots(p, '#8fd6e6', drip, FLAT);
  }

  /* The lantern is real. The rest of the street is teeth. */
  function angler(p, o) {
    const A = o.att, hide = '#9a3f6e', dhide = '#5e2650', belly = '#e0a08a', y = o.b, cx = 60;
    // tail fin and back fin
    spikes(p, '#e07a4a', [[92, 40, 116, 22, 14], [96, 50, 120, 46, 14], [94, 60, 116, 70, 13]], { bevel: 2.6 }); spikes(p, '#e07a4a', [[74, 22, 86, 4, 9], [82, 28, 100, 14, 9], [66, 18, 72, 0, 8]], { bevel: 2.4 });
    // hands it walks on. They are not its own
    const foot = (x, yy, f, d) => { p.limb(x + 4 * f, 74, x, yy - 8, 5.4, 4, '#c9b4a4', { bevel: 4, dark: d }); hand(p, x, yy - 9, -.5 * f, 1.12, '#c9b4a4', { len: .7, splay: 1.3, claw: '#4a3040', dark: d, flip: f < 0 }); };
    foot(84, 98, -1, .25); if (A) foot(34, 92, 1, 0); else foot(40, 98, 1, 0);
    p.with({ y: A ? -4 : y }, () => {
      shape(p, hide, 'M14 54 C10 26 34 10 62 12 C90 14 104 32 102 54 C100 76 80 88 56 88 C32 88 16 76 14 54Z', { bevel: 22, sheen: .3, tex: T.skin });
      wash(p, dhide, 'M22 34 Q40 12 66 13 Q92 16 100 40 L90 34 L82 42 L72 28 L62 38 L50 26 L42 40 L32 32Z', .55); ovals(p, '#d9688a', [[86, 44, 3, 2.6], [92, 54, 2.4, 2], [78, 24, 2.6, 2], [48, 18, 2.4, 2]], { bevel: 1.8 });
      const L = A ? 92 : 84;
      if (A) {
        shape(p, belly, 'M12 54 C14 82 30 100 56 100 C82 100 98 82 98 54Z', { bevel: 8, tex: T.skin }); shape(p, '#7a1834', 'M16 46 Q56 26 96 46 C98 74 80 92 56 92 C32 92 14 74 16 46Z', { bevel: 5 }); shape(p, '#2b0818', 'M26 50 Q56 36 86 50 C84 68 72 78 56 78 C40 78 28 68 26 50Z', { bevel: 0 });
        // last night's lamplighter
        p.with({ x: 58, y: 68, sx: .62, sy: .62, rot: .3 }, () => skull(p, { color: '#e9dcb6' })); shape(p, '#d9566e', 'M36 80 Q56 70 78 80 Q70 92 56 92 Q42 92 36 80Z', { bevel: 5, sheen: .6 });
      } else {
        shape(p, belly, 'M14 58 C18 78 34 90 56 90 C80 90 96 78 100 58 Q56 82 14 58Z', { bevel: 8, tex: T.skin }); shape(p, '#2b0818', 'M14 52 Q36 66 56 66 Q80 66 100 52 L98 62 Q78 78 56 78 Q34 78 16 62Z', { bevel: 0 });
      }
      const tt = A ? [[20, 46, 24, 70, 7], [31, 41, 33, 60, 6], [43, 38, 43, 62, 7], [56, 37, 57, 54, 6], [69, 38, 70, 62, 7], [81, 41, 80, 60, 6], [92, 46, 88, 72, 7]] : [[19, 55, 20, 70, 6], [30, 60, 31, 73, 5], [42, 64, 42, 79, 6], [68, 64, 69, 78, 6], [81, 61, 81, 73, 5], [93, 56, 92, 71, 6]];
      const bt = A ? [[24, 78, 20, 54, 7], [36, 88, 35, 68, 6], [50, 92, 50, 76, 6], [66, 91, 67, 72, 6], [79, 86, 80, 64, 6], [90, 76, 94, 54, 7]] : [[24, 66, 21, 47, 7], [36, 73, 35, 56, 6], [55, 78, 55, 60, 6], [75, 74, 77, 56, 6], [88, 67, 92, 46, 7]];
      spikes(p, '#fbeec8', tt, { bevel: 1.8, sheen: .3 }); spikes(p, '#fbeec8', bt, { bevel: 1.8, sheen: .3 });
      // eyes: tiny, cross, milky
      for (const [x, yy, r] of [[34, 36, 7], [78, 34, 6]]) { const Y = yy - (A ? 6 : 0); ovals(p, dhide, [[x, Y, r + 3, r + 2.6]], { bevel: 3 }); ovals(p, '#f0f0d0', [[x, Y, r, r]], { bevel: 4, sheen: .6 }); if (o.alt) shape(p, hide, `M${x - r - 1} ${Y + 2} Q${x} ${Y - r * 1.9} ${x + r + 1} ${Y + 2}Z`, { bevel: 2 }); p.glowPath('#f6ff9a', c => c.ellipse(x, Y + (o.alt ? 4 : 0), r * .62, o.alt ? 1.2 : r * .62, 0, 0, 7)); p.glowPath('#2a1020', c => c.ellipse(x + (x < 56 ? 1.4 : -1.4), Y + (o.alt ? 4 : 0), 1.4, o.alt ? 1 : 1.8, 0, 0, 7)); shape(p, dhide, x < 56 ? `M${x - r - 4} ${Y - 9} L${x + r + 2} ${Y - 4} L${x + r + 1} ${Y - 1} L${x - r - 3} ${Y - 5}Z` : `M${x + r + 4} ${Y - 9} L${x - r - 2} ${Y - 4} L${x - r - 1} ${Y - 1} L${x + r + 3} ${Y - 5}Z`, { bevel: 1.6 }); }
      // side fins
      spikes(p, '#e07a4a', A ? [[98, 60, 118, 54, 10], [98, 68, 116, 74, 10], [14, 60, -4, 50, 10], [14, 68, -3, 70, 10]] : [[98, 64, 114, 70, 10], [94, 72, 108, 84, 10], [16, 64, 1, 70, 10], [20, 72, 6, 84, 10]], { bevel: 2.2 });
      // rod and lamp: an actual street lamp
      const lx = A ? 44 : 30 + (o.alt ? 4 : 0), ly = A ? -15 : -4 - (o.alt ? 2 : 0);
      p.tube(A ? [[62, 14], [74, -6], [70, -26], [52, -31], [lx, ly - 5]] : [[62, 14], [66, -6], [56, -18], [lx + 6, ly - 12], [lx, ly - 5]], 3.4, 1.6, dhide, { bevel: 2.4, tex: T.rings });
      p.with({ x: lx, y: ly + 2, rot: o.alt ? .1 : -.05 }, () => { shape(p, '#5a6a7a', 'M-8 0 L0 -7 L8 0Z M-6 17 H6 L4 21 H-4Z', { bevel: 2, sheen: .6 }); shape(p, '#4a3a1a', 'M-6.5 0 H6.5 L5 17 H-5Z', { bevel: 0 }); p.glow(0, 9, 4.6, '#ffd84a', A ? 34 : 24); p.glowPath('#5a6a7a', c => { c.rect(-6.5, 0, 1, 17); c.rect(5.5, 0, 1, 17); }); });
    });
  }

  /* Rings for attention. Gets it. */
  function belljelly(p, o) {
    const A = o.att, bell = '#d870b8', rim = '#f6b8d8', y = o.b * 2, w = o.alt ? 4 : 0, cx = 48;
    // trailing arms: frilled ribbons behind, stingers in front
    const T1 = A ? [[[34, 54], [22, 66], [10, 60], [2, 72]], [[62, 54], [76, 66], [86, 58], [94, 70]], [[42, 56], [34, 78], [22, 88], [18, 104]], [[56, 56], [64, 78], [76, 86], [80, 104]]] : [[[32, 54], [24 + w, 72], [30, 88], [22 + w, 106]], [[62, 54], [72 - w, 70], [66, 88], [76 - w, 105]], [[41, 56], [37 - w, 74], [44, 92], [38, 110]], [[56, 56], [60 + w, 76], [53, 92], [58 + w, 110]]];
    tubes(p, '#8f5ac8', 4.6, 1.2, T1.slice(0, 2), { bevel: 3, sheen: .4, tex: T.rings }); tubes(p, '#b87ae0', 5.4, 1.4, T1.slice(2), { bevel: 3, sheen: .5, tex: T.rings });
    const thin = A ? [[[28, 50], [14, 52], [6, 42], [-1, 46]], [[68, 50], [82, 50], [90, 42], [97, 44]], [[48, 56], [46, 76], [52, 92], [48, 110]], [[36, 54], [22, 76], [8, 84]], [[60, 54], [74, 78], [90, 86]]] : [[[25, 50], [18 - w, 66], [22, 80], [14, 92 + w]], [[71, 50], [80 + w, 64], [76, 80], [85, 92]], [[48, 56], [50 + w, 78], [46, 94], [50, 108]], [[30, 54], [33, 76], [28, 94]], [[66, 54], [64, 74], [70, 94]]];
    strokes(p, rim, 1.6, thin, { bevel: 1 }); for (const l of thin) { const e = l[l.length - 1]; p.glow(e[0], e[1], 1.3, '#9ff6ff', A ? 9 : 5); }
    // the bell: cast bronze underneath, by the look of the lip
    p.with({ x: cx, y: 34 + y, sx: A ? 1.14 : 1 + w * .012, sy: A ? .9 : 1 - w * .008 }, () => {
      halo(p, 0, 4, 44, '#f080d0', .3);
      shape(p, '#6a2a6e', 'M-28 18 Q0 32 28 18 Q20 28 0 28 Q-20 28 -28 18Z', { bevel: 2 });
      shape(p, bell, 'M0 -32 C16 -32 22 -18 24 -4 C25 6 28 12 33 18 Q26 25 20 20 Q14 28 7 22 Q0 29 -7 22 Q-14 28 -20 20 Q-26 25 -33 18 C-28 12 -25 6 -24 -4 C-22 -18 -16 -32 0 -32Z', { bevel: 15, sheen: .75, tex: T.skin });
      wash(p, '#7a3a9e', 'M-20 -4 Q0 8 20 -4 L23 8 Q0 20 -23 8Z', .35); creases(p, rim, 1.6, [[[-27, 9], [0, 17], [27, 9]], [[-24, -4], [0, 4], [24, -4]]]);
      ovals(p, rim, [[-12, -20, 3.4, 2.6], [8, -25, 2.6, 2], [15, -14, 3, 3.4], [-17, -10, 2, 2.6]], { bevel: 1.8 });
      // whoever rang it last
      if (!A) p.with({ x: 0, y: -4, sx: .54, sy: .54, rot: o.alt ? .12 : -.08 }, () => skull(p, { color: '#f0c8dc' }));
      else { shape(p, '#4d0f34', 'M-14 -4 Q0 -14 14 -4 C15 8 8 16 0 16 C-8 16 -15 8 -14 -4Z', { bevel: 2 }); teeth(p, -12, -5, 12, -5, 7, 7, '#fff0e0', { bevel: 1 }); teeth(p, -9, 12, 9, 12, 6, -5, '#fff0e0', { bevel: 1 }); }
      for (const s of [-1, 1]) eye(p, s * (A ? 11 : 3.1), A ? -14 : -4, A ? 2.6 : 1.5, '#9ff6ff', o.alt && s > 0, A ? 11 : 6);
      glaze(p, '#ffe4f4', 'M-16 -16 Q-12 -27 -4 -29 L-3 -27 Q-10 -23 -13 -13Z', .75);
      // headstock and rope, from the days it had a tower
      strokes(p, '#d9a63e', 3, [[[-6, -30], [-6, -37], [0, -40], [6, -37], [6, -30]]], { bevel: 1.8, sheen: .7 }); strokes(p, '#c9a878', 2, [[[0, -40], [10, -46], [18, -38], [20 + w, -26]]], { bevel: 1.2, tex: T.rings });
    });
    if (A) { bolts(p, '#9ff6ff', 1.4, [[[2, 72], [10, 78], [6, 84], [14, 92]], [[94, 70], [88, 78], [93, 84], [84, 94]], [[48, 60], [52, 68], [46, 74], [52, 84]], [[18, 104], [26, 98], [24, 92], [34, 86]], [[80, 104], [72, 98], [75, 90], [64, 86]]]); p.glow(48, 60, 2.4, '#9ff6ff', 22); }
    else if (o.alt) bolts(p, '#9ff6ff', 1, [[[36, 74], [41, 80], [37, 85], [43, 90]], [[60, 80], [55, 86], [60, 92]]]);
  }

  /* The first visit is free. So is the second. By the third you are not up to arguing. */
  function leechdoctor(p, o) {
    const A = o.att, coat = '#c98a34', dcoat = '#83502a', mask = '#efe2c2', leech = '#b8304a', y = o.b, cx = 54;
    shape(p, '#4a3238', 'M36 114 V104 Q44 98 52 104 L53 114Z M60 114 V104 Q70 98 78 105 L79 114Z', { bevel: 3, sheen: .5 });
    // waxed coat
    shape(p, dcoat, 'M34 58 H78 L86 104 L76 100 L68 107 L58 101 L48 107 L38 101 L26 105Z', { bevel: 7, tex: T.cloth, dark: .15 });
    p.with({ y }, () => {
      // far arm with a jar on a pole
      if (A) { joint(p, [74, 46], [90, 54], [94, 62], 7.4, 6.4, 5.4, coat, { bevel: 5, tex: T.cloth, dark: .1 }); }
      else { joint(p, [74, 46], [88, 58], [86, 72], 7.4, 6.4, 5.4, coat, { bevel: 5, tex: T.cloth, dark: .1 }); }
      shape(p, coat, 'M32 44 Q54 34 78 44 L80 62 L84 96 L74 92 L66 99 L60 60 L56 92 L46 100 L38 93 L28 97 L30 62Z', { bevel: 10, tex: T.cloth }); creases(p, dcoat, 1.4, [[[40, 62], [36, 92]], [[72, 62], [77, 90]], [[50, 66], [48, 94]]]); wash(p, '#5a7a4a', 'M28 88 L46 90 L44 100 L28 98Z M66 90 L84 88 L84 97 L68 99Z', .4);
      strokes(p, '#e8c878', 1.8, [[[57, 44], [58, 60], [56, 92]]], { bevel: 1 }); dots(p, '#e8dcc0', [[60, 52, 3], [61, 60, 3], [61, 68, 3]]);
      // bandolier of leech jars
      strokes(p, '#5e3a2c', 5, [[[36, 44], [54, 62], [78, 82]]], { bevel: 2.4 });
      for (const [x, yy, l] of [[42, 54, 1], [54, 65, 0], [67, 76, 1]]) { shape(p, '#a8d8d0', `M${x - 6} ${yy - 5} H${x + 6} L${x + 7} ${yy + 9} Q${x} ${yy + 12} ${x - 7} ${yy + 9}Z`, { bevel: 3, sheen: .9 }); shape(p, '#d9a24a', `M${x - 6} ${yy - 8} H${x + 6} V${yy - 4} H${x - 6}Z`, { bevel: 1.5 }); strokes(p, leech, 3, [[[x - 3, yy + 6], [x - 1, yy + (l !== !!o.alt ? 0 : 3)], [x + 3, yy + 3], [x + 2, yy - 1]]], { bevel: 1.6, sheen: .8 }); }
      // fur collar
      const fr = []; for (let i = 0; i < 13; i++) { const a = .15 + i * .237; fr.push([cx + Math.cos(a) * 17, 38 + Math.sin(a) * 6, cx + Math.cos(a) * 28, 40 + Math.sin(a) * 15, 8]); } spikes(p, '#8a6a5a', fr, { bevel: 2, tex: T.fur });
    });
    // plague mask, wide hat
    p.with({ x: cx, y: (A ? 27 : 28) + y, rot: A ? .12 : o.alt ? .04 : -.05 }, () => {
      shape(p, '#5a3a34', 'M-17 -6 C-18 10 -10 16 0 16 C10 16 18 10 17 -6Z', { bevel: 6, tex: T.cloth });
      if (A) { // the beak opens the wrong way
        shape(p, '#7a1834', 'M-9 2 H9 L12 30 Q0 38 -12 30Z', { bevel: 3 }); shape(p, mask, 'M-12 0 L-22 14 L-19 32 L-9 22 L-7 6Z M12 0 L22 14 L19 32 L9 22 L7 6Z', { bevel: 4, sheen: .3 }); for (const [a, b, c, d] of [[-5, 6, -12, 34], [0, 6, 1, 42], [5, 6, 13, 35]]) { p.tube([[a, b], [(a + c) / 2 + 3, 20], [c, d - 6], [c + (c > 0 ? 5 : -4), d]], 3.8, 3, leech, { bevel: 3, sheen: .8 }); ovals(p, '#f0a0a0', [[c + (c > 0 ? 5 : -4), d, 2.4, 2.4]], { bevel: 1 }); ovals(p, '#4d0f20', [[c + (c > 0 ? 5 : -4), d + .5, 1.2, 1.2]], { bevel: 0 }); }
        shape(p, mask, 'M-13 -8 H13 L10 6 Q0 10 -10 6Z', { bevel: 5, sheen: .3 });
      } else { shape(p, mask, 'M-13 -8 H13 C13 2 9 8 8 14 C8 26 2 36 -3 42 C-6 34 -8 24 -9 14 C-10 8 -13 2 -13 -8Z', { bevel: 7, sheen: .35, tex: T.skin }); creases(p, '#a08a68', 1.2, [[[1, 2], [0, 18], [-3, 38]], [[-8, 14], [0, 17], [8, 14]]]); dots(p, '#8a6a4a', [[-6, 20], [-5, 25], [5, 20], [4, 25], [-3, 30], [2, 30]]); dots(p, INK, [[-4, 10, 2, 1], [3, 10, 2, 1]]); }
      ovals(p, '#d9a24a', [[-7.4, -3, 6, 5.8], [7.4, -3, 6, 5.8]], { bevel: 2, sheen: .7 }); ovals(p, '#3a0c1e', [[-7.4, -3, 4.2, 4], [7.4, -3, 4.2, 4]], { bevel: 0 }); eye(p, -7.4, -3, 2.6, '#ff5a4a', false, 9); eye(p, 7.4, -3, o.alt ? 1.4 : 2.6, '#ff5a4a', false, 9);
      shape(p, '#7a4a3a', 'M-13 -13 C-13 -26 -7 -29 2 -28 C10 -28 13 -22 13 -13Z', { bevel: 5, tex: T.cloth }); shape(p, leech, 'M-13.5 -17 H13.5 V-12 H-13.5Z', { bevel: 1.6 }); shape(p, '#8a5644', 'M-31 -9 Q-20 -16 0 -16 Q22 -16 31 -10 Q20 -5 0 -6 Q-20 -5 -31 -9Z', { bevel: 3, tex: T.cloth }); p.tube([[18, -14], [22, -20], [27, -19], [28, -13 + o.b]], 2.6, 2, leech, { bevel: 2, sheen: .8 });
    });
    // hands
    // cane with a lamp of leeches
    const cx2 = A ? 96 : 88, cy2 = A ? 64 : 70 + y; {
      p.with({ x: cx2, y: cy2, rot: A ? .03 : .05 }, () => { strokes(p, '#6b4430', 3.4, [[[0, -34], [0, A ? 50 : 42]]], { bevel: 2, tex: T.wood }); shape(p, '#d9a24a', 'M-8 -36 H8 V-32 H-8Z M-6 -56 H6 L4 -61 H-4Z', { bevel: 1.8, sheen: .6 }); shape(p, '#a8d8d0', 'M-7 -55 H7 L9 -36 H-9Z', { bevel: 4, sheen: .9 }); p.glow(0, -45, .5, '#ff5a6a', A ? 18 : 15); strokes(p, leech, 3.6, [[[-4, -39], [-4, -46], [2, -48 - o.b], [4, -42]], [[4, -51], [0, -53]]], { bevel: 2, sheen: .8 }); }); fist(p, cx2, cy2, .04, 1.05, '#6b4a3a');
    }
    if (!A) {
      joint(p, [36, 46 + y], [22, 58 + y], [28, 72 + y], 7.8, 6.6, 5.6, coat, { bevel: 5, tex: T.cloth }); hand(p, 28, 72 + y, -.2, 1.1, '#6b4a3a', { splay: .8, claw: '#d8c8a0' }); p.tube([[28, 88 + y], [30, 96 + y], [26, 102 + y]], 2.6, 1.6, leech, { bevel: 2, sheen: .8 });
    } else {
      joint(p, [36, 46], [18, 48], [14, 34], 7.8, 6.6, 5.6, coat, { bevel: 5, tex: T.cloth }); hand(p, 14, 34, 3.1, 1.25, '#6b4a3a', { splay: 1.2, claw: '#d8c8a0', flip: 1 }); p.tube([[8, 16], [2, 22], [5, 30]], 2.6, 1.6, leech, { bevel: 2, sheen: .8 });
    }
  }

  /* Boss. Went down with every ship he ever had. There were eleven. */
  function admiral(p, o) {
    const A = o.att, red = '#c23440', dred = '#7a1f34', gold = '#e2b148', skin = '#6fb0a0', sucker = '#f0c0a0', y = o.b, cx = 92;
    // figurehead and broken stern riding on his back
    p.with({ y: y * .5, rot: A ? -.03 : 0, ox: 92, oy: 160 }, () => {
      shape(p, '#7a5034', 'M36 100 C24 70 26 44 38 24 L52 34 L64 18 L78 30 L92 14 L106 30 L122 18 L132 34 L148 26 C158 46 160 72 148 100Z', { bevel: 6, tex: T.wood, dark: .15 }); creases(p, '#402420', 1.6, [[[34, 48], [92, 42], [152, 48]], [[31, 64], [92, 58], [155, 64]], [[31, 80], [92, 74], [154, 80]]]);
      p.mirror(cx, (q, s) => { shape(p, '#1a2c3a', 'M124 50 H144 V70 H124Z', { bevel: 0 }); strokes(p, gold, 2.4, [[[124, 50], [144, 50], [144, 70], [124, 70], [124, 50]], [[134, 50], [134, 70]]], { bevel: 1.4, sheen: .5 }); p.glow(134, 60, 1.6, '#7fe8d0', 15); });
      // two broken masts and a flag of surrender, used
      strokes(p, '#a87a4a', 4.4, [[[44, 32], [38, 2]], [[140, 30], [148, 6]]], { bevel: 2.4, tex: T.wood }); shape(p, '#e6dcc4', `M148 6 L172 ${10 + y * 2} L166 ${17 + y} L173 ${26 + y * 2} L146 24Z`, { bevel: 2.4, tex: T.cloth }); strokes(p, '#a87a4a', 2.4, [[[28, 14], [52, 10]]], { bevel: 1.4 }); strokes(p, '#6f8f35', 2.4, [[[30, 14], [27, 30], [32, 44]], [[50, 11], [54, 26], [50, 36]]], { bevel: 1.4 });
    });
    // legs: one boot, one peg
    p.limb(74, 142, 70, 160, 11, 9, '#e6dcc4', { bevel: 7, tex: T.cloth }); shape(p, '#4a3444', 'M54 178 Q54 164 64 160 L62 150 H80 L81 178Z', { bevel: 5, sheen: .6 }); shape(p, '#7a5a6a', 'M60 148 H82 V155 H60Z', { bevel: 2 }); p.limb(112, 140, 114, 154, 10, 7, '#e6dcc4', { bevel: 7, tex: T.cloth, dark: .15 }); shape(p, '#a8743f', 'M108 152 H121 L118 178 H111Z', { bevel: 3, tex: T.wood }); shape(p, gold, 'M106 151 H123 V156 H106Z', { bevel: 1.6, sheen: .6 });
    // far arm
    if (A) { joint(p, [130, 82], [156, 78], [156, 56], 14, 12, 9, red, { bevel: 8, tex: T.cloth, dark: .1 }); }
    // coat
    p.with({ y }, () => {
      shape(p, dred, 'M54 100 H130 L142 154 L128 148 L118 158 L104 150 L92 158 L80 150 L66 158 L56 148 L42 154Z', { bevel: 8, tex: T.cloth, dark: .1 });
      shape(p, red, 'M50 74 Q92 58 134 74 L138 104 L148 150 L132 142 L122 152 L108 106 L92 100 L76 106 L62 152 L52 142 L36 150 L46 104Z', { bevel: 13, tex: T.cloth }); creases(p, dred, 1.8, [[[56, 110], [50, 142]], [[128, 110], [134, 142]], [[66, 112], [62, 144]], [[118, 112], [122, 144]]]);
      // white waistcoat over a wet belly, sash
      shape(p, '#efe4cc', 'M76 70 H108 L112 112 Q92 124 72 112Z', { bevel: 8, tex: T.cloth }); dots(p, gold, [[84, 92, 3], [84, 100, 3], [84, 108, 3], [98, 92, 3], [98, 100, 3], [98, 108, 3]]); shape(p, '#3f6ea8', 'M60 76 L72 70 L124 118 L120 128Z', { bevel: 3, tex: T.cloth });
      strokes(p, gold, 2.4, [[[76, 72], [70, 108], [62, 148]], [[108, 72], [114, 108], [122, 148]]], { bevel: 1.4, sheen: .5 }); wash(p, '#4f8a6a', 'M38 140 L62 138 L60 152 L38 150Z M122 138 L146 140 L146 150 L124 152Z', .45);
      // medals, one of them a crab
      for (const [x, yy, c] of [[118, 86, '#3f6ea8'], [126, 88, '#6f9a4a'], [111, 86, '#e6dcc4']]) { shape(p, c, `M${x - 3} ${yy} h6 v6 h-6Z`, { bevel: 1 }); ovals(p, gold, [[x, yy + 9, 3.4, 3.4]], { bevel: 1.8, sheen: .8 }); } ovals(p, '#e8703a', [[68, 96, 5, 3.6]], { bevel: 2 }); strokes(p, '#e8703a', 1.4, [[[64, 95], [60, 92], [62, 89]], [[72, 95], [76, 92], [74, 89]], [[65, 98], [61, 101]], [[71, 98], [75, 101]]], { bevel: 1 }); dots(p, INK, [[66, 93, 1, 2], [70, 93, 1, 2]]);
      // epaulettes
      for (const [x, s] of [[50, -1], [134, 1]]) { const f = []; for (let i = 0; i < 8; i++) f.push([[x - 13 + i * 3.7, 76], [x - 14 + i * 4 + s, 88 + (i & 1) * 2]]); strokes(p, gold, 2.2, f, { bevel: 1.2, sheen: .5 }); shape(p, gold, `M${x - 16} 77 Q${x - 14} 65 ${x} 65 Q${x + 14} 65 ${x + 16} 77 Q${x} 82 ${x - 16} 77Z`, { bevel: 4, sheen: .8 }); }
    });
    // head: an octopus with a commission
    p.with({ x: cx, y: (A ? 54 : 57) + y * 1.4, rot: A ? .04 : o.alt ? .03 : -.02 }, () => {
      const w = o.alt ? 3 : 0;
      // beard arms
      const back = [[[-14, 14], [-26, 26], [-24, 42], [-36, 50 + w]], [[14, 14], [26, 28], [22, 42], [34, 52 - w]]], fr = A ? [[[-9, 18], [-20, 34], [-36, 32], [-46, 18]], [[9, 18], [22, 34], [38, 30], [44, 14]], [[-4, 26], [-10, 46], [-24, 54], [-22, 66]], [[4, 26], [12, 44], [24, 50], [28, 64]]] : [[[-10, 16], [-16, 32], [-10 - w, 46], [-20, 58]], [[10, 16], [16, 34], [9 + w, 46], [18, 60]], [[-4, 18], [-7, 36], [-1 - w, 50], [-6, 66]], [[4, 18], [6, 34], [3, 50], [9 + w, 62]]];
      tubes(p, skin, 6, 1.6, back, { bevel: 4, sheen: .5, dark: .25 });
      shape(p, skin, 'M-24 6 C-34 -8 -30 -34 -12 -42 C0 -47 18 -46 27 -34 C36 -20 32 -6 24 6 C22 18 14 24 0 24 C-14 24 -22 18 -24 6Z', { bevel: 17, sheen: .55, tex: T.skin }); ovals(p, '#3f7f86', [[14, -30, 4, 3], [21, -22, 3, 2.6], [-20, -26, 3, 2.4]], { bevel: 1.6 });
      if (A) { shape(p, '#4d0f20', 'M-13 10 Q0 2 13 10 C15 22 8 30 0 30 C-8 30 -15 22 -13 10Z', { bevel: 1 }); shape(p, '#3a2a34', 'M-8 9 Q0 5 8 9 L0 20Z', { bevel: 3, sheen: .9 }); shape(p, '#3a2a34', 'M-6 28 Q0 20 6 28 Q0 31 -6 28Z', { bevel: 2, sheen: .9 }); }
      tubes(p, skin, 6.4, 1.6, fr, { bevel: 4, sheen: .55 }); ovals(p, sucker, fr.flatMap(l => [[l[1][0] + 1, l[1][1] + 1, 1.8, 1.8], [(l[1][0] + l[2][0]) / 2 + 1, (l[1][1] + l[2][1]) / 2 + 1, 1.5, 1.5], [l[2][0], l[2][1], 1.3, 1.3]]), { bevel: 1 });
      // eyes, heavy lids, one patch
      ovals(p, INK, [[-12, -4, 9, 7], [12, -4, 9, 7]], { bevel: 0 }); p.glow(-12, -4, 1, '#ffd24a', 13); if (o.alt) p.glowPath('#ffd24a', c => c.ellipse(-12, -1, 6, 1.4, 0, 0, 7)); else { p.glowPath('#ffd24a', c => c.ellipse(-12, -4, 7, 5.4, 0, 0, 7)); p.glowPath('#fff0a0', c => c.ellipse(-14, -6, 2.6, 1.6, 0, 0, 7)); p.glowPath('#2a0f14', c => c.rect(-17, -5, 10, 2.4)); }
      shape(p, skin, 'M-23 -8 Q-13 -16 -2 -8 L-3 -5 Q-13 -11 -22 -4Z', { bevel: 2, light: .1 }); shape(p, '#33243c', 'M3 -9 Q12 -15 22 -8 L20 2 Q12 7 5 1Z', { bevel: 3, sheen: .5 }); strokes(p, '#33243c', 2, [[[3, -8], [-10, -18], [-26, -22]], [[21, -8], [28, -14]]], DETAIL); ovals(p, gold, [[12, -4, 2.4, 2.4]], { bevel: 1.4, sheen: .8 });
      // bicorne with a good deal of gold and a gull's opinion
      p.with({ y: -34, rot: .04 }, () => { shape(p, '#33406e', 'M-46 4 C-38 -6 -26 -8 -20 -22 C-10 -34 12 -34 22 -22 C28 -8 40 -6 48 2 C30 12 16 4 0 4 C-16 4 -30 14 -46 4Z', { bevel: 7, sheen: .4, tex: T.cloth }); strokes(p, gold, 2.6, [[[-46, 4], [-26, -8], [-18, -23], [0, -30], [20, -22], [28, -8], [48, 2]]], { bevel: 1.4, sheen: .6 }); shape(p, '#efe4cc', 'M0 -22 L3 -15 L10 -15 L5 -10 L7 -3 L0 -7 L-7 -3 L-5 -10 L-10 -15 L-3 -15Z', { bevel: 2 }); shape(p, '#f4f0e0', 'M16 -26 L22 -24 L26 -14 L24 -8 L21 -16 L18 -12 L17 -20Z', FLAT); strokes(p, '#6f8f35', 2.4, [[[-30, 0], [-34, 12], [-29, 22]], [[-24, 2], [-25, 14]]], { bevel: 1.4 }); });
    });
    // left arm: a cannon, since the hand went overboard
    const gun = (x, yy, r, k) => p.with({ x, y: yy, rot: r, sx: k, sy: k }, () => { shape(p, '#4c566e', 'M-11 -6 H11 L13 34 H-13Z', { bevel: 6, sheen: .7, tex: T.rust }); shape(p, '#5a6680', 'M-14 -6 H14 V2 H-14Z M-15 28 H15 V38 H-15Z', { bevel: 3, sheen: .8 }); p.ellipse(0, 38, 15, 5, '#5a6680', { bevel: 2, sheen: .6 }); p.ellipse(0, 38.6, 9.5, 3, '#160c18', { bevel: 0 }); ovals(p, '#ded3c0', [[-9, 14, 3, 2.6], [-6, 19, 2, 2], [8, 8, 2.4, 2]], { bevel: 1.5 }); });
    if (A) { // straight down the barrel
      joint(p, [54, 82], [34, 84], [34, 98], 15, 13, 11, red, { bevel: 9, tex: T.cloth }); shape(p, gold, 'M18 84 L46 78 L49 88 L20 94Z', { bevel: 2.4, sheen: .6 }); p.ellipse(38, 108, 25, 25, '#4c566e', { bevel: 9, sheen: .7, tex: T.rust }); p.ellipse(40, 111, 21, 21, '#6a7892', { bevel: 4, sheen: .8 }); p.ellipse(41, 112, 14.5, 14.5, '#160c18', { bevel: 0 }); p.glow(41, 112, 5, '#7fe8d0', 34); p.glowPath('#7fe8d0', c => { for (let i = 0; i < 9; i++) { const a = i * .698 + .2, r = i & 1 ? 24 : 33; c.moveTo(41 + Math.cos(a - .13) * 11, 112 + Math.sin(a - .13) * 11); c.lineTo(41 + Math.cos(a) * r, 112 + Math.sin(a) * r); c.lineTo(41 + Math.cos(a + .13) * 11, 112 + Math.sin(a + .13) * 11); } }); p.glow(41, 112, 9, '#c8fff0', 10);
      shape(p, gold, 'M145 57 L166 58 L165 67 L144 65Z', { bevel: 2, sheen: .6 }); fist(p, 153, 49, .7, 1.5, skin); ovals(p, gold, [[143, 59, 3.6, 3.6]], { bevel: 2, sheen: .8 });
      p.with({ x: 161, y: 39, rot: .5, sx: .94, sy: .94 }, () => { shape(p, '#c8d2e0', 'M-2 0 C0 -20 6 -36 18 -50 C20 -32 14 -14 5 1Z', { bevel: 2.4, sheen: .9 }); strokes(p, gold, 3, [[[-8, 0], [8, 2]], [[-6, 2], [-9, 10], [-2, 16]]], { bevel: 1.6, sheen: .7 }); });
    } else {
      joint(p, [52, 82 + y], [32, 96 + y], [30, 110 + y], 15, 13, 11, red, { bevel: 9, tex: T.cloth }); gun(29, 118 + y, .08, 1); shape(p, gold, `M15 ${108 + y} H44 V${117 + y} H15Z`, { bevel: 2.4, sheen: .6 });
      joint(p, [132, 82 + y], [154, 94 + y], [150, 112 + y], 14, 12, 9, red, { bevel: 8, tex: T.cloth, dark: .1 }); shape(p, gold, `M140 ${106 + y} L161 ${108 + y} L160 ${116 + y} L139 ${114 + y}Z`, { bevel: 2, sheen: .6 });
      p.with({ x: 149, y: 124 + y, rot: .12 }, () => { shape(p, '#c8d2e0', 'M-3 2 C-4 22 2 40 14 52 C14 36 8 18 4 1Z', { bevel: 2.4, sheen: .9 }); strokes(p, gold, 3, [[[-8, 2], [9, 1]], [[-7, 0], [-10, -8], [-3, -12]]], { bevel: 1.6, sheen: .7 }); }); hand(p, 149, 115 + y, .1, 1.35, skin, { splay: .25, len: .65 });
    }
  }

  def('brassdiver', 132, 146, 1.28, '#8fc0e0', brassdiver, 27, 9);
  def('angler', 132, 140, 1.135, '#b088e0', angler, 40, 7);
  def('belljelly', 112, 128, 1.05, '#8fb0f0', belljelly, 17, 8);
  def('leechdoctor', 112, 118, 1.1, '#8fb8d8', leechdoctor, 4, 3);
  def('admiral', 202, 196, 1.341, '#8fa0e0', admiral, 17, 2);

  /* ================= biome 3: The Kilns ================= */

  /* Only ever brought out for guests. */
  function teapot(p, o) {
    const A = o.att, china = '#e6ecf2', blue = '#3568c4', gold = '#e6b64a', y = o.b, cx = 54;
    // saucer feet: two cups, walking
    for (const [x, yy, r] of A ? [[34, 92, -.2], [76, 86, .35]] : [[38, 94, 0], [70, 94, 0]]) p.with({ x, y: yy, rot: r }, () => { shape(p, china, 'M-11 -8 H11 C11 4 6 8 0 8 C-6 8 -11 4 -11 -8Z', { bevel: 5, sheen: .8 }); creases(p, blue, 1.6, [[[-10, -4], [0, -2], [10, -4]]]); dots(p, blue, [[-5, 1, 2], [0, 2, 2], [4, 1, 2]]); shape(p, china, 'M-15 7 Q0 12 15 7 L12 11 H-12Z', { bevel: 1.6, sheen: .6 }); });
    p.with({ y: y - (A ? 6 : 0), rot: A ? -.2 : 0, ox: 54, oy: 80 }, () => {
      // handle: arm akimbo
      strokes(p, china, 6, [[[80, 42], [98, 38], [100, 58], [84, 68]]], { bevel: 3.2, sheen: .8 }); strokes(p, blue, 1.4, [[[84, 41], [95, 41], [97, 56], [87, 65]]], DETAIL);
      // spout, which spits
      p.tube(A ? [[30, 62], [14, 56], [6, 40], [-4, 34]] : [[30, 66], [16, 60], [12, 44], [4, 34]], 9, 4.4, china, { bevel: 5, sheen: .8 }); strokes(p, gold, 2.6, [A ? [[-6, 38], [-2, 30]] : [[0, 37], [8, 32]]], { bevel: 1.4, sheen: .7 }); creases(p, blue, 1.6, [A ? [[8, 48], [16, 44]] : [[9, 50], [18, 47]], A ? [[12, 57], [21, 50]] : [[13, 60], [22, 53]]]);
      // the pot
      shape(p, china, 'M54 34 C78 32 90 46 88 62 C86 80 72 88 54 88 C36 88 22 80 20 62 C18 46 30 32 54 34Z', { bevel: 20, sheen: .9 });
      // willow pattern: a bridge, two birds, a man being chased
      creases(p, blue, 1.5, [[[24, 74], [34, 78], [44, 78]], [[62, 80], [74, 76], [84, 70]], [[68, 76], [74, 70], [80, 73]], [[26, 52], [30, 44], [38, 40]], [[30, 44], [27, 38]], [[31, 45], [36, 47]], [[72, 40], [80, 46], [84, 54]]]); ovals(p, blue, [[27, 50, 2, 3], [33, 47, 2.4, 2], [36, 41, 2, 2.6], [79, 46, 2.4, 2], [82, 52, 2, 2.6], [76, 41, 2, 2]], DETAIL); dots(p, blue, [[70, 70, 1, 4], [76, 67, 1, 4], [36, 74, 1, 3]]);
      // chipped, and cross about it
      shape(p, '#8a5a48', 'M72 34 L80 38 L76 43 L70 40Z', { bevel: 1 }); creases(p, '#7a86a0', 1.2, [[[72, 42], [66, 50], [70, 56], [64, 62]]]);
      // face
      if (A) { shape(p, '#33142a', 'M38 66 Q54 58 72 66 C72 80 64 85 54 85 C44 85 38 80 38 66Z', { bevel: 0 }); halo(p, 54, 76, 18, '#ff8a2a', .8); teeth(p, 40, 65, 70, 65, 7, 6, '#f8fbff', { bevel: 1 }); teeth(p, 43, 83, 66, 83, 5, -5, '#f8fbff', { bevel: 1 }); }
      else { shape(p, '#33142a', 'M40 72 L46 70 L50 73 L55 70 L60 73 L64 70 L69 72 Q64 80 54 80 Q44 80 40 72Z', { bevel: 0 }); }
      ovals(p, '#33142a', [[43, 57, 6, 5.4], [66, 57, 6, 5.4]], { bevel: 0 }); shape(p, blue, 'M34 49 L49 55 L48 58 L35 53Z M75 49 L60 55 L61 58 L74 53Z', { bevel: 1.4 }); eye(p, 43, 58, 2.6, '#ff9a3a', o.alt, 8); eye(p, 66, 58, 2.6, '#ff9a3a', o.alt, 8);
      // lid
      p.with({ x: 54, y: A ? 26 : 32 - (o.alt ? 2 : 0), rot: A ? .3 : o.alt ? .06 : 0 }, () => { if (A) { p.glow(-2, 4, 1, '#ff8a2a', 18); } shape(p, china, 'M-19 3 C-18 -8 -8 -13 0 -13 C8 -13 18 -8 19 3 Q0 8 -19 3Z', { bevel: 7, sheen: .9 }); creases(p, blue, 1.6, [[[-17, 0], [0, 4], [17, 0]], [[-9, -8], [0, -6], [9, -8]]]); strokes(p, gold, 2, [[[-19, 3], [0, 7.4], [19, 3]]], { bevel: 1.2, sheen: .7 }); ovals(p, gold, [[0, -16, 4.6, 4.4]], { bevel: 3, sheen: .8 }); });
    });
    // a creamer's worth of boiling
    if (A) p.with({ x: -15, y: 2 }, () => { const sx = 6, sy = 40; for (const [x, yy, r] of [[-4, 48, 4], [-2, 60, 3.4], [2, 72, 3]]) p.glow(x + 3, yy, r * .8, '#ffa03a', r * 2); p.glowPath('#ff8a2a', c => { c.moveTo(sx - 4, sy - 4); c.quadraticCurveTo(-7, 54, -4, 96); c.lineTo(4, 96); c.quadraticCurveTo(0, 58, sx, sy); c.closePath(); for (const [x, yy, tx, ty] of [[-2, 101, -6, 90], [4, 101, 13, 86], [1, 101, 7, 92]]) { c.moveTo(x - 3, yy); c.lineTo(tx, ty); c.lineTo(x + 3, yy); c.closePath(); } c.moveTo(16, 99); c.ellipse(5, 99.5, 11, 3, 0, 0, 7); }); p.glowPath('#fff0b0', c => { c.moveTo(sx - 4, sy - 1); c.quadraticCurveTo(-4, 56, -2, 98); c.lineTo(1.4, 98); c.quadraticCurveTo(0, 58, sx - 2, sy); c.closePath(); c.moveTo(8, 99.5); c.ellipse(1, 99.5, 6, 1.4, 0, 0, 7); }); });
    if (!A) { const st = [[5, 26], [9 + o.b * 3, 18], [4, 11], [9, 4 + o.b * 2]]; strokes(p, '#cfd4dc', 2.4, [st], { bevel: 1.4 }); }
  }

  /* Lives in the kiln for the warmth. Has eaten the thermometer. */
  function salamander(p, o) {
    const A = o.att, hide = '#2f9c94', deep = '#1d5c66', spot = '#ffc23a', belly = '#f08a3a', y = o.b, k = o.alt ? 3 : 0;
    // tail over the back, ember tip
    p.tube([[84, 74], [106, 70], [116, 50], [104, 34], [112 + k, 20]], 10, 2.4, hide, { bevel: 7, sheen: .5, tex: T.skin, dark: .1 }); ovals(p, spot, [[104, 66, 3.6, 3], [113, 54, 3, 3.6], [108, 42, 2.4, 2.6], [105, 32, 2, 2]], { bevel: 1.8 }); flame(p, 112 + k, 22, 9, A ? 20 : 14, o.t, FIRE);
    const toes = (x, yy, d, r) => p.with({ x, y: yy, rot: r || 0 }, () => { strokes(p, hide, 3.6, [[[0, -3], [-10, 2]], [[0, -3], [-4, 4]], [[0, -3], [4, 4]], [[0, -3], [10, 2]]], { bevel: 2, dark: d }); ovals(p, spot, [[-11, 2, 2.6, 2.4], [-4, 4.4, 2.6, 2.4], [4, 4.4, 2.6, 2.4], [11, 2, 2.6, 2.4]], { bevel: 1.6 }); });
    // hind legs
    joint(p, [84, 76], [104, 74], [100, 92], 9, 6, 4, hide, { bevel: 5, tex: T.skin, dark: .2 }); toes(101, 95, .2); joint(p, [40, 76], [20, 76], [18, 92], 9, 6, 4, hide, { bevel: 5, tex: T.skin, dark: .15 }); toes(17, 95, .15);
    p.with({ y: A ? -5 : y }, () => {
      shape(p, hide, 'M28 72 C26 52 42 42 62 42 C84 42 96 54 94 74 C92 90 78 95 60 95 C42 95 30 90 28 72Z', { bevel: 16, sheen: .45, tex: T.skin }); ovals(p, spot, [[80, 54, 6, 4.4], [88, 66, 4, 5], [70, 48, 4, 2.6], [36, 60, 4.4, 5], [86, 80, 3.4, 3]], { bevel: 2.4 });
      shape(p, belly, 'M42 78 Q60 70 80 78 Q78 95 60 95 Q44 95 42 78Z', { bevel: 6, tex: (a, b) => (b % 5 === 0 ? -1.2 : .2) }); halo(p, 60, 86, 22, '#ff7a26', o.alt ? .35 : .55);
    });
    // front legs
    if (A) { joint(p, [36, 72], [18, 60], [12, 44], 9, 6.4, 4.4, hide, { bevel: 5, tex: T.skin }); toes(11, 40, 0, 2.8); joint(p, [82, 74], [98, 84], [92, 96], 8, 6, 4.4, hide, { bevel: 5, tex: T.skin, dark: .1 }); toes(93, 99, .1); }
    else { joint(p, [38, 78 + y], [30, 86 + y], [36, 96], 8.4, 6, 4.4, hide, { bevel: 5, tex: T.skin }); toes(36, 99, 0); joint(p, [82, 78 + y], [90, 86 + y], [84, 96], 8.4, 6, 4.4, hide, { bevel: 5, tex: T.skin, dark: .1 }); toes(84, 99, .1); }
    // head: wide, flat, delighted
    p.with({ x: 60, y: (A ? 46 : 56) + y, rot: A ? 0 : o.alt ? .06 : -.05, sx: A ? 1.14 : 1, sy: A ? 1.14 : 1 }, () => {
      p.mirror(0, (q, s) => { for (const [a, b, c, d] of [[26, -10, 41, -22], [29, -3, 47, -7], [27, 4, 42, 9]]) { p.tube([[a - 3, b], [(a + c) / 2, (b + d) / 2 - 2], [c, d + (s > 0 ? k * .5 : 0)]], 3.4, 2.2, '#d8455a', { bevel: 2, dark: s < 0 ? 0 : .1 }); ovals(p, '#ff8a9a', [[c, d + (s > 0 ? k * .5 : 0), 3, 3]], { bevel: 1.8 }); } });
      if (A) {
        shape(p, hide, 'M-27 2 C-28 26 -16 36 0 36 C16 36 28 26 27 2Z', { bevel: 6, sheen: .4 }); shape(p, belly, 'M-20 24 Q0 36 20 24 Q14 36 0 36 Q-14 36 -20 24Z', { bevel: 2 }); shape(p, '#7a1c2a', 'M-24 0 H24 C24 20 14 30 0 30 C-14 30 -24 20 -24 0Z', { bevel: 3 }); shape(p, '#2b0a10', 'M-16 4 H16 C16 16 10 22 0 22 C-10 22 -16 16 -16 4Z', { bevel: 0 });
        flame(p, 0, 26, 20, 26, o.t, FIRE); teeth(p, -21, 2, 21, 2, 10, 4.4, '#fff0cc', FLAT);
      } else { shape(p, belly, 'M-29 0 C-28 14 -14 20 0 20 C14 20 28 14 29 0Z', { bevel: 6 }); }
      shape(p, hide, 'M-31 0 C-32 -10 -24 -16 -16 -16 C-10 -24 10 -24 16 -16 C24 -16 32 -10 31 0 C24 10 12 ' + (A ? '4 0 4 C-12 4' : '12 0 12 C-12 12') + ' -24 10 -31 0Z', { bevel: 10, sheen: .55, tex: T.skin });
      if (!A) { creases(p, '#0f3038', 1.8, [[[-30, 1], [-16, 9], [0, 11], [16, 9], [30, 1]]]); shape(p, '#e0506a', 'M4 10 Q8 9 11 9.5 L13 18 Q9 21 6 18Z', { bevel: 1.8, sheen: .5 }); }
      ovals(p, spot, [[0, -14, 5, 3.4], [-9, -8, 3, 2.4], [9, -8, 3, 2.4], [0, -4, 2, 1.8]], { bevel: 2 }); dots(p, '#0f3038', [[-5, 2, 2, 1], [4, 2, 2, 1]]);
      p.mirror(0, () => { p.ellipse(20, -13, 8, 7.6, hide, { bevel: 5, sheen: .4 }); ovals(p, INK, [[21, -12.4, 5.8, 5.4]], { bevel: 0 }); });
      for (const s of [-1, 1]) { const b = o.alt; p.glowPath('#ffe04a', c => c.ellipse(s * 21, b ? -10 : -12.4, 4.8, b ? 1.2 : 4.4, 0, 0, 7)); if (!b) p.glowPath('#2a0f14', c => c.ellipse(s * 21, -12.4, 1.2, 3.6, 0, 0, 7)); }
    });
    if (A) for (const [x, yy, r] of [[34, 96, 1.6], [86, 34, 1.4], [30, 32, 1.4], [74, 98, 1.2]]) p.glow(x, yy, r, '#ff9a3a', 6);
  }

  /* Forty years on nights. The nights have not noticed him stopping. */
  function stoker(p, o) {
    const A = o.att, skin = '#8d9ab8', soot = '#4a4c66', dung = '#3f7a9a', coal = '#3a3448', y = o.b, cx = 58;
    // sack of coal, still lit in places
    p.with({ x: 82, y: 42 + y, rot: .12 }, () => { shape(p, '#a5835a', 'M-20 -18 C-8 -26 14 -24 20 -12 C28 8 24 30 12 38 C-6 42 -22 34 -24 16 C-26 2 -26 -10 -20 -18Z', { bevel: 12, tex: T.cloth }); creases(p, '#6a4e34', 1.4, [[[-14, -12], [-10, 6], [-14, 22]], [[8, -14], [12, 6], [8, 26]]]); ovals(p, coal, [[-10, -22, 7, 6], [2, -25, 7, 6], [13, -20, 7, 6], [-1, -18, 6, 5]], { bevel: 3, sheen: .7 }); for (const [a, b] of [[4, -21], [-7, -18], [14, -15]]) p.glow(a, b, 1.7, '#ff7a26', 8); });
    // boots and dungarees
    for (const [x, x2, d] of A ? [[46, 36, 0], [66, 80, .15]] : [[46, 42, 0], [66, 70, .15]]) { p.limb(x, 78, x2, 98, 10, 8, dung, { bevel: 7, tex: T.cloth, dark: d }); shape(p, '#5a4038', `M${x2 - 11} 111 V103 Q${x2 - 10} 97 ${x2} 97 Q${x2 + 10} 97 ${x2 + 12} 104 V111Z`, { bevel: 4, sheen: .3, dark: d }); }
    // far arm
    if (A) joint(p, [80, 46], [100, 54], [89, 40], 10, 8, 6.4, skin, { bevel: 6, tex: T.skin, dark: .12 });
    p.with({ y }, () => {
      // chest: a bare, sooty barrel of a man
      shape(p, skin, 'M30 42 Q58 30 86 42 C88 60 82 74 78 84 H40 C34 74 28 60 30 42Z', { bevel: 14, tex: T.skin }); wash(p, soot, 'M36 40 L52 36 L48 56 L36 60Z M70 38 L84 44 L82 58 L72 52Z', .5); creases(p, '#5c6684', 1.4, [[[44, 54], [52, 58], [58, 55], [64, 58], [73, 54]], [[58, 44], [58, 55]], [[34, 60], [40, 64]], [[82, 60], [77, 64]]]);
      // where the heart was: he has had a boiler put in
      shape(p, '#5a5f78', 'M46 58 H71 V78 H46Z', { bevel: 3, sheen: .6, tex: T.rust }); dots(p, '#c8cede', [[47, 59, 2], [68, 59, 2], [47, 75, 2], [68, 75, 2]]); shape(p, '#2b0a10', 'M50 62 H67 V74 H50Z', { bevel: 0 }); p.glow(58, 70, 2, '#ff7a26', A ? 24 : 15); flame(p, 54, 74, 6, 9, o.t, FIRE); flame(p, 60, 74, 7, 11, o.t + 1.2, FIRE); flame(p, 65, 74, 4, 7, o.t + 2, FIRE); strokes(p, '#5a5f78', 1.6, [[[54, 62], [54, 74]], [[58, 62], [58, 74]], [[63, 62], [63, 74]]], { bevel: 1, sheen: .6 });
      shape(p, dung, 'M38 76 Q58 84 80 76 L78 90 Q58 96 40 90Z', { bevel: 5, tex: T.cloth }); strokes(p, dung, 5, [[[40, 78], [38, 56], [44, 38]]], { bevel: 2.6, tex: T.cloth }); strokes(p, dung, 4, [[[78, 80], [86, 88], [84, 98]]], { bevel: 2.2, tex: T.cloth }); dots(p, '#e6b64a', [[38, 77, 3, 3]]); creases(p, '#26506a', 1.2, [[[44, 86], [56, 90], [72, 87]]]);
      // red kerchief
      shape(p, '#d8453a', 'M40 38 Q58 50 76 38 L72 46 Q58 54 44 46Z', { bevel: 3, tex: T.cloth }); shape(p, '#d8453a', 'M56 46 L50 58 L56 56 L60 62 L64 50Z', { bevel: 2 }); dots(p, '#f4d8b8', [[46, 43, 2, 1], [54, 47, 2, 1], [64, 46, 2, 1], [70, 42, 2, 1]]);
    });
    // head
    p.with({ x: cx, y: (A ? 23 : 25) + y, rot: A ? -.1 : o.alt ? .08 : .02 }, () => {
      const j = A ? 9 : 1;
      shape(p, skin, `M-12 4 L-13 ${15 + j} Q0 ${24 + j} 13 ${15 + j} L12 4Z`, { bevel: 5, tex: T.skin, dark: .1 }); if (A) { shape(p, '#33101c', 'M-9 6 H9 L8 19 Q0 24 -8 19Z', { bevel: 0 }); p.glow(0, 16, 2, '#ff7a26', 13); teeth(p, -7, 20, 7, 20, 5, -5, '#d9cba0', FLAT); }
      shape(p, skin, 'M-14 -4 C-15 -16 -8 -20 0 -20 C8 -20 15 -16 14 -4 C14 4 11 8 7 10 H-7 C-11 8 -14 4 -14 -4Z', { bevel: 8, tex: T.skin }); wash(p, soot, 'M-14 -4 H14 V-14 H-14Z', .55); shape(p, '#a4b0c8', 'M-3 -3 L3 -3 L5 6 Q0 9 -5 6Z', { bevel: 3 });
      teeth(p, -6, 10, 6, 10, 5, 4, '#d9cba0', FLAT); if (!A) { shape(p, '#d9cba0', 'M4 13 L16 16 L15 18 L4 16Z', { bevel: 1 }); p.glow(16, 17, 1.5, '#ff7a26', 6); strokes(p, '#8a8698', 1.6, [[[17, 13], [20 + o.b * 2, 7], [17, 1], [21, -6]]], { bevel: 1 }); }
      ovals(p, INK, [[-6.4, -4, 4.4, 3.8], [6.4, -4, 4.4, 3.8]], { bevel: 0 }); eye(p, -6.4, -4, 2, '#ffb03a', o.alt, 7); eye(p, 6.4, -4, 2, '#ffb03a', o.alt, 7);
      // cap and lamp
      shape(p, '#c9743a', 'M-16 -10 C-17 -24 -6 -27 2 -26 C12 -25 17 -20 16 -10 Q0 -16 -16 -10Z', { bevel: 6, tex: T.cloth }); shape(p, '#9a4f2c', 'M-19 -7 Q0 -17 19 -8 L18 -4 Q0 -12 -18 -3Z', { bevel: 2 }); ovals(p, '#e6b64a', [[0, -19, 4, 4]], { bevel: 2, sheen: .8 });
    });
    // shovel and near arm
    const shovel = (x, yy, r, k) => p.with({ x, y: yy, rot: r, sx: k, sy: k }, () => { p.limb(0, 34, 0, -36, 2.4, 2.4, '#a5743f', { bevel: 1.8, tex: T.wood }); shape(p, '#7c86a0', 'M-13 -36 H13 L15 -62 Q0 -68 -15 -62Z', { bevel: 5, sheen: .7, tex: T.rust }); ovals(p, coal, [[-6, -58, 6, 5], [5, -60, 6, 5], [0, -52, 6, 5], [9, -51, 4, 4]], { bevel: 3, sheen: .7 }); for (const [a, b, q] of [[-2, -56, 2.4], [7, -54, 1.8], [-7, -52, 1.6]]) p.glow(a, b, q, '#ff7a26', A ? 13 : 8); });
    if (A) {      // one more shovelful, and you are it
      p.limb(95, 34, 42, 66, 2.4, 3.4, '#a5743f', { bevel: 2, tex: T.wood }); fist(p, 87, 39, -2.14, 1.25, soot);
      p.with({ x: 37, y: 71, rot: -2.05, sx: 1.42, sy: 1.25 }, () => { shape(p, '#7c86a0', 'M-3 6 L3 6 L4 0 L14 1 L16 -27 Q0 -34 -16 -27 L-14 1 L-4 0Z', { bevel: 5, sheen: .7, tex: T.rust }); creases(p, '#c8d0e0', 1, [[[-13, -27], [0, -31], [13, -27]]]); });
      ovals(p, coal, [[7, 78, 6, 5], [17, 75, 7, 6], [27, 80, 6, 5], [12, 86, 7, 6], [22, 88, 7, 5]], { bevel: 3, sheen: .8 }); for (const [a, b, q] of [[12, 81, 2], [22, 82, 2.2], [15, 88, 1.8], [26, 87, 1.4]]) p.glow(a, b, q, '#ff7a26', 8);
      flame(p, 15, 75, 17, 32, o.t, FIRE); flame(p, 5, 77, 8, 15, o.t + 1.3, FIRE); flame(p, 26, 78, 8, 15, o.t + 2, FIRE);
      joint(p, [36, 47], [24, 54], [41, 62], 10.4, 8.2, 6.6, skin, { bevel: 7, tex: T.skin }); fist(p, 46, 63, -2.14, 1.25, soot); }
    else { joint(p, [82, 48 + y], [92, 64 + y], [84, 78 + y], 10, 8, 6.4, skin, { bevel: 6, tex: T.skin, dark: .12 }); hand(p, 84, 78 + y, .3, 1.15, soot, { splay: .7 }); shovel(20, 74 + y, o.alt ? -.02 : -.06, 1); joint(p, [34, 48 + y], [18, 60 + y], [21, 72 + y], 10.6, 8.6, 7, skin, { bevel: 7, tex: T.skin }); hand(p, 21, 71 + y, .1, 1.3, soot, { splay: .25, len: .65 }); }
  }

  /* He blew her a gown, a face and a heart. He did not get round to a reason. */
  function glasswidow(p, o) {
    const A = o.att, glass = '#6fd0c4', dg = '#2f8a96', pale = '#d4fff2', rose = '#f08aa8', y = o.b, cx = 52;
    halo(p, cx, 84, 42, '#6fe8d8', .22);
    // gown: a goblet standing on its rim
    shape(p, dg, 'M44 60 C40 76 20 86 12 110 H92 C84 86 64 76 60 60Z', { bevel: 10, sheen: .8, dark: .1 }); shape(p, glass, 'M45 58 C42 78 26 88 20 108 Q52 116 84 108 C78 88 62 78 59 58Z', { bevel: 12, sheen: 1 });
    // the furnace gather still glowing at the hem, bubbles rising
    p.glowPath('#ff7a4a', c => { c.moveTo(20, 104); c.quadraticCurveTo(52, 113, 84, 104); c.lineTo(86, 110); c.quadraticCurveTo(52, 117, 18, 110); c.closePath(); }); p.glowPath('#ffd08a', c => { c.moveTo(24, 108); c.quadraticCurveTo(52, 114, 80, 108); c.lineTo(80, 110); c.quadraticCurveTo(52, 115, 24, 110); c.closePath(); });
    glaze(p, pale, 'M46 62 C44 80 32 90 27 104 L32 105 C36 92 48 82 50 62Z', .75); glaze(p, pale, 'M60 74 C64 84 72 92 75 103 L72 104 C68 94 62 86 58 78Z', .45); creases(p, dg, 1.4, [[[53, 64], [54, 86], [52, 110]], [[56, 64], [62, 88], [66, 109]], [[48, 66], [42, 90], [38, 109]]]);
    for (const [x, yy, r] of [[46, 96, 2.4], [58, 92 - o.b * 2, 2], [66, 100, 1.6], [40, 102, 1.4], [54, 80 - o.b * 2, 1.5]]) ovals(p, pale, [[x, yy, r, r]], { bevel: 1.4 });
    p.with({ y }, () => {
      // veil of drawn threads
      const V = A ? [[[46, 14], [24, 6], [8, 16], [-4, 6]], [[46, 18], [22, 18], [8, 34], [-6, 30]], [[58, 14], [80, 4], [96, 14], [108, 2]], [[58, 18], [82, 16], [98, 32], [110, 26]], [[44, 24], [26, 32], [16, 50], [2, 50]], [[60, 24], [78, 30], [88, 48], [103, 46]]] : [[[44, 14], [28, 22], [24, 44], [14, 64]], [[42, 20], [32, 38], [30, 58], [22, 78]], [[60, 14], [76, 22], [80, 44], [90, 62]], [[62, 20], [72, 38], [75, 58], [83, 76]]]; tubes(p, dg, 5, 1, V, { bevel: 3, sheen: 1 }); tubes(p, pale, 1.6, .6, V.map(l => l.map(q => [q[0] - 1, q[1] - 2])), { bevel: 1 });
      // body: wasp waisted, with something red kept in it
      shape(p, glass, 'M38 38 Q52 32 66 38 C66 48 60 54 58 62 H46 C44 54 38 48 38 38Z', { bevel: 8, sheen: 1 }); shape(p, '#e0344e', 'M52 53 C46 48 45 43 48.6 42 Q51 41.6 52 44 Q53 41.6 55.4 42 C59 43 58 48 52 53Z', { bevel: 2.4, sheen: .6 }); p.glow(52, 46, 1.4, '#ff5a6a', A ? 18 : 10); glaze(p, pale, 'M41 39 Q46 36 50 36 L49 38 Q45 39 43 45Z', .8); shape(p, rose, 'M44 60 H60 V64 H44Z', { bevel: 1.6, sheen: .8 });
      // arms, ending in what is left after the first few disagreements
      const arm = (s, e, h, a) => { joint(p, s, e, h, 4.6, 3.6, 2.8, glass, { bevel: 3, sheen: 1 }); crystals(p, [[h[0], h[1], a - .45, 14, 2.6], [h[0], h[1], a + .45, 14, 2.6], [h[0], h[1], a, A ? 26 : 21, 3.4]], glass, { sheen: .6 }); };
      if (A) { arm([40, 42], [22, 36], [18, 22], -1.75); arm([64, 42], [82, 36], [86, 22], -1.4); } else { arm([40, 42], [27, 54], [30, 68], 1.7); arm([64, 42], [78, 50], [70, 60], 2.5); }
    });
    // face like a bottle stopper
    p.with({ x: cx, y: 20 + y - (A ? 1 : 0), rot: A ? .06 : o.alt ? -.05 : .08 }, () => {
      const j = A ? 7 : 0; shape(p, glass, 'M-3 12 H3 L4 20 H-4Z', { bevel: 2, sheen: 1 }); shape(p, dg, 'M-14 -4 C-16 -16 -8 -21 0 -21 C8 -21 16 -16 14 -4 L12 8 H-12Z', { bevel: 6, sheen: 1 });
      shape(p, '#b8f0e2', `M-11 -4 C-12 -14 -6 -17 0 -17 C6 -17 12 -14 11 -4 C11 6 6 ${13 + j} 0 ${15 + j} C-6 ${13 + j} -11 6 -11 -4Z`, { bevel: 7, sheen: 1 });
      if (A) { shape(p, '#173a4a', 'M-6 4 Q0 0 6 4 C7 12 4 17 0 18 C-4 17 -7 12 -6 4Z', { bevel: 0 }); p.glow(0, 12, 1.4, '#ff7a4a', 10); spikes(p, pale, [[-4, 3, -3.4, 9, 2.6], [0, 2.4, 0, 9, 2.6], [4, 3, 3.4, 9, 2.6], [-2, 17, -2, 12, 2.4], [2, 17, 2, 12, 2.4]], FLAT); } else { shape(p, rose, 'M-3.4 7 Q-1.4 5.4 0 6.4 Q1.4 5.4 3.4 7 Q0 10 -3.4 7Z', { bevel: 1 }); }
      ovals(p, '#173a4a', [[-4.8, -3, 3.4, 2.8], [4.8, -3, 3.4, 2.8]], { bevel: 0 }); creases(p, dg, 1, [[[-9, -7], [-5, -8.4], [-2, -6.6]], [[9, -7], [5, -8.4], [2, -6.6]]]); creases(p, '#4fa8b0', 1, [[[7, -15], [3, -9], [7, -6], [5, 1], [8, 5]]]); eye(p, -4.8, -3, 1.6, '#ffb08a', o.alt, 7); eye(p, 4.8, -3, 1.6, '#ffb08a', o.alt, 7);
      // tiara of trailings
      crystals(p, [[-10, -16, -2.3, 10, 2.4], [10, -16, -.85, 10, 2.4], [-5, -19, -1.9, 13, 2.6], [5, -19, -1.24, 13, 2.6], [0, -20, -1.57, 17, 3]], rose, { sheen: .5 });
    });
    if (A) spikes(p, pale, [[8, 70, 2, 64, 4], [96, 72, 104, 68, 4], [18, 84, 12, 88, 4], [90, 88, 98, 90, 3]], { bevel: 0 });
  }

  /* Boss. Somebody has to keep it lit. He was here first, so the kilns were built round him. */
  function pilotlight(p, o) {
    const A = o.att, hide = '#3b6fb0', deep = '#233f74', plate = '#e8c07a', horn = '#e9dcb4', y = o.b * 1.4, cx = 96, CF = ['#1f55d8', '#3fa0ff', '#a0e4ff', '#ffffff'];
    // wings, folded in under a roof too low for them
    p.mirror(cx, (q, s) => {
      const T2 = A ? [[176, 12], [189, 44], [180, 76], [158, 92]] : [[170, 24], [184, 58], [176, 90], [156, 104]], W = A ? [146, 14] : [146, 28];
      shape(p, '#b8465a', `M116 76 L${W[0]} ${W[1]} L${T2[0][0]} ${T2[0][1]} Q${T2[0][0] - 6} ${T2[0][1] + 22} ${T2[1][0]} ${T2[1][1]} Q${T2[1][0] - 14} ${T2[1][1] + 12} ${T2[2][0]} ${T2[2][1]} Q${T2[2][0] - 14} ${T2[2][1] + 4} ${T2[3][0]} ${T2[3][1]} Q140 104 122 112Z`, { bevel: 5, tex: T.skin, dark: s < 0 ? .05 : .2 });
      strokes(p, '#7a2a48', 2, T2.map(t => [W, [(W[0] + t[0]) / 2 + 2, (W[1] + t[1]) / 2], t]), { bevel: 1.4 }); p.tube([[116, 80], [130, 52], W], 8, 4.4, hide, { bevel: 5, sheen: .4, tex: T.scales, dark: s < 0 ? 0 : .12 }); spikes(p, horn, [[W[0], W[1] + 2, W[0] + 3, W[1] - 13, 7]], { bevel: 2 });
    });
    // tail round the front of the hearth
    p.tube([[136, 150], [166, 146], [178, 162], [160, 174], [130, 176], [104, 176]], 13, 3, hide, { bevel: 8, sheen: .4, tex: T.scales, dark: .15 }); spikes(p, plate, [[150, 142, 152, 130, 9], [164, 144, 172, 133, 9], [176, 154, 188, 150, 8], [150, 168, 150, 158, 7], [134, 171, 132, 161, 6]], { bevel: 2 }); spikes(p, plate, [[106, 173, 90, 166, 7], [104, 176, 87, 179, 7]], { bevel: 2 });
    // body, sat like a dog by the fire
    shape(p, hide, 'M58 112 C50 130 48 154 56 176 H136 C144 154 142 130 134 112 C124 96 68 96 58 112Z', { bevel: 20, sheen: .35, tex: T.scales });
    p.mirror(cx, (q, s) => { shape(p, hide, 'M122 134 C140 130 150 146 146 166 L140 178 H116 C112 160 112 142 122 134Z', { bevel: 11, sheen: .35, tex: T.scales, dark: s < 0 ? 0 : .12 }); spikes(p, horn, [[122, 175, 118, 183, 6], [130, 176, 129, 184, 6], [138, 175, 141, 183, 6]], { bevel: 1.8 }); });
    p.with({ y }, () => {
      // belly plates, and the light behind them
      shape(p, plate, 'M78 104 H114 C120 128 118 152 112 172 H80 C74 152 72 128 78 104Z', { bevel: 9, tex: (a, b) => (b % 9 === 0 ? -1.6 : b % 9 === 1 ? .8 : 0) }); halo(p, 96, 142, 32, '#3fa0ff', A ? .85 : o.alt ? .4 : .55); p.glowPath(A ? '#a0e4ff' : '#3fa0ff', c => { for (let i = 0; i < 6; i++) { const w = 15 - Math.abs(i - 2) * 1.6; c.rect(96 - w, 107 + i * 9 - (107 % 9) + 1, w * 2, 1); } });
      // neck
      p.tube(A ? [[96, 114], [92, 98], [98, 84], [96, 74]] : [[96, 114], [104, 100], [98, 84], [94, 70]], 21, 15, hide, { bevel: 13, sheen: .4, tex: T.scales }); p.tube(A ? [[96, 116], [92, 98], [98, 84], [96, 76]] : [[96, 116], [103, 100], [97, 84], [93, 72]], 10.5, 8, plate, { bevel: 6, tex: (a, b) => (b % 7 === 0 ? -1.6 : b % 7 === 1 ? .8 : 0) });
      // a gas bracket, fitted by some brave man, and his glove
      strokes(p, '#a5743f', 5, [[[70, 108], [84, 118], [110, 118], [124, 106]]], { bevel: 2.6, sheen: .5 }); shape(p, '#d8a03a', 'M88 112 H104 V126 H88Z', { bevel: 3, sheen: .8 }); creases(p, '#7a4a20', 1.4, [[[91, 116], [101, 116]], [[91, 120], [101, 120]], [[91, 123], [97, 123]]]);
      // forelegs
      p.mirror(cx, (q, s) => { if (A && s < 0) return; joint(p, [126, 116], [140, 138], [130, 164], 12, 9, 7, hide, { bevel: 7, sheen: .35, tex: T.scales, dark: s < 0 ? 0 : .1 }); shape(p, hide, 'M118 176 Q118 162 130 161 Q143 162 143 176Z', { bevel: 5, sheen: .3, dark: s < 0 ? 0 : .1 }); spikes(p, horn, [[121, 173, 118, 182, 6], [130, 174, 130, 184, 6], [139, 173, 143, 182, 6]], { bevel: 1.8 }); });
      if (A) { joint(p, [66, 116], [42, 118], [34, 96], 12, 9, 7, hide, { bevel: 7, sheen: .35, tex: T.scales }); hand(p, 33, 96, 2.9, 2, hide, { splay: 1.3, len: .75, claw: horn }); }
    });
    // head
    p.with({ x: A ? 96 : 92, y: (A ? 52 : 50) + y * 1.4, rot: A ? 0 : o.alt ? .03 : -.05, sx: A ? 1.12 : 1, sy: A ? 1.08 : 1 }, () => {
      const j = A ? 24 : 0;
      p.mirror(0, () => { p.tube([[16, -18], [30, -26], [40, -40], [36, -52]], 7, 1.4, horn, { bevel: 4, tex: T.rings }); spikes(p, '#b8465a', [[24, -4, 46, -14, 11], [25, 4, 48, 2, 11], [22, 11, 40, 17, 10]], { bevel: 2.4 }); });
      if (A) { shape(p, hide, 'M-22 8 C-24 34 -14 50 0 50 C14 50 24 34 22 8Z', { bevel: 7, sheen: .4, tex: T.scales }); shape(p, plate, 'M-14 40 Q0 52 14 40 Q10 50 0 50 Q-10 50 -14 40Z', { bevel: 2 }); shape(p, '#7a1c3a', 'M-18 6 H18 C20 30 10 44 0 44 C-10 44 -20 30 -18 6Z', { bevel: 3 }); shape(p, '#160820', 'M-13 10 H13 C14 28 8 36 0 36 C-8 36 -14 28 -13 10Z', { bevel: 0 }); }
      else { shape(p, deep, 'M-20 10 C-18 26 -8 30 0 30 C8 30 18 26 20 10Z', { bevel: 5, sheen: .4, tex: T.scales }); shape(p, '#160820', 'M-19 12 Q0 26 19 12 L17 18 Q0 28 -17 18Z', { bevel: 0 }); }
      shape(p, hide, 'M-30 -8 C-32 -24 -18 -34 0 -34 C18 -34 32 -24 30 -8 C28 2 22 4 21 12 C20 ' + (A ? '16 12 16 0 16 C-12 16' : '22 12 24 0 24 C-12 24') + ' -20 22 -21 12 C-22 4 -28 2 -30 -8Z', { bevel: 15, sheen: .5, tex: T.scales });
      // brow plates, nostrils with pilot flames
      shape(p, plate, 'M0 -34 L6 -22 L3 -4 L0 4 L-3 -4 L-6 -22Z', { bevel: 3, sheen: .4 }); shape(p, deep, 'M-29 -14 L-7 -8 L-6 -3 L-27 -8Z M29 -14 L7 -8 L6 -3 L27 -8Z', { bevel: 2, sheen: .4 }); ovals(p, '#160820', [[-7, 11, 3.6, 2.6], [7, 11, 3.6, 2.6]], { bevel: 0 });
      if (!A) for (const s of [-1, 1]) flame(p, s * 7, 11.6, 4.4, 9 + (o.alt && s > 0 ? 3 : 0), o.t + s, CF);
      spikes(p, '#fff0cc', A ? [[-18, 12, -17, 27, 6], [-11, 15, -10, 25, 5], [-4, 16, -4, 23, 4.4], [4, 16, 4, 23, 4.4], [11, 15, 10, 25, 5], [18, 12, 17, 27, 6], [-14, 38, -14, 26, 5], [-6, 43, -6, 33, 4.6], [6, 43, 6, 33, 4.6], [14, 38, 14, 26, 5]] : [[-17, 15, -17, 25, 5], [-10, 19, -10, 27, 4.4], [10, 19, 10, 27, 4.4], [17, 15, 17, 25, 5], [-13, 22, -13, 15, 3.4], [13, 22, 13, 15, 3.4]], { bevel: 1.6 });
      p.mirror(0, () => { shape(p, INK, 'M8 -7 L24 -11 Q26 -3 18 -1 Q11 0 8 -7Z', { bevel: 0 }); }); for (const s of [-1, 1]) { if (o.alt) p.glowPath('#ffd24a', c => c.ellipse(s * 17, -4, 6, 1.2, -s * .2, 0, 7)); else { p.glow(s * 17, -5.4, 1, '#ffd24a', 13); p.glowPath('#ffd24a', c => c.ellipse(s * 17, -5.4, 6, 3.8, -s * .22, 0, 7)); p.glowPath('#2a0f14', c => c.ellipse(s * 17, -5.4, 1.2, 3.8, 0, 0, 7)); } }
      spikes(p, plate, [[-12, -31, -17, -43, 8], [12, -31, 17, -43, 8], [-5, -33, -7, -48, 8], [5, -33, 7, -48, 8]], { bevel: 2.4 }); 
      // the light itself
      flame(p, o.alt ? 1 : 0, -32, 13, A ? 30 : 22, o.t, CF);
      if (A) { const J = [[CF[0], 24, 80], [CF[1], 17, 72], [CF[2], 11, 62], [CF[3], 5, 50]]; halo(p, 0, 56, 46, '#3fa0ff', .7); for (const [c0, w, h] of J) p.glowPath(c0, c => { c.moveTo(-6, 18); c.bezierCurveTo(-w * .7, 34, -w * 1.3, 48, -w * .8, h - 14); c.lineTo(-w * .5, h - 20); c.lineTo(-w * .3, h); c.lineTo(0, h - 12); c.lineTo(w * .35, h + 2); c.lineTo(w * .55, h - 18); c.lineTo(w * .9, h - 10); c.bezierCurveTo(w * 1.3, 48, w * .7, 34, 6, 18); c.closePath(); }); }
    });
  }

  def('teapot', 136, 108, .84, '#8fb0f0', teapot, 3, 24);
  def('salamander', 140, 112, .93, '#7fd0c8', salamander, 7, 6);
  def('stoker', 134, 132, 1.2, '#c0a0d0', stoker, 20, 18);
  def('glasswidow', 126, 135, 1.217, '#e0b0e8', glasswidow, 21, 11);
  def('pilotlight', 194, 202, 1.33, '#c890e0', pilotlight, 17, 1);

})(typeof window !== 'undefined' ? window : globalThis);
