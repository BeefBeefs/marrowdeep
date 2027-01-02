/* Marrowdeep, coming back: the one box that tells what went on without him, for a game that was closed as well as for a night in a hidden tab. js/ui/app.js pays and decides when he has been gone long
   enough; this file remembers how things stood, finds out what is new and says it. It never pays anybody.
   MD.BackUI = { up, holds(), look() -> how things stand, tell(facts), learned(was) -> { deeds, vocations, abilities, disciplines }, words(stone) -> the line on the stone }
   facts: { was: look() from before, sec: how long he was gone, r: M.offline()'s report or null, n: descents that ended, floor, marrow, gold: what those brought, finds: [items], by: { id: { name, n } },
            steps: improvements at the anvil, limbo: M.limboReport of the descent the closed page cut short, closed: the page itself was gone } */
(function (root) {
  'use strict';
  const MD = root.MD, doc = root.document, U = MD.BackUI = { up: false }; if (!doc) return;
  const $ = id => doc.getElementById(id), D = MD.DATA, esc = MD.esc, icon = (i, c) => MD.Icons.html(i, { size: 20, color: c }), save = () => MD.Meta.save;
  const DEAF = 450, SHORT = 180;       // milliseconds before the box can be pressed: the finger that woke the phone is not an answer. Seconds of lantern that are worth no word

  /* ---------- how things stood, and what is new since ---------- */
  U.look = () => { const s = save(), disc = {}; for (const id in s.disc) disc[id] = s.disc[id].l; return { of: s, at: Date.now(), ever: s.maxFloorEver, disc, tree: Object.assign({}, s.tree), deeds: Object.assign({}, s.deeds), vocs: Object.assign({}, s.vocs), abil: MD.Meta.abilitiesKnown() }; };
  const named = (list, book) => list.filter(id => book && book[id]).map(id => book[id].name);
  U.learned = function (was) {
    const s = save(), up = Object.keys(s.disc).map(id => ({ d: D.disciplines[id], to: s.disc[id].l, n: s.disc[id].l - (was.disc[id] || 0) })).filter(x => x.d && x.n > 0).sort((a, b) => b.n - a.n || b.to - a.to);
    return { deeds: named(Object.keys(s.deeds).filter(id => !was.deeds[id]), D.deeds), vocations: named(Object.keys(s.vocs).filter(id => !was.vocs[id]), D.vocations), abilities: named(MD.Meta.abilitiesKnown().filter(id => !was.abil.includes(id)), D.abilities), disciplines: up.map(x => x.d.name + '\u00a0' + x.to) };
  };
  function grown(was) {
    const s = save(), T = D.tree ? D.tree.nodes : {}; let ranks = 0, nodes = 0; const big = []; for (const id in s.tree) { const n = s.tree[id] - (was.tree[id] || 0); if (!(n > 0) || !T[id]) continue; ranks += n; nodes++; if (!was.tree[id] && /^(notable|keystone|ability)$/.test(T[id].type)) big.push(T[id].name); }
    return { ranks, nodes, big };
  }
  const few = (l, most) => l.length > most ? l.slice(0, most).join(', ') + ' and ' + (l.length - most) + ' more' : l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l.join(''), many = (n, w) => MD.fmt(n) + ' ' + w + (n === 1 ? '' : 's');
  const killer = (id, name) => { const e = D.enemies[id]; return id === 'trap' ? 'a trap' : /^(Somebody|Whoever) /.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : e && e.boss || /^the /i.test(name) || !e ? name.replace(/^The /, 'the ') : (/^[aeiou]/i.test(name) ? 'an ' : 'a ') + name.toLowerCase().replace(/^an? /, ''); };
  /* how long, without the seconds nobody counts */
  const span = s => { s = Math.round(s / 60); const d = Math.floor(s / 1440), h = Math.floor(s % 1440 / 60), m = s % 60, p = (n, w) => (n ? n + ' ' + w + (n === 1 ? '' : 's') : ''); return (d ? [p(d, 'day'), p(h, 'hour')] : [p(h, 'hour'), p(m, 'minute')]).filter(Boolean).join(' and ') || 'a moment'; };

  /* ---------- the node with more oil in it: one he can pay for, else the cheapest within reach ---------- */
  function oil() {
    const T = D.tree ? D.tree.nodes : {}, l = Object.keys(T).filter(id => (T[id].mods || []).some(m => m[0] === 'offlineCap') && MD.Meta.nodeRank(id) < (T[id].max || 1) && (MD.Meta.nodeRank(id) > 0 || MD.Meta.nodeOpen(id))).map(id => ({ n: T[id], cost: MD.Meta.nodeCost(id) })).sort((a, b) => a.cost - b.cost);
    return MD.Guide.open('tree') && l[0] || null;
  }

  /* ---------- the box ---------- */
  let told = null, waiting = null, timer = 0, box = null;      // told: what the open box says, so that a second night adds to it
  const add = (a, b) => { if (!a || a.was.of !== b.was.of) return b; const by = Object.assign({}, a.by); for (const id in b.by) by[id] = { name: b.by[id].name, n: b.by[id].n + (by[id] ? by[id].n : 0) };
    const r = a.r && b.r ? Object.assign({}, b.r, { seconds: a.r.seconds + b.r.seconds, paid: a.r.paid + b.r.paid, marrow: a.r.marrow + b.r.marrow, gold: a.r.gold + b.r.gold, capped: a.r.capped || b.r.capped, fresh: a.r.fresh || b.r.fresh }) : a.r || b.r;
    return { was: a.was.at <= b.was.at ? a.was : b.was, sec: a.sec + b.sec, r, n: a.n + b.n, floor: Math.max(a.floor, b.floor), marrow: a.marrow + b.marrow, gold: a.gold + b.gold, boons: (a.boons || []).concat(b.boons || []), finds: a.finds.concat(b.finds).sort((x, y) => y.rarity - x.rarity || (y.ilvl || 0) - (x.ilvl || 0)).slice(0, 3), by, steps: a.steps + b.steps, limbo: a.limbo || b.limbo, closed: a.closed || b.closed }; };
  /* is there anything to say at all? */
  U.news = f => { const l = U.learned(f.was); return !!(f.n || f.limbo || f.r && (f.r.marrow > 0 || f.r.gold > 0) || l.deeds.length || l.vocations.length || l.abilities.length || l.disciplines.length); };
  U.tell = f => { waiting = add(waiting || (U.up ? told : null), f); show(); };
  function show() {
    const N = MD.NameUI, m = $('modal'); clearTimeout(timer); if (!waiting) return; if (waiting.was.of !== save()) { waiting = null; return; }      // another game since
    if (N && N.up) N.after = show;                         // told when he has finished writing
    if (!m.hidden && !U.up || MD.Cutscene.playing) { timer = setTimeout(show, 300); return; }      // something else is being asked, or shown: after that
    draw(waiting); waiting = null;
  }
  /* marks a box whose text goes on below its edge */
  U.deep = (el, body) => { const deep = () => el.classList.toggle('deep', body.scrollHeight > body.clientHeight + 2 && body.scrollTop + body.clientHeight < body.scrollHeight - 2); body.addEventListener('scroll', deep, { passive: true }); new ResizeObserver(deep).observe(body); body.scrollTop = 0; deep(); };
  U.next = show;                                          // what lay in front of it has just been put away
  const go = (to, id) => { const f = () => { MD.UI.go(to, id); const A = MD.App; if (A.autoIn != null && A.autoIn < 12) A.autoIn = 12; }; if (!MD.Guide.before(f, to)) f(); }, down = () => { const A = MD.App; if (A.risen) A.close(); else if (!MD.Guide.before(A.descend)) A.descend(); };
  function draw(f) {
    const A = MD.App, s = save(), r = f.r, L = U.learned(f.was), T = grown(f.was), marrow = f.marrow + (r ? r.marrow : 0), gold = f.gold + (r ? r.gold : 0), say = [], li = (i, c, t) => say.push('<li>' + icon(i, c) + '<span>' + esc(t) + '</span></li>');
    told = f; const deeper = s.maxFloorEver > f.was.ever && f.n, l = f.limbo;
    if (l) li('stairs', '#cdb8a4', (l.by ? 'You fell on floor ' : 'You climbed out of floor ') + l.floor + (l.where || '') + ' as you left, with ' + MD.fmt(l.marrow) + ' marrow' + (l.sigils > 0 ? ' and ' + many(l.sigils, 'sigil') : '') + '.');
    if (L.vocations.length) li('key', '#63d3b4', (L.vocations.length > 1 ? 'New vocations: ' : 'New vocation: ') + few(L.vocations, 4) + '.');
    if (L.abilities.length) li('burst', '#63d3b4', 'Learned: ' + few(L.abilities, 4) + '.');
    f.boons = (f.boons || []).concat(MD.Guide.open('boons') ? MD.Boons.tell() : []); if (f.boons.length) say.push('<li class="bk-boons">' + icon('scroll', '#d9b25f') + '<span>New boons: ' + esc(few(f.boons.map(id => D.boons[id].name), 3)) + '</span><button type="button" class="btn small" data-boons>Boons page</button></li>');
    if (L.deeds.length) li('tombstone', '#f3d9b8', (L.deeds.length > 1 ? 'Deeds: ' : 'Deed: ') + few(L.deeds, 4) + '.');
    if (T.ranks) li('root', '#a6d8c4', 'Bought ' + many(T.ranks, 'rank') + ' in ' + many(T.nodes, 'skill') + (T.big.length ? ': ' + few(T.big, 3) : '') + '.');
    if (f.steps) li('anvil', '#cdb8a4', 'Upgraded your gear ' + (f.steps === 1 ? 'once' : f.steps === 2 ? 'twice' : MD.fmt(f.steps) + ' times') + '.');
    if (L.disciplines.length) li('book', '#cdb8a4', 'Better at: ' + few(L.disciplines, 4) + '.');
    const top = Object.keys(f.by).sort((a, b) => f.by[b].n - f.by[a].n)[0]; if (top && f.by[top].n > 1) li('skull', '#cdb8a4', 'Killed most often by ' + killer(top, f.by[top].name) + ', ' + (f.by[top].n === 2 ? 'twice.' : MD.fmt(f.by[top].n) + ' times.'));
    let lamp = ''; const more = r && r.capped ? oil() : null;
    if (r && r.paid > SHORT) {
      lamp = '<p>' + (r.fresh ? '' : 'Paid for ' + span(r.paid) + '. The first 3 minutes pay in full, the rest ' + Math.round(r.rate * 10) / 10 + '%.') + (r.capped ? ' ' + (r.fresh ? 'Paid for ' + span(r.paid) + ', the offline limit.' : '') : '') + '</p>'; if (lamp === '<p></p>') lamp = '';
      if (more) lamp += '<button type="button" class="btn small" data-oil="' + esc(more.n.id) + '">Raise the limit: ' + esc(more.n.name) + ', ' + MD.fmt(more.cost) + ' marrow</button>';
      if (f.closed && !root.MarrowdeepApp && !s.seenTips.tabpays) { s.seenTips.tabpays = 1; MD.Meta.persist(); lamp += '<p class="bk-tip">A hidden tab earns in full. Turn on “Automatic runs” and leave it open.</p>'; }
    }
    const what = (n, i, c, w) => (n > 0 ? '<span>' + MD.Icons.html(i, { size: 26, color: c }) + '+' + MD.fmt(n) + ' ' + w + '</span>' : ''), haul = what(marrow, 'marrow', '#f3d9b8', 'marrow') + what(gold, 'coin', '#d9b25f', 'gold');
    const find = i => '<li style="--c:' + MD.RARITIES[i.rarity].color + '"><b class="px"><img src="' + MD.UI.itemUrl(i) + '" alt="">' + MD.UI.pips(i.rarity) + '</b><span>' + esc(MD.UI.itemName(i)) + '<small>' + MD.RARITIES[i.rarity].name + '</small></span></li>';
    U.up = true; const at = performance.now(), run = MD.run, m = $('modal');
    box = A.modal({ title: 'While you were away', soft: true, cls: 'back', actions: [], html:
      '<p>Gone for ' + span(f.sec) + '. ' + (f.n ? (f.n === 1 ? 'One run' : MD.fmt(f.n) + ' runs') + ', deepest floor ' + f.floor + (deeper ? ', a new record.' : '.') : r ? '' : 'The run continued.') + '</p>' + (haul ? '<div class="haul">' + haul + '</div>' : '') +
      (f.finds.length ? '<ul class="bk-finds">' + f.finds.map(find).join('') + '</ul>' : '') + (say.length ? '<ul class="h-news">' + say.join('') + '</ul>' : '') + (lamp ? '<div class="bk-lamp">' + lamp + '</div>' : '') });
    const el = box.el, body = el.querySelector('.body'), acts = el.querySelector('.acts'); body.tabIndex = -1;
    m.onclick = null;                                       // a press beside it is not an answer
    el.addEventListener('click', e => { if (performance.now() - at < DEAF && (e.detail || e.isTrusted)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); el.addEventListener('keydown', e => { if (e.repeat && /^(Enter| )$/.test(e.key)) e.preventDefault(); }, true);      // nor is a key still held down from the box before
    const shut = fn => { clearInterval(tick); if (told === f) { U.up = false; told = null; } if (el.isConnected) box.close(); if (fn) fn(); }, press = (label, main, fn) => { const b = doc.createElement('button'); b.type = 'button'; b.className = 'btn' + (main ? ' primary' : ''); b.textContent = label; b.onclick = () => shut(fn); acts.append(b); return b; };
    const o = el.querySelector('[data-oil]'); if (o) o.onclick = () => shut(() => go('tree', o.dataset.oil));
    const q = el.querySelector('[data-boons]'); if (q) q.onclick = () => shut(() => go('boons'));
    /* at the stone he is asked what now. On the way down, or as soon as he has set off by himself, there is only this to put away */
    let asks = null, foot = null; const ask = () => {
      const stands = !MD.run && !!(A.summary || A.risen); if (stands !== asks) {
        asks = stands; const had = acts.contains(doc.activeElement) || doc.activeElement === body; acts.textContent = ''; foot = null;
        if (!stands) press('Continue', true); else { const n = A.risen || MD.Meta.buyable().length > 0; if (A.risen) press('Choose rites', true); else if (MD.Guide.open('tree') || n) press(n ? 'Spend it' : 'Open the tree', n, () => go('tree')); foot = press('Go down', !acts.children.length || !n, down); if (!A.risen) press('Return to gravestone', false, () => A.stay()); }
        if (had) acts.querySelector('.primary').focus({ preventScroll: true });
      }
      if (foot) { const t = A.autoIn == null ? 'Go down' : 'Go down in ' + Math.max(1, Math.ceil(A.autoIn)); if (foot.textContent !== t) foot.textContent = t; }
    };
    /* gone without a button: Escape, or another box in its place */
    const tick = setInterval(() => { if (!el.isConnected) return shut(); ask(); }, 200); ask(); acts.querySelector('.primary').focus({ preventScroll: true });
    if (run) el.dataset.run = 1; U.deep(el, body);
  }
  /* a descent that was under way when he fell asleep stands still until he has read, unless he lets it run by itself */
  U.holds = () => U.up && !!box && box.el.isConnected && !!box.el.dataset.run && !save().prefs.autoDescend;

  /* ---------- the stone he stands before when no descent lies between him and his absence ---------- */
  U.words = () => '';
  U.span = span;
})(typeof window !== 'undefined' ? window : globalThis);
