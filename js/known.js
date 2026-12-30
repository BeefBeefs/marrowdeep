/* Marrowdeep, floors he knows: how often each floor was cleared, and how fast it goes because of that.
   A floor is cleared when he takes its stairs down (the last one when he wins). At MD.cfg.knownAt clears it goes at 2x, 3x, 4x and 5x by itself, only while he is on it, on top of the clock he chooses.
   Loads in Node, before js/sim.js and js/meta.js. The board and the plate: js/ui/known.js.

   save.cleared = { n: { floor: times }, at: { place id: { floor: times } } }      at: the places of the second prestige have floors of their own. Kept through deaths, burials and exhumations
   save.prefs.knownFloors: 'Known floors go faster', on from the start
   run.real = { d, s }      so many dungeon seconds of this descent took at least so many real ones
   MD.Known = { both(own, floor), own(save, tier), floor(run, save), total(run, save, tier), step(times), next(times), times(run, save), any(save),
     down(run, save, live), tick(run, dt, save, tier), least(run, time, save), fresh(), clean(raw, save) }
   Bus: 'known' { floor, place, speed, times }, when a floor has just reached a step */
(function (root) {
  'use strict';
  const MD = root.MD, cfg = MD.cfg, K = MD.Known = {}, TOP = 5, isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const whole = v => (typeof v === 'number' && isFinite(v) && v >= 1 ? Math.floor(Math.min(v, 1e9)) : 0), on = s => !(isObj(s.prefs) && s.prefs.knownFloors === false);
  /* a visit (js/guest.js) runs on a copy of the save: what he sets meanwhile is in the real one */
  const mine = (run, s) => (s && !(run && run.guest) || !MD.Meta ? s : MD.Meta.save) || {};

  /* ================= the speed ================= */
  /* the only place where the two are put together */
  K.both = (own, floor) => MD.clamp((own > 1 ? own : 0) + (floor > 1 ? floor : 0), 1, TOP * 2);      // added: 2x and 3x are 5x. 1x is no hurry at all and adds nothing
  K.step = n => 1 + cfg.knownAt.filter(q => n >= q).length;
  K.next = n => cfg.knownAt.find(q => n < q) || 0;
  K.own = function (s, tier) { s = mine(null, s); return MD.clamp(Math.min(s.prefs && s.prefs.speed || 1, Math.floor(tier == null ? MD.Meta.stats().speedTier : tier)), 1, TOP); };
  const book = (s, place) => (!isObj(s.cleared) ? null : place ? isObj(s.cleared.at) && s.cleared.at[place] : s.cleared.n) || {};
  K.times = (run, s) => (run ? whole(book(mine(run, s), run.place)[run.floor]) : 0);
  K.floor = (run, s) => (run && on(mine(run, s)) ? K.step(K.times(run, s)) : 1);
  /* how many dungeon seconds go into a real one right now. tier: the fastest his own clock may go, asked of js/meta.js if it is not given */
  K.total = (run, s, tier) => K.both(K.own(mine(run, s), tier), K.floor(run, s));
  /* is there a floor that goes faster by itself? Then the board is shown, also to somebody without a clock of his own */
  K.any = function (s) { s = mine(null, s); if (!on(s) || !isObj(s.cleared)) return false; const some = l => { for (const f in l) if (l[f] >= cfg.knownAt[0]) return true; return false; }; return some(s.cleared.n) || Object.values(s.cleared.at || {}).some(some); };

  /* ================= counting ================= */
  /* he is on his way down from this floor (js/sim.js), or has won on it (js/meta.js) */
  K.down = function (run, s, live) {
    if (!run || run.guest || !isObj(s) || !whole(run.floor)) return; if (!isObj(s.cleared) || !isObj(s.cleared.n) || !isObj(s.cleared.at)) s.cleared = K.fresh();
    const l = run.place ? s.cleared.at[run.place] || (s.cleared.at[run.place] = {}) : s.cleared.n, n = l[run.floor] = whole(l[run.floor]) + 1, v = K.step(n); if (live && on(s) && v > K.step(n - 1)) MD.bus.emit('known', { floor: run.floor, place: run.place || null, speed: v, times: n });
  };
  /* every tick of a descent: the real time in it, over floors of different speed. js/meta.js pays absence by it */
  K.tick = function (run, dt, s, tier) { const r = run.real || (run.real = { d: 0, s: 0 }); r.d += dt; r.s += dt / K.total(run, s, tier); };
  /* the least real time a descent of so many dungeon seconds can have taken. What nobody has counted goes at the speed of now */
  K.least = function (run, time, s) { const r = isObj(run.real) && run.real.d > 0 && run.real.s >= 0 ? run.real : { d: 0, s: 0 }, k = r.d > time ? time / r.d : 1; return r.s * k + Math.max(0, time - r.d) / K.total(run, s); };

  /* ================= the save ================= */
  K.fresh = () => ({ n: {}, at: {} });
  const tidy = l => { const o = {}; if (isObj(l)) for (const f of Object.keys(l)) if (/^[1-9]\d{0,3}$/.test(f) && whole(l[f])) o[f] = whole(l[f]); return o; };
  /* a save from before anybody counted: all the floors he ever went down from, spread over those he has seen, falling evenly towards the deepest. None can have been cleared more often than he went down */
  function guess(s) {
    const n = {}, top = Math.min(whole(s.maxFloorEver), 9999), all = whole(s.totals && s.totals.floors), sum = top * (top + 1) / 2; for (let f = 1; f <= top; f++) { const v = Math.min(whole(s.runs), Math.floor(all * (top - f + 1) / sum)); if (v > 0) n[f] = v; } return { n, at: {} };
  }
  /* called by the save cleaner in js/meta.js, once totals, runs and maxFloorEver are clean */
  K.clean = function (raw, s) {
    if (!isObj(raw) || !isObj(raw.n)) return guess(s); const at = {}, P = MD.Exhume && MD.Exhume.PLACES; if (isObj(raw.at)) for (const id of Object.keys(raw.at)) if (!P || Object.prototype.hasOwnProperty.call(P, id)) { const l = tidy(raw.at[id]); if (Object.keys(l).length) at[id] = l; }
    return { n: tidy(raw.n), at };
  };
})(typeof window !== 'undefined' ? window : globalThis);
