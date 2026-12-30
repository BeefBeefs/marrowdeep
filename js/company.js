/* Marrowdeep, what comes along from a burial. Every way to be buried (js/data/funerals.js) brings one thing into the descents of that life. This file only keeps the list and hangs the right one
   on to a descent, through the joint of js/sim.js (MD.Extras); what they do is in js/company-a.js and js/company-b.js, their pictures in js/gfx/company-a.js and js/gfx/company-b.js.
   MD.Company = { add(id, { brings, attach(run, api, way) -> part|null }), brings(id) -> one sentence for the card or '', of(id), ids(), force }. The part is any part as described under "The joint" in DESIGN.md.
   force: a way's id shows it in any descent (tests and pictures), '' leaves it to the save. */
(function (root) {
  'use strict';
  const MD = root.MD, L = {}, C = MD.Company = { force: '' }, has = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(L, id);
  C.add = (id, o) => { L[id] = o; };
  C.of = id => (has(id) ? L[id] : null); C.ids = () => Object.keys(L); C.brings = id => (has(id) && L[id].brings || '');
  /* how he lay when he set out. Turning over while he is down there changes the next descent */
  function lies(api) { if (C.force) return C.force; if (!MD.Funeral || !MD.Meta || MD.Meta.save !== api.save) return ''; const w = MD.Funeral.now(); return w ? w.id : ''; }
  (MD.Extras = MD.Extras || []).push({ id: 'company', attach(run, api) { const id = lies(api), o = C.of(id); return o && o.attach ? o.attach(run, api, MD.DATA.funerals[id]) : null; } });
})(typeof window !== 'undefined' ? window : globalThis);
