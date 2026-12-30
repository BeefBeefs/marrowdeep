/* Marrowdeep, the way down so far: a road cut through the ground in the Chronicle, with a board at every landmark he has reached and the hour he got there (js/road.js).
   The words are ordinary HTML, the road beside them is one canvas, painted as tall as the list has turned out. The next stop is an empty board in the dark.
   MD.RoadUI = { blocks() -> keyed blocks for js/ui/panels.js, dress(panel) after they are on the page, acts } */
(function (root) {
  'use strict';
  const MD = root.MD, W = MD.Road; if (!W || !root.document) return; const G = MD.RoadUI = {}, esc = s => MD.esc(String(s)), SHOW = 5, st = { all: false, said: '', by: '' /* the text itself, when it could not be copied */ };

  /* ---------- the words ---------- */
  const hour = s => '<b class="road-t">' + (s.t ? W.span(s.t) : 'before this was written down') + '</b>', differs = (a, b) => a > 0 && b > 0 && Math.abs(a - b) >= 60 && Math.abs(a - b) > a * 0.02;
  /* what the stretch took, and beside it the other clock */
  const two = (a, b) => (a || b ? '<small>' + (a ? '<span>' + a + '</span>' : '') + (b ? '<span class="road-c">' + b + '</span>' : '') + '</small>' : ''), clock = r => W.span(r) + ' by the clock', long = r => r >= 60;      // under a minute is not worth a line
  const under = s => two(s.on && long(s.took) ? '+' + W.span(s.took) + (!s.real && long(s.tookReal) && differs(s.took, s.tookReal) ? ', ' + clock(s.tookReal) : '') : '', long(s.real) && (!s.t || differs(s.t, s.real)) ? clock(s.real) : '');
  G.blocks = function () {
    if (!(MD.Meta.save.runs > 0)) return []; const q = W.stops(), hide = st.all || q.stops.length <= SHOW + 1 ? 0 : q.stops.length - SHOW, l = q.stops.slice(hide);
    const row = s => '<li data-k="' + s.id + '" data-sign="' + s.sign + '"' + (s.t ? '' : ' class="old"') + '><h4>' + esc(s.name) + '</h4>' + hour(s) + under(s) + '</li>';
    const here = '<li data-k="here" class="here"><h4>You are here</h4><b class="road-t">' + W.span(q.played) + '</b>' + two(q.since >= 60 ? '+' + W.span(q.since) + ' so far' : '', long(q.real) && differs(q.played, q.real) ? clock(q.real) : '') + '</li>';
    return [['g-road', '<div class="p-group"><h3>How far you got</h3><span>' + (q.stops.length ? 'when you got where' : 'nothing on it yet') + '</span></div>'],
      ['road', '<div class="road"><p>Hours as Settings counts them: underground, at normal speed. Where a clock on the wall would have said something else, that stands under it.</p>' + (hide || st.all && q.stops.length > SHOW + 1 ? '<button type="button" class="btn small" data-act="roadAll">' + (hide ? 'Show the ' + hide + ' stops before these' : 'Show the last ' + SHOW) + '</button>' : '') +
        '<div class="road-w' + (hide ? ' cut' : '') + '"><canvas aria-hidden="true"></canvas><ol>' + l.map(row).join('') + here + (q.next ? '<li data-k="next" class="next" data-sign="' + q.next.sign + '"><p>' + esc(q.next.hint) + '</p></li>' : '') + '</ol></div>' +
        '<div class="tools"><button type="button" class="btn" data-act="roadCopy">Copy this as text</button></div><p class="say' + (st.by ? ' bad' : '') + '" role="status">' + esc(st.said) + '</p>' + (st.by ? '<textarea readonly rows="8" aria-label="The way down as text">' + esc(st.by) + '</textarea>' : '') + '</div>']];
  };
  G.acts = {
    roadAll: () => { st.all = !st.all; },
    /* a browser that will not copy gets it laid out, to be taken by hand */
    roadCopy: (d, b) => { const text = W.text(), box = b.closest('.road'); MD.UI.copy(text, ok => {
      st.said = ok ? 'Copied. Floors and hours, nothing else.' : 'The browser would not copy. Here it is, to take by hand.'; st.by = ok ? '' : text; MD.Panels.now();
      const n = box.querySelector(ok ? '.say' : 'textarea'); if (!n) return; if (!ok) { n.value = text; n.focus({ preventScroll: true }); n.select(); } n.scrollIntoView({ block: 'nearest' });
    }); }
  };
  MD.bus.on('change', d => { if (/^(wipe|import|restore)$/.test(d.what || '')) { st.all = false; st.said = st.by = ''; } });

  /* ---------- the road: WIDE art pixels across, as many down as there are ---------- */
  const WIDE = 42, MID = 21, PLATE = 24, K = MD.SpriteKit;
  /* the ground, from the top of the list of landmarks to its end. Each layer runs into the next one in bits */
  const GROUND = [[84, 58, 42], [74, 52, 48], [58, 58, 50], [74, 44, 36], [58, 48, 62], [44, 42, 62], [36, 52, 54], [34, 30, 46]], PATH = [150, 118, 88], INK = [20, 11, 18], WOOD = [122, 82, 54], LIT = [255, 214, 120];
  const icon = (id, color) => MD.Icons.canvas(id, 20, color).getContext('2d').getImageData(0, 0, 20, 20).data;
  function paint(c, H, stops, whole) {
    c.width = WIDE; c.height = H; const g = c.getContext('2d'), im = g.createImageData(WIDE, H), d = im.data, n = K.noise(77), m = K.noise(5), here = stops.find(s => s.kind === 'here'), next = stops.find(s => s.kind === 'next'), N = W.LIST.length;
    const put = (x, y, r, q) => { if (x < 0 || y < 0 || x >= WIDE || y >= H) return; const k = (y * WIDE + x) * 4; for (let i = 0; i < 3; i++) d[k + i] = Math.max(0, Math.min(255, Math.round(r[i] * q))); d[k + 3] = 255; }, mul = (x, y, r, a) => { if (x < 0 || y < 0 || x >= WIDE || y >= H) return; const k = (y * WIDE + x) * 4; if (d[k + 3]) for (let i = 0; i < 3; i++) d[k + i] = Math.min(255, d[k + i] * a + r[i]); };
    /* how deep a row is, 0 to 1: read off the boards above and below it */
    const deep = y => { let a = null, b = null; for (const s of stops) if (s.at != null) { if (s.y <= y) a = s; else if (!b) b = s; } if (!a) return b ? b.at * y / Math.max(1, b.y) : 0; return b ? a.at + (b.at - a.at) * (y - a.y) / (b.y - a.y) : a.at; };
    /* the road leans to one side between two stops and to the other after the next */
    const ys = stops.map(s => s.y), bend = y => { let i = 0; while (i < ys.length && ys[i] <= y) i++; const a = i ? ys[i - 1] : -ys[0] * 0.4, b = i < ys.length ? ys[i] : a + 60, t = Math.max(0, Math.min(1, (y - a) / (b - a))); return MID + (i % 2 ? 1 : -1) * Math.round(Math.sin(t * Math.PI) * Math.min(9, (b - a) / 5)); };
    const top = whole ? 5 : 0, sky = x => top + (whole ? Math.round(Math.abs(n(x, 1)) * 2) : 0);
    for (let y = 0; y < H; y++) {
      const e = deep(y) * (GROUND.length - 1), l = Math.round(1.5 + n(3, y) * 0.9 + n(9, y >> 2) * 0.8), r = WIDE - 1 - Math.round(1.5 + n(17, y) * 0.9 + n(31, y >> 2) * 0.8), mid = bend(y);
      for (let x = l; x <= r; x++) {
        if (y < sky(x)) continue; const i = Math.max(0, Math.min(GROUND.length - 1, Math.floor(e + 0.5 + n(x, y) * 0.35))), edge = x === l || x === r, far = Math.abs(x - mid);
        let base = GROUND[i], q = 0.92 + n(x, y) * 0.09 + (((y + m(x >> 3, 2) * 3) | 0) % 13 === 0 ? -0.12 : 0);      // the layers it was laid down in
        if (whole && y < sky(x) + 3) { base = [70, 96, 58]; q = y === sky(x) ? 1.2 : 0.8; }
        if (far <= 5) { base = PATH.map((v, k) => v * 0.72 + GROUND[i][k] * 0.28); q = 1.05 - deep(y) * 0.25 + n(x, y) * 0.06; const s = (y + 400) % 5; if (s === 0) q *= 1.18; else if (s === 4) q *= 0.62; if (far === 5) q *= 0.7; } else if (far === 6) q *= 0.5;      // steps
        if (edge) q *= 0.45; put(x, y, base, q);
      }
    }
    /* what lies in it: stones, and now and then a bone or a tooth. Never on the road */
    for (let y = 12; y < H - 6; y += 5) { const x = 5 + Math.floor((m(y, 3) + 1) / 2 * (WIDE - 13)), clear = [-1, 0, 1, 2, 3].every(j => Math.abs(x + 2 - bend(y + j)) > 8) && !stops.some(s => Math.abs(s.y - y) < 17); if (!clear) continue; const bone = m(y, 9) > 0.35, col = bone ? [206, 188, 160] : GROUND[Math.round(deep(y) * (GROUND.length - 1))].map(v => v + 40);
      const shape = bone ? ['x...x', 'xxxxx', 'x...x'] : ['.xx.', 'xxxx', 'xxx.']; shape.forEach((row, j) => [...row].forEach((c, i) => { if (c === 'x') put(x + i, y + j, col, j === 0 ? 1 : j === 1 ? 0.85 : 0.6); })); }
    /* it gets dark behind him: what comes next can hardly be made out */
    if (here) for (let y = here.y; y < H; y++) for (let x = 0; x < WIDE; x++) { const t = Math.min(1, (y - here.y) / 46); mul(x, y, [0, 0, 0], Math.max(0.16, 1 - t * 0.9 + n(x, y) * 0.05)); }
    /* the boards */
    for (const s of stops) if (s.kind === 'stop' || s.kind === 'next') {
      const x0 = MID - PLATE / 2, y0 = s.y - PLATE / 2, blank = s.kind === 'next', k = blank ? 0.42 : s.old ? 0.72 : 1;
      for (let y = 0; y < PLATE; y++) for (let x = 0; x < PLATE; x++) { const b = Math.min(x, y, PLATE - 1 - x, PLATE - 1 - y); if (b === 0 && (x === y || x === PLATE - 1 - y)) continue; if (b === 0) put(x0 + x, y0 + y, INK, 1); else if (b === 1) put(x0 + x, y0 + y, s.last ? [217, 178, 95] : [150, 104, 70], (y === 1 || x === 1 ? 1.2 : y === PLATE - 2 ? 0.7 : 0.95) * k); else put(x0 + x, y0 + y, WOOD, (0.5 + n(x >> 2, y + s.y) * 0.05 + (y % 7 === 2 ? -0.1 : 0)) * k); }
      for (const [x, y] of [[2, 2], [PLATE - 3, 2], [2, PLATE - 3], [PLATE - 3, PLATE - 3]]) put(x0 + x, y0 + y, [190, 178, 170], k);
      const ink = blank ? [150, 128, 112] : s.old ? [176, 160, 146] : [243, 217, 184], F = MD.PixelFont;
      if (/^\d+$/.test(s.sign)) { const long = s.sign.length > 2, face = long ? 'small' : 'tall', w = F.width(s.sign, face), x1 = MID - Math.floor(w / 2), y1 = s.y - (long ? 4 : 5); F.write(s.sign, face, x1, y1 + 1, (x, y) => put(x, y, INK, 1)); F.write(s.sign, face, x1, y1, (x, y) => put(x, y, ink, 1)); }
      else if (s.sign && !blank) { const p = icon(s.sign, s.old ? '#b0a092' : '#f3d9b8'); for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) { const o = (y * 20 + x) * 4; if (p[o + 3] > 99) put(MID - 10 + x, s.y - 10 + y, [p[o], p[o + 1], p[o + 2]], 1); } }
    }
    /* and his lantern */
    if (here) { const y0 = here.y - 6, x0 = bend(here.y) - 4, T = ['..xxx..', '.x...x.', 'xxxxxxx', 'xoooooX', 'xoOOOoX', 'xoOOOoX', 'xoOOOoX', 'xoooooX', 'xxxxxxX', '.xxxxx.'];
      for (let y = here.y - 18; y < here.y + 18; y++) for (let x = 0; x < WIDE; x++) { const r = Math.hypot(x - x0 - 3, y - y0 - 5); if (r < 17) { const a = r < 8 ? 0.2 : r < 13 ? 0.11 : 0.05; mul(x, y, [LIT[0] * a, LIT[1] * a, LIT[2] * a * 0.7], 1); } }
      T.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') put(x0 + i, y0 + j, ch === 'O' ? [255, 246, 208] : ch === 'o' ? LIT : [58, 44, 48], ch === 'X' ? 0.6 : 1); })); }
    g.putImageData(im, 0, 0);
  }
  /* once a second at most, and only when something has moved */
  G.dress = function (panel) {
    const w = panel.querySelector('.road-w'); if (!w || !w.clientWidth) return; const c = w.querySelector('canvas'), u = parseFloat(getComputedStyle(w).getPropertyValue('--u')) || 2, H = Math.ceil(w.offsetHeight / u), n = W.LIST.length - 1, li = [...w.querySelectorAll('li')];
    const last = li.filter(e => e.dataset.sign && !e.classList.contains('next')).pop(), stops = li.map(e => { const k = e.dataset.k, at = W.LIST.findIndex(l => l.id === k); return { y: Math.round((e.offsetTop + e.offsetHeight / 2) / u), sign: e.dataset.sign || '', kind: k === 'next' || k === 'here' ? k : 'stop', old: e.classList.contains('old'), last: e === last, at: at < 0 ? null : at / n }; });
    const key = JSON.stringify([H, stops, u]); if (c._key === key && c.height === H && c.style.height) return; c._key = key; c.style.width = WIDE * u + 'px'; c.style.height = H * u + 'px'; paint(c, H, stops, !w.classList.contains('cut'));
  };
})(typeof window !== 'undefined' ? window : globalThis);
