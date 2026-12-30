/* Marrowdeep, how fast it goes: one board at the top with the total of this moment, and under it, when it is pressed, a plate that says what it is made of: this floor, his own clock, and the two added up.
   The numbers come from js/known.js, the styles from css/known.css, js/ui/hud.js calls. Test: tools/speed-test.js.
   MD.KnownUI = { build(ctl, hud), step(run), click(button) -> was it ours?, close(back) -> was it open?, up } */
(function (root) {
  'use strict';
  const MD = root.MD, UI = MD.UI, K = MD.Known, U = MD.KnownUI = {}, esc = MD.esc, STEPS = MD.cfg.knownAt;
  const el = (cls, parent, tag) => { const n = document.createElement(tag || 'div'); if (cls) n.className = cls; if (parent) parent.append(n); return n; }, text = (n, v) => { if (n._t !== v) { n._t = v; n.textContent = v; } }, set = (n, a, v) => { if (n.getAttribute(a) !== v) n.setAttribute(a, v); };
  let H = null, box = null, board = null, plate = null, N = {}, said = 0;

  const most = () => MD.clamp(Math.floor(MD.Meta.stats().speedTier || 1), 1, 5);
  /* a speed is only shown once the place it comes from is known */
  const heard = (n, max) => (n <= max ? max > 1 || MD.Guide.open('burial') : n <= 3 ? MD.Guide.open('burial') : !!MD.Exhume && MD.Exhume.near() > 0);
  const from = n => (n <= 3 ? 'It is a burial rite: the bent clock.' : 'It is an epitaph, carved after an exhumation.');
  const fast = v => (v > 1 ? v + 'x' : 'no hurry');
  const many = n => (n === 1 ? 'once' : n === 2 ? 'twice' : MD.fmt(n) + ' times');
  /* what there is to say about the floor he is on */
  function here(run) {
    const n = K.times(run), next = K.next(n); if (MD.Meta.save.prefs.knownFloors === false) return 'Known floors do not hurry. You said so in Settings.';
    return (n ? 'Cleared ' + many(n) + '. ' : 'Not cleared yet. ') + (!next ? 'It does not get any faster than this.' : MD.fmt(next - n) + (n ? ' more' : ' times') + ' and it goes at ' + K.step(next) + 'x.');
  }

  U.build = function (ctl, hud) {
    H = hud; said = 0; box = el('h-speed', ctl); board = el('', box, 'button'); board.type = 'button'; board.dataset.h = 'speed'; N.word = el('vh', board, 'span'); set(board, 'aria-expanded', 'false'); set(board, 'aria-controls', 'h-pace');
    plate = el('h-pace', H); plate.id = 'h-pace'; plate.hidden = true; set(plate, 'role', 'group'); set(plate, 'aria-label', 'How fast it goes');
    const row = t => { const r = el('hp-r', plate), a = el('', r, 'h3'), b = el('', r, 'b'); a.textContent = t; return { r, b, p: el('', plate, 'p') }; };
    N.floor = row('This floor'); N.own = row('Your clock'); N.keys = el('hp-k', plate); N.own.p.setAttribute('role', 'status'); plate.append(N.own.p);
    N.keys.setAttribute('role', 'group'); N.keys.setAttribute('aria-label', 'Your clock'); N.key = [1, 2, 3, 4, 5].map(n => { const b = el('', N.keys, 'button'); b.type = 'button'; b.dataset.h = 'clock'; b.dataset.n = n; el('vh', b, 'span').textContent = n + 'x'; return b; });
    N.all = row('Added up'); N.all.r.classList.add('sum'); N.all.p.textContent = 'A floor goes at 2x by itself once you have cleared it ' + STEPS[0] + ' times. At ' + STEPS.slice(1, -1).join(', ') + ' and ' + STEPS[STEPS.length - 1] + ' it goes at 3x, 4x and 5x.';
  };

  /* several times a second. The board stands there as soon as anything can go faster than it did on the first day */
  U.step = function (run) {
    const max = most(), show = heard(1, max) || K.any(); if (box.hidden === show) box.hidden = !show; if (!show) { U.close(); return; }
    const own = K.own(), floor = K.floor(run), all = K.total(run), P = MD.PixelUI, open = !plate.hidden, tall = { face: 'tall', k: 2, h: 44 };
    text(N.word, 'Speed ' + all + 'x'); set(board, 'data-tip', open ? '' : '<h3>' + all + 'x</h3><p>This floor ' + fast(floor) + (heard(1, max) ? ', your clock ' + fast(own) : '') + '. ' + esc(here(run)) + '</p>');
    const wide = max > 1 && K.any() ? '10x' : '5x', w = P ? Math.max(44, Math.ceil((P.measure(wide, '', 'tall') + 10) * P.scale(2))) : 44; if (board._w !== w) { board._w = w; board.style.width = w + 'px'; }      // as wide as it will ever need to be, so that nothing moves from floor to floor
    if (P) P.board(board, Object.assign({ label: all + 'x', tone: open ? 'glow' : 'bone', seed: 41, w }, tall));
    if (!open) return; if (run.ended || run.draft || run.encounter) return void U.close();
    text(N.floor.b, fast(floor)); text(N.floor.p, here(run)); const mine = heard(1, max); N.own.r.hidden = N.keys.hidden = N.all.r.hidden = !mine; N.own.p.hidden = !mine || !said; text(N.own.b, fast(own)); text(N.own.p, said ? said + 'x is not yours yet. ' + from(said) : ''); text(N.all.b, all + 'x');
    N.key.forEach((b, i) => { const n = i + 1, lock = n > max; b.hidden = !heard(n, max); set(b, 'aria-pressed', String(n === own)); set(b, 'aria-label', n + 'x' + (lock ? ', locked. ' + from(n) : '')); if (P && !b.hidden) P.board(b, Object.assign({ label: n + 'x', tone: n === own ? 'bone' : lock ? 'off' : 'wood', seed: i + 40, w: 44 }, tall)); });
    place();
  };
  /* under the board, and inside the view */
  function place() {
    const v = H.getBoundingClientRect(), b = board.getBoundingClientRect(), key = [b.left - v.left, b.bottom - v.top, v.width, v.height, plate.offsetWidth].join(); if (plate._at === key) return; plate._at = key;
    plate.style.top = Math.round(b.bottom - v.top + 6) + 'px'; plate.style.left = Math.round(MD.clamp(b.left - v.left - 8, 8, Math.max(8, v.width - plate.offsetWidth - 8))) + 'px'; plate.style.maxHeight = Math.max(120, Math.floor(v.height - (b.bottom - v.top) - 14)) + 'px';
  }

  U.click = function (b) {
    const d = b.dataset, A = MD.App; if (d.h === 'speed') { if (!U.close()) { said = 0; plate.hidden = false; plate._at = ''; set(board, 'aria-expanded', 'true'); set(board, 'data-tip', ''); const t = document.getElementById('tip'); if (t) t.hidden = true; } return true; }
    if (d.h !== 'clock') return false; const n = +d.n; if (n > most()) said = n; else { said = 0; if (A && A.setSpeed) A.setSpeed(n); else UI.setPref('speed', n); } return true;
  };
  /* back: hand the keyboard to the board again */
  U.close = function (back) { if (!plate || plate.hidden) return false; if (back && plate.contains(document.activeElement)) board.focus({ preventScroll: true }); plate.hidden = true; set(board, 'aria-expanded', 'false'); return true; };
  Object.defineProperty(U, 'up', { get: () => !!plate && !plate.hidden });
})(typeof window !== 'undefined' ? window : globalThis);
