/* The way down so far: at which hour of play each landmark was first reached. Nothing here changes a descent, it only looks at the clock (the page: js/ui/road.js).
   Loads in Node, after js/meta.js, js/exhume.js and js/endgame.js.

   Two clocks. `played` is save.totals.time, the seconds the sim has walked in every descent that was paid for: dungeon time, so an hour watched at 2x counts as two. It is what Settings and
   the older saves call hours played, and what tools/long-balance.js counts apart from the pauses between descents. `by the clock` is the same descents in real seconds (rt in js/meta.js,
   what lifeT adds up). Neither knows of the time at the graveside, of cards read while the descent stood still, or of offline pay.

   save.road = { landmark id: played, in whole seconds, when it was first reached. 0: reached, but before anybody wrote it down }
   save.walked = { s: real seconds in all descents, all: 1 when s goes back to the first descent, at: { landmark id: s at that moment } }
   MD.Road = { LIST, fresh(), clean(raw, save) -> { road, walked }, finish(run, rt), look(), stops() -> what the page shows, text() -> the same to copy, span(sec) } */
(function (root) {
  'use strict';
  const MD = root.MD, M = MD.Meta, R = MD.Road = {}, isObj = v => !!v && typeof v === 'object' && !Array.isArray(v), own = (o, k) => isObj(o) && Object.prototype.hasOwnProperty.call(o, k), num = v => (typeof v === 'number' && isFinite(v) && v > 0 ? v : 0);

  /* ================= the landmarks, in the order most people get to them ================= */
  const rep = s => (isObj(s.exh) ? num(s.exh.level) : 0), bolts = s => (isObj(s.end) && Array.isArray(s.end.bolts) ? s.end.bolts : []), deepest = s => num(s.maxFloorEver);
  const deep = () => !!MD.Endgame && MD.Endgame.near(), shovel = () => !!MD.Exhume && MD.Exhume.near() > 0;      // has he heard of it? Until then the page does not mention it
  /* sign: what is painted on the board, a number or an icon. hint: the next one, before it is reached. run: it can only happen at the end of a fight, so js/endgame.js may have saved it before the descent is over */
  const floor = (n, hint, o) => Object.assign({ id: 'f' + n, sign: String(n), name: 'Floor ' + n, hint, got: s => deepest(s) >= n, floor: n, heard: () => n < 100 || deep() }, o);
  const buried = (n, name, hint) => ({ id: 'bury' + n, sign: 'coffin', name, hint, got: s => num(s.burials) >= n, heard: () => n < 2 || M.save.burials > 0 });
  const known = (n, hint) => ({ id: 'rep' + n, sign: 'exhume', name: 'Reputation ' + n, hint, got: s => rep(s) >= n, heard: () => rep(M.save) > 0 });
  const bolt = (id, at, name, hint) => ({ id: 'bolt_' + id, sign: 'key', name, hint, got: s => bolts(s).includes(id), run: 1, heard: () => deep() && deepest(M.save) >= at - 20 });
  R.LIST = [
    floor(10, 'Ten floors down. Nobody said it would be empty.'),
    { id: 'boss', sign: 'skull', name: 'The first boss put down', hint: 'Somebody is in charge down there. For now.', got: s => Object.keys(s.beasts || {}).some(id => s.beasts[id] > 0 && own(MD.DATA.enemies, id) && MD.DATA.enemies[id].boss), heard: () => true },
    floor(20, 'Twenty. The air is worse, but there is more of it.'),
    buried(1, 'Buried for the first time', 'A proper lie-down.'),
    floor(30, 'Thirty. It has been done, by somebody.'),
    floor(50, 'Fifty. Bring a second candle.'),
    buried(3, 'Buried three times', 'Another hole. You are getting good at them.'),
    { id: 'dug', sign: 'spade', name: 'Dug up for the first time', hint: 'Somebody has been asking after you.', got: s => num(isObj(s.counters) && s.counters.exhumations) >= 1 || rep(s) > 0, heard: shovel },
    floor(75, 'Seventy-five. The stairs have stopped apologising.'),
    buried(10, 'Buried ten times', 'A tenth stone. The plot is filling up.'),
    known(3, 'A name that is known a little further off.'),
    floor(100, 'A hundred. There is a landing, and somebody on it.'),
    bolt('doorman', 100, 'The first bolt drawn', 'A bolt, and somebody who keeps it shut.'),
    bolt('tailor', 120, 'The second bolt drawn', 'The next bolt.'),
    floor(125, 'Further than the hundred, and a quarter of it again.'),
    bolt('choir', 140, 'The third bolt drawn', 'The next bolt. You can hear it from here.'),
    floor(150, 'A hundred and fifty. Nobody has swept.'),
    known(6, 'A name that people lower their voices for.'),
    bolt('surveyor', 160, 'The fourth bolt drawn', 'The next bolt. It is on the plans.'),
    floor(175, 'A hundred and seventy-five. It cannot go on much longer.'),
    bolt('landlady', 180, 'The fifth bolt drawn', 'The last bolt but the door itself.'),
    known(9, 'A name that opens doors. One, at least.'),
    floor(200, 'The bottom. They say there is one.', { name: 'Floor 200, the bottom', sign: 'trap' }),
    { id: 'end', sign: 'door', name: 'It has stopped knocking', hint: 'Something down there is still knocking.', got: s => isObj(s.end) && num(s.end.won) > 0, run: 1, heard: deep }
  ];
  const BY = {}; R.LIST.forEach((l, i) => { l.n = i; BY[l.id] = l; });

  /* ================= the save ================= */
  R.fresh = () => ({ road: {}, walked: { s: 0, all: 1, at: {} } });
  /* what an older save still knows. The churchyard has the real minutes of every life, so if no stone is missing the real clock can be made up, to half a minute a life, and the hours of the burials
     with it. In the first life nothing can be made to run faster, there both clocks are one. Anything that does not add up is left alone */
  function recall(raw, s) {
    const w = { s: 0, all: 0, at: {} }, road = {}, over = num(s.burials) + Math.floor(num(s.counters.exhumations)), t = num(s.totals.time), life = num(raw.lifeT), l = s.lives || [];
    if (!over) { if (life && Math.abs(life - t) < 60 + t * 0.02) { w.s = t; w.all = 1; } else if (!t) w.all = 1; return { w, road }; }
    if (l.length !== over || l.some(x => !(x.min > 0)) || typeof raw.lifeT !== 'number') return { w, road };
    const sum = l.reduce((n, x) => n + x.min * 60, life), slack = 60 * (over + 1); if (sum > t + slack || sum < t / 5 - slack) return { w, road };
    w.s = Math.round(sum); w.all = 1; let at = 0, n = 0; for (const x of l) { at += x.min * 60; const id = x.dug ? (own(w.at, 'dug') ? '' : 'dug') : 'bury' + ++n; if (BY[id]) w.at[id] = at; } road.bury1 = Math.min(at && l[0].min * 60, Math.ceil(t)); return { w, road };
  }
  /* called last by the save cleaner in js/meta.js. s is the cleaned rest */
  R.clean = function (raw, s) {
    const had = isObj(raw.road), road = {}, old = had && isObj(raw.walked) && typeof raw.walked.s === 'number' ? null : recall(raw, s), top = num(s.totals.time) + 1; let w = old && old.w;
    if (!w) { const q = raw.walked; w = { s: Math.round(num(q.s) * 10) / 10, all: q.all === 1 ? 1 : 0, at: {} }; for (const l of R.LIST) if (own(q.at, l.id) && num(q.at[l.id]) && q.at[l.id] <= Math.ceil(w.s)) w.at[l.id] = Math.round(q.at[l.id]); }
    for (const l of R.LIST) {
      if (!l.got(s)) continue; const v = had && own(raw.road, l.id) ? raw.road[l.id] : undefined;
      if (v !== undefined) road[l.id] = num(v) && v <= top ? Math.max(1, Math.floor(v)) : 0;
      else if (had && l.run && s.limbo) continue;                      // a descent cut off after the blow that did it: it is settled in a moment, and written down then
      else road[l.id] = had ? 0 : num(old.road[l.id]) || (l.id === 'end' && isObj(raw.end) && num(raw.end.wonAt) <= top ? Math.floor(num(raw.end.wonAt)) : 0);
    }
    for (const id in w.at) if (!own(road, id)) delete w.at[id]; return { road, walked: w };
  };
  const mine = () => { const s = M.save; if (!isObj(s.road) || !isObj(s.walked)) Object.assign(s, R.fresh()); return s; };
  const write = (s, id, t, real) => { s.road[id] = Math.max(1, Math.floor(t)); s.walked.at[id] = Math.max(1, Math.round(real)); };

  /* ================= writing it down ================= */
  /* at a graveside: a burial, or somebody with a shovel. js/meta.js calls it before it saves */
  R.look = function () { const s = mine(); for (const l of R.LIST) if (!own(s.road, l.id) && l.got(s)) write(s, l.id, s.totals.time, s.walked.s); };
  /* a descent has been paid for, its time is in the totals already. rt: the real seconds of it. What happened on the way there is dated back to when it did */
  R.finish = function (run, rt) {
    const s = mine(), m = marks.get(run) || {}, len = num(run.time); s.walked.s += num(rt); if (run.guest) return;      // a visit (js/guest.js) takes his time and gets him nowhere
    for (const l of R.LIST) if (!own(s.road, l.id) && l.got(s)) { const back = m[l.id] == null ? 0 : Math.max(0, len - m[l.id]); const all = run.real && run.real.s, k = back && all > 0 && m['s ' + l.id] <= all ? 1 - m['s ' + l.id] / all : len ? back / len : 0; write(s, l.id, s.totals.time - back, s.walked.s - k * num(rt)); }      // k: the part of the real time that lies after it, over floors of different speed
    s.walked.s = Math.round(s.walked.s * 10) / 10;
  };
  /* the moment within the descent. Only a note beside it: no dice, no events, and nothing in the save until the descent is paid for */
  const marks = new WeakMap(), FLOORS = R.LIST.filter(l => l.floor);
  (MD.Extras = MD.Extras || []).push({ id: 'road', attach(run) {
    if (run.guest) return {};
    const m = {}, at = id => { if (m[id] == null) { m[id] = run.time || 0; m['s ' + id] = run.real ? run.real.s : 0; } }; marks.set(run, m);
    return { floor() { if (!run.place) for (const l of FLOORS) if (run.floor >= l.floor) at(l.id); },
      kill(e) { if (!e.boss) return; at('boss'); const l = !run.place && MD.Endgame && MD.Endgame.at(run.floor); if (l && l.who === e.id) at(l.last ? 'end' : 'bolt_' + l.id); } };
  } });

  /* ================= reading it ================= */
  const nb = '\u00a0';
  R.span = t => { const m = Math.round(num(t) / 60), h = Math.floor(m / 60); return m < 1 ? 'under a minute' : m < 60 ? m + nb + 'min' : h + nb + 'h' + (m % 60 ? nb + m % 60 + nb + 'min' : ''); };
  /* { played, real: null when nobody knows, stops: [{ id, sign, name, t: 0 when it was before this was written down, real, took, tookReal }], next: { sign, hint } | null, since } in the order he got there */
  R.stops = function () {
    const s = mine(), w = s.walked, l = R.LIST.filter(x => own(s.road, x.id)).sort((a, b) => s.road[a.id] - s.road[b.id] || a.n - b.n); let last = null;
    const stops = l.map(x => { const t = s.road[x.id], r = num(w.at[x.id]), o = { id: x.id, sign: x.sign, name: x.name, t, real: w.all && r ? r : 0, took: 0, tookReal: 0 }; if (t && last) { o.took = t - last.t; if (r && last.r) o.tookReal = Math.max(0, r - last.r); o.on = true; } last = t ? { t, r } : null; return o; });
    const n = R.LIST.find(x => !own(s.road, x.id) && x.heard());
    return { played: num(s.totals.time), real: w.all ? w.s : null, stops, next: R.LIST.every(x => own(s.road, x.id)) ? null : { sign: n && n.floor && n.floor < 200 ? n.sign : '', hint: n ? n.hint : 'Further down. Nobody has said what.' }, since: last ? num(s.totals.time) - last.t : 0 };
  };
  /* plain text for whoever asks how long it takes. Both clocks, whatever the page leaves out */
  R.text = function () {
    const s = mine(), q = R.stops(), many = (n, w) => MD.fmt(n) + ' ' + w + (n === 1 ? '' : 's'), clock = (r, w) => (r ? ', ' + R.span(r) + ' by the clock' + (w || '') : ''), lost = q.stops.filter(x => !x.t);
    return ['Marrowdeep, the way down so far', R.span(q.played) + ' played' + clock(q.real) + ', ' + many(s.runs || 0, 'descent') + ', ' + many(s.burials || 0, 'burial') + (rep(s) ? ', reputation ' + rep(s) : '') + ', deepest floor ' + Math.max(1, deepest(s)), '',
      ...q.stops.filter(x => x.t).map(x => x.name + ': ' + R.span(x.t) + (x.real ? clock(x.real) : clock(x.tookReal, ' since the one before'))),
      ...(lost.length ? ['Before this was written down: ' + lost.map(x => x.name + (x.real ? ' (' + R.span(x.real) + ' by the clock)' : '')).join(', ')] : []), '',
      'Played is time in descents at normal speed. By the clock is how long the same descents really took.'].join('\n').replace(/\u00a0/g, ' ');
  };
})(typeof window !== 'undefined' ? window : globalThis);
