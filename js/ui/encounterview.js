/* Marrowdeep encounter overlay: who has stopped you, what they offer and what came of it.
   Needs nothing from hud.js or app.js: it opens itself inside #view on the 'meeting' event, follows MD.run.encounter on its own
   animation frame, and closes when that is gone. Keys 1 to 4 choose, Enter or Space walks on. Styles in css/encounters.css. */
(function (root) {
  'use strict';
  const MD = root.MD, doc = root.document; if (!doc || !MD.Encounters) return;
  const esc = MD.esc, V = MD.EncounterView = {}, IDLE = 120, GONE = 600;
  let cut = '', keyed = false, box = null, en = null, phase = '', ring = null, run = null, last = 0, spare = 0, stirred = performance.now(), touched = -1e9;

  /* has anybody been here lately? The sim asks when a meeting opens, so that a watched but deserted screen does not stand about */
  for (const ev of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']) doc.addEventListener(ev, e => { stirred = performance.now(); if (box && !box.hidden && box.contains(e.target)) touched = stirred; }, { passive: true, capture: true });
  MD.Encounters.away = () => { const s = (performance.now() - stirred) / 1000; return s > GONE ? 2 : s > IDLE ? 1 : 0; };

  function build() {
    const view = doc.getElementById('view'); if (box || !view) return !!box;
    box = doc.createElement('div'); box.className = 'meet'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'meet-name'); view.appendChild(box);
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !en) return;
      if (b.dataset.act === 'auto') { const on = b.getAttribute('aria-checked') !== 'true', set = MD.UI && MD.UI.setPref || MD.Meta.setPref; set('autoMeet', on); if (run) run.autoMeet = on; b.setAttribute('aria-checked', String(on)); cut = ''; }
      else if (b.dataset.act === 'hold') { MD.App.togglePause(); cut = ''; }
      else if (b.dataset.act === 'on') onward(); else if (b.dataset.i) choose(+b.dataset.i);
    });
    return true;
  }
  const byItself = () => !!(run.autoMeet || run.autoDraft);      // the setting, or a run that decides everything
  const alive = () => run && MD.run === run && run.encounter === en && !run.ended;
  const stopped = () => !!(MD.App && MD.App.paused), carry = () => { if (stopped()) MD.App.togglePause(); };      // whoever answers has done with reading
  function choose(i) { if (!(MD.App && MD.App.settling) && alive() && !en.result && en.choices[i] && en.choices[i].ok) { carry(); run.choose(i); if (!alive()) return; if (en.result && en.result.blank) onward(); else paint(); } }
  function onward() { if (!(MD.App && MD.App.settling) && alive() && en.result) { carry(); run.choose(0); if (!alive()) close(); } }

  /* before app.js sees them: there, digits set the speed */
  root.addEventListener('keydown', e => {
    if (!en || !box || box.hidden || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const m = doc.getElementById('modal'); if (m && !m.hidden) return;
    if (/^[1-5]$/.test(e.key)) { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) { keyed = true; choose(+e.key - 1); keyed = false; } }
    else if ((e.key === 'Enter' || e.key === ' ') && en.result && !e.repeat && (e.target === doc.body || box.contains(e.target))) { if (e.target.dataset && /^(auto|hold)$/.test(e.target.dataset.act)) return; e.stopImmediatePropagation(); e.preventDefault(); onward(); }
  }, true);

  /* ---------- drawing ---------- */
  const pics = {};
  function picture(e) { const k = e.art + e.biome; if (pics[k]) return pics[k]; const c = MD.EncounterArt && MD.EncounterArt.portrait(e); if (!c) return ''; const ks = Object.keys(pics); if (ks.length > 12) delete pics[ks[0]]; return pics[k] = c.toDataURL(); }
  const join = l => l.map((t, i) => esc(i ? t.replace(/^[A-Z](?=[a-z ])/, c => c.toLowerCase()) : t)).join(', ');
  /* the discipline an answer rests on: how good he is at it and what that is worth here */
  const craft = d => '<span class="m-disc">' + (MD.Icons ? MD.Icons.html(d.icon, { size: 16, color: '#9fc4e8' }) : '') + '<i><span>' + esc(d.name + ' ' + d.level + (d.plus == null ? '' : d.level ? ', +' + d.plus : ', no bonus')) + '</span></i></span>';
  function choice(c, i) {
    const l = [];
    if (!c.ok) l.push('<span class="m-lock">' + esc(c.why) + '</span>');
    else {
      if (c.odds == null) { if (c.good.length) l.push('<span class="m-good">' + join(c.good) + '</span>'); if (c.bad.length) l.push('<span class="m-bad">' + join(c.bad) + '</span>'); if (!l.length) l.push('<span>No effect</span>'); }
      else {
        l.push('<span class="m-good">' + (join(c.good) || 'Nothing') + '</span>'); if (c.catch.length) l.push('<span class="m-bad">' + join(c.catch) + '</span>');
        l.push('<span class="' + (c.badGood ? 'm-good' : 'm-bad') + '"><i>Fail:</i> ' + join(c.bad) + '</span>');
      }
    }
    const odds = c.ok && c.odds != null ? '<span class="m-odds" title="' + esc(c.help && c.helped ? c.help + ' adds ' + c.helped + '%' : 'Chance of success') + '"><b>' + c.odds + '%</b>' + (c.help && !c.disc ? '<small>' + esc(c.help) + (c.helped ? ' +' + c.helped : '') + '</small>' : '') + '</span>' : '';
    return '<button type="button" class="m-pick" data-i="' + i + '" style="--i:' + i + '"' + (c.ok ? '' : ' disabled') + '><kbd>' + (i + 1) + '</kbd><span class="m-what"><b>' + esc(c.label) + '</b>' +
      (c.cost.length && c.ok ? '<em>Costs ' + esc(c.cost.join(' and ')) + '</em>' : '') + (i === en.idle ? '<u>Default</u>' : '') + (c.disc && c.ok ? craft(c.disc) : '') + (c.ok && c.both && c.both.length ? '<span class="m-both">' + (c.both.length < 2 && /^Trains /.test(c.both[0]) ? 'Trains either way' : join(c.both) + ' either way') + '</span>' : '') + '</span>' + odds + '<span class="m-does">' + l.join('') + '</span></button>';
  }
  function paint() {
    phase = en.result ? 'done' : 'ask'; const r = en.result, auto = byItself();
    const src = picture(en); let h = '<div class="m-card ' + phase + '">' + (src ? '<div class="m-pic"><img alt="" src="' + src + '"></div>' : '') + '<header><div class="h-ring" aria-hidden="true"><b></b></div><div><h3 id="meet-name">' + esc(en.name) + '</h3>';
    if (!r) h += (en.text ? '<p>' + esc(en.text) + '</p>' : '') + '</div></header><div class="m-picks">' + en.choices.map(choice).join('') + '</div><i class="m-more" aria-hidden="true">' + (MD.Icons ? MD.Icons.html('arrowup', { size: 20, color: '#f3d9b8' }) : '') + '</i>';
    else h += '<div class="m-told"><p class="m-said">' + esc(en.choices[r.choice].label) + '</p>' + (en.choices[r.choice].odds != null ? (r.win ? '<p class="m-out m-good">Success</p>' : '<p class="m-out m-bad">Failed</p>') : '') + '</div></div></header><div class="m-end" role="status">' + (r.text ? '<p>' + esc(r.text) + '</p>' : '') + (r.lines.length ? '<ul>' + r.lines.map((l, i) => '<li class="' + (l.good ? 'm-good' : 'm-bad') + '" style="--i:' + i + '">' + esc(l.text) + '</li>').join('') + '</ul>' : '') + '</div>';
    h += '<footer><button type="button" class="hold" data-act="hold"></button>' + (r ? '<button type="button" class="pxbtn" data-act="on"><span class="vh">' + (r.fight ? 'Get ready' : r.skip ? 'Go down' : 'Walk on') + '</span></button>' : '') + '<button type="button" class="pxbtn auto" data-act="auto" role="checkbox" aria-checked="' + auto + '"><span class="vh">Answer encounters</span></button></footer></div>';
    const had = box.contains(doc.activeElement); box.innerHTML = h; box.scrollTop = 0; ring = box.querySelector('.h-ring'); cut = ''; if (list()) list().addEventListener('scroll', more, { passive: true }); if ((had || keyed) && r) box.querySelector('[data-act=on]').focus({ preventScroll: true });      // answered by key: Enter should walk on
    box.setAttribute('aria-live', 'polite'); clock();
  }
  const slim = () => box.clientWidth < 480 || box.clientHeight < 400;
  function clock() { MD.PixelUI.dial(ring, en.t / Math.max(0.1, en.max), Math.max(0, Math.ceil(en.t)), slim() ? 1.5 : 2); const key = [box.clientWidth, box.clientHeight, root.devicePixelRatio, stopped()].join(); if (key !== cut) { cut = key; const at = list() && list().scrollTop; full(false); dress(false); if (box.firstChild.offsetHeight + (aside() ? 8 : 16) > box.clientHeight || below() > 1) dress(true); if (out() > 0) full(true); if (at) list().scrollTop = at; more(); } }
  /* held sideways the answers have a side of their own, and may be longer than it (css/encounters.css) */
  const px = (n, k) => parseFloat(getComputedStyle(n)[k]) || 0;      // measured by offsets: what scrolls counts the 5 px everything is still rising (m-in)
  const list = () => box.querySelector('.m-picks'), aside = () => { const l = list(); return !!l && getComputedStyle(l).overflowY === 'auto'; }, below = () => { const l = list(), z = l && l.lastElementChild; return z && aside() ? z.offsetTop + z.offsetHeight + px(l, 'paddingBottom') - l.offsetTop - l.clientHeight - l.scrollTop : 0; }, more = () => { box.firstChild.classList.toggle('more', below() > 4); };
  /* still too much with small names (large letters, a small window): then the answers alone are pushed in every layout, so that name, clock and pause stay in sight, and the picture makes room */
  const out = () => box.firstChild.offsetHeight + 2 * px(box.firstChild, 'marginTop') - box.clientHeight;
  function full(on) { const l = list(), own = aside(); box.firstChild.classList.toggle('full', on); if (l) l.style.maxHeight = ''; if (!on) return; dress(true); if (l && !own && out() > 0) l.style.maxHeight = Math.max(96, l.offsetHeight - out()) + 'px'; rim(); }
  /* the grain is quiet where words lie on it */
  const calm = (n, col) => { const c = n._pic; if (!c || n._quiet === n._board) return; n._quiet = n._board; const g = c.getContext('2d'); g.fillStyle = col; g.globalAlpha = 0.6; g.fillRect(6, 3, c.width - 12, c.height - 6); g.globalAlpha = 1; };
  const rim = () => MD.PixelUI.frame(box.firstChild, { tone: 'plaque', rim: '#8a6a4c', seed: 33, k: 2 });
  /* letters first, since they decide how tall everything is, then the frames. tight: smaller names, when it would not all fit */
  function dress(tight) {
    const P = MD.PixelUI, k = slim() ? 1.5 : 2, all = s => box.querySelectorAll(s), set = (s, o) => P.words(all(s), o), face = tight || slim() ? 'small' : 'tall'; box.firstChild.classList.toggle('tight', tight);
    set('h3', { face: tight && box.clientHeight < 400 && box.firstChild.classList.contains('full') ? 'small' : 'tall', k }); set('header p, .m-end p, .m-end li', { k }); set('kbd, .m-odds b, .m-odds small', { k, snug: true }); set('.m-odds b', { k, face, snug: true }); set('.m-what b', { k, face, snug: aside() }); all('.m-disc i span').forEach(n => P.words(n, { k, snug: true, room: n.closest('.m-what').clientWidth - 22 })); set('.m-what em, .m-what u, .m-both, .m-does span', { k, snug: true });
    all('.m-pick').forEach((n, i) => { const tone = n.disabled ? 'off' : 'plank'; P.frame(n, { tone, seed: i + 20, k: 2 }); calm(n, P.TONES[tone].wood); }); const on = box.querySelector('[data-act=on]'), auto = box.querySelector('[data-act=auto]'), yes = auto.getAttribute('aria-checked') === 'true', answer = 'Answer encounters'; auto.querySelector('.vh').textContent = answer;
    const hold = box.querySelector('.hold'), held = stopped(); hold.setAttribute('aria-label', held ? 'Continue' : 'Pause'); P.board(hold, { mark: held ? 'play' : 'pause', tone: held ? 'bone' : 'wood', seed: 32, k: 2 });
    if (on) P.button(on, { label: on.textContent, face: 'tall', tone: 'glow', seed: 30, k: 2, pad: 24 }); P.button(auto, { label: answer, mark: yes ? 'tick' : 'box', tone: yes ? 'lit' : 'wood', seed: 31, k: 2 }); rim();
  }
  function close() { en = null; if (box) { box.hidden = true; box.innerHTML = ''; } const hud = doc.getElementById('hud'); if (hud) hud.classList.remove('met'); }
  function follow(t) {
    const dt = Math.min(0.1, Math.max(0, (t - last) / 1000)); last = t;
    if (!en) return; if (!alive()) return close();
    if (en.result && en.result.blank) return root.requestAnimationFrame(follow);      // over with the next step
    if ((en.result ? 'done' : 'ask') !== phase) paint();
    // somebody is reading: the clock waits, up to a point
    const now = performance.now();
    if (!byItself()) {
      if (en.away && now - stirred < 500) { en.away = 0; if (!en.result) en.t = en.max = en.read || MD.Encounters.tuning.think; }
      if (spare > 0 && now - touched < 1500 && en.t < (en.result ? 2.5 : 6)) { const k = Math.min(dt, spare); spare -= k; en.t += k; }
    }
    clock(); root.requestAnimationFrame(follow);
  }
  MD.bus.on('meeting', () => {
    run = MD.run; if (!run || !run.encounter || !build()) return;
    en = run.encounter; spare = 14; touched = -1e9; box.hidden = false; box.classList.toggle('fast', byItself() || en.away > 1); const hud = doc.getElementById('hud'); if (hud) hud.classList.add('met');
    paint(); last = performance.now(); root.requestAnimationFrame(follow); if (MD.Audio && MD.Audio.play) MD.Audio.play('caller');
  });
  /* how it went, by ear: somebody has had enough, a door shut, or a hand shaken, which is short where nothing came of it */
  MD.bus.on('meetingdone', d => { const q = MD.run && MD.run.encounter && MD.run.encounter.result, l = q && q.lines || []; if (MD.Audio && MD.Audio.play) q && q.fight ? MD.Audio.play('rage') : d.outcome !== 'win' || l.length && !l.some(x => x.good) ? MD.Audio.play('shut') : MD.Audio.play('agreed', !l.length); });
})(typeof window !== 'undefined' ? window : globalThis);
