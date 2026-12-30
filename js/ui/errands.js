/* Marrowdeep, errands on screen: what a keeper hands him on the tombstone page, the line under the name of the floor, the toasts and the block on the page of the door.
   js/errands.js knows the rules; hud.js and endgame.js ask for the pieces through MD.ErrandsUI. Styles: css/errands.css. Test: tools/errands-ui-test.js.
   Nothing here waits for anybody: the button for another errand is a favour, not a question. */
(function (root) {
  'use strict';
  const MD = root.MD, V = MD.ErrandsUI = {}, E = () => MD.Errands, UI = () => MD.UI, esc = s => MD.esc(String(s == null ? '' : s)), fmt = n => MD.fmt(n), GOLD = '#e8b45c', GLOW = '#63d3b4';
  const WHO = { choir: ['They have', 'them'], landlady: ['She has', 'her'], bottom: ['It has', 'it'] }, has = v => (WHO[v.door] || ['He has'])[0], up = s => s.charAt(0).toUpperCase() + s.slice(1), times = n => fmt(n) + (n === 1 ? ' errand' : ' errands');
  const hand = () => (E() && E().hand ? E().hand() : null), state = () => (E() && E().state ? E().state() : null) || { total: 0 }, owed = () => (E() && E().owed ? E().owed() : 0), thanks = () => (E() && E().thanks ? E().thanks() : []), live = () => !!MD.run && !MD.run.ended;
  const sigils = n => fmt(n) + (n === 1 ? ' sigil' : ' sigils'), pay = n => (n > 0 ? '<p class="err-p">' + sigils(n) + ', at your funeral.</p>' : ''), end = s => (/[.!?”]$/.test(s) ? s : s + '.');
  const pic = (v, size, color) => '<span class="err-i">' + UI().icon(v.icon || 'scroll', size, color || GOLD) + '</span>', swap = '<button type="button" class="btn small" data-err="swap">Something else</button>';

  /* ================= words ================= */
  /* how far along: '2 of 6, floor 67', '34 of 60', 'floor 160' */
  const far = v => [v.need > 1 && !v.deliver ? fmt(v.have) + ' of ' + fmt(v.need) : '', v.floor ? 'floor ' + v.floor : ''].filter(Boolean).join(', ');
  /* the line over the dungeon. short: on a narrow screen only the next thing to look out for */
  V.line = function (v, short) { const w = far(v); return short ? up(v.floor ? 'floor ' + v.floor : w || v.name) : v.name + (w ? /[?]$/.test(v.name) ? ' ' + up(w) : ', ' + w : ''); };
  V.tip = v => '<h3>' + esc(v.name) + '</h3><p>' + esc(v.task) + '</p>' + (v.pay > 0 ? '<p>' + sigils(v.pay) + ', at your funeral.</p>' : '');

  /* ================= the tombstone ================= */
  const row = v => '<div class="err-r">' + pic(v, 40) + '<div><b>' + esc(v.name) + '</b><p class="err-q">' + esc(v.ask) + '</p><p>' + esc(v.task) + '</p>' + pay(v.pay) + '</div></div>';
  const given = v => '<h4>' + has(v) + ' something for you, though.</h4>' + row(v) + swap;
  /* s: what M.finishRun gave back. Done comes first, then what is new, or what is still in the bag */
  V.summary = function (s) {
    if (!s || !E()) return ''; let out = ''; const d = s.errandDone, h = hand();
    if (d) { const st = state(), t = thanks().find(q => q.have && q.n === st.total); out += '<div class="err-s done"><h4>Done: ' + esc(d.name) + '</h4><div class="err-r">' + pic(d, 40, GLOW) + '<div><p>' + esc(d.text) + '</p>' + pay(d.pay) + (t ? '<p class="err-t"><b>' + esc(t.name) + '.</b> ' + esc(end(t.text)) + '</p>' : '') + '</div></div></div>'; }
    if (s.errandGiven) { const v = h || s.errandGiven; out += '<div class="err-s" data-err="given" role="status">' + given(v) + '</div>'; }
    else if (h && !s.place && !s.guest) out += '<div class="err-s line">' + pic(h, 20) + '<p><b>In hand:</b> ' + esc(V.line(h)) + '.</p></div>';
    return out;
  };

  /* ================= the page of the door ================= */
  V.books = function () {
    const st = state(), v = hand(), l = thanks(), last = l.filter(q => q.have).pop(), next = E() && E().next ? E().next() : null, o = owed(); if (!E() || !v && !st.total) return '';
    const mark = (t, on) => '<li class="' + (on ? 'ok' : '') + '"><b>' + esc(t.name) + '.</b> ' + esc(t.text) + (on ? '' : ' <i>After ' + (st.total ? fmt(t.n - st.total) + ' more' : times(t.n)) + '.</i>') + '</li>';
    return '<div class="err-b"><h4>On their books <span>' + (st.total ? times(st.total) + ' done' : 'nothing done yet') + (o > 0 ? ', ' + sigils(o) + ' owed' : '') + '</span></h4>' +
      (v ? '<div class="err-r">' + pic(v, 40) + '<div><b>' + esc(v.name) + '</b>' + (far(v) ? ' <span>' + esc(far(v)) + '</span>' : '') + '<p>' + esc(v.task) + '</p>' + pay(v.pay) + '</div>' + (live() ? '' : swap) + '</div>' : '') +
      (last || next ? '<ul>' + (last ? mark({ n: last.n, name: last.name, text: end(last.text) }, true) : '') + (next ? mark({ n: next.n, name: next.name, text: end(next.text) }, false) : '') + '</ul>' : '') + (o > 0 ? '<p class="fine">What they owe you is paid at the next burial, or when you are dug up.</p>' : '') + '</div>';
  };

  /* ================= wiring ================= */
  if (!root.document) return;
  root.document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-err=swap]'); if (!b || !E() || !E().swap) return; const A = MD.App, ok = E().swap(), v = hand(), box = b.closest('[data-err=given]');
    if (A && A.autoIn != null && A.autoIn < 10) A.autoIn = 10;      // time to read the new one
    if (!ok) { b.disabled = true; b.textContent = 'There is nothing else'; return; }
    if (MD.Audio) try { MD.Audio.play('equip'); } catch (x) { /* silence is fine */ }
    const g = root.document.querySelector('.hud [data-err=given]'), l = root.document.querySelector('.hud .err-s.line');      // the stone is drawn once, so it is told here, wherever the button was
    if (g && v) { g.innerHTML = given(v); if (box) g.querySelector('[data-err=swap]').focus({ preventScroll: true }); } if (l && v) l.innerHTML = pic(v, 20) + '<p><b>In hand:</b> ' + esc(V.line(v)) + '.</p>'; if (MD.Panels && MD.Panels.refresh) MD.Panels.refresh();
  });
  const toast = o => { if (MD.App && MD.App.toast) MD.App.toast(o); };
  MD.bus.on('errand', d => {
    const v = d && d.view; if (!v || !live()) return; if (MD.Panels && MD.Panels.active === 'door' && MD.Panels.refresh) MD.Panels.refresh();
    if (d.what === 'stop') toast({ icon: v.icon || 'scroll', color: GOLD, time: 3400, title: v.name, text: (v.deliver ? (d.text || '').replace(/^Then /, 'Now ') : (v.need > 1 ? fmt(v.have) + ' of ' + fmt(v.need) + '. ' : '') + (v.floor ? 'Next on floor ' + v.floor + '.' : '')) });
    else if (d.what === 'done') { const w = v.pay > 0 ? v.pay : d.pay, home = !!(MD.run.deep && MD.run.deep.barred);      // sent home at once: the tombstone says it again
      toast({ icon: v.icon || 'scroll', color: GLOW, time: home ? 4000 : 7000, keep: !home, full: true, title: 'Done: ' + v.name, text: (d.text || '') + (w > 0 ? ' ' + sigils(w) + ', at your funeral.' : '') }); }
  });
})(typeof window !== 'undefined' ? window : globalThis);
