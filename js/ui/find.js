/* Marrowdeep, something is found: he stands still for a moment and the piece is held up to the light. It rises out of the ground where it fell, turns, settles, says what it is and drops into the purse.
   js/ui/hud.js asks take() for every find and shows its old banner when the answer is no; it calls step() before anything else of a frame. Nothing is pressed for it and nothing of the descent
   changes: the clock of the dungeon is held (MD.App.hold), and the moment is over the instant that ends, whoever ended it. Styles in css/find.css.
   MD.FindView = { up, take(item, o) -> will it be seen to here?, step(run, dt, still), took(item) -> 0 not yet, 1 up there, 2 put away, mode(), MODES, SHOW }
   o: { x, y: where it fell (map), wait: seconds until a boss has fallen over, claimed: somebody at the Luggage Office wants it back, from: who left it, plain: () => the banner } */
(function (root) {
  'use strict';
  const MD = root.MD = root.MD || {}, doc = root.document, V = MD.FindView = { up: false, take: () => false, step() {}, took: () => 0 }; if (!doc) return;
  const TAU = Math.PI * 2, INK = '#0e080b', clamp = MD.clamp, UI = () => MD.UI, prefs = () => (MD.Meta && MD.Meta.save && MD.Meta.save.prefs) || {};
  const still = () => !!prefs().reducedMotion || !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches);

  /* by rarity. hold: seconds he stands, rise: until the piece hangs still, turns: how often it turns on the way, rays, reach: how far they go in art pixels, sparks, veil: how dark it gets, beam: half its width, jolt: art pixels */
  const SHOW = V.SHOW = [
    { hold: 1, rise: 0.28, turns: 0, rays: 0, reach: 25, sparks: 7, veil: 0.24, beam: 2, jolt: 0 }, { hold: 1.35, rise: 0.36, turns: 1, rays: 7, reach: 40, sparks: 14, veil: 0.36, beam: 4, jolt: 0 },
    { hold: 1.75, rise: 0.42, turns: 1, rays: 9, reach: 54, sparks: 24, veil: 0.48, beam: 6, jolt: 1 }, { hold: 2.2, rise: 0.52, turns: 2, rays: 10, reach: 66, sparks: 38, veil: 0.6, beam: 8, jolt: 2 },
    { hold: 2.6, rise: 0.62, turns: 3, rays: 12, reach: 78, sparks: 56, veil: 0.68, beam: 11, jolt: 3 }];
  const FLY = 0.42, STEP = 1 / 16, FULL = 40, SOON = 12, FEW = 3;      // FLY: the way into the purse, while he walks on already. STEP: seconds between two pictures of it. FULL, SOON: see wanted()

  /* ---------- does he stand still for this one? ---------- */
  const MODES = V.MODES = [['all', 'Every one'], ['rare', 'Rare and up'], ['never', 'Never']], mode = V.mode = () => { const m = prefs().findStop; return MODES.some(q => q[0] === m) ? m : 'all'; };
  /* what it would be to him: the arrow it will have in the sack */
  const arrow = it => { try { return MD.Meta.arrow(it); } catch (e) { return ''; } };
  /* the salvage rule he has set will grind it as soon as the descent is over (js/meta.js, finishRun) */
  const doomed = (it, up) => { const p = prefs(); return p.autoSalvage >= 0 && it.rarity <= p.autoSalvage && !it.locked && !(up && p.keepUseful !== false) && !(up === 'up' && p.autoEquip); };
  /* Every find has its moment while they are as rare as they should be. When the last one was less than FULL seconds ago only what is news gets another: something better than what he wears, a higher rarity
     than the last, a Relic. Within SOON seconds nothing does but a Mythic. The rest have the banner and he walks on, so that a good stretch late in the game is not one stop after another */
  let lastAt = -1e9, lastRare = 0;
  function wanted(it, up) {
    const m = mode(), r = it.rarity | 0, ago = (performance.now() - lastAt) / 1000; if (m === 'never' || m === 'rare' && r < 2 || doomed(it, up)) return false;
    return ago >= FULL || r > 3 || ago >= SOON && (r > 2 || up === 'up' || r > lastRare);
  }
  /* a page over the dungeon: nobody would see it. A box or a list on top of it: no place for it */
  const $ = s => doc.querySelector(s);
  function hiddenView() { const v = $('#view').getBoundingClientRect(), s = $('#side').getBoundingClientRect(); return v.width < 2 || v.height < 2 || s.width > 0 && s.left <= v.left + 1 && s.top <= v.top + 1 && s.right >= v.right - 1 && s.bottom >= v.bottom - 1; }
  const taken = () => { const m = $('#modal'), l = $('#hud .h-list'); return !!(m && !m.hidden || l && !l.hidden || MD.Cutscene && MD.Cutscene.playing || size.w < 240 || size.h < 190 || MD.App.tab && size.h < 420); };      // the last: a page has half of a small screen, and what is left is too low for piece and plaque
  const asked = run => !!(run.encounter || MD.DraftUI && MD.DraftUI.up || run.draft && run.draft._seen);

  /* ---------- the one line under the name ---------- */
  const HELD = { lock: 'Better, but your worn item is locked.', kind: 'Better, but a different weapon type.', door: 'Better, but weaker against the last door.' };
  function line(it, o, up) {
    if (o.claimed) return ''; if (o.from) return o.from + '.';
    const F = MD.Finds, run = MD.run, same = q => q !== it && (it.unique ? q.unique === it.unique : it.set && q.set === it.set && q.slot === it.slot); if (F && F.has && (it.unique ? !F.has('unique', it.unique) : it.set && !F.has('set', it.set, it.slot)) && !(run && run.loot.items.some(same))) return 'New in the book of finds.';
    if (up === 'up') return MD.Items.equipSlots(it).some(s => !MD.Meta.equipped(s)) ? 'You wear nothing in this slot.' : 'Better than what you wear.';
    if (up === 'held') { let h = null; try { h = MD.Meta.compare(it).held; } catch (e) { /* no word on it then */ } return h && HELD[h.why] || 'Better, but never equipped automatically.'; }
    return up === 'later' ? 'Better at the same upgrade level.' : '';
  }
  const PART = { helm: 'headwear', chest: 'armour', gloves: 'gloves', boots: 'boots', belt: 'belt', amulet: 'amulet', ring: 'ring', offhand: 'off hand' };
  const what = it => { const b = MD.Items.baseName(it) || '', n = UI().itemName(it), same = b.toLowerCase() === n.toLowerCase(); return MD.RARITIES[it.rarity].name + ' ' + (same ? PART[it.slot] || it.type || 'thing' : b.toLowerCase()); };      // a Plain one is only called what it is: then say what sort of thing

  /* ---------- who comes when ---------- */
  const seen = new WeakMap(), size = { w: 0, h: 0 }; let N = null, now = null, queue = [];
  V.took = it => seen.get(it) || 0;
  V.take = function (it, o) {
    const run = MD.run; if (!run || run.ended || !it || !MD.RARITIES[it.rarity] || doc.hidden || !build()) return false;
    const up = arrow(it), e = { it, r: it.rarity | 0, x: o.x, y: o.y, plain: o.plain, age: 0, said: '' };
    if (now && now.phase !== 'fly') { if (mode() === 'never' || doomed(it, up)) return false; e.said = line(it, o, up); return join(e); }      // out of the same box: one moment for all of it
    if (!wanted(it, up)) return false; e.said = line(it, o, up);
    if (hiddenView()) { lastAt = performance.now(); lastRare = e.r; tell(e); return true; }
    if (asked(run)) { queue.push(e); return true; }      // a stranger is still talking
    return !taken() && begin([e], o.wait || 0);
  };
  /* no moment for it after all: a word in passing, where he can see it */
  const tell = e => { if (hiddenView()) MD.App.toast({ icon: e.it.icon || 'helm', color: MD.RARITIES[e.r].color, title: UI().itemName(e.it), text: what(e.it) + '. ' + e.said, time: 4200 }); else e.plain(); };
  function begin(list, wait) {
    if (!MD.App.hold(wait + SHOW[list[0].r].hold)) return false; if (now) stop();
    now = { run: MD.run, list, wait, t: -wait, phase: 'wait' }; V.up = true; if (MD.DraftUI) MD.DraftUI.wait = Math.max(MD.DraftUI.wait, 0.4); order(); return true;      // the cards come after it, as they do after the fall of a boss
  }
  /* the best of them goes up, the others lie beside its name */
  function order() { now.list.sort((a, b) => b.r - a.r); const n = now.list.length - 1; now.r = now.list[0].r; now.S = SHOW[now.r]; now.hold = now.S.hold + Math.min(n, FEW) * 0.2; }
  function join(e) { now.list.push(e); order(); MD.App.hold(now.hold - now.t); return true; }

  V.step = function (run, dt, stopped) {
    if (now && (run !== now.run || !run || run.ended || doc.hidden || run.draft && now.phase === 'fly' || hiddenView() || taken())) {
      const on = run === now.run && run && !run.ended && !doc.hidden, l = now.list, phase = now.phase; if (phase === 'show') MD.App.skipWalk(); stop(); if (on && phase === 'wait') l.forEach(tell);      // it never got up there: say so in passing
    }
    if (!run || run.ended) { queue.length = 0; return; }
    if (stopped || !N) return;
    if (!now && queue.length) {      // what a stranger gave him, once the stranger has gone and the sign of the floor has been read. Not eight seconds later
      const e = queue[0]; if (asked(run)) return; const sign = $('#hud .h-banner'); if (hiddenView() || taken() || (e.age += dt) > 8) { queue.splice(0).forEach(tell); return; }
      if (sign && !sign.hidden && /hung|bolt/.test(sign.className) || MD.App.holding > 0) return; if (!begin(queue.splice(0), 0)) return void e.plain();
    }
    if (!now) return; now.t += dt * MD.App.hurry(); const idle = !(MD.App.holding > 0);
    if (now.phase === 'wait') { if (now.t < 0 && !idle) return; now.t = 0; if (idle && !MD.App.hold(now.hold)) return stop(); open(); }      // the fall of the boss was skipped: that is no answer to this
    else if (now.phase === 'show' && (now.t >= now.hold || idle)) fly();
    else if (now.phase === 'fly' && now.t >= now.end) return stop();
    draw();
  };
  function stop() {
    if (!now) return; for (const e of now.list) seen.set(e.it, 2); now = null; V.up = false; N.box.hidden = true; N.box.classList.remove('off'); $('#hud').classList.remove('finding');
  }
  MD.bus.on('death', () => { queue.length = 0; stop(); }); MD.bus.on('left', () => { queue.length = 0; stop(); });      // the tombstone lists what he had on him
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) { queue.length = 0; stop(); } });

  /* ---------- a press, or Enter, Space and Escape: on with it, and that is all it means ---------- */
  let ate = false;
  const skip = () => { if (now && now.phase === 'show' && now.t > 0.12) { MD.App.skipWalk(); fly(); } };      // not with the press that was meant for somebody a moment ago
  function build() {
    const host = $('#hud'); if (!host || !MD.App) return false; if (N && N.box.parentNode === host) return true; const el = (cls, parent, tag) => { const n = doc.createElement(tag || 'div'); n.className = cls; if (parent) parent.append(n); return n; };
    const box = el('find'); box.hidden = true; const veil = el('fd-veil', box), light = el('fd-light', box, 'canvas'), card = el('fd-card', box); box.setAttribute('aria-hidden', 'true');
    N = { box, veil, light, card, name: el('fd-name', card, 'b'), what: el('fd-what', card, 'span'), line: el('fd-line', card, 'span'), also: el('fd-also', card), rare: el('fd-rare', card, 'i'), say: el('vh') }; N.say.setAttribute('role', 'status');
    host.insertBefore(box, host.querySelector('.h-list')); host.append(N.say); size.w = host.clientWidth; size.h = host.clientHeight; new ResizeObserver(() => { size.w = host.clientWidth; size.h = host.clientHeight; if (now && now.phase !== 'wait') { place(); draw(true); } }).observe(host);
    box.addEventListener('pointerdown', e => { e.stopPropagation(); ate = true; if (MD.App.paused) MD.App.togglePause(); else skip(); }); return true;
  }
  root.addEventListener('pointerdown', () => { ate = false; }, true); root.addEventListener('pointerup', () => { if (ate) setTimeout(() => { ate = false; }, 350); }, true);
  root.addEventListener('click', e => { if (ate) { ate = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);      // the picture has gone by then, and somebody may be standing under the finger
  root.addEventListener('keydown', e => {
    if (!now || now.phase !== 'show' || MD.App.paused || e.ctrlKey || e.metaKey || e.altKey || !/^(Enter| |Escape)$/.test(e.key)) return; const t = e.target;
    if (t !== doc.body && !(t.closest && t.closest('#view')) || e.key === 'Escape' && MD.App.tab) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) skip();
  }, true);

  /* ---------- the board, and where everything goes ---------- */
  function open() {
    const e = now.list[0], it = e.it, c = MD.RARITIES[now.r].color, more = now.list.slice(1), calm = still(); now.phase = 'show'; now.t = 0; now.calm = calm; lastAt = performance.now(); lastRare = now.r; for (const q of now.list) seen.set(q.it, 1);
    N.name.textContent = UI().itemName(it); N.what.textContent = what(it); N.rare.innerHTML = UI().pips(now.r); N.line.textContent = e.said; N.line.hidden = !e.said; N.also.hidden = !more.length;
    N.also.innerHTML = more.slice(0, FEW).map(q => '<i class="px" style="--c:' + MD.RARITIES[q.r].color + '"><img alt="" src="' + UI().itemUrl(q.it) + '">' + UI().pips(q.r) + '</i>').join('') + (more.length > FEW ? '<u class="rest">and ' + (more.length - FEW) + ' more</u>' : more.length > 1 ? '<u>and these</u>' : '<u>and this</u>');
    N.say.textContent = 'Found: ' + UI().itemName(it) + '. ' + what(it) + '. ' + e.said + (more.length ? ' Also ' + more.map(q => UI().itemName(q.it) + ', ' + what(q.it).toLowerCase()).join('; ') + '.' : '');
    N.box.style.setProperty('--c', c); N.box.style.setProperty('--veil', now.S.veil); N.box.className = 'find r' + now.r + (calm ? ' calm' : ''); N.box.hidden = false; $('#hud').classList.add('finding'); now.pic = cut(it, now.r); now.hue = hues(c); now.spots = scatter(now.S, now.r); place();
    const me = now; if (now.r > 2 && MD.Audio) setTimeout(() => { if (now === me && me.phase === 'show' && !MD.App.paused) MD.Audio.play('find', me.r); }, calm ? 0 : now.S.rise * 1000 / MD.App.hurry());
  }
  /* between the boards: whatever of the HUD stands over or under the middle keeps its place. The piece above its name, or beside it where the view is low */
  const BOARDS = '.h-depth,.h-ctl,.h-boss,.h-map,.h-purse,.h-abil,.h-fx,.h-flask,.h-boons,.h-bars';
  function place() {      // full: how large the board gets, no wider than its longest line
    const u = MD.Skin.unit(), d = root.devicePixelRatio || 1, v = N.box.getBoundingClientRect(), S = N.card.style; S.left = S.top = '0px'; S.maxWidth = ''; N.box.classList.remove('tight');
    const low = size.h < 400, room = Math.min(size.w - 16, u * 230), words = () => Math.max(0, ...[N.name, N.what, N.line, N.also].filter(n => !n.hidden).map(n => { const r = doc.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().width; })), full = want => { S.width = ''; S.maxWidth = Math.floor(want) + 'px'; const w = Math.ceil(words() + parseFloat(getComputedStyle(N.card).paddingLeft) * 2) + 2; if (w < N.card.offsetWidth) S.width = w + 'px'; return [N.card.offsetWidth, N.card.offsetHeight]; }; let [w, h] = full(low ? Math.min(room, size.w * 0.52) : room);
    const between = (l, r) => { let a = 6, b = size.h - 6; for (const n of $('#hud').querySelectorAll(BOARDS)) { const q = n.getBoundingClientRect(); if (!q.width || q.right <= v.left + l || q.left >= v.left + r) continue; const t = q.top - v.top, m = q.bottom - v.top; if ((t + m) / 2 < size.h / 2) a = Math.max(a, m + 6); else b = Math.min(b, t - 6); } return [a, b]; };
    const BIG = [0.84, 0.92, 1, 1.08, 1.18][now.r], fit = px => Math.max(1, Math.floor(px * d / 32)) / d, mid = size.w / 2; let k, x, y, cx, cy;
    let [a, b] = between(mid - w / 2, mid + w / 2), high = b - a - h - 14; const flat = high < 90 && size.w > size.h;
    if (high < 90 && !flat) { N.box.classList.add('tight'); [w, h] = full(room); [a, b] = between(mid - w / 2, mid + w / 2); high = b - a - h - 14; }      // a long name in large letters on a narrow view: smaller letters, before the piece has to go beside it
    if (!flat) { k = fit(Math.min(high * 0.94, size.w * 0.44, size.h * 0.27 * BIG)); const s = 32 * k, top = a + (b - a - s - 14 - h) * 0.46; cx = mid; cy = top + s / 2; x = mid - w / 2; y = top + s + 14; }
    else {
      const s0 = Math.min(128 * BIG, size.w * 0.3); [a, b] = between(mid - (w + s0) / 2, mid + (w + s0) / 2); k = fit(Math.min((b - a) * 0.86, s0)); const s = 32 * k; if (w + s + 26 > size.w) [w, h] = full(size.w - s - 26);
      x = (size.w + s + 12 - w) / 2; cx = x - 12 - s / 2; cy = (a + b) / 2; y = cy - h / 2; if (b - a < h) y = Math.max(4, Math.min(y, size.h - h - 4));
    }
    S.left = Math.round(x) + 'px'; S.top = Math.round(y) + 'px'; MD.PixelUI.frame(N.card, { tone: 'plaque', rim: MD.RARITIES[now.r].color, glow: Math.min(3, now.r), seed: 90 + now.r, k: u });
    const c = N.light; c.width = Math.ceil(size.w / k); c.height = Math.ceil(size.h / k); c.style.width = c.width * k + 'px'; c.style.height = c.height * k + 'px'; N.box.style.setProperty('--k', k + 'px');
    // where it lay. Without a picture of the dungeon to ask: at his feet
    const R = MD.Renderer, e = now.list[0], p = e.x != null && R && R.project ? R.project(e.x, e.y, 0.25) : null, on = p && p.visible, G = now.G = { k, w: c.width, h: c.height, x: Math.round(cx / k), y: Math.round(cy / k) };
    G.x0 = clamp(Math.round((on ? p.x : cx) / k), 14, G.w - 14); G.y0 = clamp(Math.round((on ? p.y : size.h * 0.86) / k), G.y + 12, G.h - 6); now.drawn = null;
  }
  /* it lets go: the board folds, the piece drops into the purse, and he is walking already */
  function fly() {
    for (const e of now.list) seen.set(e.it, 2); now.phase = 'fly'; now.t = 0; if (MD.App.holding > 0) MD.App.skipWalk(); now.end = now.calm ? 0.12 : FLY; N.box.classList.add('off'); const v = N.box.getBoundingClientRect(), t = ['.h-finds', '.h-purse'].map(s => $('#hud ' + s)).find(n => n && n.getClientRects().length), q = t && t.getBoundingClientRect(), k = now.G.k;
    now.to = q ? [Math.round((q.left + Math.min(q.width, 28) / 2 - v.left) / k), Math.round((q.top + q.height / 2 - v.top) / k)] : [now.G.w - 10, 10]; now.purse = t; if (MD.Audio) MD.Audio.play('equip');
  }

  /* ---------- what is painted ---------- */
  const mix = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * f)), hues = c => { const q = MD.SpriteKit.hex(c); return [mix(q, [30, 12, 20], 0.5), q, mix(q, [255, 246, 226], 0.55), [255, 250, 238]]; };
  /* the piece with an outline of its own: dark, and round that the colour of its rarity. white: only its shape, for the shine */
  function cut(it, r) {
    const K = MD.SpriteKit, s = MD.Icons.itemSprite(it), n = s.w, m = n + 6, c = K.cv(m, m), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(K.flat(s), 3, 3); const im = g.getImageData(0, 0, m, m), D = im.data, on = new Uint8Array(m * m), hue = K.hex(MD.RARITIES[r].color), ink = K.hex(INK);
    for (let i = 0; i < on.length; i++) on[i] = D[i * 4 + 3] > 90 ? 1 : 0; const ring = (from, col, val) => { const put = []; for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const i = y * m + x; if (on[i]) continue; if (x && on[i - 1] >= from || x < m - 1 && on[i + 1] >= from || y && on[i - m] >= from || y < m - 1 && on[i + m] >= from) put.push(i); } for (const i of put) { on[i] = val; D[i * 4] = col[0]; D[i * 4 + 1] = col[1]; D[i * 4 + 2] = col[2]; D[i * 4 + 3] = 255; } };
    const solid = on.slice(); ring(1, ink, 2); if (r) ring(2, hue, 3); g.putImageData(im, 0, 0); return { c, m, solid };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  /* every spark knows where it goes from the start, so a picture that comes late is only a picture that comes late */
  function scatter(S, r) {
    const R = Math.random, l = []; for (let i = 0; i < S.sparks; i++) { const a = R() * TAU, v = (26 + R() * 34) * (0.8 + r * 0.16); l.push({ a: Math.cos(a) * v, b: Math.sin(a) * v - 14, life: 0.35 + R() * (0.3 + r * 0.1), s: R() < 0.25 + r * 0.05 ? 2 : 1, h: R() < 0.35 ? 3 : R() < 0.5 ? 2 : 1 }); }
    const m = []; for (let i = 0; i < [0, 5, 10, 18, 28][r]; i++) m.push({ x: (R() - 0.5) * S.reach * 1.5, p: R(), v: 0.55 + R() * 0.7, h: R() < 0.4 ? 2 : 1, s: r > 2 && R() < 0.3 ? 2 : 1 }); return { l, m };
  }
  const ease = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  function draw(must) {
    const G = now.G, S = now.S, r = now.r, calm = now.calm, off = now.phase === 'fly', t = calm ? 9 : now.t, tick = calm ? now.phase : now.phase + Math.floor(t / (off ? STEP / 2 : STEP)); if (!must && now.drawn === tick) return; now.drawn = tick;
    const c = N.light, g = c.getContext('2d'), age = calm ? 1.2 : t - S.rise, land = off || age >= 0, B = new Lights(G.w, G.h, now.hue); g.clearRect(0, 0, G.w, G.h); if (off && calm) return;
    const q = Math.floor(t / STEP) * STEP, u = off ? clamp(t / FLY, 0, 1) : 0;
    let x = G.x, y = G.y, turn = 1, zoom = 1;
    if (off) { const e = u * u; x += (now.to[0] - G.x) * (0.15 * u + 0.85 * e); y += (now.to[1] - G.y) * e - Math.sin(u * Math.PI) * 7; zoom = u < 0.3 ? 0.8 : u < 0.65 ? 0.55 : 0.34; }
    else if (!land) { const k = t / S.rise, e = ease(k), over = Math.sin(clamp((k - 0.62) / 0.38, 0, 1) * Math.PI) * 3; x = G.x0 + (G.x - G.x0) * e; y = G.y0 + (G.y - G.y0) * e - over; turn = Math.cos((1 - e) * S.turns * TAU); }
    else if (!calm) y += [1, 0, 0, -1, -1, 0][Math.floor(age * 5) % 6] * (age < 0.14 || r ? 1 : 0);
    // the ground gives light where it lay
    const beam = land ? S.beam * (1 - age / 0.24) : S.beam * Math.min(1, 0.4 + t * 5); if (!off && beam > 0.6) B.beam(land ? G.x : x, land ? G.y : G.y0, Math.round(beam), 0.95);
    // rays: they shoot out as it settles, and turn a notch at a time
    const open = off ? 1 - u * 2.2 : calm ? 1 : clamp(age / 0.16, 0, 1); if (land && open > 0) { const a = Math.floor(q * 7) / 7 * 0.3; if (r > 2) B.rays(G.x, G.y, S.rays - 3, S.reach * 0.8 * open, -a * 1.6 + 0.3, 0.3, 0.75); B.rays(G.x, G.y, S.rays, S.reach * open, a, r > 2 ? 0.42 : 0.38, 1); }
    if (!off && !calm) {
      if (r > 1 && age > 0 && age < 0.5) B.ring(G.x, G.y, 14 + age * (90 + r * 26), 2 + r * 0.6, 1 - age / 0.5); if (r > 3 && age > 0.16 && age < 0.8) B.ring(G.x, G.y, 10 + (age - 0.16) * 150, 2.5, 1 - (age - 0.16) / 0.64);
      if (r > 3 && !land) for (let i = 0; i < 22; i++) { const s = (t * 1.6 + i / 22) % 1, a = i * 2.4 + s * 2, d = (1 - s) * 34; B.dot(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 1, i % 3 ? 2 : 3); }      // a Mythic draws in what light there is on the way
      for (const p of now.spots.l) { const s = age / p.life; if (s <= 0 || s >= 1) continue; B.dot(G.x + p.a * age * (1.5 - s * 0.5), G.y + p.b * age + 62 * age * age, s > 0.6 ? 1 : p.s, s > 0.7 ? Math.min(1, p.h) : p.h); }
      if (land) for (const p of now.spots.m) { const s = (age * p.v + p.p) % 1; if (age * p.v + p.p < 1 && p.p > 0.5) continue; B.dot(G.x + p.x + Math.sin(s * 5 + p.p * 9) * 2, G.y + 22 - s * (34 + r * 9), s > 0.75 ? 1 : p.s, s > 0.8 ? 0 : p.h); }
    }
    if (r > 2 && land && !off) for (let i = 0; i < (r > 3 ? 6 : 4); i++) { const n = r > 3 ? 6 : 4, a = i / n * TAU + (r > 3 && !calm ? Math.floor(q * 10) / 10 * 0.9 : 0.6), tw = calm ? 2 : 1 + Math.floor(q * 6 + i * 1.7) % 3; B.star(G.x + Math.cos(a) * (r > 3 ? 29 : 24), G.y + Math.sin(a) * (r > 3 ? 24 : 21), tw); }
    if (off) for (let i = 1; i < 5 + r * 2; i++) { const s = u - i * 0.045; if (s < 0) continue; const e = s * s; B.dot(G.x + (now.to[0] - G.x) * (0.15 * s + 0.85 * e) + (i * 7 % 5) - 2, G.y + (now.to[1] - G.y) * e - Math.sin(s * Math.PI) * 7 + (i * 5 % 5) - 2, i < 4 ? 2 : 1, i < 4 ? 2 : 1); }
    g.putImageData(B.im, 0, 0); piece(g, Math.round(x), Math.round(y), turn, zoom); if (!off && land && !calm) shine(g, Math.round(x), Math.round(y), age);
    if (!off && r > 2 && !calm && age >= 0 && age < STEP) { g.fillStyle = '#fff6e2'; g.globalCompositeOperation = 'source-atop'; g.fillRect(0, 0, G.w, G.h); g.globalCompositeOperation = 'source-over'; piece(g, Math.round(x), Math.round(y), turn, zoom); }      // one picture of plain white light as it settles
    const j = calm || off || prefs().shake === false || prefs().shake === 0 || age < 0 || age > 0.36 ? 0 : S.jolt * (1 - age / 0.4), n = Math.floor(Math.max(0, age) / STEP), jolt = Math.round(j) * (n % 2 ? -1 : 1) * G.k; N.card.style.transform = N.light.style.transform = j ? 'translate(' + (n % 3 === 2 ? jolt : 0) + 'px,' + jolt + 'px)' : '';
    if (off && u > 0.8 && now.purse && !now.rang) { now.rang = true; now.purse.classList.remove('caught'); void now.purse.offsetWidth; now.purse.classList.add('caught'); }
  }
  /* turning is drawn by the column, so an art pixel stays one */
  function piece(g, x, y, turn, zoom) {
    const { c, m } = now.pic, w = Math.max(3, Math.round(m * Math.abs(turn) * zoom)), h = Math.round(m * zoom), l = x - (w >> 1), t = y - (h >> 1); g.imageSmoothingEnabled = false; if (w === m && turn > 0) return void g.drawImage(c, l, t);
    if (zoom < 1) return void g.drawImage(c, l, t, w, h); for (let i = 0; i < w; i++) { const s = Math.floor((i + 0.5) / w * m); g.drawImage(c, turn < 0 ? m - 1 - s : s, 0, 1, m, l + i, t, 1, m); }
  }
  function shine(g, x, y, age) {
    const { m, solid } = now.pic, l = x - (m >> 1), t = y - (m >> 1); for (const from of now.r > 2 ? [0.1, 1.1] : [0.1]) { const at = (age - from) / 0.3 * m * 2; if (at < 0 || at > m * 2) continue; g.fillStyle = '#fffaf0'; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const d = i + j - at; if (d >= 0 && d < 4 && solid[j * m + i]) g.fillRect(l + i, t + j, 1, 1); } }
  }
  /* light in three steps of one colour, thinned out by the pixel instead of fading */
  const ALPHA = [120, 175, 215, 235];
  function Lights(w, h, hue) { this.w = w; this.h = h; this.hue = hue; this.im = new ImageData(w, h); this.at = new Uint8Array(w * h); }
  Lights.prototype = {
    put(x, y, l) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; if (this.at[i] > l) return; this.at[i] = l + 1; const q = this.hue[l], D = this.im.data; D[i * 4] = q[0]; D[i * 4 + 1] = q[1]; D[i * 4 + 2] = q[2]; D[i * 4 + 3] = ALPHA[l]; },
    lit(x, y, v) { const l = Math.floor(v * 3 + BAYER[(y & 3) * 4 + (x & 3)]); if (l > 0) this.put(x, y, Math.min(2, l - 1)); },
    rays(cx, cy, n, R, turn, wide, k) {
      if (R < 3) return; const core = Math.min(R, 23); for (let y = Math.max(0, cy - Math.ceil(R)), b = Math.min(this.h - 1, cy + Math.ceil(R)); y <= b; y++) for (let x = Math.max(0, cx - Math.ceil(R)), e = Math.min(this.w - 1, cx + Math.ceil(R)); x <= e; x++) {
        const X = x - cx, Y = y - cy, d = Math.sqrt(X * X + Y * Y); if (d > R) continue; let v = d < core ? (1 - d / core) * 0.95 + 0.22 : 0;
        if (n && d > 8) { const s = ((Math.atan2(Y, X) - turn) / TAU * n % n + n) % n, i = Math.floor(s), far = R * (i % 2 ? 0.7 : 1); if (Math.abs(s - i - 0.5) < wide / 2 + 0.03 && d < far) v = Math.max(v, (1 - d / far) * 1.05 + 0.1); }
        if (v > 0) this.lit(x, y, v * k);
      }
    },
    ring(cx, cy, R, wide, v) { const o = Math.ceil(R + wide); for (let y = Math.max(0, cy - o); y <= Math.min(this.h - 1, cy + o); y++) for (let x = Math.max(0, cx - o); x <= Math.min(this.w - 1, cx + o); x++) { const e = Math.abs(Math.hypot(x - cx, y - cy) - R); if (e < wide) this.lit(x, y, v * (1.25 - e / wide * 0.5)); } },
    beam(cx, foot, wide, v) { cx = Math.round(cx); for (let y = 0; y <= Math.min(this.h - 1, foot); y++) for (let x = -wide; x <= wide; x++) this.lit(cx + x, y, v * (1.1 - Math.abs(x) / (wide + 1) * 0.6) * (0.35 + 0.65 * y / Math.max(1, foot))); for (let x = -wide * 2; x <= wide * 2; x++) for (let y = -2; y <= 2; y++) if (x * x / (wide * wide * 4) + y * y / 6 < 1) this.lit(cx + x, Math.round(foot) + y, v); },
    dot(x, y, s, l) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) this.put(x + i, y + j, l); },
    star(x, y, n) { x = Math.round(x); y = Math.round(y); for (let i = 1; i <= n; i++) { const l = i === n && n > 1 ? 1 : 2; this.put(x + i, y, l); this.put(x - i, y, l); this.put(x, y + i, l); this.put(x, y - i, l); } this.put(x, y, 3); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
