/* Marrowdeep, whom he hits first: one standing order, prefs.first, 'weakest' unless he was told otherwise (js/meta.js: M.setFirst). It may be changed at any time.
   js/sim.js asks MD.First.pick only when a new one has to be chosen and the order is not 'weakest'. A click on an enemy goes before it, and he finishes the one he has begun.
   No dice and no state in here: the same crowd gets the same answer, watched or not. Whoever says nothing special about the crowd goes for the weakest. */
(function (root) {
  'use strict';
  const MD = root.MD, F = MD.First = {};
  const life = e => e.hp + (e.shield || 0), on = (e, id) => !!(e.status && e.status[id] && e.status[id].t > 0), has = (e, t) => !!(e._f && e._f[t]);
  const HELPS = ['guarding', 'rallying', 'mending', 'summoner'], MARKS = ['bleed', 'burn', 'poison', 'chill', 'shock', 'rot' /* frost and shadow that last */];
  /* line: what he thinks of it. good: what it is good for, in plain words. rank: who goes first, the higher the sooner. big: the most life left instead of the least */
  F.ORDERS = {
    weakest: { name: 'The weakest', line: 'One fewer is one fewer.', good: 'Fewer hands on you, soonest. Right for most crowds.' },
    strongest: { name: 'The strongest', line: 'Get the big one over with.', good: 'You stay under fire for longer, but a single heavy blow is not wasted on somebody small.', big: true },
    busy: { name: 'Whoever is up to something', line: 'You know the look by now.', good: 'Goes for a wind-up first, then for those who call others and those who burst. With none of them about, the weakest.', rank: e => (e.move ? 3 : has(e, 'summoner') ? 2 : has(e, 'exploding') ? 1 : 0) },
    fresh: { name: 'Somebody new', line: 'Spread it about.', good: 'Goes for whoever is not yet bleeding, burning, poisoned, chilled or shocked. Good with wounds that go on without you.', rank: e => (MARKS.some(m => on(e, m)) ? 0 : 1) },
    helpful: { name: 'The helpful one', line: 'Nobody likes him. They just need him.', good: 'Goes for whoever guards, cheers on, patches up or calls the others. With none of them about, the weakest.', rank: e => (e.scene === 'lead' || HELPS.some(t => has(e, t)) ? 1 : 0) }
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
