/* Marrowdeep, the one rule that only his calling has: the pallbearer's load, the embalmer's jar, the resurrectionist's trade in whole bodies, the understudy's lines.
   Numbers and words are in js/data/vocations-more.js (own, rule). Hangs on to a descent through the joint of js/sim.js (MD.Extras), throws no dice, reads nothing from the screen and keeps nothing in the save.
   He has it by day only: a second job (js/exhume.js) brings its numbers along and not this. What it has come to stands on one badge, id 'calling_' and his (the bottom row of js/ui/hud.js keeps a picture for an id). */
(function (root) {
  'use strict';
  const MD = root.MD, cfg = MD.cfg, FOREVER = 1e6, ID = 'calling_';
  const RULES = {
    /* everybody he puts down goes on his shoulder and stays there for the rest of the floor */
    pallbearer(run, api, o, show) {
      let n = 0;
      return {
        floor() { n = 0; show(); },
        kill(e) { if (n >= o.most || e.leaves) return; n++; show('On your shoulder', 'coffin', n, [['attackSpeed', 'more', -o.slow * n], ['attackDamage', 'more', o.hard * n], ['damageTaken', 'more', -o.cover * n], ['moveSpeed', 'more', -o.walk * n]]); }
      };
    },
    /* what poison is still in the dead is not wasted. Without the cap a strong one would keep more of it from crowd to crowd (Plague bearer), and never have to stop */
    embalmer(run, api, o, show) {
      let jar = 0, from = 0;
      return {
        kill(e) { let left = 0; for (const s of e._poisons) left += s.dps * s.t; if (!(left > 0) || e.leaves) return; jar = Math.min(1e300, jar + left * o.keep / 100); from++; show('In the jar', 'flask', from); },
        fight(pack) {
          if (run.turned) return; const l = jar > 0 ? pack.filter(e => !e.dead && !e.phased) : []; if (!l.length) return; const S = api.S(), part = jar / l.length, one = 0.4 * S.venomDamage * S.poisonPower * S.statusDuration; jar = from = 0; show(); if (!(one > 0)) return;      // one: what js/sim.js makes of a blow of 1
          for (const e of l) api.ailment(e, 'poison', Math.min(part, e.maxHp * o.cap / 100) / one, 0, 1);
          if (api.live() && api.wordRng() < 0.3) api.emit('company', { word: 'uncorked', uids: l.map(e => e.uid), sound: 'gulp' });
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
          n++; show('Whole so far', 'moon', n);
        }
      };
    },
    /* the first time he uses an ability in a fight counts, an echo is the same line again */
    understudy(run, api, o, show) {
      const said = new Set(), clear = () => { if (said.size) { said.clear(); show(); } };
      return { fight: clear, over: clear, cast(a, echo) { if (echo || run.state !== 'combat' || said.has(a.id)) return; said.add(a.id); show('Lines said', 'mask', said.size, [['allDamage', 'more', o.each * said.size]]); } };
    }
  };
  MD.Callings = { RULES, ID };
  function attach(run, api) {
    const v = typeof api.vocation === 'string' && Object.prototype.hasOwnProperty.call(RULES, api.vocation) ? MD.DATA.vocations[api.vocation] : null; if (!v || !v.own) return null;
    const id = ID + v.id;
    return RULES[v.id](run, api, v.own, (name, icon, n, mods) => { if (!name) return api.drop(id); if (mods) api.addBuff(id, name, icon, FOREVER, mods); else api.badge(id, name, icon, FOREVER); const b = run.hero.buffs.find(q => q.id === id); if (b) b.stacks = n; });
  }
  (MD.Extras = MD.Extras || []).push({ id: 'callings', attach });
})(typeof window !== 'undefined' ? window : globalThis);
