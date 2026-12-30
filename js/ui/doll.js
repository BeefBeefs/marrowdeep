/* Marrowdeep: the figure in the middle of the Gear page. You, from the front, in everything you wear: all ten slots.
   Weapons are the same shapes as everywhere else (MD.WeaponArt). Helms, coats, boots, belts and amulets are the drawings of the Gear page, made once more on him at the
   size he needs (MD.Icons.itemPaint), so every relic is the relic and a new one needs nothing here. Gloves and rings take their colours from those pictures.
     MD.Doll.html(worn, width)     the picture as HTML with the place he stands in behind it, at whole device pixels. worn: { weapon, offhand, helm, chest, gloves, boots,
                                   belt, amulet, ring1, ring2 }, whatever is missing is not shown. width: of the page it stands on, in CSS pixels
     MD.Doll.dress(host)           after a repaint of the page: a short flash on what was put on since the last one
     MD.Doll.still()               the page was opened: nothing flashes until something changes under his eyes
     MD.Doll.sprite(worn)          { c: canvas, url, own: for each pixel 0 or whose it is: 1 weapon, 2 off hand and so on in the order above }. sprite(weapon, offhand) works too
     MD.Doll.scene(worn)           a canvas of him in his place, for picture sheets */
(function (root) {
  'use strict';
  const MD = root.MD, W = 112, H = 152, DX = 2, DY = 8, FLAT = { bevel: 0, edge: false, dither: 0 };      // DX, DY: where his old 96 by 144 stand in it
  const SLOTS = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'belt', 'amulet', 'ring1', 'ring2'], INK = '#140b16', IRON = '#9b9aa3', HAND = [79, 88];

  /* how each is held. up: a long one, standing beside him: [u of the butt, its y, u where the head begins, its y], the shaft between them as long as it takes.
     The others swing round the hand: a is the way they point (0 up, positive to the right), g where on the grip the hand is. z: pixels to one unit of the drawing.
     side -1: the edge to the right. front: before the coat, not behind it */
  const HOLD = {
    spade: { up: [-13.4, 134, 13, 29], z: 1.9, lean: -0.035 }, spear: { up: [-15, 134, 15, 29], z: 2, lean: 0.03 }, staff: { up: [-15, 134, 15, 27], z: 1.9, lean: 0.03 },
    scythe: { up: [-13, 134, 17, 22], z: 1.32, lean: 0.035, side: -1, front: true }, axe: { up: [-13, 126, 14, 44], z: 2, lean: 0.05, side: -1 }, pickaxe: { up: [-13, 130, 15, 32], z: 1.5, lean: 0.045 }, censer: { up: [-13, 134, 6, 41], z: 1.8, lean: 0, side: -1, frame: 'rest' },
    sword: { a: 0.16, g: -2.6, z: 2 }, mace: { a: 0.2, g: -5, z: 1.9 }, cleaver: { a: 0.3, g: -2.6, z: 2, side: -1 }, wand: { a: 0.3, g: -2.4, z: 1.9 },
    dagger: { a: 2.75, g: -2.4, z: 2 }, flail: { a: 3.05, g: -3, z: 1.6, frame: 'rest' }, bell: { a: 3.14, g: -2, z: 1.6 }, crossbow: { a: 0.06, g: -5, z: 1.8, front: true }
  };
  /* the few that are longer than others of their kind */
  const LONG = { 'harvesthome.weapon': { up: [-13, 134, 17, 25] }, houseofash: { up: [-17, 135, 6, 41] }, neverwashed: { z: 1.85 }, scythe7: { z: 1.27 }, quietmower: { z: 1.22, lean: 0.05 }, lastsheaf: { z: 1.25, lean: 0.045 } };
  /* off hands. on: strapped to the forearm. Everything else lies in the crook of the arm or in the hand before his chest, and the lantern hangs from the elbow */
  const KEEP = { shield: { at: [23, 72], on: true }, skull: { at: [25, 74] }, idol: { at: [26, 73] }, tome: { at: [26, 76] }, dagger: { a: -0.5, g: -2.4, z: 1.6 }, hook: { a: -0.6, g: 0, z: 1.55, at: [31, 88] } };

  /* how a helm sits. Not named here: closed, over the whole face, the beard comes out below. hood: his face looks out of it. A number: a hat or crown, and which row of its
     picture lies on his brow. eyes: the holes his own eyes shine through, in the 32 x 32 of its picture */
  const HAT = {
    helm0: 22, helm1: 21, helm7: 'hood', helm_leather0: 'hood', helm_leather1: 19, helm_leather2: 'hood', helm_leather4: 'hood', helm_leather6: 'hood',
    helm_cloth0: 'hood', helm_cloth1: 'hood', helm_cloth2: 'hood', helm_cloth3: 25, helm_cloth4: 'hood', helm_cloth5: 'hood', helm_cloth6: 'hood', helm_cloth7: 'hood',
    helm_crown0: 27, helm_crown1: 27, helm_crown2: 27, helm_crown3: 27, helm_crown4: 27, helm_crown5: 27, helm_crown6: 27, helm_crown7: 27,
    papercrown: 27, electedking: 27, cleverhat: 26, doormanshat: 27, 'harvesthome.helm': 25, 'lastlesson.helm': 21, 'eveningmass.helm': 26, 'ninthbell.helm': 27, 'stakedclaim.helm': 25, 'emptychair.helm': 26
  };
  const EYES = { helm2: [[12, 13.6], [19, 13.6]], helm3: [[11, 15], [20, 15]], helm4: [[11, 15], [20, 15]], helm5: [[11, 17], [20, 17]], helm6: [[11, 18], [20, 18]], helm_leather3: [[11, 15], [20, 15]], helm_leather5: [[12, 16], [19, 16]], helm_leather7: [[12, 15], [19, 15], 1] };

  /* chests that hang in their picture with their own arms at their sides: those are left out, he has two already. And one that has to sit lower than others, or his collar hides the ears */
  const ARMS = { 'emptychair.chest': 1, 'houserounds.chest': 1, 'buriedchoir.chest': 1 }, LOW = { wolfskin: { v: 3, y: 66, a: 1.62, b: 1.36, under: '#6c6a7c' } };
  /* boots whose best part is the shaft: a little smaller, so that it comes out from under the coat */
  const SHAFT = { 'longshot.boots': 0.96, 'sexton.boots': 0.98, 'harvesthome.boots': 0.98, 'pendulum.boots': 1 };

  const Icons = () => MD.Icons, tier = it => Icons().itemTier(it);
  /* a relic with a drawing of its own shows that one */
  const sign = it => (MD.Named ? MD.Named.mark(it) : ''), drawn = it => MD.Named && MD.Named.pen(it);
  const special = it => !drawn(it) && !!sign(it) || !!it.unique && !drawn(it) && Icons().itemSprite(it) !== Icons().itemSprite(Object.assign({}, it, { unique: undefined }));
  const type = it => (it.slot === 'offhand' ? Icons().itemKind(it).replace('book', 'tome') : it.slot === 'weapon' ? HOLD[it.type] ? it.type : 'spade' : Icons().itemKind(it));
  const look = it => (it ? type(it) + tier(it) + (sign(it) || (special(it) ? '!' + it.unique : '')) : '');
  /* worn, or the two in his hands as it was asked for before there were ten */
  const all = (a, b) => (b !== undefined || a && a.slot ? { weapon: a, offhand: b } : a || {});

  function holdMap(h) {
    const z = h.z, s = h.side || 1;
    if (h.up) {
      const [u0, y0, u1, y1] = h.up, k = (y0 - y1) / (u1 - u0), l = h.lean || 0;
      return (u, v) => { const y = u < u1 ? y0 - (u - u0) * k : y1 - (u - u1) * z; return [HAND[0] + (HAND[1] - y) * l + v * z * s, y + v * z * s * l, z]; };
    }
    const at = h.at || HAND, dx = Math.sin(h.a), dy = -Math.cos(h.a); return (u, v) => { const q = (u - h.g) * z, w = v * z * s; return [at[0] + dx * q - dy * w, at[1] + dy * q + dx * w, z]; };
  }
  /* a finished picture laid over the painting, pixel for pixel */
  function stamp(p, s, x, y) {
    const d = s.color.getContext('2d').getImageData(0, 0, s.w, s.h).data, x0 = Math.round(x - s.w / 2) + DX, y0 = Math.round(y - s.h / 2) + DY; p.g.save(); p.g.setTransform(1, 0, 0, 1, 0, 0);
    for (let j = 0, k = 0; j < s.h; j++) for (let i = 0; i < s.w; i++, k += 4) {
      const X = x0 + i, Y = y0 + j; if (!d[k + 3] || X < 0 || Y < 0 || X >= W || Y >= H) continue; const n = (Y * W + X) * 4; p.data[n] = d[k]; p.data[n + 1] = d[k + 1]; p.data[n + 2] = d[k + 2]; p.data[n + 3] = 1; p.g.clearRect(X, Y, 1, 1);
    }
    p.g.drawImage(s.glow, x0, y0); p.g.restore(); p.lit = true;
  }
  /* what fn changes in the painting belongs to the thing, until something else is drawn over it */
  function mark(p, m, own, fn) { const was = p.data.slice(); fn(); const D = p.data; for (let i = 0; i < own.length; i++) { const k = i * 4; if (D[k] !== was[k] || D[k + 1] !== was[k + 1] || D[k + 2] !== was[k + 2] || D[k + 3] !== was[k + 3]) own[i] = m; } }


  /* ---------- painting ---------- */
  const K = MD.SpriteKit, mix = (a, b, t) => MD.SpriteKit.mix(a, b, t), dim = (c, t) => mix(c, INK, t), lit = (c, t) => mix(c, '#ffecc4', t);
  const plane = (q, c, ...pts) => q.poly(pts, c, { bevel: 0, edge: false, dither: 0, clip: true }), seam = (q, c, pts, w) => q.line(pts, w || 1, c, { clip: true });
  /* One layer: painted by itself, then laid over him with a dark line round it wherever it lies on something. m: whose it is. cut(x, y): leave this pixel out.
     tex: how much of its grain is left, pictures made for 32 pixels are furry at this size. crumbs: loose bits with fewer pixels than this are left out */
  let pad = null;
  function lay(p, m, own, fn, o) {
    o = o || {}; if (!pad) { K.draw(W, H, q => { pad = q; }); const part = pad.part; pad.part = function (c, path, u) { const t = u && u.tex, k = this.grain; return part.call(this, c, path, t && k < 1 ? Object.assign({}, u, { tex: (x, y) => t(x, y) * k }) : u); }; }
    const q = pad, S = q.data, D = p.data; S.fill(0); q.g.clearRect(0, 0, W, H); q.lit = false; q.grain = o.tex == null ? 1 : o.tex; q.with({ x: DX, y: DY }, () => fn(q));
    if (o.cut) for (let j = 0, n = 0; j < H; j++) for (let i = 0; i < W; i++, n++) if (S[n * 4 + 3] && o.cut(i - DX, j - DY)) S[n * 4 + 3] = 0;
    if (o.crumbs) {
      const seen = new Uint8Array(W * H), l = []; for (let n = 0; n < seen.length; n++) {
        if (seen[n] || !S[n * 4 + 3]) continue; l.length = 0; l.push(n); seen[n] = 1;
        for (let q = 0; q < l.length; q++) { const x = l[q] % W; for (let j = -W; j <= W; j += W) for (let i = -1; i < 2; i++) { const v = l[q] + j + i; if (x + i >= 0 && x + i < W && v >= 0 && v < seen.length && !seen[v] && S[v * 4 + 3]) { seen[v] = 1; l.push(v); } } }
        if (l.length < o.crumbs) for (const v of l) S[v * 4 + 3] = 0;
      }
    }
    const g = p.lit ? p.g.getImageData(0, 0, W, H) : null, ink = K.hex(INK);
    for (let j = 0, n = 0; j < H; j++) for (let i = 0; i < W; i++, n++) {
      const k = n * 4;
      if (S[k + 3]) { D[k] = S[k]; D[k + 1] = S[k + 1]; D[k + 2] = S[k + 2]; D[k + 3] = 1; own[n] = m; if (g) g.data[k + 3] = 0; }
      else if (o.line !== false && D[k + 3] && (i && S[k - 1] || i < W - 1 && S[k + 7] || j && S[k - W * 4 + 3] || j < H - 1 && S[k + W * 4 + 3])) { D[k] = ink[0]; D[k + 1] = ink[1]; D[k + 2] = ink[2]; own[n] = 0; }
    }
    if (g) p.g.putImageData(g, 0, 0); if (q.lit) { p.g.drawImage(q.glowC, 0, 0); p.lit = true; }
  }
  /* small things are set pixel by pixel. rows of letters, pal: letter to colour, flip: the other way round */
  function dots(q, rows, x, y, pal, flip) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]], X = Math.round(x) + DX + (flip ? r.length - 1 - i : i), Y = Math.round(y) + DY + j; if (!c || X < 0 || Y < 0 || X >= W || Y >= H) continue; const n = (Y * W + X) * 4, h = K.hex(c); q.data[n] = h[0]; q.data[n + 1] = h[1]; q.data[n + 2] = h[2]; q.data[n + 3] = 1; } });
  }
  /* the colour most of a corner of its picture has, and the next one that is really another */
  const tints = new Map();
  function tint(it, x0, y0, x1, y1) {
    const key = look(it) + [x0, y0, x1, y1]; if (tints.has(key)) return tints.get(key); const s = Icons().itemSprite(it), d = K.flat(s).getContext('2d').getImageData(x0, y0, x1 - x0, y1 - y0).data, L = [];
    for (let k = 0; k < d.length; k += 4) {
      const v = d[k] + d[k + 1] + d[k + 2]; if (d[k + 3] < 200 || v < 130) continue; const c = [d[k] / v, d[k + 1] / v, d[k + 2] / v]; let g = L.find(q => Math.abs(q.c[0] - c[0]) + Math.abs(q.c[1] - c[1]) + Math.abs(q.c[2] - c[2]) < 0.1);
      if (!g) L.push(g = { c, l: [] }); g.l.push([v, d[k], d[k + 1], d[k + 2]]);
    }
    L.sort((a, b) => b.l.length - a.l.length); const pick = g => g.l.sort((a, b) => a[0] - b[0])[Math.floor(g.l.length * 0.6)].slice(1), r = L.length ? L.slice(0, 3).map(pick) : [[120, 104, 96]]; tints.set(key, r); return r;
  }

  /* ---------- he himself ---------- */
  const COAT = { l: '#8d6f5c', m: '#6b5349', d: '#4c3b3d', k: '#33262c' }, HOOD = { l: '#83707a', m: '#5f4f5c', d: '#423543', k: '#2a1f2b' }, MITT = '#7d5b43', SKIN = '#dcb594';
  const FACE = [
    '......DDddddDD......',
    '....DDdssssssdDD....',
    '...DdsSSSSsssssdD...',
    '...dsSSSSSSssssdD...',
    '..DsSSSSSSssssssdD..',
    '..DGgggsSsssgggGdD..',
    '..DBBBBgsSgBBBBgdD..',
    '..DkkkkgsSgkkkkddD..',
    '..DkeEekSSkeEekddD..',
    '..DdkkkdSSsdkkddsD..',
    '..dsSSsdSSSddsssdD..',
    '..DsSSssSSSrdsssdD..',
    '..DgsdsrrrrrDddggD..',
    '..GbbdBBrrDBBbdbgG..',
    '..GbBBBBBbBBBBBbgG..',
    '..GBBBbGkkkGbBBbgG..',
    '..GBBbBBGGGBBbBbbG..',
    '..GbBbBBbbBBBbBbgG..',
    '..GbBBbBBbBBbBbbgG..',
    '...GBBbBBbBBbBbgG...',
    '...GbBbbBBbBbbBgG...',
    '...GgBBbBBbBbBbgG...',
    '....GbBbBBbbBbgG....',
    '....GgBbbBBbBbgG....',
    '.....GbBbBbbBgG.....',
    '.....GgbBbBbbG......',
    '......GgBbbgG.......',
    '.......GgbgG........',
    '........GGG.........'];
  const FACES = { D: '#6d4642', d: '#a37360', s: '#c99b7e', S: '#ecc6a4', r: '#c67d68', G: '#5c5058', g: '#93857f', b: '#c0b3a4', B: '#eee3cf', k: '#1d1218', e: '#3fa58c', E: '#b8fff0' };
  const face = (q, from, to, y) => dots(q, FACE.slice(from, to), 38, (y == null ? 34 : y) + from, FACES);

  /* his old boots, his coat */
  function boot(q) {
    q.blob([[2, 0], [11.4, 0], [11, 9], [13, 13.6], [19, 16], [22, 20], [22, 23], [1.4, 23], [1, 12]], '#6a4c38', { bevel: 4, dither: 0.3 }); plane(q, '#8f6a4c', [3, 1], [5, 1], [4.4, 12], [3, 14]); plane(q, '#4a342c', [9, 1], [11.6, 1], [11, 10], [12, 14], [9, 11]);
    q.rect(0.6, 21.6, 22, 3, '#3a2a2c', { bevel: 1, dither: 0 }); q.poly([[1, 18], [5, 19.6], [9, 18.4], [14, 20.4], [22, 19.8], [22, 22], [1, 22]], '#58422f', FLAT); q.px(17, 17, '#a5805c', 3, 1); for (const y of [12, 15]) q.line([[9, y], [14, y - 1]], 1, '#c8b48c'); 
  }
  const HEM = [[73, 116], [70, 121], [65, 117], [60, 122], [54, 119], [47, 122], [41, 118], [35, 122], [30, 117], [25, 120], [22, 116]];
  function coat(q, up) {      // up: that much shorter, for boots worth looking at
    const C = COAT, hem = HEM.map(([x, y]) => [x, y - up]); q.poly([[36, 57], [60, 57], [68, 65], [68, 88]].concat(hem, [[28, 88], [28, 65]]), C.m, { bevel: 5, dither: 0.25 });
    plane(q, C.d, [58, 60], [70, 64], [70, 90], [76, 120], [62, 122], [60, 94]); plane(q, C.l, [31, 66], [37, 62], [38, 84], [33, 86]); plane(q, C.l, [30, 93], [35, 93], [31, 116], [26, 117]);
    plane(q, C.k, [64, 94], [67, 94], [72, 119], [68, 118]); plane(q, C.d, [38, 94], [41, 94], [39, 119], [35, 120]); plane(q, C.k, [40, 100], [41, 96], [40, 118], [38, 119]); plane(q, C.d, [53, 94], [56, 94], [58, 120], [54, 119]);
    // buttoned over, a waist of its own cloth, a pocket, a patch by somebody who was no tailor
    plane(q, C.k, [49, 60], [50.4, 60], [51, 120], [49.4, 120]); plane(q, C.l, [47.6, 60], [49, 60], [49.4, 118], [48, 119]); for (const y of [73, 81, 99, 108]) { q.px(44, y, '#2a1f25', 3, 3); q.px(44, y, '#c9b184', 2, 2); }
    plane(q, C.d, [28, 87], [68, 87], [69, 92], [27, 92]); seam(q, C.l, [[28, 86.6], [58, 86.6]]); seam(q, C.k, [[27, 92.4], [69, 92.4]]);
    q.poly([[57, 100], [66, 99], [67, 108], [58, 109]], '#7d7648', { bevel: 1, dither: 0 }); for (const [x, y] of [[56, 102], [56, 106], [60, 98], [64, 97], [67, 101], [68, 105], [61, 110], [65, 109]]) q.px(x, y, '#d9c79a', 1, 1);
    q.poly([[30, 99], [39, 99], [39, 102], [30, 103]], C.l, { bevel: 1, dither: 0 }); seam(q, C.k, [[30, 103.6], [39, 102.6]]); seam(q, C.k, hem); for (const x of [26, 33, 44, 57, 63, 70]) q.px(x, 114 - up, C.k, 1, 4);
  }
  /* an arm: shoulder, elbow, wrist. c: its colours */
  function arm(q, a, b, c, C) {
    q.limb(a[0], a[1], b[0], b[1], 7.4, 6.2, C.m, { bevel: 5, dither: 0.25 }); q.limb(b[0], b[1], c[0], c[1], 6.2, 5.4, C.m, { bevel: 5, dither: 0.25 });
    const s = c[0] > a[0] ? 1 : -1; plane(q, C.d, [a[0] + 5 * s, a[1]], [b[0] + 6 * s, b[1] - 2], [c[0] + 5 * s, c[1]], [c[0] + 1.5 * s, c[1] + 4], [b[0] + 2 * s, b[1] + 2]); if (s < 0) plane(q, C.l, [a[0] - 4, a[1] - 4], [a[0], a[1] - 6], [b[0] + 1, b[1]], [b[0] - 3, b[1]]); else plane(q, C.l, [a[0] - 2, a[1] - 6], [a[0] + 3, a[1] - 5], [b[0] - 1, b[1] - 3], [b[0] - 3, b[1] - 1]);
    seam(q, C.k, [[b[0] - 5, b[1] + 2], [b[0] + 1, b[1] - 1]]); seam(q, C.k, [[b[0] - 1, b[1] + 3], [b[0] + 5, b[1]]]);
  }
  /* the hood's skirt over his shoulders, or all of it folded back: what an amulet lies on */
  function collar(q, C) { q.blob([[30, 57], [22, 64], [26, 68], [38, 67], [48, 70], [58, 67], [70, 68], [74, 64], [66, 57]], C.m, { bevel: 4, dither: 0.25 }); plane(q, C.d, [56, 60], [70, 58], [74, 66], [60, 70]); plane(q, C.l, [26, 63], [32, 59], [36, 62], [30, 65]); }
  function hood(q) {
    const C = HOOD; q.with({ ox: 48, oy: 66, sx: 0.96, sy: 0.93 }, () => {
    q.blob([[44, 15], [53, 14], [62, 21], [67, 34], [68, 48], [64, 60], [57, 66], [48, 68], [39, 66], [32, 60], [28, 48], [29, 34], [35, 22]], C.m, { bevel: 8, dither: 0.25 });
    plane(q, C.d, [52, 14], [58, 16], [66, 27], [70, 46], [66, 60], [58, 67], [62, 48], [59, 30]); plane(q, C.l, [32, 29], [37, 20], [44, 16], [47, 17], [39, 24], [34, 34], [31, 44]); plane(q, C.k, [62, 25], [64, 26], [67, 42], [64, 57], [65, 42]); plane(q, C.d, [31, 48], [33, 42], [34, 56], [38, 64], [33, 60]); plane(q, C.k, [41, 17], [44, 16], [46, 22], [45, 28]); plane(q, C.d, [45, 16], [48, 17], [48, 27], [46, 28]);
    q.ellipse(48, 47, 15, 18, C.l, { bevel: 3, dither: 0.2 }); q.ellipse(48, 48, 12.4, 15.8, '#170e16', FLAT); for (const [x, y] of [[37, 36], [34, 42], [34, 48], [35, 54], [41, 32], [54, 32], [59, 36], [61, 42], [61, 48], [60, 54]]) q.px(x, y, C.k, 1, 2); });
  }
  /* bareheaded under a hat: thin hair, two ears, the hood of his coat folded back */
  function head(q, C) {
    q.ellipse(48, 58, 14, 7, C.k, FLAT);
    q.blob([[48, 26], [57, 29], [60, 38], [60, 50], [56, 58], [40, 58], [36, 50], [36, 38], [39, 29]], '#a39891', { bevel: 5, dither: 0.3 }); for (const [x, s] of [[36.4, 1], [59.4, -1]]) { q.ellipse(x, 46, 2.8, 4, SKIN, { bevel: 2, dither: 0 }); q.px(x - (s > 0 ? 1 : 0), 45, '#a37360', 1, 3); }
    for (const x of [38, 42, 50, 55]) q.line([[x, 30], [x < 48 ? x - 2 : x + 2, 37]], 1, '#cfc6ba');
  }

  /* ---------- what he wears ---------- */
  const HANDS = [
    '....kkkkkkkk....',
    '..kkUUUUuuukkk..',
    '.kUUUuuuuuFFFFk.',
    '.kUUuuuukFFffffk',
    'kUUuuuukkffffddk',
    'kUUuuuvkkkkkkkkk',
    'kUuuuuvkFFFffffk',
    'kUuuuvvkfffffddk',
    'kuuuuvvkkkkkkkkk',
    '.kuuuvvkFFFffffk',
    '.kuuvvvkfffffddk',
    '.kkuvvvkkkkkkkk.',
    '...kvvvkFFFfddk.',
    '....kkkkfffddk..',
    '.......kkkkkk...'];
  /* what a ring looks like by its kind: m metal, h and d its light and dark side, s stone, S its light, z its dark, w the white of an eye */
  const RINGS = {
    band: ['.........', '..kkkkk..', '.khhhmdk.', '.khSmddk.', '.khmmddk.', '.khmmddk.', '..kkkkk..'],
    signet: ['...hmd...', '..kkkkk..', '.khhhmmk.', 'khSSssmdk', 'khSsssmdk', 'khssszmdk', '.kmmmddk.', '..kkkkk..', '...hmd...'],
    knot: ['.........', '.kkkkkkk.', 'khhdddmmk', 'kmhhdmmdk', 'kdmhSmddk', 'kdmmhhmdk', 'kmmddhhmk', '.kkkkkkk.'],
    eyering: ['...hmd...', '..kkkkk..', '.kwwwwwk.', 'kwwsSswwk', 'kwwskswwk', 'kwwssswwk', '.kwwwwwk.', '..kkkkk..', '...hmd...'],
    coil: ['.........', '.kkkkkkk.', 'kShdhhdhk', 'khhdhmdmk', 'khdhmdmdk', 'kdhmdmdmk', 'khmdmddmk', '.kkkkkkk.']
  };
  /* rings with a name, by hand: letters and their colours */
  const GEMS = {
    weddingband: [['.kkkkkkk.', '.krwwwrk.', '.krgGgrk.', '.krgrgrk.', 'kRRRRRRRk', 'krrrgrrrk', 'krrrrrrrk', '.kkkkkkk.'], { r: '#a02840', R: '#d85a70', w: '#f4e8e0', g: '#e0a838', G: '#ffe48c' }],
    tollring: [['.kkk.kkk.', 'kGggkGggk', 'kgdgkgdgk', 'kggdkggdk', '.kkk.kkk.', '..khmdk..', '..khmdk..', '..khmdk..', '...kkk...'], { G: '#ffdc80', g: '#d8a23c', d: '#7c5420', h: '#dcdae4', m: '#a4a2b0' }],
    rootring: [['.....kkk.', '.kkkkGgLk', 'kGLkgLLk.', '.kLLgkk..', '..kkgkk..', '.kBbbbdk.', 'kbkBbkbdk', '.kBbbbdk.', '..kkkkk..'], { G: '#b4e078', g: '#78b848', L: '#4c8438', B: '#b08050', b: '#7c5434', d: '#503420' }],
    ringofnine: [['.wk.w.kw.', '..kkkkk..', 'wkwwwwwkw', 'kwwrRrwwk', 'kwwrkrwwk', 'kwwrrrwwk', 'wkwwwwwkw', '..kkkkk..', '.wk.w.kw.'], { w: '#f4ead8', r: '#e0442c', R: '#ffa070' }],
    quietring: [['...hmd...', '..kkkkk..', '.kPPPppk.', 'kPPpppppk', 'kPppppppk', 'kkdppddkk', 'w.kkdkk.w', '.w..w..w.', '...k.k...'], { P: '#e0b0b0', p: '#b88088', d: '#5c3844', w: '#f4ead8', h: '#dce4f0', m: '#a4b0c8' }],
    earworm: [['.kkkkkyyk', 'kPPPkkykk', 'kPkpkyykk', 'kppkkkkk.', 'kPpkPkpdk', 'kPpkPkpdk', 'kPpkPkpdk', '.kkkkkkk.'], { P: '#f8a8a8', p: '#dc7880', d: '#a04c5c', y: '#ffe070' }],
    deadcurrent: [['...kCk...', '..kCWCk..', '.kkkCkkk.', 'kRrkOkrdk', 'kRrkOkrdk', 'kRrkOkrdk', 'kRrkOkrdk', '.kkkkkkk.'], { C: '#6cd8f4', W: '#ffffff', R: '#ff6c5c', r: '#cc3038', d: '#80202c', O: '#f0963c' }],
    lastnail: [['kkkkkkk..', 'kHHHHhk..', 'khhhhdk..', '.kkHhkk..', '..kHok...', '..kHhk...', '..kHhkkk.', '..kohHHHk', '...kkkkk.'], { H: '#f0e8e0', h: '#b4a6a0', d: '#7c6e70', o: '#dc6c28' }],
    snakeeyes: [['kkkkkkkkk', 'kwwwkwwwk', 'kwrwkwrwk', 'kwwwkwwvk', 'kkkkkkkkk', '.kGggGdk.', '.kGggGdk.', '..kkrkk..', '...r.r...'], { w: '#fbf2e2', v: '#c8b8b0', r: '#e03c3c', G: '#78c068', g: '#4c9450', d: '#2c5c3c' }],
    executor: [['..kkkkk..', '.kRRrrrk.', 'kRrrwrrdk', 'kRrwwwrdk', 'krrrwrrdk', '.krrwrdk.', '..kkkkk..', '..kGgdk..', '...kkk...'], { R: '#f46c64', r: '#c42c38', w: '#f8c0b0', G: '#ffd878', g: '#d8a03c', d: '#7c1c2c' }],
    everyonebefore: [['k.k.k.k.k', 'kwkwkwkwk', 'kwwwkwwwk', 'kwwwkwwvk', '.kwkkkvk.', 'kobkbokbk', 'kboskobsk', '.kkkkkkk.'], { w: '#f4ead8', v: '#c0b0a8', o: '#b45038', b: '#d8c49c', s: '#8c8c98' }],
    sparekey: [['.kkk.....', 'kGggk....', 'kgkgkkkkk', 'kgkgGGGgk', 'kgggkgkgk', '.krk.g.g.', 'kwwvk.k..', 'kwwvk....', '.kkk.....'], { G: '#ffe48c', g: '#e0a838', r: '#d03c3c', w: '#f0e4d0', v: '#b8a898' }],
    'kilnwidow.ring': [['..kkkkk..', '.kCcccdk.', 'kCcoccddk', 'kcoOocddk', 'kccocodck', '.kcccddk.', '.kRkRkrk.', '.kRrRrrk.', '..kkkkk..'], { C: '#8c7c80', c: '#584c54', d: '#3c323a', o: '#f08030', O: '#ffd080', R: '#d86c40', r: '#a04428' }],
    'longwinter.ring': [['..kkkkk..', '.kWWWCCk.', 'kWWCWCcwk', 'kWCWCCcck', 'kCWCCcczk', '.kCCcczk.', '..kkkkk..', '..kBbdk..', '...kkk...'], { W: '#ffffff', C: '#b4ecf8', c: '#74bce0', z: '#4880b8', B: '#80a8d8', b: '#4c70a8', d: '#34487c' }],
    'fullpockets.ring': [['..k.k.k..', '.kWkWkWk.', '.kWkrkwk.', '.kWkykwkk', 'kkWWwwwWk', 'kwWwwwvk.', '.kwwwvvk.', '.kBBbbbk.', '..kkkkk..'], { W: '#fff4e4', w: '#dccbb4', v: '#a8988c', r: '#e0303c', y: '#f0b840', B: '#6c74d0', b: '#444a98' }],
    'buriedchoir.ring': [['....kkkk.', '....kWTTk', '....kWktk', '....kWkkk', '.kkkkWk..', 'kWWwwWk..', 'kWkkwWk..', 'kwwwwk...', '.kkkk....'], { W: '#ffffff', w: '#c4d4dc', T: '#50b4b4', t: '#2c8088' }],
    'penitent.ring': [['.r..k..r.', 'kbkkbkkbk', 'kBbbBbbBk', '.kkBkkBk.', 'kBbbBbbbk', 'kbkkbkkdk', '.k..r..k.'], { B: '#d0b080', b: '#947048', d: '#5c4430', r: '#e03838' }],
    'longshot.ring': [['...kkk...', '.kkPPPkk.', 'kPPwwwPPk', 'kPwwywwpk', 'kPwyKywpk', 'kpwwywwpk', '.kppwppk.', '..kkkkk..', '...yyo...'], { P: '#f47cac', p: '#c83c74', w: '#fff0e8', y: '#e8a83c', o: '#a87028', K: '#28141c' }],
    'lastlesson.ring': [['kkkkkkkkk', 'kwwwwwwwk', 'kgwgwgwgk', 'krrrrrrrk', 'kgwgwgwgk', 'kwwwwwwvk', 'kkkkkkkkk', '..kGgdk..', '...kkk...'], { w: '#fff6e4', v: '#ccc0ac', g: '#2c6c50', r: '#e07048', G: '#60b080', d: '#2c5c44' }],
    'ninthbell.ring': [['kk.....kk', 'kHkk.kkHk', '.kHhkhHk.', '..kHhhk..', '.kTthhdk.', 'kTtkkkhdk', 'kTtk.khdk', '.kTthhdk.', '..kkkkk..'], { H: '#f0d8a0', h: '#c09c60', d: '#84643c', T: '#a0e4cc', t: '#58a890' }],
    'stakedclaim.ring': [['..kkkk...', '.kYYyyk..', 'kYWyyykk.', 'kYyyokYyk', 'kyyookyok', '.kkookkk.', '..khmdk..', '..khmdk..', '...kkk...'], { Y: '#ffe884', W: '#ffffff', y: '#f0bc3c', o: '#a87024', h: '#e0dce8', m: '#a8a4b8' }],
    'emptychair.ring': [['.k.kkk.k.', 'kWkWWwkwk', 'kWWWWwwvk', '.kWWwwvk.', '..kPppk..', '..kYyyk..', '..kPppk..', '.kWWwwvk.', '.kkkkkkk.'], { W: '#ffffff', w: '#dcd4dc', v: '#a8a0b0', P: '#9c4c90', p: '#6c2c60', Y: '#ffe070', y: '#dc9c30' }]
  };
  /* gloves with a name. f: fingers, one colour or one each, b: back of the hand, c: cuff, o: what differs on the other hand. mark: where in HANDS, its rows, their colours */
  const HANDY = {
    butterfingers: { f: ['#a8764c', '#c4cc9c', '#e09c84', '#d0607c'] }, patienthands: { mark: [1, 3, ['GGGGG', '.gwg.', '..g..', '.gwg.', 'GGGGG'], { G: '#ffd878', g: '#d09c3c', w: '#fff0d0' }] },
    surgeonwraps: { mark: [1, 2, ['.....s.......rr', '..sss........rr', 'sss..s.........', '...ss........rr', 'sss..s.......rr', '...ss..........', '.ss............'], { s: '#94aca4', r: '#d03840' }] }, hangmangrip: { c: '#e4d09c', rope: '#8c6c40', mark: [1, 5, ['yY....', '.yYy..', '...Yyy'], { Y: '#f0dcac', y: '#b8965c' }] },
    ninthlife: { mark: [1, 3, ['p.p.p', 'p.p.p', '.....', '.PPP.', 'PPPPp', '.PPp.'], { P: '#f4a4b0', p: '#d87c90' }] }, scratchmine: { o: { b: '#50688c', c: '#38486c' } }, handshake: { o: { f: '#ecb490', b: '#e0a07c', c: '#a82c40', mark: null } },
    clerkfingers: { f: '#3c54b4', b: '#dccbb4', c: '#a83838', mark: [2, 2, ['..bbb', 'bbbbb', 'b.b.b', 'b.b..', '..b..', '..b..'], { b: '#3448a0' }] }, 'sexton.gloves': { mark: [1, 6, ['P.PP.P', 'pPp.Pp', '.p..p.'], { P: '#f8a0b0', p: '#d07088' }] },
    'kilnwidow.gloves': { f: ['#7c6c70', '#c0562c', '#c0562c', '#c0562c'], mark: [2, 3, ['.o..', 'oOo.', '.o.o', '..oO'], { o: '#f49444', O: '#ffd890' }] }, 'fullpockets.gloves': { f: '#5a60b8', b: '#484e9c', c: '#e0aa40', mark: [11, 2, ['ssss', 'tttt'], { s: '#ecc6a4', t: '#c08c6c' }] },
    'houserounds.gloves': { mark: [2, 4, ['.GG........GG', 'GLLG.......gg', 'GLLG.........', '.GG........GG', '...........gg'], { G: '#8cd040', g: '#5c9c2c', L: '#d4ff80' }] }, 'tollgate.gloves': { f: '#949cac', b: '#7c8498', c: '#e8e0dc', rope: '#d8443c', mark: [6, 2, ['..G', '..g', '', '..G', '..g', '', '..G', '..g', '', '..G'], { G: '#ffd470', g: '#c08828' }] },
    'harvesthome.gloves': { hook: 1 }, 'pendulum.gloves': { f: '#e8c468', b: '#d8a848', c: '#9c5c34', mark: [2, 3, ['wwwww', 'wwkww', 'wkkww', 'wwkww', 'wwkwv'], { w: '#fff8ec', v: '#c8bcb0', k: '#2a2028' }] },
    'lastlesson.gloves': { f: '#ecb490', b: '#d89c7c', c: '#2c7458', mark: [2, 2, ['......wwW', '.........', '..w......', 'w...w....', '..w......', '....w....'], { w: '#f4f4ec', W: '#ffffff' }] }, 'backkitchen.gloves': { f: '#5c8cd4', b: '#f0ece4', c: '#dc7844', mark: [1, 2, ['..b..b', '.bb.bb', 'bb.bb.', 'bb.bb.', 'bb.bb.', 'bb.bb.', '.b.bb.', '...b..'], { b: '#4070b8' }] }
  };
  /* what is on the two hands, the one with the weapon first. claw: a colour, if it has claws */
  function gloves(it) {
    if (!it) { const g = { f: SKIN, b: MITT, c: dim(MITT, 0.2) }; return [g, g]; }
    const f = tint(it, 8, 5, 23, 12)[0], b = tint(it, 8, 14, 23, 21), c = tint(it, 8, 24, 24, 31), claws = /claws/.test(type(it)), n = HANDY[nameOf(it)], g = Object.assign({ f: claws ? b[0] : f, b: b[0], c: c[0], dot: n ? null : b[1] || c[1], claw: claws && (sum(f) - sum(b[0]) > 90 ? f : lit(f, 0.6)) }, n); return [g, Object.assign({}, g, g.o)];
  }
  const sum = c => { c = K.hex(c); return c[0] + c[1] + c[2]; };
  function fist(q, x, y, g, flip) {
    const F = i => (Array.isArray(g.f) && g.f.length === 4 ? g.f[i] : g.f), at = (rows, u, v, pal) => dots(q, rows, x - 8 + (flip ? 16 - u - Math.max(...rows.map(r => r.length)) : u), y - 7 + v, pal, flip);
    // four fingers, each two rows and the line under it
    HANDS.forEach((r, j) => { const f = F(Math.max(0, Math.min(3, Math.floor((j - 2) / 3)))); at([r], 0, j, { k: INK, F: lit(f, 0.35), f, d: dim(f, 0.35), U: lit(g.b, 0.3), u: g.b, v: dim(g.b, 0.35) }); });
    if (g.dot) at(['aa', 'aa'], 4, 5, { a: lit(g.dot, 0.15) }); if (g.mark) { const w = Math.max(...g.mark[2].map(r => r.length)); at(g.mark[2].map(r => r.padEnd(w, '.')), g.mark[0], g.mark[1], g.mark[3]); }
    if (g.claw) for (const v of [2, 5, 8, 11]) at(g.hook ? ['CCc.', '..kc', '..cc'] : ['CCCc', 'cck.'], v > 10 ? 13 : 15, v, { C: lit(g.claw, 0.3), c: dim(g.claw, 0.2), k: INK });
  }
  /* the cuff of the glove over the end of the sleeve, from a to b */
  function cuff(q, a, b, g, it) {
    if (!it) return; const c = g.c, hard = /^gloves$|claws/.test(type(it)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), u = [-dy / l, dx / l], at = (t, v) => [a[0] + dx * t + u[0] * v, a[1] + dy * t + u[1] * v], r = hard ? 7.6 : 6.6;
    q.poly([at(-0.25, r), at(0.35, 5.4), at(1, 4.6), at(1, -4.6), at(0.35, -5.4), at(-0.25, -r)], c, { bevel: 3, dither: 0.2, sheen: hard ? 0.6 : 0 }); q.line([at(-0.1, r - 1), at(-0.1, 1 - r)], 2, lit(c, 0.35), { clip: true }); seam(q, dim(c, 0.5), [at(0.14, r - 1), at(0.14, 1 - r)]);
    if (g.rope) for (let v = -7; v < 8; v += 3) q.line([at(-0.2, v), at(0.3, v + 1.6)], 1.6, g.rope, { clip: true });
    if (g.dot) { const [x, y] = at(0.45, 0); q.px(x - 1, y - 1, lit(g.dot, 0.2), 2, 2); }
  }
  /* f: the colour of the finger it is on. A metal too near to that is made lighter or darker, or it is a gap in the glove */
  function ring(q, it, x, y, f) {
    const own = GEMS[nameOf(it)]; if (own) return dots(q, own[0], x - 4, y - 4, Object.assign({ k: INK, d: '#5c5460' }, own[1]));
    const kind = RINGS[type(it)] ? type(it) : 'signet', M = tint(it, 6, 20, 26, 31)[0], F = K.hex(Array.isArray(f) && f.length === 4 ? f[1] : f), m = Math.abs(F[0] - M[0]) + Math.abs(F[1] - M[1]) + Math.abs(F[2] - M[2]) > 120 ? M : sum(F) > 420 ? dim(M, 0.5) : lit(M, 0.5), t = tint(it, 9, 1, 23, 13), far = c => Math.abs(c[0] - m[0]) + Math.abs(c[1] - m[1]) + Math.abs(c[2] - m[2]) > 70, s = kind === 'eyering' ? tint(it, 13, 6, 19, 13).find(c => Math.max(...c) - Math.min(...c) > 40) || t[0] : t.find(far) || t[0];
    dots(q, RINGS[kind], x - 4, y - 4, { k: INK, m, h: lit(m, 0.5), d: dim(m, 0.4), s, S: mix(kind === 'signet' || kind === 'eyering' ? s : m, '#ffffff', 0.75), z: dim(s, 0.35), w: '#f4ead8' });
  }

  function paint(e) {
    const w = e.weapon, o = e.offhand, own = new Uint8Array(W * H), h = w && !special(w) ? Object.assign({}, HOLD[type(w)], LONG[nameOf(w)]) : null, kind = o && type(o), lamp = kind === 'lantern', keep = o && !lamp ? KEEP[special(o) && (!KEEP[kind] || KEEP[kind].g != null) ? 'skull' : kind] || KEEP.shield : null, carry = keep && !keep.on;
    const s = K.draw(W, H, p => {
      const old = fn => p.with({ x: DX, y: DY }, fn), on = (m, fn, u) => lay(p, m ? SLOTS.indexOf(m) + 1 : 0, own, fn, u);
      const tool = () => old(() => mark(p, 1, own, () => { if (h) MD.WeaponArt.draw(p, type(w) + sign(w), tier(w), holdMap(h), true, h.frame); else stamp(p, Icons().itemSprite(w), 88, 76); }));
      /* the picture of a piece on him: its x 16 at x, its row v at y, a and b times as large. bare: without the first pair in it, its arms */
      const put = (m, x, v, y, a, b, u) => { const fn = Icons().itemPaint(e[m]); if (fn) on(m, q => q.with({ x: x - 16 * a, y: y - v * b, sx: a, sy: b }, () => { let n = u && u.bare; if (n) q.mirror = function (c, f) { if (n) n = 0; else Object.getPrototypeOf(q).mirror.call(q, c, f); }; try { fn(q); } finally { delete q.mirror; } }), u); };
      const C = e.chest, long = C && (/leather|cloth/.test(type(C)) || sleeved(C)), sleeve = C && sleeved(C) ? tint(C, 1, 9, 9, 22)[0] : null, cloth = c => ({ l: lit(c, 0.22), m: c, d: dim(c, 0.35), k: dim(c, 0.62) }), arms = sleeve ? cloth(sleeve) : COAT, [g, g2] = gloves(e.gloves);
      const hand = carry ? [30, 89] : [18, 88], elbow = carry ? [18, 80] : [21, 78];

      old(() => p.ellipse(48, 138, 31, 5, '#160e14', { bevel: 0, dither: 0 }));
      if (w && h && !h.front) tool();
      on('', q => q.mirror(48, () => q.limb(56, 104, 57, 126, 6.4, 5, '#3d3138', { bevel: 4, dither: 0.25 })));
      // he hangs in these by his ankles, so there have to be ankles
      if (e.boots && nameOf(e.boots) === 'floatingshoes') on('', q => q.mirror(48, () => { q.limb(56.6, 108, 58.4, 121, 5, 3.6, '#8a7480', { bevel: 4, dither: 0.25 }); q.rect(55, 118, 7, 6, '#d8cbb8', { bevel: 2, dither: 0 }); }));
      shoes(on, e.boots);
      on('', q => coat(q, e.boots ? 4 : 0));
      if (C) {
        const n = nameOf(C), low = LOW[n], o = { tex: 0.5, cut: (x, y) => y < 58, bare: ARMS[n] };
        if (low) on('chest', q => q.poly([[36, 58], [60, 58], [68, 66], [66, 92], [30, 92], [28, 66]], low.under, { bevel: 4, dither: 0.4 })); if (low) put('chest', 48, low.v, low.y, low.a, low.b, o); else put('chest', 48, 4, 57, 1.5, long ? 2 : 1.55, o);
      }
      belt(on, put, e.belt);
      on(sleeve ? 'chest' : '', q => arm(q, [64, 66], [73, 77], [77.6, 85], arms));
      on(e.gloves ? 'gloves' : '', q => cuff(q, [76, 82], [79, 88], g, e.gloves));
      // the other arm, and the lantern on it
      on(sleeve ? 'chest' : '', q => arm(q, [32, 66], elbow, carry ? [22, 87] : [18.6, 84], arms));
      on(e.gloves ? 'gloves' : '', q => { if (carry) cuff(q, [19, 86], [28, 89], g2, e.gloves); else cuff(q, [19.6, 81], [18.4, 88], g2, e.gloves); });
      const lx = carry ? 17 : 17.5, ly = carry ? 92 : 91;
      if (lamp) old(() => { p.glow(18, 105, 1, MD.Materials[tier(o)].flame, 20); mark(p, 2, own, () => stamp(p, Icons().itemSprite(o), 18, 102)); });
      else {
        on('', q => { q.line([[lx + 1, ly - 2], [lx - 0.5, ly + 6]], 1.4, IRON); q.rect(lx - 7.5, ly + 6, 15, 3, IRON, { bevel: 2, sheen: 0.6 }); q.rect(lx - 6.5, ly + 9, 13, 18, '#27423d', { bevel: 3 }); q.rect(lx - 7.5, ly + 25, 15, 3, IRON, { bevel: 2, sheen: 0.6 }); q.rect(lx - 6.5, ly + 9, 1.4, 16, IRON, FLAT); q.rect(lx + 5, ly + 9, 1.4, 16, '#6d6c78', FLAT); });
        old(() => p.glow(lx, ly + 17, 4, '#63d3b4', 20));
      }
      if (!e.helm || how(e.helm) !== 'hood') on('', q => collar(q, HOOD)); if (C && !sleeve) { pauldron(on, C, 66, 67); pauldron(on, C, 30, 67); }
      crown(on, put, e.helm); if (e.amulet) put('amulet', 48.5, 14, 70, 0.86, 0.86, { cut: (x, y) => y < 65 });
      if (keep) old(() => mark(p, 2, own, () => { if (keep.g == null) stamp(p, Icons().itemSprite(o), keep.at[0], keep.at[1]); else MD.WeaponArt.draw(p, kind + sign(o), tier(o), holdMap(Object.assign({ at: [30, 88] }, keep)), true); }));
      on(e.gloves ? 'gloves' : '', q => fist(q, hand[0], hand[1] + (keep && !carry ? 2 : 1), g2, true), { line: false });
      if (e.ring2) on('ring2', q => ring(q, e.ring2, hand[0] - 3, hand[1] + (keep && !carry ? 2 : 1) - 1, g2.f), { line: false });
      if (w && (!h || h.front)) tool();
      on(e.gloves ? 'gloves' : '', q => fist(q, HAND[0], HAND[1], g), { line: false }); if (e.ring1) on('ring1', q => ring(q, e.ring1, HAND[0] + 3, HAND[1] - 1, g.f), { line: false });
    });
    // light that reaches the edge of the picture fades out before it
    const g = s.glow.getContext('2d'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,0.3)'; for (let i = 1; i < 9; i++) { g.fillRect(0, 0, W, i); g.fillRect(0, 0, i, H); g.fillRect(W - i, 0, i, H); }
    return { c: K.flat(s), own };
  }
  /* two boots, toes out. The pictures show a pair from the side: the one behind is left out, the one in front is drawn twice */
  function shoes(on, it) {
    const fn = it && Icons().itemPaint(it), a = it && SHAFT[nameOf(it)] || 1.12, one = q => {
      if (!fn) return q.with({ x: 47, y: 112, sx: 1.06, sy: 1.06 }, () => boot(q));
      const real = q.with, part = q.part; let n = 0, deep = 0; q.part = q.glow = q.glowPath = () => q; q.with = function (t, f) { if (!deep) n++; deep++; try { real.call(q, t, f); } finally { deep--; } }; try { fn(q); } finally { delete q.glow; delete q.glowPath; q.part = part; delete q.with; }
      const skip = n > 1; n = 0; q.with = function (t, f) { if (!deep && skip && !n++) return; deep++; try { real.call(q, t, f); } finally { deep--; } }; try { real.call(q, { x: 49.4 - 4.4 * a, y: 138.6 - 29 * a, sx: a, sy: a }, () => fn(q)); } finally { delete q.with; }
    };
    // ribbons on a floating pair would meet in the middle
    const o = { tex: 0.5, crumbs: 14, cut: it && nameOf(it) === 'floatingshoes' ? (x, y) => y < 118 || y < 128 && Math.abs(x - 47.5) < 4 : null }; on(it ? 'boots' : '', q => q.flipX(48, () => one(q)), o); on(it ? 'boots' : '', one, o);
  }
  /* does its picture have sleeves down to the elbow */
  const cut = new Map(), sleeved = it => { const k = look(it); if (!cut.has(k)) { const d = Icons().itemSprite(it).color.getContext('2d').getImageData(0, 17, 6, 5).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; cut.set(k, n > 7); } return cut.get(k); };
  function pauldron(on, it, x, y) { const c = tint(it, 1, 4, 9, 13)[0], bone = /bone/.test(type(it)); on('chest', q => { q.blob([[x - 8, y + 4], [x - 6, y - 4], [x, y - 7], [x + 6, y - 4], [x + 8, y + 4], [x, y + 6]], c, { bevel: 5, dither: 0.25, sheen: bone ? 0.1 : 0.5 }); seam(q, dim(c, 0.5), [[x - 8, y + 2], [x, y + 4], [x + 8, y + 2]]); }); }
  /* the strap goes all the way round, the front of its picture lies on it. A bandolier hangs from hip to hip */
  function belt(on, put, it) {
    if (!it) return; if (type(it) === 'bandolier') {
      // it goes round him: both ends run on to the edge of his coat and darken there
      const cut = (x, y) => x > 67.4 + Math.max(0, y - 88) * 0.17 || x < 28.6 - Math.max(0, y - 88) * 0.2; on('belt', q => { for (const l of [[[24, 78.6], [40, 87]], [[56, 98], [76, 107.6]]]) q.line(l, 5, '#6a4632', { bevel: 2 }); for (const l of [[[24, 78.6], [31, 82.2]], [[66, 102.8], [76, 107.6]]]) q.line(l, 6, '#3f2a26', { clip: true }); }, { cut }); return put('belt', 48, 16, 93, 1, 1, { cut, crumbs: 7 }); }
    const c = dim(tint(it, 3, 7, 9, 15)[0], 0.15); on('belt', q => { q.part(c, g => { g.lineWidth = 6; g.moveTo(26, 85); g.lineTo(37, 88); g.lineTo(48, 92); g.lineTo(59, 88); g.lineTo(70, 85); g.stroke(); return 'stroked'; }, { bevel: 2, dither: 0.2 });  });
    put('belt', 48, 15, 91, 1.06, 1.06, { cut: (x, y) => y < 91 - 6 - 4.6 * Math.pow((x - 48) / 14, 2) });
  }
  const nameOf = it => sign(it).slice(1) || (special(it) ? it.unique : type(it) + tier(it)), how = it => HAT[nameOf(it)];
  function crown(on, put, it) {
    if (!it) { on('', hood); return on('', q => face(q, 0, 40), { line: false }); }
    const k = nameOf(it), sits = HAT[k];
    if (sits === 'hood') {
      const a = 1.4, y = 20 + 18.5 * a; put('helm', 48, 18.5, y, a, a, { tex: 0.4 }); on('', q => { face(q, 0, 17); }, { line: false, cut: (x, z) => { const u = (x - 47.5) / 8.4, v = (z - y) / 12.4; return u * u + v * v > 1; } });
      if (k === 'helm_cloth1') on('helm', q => { for (let v = Math.round(y) - 11; v < y + 9; v++) for (let u = 40; u < 56; u++) if (((u + v) % 6 === 0 || (u - v + 60) % 6 === 0) && Math.hypot((u - 47.5) / 8.4, (v - y) / 12.4) < 1) q.px(u, v, (u + v) % 6 || (u - v + 60) % 6 ? '#6d6478' : '#c3b8cc', 1, 1); }, { line: false }); return on('', q => face(q, 16, 40), { line: false });
    }
    if (sits) {
      const top = /crown|king$|chair|mass|bell/.test(k), a = top ? 0.96 : 1.22, wreath = k === 'helm_crown3'; on('', q => head(q, HOOD)); on('', q => face(q, 0, 40), { line: false });
      return put('helm', 48, sits, wreath ? 37 : 40, a, wreath ? 0.6 : a, { tex: 0.4, cut: (x, y) => y > 39 && Math.abs(x - 47.5) < 9.6 });
    }
    on('', q => face(q, 13, 40, 41), { line: false });
    const a = 1.36, y0 = 59 - 29 * a; put('helm', 48, 29, 59, a, a, { tex: 0.4 }); const eyes = EYES[k] || []; for (const [x, y] of eyes.slice(0, 2)) on('', q => { const X = 48 + (x + 0.5 - 16) * a - 1.5; if (eyes[2]) dots(q, ['kkkkk', 'k...k', 'k...k', '.kkk.'], X - 1, y0 + y * a - 1, FACES); dots(q, ['eEe', 'eee'], X, y0 + y * a, FACES); }, { line: false });
  }

  const made = new Map();
  function sprite(a, b) {
    const e = all(a, b), k = SLOTS.map(n => look(e[n])).join('/'); let s = made.get(k); if (s) { made.delete(k); made.set(k, s); return s; }
    s = paint(e); s.k = k; s.url = s.c.toDataURL(); made.set(k, s); if (made.size > 8) made.delete(made.keys().next().value); return s;
  }

  /* ---------- where he stands ---------- */
  /* His plot at night: a stone, a cross, the fence, and the hole he dug himself. Dark on dark, so that he and the slots stay in front. Painted once; middle and
     lower edge belong to him, the sides repeat on a very wide page */
  const PW = 384, PH = 232; let place = null;
  function plot() {
    if (place) return place; const c = place = K.cv(PW, PH), g = c.getContext('2d'), r = MD.rng(1871), at = (n, m) => n + Math.floor(r() * (m - n)), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const Y = PH - 36, M = PW / 2, SKY = ['#130c12', '#181016', '#1e141c', '#251923', '#2d1f2a'], B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    // the sky is a little lighter behind him
    for (let y = 0; y < Y; y++) for (let x = 0; x < PW; x++) { const d = Math.hypot((x - M) / 1.5, y - Y + 40), v = 4.6 - d / 26; R(x, y, 1, 1, SKY[Math.max(0, Math.min(4, Math.floor(v + B[(y & 3) * 4 + (x & 3)] / 16)))]); }
    for (let i = 0; i < 34; i++) R(at(0, PW), at(4, Y - 70), 1, 1, i % 5 ? '#3d2f39' : '#5d4c55');
    const line = (pts, w, col) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [u, v] = pts[i], n = Math.max(Math.abs(u - a), Math.abs(v - b), 1); for (let k = 0; k <= n; k++) R(Math.round(a + (u - a) * k / n), Math.round(b + (v - b) * k / n), w, w, col); } };
    // hills, a chapel with somebody still up
    for (let x = 0; x < PW; x++) { const h = Math.round(16 + 7 * Math.sin(x / PW * 6.283 * 2 + 1) + 4 * Math.sin(x / PW * 6.283 * 5)); R(x, Y - h, 1, h, '#1b1219'); }
    R(52, Y - 38, 22, 24, '#1b1219'); for (let i = 0; i < 12; i++) R(52 + i, Y - 38 - i, 22 - i * 2, 1, '#1b1219'); R(46, Y - 50, 8, 36, '#1b1219'); for (let i = 0; i < 4; i++) R(46 + i, Y - 51 - i * 2, 8 - i * 2, 2, '#1b1219'); R(49, Y - 62, 2, 6, '#1b1219'); R(47, Y - 60, 6, 1, '#1b1219'); R(61, Y - 30, 3, 5, '#6a5130'); R(61, Y - 28, 3, 1, '#1b1219');
    // a tree that has given up. All of it stands between the slots and the frame, or outside
    line([[312, Y], [310, Y - 26], [314, Y - 52], [310, Y - 82]], 4, '#2a1e27'); line([[314, Y - 50], [328, Y - 72], [330, Y - 96]], 2, '#2a1e27'); line([[328, Y - 72], [344, Y - 80]], 1, '#2a1e27'); line([[311, Y - 64], [294, Y - 84], [289, Y - 86]], 2, '#2a1e27'); line([[294, Y - 84], [290, Y - 104]], 1, '#2a1e27'); line([[311, Y - 80], [318, Y - 106]], 1, '#2a1e27'); line([[311, Y - 34], [298, Y - 44]], 1, '#2a1e27'); R(310, Y - 50, 1, 48, '#3d2f39'); R(310, Y - 78, 1, 24, '#3d2f39');
    // the fence
    for (let x = 3; x < PW; x += 9) { const t = (x * 7) % 5 ? 0 : 3; R(x, Y - 24 + t, 2, 26 - t, '#140d13'); R(x, Y - 24 + t, 1, 24 - t, '#33262f'); R(x, Y - 27 + t, 1, 3, '#33262f'); } R(0, Y - 19, PW, 2, '#140d13'); R(0, Y - 20, PW, 1, '#33262f'); R(0, Y - 5, PW, 2, '#140d13');
    // the ground: earth in bands, grass along the edge, clods
    for (let y = Y; y < PH; y++) for (let x = 0; x < PW; x++) { const v = 3.3 - (y - Y) / 14 - Math.abs(x - M) / 120 + B[(y & 3) * 4 + (x & 3)] / 16; R(x, y, 1, 1, ['#171015', '#1f151a', '#281b20', '#312226'][Math.max(0, Math.min(3, Math.floor(v)))]); }
    for (let x = 0; x < PW; x += at(2, 6)) { const h = at(1, 5); R(x, Y - h, 1, h + 1, x % 3 ? '#26302b' : '#303d34'); } for (let i = 0; i < 70; i++) { const x = at(0, PW), y = at(Y + 4, PH - 3); R(x, y, at(2, 5), 1, '#3d2c2d'); R(x, y + 1, 3, 1, '#140d12'); }
    // two neighbours
    const stone = (x, w, h, s) => { for (let j = 0; j < h; j++) { const q = j < 5 ? [5, 3, 2, 1, 1][j] : 0; R(x + q, Y + 4 - h + j, w - q * 2, 1, '#372a32'); R(x + q, Y + 4 - h + j, 2, 1, '#4b3b43'); R(x + w - q - 3, Y + 4 - h + j, 3, 1, '#271c24'); } R(x + 5, Y + 4 - h, w - 10, 1, '#4b3b43'); for (let k = 0; k < s; k++) R(x + 6, Y + 14 - h + k * 4, w - 13 - k % 2 * 3, 1, '#231820'); R(x - 2, Y + 3, w + 4, 2, '#1a1116'); };
    stone(M - 74, 26, 46, 3); stone(18, 22, 34, 2); stone(M + 128, 20, 28, 2); R(M + 47, Y - 40, 6, 45, '#372a32'); R(M + 38, Y - 31, 24, 6, '#372a32'); R(M + 47, Y - 40, 2, 45, '#4b3b43'); R(M + 38, Y - 31, 24, 1, '#4b3b43'); R(M + 51, Y - 25, 2, 30, '#271c24'); R(M + 38, Y - 26, 24, 1, '#271c24');
    // and on the cross, where every width of the page shows him, somebody who can wait
    const crow = (rows, x, y, pal) => rows.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (pal[l[i]]) R(x + i, y + j, 1, 1, pal[l[i]]); }); crow(['...kkk....', '..kkeKbb..', '..kkkk....', '.Kkkkk....', 'Kkkkkkk...', 'kkkkkkk...', '.kkkkk....', 'kk.l.l....', 'k..l.l....'], M + 46, Y - 49, { k: '#0d080c', K: '#4b3b43', e: '#8d7a56', b: '#5d4c3f', l: '#0d080c' });
    // his own: the hole, and what came out of it
    for (let j = 0; j < 13; j++) { const x = M + 50 - j, w = 58 + (j >> 1); R(x, PH - 18 + j, w, 1, '#0b0609'); if (j < 3) R(x, PH - 18 + j, w, 1, ['#4a3733', '#382827', '#22171a'][j]); R(x - 1, PH - 18 + j, 1, 1, '#4a3733'); } for (let j = 0; j < 17; j++) { const w = Math.round(12 + j * 2.3), x = M + 130 - (w >> 1); R(x, PH - 26 + j, w, 1, '#332423'); R(x, PH - 26 + j, w >> 2, 1, '#46332f'); R(x + w - (w >> 2), PH - 26 + j, w >> 2, 1, '#231819'); } for (let i = 0; i < 26; i++) R(M + 114 + at(0, 34), PH - 22 + at(0, 13), 2, 1, i % 2 ? '#523d38' : '#231819');
    // what his lantern makes of the ground
    for (let y = PH - 24; y < PH - 3; y++) for (let x = M - 76; x < M; x++) { const d = Math.hypot((x - M + 38) / 34, (y - PH + 12) / 9); if (d < 1 && B[(y & 3) * 4 + (x & 3)] / 16 > d * 0.8 + 0.1) R(x, y, 1, 1, d < 0.5 ? '#2b3c38' : '#26302d'); }
    return c;
  }
  /* him in it, for sheets */
  function scene(e) { const s = sprite(e), c = K.cv(W + 48, H + 12), x = c.getContext('2d'); x.drawImage(plot(), PW / 2 - W / 2 - 24, PH - H - 12, W + 48, H + 12, 0, 0, W + 48, H + 12); x.drawImage(s.c, 24, 8); return c; }

  let back = '';
  /* whole device pixels: 2 to one of his on a plain screen, 3 to 5 on a phone. The two columns of slots beside him, the frame and a scroll bar need 176 */
  function html(e, width) {
    if (!MD.SpriteKit || !MD.Icons || !MD.WeaponArt) return ''; const d = root.devicePixelRatio || 1, n = Math.max(1, Math.floor(MD.clamp((width || 400) - 176, W, 2 * W) * d / W + 0.01)) / d; now = e;
    if (!back) back = plot().toDataURL(); const px = v => +(v * n).toFixed(3) + 'px';
    return '<i class="doll-back" style="background-image:url(' + back + ');--n:' + n + 'px;background-size:' + px(PW) + ' ' + px(PH) + '"></i><img alt="" src="' + sprite(e).url + '" style="width:' + px(W) + ';height:' + px(H) + '">';
  }

  /* ---------- the flash ---------- */
  let now = null, last = null, on = null;
  const calm = () => { const p = MD.Meta && MD.Meta.save && MD.Meta.save.prefs; return !!(p && p.reducedMotion) || !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches); };
  /* the new things in bare light: all of it, then every other pixel, then every fourth */
  const STEPS = [() => true, (i, j) => (i + j) % 2, (i, j) => i % 2 && j % 2];
  function frames(s, fresh) {
    return STEPS.map(hit => {
      const c = MD.SpriteKit.cv(W, H), x = c.getContext('2d'); x.drawImage(s.c, 0, 0); x.fillStyle = '#fff3d6'; for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) if (fresh.has(s.own[k]) && hit(i, j)) x.fillRect(i, j, 1, 1); return c.toDataURL();
    });
  }
  /* whatever was going on, the picture ends as what he wears now */
  function settle(img) { clearInterval(on); const u = sprite(now).url; if (img.getAttribute('src') !== u) img.src = u; }
  function flash(img, fresh) {
    const l = frames(sprite(now), fresh); let i = 0;
    const next = () => { if (img.isConnected && i < l.length) return void (img.src = l[i++]); settle(img); }; next(); on = setInterval(next, 80);
  }
  const still = () => { last = null; };
  function dress(host) {
    const img = host.querySelector('.doll-fig img'), was = last; if (!img || !now) return still(); const cur = last = SLOTS.map(n => (now[n] ? String(now[n].uid) : ''));
    if (!was) return; const other = cur.map((id, i) => id !== was[i]); if (other.some(Boolean)) settle(img); const fresh = new Set(cur.map((id, i) => (id && other[i] ? i + 1 : 0)).filter(Boolean)); if (fresh.size && !calm()) flash(img, fresh);
  }
  MD.Doll = { html, dress, still, sprite, scene, W, H, slots: SLOTS, weapons: Object.keys(HOLD), offhands: Object.keys(KEEP).concat('lantern') };
})(typeof window !== 'undefined' ? window : globalThis);
