/* Marrowdeep pixel lettering, drawn by hand so that nothing on the stone or over a fight depends on a web font.
   Two faces: `small` (7 rows and 2 for tails) is carved and spoken, `big` (9 rows, two pixel strokes) is for damage. `tall` is small, stretched and bold.
   Damage() paints one floating number, Tomb() the stone at the end of a descent. Everything is drawn one canvas pixel per art pixel and scaled up by CSS. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit;

  /* rows from the top, '/' between rows. A leading number skips that many empty rows */
  const SMALL = {
    a: '2.##./...#/.###/#..#/.###', b: '#.../#.../###./#..#/#..#/#..#/###.', c: '2.##/#../#../#../.##', d: '...#/...#/.###/#..#/#..#/#..#/.###', e: '2.##./#..#/####/#.../.###',
    f: '..#/.#./###/.#./.#./.#./.#.', g: '2.###/#..#/#..#/#..#/.###/...#/.##.', h: '#.../#.../###./#..#/#..#/#..#/#..#', i: '#/./#/#/#/#/#', j: '.#/../.#/.#/.#/.#/.#/.#/#.', k: '#.../#.../#..#/#.#./##../#.#./#..#', l: '#./#./#./#./#./#./.#',
    m: '2##.#./#.#.#/#.#.#/#.#.#/#.#.#', n: '2###./#..#/#..#/#..#/#..#', o: '2.##./#..#/#..#/#..#/.##.', p: '2###./#..#/#..#/#..#/###./#.../#...', q: '2.###/#..#/#..#/#..#/.###/...#/...#', r: '2#.#/##./#../#../#..', s: '2.###/#.../.##./...#/###.',
    t: '.#./.#./###/.#./.#./.#./..#', u: '2#..#/#..#/#..#/#..#/.###', v: '2#...#/#...#/#...#/.#.#./..#..', w: '2#...#/#.#.#/#.#.#/#.#.#/.#.#.', x: '2#..#/#..#/.##./#..#/#..#', y: '2#..#/#..#/#..#/#..#/.###/...#/.##.', z: '2####/...#/.##./#.../####',
    A: '.##./#..#/#..#/####/#..#/#..#/#..#', B: '###./#..#/#..#/###./#..#/#..#/###.', C: '.###/#.../#.../#.../#.../#.../.###', D: '###./#..#/#..#/#..#/#..#/#..#/###.', E: '####/#.../#.../###./#.../#.../####', F: '####/#.../#.../###./#.../#.../#...',
    G: '.###/#.../#.../#.##/#..#/#..#/.###', H: '#..#/#..#/#..#/####/#..#/#..#/#..#', I: '###/.#./.#./.#./.#./.#./###', J: '..##/...#/...#/...#/...#/#..#/.##.', K: '#..#/#..#/#.#./##../#.#./#..#/#..#', L: '#.../#.../#.../#.../#.../#.../####',
    M: '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#', N: '#..#/##.#/##.#/#.##/#.##/#..#/#..#', O: '.##./#..#/#..#/#..#/#..#/#..#/.##.', P: '###./#..#/#..#/###./#.../#.../#...', Q: '.##./#..#/#..#/#..#/#..#/#.#./.#.#', R: '###./#..#/#..#/###./#.#./#..#/#..#',
    S: '.###/#.../#.../.##./...#/...#/###.', T: '#####/..#../..#../..#../..#../..#../..#..', U: '#..#/#..#/#..#/#..#/#..#/#..#/.##.', V: '#...#/#...#/#...#/#...#/#...#/.#.#./..#..', W: '#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#', X: '#..#/#..#/#..#/.##./#..#/#..#/#..#',
    Y: '#...#/#...#/.#.#./..#../..#../..#../..#..', Z: '####/...#/..#./.#../#.../#.../####',
    0: '.##./#..#/#..#/#..#/#..#/#..#/.##.', 1: '.#./##./.#./.#./.#./.#./###', 2: '.##./#..#/...#/..#./.#../#.../####', 3: '###./...#/...#/.##./...#/...#/###.', 4: '#..#/#..#/#..#/####/...#/...#/...#', 5: '####/#.../###./...#/...#/#..#/.##.',
    6: '.##./#.../#.../###./#..#/#..#/.##.', 7: '####/...#/...#/..#./.#../.#../.#..', 8: '.##./#..#/#..#/.##./#..#/#..#/.##.', 9: '.##./#..#/#..#/.###/...#/...#/.##.',
    '.': '6#', ',': '6.#/.#/#.', '!': '#/#/#/#/#/./#', '?': '.##./#..#/...#/..#./.#../..../.#..', "'": '#/#', '’': '.#/.#/#.', '‘': '.#/#./#.', '“': '.#.#/#.#./#.#.', '”': '.#.#/.#.#/#.#.', '"': '#.#/#.#', '-': '4###', '–': '4####', '+': '2..#../..#../#####/..#../..#..',
    ':': '3#/./.#'.replace('.#', '#'), ';': '3.#/../.#/.#/#.', '(': '.#/#./#./#./#./#./.#', ')': '#./.#/.#/.#/.#/.#/#.', '/': '..#/..#/.#./.#./.#./#../#..', '&': '.#../#.#./#.#./.#../#.##/#.#./.#.#', '%': '##..#/##..#/...#./..#../.#.../#..##/#..##', '…': '6#.#.#', '∞': '3.#.#./#.#.#/.#.#.', '×': '2#...#/.#.#./..#../.#.#./#...#', '=': '3####/..../####', '*': '1#.#/.#./#.#', '°': '.#./#.#/.#.', ' ': '6..'
  };
  const BIG = {
    0: '.#####./#######/##...##/##...##/##...##/##...##/##...##/#######/.#####.', 1: '..##/.###/####/..##/..##/..##/..##/..##/..##', 2: '.#####./#######/##...##/.....##/...####/.####../###..../#######/#######', 3: '######./#######/.....##/.....##/..####./.....##/.....##/#######/######.',
    4: '##...##/##...##/##...##/##...##/#######/#######/.....##/.....##/.....##', 5: '#######/#######/##...../######./#######/.....##/##...##/#######/.#####.', 6: '.#####./######./##...../######./#######/##...##/##...##/#######/.#####.', 7: '#######/#######/.....##/....###/...###./...##../..###../..##.../..##...',
    8: '.#####./#######/##...##/##...##/.#####./##...##/##...##/#######/.#####.', 9: '.#####./#######/##...##/##...##/#######/.######/.....##/.######/.#####.',
    '.': '7##/##', '+': '2..##../..##../######/######/..##../..##..', '-': '4#####/#####', '!': '###/###/###/###/.#./.#./.../###/###', '∞': '3.##..##./#..##..#/#..##..#/.##..##.',
    K: '##...##/##..###/##.###./#####../####.../#####../##.###./##..###/##...##', M: '##...##/###.###/#######/#######/##.#.##/##...##/##...##/##...##/##...##', B: '#####../######./##..##./##..##./######./#######/##...##/#######/######.', T: '########/########/...##.../...##.../...##.../...##.../...##.../...##.../...##...',
    Q: '.#####./#######/##...##/##...##/##...##/##.#.##/##..###/#######/.####.#', S: '.#####./#######/##...../######./.######/.....##/.....##/#######/.#####.', O: '.#####./#######/##...##/##...##/##...##/##...##/##...##/#######/.#####.', N: '##...##/###..##/####.##/#######/##.####/##..###/##...##/##...##/##...##', D: '######./#######/##...##/##...##/##...##/##...##/##...##/#######/######.',
    a: '3.####./....##/.#####/##..##/##..##/.#####', c: '3.####/#####/##.../##.../#####/.####', e: '3.####./##..##/######/##..../######/.#####', i: '##/##/../##/##/##/##/##/##', o: '3.####./######/##..##/##..##/######/.####.', p: '3#####./######/##..##/##..##/######/#####./##..../##....', x: '3##..##/######/.####./.####./######/##..##', ' ': '8...'
  };
  function parse(set) {
    const out = {}; for (const k in set) { const m = /^(\d?)([.#/]+)$/.exec(set[k]), rows = Array(+m[1] || 0).fill('').concat(m[2].split('/')), w = Math.max(...rows.map(r => r.length)); out[k] = { w, rows: rows.map(r => [...r.padEnd(w, '.')].map(c => c === '#')) }; } return out;
  }
  const small = parse(SMALL), big = parse(BIG), tall = {};
  for (const k in small) {   // two pixel strokes, three rows taller
    const g = small[k], fat = g.rows.map(r => Array.from({ length: g.w + 1 }, (_, i) => !!(r[i] || r[i - 1]))), rows = []; if (k === ' ') { tall[k] = g; continue; }
    for (let i = 0; i < Math.max(7, fat.length); i++) { const r = fat[i] || []; rows.push(r); if (i === 1 || i === 3 || i === 5) rows.push(/[-.,–…]/.test(k) || i === 1 && k === 'i' ? [] : r); }
    tall[k] = { w: g.w + 1, rows };
  }
  /* stretching fills in the letters with three strokes or a slant, so those are drawn by hand */
  Object.assign(tall, parse({ W: '##....##/##....##/##....##/##.##.##/##.##.##/##.##.##/##.##.##/########/########/.##..##.', M: '##....##/###..###/########/########/##.##.##/##.##.##/##....##/##....##/##....##/##....##', w: '3##....##/##....##/##.##.##/##.##.##/##.##.##/########/.##..##.', m: '3#######./########/##.##.##/##.##.##/##.##.##/##.##.##/##.##.##', N: '##...##/###..##/###..##/####.##/##.#.##/##.####/##..###/##..###/##...##/##...##',
    K: '##..##/##..##/##.##./##.##./####../####../##.##./##.##./##..##/##..##', k: '##..../##..../##..../##..##/##.##./####../###.../####../##.##./##..##', 0: '.####./##..##/##..##/##..##/##..##/##..##/##..##/##..##/##..##/.####.',
    G: '.####./##..##/##..../##..../##..../##.###/##..##/##..##/##..##/.#####', '%': '##...##/##..##./....##./...##../...##../..##.../..##.../.##..../.##..##/##...##' }));
  const FACE = { small: { g: small, h: 9, base: 7, gap: 1 }, tall: { g: tall, h: 12, base: 10, gap: 1 }, big: { g: big, h: 11, base: 9, gap: 1 } };
  /* letters the face lacks lose their accents first, and become a question mark only after that */
  const glyph = (f, c) => f.g[c] || f.g[c.normalize('NFD')[0]] || small[c] || f.g['?'] || small['?'];
  const width = (t, face) => { const f = FACE[face]; let w = 0; for (const c of t) w += glyph(f, c).w + f.gap; return Math.max(0, w - f.gap); };
  /* calls put(x, y) for every inked pixel */
  function write(t, face, x, y, put) { const f = FACE[face]; for (const c of t) { const g = glyph(f, c); g.rows.forEach((r, j) => r.forEach((on, i) => { if (on) put(x + i, y + j); })); x += g.w + f.gap; } return x; }
  /* words that would leave a lonely last line are shared out instead */
  function wrap(t, face, max) {
    const go = lim => { const out = []; let line = ''; for (const w of t.split(/\s+/)) { const q = line ? line + ' ' + w : w; if (line && width(q, face) > lim) { out.push(line); line = w; } else line = q; } if (line) out.push(line); return out; };
    const n = go(max).length; let lo = max; for (let m = max - 2; m > max * 0.55; m -= 2) { const l = go(m); if (l.length > n || l.some(x => width(x, face) > max)) break; lo = m; } return go(lo);
  }

  /* ---------- damage ---------- */
  const INK = [20, 8, 18], hex = K.hex;
  /* top, middle, bottom. Every element keeps its own hue all the way down, so two at once are never mistaken for each other */
  const HUES = {
    phys: ['#ffffff', '#fff0d6', '#f2bf8c'], fire: ['#fff3a3', '#ff9b2b', '#f23c22'], frost: ['#f4feff', '#86dbff', '#3a86f5'], storm: ['#fffff0', '#fff04d', '#e9b800'], venom: ['#f1ffb5', '#a5ee3a', '#2fa644'], shadow: ['#f8e0ff', '#c87bff', '#7b3cf2'],
    crit: ['#fffbd0', '#ffd02e', '#ff7417'], hurt: ['#ffdccf', '#ff5f4a', '#cf1f3a'], heal: ['#eafff4', '#5cf2b5', '#1aa980'], dim: ['#f4ebe4', '#cbb9ae', '#a18d85']
  };
  const ramps = {}; for (const k in HUES) ramps[k] = HUES[k].map(hex);
  /* c: the canvas to paint. face: 'big' or 'small'. ring: a second outline in the number's own colour, for critical hits. Returns the size in art pixels */
  function damage(c, t, hue, face, ring) {
    const f = FACE[face], p = ring ? 2 : 1, w = width(t, face) + p * 2, h = f.base + p * 2 + 1 + (face === 'small' && /[gjpqy,;]/.test(t) ? 2 : 0), ink = new Uint8Array(w * h), r = ramps[hue] || ramps.phys;
    write(t, face, p, p, (x, y) => { if (y < h - p) ink[y * w + x] = 1; });
    const near = (m, x, y, v) => { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if ((v < 2 || !i || !j) && x + i >= 0 && y + j >= 0 && x + i < w && y + j < h && m[(y + j) * w + x + i] === v) return true; return false; };
    const grow = (from, to) => { const src = ink.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!src[y * w + x] && near(src, x, y, from)) ink[y * w + x] = to; };
    grow(1, 2); if (ring) grow(2, 3); for (let x = 0; x < w; x++) for (let y = h - 1; y > 0; y--) if (!ink[y * w + x] && ink[(y - 1) * w + x] === (ring ? 3 : 2)) { ink[y * w + x] = ring ? 3 : 2; break; }    // the drop under it
    if (c.width !== w) c.width = w; if (c.height !== h) c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      if (!ink[i]) continue; const u = Math.min(1, Math.max(0, (y - p) / (f.base - 1))), k = i * 4; let q;
      if (ink[i] === 1) q = u < 0.24 ? r[0] : u < 0.62 ? r[1] : r[2]; else if (ink[i] === 2) q = INK; else q = K.mix(r[2], INK, 0.42);
      if (ink[i] === 1 && (y - p === 2 || y - p === 5) && face === 'big' && (x + y & 1)) q = r[u < 0.4 ? 0 : 1];    // one dithered row where the bands meet
      D[k] = q[0]; D[k + 1] = q[1]; D[k + 2] = q[2]; D[k + 3] = 255;
    }
    g.putImageData(im, 0, 0); return { w, h };
  }

  /* ---------- the stone ---------- */
  const SKULL = ['..#######..', '.#########.', '###########', '##..###..##', '#....#....#', '##..###..##', '#####.#####', '.####.####.', '..#######..', '..#.#.#.#..', '..#.#.#.#..'], GLASS = ['#########', '.#.....#.', '.#.....#.', '..#...#..', '...#.#...', '....#....', '...#.#...', '..#.#.#..', '.#.###.#.', '.#######.', '#########'];
  /* o: { top, name, text, foot, spare, seed, snail }. w: art pixels across. Returns { w, h, canvas } */
  function tomb(o, w) {
    const rng = MD.rng(o.seed || 1), edge = 7, inner = w - edge * 2 - 6, mx = Math.floor(w / 2), roomy = w >= 88, lines = [];
    // set the words first: the stone is cut to fit them
    let y = roomy ? 14 : 10; const mark = o.spare ? GLASS : SKULL, my = y; y += mark.length + (roomy ? 7 : 5);
    const put = (t, face, after) => { for (const l of wrap(t, face, face === 'tall' ? inner : inner - (roomy ? 8 : 4))) { lines.push([l, face, y]); y += FACE[face].h + (face === 'small' ? 1 : 0); } y += after; };
    put(o.top, 'small', 1); put(o.name, o.name.split(' ').some(x => width(x, 'tall') > inner) ? 'small' : 'tall', 1); const rule = y; y += 5; put(o.text, 'small', 2); put(o.foot, 'small', 0);
    const sh = Math.max(y + 5, Math.round(w * (roomy ? 1.02 : 1.1))), slack = sh - y - 5, drop = Math.floor(slack * 0.45), H = sh + 9, x0 = 4, x1 = w - 4, round = Math.round((x1 - x0) * 0.42), n = K.noise(o.seed || 7), col = o.spare ? '#7f968a' : '#90858b', lo = K.hex(o.spare ? '#2c3a35' : '#2f2630'), hi = K.hex(o.spare ? '#bccfc2' : '#cfc3c0');
    const shape = (c, g) => { c.moveTo(x0 + g, sh); c.lineTo(x0 + g, round * 0.8 + g); c.bezierCurveTo(x0 + g, round * 0.25 + g, x0 + round * 0.55 + g * 0.5, 1 + g, mx, 1 + g); c.bezierCurveTo(x1 - round * 0.55 - g * 0.5, 1 + g, x1 - g, round * 0.25 + g, x1 - g, round * 0.8 + g); c.lineTo(x1 - g, sh); c.closePath(); };
    const grain = (x, y) => n(x >> 1, y >> 1) * 0.5 + n(x * 3 + 5, y) * 0.35 + (y / sh - 0.5) * -0.5, worn = (x, y) => Math.max(0, n(x >> 1, y >> 1) - 0.72) * -2.4 + n(x * 3 + 5, y) * 0.1 + (y / sh - 0.5) * -0.35;   // the face is rubbed smooth so that it can be read
    const spr = K.draw(w, H, p => {
      p.part(col, c => shape(c, 0), { bevel: 4, tex: grain });
      p.part(col, c => shape(c, 5), { bevel: 2, dark: 0.45, tex: worn, edge: false });      // the sunk face, a shade darker than the rim
      p.part(col, c => shape(c, 6), { bevel: 0, tex: worn, light: 0.22, edge: false, dither: 0.45 });
      if (!o.spare) for (let i = 0; i < 3; i++) { let a = i ? x0 + (i & 1 ? 0 : x1 - x0) : x1 - 6, b = [round * 1.1, sh * 0.62, sh * 0.8][i], d = i === 1 ? 1 : -1; const pts = [[a, b]]; for (let k = 0; k < 3; k++) pts.push([a += d * (1 + rng() * 1.3), b += (rng() - 0.3) * 4]); p.line(pts, 1, '#3b3039'); p.line(pts.map(q => [q[0], q[1] + 1]), 1, '#b0a3a3', { alpha: 0.45 }); }
      if (!o.spare) for (const s of [[x1 - 1, round * 1.55, 2.4], [x0, sh * 0.47, 2]]) p.ellipse(s[0], s[1], s[2], s[2] * 0.8, '#4c4048', { bevel: 2, clip: true, edge: false });         // chips out of the edge
      const moss = o.spare ? '#4f7a56' : '#58744a'; for (let x = x0 + 1; x < x1; x += 2) { const e = Math.min(x - x0, x1 - x) / (x1 - x0), m = Math.max(0, 7 - e * 26) + rng() * 4; if (m > 1.5) p.rect(x, sh - m, 2, m + 1, moss, { bevel: 0, clip: true, edge: false, tex: n }); }
      p.part('#5b4030', c => { c.moveTo(0, H); c.lineTo(0, H - 3); c.quadraticCurveTo(w * 0.1, H - 8, mx, H - 9); c.quadraticCurveTo(w * 0.9, H - 8, w, H - 3); c.lineTo(w, H); }, { bevel: 4, tex: n });
      for (let i = 0; i < w / 9; i++) p.ellipse(3 + rng() * (w - 6), H - 2 - rng() * 3, 1 + rng(), 1, '#8d7a6c', { bevel: 1, edge: false });
      for (const s of [1, w * 0.16, w * 0.83, w - 5]) for (let i = 0; i < 4; i++) { const x = s + i * 1.4, h = 3 + rng() * 5; p.line([[x, H - 3], [x + (rng() - 0.5) * 3, H - 3 - h]], 1, i & 1 ? '#6f9a50' : '#48703f'); }
    });
    const c = K.flat(spr), g = c.getContext('2d'), im = g.getImageData(0, 0, w, H), D = im.data, set = (x, y, q, a) => { if (x < 0 || y < 0 || x >= w || y >= H) return; const k = (y * w + x) * 4; if (!D[k + 3]) return; for (let i = 0; i < 3; i++) D[k + i] += (q[i] - D[k + i]) * a; };
    // cut into the stone: a lit lower lip first, then the dark of the groove over it
    const cut = (draw, deep) => { draw((x, y) => set(x + (deep ? 1 : 0), y + 1, hi, deep ? 0.8 : 0.55)); draw((x, y) => set(x, y, lo, 0.94)); };
    cut(q => mark.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') q(mx - (r.length >> 1) + i, my + j + (drop >> 1)); })), true);
    for (const l of lines) cut(q => write(l[0], l[1], Math.round(mx - width(l[0], l[1]) / 2), l[2] + drop, q), l[1] === 'tall');
    cut(q => { const a = Math.min(20, inner / 3 | 0); for (let i = -a; i <= a; i++) if (Math.abs(i) > 3) q(mx + i, rule + 1 + drop); for (const d of [[0, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) q(mx + d[0], rule + d[1] + drop); });
    g.putImageData(im, 0, 0); const slug = o.snail && MD.SnailArt && MD.SnailArt.tiny;
    if (slug) { const sx = Math.round(w * 0.6), sy = H - slug.h - 4; for (let x = sx + 13; x < w - 2; x++) if (x % 7) { g.fillStyle = x % 5 ? '#93a9ae' : '#eaf6f7'; g.fillRect(x, H - 5 + (x > w * 0.9 ? 1 : 0), 1, 1); } slug((x, y, q) => { g.fillStyle = q; g.fillRect(sx + x, sy + y, 1, 1); }); }      // he goes by in front of it (js/snail.js)
    return { w, h: H, canvas: c };
  }
  /* the narrowest stone a name goes on without losing a letter */
  const slab = name => Math.max(...String(name).split(' ').map(q => width(q, 'small'))) + 16;
  MD.PixelFont = { FACE, width, wrap, write, damage, tomb, slab, HUES, has: (c, face) => !!FACE[face || 'small'].g[c] };
})(typeof window !== 'undefined' ? window : globalThis);
