/* Exhumation: the prestige above burial. Somebody digs you up, everything a burial leaves you is taken as well (rites, sigils and
   the standing they give), and your reputation rises for good. Loads in Node, after sim.js, meta.js and js/data/exhume.js.

   save.exh = { level, given, base, buried, carved, voc2, place, area }
     level   reputation. given: sigils surrendered over all exhumations, which is what the level is read from
     base    save.totals.sigils at the last exhumation, so standing counts only what was earned since. buried: the same for burials
     carved  epitaphs chosen, one per level, never lost. voc2: the second job, for the one that asks for it
     place   where the next descent goes: null (the hole), 'parish', 'museum' or 'luggage'
     area    per place { life, ever, paid }: deepest floor since the last burial, deepest ever, boss floors already paid for since then
   A save that has none of this is a save at level 0, and at level 0 nothing here touches a descent.

   In a descent MD.Exhume.attach returns the law of the place, or null. js/sim.js asks it a few questions (see attach below).
   Hooks into existing files: tools/exhume-patch.js. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA, S = MD.Stats, M = MD.Meta, X = MD.Exhume = {};

  /* ================= numbers ================= */
  const cfg = X.cfg = {
    /* sigils that must have been given up in all to stand at level n */
    need: n => (n < 1 ? 0 : Math.round(1250 * Math.pow(n, 1.15) / 50) * 50),
    burials: 3,                                           // since the last time, so nobody is dug up straight after a lie-down
    /* what a level is worth by itself, for good */
    fame: n => [['marrowGain', 'more', 60 * n], ['allDamage', 'more', 30 * n], ['maxHp', 'more', 30 * n], ['disciplineGain', 'more', 10 * n]],
    maxLevel: 999,
    hintAt: 0.4,                                          // share of the way to the first level at which the panel says anything at all
    night: 85, nightKill: 2, nightElite: 4, nightBoss: 16, nightWound: 40, nightMax: 210,       // seconds in the parish: short enough to be felt from the first visit
    dawn: 2, dawnUp: 1.2,                                 // % of life a second once the sun is up, and how much worse each second makes it
    lateDmg: 200, friend: 2,                              // % more damage while a killing blow sinks in; a follower's blow, in average blows of your own
    better: 0.5,                                          // share of finds in the parish that are one grade better
    pieceHeal: 25, pieceDmg: 4, setKills: 40, setDmg: 8,  // the collection: life back per piece, damage per piece, marrow (in kills) and damage for a set
    owed: 3, owner: 2.6, ownerDmg: 1.25,                  // left luggage: how many owners can be on their way at once, and what one is made of against an ordinary local
    relic: f => Math.ceil(f / 10)                         // sigils for a boss floor of the museum, once per life
  };

  /* ================= the places ================= */
  X.PLACES = {
    parish: { id: 'parish', biome: 14, at: 1, name: 'The Sleeping Parish', short: 'Parish', of: ' of the parish', icon: 'moon', color: '#9db8ff',
      why: 'Four times the gold, and half of all finds are a grade better, short of mythic. Less marrow.',
      rule: 'You have until sunrise. Every kill buys a little more night, and after that you burn.',
      hard: 0.3, mods: [['goldGain', 'more', 300], ['marrowGain', 'more', -40], ['moveSpeed', 'more', 95]] },
    museum: { id: 'museum', biome: 15, at: 3, name: 'The Museum', short: 'Museum', of: ' of the museum', icon: 'mask', color: '#e6c06a',
      why: 'Disciplines and mastery grow two and a half times as fast, and its bosses keep sigils. Less marrow.',
      rule: 'Nothing mends by itself, and other healing works less than half as well. The first of each kind you put down joins your collection, which heals a quarter of your life and makes you stronger. The full set pays.',
      hard: 0.8, mods: [['disciplineGain', 'more', 150], ['masteryGain', 'more', 150], ['marrowGain', 'more', -70], ['restHeal', 'more', -100], ['hpRegen', 'more', -100], ['regenPct', 'more', -100], ['healPower', 'more', -60]] },
    luggage: { id: 'luggage', biome: 29, at: 4, name: 'The Left Luggage Office', short: 'Luggage', of: ' of the luggage office', icon: 'chestbox', color: '#d9b25f',
      why: 'More than twice as many finds, and whoever is in charge of a floor hands over a relic or better, once a life. As good as the deepest you have been this life. Less marrow, half the gold.',
      rule: 'Everything here belongs to somebody. Whenever you pick something up, its owner is in the next crowd, and wants it back.',
      hard: 0.5, mods: [['itemFind', 'more', 450], ['marrowGain', 'more', -70], ['goldGain', 'more', -50]] }
  };
  const PLACE_IDS = Object.keys(X.PLACES);

  /* ================= epitaphs: one a level, for good. What the stone says is what you do ================= */
  X.EPITAPHS = [
    { id: 'known', icon: 'eye', name: 'Known around here', desc: 'On floors down to three quarters of the deepest you have been this life, or half of the deepest ever, everything but wardens and bosses falls over when it sees you, and the traps stay down. Other places keep their own count.' },
    { id: 'greedy', icon: 'dice', name: 'Always took two', desc: 'Take two cards, not one, from the first draft of every descent and from every boss.' },
    { id: 'late', icon: 'hourglass', name: 'Did not notice at first', desc: 'Once a floor a killing blow takes four seconds to sink in, and you hit three times as hard until it does. End the fight in time and you never died.' },
    { id: 'company', icon: 'ghost', name: 'Never short of company', desc: 'Every eighth thing you kill gets up and fights beside you for half a minute. It is slow, and hits twice as hard as you.' },
    { id: 'first', icon: 'doubleslash', name: 'Never said hello', desc: 'Every fight opens with two seconds in which nobody has seen you. Bosses need one.' },
    { id: 'jobs', icon: 'gear', name: 'Had two jobs', desc: 'A second vocation counts as well, without its drawbacks or its ability. It learns at half the speed.' },
    { id: 'boots', icon: 'boots', name: 'Buried in good boots', desc: 'Every burial, somebody puts you down in new boots: a relic pair, better the deeper you have ever been. Nothing you wore yourself comes back up.' },
    { id: 'savings', icon: 'coins', name: 'Put a little aside', desc: 'After a burial, a fiftieth of the marrow you had put into the tree is waiting for you.' },
    { id: 'short', icon: 'stairs', name: 'Knew a short cut', desc: 'Start descents ten floors further down, and as deep as two thirds of the deepest you have been this life. Straight after a burial it stops at floor ten.' },
    { id: 'receipts', icon: 'scroll', name: 'Kept the receipts', desc: 'A quarter of the sigils you give up come back to be spent again. They no longer count towards your standing.' },
    { id: 'hurry', icon: 'speed', name: 'Always in a hurry', desc: 'Opens 4x speed, and every speed below it, with or without a bent clock.' },
    { id: 'early', icon: 'clock', name: 'Early for everything', needs: 'hurry', desc: 'Opens 5x on your own clock. It has no 6x. Somebody asked.' }
  ];
  const EPI = X.epitaph = {}; for (const e of X.EPITAPHS) EPI[e.id] = e;

  /* ================= the save ================= */
  const whole = (v, d) => typeof v === 'number' && isFinite(v) && v > 0 ? Math.floor(v) : d || 0;
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  X.fresh = () => ({ level: 0, given: 0, base: 0, buried: 0, carved: [], voc2: null, place: null, area: Object.fromEntries(PLACE_IDS.map(id => [id, { life: 0, ever: 0, paid: [] }])) });
  /* called by the save cleaner in meta.js. `save` is the cleaned rest */
  X.clean = function (raw, save) {
    const x = X.fresh(); if (!isObj(raw)) return x;
    x.given = Math.min(1e12, whole(raw.given)); x.level = Math.min(cfg.maxLevel, Math.max(whole(raw.level), X.levelFor(x.given)));      // a later change of prices never takes a level away
    x.base = Math.min(whole(raw.base), whole(save.totals && save.totals.sigils)); x.buried = Math.min(whole(raw.buried), whole(save.burials));
    if (Array.isArray(raw.carved)) x.carved = [...new Set(raw.carved)].filter(id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(EPI, id)).slice(0, x.level);
    if (typeof raw.voc2 === 'string' && Object.prototype.hasOwnProperty.call(D.vocations || {}, raw.voc2)) x.voc2 = raw.voc2;
    if (PLACE_IDS.includes(raw.place) && x.level >= X.PLACES[raw.place].at) x.place = raw.place;
    for (const id of PLACE_IDS) { const a = isObj(raw.area) && isObj(raw.area[id]) ? raw.area[id] : {}, o = x.area[id]; o.ever = whole(a.ever); o.life = Math.min(whole(a.life), o.ever); if (Array.isArray(a.paid)) o.paid = [...new Set(a.paid.map(f => whole(f)).filter(f => f && f % 5 === 0 && f <= o.life))].slice(0, 2000); }
    return x;
  };
  const NONE = X.fresh(), of = s => (s && isObj(s.exh) ? s.exh : NONE), mine = () => (isObj(M.save.exh) ? M.save.exh : (M.save.exh = X.fresh()));
  const has = (s, id) => of(s).carved.includes(id);

  /* ================= level, cost, permission ================= */
  X.levelFor = given => { let n = 0; while (n < cfg.maxLevel && given >= cfg.need(n + 1)) n++; return n; };
  X.level = () => of(M.save).level;
  /* sigils earned since the last exhumation, spent or not. This, and not the lifetime total, is what standing is worth */
  X.cycle = s => { s = s || M.save; return Math.max(0, ((s.totals && s.totals.sigils) || 0) - of(s).base); };
  X.burials = s => { s = s || M.save; return Math.max(0, (s.burials || 0) - of(s).buried); };
  /* what the bosses of a museum still being walked have not paid yet */
  const unpaid = (a, run) => [...new Set((run && run.exh && run.exh.beaten) || [])].filter(f => !a.paid.includes(f));
  const relicsOwed = () => { const r = M.live(); return r && r.place === 'museum' ? unpaid(of(M.save).area.museum, r).reduce((n, f) => n + cfg.relic(f), 0) : 0; };
  /* and what the keepers of the landings owe him for errands (js/errands.js): both are settled at the next burial or exhumation */
  X.unpaid = () => relicsOwed() + (MD.Errands ? MD.Errands.owed() : 0);
  X.now = function () {                                   // what being dug up this minute would do. open: what the life going on is worth, which is settled first
    const x = of(M.save), open = (M.canBury().ok ? M.sigilsOnBury() : 0) + X.unpaid(), cyc = X.cycle() + open, given = x.given + cyc, to = Math.max(x.level, X.levelFor(given)), from = cfg.need(x.level), next = cfg.need(x.level + 1);
    return { open, level: x.level, to, gain: to - x.level, cycle: cyc, given, short: Math.max(0, next - given), share: MD.clamp((given - from) / (next - from), 0, 1), next, burials: X.burials(), after: cfg.need(to + 1) - given };
  };
  X.can = function () {
    const n = X.now(); if (n.gain > 0 && n.burials >= cfg.burials) return { ok: true, why: '' };
    const w = []; if (n.gain < 1) w.push(MD.fmt(n.short) + ' more ' + (n.short === 1 ? 'sigil' : 'sigils')); if (n.burials < cfg.burials) { const b = cfg.burials - n.burials; w.push((b === 1 ? 'one more burial' : (['', '', 'two', 'three'][b] || b) + ' more burials')); }
    return { ok: false, why: 'Nobody is asking after you yet. It would take ' + w.join(' and ') + '.' };
  };
  /* 0: say nothing. 1: a line. 2: the whole panel */
  X.near = function () { const n = X.now(), k = n.given / cfg.need(1); return n.level > 0 || X.can().ok || (n.burials >= 2 && k >= 0.75) ? 2 : n.burials >= 2 && k >= cfg.hintAt ? 1 : 0; };
  X.due = () => X.can().ok || X.picks() > 0;
  /* the mark on the Burial tab: an epitaph waits, or somebody with a shovel, but not while he is about to try the last door (M.lastDoor) */
  X.call = () => X.picks() > 0 || X.can().ok && M.lastDoor() < 0;
  X.picks = () => Math.max(0, Math.min(X.EPITAPHS.length, X.level()) - of(M.save).carved.length);
  /* does the player know about this biome or deed yet? The bestiary and the deeds ask */
  X.known = b => { const a = D.biomes[b] && D.biomes[b].area; return !a || X.open(a); };
  X.knownDeed = d => !d.exhume || X.near() > 0;
  X.open = id => !!X.PLACES[id] && X.level() >= X.PLACES[id].at;
  X.openPlaces = () => PLACE_IDS.filter(X.open).map(id => X.PLACES[id]);

  /* the save's side of being dug up. meta.js does the rest of the reset around it and says how it went */
  X.dig = function () {
    const n = X.now(), x = mine(), s = M.save;
    const back = x.carved.includes('receipts') ? Math.floor(n.cycle / 4) : 0;
    s.totals.sigils += n.open; if (MD.Errands) MD.Errands.settle(); x.given = n.given; x.level = n.to; x.base = s.totals.sigils; x.buried = s.burials; x.place = null;
    for (const id of PLACE_IDS) { x.area[id].life = 0; x.area[id].paid = []; }
    s.sigils = back; s.sigilsSpent = 0; s.rites = {};
    s.counters.exhumations = (s.counters.exhumations || 0) + 1; s.counters.reputation = x.level;
    return Object.assign(n, { back });
  };
  /* some follow on from another */
  X.mayCarve = id => !!EPI[id] && X.picks() > 0 && !has(M.save, id) && (!EPI[id].needs || has(M.save, EPI[id].needs));
  X.carve = function (id) {
    if (!X.mayCarve(id)) return false;
    mine().carved.push(id); if (id === 'jobs' && !X.jobs()) { const v = X.jobList()[0]; if (v) second(v.id); }
    said('epitaph', { id }); return true;
  };
  X.jobList = () => Object.values(D.vocations || {}).filter(v => v.id !== M.save.voc && M.vocationUnlocked(v.id));
  X.jobs = () => { const x = of(M.save), v = x.voc2 && D.vocations[x.voc2]; return v && x.carved.includes('jobs') && v.id !== M.save.voc && M.vocationUnlocked(v.id) ? v : null; };
  X.setJob = id => { id = id || null; if (id && !X.jobList().some(v => v.id === id)) return false; second(id); said('vocation', { id }); return true; };
  const second = id => M.afterSlots(() => { mine().voc2 = id; M.invalidate(); });
  /* what the second job adds: what it is good at, not what it costs those who live by it */
  X.jobMods = v => (v.mods || []).filter(m => m[2] > 0).concat(S.scale(v.perLevel || [], (M.save.vocs[v.id] || { l: 0 }).l).filter(m => m[2]));
  /* taking up the second job as the first one makes the first one the second */
  const choose = M.chooseVocation;
  M.chooseVocation = function (id) { const was = M.save.voc, r = choose.call(M, id); if (r && was !== id && of(M.save).voc2 === id) { second(was); said('vocation', { id }); } return r; };
  X.where = () => { const p = of(M.save).place; return p && X.open(p) ? p : null; };
  X.go = function (id) { id = id || null; if (id && !X.open(id)) return false; if (mine().place !== id) { mine().place = id; said('place', { id }); } return true; };
  function said(what, o) { M.invalidate(); MD.bus.emit('change', Object.assign({ what }, o)); M.persist(); }

  /* ================= what it adds to the hero ================= */
  const sources = M.sources; let seen = null;
  M.sources = function () {
    const l = sources.call(M); if (l === seen) return l; seen = l;      // meta.js keeps one list until something changes
    const s = M.save, x = of(s), i = l.findIndex(q => q.group === 'Burials');
    if (i >= 0 && x.base) { const c = X.cycle(s); if (c > 0) l[i].mods = MD.cfg.standing(c); else l.splice(i, 1); }
    if (x.level > 0) l.push({ label: 'Reputation ' + x.level, group: 'Exhumation', mods: cfg.fame(x.level) });
    const fast = has(s, 'early') ? 5 : has(s, 'hurry') ? 4 : 0, up = fast - 1 - M.sigilRank('bentclock'); if (fast && up > 0) l.push({ label: EPI[fast > 4 ? 'early' : 'hurry'].name, group: 'Exhumation', mods: [['speedTier', 'add', up]] });     // up to it, not on top of the rites
    const v = X.jobs(); if (v) l.push({ label: v.name + ', in the evenings', group: 'Exhumation', mods: X.jobMods(v) });
    return l;
  };
  const startIf = M.startIf;
  M.startIf = function (n) {
    const f = startIf.call(M, n), s = M.save; if (!has(s, 'short')) return f;
    return Math.max(f, Math.min(11 + Math.floor(n), Math.floor(Math.max(s.maxFloorThisLife * 2 / 3, s.burials ? cutTo(s) : 0))));
  };
  /* as in meta.js: right after a burial no shortcut goes past half of what the next one takes */
  const cutTo = s => Math.min(s.maxFloorEver / 5, MD.cfg.buryFloor / 2);
  const after = M.startAfterBurial;
  if (after) M.startAfterBurial = () => {
    const s = M.save, top = Math.floor(cutTo(s)); let f = after.call(M);
    return Math.max(1, has(s, 'short') ? top : Math.min(f, top));
  };
  /* the title screen paints whoever is met first */
  const peek = M.peekBiome;
  if (peek) M.peekBiome = () => { const p = X.where(); return p ? X.PLACES[p].biome : peek.call(M); };
  /* some epitaphs are about what a burial leaves behind */
  const bury = M.bury;
  /* a burial wipes the gear, all of it. These are new, no uniques, so none that would move the floor the next life starts on */
  const newBoots = s => { const rng = MD.rng((s.burials * 7919 + Math.floor(s.totals.sigils)) >>> 0), ilvl = Math.max(MD.cfg.buryFloor, Math.floor(s.maxFloorEver / 2)); let it = null; for (let i = 0; i < 50 && (!it || it.unique || it.set); i++) it = MD.Items.generate(rng, ilvl, { rarity: 3, slot: 'boots' }); return it; };
  M.bury = function () {
    if (!M.canBury().ok) return 0; const s = M.save, spent = s.spent || 0, relics = X.unpaid();
    s.sigils += relics; s.totals.sigils += relics; if (MD.Errands) MD.Errands.settle();        // what is behind glass already comes along, and so does what the keepers owe him
    const n = bury.call(M) + relics;
    const x = mine(); for (const id of PLACE_IDS) { x.area[id].life = 0; x.area[id].paid = []; }
    if (has(s, 'boots')) { const it = newBoots(s); if (it) { s.items.push(it); s.equip.boots = it.uid; } }
    if (has(s, 'savings')) s.marrow += Math.floor(spent / 50);
    M.invalidate(); MD.bus.emit('change', { what: 'gear' }); M.persist(true); return n;
  };
  M.invalidate();
  if (MD.MapGen && MD.MapGen.SOLID) for (const id of ['hedge', 'gravelamp', 'handcart', 'pumpkins', 'vitrine', 'velvetrope', 'bust', 'dinosaur', 'gallerylamp']) MD.MapGen.SOLID[id] = 1;

  /* ================= biomes: a place is one biome all the way down ================= */
  const biomeFor = MD.biomeFor, biomeFrom = MD.biomeFrom, biomeNeeds = MD.biomeNeeds, areaOf = i => D.biomes[i] && D.biomes[i].area;
  MD.biomeFor = function (floor, seed, save) { const r = MD.run; return r && r.place && r.seed === seed ? X.PLACES[r.place].biome : biomeFor(floor, seed, save); };
  if (biomeFrom) MD.biomeFrom = i => (areaOf(i) ? 1 : biomeFrom(i));
  if (biomeNeeds) MD.biomeNeeds = i => (areaOf(i) ? (X.open(areaOf(i)) ? 0 : Infinity) : biomeNeeds(i));

  /* ================= a descent =================
     attach(run, api) returns null in the hole without epitaphs, else the law:
       biome, bosses       what lives here, and whether every fifth floor has a boss
       floor(M)            a floor has been filled             fight(pack)   a fight begins
       kill(e)             somebody died                       fall(by)      true: not dead after all
       tick(dt)            dungeon seconds, none while reading boon(draft, i) a card was taken
       kind(k), loot(it)   what a drop is rolled as, and what becomes of it
     run.exh holds what the screen shows and what must outlive a closed page. */
  X.attach = function (run, api) {
    const s = api.save || {}, x = of(s), want = api.place !== undefined ? api.place : x.place, place = want && X.PLACES[want] && x.level >= X.PLACES[want].at ? X.PLACES[want] : null, on = {};
    for (const id of x.carved) on[id] = true;
    run.place = place ? place.id : null; if (!place && !x.carved.length) return null;
    const hero = run.hero, st = run.exh = { place: run.place, beaten: [] }, rng = MD.rng((run.seed ^ 0x5bd1e995) >>> 0), parish = run.place === 'parish', museum = run.place === 'museum', luggage = run.place === 'luggage';
    const been = place ? x.area[place.id] : { life: s.maxFloorThisLife || 0, ever: s.maxFloorEver || 0 }, deep = Math.floor(Math.max(been.life * 0.75, been.ever / 2)), local = place ? Object.values(D.enemies).filter(e => e.biome === place.biome).map(e => e.id) : [];
    let drafts = 0, kills = 0, late = null, lateUsed = false, burn = 0;
    if (place) { api.mods(place.mods); api.recompute(); hero.hp = hero.maxHp; hero.flask.n = hero.flask.max; }
    if (parish) { st.night = st.nightMax = cfg.night; st.dawn = 0; }
    if (museum) { st.pieces = []; st.sets = 0; st.of = local.length; }
    if (luggage) st.owed = 0;
    const met = s.met || {};
    const gift = heal => { if (heal > 0 && hero.hp < hero.maxHp) { const got = Math.min(hero.maxHp - hero.hp, hero.maxHp * heal / 100); hero.hp += got; if (api.live()) MD.bus.emit('heal', { amt: got, src: 'collection' }); } };
    const show = () => { const n = st.held || 0; api.addBuff('collection', 'Your collection', 'mask', 1e6, [['allDamage', 'more', n]]); const b = hero.buffs.find(q => q.id === 'collection'); if (b) b.stacks = n; };
    function piece(id) {
      if (st.pieces.includes(id)) return; st.pieces.push(id); st.held = (st.held || 0) + cfg.pieceDmg; gift(cfg.pieceHeal);
      if (api.live()) MD.bus.emit('exhibit', { id, n: st.pieces.length, of: st.of });
      if (st.pieces.length >= st.of) { st.pieces = []; st.sets++; st.held += cfg.setDmg; api.count('collections'); api.gainMarrow(MD.cfg.marrowPerKill(run.floor) * cfg.setKills, hero.x, hero.y); gift(cfg.pieceHeal); if (api.live()) MD.bus.emit('exhibit', { set: st.sets }); }
      show();
    }
    const more = t => { if (!st.dawn) st.night = Math.max(st.night, Math.min(cfg.nightMax, st.night + t)); };
    return {
      biome: place ? place.biome : null, bosses: !!place,
      floor(M) {
        lateUsed = false; if (on.known && run.floor <= deep) for (const t of M._traps) t.state = 'known';
        // above ground they are better fed than what lives at the same depth, and more so further on
        if (place) { const k = 1 + Math.min(place.hard, run.floor / 100 * place.hard); for (const e of run.enemies) { e.hp = e.maxHp *= k; e.dmg *= k; } }
        // wardens' floors have the owner of the place on them as well: a smaller edition, paid and rolled as a warden
        if (place && run.floor % 10 === 5) for (const e of run.enemies) if (e.boss) { const k = MD.cfg.championHpMult * 1.25 / MD.cfg.bossHpMult; e.hp = e.maxHp *= k; e.dmg *= MD.cfg.championDmgMult / MD.cfg.bossDmgMult; e._reward /= 2; }
      },
      fight(pack) {
        if (luggage && st.owed > 0) {                       // he has come about his umbrella
          const e = pack.find(q => !q.boss && !q.champion && !q.dead); if (e) { st.owed--; e.hp = e.maxHp *= cfg.owner; e.dmg *= cfg.ownerDmg; e._reward *= 3; e.owner = true; e.name = 'Rightful owner'; if (api.live()) MD.bus.emit('owner', { uid: e.uid, left: st.owed }); }
        }
        if (on.first) for (const e of pack) { e.status.stun.n = 1; e.status.stun.t = Math.max(e.status.stun.t, e.boss ? 1 : 2); }
        if (on.known && run.floor <= deep) for (const e of pack) if (!e.boss && !e.champion && !e.dead && !run.ended) { e.hp = 0; api.kill(e, { src: 'known', type: 0 }, 0); }
      },
      kill(e) {
        kills++;
        if (on.company && kills % 8 === 0) api.follow(30, cfg.friend);
        if (parish) more(e.boss ? cfg.nightBoss : e.champion || e.elite ? cfg.nightElite : e._reward < 1 ? 0 : cfg.nightKill);
        if (museum && local.includes(e.id)) piece(e.id);
        if (luggage && e.boss && !st.beaten.includes(run.floor) && !been.paid.includes(run.floor)) { const it = MD.Items.generate(rng, Math.max(run.floor, s.maxFloorThisLife || 0), { rarity: rng() < 0.12 ? 4 : 3 }); if (it) api.give(it, e.x, e.y); }
        if (e.boss && place && !st.beaten.includes(run.floor)) st.beaten.push(run.floor);
      },
      fall(by) {
        if (!on.late || lateUsed || run.state !== 'combat') return false;
        lateUsed = true; late = { by, t: 4 }; hero.hp = 1; api.safe(4); api.addBuff('late', 'Has not noticed', 'hourglass', 4, [['allDamage', 'more', cfg.lateDmg]]); if (api.live()) MD.bus.emit('undying', {}); return true;
      },
      tick(dt) {
        if (late) {
          late.t -= dt;
          if (run.state !== 'combat') { late = null; api.safe(0.5); hero.hp = Math.max(hero.hp, hero.maxHp * 0.25); api.clear(); }
          else if (late.t <= 0) { const by = late.by; late = null; api.safe(0); hero.ward = 0; api.hurt(1e300, by); if (run.ended) return; }
        }
        if (met['#night'] && parish) { delete met['#night']; if (st.night > 0) st.night += cfg.nightWound; else { st.night = cfg.nightWound; st.dawn = burn = 0; } }      // even after sunrise: the clock was wound back, after all
        if (met['#exhibit'] && museum) { delete met['#exhibit']; const id = local.filter(q => !st.pieces.includes(q)).sort((a, b) => !!D.enemies[a].boss - !!D.enemies[b].boss)[0]; if (id) piece(id); }
        if (parish) {
          if (st.night > 0) { st.night -= dt; if (st.night <= 0) { st.night = 0; api.count('sunrises'); if (api.live()) MD.bus.emit('sunrise', {}); } }
          else { st.dawn += dt; burn += dt; if (burn >= 0.5) { burn -= 0.5; api.hurt(hero.maxHp * (cfg.dawn + cfg.dawnUp * st.dawn) / 200, { id: 'sunrise', name: 'The sunrise' }, null, 6, 'sunrise'); } }
        }
      },
      boon(d, i) {
        if (!d || d.reason === 'meeting' || d.reason === 'second') return; drafts++;
        if (!on.greedy || d.reason !== 'boss' && drafts > 1) return;
        const rest = d.choices.filter((id, k) => k !== i && (run.boons[id] || 0) < ((D.boons[id] || {}).max || 1)); if (rest.length) { run.draft = { choices: rest, t: d.max, max: d.max, rerolls: 0, reason: 'second' }; run.state = 'draft'; if (api.live()) MD.bus.emit('draft', { choices: rest }); }
      },
      kind: k => (k === 'boss' && place && run.floor % 10 === 5 ? 'champion' : k),
      loot(it) {
        if (luggage && it) { st.owed = Math.min(cfg.owed, st.owed + 1); if (api.live()) MD.bus.emit('claimed', { item: it, n: st.owed }); return it; }
        if (!parish || !it || it.rarity >= 3 || rng() >= cfg.better) return it;
        const up = MD.Items.generate(rng, it.ilvl, { rarity: it.rarity + 1, slot: it.slot }); return up || it;
      }
    };
  };
  /* the two flags read above, as a line on a meeting's card */
  X.flagText = flag => (flag === '#night' ? '+' + cfg.nightWound + ' seconds of night' : flag === '#exhibit' ? 'A piece for your collection: heals ' + cfg.pieceHeal + '%, +' + cfg.pieceDmg + '% damage' : '');
  /* what of a descent has to be written down in case the page closes. meta.js puts it in save.limbo */
  X.note = run => (run && run.place && run.exh ? { place: run.place, beaten: run.exh.beaten.slice(-400) } : null);
  X.recall = o => (isObj(o) && X.PLACES[o.place] ? { place: o.place, exh: { place: o.place, beaten: Array.isArray(o.beaten) ? o.beaten.map(f => whole(f)).filter(f => f && f % 5 === 0) : [] } } : {});
  /* the end of a descent into one of the places: its own depth, its own reward. The hole's records are not touched */
  X.finish = function (run, sum) {
    const p = X.PLACES[run.place], x = mine(), a = x.area[run.place], s = M.save, b = D.biomes[p.biome]; sum.place = p.id; sum.where = p.of; sum.sigils = 0;
    // a floor counts once something was done there: a shortcut taken and left again proves nothing
    const beaten = (run.exh && run.exh.beaten) || [], went = sum.floor > (run.depthStart || 1) || beaten.includes(sum.floor) ? sum.floor : 0;
    if (went && !a.ever) sum.firsts.push({ kind: 'biome', id: p.biome, name: b.name, text: 'First look at ' + b.name.replace(/^The /, 'the ') + '.' });
    if (went > a.ever) { sum.placeBest = a.ever > 0; a.ever = went; }
    a.life = Math.max(a.life, went); s.counters['deep_' + p.id] = Math.max(s.counters['deep_' + p.id] || 0, a.ever); sum.bestFloor = a.ever;
    if (p.id === 'museum') for (const f of unpaid(a, run)) if (f <= a.life) { a.paid.push(f); sum.sigils += cfg.relic(f); }
    if (p.id === 'luggage') for (const f of unpaid(a, run)) if (f <= a.life) a.paid.push(f);
    if (sum.sigils) { s.sigils += sum.sigils; s.totals.sigils += sum.sigils; M.invalidate(); }
    return sum;
  };
})(typeof window !== 'undefined' ? window : globalThis);
