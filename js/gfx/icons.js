/* Marrowdeep icons.
   Part 1: 20x20 interface glyphs for every id in MD.ICONS. Shapes are plain inside/outside tests rasterised to three tones.
           Every part is lit from the upper left and cuts a one pixel gap around itself, so all glyphs share weight and light.
   Part 2: weapon and armour shapes by type and tier, drawn through MD.SpriteKit. MD.WeaponArt is shared with the
           first-person view-models in props.js, so the thing in your hand is the thing in your pack. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit;
  const N = 20, RAD = Math.PI / 180;

  /* ---------- shape tests: each returns (x,y) => inside? ---------- */
  const E = (cx, cy, rx, ry, deg) => { ry = ry == null ? rx : ry; const c = Math.cos((deg || 0) * RAD), s = Math.sin((deg || 0) * RAD); return (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry; return u * u + v * v <= 1; }; };
  const Y = (...p) => (x, y) => { let a = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) a = !a; return a; };
  const R = (x0, y0, w, h) => (x, y) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + h;
  /* tapered stroke; w1, w2 are full widths */
  const L = (x1, y1, x2, y2, w1, w2) => { w2 = w2 == null ? w1 : w2; const dx = x2 - x1, dy = y2 - y1, q = dx * dx + dy * dy || 1; return (x, y) => { const t = MD.clamp(((x - x1) * dx + (y - y1) * dy) / q, 0, 1), r = (w1 + (w2 - w1) * t) / 2; return Math.hypot(x - x1 - dx * t, y - y1 - dy * t) <= r; }; };
  /* arc stroke of radius r, width w, from a0 to a1 degrees clockwise from the right */
  const A = (cx, cy, r, w, a0, a1) => (x, y) => { const d = Math.hypot(x - cx, y - cy); if (Math.abs(d - r) > w / 2) return false; if (a0 == null) return true; let a = Math.atan2(y - cy, x - cx) / RAD; while (a < a0) a += 360; return a <= a1; };
  const U = (...f) => (x, y) => f.some(g => g(x, y));
  const sub = (a, ...b) => (x, y) => a(x, y) && !b.some(g => g(x, y));
  const and = (a, b) => (x, y) => a(x, y) && b(x, y);
  const mir = f => (x, y) => f(x, y) || f(N - x, y);
  /* smooth stroke through points */
  const C = (pts, w1, w2) => {
    w2 = w2 == null ? w1 : w2; const n = pts.length, dots = [];
    for (let i = 0; i < n - 1; i++) for (let k = 0; k <= 12; k++) {
      const u = k / 12, a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(n - 1, i + 2)];
      const q = m => 0.5 * (2 * b[m] + (d[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * u * u + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * u * u * u);
      dots.push([q(0), q(1), (w1 + (w2 - w1) * (i + u) / (n - 1)) / 2]);
    }
    return (x, y) => dots.some(d => (x - d[0]) * (x - d[0]) + (y - d[1]) * (y - d[1]) <= d[2] * d[2]);
  };
  /* polygon in a local frame: origin, direction in degrees, then pairs (along, across) */
  const T = (ox, oy, deg, ...p) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), o = []; for (let i = 0; i < p.length; i += 2) o.push(ox + p[i] * c - p[i + 1] * s, oy + p[i] * s + p[i + 1] * c); return Y(...o); };

  /* ---------- glyph canvas ---------- */
  function Glyph() { this.t = new Uint8Array(N * N); }
  Glyph.prototype = {
    get(x, y) { return x < 0 || y < 0 || x >= N || y >= N ? 0 : this.t[y * N + x]; },
    mask(f) { const m = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (f(x + 0.5, y + 0.5)) m[y * N + x] = 1; return m; },
    /* lit part with a gap cut around it (gap=false keeps neighbours touching) */
    add(f, gap) {
      const m = this.mask(f), at = (x, y) => x >= 0 && y >= 0 && x < N && y < N && m[y * N + x];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!m[i]) { if (gap !== false && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.t[i] = 0; continue; }
        const lit = !at(x - 1, y) || !at(x, y - 1), dim = !at(x + 1, y) || !at(x, y + 1);
        this.t[i] = lit && !dim ? 3 : dim && !lit ? 1 : 2;
      }
      return this;
    },
    /* flat tone, only repaints; tone 0 cuts a hole */
    fill(f, tone) { const m = this.mask(f); for (let i = 0; i < m.length; i++) if (m[i]) this.t[i] = tone; return this; },
    cut(f) { return this.fill(f, 0); },
    px(tone, ...p) { for (let i = 0; i < p.length; i += 2) if (p[i] >= 0 && p[i] < N && p[i + 1] >= 0 && p[i + 1] < N) this.t[p[i + 1] * N + p[i]] = tone; return this; },
    /* pixel map: '#' auto-lit, 1-3 explicit tones, '.' empty. Rows of 10 are mirrored around
       the middle; with x0 the map is stamped there as is. */
    map(rows, y0, x0) {
      y0 = y0 || 0; const at = (x, y) => { const r = rows[y - y0]; if (!r) return '.'; const c = x0 != null ? r[x - x0] : r.length <= N / 2 && x >= N / 2 ? r[N - 1 - x] : r[x]; return c || '.'; };
      this.add((x, y) => at(Math.floor(x), Math.floor(y)) !== '.', x0 != null);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = at(x, y); if (c >= '1' && c <= '3') this.t[y * N + x] = +c; }
      return this;
    }
  };

  const G = {
    /* arms */
    sword: g => g.add(L(6, 14, 3, 17, 2)).add(E(2.7, 17.3, 1.7)).add(Y(19.4, 0.6, 18.6, 5, 9.5, 14, 6, 10.5, 15, 1.4)).add(L(4, 9.6, 10.4, 16, 2.4)),
    axe: g => g.add(L(7.4, 18.8, 13.2, 1.8, 2.6)).add(U(T(11.8, 6.6, -73, 2.2, -1.2, 2.6, -4, 6, -7.4, 3.6, -9.6, 0, -10.6, -3.6, -9.6, -6, -7.4, -2.6, -4, -2.2, -1.2), T(11.8, 6.6, -73, 2, 1, 2.8, 4.8, -2.8, 4.8, -2, 1))),
    mace: g => { g.add(L(2.8, 17.2, 10, 10, 2.4)); const s = []; for (let a = 0; a < 360; a += 45) s.push(T(13, 7, a, 3, -1.9, 6.6, -0.5, 6.6, 0.5, 3, 1.9)); g.add(U(E(13, 7, 4.3), ...s)).fill(E(14, 8, 3), 2).px(3, 11, 5, 12, 5, 11, 6).px(1, 14, 9, 15, 8, 15, 9); },
    dagger: g => g.add(L(7, 13, 3.4, 16.6, 2.4)).add(E(3.2, 16.8, 1.7)).add(Y(17, 3, 16.6, 7.4, 11.4, 13, 7, 8.6, 12.6, 3.4)).add(L(5, 9, 11, 15, 2.4)),
    spear: g => g.add(L(2, 18, 10, 10, 2.6)).add(T(11.2, 8.8, -45, 0, -1.6, 3.4, -3.4, 11.4, 0, 3.4, 3.4, 0, 1.6)).add(L(8, 7.6, 12.4, 12, 2)),
    staff: g => g.add(L(3, 18.4, 9.6, 9, 2.2)).add(C([[9.8, 8.8], [8, 4.4], [12, 1.8], [17, 3.4], [18, 8], [14.6, 11]], 2.2, 1.6), false).add(E(13.2, 6.6, 2.3)),
    spade: g => g.add(L(4, 16, 12, 8, 2)).add(L(1.8, 14.4, 5.6, 18.2, 2.4)).add(T(9.4, 10.6, -45, 0, -4, 7, -4, 10.6, -2, 11.8, 0, 10.6, 2, 7, 4, 0, 4)).fill(L(11.4, 8.6, 14, 6, 1), 1),
    shield: g => g.add(U(Y(2, 2.6, 10, 1, 18, 2.6, 18, 10, 15.6, 14.6, 10, 19, 4.4, 14.6, 2, 10))).cut(Y(4, 4.4, 10, 3, 16, 4.4, 16, 10, 14, 13.6, 10, 16.8, 6, 13.6, 4, 10)).add(U(R(9, 4, 2, 12), R(5, 7, 10, 2)), false),
    helm: g => g.map(['..........', '......####', '....######', '...#######', '..########', '..########', '..########', '..########', '.#########', '.####....#', '.###.....#', '.#####..##', '.#######.#', '.#######.#', '.#####.#.#', '..######.#', '..####.#.#', '...#####.#', '.....###.#', '..........']),
    chest: g => g.map(['..........', '......##..', '....####..', '..#######.', '.########.', '.#########', '.##.######', '.##.######', '.##.#####1', '.##.######', '.##.######', '.##.#####1', '.##.######', '.##.######', '.##.#####1', '....######', '....######', '...#######', '..........']),
    gloves: g => g.map(['....................', '......##.##.........', '.....###.###.##.....', '..##.###.###.###....', '..##.###.###.###....', '..##.###.###.###....', '..##.###.###.###....', '..##.###.###.###.##.', '..###############.##', '..##################', '..#################.', '..################..', '..###############...', '...#############....', '....###########.....', '....................', '...############.....', '...############.....', '...############.....', '....................']),
    boots: g => g.add(Y(4, 1.6, 12, 1.6, 11.4, 9, 13, 12, 18.4, 13.6, 18.8, 17, 4, 17)).cut(R(3, 4.2, 10, 1)).add(R(3, 16.6, 16, 2)).px(1, 9, 11, 10, 10),
    belt: g => g.add(R(0.6, 6, 19, 8)).px(1, 2, 9, 17, 9, 15, 9).add(sub(R(5, 4, 9, 12), R(7, 6, 5, 8))).add(R(9, 9, 6, 2)),
    amulet: g => g.add(A(10, 1.6, 8, 2.6, 0, 180)).add(E(10, 14, 5.2)).cut(A(10, 14, 3.2, 1)).fill(E(10, 14, 2), 3),
    ring: g => g.add(A(10, 12.6, 5.4, 2.6)).add(Y(6.6, 1.4, 13.4, 1.4, 15.4, 4, 10, 9, 4.6, 4)).fill(Y(8, 3.8, 12, 3.8, 10, 7), 3),
    /* body */
    heart: g => g.add(U(E(6, 6.8, 4.6), E(14, 6.8, 4.6), Y(1.9, 9, 5, 7, 15, 7, 18.1, 9, 10, 18.4))).px(3, 5, 5, 4, 6, 5, 6, 6, 5),
    blood: g => g.add(U(E(10, 12.4, 5.8), Y(10, 0.8, 15.2, 10, 4.8, 10))).px(3, 7, 11, 7, 12, 7, 13, 8, 14, 8, 10),
    bone: g => g.add(U(L(6, 14, 14, 6, 4), E(3.6, 13.4, 2.4), E(6.6, 16.4, 2.4), E(13.4, 3.6, 2.4), E(16.4, 6.6, 2.4))),
    skull: g => g.map(['..........', '.....#####', '...#######', '..########', '.#########', '.#########', '.#########', '.#########', '.##...####', '.#.....###', '.#.....###', '.#.....##.', '.##...##..', '..######..', '...#######', '....######', '....##.#.#', '....##.#.#', '.....#.#.#', '..........']),
    skulls: g => { const s = ['.######.', '########', '########', '#..##..#', '#..##..#', '###..###', '.######.', '.#.##.#.']; g.map(s, 1, 6).map(s, 11, 1).map(s, 11, 11); },
    marrow: g => g.add(U(E(10, 12.2, 7), Y(10, 0.2, 16.4, 9.6, 3.6, 9.6))).cut(U(L(8, 14, 12, 10, 1.9), E(6.6, 13.6, 1.3), E(8.4, 15.4, 1.3), E(11.6, 8.6, 1.3), E(13.4, 10.4, 1.3))).px(3, 7, 8, 6, 9, 5, 10),
    coin: g => g.add(E(10, 10, 8.2)).cut(A(10, 10, 6, 1)).add(U(E(10, 9, 2.8, 2.6), R(8.5, 10, 3, 3.4)), false).px(0, 8, 9, 11, 9),
    coins: g => { for (let i = 0; i < 5; i++) g.add(L(2.6 + (i & 1) * 0.8, 17.4 - i * 3, 9 + (i & 1) * 0.8, 17.4 - i * 3, 2.4)); g.add(E(14, 13.4, 5.2)).cut(A(14, 13.4, 3.3, 0.9)).fill(R(13, 12, 2, 3), 3); },
    gem: g => { g.add(Y(5, 2.6, 15, 2.6, 19, 7.4, 10, 18.6, 1, 7.4)); g.cut(R(2, 7, 16, 1)); g.fill(Y(6.6, 8, 10, 8, 10, 17), 3); g.fill(Y(10, 8, 13.4, 8, 10, 17), 2); g.fill(Y(13.4, 8, 17.6, 8, 10.6, 17), 1); g.px(3, 7, 4, 8, 4, 9, 4, 6, 5, 7, 5); },
    dust: g => g.add(Y(1.4, 18, 5, 14, 8, 11.6, 11.6, 11.4, 15, 14.4, 18.6, 18)).px(1, 7, 15, 10, 13, 12, 16, 14, 16, 5, 16).px(3, 9, 14, 7, 13).fill(R(9, 7, 2, 2), 3).fill(R(5, 9, 1, 1), 2).fill(R(13, 8, 1, 1), 2).fill(R(12, 3, 2, 2), 2).fill(R(6, 4, 1, 1), 3).fill(R(16, 10, 1, 1), 3).fill(R(3, 12, 1, 1), 2).fill(R(9, 1, 1, 1), 2),
    sigil: g => g.add(A(10, 10, 8, 2)).add(mir(L(10, 4.6, 5.6, 13, 1.8))).add(L(10, 5, 10, 16, 1.8), false).add(R(6, 12, 8, 2), false),
    /* elements */
    flame: g => g.add(C([[9, 14], [4.4, 13], [5, 8.6], [9.6, 5.6], [9.6, 1.4]], 9, 0.6)).add(U(E(10.4, 12.8, 6, 6), Y(9.4, 0.8, 14, 6, 16.4, 12, 6, 13, 4.6, 9, 8.6, 6), Y(4.2, 13, 3, 6.6, 7.4, 10)), false).cut(U(E(10.4, 14.6, 2.7, 3), Y(10.6, 8.6, 13, 14, 7.8, 14))).fill(U(E(10.4, 15.6, 1.4, 1.8)), 3),
    embers: g => { const f = (x, y, s) => g.add(U(E(x, y, 2.6 * s), Y(x + 0.4 * s, y - 5 * s, x + 2.5 * s, y - 0.4, x - 2.5 * s, y - 0.4))); f(6, 15, 1.25); f(14, 11.6, 1.05); f(7.4, 5.6, 0.8); g.px(3, 6, 15, 5, 15, 13, 12).px(2, 15, 3, 16, 3, 12, 17, 13, 17, 2, 8, 17, 16, 11, 1); },
    snow: g => { for (let a = 30; a < 180; a += 60) { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); g.add(L(10 - 8.6 * c, 10 - 8.6 * s, 10 + 8.6 * c, 10 + 8.6 * s, 1.7), false); } for (let a = 30; a < 390; a += 60) { const c = Math.cos(a * RAD), s = Math.sin(a * RAD), x = 10 + 5.4 * c, y = 10 + 5.4 * s; for (const b of [-45, 45]) g.add(L(x, y, x + 3 * Math.cos((a + b) * RAD), y + 3 * Math.sin((a + b) * RAD), 1.3), false); } g.fill(E(10, 10, 1.6), 3); },
    shard: g => { const s = (x, y, d, l, w) => { g.add(T(x, y, d, 0, -w * 0.7, l * 0.7, -w, l, 0, l * 0.7, w, 0, w * 0.7)); g.fill(T(x, y, d, 0, -w * 0.7, l * 0.7, -w, l, 0, 0, 0), 3); }; s(6, 17.4, -118, 11, 2.7); s(15, 17.4, -58, 10.4, 2.6); s(10, 18.8, -88, 18, 3.6); g.fill(T(10, 18.8, -88, 0, 0.6, 17, 0.6, 12.6, 3.6, 0, 2.5), 1); },
    bolt: g => g.add(Y(12, 0.4, 2.6, 11.4, 8, 11.4, 4.6, 19.8, 17.6, 7.6, 11.6, 7.6, 16.4, 0.4)),
    storm: g => g.add(U(E(6, 7.4, 4.4, 3.8), E(11, 5.2, 4.8, 4.2), E(15.4, 7.8, 3.8, 3.4), R(5, 7, 11, 4))).add(Y(11.4, 9, 6.6, 14.6, 9.8, 14.6, 8, 19.6, 14.6, 12.8, 11, 12.8, 13.6, 9)),
    venom: g => g.add(C([[5, 17.4], [11, 18], [16, 15], [13, 11.4], [7, 11], [4.6, 7.4], [8, 4]], 3.4, 3)).add(E(11, 4.4, 4.4, 3)).px(0, 12, 3).fill(U(L(15, 5, 18.6, 5, 0.9), L(18, 4, 18.8, 3.4, 0.7), L(18, 6, 18.8, 6.6, 0.7)), 3).px(1, 7, 11, 10, 12, 13, 12, 15, 15, 12, 17, 9, 17),
    vial: g => g.add(T(16.4, 3.6, 135, 0, -3, 14, -3, 16, -1.6, 16.8, 0, 16, 1.6, 14, 3, 0, 3)).cut(T(14.6, 5.4, 135, 0, -1.8, 4, -1.8, 4, 1.8, 0, 1.8)).add(T(16.4, 3.6, 135, -1.6, -4, 0.8, -4, 0.8, 4, -1.6, 4)).px(3, 6, 12, 7, 11, 8, 10),
    flask: g => g.add(U(E(10, 13, 6.4, 5.8), R(8, 4, 4, 6))).cut(Y(4.6, 10, 15.4, 10, 15.4, 11.4, 4.6, 11.4)).cut(R(9, 5, 2, 5)).add(R(7, 3.6, 6, 2)).add(R(8, 0.6, 4, 2.4)).px(3, 6, 13, 6, 14, 7, 15).px(3, 11, 14, 13, 13, 12, 16),
    shadow: g => g.map(['..........', '........##', '......####', '.....#####', '....######', '...#####..', '...####...', '..####....', '..####....', '..####..3.', '..####....', '..#####...', '.#######..', '.#########', '.#########', '##########', '##########', '#####.####', '###.#..###', '#...#...#.']),
    moon: g => g.add(sub(E(9.4, 10, 8.4), E(14, 7.6, 7))).px(1, 4, 11, 7, 15, 5, 7),
    sun: g => { g.add(E(10, 10, 4.8)).px(2, 6, 8, 8, 6); for (let a = 0; a < 360; a += 45) { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); g.add(L(10 + 7.2 * c, 10 + 7.2 * s, 10 + 8.8 * c, 10 + 8.8 * s, 1.9), false); } },
    /* senses and hands */
    eye: g => g.add(and(E(10, 15.4, 11, 11), E(10, 4.6, 11, 11))).cut(and(E(10, 14.4, 8.8, 8.4), E(10, 5.6, 8.8, 8.4))).add(E(10, 10, 3.2), false).cut(E(10, 10, 1.3)).px(3, 8, 8),
    blind: g => { G.eye(g); g.add(L(3, 17, 17, 3, 2.4)); },
    hand: g => g.map(['....................', '.........##.........', '......##.##.##......', '......##.##.##......', '......##.##.##.##...', '......##.##.##.##...', '......##.##.##.##...', '......##.##.##.##...', '......##.##.##.##...', '..##..###########...', '..###.###########...', '...##############...', '...##############...', '....#############...', '.....############...', '......##########....', '.......########.....', '.......########.....', '.......########.....', '....................']),
    fist: g => g.add(U(R(3, 4, 15, 10), Y(4, 13, 17, 13, 14.6, 19, 6.4, 19))).cut(R(2, 14.6, 17, 1)).cut(U(R(6, 3, 1, 6), R(10, 3, 1, 6), R(14, 3, 1, 6))).px(0, 3, 4, 17, 4).add(L(4.4, 11, 11.6, 11, 3.6)),
    claw: g => { for (const [x, l] of [[8, 0.85], [12.6, 1], [17, 0.85]]) g.add(U(C([[x, 10 - 8 * l], [x - 2.6, 8.4], [x - 4.4, 11]], 0.8, 3.4), C([[x - 4.4, 11], [x - 6, 14], [x - 7.4, 10 + 8.4 * l]], 3.4, 0.5))); },
    fang: g => g.add(C([[9.4, 6], [9.2, 11], [14.4, 18.6]], 8.4, 0.6)).add(U(R(2, 1, 16, 4), E(4.4, 5, 2.4, 2), E(15.6, 5, 2.4, 2))).px(3, 7, 8, 7, 9, 7, 10),
    paw: g => g.add(U(E(10, 13.6, 5.4, 4.4), E(6.6, 15.6, 2.4), E(13.4, 15.6, 2.4))).add(E(3.6, 9, 2, 2.8, -20)).add(E(7.6, 4.8, 2.1, 3)).add(E(12.4, 4.8, 2.1, 3)).add(E(16.4, 9, 2, 2.8, 20)),
    /* creatures */
    bat: g => g.map(['..........', '..........', '..........', '.......#..', '..#....##.', '.###...###', '.####..#3#', '#####..###', '##########', '##########', '##########', '##########', '##.#######', '#..##.####', '#..#...###', '...#....##', '.........#', '..........']),
    rat: g => g.add(C([[15, 14.6], [18.6, 15], [18.6, 9.4], [15, 8]], 1.7, 1)).add(U(E(11.4, 12.4, 6, 4.6), Y(8, 8.6, 1, 13.6, 3, 15.4, 9, 16))).add(E(7.8, 7.8, 2.6)).fill(E(7.9, 8, 1.2), 1).px(0, 4, 12).px(3, 1, 13).add(R(6, 16, 3.4, 2)).add(R(12, 16, 4, 2)),
    wolf: g => g.map(['..........', '..#.......', '..##......', '..###.....', '..####..##', '..########', '..########', '.#########', '.#########', '.##..#####', '.###..####', '##########', '.######111', '..#####1##', '....###1##', '.....##1..', '.....##...', '......#1##', '.......###', '..........']),
    boar: g => g.map(['..........', '.#......##', '.##..#####', '.#########', '.#########', '..########', '..########', '..#..#####', '..##..####', '..########', '.3.#######', '.3.#######', '.33.######', '.33.##...#', '..33##.#.#', '...333...#', '....33####', '......####', '..........']),
    toad: g => g.map(['..........', '..........', '..........', '...###....', '..#####...', '..#...##..', '..#.3.####', '..#...####', '.#########', '##########', '##########', '#.........', '##########', '.#########', '..########', '.#.#######', '##.#######', '###.######', '####.#####', '..........']),
    root: g => g.add(C([[9.4, 1], [10.6, 6], [9.4, 11], [10.6, 19]], 5, 1)).add(C([[9.6, 7], [6, 10.6], [5.4, 14], [2, 17]], 3, 1), false).add(C([[10.6, 6.6], [14, 9.4], [15, 13], [18, 16]], 3, 1), false).add(C([[6, 11], [3.4, 11.4], [1.4, 10]], 1.7, 0.9), false).add(C([[14.6, 11], [16.6, 9.6], [18.6, 9.8]], 1.7, 0.9), false).add(C([[10, 12], [7.6, 15], [7, 18.6]], 1.8, 0.9), false),
    leaf: g => g.add(U(Y(10, 0, 14.6, 5, 5.4, 5), E(10, 8.6, 6.6, 6.4))).cut(R(9.4, 3, 1, 12)).cut(U(L(9.6, 8.4, 6.4, 5.8, 0.9), L(9.6, 12.4, 5.6, 9.4, 0.9), L(10, 8.4, 13.6, 5.8, 0.9), L(10, 12.4, 14.4, 9.4, 0.9))).add(C([[9.9, 14.4], [10, 17], [12, 19.2]], 1.9), false),
    thorn: g => { g.add(C([[2, 18], [7, 13.6], [12, 9.6], [18, 2]], 3.4, 1.8)); for (const [x, y, a] of [[6, 14.4, -125], [11, 10.4, -130], [15, 6.4, -140], [8, 13, 50], [13, 8.6, 40]]) g.add(T(x, y, a, 0, -2, 5.6, 0.6, 0, 2), false); },
    mushroom: g => g.add(Y(7.4, 9, 12.6, 9, 13.6, 18.4, 6.4, 18.4)).add(and(E(10, 9.6, 8.8, 8.4), R(0, 0, 20, 11))).cut(U(E(6, 6.4, 1.4), E(11.4, 4, 1.4), E(14.4, 8, 1.4))),
    wave: g => g.add(sub(U(E(10.6, 9, 8.6, 7.4), Y(1.4, 10, 19, 10, 19, 14, 1, 14)), E(13.6, 10, 5, 4.2), Y(13, 9, 20, 5, 20, 13, 13, 13))).add(E(14, 8.6, 1.7), false).add(C([[1, 17], [5.6, 15.6], [10, 17.4], [14.4, 15.6], [19, 17]], 2)),
    eel: g => g.add(Y(1, 4.4, 5.4, 8.4, 5.4, 11.6, 1.2, 16, 2.6, 10.2)).add(U(C([[4.6, 10], [8.4, 12.4], [12, 10], [15.4, 9.4]], 3.4, 6), Y(9.4, 10.4, 8.4, 3.4, 13.4, 7)), false).add(U(E(15.6, 9.6, 3.9, 3.3)), false).px(0, 16, 8).cut(L(16.6, 11, 19.6, 11, 0.9)).px(1, 12, 9, 12, 10, 13, 11),
    /* craft */
    anvil: g => g.add(U(Y(0.8, 5, 6, 5, 6, 3.6, 19, 3.6, 19, 8, 14, 9.4, 12.6, 13, 7.4, 13, 6.4, 9.4, 3, 8.4))).add(Y(5, 14, 15, 14, 17, 18.4, 3, 18.4), false),
    hammer: g => g.add(L(4, 17.6, 12, 7.6, 2.8)).add(T(12.6, 7, -45, -3.4, -7, 3, -7, 3, 6.4, -3.4, 6.4)).fill(T(12.6, 7, -45, -3.4, 2.4, 3, 2.4, 3, 3.4, -3.4, 3.4), 1),
    gear: g => { const t = []; for (let a = 0; a < 360; a += 45) t.push(T(10, 10, a, 5, -2, 9, -1.5, 9, 1.5, 5, 2)); g.add(U(E(10, 10, 6.6), ...t)).cut(E(10, 10, 2.6)); },
    golem: g => { g.map(['..........', '....######', '...#######', '..########', '.111111111', '..........', '.#########', '.###...###', '.###.3.###', '.###...###', '.#########', '##########', '##########', '###.......', '###.##.##.', '###.......', '.#########', '..########', '...#######', '..........']); g.px(0, 13, 1, 13, 2, 14, 3, 5, 17, 5, 16, 6, 16); },
    brick: g => g.add(R(6, 3, 9, 4)).add(R(1, 8, 8, 4)).add(R(10, 8, 9, 4)).add(R(3, 13, 6, 5)).add(R(10, 13, 7, 5)),
    crown: g => g.add(Y(1, 5, 5.6, 9.6, 10, 2, 14.4, 9.6, 19, 5, 17.4, 15, 2.6, 15)).add(R(2, 15.4, 16, 3)).cut(U(E(10, 11.6, 1.5, 1.9))).px(0, 5, 12, 14, 12).add(E(10, 2, 1.4), false).add(E(1.6, 4.6, 1.3), false).add(E(18.4, 4.6, 1.3), false),
    mask: g => g.map(['..........', '..........', '..########', '.#########', '.#########', '.#########', '.##...####', '.#.....###', '.#.....###', '.##...####', '.#########', '..#######1', '..######11', '..##.#####', '...#....##', '...###....', '....######', '.....#####', '.......###', '..........']),
    candle: g => g.add(R(7, 8, 6, 9)).add(R(3, 16.4, 14, 2.4)).add(U(E(10, 4.4, 2), Y(10, 0, 11.9, 4.2, 8.1, 4.2))).px(2, 10, 7).px(3, 8, 9, 8, 10, 8, 11, 8, 12).px(1, 13, 8, 13, 9, 13, 10).fill(R(9.6, 4, 1, 1.6), 3),
    lantern: g => g.add(A(10, 4.4, 3, 1.4, 180, 360)).add(Y(6, 4, 14, 4, 16, 6.6, 4, 6.6)).add(R(4, 7, 12, 10)).cut(R(6, 8, 8, 8)).add(U(E(10, 13, 2.2), Y(10, 8.4, 12, 12.6, 8, 12.6)), false).add(R(3, 16.4, 14, 2.4)),
    torch: g => g.add(L(3, 18.4, 9, 11.4, 2.4, 3)).add(U(E(13.4, 7, 4.7, 4.6), Y(17, 0.2, 18.4, 6.6, 12, 10, 9, 6.4, 11.4, 1.4, 13.4, 3.6))).add(L(7.4, 8, 12.4, 12.6, 2.6)).fill(U(E(13.6, 8, 1.9), Y(15.4, 4, 15.4, 8, 12, 8)), 3),
    key: g => g.add(A(5.8, 6, 3.6, 2.4)).add(L(8.4, 8.6, 17, 17.2, 2.4), false).add(L(13, 13.4, 16, 10.4, 2), false).add(L(16.2, 16.6, 18.6, 14.2, 2), false),
    lock: g => g.add(A(10, 7, 4.4, 2.4, 180, 360)).add(U(R(4.6, 6.6, 2.4, 4), R(13, 6.6, 2.4, 4)), false).add(R(3, 9, 14, 10)).cut(U(E(10, 13, 1.7), R(9, 13, 2, 4))),
    chestbox: g => g.add(U(and(E(10, 9, 9, 6.4), R(0, 0, 20, 9)), R(1, 7, 18, 2))).add(R(1, 10, 18, 8)).fill(U(R(5, 3, 1, 15), R(14, 3, 1, 15)), 1).fill(U(R(4, 4, 1, 14), R(13, 3, 1, 15)), 3).cut(R(1, 9, 18, 1)).add(R(8, 8, 4, 5)).px(0, 9, 10, 10, 10, 9, 11, 10, 11),
    map: g => g.add(Y(1, 4, 7, 2, 13, 4, 19, 2, 19, 16, 13, 18, 7, 16, 1, 18)).cut(U(R(6, 1, 1, 17), R(12, 2, 1, 17))).px(0, 2, 14, 3, 13, 4, 13, 5, 11, 8, 10, 9, 9, 10, 9, 11, 10, 13, 6, 14, 7, 15, 8, 16, 9, 17, 10, 13, 10, 14, 9, 16, 7, 17, 6, 8, 5, 9, 5, 10, 6, 3, 7, 4, 7, 14, 13, 15, 13, 16, 13),
    compass: g => g.add(A(10, 10, 8.2, 2.2)).add(Y(15.2, 4.8, 12, 12, 8, 8)).fill(Y(4.8, 15.2, 8, 8, 12, 12), 1).fill(Y(15.2, 4.8, 8, 8, 10, 10), 3).px(3, 9, 9, 10, 10).px(2, 9, 4, 10, 4, 9, 15, 10, 15, 4, 9, 4, 10, 15, 9, 15, 10),
    footprints: g => { const f = (x, y, m) => { g.add(U(E(x, y, 3.1, 4.1, 8 * m), E(x + 0.3 * m, y + 2, 2.5, 3))); g.add(U(E(x + 0.2 * m, y + 7.4, 2.4, 2), R(x + 0.2 * m - 2.2, y + 6, 4.4, 1.4))); }; f(5.6, 9.4, 1); f(14.4, 4.8, -1); },
    stairs: g => g.add(Y(1, 18.6, 1, 15, 5, 15, 5, 11, 9, 11, 9, 7, 13, 7, 13, 3, 19, 3, 19, 18.6)).fill(U(R(5, 15, 1, 4), R(9, 11, 1, 8), R(13, 7, 1, 12)), 1),
    door: g => g.add(U(E(10, 8, 7.6, 7), R(2.4, 8, 15.2, 11))).cut(U(E(10, 8.4, 5.6, 5.2), R(4.4, 8, 11.2, 11))).add(U(E(10, 9, 4.6, 4.6), R(5.4, 9, 9.2, 10)), false).cut(U(R(8, 4, 0.8, 15), R(11.4, 4, 0.8, 15))).fill(U(R(5.4, 9, 9.2, 1), R(5.4, 15, 9.2, 1)), 3).px(3, 13, 12),
    trap: g => { for (const [x, h] of [[3.6, 8], [10, 12], [16.4, 8]]) { g.add(Y(x, 14.6 - h, x + 2.8, 15, x - 2.8, 15)); } g.add(Y(1, 15, 19, 15, 18, 18.6, 2, 18.6)).px(0, 5, 16, 10, 16, 14, 16); },
    secret: g => g.add(R(1.6, 1.6, 17, 17)).cut(U(E(10, 8, 3.4), Y(8.6, 9, 11.4, 9, 13.4, 16, 6.6, 16))).fill(U(R(1, 6, 5, 1), R(14, 6, 5, 1), R(1, 12, 5, 1), R(15, 12, 4, 1), R(5, 1, 1, 5), R(14, 13, 1, 5), R(5, 13, 1, 5)), 1).px(3, 10, 7, 9, 8),
    shrine: g => g.add(Y(10, 0.6, 19.4, 7, 0.6, 7)).add(U(R(2.6, 7.6, 3, 9), R(14.4, 7.6, 3, 9))).add(R(8, 12, 4, 5)).add(U(E(10, 9.8, 1.6), Y(10, 6.6, 11.5, 9.6, 8.5, 9.6))).add(R(1, 16.4, 18, 2.6)),
    campfire: g => g.add(L(2.6, 14.6, 17, 18, 2.6)).add(L(17.4, 14.6, 3, 18, 2.6)).add(U(E(10, 9.8, 4.4, 4), Y(9.4, 1, 14.4, 9, 5.6, 9), Y(5.6, 10, 5.2, 4.6, 9, 8), Y(14.6, 9.4, 14.8, 5.6, 11, 7.6))).cut(U(E(10, 11, 1.8, 2), Y(10, 7, 11.7, 11, 8.3, 11))),
    /* lore */
    book: g => g.add(Y(3, 2, 15.6, 2, 15.6, 15, 3, 15)).add(Y(3, 15, 17, 15, 17, 18.6, 4.4, 18.6, 3, 17.4)).fill(R(5, 16, 11, 1), 3).fill(R(4, 3, 1, 12), 1).add(Y(10, 4.6, 13, 8.4, 10, 12.4, 7, 8.4)),
    scroll: g => g.add(R(4, 4, 12, 12)).cut(U(R(6, 7, 7, 1), R(6, 9, 8, 1), R(6, 11, 5, 1))).add(L(3.4, 3.4, 16.6, 3.4, 3.4)).add(L(3.4, 16.6, 16.6, 16.6, 3.4)),
    quill: g => g.add(U(Y(18.8, 1, 18, 7.6, 12.6, 13, 7.6, 14.4, 7, 9.4, 12, 3.4))).cut(L(16.6, 3.6, 7.6, 13, 0.9)).cut(L(14, 13, 12, 10.6, 0.8)).add(L(7, 13.4, 3.6, 17, 1.6), false).fill(R(6, 17, 11, 1), 1).px(3, 3, 17),
    star: g => { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 3.9 : 9.4, a = (-90 + i * 36) * RAD; p.push(10 + r * Math.cos(a), 10.6 + r * Math.sin(a)); } g.add(Y(...p)); },
    spiral: g => { const p = []; for (let i = 0; i <= 26; i++) { const a = i * 0.5, r = 0.4 + i * 0.32; p.push([10 + r * Math.cos(a), 10 + r * Math.sin(a)]); } g.add(C(p, 1.6, 2.4)); },
    hourglass: g => g.add(U(Y(4.6, 4, 15.4, 4, 15, 7, 11, 10, 15, 13, 15.4, 16, 4.6, 16, 5, 13, 9, 10, 5, 7))).cut(U(Y(6, 4, 14, 4, 13.8, 5.6, 6.2, 5.6), Y(10, 10.6, 13, 13.4, 7, 13.4))).add(R(3, 1.4, 14, 2.4)).add(R(3, 16.4, 14, 2.4)).fill(R(9.6, 10, 1, 4), 3),
    clock: g => g.add(E(10, 10, 8.6)).cut(E(10, 10, 6.4)).add(U(R(9, 5, 2, 6), L(10, 10.4, 13.6, 12.6, 1.7)), false).px(2, 5, 9, 14, 9, 9, 15, 10, 15),
    arrowup: g => g.add(Y(10, 1, 18, 9.6, 13, 9.6, 13, 18.6, 7, 18.6, 7, 9.6, 2, 9.6)),
    arrowhollow: g => g.add(Y(10, 1, 18, 9.6, 13, 9.6, 13, 18.6, 7, 18.6, 7, 9.6, 2, 9.6)).cut(U(Y(10, 3.9, 13.6, 7.9, 6.4, 7.9), R(9, 7, 2, 10))),
    arrowheld: g => g.add(R(2, 1, 16, 3)).add(Y(10, 5.4, 17.4, 12.6, 13, 12.6, 13, 19, 7, 19, 7, 12.6, 2.6, 12.6)),
    target: g => g.add(A(10, 10, 7.4, 2)).add(E(10, 10, 2.4)).add(U(R(9, 0, 2, 5), R(9, 15, 2, 5), R(0, 9, 5, 2), R(15, 9, 5, 2))),
    /* blows */
    burst: g => { const p = []; for (let i = 0; i < 16; i++) { const r = i % 2 ? 4 : i % 4 ? 7.4 : 9.6, a = (i * 22.5 - 90) * RAD; p.push(10 + r * Math.cos(a), 10 + r * Math.sin(a)); } g.add(Y(...p)).cut(E(10, 10, 1.9)).px(3, 9, 9, 10, 9, 9, 10, 10, 10); },
    slash: g => g.add(sub(E(4, 3, 15.4, 15.4), E(0.8, -0.2, 14.6, 14.8), R(0, 0, 2, 20), R(0, 0, 20, 1))),
    doubleslash: g => g.add(sub(E(0, 1, 13.4, 13), E(-2.2, -1.2, 13, 13), R(0, 0, 2, 20))).add(sub(E(5, 6, 13.6, 13), E(2.8, 3.8, 13, 13), R(0, 0, 6, 20), R(0, 0, 20, 5))),
    cleave: g => g.add(sub(E(10, 6, 9.8, 11), E(10, 2.6, 10.4, 9), R(0, 0, 20, 5))).add(sub(E(10, 2.4, 7, 7.4), E(10, 0.6, 7.6, 6.8), R(0, 0, 20, 3))),
    brokenshield: g => { const s = Y(2, 2.6, 10, 1, 18, 2.6, 18, 10, 15.6, 14.6, 10, 19, 4.4, 14.6, 2, 10); g.add(s); const z = C([[11, 0], [8.4, 5], [12, 9], [8, 13], [10.4, 20]], 2); g.cut(z); g.cut(L(8.4, 5, 4.6, 7, 1)); g.cut(L(12, 9, 15.4, 9.6, 1)); const m = g.t.slice(); g.add((x, y) => m[Math.floor(y) * N + Math.floor(x)] > 0, false); },
    wall: g => g.add(U(R(1, 2, 4, 5), R(8, 2, 4, 5), R(15, 2, 4, 5), R(1, 6, 18, 12.6))).cut(U(R(1, 9, 18, 1), R(1, 13, 18, 1), R(6, 7, 1, 2), R(13, 7, 1, 2), R(9, 10, 1, 3), R(16, 10, 1, 3), R(3, 10, 1, 3), R(6, 14, 1, 5), R(13, 14, 1, 5))),
    chain: g => { const k = o => sub(R(o, o, 8, 8), (x, y) => { const a = x - o, b = y - o; return a > 2 && a < 6 && b > 2 && b < 6 || Math.min(a, 8 - a) < 1 && Math.min(b, 8 - b) < 1; }); g.add(k(0)).add(k(12)).add(k(6)).px(2, 6, 6, 7, 7).add(R(12, 13, 2, 4), false); },
    wing: g => g.add(C([[4, 8.6], [10, 5], [18.4, 1.6]], 5.4, 1.8)).add(C([[4.4, 12.4], [10, 10.4], [16.6, 7]], 5, 1.8)).add(C([[4.4, 16], [9, 14.8], [13.4, 12.4]], 4.6, 1.8)).add(C([[4, 18], [2.4, 13], [4.6, 7]], 3, 3.6), false),
    feather: g => g.add(sub(C([[5, 13.2], [9, 9.6], [14, 7], [18.2, 3]], 7, 3), T(9.6, 5.4, 60, 0, -0.8, 3, 0, 0, 0.8), T(12.4, 13.4, -110, 0, -0.9, 3.4, 0, 0, 0.9))).cut(C([[4, 14.4], [9.4, 10.4], [14, 7.8], [17, 4.6]], 0.9)).add(C([[4.4, 14.4], [2.8, 15.8], [1, 18.6]], 1.8), false),
    /* the dead */
    coffin: g => g.add(Y(7, 0.8, 13, 0.8, 16.6, 6, 14, 19.2, 6, 19.2, 3.4, 6)).cut(U(R(9, 4, 2, 10), R(7, 6, 6, 2))),
    tombstone: g => g.add(U(E(10, 7.4, 6.4, 6.6), R(3.6, 7.4, 12.8, 8))).cut(U(R(7, 5, 6, 1), R(6, 8, 8, 1), R(7, 11, 6, 1))).add(Y(0.4, 19, 1.6, 15.6, 18.4, 15.6, 19.6, 19)),
    angel: g => g.add(mir(C([[7, 9.6], [3.6, 6], [1.6, 7.4], [2.4, 14.6]], 3.6, 1))).add(mir(L(5, 8, 4.8, 14, 2.4, 1)), false).add(Y(10, 7.6, 14, 18.8, 6, 18.8)).add(E(10, 6.6, 2.5)).add(and(A(10, 2.2, 2.8, 1.3), (x, y) => Math.abs(y - 2.2) < 1.2)).fill(R(7, 1, 6, 1), 3),
    demon: g => g.map(['..........', '#.........', '##........', '##........', '###...####', '.#########', '..########', '..########', '..########', '..#..#####', '..##...###', '..####..##', '..########', '...#######', '...#1.1.1.', '...##.....', '....#.1.1.', '....######', '......####', '........##']),
    tentacle: g => { const p = [[5, 20], [5.4, 14], [10.6, 11], [15, 8], [14, 3.4], [9.4, 2.6], [7.4, 5.6], [9.6, 7]]; g.add(C(p, 7.6, 1.6)); g.px(1, 7, 17, 8, 15, 10, 14, 13, 12, 15, 10, 16, 7).px(0, 8, 17, 9, 15, 11, 13, 14, 11).add(C([[16, 19], [15.4, 16.6], [17.4, 14.6], [18.6, 16]], 3, 1)); },
    tooth: g => g.add(U(E(7, 6, 4.4, 4.2), E(13, 6, 4.4, 4.2), Y(3, 6, 17, 6, 16, 12, 14.6, 18.6, 12.4, 18.6, 10.6, 12.8, 9.4, 12.8, 7.6, 18.6, 5.4, 18.6, 4, 12))).px(3, 5, 4, 6, 4, 5, 5),
    web: g => { for (let a = 0; a <= 90; a += 30) g.add(L(1.4, 1.4, 1.4 + 17.4 * Math.cos(a * RAD), 1.4 + 17.4 * Math.sin(a * RAD), 1.3), false); for (const r of [6, 10.6, 15.4]) for (let a = 0; a < 90; a += 30) { const q = d => [1.4 + r * Math.cos(d * RAD), 1.4 + r * Math.sin(d * RAD)], p = q(a), e = q(a + 30), m = [1.4 + r * 0.88 * Math.cos((a + 15) * RAD), 1.4 + r * 0.88 * Math.sin((a + 15) * RAD)]; g.add(C([p, m, e], 1.2), false); } g.add(E(14, 14.6, 2.5), false).px(0, 13, 15, 15, 15); },
    ghost: g => g.map(['..........', '......####', '.....#####', '....######', '....######', '....##.###', '....##.###', '##..######', '###.#####.', '.########.', '..########', '...#######', '....######', '....######', '....######', '...#######', '...#######', '...##.##.#', '...#...#..', '..........']),
    pray: g => { const h = ['.......##', '......###', '......###', '.....####', '.....####', '.....####', '....#####', '....#####', '...######', '...##.###', '..###.###', '..###.###', '..####.##', '..#######', '...######', '.........', '.########', '.########', '.########', '.########']; g.map(h.map(r => r + '.' + [...r].reverse().join('') + '.')); },
    scales: g => g.add(R(9, 2, 2, 15)).add(R(5, 16.6, 10, 2.2)).add(R(2, 3.6, 16, 2)).fill(mir(U(L(4, 6, 1.8, 12, 0.9), L(4, 6, 6.2, 12, 0.9))), 2).add(mir(and(E(4, 12, 3.7, 3.4), R(0, 12, 20, 5)))),
    clover: g => { g.add(C([[10, 10], [11, 15], [9.6, 19.4]], 2)); for (const [x, y] of [[5.4, 5], [14.6, 5], [5.4, 13], [14.6, 13]]) { const a = Math.atan2(y - 9, x - 10), p = 0.75; g.add(sub(U(E(x + 1.7 * Math.cos(a + p + 0.8), y + 1.7 * Math.sin(a + p + 0.8), 3), E(x + 1.7 * Math.cos(a - p - 0.8), y + 1.7 * Math.sin(a - p - 0.8), 3), L(x, y, 10 + Math.cos(a), 9 + Math.sin(a), 5, 1)), L(x + 2.4 * Math.cos(a), y + 2.4 * Math.sin(a), x + 6 * Math.cos(a), y + 6 * Math.sin(a), 1, 2.4))); } },
    dice: g => { g.add(Y(10, 1, 18.4, 5.4, 18.4, 14.4, 10, 19, 1.6, 14.4, 1.6, 5.4)); g.fill(Y(10, 1, 18.4, 5.4, 10, 9.8, 1.6, 5.4), 3); g.fill(Y(10, 9.8, 18.4, 5.4, 18.4, 14.4, 10, 19), 1); g.fill(Y(10, 9.8, 10, 19, 1.6, 14.4, 1.6, 5.4), 2); g.cut(U(E(10, 5.4, 1.7, 1.1), E(4.4, 9.4, 1.1, 1.3), E(7.4, 15, 1.1, 1.3), E(14.2, 12.2, 1.2, 1.5))); },
    plus: g => g.add(U(R(7, 2, 6, 16), R(2, 7, 16, 6))),
    infinity: g => { const p = []; for (let i = 0; i <= 24; i++) { const a = i / 12 * Math.PI, k = 1 + Math.sin(a) ** 2; p.push([10 + 8.2 * Math.cos(a) / k, 10 + 11.6 * Math.sin(a) * Math.cos(a) / k]); } g.add(C(p, 2.4)); },
    speed: g => g.add(Y(8, 3, 11.4, 3, 18.4, 10, 11.4, 17, 8, 17, 14, 10)).add(Y(2, 3, 5.4, 3, 12.4, 10, 5.4, 17, 2, 17, 8, 10))
  };

  if (!MD.ICONS.includes('arrowhollow')) MD.ICONS.push('arrowhollow', 'arrowheld');      // only the sack asks for it: better, but not yet, and better, but left alone

  /* ---------- glyph API ---------- */
  const DARK = [38, 22, 32], PALE = [255, 248, 232];
  const tones = {}, glyphs = {}, urls = {};
  function pixels(id) { if (!glyphs[id]) { const g = new Glyph(); (G[id] || G.sigil)(g); glyphs[id] = g.t; } return glyphs[id]; }
  function native(id, color, near) {
    const t = pixels(id), c = K.cv(N, N, near), x = c.getContext('2d'), im = x.createImageData(N, N);
    const tn = tones[color] || (tones[color] = [null, K.mix(color, DARK, 0.48), K.hex(color), K.mix(color, PALE, 0.55)]);
    for (let i = 0; i < t.length; i++) if (t[i]) { const v = tn[t[i]]; im.data[i * 4] = v[0]; im.data[i * 4 + 1] = v[1]; im.data[i * 4 + 2] = v[2]; im.data[i * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); return c;
  }
  const enlarge = (src, w, h, near) => { const c = K.cv(w, h || w, near), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, c.width, c.height); return c; };
  const BONE = '#efe3cf';
  const okColor = c => (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : typeof c === 'string' && /^#[0-9a-f]{3}$/i.test(c) ? '#' + c.slice(1).replace(/./g, '$&$&') : BONE);

  MD.Icons = {
    has: id => !!G[id],
    canvas(id, size, color) { return enlarge(native(id, okColor(color)), size || N); },
    /* scale: whole-number enlargement of the 20x20 pixels */
    url(id, color, scale) { color = okColor(color); const k = id + color + (scale || 1); return urls[k] || (urls[k] = (scale > 1 ? enlarge(native(id, color, true), N * scale, 0, true) : native(id, color, true)).toDataURL()); },
    /* sizes that are not a multiple of 20 device pixels use a pre-enlarged picture scaled down smoothly: no wobbly pixels */
    html(id, o) {
      o = o || {}; const s = o.size || 20, dev = s * (root.devicePixelRatio || 1), even = dev >= N && Math.abs(dev / N - Math.round(dev / N)) < 0.01;
      return '<img class="ico' + (o.cls ? ' ' + o.cls : '') + '" src="' + this.url(id, o.color, even ? 1 : 5) + '" width="' + s + '" height="' + s + '" alt="" draggable="false"' + (even ? ' style="image-rendering:pixelated"' : '') + '>';
    }
  };

  /* ================= gear art ================= */
  /* tier = material. metal: blades and plates, trim: fittings, wood: hafts, wrap: grips and cloth */
  const MATS = MD.Materials = [
    { id: 'rotten',  metal: '#81746c', trim: '#6a4a38', wood: '#75634a', wrap: '#94835f', dark: '#3b2a26', gem: '#b9aba0', glow: null,      sheen: 0.15, rough: 0.4, flame: '#9adf7a' },
    { id: 'iron',    metal: '#868993', trim: '#595a64', wood: '#7d5838', wrap: '#5c3d2c', dark: '#2f2c35', gem: '#c2c6cc', glow: null,      sheen: 0.25, rough: 0.35, flame: '#ffb04a' },
    { id: 'steel',   metal: '#b6c3d0', trim: '#78838f', wood: '#62412e', wrap: '#94402f', dark: '#33353f', gem: '#e2533a', glow: null,      sheen: 0.6,  rough: 0,   flame: '#ffd27a' },
    { id: 'bronze',  metal: '#cf8f48', trim: '#7fb79b', wood: '#6b4630', wrap: '#3f6258', dark: '#4a2f22', gem: '#63d3b4', glow: null,      sheen: 0.45, rough: 0.2, flame: '#ffcf5a' },
    { id: 'bone',    metal: '#e8dcbc', trim: '#b99f78', wood: '#cbb990', wrap: '#94363a', dark: '#4a3236', gem: '#e2533a', glow: null,      sheen: 0.1,  rough: 0.25, flame: '#ff6a4a' },
    { id: 'gilded',  metal: '#ecc057', trim: '#fff1c4', wood: '#6a2848', wrap: '#47317a', dark: '#5a3a1c', gem: '#d8344e', glow: '#ffe9a0', sheen: 0.8,  rough: 0,   flame: '#fff0a8' },
    { id: 'crystal', metal: '#84dbec', trim: '#4f83c0', wood: '#4c5878', wrap: '#d2e4f2', dark: '#28405c', gem: '#eaffff', glow: '#9df6ff', sheen: 1,    rough: 0,   flame: '#9df6ff' },
    { id: 'void',    metal: '#5b3d8c', trim: '#2c1b42', wood: '#35224a', wrap: '#8a3060', dark: '#160d22', gem: '#e0a0ff', glow: '#c874ff', sheen: 0.35, rough: 0,   flame: '#d58cff' }
  ];
  const grain = K.noise(77);

  /* Draws a weapon in its own frame: u runs along it (0 = middle of the grip, up to about 30 at the tip), v across.
     map(u,v) -> [x, y, scale] places it: straight for item icons, in perspective for the view-model.
     hi = there is room for small details. */
  function Pen(p, M, map, hi) { this.p = p; this.M = M; this.map = map; this.hi = hi; }
  Pen.prototype = {
    col(c) { return this.M[c] || c; },
    opt(c, o) { return Object.assign({ bevel: this.hi ? 5 : 2, edge: this.hi, dither: this.hi ? 1 : o && o.bevel === 0 ? 0 : 0.5, sheen: c === 'metal' || c === 'trim' ? this.M.sheen : 0, tex: this.M.rough && this.hi ? (x, y) => grain(x >> 1, y >> 1) * this.M.rough : null }, o); },
    pts(a) { return a.map(q => this.map(q[0], q[1])); },
    poly(c, a, o) { this.p.poly(this.pts(a), this.col(c), this.opt(c, o)); return this; },
    blob(c, a, o) { this.p.blob(this.pts(a), this.col(c), this.opt(c, o)); return this; },
    limb(c, u1, v1, u2, v2, r1, r2, o) { const a = this.map(u1, v1), b = this.map(u2, v2); this.p.limb(a[0], a[1], b[0], b[1], r1 * a[2], (r2 == null ? r1 : r2) * b[2], this.col(c), this.opt(c, o)); return this; },
    tube(c, a, r1, r2, o) { const q = this.pts(a); this.p.tube(q, r1 * q[0][2], r2 * q[q.length - 1][2], this.col(c), this.opt(c, o)); return this; },
    orb(c, u, v, r, o) { const a = this.map(u, v); this.p.ellipse(a[0], a[1], r * a[2], r * a[2], this.col(c), this.opt(c, o)); return this; },
    line(c, a, w, o) { const q = this.pts(a); this.p.line(q, Math.max(1, w * q[0][2]), this.col(c), o); return this; },
    /* half-widths along the axis, drawn as a lit side and a shaded side so it reads as an edge */
    blade(c, prof, o) {
      const L1 = prof.map(q => [q[0], -q[1]]), R1 = prof.map(q => [q[0], q[1]]), first = prof[0][0], last = prof[prof.length - 1][0];
      this.poly(c, L1.concat(R1.slice().reverse()), Object.assign({ bevel: this.hi ? 3 : 0 }, o));
      this.poly(c, [[first, 0.15]].concat(R1, [[last, 0]]), Object.assign({ bevel: 0, edge: false, dark: 0.75, clip: true }, o));
      this.poly(c, [[first, -0.15]].concat(L1, [[last, 0]]), Object.assign({ bevel: 0, edge: false, light: 0.5, clip: true }, o));
      return this;
    },
    glow(u, v, r, halo, c) { const a = this.map(u, v); this.p.glow(a[0], a[1], Math.max(0.8, r * a[2]), c || this.M.glow, halo ? halo * a[2] : 0); return this; },
    streak(a, w, c) { const q = this.pts(a); this.p.glowPath(c || this.M.glow, g => { g.lineWidth = Math.max(1, w * q[0][2]); q.forEach((e, i) => i ? g.lineTo(e[0], e[1]) : g.moveTo(e[0], e[1])); g.stroke(); return 'stroked'; }); return this; },
    /* patches of rust on old iron: [u, v, radius], only where metal already is */
    rust(spots) {
      if (!this.hi) return this; const o = { bevel: 0, edge: false, clip: true, tex: grain };
      spots.forEach(([u, v, r], i) => { for (let k = 0; k < 5; k++) { const g = k * 2.4 + i * 1.7, d = r * (0.35 + (k * 0.37 + i * 0.21) % 0.7); this.orb('#8a4a2c', u + Math.cos(g) * d, v + Math.sin(g) * d, r * (0.75 - k * 0.09), Object.assign({ alpha: 0.6 }, o)); } this.orb('#a85c34', u + r * 0.2, v - r * 0.1, r * 0.55, Object.assign({ alpha: 0.7, light: 0.2 }, o)); });
      return this;
    },
    haft(u0, u1, r) {
      const t = this.tier;
      if (t === 0) this.tube('wood', [[u0, 0.4], [u0 * 0.5 + u1 * 0.5 - 4, -0.5], [u0 * 0.3 + u1 * 0.7, 0.5], [u1, 0]], r * 1.05, r * 0.9);
      else this.limb('wood', u0, 0, u1, 0, r, r * 0.95);
      if (t === 4) { this.orb('wood', u0, -0.9, r * 1.2).orb('wood', u0, 0.9, r * 1.2); if (this.hi) this.orb('wood', (u0 + u1) / 2 + 4, 0, r * 1.25); }
      if (t === 5 || t === 3) { this.limb('metal', u0, 0, u0 + 1.4, 0, r * 1.35); this.limb('metal', u1 - 3, 0, u1 - 2, 0, r * 1.35); }
      if (t === 6 || t === 7) { this.orb('metal', u0, 0, r * 1.5); if (this.hi) for (let u = u0 + 5; u < u1 - 2; u += 4) this.streak([[u, -r * 0.7], [u + 1, r * 0.7]], 0.25); }
      if (t === 1 || t === 2) this.limb('trim', u0, 0, u0 + 1, 0, r * 1.25);
      if (this.hi) { for (let u = Math.max(u0 + 2, 4); u < Math.min(u1 - 4, 10); u += 1.3) this.line('wrap', [[u, -r], [u + 0.8, r]], 0.55); }
      return this;
    },
    hilt(guard) {
      const t = this.tier, hi = this.hi;
      this.limb('wrap', -7, 0, 3, 0, 1.45, 1.3);
      if (hi) for (let u = -7; u < 3; u += 1.5) this.line('dark', [[u, -1.3], [u + 0.8, 1.3]], 0.3);
      else this.limb('dark', -4, 0, -4, 0, 0.6).limb('dark', -1, 0, -1, 0, 0.6);
      if (t === 0) this.orb('trim', -8, 0, 1.6); else if (t === 4) this.orb('metal', -8.4, -1, 1.5).orb('metal', -8.4, 1, 1.5);
      else if (t === 6) this.poly('metal', [[-11.5, 0], [-9, -1.9], [-7, 0], [-9, 1.9]]);
      else this.orb(t === 7 ? 'metal' : 'trim', -8.6, 0, 1.9);
      if (t === 5) this.orb('gem', -8.6, 0, 1); if (t === 7) this.glow(-8.6, 0, 0.8);
      const g = guard;
      if (t === 0) this.tube('trim', [[2.6, -g * 0.8], [3.8, 0], [3, g]], 1, 0.8);
      if (t === 1) this.limb('trim', 3.4, -g, 3.4, g, 1.1);
      if (t === 2) this.limb('trim', 3.4, -g, 3.4, g, 1).orb('metal', 3.4, -g, 1.5).orb('metal', 3.4, g, 1.5);
      if (t === 3) this.tube('trim', [[1.8, -g * 0.8], [3.8, -g * 0.4], [4, g * 0.4], [1.8, g * 0.8]], 1.3, 1.3);
      if (t === 4) for (const s of [-1, 1]) this.tube('trim', [[3, 0], [3, s * g * 0.6], [6, s * g]], 1.3, 0.6);
      if (t === 5) for (const s of [-1, 1]) this.tube('metal', [[3.4, 0], [4.4, s * g * 0.5], [2.6, s * g * 0.9], [5.4, s * (g + 1)]], 1.5, 0.8);
      if (t === 6) for (const s of [-1, 1]) this.poly('metal', [[2, 0], [2.6, s * g * 0.7], [5.4, s * (g + 1)], [4.8, s * 1]]);
      if (t === 7) for (const s of [-1, 1]) this.tube('metal', [[3, 0], [2, s * g * 0.7], [4.4, s * (g + 0.6)], [7.6, s * g * 0.75]], 1.5, 0.5);
      if (t === 5) this.orb('gem', 3.8, 0, 1.3); if (t === 7) this.glow(3.6, 0, 1, hi ? 4 : 0);
      return this;
    }
  };

  const SWORDS = [
    [[4, 2.3], [11, 2.5], [12.2, 1.6], [13.6, 2.5], [21, 2.2], [22, 1.1], [24.6, 1.7], [25.4, 0]], [[4, 2.1], [24, 2], [28.4, 0]], [[4, 2.5], [25, 2.1], [30, 0]],
    [[4, 2], [10, 1.7], [18, 3.5], [23, 2.9], [28.5, 0]], [[4, 2.2], [8, 3.1], [9, 1.9], [13, 3.1], [14, 1.9], [18, 3], [19, 1.8], [23, 2.6], [24, 1.5], [29, 0]],
    [[4, 3.2], [7, 2.4], [22, 2.7], [25, 3.5], [30, 0]], [[4, 2], [9, 3.6], [23, 2.7], [30.5, 0]], [[4, 2.6], [7, 3.5], [10, 2.1], [13, 3.4], [16, 2], [19, 3.1], [22, 1.8], [25, 2.5], [31, 0]]
  ];
  const DAGGERS = [
    [[4, 2], [9, 2.1], [10.4, 1.2], [12, 2], [15, 0.7]], [[4, 1.9], [13, 1.8], [18, 0]], [[4, 2.1], [12, 1.7], [20, 0]], [[4, 1.8], [10, 2.7], [14, 2.3], [19, 0]],
    [[4, 2], [7, 2.7], [8, 1.6], [11, 2.4], [12, 1.5], [19, 0]], [[4, 2.8], [7, 1.9], [13, 2.5], [20, 0]], [[4, 1.8], [8, 3], [14, 2.2], [21, 0]], [[4, 2.3], [7, 3], [10, 1.7], [13, 2.4], [16, 1.3], [21, 0]]
  ];
  const SPEARS = [
    [[18, 1.2], [21, 2], [24, 1.6], [25, 0.8], [28, 0]], [[18, 1], [21, 2.8], [30, 0]], [[17, 1.2], [20, 2.2], [27, 1.9], [32, 0]], [[17, 1.2], [20, 3.8], [24, 3.4], [31, 0]],
    [[17, 1.2], [19, 3.4], [21, 1.5], [22, 3.1], [24, 1.4], [25, 2.6], [31, 0]], [[17, 1.4], [19, 2.6], [22, 2], [25, 2.9], [32, 0]], [[17, 1.2], [21, 3.5], [25, 2.6], [33, 0]], [[17, 1.4], [20, 3], [23, 1.8], [26, 2.4], [32, 0]]
  ];
  const SPADES = [
    [[14, 1.8], [14.6, 5], [21, 5.2], [24.4, 4.4], [27, 2.6], [28.4, 0.8]], [[14, 2], [15, 5], [23, 5], [27, 3.2], [28.4, 0]], [[14, 2], [15, 5.2], [22, 5], [26, 3.4], [30, 0]], [[14, 3], [16, 5.8], [20, 5.6], [25, 3.4], [29.6, 0]],
    [[13, 1.6], [16, 3], [20, 5.6], [25, 5.8], [28, 4.2], [28.4, 0]], [[14, 2.6], [14.6, 5.6], [18, 4.8], [23, 5.4], [27, 3.4], [30, 0]], [[14, 2], [18, 5.6], [24, 4.6], [31, 0]], [[13, 3.4], [18, 6], [28, 3.4], [29.6, 2.4], [29.6, 0]]
  ];

  const WEAPONS = {
    sword(a, t) {
      const hi = a.hi; a.blade('metal', SWORDS[t]);
      if (hi && (t === 1 || t === 2 || t === 5)) a.line('trim', [[5, 0], [t === 1 ? 14 : 21, 0]], 0.7);
      if (hi && t === 0) { a.rust([[7, 1.2, 1.3], [10, -1.6, 0.9], [15.4, 0.9, 1.6], [19.6, -1.1, 1.1], [23, 0.6, 0.8]]).line('#5a2f22', [[16, 1.8], [17.6, -0.4], [18.4, 0.4]], 0.4); }
      if (hi && t === 4) for (const u of [9, 14, 19]) a.line('trim', [[u, -1], [u + 1.6, 0.8]], 0.4);
      if (t === 5) { a.line('#e9f0f2', [[5, 0], [28, 0]], hi ? 1.2 : 0.9); if (hi) for (const u of [8, 12, 16]) a.orb('gem', u, 0, 0.7); }
      if (t === 6) a.streak([[8, 0], [27, 0]], hi ? 0.4 : 0.6);
      if (t === 7) { a.streak([[6, 0], [12, 0.4], [18, -0.4], [28, 0]], hi ? 0.7 : 0.9); if (hi) a.glow(28, 0, 0.5, 5).glow(17, -0.2, 0.5, 6); }
      a.hilt(t === 5 || t === 7 ? 6 : 5.4);
    },
    dagger(a, t) {
      a.blade('metal', DAGGERS[t]);
      if (a.hi && t < 3) a.line('trim', [[5, 0], [11, 0]], 0.6);
      if (t === 0) a.rust([[6, 1, 1.1], [9.4, -1, 0.9], [12.6, 0.8, 1]]);
      if (t === 2 && a.hi) a.line('#7dbb52', [[13, -0.6], [18, 0]], 0.5);
      if (t === 5) a.line('#e9f0f2', [[5, 0], [18, 0]], 0.9);
      if (t === 6 || t === 7) a.streak([[6, 0], [11, t === 7 ? 0.4 : 0], [18, 0]], 0.6); if (t === 7 && a.hi) a.glow(18, 0, 0.5, 5);
      a.hilt(4);
    },
    axe(a, t) {
      const hi = a.hi, dbl = t === 3 || t === 5 || t === 7, r = [7.4, 7.6, 8.6, 7.6, 8.8, 8, 9.4, 8.6][t], h = [4.4, 5, 5.6, 5.4, 6, 6.2, 6.4, 6.2][t];
      a.haft(-13, 26, 1.35);
      for (const s of dbl ? [-1, 1] : [-1]) {
        const c = 21, e = [[c + 2, s], [c + 2.4, s * 3], [c + h, s * (r - 2)], [c + h * 0.55, s * (r - 0.3)], [c, s * r], [c - h * 0.55, s * (r - 0.3)], [c - h, s * (r - 2)], [c - 2.4, s * 3], [c - 2, s]];
        if (t === 0) e.splice(4, 1, [c + 0.9, s * r], [c + 0.3, s * (r - 1.1)], [c - 0.6, s * r]);         // one chip out of the edge
        if (t === 4) e.splice(3, 3, [c + h * 0.7, s * (r - 1.6)], [c + h * 0.45, s * r], [c + h * 0.2, s * (r - 1.4)], [c, s * (r + 0.3)], [c - h * 0.25, s * (r - 1.4)], [c - h * 0.5, s * r], [c - h * 0.7, s * (r - 1.6)]);
        if (t === 7) { e[2] = [c + h + 0.3, s * (r - 0.6)]; e[6] = [c - h - 2, s * (r - 1)]; e[1] = [c + 1.6, s * 4]; e[7] = [c - 1.6, s * 4]; }
        a.poly('metal', e);
        // honed edge
        a.poly('metal', [[c + h, s * (r - 2)], [c + h * 0.55, s * (r - 0.3)], [c, s * r], [c - h * 0.55, s * (r - 0.3)], [c - h, s * (r - 2)], [c - h * 0.5, s * (r - 2.2)], [c, s * (r - 1.9)], [c + h * 0.5, s * (r - 2.2)]], { bevel: 0, edge: false, light: s < 0 ? 0.9 : 0.5, clip: true });
        if (t === 0) a.rust([[c + 2.2, s * 4.4, 1.5], [c - 2.4, s * 5.4, 1.2], [c - 0.6, s * 2.8, 1], [c + 3.2, s * 6.2, 0.7]]);
        if (t === 2 && hi) a.orb('dark', c, s * 4, 0.8, { bevel: 0 });
        if (t === 5) a.orb('gem', c, s * 3.6, hi ? 1.1 : 1);
        if (t === 6) a.streak([[c - 3, s * 5], [c, s * 3], [c + 3, s * 5]], 0.5);
        if (t === 7) a.streak([[c + h, s * (r - 2.4)], [c, s * (r - 3)], [c - h, s * (r - 2.4)]], 0.6);
      }
      if (!dbl) a.poly('metal', [[23, 0.8], [23.4, 3.4], [18.6, 3.4], [19, 0.8]], { dark: 0.3 });
      a.limb('trim', 18.6, 0, 23.4, 0, 1.9);
      if (hi && t < 3) a.orb('dark', 21, 0, 0.6);
      if (t === 5 || t === 3) a.blade('metal', [[24, 1.4], [26, 1.7], [30, 0]]);
      if (t === 7) a.glow(21, 0, 1.1, hi ? 7 : 4);
      if (t === 0) for (const u of [18, 20.5, 23]) a.line('wrap', [[u, -1.9], [u + 0.8, 1.9]], 0.8);
    },
    mace(a, t) {
      const hi = a.hi, spikes = (c, u, r0, r1, n, w, mat) => { for (let i = 0; i < n; i++) { const g = i / n * 6.283 + 0.4, x = Math.cos(g), y = Math.sin(g); a.poly(mat || 'metal', [[u + x * r0 - y * w, y * r0 + x * w], [u + x * r1, y * r1], [u + x * r0 + y * w, y * r0 - x * w]]); } };
      if (t !== 0) a.haft(-12, 18, 1.4);
      if (t === 0) { a.poly('wood', [[-12, -1.3], [2, -1.5], [12, -2.4], [18, -4.2], [25, -4.6], [28.4, -2.8], [28.8, 1.8], [26, 4.4], [18, 3.8], [12, 2.2], [2, 1.4], [-12, 1.3]]); if (hi) a.orb('dark', 20, 0.8, 1.4).orb('wood', 20, 0.8, 0.8).line('dark', [[4, 0.4], [16, 0.8]], 0.3); for (const [u, v, x, y] of [[17, -4, 18, -7], [22, -4.4, 24, -7.6], [20, 4, 21, 7], [25, 4.2, 27.6, 6.6], [28, -1, 31, -1.6]]) a.limb('metal', u, v, x, y, 0.9, 0.35, { light: 0.3 }); }
      if (t === 1) { for (const v of [-5, 5]) a.poly('metal', [[15, v * 0.2], [18, v], [24, v * 1.1], [28, v * 0.4], [28, 0], [15, 0]], { light: v < 0 ? 0.3 : -0.3 }); for (const v of [-2.7, 2.7]) a.line('dark', [[17.4, v * 0.8], [24, v], [27, v * 0.5]], hi ? 0.5 : 0.9, { clip: true }); a.limb('metal', 16, 0, 27.6, 0, 1.7, 1.4, { light: 0.5 }).orb('trim', 28.6, 0, 1.4); }
      if (t === 2) { spikes(0, 22.4, 4, 8.4, 8, 1.5, 'trim'); a.orb('metal', 22.4, 0, 5.2); a.poly('trim', [[21, -1.2], [22.4, -3], [24, -1], [22.4, 0.6]], { light: 0.5 }); }
      if (t === 3) { a.poly('metal', [[14, -1.8], [17, -4.6], [21, -5.6], [26, -5], [28.6, -2.4], [28.6, 2.4], [26, 5], [21, 5.6], [17, 4.6], [14, 1.8]]); for (const v of [-2.8, 0, 2.8]) a.line('dark', [[17, v * 0.7], [22, v * 1.1], [27.4, v * 0.6]], hi ? 0.5 : 0.8); a.limb('trim', 15.6, -3.2, 15.6, 3.2, 0.9); }
      if (t === 4) { a.limb('metal', 15.6, -1.4, 15.6, 1.4, 2.4); a.orb('metal', 23, 0, 6); for (const v of [-2.4, 2.4]) a.orb('dark', 20.8, v, hi ? 1.7 : 1.5, { bevel: 0 }); a.orb('dark', 18, 0, 0.8, { bevel: 0 }); if (hi) { for (const v of [-1.4, 0, 1.4]) a.line('dark', [[14, v], [15.6, v]], 0.35); a.line('trim', [[28, -1], [25, -0.4], [25.4, 1.4]], 0.3); a.glow(20.8, -2.4, 0.5, 3, '#ff6a4a').glow(20.8, 2.4, 0.5, 3, '#ff6a4a'); } }
      if (t === 5) { a.orb('metal', 20.6, 0, 5.4); a.limb('trim', 20.6, -5, 20.6, 5, 0.9); a.orb('gem', 20.6, 0, 1.6); for (const v of [-4.4, 0, 4.4]) a.poly('metal', [[24, v - 1.7], [29.6 - Math.abs(v) * 0.2, v * 1.2], [24, v + 1.7]]).orb('trim', 29.6 - Math.abs(v) * 0.2, v * 1.2, 0.8); }
      if (t === 6) { for (const [v, l, w] of [[-5, 26, 1.9], [5, 25, 1.9], [-2, 29, 2.2], [2.4, 28, 2.2], [0, 31, 2.6]]) a.poly('metal', [[16, v * 0.2 - 1], [l - 5, v - w], [l, v * 1.2], [l - 5, v + w], [16, v * 0.2 + 1]], { light: v < 0 ? 0.3 : -0.2 }); a.limb('trim', 16, -2, 16, 2, 1.6); a.streak([[20, 0], [28, 0]], 0.6); if (hi) a.glow(22, 0, 1, 9); }
      if (t === 7) { a.orb('dark', 22.6, 0, 4.4); a.glow(22.6, 0, hi ? 2.8 : 2.6, hi ? 9 : 7); for (const s of [-1, 1]) a.tube('metal', [[15, s], [18, s * 5.4], [24, s * 6.4], [29, s * 2.4]], 1.7, 0.6); if (hi) a.tube('metal', [[15, 0], [18, 0.6], [21, 1.2]], 1.6, 0.7); }
    },
    spear(a, t) {
      const hi = a.hi; a.haft(-15, 18, 1.2);
      if (t === 2) a.limb('metal', 18.4, -4.4, 18.4, 4.4, 0.9);
      if (t === 5) for (const s of [-1, 1]) a.tube('metal', [[17.4, s], [18, s * 4.6], [23, s * 5.2], [26.4, s * 4.4]], 1.3, 0.5);
      if (t === 7) for (const s of [-1, 1]) a.tube('metal', [[16, s], [17, s * 4], [21, s * 4.8], [24.6, s * 3.2]], 1.3, 0.4);
      a.blade('metal', SPEARS[t]);
      a.limb('trim', 15, 0, 18, 0, 1.5, 1.7);
      if (t === 0) for (const u of [14.6, 16.4, 18.2]) a.line('wrap', [[u, -1.7], [u + 0.7, 1.7]], 0.8);
      if (t === 1 || t === 3 || t === 4) a.tube(t === 3 ? '#a3372c' : 'wrap', [[14.4, 1], [12.4, 3], [9.6, 2.8]], 1.3, 0.5);
      if (t === 5) a.orb('gem', 18, 0, 1.2).line('#e9f0f2', [[20, 0], [30, 0]], 0.8);
      if (t >= 6) a.streak([[19, 0], [30, 0]], 0.6); if (t === 7 && hi) a.glow(30, 0, 0.5, 5);
    },
    staff(a, t) {
      const hi = a.hi, f = a.M.flame, halo = hi ? 9 : 5;
      if (t === 0) { a.tube('wood', [[-15, 0.4], [-2, -0.5], [8, 0.6], [16, -0.4], [21, -3.4], [26, -3.6], [28.4, 0.6], [25.6, 4], [22, 2.4]], 1.4, 0.8); a.tube('wood', [[14, 0], [17, 3], [18, 5.6]], 1, 0.4); a.glow(24, 0, 1.5, halo, f); if (hi) a.line('wrap', [[12, -1.2], [13, 1.4]], 0.7).line('wrap', [[13.4, -1.2], [14.4, 1.4]], 0.7); return; }
      a.haft(-15, 17, 1.25);
      if (t === 1) { a.ring('metal', 23, 0, 5.4, 1.5); a.limb('trim', 16.6, 0, 18, 0, 1.8); a.glow(23, 0, 1.6, halo, f); for (const s of [-1, 1]) a.ring('trim', 21, s * 6.6, 1.7, 0.7); }
      if (t === 2) { a.limb('trim', 17, 0, 18.4, 0, 2, 3.2); a.glow(22.6, 0, 1.9, halo, f); for (const v of [-3.6, 0, 3.6]) a.tube('metal', [[18, v * 0.6], [22, v], [26.4, v * 0.6]], 0.7, 0.7); a.limb('metal', 26.6, -2.4, 26.6, 2.4, 1.1).orb('trim', 28.6, 0, 1.2); }
      if (t === 3) { for (const s of [-1, 1]) a.tube('metal', [[17, 0], [18.4, s * 4.4], [23, s * 6], [28, s * 3.4]], 1.7, 0.6); a.orb('metal', 23, 0, 2.6).orb('trim', 23, 0, 1.4); a.glow(23, 0, 1, halo, f); }
      if (t === 4) { a.limb('metal', 18, -1.2, 18, 1.2, 1.9); a.orb('metal', 23.6, 0, 5); for (const s of [-1, 1]) { a.tube('trim', [[25, s * 4], [27.4, s * 7], [30.4, s * 6]], 1.4, 0.4); a.orb('dark', 22, s * 2, 1.5, { bevel: 0 }); a.glow(22, s * 2, 0.8, halo * 0.6, f); } a.orb('dark', 19.8, 0, 0.7, { bevel: 0 }); }
      if (t === 5) { for (let i = 0; i < 8; i++) { const g = i / 8 * 6.283, x = Math.cos(g), y = Math.sin(g); a.limb('metal', 23.4 + x * 4, y * 4, 23.4 + x * (i % 2 ? 6 : 7.6), y * (i % 2 ? 6 : 7.6), 1.1, 0.5); } a.ring('metal', 23.4, 0, 4.2, 1.5); a.orb('gem', 23.4, 0, 2.2); a.glow(23.4, 0, 1.1, halo, f); }
      if (t === 6) { for (const [v, l, w] of [[-4, 26, 1.6], [4, 25, 1.6], [0, 31, 2.8]]) a.poly('metal', [[18, v * 0.3 - 0.8], [l - 5, v - w], [l, v * 1.2], [l - 5, v + w], [18, v * 0.3 + 0.8]], { light: v < 0 ? 0.3 : 0 }); a.limb('trim', 17.4, -1.6, 17.4, 1.6, 1.3); a.streak([[21, 0], [28.6, 0]], 0.8); a.glow(24.4, 0, 1, halo, f); }
      if (t === 7) { for (const s of [-1, 1]) a.tube('metal', [[15, 0], [17, s * 4], [22, s * 6], [27, s * 4.4], [29.6, s * 1.4]], 1.6, 0.5); a.orb('#efe3cf', 22.6, 0, 3.5); a.glow(22.6, 0, 1.7, halo, f); a.streak([[21, 0], [24.4, 0]], 0.5, '#1a0c28'); }
    },
    spade(a, t) {
      const hi = a.hi;
      // T handle
      a.limb('wood', -13.4, -3.8, -13.4, 3.8, 1.3); a.haft(-12, 15, 1.35);
      if (t === 4) a.orb('wood', -13.4, -3.8, 1.6).orb('wood', -13.4, 3.8, 1.6);
      a.poly('metal', SPADES[t].map(q => [q[0], -q[1]]).concat(SPADES[t].map(q => [q[0], q[1]]).reverse()), { bevel: hi ? 6 : 2 });
      const inner = SPADES[t].map(q => [q[0] + (q[0] < 20 ? 1.6 : -1.8), q[1] * 0.62]);
      if (hi || t !== 0) a.poly('metal', inner.map(q => [q[0], -q[1]]).concat(inner.map(q => [q[0], q[1]]).reverse()), { bevel: 0, edge: false, dark: hi ? 0.45 : 0.6, clip: true });
      if (hi && t === 0) {        // the borrowed spade: honest iron under the rust, a spine down the middle, a chip and a crack
        a.poly('metal', [[14.5, -5], [16, -5.1], [16, -1.6], [14.5, -1.6]], { bevel: 1, light: 0.5, clip: true }).poly('metal', [[14.5, 1.6], [16, 1.6], [16, 5.1], [14.5, 5]], { bevel: 1, light: 0.2, clip: true });
        a.rust([[17.8, 3.6, 1.6], [20.4, -3.4, 1.8], [22.8, 1.9, 1.3], [25.6, -1.1, 1.1], [18.4, -1.6, 0.7], [24.6, 3.2, 1]]);
        a.line('#c9beb4', [[17, 0], [24.4, 0]], 0.7, { clip: true }).line('#4a3a38', [[17, 0.7], [24.4, 0.6]], 0.35, { clip: true }).line('#3b2a26', [[27.6, 1.2], [25.4, 1.7], [24.6, 1]], 0.4, { clip: true });
        for (const [u, v, q] of [[26.6, 0.4, 0.9], [27.2, -0.6, 0.7]]) a.orb('#5d4230', u, v, q, { bevel: 2, edge: false, tex: grain, clip: true });
      }
      // earth still on it, on the plain ones
      if (hi && t > 0 && t < 4) for (const [u, v, q] of [[25.2, -1.6, 1.3], [26.4, 0.2, 1.4], [25, 1.6, 1.1], [23.4, 0.6, 0.6], [22, -2, 0.45], [21, 1.8, 0.4]]) a.orb('#6b4a34', u, v, q, { bevel: 2, edge: false, tex: grain, clip: true });
      if (t === 5) { a.orb('trim', 20.6, 0, hi ? 2 : 1.7); if (hi) { a.orb('dark', 20.2, -0.8, 0.5, { bevel: 0 }).orb('dark', 20.2, 0.8, 0.5, { bevel: 0 }); a.line('trim', [[24, -2], [26, 0], [24, 2]], 0.5); } else a.px('gem', 20.6, 0); }
      if (t === 4 && hi) a.line('trim', [[17, 0], [27, 0.6]], 0.8).line('trim', [[24, -4], [27, -3]], 0.4);
      if (t === 6) a.streak([[18, 0], [28, 0]], 0.5);
      if (t === 7) { a.streak([[17.4, 0], [26, 0]], 0.7); a.streak([[20, -2.4], [20, 2.4]], 0.7); if (hi) a.glow(20, 0, 0.8, 8); }
      a.limb('trim', 12, 0, 17, 0, 1.9, 1.3);
      if (hi && t < 3) a.orb('dark', 13.4, 0, 0.45, { bevel: 0 });
    }
  };
  Pen.prototype.ring = function (c, u, v, r, w) { const q = this.map(u, v), s = q[2]; this.p.part(this.col(c), g => { g.ellipse(q[0], q[1], (r + w / 2) * s, (r + w / 2) * s, 0, 0, 7); g.closePath(); g.moveTo(q[0] + (r - w / 2) * s, q[1]); g.ellipse(q[0], q[1], (r - w / 2) * s, (r - w / 2) * s, 0, 7, 0, true); }, this.opt(c)); return this; };
  Pen.prototype.px = function (c, u, v) { const q = this.map(u, v); this.p.px(q[0], q[1], this.col(c), 2, 2); return this; };

  MD.WeaponArt = {
    draw(p, type, tier, map, hi) { const t = MD.clamp(tier | 0, 0, 7), a = new Pen(p, MATS[t], map, hi); a.tier = t; (WEAPONS[type] || WEAPONS.spade)(a, t); return a; },
    Pen, FIT: {}
  };

  /* ---------- armour, 32x32 ---------- */
  const B = { bevel: 3, edge: false }, FLAT = { bevel: 0, edge: false, dither: 0 }, H = o => Object.assign({}, o && o.bevel === 0 ? FLAT : B, o);
  const eyes = (p, M, a, r) => a.forEach(q => p.glow(q[0], q[1], r || 1, M.glow || M.flame));
  const ART = {
    helm(p, t, M) {
      const m = M.metal, sh = H({ sheen: M.sheen, bevel: 5 });
      if (t === 0) {      // a pot, the right way up for once
        p.poly([[8, 23], [24, 23], [22.4, 29.4], [9.6, 29.4]], M.wrap, H({ tex: grain })); p.poly([[10.6, 23], [21.4, 23], [19.6, 28], [12.4, 28]], M.dark, FLAT); p.mirror(16, () => p.part('#5e4c44', g => { g.lineWidth = 1.8; g.moveTo(6, 12); g.lineTo(2.8, 12); g.lineTo(2.8, 16.4); g.lineTo(6, 16.4); g.stroke(); return 'stroked'; }, H({ bevel: 1 })));
        p.poly([[8.4, 4], [23.6, 4], [26, 7.4], [26.4, 21], [5.6, 21], [6, 7.4]], '#8f8078', H({ bevel: 5, sheen: 0.3, dither: 0.7 })); p.rect(4.4, 20.4, 23.2, 3, '#a89a90', H({ bevel: 1, sheen: 0.3 })); p.poly([[17, 7], [22, 8.6], [22.4, 13.4], [18, 14.6], [15.6, 11]], '#54443e', H({ bevel: 0, clip: true })); p.line([[16, 11.6], [18.4, 15], [22.4, 13.8]], 1, '#cbbcb0'); p.line([[17.6, 9], [20, 11.6]], 1, '#75665e'); for (const [x, y, w] of [[8, 16, 3], [10, 18, 2], [23, 17, 2], [9, 6, 2]]) p.px(x, y, '#96583a', w, 1); return;
      }
      if (t === 1) { p.poly([[9, 20], [23, 20], [21.6, 28], [10.4, 28]], M.dark, FLAT); p.mirror(16, () => { p.poly([[4.6, 20], [10.6, 20.6], [11.4, 26.4], [8.4, 29.4], [5.4, 26]], M.wrap, H({ light: 0.15 })); p.px(8, 25, '#d8dade', 1, 1); }); p.blob([[16, 4], [24, 8], [27, 17], [27, 20], [16, 22], [5, 20], [5, 17], [8, 8]], m, sh); p.rect(15, 4, 2.4, 16, M.trim, H({ bevel: 1, light: 0.3 })); p.limb(5, 20, 27, 20, 2, 2, M.trim, B); p.poly([[14, 19], [18, 19], [17.6, 26], [16, 27.4], [14.4, 26]], M.trim, H({ light: 0.3 })); for (const x of [6, 10, 21, 25]) p.px(x, 19, '#d8dade'); return; }
      if (t === 2) { p.poly([[7, 6], [16, 3], [25, 6], [26, 27], [16, 30], [6, 27]], m, sh); p.poly([[16, 3], [25, 6], [26, 27], [16, 30]], m, H({ bevel: 0, dark: 0.6 })); p.rect(8, 13, 16, 3, M.dark, FLAT); p.rect(15, 6, 2, 22, M.trim, FLAT); p.rect(8, 11, 16, 1, '#e9f0f2', FLAT); for (const y of [20, 23, 26]) { p.px(19, y, M.dark, 2, 1); p.px(22, y - 1, M.dark, 1, 1); } p.blob([[15.6, 5], [17, 2.2], [22, 1.6], [27, 4], [29, 9], [28, 14], [26, 9.4], [22.6, 5.4]], '#a8442f', H({ bevel: 2 })); return; }
      if (t === 3) { p.blob([[6, 7.4], [10, 2.6], [19, 2], [26.4, 7], [29, 16], [27.6, 24], [25, 14], [20, 7], [12, 6]], '#a3372c', H({ bevel: 3 })); p.blob([[15, 5], [23, 9], [25, 18], [24, 29], [18, 30], [16, 24], [13, 30], [7, 28], [6, 16], [8, 8]], m, sh); p.poly([[7, 15], [13, 16], [13, 19], [8, 18]], M.dark, FLAT); p.poly([[17, 16], [23, 15], [22, 18], [17, 19]], M.dark, FLAT); p.rect(14, 19, 2, 11, M.dark, FLAT); p.line([[7, 13], [14, 13], [23, 13]], 1, M.trim); return; }
      if (t === 4) { p.mirror(16, () => p.tube([[8, 11], [4, 9.4], [3, 3]], 2.6, 0.7, M.trim, B)); p.blob([[16, 4], [25, 8], [27, 16], [24, 22], [22, 28], [16, 29], [10, 28], [8, 22], [5, 16], [7, 8]], m, H({ bevel: 7 })); p.ellipse(11.5, 17, 3, 3.4, M.dark, FLAT); p.ellipse(20.5, 17, 3, 3.4, M.dark, FLAT); p.poly([[16, 20], [18, 23], [14, 23]], M.dark, FLAT); for (const x of [12, 15, 18]) p.rect(x, 26, 1, 3, M.dark, FLAT); p.line([[18, 5], [17, 8], [19, 10]], 1, M.trim); return; }
      if (t === 5) { p.mirror(16, () => { p.poly([[7, 16], [1.6, 12], [1.6, 3], [5.6, 6], [9, 12]], M.trim, B); p.line([[3.4, 6.4], [7, 13]], 1, m); p.line([[2.6, 10], [6, 15]], 1, m); }); p.blob([[16, 4], [24, 9], [26, 18], [24, 28], [19, 29], [18, 20], [14, 20], [13, 29], [8, 28], [6, 18], [8, 9]], m, sh); p.poly([[8, 17], [24, 17], [22, 20], [10, 20]], M.dark, FLAT); p.poly([[14, 17], [18, 17], [17, 26], [15, 26]], m, B); p.ellipse(16, 11, 2.6, 3, M.gem, H({ sheen: 1 })); p.limb(7, 15, 25, 15, 1, 1, M.trim, B); return; }
      if (t === 6) { for (const [x, y, l] of [[7, 12, 10], [11.5, 9, 9], [20.5, 9, 9], [25, 12, 10], [16, 8, 9]]) { p.poly([[x - 2.6, y + 3], [x + (x - 16) * 0.2, y - l + 1], [x + 2.6, y + 3]], m, H({ light: x < 16 ? 0.4 : -0.3, sheen: 0.6 })); } p.blob([[16, 9], [25, 13], [26, 20], [24, 29], [19, 30], [17, 24], [15, 24], [13, 30], [8, 29], [6, 20], [7, 13]], M.trim, H({ bevel: 5, sheen: 0.8 })); p.poly([[9, 18], [15, 20], [14, 23], [9, 21]], M.dark, FLAT); p.poly([[23, 18], [17, 20], [18, 23], [23, 21]], M.dark, FLAT); p.poly([[16, 11], [19, 14], [16, 18], [13, 14]], m, H({ light: 0.3, sheen: 1 })); eyes(p, M, [[12, 20.5], [20, 20.5]]); return; }
      p.mirror(16, () => p.tube([[8, 11], [3.6, 8.4], [4, 4.4], [7.6, 2.6]], 2.6, 0.7, M.metal, B)); p.blob([[16, 4], [24, 9], [27, 20], [28, 30], [4, 30], [5, 20], [8, 9]], M.metal, H({ bevel: 6 })); p.blob([[16, 11], [22, 15], [22, 24], [16, 30], [10, 24], [10, 15]], M.dark, FLAT); eyes(p, M, [[13, 19], [19, 19]], 1.5); p.line([[16, 5], [16, 10]], 1, M.wrap);
    },
    chest(p, t, M) {
      const m = M.metal, sh = o => H(Object.assign({ sheen: M.sheen, bevel: 5 }, o));
      const body = [[9, 4], [13, 7], [19, 7], [23, 4], [27, 8], [25, 14], [25, 22], [26, 28], [16, 30], [6, 28], [7, 22], [7, 14], [5, 8]];
      const neck = () => p.ellipse(16, 5, 4.4, 3, M.dark, FLAT);
      if (t === 0) { p.mirror(16, () => p.poly([[8, 4], [1, 11], [3, 16], [9, 13]], '#97825c', H({ tex: grain }))); p.poly([[9, 4], [23, 4], [25, 14], [24, 29], [21, 27], [18, 30], [15, 27], [11, 30], [8, 27], [7, 14]], '#a08a62', H({ bevel: 5, tex: grain })); neck(); p.line([[7, 19], [25, 19]], 2, '#5a4532'); p.line([[17, 19], [18, 25]], 1, '#5a4532'); p.rect(18, 10, 5, 5, '#7a5a44', FLAT); p.px(17, 11, '#e0cf9c'); p.px(23, 13, '#e0cf9c'); p.px(20, 9, '#e0cf9c'); return; }
      if (t === 1) { const mail = (x, y) => ((x + (y >> 1) * 2) % 4 < 2 ? 0.7 : -0.7); p.mirror(16, () => p.poly([[8, 4], [1, 10], [3, 17], [9, 14]], m, H({ tex: mail }))); p.poly([[9, 4], [23, 4], [25, 14], [25, 29], [7, 29], [7, 14]], m, H({ bevel: 5, tex: mail })); neck(); p.rect(7, 19, 18, 3, M.wrap, B); p.rect(14, 18, 4, 5, M.trim, B); return; }
      if (t === 2) { p.mirror(16, () => p.ellipse(6, 10, 5, 5, M.trim, sh({ light: 0.2 }))); p.poly(body, m, sh()); p.poly([[16, 7], [23, 5], [26, 9], [25, 28], [16, 30]], m, H({ bevel: 0, dark: 0.55, clip: true })); neck(); p.line([[8, 17], [16, 21], [24, 17]], 1, M.dark); p.line([[8, 23], [16, 26], [24, 23]], 1, M.dark); p.line([[16, 9], [16, 29]], 1, '#eef4f8'); p.mirror(16, () => p.line([[2, 11], [9, 11]], 1, M.dark)); return; }
      if (t === 3) { p.poly(body, m, sh({ bevel: 6 })); neck(); p.mirror(16, () => { p.ellipse(11.6, 12.6, 4.2, 3.4, m, sh({ bevel: 3 })); p.ellipse(13.4, 18.6, 2.3, 1.7, m, B); p.ellipse(13.4, 22.4, 2.3, 1.7, m, B); p.line([[8, 5], [12, 8]], 1, M.trim); }); p.line([[16, 11], [16, 25]], 1, '#7a4a26'); for (let x = 7; x < 26; x += 4) p.poly([[x, 26], [x + 3, 26], [x + 2.6, 31], [x + 0.4, 31]], '#a3372c', B); p.line([[7, 26], [25, 26]], 1, M.trim); return; }
      if (t === 4) { p.poly(body, '#5b3438', H({ bevel: 4 })); neck(); p.mirror(16, () => { for (let i = 0; i < 4; i++) p.tube([[15.5, 10 + i * 4.6], [10, 9 + i * 4.6], [7.6, 13 + i * 4.4]], 1.7, 1, m, H({ bevel: 2 })); p.tube([[9, 7], [4, 5], [2, 9]], 2.4, 1, M.trim, B); }); p.limb(16, 9, 16, 27, 1.7, 1.4, m, B); return; }
      if (t === 5) { p.mirror(16, () => { p.ellipse(6, 9, 5.4, 4.6, m, sh()); p.line([[1, 11], [10, 12]], 1, M.trim); }); p.poly(body, m, sh()); neck(); p.poly([[9, 6], [16, 12], [23, 6], [24, 9], [16, 15], [8, 9]], M.trim, H({ bevel: 2 })); p.rect(7, 22, 18, 2, M.wood, FLAT); p.ellipse(16, 18.6, 2.8, 2.8, M.gem, H({ sheen: 1 })); p.mirror(16, () => p.line([[9, 14], [11, 19], [9, 26]], 1, '#a67a2c')); return; }
      if (t === 6) { p.mirror(16, () => { p.poly([[4, 13], [1.6, 4], [7, 7], [10, 12]], m, H({ sheen: 1, light: 0.2 })); p.poly([[7, 11], [6, 1.6], [12, 8]], m, H({ sheen: 1 })); }); p.poly(body, M.trim, sh()); neck(); p.poly([[16, 9], [22, 14], [20, 23], [16, 28], [12, 23], [10, 14]], m, H({ bevel: 0, light: 0.1 })); p.poly([[16, 9], [16, 28], [12, 23], [10, 14]], m, H({ bevel: 0, light: 0.8 })); p.poly([[16, 17], [20, 23], [16, 28]], m, H({ bevel: 0, dark: 0.6 })); p.glow(16, 15, 1, M.glow, 5); return; }
      p.mirror(16, () => { p.tube([[9, 7], [5, 7], [2.6, 2.6]], 3.4, 0.6, m, B); p.poly([[8, 6], [2, 13], [3, 24], [9, 18]], M.trim, H({ light: 0.4 })); }); p.poly([[9, 4], [23, 4], [25, 14], [27, 30], [23, 28], [20, 31], [16, 28], [12, 31], [9, 28], [5, 30], [7, 14]], m, H({ bevel: 5 })); neck(); p.part(M.dark, c => { c.moveTo(8, 15); c.quadraticCurveTo(16, 8, 24, 15); c.quadraticCurveTo(16, 22, 8, 15); }, FLAT); p.glow(16, 15, 2.2, M.glow, 6); p.glowPath('#1a0c28', c => c.rect(15.5, 13.5, 1, 3)); p.line([[16, 20], [16, 27]], 1, M.wrap);
    },
    gloves(p, t, M) {
      const m = M.metal, soft = t === 0 ? M.wrap : t === 3 ? '#7a4a34' : t === 5 ? M.wood : t === 7 ? M.trim : M.wrap, plate = t === 0 ? '#a5946c' : m;
      p.with({ rot: 0.16, ox: 16, oy: 16, sx: 0.94, sy: 0.94 }, () => {
        const fg = [[8.6, 6], [12.6, 3], [16.8, 2.6], [21, 5]];
        fg.forEach(([x, y], i) => {
          p.limb(x, y + 1, x + 0.4, 15, 1.9, 2.1, t >= 4 && t !== 5 ? soft : plate, H({ sheen: M.sheen, bevel: 2, light: 0.1 }));
          if (t === 4 || t === 7) p.poly([[x - 1.6, y + 2], [x + 0.4, y - 3], [x + 1.8, y + 2]], m, H({ bevel: 1, light: 0.4 }));
          else if (t) { p.px(x - 1.6, y + 5, M.dark, 4, 1); p.px(x - 1.6, y + 9, M.dark, 4, 1); }
          else if (i % 2) p.rect(x - 2, y - 1.6, 4, 4, '#c69a7c', B);
        });
        p.limb(25.4, 12, 21, 19, 2, 2.6, t >= 4 && t !== 5 ? soft : plate, H({ sheen: M.sheen, bevel: 2 }));
        p.blob([[7, 13], [22, 12.4], [24, 18], [21, 23], [10, 23], [7, 18]], plate, H({ sheen: M.sheen, bevel: 4 }));
        if (t === 0) { for (const y of [14, 17, 20]) p.line([[7, y + 1], [22, y - 1]], 1, '#6e5d40'); }
        else if (t === 6) for (const x of [9, 13, 17, 21]) p.poly([[x - 1.8, 16], [x, 10], [x + 1.8, 16]], m, H({ sheen: 1, light: 0.4, bevel: 1 }));
        else p.line([[8, 16], [15, 14.6], [22, 15.4]], 1, t === 5 ? M.trim : M.dark);
        const w = t === 0 ? 0 : t === 2 || t === 5 ? 4 : 2.4;
        p.poly([[10, 22], [21, 22], [21 + w, 31], [10 - w, 31]], t === 0 ? '#7b6748' : t === 4 ? M.trim : t === 6 ? M.trim : plate, H({ sheen: M.sheen, bevel: 3, dark: 0.15 }));
        if (t === 1) for (const x of [10, 15, 20]) p.px(x, 26, '#d8dade');
        if (t === 2) p.line([[8, 28], [23, 28]], 1, M.dark);
        if (t === 3) { p.line([[8, 25], [23, 25]], 1, M.trim); p.line([[8, 28], [23, 28]], 1, M.trim); }
        if (t === 4) for (const x of [10, 14, 18, 22]) p.limb(x, 24, x, 30, 0.9, 0.7, m, FLAT);
        if (t === 5) { p.ellipse(15.6, 18.6, 2, 2, M.gem, H({ sheen: 1, bevel: 2 })); p.line([[7, 29], [25, 29]], 1, M.trim); }
        if (t === 6) p.glow(15.5, 19, 1, M.glow, 4);
        if (t === 7) { p.glowPath(M.glow, c => { c.lineWidth = 1; c.moveTo(15, 22); c.lineTo(14, 18); c.lineTo(10, 15); c.moveTo(14, 18); c.lineTo(18, 14); c.stroke(); return 'stroked'; }); }
      });
    },
    boots(p, t, M) {
      const m = M.metal, main = ['#8b7650', '#76502f', M.metal, '#7a4a34', '#7a4540', M.wood, M.trim, '#49326f'][t], boot = (dk) => {
        const o = H({ bevel: 4, dark: dk, sheen: t >= 2 ? M.sheen : 0, tex: t === 0 ? grain : null });
        if (t === 7) p.tube([[20, 25], [26, 25], [28, 21], [25, 19]], 3, 0.6, main, o);
        p.blob([[8, 3], [17, 3], [16.6, 13], [18, 18], [24, 20], [27, 24], [27, 28], [8, 28], [7, 16]], main, o);
        if (t !== 0) p.rect(6.6, 27, 21, 2.6, t === 5 ? m : M.dark, H({ bevel: 1, light: 0.2 }));
        if (t === 0) { for (const y of [6, 10, 14]) p.line([[7, y + 2], [17, y - 1]], 1.4, '#5d4b33'); p.ellipse(26, 26, 2, 2, '#c69a7c', B); p.line([[14, 20], [21, 26]], 1, '#5d4b33'); }
        if (t === 1) { p.rect(7, 3, 11, 3, M.wrap, B); p.poly([[21, 19], [26, 21], [28, 27], [20, 27]], m, H({ bevel: 3 })); p.line([[10, 11], [16, 12]], 1, '#d9b98a'); p.line([[10, 14], [16, 15]], 1, '#d9b98a'); }
        if (t === 2) { for (const y of [7, 12, 17]) p.line([[7, y + 1], [17, y]], 1, M.dark); p.line([[19, 19], [17, 27]], 1, M.dark); p.line([[23, 20], [21, 27]], 1, M.dark); p.poly([[8, 1], [17, 1], [18, 6], [7, 6]], m, H({ sheen: 0.6, light: 0.2 })); }
        if (t === 3) { p.blob([[8, 1], [18, 1], [17, 9], [17, 18], [12, 21], [9, 17], [9, 9]], m, H({ bevel: 4, sheen: 0.5 })); p.line([[13, 4], [13, 18]], 1, M.trim); p.line([[18, 21], [26, 25]], 1.4, m); }
        if (t === 4) { p.limb(12, 4, 13, 18, 2.6, 2, m, H({ bevel: 3 })); p.mirror(12, () => p.ellipse(9.8, 3, 2.4, 2.2, m, B)); for (const x of [18, 21.4, 24.8]) p.tube([[x - 2, 21], [x + 1, 23], [x + 2, 27]], 1.4, 1, m, H({ bevel: 1 })); }
        if (t === 5) { p.rect(7, 2, 11, 3.4, m, H({ sheen: 0.8 })); p.poly([[10, 14], [4.6, 13], [3.6, 5], [7, 8], [11, 9]], M.trim, B); p.line([[4.6, 9], [9, 13]], 1, m); p.poly([[21, 19], [27, 22], [28, 27], [19, 27]], m, H({ sheen: 0.8 })); p.ellipse(13, 10, 1.7, 1.7, M.gem, B); }
        if (t === 6) { p.poly([[7, 6], [10, -1], [13, 5], [16, 0], [18, 7], [13, 20]], m, H({ sheen: 1, bevel: 2 })); p.poly([[19, 19], [24, 15], [28, 25], [21, 27]], m, H({ sheen: 1, bevel: 2, light: 0.2 })); p.poly([[8, 22], [2, 19], [8, 26]], m, H({ sheen: 1, bevel: 1 })); }
        if (t === 7) { p.poly([[7, 2], [18, 2], [16, 9], [12, 5], [8, 9]], m, B); p.glowPath(M.glow, c => c.rect(8, 28, 19, 1)); p.glow(12.6, 14, 1.2, M.glow, 4); }
      };
      p.with({ x: 6.4, y: 1, sx: 0.84, sy: 0.84 }, () => boot(0.8)); p.with({ x: -2, y: 4.6, sx: 0.88, sy: 0.88 }, () => boot(0));
    },
    belt(p, t, M) {
      const m = M.metal, st = ['#a5946c', M.wrap, '#5f4030', '#7a4a34', M.wrap, M.wood, M.trim, M.trim][t];
      const band = (dy, w, c, o) => p.part(c, g => { g.lineWidth = w; g.moveTo(4.8, 11.6 + dy); g.quadraticCurveTo(16, 20.4 + dy, 27.2, 11.6 + dy); g.stroke(); return 'stroked'; }, H(o));
      p.part(M.dark, g => { g.lineWidth = 4; g.moveTo(4.4, 10); g.quadraticCurveTo(16, 4.6, 27.6, 10); g.stroke(); return 'stroked'; }, H({ bevel: 1 }));
      if (t === 0) { band(-1.4, 3, st, { bevel: 2, tex: (x) => (x % 3 ? 0.4 : -1) }); band(2.4, 3, st, { bevel: 2, tex: (x) => ((x + 1) % 3 ? 0.4 : -1) }); p.ellipse(16, 17, 4, 4, st, H({ tex: (x, y) => ((x + y) % 3 ? 0.4 : -0.8) })); p.tube([[15, 19], [12, 24], [13, 29]], 1.6, 1, st, B); p.tube([[17, 19], [20, 23], [19, 28]], 1.6, 1, st, B); return; }
      band(0, 7, st, { bevel: 3 });
      if (t === 2 || t === 3 || t === 5) p.mirror(16, () => { p.rect(3, 9.6, 4, 7.6, m, H({ sheen: M.sheen, bevel: 2 })); p.rect(8.4, 12, 3, 7.4, m, H({ sheen: M.sheen, bevel: 2 })); });
      if (t === 1) { p.mirror(16, () => { p.px(5, 13, M.metal, 2, 2); p.px(9, 15, M.metal, 2, 2); }); p.part(m, g => { g.rect(10.6, 10, 11, 12); g.rect(13.4, 12.8, 5.4, 6.4); }, H({ bevel: 2 })); p.part(m, g => { g.lineWidth = 3; g.strokeRect(11.6, 10.6, 9, 11); return 'stroked'; }, H({ bevel: 2 })); p.rect(13, 15, 9, 2, M.trim, H({ bevel: 1, light: 0.6 })); return; }
      if (t === 2) { p.poly([[16, 8], [22, 12], [22, 20], [16, 25], [10, 20], [10, 12]], m, H({ sheen: 0.6 })); p.line([[16, 11], [16, 22]], 1.4, M.dark); p.line([[13, 14], [19, 14]], 1.4, M.dark); for (const x of [4, 9, 22, 27]) p.px(x, x < 5 || x > 26 ? 13 : 15, '#94402f', 1, 2); return; }
      if (t === 3) { p.ellipse(16, 16, 6.6, 6.6, m, H({ sheen: 0.5 })); p.ellipse(16, 16, 4, 4, M.trim, H({ bevel: 2 })); p.ellipse(16, 16, 2, 2, m, H({ bevel: 2, light: 0.4 })); return; }
      if (t === 4) { p.mirror(16, () => { p.tube([[4, 10], [5, 14], [4, 18]], 1.3, 1, m, H({ bevel: 1 })); p.tube([[8.4, 12], [9, 16], [8, 20]], 1.3, 1, m, H({ bevel: 1 })); }); p.blob([[16, 8], [22, 11], [22, 17], [19, 23], [13, 23], [10, 17], [10, 11]], m, H({ bevel: 4 })); p.ellipse(13.6, 15, 1.7, 1.9, M.dark, FLAT); p.ellipse(18.4, 15, 1.7, 1.9, M.dark, FLAT); p.rect(14, 20, 1, 3, M.dark, FLAT); p.rect(17, 20, 1, 3, M.dark, FLAT); return; }
      if (t === 5) { p.mirror(16, () => p.poly([[15, 10], [9, 6], [9, 12], [6, 13], [11, 18], [15, 21]], m, H({ sheen: 0.8 }))); p.ellipse(16, 16, 4.4, 5, M.trim, B); p.ellipse(16, 16, 3, 3.6, M.gem, H({ sheen: 1 })); return; }
      if (t === 6) { p.mirror(16, () => { p.poly([[4, 8], [7, 13], [4, 19], [2, 13]], m, H({ sheen: 1, bevel: 1 })); p.poly([[9, 10], [12, 16], [9, 22], [7, 16]], m, H({ sheen: 1, bevel: 1 })); }); p.poly([[16, 5], [21, 14], [16, 27], [11, 14]], m, H({ bevel: 0, dark: 0.3 })); p.poly([[16, 5], [16, 27], [11, 14]], m, H({ bevel: 0, light: 0.7 })); p.glow(16, 14, 1.2, M.glow, 5); return; }
      for (const [x, l] of [[8, 7], [24, 5]]) { p.part('#a98ad8', g => { g.lineWidth = 1.4; g.ellipse(x, 19.6, 2.2, 2.2, 0, 0, 7); g.stroke(); return 'stroked'; }, H({ bevel: 1 })); p.rect(x - 0.7, 21.6, 1.6, l, '#a98ad8', FLAT); p.rect(x + 0.6, 19.6 + l, 2.4, 1.4, '#a98ad8', FLAT); p.rect(x + 0.6, 17.4 + l, 1.8, 1.2, '#a98ad8', FLAT); }      // his keys
      p.mirror(16, () => p.tube([[14, 11], [9, 9], [6, 12], [7, 16]], 2, 0.6, '#7d5cb4', B)); p.ellipse(16, 16, 6, 5.4, '#7d5cb4', B); p.ellipse(16, 16, 4.4, 3.4, M.dark, FLAT); p.glow(16, 16, 2.1, M.glow, 6); p.glowPath('#1a0c28', c => c.rect(15.5, 14.5, 1, 3));
    },
    amulet(p, t, M) {
      const m = M.metal, cord = ['#a5946c', M.metal, M.metal, M.metal, '#94363a', M.metal, M.trim, M.wrap][t];
      p.part(cord, g => { g.lineWidth = t === 0 || t === 4 ? 1.6 : 2; for (const s of [-1, 1]) { g.moveTo(16, 17); g.bezierCurveTo(16 + s * 5, 15, 16 + s * 13.4, 11, 16 + s * 11, 5); g.quadraticCurveTo(16 + s * 8, 2.8, 16, 2.8); } g.stroke(); return 'stroked'; }, H({ bevel: 1, tex: t === 0 || t === 4 ? null : (x, y) => ((x + y) % 3 ? 0.8 : -1.6) }));
      const y = 21.6;
      if (t === 0) { p.tube([[14, 15], [18, 21], [14, 30]], 3.2, 0.7, '#e6d9b8', B); p.rect(11.6, 14, 6, 2.6, '#6e5d40', B); }
      if (t === 1) { p.ellipse(16, y, 7, 7, m, H({ sheen: 0.3 })); p.rect(14, y - 2, 4, 4, M.dark, FLAT); p.px(11, y - 1, M.trim, 1, 3); p.px(20, y - 1, M.trim, 1, 3); }
      if (t === 2) { p.rect(14, 13.4, 4, 17, m, H({ sheen: 0.6, bevel: 2 })); p.rect(9.6, 18, 13, 4, m, H({ sheen: 0.6, bevel: 2 })); p.ellipse(16, 20, 1.6, 1.6, M.gem, FLAT); }
      if (t === 3) { for (let i = 0; i < 8; i++) { const a = i * 0.785; p.limb(16 + 4 * Math.cos(a), y + 4 * Math.sin(a), 16 + 8.4 * Math.cos(a), y + 8.4 * Math.sin(a), 1.7, 0.6, m, B); } p.ellipse(16, y, 5.4, 5.4, m, H({ sheen: 0.5 })); p.ellipse(16, y, 2.6, 2.6, M.trim, B); }
      if (t === 4) { p.blob([[16, 14], [22, 17], [22.6, 23], [19.6, 29.6], [12.4, 29.6], [9.4, 23], [10, 17]], m, H({ bevel: 5 })); p.ellipse(13.4, 22, 1.8, 2.1, M.dark, FLAT); p.ellipse(18.6, 22, 1.8, 2.1, M.dark, FLAT); p.rect(14, 27, 1, 3, M.dark, FLAT); p.rect(17, 27, 1, 3, M.dark, FLAT); }
      if (t === 5) { p.mirror(16, () => p.tube([[14, 16], [8, 18], [8, 25], [14, 28]], 2, 1.2, m, H({ sheen: 0.8 }))); p.poly([[16, 15], [21, 20], [16, 30], [11, 20]], M.gem, H({ sheen: 1, light: 0.2 })); p.poly([[16, 15], [16, 30], [11, 20]], M.gem, H({ bevel: 0, light: 0.6 })); }
      if (t === 6) { p.poly([[16, 13], [21, 18], [16, 31], [11, 18]], m, H({ bevel: 0, dark: 0.3 })); p.poly([[16, 13], [16, 31], [11, 18]], m, H({ bevel: 0, light: 0.8 })); p.limb(12, 15, 20, 15, 1.4, 1.4, M.trim, B); p.glow(16, 19, 1, M.glow, 7); }
      if (t === 7) { p.mirror(16, () => p.tube([[15, 14], [8, 17], [8, 25], [15, 30]], 2.4, 0.8, m, B)); p.ellipse(16, y + 0.4, 4.8, 4.8, '#efe3cf', H({ bevel: 4 })); p.glow(16, y + 0.4, 2.3, M.glow, 6); p.glowPath('#1a0c28', c => c.rect(15.5, y - 1.4, 1, 3.6)); }
    },
    ring(p, t, M) {
      const m = M.metal, y = 19, band = (c, o, r, w) => p.part(c, g => { g.lineWidth = w || 4; g.ellipse(16, y, r || 8.4, (r || 8.4) * 0.96, 0, 0, 7); g.stroke(); return 'stroked'; }, H(Object.assign({ sheen: M.sheen, bevel: 2 }, o)));
      if (t === 0) { band('#a88a4c', { sheen: 0.3, tex: grain }); p.poly([[9.6, 8.4], [12, 5.6], [20.4, 6.4], [22.6, 9.6], [19.4, 13], [12, 12.6]], '#c0a05a', H({ sheen: 0.4 })); p.line([[12.6, 8], [18, 11]], 1, '#5e4a2a'); p.line([[15, 7.4], [19.6, 9.4]], 1, '#5e4a2a'); p.px(13, 11, '#5e4a2a', 2, 1); for (const [x, y, w] of [[8, 15, 2], [22, 24, 2], [10, 26, 3], [20, 12, 2]]) p.px(x, y, '#6fa08a', w, 2); }      // rubbed blank by the last four
      if (t === 1) { band(m); p.poly([[11, 8], [21, 8], [20, 13], [12, 13]], M.trim, H({ light: 0.2 })); p.line([[14, 10], [18, 10]], 1, '#d8dade'); }
      if (t === 2) { band(m); p.poly([[10, 5], [22, 5], [23, 9], [20, 13], [12, 13], [9, 9]], m, H({ sheen: 0.7 })); p.rect(15, 6, 2, 6, M.dark, FLAT); p.rect(13, 8, 6, 1.6, M.dark, FLAT); }
      if (t === 3) { p.tube([[21, 10], [25, 17], [22, 26], [13, 28], [7, 21], [9, 12], [15, 9], [22, 7]], 1.6, 2.6, m, H({ sheen: 0.5, tex: (x, z) => ((x + z) % 3 ? 0.4 : -0.8) })); p.poly([[20, 4], [28, 5], [28, 9], [20, 10]], m, B); p.px(24, 6, M.trim, 2, 1); p.line([[28, 8], [31, 9]], 1, '#a3372c'); }
      if (t === 4) { band(m, { tex: grain }); p.blob([[16, 2], [21, 5], [20, 11], [18, 13], [14, 13], [12, 11], [11, 5]], m, H({ bevel: 4 })); p.px(13, 7, M.dark, 2, 3); p.px(17, 7, M.dark, 2, 3); p.px(15, 11, M.dark, 2, 1); }
      if (t === 5) { band(m); p.mirror(16, () => p.tube([[12, 13], [9, 9], [11, 5]], 1.6, 0.8, m, H({ sheen: 0.8 }))); p.poly([[12, 3], [20, 3], [23, 7], [16, 14], [9, 7]], M.gem, H({ sheen: 1 })); p.poly([[12, 3], [16, 3], [14, 7], [9, 7]], M.gem, H({ bevel: 0, light: 0.9 })); }
      if (t === 6) { band(M.trim); for (const [x, l] of [[11, 7], [21, 7], [16, 12]]) p.poly([[x - 2.6, 12], [x + (x - 16) * 0.3 - 1.4, 13 - l * 0.7], [x + (x - 16) * 0.6, 13 - l], [x + 2.6, 12]], m, H({ sheen: 1, bevel: 2, light: x < 17 ? 0.3 : -0.2 })); p.glow(16, 8, 0.9, M.glow, 5); }
      if (t === 7) { band(m); p.mirror(16, () => p.tube([[13, 13], [8, 10], [9, 4]], 2, 0.6, m, B)); p.ellipse(16, 8, 4.4, 4.4, M.dark, B); p.glow(16, 8, 2.6, M.glow, 6); p.glowPath('#1a0c28', c => c.rect(15.5, 6, 1, 4)); }
    },
    shield(p, t, M) {
      const m = M.metal, heater = [[4, 4], [16, 2], [28, 4], [28, 16], [24, 24], [16, 31], [8, 24], [4, 16]], sh = H({ sheen: M.sheen, bevel: 5 });
      if (t === 0) { p.poly([[10, 1], [22, 1], [28, 10], [22, 31], [10, 31], [4, 10]], '#75634a', H({ bevel: 3, tex: grain })); for (const x of [10, 16, 22]) p.line([[x, 2], [x, 30]], 1, '#3b2f26'); p.poly([[5, 9], [27, 9], [27, 12], [5, 12]], M.metal, H({ bevel: 1 })); p.rect(7, 22, 18, 3, M.metal, H({ bevel: 1 })); for (const x of [8, 23]) { p.px(x, 10, '#d09a6a'); p.px(x, 23, '#d09a6a'); } p.poly([[24, 24], [29, 26], [21, 32]], '#140b16', FLAT); }
      if (t === 1) { p.ellipse(16, 16, 14, 14, M.trim, sh); p.ellipse(16, 16, 11.6, 11.6, M.wood, H({ bevel: 3 })); for (const x of [9, 13, 19, 23]) p.line([[x, 7], [x, 25]], 1, '#4a3222'); p.ellipse(16, 16, 4.6, 4.6, m, sh); for (let i = 0; i < 8; i++) p.px(15.5 + 12.6 * Math.cos(i * 0.785), 15.5 + 12.6 * Math.sin(i * 0.785), '#d8dade'); }
      if (t === 2) { p.poly(heater, m, sh); const q = heater.map(([x, y]) => [16 + (x - 16) * 0.78, 16 + (y - 16) * 0.78]); p.poly(q, '#94402f', H({ bevel: 3 })); p.poly([[16, 4], [16, 28], [22, 22], [25, 16], [25, 6]], '#94402f', H({ bevel: 0, dark: 0.45, clip: true })); p.rect(14.6, 6, 3, 19, m, H({ bevel: 1 })); p.rect(8, 11, 16, 3, m, H({ bevel: 1 })); }
      if (t === 3) { p.ellipse(16, 16, 14, 14, m, sh); p.ellipse(16, 16, 10.6, 10.6, M.trim, H({ bevel: 2 })); p.ellipse(16, 16, 8.8, 8.8, m, sh); for (let i = 0; i < 8; i++) { const a = i * 0.785; p.poly([[16 + 3 * Math.cos(a - 0.5), 16 + 3 * Math.sin(a - 0.5)], [16 + 8 * Math.cos(a), 16 + 8 * Math.sin(a)], [16 + 3 * Math.cos(a + 0.5), 16 + 3 * Math.sin(a + 0.5)]], '#8a5426', FLAT); } p.ellipse(16, 16, 3.6, 3.6, m, H({ sheen: 0.8 })); }
      if (t === 4) { p.poly(heater, '#5b3438', H({ bevel: 3 })); p.mirror(16, () => { p.tube([[14, 26], [6, 21], [5, 6]], 2, 1.7, m, B); p.tube([[14, 20], [9, 17], [7, 13]], 1.4, 1, M.trim, H({ bevel: 1 })); }); p.tube([[5, 5], [16, 3], [27, 5]], 2, 2, m, B); p.blob([[16, 7], [22, 10], [22, 16], [19, 23], [13, 23], [10, 16], [10, 10]], m, H({ bevel: 4 })); p.ellipse(13.4, 15, 1.9, 2.1, M.dark, FLAT); p.ellipse(18.6, 15, 1.9, 2.1, M.dark, FLAT); p.rect(14, 20, 1, 3, M.dark, FLAT); p.rect(17, 20, 1, 3, M.dark, FLAT); }
      if (t === 5) { const k = [[5, 4], [11, 5], [16, 1], [21, 5], [27, 4], [28, 14], [24, 23], [16, 31], [8, 23], [4, 14]]; p.poly(k, m, sh); p.poly(k.map(([x, y]) => [16 + (x - 16) * 0.74, 15.6 + (y - 15.6) * 0.74]), M.wood, H({ bevel: 2 })); p.poly([[16, 7], [18, 13], [23, 13], [19, 17], [20, 23], [16, 19.6], [12, 23], [13, 17], [9, 13], [14, 13]], m, H({ sheen: 1, bevel: 2 })); p.ellipse(16, 15.6, 2, 2, M.gem, FLAT); }
      if (t === 6) { p.poly([[16, 1.4], [26, 6], [29, 17], [22, 27], [16, 30.6], [9, 27], [3, 17], [7, 6]], M.trim, H({ bevel: 3, sheen: 0.8 })); p.poly([[16, 3], [16, 17], [6, 16], [9, 7]], m, H({ bevel: 0, light: 0.9 })); p.poly([[16, 3], [24, 7], [26, 16], [16, 17]], m, H({ bevel: 0, light: 0.1 })); p.poly([[6, 16], [16, 17], [16, 29], [10, 25]], m, H({ bevel: 0, light: 0.3 })); p.poly([[26, 16], [16, 17], [16, 29], [21, 25]], m, H({ bevel: 0, dark: 0.7 })); p.glow(16, 17, 1.4, M.glow, 8); }
      if (t === 7) { p.poly([[4, 1], [9, 5], [16, 2], [23, 5], [28, 1], [27, 22], [16, 30.6], [5, 22]], m, sh); p.part(M.dark, c => { c.moveTo(7, 15); c.quadraticCurveTo(16, 6, 25, 15); c.quadraticCurveTo(16, 24, 7, 15); }, FLAT); p.glow(16, 15, 3.4, M.glow, 9); p.glowPath('#1a0c28', c => c.ellipse(16, 15, 0.9, 3, 0, 0, 7)); p.line([[8, 23], [16, 29], [24, 23]], 1, M.wrap); }
    },
    tome(p, t, M) {
      const cv2 = ['#75634a', '#5c3d2c', '#5a3a6a', '#3f6258', '#cbb990', '#7a2440', '#35608c', '#35224a'][t], m = M.metal;
      p.poly([[7, 5], [23, 2], [27, 26], [11, 30]], '#efe3cf', H({ bevel: 1, tex: (x, y) => (y % 2 ? 0.3 : -0.4) })); p.poly([[4, 5], [21, 2], [24, 25], [7, 28]], cv2, H({ bevel: 3, tex: t === 0 || t === 4 ? grain : null })); p.poly([[4, 5], [7.4, 4.4], [10.4, 27.4], [7, 28]], cv2, H({ bevel: 1, dark: 0.7 }));
      p.with({ rot: -0.15, ox: 14.6, oy: 15 }, () => {
        const x = 15.4, y = 15;
        if (t !== 0) p.mirror(x, () => { p.poly([[21, 4], [24, 4], [24, 8]], m, FLAT); p.poly([[21, 26], [24, 26], [24, 22]], m, FLAT); });
        if (t === 0) { p.line([[12, 10], [19, 11]], 1, '#3b2f26'); p.line([[12, 13], [17, 14]], 1, '#3b2f26'); p.ellipse(19, 21, 3, 2, '#3b2f26', FLAT); }
        if (t === 1) { p.rect(x - 1, 9, 2.4, 12, m, FLAT); p.rect(x - 4, 12, 8.4, 2.4, m, FLAT); }
        if (t === 2) { p.part(m, g => { g.lineWidth = 1.6; g.arc(x, y, 5, 0, 7); g.stroke(); return 'stroked'; }, FLAT); p.ellipse(x, y, 2, 2, M.gem, FLAT); }
        if (t === 3) { p.ellipse(x, y, 5, 5, m, B); p.ellipse(x, y, 2.4, 2.4, M.trim, FLAT); }
        if (t === 4) { p.blob([[x, 8], [x + 5, 11], [x + 4, 19], [x, 21], [x - 4, 19], [x - 5, 11]], '#94363a', B); p.px(x - 3, 13, '#ffe0b0', 2, 2); p.px(x + 1, 13, '#ffe0b0', 2, 2); p.line([[x - 3, 18], [x + 3, 18]], 1, '#ffe0b0'); }
        if (t === 5) { p.poly([[x, 7], [x + 6, y], [x, 23], [x - 6, y]], m, H({ sheen: 1 })); p.ellipse(x, y, 2.6, 3.4, M.gem, H({ sheen: 1, bevel: 2 })); }
        if (t === 6) { p.poly([[x, 6], [x + 5, y], [x, 24], [x - 5, y]], m, H({ sheen: 1 })); p.glow(x, y, 1.4, M.glow, 6); }
        if (t === 7) { p.part(M.dark, c => { c.moveTo(x - 7, y); c.quadraticCurveTo(x, y - 8, x + 7, y); c.quadraticCurveTo(x, y + 8, x - 7, y); }, FLAT); p.glow(x, y, 2.4, M.glow, 7); p.glowPath('#1a0c28', c => c.rect(x - 0.5, y - 2, 1, 4)); }
      });
      if (t > 0 && t !== 4) p.rect(22, 13, 4, 3, m, H({ bevel: 1 }));
    },
    lantern(p, t, M) {
      const m = M.metal; p.part(m, g => { g.lineWidth = 2; g.arc(16, 7, 5, Math.PI, 0); g.stroke(); return 'stroked'; }, H({ bevel: 1 }));
      p.poly([[13, 5], [19, 5], [25, 11], [7, 11]], m, H({ sheen: M.sheen })); p.rect(8, 11, 16, 15, M.dark, FLAT); p.glow(16, 20, 3, M.flame, 9); p.glowPath(M.flame, c => { c.moveTo(16, 12); c.quadraticCurveTo(21, 19, 18, 23); c.lineTo(14, 23); c.quadraticCurveTo(11, 19, 16, 12); });
      for (const x of [8, 22]) p.rect(x, 11, 2.4, 15, m, H({ bevel: 1 })); if (t > 1) p.rect(15.4, 11, 1.4, 15, m, FLAT); p.poly([[7, 25], [25, 25], [27, 30], [5, 30]], m, H({ sheen: M.sheen }));
      if (t === 5) p.ellipse(16, 27.6, 1.7, 1.7, M.gem, FLAT); if (t === 4) p.mirror(16, () => p.tube([[8, 10], [3, 7], [3, 2]], 1.7, 0.5, m, B));
    }
  };

  /* lighter kit: leathers and cloths by tier, with the tier's metal as buckles, studs and hems */
  const HIDE = ['#7a6248', '#875a32', '#626040', '#96502e', '#76737e', '#434a74', '#4f8f80', '#46295a'];
  const CLOTH = ['#a5946c', '#5a5262', '#cfa659', '#64834c', '#96929c', '#8a2846', '#d5dbec', '#4d2f7c'];
  const STUD = ['#a89a7c', '#c2c6cc', '#dfe7ee', '#e8b06a', '#f3ead0', '#ffe08a', '#d6fbff', '#d59cff'];
  Object.assign(ART, {
    helm_leather(p, t, M) {
      const c = HIDE[t], tx = t === 6 ? (x, y) => ((x + (y >> 1) * 2) % 4 < 2 ? 0.6 : -0.7) : grain;
      if (t === 1) {      // a cap: fleece brow, flaps, nothing behind the neck
        p.poly([[9, 16], [23, 16], [22, 27], [10, 27]], M.dark, FLAT); p.mirror(16, () => { p.poly([[4.6, 15], [10.4, 17], [11, 25], [8, 29.4], [4.6, 26]], c, H({ tex: grain, light: 0.1 })); p.line([[8.4, 28], [9, 30]], 1, '#f0dcb4'); p.px(12, 20, '#f0dcb4', 2, 1); });
        p.blob([[16, 3], [23, 5.6], [26.4, 12], [27, 17], [16, 18.6], [5, 17], [5.6, 12], [9, 5.6]], c, H({ bevel: 6, tex: grain })); p.line([[16, 3.6], [16, 14]], 1, K.mix(c, '#140b16', 0.5)); for (const y of [6, 9, 12]) p.line([[14.6, y], [17.6, y]], 1, '#e0b47c'); p.blob([[4, 15], [9, 13.4], [16, 15], [23, 13.4], [28, 15], [27.4, 19], [22, 18.8], [16, 20], [10, 18.8], [4.6, 19]], '#dccba6', H({ bevel: 2, tex: grain })); return;
      }
      if (t === 3) {      // a mask, laced at the back
        p.mirror(16, () => p.poly([[8, 12], [2.6, 10.4], [2.6, 14.4], [8, 17]], K.mix(c, '#140b16', 0.4), H({ bevel: 1 }))); p.blob([[16, 3.4], [23.6, 5.4], [26.4, 12], [24.6, 20], [20, 27], [16, 29], [12, 27], [7.4, 20], [5.6, 12], [8.4, 5.4]], c, H({ bevel: 5, tex: grain, sheen: 0.2 }));
        p.mirror(16, () => { p.poly([[8, 13], [13.4, 14], [14, 17], [10.4, 17.4]], '#1c0f16', FLAT); p.line([[7.6, 11.6], [13.4, 12.6]], 1.2, K.mix(c, '#ffe0b0', 0.4)); p.px(11, 15, '#f0dcb4', 2, 1); for (const x of [9, 12]) p.px(x, 7, STUD[t], 2, 2); p.px(13, 24, '#1c0f16', 1, 1); }); p.poly([[15, 13], [17, 13], [18.4, 20], [13.6, 20]], c, H({ bevel: 1, light: 0.3 })); p.line([[12, 22.6], [20, 22.6]], 1.2, '#1c0f16'); for (const x of [13, 16, 19]) p.px(x, 21, '#f0dcb4', 1, 3); return;
      }
      if (t === 0) p.mirror(16, () => { p.ellipse(7.6, 7.4, 4.2, 4.2, c, H({ light: 0.2 })); p.ellipse(7.8, 7.6, 2.2, 2.2, '#c08a86', FLAT); }); if (t === 4) p.mirror(16, () => p.poly([[7, 12], [6, 2], [13, 6]], c, H({ light: 0.2 })));
      if (t === 5) p.mirror(16, () => { for (const [x, y, u] of [[2.6, 12, 9], [3, 7, 8], [6.4, 3, 6]]) { p.poly([[10, u], [x + 1.6, y - 1.4], [x, y + 1], [9, u + 5]], '#8a7a72', H({ bevel: 1 })); p.line([[x + 3, y + 0.6], [x + 2, y + 2]], 1, '#3a3040', { clip: true }); } });
      if (t === 6) p.mirror(16, () => p.tube([[8, 10], [3.8, 7], [3, 2.4]], 2.4, 0.6, M.trim, B));
      p.blob([[16, 3], [24, 7], [27, 16], [29, 27], [22, 30], [10, 30], [3, 27], [5, 16], [8, 7]], c, H({ bevel: 6, tex: tx }));
      p.blob([[16, 10], [22, 13], [22, 21], [19, 27], [13, 27], [10, 21], [10, 13]], M.dark, FLAT);
      p.line([[16, 3], [16, 10]], 1, K.mix(c, '#140b16', 0.5));
      if (t === 0) p.mirror(16, () => { p.line([[13, 21], [8, 20]], 1, '#d8c8b0'); p.line([[13, 23], [8.4, 24]], 1, '#d8c8b0'); });
      if (t === 5) { p.poly([[11, 17], [21, 17], [17, 29], [15, 29]], '#d9c9a0', H({ bevel: 2 })); p.poly([[16, 1], [20, 7], [16, 12], [12, 7]], M.metal, H({ bevel: 1 })); }
      if (t === 7) { p.blob([[16, 11], [21, 14], [20, 23], [16, 27], [12, 23], [11, 14]], '#c9bcd8', H({ bevel: 4 })); p.glowPath(M.glow, g => g.rect(15.5, 13, 1, 11)); } else p.mirror(16, () => p.px(12, 16, t === 6 ? M.glow : '#f0dcb4', 2, 1));
      p.poly([[5, 26], [27, 26], [28, 31], [4, 31]], K.mix(c, '#140b16', 0.2), H({ bevel: 2 })); p.rect(14, 26, 4, 4, STUD[t], H({ bevel: 1 }));
    },
    helm_cloth(p, t, M) {
      const c = CLOTH[t], dk = K.mix(c, '#140b16', 0.35);
      if (t >= 6) p.part(t === 7 ? M.glow : '#ffe9a0', g => { g.lineWidth = 2; g.ellipse(16, 4.6, 9, 3, 0, 0, 7); g.stroke(); return 'stroked'; }, FLAT);
      if (t === 3) { p.poly([[8, 21], [14, 7], [20, 1], [25, 5], [20, 7], [24, 21]], c, H({ bevel: 5, tex: grain })); p.ellipse(16, 23, 14, 4.4, c, H({ bevel: 3, light: 0.1 })); p.poly([[8.4, 18], [23.4, 18], [24, 22], [8, 22]], dk, FLAT); p.rect(14, 17.4, 5, 4.6, M.metal, H({ bevel: 1 })); p.tube([[25, 5], [27, 8], [26, 11]], 1, 1.4, M.trim, B); return; }
      p.blob([[16, t >= 6 ? 6 : 1], [23, 8], [27, 18], [27.6, 28.4], [4.4, 28.4], [5, 18], [9, 8]], c, H({ bevel: 6, tex: t === 0 ? grain : null }));
      p.blob([[16, 11], [21.6, 15], [21, 24], [16, 29], [11, 24], [10.4, 15]], M.dark, FLAT);
      for (const x of [7, 25]) p.line([[x + (x < 16 ? 2 : -2), 14], [x, 28]], 1, dk);
      if (t === 0) { p.line([[12, 7], [19, 6]], 1, '#5d4b33'); p.px(13, 6, '#5d4b33', 1, 3); p.px(16, 5, '#5d4b33', 1, 3); }
      if (t === 1) for (let y = 13; y < 29; y += 2) for (let x = 11 + (y >> 1) % 2; x < 22; x += 2) p.px(x, y, '#8d8296');
      if (t === 2) { p.mirror(16, () => { p.rect(7, 5.4, 3, 7, '#f3ead0', B); p.glow(8.5, 4, 1.3, '#ffcf6a', 3.6); }); }
      if (t === 4) { p.poly([[4, 25], [28, 25], [28, 29.6], [4, 29.6]], '#6d6872', H({ bevel: 2, tex: grain })); p.glow(13, 19, 0.9, '#ff8a4a', 3); p.glow(19, 19, 0.9, '#ff8a4a', 3); }
      if (t === 5) { p.line([[16, 2], [16, 10]], 2, M.metal); p.line([[12.6, 6], [19.4, 6]], 2, M.metal); p.line([[10, 15], [16, 11], [22, 15]], 1, M.metal); }
      if (t === 6) { p.line([[10, 15], [16, 10], [22, 15]], 1, M.metal); p.poly([[16, 8], [18, 11], [16, 14], [14, 11]], M.metal, H({ sheen: 1, bevel: 1 })); }
      if (t === 7) { p.line([[10, 16], [16, 11], [22, 16], [21, 24], [16, 28], [11, 24], [10, 16]], 1, M.wrap); p.glow(16, 20, 1.6, M.glow, 7); }
    },
    chest_leather(p, t, M) {
      const c = HIDE[t], dk = K.mix(c, '#140b16', 0.4), tx = t === 6 ? (x, y) => ((x + (y >> 1) * 2) % 4 < 2 ? 0.6 : -0.7) : grain;
      // each cut its own way: gnawed, a jerkin with no sleeves, a long coat, tabs, pelt, swallow tails, a point, rags
      const HEM = [[[25.6, 27], [23, 30], [20.4, 27.4], [17.4, 30], [14.4, 27.4], [10.4, 30], [8, 27.6], [6, 29]], [[25.4, 28], [6.6, 28]], [[29, 30], [17, 30], [16, 26], [15, 30], [3, 30]], [[26, 26], [26, 30], [22.6, 30], [22, 27], [21, 30], [17.6, 30], [16, 27], [14.4, 30], [11, 30], [10, 27], [9.4, 30], [6, 30], [6, 26]], [[27, 26], [25, 30], [22.6, 28], [20, 30.6], [17, 28], [14, 30.6], [11, 28], [8, 30.6], [5, 26]], [[26, 26], [24.6, 30.6], [20, 30.6], [17, 24], [15, 24], [12, 30.6], [7.4, 30.6], [6, 26]], [[27, 25], [16, 30.8], [5, 25]], [[28, 28], [25, 30.6], [23, 27], [20, 30.8], [18, 27], [16, 30], [14, 27], [12, 30.8], [9, 27], [7, 30.6], [4, 28]]][t];
      if (t === 1) p.mirror(16, () => p.ellipse(8, 8.4, 4, 3.6, c, H({ tex: tx, dark: 0.1 }))); else p.mirror(16, () => p.poly([[8, 5], [2, 10], [1.6, 21], [6, 22], [9, 14]], c, H({ tex: tx, dark: 0.1 })));
      p.poly([[9, 4], [23, 4], [25, 14]].concat(HEM, [[7, 14]]), c, H({ bevel: 5, tex: tx }));
      p.poly([[13, 4], [19, 4], [16.8, 14], [16.6, 30], [15.4, 30], [15.2, 14]], M.dark, H({ bevel: 0, clip: true })); if (t === 2) p.mirror(16, () => { p.poly([[7, 23], [13, 23], [13, 27.6], [6.4, 27.6]], dk, H({ bevel: 1, light: 0.35 })); p.px(9, 24, '#dfe7ee', 1, 1); }); if (t === 0) { p.rect(18, 24, 4, 3.6, '#a5946c', H({ bevel: 1 })); p.px(17, 23, '#e0cf9c'); p.px(22, 27, '#e0cf9c'); }
      if (t === 4) p.blob([[7, 4], [16, 8], [25, 4], [27, 9], [20, 12], [16, 14], [12, 12], [5, 9]], '#cfcad2', H({ bevel: 3, tex: grain }));
      else if (t === 5) for (const x of [7, 11, 21, 25]) p.poly([[x - 2.6, 4], [x + 2.6, 4], [x, 12]], K.mix(c, '#ecc057', 0.35), H({ bevel: 1 }));
      else p.mirror(16, () => p.poly([[13, 3], [9, 4], [9, 9], [14.6, 14]], dk, H({ bevel: 2, light: 0.2 })));
      p.rect(6.6, 19, 19, 3, dk, H({ bevel: 1 })); p.rect(14, 18, 4, 5, STUD[t], H({ bevel: 1 }));
      if (t === 2 || t === 5 || t === 7) p.line([[22, 5], [8, 19]], 2, dk);
      if (t === 3 || t === 1) p.mirror(16, () => { for (let y = 12; y < 30; y += 5) p.px(10, y, STUD[t], t === 3 ? 2 : 1, t === 3 ? 2 : 1); });
      if (t === 6) p.mirror(16, () => p.poly([[7, 9], [2, 4.6], [3.4, 12]], M.metal, H({ sheen: 1, bevel: 1 })));
      if (t === 7) { p.glow(16, 20.4, 1.2, M.glow, 5); p.glowPath(M.glow, g => { g.rect(15.6, 24, 1, 4); g.rect(15.6, 9, 1, 6); }); }
      if (t !== 1) p.mirror(16, () => p.px(2, 18, dk, 5, 1));
    },
    chest_cloth(p, t, M) {
      const c = CLOTH[t], dk = K.mix(c, '#140b16', 0.32), hem = t === 0 ? dk : t === 1 ? '#8d8296' : STUD[t];
      p.mirror(16, () => { p.poly([[10, 5], [4.6, 10], [1.8, 23], [8.4, 25.4], [11, 14]], c, H({ bevel: 4, dark: 0.1 })); p.line([[1.8, 22.6], [8.4, 25]], 1.8, hem, { clip: true }); });
      // the hem hangs in a curve, torn at both ends of the trade
      const HEM = t === 0 ? [[28, 27.4], [25, 30], [22, 28], [19, 30.6], [16, 28.4], [12.6, 30.6], [10, 28], [7, 30], [4, 27.4]] : t === 7 ? [[28.6, 26], [26, 30], [23, 27.4], [19.6, 30.8], [16, 28], [12.4, 30.8], [9, 27.4], [6, 30], [3.4, 26]] : t === 4 ? [[27.4, 28], [23, 29], [21, 28], [16, 30.4], [12, 29], [9, 30], [4.6, 28]] : [[27.6, 28], [22, 29.8], [16, 30.4], [10, 29.8], [4.4, 28]];
      p.poly([[10, 4], [22, 4], [23, 15]].concat(HEM, [[9, 15]]), c, H({ bevel: 5, tex: t === 0 ? grain : null }));
      p.poly([[12, 4], [20, 4], [16, 11]], M.dark, FLAT); p.line([[12, 4], [16, 11], [20, 4]], 1.4, hem);
      for (const [a, b] of [[12, 9], [16, 16], [20, 23]]) p.line([[a, 19], [b, 30]], 1, dk, { clip: true });
      p.line(HEM, t === 0 ? 1.6 : 3, hem, { clip: true }); if (t === 6) for (const x of [7, 11, 15, 19, 23]) p.px(x, x === 7 || x === 23 ? 26 : 27, M.metal, 2, 1); if (t === 2) for (const [x, l] of [[8, 2], [13, 4], [20, 3], [24, 1]]) p.px(x, 28 - l, hem, 1, l + 1); if (t === 1) for (const x of [6, 9, 12, 15, 18, 21, 24]) p.px(x, x < 9 || x > 21 ? 26 : 27, hem, 1, 1);
      p.poly([[9, 15], [23, 15], [23.6, 19], [8.4, 19]], t === 0 ? '#5d4b33' : t === 5 ? M.metal : dk, H({ bevel: 1 })); p.poly([[14, 18], [17, 18], [17, 27], [14, 26]], t === 0 ? '#5d4b33' : t === 5 ? M.metal : dk, H({ bevel: 1 }));
      if (t === 2) p.glow(16, 13, 1.2, '#ffcf6a', 4); if (t === 3) p.mirror(16, () => p.ellipse(11, 24, 1.4, 2, '#a3c46a', FLAT));
      if (t === 5) p.ellipse(16, 17, 2, 2, M.gem, H({ bevel: 1, sheen: 1 })); if (t === 4) for (const x of [7, 12, 20, 24]) p.px(x, 28, '#ff8a4a');
      if (t === 6) p.poly([[16, 9], [18.6, 13], [16, 18], [13.4, 13]], M.metal, H({ sheen: 1, bevel: 1 })); if (t === 7) { p.ellipse(16, 23, 4, 5, M.dark, FLAT); p.glow(16, 23, 1.7, M.glow, 6); }
    },
    gloves_soft(p, t, M, cloth) {
      const c = (cloth ? CLOTH : HIDE)[t], dk = K.mix(c, '#140b16', 0.38), tx = t === 6 && !cloth ? (x, y) => ((x + y) % 3 ? 0.4 : -0.8) : grain;
      p.with({ rot: 0.16, ox: 16, oy: 16, sx: 0.94, sy: 0.94 }, () => {
        [[8.6, 7], [12.6, 4], [16.8, 3.6], [21, 6]].forEach(([x, y], i) => { p.limb(x, y - (t === 7 && !cloth ? 1.6 : 0), x + 0.4, 15, t === 7 && !cloth ? 1.2 : 1.9, 2.1, (cloth && i > 1 && t < 5) || (!cloth && t === 2 && i < 2) ? '#c69a7c' : c, H({ bevel: 2 })); if (!cloth && t === 2 && i < 2) p.rect(x - 2, 9 + (i ? -1 : 0.6), 4.6, 5, c, H({ bevel: 1 })); if (cloth && t < 5) p.rect(x - 2, 8 + (i % 2), 4.6, 5, c, FLAT); });
        p.limb(25.4, 12, 21, 19, 2, 2.6, c, H({ bevel: 2 })); p.blob([[7, 13], [22, 12.4], [24, 18], [21, 23], [10, 23], [7, 18]], c, H({ bevel: 4, tex: tx }));
        if (cloth) { p.poly([[10, 22], [21, 22], [22, 31], [9, 31]], c, H({ bevel: 3 })); for (let y = 15; y < 31; y += 3.4) p.line([[y > 21 ? 10 : 7, y + 1.6], [y > 21 ? 21 : 23, y - 0.6]], 1, dk); p.tube([[21, 26], [25, 27], [27, 30]], 1.6, 0.8, c, B); if (t === 1) for (const x of [9, 12, 15, 18, 21]) { p.px(x, 28, '#a89cb4', 1, 2); p.px(x + 1, 24, '#a89cb4', 1, 1); } if (t === 2) { for (const [x, l] of [[7, 5], [12, 8], [17, 4], [21, 6]]) p.rect(x, 12, 2, l, '#f8eccc', H({ bevel: 1 })); p.glow(13, 4, 0.9, '#ffcf6a', 4); } if (t === 3) { p.ellipse(15, 17.4, 3, 1.6, '#a3c46a', H({ bevel: 1, rot: -0.6 })); p.line([[12.6, 19], [17.4, 15.8]], 0.8, '#3f5a30'); } if (t === 4) for (const [x, y] of [[8.6, 6.4], [12.6, 3.6]]) p.glow(x, y, 0.9, '#ff8a4a', 3); if (t > 4) { p.ellipse(15.4, 17.6, 2.2, 2.2, M.metal, H({ bevel: 1, sheen: 1 })); if (M.glow) p.glow(15.4, 17.6, 1, M.glow, 4); } }
        else { for (const x of [9.6, 13.4, 17.2]) p.line([[x, 14], [x + 0.4, 20]], 1, dk); p.poly([[9, 22], [22, 22], [26, 30], [5, 30]], c, H({ bevel: 3, light: 0.15 })); p.line([[5.6, 29.4], [25.6, 29.4]], 1.4, dk); p.rect(8, 22, 15, 2.4, dk, FLAT); if (t === 1) p.blob([[5, 28], [9, 26], [15, 27], [22, 26], [26, 28], [25, 30.6], [15, 31], [6, 30.6]], '#dccba6', H({ bevel: 2, tex: grain })); if (t === 5) for (const x of [7, 11, 15, 19, 23]) p.poly([[x - 2, 24], [x + 2, 24], [x + (x - 15) * 0.24, 31]], x % 8 === 7 ? '#8a7a72' : '#5a5470', H({ bevel: 1 })); if (t === 0) { p.rect(9, 15, 4, 4, '#a5946c', H({ bevel: 1 })); p.px(8, 14, '#e0cf9c'); p.px(13, 18, '#e0cf9c'); } p.rect(13.4, 21.4, 4, 3.6, STUD[t], H({ bevel: 1 })); if (t === 3) for (const x of [8.6, 13, 17.4, 21]) p.px(x, 14.6, STUD[t], 2, 2); if (t === 4 || t === 6) for (const x of [8, 12, 16.2, 20.4]) p.poly([[x - 1, 7], [x + 0.6, 1], [x + 1.6, 7]], t === 4 ? '#efe3cf' : M.metal, H({ bevel: 1 })); if (t === 7) p.glowPath(M.glow, g => { g.rect(9, 27, 14, 1); }); }
      });
    },
    boots_soft(p, t, M, cloth) {
      const c = (cloth ? CLOTH : HIDE)[t], dk = K.mix(c, '#140b16', 0.4), one = d => {
        const o = H({ bevel: 4, dark: d, tex: cloth && t ? null : grain });
        if (cloth) {
          if (t >= 2) p.tube([[20, 26], [25, 26], [27.4, 22.6], [25.6, 19.6]], 3, 0.7, c, o);
          p.blob([[9, 9], [17, 9], [17, 17], [20, 20], [26, 23], [27, 28], [8, 28], [8, 18]], t === 4 ? '#c69a7c' : c, o); if (t === 4) for (const [x, y, u, v] of [[9, 10, 17, 9.6], [8, 20.6, 19, 17], [15, 27, 21, 19.6], [20, 27, 25, 22]]) p.line([[x, y], [u, v]], 2.4, c, { clip: true }); if (t === 1) { p.poly([[20, 20.6], [16.6, 18], [17.4, 23]], '#b8accc', H({ bevel: 1, dark: d })); p.poly([[20, 20.6], [23.4, 18.6], [23, 23.4]], '#b8accc', H({ bevel: 1, dark: d })); } if (t === 3) p.ellipse(22, 23, 2.6, 1.4, '#a3c46a', H({ bevel: 1, rot: 0.5, dark: d }));
          for (let y = 11; y < 21; y += 3) p.line([[8, y + 2], [17, y]], 1, d ? K.mix(dk, '#140b16', 0.4) : dk); p.tube([[16, 11], [21, 12], [23, 17]], 1.2, 0.6, c, o);
          p.rect(7.6, 27, 19.6, 2, t > 1 ? STUD[t] : dk, H({ bevel: 1, dark: d })); if (t === 7) p.glow(23, 24, 1, M.glow, 4); if (t === 5 || t === 6) p.ellipse(22, 23, 1.6, 1.4, M.gem, FLAT);
        } else {
          p.blob([[8, 4], [17, 4], [16.6, 13], [18, 18], [24, 20], [27, 24], [27, 28], [8, 28], [7, 16]], c, o); p.rect(6.6, 27, 21, 2.6, '#3b2a26', H({ bevel: 1, light: 0.2 }));
          p.poly([[5.6, 2], [19, 2], [20, 9], [16, 7.6], [12, 10], [8, 7.6], [5, 9]], t === 4 ? '#cfcad2' : t === 1 ? '#dccba6' : c, H({ bevel: 2, light: 0.25, dark: d })); if (t === 0) p.poly([[6.6, 24], [10, 22.6], [13, 25], [17, 23.6], [21, 25.6], [27.4, 24.6], [27.6, 29.4], [6.6, 29.4]], '#54402c', H({ bevel: 1, tex: grain })); if (t === 5) for (const [x, y] of [[4.6, 12], [6, 15]]) p.poly([[12, y - 4], [x, y - 5], [x + 1, y - 1], [11, y]], '#8a7a72', H({ bevel: 1, dark: d })); if (t === 7) p.poly([[6, 7], [19, 7], [17, 15], [14.6, 9.6], [12, 16], [9.4, 9.6], [7, 14]], c, H({ bevel: 1, light: 0.3, dark: d }));
          p.line([[7, 19], [18, 17]], 2, dk); p.rect(12, 16.4, 3.6, 3.6, STUD[t], H({ bevel: 1, dark: d })); if (t === 3) for (const x of [19, 22, 25]) p.px(x, 23, STUD[t]); if (t === 6) p.poly([[8, 22], [3, 19], [8, 25]], M.metal, B); if (t === 7) p.glowPath(M.glow, g => g.rect(8, 28, 19, 1));
        }
      };
      p.with({ x: 6.4, y: 1, sx: 0.84, sy: 0.84 }, () => one(0.8)); p.with({ x: -2, y: 4.6, sx: 0.88, sy: 0.88 }, () => one(0));
    },
    gloves_leather: (p, t, M) => ART.gloves_soft(p, t, M, false), gloves_cloth: (p, t, M) => ART.gloves_soft(p, t, M, true),
    boots_leather: (p, t, M) => ART.boots_soft(p, t, M, false), boots_cloth: (p, t, M) => ART.boots_soft(p, t, M, true),
    sash(p, t, M) {
      const c = CLOTH[t], dk = K.mix(c, '#140b16', 0.35), band = (dy, w, col) => p.part(col, g => { g.lineWidth = w; g.moveTo(5.4, 9.6 + dy); g.quadraticCurveTo(14, 17.6 + dy, 26.6, 8.4 + dy); g.stroke(); return 'stroked'; }, B);
      p.part(dk, g => { g.lineWidth = 3; g.moveTo(4, 8); g.quadraticCurveTo(16, 2.6, 28, 7); g.stroke(); return 'stroked'; }, H({ bevel: 1 })); band(0, 7.4, c); band(-1, 1, dk); band(2.4, 1, dk);
      p.poly([[9, 14], [14, 14], [12, 30], [5, 28]], c, H({ light: 0.1 })); p.poly(t === 7 ? [[13, 14], [17, 14], [19.6, 19], [16, 20]] : [[13, 14], [18, 14], [21, 27], [15, 29]], c, B); p.line([[5.4, 27], [12, 29]], 1.6, STUD[t]); if (t === 7) { p.part('#b89ae0', g => { g.lineWidth = 2.2; g.ellipse(20.4, 25, 4, 3.8, 0, 0, 7); g.stroke(); return 'stroked'; }, H({ bevel: 1, tex: (x, y) => ((x + y) % 3 ? 0.4 : -1.2) })); p.rect(17.4, 18, 3.4, 4.4, '#b89ae0', H({ bevel: 1, tex: (x, y) => (y % 2 ? 0.5 : -1.2) })); } else p.line([[15, 28], [20.8, 26]], 1.6, STUD[t]); if (t === 5) { p.line([[25, 13], [25, 17]], 1.4, M.metal); p.poly([[23, 17], [27, 17], [29, 24], [21, 24]], M.metal, H({ sheen: 1 })); p.rect(24.2, 24, 2, 2, M.trim, FLAT); }
      p.ellipse(12.6, 13.6, 4.4, 3.8, c, H({ light: 0.2 })); if (t === 2 || t === 4) { p.rect(23.6, 12, 2.6, 4, t === 2 ? '#c0503a' : '#7dbb52', H({ bevel: 1, light: 0.3 })); p.rect(23, 10.6, 3.8, 2.4, '#c89a64', H({ bevel: 1 })); if (t === 2) p.ellipse(25, 19.6, 3.6, 4, '#c0503a', H({ sheen: 1 })); else p.poly([[23.4, 15], [26.6, 15], [29, 23.4], [21, 23.4]], '#7dbb52', H({ sheen: 1 })); p.px(23, 18, '#fff8e6', 1, 3); }
      if (t >= 5) p.ellipse(12.6, 13.6, 2, 2, M.metal, H({ sheen: 1, bevel: 1 })); if (M.glow && t > 5) p.glow(12.6, 13.6, 1, M.glow, 5);
    },
    charm(p, t, M) {
      p.part(['#a5946c', '#6b4a32', '#6b4a32', '#7a4a34', '#3f3a48', '#94363a', M.trim, M.wrap][t], g => { g.lineWidth = 1.8; for (const s of [-1, 1]) { g.moveTo(16, 18); g.bezierCurveTo(16 + s * 5, 18, 16 + s * 12.6, 13, 16 + s * 11, 5.4); g.quadraticCurveTo(16 + s * 8, 3, 16, 3); } g.stroke(); return 'stroked'; }, H({ bevel: 1 }));
      const f = (x, y, l, w, c) => p.tube([[x, y], [x + 1, y + l * 0.5], [x - 0.6, y + l]], w, 0.5, c, H({ sheen: t > 5 ? 0.8 : 0 }));
      const c = ['#c08a86', '#e6d9b8', '#efe3cf', '#4a3a34', '#2c2a38', '#efe3cf', M.metal, M.metal][t];
      if (t === 4) for (const [x, y, r] of [[9, 14, 0.4], [16, 17, 0], [23, 14, -0.4]]) p.with({ rot: r, ox: x, oy: y }, () => { p.blob([[x, y], [x + 3, y + 5], [x, y + 13], [x - 3, y + 5]], c, H({ light: 0.3 })); p.line([[x, y], [x, y + 11]], 1, '#77748a'); });
      else if (t === 0) { p.tube([[16, 17], [19, 21], [14, 25], [18, 30]], 2, 0.6, c, B); p.ellipse(16, 17, 2.6, 2.2, '#7a6456', B); }
      else if (t === 1) for (const [x, y, r] of [[9, 14, 0.35], [16, 17.4, 0], [23, 14, -0.35]]) p.with({ x, y, rot: r }, () => { p.limb(0, 2, 0, 8, 1.5, 1.5, c, B); for (const s of [-1, 1]) { p.ellipse(s * 1.5, 1.8, 1.6, 1.5, c, H({ bevel: 1 })); p.ellipse(s * 1.7, 9, 1.8, 1.7, c, H({ bevel: 1 })); } p.px(-1, 9, '#8a7458', 1, 1); });
      else if (t === 3) for (const [x, y, l, s] of [[8.6, 13.6, 9, -1], [23.4, 13.6, 9, 1], [16, 17, 12, -1]]) { p.tube([[x, y], [x + s * 1.4, y + l * 0.45], [x - s * 1.6, y + l]], 2.9, 0.5, '#6a5650', H({ sheen: 0.8 })); p.ellipse(x, y + 0.6, 3, 2, M.metal, H({ bevel: 1, sheen: 0.6 })); }
      else if (t === 6) for (const [x, y, r] of [[9, 14, 0.3], [16, 17.4, 0], [23, 14, -0.3]]) p.with({ x, y, rot: r }, () => { p.limb(0, 1, 0, 4, 1.8, 1.4, c, H({ bevel: 1, sheen: 1 })); p.limb(0, 6, 0, 8.4, 1.7, 1.3, c, H({ bevel: 1, sheen: 1 })); p.poly([[-1.6, 9.8], [1.6, 9.8], [0, 13.4]], '#eaffff', H({ bevel: 1 })); });
      else if (t === 7) { p.tube([[5.6, 14], [7, 22], [16, 28], [25, 22], [26.4, 14]], 2, 2, '#cdbfe0', H({ bevel: 2 })); for (const [x, y] of [[8.6, 20], [11.4, 23], [14.4, 24.4], [17.4, 24.4], [20.4, 23], [23.2, 20]]) p.poly([[x - 1.4, y + 1.4], [x, y - 2.8], [x + 1.4, y + 1.4]], '#f6eefc', H({ bevel: 1 })); }
      else { if (t !== 2) { f(9, 14, 8, 1.8, c); f(23, 14, 8, 1.8, c); } f(16, 16, t === 2 ? 14 : 12, t === 2 ? 3.4 : 2.4, c); if (t !== 2) { f(12.4, 16, 10, 2, c); f(19.6, 16, 10, 2, c); } }
      for (const [x, y] of [[9, 13], [16, 16.6], [23, 13]]) p.ellipse(x, y, 1.6, 1.5, STUD[t], H({ bevel: 1 })); if (t === 7) p.glow(16, 17, 1, M.glow, 5);
    },
    beads(p, t, M) {
      const c = ['#8a6a48', '#b0603c', '#7a4a34', '#8f8b94', '#efe3cf', '#f0c0a8', '#9ad0f0', '#3a2456'][t], n = 13; p.part(K.mix(c, '#140b16', 0.45), g => { g.lineWidth = 1.2; g.ellipse(16, 12.6, 11.2, 10.2, 0, 0, 7); g.stroke(); return 'stroked'; }, FLAT);
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + 0.5 + i / (n - 1) * (Math.PI * 2 - 1), x = 16 + 11.4 * Math.cos(a), y = 12.4 + 10.4 * Math.sin(a); p.ellipse(x, y, 2.3, 2.3, c, H({ bevel: 2, sheen: 0.7, edge: true })); if (t === 4) p.px(x, y, '#3a7a5a'); if (t === 7) p.px(x - 0.5, y - 0.5, M.glow); }
      if (t === 4) { p.ellipse(16, 26, 4, 4, '#efe3cf', B); p.ellipse(16, 26.4, 2, 2, '#3a7a5a', FLAT); p.px(16, 26, '#140b16'); } else if (t === 6) { p.poly([[16, 20], [17.6, 24.4], [22, 25], [18.6, 28], [19.6, 32], [16, 29.6], [12.4, 32], [13.4, 28], [10, 25], [14.4, 24.4]], M.metal, H({ bevel: 1, sheen: 1 })); }
      else { p.rect(14.8, 22, 2.6, 9.4, M.metal, H({ bevel: 1 })); p.rect(12, 24, 8.2, 2.6, M.metal, H({ bevel: 1 })); } if (t === 7) p.glow(16, 25.2, 1.2, M.glow, 6);
    },
    band(p, t, M) {
      const m = t === 4 ? '#5a5560' : t === 5 ? '#ecdfc0' : M.metal, w = t === 0 ? 3 : 5.4;
      p.part(m, g => { g.lineWidth = w; g.ellipse(16, 17, 10, 10.4, 0, 0, 7); g.stroke(); return 'stroked'; }, H({ bevel: 3, sheen: M.sheen, tex: M.rough > 0.3 ? grain : null }));
      if (t === 0) { p.poly([[13, 3], [21, 2], [21, 8], [18, 7], [14, 8]], m, B); p.poly([[24, 9], [31, 5], [26, 12]], m, B); }
      if (t === 1) for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.5; p.ellipse(16 + 10 * Math.cos(a), 17 + 10.4 * Math.sin(a), 1.7, 1.7, '#c2c6cc', H({ bevel: 1 })); } if (t === 2) p.line([[7, 12], [6.4, 17], [7.6, 22]], 1, '#f4f8fb'); if (t === 3) for (let i = 0; i < 6; i++) p.px(15.5 + 10 * Math.cos(i * 1.05), 16.5 + 10.4 * Math.sin(i * 1.05), M.trim, 2, 2);
      if (t === 4 || t === 5) for (const x of [10, 14, 18, 22]) p.line([[x, 5], [x + 1, 9]], 1, t === 4 ? '#e2533a' : '#94363a');
      if (t === 6) { p.poly([[12, 6], [16, 2.2], [20, 6], [16, 10.4]], M.gem, H({ sheen: 1, bevel: 1 })); p.glow(16, 5.4, 0.9, M.glow, 5); } if (t === 7) p.glowPath(M.glow, g => { g.lineWidth = 1; g.ellipse(16, 17, 10, 10.4, 0, 0, 7); g.stroke(); return 'stroked'; });
    },
    knot(p, t, M) {
      const c = ['#a5946c', '#7a5a38', '#4a3428', '#5f7a40', '#a03a44', '#8a4a34', '#e0b8a8', '#8a5ac0'][t], d = K.mix(c, '#140b16', 0.3), n = 40;
      for (const s of [0, Math.PI]) for (let i = 0; i <= n; i++) { const a = i / n * 6.283, r = 8.6 + 1.7 * Math.sin(a * 5 + s); if (Math.cos(a * 5 + s) > -0.4) p.ellipse(16 + r * Math.cos(a), 18.6 + r * Math.sin(a), 1.7, 1.7, s ? d : c, H({ bevel: 1 })); }
      // a bow only where somebody tied one
      if (t === 0 || t === 6) p.mirror(16, () => p.tube([[16, 9], [11, 3.4], [8, 7], [15, 10]], 1.5, 1.4, c, H({ bevel: 1 })));
      if (t === 1) { p.tube([[14, 10], [12, 6.4], [13.4, 3]], 1.7, 0.6, c, H({ bevel: 1 })); p.tube([[18, 10], [20.4, 7], [25, 6]], 1.7, 0.6, c, H({ bevel: 1 })); p.ellipse(16.6, 4.4, 2.8, 1.8, '#8fae4a', H({ rot: -0.6, bevel: 1 })); }
      if (t === 2) { for (const [x, y] of [[9.6, 4.4], [13, 2.8], [18, 2.6], [22, 5]]) p.tube([[16, 9], [(x + 16) / 2, 5.4], [x, y]], 1.4, 0.6, K.mix(c, '#e8b48a', 0.3), H({ bevel: 1 })); p.rect(13, 7.4, 6, 2.4, '#b03c40', H({ bevel: 1 })); }
      if (t === 3) { p.ellipse(16, 7.4, 4, 3.8, '#a03a44', H({ bevel: 2 })); p.line([[14, 7], [16, 5.4], [18, 7.4], [15.6, 9]], 1, '#5a1a2a'); }
      if (t === 4 || t === 5) { p.part(t === 4 ? '#c23a48' : '#a8622e', g => { g.moveTo(16, 13); g.bezierCurveTo(6.6, 7.4, 10.4, 1, 16, 5); g.bezierCurveTo(21.6, 1, 25.4, 7.4, 16, 13); }, H({ bevel: 3, sheen: 0.5 })); if (t === 4) { p.line([[16, 5.6], [14, 8], [15, 10.6]], 1, '#7a1c30'); p.line([[14, 8], [12, 7]], 1, '#7a1c30'); } else for (const r of [1.4, 3]) p.part('#5e2f1c', g => { g.lineWidth = 0.8; g.ellipse(16, 7.6, r, r * 0.8, 0, 0, 7); g.stroke(); return 'stroked'; }, FLAT); }
      if (t === 7) p.mirror(16, () => p.part('#b48ae8', g => { g.lineWidth = 2; g.moveTo(16, 9); g.bezierCurveTo(12, 2, 5, 4, 6.4, 8.6); g.bezierCurveTo(7.6, 12, 12, 12, 16, 9); g.stroke(); return 'stroked'; }, H({ bevel: 1 }))); if (t === 0 || t > 5) p.ellipse(16, 9, 2.4, 2.2, t >= 5 ? M.metal : d, H({ bevel: 1, light: 0.4 }));
      if (t === 3) for (const [x, y, u, v] of [[6, 15, 1, 13], [26, 15, 31, 12], [8, 26, 4, 30], [24, 26, 28, 30]]) p.limb(x, y, u, v, 1.4, 0.4, c, B); if (t === 7) p.glow(16, 9, 1.2, M.glow, 5);
    },
    eyering(p, t, M) {
      const iris = ['#9ab0a8', '#d9b25f', '#7a9a3a', '#b8c8f0', '#d8344e', '#6aa0d8', '#f08a4b', '#c874ff'][t];
      p.part(t === 0 ? '#96583a' : M.metal, g => { g.lineWidth = 3.4; g.ellipse(16, 21, 7.6, 7.6, 0, 0, 7); g.stroke(); return 'stroked'; }, H({ bevel: 2, sheen: M.sheen }));
      if (t === 6) p.mirror(16, () => { p.ellipse(7, 17, 3, 2.8, '#efe3cf', B); p.px(6, 16, iris, 2, 2); });
      p.part(M.trim, g => { g.moveTo(5, 9.6); g.quadraticCurveTo(16, -3.6, 27, 9.6); g.quadraticCurveTo(16, 21, 5, 9.6); }, B); p.part('#efe3cf', g => { g.moveTo(7.4, 9.6); g.quadraticCurveTo(16, -0.6, 24.6, 9.6); g.quadraticCurveTo(16, 18, 7.4, 9.6); }, H({ bevel: 2 }));
      p.ellipse(16, 9.4, 3.4, 3.6, iris, H({ bevel: 2, sheen: 0.8 })); p.rect(15.4, 7, 1.4, 5, '#140b16', FLAT); if (t === 7) p.glow(16, 9.4, 1.4, M.glow, 7); if (t === 5) p.blob([[21, 13], [22.6, 17], [21, 19], [19.4, 17]], '#79b4e8', H({ bevel: 1, light: 0.4 }));
    }
  });
  ART.book = ART.tome; /* lockets that open, or did: the chain of the amulet, and something to keep a face in */
  ART.locket = (p, t, M) => {
    if (t === 4) return ART.amulet(p, t, M); const m = M.metal, sh = o => H(Object.assign({ sheen: M.sheen, bevel: 2 }, o));
    p.part([M.wrap, m, m, m, m, m, M.trim, M.wrap][t], g => { g.lineWidth = 2; for (const s of [-1, 1]) { g.moveTo(16, 14); g.bezierCurveTo(16 + s * 5, 13, 16 + s * 13.4, 10, 16 + s * 11, 5); g.quadraticCurveTo(16 + s * 8, 2.8, 16, 2.8); } g.stroke(); return 'stroked'; }, H({ bevel: 1, tex: (x, y) => ((x + y) % 3 ? 0.8 : -1.6) }));
    if (t === 0) { p.poly([[15, 16], [11, 14.6], [4.6, 17], [4, 24], [8, 28.6], [15, 27]], '#a08c7c', sh({ tex: grain })); p.ellipse(22, 21.6, 6.4, 7.2, m, sh({ bevel: 1 })); p.ellipse(22, 21.6, 4.6, 5.4, M.dark, FLAT); p.line([[19, 24], [24, 18]], 0.8, '#6a5a50'); p.rect(14.4, 17, 2, 9, '#5e4a3c', H({ bevel: 1 })); p.line([[7, 18.6], [6.6, 23], [9, 26]], 1, '#6a4a38'); p.px(10, 20, '#96583a', 2, 2); return; }
    p.rect(14.4, 12, 3.4, 3.4, M.trim, sh({ bevel: 1 })); p.ellipse(16, 21.8, 7.4, 7.6, m, sh({ bevel: 3 }));
    if (t === 1) { p.part('#5c5e68', g => { g.lineWidth = 1; g.ellipse(16, 21.8, 5.2, 5.4, 0, 0, 7); g.stroke(); return 'stroked'; }, FLAT); for (const [x, y] of [[13, 19], [17, 19], [13, 23], [17, 23]]) p.px(x, y, '#c2c6cc', 2, 2); p.px(15, 21, '#595a64', 2, 2); p.px(15, 18, '#9a9da6', 2, 1); p.px(15, 25, '#9a9da6', 2, 1); p.rect(22.6, 20.6, 2.4, 3, M.trim, H({ bevel: 1 })); }
    if (t === 2) { p.part('#6c7a8c', g => { g.lineWidth = 1; g.ellipse(16, 21.8, 5.6, 5.8, 0, 0, 7); g.stroke(); return 'stroked'; }, FLAT); p.rect(15, 17.4, 2, 9, '#4c586a', FLAT); p.rect(12.4, 20, 7.2, 2, '#4c586a', FLAT); p.ellipse(16, 21, 1.5, 1.5, M.gem, FLAT); p.rect(22.6, 20.6, 2.4, 3, M.trim, H({ bevel: 1 })); }
    if (t === 3) { p.ellipse(16, 21.8, 5.4, 5.6, '#f3e6c8', FLAT); p.part('#6e3a20', g => { g.lineWidth = 2.6; g.ellipse(16, 21.2, 2.7, 2.8, 0, 2.2, 7.4); g.moveTo(14.4, 23.4); g.lineTo(17.6, 26); g.moveTo(17.6, 23.4); g.lineTo(14.4, 26); g.stroke(); return 'stroked'; }, H({ bevel: 1, tex: (x, y) => ((x + y) % 3 ? 0.6 : -1) })); p.rect(14.6, 23, 3, 1.6, M.trim, FLAT); p.line([[12, 19.6], [13, 18]], 1, '#ffffff', { clip: true }); }
    if (t === 5) { p.ellipse(16, 21.8, 5.5, 5.8, '#8a2c3c', H({ bevel: 1 })); p.poly([[14.4, 17], [17.6, 16.8], [19, 18.4], [18.6, 19.6], [19.8, 21], [18.6, 21.6], [18.4, 23], [17, 23.4], [19, 26.6], [13, 26.6], [14, 23], [12.6, 21], [12.8, 18.4]], '#f6ecd6', H({ bevel: 1 })); p.px(17, 19, '#a8907c', 1, 1); p.line([[13, 18], [14.4, 21], [13.4, 23]], 0.8, '#bca688', { clip: true }); }
    if (t === 6) { p.poly([[9, 30], [9, 19], [16, 12.6], [23, 19], [23, 30]], M.trim, sh({ bevel: 1 })); p.poly([[10.8, 28.4], [10.8, 19.8], [16, 15], [21.2, 19.8], [21.2, 28.4]], '#17324e', FLAT); p.ellipse(16, 20.6, 3.7, 3.7, '#ffe9a0', FLAT); p.ellipse(16, 21, 2, 2.4, '#e8c4a8', FLAT); p.poly([[14, 23.4], [18, 23.4], [20.6, 28.4], [11.4, 28.4]], '#e8f4fb', FLAT); p.px(15, 20.6, '#17324e'); p.px(17, 20.6, '#17324e'); p.px(16, 25, M.metal, 1, 3); p.glow(16, 20.6, 0.01, M.glow, 6); }
    if (t === 7) { p.mirror(16, () => p.tube([[11, 16], [7, 14], [7, 10]], 1.8, 0.5, m, B)); p.ellipse(16, 21.8, 5.5, 5.8, '#1a0f28', FLAT); p.ellipse(16, 20, 2.4, 2.8, '#cdbfe0', FLAT); p.part('#cdbfe0', g => { g.moveTo(11.6, 26.4); g.quadraticCurveTo(12.4, 23, 16, 23); g.quadraticCurveTo(19.6, 23, 20.4, 26.4); g.quadraticCurveTo(16, 29, 11.6, 26.4); }, FLAT); p.part(M.glow, g => { g.lineWidth = 1; g.ellipse(16, 21.8, 6, 6.2, 0, 0, 7); g.stroke(); return 'stroked'; }, FLAT); p.glow(16, 20, 0.01, M.glow, 7); }
  }; ART.signet = ART.ring;

  /* ---------- item icons ---------- */
  const uniqueInfo = it => (it.unique && MD.Items && MD.Items.uniques && (MD.Items.uniques[it.unique] || (Array.isArray(MD.Items.uniques) && MD.Items.uniques.find(u => u.id === it.unique)))) || null;
  const baseInfo = it => { const b = MD.Items && MD.Items.bases; return (b && (Array.isArray(b) ? b.find(x => x.id === it.base) : b[it.base])) || null; };
  /* material tier 0-7: the item's own tier, else from its item level */
  function itemTier(it) {
    if (!it) return 0; const b = baseInfo(it), t = it.tier != null ? it.tier : b && b.tier != null ? b.tier : MD.Items && MD.Items.tierOf ? MD.Items.tierOf(it.ilvl || 1) : Math.floor(Math.max(0, (it.ilvl || 1) - 1) / 12);
    return MD.clamp(Math.floor(+t || 0), 0, 7);
  }
  function itemKind(it) {
    const words = [it.type, it.base, it.icon, it.slot, (baseInfo(it) || {}).icon, it.name].map(x => String(x || '').toLowerCase());
    if (MD.WEAPONS.includes(it.type) && it.slot !== 'offhand') return it.type;
    if (ART[it.type]) return it.type;
    if (it.slot === 'offhand' || /shield|tome|buckler|lantern/.test(words[0])) {
      const all = words.join(' ');
      return /tome|book|grimoire|psalter|ledger|hymn|codex|scroll/.test(all) ? 'tome' : /lantern|lamp|candle|censer/.test(all) ? 'lantern' : /dagger|knife|dirk|stiletto/.test(all) ? 'dagger' : 'shield';
    }
    const s = String(it.slot || it.type || 'ring').replace(/\d$/, '');
    return s === 'weapon' ? 'spade' : ART[s] ? s : ART[it.type] ? it.type : 'ring';
  }
  /* weapons lie on the diagonal: [middle of the weapon on its axis, zoom, haft squeeze]. Long hafts are shortened so the
     business end stays big enough to recognise. */
  const FIT = { sword: [10, 0.98, 1], axe: [11.6, 1.02, 0.62], mace: [13.6, 1.14, 0.55], dagger: [5, 1.26, 1], spear: [13.4, 1, 0.57], staff: [13.2, 1.08, 0.58], spade: [12, 1.05, 0.6] };
  /* and where one metal is so much larger than the others that it would not fit */
  const FITS = { axe2: [14.2, 0.98, 0.56], axe4: [14.2, 0.98, 0.56], axe6: [14.2, 0.97, 0.56], axe3: [15, 1.02, 0.54], axe5: [15, 1.02, 0.54], axe7: [15.6, 0.94, 0.54], mace0: [15.2, 1.02, 0.54], mace2: [15.2, 1.02, 0.54], mace5: [15.2, 1, 0.54], mace7: [14.4, 1.08, 0.54], staff4: [15.9, 0.94, 0.54], staff6: [13.4, 1.06, 0.55], staff7: [13.4, 1.06, 0.55] }; for (let t = 0; t < 8; t++) FITS['spade' + t] = [12.6, 1.03, 0.5];
  Object.assign(MD.WeaponArt.FIT, FIT); const FRAME = 32, itemCache = {}, gearCache = {};
  function gearSprite(kind, t) {
    const key = kind + t; if (gearCache[key]) return gearCache[key];
    return gearCache[key] = K.draw(FRAME, FRAME, p => {
      if (!FIT[kind]) return ART[kind](p, t, MATS[t]);
      const [mid, z, sq] = FITS[key] || FIT[kind], at = u => (u < 10 ? 10 - (10 - u) * sq : u) - mid, c = Math.SQRT1_2, wide = kind === 'spear' ? 1.25 : 1.1;
      MD.WeaponArt.draw(p, kind, t, (u, v) => [16 + (at(u) + v * wide) * c * z, 16 + (v * wide - at(u)) * c * z, z], false);
    });
  }
  function itemCanvas(it) {
    const kind = itemKind(it), t = itemTier(it), r = MD.clamp(it.rarity | 0, 0, 4), uq = !!it.unique, key = [kind, t, r, uq ? it.unique : '', MD.RARITIES[r].color].join('/');
    if (itemCache[key]) return itemCache[key];
    const s = gearSprite(kind, t), c = K.cv(FRAME, FRAME), x = c.getContext('2d'), col = K.hex(MD.RARITIES[r].color), a = v => 'rgba(' + col.map(Math.round).join(',') + ',' + v + ')';
    // rarity: coloured haze behind, corner brackets in front
    if (r || uq) { const g = x.createRadialGradient(16, 17, 2, 16, 17, 17); g.addColorStop(0, a(0.16 + r * 0.07)); g.addColorStop(1, a(0)); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }
    if (uq) {
      // uniques wear a halo: the silhouette swollen by one and two pixels
      const d = s.color.getContext('2d').getImageData(0, 0, 32, 32).data, on = (i, j) => i >= 0 && j >= 0 && i < 32 && j < 32 && d[(j * 32 + i) * 4 + 3];
      const near = (i, j, q) => { for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) if (u * u + v * v <= q * q && on(i + u, j + v)) return true; return false; };
      for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) if (!on(i, j)) { if (near(i, j, 1)) { x.fillStyle = a(0.95); x.fillRect(i, j, 1, 1); } else if (near(i, j, 2)) { x.fillStyle = a(0.4); x.fillRect(i, j, 1, 1); } }
    }
    x.drawImage(s.color, 0, 0); x.drawImage(s.glow, 0, 0);
    const len = r === 0 ? 0 : 2 + r; x.fillStyle = a(0.95);
    if (len) for (const [i, j, sx, sy] of [[0, 0, 1, 1], [31, 0, -1, 1], [0, 31, 1, -1], [31, 31, -1, -1]]) { if (r < 3 && (i > 0) !== (j > 0)) continue; for (let k = 0; k < len; k++) { x.fillRect(i + sx * k, j, 1, 1); x.fillRect(i, j + sy * k, 1, 1); } }
    // glint
    if (r >= 2 || uq) {
      const star = (i, j, q) => { x.fillStyle = a(0.9); for (let k = 1; k <= q; k++) { x.fillRect(i - k, j, 1, 1); x.fillRect(i + k, j, 1, 1); x.fillRect(i, j - k, 1, 1); x.fillRect(i, j + k, 1, 1); } x.fillStyle = '#fffaf0'; x.fillRect(i, j, 1, 1); if (q > 1) { x.fillRect(i - 1, j, 1, 1); x.fillRect(i + 1, j, 1, 1); x.fillRect(i, j - 1, 1, 1); x.fillRect(i, j + 1, 1, 1); } };
      const spot = FIT[kind] ? [[23, 7], [8, 9], [26, 24]] : [[25, 7], [6, 22], [26, 26]];
      star(spot[0][0], spot[0][1], r >= 3 || uq ? 3 : 2); if (r >= 4 || uq) star(spot[1][0], spot[1][1], 2); if (uq) star(spot[2][0], spot[2][1], 1);
    }
    return itemCache[key] = c;
  }
  Object.assign(MD.Icons, {
    itemTier, itemKind, itemCanvas,
    /* the bare object without rarity trim, for the 3D view: {w,h,color,glow} */
    itemSprite: it => gearSprite(itemKind(it), itemTier(it)),
    /* the same thing as a drawing for somebody else's painter, 32 x 32, for the figure on the Gear page. Nothing for weapons */
    itemPaint(it) { const k = itemKind(it), t = itemTier(it); return ART[k] ? p => ART[k](p, t, MATS[t]) : null; },
    /* 32x32 data URL */
    item(it) { const c = itemCanvas(it); return c.url || (c.url = c.toDataURL()); },
    itemHtml(it, o) {
      o = o || {}; const s = o.size || 32, k = s * (root.devicePixelRatio || 1) / FRAME, even = k >= 1 && Math.abs(k - Math.round(k)) < 0.01, c = itemCanvas(it);
      const src = even ? this.item(it) : c.big || (c.big = enlarge(c, FRAME * 4).toDataURL());
      return '<img class="ico-item' + (o.cls ? ' ' + o.cls : '') + '" src="' + src + '" width="' + s + '" height="' + s + '" alt="" draggable="false"' + (even ? ' style="image-rendering:pixelated"' : '') + '>';
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
