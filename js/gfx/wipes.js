/* Marrowdeep: the ways a picture goes dark and comes back. A wipe is a map as large as the low-res picture that says for every pixel when it goes: R is the moment
   (dark while the fade is at or past it), G to B a stretch in which it is dark as well (the eyes of the skull). The renderer and the scenes both read these maps,
   so a fade takes as long as it always did, whatever it looks like. Loads in Node. */
(function (root) {
  'use strict';
  const MD = root.MD = root.MD || {}, W = MD.Wipes = {}, { max, abs, floor, round, sqrt, atan2, PI } = Math, TAU = PI * 2, fr = v => v - floor(v), c01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16), dot = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const LO = 10, HI = 245;      // nothing is gone at the very start, everything at the very end

  /* the same number for the same place, and a smooth field made of them */
  const hash = seed => (x, y) => { let h = (x | 0) * 374761393 + (y | 0) * 668265263 + seed * 974711; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const field = h => (x, y) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = h(i, j), q = h(i + 1, j), r = h(i, j + 1), s = h(i + 1, j + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b; };

  /* outline of the skull seen from between its brows, one side, and the holes in it: x, y, radius */
  const FACE = [[0, -1], [0.52, -0.9], [0.86, -0.56], [0.98, -0.05], [0.9, 0.4], [0.64, 0.62], [0.56, 1.06], [0.3, 1.18], [0, 1.2]], HOLES = [[-0.42, 0.34, 0.24], [0.42, 0.34, 0.24], [0, 0.72, 0.1]];
  let rays = null; const ray = a => {      // 1024 directions: how far to the rim, and from where to where a hole lies
    if (!rays) rays = Array.from({ length: 1024 }, (_, k) => {
      const t = k / 1024 * TAU - PI, dx = Math.cos(t), dy = Math.sin(t), ax = abs(dx); let far = 1, a0 = 0, a1 = 0;
      for (let i = 1; i < FACE.length; i++) { const [x0, y0] = FACE[i - 1], [x1, y1] = FACE[i], ex = x1 - x0, ey = y1 - y0, d = ax * ey - dy * ex; if (abs(d) < 1e-9) continue; const u = (x0 * ey - y0 * ex) / d, v = (x0 * dy - y0 * ax) / d; if (u > 0 && v >= -1e-6 && v <= 1 + 1e-6) far = u; }
      for (const [x, y, r] of HOLES) { const m = dx * x + dy * y, q = r * r - (x * x + y * y - m * m); if (m > 0 && q > 0) { a0 = m - sqrt(q); a1 = m + sqrt(q); } }
      return [far, a0, a1];
    }); return rays[floor((a + PI) / TAU * 1024) & 1023];
  };

  /* each: (w, h, hash, field) -> (x, y) -> when, 0 first .. 1 last, y from the top. on: it goes on the same way when the picture comes back, and does not run backwards. rim: colour and width of a lit edge */
  const KINDS = W.KINDS = {
    dots: { make: () => dot },
    iris: { make: (w, h) => { const R = sqrt(w * w + h * h) / 2; return (x, y) => 1 - floor((sqrt((x - w / 2) ** 2 + (y - h / 2) ** 2) + dot(x, y) * 9) / 3) * 3 / (R + 9); } },
    skull: { rim: [0.79, 0.72, 0.58, 0.022], make: () => null },
    boards: { on: true, rim: [0.42, 0.27, 0.17, 0.035], make: (w, h, rnd) => { const n = max(6, round(w / 26)), b = w / n; return (x, y) => { const k = floor(x / b); return rnd(k, 3) * 0.42 + (y + ((k * 7) % 5)) / (h + 5) * 0.58; }; } },
    drips: { on: true, rim: [0.62, 0.07, 0.08, 0.045], make: (w, h, rnd, f) => (x, y) => { const k = floor(x / 3); return y / h * 0.5 + f(k / 5, 2) * 0.36 + rnd(k, 5) * 0.14; } },
    tiles: { make: (w, h, rnd) => (x, y) => rnd(floor(x / 13), floor(y / 13)) * 0.9 + dot(x, y) * 0.1 },
    slant: { on: true, make: (w, h) => (x, y) => { const s = floor(x / 8) * 8 + floor(y / 8) * 8; return s / (w + h) * 0.82 + dot(x, y) * 0.18; } },
    spiral: { make: (w, h) => { const R = sqrt(w * w + h * h) / 2; return (x, y) => { const X = (floor(x / 7) + 0.5) * 7 - w / 2, Y = (floor(y / 7) + 0.5) * 7 - h / 2, a = atan2(Y, X) / TAU + 0.5; return 1 - (floor(sqrt(X * X + Y * Y) / R * 2.6 - a) + 1 + a) / 3.8; }; } },
    jaws: { rim: [0.85, 0.79, 0.64, 0.05], make: (w, h) => { const b = w / max(5, round(w / 30)); return (x, y) => { const v = abs(y - h / 2) / (h / 2), t = abs(fr(x / b + (y < h / 2 ? 0 : 0.5)) - 0.5) * 2; return 1 - v * 0.74 - (1 - floor(t * 7) / 7) * 0.26; }; } },
    earth: { rim: [0.36, 0.24, 0.16, 0.05], make: (w, h, rnd, f) => (x, y) => (h - y) / h * 0.56 + f(x / 34, 4) * 0.3 + rnd(floor(x / 4), floor(y / 4)) * 0.14 },
    diamonds: { on: true, make: (w, h) => { const b = 22; return (x, y) => { const X = fr(x / b) - 0.5, Y = fr(y / b) - 0.5; return floor(x / b) * b / w * 0.6 + (abs(X) + abs(Y)) * 0.4; }; } },
    burn: { rim: [1, 0.5, 0.13, 0.06], make: (w, h, rnd, f) => (x, y) => c01((f(x / 46, y / 46) * 0.62 + f(x / 15 + 9, y / 15) * 0.28 + rnd(floor(x / 2), floor(y / 2)) * 0.1 - 0.2) / 0.6) },
    clock: { on: true, rim: [0.79, 0.72, 0.58, 0.012], make: (w, h) => (x, y) => fr(atan2(x + 0.5 - w / 2, h / 2 - y - 0.5) / TAU + 1) },
    drawers: { on: true, rim: [0.42, 0.27, 0.17, 0.03], make: (w, h, rnd) => { const n = max(5, round(h / 26)), b = h / n; return (x, y) => { const k = floor(y / b); return rnd(k, 8) * 0.25 + (k & 1 ? w - x : x) / w * 0.75; }; } }
  };
  W.names = Object.keys(KINDS);

  /* -> { kind, w, h, data: RGBA bytes with the first row at the top, rim }. back: the picture comes back, the fade runs from 1 to 0 */
  W.map = function (kind, w, h, seed, back) {
    const q = KINDS[kind] || KINDS.dots, rnd = hash(seed | 0), D = new Uint8Array(w * h * 4), flip = !!(back && q.on), mir = kind !== 'dots' && rnd(1, 1) > 0.5, put = t => LO + round(c01(t) * (HI - LO));
    if (kind === 'skull') {
      const cx = w / 2, cy = h * 0.46, reach = (x, y) => { const r = ray(atan2(y, x)); return sqrt(x * x + y * y) / (r[1] || r[0]); }; let S = 1; for (let x = 0; x <= w; x++) S = max(S, reach(x - cx, -cy), reach(x - cx, h - cy)); for (let y = 0; y <= h; y++) S = max(S, reach(-cx, y - cy), reach(w - cx, y - cy));      // so large that the whole picture lies on its brow
      S *= 1.03; const at = s => 1 - Math.pow(c01(s / S), 0.45);
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const X = x + 0.5 - cx, Y = y + 0.5 - cy, d = sqrt(X * X + Y * Y), r = ray(atan2(Y, X)); D[i] = put(at(d / r[0])); if (r[1]) { D[i + 1] = max(1, round(at(d / r[1]) * 255)); D[i + 2] = round(at(d / r[2]) * 255); } }
    } else { const f = q.make(w, h, rnd, field(rnd)); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const t = f(mir ? w - 1 - x : x, y); D[i] = put(flip ? 1 - t : t); } }
    return { kind, w, h, data: D, rim: q.rim || null };
  };

  /* any of them, each once before one comes again, and never the same twice running */
  let bag = [], was = '';
  W.pick = function () {
    if (!bag.length) { bag = W.names.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[bag.length - 1] === was) bag.unshift(bag.pop()); }
    return was = W.only || bag.pop();      // W.only: for the tests
  };
  W.next = (w, h, back) => W.map(W.pick(), w, h, floor(Math.random() * 1e6), back);
  /* f 0 clear .. 1 dark: is this pixel gone, 2 in the lit edge, 0 there. i is its place in data */
  W.at = (m, i, f) => { const v = f * 255, D = m.data; if (v <= 0) return 0; if (v >= D[i] || v >= D[i + 1] && v < D[i + 2]) return 1; return m.rim && D[i] < v + m.rim[3] * 255 ? 2 : 0; };
  if (typeof module !== 'undefined' && module.exports) module.exports = W;
})(typeof window !== 'undefined' ? window : globalThis);
