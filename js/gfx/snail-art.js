/* Marrowdeep, the snail to look at (js/snail.js says where he is): on his way past a crowd that stands aside, on the doorstep, the silver he leaves behind, and a tiny one for the stone and the page of the door.
   His sprite is the one that passes by, pass_snail (js/gfx/passing.js). The trail is made of single pixels, 24 to a tile, flat on the floor and on the wall, drawn by both views. */
(function (root) {
  'use strict';
  const MD = root.MD, Old = MD.Props, N = MD.Snail; if (!Old || !N || !Old.has('pass_snail')) return; const A = MD.SnailArt = {};
  /* on the doorstep he sits still, so his is a picture of one frame */
  let home = null; const was = { has: Old.has, ids: Old.ids, variants: Old.variants, frames: Old.frames, get: Old.get }, HOME = 'snail_home';
  Old.has = id => id === HOME || was.has(id); Old.ids = () => was.ids().concat(HOME); Old.variants = id => (id === HOME ? [id] : was.variants(id)); Old.frames = id => (id === HOME ? 1 : was.frames(id));
  Old.get = function (id, frame, flame) { return id === HOME ? home || (home = Object.assign({}, was.get.call(Old, 'pass_snail', 0), { frames: 1 })) : was.get.call(Old, id, frame, flame); };

  /* ---------- between them and him. The same kind of piece as in js/gfx/passing.js */
  const piece = { id: 'pass_snail', frame: 0, x: 0, z: 0, y: 0, k: 1.15, flip: 1, roll: 0, alpha: 1, lit: 1.35, light: null }, ROW = [piece], NONE = [];
  A.row = function (run) {
    const q = run.snail; if (!q || q.map !== run.map) return NONE; const go = q.on && q.p < q.far; piece.x = q.x + q.dx * q.p; piece.z = q.y + q.dy * q.p; piece.flip = -Math.sin(run.hero.ang) * q.dx + Math.cos(run.hero.ang) * q.dy > 0 ? -1 : 1;      // he looks to the left in his picture
    piece.frame = q.on && !q.still && q.t > 0.9 && q.t < 1.5 ? 2 : go ? Math.floor(q.t * 1.8) & 1 : 0; if (go) { const o = 0.03 * Math.sin(q.p * 13); N.mark(run, piece.x - q.dy * o, piece.z + q.dx * o); } return ROW;      // and nods to them halfway
  };

  /* ---------- the silver. It has no light of its own: bright near the lamp, gone at six tiles, and single pixels of it flash as he walks by */
  const REACH = 6, shine = (q, x, z, d) => { const g = Math.sin(q.w * 3 + (x * 1.3 + z) * 5); return (0.1 + 1.5 / (1 + d * d * 0.8)) * (g > 0.86 ? 2.6 : 0.62 + 0.3 * g); };
  A.trail = function (run, decals, cam, fog, PX) {
    const l = N.trail(run); for (let i = 0; i < l.length; i++) {
      const q = l[i], dx = q.x - cam.x, dz = q.y - cam.z, d = Math.sqrt(dx * dx + dz * dz); if (d > REACH || dx * cam.f[0] + dz * cam.f[2] < -0.1) continue; const k = shine(q, cam.x, cam.z, d) * 0.68, a = 0.8 * Math.min(1, (REACH - d) / 2.5), H = 1 / 48;
      const o = q.h < 0.2 ? 0.062 : 0.012;      // over the kerb, which stands a little proud of the wall
      if (q.nx || q.ny) decals.quad(q.x + q.nx * o, q.h, q.y + q.ny * o, q.ny * H, 0, q.nx * H, 0, H, 0, 0.72 * k, 0.86 * k, 0.92 * k, a, PX, 0, 0); else decals.ground(q.x, 0.01, q.y, H, 0.72 * k, 0.86 * k, 0.92 * k, a, PX, 0, 0);
    }
  };
  /* the plain view: unit is the height of a tile at one tile's distance, mid the horizon, c and s the way he looks, depth how far the wall is in each column */
  A.flat = function (run, cx, W, unit, mid, eye, c, s, depth) {
    const l = N.trail(run), h = run.hero; for (const q of l) {
      const dx = q.x - h.x, dy = q.y - h.y, f = dx * c + dy * s; if (f < 0.4 || f > REACH) continue; const u = unit / f, x = Math.round(W / 2 + (dy * c - dx * s) * u); if (x < 0 || x >= W || depth[x] < f - 0.12) continue;
      const k = Math.min(1, shine(q, h.x, h.y, f)), n = Math.max(1, Math.round(u / 24)); cx.globalAlpha = 0.75 * k * Math.min(1, (REACH - f) / 2); cx.fillStyle = '#cfe2e6'; cx.fillRect(x, Math.round(mid + (eye - q.h) * u), n, q.h ? n : Math.max(1, n >> 1));
    } cx.globalAlpha = 1;
  };

  /* ---------- 16 pixels of him */
  const TINY = ['o..o............', 'b..b...ssss.....', 'b..b..shhhhs....', '.bbb.shhssshs...', '.bbb.shshhshs...', '..bbbshshshhs...', '..bbbshhsshhs...', '..bbbbshhhhsbb..', '...bbbbbbbbbbbb.', '....dddddddddddd'], INK = { o: '#fff2d0', b: '#cfc6a0', s: '#6d3d28', h: '#c07a46', d: '#8f8763' };
  /* set(x, y, colour) for each of his pixels. w, h: how big he is */
  A.tiny = Object.assign(set => TINY.forEach((r, y) => [...r].forEach((ch, x) => { if (INK[ch]) set(x, y, INK[ch]); })), { w: 16, h: TINY.length });
  let url = ''; A.url = () => { if (url) return url; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 24; c.height = 13; A.tiny((x, y, q) => { g.fillStyle = q; g.fillRect(x, y + 1, 1, 1); }); for (let x = 12; x < 24; x++) if (x % 5) { g.fillStyle = x % 4 ? '#8fa6ac' : '#e6f4f6'; g.fillRect(x, 11 + (x > 17 ? 1 : 0), 1, 1); } return url = c.toDataURL(); };
})(typeof window !== 'undefined' ? window : globalThis);
