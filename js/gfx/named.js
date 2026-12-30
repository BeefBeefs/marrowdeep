/* Marrowdeep: pieces with a picture of their own. Relics (it.unique) and pieces of a set (it.set) are looked up here by name; whatever has no entry keeps the
   ordinary picture of its kind. Loads after icons.js, props.js, armoury-art.js and areas-i.js; the drawings come after it in named-arms.js, named-worn.js and
   named-sets.js. The name of a relic is its unique id, of a piece of a set 'set.slot' (it.set + '.' + it.slot).

   MD.Named.def(name, {
     like: 2,                      material the piece starts from (MD.Materials, 0 to 7). It looks the same at every depth
     mat: { metal: '#...', ... },  and what is different about it
     draw(a, hi, frame, plain) {}  weapons, and off hands of type dagger or hook: the whole thing with the Pen of icons.js (u along it from the grip, v across). The same drawing
                                   serves the icon, the hand and the figure on the Gear page. plain(t) draws the ordinary shape of its kind, tier t, in these materials
     fit: [mid, zoom, squeeze, shift, turn]   how it lies in the icon, where the kind's own does not suit
     icon(p, M) {}                 everything else: 32 x 32, straight on
     object(p, hi, M) {}           skulls and idols, round 0,0 and about 30 tall: icon and hand
     held: {...}                   shields { metal, trim, face, out (outline, points in 116 x 124, about 8,14 to 108,126), back(p, M) painted on the boards }, books { cover, ink }, lanterns { iron, lid, bail, edge, light, inside(p, x, y, frame) } as seen from behind them
   }) */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit; if (!K || !MD.Icons || !MD.WeaponArt) return;
  const N = 32, defs = Object.create(null), sprites = {}, done = {}, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const id = it => (it ? (typeof it.unique === 'string' && it.unique) || (typeof it.set === 'string' && it.set && it.set + '.' + it.slot) || (it.base === 'spade' && !MD.Icons.itemTier(it) ? 'plainspade' : '') : ''), of = name => defs[name] || null, get = it => of(id(it));
  const kindOf = it => (it.slot === 'offhand' && MD.Icons.itemKind(it) === 'tome' ? 'book' : MD.Icons.itemKind(it));

  const plainDraw = MD.WeaponArt.draw, Pen = MD.WeaponArt.Pen;
  MD.WeaponArt.draw = function (p, type, tier, map, hi, frame) {
    const [kind, name] = String(type).split('!'), d = name && defs[name]; if (!d || !d.draw) return plainDraw.call(MD.WeaponArt, p, kind, tier, map, hi, frame);
    const a = new Pen(p, d.M, map, hi); a.tier = d.like; frame = frame || 'icon'; d.draw(a, hi, frame, t => borrow(d.M, t, m => plainDraw.call(MD.WeaponArt, p, kind, t, m || map, hi, frame))); return a;
  };
  /* the ordinary drawings take their colours from MD.Materials: lend them ours for as long as it takes */
  function borrow(M, t, fn) { const L = MD.Materials, was = L[t]; L[t] = M; try { fn(); } finally { L[t] = was; } }

  function draw(it) {
    const name = id(it), d = defs[name]; if (sprites[name]) return sprites[name]; const kind = kindOf(it);
    return sprites[name] = K.draw(N, N, p => {
      if (d.icon) return d.icon(p, d.M);
      if (d.object) return p.with({ x: 16, y: 17.4, sx: 0.9, sy: 0.9 }, () => d.object(p, false, d.M));
      const [mid, z, sq, dv, turn] = d.fit || MD.WeaponArt.FIT[kind] || [10, 1, 1], at = u => (u < 10 ? 10 - (10 - u) * sq : u) - mid, c = Math.SQRT1_2, wide = dv == null ? (kind === 'spear' ? 1.25 : 1.1) : 1.05 * (turn || 1), s = dv || 0;
      MD.WeaponArt.draw(p, kind + '!' + name, d.like, (u, v) => [16 + (at(u) + (v + s) * wide) * c * z, 16 + ((v + s) * wide - at(u)) * c * z, z], false, 'icon');
    });
  }
  /* the trim of its rarity, as everywhere else: haze (and for a relic a halo) behind, brackets and glints in front */
  function canvas(it) {
    const uq = !!it.unique, r = MD.clamp(it.rarity | 0, 0, 4), key = id(it) + '/' + r + MD.RARITIES[r].color; if (done[key]) return done[key];
    const s = draw(it), c = K.cv(N, N), x = c.getContext('2d'), rgb = K.hex(MD.RARITIES[r].color).map(Math.round).join(','), a = v => 'rgba(' + rgb + ',' + v + ')';
    if (r || uq) { const g = x.createRadialGradient(16, 17, 2, 16, 17, 17); g.addColorStop(0, a(0.16 + r * 0.07)); g.addColorStop(1, a(0)); x.fillStyle = g; x.fillRect(0, 0, N, N); }
    if (uq) {
      const d = s.color.getContext('2d').getImageData(0, 0, N, N).data, on = (i, j) => i >= 0 && j >= 0 && i < N && j < N && d[(j * N + i) * 4 + 3], near = (i, j, q) => { for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) if (u * u + v * v <= q * q && on(i + u, j + v)) return true; return false; };
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!on(i, j)) { const q = near(i, j, 1) ? 0.95 : near(i, j, 2) ? 0.4 : 0; if (q) { x.fillStyle = a(q); x.fillRect(i, j, 1, 1); } }
    }
    x.drawImage(s.color, 0, 0); x.drawImage(s.glow, 0, 0); const len = r ? 2 + r : 0; x.fillStyle = a(0.95);
    if (len) for (const [i, j, sx, sy] of [[0, 0, 1, 1], [31, 0, -1, 1], [0, 31, 1, -1], [31, 31, -1, -1]]) { if (r < 3 && (i > 0) !== (j > 0)) continue; for (let k = 0; k < len; k++) { x.fillRect(i + sx * k, j, 1, 1); x.fillRect(i, j + sy * k, 1, 1); } }
    if (r >= 2 || uq) {      // the glints stand where the drawing leaves room for them
      const d = s.color.getContext('2d').getImageData(0, 0, N, N).data, free = (i, j) => { let n = 0; for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) if (d[((j + v) * N + i + u) * 4 + 3]) n++; return n; };
      const spots = [[26, 6], [5, 22], [27, 26], [6, 6], [26, 16], [5, 13]].map((q, i) => [q[0], q[1], free(q[0], q[1]) + i * 0.1]).sort((u, v) => u[2] - v[2]);
      [3, 2, 1].slice(0, uq ? 3 : r > 3 ? 2 : 1).forEach((q, n) => { const [i, j] = spots[n]; x.fillStyle = a(0.9); for (let k = -q; k <= q; k++) { x.fillRect(i + k, j, 1, 1); x.fillRect(i, j + k, 1, 1); } x.fillStyle = '#fffaf0'; x.fillRect(i, j, 1, 1); if (q > 1) { x.fillRect(i - 1, j, 3, 1); x.fillRect(i, j - 1, 1, 3); } });
    }
    return done[key] = c;
  }

  const old = { itemCanvas: MD.Icons.itemCanvas, itemSprite: MD.Icons.itemSprite, item: MD.Icons.item, itemHtml: MD.Icons.itemHtml, itemPaint: MD.Icons.itemPaint }, enlarge = c => { const b = K.cv(N * 4, N * 4), x = b.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, N * 4, N * 4); return b; };
  Object.assign(MD.Icons, {
    itemCanvas: it => (get(it) ? canvas(it) : old.itemCanvas.call(MD.Icons, it)),
    itemSprite: it => (get(it) ? draw(it) : old.itemSprite.call(MD.Icons, it)),
    itemPaint(it) { const d = get(it); return d ? d.icon ? p => d.icon(p, d.M) : null : old.itemPaint.call(MD.Icons, it); },
    item(it) { if (!get(it)) return old.item.call(MD.Icons, it); const c = canvas(it); return c.url || (c.url = c.toDataURL()); },
    itemHtml(it, o) {
      if (!get(it)) return old.itemHtml.call(MD.Icons, it, o); o = o || {}; const s = o.size || N, k = s * (root.devicePixelRatio || 1) / N, even = k >= 1 && Math.abs(k - Math.round(k)) < 0.01, c = canvas(it), src = even ? this.item(it) : c.big || (c.big = enlarge(c).toDataURL());
      return '<img class="ico-item' + (o.cls ? ' ' + o.cls : '') + '" src="' + src + '" width="' + s + '" height="' + s + '" alt="" draggable="false"' + (even ? ' style="image-rendering:pixelated"' : '') + '>';
    }
  });

  MD.Named = {
    def(name, d) { d.like = d.like == null ? 2 : d.like; d.M = Object.assign({}, MD.Materials[d.like], d.mat, { id: 'own/' + name }); if (d.held) for (const k of ['metal', 'trim']) if (d.held[k]) d.M[k] = d.held[k]; defs[name] = d; },
    of, get, id, names: () => Object.keys(defs), has: name => own(defs, name),
    mark: it => (get(it) ? '!' + id(it) : ''),
    pen: it => !!(get(it) && get(it).draw)
  };
})(typeof window !== 'undefined' ? window : globalThis);
