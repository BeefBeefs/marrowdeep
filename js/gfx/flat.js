/* Marrowdeep flat view: a small 2D raycaster used only when WebGL2 is missing, so the game can still be watched and played.
   No lights, no particles: walls, floor, creatures, props and the weapon in hand. Reads the same run state as the real renderer. */
(function (root) {
  'use strict';
  const MD = root.MD, EYE = 0.62, WALL = 1.25, ZOOM = 0.78, PX = 3;          // eye and wall height in tiles, focal length in view heights
  let cv = null, cx = null, W = 0, H = 0, cssW = 0, cssH = 0, cam = { x: 0, y: 0, ang: 0 }, depth = [], shot = -9, clock = 0, tilt = 0, dark = 0, struck = 0, edge = '', then = 0;

  function size() {
    cssW = cv.clientWidth; cssH = cv.clientHeight; const w = Math.max(1, Math.round(cssW / PX)), h = Math.max(1, Math.round(cssH / PX));
    if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; cx.imageSmoothingEnabled = false; }
  }
  /* the little of js/gfx/attacks.js that a plain picture can show: the edge of the view in the colour of the damage, and which heavy move a boss is about to make */
  const TINT = { phys: '#b82a18', fire: '#e8601a', frost: '#66aee6', storm: '#e0c83e', venom: '#5ca31e', shadow: '#7334c8' };
  const onHit = d => { if (d.uid !== 'hero' || d.dodged || struck > 0.5) return; struck = Math.min(1, 5 / (MD.App && MD.App.pace ? MD.App.pace() : 1));      /* paler beyond 5x: there it hardly goes out */ edge = TINT[d.type] || TINT.phys; };
  function windUp(e, w, h, x, y, unit) {      // his stance, and squares on the floor before him that fill up while there is time
    const m = e.move, t = MD.clamp(m.t, 0, 1); cx.fillStyle = m.type && m.type !== 'phys' && TINT[m.type] || '#e8d2ae'; const n = 8, s = Math.max(2, Math.round(w / n)), px = Math.round(x + w / 2 - s * n / 2), py = Math.round(Math.min(H - s * 2, y + h + unit * 0.12)); cx.globalAlpha = 0.9; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) if ((i + j & 1) === 0 && i < t * n || i === 0 || i === n - 1) cx.fillRect(px + i * s, py + j * Math.ceil(s / 2), s, Math.ceil(s / 2)); cx.globalAlpha = 1;
  }
  /* how far somebody's end has got (js/gfx/endings.js), never quite 0. In real seconds, since the dungeon stands still while a boss falls */
  const ends = new WeakMap(), endOf = (e, run) => { let t = ends.get(e); if (t == null) ends.set(e, t = run.time - e.deadT > 1 ? -1e9 : then); return MD.clamp(Math.max((then - t) / (e.boss ? 1700 : 850), (run.time - e.deadT) / 1.45), 0.001, 1); };      // whichever clock is further on: the sim takes the dead away after 1.5 seconds of its own
  const calm = () => { const p = MD.Meta && MD.Meta.save && MD.Meta.save.prefs; return !!(p && p.reducedMotion) || !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches); };
  /* distance along a ray to the first wall, and where on its face it landed */
  function cast(m, x, y, dx, dy) {
    let i = Math.floor(x), j = Math.floor(y), side = 0; const sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1, tx = Math.abs(1 / dx), ty = Math.abs(1 / dy);
    let ax = (dx < 0 ? x - i : i + 1 - x) * tx, ay = (dy < 0 ? y - j : j + 1 - y) * ty;
    for (let n = 0; n < 40; n++) {
      if (ax < ay) { ax += tx; i += sx; side = 0; } else { ay += ty; j += sy; side = 1; }
      if (i < 0 || j < 0 || i >= m.w || j >= m.h || m.cells[j * m.w + i]) break;
    }
    const t = side ? ay - ty : ax - tx, hit = side ? x + dx * t : y + dy * t; return { t: Math.max(0.05, t), u: hit - Math.floor(hit), side };
  }
  function draw(run) {
    if (!cx) return; size(); cx.globalAlpha = 1; cx.fillStyle = '#0e080b'; cx.fillRect(0, 0, W, H); if (!run || !run.map) return;
    if (MD.Textures.prepare && !MD.Textures.prepare(run.biome)) return;      // a new area: black until its walls are painted, one sheet a frame
    clock += 1 / 60; const now = performance.now(), gone = MD.clamp((now - then) / 1000, 0, 0.1); then = now; const h = run.hero, m = run.map, set = MD.Textures.get(run.biome), biome = MD.DATA.biomes[run.biome], own = run.deep && run.deep.landing, him = own && run.enemies.find(e => e.id === own.who && e.active), info0 = him && MD.Sprites.info(him.id), tan = W / (2 * H * ZOOM);
    // somebody that tall wants looking up at: the horizon sinks until his hat is in the picture. The last one also puts the light out
    const want = him && !him.dead ? MD.clamp(((info0 && info0.scale || 1) * 1.05 - EYE) * ZOOM / Math.max(0.8, Math.hypot(him.x - h.x, him.y - h.y)) - 0.36, 0, 0.3) : 0; tilt += (want - tilt) * 0.08; dark += ((him && run.deep.phase >= 3 ? 1 : 0) - dark) * 0.05; const mid = H * (0.5 + tilt);
    cam = { x: h.x, y: h.y, ang: run.turned && him ? Math.atan2(him.y - h.y, him.x - h.x) : h.ang }; const c = Math.cos(cam.ang), s = Math.sin(cam.ang);
    const ground = cx.createLinearGradient(0, mid, 0, H); ground.addColorStop(0, '#0e080b'); ground.addColorStop(1, biome.floor); cx.fillStyle = ground; cx.fillRect(0, mid, W, H - mid);
    const roof = cx.createLinearGradient(0, 0, 0, mid); roof.addColorStop(0, biome.ceil); roof.addColorStop(1, '#0e080b'); cx.fillStyle = roof; cx.fillRect(0, 0, W, mid);
    const tex = set.wall[0];
    for (let x = 0; x < W; x++) {
      const k = ((x + 0.5) / W * 2 - 1) * tan, r = cast(m, h.x, h.y, c - s * k, s + c * k), unit = H * ZOOM / r.t, top = mid - (WALL - EYE) * unit;
      depth[x] = r.t; cx.drawImage(tex, Math.floor(r.u * tex.width), 0, 1, tex.height, x, top, 1, WALL * unit);
      cx.globalAlpha = Math.min(0.94, r.t / 7 + (r.side ? 0.18 : 0.04)); cx.fillStyle = '#0e080b'; cx.fillRect(x, top - 1, 1, WALL * unit + 2); cx.globalAlpha = 1;
    }
    if (dark > 0.02) { cx.globalAlpha = dark * 0.6; cx.fillStyle = '#04100f'; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
    if (MD.SnailArt) MD.SnailArt.flat(run, cx, W, H * ZOOM, mid, EYE, c, s, depth);
    const seen = [], still = !MD.Endings || own && own.last || MD.App && MD.App.hurry() > 1.55 || calm();      // plain, as before: at four times the speed, for whoever wants less motion, and by the last door
    for (const e of run.enemies) { if (/^(box|heap)$/.test(e.pose || '') && !e.dead && (!e.active || e.idle > 0) || e.leaves) continue; const is = e.looks || e.id, info = MD.Sprites.info(is), own = MD.Twins && MD.Twins.of(e, run); seen.push({ e, x: e.x, y: e.y, spr: MD.Sprites.get(is, him === e && run.turned && info0.frames.refuse ? 'refuse' : (e.atk > 0.82 || e.move && e.move.t > 0.5) && !run.turned ? 'attack' : clock % 1 > 0.5 ? 'idle1' : 'idle0'), tall: ((info && info.scale) || 0.8) * (e.boss ? 1.05 : e.champion ? 1.2 : 1) * (own ? own.tall : 1), flip: !!own && own.face < 0, end: e.dead && !still ? endOf(e, run) : 0, fade: e.dead && !still ? endOf(e, run) < 1 ? 1 : 0 : e.dead ? Math.max(0, 1 - (run.time - e.deadT) * 1.6) : e.phased && !e.pose ? 0.35 : him === e ? 1 - dark * 0.45 : 1 }); }
    for (const p of m.props || []) { const near = p.state !== 'hidden' && Math.hypot(p.x - h.x, p.y - h.y) < 9, spr = near && (p.look && MD.Props.has(p.look) && MD.Props.get(p.look) || MD.Props.get(p.type)); if (spr) seen.push({ x: p.x, y: p.y, spr, tall: spr.scale || 0.8, fade: 1 }); }
    if (run.raised && h.minions.length && !run.enemies.some(e => e.uid === run.raised.uid)) { const u = run.raised, i = MD.Sprites.info(u.id), spr = MD.Sprites.get(u.id, clock % 1 > 0.5 ? 'idle1' : 'idle0'); if (spr) { const a = Math.min(0.6, Math.max(0, cast(m, h.x + c * 0.9, h.y + s * 0.9, -s, c).t - 0.3)); seen.push({ x: h.x + c * 1.5 - s * a, y: h.y + s * 1.5 + c * a, spr, tall: Math.min(0.78, (i && i.scale || 0.8) * 0.82), fade: 0.8 }); } }      // the dead man at his side (js/trades.js)
    if (MD.Passing && MD.Passing.watch) for (const q of MD.Passing.watch(run, gone, 1.5)) { const spr = MD.Props.get(q.id, q.frame); if (spr) seen.push({ x: q.x, y: q.z, spr, tall: (spr.scale || 0.3) * q.k, fade: q.alpha, flip: q.flip < 0, z: q.y }); }      // what passes by, without its light
    for (const o of seen) { const dx = o.x - h.x, dy = o.y - h.y; o.f = dx * c + dy * s; o.r = dy * c - dx * s; }
    seen.sort((a, b) => b.f - a.f);
    for (const o of seen) {
      if (o.f < 0.35 || o.fade <= 0 || !o.spr) continue; const unit = H * ZOOM / o.f, m = o.e && !o.e.dead && o.e.move, mt = m ? m.t : 0, big = m && (m.shape === 'breath' || m.shape === 'grab') ? 1 + 0.14 * mt : 1, hh = o.tall * unit * (m && m.shape === 'volley' ? 1 - 0.08 * mt : big), ww = o.tall * unit * big * o.spr.w / o.spr.h, x = W / 2 + (o.r - (m && m.shape === 'sweep' ? 0.35 * mt : 0)) * unit, up = m && (m.shape === 'slam' || m.shape === 'call') ? 0.22 * mt * unit : 0; if (x + ww / 2 < 0 || x - ww / 2 > W || depth[MD.clamp(Math.round(x), 0, W - 1)] < o.f - 0.3) continue;
      cx.globalAlpha = o.fade; const top = mid + (EYE - (o.z || 0)) * unit - hh - up; if (o.flip) { cx.save(); cx.translate(x * 2, 0); cx.scale(-1, 1); } if (o.end) MD.Endings.flat(cx, o.spr.color, o.e.family, o.end, x - ww / 2, top, ww, hh, (o.e.uid | 0) % 97); else cx.drawImage(o.spr.color, x - ww / 2, top, ww, hh); if (o.flip) cx.restore();      // whoever stands the other way round ends the other way round
      const held = o.e && !o.end && o.e.wears && MD.Props.has(o.e.wears) && MD.Props.get(o.e.wears); if (held) { const k = (held.scale || 0.35) * unit; cx.drawImage(held.color, x + ww * (o.flip ? -0.36 : 0.36) - k * held.w / held.h / 2, top + hh * 0.55 - k * 0.65, k * held.w / held.h, k); } cx.globalAlpha = 1; if (m) windUp(o.e, ww, hh, x - ww / 2, mid + EYE * unit - hh, unit);
      if (o.e && o.e._angry && !o.e.dead) { cx.fillStyle = '#d8281c'; for (let i = 0; i < 5; i++) { const u = (clock * 0.9 + i * 0.37) % 1, s = Math.max(2, Math.round(unit * 0.05)); cx.globalAlpha = 1 - u; cx.fillRect(Math.round(x + (i - 2) * ww * 0.13), Math.round(mid + EYE * unit - hh * 0.9 - u * unit * 0.3), s, s); } cx.globalAlpha = 1; }
    }
    if (h.lastSwing !== shot) shot = h.lastSwing; const it = MD.Meta.equipped('weapon'), swing = run.time - shot < 0.22, w = MD.Props.weapon(it ? it.type + (MD.Named ? MD.Named.mark(it) : '') : 'spade', MD.Icons.itemTier(it), swing ? 'swing' : 'hold');
    if (w && !run.ended && !run.turned) { const k = H * 0.62 / w.h; cx.drawImage(w.color, W - w.w * k * (swing ? 1.15 : 1), H - w.h * k * (swing ? 1.05 : 0.94), w.w * k, w.h * k); }
    if (struck > 0.03) { struck *= 0.9; cx.fillStyle = edge; for (let i = 0; i < 4; i++) { cx.globalAlpha = struck * 0.32; const b = Math.round(H * 0.035) * (i + 1); cx.fillRect(0, 0, W, b); cx.fillRect(0, H - b, W, b); cx.fillRect(0, b, b, H - b * 2); cx.fillRect(W - b, b, b, H - b * 2); } cx.globalAlpha = 1; }
  }
  /* same contract as MD.Renderer.project, so the HUD can hang plates and numbers on creatures */
  function project(x, y, z) {
    const dx = x - cam.x, dy = y - cam.y, c = Math.cos(cam.ang), s = Math.sin(cam.ang), f = dx * c + dy * s; if (f < 0.1 || !cssW) return { x: 0, y: 0, visible: false };
    const unit = cssH * ZOOM / f, px = cssW / 2 + (dy * c - dx * s) * unit, py = cssH * (0.5 + tilt) + (EYE - z) * unit; return { x: px, y: py, visible: px >= 0 && px <= cssW && py >= -cssH * 0.2 && py <= cssH };
  }
  MD.FlatView = {
    up: false,                // true once this is the view: nobody lies or sits in it
    /* a fresh canvas: one that once refused WebGL may not hand out a 2D context */
    init(old) { cv = document.createElement('canvas'); cv.id = 'world'; cx = cv.getContext('2d'); if (!cx) return false; old.replaceWith(cv); size(); MD.FlatView.up = true; if (MD.Renderer) MD.Renderer.project = project; MD.bus.on('hit', onHit); return true; },
    draw
  };
})(window);
