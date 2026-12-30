/* Marrowdeep, what was said last, so that a joke does not come round again before the others have had their turn. The words are elsewhere (js/data/bosses.js, halves.js, scenes.js), here are only their numbers.
   save.heard = { key: [places in the list, the oldest first] }. Keys: 'half:<boss>', 'half:office:<office>', 'scene:<id>', and 'hello' for the openings all bosses share.
   A place stays right as long as new lines go to the end of their list. Bounded: MOST keys of at most KEEP numbers. Without a DOM, loads before js/scenes.js and js/bosses.js. */
(function (root) {
  'use strict';
  const MD = root.MD, H = MD.Heard = {}, KEEP = H.KEEP = 12, MOST = H.MOST = 160;
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o), own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  /* one of these numbers, none of the last `keep` that were said under this key. If all of them were, the one that is longest ago */
  H.from = function (save, key, l, rng, keep) {
    if (!l.length) return -1; const all = isObj(save.heard) ? save.heard : (save.heard = {}), old = own(all, key) && Array.isArray(all[key]) ? all[key] : (all[key] = []);
    const fresh = l.filter(n => !old.includes(n)), n = fresh.length ? rng.pick(fresh) : l.slice().sort((a, b) => old.lastIndexOf(a) - old.lastIndexOf(b))[0];
    old.push(n); if (old.length > keep) old.splice(0, old.length - keep); return n;
  };
  /* a place in a list of n. More than half of them are remembered: of four the last two, of eight the last five. first: the very first time it is the first one */
  H.place = function (save, key, n, rng, first) {
    if (n < 2) return 0; const all = isObj(save.heard) ? save.heard : {}, keep = Math.min(KEEP, Math.max(1, Math.ceil(n * 0.6) - (n < 6 ? 1 : 0)));
    return H.from(save, key, first && !(own(all, key) && Array.isArray(all[key]) && all[key].length) ? [0] : Array.from({ length: n }, (_, i) => i), rng, keep);
  };
  H.clean = function (raw) {
    const out = {}; if (!isObj(raw)) return out; let k = 0;
    for (const id of Object.keys(raw)) { if (!/^[a-z][\w:]{1,40}$/i.test(id) || !Array.isArray(raw[id]) || k >= MOST) continue; const l = raw[id].slice(-KEEP).filter(n => Number.isInteger(n) && n >= 0 && n < 1000); if (l.length) { out[id] = l; k++; } }
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
