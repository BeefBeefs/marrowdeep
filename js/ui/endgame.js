/* Marrowdeep, the last door on screen: the tab with its picture and the six landings, and the words the HUD and the tombstone borrow for them.
   js/endgame.js knows the rules; panels.js, hud.js and guide.js ask for the pieces through MD.EndgameUI. Styles: css/endgame.css. Test: tools/endgame-ui-test.js.
   The door is painted once per state into a canvas without light in it, then lit pixel by pixel a few times a second, so that the lamps can breathe. */
(function (root) {
  'use strict';
  const MD = root.MD, G = MD.Endgame, D = MD.DATA, K = MD.SpriteKit, F = MD.PixelFont; if (!G) return;
  const UI = () => MD.UI, esc = s => MD.esc(String(s)), fmt = n => MD.fmt(n), L = G.landings, LAST = L[L.length - 1], KEEPERS = L.filter(l => !l.last), cfg = D.endgame, EU = MD.EndgameUI = {};
  const rep = () => (MD.Meta.save.exh ? MD.Meta.save.exh.level : 0), tried = l => (G.state().tried || {})[l.id] || 0, NUM = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], num = n => NUM[n] || fmt(n);
  const times = n => (n === 1 ? 'once' : n === 2 ? 'twice' : num(n) + ' times'), low = s => s.replace(/^The /, 'the ').replace(/^Whoever /, 'whoever '), foe = l => D.enemies[l.who] || { name: 'Somebody' };
  /* met: fought, or told by him to go away */
  const known = l => G.drawn(l.id) || tried(l) > 0 || (MD.Meta.save.beasts || {})[l.who] > 0, name = l => (known(l) ? foe(l).name : 'Somebody');
  EU.known = known; EU.nameOf = name;

  /* ================= words ================= */
  /* what he wants, and what you have of it. why: 'rep', 'bolts' or 'dress' */
  EU.wants = (l, why) => (why === 'dress' ? 'Wants ' + num(cfg.dress) + ' worn pieces of relic grade or better, level ' + cfg.dressLvl + ' and up. You wear ' + num(G.dressed()) + '.' : why === 'bolts' ? 'Wants all ' + num(KEEPERS.length) + ' bolts drawn. So far: ' + num(shut().n) + '.' : 'Wants reputation ' + l.rep + '. You have ' + rep() + '.');
  const shut = () => { const n = KEEPERS.filter(l => G.drawn(l.id)).length; return { n, all: n === KEEPERS.length }; };
  /* under the bar of whoever it is: a few words each, since it says something every few seconds */
  const VERSE = ['Second verse, louder', 'Third verse, same as the second', 'Somebody has found the pedals', 'From the top', 'They have stopped using words'], SEAM = ['He unpicks a seam of you', 'There goes the lining', 'Another seam', 'You are mostly pins now', 'He is down to the buttons'], RENT = ['Rent is due', 'Rent is due again', 'And the arrears', 'She is charging for the corridor', 'There is a fee for the fee'];
  EU.act = (act, n) => { const pick = l => l[Math.min(n || 1, l.length) - 1]; return act === 'queue' ? n > 1 ? 'Next two, please' : 'He waves two through' : act === 'unpick' ? pick(SEAM) : act === 'louder' ? pick(VERSE) : act === 'mark' ? 'He marks the spot. You are on it' : act === 'marked' ? 'That was what the cross was for' : act === 'rent' ? RENT[((n || 1) - 1) % RENT.length] : act === 'letgo' ? 'Nobody is holding on to him now' : ''; };
  EU.phase = n => (n === 2 ? 'Everybody you were gets up. Them first' : n === 3 ? 'The lantern goes out' : '');
  EU.knock = n => Array(Math.max(1, Math.min(3, n))).fill('Knock').join('. ');
  /* what a keeper does, for the bestiary */
  EU.ways = { queue: 'Waves two more in, twice', unpick: 'Unpicks your armour, a seam at a time', louder: 'Hits harder with every verse', mark: 'Marks the floor, then hits the mark', rent: 'Takes a share of your life, regularly', knock: 'Knocks three times. The third one is you' };
  EU.wayOf = id => { const l = L.find(q => q.who === id); return l ? EU.ways[l.act] || '' : ''; };
  /* the things they leave say who from */
  EU.leftBy = it => { const u = it && it.unique && MD.Items.uniques[it.unique]; if (!u || !u.gift) return ''; const l = L.find(q => q.gift === it.unique); return l ? 'Left by ' + low(foe(l).name) : 'Left behind'; };
  /* the sign over a landing: the first time nobody has told you who it is */
  EU.sign = l => ({ title: l.place, sub: 'Floor ' + l.floor + '. ' + (l.last ? 'Something is knocking' : known(l) ? foe(l).name + (l.id === 'choir' ? ' are in' : ' is in') : 'Somebody is on the door') });
  EU.bolted = l => { const p = l.down.split(/(?<=\.)\s+/); return { title: p[0].replace(/\.$/, ''), sub: p.slice(1).join(' ') }; };
  EU.ruleTip = r => '<h3>' + esc(r.name) + '</h3><p>' + esc(r.desc) + (r.pay && !/marrow/.test(r.desc) ? ' ' + r.pay + '% more marrow.' : '') + '</p><p>A house rule. Every ten floors down here have their own, and they change with every life.</p>';
  const STONE = { doorman: 'Was not on the list. Asked to see the list.', tailor: 'Measured for something. Told it would be ready later.', choir: 'Came for the singing. Was asked to leave by all of it.', surveyor: 'Is not here, according to the plans.', landlady: 'Came about the room. References to follow.' };
  EU.epitaph = s => (s.won ? 'Knocked three times. Somewhere above, somebody stopped digging.' : s.turned.why === 'dress' ? 'Got as far as the door. Underdressed.' : s.turned.why === 'bolts' ? 'Found the last door. Found the bolts, too.' : STONE[s.turned.id] || 'Knocked. Did not know the knock.');
  EU.foot = s => (s.won ? 'Got to the bottom of it, floor ' : 'Turned away on floor ') + s.floor;
  /* the block on the tombstone page */
  EU.summary = function (s) {
    if (s.won) return '<div class="end-s won"><h4>' + (s.won > 1 ? 'The bottom, again' : 'That was the bottom') + '</h4><p>It has stopped knocking. ' + (s.won > 1 ? 'You have seen to it ' + times(s.won) + ' now.' : 'You will want to sit down for a moment.') + '</p><button type="button" class="btn small" data-h="go" data-v="door">See the door</button></div>';
    const l = s.turned && G.get(s.turned.id); if (!l) return ''; const b = MD.Meta.buryHint ? MD.Meta.buryHint() : null, less = MD.Meta.lastDoor();      // the other way to a better reputation, once it is worth it
    return '<div class="end-s"><h4>Turned away at ' + esc(l.place.replace(/^T/, 't')) + '</h4><p>' + esc(s.turned.say) + '</p><p class="end-w">' + esc(EU.wants(l, s.turned.why)) + (less > 0 ? ' ' + num(less).replace(/^./, q => q.toUpperCase()) + ' more would do. ' + G.where() : '') + '</p><button type="button" class="btn small" data-h="go" data-v="door">See the door</button>' + (b && b.good ? '<p class="end-b" style="margin-top:9px">' + esc(b.say) + '</p><button type="button" class="btn small" data-h="go" data-v="burial">Burial</button>' : '') + '</div>';
  };

  /* ================= small pictures for the stylesheet ================= */
  (function () {
    const px = (rows, pal) => { const w = Math.max(...rows.map(r => r.length)), c = K.cv(w * 4, rows.length * 4), g = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((q, x) => { if (pal[q]) { g.fillStyle = pal[q]; g.fillRect(x * 4, y * 4, 4, 4); } })); return 'url(' + c.toDataURL() + ')'; }, set = (n, v) => document.documentElement.style.setProperty('--px-' + n, v), I = '#0e080b';
    set('tag', px(['..iiiiii.', '.ibbbbbbi', 'ibiibbbbi', 'ibiibddbi', '.ibbbbbbi', '..iiiiii.'], { i: I, b: '#e8cf9a', d: '#8a5a38' }));
    set('ok', px(['......ii.', '.....iggi', 'ii..iggi.', 'iggiggi..', '.igggi...', '..igi....', '...i.....'], { i: I, g: '#8ff0d2' })); set('no', px(['.i...i.', 'iri.iri', '.iriri.', '..iri..', '.iriri.', 'iri.iri', '.i...i.'], { i: I, r: '#f08468' }));
    const hook = ['.iiiii.', 'ihhhsii', 'ihiiisi', 'ihiiisi', 'ihhssii', '.iiiii.', '..ihi..', '..isi..'], IRONS = { i: I, h: '#a7a1ab', s: '#6a626e' }; set('chain', px(hook, IRONS)); set('chain2', px(hook.map(r => [...r].reverse().join('')), IRONS));
  })();

  /* ================= the bolts: one from each landing, and each a little like whoever drew it shut ================= */
  const BRASS = '#c8963e', IRON = '#6d6772', STEEL = '#aeb4c2', bits = {}, bit = (k, w, h, fn) => bits[k] || (bits[k] = K.flat(K.draw(w, h, fn)));
  const PLATE = [BRASS, '#7d3340', '#3d7f70', '#8a8f98', '#5c4470'];
  const BW = 58, BH = 13, SLIDE = 17;
  const bar = i => bit('bar' + i, BW, BH, p => {
    const y = 4, h = 5, body = (c, o) => p.rect(1, y, 54, h, c, Object.assign({ bevel: 2, sheen: 0.7 }, o));
    if (i === 0) { body(BRASS); p.ellipse(9, 6.5, 4.6, 4.6, '#e0b45a', { bevel: 4, sheen: 0.9 }); p.px(8, 5, '#6a4418', 2, 3); }                                                 // polished, with a round knob
    else if (i === 1) { p.poly([[1, 5], [50, y], [57, 6.5], [50, 9], [1, 8]], STEEL, { bevel: 2, sheen: 1 }); p.rect(4, 5, 5, 2, '#2a1b20', { bevel: 0 }); for (let x = 13; x < 25; x += 2) p.line([[x, 3], [x + 2, 10]], 1, x % 4 === 1 ? '#c23b3b' : '#e2695c'); p.line([[14, 10], [12, 12], [7, 11]], 1, '#c23b3b'); }      // a needle, still threaded
    else if (i === 2) { body('#4f9d88'); p.ellipse(5, 6.5, 4.5, 6, '#66bda4', { bevel: 3, sheen: 0.8 }); p.ellipse(4, 6.5, 2, 3.6, '#12221f', { bevel: 0 }); for (const x of [16, 24, 32, 40]) p.px(x, 5, '#143029', 4, 2); }        // an organ pipe
    else if (i === 3) { body('#d8d0c4', { sheen: 0.2 }); for (let x = 9; x < 55; x += 12) p.rect(x, y, 6, h, '#c03a34', { bevel: 2 }); p.poly([[1, 6.5], [5, 3], [9, 6.5], [5, 10]], BRASS, { bevel: 2 }); }                         // a surveyor's rod
    else { body('#8b7bb0', { dark: 0.4 }); p.ellipse(6, 6.5, 5.2, 5.2, '#a08fc6', { bevel: 3 }); p.ellipse(6, 6.5, 2.2, 2.2, '#170f1c', { bevel: 0 }); p.rect(49, 8, 2, 4, '#8b7bb0', { bevel: 1 }); p.rect(53, 8, 2, 4, '#8b7bb0', { bevel: 1 }); }     // the spare key
  });
  const plate = i => bit('plate' + i, 38, 15, p => { p.rect(1, 1, 36, 13, PLATE[i], { bevel: 3, dark: 0.5 }); for (const q of [[3, 3], [33, 3], [3, 10], [33, 10]]) { p.px(q[0], q[1], '#150c10', 2, 2); p.px(q[0], q[1], '#d9cfd6'); } });
  const loops = i => bit('loops' + i, 38, 15, p => { for (const x of [9, 24]) p.rect(x, 2, 5, 11, IRON, { bevel: 2, sheen: 0.5, light: i % 2 ? 0.2 : 0 }); });
  const socket = () => bit('socket', 13, 15, p => { p.rect(1, 1, 11, 13, IRON, { bevel: 3 }); p.rect(1, 4, 8, 7, '#0b0608', { bevel: 0 }); });
  /* one bolt on its own bit of door. slid: 0 shut, 1 drawn. For the plaques and the sign that says so */
  EU.bolt = function (c, i, slid) {
    const w = 78, h = 19, s = Math.round(slid * SLIDE); if (c._b === i + '/' + s && c.width === w) return; c._b = i + '/' + s; c.width = w; c.height = h; const g = c.getContext('2d');
    g.drawImage(bit('back', w, h, p => { const n = K.noise(9); p.rect(1, 1, 62, 17, '#4d3024', { bevel: 1, tex: (x, y) => n(x >> 3, y) }); p.px(31, 2, '#1c100e', 1, 15); p.rect(63, 1, 14, 17, '#5a4a54', { bevel: 3, tex: (x, y) => n(x, y) * 0.8 }); }), 0, 0);
    g.drawImage(plate(i), 24, 2); g.drawImage(socket(), 63, 2); g.save(); g.beginPath(); g.rect(1, 0, 71, h); g.clip(); g.drawImage(bar(i), 17 - s, 3); g.restore(); g.drawImage(loops(i), 24, 2);
  };

  /* ================= the door ================= */
  const H = 172, TOP = 24, SILL = 144, HALF = 55, BY = [37, 56, 75, 109, 128], BOX = 90;      // where its parts are, in art pixels; x counts from the middle
  const hex = K.hex, INK = hex('#0e080b'), BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const leaf = () => bit('leaf', HALF * 2 + 2, SILL - TOP + 2, p => {
    const n = K.noise(23), w = HALF * 2, h = SILL - TOP, at = [0, 21, 43, 66, 89, w];
    for (let i = 0; i < 5; i++) { const x = at[i] + 1, q = at[i + 1] - at[i], kx = x + q * 0.55, ky = 18 + (i * 47) % 84; p.rect(x, 1, q, h, ['#6a422c', '#5c3826', '#704832', '#5a3826', '#654030'][i], { bevel: 2, tex: (a, b) => { const d = Math.hypot((a - kx) * 1.2, (b - ky) * 0.5); return n(Math.floor(a + 3 / (1 + d * 0.5)), b >> 4) * 0.75 + n(a, b) * 0.18 + (d < 1.8 ? -1 : 0); } }); p.px(x + 3 + i * 2, 1, '#24140f', 1, 5 + i * 3); p.px(x + q - 5, h - 8 - i * 2, '#24140f', 1, 9 + i * 2); }
    // two strap hinges from the left, spear ends, and a plate along the bottom that has been knocked on from the other side
    for (const y of [10, 104]) { p.poly([[1, y], [34, y + 1], [38, y - 2], [46, y + 4], [38, y + 10], [34, y + 7], [1, y + 8]], IRON, { bevel: 3, sheen: 0.4, tex: (a, b) => n(a, b) * 0.4 }); for (const x of [6, 17, 28]) { p.px(x, y + 3, '#150c10', 3, 3); p.px(x, y + 3, '#d0c8d2', 2, 2); } p.rect(1, y - 2, 4, 12, '#827b88', { bevel: 2, sheen: 0.5 }); }
    p.rect(2, h - 12, w - 2, 12, '#57505c', { bevel: 3, tex: (a, b) => n(a >> 1, b) * 0.6 }); for (const x of [6, 28, 78, 102]) { p.px(x, h - 9, '#150c10', 2, 2); p.px(x, h - 9, '#c9c1cb'); } for (const [x, y] of [[48, h - 7], [55, h - 6], [62, h - 7]]) p.ellipse(x, y, 3, 3, '#7d7684', { bevel: 3, sheen: 0.7 });
    // the number
    p.rect(12, 23, 25, 13, BRASS, { bevel: 2, dark: 0.15, sheen: 0.4 }); F.write(String(cfg.bottom), 'small', 17, 26, (x, y) => p.px(x, y, '#24120a'));
    // the knocker: a hand on its way down
    p.ellipse(24, 43, 5, 4, BRASS, { bevel: 3, sheen: 0.6 }); p.rect(20, 44, 9, 7, '#dba84a', { bevel: 3, sheen: 0.6 }); p.blob([[17, 51], [31, 51], [32, 60], [28, 64], [19, 64], [16, 59]], '#e3b65c', { bevel: 5, sheen: 0.6 }); p.limb(17, 53, 13, 59, 2, 1.8, '#d9a64a', { bevel: 2, sheen: 0.4 });
    for (const [x, l] of [[18, 5], [22, 7], [26, 7], [30, 5]]) p.limb(x, 61, x + (x - 24) * 0.12, 62 + l, 2, 1.7, '#e3b65c', { bevel: 2, sheen: 0.5 }); for (const x of [20, 24, 28]) p.px(x, 60, '#6e4718', 1, 5); p.ellipse(24, 74, 4, 3, '#8d8290', { bevel: 3, sheen: 0.8 });
  });
  const box = up => bit('box' + up, 40, 16, p => { p.rect(1, 1, 38, 14, BRASS, { bevel: 3, sheen: 0.6 }); p.rect(4, 4, 32, 8, up ? '#070405' : '#d9a64a', { bevel: up ? 0 : 2, sheen: 0.4 }); if (up) p.rect(4, 3, 32, 2, '#e8c070', { bevel: 1 }); else { p.px(5, 12, '#4a2c10', 30, 1); F.write('Letters', 'small', 20 - Math.ceil(F.width('Letters', 'small') / 2), 4, (x, y) => { if (y < 12) p.px(x, y, '#24120a'); }); } if (up) for (const x of [2, 37]) p.px(x, 7, '#4a2c10', 1, 2); });
  const spade = () => bit('spade', 26, 78, p => { p.limb(20, 8, 9, 52, 1.8, 1.8, '#8a6040', { bevel: 2 }); p.rect(15, 3, 11, 4, '#6e4a30', { bevel: 2 }); p.poly([[4, 49], [15, 52], [14, 68], [7, 76], [1, 66]], '#9b9aa3', { bevel: 4, sheen: 0.7 }); p.px(5, 66, '#4a3830', 6, 5); });
  const lamp = () => bit('lamp', 15, 30, p => { p.rect(6, 1, 3, 6, IRON, { bevel: 1 }); p.poly([[2, 11], [7.5, 6], [13, 11]], IRON, { bevel: 2, sheen: 0.4 }); p.rect(3, 11, 9, 12, '#2a1a14', { bevel: 0 }); p.rect(2, 11, 2, 13, IRON, { bevel: 1 }); p.rect(11, 11, 2, 13, IRON, { bevel: 1 }); p.rect(1, 23, 13, 3, IRON, { bevel: 2 }); });

  /* everything but the light. st: { slid: [0..1 x5], tried, won, up: is the letter box open } */
  function build(W, st) {
    const c = K.cv(W, H), g = c.getContext('2d'), cx = W >> 1, n = K.noise(77), im = g.createImageData(W, H), A = im.data, r = MD.rng(4021), put = (x, y, q, k) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; A[i] = q[0] * k; A[i + 1] = q[1] * k; A[i + 2] = q[2] * k; A[i + 3] = 255; };
    /* one stone: worn corners, a lit edge above and to the left, a dark one below */
    const TONE = ['#6a5866', '#5d4d5e', '#75606a', '#64545a', '#574a5c'].map(hex), MOSS = hex('#4f7a5c'), stone = (x0, y0, w, h, q, moss, seed) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ax = Math.min(x, w - 1 - x), ay = Math.min(y, h - 1 - y), X = x0 + x, Y = y0 + y; if (ax + ay < 1) { put(X, Y, INK, 1.2); continue; } const v = n(X + seed, Y) * 0.09 + n((X >> 2) + seed, Y >> 1) * 0.13; let k = 0.92 + v, col = q; if (!y || !x) k += 0.28; else if (y === h - 1 || x === w - 1) k -= 0.34; else if (y === 1) k += 0.1; if (moss && n(X >> 1, Y >> 2) + (Y / H) * 0.9 > 1.0 && (X + Y & 1 || n(X, Y) > 0)) col = MOSS; put(X, Y, col, k); } };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(x, y, INK, 1.4);
    for (let y = -5, row = 0; y < SILL; y += 15, row++) for (let x = cx - 220 - (row % 2) * 13 - r.int(0, 6); x < W;) { const w = r.int(19, 33); if (x + w > 0) stone(x, y, w - 1, 14, TONE[r.int(0, 4)], true, row * 7 + x); x += w; }
    // the frame: great blocks either side and one slab across the top, with a request cut into it
    for (const side of [-1, 1]) for (let y = TOP, i = 0; y < SILL; i++) { const h = Math.min(SILL - y, i % 2 ? 19 : 25), w = i % 2 ? 15 : 20; stone(side < 0 ? cx - HALF - w : cx + HALF, y, w, h - 1, hex(i % 2 ? '#8b7a80' : '#7f6f78'), true, i * 31 + side * 5 + 9); y += h; }
    stone(cx - 78, 4, 156, TOP - 5, hex('#8f7d82'), false, 3); for (const [x, y, l] of [[cx - 52, 5, 6], [cx + 53, 12, 8]]) for (let i = 0; i < l; i++) put(x + (i >> 1) + (n(i, x) > 0 ? 1 : 0), y + i, INK, 1.6);
    const say = 'Please do not knock', sx = cx - (F.width(say, 'small') >> 1); F.write(say, 'small', sx, 10, (x, y) => { put(x, y + 1, hex('#c4b0ac'), 1); }); F.write(say, 'small', sx, 10, (x, y) => put(x, y, INK, 1.6));
    // the floor: a sill, then flags that get larger towards you
    for (let y = SILL, row = 0; y < H; row++) { const h = [7, 6, 7, 9][row] || 9; for (let i = -9; i < 9; i++) { const u = 21 + row * 7, x0 = Math.round(cx + (i + (row % 2) / 2) * u), w = Math.round(u) - 1; if (row) stone(x0, y, w, h - 1, TONE[Math.abs(i * 3 + row) % 5], false, i * 5 + row * 11 + 60); } if (!row) stone(cx - 79, y, 158, h, hex('#978489'), false, 41); y += h; }
    // the mat
    const MAT = hex('#c09458'), MATL = hex('#4a2f24'), mat = st.won ? 'Welcome back' : st.slid.every(q => q >= 1) ? 'Oh' : 'Go away'; const half = Math.max(33, (F.width(mat, 'small') >> 1) + 6); for (let y = 0; y < 14; y++) { const w = half + (y >> 2); for (let x = -w; x <= w; x++) { const e = Math.min(w - Math.abs(x), y, 13 - y); if (e === 0 && (x + y & 1)) continue; put(cx + x, 153 + y, e === 2 ? MATL : MAT, 0.86 + n(x + 40, y) * 0.16 + (x & 1) * 0.08); } } F.write(mat, 'small', cx - (F.width(mat, 'small') >> 1), 156, (x, y) => put(x, y, hex('#1c0e0c'), 1));
    g.putImageData(im, 0, 0);
    const pic = (b, x, y) => g.drawImage(b, Math.round(x), Math.round(y));
    pic(leaf(), cx - HALF - 1, TOP - 1);
    // a stroke in the wood for each time he was sent away, in fives
    const marks = Math.min(30, st.tried); for (let i = 0; i < marks; i++) { const five = Math.floor(i / 5), k = i % 5, x = cx - 48 + (five % 3) * 13, y = TOP + 74 + (five > 2 ? 17 : 0) + (five % 2); g.fillStyle = '#d3a878'; if (k < 4) { g.fillRect(x + k * 2, y, 1, 7); g.fillStyle = '#24140f'; g.fillRect(x + k * 2 + 1, y + 1, 1, 7); } else for (let j = 0; j < 9; j++) g.fillRect(x - 1 + j, y + 6 - Math.floor(j * 0.6), 1, 1); }
    pic(box(st.up ? 1 : 0), cx - 20, BOX - 7);
    for (let i = 0; i < 5; i++) { const y = BY[i], s = Math.round(st.slid[i] * SLIDE), q = cx + HALF - 45; pic(plate(i), q + 4, y - 7); pic(socket(), cx + HALF, y - 7); g.save(); g.beginPath(); g.rect(0, 0, cx + HALF + 10, H); g.clip(); pic(bar(i), q - 3 - s, y - 6); g.restore(); pic(loops(i), q + 4, y - 7); }
    if (st.book) MD.GuestUI.mat(g, cx, SILL); for (const x of lampsAt(W)) pic(lamp(), x - 7, 44); if (st.won) pic(spade(), cx + HALF + 9, 72); if (st.snail) MD.SnailArt.tiny((x, y, q) => { g.fillStyle = q; g.fillRect(cx - 50 + x, SILL - MD.SnailArt.tiny.h + 4 + y, 1, 1); });
    return g.getImageData(0, 0, W, H).data;
  }
  const lampsAt = W => { const cx = W >> 1, d = Math.min(96, cx - 10); return [cx - d, cx + d]; };
  const FLAME = [['..o..', '..o..', '.oyo.', '.oyo.', 'oywyo', 'oywyo', '.oyo.'], ['.....', '.o...', '.oo..', '.oyo.', 'oywyo', 'oywyo', '.oyo.'], ['...o.', '..o..', '..oo.', '.oyo.', 'oywo.', 'oywyo', '.oyo.']], FC = { o: '#ff8a2e', y: '#ffc95a', w: '#fff3c8' };
  /* the light: two lamps, the dark between them, and what comes from under the door once nothing holds it */
  function light(c, W, A, o) {
    const g = c.getContext('2d'), im = g.createImageData(W, H), O = im.data, cx = W >> 1, lamps = lampsAt(W), glow = o.glow, AMB = [0.36, 0.33, 0.46], WARM = [1.2, 0.88, 0.56], COLD = [0.42, 1.25, 1.02], feet = [cx - 13 + o.shift, cx + 9 + o.shift];
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
      const b = BAYER[(y & 3) * 4 + (x & 3)], q = v => Math.floor(v * 7 + b) / 7; let w = 0, s = 0; for (let j = 0; j < 2; j++) { const dx = x - lamps[j], dy = (y - 62) * 0.92; w += o.lamp[j] / (1 + (dx * dx + dy * dy) / 2600); }
      if (glow > 0) {      // a fan on the flags, and a thin line up the side that is no longer held
        const dy = y - SILL, half = HALF - 2 + Math.max(0, dy) * 0.8, a = Math.abs(x - cx); if (dy >= -1) { if (a < half) s = (1.25 - dy * 0.034) * Math.min(1, (half - a) / 9); for (const f of feet) if (Math.abs(x - f - (f - cx) * dy * 0.02) < 5 + dy * 0.12) s *= 0.16; } else if (dy > -16 && a < HALF) s = 0.42 * (1 + dy / 16);
        s *= glow;
      }
      const edge = Math.min(1, 0.55 + Math.min(x, W - 1 - x) / 40), lw = q(Math.min(1.3, w)) * edge, ls = q(s);
      for (let k = 0; k < 3; k++) O[i + k] = Math.min(255, A[i + k] * (AMB[k] * edge + lw * WARM[k] + ls * COLD[k])); O[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    lamps.forEach((x, j) => FLAME[o.flame[j]].forEach((r, y) => [...r].forEach((ch, k) => { if (FC[ch]) { g.fillStyle = FC[ch]; g.fillRect(x - 2 + k, 57 + y, 1, 1); } })));
    if (glow > 0) { g.fillStyle = '#c8fff0'; g.globalAlpha = glow; for (let x = cx - HALF + 1; x < cx + HALF - 1; x++) if (!feet.some(f => Math.abs(x - f) < 5)) g.fillRect(x, SILL - 1, 1, 1); g.fillStyle = '#63d3b4'; for (let y = TOP + 2; y < SILL; y++) if (!BY.some(q => Math.abs(y - q) < 9) && (y * 7 % 5)) g.fillRect(cx + HALF - 1, y, 1, 1); g.globalAlpha = 1; }
    if (o.eyes) for (const x of [cx - 9, cx + 2]) { g.fillStyle = o.blink ? '#1c4a40' : '#a6f0da'; g.fillRect(x + o.look, BOX - (o.blink ? -1 : 1), 6, o.blink ? 1 : 4); if (!o.blink) { g.fillStyle = '#e8fff6'; g.fillRect(x + o.look, BOX - 1, 6, 1); g.fillStyle = '#0b2a24'; g.fillRect(x + 2 + o.look * 2, BOX, 2, 3); } }
  }

  /* ---------- on the page ---------- */
  const quiet = () => { const p = UI().prefs(); return p.reducedMotion || root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches; };
  let pic = null, slid = null, T = 0, timer = 0; const snail = () => !!MD.SnailArt && MD.Snail.floor() >= cfg.bottom;      // he has got there as well
  const SEEN = 'door-bolts', target = () => KEEPERS.map(l => (G.drawn(l.id) ? 1 : 0));
  function paintDoor(dt) {
    const c = pic; if (!c || !c.isConnected || !c.parentNode.clientWidth) return; const k = MD.Skin.unit(), W = Math.min(340, Math.max(150, Math.floor(c.parentNode.clientWidth / k))), still = quiet(), want = target(), won = G.won() > 0; T += dt;
    if (!slid) { const n = MD.Meta.save.seenTips[SEEN] || 0; slid = want.map((q, i) => (q && (i < n || still) ? 1 : 0)); }
    // the ones drawn since he last looked go back while he does, one after the other
    const go = slid.findIndex((q, i) => want[i] && q < 1); if (go >= 0 && T > 0.7) { slid[go] = still ? 1 : Math.min(1, slid[go] + dt * 1.5); if (slid[go] >= 1) { MD.Meta.save.seenTips[SEEN] = slid.filter(q => q >= 1).length; if (!still && MD.Audio) MD.Audio.play('boltback'); } } slid.forEach((q, i) => { if (!want[i]) slid[i] = 0; });
    const all = slid.every(q => q >= 1), tick = Math.floor(T * 6), t = T % 13, up = all && (still || t > 6 && t < 10), st = { slid, won, up, tried: L.reduce((n, l) => n + tried(l), 0), snail: snail(), book: MD.GuestUI ? MD.GuestUI.key() : '' }, key = [W, slid.map(q => Math.round(q * SLIDE)), won, up, st.tried, st.snail, st.book].join();
    const key2 = key + (still ? '' : '/' + tick); if (c._drawn === key2 && c.width === W) return; c._drawn = key2; if (c._key !== key || !c._base) { c._key = key; c._base = build(W, st); }
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } c.style.width = W * k + 'px'; c.style.height = H * k + 'px';
    const f = j => still ? 1.1 : 1.1 + 0.1 * Math.sin(tick * 1.7 + j * 2.4) + 0.05 * Math.sin(tick * 3.1 + j), step = still ? 0 : [0, 0, 0, 1, 2, 2, 2, 1][Math.floor(T / 1.6) % 8];
    light(c, W, c._base, { lamp: [f(0), f(1)], flame: still ? [0, 0] : [tick % 3, (tick + 1 + (tick >> 2)) % 3], glow: all ? still ? 1 : 0.94 + 0.06 * Math.sin(tick) : 0, shift: step, eyes: up, blink: !still && t > 8 && t < 8.2, look: still ? 0 : t < 7.4 ? -1 : t < 8.6 ? 1 : 0 });
  }
  /* called after every repaint of the panel */
  EU.dress = function (box) {
    const c = box.querySelector('.end-pic canvas'); if (c && c !== pic) { pic = c; } if (c) paintDoor(0); const k = MD.Skin.unit();
    for (const b of box.querySelectorAll('canvas[data-bolt]')) { EU.bolt(b, +b.dataset.bolt, +b.dataset.on); b.style.width = b.width * k + 'px'; b.style.height = b.height * k + 'px'; }
  };
  /* somebody has opened the tab: the bolts wait a moment before they move */
  EU.shown = function () { slid = null; T = 0; if (!timer) timer = setInterval(() => { if (document.hidden) return; if (!MD.Panels || MD.Panels.active !== 'door') { clearInterval(timer); timer = 0; return; } paintDoor(quiet() ? 0.2 : 0.16); }, 160); };

  /* ================= the tab ================= */
  const good = (ok, s) => '<li class="' + (ok ? 'ok' : 'no') + '">' + s + '</li>', plain = s => '<li>' + s + '</li>';
  function gift(l) {
    const u = l.gift && MD.Items.uniques[l.gift]; if (!u) return ''; if (!known(l)) return plain('Leaves something behind, once a life'); const had = (G.state().gifts || []).includes(l.id), it = { unique: l.gift, rarity: 4, name: u.name };
    return '<li class="gift' + (had ? ' had' : '') + '"' + UI().tip('<h3 style="color:' + MD.RARITIES[4].color + '">' + esc(u.name) + '</h3><ul>' + MD.Stats.html(u.mods) + '</ul><p>' + esc(u.flavour) + '</p>') + '>Leaves <b>' + esc(low(it.name)) + '</b>, ' + (had ? 'and has, this life' : 'once a life. Not had yet') + '</li>';
  }
  function dressing() {
    const n = G.dressed(), SLOT = { weapon: 'Weapon', offhand: 'Off hand', helm: 'Helm', chest: 'Chest', gloves: 'Gloves', boots: 'Boots', belt: 'Belt', amulet: 'Amulet', ring1: 'First ring', ring2: 'Second ring' }, ICON = { weapon: 'sword', offhand: 'shield', ring1: 'ring', ring2: 'ring' };
    const cell = s => { const it = MD.Meta.equipped(s), ok = it && G.fine(it), why = !it ? 'nothing worn' : ok ? 'it counts' : it.rarity < 3 ? 'too plain' : 'level ' + it.ilvl + ', wants ' + cfg.dressLvl; return '<button type="button" class="cell px end-c ' + (!it ? 'void' : ok ? 'ok' : 'no') + '" data-act="go" data-v="gear" style="--c:' + (it ? MD.RARITIES[it.rarity].color : '#3d292e') + '" aria-label="' + esc(SLOT[s] + ': ' + (it ? UI().itemName(it) + ', ' : '') + why) + '"' + UI().tip('<h3>' + esc(it ? UI().itemName(it) : SLOT[s]) + '</h3><p>' + esc(why.charAt(0).toUpperCase() + why.slice(1)) + '.</p>') + '>' + (it ? '<img src="' + UI().itemUrl(it) + '" alt="">' : UI().icon(ICON[s] || s, 40, '#6b4d51')) + (it && MD.HUD && MD.HUD.notch ? MD.HUD.notch(it.rarity) : '') + '</button>'; };
    return '<div class="end-d"><h5>How you are dressed</h5><p>' + (n ? num(n).replace(/^./, q => q.toUpperCase()) : 'Nothing') + ' of what you wear would do. It wants ' + num(cfg.dress) + ': relic grade or better, level ' + cfg.dressLvl + ' and up. What a keeper left you always counts.</p><div class="end-cs">' + MD.SLOTS.map(cell).join('') + '</div>' +
      '<label class="tog"><input type="checkbox" data-change="formal"' + (G.formal() ? ' checked' : '') + '><span class="tog-box" aria-hidden="true"></span><span><b>Dress for the door</b><small>Auto-equip puts relics and better first, even when something plainer hits harder.</small></span></label></div>';
  }
  function landing(l, i) {
    const on = G.drawn(l.id), met = known(l), n = tried(l), r = rep(), b = shut(), facts = [good(r >= l.rep, 'Wants reputation ' + l.rep + ', you have ' + r)]; let last = '';
    if (l.last) { facts.push(good(b.all, 'Wants all ' + num(KEEPERS.length) + ' bolts drawn, ' + num(b.n) + (b.n === 1 ? ' is' : ' are')), good(G.dressed() >= cfg.dress, 'Wants you dressed for it')); last = dressing(); }
    if (n) facts.push(plain((l.last ? 'It has' : l.id === 'choir' ? 'They have' : l.id === 'landlady' ? 'She has' : met ? 'He has' : 'Has') + ' turned you away ' + times(n))); if (l.gift) facts.push(gift(l));
    const lore = on ? EU.bolted(l).sub : !n ? '' : !l.last || r < l.rep ? l.no : G.dressed() < cfg.dress ? l.shabby : '', state = l.last ? (G.won() ? 'Answered' : 'Still knocking') : on ? 'Bolt drawn' : 'Bolted';
    return ['l-' + l.id, '<article class="rite end-l' + (on ? ' has' : '') + (l.last ? ' last' : '') + (met ? '' : ' unmet') + '"><div class="end-f px"><img data-spr="' + l.who + '@80' + (met ? '' : '?') + '" alt=""></div><div class="end-t"><h4>' + esc(name(l)) + ' <span>floor ' + l.floor + '</span></h4><p>' + esc(l.place) + (lore ? '. ' + esc(lore) : '') + '</p><ul>' + facts.join('') + '</ul></div><div class="end-r">' + (l.last ? '' : '<canvas data-bolt="' + i + '" data-on="' + (on ? 1 : 0) + '" aria-hidden="true"></canvas>') + '<span class="abil-in">' + state + '</span></div>' + last + '</article>'];
  }
  EU.blocks = function (k) {
    const b = shut(), won = G.won(), st = G.state(), next = G.next(), out = [];
    const sub = won ? 'It is quiet behind it. You keep listening anyway.' : b.all ? 'Nothing is holding it any more but manners.' : 'It is at the bottom of the hole, on floor ' + cfg.bottom + ', and something behind it is knocking.';
    out.push(['head', k.head('The door', sub, '<div class="p-sum"><b>' + b.n + '</b><span>of ' + KEEPERS.length + ' bolts drawn</span></div>')]);
    const alt = 'A heavy door in a stone wall, with a letter box, a knocker in the shape of a hand and ' + num(KEEPERS.length) + ' bolts, ' + (b.n ? num(b.n) + ' of them drawn' : 'all of them shut') + (b.all ? '. There is light under it, and somebody is standing in the light' : '') + (snail() ? '. A snail is sitting on the step' : '') + (MD.GuestUI ? MD.GuestUI.alt() : '') + '. Over it is carved: please do not knock.';
    out.push(['pic', '<div class="end-pic"><canvas role="img" aria-label="' + esc(alt) + '"></canvas></div>']);
    if (won) out.push(['won', '<div class="end-won"><h4>It has stopped knocking</h4><p>You answered it after ' + esc(MD.fmtTime(st.wonAt)) + ' underground' + (won > 1 ? ', and have been back to make sure. That makes ' + num(won) + '.' : '. It was you. In hindsight you might have known the knock.') + ' The hole is still open, if you have nowhere to be.</p></div>']);
    if (MD.NoteUI) out.push(...MD.NoteUI.blocks());
    const books = MD.ErrandsUI ? MD.ErrandsUI.books() : ''; if (books) out.push(['books', books]); if (MD.GuestUI) out.push(...MD.GuestUI.blocks(k));
    out.push(['g-l', k.group('The way down', next && !next.last ? 'no shortcut goes past a shut bolt' : 'floor ' + L[0].floor + ' to ' + LAST.floor)]);
    if (next && rep() < next.rep && MD.Exhume.near() < 2) out.push(['rep', '<p class="fine">Reputation comes from being dug up. First be buried a few times, and earn sigils by it, in the Burial tab.</p>']); L.forEach((l, i) => out.push(landing(l, i))); return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
