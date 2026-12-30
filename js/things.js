/* Marrowdeep, things on the floor: which trap lies where, what the box is and what is in it, and what stands in the rooms with nothing in them.
   Hangs on to a descent through the joint of js/sim.js (MD.Extras). Words and odds are in js/data/things.js, pictures in js/gfx/things-art.js, sounds in js/audio.js.
   On props: trap and lid say what it is, look is the picture as it is now, odd is a box that behaves ('asleep' | 'locked' | 'two'), sight the row in T.sights.
   Whatever has an effect is thrown when the floor is made, watched or not; words are only looked for when somebody reads them. */
(function (root) {
  'use strict';
  const MD = root.MD, T = MD.DATA && MD.DATA.things, X = MD.Things = {}; if (!T) return;
  const cfg = MD.cfg, UP = '_up', OPEN = '_open';

  /* the last lines said, by kind, for as long as the page is open. The same one comes back when `gap` others have been said, or when it is the oldest there is */
  const said = {};
  X.say = function (kind, list, rng, gap) {
    const was = said[kind] = said[kind] || [], n = Math.min(gap == null ? T.noRepeat : gap, list.length - 1), late = n > 0 ? was.slice(-n) : [], open = list.filter(l => !late.includes(l)), l = open[Math.floor(rng() * open.length)];
    was.push(l); if (was.length > 40) was.shift(); return l;
  };
  X.area = biome => { const b = MD.DATA.biomes && MD.DATA.biomes[biome]; return b && T.areas[b.id] || T.nowhere; };
  /* half of the time something of the place, half of the time what is in boxes everywhere */
  X.inside = function (biome, rng) {
    const own = X.area(biome)[2], late = (said.box || []).slice(-T.noRepeat); if (rng() < 0.5 && !late.includes(own)) return X.say('box', [own], rng, 0); return X.say('box', T.inside, rng);
  };
  X.voice = p => (p && T.traps[p.trap] || {}).voice || ''; X.stuff = p => (p && T.lids[p.lid] || {}).stuff || 'wood';
  /* the picture it will turn into, so that it can be painted before it is needed */
  X.after = p => (!p || !p.look ? null : p.lid ? 'lid_' + p.lid + OPEN : p.trap ? 'trap_' + p.trap + UP : p.box ? p.box + OPEN : null);
  /* which of the forty stands there: the seed says where to begin and every floor goes on from the last, so none comes back within a dozen floors */
  X.sightOf = (seed, floor, j) => (((seed >>> 0) % 40 + floor * 3 + j) * 11) % T.sights.length;

  function attach(run, api) {
    const { rng, wordRng } = api; let held = null, inside = null;      // held: { p, e } a locked box and who has the key. inside: the box somebody has just climbed out of
    const opened = p => { if (p.lid) p.look = 'lid_' + p.lid + OPEN; }, tell = (what, p) => api.emit('sight', { x: p.x, y: p.y, id: p.id, prop: p, what, title: T.say[what][0], sub: T.say[what][1], word: T.say[what][0] });
    const pay = (p, why) => { opened(p); p.told = why; api.openChest(p); };
    const settle = why => { const h = held; held = null; if (h.e.wears === 'key') h.e.wears = ''; if (h.e.word === T.say.key) h.e.word = ''; pay(h.p, why); };

    /* somebody in the crowd he will meet next, if there is an ordinary one left */
    function bearer(p) {
      const M = api.map(), at = M.goals.find(g => g.prop === p), d = at && MD.MapGen && MD.MapGen.flood(M, at.cell[0], at.cell[1]); if (!d) return null; let best = null, far = 1e9;
      for (const g of M.goals) {
        if (g.type !== 'pack' || g.done) continue; const pack = run.enemies.filter(e => e._pack === g.pack), v = d[g.cell[1] * M.w + g.cell[0]];
        if (v >= 0 && v < far && pack.length && !pack.some(e => e.dead || e.active || e.boss || e.champion || e.elite || e.office || e.errand)) { far = v; best = pack; }
      }
      return best && (best.find(e => !e.wears) || best[0]);
    }
    const ODD = {
      asleep(p) {
        const l = run.locals || Object.values(MD.DATA.enemies).filter(e => e.biome === run.biome && !e.boss); if (!l.length) return false;
        opened(p); inside = p; if (!api.ambush([rng.weighted(l, e => e.weight || 1)], 'elite')) { inside = null; return false; }
        tell('asleep', p); return true;
      },
      locked(p) { const e = bearer(p); if (!e) return false; p.state = 'locked'; held = { p, e }; if (!e.wears) e.wears = 'key'; if (!e.word) e.word = T.say.key; tell('locked', p); return true; },
      two(p) {
        const f = run.floor, C = T.cards, fill = c => Object.assign({}, c, { desc: c.desc.replace('{heavy}', MD.Sim.tuning.chestGold).replace('{marrow}', T.light.marrow).replace('{gold}', T.light.gold) });
        return api.offer({ kind: 'boxes', reason: T.say.two, choices: ['heavy', 'light'], cards: { heavy: fill(C.heavy), light: fill(C.light) }, will: 'heavy', take(i) {
          if (i !== 1) { pay(p, 'heavy'); return; }
          p.type = 'chestopen'; p.state = 'open'; api.count('chests'); const small = p.pair; if (small) { small.look = small.box + OPEN; small.state = 'open'; }
          const gold = api.gainGold(cfg.goldPerKill(f) * T.light.gold), items = [], it = (api.gainMarrow(cfg.marrowPerKill(f) * (T.light.marrow + (p.rich ? MD.Sim.tuning.cacheMarrow : 0)), p.x, p.y), api.rollLoot('chest', p.x, p.y)); if (it) items.push(it);
          api.emit('chest', { prop: p, items, gold, title: T.say.light[0], sub: T.say.light[1] });
        } });
      }
    };

    return {
      floor(M) {
        if (held) settle('unasked'); inside = null;
        const f = run.floor, own = X.area(run.biome); let odd = f < T.from;
        for (const p of M._traps || []) { p.trap = rng.chance(T.own) ? own[0] : 'spikes'; if (p.trap !== 'spikes') p.look = 'trap_' + p.trap; }      // the spikes have always had a picture that rises out of the floor
        for (const p of M.props.slice()) {
          if (p.type !== 'chest') continue; p.lid = rng.chance(T.plain) ? 'chest' : own[1]; p.look = 'lid_' + p.lid; if (odd) continue;
          let r = rng(); for (const k in T.odds) { if (r < T.odds[k]) { p.odd = k; odd = true; break; } r -= T.odds[k]; }
          if (p.odd === 'two') { const a = p.ang || 0, small = p.pair = { id: M.props.reduce((n, q) => Math.max(n, q.id || 0), 0) + 1, type: 'sight', box: 'lid_small', look: 'lid_small', state: '', ang: a, x: p.x + Math.cos(a) * 0.2 - Math.sin(a) * 0.36, y: p.y + Math.sin(a) * 0.2 + Math.cos(a) * 0.36 }; M.props.push(small); }
        }
        if (MD.MapGen && MD.MapGen.sights) MD.MapGen.sights(M, j => { const i = X.sightOf(run.seed || api.seed || 0, f, j); return { sight: i, look: 'sight_' + T.sights[i][0] }; }, T.empty);
      },
      chest(p) { const k = p.odd; p.odd = null; if (k && ODD[k](p)) return true; opened(p); return false; },
      over() { const p = inside; inside = null; if (p) api.openChest(p); },
      kill(e) { if (held && e === held.e) settle('fits'); },
      tick() { if (held && run.state === 'stairs') settle('unasked'); },
      trapOf(p) { const t = T.traps[p.trap]; if (!t) return null; if (p.look) p.look = 'trap_' + p.trap + UP; return { type: t.type, killer: { id: 'trap', name: t.killer } }; },
      words(kind, p, ev) {
        if (kind === 'trap') { const t = T.traps[p.trap]; if (!t) return null; const over = ev ? ev.dodged : p.state === 'dodged'; return { sub: X.say((over ? 'over ' : 'trap ') + p.trap, over ? t.over : t.hit, wordRng), word: over ? '' : t.word }; }
        if (kind === 'secret') return { title: 'A loose stone', sub: X.say('stone', T.stones, wordRng) };
        if (kind === 'sight') { const s = T.sights[p.sight]; return s ? { sub: s[1] } : null; }
        if (kind !== 'chest') return null; const w = T.say[p.told]; if (w) return { title: w[0], sub: w[1] };
        return { title: p.told === 'heavy' ? T.cards.heavy.name : (T.lids[p.lid] || T.lids.chest).name, sub: (p.rich ? T.rich : T.gold) + X.inside(run.biome, wordRng) };
      }
    };
  }
  (MD.Extras = MD.Extras || []).push({ id: 'things', attach });
})(typeof window !== 'undefined' ? window : globalThis);
