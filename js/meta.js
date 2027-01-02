/* Marrowdeep meta: the save, everything that persists between descents, and the stats it all adds up to.
   Loads in Node (no DOM, no localStorage needed) because balance runs headlessly. */
(function (root) {
  'use strict';
  const MD = root.MD, cfg = MD.cfg, D = MD.DATA, S = MD.Stats, I = MD.Items, bus = MD.bus;
  const KEY = 'marrowdeep.save.v1', VERSION = 2, PREFIX = 'MARROW1.';
  const PERSIST_MS = 8000, FLUSH_MS = 400;
  const M = MD.Meta = {};
  const data = k => D[k] || (D[k] = {});
  const num = (v, d) => typeof v === 'number' && isFinite(v) ? v : d || 0;
  const pos = (v, d) => Math.max(0, num(v, d));
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const freshSeed = () => Math.floor(Math.random() * 4294967295) >>> 0;
  const rng = MD.rng(freshSeed());

  const wayAt = () => (MD.Forms ? MD.Forms.AT : 10);       // from this level on an ability can be done another way

  /* ================= save shape ================= */
  const PREFS = { autoDescend: false, rememberBoon: false, autoDraft: false /* take a remembered boon at once, once Force of habit is bought */, autoBest: false /* and the best fit when none of them is offered */, autoReroll: false /* new cards for as long as none of them is offered */, autoMeet: false /* answer strangers */, autoEquip: true, autoSalvage: -1, keepUseful: true /* grinding by the heap spares what has an arrow */, speed: 1, sound: true, music: true, shake: true, reducedMotion: false, autoTree: false, autoEnhance: false, calmPicture: false, knownFloors: true /* js/known.js */, first: 'weakest' /* whom he hits first, js/first.js */ };
  let save, epoch = 0, away = 0, holdLastSeen = false;

  function blank() {
    const s = {
      v: VERSION, marrow: 0, gold: 0, dust: 0, sigils: 0, sigilsSpent: 0,
      totals: { marrow: 0, gold: 0, dust: 0, sigils: 0, time: 0, kills: 0, floors: 0, items: 0 },
      tree: {}, spent: 0, grown: 0 /* most ranks owned at once this life */, disc: {}, counters: {}, items: [], equip: {}, loadout: [], abil: {}, voc: 'gravedigger', taught: {}, vocs: { gravedigger: { l: 0, x: 0 } },
      best: { floor: 0, runKills: 0, runMarrow: 0, runGold: 0, time: 0, level: 0, hit: 0, enh: 0 },
      maxFloorThisLife: 0, maxFloorEver: 0, beasts: {}, deeds: {}, rites: {}, history: [], runs: 0, burials: 0,
      created: Date.now(), lastSeen: 0, prefs: Object.assign({}, PREFS), seenTips: { asks: 1 },
      met: {},                                            // people met on the way down, and what is owed (js/encounters.js)
      discRate: {},                                       // discipline xp per second lately, for offline pay
      rateWas: {},                                        // the same at the end of the life before, for nights before the first descent of a new one
      heard: {},                                            // which lines were said lately (js/heard.js)
      tools: {},                                          // enhancement of borrowed tools that were ground up, by weapon type
      plan: { skip: {}, keys: {} },                       // what M.buyAll leaves out, and the keystones it may buy: those once bought by hand
      rest: {},                                           // keystones laid to rest: owned, but doing nothing until they are taken up again
      want: [],                                           // abilities chosen by hand, best first. They find their way back into the slots after a burial
      recall: [],                                         // boons that are switched on, highest priority first (js/boons.js)
      boons: { met: [], fresh: [], told: 0 },             // every boon ever offered to him, which of them he has not looked at, and how many he has been told about (js/boons.js)
      book: { u: {}, s: {} },                             // every named piece ever held, and how deep that was (js/finds.js)
      lastLife: null, lifeT: 0,                           // { sigils, min, floor } of the life before, and real seconds in this one
      lives: [], downBy: {},                              // one short entry for each life that is over (written()), and who put him down in this one, how often
      note: '',                                           // the line he was buried with, '' until somebody asked (js/note.js)
      name: '',                                           // what he is called, '' until somebody asked (js/name.js)
      riteWas: null,                                      // rites owned before the last exhumation, until they are bought back
      limbo: null                                         // haul of a descent not banked yet when the page closed
    };
    if (MD.Funeral) s.fun = MD.Funeral.fresh(); if (MD.Late) s.late = MD.Late.fresh(); if (MD.Snail) s.snail = MD.Snail.fresh(); if (MD.Road) Object.assign(s, MD.Road.fresh()); if (MD.Known) s.cleared = MD.Known.fresh();
    giveStarter(s, 'spade'); return s;
  }
  function giveStarter(s, weapon) { const it = I.starter(weapon); s.items.push(it); s.equip.weapon = it.uid; return it; }

  const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  const ranksIn = tree => { let n = 0; for (const id in tree) n += tree[id]; return n; };

  const MIGRATE = { /* from version n to n + 1 */
    // offline pay became six times slower. Affixes keep their rolled numbers in the save, so the ones already found are cut to match
    1: raw => {
      const cut = l => { if (Array.isArray(l)) for (const it of l) for (const a of it && Array.isArray(it.affixes) ? it.affixes : []) for (const m of a && Array.isArray(a.mods) ? a.mods : []) if (Array.isArray(m) && m[0] === 'offlineRate' && typeof m[2] === 'number') m[2] = Math.round(m[2] * 0.6 / 3.5 * 100) / 100; };
      cut(raw.items); if (isObj(raw.limbo)) cut(raw.limbo.items); return raw;
    }
  };

  /* builds a clean save out of whatever was stored. Unknown ids are kept but have no effect, so content can come and go. */
  function clean(raw) {
    if (!isObj(raw)) throw new Error('not a save');
    let v = num(raw.v, 0); if (v < 1) throw new Error('not a save');
    while (v < VERSION && MIGRATE[v]) { raw = MIGRATE[v](raw); v++; }
    const s = blank(), P = '__proto__';
    for (const k of ['marrow', 'gold', 'dust', 'spent']) s[k] = pos(raw[k]);
    for (const k of ['sigils', 'sigilsSpent', 'maxFloorThisLife', 'maxFloorEver', 'runs', 'burials']) s[k] = Math.floor(pos(raw[k]));
    for (const k of ['created', 'lastSeen']) s[k] = pos(raw[k], s[k]);
    const nums = (o, into, whole) => { if (isObj(o)) for (const k of Object.keys(o)) if (k !== P && typeof o[k] === 'number' && isFinite(o[k]) && o[k] >= 0) into[k] = whole ? Math.floor(o[k]) : o[k]; return into; };
    nums(raw.totals, s.totals); nums(raw.best, s.best); nums(raw.counters, s.counters); nums(raw.beasts, s.beasts, true); nums(raw.discRate, s.discRate); nums(raw.rateWas, s.rateWas);
    nums(raw.tree, s.tree, true); nums(raw.rites, s.rites, true); nums(raw.tools, s.tools, true); nums(raw.deeds, s.deeds, true); nums(raw.seenTips, s.seenTips); nums(raw.met, s.met, true);
    const nodes = D.tree && D.tree.nodes || {}, rites = D.sigils || {};
    for (const id in s.tree) if (!s.tree[id]) delete s.tree[id]; else if (nodes[id]) s.tree[id] = Math.min(s.tree[id], maxRank(nodes[id]));
    s.grown = Math.max(Math.floor(pos(raw.grown)), ranksIn(s.tree));
    for (const id in s.rites) if (rites[id]) s.rites[id] = Math.min(s.rites[id], rites[id].max || 1);
    const levels = (o, into, cap) => { if (isObj(o)) for (const k of Object.keys(o)) if (k !== P && isObj(o[k])) into[k] = { l: MD.clamp(Math.floor(num(o[k].l)), 0, cap), x: pos(o[k].x) }; };
    levels(raw.disc, s.disc, cfg.discCap); levels(raw.abil, s.abil, 999); levels(raw.vocs, s.vocs, 999);
    for (const id in s.abil) if (raw.abil[id].w === 1 && s.abil[id].l >= wayAt()) s.abil[id].w = 1;      // the second way (js/data/forms.js). Anything else counts as missing
    if (typeof raw.voc === 'string' && (!D.vocations || own(D.vocations, raw.voc))) s.voc = raw.voc;
    if (!s.vocs[s.voc]) s.vocs[s.voc] = { l: 0, x: 0 };
    if (isObj(raw.taught)) for (const id of Object.keys(raw.taught)) if (raw.taught[id] && own(D.abilities || {}, id) && D.abilities[id].learn) s.taught[id] = 1;      // abilities no node sells

    if (Array.isArray(raw.items)) {
      const seen = new Set(); s.items = [];
      for (const r of raw.items.slice(0, 400)) { const it = I.sanitize(r); if (it && !seen.has(it.uid)) { seen.add(it.uid); s.items.push(it); } }
      s.equip = {}; const used = new Set();
      if (isObj(raw.equip)) for (const slot of MD.SLOTS) { const it = s.items.find(i => i.uid === String(raw.equip[slot])); if (it && !used.has(it.uid) && I.equipSlots(it).includes(slot)) { s.equip[slot] = it.uid; used.add(it.uid); } }
      if (!s.items.some(i => i.slot === 'weapon')) giveStarter(s, 'spade');
    }
    if (Array.isArray(raw.loadout)) s.loadout = raw.loadout.slice(0, 6).map(x => typeof x === 'string' ? x : null);
    if (Array.isArray(raw.history)) s.history = raw.history.filter(isObj).slice(-20).map(h => ({ floor: Math.max(1, Math.floor(num(h.floor, 1))), kills: pos(h.kills), marrow: pos(h.marrow), gold: pos(h.gold), time: pos(h.time), rt: pos(h.rt, num(h.time)), by: typeof h.by === 'string' ? h.by.slice(0, 40) : null, ...(MD.Exhume && typeof h.place === 'string' && Object.prototype.hasOwnProperty.call(MD.Exhume.PLACES, h.place) ? { place: h.place } : {}), ...(MD.Endgame && typeof h.turned === 'string' && MD.Endgame.get(h.turned) ? { turned: h.turned } : {}), ...(h.won ? { won: 1 } : {}), ...(h.old ? { old: 1 } : {}), ...(MD.Cause && MD.Cause.known(h.why) ? { why: h.why } : {}) }));
    if (isObj(raw.prefs)) for (const k of Object.keys(raw.prefs)) { const p = raw.prefs[k]; if (k === P) continue; if (k in PREFS ? typeof p === typeof PREFS[k] && (typeof p !== 'number' || isFinite(p)) : ['boolean', 'number', 'string'].includes(typeof p)) s.prefs[k] = p; }
    if (!(isObj(raw.prefs) && typeof raw.prefs.autoMeet === 'boolean')) s.prefs.autoMeet = !!(isObj(raw.prefs) && raw.prefs.autoDraft === true);      // 'Pick boons for me' answered strangers as well, before that was a setting of its own
    if (!(isObj(raw.seenTips) && raw.seenTips.asks)) s.prefs.autoDescend = false;      // saves from before the end of run question were set to go straight back down
    s.prefs.autoSalvage = MD.clamp(Math.floor(s.prefs.autoSalvage), -1, 3); s.prefs.speed = MD.clamp(Math.floor(s.prefs.speed), 1, 5); if (MD.First) s.prefs.first = MD.First.clean(s.prefs.first);
    s.maxFloorEver = Math.max(s.maxFloorEver, s.maxFloorThisLife, Math.floor(s.best.floor)); s.best.floor = s.maxFloorEver;
    if (isObj(raw.limbo)) s.limbo = raw.limbo;
    if (MD.Known) s.cleared = MD.Known.clean(raw.cleared, s);      // how often each floor was cleared. A save that never counted gets a fair guess
    // from here on: things older saves do not have. Without them everything is as it was
    if (isObj(raw.plan)) { for (const [k, key] of [['skip', false], ['keys', true]]) if (isObj(raw.plan[k])) for (const id of Object.keys(raw.plan[k])) if (raw.plan[k][id] && own(nodes, id) && (nodes[id].type === 'keystone') === key) s.plan[k][id] = 1; }
    else for (const id in s.tree) if (own(nodes, id) && nodes[id].type === 'keystone' && s.tree[id] > 0) s.plan.keys[id] = 1;
    if (isObj(raw.rest)) for (const id of Object.keys(raw.rest)) if (raw.rest[id] && own(nodes, id) && nodes[id].type === 'keystone') s.rest[id] = 1;
    const A = D.abilities || {}, any = Object.keys(A).length; s.want = [...new Set(Array.isArray(raw.want) ? raw.want : s.loadout)].filter(id => typeof id === 'string' && (!any || own(A, id))).slice(0, 6);
    if (MD.Boons) { s.recall = MD.Boons.clean(raw.recall); s.boons = MD.Boons.record(raw, s); }
    if (MD.Finds) s.book = MD.Finds.clean(raw.book, s);
    if (isObj(raw.lastLife) && pos(raw.lastLife.sigils)) s.lastLife = { sigils: Math.floor(pos(raw.lastLife.sigils)), min: Math.round(pos(raw.lastLife.min)), floor: Math.floor(pos(raw.lastLife.floor)) };
    s.lifeT = typeof raw.lifeT === 'number' ? pos(raw.lifeT) : Math.round(s.history.reduce((t, h) => t + h.rt, 0));       // an old save: at least what is still written down
    if (MD.Heard) s.heard = MD.Heard.clean(raw.heard);
    s.lives = cleanLives(raw.lives, s);
    if (isObj(raw.downBy)) { for (const id of Object.keys(raw.downBy)) if (killer(id) && pos(raw.downBy[id]) >= 1) s.downBy[id] = Math.floor(raw.downBy[id]); }
    else for (const h of s.history) if (killer(h.by)) s.downBy[h.by] = (s.downBy[h.by] || 0) + 1;                       // an old save: at least the last twenty
    if (isObj(raw.riteWas)) { const w = {}; for (const id of Object.keys(raw.riteWas)) if (own(rites, id) && pos(raw.riteWas[id]) >= 1) w[id] = Math.min(Math.floor(raw.riteWas[id]), rites[id].max || 1); if (Object.keys(w).length) s.riteWas = w; }
    if (MD.Funeral) s.fun = MD.Funeral.clean(raw.fun, s);
    if (MD.Late) s.late = MD.Late.clean(raw.late, s);      // after rites and riteWas: a full book opens the back page
    if (MD.Exhume) s.exh = MD.Exhume.clean(raw.exh, s);
    if (MD.Sums && raw.dealt) s.dealt = MD.Sums.clean(raw.dealt);
    if (MD.Endgame) s.end = MD.Endgame.clean(raw.end, s);
    if (MD.Guest) s.guest = MD.Guest.clean(raw.guest, s);      // after save.end as well: the book lies there once he has won
    if (MD.Snail) s.snail = MD.Snail.clean(raw.snail, s);      // after save.end: he waits for the last door
    for (const k of ['Bosses', 'Epitaphs', 'Encounters']) if (MD[k] && MD[k].keep) try { MD[k].keep(raw, s); } catch (e) { /* what was said last may be lost, a save never */ }      // save.said, save.stones, save.did
    if (MD.Note) try { s.note = MD.Note.line(raw.note); } catch (e) { s.note = ''; }
    if (MD.Name) try { s.name = MD.Name.line(raw.name); } catch (e) { s.name = ''; }
    if (MD.Errands && MD.Errands.clean) try { s.errand = MD.Errands.clean(raw.errand); } catch (e) { delete s.errand; }      // an errand may be lost, a save never
    if (MD.Road) try { Object.assign(s, MD.Road.clean(raw, s)); } catch (e) { Object.assign(s, MD.Road.fresh()); }      // save.road, save.walked: when he got where
    if (MD.Learned) s.shown = MD.Learned.clean(raw.shown, s);      // after save.history: who showed him what he demonstrates
    return s;
  }

  /* the lives that are over, the last sixty of them. Each is { floor, min, sigils, voc, way: how he lay in it, by: who put him down most often, dug: 1 when it ended with a shovel }, whatever it lacks is left out.
     Which life the first one is follows from how many are over, so an entry that cannot be read is emptied, not dropped */
  const LIVES = 60, livesOver = s => s.burials + Math.floor(pos(s.counters.exhumations)), killer = id => id === 'trap' || own(data('enemies'), id);
  function cleanLives(raw, s) {
    const over = livesOver(s); if (!Array.isArray(raw) || !over) return [];
    return raw.slice(-Math.min(LIVES, over)).map(r => { const l = isObj(r) ? r : {}, n = (k, top) => Math.min(Math.floor(pos(l[k])), top); return { floor: n('floor', s.maxFloorEver), min: n('min', 1e7), sigils: n('sigils', 1e12), ...(own(data('vocations'), l.voc) ? { voc: l.voc } : {}), ...(own(data('funerals'), l.way) ? { way: l.way } : {}), ...(killer(l.by) ? { by: l.by } : {}), ...(l.dug ? { dug: 1 } : {}) }; });
  }

  /* ================= storage ================= */
  const store = () => { try { return root.localStorage || null; } catch (e) { return null; } };   // sandboxed pages throw on access
  let lastWrite = 0, writeTimer = null, flushTimer = null;
  const later = (fn, ms) => { if (typeof setTimeout !== 'function') return null; const t = setTimeout(fn, ms); if (t && t.unref) t.unref(); return t; };

  let opened = false;                                     // has the save in the storage been read, or replaced on purpose?
  M.persist = function (now) {
    const t = Date.now(), wait = PERSIST_MS - (t - lastWrite);
    if (!now && wait > 0) { if (!writeTimer) writeTimer = later(() => { writeTimer = null; M.persist(true); }, wait); return false; }
    if (writeTimer) { clearTimeout(writeTimer); writeTimer = null; }
    lastWrite = t;
    // between load() and the first descent the old timestamp must survive, or the absence would never be paid.
    // M.owed(): seconds the page has been waiting unwatched and has not paid for yet
    if (!holdLastSeen) save.lastSeen = t - 1000 * (M.owed ? M.owed() : 0);
    try { save.limbo = active && active.epoch === epoch ? limboOf(active.run) : null; } catch (e) { const l = active.run.loot || {}; save.limbo = { floor: active.run.floor, marrow: num(l.marrow), gold: num(l.gold), items: (l.items || []).slice(0, 80) }; }      // a descent in pieces is no reason not to write the rest
    // M.saved: did the last write that was really tried work?
    M.saved = false; const ls = store(); if (!ls) return false; if (!opened && ls.getItem(KEY) != null) return false; opened = true;      // nobody has read the one that lies there: the page is closing before it was ready, or never got that far
    let text; try { text = JSON.stringify(save); ls.setItem(KEY, text); return M.saved = true; } catch (e) { return M.saved = !!text && makeRoom(ls, KEY, text, e, [2, 1, 3, 4]); }
  };

  /* ---------- older saves: slots 1 and 2 in turn every few hours of play, 3 before a burial or exhumation, 4 before a wipe, an import or a way back.
     They are a courtesy: nothing in here may ever stop a save, a burial or a descent. ---------- */
  const SLOTS = [1, 2, 3, 4], KEEP_H = 4, SLOT_OF = { bury: 3, exhume: 3, wipe: 4, import: 4, restore: 4 }, back = slot => KEY + '.back.' + slot, heads = {};
  const isFull = e => !!e && (/quota/i.test(e.name) || e.code === 22 || e.code === 1014);
  const hoursOf = s => Math.floor(num(s.totals.time) / 36) / 100;
  let hopeless = false;
  /* a full storage: give up older copies one after another until the text fits. If that does not help they are put back, and it is not tried again */
  function makeRoom(ls, key, text, e, slots) {
    if (hopeless && key === KEY || !isFull(e)) return false; const gone = [], undo = () => { try { for (const [k, v] of gone) ls.setItem(k, v); return true; } catch (e2) { return false; } };
    try {
      for (const s of slots) {
        const k = back(s), old = k === key ? null : ls.getItem(k); if (old == null) continue;
        for (const g of gone) ls.removeItem(g[0]); gone.push([k, old]); ls.removeItem(k);
        try { ls.setItem(key, text); return true; } catch (e2) { if (!undo()) break; }        // cannot even be put back: then room is not what is missing
      }
    } catch (e2) { undo(); }
    if (key === KEY) hopeless = true; return false;
  }
  function head(slot) {                                   // what is in a slot, without its save. Parsed once
    let text = null; try { const ls = store(); text = ls && ls.getItem(back(slot)); } catch (e) { /* denied */ } if (!text) return null;
    if (heads[slot] && heads[slot].text === text) return heads[slot].h; let h = null;
    try { const o = JSON.parse(text); if (isObj(o) && isObj(o.save) && num(o.save.v) >= 1) h = { slot, at: pos(o.at), why: String(o.why || '').slice(0, 20), floor: Math.floor(pos(o.floor)), burials: Math.floor(pos(o.burials)), hours: pos(o.hours) }; } catch (e) { /* not one of ours */ }
    heads[slot] = { text, h }; return h;
  }
  M.snapshots = () => SLOTS.map(head).filter(Boolean).sort((a, b) => b.at - a.at);
  M.snapshot = function (why) {
    try {
      const ls = store(); if (!ls) return false; let slot = SLOT_OF[why];
      if (!slot) { const a = head(1), b = head(2); slot = !a ? 1 : !b ? 2 : a.at <= b.at ? 1 : 2; }
      if (slot === 4 && !save.runs) return false;         // nothing has happened yet
      // a game of a few minutes does not push out the one that was wiped before it
      if (slot === 4 && !save.burials && save.totals.time < 600) { const h = head(4); if (h && (h.burials || h.hours > hoursOf(save))) return false; }
      const text = JSON.stringify({ at: Date.now(), why: String(why || 'time'), floor: save.maxFloorEver, burials: save.burials, hours: hoursOf(save), save: Object.assign({}, save, { lastSeen: Date.now(), limbo: active && active.epoch === epoch ? limboOf(active.run) : null }) });
      const put = (s, room) => { try { ls.setItem(back(s), text); return true; } catch (e) { return room && makeRoom(ls, back(s), text, e, s > 2 ? [2, 1] : [2]); } };
      return slot === 2 ? !!put(2) || !!put(1) : !!put(slot, true);        // no room for a second one: then the first is renewed
    } catch (e) { return false; }
  };
  const readBack = slot => { const ls = store(), o = JSON.parse(ls.getItem(back(slot))); return o.save; };
  M.restore = function (slot) { slot = +slot; if (!SLOTS.includes(slot) || !head(slot)) return false; let raw; try { raw = readBack(slot); } catch (e) { return false; } return take(raw, 'restore'); };
  function keepOne() {                                    // called after every descent. A slot from further on than this save belongs to another game
    const a = head(1), b = head(2), last = !a || b && b.at > a.at ? b : a, now = hoursOf(save); if (now - (last && last.hours <= now ? last.hours : 0) >= KEEP_H) M.snapshot('time');
  }
  /* a run that has ended but not been banked counts too: the page may close while the hero is still falling over */
  function limboOf(run) { const l = run.loot || {}; return { by: run.killedBy, floor: run.floor, from: run.depthStart || 1, level: run.hero && run.hero.level || 0, hit: run.best && num(run.best.hit), kills: run.kills || 0, time: run.time || 0, ...(isObj(run.real) ? { real: run.real } : {}), ...(run.home ? { home: 1 } : {}), marrow: num(l.marrow), gold: num(l.gold), items: (l.items || []).slice(0, 80), killsBy: Object.assign({}, run.killsBy), area: MD.Exhume ? MD.Exhume.note(run) : null }; }

  M.load = function () {
    let raw = null, text = null; const ls = store(); opened = true;
    try { text = ls && ls.getItem(KEY); if (text) raw = JSON.parse(text); } catch (e) { raw = null; }
    let hot = null; try { hot = root.claude && root.claude.hot; if (hot && hot.data && isObj(hot.data.save) && (!raw || num(hot.data.save.lastSeen) > num(raw.lastSeen))) raw = hot.data.save; } catch (e) { hot = null; }
    let next = null;
    if (raw) try { next = clean(raw); trial(next); } catch (e) { next = null; }
    if (!next && text && ls) try { ls.setItem(KEY + '.broken', text); } catch (e) { /* storage full: nothing more to do */ }
    // unreadable: rather a few hours back than a new life. M.recovered says from when. Not the slot of wiped and replaced games
    M.recovered = null; if (!next && text) for (const h of M.snapshots()) if (h.slot < 4) try { const s = clean(readBack(h.slot)); trial(s); next = s; M.recovered = h; break; } catch (e) { next = null; }
    adopt(next || blank());
    away = save.lastSeen ? Math.max(0, (Date.now() - save.lastSeen) / 1000) : 0; holdLastSeen = away > 0;
    M.limboReport = null;
    if (save.limbo) { const l = save.limbo; save.limbo = null; M.limboReport = bankLimbo(l); }
    try { if (hot && typeof hot.snapshot === 'function') hot.snapshot(() => { M.persist(true); return { save }; }); } catch (e) { /* host without snapshots */ }
    return save;
  };
  function bankLimbo(l) {
    const items = (Array.isArray(l.items) ? l.items : []).map(I.sanitize).filter(Boolean);
    const by = isObj(l.by) ? { id: String(l.by.id).slice(0, 40), name: String(l.by.name).slice(0, 80) } : null;
    return settle({ ...(MD.Exhume ? MD.Exhume.recall(l.area) : {}), state: by ? 'dead' : 'left', ended: true, depthStart: Math.max(1, Math.floor(num(l.from, 1))), hero: { level: pos(l.level) }, best: { hit: pos(l.hit) }, floor: MD.clamp(Math.floor(num(l.floor, 1)), 1, 9999), kills: pos(l.kills), time: pos(l.time), ...(isObj(l.real) ? { real: { d: pos(l.real.d), s: pos(l.real.s) } } : {}), ...(l.home ? { home: true } : {}), loot: { marrow: pos(l.marrow), gold: pos(l.gold), items }, killsBy: isObj(l.killsBy) ? l.killsBy : {}, killedBy: by }, true);
  }
  /* swaps in another save. Descents begun under the old one can no longer pay out. */
  function adopt(s) {
    if (active) { const r = active.run; active = null; epoch++; try { if (r && !r.ended && r.leave) r.leave(); } catch (e) { /* the old run is gone either way */ } if (MD.run === r) MD.run = null; } else epoch++;
    save = s; buildIndex(); invalidate(); tidyLoadout(); const had = { a: Object.assign({}, save.taught), v: Object.assign({}, save.vocs) }; checkSlow(true);
    // what an older save turns out to have earned already: said once by js/ui/app.js, not one notice each
    M.caught = save.runs ? ['vocations', 'abilities'].map((k, i) => Object.values(data(k)).filter(x => (i ? save.taught : save.vocs)[x.id] && !(i ? had.a : had.v)[x.id]).map(x => x.name)) : null;
  }
  function trial(s) { const old = save; try { save = s; invalidate(); const r = M.stats(); if (!isFinite(r.maxHp) || !(r.maxHp > 0)) throw new Error('bad stats'); JSON.stringify(s); } finally { save = old; invalidate(); } }

  M.wipe = function () { opened = true; M.snapshot('wipe'); adopt(blank()); M.recovered = null; away = 0; holdLastSeen = false; M.persist(true); changed('wipe'); };

  const utf8 = s => unescape(encodeURIComponent(s)), un8 = s => decodeURIComponent(escape(s));
  const sum = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
  M.export = function () { M.persist(true); const b = root.btoa(utf8(JSON.stringify(save))); return PREFIX + sum(b) + '.' + b; };
  /* what is in the text, as an object, or null */
  function read(str) {
    try {
      str = String(str).replace(/\s+/g, ''); if (!str) return null;
      let json;
      if (str.startsWith(PREFIX)) { const [h, b] = str.slice(PREFIX.length).split('.'); if (!b || sum(b) !== h) return null; json = un8(root.atob(b)); }
      else json = arguments[0];
      return JSON.parse(json);
    } catch (e) { return null; }
  }
  M.import = str => take(read(str), 'import');
  /* how far along the save in this text is, before anything is replaced by it: { floor, burials, hours }, { later: true } when a newer game than this one wrote it, or null when it is none of ours */
  M.peek = function (str) { try { const raw = read(str); if (!raw || !isObj(raw.totals)) return null; if (num(raw.v) > VERSION) return { later: true }; const s = clean(raw); return { floor: s.maxFloorEver, burials: s.burials, hours: hoursOf(s) }; } catch (e) { return null; } };
  /* another save takes over, and the one before goes into slot 4. Nothing changes if it cannot be read */
  function take(raw, why) {
    let next; try { if (num(raw && raw.v) > VERSION) return false; next = clean(raw); trial(next); } catch (e) { return false; }
    M.unkept = !M.snapshot(why) && save.runs > 0 && (save.burials > 0 || save.totals.time >= 600); opened = true; adopt(next); M.recovered = null; away = 0; holdLastSeen = false;
    if (save.limbo) { const l = save.limbo; save.limbo = null; bankLimbo(l); }
    M.persist(true); changed('import'); return true;
  }

  /* ================= change notices ================= */
  let dirty = true, cacheStats = null, cacheSources = null;
  function invalidate() { dirty = true; }
  function changed(what, extra) { bus.emit('change', Object.assign({ what }, extra)); }
  function scheduleFlush() { if (!flushTimer) flushTimer = later(flush, FLUSH_MS); }
  let progressed = false;
  function flush() {
    if (flushTimer) { clearTimeout(flushTimer); flushTimer = null; }
    checkSlow(); if (progressed) { progressed = false; changed('progress'); }
    M.persist();
  }
  if (typeof root.addEventListener === 'function' && typeof document !== 'undefined') {
    root.addEventListener('pagehide', () => M.persist(true));
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') M.persist(true); });
  }

  /* ================= sources and stats ================= */
  const merge = lists => { // folds many small mod lists into one, so the breakdown stays readable
    const add = new Map();
    for (const l of lists) for (const m of l) { const k = m[0] + '|' + m[1], o = add.get(k); if (!o) add.set(k, [m[0], m[1], m[2]]); else o[2] = m[1] === 'more' ? ((1 + o[2] / 100) * (1 + m[2] / 100) - 1) * 100 : o[2] + m[2]; }
    return [...add.values()];
  };
  const FAMILY_STAT = f => 'vs' + f.charAt(0).toUpperCase() + f.slice(1);
  const RANKS = [10, 100, 1000, 10000];
  const beastRank = n => { let r = 0; while (r < 4 && n >= RANKS[r]) r++; return r; };

  M.sources = function () {
    if (!dirty && cacheSources) return cacheSources;
    const out = [], push = (label, group, mods, id) => { if (mods && mods.length) out.push({ label, group, mods, id }); };
    const T = D.tree || { nodes: {} };
    if (T.nodes[T.root]) push(T.nodes[T.root].name, 'Skill tree', T.nodes[T.root].mods || [], T.root);
    for (const id in save.tree) { const n = T.nodes[id]; if (n && n.type !== 'root' && !M.resting(id)) push(n.name, 'Skill tree', S.scale(n.mods || [], Math.min(save.tree[id], maxRank(n))), id); }
    for (const id in save.disc) { const d = data('disciplines')[id], l = save.disc[id].l; if (d && l) push(d.name, 'Disciplines', discMods(d, l), id); }
    for (const slot of MD.SLOTS) { const it = M.equipped(slot); if (it) push(I.fullName(it), 'Gear', I.mods(it), it.uid); }
    for (const s of I.setMods(worn())) push(s.label, 'Sets', s.mods, s.set);
    const v = data('vocations')[save.voc];
    if (v) { push(v.name, 'Vocation', v.mods || [], v.id); const l = (save.vocs[v.id] || { l: 0 }).l; if (l) push(v.name + ', level ' + l, 'Vocation', S.levels(v.perLevel || [], l), v.id); }
    for (const id in save.deeds) { const d = data('deeds')[id]; if (d) push(d.name, 'Deeds', d.mods, id); }
    const fam = []; let ranks = 0;
    for (const id in save.beasts) { const e = data('enemies')[id], r = beastRank(save.beasts[id]); if (e && r) { ranks += r; if (MD.STATS[FAMILY_STAT(e.family)]) fam.push([[FAMILY_STAT(e.family), 'inc', 4 * r]]); } }
    if (ranks) push('Bestiary', 'Bestiary', merge(fam.concat([[['marrowGain', 'inc', ranks]]])));
    for (const id in save.rites) { const s = data('sigils')[id], r = M.sigilRank(id); if (s && r) push(s.name, 'Burial rites', S.scale(s.mods || [], r), id); }
    if (save.totals.sigils > 0) push('Standing in the ground', 'Burials', cfg.standing(save.totals.sigils));
    return cacheSources = out;
  };
  M.stats = function () {
    if (dirty || !cacheStats) { cacheSources = M.sources(); cacheStats = S.compute(cacheSources.map(s => s.mods)); dirty = false; }
    return cacheStats;
  };
  M.invalidate = invalidate;

  /* ================= counters, disciplines, deeds ================= */
  let index = {}, slowDeeds = [], active = null;
  const entry = k => index[k] || (index[k] = { disc: [], deeds: [], voc: 0 });
  const VOC_XP = { kills: 1, floors: 2, eliteKills: 3, bossKills: 20 };
  function buildIndex() {
    index = Object.create(null); slowDeeds = [];
    for (const d of Object.values(data('disciplines'))) for (const k in d.on || {}) entry(k).disc.push({ id: d.id, xp: d.on[k] });
    for (const d of Object.values(data('deeds'))) { if (save.deeds[d.id]) continue; if (d.counter) entry(d.counter).deeds.push(d); else slowDeeds.push(d); }
    for (const k in index) index[k].deeds.sort((a, b) => a.goal - b.goal);
    for (const k in VOC_XP) entry(k).voc = VOC_XP[k];
  }
  M.reindex = buildIndex;                                // call if MD.DATA changes after load

  const liveStats = () => MD.run && !MD.run.ended && MD.run.S ? MD.run.S : cacheStats || M.stats();

  M.track = function (key, n) {
    if (n === undefined) n = 1; if (!(n > 0) || n === Infinity) return;
    const c = save.counters; c[key] = (c[key] || 0) + n;
    const e = index[key];
    if (e) {
      if (e.disc.length) { const g = n * liveStats().disciplineGain; for (const d of e.disc) addDisc(d.id, d.xp * g); }
      while (e.deeds.length && c[key] >= e.deeds[0].goal) doneDeed(e.deeds.shift());
      if (e.voc) addVoc(e.voc * n);
    }
    progressed = true; scheduleFlush();
  };

  function discMods(d, l) { const lists = [S.scale(d.mods || [], l)]; for (const m of d.marks || []) if (l >= m.lvl) lists.push(m.mods); return merge(lists); }
  function addDisc(id, xp) {
    const r = save.disc[id] || (save.disc[id] = { l: 0, x: 0 });
    if (r.l >= cfg.discCap || !(xp > 0)) return; r.x += xp;
    let need = cfg.discXp(r.l);
    while (r.x >= need && r.l < cfg.discCap) {
      r.x -= need; r.l++; need = cfg.discXp(r.l); invalidate();
      const mark = (data('disciplines')[id].marks || []).find(m => m.lvl === r.l);
      bus.emit('discipline', mark ? { id, level: r.l, mark } : { id, level: r.l });
    }
    if (r.l >= cfg.discCap) r.x = 0;
  }
  M.disc = function (id) { const r = save.disc[id] || { l: 0, x: 0 }, d = data('disciplines')[id]; return { level: r.l, xp: r.x, next: cfg.discXp(r.l), mods: d && r.l ? discMods(d, r.l) : [], capped: r.l >= cfg.discCap }; };
  M.discTotal = () => { let t = 0; for (const id in save.disc) if (data('disciplines')[id]) t += save.disc[id].l; return t; };

  function doneDeed(d) { if (save.deeds[d.id]) return; save.deeds[d.id] = 1; invalidate(); bus.emit('deed', { id: d.id }); }
  /* deeds and vocations that watch a stat rather than a counter; checked every flush and after purchases */
  function checkSlow(quiet) {
    for (const k in index) { const e = index[k]; while (e.deeds.length && (save.counters[k] || 0) >= e.deeds[0].goal) doneDeed(e.deeds.shift()); }
    if (slowDeeds.length) slowDeeds = slowDeeds.filter(d => { if (M.statValue(d.stat) >= d.goal) { doneDeed(d); return false; } return true; });
    for (const a of Object.values(data('abilities'))) if (a.learn && !save.taught[a.id] && learnt(a)) { save.taught[a.id] = 1; if (!quiet) { learned(a.id); changed('ability'); } }
    for (const v of Object.values(data('vocations'))) if (!save.vocs[v.id] && vocMet(v)) { save.vocs[v.id] = { l: 0, x: 0 }; if (!quiet) { bus.emit('unlock', { kind: 'vocation', id: v.id, name: v.name }); changed('vocation'); } }
  }
  M.checkDeeds = () => checkSlow();      // for what changes the save from outside, js/funeral.js
  M.statValue = function (stat) {
    const s = save, count = (o, f) => { let n = 0; for (const k in o) if (f(k, o[k])) n++; return n; };
    switch (stat) {
      case 'maxFloor': case 'maxFloorEver': case 'floor': return s.maxFloorEver;
      case 'bestRunKills': return s.best.runKills || 0;
      case 'bestRunMarrow': return s.best.runMarrow || 0;
      case 'bestRunGold': return s.best.runGold || 0;
      case 'bestRunTime': return s.best.time || 0;
      case 'bestRunLevel': case 'runLevel': return s.best.level || 0;
      case 'bestHit': return s.best.hit || 0;
      case 'bestEnhance': case 'enhance': case 'enhanceLevel': return s.best.enh || 0;
      case 'nodes': return M.nodesOwned();
      case 'nodeRanks': { let n = 0; for (const id in s.tree) n += s.tree[id]; return n; }
      case 'keystones': return count(s.tree, id => D.tree && D.tree.nodes[id] && D.tree.nodes[id].type === 'keystone');
      case 'disciplineLevels': return M.discTotal();
      case 'bestDiscipline': case 'maxDiscipline': { let b = 0; for (const id in s.disc) b = Math.max(b, s.disc[id].l); return b; }
      case 'disciplines': return count(s.disc, (k, d) => d.l > 0);
      case 'abilityLevels': { let n = 0; for (const id in s.abil) n += s.abil[id].l; return n; }
      case 'bestAbility': { let b = 0; for (const id in s.abil) b = Math.max(b, s.abil[id].l); return b; }
      case 'abilitiesKnown': case 'abilities': return M.abilitiesKnown().length;
      case 'vocationLevels': { let n = 0; for (const id in s.vocs) n += s.vocs[id].l; return n; }
      case 'bestVocation': case 'vocationLevel': { let b = 0; for (const id in s.vocs) b = Math.max(b, s.vocs[id].l); return b; }
      case 'vocations': return count(s.vocs, id => data('vocations')[id]);
      case 'beasts': case 'beastsKnown': case 'bestiary': return count(s.beasts, id => data('enemies')[id]);
      case 'beastRanks': case 'bestiaryRanks': { let n = 0; for (const id in s.beasts) if (data('enemies')[id]) n += beastRank(s.beasts[id]); return n; }
      case 'deeds': return count(s.deeds, id => data('deeds')[id]);
      case 'rites': case 'riteRanks': { let n = 0; for (const id in s.rites) n += M.sigilRank(id); return n; }
      case 'gearWorn': return worn().length;
      case 'mythicsWorn': return worn().filter(i => i.rarity === 4).length;
      case 'setPieces': return Math.max(0, ...I.setCounts(worn()).map(c => c.n));
      case 'power': return M.power();
      case 'finds': return MD.Finds ? MD.Finds.count().have : 0;
      case 'ways': return MD.Funeral ? MD.Funeral.lived() : 0;
    }
    if (typeof stat === 'string' && stat.startsWith('voc_')) return (own(s.vocs, stat.slice(4)) ? s.vocs[stat.slice(4)] : { l: 0 }).l;      // how far he got in one calling: voc_<id>
    for (const o of [s.totals, s.best, s, s.counters]) if (typeof o[stat] === 'number') return o[stat];
    return MD.STATS[stat] ? M.stats()[stat] : 0;
  };
  M.deed = function (id) { const d = data('deeds')[id]; if (!d) return { done: false, progress: 0, goal: 1 }; const done = !!save.deeds[id]; return { done, goal: d.goal, progress: done ? d.goal : d.counter ? save.counters[d.counter] || 0 : M.statValue(d.stat) }; };

  /* ================= skill tree ================= */
  let near = null, nearOf = null;
  const maxRank = n => n.type === 'root' ? 1 : n.max > 0 ? n.max : n.type === 'endless' ? 9999 : 1;
  function neighbours() {                                // links may be listed on one side only
    if (near && nearOf === D.tree) return near; nearOf = D.tree; near = {};
    const T = D.tree ? D.tree.nodes : {}, link = (a, b) => (near[a] = near[a] || new Set()).add(b);
    for (const id in T) for (const l of T[id].links || []) if (T[l]) { link(id, l); link(l, id); }
    return near;
  }
  const nodeOf = id => D.tree && D.tree.nodes[id];
  M.nodeRank = id => { const n = nodeOf(id); return !n ? 0 : n.type === 'root' ? 1 : Math.min(save.tree[id] || 0, maxRank(n)); };
  M.costFactor = region => (MD.Funeral ? MD.Funeral.costOf(region) : 1);
  /* the only place where a node gets its price. th: what thrift leaves of it */
  const price = (n, rank, th) => Math.max(1, Math.round(n.cost * Math.pow(n.growth || 1, rank) * th * M.costFactor(n.region))), thrift = () => 1 - M.stats().thrift / 100;
  M.nodeCost = function (id) {
    const n = nodeOf(id); if (!n) return Infinity; const r = M.nodeRank(id); if (r >= maxRank(n)) return Infinity;
    return price(n, r, thrift());
  };
  M.nodeOpen = id => { const l = neighbours()[id]; if (l) for (const o of l) if (M.nodeRank(o) > 0) return true; return false; };
  /* the tree is bought from between descents and never during one. shut: all that is missing is the way up */
  M.treeShut = () => { const r = M.live(); return !!r && !r.ended; };
  M.canBuy = function (id) {
    const n = nodeOf(id); if (!n) return { ok: false, why: 'No such skill.', cost: Infinity };
    const cost = M.nodeCost(id);
    if (M.nodeRank(id) >= maxRank(n)) return { ok: false, why: 'Maximum rank.', cost };
    if (!M.nodeRank(id) && !M.nodeOpen(id)) return { ok: false, why: 'Buy a skill next to it first.', cost };
    if (save.marrow < cost) return { ok: false, why: 'Needs ' + MD.fmt(Math.ceil(cost - save.marrow)) + ' more marrow.', cost };
    if (M.treeShut()) return { ok: false, shut: true, why: 'Only between runs', cost };
    return { ok: true, why: '', cost };
  };
  /* buys up to n ranks, returns how many it managed */
  M.buyNode = function (id, n) {
    n = n === 'max' ? Infinity : n == null ? 1 : n; let got = 0; const def = nodeOf(id);
    const knew = def && def.unlock ? new Set(M.abilitiesKnown()) : null, slots = M.slots(), thrifty = def && (def.mods || []).some(m => m[0] === 'thrift' || m[0] === 'luck');
    while (got < n) {
      const c = M.canBuy(id); if (!c.ok) break;
      save.marrow = Math.max(0, save.marrow - c.cost); save.spent += c.cost; save.tree[id] = (save.tree[id] || 0) + 1; got++;
      if (thrifty) invalidate();
    }
    if (!got) return 0;
    if (def.type === 'keystone') save.plan.keys[id] = 1; delete save.plan.skip[id];      // bought by hand: from now on M.buyAll may as well
    invalidate(); grew();
    if (knew && !knew.has(def.unlock)) learned(def.unlock);
    if (M.slots() > slots) fillLoadout();
    checkSlow(); changed('tree', { id }); M.persist(); return got;
  };
  function grew() { const ranks = ranksIn(save.tree); if (ranks > save.grown) { M.track('nodesBought', ranks - save.grown); save.grown = ranks; } }   // regrowing after a refund teaches nothing
  /* what M.buyAll may buy. Keystones only if they were once bought by hand, since some of them take something away */
  M.planned = id => { const n = nodeOf(id); return !n ? false : n.type === 'keystone' ? !!save.plan.keys[id] : !save.plan.skip[id]; };
  M.setPlanned = function (id, on) {
    const n = nodeOf(id); if (!n || n.type === 'root') return false; const key = n.type === 'keystone', l = key ? save.plan.keys : save.plan.skip;
    if (!!on === key) l[id] = 1; else delete l[id]; changed('plan', { id }); M.persist(); return true;
  };
  /* A keystone can be laid to rest and taken up again, free and whenever he likes. It stays his: for the nodes beside it, for every price and for the plan.
     A descent keeps what it began with. Burials, refunds and buying leave the switch as it is */
  const flagOf = n => { const m = n && n.type === 'keystone' && (n.mods || []).find(q => MD.STATS[q[0]] && MD.STATS[q[0]].unit === 'flag'); return m ? m[0] : null; };
  M.resting = id => own(save.rest, id) && !!save.rest[id];
  M.setResting = function (id, on) {
    const n = nodeOf(id); on = !!on; if (!n || n.type !== 'keystone' || on && !(M.nodeRank(id) > 0)) return false; if (M.resting(id) === on) return true;
    if (!isObj(save.rest)) save.rest = {}; if (on) save.rest[id] = 1; else delete save.rest[id];
    invalidate(); changed('tree', { id, rest: on }); M.persist(); return true;
  };
  /* was it switched since the descent that is under way began? */
  M.restWaits = id => { const run = M.live(), r = run && !run.ended && runs.get(run), was = r && r.mark && r.mark.rest; return !!was && !!was[id] !== M.resting(id); };
  /* the keystone rules in force that this one works against, as stat keys. Empty while it rests */
  M.clashes = function (id) {
    const k = flagOf(nodeOf(id)), pairs = D.tree && D.tree.clash; if (!k || !pairs || !(M.nodeRank(id) > 0) || M.resting(id)) return []; const st = M.stats();
    return st[k] > 0 ? pairs.filter(p => p.includes(k)).map(p => p[p[0] === k ? 1 : 0]).filter(q => st[q] > 0) : [];
  };
  /* the first few nodes are bought on a quieter tree. From eight on it is whole, for good. More than 70 ranks cannot have been bought with fewer */
  M.treeKnown = function () {
    if (save.seenTips.treeKnown) return true; if (M.nodesOwned() < 8 && !save.burials && !((save.counters.nodesBought || 0) > 70)) return false;
    save.seenTips.treeKnown = 1; M.persist(); return true;
  };
  /* the cheapest rank within reach, again and again, until nothing can be paid. The same as buying them one by one, but told once.
     { all: true } takes no notice of the plan */
  M.buyAll = function (o) {
    if (M.treeShut()) return { ranks: 0, nodes: 0, spent: 0, shut: true };
    const T = D.tree ? D.tree.nodes : {}, knew = new Set(M.abilitiesKnown()), slots = M.slots(), got = {}, by = {};
    let th = thrift(), ranks = 0, spent = 0, all = ranksIn(save.tree); const next = x => (x.r >= maxRank(x.n) ? Infinity : price(x.n, x.r, th));
    const list = Object.keys(T).filter(id => T[id].type !== 'root' && (o && o.all || M.planned(id))).map(id => (by[id] = { id, n: T[id], r: M.nodeRank(id), open: M.nodeRank(id) > 0 || M.nodeOpen(id), c: 0 })); for (const x of list) x.c = next(x);
    for (;;) {
      let b = null, c = Infinity; for (const x of list) if (x.c < c && x.open) { b = x; c = x.c; }
      if (!b || !(c <= save.marrow)) break;
      save.marrow = Math.max(0, save.marrow - c); save.spent += c; spent += c; save.tree[b.id] = ++b.r; ranks++; got[b.id] = 1; b.c = next(b);
      if (b.r === 1) for (const l of neighbours()[b.id] || []) if (by[l]) by[l].open = true;
      if (++all > save.grown) { save.grown = all; M.track('nodesBought', 1); }      // one at a time: gardening teaches thrift
      if (dirty || (b.n.mods || []).some(m => m[0] === 'thrift' || m[0] === 'luck')) { invalidate(); const q = thrift(); if (q !== th) { th = q; for (const x of list) x.c = next(x); } }
    }
    const nodes = Object.keys(got).length; if (!ranks) return { ranks, nodes, spent };
    invalidate();
    const fresh = Object.keys(got).map(id => T[id].unlock).filter(u => u && !knew.has(u)); if (fresh.length || M.slots() > slots) fillLoadout(); for (const u of fresh) seat(u);
    checkSlow(); changed('tree'); M.persist(); return { ranks, nodes, spent };
  };
  /* everything back, down to the last scrape. Returns the marrow refunded. */
  M.refundTree = function () {
    if (M.treeShut()) return 0;
    M.treeKnown(); const back = save.spent; save.marrow += back; save.spent = 0; save.tree = {};
    invalidate(); tidyLoadout(); changed('tree'); M.persist(); return back;
  };
  M.nodesOwned = () => { let n = 0; for (const id in save.tree) if (nodeOf(id) && save.tree[id] > 0) n++; return n; };
  M.buyable = function () {
    const T = D.tree ? D.tree.nodes : {}, out = [], th = thrift();
    for (const id in T) {
      const n = T[id], r = M.nodeRank(id); if (n.type === 'root' || r >= maxRank(n)) continue;
      const cost = price(n, r, th); if (cost > save.marrow || !r && !M.nodeOpen(id)) continue;
      out.push([id, cost]);
    }
    return out.sort((a, b) => a[1] - b[1]).map(x => x[0]);
  };

  /* ================= gear ================= */
  const find = uid => save.items.find(i => i.uid === uid) || null;
  const slotOfUid = uid => MD.SLOTS.find(s => save.equip[s] === uid) || null;
  const worn = () => MD.SLOTS.map(s => M.equipped(s)).filter(Boolean);
  M.item = find;
  M.equipped = slot => save.equip[slot] ? find(save.equip[slot]) : null;
  M.isEquipped = uid => !!slotOfUid(uid);
  M.inventoryCount = () => save.items.length - worn().length;  // worn gear does not take up room in the sack
  const gearChanged = () => { invalidate(); checkSlow(); changed('gear'); M.persist(); };

  M.equip = function (uid, slot) {
    const it = find(uid); if (!it) return false;
    const can = I.equipSlots(it); if (slot && !can.includes(slot)) slot = null;
    if (!slot) slot = can.length > 1 ? M.compare(it).slot : can[0];
    const from = slotOfUid(uid), other = save.equip[slot]; if (from === slot) return true;
    if (from) { if (other) save.equip[from] = other; else delete save.equip[from]; }
    save.equip[slot] = uid; it.fresh = false; afterSlots(gearChanged); return true;
  };
  M.unequip = function (slot) { if (!save.equip[slot]) return false; delete save.equip[slot]; gearChanged(); return true; };
  function afterSlots(fn) { const before = Math.floor(M.stats().abilitySlots); fn(); if (M.slots() > before) fillLoadout(); }

  M.afterSlots = afterSlots;                              // js/exhume.js: a second job may bring a slot as well

  function drop(it) { const i = save.items.indexOf(it); if (i >= 0) save.items.splice(i, 1); }
  function grind(it) {
    if (it.gift) { save.tools[it.type] = Math.max(save.tools[it.type] || 0, it.enh); drop(it); return { dust: 0, gold: 0 }; }   // it can be borrowed again, so it is not scrap
    const v = I.value(it), S2 = M.stats(), dust = Math.round(v.dust * S2.dustGain); drop(it);
    save.dust += dust; save.gold += v.gold; save.totals.dust += dust; save.totals.gold += v.gold; M.track('itemsSalvaged', 1); return { dust, gold: v.gold };
  }
  /* locked and worn items are refused. Returns {dust,gold} or null */
  M.salvage = function (uid) { const it = find(uid); if (!it || it.locked || slotOfUid(uid)) return null; const r = grind(it); changed('gear'); M.persist(); return r; };
  M.salvageWhere = function (fn) {
    const out = { n: 0, dust: 0, gold: 0 };
    for (const it of save.items.slice()) if (!it.locked && !slotOfUid(it.uid) && fn(it)) { const r = grind(it); out.n++; out.dust += r.dust; out.gold += r.gold; }
    if (out.n) { changed('gear'); M.persist(); } return out;
  };
  M.enhanceCost = item => { const it = typeof item === 'string' ? find(item) : item; return it ? Math.max(1, Math.ceil(I.enhanceCost(it) * (1 - M.stats().enhanceThrift / 100))) : Infinity; };
  M.enhance = function (uid) {
    const it = find(uid); if (!it) return false; const c = M.enhanceCost(it); if (!(save.gold >= c)) return false;
    save.gold -= c; it.enh++; save.best.enh = Math.max(save.best.enh || 0, it.enh); invalidate(); M.track('itemsEnhanced', 1); gearChanged(); return true;
  };
  /* the cheapest step on anything worn, again and again, until the gold is gone. Told once */
  M.enhanceWorn = function () {
    const on = worn(), cost = new Map(), price1 = () => { for (const it of on) cost.set(it, M.enhanceCost(it)); }; let steps = 0, gold = 0; price1();
    for (;;) {
      let b = null, c = Infinity; for (const it of on) if (cost.get(it) < c) { b = it; c = cost.get(it); }
      if (!b || !(save.gold >= c)) break;
      save.gold -= c; gold += c; b.enh++; steps++; save.best.enh = Math.max(save.best.enh || 0, b.enh);
      if (I.mods(b).some(m => m[0] === 'enhanceThrift' || m[0] === 'luck')) { invalidate(); price1(); } else cost.set(b, M.enhanceCost(b));
    }
    if (steps) { invalidate(); M.track('itemsEnhanced', steps); gearChanged(); } return { steps, gold, dust: 0 };
  };
  M.reforgeCost = item => { const it = typeof item === 'string' ? find(item) : item; return it ? I.reforgeCost(it) : Infinity; };
  M.reforge = function (uid) {
    const it = find(uid); if (!it) return false; const c = I.reforgeCost(it); if (!(save.dust >= c)) return false;
    save.dust -= c; I.reforge(it, rng); gearChanged(); return true;
  };
  /* The smith goes on by himself, on something worn, until what comes out is better than it is now or `purse` dust is gone (js/ui/smith.js presses for him).
     M.series(uid, purse) -> { uid, slot, purse, spent, tries, max, better, over: '' | 'better' | 'dust' | 'tired' | 'gone' } or null; M.goOn(s, n) does up to n more.
     Better: what the arrow in the sack means, for the whole outfit, with neither side paying dearly for the other. What he wears is not touched: the best answer so far lies in item.offer, and goes into the save with the dust it cost */
  M.TRIES = 1000;
  M.series = function (uid, purse) {
    const it = find(uid), slot = slotOfUid(uid); if (!it || !slot || !it.rarity) return null; const left = Math.min(num(purse), save.dust); let max = 0, sum = 0;
    for (const x = { rarity: it.rarity, ilvl: it.ilvl, rf: it.rf || 0 }; max < M.TRIES && (sum += I.reforgeCost(x)) <= left; x.rf++) max++;
    return max ? { uid, slot, purse: left, spent: 0, tries: 0, max, worth: -Infinity, better: false, over: '' } : null;
  };
  M.goOn = function (s, n) {
    const it = find(s.uid); if (s.over) return s; if (!it || slotOfUid(s.uid) !== s.slot) { s.over = 'gone'; return s; } const now = weigh(outfit()), had = s.tries;
    for (; n > 0 && !s.over; n--) {
      const c = I.reforgeCost(it), kept = it.offer; if (s.tries >= M.TRIES) { s.over = 'tired'; break; } if (!(save.dust >= c && s.spent + c <= s.purse)) { s.over = 'dust'; break; }
      save.dust -= c; s.spent += c; s.tries++; I.reforge(it, rng);
      const r = look(I.offered(it), s.slot, now), lo = Math.min(r.dmg, r.tough); if (r.better && r.worth > MARGIN && !(lo < -COST && Math.max(r.dmg, r.tough) < -2 * lo)) { s.better = true; s.over = 'better'; }
      if (s.better || r.worth > s.worth) s.worth = r.worth; else it.offer = kept;
    }
    if (!s.over && s.tries >= s.max) s.over = s.max >= M.TRIES ? 'tired' : 'dust'; if (s.tries > had) gearChanged(); return s;
  };
  /* what the smith holds out (item.offer): taken, or left with him */
  M.answerOffer = function (uid, take) { const it = find(uid); if (!it || !I.answer(it, take)) return false; gearChanged(); return true; };
  M.toggleLock = function (uid) { const it = find(uid); if (!it) return false; it.locked = !it.locked; changed('gear'); M.persist(); return it.locked; };
  M.markSeen = function (uid) { let n = 0; for (const it of save.items) if (it.fresh && (!uid || it.uid === uid)) { it.fresh = false; n++; } if (n) changed('gear'); };

  /* a full sack grinds its least useful loose items, which may be the newcomers: first what has no arrow, then what has one, relics last in either heap,
     and one of a kind after everything else. Within each by the measure of the arrow, improved as far as what is worn. Returns what was ground. */
  function trim(tally, only) {                            // only: nothing but these may go
    const over = M.inventoryCount() - cfg.inventoryCap; if (over <= 0) return [];
    const loose = save.items.filter(x => !x.locked && !slotOfUid(x.uid) && (!only || only.includes(x))).map(x => { const c = M.compareAt(x); return { x, heap: x.rarity > 3 ? 4 : (c.better ? 2 : 0) + (x.rarity > 2 ? 1 : 0), worth: c.worth }; }).sort((p, q) => p.heap - q.heap || p.worth - q.worth).slice(0, over);
    for (const { x } of loose) count(tally, x, grind(x));
    return loose.map(l => l.x);
  }
  function count(tally, it, got) { if (!tally) return; tally.n++; tally.dust += got.dust; tally.gold += got.gold; if (tally.by) tally.by[it.rarity]++; }
  /* what was ground after a descent, for the tombstone: '9 plain, 3 fine' */
  M.groundText = function (sum) {
    const g = sum && sum.salvaged || {}, l = (Array.isArray(g.by) ? g.by : []).map((n, i) => (n ? n + ' ' + MD.RARITIES[i].name.toLowerCase() : '')).filter(Boolean);
    return l.length ? l.join(', ') : String(g.n || 0);
  };
  const stow = it => { if (!it || !it.uid || find(it.uid)) return false; save.items.push(it); save.totals.items++; return true; };
  /* returns {item, kept, salvaged:[items]} */
  M.addItem = function (it) { stow(it); if (MD.Finds && it && MD.Finds.note(it, Math.min(num(it.ilvl, 1), Math.max(1, save.maxFloorEver)))) checkSlow(); const gone = trim(); changed('gear'); M.persist(); return { item: it, kept: !gone.includes(it), salvaged: gone }; };

  /* ================= one measure for gear =================
     The arrow in the sack, 'Wear the best', 'Wear better finds at once' and the choice of what a full sack grinds all ask look().
     A whole outfit is worth 100 x ln(damage) + 100 x ln(toughness): one percent more of either is worth one percent of the other. Deep down, where one ordinary blow
     takes his life several times over, more toughness hardly helps, and its percent counts for less and less, down to a quarter (stand). What the estimate cannot see
     (marrow, finds, practice, the rules of keystones) counts beside it in the points of I.scoreMods, where 10 is about a tenth more of him.
     Because the worth belongs to the outfit and every swap has to raise it by MARGIN, two pieces can never take turns.
     A piece is better if damage and toughness together do not fall by it and the outfit is worth more than before. He still leaves it alone, and says so (held), when
     what is worn there is locked, it is another kind of weapon and not KIND points better, one of the two falls by more than COST points and the other does not
     rise by twice as much, or what the estimate cannot see would lose more than is gained. */
  const MARGIN = 1, KIND = 20, COST = 5;
  const SEEN = M.SEEN = new Set(('might finesse vigor wit resolve weaponDamage flatFire flatFrost flatStorm flatShadow allDamage attackDamage physDamage fireDamage frostDamage stormDamage shadowDamage venomDamage attackSpeed critChance critMulti ' +
    'penetration doubleStrike cleave executeAt bossDamage comboDamage killRage bleedChance bleedPower burnChance burnPower poisonChance poisonPower shockChance shockPower maxHp armour dodge block blockPower ward resFire resFrost resStorm resVenom ' +
    'resShadow resAll damageTaken lastStand hpRegen regenPct lifesteal lifeOnHit killHealPct healPower revives spellPower spellDamage cooldownRate abilitySlots spellEcho minionCount minionDamage minionSpeed ' +
    'ks_perfectEdge ks_colossus ks_legion ks_spellblade ks_berserk ks_thunderhead ks_loneWolf ks_unmoving ' +
    'hd_ringofnine hd_lastword hd_redtide hd_bucket hd_returned hd_noanswer hd_onegoodshot hd_tightpurse hd_paperweight hd_longgoodbye hd_patienthands hd_donotshake hd_oneofeach hd_belfryrope hd_stoppedwatch').split(' '));      // what estimate() reads, kept in step by tools/wear-test.js, but for chill and stun chance: it knows those only with One of each. The ninth eye is in the critical damage already. Everything else is judged by I.scoreMods
  const gearless = () => M.sources().filter(s => s.group !== 'Gear' && s.group !== 'Sets').map(s => s.mods);
  let bareOf = null, bare = null;
  function naked() { M.stats(); if (bareOf !== cacheSources) { const mods = merge(gearless()), st = S.compute([mods]); bareOf = cacheSources; bare = { mods, S: st, keep: estimate(st).keep }; } return bare; }      // him without gear, once for each state of the save
  const unseen = lists => { const out = []; for (const l of lists) for (const m of l) if (!SEEN.has(m[0])) out.push(m); return out; };
  /* toughness in points. x: how many ordinary blows of his deepest floor he stands, as a logarithm (what he dodges, blocks and heals without gear does not count as standing one). One percent is worth a whole percent
     while a blow takes at most WHOLE lives, a quarter from LOST lives on, and evenly less in between. This is the sum of that weight over x, so it depends on the outfit alone and rises with every bit of toughness */
  const WHOLE = -Math.log(4), LOST = -Math.log(30), LEAST = 0.25;
  const stand = (life, keep) => { const x = Math.log(Math.max(1e-300, life) / cfg.enemyDmg(Math.max(1, save.maxFloorThisLife)) / keep), d = MD.clamp(WHOLE - x, 0, WHOLE - LOST); return 100 * (x + (1 - LEAST) * (d * d / (2 * (WHOLE - LOST)) + Math.max(0, LOST - x))); };
  /* known: the mods of the pieces, so that a long search asks for them once */
  function weigh(outfit, known) {
    const b = naked(), of = it => { if (!known) return I.mods(it); let m = known.get(it); if (!m) known.set(it, m = I.mods(it)); return m; }, lists = outfit.map(of).concat(I.setMods(outfit).map(s => s.mods));
    const e = estimate(S.compute([b.mods, ...lists])), rest = unseen(lists); return { dps: e.dps, life: e.life, t: stand(e.life / e.free, b.keep) + 100 * Math.log(e.free), rest, u: rest.length ? I.scoreMods(rest, b.S) : 0 };
  }
  const points = (a, b) => 100 * Math.log(Math.max(1e-9, a) / Math.max(1e-9, b));
  const outfit = (slot, it) => { const l = []; for (const s of MD.SLOTS) { const w = s === slot ? it : it && save.equip[s] === it.uid ? null : M.equipped(s); if (w) l.push(w); } return l; };
  /* the piece in that slot against what is worn there. now: the outfit as it is, weighed */
  function look(it, slot, now, known) {
    const cur = M.equipped(slot), then = weigh(outfit(slot, it), known), dmg = points(then.dps, now.dps), tough = then.t - now.t, seen = dmg + tough, worth = seen + then.u - now.u, least = cur ? MARGIN : -1e-9;
    const door = MD.Endgame && MD.Endgame.formal() ? (MD.Endgame.fine(it) ? 1 : 0) - (cur && MD.Endgame.fine(cur) ? 1 : 0) : 0, better = door > 0 || seen >= -0.05 && Math.max(seen, worth) > least;      // dressing for the last door: grade first
    const held = !better ? null : cur && cur.locked ? 'lock' : door ? (door < 0 ? 'door' : null) : cur && slot === 'weapon' && it.type !== cur.type && !cur.gift && worth <= KIND ? 'kind' :
      Math.min(dmg, tough) < -COST && Math.max(dmg, tough) < -2 * Math.min(dmg, tough) ? 'trade' : worth <= least ? 'rest' : null;
    return { slot, then, dmg, tough, worth, better, held, door: door > 0 };
  }
  /* the same for whichever slot suits it best */
  function lookAll(it, now, known) {
    const can = I.equipSlots(it), free = can.find(s => !M.equipped(s)); let b = null;
    for (const s of free ? [free] : can) { const r = look(it, s, now, known), rank = r.better ? (r.held ? 1 : 2) : 0; if (!b || rank > b.rank || rank === b.rank && r.worth > b.worth) { b = r; b.rank = rank; } }
    return b;
  }
  const BRIEF = { lock: 'slot is locked', kind: 'not your weapon', door: 'wrong for the last door', trade: 'loses too much', rest: 'loses too much' };
  /* why he leaves it, in one line */
  function whyHeld(it, r, now) {
    const w = M.equipped(r.slot); if (r.held === 'lock') return 'The item you wear there is locked.';
    if (r.held === 'kind') return 'Different weapon type. It must be ' + KIND + '% better.';
    if (r.held === 'door') return 'Your current item counts for the last door. This one does not.';
    if (r.held === 'trade') return 'You would lose ' + Math.round(100 * (1 - (r.dmg < r.tough ? r.then.dps / now.dps : r.then.life / now.life))) + '% of your ' + (r.dmg < r.tough ? 'damage' : 'toughness') + '.';
    const S0 = naked().S, worthOf = (l, k) => I.scoreMods(l.filter(m => m[0] === k), S0), lost = [...new Set(now.rest.map(m => m[0]))].map(k => [k, worthOf(now.rest, k) - worthOf(r.then.rest, k)]).sort((a, b) => b[1] - a[1])[0];
    const setU = l => I.scoreMods(unseen(I.setMods(l).map(s => s.mods)), S0); if (w && w.set && setU(outfit()) - setU(outfit(r.slot, it)) > (now.u - r.then.u) / 2) return 'It would break a set: ' + I.sets[w.set].name + '.';
    const d = lost && MD.STATS[lost[0]]; return !d ? 'You would lose more than you gain.' : d.unit === 'flag' ? 'You would lose ' + d.name + '.' : 'You would lose ' + d.name.charAt(0).toLowerCase() + d.name.slice(1) + '.';
  }

  /* puts on every better piece, the best one first for each slot, until nothing in the sack is better except what he leaves alone. Returns the items put on */
  M.autoEquip = function () {
    const on = [], known = new Map(); let now = weigh(outfit(), known);
    for (let pass = 0, moved = true; moved && pass < 24; pass++) {
      moved = false;
      for (const slot of MD.SLOTS) {
        if ((M.equipped(slot) || {}).locked) continue; let best = null;
        for (const it of save.items) {
          if (!I.equipSlots(it).includes(slot) || slotOfUid(it.uid)) continue;
          const r = look(it, slot, now, known); if (!r.better || r.held) continue;
          r.it = it; r.fine = MD.Endgame && MD.Endgame.formal() && MD.Endgame.fine(it) ? 1 : 0; if (!best || r.fine > best.fine || r.fine === best.fine && r.worth > best.worth) best = r;
        }
        if (best) { save.equip[slot] = best.it.uid; now = best.then; on.push(best.it); moved = true; }
      }
    }
    if (on.length) afterSlots(gearChanged);
    return on.filter(i => slotOfUid(i.uid));
  };
  /* what is better and stays in the sack all the same, the best first: [{ item, why, brief, text }] */
  M.leftAlone = () => { const now = weigh(outfit()); return save.items.filter(i => !slotOfUid(i.uid)).map(i => [i, lookAll(i, now)]).filter(([, r]) => r.held).sort((a, b) => b[1].worth - a[1].worth).map(([i, r]) => ({ item: i, why: r.held, brief: BRIEF[r.held], text: whyHeld(i, r, now) })); };

  /* ================= estimates ================= */
  /* what the enemies around a floor deal, in shares by type in the order of MD.DAMAGE_TYPES: every ordinary one who can be met from five floors above it to five below,
     by how often he comes and how hard and fast he hits. Worked out once for each floor */
  const RES = [null, 'resFire', 'resFrost', 'resStorm', 'resVenom', 'resShadow'], mixes = new Map();
  function blowsAt(floor) {
    const f = Math.max(1, Math.floor(floor) || 1); let w = mixes.get(f); if (w) return w; w = [0, 0, 0, 0, 0, 0];
    for (let g = Math.max(1, f - 5); g <= f + 5; g++) {
      const band = Math.floor((g - 1) / cfg.biomeFloors), deep = g > 100 && MD.Endgame ? MD.Endgame.deepOf(band) : [], on = deep.length ? deep : MD.biomesOf ? MD.biomesOf(band % 8) : [band % 8];
      for (const b of on) {
        const l = Object.values(data('enemies')).filter(e => e.biome === b && !e.boss), n = e => (e.weight || 1) * (e.pack ? (e.pack[0] + e.pack[1]) / 2 : 1); let all = 0; for (const e of l) all += n(e);
        for (const e of l) w[Math.max(0, MD.DAMAGE_TYPES.indexOf(e.type))] += n(e) / all / on.length * (e.dmg || 1) * (e.speed || 0.6);
      }
    }
    const sum = w.reduce((a, x) => a + x, 0); w = sum > 0 ? w.map(x => x / sum) : [1, 0, 0, 0, 0, 0]; mixes.set(f, w); return w;
  }
  M.blowsAt = blowsAt;
  /* what the rule of a named thing adds to everything he deals, by staged fights at floors 73 to 107. Rules with a figure of their own (a crowd of dead, a digit of gold, life on the blade) are counted by it */
  const AILED = ['bleed', 'burn', 'poison', 'chill', 'shock', 'stun'];
  function named(s) {
    let k = 1; if (s.hd_returned) k *= 1.35; if (s.hd_onegoodshot) k *= 0.85; if (s.hd_patienthands) k *= 1.4; if (s.hd_donotshake) k *= 1.25;
    let n = 0; for (const a of AILED) n += s[a + 'Chance'] / 100; if (s.hd_oneofeach) k *= 1 + 0.08 * n;
    if (s.hd_tightpurse) { const d = Math.floor(Math.log10(Math.max(1, save.gold || 0)) + 1e-9) + 1; k *= (1 + S.miser(s) * d) / (1 + 0.03 * d); }      // the plain rule is among the points of I.scoreMods
    return k;
  }
  /* kit: the abilities to count instead of the ones he brings. more: damage a second from elsewhere, before what lifts everything (js/sums.js) */
  function estimate(s, kit, more) {
    const crit = s.ks_perfectEdge ? 1 + s.critChance * 0.015 : 1 + s.critChance / 100 * (s.critMulti / 100 - 1);
    const flats = s.flatFire * s.fireDamage + s.flatFrost * s.frostDamage + s.flatStorm * s.stormDamage + s.flatShadow * s.shadowDamage;
    const wd = S.blade(s), ends = s.hd_lastword ? 1.75 : 1 + s.executeAt / 100;
    let hit = (wd * s.physDamage + flats) * s.attackDamage * crit * (s.ks_legion ? 0.6 : 1);
    if (s.ks_spellblade) hit *= 1 + s._incSpell / 200; if (s.ks_berserk) hit *= S.rage(s); if (s.ks_thunderhead) hit *= 1.25; if (s.hd_longgoodbye) hit *= 1.4; if (s.hd_stoppedwatch) hit *= 1.4;
    let dps = hit * s.attackSpeed * (1 + s.doubleStrike / 100) * (1 + s.cleave / 250) * (1 + s.comboDamage * 0.04) * (1 + s.killRage * 0.03) * ends * (1 + s.penetration / 300);
    dps *= 1 + s.bleedChance / 100 * 0.6 * s.bleedPower + s.burnChance / 100 * 0.5 * s.burnPower + s.poisonChance / 100 * 0.4 * s.poisonPower + s.shockChance / 100 * 0.15 * s.shockPower;
    if (more) dps += more;
    const calls = []; for (const id of kit || (MD.Late && MD.Late.now().some(r => r.id === 'song') ? [MD.Late.song(), MD.Late.song()] : activeLoadout(s))) {
      const a = M.abilityDef(id); if (a && a.kind === 'summon') calls.push(a); if (!a || !a.power || a.kind === 'heal') continue;
      dps += (a.base === 'spell' ? s.spellPower * s.spellDamage : wd * Math.max(s.attackDamage, s.spellDamage)) * a.power * (a.hits || 1) * (s[a.dtype + 'Damage'] || 1) * crit * (1 + M.abilityLevel(id).level * cfg.abilityPerLevel / 100) * (1 + s.spellEcho / 100) / Math.max(1, (a.cd || 6) / s.cooldownRate);
    }
    const raised = S.raised(s, calls); dps *= s.allDamage * (s.ks_loneWolf ? 1 + S.wolf(s) * S.dead(s, raised) : 1) * (0.8 + 0.2 * s.bossDamage);
    /* his dead, by the sum the fight uses (js/stats.js), with what lifts theirs as well as his own: rage, Berserk, shock, executions. Nothing of his blows else, and no Legion's price */
    const dead = S.deadDps(s, raised) * (0.8 + 0.2 * s.bossDamage) * (s.ks_berserk ? S.rage(s) : 1) * (1 + s.killRage * 0.03) * ends * (1 + s.shockChance / 100 * 0.15 * s.shockPower); dps += dead;
    const all = named(s); dps *= all;
    const K = cfg.armourK(Math.max(1, save.maxFloorThisLife)), arm = Math.min(cfg.armourCap, s.armour / (s.armour + K));
    const dodge = s.ks_unmoving ? 0 : s.dodge / 100, block = Math.min(cfg.blockCap, s.block + (s.ks_unmoving ? s.dodge : 0)) / 100;
    const mix = blowsAt(save.maxFloorThisLife); let cut = mix[0] * (1 - arm); for (let i = 1; i < 6; i++) cut += mix[i] * (1 - Math.min(cfg.resCap, s[RES[i]] + s.resAll) / 100);      // what is left of an average blow, as mitigate() in js/sim.js has it
    const heal = 1 + Math.min(1.5, (s.hpRegen + s.maxHp * s.regenPct / 100 + s.lifeOnHit * s.attackSpeed) * s.healPower * 8 / s.maxHp + s.lifesteal * 0.03 + s.killHealPct * 0.02);
    const free = (s.hd_bucket ? 1.35 : 1) * (s.hd_belfryrope ? 1.35 : 1), keep = free * heal * (1 + s.revives * 0.4) * (1 + s.lastStand / 300) / Math.max(1e-6, (1 - dodge) * (1 - block * s.blockPower / 100)), life = (s.maxHp + s.ward) / Math.max(1e-6, cut * s.damageTaken) * keep;
    return { dps, life, dead: dead * all, keep, free };      // keep: how much longer he lasts because he dodges, blocks and heals
  }
  M.estimate = (s, kit, more) => estimate(s || M.stats(), kit, more);
  M.kit = () => activeLoadout(M.stats());                  // the ids that would go down with him now, the one that needs no slot first
  M.power = () => { const e = estimate(M.stats()); return Math.round(Math.sqrt(e.dps * e.life) * 10) / 10; };
  /* what wearing the item would do. dps and life are percent changes against the gear worn now, sums: { dps: [before, after], life: [before, after] } the same as totals, worth the points of the measure above, better: it has an arrow,
     held: he would not put it on by himself all the same, { why, text } */
  const sums = (a, b) => ({ dps: [a.dps, b.dps], life: [a.life, b.life] });
  M.compare = function (item) {
    const it = typeof item === 'string' ? find(item) : item; if (!it) return { slot: null, dps: 0, life: 0, worth: 0, better: false, held: null };
    const now = weigh(outfit()), at = slotOfUid(it.uid), pc = (a, b) => (b > 0 ? (a / b - 1) * 100 : 0);
    if (at) { const off = weigh(outfit(at, null)); return { slot: at, dps: pc(now.dps, off.dps), life: pc(now.life, off.life), sums: sums(off, now), worth: points(now.dps, off.dps) + now.t - off.t + now.u - off.u, better: false, held: null }; }      // for something already worn, say what it is contributing
    const r = lookAll(it, now); return { slot: r.slot, dps: pc(r.then.dps, now.dps), life: pc(r.then.life, now.life), sums: sums(now, r.then), worth: r.worth, better: r.better, held: r.held ? { why: r.held, text: whyHeld(it, r, now) } : null, ...(r.door ? { door: true } : {}) };
  };
  /* the item as it is and as the smith offers it, both by the measure of compare() and in the same slot: { slot, was: { dps, life, sums }, now: { dps, life, sums } }, as in compare().
     Worn: against nothing in that slot. In the sack: against what is worn there */
  M.compareOffer = function (item) {
    const it = typeof item === 'string' ? find(item) : item, next = I.offered(it); if (!next) return null;
    const at = slotOfUid(it.uid), slot = at || M.compare(it).slot, base = weigh(at ? outfit(at, null) : outfit()), pc = (a, b) => (b > 0 ? (a / b - 1) * 100 : 0), of = x => { const w = weigh(outfit(slot, x)); return { dps: pc(w.dps, base.dps), life: pc(w.life, base.life), sums: sums(base, w) }; };
    return { slot, was: of(it), now: of(next) };
  };
  /* something worn, one level of the smith further: { sums }, as in compare(), or null */
  M.nextLevel = function (item) {
    const it = typeof item === 'string' ? find(item) : item, at = it && slotOfUid(it.uid); if (!at || (it.enh || 0) >= I.maxEnh) return null;
    return { sums: sums(weigh(outfit()), weigh(outfit(at, Object.assign({}, it, { enh: (it.enh || 0) + 1 })))) };
  };
  /* which of its lines does most for him, by what the outfit is worth without it: { part: 'base', key: 'stat|kind' } | { part: 'own' | 'affix', i: place in I.uniqueMods or item.affixes } or null, also where there is only one line.
     slot: where it is worn or would be, as compare() says. Only for the card that is open */
  M.strongest = function (item, slot) {
    const it = typeof item === 'string' ? find(item) : item; if (!it) return null; const base = I.implicit(it), own = I.uniqueMods(it), aff = (it.affixes || []).map(a => I.raised(a.mods, it)), key = m => m[0] + '|' + m[1], shown = I.shown(own), told = own.filter(m => !shown.includes(m));      // told: what its first line has said already goes with that line
    const lines = [...new Set(base.map(key))].map(k => [{ part: 'base', key: k }, m => base.includes(m) && key(m) === k]).concat(own.map((o, i) => [{ part: 'own', i }, m => m === o || i === 0 && told.includes(m)]).filter((l, i) => !told.includes(own[i])), aff.map((l, i) => [{ part: 'affix', i }, m => l.includes(m)])); if (lines.length < 2) return null;
    const on = outfit(slot || M.compare(it).slot, it), known = new Map(), all = base.concat(own, ...aff), worth = l => { known.set(it, l); const w = weigh(on, known); return 100 * Math.log(Math.max(1e-9, w.dps)) + w.t + w.u; }, full = worth(all);
    let best = null, most = 0.05; for (const [line, of] of lines) { const g = full - worth(all.filter(m => !of(m))); if (g > most) { most = g; best = line; } } return best;
  };
  /* the same comparison with the find improved as far as the piece it would replace. step: how far that is, gold: what the smith wants for it, dmg and tough: percent
     against what is worn, sums: the totals before and after, better: by the measure of the arrow in the sack. equal: nothing to catch up on (as far already, nothing worn there, or worn itself), so it says what compare says */
  M.compareAt = function (item) {
    const it = typeof item === 'string' ? find(item) : item; if (!it) return { equal: true, step: 0, gold: 0, dmg: 0, tough: 0, better: false };
    const c = M.compare(it), cur = slotOfUid(it.uid) ? null : M.equipped(c.slot), from = it.enh || 0, step = Math.min(I.maxEnh, Math.max(from, cur && cur.enh || 0)), equal = step === from;
    let gold = 0; for (let e = from; e < step; e++) gold += M.enhanceCost(Object.assign({}, it, { enh: e }));
    const r = equal ? c : M.compare(Object.assign({}, it, { enh: step }));
    return { equal, step, gold, dmg: r.dps, tough: r.life, sums: r.sums, better: r.better, worth: r.worth, held: r.held };
  };
  /* the arrow a find has: 'up' better, 'held' better but he leaves it alone, 'later' better once improved as far, '' none */
  M.arrow = item => { const it = typeof item === 'string' ? find(item) : item; if (!it || slotOfUid(it.uid)) return ''; const c = M.compare(it); return c.better ? (c.held ? 'held' : 'up') : M.compareAt(it).better ? 'later' : ''; };

  /* ================= abilities and vocations ================= */
  M.slots = () => MD.clamp(Math.floor(M.stats().abilitySlots + 1e-6), 1, 6);
  M.abilitiesKnown = function () {
    const out = new Set(['shovelslam']), v = data('vocations')[save.voc]; if (v && v.ability) out.add(v.ability);
    for (const id in save.tree) { const n = nodeOf(id); if (n && n.unlock && save.tree[id] > 0) out.add(n.unlock); }
    const A = data('abilities'), any = Object.keys(A).length; for (const id in save.taught) out.add(id);
    return [...out].filter(id => !any || A[id]);
  };
  /* the vocation's own ability always comes along and takes no slot, so it never sits in the loadout */
  M.giftAbility = () => { const v = data('vocations')[save.voc]; return v ? v.ability || null : 'shovelslam'; };
  const slottable = () => { const g = M.giftAbility(); return M.abilitiesKnown().filter(id => id !== g); };
  const tidyLoadout = () => { const k = new Set(slottable()), seen = new Set(); save.loadout = save.loadout.map(id => id && k.has(id) && !seen.has(id) && seen.add(id) ? id : null); while (save.loadout.length && !save.loadout[save.loadout.length - 1]) save.loadout.pop(); };
  const activeLoadout = s => { const n = MD.clamp(Math.floor(s.abilitySlots + 1e-6), 1, 6), k = new Set(slottable()), g = M.giftAbility(); return (g ? [g] : []).concat(save.loadout.slice(0, n).filter(id => id && k.has(id))); };
  /* save.want: what was put into the slots by hand, best first. It outlives a burial, and whatever is learned again goes back in */
  const NOT = 99, wish = id => { const i = save.want.indexOf(id); return i < 0 ? NOT : i; };
  M.waiting = () => { const k = new Set(M.abilitiesKnown()); return save.want.filter(id => !k.has(id)); };
  /* no slot free for a wished ability: it takes the last one that nobody asked for, or else the one asked for least, if that was asked for less than this */
  function seat(id) {
    let at = -1, w = wish(id); if (w === NOT || save.loadout.includes(id) || !slottable().includes(id)) return;
    for (let i = 0, n = M.slots(); i < n; i++) { const q = save.loadout[i] ? wish(save.loadout[i]) : NOT; if (q > w || at >= 0 && q === w) { at = i; w = q; } }
    if (at >= 0) { while (save.loadout.length <= at) save.loadout.push(null); save.loadout[at] = id; }
  }
  /* empty slots are a waste of a good hand: put known abilities in them, wished ones first, then the one just learned */
  function fillLoadout(want) {
    const by = id => (wish(id) < NOT ? wish(id) : id === want ? NOT : NOT + 1), k = slottable().filter(id => !save.loadout.includes(id)).sort((a, b) => by(a) - by(b));
    const n = M.slots(); for (let i = 0; i < n && k.length; i++) if (!save.loadout[i]) save.loadout[i] = k.shift();
    for (let i = 0; i < save.loadout.length; i++) if (save.loadout[i] === undefined) save.loadout[i] = null;
  }
  function learned(id) { const a = data('abilities')[id]; fillLoadout(id); seat(id); bus.emit('unlock', { kind: 'ability', id, name: a ? a.name : id }); }
  M.setLoadout = function (i, id) {
    if (!(i >= 0) || i >= M.slots() || id && !slottable().includes(id)) return false;
    const l = save.loadout; while (l.length <= i) l.push(null); const was = l[i];
    if (id) { const j = l.indexOf(id); if (j >= 0 && j !== i) l[j] = l[i]; }
    l[i] = id || null; save.want = [...new Set(l.slice(0, M.slots()).filter(Boolean).concat(save.want.filter(w => id || w !== was)))].slice(0, 6);      // taken out by hand and not replaced: no longer wished for
    changed('loadout'); M.persist(); return true;
  };
  const gainLevels = (r, xp, curve, up) => { r.x += xp; let need = curve(r.l); while (r.x >= need && r.l < 999) { r.x -= need; r.l++; need = curve(r.l); up(r.l); } };
  M.addAbilityXp = function (id, n) { if (!id || !(n > 0)) return; gainLevels(save.abil[id] || (save.abil[id] = { l: 0, x: 0 }), n * liveStats().masteryGain, cfg.abilityXp, level => bus.emit('abilityup', { id, level })); };
  /* during a descent the vocation that went down is the one that learns, whatever is chosen meanwhile */
  function addVoc(n) {
    const id = active ? runs.get(active.run).mark.vocId : save.voc, two = MD.Exhume && MD.Exhume.jobs(); teach(id, n); if (two && two.id !== id) teach(two.id, n / 2);
  }
  function teach(id, n) { gainLevels(save.vocs[id] || (save.vocs[id] = { l: 0, x: 0 }), n * liveStats().masteryGain, cfg.vocationXp, level => { invalidate(); bus.emit('vocation', { id, level }); }); }
  M.abilityLevel = id => { const r = save.abil[id] || { l: 0, x: 0 }; return { level: r.l, xp: r.x, next: cfg.abilityXp(r.l) }; };
  /* The second way of an ability: free, from level wayAt() on, chosen between descents like everything that is bought. It outlives burials with the level. */
  M.form = id => (save.abil[id] && save.abil[id].w === 1 ? 1 : 0);
  M.abilityDef = id => (MD.Forms && MD.Forms.of(id, M.form(id))) || (own(data('abilities'), id) ? data('abilities')[id] : null);      // what the ability does as he does it now
  M.canForm = function (id) {
    if (!MD.Forms || !MD.Forms.has(id)) return { ok: false, why: 'No second version' };
    if (M.abilityLevel(id).level < MD.Forms.AT) return { ok: false, why: 'At level ' + MD.Forms.AT };
    return M.treeShut() ? { ok: false, shut: true, why: 'Only between runs' } : { ok: true, why: '' };
  };
  M.setForm = function (id, w) {
    w = w ? 1 : 0; if (!M.canForm(id).ok) return false; if (M.form(id) === w) return true;
    if (w) save.abil[id].w = 1; else delete save.abil[id].w; changed('form', { id }); M.persist(); return true;
  };
  /* whom he hits first. An order and nothing bought: it counts at once, also in the descent that is running */
  M.setFirst = function (id) { if (!MD.First || MD.First.clean(id) !== id) return false; const r = M.live(); if (r && !r.ended) r.first = id; M.setPref('first', id); return true; };
  M.vocationLevel = id => { const r = save.vocs[id] || { l: 0, x: 0 }; return { level: r.l, xp: r.x, next: cfg.vocationXp(r.l) }; };
  /* One cast, one point of practice. Casts heard on the bus pay at once; run.casts settles the rest at the end of the
     descent, because headless and hidden-tab stretches are silent. */
  const heard = {};
  bus.on('cast', d => { if (d && !d.echo && data('abilities')[d.ability]) { heard[d.ability] = (heard[d.ability] || 0) + 1; M.addAbilityXp(d.ability, 1); } });
  const deafen = () => { for (const k in heard) delete heard[k]; };
  function settleCasts(run) { for (const id in run.casts || {}) if (data('abilities')[id]) M.addAbilityXp(id, run.casts[id] - (heard[id] || 0)); deafen(); }

  /* learn: { text, counter | stat, goal } on an ability no node of the tree sells. Once known it is known for good: save.taught */
  const learnt = a => (a.learn.counter ? save.counters[a.learn.counter] || 0 : M.statValue(a.learn.stat)) >= a.learn.goal;
  const vocMet = v => !v.unlock || (v.unlock.counter ? save.counters[v.unlock.counter] || 0 : M.statValue(v.unlock.stat)) >= v.unlock.goal;
  M.vocationUnlocked = id => { const v = data('vocations')[id]; return id === 'gravedigger' || !!v && (!!save.vocs[id] || vocMet(v)); };
  M.chooseVocation = function (id) {
    const v = data('vocations')[id]; if (!v || !M.vocationUnlocked(id)) return false; if (save.voc === id) return true;
    save.voc = id; if (!save.vocs[id]) save.vocs[id] = { l: 0, x: 0 };
    invalidate(); tidyLoadout(); fillLoadout(); save.want.forEach(seat);      // what was his by trade needed no slot. Now it does, and whoever sat down there meanwhile was not asked for
    // comes with the tools of the trade, once: they are worthless and only replace other borrowed tools
    if (v.weapon && !save.items.some(i => i.slot === 'weapon' && i.type === v.weapon)) {
      const it = I.starter(v.weapon), cur = M.equipped('weapon'); it.enh = Math.min(I.maxEnh, save.tools[it.type] || 0); save.items.push(it); if (!cur || cur.gift) save.equip.weapon = it.uid;
    }
    invalidate(); checkSlow(); changed('vocation', { id }); M.persist(); return true;
  };

  /* ================= bestiary, burial ================= */
  M.bestiary = function (id) {
    const e = data('enemies')[id], kills = save.beasts[id] || 0, rank = beastRank(kills);
    const K = cfg.know, know = cfg.knows(kills, !!(e && e.boss)), step = e && e.boss ? K.boss : K.every;
    return { kills, rank, know, knowMost: K.most, knowEvery: step, knowIn: know < K.most ? (know + 1) * step - kills : 0 /* so many more for the next percent */, nextAt: rank < 4 ? RANKS[rank] : null, mods: rank && e ? [[FAMILY_STAT(e.family), 'inc', 4 * rank], ['marrowGain', 'inc', rank]] : [] };
  };
  const cleared = () => Math.max(0, save.maxFloorThisLife - 1);
  M.live = () => (active && active.epoch === epoch ? active.run : null);      // the descent that would still be paid for
  M.canBury = function () {
    if (cleared() >= cfg.buryFloor) return { ok: true, why: '' };
    const run = active && !active.run.ended ? active.run : null, far = Math.max(save.maxFloorThisLife, run && !run.place && !run.guest ? run.floor || 0 : 0);     // for the words only: a floor counts once it is banked
    return { ok: false, why: far > cfg.buryFloor ? 'You can be buried after this run.' : 'Clear floor ' + cfg.buryFloor + ' first.' + (far ? ' You have reached ' + far + '.' : '') + (run && run.place ? ' This place does not count.' : run && run.guest ? ' A visit does not count.' : '') };
  };
  M.sigilsOnBury = () => cfg.sigils(cleared());
  /* is it time? { good, say }. Never a prohibition: the button works whenever canBury does */
  const whole = n => Math.round(n).toLocaleString('en');
  /* hole descents since the one that got deepest. A deepest floor older than the twenty remembered: then all of them went by without a deeper one */
  const holes = () => save.history.filter(h => !h.place && !h.old), stuckFor = l => { const top = l.findIndex(h => h.floor >= save.maxFloorThisLife); return top < 0 ? l.length : l.length - 1 - top; };
  /* he has stood at the last door in this life, and what he wears is all it still asks about: how many pieces are missing. 0 once he is dressed and has not tried it five times yet. -1 for
     everybody else. Being buried or dug up would take those clothes, so nobody advises it. After the first victory only while he has just been sent home */
  M.lastDoor = function () {
    const E = MD.Endgame, last = E && E.landings.find(l => l.last); if (!last) return -1; const v = E.may(last), l = holes(), here = !E.won() && save.maxFloorThisLife >= last.floor;
    return v.ok ? (here && stuckFor(l) < 5 ? 0 : -1) : v.why === 'dress' && (here || l.length && l[l.length - 1].turned === last.id) ? E.missing() : -1;
  };
  M.buryHint = function () {
    const can = M.canBury(); if (!can.ok) return { good: false, say: can.why };
    const less = M.lastDoor(); if (less >= 0) return { good: false, say: less ? 'The last door needs ' + less + (less === 1 ? ' more piece. ' : ' more pieces. ') + MD.Endgame.where() : '' };
    if (!save.burials || MD.Exhume && MD.Exhume.due()) return { good: true, say: 'You can be buried now.' };
    const now = M.sigilsOnBury(), enough = now >= 0.35 * (MD.Exhume ? MD.Exhume.cycle() : save.totals.sigils), l = holes(), stuck = stuckFor(l); let turned = 0; while (turned < l.length && l[l.length - 1 - turned].turned) turned++;
    const door = turned && MD.Endgame ? MD.Endgame.get(l[l.length - 1].turned) : null, no = door ? MD.Endgame.may(door).why : 'rep';
    if (turned >= 2 && no === 'rep' && enough) return { good: true, say: 'That door needs more reputation. Sigils from burials raise it.' };
    if (stuck >= 5 && enough) return { good: true, say: 'No new deepest floor in ' + stuck + ' runs. Burial is recommended.' };
    const more = Math.round(cfg.sigils(cleared() + 2) * (MD.Funeral && isObj(save.fun) ? save.fun.pay || 1 : 1)) - now;
    return { good: false, say: more > 0 ? 'Two more floors will pay ' + whole(more) + ' more sigils.' : '' };
  };
  /* this life against the last one. Empty while there is none to compare with */
  M.lifeLine = function () {
    const l = save.lastLife, min = Math.round(save.lifeT / 60); if (!l) return '';
    return 'Last life: ' + whole(l.sigils) + ' sigils in ' + whole(l.min) + ' min. This life: ' + whole(M.sigilsOnBury()) + ' in ' + whole(min) + ' min.';
  };
  /* for the stones in the Chronicle (js/ui/graves.js). first: which life the first of the list was, full: older ones have had to go */
  M.lives = () => { const over = livesOver(save), list = save.lives; return { over, list, first: over - list.length + 1, full: list.length >= LIVES }; };
  function written(n, dug) {
    const l = Object.entries(save.downBy).sort((a, b) => b[1] - a[1]), by = l[0] && l[0][1] > 1 && !(l[1] && l[1][1] === l[0][1]) ? l[0][0] : null, way = MD.Funeral && MD.Funeral.now();      // js/funeral.js writes the next way down after this
    save.lives = save.lives.concat({ floor: save.maxFloorThisLife, min: Math.max(1, Math.round(save.lifeT / 60)), sigils: n, voc: save.voc, ...(way ? { way: way.id } : {}), ...(by ? { by } : {}), ...(dug ? { dug: 1 } : {}) }).slice(-LIVES); save.downBy = {};
  }
  const lifeOver = (n, dug) => { written(n, dug); if (n > 0) save.lastLife = { sigils: n, min: Math.max(1, Math.round(save.lifeT / 60)), floor: save.maxFloorThisLife }; save.lifeT = 0; if (Object.keys(save.discRate).length) save.rateWas = save.discRate; };
  M.bury = function () {
    if (!M.canBury().ok) return 0; if (!MD.Funeral) M.snapshot('bury');      // js/funeral.js does it first otherwise, before js/exhume.js pays anything out
    const n = M.sigilsOnBury(), run = active && active.run; lifeOver(n);
    save.sigils += n; save.totals.sigils += n; save.burials++;
    Object.assign(save, { tree: {}, spent: 0, grown: 0, tools: {}, marrow: 0, gold: 0, dust: 0, items: [], equip: {}, maxFloorThisLife: 0, history: [], discRate: {}, dealt: null });
    if (MD.Encounters) save.met = MD.Encounters.afterBurial(save.met);      // debts die with you, faces do not
    if (MD.Road) MD.Road.look();
    const v = data('vocations')[save.voc]; giveStarter(save, v && v.weapon || 'spade');
    active = null; epoch++; if (run && !run.ended && run.leave) try { run.leave(); } catch (e) { /* it was over anyway */ } if (MD.run === run) MD.run = null;
    invalidate(); tidyLoadout(); fillLoadout(); M.track('burials', 1); checkSlow(); changed('bury'); M.persist(true); return n;
  };
  /* the prestige above: js/exhume.js decides whether and what for, the reset is a burial's and a little more */
  M.exhume = function () {
    if (!MD.Exhume || !MD.Exhume.can().ok) return null; if (!MD.Funeral) M.snapshot('exhume');
    if (Object.keys(save.rites).length) save.riteWas = Object.assign({}, save.rites); lifeOver(M.canBury().ok ? M.sigilsOnBury() : 0, true);
    const run = active && active.run, got = MD.Exhume.dig(); if (MD.Road) MD.Road.look();
    Object.assign(save, { tree: {}, spent: 0, grown: 0, tools: {}, marrow: 0, gold: 0, dust: 0, items: [], equip: {}, maxFloorThisLife: 0, history: [], discRate: {}, dealt: null });
    if (MD.Encounters) save.met = MD.Encounters.afterBurial(save.met);
    const v = data('vocations')[save.voc]; giveStarter(save, v && v.weapon || 'spade');
    active = null; epoch++; if (run && !run.ended && run.leave) try { run.leave(); } catch (e) { /* it was over anyway */ } if (MD.run === run) MD.run = null;
    invalidate(); tidyLoadout(); fillLoadout(); checkSlow(); changed('exhume'); M.persist(true); return got;
  };
  M.sigilRank = id => { const s = data('sigils')[id]; return s ? Math.min(save.rites[id] || 0, s.max || 1) : 0; };
  M.sigilCost = id => { const s = data('sigils')[id]; if (!s) return Infinity; const r = M.sigilRank(id); return r >= (s.max || 1) ? Infinity : Math.max(1, Math.ceil(typeof s.cost === 'function' ? s.cost(r) : s.cost)); };
  const payRite = id => { const c = M.sigilCost(id); if (!(save.sigils >= c)) return false; save.sigils -= c; save.sigilsSpent += c; save.rites[id] = M.sigilRank(id) + 1; return true; };
  const missing = () => Object.keys(save.riteWas || {}).filter(id => M.sigilRank(id) < Math.min(save.riteWas[id], (data('sigils')[id] || { max: 0 }).max || 1) && data('sigils')[id]);
  function ritesDone(slots, extra) { invalidate(); if (save.riteWas && !missing().length) save.riteWas = null; if (M.slots() > slots) fillLoadout(); checkSlow(); changed('rites', extra); M.persist(); }
  /* buys up to n ranks, returns how many it managed */
  M.buySigil = function (id, n) { const slots = M.slots(); let got = 0; n = n == null ? 1 : +n; while (got < n && payRite(id)) got++; if (got) ritesDone(slots, { id }); return got; };
  /* after an exhumation: the rites he had, cheapest first. Returns the ranks bought */
  M.buyRitesAsBefore = function () {
    const slots = M.slots(); let got = 0; for (;;) { const id = missing().sort((a, b) => M.sigilCost(a) - M.sigilCost(b))[0]; if (!id || !payRite(id)) break; got++; }
    if (got) ritesDone(slots); return got;
  };

  /* ================= descents ================= */
  const runs = new WeakMap();                             // run -> {epoch, mark, t0, summary}
  let hollow = false;                                     // was the last descent abandoned before it began? Those do not count as practice
  const levelsOf = o => { const r = {}; for (const k in o) r[k] = o[k].l; return r; };
  const CAMP = { nodesBought: 1, itemsSalvaged: 1, itemsEnhanced: 1, offlineMinutes: 1, burials: 1 };   // done at the graveside, not by delving
  const xpOf = () => { const r = {}; for (const k in save.disc) { const d = save.disc[k]; r[k] = d.x; for (let l = 0; l < d.l; l++) r[k] += cfg.discXp(l); } return r; };
  const mark = () => ({ disc: levelsOf(save.disc), xp: xpOf(), abil: levelsOf(save.abil), voc: (save.vocs[save.voc] || { l: 0 }).l, vocId: save.voc, deeds: Object.assign({}, save.deeds), runs: save.counters.runs || 0, deaths: save.counters.deaths || 0, rest: Object.assign({}, save.rest), enemies: Object.assign({}, save.beasts) });

  /* deepest floor the shortcut may start on. Half of this life's deepest; right after a burial, a fifth of the deepest ever, which old hands can manage,
     but never past half of what the next burial takes: that has to be earned on foot. */
  /* in the first life, before any shortcut can be bought, he knows the way by himself: from floor 5 once he has stood on 10, whatever its boss made of him, from floor 10 once past 20 */
  const known = life => save.burials ? 0 : life > 20 ? 9 : life >= 10 ? 4 : 0;
  const startAt = (f, life, buried) => Math.max(1, Math.min(1 + Math.max(Math.floor(f), known(life)), Math.floor(Math.max(life / 2, buried ? Math.min(save.maxFloorEver / 5, cfg.buryFloor / 2) : 0))));
  M.startIf = f => startAt(f, save.maxFloorThisLife, save.burials);       // with that much of the shortcut stat
  M.startFloor = () => M.startIf(M.stats().startFloor);
  /* where the next life would start if this one were buried now. The tree and the gear are gone by then. */
  M.startAfterBurial = function () {
    const flat = l => l.reduce((n, m) => n + (m[0] === 'startFloor' ? m[2] : 0), 0); let f = flat(cfg.standing((MD.Exhume ? MD.Exhume.cycle(save) + MD.Exhume.unpaid() : save.totals.sigils) + M.sigilsOnBury()));
    for (const s of M.sources()) if (!/^(Skill tree|Gear|Sets|Burials?)$/.test(s.group)) f += flat(s.mods);
    return startAt(f, 0, true);
  };
  /* the next descent's seed is drawn ahead of time, so the title screen can paint the right creatures */
  let nextSeed = freshSeed();
  M.peekBiome = () => MD.biomeFor ? MD.biomeFor(M.startFloor(), nextSeed, save) : 0;
  M.startRun = function () {
    if (active && active.run.ended && !runs.get(active.run).summary) M.finishRun(active.run);
    if (MD.Finds) for (const it of save.items) MD.Finds.note(it, Math.min(num(it.ilvl, 1), Math.max(1, save.maxFloorEver)));      // laid into the grave with him, or bought: not everything comes out of a descent
    flush(); holdLastSeen = false; away = 0;
    const st = M.stats(), loadout = activeLoadout(st), abilityLevels = {}, forms = {}; for (const id of loadout) { abilityLevels[id] = M.abilityLevel(id).level; if (M.form(id)) forms[id] = 1; }
    const before = mark();
    deafen();
    const run = MD.Sim.create(Object.assign({
      save, stats: st, vocation: save.voc, loadout, abilityLevels, forms, first: save.prefs.first, seed: nextSeed, startFloor: M.startFloor(), startLevel: Math.max(Math.floor(st.startLevel), save.burials ? 0 : Math.round(0.6 * (M.startFloor() - 1))),
      headless: false, autoDraft: false, autoMeet: !!save.prefs.autoMeet, sources: M.sources().map(s => s.mods)
    }, MD.Guest && MD.Guest.begin(M.sources(), loadout)));      // js/guest.js: under a page of the visitors' book, on a copy of his life
    save.runs++; nextSeed = freshSeed();
    active = { run, epoch }; runs.set(run, { epoch, mark: before, t0: Date.now(), summary: null });
    if (!hollow && (save.counters.runs || 0) === before.runs) M.track('runs', 1); MD.run = run; return run;
  };
  M.finishRun = run => settle(run, false);
  /* a descent is paid for even when the reckoning itself breaks */
  function settle(run, quiet) { try { return finish(run, quiet); } catch (e) { console.error(e); return M.finishBare(run, quiet); } }
  /* the bare way: marrow, gold, finds and how deep he was, and nothing that has to be worked out. What was paid before it broke is not paid twice */
  M.finishBare = function (run, quiet) {
    const rec = runs.get(run) || { epoch }, L = run.loot || {}, floor = Math.max(1, Math.floor(num(run.floor, 1))), sum = rec.summary = Object.assign({ floor, kills: pos(run.kills), marrow: 0, marrowBonus: 0, bonus: 0, gold: 0, time: pos(run.time), by: null, left: true, items: [], equipped: [], salvaged: { n: 0, dust: 0, gold: 0, by: [0, 0, 0, 0, 0] }, newBest: false, bestFloor: save.maxFloorEver, levels: [], abilities: [], vocation: null, deeds: [], firsts: [], finds: [], records: [], seed: num(run.seed), stale: rec.epoch !== epoch }, rec.summary, { bare: true });
    runs.set(run, rec); if (active && active.run === run) active = null; if (MD.run === run) MD.run = null; if (sum.stale) return sum;
    if (!(sum.marrow > 0 || sum.gold > 0)) { const part = run.guest ? 0.5 : 1; sum.marrow = Math.round(pos(L.marrow) * part); sum.gold = Math.round(pos(L.gold) * part); save.marrow += sum.marrow; save.gold += sum.gold; save.totals.marrow += sum.marrow; save.totals.gold += sum.gold; }
    for (const it of Array.isArray(L.items) ? L.items : []) try { if (!it || save.items.includes(it) || sum.salvaged.n && sum.items.includes(it) || run.guest && MD.Guest && !MD.Guest.keeps(it)) continue; if (stow(it) && !sum.items.includes(it)) sum.items.push(it); } catch (e) { /* that one was the trouble */ }
    if (!run.place && !run.guest) { save.maxFloorEver = Math.max(save.maxFloorEver, floor); save.maxFloorThisLife = Math.max(save.maxFloorThisLife, floor); }
    if (!quiet) { try { M.persist(true); } catch (e) { console.error(e); } changed('marrow'); changed('gear'); bus.emit('finish', { summary: sum }); } return sum;
  };

  function finish(run, quiet) {
    const rec = runs.get(run) || { epoch, mark: null, summary: null }; if (rec.summary) return rec.summary;
    runs.set(run, rec);
    const L = run.loot || {}, left = run.state === 'left' || !run.killedBy && run.state !== 'dead', stale = rec.epoch !== epoch, m = rec.mark || mark();
    if (active && active.run === run) active = null; if (MD.run === run) MD.run = null;
    const by = run.killedBy ? { id: run.killedBy.id, name: run.killedBy.name } : null;
    const sum = rec.summary = { floor: run.floor || 1, kills: run.kills || 0, marrow: 0, marrowBonus: 0, bonus: 0, gold: 0, time: run.time || 0, by, left, items: [], equipped: [], salvaged: { n: 0, dust: 0, gold: 0, by: [0, 0, 0, 0, 0] }, newBest: false, bestFloor: save.maxFloorEver, levels: [], abilities: [], vocation: null, deeds: [], firsts: [], finds: [], records: [], seed: run.seed, stale };
    if (by && MD.Cause) try { sum.cause = MD.Cause.of(run, M.stats()); } catch (e) { console.error(e); }      // before anything he brings home changes his numbers
    if (stale) return sum;                                // a descent from before a burial, wipe or import pays nobody

    if (!quiet) { settleCasts(run); if (!left && rec.mark && (save.counters.deaths || 0) === m.deaths) M.track('deaths', 1); }
    hollow = left && !sum.kills;
    // the descent's own last rites count, boons included, not whatever was respecced since
    const guest = run.guest && MD.Guest || null, part = guest ? guest.share(run) : 1;      // a visit (js/guest.js) pays half and leaves the life he is in alone: neither depth nor records, nothing worn or spent
    const raw = pos(L.marrow) * part; sum.marrowBonus = left && !run.turned && !run.won && !run.home /* js/late.js */ ? 0 : Math.round(raw * (run.S || M.stats()).deathMarrow / 100);
    sum.bonus = sum.marrowBonus; sum.marrow = Math.round(raw) + sum.marrowBonus; if (by && !save.burials && (save.counters.deaths || 0) <= 1) sum.marrow = Math.max(sum.marrow, 4);      // the first death always buys something
    sum.gold = Math.round(pos(L.gold) * part);
    save.marrow += sum.marrow; save.gold += sum.gold; const t = save.totals;
    t.marrow += sum.marrow; t.gold += sum.gold; t.time += sum.time; t.kills += sum.kills; t.floors += Math.max(0, sum.floor - (run.depthStart || 1));

    const nth = data('biomes'), first = (kind, id, name, text) => sum.firsts.push({ kind, id, name, text });
    for (const id in run.killsBy || {}) {
      const e = data('enemies')[id], n = Math.floor(pos(run.killsBy[id])); if (!n) continue;
      if (!save.beasts[id] && e) first(e.boss ? 'boss' : 'beast', id, e.name, e.boss ? 'First kill: ' + e.name + '.' : 'New in the bestiary: ' + e.name + '.');
      const r0 = beastRank(save.beasts[id] || 0); save.beasts[id] = (save.beasts[id] || 0) + n;
      const k1 = cfg.knows(save.beasts[id], !!(e && e.boss)); if (e && k1 > cfg.knows(save.beasts[id] - n, !!e.boss)) first('know', id, e.name, k1 >= cfg.know.most ? e.name + ' +' + k1 + '%, the maximum.' : e.name + ' +' + k1 + '%');
      const r1 = beastRank(save.beasts[id]); if (r1 > r0) { invalidate(); if (e && r0) first('rank', id, e.name, e.name + ' reached bestiary rank ' + r1 + '.'); }
    }
    const oldBest = save.maxFloorEver; sum.newBest = !run.place && !guest && sum.floor > oldBest;
    if (sum.newBest && oldBest) { const b0 = Math.floor((oldBest - 1) / cfg.biomeFloors), b1 = Math.floor((sum.floor - 1) / cfg.biomeFloors); for (let b = b0 + 1; b <= b1 && (b < 8 || b > 9); b++) { const i = MD.biomeFor ? MD.biomeFor(b * cfg.biomeFloors + 1, run.seed, { maxFloorEver: oldBest }) : b; if (nth[i]) first('biome', i, nth[i].name, 'New area: ' + nth[i].name + '.'); } }
    if (guest) guest.finish(run, sum); else if (run.place) MD.Exhume.finish(run, sum); else { save.maxFloorEver = Math.max(save.maxFloorEver, sum.floor); save.maxFloorThisLife = Math.max(save.maxFloorThisLife, sum.floor); sum.bestFloor = save.maxFloorEver; }
    if (MD.Endgame && !guest) MD.Endgame.finish(run, sum);
    if (MD.Known && run.won) MD.Known.down(run, save);      // no stairs lead down from there
    if (MD.Sums && !guest) MD.Sums.finish(run, save);
    if (MD.Learned && !guest) MD.Learned.finish(run, save, sum.cause);
    if (MD.Funeral && !guest) MD.Funeral.finish(run);
    const B = save.best, name = { runKills: 'kills', runMarrow: 'marrow' }, top = (k, v) => { if (!guest && num(v) > (B[k] || 0)) { if (B[k] && /^(floor|runKills|runMarrow|time|hit)$/.test(k)) sum.records.push(name[k] || k); B[k] = v; } };
    if (!run.place) top('floor', sum.floor); top('runKills', sum.kills); top('runMarrow', sum.marrow); top('runGold', sum.gold); top('time', sum.time); top('level', run.hero && run.hero.level); top('hit', run.best && run.best.hit);

    // real seconds spent, for offline pay: by the clock, but never less than the speed setting allows, nor more than the descent (pauses)
    const speed = MD.clamp(Math.min(save.prefs.speed || 1, M.stats().speedTier), 1, 5), wall = rec.t0 ? (Date.now() - rec.t0) / 1000 : 0, rt = Math.max(1, Math.min(sum.time, Math.max(wall, MD.Known ? MD.Known.least(run, sum.time, save) : sum.time / speed))); if (!guest) save.lifeT += rt; if (MD.Snail && !run.won && !guest) MD.Snail.walk(rt);
    if (MD.Road) MD.Road.finish(run, rt);
    if (!guest && (!hollow || raw)) save.history.push({ floor: sum.floor, kills: sum.kills, marrow: sum.marrow, gold: sum.gold, time: Math.round(sum.time * 10) / 10, rt: Math.round(rt * 10) / 10, by: by ? by.id : null, ...(run.place ? { place: run.place } : {}), ...(run.turned ? { turned: run.turned.id } : {}), ...(run.won ? { won: 1 } : {}), ...(sum.cause && by ? { why: sum.cause.why } : {}) });
    while (save.history.length > 20) { const fell = save.history.filter(h => h.by && !h.place).pop(), held = save.history[0] === fell; if (held) fell.old = 1; save.history.splice(held ? 1 : 0, 1); }      // where he fell last is not forgotten (js/callings.js), but it is none of the last twenty any more: old
    if (by && !guest && killer(by.id)) save.downBy[by.id] = (save.downBy[by.id] || 0) + 1;

    if ((L.items || []).some(i => i.rarity === 4) && !(save.totals.mythics > 0)) first('mythic', 'mythic', 'Mythic', 'Your first mythic item.');
    const mine = []; let grew = false;
    for (const it of L.items || []) { if (!it) continue; if (guest && !guest.keeps(it)) { sum.deep = (sum.deep || 0) + 1; continue; } if (it.rarity === 4) t.mythics = (t.mythics || 0) + 1; if (MD.Finds && MD.Finds.note(it, Math.min(sum.floor, num(it.ilvl, 1)))) { sum.finds.push(it); sum.firsts.push({ kind: 'find', id: it.uid, name: it.name, text: 'New find: ' + it.name + '.', item: it }); } sum.items.push(it); mine.push(it); if (stow(it)) grew = true; }
    if (grew && save.prefs.autoEquip && !guest) sum.equipped = M.autoEquip();
    if (save.prefs.autoSalvage >= 0) for (const it of mine) if (it.rarity <= save.prefs.autoSalvage && !it.locked && find(it.uid) && !slotOfUid(it.uid) && !(save.prefs.keepUseful && M.arrow(it))) count(sum.salvaged, it, grind(it));
    trim(sum.salvaged, guest ? mine : null);

    checkSlow();
    for (const id in save.disc) { const d = data('disciplines')[id], from = m.disc[id] || 0, to = save.disc[id].l; if (d && to > from) sum.levels.push({ id, name: d.name, icon: d.icon, from, to, level: to }); }
    sum.levels.sort((a, b) => (b.to - b.from) - (a.to - a.from) || b.to - a.to);
    for (const id in save.abil) { const a = data('abilities')[id], from = m.abil[id] || 0, to = save.abil[id].l; if (to > from) sum.abilities.push({ id, name: a ? a.name : id, icon: a && a.icon, from, to, ...(MD.Forms && from < wayAt() && to >= wayAt() && MD.Forms.has(id) ? { way: 'has a second version' } : {}) }); }
    sum.abilities.sort((a, b) => (b.way ? 1 : 0) - (a.way ? 1 : 0));      // first in the list, which is cut off at nine
    const vl = (save.vocs[m.vocId] || { l: 0 }).l; if (vl > m.voc) { const v = data('vocations')[m.vocId]; sum.vocation = { id: m.vocId, name: v ? v.name : m.vocId, from: m.voc, to: vl }; }
    for (const id in save.deeds) { const d = data('deeds')[id]; if (d && !m.deeds[id]) sum.deeds.push({ id, name: d.name, icon: d.icon, mods: d.mods }); }
    if (rec.mark && !hollow && !guest) { // rolling average of what is being practised, for offline pay
      const now = xpOf(), k = 0.25; for (const id in now) { if (!Object.keys((data('disciplines')[id] || {}).on || {}).some(c => !CAMP[c] && !c.startsWith('told_'))) { delete save.discRate[id]; continue; } const per = (now[id] - (m.xp[id] || 0)) / (rt + REST), old = save.discRate[id]; save.discRate[id] = old == null ? per : old + (per - old) * k; if (save.discRate[id] < 1e-6) delete save.discRate[id]; }
    }
    if (quiet) return sum;
    if (save.prefs.autoEnhance && !guest) sum.improved = M.enhanceWorn();
    if (save.prefs.autoTree && save.burials >= 1 && !guest) sum.bought = M.buyAll();
    flush(); M.persist(true); keepOne(); changed('marrow'); if (grew) changed('gear'); bus.emit('finish', { summary: sum }); return sum;
  }

  /* ================= away ================= */
  const REST = 9;                                         // seconds between descents, as the app paces them
  /* marrow and gold per real second, from the best three of the last twenty descents */
  M.income = function () {
    const h = save.history.filter(x => !x.old && (x.marrow > 0 || x.gold > 0)).sort((a, b) => b.marrow / (b.rt + REST) - a.marrow / (a.rt + REST)).slice(0, 3);
    let marrow = 0, gold = 0, t = 0; for (const x of h) { marrow += x.marrow; gold += x.gold; t += x.rt + REST; }
    return t ? { marrow: marrow / t, gold: gold / t } : { marrow: 0, gold: 0 };
  };
  /* what a night brings before the first descent of a new life: the floors he would be standing on, never a share of the life before. A kill in ten seconds and a floor in forty-five is what the
     first ten minutes of the eight builds in tools/content-model.json come to, rests and all, and ten minutes of it is the most, however long he slept: enough for the first nodes, and no flying start */
  const FRESH = 600, fresh = st => ({ marrow: (0.1 * cfg.marrowPerKill(2) + cfg.marrowPerFloor(2) / 45) * st.marrowGain, gold: 0.1 * cfg.goldPerKill(2) * st.goldGain });
  /* the first three minutes of an absence are paid in full, like the short gaps that js/ui/app.js plays out, and only what comes after them at the away rate */
  M.FULL = 180;
  /* the page is open and he is there: what was away ends here, paid or not. Without it, time spent by the stone would count as an absence at the next start */
  M.here = () => { away = 0; holdLastSeen = false; };
  M.offline = function (seconds) {
    seconds = seconds == null ? away : num(seconds); away = 0; holdLastSeen = false; if (MD.Snail) MD.Snail.rest(seconds);
    const young = !save.history.length; if (!(seconds >= 60) || young && !livesOver(save)) return null;
    const st = M.stats(), cap = st.offlineCap * 3600, paid = Math.min(seconds, cap), rate = st.offlineRate / 100, inc = young ? fresh(st) : M.income(), before = levelsOf(save.disc);
    const full = Math.min(paid, M.FULL), worth = full + (paid - full) * rate, pay = young ? Math.min(worth, FRESH) : worth;      // worth: seconds of play this comes to
    const r = { seconds, paid, full, fresh: young, capped: seconds > cap, capHours: st.offlineCap, rate: st.offlineRate, marrow: Math.round(inc.marrow * pay), gold: Math.round(inc.gold * pay), levels: [] };
    save.marrow += r.marrow; save.gold += r.gold; save.totals.marrow += r.marrow; save.totals.gold += r.gold;
    // practice in your sleep: a quarter as good, at the same rate, and as good as ever for the first three minutes. discRate already includes disciplineGain.
    const hands = Object.assign({}, young ? save.rateWas : save.discRate); for (const id in hands) if (data('disciplines')[id]) addDisc(id, hands[id] * (full + (paid - full) * rate * 0.25));
    M.track('offlineMinutes', paid / 60);
    for (const id in save.disc) { const d = data('disciplines')[id], from = before[id] || 0; if (d && save.disc[id].l > from) r.levels.push({ id, name: d.name, icon: d.icon, from, to: save.disc[id].l, level: save.disc[id].l }); }
    checkSlow(); changed('marrow'); M.persist(true); return r;
  };
  M.awaySeconds = () => away;

  Object.defineProperty(M, 'save', { get: () => save, enumerable: true });
  Object.defineProperty(M, 'prefs', { get: () => save.prefs, enumerable: true });
  M.setPref = function (k, v) { save.prefs[k] = v; changed('prefs'); M.persist(); };
  adopt(blank());
})(typeof window !== 'undefined' ? window : globalThis);
