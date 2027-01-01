/* Marrowdeep, what the Burial page says at the first burial and just after it, and the back page of the rites (js/late.js, js/data/late.js), there, on the Hero page and on the way down.
   MD.LateUI = { first() -> html in place of 'It is time.' while he has never been buried, begins() -> show the short row?, starter({group, modText}) -> blocks: three rites to begin with,
     blocks({group}) -> the back page, hero(group) -> what is in force, acts } */
(function (root) {
  'use strict';
  const MD = root.MD, L = MD.Late, U = MD.LateUI = {}, esc = s => MD.esc(String(s)); if (!L) return;
  const icon = (id, size, c) => MD.UI.icon(id, size, c), st = { all: false }, sig = n => MD.fmt(n) + (n === 1 ? ' sigil' : ' sigils');

  /* ================= the first burial ================= */
  const GOAL = 20, MINUTES = 30;      // floors, and how long it takes to be back: the measure in DESIGN.md, "Pacing": 20 to 30 minutes after a burial at floor 20
  U.first = function () {
    const M = MD.Meta, s = M.save; if (s.burials || !M.canBury().ok) return ''; const life = s.maxFloorThisLife, more = MD.cfg.sigils(life + 1) - M.sigilsOnBury();

    return '<div class="bury-h bury-1st"><p>You will be back on floor ' + GOAL + ' in about ' + MINUTES + ' minutes.</p>' + (more > 0 ? '<p>Clearing two more floors adds ' + sig(more) + '.</p>' : '') + '</div>';


  };

  /* ================= after it: three rites, and not three screens of them ================= */
  const START = [['bentclock', 'Unlocks 2x speed'], ['ossuary'], ['gravestrength']], FEW = 3;
  const ranks = () => Object.keys(MD.DATA.sigils).reduce((n, id) => n + MD.Meta.sigilRank(id), 0);
  U.begins = () => { const s = MD.Meta.save; return s.burials === 1 && s.sigils > 0 && ranks() < FEW; };
  U.starter = function (k) {
    const M = MD.Meta, D = MD.DATA.sigils; return [['s-rites', '<section class="first-r" aria-label="Suggested first rites"><h4>Suggested first rites</h4><ul>' + START.map(([id, says]) => {
      const r = D[id], n = M.sigilRank(id), c = M.sigilCost(id), done = id === 'bentclock' && n > 0, ok = c <= M.save.sigils, t = says || k.modText(r.mods); return '<li class="' + (n ? 'has' : '') + '">' + icon(r.icon, 40, n ? '#e08a86' : '#c9a98d') + '<span><b>' + esc(r.name) + '</b><i>' + esc(t.charAt(0).toUpperCase() + t.slice(1)) + (n && !done ? ' a rank' : '') + '</i></span>' +
        (done ? '<em>Yours</em>' : '<button type="button" class="btn small" data-act="rite" data-id="' + id + '"' + (ok ? '' : ' disabled') + ' aria-label="Buy ' + esc(r.name) + ' for ' + sig(c) + '">' + icon('sigil', 20, ok ? '#63d3b4' : '#8a7068') + ' <i>' + MD.fmt(c) + '</i></button>') + '</li>';
    }).join('') + '</ul></section>']];
  };

  /* ================= the back page ================= */
  function facts(r) {
    const a = r.id === 'song' ? L.song() : null, d = a && MD.Meta.abilityDef ? MD.Meta.abilityDef(a.id || a) : null;
    return '<p class="deed-m">' + esc(r.gives) + '</p>' + (r.costs ? '<p class="back-c">' + esc(r.costs) + '</p>' : '') + (d ? '<p class="fine">Now: ' + esc(d.name) + '.' + (/^(buff|debuff)$/.test(d.kind) ? ' ' : '') + '</p>' : r.id === 'song' ? '<p class="fine">Your ability slots are empty.</p>' : '');
  }
  function card(r, on, asks, room) {
    const b = asks ? (on || room ? '<button type="button" class="btn small' + (on ? '' : ' primary') + '" data-act="lateTake" data-id="' + r.id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Put back ' : 'Take ') + esc(r.name) + '">' + (on ? 'Put back' : 'Take') + '</button>' : '') : '';
    return ['b-' + r.id, '<article class="rite back' + (on ? ' has' : '') + '"><div class="deed-i">' + icon(r.icon, 40, on ? '#e08a86' : '#8a7068') + '</div><div><h4>' + esc(r.name) + (on ? '<em class="abil-in">' + (asks ? 'Taken' : 'Active') + '</em>' : '') + '</h4>' + facts(r) + '</div>' + b + '</article>'];
  }
  U.blocks = function (k) {
    if (!L.open()) return []; const asks = L.asks(), now = L.now(), was = L.was(), all = L.list(), most = MD.DATA.lateCfg.most, room = now.length < most, out = [];
    out.push(['g-back', k.group('Extra rites', now.length + ' of ' + most + ' taken')]);
    const say = asks ? 'Take ' + most + '. They are free. You can change them until the next run.'
      : now.length ? 'Active until the next burial.' : 'None active. You choose ' + most + ' after the next burial.';
    out.push(['b-say', '<div class="back-s"><p>' + say + '</p>' + (asks && !now.length && was.length ? '<button type="button" class="btn wide" data-act="lateAgain">' + 'Take again: ' + esc(was.map(r => r.name).join(', ')) + '</button>' : '') + '</div>']);
    const more = !asks && !st.all; for (const r of asks ? all : now.concat(more ? [] : all.filter(r => !now.includes(r)))) out.push(card(r, now.includes(r), asks, room));
    if (!asks) out.push(['b-all', '<button type="button" class="btn ghost wide" data-act="lateAll">' + (more ? 'Show all' : 'Show less') + '</button>']);
    return out;
  };
  /* at the end of the tab "Exhumation" nobody sees the page with the rites */
  U.pointer = () => (L.asks() && L.now().length < MD.DATA.lateCfg.most ? [['x-back', '<button type="button" class="btn wide back-p" data-act="exhPage" data-v="burial">Choose extra rites</button>']] : []);

  U.hero = function (group) {
    if (!L.open()) return []; const now = L.now(); return [['g-back', group('Extra rites')], ...(now.length ? now : [null]).map(r => ['b-' + (r ? r.id : 'none'), '<div class="stat back-h"><button type="button" data-act="lateGo"' + (r ? MD.UI.tip('<h3>' + esc(r.name) + '</h3><p>' + esc(r.gives) + '</p>' + (r.costs ? '<p>' + esc(r.costs) + '</p>' : '')) : '') + '><span>' + (r ? icon(r.icon, 20, '#e08a86') + esc(r.name) : 'None active') + '</span><b>' + (L.asks() ? 'Choose' : 'Show') + '</b></button></div>'])];
  };
  U.acts = {
    lateTake: d => { if (L.take(d.id) && MD.Audio) MD.Audio.play(L.now().some(r => r.id === d.id) ? 'buy' : 'click'); }, lateAgain: () => { if (L.again() && MD.Audio) MD.Audio.play('buy'); }, lateAll: () => { st.all = !st.all; },
    lateGo: () => { MD.App.show('burial'); const n = document.querySelector('.pnl-burial .back-s'); if (n) n.scrollIntoView({ block: 'center' }); }
  };

  /* ================= on the way ================= */
  MD.bus.on('late', d => {
    const A = MD.App; if (!A || !A.toast || document.hidden) return;      // told is only written down when it could be seen
    if (d.open) return A.toast({ icon: 'scroll', color: '#63d3b4', keep: true, full: true, time: 10000, title: 'Extra rites unlocked', text: L.asks() ? 'Take two for this life.' : '' });
    if (d.empty) { MD.Meta.save.late.told = 1; A.toast({ icon: 'scroll', color: '#c9a98d', full: true, time: 8000, title: d.empty > 1 ? 'No extra rites taken' : 'Only 1 extra rite taken', text: 'You choose again after the next burial.' }); }
  });
  /* dying is not the only way to be paid any more */
  let plain = null; MD.bus.on('floor', () => { const b = document.querySelector('.h-climb'), r = MD.run; if (!b || !r) return; if (plain == null) plain = b.dataset.tip; const t = r.late && r.late.includes('supper') ? '<p>End this run. Get +' + MD.DATA.lateCfg.supper.more + '% marrow and gold.</p>' : plain; if (b.dataset.tip !== t) b.dataset.tip = t; });
})(typeof window !== 'undefined' ? window : globalThis);
