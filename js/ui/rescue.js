/* Marrowdeep, when something breaks. The first script of the page, and it leans on nothing: half of the others may be missing when it is needed, so it brings its own few plain styles, its own picture and
   its own way to the storage. Where the skin is there it wears it.
   MD.Rescue = { up, check() -> true when the game cannot start (and the page about it is up), page(error), box(error, title, text), epitaph(summary), text() -> the save as it lies in the storage,
                 copies() -> the older ones, newest first, swap(slot) -> takes an older one, keeps the present one, throws and changes nothing where that fails }
   What js/ui/app.js does about a fault in a descent, in a picture or in the graphics card is written there. */
(function (root) {
  'use strict';
  const MD = root.MD = root.MD || {}, doc = root.document; if (!doc || !doc.createElement) return;
  const KEY = 'marrowdeep.save.v1', BACK = KEY + '.back.', TAB = 'marrowdeep.tab', R = MD.Rescue = { up: false };
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o), num = v => (isFinite(+v) ? Math.max(0, +v) : 0), many = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  /* ---------- what went wrong while the page was put together. Only our own scripts count, a browser has others in it ---------- */
  const gone = []; let broke = null, watching = true;
  const ours = f => !!f && (f === root.location.href || [...doc.scripts].some(s => s.src === f));
  root.addEventListener('error', e => {
    if (!watching) return; const t = e.target;
    if (t && t.tagName === 'SCRIPT') gone.push(t.getAttribute('src') || 'a script'); else if (!broke && e.message && ours(e.filename)) broke = { message: e.message, at: place(e.filename, e.lineno) };
  }, true);
  const place = (f, line) => String(f || '').replace(/[?#].*$/, '').split('/').slice(-2).join('/') + (line ? ' line ' + line : '');
  /* a game with a piece missing must not start at all: it would tidy away from the save whatever it no longer knows */
  R.check = function () {
    if (R.up) return true; const app = !!MD.App; if (!gone.length && !broke && app) { watching = false; return false; }
    page(gone.length ? 'A piece of the game did not arrive. The second try often goes better.' : 'A piece of the game arrived broken. The second try often goes better.', gone.length ? gone.slice(0, 3).join(', ') + (gone.length > 3 ? ' and ' + (gone.length - 3) + ' more' : '') + ' did not load' : words(broke) || 'js/ui/app.js did not start'); return true;
  };
  const words = e => { if (!e) return ''; const m = String(e.message || e).slice(0, 300), s = /([^\s()]+\.js)[^\s():]*:(\d+)/.exec(String(e.stack || '')); return m + (e.at ? ', ' + e.at : s ? ', ' + place(s[1], s[2]) : ''); };
  /* nothing this page still does may reach the save */
  const hush = () => { watching = false; if (MD.Meta) MD.Meta.persist = () => false; try { if (MD.Audio) MD.Audio.stop(); } catch (e) { /* silent already */ } };
  const page = (text, tech) => { hush(); show('The lantern would not light', text + ' Your save has not been touched.', tech, false); };
  R.page = e => page('Something broke before he could go down.', words(e));
  /* over a game that still runs: it can be put away again */
  R.box = (e, title, text) => { if (!R.up) show(title, text, words(e), true); };

  /* ---------- the storage, by hand ---------- */
  const store = () => { try { return root.localStorage || null; } catch (e) { return null; } };
  R.text = function () { let t = null; try { const s = store(); t = s && s.getItem(KEY); } catch (e) { /* denied */ } if (!t && MD.Meta && MD.Meta.saved === false) try { if (MD.Meta.save.runs) t = JSON.stringify(MD.Meta.save); } catch (e) { /* none, then */ } return t || ''; };
  R.copies = function () {
    const out = []; for (const slot of [1, 2, 3, 4]) try { const o = JSON.parse(store().getItem(BACK + slot)); if (isObj(o) && isObj(o.save) && num(o.save.v) >= 1) out.push({ slot, at: num(o.at), why: o.why, floor: Math.floor(num(o.floor)) || 1, burials: Math.floor(num(o.burials)), hours: num(o.hours), save: o.save }); } catch (e) { /* not there, or not one of ours */ }
    return out.sort((a, b) => b.at - a.at);
  };
  const bare = s => JSON.stringify(Object.assign({}, s, { lastSeen: 0 }));
  R.swap = function (slot) {
    const s = store(), all = R.copies(), c = all.find(x => x.slot === slot); if (!s || !c) throw new Error('that copy cannot be read');
    if (MD.Meta && MD.App && !failed) try { MD.Meta.persist(true); } catch (e) { /* what is there will do */ }
    const write = MD.Meta && MD.Meta.persist; if (write) MD.Meta.persist = () => false; const had = s.getItem(KEY), keys = [KEY, KEY + '.broken', BACK + slot, BACK + 4], was = keys.map(k => s.getItem(k)); let p = null; try { p = JSON.parse(had); } catch (e) { /* kept as it is */ }
    try {
      s.setItem(TAB, 'rescue');                             // another tab with the game in it lets go (js/ui/app.js, one tab at a time)
      if (had && !(isObj(p) && isObj(p.totals))) s.setItem(KEY + '.broken', had);
      else if (had && !all.some(x => bare(x.save) === bare(p))) {      // one that lies among the older ones already needs no second place
        const hours = Math.floor(num(p.totals.time) / 36) / 100, text = JSON.stringify({ at: Date.now(), why: 'restore', floor: num(p.maxFloorEver), burials: num(p.burials), hours, save: p }), far = all.find(x => x.slot === 4);
        const trade = () => { s.removeItem(BACK + slot); s.setItem(BACK + slot, text); };      // they change places
        if (far && slot !== 4 && far.hours > hours) trade(); else try { s.setItem(BACK + 4, text); } catch (e) { trade(); }      // never over one that had got further
      }
      s.setItem(KEY, JSON.stringify(Object.assign({}, c.save, { lastSeen: Date.now() })));
    } catch (e) { for (const k of keys) s.removeItem(k); keys.forEach((k, i) => { if (was[i] != null) s.setItem(k, was[i]); }); if (write) MD.Meta.persist = write; throw e; }
  };

  /* ---------- the page ---------- */
  const CSS = `#rescue{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:12px;background:#0e080b;color:#efe3cf;font:calc(16px*var(--ts,1))/1.45 var(--text,"Alegreya Sans","Segoe UI",system-ui,sans-serif);overflow:auto}
#rescue.over{background:rgba(12,6,9,.74)} #rescue *{box-sizing:border-box} #rescue [hidden]{display:none!important}
#rescue .rs{width:min(calc(560px*var(--ts,1)),100%);max-height:100%;overflow:auto;display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 18px;align-items:center}
#rescue .rs.bare{padding:20px;background:#2a1b20;border:4px solid #553a3f;box-shadow:inset 0 0 0 2px #0e080b,0 0 0 2px #0e080b}
#rescue canvas{width:56px;height:80px;image-rendering:pixelated;align-self:start;margin-top:4px} #rescue h2{margin:0 0 8px;font-weight:400;font-family:var(--display,"Grenze Gotisch",Georgia,serif)} #rescue .bare h2{font-size:28px;line-height:1.1}
#rescue p{margin:0 0 8px;text-wrap:pretty} #rescue .rs-tech{color:#b39d93;font-size:calc(14px*var(--ts,1));line-height:1.35;overflow-wrap:anywhere} #rescue .rs>:not(canvas):not(.rs-t){grid-column:1/-1}
#rescue .rs-a{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px} #rescue .rs-a button{flex:1 1 auto} #rescue .bare button{min-height:44px;padding:8px 16px;font:inherit;color:#efe3cf;background:#39252a;border:2px solid #553a3f;border-radius:0;cursor:pointer} #rescue .bare button.primary{background:#63d3b4;border-color:#2f8b75;color:#0d2a24}
#rescue button{min-height:44px} #rescue textarea{width:100%;height:84px;resize:none;padding:8px;font:14px/1.4 ui-monospace,Consolas,monospace;color:#efe3cf;background:#150c10;border:2px solid #4a3438;border-radius:0}
#rescue ul{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:8px} #rescue li{display:flex;align-items:center;gap:12px;justify-content:space-between} #rescue li b,#rescue li small{display:block;line-height:1.3} #rescue small{color:#b39d93;font-size:calc(14px*var(--ts,1))} #rescue .rs-s{color:#63d3b4;margin:10px 0 0}
@media(max-height:480px){#rescue{padding:6px} #rescue .rs{width:min(calc(760px*var(--ts,1)),100%)} #rescue h2{margin-bottom:4px} #rescue p{margin-bottom:4px} #rescue canvas{width:42px;height:60px}} @media(max-width:480px){#rescue .rs{gap:4px 12px} #rescue canvas{width:42px;height:60px} #rescue .rs-a button{flex:1 1 100%}}
#unlit{position:absolute;z-index:6;left:50%;top:50%;transform:translate(-50%,-50%);width:max-content;max-width:calc(100% - 24px);text-wrap:balance} #unlit small{display:block;margin-top:8px;font:400 calc(15px*var(--ts,1))/1.25 var(--text);color:var(--glow)}`;
  /* first in the head, so that the sheets of the game have the last word where they are there */
  const dress = () => { if (doc.getElementById('rescue-css')) return; const s = doc.createElement('style'); s.id = 'rescue-css'; s.textContent = CSS; doc.head.append(s); };
  /* a lantern that has gone out. b brass, B its bright edge, g dark glass, k ink, w wick, s smoke */
  const LAMP = ['......s.......', '.....s........', '......ss......', '.......s......', '.....kkkk.....', '....kBbbbk....', '...kB.kk.bk...', '...kb....bk...', '..kkkkkkkkkk..', '..kBbbbbbbbk..', '...kggggggk...', '...kgGggggk...', '...kgGgwggk...', '...kggkwggk...', '...kggkkggk...', '..kkkkkkkkkk..', '..kBbbbbbbbk..', '..kbbbbbbbbk..', '...kkkkkkkk...', '..............'], INKS = { b: '#8a6430', B: '#c89a4e', g: '#1c1216', G: '#4a3438', k: '#050304', w: '#6a5a50', s: '#6d5f5c' };
  function lamp() { const c = doc.createElement('canvas'), g = c.getContext('2d'); c.width = 14; c.height = 20; c.setAttribute('aria-hidden', 'true'); if (g) LAMP.forEach((r, y) => [...r].forEach((q, x) => { if (INKS[q]) { g.fillStyle = INKS[q]; g.fillRect(x, y, 1, 1); } })); return c; }

  let failed = false;                                     // true: there is no game behind it
  function show(title, text, tech, over) {
    const body = doc.body; if (!body || R.up) return; R.up = true; failed = !over; dress();
    let skin = body.classList.contains('skinned'); if (!skin) try { MD.Skin.init(); skin = true; } catch (e) { /* the plain one, then */ }
    const n = doc.createElement('div'), mk = (tag, cls, t) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }, back = doc.activeElement;
    n.id = 'rescue'; if (over) n.className = 'over'; const box = mk('div', skin ? 'rs sheet' : 'rs bare'), top = mk('div', 'rs-t'), acts = mk('div', 'rs-a'), more = mk('div', 'rs-m'), said = mk('p', 'rs-s'); box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'rs-h'); said.setAttribute('role', 'status'); said.hidden = true;
    const h = mk('h2', '', title); h.id = 'rs-h'; top.append(h, mk('p', '', text)); if (tech) top.append(mk('p', 'rs-tech', tech)); const say = t => { said.textContent = t; said.hidden = !t; if (t) said.scrollIntoView({ block: 'nearest' }); };
    const button = (label, cls, fn) => { const b = mk('button', 'btn ' + (cls || ''), label); b.type = 'button'; b.onclick = fn; return b; };
    const again = button('Try again', 'primary', () => root.location.reload());
    acts.append(again, button('Copy my save', '', copy), button('Use an older copy', '', older)); if (over) acts.append(button('Carry on', 'ghost', drop)); box.append(lamp(), top, acts, more, said); n.append(box);
    function drop() { n.remove(); R.up = false; if (back && back.isConnected && back.focus) back.focus({ preventScroll: true }); }
    function copy() {
      more.textContent = ''; const t = R.text(); if (!t) return say('There is no save in this browser.');
      const by = () => { const a = mk('textarea'); a.readOnly = true; a.value = t; a.setAttribute('aria-label', 'Your save'); more.append(a); a.focus({ preventScroll: true }); a.setSelectionRange(0, t.length); let ok = false; try { ok = doc.execCommand('copy'); } catch (e) { /* by hand */ } if (ok) { more.textContent = ''; fine(); } else say('This browser will not copy by itself. That is all of it, already marked: copy it by hand.'); };
      const fine = () => say('Copied. Keep it somewhere dry. Settings takes it back, under Your save.');
      if (root.navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(fine, by); else by();
    }
    function older() {
      more.textContent = ''; say(''); const l = R.copies(); if (!l.length) return say('There is no older copy. The game starts to keep them after a few hours.');
      const ul = mk('ul'), ago = t => { const m = Math.max(0, (Date.now() - t) / 60e3); return m < 90 ? many(Math.max(1, Math.round(m)), 'minute') + ' ago' : m < 2880 ? many(Math.round(m / 60), 'hour') + ' ago' : many(Math.round(m / 1440), 'day') + ' ago'; };
      for (const c of l) { const li = mk('li'), t = mk('span'); t.append(mk('b', '', 'Floor ' + c.floor + ', ' + many(c.burials, 'burial')), mk('small', '', many(Math.floor(c.hours), 'hour') + ' played, kept ' + ago(c.at))); li.append(t, button('This one', 'small', () => ask(c))); ul.append(li); } more.append(ul); more.scrollIntoView({ block: 'nearest' });
    }
    function ask(c) {
      more.textContent = ''; const row = mk('div', 'rs-a'), yes = button('Yes, use it', 'danger', () => { try { R.swap(c.slot); } catch (e) { more.textContent = ''; return say('That did not work, and nothing was changed. ' + (e.message || '')); } root.location.reload(); });
      row.append(yes, button('No, leave it', '', () => { older(); })); more.append(mk('p', '', 'Leave the present save for the one from floor ' + c.floor + '? The present one is kept with the older ones.'), row); yes.focus({ preventScroll: true }); row.scrollIntoView({ block: 'nearest' });
    }
    n.onkeydown = e => {                                  // the game behind it hears none of this
      e.stopPropagation(); if (e.key === 'Escape' && over) drop(); if (e.key !== 'Tab') return; const f = [...n.querySelectorAll('button,textarea')], i = f.indexOf(doc.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
    };
    body.append(n); if (skin && root.getComputedStyle(again).borderImageSource === 'none') box.className = 'rs bare';      // the letters are there but not the sheet that uses them
    again.focus({ preventScroll: true });
  }

  /* ---------- on the stone of a descent that broke off ---------- */
  const LINES = ['Something down there broke. For once it was not him.', 'The floor lost its place, so he left before it found it again.', 'The dark skipped a step. He did not wait for the next one.', 'Sent up early. The hole is being looked at.'];
  R.epitaph = s => LINES[Math.abs((s.seed | 0) + (s.floor | 0)) % LINES.length];

  dress();
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', () => R.check()); else root.setTimeout(R.check, 0);      // before js/ui/app.js, which asks as well
})(typeof window !== 'undefined' ? window : globalThis);
