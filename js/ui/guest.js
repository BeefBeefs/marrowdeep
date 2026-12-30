/* Marrowdeep, the visitors' book on screen: its pages on the tab of the door, what lies round the mat, the small sign during a visit, the back of a boon and the block on the tombstone.
   js/guest.js knows the rules; endgame.js, hud.js and draft.js ask for the pieces through MD.GuestUI. Styles: css/guest.css. Test: tools/guest-test.js.
   Nothing of it shows, and no word is said, before the ending. */
(function (root) {
  'use strict';
  const MD = root.MD, G = MD.Guest, D = MD.DATA, K = MD.SpriteKit, V = MD.GuestUI = {}; if (!G || !K) return;
  const UI = () => MD.UI, esc = s => MD.esc(String(s == null ? '' : s)), fmt = n => MD.fmt(n), GOLD = '#e8b45c', GLOW = '#63d3b4', INK = '#0e080b', NUM = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], num = n => NUM[n] || fmt(n), up = s => s.charAt(0).toUpperCase() + s.slice(1), WHICH = ['first', 'second', 'third'];
  const far = (p, n) => G.far(p, n), day = t => { if (!t) return ''; const d = new Date(t); return d.getDate() + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()] + ' ' + d.getFullYear(); }, trade = id => ((D.vocations || {})[id] || {}).name || 'Somebody', toast = o => { if (MD.App && MD.App.toast) MD.App.toast(o); };
  /* how much there is to go to a mark */
  const short = (p, m, n) => (p.count === 'bosses' ? num(m - n) + (m - n === 1 ? ' boss' : ' bosses') : num(m - n) + (m - n === 1 ? ' floor' : ' floors')) + ' short', times = n => (n === 1 ? 'once' : n === 2 ? 'twice' : fmt(n) + ' times');

  /* ================= what lies on and round the mat: rows of pixels, x from the middle of the door, y its lowest row from the edge of the sill ================= */
  const C = { i: INK, b: '#e9dabb', s: '#b89c6c', d: '#5f4a38', r: '#8d3a42', q: '#5e222c', o: '#8a5a36', p: '#b47d4c', n: '#4a2f24', g: '#d6a044', h: '#f3d58c', m: '#8d8790', l: '#c9c3cc', k: '#3a2c30', c: '#e8dfe0', w: '#f4ead2', y: '#ffc95a', t: '#6f8a72' };
  const BOOK = ['..iiiiiiiii.iiiiiiiii..', '.ibbbbbbbbsisbbbbbbbbi.', '.ibddddddbsisbddddbbbi.', 'ibbbbbbbbbsisbbbbbbbbbi', 'ibdddddbbbsisbddddddbbi', 'ibbbbbbbbbsisbbbbbbbbbi', 'rissssssssiiissssssssir', 'rrrrrrrrrrrqrrrrrrrrrrr', '.iiiiiiiiiiiiiiiiiiiii.'];
  const THINGS = {
    boots: [-72, 14, ['.iiii.iiii.', '.ioni.ioni.', '.iopi.iopi.', '.iopi.iopi.', '.ioppiioppi', 'iooopioooop', 'inninninnni', '.iii..iiii.']],
    cup: [-55, 16, ['.iiiiii..', '.illllii.', '.ilmmmiii', '.ilmmmi.i', '.immmmiii', 'iimmmmii.', 'illllllmi', '.iiiiiii.']],
    candle: [-46, 6, ['...i...', '..iwi..', '..ibi..', '.ibbsi.', '.ibbsi.', 'illlmmi', '.iiiii.']],
    plate: [76, 14, ['....ii......', '...ighi.ii..', '.iiiggiighi.', 'illighiiggli', '.immmmmmmmi.', '..iiiiiiii..']],
    bell: [67, 13, ['...i...', '..ihi..', '.ighgi.', '.igggi.', 'igghggi', 'iiiiiii', '..igi..', '...i...']],
    card: [-9, 7, ['iiiiiiiiiii.', 'icccccccc.i.', 'icddddc.i...', 'icccccccci..', 'icddddccci..', 'iiiiiiiiii..']],
    hats: [-74, -52, ['......il......', '.....iiii.....', '....itttti....', '...iittttii...', '..ikkkkkkkki..', '...iiiiiiii...', '..iooooooooi..', '.iipoooooopii.', '..iiiiiiiiii..', '...immmmmmi...', '..immmmmmmmi..', '...iiiiiiii...']],
    tally: [-73, -32, ['c.c.c.c..', 'c.c.c.c.c', 'c.c.c.cc.', 'c.c.cc.c.', 'c.cc.c.c.', '.c.c.c.c.', '.........', 'c.c.c.c.c', 'c.c.c.cc.', 'c.c.cc.c.', 'c.cc.c.c.', 'cc.c.c.c.', 'c.c.c.c..']],
    gloves: [-72, -10, ['...i....i...', '..ioi..ioi..', '..iooiiooi..', '.iopoiiopoi.', '.iopoiiopoi.', 'iiooooiiooi.', 'ionooiioonoi', '.iooi..iooi.', '..ii....ii..']],
    key: [62, -42, ['..il..', '.iiii.', 'igiihi', 'igi.gi', '.iggi.', '..gi..', '..gi..', '..ggi.', '..gi..', '..ggi.', '...i..']]
  };
  const things = () => G.pages.filter(p => G.done(p.id) > 2 && THINGS[p.thing]), rows = (g, l, x, y) => l.forEach((r, j) => [...r].forEach((q, i) => { if (C[q]) { g.fillStyle = C[q]; g.fillRect(x + i, y + j, 1, 1); } }));
  /* changes whenever the picture has to be painted again. Nothing at all before the ending */
  V.key = () => (G.ready() ? 'book' + things().map(p => p.thing).join() : '');
  V.mat = function (g, cx, sill) { for (const p of things()) { const [x, y, l] = THINGS[p.thing]; rows(g, l, cx + x, sill + y - l.length + 1); } rows(g, BOOK, cx + 43, sill + 13); };
  V.alt = () => { if (!G.ready()) return ''; const l = things(); return '. A visitors’ book lies open on the mat' + (l.length ? '. Round it: ' + l.map(p => p.what.charAt(0).toLowerCase() + p.what.slice(1)).join('; ') : ''); };

  /* his mark: a hand of its own for every signature, always the same one */
  function scrawl(c, seed) {
    const w = 44, h = 15, r = MD.rng(seed >>> 0), g = c.getContext('2d'); c.width = w; c.height = h; g.fillStyle = '#33201c'; const dot = (x, y) => g.fillRect(Math.round(x), Math.round(MD.clamp(y, 0, h - 1)), 1, 1);
    const line = (a, b) => { const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1)); for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); };
    let at = [2, r.int(7, 10)]; line([2, 3], [6, 11]); line([6, 3], [2, 11]); at = [8, 9]; const end = r.int(30, 38); while (at[0] < end) { const to = [at[0] + r.int(2, 4), r.chance(18) ? 2 : r.int(5, 11)]; line(at, to); at = to; } line(at, [at[0] + 3, 7]); if (r.chance(70)) { const y = r.int(12, 13); line([7, y], [at[0] - r.int(0, 8), y - 1]); }
  }
  V.dress = box => { const k = MD.Skin.unit(); for (const c of box.querySelectorAll('canvas[data-scrawl]')) if (c._is !== c.dataset.scrawl) { c._is = c.dataset.scrawl; scrawl(c, +c.dataset.scrawl); c.style.width = 44 * k + 'px'; c.style.height = 15 * k + 'px'; } };

  /* ================= the pages ================= */
  const btn = (what, label, id, cls) => '<button type="button" class="btn' + (cls || ' small') + '" data-guest="' + what + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + '>' + label + '</button>';
  function sign(p, i) {
    const has = G.done(p.id) > i, q = has && (G.state().by[p.id] || [])[i]; if (!has) return '<li><b>' + esc(up(far(p, p.marks[i]))) + '</b><span>' + (i === 2 ? 'and something to leave here' : 'not signed') + '</span></li>';
    return '<li class="on"><canvas data-scrawl="' + (((q && q[0]) || 0) % 1e9 + p.marks[i] * 7919 + i) + '" aria-hidden="true"></canvas><b>' + esc(up(far(p, p.marks[i]))) + '</b><span>' + esc(trade(q && q[2]) + (q && q[0] ? ', ' + day(q[0]) : '') + (q && q[1] > p.marks[i] ? ', ' + far(p, q[1]) : '')) + '</span></li>';
  }
  function page(p, on) {
    const n = G.done(p.id), best = G.best(p.id), t = G.tries(p.id), fresh = G.pages.indexOf(p) >= (G.state().seen || 0);
    return ['gb-' + p.id, '<article class="rite gb-p' + (n ? ' has' : '') + (on ? ' on' : '') + '"><div class="deed-i">' + UI().icon(p.icon, 40, on ? GLOW : n ? GOLD : '#cdb8a4') + '</div><div><h4>' + esc(p.name) + (fresh ? ' <span class="gb-new">new</span>' : '') + '</h4><p>' + esc(p.rule) + '</p><p class="deed-m">' + esc((p.count === 'bosses' ? 'From floor ' : 'You are let in on floor ') + p.from + (p.count === 'bosses' ? ' down' : '') + '. ' + (t ? 'Been there ' + times(t) + (best ? ', furthest ' + far(p, best) : '') + '.' : 'Not been there yet.')) + '</p></div>' +
      (on ? '<span class="abil-in">Signed in</span>' : btn('sign', 'Sign in', p.id)) + '<ul class="gb-s">' + [0, 1, 2].map(i => sign(p, i)).join('') + '</ul></article>'];
  }
  /* for the tab of the door */
  V.blocks = function (k) {
    if (!G.ready()) return []; const L = G.pages, now = G.now(), n = G.signed(), out = [], open = L.filter(p => G.open(p.id)), next = L[open.length], m = MD.DATA.book.cfg;
    out.push(['g-book', k.group('The visitors’ book', n + ' of ' + L.length * 3 + ' signed')]);
    out.push(['gb-what', '<div class="gb-b' + (now ? ' on' : '') + '"><p>' + (now ? '<b>You are signed in under ' + esc(now.name) + '.</b> Every descent goes that way until you close the book.' : 'It lies on the mat, with a pencil on a string. Sign in under a rule and you go down as a visitor.') + '</p><p class="fine">Your life stays up here and waits: a visit is no depth of yours and no record, and it takes nothing from you. It pays by the floor, half of what a descent of your own does, and no better than your deepest one in this life.' + (n ? ' Signed so far, for good: +' + n * m.dmg + '% damage and +' + n * m.life + '% life.' : ' Every signature is good for +' + m.dmg + '% damage and +' + m.life + '% life, for good.') + '</p>' + (now ? btn('close', 'Close the book') : '') + '</div>']);
    for (const p of open.slice().reverse()) out.push(page(p, now === p));
    if (next) out.push(['gb-next', '<article class="rite gb-p shut"><div class="deed-i">' + UI().icon('lock', 40, '#8a7068') + '</div><div><h4>The next page sticks</h4><p>One signature under ' + esc(L[open.length - 1].name) + ' will loosen it.' + (L.length - open.length > 1 ? ' ' + up(num(L.length - open.length - 1)) + ' more behind it.' : ' It is the last one.') + '</p></div><span class="abil-in">Not yet</span></article>']);
    setTimeout(() => { const n = root.document.querySelector('.pnl-door'); if (n && MD.Panels.active === 'door') V.dress(n); }, 0); return out;
  };

  /* ================= the back of a boon ================= */
  V.price = (run, id) => { const q = G.price(run, id); return q ? '<ul class="mods gb-price"><li class="bad">' + esc('Costs ' + MD.Stats.text(q[0])) + '</li></ul>' : ''; };

  /* ================= the tombstone ================= */
  const pips = (p, n) => '<span class="exh-pips gb-pips" aria-hidden="true">' + p.marks.map(m => '<i class="' + (n >= m ? 'on' : '') + '"></i>').join('') + '</span>';
  V.epitaph = s => { const p = G.get(s.guest.id); return !p || s.left ? 'Signed out early. The pencil is still on its string.' : p.lies[Math.floor(MD.rng((s.seed || 1) + (s.kills || 0) * 31)() * p.lies.length)]; };
  V.summary = function (s) {
    const g = s.guest, p = G.get(g.id); if (!p) return ''; const l = g.got, on = G.now() === p, of = G.done(p.id), next = p.marks[of] || null, q = g.opened && G.get(g.opened);
    const head = l.length ? 'Signed: ' + p.name : p.name, first = l.length ? 'You got to ' + far(p, g.n) + '. That is ' + (l.length > 1 ? num(l.length) + ' marks at once.' : 'the ' + WHICH[l[0] - 1] + ' mark.') : up(far(p, g.n)) + (next ? ', ' + short(p, next, g.n) + ' of the ' + WHICH[of] + ' mark.' : '.') + (g.was > g.n ? ' You have been as far as ' + far(p, g.was) + '.' : g.was && g.n > g.was ? ' Further than ever.' : '');
    return '<div class="end-s gb-t' + (l.length ? ' won' : '') + '"><h4>' + esc(head) + '</h4><p>' + esc(first) + '</p>' + (l.length ? '<p>+' + l.length * D.book.cfg.dmg + '% damage and +' + l.length * D.book.cfg.life + '% life, for good.' + (l.includes(3) ? ' You have left something by the mat: ' + esc(p.what.charAt(0).toLowerCase() + p.what.slice(1)) + '.' : '') + '</p>' : '') + (q ? '<p class="gb-o"><b>The next page has come loose: ' + esc(q.name) + '.</b> ' + esc(q.rule) + '</p>' : '') +
      (l.length && next ? '<p>The next mark is at ' + esc(far(p, next)) + '.</p>' : '') + (s.deep ? '<p>' + esc(up(num(s.deep)) + (s.deep === 1 ? ' thing was' : ' things were') + ' too deep for this life and stayed there.') + '</p>' : '') + pips(p, g.best) +
      '<div class="gb-a">' + (on ? btn('down', 'Try again') + btn('close', 'Close the book') : '<span class="gb-c">The book is closed.</span>') + (q ? '<button type="button" class="btn small" data-h="go" data-v="door">See the page</button>' : '') + '</div></div>';
  };

  /* ================= over the dungeon ================= */
  let chip = null, drawn = '', hot = 0, had = -1;
  const clock = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  /* what the sign says: the rule, how far to the next mark, and what the rule counts */
  V.sign = function (run) {
    const v = run && run.guest, p = v && G.get(v.id); if (!p) return null; const n = v.n, got = G.done(p.id), m = p.marks.find((q, i) => q > n && i >= got) || G.next(p, n), i = p.marks.indexOf(m), low = v.oilMax ? v.oil < 12 : v.blowsMax ? v.blows < 4 : false;
    const goal = m ? (p.count === 'bosses' ? n + ' of ' + m + ' bosses' : 'Next mark: floor ' + m) : p.count === 'bosses' ? fmt(n) + ' bosses, all marks made' : 'All marks made';
    return { p, low, goal, mark: i + 1, gauge: v.oilMax ? (v.oil > 0 ? clock(v.oil) + ' of light' : 'In the dark') : v.blowsMax ? num(Math.max(0, v.blows)) + (v.blows === 1 ? ' blow left' : ' blows left') : '', bar: v.oilMax ? v.oil / v.oilMax : null, blows: v.blowsMax ? [v.blows, v.blowsMax] : null };
  };
  function dodge(view) {
    chip.style.top = ''; const q = view.querySelector('.h-boss'); if (!q || !q.getClientRects().length) return; const v = view.getBoundingClientRect(), b = q.getBoundingClientRect(); if (b.left - v.left < chip.offsetLeft + chip.offsetWidth + 8 && b.bottom - v.top > chip.offsetTop) chip.style.top = Math.round(b.bottom - v.top + 8) + 'px';
  }
  function tick() {
    const doc = root.document; if (doc.hidden) return; const view = doc.getElementById('view'), r = MD.run, s = r && !r.ended && r.guest && !(MD.App && MD.App.entering) && r.state !== 'draft' ? V.sign(r) : null; if (!view || !s && (!chip || chip.hidden)) return;
    if (!chip) { chip = doc.createElement('div'); chip.id = 'guest-chip'; chip.hidden = true; view.append(chip); } if (!s) { chip.hidden = true; drawn = ''; had = -1; return; }
    const g = r.guest, n = g.blowsMax ? g.blows : g.n; if (had >= 0 && n !== had) hot = 3; had = n; const cls = (s.low ? 'low' : '') + (hot > 0 ? ' got' : ''); if (hot > 0) hot--;
    const h = UI().icon(s.p.icon, 20, s.low ? '#ff9a7a' : GOLD) + '<div><b>' + esc(s.p.name) + '</b><small>' + esc(s.goal) + '</small>' + (s.gauge ? '<small class="gb-g">' + esc(s.gauge) + '</small>' : '') + (s.bar != null ? '<span class="exh-bar"><i style="transform:scaleX(' + s.bar.toFixed(2) + ')"></i></span>' : s.blows ? '<span class="exh-pips">' + Array.from({ length: s.blows[1] }, (_, i) => '<i class="' + (i < s.blows[0] ? 'on' : '') + '"></i>').join('') + '</span>' : '') + '</div>';
    const key = cls + h; if (key !== drawn) { drawn = key; chip.className = cls; chip.innerHTML = h; chip.hidden = false; chip.setAttribute('aria-label', s.p.name + '. ' + s.p.rule + ' ' + s.goal + (s.gauge ? '. ' + s.gauge : '')); } dodge(view);
  }

  /* ================= wiring ================= */
  /* the boards that say where the next descent goes */
  const X = MD.ExhumeUI; if (X) { const down = X.down, picker = X.picker; X.down = () => { const p = G.now(); return p ? 'Visiting floor ' + p.from : down(); }; X.picker = () => (G.now() ? '' : picker()); }
  const doc = root.document; if (!doc) return;
  doc.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-guest]'); if (!b) return; const A = MD.App, live = MD.run && !MD.run.ended; if (A && A.autoIn != null && A.autoIn < 8) A.autoIn = 8;
    if (b.dataset.guest === 'down') { if (!live && A && !MD.Guide.before(A.descend)) A.descend(); return; }
    if (b.dataset.guest === 'sign') { if (G.sign(b.dataset.id)) toast({ icon: G.now().icon, color: GOLD, time: 5000, full: true, title: 'Signed in: ' + G.now().name, text: live ? 'Counts from the next descent.' : 'The next descent goes that way.' }); }
    else if (G.close()) { const box = b.closest('.gb-t .gb-a'); if (box) { const c = doc.createElement('span'); c.className = 'gb-c'; c.textContent = 'The book is closed. Your own life goes on.'; box.replaceChildren(c); } else toast({ icon: 'book', color: GOLD, time: 4000, title: 'The book is closed', text: live && MD.run.guest ? 'This visit still counts. After it your own life goes on.' : 'Your own life goes on.' }); }
    if (MD.Audio) try { MD.Audio.play('page'); } catch (x) { /* silence is fine */ } if (MD.Panels && MD.Panels.refresh) MD.Panels.refresh();
  });
  /* he has looked at the pages there are: the menu has nothing to say about them any more, and the ones that were new stay marked until he looks away */
  MD.bus.on('change', d => { if (d && d.what === 'place' && G.now()) { G.close(); toast({ icon: 'book', color: GOLD, time: 4000, title: 'The book is closed', text: 'You are going somewhere else.' }); } });
  let looked = false; setInterval(() => { tick(); if (doc.hidden || !MD.Panels) return; const on = MD.Panels.active === 'door' && G.ready(); if (looked && !on) G.saw(); looked = on; }, 250);
  MD.bus.on('descend', d => { const p = d && d.run && d.run.guest && G.get(d.run.guest.id); if (p && !G.tries(p.id)) toast({ icon: p.icon, color: GOLD, time: 10000, full: true, title: p.name, text: p.rule }); });
  MD.bus.on('guest', d => { const p = d && G.get(d.id); if (p && d.mark > G.done(p.id)) toast({ icon: 'quill', color: GLOW, time: 5000, keep: true, full: true, title: up(far(p, p.marks[d.mark - 1])), text: 'The ' + WHICH[d.mark - 1] + ' mark is yours. It is written down when you are back.' }); });
  /* the first page, once he has seen how it ends */
  MD.bus.on('finish', () => { const s = MD.Meta.save; if (G.ready() && !G.state().seen && !G.now() && !s.seenTips.book && !doc.hidden) setTimeout(() => { if (s === MD.Meta.save && G.ready() && !s.seenTips.book) { s.seenTips.book = 1; toast({ icon: 'book', color: GOLD, time: 9000, full: true, title: 'There is a book on the mat', text: 'Somebody has left it at the last door, with a pencil. Look at the page of the door.' }); } }, 1500); });
})(typeof window !== 'undefined' ? window : globalThis);
