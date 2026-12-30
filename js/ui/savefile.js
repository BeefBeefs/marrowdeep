/* Marrowdeep, the save as a file. js/ui/panels.js has the two buttons and what is said about it, this file only knows where it is running.
   A browser hands the file over as a download. A page on claude.ai asks the person first and may be refused, and a[download] does nothing there. The Android app opens the phone's own dialog and answers
   later, through MD.SaveFile.kept. Where there is no way to keep a file there is no button either. What is written is exactly what Copy gives.
   MD.SaveFile = { MOST, name(date?) -> file name, can() -> 'app' | 'claude' | 'browser' | '', opens() -> bool, keep(what, say(text, bad)), kept(ok), open(got(text, bad)), where() -> 'in this browser' | 'on this phone', promise(): asks the browser once to
   take care of the save, word() -> 'yes' | 'no' | '' while it has not been asked, ask(strip, what): the buttons on the strip of js/ui/app.js that reminds him, what: 'file' | 'settings' } */
(function (root) {
  'use strict';
  const MD = root.MD, doc = root.document, F = MD.SaveFile = {}; if (!doc) return;
  F.MOST = 5 * 1024 * 1024;
  const app = () => root.MarrowdeepApp, two = n => String(n).padStart(2, '0');
  /* the day it is where he is, not in Greenwich */
  F.name = d => { d = d || new Date(); return 'marrowdeep-floor-' + Math.max(1, MD.Meta.save.maxFloorEver || 0) + '-' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + '.txt'; };

  /* asked once, as early as can be: the answer may take a minute, or be no */
  let shop = null;
  try { if (root.claude && typeof root.claude.use === 'function') Promise.resolve(root.claude.use('downloads')).then(d => { if (d && typeof d.save === 'function') { shop = d; if (MD.Panels) MD.Panels.refresh(); } }, () => { /* then there is none */ }); } catch (e) { /* nor here */ }
  /* shut in somebody else's page without an address of its own: a download may lead nowhere, and nobody would say so */
  const shut = () => { try { return root.origin === 'null' && root.location.protocol !== 'file:'; } catch (e) { return true; } };
  F.can = function () {
    const a = app(); if (a) return typeof a.saveFile === 'function' ? 'app' : ''; if (shop) return 'claude'; if (root.claude || shut()) return '';
    return typeof root.Blob === 'function' && root.URL && typeof URL.createObjectURL === 'function' && 'download' in doc.createElement('a') ? 'browser' : '';
  };
  /* an app from before it could keep files cannot open them either */
  F.opens = () => typeof root.FileReader === 'function' && !(app() && typeof app().saveFile !== 'function');

  F.where = () => (app() ? 'on this phone' : 'in this browser');

  /* ---------- will it be there tomorrow? A browser may clear a page's storage away when it runs short of room, unless it has promised not to. It is asked once for each browser, so that one is written down beside the save and
     not in it, and what it says is looked up afresh every time ---------- */
  const ASKED = 'marrowdeep.promise', keeper = () => { try { const s = root.navigator.storage; return s && typeof s.persist === 'function' && typeof s.persisted === 'function' ? s : null; } catch (e) { return null; } };
  const asked = () => { try { return root.localStorage.getItem(ASKED) ? 'yes' : ''; } catch (e) { return 'never'; } }; let word = '';       // never: no storage at all, and nothing to promise
  const heard = ok => { const w = asked() === 'never' ? '' : ok ? 'yes' : asked() ? 'no' : ''; if (w === word) return; word = w; if (MD.Panels && MD.Panels.refresh) MD.Panels.refresh(); };
  F.word = () => word;
  F.promise = function () { const k = keeper(); if (!k || word === 'yes' || asked()) return; try { root.localStorage.setItem(ASKED, String(Date.now())); Promise.resolve(k.persist()).then(heard, () => heard(false)); } catch (e) { /* then not */ } };
  { const k = keeper(); if (k) try { Promise.resolve(k.persisted()).then(heard, () => {}); } catch (e) { /* nor here */ } }

  /* ---------- the reminder has a place to press. What came of it is said on the strip itself ---------- */
  F.ask = function (el, what) {
    el.classList.add('ask'); el.insertAdjacentHTML('beforeend', '<em class="t-acts"><button type="button" class="btn primary">' + (what === 'file' ? 'Keep a file now' : 'Show me') + '</button><button type="button" class="btn">Later</button></em>');
    const [yes, no] = el.querySelectorAll('button'), say = el.querySelector('span'); no.onclick = () => el.remove();
    yes.onclick = () => {
      if (what !== 'file') { el.remove(); return MD.App.show('settings'); }
      yes.disabled = true; el._stay = true; F.keep(MD.Panels.mine(), (text, bad) => { say.textContent = text; if (/^(Kept|Not kept)/.test(text)) { yes.disabled = false; yes.hidden = !bad; no.textContent = 'Good'; el._stay = false; } });
    };
  };

  /* ---------- out ---------- */
  let waits = null;                                       // what the phone, or the person, has not answered yet
  const clock = () => { const d = new Date(); return two(d.getHours()) + ':' + two(d.getMinutes()); };
  F.kept = function (ok) {
    const w = waits; if (!w) return; waits = null; if (ok !== true) return w.say('Not kept. Nothing was written, and nothing is lost.', true);
    const s = MD.Meta.save; if (s === w.of) { s.seenTips.filed = Date.now(); s.seenTips.copy = Math.max(s.seenTips.copy || 0, s.totals.time / 3600 + 20); MD.Meta.persist(); }      // and nobody reminds him for a while. Unless he has started over since: that one lies in no file
    w.say('Kept at ' + clock() + ': ' + w.what + '. It went out as ' + w.name + (w.how === 'browser' ? ', and lies where your downloads go.' : '.'));
  };
  F.keep = function (what, say) {
    const how = F.can(), name = F.name(), text = MD.Meta.export(), w = waits = { what, say, name, how, of: MD.Meta.save }, done = ok => { if (waits === w) F.kept(ok); }; if (!how) return done(false);
    try {
      if (how === 'app') { say('Your phone asks where to put it.'); app().saveFile(name, text); }
      else if (how === 'claude') { say('On its way. You may be asked first.'); Promise.resolve(shop.save({ filename: name, data: text })).then(() => done(true), () => done(false)); }
      else { const a = doc.createElement('a'), url = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.href = url; a.download = name; a.style.display = 'none'; doc.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60e3); done(true); }
    } catch (e) { done(false); }
  };

  /* ---------- in: the text, or why not. Closing the dialog says nothing at all ---------- */
  let field = null;
  F.open = function (got) {
    if (field) field.remove(); const n = field = doc.createElement('input'); n.type = 'file'; n.accept = '.txt,.json,text/plain,application/json'; n.id = 'md-file'; n.hidden = true; doc.body.append(n);      // some browsers forget one that is not on the page
    n.addEventListener('change', () => {
      const f = n.files && n.files[0]; n.remove(); if (field === n) field = null; if (!f) return; if (f.size > F.MOST) return got('', 'That file is over 5 MB, and no save is. Nothing was changed.');
      const r = new FileReader(); r.onload = () => got(String(r.result).replace(/^\ufeff/, ''), ''); r.onerror = () => got('', 'That file could not be read. Nothing was changed.'); r.readAsText(f);
    });
    n.click();
  };
})(typeof window !== 'undefined' ? window : globalThis);
