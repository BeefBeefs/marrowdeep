/* Marrowdeep encounters: who is waiting on a floor, what they offer, what it costs and what comes of it.
   Content lives in js/data/encounters.js. The sim owns the world: it hands every new floor to populate(map, f), calls open(prop) when
   the hero walks up, step(dt) while run.state is 'encounter', and lends a few helpers so that outcomes can touch the descent.

   run.encounter = { id, name, art, text, biome, prop, t, max, idle, choices: [{ label, ok, why, cost: [text], odds, help, good: [text], bad: [text] }],
                     result: null | { choice, win, text, lines: [{ text, good }], fight, skip } }
   run.choose(i)  = pick a choice, or, once there is a result, walk on.
   run.decide     = optional function(encounter) -> index, used instead of the default choice when nobody is there to choose.

   The descent's clock stands still during a meeting and every roll comes from its own generator, so a seed and a list of choices
   always give the same descent, watched or not. save.met remembers: how often each encounter was met (by id) and open
   business such as promises and grudges (keys that start with #), and the few things that outlive a burial (keys that start with @).
   save.did remembers what he last answered to whom: { id: 2 x index of the choice + 1 if it worked }. Loads in Node. */
(function (root) {
  'use strict';
  const MD = root.MD, cfg = MD.cfg, E = MD.Encounters = {};
  const T = E.tuning = {
    chance: [15, 40, 65, 100],     // percent, by floors walked since the last one: about one every two and a half floors
    think: 16, look: 4,            // real seconds to choose, and to read what came of it
    firstThink: 30, firsts: 3,     // the first few meetings of a save take longer: nobody has read any of it before
    autoThink: 1.2, autoLook: 1.8, // when strangers are answered for him (run.autoMeet, or run.autoDraft, which decides everything), at 1x. Shorter by the root of the speed
    idleThink: 5, idleLook: 2.5,   // when nobody has touched anything for a while (E.away, set by the view)
    half: 20,                      // points of a stat above 5 that give half of the help it can give
    discHalf: 30                   // the same for the level of a discipline (help: { disc, up }, js/data/encounters-skill.js)
  };
  /* 0 somebody is there, 1 nobody has stirred for a while, 2 nobody is coming back soon. js/ui/encounterview.js knows better than this */
  E.away = () => 0;
  const data = () => MD.DATA.encounters || {};
  const hash = (a, b) => { let h = Math.imul((a | 0) ^ 0x51ED270B, 0x85EBCA6B) ^ Math.imul((b | 0) + 0x2F6E2B1, 0xC2B2AE35); h ^= h >>> 15; h = Math.imul(h, 0x2545F491); return (h ^ h >>> 13) >>> 0 || 1; };
  const list = v => v == null ? [] : Array.isArray(v) ? v : [v];
  const nameOf = (kind, id) => { const d = MD.DATA[kind] && MD.DATA[kind][id]; return d ? d.name : id; };

  /* burial settles debts and grudges. The dead still know your face. */
  E.afterBurial = met => { const out = {}; for (const k in met || {}) if (k[0] !== '#') out[k] = met[k]; return out; };

  /* which discipline does a counter train? Asked once per counter */
  const trains = {};
  const trainee = c => { if (trains[c] === undefined) { const l = Object.values(MD.DATA.disciplines || {}).filter(d => d.on && d.on[c]).sort((a, b) => Object.keys(a.on).length - Object.keys(b.on).length); trains[c] = l.length ? l[0].name : ''; } return trains[c]; };

  /* stands somebody against a wall of a finished floor, whoever drew it: in an empty side room if there is one, else wherever they fit.
     Furniture gives way. Nobody is put in a doorway or where they would cut the hero off. The map's own dice are left alone. */
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], RANK = { side: 0, shrine: 1, chest: 1, vault: 1, pack: 2, exit: 3, start: 4 };
  E.place = function (M, who, rng) {
    const w = M.w, rid = M._rid, blk = M._blocked, open = c => M.cells[c] === 0, busy = new Set(M.goals.filter(g => g.prop && g.type !== 'sight').map(g => g.room)), cellOf = p => Math.floor(p.y) * w + Math.floor(p.x);
    const fixed = new Set(M.goals.filter(g => g.prop).map(g => cellOf(g.prop)).concat(M.goals.map(g => g.cell[1] * w + g.cell[0]), M._exitCell[1] * w + M._exitCell[0], cellOf(M.exit), cellOf(M.start), M._traps.map(cellOf)));
    const reach = () => { const d = new Uint8Array(w * M.h), q = [cellOf(M.start)]; d[q[0]] = 1; for (let i = 0; i < q.length; i++) for (let k = 0; k < 4; k++) { const n = q[i] + DX[k] + DY[k] * w; if (!d[n] && open(n) && !blk[n]) { d[n] = 1; q.push(n); } } return d; };
    const before = reach(), need = M.goals.map(g => g.cell[1] * w + g.cell[0]).concat(M._exitCell[1] * w + M._exitCell[0]).filter(c => before[c]), spots = [];
    const door = c => { for (let k = 0; k < 4; k++) { const n = c + DX[k] + DY[k] * w; if (open(n) && rid[n] !== rid[c]) return true; } return false; };
    for (let y = 1; y < M.h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const c = y * w + x, i = rid[c]; if (!open(c) || i < 0 || fixed.has(c) || RANK[M.rooms[i].kind] == null || door(c)) continue;
      for (let d = 0; d < 4; d++) {
        const f = c + DX[d] + DY[d] * w; if (open(c - DX[d] - DY[d] * w) || !open(f) || rid[f] !== i || blk[f]) continue;
        const lit = M.torches.some(t => t.nx === DX[d] && t.ny === DY[d] && Math.floor(t.x + t.nx * 0.5) === x && Math.floor(t.y + t.ny * 0.5) === y), corner = !open(c + DY[d] + DX[d] * w) || !open(c - DY[d] - DX[d] * w);
        spots.push({ x, y, c, d, f, i, s: RANK[M.rooms[i].kind] * 10 + (busy.has(i) ? 5 : 0) + (lit ? 2 : 0) + (corner ? 3 : 0) + (blk[c] ? 1 : 0) + (door(f) ? 2 : 0) + rng() });
      }
    }
    spots.sort((a, b) => a.s - b.s);
    for (const q of spots.slice(0, 40)) {
      const was = blk[q.c]; blk[q.c] = 1; const d = reach(); if (!d[q.f] || need.some(c => !d[c])) { blk[q.c] = was; continue; }
      M.props = M.props.filter(p => cellOf(p) !== q.c);
      const prop = { id: M.props.reduce((n, p) => Math.max(n, p.id || 0), 0) + 1, type: who.type, x: q.x + 0.5 - DX[q.d] * 0.12, y: q.y + 0.5 - DY[q.d] * 0.12, ang: Math.atan2(DY[q.d], DX[q.d]), state: '', enc: who.id, light: who.light };
      if (who.kind) Object.assign(prop, { kind: who.kind, i: who.i || 0, z: prop.y, done: false });      // left or fetched for a keeper (js/errands.js): nobody to talk to
      M.props.push(prop); M.goals.push({ type: who.kind ? 'errand' : 'encounter', room: q.i, cell: [q.x + DX[q.d], q.y + DY[q.d]], prop }); return prop;
    }
    return null;
  };

  /* what they say the n-th time: again is one text, or a list of which the last one stays, or an object by what he last answered: { index: text or [it worked, it did not], any: text for whoever has no text of his own }.
     did: what save.did has of him. met: open business, for whoever talks about how it began (story().told in js/data/encounters-again.js: [key or keys, the first time, afterwards]) */
  const byAnswer = a => !!a && typeof a === 'object' && !Array.isArray(a), story = () => MD.DATA.story || {};
  E.textOf = (spec, n, did, met) => {
    const told = met && ((story().told || {})[spec.id] || []).find(q => list(q[0]).every(k => met[k])), was = told && told[n > 1 ? 2 : 1]; if (was) return was;
    if (n > 1 && byAnswer(spec.again)) { const t = did >= 0 ? list(spec.again[did >> 1]) : []; return t.length ? t[t.length > 1 && !(did & 1) ? 1 : 0] : spec.again.any || spec.text; }
    const l = n > 1 ? list(spec.again) : []; return l.length ? l[Math.min(n - 2, l.length - 1)] : spec.text;
  };
  /* every text there is for the times after the first (tools) */
  E.texts = spec => (byAnswer(spec.again) ? Object.values(spec.again).reduce((l, t) => l.concat(t), []) : list(spec.again)).concat(...((story().told || {})[spec.id] || []).map(q => q.slice(1)));
  /* what an outcome leaves behind for good: Map(outcome -> keys), from story().marks = { id: { index: [keys if it worked, keys if not] } } */
  let marked = null; const marksOf = o => { if (!marked) { marked = new Map(); const M = story().marks || {}; for (const id in M) for (const i in M[id]) { const c = data()[id].choices[i]; if (M[id][i][0]) marked.set(c.win, M[id][i][0]); if (M[id][i][1] && c.lose) marked.set(c.lose, M[id][i][1]); } } return marked.get(o) || []; };
  /* js/meta.js: takes over what a stored save has of it. Answers that nobody could have given are dropped. What an old save plainly says about stories that go on is written down once */
  E.keep = function (raw, s) {
    const q = raw && raw.did, out = {}, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k); let any = false;
    if (byAnswer(q)) for (const id of Object.keys(q)) if (own(data(), id) && Number.isInteger(q[id]) && q[id] >= 0) { const c = data()[id].choices[Math.floor(q[id] / 2)]; if (c && (q[id] % 2 || c.odds != null)) { out[id] = q[id]; any = true; } } if (any) s.did = out;
    const met = s.met || {}; for (const k in met) if (k[0] === '@' && !(story().keys || []).includes(k)) delete met[k]; if (story().credit) story().credit(met);
  };

  E.attach = function (run, h) {
    const save = h.save, met = save.met && typeof save.met === 'object' ? save.met : (save.met = {}), hero = run.hero;
    const seen = {}, due = [], count = save.counters || {};
    let since = 0, rng = MD.rng(1), spec = null, after = null;
    const S = () => run.S, runs = save.runs || 0, f = () => run.floor, leftToUs = () => !!(run.autoMeet || run.autoDraft);

    /* ---------- amounts: everything is counted in ordinary kills of this floor, after your own bonuses ---------- */
    const marrow = k => cfg.marrowPerKill(f()) * k * S().marrowGain * (1 + Math.max(0, S().lightRadius - 1) * 0.1);
    const gold = k => cfg.goldPerKill(f()) * k * S().goldGain;
    const price = c => (c.goldPct ? Math.ceil(run.loot.gold * c.goldPct / 100) : c.gold ? Math.ceil(gold(c.gold)) : 0);

    /* how good is he at it? */
    const skill = id => { const r = save.disc && save.disc[id]; return r && r.l > 0 ? Math.floor(r.l) : 0; };

    /* ---------- conditions. Returns '' or the reason why not. secret: better left unsaid than shown as locked ---------- */
    function lacks(n) {
      if (!n) return '';
      const s = S(), fl = f(), life = hero.hp / hero.maxHp;
      if (n.stat && s[n.stat[0]] < n.stat[1]) return 'Needs ' + n.stat[1] + ' ' + MD.STATS[n.stat[0]].name.toLowerCase() + ', you have ' + Math.floor(s[n.stat[0]]);
      if (n.flask && hero.flask.n < 1) return 'Needs a full flask';
      if (n.floor && fl < n.floor) return 'Not this high up';
      if (n.top && fl > n.top || n.low && life > n.low || n.gold && run.loot.gold < gold(n.gold) || n.runs && runs < n.runs || n.deaths && (count.deaths || 0) < n.deaths || n.burials && !(save.burials >= n.burials) ||
        n.voc && !list(n.voc).includes(h.vocation) || n.weapon && !list(n.weapon).includes(h.weapon) || n.flag && !(met[n.flag] >= (n.times || 1)) || n.not && met[n.not] || n.did && !answered(n) || n.disc && skill(n.disc[0]) * 2 < n.disc[1]) return 'secret';
      if (n.disc && skill(n.disc[0]) < n.disc[1]) return 'Needs ' + nameOf('disciplines', n.disc[0]) + ' ' + n.disc[1] + ', you have ' + skill(n.disc[0]);      // from half of it on he may know
      return '';
    }
    /* what he said to this one the last time. won: only if it worked, or only if it did not */
    const last = id => (byAnswer(save.did) && save.did[id] >= 0 ? save.did[id] : -1), answered = n => { const d = last(spec.id); return d >= 0 && list(n.did).includes(d >> 1) && (n.won == null || !!n.won === !!(d & 1)); };
    function cannotPay(c) {
      if (!c) return '';
      const g = price(c);
      if (g && run.loot.gold < g || c.goldPct && run.loot.gold < 1) return 'Costs ' + MD.fmt(Math.max(1, g)) + ' gold, and you are carrying ' + MD.fmt(run.loot.gold);
      if (c.marrow && run.loot.marrow < marrow(c.marrow)) return 'Costs ' + MD.fmt(Math.ceil(marrow(c.marrow))) + ' marrow, and you are carrying ' + MD.fmt(run.loot.marrow);
      if (c.life && hero.hp <= hero.maxHp * c.life / 100) return 'Costs ' + c.life + '% of your life, which would be all of it';
      return '';
    }

    /* ---------- who is on this floor? ---------- */
    function weight(d) {
      const b = run.biome;
      if (seen[d.id] || d.only || d.in != null && d.in !== b || lacks(d.need)) return 0;
      return (met[d.id] && d.later || d.w) / (1 + 0.5 * Math.min(8, met[d.id] || 0));       // old faces turn up less often than new ones
    }
    function forFloor(fl) {
      expire();
      rng = MD.rng(hash(h.seed, fl * 131 + 7));
      if (fl % cfg.biomeFloors === 0 || fl < (runs < 1 ? 3 : runs < 4 ? 2 : 1)) return null;
      let d = null;
      const k = due.findIndex(q => fl >= q.floor && !seen[q.id]);
      if (k >= 0) d = data()[due.splice(k, 1)[0].id];
      if (!d) {
        if (E.force) d = data()[E.force];                          // tests and screenshots
        else {
          if (!rng.chance(T.chance[Math.min(since, T.chance.length - 1)])) { since++; return null; }
          const pool = Object.values(data()).filter(q => weight(q) > 0); if (pool.length) d = rng.weighted(pool, weight);
        }
      }
      if (!d) return null;
      since = 0; seen[d.id] = 1;
      return { id: d.id, type: 'enc_' + d.art, light: d.light || null };
    }

    /* ---------- saying what a choice does ---------- */
    const span = n => n === 'run' ? 'this descent' : n === 1 ? 'this floor' : n + ' floors';
    const modText = b => b[3].map(MD.Stats.text).join(', ').replace(/^./, c => c.toUpperCase()) + ' (' + span(b[2]) + ')';
    const lootOdds = kind => { const l = MD.Items && MD.Items.dropChances ? MD.Items.dropChances(f(), kind, S(), run.place === 'luggage' ? 2.4 : 1) : []; let p = 0; for (const x of l) p += x; return Math.max(1, Math.round(Math.min(1, p) * 100)); };
    function fightText(q) { const n = q.n || 1, d = MD.DATA.enemies[list(q.who)[0]]; return (q.rank === 'elite' ? 'Elite fight: ' : 'A fight: ') + (n > 1 ? n + ' of ' : '') + (q.name ? q.name.toLowerCase().replace(/^the /, 'the ') : d ? d.name.toLowerCase() : 'something local'); }
    const GRUDGE = ['#kicked', '#maudcross', '@skullagain', '@unioncross'], matters = k => Object.values(data()).some(e => [e.need].concat(e.choices.map(c => c.need)).some(n => n && n.flag === k));
    /* one line per effect, as [text, good] */
    function tell(o) {
      const l = [], up = (t, g) => l.push([t, g !== false]);
      if (!o) return l;
      if (o.marrow) up('+' + MD.fmt(marrow(o.marrow)) + ' marrow');
      if (o.gold) up('+' + MD.fmt(gold(o.gold)) + ' gold');
      if (o.boon != null) up(o.boon ? 'A random boon, ' + MD.RARITIES[o.boon].name + ' or better' : 'A random boon');
      if (o.draft) up('A boon of your choice');
      if (o.revive) up('Stand back up once more this descent');
      if (o.heal) up('Heal ' + Math.min(100, Math.round(o.heal * S().healPower)) + '%');
      if (o.ward) up('Ward worth ' + o.ward + '% of life');
      if (o.mana) up(o.mana >= 100 ? 'All mana back' : '+' + o.mana + '% mana');
      if (o.xp) up('+' + MD.fmt(cfg.xpPerKill(f()) * o.xp * S().xpGain) + ' experience');
      if (o.buff) up(modText(o.buff));
      if (o.loot) up(lootOdds(o.loot) + '% chance of gear');
      if (o.map) up('Map of the floor, traps and all');
      if (o.skip) up('Straight down to floor ' + (f() + 1));
      for (const c in o.learn || {}) if (trainee(c)) up('Trains ' + trainee(c).toLowerCase());
      const own = o.flag && MD.Exhume && MD.Exhume.flagText(o.flag); if (own) up(own);
      const kept = marksOf(o); if (o.next || o.flag && matters(o.flag) || kept.length) up('This will be remembered', !kept.concat(o.flag).some(k => GRUDGE.includes(k)));
      if (o.fight) up(fightText(o.fight), false);
      if (o.hurt) up('Lose ' + o.hurt + '% life', false);
      if (o.curse) up(modText(o.curse), false);
      return l;
    }
    const oddsOf = c => c.odds == null ? null : Math.round(MD.clamp(c.odds + helpOf(c), 1, 95));
    function helpOf(c) { if (!c.help) return 0; if (c.help.disc) { const l = skill(c.help.disc); return c.help.up * l / (l + T.discHalf); } const x = Math.max(0, S()[c.help[0]] - 5); return c.help[1] * x / (x + T.half); }
    function show(c, i) {
      const lack = lacks(c.need), why = lack || cannotPay(c.cost), k = c.cost || {}, cost = [], win = tell(c.win), lose = tell(c.lose), bad = l => l.filter(x => !x[1]).map(x => x[0]);
      if (price(k)) cost.push(MD.fmt(price(k)) + ' gold'); if (k.marrow) cost.push(MD.fmt(Math.ceil(marrow(k.marrow))) + ' marrow'); if (k.life) cost.push(k.life + '% life'); if (k.flask) cost.push('a flask');
      const by = c.help && c.help.disc, craft = MD.DATA.disciplines && MD.DATA.disciplines[by || c.need && c.need.disc && c.need.disc[0]], both = by ? win.map(x => x[0]).filter(t => lose.some(x => x[0] === t)) : [], own = l => l.filter(x => !both.includes(x[0]));      // what comes of it either way is said once
      const sure = c.odds == null, help = by ? craft && craft.name : c.help ? MD.STATS[c.help[0]].name : null;
      return { i, both, disc: craft ? { id: craft.id, name: craft.name, icon: craft.icon, level: skill(craft.id), plus: by ? Math.round(helpOf(c)) : null } : null, label: c.label, ok: !why, why: lack === 'secret' ? '' : why, secret: lack === 'secret', cost, odds: oddsOf(c), help, helped: Math.round(helpOf(c)),
        good: own(win).filter(x => x[1]).map(x => x[0]), bad: sure ? bad(win) : own(lose).length ? own(lose).map(x => x[0]) : ['Nothing'], badGood: !sure && own(lose).length > 0 && own(lose).every(x => x[1]), catch: sure ? [] : bad(win) };
    }

    /* ---------- a meeting ---------- */
    const fill = s => s.replace(/\{(\w+)\}/g, (m, k) => {
      const last = (save.history || []).filter(x => x.by).pop();
      return k === 'deaths' ? String(count.deaths || 0) : k === 'floor' ? String(f()) : k === 'killer' ? (!last ? 'something' : MD.DATA.enemies[last.by] ? nameOf('enemies', last.by).replace(/^(The|Somebody|Whoever) /, q => q.toLowerCase()).replace(/^(?!the |somebody |whoever )(.)/, (q, c) => (/[aeiou]/i.test(c) ? 'an ' : 'a ') + c.toLowerCase()) : 'something') : m;
    });
    function open(prop) {
      spec = data()[prop.enc]; if (!spec) { h.resume(prop); return; }
      met[spec.id] = (met[spec.id] || 0) + 1;
      // extra choices that do not apply stay unmentioned; ones a stat or a purse away are shown locked
      const all = spec.choices.map(show).filter(c => !c.secret), en = run.encounter = { id: spec.id, name: spec.name, art: spec.art, text: fill(E.textOf(spec, met[spec.id], last(spec.id), met)), biome: run.biome, prop, choices: all, idle: 0, t: 0, max: 0, result: null };
      let nth = 0; for (const k in met) if (k[0] !== '#' && k[0] !== '@') nth += +met[k] || 0;      // faces survive a burial, so this only ever grows
      en.read = nth <= T.firsts ? T.firstThink : T.think;                              // this one is counted already
      en.idle = sensible(en);
      run.state = 'encounter'; after = null;
      const gone = leftToUs() ? 2 : E.away(); en.away = gone;
      time(gone > 1 ? T.autoThink / Math.sqrt(speed()) : gone && en.read === T.think ? T.idleThink : en.read);      // a newcomer who holds still is reading
      if (h.live()) MD.bus.emit('meeting', { id: spec.id, prop });
      else hurry();
    }
    const speed = () => (MD.Known ? MD.Known.total(run, save, MD.Meta && MD.Meta.stats && (MD.Meta.save === save || run.guest) ? null : S().speedTier || 1) : MD.clamp(Math.min(save.prefs && save.prefs.speed || 1, S().speedTier || 1), 1, 5));
    function time(t) { const en = run.encounter; en.t = en.max = h.live() ? t : 0; }
    function hurry() { while (run.encounter && !run.ended) run.choose(run.encounter.result || !run.decide ? run.encounter.idle : run.decide(run.encounter)); }
    /* the content names a safe default. Hurt heroes take the first choice that cannot hurt them more. */
    function sensible(en) {
      const c = en.choices, at = c.findIndex(x => x.i === spec.idle), risky = x => { const s = spec.choices[x.i]; return !!(s.cost && s.cost.life || s.win && (s.win.hurt || s.win.fight) || s.lose && (s.lose.hurt || s.lose.fight)); };
      if (at >= 0 && c[at].ok && !(hero.hp < hero.maxHp * 0.45 && risky(c[at]))) return at;
      const safe = c.findIndex(x => x.ok && !risky(x)); return safe >= 0 ? safe : at >= 0 && c[at].ok ? at : Math.max(0, c.findIndex(x => x.ok));
    }

    run.choose = function (i) {
      const en = run.encounter; if (!en || run.ended) return false;
      if (en.result) { walkOn(); return true; }
      const shown = en.choices[i]; if (!shown || !shown.ok) return false;
      const c = spec.choices[shown.i], p = oddsOf(c), win = p == null || rng.chance(p), o = (win ? c.win : c.lose) || {};
      if (!byAnswer(save.did)) save.did = {}; save.did[spec.id] = shown.i * 2 + (win ? 1 : 0);
      pay(c.cost);
      const lines = tell(o);
      apply(o);
      if (run.ended) return true;
      en.result = { choice: i, win, text: fill(o.t || ''), lines: lines.map(l => ({ text: l[0], good: l[1] })), fight: !!o.fight, skip: !!o.skip };
      after = o; run.state = 'encounter';
      const gone = leftToUs() ? 2 : en.away && E.away(); time(gone > 1 ? T.autoLook / Math.sqrt(speed()) : gone ? T.idleLook : T.look);
      if (h.live()) MD.bus.emit('meetingdone', { id: en.id, choice: shown.i, outcome: win ? 'win' : 'lose' });
      return true;
    };
    function pay(c) {
      if (!c) return;
      const g = price(c); if (g) { run.loot.gold = Math.max(0, run.loot.gold - g); h.digits(); }
      if (c.marrow) run.loot.marrow = Math.max(0, run.loot.marrow - marrow(c.marrow));
      if (c.life) wound(c.life); if (c.flask) hero.flask.n = Math.max(0, hero.flask.n - 1);
    }
    /* a meeting can leave you on your last point of life, but it never takes it */
    function wound(pct) { const d = Math.min(hero.hp - 1, hero.maxHp * pct / 100); if (d > 0) { hero.hp -= d; hero.lastHit = run.time; if (run.took) run.took.gave += d / hero.maxHp; h.count('dmgTaken', d / hero.maxHp * 100); } }
    function hold(b, good) {
      const id = 'met_' + spec.id + (good ? '' : '_x'); h.addBuff(id, b[0], b[1], 1e6, b[3]);
      const q = hero.buffs.find(x => x.id === id); q.good = good; q._floors = b[2] === 'run' ? Infinity : b[2]; if (b[2] !== 'run') q.stacks = b[2];
    }
    function expire() {                          // called on every new floor
      let gone = false;
      for (let i = hero.buffs.length - 1; i >= 0; i--) { const b = hero.buffs[i]; if (!b._floors) continue; b.t = b.dur; if (--b._floors > 0) { if (b.stacks) b.stacks = b._floors; } else { hero.buffs.splice(i, 1); gone = true; } }
      if (gone) h.recompute();
    }
    function apply(o) {
      const p = run.encounter.prop, at = [p.x, p.y];
      if (o.buff) hold(o.buff, true); if (o.curse) hold(o.curse, false);
      if (o.heal) h.heal(hero.maxHp * o.heal / 100, 'meeting'); if (o.hurt) wound(o.hurt);
      if (o.mana) hero.mana = Math.min(hero.manaMax, hero.mana + hero.manaMax * o.mana / 100);
      if (o.ward) hero.ward = Math.max(hero.ward, Math.min(hero.wardMax + hero.maxHp, hero.ward + hero.maxHp * o.ward / 100));
      if (o.revive) hero.revives += o.revive;
      if (o.marrow) h.gainMarrow(cfg.marrowPerKill(f()) * o.marrow, at[0], at[1]);
      if (o.gold) h.gainGold(cfg.goldPerKill(f()) * o.gold);
      if (o.loot) h.rollLoot(o.loot, at[0], at[1]);
      if (o.boon != null) giveBoon(o.boon);
      if (o.draft) h.draft('meeting');
      if (o.map) h.reveal();
      for (const c in o.learn || {}) h.count(c, o.learn[c]);
      if (o.xp) h.gainXp(cfg.xpPerKill(f()) * o.xp);
      if (o.flag) met[o.flag] = (met[o.flag] || 0) + 1; for (const k of list(o.clear)) delete met[k]; for (const k of marksOf(o)) met[k] = (met[k] || 0) + 1;
      if (o.next) due.push({ id: o.next[0], floor: f() + o.next[1] });
    }
    function giveBoon(least) {
      const all = Object.values(MD.DATA.boons).filter(b => (run.boons[b.id] || 0) < (b.max || 1) && (!b.needs || S()[b.needs] > 0) && !b.bargain && (!MD.Boons || !MD.Boons.fits || MD.Boons.fits(b, run, S(), [])));
      const now = run.lasting ? run.lasting() : S(), use = MD.Boons && MD.Boons.full ? all.filter(b => !MD.Boons.full(b, now)) : all;      // nothing that is full for him already
      let pool = use.filter(b => b.rarity >= least); if (!pool.length) pool = use; if (!pool.length) pool = all; if (!pool.length) return;
      const b = rng.weighted(pool, q => ([100, 48, 20, 7, 1.8][q.rarity] || 1) * (q.w == null ? 1 : q.w));
      run.draft = { choices: [b.id], t: 1, max: 1, rerolls: 0, reason: 'meeting' }; run.pickBoon(0, { by: 'gift' });      // the sim's own way of handing one over
      run.encounter.gift = b.id;
    }
    function walkOn() {
      const en = run.encounter, o = after || {}; after = null; run.encounter = null;
      en.prop.state = o.fight || o.gone || spec.gone ? 'hidden' : 'done';
      h.resume(en.prop);
      if (o.skip) h.descend(en.prop);
      else if (o.fight) brawl(o.fight);
    }
    function brawl(q) {
      const all = MD.DATA.enemies, local = run.locals || Object.values(all).filter(e => e.biome === run.biome && !e.boss), who = list(q.who), defs = [];
      for (let i = 0; i < (q.n || 1); i++) defs.push(all[who[i % Math.max(1, who.length)]] || (local.length ? rng.weighted(local, e => e.weight || 1) : all.skeleton));
      h.ambush(defs, q.rank || '', (e, i) => { if (q.name) e.name = q.name; e.hp = e.maxHp *= q.hp || 1; e.dmg *= q.dmg || 1; e._reward *= q.pay || 1; });
    }
    /* dt in dungeon seconds. A reader gets real ones, however fast the dungeon is running. */
    function step(dt) {
      const en = run.encounter; if (!en) { run.state = 'walk'; return; }
      if (!h.live()) { hurry(); return; }
      if (leftToUs()) en.t = Math.min(en.t, en.result ? T.autoLook : T.autoThink);
      en.t -= dt / speed(); if (en.t <= 0) run.choose(en.result || !run.decide ? en.idle : run.decide(en));
    }
    /* called with every finished floor, before anybody walks on it */
    function populate(M, fl) { const who = forFloor(fl); if (who) E.place(M, who, rng); }
    return { populate, forFloor, open, step, weight };
  };
})(typeof window !== 'undefined' ? window : globalThis);
