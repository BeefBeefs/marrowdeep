/* Marrowdeep, the one rule that only his calling has.
   Numbers and words are in js/data/vocations.js and js/data/vocations-more.js (own, rule). Hangs on to a descent through the joint of js/sim.js (MD.Extras), throws no dice, reads nothing from the screen and keeps nothing in the save.
   He has it by day only: a second job (js/exhume.js) brings its numbers along and not this. What it has come to stands on one badge, id 'calling_' and his (the bottom row of js/ui/hud.js keeps a picture for an id). */
(function (root) {
  'use strict';
  const MD = root.MD, cfg = MD.cfg, FOREVER = 1e6, ID = 'calling_';
  /* where he fell last in this life: not in other places (js/exhume.js), and who climbed out has not fallen. Null while nobody has */
  const grave = save => { const h = (save && Array.isArray(save.history) ? save.history : []).filter(q => q && q.by && !q.place).pop(); return h ? h.floor : null; };
  const RULES = {
    /* the same pay as in kill() of js/sim.js, as often again as it takes */
    gravedigger(run, api, o, show) {
      const at = run.place || run.guest ? null : grave(api.save); if (at == null) return null;
      return {
        floor() { if (run.floor === at) show('Triple marrow', 'tombstone', 0); else show(); },
        kill(e) { if (run.floor === at) api.gainMarrow(cfg.marrowPerKill(e.floor) * e._reward * (o.times - 1), e._x, e._y, e.boss || e.champion ? api.S().bossMarrow : 1); }
      };
    },
    /* whatever of his gets through, once for each of them. The one that kills counts too, and then the kill pays as well. The dead at his side have critical hits of their own, which are not his */
    cutpurse(run, api, o, show) {
      const paid = new WeakSet(); let n = 0;
      return { crit(e, info) { if (info.src === 'minion' || paid.has(e)) return; paid.add(e); api.gainGold(cfg.goldPerKill(e.floor) * e._reward * o.kills); n++; show('Paid critical hits', 'coins', n); } };
    },
    /* js/sim.js, damage(), asks for it as long as e._burn is there. The flame over them is the sign, so he needs no badge */
    ashwitch(run, api, o) { run.scorch = o.more / 100; return {}; },
    /* what the game counts as damage taken: what came off life and ward (run.took.sum) and what a meeting cost him (run.took.gave, which starts over with every fight). Healing takes nothing back */
    flagellant(run, api, o, show) {
      const took = run.took; let from = 0, lost = 0, gave = 0, step = 0;
      return {
        floor() { from = took.sum; gave = took.gave; lost = step = 0; show(); },
        over() { gave = 0; },
        tick() {
          if (took.gave > gave) { lost += took.gave - gave; gave = took.gave; } const n = Math.min(Math.floor(o.most / o.each), Math.floor((took.sum - from + lost) * 100 / o.per + 1e-9)); if (n === step) return;
          step = n; show('Damage bonus', 'chain', n * o.each, [['allDamage', 'more', n * o.each]]);
        }
      };
    },
    /* one more on the pile of those that wait, so the clock, his list and a sealed will treat it like any other. js/ui/draft.js has a title for it */
    lamplighter(run, api, o) { for (let i = 0; i < o.boons; i++) api.draft('lamp'); return {}; },
    /* once each, whether they were there at the beginning or came later. maxHp stays, so the bar shows it. Not the keepers of the landings */
    tollkeeper(run, api, o, show) {
      const done = new WeakSet(); let n = 0;
      const take = l => {
        if (run.turned) return; let any = false;
        for (const e of l) { if (e.dead || done.has(e) || !(e.boss || e.champion || e.elite) || (MD.DATA.enemies[e.id] || {}).keeper) continue; done.add(e); e.hp *= 1 - o.less / 100; n++; any = true; } if (any) show('Weakened enemies', 'crown', n);
      };
      return { fight: take, tick() { if (run.state === 'combat') take(api.act()); } };
    },
    /* everybody he puts down goes on his shoulder and stays there for the rest of the floor */
    pallbearer(run, api, o, show) {
      let n = 0;
      return {
        floor() { n = 0; show(); },
        kill(e) { if (n >= o.most || e.leaves) return; n++; show('Carried dead', 'coffin', n, [['attackSpeed', 'more', -o.slow * n], ['attackDamage', 'more', o.hard * n], ['damageTaken', 'more', -o.cover * n], ['moveSpeed', 'more', -o.walk * n]]); }
      };
    },
    /* what poison is still in the dead is not wasted. Without the cap a strong one would keep more of it from crowd to crowd (Plague bearer), and never have to stop */
    embalmer(run, api, o, show) {
      let jar = 0, from = 0;
      return {
        kill(e) { let left = 0; for (const s of e._poisons) left += s.dps * s.t; if (!(left > 0) || e.leaves) return; jar = Math.min(1e300, jar + left * o.keep / 100); from++; show('Stored poison', 'flask', from); },
        fight(pack) {
          if (run.turned) return; const l = jar > 0 ? pack.filter(e => !e.dead && !e.phased) : []; if (!l.length) return; const S = api.S(), part = jar / l.length, one = 0.4 * S.venomDamage * S.poisonPower * S.statusDuration; jar = from = 0; show(); if (!(one > 0)) return;      // one: what js/sim.js makes of a blow of 1
          for (const e of l) api.ailment(e, 'poison', Math.min(part, e.maxHp * o.cap / 100) / one, 0, 1);
          if (api.live() && api.wordRng() < 0.3) api.emit('company', { word: 'Stored poison', uids: l.map(e => e.uid), sound: 'gulp' });
        }
      };
    },
    /* whole: no critical hit at the end. What he bled or burned of beforehand does not show under a sheet */
    resurrectionist(run, api, o, show) {
      let n = 0;
      return {
        kill(e, info) {
          if (e.leaves || info && info.crit) return;
          api.gainMarrow(cfg.marrowPerKill(e.floor) * e._reward * o.marrow / 100, e._x, e._y, e.boss || e.champion ? api.S().bossMarrow : 1); api.gainGold(cfg.goldPerKill(e.floor) * e._reward * o.gold / 100);
          n++; show('Non-critical kills', 'moon', n);
        }
      };
    },
    /* the first time he uses an ability in a fight counts, an echo is the same line again */
    understudy(run, api, o, show) {
      const said = new Set(), clear = () => { if (said.size) { said.clear(); show(); } };
      return { fight: clear, over: clear, cast(a, echo) { if (echo || run.state !== 'combat' || said.has(a.id)) return; said.add(a.id); show('Different abilities', 'mask', said.size, [['allDamage', 'more', o.each * said.size]]); } };
    },
    /* what his abilities raise does not go when its time is up. js/sim.js keeps them, sends the oldest away for the new one and clears them on the stairs. They are cast as often as ever */
    bonecaller(run, api, o, show) { api.keepRaised(o.most, n => (n ? show('Raised minions', 'skulls', n) : show())); return {}; },
    /* somebody who could not be stunned just then still has it coming. A parade owed by js/trades.js is a block like any other */
    hedgeknight(run, api, o, show) {
      let done = new WeakSet(), last = null, n = 0;
      return {
        bear(e, dmg, info) { last = info; return dmg; },
        struck(e, how, info) {
          const caught = last && last.caught; last = null; if (how !== 'blocked' && !caught || info.again || e.dead || done.has(e)) return; const was = e._stunOk; api.ailment(e, 'stun', 1, 1, 1);
          if (e._stunOk !== was) { done.add(e); show('Stunned by block', 'fist', ++n); }
        }
      };
    }
  };
  /* one line more for the Vocations page, where the rule depends on what has been */
  const note = (id, save) => { if (id !== 'gravedigger') return ''; const at = grave(save); return at == null ? 'No floor with triple marrow yet.' : 'Triple marrow on floor ' + at + '.'; };
  /* how many raised ones stay with somebody of this calling until the next floor, 0 for everybody else. For whoever weighs or describes them */
  const stay = voc => (voc === 'bonecaller' ? MD.DATA.vocations.bonecaller.own.most : 0);
  MD.Callings = { RULES, ID, note, stay };
  function attach(run, api) {
    const v = typeof api.vocation === 'string' && Object.prototype.hasOwnProperty.call(RULES, api.vocation) ? MD.DATA.vocations[api.vocation] : null; if (!v || !v.own) return null;
    const id = ID + v.id;
    return RULES[v.id](run, api, v.own, (name, icon, n, mods) => { if (!name) return api.drop(id); if (mods) api.addBuff(id, name, icon, FOREVER, mods); else api.badge(id, name, icon, FOREVER); const b = run.hero.buffs.find(q => q.id === id); if (b) b.stacks = n; });
  }
  (MD.Extras = MD.Extras || []).push({ id: 'callings', attach });
})(typeof window !== 'undefined' ? window : globalThis);
