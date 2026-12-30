/* Marrowdeep, the book of finds: the second page of Gear. Everything with a name of its own and every piece of a set, found or not.
   js/finds.js keeps the record; this file only reads MD.Finds.list().
   MD.FindsUI = { ready() -> is there a book to show?, blocks(kit) -> keyed blocks for js/ui/panels.js, acts(top), slot(id), shut() -> was anything open?, url(key) -> picture }
   Pictures are asked for as <img data-spr="it:|..."> and painted by the queue in panels.js as they come into view. */
(function (root) {
  'use strict';
  const MD = root.MD, F = MD.FindsUI = {}, esc = s => MD.esc(String(s)), I = MD.Items, UI = () => MD.UI;
  const st = { show: 'all', slot: '', open: null };
  const SLOTS = [['weapon', 'Weapons'], ['offhand', 'Off hand'], ['helm', 'Helms'], ['chest', 'Chests'], ['gloves', 'Gloves'], ['boots', 'Boots'], ['belt', 'Belts'], ['amulet', 'Amulets'], ['ring', 'Rings']];
  const KIND = { spade: 'Spade', sword: 'Sword', axe: 'Axe', mace: 'Mace', dagger: 'Dagger', spear: 'Spear', staff: 'Staff', scythe: 'Scythe', flail: 'Flail', crossbow: 'Crossbow', wand: 'Wand', censer: 'Censer', bell: 'Bell', pickaxe: 'Pickaxe', cleaver: 'Cleaver', shield: 'Shield', lantern: 'Lantern', book: 'Grimoire', skull: 'Skull', idol: 'Idol', hook: 'Hook' };

  F.ready = () => !!(MD.Finds && MD.Finds.list && MD.Finds.count);
  /* the pages as they are now, one for each thing. Kept for the pictures, which are painted later */
  let pages = new Map();
  const read = () => { const l = MD.Finds.list(); pages = new Map(l.map(e => [e.key, e])); return l; };
  const where = f => 'First found on floor ' + f;      // under a piece of a set there is only room for the floor

  /* ---------- pictures ---------- */
  const made = {};
  F.url = function (spr) { const [, how, key] = spr.split('|'), e = pages.get(key); return !e ? '' : how === 'no' ? outline(I.bases[e.item.base]) : UI().itemUrl(e.item); };
  /* only what sort of thing it is: every missing axe has the same shadow */
  function outline(b) {
    if (made[b.id]) return made[b.id]; const K = MD.SpriteKit, s = MD.Icons.itemSprite({ base: b.id, slot: b.slot, type: b.type, icon: b.icon, tier: 2 }), src = s.color || s, w = src.width, h = src.height, d = src.getContext('2d').getImageData(0, 0, w, h).data, c = K.cv(w, h), g = c.getContext('2d');
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 60;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!on(x, y)) continue; g.fillStyle = on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1) ? '#120b0e' : '#7d5c60'; g.fillRect(x, y, 1, 1); }
    return (made[b.id] = c.toDataURL());
  }
  const img = e => '<img alt="" data-spr="it:|' + (e.floor ? 'yes|' + e.key + '|' + e.floor + (UI().prefs().strongRarity ? '|strong' : '') : 'no|' + e.key) + '">';
  const color = r => 'style="--c:' + MD.rarityColor(r) + '"', pips = r => UI().pips(r);

  /* ---------- the page ---------- */
  const fits = e => !st.slot || e.slot === st.slot, wants = e => st.show === 'all' || (st.show === 'found') === !!e.floor, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const what = e => (e.slot === 'weapon' || e.slot === 'offhand' ? KIND[e.item.type] || 'Something' : cap(e.slot)), found = l => l.filter(e => e.floor);
  /* a row for what he has held; a press shows what it did for him */
  function row(e) {
    const open = st.open === e.key;
    return '<button type="button" class="loot-r book-r' + (open ? ' on' : '') + '" data-k="' + e.key + '" ' + color(4) + ' data-act="bookOpen" data-id="' + e.key + '" aria-expanded="' + open + '"><span class="cell px r4">' + img(e) + pips(4) + '</span><span class="loot-t"><b>' + esc(e.name) + '</b><small>' + esc(e.text) + '</small><small class="book-f">' + where(e.floor) + '</small></span></button>' +
      (open ? '<div class="book-d" data-k="open" ' + color(4) + '><h5>' + esc(what(e)) + ', as it was on floor ' + e.floor + '</h5><ul class="mods own">' + MD.Stats.html(I.uniqueMods(e.item)) + '</ul></div>' : '');
  }
  /* a gap: its shadow, and how deep it can be at the earliest */
  const gap = e => '<li data-k="' + e.key + '"><span class="cell px">' + img(e) + '</span><b>' + esc(what(e)) + '</b>' + (e.from ? '<small>from floor ' + e.from + '</small>' : '') + '</li>';
  function setCard(T, l, h) {
    const got = found(l).length, show = l.filter(e => fits(e) && wants(e)); if (!show.length) return '';
    return '<article class="book-s' + (got ? ' has' : '') + '"><h4>' + (got ? esc(T.name) : 'A set you have not met') + ' <span>' + got + ' of ' + l.length + '</span></h4>' + (got ? '<p class="fine">' + esc(T.desc) + '</p>' : '') + '<ul class="book-g">' + show.map(e => (!e.floor ? gap(e) : '<li class="got" data-k="' + e.key + '" ' + color(3) + '><span class="cell px r3">' + img(e) + pips(3) + '</span><b>' + esc(e.name) + '</b><small>floor ' + e.floor + '</small></li>')).join('') + '</ul>' +
      (got ? '<ul class="set-n">' + Object.keys(T.bonuses).map(n => '<li><b>' + n + ' worn</b><span>' + esc(cap(h.modText(T.bonuses[n]))) + '</span></li>').join('') + '</ul>' : '') + '</article>';
  }
  F.blocks = function (h) {
    const l = read(), u = l.filter(e => e.kind !== 'set'), parts = l.filter(e => e.kind === 'set'), have = found(l).length, out = []; let shown = 0;
    out.push(['b-head', h.head('Book of finds', 'Everything with a name that you have ever held. A burial takes the things, not the page.', '<div class="p-sum"><b>' + have + '</b><span>of ' + l.length + ' found</span></div>')]);
    out.push(['pages', h.pages('book')], ['b-bar', UI().bar(have / l.length, 'thin book-b', have + ' of ' + l.length + ' found')]);
    out.push(['b-tools', '<div class="book-t"><div class="seg" role="group" aria-label="Show">' + [['all', 'All'], ['found', 'Found'], ['missing', 'Missing']].map(o => '<button type="button" data-act="bookShow" data-v="' + o[0] + '" aria-pressed="' + (st.show === o[0]) + '">' + o[1] + '</button>').join('') + '</div>' + h.select('bookSlot', 'Where it is worn', [['', 'Everywhere'], ...SLOTS], st.slot) + '</div>']);
    for (const [slot, name] of SLOTS) {
      const here = u.filter(e => e.slot === slot), show = here.filter(e => fits(e) && wants(e)), rows = found(show), gaps = show.filter(e => !e.floor); if (!show.length) continue; shown++;
      out.push(['b-g-' + slot, h.group(name, found(here).length + ' of ' + here.length)]);
      if (rows.length) out.push(['b-r-' + slot, '<div class="loot">' + rows.map(row).join('') + '</div>']);
      if (gaps.length) out.push(['b-m-' + slot, '<ul class="book-g" aria-label="Missing">' + gaps.map(gap).join('') + '</ul>']);
    }
    // the sets nearest to whole come first
    const cards = Object.values(I.sets).map(T => [T, parts.filter(e => e.id === T.id)]).sort((a, b) => found(b[1]).length / b[1].length - found(a[1]).length / a[1].length).map(([T, p]) => ['b-s-' + T.id, setCard(T, p, h)]).filter(x => x[1]);
    if (cards.length) { shown++; out.push(['b-sets', h.group('Sets', found(parts).length + ' of ' + parts.length + ' pieces')], ...cards); }
    if (!shown) out.push(['b-none', '<p class="empty">' + (st.show === 'found' ? 'Nothing here yet. Most people never find one.' : 'Nothing is missing. You could stop digging.') + '</p>']);
    return out;
  };
  F.acts = top => ({ bookShow: d => { st.show = d.v; st.open = null; top(); }, bookOpen: d => { st.open = st.open === d.id ? null : d.id; } });
  F.slot = v => { st.slot = v || ''; st.open = null; };
  F.shut = () => { const was = !!st.open; st.open = null; return was; };
})(typeof window !== 'undefined' ? window : globalThis);
