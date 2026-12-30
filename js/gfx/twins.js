/* No two of a crowd alike: which way round an ordinary creature stands, and how tall it is. Looks only, the sim knows nothing of it.
   MD.Twins.of(e, run) -> { face: 1 as painted | -1 the other way round, tall: 0.95 .. 1.05 }, the same object for as long as he lives.
   The first of a kind in a crowd stands as his number says, the next one of that kind the other way round, and so on. Bosses and wardens stay as they are painted.
   js/gfx/renderer.js (newVis), js/gfx/flat.js and the life bars in js/ui/hud.js all ask here, so that they agree. */
(function (root) {
  'use strict';
  const MD = root.MD = root.MD || {}, T = MD.Twins = {}, AS_PAINTED = { face: 1, tall: 1 };
  /* never the other way round: they have words, numbers or a letter on them. A new creature with writing on it, or a thing somebody holds, belongs in here */
  const set = s => new Set(s.split(' '));
  T.READS = set('pawn taxman parish_sleeper museum_mummy petscorner_tortoise petscorner_hamster cellars_cask cellars_spirit bakery_flour glasshouse_seeds undersides_feet undersides_worm waitinglist_angel waitinglist_mason ' +
    'waitinglist_ticket waitinglist_bust luggage_trunk luggage_hatbox luggage_porter');
  T.HELD = set('scene_sheet sp_tag sp_ticket sp_ticket1 sp_ticket2 sp_ticket3');      // these keep their picture, only the hand is the other one
  /* 0 .. 1 out of his number, so that nobody's dice are touched */
  const share = (uid, salt) => { let h = 2166136261 ^ salt; for (const c of String(uid)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
  const looks = new WeakMap(); let floor = '', last = new Map();
  function meet(e) {
    if (e.boss || e.champion) { looks.set(e, AS_PAINTED); return; }
    const key = e._pack + '/' + e.id, before = last.get(key), face = T.READS.has(e.id) ? 1 : before ? -before : share(e.uid, 1) < 0.5 ? -1 : 1; last.set(key, face); looks.set(e, { face, tall: 0.95 + share(e.uid, 2) * 0.1 });
  }
  /* everybody on the floor in the order they stand in, whoever is asked about first */
  T.of = function (e, run) {
    let l = looks.get(e); if (l) return l; const f = run ? run.seed + '/' + run.floor : ''; if (f !== floor) { floor = f; last = new Map(); }
    if (run && run.enemies) for (const o of run.enemies) if (!looks.has(o)) meet(o); if (!looks.has(e)) meet(e); return looks.get(e);
  };
})(typeof window !== 'undefined' ? window : globalThis);
