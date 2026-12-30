/* Marrowdeep sprite kit: draws chunky, shaded pixel-art sprites from simple shapes.
   Each part is a shape + base colour. The kit rounds it (distance-field bevel), lights it from the upper left with a
   hue-shifted 6-step ramp and ordered dithering, gives it a dark inner edge, and finally outlines the whole silhouette.
   Emissive pixels (eyes, flames, runes) go to a second canvas the renderer leaves unlit. */
(function (root) {
  'use strict';
  const MD = root.MD;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  /* near: the canvas stays in main memory, for pictures that are painted pixel by pixel and read back. Whoever asks for its context later gets this same one.
     Leave it out where see-through colours are laid over each other: the graphics card rounds those a little differently */
  const cv = (w, h, near) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (near) c.getContext('2d', { willReadFrequently: true }); return c; };
  const hex = c => { if (Array.isArray(c)) return c; const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, t) => { a = hex(a); b = hex(b); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t); };
  const css = c => 'rgb(' + hex(c).map(v => Math.round(v)).join(',') + ')';
  const SHADOW = [26, 14, 38], LIGHT = [255, 236, 196];
  const ramps = new Map();
  /* 6 tones, dark to light: shadows drift to violet, lights to warm bone */
  function ramp(color, sheen) {
    const key = String(color) + '|' + (sheen || 0); let r = ramps.get(key); if (r) return r;
    const c = hex(color);
    r = [mix(c, SHADOW, 0.78), mix(c, SHADOW, 0.55), mix(c, SHADOW, 0.28), c, mix(c, LIGHT, 0.22 + (sheen || 0) * 0.2), mix(c, LIGHT, 0.45 + (sheen || 0) * 0.4)];
    ramps.set(key, r); return r;
  }

  /* remembers how far the path being drawn reaches, so that only that corner of the canvas has to be read back. Arcs count as whole
     circles, curves by their control points. Anything it cannot follow sets lost, and then the whole canvas is read */
  function track(m) {
    const b = { x0: 0, y0: 0, x1: 0, y1: 0, g: 0, lost: false, reset() { b.x0 = b.y0 = 1e9; b.x1 = b.y1 = -1e9; b.g = 0; b.lost = false; } };
    const at = (x, y) => { if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; if (!isFinite(x + y)) b.lost = true; };
    const own = (k, f) => { const real = m[k]; if (real) m[k] = function () { f.apply(null, arguments); return real.apply(m, arguments); }; };
    own('moveTo', at); own('lineTo', at); own('quadraticCurveTo', (a, c, x, y) => { at(a, c); at(x, y); }); own('bezierCurveTo', (a, c, d, e, x, y) => { at(a, c); at(d, e); at(x, y); });
    own('rect', (x, y, w, h) => { at(x, y); at(x + w, y + h); }); own('arc', (x, y, r) => { at(x - r, y - r); at(x + r, y + r); }); own('ellipse', (x, y, rx, ry) => { const r = Math.max(rx, ry); at(x - r, y - r); at(x + r, y + r); });
    own('stroke', p => { if (p) b.lost = true; b.g = Math.max(b.g, m.lineWidth * (m.lineJoin === 'miter' ? m.miterLimit : 1)); }); own('fill', p => { if (p && typeof p === 'object') b.lost = true; });
    for (const k of ['arcTo', 'roundRect', 'translate', 'rotate', 'scale', 'transform', 'setTransform', 'resetTransform', 'fillRect', 'strokeRect', 'clearRect', 'fillText', 'strokeText', 'drawImage', 'putImageData', 'restore']) own(k, () => { b.lost = true; });
    return b;
  }

  function Painter(w, h) {
    this.w = w; this.h = h;
    this.data = new Float32Array(w * h * 4);     // rgb + coverage
    this.glowC = cv(w, h); this.g = this.glowC.getContext('2d', { willReadFrequently: true });
    this.maskC = cv(w, h); this.m = this.maskC.getContext('2d', { willReadFrequently: true });
    this.dist = new Float32Array(w * h); this.ht = new Float32Array(w * h); this.mask = new Uint8Array(w * h);   // scratch, zeroed after each part
    this.stack = []; this.box = track(this.m); this.probe = null;
    this.tf = [1, 0, 0, 1, 0, 0];
  }
  const P = Painter.prototype;
  /* transforms apply to following shapes: p.with({x,y,rot,sx,sy,ox,oy}, () => {...}) ; ox,oy = pivot */
  P.with = function (t, fn) {
    const save = this.tf, m = new DOMMatrix(save);
    const ox = t.ox || 0, oy = t.oy || 0;
    m.translateSelf((t.x || 0) + ox, (t.y || 0) + oy); if (t.rot) m.rotateSelf(t.rot * 180 / Math.PI);
    m.scaleSelf(t.sx == null ? 1 : t.sx, t.sy == null ? 1 : t.sy); m.translateSelf(-ox, -oy);
    this.tf = [m.a, m.b, m.c, m.d, m.e, m.f]; fn(this); this.tf = save;
  };
  P.flipX = function (cx, fn) { this.with({ sx: -1, ox: cx }, fn); };
  /* mirror: draws fn once as is and once flipped around x = cx */
  P.mirror = function (cx, fn) { fn(this, 1); this.flipX(cx, () => fn(this, -1)); };

  /* the corner [x0, y0, x1, y1) of the canvas the part just drawn can have touched, or null for none of it */
  P.reach = function (path) {
    const { w, h, tf: T, box: B } = this; let x0 = 0, y0 = 0, x1 = w, y1 = h;
    if (path instanceof Path2D) {      // these do not tell: draw it an eighth as large, a little fat, and look there
      const pw = Math.ceil(w / 8) + 1, ph = Math.ceil(h / 8) + 1, q = this.probe || (this.probe = cv(pw, ph, true).getContext('2d')); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, pw, ph);
      q.setTransform(T[0] / 8, T[1] / 8, T[2] / 8, T[3] / 8, T[4] / 8, T[5] / 8); q.fillStyle = q.strokeStyle = '#fff'; q.lineWidth = 6; q.fill(path); q.stroke(path);
      const d = q.getImageData(0, 0, pw, ph).data; x0 = pw; y0 = ph; x1 = y1 = -1; for (let y = 0, k = 3; y < ph; y++) for (let x = 0; x < pw; x++, k += 4) if (d[k]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
      if (x1 < 0) return null; x0 = x0 * 8 - 2; y0 = y0 * 8 - 2; x1 = x1 * 8 + 10; y1 = y1 * 8 + 10;
    } else if (!B.lost) {
      if (B.x1 < B.x0) return null; const g = B.g, X = [B.x0 - g, B.x1 + g], Y = [B.y0 - g, B.y1 + g]; x0 = y0 = 1e9; x1 = y1 = -1e9;
      for (const x of X) for (const y of Y) { const u = T[0] * x + T[2] * y + T[4], v = T[1] * x + T[3] * y + T[5]; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; } x0 -= 2; y0 -= 2; x1 += 2; y1 += 2;
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(w, Math.ceil(x1)); y1 = Math.min(h, Math.ceil(y1)); return x1 > x0 && y1 > y0 ? [x0, y0, x1, y1] : null;
  };

  /* core: fill path (function(ctx) or Path2D) with a shaded base colour
     opts: bevel (px of rounding, default 5; 0 = flat), sheen 0..1 (metal/wet), dark/light shift (-1..1), edge (false = no inner edge),
           tex: (x,y)=>-1..1 noise added to light, clip: only draw over pixels already covered, dither (default 1), alpha 0..1 */
  P.part = function (color, path, o) {
    o = o || {}; const { w, h, m } = this;
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, w, h); m.setTransform(...this.tf);
    m.fillStyle = m.strokeStyle = '#fff'; m.lineCap = m.lineJoin = 'round'; this.box.reset();
    if (path instanceof Path2D) m.fill(path); else { m.beginPath(); const r = path(m); if (r !== 'stroked') m.fill(); }
    const at = this.reach(path); if (!at) return this;
    const [bx, by, ex, ey] = at, a = m.getImageData(bx, by, ex - bx, ey - by).data, mask = this.mask;
    let x0 = w, x1 = -1, y0 = h, y1 = -1;      // work only inside the bounding box of the part
    for (let y = by, q = 3; y < ey; y++) for (let x = bx, i = y * w + bx; x < ex; x++, i++, q += 4) if (a[q] > 127 && (!o.clip || this.data[i * 4 + 3])) { mask[i] = 1; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
    if (x1 < 0) return this;
    const bev = o.bevel == null ? 5 : o.bevel, dist = this.dist, BIG = 999;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (!mask[i]) continue; const l = x ? dist[i - 1] : BIG, u = y ? dist[i - w] : BIG, ul = x && y ? dist[i - w - 1] : BIG, ur = y && x < w - 1 ? dist[i - w + 1] : BIG; dist[i] = Math.min(l + 1, u + 1, ul + 1.4, ur + 1.4, BIG); }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) { const i = y * w + x; if (!mask[i]) continue; const r = x < w - 1 ? dist[i + 1] : BIG, d = y < h - 1 ? dist[i + w] : BIG, dl = y < h - 1 && x ? dist[i + w - 1] : BIG, dr = y < h - 1 && x < w - 1 ? dist[i + w + 1] : BIG; dist[i] = Math.min(dist[i], r + 1, d + 1, dl + 1.4, dr + 1.4); }
    const H = i => { const d = Math.min(dist[i], bev) / bev; return Math.sqrt(Math.max(0, 1 - (1 - d) * (1 - d))) * bev; };
    const ht = this.ht; if (bev) for (let y = y0; y <= y1; y++) for (let x = x0, i = y * w + x0; x <= x1; x++, i++) if (mask[i]) ht[i] = H(i);
    const rp = ramp(color, o.sheen), D = this.data, shift = (o.light || 0) - (o.dark || 0), dith = o.dither == null ? 1 : o.dither, al = o.alpha == null ? 1 : o.alpha;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * w + x; if (!mask[i]) continue;
      let lum = 0.55;
      if (bev) {
        const hx = (x < w - 1 ? ht[i + 1] : 0) - (x ? ht[i - 1] : 0), hy = (y < h - 1 ? ht[i + w] : 0) - (y ? ht[i - w] : 0);
        const nx = -hx * 0.5, ny = -hy * 0.5, il = 1 / Math.sqrt(nx * nx + ny * ny + 1);
        lum = 0.5 + ((nx * -0.5 + ny * -0.72) * il) * 0.62 + (il - 0.6) * 0.22;
        if (o.sheen) { const sp = Math.max(0, (nx * -0.42 + ny * -0.6 + 0.68) * il); lum += Math.pow(sp, 9) * o.sheen * 0.9; }
      }
      lum += shift * 0.4; if (o.tex) lum += o.tex(x, y) * 0.22;
      let q = lum * 5 + BAYER[(y & 3) * 4 + (x & 3)] * 0.75 * dith; q = q < 0 ? 0 : q > 5 ? 5 : Math.round(q);
      if (o.edge !== false && dist[i] <= 1 && bev) q = Math.max(0, Math.min(q, q > 3 ? 3 : 1));
      const c = rp[q], k = i * 4;
      if (al < 1 && D[k + 3]) { D[k] += (c[0] - D[k]) * al; D[k + 1] += (c[1] - D[k + 1]) * al; D[k + 2] += (c[2] - D[k + 2]) * al; }
      else { D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = 1; }
    }
    // a solid part hides glow beneath it
    if (al === 1 && this.lit) {
      const bw = x1 - x0 + 1, gd = this.g.getImageData(x0, y0, bw, y1 - y0 + 1); let ch = 0;
      for (let y = y0, k = 3; y <= y1; y++) for (let x = x0; x <= x1; x++, k += 4) if (mask[y * w + x] && gd.data[k]) { gd.data[k] = 0; ch = 1; }
      if (ch) this.g.putImageData(gd, x0, y0);
    }
    for (let y = y0; y <= y1; y++) { const p = y * w; mask.fill(0, p + x0, p + x1 + 1); dist.fill(0, p + x0, p + x1 + 1); ht.fill(0, p + x0, p + x1 + 1); }
    return this;
  };
  P.ellipse = function (x, y, rx, ry, color, o) { return this.part(color, c => c.ellipse(x, y, rx, ry, (o && o.rot) || 0, 0, 7), o); };
  P.poly = function (pts, color, o) { return this.part(color, c => { pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }, o); };
  /* smooth closed blob through points (Catmull-Rom) */
  P.blob = function (pts, color, o) {
    return this.part(color, c => { const n = pts.length; c.moveTo(pts[0][0], pts[0][1]); for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], d = pts[(i + 1) % n], e = pts[(i + 2) % n]; c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); } c.closePath(); }, o);
  };
  /* tapered capsule from (x1,y1,r1) to (x2,y2,r2) */
  P.limb = function (x1, y1, x2, y2, r1, r2, color, o) {
    if (r2 == null) r2 = r1;
    return this.part(color, c => { const a = Math.atan2(y2 - y1, x2 - x1); c.arc(x1, y1, r1, a + Math.PI / 2, a - Math.PI / 2); c.arc(x2, y2, r2, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); }, o);
  };
  /* tapered tube through points: tentacles, tails, horns, ribs. r1 at start, r2 at end */
  P.tube = function (pts, r1, r2, color, o) {
    return this.part(color, c => {
      const n = pts.length, at = t => { const f = t * (n - 1), i = Math.min(n - 2, Math.floor(f)), u = f - i, a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(n - 1, i + 2)]; const q = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u * u * u); return [q(0), q(1)]; };
      const st = n * 10; for (let i = 0; i <= st; i++) { const t = i / st, p = at(t), r = Math.max(0.5, r1 + (r2 - r1) * t); c.moveTo(p[0] + r, p[1]); c.arc(p[0], p[1], r, 0, 7); }
    }, o);
  };
  P.rect = function (x, y, w, h, color, o) { return this.part(color, c => c.rect(x, y, w, h), o); };
  /* flat unshaded detail line/pixels on the lit layer */
  P.line = function (pts, width, color, o) { return this.part(color, c => { c.lineWidth = width; pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); return 'stroked'; }, Object.assign({ bevel: 0, edge: false, dither: 0 }, o)); };
  P.px = function (x, y, color, w, h) { return this.part(color, c => c.rect(Math.round(x), Math.round(y), w || 1, h || 1), { bevel: 0, edge: false, dither: 0 }); };
  /* emissive: hard bright core + optional soft halo. Not lit by the dungeon. */
  P.glow = function (x, y, r, color, halo) {
    const g = this.g; this.lit = true; g.save(); g.setTransform(...this.tf);
    if (halo) { const gr = g.createRadialGradient(x, y, 0, x, y, halo); const c = hex(color); gr.addColorStop(0, 'rgba(' + c + ',.55)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, halo, 0, 7); g.fill(); }
    g.fillStyle = css(color); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.fillStyle = css(mix(color, [255, 255, 255], 0.65)); g.beginPath(); g.arc(x, y, r * 0.5, 0, 7); g.fill(); g.restore(); return this;
  };
  P.glowPath = function (color, path) { const g = this.g; this.lit = true; g.save(); g.setTransform(...this.tf); g.fillStyle = g.strokeStyle = css(color); g.lineCap = g.lineJoin = 'round'; g.beginPath(); const r = path(g); if (r !== 'stroked') g.fill(); g.restore(); return this; };

  const K = MD.SpriteKit = {
    cv, hex, mix, css, ramp,
    noise: seed => { const r = MD.rng(seed), t = Float32Array.from({ length: 4096 }, () => r() * 2 - 1); return (x, y) => t[((y & 63) * 64 + (x & 63))]; },
    /* K.draw(w, h, p => {...}, {outline:'#120a14'|false}) -> {w,h,color:canvas,glow:canvas} */
    draw(w, h, fn, o) {
      o = o || {}; const p = new Painter(w, h); fn(p);
      const c = cv(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), D = p.data, ol = o.outline === false ? null : hex(o.outline || '#140b16');
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const n = j * w + i, k = n * 4;
        if (D[k + 3]) { im.data[k] = D[k]; im.data[k + 1] = D[k + 1]; im.data[k + 2] = D[k + 2]; im.data[k + 3] = 255; }
        else if (ol && ((i && D[k - 1]) || (i < w - 1 && D[k + 7]) || (j && D[k - w * 4 + 3]) || (j < h - 1 && D[k + w * 4 + 3]))) { im.data[k] = ol[0]; im.data[k + 1] = ol[1]; im.data[k + 2] = ol[2]; im.data[k + 3] = 255; }
      }
      x.putImageData(im, 0, 0); return { w, h, color: c, glow: p.glowC };
    },
    /* flatten lit + glow for UI use */
    flat(s) { const c = cv(s.w, s.h), x = c.getContext('2d'); x.drawImage(s.color, 0, 0); x.drawImage(s.glow, 0, 0); return c; }
  };

  /* sprite registry. MD.Sprites.def('bonerat', {w,h,scale,frames:{idle0:p=>{},idle1:p=>{},attack:p=>{}}})
     scale = world height in tiles of the full canvas (a wall is 1.0 tall... see DESIGN.md); feet stand on the bottom row. */
  const defs = {}, cache = {};
  MD.Sprites = {
    def(id, d) { defs[id] = d; }, has: id => !!defs[id], ids: () => Object.keys(defs), info: id => defs[id],
    get(id, frame) {
      const d = defs[id]; if (!d) return null; frame = d.frames[frame] ? frame : 'idle0'; const k = id + '/' + frame;
      return cache[k] || (cache[k] = K.draw(d.w, d.h, d.frames[frame], d));
    },
    url(id, frame) { const k = 'u' + id + '/' + frame; if (!cache[k]) { const s = this.get(id, frame || 'idle0'); if (!s) return ''; cache[k] = K.flat(s).toDataURL(); } return cache[k]; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
