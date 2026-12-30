/* Marrowdeep tree view: a pan and zoom map of MD.DATA.tree on two stacked canvases.
   'scene' holds ground, sigils, links and nodes and is only redrawn when the camera or the tree changes.
   'fx' holds the cheap moving parts (pulses, sparks, planned path) so an idle tree costs next to nothing. */
(function (root) {
  'use strict';
  const MD = root.MD, clamp = MD.clamp, TAU = Math.PI * 2;
  const COL = { soot: '#1c1216', bone: '#efe3cf', dim: '#b39d93', glow: '#63d3b4', line: '#553a3f', ink: '#24151b', blood: '#e2533a', marrow: '#f3d9b8' };
  const MAX_SCALE = 2.3, NEAR_SCALE = 0.92, LOD_DOTS = 0.3;
  const TYPE_NAME = { root: 'Root', small: 'Passive', notable: 'Notable', keystone: 'Keystone', ability: 'Ability', endless: 'Endless' };
  const ICON_SIZE = { root: 46, small: 22, notable: 30, ability: 27, keystone: 38, endless: 26 };
  const DISPLAY = '"Grenze Gotisch","Old English Text MT",Georgia,serif', TEXT = '"Alegreya Sans","Segoe UI",system-ui,sans-serif';

  /* what a node is to you right now, told by its colour: rim, face, picture, and what it means */
  const LOOK = {
    far: ['#57484c', '#231a1e', '#7c6b6b', 'Out of reach'], poor: ['#b8523c', '#3b1a18', '#f0a184', 'Within reach, too dear'], ready: ['#f2c14e', '#5c4012', '#fff0b8', 'You can buy it'],
    part: ['#6ea8ff', '#1d3565', '#dbe9ff', 'Bought, with ranks to go'], full: ['#63d3b4', '#2c8a73', '#f0fff9', 'Finished'], rest: ['#46766b', '#18312c', '#82a89e', 'Laid to rest'], root: ['#efe3cf', '#6b5248', '#fff6e4']
  };
  let el, scene, fx, sx, fxx, card, ui = {}, W = 0, H = 0, dpr = 1;
  let tree, N, list, links = [], regionOf = {};
  const cam = { x: 0, y: 0, s: NEAR_SCALE };
  let fitScale = 0.15, fly = null, vel = null, sceneDirty = true, fxDirty = true, stale = true, raf = 0, lastT = 0, lastFx = 0, inited = false, placed = false;
  let hover = null, pinned = null, cardId = null, cardTimer = 0, plan = null, query = '', matches = null, matchAt = -1, onlyAfford = false;
  let sparks = [], bursts = [], motes = [], floats = [], buyable = [], names = [];
  let whole = true;         // false while the first few nodes are bought: then only what is needed for that is on the page
  let coarse = false, busy = false;   // busy: many ranks are being bought, look at them once at the end
  let paths = {};           // Path2D batches rebuilt by refresh()

  /* ---------- access to the save, tolerant of a missing meta module ---------- */
  const meta = () => MD.Meta || null;
  const rankOf = id => { const M = meta(); return id === 'root' ? 1 : M && M.nodeRank ? M.nodeRank(id) || 0 : 0; };
  const bank = () => { const M = meta(); return M && M.save ? M.save.marrow || 0 : 0; };
  const costOf = n => { const M = meta(); return M && M.nodeCost ? M.nodeCost(n.id) : Math.max(1, Math.round(n.cost * Math.pow(n.growth, rankOf(n.id)))); };
  const calm = () => { const M = meta(), p = M && M.save && M.save.prefs; return !!(p && p.reducedMotion) || (root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches); };
  const sfx = name => { try { if (MD.Audio && MD.Audio.play) MD.Audio.play(name); } catch (e) { /* silence is fine */ } };
  const known = () => { const M = meta(); return !(M && M.treeKnown) || M.treeKnown(); };
  const resting = n => { const M = meta(); return n.type === 'keystone' && !!(M && M.resting && M.resting(n.id)); };
  const visible = () => el && el.isConnected && W > 0 && H > 0 && el.offsetParent !== null && !document.hidden;
  const icon = (id, size, color) => MD.Icons && MD.Icons.html ? MD.Icons.html(id, { size, color }) : '';

  /* ---------- prepare the graph once ---------- */
  function build() {
    tree = MD.DATA.tree; N = tree.nodes; list = Object.values(N);
    for (const r of tree.regions) regionOf[r.id] = r;
    for (const n of list) {
      n._r = tree.radius[n.type]; n._rank = 0; n._state = 'far'; n._alpha = 1; n._ok = false;
      const flag = n.type === 'keystone' && n.mods.find(m => MD.STATS[m[0]].unit === 'flag'); n._flag = flag ? flag[0] : null; n._rest = false;
      const ab = n.unlock && MD.DATA.abilities && MD.DATA.abilities[n.unlock];
      n._find = [n.name, n.mods.map(MD.Stats.text).join(' '), TYPE_NAME[n.type], regionOf[n.region] ? regionOf[n.region].name : '', ab ? ab.name : n.unlock || ''].join(' ').toLowerCase();
    }
    for (const n of list) for (const id of n.links) if (n.id < id) {
      const b = N[id], a = n, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
      let h = 0; for (const c of a.id + id) h = (h * 31 + c.charCodeAt(0)) | 0;
      const bend = (((h >>> 3) % 100) / 100 - 0.5) * L * 0.2;
      links.push({ a, b, L, cx: (a.x + b.x) / 2 - dy / L * bend, cy: (a.y + b.y) / 2 + dx / L * bend });
    }
    for (const r of tree.regions) {
      const p = r._path = new Path2D(), closed = r._fill = new Path2D();
      for (const s of r.sigil) { trace(p, s); if (s.closed) trace(closed, s); }
      const own = list.filter(n => n.region === r.id), xs = own.map(n => n.x), ys = own.map(n => n.y);
      r._box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
      r._count = own.length;
    }
  }
  function trace(p, s) {
    const q = s.pts, n = q.length; p.moveTo(q[0][0], q[0][1]);
    const at = i => s.closed ? q[(i + n) % n] : q[clamp(i, 0, n - 1)];
    for (let i = 0; i < (s.closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      if (s.smooth) p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); else p.lineTo(c[0], c[1]);
    }
    if (s.closed) p.closePath();
  }
  const onLink = (l, t) => { const u = 1 - t; return [u * u * l.a.x + 2 * u * t * l.cx + t * t * l.b.x, u * u * l.a.y + 2 * u * t * l.cy + t * t * l.b.y]; };
  /* a link is a long thin bone: knuckled where it meets a node, narrow in the middle */
  function bonePath(p, l, w) {
    const left = [], right = [], S = 8;
    for (let i = 0; i <= S; i++) {
      const t = i / S, q = onLink(l, t), dx = 2 * (1 - t) * (l.cx - l.a.x) + 2 * t * (l.b.x - l.cx), dy = 2 * (1 - t) * (l.cy - l.a.y) + 2 * t * (l.b.y - l.cy), d = Math.hypot(dx, dy) || 1;
      const k = w * (0.55 + 1.5 * Math.pow(Math.abs(2 * t - 1), 3)), nx = -dy / d * k, ny = dx / d * k;
      left.push([q[0] + nx, q[1] + ny]); right.push([q[0] - nx, q[1] - ny]);
    }
    left.concat(right.reverse()).forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath();
  }

  /* ---------- state from the save ---------- */
  function refresh() {
    if (!inited) return;
    if (busy || !visible()) { stale = true; return; }
    stale = false; whole = known();
    const M = meta(), all = canAll(); let owned = 0;
    const dist = {}, q = [];
    for (const n of list) { n._rank = rankOf(n.id); if (n._rank > 0) { dist[n.id] = 0; q.push(n.id); if (n.id !== 'root') owned++; } }
    for (let i = 0; i < q.length; i++) for (const l of N[q[i]].links) if (dist[l] == null) { dist[l] = dist[q[i]] + 1; q.push(l); }
    buyable = [];
    for (const n of list) {
      const d = dist[n.id] == null ? 9 : dist[n.id];
      n._near = d <= 2; n._full = n._rank >= n.max; n._cost = n._full ? 0 : costOf(n);
      n._ok = n.id !== 'root' && !n._full && d <= 1 && !!(M && M.canBuy ? (c => c.ok || c.shut)(M.canBuy(n.id)) : bank() >= n._cost);      // within his means. Whether the tree is open for business is another matter: shut()
      n._state = n._full ? 'full' : n._rank ? 'owned' : d === 1 ? 'open' : 'far';
      n._rest = n._rank > 0 && resting(n);
      n._look = n.id === 'root' ? 'root' : n._full ? n._rest ? 'rest' : 'full' : n._rank ? 'part' : d !== 1 ? 'far' : n._ok ? 'ready' : 'poor';
      n._fog = d <= 1 ? 1 : d === 2 ? 0.94 : d === 3 ? 0.84 : 0.72;
      n._out = all && n.id !== 'root' && !!M.planned && !M.planned(n.id);
      if (n._ok) buyable.push(n);
    }
    paths = { far: new Path2D(), open: new Path2D(), lit: new Path2D(), litLine: new Path2D(), track: new Path2D(), arc: new Path2D(), done: new Path2D() };
    for (const l of links) {
      const on = (l.a._rank > 0) + (l.b._rank > 0);
      bonePath(on === 2 ? paths.lit : on ? paths.open : paths.far, l, on === 2 ? 3 : 2.5);
      if (on === 2) { paths.litLine.moveTo(l.a.x, l.a.y); paths.litLine.quadraticCurveTo(l.cx, l.cy, l.b.x, l.b.y); }
      l._on = on;
    }
    for (const n of list) {
      if (n.max <= 1 || n.type === 'endless') continue;
      const r = n._r + 5.5, seg = TAU / n.max, gap = Math.min(0.16, seg * 0.22);
      for (let i = 0; i < n.max; i++) { const a = -Math.PI / 2 + i * seg + gap / 2, p = i >= n._rank ? paths.track : n._full ? paths.done : paths.arc; p.moveTo(n.x + Math.cos(a) * r, n.y + Math.sin(a) * r); p.arc(n.x, n.y, r, a, a + seg - gap); }
    }
    motes = motes.filter(m => m.l._on === 2);
    applyFilter();
    ui.count.innerHTML = whole ? owned + '\u00a0of ' + (list.length - 1) + '<span> nodes</span>' : !owned ? 'No nodes yet' : owned + (owned === 1 ? ' node' : ' nodes');
    ui.find.hidden = ui.respec.hidden = ui.key.hidden = !whole; if (!whole && !ui.search.hidden) toggleSearch(false);
    ui.affordN.textContent = buyable.length || ''; ui.afford.title = buyable.length ? 'Show the ' + (buyable.length === 1 ? 'node' : buyable.length + ' nodes') + ' you can afford' : 'You cannot afford anything yet'; ui.afford.setAttribute('aria-label', ui.afford.title);
    showHint();
    ui.all.hidden = !all; ui.all.disabled = shut(); ui.respec.disabled = !owned || shut();
    for (const b of ui.jump.querySelectorAll('[data-region]')) { const r = b.dataset.region, k = list.filter(n => n.region === r && n._rank > 0).length; b.hidden = !(regionOf[r]._named = whole || k > 0); b.querySelector('small').innerHTML = !k ? '' : whole ? k + '<u>/' + regionOf[r]._count + '</u>' : k; b.classList.toggle('tv-can', buyable.some(n => n.region === r)); }
    if (cardId) { plan = planTo(N[cardId]); drawCard(); if (!spot) placeCard(); else trim(); }
    sceneDirty = fxDirty = true; wake();
  }
  /* a line under the node count: how to start, or what a region is about just after jumping to it */
  let about = null, aboutTimer = 0, said = '', saidTimer = 0;
  function showHint() {
    if (said === SHUT && !shut()) said = '';
    const fresh = !list.some(n => n._rank && n.id !== 'root'), text = said ? said : about ? about.desc : shut() ? SHUT : fresh && cam.s > 0.45 ? buyable.length ? (coarse ? 'Tap' : 'Click') + ' a gold node to see what it does, and once more to buy it.' : 'Bring some marrow back, then spend it here.' : '';
    ui.hint.hidden = !text || !ui.search.hidden && W < 640; if (text && ui.hint.textContent !== text) ui.hint.textContent = text; ui.hint.style.borderColor = about && !said ? about.color : ''; ui.side.hidden = ui.hint.hidden && !(whole && W >= 640 && H > 420); bars();
  }
  /* what the strips and the panel cover, in the pixels of the map: no name is put there. Measured when they change, not while the map moves */
  let covers = [], barTop = 58, barLow = 58;
  function bars() {
    barTop = ui.top.offsetHeight; barLow = ui.bottom.offsetHeight; el.style.setProperty('--low', barLow + 'px'); covers = [[0, 0, W, barTop], [0, H - barLow, W, H]];
    if (!ui.side.hidden) covers.push([0, barTop, ui.side.offsetLeft + ui.side.offsetWidth, ui.side.offsetTop + ui.side.offsetHeight]); if (!ui.search.hidden && W < 640) covers.push([0, barTop, W, barTop + 54]); if (W >= 480) covers.push([W - 56, H - barLow - 104, W, H]);
  }
  function say(text) { said = text; clearTimeout(saidTimer); saidTimer = setTimeout(() => { said = ''; showHint(); }, 7000); showHint(); }
  function tellAbout(r) { said = ''; about = r; clearTimeout(aboutTimer); aboutTimer = setTimeout(() => { about = null; showHint(); }, 5000); showHint(); }
  function applyFilter() {
    const q = query.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
    matches = words.length ? list.filter(n => n.id !== 'root' && words.every(w => n._find.includes(w))) : null;
    const hit = matches && new Set(matches), active = hit || onlyAfford;
    for (const n of list) { n._hit = active ? (!hit || hit.has(n)) && (!onlyAfford || n._ok) : false; n._alpha = !active ? n._fog : n._hit ? 1 : n.id === 'root' ? 0.7 : 0.26; }
    ui.found.textContent = !matches ? '' : matches.length ? (matchAt >= 0 ? matchAt + 1 + '/' : '') + matches.length : 'None';
    ui.next.disabled = !(matches && matches.length); ui.afford.setAttribute('aria-pressed', onlyAfford);
    ui.none.hidden = !(onlyAfford && !list.some(n => n._hit));
    sceneDirty = fxDirty = true; wake();
  }
  /* cheapest chain of nodes from what you own to a node you cannot reach yet */
  function planTo(target) {
    if (!target || target._rank > 0 || target._state === 'open') return null;
    const cost = {}, from = {}, open = new Set();
    for (const n of list) if (n._rank > 0) { cost[n.id] = 0; open.add(n.id); }
    while (open.size) {
      let best = null; for (const id of open) if (best == null || cost[id] < cost[best]) best = id;
      open.delete(best); if (best === target.id) break;
      for (const l of N[best].links) { const c = cost[best] + (N[l]._cost || 1); if (cost[l] == null || c < cost[l]) { cost[l] = c; from[l] = best; open.add(l); } }
    }
    const ids = []; let at = target.id; while (from[at]) { ids.unshift(at); at = from[at]; } ids.unshift(at);
    return ids.length > 1 ? { ids, cost: cost[target.id], steps: ids.length - 1 } : null;
  }

  /* ---------- carved medallions, drawn once per look and resolution ---------- */
  const stamps = new Map(), glyphs = new Map(), masks = new Map();   // masks: which pixels a shape covers, the same for every look
  const mixHex = (a, b, t) => { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = h(a), y = h(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',') + ')'; };
  function outline(c, type, r) {
    c.beginPath();
    if (type === 'notable') { // a ring of knuckles
      for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU - Math.PI / 2, k = r * (0.94 + 0.075 * Math.abs(Math.cos(a * 4))); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); }
    } else if (type === 'ability') { // a headstone
      const w = r * 0.88, t = -r * 0.98, b = r * 0.94; c.moveTo(-w, b); c.lineTo(-w, t + w); c.arc(0, t + w, w, Math.PI, 0); c.lineTo(w, b); c.lineTo(w * 0.72, b * 0.93); c.lineTo(-w * 0.7, b * 1.02);
    } else if (type === 'keystone') { // eight points, four of them long
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU - Math.PI / 2, k = r * (i % 4 === 0 ? 1.16 : i % 2 === 0 ? 1 : 0.83); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); }
    } else c.arc(0, 0, type === 'endless' ? r * 0.84 : r, 0, TAU);
    c.closePath();
  }
  /* painted pixel by pixel. R: radius in art pixels. on: it can be bought, or is finished, and shines */
  function stamp(type, look, R, on) {
    const key = type + look + R + on; let q = stamps.get(key); if (q) return q; if (stamps.size > 500) stamps.clear();
    const K = MD.SpriteKit, hex = K.hex, half = Math.ceil(R * 1.2) + (on ? 6 : 3), n = half * 2 + 1, c = K.cv(n, n), x = c.getContext('2d'), im = x.createImageData(n, n), D = im.data, L = LOOK[look], rim = hex(L[0]), face = hex(L[1]), INK = [14, 8, 11], v = K.noise(R * 7 + type.length), lip = Math.max(1, Math.round(R * (type === 'keystone' ? 0.24 : 0.17)));
    const inside = r => { const k = type + r + '|' + half; let m = masks.get(k); if (m) return m; if (masks.size > 600) masks.clear(); masks.set(k, m = new Uint8Array(n * n)); x.setTransform(1, 0, 0, 1, 0, 0); outline(x, type, r); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (x.isPointInPath(i - half, j - half)) m[j * n + i] = 1; return m; };
    const edge = inside(R + 1.2), body = inside(R), hole = inside(R - lip), core = look === 'full' ? inside(R - lip - 1.4) : hole, halo = on ? inside(R + 4.5) : null, near = on ? inside(R + 2.8) : null;
    for (let j = 0, i = 0; j < n; j++) for (let a = 0; a < n; a++, i++) {
      const dx = (a - half) / R, dy = (j - half) / R, lit = -(dx + dy) * 0.75, odd = a + j & 1; let col = null, al = 255;
      if (hole[i]) col = !core[i] ? K.mix(rim, [255, 255, 255], 0.35) : K.mix(face, lit > 0.55 + (odd ? 0.1 : 0) ? INK : rim, lit > 0.55 + (odd ? 0.1 : 0) ? 0.45 : lit < -0.5 - (odd ? 0.12 : 0) ? 0.16 : v(a, j) > 0.8 ? 0.08 : 0);
      else if (body[i]) { const e = lit + (odd ? 0.08 : -0.08); col = e > 0.35 ? K.mix(rim, [255, 250, 235], 0.45) : e < -0.35 ? K.mix(rim, INK, 0.45) : rim; if (type === 'notable' && R > 8 && Math.abs(((Math.atan2(dy, dx) / Math.PI * 4 + 8.5) % 1) - 0.5) < 0.09) col = K.mix(rim, INK, 0.6); if (type === 'endless' && R > 8 && ((Math.atan2(dy, dx) / Math.PI * 7 + 14) % 1) < 0.28) col = K.mix(rim, INK, 0.65); }
      else if (edge[i]) col = INK; else if (near && near[i]) { col = rim; al = odd ? 190 : 90; } else if (halo && halo[i] && odd && j & 1) { col = rim; al = 120; }
      if (col) { D[i * 4] = col[0]; D[i * 4 + 1] = col[1]; D[i * 4 + 2] = col[2]; D[i * 4 + 3] = al; }
    }
    x.putImageData(im, 0, 0); const flat = K.cv(n, n), y = flat.getContext('2d'); y.fillStyle = '#1a1014'; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (edge[j * n + i]) y.fillRect(i, j, 1, 1); q = { c, half, n, flat }; stamps.set(key, q); return q;
  }
  function glyph(id, color, px) {
    if (!MD.Icons || !MD.Icons.canvas) return null;
    const k = px <= 20 ? 1 : px <= 40 ? 2 : px <= 60 ? 3 : 5, key = id + color + k; let g = glyphs.get(key);
    if (!g) { try { g = MD.Icons.canvas(id, 20 * k, color); } catch (e) { g = null; } glyphs.set(key, g); }
    return g;
  }

  /* ---------- scene ---------- */
  let grain = null;
  function ground() {
    if (grain) return grain;
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), im = x.createImageData(256, 256), r = MD.rng(91);
    for (let i = 0; i < 65536; i++) { const v = r(), d = v > 0.5 ? 255 : 0; im.data[i * 4] = d; im.data[i * 4 + 1] = d * 0.85; im.data[i * 4 + 2] = d * 0.8; im.data[i * 4 + 3] = Math.pow(Math.abs(v - 0.5) * 2, 6) * (d ? 16 : 46); }
    x.putImageData(im, 0, 0);
    // a few pebbles and scratches so the dirt has scale
    for (let i = 0; i < 26; i++) { const px = r() * 256, py = r() * 256, q = 0.8 + r() * 2.2; x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(px, py + 0.8, q * 1.3, q, r() * 3, 0, TAU); x.fill(); x.fillStyle = 'rgba(150,120,110,.10)'; x.beginPath(); x.ellipse(px, py, q * 1.2, q * 0.8, r() * 3, 0, TAU); x.fill(); }
    return grain = x.createPattern(c, 'repeat');
  }
  const WASH = 2300; let wash = null;
  function earth() {
    if (wash) return wash;
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d', { alpha: false }), k = 128 / WASH;
    const pool = (px, py, r, col, a) => { const g = x.createRadialGradient(px, py, 0, px, py, r), h = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)).join(','); g.addColorStop(0, 'rgba(' + h + ',' + a + ')'); g.addColorStop(0.5, 'rgba(' + h + ',' + a * 0.45 + ')'); g.addColorStop(1, 'rgba(' + h + ',0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); };
    x.fillStyle = COL.soot; x.fillRect(0, 0, 256, 256);
    for (const r of tree.regions) pool(128 + (r._box.x0 + r._box.x1) / 2 * k, 128 + (r._box.y0 + r._box.y1) / 2 * k, 700 * k, r.color, 0.15);
    pool(128, 128, 900 * k, '#5a3a38', 0.7);
    return wash = c;
  }
  /* art pixels: PX device pixels each. The ground, the bones between nodes and everything that moves are drawn on sheets that coarse */
  let PX = 2, low = null;
  const world = (c, q) => { q = q || dpr / PX; c.setTransform(cam.s * q, 0, 0, cam.s * q, (W / 2 - cam.x * cam.s) * q, (H / 2 - cam.y * cam.s) * q); };
  const toScreen = (x, y) => [(x - cam.x) * cam.s + W / 2, (y - cam.y) * cam.s + H / 2];
  const toWorld = (px, py) => [(px - W / 2) / cam.s + cam.x, (py - H / 2) / cam.s + cam.y];

  function drawScene() {
    const s = cam.s, q = dpr / PX, far = clamp((0.62 - s) / 0.4, 0, 1); // 1 when fully zoomed out
    if (!low) low = document.createElement('canvas'); const lw = Math.ceil(scene.width / PX), lh = Math.ceil(scene.height / PX); if (low.width !== lw || low.height !== lh) { low.width = lw; low.height = lh; } let c = low.getContext('2d', { alpha: false });
    c.setTransform(q, 0, 0, q, 0, 0); c.globalAlpha = 1; c.fillStyle = COL.soot; c.fillRect(0, 0, W, H);
    const [wx0, wy0] = toWorld(0, 0), [wx1, wy1] = toWorld(W, H), gs = s < 0.35 ? 2.6 : 1.3;
    world(c); c.imageSmoothingEnabled = true; c.drawImage(earth(), -WASH, -WASH, WASH * 2, WASH * 2);
    c.save(); c.scale(gs, gs); c.imageSmoothingEnabled = false; c.fillStyle = ground(); c.fillRect(wx0 / gs, wy0 / gs, (wx1 - wx0) / gs, (wy1 - wy0) / gs); c.restore();

    // engraving: a dark cut with a lit lower edge
    c.lineJoin = c.lineCap = 'round';
    const seen = b => b.x1 + 260 > wx0 && b.x0 - 260 < wx1 && b.y1 + 260 > wy0 && b.y0 - 260 < wy1;
    c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.22)'; c.beginPath(); for (const R of [330, 660, 1000, 1330]) { c.moveTo(R, 0); c.arc(0, 0, R, 0, TAU); } c.stroke();
    for (const r of tree.regions) {
      if (!seen(r._box)) continue;
      c.globalAlpha = 0.09 + far * 0.1; c.fillStyle = r.color; c.fill(r._fill);
      c.globalAlpha = 0.5; c.strokeStyle = '#0b0609'; c.lineWidth = 7; c.stroke(r._path);
      c.globalAlpha = 0.2 + far * 0.22; c.strokeStyle = r.color; c.lineWidth = 2.4; c.save(); c.translate(1.6, 2.2); c.stroke(r._path); c.restore();
    }
    names = []; if (s >= LOD_DOTS) drawNames(c, far);


    // links
    world(c); const dimLinks = matches || onlyAfford ? 0.45 : 1;
    c.globalAlpha = dimLinks; c.strokeStyle = '#0d070a'; c.lineWidth = 3; c.stroke(paths.far); c.stroke(paths.open);
    c.fillStyle = far > 0.8 ? '#5e464a' : '#4d363b'; c.fill(paths.far); c.fillStyle = '#9b8274'; c.fill(paths.open);
    if (far > 0.8) { c.lineWidth = 2.2; c.strokeStyle = '#5e464a'; c.stroke(paths.far); }
    c.strokeStyle = COL.glow; c.globalAlpha = 0.13 * dimLinks; c.lineWidth = 24; c.stroke(paths.litLine); c.globalAlpha = 0.28 * dimLinks; c.lineWidth = 12; c.stroke(paths.litLine);
    c.globalAlpha = dimLinks; c.strokeStyle = '#17352f'; c.lineWidth = 3; c.stroke(paths.lit); c.fillStyle = '#a9ecd6'; c.fill(paths.lit);
    if (s < LOD_DOTS) { c.strokeStyle = COL.glow; c.lineWidth = 1.6 / s; c.stroke(paths.litLine); }

    if (s < LOD_DOTS) { drawDots(c); drawNames(c, far); } else drawTracks(c); c.globalAlpha = 1;
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalAlpha = 1; sx.imageSmoothingEnabled = false; sx.drawImage(low, 0, 0, lw * PX, lh * PX);
    if (s >= LOD_DOTS) drawNodes(sx, wx0, wy0, wx1, wy1);
    sx.globalAlpha = 1;
  }
  /* names of the regions, cut into the rim, always readable. While the nodes are only dots they are drawn after them, each on the nearest spot that is free */
  function drawNames(c, far) {
    const s = cam.s, q = dpr / PX, F = MD.PixelFont, big = 108 * s * q > 26 ? 2 : 1, off = s < LOD_DOTS ? nameSpots(big / q) : null, put = (t, x, y, col) => { c.fillStyle = col; F.write(t, 'tall', 0, 0, (i, j) => c.fillRect(x + i * big, y + j * big, big, big)); }; c.setTransform(1, 0, 0, 1, 0, 0);
    for (const r of tree.regions) {
      if (r._named === false) continue;      // a calmer first page: only where he has something
      const size = 12 * big / q, [ox, oy, w] = off ? off[r.id] : outward(r, big / q), [lx, ly] = toScreen(r.label[0], r.label[1]), x = lx + ox, y = ly + oy;
      if (x + w < 0 || x - w > W || y + size < 0 || y - size > H) continue; const ax = Math.round((x - w / 2) * q), ay = Math.round((y - size / 2) * q);
      c.globalAlpha = 0.85; put(r.name, ax, ay + big, '#0b0609'); c.globalAlpha = 0.6 + far * 0.4; put(r.name, ax, ay, r.color);
      if (s < 0.5) names.push({ r, x0: x - w / 2 - 6, x1: x + w / 2 + 6, y0: y - size * 0.6, y1: y + size * 0.6 });
    }
  }
  /* from the point on the rim: hang the word outside of it whatever its angle. k: CSS pixels to an art pixel */
  function outward(r, k) { const len = Math.hypot(r.label[0], r.label[1]), w = MD.PixelFont.width(r.name, 'tall') * k; return [r.label[0] / len * (w / 2 + 4), r.label[1] / len * (6 * k + 4), w]; }
  /* the same for the whole tree from afar: clear of the dots and of each other and, where all of it fits, clear of the bars as well. Found once for each size of the map and kept relative to it, so nothing jumps while it moves */
  const RINGS = []; for (let y = -132; y <= 132; y += 4) for (let x = -220; x <= 220; x += 4) RINGS.push([x, y, Math.hypot(x, y * 1.15)]); RINGS.sort((a, b) => a[2] - b[2]);
  let spots = null, spotsFor = '';
  function nameSpots(k) {
    const s = cam.s, whole = s <= fitScale * 1.03, key = [s.toFixed(4), k, W, H, whole, covers.length, tree.regions.map(r => +(r._named !== false)).join('')].join(); if (key === spotsFor) return spots; spotsFor = key; spots = {};
    const f = fitAll(), sx = x => (x - f.x) * s + W / 2, sy = y => (y - f.y) * s + H / 2, grow = clamp(0.26 / s, 1, 1.5), taken = whole ? covers.slice() : [], h = 12 * k, dots = list.map(n => [sx(n.x), sy(n.y), n._r * grow * s * (n.type === 'keystone' ? 1.2 : 0.9) + 5]);
    for (const r of [...tree.regions].sort((a, b) => Math.abs(a.label[0]) - Math.abs(b.label[0]))) {      // those over and under it have the least choice
      const [ox, oy, w] = outward(r, k), x0 = sx(r.label[0]) + ox, y0 = sy(r.label[1]) + oy; spots[r.id] = [ox, oy, w]; if (r._named === false) continue; const near = dots.filter(d => Math.abs(d[0] - x0) < w / 2 + 240 && Math.abs(d[1] - y0) < h + 150);
      for (const [dx, dy] of RINGS) {
        const l = x0 + dx - w / 2, t = y0 + dy - h / 2, e = l + w, b = t + h; if (whole && (l < 8 || e > W - 8 || t < 4 || b > H - 4) || taken.some(q => l < q[2] + 4 && e > q[0] - 4 && t < q[3] + 4 && b > q[1] - 4)) continue;
        if (near.some(d => Math.hypot(d[0] - clamp(d[0], l, e), d[1] - clamp(d[1], t, b)) < d[2])) continue; spots[r.id] = [ox + dx, oy + dy, w]; taken.push([l, t, e, b]); break;
      }
    }
    return spots;
  }
  /* zoomed right out: flat shapes, batched by colour */
  function drawDots(c) {
    const batch = new Map(), grow = clamp(0.26 / cam.s, 1, 1.5);
    for (const n of list) {
      const col = LOOK[n._look][n._look === 'far' ? 2 : 0], key = col + '|' + n._alpha + '|' + (n.type === 'small');
      let p = batch.get(key); if (!p) batch.set(key, p = { col, a: n._alpha, p: new Path2D() });
      const r = n._r * grow * (n.type === 'small' ? 0.72 : 0.92);
      if (n.type === 'keystone') { p.p.moveTo(n.x, n.y - r * 1.3); p.p.lineTo(n.x + r * 1.15, n.y); p.p.lineTo(n.x, n.y + r * 1.3); p.p.lineTo(n.x - r * 1.15, n.y); p.p.closePath(); }
      else if (n.type === 'ability') p.p.rect(n.x - r * 0.8, n.y - r * 0.8, r * 1.6, r * 1.6);
      else { p.p.moveTo(n.x + r, n.y); p.p.arc(n.x, n.y, r, 0, TAU); if (n.type === 'endless') { p.p.moveTo(n.x + r * 0.45, n.y); p.p.arc(n.x, n.y, r * 0.45, 0, TAU, true); } }
    }
    c.strokeStyle = '#0d070a'; c.lineWidth = 7;
    for (const b of batch.values()) { c.globalAlpha = 1; c.stroke(b.p); c.fillStyle = '#1a1014'; c.fill(b.p); c.fillStyle = b.col; c.globalAlpha = Math.max(b.a, matches || onlyAfford ? 0.2 : 0.8); c.fill(b.p); }
  }
  /* how many ranks: a broken ring round the node */
  function drawTracks(c) {
    const filtered = matches || onlyAfford; c.lineCap = 'butt'; c.lineWidth = 3.6; c.globalAlpha = filtered ? 0.25 : 0.8; c.strokeStyle = '#4a3438'; c.stroke(paths.track); c.globalAlpha = filtered ? 0.5 : 1; c.strokeStyle = LOOK.part[0]; c.stroke(paths.arc); c.strokeStyle = LOOK.full[0]; c.stroke(paths.done);
  }
  function drawNodes(c, wx0, wy0, wx1, wy1) {
    const s = cam.s, px = s * dpr, show = []; c.setTransform(1, 0, 0, 1, 0, 0);
    for (const n of list) {
      if (n.x + 60 < wx0 || n.x - 60 > wx1 || n.y + 60 < wy0 || n.y - 60 > wy1) continue; show.push(n);
      const st = stamp(n.type, n._look, Math.max(3, Math.round(n._r * px / PX)), n._ok || n._look === 'full'), [cx, cy] = toScreen(n.x, n.y), gx = Math.round(cx * dpr / PX) * PX, gy = Math.round(cy * dpr / PX) * PX;
      c.imageSmoothingEnabled = false; if (n._alpha < 1) { c.globalAlpha = 1; c.drawImage(st.flat, gx - st.half * PX, gy - st.half * PX, st.n * PX, st.n * PX); } c.globalAlpha = n._alpha; c.drawImage(st.c, gx - st.half * PX, gy - st.half * PX, st.n * PX, st.n * PX);
      // icons are twenty pixels wide: a whole number of screen pixels each wherever that comes close, softened only in between
      let z = ICON_SIZE[n.type] * px; const k = Math.round(z / 20), whole = k > 0 && Math.abs(k * 20 / z - 1) < 0.24; if (whole) z = k * 20; const tint = LOOK[n._look][2], g = glyph(n.icon, tint, whole ? 20 : z), mx = gx + PX / 2, my = gy + PX / 2 + (n.type === 'ability' ? 1.5 * px : 0);
      c.imageSmoothingEnabled = !whole; c.imageSmoothingQuality = 'high'; if (g) c.drawImage(g, Math.round(mx - z / 2), Math.round(my - z / 2), Math.round(z), Math.round(z)); else { c.fillStyle = tint; c.fillRect(mx - z / 5, my - z / 5, z / 2.5, z / 2.5); }
      if (n._out) cross(c, gx, gy, n._r * px / PX); if (n._rest) asleep(c, gx, gy, n._r * px / PX, n._out);
    }
    labels(c, show);
  }
  /* left out of 'Buy all I can': a small cross on the upper right of the rim */
  function cross(c, gx, gy, R) {
    const k = R < 9 ? 1 : R < 20 ? 2 : 3, d = Math.round(R * 0.8), box = (i, j, w, h, col) => { c.fillStyle = col; c.fillRect(gx + (d + i) * PX, gy + (j - d) * PX, w * PX, h * PX); };
    box(-k - 2, -k - 1, 2 * k + 5, 2 * k + 3, '#0e080b'); box(-k - 1, -k - 2, 2 * k + 3, 2 * k + 5, '#0e080b'); // a dark plate, so it shows on gold as well
    for (let i = -k; i <= k; i++) { box(i, i, 1, 1, '#ff9a82'); box(i, -i, 1, 1, '#ff9a82'); }
  }
  /* a keystone laid to rest breathes out a letter: on the upper right of the rim, or on the left where a cross stands already */
  function asleep(c, gx, gy, R, left) {
    const k = R < 9 ? 3 : R < 13 ? 5 : 7, d = Math.round(R * 0.8), x0 = (left ? -d : d) - (k >> 1), y0 = -d - (k >> 1), box = (i, j, w, h, col) => { c.fillStyle = col; c.fillRect(gx + (x0 + i) * PX, gy + (y0 + j) * PX, w * PX, h * PX); };
    const z = (i, j, n, col) => { box(i, j, n, 1, col); for (let q = 1; q < n - 1; q++) box(i + n - 1 - q, j + q, 1, 1, col); box(i, j + n - 1, n, 1, col); };
    box(-2, -1, k + 4, k + 2, '#0e080b'); box(-1, -2, k + 2, k + 4, '#0e080b'); z(0, 0, k, '#cfe0ff');
    if (k > 3) { const s = left ? -5 : k + 2; box(s - 1, -6, 5, 5, '#0e080b'); z(s, -5, 3, '#9db8ff'); }
  }
  /* Prices and names, in screen space so they stay sharp. The important ones are placed first; a name that would
     touch another name or a neighbouring node wraps, and failing that it waits for a closer look. */
  const widths = new Map(); let holes = null;      // everything but the prices and names: what runs along the links goes under them
  function textWidth(c, txt) { let w = widths.get(txt); if (w == null) { w = c.measureText(txt).width; if (document.fonts && document.fonts.status === 'loaded') widths.set(txt, w); } return w; }
  function wrap(name) { const w = name.split(' '); let best = null, d = 1e9; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), k = Math.abs(a.length - b.length); if (k < d) { d = k; best = [a, b]; } } return best; }
  function labels(c, show) {
    const s = cam.s; holes = null; if (s < 0.45) return; const ringed = n => matches && n._hit ? 15 : 0;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineJoin = 'round';
    const taken = covers.slice(), prices = [], hits = (x0, y0, x1, y1) => { for (const t of taken) if (x0 < t[2] && x1 > t[0] && y0 < t[3] && y1 > t[1]) return true; return false; };
    for (const n of show) { const [x, y] = toScreen(n.x, n.y), r = (n._r + (n.max > 1 ? 5 : 0)) * s; n._sx = x; n._sy = y; n._low = y + Math.max(r, ringed(n) && (n._r + 15) * s); taken.push([x - r, y - r, x + r, y + r]); }
    c.font = '700 13px ' + TEXT;
    for (const n of show) { // what the next rank costs, hung on every node within reach
      if (n._full || n._state === 'far' || s < 0.55) { if (n.type === 'endless' && n._rank && n._full) n._low += 2; continue; }
      const txt = MD.fmt(n._cost), w = (MD.PixelFont.width(txt, 'small') + 6) * PX / dpr, y = n._sy + (n._r + (n.max > 1 ? 7 : 2)) * s + 5; prices.push([n, txt, w, y]); n._low = Math.max(y + 11, ringed(n) && n._sy + (n._r + 15) * s); taken.push([n._sx - w / 2, y - 11, n._sx + w / 2, y + 10]);
    }
    const written = [], rank = n => n.id === cardId || n === hover ? 0 : n._ok ? 1 : n._state === 'open' ? 2 : n.type === 'keystone' ? 3 : n.type === 'small' ? 5 : 4;
    const want = n => n.id !== 'root' && (whole || n._near || n === hover || n.id === cardId) && (n._state === 'open' || n._ok ? s >= 0.6 : n.type === 'small' ? s >= 1.3 : s >= 0.7);
    c.font = '500 13px ' + TEXT;
    for (const n of show.filter(want).sort((a, b) => rank(a) - rank(b) || a.y - b.y)) {
      const col = n._rest ? COL.dim : n._rank || n._state === 'open' ? COL.bone : COL.dim, a = n._alpha * (n._rank || n._state === 'open' ? 1 : 0.9), two = wrap(n.name);
      for (const [lines, over] of [[[n.name], 0], [two, 0], [[n.name], 1], [two, 1], [two, 2], [two, 3], [[n.name], 2], [[n.name], 3]]) {
        if (!lines) continue; const w = Math.max(...lines.map(t => textWidth(c, t))) / 2 + 2, h = lines.length * 14, top = over > 1 ? n._sy - h / 2 : over ? n._sy - (n._r + Math.max(ringed(n), n._ok ? 15 : n.max > 1 ? 7 : 2)) * s - 3 - h : n._low + 2, cx = over > 1 ? n._sx + (over === 2 ? 1 : -1) * ((n._r + 16) * s + w) : n._sx; if (cx - w < 2 || cx + w > scene.clientWidth - 2) continue;
        if (hits(cx - w, top + 1, cx + w, top + h)) continue;
        taken.push([cx - w - 3, top, cx + w + 3, top + h + 1]); written.push([cx - w, top + 1, 2 * w, h]); lines.forEach((t, i) => caption(c, t, cx, top + 7 + i * 14, col, 500, a)); break;
      }
    }
    holes = new Path2D(); holes.rect(-9, -9, W + 18, H + 18); for (const q of written) holes.rect(...q); for (const [n, , w, y] of prices) holes.rect(n._sx - w / 2 - 2, y - 11, w + 4, 15);
    for (const [n, txt, w, y] of prices) {
      const K2 = PX / dpr, x0 = Math.round((n._sx - w / 2) / K2) * K2, y0 = Math.round((y - 9) / K2) * K2, C = LOOK[n._look]; c.globalAlpha = Math.max(0.35, n._alpha); c.fillStyle = '#0e080b'; c.fillRect(x0, y0 - K2, w, 13 * K2); c.fillRect(x0 - K2, y0, w + 2 * K2, 11 * K2); c.fillStyle = C[0]; c.fillRect(x0, y0, w, 11 * K2); c.fillStyle = '#170d11'; c.fillRect(x0 + K2, y0 + K2, w - 2 * K2, 9 * K2);
      c.fillStyle = n._ok ? '#fff0b8' : '#c99a8c'; MD.PixelFont.write(txt, 'small', 0, 0, (i, j) => c.fillRect(x0 + (3 + i) * K2, y0 + (2 + j) * K2, K2, K2));
    }
  }
  function caption(c, txt, x, y, col, weight, a) { c.font = weight + ' 13px ' + TEXT; c.globalAlpha = a; c.strokeStyle = 'rgba(20,12,16,.92)'; c.lineWidth = 4; c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); }

  /* ---------- moving layer ---------- */
  function drawFx(now, dt) {
    const c = fxx, s = cam.s, still = calm(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, fx.width, fx.height); world(c); c.lineCap = 'round';
    c.save(); if (holes && !fly) { const q = dpr / PX; c.setTransform(q, 0, 0, q, 0, 0); c.clip(holes, 'evenodd'); world(c); }
    // what you could buy right now breathes
    const calls = matches || shut() ? [] : buyable;
    if (calls.length) {
      const k = still ? 0.6 : 0.5 + 0.5 * Math.sin(now / 620), ring = new Path2D(), fat = 1 / Math.max(s, 0.3);
      for (const n of calls) { const r = (n._r + (n.max > 1 && n.type !== 'endless' ? 11 : 7) + k * 3), gap = s < 0.55 ? 0 : Math.min(1.1, (14 + 3.5 * MD.fmt(n._cost).length) / (r * s)), a = Math.PI / 2 + gap; ring.moveTo(n.x + Math.cos(a) * r, n.y + Math.sin(a) * r); ring.arc(n.x, n.y, r, a, a + TAU - gap * 2); }
      c.strokeStyle = LOOK.ready[0]; c.globalAlpha = 0.1 + 0.16 * k; c.lineWidth = 8 * Math.min(fat, 2); c.stroke(ring); c.globalAlpha = 0.35 + 0.55 * k; c.lineWidth = 1.8 * fat; c.stroke(ring);
    }
    if (matches) { const p = new Path2D(); for (const n of matches) { const r = (n._r + 13) * (s < LOD_DOTS ? 1.8 : 1), gap = s < 0.55 || n._full || n._state === 'far' ? 0 : Math.min(1.1, (14 + 3.5 * MD.fmt(n._cost).length) / (r * s)), a = Math.PI / 2 + gap; p.moveTo(n.x + Math.cos(a) * r, n.y + Math.sin(a) * r); p.arc(n.x, n.y, r, a, a + TAU - gap * 2); } c.globalAlpha = 0.95; c.strokeStyle = COL.marrow; c.lineWidth = Math.max(2.4, 1.8 / s); c.stroke(p); }
    // planned way to a far node
    if (plan && cardId) {
      c.strokeStyle = COL.glow; c.lineWidth = Math.max(3, 2.2 / s); c.setLineDash([2, 11]); c.lineDashOffset = still ? 0 : -now / 45; c.globalAlpha = 0.9; c.beginPath();
      for (let i = 1; i < plan.ids.length; i++) { const l = linkOf(plan.ids[i - 1], plan.ids[i]), b = N[plan.ids[i - 1]], e = N[plan.ids[i]]; c.moveTo(b.x, b.y); c.quadraticCurveTo(l.cx, l.cy, e.x, e.y); }
      c.stroke(); c.setLineDash([]);
      c.globalAlpha = 0.5; c.lineWidth = 2; c.beginPath(); for (const id of plan.ids.slice(1, -1)) { const n = N[id], r = n._r + 4; c.moveTo(n.x + r, n.y); c.arc(n.x, n.y, r, 0, TAU); } c.stroke();
    }
    const sel = cardId && N[cardId] || hover;
    if (sel) { const r = sel._r + 12; c.globalAlpha = 1; c.strokeStyle = COL.bone; c.lineWidth = Math.max(2, 1.6 / s); c.beginPath(); for (const a of [-0.85, Math.PI - 0.85]) { c.moveTo(sel.x + Math.cos(a) * r, sel.y + Math.sin(a) * r); c.arc(sel.x, sel.y, r, a, a + 1.7); } c.stroke(); }
    // light wandering along what you own
    if (!still) {
      if (motes.length < 7 && Math.random() < dt * 1.6) { const on = links.filter(l => l._on === 2); if (on.length) { const l = on[Math.floor(Math.random() * on.length)]; motes.push({ l, t: 0, back: Math.random() < 0.3, v: 46 / l.L }); } }
      for (const m of motes) { m.t += dt * m.v; const q = onLink(m.l, m.back ? 1 - m.t : m.t), a = Math.sin(Math.min(1, m.t) * Math.PI); c.globalAlpha = 0.25 * a; c.fillStyle = COL.glow; c.beginPath(); c.arc(q[0], q[1], 9, 0, TAU); c.fill(); c.globalAlpha = a; c.fillStyle = '#eafff7'; c.beginPath(); c.arc(q[0], q[1], 2.3, 0, TAU); c.fill(); }
      motes = motes.filter(m => m.t < 1);
    }
    c.restore();
    // purchases
    for (const b of bursts) {
      b.t += dt; const n = b.n, lead = b.l ? 0.2 : 0, col = b.col;
      if (b.l && b.t < lead + 0.25) {
        const f = clamp(b.t / lead, 0, 1); c.strokeStyle = '#eafff7'; c.globalAlpha = 1 - clamp((b.t - lead) / 0.25, 0, 1); c.lineWidth = 7; c.beginPath();
        for (let i = 0; i <= 10; i++) { const t = f * i / 10, q = onLink(b.l, b.rev ? 1 - t : t); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } c.stroke();
      }
      const u = (b.t - lead) / b.dur; if (u < 0) continue;
      if (!b.hit) { b.hit = true; chips(n, col, b.big); }
      const e = 1 - Math.pow(1 - Math.min(1, u), 3), R = n._r + e * b.reach;
      c.globalAlpha = (1 - u) * 0.9; c.strokeStyle = COL.glow; c.lineWidth = 1 + 9 * (1 - e); c.beginPath(); c.arc(n.x, n.y, R, 0, TAU); c.stroke();
      c.globalAlpha = (1 - u) * 0.5; c.strokeStyle = col; c.lineWidth = 1 + 5 * (1 - e); c.beginPath(); c.arc(n.x, n.y, n._r + e * b.reach * 0.62, 0, TAU); c.stroke();
      if (u < 0.4) { c.globalAlpha = (1 - u / 0.4) * 0.85; c.fillStyle = '#f4fff9'; c.beginPath(); c.arc(n.x, n.y, n._r, 0, TAU); c.fill(); }
    }
    bursts = bursts.filter(b => b.t < (b.l ? 0.2 : 0) + b.dur);
    for (const p of sparks) { p.t += dt; p.vy += 420 * dt; p.vx *= 1 - 1.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; c.globalAlpha = clamp(1.6 - p.t / p.life * 1.6, 0, 1); c.fillStyle = p.col; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillRect(-p.r * 1.6, -p.r / 2, p.r * 3.2, p.r); c.restore(); }
    sparks = sparks.filter(p => p.t < p.life);
    if (floats.length) {
      c.setTransform(1, 0, 0, 1, 0, 0); const q = dpr / PX, F = MD.PixelFont;
      for (const f of floats) { f.t += dt; const u = f.t / 1.5; if (u < 0) continue; const [x, y] = toScreen(f.n.x, f.n.y), yy = y - (f.n._r + 14) * s - 6 - (still ? 0 : 34 * (1 - Math.pow(1 - Math.min(1, u), 2))) - f.row * 22; c.globalAlpha = clamp((1 - u) * 2.4, 0, 1); const side = cardId === f.n.id ? cardSide : 0, wide = F.width(f.txt, 'small'), x0 = Math.round((x + side * (f.n._r + 8) * s) * q - (side > 0 ? wide : side < 0 ? 0 : wide / 2)), y0 = Math.round(yy * q) - 9; for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 2]]) { c.fillStyle = '#0e080b'; F.write(f.txt, 'small', x0 + d[0], y0 + d[1], (i, j) => c.fillRect(i, j, 1, 1)); } c.fillStyle = '#c9f7e8'; F.write(f.txt, 'small', x0, y0, (i, j) => c.fillRect(i, j, 1, 1)); }
      floats = floats.filter(f => f.t < 1.5);
    }
    c.globalAlpha = 1;
  }
  function chips(n, col, big) {
    if (calm()) return;
    for (let i = 0; i < (big ? 46 : 18); i++) { const a = Math.random() * TAU, v = (big ? 190 : 110) + Math.random() * (big ? 330 : 190); sparks.push({ x: n.x + Math.cos(a) * n._r, y: n.y + Math.sin(a) * n._r, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, a, w: (Math.random() - 0.5) * 18, r: 1.6 + Math.random() * 2.2, t: 0, life: 0.45 + Math.random() * 0.5, col: [COL.bone, COL.glow, col, '#eafff7'][i % 4] }); }
  }
  const linkOf = (a, b) => links.find(l => (l.a.id === a && l.b.id === b) || (l.a.id === b && l.b.id === a));

  /* Slow machines: while the camera moves, stretch the last full picture and only repaint it every so often. */
  let pace = 16, lastMove = 0, wheelT = 0, shot = null, spare = null;
  function keepScene(now) {
    spare = spare || document.createElement('canvas'); if (spare.width !== scene.width || spare.height !== scene.height) { spare.width = scene.width; spare.height = scene.height; }
    spare.getContext('2d', { alpha: false }).drawImage(scene, 0, 0); shot = { t: now, x: cam.x, y: cam.y, s: cam.s };
  }
  function reuseScene() {
    const k = cam.s / shot.s, [x, y] = toScreen(shot.x - W / 2 / shot.s, shot.y - H / 2 / shot.s);
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalAlpha = 1; sx.fillStyle = COL.soot; sx.fillRect(0, 0, scene.width, scene.height); sx.drawImage(spare, x * dpr, y * dpr, scene.width * k, scene.height * k);
  }

  /* ---------- frame loop: sleeps when nothing moves ---------- */
  const wake = () => { if (!raf && inited) raf = requestAnimationFrame(frame); };
  function frame(now) {
    raf = 0; if (!visible()) { lastT = 0; return; }
    if (stale) { refresh(); if (!raf) wake(); return; }
    const real = lastT ? (now - lastT) / 1000 : 0.016, dt = Math.min(0.05, real); lastT = now;
    if (fly) {
      fly.t += Math.min(0.12, real) / fly.dur; const k = fly.t >= 1 ? 1 : fly.t < 0.5 ? 4 * fly.t ** 3 : 1 - Math.pow(-2 * fly.t + 2, 3) / 2;
      cam.s = Math.exp(MD.lerp(Math.log(fly.s0), Math.log(fly.s1), k));
      // move in step with the zoom so the target does not swing past
      const m = Math.abs(fly.s1 - fly.s0) < 1e-4 ? k : (1 / cam.s - 1 / fly.s0) / (1 / fly.s1 - 1 / fly.s0); cam.x = MD.lerp(fly.x0, fly.x1, m); cam.y = MD.lerp(fly.y0, fly.y1, m);
      if (fly.t >= 1) fly = null; moved();
    } else if (vel) {
      cam.x += vel.x * dt; cam.y += vel.y * dt; const f = Math.pow(0.035, dt); vel.x *= f; vel.y *= f; if (Math.hypot(vel.x, vel.y) * cam.s < 14) vel = null; moved();
    }
    if (held.size) { const v = 620 * dt / cam.s; for (const k of held) { if (k === 'ArrowLeft') cam.x -= v; if (k === 'ArrowRight') cam.x += v; if (k === 'ArrowUp') cam.y -= v; if (k === 'ArrowDown') cam.y += v; if (k === '+') cam.s *= 1 + dt * 1.8; if (k === '-') cam.s /= 1 + dt * 1.8; } moved(); }
    if (sceneDirty) {
      const moving = !!(fly || vel || held.size || pinch || (drag && drag.moved) || now - wheelT < 160);
      pace = moving ? pace * 0.8 + Math.min(120, now - lastMove) * 0.2 : 16; lastMove = now;
      if (moving && pace > 32 && shot && now - shot.t < 150) reuseScene(); else { sceneDirty = false; drawScene(); if (moving && pace > 32) keepScene(now); else shot = null; }
      fxDirty = true;
    }
    const lively = bursts.length || sparks.length || floats.length || fly || vel || held.size, breathing = !calm() && (buyable.length || motes.length || plan || list.some(n => n._rank && n.id !== 'root'));
    // breathing alone does not need sixty frames
    if (fxDirty || lively || (breathing && now - lastFx > 38)) { drawFx(now, Math.min(0.1, lastFx ? (now - lastFx) / 1000 : 0.016)); lastFx = now; fxDirty = false; }
    if (lively || breathing || sceneDirty) wake(); else lastT = 0;
  }
  function moved() {
    const b = tree.bounds, m = 260; cam.s = clamp(cam.s, fitScale * 0.9, MAX_SCALE); cam.x = clamp(cam.x, b.x0 - m, b.x1 + m); cam.y = clamp(cam.y, b.y0 - m, b.y1 + m);
    sceneDirty = true; if (!fly) whereabouts(); if (cardId && !card.hidden) placeCard(); if (!list.some(n => n._rank && n.id !== 'root')) showHint(); wake();
  }
  /* the board of the part he is looking at is lit: the whole tree, the grave, or the region whose node is nearest to the middle */
  let hereNow = '';
  function whereabouts() {
    const y = cam.y + (barTop - barLow) / 2 / cam.s; let at = cam.s < fitScale * 1.3 ? 'all' : Math.hypot(cam.x, y) < 150 ? 'root' : '', bd = 1e9; if (!at) for (const n of list) { const d = Math.hypot(n.x - cam.x, n.y - y); if (d < bd && n.region) { bd = d; at = n.region; } }
    if (at === hereNow) return; hereNow = at; for (const b of ui.jump.children) { const on = (b.dataset.region || b.dataset.go) === at; b.classList.toggle('tv-here', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }
  }
  function flyTo(x, y, s, dur) {
    vel = null; s = clamp(s, fitScale * 0.9, MAX_SCALE);
    if (calm() || !visible()) { cam.x = x; cam.y = y; cam.s = s; moved(); return; }
    fly = { x0: cam.x, y0: cam.y, s0: cam.s, x1: x, y1: y, s1: s, t: 0, dur: dur || 0.55 }; wake();
  }
  function zoomAt(px, py, f, smooth) {
    const s1 = clamp((fly && smooth ? fly.s1 : cam.s) * f, fitScale * 0.9, MAX_SCALE), [wx, wy] = toWorld(px, py), x = wx - (px - W / 2) / s1, y = wy - (py - H / 2) / s1;
    if (smooth) flyTo(x, y, s1, 0.26); else { fly = vel = null; cam.s = s1; cam.x = x; cam.y = y; moved(); }
  }
  /* clear area between the bars */
  const pads = () => H < 240 ? { top: 4, bottom: 4 } : { top: 62, bottom: 62 };
  function fitBox(b, pad) {
    const p = pads(), s = Math.max(0.03, Math.min((W - pad * 2) / (b.x1 - b.x0), (H - p.top - p.bottom - Math.min(pad, H * 0.12)) / (b.y1 - b.y0))); // never negative, however small the pane
    return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 + (p.bottom - p.top) / 2 / s, s };
  }
  const fitAll = () => { const b = tree.bounds, p = pads(), nx = W < 480 ? 58 : 80, ny = H > 500 ? 40 : 6, s = Math.max(0.03, Math.min((W - nx * 2) / (b.x1 - b.x0), (H - p.top - p.bottom - ny * 2) / (b.y1 - b.y0))); return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 + (p.bottom - p.top) / 2 / s, s }; };      // nx, ny: for the names of the regions round it. A low map has none over and under it, they stand beside

  /* ---------- buying ---------- */
  const coffin = n => { const M = meta(); return M && M.costFactor ? M.costFactor(n.region) : 1; }; // cheap where the roots took your coffin, dear where the stones lie
  function affordable(n) { // how many ranks the bank covers, and what they cost
    const M = meta(), th = 1 - (M && M.stats ? M.stats().thrift || 0 : 0) / 100, room = n.max - n._rank; let c = n._cost, left = bank(), total = 0, k = 0;
    while (k < room && c <= left && k < 9999) { left -= c; total += c; k++; c = Math.max(1, Math.round(n.cost * Math.pow(n.growth, n._rank + k) * th * coffin(n))); }
    return { n: k, total };
  }
  /* during a descent there is nothing but looking and planning */
  const shut = () => { const M = meta(); return !!(M && M.treeShut && M.treeShut()); }, SHUT = 'You can look now. Buying waits until this descent is over.';
  function buy(n, count) {
    const M = meta(), before = rankOf(n.id);
    if (shut()) { nope(); say(SHUT); return false; }
    if (!M || !M.buyNode || !M.canBuy(n.id).ok) { nope(); return false; }
    const from = n.links.map(i => N[i]).filter(x => x._rank > 0).sort((a, b) => (b.id === 'root') - (a.id === 'root') || b._rank - a._rank)[0];
    busy = true; try { M.buyNode(n.id, count || 1); } finally { busy = false; } const got = rankOf(n.id) - before; if (got <= 0) { nope(); return false; }
    const l = from && !before ? linkOf(from.id, n.id) : null, big = n.type === 'keystone';
    bursts.push({ n, l, rev: l && l.b === from, t: 0, dur: big ? 1.1 : 0.55, reach: big ? 420 : n.type === 'small' ? 46 : 92, big, col: regionOf[n.region].color });
    floats = floats.filter(f => f.n !== n);
    if (n.unlock) floats.push({ n, txt: 'Learned ' + abilityName(n.unlock), t: l ? -0.2 : 0, row: n.mods.length });
    if (resting(n)) floats.push({ n, txt: 'Laid to rest', t: l ? -0.2 : 0, row: 0 }); else MD.Stats.scale(n.mods, got).slice().reverse().forEach((m, i) => { const d = MD.STATS[m[0]]; floats.push({ n, txt: d.unit === 'flag' ? d.name : MD.Stats.text(m), t: l ? -0.2 : 0, row: i }); });
    refresh(); return true;
  }
  /* lays a keystone to rest, or takes it up again */
  function layDown(n) {
    const M = meta(), on = !M.resting(n.id); busy = true; try { M.setResting(n.id, on); } finally { busy = false; }
    if (n._rank) { floats = floats.filter(f => f.n !== n); floats.push({ n, txt: on ? 'Laid to rest' : 'Taken up again', t: 0, row: 0 }); if (!on) bursts.push({ n, l: null, t: 0, dur: 0.55, reach: 92, big: false, col: regionOf[n.region].color }); }
    refresh(); if (cardId) placeCard();
  }
  const canAll = () => { const M = meta(); return !!(M && M.buyAll && M.save && M.save.burials >= 1); };
  const num = n => n < 1e6 ? n.toLocaleString('en-US') : MD.fmt(n);
  function buyAll() { // everything the purse covers, cheapest first, then one look at the result and one burst
    if (!canAll()) return; if (shut()) { nope(); say(SHUT); return; } let r; busy = true; try { r = meta().buyAll(); } finally { busy = false; }
    if (r && r.ranks) { bursts.push({ n: N.root, l: null, t: 0, dur: 1.1, reach: 420, big: true, col: COL.marrow }); say(num(r.nodes) + (r.nodes === 1 ? ' node, ' : ' nodes, ') + num(r.ranks) + (r.ranks === 1 ? ' rank.' : ' ranks.')); } 
    refresh(); if (!r || !r.ranks) say(buyable.length ? 'Only the crossed ones are left.' : 'Nothing you can pay for.');
  }
  function nope() { sfx('deny'); if (calm()) return; for (const e of [card, document.querySelector('#purse .m')]) { if (!e) continue; e.classList.remove('tv-shake'); void e.offsetWidth; e.classList.add('tv-shake'); } }
  const abilityName = id => { const a = MD.DATA.abilities && MD.DATA.abilities[id]; return a ? a.name : id; };

  /* ---------- info card ---------- */
  function openCard(n, pin, still) {
    if (pin && H < 240 && !document.body.classList.contains('tree-full')) setFull(true); // a card needs more room than this pane has
    clearTimeout(cardTimer); if (pin) pinned = n.id; else if (pinned) return;
    if (cardId !== n.id) { cardId = n.id; plan = planTo(n); drawCard(); }
    card.hidden = false; card.classList.toggle('tv-pinned', !!pinned); showHint(); placeCard(); under();
    if (pin && !still && card.classList.contains('tv-dock')) { // keep the node clear of a docked card
      const [, y] = toScreen(n.x, n.y), limit = H - card.offsetHeight - 40, to = Math.max(Math.min(100, limit), limit * 0.55); if (y > limit || y < Math.min(80, to - 5)) flyTo(cam.x, n.y - (to - H / 2) / cam.s, cam.s, 0.3);
    }
    fxDirty = true; wake();
  }
  function closeCard() { clearTimeout(cardTimer); if (!cardId) return; cardId = pinned = plan = spot = null; card.hidden = true; showHint(); under(); fxDirty = true; wake(); }
  const closeSoon = () => { if (pinned) return; clearTimeout(cardTimer); cardTimer = setTimeout(closeCard, 220); };
  /* what a stat stands at now and where the next rank would put it, plus a warning when it would change nothing */
  const VAGUE = /^(might|finesse|vigor|wit|resolve|luck|cleave|overkill|executeAt|openerDamage|desperateDamage|comboDamage|killRage|lastStand|restHeal|killHealPct|spellPower|spellEcho|minionCount|minionGuard|startFloor|startLevel|deathMarrow|thrift|lightRadius|chillPower|shockPower|stunResist|speedTier|secretChance|offlineCap|offlineRate|masteryGain|thornsPct|wardRegen|ward|eliteChance)$/;
  function effectRows(n) {
    const S = MD.Stats, M = meta(), full = n._full, li = (m, cls, right, note) => '<li class="' + cls + '"><span>' + MD.esc(S.text(m)) + '</span>' + (right || '') + (note ? '<small>' + note + '</small>' : '') + '</li>';
    if (full || !M || !M.sources) return '<ul>' + S.scale(n.mods, full ? n._rank : 1).map(m => li(m, n._rest ? 'idle' : S.isGood(m) ? 'good' : 'bad')).join('') + '</ul>';
    const src = M.sources().map(x => x.mods), was = S.compute(src), next = S.compute(src.concat([n.mods])), idle = tree.idle(n, was, next, carried(), M.save.maxFloorThisLife);
    return '<ul>' + n.mods.map((m, i) => {
      const d = MD.STATS[m[0]], a = S.show(m[0], was[m[0]]), b = S.show(m[0], next[m[0]]);
      return li(m, idle[i] ? 'idle' : S.isGood(m) ? 'good' : 'bad', d.unit === 'flag' || a === b ? '' : '<i>' + a + ' <u>to</u> ' + b + '</i>', idle[i] ? MD.esc(idle[i]) : VAGUE.test(m[0]) ? MD.esc(d.desc) : '');
    }).join('') + '</ul><div class="tv-sum">' + allTold(n, was, next) + (n.max > 1 ? '<p class="tv-per">' + (n.type === 'endless' ? 'Per rank, no limit' : 'Per rank, up to ' + n.max) + '</p>' : '') + '</div>';
  }
  /* one more rank in the green and red words of a find, for the build he has now (js/sums.js) */
  function allTold(n, was, next) {
    const g = whole && MD.Sums ? MD.Sums.rank(n, was, next) : null; if (!g) return '';
    return '<p class="tv-told">All told ' + ['damage', 'toughness'].filter(k => g[k]).map(k => '<span class="' + (g[k] > 0 ? 'good' : 'bad') + '">' + (MD.factor('more', g[k]) || (g[k] > 0 ? '+' : '-') + +Math.abs(g[k]).toFixed(1) + '%') + ' ' + k + '</span>').join(', ') + '</p>';
  }
  function carried() { // the abilities that would come along on the next descent, plus the free one
    const M = meta(), A = MD.DATA.abilities || {}, ids = [M.giftAbility && M.giftAbility()].concat((M.save.loadout || []).slice(0, M.slots ? M.slots() : 1));
    return ids.map(id => (M.abilityDef ? M.abilityDef(id) : A[id])).filter(Boolean);
  }
  /* an ability in plain numbers */
  function facts(a) {
    const out = [], kinds = { phys: 'physical', fire: 'fire', frost: 'frost', storm: 'storm', venom: 'venom', shadow: 'shadow' };
    if (a.power) out.push((a.hits > 1 ? a.hits + ' x ' : '') + Math.round(a.power * 100) + '% ' + (a.base === 'weapon' ? 'of an attack' : 'of ability power') + ' as ' + kinds[a.dtype] + (a.targets > 1 ? ', to everyone' : '') + (a.kind === 'dot' && a.dur ? ', over ' + a.dur + 's' : ''));
    if (a.count) out.push(a.count + ' minions for ' + a.dur + 's');
    if (a.buff) out.push(a.buff.mods.map(MD.Stats.text).join(', ') + ' for ' + a.buff.dur + 's');
    return out.concat('every ' + a.cd + 's', a.mana + ' mana').join('. ').replace(/\. every/, ', every').replace(/^e/, 'E') + '.';
  }
  /* a keystone he owns: is it at work? And whatever makes that less simple, one line each */
  const ruleName = k => MD.STATS[k].name;
  function restNotes(n) {
    const M = meta(), out = [], st = M && M.stats ? M.stats() : {}; if (!n._flag || !n._rank || !M.setResting) return '';
    const bad = M.clashes ? M.clashes(n.id) : [], w = MD.Funeral && MD.Funeral.now && MD.Funeral.now();
    if (bad.length === 1) out.push(tree.clash.find(p => p.includes(n._flag) && p.includes(bad[0])).map(ruleName).join(' and ') + ' get in each other’s way.'); else if (bad.length) out.push(n.name + ' does not get on with ' + bad.map(ruleName).join(' or ') + '.');
    if (n._rest && st[n._flag] > 0) out.push('Something else still gives you this rule.');
    if (!n._rest && w && (w.without || []).includes(n._flag)) out.push('The way you were buried keeps it quiet.');
    if (M.restWaits && M.restWaits(n.id)) out.push('Counts from the next descent on.');
    return out.map(t => '<p class="tv-note">' + MD.esc(t) + '</p>').join('');
  }
  function restSwitch(n) {
    const off = resting(n), say = !n._rank ? 'You laid it to rest once. It stays that way when you buy it.' : off ? 'It does nothing until you take it up again. That is free too.' : 'Lay it to rest whenever you like. It costs nothing.';
    return '<button class="tv-rest" role="switch" aria-checked="' + !off + '" aria-label="Working" data-do="rest"><i aria-hidden="true"></i><span><b>' + (off ? 'Laid to rest' : 'Working') + '</b><small>' + say + '</small></span></button>';
  }
  function drawCard() {
    card.classList.remove('tv-short', 'tv-more'); trimmed = ''; const n = N[cardId], reg = regionOf[n.region], M = meta(), can = n.id === 'root' ? { ok: false } : M && M.canBuy ? M.canBuy(n.id) : { ok: n._ok }, bulk = affordable(n);
    const keep = card.contains(document.activeElement) && document.activeElement.dataset.do;
    let h = '<header>' + icon(n.icon, 30, reg ? reg.color : COL.bone) + '<div><h3>' + MD.esc(n.name) + '</h3><p>' + TYPE_NAME[n.type] + (reg ? ' of the ' + MD.esc(reg.name.toLowerCase()) : '') + (reg && coffin(n) !== 1 ? coffin(n) < 1 ? ', grown round your coffin' : ', blocked by your coffin' : '') + '</p></div>' +
      (n.max > 1 ? '<b class="tv-rank">' + MD.fmt(n._rank) + (n.type === 'endless' ? '' : '<i>/' + n.max + '</i>') + '</b>' : '') + '<!--plan--><button class="tv-x" data-do="close" aria-label="Close">' + SVG.close + '</button></header>';
    if (n.unlock) { const a = M && M.abilityDef ? M.abilityDef(n.unlock) : MD.DATA.abilities && MD.DATA.abilities[n.unlock]; h += '<div class="tv-abil">' + icon(a ? a.icon : 'burst', 20, a && a.color || COL.glow) + '<p><b>Teaches ' + MD.esc(abilityName(n.unlock) + (a && a.way ? ', ' + a.way.charAt(0).toLowerCase() + a.way.slice(1) : '')) + '</b>' + (a && a.desc ? '<br>' + MD.esc(a.desc) : '') + (a ? '<small>' + MD.esc(facts(a)) + '</small>' : '') + (!n._rank && M && M.slots && (M.save.loadout || []).slice(0, M.slots()).filter(Boolean).length >= M.slots() ? '<small class="tv-warn">Your ability slots are full. Swap it in on the Abilities tab.</small>' : '') + '</p></div>'; }
    h = '<div class="tv-body">' + h + effectRows(n) + restNotes(n);
    const rest = n._flag && M && M.setResting && (n._rank || resting(n)) ? restSwitch(n) : '';
    if (n.desc) h += '<p class="tv-flavour">' + MD.esc(n.desc) + '</p>';
    const leave = n.id !== 'root' && canAll() && M.setPlanned ? '<button class="tv-btn tv-leave" data-do="plan">' + (M.planned(n.id) ? 'Leave this one out' : n.type === 'keystone' ? 'Buy this every time' : 'Buy this one again') + '</button>' : '', low = H < (rest ? 440 : 330), beside = low && W >= BESIDE * (1 + 0.15 * (+document.documentElement.dataset.text || 0));      // no height for it under the price on a phone held sideways: there it stands beside the name, or scrolls with the text where that is too narrow as well
    h += (low && !beside ? leave : '') + '</div><i class="tv-dn" aria-hidden="true"></i>';
    if (n.id !== 'root') {
      if (rest && n._full) h += rest; else if (n._full) h += '<p class="tv-done">' + (n.max > 1 ? 'Fully learned' : 'Yours') + '</p>';
      else {
        const poor = bank() < n._cost, reach = n._state !== 'far';
        h += '<div class="tv-foot"><div class="tv-cost' + (poor ? ' poor' : '') + '">' + icon('marrow', 20, COL.marrow) + '<b>' + MD.fmt(n._cost) + '</b><span>you have ' + MD.fmt(bank()) + '</span></div>';
        if (reach) h += '<div class="tv-buy"><button class="tv-btn primary" data-do="buy"' + (can.ok ? '' : ' disabled') + '>' + (can.ok ? n._rank ? 'Buy rank ' + MD.fmt(n._rank + 1) : n.unlock ? 'Learn it' : 'Buy' : poor ? 'Need ' + MD.fmt(Math.ceil(n._cost - bank())) + ' more' : MD.esc(can.why || 'Not yet')) + '</button>' +
          (n.max > 1 && bulk.n > 1 && can.ok ? '<button class="tv-btn" data-do="max">Buy ' + MD.fmt(bulk.n) + ' for ' + MD.fmt(bulk.total) + '</button>' : '') + '</div>' + (can.ok && !low ? '<p class="tv-again">Or ' + (coarse ? 'tap' : 'click') + ' the node again.</p>' : '');
        else if (plan) h += '<p class="tv-plan">' + (plan.steps - 1 === 1 ? 'One node' : plan.steps - 1 + ' nodes') + ' in the way. ' + MD.fmt(plan.cost) + ' marrow all told.</p>';
        h += '</div>' + rest;
      }
      if (!low) h += leave;
    }
    card.innerHTML = h.replace('<!--plan-->', beside ? leave : ''); card.style.setProperty('--reg', reg ? reg.color : COL.glow);
    if (keep) { const b = card.querySelector('[data-do="' + keep + '"]:not(:disabled)') || card.querySelector('[data-do=buy]:not(:disabled)'); if (b) b.focus({ preventScroll: true }); else scene.focus({ preventScroll: true }); }
  }
  /* The card sits beside, under or over its node, wherever it hides the fewest nodes you might want next.
     The spot is chosen once per node, so the buy button stays put while you click it. */
  const BESIDE = 700; let cardSide = 0, spot = null, tight = '', trimmed = ''; // cardSide: 1 when the card sits right of its node, -1 left, 0 elsewhere
  const SPOTS = [['r', 0.35], ['r', 0], ['r', 1], ['l', 0.35], ['l', 0], ['l', 1], ['b', 0.5], ['b', 0], ['b', 1], ['t', 0.5], ['t', 0], ['t', 1]];
  const above = () => (H < 240 ? 8 : 60), below = () => (H < 240 ? 8 : 56);      // the bars of buttons over and under the map; a low map has no height to spare for them
  const tallest = () => Math.max(180, H - above() - below() - 2);
  function spotAt(n, p, w, h) {
    const [x, y] = toScreen(n.x, n.y), g = (n._r + 16) * cam.s + 8, low = n.type !== 'root' && !n._full && n._state !== 'far' ? g + 6 : g; let cx, cy;
    if (p[0] === 'r' || p[0] === 'l') { cx = p[0] === 'r' ? x + g : x - g - w; cy = y - 30 - (h - 60) * p[1]; } else { cx = x - 40 - (w - 80) * p[1]; cy = p[0] === 'b' ? y + low : y - g - h; }
    return [clamp(cx, 8, Math.max(8, W - w - 8)), clamp(cy, above(), Math.max(above(), H - h - below())), x, y, g];
  }
  function chooseSpot(n, w, h) {
    let best = SPOTS[0], bs = 1e9; const near = list.filter(o => o.id !== n.id).map(o => { const [x, y] = toScreen(o.x, o.y); return [x, y, o._ok ? 3 : o.id === 'root' ? 1.5 : o._state === 'open' ? 1 : 0.15]; }).filter(o => o[0] > 0 && o[0] < W && o[1] > 0 && o[1] < H);
    SPOTS.forEach((p, i) => {
      const [cx, cy, x, y, g] = spotAt(n, p, w, h); let k = i * 0.05; const m = 14 * cam.s;
      if (cx < x + g - 4 && cx + w > x - g + 4 && cy < y + g - 4 && cy + h > y - g + 4) k += 200; // on top of its own node
      for (const o of near) if (o[0] > cx - m && o[0] < cx + w + m && o[1] > cy - m && o[1] < cy + h + m) k += o[2];
      if (k < bs) { bs = k; best = p; }
    });
    return Object.assign([...best], { hides: bs >= 200 });
  }
  function placeCard() {
    const n = N[cardId]; if (!n || card.hidden) return;
    const dock = W < 520; card.classList.toggle('tv-dock', dock); card.classList.toggle('tv-low', !dock && H < 330); card.classList.toggle('tv-wide', !dock && H < 330 && W >= BESIDE); cardSide = 0; if (dock) { tight = ''; card.classList.remove('tv-tight'); card.style.transform = card.style.maxHeight = ''; trim(); return; }
    const room = spot && spot.id === n.id && spot.max || tallest(), key = [n.id, n._rank, W, room].join();
    if (key !== tight) { // on a low map: no room for the sum under the effects? Then the line that says what kind of node this is makes some. Measured once, not while the map moves
      tight = key; card.classList.remove('tv-tight', 'tv-short', 'tv-more'); card.querySelector('.tv-body').style.maxHeight = trimmed = ''; const told = card.classList.contains('tv-low') && card.querySelector('.tv-told');
      if (told) { const b = told.closest('.tv-body'); card.style.maxHeight = room + 'px'; card.classList.toggle('tv-tight', told.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom + b.scrollTop > 1); }
    }
    if (!spot || spot.id !== n.id) {
      card.style.maxHeight = tallest() + 'px'; const h = card.offsetHeight, p = chooseSpot(n, card.offsetWidth, h); spot = { id: n.id, p, max: 0 };
      if (p.hides) { const [, , , y, g] = spotAt(n, p, 0, 0), over = y - g - above(), under = H - below() - y - g - 6; spot.p = [under > over ? 'b' : 't', p[1]]; spot.max = Math.max(Math.min(190, tallest()), over, under); }
    }
    card.style.maxHeight = (spot.max || tallest()) + 'px'; trim();
    const w = card.offsetWidth, h = card.offsetHeight, [cx, cy, x] = spotAt(n, spot.p, w, h);
    cardSide = cx >= x ? 1 : cx + w <= x ? -1 : 0;
    card.style.transform = 'translate(' + Math.round(cx) + 'px,' + Math.round(cy) + 'px)';
  }

  /* more to say than there is room for: the joke goes first, and what is left ends on a whole line with an arrow under it. Measured once, not while the map moves */
  function trim() {
    const key = [W, H, card.style.maxHeight, card.className.replace(/ ?tv-(pinned|shake|end)/g, '')].join(); if (trimmed === key) return; const b = card.querySelector('.tv-body'), over = () => b.scrollHeight > b.clientHeight + 1; b.style.maxHeight = ''; card.classList.remove('tv-short', 'tv-more', 'tv-end');
    if (over()) { card.classList.add('tv-short'); if (over()) {
      card.classList.add('tv-more'); const box = b.getBoundingClientRect(), k = box.height / b.offsetHeight || 1, r = document.createRange(), walk = document.createTreeWalker(b, 4); let cut = box.bottom; while (walk.nextNode()) { r.selectNodeContents(walk.currentNode); for (const q of r.getClientRects()) if (q.top < box.bottom && q.bottom > box.bottom + 1) cut = Math.min(cut, q.top); }
      b.style.maxHeight = Math.floor((cut - box.top) / k) + 'px'; b.onscroll = () => card.classList.toggle('tv-end', b.scrollTop + b.clientHeight >= b.scrollHeight - 3);
    } }
    trimmed = [W, H, card.style.maxHeight, card.className.replace(/ ?tv-(pinned|shake|end)/g, '')].join();
  }

  /* ---------- pointer, wheel, keys ---------- */
  const pts = new Map(), held = new Set(); let drag = null, pinch = null, lastTap = null, hold = 0;
  const at = e => { const r = scene.getBoundingClientRect(); return [(e.clientX - r.left) * (W / r.width || 1), (e.clientY - r.top) * (H / r.height || 1)]; };
  function pick(px, py, slack) {
    const [x, y] = toWorld(px, py); let best = null, bd = 1e9;
    for (const n of list) { const d = Math.hypot(n.x - x, n.y - y) - n._r; if (d < slack / cam.s && d < bd) { bd = d; best = n; } }
    return best;
  }
  function bind() {
    scene.addEventListener('pointerdown', e => {
      scene.classList.remove('tv-keys');
      if (e.button === 1) e.preventDefault(); scene.setPointerCapture(e.pointerId); const [x, y] = at(e); pts.set(e.pointerId, [x, y]); fly = vel = null; clearTimeout(hold); scene.focus({ preventScroll: true });
      if (pts.size === 2) { drag = null; const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; return; }
      if (pts.size > 2) return;
      drag = { x, y, x0: x, y0: y, t: e.timeStamp, moved: false, btn: e.button, touch: e.pointerType !== 'mouse', vx: 0, vy: 0 };
      if (drag.touch && cam.s >= LOD_DOTS + 0.1) hold = setTimeout(() => { if (!drag || drag.moved) return; const n = pick(drag.x, drag.y, 14); if (n) { drag.done = true; openCard(n, true); } }, 420);
    });
    scene.addEventListener('pointermove', e => {
      const [x, y] = at(e);
      if (pts.has(e.pointerId)) pts.set(e.pointerId, [x, y]);
      if (pinch && pts.size >= 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        cam.x -= (m[0] - pinch.m[0]) / cam.s; cam.y -= (m[1] - pinch.m[1]) / cam.s; zoomAt(m[0], m[1], d / pinch.d); pinch = { d, m }; return;
      }
      if (drag) {
        if (!drag.moved && Math.hypot(x - drag.x0, y - drag.y0) > (drag.touch ? 9 : 5)) { drag.moved = true; clearTimeout(hold); scene.classList.add('tv-drag'); if (!pinned) closeCard(); }
        if (drag.moved) { const dx = x - drag.x, dy = y - drag.y, dt = Math.max(1, e.timeStamp - drag.t) / 1000; cam.x -= dx / cam.s; cam.y -= dy / cam.s; drag.vx = drag.vx * 0.6 - dx / dt * 0.4; drag.vy = drag.vy * 0.6 - dy / dt * 0.4; drag.x = x; drag.y = y; drag.t = e.timeStamp; moved(); }
        return;
      }
      if (e.pointerType !== 'mouse') return;
      const n = pick(x, y, 5); scene.style.cursor = n || names.some(q => x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1) ? 'pointer' : ''; if (n === hover) return; hover = n; fxDirty = true; wake();
      if (n && !pinned) openCard(n, false); else if (!n) closeSoon();
    });
    const up = e => {
      const [x, y] = at(e); pts.delete(e.pointerId); clearTimeout(hold); scene.classList.remove('tv-drag');
      if (pinch) { if (pts.size < 2) { pinch = null; drag = null; if (pts.size === 1) { const p = [...pts.values()][0]; drag = { x: p[0], y: p[1], x0: p[0], y0: p[1], t: e.timeStamp, moved: true, touch: true, vx: 0, vy: 0 }; } } return; }
      const d = drag; drag = null; if (!d || e.type === 'pointercancel' || d.done) return;
      if (d.moved) { if (!calm() && e.timeStamp - d.t < 60 && Math.hypot(d.vx, d.vy) > 90) { const cap = Math.min(1, 2600 / Math.hypot(d.vx, d.vy)); vel = { x: d.vx * cap / cam.s, y: d.vy * cap / cam.s }; wake(); } return; }
      const name = d.btn ? null : names.find(q => x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1), tiny = d.touch && cam.s < LOD_DOTS + 0.1, n = tiny ? null : pick(x, y, d.touch ? 14 : 5);
      if (name && !n) { lastTap = null; sfx('click'); jump(name.r.id); return; }
      if (tiny) { lastTap = null; closeCard(); const [wx, wy] = toWorld(x, y); flyTo(wx, wy, 0.85, 0.6); return; }
      if (n) {
        lastTap = null; if (d.btn === 1) return;
        /* the first press only picks the node and shows what it does. Marrow is spent by a second press on the one that is picked, or on the card. Hovering picks nothing */
        if (pinned !== n.id || d.btn === 2 || n.id === 'root') { if (pinned !== n.id) sfx('click'); pinned = null; openCard(n, true); return; }
        if (n._ok) buy(n, 1); else if (!n._full && (n._state === 'open' || n._rank)) nope();
        return;
      }
      if (lastTap && e.timeStamp - lastTap.t < 330 && Math.hypot(x - lastTap.x, y - lastTap.y) < 28) { lastTap = null; zoomAt(x, y, cam.s > MAX_SCALE * 0.9 ? 0.4 : 1.9, true); return; }
      lastTap = { t: e.timeStamp, x, y }; closeCard();
    };
    scene.addEventListener('pointerup', up); scene.addEventListener('pointercancel', up);
    scene.addEventListener('pointerleave', () => { if (!drag) { hover = null; closeSoon(); fxDirty = true; wake(); } });
    scene.addEventListener('focus', () => { if (!pts.size && tabbed) scene.classList.add('tv-keys'); });
    let tabbed = false; root.addEventListener('keydown', e => { tabbed = e.key === 'Tab'; }, true); root.addEventListener('pointerdown', () => { tabbed = false; }, true);
    scene.addEventListener('contextmenu', e => e.preventDefault());
    scene.addEventListener('wheel', e => { e.preventDefault(); wheelT = performance.now(); if (cardId && !pinned) { hover = null; closeCard(); } const [x, y] = at(e), d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1); zoomAt(x, y, Math.exp(-clamp(d, -240, 240) * (e.ctrlKey ? 0.009 : 0.0016)), false); }, { passive: false });
    card.addEventListener('pointerenter', () => clearTimeout(cardTimer)); card.addEventListener('pointerleave', closeSoon);
    card.addEventListener('click', e => {
      const b = e.target.closest('[data-do]'); if (!b) return; const n = N[cardId];
      if (b.dataset.do === 'close') { closeCard(); scene.focus({ preventScroll: true }); } else if (b.dataset.do === 'plan') { pinned = n.id; card.classList.add('tv-pinned'); meta().setPlanned(n.id, !meta().planned(n.id)); refresh(); } else if (b.dataset.do === 'rest') { pinned = n.id; card.classList.add('tv-pinned'); layDown(n); } else { pinned = n.id; card.classList.add('tv-pinned'); buy(n, b.dataset.do === 'max' ? affordable(n).n : 1); }
    });
    const keyName = k => k === '=' ? '+' : k === '_' ? '-' : k;
    scene.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; const k = keyName(e.key); scene.classList.add('tv-keys');
      if (/^Arrow|^[+-]$/.test(k)) { e.preventDefault(); fly = vel = null; if (calm() || !held.size && !e.repeat) { if (k === '+' || k === '-') zoomAt(W / 2, H / 2, k === '+' ? 1.12 : 0.89); else { cam.x += (k === 'ArrowRight') * 26 / cam.s - (k === 'ArrowLeft') * 26 / cam.s; cam.y += (k === 'ArrowDown') * 26 / cam.s - (k === 'ArrowUp') * 26 / cam.s; moved(); } } if (!calm()) held.add(k); wake(); }
      else if (k === '0') jump('all'); else if (k === 'Home') jump('root');
      else if (k === '/') { e.preventDefault(); toggleSearch(true); }
      else if (k === 'Enter' || k === ' ') { e.preventDefault(); if (cardId && pinned) { if (N[cardId]._ok) buy(N[cardId], 1); else nope(); } else { const n = pick(W / 2, H / 2, 160); if (n) { openCard(n, true); } } }
    });
    root.addEventListener('keydown', e => { // F: anywhere on the page while the tree is open
      if (e.key !== 'f' && e.key !== 'F' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || !visible() || !canAll() || !ui.confirm.hidden) return;
      const m = document.getElementById('modal'); if (m && !m.hidden || e.target.closest && e.target.closest('input,textarea,select,[contenteditable=true]')) return; e.preventDefault(); buyAll();
    });
    root.addEventListener('keyup', e => held.delete(keyName(e.key))); root.addEventListener('blur', () => held.clear()); scene.addEventListener('blur', () => held.clear());
    el.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!ui.confirm.hidden) { ui.confirm.hidden = true; ui.jump.hidden = false; } else if (cardId) closeCard(); else if (query || !ui.search.hidden) toggleSearch(false); else return; e.stopPropagation(); scene.focus({ preventScroll: true }); });
  }

  /* ---------- bars ---------- */
  const A = MD.Skin.art, SVG = { find: A('find'), close: A('x', '#b39d93'), respec: A('back'), grow: A('grow'), shrink: A('shrink'), plus: A('plus'), minus: A('minus'), next: A('next') };
  const CSS = `
.tv{position:absolute;inset:0;overflow:hidden;background:#1c1216;color:#efe3cf;font:16px/1.35 "Alegreya Sans","Segoe UI",system-ui,sans-serif;font-variant-numeric:tabular-nums;user-select:none;-webkit-user-select:none;container-type:size}
.tv *{box-sizing:border-box} .tv [hidden]{display:none!important}
.tv canvas{position:absolute;inset:0;width:100%;height:100%;display:block} .tv .tv-scene{touch-action:none;cursor:grab;outline-offset:-3px} .tv .tv-scene.tv-drag{cursor:grabbing!important} .tv .tv-fx{pointer-events:none}
.tv button{font:inherit;color:inherit;cursor:pointer}
.tv-top{position:absolute;will-change:transform;inset:0 0 auto 0;display:flex;align-items:flex-start;gap:4px;padding:6px 6px calc(3px + var(--u,2px)*3);background:#1c1216;box-shadow:inset 0 calc(var(--u,2px)*-1) 0 #0e080b,inset 0 calc(var(--u,2px)*-2) 0 #3b2823,inset 0 calc(var(--u,2px)*-3) 0 #6b4c39;image-rendering:pixelated}
.tv .tv-count{margin:0 auto 0 0;min-width:0;min-height:44px;display:flex;align-items:center;white-space:pre;padding:0 6px 0 8px;font-size:15px;line-height:1.2;color:#cdb8a4}
.tv .tv-side{position:absolute;left:6px;top:62px;max-width:min(270px,calc(100% - 70px));pointer-events:none;border:calc(var(--u,2px)*3) solid transparent;border-image:var(--px-card) 24 fill/calc(var(--u,2px)*6) repeat;image-rendering:pixelated;padding:3px 7px 5px}
.tv-afford{width:auto!important;min-width:44px;padding:0 9px!important;display:flex!important;align-items:center;justify-content:center;gap:5px} .tv-afford img{width:20px;height:20px} .tv-afford b:empty{display:none}
.tv-jump button{position:relative} .tv-jump button.tv-can::after{content:"";position:absolute;right:0;top:0;width:calc(var(--u,2px)*3);height:calc(var(--u,2px)*3);background:#63d3b4;box-shadow:0 0 0 var(--u,2px) #0e080b}
body.tree-full #toasts{bottom:var(--tv-under,66px)} body.tree-card #toasts{left:2px;width:250px} body.tree-card .toast:not(:last-child){display:none}
.tv .tv-all{flex:none;height:44px;white-space:nowrap} .tv-leave{flex:none;align-self:flex-start;margin-top:8px}
.tv-tool{width:44px;height:44px;flex:none;display:grid;place-items:center;padding:0;border:1px solid #553a3f;border-radius:3px;background:#2a1b20}
.tv-tool:hover:not(:disabled){background:#483035} .tv-tool:disabled{opacity:.4;cursor:default} .tv-tool[aria-pressed=true]{background:#63d3b4;border-color:#2f8b75;color:#0d2a24} .tv-tool[aria-pressed=true] img{filter:brightness(0) opacity(.8)}
.tv-search{position:absolute;top:62px;left:6px;right:6px;display:flex;height:44px;align-items:center;background:#120b0ef5;border:1px solid #553a3f;border-radius:3px;padding-left:10px;gap:6px;color:#b39d93}
.tv-search input{flex:1;min-width:0;height:100%;border:0;background:none;color:#efe3cf;font:inherit;font-size:16px;outline:0;user-select:text;-webkit-user-select:text} .tv-search input::placeholder{color:#b39d93;opacity:1} .tv-search:focus-within{border-color:#63d3b4}
.tv-search button{width:40px;height:42px;border:0;background:none;display:grid;place-items:center;padding:0} .tv-search button:hover{color:#efe3cf} .tv-search button:disabled{opacity:.3;cursor:default} .tv-search output{color:#f3d9b8;font-size:15px}
.tv-none{position:absolute;top:66px;left:50%;transform:translateX(-50%);padding:6px 14px;background:#120b0eee;border:1px solid #553a3f;border-radius:3px;white-space:nowrap}
.tv-zoom{position:absolute;right:6px;bottom:calc(var(--low,56px) + 6px);display:grid;gap:4px}
.tv-bottom{position:absolute;isolation:isolate;inset:auto 0 0 0;padding-top:calc(var(--u,2px)*3);background:#1c1216;box-shadow:inset 0 var(--u,2px) 0 #0e080b,inset 0 calc(var(--u,2px)*2) 0 #6b4c39,inset 0 calc(var(--u,2px)*3) 0 #3b2823;image-rendering:pixelated}
.tv-jump{display:flex;gap:4px;overflow-x:auto;padding:4px 6px 6px;scrollbar-width:none;overscroll-behavior-x:contain} .tv-jump::-webkit-scrollbar{display:none}
.tv-jump button{flex:none;height:44px;padding:0 12px 0 9px;display:flex;align-items:center;gap:7px;border:1px solid #553a3f;border-radius:3px;background:#2a1b20f0;white-space:nowrap} .tv-jump button:hover{background:#483035} .tv-jump small{font-size:14px;color:#63d3b4} .tv-jump small:empty{display:none} .tv-jump img{width:20px;height:20px}
.tv-confirm{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:8px 10px;background:#2a1b20;border-top:1px solid #a33c2b} .tv-confirm p{flex:1 1 190px;margin:0}
.tv-btn{min-height:44px;padding:6px 16px;border:1px solid #553a3f;border-bottom-width:3px;border-radius:3px;background:#39252a;font-weight:700!important;line-height:1.1} .tv-btn:hover:not(:disabled){background:#483035} .tv-btn:active:not(:disabled){transform:translateY(1px)} .tv-btn:disabled{opacity:.6;cursor:default}
.tv-btn.primary:not(:disabled){background:#63d3b4;border-color:#2f8b75;color:#0d2a24} .tv-btn.primary:hover:not(:disabled){background:#7fe3c8} .tv-btn.danger{background:#7a2b22;border-color:#c2503c}
.tv .tv-hint{margin:2px 0;padding-left:8px;border-left:3px solid #63d3b4;color:#efe3cf;white-space:normal;max-width:250px;text-wrap:balance}
.tv-card{position:absolute;left:0;top:0;width:min(calc(300px*var(--ts,1)),calc(100% - 16px));font-size:calc(16px*var(--ts,1));display:flex;flex-direction:column;padding:12px 14px 14px;background:#170e12;border:1px solid #553a3f;border-top:3px solid var(--reg);box-shadow:0 8px 0 rgba(0,0,0,.35);user-select:text;-webkit-user-select:text}
.tv-body{overflow:hidden auto;min-height:0;scrollbar-width:thin;scrollbar-color:#553a3f transparent} .tv-card>:not(.tv-body){flex:none}
.tv-dock .tv-cost{align-items:baseline} .tv-dock .tv-cost .ico{align-self:center}
.tv-dn{display:none;align-self:center;width:calc(var(--u,2px)*7);height:calc(var(--u,2px)*4);margin:4px 0 -4px;background:var(--px-down) 0 0/100% 100%;image-rendering:pixelated} .tv-more .tv-dn{display:block} .tv-end .tv-dn{visibility:hidden} .tv-short .tv-flavour{display:none}
.tv-card.tv-dock{left:0;right:0;top:auto;bottom:0;width:auto;max-height:calc(100% - 62px);padding:10px 12px 12px}
.tv-card header{display:flex;gap:10px;align-items:flex-start;margin:0 0 8px} .tv-card header>div{flex:1;min-width:0} .tv-card header img{margin-top:2px;flex:none}
.tv-card h3{margin:0;font:600 23px/1.05 "Grenze Gotisch","Old English Text MT",Georgia,serif;text-wrap:balance} .tv-card p{margin:0} .tv-card header p{font-size:calc(14px*var(--ts,1));color:var(--reg);margin-top:2px}
.tv-rank{font:600 24px/1 "Grenze Gotisch",Georgia,serif;color:#63d3b4;white-space:nowrap} .tv-rank i{font-style:normal;font-size:calc(18px*var(--ts,1));color:#b39d93}
.tv-x{display:none;width:32px;height:32px;margin:-6px -6px 0 0;border:0;background:none;padding:5px;color:#b39d93!important} .tv-pinned .tv-x{display:block} .tv-dock .tv-x{width:44px;height:44px;padding:11px;margin:-8px -10px -6px -6px}
.tv-card ul{list-style:none;margin:0;padding:0;display:grid;gap:3px} .tv-card li{position:relative;display:flex;flex-wrap:wrap;gap:0 10px;justify-content:space-between;padding-left:14px} .tv-card li::before{content:"";position:absolute;left:0;top:8px;width:6px;height:6px;background:currentColor;transform:rotate(45deg)}
.tv-card li i{font-style:normal;font-size:calc(15px*var(--ts,1));color:#efe3cf;white-space:nowrap;margin-left:auto} .tv-card li u{text-decoration:none;color:#b39d93;font-size:calc(14px*var(--ts,1))} .tv-card li small{flex:1 0 100%;font-size:calc(14px*var(--ts,1));line-height:1.25;color:#b39d93}
.tv-card .good{color:#7fe3c8} .tv-card .bad{color:#ef8168} .tv-card .idle{color:#b39d93} .tv-card .idle small{color:#f0b06a} .tv-card .tv-per{font-size:calc(14px*var(--ts,1));color:#b39d93;padding-left:14px;margin-top:2px}
.tv-sum:not(:empty){display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;padding-left:14px;margin-top:2px} .tv-card .tv-sum .tv-per{padding:0;margin:0} .tv-card .tv-told{font-size:calc(15px*var(--ts,1));color:#b39d93}
.tv-abil{display:flex;gap:9px;margin:0 0 8px;padding:7px 9px;background:#2a1b20} .tv-abil img{flex:none;margin-top:2px} .tv-abil p{font-size:calc(15px*var(--ts,1));line-height:1.3} .tv-abil small{display:block;margin-top:3px;font-size:calc(14px*var(--ts,1));color:#b39d93} .tv-abil small.tv-warn{color:#f0b06a}
.tv-card .tv-flavour{margin-top:7px;color:#b39d93;font-style:italic;font-size:calc(15px*var(--ts,1));line-height:1.3}
.tv-foot{margin-top:10px;padding-top:9px;border-top:1px solid #553a3f} .tv-cost{display:flex;align-items:center;gap:6px} .tv-cost b{font-size:calc(19px*var(--ts,1));color:#f3d9b8} .tv-cost span{color:#b39d93;font-size:calc(15px*var(--ts,1))} .tv-cost.poor b{color:#ef8168}
.tv-dock .tv-foot{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px} .tv-dock .tv-buy{flex:1 1 180px;margin:0} .tv-dock .tv-plan{margin:0}
.tv-again{display:none;margin:6px 0 0;color:#b39d93;font-size:calc(14px*var(--ts,1))} .tv-pinned:not(.tv-dock) .tv-again{display:block}
.tv-buy{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
/* a phone on its side: price and buttons share a row, so that the effects keep theirs */
.tv .tv-card.tv-low{width:calc(350px*var(--ts,1));max-width:58%} .tv-low .tv-foot{display:flex;align-items:center;gap:6px 10px;margin-top:6px;padding-top:7px} .tv-low .tv-cost span{display:none} .tv-low .tv-buy{flex:1;margin:0;flex-wrap:nowrap} .tv .tv-low .tv-btn{padding-inline:6px} .tv-buy .tv-btn{flex:1 1 auto}
/* and with the width for it, what is bought again every time stands beside the name, in two short lines */
.tv .tv-card.tv-low.tv-wide{width:calc(460px*var(--ts,1))} .tv-wide .tv-foot .tv-plan{flex:1} .tv .tv-wide .tv-leave{margin:0 6px 0 0;flex:0 0 auto;width:calc(124px*var(--ts,1));min-height:44px;padding-block:3px;line-height:1.1}
.tv-tight header{margin-bottom:2px} .tv-tight header p{display:none} .tv-tight ul{gap:0} .tv-tight .tv-sum{margin-top:0} .tv .tv-tight li,.tv .tv-tight .tv-sum{line-height:1.15}
.tv-card :not(.tv-dock .tv-foot,.tv-low .tv-foot)>.tv-plan{margin-top:7px} .tv-card .tv-plan{text-wrap:pretty;font-size:calc(15px*var(--ts,1))} .tv-card .tv-done{margin-top:8px;color:#63d3b4;font-weight:700}
.tv-card .tv-note{margin-top:7px;color:#f0b06a;font-size:calc(15px*var(--ts,1));line-height:1.25}
.tv-rest{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;margin-top:8px;padding:7px 0 1px;border:0;border-top:var(--u) solid #3a2822;background:none;text-align:left} .tv-rest:hover i{filter:brightness(1.25)}
.tv-rest i{flex:none;position:relative;width:calc(var(--u)*20);height:calc(var(--u)*11);background:#150c10;border:var(--u) solid #0a0507;border-right-color:#4a3438;border-bottom-color:#4a3438} .tv-rest i::after{content:"";position:absolute;left:var(--u);top:var(--u);width:calc(var(--u)*7);height:calc(var(--u)*7);background:#8a7068;box-shadow:inset 0 var(--u) 0 #b39d93,inset 0 calc(var(--u)*-1) 0 #57484c}
.tv-rest[aria-checked=true] i{background:#1f4d42} .tv-rest[aria-checked=true] i::after{left:calc(var(--u)*10);background:#63d3b4;box-shadow:inset 0 var(--u) 0 #b8f5e4,inset 0 calc(var(--u)*-1) 0 #2f8b75}
.tv-rest b{display:block;font:400 var(--s1)/1.15 var(--pix);color:#b39d93} .tv-rest[aria-checked=true] b{color:#63d3b4} .tv-rest small{display:block;margin-top:2px;font-size:calc(14px*var(--ts,1));line-height:1.25;color:#b39d93}
.tv-shake{animation:tv-shake .28s} @keyframes tv-shake{25%{margin-left:-6px}50%{margin-left:5px}75%{margin-left:-3px}}
.tv :focus-visible{outline:2px solid #63d3b4;outline-offset:2px} .tv .tv-scene:focus-visible{outline:none} .tv .tv-scene.tv-keys:focus-visible{outline:2px solid #63d3b4;outline-offset:-3px} .tv .tv-search input:focus-visible{outline:none}
@container (max-width:479px){.tv-zoom{display:none}}
@container (max-width:479px){.tv-count span{display:none} .tv .tv-count{white-space:normal;min-width:min-content;line-height:1.15;padding:0 0 0 4px}} @container (min-width:1000px) and (max-width:1760px){.tv-jump small u{display:none}} .tv-jump small u{text-decoration:none}
@container (max-width:1080px){.tv-top:has(~ .tv-search:not([hidden])) .tv-all{display:none}}
@container (max-height:239px){.tv-bottom:not(:has(.tv-confirm:not([hidden]))),.tv-zoom{display:none}}
@container (max-height:480px){.tv-dock .tv-flavour{display:none}}
@container (max-height:440px){.tv-rest small{display:none}.tv-rest{margin-top:3px;padding-top:3px}}
@container (min-width:640px){.tv-search{left:50%;right:auto;width:300px;top:6px;transform:translateX(-50%)}.tv-dock{max-width:420px}}
@media(prefers-reduced-motion:reduce){.tv-shake{animation:none}}`;

  function toggleSearch(on) {
    if (on && !whole) return; ui.search.hidden = !on; ui.find.setAttribute('aria-pressed', on);
    showHint(); if (on) { ui.input.focus(); ui.input.select(); } else { query = ui.input.value = ''; matchAt = -1; applyFilter(); }
  }
  function cycle(d) {
    if (!matches || !matches.length) return; matchAt = (matchAt + d + matches.length) % matches.length; const n = matches[matchAt];
    applyFilter(); API.focus(n.id);
  }
  function jump(to) {
    closeCard(); about = null;
    if (to === 'all') { const f = fitAll(); flyTo(f.x, f.y, f.s); } else if (to === 'root') flyTo(0, 0, NEAR_SCALE);
    else { const l = regionOf[to].label, b = regionOf[to]._box, f = fitBox({ x0: Math.min(b.x0, l[0]), x1: Math.max(b.x1, l[0]), y0: Math.min(b.y0, l[1] - 60), y1: Math.max(b.y1, l[1] + 60) }, 46); flyTo(f.x, f.y, clamp(f.s, LOD_DOTS + 0.02, 1.1), 0.7); tellAbout(regionOf[to]); }
  }
  /* an arrow at the end of the row of regions while there is more of it that way */
  function shade() { const n = ui.jump; n.classList.toggle('more-l', n.scrollLeft > 4); n.classList.toggle('more-r', n.scrollLeft < n.scrollWidth - n.clientWidth - 4); }
  function setFull(on) { document.body.classList.toggle('tree-full', on); syncFull(); resize(); }
  function syncFull() { const on = document.body.classList.contains('tree-full'), b = ui.full; if (b._on === on) return; b._on = on; b.innerHTML = on ? SVG.shrink : SVG.grow; b.setAttribute('aria-label', on ? 'Leave full screen' : 'Fill the screen'); b.title = b.getAttribute('aria-label'); }

  const API = MD.TreeView = {
    where: id => N[id] && toScreen(N[id].x, N[id].y),      // for tools/tree-click-test.js
    away() { if (inited) { said = ''; closeCard(); } },      // the page is left: nothing stays picked, or the first press next time would buy
    init(container) {
      if (inited || !container || !MD.DATA.tree) return; el = container; build();
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      const box = document.createElement('div'); box.className = 'tv';
      const chip = (id, name, ic, col, extra) => '<button data-' + extra + '="' + id + '">' + icon(ic, 20, col) + name + '<small></small></button>';
      box.innerHTML = '<canvas class="tv-scene" tabindex="0" role="application" aria-label="Skill tree. Arrow keys move, plus and minus zoom, Enter opens the nearest node, Enter again buys it."></canvas><canvas class="tv-fx" aria-hidden="true"></canvas>' +
        '<div class="tv-top"><p class="tv-count"></p>' +
        '<button class="tv-btn tv-all" data-ui="all" title="Everything you can pay for, cheapest first. Key: F" hidden>Buy all I can</button>' +
        '<button class="tv-tool" data-ui="find" aria-label="Search the tree" title="Search the tree" aria-pressed="false">' + SVG.find + '</button>' +
        '<button class="tv-tool tv-afford" data-ui="afford" aria-pressed="false">' + icon('marrow', 20, COL.marrow) + '<b></b></button>' +
        '<button class="tv-tool" data-ui="respec" aria-label="Refund the whole tree" title="Refund the whole tree">' + SVG.respec + '</button>' +
        '<button class="tv-tool" data-ui="full"></button></div>' +
        '<div class="tv-side"><p class="tv-hint" role="status"></p><ul class="tv-key">' + API.key() + '</ul></div>' +
        '<div class="tv-search" hidden>' + SVG.find + '<input type="text" placeholder="Name or effect, like bleed" aria-label="Search nodes by name or effect" autocomplete="off" spellcheck="false"><output></output><button data-ui="next" aria-label="Next match">' + SVG.next + '</button><button data-ui="unfind" aria-label="Close search">' + SVG.close + '</button></div>' +
        '<p class="tv-none" hidden>Nothing you can afford. Go and die a little.</p>' +
        '<div class="tv-zoom"><button class="tv-tool" data-ui="in" aria-label="Zoom in">' + SVG.plus + '</button><button class="tv-tool" data-ui="out" aria-label="Zoom out">' + SVG.minus + '</button></div>' +
        '<div class="tv-bottom"><div class="tv-jump">' + chip('all', 'Whole tree', 'map', COL.bone, 'go') + chip('root', 'Grave', 'tombstone', COL.bone, 'go') + tree.regions.map(r => chip(r.id, r.name, r.icon, r.color, 'region').replace('<button', '<button title="' + MD.esc(r.desc) + '"')).join('') + '</div>' +
        '<div class="tv-confirm" hidden><p></p><button class="tv-btn danger" data-ui="dorespec">Dig it all up</button><button class="tv-btn" data-ui="keep">Leave it</button></div></div>' +
        '<div class="tv-card" role="group" aria-label="Node" hidden></div>';
      el.appendChild(box);
      const $ = s => box.querySelector(s), u = k => $('[data-ui=' + k + ']');
      scene = $('.tv-scene'); fx = $('.tv-fx'); card = $('.tv-card'); sx = scene.getContext('2d', { alpha: false }); fxx = fx.getContext('2d');
      ui = { all: u('all'), bottom: $('.tv-bottom'), count: $('.tv-count'), top: $('.tv-top'), side: $('.tv-side'), next: u('next'), key: $('.tv-key'), find: u('find'), afford: u('afford'), affordN: $('.tv-afford b'), respec: u('respec'), full: u('full'), search: $('.tv-search'), input: $('input'), found: $('output'), none: $('.tv-none'), hint: $('.tv-hint'), jump: $('.tv-jump'), confirm: $('.tv-confirm') };
      if (MD.PixelUI) for (const q of [ui.top, ui.bottom]) MD.PixelUI.earth(q, 2); ui.jump.addEventListener('scroll', shade, { passive: true }); ui.jump.addEventListener('wheel', e => { const n = ui.jump; if (n.scrollWidth > n.clientWidth && !e.deltaX) { n.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
      coarse = !!(root.matchMedia && root.matchMedia('(pointer:coarse)').matches);
      ui.input.oninput = () => { query = ui.input.value; matchAt = -1; applyFilter(); if (matches && matches.length) bringIntoView(matches); };
      ui.input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); cycle(e.shiftKey ? -1 : 1); } };
      box.addEventListener('click', e => {
        if (e.target === ui.jump) { const r = ui.jump.getBoundingClientRect(), x = e.clientX - r.left; if (x < 34 || x > r.width - 34) ui.jump.scrollBy({ left: (x < 34 ? -0.6 : 0.6) * r.width, behavior: calm() ? 'auto' : 'smooth' }); return; }      // the arrows at its ends
        const b = e.target.closest('button'); if (!b || card.contains(b)) return;
        if (b.dataset.region || b.dataset.go) { sfx('click'); return jump(b.dataset.region || b.dataset.go); }
        const k = b.dataset.ui; if (!k) return; sfx('click');
        if (k === 'in' || k === 'out') zoomAt(W / 2, H / 2, k === 'in' ? 1.45 : 1 / 1.45, true);
        else if (k === 'find') toggleSearch(ui.search.hidden); else if (k === 'unfind') toggleSearch(false); else if (k === 'next') cycle(1);
        else if (k === 'all') buyAll();
        else if (k === 'afford') { onlyAfford = !onlyAfford; applyFilter(); if (onlyAfford && buyable.length) bringIntoView(buyable); }
        else if (k === 'full') setFull(!document.body.classList.contains('tree-full'));
        else if (k === 'respec') { closeCard(); const M = meta(), spent = M && M.save && M.save.spent; $('.tv-confirm p').textContent = 'Refund every node' + (spent ? ' and get ' + MD.fmt(spent) + ' marrow back' : '') + '? It costs nothing but pride.'; ui.confirm.hidden = false; ui.jump.hidden = true; u('keep').focus({ preventScroll: true }); }
        else if (k === 'keep' || k === 'dorespec') { ui.confirm.hidden = true; ui.jump.hidden = false; if (k === 'dorespec' && meta() && meta().refundTree) { meta().refundTree(); motes = []; refresh(); jump('root'); } scene.focus({ preventScroll: true }); }
      });
      bind(); inited = true;
      let queued = 0; const later = () => { stale = true; if (!queued) queued = requestAnimationFrame(() => { queued = 0; if (stale) refresh(); }); };
      MD.bus.on('change', d => { if (d && d.what === 'prefs') spot = null; /* the text may have grown */ if (!d || !d.what || /tree|marrow|import|bury|wipe|load|rites|prefs|funeral|exhume|plan|restore/.test(d.what)) later(); }); MD.bus.on('finish', later);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
      if (root.ResizeObserver) { const ro = new ResizeObserver(() => resize()); ro.observe(box); ro.observe(ui.bottom); }
      if (document.fonts && document.fonts.load) Promise.all(['500', '700'].map(w => document.fonts.load(w + ' 13px "Alegreya Sans"'))).then(() => { widths.clear(); spot = null; sceneDirty = true; wake(); }, () => {});
      syncFull(); resize(); refresh();
    },
    refresh,
    resize,
    /* how a node looks now, and how many look like what: for the tests */
    look: id => N[id] ? N[id]._look : null, looks: () => list.reduce((o, n) => { o[n._look] = (o[n._look] || 0) + 1; return o; }, {}),
    /* what the colours mean, as list items */
    key: () => ['ready', 'poor', 'part', 'full', 'far'].map(k => '<li class="sw"><i style="--k:' + LOOK[k][1] + ';--f:' + LOOK[k][0] + '"></i>' + LOOK[k][3] + '</li>').join('') + '<li class="ring"><i style="--k:#0000;--f:' + LOOK.ready[0] + '"></i>Gold ring: the next rank is in reach</li>',
    /* a node id opens its card, a region id frames the region */
    focus(id) {
      if (!inited) return; if (regionOf[id]) return jump(id); const n = N[id]; if (!n) return; resize(); if (stale) refresh();
      // judge the card's spot from where the camera will end up, and lower the camera if the card needs the room
      const s = Math.max(0.9, Math.min(cam.s, 1.4)), back = [cam.x, cam.y, cam.s]; closeCard(); cam.x = n.x; cam.y = n.y; cam.s = s; openCard(n, true, true);
      if (card.classList.contains('tv-dock')) cam.y += (H / 2 - clamp((H - card.offsetHeight) * 0.55, 90, H / 2)) / s;
      else if (spot.max && H < 330 && W >= BESIDE) { const g = (n._r + 16) * s + 8; cam.x += (W / 2 - Math.max(g + 8, W - 56 - card.offsetWidth - g)) / s; card.style.maxHeight = ''; spot = null; placeCard(); }      // a low map has no height to give, but room to the side
      else if (spot.max) { card.style.maxHeight = ''; const y = Math.max(100, H - 64 - card.offsetHeight - (n._r + 16) * s - 14); cam.y += Math.max(0, H / 2 - y) / s; spot = null; placeCard(); }
      const to = [cam.x, cam.y]; [cam.x, cam.y, cam.s] = back; placeCard(); flyTo(to[0], to[1], s, 0.6);
    }
  };
  /* move only when none of these nodes is on screen */
  function bringIntoView(nodes) {
    if (nodes.some(n => { const [x, y] = toScreen(n.x, n.y); return x > 20 && x < W - 20 && y > (W < 640 ? 120 : 72) && y < H - 76; })) return;
    const xs = nodes.map(n => n.x), ys = nodes.map(n => n.y), f = fitBox({ x0: Math.min(...xs) - 90, x1: Math.max(...xs) + 90, y0: Math.min(...ys) - 90, y1: Math.max(...ys) + 90 }, 30); if (f.s >= 0.6) return flyTo(f.x, f.y, Math.min(0.9, f.s));
    const far = n => Math.hypot(n.x - cam.x, n.y - cam.y), n = nodes.reduce((a, b) => far(b) < far(a) ? b : a); flyTo(n.x, n.y, clamp(cam.s, 0.66, 0.9));      // too far apart to read any of them from here: the nearest
  }
  /* the first few visits begin at the grave, near enough to read what can be bought. Eight: the root and fewer than eight nodes */
  function start() {
    const p = [N.root].concat(buyable.length ? buyable : list.filter(n => n._state === 'open')), xs = p.map(n => n.x), ys = p.map(n => n.y), f = fitBox({ x0: Math.min(...xs) - 50, x1: Math.max(...xs) + 50, y0: Math.min(...ys) - 50, y1: Math.max(...ys) + 60 }, 6);
    fly = vel = null; cam.x = f.x; cam.y = f.y; cam.s = clamp(f.s, 0.66, 1.05);
  }
  /* news on the full page stays above the bar of regions, or above a card that covers it */
  function under() {
    bars(); shade();
    const full = document.body.classList.contains('tree-full'), dock = full && !!cardId && !card.hidden && card.classList.contains('tv-dock'); document.body.classList.toggle('tree-card', dock); if (!full) return; const b = ui.bottom.offsetHeight ? ui.bottom : scene, r = b.getBoundingClientRect(); let top = b === scene ? r.bottom : r.top;
    if (dock) top = Math.max(Math.min(top, card.getBoundingClientRect().top), scene.getBoundingClientRect().top + 134);
    document.body.style.setProperty('--tv-under', Math.round(root.innerHeight - top + 8) + 'px');
  }
  function resize() {
    if (!inited || document.body.classList.contains('folded')) return; /* only out of sight for a moment: the map stays where it is */ syncFull(); const r = scene.getBoundingClientRect(), w = Math.round(scene.clientWidth || r.width), h = Math.round(scene.clientHeight || r.height), d = Math.min(2.5, root.devicePixelRatio || 1);
    if (!w || !h) { W = H = 0; return; }
    if (w === W && h === H && d === dpr) { under(); wake(); return; }
    const opened = !W;
    W = w; H = h; dpr = d; PX = Math.max(1, Math.round(MD.Skin.unit() * dpr)); scene.width = Math.round(W * dpr); scene.height = Math.round(H * dpr); fx.width = Math.round(W * dpr / PX); fx.height = Math.round(H * dpr / PX);
    fitScale = fitAll().s; if (!placed) { placed = true; cam.x = 0; cam.y = 0; cam.s = clamp(Math.min(W - 24, H - 116) / 380, 0.62, 1.05); }
    if (stale) refresh(); else if (cardId) placeCard();
    if (opened && list.filter(n => n._rank > 0).length <= 8) start(); under();
    moved(); if (paths.far) { sceneDirty = false; drawScene(); fxDirty = true; } // draw now so a resize never flashes empty
  }
})(typeof window !== 'undefined' ? window : globalThis);
