/* Marrowdeep, the mason is paid by the letter. Now and then the joke on the stone stops where the money ran out, in the middle of a word, or it is padded because there was plenty, and once in a while the next stone begins
   with the letters the last one still had coming. js/data/epitaphs.js picks the line and calls X.letters() with it, once for each summary, so the stone says the same however often it is painted, and a screen reader gets the very same words.
   Only for somebody who died, never on a stone with a record on it. What killed him is written under the stone by js/cause.js and is nobody's to shorten.
   save.mason = { n: stones since the last time, owed: letters for the next stone, told: 1 once the hint was given }. Loads after js/data/epitaphs.js. */
(function (root) {
  'use strict';
  const MD = root.MD, X = MD.Epitaphs;
  /* What he brings home is counted in ordinary purses: the gold of one ordinary kill on the floor he fell on, without what makes him find more. A floor pays about ten, and twelve floors on the way down about a hundred.
     poor, rich: so many are hardly any, so many are plenty. A steady hero has much the same every time, so he is also measured by what he usually has (the middle one of the last twenty descents): less than half of it is poor, half as much again is rich,
     and with every stone since the last time the mason looks a little closer, by step, up to four fifths and up to a tenth more.
     gap: stones in between. cut, pad: how often after that. Together about one stone in fifteen. owe: how often the rest comes on the next one. most: letters there is room for */
  const T = X.mason = { poor: 12, rich: 60, less: 0.5, more: 1.5, step: 0.02, gap: 6, cut: 1 / 4, pad: 1 / 8, owe: 1 / 3, rest: 22, most: 150 };
  X.HINT = 'The mason is paid by the letter. He counts your gold first.';

  /* what a rich man gets, by the line as it is written in js/data/epitaphs.js. Lines that are not here get one of TAILS */
  const PADDED = X.PADDED = {
    'Did not care for it.': 'Did not, all things being weighed, considered, and looked at twice, care for it.',
    'He had only come to look.': 'He had only come to look, or to see, or, as others put it, to have a look.',
    'The stairs are the worst part. He would know.': 'The stairs, which is to say the steps, are the worst part, or portion. He would know, and does.',
    'Got the hang of it. Then the drop.': 'Got the hang, the knack and the general idea of it. Then, directly afterwards, the drop.',
    'He was still reading the instructions.': 'He was still, at that time and for the time being, reading, or perusing, the instructions.',
    'One more floor, he said.': 'One more floor, he said. One. More. Floor. Those were the words, in that order.',
    '{by}, again. They should marry.': '{by}, again, once more, and not for the first time. They should marry, wed, and be joined in matrimony.',
    'The usual place.': 'The usual, customary, habitual and by now quite well known place.',
    'Floor {floor}. He rents here now.': 'Floor {floor}, that being the one after the one before it. He rents here now.',
    'Asked for the manager. Got {by}.': 'Asked for the manager, the person in charge, and whoever is above that. Got, in the end, {by}.',
    'Lost on points. The points were sharp.': 'Lost on points. The points were sharp, and pointed, and there were several points to them.',
    'Filled in the wrong form. Was filled in himself.': 'Filled in the wrong form, in full, in ink, and three times over. Was then filled in himself.',
    'The floor won.': 'The floor, also known as the ground, and to many as the thing one stands on, won.',
    'Looked everywhere but down.': 'Looked left, right, up, behind him, left again, and everywhere but down.',
    'Buried {kills}. Lost count, then lost.': 'Buried {kills}, one after the other, each in turn, and all in all. Lost count, then lost.',
    'He could have had a proper job.': 'He could have had a proper, respectable, regular and, if one may say so, dry job.',
    'Cremation was included.': 'Cremation, by which is meant fire, and by fire, burning, was included.',
    'He had always wanted to be warm.': 'He had always, from an early age and without interruption, wanted to be warm.',
    'It was something he ate. It was something that ate him.': 'It was something he ate. It was also, to look at it from the other side, something that ate him.',
    'Kept nicely.': 'Kept nicely, neatly, coldly, and for the foreseeable future.',
    'He will keep.': 'He will, barring a thaw, a fire or an early spring, keep.',
    'Eaten, in part, by {by}.': 'Eaten, in part, then in another part, and then in the remaining parts, by {by}.',
    'He was told it does not bite.': 'He was told, assured, and given to understand that it does not bite.',
    '{by} has been doing this longer.': '{by} has been doing this longer, by which is meant for more time.',
    'Lost an argument about who was buried here.': 'Lost an argument, a dispute, and finally a discussion about who was buried here.',
    'They were colleagues, in a way.': 'They were colleagues, in a way, in a manner of speaking, and in the same hole.',
    'Flattened by {by}. Closed casket.': 'Flattened, levelled, smoothed, and made altogether even by {by}. Closed casket.',
    'He asked it to stop. It has no ears.': 'He asked it to stop, to cease, to desist, and to leave off. It has no ears.',
    'Wound up. By {by}.': 'Wound up, as one winds up a clock, or an estate. By {by}.',
    'Converted, abruptly.': 'Converted, abruptly, suddenly, all at once, and before he had finished saying no.',
    'They have added him to the hymn.': 'They have added him to the hymn, after the second verse, before the third, and during the chorus.',
    'It is hard to say which part did it.': 'It is hard, difficult, and not at all easy to say which part did it.',
    'He read the terms on the way down.': 'He read the terms, the conditions, the small print, and the terms again on the way down.',
    'Warmly received.': 'Warmly received, warmly welcomed and, once he was inside, warmly everything else.',
    'Dug {kills} graves. The next was a perfect fit.': 'Dug {kills} graves, or holes, as they are called when empty. The next was a perfect fit.',
    '{by} sends no regrets.': '{by} sends no regrets, no flowers, no card, and nothing else either.',
    'Went to see about a noise. It was {by}.': 'Went to see, look, and generally find out about a noise. It was, to be quite exact about it, {by}.',
    'Last words: “It is only {by}.”': 'Last words, before which there had been others, and after which there were none: “It is only {by}.”',
    'Knew the risks. Had written them down somewhere.': 'Knew the risks. Had written them down somewhere, or elsewhere, or in some other place.',
    'Told {by} to form a queue. It did not.': 'Told {by} to form a queue, or line. It did not form a queue. Nor did it form a line.',
    'Here lies a professional. Mostly here.': 'Here, in this place, at this spot, lies a professional. Mostly here, in this place, at this spot.',
    'Gone down in the world. Floor {floor}, to be exact.': 'Gone down in the world. Floor {floor}, to be exact, precise, and only a little tedious.',
    'It was going so well.': 'It was, up to the point at which it was not, and not a moment longer, going so well.',
    'Met {by}. It was mutual, briefly.': 'Met {by}. It was mutual, shared, and felt on both sides, briefly, and not for long.',
    'Finished early. Left his tools.': 'Finished early. Left his spade, his lantern, his other spade and, in one word, his tools.',
    'He dug his own. It saved a fee.': 'He dug his own. It saved a fee, a charge, a sum, and the price of it.',
    'Here lies, for once, the truth: it hurt.': 'Here lies, for once, the truth, the whole of it, and some that was left over: it hurt.',
    'Not lost. We know exactly where he is.': 'Not lost, mislaid, misplaced, or put down somewhere. We know exactly where he is. He is here.',
    'Gone to see how deep it is. Deep.': 'Gone to see how deep it is. Deep, and under that deeper, and so on in that direction.',
    'The spade has been returned. He has not.': 'The spade has been returned, handed back, and restored to its owner. He has not, has not, and has not.',
    'Six foot, by the end.': 'Six foot, or two yards, or seventy-two inches, or one of him, by the end.',
    'Rest in several places.': 'Rest in several places, namely there, there, over there, and under that.',
    'He would have wanted a bigger stone.': 'He would have wanted a bigger, larger, wider, taller and altogether less small stone.',
    'Back soon.': 'Back soon, shortly, before long, presently, and in any case by and by.'
  };
  const TAILS = X.TAILS = [' So it says here, and here is where it says so.', ' And so on, and so forth, and the like, and others of that kind.', ' That is the long and the short of it, and also the middle.', ' The same goes for the above, this being the below.', ' Read, agreed to, read again, and carved by hand.'];

  /* 'poor', 'rich' or '' */
  X.means = function (s, save, n) {
    const per = f => MD.cfg.goldPerKill(Math.max(1, f || 1)); if (typeof s.gold !== 'number' || !(s.gold >= 0)) return ''; const has = s.gold / per(s.floor);
    let gain = 1; try { gain = Math.max(1, MD.Meta && MD.Meta.save === save && MD.Meta.stats().goldGain || 1); } catch (e) { /* as found */ }
    const l = (save.history || []).filter(h => h && h.gold >= 0), end = l[l.length - 1]; if (end && end.floor === s.floor && end.kills === s.kills && end.gold === s.gold) l.pop();      // his own is written down by now
    const all = l.map(h => h.gold / per(h.floor)).sort((a, b) => a - b), usual = all.length > 3 ? all[all.length >> 1] : 0;
    if (has / gain < T.poor || usual && has < usual * Math.min(0.8, T.less + T.step * n)) return 'poor'; return has / gain > T.rich && (!usual || has > usual * Math.max(1.1, T.more - T.step * n)) ? 'rich' : '';
  };

  /* what no mason would leave standing by itself, neither here nor at the top of the next one */
  const RUDE = /^(anal?|arse?|ass|bast?|bum|coc|cock|coo?n|cra|crap|cum|cun|cunt|dam|dic|dick|dyk|fag|far|fart|fuc|hor|jap|kik|kin|nig|pae|pak|peni?|pis|piss|poo?|pub|rap|rape|scu|sex|shi|shit|slu|slut|sod|spa|spi|suc|tar|ti|tit|tits|tur|turd|twa|wan|wank|who)$/i, LETTER = /\p{L}/u;
  /* every place where the money may run out: inside a word of three letters or more, in the second half */
  X.places = function (t) {
    const out = [], from = Math.max(8, Math.floor(t.length * 0.5));
    for (let i = from; i < t.length - 2; i++) {
      if (!LETTER.test(t[i - 1]) || !LETTER.test(t[i])) continue; let a = i, b = i; while (a && LETTER.test(t[a - 1])) a--; while (b < t.length && LETTER.test(t[b])) b++;
      if (b - a > 2 && !RUDE.test(t.slice(a, i)) && !RUDE.test(t.slice(i, b))) out.push(i);
    }
    return out;
  };
  X.pad = function (whole, line, s, title, rng) {
    const own = Object.prototype.hasOwnProperty.call(PADDED, line) && X.fill(PADDED[line], s, title); if (own && own.length <= T.most) return own;
    const l = TAILS.filter(q => whole.length + q.length <= T.most); return l.length ? whole + rng.pick(l) : '';
  };

  const hints = new WeakMap();
  /* the one line about it, on the board under the stone it is about, and never again */
  X.hint = s => hints.get(s) || '';
  X.letters = function (whole, line, s, save, title) {
    const m = save.mason && typeof save.mason === 'object' ? save.mason : (save.mason = X.account()), best = s.newBest || s.placeBest || (s.records || []).length; if (best) return whole; m.n++;
    if (m.owed) { const t = m.owed + ' ' + whole; m.owed = ''; return t; }
    if (m.n <= T.gap || s.left || s.stale || !s.by) return whole; const rng = MD.rng((s.seed || 1) * 7 + s.kills * 13 + s.floor * 101 + 5), means = X.means(s, save, m.n); let out = '';
    if (means === 'poor' && rng() < T.cut) { const owe = rng() < T.owe, all = X.places(whole), l = owe ? all.filter(i => whole.length - i <= T.rest) : all, i = l.length ? rng.pick(l) : 0; if (i) { out = whole.slice(0, i); if (owe) m.owed = whole.slice(i); } }
    else if (means === 'rich' && rng() < T.pad) out = X.pad(whole, line, s, title, rng);
    if (!out) return whole; m.n = 0; if (!m.told) { m.told = 1; hints.set(s, X.HINT); } return out;
  };
  /* a clean one, out of whatever a save has of it */
  X.account = function (raw) {
    const q = raw && typeof raw === 'object' ? raw : {}, owed = typeof q.owed === 'string' && /^\p{L}[\p{L} ,.’”:-]*$/u.test(q.owed) && q.owed.length <= T.rest ? q.owed : '';
    return { n: typeof q.n === 'number' && q.n > 0 && isFinite(q.n) ? Math.min(999, Math.floor(q.n)) : 0, owed, told: q.told ? 1 : 0 };
  };
})(typeof window !== 'undefined' ? window : globalThis);
