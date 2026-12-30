/* How the enemies strike, and what it looks like when they do. Pictures only: when a blow falls and what it costs is decided in js/sim.js and js/bosses.js.
   Loads before js/gfx/renderer.js, which lends its tools (bind) and asks: meet(v) somebody new, frame() once a picture, pose(v) how he stands, look(v) how he is lit,
   hit() he was struck, marks() what is drawn right before the eyes. v is the renderer's own record of an enemy.
   Everything lies ready in small pools: a blow makes nothing new. One large effect per BIG seconds, whoever strikes, so that five times the speed can still be read. */
(function (root) {
  'use strict';
  const MD = root.MD = root.MD || {}, A = MD.Attacks = {};
  const { sin, cos, min, max, abs, PI, floor, random, hypot } = Math, TAU = PI * 2;

  /* ================================================================== who strikes how
     bite: jaws close | claw: a blade or a paw across the view | slam: something heavy from above | spit: a gob in flight | spark: a flash from him to you | grasp: fingers from both sides */
  const BY = {
    undead: { phys: 'claw', fire: 'spit', frost: 'grasp', storm: 'spark', venom: 'spit', shadow: 'grasp' },
    beast: { phys: 'bite', fire: 'spit', frost: 'spit', storm: 'spark', venom: 'bite', shadow: 'claw' },
    construct: { phys: 'slam', fire: 'spit', frost: 'slam', storm: 'spark', venom: 'spit', shadow: 'spark' },
    heretic: { phys: 'slam', fire: 'spit', frost: 'spark', storm: 'spark', venom: 'spit', shadow: 'spark' },
    aberration: { phys: 'bite', fire: 'spit', frost: 'grasp', storm: 'spark', venom: 'spit', shadow: 'spark' },
    demon: { phys: 'claw', fire: 'spit', frost: 'grasp', storm: 'spark', venom: 'claw', shadow: 'claw' }
  };
  /* those whose picture asks for something else: a mouth, a knife, a shovel, long fingers */
  const OWN = {
    bite: 'fleshhound saltmine_cart theatre_horse petscorner_terrier petscorner_hamster hymnal luggage_trunk cellars_cask hotel_lift library_catalogue library_grimoire nursery_underbed nursery_horse bottom_coffin bottom_flowers drain_plug drain_umbrella luggage_hatbox weaver preserve clockwork_beetle clockwork_cuckoo',
    claw: 'gravecrow coffincrab fleet_crab blindmole museum_bear museum_moth petscorner_duchess fleet_cat underbutler observatory_moth clockwork_dancer antibody glasshouse_peacock nursery_bear cherub theatre_understudy theatre_tragedian surgeon keeper_tailor taxman waitinglist_ticket orchard_scarefolk hotel_maid gargoyle orchard_ladder',
    slam: 'sexton stoker saltmine_miner saltmine_foreman bakery_baker waitinglist_mason luggage_porter undersides_feet apiary_mellified you_before cellars_abbot fleet_pressganger axeman undersides_bearer hellknight mammoth waitinglist_registrar nursery_jack clockwork_grandfather scarfknight the_knocker snowblind turnipknight glasshouse_marrow secondheart bakery_dough nursery_nanny',
    spit: 'glasshouse_gardener hotel_bather drain_plumber bakery_flour bloattoad',
    spark: 'fleet_harbourmaster observatory_star',
    grasp: 'mourner glasswidow drain_gloves luggage_gloves orchard_familytree undersides_taproot parish_snatcher parish_undertaker luggage_clerk pesthouse_matron parish_scarecrow theatre_impresario hotel_manager siren waitinglist_kin'
  };
  const own = {}; for (const s in OWN) for (const id of OWN[s].split(' ')) own[id] = s;
  A.STYLES = Object.keys(OWN);
  A.styleOf = (id, family, type) => own[id] || (BY[family] || BY.undead)[type] || 'claw';

  /* the edge of the view by kind of damage: colour as it stands on the screen, and which pattern of js/gfx/renderer.js FS_POST (so that the colour is not all there is to go by) */
  A.EDGE = { phys: [0.72, 0.16, 0.09, 0], fire: [0.92, 0.38, 0.07, 1], frost: [0.4, 0.68, 0.9, 2], storm: [0.88, 0.78, 0.24, 3], venom: [0.36, 0.64, 0.12, 4], shadow: [0.45, 0.2, 0.78, 5] };

  /* ================================================================== tools on loan */
  let K = null, SH, cam, fx, near, decals, vis, F, Rt, part, burst, eff, ring, flash, bolt3, count, boost, lin, putLight, HEX;
  let now = 0, H = 256, W = 455, still = false, run = null, rate = 1, bigAt = -9;
  const BIG = 0.2, rnd = (a, b) => a + (b - a) * random(), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), often = n => floor(n) + (random() < n % 1 ? 1 : 0);
  /* the numbers of the drawings in FS_FX that belong to this file */
  const CLAW = 19, TEETH = 20, SPLAT = 21, STAR = 22, HAND = 23, FRAME = 24, ARC = 25;
  A.COIN = 18;
  const DUST = { grav: 6, solid: true, up: 1.4 }, SPARKS = { stretch: 4, boost: 1.8, grav: 2 }, SHARDS = { grav: 6, solid: true, up: 1.4, shape: 4 }, GLOW = { drag: 2, boost: 1.6 }, DRIP = { grav: 5 };
  const tmp = { x: 0, y: 0, z: 0 };
  const colour = v => HEX[v.ty] || HEX.phys;

  /* ---------- small pools: marks right before the eyes, marks on the floor ---------- */
  const seen = []; for (let i = 0; i < 5; i++) seen.push({ kind: 0, t: 9, dur: 1, x: 0, y: 0, cell: 2, gw: 40, gh: 40, flip: 1, r: 1, g: 1, b: 1, seed: 0, add: 0 }); let sNext = 0;
  const floors = []; for (let i = 0; i < 5; i++) floors.push({ t: 9, dur: 1, x: 0, z: 0, s: 1, r: 1, g: 1, b: 1, seed: 0 }); let fNext = 0;
  const grip = { t: 0, r: 1, g: 1, b: 1, k: 0, open: -9, top: 1 };      // fingers round the edge of the view. t: seconds of the fight he still holds on, k: how far they are in
  const hands = (c, ty) => { const k = ty === 'phys' ? 0 : 0.42, q = 1 - k; grip.r = 0.5 * q + c[0] * k; grip.g = 0.27 * q + c[1] * k; grip.b = 0.2 * q + c[2] * k; };      // skin, and a little of what is on it
  function mark(kind, gw, gh, color, dur, large, x, y, add) {
    const m = seen[sNext]; sNext = (sNext + 1) % seen.length; const c = lin(color); m.kind = kind; m.t = 0; m.dur = dur; m.gw = gw; m.gh = gh; m.cell = max(1, Math.round((large ? 3 : 2) * H / 256)); m.x = floor(x); m.y = floor(y); m.r = c[0]; m.g = c[1]; m.b = c[2]; m.flip = 1; m.seed = floor(random() * 60); m.add = add || 0; return m;
  }
  /* where on the screen somebody is, but never so far out that nobody sees it */
  const across = v => { const dx = v.x - cam.x, dz = v.z - cam.z, f = max(0.5, dx * F[0] + dz * F[2]); return W * (0.5 + 0.5 * clamp((dx * Rt[0] + dz * Rt[2]) / (f * cam.tx), -0.42, 0.42)); };
  /* the mouth of him, a little before his picture */
  function mouth(v, up) { const dx = cam.x - v.x, dz = cam.z - v.z, k = 0.24 / (hypot(dx, dz) || 1); tmp.x = v.x + dx * k; tmp.y = v.h * (up || 0.56); tmp.z = v.z + dz * k; return tmp; }
  const large = f => { if (now - bigAt < (f < 0.01 ? 0.4 : BIG)) return false; bigAt = now; return true; };

  /* ================================================================== somebody new */
  A.meet = function (v, e) {
    v.st = A.styleOf(e.looks || e.id, e.family, e.type); v.ty = e.type || 'phys'; v.side = 1; v.act = ''; v.at = 0; v.mt = 0; v.mk = ''; v.shots = 0; v.howl = 0; v.rage = !!e._angry; v.turn = ''; v.tt = 0; v.md = 1;
    if (e.half) { v.turn = turnOf(e.id); v.tt = 1; }
  };
  const turnOf = id => { const d = MD.Bosses && MD.Bosses.of ? MD.Bosses.of(id) : MD.DATA.bosses && MD.DATA.bosses[id]; return d && d.turn || ''; };

  /* ================================================================== how he stands. The answer is always the same object */
  const P = A.POSE = { push: 0, side: 0, sx: 1, sy: 1, roll: 0, y: 0, atk: false };
  A.pose = function (v, mine) {
    P.push = P.side = P.roll = P.y = 0; P.sx = P.sy = 1; P.atk = false; if (v.dead >= 0) return P;
    if (mine) { if (v.lunge > 0) { const k = 1 - v.lunge / v.lungeD; P.push = 0.22 * peak(k, 0.35); P.atk = k < 0.8; P.sx = 1 + 0.05 * peak(k, 0.35); P.sy = 1 + 0.04 * peak(k, 0.35); } else if (v.wind > 0) wind('', v.wind, 1); return P; }      // a keeper has gestures of his own
    if (v.mk) windUp(v, v.mt); else if (v.act && (v.act !== 'volley' || v.lunge <= 0)) moving(v, v.at); else if (v.lunge > 0) strike(v.act === 'volley' ? 'claw' : v.st, 1 - v.lunge / v.lungeD, v.side, v.boss ? 0.72 : 1); else if (v.wind > 0) wind(v.st, v.wind, v.side);
    if (still) { P.roll *= 0.3; P.y *= 0.4; P.side *= 0.3; } return P;
  };
  const peak = (k, at) => (k < at ? ease(k / at) : 1 - ease((k - at) / (1 - at)));
  /* before an ordinary blow: w 0..1 */
  function wind(st, w, side) {
    if (st === 'claw') { P.push = -0.06 * w; P.roll = -0.15 * w * side; P.side = -0.07 * w * side; P.sy = 1 + 0.03 * w; }
    else if (st === 'slam') { P.push = -0.08 * w; P.y = 0.13 * w; P.sy = 1 + 0.09 * w; P.sx = 1 - 0.04 * w; }
    else if (st === 'spit') { P.push = -0.1 * w; P.sx = 1 + 0.1 * w; P.sy = 1 + 0.02 * w; }
    else if (st === 'spark') { P.push = -0.03 * w; P.y = 0.05 * w; P.sy = 1 + 0.04 * w; }
    else if (st === 'grasp') { P.push = 0.1 * w; P.sx = 1 + 0.07 * w; P.sy = 1 + 0.02 * w; }
    else { P.push = -0.14 * w; P.sy = 1 - 0.1 * w; P.sx = 1 + 0.06 * w; }
    P.roll += still ? 0 : sin(now * 38) * 0.012 * w;
  }
  /* the blow itself has fallen at k = 0, as it always did; this is him following it through */
  function strike(st, k, side, big) {
    P.atk = k < 0.8;
    if (st === 'claw') { const q = peak(k, 0.3), s = k < 0.32 ? -0.15 + 0.41 * ease(k / 0.32) : 0.26 * (1 - ease((k - 0.32) / 0.68)); P.push = 0.44 * q * big; P.roll = s * side; P.side = s * 0.7 * side; }
    else if (st === 'slam') { const q = peak(k, 0.18); P.y = k < 0.12 ? 0.13 * (1 - k / 0.12) : 0; P.push = 0.34 * q * big; P.sy = 1 - 0.17 * q; P.sx = 1 + 0.12 * q; }
    else if (st === 'spit') { const q = peak(k, 0.15); P.push = 0.1 * q * big; P.sx = 1 - 0.09 * q; P.sy = 1 + 0.05 * q; }
    else if (st === 'spark') { const q = peak(k, 0.12); P.push = 0.14 * q * big; P.y = 0.05 * (1 - k); P.sx = 1 + 0.06 * q; P.sy = 1 + 0.06 * q; }
    else if (st === 'grasp') { const q = k < 0.3 ? ease(k / 0.3) : k < 0.6 ? 1 : 1 - ease((k - 0.6) / 0.4); P.push = 0.58 * q * big; P.sx = 1 + 0.07 * q; P.roll = still ? 0 : sin(k * 14) * 0.05 * q; }
    else { const q = peak(k, 0.2); P.push = 0.6 * q * big; P.sy = 1 + 0.1 * q; P.sx = 1 - 0.03 * q; P.roll = 0.05 * q * side; }
  }
  /* before a heavy one: t 0..1 of its 1.6 seconds. Each has a stance of its own, so that it is known before the name of it is read */
  function windUp(v, t) {
    const q = ease(t * 1.25), shiver = still ? 0 : sin(now * 42) * 0.016 * max(0, t - 0.45) * 1.8; P.atk = t > 0.55;
    if (v.mk === 'slam') { P.y = 0.22 * q; P.sy = 1 + 0.1 * q; P.sx = 1 - 0.05 * q; P.push = -0.12 * q; }
    else if (v.mk === 'sweep') { P.side = -0.42 * q * v.md; P.roll = 0.24 * q * v.md; P.push = -0.08 * q; }
    else if (v.mk === 'volley') { P.push = -0.28 * q; P.sy = 1 - 0.06 * q; }
    else if (v.mk === 'breath') { P.push = -0.18 * q; P.sx = 1 + 0.15 * q; P.sy = 1 + 0.08 * q; P.atk = t > 0.8; }
    else if (v.mk === 'grab') { P.push = 0.16 * q; P.sx = 1 + 0.17 * q; P.sy = 1 - 0.05 * q; P.atk = t > 0.25; }
    else { P.y = 0.1 * q; P.sy = 1 + 0.07 * q; P.roll = still ? 0 : sin(t * 13) * 0.09 * q; P.atk = t > 0.25; }
    P.roll += shiver;
  }
  function moving(v, s) {
    if (v.act === 'slam') { const q = s < 0.1 ? s / 0.1 : 1 - ease((s - 0.35) / 0.5); P.y = 0.22 * max(0, 1 - s / 0.1); P.sy = 1 - 0.2 * q; P.sx = 1 + 0.14 * q; P.push = 0.36 * q; P.atk = s < 0.6; }
    else if (v.act === 'sweep') { const a = -0.42 + 0.92 * ease(s / 0.2), q = 1 - ease((s - 0.3) / 0.45); P.side = a * v.md * q; P.roll = (0.24 - 0.5 * ease(s / 0.2)) * v.md * q; P.push = 0.3 * q; P.atk = s < 0.5; }
    else if (v.act === 'breath') { const q = 1 - ease((s - 2) / 0.4); P.push = 0.16 * q; P.sx = 1 - 0.05 * q; P.sy = 1 + 0.05 * q; P.roll = still ? 0 : sin(s * 31) * 0.012 * q; P.atk = s < 2.1; }
    else if (v.act === 'grab') { const q = s < 0.12 ? ease(s / 0.12) : 1 - ease((s - 0.8) / 0.4); P.push = 0.62 * q; P.sx = 1 + 0.17 - 0.25 * q; P.sy = 1 + 0.05 * q; P.atk = s < 0.9; }
    else if (v.act === 'broken') { const q = max(0, 1 - s / 0.8); P.roll = still ? 0 : sin(s * 19) * 0.17 * q; P.push = -0.2 * q; P.sy = 1 - 0.08 * q; }
    else if (v.act === 'call') { P.y = 0.1 * max(0, 1 - s / 0.3); P.atk = s < 0.3; }
  }

  /* ================================================================== how he is lit. S: the settings of the next picture of him */
  A.look = function (v, S) {
    if (v.dead >= 0) return;
    if (v.mk) { const t = v.mt, c = lin(colour(v)); S.glow += 2.2 * t; const q = (0.1 + 0.16 * t) * (still ? 0.8 : 0.7 + 0.3 * sin(now * (8 + 14 * t))); if (q > S.flash) { S.flash = q; S.fr = c[0] * 1.6; S.fg = c[1] * 1.6; S.fb = c[2] * 1.6; } }
    else if (v.rage && S.flash < 0.2) { S.flash = 0.2 + (still ? 0 : 0.08 * sin(now * 9)); S.fr = 1.7; S.fg = 0.12; S.fb = 0.06; }
    if (!v.turn) return; const k = v.tt;
    if (v.turn === 'pale') { if (S.tint < 0.3) { S.tint = 0.56 * k; S.tr = 0.5; S.tg = 0.6; S.tb = 0.72; } S.aura *= 1 - 0.6 * k; }
    else if (v.turn === 'crack') { const c = v.ty === 'phys' ? lin('#ff9a3c') : lin(colour(v)), q = k * (still ? 1.6 : 1.5 + 0.4 * sin(now * 3.1)); S.crack = k; S.cr = c[0] * q; S.cg = c[1] * q; S.cb = c[2] * q; }
    else if (v.turn === 'flame') { S.glow *= 1 + 0.9 * k; S.base += 0.35 * k; }
    else if (v.turn === 'blood') { if (S.tint < 0.2) { S.tint = 0.2 * k; S.tr = 0.75; S.tg = 0.05; S.tb = 0.05; } }
    else if (v.turn === 'smoke') S.base *= 1 - 0.3 * k;
  };

  /* ================================================================== once a picture, before anything is drawn */
  A.frame = function (r, dt, t, w, h, reduced, pace) {
    run = r; now = t; W = w; H = h; still = reduced; rate = r.ended ? max(1, pace) : pace;      // the clock of a descent that is over stands still: what has begun ends all the same, and nothing new is announced
    for (const m of floors) if (m.t < m.dur) { m.t += dt; const f = 1 - m.t / m.dur; if (f > 0) decals.quad(m.x, 0.016, m.z, m.s, 0, 0, 0, 0, m.s, m.r, m.g, m.b, min(1, f * 1.6), STAR, m.seed + min(0.99, m.t * 5), 0.15); }
    for (const v of vis.values()) {
      if (v.dead >= 0) { v.act = v.mk = ''; continue; }
      const e = v.e; if (v.act) { v.at += dt * max(0.2, rate); if (v.at > (v.act === 'breath' ? 2.4 : v.act === 'broken' ? 0.8 : 1.2)) v.act = ''; }
      if (e.move && !r.ended) { if (v.mk !== e.move.shape) { v.mk = e.move.shape; v.mt = 0; v.act = ''; v.shots = 0; v.howl = 0; v.md = random() < 0.5 ? -1 : 1; } v.mt = max(v.mt, min(1, v.mt + (e.move.t - v.mt) * min(1, dt * 30))); announce(v, dt); }
      else { v.mk = ''; if (v.act) going(v, dt); else if ((v.st === 'spit' || v.st === 'spark') && v.wind > 0 && !e.phased && !r.ended) missile(v, e, dt); }
      if (e._angry) v.rage = true; if (e.half && !v.turn) { v.turn = turnOf(v.id); v.tt = 1; }      // it happened while nobody was looking
      if (v.rage) steam(v, dt); if (v.turn) { v.tt = min(1, v.tt + dt * 1.6); turned(v, dt); }
    }
    grip.t -= dt * max(0.2, rate); if (grip.t > 0) grip.k += (1 - grip.k) * min(1, dt * 22); else if (grip.open < now - 0.05) grip.k = max(0, grip.k - dt * 5);
  };

  /* what he sends is under way during the last fifth of his wind-up and arrives with the blow, at any speed */
  function gob(x, y, z, s, ty, c) {
    if (ty === 'frost') { fx.bill(x, y, z, s * 0.8, s * 1.7, now * 7, 0.55 + c[0], 0.6 + c[1], 0.7 + c[2], 1, SH.shard, 0, 0.2); fx.bill(x, y, z, s * 2.2, s * 2.2, 0, c[0] * 0.5, c[1] * 0.5, c[2] * 0.5, 0.6, SH.soft, 0, 1); return; }
    const a = floor(now * 24) & 1 ? 0.85 : 1.1, k = ty === 'venom' ? 0.75 : 1.25, q = s / 2.4;      // three slabs and a bright middle: a round thing made of squares
    fx.bill(x, y, z, q * 2.6 * a, q * 1.3, 0, c[0] * k, c[1] * k, c[2] * k, 1, SH.px, 0, 0.25); fx.bill(x, y, z, q * 1.3, q * 2.6 * a, 0, c[0] * k, c[1] * k, c[2] * k, 1, SH.px, 0, 0.25); fx.bill(x, y, z, q * 2, q * 2, 0, c[0] * k, c[1] * k, c[2] * k, 1, SH.px, 0, 0.25);
    fx.bill(x, y + q * 0.5, z, q, q, 0, c[0] + 0.7, c[1] + 0.7, c[2] + 0.5, 1, SH.px, 0, 0.3); if (ty !== 'venom') fx.bill(x, y, z, s * 2.4, s * 2.4, 0, c[0] * 0.6, c[1] * 0.6, c[2] * 0.6, 0.7, SH.soft, 0, 1);
  }
  function missile(v, e, dt) {
    if (e.status && e.status.stun && e.status.stun.t > 0) return; const a = clamp(e.atk || 0, 0, 1), c = lin(colour(v)), m = mouth(v), x = m.x, y = m.y, z = m.z, s = v.boss ? 0.075 : 0.05;
    if (v.st === 'spark') { if (random() < dt * 40 * v.wind) { const q = rnd(0, TAU), d = rnd(0.12, 0.3), p = part(x + Rt[0] * cos(q) * d, y + sin(q) * d, z + Rt[2] * cos(q) * d, colour(v), 0.16, 0.014); p.vx = -Rt[0] * cos(q) * d * 5; p.vz = -Rt[2] * cos(q) * d * 5; p.vy = -sin(q) * d * 5; boost(p, 1.8); } const f = v.wind * (floor(now * 26) & 1 ? 0.6 : 1); fx.bill(x, y, z, 0.03 + 0.05 * f, 0.03 + 0.05 * f, 0, c[0] + 0.5, c[1] + 0.5, c[2] + 0.5, 0.9, SH.star, 0, 1); return; }
    if (a < 0.8) { gob(x, y, z, s * ease((a - 0.62) / 0.18), v.ty, c); return; }
    const k = (a - 0.8) / 0.2, tx = cam.x + cam.f[0] * 0.4, ty = cam.y - 0.12, tz = cam.z + cam.f[2] * 0.4, up = v.ty === 'venom' ? 0.22 : 0.06, X = x + (tx - x) * k, Y = y + (ty - y) * k + sin(k * PI) * up, Z = z + (tz - z) * k; gob(X, Y, Z, s * (1 - k * 0.35), v.ty, c);
    for (let i = often(dt * 40); i > 0; i--) { const p = part(X + rnd(-0.03, 0.03), Y + rnd(-0.03, 0.03), Z + rnd(-0.03, 0.03), colour(v), rnd(0.15, 0.35), rnd(0.008, 0.018)); p.s1 = 0; p.grav = v.ty === 'venom' ? 3 : -0.6; }
  }

  function steam(v, dt) {
    for (let i = often(dt * (v.boss ? 15 : 10) * K.fine()); i > 0; i--) { const s = random() < 0.5 ? -1 : 1, p = part(v.x + Rt[0] * s * v.w * rnd(0.08, 0.26) - F[0] * 0.08, v.h * rnd(0.72, 0.92), v.z + Rt[2] * s * v.w * rnd(0.08, 0.26) - F[2] * 0.08, i & 1 ? '#ff5a3c' : '#d8281c', rnd(0.45, 0.8), 0.03); p.shape = SH.smoke; p.add = 0.35; p.a = 0.75; p.s1 = v.boss ? 0.16 : 0.11; p.vy = rnd(0.45, 0.8); p.vx = Rt[0] * s * rnd(0.15, 0.4); p.vz = Rt[2] * s * rnd(0.15, 0.4); p.drag = 1; }
  }

  /* ================================================================== the heavy moves of the bosses */
  /* a point on the floor between the two of them, near enough to be seen over the hands */
  function between(v, far) { const dx = v.x - cam.x, dz = v.z - cam.z, d = hypot(dx, dz) || 1, q = clamp(d - far, 1.02, 1.6) / d; tmp.x = cam.x + dx * q; tmp.z = cam.z + dz * q; return tmp; }
  const flat = (x, z, w, d, c, a, shape, q, m) => decals.quad(x, 0.02, z, Rt[0] * w * (m || 1), 0, Rt[2] * w * (m || 1), F[0] * d, 0, F[2] * d, c[0] * 1.5, c[1] * 1.5, c[2] * 1.5, a, shape, min(0.99, q), 0.6);
  function announce(v, dt) {
    const t = v.mt, s = v.mk, c = lin(colour(v)), hex = colour(v), m = mouth(v, 0.6), x = m.x, y = m.y, z = m.z, a = 0.45 + 0.55 * t; putLight(x - F[0] * 0.4, 0.5, z - F[2] * 0.4, 3.4, c[0] * t, c[1] * t, c[2] * t, -1, 0, 0);
    if (s === 'slam') { const q = between(v, 0.75); flat(q.x, q.z, 0.44, 0.44, c, a, FRAME, t); if (random() < dt * 14 * t) { const p = part(q.x + rnd(-0.4, 0.4), 0.02, q.z + rnd(-0.4, 0.4), '#a8988c', 0.5, 0.013); p.vy = rnd(0.3, 0.9); p.add = 0; } }
    else if (s === 'sweep') { flat(cam.x + F[0] * 0.8, cam.z + F[2] * 0.8, 1.6, 0.8, c, a, ARC, t, -v.md); }
    else if (s === 'volley') { for (let i = 0; i < 3; i++) if (t > 0.12 + i * 0.24) lance(v, i, t, 0, c); }
    else if (s === 'breath') {
      const dx = v.x - cam.x, dz = v.z - cam.z, d = hypot(dx, dz) || 1; for (let i = 0; i < 4; i++) { const u = max(0.98, d - 0.45 - i * 0.42) / d; if (u * d < 1 && i > 1) break; flat(cam.x + dx * u, cam.z + dz * u, 0.17 + i * 0.05, 0.17, c, a, FRAME, clamp(t * 4 - i, 0.05, 0.99)); }
      for (let i = often(dt * 46 * K.fine()); i > 0; i--) { const q = rnd(0, TAU), r = rnd(0.45, 0.85), o = 0.4, p = part(x + Rt[0] * cos(q) * r - F[0] * o * random(), max(0.04, y + sin(q) * r), z + Rt[2] * cos(q) * r - F[2] * o * random(), hex, 0.34, rnd(0.01, 0.022)); p.vx = (x - p.x) * 2.9; p.vy = (y - p.y) * 2.9; p.vz = (z - p.z) * 2.9; boost(p, 1.5); } const g = 0.05 + 0.13 * t; fx.bill(x, y, z, g * 2, g * 2, 0, c[0], c[1], c[2], 0.8 * t, SH.soft, 0, 1); gob(x, y, z, g, v.ty, c);
    }
    else if (s === 'grab') { hands(c, v.ty); grip.open = now; grip.top = 1; grip.k = 0.12 + 0.42 * ease(t); }
    else { const k = floor(t * 5); if (k > v.howl) { v.howl = k; const e = eff('howl', 0.7, hex); e.x = x; e.y = v.h * 0.72; e.z = z; e.x1 = x; e.y1 = v.h * 0.72 + 0.7; e.z1 = z; e.s0 = 0.05; e.s1 = 0.4; e.p = 0.16; } for (let i = -1; i < 2; i += 2) { const q = between(v, 0.6); flat(q.x + Rt[0] * i * 0.5, q.z + Rt[2] * i * 0.5, 0.26, 0.2, c, a, FRAME, t); } }
  }
  /* three of them hang round his head one after another, and each comes with its own blow */
  function lance(v, i, t, go, c) {
    const a = (i - 1) * 0.95, r = v.w * 0.36 + 0.14, bob = still ? 0 : sin(now * 5 + i * 2) * 0.02, x = v.x + Rt[0] * sin(a) * r - F[0] * 0.2, y = min(v.h * 0.6, 1.02) + cos(a) * 0.3 + bob, z = v.z + Rt[2] * sin(a) * r - F[2] * 0.2; let X = x, Y = y, Z = z;
    if (go > 0) { const k = go * go; X += (cam.x + cam.f[0] * 0.45 + cam.r[0] * (i - 1) * 0.12 - x) * k; Y += (cam.y - 0.08 - y) * k; Z += (cam.z + cam.f[2] * 0.45 + cam.r[2] * (i - 1) * 0.12 - z) * k; }
    const s = 0.05 + 0.02 * min(1, max(0, t - 0.12 - i * 0.24) * 6); fx.bill(X, Y, Z, s * 2.4, s * 2.4, 0, c[0] * 0.7, c[1] * 0.7, c[2] * 0.7, 0.6, SH.soft, 0, 1); fx.bill(X, Y, Z, s * 0.62, s * 1.9, go > 0 ? now * 20 : -a * 0.5, 0.5 + c[0] * 1.3, 0.5 + c[1] * 1.3, 0.5 + c[2] * 1.3, 1, SH.shard, 0, 0.2);
  }
  const GAP = 0.25, FLIGHT = 0.16;
  function going(v, dt) {
    const s = v.at, c = lin(colour(v));
    if (v.act === 'volley') { for (let i = 1; i < 3; i++) { const g = (s - (i * GAP - FLIGHT)) / FLIGHT; if (g < 1) lance(v, i, 1, clamp(g, 0, 1), c); } return; }
    if (v.act !== 'breath' || s > 2) return;
    const m = mouth(v, 0.6), x = m.x, y = m.y, z = m.z, hex = colour(v), tx = cam.x + F[0] * 0.3, ty = cam.y - 0.12, tz = cam.z + F[2] * 0.3, d = hypot(tx - x, tz - z) || 1, q = 3.4 / d; putLight((x + tx) / 2, 0.7, (z + tz) / 2, 4, c[0] * 2.4, c[1] * 2.4, c[2] * 2.4, -1, 0, 0);
    for (let i = often(dt * 170 * K.fine()); i > 0; i--) {
      const k = random(), f = v.ty, p = part(x, y + rnd(-0.03, 0.03), z, k < 0.25 ? '#fff0c8' : hex, d / 3.4 * rnd(0.85, 1.15), rnd(0.02, 0.04)), o = rnd(-0.75, 0.75); p.vx = (tx - x) * q + Rt[0] * o; p.vz = (tz - z) * q + Rt[2] * o; p.vy = (ty - y) * q + rnd(-0.6, 0.42); p.s1 = rnd(0.09, 0.17);
      if (f === 'frost') { p.shape = SH.shard; p.vr = 9; p.add = 0.4; p.s1 = 0.09; } else if (f === 'venom') { p.shape = k < 0.5 ? SH.smoke : SH.bubble; p.add = 0.3; p.a = 0.75; } else if (f === 'shadow' || f === 'phys') { p.shape = SH.smoke; p.add = f === 'phys' ? 0 : 0.4; p.a = 0.8; } else boost(p, 1.35);
    }
    if (v.ty === 'storm' && random() < dt * 16) { const b = bolt3(x, y, z, tx + Rt[0] * rnd(-0.4, 0.4), ty + rnd(-0.3, 0.2), tz + Rt[2] * rnd(-0.4, 0.4), hex, 0.14, 0.024); b.seed = random() * 99; }
  }
  function onMove(d) {
    const v = vis.get(d.uid); if (!v || v.dead >= 0) return; const hex = HEX[d.type] || colour(v);
    if (d.phase === 'wind') { v.lunge = 0; const m = mouth(v, 0.9); flash(m.x, m.y, m.z, hex, 2, 3, 0.4); ring(v.x, 0.03, v.z, 0.2, 1.3, 0.5, hex, 0.12); return; }
    if (d.phase === 'broken') { v.act = 'broken'; v.at = 0; v.mk = ''; grip.t = 0; const m = mouth(v, 0.7); burst(m.x, m.y, m.z, '#d8d0cc', 16, 2.2, 0.026, 0.9, SHARDS); burst(m.x, m.y, m.z, hex, 12, 1.6, 0.018, 0.5, GLOW); const s = eff('star', 0.3, '#fff0d8'); s.x = m.x; s.y = m.y; s.z = m.z; s.s0 = 0.34; return; }
    v.act = d.shape; v.at = 0; v.mk = ''; v.lunge = 0; bigAt = now;
    if (d.shape === 'slam') { const q = between(v, 0.75), f = floors[fNext], c = lin(d.type === 'phys' ? '#ffd8a0' : hex); fNext = (fNext + 1) % floors.length; f.t = 0; f.dur = 1.7; f.x = q.x; f.z = q.z; f.s = 0.72; f.r = c[0]; f.g = c[1]; f.b = c[2]; f.seed = floor(random() * 60); burst(q.x, 0.05, q.z, '#9a8a7c', 20, 2.2, 0.038, 0.9, DUST); burst(q.x, 0.05, q.z, hex, 14, 2.6, 0.02, 0.5, GLOW); ring(q.x, 0.03, q.z, 0.2, 1.7, 0.4, d.type === 'phys' ? '#a87a50' : hex, 0.1); flash(q.x, 0.4, q.z, hex, 2.2, 3.2, 0.3); K.shake(0.85); }
    else if (d.shape === 'sweep') { const e = eff('slash', 0.34, d.type === 'phys' ? '#ffe2b8' : hex), n = count(16); e.x = cam.x + F[0] * 0.95; e.y = cam.y - 0.2; e.z = cam.z + F[2] * 0.95; e.s0 = 0.95; e.s1 = 0.42 * v.md; e.rot = v.md > 0 ? 0 : PI; K.shake(0.55); K.lean(v.md); for (let i = 0; i < n; i++) { const a = (i / n - 0.5) * 2.4, p = part(cam.x + (F[0] * cos(a) + Rt[0] * sin(a)) * 1.3, 0.04, cam.z + (F[2] * cos(a) + Rt[2] * sin(a)) * 1.3, i & 1 ? hex : '#9a8a7c', rnd(0.4, 0.8), 0.022); p.vy = rnd(0.5, 1.4); p.grav = 4; p.vx = Rt[0] * v.md * 1.6; p.vz = Rt[2] * v.md * 1.6; p.delay = (v.md > 0 ? i : n - i) / n * 0.12; } const l = run && run.hero.minions || []; for (let i = 0; i < l.length && i < 4; i++) burst(l[i].x, 0.5, l[i].y, '#8ff0d4', 5, 1.6, 0.018, 0.5, GLOW); }
    else if (d.shape === 'breath') { const m = mouth(v, 0.6); flash(m.x, m.y, m.z, hex, 3, 4, 0.5); K.shake(0.3); }
    else if (d.shape === 'grab') { grip.t = 0.24; K.shake(0.4); }
    else if (d.shape === 'call') { ring(v.x, 0.03, v.z, 0.2, 1.4, 0.6, hex, 0.1); const m = mouth(v, 0.7); flash(m.x, m.y, m.z, hex, 2.4, 4, 0.5); }
  }
  /* somebody was fetched: he steps out of a puff of smoke */
  function onCome(d) { if (!d.summoned || !run) return; for (const e of run.enemies) if (d.uids && d.uids.indexOf(e.uid) >= 0) { puffs(e.x, e.y, '#6a5a60', 7); ring(e.x, 0.03, e.y, 0.1, 0.7, 0.4, '#8a7460', 0.1); } }
  function puffs(x, z, color, n) { n = count(n); for (let i = 0; i < n; i++) { const p = part(x + rnd(-0.22, 0.22), rnd(0.1, 0.9), z + rnd(-0.2, 0.2), color, rnd(0.5, 1), 0.09); p.shape = SH.smoke; p.add = 0; p.a = 0.6; p.lit = true; p.s1 = 0.26; p.vy = rnd(0.1, 0.5); } }

  /* ================================================================== half life: one change for good */
  function onHalf(d) {
    const v = vis.get(d.uid); if (!v || v.dead >= 0) return; v.turn = d.turn || turnOf(v.id); v.tt = 0; const m = mouth(v, 0.55), x = m.x, y = m.y, z = m.z, t = v.turn; K.shake(0.45);
    const c = t === 'flame' ? '#ffb050' : t === 'pale' ? '#dfeaf4' : t === 'blood' ? '#c8202c' : t === 'smoke' ? '#7a6a78' : t === 'swarm' ? '#d8b050' : v.ty === 'phys' ? '#ff9a3c' : colour(v); ring(v.x, 0.03, v.z, 0.2, 1.7, 0.7, c, 0.1); flash(x, y, z, c, 3, 4.5, 0.6);
    if (t === 'crack') burst(x, y, z, '#b0a090', 20, 2, 0.032, 1.1, SHARDS); else if (t === 'blood') burst(x, y, z, '#b8202a', 26, 1.8, 0.03, 0.9, DRIP); else if (t === 'smoke') puffs(v.x, v.z, '#4a3e48', 14); else burst(x, y, z, c, 24, 1.7, 0.026, 0.9, GLOW);
  }
  function turned(v, dt) {
    const k = v.tt, t = v.turn, fine = K.fine();
    if (t === 'flame') {
      const c = v.ty === 'phys' || v.ty === 'fire' ? lin('#ff8a2c') : lin(colour(v)); for (let i = -1; i < 2; i += 2) { const f = 0.15 * v.h * k * (still ? 1 : 0.92 + 0.12 * sin(now * 11 + i)); fx.quad(v.x + Rt[0] * i * v.w * 0.3 - F[0] * 0.07, v.h * 0.6 + f, v.z + Rt[2] * i * v.w * 0.3 - F[2] * 0.07, Rt[0] * 0.24 * k, 0, Rt[2] * 0.24 * k, 0, f, 0, c[0] * 1.2, c[1] * 1.2, c[2] * 1.2, 0.95 * (v.room || 1), SH.flame, (v.seed + i * 0.31 + 1) % 1, 0.4); } putLight(v.x - F[0] * 0.3, v.h * 0.8, v.z - F[2] * 0.3, 3.6, c[0] * 1.7 * k, c[1] * 1.7 * k, c[2] * 1.7 * k, -1, 0, 0);
      for (let i = often(dt * 12 * fine); i > 0; i--) { const p = part(v.x + Rt[0] * rnd(-0.4, 0.4) * v.w, v.h * rnd(0.5, 0.9), v.z + Rt[2] * rnd(-0.4, 0.4) * v.w, v.ty === 'phys' || v.ty === 'fire' ? '#ffb050' : colour(v), rnd(0.5, 1), 0.02); p.vy = rnd(0.5, 1.1); p.wob = 0.3; p.s1 = 0; boost(p, 1.5); }
    }
    else if (t === 'pale') { if (random() < dt * 7 * fine) { const p = part(v.x + Rt[0] * rnd(-0.35, 0.35) * v.w - F[0] * 0.1, v.h * rnd(0.2, 0.8), v.z + Rt[2] * rnd(-0.35, 0.35) * v.w - F[2] * 0.1, '#e4ecf2', 1.1, 0.012); p.vy = -0.28; p.wob = 0.15; p.add = 0.4; } }
    else if (t === 'crack') { const c = v.ty === 'phys' ? '#ff9a3c' : colour(v); if (random() < dt * 7 * fine) { const p = part(v.x + Rt[0] * rnd(-0.3, 0.3) * v.w - F[0] * 0.1, v.h * rnd(0.2, 0.75), v.z + Rt[2] * rnd(-0.3, 0.3) * v.w - F[2] * 0.1, c, 0.7, 0.014); p.vy = rnd(0.1, 0.5); boost(p, 1.6); p.s1 = 0; } }
    else if (t === 'smoke') { for (let i = often(dt * 26 * fine); i > 0; i--) { const s = rnd(-0.5, 0.5), o = random() < 0.4 ? 0.14 : -0.1, p = part(v.x + Rt[0] * s * v.w - F[0] * o, o > 0 ? v.h * rnd(0.02, 0.3) : v.h * rnd(0.4, 0.95), v.z + Rt[2] * s * v.w - F[2] * o, random() < 0.5 ? '#8a7a90' : '#5a4a5e', rnd(0.9, 1.5), 0.08); p.shape = SH.smoke; p.add = 0; p.a = 0.8 * k; p.s1 = 0.27; p.vy = rnd(0.2, 0.5); p.vx = Rt[0] * s * 0.5; p.vz = Rt[2] * s * 0.5; } }
    else if (t === 'swarm') { const n = floor(26 * k * min(1, fine)); for (let i = 0; i < n; i++) { const g = i * 2.399 + v.seed, a = now * (1.6 + (i * 37 % 11) * 0.16) * (i & 1 ? 1 : -1) + g, r = v.w * (0.3 + (i * 17 % 7) * 0.06), y = v.h * (0.16 + (i * 29 % 23) / 23 * 0.8) + sin(now * 6 + g) * 0.04, s = 0.014 + (i % 3) * 0.005, o = 0.16 + sin(a) * 0.3, X = v.x + Rt[0] * cos(a) * r - F[0] * o, Z = v.z + Rt[2] * cos(a) * r - F[2] * o; fx.bill(X, y, Z, s * 1.3, s, 0, 0.012, 0.008, 0.01, 1, SH.px, 0, 0); if (still || floor(now * 22 + i) & 1) fx.bill(X, y + s * 1.6, Z, s * 1.5, s * 0.6, 0, 0.62, 0.66, 0.7, 1, SH.px, 0, 0); } }
    else if (t === 'blood') { const s = 0.18 + 0.44 * k; decals.quad(v.x - F[0] * 0.16, 0.014, v.z - F[2] * 0.16, Rt[0] * s * 1.3, 0, Rt[2] * s * 1.3, F[0] * s * 0.8, 0, F[2] * s * 0.8, 0.16, 0.008, 0.01, 1, SPLAT, floor(v.seed * 4) + 0.5, 0); for (let i = often(dt * 11 * fine); i > 0; i--) { const p = part(v.x + Rt[0] * rnd(-0.28, 0.28) * v.w - F[0] * 0.1, v.h * rnd(0.25, 0.65), v.z + Rt[2] * rnd(-0.28, 0.28) * v.w - F[2] * 0.1, '#c02430', 0.8, 0.018); p.grav = 4.5; p.add = 0; p.lit = true; p.bounce = true; } }
  }

  /* ================================================================== he was struck. f: the share of his life it cost */
  A.hit = function (d, f) {
    const v = d.from != null && vis.get(d.from); if (!v || v.dead >= 0 || d.src !== 'enemy' || run && v.e.lastAtk !== run.time) return; v.side = -v.side; const c = HEX[d.type] || HEX.phys;
    if (d.move) { heavy(v, d, f, c); return; }
    if (v.st === 'spark' && !d.dodged) { const m = mouth(v), b = d.type === 'fire' ? eff('beam', 0.18, c) : bolt3(m.x, m.y, m.z, 0, 0, 0, c, 0.2, 0.026); b.x = m.x; b.y = m.y; b.z = m.z; b.x1 = cam.x + cam.f[0] * 0.42; b.y1 = cam.y - 0.16; b.z1 = cam.z + cam.f[2] * 0.42; if (d.type === 'fire') b.s0 = 0.05; }
    if (d.dodged || d.blocked) return; if (!large(f)) return; const x = across(v), y = H * 0.5, big = f > 0.12;
    if (v.st === 'claw') mark(CLAW, 40, 40, d.type === 'phys' ? '#e8482c' : c, 0.26, big, x, y).flip = v.side;
    else if (v.st === 'bite') mark(TEETH, 56, 44, d.type === 'phys' ? '#d84a34' : c, 0.27, big, x, y);
    else if (v.st === 'slam') { mark(STAR, 44, 44, d.type === 'phys' ? '#ffe2b0' : c, 0.22, big, x, y, 0.4); floorDust(v, c); }
    else if (v.st === 'spit') { mark(SPLAT, 36, 36, c, 0.34, big, x, y); near1(c, d.type); }
    else if (v.st === 'spark') mark(STAR, 44, 44, c, 0.2, big, x, y, 1);
    else { if (grip.t <= 0) { hands(lin(c), d.type); grip.t = 0.16 * max(1, rate); grip.top = big ? 0.72 : 0.5; } }
  };
  function floorDust(v, c) { const q = between(v, 0.55); burst(q.x, 0.04, q.z, '#9a8a7c', 6, 1.3, 0.024, 0.5, DUST); if (c !== HEX.phys) burst(q.x, 0.05, q.z, c, 4, 1.4, 0.016, 0.4, GLOW); }
  function near1(c, type) { const x = cam.x + cam.f[0] * 0.6, y = cam.y - 0.05, z = cam.z + cam.f[2] * 0.6; burst(x, y, z, c, 7, 0.9, 0.011, 0.45, type === 'fire' ? GLOW : DRIP); }
  function heavy(v, d, f, c) {
    if (d.dodged) { if (d.move === 'grab') grip.t = 0.05; return; }
    if (d.move === 'grab') { if (!d.blocked) grip.t = 0.8; grip.top = 1; return; }
    if (d.move === 'breath') { const n = count(5); for (let i = 0; i < n; i++) { const p = part(cam.x + cam.f[0] * 0.6 + cam.r[0] * rnd(-0.5, 0.5), cam.y + rnd(-0.35, 0.25), cam.z + cam.f[2] * 0.6 + cam.r[2] * rnd(-0.5, 0.5), c, rnd(0.3, 0.6), rnd(0.008, 0.016)); p.vy = rnd(0.2, 0.6); p.s1 = 0; boost(p, 1.4); } return; }
    if (d.blocked) return; const x = across(v), y = H * 0.5;
    if (d.move === 'volley') { mark(SPLAT, 36, 36, d.type === 'phys' ? '#d8402c' : c, 0.3, false, x + (v.side > 0 ? 1 : -1) * H * rnd(0.1, 0.2), y + H * rnd(-0.12, 0.12)); }
    else if (d.move === 'sweep') { const m = mark(CLAW, 40, 40, d.type === 'phys' ? '#e8482c' : c, 0.3, true, x, y); m.flip = v.md; }
    else mark(STAR, 44, 44, d.type === 'phys' ? '#ff9a5c' : c, 0.32, true, x, y, 0.2);
  }
  /* right before the eyes, under his hands. True when there is anything to draw */
  A.marks = function (dt) {
    let any = false;
    for (let i = 0; i < seen.length; i++) { const m = seen[(sNext + i) % seen.length]; if (m.t >= m.dur) continue; const k = m.t / m.dur; near.quad(m.x, m.y, 0.4, m.gw * m.cell / 2 * m.flip, 0, 0, 0, m.gh * m.cell / 2, 0, m.r, m.g, m.b, k < 0.5 ? 1 : (1 - k) * 2, m.kind, m.seed + 0.02 + min(0.97, still ? 0.6 : k), m.add); m.t += dt; any = true; }
    if (grip.k > 0.02) { const s = max(1, Math.round(3 * H / 256)), k = min(0.98, grip.k * grip.top, W * 0.47 / (48 * s)), w = 24 * s, h = 20 * s, shake = grip.t > 0 && !still ? floor(sin(now * 26) * 1.4) : 0; for (let i = -1; i < 2; i += 2) near.quad(i < 0 ? w : W - w, floor(H * 0.52) + shake * i, 0.4, -w * i, 0, 0, 0, h, 0, grip.r, grip.g, grip.b, grip.t > 0 || grip.open >= now - 0.05 ? 1 : min(1, grip.k * 2.2), HAND, k, 0); any = true; }
    return any;
  };

  /* ================================================================== what they do besides hitting */
  function onRage(d) { const v = vis.get(d.uid); if (!v || v.dead >= 0) return; v.rage = true; const m = mouth(v, 0.8); burst(m.x, m.y, m.z, '#ff4a30', 14, 1.5, 0.022, 0.6, GLOW); ring(v.x, 0.03, v.z, 0.1, 1.1, 0.45, '#ff4030', 0.16); }
  /* coins on their way from his belt to somebody else's pocket */
  let stole = -9;
  function onTheft(d) { const v = vis.get(d.uid); if (!v || v.dead >= 0) return; const n = now - stole < 0.5 ? 2 : count(9); stole = now; for (let i = 0; i < n; i++) { const p = part(cam.x + F[0] * 0.62 + Rt[0] * rnd(-0.12, 0.2), cam.y - rnd(0.2, 0.32), cam.z + F[2] * 0.62 + Rt[2] * rnd(-0.12, 0.2), i % 3 ? '#f0b83c' : '#ffe08a', 0.95 + i * 0.02, 0.03); p.shape = A.COIN; p.add = 0; p.vy = rnd(0.6, 1.3); p.vx = Rt[0] * rnd(-0.6, 0.6); p.vz = Rt[2] * rnd(-0.6, 0.6); p.grav = 1.8; p.goal = v; p.seek = 0.55; p.delay = i * 0.03; } }
  /* a green thread from the one who mends to the one who is mended */
  function onMend(d) {
    const v = vis.get(d.uid), o = vis.get(d.from); if (!v || v.dead >= 0) return;
    if (o && o !== v) for (let i = 0; i < 2; i++) { const e = eff('thread', 0.85, i ? '#d8ffc8' : '#58d060'), m = mouth(o, 0.6); e.x = m.x; e.y = m.y; e.z = m.z; const q = mouth(v, 0.5); e.x1 = q.x; e.y1 = q.y; e.z1 = q.z; e.s0 = i ? 0.007 : 0.017; e.s1 = 0.3; e.p = 0.07; e.seed = i * 3; }
    const n = count(9); for (let i = 0; i < n; i++) { const p = part(v.x + Rt[0] * rnd(-0.35, 0.35) * v.w - F[0] * 0.12, v.h * rnd(0.05, 0.5), v.z + Rt[2] * rnd(-0.35, 0.35) * v.w - F[2] * 0.12, i % 3 ? '#58d060' : '#d8ffc8', rnd(0.6, 1), rnd(0.014, 0.024)); p.vy = rnd(0.4, 0.9); p.s1 = 0; p.delay = 0.3 + i * 0.03; boost(p, 1.4); } ring(v.x, 0.03, v.z, 0.1, 0.55, 0.6, '#58d060', 0.14).delay = 0.35;
  }
  /* he caught something: a passing sign, once, and not again while it is only being renewed. The edge of the view takes its colour if nothing else has it */
  const last = {}, SICK = { poison: 'venom', burn: 'fire', chill: 'frost', curse: 'shadow', stun: 'storm' };
  function ahead(p, side, up) { p.x = cam.x + cam.f[0] * 0.62 + cam.r[0] * side; p.y = cam.y + up; p.z = cam.z + cam.f[2] * 0.62 + cam.r[2] * side; p.follow = true; }
  function onAil(d) {
    if (d.uid !== 'hero' || !SICK[d.id] || now - (last[d.id] == null ? -99 : last[d.id]) < 4) return; last[d.id] = now; const id = d.id; K.edge(0.65, SICK[id]); if (id === 'stun' && grip.t > 0) return;
    const n = count(id === 'stun' ? 6 : id === 'burn' ? 26 : 16); for (let i = 0; i < n; i++) {
      const u = (i + random()) / n * 2 - 1, p = part(0, 0, 0, id === 'poison' ? '#9ae04a' : id === 'burn' ? (i & 1 ? '#ffb050' : '#ff6a2a') : id === 'chill' ? '#dff2ff' : id === 'curse' ? (i % 3 ? '#a070ff' : '#e0c8ff') : '#ffe08a', rnd(0.6, 1.1), 0.02);
      if (id === 'poison') { ahead(p, u * 0.5, -0.38); p.shape = SH.bubble; p.s0 = p.s1 = rnd(0.016, 0.034); p.vy = rnd(0.3, 0.7); p.wob = 0.15; p.add = 0.4; }
      else if (id === 'burn') { ahead(p, u * 0.55, -0.4); p.s0 = rnd(0.01, 0.022); p.s1 = 0; p.vy = rnd(0.6, 1.3); p.wob = 0.35; boost(p, 1.7); }
      else if (id === 'chill') { ahead(p, u * 0.6, 0.38); p.shape = SH.shard; p.s0 = p.s1 = rnd(0.012, 0.024); p.vy = -rnd(0.25, 0.6); p.vr = 4; p.wob = 0.15; p.add = 0.5; }
      else if (id === 'curse') { const a = i / n * TAU; ahead(p, cos(a) * 0.34, sin(a) * 0.26 - 0.02); p.s0 = rnd(0.012, 0.022); p.s1 = 0; p.vx = -cam.r[0] * cos(a) * 0.4; p.vz = -cam.r[2] * cos(a) * 0.4; p.vy = -sin(a) * 0.3; boost(p, 1.5); }
      else { const a = i / n * TAU; ahead(p, cos(a) * 0.2, 0.2 + sin(a) * 0.05); p.shape = SH.star; p.s0 = p.s1 = 0.035; p.vr = 6; p.life = 0.7; }
    }
    if (id === 'curse') { const e = eff('sigil', 0.7, '#a070ff'); e.x = cam.x + cam.f[0] * 0.85; e.y = cam.y; e.z = cam.z + cam.f[2] * 0.85; e.s0 = 0.24; }
  }

  A.bind = function (kit) {
    K = kit; ({ SH, cam, fx, near, decals, vis, part, burst, eff, ring, flash, bolt3, count, boost, lin, putLight } = kit); F = kit.FLATF; Rt = kit.FLATR; HEX = kit.DTYPE;
    kit.on('bossmove', onMove); kit.on('bosshalf', onHalf); kit.on('rage', onRage); kit.on('theft', onTheft); kit.on('mend', onMend); kit.on('ailment', onAil); kit.on('encounter', onCome);
  };
  /* a new descent or floor: nothing of the old one hangs in the air */
  A.clear = function () { for (const m of seen) m.t = 9; for (const m of floors) m.t = 9; grip.t = grip.k = 0; grip.open = -9; for (const k in last) delete last[k]; };
})(typeof window !== 'undefined' ? window : globalThis);
