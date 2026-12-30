/* Marrowdeep minimap: the floor so far, painted pixel by pixel. Rock with a lit top and a dark face, worn floor, torches, and little pictures of whatever has been seen.
   An errand shows as the candle that burns beside it, and as the stub once he has been; whoever he was sent for is the pale skull.
   Four art pixels to a cell while everything seen fits, three when it does not, and then the sheet follows the hero. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, hex = K.hex, P = (rows, c) => ({ rows: rows.split('/'), c: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, hex(v)])) }), INK = hex('#0e080b');
  const ART = {
    foe: P('.###./#o#o#/#####/.#.#.', { '#': '#ff7a5c', o: '#3a0c0c' }), big: P('#.....#/##...##/#######/#oo#oo#/#######/.#####./.#.#.#.', { '#': '#ff5a3c', o: '#fff0b0' }), elite: P('.###./#o#o#/#####/.#.#.', { '#': '#ffb04a', o: '#3a1c0c' }),
    chest: P('.####./######/oo##oo/######', { '#': '#c98a3c', o: '#ffd97a' }), cache: P('.##./####/#oo#', { '#': '#a08a5c', o: '#ffd97a' }), shrine: P('..#../.#o#./.#o#./#####', { '#': '#7fb8ff', o: '#f0fbff' }),
    errand: P('.f./fFf/.#./.#./###', { '#': '#efe4c6', f: '#ffb24a', F: '#fff6d8' }), seen: P('.#./.#./###', { '#': '#8f8078' }), wanted: P('.###./#o#o#/#####/.#.#.', { '#': '#f4e8cc', o: '#a8283a' }),
    stairs: P('##..../oo##../oooo##/oooooo', { '#': '#f4e8d2', o: '#a48f7c' })
  };
  /* the hero, seen from above, looking right or down-right. The other six are turned out of these */
  const EAST = ['.##...', '.o##..', '.oo###', '.oo###', '.o##..', '.##...'], SE = ['..#...', '..##..', '##oo#.', '.#oo#.', '..###.', '.....#'], TEAL = { '#': hex('#8ff5da'), o: hex('#2f9b84') };
  const turn = r => r[0].split('').map((_, i) => r.map(q => q[i]).reverse().join('')), HERO = []; for (let i = 0, a = EAST, b = SE; i < 4; i++) { HERO[i * 2] = a; HERO[i * 2 + 1] = b; a = turn(a); b = turn(b); }
  const grit = K.noise(77); let shade = null, shadeFor = '';
  const col = (v, or) => { try { return typeof v === 'number' ? [v >> 16 & 255, v >> 8 & 255, v & 255] : Array.isArray(v) ? v.map(q => q <= 1 ? q * 255 : q) : typeof v === 'string' ? hex(v) : hex(or); } catch (e) { return hex(or); } };

  /* n: art pixels each way */
  function draw(c, run, n) {
    const m = run.map; if (!m || !m.cells || !(n > 8)) return; if (c.width !== n || c.height !== n) { c.width = n; c.height = n; }
    const b = (MD.DATA.biomes || [])[run.biome] || {}, key = b.id || 'none'; if (shadeFor !== key) { shadeFor = key; const t = col(b.torch, '#ff9a4a'), w = K.mix(col(b.wall, '#5e4048'), hex('#8a6a68'), 0.3), f = col(b.floor, '#4b3833'); shade = { t, top: K.mix(w, t, 0.08), lit: K.mix(K.mix(w, [255, 240, 220], 0.4), t, 0.15), face: K.mix(w, INK, 0.45), dark: K.mix(w, INK, 0.72), floor: K.mix(f, INK, 0.5), chip: K.mix(f, INK, 0.3) }; }
    const W = m.w, H = m.h, seen = m.seen, h = run.hero, open = (i, j) => i >= 0 && j >= 0 && i < W && j < H && !m.cells[j * W + i], known = (i, j) => open(i, j) && (!seen || !!seen[j * W + i]);
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (known(i, j)) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } if (x1 < 0) { x0 = x1 = h.x | 0; y0 = y1 = h.y | 0; } x0--; y0--; x1 += 2; y1 += 2;
    const S = Math.max(x1 - x0, y1 - y0) * 4 <= n ? 4 : 3, along = (a, z, p) => { const w = (z - a) * S; return Math.round(w <= n ? (n - w) / 2 - a * S : MD.clamp(n / 2 - p * S, n - z * S, -a * S)); }, ox = along(x0, x1, h.x), oy = along(y0, y1, h.y);
    const wall = (i, j) => { if (open(i, j)) return false; for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) if (known(i + r, j + q)) return true; return false; };
    const x = c.getContext('2d'), im = x.createImageData(n, n), D = im.data, put = (px, py, q, a) => { if (px < 0 || py < 0 || px >= n || py >= n) return; const k = (py * n + px) * 4; D[k] = q[0]; D[k + 1] = q[1]; D[k + 2] = q[2]; D[k + 3] = a == null ? 255 : a; };
    const i0 = Math.floor(-oy / S), hx = h.x * S + ox, hy = h.y * S + oy;
    for (let j = i0; j <= i0 + n / S + 1; j++) for (let i = Math.floor(-ox / S); i * S + ox < n; i++) {
      const fl = known(i, j), wl = !fl && wall(i, j); if (!fl && !wl) continue; const front = wl && known(i, j + 1), up = !fl ? false : !open(i, j - 1), left = fl && !open(i - 1, j);
      for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) {
        const px = i * S + u + ox, py = j * S + v + oy, g = grit(i * S + u, j * S + v); let q;
        if (fl) { q = up && !v || left && !u ? shade.dark : g > 0.78 ? shade.chip : shade.floor; const d = Math.hypot(px - hx, py - hy); if (d < 9 && (d < 5 || px + py & 1)) q = K.mix(q, TEAL['#'], d < 5 ? 0.24 : 0.16); }
        else if (front) q = v < S - 2 ? (v ? shade.top : shade.lit) : (i * S + u + (v & 1) * 2) % 4 ? shade.face : shade.dark;       // the side that looks at you: courses of stone
        else q = !v && !wall(i, j - 1) ? shade.lit : g > 0.7 ? shade.lit : g < 0.24 ? shade.face : shade.top;
        put(px, py, q);
      }
    }
    // unlit rock: a thin dither, so that the sheet is never plain
    for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) if (!D[(py * n + px) * 4 + 3]) { let near = false; for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = px + d[0], e = py + d[1]; if (a >= 0 && e >= 0 && a < n && e < n && D[(e * n + a) * 4 + 3] === 255) near = true; } put(px, py, near ? INK : grit(px - ox + 400, py - oy + 400) > 0.86 ? [44, 29, 34] : [24, 15, 19], near ? 254 : 236); }
    for (const t of m.torches || []) if (known(Math.floor(t.x + (t.nx || 0) * 0.5), Math.floor(t.y + (t.ny || 0) * 0.5))) { const a = Math.round(t.x * S + ox - 0.5), e = Math.round(t.y * S + oy - 0.5); put(a, e, K.mix(shade.t, [255, 255, 255], 0.35)); put(a, e - 1, shade.t); }
    const stamp = (rows, colr, px, py) => { const w = rows[0].length, l = rows.length, ax = Math.round(px * S + ox - w / 2), ay = Math.round(py * S + oy - l / 2); for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) rows.forEach((r, v) => { for (let u = 0; u < w; u++) if (r[u] !== '.') put(ax + u + d[0], ay + v + d[1], INK); }); rows.forEach((r, v) => { for (let u = 0; u < w; u++) if (r[u] !== '.') put(ax + u, ay + v, colr[r[u]]); }); }, pic = (id, px, py) => stamp(ART[id].rows, ART[id].c, px, py);
    for (const p of m.props || []) if ((p.type === 'chest' || p.type === 'cache' || p.type === 'shrine') && known(Math.floor(p.x), Math.floor(p.y))) pic(p.type, p.x, p.y); else if (p.type === 'errand' && known(Math.floor(p.x), Math.floor(p.y))) pic(p.done ? 'seen' : 'errand', p.x, p.y);
    if (m.exit && known(Math.floor(m.exit.x), Math.floor(m.exit.y))) pic('stairs', m.exit.x, m.exit.y);
    for (const e of run.enemies || []) if (!e.dead && e.hp > 0 && (e.active || known(Math.floor(e.x), Math.floor(e.y)))) pic(e.boss ? 'big' : e.errand ? 'wanted' : e.champion || e.elite ? 'elite' : 'foe', e.x, e.y);
    stamp(HERO[((Math.round(h.ang / (Math.PI / 4)) % 8) + 8) % 8], TEAL, h.x, h.y);
    x.putImageData(im, 0, 0);
  }
  MD.Minimap = { draw };
})(window);
