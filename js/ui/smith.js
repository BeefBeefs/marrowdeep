/* Marrowdeep, the smith left alone with it: "Let him try until it is better" on a worn piece in Gear. The count, the price and what better means are in js/meta.js (M.series, M.goOn); this presses for him,
   a few times a second or many at once when the dust lasts for hundreds, shows it, and says afterwards what it came to. js/ui/panels.js draws the card round it.
   MD.SmithUI = { runs(it), button(it), choice(it), running(), told(it) -> the sentence over the two answers or '', act(data, K) }. K: { paint(), landed() } of the page.
   He puts the hammer down when nobody looks: the card closed, another page, the panel shut. The best answer so far waits in item.offer then, as always. Styles in css/smith.css. */
(function (root) {
  'use strict';
  const MD = root.MD = root.MD || {}, doc = root.document; if (!doc) return; const X = MD.SmithUI = {}, EVERY = 240, TURNS = 40;      // ms between two looks at him, and how many of those a series takes at most
  const M = () => MD.Meta, fmt = v => MD.fmt(v), tries = n => (n === 1 ? 'One try' : fmt(n) + ' tries'), PARTS = [[0.25, 'A quarter'], [0.5, 'Half'], [1, 'All of it']];
  let open = null, s = null, timer = 0, began = 0, said = null, K = null;      // open: uid of the piece whose choice is unfolded. said: { uid, rf, text } of the last series, until he answers

  X.runs = it => !!s && !!it && s.uid === it.uid;
  X.button = it => '<button type="button" class="btn" data-act="until" data-v="' + (open === it.uid ? 'shut' : 'open') + '" data-uid="' + MD.esc(it.uid) + '" aria-expanded="' + (open === it.uid) + '"' + (M().reforgeCost(it) > (M().save.dust || 0) && open !== it.uid ? ' disabled' : '') + '>Let him try until it is better</button>';
  X.choice = function (it) {
    if (open !== it.uid) return ''; const dust = M().save.dust || 0;
    return '<section class="until" data-k="until" role="group" tabindex="-1" aria-label="How much dust he may use"><p>He reforges it again and again until something better comes out or the dust is gone. Then you see both, and yours stays yours until you say so.' + (it.offer ? ' <b>What he holds out now goes.</b>' : '') + '</p><div class="until-b">' + PARTS.map(([k, name]) => {
      const p = Math.floor(dust * k), q = M().series(it.uid, p); return '<button type="button" class="btn" data-act="until" data-v="' + k + '" data-uid="' + MD.esc(it.uid) + '"' + (q ? '' : ' disabled') + '><span>' + name + ' <em class="gold">' + fmt(p) + ' dust</em></span><small>' + (q ? 'up to ' + tries(q.max).toLowerCase() : 'not enough for one try') + '</small></button>';
    }).join('') + '</div></section>';
  };
  X.running = () => '<section class="until on" data-k="until" role="group" tabindex="-1" aria-label="The smith is at work"><p><b>' + (s.tries ? tries(s.tries) + ', ' + fmt(s.spent) + ' dust.' : 'He spits in his hands.') + '</b> ' + (s.tries ? 'Nothing better so far.' : '') + '</p><span class="bar" aria-hidden="true"><i style="transform:scaleX(' + Math.min(1, s.spent / s.purse).toFixed(3) + ')"></i></span><p class="fine">He stops at ' + fmt(s.purse) + ' dust.</p><button type="button" class="btn" data-act="until" data-v="stop">Stop him</button></section>';
  X.told = it => (said && it.offer && said.uid === it.uid && said.rf === it.rf ? said.text : '');

  function end(why) {
    clearInterval(timer); timer = 0; const d = s, it = d && M().item(d.uid); s = null; open = null; if (!d) return;
    const cost = fmt(d.spent) + ' dust', best = d.tries > 1 ? ' This is the best of them.' : ' This is what came of it.';
    if (it && d.tries) said = { uid: d.uid, rf: it.rf, text: why === 'better' ? (d.tries > 1 ? 'Something better came out at try ' + fmt(d.tries) + '.' : 'Something better came out at the first try.') + ' It cost ' + cost + '.' : why === 'stop' ? 'You stopped him. ' + tries(d.tries) + ' for ' + cost + ', nothing better.' + best : why === 'left' ? 'You left, so he stopped. ' + tries(d.tries) + ' for ' + cost + ', nothing better.' + best :
      why === 'tired' ? tries(d.tries) + ' for ' + cost + ', nothing better, and his arm is tired.' + best : tries(d.tries) + ' for ' + cost + ', nothing better.' + best };
    if (why === 'left') M().persist(true); else K.landed(!!(it && d.tries));
  }
  function turn() {
    const n = doc.querySelector('.pnl-gear .until.on'); if (!n || !n.offsetParent) return end('left');
    M().goOn(s, Math.ceil(s.max / TURNS)); MD.UI.sfx('enhance'); if (s.over) end(s.over); else K.paint();
  }
  X.act = function (d, k) {
    K = k; if (d.v === 'stop') { if (s && performance.now() - began > 600) end('stop'); return; }      // a double press on the sum is no change of mind
    if (s) return; if (d.v === 'open') { open = d.uid; return; } if (d.v === 'shut') { open = null; return; }
    const it = M().item(d.uid), q = it && M().series(it.uid, Math.floor((M().save.dust || 0) * +d.v)); if (!q) return; s = q; said = null; began = performance.now(); timer = setInterval(turn, EVERY);
  };
})(typeof window !== 'undefined' ? window : globalThis);
