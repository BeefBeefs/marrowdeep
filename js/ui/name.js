/* Marrowdeep, the screen that asks what he is called. js/name.js knows what a name may be. Styles: css/name.css. Test: tools/name-test.js.
   A stone in a churchyard at night, and what is typed is cut into it at once. Three ways to write: a real keyboard from anywhere on the screen, the phone's own after a touch on the line, and the keys of bone
   under it. An empty line keeps the name that is already on the stone, which came out of a hat.
   It lies in #modal, so everything stands still behind it. MD.NameUI = { first(then) -> asks if this is a new game that nobody has asked yet, change(then) -> from the Hero page, may be left, up, drop() -> gone without an answer: something more urgent wants the page, after: what waits until a renaming is over } */
(function (root) {
  'use strict';
  const MD = root.MD, N = MD.Name, F = MD.PixelFont, U = MD.NameUI = { up: false }, doc = root.document, $ = id => doc.getElementById(id);
  const ROWS = [[...'qwertyuiop'], [...'asdfghjkl'], ['shift', ...'zxcvbnm', 'back'], ['num', "'", '-', 'space', '.']], DIGITS = '1234567890';
  const SAY = { shift: 'Capital letter', back: 'Rub out', num: 'Numbers', space: 'Space', "'": 'Apostrophe', '-': 'Hyphen', '.': 'Full stop' }, sfx = n => { if (MD.Audio) MD.Audio.play(n); };
  const face = k => (k === 'shift' ? MD.Skin.art('up', '#2b1a16') : k === 'back' ? MD.Skin.art('left', '#2b1a16') : k === 'num' ? '123' : k === 'space' ? 'space' : k);
  const key = k => '<button type="button" class="nm-k k-' + (/^[a-z]+$/.test(k) && k.length > 1 ? k : 'one') + '" tabindex="-1" data-k="' + MD.esc(k) + '"' + (SAY[k] ? ' aria-label="' + SAY[k] + '"' : '') + '>' + face(k) + '</button>';

  U.first = then => { const s = MD.Meta.save; if (N.text() || s.runs || s.seenTips['cut-intro']) return void then(); open(false, then); };
  U.change = then => open(true, then);

  function open(may, then) {
    if (U.up) U.drop(); U.up = true; U.after = null; const m = $('modal'), back = doc.activeElement, born = performance.now(); let hat = may && N.text() || N.roll();
    delete m.dataset.soft; m.onclick = m.onkeydown = null; m.hidden = false;
    m.innerHTML = '<div class="sheet naming" role="dialog" aria-modal="true" aria-labelledby="nm-h" tabindex="-1"><canvas class="nm-sky" aria-hidden="true"></canvas><div class="nm-in"><div class="nm-stone"><canvas aria-hidden="true"></canvas></div><div class="nm-side">' +
      '<h2 id="nm-h">' + (may ? 'A different name' : 'What are you called?') + '</h2><p id="nm-p">It goes on your stone. Leave the line empty and it keeps the name that is on it now.</p>' +
      '<div class="nm-box"><input id="md-name" type="text" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-labelledby="nm-h" aria-describedby="nm-p"><i class="nm-caret" aria-hidden="true"></i></div><p class="nm-said" role="status"></p>' +
      '<div class="nm-keys" role="group" aria-label="Keys to write with">' + ROWS.map(r => '<div>' + r.map(key).join('') + '</div>').join('') + '</div>' +
      '<div class="acts"><button type="button" class="btn" data-a="hat">Random</button>' + (may ? '<button type="button" class="btn ghost" data-a="no">Leave it</button>' : '') + '<button type="button" class="btn primary" data-a="yes">Carve it</button></div></div></div></div>';
    const sheet = m.firstChild, line = $('md-name'), keys = sheet.querySelector('.nm-keys'), said = sheet.querySelector('.nm-said'), caret = sheet.querySelector('.nm-caret'), stone = sheet.querySelector('.nm-stone canvas'), sky = sheet.querySelector('.nm-sky');
    const ks = [...keys.querySelectorAll('button')], of = k => ks.find(b => b.dataset.k === k), at = () => (writing() ? line.selectionStart : where), writing = () => doc.activeElement === line;
    let was = '', where = 0, end = 0, cap = null, num = false, roving = of('g'), cut = '', drawn = '', due = 0; const old = [];
    line.value = was = may ? N.text() : ''; where = end = was.length;

    /* ---------- the line ---------- */
    /* the browser forgets what it could undo as soon as a page writes into a line, so this is kept by hand */
    const keep = v => { if (v !== was) { old.push([was, where]); if (old.length > 80) old.shift(); } };
    const undo = () => { const o = old.pop(); if (!o) return; line.value = was = o[0]; where = end = Math.min(o[1], was.length); if (writing()) line.setSelectionRange(where, where); cap = null; tell(''); show(); };
    const tell = s => { if (said.textContent !== s) said.textContent = s; };
    /* what was typed on a real keyboard or by the phone is in the line already and only has to be put right */
    function tidy() {
      const raw = line.value, long = N.typed(raw, true), odd = N.odd(raw); let v = N.typed(raw), to = Math.min(N.typed(raw.slice(0, line.selectionStart), true).length, v.length);
      if (long.length > v.length && was && line.selectionStart < raw.length) { to = Math.max(0, to - (long.length - was.length)); v = was; }      // full: what is typed into the middle does not push the end out
      if (raw !== v) { line.value = v; if (writing()) line.setSelectionRange(to, to); } if (v !== was) cap = null; keep(v); was = v; where = end = to; tell(odd ? 'The mason only has plain letters.' : long.length > v.length ? 'That is all the room there is.' : ''); show();
    }
    /* the keys of bone write where the pen stands, with or without the pen in his hand */
    function put(s) {
      const a = at(), b = writing() ? line.selectionEnd : Math.max(a, end), v = line.value.slice(0, a) + s + line.value.slice(b), full = s && N.typed(v, true).length > N.typed(v).length, t = full ? line.value : N.typed(v), to = full ? a : Math.min(t.length, a + s.length);
      keep(t); line.value = was = t; where = end = to; if (writing()) line.setSelectionRange(to, to); cap = null; tell(full ? 'That is all the room there is.' : ''); show();
    }
    function rub() { const a = at(), b = writing() ? line.selectionEnd : Math.max(a, end); if (a === b && !a) return; if (a === b) { where = a - 1; end = a; if (writing()) line.setSelectionRange(a - 1, a); } put(''); }
    const upper = () => (cap === null ? /(^|[ '\-])$/.test(line.value.slice(0, at())) : cap);
    function show() {
      const up = upper(); keys.dataset.up = up; for (const b of ks) { const k = b.dataset.k; if (/^[a-z]$/.test(k)) { const i = ROWS[0].indexOf(k), t = num && i >= 0 ? DIGITS[i] : up ? k.toUpperCase() : k; if (b.textContent !== t) b.textContent = t; } }
      of('shift').setAttribute('aria-pressed', up); of('num').setAttribute('aria-pressed', num); if (line.placeholder !== hat) line.placeholder = hat;
      caret.style.left = 'calc(var(--pad) + var(--u)*' + (line.value ? F.width(line.value.slice(0, at()), 'tall') + (at() ? 1 : 0) : -2) + ')'; if (!due) due = requestAnimationFrame(() => { due = 0; carve(); });
    }

    /* ---------- the stone, and where it stands ---------- */
    function carve() {
      if (!U.up || !sheet.isConnected) return; const box = stone.parentNode, d = root.devicePixelRatio || 1, name = N.line(line.value) || hat, w = box.clientWidth, h = box.clientHeight, id = [name, w, h, d].join('/');
      if (id !== cut) {
        cut = id; const t = F.tomb({ top: 'Reserved for', name, text: 'No hurry.', foot: '', spare: true, seed: 12 }, 108); let k = 0; for (const want of [3, 2.5, 2, 1.5, 1.25, 1]) { const q = Math.max(1, Math.round(want * d)) / d; if (t.w * q <= w && t.h * q <= h) { k = q; break; } }
        stone.hidden = !k; if (k) { stone.width = t.w; stone.height = t.h; stone.style.width = t.w * k + 'px'; stone.style.height = t.h * k + 'px'; stone.getContext('2d').drawImage(t.canvas, 0, 0); }
      }
      night();
    }
    function night() {
      const r = sheet.getBoundingClientRect(), s = stone.hidden ? null : stone.getBoundingClientRect(), k = 2 * MD.Skin.unit(), W = Math.ceil(r.width / k), H = Math.ceil(r.height / k), gy = Math.round((s ? s.bottom - r.top - s.height * 0.3 : r.height * 0.6) / k), id = [W, H, gy].join(); if (id === drawn || W < 8 || H < 8 || !MD.Cutscene.kit) return;
      if (drawn && s && Math.abs(gy - +drawn.split(',')[2]) * k < 14 && drawn.startsWith(W + ',' + H + ',')) return;      // a second line on the stone moves no churchyard
      drawn = id; try { const c = MD.Cutscene.kit.yard(W, H, gy); sky.width = W; sky.height = H; sky.style.width = W * k + 'px'; sky.style.height = H * k + 'px'; sky.getContext('2d').drawImage(c, 0, 0); } catch (e) { console.error(e); }
    }
    /* the phone's own keyboard lies over the page, or makes it lower. Then the keys of bone make way, and what is left fits over it */
    const VV = root.visualViewport, tall = () => { const s = root.screen, a = s ? Math.max(s.width, s.height) : 0, b = s ? Math.min(s.width, s.height) : 0; return root.innerWidth > root.innerHeight && root.innerWidth > b + 1 ? b : a; };
    function fit() {
      const h = VV ? VV.height * VV.scale : root.innerHeight, kb = writing() && root.matchMedia('(pointer:coarse)').matches && h < tall() * 0.68; sheet.classList.toggle('typing', kb);
      sheet.style.height = kb ? Math.round(h) + 'px' : ''; sheet.style.transform = kb && VV && VV.offsetTop ? 'translateY(' + Math.round(VV.offsetTop) + 'px)' : ''; if (kb) sheet.scrollTop = 0; show();
    }

    /* ---------- hands ---------- */
    function press(k, byHand) {
      if (byHand && writing() && root.matchMedia('(pointer:coarse)').matches) { const a = line.selectionStart, b = line.selectionEnd; line.blur(); where = a; end = b; }      // the phone's own keyboard stays away
      if (k === 'shift') { cap = !upper(); show(); } else if (k === 'num') { num = !num; show(); } else if (k === 'back') rub(); else { const i = ROWS[0].indexOf(k); put(k === 'space' ? ' ' : num && i >= 0 ? DIGITS[i] : /^[a-z]$/.test(k) && upper() ? k.toUpperCase() : k); } sfx('click');
    }
    let hold = 0, held = false; const let_go = () => { clearTimeout(hold); hold = 0; };
    const again = () => { held = true; rub(); hold = setTimeout(again, 90); };
    keys.addEventListener('pointerdown', e => { const b = e.target.closest('button'); held = false; let_go(); if (!b || e.button) return; if (b.dataset.k === 'back') hold = setTimeout(again, 420);
      if (e.pointerType === 'touch') { held = true; flash(b.dataset.k); press(b.dataset.k, true); } });                    // a finger writes as it lands: two thumbs overlap, and then no click comes
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) keys.addEventListener(ev, let_go);
    keys.addEventListener('mousedown', e => e.preventDefault()); keys.addEventListener('contextmenu', e => e.preventDefault());                 // the pen stays in his hand
    keys.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (held && e.detail) { held = false; return; } press(b.dataset.k, e.detail > 0); });
    const deal = () => { hat = N.roll(hat); keep(''); line.value = was = ''; where = end = 0; cap = null; tell(''); show(); sfx('page'); };
    sheet.querySelector('.acts').addEventListener('mousedown', e => e.preventDefault());
    sheet.querySelector('.acts').addEventListener('click', e => { const b = e.target.closest('button'), a = b && b.dataset.a; if (a === 'hat') deal(); else if (a === 'no') leave(); else if (a === 'yes') done(); });
    line.addEventListener('input', e => { if (e.isComposing) { cut = ''; show(); } else tidy(); }); line.addEventListener('compositionend', tidy);
    line.addEventListener('focus', () => { setTimeout(fit, 60); setTimeout(fit, 400); }); line.addEventListener('blur', () => { where = end = line.selectionEnd; setTimeout(() => { if (U.up) fit(); }, 120); });
    const moved = () => { if (writing()) show(); }; doc.addEventListener('selectionchange', moved);

    const flash = k => { const b = of(k); if (!b) return; b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 130); };
    /* among the keys with the arrows, by where they lie */
    function walk(b, x, y) {
      const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = null, far = 1e9;
      for (const q of ks) { if (q === b) continue; const s = q.getBoundingClientRect(), dx = s.left + s.width / 2 - cx, dy = s.top + s.height / 2 - cy; if (x ? dx * x <= 2 || Math.abs(dy) > r.height / 2 : dy * y <= 2) continue; const d = x ? Math.abs(dx) : Math.abs(dy) * 10 + Math.max(0, Math.abs(dx) - s.width / 2); if (d < far) { far = d; best = q; } }
      return best;
    }
    const rove = b => { roving.tabIndex = -1; roving = b; b.tabIndex = 0; b.focus({ preventScroll: true }); }; roving.tabIndex = 0;
    function hear(e) {
      if (!sheet.isConnected) return void shut(); e.stopPropagation(); if (e.keyCode === 229 || e.isComposing && e.key !== 'Enter') return; const k = e.key, on = doc.activeElement, bone = on && keys.contains(on), btn = on && on.tagName === 'BUTTON' && sheet.contains(on);
      if (k === 'Escape') { e.preventDefault(); if (may && !e.repeat) leave(); return; }
      if (k === 'Tab') { e.preventDefault(); const l = [line, ...(keys.offsetHeight ? [roving] : []), ...sheet.querySelectorAll('.acts button')], i = l.indexOf(on); return void l[i < 0 ? 0 : (i + (e.shiftKey ? l.length - 1 : 1)) % l.length].focus({ preventScroll: true }); }
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && k.toLowerCase() === 'z') { e.preventDefault(); return undo(); }
      if (e.ctrlKey || e.metaKey || e.altKey && !e.getModifierState('AltGraph')) return;
      if (k === 'Enter') { if (e.repeat || performance.now() - born < 350) return void e.preventDefault(); if (!btn) { e.preventDefault(); done(); } return; }
      const x = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0, y = k === 'ArrowDown' ? 1 : k === 'ArrowUp' ? -1 : 0;
      if (bone && (x || y)) { e.preventDefault(); const to = walk(on, x, y); if (to) rove(to); else if (y < 0) line.focus({ preventScroll: true }); else if (y > 0) sheet.querySelector('.acts .primary').focus({ preventScroll: true }); return; }
      if (y > 0 && !btn && keys.offsetHeight) { e.preventDefault(); return rove(roving); } if (y < 0 && btn && !bone && keys.offsetHeight) { e.preventDefault(); return rove(roving); }
      if (btn && !bone && x) { e.preventDefault(); const l = [...sheet.querySelectorAll('.acts button')], to = l[l.indexOf(on) + x]; if (to) to.focus({ preventScroll: true }); return; }
      if (writing()) { if (k.length === 1) flash(k === ' ' ? 'space' : k.toLowerCase()); else if (k === 'Backspace') flash('back'); return; }
      if (k === ' ' && btn) return; if (k === 'Backspace') { e.preventDefault(); flash('back'); rub(); } else if (k.length === 1) { e.preventDefault(); flash(k === ' ' ? 'space' : k.toLowerCase()); if (N.odd(k)) tell('The mason only has plain letters.'); else put(k); } else return;
      if (!root.matchMedia('(pointer:coarse)').matches) line.focus({ preventScroll: true });       // so that the next space or Enter belongs to the line
    }
    const mute = e => e.stopPropagation(); doc.addEventListener('keydown', hear, true); doc.addEventListener('keyup', mute, true);
    const ro = new ResizeObserver(() => show()); ro.observe(sheet); root.addEventListener('resize', fit); if (VV) { VV.addEventListener('resize', fit); VV.addEventListener('scroll', fit); }

    function shut() {
      if (!U.up) return; U.up = false; let_go(); cancelAnimationFrame(due); ro.disconnect(); root.removeEventListener('resize', fit); if (VV) { VV.removeEventListener('resize', fit); VV.removeEventListener('scroll', fit); }
      doc.removeEventListener('keydown', hear, true); doc.removeEventListener('keyup', mute, true); doc.removeEventListener('selectionchange', moved); line.blur(); if (sheet.isConnected) { m.hidden = true; m.innerHTML = ''; } if (may && back && back.isConnected && back.focus) back.focus({ preventScroll: true });
    }
    U.drop = () => { U.after = null; shut(); };
    const leave = () => { shut(); const f = U.after; U.after = null; if (f && may) f(); };
    function done() { if (!U.up) return; const s = N.line(line.value) || hat; N.set(s); sfx('enhance'); if (may && then) { shut(); then(s); return leave(); } leave(); if (then) then(s); }

    show(); if (root.matchMedia('(pointer:coarse)').matches) sheet.focus({ preventScroll: true }); else { line.focus({ preventScroll: true }); if (may) line.select(); }
  }
})(window);
