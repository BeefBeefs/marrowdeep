/* Marrowdeep HUD: everything drawn over the dungeon view.
   update() runs every frame. All nodes are created once and pooled; text, styles and classes are written only when the
   value on screen actually changes. Layout lives in ui.css and answers to the size of the view, not the window. */
(function (root) {
  'use strict';
  const MD = root.MD, UI = MD.UI, D = MD.DATA, esc = MD.esc, fmt = MD.fmt, clamp = MD.clamp;
  const el = (cls, parent, tag, html) => { const n = document.createElement(tag || 'div'); if (cls) n.className = cls; if (html != null) n.innerHTML = html; if (parent) parent.append(n); return n; };

  /* cached writers */
  const text = (n, v) => { if (n._t !== v) { n._t = v; n.textContent = v; } };
  const html = (n, v) => { if (n._h !== v) { n._h = v; n.innerHTML = v; } };
  const style = (n, p, v) => { const k = '_s' + p; if (n[k] !== v) { n[k] = v; n.style.setProperty(p, v); } };
  const flag = (n, c, on) => { const k = '_c' + c; on = !!on; if (n[k] !== on) { n[k] = on; n.classList.toggle(c, on); } };
  const hide = (n, on) => { on = !!on; if (n._x !== on) { n._x = on; n.hidden = on; } };
  const attr = (n, a, v) => { const k = '_a' + a; if (n[k] !== v) { n[k] = v; n.setAttribute(a, v); } };
  const fill = (n, f) => style(n, 'transform', 'scaleX(' + Math.round(clamp(f || 0, 0, 1) * 400) / 400 + ')');

  /* a rarity in notches, for eyes that do not tell the colours apart. inside: in a line of text and not in the corner of a picture */
  const notch = (r, inside) => (UI.pips ? UI.pips(r, inside ? 'in' : '').replace(/^<i/, '<span').replace(/i>$/, 'span>') : '');      // a span, since an i on the tombstone is the label that says worn

  const HURT = '#ff7a62';
  // reduced motion can come from the system or from the settings panel
  const calm = () => { const p = UI.prefs(); return p.reducedMotion || (root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches); };
  const alive = e => !e.dead, EU = () => MD.EndgameUI, landingOf = run => (run && run.deep && run.deep.landing) || null, ruleOf = run => (run && run.deep && run.deep.rule) || null, keeper = e => !!e && !!(D.enemies && D.enemies[e.id] && D.enemies[e.id].keeper) && (e.boss || e.champion);

  let H = null, N = {}, view = { w: 0, h: 0 }, cur = null, T = 0, uiT = 0, mapT = 0;
  let pausedAs = false, floorKills = 0, lastFloor = 0, shownPurse = { m: 0, g: 0 }, climbArm = 0;
  let summaryFor = null;

  /* ================= build ================= */
  function boneCap() {
    const K = MD.SpriteKit; if (!K) return '';
    // a femur end seen side on: two knuckles and the start of the shaft
    return K.flat(K.draw(13, 18, p => { p.rect(6, 4, 7, 10, '#d8c7a6', { bevel: 3 }); p.ellipse(5.5, 5, 4.5, 4, '#e6d7b8', { bevel: 4 }); p.ellipse(5.5, 13, 4.5, 4, '#dccba9', { bevel: 4 }); p.px(6, 9, '#8a7460', 3, 1); })).toDataURL();      // shown at 13 x 18 art pixels
  }
  /* the dark behind the bars and the red at the edges, in five steps of dithered art pixels instead of a smooth ramp */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], STEPS = 5;
  function dither(c, w, h, rgb, most, at) {      // at(x, y): 0 to 1 of the most
    c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const a = Math.floor(clamp(at(x, y), 0, 1) * STEPS + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16) / STEPS; if (a > 0) { im.data[i] = rgb[0]; im.data[i + 1] = rgb[1]; im.data[i + 2] = rgb[2]; im.data[i + 3] = Math.min(1, a) * most * 255; } }
    g.putImageData(im, 0, 0); return c;
  }
  function shades() { const c = document.createElement('canvas'), ramp = (h, most, up) => 'url(' + dither(c, 4, h, [14, 8, 11], most, (x, y) => (up ? y + 0.5 : h - 0.5 - y) / h).toDataURL() + ')'; H.style.setProperty('--sh-t', ramp(48, 0.69, false)); H.style.setProperty('--sh-b', ramp(76, 0.82, true)); }
  function redden() { const p = MD.Skin.unit() * 2, w = Math.ceil(view.w / p), h = Math.ceil(view.h / p), n = N.flash; if (n.width === w && n.height === h || !w || !h) return; dither(n, w, h, [226, 60, 40], 0.62, (x, y) => (Math.hypot((x + 0.5) / w * 2 - 1, (y + 0.5) / h * 2 - 1) / Math.SQRT2 - 0.45) / 0.55); n.style.width = w * p + 'px'; n.style.height = h * p + 'px'; }
  function init(host) {
    H = host; H.classList.add('hud'); H.innerHTML = '';
    N.world = el('h-world', H);
    N.flash = el('h-flash', H, 'canvas'); N.flash.setAttribute('aria-hidden', 'true'); shades();
    N.play = el('h-play', H);

    /* top row: depth, controls, map and purse */
    const top = N.top = el('h-top', N.play);
    const depth = el('h-depth', top);
    N.floor = el('h-floor', depth, 'b'); const dt = el('h-depth-t', depth);
    N.biome = el('h-biome', dt); N.rule = el('h-rule', dt); hide(N.rule, true); N.errand = el('h-err', dt); hide(N.errand, true); const pr = el('h-prog', dt); N.prog = el('', el('h-prog-b', pr), 'i'); N.stairs = el('h-stairs', pr, 'span', UI.icon('stairs', 20, '#8a7068')); N.left = el('h-left', dt);
    const ctl = N.ctl = el('h-ctl', top);
    MD.KnownUI.build(ctl, H);      // the speed: js/ui/known.js
    N.pause = el('h-pause', ctl, 'button', '<span class="vh">Pause</span>'); N.pause.type = 'button'; N.pause.dataset.h = 'pause'; N.pause.dataset.tip = '<p>Stops everything until you press it again. So does the P key.</p>'; N.pauseT = N.pause.firstElementChild;
    N.climb = el('h-climb', ctl, 'button', '<span class="vh">Climb out</span>'); N.climb.type = 'button'; N.climb.dataset.h = 'climb';
    N.climbT = N.climb.lastElementChild;
    N.climb.dataset.tip = '<p>End this descent now and bank what you carry. Only dying pays the last rites bonus.</p>';
    const right = el('h-right', top);
    N.map = el('h-map', right, 'canvas'); N.map.setAttribute('role', 'img'); N.map.setAttribute('aria-label', 'Map of the floor so far');
    const purse = N.purse = el('h-purse', right);
    N.marrow = el('h-coin m', purse, 'span', UI.icon('marrow', 20, '#f3d9b8') + '<b>0</b>'); N.gold = el('h-coin', purse, 'span', UI.icon('coin', 20, '#d9b25f') + '<b>0</b>');
    N.finds = el('h-finds', purse); hide(N.finds, true);
    N.marrow.title = 'Marrow carried'; N.gold.title = 'Gold carried';

    /* boss bar: one line in the top row, between the sign and the boards. On a phone held upright and where that row is full it hangs below them (last block of css/fight.css) */
    N.boss = el('h-boss'); top.insertBefore(N.boss, ctl); N.bossN = el('h-boss-n', N.boss); N.bossT = el('h-boss-t', N.boss);
    const bb = N.bossB = el('h-boss-b', N.boss); N.bossG = el('ghost', bb, 'i'); N.bossF = el('fill', bb, 'i'); N.bossS = el('shield', bb, 'i'); N.bossV = el('', bb, 'span'); N.bossH = el('', N.bossV, 'b'); N.bossM = el('of', N.bossV, 'u'); N.notch = [el('notch', bb, 'i'), el('notch', bb, 'i')];
    N.bossW = el('', el('h-wind', N.boss), 'i'); N.move = el('h-move', N.boss); N.moveF = el('', N.move, 'i'); N.moveN = el('', N.move, 'span'); hide(N.move, true); N.bossP = pips(N.boss); N.bossL = el('h-boss-l', N.boss); N.bossL.setAttribute('role', 'status'); hide(N.bossL, true); hide(N.boss, true);

    N.banner = el('h-banner', N.play); N.banner.setAttribute('role', 'status'); hide(N.banner, true); N.sign = el('h-sign', N.banner); N.bannerB = el('bolt', N.sign, 'canvas'); N.bannerB.setAttribute('aria-hidden', 'true'); hide(N.bannerB, true); N.bannerT = el('', N.sign, 'b'); N.bannerS = el('', N.sign, 'span'); N.bannerN = el('h-note', N.sign, 'small'); N.noteT = el('', N.bannerN, 'u'); hide(N.bannerN, true); N.bannerR = el('', N.sign, 'em'); hide(N.bannerR, true);

    /* bottom */
    const bot = N.bot = el('h-bot', N.play); N.cap = el('h-say', bot); N.cap.setAttribute('role', 'status'); hide(N.cap, true); N.hand = el('', N.cap, 'canvas'); N.hand.setAttribute('aria-hidden', 'true'); hide(N.hand, true); N.capT = el('', N.cap, 'span'); const mid = el('h-mid', bot);
    N.abil = el('h-abil', mid); N.abils = [];
    N.flask = el('h-flask', mid, 'div', UI.icon('flask', 30, '#e2533a') + '<b></b>'); hide(N.flask, true);
    N.fx = el('h-fx', mid); N.fxs = [];
    N.boons = el('h-boons', mid, 'button'); N.boons.type = 'button'; N.boons.dataset.h = 'boons'; hide(N.boons, true);
    const bars = el('h-bars', bot); N.level = el('h-lvl', bars); N.level.title = 'Level this descent'; N.levelB = el('', N.level, 'b');
    const frame = el('h-frame', bars), cap = boneCap();
    for (const c of ['l', 'r']) { const i = el('h-cap ' + c, frame, 'img'); i.src = cap; i.alt = ''; }
    N.life = el('h-life', frame); N.lifeG = el('ghost', N.life, 'i'); N.lifeF = el('fill', N.life, 'i'); N.wardF = el('ward', N.life, 'i'); N.lifeT = el('', N.life, 'span');
    N.mana = el('h-mana', frame); N.manaF = el('fill', N.mana, 'i'); N.manaT = el('', N.mana, 'span');
    N.xp = el('', el('h-xp', bars), 'i');

    N.wick = el('h-wick', null, 'span'); N.wax = el('', N.wick, 'canvas'); N.wax.setAttribute('aria-hidden', 'true'); N.hard = el('', N.wick, 'b'); N.wick.dataset.tip = '<h3>Patience</h3><p>It burns down when a fight drags on. After that they hit a tenth harder with every second.</p>'; hide(N.wick, true); N.boss.append(N.wick);
    N.word = el('h-word', N.world); N.word.setAttribute('aria-hidden', 'true'); hide(N.word, true);
    N.list = el('h-list', H); hide(N.list, true); N.list.addEventListener('scroll', moreBoons, { passive: true, capture: true });
    N.sum = el('h-sum', H); hide(N.sum, true);

    plates.length = 0; floats.length = 0;
    H.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', e => {
      if (!e.target.closest) return;
      if (!e.target.closest('.h-speed,.h-pace')) MD.KnownUI.close();
      if (!N.list.hidden && !e.target.closest('.h-list,.h-boons')) hide(N.list, true);
      // someone is shopping: give them time to finish before the next descent starts
      const A = MD.App; if (!N.sum.hidden && A && A.autoIn != null && A.autoIn < 8 && !e.target.closest('.h-sum')) A.autoIn = 8;
    });
    new ResizeObserver(() => { view.w = H.clientWidth; view.h = H.clientHeight; if (bann && signAt) seatSign(); else unseat(); }).observe(H); view.w = H.clientWidth; view.h = H.clientHeight;
    listen(); idle();
  }

  function onClick(e) {
    const b = e.target.closest('[data-h]'); if (!b && e.target.closest('.h-sum') && !e.target.closest('button,a')) MD.Guide.touched(); if (!b || b.disabled) return; const d = b.dataset, run = cur, A = MD.App || {};
    if (MD.KnownUI.click(b)) uiT = 0;
    else if (d.h === 'pause') { if (A.togglePause) A.togglePause(); uiT = 0; }
    else if (d.h === 'climb') { if (!run || run.ended) return; if (climbArm > 0) { climbArm = 0; if (A.paused) A.togglePause(); run.leave(); } else climbArm = 3; uiT = 0; }
    else if (d.h === 'boons') { hide(N.list, !N.list.hidden); if (!N.list.hidden) drawBoonList(run); }
    else if (d.h === 'list-x') hide(N.list, true);
    else if (d.h === 'target') { if (run && run.setTarget && run.setTarget(b._uid)) pressed(); }
    else if (MD.DraftUI.click(d.h, b, run)) return;
    else if (d.h === 'why') unfold(b);
    else if (d.h === 'look') lookUp(d);
    else if (d.h === 'descend') { if (A.descend && !MD.Guide.before(A.descend)) A.descend(); }
    else if (d.h === 'tree' || d.h === 'go') { const to = d.h === 'tree' ? d.h : d.v, go = () => UI.go(to, d.id); if (!MD.Guide.before(go, to)) go(); }
    else if (d.h === 'auto') { const on = !UI.prefs().autoDescend; if (A.setAuto) A.setAuto(on); else UI.setPref('autoDescend', on); uiT = 0; if (N.sum.contains(b)) MD.Guide.touched(); }
  }
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'Escape') { hide(N.list, true); if (MD.KnownUI.close(true)) return void e.stopImmediatePropagation(); }      // that was what it was for: no page closes with it
    if (cur) MD.DraftUI.key(e, cur);      // 1 to 5 and R; it stops the event itself, or app.js would set the speed with it
  }

  const SURE = 'Leave with this?', CLIMB_FROM = 3;       // the way out is no use to somebody on his first two descents
  /* the controls are boards too, a red one for "are you sure" */
  function boards() {
    const P = MD.PixelUI; if (!P) return; const k = 2, s = P.scale(k), slim = view.w < 660, face = view.w >= 760 ? 'tall' : 'small', sure = climbArm > 0, held = !!(MD.App && MD.App.paused), plain = slim ? { mark: 'up', tone: 'wood' } : { label: 'Climb out', mark: 'up', tone: 'wood', face }, o = sure ? { label: SURE, tone: 'red', face } : plain, fine = sure && slim ? 1.5 : k, wide = (q, z) => Math.max(44, Math.ceil((P.measure(q.label, q.mark, face) + 14) * z));      // on a phone the question is written smaller, or it would lie on the sign in the corner
    P.board(N.pause, { mark: held ? 'play' : 'pause', tone: held ? 'bone' : 'wood', seed: 46, k, w: 44, h: 44 });
    const w0 = wide(plain, s), w = Math.max(w0, wide(o, P.scale(fine))); style(N.climb, 'width', w + 'px'); style(N.climb, 'margin-left', w0 - w + 'px');      // the question is longer than the board: it lies over its neighbours, and nothing moves under the finger
    P.board(N.climb, Object.assign(o, { seed: 47, k: fine, w: parseFloat(N.climb.style.width), h: 44 }));
  }

  /* ================= bus ================= */
  const seenFrom = {};
  function listen() {
    const B = MD.bus;
    B.on('hit', d => {
      if (!cur) return;
      if (d.uid === 'hero') {
        if (d.dodged) floatHero('dodged', 'word', 'dim'); else if (d.dmg > 0) { floatHero(d.dmg, d.crit ? 'crit' : 'num', 'hurt', 'hurt'); if (d.blocked) floatHero('blocked', 'word', 'dim'); } else if (d.blocked) floatHero('blocked', 'word', 'dim');
        if (d.dmg > cur.hero.maxHp * 0.12) hurtFlash = Math.min(1, 0.35 + d.dmg / cur.hero.maxHp);
      } else {
        const e = cur.enemies.find(x => x.uid === d.uid); if (!e) return;
        if (d.dodged) return void floatAt(e, 'dodged', 'word', 'dim', 'dodge'); if (!(d.dmg > 0)) return;
        const dot = d.src === 'dot' || d.src === 'minion' || d.src === 'thorns', phys = !UI.TYPE[d.type] || d.type === 'phys', hue = phys ? d.crit && !dot ? 'crit' : 'phys' : d.type;
        floatAt(e, d.dmg, dot ? 'dot' : d.crit ? 'crit' : 'num', hue, dot ? d.src : (d.crit ? 'crit' : d.src) + d.type);
      }
    });
    B.on('heal', d => { if (cur && d.amt > 0) { healSum += d.amt; } });
    B.on('kill', d => { floorKills++; if (cur && cur === MD.run) fallen(d.e); });
    // begin() announces the first floor itself
    B.on('floor', d => { if (!cur || cur !== MD.run || cur.time < 0.3) return; floorKills = 0; lastFloor = d.floor; const b = (D.biomes || [])[d.biome]; const rule = ruleOf(cur), news = rule && seenFrom.rule !== rule.id ? rule : null, l = EU() && landingOf(cur), say = (title, sub, kind, sec, more) => announce(title, sub, kind, MD.App.hold(news ? Math.max(sec, 3.4) : sec) || sec, news, null, more); seenFrom.rule = rule ? rule.id : null; const sp = rareOf(cur), mask = guised(sp); let also = false; if (l) { const q = EU().sign(l); say(q.title, q.sub, 'boss', 2.4); } else if (d.boss) say('Floor ' + d.floor, 'Something is waiting at the end of this one', 'boss', 2); else if (b && !mask && (seenFrom.biome !== d.biome || (d.floor - 1) % MD.cfg.biomeFloors === 0)) { say(b.name, 'Floor ' + d.floor, 'biome', 2, told(cur, b)); also = !!sp; } else { if (sp) say(sp.name, sp.text, 'biome', 2); else if (news || MD.App.pace() <= 5) say('Floor ' + d.floor, b ? b.name : '', 'floor', 1.3); else MD.HUD.named(); /* a floor of a second or two: the board in the corner has the number, and he does not stop for a sign */ } if (hasty) for (const f of floats) { f.on = false; hide(f.n, true); } if (!mask) seenFrom.biome = d.biome; hush(); if (also) remark(sp.text, { after: 6 }); if (!l && !cur.place && d.floor % 10 === 9) { const h = MD.Bosses && MD.Bosses.hint ? MD.Bosses.hint(cur) : hintOf(cur); if (h) remark(h, { after: 5 }); } });
    B.on('encounter', d => {
      if (!cur) return; if (bann && bann.desc) MD.HUD.named(); if (bann && bann.kind === 'small' && view.h < 420) bann.t = Math.min(bann.t, 0.2);      // no room for both the find and the fight
      if (!d.boss) { if (!d.summoned) { const e = cur.enemies.find(x => x.word && d.uids.includes(x.uid)); if (e && !(over.uids && over.fresh && over.uids.some(u => d.uids.includes(u)))) crowd(e.word, d.uids); } over.fresh = false; return; }
      const e = cur.enemies.find(x => d.uids.includes(x.uid) && (x.boss || x.champion)); if (e && !(landingOf(cur) && keeper(e))) { const o = office(e); banner(o || e.name, o ? e.name : epithet(e), 'boss', 2.4); }
    });
    /* a crowd caught at something (js/scenes.js): the word over it, the line at the bottom */
    B.on('scene', d => { if (!cur || cur !== MD.run) return; if (d.word) { crowd(d.word, d.uids || []); over.fresh = true; } if (d.line) remark(d.line); });
    B.on('sight', d => { if (cur && cur === MD.run && (d.sub || d.title)) remark(d.what && d.title && d.sub ? d.title + '. ' + d.sub : d.sub || d.title); });
    /* somebody who knows a trick has done it (js/tricks.js): the word over him, and the first time in a save the line at the bottom */
    B.on('trick', d => { if (!cur || cur !== MD.run || quiet(cur)) return; if (d.word) crowd(d.word, [d.uid]); const S = MD.Meta.save.seenTips, k = 'did-' + d.id; if (d.line && !S[k]) { remark(d.line); if (next && next.text === d.line) { S[k] = 1; MD.Meta.persist(); } } });
    B.on('passing', d => { if (cur && cur === MD.run && d.line) remark(d.line); });
    B.on('trade', d => { if (!cur || cur !== MD.run) return; if (d.word) floatHero(d.word, 'word', 'dim'); if (d.line) remark(d.line); });      // js/trades.js
    B.on('company', d => { if (!cur || cur !== MD.run) return; if (d.word) { if (d.uids) crowd(d.word, d.uids); else floatHero(d.word, 'word', 'dim'); } if (d.line) remark(d.line); });      // js/company-a.js
    let lvAt = -9; B.on('levelup', d => { if (MD.App.pace() > 5 && T - lvAt < 6) return; lvAt = T; banner('Level ' + d.level, '', 'level', 1.1); });
    B.on('revive', () => banner('Not yet', 'You stand back up', 'level', 1.8));
    B.on('undying', () => banner('Not yet', '', 'level', 1));
    // the sim stands still for 1.3 of its own seconds; played fast that is no time at all, so the clock is held for the rest
    const look = (...a) => { if (a[0]) banner(...a); if (!cur || cur !== MD.run) return; const p = MD.App.pace(), sec = 1.3 - 1.3 * MD.App.hurry() / p; if (sec > 0.05) MD.App.hold(sec); };
    B.on('kneel', d => { const late = queue.findIndex(q => q.kind === 'boss'); if (late >= 0) queue.splice(late, 1); look(d.title, d.sub, 'small', 3.4); });      // js/again.js
    const said = (d, title, sub, note) => { const t = d.title || title, s = d.sub || sub; look(t, s, 'small', Math.max(1.8, Math.min(3.4, 0.9 + (t.length + s.length + (note ? note.length : 0)) / 26))); if (note) queue[queue.length - 1].note = note; };
    B.on('secret', d => said(d, 'A loose stone', 'Something was hidden behind it'));
    B.on('shrine', d => said(d, d.name || 'A shrine', 'It answers, for now', d.word));
    B.on('chest', d => d.items && d.items.length ? look() : said(d, 'A chest', 'Gold, and somebody’s sandwich'));       // the find has a banner of its own, a second one would come too late
    // a find is the rarest thing that happens down here: he stands still for it (js/ui/find.js), after a boss has fallen and before the cards come. Where he does not, it gets a banner, and a relic its pillar of light, which the cards wait for too
    let claimed = null; B.on('claimed', d => { claimed = d.item; });
    B.on('item', d => {
      const i = d.item; if (!cur || !i) return; const from = EU() && EU().leftBy(i), ours = claimed === i, wait = fell ? Math.max(0, FALL - (T - fell.at) * MD.App.hurry()) : 0;
      const plain = () => { banner(UI.itemName(i), (MD.RARITIES[i.rarity] || MD.RARITIES[0]).name + ' ' + MD.Items.baseName(i).toLowerCase() + ' found' + (ours ? '. Somebody will want it back' : ''), 'loot', 2.6 + i.rarity * 0.5, MD.RARITIES[i.rarity].color); if (from) { const q = queue[queue.length - 1]; q.sub = from; } };
      if (MD.FindView && MD.FindView.take(i, { x: d.x, y: d.y, wait, claimed: ours, from, plain })) return; if (fell && i.rarity >= 3) { fell.rich = true; if (fell.held) layOut(); } plain();
    });
    /* a landing. The first time, and whenever he will not have it, the clock waits until his words can have been read; the sim itself stands still for 3.4 of its seconds when somebody is sent home */
    const mineNow = () => cur && cur === MD.run && EU();
    B.on('landing', d => {
      const l = mineNow() && MD.Endgame.get(d.id); if (!l) return; const e = D.enemies[l.who], old = !d.barred && MD.Endgame.drawn(l.id) || d.barred && seenFrom.told === l.id + d.why, want = d.barred ? EU().wants(l, d.why) : '', read = old ? 2.4 : 2.4 + (d.say.length + want.length) / 26, sim = d.barred ? 3.4 / MD.App.pace() : 0, got = !old && read - sim > 0.1 ? MD.App.hold(read - sim) : 0;
      if (d.barred) seenFrom.told = l.id + d.why; announce(e.name, d.say, 'landing', Math.max(got + sim, old ? read : 0), null, want); bossSay('', 0);
    });
    B.on('bolt', d => { const l = mineNow() && MD.Endgame.get(d.id); if (!l || !d.first) return; const q = EU().bolted(l); banner(q.title, q.sub, 'bolt', l.last ? 3 : 4.2); if (!l.last) queue[queue.length - 1].bolt = MD.Endgame.landings.indexOf(l); });
    B.on('keeper', d => { if (!mineNow()) return; if (d.act === 'mark') aim = { uid: d.uid, name: 'The cross', from: cur.time, dur: 2.5 }; else if (d.act === 'marked') aim = null; const t = EU().act(d.act, d.n); if (t) bossSay(t, d.act === 'mark' ? 2.6 : 3.6, d.act === 'mark' || d.act === 'marked'); });
    B.on('phase', d => { const t = mineNow() && EU().phase(d.n); if (t) bossSay(t, d.n === 2 ? 60 : 6, true); });
    B.on('knock', d => { if (!mineNow()) return; aim = d.n < 3 ? aim && d.n > 1 ? aim : { uid: d.uid, name: 'The third knock', from: cur.time, dur: 1.1 } : null; bossSay(EU().knock(d.n), d.n > 2 ? 1.6 : 1.2, d.n > 2, true); });
    B.on('trap', d => { if (!cur) return; if (d.sub) remark(d.sub); if (d.dodged) { if (!d.sub) floatHero('stepped over a trap', 'word', 'dim'); return; } if (!(d.dmg > 0)) return; floatHero(d.dmg, 'num', 'hurt', 'trap', d.word || 'Trap'); if (d.dmg > cur.hero.maxHp * 0.12) hurtFlash = Math.min(1, 0.35 + d.dmg / cur.hero.maxHp); });
    B.on('theft', d => { if (cur && d.gold > 0) { floatHero(d.gold, 'num', 'crit', 'theft', 'gold'); bump(N.gold); } });
    /* a boss: what he says, and what became of the blow he was winding up for */
    B.on('bosssay', d => { if (cur && cur === MD.run && d.text) bossSay(d.text, 2.4 + d.text.length / 20, d.when === 'half', false, d.uid); });
    B.on('bossmove', d => { if (!cur || cur !== MD.run) return; if (d.phase === 'wind') after = null; else after = { uid: d.uid, name: d.phase !== 'broken' ? d.name : view.w < 480 ? 'Broken' : d.name + ', broken', type: d.type, how: d.phase === 'broken' ? 'broken' : 'hit', t: d.phase === 'broken' ? 1.1 : 0.35, part: d.phase === 'broken' && after && after.uid === d.uid ? after.part : 1 }; });
    B.on('marrow', () => bump(N.marrow)); B.on('gold', () => bump(N.gold));
    B.on('death', () => { banner('You died', '', 'dead', 2.8); queue[0].wait = 1.9; });       // not before he has fallen over
    B.on('left', () => { if (cur && cur.won) return; if (cur && cur.turned) banner('Not today', 'The door closes, quite politely', 'small', 2); else banner('Out you go', 'With your pockets full', 'small', 2); });
  }
  /* what he is here, when somebody gave him an office: 'The keeper of the keys' */
  const office = e => { const t = e && e.office && e.office.title; return t ? 'The ' + t.charAt(0).toLowerCase() + t.slice(1) : ''; };
  const epithet = e => { const d = D.enemies && D.enemies[e.id]; return e.errand ? 'asked for by name' : e.champion && !e.boss ? 'warden of floor ' + (cur ? cur.floor : '') : (d && d.tag) || ''; };
  function bump(n) { if (calm()) return; n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); }

  /* ================= a boss falls ================= */
  /* The boon cards wait until he has fallen over (1.7 s, js/gfx/renderer.js). The clock of the dungeon stands still meanwhile (App.hold), so nothing runs out and nothing comes of it; nobody waits in a hidden tab.
     With others of his still standing the fight goes on: then it is only what is left of that time after the last of them. The last landing has a show of its own */
  const FALL = 1.7, RICH = 2.6, DOWN = {
    any: ['{n} lies down.', '{n} lies down.', '{n} is no longer expected.', '{n} retires, effective now.'], undead: ['{n} is dead again.'], beast: ['{n} has been put down.'], construct: ['{n} has stopped for good.'],
    heretic: ['{n} goes to ask in person.'], aberration: ['{n} comes apart, quietly.'], demon: ['{n} goes back where it is warm.']
  };
  let fell = null;
  function fallen(e) {
    const l = landingOf(cur); if (e.boss && !(l && l.last)) {
      const late = queue.findIndex(q => q.kind === 'boss'); if (late >= 0) queue.splice(late, 1); if (bann && bann.kind === 'boss') { bann = null; hide(N.banner, true); }      // he fell faster than his name was read
      fell = { e, at: T, rich: false, held: false }; if (!l && !cur.encounter) { const pool = DOWN.any.concat(DOWN[e.family] || []); over.t = 2.2; over.uids = [e.uid]; over.fell = e; over.fresh = false; text(N.word, pool[Math.floor(Math.random() * pool.length)].replace('{n}', e.name)); }
    }
    if (fell && !fell.held && !cur.enemies.some(q => q.active && !q.dead)) layOut();
  }
  function layOut() { const left = (fell.rich ? RICH : FALL) - (T - fell.at) * MD.App.hurry(); if (left < 0.1) { fell = null; return; } fell.held = true; if (MD.App.hold(left)) MD.DraftUI.wait = 0.4; }

  /* ================= banners ================= */
  const queue = []; let bann = null;
  const WEIGHT = { dead: 5, bolt: 4.8, loot: 4.5, landing: 4.2, boss: 4, biome: 3, floor: 3, level: 2, small: 1 };
  function banner(title, sub, kind, dur, color) {
    const b = { title, sub, kind, t: dur, dur, color };
    if (kind === 'dead') { queue.length = 0; bann = null; hide(N.banner, true); }
    if (kind === 'level') { if (bann && bann.kind === 'level') { bann = null; } const i = queue.findIndex(q => q.kind === 'level'); if (i >= 0) queue.splice(i, 1); }
    if ((kind === 'boss' || kind === 'loot') && bann && WEIGHT[bann.kind] < 4) bann = null;
    if (queue.length > 2) queue.sort((x, y) => WEIGHT[y.kind] - WEIGHT[x.kind]).length = 2;
    queue.push(b);
  }
  /* where he has got to. It is said at once, while he stands and reads it; a find that was still being shown comes back after it. sec: until he sets off, which is when the sign goes up again */
  function announce(title, sub, kind, sec, rule, want, more) {
    if (bann && (bann.kind === 'loot' && bann.t > 0.5 || bann.kind === 'bolt' && bann.t > 2)) queue.unshift(Object.assign(bann, { dur: bann.t })); bann = null; const desc = !rule && !want && more && more.desc || '', dur = Math.max(sec + 0.5, desc ? 4 : 0);      // what a place is like stays up a little longer, and he goes off under it
    queue.unshift({ title, sub, kind, t: dur, dur, rule, want, desc, note: more && more.note });
  }
  /* a new area says what it is like the first time in every life, or, on a rare floor, what that is */
  function told(run, b) {
    const o = {}; if (rareOf(run)) { o.note = rareOf(run).name; return o; } if (!b.desc) return o;
    const s = MD.Meta.save, life = 1 + (s.burials || 0) + (s.counters && s.counters.exhumations || 0), key = 'area-' + b.id; if (s.seenTips[key] !== life) { s.seenTips[key] = life; o.desc = b.desc; } return o;
  }
  /* a rare floor (js/mapgen.js), and whether it looks like another area than it is in: then the area is not announced for it, nor again after it (js/specials.js) */
  const rareOf = run => (run && run.map && MD.MapGen && MD.MapGen.SPECIALS[run.map.special]) || null, guised = q => !!q && q.biome != null;
  const hintOf = run => { const l = D.wardens && D.wardens.hints; return l && l.length ? l[((run.seed | 0) + run.floor * 7 >>> 0) % l.length] : ''; };

  /* ================= one line at the bottom, one word over a crowd ================= */
  /* never two at once: one is read, one may wait, and a newer one takes the place of the one that waits. A boss, a card or a stranger silences both */
  let cap = null, next = null, capAt = -99; const over = { t: 0, uids: null, fresh: false };
  const quiet = run => !run || run.ended || !!run.draft || !!run.encounter || !!landingOf(run) || run.enemies.some(e => e.active && !e.dead && (e.boss || e.office));
  function hush() { cap = next = null; over.t = 0; over.uids = over.fell = null; if (N.cap) { hide(N.cap, true); hide(N.word, true); } }
  function remark(t, o) {
    if (quiet(cur) || MD.App.pace() > 4 && T - capAt < 6) return; capAt = T; next = { text: t, t: Math.max(2.2, 1 + t.length / 22), wait: o && o.after || 4, held: !!(o && o.after) };
  }
  function stepRemark(run, dt) {
    if ((cap || next) && quiet(run)) { cap = next = null; } if (cap && (cap.t -= dt) <= 0) cap = null; const full = crammed(); if (cap && full) { if (!next && cap.t > 1.2) next = Object.assign(cap, { wait: 5 }); cap = null; }
    if (next && !cap) { const wait = full || bann && SIGNS[bann.kind] && !bann.desc || next.held && bann; if (!wait) { cap = next; next = null; text(N.capT, cap.text); hide(N.hand, !cap.hand); if (cap.hand) finger(); seat(); hide(N.cap, true); if (!calm()) void N.cap.offsetWidth; } } if (next && (next.wait -= dt) <= 0) next = null;      // what has waited too long is about something behind him
    hide(N.cap, !cap); if (cap && cap.at !== beside()) seat();
  }
  /* the one thing he can be told to do in a fight, said once in every save: the first time three or more of them stand in front of him awake. It counts as said once it could be read, or when he has done it */
  const HAND = ['...##......', '..#oo#.....', '..#oo#.....', '..#oo#.....', '..#oo###...', '..#oo#oo##.', '###oo#oo#o#', '#o#oooooo##', '#oooooooo-#', '.#ooooooo-#', '.#oooooo--#', '..#ooooo-#.', '...######..'], HUE = { '#': '#0e080b', o: '#e6c9a4', '-': '#b98d68' };
  let aimT = 0;
  function finger() { const c = N.hand, k = MD.Skin.unit(); if (c.width !== 11) { c.width = 11; c.height = 13; const g = c.getContext('2d'); HAND.forEach((r, y) => [...r].forEach((q, x) => { if (HUE[q]) { g.fillStyle = HUE[q]; g.fillRect(x, y, 1, 1); } })); } style(c, 'width', 11 * k + 'px'); style(c, 'height', 13 * k + 'px'); }
  function pressed() { if (cap && cap.hand) cap = null; if (next && next.hand) next = null; const S = MD.Meta.save.seenTips; if (!S.aim) { S.aim = 1; MD.Meta.persist(); } }
  function stepAim(run) {
    const S = MD.Meta.save.seenTips; if (S.aim && !(cap && cap.hand)) return; const n = run.state !== 'combat' ? 0 : run.enemies.filter(e => e.active && !e.dead && !e.phased && !posed(e)).length;
    if (cap && cap.hand) { aimT += flow; if (aimT > 2) S.aim = 1; if (n < 2) cap = null; return; }
    if (n > 2 && !cap && !next && !quiet(run)) { aimT = 0; next = { text: 'Press one of them and he goes first.', t: 6, wait: 3, hand: true }; }
  }
  /* on a small screen a message in the corner or a find on its board needs that place: the line gives way to them */
  /* on a low screen the line sits in the row of the abilities, if they leave it 230 pixels: above them it would lie across the feet of the crowd */
  const beside = () => [N.abil._n, N.fx._n, N.boons._key, view.w, view.h].join();      // what stands in that row. Whenever it changes the line looks for its place again
  function seat() {
    if (cap) cap.at = beside();
    const mid = N.boons.parentNode, low = view.h < 420; let l = 0, w = 0; if (low) { const q = mid.getBoundingClientRect(); for (const n of mid.children) if (n !== N.cap && n !== N.boons) for (const c of n.children) l = Math.max(l, c.getBoundingClientRect().right - q.left); const b = N.boons.getBoundingClientRect(); w = (b.width ? b.left - q.left : q.width) - l - 16; }
    const at = w >= 230 ? mid : N.bot; if (N.cap.parentNode !== at) at.insertBefore(N.cap, at === mid ? null : at.firstChild); style(N.cap, 'left', at === mid ? Math.round(l + 8) + 'px' : ''); style(N.cap, 'max-width', at === mid ? Math.round(w) + 'px' : '');
  }
  let notes = null; const crammed = () => { const low = view.h < 420; if (view.w >= 760 && !low) return false; notes = notes || document.getElementById('toasts'); return !!notes && notes.childElementCount > 0 || low && !!bann && !SIGNS[bann.kind]; };
  function crowd(t, uids) { if (quiet(cur)) return; over.t = 1.6; over.uids = uids.slice(); over.fell = null; text(N.word, t); }
  /* he is asleep, in a box, or has his back turned: js/gfx/renderer.js, POSES */
  const posed = e => (e.pose && !e.dead && (!e.active || e.idle > 0 || e.phased) ? e.pose : ''), LOW = { lying: 0.42, sitting: 0.7 };
  const lowOf = e => { const p = MD.FlatView && MD.FlatView.up ? '' : posed(e); if (p !== 'lying') return LOW[p] || 1; const s = MD.Sprites && MD.Sprites.get && MD.Sprites.get(e.looks || e.id, 'idle0'); return s && s.w > s.h * 1.05 ? 0.75 : LOW.lying; };
  /* what the words are painted on. The ones that say where you are hang from the ceiling, the rest are nailed up */
  const SIGNS = { biome: 1, floor: 1, boss: 1, landing: 1, bolt: 0, small: 0, level: 0 }; let signAt = null;
  function hang() {
    if (!(bann.kind in SIGNS)) return; const b = (D.biomes || [])[cur.biome], up = SIGNS[bann.kind] ? N.banner.offsetTop + N.sign.offsetTop : 0;
    MD.PixelUI.sign(N.sign, { k: MD.Skin.unit(), up, cuts: bann.cuts, rim: bann.kind === 'boss' ? '#e2533a' : bann.kind === 'landing' ? '#d9a05a' : bann.kind === 'bolt' || bann.kind === 'level' ? '#63d3b4' : bann.kind === 'small' ? '#8a6a4c' : b && b.torch || '#8a6a4c', seed: (cur.floor || 1) % 9 + 1 });
  }
  /* once for every sign, when it goes up. A wide one hangs between the board in the corner and the map and not behind them, and above the abilities; its planks meet between two lines and not behind one */
  function unseat() { const s = N.banner.style; s.paddingLeft = s.paddingRight = ''; s.removeProperty('--seat'); signAt = null; }
  function seatSign() {
    const s = N.banner.style; unseat(); if (!(bann.kind in SIGNS) || !N.sign.offsetWidth) return;
    if (SIGNS[bann.kind]) {
      const v = H.getBoundingClientRect(), d = N.floor.parentNode.getBoundingClientRect(), m = N.map.getBoundingClientRect(), purse = N.purse.getBoundingClientRect(), slot = view.h < 400 && !N.play.classList.contains('has-boss') ? N.abil.getBoundingClientRect().top - v.top - 8 : 0;
      for (let i = 0; i < 2; i++) {      // narrower is taller: the second look is for what the first one did
        if (slot && slot - N.sign.offsetHeight < N.banner.offsetTop) s.setProperty('--seat', Math.max(60, Math.floor(slot - N.sign.offsetHeight)) + 'px');
        const top = v.top + N.banner.offsetTop; bann.beside = d.right; bann.bar = N.play.classList.contains('has-boss'); const lo = top < d.bottom + 8 ? d.right - v.left + 8 : 12, hi = top < m.bottom + 8 ? Math.max(v.right - m.left, top + N.sign.offsetHeight > purse.top - 8 && top < purse.bottom + 8 ? v.right - purse.left : 0) + 8 : 12; if (N.sign.offsetWidth > view.w - 2 * Math.max(lo, hi) && view.w - lo - hi >= 280) { s.paddingLeft = lo + 'px'; s.paddingRight = hi + 'px'; }
      }
      const x = N.banner.offsetLeft + N.sign.offsetLeft; signAt = { l: x, r: x + N.sign.offsetWidth, b: N.banner.offsetTop + N.sign.offsetTop + N.sign.offsetHeight };
    }
    const k = MD.PixelUI.scale(MD.Skin.unit()), l = [N.bannerT, N.bannerS, N.bannerN, N.bannerR].filter(n => !n.hidden); bann.cuts = l.slice(1).map((n, i) => Math.round((l[i].offsetTop + l[i].offsetHeight + n.offsetTop) / 2 / k));
  }
  function stepBanner(dt) {
    if (MD.FindView && MD.FindView.up) return;      // a find is held up to the light: whatever else is said comes after it
    const cards = !!(cur && (cur.draft || MD.DraftUI.up || MD.DraftUI.wait > 0)); if (cards && bann && bann.kind === 'bolt') { bann.t = bann.dur; queue.unshift(bann); bann = null; hide(N.banner, true); }      // a bolt waits until the cards are off the table, then goes before anything else, and the clock stops for it
    else if (!cards && bann && bann.kind !== 'bolt' && queue.length && queue[0].kind === 'bolt') { if (bann.kind === 'loot') queue.push(bann); bann = null; hide(N.banner, true); }
    if (bann) { bann.t -= dt; if (bann.t <= 0) { bann = null; hide(N.banner, true); } }
    if (!bann && queue.length && !(cards && queue[0].kind === 'bolt') && !((queue[0].wait -= dt * MD.App.hurry()) > 0)) {
      bann = queue.shift(); text(N.bannerT, bann.title); text(N.bannerS, bann.sub || ''); hide(N.bannerS, !bann.sub); hide(N.bannerN, !bann.note); text(N.noteT, bann.note || ''); flag(N.bannerR, 'like', !!bann.desc); flag(N.sign, 'long', bann.title.length > 24); hide(N.bannerR, !bann.rule && !bann.want && !bann.desc); if (bann.rule) html(N.bannerR, UI.icon(bann.rule.icon, 20, '#e8b45c') + '<span class="vh">House rule: </span><i>' + esc(bann.rule.name + '. ' + bann.rule.desc) + '</i>'); else if (bann.want || bann.desc) html(N.bannerR, '<i>' + esc(bann.want || bann.desc) + '</i>'); hide(N.bannerB, bann.bolt == null); if (bann.bolt != null) MD.App.hold(3);
      N.banner.className = 'h-banner ' + bann.kind + (bann.kind in SIGNS ? ' sign' + (SIGNS[bann.kind] ? ' hung' : '') : ''); N.banner.style.setProperty('--dur', bann.dur + 's'); N.banner.style.setProperty('--c', bann.color || '#efe3cf'); hide(N.banner, true); void N.banner.offsetWidth; hide(N.banner, false); seatSign();
    }
    if (bann && bann.bolt != null) { const k = MD.Skin.unit(), t = bann.dur - bann.t; EU().bolt(N.bannerB, bann.bolt, calm() ? 1 : clamp((t - 0.7) / 0.5, 0, 1)); style(N.bannerB, 'width', N.bannerB.width * k + 'px'); style(N.bannerB, 'height', N.bannerB.height * k + 'px'); }
    if (bann) hang(); else if (signAt) unseat();
  }

  /* ================= floating numbers ================= */
  /* Hits of the same kind on the same target within a short window add to one number instead of spawning another,
     so ten attacks a second read as a climbing total rather than soup. Numbers are painted by PixelFont, one hue per element;
     each art pixel is `size` CSS pixels, so a hit is as chunky as the creature it lands on.
     A total is closed a second after it began and the next one starts, so it says how hard the last second was and not how long the fight is.
     When more than CROWD numbers would hang there if each kind had its own, an enemy keeps three: ordinary blows, critical ones, and the small ones of
     burning, poison and helpers, each in the hue of its largest part. Whatever is still open flows into them, so no blow is shown twice and none is lost. */
  const floats = [], MAXF = 34; let healSum = 0, healT = 0, hurtFlash = 0, side = 1;
  const SPOTS = [[0, 0], [-0.8, 0.2], [0.8, -0.1], [-0.3, 1.1], [0.6, 1.1], [-0.9, -0.9], [0.9, -1], [0, -1.2], [-1.5, 0.5], [1.5, 0.4], [0, 2.1], [-1.2, 1.7], [1.2, 1.7]], SIZE = { crit: 4, big: 4, num: 3, heal: 3, dot: 2, word: 2 };
  const px = cls => { const roomy = Math.min(view.w / 900, view.h / 560), k = SIZE[cls] * (roomy >= 1 ? 1 : roomy >= 0.62 ? 0.84 : 0.7), d = root.devicePixelRatio || 1; return Math.max(1, Math.round(k * d)) / d; };   // whole device pixels, or the letters come out lumpy
  const CROWD = 8, OPEN = 1, LIFE = { crit: 1.35, num: 1, dot: 1.1, word: 0.9, heal: 1.1 }, QUICK = [1, 1, 1, 0.85, 0.75, 0.65];      // by speed: at 5x five times as many arrive. Beyond that they share: three over one enemy, whatever the crowd
  /* the numbers there would be if each kind had its own: { key, at: last fed, from: since, until }. Counting these and not the ones on screen keeps the rule from switching itself off */
  const apart = []; let clock = 0, quick = 1, hasty = false;
  function crowded(key, merge, life) {
    let n = 0, mine = null; for (let i = apart.length - 1; i >= 0; i--) { const a = apart[i]; if (a.until <= clock) { apart.splice(i, 1); continue; } n++; if (!mine && a.key === key && clock - a.at < merge && clock - a.from < OPEN) mine = a; }
    if (mine) { mine.at = clock; mine.until = clock + life; } else { n++; if (apart.length > 60) apart.shift(); apart.push({ key, at: clock, from: clock, until: clock + life }); }
    return n > CROWD;
  }
  /* the open total of this kind over him. If there are several, from before it became crowded, the largest takes the others in. What is closed or nearly gone makes room at once */
  function gather(key, cls, place) {
    let m = null; for (const x of floats) {
      if (!x.on || x.cls !== cls || typeof x.val !== 'number' || (place ? x.place !== place : x.key !== key)) continue;
      if (x.open >= OPEN || x.age > x.life * 0.6) { x.age = Math.max(x.age, x.life * 0.72); continue; }
      if (!m) { m = x; continue; } const a = x.val > m.val ? x : m, b = a === x ? m : x; m = a; a.val += b.val; a.hits += b.hits; a.top = Math.max(a.top, b.top); a.open = Math.max(a.open, b.open); for (const h in b.parts) a.parts[h] = (a.parts[h] || 0) + b.parts[h]; b.on = false; hide(b.n, true);
    }
    return m;
  }
  function floatNode() {
    let f = floats.find(x => !x.on);
    if (!f && floats.length < MAXF) { f = { n: el('h-num', N.world, 'canvas'), on: false }; floats.push(f); }
    if (!f) f = floats.reduce((a, b) => (a.age / a.life > b.age / b.life ? a : b));
    return f;
  }
  function spawn(key, val, cls, hue, place, word) {
    if (document.hidden) return;
    const merge = { crit: 0.16, num: 0.24, dot: 0.9, word: 0.5, heal: 0.6 }[cls] || 0.2, sum = typeof val === 'number', life = (LIFE[cls] || 1) * quick, tight = (crowded(key + cls, merge, life) || hasty) && sum;
    if (sum || cls === 'word') {
      const m = tight ? gather(key, cls, place) : floats.find(x => x.on && x.key === key && x.cls === cls && x.open < OPEN && x.age < merge + (x.hits > 3 ? 0.15 : 0));
      if (m) {
        if (sum) {
          m.val += val; m.hits++; m.parts[hue] = (m.parts[hue] || 0) + val; const most = val > m.top; if (most) m.top = val;
          if (!tight && !m.shared) { m.age = m.pop = Math.min(m.age, 0.05); paint(m); }
          else { m.age = Math.min(m.age, m.life * 0.3); if (most) m.pop = 0; m.shared = m.stale = true; for (const h in m.parts) if (m.parts[h] > (m.parts[m.hue] || 0)) m.hue = h; }      // it stays where it has risen to, and only a blow larger than all before makes it jump
        }
        return;
      }
    }
    const f = floatNode(); f.on = true; f.sx = null; f.key = key; f.val = val; f.hits = 1; f.cls = cls; f.age = f.pop = f.open = 0; f.word = word; f.shared = tight; f.stale = false; f.top = sum ? val : 0; f.parts = { [hue]: f.top };
    f.life = life; f.hue = hue; f.place = place; side = -side;
    f.vx = side * (4 + Math.random() * 8); f.tilt = cls === 'crit' ? side * (5 + Math.random() * 4) : 0;
    f.n.className = 'h-num ' + cls; f.n._x = undefined; hide(f.n, false); paint(f); settle(f);
  }
  /* where a number starts from, before it has risen or been given room */
  function origin(f) {
    if (f.place) { const p = anchor(f.place); return p && { x: p.x, y: p.y + p.size * (f.cls === 'dot' ? 0.8 : 0.42) }; }
    return { x: view.w * 0.5 + (f.cls === 'heal' ? view.w * 0.16 : -view.w * 0.04), y: view.h - (view.h < 320 ? 96 : 150) };
  }
  /* the first free place around the target, or the least crowded one: two numbers in one spot are none, and a 4 right beside a 9 is a 49 */
  function settle(f) {
    f.dx = f.dy = 0; const o = origin(f); if (!o) return; let best = Infinity;      // a shared total will grow, so it asks for more than it needs yet
    for (const s of SPOTS) {
      const dx = s[0] * Math.max(56, f.w * 0.8) * (side > 0 ? 1 : -1) + (Math.random() - 0.5) * 6, dy = s[1] * f.h * 0.95, x = o.x + dx, y = o.y + dy; let hit = Math.hypot(s[0], s[1]) * 2;
      for (const g of floats) if (g.on && g !== f && g.sx != null) hit += Math.max(0, (f.w * (f.shared ? 1.4 : 1) + g.w) / 2 + 18 - Math.abs(x - g.sx)) * Math.max(0, (f.h + g.h) / 2 + 3 - Math.abs(y - g.sy)) * (1 - 0.6 * g.age / g.life);
      if (hit < best) { best = hit; f.dx = dx; f.dy = dy; }
    }
    f.sx = o.x + f.dx; f.sy = o.y + f.dy;
  }
  function paint(f) {
    const t = label(f), word = f.cls === 'word', heavy = f.cls === 'num' && f.place && (f.shared ? f.top : f.val) >= f.place.maxHp * 0.4, k = px(heavy ? 'big' : f.cls), s = MD.PixelFont.damage(f.n, t, f.hue, word ? 'small' : 'big', f.cls === 'crit');
    style(f.n, 'width', s.w * k + 'px'); style(f.n, 'height', s.h * k + 'px'); f.w = s.w * k; f.h = s.h * k;
  }
  const label = f => (typeof f.val === 'number' ? (f.cls === 'heal' ? '+' : f.place ? '' : '-') + fmt(Math.max(1, Math.round(f.val))) + (f.cls === 'crit' ? '!' : '') : f.val) + (f.word ? ' ' + f.word : '');
  function floatAt(e, val, cls, hue, key) { spawn(e.uid + key, val, cls, hue, e); }
  function floatHero(val, cls, hue, key, word) { spawn('hero' + (key || val), val, cls, hue, null, word); }
  function stepFloats(dt, run) {
    healT -= dt; if (run && healSum > 0 && healT <= 0) { if (healSum >= Math.max(1, run.hero.maxHp * 0.015)) { spawn('heal', healSum, 'heal', 'heal', null); healSum = 0; healT = 0.35; } }
    const still = calm(); clock += dt; const sp = MD.App && MD.App.pace ? MD.App.pace() : 1; hasty = sp > 5; quick = QUICK[Math.min(5, sp)] || 1;
    for (const f of floats) {
      if (!f.on) continue; f.age += dt; f.pop += dt; f.open += dt; if (f.stale) { f.stale = false; paint(f); } const u = f.age / f.life;
      if (u >= 1) { f.on = false; hide(f.n, true); continue; }
      let x, y; const small = view.h < 320 ? 0.7 : 1;
      const o = origin(f); if (!o) { hide(f.n, true); continue; } hide(f.n, false); x = o.x; y = o.y;
      // up fast, then hang there long enough to be read
      const ease = 1 - Math.pow(1 - Math.min(1, u * 1.25), 3), rise = still ? 14 : (f.cls === 'dot' ? 24 : f.cls === 'crit' ? 74 : 56) * small, a = f.pop;
      x += f.dx + (still ? 0 : f.vx * u); y += f.dy - rise * ease;
      let pop = 1, tilt = 0; if (!still) { if (f.cls === 'crit') { pop = a < 0.07 ? 0.6 + a / 0.07 * 1.15 : 1 + 0.75 * Math.exp(-(a - 0.07) * 16) * Math.cos((a - 0.07) * 26); tilt = f.tilt * Math.exp(-a * 7); } else pop = 1 + (f.cls === 'dot' ? 0.2 : 0.45) * Math.max(0, 1 - a / 0.12); }
      const lid = y - f.h / 2 < corner.h ? corner.w + 16 : 4; x = clamp(x, f.w / 2 + 4, Math.max(f.w / 2 + 4, view.w - f.w / 2 - lid)); let roof = 4; for (const q of lids) if (x + f.w / 2 > q.l && x - f.w / 2 < q.r) roof = Math.max(roof, q.b + 4); y = clamp(y, f.h / 2 + roof, view.h - f.h / 2 - 4); f.sx = x; f.sy = y;      // beside the map and below the boards, never behind them
      f.n.style.transform = 'translate(' + Math.round(x - f.w / 2) + 'px,' + Math.round(y - f.h / 2) + 'px)' + (Math.abs(pop - 1) > 0.01 || Math.abs(tilt) > 0.1 ? ' rotate(' + tilt.toFixed(1) + 'deg) scale(' + pop.toFixed(2) + ')' : '');
      style(f.n, 'filter', !still && f.cls === 'crit' && a < 0.06 ? 'brightness(2.2)' : 'none');
      style(f.n, 'opacity', u > 0.72 ? ((1 - u) / 0.28).toFixed(2) : '1');
    }
  }
  /* screen position of an enemy: top of the sprite and its rough height in pixels. Falls back to a tidy row without a renderer */
  function anchor(e) {
    const R = MD.Renderer, info = MD.Sprites && MD.Sprites.info && MD.Sprites.info(e.looks || e.id), h = ((info && info.scale) || 0.8) * (e.boss ? 1.05 : e.champion ? 1.2 : e.elite ? 1.1 : 1) * (MD.Twins ? MD.Twins.of(e, cur).tall : 1) * lowOf(e);
    if (R && R.project) {
      const t = R.project(e.x, e.y, h * 0.96); if (t && t.visible !== false) { const b = R.project(e.x, e.y, 0) || t; return { x: t.x, y: t.y, size: Math.max(20, b.y - t.y) }; }
      if (t) return null;
    }
    const act = cur ? cur.enemies.filter(x => x.active) : [e], i = Math.max(0, act.indexOf(e)); return { x: view.w * (i + 1) / (act.length + 1), y: view.h * 0.3, size: view.h * 0.3 };
  }

  /* ================= name plates ================= */
  const AIL = ['bleed', 'burn', 'poison', 'chill', 'shock', 'stun'];
  function pips(parent) { const p = el('h-pips', parent), list = AIL.map(a => { const n = el('', p, 'span', UI.icon(UI.AILMENTS[a].icon, 20, UI.AILMENTS[a].color) + '<b></b>'); n.title = UI.AILMENTS[a].name; hide(n, true); return n; }); p._l = list; return p; }
  function setPips(p, st) { AIL.forEach((a, i) => { const s = st && st[a], n = s && s.t > 0 ? Math.max(1, s.n || 1) : 0; hide(p._l[i], !n); if (n) text(p._l[i].lastChild, n > 1 ? (n > 99 ? '99' : String(Math.floor(n))) : ''); }); }
  const plates = [], lids = [], corner = { w: 0, h: 0 };                // corner: map and purse, which plates must not slide under
  function plateNode() {
    const n = el('h-plate', N.world, 'button'); n.type = 'button'; n.dataset.h = 'target';
    const p = { n, name: el('h-plate-n', n, 'span'), uid: null, y: 0, tale: el('h-tale', n, 'span') }, b = el('h-plate-b', n, 'span'); p.g = el('ghost', b, 'i'); p.f = el('fill', b, 'i'); p.s = el('shield', b, 'i'); p.w = el('', el('h-wind', n, 'span'), 'i'); p.p = pips(n); p.sign = el('h-knack', null, 'span'); n.prepend(p.sign); plates.push(p); return p;
  }
  /* how much room his name takes: it is never cut, a long one goes on in a second line, and the plates keep clear of each other and of the edge by what is measured here */
  function sizeName(p, e) {
    const k = e.name + '|' + view.w + '|' + (MD.Meta.save.prefs.textSize | 0); if (p.key === k) return; p.key = k; text(p.name, e.name); const g = document.createRange(); g.selectNodeContents(p.name); p.nw = Math.ceil(g.getBoundingClientRect().width); p.nh = p.name.offsetHeight;
  }
  function stepPlates(run, dt) {
    const list = run && !run.ended ? run.enemies.filter(e => e.active && alive(e)) : [], placed = [], boss = list.find(e => e.boss) || list.find(e => e.champion);
    stepBoss(run, boss, dt);
    const small = view.w < 480, W = small ? 72 : 92, many = list.length > (small ? 2 : view.h < 420 ? 3 : 4), topPad = (boss ? (small ? 162 : view.w >= 900 ? 68 : view.h < 400 && view.w >= 840 ? 64 : 124) : small ? 66 : 72) + (boss && !N.bossL.hidden ? 38 : 0) + (boss && N.boss._cheavy ? 22 : 0) + (over.t > 0 ? wordH() : 0);
    const used = new Set(), rows = [];
    for (const e of list) { if (e === boss || /^(box|heap)$/.test(posed(e))) continue; const a = anchor(e); if (a) rows.push([e, a]); }
    rows.sort((x, y) => x[1].x - y[1].x);
    for (const [e, a] of rows) {
      let p = plates.find(q => q.uid === e.uid) || plates.find(q => q.uid == null && !used.has(q)) || plateNode();
      const fresh = p.uid !== e.uid; p.uid = e.uid; p.n._uid = e.uid; used.add(p); hide(p.n, false); const lit = wick && wick.uid === e.uid; if (lit && N.wick.parentNode !== p.n) p.n.prepend(N.wick);
      const on = run.hero.target === e.uid, named = !many || on || e.elite; hide(p.name, !named); if (named) sizeName(p, e); const wide = named ? Math.max(W, p.nw) : W, h = 15 + (named ? p.nh : 0) + (AIL.some(a => e.status && e.status[a] && e.status[a].t > 0) ? 22 : 0) + (lit ? 17 * Math.ceil(MD.Skin.unit()) + 2 : 0) + (stepSign(p, e) ? 24 : 0);
      if (fresh) { p.lag = e.hp / e.maxHp; const m = prefix(e), q = knack(e); attr(p.n, 'aria-label', 'Attack ' + e.name + ' first' + (m ? '. ' + m.says : '') + (q ? '. ' + q.says : '')); attr(p.n, 'data-tip', (m ? m.tip : '') + (q ? q.tip : '')); flag(p.n, 'elite', e.elite || e.champion); }
      flag(p.n, 'on', on && list.length > 1); flag(p.n, 'gone', e.phased);
      const f = e.hp / e.maxHp; p.lag = f > p.lag ? f : Math.max(f, p.lag - dt * 0.7); fill(p.f, f); fill(p.g, p.lag); fill(p.s, (e.shield || 0) / e.maxHp);
      fill(p.w, e.atk || 0); flag(p.w, 'hot', e.atk > 0.82); setPips(p.p, e.status);
      const word = tale(e); hide(p.tale, !word); flag(p.n, 'told', word); if (word) { text(p.tale, word.text); style(p.tale, '--c', word.color); }
      const half = word ? Math.max(wide, p.tale.offsetWidth) / 2 : wide / 2; let y = Math.max(topPad + h, a.y - 4); const x = clamp(a.x, half + 4, view.w - half - 4 - (y - h < corner.h ? corner.w + 8 : 0));
      for (let tries = 0; tries < 5; tries++) { const o = placed.find(q => Math.abs(q.x - x) < (q.wide + wide) / 2 + 4 && y > q.y - q.h - 2 && y - h < q.y + 2); if (!o) break; y = o.y - o.h - 4; if (y - h < topPad) { y = o.y + h + 4; } }
      flag(p.n, 'under', signAt && bann && SIGNS[bann.kind] && x + half > signAt.l - 4 && x - half < signAt.r + 4 && y - h < signAt.b + 4);      // nobody can read half a name beside a sign
      placed.push({ x, y, h, wide }); p.y = fresh ? y : p.y + (y - p.y) * Math.min(1, dt * 14);
      p.n.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(p.y) + 'px) translate(-50%,-100%)';
    }
    for (const p of plates) if (!used.has(p)) { p.uid = null; hide(p.n, true); }
    stepWord(run, placed, rows, topPad);
  }
  /* the word hangs over the middle of the crowd, above the highest of their bars: while it is up the bars keep that much further from the top */
  const wordH = () => (N.word.offsetHeight || 28) + 6;
  function stepWord(run, placed, rows, top) {
    if (over.t > 0) over.t -= flow; const him = over.fell, on = over.t > 0 && (him || run.enemies.some(e => !e.dead && over.uids.includes(e.uid))) && !run.ended && !MD.DraftUI.up && (!run.draft || him) && !run.encounter && !(bann && SIGNS[bann.kind]); if (!on) return hide(N.word, true); let x = 0, n = 0, y = 1e9; for (const [e, a] of rows) if (over.uids.includes(e.uid)) { x += a.x; n++; } const a0 = him && anchor(him); if (a0) { x = a0.x; n = 1; y = a0.y; } for (const q of placed) y = Math.min(y, q.y - q.h); if (!n) x = view.w / 2, n = 1; if (y > 1e8) y = Math.max(top + 8, view.h * 0.3);
    hide(N.word, false); const h = wordH(), half = N.word.offsetWidth / 2 + 6; y = Math.max(top - h, y - h - 2); x = clamp(x / n, half, view.w - half - (y < corner.h ? corner.w + 8 : 0)); if (over.y == null || over.shown !== over.uids) { over.y = y; over.shown = over.uids; } else over.y += (y - over.y) * 0.2;
    N.word.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(over.y) + 'px) translateX(-50%)'; style(N.word, 'opacity', String(Math.round(clamp(over.t / 0.25, 0, 1) * 10) / 10));
  }
  /* ---------- patience. Every fight has so many seconds (run.patience, js/sim.js), then they hit harder and harder. A candle by the bar of the boss, or by the foremost of them, burns through the last TALLOW of these;
     once it is out it says how much harder. A fight that will be over before that has no candle. One line when it is lit, one when it goes out ---------- */
  const TALLOW = 15; let wick = null; const snuff = () => { hide(N.wick, true); flag(N.boss, 'wick', false); flag(N.boss, 'out', false); };      // the bar takes its room back
  function stepWick(run) {
    const left = run.ended || run.encounter ? null : run.patience; if (left == null || left > TALLOW) { wick = null; return snuff(); }
    const act = run.enemies.filter(e => e.active && !e.dead), boss = act.find(e => e.boss) || act.find(e => e.champion);
    if (!wick) { if (left > 0 && act.reduce((s, e) => s + e.hp + (e.shield || 0), 0) < run.dps * left * 0.7) return snuff(); wick = { said: 0, late: 0, uid: null }; }
    const want = left > 0 ? 1 : 2; if (wick.said < want) { wick.late = wick.turn === want ? wick.late + flow : 0; wick.turn = want; if (grumble(run, boss, want < 2 ? 'They are losing patience.' : 'Patience is gone. Every second hurts more.', wick.late > 3)) wick.said = want; }
    if (boss) { wick.uid = null; if (N.wick.parentNode !== N.bossB) N.bossB.append(N.wick); }
    else { const free = act.filter(e => !e.phased && !/^(box|heap)$/.test(posed(e))), far = e => Math.hypot(e.x - run.hero.x, e.y - run.hero.y); if (!free.some(e => e.uid === wick.uid)) { const e = free.find(q => q.uid === run.hero.target) || free.sort((a, b) => far(a) - far(b))[0]; wick.uid = e ? e.uid : null; } }
    const k = Math.ceil(MD.Skin.unit()), out = left <= 0, hard = Math.pow(1.1, -left); hide(N.wick, !boss && wick.uid == null); flag(N.boss, 'wick', boss); flag(N.boss, 'out', boss && out); flag(N.wick, 'out', out); hide(N.hard, !out || hard < 1.05); if (out) text(N.hard, '×' + (hard < 10 ? hard.toFixed(1) : fmt(Math.round(hard))));
    candle(N.wax, out ? 0 : Math.max(1, Math.ceil(left / TALLOW * 9)), calm() ? 0 : Math.floor(run.time * 5) % 2); style(N.wax, 'width', 9 * k + 'px'); style(N.wax, 'height', 17 * k + 'px');
  }
  /* did anybody hear it? Under the bar of somebody who talks it waits for his own words, but not for ever */
  function grumble(run, boss, t, now) { if (boss && (boss.boss || boss.office)) { if (said.t > 0 && !said.low && !now) return false; bossSay(t, 3.4, true); return true; } remark(t); return !!next && next.text === t || now; }
  /* 9 x 17: a dish, so many rows of wax and a flame in two pictures, or a stub that smokes */
  const FLAME = [['..#..', '..o..', '.oo..', '.oyo.', '..y..'], ['..o..', '..oo.', '.oyo.', '.oyo.', '..y..']], SMOKE = [['.s...', '..s..', '..s..', '.s...', '..s..'], ['..s..', '...s.', '..s..', '..s..', '.s...']], TINT = { '#': '#e2533a', o: '#f59a3c', y: '#fff0b0', s: '#a8988e' };
  function candle(c, h, frame) {
    const key = h + '/' + frame; if (c._as === key) return; c._as = key; if (c.width !== 9) { c.width = 9; c.height = 17; } const g = c.getContext('2d'), box = (x, y, w, q, col) => { g.fillStyle = col; g.fillRect(x, y, w, q); }; g.clearRect(0, 0, 9, 17); const wax = h || 1, top = 15 - wax;
    box(1, 14, 7, 3, '#0e080b'); box(0, 15, 9, 1, '#0e080b'); box(1, 15, 7, 1, '#a88a5a'); box(2, 14, 5, 1, '#c8aa74'); box(2, top - 1, 5, wax + 1, '#0e080b'); box(3, top, 3, wax, h ? '#e6d7b8' : '#8d7d6c'); if (h) { box(5, top, 1, wax, '#b89c72'); if (h > 3) box(3, top + 1, 1, 2, '#fff6de'); } box(4, top - 1, 1, 1, '#2b1a16');
    (h ? FLAME : SMOKE)[frame].forEach((r, y) => [...r].forEach((q, x) => { if (TINT[q]) box(x + 2, top - 6 + y, 1, 1, TINT[q]); }));
  }
  let bossLag = 1, bossUid = null, said = { t: 0, text: '', hot: false }, flow = 0 /* seconds since the last picture, none while he stands still */;
  /* ---------- what the word before a name means. The first times it is met the sentence stands under the plate or the bar for a moment, afterwards it is a tip. One at a time ---------- */
  const TOLD = 2, TELL = 3, tales = new Map(), words = {}; let telling = null;
  function prefix(e) {
    const m = e && e.elite && D.eliteMods && D.eliteMods[e.elite], w = m && UI.TRAITS && UI.TRAITS[m.trait]; if (!w) return null;
    return words[e.elite] || (words[e.elite] = { id: m.id, color: m.color, says: m.name + ': ' + w.charAt(0).toLowerCase() + w.slice(1), tip: '<h3>' + esc(m.name) + '</h3><p>' + esc(w) + '.</p>' });
  }
  /* and the trick he knows (js/data/tricks.js): the same sentence, and a sign over his name for as long as he stands. While he counts the sign is the number */
  function knack(e) { const t = e && e.trick && D.tricks && D.tricks[e.trick]; return t ? words['+' + t.id] || (words['+' + t.id] = { id: t.id, trick: true, color: t.color, says: t.name + ': ' + t.says, tip: '<h3>' + esc(t.name) + '</h3><p>' + esc(t.fact) + '.</p>' }) : null; }
  function stepSign(p, e) {
    const m = MD.TrickArt ? knack(e) : null, k = m ? m.id + '/' + (e.tell || '') : ''; if (p.sign._k !== k) { p.sign._k = k; hide(p.sign, !m); if (m) html(p.sign, e.tell ? '<b style="color:' + m.color + '">' + e.tell + '</b>' : MD.TrickArt.html(m.id, m.color)); } return m;
  }
  /* what is to be said about him right now, or null. It counts as told once it could be read */
  const tipKey = m => (m.trick ? 'trick-' : 'elite-') + m.id;
  function tale(e) {
    let q = tales.get(e.uid);
    if (q === undefined) { const S = MD.Meta.save.seenTips, m = [prefix(e), knack(e)].find(m => m && (S[tipKey(m)] || 0) < TOLD); if (!m) q = null; else if (telling && telling.t > 0 && T - telling.seen < 0.3) return null; else q = { text: m.says, color: m.color, key: tipKey(m), t: TELL, seen: 0 }; tales.set(e.uid, q); }
    if (!q || q.t <= 0) return null; q.t -= flow; q.seen = T; telling = q;
    if (!q.told && q.t < TELL - 1.3) { q.told = true; const S = MD.Meta.save.seenTips; S[q.key] = (S[q.key] || 0) + 1; MD.Meta.persist(); }
    return q.t > 0 ? q : null;
  }
  /* one short line under the bar: what he is doing to you. low: a knock does not talk over something worth knowing */
  function bossSay(t, sec, hot, low, uid) { if (low && said.t > 0 && !said.low) return; said = { t: sec, text: t, hot: !!hot, low: !!low, fresh: !!t, uid }; }
  function stepSay(run, e, dt) {
    const k = keeper(e), talks = k || e.boss || !!e.office, word = talks ? null : tale(e); hide(N.bossL, !talks && !word); flag(N.boss, 'keep', k); style(N.bossL, '--c', word ? word.color : ''); flag(N.bossL, 'word', word); if (said.uid != null && said.uid !== e.uid) said.t = 0; const last = k && !!D.enemies[e.id].last; for (const n of N.notch) hide(n, !last); if (!talks) { said.t = 0; if (word) text(N.bossL, word.text); return; }
    if (said.t > 0) said.t = said.t > 12 && !e.phased ? 0 : said.t - flow; const on = said.t > 0; text(N.bossL, on ? said.text : ''); flag(N.bossL, 'hot', on && said.hot); if (said.fresh) { said.fresh = false; N.bossL.classList.remove('said'); if (!calm()) { void N.bossL.offsetWidth; N.bossL.classList.add('said'); } }
  }
  /* the blow he is winding up for: its name on a bar that fills in the colour of the element, and for a moment what became of it. aim: the same for the two keepers who announce theirs */
  let after = null, aim = null; const HEAVY = '#e8b45c', hueOf = t => (t && t !== 'phys' && UI.TYPE[t] ? UI.TYPE[t].color : HEAVY);
  function stepMove(run, e) {
    if (aim) { const at = aim.at == null ? aim.from : aim.at; aim.at = run.time; if (e.status && e.status.stun && e.status.stun.t > 0) aim.from += run.time - at; }      // stunned he does not count on either
    if (aim && (aim.uid !== e.uid || run.time - aim.from > aim.dur + 0.3)) aim = null; if (after && (after.uid !== e.uid || (after.t -= flow) <= 0)) after = null;
    const m = e.move || (aim ? { name: aim.name, t: (run.time - aim.from) / aim.dur } : null), a = m ? null : after; if (e.move) after = { uid: e.uid, part: e.move.t, t: 0.2, name: e.move.name, type: e.move.type, how: 'gone' };
    const on = !!m || !!a && a.how !== 'gone'; hide(N.move, !on); flag(N.boss, 'heavy', on); if (!on) return;
    text(N.moveN, (m || a).name); style(N.moveF, 'transform', 'scaleX(' + (m ? clamp(m.t || 0, 0, 1) : a.part).toFixed(3) + ')'); style(N.move, '--c', hueOf((m || a).type)); flag(N.move, 'hot', !!m && m.t > 0.75); flag(N.move, 'hit', !!a && a.how === 'hit'); flag(N.move, 'broken', !!a && a.how === 'broken');
  }
  function stepBoss(run, e, dt) {
    hide(N.boss, !e); flag(N.play, 'has-boss', e); if (!e) { bossUid = null; return; }
    const f = e.hp / e.maxHp; if (bossUid !== e.uid) { bossUid = e.uid; bossLag = f; const o = office(e); text(N.bossN, o || e.name); flag(N.bossN, 'long', (o || e.name).length > 23); text(N.bossT, o ? e.name + ', ' + epithet(e) : epithet(e)); const m = prefix(e); attr(N.bossN, 'data-tip', m ? m.tip : ''); flag(N.boss, 'talks', e.boss || e.office); }
    const room = e.uid + '|' + N.bossN.textContent + '|' + view.w + 'x' + view.h + '|' + N.boss.classList.contains('wick') + N.boss.classList.contains('out') + (MD.Meta.save.prefs.textSize | 0); if (N.boss._room !== room) { N.boss._room = room; flag(N.boss, 'tight', false); flag(N.boss, 'tight', N.bossN.scrollWidth > Math.min(N.bossN.clientWidth, N.boss.clientWidth) + 1); }      // his name is never cut: a very long one takes the place of the number, or two small lines on a phone
    bossLag = f > bossLag ? f : Math.max(f, bossLag - dt * 0.35);
    fill(N.bossF, f); fill(N.bossG, bossLag); fill(N.bossS, (e.shield || 0) / e.maxHp); text(N.bossH, fmt(Math.ceil(e.hp))); text(N.bossM, ' / ' + fmt(e.maxHp)); fill(N.bossW, e.atk || 0); flag(N.bossW, 'hot', e.atk > 0.82); flag(N.boss, 'gone', e.phased); setPips(N.bossP, e.status); stepMove(run, e); stepSay(run, e, dt);
  }

  /* ================= bottom bars, abilities, effects ================= */
  let lifeLag = 1;
  function stepBars(run, dt) {
    const h = run.hero, f = h.hp / h.maxHp; lifeLag = f > lifeLag ? f : Math.max(f, lifeLag - dt * 0.5);
    fill(N.lifeF, f); fill(N.lifeG, lifeLag); fill(N.wardF, h.ward / Math.max(h.wardMax, h.maxHp)); flag(N.life, 'low', f < 0.35 && !run.ended);
    const life = fmt(Math.max(0, Math.ceil(h.hp))) + ' / ' + fmt(Math.ceil(h.maxHp)), ward = h.ward >= 1 ? '  +' + fmt(h.ward) : ''; text(N.lifeT, view.w < 480 && (life + ward).length > 17 ? life : life + ward);      // the ward has its own strip on the bar
    fill(N.manaF, h.mana / Math.max(1, h.manaMax)); text(N.manaT, fmt(Math.floor(h.mana)) + (view.w >= 480 ? ' / ' + fmt(Math.floor(h.manaMax)) : ''));
    fill(N.xp, h.xp / Math.max(1, h.xpNext)); text(N.levelB, String(h.level));
    hurtFlash = Math.max(0, hurtFlash - dt * 2.4); style(N.flash, 'opacity', (Math.max(hurtFlash * (calm() ? 0.4 : 0.8), f < 0.35 && !run.ended ? 0.35 : 0)).toFixed(2)); if (hurtFlash > 0 || f < 0.35) redden();
    const abil = h.abilities || []; N.abil._n = abil.length; flag(N.bot, 'many', abil.length > 5);      // no room beside so many: the effects get a row of their own
    for (let i = 0; i < Math.max(abil.length, N.abils.length); i++) {
      const a = abil[i]; let n = N.abils[i];
      if (!n) { n = N.abils[i] = el('h-ab', N.abil); n.pic = el('h-ab-i', n, 'span'); n.cd = el('h-ab-c', n, 'span'); n.num = el('', n, 'b'); }
      hide(n, !a); if (!a) continue;
      if (n._id !== a.id + a.level || n._d !== a._d) {
        n._id = a.id + a.level; n._d = a._d; const d = a._d || (D.abilities && D.abilities[a.id]) || { name: a.id, icon: 'burst', desc: '' }, c = (UI.TYPE[d.dtype] || UI.TYPE.phys).color;
        n.mana = (d.mana || 0) * ((run.S && run.S.manaCost) || 1); html(n.pic, UI.icon(d.icon, 40, c)); style(n, '--c', c); n.dataset.tip = UI.abilityTip(d, a.level);
      }
      const left = a.cdMax > 0 ? clamp(a.cd / a.cdMax, 0, 1) : 0; style(n.cd, '--q', Math.round(left * 22) / 22 * 100 + '%'); text(n.num, a.hid ? '?' : a.cd >= 1 ? String(Math.ceil(a.cd)) : ''); flag(n, 'hid', a.hid); flag(n, 'cool', a.cd > 0.02);
      const ready = a.cd <= 0.02; if (ready !== n.ready) { if (ready && n.ready === false && !calm()) { n.classList.remove('ping'); void n.offsetWidth; n.classList.add('ping'); } n.ready = ready; }
      flag(n, 'poor', h.mana < n.mana && !(run.S && run.S.ks_bloodPrice));
    }
    const fl = h.flask || { n: 0, max: 0 }; hide(N.flask, !fl.max); if (fl.max) { text(N.flask.lastChild, String(fl.n)); flag(N.flask, 'dry', !fl.n); }
  }
  /* effects: good first, then what is being done to you */
  function stepFx(run) {
    const h = run.hero, cap = view.w < 480 ? 5 : 9, list = [];
    for (const b of h.buffs || []) list.push({ k: b.id, name: b.name, icon: b.icon || 'star', t: b.t, dur: b.dur, good: b.good !== false, n: b.stacks });
    for (const a of h.ailments || []) { const d = UI.AILMENTS[a.id] || { name: a.id, icon: 'skull', color: HURT }; list.push({ k: a.id, name: d.name, icon: d.icon, color: d.color, t: a.t, dur: a.dur, good: false, n: a.stacks }); }
    N.fx._n = Math.min(cap, list.length); for (let i = 0; i < Math.max(list.length, N.fxs.length); i++) {
      const f = i < cap ? list[i] : null; let n = N.fxs[i]; if (!f && !n) break;
      if (!n) { n = N.fxs[i] = el('h-fxi', N.fx); n.pic = el('', n, 'span'); n.num = el('', n, 'b'); n.st = el('', n, 'em'); }
      hide(n, !f); if (!f) continue;
      if (n._k !== f.k + f.good) { n._k = f.k + f.good; html(n.pic, UI.icon(f.icon, 20, f.color || (f.good ? '#63d3b4' : HURT))); flag(n, 'ill', !f.good); }
      const tip = '<h3>' + esc(f.name || f.k) + '</h3>'; if (n._tip !== tip) { n._tip = tip; n.dataset.tip = tip; }
      text(n.num, f.t > 0 && f.t < 600 ? String(Math.ceil(f.t)) : ''); text(n.st, f.n > 1 ? String(Math.floor(f.n)) : ''); style(n, '--q', Math.round(clamp(f.t / (f.dur || 1), 0, 1) * 13) / 13 * 100 + '%');
    }
  }
  const SCHOOL = { rarity: r => (MD.RARITIES[r] || MD.RARITIES[0]).color };
  function stepBoons(run) {
    const ids = Object.keys(run.boons || {}).filter(id => run.boons[id] > 0), n = ids.reduce((s, id) => s + run.boons[id], 0), lent = run.lent || {}; ids.sort((a, b) => (lent[a] ? 1 : 0) - (lent[b] ? 1 : 0)); hide(N.boons, !ids.length); if (!ids.length) { hide(N.list, true); return; }      // the one somebody has taken stands last, where it is always seen
    const show = view.w < 480 ? (N.abil.childElementCount > 5 ? 1 : 2) : view.w < 720 || N.abil.childElementCount > 5 ? 4 : 7, key = ids.map(i => i + run.boons[i] + (lent[i] ? '-' : '')).join() + show + SCHOOL.rarity(1); if (N.boons._key === key) return; N.boons._key = key;
    N.boons.setAttribute('aria-label', n + ' boons, show them');
    html(N.boons, ids.slice(-show).map(id => { const b = (D.boons && D.boons[id]) || { name: id, icon: 'star', rarity: 0 }; return '<span class="h-bn' + (lent[id] ? ' lent' : '') + '" style="--c:' + SCHOOL.rarity(b.rarity) + '"' + UI.tip(boonHtml(b, run.boons[id]) + (lent[id] ? '<p>' + LENT + '</p>' : '')) + '>' + UI.icon(b.icon, 20, SCHOOL.rarity(b.rarity)) + notch(b.rarity) + (run.boons[id] > 1 ? '<b>' + run.boons[id] + '</b>' : '') + (lent[id] && MD.TrickArt ? MD.TrickArt.html('borrow', D.tricks.borrow.color) : '') + '</span>'; }).join('') + (ids.length > show ? '<span class="h-more">+' + (ids.length - show) + '</span>' : ''));
    if (!N.list.hidden) drawBoonList(run);
  }
  const LENT = 'Somebody has one of these. You get it back when he falls.', boonMods = (b, n) => MD.DraftUI.mods(b, n);
  const boonHtml = (b, n) => '<h3>' + esc(b.name) + (n > 1 ? ' x' + n : '') + '</h3><p>' + (MD.RARITIES[b.rarity] || MD.RARITIES[0]).name + '</p>' + boonMods(b, n);
  function drawBoonList(run) {
    const ids = Object.keys(run.boons).filter(id => run.boons[id] > 0).sort((a, b) => ((D.boons[b] || {}).rarity || 0) - ((D.boons[a] || {}).rarity || 0));
    html(N.list, '<header><h3>Boons this descent</h3><button type="button" class="x" data-h="list-x" aria-label="Close">&times;</button></header><div>' + ids.map(id => { const b = D.boons[id]; return b ? '<div class="h-li" style="--c:' + SCHOOL.rarity(b.rarity) + '">' + UI.icon(b.icon, 30, SCHOOL.rarity(b.rarity)) + '<div><b>' + esc(b.name) + (run.boons[id] > 1 ? ' <span>x' + run.boons[id] + '</span>' : '') + '</b>' + notch(b.rarity, true) + boonMods(b, run.boons[id]) + (run.lent && run.lent[id] ? '<p>' + LENT + '</p>' : '') + '</div></div>' : ''; }).join('') + '</div>'); fitBoons();
  }
  /* it covers the boards it reaches as a whole, and ends after a whole boon. An arrow says when there are more of them */
  function fitBoons() {
    const box = N.list.lastChild, slim = view.w < 640; N.list.style.width = slim ? '' : clamp(Math.ceil(H.getBoundingClientRect().right - N.pause.getBoundingClientRect().left) - 9, 330, 440) + 'px'; box.style.maxHeight = ''; const room = box.clientHeight;
    if (box.scrollHeight > room + 1) { let h = 0; for (const n of box.children) { const b = n.offsetTop + n.offsetHeight - box.offsetTop; if (b > room) break; h = b; } if (h) box.style.maxHeight = h + 'px'; } moreBoons();
  }
  function moreBoons() { const b = N.list.lastChild; if (b) N.list.classList.toggle('more', b.scrollHeight - b.clientHeight - b.scrollTop > 14); }

  /* ================= slow things: depth, purse, speed, map ================= */
  function stepSlow(run) {
    const left = run.enemies.filter(alive).length, total = Math.max(1, floorKills + left), b = (D.biomes || [])[run.biome];
    drawFinds(run); const r = N.map.parentElement; corner.w = r.offsetWidth; corner.h = r.offsetHeight + 12; edges();
    text(N.floor, String(run.floor)); flag(N.floor, 'long', run.floor > 99); text(N.biome, b ? b.name : ''); if (N.biome._for !== run.map) { N.biome._for = run.map; const t = b ? '<h3>' + esc(b.name) + '</h3><p>' + esc(b.desc || '') + '</p>' : ''; attr(N.biome, 'data-tip', t); } const rule = ruleOf(run); hide(N.rule, !rule); if (rule && N.rule._id !== rule.id) { N.rule._id = rule.id; html(N.rule, UI.icon(rule.icon, 20, '#e8b45c') + '<span>' + esc(rule.name) + '</span>'); N.rule.dataset.tip = EU() ? EU().ruleTip(rule) : '<p>' + esc(rule.desc) + '</p>'; N.rule.setAttribute('aria-label', 'House rule: ' + rule.name + '. ' + rule.desc); } fill(N.prog, floorKills / total); flag(N.stairs, 'open', !left);
    text(N.left, left ? left + ' left on this floor' : 'The stairs are clear'); stepErrand(run);
    MD.KnownUI.step(run); const held = !!MD.App.paused; pausedAs = held; text(N.pauseT, held ? 'Carry on' : 'Pause'); attr(N.pause, 'aria-label', held ? 'Carry on' : 'Pause');
    hide(N.climb, MD.Meta.save.runs < CLIMB_FROM); flag(N.climb, 'sure', climbArm > 0); text(N.climbT, climbArm > 0 ? SURE : 'Climb out'); attr(N.climb, 'aria-label', climbArm > 0 ? SURE + ' Press again to climb out' : 'Climb out'); boards();
  }
  /* where the boards end: numbers stay below them, the board of a guest or of the night hangs under the corner, and messages stand on top of the abilities */
  function edges() {
    const v = H.getBoundingClientRect(), box = (n, more) => { const b = n.getBoundingClientRect(); if (b.width) lids.push({ l: b.left - v.left, r: b.right - v.left, b: b.bottom - v.top + (more || 0) }); return b; }; lids.length = 0; const d = box(N.floor.parentNode); if (signAt && bann && SIGNS[bann.kind] && (Math.abs(bann.beside - d.right) > 2 || bann.bar !== N.play.classList.contains('has-boss'))) { seatSign(); hang(); } box(N.ctl); if (!N.boss.hidden) box(N.bossB, 10);
    style(H.parentNode, '--corner', Math.round(d.bottom - v.top + 8) + 'px'); const a = N.abil.getBoundingClientRect(), x = N.fx._n && N.bot.classList.contains('many') ? N.fx.getBoundingClientRect() : a, top = Math.min(a.height ? a.top : 1e9, x.height ? x.top : 1e9); style(document.documentElement, '--feet', top < 1e9 ? Math.round(innerHeight - top + 8) + 'px' : '');
  }
  /* what a keeper has asked of him, in one line under the name of the floor. Not on a low screen, and not where the sign would leave the bar of a boss no room: the sign's width with the line in it is kept, or the two would take turns */
  function stepErrand(run) {
    const v = MD.ErrandsUI && !run.ended && run.errand, n = N.errand, sign = N.floor.parentNode, short = view.w < 660; if (!v || view.h < 400) return hide(n, true); const line = MD.ErrandsUI.line(v, short), key = v.icon + line + view.w + '/' + run.floor;
    if (n._key !== key) { n._key = key; html(n, UI.icon(v.icon || 'scroll', 20, '#e8b45c') + '<span>' + esc(line) + '</span>'); attr(n, 'data-tip', MD.ErrandsUI.tip(v)); attr(n, 'aria-label', 'Errand: ' + MD.ErrandsUI.line(v)); n._wide = 0; hide(n, false); }
    if (!n._wide && sign.offsetWidth && n.offsetWidth) n._wide = sign.offsetLeft + sign.offsetWidth; hide(n, !N.boss.hidden && N.ctl.offsetLeft - n._wide < 340);
  }
  /* what is in the sack from this descent, best first */
  function drawFinds(run) {
    const l = run.loot.items || []; hide(N.finds, !l.length); if (!l.length) return;
    if (N.finds._n === l.length && N.finds._run === run) return; N.finds._n = l.length; N.finds._run = run;
    html(N.finds, l.slice().sort((a, b) => b.rarity - a.rarity).slice(0, 3).map(i => '<span class="h-got"><img src="' + UI.itemUrl(i) + '" alt="' + esc(UI.itemName(i)) + '" title="' + esc(UI.itemName(i)) + '" style="--c:' + MD.RARITIES[i.rarity].color + '">' + notch(i.rarity) + '</span>').join('') + (l.length > 3 ? '<b>+' + (l.length - 3) + '</b>' : ''));
  }
  function stepPurse(run, dt) {
    const go = (k, v, n) => { const s = shownPurse; const d = v - s[k]; s[k] = Math.abs(d) < 0.5 ? v : s[k] + d * Math.min(1, dt * 7); text(n.lastChild, fmt(Math.floor(s[k]))); };
    go('m', run.loot.marrow, N.marrow); go('g', run.loot.gold, N.gold);
  }
  function drawMap(run) { if (run.map) MD.Minimap.draw(N.map, run, Math.round(N.map.clientWidth / MD.Skin.unit())); }

  /* ================= between descents ================= */
  const EPITAPHS = {
    any: ['Dug {kills} graves. The next was a perfect fit.', '{by} sends no regrets.', 'Went to see about a noise. It was {by}.', 'Last words: “It is only {by}.”', 'Knew the risks. Had written them down somewhere.', 'Told {by} to form a queue. It did not.', 'Survived by {kills} fewer things than usual.', 'Here lies a professional. Mostly here.', 'Gone down in the world. Floor {floor}, to be exact.', 'Asked for a quiet plot. Got floor {floor}.', 'It was going so well.', 'Met {by}. It was mutual, briefly.'],
    none: ['Killed nothing. Was nonetheless killed.', 'A short visit, badly received.', 'Came. Saw {by}. That was all.', 'The spade is barely used. One owner.'],
    beast: ['Eaten, in part, by {by}.', 'Fed the animals. Do not feed the animals.', 'It only wanted to play. Then it wanted seconds.'],
    undead: ['Outworked by someone already dead.', '{by} has been doing this longer.', 'Lost an argument about who was buried here.'],
    construct: ['Flattened by {by}. Closed casket.', 'Stone does not get tired. Noted too late.'],
    heretic: ['Converted, abruptly.', '{by} offered a prayer. It worked.'],
    aberration: ['Cause of death: too many eyes, wrong places.', '{by}. There is no kinder way to put it.'],
    demon: ['Went to hell. Found the queue moved quickly.', '{by} collected on time.'],
    boss: ['{by} has seen better. {by} has seen many.', 'Got as far as {by}. People will say that at the wake.', 'Asked to see whoever was in charge.'],
    trap: ['Watched for monsters. Stepped on the floor.', 'The floor won.'],
    left: ['Walked out with {marrow} marrow. The hole has been told to expect a return visit.', 'Occupant temporarily above ground.', 'Not today. Space held at no charge.']
  };
  function epitaph(s) {
    if (s.fault && MD.Rescue) return MD.Rescue.epitaph(s);      // broken off (js/ui/app.js)
    if (s.back && MD.BackUI) return MD.BackUI.words(s);
    if (s.by && s.by.id === 'sunrise' && MD.ExhumeUI) return MD.ExhumeUI.sunrise(s);
    if ((s.turned || s.won) && EU()) return EU().epitaph(s); if (s.guest && MD.GuestUI) return MD.GuestUI.epitaph(s);
    try { const l = MD.Epitaphs && MD.Epitaphs.pick && MD.Epitaphs.pick(s); if (l) return l; } catch (x) { console.warn('Marrowdeep: no new words for the stone, the old ones will do.', x); }
    const by = s.by, e = by && D.enemies && D.enemies[by.id], pool = s.left ? EPITAPHS.left : !by || !e ? (by && /trap|spike/i.test((by.id || '') + by.name) ? EPITAPHS.trap : EPITAPHS.any.slice(4, 5).concat(EPITAPHS.any.slice(7, 11))) : e.boss ? EPITAPHS.boss : !s.kills ? EPITAPHS.none : EPITAPHS.any.concat(EPITAPHS[e.family] || [], EPITAPHS[e.family] || []);
    const line = pool[Math.floor(MD.rng((s.seed || 1) + s.kills * 31 + s.floor * 7)() * pool.length)], name = by ? by.id === 'you_before' ? 'Somebody you were' : by.name : 'Something', lower = /^(Somebody|Whoever) /.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : /^(The|a|an) /.test(name) || e && e.boss ? name : 'a ' + name.toLowerCase().replace(/^an? /, ''), n2 = /^a [aeiou]/.test(lower) ? lower.replace('a ', 'an ') : lower;
    return line.replace(/(^|[.!?“] ?)\{by\}/g, (m, p) => p + n2.charAt(0).toUpperCase() + n2.slice(1)).replace(/\{by\}/g, n2.replace(/^The /, 'the ')).replace('{kills}', fmt(s.kills)).replace('{floor}', s.floor).replace('{marrow}', fmt(s.marrow));
  }
  /* what the tree offers next: affordable nodes, or the cheapest one still out of reach */
  function treeHint() {
    const M = MD.Meta, t = D.tree; if (!M || !t || !M.buyable) return null; const ids = M.buyable() || [], marrow = M.save.marrow;
    const sorted = ids.map(id => t.nodes[id]).filter(Boolean).sort((a, b) => ({ keystone: 3, ability: 2.5, notable: 2 }[b.type] || 1) - ({ keystone: 3, ability: 2.5, notable: 2 }[a.type] || 1) || M.nodeCost(b.id) - M.nodeCost(a.id));
    if (sorted.length) return { ok: true, n: sorted.length, list: sorted.slice(0, 3) };
    let best = null, bc = Infinity;
    for (const id in t.nodes) { const n = t.nodes[id], r = M.nodeRank(id); if (n.type === 'root' || !r && !M.nodeOpen(id)) continue; const c = M.nodeCost(id); if (isFinite(c) && c > marrow && c < bc) { bc = c; best = n; } }
    return best ? { ok: false, node: best, need: Math.ceil(bc - marrow) } : null;
  }
  /* things he had never held before (js/finds.js) */
  const newInBook = s => { try { return (MD.Finds && MD.Finds.newIn && MD.Finds.newIn(s) || []).filter(i => i && i.type); } catch (e) { return []; } };
  const RECORDS = { floor: 'deepest floor', kills: 'most kills', marrow: 'most marrow', hit: 'hardest hit', time: 'longest descent' };
  const count = (n, w) => (n < 1e6 ? Math.round(n).toLocaleString('en-US') : fmt(n)) + ' ' + w + (n === 1 ? '' : 's');
  const few = l => l.length > 4 ? l.slice(0, 3).join(', ') + ' and ' + (l.length - 3) + ' more' : l.join(', ');
  /* ---------- what killed him (js/cause.js): one card on top of the board. A press unfolds what hurt him and where to look ---------- */
  function whyCard(s) {
    const c = s.cause; if (!c || s.left) return ''; const G = MD.Guide, e = D.enemies && D.enemies[c.by], l = c.look, stat = l && l.tab === 'hero' && MD.STATS[l.id], met = e && MD.Meta.bestiary(c.by).kills > 0;
    let pic = ''; try { pic = e && MD.Sprites ? MD.Sprites.url(c.by) : ''; } catch (x) { /* the icon will do */ }
    const to = stat && G.open('hero') ? ['hero', l.id, 'Look at ' + (stat.unit === 'flag' ? stat.name : stat.name.toLowerCase())] : met && G.open('bestiary') ? ['bestiary', c.by, 'Look it up in the bestiary'] : null;
    const bar = b => { const t = UI.TYPE[b[0]]; return '<div><dt>' + (t ? t.name : 'nothing stops it') + '</dt><dd style="--fill:' + (t ? t.color : '#cdb8a4') + '">' + UI.bar(b[1] / 100) + '<b>' + b[1] + '%</b></dd></div>'; };
    return '<div class="h-why"><button type="button" class="h-hint" data-h="why" aria-expanded="false" aria-controls="h-why-m"><span class="why-f">' + (pic ? '<img src="' + pic + '" alt="">' : UI.icon(c.by === 'sunrise' ? 'sun' : 'trap', 40, '#cdb8a4')) + '</span><span><b>' + esc(c.head) + '</b>' + esc(c.how + (c.help ? ' ' + c.help : '')) + '</span></button>' +
      '<div class="why-m" id="h-why-m" hidden><h5>' + (c.whole ? 'What hurt you on the way down' : 'What hurt you in that fight') + '</h5><dl>' + c.bars.map(bar).join('') + '</dl>' + (to ? '<button type="button" class="btn small" data-h="look" data-v="' + to[0] + '" data-id="' + esc(to[1]) + '">' + esc(to[2]) + '</button>' : '') + '</div></div>';
  }
  function unfold(b) {
    const m = b.nextElementSibling, on = m.hidden, A = MD.App; m.hidden = !on; b.setAttribute('aria-expanded', on); MD.Guide.touched(true); if (!on) return;
    if (A.autoIn != null && A.autoIn < 12) A.autoIn = 12;       // time to read it
    const foot = N.sum.querySelector('footer').offsetHeight, box = b.parentNode.parentNode, low = m.getBoundingClientRect().bottom, room = Math.min(H.getBoundingClientRect().bottom - foot, box.getBoundingClientRect().bottom); if (low > room) (box.scrollHeight > box.clientHeight + 1 ? box : N.sum).scrollTop += low - room + 6;
  }
  /* the row of the Hero page, or his place in the bestiary, unfolded and in sight */
  function lookUp(d) {
    const q = '#panels .pnl:not([hidden]) ', row = () => document.querySelector(q + '[data-act=' + (d.v === 'hero' ? 'stat' : 'beast') + '][data-id="' + d.id + '"]'), press = p => { if (p && p.getAttribute('aria-expanded') !== 'true') p.click(); }, all = () => press(document.querySelector(q + '[data-act=heroAll]'));
    const go = () => { UI.go(d.v); const bare = !row(); if (bare) all(); press(row()); if (bare) all(); const p = row(); if (p) p.scrollIntoView({ block: 'center' }); };      // a stat at nothing is only listed while it is unfolded, or while all of them are
    if (!MD.Guide.before(go, d.v)) go();
  }
  /* ---------- the first life only: what there is to get to. Only the next of them, and not on a day with better news ---------- */
  const MARKS = [[5, 4, 'Floor 5', 'has a warden on the door, and a new trade for you.'], [10, 9, 'Floor 10', 'has a boss on it. Once you have been there you start on floor 5, won or lost.'], [10, 10, 'Floor 10', 'still has its boss. You know the way now, so you start on floor 5.'], [20, 20, 'Clear floor 20', 'and you can be buried. You start over, but keep something for good.']];      // floor, up to which best depth it is still ahead
  function ahead(s) {
    const v = MD.Meta.save, best = v.maxFloorThisLife || 0; if (v.burials || v.exh && v.exh.level || s.place || s.stale || (s.items || []).length || (s.firsts || []).some(f => /^(boss|biome|mythic)$/.test(f.kind)) || MD.Meta.saved === false) return '';
    const m = MARKS.find(q => best <= q[1]); return m ? '<p class="h-next"><img src="' + shaft(best, m[0]) + '" alt="">' + '<span><b>' + m[2] + '</b> ' + m[3] + '</span></p>' : '';
  }
  /* the snail, when there is something new between the two of them (js/snail.js). For that one time in place of the line above, and it gives way like it */
  const slow = s => { const l = MD.Snail && MD.SnailArt ? MD.Snail.stone(s) : ''; return l ? '<p class="h-next h-snail"><img src="' + MD.SnailArt.url() + '" alt=""><span>' + esc(l) + '</span></p>' : ''; };
  /* a shaft with a lantern in it: how far down he got, and the ledge he has not seen yet */
  function shaft(best, mark) {
    const w = 16, h = 22, c = document.createElement('canvas'), g = c.getContext('2d'), r = MD.rng(77), p = (x, y, a, b, q) => { g.fillStyle = q; g.fillRect(x, y, a, b); }; c.width = w; c.height = h;
    p(0, 2, w, h - 2, '#3b2823'); for (let i = 0; i < 28; i++) p(r() * w | 0, 3 + (r() * (h - 4) | 0), 1 + (r() * 2 | 0), 1, r() < 0.5 ? '#4f372d' : '#2a1b18'); p(0, 2, w, 1, '#6b4c39');
    p(5, 2, 6, h - 4, '#0e080b'); p(4, 2, 1, h - 4, '#1c100e'); p(11, 2, 1, h - 4, '#5a4032'); for (let y = 5; y < h - 5; y += 3) p(6, y, 2, 1, '#4a342a');       // rungs
    p(3, h - 4, 10, 1, '#e8b45c'); p(3, h - 3, 10, 1, '#8a6430');                                                                                                                // the ledge
    const y = 3 + Math.round(MD.clamp(best / mark, 0, 0.92) * (h - 12)); p(7, y, 4, 5, '#5a3a1c'); p(8, y, 2, 1, '#8a8894'); p(8, y + 1, 2, 3, '#ffb24a'); p(8, y + 2, 1, 1, '#fff2c0');
    return c.toDataURL();
  }
  function drawSummary(s) {
    const hint = treeHint(), out = [], news = [], levels = s.levels || [], items = (s.items || []).slice().sort((a, b) => b.rarity - a.rarity), worn = new Set((s.equipped || []).map(i => i.uid)), ground = s.salvaged || { n: 0 };
    carving = { top: s.left ? 'Reserved for' : 'Here lies', name: whoami(), text: epitaph(s), foot: (s.turned || s.won) && EU() ? EU().foot(s) : s.back ? 'Away for ' + MD.BackUI.span(s.away) : (s.left ? 'Climbed out of floor ' : 'Fell on floor ') + s.floor + (s.where || ''), spare: !!s.left, seed: (s.seed || 1) + s.floor * 7 };
    out.push('<div class="tomb"><canvas role="img" aria-label="' + esc([carving.top, carving.name + '.', carving.text, carving.foot].join(' ')) + '"></canvas></div>');
    out.push('<div class="h-sum-b">' + whyCard(s) + '<dl class="haul' + (s.sigils > 0 ? ' four' : '') + '"><div class="m"><dt>Marrow' + (s.marrowBonus > 0 ? ', ' + fmt(s.marrowBonus) + ' from last rites' : '') + '</dt><dd>' + UI.icon('marrow', 40, '#f3d9b8') + '+' + fmt(s.marrow) + '</dd></div><div><dt>Gold</dt><dd>+' + fmt(s.gold) + '</dd></div>' + (s.back ? '' : '<div><dt>Killed</dt><dd>' + fmt(s.kills) + '</dd></div><div><dt>Lasted</dt><dd>' + MD.fmtTime(s.time) + '</dd></div>') + (s.sigils > 0 ? '<div><dt>Sigils</dt><dd>+' + fmt(s.sigils) + '</dd></div>' : '') + '</dl>');
    if ((s.turned || s.won) && EU()) out.push(EU().summary(s)); if (s.guest && MD.GuestUI) out.push(MD.GuestUI.summary(s));
    if (MD.ErrandsUI) out.push(MD.ErrandsUI.summary(s));
    if (MD.Meta.saved === false) out.push('<button type="button" class="h-hint lost" data-h="go" data-v="settings"><span><b>This page cannot keep your save</b>Copy it out before you leave</span>' + UI.icon('quill', 20, '#ef8168') + '</button>');
    if (hint && !hint.ok) out.push('<button type="button" class="h-hint' + (hint.ok ? ' ok' : '') + '" data-h="tree" data-id="' + esc((hint.ok ? hint.list[0] : hint.node).id) + '"><span>' + (hint.ok ? '<b>' + hint.n + (hint.n === 1 ? ' node' : ' nodes') + ' within reach</b>' + (hint.n > 1 ? 'Such as ' : '') + esc(hint.list[0].name) : '<b>' + fmt(hint.need) + ' more marrow</b>buys ' + esc(hint.node.name)) + '</span>' + UI.icon('arrowup', 20, hint.ok ? '#63d3b4' : '#8a7068') + '</button>');
    out.push(slow(s) || ahead(s));
    // finds are rare, so a few get their names read out; a windfall is a row of pictures
    const tip = i => UI.tip('<h3 style="color:' + MD.RARITIES[i.rarity].color + '">' + esc(UI.itemName(i)) + '</h3><ul>' + MD.Stats.html(MD.Items.mods(i)) + '</ul>'), pic = i => '<img src="' + UI.itemUrl(i) + '" alt="">' + notch(i.rarity), open = i => 'data-h="go" data-v="gear" style="--c:' + MD.RARITIES[i.rarity].color + '"' + tip(i);
    if (items.length) out.push('<h4>You came back with</h4><div class="h-loot">' + (items.length < 4 ? items.map(i => '<button type="button" class="h-find" ' + open(i) + '><span class="px">' + pic(i) + '</span><span><b>' + esc(UI.itemName(i)) + '</b><small>' + MD.RARITIES[i.rarity].name + ' ' + esc(MD.Items.baseName(i).toLowerCase()) + (worn.has(i.uid) ? ', now worn' : '') + '</small></span></button>').join('')
      : items.slice(0, 8).map(i => '<button type="button" class="px" ' + open(i) + ' aria-label="' + esc(UI.itemName(i)) + '">' + pic(i) + (worn.has(i.uid) ? '<i>worn</i>' : '') + '</button>').join('')) + '<span>' + [items.length > 8 ? 'and ' + (items.length - 8) + ' more' : '', ground.n ? MD.Meta.groundText(s) + ' ground into ' + fmt(ground.dust) + ' dust' : ''].filter(Boolean).join('. ') + '</span></div>');
    // short descents come round every half minute, so like news shares a line and the big things go first
    const firsts = s.firsts || [], of = k => firsts.filter(f => f.kind === k), recs = (s.records || []).filter(r => RECORDS[r]), sorted = recs.slice().sort((a, b) => (b === 'floor') - (a === 'floor')), met = of('beast');
    for (const f of of('mythic').concat(of('boss'), of('biome'))) news.push([{ boss: 'crown', biome: 'map', mythic: 'star' }[f.kind], '#d9b25f', f.text.replace(/\.$/, '')]);
    const book = newInBook(s); if (book.length) news.push(['book', '#d9b25f', 'New in the book: ' + few(book.map(UI.itemName)) + '.']);
    if (s.placeBest) news.push(['star', '#d9b25f', 'New record: deepest floor' + s.where]);
    const know = of('know'), full = know.filter(f => !/%$/.test(f.text)), more = know.filter(f => /%$/.test(f.text)); for (const f of full) news.push(['book', '#d9b25f', f.text.replace(/\.$/, '')]);      // js/core.js, cfg.knows
    if (recs.length) news.push(['star', '#d9b25f', (recs.length > 1 ? 'New records: ' : 'New record: ') + few(sorted.map(r => RECORDS[r]))]);
    const deeds = s.deeds || []; if (deeds.length) news.push([deeds.length > 1 ? 'tombstone' : deeds[0].icon, '#f3d9b8', (deeds.length > 1 ? deeds.length + ' deeds: ' : 'Deed: ') + few(deeds.map(d => d.name))]);
    if (s.bought && s.bought.ranks > 0) news.push(['root', '#a6d8c4', 'Bought ' + count(s.bought.nodes, 'node') + ', ' + count(s.bought.ranks, 'rank') + '.']);
    if (s.improved && s.improved.steps > 0) news.push(['anvil', '#cdb8a4', 'Improved what you wear ' + (s.improved.steps === 1 ? 'once' : count(s.improved.steps, 'time')) + '.']);
    if (met.length) news.push(['claw', '#cdb8a4', 'New in the bestiary: ' + few(met.map(f => f.name))]);
    for (const f of of('rank')) news.push(['book', '#cdb8a4', f.text.replace(/\.$/, '')]);
    if (more.length) news.push(['book', '#cdb8a4', 'You know them better: ' + few(more.map(f => f.text))]);      // js/core.js, cfg.knows
    const mason = MD.Epitaphs && MD.Epitaphs.hint && MD.Epitaphs.hint(s); if (mason) news.splice(4, 0, ['tombstone', '#cdb8a4', mason]);      // once in a save (js/data/letters.js)
    if (news.length) out.push('<ul class="h-news">' + news.slice(0, 5).map(n => '<li>' + UI.icon(n[0], 20, n[1]) + '<span>' + esc(n[2]) + '</span></li>').join('') + (news.length > 5 ? '<li class="more">and ' + (news.length - 5) + ' more thing' + (news.length > 6 ? 's' : '') + ' worth noting</li>' : '') + '</ul>');
    const chip = x => '<span>' + UI.icon(x.icon || 'star', 20) + esc(x.name) + ' <b>' + x.to + '</b>' + (x.to - x.from > 1 ? '<em>+' + (x.to - x.from) + '</em>' : '') + (x.way ? '<em class="ch-way">' + esc(x.way) + '</em>' : '') + '</span>';
    const ups = (s.vocation ? [Object.assign({ icon: (D.vocations[s.vocation.id] || {}).icon }, s.vocation)] : []).concat(s.abilities || [], levels);
    if (ups.length) out.push('<h4>You got better at</h4><div class="h-chips">' + ups.slice(0, 9).map(chip).join('') + (ups.length > 9 ? '<button type="button" data-h="go" data-v="disciplines">and ' + (ups.length - 9) + ' more</button>' : '') + '</div>');
    const near = hint && hint.ok ? hint.n : 0, up = near > 0;    // something to buy: lead with the tree
    out.push('</div><footer>' + (MD.ExhumeUI ? MD.ExhumeUI.picker() : '') + '<div class="h-ask"><button type="button" class="pxbtn" data-h="descend"><span class="vh">Run again. <i class="h-count">Back down the hole</i></span></button><button type="button" class="pxbtn' + (up ? ' up' : '') + '" data-h="tree"><span class="vh">Open skill tree. <i>' + (fmt(MD.Meta.save.marrow) + (up ? ' marrow to spend' : ' marrow banked')) + '</i></span></button></div><button type="button" class="pxbtn" data-h="auto"><span class="vh">Run again by itself</span></button></footer>');
    html(N.sum, out.join('')); N.sum.scrollTop = 0; N.count = N.sum.querySelector('.h-count'); N.auto = N.sum.querySelector('[data-h=auto]');
  }
  /* the line about the next landmark gives way when the cause, the haul, the finds and the news need the room. What he got better at may lie below the fold, as ever */
  let roomFor = '';
  function makeRoom() {
    const n = N.sum.querySelector('.h-next'); if (!n || !N.sum.clientHeight) return; const key = view.w + '/' + view.h; if (key === roomFor) return; roomFor = key; n.hidden = false; const l = N.sum.querySelectorAll('.h-sum-b>:is(.h-next,.h-news)');
    n.hidden = l[l.length - 1].getBoundingClientRect().bottom + N.sum.scrollTop > N.sum.getBoundingClientRect().bottom - N.sum.querySelector('footer').offsetHeight + 2;
    if (n.classList.contains('h-snail')) { carving.snail = !n.hidden; if (!n.hidden) MD.Snail.told(summaryFor); }      // only what could be read has been said
  }
  /* the stone is painted to fit the room there is, so it is cut again whenever that changes */
  let carving = null, cutFor = '';
  /* renamed while he stands before it */
  MD.bus.on('change', d => { if (!d || d.what !== 'name' || !summaryFor || !carving) return; carving.name = whoami(); cutFor = ''; const c = N.sum.querySelector('.tomb canvas'); if (c) c.setAttribute('aria-label', [carving.top, carving.name + '.', carving.text, carving.foot].join(' ')); });
  function carve() {
    makeRoom(); const box = N.sum.querySelector('.tomb'), c = box && box.firstChild, d = root.devicePixelRatio || 1, room = box ? Math.min(330, box.clientWidth) : 0, foot = N.sum.querySelector('footer'), tall = view.h - (foot ? foot.offsetHeight : 0) - 22, key = [room, tall, d, carving.snail].join('/'); if (!room || key === cutFor) return; cutFor = key;
    // as large as the width allows, then smaller until it stands clear of the buttons
    let k, t; for (const want of [3, 2, 1.5, 1.25, 1]) { if (want > (room >= 270 ? 3 : room >= 190 ? 2 : 1.5)) continue; const q = Math.max(1, Math.round(want * d)) / d; if (q === k || want > 1 && room / q < MD.PixelFont.slab(carving.name)) continue; k = q; t = MD.PixelFont.tomb(carving, Math.min(108, Math.floor(room / k))); if (t.h * k <= tall) break; }
    c.width = t.w; c.height = t.h; c.style.width = t.w * k + 'px'; c.style.height = t.h * k + 'px'; c.getContext('2d').drawImage(t.canvas, 0, 0);
  }
  const whoami = () => { if (MD.Name && MD.Name.text()) return MD.Name.text(); const v = MD.Meta && D.vocations && D.vocations[MD.Meta.save.voc]; return v ? (/^[aeiou]/i.test(v.name) ? 'an ' : 'a ') + v.name.toLowerCase() : 'a gravedigger'; };
  /* the board would not be drawn. What he brought, and the buttons, or he would sit there for ever */
  function plainStone(s) {
    carving = { top: '', name: '', text: '', foot: '' }; html(N.sum, '<div class="h-sum-b" style="grid-column:1/-1"><p>The mason has gone home, so there is no stone today. Floor ' + s.floor + ', +' + fmt(s.marrow) + ' marrow and +' + fmt(s.gold) + ' gold, all of it banked.</p></div><footer><div class="h-ask"><button type="button" class="pxbtn" data-h="descend"><span class="vh">Run again. <i class="h-count">Back down the hole</i></span></button><button type="button" class="pxbtn" data-h="tree"><span class="vh">Open skill tree. <i>' + fmt(MD.Meta.save.marrow) + ' marrow banked</i></span></button></div><button type="button" class="pxbtn" data-h="auto"><span class="vh">Run again by itself</span></button></footer>');
    N.count = N.sum.querySelector('.h-count'); N.auto = N.sum.querySelector('[data-h=auto]');
  }
  function stepSummary() {
    const A = MD.App, s = !cur && A && A.summary;
    if (!s) { if (summaryFor) { summaryFor = null; hide(N.sum, true); N.sum._h = null; } return; }
    if (summaryFor !== s) { summaryFor = s; try { drawSummary(s); } catch (e) { console.error(e); plainStone(s); } hide(N.sum, false); cutFor = roomFor = ''; }
    carve();
    const on = !!UI.prefs().autoDescend; text(N.count, on && A.autoIn != null ? 'In ' + Math.max(0, Math.ceil(A.autoIn)) + ' seconds' : MD.ExhumeUI ? MD.ExhumeUI.down() : 'Back down the hole'); attr(N.auto, 'aria-pressed', String(on)); ask(on);
  }
  /* the question at the end: two boards, the brighter one for what there is most reason to do */
  function ask(on) {
    const P = MD.PixelUI, down = N.sum.querySelector('[data-h=descend]'), tree = N.sum.querySelector('footer [data-h=tree]'), up = tree.classList.contains('up'), slim = view.w < 480, face = 'tall'; if (!N.sum.clientWidth) return askTree(P);
    const two = [[down, { label: 'Run again', sub: N.count.textContent, face, tone: up ? 'wood' : 'glow', seed: 80, k: 2 }], [tree, { label: 'Open skill tree', sub: tree.querySelector('i').textContent, face, tone: up ? 'glow' : 'wood', seed: 81, k: 2 }]], k = Math.min(...two.map(([b, o]) => P.fit(o, b.clientWidth, b.clientHeight)[0])); for (const [b, o] of two) P.board(b, Object.assign(o, { k }));     // the same size of letters on both
    P.button(N.auto, { label: 'Run again by itself', mark: on ? 'tick' : 'box', tone: on ? 'lit' : 'dark', seed: 82, k: slim ? 1.5 : 2 }); askTree(P); if (MD.ExhumeUI) MD.ExhumeUI.dress(N.sum);
  }
  /* the same question under the open tree */
  function askTree(P) {
    const a = root.document.getElementById('again-back'), b = root.document.getElementById('again-go'); if (!a || !a.clientHeight) return; const slim = innerWidth < 480, k = slim ? 1.5 : 2;
    P.button(a, { label: 'Back to the tombstone', tone: 'wood', seed: 83, k }); P.button(b, { label: 'Run again', face: 'tall', tone: 'glow', seed: 84, k, pad: slim ? 24 : 40 }); if (MD.ExhumeUI) MD.ExhumeUI.dress(a.parentNode);
  }

  /* ================= frame ================= */
  function begin(run) {
    cur = run; hide(N.play, false); hide(N.sum, true); summaryFor = null;
    shownPurse = { m: run.loot.marrow, g: run.loot.gold }; lifeLag = 1; healSum = 0; hurtFlash = 0; climbArm = 0; MD.DraftUI.reset(); bossUid = null; after = aim = telling = wick = fell = null; snuff(); tales.clear(); queue.length = 0; bann = null; hush(); hide(N.banner, true); hide(N.list, true); bossSay('', 0);
    floorKills = 0; lastFloor = run.floor; uiT = 0; mapT = 0; N.boons._key = '';
    for (const f of floats) { f.on = false; hide(f.n, true); }
    const b = (D.biomes || [])[run.biome]; if (b && !queue.length) {
      const rule = ruleOf(run), l = EU() && landingOf(run), sp = l ? null : rareOf(run), mask = guised(sp), q = l ? EU().sign(l) : mask ? { title: sp.name, sub: sp.text } : { title: b.name, sub: 'Floor ' + run.floor }; seenFrom.biome = mask ? null : run.biome; const news = rule && seenFrom.rule !== rule.id ? rule : null; seenFrom.rule = rule ? rule.id : null;
      announce(q.title, q.sub, l ? 'boss' : 'biome', news && MD.App && MD.App.holding && MD.App.hold(3.4) || MD.App && MD.App.holding || 2, news, null, l || mask ? null : told(run, b)); if (sp && !mask) remark(sp.text, { after: 6 });
    }
  }
  function idle() { cur = null; MD.KnownUI.close(); unseat(); style(document.documentElement, '--feet', ''); hush(); hide(N.play, true); MD.DraftUI.reset(); hide(N.list, true); wick = fell = null; for (const p of plates) { p.uid = null; hide(p.n, true); } for (const f of floats) { f.on = false; hide(f.n, true); } style(N.flash, 'opacity', '0'); }

  MD.HUD = {
    init, notch,
    /* he has set off early: let the sign go up */
    named() { if (bann && SIGNS[bann.kind]) { bann.t = Math.min(bann.t, 0.3); N.banner.classList.add('off'); } },
    update(run, dt, still) {
      if (!H) return; T += dt; flow = still ? 0 : dt;
      if (run && run !== cur) begin(run); else if (!run && cur) idle();
      if (MD.FindView) MD.FindView.step(cur, dt, still);
      if (cur) {
        flag(H, 'calm', calm()); run = cur; if (run.floor !== lastFloor) { lastFloor = run.floor; floorKills = 0; }
        if (climbArm > 0) { climbArm -= dt; if (climbArm <= 0) uiT = 0; }
        stepWick(run); stepPlates(run, dt); stepBars(run, dt); stepFloats(flow, run); stepPurse(run, dt); stepBanner(still ? 0 : dt); stepAim(run); stepRemark(run, flow); MD.DraftUI.step(run, dt);
        uiT -= dt; if (uiT <= 0 || pausedAs !== !!MD.App.paused) { uiT = 0.15; stepSlow(run); stepFx(run); stepBoons(run); }
        mapT -= dt; if (mapT <= 0) { mapT = 0.12; drawMap(run); }
      }
      stepSummary();
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
