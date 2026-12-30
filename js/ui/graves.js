/* Marrowdeep, the ways he has been buried: the mark on the cards that ask how he would like it, and the fold with 24 headstones on the Burial page.
   js/funeral.js counts, this file only reads MD.Funeral.record(id). A blank stone gives away its kind and nothing else.
   And the churchyard in the Chronicle: one stone for each life that is over, out of MD.Meta.lives().
   MD.GravesUI = { mark(id) -> html for a card, blocks() -> keyed blocks for js/ui/panels.js, acts, shut() -> was a stone open?, url(kind, icon, lit, more, dug) -> picture,
     yard(who) -> blocks for the Chronicle, who(id) names a killer, dress(panel) after they are on the page, shutLife() -> was one of those stones open? } */
(function (root) {
  'use strict';
  const MD = root.MD, F = MD.Funeral, W = MD.DATA.funerals, esc = s => MD.esc(String(s)); if (!F || !W) return; const G = MD.GravesUI = {};
  const st = { open: false, at: null, life: null };
  const KINDS = [
    ['trade', 'Another way to work', 'A blank stone. Whoever lies here works differently afterwards.'],
    ['kind', 'Easier, and it pays less', 'A blank stone. Whoever lies here sleeps well, and is paid less for it.'],
    ['hard', 'Worse, and it pays more', 'A blank stone. Whoever lies here regrets it, and is paid more for it.']
  ];

  /* ---------- words ---------- */
  const times = n => (n === 1 ? 'once' : n === 2 ? 'twice' : MD.fmt(n) + ' times');
  /* no floor: it was before anybody wrote that down, or he has not been down yet */
  const said = r => 'Lived ' + times(r.times) + (r.floor ? ', deepest floor ' + r.floor : '');
  /* on a card. While every way is new to him it would say so three times over, and mean nothing */
  G.mark = id => { const r = F.record(id); return r.times ? '<i class="way-m">' + said(r) + '</i>' : F.lived() ? '<i class="way-m way-1st">New to you</i>' : ''; };

  /* ---------- the stones, 28 by 34 pixels ---------- */
  const SW = 28, SH0 = 34, FOOT0 = 30, PIT = 10, made = {};
  /* is there stone at x, y? A round one, one with shoulders and a cross on top, and one that is rough and has lost a corner */
  const SHAPE = {
    trade: (x, y) => x >= 3 && x <= 24 && y >= 2 && (y >= 9 || Math.hypot(x - 13.5, (y - 12) * 1.08) < 11.4),
    kind: (x, y) => (x >= 3 && x <= 24 && y >= 9) || (x >= 5 && x <= 22 && y >= 7) || (x >= 8 && x <= 19 && y >= 5) || (x >= 13 && x <= 14 && y >= 0) || (y >= 1 && y <= 2 && x >= 11 && x <= 16),
    hard: (x, y) => x >= 3 + (y < 12 ? 1 : 0) && x <= 24 - (y < 18 ? 1 : 0) && y >= 4 + (x < 8 ? 1 : 0) && x - y < 14 - ((x + y) % 3 ? 0 : 1),
    plain: (x, y) => x >= 3 && x <= 24 && y >= 5 && (y >= 7 || x >= 5 && x <= 22)
  };
  /* more: rows added under the picture. dug: he was fetched out again, so the earth is open in front of it */
  G.url = function (kind, icon, lit, more, dug) {
    const key = kind + '|' + (icon || '') + '|' + (lit ? 1 : 0) + '|' + (more || 0) + '|' + (dug ? 1 : 0); if (made[key]) return made[key];
    const FOOT = FOOT0 + (more || 0), SH = SH0 + (more || 0) + (dug ? PIT : 0);
    const K = MD.SpriteKit, n = K.noise(41 + kind.length * 7), c = K.cv(SW, SH), g = c.getContext('2d'), im = g.createImageData(SW, SH), in_ = (x, y) => x >= 0 && x < SW && y >= 0 && y < FOOT && SHAPE[kind](x, y);
    const base = icon ? [146, 134, 130] : [74, 60, 63], put = (x, y, r, q) => { const k = (y * SW + x) * 4; for (let i = 0; i < 3; i++) im.data[k + i] = Math.max(0, Math.min(255, r[i] * q)); im.data[k + 3] = 255; };
    /* the picture is cut into the stone: its three tones become depths, and the lower edge catches the light */
    const cut = icon ? MD.Icons.canvas(icon, 20, '#808080').getContext('2d').getImageData(0, 0, 20, 20).data : null, tone = (x, y) => { x -= 4; y -= 8; if (!cut || x < 0 || y < 0 || x > 19 || y > 19 || cut[(y * 20 + x) * 4 + 3] < 99) return 0; const v = cut[(y * 20 + x) * 4]; return v < 110 ? 0.3 : v < 160 ? 0.42 : 0.6; };
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      if (in_(x, y)) {
        const t = tone(x, y), edge = !in_(x, y - 1) || !in_(x - 1, y) ? 1.28 : !in_(x + 1, y) || y === FOOT - 1 ? 0.62 : 1;
        put(x, y, base, (t || (tone(x, y - 1) ? 1.22 : 1) * (1 + n(x, y) * 0.07)) * (t ? 1 : edge));
      } else if (in_(x - 1, y) || in_(x + 1, y) || in_(x, y - 1) || in_(x, y + 1)) put(x, y, [20, 11, 18], 1);
    }
    /* earth at the foot, heaped where somebody has lain */
    for (let x = 0; x < SW; x++) { const h = icon ? 3 + Math.round(1.6 * Math.sin(x / (SW - 1) * Math.PI) + n(x, 3) * 0.6) : 2; for (let y = SH - h; y < SH; y++) if (y < SH - 1 || x > 0 && x < SW - 1) put(x, y, icon ? [96, 66, 48] : [48, 34, 34], (y === SH - h ? 1.25 : 0.85) + n(x, y) * 0.12); }
    if (dug) pit(put, SH, n);
    /* the one he lies under now has a candle */
    if (lit) for (const [x, y, r] of [[22, 25, [255, 244, 200]], [22, 26, [255, 196, 90]], [21, 26, [255, 150, 60]], [23, 26, [255, 150, 60]], [22, 27, [255, 150, 60]]].concat([28, 29, 30, 31].flatMap(y => [[21, y, [239, 227, 207]], [22, y, [239, 227, 207]], [23, y, [178, 158, 140]]]))) put(x, y, r, 1);
    g.putImageData(im, 0, 0); return (made[key] = c.toDataURL());
  };

  /* the hole somebody has dug in front of a stone: earth thrown up on both sides, the dark between, and his spade left standing in it */
  function pit(put, H, n) {
    const top = H - PIT - 4, wood = [150, 98, 58], iron = [150, 150, 158], line = [20, 11, 18];
    for (let x = 0; x < SW; x++) { const side = Math.min(x, SW - 1 - x), t = top + (side < 7 ? Math.round(Math.abs(side - 3) * 0.7 + n(x, 5) * 0.8) - 2 : 0); for (let y = t; y < H; y++) if (y < H - 1 || x > 0 && x < SW - 1) put(x, y, [96, 66, 48], (y === t ? 1.35 : y < t + 3 ? 1.02 : 0.85) + n(x, y) * 0.14); }
    for (let y = top + 4; y < H - 1; y++) { const w = y === top + 4 || y === H - 2 ? 7 : 8; for (let x = 13 - w; x <= 14 + w; x++) put(x, y, y === top + 4 ? [58, 36, 32] : [14, 8, 13], 1); }
    for (let y = top - 15; y < top; y++) { put(23, y, line, 1); put(24, y, wood, 1.2); put(25, y, wood, 0.8); put(26, y, line, 1); }
    for (let x = 22; x < 28; x++) { put(x, top - 17, line, 1); put(x, top - 16, x > 22 && x < 27 ? wood : line, 1.25); put(x, top - 15, x > 23 && x < 26 ? wood : line, 1); }
    for (let y = top; y < top + 4; y++) for (let x = 22; x < 28; x++) put(x, y, x === 22 || x === 27 ? line : iron, y === top ? 1.3 : x === 26 ? 0.65 : 0.95);
  }

  /* ---------- the fold ---------- */
  function stone(w, blank) {
    const r = F.record(w.id), now = F.now() === w, open = st.at === w.id, name = r.times ? w.name + '. ' + said(r) + (now ? '. You lie in it now' : '') : 'Blank stone';
    return '<li data-k="' + w.id + '"><button type="button" class="grave' + (r.times ? '' : ' blank') + (open ? ' on' : '') + '" data-act="grave" data-id="' + w.id + '" aria-expanded="' + open + '" aria-label="' + esc(name) + '"><img src="' + G.url(w.kind, r.times ? w.icon : '', now) + '" alt=""></button></li>' +
      (!open ? '' : '<li class="grave-d" data-k="open">' + (r.times ? '<h5>' + esc(w.name) + '</h5><p>' + said(r) + '.' + (now ? ' You lie in it now.' : '') + '</p><p class="grave-w">' + esc(w.said) + '</p>' : '<p>' + blank + '</p>') + '</li>');
  }
  G.blocks = function () {
    if (!F.open()) return []; const all = Object.values(W), open = st.open;
    return [['graves', '<div class="stat graves' + (open ? ' on' : '') + '"><button type="button" class="p-group" data-act="graves" aria-expanded="' + open + '"><b>Ways you have been buried<i class="vh">, </i></b><span>' + F.lived() + ' of ' + all.length + '</span><em>' + (open ? 'Close' : 'Show') + '</em></button>' +
      (!open ? '' : '<div class="stat-more">' + KINDS.map(([k, title, blank]) => { const l = all.filter(w => w.kind === k); return '<h5>' + title + ' <span>' + l.filter(w => F.record(w.id).times).length + ' of ' + l.length + '</span></h5><ul class="grave-g" aria-label="' + title + '">' + l.map(w => stone(w, blank)).join('') + '</ul>'; }).join('') + '</div>') + '</div>']];
  };
  G.acts = { graves: () => { st.open = !st.open; st.at = null; }, grave: (d, b) => { st.at = st.at === d.id ? null : d.id; if (st.at) requestAnimationFrame(() => { const n = b.closest('.graves').querySelector('.grave-d'); if (n) n.scrollIntoView({ block: 'nearest' }); }); } };      // painted by then, and in the last row it would lie below the edge

  /* ---------- the churchyard: a row of stones that is pushed sideways, the oldest first ---------- */
  const NTH = ',first,second,third,fourth,fifth,sixth,seventh,eighth,ninth,tenth,eleventh,twelfth,thirteenth,fourteenth,fifteenth,sixteenth,seventeenth,eighteenth,nineteenth'.split(','), ONE = ',one,two,three,four,five,six,seven,eight,nine,ten,eleven,twelve,thirteen,fourteen,fifteen,sixteen,seventeen,eighteen,nineteen'.split(','), TEN = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
  const long = (n, l) => (n < 20 ? l[n] : n > 99 ? '' : n % 10 ? TEN[Math.floor(n / 10)] + '-' + l[n % 10] : ''), count = n => long(n, ONE) || (n < 100 ? TEN[n / 10] : MD.fmt(n)), nth = n => long(n, NTH) || (n < 100 ? TEN[n / 10].replace(/y$/, 'ieth') : n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'));
  const spent = m => (m < 60 ? m + '\u00a0min' : Math.floor(m / 60) + '\u00a0h' + (m % 60 ? '\u00a0' + m % 60 + '\u00a0min' : ''));
  const lay = w => { const t = w.name.charAt(0).toLowerCase() + w.name.slice(1); return (/^(cremated|buried|put|bled|left) ?/.test(t) ? '' : 'buried ') + t; };
  /* before the first of them nobody had buried him */
  function story(l, nr, who) {
    if (!l.min) return 'Nobody can read this one any more.';      // an entry that came back broken
    const v = MD.DATA.vocations[l.voc], by = l.by ? who(l.by) : '', how = W[l.way] ? lay(W[l.way]) : nr > 1 ? 'buried the usual way' : '', a = [v ? v.name : '', how].filter(Boolean).join(', ');
    return (a ? a.charAt(0).toUpperCase() + a.slice(1) + '. ' : '') + (l.floor ? 'Floor ' + l.floor : 'Not once down the hole') + ' in ' + spent(l.min) + (l.sigils ? ', ' + MD.fmt(l.sigils) + (l.sigils === 1 ? ' sigil' : ' sigils') : '') + '.' + (by ? ' Most often put down by ' + by + '.' : '') + (l.dug ? ' Somebody dug you up.' : '');
  }
  const tall = floor => Math.round(MD.clamp((floor - 20) / 180, 0, 1) * 18);      // rows of stone, from the first burial to the bottom
  G.yard = function (who) {
    const y = MD.Meta.lives(), gone = y.first - 1; if (!y.list.length || y.over < 2) return []; let said = '';
    const row = y.list.map((l, i) => { const nr = y.first + i, w = W[l.way], open = st.life === nr, t = story(l, nr, who); if (open) said = '<div class="chron-s yard-d"><h4>The ' + nth(nr) + '</h4><p>' + esc(t) + '</p></div>'; return '<li data-k="l' + nr + '"><button type="button" class="grave' + (open ? ' on' : '') + '" data-act="life" data-v="' + nr + '" aria-expanded="' + open + '" aria-label="' + esc('The ' + nth(nr) + '. ' + t) + '"><img src="' + G.url(w ? w.kind : 'plain', w ? w.icon : 'coffin', false, tall(l.floor), l.dug) + '" style="--h:' + (SH0 + tall(l.floor) + (l.dug ? PIT : 0)) + '" alt=""></button></li>'; }).join('');
    const go = (d, t) => '<button type="button" class="yard-b" data-act="yardGo" data-v="' + d + '" tabindex="-1" aria-label="' + t + '" hidden>' + MD.UI.icon('arrowup', 20, '#d9c6b2') + '</button>';
    return [['yard', '<div class="yard"><div class="yard-h"><p>A stone for each life, the longer the deeper.' + (gone > 0 ? ' The first' + (gone > 1 ? ' ' + count(gone) : '') + (y.full ? ' can no longer be read.' : ' went unrecorded.') : '') + '</p>' + go(-1, 'Earlier lives') + go(1, 'Later lives') + '</div><ul aria-label="Your lives">' + row + '</ul>' + said + '</div>']];
  };
  /* the arrows are there while there is more than fits, and lie still at the end of the row. It opens at the latest one */
  G.dress = function (panel) {
    const r = panel.querySelector('.yard ul'); if (!r || !r.clientWidth) return; if (!r._on) { r._on = 1; r.addEventListener('scroll', () => ends(r), { passive: true }); }
    if (r._n !== r.children.length) { r._n = r.children.length; r.scrollLeft = r.scrollWidth; } ends(r);
  };
  const ends = r => { const over = r.scrollWidth - r.clientWidth; for (const b of r.parentNode.querySelectorAll('.yard-b')) { b.hidden = over < 2; b.classList.toggle('off', +b.dataset.v < 0 ? r.scrollLeft < 2 : r.scrollLeft > over - 2); } };
  Object.assign(G.acts, { life: (d, b) => { st.life = st.life === +d.v ? null : +d.v; if (st.life) requestAnimationFrame(() => { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const n = b.closest('.yard').querySelector('.yard-d'); if (n) n.scrollIntoView({ block: 'nearest' }); }); },
    yardGo: (d, b) => { const r = b.closest('.yard').querySelector('ul'); r.scrollBy({ left: +d.v * Math.max(56, r.clientWidth - 56), behavior: MD.UI.prefs().reducedMotion || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } });
  MD.bus.on('change', d => { if (/^(wipe|import|restore)$/.test(d.what || '')) st.life = null; });      // somebody else's churchyard
  G.shutLife = () => { const was = st.life != null; st.life = null; return was; };
  G.shut = () => { const was = !!st.at; st.at = null; return was; };
})(typeof window !== 'undefined' ? window : globalThis);
