/* Marrowdeep, the book of finds: every named piece and every piece of a set that was ever held, and how deep that was.
   save.book = { u: { unique id: floor }, s: { set id: { slot of the piece: floor } } }. Burials and exhumations leave it alone, only a new game starts a new one.
   js/meta.js writes it (M.addItem, and every descent that is paid), js/ui/finds.js draws it. Loads after js/meta.js and all item data; runs in Node.

   MD.Finds = { fresh(), clean(raw, save) -> book, note(item, floor) -> true if it was new, has(kind, id, piece), count() -> { have, of }, newIn(sum) -> [items],
                list() -> [{ key, kind: 'unique' | 'set', id, piece, name, slot, icon, item, text, floor | null, from | null, gift, set }] }
   item: enough of an item for MD.UI.itemUrl. floor: where it was first found, null while it is missing. from: the first floor it can turn up on; null for what a keeper leaves (gift).
   piece: which one of a set, by its slot. A missing entry carries its name too: showing it or not is up to the page. */
(function (root) {
  'use strict';
  const MD = root.MD, I = MD.Items, F = MD.Finds = {};
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v), own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), floorOf = v => (typeof v === 'number' && isFinite(v) && v >= 1 ? Math.floor(v) : 0);
  F.fresh = () => ({ u: {}, s: {} });
  const book = () => { const s = MD.Meta && MD.Meta.save; if (!s) return F.fresh(); if (!isObj(s.book) || !isObj(s.book.u) || !isObj(s.book.s)) s.book = F.clean(s.book, s); return s.book; };

  const isPiece = it => !!it.set && I.sets[it.set] && !!I.sets[it.set].pieces[it.slot];
  function write(b, it, floor) {
    if (!it) return false; const f = floorOf(floor) || floorOf(it.ilvl) || 1;
    if (it.unique && own(I.uniques, it.unique)) { if (own(b.u, it.unique)) return false; b.u[it.unique] = f; return true; }
    if (isPiece(it)) { const s = own(b.s, it.set) ? b.s[it.set] : (b.s[it.set] = {}); if (own(s, it.slot)) return false; s[it.slot] = f; return true; }
    return false;
  }
  /* an older save has no book. It gets whatever that save still holds, and nobody can say any more where it was found: as deep as the thing is good, at most as deep as he has been */
  F.clean = function (raw, save) {
    const b = F.fresh(), deep = save ? Math.max(1, floorOf(save.maxFloorEver)) : Infinity;
    if (isObj(raw)) {
      if (isObj(raw.u)) for (const id of Object.keys(raw.u)) if (own(I.uniques, id) && floorOf(raw.u[id])) b.u[id] = floorOf(raw.u[id]);
      if (isObj(raw.s)) for (const id of Object.keys(raw.s)) if (own(I.sets, id) && isObj(raw.s[id])) for (const p of Object.keys(raw.s[id])) if (own(I.sets[id].pieces, p) && floorOf(raw.s[id][p])) (b.s[id] = b.s[id] || {})[p] = floorOf(raw.s[id][p]);
    }
    for (const it of save && Array.isArray(save.items) ? save.items : []) if (isObj(it)) write(b, it, Math.min(deep, floorOf(it.ilvl) || 1));
    return b;
  };
  F.note = (item, floor) => write(book(), item, floor);
  F.has = function (kind, id, piece) { const b = book(); return kind === 'set' || kind === 's' ? own(b.s, id) && (piece == null ? Object.keys(b.s[id]).length > 0 : own(b.s[id], piece)) : own(b.u, id); };

  /* the pages, made once: by slot, then by how early a thing can turn up. The sets stand at the end, together with their pieces */
  let pages = null;
  function firstFloor(rarity) { for (let f = 1; f <= 60; f++) if (I.dropChances(f, 'normal', null)[rarity] > 0) return f; return 1; }
  function build() {
    const at4 = firstFloor(4), at3 = firstFloor(3), order = I.slots, out = [];
    const pretend = (base, lvl, rarity, more) => { const b = I.bases[base]; return Object.assign({ uid: 'book', slot: b.slot, type: b.type, base, name: '', ilvl: lvl, tier: I.tierOf(lvl), rarity, affixes: [], enh: 0, icon: b.icon, locked: false, fresh: false }, more); };
    for (const u of Object.values(I.uniques)) { const from = u.gift ? null : Math.max(at4, u.minLvl || 1); out.push({ key: 'u:' + u.id, kind: 'unique', id: u.id, piece: null, name: u.name, slot: u.slot, icon: u.icon || I.bases[u.base].icon, item: pretend(u.base, from || at4, 4, { unique: u.id, name: u.name }), text: u.flavour, from, gift: !!u.gift, set: null }); }
    out.sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot) || (a.from || 999) - (b.from || 999));
    for (const s of Object.values(I.sets)) for (const p of Object.values(s.pieces).sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot))) out.push({ key: 's:' + s.id + ':' + p.slot, kind: 'set', id: s.id, piece: p.slot, name: p.name, slot: p.slot, icon: I.bases[p.base].icon, item: pretend(p.base, at3, 3, { set: s.id, name: p.name }), text: s.desc, from: at3, gift: false, set: s.id });
    return out;
  }
  const all = () => pages || (pages = build());
  const where = (b, e) => (e.kind === 'set' ? own(b.s, e.id) && b.s[e.id][e.piece] || null : own(b.u, e.id) ? b.u[e.id] : null);
  F.list = function () { const b = book(); return all().map(e => { const floor = where(b, e); return Object.assign({}, e, { floor }, floor ? { item: Object.assign({}, e.item, { ilvl: floor, tier: I.tierOf(floor) }) } : {}); }); };
  F.count = function () { const b = book(); let have = 0; for (const e of all()) if (where(b, e)) have++; return { have, of: all().length }; };
  /* what a descent brought home that he had never held before. Also in sum.firsts, among the other first times, as { kind: 'find', id, name, text, item } */
  F.newIn = sum => (sum && Array.isArray(sum.finds) ? sum.finds.slice() : []);

  /* deeds for half a book and a whole one are counted here, so that a new piece in the data moves them along */
  for (const d of Object.values(MD.DATA.deeds || {})) if (d.book > 0) d.goal = Math.max(1, Math.ceil(all().length * d.book));
})(typeof window !== 'undefined' ? window : globalThis);
