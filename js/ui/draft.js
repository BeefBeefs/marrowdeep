/* Marrowdeep boon cards: the board they lie on, from the first card dealt to the last one taken.
   hud.js calls step() every frame and hands over its clicks and keys. Everything else is made here, inside #hud. Styles in css/draft.css.
   A choice somebody else puts there (run.draft.take, js/sim.js: two shrines, two boxes) lies on the same board with cards of its own, d.cards: it is no boon, so nothing is remembered, rerolled or counted.
   One board serves a whole hand of choices: only the cards on it change. A taken card stays up for SHOW seconds, which is only drawn: the dungeon goes on behind it. */
(function (root) {
  'use strict';
  const MD = root.MD = root.MD || {}, doc = root.document, X = MD.DraftUI = { up: false, wait: 0 /* hud.js: a boss is falling over, no cards before App.holding is over. What is left are seconds for the board to turn up after that */, step() {}, key: () => false, click: () => false, reset() {}, mods: () => '' }; if (!doc) return;
  const esc = t => MD.esc(t), prefs = () => MD.UI.prefs(), FIRST_BOONS = 3, FIRST_READ = 30, SHOW = 0.45, GAP = 0.6;      // the first few choices of a save wait longer before the game makes them
  let N = null, size = { w: 0, h: 0 }, shown = null, out = null, gap = 0, wet = 0;

  function build() {
    const host = doc.getElementById('hud'); if (!host) return false; if (N && N.box.parentNode === host) return true;
    const el = (cls, parent, tag) => { const n = doc.createElement(tag || 'div'); n.className = cls; if (parent) parent.append(n); return n; }, box = el('d-board'); box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Choose a boon');
    const top = el('d-head', box, 'header'), dial = el('d-dial', top), words = el('d-words', top), foot = el('d-cards', box) && el('d-foot', box, 'footer'); dial.setAttribute('aria-hidden', 'true');
    const press = (name, role, tip) => { const b = el('pxbtn', foot, 'button'); b.type = 'button'; b.dataset.h = name; if (role) b.setAttribute('role', role); if (tip) b.dataset.tip = tip; b._say = el('vh', b, 'span'); return b; };
    N = { box, top, dial, feet: foot, title: el('d-title', words, 'h3'), line: el('d-line', words, 'p'), count: el('d-count', top, 'span'), cards: box.querySelector('.d-cards'),
      pause: press('pause'), reroll: press('reroll'), keep: press('keepboon', 'checkbox', '<p>The boon you take is turned on in your priority list.</p>'), auto: press('autodraft', 'switch', '<p>A boon on your priority list is taken after 1s.</p>') };
    N.count._say = el('vh', N.count, 'span'); N.cards.addEventListener('scroll', more, { passive: true }); N.line.setAttribute('role', 'status'); const sum = host.querySelector('.h-sum'); host.insertBefore(box, sum); shown = null;
    new ResizeObserver(() => { size.w = host.clientWidth; size.h = host.clientHeight; }).observe(host); size.w = host.clientWidth; size.h = host.clientHeight; return true;
  }
  const show = on => { if (X.up === on) return; X.up = on; N.box.hidden = !on; const p = doc.querySelector('#hud .h-play'); if (p) p.classList.toggle('dim', on); };
  const PLAIN = '#d9b98a', offer = d => !!(d && d.take), cardOf = (d, id) => (offer(d) ? Object.assign({ name: id, icon: 'star', line: '', desc: '', rarity: 0 }, d.cards && d.cards[id]) : boon(id));      // offer: d is no hand of boons, and its cards came with it
  const slim = () => size.w < 480 || size.h < 400, boon = id => (MD.DATA.boons && MD.DATA.boons[id]) || { name: id, icon: 'star', rarity: 0, mods: [] }, rare = b => MD.RARITIES[b.rarity] || MD.RARITIES[0];
  const taken = run => { let n = 0; for (const k in run.boons) n += run.boons[k]; const c = MD.Meta && MD.Meta.save && MD.Meta.save.counters; return Math.max(n, (c && c.boonsTaken) || 0); };      // the counter runs up to a second late
  const stopped = () => !!(MD.App && MD.App.paused);
  const next = d => (!offer(d) && !d.wait && d.choices[d.will] ? d.will : -1);      // the card the clock will take. None while the board waits for a reroll (js/sim.js, draft.wait)
  /* js/sim.js sets the clock. Only here it gets longer, once, for somebody who sees the cards: and not before a board that rerolls itself has come to rest */
  function calm(run, d) { if (d._seen === true) return; d._seen = d.wait ? 1 : true; if (d.wait || d.quick || run.autoDraft) return; if (taken(run) < FIRST_BOONS) d.t = d.max = FIRST_READ; else if (d.t < 2) d.t = d.max = MD.cfg.draftTimeout; }

  /* S: the numbers of whoever is choosing. A line that is full for him is dimmed and says so in the words of the tree (js/boons.js, limit), once for two that stand together */
  const why = (m, S) => (m && S && MD.Boons && MD.Boons.limit ? MD.Boons.limit(m, S) : '');
  X.mods = (b, n, S) => (b.mods || []).length || b.says ? '<ul class="mods">' + (b.says ? '<li class="good">' + esc(b.says) + '</li>' : '') + MD.Stats.scale(b.mods, n || 1).map((m, i) => { const q = MD.STATS[m[0]] && MD.STATS[m[0]].unit === 'flag' ? b.mods[i] : m, w = why(q, S), h = MD.Stats.html([q]); return !w ? h : (/^Already/.test(w) ? h.replace(/class="\w+"/, 'class="full"') : h) + (/^Already/.test(w) && w === why(b.mods[i + 1], S) ? '' : '<li class="full why">' + w + '</li>'); }).join('') + '</ul>' : '';
  /* a card that wants company shows the two it has found: small pictures on a line of their own */
  const leans = (id, run) => { const l = MD.Boons && MD.Boons.leans ? MD.Boons.leans(id, run) : []; return l.length ? '<span class="d-lean"><span class="d-two" aria-hidden="true">' + l.map(o => MD.UI.icon(boon(o).icon, 20, rare(boon(o)).color)).join('') + '</span><span class="d-why">You have more than one of this kind</span></span>' : ''; };
  /* what somebody else offers: what it does stands where a boon has its numbers */
  function offered(b, i) {
    return '<button type="button" class="d-card other" data-h="boon" data-i="' + i + '" style="--c:' + esc(b.color || PLAIN) + ';--i:' + i + '"><span class="d-icon">' + MD.UI.icon(b.icon || 'star', 40, b.color || PLAIN) + '</span><span class="d-name">' + esc(b.name) + '</span>' + X.mods(b, 1) + (b.desc ? '<span class="d-does">' + esc(b.desc) + '</span>' : '') + (b.line ? '<span class="d-desc">' + esc(b.line) + '</span>' : '') + '<kbd>' + (i + 1) + '</kbd></button>';
  }
  function card(id, i, run, d) {
    if (offer(d)) return offered(cardOf(d, id), i); const b = boon(id), r = rare(b), have = run.boons[id] || 0;
    return '<button type="button" class="d-card' + (b.bargain ? ' terms' : '') + '" data-h="boon" data-i="' + i + '" style="--c:' + r.color + ';--i:' + i + '"><span class="d-icon">' + MD.UI.icon(b.icon, 40, r.color) + '</span><span class="d-name">' + esc(b.name) + '</span><span class="d-rare">' + r.name +
      (b.max > 1 ? ', ' + (have ? have + ' of ' + b.max + ' held' : 'stacks to ' + b.max) : '') + (b.bargain ? ', at a price' : '') + '</span>' + leans(id, run) + X.mods(b, 1, run.lasting ? run.lasting() : run.S) + (b.desc ? '<span class="d-desc">' + esc(b.desc) + '</span>' : '') + (run.guest && MD.GuestUI ? MD.GuestUI.price(run, id) : '') + '<kbd>' + (i + 1) + '</kbd></button>';
  }
  function deal(run, d) {
    const again = !!shown && X.up, held = again && N.cards.contains(doc.activeElement);
    if (d.wait) d.t = d.max;      // the card taken before it was still up
    shown = { d, key: d.choices.join(), max: Math.max(0.1, d.max || 0, d.t) }; wet = again ? 0.15 : 0; N.box.classList.remove('closing'); N.box.classList.toggle('hand', d.of > 1); N.box.setAttribute('aria-label', offer(d) ? d.reason || 'Choose one' : 'Choose a boon');
    N.cards.className = 'd-cards n' + d.choices.length; N.cards.innerHTML = d.choices.map((id, i) => card(id, i, run, d)).join(''); show(true); N.cards.scrollTop = 0;
    N.cut = N.head = N.foot = N.fit = ''; if (held && N.cards.firstChild) N.cards.firstChild.focus({ preventScroll: true });
  }

  /* ---------- what changes while the cards lie there ---------- */
  const say = (n, t) => { n.textContent = t; n._words = ''; n.style.width = n.style.height = ''; };
  function head(d) {
    const held = stopped(), w = held ? -1 : next(d), label = w < 0 ? '' : d.mine ? 'Your choice' : 'Best fit', mine = offer(d), left = mine && d.choices.length > 1 && cardOf(d, d.choices[d.will]).name, title = mine ? d.reason || 'Choose one' : d.reason === 'start' ? 'Starting boons' : d.reason === 'lamp' ? 'Extra boon' : d.reason === 'second' ? 'Second boon' : d.of > 1 ? 'Choose a boon' : { boss: 'Boss reward', level: 'Choose a boon' }[d.reason] || 'Choose a boon';
    const line = held ? 'Paused.' : mine ? left ? (d.quick ? 'Automatic: ' : 'When time runs out: ') + left + '.' : '' : d.wait ? 'No preferred boon. Rerolling.' : w < 0 ? '' : (!d.mine && (MD.Meta.save.counters.boonsTaken || 0) < 5 ? 'Boons last an entire run. ' : '') + (d.quick ? 'Automatic: ' : 'When time runs out: ') + boon(d.choices[w]).name + '.', count = d.of > 1 ? d.n + ' of ' + d.of : '', key = [title, line, count, label, N.cut].join('|'); if (N.head === key) return; N.head = key;
    const P = MD.PixelUI, k = slim() ? 1.5 : 2; N.count.hidden = !count; if (count) { N.count._say.textContent = count; P.button(N.count, { label: count, tone: 'bone', seed: 72, k, pad: 12 }); }
    const side = N.count.offsetTop > N.dial.offsetTop + N.dial.offsetHeight - 2, room = Math.max(120, (count ? N.top : N.box).clientWidth - (count ? 0 : 24) - (side ? Math.max(N.dial.offsetWidth, N.count.offsetWidth) : N.dial.offsetWidth + (count ? N.count.offsetWidth + 14 : 0)) - 15);      // side: upright, the counter hangs under the clock
    if (N.title.textContent !== title || !N.title._ink) say(N.title, title); if (N.line.textContent !== line || !N.line._ink) say(N.line, line);
    N.line.classList.toggle('mine', w >= 0 || held); P.words(N.title, { face: 'tall', k, room, snug: true }); P.words(N.line, { k, room, snug: true });
    [...N.cards.children].forEach((c, i) => mark(c, i === w ? label : ''));
  }
  function foot(run, d) {
    const p = prefs(), mine = offer(d), held = stopped(), keep = !!p.rememberBoon, auto = !!p.autoDraft, can = MD.Boons && MD.Boons.knack ? MD.Boons.knack() : !!(run.S && run.S.boonRecall > 0), left = d.rerolls | 0, key = [keep, auto, can, left, mine, held, N.cut].join(); if (N.foot === key) return; N.foot = key; N.reroll.hidden = mine || !left; N.auto.hidden = mine || !can; N.keep.hidden = mine;
    const P = MD.PixelUI, put = (b, label, o) => { b._say.textContent = label; P.button(b, Object.assign({ label, k: 2 }, o)); }, tick = (b, label, on, seed) => { b.setAttribute('aria-checked', String(on)); put(b, label, { mark: on ? 'tick' : 'box', tone: on ? 'lit' : 'wood', seed }); };
    N.pause._say.textContent = held ? 'Continue' : 'Pause'; P.board(N.pause, { mark: held ? 'play' : 'pause', tone: held ? 'bone' : 'wood', seed: 74, k: 2 }); if (mine) return;      // beside the other boards: the clock in the head can be stopped to read
    if (left) put(N.reroll, 'Reroll, ' + left + ' left', { tone: 'wood', seed: 70 }); tick(N.keep, 'Remember my choice', keep, 71); if (can) tick(N.auto, 'Use my choice instantly', auto, 73);
  }
  /* letters first, since they decide how tall a card is, then the frames */
  function dress(d) {
    const cut = [size.w, size.h, root.devicePixelRatio, MD.Skin && MD.Skin.scale].join(); if (N.cut === cut) return; N.cut = cut;
    const P = MD.PixelUI, k = slim() ? 1.5 : 2, set = (s, o) => P.words(N.cards.querySelectorAll(s), o); set('kbd', { k, snug: true }); set('.d-name', { face: 'tall', k }); set('.d-rare, .mods li, .d-desc, .d-does, .d-why', { k });
    [...N.cards.children].forEach((n, i) => frame(n, cardOf(d, d.choices[i]), i));
  }
  /* more than fits: the clock and the buttons keep their places and the cards scroll between them */
  function fit() {
    const key = [N.cut, N.head, N.foot].join('/'); if (N.fit === key) return; N.fit = key; const c = N.box.classList; c.remove('tight'); c.toggle('tight', N.box.scrollHeight > N.box.clientHeight + 1); more();
  }
  /* the arrow over the buttons, for as long as there is more of the cards below them */
  function more() { const v = N.cards; N.box.classList.toggle('more', N.box.classList.contains('tight') && v.scrollHeight - v.clientHeight - v.scrollTop > 12); }
  const frame = (n, b, i, lit) => { MD.PixelUI.frame(n, { tone: 'plaque', rim: lit ? '#fff3dc' : n.classList.contains('other') ? b.color || PLAIN : rare(b).color, glow: lit ? 3 : Math.max(0, (b.rarity || 0) - 1) * (slim() ? 0.3 : 1), seed: i + 60, k: 2 }); if (b.bargain && n._pic) tear(n._pic); };
  /* a bargain: somebody has torn off the lower right corner, where the price was. The edge is pale where it gave way, with a shadow behind it. Tearing twice changes nothing */
  const RIP = [27, 26, 27, 24, 25, 22, 21, 22, 19, 18, 19, 16, 14, 15, 13, 12, 13, 10, 9, 10, 7, 6, 4, 5, 3, 2, 1];
  function tear(c) {
    const g = c.getContext('2d'), w = c.width, h = c.height, box = (x, y, n, col) => { g.fillStyle = col; g.fillRect(x, y, n, 1); };
    RIP.forEach((n, i) => { const y = h - 1 - i, x = w - n, lip = 3 + (i * 7 % 3); g.clearRect(x, y, n, 1); box(x - lip - 2, y, 2, '#0e080b'); box(x - lip, y, lip, i % 4 ? '#d3bf98' : '#b9a27c'); box(x - 1, y, 1, '#f3e6c8'); box(x, y, 1, '#5d4838'); });
  }

  /* the bookmark: a ribbon with words on it, slipped over the upper right corner of a card. It does not grow on a phone, where it would lie on the name */
  function mark(c, label) {
    let m = c._mark; if (!label) { if (m) { m.remove(); c._mark = null; } return; } if (!m) { m = c._mark = doc.createElement('span'); m.className = 'd-mark'; m.append(doc.createElement('span'), doc.createElement('canvas')); m.firstChild.className = 'vh'; m.lastChild.setAttribute('aria-hidden', 'true'); c.append(m); }
    const F = MD.PixelFont, dpr = root.devicePixelRatio || 1, fine = Math.max(Math.ceil(1.3 * dpr), Math.round((slim() ? 1.5 : 2) * dpr)), n = slim() ? fine : MD.PixelUI.grow(fine), key = label + n + '/' + dpr; if (m._key === key) return; m._key = key; m.firstChild.textContent = label;
    const v = m.lastChild, w = F.width(label, 'small') + 18, h = 16, g = v.getContext('2d'), box = (x, y, bw, bh, col) => { g.fillStyle = col; g.fillRect(x, y, bw, bh); }; v.width = w; v.height = h; v.style.width = w * n / dpr + 'px'; v.style.height = h * n / dpr + 'px'; m.style.setProperty('--h', h * n / dpr + 'px');
    for (let y = 0; y < 13; y++) { const bite = 6 - Math.abs(6 - y), l = Math.min(5, bite), col = !y || y === 12 ? '#0e080b' : y === 1 ? '#8ceacf' : y === 11 ? '#2f8b75' : '#4fb89d'; box(l, y, w - l, 1, '#0e080b'); box(l + 1, y, w - l - 2, 1, col); }      // a tail cut like a swallow's
    box(w - 4, 13, 4, 1, '#0e080b'); box(w - 3, 13, 2, 1, '#1d5a4c'); box(w - 4, 14, 3, 1, '#0e080b'); box(w - 3, 14, 1, 1, '#1d5a4c'); box(w - 4, 15, 2, 1, '#0e080b');      // where it goes round the back of the card
    for (const q of [[1, '#8ceacf'], [0, '#0b2a24']]) F.write(label, 'small', 10, 3 + q[0], (x, y) => box(x, y, 1, 1, q[1]));
  }

  /* one has been taken, by whoever: it lights up and the others drop out of the hand */
  function took(e) {
    if (!X.up || !shown || out || doc.hidden) return; const i = shown.d.choices[e.i] === e.id ? e.i : shown.d.choices.indexOf(e.id), c = N.cards.children[i]; if (!c || e.choices && e.choices.join() !== shown.key) return;
    out = { t: SHOW, run: MD.run, more: shown.d.of > 1 && shown.d.n < shown.d.of }; [...N.cards.children].forEach((n, j) => n.classList.add(j === i ? 'took' : 'gone')); frame(c, cardOf(shown.d, e.id), i, true);
    const a = c.getBoundingClientRect(), b = N.cards.getBoundingClientRect(); if (N.box.classList.contains('tight') && (a.top > b.bottom - 70 || a.bottom < b.top + 70)) c.scrollIntoView({ block: 'nearest' }); if (shown.kept === i) mark(c, 'Remembered'); if (!out.more) N.box.classList.add('closing');
  }
  if (MD.bus) for (const ev of ['boon', 'picked']) MD.bus.on(ev, e => { try { took(e || {}); } catch (x) { out = null; } });

  X.step = function (run, dt) {
    if (!build()) return; const d = run && !run.ended && run.draft || null; if (X.wait > 0) { if (run && !run.ended && MD.App && MD.App.holding > 0) return; X.wait = d || !run || run.ended ? 0 : X.wait - dt; } if (wet > 0) wet -= dt;
    if (out) { out.t -= dt; if (d && !out.more) { out.more = true; N.box.classList.remove('closing'); } if (out.run === run && !run.ended && out.t > 0) return; gap = out.run === run && out.more ? GAP : 0; out = null; }
    if (!d) { if (gap > 0 && run && !run.ended && run.state === 'walk') { if (!(MD.App && MD.App.paused)) gap -= dt; return; } return clear(); }      // the next card of a hand is a step of the dungeon away
    gap = 0; calm(run, d); if (!shown || shown.d !== d || shown.key !== d.choices.join()) deal(run, d);
    if ((d.quick || d.wait) && shown.max > 2) shown.max = Math.max(0.1, d.max < 2 ? d.max : 1.2); else if (d.t > shown.max) shown.max = d.t;
    dress(d); head(d); foot(run, d); MD.PixelUI.dial(N.dial, d.t / shown.max, Math.max(0, Math.ceil(d.t)), slim() ? 1.5 : 2); fit();
  };
  X.reset = function () { X.wait = 0; clear(); };
  function clear() { out = null; gap = wet = 0; shown = null; if (N && X.up) { show(false); N.box.classList.remove('closing'); N.cards.innerHTML = ''; } }
  /* a second press while the taken card is still up asks for the next ones, it does not choose among them unseen */
  function pick(i, run) {
    if (out) { if (out.t < SHOW - 0.2) out.t = 0; return; } const d = run && run.draft; if (!d || !shown || shown.d !== d || wet > 0 || MD.App && MD.App.settling || !d.choices[i]) return; if (stopped()) MD.App.togglePause();      // whoever takes a card has done with reading
    const keep = !offer(d) && !!prefs().rememberBoon; shown.kept = keep ? i : -1; run.pickBoon(i, { keep });
  }
  const reroll = run => { const d = run && run.draft; if (!out && d && d.rerolls > 0 && !(MD.App && MD.App.settling)) run.reroll(); };
  X.click = function (name, el, run) {
    if (!X.up || !/^(pause|boon|reroll|keepboon|autodraft)$/.test(name)) return false;
    if (name === 'pause') MD.App.togglePause(); else if (name === 'boon') pick(+el.dataset.i, run); else if (name === 'reroll') reroll(run); else { const k = name === 'keepboon' ? 'rememberBoon' : 'autoDraft'; MD.UI.setPref(k, !prefs()[k]); }
    return true;
  };
  X.key = function (e, run) {
    if (!X.up) return false; const m = doc.getElementById('modal'); if (m && !m.hidden) return false;
    if (/^[1-5]$/.test(e.key)) { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) pick(+e.key - 1, run); return true; }      // app.js would set the speed with it
    if (e.key === 'r' || e.key === 'R') { if (!e.repeat) reroll(run); return true; }
    return false;
  };
})(typeof window !== 'undefined' ? window : globalThis);
