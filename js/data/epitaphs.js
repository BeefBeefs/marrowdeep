/* Marrowdeep, what is cut into the stone. MD.Epitaphs.pick(summary) -> one finished line, or null where somebody else has the last word (dawn, the landings, the last door).
   Every group has a test. They are asked from the particular to the general; the first that fits is used in two of three cases, else the next one that fits, and so on. Whoever climbed out has a list of his own.
   {by} {kills} {floor} {marrow} are filled in. {by} brings its article along ('a bone rat', 'the Sexton', a warden comes as his office), so never write one in front of it.
   save.stones: numbers of the last ten lines, oldest first. A line keeps its number as long as new ones go to the end of the last group.
   Under 90 characters as written. Works without anything else in this file's folder; loads before js/sim.js. */
(function (root) {
  'use strict';
  const MD = root.MD, X = MD.Epitaphs = {}, KEEP = X.KEEP = 10, groups = X.groups = [], LINES = X.lines = [];
  /* when: gets c = { s, by, e (his entry among the enemies), prev (the descent before), type (of the last blow, by name), near (life the killer had left, 0 to 1), warden } */
  const group = (id, when, ...lines) => { groups.push({ id, when, lines: lines.map(t => { const l = { n: LINES.length, t }; LINES.push(l); return l; }) }); };
  const family = (id, ...lines) => group(id, c => !!c.e && !c.e.boss && c.e.family === id, ...lines), blow = (type, ...lines) => group(type, c => c.type === type, ...lines);

  group('left', c => c.s.left, 'Occupant temporarily above ground.');
  group('one', c => c.s.floor === 1, 'He had only come to look.');
  group('record', c => c.s.newBest || c.s.placeBest, 'As far as anybody of that name.');
  group('again', c => !!c.e && !c.warden && c.by.name === c.e.name && !!c.prev && c.prev.by === c.by.id, '{by}, again. They should marry.');
  group('there', c => !!c.prev && c.prev.floor === c.s.floor && (c.prev.place || '') === (c.s.place || ''), 'Floor {floor}. He rents here now.');
  group('near', c => !!c.e && c.e.boss && c.near != null && c.near < 0.1, 'You should have seen the other one.');
  group('boss', c => !!c.e && !!c.e.boss, 'Asked for the manager. Got {by}.');
  group('warden', c => c.warden, 'Failed to produce the correct papers.');
  group('trap', c => !!c.by && !c.e && /trap|spike/i.test(c.by.id + c.by.name) && !/bucket|icicle/i.test(c.by.name), 'Watched for monsters. Stepped on the floor.');
  group('many', c => c.s.kills > 500, '{kills} went before him.');
  group('none', c => !c.s.kills, 'Killed nothing. Was nonetheless killed.');
  group('quick', c => c.s.time < 60, 'Back in a minute, he said.');
  group('slow', c => c.s.time > 1200, 'Late for his own funeral.');
  blow('fire', 'He had always wanted to be warm.');
  blow('venom', 'It was something he ate.');
  blow('frost', 'He will keep.');
  family('beast', 'Eaten, in part, by {by}.');
  family('undead', 'Outworked by someone already dead.');
  family('construct', 'Flattened by {by}. Closed casket.');
  family('heretic', 'Converted, abruptly.');
  family('aberration', 'Cause of death: too many eyes.');
  family('demon', 'Read the terms on the way down.');
  group('any', c => !c.s.left, 'Dug {kills} graves. The next was a perfect fit.', '{by} sends no regrets.', 'Knew the risks.', 'Here lies a professional.', 'It was going so well.', 'Back soon.');

  /* ---------- filling in ---------- */
  const whom = (by, title) => {
    const n = title ? 'the ' + title.charAt(0).toLowerCase() + title.slice(1) : by.id === 'you_before' ? 'somebody you were' : by.name, e = MD.DATA.enemies && MD.DATA.enemies[by.id];
    if (title || /^((the|an?|half an?|another|somebody|whoever|what|your?|her|both|next|also|rightly|finely|number|exhibit|lot|lost property)\b|yesterday’s )/i.test(n)) return n.charAt(0).toLowerCase() + n.slice(1); return e && e.boss ? n : (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n.toLowerCase();
  };
  X.whom = whom;                                        // js/cause.js calls them by the same names
  X.fill = (t, s, title) => {
    const by = s.by && s.by.name ? whom(s.by, title) : 'something', big = by.charAt(0).toUpperCase() + by.slice(1);
    return t.replace(/(^|[.!?] |“)\{by\}/g, (m, p) => p + big).replace(/\{by\}/g, by).replace(/\{kills\}/g, MD.fmt(s.kills)).replace(/\{floor\}/g, s.floor).replace(/\{marrow\}/g, MD.fmt(s.marrow));
  };
  /* does the line make sense here? 'Dug 1 graves' does not */
  const fits = (l, s) => !!l.t && !(l.t.includes('{by}') && !(s.by && s.by.name)) && !(l.t.includes('{kills}') && !(s.kills > 1));

  /* ---------- the last blow of the descent. A summary does not say whether it was a warden, or how near to it the other one was ---------- */
  const blowOf = { seed: null, floor: 0, e: null, type: 0 };
  (MD.Extras = MD.Extras || []).push({ id: 'stones', attach: run => ({ bear(e, dmg, info) { blowOf.seed = run.seed; blowOf.floor = run.floor; blowOf.e = e; blowOf.type = info.type; } }) });

  /* what there is to say about this one. s may bring near and type along, then those count */
  X.about = function (s, save) {
    const by = s.by || null, e = by && MD.DATA.enemies && Object.prototype.hasOwnProperty.call(MD.DATA.enemies, by.id) ? MD.DATA.enemies[by.id] : null, l = save.history || [], end = l[l.length - 1], w = by && blowOf.e && blowOf.seed === s.seed && blowOf.floor === s.floor && blowOf.e.id === by.id ? blowOf.e : null;
    // his own descent is written down already by the time the stone is cut
    const mine = !!end && end.floor === s.floor && end.kills === s.kills && (end.by || null) === (by ? by.id : null);
    return { s, by, e, prev: (mine ? l[l.length - 2] : end) || null, type: s.type || (w ? MD.DAMAGE_TYPES[blowOf.type] : ''), near: s.near != null ? s.near : w ? Math.max(0, w.hp / w.maxHp) : null, warden: s.warden != null ? !!s.warden : !!w && !!w.office, title: w && w.office ? w.office.title : '' };
  };
  const cut = new WeakMap();                            // the stone is painted more than once, and says the same every time
  X.pick = function (s, save) {
    if (!s || s.turned || s.won || s.by && s.by.id === 'sunrise') return null; if (cut.has(s)) return cut.get(s); save = save || MD.Meta && MD.Meta.save || {};
    const c = X.about(s, save), rng = MD.rng((s.seed || 1) + s.kills * 31 + s.floor * 7), old = Array.isArray(save.stones) ? save.stones : (save.stones = []), open = groups.filter(g => (g.id === 'left' || !s.left) && g.when(c)); let got = null, left = null;
    for (const g of open) { const l = g.lines.filter(q => fits(q, s) && !old.includes(q.n)); if (!l.length) continue; left = rng.pick(l); if (rng() < 2 / 3) { got = left; break; } }
    got = got || left || open.flatMap(g => g.lines).filter(q => fits(q, s)).sort((a, b) => old.lastIndexOf(a.n) - old.lastIndexOf(b.n))[0]; if (!got) return null;      // all of them used lately: the one that was longest ago
    old.push(got.n); if (old.length > KEEP) old.splice(0, old.length - KEEP);
    const t = X.fill(got.t, s, c.title); cut.set(s, t); return t;
  };
  /* js/meta.js: takes over what a stored save has of it. Nothing there, nothing added */
  X.keep = function (raw, s) { const l = raw && Array.isArray(raw.stones) ? raw.stones.filter(n => Number.isInteger(n) && n >= 0 && n < LINES.length).slice(-KEEP) : []; if (l.length) s.stones = l; };
})(typeof window !== 'undefined' ? window : globalThis);
