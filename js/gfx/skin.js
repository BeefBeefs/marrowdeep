/* Marrowdeep skin: turns the pixel letters into two real fonts and the pixel furniture into frames that plain CSS can use.
   Fonts: "Marrow" (small letters, 10 art pixels to the em) and "Marrow Tall" (12 to the em). Sizes should be whole multiples: calc(var(--u)*10), calc(var(--u)*12).
   --u is one art pixel in CSS pixels, a whole number of device pixels. Frames are --px-<name>, used by the .px-<name> rules in css/skin.css. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, F = MD.PixelFont, hex = K.hex, S = MD.Skin = {}, INK = hex('#0e080b');

  /* ---------- letters to a TrueType file ---------- */
  function outline(rows, base) {           // loops round every blob of pixels, so that neighbours leave no seams
    const on = (i, j) => !!(rows[j] && rows[j][i]), from = new Map(), put = (a, b) => { const k = a.join(); if (!from.has(k)) from.set(k, []); from.get(k).push(b); };
    rows.forEach((r, j) => r.forEach((v, i) => { if (!v) return; const y = base - j, x = i; if (!on(i, j - 1)) put([x, y], [x + 1, y]); if (!on(i + 1, j)) put([x + 1, y], [x + 1, y - 1]); if (!on(i, j + 1)) put([x + 1, y - 1], [x, y - 1]); if (!on(i - 1, j)) put([x, y - 1], [x, y]); }));
    const loops = []; for (const [k, l] of from) while (l.length) { const start = k.split(',').map(Number), path = [start]; let at = l.pop(); while (at.join() !== k) { path.push(at); at = from.get(at.join()).pop(); } loops.push(path.filter((p, i) => { const a = path[(i + path.length - 1) % path.length], b = path[(i + 1) % path.length]; return (a[0] - p[0]) * (b[1] - p[1]) !== (a[1] - p[1]) * (b[0] - p[0]); })); }
    return loops;
  }
  function font(face, name) {
    const f = F.FACE[face], EM = face === 'tall' ? 1200 : 1000, U = 100, chars = Object.keys(f.g).filter(c => c.length === 1).sort((a, b) => a.charCodeAt(0) - b.charCodeAt(0)), out = b => { const a = []; return Object.assign(a, { u8: v => a.push(v & 255), u16: v => a.push(v >> 8 & 255, v & 255), u32: v => a.push(v >>> 24, v >> 16 & 255, v >> 8 & 255, v & 255), all: l => { for (const v of l) a.push(v); } }); };
    const box = { w: 3, rows: [[1, 1, 1], [1, 0, 1], [1, 0, 1], [1, 0, 1], [1, 0, 1], [1, 1, 1]] }, glyphs = [box, ...chars.map(c => f.g[c])], glyf = out(), loca = out(), hmtx = out(); let pts = 0, cons = 0, wide = 0;
    for (const g of glyphs) {
      loca.u32(glyf.length); const l = outline(g.rows, f.base).map(p => p.map(q => [q[0] * U, q[1] * U])), adv = (g.w + f.gap) * U; wide = Math.max(wide, adv); const all = l.flat(), xs = all.map(q => q[0]), ys = all.map(q => q[1]); hmtx.u16(adv); hmtx.u16(all.length ? Math.min(...xs) : 0); if (!all.length) continue;
      pts = Math.max(pts, all.length); cons = Math.max(cons, l.length); glyf.u16(l.length); for (const v of [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]) glyf.u16(v); let n = -1; for (const p of l) glyf.u16(n += p.length); glyf.u16(0); for (const q of all) glyf.u8(1); let o = 0; for (const x of xs) { glyf.u16(x - o); o = x; } o = 0; for (const y of ys) { glyf.u16(y - o); o = y; } while (glyf.length % 4) glyf.u8(0);
    }
    loca.u32(glyf.length); const N = glyphs.length, up = (f.base + 1) * U, down = (f.h - f.base + 1) * U;
    const head = out(); for (const v of [0x10000, 0x10000, 0, 0x5F0F3CF5]) head.u32(v); head.u16(3); head.u16(EM); for (let i = 0; i < 4; i++) head.u32(0); for (const v of [0, -down, wide, up, 0, 8, 2, 1, 0]) head.u16(v);
    const hhea = out(); hhea.u32(0x10000); for (const v of [up, -down, 0, wide, 0, 0, wide, 1, 0, 0, 0, 0, 0, 0, 0, N]) hhea.u16(v);
    const maxp = out(); maxp.u32(0x10000); for (const v of [N, pts, cons, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]) maxp.u16(v);
    const seg = chars.map((c, i) => [c.charCodeAt(0), i + 1]).concat([[0xFFFF, 0]]), n = seg.length, p2 = 2 ** Math.floor(Math.log2(n)), cmap = out(); for (const v of [0, 1, 3, 1]) cmap.u16(v); cmap.u32(12); for (const v of [4, 16 + n * 8, 0, n * 2, p2 * 2, Math.log2(p2), (n - p2) * 2]) cmap.u16(v); for (const q of seg) cmap.u16(q[0]); cmap.u16(0); for (const q of seg) cmap.u16(q[0]); for (const q of seg) cmap.u16(q[0] === 0xFFFF ? 1 : q[1] - q[0]); for (let i = 0; i < n; i++) cmap.u16(0);
    const os2 = out(); for (const v of [4, 600, 400, 5, 0, 600, 600, 0, 100, 600, 600, 0, 300, 100, 300, 0]) os2.u16(v); for (let i = 0; i < 10; i++) os2.u8(0); for (const v of [1, 0, 0, 0]) os2.u32(v); os2.all([77, 68, 32, 32]); for (const v of [64, chars[0].charCodeAt(0), chars[chars.length - 1].charCodeAt(0), up, -down, 0, up, down]) os2.u16(v); os2.u32(1); os2.u32(0); for (const v of [(f.base - 2) * U, f.base * U, 0, 32, 1]) os2.u16(v);
    const names = [[1, name], [2, 'Regular'], [4, name], [6, name.replace(/ /g, '')]], nam = out(), txt = out(); nam.u16(0); nam.u16(names.length); nam.u16(6 + 12 * names.length); for (const [id, t] of names) { for (const v of [3, 1, 0x409, id, t.length * 2, txt.length]) nam.u16(v); for (const c of t) txt.u16(c.charCodeAt(0)); } nam.all(txt);
    const post = out(); post.u32(0x30000); post.u32(0); post.u16(-100); post.u16(50); for (let i = 0; i < 5; i++) post.u32(0);
    const T = { 'OS/2': os2, cmap, glyf, head, hhea, hmtx, loca, maxp, name: nam, post }, tags = Object.keys(T).sort(), file = out(), body = out(), k2 = 2 ** Math.floor(Math.log2(tags.length)); file.u32(0x10000); for (const v of [tags.length, k2 * 16, Math.log2(k2), (tags.length - k2) * 16]) file.u16(v);
    for (const t of tags) { const d = T[t], len = d.length; while (d.length % 4) d.push(0); let sum = 0; for (let i = 0; i < d.length; i += 4) sum = (sum + (d[i] << 24 | d[i + 1] << 16 | d[i + 2] << 8 | d[i + 3])) >>> 0; for (const c of t) file.u8(c.charCodeAt(0)); file.u32(sum); file.u32(12 + 16 * tags.length + body.length); file.u32(len); for (const v of d) body.push(v); }
    const buf = new Uint8Array(file.length + body.length); buf.set(file); buf.set(body, file.length); return buf.buffer;
  }
  S.font = font;

  /* ---------- frames ---------- */
  const Q = 4;                                           // every art pixel is drawn as four, so nothing is ever scaled up softly
  const css = document.documentElement.style, set = (name, c) => { const b = K.cv(c.width * Q, c.height * Q), g = b.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, b.width, b.height); css.setProperty('--px-' + name, 'url(' + b.toDataURL() + ')'); };
  /* at(ax, ay, x, y): colour of a pixel, by its distance from the nearest side each way. null: nothing there */
  function paint(w, h, at) { const c = K.cv(w, h), g = c.getContext('2d'), im = g.createImageData(w, h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const q = at(Math.min(x, w - 1 - x), Math.min(y, h - 1 - y), x, y); if (q) { im.data[i] = q[0]; im.data[i + 1] = q[1]; im.data[i + 2] = q[2]; im.data[i + 3] = q[3] == null ? 255 : q[3]; } } g.putImageData(im, 0, 0); return c; }
  const SZ = 48;
  /* a plate: outline, one lit line on top and left, one dark below and right, a stud in each corner, speckled face */
  function plate(o) {
    const n = K.noise(o.seed || 3), face = hex(o.face), lit = hex(o.lit), low = hex(o.low), stud = o.stud && hex(o.stud);
    return paint(SZ, SZ, (ax, ay, x, y) => { const e = Math.min(ax, ay), first = ay < ax ? y < SZ / 2 : x < SZ / 2; if (ax + ay < (o.cut == null ? 1 : o.cut)) return null; if (!e || ax + ay === o.cut) return INK; if (stud && ax > 1 && ax < 4 && ay > 1 && ay < 4) return x % (SZ - 4) === 2 && y % (SZ - 4) === 2 ? K.mix(stud, '#ffffff', 0.4) : stud; if (e === 1) return first ? lit : low; if (e === 2 && o.rim) return hex(o.rim); const v = n(x >> 1, y); return v > 0.72 ? K.mix(face, lit, 0.18) : v < 0.2 ? K.mix(face, INK, 0.28) : face; });
  }
  /* a hole to put something in */
  const well = (face, low, lit) => paint(SZ, SZ, (ax, ay, x, y) => { const e = Math.min(ax, ay), first = ay < ax ? y < SZ / 2 : x < SZ / 2; if (!ax && !ay) return null; return !e ? hex(first ? low : lit) : e === 1 && first ? INK : hex(face); });
  const bits = (rows, col, shade) => { const w = Math.max(...rows.map(r => r.length)); return paint(w, rows.length, (a, b, x, y) => rows[y][x] === '#' ? hex(col) : rows[y][x] === 'o' ? hex(shade || '#0e080b') : null); };
  const ART = {
    x: ['##.....##', '###...###', '.###.###.', '..#####..', '...###...', '..#####..', '.###.###.', '###...###', '##.....##'], q: ['.#####.', '##...##', '.....##', '...###.', '...##..', '.......', '...##..'], down: ['#######', '.#####.', '..###..', '...#...'],
    up: ['....#....', '...###...', '..#####..', '.#######.', '#########', '...###...', '...###...', '...###...', '...###...'], left: ['....#....', '...##....', '..###....', '.########', '#########', '.########', '..###....', '...##....', '....#....'],
    find: ['..####....', '.######...', '##....##..', '##....##..', '##....##..', '##....##..', '.######...', '..######..', '.....####.', '......####', '.......##.'], back: ['..#.......', '.##.......', '########..', '.########.', '..#....###', '........##', '........##', '.......###', '...######.', '...#####..'],
    grow: ['####..####', '###....###', '####..####', '#.##..##.#', '..........', '..........', '#.##..##.#', '####..####', '###....###', '####..####'], shrink: ['#..#..#..#', '.###..###.', '..##..##..', '####..####', '..........', '..........', '####..####', '..##..##..', '.###..###.', '#..#..#..#'],
    plus: ['...##...', '...##...', '...##...', '########', '########', '...##...', '...##...', '...##...'], minus: ['........', '........', '........', '########', '########', '........', '........', '........'], next: ['##....', '###...', '.###..', '..###.', '..###.', '.###..', '###...', '##....'],
    box: ['ooooooooooo', 'o#########o', 'o#ooooooo#o', 'o#ooooooo#o', 'o#ooooooo#o', 'o#ooooooo#o', 'o#ooooooo#o', 'o#ooooooo#o', 'o#ooooooo#o', 'o#########o', 'ooooooooooo'], tick: ['oooooooooooo', 'o########oo#', 'o#oooooo###o', 'o#ooooo###oo', 'o###oo###ooo', 'o####o##o#oo', 'o#o####oo#oo', 'o#oo##ooo#oo', 'o#oooooo##oo', 'o#########oo', 'oooooooooooo']
  };
  S.art = (id, col, k) => { const c = bits(ART[id], col || '#efe3cf'); k = k || 2; return '<img class="px-i" alt="" aria-hidden="true" src="' + (() => { const b = K.cv(c.width * Q, c.height * Q), g = b.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, b.width, b.height); return b.toDataURL(); })() + '" style="width:calc(var(--u)*' + c.width * k / 2 + ');height:calc(var(--u)*' + c.height * k / 2 + ')">'; };
  function diamond() { const n = 27, m = 13; return paint(n, n, (ax, ay, x, y) => { const d = Math.abs(x - m) + Math.abs(y - m); return d > m ? null : d > m - 1.5 ? INK : d > m - 3 ? hex(x + y < n - 1 ? '#c8fff0' : '#2f8b75') : hex(x + y < n - 6 ? '#7fe3c8' : x + y > n + 6 ? '#45a88d' : '#63d3b4'); }); }

  /* one art pixel of text and frames in CSS pixels. Narrow phones get smaller ones */
  S.unit = () => { const d = root.devicePixelRatio || 1, want = root.innerWidth < 480 ? 1.5 : 2; let n = Math.max(1, Math.floor(want * d + 0.3)); if (n / d < 1.3) n++; return n / d; };
  /* --art, --art2: the 32 pixels of a thing in a list and at the head of its card, at a whole number of device pixels each. */
  /* --u: frames, big headings and whatever stands over the dungeon. --lu: letters to read, which follow "Text size" in whole device pixels. --ts: the same for the reading face */
  const fitUnit = () => { const d = root.devicePixelRatio || 1; css.setProperty('--u', S.unit() + 'px'); css.setProperty('--lu', MD.PixelUI.grow(Math.round(S.unit() * d)) / d + 'px'); for (const [k, most] of [['--art', root.innerWidth >= 1140 && root.innerHeight >= 600 ? 64 : 52], ['--art2', 68]]) css.setProperty(k, 32 * Math.max(1, Math.floor(most * d / 32)) / d + 'px'); };
  S.TEXT = [1, 1.15, 1.3]; S.scale = 1;
  /* n: 0 normal, 1 large, 2 largest. Anything else is normal */
  S.text = function (n) { n = S.TEXT[n] ? n : 0; if (S.scale === S.TEXT[n]) return; S.scale = S.TEXT[n]; css.setProperty('--ts', S.scale); document.documentElement.dataset.text = n; fitUnit(); root.dispatchEvent(new Event('resize')); };
  S.init = function () {
    fitUnit(); root.addEventListener('resize', fitUnit);
    for (const [face, name] of [['small', 'Marrow'], ['tall', 'Marrow Tall']]) try { const f = new FontFace(name, font(face, name), { weight: '100 900' }); document.fonts.add(f); f.load().catch(e => console.warn('No pixel letters: ' + e.message)); } catch (e) { console.warn('No pixel letters: ' + e.message); }
    const W = MD.PixelUI.wood; for (const t of ['wood', 'lit', 'glow', 'dark', 'red', 'bone', 'plank', 'off']) set(t, W(SZ, SZ, t, 11, false, true));
    set('card', plate({ face: '#26181d', lit: '#6e4f48', low: '#150c10', stud: '#8d8790', cut: 2, seed: 5 })); set('has', plate({ face: '#2b2220', lit: '#a07a4c', low: '#1b110d', stud: '#d9b25f', cut: 2, seed: 6 }));
    set('sheet', MD.PixelUI.plaque(SZ, SZ, '#8a6a4c', 0, 33, true)); set('tip', plate({ face: '#160d11', lit: '#7b5a48', low: '#3a2822', stud: '#8d8790', cut: 2, seed: 9 })); set('head', plate({ face: '#35231f', lit: '#6b4a3a', low: '#1c100e', cut: 0, seed: 7 }));
    set('on', plate({ face: '#3a2822', lit: '#63d3b4', low: '#4db397', stud: '#ffe2a8', cut: 2, seed: 8 })); set('lav', plate({ face: '#26202f', lit: '#7d6fae', low: '#17111f', stud: '#b3a5f5', cut: 2, seed: 4 }));      // the chosen card, and a card about being dug up
    for (const n of [1, 2, 3, 4]) set('rar' + n, MD.PixelUI.pips(n));
    set('well', well('#150c10', '#0a0507', '#4a3438')); set('wellon', well('#241519', '#63d3b4', '#63d3b4')); set('slot', well('#1c1216', '#0a0507', '#6e4f48')); set('lvl', diamond());
    for (const [n, a, c] of [['box', 'box', '#94796f'], ['tick', 'tick', '#63d3b4'], ['x', 'x', '#b39d93'], ['q', 'q', '#b39d93'], ['down', 'down', '#d9c6b2']]) set(n, bits(ART[a], c));
    document.body.classList.add('skinned');
  };
})(window);
