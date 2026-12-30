/* Marrowdeep pixel furniture: nailed boards for the menu and for the buttons over the dungeon, painted by the sprite kit and lettered by PixelFont.
   PixelUI.board(el, o) puts a picture behind everything in `el` and paints it again only when something about it has changed. The words stay in the page for screen readers. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, F = MD.PixelFont;
  /* wood: the board, ink: letters and icon, drop: the shade under them, rim: a line round the inside */
  const TONES = {
    wood: { wood: '#4a322a', ink: '#d9c6b2', drop: '#1c100e' }, lit: { wood: '#7b5236', ink: '#fff3dc', drop: '#2c1812', rim: '#63d3b4' }, bone: { wood: '#d8c7a6', ink: '#2b1a16', drop: '#f6ecd4' },
    dark: { wood: '#2f2126', ink: '#b9a08f', drop: '#130b0e' }, red: { wood: '#a8352a', ink: '#fff0e2', drop: '#4a0f12' },
    glow: { wood: '#4fb89d', ink: '#0b2a24', drop: '#6cccb0' }, plank: { wood: '#3b2823', ink: '#efe3cf', drop: '#140b0e' }, off: { wood: '#251a1e', ink: '#94796f', drop: '#0e080b' }
  };
  const ARROW = ['....#....', '...###...', '..#####..', '.#######.', '#########', '...###...', '...###...', '...###...', '...###...'], LOCK = ['.###.', '#...#', '#...#', '#####', '##.##', '#####'], BOX = ['#########', '#.......#', '#.......#', '#.......#', '#.......#', '#.......#', '#.......#', '#.......#', '#########'], TICK = ['#########', '#......##', '#.....###', '#....##.#', '##..##..#', '#####...#', '#.###...#', '#..#....#', '#########'],
    MARKS = { up: ARROW, lock: LOCK, box: BOX, tick: TICK };
  Object.assign(MARKS, { pause: ['###..###', '###..###', '###..###', '###..###', '###..###', '###..###', '###..###', '###..###', '###..###'], play: ['##.....', '####...', '#####..', '######.', '#######', '######.', '#####..', '####...', '##.....'] });
  const boards = new Map();
  /* one board, w x h art pixels: grain along its length, a nail in each corner, worn ends. low: words along the bottom, so no nails or splits there */
  function wood(w, h, tone, seed, low, whole) {      // whole: no splits, for a board that is cut up into a frame
    const key = [w, h, tone, seed, low, whole].join(); let c = boards.get(key); if (c) return c; if (boards.size > 160) boards.clear();
    const t = TONES[tone], n = K.noise(seed * 31 + 5), r = MD.rng(seed * 977 + 13), knot = [w * (0.12 + r() * 0.76), h * (0.25 + r() * 0.5)], bone = tone === 'bone';
    const grain = (x, y) => { const d = Math.hypot((x - knot[0]) * 0.55, y - knot[1]), bend = 5 / (1 + d * d * 0.12); return n(x >> 3, Math.floor(y + bend * 0.5)) * (tone === 'dark' || tone === 'off' ? 0.34 : 0.48) + n(x, y) * 0.14 + (d < 2 ? -0.7 : 0); };
    const s = K.draw(w, h, p => {
      const bite = [0, 1, 2, 3].map(() => 1 + (r() * 2 | 0)), a = 1, b = w - 1, d = h - 1;
      p.poly([[a + bite[0], 1], [b - bite[1], 1], [b, 1 + bite[1]], [b, d - bite[2]], [b - bite[2], d], [a + bite[3], d], [a, d - bite[3]], [a, 1 + bite[0]]], t.wood, { bevel: 2, tex: bone ? (x, y) => n(x, y) * 0.3 : tone === 'glow' ? (x, y) => grain(x, y) * 0.45 : grain });
      if (!bone && !whole) for (let i = 0; i < 2; i++) { const y = Math.round(4 + r() * ((low ? h * 0.6 : h) - 8)), l = 2 + (r() * 3 | 0), x = r() < 0.5 ? 1 : w - 1 - l; p.px(x, y, K.mix(t.wood, '#0e080b', 0.55), l, 1); }      // splits in from the ends, short enough to stay clear of the words
      if (t.rim) { p.px(2, 1, t.rim, w - 4, 1); p.px(2, h - 2, t.rim, w - 4, 1); p.px(1, 2, t.rim, 1, h - 4); p.px(w - 2, 2, t.rim, 1, h - 4); }
      if (w > 16 && h > 14) for (const q of [[3, 3], [w - 5, 3], [3, h - 5], [w - 5, h - 5]].slice(0, low ? 2 : 4)) { p.px(q[0], q[1], '#1a1015', 2, 2); p.px(q[0], q[1], bone ? '#8a7460' : '#a59a96'); }
    });
    c = K.flat(s); boards.set(key, c); return c;
  }
  /* art pixels are whole device pixels. want: CSS pixels per art pixel */
  const scale = want => { const d = root.devicePixelRatio || 1; return Math.max(1, Math.round(want * d)) / d; };
  /* the largest art pixel, up to the wanted one, at which the whole word and picture fit: a screen at 125% has no size close to 2. tight: the icon at half size, which needs an even number */
  function fit(o, cw, ch) {
    const d = root.devicePixelRatio || 1, wide = Math.max(measure(o.label, o.mark, o.face) + 4, o.icon ? 22 : 0, o.sub ? F.width(o.sub, 'small') + 6 : 0), lh = (o.label ? o.face === 'tall' ? 10 : 7 : 0) + (o.sub ? 12 : 0); let n = Math.max(1, Math.round(o.k * d));
    for (; n > 1; n--) { if (cw * d / n < wide) continue; const h = ch * d / n; if (h >= (o.icon ? 20 : 0) + lh + (o.sub ? 8 : 4)) break; if (o.icon && n % 2 === 0 && h >= 23) return [n / d, true]; }
    return [n / d, false];
  }
  const measure = (label, mark, face) => (label ? F.width(label, face || 'small') : 0) + (mark ? MARKS[mark][0].length + (label ? 4 : 0) : 0);
  /* o: { label, face ('small' or 'tall'), badge (a count in the corner), sub (a smaller second line), icon (20x20, above the label), mark (a small sign, before it), tone, seed, k (wanted scale), w, h (CSS size; the element's own by default) } */
  function board(el, o) {
    const cw = o.w || el.clientWidth, ch = o.h || el.clientHeight; if (!cw || !ch) return; const [k, tight] = fit(o, cw, ch), key = [cw, ch, k, o.label, o.icon, o.mark, o.tone, o.seed, o.face, o.badge, o.sub, tight].join('|'); if (el._board === key) return; el._board = key;
    let c = el._pic; if (!c) { c = el._pic = document.createElement('canvas'); c.className = 'pxb'; c.setAttribute('aria-hidden', 'true'); el.prepend(c); }
    const w = Math.max(6, Math.floor(cw / k + 0.01)), h = Math.max(6, Math.floor(ch / k + 0.01)), t = TONES[o.tone] || TONES.wood, z = tight ? 2 : 1;      // tight: the picture has half pixels, so that the icon can be drawn small
    c.width = w * z; c.height = h * z; c.style.width = w * k + 'px'; c.style.height = h * k + 'px'; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(wood(w, h, o.tone in TONES ? o.tone : 'wood', o.seed || 1, !!(o.icon && o.label)), 0, 0, w * z, h * z);
    const ink = (x, y, col) => { g.fillStyle = col; g.fillRect(x * z, y * z, z, z); }, lh = o.label ? o.face === 'tall' ? 10 : 7 : 0, words = measure(o.label, o.mark, o.face), ih = o.icon ? (tight ? 10 : 20) : 0, gap = ih && lh && tight ? 2 : 0, tail = o.label && (o.icon || /[gjpqy]/.test(o.label)) ? 1 : 0, top = Math.max(1, Math.round((h - ih - gap - lh - tail - (o.sub ? 12 : 0)) / 2));
    if (ih) { const ix = Math.round((w - ih) / 2) * z, im = c2 => MD.Icons.canvas(o.icon, 20, c2); g.drawImage(im(t.drop), ix, top * z + z); g.drawImage(im(t.ink), ix, top * z); }
    let x = Math.round((w - words) / 2); const y = top + ih + gap;
    if (o.mark) { const m = MARKS[o.mark], my = lh ? y + Math.round((lh - m.length) / 2) : Math.round((h - m.length) / 2); for (const q of [[1, t.drop], [0, t.ink]]) m.forEach((r, j) => [...r].forEach((ch2, i) => { if (ch2 === '#') ink(x + i, my + j + q[0], q[1]); })); x += m[0].length + 4; }
    if (o.label) for (const q of [[1, t.drop], [0, t.ink]]) F.write(o.label, o.face || 'small', x, y + q[0], (i, j) => ink(i, j, q[1]));
    if (o.sub) for (const q of [[1, t.drop], [0, t.ink]]) F.write(o.sub, 'small', Math.round((w - F.width(o.sub, 'small')) / 2), y + lh + 4 + q[0], (i, j) => ink(i, j, q[1]));
    if (o.badge) {      // a wax seal with a number in it
      const bw = Math.max(9, F.width(o.badge, 'small') + 5), bx = w - bw - 1, by = 1; g.fillStyle = '#0e080b'; g.fillRect((bx - 1) * z, by * z, (bw + 2) * z, 11 * z); g.fillRect(bx * z, (by - 1) * z, bw * z, 13 * z);
      g.fillStyle = '#2f8b75'; g.fillRect(bx * z, by * z, bw * z, 11 * z); g.fillStyle = '#63d3b4'; g.fillRect(bx * z, by * z, bw * z, 10 * z); g.fillStyle = '#a6f0da'; g.fillRect(bx * z, by * z, (bw - 1) * z, z);
      F.write(o.badge, 'small', bx + Math.round((bw - F.width(o.badge, 'small')) / 2), by + 2, (i, j) => ink(i, j, '#0d2a24'));
    }
  }
  /* a button as wide as its words. pad: art pixels to spare */
  function button(el, o) { el.style.width = Math.ceil((measure(o.label, o.mark, o.face) + (o.pad || 16)) * scale(o.k)) + 'px'; board(el, o); }

  /* reading sizes: a little under the wanted one rather than over, but never too small to read */
  const type = want => { const d = root.devicePixelRatio || 1; let n = Math.max(1, Math.floor(want * d + 0.3)); if (n / d < 1.3) n++; return n; };
  /* "Text size" in Settings: letters grow by whole device pixels only, so on a coarse screen the first step may change nothing. MD.Skin.text sets it */
  const grow = n => Math.max(n, (root.innerHeight < 480 ? Math.floor : Math.round)(n * ((MD.Skin && MD.Skin.scale) || 1)));      // a phone on its side has no room to round up
  /* sets the text of one element, or of a list of them, in pixel letters, wrapped to its width and in its own CSS colour and alignment; the element grows to fit.
     A list is read as a whole and written afterwards, so that the page is laid out once and not once a word. o: { face, k, snug: only as wide as the words, room: CSS pixels to wrap at when the parent cannot tell } */
  function words(els, o) {
    const l = (els.nodeType ? [els] : [...els]).filter(el => !el.classList.contains('vh')); for (const el of l) ready(el);      // vh: the hidden copy of words set before
    const m = l.map(el => { const css = getComputedStyle(el); return { room: o.room || (o.snug ? el.parentNode.clientWidth : el.clientWidth), color: css.color, textAlign: css.textAlign }; });
    let n = grow(type(o.k)); if (o.face === 'tall') while (n > type(o.k) && l.some((el, i) => m[i].room && longest(el._txt.textContent, 'tall') * n / (root.devicePixelRatio || 1) > m[i].room)) n--;      // names side by side grow together or not at all
    l.forEach((el, i) => letter(el, o, m[i], n));
  }
  /* the words move into a hidden span, for screen readers, and get a canvas beside them */
  function ready(el) {
    const old = el._txt && el._txt.parentNode === el; if (!old) { const t = el.textContent.trim(); el.textContent = ''; el._txt = document.createElement('span'); el._txt.className = 'vh'; el._txt.textContent = t; el._ink = document.createElement('canvas'); el._ink.setAttribute('aria-hidden', 'true'); el.append(el._txt, el._ink); el.classList.add('pxt'); el._words = ''; }
  }
  const longest = (t, face) => Math.max(0, ...t.split(/\s+/).map(w => F.width(w, face))) + 1;
  function letter(el, o, css, n) {
    const d = root.devicePixelRatio || 1, face = o.face || 'small', t = el._txt.textContent, room = css.room; if (!room) return; const key = [t, room, d, face, o.k, n, css.color, css.textAlign].join('|'); if (el._words === key) return; el._words = key;
    const long = longest(t, face); while (n > 1 && long * n / d > room) n--;
    const k = n / d, max = Math.max(4, Math.floor(room / k) - 1), lines = t ? F.wrap(t, face, max) : [], lh = face === 'tall' ? 14 : 10, w = Math.max(1, ...lines.map(l => F.width(l, face))) + 1, W = o.snug ? w : Math.floor(room / k), h = Math.max(1, lines.length * lh), c = el._ink, g = c.getContext('2d', { willReadFrequently: true });
    c.width = W; c.height = h; c.style.width = W * k + 'px'; c.style.height = h * k + 'px'; el.style.height = h * k + 'px'; if (o.snug) el.style.width = W * k + 'px';
    const mid = css.textAlign === 'center', at = l => mid ? Math.round((W - F.width(l, face)) / 2) : 0; const rgb = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(css.color);
    if (!rgb) { for (const q of [[1, '#0e080b'], [0, css.color]]) { g.fillStyle = q[1]; lines.forEach((l, i) => F.write(l, face, at(l), i * lh + q[0], (x, y) => g.fillRect(x, y, 1, 1))); } return; }      // half see-through: let the canvas mix it
    const im = g.createImageData(W, h), D = im.data; for (const q of [[1, [14, 8, 11]], [0, [+rgb[1], +rgb[2], +rgb[3]]]]) lines.forEach((l, i) => F.write(l, face, at(l), i * lh + q[0], (x, y) => { if (x < 0 || y < 0 || x >= W || y >= h) return; const j = (y * W + x) * 4; D[j] = q[1][0]; D[j + 1] = q[1][1]; D[j + 2] = q[1][2]; D[j + 3] = 255; })); g.putImageData(im, 0, 0);
  }

  /* a dark plaque in a wooden frame with iron corners. rim: the line inside the frame, glow: how far its colour creeps in (0 to 3) */
  function plaque(w, h, rim, glow, seed, even) {
    const key = ['plaque', w, h, rim, glow, seed, even].join(); let c = boards.get(key); if (c) return c; if (boards.size > 160) boards.clear();
    c = K.cv(w, h); const g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data, n = K.noise(seed * 13 + 3), INK = K.hex('#0e080b'), WOOD = K.hex('#5d4033'), LIT = K.hex('#93694c'), LOW = K.hex('#2f1e1a'), R = K.hex(rim || '#6b4a4c'), HI = K.hex('#33212a'), LO = K.hex('#1b1015'), IRON = K.hex('#8d8790'), IRLO = K.hex('#4a434c'), reach = glow ? 5 + glow * 4 : 0;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      const ax = Math.min(x, w - 1 - x), ay = Math.min(y, h - 1 - y), e = Math.min(ax, ay), across = ay < ax; let q; if (ax + ay < 2) continue;
      if (ax < 6 && ay < 6 && ax + ay > 2 && e > 0) { const nail = ax >= 2 && ax <= 3 && ay >= 2 && ay <= 3; q = nail ? K.mix(IRON, '#ffffff', 0.35) : ax === 5 || ay === 5 ? INK : (x < w / 2 ? ax : 5 - ax) + (y < h / 2 ? ay : 5 - ay) < 4 ? IRON : IRLO; }
      else if (!e || e === 5 || ax + ay === 2) q = INK;
      else if (e < 5) { const v = across ? n(x >> 3, y) : n(x, y >> 3), top = across ? y < h / 2 : x < w / 2; q = e === (top ? 1 : 4) ? LIT : e === (top ? 4 : 1) ? LOW : K.mix(WOOD, INK, 0.12 + v * 0.18); }
      else if (e === 6) q = R;
      else { const u = (even ? 0.55 : y / h) + n(x >> 1, y >> 1) * 0.09 + ((x + y & 1) - 0.5) * 0.12, m = u < 0.34 ? 0 : u < 0.67 ? 0.5 : 1; q = K.mix(HI, LO, m); if (reach && e < 7 + reach) { const f = 1 - (e - 7) / reach; if (f > 0.66 || f > 0.33 && (x + y & 1) || (x & 1) + (y & 1) === 0) q = K.mix(q, R, 0.08 + f * 0.3); } }
      D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2]; D[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); boards.set(key, c); return c;
  }
  /* a picture behind whatever `el` holds. o: { tone: 'plaque' or a wood, rim, glow, seed, k } */
  function frame(el, o) {
    const cw = el.clientWidth, ch = el.clientHeight; if (!cw || !ch) return; const k = scale(o.k), key = [cw, ch, k, o.tone, o.rim, o.glow, o.seed].join('|'), c = el._pic && el._pic.parentNode === el ? el._pic : null; if (c && el._board === key) return; el._board = key;
    const p = c || document.createElement('canvas'); if (!c) { el._pic = p; p.className = 'pxb'; p.setAttribute('aria-hidden', 'true'); el.prepend(p); el.classList.add('pxf'); }
    const w = Math.max(16, Math.floor(cw / k + 0.01)), h = Math.max(16, Math.floor(ch / k + 0.01)); p.width = w; p.height = h; p.style.width = w * k + 'px'; p.style.height = h * k + 'px'; p.getContext('2d').drawImage(o.tone === 'plaque' ? plaque(w, h, o.rim, o.glow || 0, o.seed || 1) : wood(w, h, o.tone, o.seed || 1), 0, 0);
  }

  /* a countdown: a ring that empties and the seconds left in it. part: 0 to 1 */
  function dial(el, part, secs, want) {
    const k = type(want) / (root.devicePixelRatio || 1), S = 25, step = Math.round(MD.clamp(part, 0, 1) * 48), key = [step, secs, k].join('|'); if (el._dial === key) return; el._dial = key; let c = el.firstChild; if (!c || c.tagName !== 'CANVAS') { el.textContent = ''; c = document.createElement('canvas'); el.append(c); }
    if (c.width !== S) c.width = c.height = S; c.style.width = c.style.height = S * k + 'px'; const g = c.getContext('2d'), m = (S - 1) / 2; g.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const r = Math.hypot(x - m, y - m); if (r > 12.4) continue; const a = (Math.atan2(x - m, m - y) / (Math.PI * 2) + 1) % 1, on = a < step / 48; g.fillStyle = r > 11.3 || r < 8.4 && r > 7.4 ? '#0e080b' : r <= 7.4 ? '#1b1015' : on ? (x + y < S - 6 ? '#a6f0da' : r > 10.4 ? '#2f8b75' : '#63d3b4') : (r > 10.4 ? '#2b1c21' : '#452d33'); g.fillRect(x, y, 1, 1); }
    const s = String(secs), x0 = Math.round((S - F.width(s, 'small')) / 2); for (const q of [[1, '#0e080b'], [0, '#fff3dc']]) F.write(s, 'small', x0, 9 + q[0], (x, y) => { g.fillStyle = q[1]; g.fillRect(x, y, 1, 1); });
  }
  /* how rare a thing is, for whoever cannot go by the colour: one to four notches in the left side of its frame, none for a plain one. Skin makes pictures of them, UI.pips puts one in a cell */
  function pips(rarity) {
    const n = MD.clamp(rarity | 0, 0, 4), c = K.cv(4, Math.max(1, n * 3 + 1)), g = c.getContext('2d'); if (!n) return c; g.fillStyle = '#0e080b'; g.fillRect(0, 0, 4, n * 3 + 1);
    for (let i = 0; i < n; i++) { g.fillStyle = '#fff3dc'; g.fillRect(0, i * 3 + 1, 3, 1); g.fillStyle = '#c9b08a'; g.fillRect(0, i * 3 + 2, 3, 1); } return c;
  }
  /* packed earth, for whatever the boards are nailed to */
  function earth(el, k) {
    const n = K.noise(41), c = K.cv(32, 32), g = c.getContext('2d'); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = n(x >> 1, y >> 1) * 0.6 + n(x + 9, y + 3) * 0.4; g.fillStyle = v > 0.5 ? '#2b1c21' : v > -0.35 ? '#20141a' : '#170e13'; g.fillRect(x, y, 1, 1); }
    el.style.backgroundImage = 'url(' + c.toDataURL() + ')'; el.style.backgroundSize = 32 * scale(k) + 'px'; el.style.imageRendering = 'pixelated';
  }
  /* a sign behind the words in `el`: planks held by two iron straps, a painted line round it that has seen better days, and, if there is any `up`, chains to whatever it hangs from.
     o: { k, up: CSS pixels from the board to the ceiling, rim: colour of the line, seed } */
  const LINK = ['.###.', '##.##', '#...#', '#...#', '##.##', '.###.'], PERIOD = 8;
  function sign(el, o) {
    const cw = el.clientWidth, ch = el.clientHeight; if (!cw || !ch) return; const k = scale(o.k), w = Math.max(40, Math.round(cw / k)), h = Math.max(16, Math.round(ch / k)), up = Math.max(0, Math.round(o.up / k)), key = [w, h, up, k, o.rim, o.seed, o.cuts].join('|'); if (el._board === key) return; el._board = key;
    let c = el._pic; if (!c) { c = el._pic = document.createElement('canvas'); c.className = 'pxb'; c.setAttribute('aria-hidden', 'true'); el.prepend(c); }
    c.width = w; c.height = h + up; c.style.width = w * k + 'px'; c.style.height = (h + up) * k + 'px'; c.style.top = -up * k + 'px';
    const g = c.getContext('2d'), INK = '#0e080b', n = K.noise(o.seed * 7 + 1), r = MD.rng(o.seed * 131 + 7), box = (x, y, bw, bh, col) => { g.fillStyle = typeof col === 'string' ? col : K.css(col); g.fillRect(x, y + up, bw, bh); };
    g.drawImage(wood(w, h, 'plank', o.seed, false, true), 0, up);
    // the planks: a gap between each two, and ends that were never sawn to the same length
    if (o.cuts) { g.globalAlpha = 0.5; box(18, 4, w - 36, h - 8, '#3b2823'); g.globalAlpha = 1; }      // cuts: where the planks meet, in art pixels from the top, so that no line of words lies on a seam; the grain behind them is quiet
    const rows = o.cuts ? o.cuts.length + 1 : Math.max(1, Math.round((h - 2) / 13)), cut = i => i === rows ? h : o.cuts ? i && o.cuts[i - 1] : Math.round(h * i / rows);
    for (let i = 0; i < rows; i++) {
      const y0 = cut(i), y1 = cut(i + 1), ends = [r.int(0, 3), r.int(0, 3)]; if (i) { box(1, y0, w - 2, 1, INK); box(1, y0 + 1, w - 2, 1, '#5d4033'); }
      ends.forEach((e, s) => { if (!e) return; g.clearRect(s ? w - e : 0, y0 + up, e, y1 - y0 + (i < rows - 1 ? 1 : 0)); box(s ? w - e - 1 : e, y0, 1, y1 - y0, INK); });
      if (r() < 0.8) { const s = r() < 0.5, l = r.int(4, 9), y = y0 + r.int(4, Math.max(5, y1 - y0 - 4)); box(s ? ends[0] + 1 : w - ends[1] - 1 - l, y, l, 1, '#1c100e'); }          // a split
    }
    const sx = 9, line = (x, y, bw, bh) => { for (let i = 0; i < Math.max(bw, bh); i++) { const X = x + (bw > bh ? i : 0), Y = y + (bw > bh ? 0 : i); if (n(X, Y * 3) > -0.45) box(X, Y, 1, 1, K.mix(o.rim, '#3b2823', 0.35 + 0.25 * (n(X >> 2, Y) + 1) / 2)); } };
    line(sx + 6, 3, w - 2 * sx - 12, 1); line(sx + 6, h - 4, w - 2 * sx - 12, 1);
    for (const x of [sx, w - sx - 5]) {
      if (up) {      // the chain: links seen from the front and from the side by turns, the lowest one through a ring on the strap
        const px = (X, Y, col) => { if (Y >= 0) { g.fillStyle = col; g.fillRect(X, Y, 1, 1); } }, each = f => { for (let y = up - 3; y > -PERIOD; y -= PERIOD) { LINK.forEach((q, j) => [...q].forEach((b, i) => { if (b === '#') f(x + i, y - 5 + j, i < 2 ? '#a7a1ab' : '#6a626e'); })); for (let j = 0; j < 4; j++) f(x + 2, y + 1 + j - PERIOD + 1, j ? '#7d7682' : '#a7a1ab'); } };
        each((X, Y) => { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(X + a, Y + b, INK); }); each(px);
        box(x, -4, 5, 5, INK); box(x + 1, -3, 3, 4, '#8d8790'); box(x + 2, -2, 1, 2, INK);
      }
      box(x - 1, 0, 7, h, INK); box(x, 1, 5, h - 2, '#4a434c'); box(x, 1, 1, h - 2, '#8d8790'); box(x + 1, 1, 3, 1, '#8d8790');
      for (let i = 0; i < rows; i++) { const y = Math.round((cut(i) + cut(i + 1)) / 2) - 1; box(x + 1, y, 3, 3, INK); box(x + 1, y, 2, 2, '#c9c4cc'); }
      for (let y = 2; y < h - 2; y++) if (n(x + y, y * 2) > 0.62) box(x + 1 + (y % 3), y, 1, 1, '#7a4a33');       // rust
    }
  }
  MD.PixelUI = { sign, wood, plaque, fit, board, button, words, frame, dial, earth, scale, grow, pips, measure, TONES };
})(typeof window !== 'undefined' ? window : globalThis);
