/* Marrowdeep, exhumation on screen: the second page of the Burial tab, the question of where to dig, and the clock or shelf in the corner of a
   descent that has one. js/exhume.js knows the rules; panels.js and hud.js ask for the pieces through MD.ExhumeUI (tools/exhume-patch.js).
   Before the first place is open none of this shows, except for one line in the Burial tab when it is getting close. */
(function (root) {
  'use strict';
  const MD = root.MD, X = MD.Exhume, D = MD.DATA; if (!X) return;
  const UI = () => MD.UI, esc = s => MD.esc(String(s)), fmt = n => MD.fmt(n), LAV = '#b3a5f5', GREY = '#8a7068';
  const icon = (id, size, color) => MD.Icons.html(id, { size, color }), plural = (n, w) => fmt(n) + ' ' + w + (n === 1 ? '' : 's'), exh = () => MD.Meta.save.exh || X.fresh();

  /* ================= its icon: a hand, on the way up ================= */
  const HAND = ['....................', '........33..........', '.....33.32.33.......', '.....32.32.32.......', '.....32.32.32.33....', '.....32.32.32.32....', '.....32.32.32.32....', '.....32.32.32.32....', '.33..32222222222....', '.322.32222222222....', '..32222222222222....', '...3222222222221....', '....322222222221....', '.....3222222221.....', '......22222221......', '..11..1222221..11...', '.12211.22222.11221..', '12222211111112222221', '11222222222222222211', '.111111111111111111.'];
  (function () {
    const I = MD.Icons; if (!I || !I.canvas || I.has('exhume')) return; const old = { has: I.has, canvas: I.canvas, url: I.url }, urls = {}, K = MD.SpriteKit, hex = c => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : LAV);
    const draw = (color, size) => { const c = K.cv(20, 20), g = c.getContext('2d'), tone = [null, K.mix(hex(color), '#160c18', 0.5), hex(color), K.mix(hex(color), '#fff4e0', 0.5)]; HAND.forEach((r, y) => { for (let x = 0; x < 20; x++) { const t = tone[+r[x] || 0]; if (t) { g.fillStyle = Array.isArray(t) ? 'rgb(' + t.map(Math.round).join(',') + ')' : t; g.fillRect(x, y, 1, 1); } } }); if (!size || size === 20) return c; const o = K.cv(size, size), q = o.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, size, size); return o; };
    Object.assign(I, { has: id => id === 'exhume' || old.has.call(I, id), canvas: (id, size, color) => (id === 'exhume' ? draw(color, size) : old.canvas.call(I, id, size, color)), url: (id, color, scale) => { if (id !== 'exhume') return old.url.call(I, id, color, scale); const k = color + '/' + (scale || 1); return urls[k] || (urls[k] = draw(color, 20 * (scale || 1)).toDataURL()); } });
    if (Array.isArray(MD.ICONS) && !MD.ICONS.includes('exhume')) MD.ICONS.push('exhume');
  })();

  /* ================= where to dig ================= */
  const HOLE = { id: null, name: 'The hole', short: 'Hole', icon: 'stairs', color: '#cdb8a4' };
  const deepest = p => { const n = p.id ? exh().area[p.id].ever : MD.Meta.save.maxFloorEver; return n ? 'best ' + n : 'no record'; };
  function picks() {
    const at = X.where(); return [HOLE].concat(X.openPlaces()).map(p => '<button type="button" data-exh="' + (p.id || '') + '" aria-pressed="' + (at === p.id) + '" style="--c:' + p.color + '">' + icon(p.icon, 20, p.color) + '<b>' + esc(p.short) + '</b><small>' + deepest(p) + '</small></button>').join('');
  }
  const about = () => { const p = X.PLACES[X.where()]; return p ? p.rule : 'The usual way down. It has not missed you.'; };
  /* the places are boards too. Called while they are on screen; each part repaints only when it changed */
  function dress(box) {
    const g = box.querySelector('.exh-go'), P = MD.PixelUI; if (!g || !P || !g.clientWidth) return; const k = root.innerWidth < 480 ? 1.5 : 2;
    [...g.firstChild.children].forEach((b, i) => { const on = b.getAttribute('aria-pressed') === 'true'; P.words(b.querySelector('b'), { face: k < 2 ? 'small' : 'tall', k }); P.words(b.querySelector('small'), { k }); P.frame(b, { tone: on ? 'lit' : 'dark', seed: 90 + i, k: 2 }); }); P.words(g.lastChild, { k });
  }
  const picker = () => (X.openPlaces().length ? '<div class="exh-go"><div role="group" aria-label="Where to dig next">' + picks() + '</div><p>' + esc(about()) + '</p></div>' : '');
  function redraw() { for (const n of document.querySelectorAll('.exh-go')) { const g = n.firstChild, f = document.activeElement, had = g.contains(f) ? f.dataset.exh : null; g.innerHTML = picks(); n.lastChild.textContent = about(); if (had != null) { const b = g.querySelector('[data-exh="' + had + '"]'); if (b) b.focus(); } } }
  function go(id) {
    if (!X.go(id || null)) return; const A = MD.App; if (A && A.autoIn != null && A.autoIn < 4) A.autoIn = 4;      // time to read what was picked
    if (MD.Audio) try { MD.Audio.play('equip'); } catch (e) { /* silence is fine */ }
  }
  const down = () => ({ parish: 'Out into the parish', museum: exh().area.museum.ever ? 'Back to the museum' : 'Into the museum', luggage: exh().area.luggage.ever ? 'Back to the lost luggage' : 'To the left luggage' }[X.where()] || (MD.Meta.startFloor() > 1 ? 'Down to floor ' + MD.Meta.startFloor() : 'Back down the hole'));
  const SUN = ['Was told to be home before sunrise. Was not.', 'The sun came up. It was lovely, and then it was not.', 'Stayed for the sunrise. Did not stay long.', 'Gone by morning, as promised.', 'Buried after dark, spread out by daylight.', 'Cause of death: a nice day.'];
  const sunrise = s => SUN[Math.floor(MD.rng((s.seed || 1) + (s.kills || 0) * 31)() * SUN.length)];

  /* ================= the page in the Burial tab ================= */
  function blocks(burial, k) {
    const near = X.near(); if (!near) return burial();
    if (near === 1) { const l = burial(), i = l.findIndex(b => b[0] === 'what'); l.splice(i + 1, 0, ['exh-hint', '<p class="exh-hint">' + icon('exhume', 20, LAV) + '<span>People have begun to ask where you are buried. Keep earning sigils, and somebody will come with a shovel.</span></p>']); return l; }
    const st = k.ui.burial, on = st.page === 'exhume', due = X.call(), l = on ? page(k) : burial();
    const tabs = ['exh-tabs', '<div class="seg exh-tabs" role="group" aria-label="Which way to go"><button type="button" data-act="exhPage" data-v="burial" aria-pressed="' + !on + '">Burial</button><button type="button" data-act="exhPage" data-v="exhume" aria-pressed="' + on + '">Exhumation' + (due ? '<i aria-label="needs you">!</i>' : '') + '</button></div>'];
    if (on && MD.LateUI) l.splice(1, 0, ...MD.LateUI.pointer());
    l.splice(1, 0, tabs); return l;
  }
  function page(k) {
    const { ui, head, group, modText } = k, M = MD.Meta, n = X.now(), can = X.can(), x = exh(), out = [], picksLeft = X.picks(), show = m => modText(m);
    out.push(['x-head', head('Exhumation', 'Somebody wants you back up. They have brought a crate, and a price.', n.level ? '<div class="p-sum exh-rep"><b>' + n.level + '</b><span>reputation</span></div>' : '')]);
    const opens = []; for (const id in X.PLACES) { const p = X.PLACES[id]; if (n.level < p.at && n.to >= p.at) opens.push(p.name.replace(/^The /, 'the ')); }
    const cuts = Math.min(X.EPITAPHS.length, n.to) - Math.min(X.EPITAPHS.length, n.level), gains = (cuts ? [cuts === 1 ? 'an epitaph to choose' : cuts + ' epitaphs to choose'] : []).concat(opens);
    out.push(['x-what', '<div class="bury exh"><div class="bury-g"><b>' + (n.gain ? '+' + n.gain : '0') + '</b><span>' + 'reputation if you were dug up now</span><p>' + (can.ok ? 'That makes ' + n.to + (gains.length ? ', and with it ' + esc(gains.join(' and ')) : '') + '. ' + plural(Math.max(1, Math.ceil(n.after)), 'more sigil') + ' would make it ' + (n.to + 1) + '.' : esc(can.why)) + '</p></div>' +
      (can.ok ? '' : UI().bar(n.share, 'thin')) +
      '<p class="exh-sum">' + (n.level ? '' : 'It is counted in sigils, spent or not. ') + 'You have earned <b>' + fmt(n.cycle) + '</b>' + (x.given ? ' since you were last dug up, on top of the ' + fmt(x.given) + ' you gave up before' : '') + (n.open ? ', counting the ' + fmt(n.open) + ' that the life you are in would pay' : '') + '. Reputation ' + (n.gain ? n.to + 1 : n.level + 1) + ' takes ' + fmt(X.cfg.need(n.gain ? n.to + 1 : n.level + 1)) + ' in all, and at least three burials' + (x.given ? ' since the last time' : '') + '.</p>' +
      '<div class="bury-c"><div><h5>Goes in the crate</h5><ul><li>All that a burial takes</li><li>Every sigil, spent or not</li><li>Every rite they bought</li><li>The standing they gave you</li></ul></div><div><h5>Comes out of it</h5><ul><li>Your reputation, for good</li><li>Places to dig, and your epitaphs</li><li>Disciplines, abilities, vocations</li><li>Bestiary and deeds</li></ul></div></div>' +
      '<p class="bury-s"><b>' + (n.level ? 'Your reputation: ' : 'Each level of reputation: ') + '</b>' + esc(show(X.cfg.fame(Math.max(1, n.level)))) + '.' + (n.level && n.gain ? ' Dug up now, it would be ' + esc(show(X.cfg.fame(n.to))) + '.' : '') + '</p>' +
      (ui.armed === 'exhume' ? '<div class="bury-a">' + (MD.Panels.ways ? MD.Panels.ways() : '') + '<p>The tree, the coin, the gear, ' + plural(rites(), 'rank') + ' of rites and ' + plural(n.cycle, 'sigil') + ' all go' + (n.open ? ', the ' + fmt(n.open) + ' from this life included' : '') + '. Your reputation becomes ' + n.to + '.' + dressed() + '</p><button type="button" class="btn danger" data-act="exhume">Open the lid</button><button type="button" class="btn" data-act="disarm">Let me lie</button></div>'
        : '<button type="button" class="btn primary wide" data-act="exhume"' + (can.ok ? '' : ' disabled') + '>' + (can.ok ? 'Be dug up' : 'Nobody is asking yet') + '</button>') + '</div>']);

    out.push(['x-g-places', group('Where to dig', X.openPlaces().length ? 'for the next descent' : 'other places than the hole')]);
    const at = X.where(), card = p => {
      const open = !p.id || X.open(p.id), on = open && at === p.id, a = p.id ? x.area[p.id] : null;
      return ['x-p-' + (p.id || 'hole'), '<article class="rite exh-place' + (open ? ' has' : '') + (on ? ' next' : '') + '" style="--c:' + p.color + '"><div class="deed-i">' + icon(open ? p.icon : 'lock', 40, open ? p.color : GREY) + '</div><div><h4>' + esc(p.name) + ' <span>' + (open ? deepest(p) : 'at reputation ' + p.at) + '</span>' + (on || !open ? '<em class="abil-in">' + (on ? 'Next' : 'Not yet') + '</em>' : '') + '</h4>' + (p.id ? '<p>' + esc(p.rule) + '</p><p class="deed-m">' + esc(p.why) + (p.id === 'museum' && open ? ' Each boss pays once a life, one sigil for every ten floors' + (a.paid.length ? ', and ' + a.paid.length + (a.paid.length === 1 ? ' has' : ' have') : '') + (a.paid.length ? ' paid so far.' : '.') : p.id === 'luggage' && open && a.paid.length ? ' Handed over so far this life: ' + a.paid.length + '.' : '') + '</p>' : '<p>All the marrow, and the only depth that counts for a burial.</p>') + '</div>' +
        (!open || on ? '' : '<button type="button" class="btn small" data-act="exhPlace" data-v="' + (p.id || '') + '">Go there</button>') + '</article>'];
    };
    if (X.openPlaces().length) out.push(card(HOLE)); for (const id in X.PLACES) out.push(card(X.PLACES[id]));

    const taken = x.carved.length, left = X.EPITAPHS.length - taken;
    out.push(['x-g-epi', group('Epitaphs', picksLeft ? picksLeft + ' to choose, kept forever' : left ? 'one for each level' : 'the stone is full')]);
    for (const e of X.EPITAPHS.filter(e => x.carved.includes(e.id)).concat(X.EPITAPHS.filter(e => !x.carved.includes(e.id)))) {
      const has = x.carved.includes(e.id); let more = '';
      if (has && e.id === 'jobs') { const l = X.jobList(), j = X.jobs(); more = l.length ? '<div class="exh-jobs" role="group" aria-label="Your second job">' + [null].concat(l).map(v => { const on = v ? !!j && j.id === v.id : !j; return '<button type="button" data-act="exhJob" data-id="' + (v ? esc(v.id) : '') + '" aria-pressed="' + on + '">' + (v ? icon(v.icon, 20, on ? '#63d3b4' : '#b39d93') : '') + '<span>' + (v ? esc(v.name) + '<small>' + esc(show(X.jobMods(v))) + '</small>' : 'None') + '</span></button>'; }).join('') + '</div>' : '<p>You know only the one trade so far.</p>'; }
      out.push(['x-e-' + e.id, '<article class="rite exh-epi' + (has ? ' has' : '') + '"><div class="deed-i">' + icon(e.icon, 40, has ? LAV : GREY) + '</div><div><h4>' + esc(e.name) + (has || picksLeft && e.needs && !x.carved.includes(e.needs) ? '<em class="abil-in">' + (has ? 'Carved' : 'After the hurry') + '</em>' : '') + '</h4><p>' + esc(e.desc) + '</p>' + more + '</div>' + (has || picksLeft && e.needs && !x.carved.includes(e.needs) ? '' : picksLeft ? '<button type="button" class="btn small" data-act="exhCarve" data-id="' + e.id + '" aria-label="Carve ' + esc(e.name) + '">Carve</button>' : '') + '</article>']);
    }
    void M; return out;
  }
  /* clothes for the last door are worth a word before the lid opens */
  const dressed = () => { const n = MD.Meta.lastDoor() < 0 ? 0 : MD.Endgame.dressed(); return n ? ' You are ' + (['', 'one seventh ', 'two sevenths ', 'three sevenths ', 'four sevenths ', 'five sevenths ', 'six sevenths '][n] || '') + 'dressed for the last door. That goes in the crate too.' : ''; };
  const rites = () => Object.values(MD.Meta.save.rites || {}).reduce((s, n) => s + n, 0);
  function acts(k) {
    return {
      exhPage: d => { k.ui.burial.page = d.v; k.ui.armed = null; const n = document.querySelector('.pnl-burial'); if (n) n.scrollTop = 0; }, exhPlace: d => { go(d.v); }, exhJob: d => { if (X.setJob(d.id)) k.sfx('equip'); }, exhCarve: d => { if (X.carve(d.id)) { k.sfx('buy'); counts(X.epitaph[d.id]); } },
      exhume: () => {
        if (k.ui.armed !== 'exhume') { k.ui.way = ''; return k.arm('exhume'); } k.ui.armed = null; if (MD.Panels.way) MD.Panels.way(); const n = MD.Meta.exhume(); if (!n) return; k.forget(); k.sfx('bury'); if (MD.App && MD.App.afterReset) MD.App.afterReset('exhume', () => { fresh = MD.run; });
        const p = Object.values(X.PLACES).filter(q => q.at > n.level && q.at <= n.to), pick = X.picks() > 0;
        for (const q of p) toast({ icon: q.icon, color: q.color, time: 9000, keep: true, title: q.name + ' is open', text: 'Choose where to dig on the tombstone, or here.' });
        // last, so that it is the one left where only one fits
        toast({ icon: 'exhume', color: LAV, time: 9000, keep: true, full: true, title: pick ? 'Choose an epitaph' : 'Reputation ' + n.to, text: pick ? 'Reputation ' + n.to + '. There is room on your stone.' : 'People are talking.' });
        if (pick) setTimeout(() => { const pn = document.querySelector('.pnl-burial'), b = pn && pn.querySelector('[data-act=exhCarve]'); if (b) pn.scrollTop += b.closest('article').previousElementSibling.getBoundingClientRect().top - pn.getBoundingClientRect().top; }, 60);
      }
    };
  }
  /* a descent keeps the law it began with. The one that starts by itself after being dug up is begun again, so that the choice is not wasted on it */
  let fresh = null;
  function counts(e) {
    const r = MD.run, again = r && r === fresh && !r.ended; if (again) { r.leave(); MD.App.descend(); fresh = MD.run; }
    if (r) toast({ icon: e.icon, color: LAV, time: 5000, full: true, title: e.name, text: again ? 'You start down again, so that it counts.' : 'Counts from the next descent.' });
  }
  const toast = o => { if (MD.App && MD.App.toast) MD.App.toast(o); };

  /* ================= in the corner of a descent ================= */
  let chip = null, sky = null, drawn = '', flash = 0, had = 0;
  function clock(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  /* under the boss's bar where the two would meet. Its usual place is in the stylesheet */
  function dodge(view) {
    chip.style.top = ''; const q = view.querySelector('.h-boss'); if (!q || !q.getClientRects().length) return;
    const v = view.getBoundingClientRect(), b = q.getBoundingClientRect(); if (b.left - v.left < chip.offsetLeft + chip.offsetWidth + 8 && b.bottom - v.top > chip.offsetTop) chip.style.top = Math.round(b.bottom - v.top + 8) + 'px';
  }
  function tick() {
    if (document.hidden) return; const view = document.getElementById('view'), r = MD.run, e = r && !r.ended && !(MD.App && MD.App.entering) && r.place && r.state !== 'draft' && r.state !== 'event' && r.exh; if (!view) return;
    if (!chip) { chip = document.createElement('div'); chip.id = 'exh-chip'; chip.hidden = true; view.append(chip); sky = document.createElement('div'); sky.id = 'exh-sky'; view.insertBefore(sky, document.getElementById('hud')); }
    sky.className = r && !r.ended && r.exh && r.exh.dawn > 0 ? 'day' : '';
    if (!e) { if (!chip.hidden) { chip.hidden = true; drawn = ''; } return; }
    let h = '', cls = e.place;
    if (e.place === 'parish') {
      const up = !(e.night > 0), low = e.night < 30; cls += up ? ' day' : low ? ' low' : ''; if (e.night > had + 0.6 && had) flash = 3; had = e.night;
      h = icon(up ? 'sun' : 'moon', 20, up ? '#ffb45a' : low ? '#ff9a7a' : '#9db8ff') + '<div><b>' + (up ? 'Sunrise' : clock(e.night)) + '</b><small>' + (up ? 'you are on fire' : 'until sunrise') + '</small>' + (up ? '' : '<span class="exh-bar"><i style="transform:scaleX(' + Math.min(1, e.night / X.cfg.nightMax).toFixed(2) + ')"></i></span>') + '</div>';
    } else if (e.place === 'luggage') {
      const n = Math.max(0, e.owed || 0), max = X.cfg.owed, here = r.enemies.some(q => q.owner && q.active && !q.dead); if (n !== had) { if (n > had) flash = 4; had = n; } if (here) cls += ' here';
      h = icon('chestbox', 20, here ? '#ff9a7a' : '#d9b25f') + '<div><b>' + (here ? 'He is here' : n ? n + ' of ' + max : 'No callers') + '</b><small>' + (here ? 'about his things' : n > 1 ? 'owners on their way' : n ? 'owner on his way' : 'nobody has missed it yet') + '</small><span class="exh-pips">' + Array.from({ length: max }, (_, i) => '<i class="' + (i < n ? 'on' : '') + '"></i>').join('') + '</span></div>';
    } else if (e.place === 'museum') {
      const ids = Object.values(D.enemies).filter(q => q.biome === X.PLACES.museum.biome), n = e.pieces.length; if (n !== had) { if (n > had) flash = 4; had = n; }
      h = icon('mask', 20, '#e6c06a') + '<div><b>' + n + ' of ' + e.of + '</b><small>' + (e.held ? '+' + e.held + '% damage' : 'nothing collected yet') + '</small><span class="exh-pips">' + ids.map(q => '<i class="' + (e.pieces.includes(q.id) ? 'on' : '') + (q.boss ? ' boss' : '') + '"></i>').join('') + '</span></div>';
    }
    if (flash > 0) { flash--; cls += ' got'; } const key = cls + h; if (key === drawn) return dodge(view); drawn = key; chip.className = cls; chip.innerHTML = h; chip.hidden = false;
    chip.setAttribute('aria-label', { parish: 'Time until sunrise', museum: 'Your collection', luggage: 'Owners on their way' }[e.place]); dodge(view);
  }

  /* ================= wiring ================= */
  MD.ExhumeUI = { blocks, acts, picker, dress, down, sunrise };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-exh]'); if (b) go(b.dataset.exh); });
  /* the tree covers the tombstone, so its own Run again gets the same question. Built once, empty until there is something to ask */
  function again() {
    const g = document.getElementById('again-go'); if (!g) return; let n = g.parentNode.querySelector('.exh-go'); const want = X.openPlaces().length > 0;
    if (want && !n) { const t = document.createElement('div'); t.innerHTML = picker(); n = t.firstChild; g.parentNode.insertBefore(n, g); } else if (!want && n) n.remove();
  }
  MD.bus.on('change', d => { const w = d && d.what; if (/^(place|exhume|import|wipe|load)$/.test(w || '')) { again(); redraw(); } if (w === 'exhume' && MD.App && MD.App.tab === 'tree' && MD.TreeView) MD.TreeView.refresh(); });
  MD.bus.on('descend', d => {
    again(); had = 0; const r = d && d.run, p = r && X.PLACES[r.place]; if (!p || exh().area[p.id].ever) return;
    toast({ icon: p.icon, color: p.color, time: 10000, full: true, title: p.name, text: p.rule });
  });
  MD.bus.on('finish', () => again());
  MD.bus.on('sunrise', () => toast({ icon: 'sun', color: '#ffb45a', time: 6000, title: 'The sun is up', text: 'You were not dressed for it.' }));
  MD.bus.on('exhibit', d => { if (d.set) toast({ icon: 'mask', color: '#e6c06a', time: 5000, full: true, title: 'A full set', text: 'It fetches a price in marrow. Start another.' }); });
  setInterval(tick, 250);
})(typeof window !== 'undefined' ? window : globalThis);
