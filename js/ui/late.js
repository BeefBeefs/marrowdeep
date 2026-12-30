/* Marrowdeep, what the Burial page says at the first burial and just after it, and the back page of the rites (js/late.js, js/data/late.js), there, on the Hero page and on the way down.
   MD.LateUI = { first(asked) -> html in place of 'It is time.' while he has never been buried, begins() -> show the short row?, starter({group, modText}) -> blocks: three rites to begin with,
     blocks({group}) -> the back page, hero(group) -> what is in force, acts } */
(function (root) {
  'use strict';
  const MD = root.MD, L = MD.Late, U = MD.LateUI = {}, esc = s => MD.esc(String(s)), num = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six'][n] || String(n); if (!L) return;
  const icon = (id, size, c) => MD.UI.icon(id, size, c), st = { all: false }, sig = n => MD.fmt(n) + (n === 1 ? ' sigil' : ' sigils');

  /* ================= the first burial ================= */
  const GOAL = 20;      // floors. How long it takes is the measure in DESIGN.md, "Pacing": 20 to 30 minutes after a burial at floor 20
  U.first = function (asked) {
    const M = MD.Meta, s = M.save; if (s.burials || !M.canBury().ok) return ''; const life = s.maxFloorThisLife, now = M.sigilsOnBury(), more = MD.cfg.sigils(life + 1) - now, far = life > 26;
    if (asked) return '<p class="fine">You will be back on floor ' + GOAL + ' in about half an hour. What goes in the ground stays there.</p>';
    return '<div class="bury-h bury-1st"><p>It is time. It costs less than it looks.</p><dl><div><dt>What it costs</dt><dd>About half an hour. That is how long most need to be back on floor ' + GOAL + (far ? ', and the rest goes faster than it did the first time' : ', and then they go past it') + '.</dd></div>' +
      '<div><dt>What it pays</dt><dd>' + sig(now) + '. They buy rites, which you keep for good, and every sigil makes you stronger by itself.</dd></div>' +
      (more > 0 ? '<div><dt>If you wait</dt><dd>Two floors deeper would pay ' + MD.fmt(more) + ' more. Nobody is counting but you.</dd></div>' : '') + '</dl></div>';
  };

  /* ================= after it: three rites, and not three screens of them ================= */
  const START = [['bentclock', 'Your own clock may go at 2x. Press the speed above the dungeon'], ['ossuary'], ['gravestrength']], FEW = 3;
  const ranks = () => Object.keys(MD.DATA.sigils).reduce((n, id) => n + MD.Meta.sigilRank(id), 0);
  U.begins = () => { const s = MD.Meta.save; return s.burials === 1 && s.sigils > 0 && ranks() < FEW; };
  U.starter = function (k) {
    const M = MD.Meta, D = MD.DATA.sigils; return [['s-rites', '<section class="first-r" aria-label="Good to begin with"><h4>Good to begin with</h4><ul>' + START.map(([id, says]) => {
      const r = D[id], n = M.sigilRank(id), c = M.sigilCost(id), done = id === 'bentclock' && n > 0, ok = c <= M.save.sigils, t = says || k.modText(r.mods); return '<li class="' + (n ? 'has' : '') + '">' + icon(r.icon, 40, n ? '#e08a86' : '#c9a98d') + '<span><b>' + esc(r.name) + '</b><i>' + esc(t.charAt(0).toUpperCase() + t.slice(1)) + (n && !done ? ' a rank' : '') + '</i></span>' +
        (done ? '<em>Yours</em>' : '<button type="button" class="btn small" data-act="rite" data-id="' + id + '"' + (ok ? '' : ' disabled') + ' aria-label="Buy ' + esc(r.name) + ' for ' + sig(c) + '">' + icon('sigil', 20, ok ? '#63d3b4' : '#8a7068') + ' <i>' + MD.fmt(c) + '</i></button>') + '</li>';
    }).join('') + '</ul></section>']];
  };

  /* ================= the back page ================= */
  function facts(r) {
    const a = r.id === 'song' ? L.song() : null, d = a && MD.Meta.abilityDef ? MD.Meta.abilityDef(a.id || a) : null;
    return '<p class="deed-m">' + esc(r.gives) + '</p><p class="back-c">' + esc(r.costs) + '</p>' + (d ? '<p class="fine">As things are, that is ' + esc(d.name) + '.' + (/^(buff|debuff)$/.test(d.kind) ? ' Saying it twice adds nothing.' : '') + '</p>' : r.id === 'song' ? '<p class="fine">Your slots are empty. So would this be.</p>' : '');
  }
  function card(r, on, asks, room) {
    const b = asks ? (on || room ? '<button type="button" class="btn small' + (on ? '' : ' primary') + '" data-act="lateTake" data-id="' + r.id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Put back ' : 'Take ') + esc(r.name) + '">' + (on ? 'Put back' : 'Take') + '</button>' : '') : '';
    return ['b-' + r.id, '<article class="rite back' + (on ? ' has' : '') + '"><div class="deed-i">' + icon(r.icon, 40, on ? '#e08a86' : '#8a7068') + '</div><div><h4>' + esc(r.name) + (on ? '<em class="abil-in">' + (asks ? 'Taken' : 'In force') + '</em>' : '') + '</h4><p>' + esc(r.line) + '</p>' + facts(r) + '</div>' + b + '</article>'];
  }
  U.blocks = function (k) {
    if (!L.open()) return []; const asks = L.asks(), now = L.now(), was = L.was(), all = L.list(), most = MD.DATA.lateCfg.most, room = now.length < most, out = [];
    out.push(['g-back', k.group('The back page', asks ? (now.length ? num(now.length) + ' of ' + num(most) + ' taken' : 'none taken yet') : 'two of ' + num(all.length) + ' for one life')]);
    const say = asks ? (now.length < most ? 'All 24 are done, so somebody turned the list over. Take two. They cost no sigils, which should worry you, and hold for this life. You can change your mind until you go down.' : 'Two are taken. Put one back to take another. After the first descent it is settled.')
      : now.length ? (now.length > 1 ? 'These two hold' : 'This one holds') + ' until you are buried again. Then you choose afresh.' : 'Nothing from this page is in force. You have been down already in this life. After the next burial you choose two of these.';
    out.push(['b-say', '<div class="back-s"><p>' + say + '</p>' + (asks && !now.length && was.length ? '<button type="button" class="btn wide" data-act="lateAgain">' + (was.length > 1 ? 'The same two again: ' : 'The same again: ') + esc(was.map(r => r.name).join(', ')) + '</button>' : '') + '</div>']);
    const more = !asks && !st.all; for (const r of asks ? all : now.concat(more ? [] : all.filter(r => !now.includes(r)))) out.push(card(r, now.includes(r), asks, room));
    if (!asks) out.push(['b-all', '<button type="button" class="btn ghost wide" data-act="lateAll">' + (more ? now.length ? 'Show the others' : 'Show what is on it' : 'Show less') + '</button>']);
    return out;
  };
  /* at the end of the tab "Exhumation" nobody sees the page with the rites */
  U.pointer = () => (L.asks() && L.now().length < MD.DATA.lateCfg.most ? [['x-back', '<button type="button" class="btn wide back-p" data-act="exhPage" data-v="burial">Choose from the back page before you go down</button>']] : []);

  U.hero = function (group) {
    if (!L.open()) return []; const now = L.now(); return [['g-back', group('From the back page', now.length ? 'for this life' : '')], ...(now.length ? now : [null]).map(r => ['b-' + (r ? r.id : 'none'), '<div class="stat back-h"><button type="button" data-act="lateGo"' + (r ? MD.UI.tip('<h3>' + esc(r.name) + '</h3><p>' + esc(r.gives) + '</p><p>' + esc(r.costs) + '</p>') : '') + '><span>' + (r ? icon(r.icon, 20, '#e08a86') + esc(r.name) : 'Nothing in force') + '</span><b>' + (L.asks() ? 'Choose' : 'See it') + '</b></button></div>'])];
  };
  U.acts = {
    lateTake: d => { if (L.take(d.id) && MD.Audio) MD.Audio.play(L.now().some(r => r.id === d.id) ? 'buy' : 'click'); }, lateAgain: () => { if (L.again() && MD.Audio) MD.Audio.play('buy'); }, lateAll: () => { st.all = !st.all; },
    lateGo: () => { MD.App.show('burial'); const n = document.querySelector('.pnl-burial .back-s'); if (n) n.scrollIntoView({ block: 'center' }); }
  };

  /* ================= on the way ================= */
  MD.bus.on('late', d => {
    const A = MD.App; if (!A || !A.toast || document.hidden) return;      // told is only written down when it could be seen
    if (d.open) return A.toast({ icon: 'scroll', color: '#63d3b4', keep: true, full: true, time: 10000, title: 'The list has a back page', text: L.asks() ? 'All 24 rites are complete. Turn over and take two more, for this life.' : 'All 24 rites are complete. From the next burial on you take two more for each life.' });
    if (d.empty) { MD.Meta.save.late.told = 1; A.toast({ icon: 'scroll', color: '#c9a98d', full: true, time: 8000, title: d.empty > 1 ? 'Nothing from the back page' : 'One place left empty', text: (d.empty > 1 ? 'You went down without choosing, so nothing is in force' : 'You went down with one rite, so one is in force') + '. You choose again after the next burial.' }); }
  });
  /* dying is not the only way to be paid any more */
  let plain = null; MD.bus.on('floor', () => { const b = document.querySelector('.h-climb'), r = MD.run; if (!b || !r) return; if (plain == null) plain = b.dataset.tip; const t = r.late && r.late.includes('supper') ? '<p>End this descent now and go home for supper. The last rites are paid, and marrow and gold are worth ' + MD.DATA.lateCfg.supper.more + '% more.</p>' : plain; if (b.dataset.tip !== t) b.dataset.tip = t; });
})(typeof window !== 'undefined' ? window : globalThis);
