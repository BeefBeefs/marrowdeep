/* Marrowdeep, the Boons page: the priority list on top, under it every boon he was ever offered, each with a switch. js/boons.js keeps both (MD.Boons); this file only draws them and passes on what is pressed.
   MD.BoonsUI = { blocks(kit) -> keyed blocks for js/ui/panels.js, acts(kit), change(kit) -> handlers for what is pressed, chosen and ticked there, find(text), key(event) -> was it for the search field?,
                  hold(host) -> call it before a repaint, and what it returns after it, left(): the page is closed, TYPE: tag -> its name }
   Styles in css/boons.css. Test: tools/boonbook-test.js. */
(function (root) {
  'use strict';
  const MD = root.MD, X = MD.BoonsUI = {}, B = MD.Boons, esc = s => MD.esc(String(s)), UI = () => MD.UI, data = () => MD.DATA.boons, FEW = 5;      // FEW: so many of a long priority list, until he asks for the rest
  const TYPE = X.TYPE = { steel: 'Attack', blood: 'Blood', bone: 'Defense', ember: 'Fire', rime: 'Frost', storm: 'Storm', rot: 'Poison', dusk: 'Shadow', dead: 'Minions', mutter: 'Abilities', fortune: 'Loot', lantern: 'Exploration' }, ORDER = Object.keys(TYPE);
  const st = { sort: 'rarity', type: '', rare: '', find: '', all: false, said: '', grip: null, still: false }, looked = new Set();      // grip: what was just pressed. still: leave the page where it is, even if that moved away. looked: new ones that have been on the page
  const rarity = r => MD.RARITIES[r] || MD.RARITIES[0], plain = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"');

  /* what a boon is, in words: made once. And again when a setting has changed its colour */
  const books = {};
  function facts(id, h) {
    const b = data()[id], r = rarity(b.rarity); if (books[id] && books[id].tint === r.color) return books[id]; const type = TYPE[b.tag] || h.cap(b.tag), does = h.cap([b.says, h.modText(b.mods)].filter(Boolean).join(' '));
    return (books[id] = { id, tint: r.color, name: b.name, r: b.rarity, at: ORDER.indexOf(b.tag), kind: r.name + ', ' + type, does, hay: plain([b.name, r.name, type, does].join(' ')), color: 'style="--c:' + r.color + '"', pic: '<span class="cell px">' + UI().icon(b.icon, 40, r.color) + UI().pips(b.rarity) + '</span>' });
  }
  const words = f => '<span class="bn-t"><b>' + esc(f.name) + '</b><small>' + esc(f.kind) + '</small><small class="bn-e" id="bn-' + f.id + '">' + esc(f.does) + '</small></span>';
  const SORTS = { rarity: (a, b) => b.r - a.r || abc(a, b), type: (a, b) => a.at - b.at || b.r - a.r || abc(a, b), name: (a, b) => abc(a, b), new: (a, b) => fresh.has(b.id) - fresh.has(a.id) || SORTS.rarity(a, b) }, abc = (a, b) => (plain(a.name) < plain(b.name) ? -1 : 1);
  const met = h => B.met().filter(id => data()[id]).map(id => facts(id, h)), bare = () => !st.type && !st.rare && !st.find.trim();
  let fresh = new Set();
  function shown(h) { fresh = new Set(B.fresh()); const w = plain(st.find).split(/\s+/).filter(Boolean); return met(h).filter(f => (!st.type || data()[f.id].tag === st.type) && (!st.rare || f.r === +st.rare) && w.every(q => f.hay.includes(q))).sort(SORTS[st.sort]); }

  /* ---------- the page ---------- */
  const box = (id, on, name) => '<input type="checkbox" role="switch" data-change="boonOn" data-id="' + id + '"' + (on ? ' checked' : '') + ' aria-label="' + esc(name) + '" aria-describedby="bn-' + id + '"><span class="tog-box" aria-hidden="true"></span>';
  function wanted(f, i, n) {
    const step = (v, cls, label, off) => '<button type="button" class="ask-m ' + cls + '" data-act="boonMove" data-id="' + f.id + '" data-v="' + v + '" aria-label="' + label + ': ' + esc(f.name) + '"' + (off ? ' aria-disabled="true"' : '') + '>' + UI().icon('arrowup', 20, off ? '#4d3a3d' : '#d9c6b2') + '</button>';
    return '<li data-k="p-' + f.id + '" ' + f.color + '><b class="ask-n">' + (i + 1) + '</b>' + f.pic + words(f).replace(' id="bn-' + f.id + '"', '') + '<span class="ask-b">' + step('top', 'top', 'Move to top', !i) + step(-1, 'up', 'Move up', !i) + step(1, 'down', 'Move down', i === n - 1) + '<label class="tog bn-s">' + box(f.id, true, f.name) + '</label></span></li>';
  }
  const owned = (f, on, fresh) => '<li data-k="c-' + f.id + '" ' + f.color + (on ? ' class="on"' : '') + '><label class="tog bn-r">' + f.pic + words(f) + (fresh ? '<em class="new">New</em>' : '') + box(f.id, on, f.name) + '</label></li>';
  X.blocks = function (h) {
    const list = B.list().filter(id => data()[id]), n = list.length, all = st.all || n <= FEW + 1, on = new Set(list), fresh = new Set(B.fresh()), here = met(h), l = shown(h), c = B.count(), lit = l.filter(f => on.has(f.id)).length, high = !list.slice(lit).some(id => l.some(f => f.id === id)), out = [], off = no => (no ? 'aria-disabled="true"' : '');
    out.push(['head', h.head('Boons', 'When time runs out, the boon with the highest priority is taken. If none is on offer, the best fit is taken.')], ['auto', '<div class="set">' + h.reroll() + '</div>'], ['g-p', h.group('Priority', n + ' on')]);
    const undo = () => (B.canUndo() ? '<button type="button" class="btn small" data-act="boonUndo">Undo</button>' : '');
    if (!n) out.push(['none-p', '<p class="empty">No boons are on.</p>' + (B.canUndo() ? '<div class="tools">' + undo() + '</div>' : '')]);
    else out.push(['prio', '<div class="set asks bn-p"><ol>' + (all ? list : list.slice(0, FEW)).map((id, i) => wanted(facts(id, h), i, n)).join('') + '</ol><div class="tools">' + (n > FEW + 1 ? '<button type="button" class="btn small" data-act="boonAll" aria-expanded="' + all + '">' + (all ? 'Show fewer' : 'Show all ' + n) + '</button>' : '') + '<button type="button" class="btn small" data-act="boonSort" ' + off(B.sorted()) + '>Sort by rarity</button>' + undo() + '</div></div>']);
    out.push(['g-c', h.group('Collection', c.have + ' of ' + c.of + ' discovered')]);
    if (!here.length) out.push(['none-c', '<p class="empty">Boons you are offered appear here.</p>']);
    else {
      const tags = ORDER.filter(t => here.some(f => data()[f.id].tag === t)), rares = MD.RARITIES.map((r, i) => [i, r.name]).filter(r => here.some(f => f.r === r[0])).reverse();
      out.push(['tools', '<div class="bn-f"><label class="pick bn-q"><span>Search</span><input type="search" data-find="boons" value="' + esc(st.find) + '" placeholder="Name, type or effect" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></label>' + h.select('boonSortBy', 'Sort by', [['rarity', 'Rarity'], ['type', 'Type'], ['name', 'Name'], ...(fresh.size || st.sort === 'new' ? [['new', 'New first']] : [])], st.sort) + h.select('boonType', 'Type', [['', 'All']].concat(tags.map(t => [t, TYPE[t]])), st.type) + h.select('boonRare', 'Rarity', [['', 'All'], ...rares], st.rare) + '</div>']);
      out.push(['turn', '<div class="tools bn-a"><span role="status">' + l.length + ' shown</span>' + '<button type="button" class="btn small" data-act="boonsOn" ' + off(lit === l.length) + '>Turn all on</button>' + h.armBtn('boonsOff', 'boonsOff', 'Turn all off', 'Turn off ' + lit + '?', off(!lit), 'small') + (bare() ? '' : '<button type="button" class="btn small" data-act="boonsTop" ' + off(high) + '>Move to top</button><button type="button" class="btn small" data-act="boonClear">Clear filters</button>') + '</div>']);
      out.push(l.length ? ['list', '<ul class="bn-l">' + l.map(f => owned(f, on.has(f.id), fresh.has(f.id))).join('') + '</ul>'] : ['none-l', '<p class="empty">No boon matches.</p>']);
    }
    out.push(['say', '<p class="vh" role="status">' + esc(st.said) + '</p>']); return out;
  };

  /* ---------- what is pressed ---------- */
  const dead = b => b.getAttribute('aria-disabled') === 'true', name = id => data()[id].name, place = id => B.list().indexOf(id) + 1;
  /* a boon has just left its row there, and another one lies under the finger: the second half of a double tap is not meant for that one */
  const slid = id => performance.now() - slid.at < 600 && id !== slid.id; slid.at = -1e9;
  X.acts = h => ({
    boonMove: (d, b) => { if (dead(b) || slid(d.id)) return; if (d.v === 'top') { st.still = B.top(d.id); slid.at = performance.now(); slid.id = d.id; } else { B.move(d.id, +d.v); st.grip = b; } st.said = name(d.id) + ': ' + place(d.id); },
    boonAll: (d, b) => { st.all = !st.all; if (st.all) st.still = true; else st.grip = b; },
    boonSort: (d, b) => { if (!dead(b) && B.sort()) st.said = 'Sorted by rarity'; }, boonUndo: () => { if (B.undo()) st.said = 'Undone'; },
    boonClear: (d, b) => { st.type = st.rare = st.find = ''; st.grip = b.closest('.tools'); },
    boonsOn: (d, b) => { if (dead(b)) return; st.grip = b; st.said = B.on(shown(h).map(f => f.id)) + ' turned on'; },
    boonsTop: (d, b) => { if (dead(b)) return; st.grip = b; st.said = B.raise(shown(h).map(f => f.id)) + ' moved to top'; },
    boonsOff: (d, b) => { st.grip = b; if (!dead(b) && h.arm('boonsOff')) st.said = B.off(shown(h).map(f => f.id)) + ' turned off'; }
  });
  const pick = (h, k) => (v, el) => { st[k] = v; st.grip = el; h.disarm(); };
  X.change = h => ({
    boonOn: (v, el) => { const id = el.dataset.id, up = el.closest('.bn-p'); if (up && slid(id)) { el.checked = !el.checked; return; } h.disarm(); if (up) { slid.at = performance.now(); slid.id = id; } if (el.checked) B.on(id); else B.off(id); if (el.closest('.bn-p')) st.still = true; else st.grip = el; st.said = name(id) + (el.checked ? ' on, priority ' + place(id) : ' off'); },
    boonSortBy: pick(h, 'sort'), boonType: pick(h, 'type'), boonRare: pick(h, 'rare')
  });
  X.find = (text, el) => { st.find = text; st.grip = el; };
  /* Escape empties the field, then leaves it. The page stays open */
  X.key = function (e) {
    const n = e.target; if (!n.matches || !n.matches('[data-find]')) return false; if (e.key === 'Enter' && !e.isComposing) { n.blur(); return true; } if (e.key !== 'Escape') return false;
    e.preventDefault(); e.stopPropagation(); if (n.value) { n.value = ''; n.dispatchEvent(new Event('input', { bubbles: true })); } else n.blur(); return true;
  };
  /* A repaint never moves what he looks at: the thing he pressed stays under his finger, else the first row in sight stays where it is. When the row he pressed is gone the next one gets the keyboard */
  let eye = null;      // a new one counts as seen once its row has been in view
  function watch(host) {
    if (!root.IntersectionObserver) { for (const id of B.fresh()) looked.add(id); return; }
    if (eye) eye.disconnect(); eye = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) looked.add(e.target.dataset.k.slice(2)); }); for (const n of host.querySelectorAll('.bn-l .new')) eye.observe(n.closest('li'));
  }
  X.hold = function (host) {
    const still = st.still, top = host.scrollTop, hot = document.activeElement, row = host.contains(hot) && hot.closest('.bn-p li'), at = row ? [...row.parentNode.children].indexOf(row) : -1; let a = st.grip && host.contains(st.grip) ? st.grip : null; st.grip = null; st.still = false;
    if (!a && !still && top > 0) { const edge = host.getBoundingClientRect().top; for (const n of host.querySelectorAll('li[data-k]')) if (n.getBoundingClientRect().bottom > edge) { a = n; break; } }
    const y = a ? a.getBoundingClientRect().top : 0;
    return () => {
      watch(host);
      if (a && a.isConnected) { const d = a.getBoundingClientRect().top - y; if (Math.abs(d) > 0.5) host.scrollTop += d; } else if (still && host.scrollTop !== top) host.scrollTop = top;
      if (row && !row.isConnected) { const l = host.querySelectorAll('.bn-p li'), n = l[Math.min(at, l.length - 1)], to = n ? n.querySelector('input') : host.querySelector('.bn-l input'); if (to) to.focus({ preventScroll: true }); }
    };
  };
  X.left = function () { if (looked.size) B.seen([...looked]); looked.clear(); st.said = ''; };
  MD.bus.on('change', d => { if (/^(wipe|import|restore)$/.test(d && d.what || '')) { looked.clear(); Object.assign(st, { type: '', rare: '', find: '', all: false, said: '' }); } });      // another game, another collection
})(typeof window !== 'undefined' ? window : globalThis);
