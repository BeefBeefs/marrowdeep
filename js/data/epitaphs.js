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

  group('left', c => c.s.left, 'Walked out with {marrow} marrow. The hole has been told to expect a return visit.', 'Occupant temporarily above ground.', 'Not today. Space held at no charge.',
    'Out in one piece. The piece was counted.', 'Gone up for air. Kindly leave the hole as it was.', 'Left by the stairs, like a customer.');
  group('one', c => c.s.floor === 1, 'Did not care for it.', 'The stairs are the worst part. He would know.', 'He had only come to look.');
  group('early', c => c.s.floor === 2 || c.s.floor === 3, 'Got the hang of it. Then the drop.', 'He was still reading the instructions.', 'Promising. That was the word they used.');
  group('short', c => !c.s.place && !c.s.newBest && c.s.bestFloor > 3 && c.s.floor === c.s.bestFloor - 1, 'One more floor, he said.', 'So near that the draught reached him.', 'He could see the next one from here. He is still looking.');
  group('record', c => c.s.newBest || c.s.placeBest, 'As far as anybody of that name.', 'The deepest he has ever been wrong.', 'He would like it known how far it was.');
  group('again', c => !!c.e && !c.warden && c.by.name === c.e.name && !!c.prev && c.prev.by === c.by.id, '{by}, again. They should marry.', 'He had a plan for {by}. So did {by}.', '{by} has asked for a chair with his name on it.');
  group('there', c => !!c.prev && c.prev.floor === c.s.floor && (c.prev.place || '') === (c.s.place || ''), 'Floor {floor}. He rents here now.', 'The usual place.', 'Floor {floor}, as ever. They have stopped sweeping it.');
  group('near', c => !!c.e && c.e.boss && c.near != null && c.near < 0.1, 'You should have seen the other one. Nearly fell over.', 'It was close. {by} would say so, but is lying down.');
  group('boss', c => !!c.e && !!c.e.boss, '{by} has seen better. {by} has seen many.', 'Got as far as {by}. People will say that at the wake.', 'Asked to see whoever was in charge.',
    'Asked for the manager. Got {by}.', 'Lost on points. The points were sharp.', '{by} had an appointment free.');
  group('warden', c => c.warden, 'Failed to produce the correct papers.', 'It was a small office, badly run, and then it was his.', 'Filled in the wrong form. Was filled in himself.');
  group('trap', c => !!c.by && !c.e && /trap|spike/i.test(c.by.id + c.by.name) && !/bucket|icicle/i.test(c.by.name), 'Watched for monsters. Stepped on the floor.', 'The floor won.',
    'Undone by the floor. The floor is claiming it as a skill.', 'Looked everywhere but down.', 'It was clearly marked, with him.');
  group('many', c => c.s.kills > 500, '{kills} went before him. They kept him a seat.', 'Buried {kills}. Lost count, then lost.', 'Good with other people. {kills} of them.');
  group('none', c => !c.s.kills, 'Killed nothing. Was nonetheless killed.', 'A short visit, badly received.', 'Came. Saw {by}. That was all.', 'The spade is barely used. One owner.');
  group('few', c => c.s.kills < 5, 'Peaceful by nature. It was noticed.', 'He let them have the first go.');
  group('quick', c => c.s.time < 60, 'Back in a minute, he said. He was early.', 'Hardly worth taking the coat off.');
  group('slow', c => c.s.time > 1200, 'He could have had a proper job.', 'Late for his own funeral. By his own spade.');
  group('rich', c => (c.s.records || []).includes('marrow'), 'Died rich, which saves nobody any trouble.', 'He cannot take it with him. We checked.');
  blow('fire', 'Cremation was included.', 'He had always wanted to be warm.');
  blow('venom', 'It was something he ate. It was something that ate him.');
  blow('frost', 'Kept nicely.', 'He will keep.');
  family('beast', 'Eaten, in part, by {by}.', 'Fed the animals. Do not feed the animals.', 'It only wanted to play. Then it wanted seconds.', 'He was told it does not bite.', 'Good boy, he said. It was a girl.');
  family('undead', 'Outworked by someone already dead.', '{by} has been doing this longer.', 'Lost an argument about who was buried here.', 'Beaten by somebody with no muscles.', 'They were colleagues, in a way.');
  family('construct', 'Flattened by {by}. Closed casket.', 'Stone does not get tired. Noted too late.', 'He asked it to stop. It has no ears.', 'Wound up. By {by}.');
  family('heretic', 'Converted, abruptly.', '{by} offered a prayer. It worked.', 'He joined them in prayer, near the end.', 'They have added him to the hymn.');
  family('aberration', 'Cause of death: too many eyes, wrong places.', '{by}. There is no kinder way to put it.', 'It is hard to say which part did it.', 'He looked it in the eye. That narrowed it down to thirty.');
  family('demon', 'Went to hell. Found the queue moved quickly.', '{by} collected on time.', 'He read the terms on the way down.', 'Warmly received.');
  group('any', c => !c.s.left, 'Dug {kills} graves. The next was a perfect fit.', '{by} sends no regrets.', 'Went to see about a noise. It was {by}.', 'Last words: “It is only {by}.”', 'Knew the risks. Had written them down somewhere.', 'Told {by} to form a queue. It did not.',
    'Survived by {kills} fewer things than usual.', 'Here lies a professional. Mostly here.', 'Gone down in the world. Floor {floor}, to be exact.', 'Asked for a quiet plot. Got floor {floor}.', 'It was going so well.', 'Met {by}. It was mutual, briefly.',
    'Finished early. Left his tools.', 'He dug his own. It saved a fee.', 'Here lies, for once, the truth: it hurt.', 'Not lost. We know exactly where he is.', 'Gone to see how deep it is. Deep.', 'He always said it would be {by}. He was right to say it.',
    'The spade has been returned. He has not.', 'He owed four people money. They came to be sure.', 'Six foot, by the end.', 'Rest in several places.', 'It was not the fall. It was {by} at the bottom of it.', 'Floor {floor}. No flowers past floor four.',
    'He would have wanted a bigger stone.', 'Back soon.');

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
  const fits = (l, s) => !(l.t.includes('{by}') && !(s.by && s.by.name)) && !(l.t.includes('{kills}') && !(s.kills > 1)) && !(l.t.includes('floor four') && s.floor < 5);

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
    const whole = X.fill(got.t, s, c.title), t = X.letters ? X.letters(whole, got.t, s, save, c.title) : whole; cut.set(s, t); return t;      // js/data/letters.js: what he could pay for
  };
  /* js/meta.js: takes over what a stored save has of it. Nothing there, nothing added */
  X.keep = function (raw, s) { const l = raw && Array.isArray(raw.stones) ? raw.stones.filter(n => Number.isInteger(n) && n >= 0 && n < LINES.length).slice(-KEEP) : []; if (l.length) s.stones = l; };
})(typeof window !== 'undefined' ? window : globalThis);
