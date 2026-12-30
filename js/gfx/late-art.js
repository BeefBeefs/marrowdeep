/* Marrowdeep pictures for js/tricks.js: the signs over whoever knows one (MD.TrickArt), and the four who came late to the deep places (js/data/tricks.js, the numbers).
   Every enemy is one function(p, pose), with the brushes from sprites-e.js as in areas-e-sprites.js and areas-f-sprites.js. */
(function (root) {
  'use strict';
  const MD = root.MD;

  /* ================= signs, 9 x 9 and a dark edge ================= */
  const SIGN = {
    swap: ['..#......', '.##......', '#########', '.##......', '..#...#..', '......##.', '#########', '......##.', '......#..'],
    borrow: ['..#.#....', '..#.#.#..', '#.#.#.#..', '#.#####..', '########.', '.#######.', '..#####..', '...###...', '..#####..'],
    behind: ['...###...', '..#####..', '..#####..', '.........', '#########', '####.####', '.###.###.', '..##.##..', '...###...'],
    share: ['..#......', '..#......', '.###..#..', '.###..##.', '#########', '#####.##.', '#####.#..', '.###.....', '.........'],
    copy: ['#######..', '#.....#..', '#.###.#.#', '#.....###', '#.##.###.', '#...###..', '#..###...', '#..##.#..', '#######..'],
    late: ['..#####..', '.#.....#.', '#...#...#', '#...#...#', '#...###.#', '#.......#', '#.......#', '.#.....#.', '..#####..'],
    up: ['....#....', '...###...', '..#####..', '.#######.', '...###...', '...###...', '.........', '#########', '#########'],
    hide: ['..#####..', '.###.###.', '.##...##.', '.....###.', '....###..', '....##...', '.........', '....##...', '....##...'],
    count: ['.#...###.', '##..##.##', '.#..#...#', '.#..#...#', '.#..#...#', '.#..#...#', '.#..#...#', '.#..##.##', '###..###.'],
    heir: ['....#....', '#...#...#', '#..###..#', '##.###.##', '#########', '#########', '#########', '.........', '#########']
  };
  const urls = {}, A = MD.TrickArt = {
    SIGN,
    /* the picture is 11 x 11: the sign, two tones of it, and one dark pixel all round */
    url(id, color) {
      const k = id + color; if (urls[k]) return urls[k]; const S = SIGN[id]; if (!S) return ''; const c = document.createElement('canvas'); c.width = c.height = 11; const g = c.getContext('2d'), at = (x, y) => x >= 0 && y >= 0 && x < 9 && y < 9 && S[y][x] === '#';
      for (let y = -1; y < 10; y++) for (let x = -1; x < 10; x++) {
        const on = at(x, y); if (!on && ![-1, 0, 1].some(i => [-1, 0, 1].some(j => at(x + i, y + j)))) continue;
        g.fillStyle = on ? color : '#0e080b'; g.fillRect(x + 1, y + 1, 1, 1); if (on) { g.fillStyle = at(x, y - 1) ? 'rgba(20,8,30,' + (y > 5 ? 0.22 : 0) + ')' : 'rgba(255,243,220,.5)'; g.fillRect(x + 1, y + 1, 1, 1); }
      }
      return (urls[k] = c.toDataURL());
    },
    html: (id, color) => '<img src="' + A.url(id, color) + '" alt="" draggable="false">'
  };

  /* ================= the four ================= */
  const K = MD.SpriteKit; if (!K || !K.brush) return;
  const { FLAT, CLIP, opt, tex, mottle, strokes, polys, dots, rects, teeth, shag, hem, hand, joint, def, ring, DARK, PI } = K.brush;
  const GOLD = '#e8b84a', stroke = (p, c, w, f, o) => p.part(c, g => { g.lineWidth = w; f(g); g.stroke(); return 'stroked'; }, o);
  /* an eye that means it: white, a lit iris, a pupil and a brow */
  const eye = (p, x, y, r, s, iris, brow, dip, e) => { p.ellipse(x, y, r + 1.3, r + 1.1, '#2a1424', { bevel: 1 }); p.ellipse(x, y, r, r - 0.2, '#fff8e4', { bevel: 2 }); p.glow(x - s * 0.5, y + 0.4, r * 0.46 * e, iris, 7); p.ellipse(x - s * 0.7, y + 0.6, 1.1, 1.6, DARK, FLAT); p.poly([[x - s * (r + 2), y - r + 2.4 + dip], [x - s * (r + 1), y - r - 2 + dip], [x + s * (r + 3), y - r - 3], [x + s * (r + 3), y - r + 1]], brow, { bevel: 2 }); };

  /* he only wants to sleep. He has wanted to since 1911 */
  function neighbour(p, o) {
    const SK = '#e8a488', W = '#e8e4f4', B = '#6484d8', n = tex(31, 0.25), b = o.b, X = 66, str = (x, y) => (((x + 300 + (y >> 3)) % 11) < 4 ? -3 : 0.5) + n(x, y) * 0.4;
    const broom = () => p.with({ x: o.pR[0], y: o.pR[1], rot: o.rR, sx: o.k || 1, sy: o.k || 1 }, () => {
      p.limb(0, 40, 0, -46, 2.8, 2.8, '#c88c4c', { bevel: 2, tex: (x, y) => tex(7)(x, y >> 3) * 0.6 }); p.poly([[-5, -44], [5, -44], [15, -68], [9, -72], [3, -70], [-2, -73], [-8, -70], [-15, -67]], '#f0c04c', { bevel: 4, tex: (x, y) => ((x + 200) % 4 < 1 ? -1.6 : 0.4) }); for (const y of [-50, -56]) strokes(p, [[[-6 - (-50 - y) * 0.5, y], [6 + (-50 - y) * 0.5, y]]], 2, '#c84848'); p.rect(-5, -46, 10, 5, '#c84848', { bevel: 1 });
      p.ellipse(0, 0, 7.6, 7, SK, { bevel: 4, tex: n }); strokes(p, [[[-6, -3], [6, -3]], [[-6, 0.6], [6, 0.6]], [[-5, 4], [5, 4]]], 1.2, '#a8604c');
    });
    for (const [s, k] of [[-1, o.lL], [1, o.lR]]) { p.limb(X + s * 11, 104 + b, X + s * 13, 122 - k, 6, 5, SK, { bevel: 4, tex: n, dark: s > 0 ? 0.12 : 0 }); p.blob([[X + s * 13 - 9, 132 - k], [X + s * 13 - 9, 124 - k], [X + s * 13, 120 - k], [X + s * 13 + 9 + s * 3, 125 - k], [X + s * 13 + 10 + s * 5, 132 - k]], '#c0485c', { bevel: 4, tex: mottle(5, 2, 0.4) }); p.ellipse(X + s * 15, 123 - k, 4.6, 4, '#fff0e0', { bevel: 2 }); }
    // the arm with the broom goes behind when it hangs, before when it falls
    joint(p, [X + 19, 58 + b], o.eR, o.pR, 9.6, 9.4, 8, W, { bevel: 6, tex: str, dark: 0.08 }); if (!o.open) broom();
    p.blob([[X - 19, 52 + b], [X, 46 + b], [X + 19, 52 + b], [X + 27, 78 + b], [X + 32, 110 + b * 0.5], [X + 16, 107 + b * 0.5], [X, 113 + b * 0.5], [X - 16, 107 + b * 0.5], [X - 32, 110 + b * 0.5], [X - 27, 78 + b]], W, { bevel: 13, tex: str });
    stroke(p, B, 2.4, g => { g.moveTo(X - 31, 107 + b * 0.5); g.quadraticCurveTo(X - 15, 102, X, 109 + b * 0.5); g.quadraticCurveTo(X + 15, 102, X + 31, 107 + b * 0.5); }, opt(CLIP, { bevel: 1 })); dots(p, [[X, 66 + b, 2], [X, 76 + b, 2], [X, 86 + b, 2]], GOLD, { bevel: 1, edge: true }); p.poly([[X - 13, 53 + b], [X, 63 + b], [X + 13, 53 + b], [X + 8, 47 + b], [X - 8, 47 + b]], B, { bevel: 2 });
    p.with({ x: X + o.hx, y: 31 + b + o.hy, sx: o.s, sy: o.s, rot: o.r }, () => {
      // the cap, with a will of its own
      p.blob([[-20, -6], [-14, -21], [4, -28], [22, -22 + o.cap * 0.3], [35, -6 + o.cap], [36, 8 + o.cap], [30, 7 + o.cap], [25, -4 + o.cap * 0.6], [19, -8]], B, { bevel: 6, tex: (x, y) => (((x + y + 300) % 12) < 5 ? 1.4 : -0.6) }); shag(p, 33, 13 + o.cap, 6.6, 6.6, 12, 0.2, '#fff0e0', { bevel: 4 }, 4);
      for (const s of [-1, 1]) { p.ellipse(s * 20, 3, 5.6, 7, SK, { bevel: 3, tex: n }); p.ellipse(s * 20.6, 3, 2.6, 4, '#b0604c', { bevel: 1 }); }
      p.blob([[-20, -2], [-18, -13], [0, -17], [18, -13], [20, -2], [19, 12], [10, 22], [0, 24], [-10, 22], [-19, 12]], SK, { bevel: 10, tex: n, sheen: 0.3 }); p.limb(-20, -10, 20, -10, 4.4, 4.4, '#fff0e0', { bevel: 3, tex: mottle(3, 2, 0.5) }); dots(p, [[-14, 9, 4.6, 3.4], [14, 9, 4.6, 3.4]], '#d85c5c', opt(CLIP, { tex: tex(4, 0.5) }));
      for (const s of [-1, 1]) { p.ellipse(s * 8.6, 3.6, 6.6, 3.4, '#a87090', { bevel: 1 }); eye(p, s * 8.6, -0.6, 5, s, '#ff5a3a', '#f4ece0', 3 + o.br, o.e); }
      if (o.open) { p.blob([[-11, 13], [11, 13], [9, 24], [0, 29], [-9, 24]], '#5a1030', { bevel: 1 }); p.ellipse(0, 25, 5.4, 3, '#f08098', { bevel: 1 }); teeth(p, [-10, 13], [0, 15], [10, 13], 6, 4.6, '#fff4dc', { bevel: 1, edge: true }); } else strokes(p, [[[-6, 18.6], [0, 17], [6, 18.6]]], 1.8, '#6a2838');
      p.blob([[-5, 0], [0, -2], [5, 0], [7, 8], [0, 11.4], [-7, 8]], '#f07c6c', { bevel: 5, sheen: 0.6 }); for (const s of [-1, 1]) p.blob([[0, 10], [s * 8, 9], [s * 17, 14 + o.br], [s * 21, 9], [s * 18, 18 + o.br], [s * 8, 17]], '#f4ece0', { bevel: 3, tex: (x, y) => ((y + 200) % 3 < 1 ? -1 : 0.3) });
    });
    if (o.open) { joint(p, [X - 27, 65 + b], o.eL, o.pL, 10.8, 10.6, 9.2, '#3a3458', { bevel: 0 }); joint(p, [X - 27, 65 + b], o.eL, o.pL, 9.6, 9.4, 8, '#cdc6e6', { bevel: 6, tex: (x, y) => (((x + y + 300) % 11) < 4 ? -3 : 0.5) }); p.with({ x: o.pL[0], y: o.pL[1], rot: Math.atan2(o.pL[1] - o.eL[1], o.pL[0] - o.eL[0]) }, () => p.rect(-12, -9, 6, 18, B, { bevel: 2 })); } else joint(p, [X - 19, 58 + b], o.eL, o.pL, 9.6, 9.4, 8, W, { bevel: 6, tex: str }); if (o.open) { broom(); p.with({ x: o.pL[0], y: o.pL[1], rot: o.rR }, () => { p.ellipse(0, 0, 8.4, 8, SK, { bevel: 4, tex: n }); strokes(p, [[[-7, -3.4], [7, -3.4]], [[-7, 0.6], [7, 0.6]], [[-6, 4.4], [6, 4.4]]], 1.2, '#a8604c'); }); } else { p.ellipse(o.pL[0], o.pL[1] + 2, 7.6, 7.4, SK, { bevel: 4, tex: n }); strokes(p, [[[o.pL[0] - 4, o.pL[1] - 2], [o.pL[0] - 5, o.pL[1] + 7]], [[o.pL[0], o.pL[1] - 2], [o.pL[0], o.pL[1] + 8]], [[o.pL[0] + 4, o.pL[1] - 2], [o.pL[0] + 4.6, o.pL[1] + 7]]], 1.2, '#a8604c'); }
    if (o.dust) dots(p, [[96, 4, 3], [112, 8, 2.4], [84, 9, 2]], '#b8a890', { bevel: 1, edge: true });
  }
  def('undersides_neighbour', 154, 166, 1.2, (p, o) => p.with({ x: 6, y: 30 }, () => neighbour(p, o)), [
    { b: 0, lL: 0, lR: 0, hx: 0, hy: 0, r: 0, s: 1, br: 0, e: 1, cap: 0, eR: [97, 76], pR: [104, 66], rR: 0.06, eL: [34, 76], pL: [38, 92], rL: 1.6 }, { b: 2, lL: 0, lR: 0, hx: 1, hy: 1, r: 0.06, s: 1, br: 1, e: 0.75, cap: 5, eR: [99, 72], pR: [104, 57], rR: 0.02, dust: 1, eL: [33, 78], pL: [37, 94], rL: 1.6 },
    { b: -1, lL: 5, lR: 0, hx: -3, hy: 4, r: -0.08, s: 1.16, br: 3, e: 1.4, open: 1, cap: -8, k: 1.22, eR: [106, 78], pR: [92, 93], rR: -1.27, eL: [28, 82], pL: [57, 82] }]);

  /* in mourning since Tuesday, in case */
  function kin(p, o) {
    const C = '#5c4488', CD = '#3a2a60', SK = '#f0c8b8', TAPE = '#f8d040', n = tex(43, 0.25), b = o.b, X = 66;
    p.blob([[X - 20, 60 + b], [X + 20, 60 + b], [X + 34, 124], [X + 22, 131], [X, 127], [X - 22, 131], [X - 34, 124]], CD, { bevel: 9, tex: n }); for (const s of [-1, 1]) p.blob([[X + s * 11 - 8, 132], [X + s * 11 - 7, 126], [X + s * 11 + 7, 126], [X + s * 11 + 8 + s * 4, 132]], '#1c1024', { bevel: 3, sheen: 0.9 });
    p.blob([[X - 21, 54 + b], [X, 47 + b], [X + 21, 54 + b], [X + 25, 78 + b], [X + 31, 112], [X + 14, 116], [X + 3, 92 + b], [X - 3, 92 + b], [X - 14, 116], [X - 31, 112], [X - 25, 78 + b]], C, { bevel: 11, tex: n }); p.poly([[X - 11, 50 + b], [X + 11, 50 + b], [X + 2, 82 + b], [X - 2, 82 + b]], '#f4ecf8', { bevel: 3 }); p.poly([[X - 3.4, 54 + b], [X + 3.4, 54 + b], [X + 5, 72 + b], [X, 79 + b], [X - 5, 72 + b]], '#d83c5c', { bevel: 2, sheen: 0.5 });
    for (const s of [-1, 1]) p.poly([[X + s * 9, 49 + b], [X + s * 19, 53 + b], [X + s * 20, 64 + b], [X + s * 13, 68 + b], [X + s * 3, 85 + b]], '#7c60b0', { bevel: 3 }); dots(p, [[X - 9, 88 + b, 2.2], [X + 9, 88 + b, 2.2]], GOLD, { bevel: 1, edge: true });
    // a flower for the buttonhole. It has been used before
    dots(p, [[X - 17, 60 + b, 3], [X - 13, 57 + b, 3], [X - 13, 62 + b, 3], [X - 18, 56 + b, 3]], '#fff4f8', { bevel: 2, edge: true }); p.ellipse(X - 15.4, 59 + b, 1.8, 1.8, GOLD, { bevel: 1 });
    // the paper, which he has read ahead in
    joint(p, [X - 20, 60 + b], o.eL, [o.pL[0] + 14, o.pL[1] - 3], 9, 8.6, 7, C, { bevel: 6, tex: n }); p.with({ x: o.pL[0], y: o.pL[1], rot: o.rL }, () => {
      p.ellipse(15, 3, 7, 6.6, SK, { bevel: 4, tex: n });
      p.poly([[-14, -20], [12, -20], [13, 14], [9, 20], [-13, 19]], '#fff0c8', { bevel: 2, tex: mottle(6, 2, 0.3) }); p.limb(-15, -20, 13, -20, 3.4, 3.4, '#f0dca0', { bevel: 2 }); rects(p, [[-10, -13, 15, 1.6], [-10, -9, 18, 1.6], [-10, -5, 12, 1.6], [-10, 3, 16, 1.6]], '#a08460'); p.ellipse(6, 12, 4.4, 4.4, '#d83c4c', { bevel: 2, sheen: 0.8 }); p.limb(16, 2, 5, -1, 3.8, 2.8, SK, { bevel: 2, tex: n });
    });
    p.with({ x: X + o.hx, y: 29 + b + o.hy, sx: o.s, sy: o.s, rot: o.r }, () => {
      for (const s of [-1, 1]) p.ellipse(s * 18, 4, 4.4, 6, SK, { bevel: 3, tex: n }); p.blob([[-17, -8], [0, -14], [17, -8], [18, 6], [13, 18], [0, 25], [-13, 18], [-18, 6]], SK, { bevel: 9, tex: n, sheen: 0.3 }); for (const s of [-1, 1]) p.blob([[s * 18, -8], [s * 13, -9], [s * 15, 6], [s * 18, 10]], '#3a2438', { bevel: 2 }); dots(p, [[-12, 11, 4, 2.8], [12, 11, 4, 2.8]], '#e88c94', CLIP);
      for (const s of [-1, 1]) eye(p, s * 8, 1, 4.8, s, '#58e08c', '#3a2438', o.br - 1, o.e); p.blob([[-3, 1], [0, -1], [3, 1], [5, 9], [0, 11.4], [-5, 9]], '#f4a898', { bevel: 4, sheen: 0.5 });
      // brave
      const J = o.j; p.blob([[-13, 11], [0, 14], [13, 11], [10, 19 + J], [0, 23 + J], [-10, 19 + J]], '#5a1030', { bevel: 1 }); teeth(p, [-12, 11.6], [0, 14.6], [12, 11.6], 7, 4.6, '#fff8e8', { bevel: 1, edge: true }); if (J > 2) { teeth(p, [-9, 19 + J], [0, 23 + J], [9, 19 + J], 6, -4, '#fff8e8', { bevel: 1, edge: true }); p.ellipse(0, 18 + J, 5, 2.4, '#f08098', { bevel: 1 }); } strokes(p, [[[-15, 9], [-13, 12]], [[15, 9], [13, 12]]], 1.4, '#a86858');
      if (!J) p.glow(-9, 9, 1.8, '#8cd8ff', 5);
      // hat and crape
      p.blob([[14, -14], [24, -10], [27 + o.v, 14], [30 + o.v, 34], [21 + o.v, 30], [19, 8]], CD, { bevel: 4, tex: n }); p.ellipse(0, -11, 26, 5.6, CD, { bevel: 3, sheen: 0.5 }); p.poly([[-15, -13], [15, -13], [18, -40], [9, -43], [-9, -43], [-18, -40]], CD, { bevel: 7, sheen: 0.6, tex: n }); p.ellipse(0, -41, 17.6, 4, '#54407c', { bevel: 2 }); p.poly([[-15.4, -13], [15.4, -13], [16.4, -21], [-16.4, -21]], '#d83c5c', { bevel: 2, sheen: 0.4 });
    });
    // and the tape
    joint(p, [X + 20, 60 + b], o.eR, o.pR, 9, 8.6, 7, C, { bevel: 6, tex: n, dark: 0.06 }); const L = o.tape, tick = (x, y) => (((x + y * 0.4 + 400) % 6) < 1.4 ? -3.2 : 0.3); p.tube(L, 3.8, 3.8, TAPE, { bevel: 1, tex: tick }); const q = L[L.length - 1]; p.rect(q[0] - 3.4, q[1] - 5, 7, 10, '#c8d4dc', { bevel: 1, sheen: 1 });
    p.ellipse(o.pR[0] + 2, o.pR[1] - 2, 9.6, 9.6, '#38b0a0', { bevel: 4, sheen: 0.8 }); p.ellipse(o.pR[0] + 2, o.pR[1] - 2, 4, 4, GOLD, { bevel: 2, sheen: 1 }); for (const i of [0, 1, 2, 3]) p.limb(o.pR[0] - 7, o.pR[1] - 5 + i * 3.6, o.pR[0] + 1, o.pR[1] - 4 + i * 3.4, 2.4, 2, SK, { bevel: 2 });
  }
  def('waitinglist_kin', 158, 164, 1.2, (p, o) => p.with({ x: 8, y: 30 }, () => kin(p, o)), [
    { b: 0, hx: 0, hy: 0, r: 0, s: 1, br: 0, j: 0, e: 1, v: 0, eL: [36, 76], pL: [24, 92], rL: -0.12, eR: [98, 78], pR: [104, 90], tape: [[106, 96], [110, 108], [106, 120], [114, 126]] }, { b: 2, hx: 1, hy: 1, r: 0.07, s: 1, br: 1, j: 0, e: 0.75, v: 3, eL: [35, 78], pL: [24, 94], rL: 0.02, eR: [99, 79], pR: [105, 88], tape: [[107, 94], [113, 108], [107, 121], [112, 128]] },
    { b: 0, hx: 0, hy: 4, r: -0.05, s: 1.16, br: 3, j: 8, e: 1.4, v: -4, eL: [32, 70], pL: [20, 54], rL: -0.4, eR: [106, 64], pR: [116, 48], tape: [[121, 52], [132, 78], [112, 104], [72, 108], [38, 96], [16, 106]] }]);

  /* a wedding, seen from close up */
  function cousin(p, o) {
    const BK = '#a86c40', BD = '#74442c', SK = '#e4b07c', LF = '#5fc04c', JK = '#3c8c8c', n = tex(53, 0.3), b = o.b, X = 68, bark = (x, y) => (((x * 2 + (y >> 2) + 400) % 9) < 2 ? -2.6 : 0.4) + n(x, y) * 0.6;
    const leaf = (x, y, r, s, c) => p.with({ x, y, rot: r, sx: s, sy: s }, () => { p.blob([[0, 0], [5, -5], [13, -4], [19, 1], [12, 5], [4, 4.6]], c || LF, { bevel: 2 }); strokes(p, [[[1, 0.4], [9, 0], [17, 1]]], 1.2, '#2f7a34'); });
    // one foot, one root
    p.limb(X + 12, 96 + b, X + 14, 122, 9, 7.6, '#4c5474', { bevel: 5, tex: n }); p.blob([[X + 5, 132], [X + 5, 122], [X + 21, 122], [X + 28, 128], [X + 29, 132]], '#6c3428', { bevel: 4, sheen: 0.7 });
    p.tube([[X - 12, 92 + b], [X - 15, 112], [X - 28, 128], [X - 42, 131]], 11, 3, BK, { bevel: 6, tex: bark }); p.tube([[X - 12, 98 + b], [X - 11, 116], [X - 13, 126], [X - 5, 132]], 9, 3, BK, { bevel: 5, tex: bark }); p.tube([[X - 14, 110], [X - 22, 122], [X - 24, 132]], 6, 2.4, BD, { bevel: 3 });
    // his side
    if (!o.open) { joint(p, [X + 19, 58 + b], o.eR, o.pR, 9.6, 9, 7.6, JK, { bevel: 6, tex: n, dark: 0.06 }); hand(p, o.pR[0], o.pR[1], o.rR, 1.35, SK, { spread: 0.5, curl: 0.35 }); p.with({ x: o.pR[0], y: o.pR[1], rot: o.rR }, () => p.rect(-4, -7, 6, 14, '#f8f0dc', { bevel: 2 })); }
    p.blob([[X - 2, 48 + b], [X + 20, 53 + b], [X + 26, 74 + b], [X + 25, 102 + b], [X - 2, 105 + b]], JK, { bevel: 9, tex: n }); p.poly([[X - 1, 50 + b], [X + 11, 50 + b], [X + 2, 80 + b], [X - 1, 80 + b]], '#f8f0dc', { bevel: 2 }); p.poly([[X + 1, 55 + b], [X + 9, 51 + b], [X + 10, 60 + b]], '#e0484c', { bevel: 2 }); dots(p, [[X + 7, 86 + b, 2], [X + 7, 95 + b, 2]], GOLD, { bevel: 1, edge: true });
    // the other family
    p.blob([[X + 2, 47 + b], [X - 18, 50 + b], [X - 28, 70 + b], [X - 26, 104 + b], [X + 2, 107 + b]], BK, { bevel: 10, tex: bark }); ring(p, X - 14, 76 + b, 6.4, 7.6, 2.4, BD); p.ellipse(X - 14, 76 + b, 3, 4, '#3c2018', { bevel: 1 });
    p.tube([[X - 20, 58 + b], ...o.bough], 9.4, 4, BK, { bevel: 6, tex: bark }); const T = o.bough[o.bough.length - 1]; for (const [dx, dy] of o.twigs) p.tube([[T[0], T[1]], [T[0] + dx * 0.5 - 1, T[1] + dy * 0.6], [T[0] + dx, T[1] + dy]], 4, 1.6, BK, { bevel: 3 }); o.twigs.forEach(([dx, dy], i) => leaf(T[0] + dx * 0.8, T[1] + dy * 0.8, Math.atan2(dy, dx) + (i % 2 ? 0.7 : -0.6), 0.85, i % 2 ? '#8cd860' : LF)); const m = o.bough[0]; leaf(m[0] - 2, m[1] - 4, -2.1, 0.9); p.line([[m[0] + 2, m[1] + 6], [m[0] + 2, m[1] + 14 + b]], 1.4, BD); p.ellipse(m[0] + 2, m[1] + 20 + b, 7, 7, '#f0404c', { bevel: 4, sheen: 0.9 });
    p.with({ x: X + o.hx, y: 30 + b + o.hy, sx: o.s, sy: o.s, rot: o.r }, () => {
      p.ellipse(20, 3, 5, 6.6, SK, { bevel: 3, tex: n }); p.blob([[0, -18], [14, -14], [20, -2], [18, 13], [9, 22], [-1, 24]], SK, { bevel: 8, tex: n, sheen: 0.3 }); p.blob([[1, -19], [-13, -17], [-21, -4], [-19, 12], [-10, 23], [1, 25]], BK, { bevel: 8, tex: bark });
      p.blob([[1, -10], [4, -21], [18, -19], [22, -8], [15, -11]], '#5c2c24', { bevel: 4, tex: n }); p.ellipse(13, 11, 4.4, 3, '#f08070', CLIP);
      for (const [x, y, r, s, c] of [[-14, -14, -2.5, 1, LF], [-9, -17, -1.9, 1.15, '#8cd860'], [-3, -18, -1.2, 1, LF], [-17, -9, 2.9, 0.9, '#8cd860']]) leaf(x, y, r + o.lf, s, c);
      eye(p, 8.6, -0.4, 5, 1, '#48a0ff', '#5c2c24', o.br, o.e); eye(p, -9, -0.4, 5.6, -1, '#ffb020', LF, o.br + 1, o.e);
      const J = o.j; if (J) { p.blob([[-13, 11], [13, 11], [10, 20 + J], [0, 25 + J], [-10, 20 + J]], '#501024', { bevel: 1 }); p.ellipse(0, 21 + J, 5.4, 3, '#f08098', { bevel: 1 }); teeth(p, [-12, 11], [-6, 12.6], [0, 13], 3, 7, '#c8e078', { bevel: 1, edge: true }); teeth(p, [1, 13], [7, 12.6], [12, 11], 3, 4.6, '#fff8e8', { bevel: 1, edge: true }); } else { strokes(p, [[[-11, 12], [-6, 15], [0, 14]]], 2, '#3c1c14'); strokes(p, [[[1, 14], [7, 12], [11, 14]]], 1.8, '#8c3c34'); teeth(p, [-9, 14], [-6, 15.4], [-2, 14.8], 2, 4, '#c8e078', { bevel: 1, edge: true }); }
      p.blob([[-1, -2], [4, 0], [6, 8], [-1, 10]], '#f4b888', { bevel: 3 }); p.blob([[0, -2], [-5, 1], [-6, 8], [0, 10]], BD, { bevel: 3 });
      // the join
      strokes(p, [[[0, -18], [1, -6]], [[0, 16], [0, 24]]], 1.4, '#401c18', opt(CLIP)); for (const y of [-14, -9]) strokes(p, [[[-4, y], [4, y + 1]]], 1.8, '#fff4d8', { clip: false });
    });
    // and what holds it
    for (const [y, w] of [[64, 29], [90, 29]]) { p.poly([[X - w, y + b - 3], [X, y + b + 1], [X + w - 1, y + b - 3], [X + w - 1, y + b + 4], [X, y + b + 9], [X - w, y + b + 5]], '#f4e4b8', { bevel: 3, tex: mottle(8, 2, 0.5) }); strokes(p, [[[X - w + 3, y + b + 1], [X, y + b + 5], [X + w - 4, y + b + 1]]], 1, '#c8a878'); } p.poly([[X - 3, 97 + b], [X - 13, 108 + b], [X - 5, 106 + b], [X - 3, 112 + b], [X + 3, 98 + b]], '#f4e4b8', { bevel: 2 }); p.ellipse(X, 95 + b, 5, 4.4, '#fff4d8', { bevel: 3 });
    // his fist, on behalf of both families
    if (o.open) { joint(p, [X + 28, 67 + b], o.eR, o.pR, 9.6, 10, 11, JK, { bevel: 6, tex: n }); p.with({ x: o.pR[0], y: o.pR[1], rot: o.rR }, () => { p.ellipse(1, -5, 13.4, 12, '#f8f0dc', { bevel: 3 }); p.blob([[-15, -2], [-11, -10], [0, -12], [12, -10], [16, -1], [14, 11], [4, 15], [-9, 14], [-15, 7]], SK, { bevel: 6, tex: n }); for (let i = 0; i < 4; i++) p.ellipse(-11 + i * 7.4, 1 + (i === 1 || i === 2 ? -1.4 : 0), 4.2, 8, SK, { bevel: 3, light: 0.1 }); p.limb(-10, 10.6, 5, 9.4, 4.6, 4, SK, { bevel: 3 }); }); }
  }
  def('orchard_cousin', 166, 160, 1.18, (p, o) => p.with({ x: 14, y: 24 }, () => cousin(p, o)), [
    { b: 0, hx: 0, hy: 0, r: 0, s: 1, br: 0, j: 0, e: 1, lf: 0, eR: [100, 78], pR: [104, 92], rR: 1.5, bough: [[30, 66], [20, 48]], twigs: [[-14, -10], [-4, -18], [8, -14]] }, { b: 2, hx: 1, hy: 1, r: 0.06, s: 1, br: 1, j: 0, e: 0.75, lf: 0.12, eR: [100, 80], pR: [105, 95], rR: 1.4, bough: [[30, 68], [18, 52]], twigs: [[-14, -7], [-6, -18], [7, -15]] },
    { b: -1, hx: 1, hy: 4, r: 0.07, s: 1.15, br: 3, j: 7, e: 1.4, lf: -0.2, open: 1, eR: [112, 75], pR: [111, 95], rR: 0.15, bough: [[28, 44], [26, 18]], twigs: [[-18, -8], [-4, -22], [14, -14]] }]);

  /* it has been counting since the plughole */
  function watch(p, o) {
    const G = '#e8a838', GD = '#b06c28', F = '#fff2d4', n = tex(61, 0.2), b = o.b, X = 66, Y = 70 + b;
    // the chain it came in on
    const beads = (pts, m) => { const at = t => { const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), u = f - i, a = pts[Math.max(0, i - 1)], q = pts[i], d = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)]; return [0, 1].map(k => 0.5 * (2 * q[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * q[k] + 4 * d[k] - e[k]) * u * u + (3 * q[k] - a[k] - 3 * d[k] + e[k]) * u * u * u)); }; for (let i = 0; i < m; i++) { const q = at(i / (m - 1)); if (i % 2) ring(p, q[0], q[1], 4.4, 3.6, 2.2, G); else p.ellipse(q[0], q[1], 2.6, 3.4, GD, { bevel: 2, sheen: 1 }); } return at(1); };
    const t = beads(o.chain, 17); p.rect(t[0] - 3, t[1] - 9, 6, 18, '#d0dce4', { bevel: 2, sheen: 1 });
    // legs off a bath
    for (const [s, k] of [[-1, o.lL], [1, o.lR]]) { joint(p, [X + s * 22, 104 + b], [X + s * 34, 110 - k], [X + s * 28, 124 - k], 8, 7, 5.4, G, { bevel: 5, sheen: 0.9, dark: s > 0 ? 0.1 : 0 }); p.blob([[X + s * 28 - 11, 132 - k], [X + s * 28 - 9, 124 - k], [X + s * 28, 121 - k], [X + s * 28 + 9, 124 - k], [X + s * 28 + 11, 132 - k]], G, { bevel: 4, sheen: 0.9 }); strokes(p, [[[X + s * 28 - 4, 126 - k], [X + s * 28 - 5, 131 - k]], [[X + s * 28 + 4, 126 - k], [X + s * 28 + 5, 131 - k]]], 1.4, '#7c4420'); }
    // the lid
    if (o.open) p.with({ x: X, y: Y - 40, rot: o.lid }, () => { ring(p, 0, -37, 11, 11, 5, G, { bevel: 3, sheen: 1 }); p.ellipse(0, -16, 40, 19, GD, { bevel: 6, sheen: 0.7 }); p.ellipse(0, -14, 34, 14, '#8c3448', { bevel: 3 }); teeth(p, [-34, -10], [0, 2], [34, -10], 10, 11, '#fff8ea', { bevel: 2, edge: true }); });
    // crown and bow
    if (!o.open) { ring(p, X, Y - 56, 11, 11, 5, G, { bevel: 3, sheen: 1 }); p.rect(X - 7, Y - 49, 14, 10, GD, { bevel: 3, sheen: 0.8 }); strokes(p, [-4, 0, 4].map(u => [[X + u, Y - 48], [X + u, Y - 41]]), 1.4, '#7c4420'); }
    p.ellipse(X, Y, 45, 43, G, { bevel: 12, sheen: 0.9, tex: n }); ring(p, X, Y, 39.6, 37.6, 2.4, '#ffe08c', { sheen: 1 }); p.ellipse(X, Y, 36, 34, '#8c5424', { bevel: 1 }); p.ellipse(X, Y, 34, 32, F, { bevel: 5, tex: mottle(12, 2, 0.25) });
    if (o.open) { p.rect(X - 9, Y - 49, 18, 10, GD, { bevel: 3, sheen: 0.8 }); strokes(p, [-3, 3].map(u => [[X + u, Y - 49], [X + u, Y - 40]]), 1.4, '#7c4420'); }   // the hinge
    // twelve strokes and no figures: they would only be read
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, big = i % 3 === 0, c = Math.sin(a), s = -Math.cos(a), q = big ? 23.5 : 26.6; if (i > 4 && i < 8 && o.open) continue; p.line([[X + c * q, Y + s * q * 0.94], [X + c * 30, Y + s * 30 * 0.94]], big ? 3.4 : 1.8, big ? '#5c2c5c' : '#a07880'); }
    p.with({ x: X + o.hx, y: Y + o.hy, rot: o.r }, () => {
      for (const s of [-1, 1]) eye(p, s * 11.4, -6, 6.8, s, '#40e0f0', '#5c2c5c', 2 + o.br, o.e);
      if (o.j) { p.blob([[-17, 9], [0, 7], [17, 9], [14, 23], [0, 29], [-14, 23]], '#5a1030', { bevel: 1 }); p.ellipse(0, 24, 7, 3.6, '#f08098', { bevel: 2 }); teeth(p, [-16, 9], [0, 8.4], [16, 9], 7, 7, '#fff8ea', { bevel: 1, edge: true }); teeth(p, [-13, 23], [0, 28.6], [13, 23], 6, -5, '#fff8ea', { bevel: 1, edge: true }); }
      else { strokes(p, [[[-9, 17], [0, 14.6], [9, 17]]], 2.2, '#5c2c5c'); }
    });
    // the hands make a moustache, and it is always about that time
    for (const [a, l, w] of [[o.h1, 25, 3.2], [o.h2, 18, 4]]) p.with({ x: X + o.hx * 0.6, y: Y + 4 + o.hy * 0.6, rot: a }, () => p.poly([[-4, -1.6], [l * 0.55, -w], [l, 0], [l * 0.55, w], [-4, 1.6]], '#d83c4c', { bevel: 2, sheen: 0.5 })); p.ellipse(X + o.hx * 0.6, Y + 4 + o.hy * 0.6, 3.8, 3.8, G, { bevel: 2, sheen: 1 });
    // a crack, and what is left of the bath
    strokes(p, [[[X + 32, Y - 14], [X + 23, Y - 17], [X + 20, Y - 23], [X + 14, Y - 26]], [[X + 23, Y - 17], [X + 21, Y - 11]]], 1.4, '#7898a8'); p.limb(X - 27, Y - 14, X - 19, Y - 24, 2.2, 1.6, '#ffffff', { bevel: 0, edge: false }); for (const [x, y, r] of [[X - 41, Y + 16, 4.4], [X - 36, Y + 24, 3.4], [X + 40, Y - 20, 3.8]]) p.ellipse(x, y, r, r, '#c8f4ff', { bevel: 2, sheen: 1 });
  }
  def('drain_watch', 160, 158, 1.05, (p, o) => p.with({ x: 13, y: 22 }, () => watch(p, o)), [
    { b: 0, lL: 0, lR: 0, hx: 0, hy: 0, r: 0, br: 0, e: 1, h1: PI + 0.16, h2: -0.16, chain: [[106, 58], [122, 62], [128, 80], [116, 92], [122, 108], [134, 112]] }, { b: 2, lL: 0, lR: 0, hx: 0, hy: 1, r: 0.05, br: 1, e: 0.75, h1: PI - 0.1, h2: 0.1, chain: [[106, 60], [121, 60], [130, 76], [119, 92], [120, 107], [131, 116]] },
    { b: 0, lL: 7, lR: 0, hx: 0, hy: 0, r: -0.04, br: 4, e: 1.35, j: 1, open: 1, lid: -0.12, h1: PI - 0.36, h2: 0.36, chain: [[106, 58], [124, 58], [136, 44], [128, 28], [130, 10], [140, -4]] }]);
})(typeof window !== 'undefined' ? window : globalThis);
