/* Marrowdeep, what the air is like on a floor. A picture only, nobody says it: nothing in here is ever asked by js/sim.js, and its dice
   come from the seed and the number of the floor alone, so the same floor always looks the same and no descent changes for it.
   MD.Floors = { weather(run) -> { id, mul, ... } | null, apply(look, w), motes(air, w, parts) -> { own, wx } }. Who draws it: js/gfx/renderer.js. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA;
  /* what the air is like. mul: how much more light there is all round, never less than 1 in all, so no weather is darker than its area. fog, mix, thick: the colour of the haze,
     how much of it, and how dense, never more than a quarter over. keep: how much of what floats here anyway stays. n: how many of the 64 motes it takes for itself (js/gfx/renderer.js,
     WEATHER, says what they do). */
  const WEATHER = {
    mist: { mul: [1.04, 1.06, 1.06], fog: '#8c9a98', mix: 0.35, thick: 1.12, keep: 0.5, n: 24 },
    drizzle: { mul: [1.02, 1, 1], fog: '#5a4634', mix: 0.3, thick: 1.08, keep: 0.3, n: 44 },
    dust: { mul: [1.03, 1.02, 1], fog: '#8a8074', mix: 0.3, thick: 1.1, keep: 0.4, n: 30 },
    draught: { mul: [1, 1.01, 1.03], fog: null, mix: 0, thick: 0.95, keep: 0.25, n: 26 },
    warm: { mul: [1.3, 1.05, 0.85], fog: '#a8621c', mix: 0.55, thick: 1.22, keep: 0.4, n: 30 },
    moths: { mul: [1, 1, 1], fog: null, mix: 0, thick: 1, keep: 0.8, n: 4 },
    ash: { mul: [1.06, 1, 0.98], fog: '#6e4a40', mix: 0.35, thick: 1.12, keep: 0.2, n: 40 },
    breath: { mul: [0.92, 1.06, 1.3], fog: '#5a86b0', mix: 0.4, thick: 1.04, keep: 0.6, n: 3 },
    spores: { mul: [1, 1.07, 0.98], fog: '#6a8c3c', mix: 0.32, thick: 1.1, keep: 0.25, n: 46 },
    bright: { mul: [1.3, 1.28, 1.24], fog: null, mix: 0, thick: 0.86, keep: 0, n: 0 }
  };
  for (const id in WEATHER) WEATHER[id].id = id;
  /* what fits where: no rain in a kiln, no fire in the ice */
  const ALLOWED = {
    pottersfield: 'mist moths drizzle breath', rootcellar: 'spores moths drizzle dust', cisterns: 'drizzle mist breath draught', kilns: 'warm ash dust draught', rimevault: 'mist breath draught bright', reliquary: 'dust moths draught bright',
    hollow: 'warm spores mist', blackcourt: 'draught mist moths ash', pesthouse: 'spores moths mist bright', apiary: 'warm moths spores', saltmine: 'dust draught breath drizzle', clockwork: 'dust draught warm bright', theatre: 'dust moths draught ash',
    library: 'drizzle moths spores mist', parish: 'mist moths draught breath', museum: 'dust bright moths draught', petscorner: 'mist moths spores', cellars: 'spores drizzle warm moths', fleet: 'drizzle mist draught breath', bakery: 'warm dust ash moths',
    observatory: 'dust draught breath bright', glasshouse: 'spores warm drizzle mist', nursery: 'moths draught dust bright', hotel: 'dust draught warm drizzle', undersides: 'drizzle spores dust mist', waitinglist: 'bright draught dust breath',
    orchard: 'mist moths spores draught', drain: 'drizzle mist breath draught', bottom: 'mist breath draught', luggage: 'dust moths draught bright'
  };
  for (const id in ALLOWED) ALLOWED[id] = ALLOWED[id].split(' ');
  D.floors = { weather: WEATHER, allowed: ALLOWED, odds: 3 };

  const hash = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1442695041); h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; };
  const area = run => { const b = (D.biomes || [])[run.biome]; return b ? b.id : ''; };
  /* a floor with a sign of its own, somebody at home, or a boss at the end of it has no weather */
  const plain = run => !(run.map && run.map.special) && !(run.deep && run.deep.landing) && !(MD.Sim && !run.place && MD.Sim.isBossFloor(run.floor)) && !(run.enemies || []).some(e => e.boss);
  const kept = new WeakMap(), about = run => { let k = kept.get(run); if (!k || k.floor !== run.floor || k.biome !== run.biome || k.map !== run.map) { const ok = plain(run); kept.set(run, k = { floor: run.floor, biome: run.biome, map: run.map, wx: ok ? weatherOf(area(run), run.seed | 0, run.floor) : null }); } return k; };
  function weatherOf(id, seed, floor) { const l = ALLOWED[id], h = hash(seed, floor, 29); return l && h % D.floors.odds === 0 ? WEATHER[l[hash(seed, floor, 31) % l.length]] : null; }

  const lum = c => c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15, sq = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v * v; });
  MD.Floors = {
    weatherOf, weather: run => about(run).wx,
    /* look: { fog, fogD, hi, lo }, straight from the area; changed in place. The haze keeps the brightness it had */
    apply(look, w) {
      if (!w) return look; if (w.fog && w.mix) { const f = sq(w.fog), k = lum(look.fog) / (lum(f) || 1); look.fog = look.fog.map((v, i) => v + (f[i] * k - v) * w.mix); }
      look.fogD *= w.thick; look.hi = look.hi.map((v, i) => v * w.mul[i]); look.lo = look.lo.map((v, i) => v * w.mul[i]); return look;
    },
    /* how many of the motes are the area's and how many the weather's. parts: what the quality allows */
    motes(air, w, parts) { const own = Math.max(1, Math.round((air && air.n || 0) * parts)); if (!w) return { own: Math.min(64, own), wx: 0 }; const wx = Math.min(64, w.n > 14 ? Math.max(1, Math.round(w.n * Math.min(1, parts))) : w.n); return { own: Math.min(64 - wx, Math.round(own * w.keep)), wx }; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
