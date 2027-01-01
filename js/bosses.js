/* How the bosses fight, and the wardens in office. The words are in js/data/bosses.js and js/data/wardens.js, the blows themselves are dealt by js/sim.js, which calls begin() when a fight starts and step() on every tick.
   Loads after js/data/bosses.js, js/data/wardens.js and before js/sim.js, also in Node.

   The one rule: a move never makes a boss hit harder on average, it only gathers his blows. All of it is counted in seconds of ordinary blows, so it holds for any speed, floor or armour:
     a cycle of EVERY = 9 s used to be worth 9 s of blows. The heavy one is worth share x 9 of them. He is busy with it for WIND = 1.6 s and as long as it lasts, and strikes no other blow then.
     In the rest of the cycle his ordinary blows are worth   plain = (cycle - share x 9) / (cycle - busy)   each, and   share x 9 + plain x (cycle - busy) = cycle   as before.
     slam, first half:  heavy 0.40 x 9 = 3.6 s of blows (about two of them at once), plain (9 - 3.6) / (9 - 1.6) = 0.730,      3.6 + 0.730 x 7.4 = 9
     slam, second half: the same blow every 6.75 s,                                  plain (6.75 - 3.6) / (6.75 - 1.6) = 0.612, 3.6 + 0.612 x 5.15 = 6.75
     breath, first half: 0.50 x 9 = 4.5 s in four beats, busy 1.6 + 2 s,             plain (9 - 4.5) / (9 - 3.6) = 0.833,       4.5 + 0.833 x 5.4 = 9
     call deals nothing itself (share 0), so his own blows in between are worth more: 9 / 7.4 = 1.216. It replaces the trait 'summoner' of those who use it: that sent one helper every 7 s, 1.29 a cycle.
     Two with half a life are there for one and a half times as long as one with a whole one, so each may hit with at most 1.286 / 1.5 = 0.857 of its blow.
     They come both at once and not one by one, so in real fights 0.72 is what comes out even; three quarters of that once they come every 6.75 s.
   tools/bosses-test.js measures it.

   e.move = { shape, name, t: 0..1 of the wind-up, type } while it is announced, else null. e.half: true from half life on, for good.
   Bus: 'bossmove' { uid, shape, name, type, phase: 'wind' | 'hit' | 'broken', hits }   'hit' is told once, as the first blow falls. hits: blows to come (volley 3, breath 4 beats half a second apart), helpers for a call
        'bosssay' { uid, text, when: 'hello' }, shown only with MD.cfg.quips (js/ui/hud.js)   'bosshalf' { uid, turn }
   Every blow of a move is also an ordinary 'hit' on the hero with heavy: true and move: shape.

   Wardens: e.office = { id, title, wears, hello, heavy | null } is used in place of the boss's entry. Life, blows and pay are those of any warden, the move only gathers them.
   At the bottom of the file: who gets which office. */
(function (root) {
  'use strict';
  const MD = root.MD, B = MD.Bosses = {}, D = MD.DATA;
  const EVERY = B.EVERY = 9, FIRST = B.FIRST = 5, WIND = B.WIND = 1.6, SOONER = B.SOONER = 0.75;      // seconds between two moves, before the first one, of warning, and the share of EVERY that is left from half life on
  B.HOLD = 0.8; B.HOLD_GAP = 20;                                                                     // he holds on for this long, and never twice within that
  /* share: of what he deals in a cycle. blows: how many it comes in, gap: seconds between them, lead: seconds before the first */
  const SHAPES = B.SHAPES = {
    slam: { share: 0.4, blows: 1, gap: 0, lead: 0 }, sweep: { share: 0.36, blows: 1, gap: 0, lead: 0 }, volley: { share: 0.42, blows: 3, gap: 0.25, lead: 0 },
    breath: { share: 0.5, blows: 4, gap: 0.5, lead: 0.5 }, grab: { share: 0.36, blows: 1, gap: 0, lead: 0 }, call: { share: 0, blows: 0, gap: 0, lead: 0 }
  };
  B.CALL = { n: 2, hp: 0.5, dmg: 0.72, pay: 0.2 };                                                   // helpers, their life and blows as a share of an ordinary one of the place, what each is worth

  B.of = id => { const l = D.bosses; return l && Object.prototype.hasOwnProperty.call(l, id) && SHAPES[l[id].heavy.shape] ? l[id] : null; };
  /* { every, busy, heavy (seconds of ordinary blows), plain (what an ordinary blow is worth) } */
  B.plan = function (shape, half) {
    const s = SHAPES[shape], every = EVERY * (half ? SOONER : 1), busy = WIND + s.lead + Math.max(0, s.blows - 1) * s.gap, heavy = s.share * EVERY;
    return { every, busy, heavy, plain: (every - heavy) / (every - busy) };
  };

  const IDLE = { share: 0, blows: 0, gap: 0, lead: 0 }, NEVER = { every: Infinity, busy: 0, heavy: 0, plain: 1 };      // somebody who has words but no move: every blow of his is an ordinary one
  /* api (js/sim.js): live(), emit(event, data), blow(e, k, move) one blow worth k ordinary ones, hold(e) -> did it take hold?, scatter() the dead at his side, call(e, o) -> helpers that came, now() */
  B.begin = function (e, api) {
    const d = !e._mv && (e.office || e.boss && B.of(e.id)); if (!d) return; const h = d.heavy && SHAPES[d.heavy.shape] ? d.heavy : null, hello = e._hello || d.hello;
    e.move = null; e.half = false; e._mv = { d, s: h ? SHAPES[h.shape] : IDLE, plan: h ? B.plan(h.shape, false) : NEVER, cd: h ? FIRST : Infinity, t: 0, left: 0, wait: 0, k: 0, held: -99, o: null };
    if (api.live() && hello) api.emit('bosssay', { uid: e.uid, text: hello, when: 'hello' });
  };
  const tell = (e, api, phase, hits) => { if (api.live()) { const v = e._mv, h = v.d.heavy; api.emit('bossmove', { uid: e.uid, shape: h.shape, name: h.name, type: e.type, phase, hits }); } };
  /* one tick of his. dt is his own time (cold slows it), rate his blows a second just now. true: he is busy and strikes no ordinary blow */
  B.step = function (e, dt, rate, api) {
    const v = e._mv; if (!v) return false;
    if (!e.half && e.hp < e.maxHp / 2) {
      e.half = true; if (v.plan !== NEVER) v.plan = B.plan(v.d.heavy.shape, true); v.cd *= SOONER;
      if (api.live()) api.emit('bosshalf', { uid: e.uid, turn: v.d.turn });
    }
    if (v.left > 0) { v.wait -= dt; strike(e, api); return true; }
    if (e.move) {
      v.t += dt; e.move.t = Math.min(1, v.t / WIND); if (v.t < WIND - 1e-9) return true;
      const h = v.d.heavy; e.move = null; v.cd = v.plan.every - v.plan.busy;
      if (h.shape === 'call') { const c = B.CALL; tell(e, api, 'hit', api.call(e, { n: c.n, hp: c.hp, dmg: c.dmg * (e.half ? SOONER : 1), pay: c.pay })); return true; }
      tell(e, api, 'hit', v.s.blows); v.left = v.s.blows; v.wait = v.s.lead; v.k = v.plan.heavy * rate / v.s.blows; v.o = { shape: h.shape };
      strike(e, api); return true;
    }
    v.cd -= dt; if (v.cd > 1e-9) return false;
    /* broken once: this time he digs his heels in and sees it through. Somebody who stuns all day would never meet a move otherwise */
    if (v.broke) { v.broke = false; e._stunOk = Math.max(e._stunOk || 0, api.now() + v.plan.busy * 1.5); }
    v.t = 0; e.move = { shape: v.d.heavy.shape, name: v.d.heavy.name, t: 0, type: e.type }; tell(e, api, 'wind', v.s.blows || B.CALL.n); return true;
  };
  function strike(e, api) {
    const v = e._mv, shape = v.d.heavy.shape;
    while (v.left > 0 && v.wait <= 1e-9 && !e.dead) {
      v.left--; v.wait += v.s.gap; if (shape !== 'breath') v.o = { shape };      // out of the way of a breath is out of the way of all of it; three quick ones are three chances
      const took = api.blow(e, v.k, v.o); v.o.again = true;
      if (shape === 'sweep') api.scatter();
      if (shape === 'grab' && took > 0 && api.now() - v.held >= B.HOLD_GAP && api.hold(e)) v.held = api.now();
    }
  }
  /* stunned: whatever he was about to do comes to nothing, and he starts over. The one after that cannot be broken */
  B.stop = function (e, api) {
    const v = e._mv; if (!v || !e.move && !(v.left > 0)) return;
    v.broke = true; e.move = null; v.left = 0; v.cd = v.plan.every - WIND; tell(e, api, 'broken', 0);
  };

  /* ---------- who holds which office ---------- */
  const PLAIN = 10, EASY = 20;                          // above this floor an office comes without a move, above that one only with something quick or something to walk through
  /* may he have it? A breath needs an element, and holding on would outlast a shield, as with the bosses. o.heavy is never 'call' */
  B.suits = (o, floor, e) => floor < PLAIN || (floor >= EASY || o.heavy.shape === 'volley' || o.heavy.shape === 'breath') && (o.heavy.shape !== 'breath' || e.type !== 'phys') && (o.heavy.shape !== 'grab' || !(e.traits || []).includes('shielding'));
  const SHE = ['rootwitch', 'siren', 'glasswidow', 'saltmine_wife', 'fleet_figurehead', 'hotel_maid', 'waitinglist_angel', 'waitinglist_ticket'], HER = { He: 'She', he: 'she', his: 'her', him: 'her', himself: 'herself' };
  /* recent: ids of the last ones, kept up to date here. The dice are the caller's */
  B.office = function (floor, e, recent, rng) {
    const all = D.wardens && Object.values(D.wardens.offices) || [], l = all.filter(o => !recent.includes(o.id) && B.suits(o, floor, e)); if (!l.length) return null;
    const o = rng.pick(l); recent.push(o.id); if (recent.length > 3) recent.shift(); return Object.assign({}, o, { hello: SHE.includes(e.id) ? o.hello.replace(/\b(He|he|his|himself|him)\b/g, w => HER[w]) : o.hello, heavy: floor < PLAIN ? null : o.heavy });
  };

  (MD.Extras = MD.Extras || []).push({ id: 'wardens', attach(run, api) {
    const recent = [];
    return {
      warden: (def, floor, e) => B.office(floor, e, recent, api.rng),
      /* the errands may have made somebody else of him by now, then he keeps that. The office goes in place of 'Grim' or 'Vast', what those did to him stays */
      floor() { for (const e of run.enemies) if (e.office) { if (e.errand || e.boss) { e.office = null; continue; } e.wears = e.office.wears; const d = D.enemies[e.id]; if (d) e.name = d.name; } }
    };
  } });
})(typeof window !== 'undefined' ? window : globalThis);
