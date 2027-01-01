/* Marrowdeep, whom he hits first: one standing order, prefs.first, 'weakest' unless he was told otherwise (js/meta.js: M.setFirst). It may be changed at any time.
   js/sim.js asks MD.First.pick only when a new one has to be chosen and the order is not 'weakest'. A click on an enemy goes before it, and he finishes the one he has begun.
   No dice and no state in here: the same crowd gets the same answer, watched or not. Whoever says nothing special about the crowd goes for the weakest. */
(function (root) {
  'use strict';
  const MD = root.MD, F = MD.First = {};
  const life = e => e.hp + (e.shield || 0), on = (e, id) => !!(e.status && e.status[id] && e.status[id].t > 0), has = (e, t) => !!(e._f && e._f[t]);
  const HELPS = ['guarding', 'rallying', 'mending', 'summoner'], MARKS = ['bleed', 'burn', 'poison', 'chill', 'shock', 'rot' /* frost and shadow that last */];
  /* good: who goes first, in plain words. rank: who goes first, the higher the sooner. big: the most life left instead of the least */
  F.ORDERS = {
    weakest: { name: 'Weakest', good: 'Least life left first.' },
    strongest: { name: 'Strongest', good: 'Most life left first.', big: true },
    busy: { name: 'Most dangerous', good: 'Enemies winding up first, then summoners, then exploding ones, then the weakest.', rank: e => (e.move ? 3 : has(e, 'summoner') ? 2 : has(e, 'exploding') ? 1 : 0) },
    fresh: { name: 'No ailment', good: 'Enemies without an ailment first.', rank: e => (MARKS.some(m => on(e, m)) ? 0 : 1) },
    helpful: { name: 'Supporters', good: 'Enemies that guard, rally, heal or summon first.', rank: e => (e.scene === 'lead' || HELPS.some(t => has(e, t)) ? 1 : 0) }
  };
  F.clean = id => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(F.ORDERS, id) ? id : 'weakest');
  /* open: those he can reach now. Returns one of them, or null when there is nobody. Ties go to the lowest uid */
  F.pick = function (open, run, S, first) {
    const o = F.ORDERS[F.clean(first)]; let b = null, br = 0, bl = 0;
    for (const e of open || []) {
      const r = o.rank ? o.rank(e) : 0, l = o.big ? -life(e) : life(e);
      if (!b || r > br || r === br && (l < bl || l === bl && e.uid < b.uid)) { b = e; br = r; bl = l; }
    }
    return b;
  };
})(typeof window !== 'undefined' ? window : globalThis);
