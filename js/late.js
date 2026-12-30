/* Marrowdeep, the back page of the rites (js/data/late.js): opens when all 24 rites are complete and stays open for good, also after an exhumation. Two of six for one life, chosen afresh after every burial,
   changeable until somebody goes down. Loads in Node, after js/guest.js. The rules hang on to a descent through the joint of js/sim.js (MD.Extras); their dice are none.
   save.late = { open: 1 once the page has opened, now: [ids, two at most] of this life, was: [ids] of the life before, shut: 1 as soon as this life has been down, told: 1 when he was told that a place is empty }
   MD.Late = { list(), get(id), fresh(), clean(raw, save), open(), shut(), asks() -> may he choose now, now() -> [rites], was() -> [rites], take(id) -> bool (takes it or puts it back), again() -> how many of the last two he took, song() -> ability }
   run.late = [ids] in force in this descent, run.unread = envelopes not opened. A visit to the last door (js/guest.js) has none of it.
   Bus: change { what: 'late' }, late { open } when the page opens, late { empty: n } when he goes down with n places empty and has not been told in this life. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA, R = D.late, C = D.lateCfg, M = MD.Meta, L = MD.Late = {}, FOREVER = 1e6; if (!R || !M) return;
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v), has = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(R, id), ids = l => (Array.isArray(l) ? [...new Set(l.filter(has))].slice(0, C.most) : []);
  L.list = () => Object.values(R); L.get = id => (has(id) ? R[id] : null);
  const full = rites => Object.values(D.sigils).every(s => isObj(rites) && rites[s.id] >= (s.max || 1)), been = s => s.maxFloorThisLife > 0 || (s.history || []).length > 0;
  L.fresh = () => ({ open: 0, now: [], was: [], shut: 0, told: 0 });
  /* a book that was full before there was a back page opens it as well, and so does one that was full when he was dug up */
  L.clean = function (raw, s) { const l = L.fresh(), o = isObj(raw) ? raw : {}; l.open = o.open || s && (full(s.rites) || full(s.riteWas)) ? 1 : 0; if (!l.open) return l; l.now = ids(o.now); l.was = ids(o.was); l.shut = o.shut || s && been(s) ? 1 : 0; l.told = o.told ? 1 : !o.open && l.shut ? -1 : 0; return l; };
  const mine = () => (isObj(M.save.late) ? M.save.late : (M.save.late = L.fresh()));
  L.open = () => !!mine().open; L.shut = () => !!mine().shut || been(M.save); L.asks = () => L.open() && !L.shut();
  L.now = () => (L.open() ? ids(mine().now).map(id => R[id]) : []); L.was = () => ids(mine().was).map(id => R[id]);
  const said = () => { M.invalidate(); MD.bus.emit('change', { what: 'late' }); M.persist(); };
  L.take = function (id) { if (!has(id) || !L.asks()) return false; const l = mine(), i = l.now.indexOf(id); if (i >= 0) l.now.splice(i, 1); else if (l.now.length >= C.most) return false; else l.now.push(id); said(); return true; };
  L.again = function () { const l = mine(); if (!L.asks() || l.now.length || !l.was.length) return 0; l.now = ids(l.was); said(); return l.now.length; };
  /* which ability the only song is: what lies in the first slot, else the first he has */
  const first = (list, s) => { const id = s && Array.isArray(s.loadout) ? s.loadout[0] : null; return list.find(a => (a.id || a) === id) || list[0] || null; };
  L.song = () => first(M.kit ? M.kit() : [], M.save);

  function opens() { const l = mine(); if (l.open || !full(M.save.rites)) return; l.open = 1; l.shut = l.told = been(M.save) || M.live() ? 1 : 0; MD.bus.emit('late', { open: true }); M.persist(); }
  MD.bus.on('change', d => { if (d && d.what === 'rites') opens(); });
  for (const k of ['bury', 'exhume']) { const real = M[k]; M[k] = function () { const n = real.apply(M, arguments); if (!n) return n; const l = mine(); if (l.now.length) l.was = ids(l.now); l.now = []; l.shut = l.told = 0; if (l.open) { said(); M.persist(true); } return n; }; }
  const start = M.startRun; M.startRun = function () {
    if (MD.Guest && MD.Guest.now()) return start.apply(M, arguments);
    const run = start.apply(M, arguments), l = mine(), empty = l.open ? C.most - L.now().length : 0; l.shut = 1; if (l.told < 0) { l.told = 1; MD.bus.emit('late', { open: true }); } else if (empty && !l.told) MD.bus.emit('late', { empty }); return run;
  };
  /* what they weigh for the whole descent stands in the list of sources, so that the Hero page can account for it. A visitor does without */
  const sources = M.sources; let seen = null;
  M.sources = function () { const l = sources.call(M); if (l === seen) return l; seen = l; for (const r of L.now()) if (r.mods.length) l.push({ label: r.name, group: 'The back page', mods: r.mods, id: r.id, late: true }); return l; };
  if (MD.Guest) { const G = MD.Guest, own = l => l.filter(s => !s.late), begin = G.begin, shown = G.shown; G.begin = (l, kit) => begin.call(G, own(l), kit); G.shown = (run, l) => shown.call(G, run, own(l)); }

  /* ================= down there ================= */
  const great = e => e.boss || e.champion || e.office || e._pace || e.errand || e.owner;
  const landing = run => !!(run.deep && run.deep.landing), tell = (api, word, uids, sound) => { if (api.live()) api.emit('company', { way: 'late', word, uids: uids || null, sound }); };
  const RULES = L.RULES = {
    /* they come where he stands, lying down, and get up. Nobody twice, nobody great, no halves and no helpers, and nobody who only fell over at the sight of him */
    soil(run, api) {
      let fell = [];
      return {
        floor() { fell = []; },
        kill(e, info) { if (great(e) || e._again || e._half || e.leaves || !(e._reward >= 1) || info && info.src === 'known') return; fell.push({ d: e._d, name: e.name, hp: e.maxHp, dmg: e.dmg, pay: e._reward, speed: e._speed, ruled: e._ruled }); },
        over() {
          const l = fell.splice(0).slice(0, C.soil.most), up = []; if (!l.length || landing(run)) return;
          api.ambush(l.map(o => o.d), '', (e, i) => { const o = l[i]; e._again = true; e.name = o.name; e.hp = e.maxHp = o.hp * C.soil.life / 100; e.dmg = o.dmg; e._speed = o.speed; if (o.ruled) e._ruled = true; e._reward = o.pay * C.soil.pay / 100; e._finds = 0; e.pose = 'lying'; e.idle = C.soil.down; up.push(e.uid); }); if (up.length) tell(api, 'not deep enough', up, 'latch');
        }
      };
    },
    /* run.home: js/meta.js pays the last rites although he is alive */
    supper(run, api) {
      let low = false; const leave = run.leave;
      run.leave = function () { if (!run.ended && !run.home) { run.home = true; const k = 1 + C.supper.more / 100; run.loot.marrow *= k; run.loot.gold *= k; } return leave.apply(run, arguments); };
      return { floor() { low = false; }, tick() {
        const h = run.hero; if (h.hp < h.maxHp * C.supper.at / 100) low = true; if (!low || run.state !== 'stairs' || run.turned || run.won) return; low = false;
        tell(api, 'home for supper'); run.leave();
      } };
    },
    /* a clock of its own: seconds spent fighting, begun anew for each fight. It never kills, and what stands on a landing keeps its own time */
    bell(run, api) {
      let t = 0; const ID = 'late_bell', off = () => { t = 0; api.drop(ID); };
      return {
        fight() { t = 0; }, over: off, floor: off,
        tick(dt) {
          if (run.state !== 'combat' || run.turned) return; const l = api.act(); if (!l.length || l.some(e => e._pace)) return; t += dt; const left = C.bell.every - t;
          if (left <= 0) {
            t = 0; const k = C.bell.takes / 100; tell(api, 'it tolls', null, 'toll'); for (const e of l) if (!e.dead && !e.phased && e.hp > 0) api.damage(e, e.hp * k, { type: 'phys', of: 'other', src: 'dot' }); if (run.ended) return;
            const h = run.hero; api.hurt(h.hp * k, { id: 'bell', name: 'The passing bell' }); if (run.ended) return;
          }
          api.badge(ID, R.bell.name, R.bell.icon, C.bell.every); const b = run.hero.buffs.find(q => q.id === ID); if (b) b.t = Math.max(0.06, C.bell.every - t);
        }
      };
    },
    /* the others are out of hand for good: hid keeps js/sim.js from using what is no longer in the list */
    song(run, api) {
      const h = run.hero, one = first(h.abilities, api.save); if (!one) return null; for (const a of h.abilities) if (a !== one) a.hid = true; h.abilities.splice(0, h.abilities.length, one);
      return { cast(a, echo) { if (!echo && a === one) api.invoke(a, true); } };
    },
    /* run.sealed keeps the envelopes shut, js/sim.js (walk) */
    will(run, api) {
      const ID = 'late_will'; let shown = -1, start = 0;
      return {
        floor() { start = start || run.floor; run.sealed = run.floor === start || run.floor % (run.place ? 5 : C.will.floors) !== 0; },
        tick() { const n = run.sealed && run.envelopes ? run.envelopes() : 0; if (n === shown) return; shown = n; run.unread = n; if (!n) return void api.drop(ID); api.badge(ID, R.will.name, R.will.icon, FOREVER); const b = run.hero.buffs.find(q => q.id === ID); if (b) b.stacks = n; }
      };
    },
    /* he walks out of the light, and only then is he gone. Nobody goes who would leave the room empty. A boss stays where he is and does nothing for a while (idle): he can be hit, that is what the money was for */
    word(run, api) {
      let him = null, t = 0;
      return {
        floor() { him = null; },
        fight(pack) {
          him = null; if (run.turned || landing(run)) return; const l = pack.filter(e => !e.dead && !e.phased); if (l.some(e => e._again || e._pace)) return; const pays = (e, n) => { const g = MD.cfg.goldPerKill(e.floor) * api.S().goldGain * n; if (!(g > 0 && run.loot.gold >= g)) return false; run.loot.gold -= g; return true; };
          const top = l.find(e => e.boss || e.champion); if (top) { if (!(top.idle > 0) && pays(top, C.word.boss)) { top.idle = C.word.blind; tell(api, 'looks the other way', [top.uid], 'rattle'); } return; } if (l.length < 2 || l.some(great)) return;
          const e = l.reduce((a, b) => (b.maxHp > a.maxHp ? b : a)); if (!pays(e, C.word.kills * Math.max(1, e._reward))) return; him = e; t = C.word.away; const [x, y] = api.stand(), M = api.map(), open = (a, b) => { const c = Math.floor(b) * M.w + Math.floor(a); return M.cells[c] === 0; };
          let k = 1; while (k < 2 && open(x + (e.home.x - x) * (k + 0.2), y + (e.home.y - y) * (k + 0.2))) k += 0.2;
          e.phased = true; e._phaseT = t + 1; e.idle = t + 1; e.pose = ''; e._paid = true; api.send(e, x + (e.home.x - x) * k, y + (e.home.y - y) * k, t); tell(api, 'paid', [e.uid], 'rattle');
        },
        tick(dt) { if (!him || (t -= dt) > 0) return; const e = him; him = null; if (e.dead) return; e.leaves = true; e.dead = true; e.active = false; e.phased = false; e.deadT = run.time; api.gainMarrow(MD.cfg.marrowPerKill(e.floor) * Math.max(1, e._reward), e.x, e.y); if (run.hero.target === e.uid) run.hero.target = null; }
      };
    }
  };
  /* one part for each, so that one that breaks does not take the other along */
  for (const id of Object.keys(R)) (MD.Extras = MD.Extras || []).push({ id: 'late_' + id, attach(run, api) {
    const l = api.save && isObj(api.save.late) ? api.save.late : null; if (!l || !l.open || run.guest || !ids(l.now).includes(id)) return null; (run.late = run.late || []).push(id); return RULES[id](run, api);
  } });
})(typeof window !== 'undefined' ? window : globalThis);
