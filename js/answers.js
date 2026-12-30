/* Marrowdeep, cards that answer in a fight: the twelve of js/data/boons.js that have a rule instead of numbers. Whether he holds one is asked at every turn, so a card taken in the middle of a floor works at once.
   Nothing here throws dice. Counting ones start when the card is taken, and up to two of them show how far they are on a badge (hero.buffs, id 'ans_...'). */
(function (root) {
  'use strict';
  const MD = root.MD, FOREVER = 1e6;
  /* what they do, in numbers. The cards say the same (js/data/boons.js), tools/gods-test.js compares */
  const T = MD.Answers = { seventh: [7, 3], stillwarm: [4, 4], noted: [4, 0.25], coldwelcome: 2, badwiring: [4, 1.8], afteryou: 2.5, onemore: [6, 15, 2 /* the share of js/exhume.js: a follower's blow in average blows of his own */], backrow: 5, finders: 3, nowyousee: [30, 30] };
  const COUNTING = ['seventh', 'backrow', 'noted', 'badwiring'], SHOWN = 2, FOUND = { chest: 1, chestopen: 1, cache: 1, shrine: 1, shrineused: 1 };

  function attach(run, api) {
    const n = { seventh: 0, backrow: 0, noted: 0, badwiring: 0, onemore: 0 }, held = id => run.boons[id] > 0; let met = new WeakSet(), found = new WeakSet(), last = -99, polite = false, first = true, spare = false;
    /* one further. true when it is this one's turn */
    function turn(id, of) { n[id] = (n[id] + 1) % of; badge(id); return !n[id]; }
    function badge(id) {
      const own = COUNTING.filter(held).slice(0, SHOWN), l = run.hero.buffs; if (!own.includes(id)) { api.drop('ans_' + id); return; } let b = l.find(q => q.id === 'ans_' + id);
      if (!b) { const d = MD.DATA.boons[id]; api.badge('ans_' + id, d.name, d.icon, FOREVER); b = l.find(q => q.id === 'ans_' + id); } if (b) b.stacks = n[id];
    }
    const others = e => api.act().filter(o => o !== e && !o.phased);

    return {
      floor() { first = true; found = new WeakSet(); met = new WeakSet(); },
      blow(e, raw, info) {
        const his = info.src === 'hero'; let k = 1;
        if (his && held('seventh') && turn('seventh', T.seventh[0])) k *= T.seventh[1];
        if (his && polite) { polite = false; if (held('afteryou')) k *= T.afteryou; }
        if (!met.has(e)) { met.add(e); if (!e.boss && held('coldwelcome')) k *= T.coldwelcome; }
        return raw * k;
      },
      bear(e, dmg, info) {      // the later parts of one move go the way of its first
        if (!held('noted')) return dmg; if (!info.again) spare = turn('noted', T.noted[0]); return spare ? dmg * T.noted[1] : dmg;
      },
      struck(e, how) { if (how === 'dodged') polite = held('afteryou'); },
      cast(a, echo) {
        if (echo) return;
        if (held('badwiring') && turn('badwiring', T.badwiring[0])) {
          const S = api.S(), amt = S.spellPower * S.spellDamage * S.stormDamage * S.allDamage * T.badwiring[1];
          for (const e of api.act()) if (e.status.shock.t > 0 && !e.phased) api.damage(e, amt * api.through(e, 'storm'), { type: 'storm', ability: 'badwiring' });
        }
        if (held('backrow') && turn('backrow', T.backrow)) api.invoke(a, true);
      },
      kill(e) {
        const S = api.S(), h = run.hero;
        if (held('stillwarm') && run.time - last <= T.stillwarm[0]) api.heal(h.maxHp * T.stillwarm[1] / 100, 'kill'); last = run.time;
        if (first) { first = false; if (held('finders')) api.gainGold(MD.cfg.goldPerKill(e.floor) * (e._reward == null ? 1 : e._reward) * (T.finders - 1)); }
        if (held('onemore') && ++n.onemore % T.onemore[0] === 0) { api.follow(T.onemore[1], T.onemore[2] / Math.max(1, S.minionDamage)); /* js/sim.js multiplies a follower's blow by minion damage once more */ api.badge('ans_onemore', MD.DATA.boons.onemore.name, MD.DATA.boons.onemore.icon, T.onemore[1]); }
        if (held('sympathy') && e._burn && e._burn.t > 0) {      // to the next one, on top of what burns there already
          const o = others(e)[0], left = e._burn.dps * e._burn.t, t = 4 * S.statusDuration, k = 0.9 / 4 * S.fireDamage * S.burnPower;
          if (o && !S.ks_wildfire /* it has spread to him already */) { if (o._burn && o._burn.t > 0) o._burn.dps += left / o._burn.t; else if (k > 0) api.ailment(o, 'burn', left / t / k, 0, 1); }
        }
        if (held('thesoup') && e._poisons && e._poisons.length) {
          let dose = 0; for (const s of e._poisons) dose = Math.max(dose, s.dps / (s.n || 1)); const k = 0.4 / 6 * S.venomDamage * S.poisonPower;
          if (dose > 0 && k > 0) for (const o of others(e)) api.ailment(o, 'poison', dose / k, 0, 1);
        }
      },
      tick() {      // whoever opened it and however: once it is open or used, he has seen something
        const M = api.map(), has = held('nowyousee'); if (!M || !M.goals) return;
        for (const g of M.goals) { const p = g.prop; if (!p || !FOUND[p.type] || p.state !== 'open' && p.state !== 'used' || found.has(p)) continue; found.add(p); if (has) { const d = MD.DATA.boons.nowyousee; api.addBuff('ans_nowyousee', d.name, d.icon, T.nowyousee[1], [['allDamage', 'more', T.nowyousee[0]]]); } }
      }
    };
  }
  (MD.Extras = MD.Extras || []).push({ id: 'answers', attach });
})(typeof window !== 'undefined' ? window : globalThis);
