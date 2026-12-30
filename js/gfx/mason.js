/* Marrowdeep textures: tools for the trim sheet and the posts, which an area paints itself in band(t, p) and column(t, p). Used by areas 15 to 29.
   A trim sheet is four strips of 16 rows: plinth, cornice, stair tread, curb. The cornice is squeezed to half its height on the wall, so what should look
   round there is drawn twice as tall as wide. A post is 7 px wide from the front and 13 from the side, and its edges lie on x = 0: a pattern that repeats
   every 8 px shows whole. Light 0.04 is a clean tone, half way to the next one is a checkerboard. */
(function (root) {
  'use strict';
  const MD = root.MD, kit = MD.Textures && MD.Textures.kit; if (!kit) return;
  const { noise, fbm, hash, inter, wrapX, daub } = kit, N = 64, PI = Math.PI;
  /* [height, light] of row v of n, k = how far down */
  const SHAPE = {
    flat: (k, v, n) => [0.6, v === 0 ? 0.2 : v === n - 1 ? -0.16 : 0.04],
    round: k => [0.5 + Math.sin(k * PI) * 0.34, 0.22 - k * 0.4],
    cove: k => [0.74 - Math.sin(k * PI) * 0.36, -0.2 + k * 0.26],
    gap: () => [0.14, -0.4]
  };
  const strip = (b, f) => inter(wrapX(f), (x, y) => Math.max(b * 16 - y, y - b * 16 - 16));
  const M = kit.mason = {
    wood: (t, k) => (x, y) => noise(x, y, 5, t.seed + (k || 0), 32) * 0.13 + noise(x, y, 14, t.seed + 7 + (k || 0), 64) * 0.07,
    stone: (t, k) => (x, y) => fbm(x, y, 7, t.seed + (k || 0), 3) * 0.15,
    metal: t => (x, y) => noise(x, y, 12, t.seed + 3) * 0.05,
    /* mouldings from row y0 down: [rows, colour, shape, more light, gloss] */
    courses(t, y0, list, grain) {
      let y = y0; for (const [n, c, shape, l, s] of list) { const m = t.mat(c), f = SHAPE[shape || 'flat'], g = shape === 'gap' ? 0.4 : 1; for (let v = 0; v < n; v++, y++) { const [h, q] = f((v + 0.5) / n, v, n); for (let x = 0; x < N; x++) { const i = y * N + x; t.M[i] = m; t.H[i] = h; t.L[i] = q + (l || 0) + (grain ? grain(x, y) * g : 0); t.S[i] = s || 0; t.E[i] = 0; } } }
    },
    /* upright seams: n rows from y0, at the places given */
    joints(t, y0, n, at) { for (const X of at) for (let y = y0; y < y0 + n; y++) { const i = y * N + (X & 63), j = y * N + (X + 1 & 63); t.H[i] = 0.2; t.L[i] = -0.36; t.L[j] += 0.1; } },
    /* a shape on strip b, cut off at its edges and carried round the end of the sheet */
    lay(t, b, f, o) { t.stamp(strip(b, f), o); },
    wash(t, b, f, c, l, o) { daub(t, strip(b, f), c, l, o); },
    /* the two strips for stairs: a worn edge over the front of the step, and the curb */
    steps(t, c, edge, grain, at) { M.courses(t, 32, [[3, edge, 'round'], [1, c, 'gap'], [12, c, 'flat', -0.02]], grain); M.courses(t, 48, [[16, c, 'round', 0.02]], grain); if (at) { M.joints(t, 32, 16, at); M.joints(t, 48, 16, at.map(x => x + 11)); } },
    /* what of a post is seen: a door shows columns 57 to 63 and 0 to 6, from the front one of them, from the side both, and a passage shows 28 to 34. The place 0 to 6 on such a face */
    face: x => (x < 28 ? x : x < 46 ? x - 28 : x - 43) % 7,
    /* every pixel of a post: fn(x, y, u, v) with u the place in its strand of 8 and v the row above the foot gives [colour, light, height, gloss, glow] */
    shaft(t, fn) { t.each((x, y, i) => { const q = fn(x, y, x & 7, 63 - y); t.M[i] = t.mat(q[0]); t.L[i] = q[1]; t.H[i] = q[2] == null ? 0.6 : q[2]; t.S[i] = q[3] || 0; t.E[i] = q[4] || 0; }); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
