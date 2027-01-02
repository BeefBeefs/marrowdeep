/* Marrowdeep app shell: boot, main loop, descent lifecycle, tabs, purse, toasts, modals, tooltips. */
(function (root) {
  'use strict';
  const MD = root.MD, $ = id => document.getElementById(id);
  const TABS = [['tree', 'Tree', 'marrow'], ['hero', 'Hero', 'skull'], ['disciplines', 'Disciplines', 'book'], ['gear', 'Gear', 'helm'], ['abilities', 'Abilities', 'burst'], ['boons', 'Boons', 'scroll'],
    ['vocations', 'Vocations', 'spade'], ['bestiary', 'Bestiary', 'claw'], ['deeds', 'Deeds', 'star'], ['burial', 'Burial', 'coffin'], ['door', 'The door', 'door'], ['chronicle', 'Chronicle', 'quill'], ['settings', 'Settings', 'gear']];
  const PAUSE = 20 /* at the stone again after a long absence */, DEATH_HOLD = 4.8, LEAVE_HOLD = 2.2, TURN_HOLD = 1.4 /* sent away at somebody's door */, WON_HOLD = 2.5, AUTO_WAIT = 7, AWAY = 180, WALK = 3, NAME = 2, RISE = 20 /* just out of the grave, with sigils to spend */;       // seconds; gaps longer than AWAY are paid by the offline rules. NAME: how long the sign with the name hangs there before the hero sets off
  let run = null, ended = 0, entering = 0, hold = 0, walkAt = 0, lastT = 0, seenAt = 0, gl = false, flat = false, badgeT = 0, booted = false, stoneAt = 0 /* since when the tombstone can be answered */;
  /* the first deaths come with something to read and something to buy, so they get a longer pause */
  const autoWait = () => { const s = MD.Meta.save; return s.burials ? AUTO_WAIT : s.runs <= 1 ? 30 : s.runs <= 3 ? 15 : AUTO_WAIT; };

  const App = MD.App = {
    tab: null, paused: false, summary: null, risen: false, autoIn: null, holdAuto: false,
    descend() {
      if (run && !run.ended) return; const up = App.risen; setRisen(false);
      if (run) finish();
      if (App.tab === 'tree' || up && App.tab === 'burial') App.close();                   // the tree belongs to the time between descents, and so do the rites
      const was = App.summary; stuck = false; App.summary = null; App.autoIn = null; App.holdAuto = false; ended = 0; setPaused(false); if (tip && tip.done && tip.done()) coach(null);
      try { run = MD.Meta.startRun(); } catch (e) { return noStart(e, was, up); } MD.run = run; rest(false);
      // the walk from the graveside down the steps; time in the dungeon starts at the bottom of them
      const p = MD.Meta.save.prefs, still = p.reducedMotion || matchMedia('(prefers-reduced-motion:reduce)').matches; entering = gl && !still && !document.hidden ? WALK : 0; walkAt = performance.now(); if (gl && !entering) guard('picture', () => MD.Renderer.setRun(run)); hold = 0; App.hold(NAME);
      MD.bus.emit('descend', { run }); shortcut();
      if (held.length) { const list = held.splice(0); setTimeout(() => list.forEach(App.toast), 3500); }
    },
    /* he wants to look around by the stone first: by himself he goes later */
    stay() { if (App.tab && !App.risen) App.close(); linger(PAUSE); },
    setAuto(on) { stuck = false; MD.Meta.save.prefs.autoDescend = !!on; App.autoIn = on && (App.summary || App.risen) ? restFor() : null; MD.Meta.persist(); MD.bus.emit('change', { what: 'prefs' }); },
    setSpeed(n) { const m = MD.Meta.stats().speedTier; MD.Meta.save.prefs.speed = MD.clamp(n | 0, 1, Math.floor(m)); setPaused(false); MD.bus.emit('change', { what: 'prefs' }); },
    togglePause() { setPaused(!App.paused); if (App.paused && run && run.stay) run.stay(); /* these cards are not rerolled by themselves */ },
    beat: () => beat(), get rate() { return draws.want; }, redraw: () => draws.now(),
    get entering() { return entering > 0; }, skipWalk() { entering = hold = 0; },
    /* stand still for a moment, long enough to read a name. Real seconds, a little fewer in a hurry; nobody waits in a hidden tab. Says how long it will be */
    pace: () => pace(),
    hurry: () => 1 + 0.2 * (Math.min(pace(), 5) - 1),                     // scenes are a little shorter for somebody playing at 5x, not five times as short, and beyond that not shorter still: a boss, a card or a find is worth a moment on any floor
    hold(sec) { if (!run || run.ended || document.hidden) return 0; walkAt = performance.now(); return hold = Math.max(hold, sec / App.hurry()); },      // the longer of two wins: a chest does not cut short what was in it
    get holding() { return Math.max(0, hold); },
    /* panels are opened, never just there: the dungeon has the screen to itself until a tab is picked. Between descents the tree takes the whole page */
    close() {
      if (App.risen) { setRisen(false); App.close(); return App.descend(); }       // nothing behind it but the hole
      const was = App.tab, inside = $('side').contains(document.activeElement); MD.Panels.hide(); if (was === 'tree') MD.TreeView.away();
      App.tab = null; fold = null; document.body.classList.remove('side-open', 'tree-full', 'folded'); $('tree').hidden = $('panels').hidden = true;
      [...$('tabs').children].forEach((b, i) => { b.setAttribute('aria-selected', false); b.tabIndex = i ? -1 : 0; }); paintTabs(); if (gl) MD.Renderer.resize();
      // the button that was pressed has just gone: hand the keyboard to whatever opened this
      if (inside) { const q = !run && App.summary && $('hud').querySelector('.h-sum [data-h=tree]'), to = q && q.getClientRects().length ? q : $('tab-' + was); if (to) { to.focus({ preventScroll: true }); given = to; } }
    },
    tabIcon: id => (TABS.find(t => t[0] === id) || [])[2],
    show(id) {
      if (!MD.Guide.open(id)) return MD.Guide.tell(id, true);     // asked for from somewhere else before it was offered
      own = laid() && waits(); if (fold && id === App.tab) return void unfold(true); fold = null; document.body.classList.remove('folded');
      if (App.tab === 'tree' && id !== 'tree') MD.TreeView.away(); App.tab = id; const tree = id === 'tree', full = tree && !run && !!App.summary; document.body.classList.add('side-open'); if (full) document.body.classList.add('tree-full'); if (App.paused && !run && !$('view').clientHeight) setPaused(false);   // the pause sign is not on this page
      if (tip && !tip.again) MD.Meta.save.seenTips[tip.id] = 1;
      $('tree').hidden = !tree; $('panels').hidden = tree;
      for (const b of $('tabs').children) { const on = b.dataset.tab === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) { const n = $('tabs'), v = n.scrollWidth > n.clientWidth; if (v) { n.scrollLeft = b.offsetLeft - n.offsetLeft - n.clientWidth / 2 + b.offsetWidth / 2; const q = [...n.children].find(q => q.offsetLeft - n.offsetLeft + q.offsetWidth > n.scrollLeft + 34); n.scrollLeft = q === b ? n.scrollLeft : q.offsetLeft - n.offsetLeft - 34; n.scrollLeft = Math.max(n.scrollLeft, b.offsetLeft - n.offsetLeft + b.offsetWidth - n.clientWidth + (b.nextElementSibling ? 34 : 4)); } } } paintTabs();
      if (tree) { MD.Panels.hide(); MD.TreeView.resize(); MD.TreeView.refresh(); const s = full && $('tree').querySelector('.tv-scene'); if (s) s.focus({ preventScroll: true }); } else { document.body.classList.remove('tree-full'); try { MD.Panels.show(id); } catch (e) { console.error(e); App.toast({ icon: 'quill', color: '#ef8168', full: true, title: 'This page failed to open.', text: 'Your save is safe.' }); } }
      badgeT = 0;
    },
    /* {icon, title, text, color, time, minor, keep, full, finds}. full: the text is shown whole on small screens too. finds: things to show in a row under it, and a click sends the toast away. Minor ones (deeds, disciplines) are gathered up so a busy moment gives one toast, not ten */
    toast(o) {
      if (document.hidden) return void (o.keep && late.push(o)); if (o.minor) { minor.push(o); return void gather(); }
      if (covering() || App.paused) return void waiting.push(o);        // the pause sign has the toasts out of sight
      const box = $('toasts'), max = innerWidth >= 1000 ? 3 : innerHeight > 560 ? 2 : 1;
      if (o.lesser && box.children.length >= max && !box.querySelector('.minor')) return void setTimeout(() => App.toast(o), 1500);   // never push loot off the screen
      while (box.children.length >= max) (box.querySelector('.minor') || box.querySelector('.toast:not(.unseen,.ask)') || box.firstChild).remove();
      const el = document.createElement(o.finds ? 'button' : 'div'); el.className = 'toast' + (o.finds ? ' unseen' : '') + (o.lesser ? ' minor' : '') + (o.keep ? ' keep' : '') + (o.full ? ' full' : ''); if (o.color) el.style.setProperty('--c', o.color);
      el.innerHTML = (o.icon ? MD.Icons.html(o.icon, { size: 26, color: o.color }) : '<i></i>') + '<strong></strong><span></span>';
      el.querySelector('strong').textContent = o.title || ''; el.querySelector('span').textContent = o.text || ''; box.append(el);
      if (o.finds) { el.type = 'button'; el.onclick = () => el.remove(); el.insertAdjacentHTML('beforeend', '<em class="px-finds">' + o.finds.map(i => '<b style="--c:' + MD.RARITIES[i.rarity].color + '" title="' + MD.esc(MD.UI.itemName(i)) + '"><img src="' + MD.UI.itemUrl(i) + '" alt="' + MD.esc(MD.RARITIES[i.rarity].name + ': ' + MD.UI.itemName(i)) + '">' + MD.UI.pips(i.rarity) + '</b>').join('') + '</em>'); }
      if (o.act) MD.SaveFile.ask(el, o.act);
      const go = () => { if (covering() || App.paused || el._stay) return void setTimeout(go, 1500); el.classList.add('out'); setTimeout(() => el.remove(), 320); }; setTimeout(go, o.time || 3600);
    },
    modal(o) {
      if (MD.NameUI && MD.NameUI.up) MD.NameUI.drop();            // it lies in the same place, and must not go on listening
      const m = $('modal'), back = document.activeElement; m.hidden = false; if (o.soft) m.dataset.soft = 1; else delete m.dataset.soft;   // soft: the descent goes on behind it
      m.innerHTML = '<div class="sheet ' + (o.cls || '') + '" role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt"></h2><div class="body"></div><div class="acts"></div></div>';
      m.querySelector('h2').textContent = o.title; m.querySelector('.body').innerHTML = o.html || '';
      const close = () => { m.hidden = true; m.innerHTML = ''; m.onkeydown = null; if (back && back.focus) back.focus(); };
      const acts = o.actions && o.actions.length ? o.actions : [{ label: 'Close', primary: true }];
      for (const a of acts) { const b = document.createElement('button'); b.className = 'btn' + (a.primary ? ' primary' : '') + (a.danger ? ' danger' : ''); b.textContent = a.label; b.onclick = () => { if (!a.keep) close(); if (a.fn) a.fn(m); }; m.querySelector('.acts').append(b); }
      m.onclick = e => { if (e.target === m && !o.sticky) close(); };
      m.onkeydown = e => {
        if (e.key === 'Escape' && !o.sticky) close();
        if (e.key === 'Tab') { const f = [...m.querySelectorAll('button,input,textarea,select,a[href],[tabindex="0"]')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); }
      };
      (m.querySelector('.primary') || m.querySelector('button')).focus({ preventScroll: true }); return { close, el: m.querySelector('.sheet') };
    },
    /* burial, import and wipe end the current descent and leave no old tombstone on screen */
    afterReset(why, then) {
      if (!/^(bury|exhume)$/.test(why)) held.length = minor.length = waiting.length = late.length = 0; run = MD.run = null; entering = hold = 0; App.summary = null; setRisen(false); App.autoIn = null; ended = 0; if (gl) MD.Renderer.setRun(null); badgeT = 0; coach(null); const go = () => curtain(() => { if (why === 'bury' && buys(MD.Meta.save) || why === 'exhume' && MD.Late && MD.Late.asks() || /^(import|restore)$/.test(why) && unspent(MD.Meta.save)) rise(); else App.descend(); if (then) then(); });
      if (why === 'bury' || why === 'exhume') MD.Cutscene.once(why, go); else if (!MD.Meta.save.runs) MD.NameUI.first(() => MD.Cutscene.once('intro', go)); else go();
    },
    get run() { return run; },
    /* a page has just folded or come back, or a box has gone from over the cards: what lies under his finger is not what he aimed at */
    get settling() { return performance.now() < sure; }, get folded() { return !!fold; }
  };

  /* ---------- toasts that can wait ---------- */
  const minor = [], held = [], waiting = [], late = [] /* what was to be said while nobody could see it */; let minorTimer = 0, minorNext = 0;
  /* on a small screen toasts would lie on top of the boon cards or the meeting, so they wait until that is answered */
  const laid = () => innerWidth < 1000 && !!run && !run.ended && !!(run.draft || run.encounter || MD.DraftUI.up), covering = () => !!MD.Cutscene.playing || laid() || innerHeight <= 560 && !!(MD.FindView && MD.FindView.up);

  /* ---------- on a small screen an open page folds down to its row of tabs while a choice waits for him, so that the cards have all the height, and comes back as it was. App.tab stays what it was and its
     tab stays lit. A page he opens himself with the cards on the table (own) stays until they are gone. What the game answers by itself folds nothing ---------- */
  const SURE = 500, BACK = 0.25;       // milliseconds before a press counts again, and seconds without a question before the page is back: a meeting may hand over cards
  let fold = null, own = false, idle = 0, sure = 0, stood = 0, asking = false, down = 0;
  const waits = () => { const e = run.encounter, d = run.draft, X = MD.DraftUI; return e ? !(run.autoMeet || run.autoDraft || e.away > 1) : !!d && !d.quick && !d.wait && !run.autoDraft && !(X.wait > 0 && App.holding > 0); };
  function folding(dt) {
    const over = laid(), on = !!run && !!(run.encounter || MD.DraftUI.up); if (on && !asking) stood = performance.now(); asking = on;
    if (over) { idle = 0; if (!fold && App.tab && !own && waits()) foldAway(); } else { own = false; if (fold && (idle += dt) > BACK) unfold(); }
  }
  function foldAway() {
    const side = $('side'), at = document.activeElement; fold = { full: document.body.classList.contains('tree-full'), focus: side.contains(at) ? at : null, scroll: [$('tabs'), ...side.querySelectorAll('*')].filter(n => n.scrollTop || n.scrollLeft).map(n => [n, n.scrollLeft, n.scrollTop]) };
    document.body.classList.replace('side-open', 'folded'); document.body.classList.remove('tree-full'); sure = performance.now() + SURE; if (gl) MD.Renderer.resize();
  }
  function unfold(asked) {
    const f = fold; fold = null; document.body.classList.replace('folded', 'side-open'); if (f.full && App.tab === 'tree') document.body.classList.add('tree-full'); if (App.tab === 'tree') { MD.TreeView.resize(); MD.TreeView.refresh(); } else MD.Panels.refresh(); badgeT = 0; if (gl) MD.Renderer.resize();
    for (const [n, x, y] of f.scroll) { n.scrollLeft = x; n.scrollTop = y; } if (!asked) sure = performance.now() + SURE;
    if (f.focus && f.focus.isConnected && (document.activeElement === document.body || !document.activeElement) && $('modal').hidden) f.focus.focus({ preventScroll: true });
  }
  /* a press counts from where it began. One from before the cards lay there never takes one, and none counts just after everything has moved */
  for (const ev of ['pointerdown', 'keydown']) root.addEventListener(ev, e => { if (e.key && App.settling && fold && fold.focus && fold.focus.matches('textarea,input:not([type=checkbox]):not([type=range])')) sure = performance.now() + SURE; if (!e.repeat && (!e.key || /^(Enter| )$/.test(e.key))) down = e.timeStamp; if (e.key === 'Escape' && fold && $('side').contains(e.target)) { e.stopImmediatePropagation(); App.close(); } }, true);      // Back in the app sends its Escape to the page, which is out of sight
  root.addEventListener('pointercancel', () => { down = 0; }, true); for (const ev of ['pointerup', 'keyup']) root.addEventListener(ev, () => { const was = down; setTimeout(() => { if (down === was) down = 0; }, 300); }, true);
  root.addEventListener('click', e => {
    if (!e.isTrusted) return; const from = down || e.timeStamp; down = 0; if ($('modal').contains(e.target) || from >= sure && !(from < stood && e.target.closest('.d-board,.meet'))) return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  function gather(ms) { if (!minorTimer) minorTimer = setTimeout(sayMinor, ms || Math.max(900, minorNext - performance.now())); }
  /* what the stone does not mention is told on the way back down */
  const clearMinor = () => { held.push(...minor.filter(o => o.kind === 'floor')); minor.length = 0; };
  function sayMinor() {
    minorTimer = 0; if (!minor.length) return;
    if (run && run.ended) { clearMinor(); return; }        // the summary is about to list these
    if (run && (run.draft || run.encounter)) return gather(1000);
    const list = minor.splice(0), a = list[0]; minorNext = performance.now() + 7000; if (list.length === 1) return App.toast(Object.assign(a, { minor: false, lesser: true }));
    const same = list.every(x => x.kind === a.kind), names = list.map(x => x.title);
    App.toast({ icon: a.icon, color: a.color, lesser: true, time: 5000, title: list.length + (same ? a.kind === 'floor' ? ' floors are faster now' : a.kind === 'deed' ? ' deeds done' : ' discipline bonuses' : ' achievements'), text: names.slice(0, 3).join(', ') + (names.length > 3 ? ' and ' + (names.length - 3) + ' more' : '') });
  }

  const pace = () => MD.Known.total(run);       // his own clock and what this floor does by itself, added up (js/known.js)
  const rest = on => document.body.classList.toggle('resting', on);
  /* what he last used, for the words on the pause sign, and when he last did anything at all */
  let touch = false, touchAt = 0; const fingers = () => touch || matchMedia('(hover:none)').matches;
  const input = e => { touchAt = performance.now(); if (e.type === 'pointerdown') touch = e.pointerType === 'touch'; else if (e.type === 'keydown') touch = false; if (/down$/.test(e.type)) document.body.classList.toggle('keyed', e.type === 'keydown'); };
  function setPaused(on) { if (!on && dark) { dark.was = false; return relight(); } App.paused = on; if (on) $('paused').querySelector('small').textContent = fingers() ? 'Tap to continue.' : 'Press P or click to continue.'; $('paused').hidden = !on || !!dark; document.body.classList.toggle('paused', on); draws.now(); }

  /* ---------- how often the picture is drawn: SMOOTH a second at most, whatever the monitor does, CALM when the window is not the one in use, and STILL while nothing moves or
     nothing can be seen. Only pictures are left out, never time. A beat adds up what has passed and says at which picture of the monitor it is time again, so the distance
     between two pictures never differs by more than one of the monitor's own; a timer or "not before 16 ms" stumbles. A monitor close to the wanted rate gets every picture ---------- */
  const SMOOTH = 60, CALM = 30, STILL = 5, DOZE = 60;       // DOZE: seconds by the grave without a touch before CALM will do there too
  function beat() {
    let due = 1, sum = 0, per = 1 / 60;
    return { want: SMOOTH, now() { due = 1; },
      /* dt: since the monitor last asked. The time since the last picture if there is to be one, else -1 */
      tick(dt) { sum += dt; per += (MD.clamp(dt, 0.002, 0.1) - per) * 0.1; const part = per * this.want; due = Math.min(1 + part, due + dt * this.want); if (part < 0.94 && due < 1 - part / 2) return -1; due = Math.max(-0.5, due - 1); const s = sum; sum = 0; return s; } };
  }
  const draws = beat(); let told = 0, lookT = 0, blind = false;
  /* is there nothing to be seen of the dungeon? Whatever lies over all of it counts, a page on a phone as well as the tree */
  function unseen() {
    const v = $('view').getBoundingClientRect(); if (v.width < 2 || v.height < 2) return true;
    for (const el of [$('side'), $('modal').hidden ? null : $('modal').querySelector('.sheet')]) { const r = el && el.getBoundingClientRect(); if (r && r.width && r.left <= v.left + 1 && r.top <= v.top + 1 && r.right >= v.right - 1 && r.bottom >= v.bottom - 1) return true; }
    return false;
  }
  function pictureRate(dt) {
    if ((lookT -= dt) <= 0) { lookT = 0.25; blind = unseen(); }
    const p = MD.Meta.save.prefs, w = App.paused || blind ? STILL : p.calmPicture === true || frozen() || !document.hasFocus() || !run && performance.now() - Math.max(touchAt, stoneAt) > DOZE * 1000 ? CALM : SMOOTH;       // a box over the dungeon stops him, but the torches still burn
    if (w !== draws.want) { if (w > draws.want) draws.now(); draws.want = w; } if (w !== told) { told = w; if (gl && MD.Renderer.pace) MD.Renderer.pace(w); }
  }
  /* whoever does something wants to see it at once */
  const stir = () => { lookT = 0; if (draws.want === STILL) draws.now(); };

  /* ---------- the Android app keeps the screen on only while there is something to watch: a descent, a scene, the seconds before the next descent. GRACE seconds more after
     the last of these and after the last touch, then the phone's own timeout runs. window.MarrowdeepApp is made by android/src/.../MainActivity.java and is there only in the app ---------- */
  const GRACE = 20; let lit = null, movedAt = 0;
  /* a box stops everything, but the one with a clock on it (js/ui/guide.js) closes by itself */
  const lively = () => !aside && !App.paused && (!!MD.Cutscene.playing || (!frozen() || !!$('modal').querySelector('.g-dial')) && (!!run || !!(App.summary || App.risen) && App.autoIn != null && !App.holdAuto));
  function screenOn() {
    const app = root.MarrowdeepApp; if (!app) return; const now = performance.now(); if (lively()) movedAt = now; const on = now - Math.max(touchAt, movedAt) < GRACE * 1000;
    if (on !== lit) { lit = on; try { app.awake(on); } catch (e) { console.warn('Marrowdeep: the app would not say whether the screen may sleep.', e); } }
  }

  /* ---------- the graveside: between a burial and the first descent after it, so that the rites are bought in time to count. The Burial page is open and one
     button leads down; with "Automatic descents" it goes on alone after RISE seconds. App.summary is null all the while ---------- */
  let riseAt = 0;
  const restFor = () => App.risen ? RISE : autoWait();
  function setRisen(on) { if (App.risen !== on) App.autoIn = null; App.risen = on; document.body.classList.toggle('risen', on); const w = $('again-go').querySelector('.vh'), t = on ? 'Go down' : 'Descend'; if (w && w.textContent !== t) w.textContent = t; }
  function rise() {
    const s = MD.Meta.save; if (run) return; riseAt = performance.now(); s.seenTips['tab-burial'] = 1; setPaused(false); rest(true); setRisen(true); App.show('burial');
    App.autoIn = s.prefs.autoDescend ? RISE : null; const n = document.querySelector('.pnl-burial'); if (n) { n.scrollTop = 0; if ($('modal').hidden) n.focus({ preventScroll: true }); } riseBoard();
  }
  /* buried, up again, and not been down since: also true after the page was closed at that very moment */
  const buys = s => MD.Late && MD.Late.asks() || Object.keys(MD.DATA.sigils).some(id => MD.Meta.sigilCost(id) <= s.sigils);          // a rite he can pay for
  const unspent = s => s.burials > 0 && buys(s) && !s.history.length && !(s.maxFloorThisLife > 0);
  /* no summary paints the button here. Painted again only when a word of it changed */
  function riseBoard() {
    if (!App.risen) return; const b = $('again-go'), U = MD.PixelUI, slim = innerWidth < 480, low = innerHeight <= 560, n = App.autoIn == null ? 0 : Math.max(1, Math.ceil(App.autoIn)); b.classList.toggle('two', n > 0 && !low); if (!b.clientHeight) return;
    U.button(b, { label: n && low ? 'Go down in ' + n : 'Go down', sub: n && !low ? 'In ' + n + (n === 1 ? ' second' : ' seconds') : '', face: 'tall', tone: 'glow', seed: 84, k: slim ? 1.5 : 2, pad: slim ? 40 : 56 }); if (MD.ExhumeUI) MD.ExhumeUI.dress($('again'));
    const tall = $('again').offsetHeight + 8 + 'px', st = document.body.style; if (st.getPropertyValue('--again') !== tall) st.setProperty('--again', tall);      // toasts stay above it
  }

  function finish() {
    const s = settled(run); if (unwatched) missed(s); run = null; MD.run = null; entering = 0; App.summary = s; rest(true); stoneAt = performance.now();
    App.autoIn = MD.Meta.save.prefs.autoDescend ? autoWait() : null; if (MD.Audio) MD.Audio.camp();
    // everything these were about is on the tombstone page now
    clearMinor(); for (const el of [...$('toasts').children]) if (!el.classList.contains('keep')) el.remove();
    for (const o of waiting.splice(0)) if (o.keep) App.toast(o);
    if (gl) guard('picture', () => MD.Renderer.setRun(null)); coach(nextTip()); keepCopy(MD.Meta.save.burials === 1 && !MD.Meta.save.seenTips.copy); enough(); return s;
  }

  /* ---------- something broke. In a descent: he comes up as if he had climbed out, what he carries is banked, one line on the stone, and on it goes, by itself too. After ROW of them on end within
     SPELL milliseconds nothing runs by itself any more and he is asked. In a picture: that one is left out, and after BAD in a row the flat view takes over. The page about a game that
     cannot start, and the box, are in js/ui/rescue.js ---------- */
  const ROW = 3, SPELL = 5 * 60e3, BAD = 30; let faults = [], stuck = false, fault = null, boxed = false; const bad = {};
  /* how often in a row it has failed now. Only the first of a row is written down */
  function guard(what, fn) { try { fn(); bad[what] = 0; } catch (e) { if (!bad[what]) console.error(e); fault = e; bad[what] = (bad[what] || 0) + 1; } return bad[what]; }
  function fell(e) {
    console.error(e); fault = e; run.fault = String(e && e.message || e); try { run.leave(); } catch (x) { console.error(x); }
    if (!run.ended) { run.state = 'left'; run.ended = true; run.draft = run.encounter = null; } entering = hold = 0;
  }
  function settled(r) {
    let s; try { s = MD.Meta.finishRun(r); } catch (e) { console.error(e); fault = e; s = MD.Meta.finishBare(r); }
    if (r.fault || s.bare) { if (s.left) s.fault = r.fault || 'the reckoning'; faults.push(Date.now()); } else faults = []; return s;
  }
  /* he could not even set off: back to the stone he came from, or to the rites. With neither there is no game */
  function noStart(e, was, up) {
    console.error(e); fault = e; run = MD.run = null; if (!was && !up) { aside = true; if (MD.Rescue) MD.Rescue.page(e); return; }
    faults.push(Date.now()); rest(true); stoneAt = performance.now(); if (up) rise(); else { App.summary = was; App.autoIn = MD.Meta.save.prefs.autoDescend ? autoWait() : null; } enough();
  }
  function enough() {
    const l = faults.slice(-ROW); if (l.length < ROW || Date.now() - l[0] > SPELL) return; stuck = true; App.autoIn = null;
    if (MD.Rescue) MD.Rescue.box(fault, 'Repeated error', 'The last 3 runs stopped with an error. Their loot is saved. Automatic runs are off. Try reloading the page or changing your gear.');
  }
  /* the pictures. The time has gone on already when one of them fails */
  function flatten() {
    gl = false; try { MD.Renderer.quit(); } catch (e) { console.error(e); } try { flat = MD.FlatView.init($('world')); } catch (e) { console.error(e); flat = false; }
    $('view').classList.add('nogl'); const n = $('flatnote'); n.textContent = '3D graphics failed. The game uses simple graphics now. Reload to try again.'; n.hidden = false; n.onclick = () => { n.hidden = true; }; setTimeout(n.onclick, 15e3);
  }
  const paint = fn => { if (guard('picture', fn) >= BAD) { bad.picture = 0; if (gl) flatten(); else flat = false; } };
  const boards = fn => { if (guard('boards', fn) >= BAD * 2 && !boxed) { boxed = true; if (MD.Rescue) MD.Rescue.box(fault, 'Display error', 'The display over the dungeon has stopped. The run goes on. Try reloading the page.'); } };
  /* the graphics card lets go of everything it was given, after sleep for example, and mostly hands it back at once. DARK seconds of a black room, then he stands still and is asked. With nobody there it
     is tried after ALONE seconds, or a night would be lost to it. More than three times in SPELL and the flat view stays */
  const DARK = 2, ALONE = 20; let dark = null, darkT = 0, tries = [];
  function lantern(dt) {
    if (!gl) return; if (!MD.Renderer.lost) { darkT = 0; if (dark) burns(); return; }
    if (dark) { if ((dark.t += dt) > ALONE) relight(); } else if ((darkT += dt) > DARK) { const was = App.paused; dark = { t: 0, was }; $('unlit').hidden = false; setPaused(true); }
  }
  function burns() { const was = dark.was; dark = null; darkT = 0; $('unlit').hidden = true; setPaused(was); lookT = 0; }
  function relight() {
    const now = Date.now(); tries = tries.filter(t => now - t < SPELL); tries.push(now); let ok = false; if (tries.length <= 3) try { ok = MD.Renderer.relight(); } catch (e) { console.error(e); } if (!ok) flatten(); burns();
  }
  /* the save is only as safe as this browser. Said at the first grave, once after ten hours, then every twenty, and only to somebody who is there. The browser itself is asked once to take care of it, when he has been down a few times */
  function keepCopy(grave) {
    const s = MD.Meta.save, at = s.totals.time / 3600, F = MD.SaveFile; if (document.hidden) return; if (s.runs >= 3) F.promise(); if (grave ? s.burials !== 1 || s.seenTips.copy : at < 10 || at < (s.seenTips.copy || 0)) return; s.seenTips.copy = grave && at < 10 ? 10 : at + 20; MD.Meta.persist();
    App.toast({ icon: 'quill', color: '#d9b25f', keep: true, full: true, time: 30000, title: 'Back up your save', text: 'It is stored only ' + F.where() + '.', act: F.can() ? 'file' : 'settings' });
  }
  /* descents that ended with nobody looking. After a short look away one strip says what came of them, from three on; after a longer one the box in js/ui/back.js. It only tells, all of it is long banked */
  let unwatched = false, gone = null; const MISSED = 3;
  function missed(s) {
    if (!s || s.stale) return; const g = gone || (gone = { n: 0, floor: 0, place: 0, marrow: 0, gold: 0, items: [], by: {}, steps: 0 }); g.n++; g.marrow += s.marrow; g.gold += s.gold; if (s.by && s.by.id) (g.by[s.by.id] = g.by[s.by.id] || { name: s.by.name, n: 0 }).n++; if (s.improved) g.steps += s.improved.steps || 0; if (s.place || s.guest) g.place = Math.max(g.place, s.floor); else g.floor = Math.max(g.floor, s.floor);
    if (s.items && s.items.length) g.items = g.items.concat(s.items).sort((a, b) => b.rarity - a.rarity || (b.ilvl || 0) - (a.ilvl || 0)).slice(0, 3);
  }
  function whileGone() {
    const g = gone; if (document.hidden) return; gone = null; if (!g || g.n < MISSED) return;
    App.toast({ icon: 'stairs', color: '#63d3b4', keep: true, full: true, time: 10000, finds: g.items, title: 'While you were away', text: g.n + ' runs, deepest floor ' + (g.floor || g.place) + ', +' + MD.fmt(g.marrow) + ' marrow' });
  }
  /* he is back. gap: seconds that nobody has paid for yet. What is short is played out where he stands; what is long is paid as an absence, and then he is asked what now: by the stone he stays there for PAUSE
     seconds at least, and a descent that was under way goes on where it was. left: how things stood when he looked away */
  let left = null;
  function welcome(gap) {
    const B = MD.BackUI, was = left || B.look(), sec = Math.max(gap, (Date.now() - was.at) / 1000), long = sec > AWAY; left = null; let r = null;
    if (gap > AWAY) r = MD.Meta.offline(gap); else if (idles()) r = nap(gap, long); else skip(gap);
    const steps = gap > AWAY ? settle() : 0; if (gap > AWAY && !run && App.autoIn != null) App.autoIn = Math.max(App.autoIn, PAUSE); if (long && was.of === MD.Meta.save) box({ was, sec, r, steps }); else { late.splice(0).forEach(o => waiting.push(o)); whileGone(); }
  }
  function box(f) {
    const g = gone || { n: 0, floor: 0, place: 0, marrow: 0, gold: 0, items: [], by: {}, steps: 0 }; gone = null; const all = { was: f.was, sec: f.sec, r: f.r, n: g.n, floor: g.floor || g.place, marrow: g.marrow, gold: g.gold, finds: g.items, by: g.by, steps: g.steps + f.steps, limbo: f.limbo || null, closed: !!f.closed }, says = MD.BackUI.news(all);
    for (const o of late.splice(0)) if (!(says && o.told)) waiting.push(o); if (says) MD.BackUI.tell(all); return says;
  }
  /* what he buys by himself after every descent he buys after an absence too, before he goes. Returns the steps at the anvil */
  function settle() { const p = MD.Meta.save.prefs, M = MD.Meta; if (run) return 0; const a = p.autoEnhance ? M.enhanceWorn() : null; if (p.autoTree && M.save.burials >= 1) M.buyAll(); return a && a.steps || 0; }
  /* the page was opened again: he starts by the stone, never in a new descent. The stone of the descent that the closing cut short; after a long absence without one a blank stone with what that paid (r: M.offline's
     report or null); else the last one in the chronicle again, as far as that remembers it. sum: M.limboReport or null */
  function graveside(sum, sec, r) {
    const h = MD.Meta.save.history, last = h[h.length - 1], own = h.filter(x => !x.old).pop(), P = own && own.place && MD.Exhume && MD.Exhume.PLACES[own.place], foe = own && own.by && (own.by === 'trap' ? { name: 'a trap' } : MD.DATA.enemies[own.by]);
    const again = !r && own && { again: true, left: !own.by, floor: own.floor, kills: own.kills, time: own.time, marrow: own.marrow, gold: own.gold, bonus: 0, marrowBonus: 0, by: foe ? { id: own.by, name: foe.name } : null, ...(P ? { place: P.id, where: P.of } : {}), ...(own.won ? { won: MD.Endgame.won() || 1 } : {}), ...(own.turned ? { turned: { id: own.turned } } : {}), items: [], levels: [], seed: Math.round(own.time * 10) + own.kills + 1 };
    const real = sum && (sum.kills || sum.marrow > 0 || sum.gold > 0 || sum.sigils > 0 || (sum.items || []).length || sum.by || sum.turned || sum.won) ? sum : null;      // somebody who had only just set off has left nothing to read
    App.summary = real || again || { back: true, left: true, away: sec, floor: last ? last.floor : 1, kills: 0, time: 0, marrow: r ? r.marrow : 0, gold: r ? r.gold : 0, bonus: 0, marrowBonus: 0, by: null, items: [], levels: r ? r.levels : [], seed: Math.floor(sec) + 1 };
    rest(true); stoneAt = performance.now(); App.autoIn = MD.Meta.save.prefs.autoDescend ? PAUSE : null;
  }
  const holdFor = r => (r.state === 'dead' ? DEATH_HOLD : r.won ? WON_HOLD : r.turned ? TURN_HOLD : LEAVE_HOLD);

  /* ---------- the end of the game. All of it and the credits the first time, and that time waits for somebody to be there: a hidden tab, a closed page or
     a look at something else only puts it off, and what was cut short goes on from the same picture. After that the last two pictures of it will do ---------- */
  let staged = false, from = 0, later = null;
  const due = () => (MD.Endgame && MD.Endgame.won() ? ['cut-ending', 'cut-credits'].find(k => !MD.Meta.save.seenTips[k]) || (MD.Note && MD.Note.due() ? 'cut-note' : null) : null);      // the note: written after the first ending had been seen, and he has won again. Nothing waits for that one: he may be on his way down again when he sees it
  function curtain(then) {
    if (then) later = then; if (staged) return; const k = due(); if (!k) return after(); if (document.hidden) { if (k !== 'cut-note') App.autoIn = null; else if (later) after(); return; }
    const done = (how, shot) => { staged = false; if (how === 'away') { from = shot; if (k !== 'cut-note') App.autoIn = null; return; } from = 0; if (MD.Note && k !== 'cut-credits') MD.Note.told(); MD.Meta.save.seenTips[k] = 1; MD.Endgame.told(); MD.Meta.persist(true); curtain(); };
    staged = true; if (k !== 'cut-credits') MD.Cutscene.play('ending', done, k === 'cut-note', from); else MD.Cutscene.credits(done);
  }
  function after() { const f = later, o = owed; later = null; owed = 0; if (f && f.first) f.first(); if (o > 5 || left && !document.hidden) welcome(o); if (!run && (App.summary || App.risen)) App.autoIn = MD.Meta.save.prefs.autoDescend && !stuck ? Math.max(o > AWAY ? PAUSE : 0, restFor()) : null; if (f) f(); }
  /* who it was that killed him, for the credits. A save from before this was counted starts with the last twenty */
  function tally(s) {
    if (!s || !s.by || s.stale || !s.by.id) return; const c = MD.Meta.save.counters, add = id => { c['by_' + id] = (c['by_' + id] || 0) + 1; };
    if (Object.keys(c).some(k => k.startsWith('by_'))) add(s.by.id); else { const h = MD.Meta.save.history.filter(x => typeof x.by === 'string'); if (h.length) h.forEach(x => add(x.by)); else add(s.by.id); } MD.Meta.persist();
  }
  /* someone is reading or shopping: never drop them into a descent mid click. Only ever adds a little, so idle play keeps moving */
  function linger(sec) { if (App.autoIn != null && App.autoIn < sec) App.autoIn = sec; }

  /* ---------- coach: one short line under the purse, changed only between descents so the tree never jumps under a click.
     The purse is out of sight until a panel or the tree is open, so a hint counts as seen only then ---------- */
  let tip = null, storage = null;
  const owned = () => MD.Meta.nodesOwned();
  const TIPS = [
    { id: 'store', when: () => MD.Meta.saved === false, icon: 'quill', text: 'This page cannot store your save. Copy it before you leave.', go: 'settings', label: 'Settings' },
    { id: 'death', when: s => s.runs >= 3 && s.history.some(h => h.by) && !owned(), done: () => owned() > 0, again: true, icon: 'marrow', text: 'Buy skills with your marrow.' },
    { id: 'idle', when: s => s.runs >= 2 && owned(), icon: 'hourglass', text: 'Automatic runs will also work while the tab is hidden.' },
    { id: 'gold', when: s => s.runs >= 3 && MD.Guide.open('gear') && !s.counters.itemsEnhanced && MD.Meta.equipped('weapon') && s.gold >= MD.Meta.enhanceCost(MD.Meta.equipped('weapon')), icon: 'anvil', text: 'You have enough gold to upgrade your weapon.', go: 'gear', label: 'Gear' },
    { id: 'reforge', when: s => s.maxFloorEver >= 50 && MD.Guide.open('gear') && !s.items.some(i => i.rf > 0) && MD.SLOTS.some(k => { const it = MD.Meta.equipped(k); return it && it.rarity > 0 && s.dust >= MD.Meta.reforgeCost(it); }), icon: 'anvil', text: 'Reforging rerolls every affix. Then choose the old or the new version.', go: 'gear', label: 'Gear' },
    { id: 'speed', when: s => s.runs >= 6 && s.prefs.speed === 1 && MD.Meta.stats().speedTier >= 2, icon: 'speed', text: '2x speed is unlocked.' }
  ];
  /* the first time the shortcut lets him begin further down. A toast, because the coach is out of sight during a descent. In a hidden tab it waits for the next one */
  function shortcut() { const s = MD.Meta.save; if (s.seenTips.floors || s.burials > 1 || run.place || run.guest || !(run.depthStart > 1) || document.hidden) return; s.seenTips.floors = 1; App.toast({ icon: 'stairs', color: '#63d3b4', full: true, time: 8000, title: 'Starting floor: ' + run.depthStart }); }
  function nextTip() { const s = MD.Meta.save; return TIPS.find(x => !s.seenTips[x.id] && x.when(s)) || null; }
  function coach(x) {
    const el = $('coach'); tip = x; el.hidden = !x; if (!x) return; if (!x.again && App.tab) MD.Meta.save.seenTips[x.id] = 1;
    el.innerHTML = MD.Icons.html(x.icon, { size: 20, color: '#63d3b4' }) + '<p></p>' + (x.go ? '<button type="button" class="btn small" data-go="' + x.go + '">' + x.label + '</button>' : '') + '<button type="button" class="shut" aria-label="Dismiss this hint">&times;</button>'; el.querySelector('p').textContent = typeof x.text === 'function' ? x.text() : x.text;
  }
  function coachClick(e) { const b = e.target.closest('button'); if (!b) return; if (tip) MD.Meta.save.seenTips[tip.id] = 1; coach(null); if (b.dataset.go) App.show(b.dataset.go); MD.Meta.persist(); }

  /* one slice of real time; also used in the background where slices are long */
  const frozen = () => App.paused || MD.Cutscene.playing || !$('modal').hidden && !$('modal').dataset.soft;       // the sign stops with him
  /* a soft box lies over a choice: the clock of the choice waits with him, READ seconds of real time at most and never in the background, and starts afresh when the box is gone */
  const READ = 30, soft = () => !$('modal').hidden && !!$('modal').dataset.soft; let stayed = 0;
  function afresh() { stayed = 0; const c = run && !run.ended && (run.draft || run.encounter); if (c) { c.t = c.max; sure = performance.now() + SURE; } }
  function advance(dt, background) {
    if (stayed && !soft()) afresh();
    if (App.paused || aside || MD.Cutscene.playing || frozen() && !background) return;
    if (!background && run && MD.BackUI.holds()) { stayed = stayed || 1e-6; return; }       // slept through half a descent: it waits until he has read
    if (run && !run.ended) {
      const sp = pace();
      if (entering > 0) { if (background) entering = 0; else { entering -= dt * (1 + 0.4 * (Math.min(sp, 5) - 1)); if (entering > 0) return; entering = 0; walkAt = performance.now(); return; } }     // in a hurry: shorter, but still seen
      if (hold > 0) { if (background) hold = 0; else { hold -= dt; return; } }
      if (!background && stayed < READ && (run.draft || run.encounter) && soft()) { stayed += dt; return; }
      let left = dt; run.headless = !!background;       // real seconds, since the next floor may go at another speed
      while (left > 1e-9 && !run.ended && !(hold > 0)) { const v = pace(), s = Math.min(left * v, 0.25); try { run.step(s); } catch (e) { fell(e); } left -= s / v; }
      run.headless = false; if (run.ended) ended = 0;
    } else if (run) {
      entering = hold = 0; ended += dt * App.hurry();
      if (ended > holdFor(run)) { const won = run.won; finish(); if (won) { if (due()) curtain(); else { MD.Endgame.told(); MD.Cutscene.play('ending', null, true); } } }      // saved first, shown after
    }
    else if ((App.summary || App.risen) && App.autoIn != null && !App.holdAuto) { App.autoIn -= dt; if (background) App.autoIn = Math.min(App.autoIn, AUTO_WAIT); if (App.autoIn <= 0) App.descend(); }
  }
  /* the time goes on with every picture of the monitor, what there is to see of it only when it is due */
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(0.1, (t - lastT) / 1000 || 0); lastT = t; screenOn();
    if (document.hidden || aside) return;
    const gap = lapse(); if (gap > 5 && !(App.paused && gap <= AWAY)) welcome(gap);           // the machine slept, or the page was frozen, with this tab in front
    guard('time', () => { advance(dt, false); folding(dt); }); const over = covering(); document.body.classList.toggle('asked', over); if (!over && !App.paused && waiting.length) waiting.splice(0).forEach(App.toast);
    const ice = !!frozen(); document.body.classList.toggle('frozen', ice);
    if (ice) stoneAt = performance.now();                       // the key that closed a box or a scene is not an answer to the stone
    if (MD.Cutscene.playing) return;                            // it covers everything
    lantern(dt);
    pictureRate(dt); const span = draws.tick(dt); if (span < 0) return;
    paint(() => { if (gl && entering > 0 && run && !run.ended) MD.Renderer.walk(run, 1 - entering / WALK, App.paused ? 0 : span); else if (gl) MD.Renderer.draw(run, App.paused ? 0 : span); else if (flat) MD.FlatView.draw(run); });
    boards(() => MD.HUD.update(entering > 0 ? null : run, span, ice)); if (App.summary !== read) { read = App.summary; ground(true); }
    guard('guide', () => MD.Guide.step(span, $('modal').hidden && !App.paused && (run ? !run.ended && !(entering > 0) && !(hold > 0) && !run.draft && !run.encounter : !!App.summary) && (!document.body.classList.contains('tree-full') || App.autoIn != null && App.autoIn < 1.5)));
    badgeT -= span; if (badgeT <= 0) { badgeT = 0.4; guard('purse', () => { purse(); riseBoard(); ground(); }); }
  }
  /* a new stone is read from the top, however far down the last one was. And the buttons under it stand on solid ground only where the board goes on behind them */
  let read = null;
  function ground(top) { const n = $('hud').querySelector('.h-sum'); if (!n || !n.clientHeight) return; if (top) n.scrollTop = 0; n.classList.toggle('deep', n.scrollHeight > n.clientHeight + 1); }
  /* wall clock seconds since this was last asked. A clock set backwards counts as no time at all */
  function lapse() { const now = Date.now(), gap = Math.max(0, (now - seenAt) / 1000); seenAt = now; return gap; }
  function skip(sec) { unwatched = true; try { for (let left = sec; left > 0; left -= 0.5) advance(Math.min(0.5, left), true); } finally { unwatched = false; } }
  /* hidden tabs keep delving in coarse slices; gaps too long for that are saved up and paid when someone looks */
  let owed = 0; const idles = () => App.paused || !run && App.autoIn == null;       // stopped by hand, or sat by the grave waiting to be asked: with nobody there that is time away
  function background() {
    if (!document.hidden || !booted || aside) return; const gap = lapse();
    if (idles()) { owed += gap; return; }
    if (gap > AWAY) owed += gap; else skip(gap);
  }
  /* read by the save each time it is written: closing the page now must not lose what is still owed */
  const owing = () => owed + (seenAt && document.hidden && !aside ? Math.max(0, (Date.now() - seenAt) / 1000) : 0);
  /* a minute or three by the grave: paid like any absence, but not worth a box in the way. mute: there will be one */
  function nap(sec, mute) { const r = sec >= 60 ? MD.Meta.offline(sec) : null; if (!mute && r && (r.marrow > 0 || r.gold > 0)) App.toast({ icon: 'marrow', color: '#f3d9b8', title: 'While you were away', text: '+' + MD.fmt(r.marrow) + ' marrow and +' + MD.fmt(r.gold) + ' gold' }); return r; }

  /* ---------- one tab at a time ----------
     Two tabs on one save would overwrite each other. The newest tab asks the old one to save and let go; after that the old tab
     cannot write at all, and says so. Everything goes through localStorage, since that is the very thing being shared. */
  const OWNER = 'marrowdeep.tab', ASK = 'marrowdeep.tab.ask', me = Math.random().toString(36).slice(2); let aside = false;
  const owner = () => { try { return storage && storage.getItem(OWNER); } catch (e) { return null; } };
  async function claimTab() {
    try { const s = root.localStorage; s.setItem(ASK, ''); storage = s; } catch (e) { return; }          // no storage, nothing to fight over
    const claim = () => { try { storage.setItem(OWNER, me); } catch (e) { /* storage full */ } };
    if (owner()) { storage.setItem(ASK, me); for (let i = 0; i < 10 && owner() !== me; i++) await new Promise(r => setTimeout(r, 30)); }
    claim();
    const write = MD.Meta.persist, lost = () => { const o = owner(); return !!o && o !== me; };
    MD.Meta.persist = now => { if (aside || lost()) { stepAside(); return false; } return write(now); };
    root.addEventListener('storage', e => {
      if (aside || !e.newValue || e.newValue === me) return;
      if (e.key === ASK && !lost()) { MD.Meta.persist(true); try { storage.setItem(OWNER, e.newValue); } catch (x) { /* the other tab will take it anyway */ } stepAside(); }
      else if (e.key === OWNER) stepAside();
    });
    root.addEventListener('pagehide', () => { if (owner() === me) storage.removeItem(OWNER); });
    root.addEventListener('pageshow', e => { if (e.persisted && !aside) { if (lost()) stepAside(); else claim(); } });
  }
  function stepAside() {
    if (aside) return; aside = true; if (MD.Audio) MD.Audio.stop();
    App.modal({ title: 'Opened in new tab', sticky: true, html: '<p>This tab has stopped. Your save is safe.</p>', actions: [{ label: 'Play in this tab', primary: true, keep: true, fn: () => location.reload() }] });
  }

  let shown = { m: 0, g: 0 };
  function purse() {
    const s = MD.Meta.save, el = $('purse'); shown = { m: s.marrow, g: s.gold };
    const key = [MD.fmt(s.marrow), MD.fmt(s.gold), MD.fmt(s.dust), s.sigils, s.burials > 0, el.clientWidth].join('|');
    if (el.dataset.k !== key) {
      el.dataset.k = key; const c = (cls, i, col, v, n, tip) => '<span class="' + cls + '" data-tip="' + MD.esc(tip) + '">' + MD.Icons.html(i, { size: 24, color: col }) + v + ' <small>' + n + '</small></span>';
      el.innerHTML = c('m', 'marrow', '#f3d9b8', MD.fmt(s.marrow), 'marrow', '<p>Buys skills.</p>') + c('', 'coin', '#d9b25f', MD.fmt(s.gold), 'gold', '<p>Upgrades gear.</p>') +
        (s.dust > 0 || s.totals.dust > 0 ? c('', 'dust', '#b9aba0', MD.fmt(s.dust), 'dust', '<p>Re-rolls gear affixes.</p>') : '') + (s.sigils || s.burials ? c('', 'sigil', '#63d3b4', MD.fmt(s.sigils), 'sigils', '<p>Buys rites.</p>') : '');
      el.classList.remove('slim'); const a = el.firstChild, z = el.lastChild; el.classList.toggle('slim', z.offsetTop > a.offsetTop + a.offsetHeight - 4);
    }
    badge('tree', MD.Meta.treeShut() ? 0 : MD.Meta.buyable().length); badge('gear', s.items.filter(i => i.fresh).length); badge('boons', MD.Boons.fresh().length); badge('burial', (MD.Meta.buryHint ? MD.Meta.buryHint().good : MD.Meta.canBury().ok) || MD.Exhume && MD.Exhume.call() ? '!' : 0); badge('door', MD.Guest && MD.Guest.fresher() ? '!' : 0);
  }
  function badge(id, n) { const b = $('tabs').querySelector('[data-tab=' + id + '] b'), v = n ? (n > 99 ? '99+' : String(n)) : ''; if (b && b.textContent !== v) { b.textContent = v; paintTabs(); } }
  /* a board of an odd number of art pixels: then a name with a tail stands as high as one without (js/gfx/pixelui.js, board) */
  const odd = (h, k) => { const n = Math.floor(h / k + 0.01); return (n - (n % 2 ? 0 : 1)) * k; };
  /* the menu: a board for each tab. Painted again only where something changed */
  function paintTabs() {
    const wide = innerWidth >= 1000, k = wide ? 2 : (root.devicePixelRatio || 1) >= 1.5 ? 1.5 : 2, U = MD.PixelUI;
    TABS.forEach(([id, n, icon], i) => { const b = $('tab-' + id); if (!b) return; b.hidden = !MD.Guide.open(id); b.style.width = wide ? '' : Math.ceil(Math.max(U.measure(n) + 10, /^(tree|gear|boons)$/.test(id) ? 38 : 0) * U.scale(k)) + 'px'; }); look();      // 38: room for a number beside the picture
    TABS.forEach(([id, n, icon], i) => { const b = $('tab-' + id); if (b && !b.hidden) U.board(b, { h: odd(b.clientHeight, U.scale(k)), label: n, icon, k, seed: i + 3, tone: App.tab === id ? 'lit' : 'wood', badge: b.querySelector('b').textContent }); });
  }

  function tips() {
    const tip = $('tip'); let cur = null, hold = 0;
    const place = (x, y) => { const w = tip.offsetWidth, h = tip.offsetHeight; let l = x + 14, t = y + 16; if (l + w > innerWidth - 8) l = Math.max(8, x - w - 14); if (t + h > innerHeight - 8) t = Math.max(8, y - h - 14); tip.style.left = l + 'px'; tip.style.top = t + 'px'; };
    const open = (el, x, y) => { cur = el; tip.innerHTML = el.dataset.tip; tip.hidden = false; place(x, y); }, close = () => { cur = null; tip.hidden = true; };
    document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const el = e.target.closest && e.target.closest('[data-tip]'); if (!el || !el.dataset.tip) return cur && close(); if (el !== cur || tip.innerHTML === '') open(el, e.clientX, e.clientY); else place(e.clientX, e.clientY); });
    document.addEventListener('pointerdown', e => { clearTimeout(hold); if (e.pointerType === 'mouse') return; const el = e.target.closest && e.target.closest('[data-tip]'); if (cur) close(); if (el && el.dataset.tip) { const now = !el.closest('button'); hold = setTimeout(() => open(el, e.clientX, e.clientY), now ? 60 : 420); } });
    document.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') return; clearTimeout(hold); const el = e.target.closest && e.target.closest('[data-tip]'); if (!cur && el && el.dataset.tip && !el.closest('button')) open(el, e.clientX, e.clientY); });
    document.addEventListener('scroll', () => { clearTimeout(hold); if (cur) close(); }, true);
    document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el && el.dataset.tip && el.matches(':focus-visible')) { const r = el.getBoundingClientRect(); open(el, r.left, r.bottom - 8); } });
    document.addEventListener('focusout', () => cur && close());
    setInterval(() => { if (cur && (!cur.isConnected || !cur.dataset.tip || !cur.getClientRects().length)) close(); }, 500);      // plates and bars are only put away, not taken out of the page
  }
  /* seen the walk before: go straight in, and once more to set off before the sign is gone. Not on the second half of a double click, and not from behind the pause sign */
  const hurry = e => { if (App.paused || e.timeStamp - walkAt < 450) return; if (entering > 0) { entering = 0; walkAt = e.timeStamp; } else if (hold > 0) { hold = 0; MD.HUD.named(); } };
  /* at the graveside another page closes back to the rites, and only the rites lead down. Not with the key or click that ended the scene */
  function leaveGrave() { if (App.tab !== 'burial') App.show('burial'); else if (performance.now() - riseAt > 450) App.close(); }
  const TAB_KEYS = { t: 'tree', g: 'gear', h: 'hero', b: 'burial' };
  /* the button that close() handed the keyboard to, or a tab picked with the mouse. Nobody chose it with the keyboard, so Enter and Space at the tombstone still mean: go down */
  let given = null; document.addEventListener('focusout', () => { given = null; });
  function keys(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !/^(checkbox|range)$/.test(e.target.type) || !$('modal').hidden || MD.Rescue && MD.Rescue.up) return;
    const full = !$('view').clientHeight, k = e.key.toLowerCase();      // neither speed nor pause can be seen from a page that fills the screen
    if (/^[1-5]$/.test(e.key)) { if (!full && !(run && run.draft)) App.setSpeed(+e.key); }
    else if (e.key === 'p' || e.key === 'P') { if (!full && !App.settling) App.togglePause(); }
    else if (e.key === 'Escape' && App.tab) { if (!App.risen) App.close(); else if (!e.repeat) leaveGrave(); }
    else if (TAB_KEYS[k]) { const id = TAB_KEYS[k]; if (e.repeat || e.shiftKey || !MD.Guide.open(id) || run && (run.draft || run.encounter)) return; if (App.tab !== id || fold) { if (given && document.activeElement === given) given.blur(); App.show(id); } else if (!App.risen) App.close(); }      // a button behind the page must not hear Enter
    else if (/^(Enter| )$/.test(e.key) && !run && App.summary && !App.tab) { if (e.repeat || App.paused || e.target !== given && e.target.closest('button,a,[role=button]') || performance.now() - stoneAt < 450) return; e.preventDefault(); if (!MD.Guide.before(App.descend)) App.descend(); }
    else if (!e.repeat && !App.tab && (e.key === 'Escape' || /^(Enter| )$/.test(e.key) && !e.target.closest('button,a'))) hurry(e);
  }

  function announce() {
    const B = MD.bus; B.on('finish', d => tally(d.summary));
    B.on('discipline', d => { const x = MD.DATA.disciplines[d.id]; if (x && d.mark) App.toast({ minor: true, kind: 'disc', icon: x.icon, title: d.mark.name || x.name, text: (d.mark.name ? x.name + ' reached level ' : 'Level ') + d.level, color: '#63d3b4' }); });
    B.on('known', d => App.toast({ minor: true, kind: 'floor', icon: 'stairs', title: 'Floor ' + d.floor + ' now runs at ' + d.speed + 'x', text: 'Cleared ' + d.times + ' times', color: '#63d3b4' }));
    B.on('deed', d => { const x = MD.DATA.deeds[d.id]; if (x) App.toast({ minor: true, kind: 'deed', icon: x.icon, title: x.name, text: x.mods.map(MD.Stats.text).join(', '), color: '#d9b25f' }); });
    // a vocation usually opens at the moment of death: say so on the way back down, not on top of the tombstone
    B.on('unlock', d => (d.kind === 'vocation' && (!run || run.ended) ? o => held.push(o) : App.toast)({ keep: true, told: true, icon: d.kind === 'ability' ? 'burst' : 'key', title: d.name || d.id, text: d.kind === 'vocation' ? 'New vocation' : d.kind === 'ability' ? 'Ability learned' : 'Unlocked', color: '#63d3b4', time: 5000 }));
    // finds are announced by the HUD's own banner
    B.on('change', d => { badgeT = 0; stir(); if (d && /^(prefs|import|restore|wipe)$/.test(d.what || '')) legible(); if (d && /^(import|restore)$/.test(d.what || '')) MD.Guide.settle(); if (d && /^(import|restore|wipe)$/.test(d.what || '')) noted(); if (d && /import|restore|wipe|tabs/.test(d.what || '')) paintTabs(); if (App.tab === 'tree' && d && /tree|marrow|import|restore|bury|exhume|funeral|plan|wipe/.test(d.what || '')) MD.TreeView.refresh(); });
  }

  /* what Settings says about reading. Colours of loot are looked up as they are drawn, see MD.rarityColor */
  const legible = () => { try { MD.Skin.text(MD.Meta.save.prefs.textSize); } catch (e) { console.error(e); } };

  /* an arrow at the end of the tab bar while there is more of it that way, and let a mouse wheel scroll it */
  let look = () => {};
  function shadeTabs(n) {
    look = () => { n.classList.toggle('more-l', n.scrollLeft > 4); n.classList.toggle('more-r', n.scrollLeft < n.scrollWidth - n.clientWidth - 4); };
    n.addEventListener('click', e => { if (e.target !== n || n.scrollWidth <= n.clientWidth) return; const r = n.getBoundingClientRect(), x = e.clientX - r.left; if (x < 34 || x > r.width - 34) n.scrollBy({ left: (x < 34 ? -0.6 : 0.6) * r.width, behavior: 'smooth' }); });
    n.addEventListener('scroll', look, { passive: true }); new ResizeObserver(look).observe(n); look();
    n.addEventListener('wheel', e => { if (n.scrollWidth > n.clientWidth && !e.deltaX) { n.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  }

  /* two pictures the style sheets need besides those of js/gfx/skin.js: the arrow at the end of a row, and the tick on a find he put on */
  function pieces() {
    const put = (k, u) => document.documentElement.style.setProperty(k, 'url(' + u + ')'), c = MD.SpriteKit.cv(11, 10), g = c.getContext('2d'), box = (q, ...r) => { g.fillStyle = q; g.fillRect(...r); }; put('--px-next', /src="([^"]+)"/.exec(MD.Skin.art('next'))[1]);
    box('#0e080b', 0, 0, 11, 10); box('#63d3b4', 1, 1, 9, 8); box('#a6f0da', 1, 1, 9, 1); box('#2f8b75', 1, 8, 9, 1); ['.......#', '......##', '#....##.', '##..##..', '.####...', '..##....'].forEach((r, y) => [...r].forEach((q, x) => { if (q === '#') box('#0d2a24', 1 + x, 2 + y, 1, 1); })); put('--px-worn', c.toDataURL());
  }
  /* what is new, for the title box (js/data/patch.js) */
  /* what is new. save.seenTips.patch: how many sets of js/data/patch.js he has had before him. Sets are only ever added, so whatever is beyond that number is new to him */
  const SETS = () => MD.DATA.patch || [], unread = () => Math.max(0, SETS().length - (MD.Meta.save.seenTips.patch || 0)), noted = () => { MD.Meta.save.seenTips.patch = SETS().length; MD.Meta.persist(); };
  const patchNotes = n => SETS().slice(0, n).map(p => '<h3>Patch notes ' + MD.esc(p.v) + '</h3><dl>' + p.lines.map(l => '<dt>' + MD.esc(l[0]) + '</dt><dd>' + MD.esc(l[1]) + '</dd>').join('') + '</dl>').join('');
  const scrolls = m => { const b = m.el.querySelector('.body'); b.tabIndex = 0; b.setAttribute('aria-label', 'Patch notes'); MD.BackUI.deep(m.el, b); };       // can be scrolled without a mouse
  /* a version he has not played yet: its notes lie over the stone, once, and whatever BackUI has to tell waits until they are put away */
  function news() { const n = unread(); if (!n || $('modal').querySelector('.news')) return; scrolls(App.modal({ title: 'Marrowdeep', sticky: true, cls: 'news', html: patchNotes(n), actions: [{ label: 'Continue', primary: true, fn: () => { noted(); MD.BackUI.next(); } }] })); }
  const bootStep = (p, msg) => { $('bootfill').style.width = p + '%'; $('bootmsg').textContent = msg; return new Promise(r => setTimeout(r, 16)); };
  async function boot() {
    if (MD.Rescue && MD.Rescue.check()) return;              // a piece is missing: not one step, or the save would be tidied by a game that does not know all of it
    try {
      try { MD.Skin.init(); pieces(); } catch (e) { console.error(e); }
      await bootStep(10, 'Loading'); await claimTab(); MD.Meta.load(); legible(); MD.Guide.settle(); MD.Meta.owed = owing;
      const tabs = $('tabs'); tabs.innerHTML = TABS.map(([id, n, ic]) => '<button class="tab" role="tab" id="tab-' + id + '" data-tab="' + id + '"><span class="vh">' + n + '</span><b class="vh"></b></button>').join(''); MD.PixelUI.earth(tabs, 2);
      tabs.onclick = e => { const b = e.target.closest('.tab'); if (b) { if (e.detail) given = b; if (b.dataset.tab !== App.tab || fold) App.show(b.dataset.tab); else if (!App.risen) App.close(); if (MD.Audio) MD.Audio.play('click'); } };
      tabs.onkeydown = e => { const T = TABS.filter(t => MD.Guide.open(t[0])), i = T.findIndex(t => t[0] === App.tab), N = T.length, to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: N - 1 }[e.key]; if (to == null) return; e.preventDefault(); const n = T[(to + N) % N][0]; App.show(n); $('tab-' + n).focus(); };
      shadeTabs(tabs); new ResizeObserver(paintTabs).observe(tabs);
      await bootStep(30, 'Loading'); try { gl = MD.Renderer.init($('world')); } catch (e) { console.error(e); gl = false; }
      if (!gl) { flat = MD.FlatView.init($('world')); $('view').classList.add('nogl'); $('flatnote').hidden = false; $('flatnote').onclick = () => { $('flatnote').hidden = true; }; }
      // draw the creatures of the coming descent's first floor before the door opens so the first fight never stutters
      const at = MD.Meta.peekBiome(), first = Object.values(MD.DATA.enemies).filter(x => !x.boss && x.biome === at);
      for (let i = 0; i < first.length; i++) { for (const f of ['idle0', 'idle1', 'attack']) MD.Sprites.get(first[i].id, f); await bootStep(35 + 45 * (i + 1) / first.length, 'Loading'); }
      await bootStep(85, 'Loading'); MD.HUD.init($('hud')); MD.Panels.init($('panels')); MD.TreeView.init($('tree'));
      announce(); tips(); document.addEventListener('keydown', keys);
      const relayout = () => { lookT = 0; draws.now(); if (gl) MD.Renderer.resize(); if (App.tab === 'tree') MD.TreeView.resize(); };
      const ro = new ResizeObserver(relayout); ro.observe($('view')); ro.observe($('side')); ro.observe($('tree'));
      $('paused').onclick = () => setPaused(false); $('unlit').onclick = () => { if (dark) relight(); }; $('view').addEventListener('pointerdown', e => { if (!e.target.closest('button')) hurry(e); });
      $('coach').onclick = coachClick;
      for (const [ev, sec] of [['pointerdown', 12], ['keydown', 12], ['wheel', 8], ['pointermove', 4], ['scroll', 6]]) $('side').addEventListener(ev, () => linger(document.body.classList.contains('tree-full') ? sec + 6 : sec), { passive: true, capture: true });
      for (const ev of ['pointerdown', 'click', 'keydown', 'wheel', 'focus', 'blur']) root.addEventListener(ev, stir, { passive: true, capture: true });
      for (const ev of ['pointerdown', 'pointermove', 'keydown', 'wheel']) root.addEventListener(ev, input, { passive: true, capture: true });
      App.close(); purse(); $('side-x').onclick = () => (App.risen ? leaveGrave() : App.close()); $('side-q').onclick = () => { if (App.tab) MD.Guide.tell(App.tab); }; $('again-go').onclick = () => { if (App.risen ? performance.now() - riseAt > 450 : !MD.Guide.before(App.descend)) App.descend(); }; $('again-back').onclick = () => { if (!App.risen) App.close(); }; booted = true; await bootStep(100, 'Loading');
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { seenAt = Date.now(); if (!left) left = MD.BackUI.look(); return; }
        const gap = lapse() + owed; owed = 0; lastT = performance.now(); if (aside) return; if (due() && !(run && run.won)) { owed = gap; curtain(); } else welcome(gap); stir();
      });
      setInterval(background, 1000);
      seenAt = Date.now(); requestAnimationFrame(t => { lastT = t; frame(t); }); $('boot').classList.add('gone'); setTimeout(() => $('boot').remove(), 700);
      const s = MD.Meta.save; if (document.hidden) left = MD.BackUI.look();
      if (!s.runs) scrolls(App.modal({
        title: 'Marrowdeep', sticky: true, cls: 'news', html: patchNotes(1),
        actions: [{ label: 'Go down', primary: true, fn: () => { noted(); MD.NameUI.first(() => MD.Cutscene.once('intro', () => App.descend())); } }]
      }));
      else {
        const sec = MD.Meta.awaySeconds(), was = MD.BackUI.look(), long = sec > AWAY, r = long ? MD.Meta.offline(sec) : nap(sec), steps = long && r ? settle() : 0; MD.Meta.here(); let said = false; const c = MD.Meta.caught; if (c && c.some(x => x.length)) setTimeout(() => App.toast({ icon: 'quill', time: 12000, full: true, keep: true, title: 'Unlocked earlier', text: [c[0].length ? (c[0].length > 1 ? 'New vocations: ' : 'New vocation: ') + c[0].join(', ') + '.' : '', c[1].length ? (c[1].length > 1 ? 'New abilities: ' : 'New ability: ') + c[1].join(', ') + '.' : ''].filter(Boolean).join(' ') }), 4000); const l = MD.Meta.limboReport; const down = () => { if (unspent(s)) rise(); else graveside(l && !l.stale ? l : null, sec, long ? r : null); news(); if (long && r) said = box({ was, sec, r, steps, closed: true, limbo: l && (l.marrow > 0 || l.sigils > 0) ? l : null }); lost(); }; function lost() { if (!said && App.summary !== l && l && (l.marrow > 0 || l.sigils > 0)) App.toast({ icon: 'marrow', color: '#f3d9b8', title: 'Last run ended early', keep: true, full: l.sigils > 0, text: '+' + MD.fmt(l.marrow) + ' marrow' + (l.sigils > 0 ? ' and +' + MD.fmt(l.sigils) + (l.sigils === 1 ? ' sigil' : ' sigils') : '') + ' from floor ' + l.floor + (l.where || '') }); }
        down.first = news;      // after an ending the notes come before the word about the absence too
        if (due()) curtain(down); else down();
      }
      if (MD.Meta.recovered) App.toast({ icon: 'quill', color: '#ef8168', keep: true, full: true, time: 12000, title: 'Your save could not be read', text: 'An older copy was loaded.' });
      coach(nextTip());
    } catch (e) { console.error(e); aside = true; if (MD.Rescue) return MD.Rescue.page(e); MD.Meta.persist = () => false; $('bootmsg').textContent = 'The game could not start. ' + e.message; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
