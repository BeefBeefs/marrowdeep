/* Marrowdeep, the note in the coffin on screen. js/note.js keeps the line, this file only shows it. Styles: css/note.css. Test: tools/note-test.js.
   MD.NoteUI = { field() -> html for the box that asks before a burial, buried() -> what is on the paper goes in, blocks() -> for the page of the last door, dress(panel) after they are on the page,
     into(list, short) -> the pictures of the ending with the note among them, glimpse(g, x, y, big) -> folded, muddy, unread } */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, F = MD.PixelFont, N = MD.Note, C = MD.Cutscene; if (!N || !C || !C.kit) return;
  const U = MD.NoteUI = {}, Q = C.kit, { px, put, actor, cue, motes, at, ease, sfx, once } = Q, esc = s => MD.esc(String(s)), INK = '#33201c';

  /* ================= paper ================= */
  /* a sheet that has been folded twice and is torn along the edge. thirds: creases across, half: one along the middle */
  const PAPER = K.hex('#e9dabb'), LIT = K.hex('#fbf1da'), SHADE = K.hex('#c3a981'), EDGE = K.hex('#8f7450');
  function sheet(w, h, seed) {
    const n = K.noise(seed || 7), r = MD.rng(seed || 7), torn = len => { const l = []; let v = 1; for (let i = 0; i < len; i++) { if (r() < 0.3) v = MD.clamp(v + (r() < 0.5 ? -1 : 1), 0, 2); l.push(v); } return l; }, L = torn(h), R = torn(h), T = torn(w), B = torn(w);
    const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h && x >= L[y] && x < w - R[y] && y >= T[x] && y < h - B[x], cx = [Math.round(w / 3), Math.round(w * 2 / 3)], cy = Math.round(h / 2), c = K.cv(w, h), g = c.getContext('2d'), im = g.createImageData(w, h);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      if (!inside(x, y)) continue; const v = n(x, y), f = n(x >> 2, y >> 1), plane = ((x > cx[0]) + (x > cx[1]) + (y > cy)) & 1; let q = K.mix(PAPER, SHADE, plane ? 0.2 : 0.04);
      if (v > 0.86) q = K.mix(q, SHADE, 0.45); else if (f > 0.7) q = K.mix(q, SHADE, 0.16); if (x === cx[0] || x === cx[1] || y === cy) q = K.mix(q, SHADE, 0.55); else if (x === cx[0] + 1 || x === cx[1] + 1 || y === cy + 1) q = K.mix(q, LIT, 0.7);
      if (!inside(x - 1, y) || !inside(x, y - 1)) q = LIT; else if (!inside(x + 1, y) || !inside(x, y + 1)) q = EDGE; im.data[i] = q[0]; im.data[i + 1] = q[1]; im.data[i + 2] = q[2]; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c;
  }
  /* put together small. dirty: what a few years of ground do to it */
  const kept = {}, folded = dirty => kept[dirty] || (kept[dirty] = K.flat(K.draw(24, 17, p => {
    const n = K.noise(33); p.poly([[2, 4], [21, 1], [23, 13], [4, 16]], '#e4d3ae', { bevel: 2, tex: (x, y) => n(x, y) * 0.5 }); p.line([[3, 10], [22, 7]], 1, '#a98f68'); p.line([[3, 11], [22, 8]], 1, '#f6ead0'); p.line([[14, 2], [15, 7]], 1, '#b79c74');
    if (dirty) for (const [x, y, a, b, c] of [[5, 13, 5, 3, '#5a3d2e'], [19, 4, 4, 2.6, '#6a4a38'], [12, 9, 2.4, 1.6, '#7d5b43'], [21, 12, 3, 2, '#4a3228'], [9, 5, 1.4, 1.2, '#7d5b43']]) p.ellipse(x, y, a, b, c, { bevel: 1, clip: true, edge: false, tex: (q, z) => n(q, z) });
  })));
  U.glimpse = (g, x, y, big) => { if (!N.text() || N.read()) return; const c = folded(1), k = big || 1; g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(x), Math.round(y), c.width * k, c.height * k); };

  /* the paper under words that stand in the page. One picture for each panel, as large as the words need it */
  U.dress = function (panel) {
    const b = panel.querySelector('.slip-p'), t = panel.querySelector('.slip-t'); if (!b || !b.clientWidth) return; const k = MD.Skin.unit(), w = Math.max(20, Math.round(b.offsetWidth / k)), h = Math.max(12, Math.round(b.offsetHeight / k)), key = w + 'x' + h;
    if (panel._slip !== key) { panel._slip = key; panel.style.setProperty('--slip', 'url(' + sheet(w, h, 7).toDataURL() + ')'); } if (t && !t._on) wire(t);
  };

  /* ================= the question ================= */
  let draft = null;                                       // what he has typed so far. It outlives a no and a closed page, not another save
  const FEW = 15, left = () => { const n = N.MAX - N.letters(draft || '').length; return draft && n <= FEW ? n + ' left' : ''; };
  U.field = () => (!N.ask() ? '' : '<div class="slip" tabindex="-1"><label for="md-note"><b>Write a note to bury with you.</b></label><div class="slip-p"><textarea id="md-note" class="slip-t" rows="2" dir="auto" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="done" placeholder="' + esc(N.LINE) + '">' + esc(draft === null ? N.LINE : draft) + '</textarea><span class="slip-n" aria-hidden="true">' + left() + '</span></div></div>');
  U.buried = () => { const s = draft; draft = null; N.write(s === null ? N.LINE : s); };
  MD.bus.on('change', d => { if (/^(wipe|import|restore)$/.test(d && d.what || '')) draft = null; });
  function wire(t) {
    t._on = true; const box = t.closest('.slip'), done = () => box.focus({ preventScroll: true });      // puts the phone's keyboard away. Tab goes on from here, Escape is the panel's again
    const tidy = () => {
      let v = N.typed(t.value), to = t.selectionEnd; const over = N.letters(t.value).length - N.MAX;
      if (v !== t.value) { const a = N.letters(N.typed(t.value.slice(0, to))), b = t.value.slice(to); if (over > 0 && b && a.length > over) { const keep = a.slice(0, -over).join(''); v = N.typed(keep + b); to = keep.length; } else to = Math.min(to, v.length); t.value = v; t.setSelectionRange(to, to); }      // full: what is typed into the middle does not push the end out
      draft = v; const n = box.querySelector('.slip-n'), s = left(); if (n && n.textContent !== s) n.textContent = s;
    };
    /* the game has keys of its own, and Enter must not bury anybody */
    t.addEventListener('keydown', e => { if (e.key !== 'Tab') e.stopPropagation(); if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); done(); } }); t.addEventListener('keyup', e => e.stopPropagation());
    t.addEventListener('beforeinput', e => { if (/^insert(LineBreak|Paragraph)$/.test(e.inputType)) { e.preventDefault(); done(); } });
    t.addEventListener('input', e => { if (!e.isComposing) tidy(); }); t.addEventListener('compositionend', tidy);
    t.addEventListener('focus', () => { if (draft === null) t.select(); clearTimeout(gone); follow(t); }); t.addEventListener('click', () => { if (draft === null && t.selectionStart === t.selectionEnd) t.select(); });
    t.addEventListener('blur', () => { clearTimeout(gone); gone = setTimeout(drop, 400); });       // not at once: the page would move away under the finger that is on its way to the button
  }
  /* a phone's keyboard lies over the page without telling it. The paper and the two buttons under it stay in sight */
  let held = null, gone = 0; const VV = root.visualViewport;
  function follow(t) { held = t; if (VV) { VV.addEventListener('resize', show); show(); setTimeout(show, 350); } }
  function drop() { if (!held) return; const p = held.closest('.pnl'); if (p) p.style.paddingBottom = ''; document.body.classList.remove('writing'); held = null; if (VV) VV.removeEventListener('resize', show); }
  function show() {
    const t = held; if (!t || !t.isConnected) return; const p = t.closest('.pnl'), box = t.closest('.bury-a'); if (!p || !box) return; const hid = root.innerHeight - VV.height * VV.scale, last = box.lastElementChild; p.style.paddingBottom = hid < 120 ? '' : Math.round(hid) + 'px';
    const fit = () => {                                   // true: both are to be seen
      last.scrollIntoView({ block: 'nearest' });          // moves the page, and in most browsers also what can be seen of it
      const top = Math.max(p.getBoundingClientRect().top, VV.offsetTop), under = last.getBoundingClientRect().bottom + 8 - (VV.offsetTop + VV.height), room = t.getBoundingClientRect().top - 8 - top; p.scrollTop += under > 0 ? Math.min(under, Math.max(0, room)) : Math.min(0, room); const ask = box.querySelector('label'), over = ask ? ask.getBoundingClientRect().top - 8 - top : 0, slack = last.getBoundingClientRect().bottom + 8 - (VV.offsetTop + VV.height); if (over < 0 && slack < 0) p.scrollTop += Math.max(over, slack);      // the question too, if there is room for it
      return under <= Math.max(0, room) + 1;
    };
    if (!fit() && hid >= 120) { document.body.classList.add('writing'); fit(); }      // no room under the dungeon: it makes way until he has written
  }

  /* ================= on the page of the last door, once he has it back ================= */
  U.blocks = () => (N.read() ? [['slip', '<figure class="slip slip-d"><div class="slip-p"><p dir="auto">' + esc(N.text()) + '</p></div><figcaption>Your buried note</figcaption></figure>']] : []);

  /* ================= the ending ================= */
  /* after the hoods. The short one that follows a later win has it once at most, and first */
  U.into = (list, short) => { const i = list.indexOf('hoods') + 1; return short ? N.due() ? ['note'].concat(list) : list : N.due() || N.read() ? list.slice(0, i).concat('note', list.slice(i)) : list; };

  /* his words, as large as the sheet allows. The game's own letters if it has them all, else a typeface that knows more of the world. Returns { w, h, paint(g, x, y) } */
  const FONT = '"Alegreya Sans","Segoe UI",system-ui,sans-serif';
  function words(text, max, high) {
    const own = [...text].every(c => F.has(c, 'small')), g = K.cv(4, 4).getContext('2d'), wide = max > 200;
    const wrap = (wd, lim) => { const go = lim => { const out = []; let line = ''; for (let w of text.split(' ')) { const q = line ? line + ' ' + w : w; if (wd(q) <= lim) { line = q; continue; } if (line) out.push(line); line = ''; if (wd(w) > lim) for (const c of N.letters(w)) { if (line && wd(line + c) > lim && !/^[\p{Pe}\p{Pf}\p{Po}]/u.test(c)) { out.push(line); line = c; } else line += c; } else line = w; } if (line) out.push(line); return out; };
      const n = go(lim).length; let lo = lim; for (let m = lim - 4; m > lim * 0.5; m -= 4) { if (go(m).length > n) break; lo = m; } return go(lo); };      // no last word all by itself
    const sizes = own ? (wide ? [['tall', 2, 27], ['tall', 1, 15], ['small', 1, 11]] : [['tall', 1, 16], ['small', 1, 11]]) : (wide ? [26, 22, 18, 14] : [18, 16, 14, 12]).map(z => [null, z, Math.round(z * 1.25)]);
    let best = null; for (const [face, z, lh] of sizes) { const wd = face ? s => F.width(s, face) * z : s => { g.font = '700 ' + z + 'px ' + FONT; return g.measureText(s).width; }, l = wrap(wd, max); best = { l, face, z, lh, w: Math.ceil(Math.max(...l.map(wd))), h: l.length * lh, wd }; if (best.h <= high && l.length <= (wide ? 3 : 4)) break; }
    const { l, face, z, lh, w, h, wd } = best, rtl = /^[^\p{L}]*[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}]/u.test(text);
    return { w, h, lh, n: l.length, rtl, paint(g, x, y) { l.forEach((s, i) => { const X = Math.round(x + (w - wd(s)) / 2), Y = y + i * lh; if (face) F.write(s, face, 0, 0, (a, b) => px(g, INK, X + a * z, Y + b * z, z, z)); else { g.font = '700 ' + z + 'px ' + FONT; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.direction = rtl ? 'rtl' : 'ltr'; g.fillStyle = INK; g.fillText(s, X, Y + Math.round(z * 0.95)); } }); } };
  }
  const L = Q.life, COAT = '#6f5a57', hand = h => once('notehand' + h, () => K.flat(K.draw(46, h, p => {      // his own, from the elbow to the thumb on the paper
    const m = K.noise(11), n = (x, y) => m(x >> 1, y >> 1) * 0.45; p.limb(9, h + 12, 20, 34, 13, 9.5, COAT, { bevel: 8, tex: n, dark: 0.25 }); p.limb(17, 36, 24, 27, 10, 9, '#5b4851', { bevel: 4, tex: n }); p.blob([[17, 25], [22, 14], [33, 11], [40, 17], [38, 26], [29, 32], [20, 31]], '#a47c5c', { bevel: 6 }); p.limb(27, 18, 37, 7, 4.6, 3.8, '#b58a68', { bevel: 4 }); p.ellipse(38, 5.6, 2.2, 2, '#d9b793', { bevel: 1 });
  })));
  const OPEN = 3.1, FULL = OPEN + 2.2;                     // the sheet unfolds, and all of it is there to read
  C.SHOTS.note = {
    dur: FULL + 8.4, amb: [0.2, 0.2, 0.31], say: [[OPEN, 'Your buried note.']],
    init(S) {
      const { W, H } = S, cx = W >> 1, r = MD.rng(15), n = Math.round(MD.clamp((H - 40) / 52, 2, 9)); let last = -1; S.n = n; S.wall = Q.crypt(W + 12, H, 77); S.roots = L.roots(W + 24, Math.round(MD.clamp(H * 0.16, 26, 60)), 82, W / 17 | 0); S.p = []; S.men = [];
      for (let j = n - 1; j >= 0; j--) { const half = Math.ceil(cx / 74) + 1; for (let i = -half; i <= half; i++) { const x = cx + (i + (j & 1 ? 0.5 : 0)) * 74; if (x < -40 || x > W + 40 || !j && !i) continue; let k; do k = r.int(0, 7); while (k === last); last = k; r(); const b = r() * 6; if (j === 1 && i === -1) S.from = [x, H - 136]; else S.men.push({ x, y: H - 84 - j * 52, j, k, b }); } }      // the same crowd as in the picture before, one short
      if (!S.from) S.from = [cx - 37, H - 136]; const line = N.text() || N.LINE, w = Math.min(W - 52, 300), t = words(line, w, Math.round(H * 0.42)), sw = Math.max(t.w + 32, Math.min(W - 20, 116)), sh = Math.max(t.h + 32, 50); S.sw = sw; S.sh = sh; S.cy = Math.round(Math.max(sh / 2 + 5, Math.min(H * 0.55, H - 100 - sh / 2))); S.lh = t.lh; S.lines = t.n; S.rtl = t.rtl; S.ty = Math.round((sh - t.h) / 2) - 2; S.blank = sheet(sw, sh, 19);
      S.full = Q.layer(sw, sh, g => { g.drawImage(S.blank, 0, 0); t.paint(g, Math.round((sw - t.w) / 2), S.ty); }); S.line = line; aloud('');
    },
    draw(S, dt) {
      const { g, e, W, H, t, cy, sw, sh } = S, cx = W >> 1; g.drawImage(S.wall, -6, 0); g.drawImage(S.roots, -12, -2); S.glim = [];
      const hide = (c, x, y) => { e.globalCompositeOperation = 'destination-out'; put(e, c, x, y); e.globalCompositeOperation = 'source-over'; }; let row = -1;      // a candle does not shine through the man in front of it
      const man = (k, x, y, b) => { const s = Q.self(k, 2); y += S.calm ? 0 : Math.round(Math.sin(t * 1.3 + b) * 0.7); hide(s.color, x - 48, y); actor(S, s, x - 48, y); if ((t + b) % 3.1 < 0.13) { px(g, '#c9a98a', x - 5, y + 31, 2, 3); px(g, '#c9a98a', x + 3, y + 31, 2, 3); } return y; }; let box = false; for (const m of S.men) { if (m.j !== row) { row = m.j; L.waft(S, L.mist(S, 56, 30, '#6d6488'), H - row * 52 - 74, 4 + (S.n - row) * 1.5, row * 47); } if (!m.j && !box) { box = true; L.shade(S, cx, H - 2, 90, 20); hide(Q.vacancy().color, cx - 32, H - 108); put(g, Q.vacancy().color, cx - 32, H - 108); } const y = man(m.k, m.x, m.y, m.b); if (L.held(S, m, m.x, y, true)) { S.glim.push([m.x, y + 76, 42, AMBER, 0.9 * L.flick(S, m.b)]); if (S.glim.length > 9) S.glim.shift(); } }
      const go = ease(at(t, 0.5, 1.7)), x = Math.round(MD.lerp(S.from[0], cx, go)), y = man(0, x, Math.round(MD.lerp(S.from[1], H - 94, go)) - (go > 0 && go < 1 && !S.calm ? Math.floor(t * 5) & 1 : 0), 1); for (const s of [0.6, 1.1, 1.6]) cue(S, 's' + s, s, () => { if (t < 2) sfx('step'); });
      const c = folded(0), up = ease(at(t, 2.3, OPEN)); if (t < OPEN) put(e, c, MD.lerp(x - 12, cx - 12, up), MD.lerp(y + 76, cy - 8, up)); cue(S, 'open', OPEN, () => sfx('page'));
      if (t >= OPEN) {
        const u = S.calm ? 1 : at(t, OPEN, OPEN + 0.5), w = u < 0.3 ? Math.round(sw / 3) : sw, h = u < 0.65 ? Math.round(sh / 2) : sh, X = cx - (sw >> 1), Y = cy - (sh >> 1); e.drawImage(S.blank, 0, 0, w, h, cx - (w >> 1), cy - (h >> 1), w, h);
        if (u >= 1) { const all = S.calm ? S.lines : at(t, OPEN + 0.7, FULL) * S.lines; for (let i = 0; i < S.lines && i < all; i++) { const q = Math.round(sw * at(all, i, i + 1)), a = i ? S.ty + i * S.lh : 0, b = i === S.lines - 1 ? sh : S.ty + (i + 1) * S.lh, z = S.rtl ? sw - q : 0; if (q > 0) e.drawImage(S.full, z, a, q, b - a, X + z, Y + a, q, b - a); }
          const hh = Math.max(60, H - (Y + sh) + 16), q = hand(hh), slide = Math.round((1 - ease(at(t, OPEN + 0.5, OPEN + 0.8))) * (S.calm ? 0 : 40)), o = Math.min(8, X); for (const s of [0, 1]) put(e, q, s ? X + sw - 38 + o : X - o, Y + sh - 15 + slide, s); }
        // the candles have company, and one of them wants to read it too
        if (!S.calm) { const v = t - FULL - 0.4, tx = X + sw - 9, ty = Y + 3, k = ease(at(v, 0, 1.6)), sit = v > 1.6, mx = sit ? tx : MD.lerp(W + 12, tx, k) + Math.sin(t * 6) * 9 * (1 - k), my = sit ? ty : MD.lerp(Y - 34, ty, k) + Math.cos(t * 7.3) * 8 * (1 - k); if (v > 0) L.mid(e, L.bug(sit ? 'dusk' : 'moth', sit ? t % 2.2 < 0.3 ? 1 : 2 : L.FLAP[L.beatOf(S, 15) & 3]), mx, my); }
      }
      cue(S, 'aloud', OPEN + 0.7, () => aloud('“' + S.line + '”')); motes(S, S.p, dt, '#5fbfa6', cx, H, W * 0.4, 3); Q.dust(S, S.p, dt);
    },
    lamps: S => { const d = at(S.t, OPEN - 0.4, OPEN + 0.8); return [[S.W >> 1, S.H * 0.6, Math.max(S.W, S.H) * 0.62, AMBER, 0.75 - 0.4 * d], [S.W >> 1, S.H + 6, 120 + Math.min(S.W, S.H * 1.6) * 0.32, Q.TEAL, 0.95 - 0.45 * d], [S.W >> 1, S.cy, Math.max(S.sw, S.sh) * 0.75, AMBER, 0.7 * d * L.flick(S, 1)], ...(S.glim || [])]; },
    /* a press opens the paper first, and the one after it, which may be the same impatience, does not take it away again */
    jump(S) { if (S.t < FULL) { S.t = FULL; return true; } return S.t < FULL + 0.6; }
  };
  const AMBER = Q.AMBER;
  /* for whoever listens instead of looking */
  function aloud(s) { const el = document.getElementById('scene'); if (!el) return; let p = el.querySelector('.slip-a'); if (!p) { p = document.createElement('p'); p.className = 'vh slip-a'; p.setAttribute('role', 'status'); el.append(p); } p.textContent = s; }
})(typeof window !== 'undefined' ? window : globalThis);
