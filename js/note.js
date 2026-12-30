/* A note in the coffin. At the first burial he may write one line to be buried with. Nobody mentions it again until the last door has been answered, and then
   somebody hands it back (js/ui/note.js: the scrap in the burial box, the detail when he is dug up, the picture in the ending, the paper on the page of the door).
   Loads in Node, after js/endgame.js, whose E.finish it wraps.

   save.note = '' (never asked) or the line, at most MAX letters. A save that was buried before there was a note is asked at its next burial.
   save.seenTips['note-due'] = 1: he has got to the bottom with it and has not been handed it yet. ['cut-note'] = 1: he has.
   MD.Note = { LINE, MAX, line(raw) -> clean text or '', typed(raw) -> the same while he is still typing, letters(text) -> [as many as a reader would count], text(), ask() -> is the question open?,
     write(text) -> bool, due() -> hand it to him in the next ending?, read(), told() } */
(function (root) {
  'use strict';
  const MD = root.MD, M = MD.Meta, E = MD.Endgame, N = MD.Note = {};
  N.LINE = 'If somebody knocks, be kind. It may be me.'; N.MAX = 60; const UNITS = 240;      // and no more than this however the letters are put together

  /* ================= the line ================= */
  const seg = typeof Intl === 'object' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null, FLAG = /^\p{RI}$/u, TAIL = /^[\p{M}\p{Emoji_Modifier}\u200d\u{e0020}-\u{e007f}]$/u;
  /* what belongs together stays together: accents, families, flags */
  N.letters = s => {
    if (seg) return Array.from(seg.segment(s), x => x.segment); const out = [];
    for (const c of s) { const i = out.length - 1; if (i >= 0 && (TAIL.test(c) || out[i].endsWith('\u200d') || FLAG.test(c) && FLAG.test(out[i]))) out[i] += c; else out.push(c); } return out;
  };
  const cut = s => { let n = 0, out = ''; for (const c of N.letters(s)) { if (n++ >= N.MAX || out.length + c.length > UNITS) break; out += c; } return out; };
  /* one line. No halves of letters, nothing invisible that turns the text round or hides in it, except what joins letters */
  N.typed = raw => (typeof raw !== 'string' ? '' : cut(raw.slice(0, 2000).replace(/\p{Cs}/gu, '').normalize('NFC').replace(/\r\n?|[\p{Cc}\p{Zl}\p{Zp}]/gu, ' ').replace(/[\p{Cf}\p{Co}]/gu, c => (/[\u200c\u200d\u{e0020}-\u{e007f}]/u.test(c) ? c : ''))));
  N.line = raw => { const s = typeof raw !== 'string' ? '' : N.typed(raw.slice(0, 2000).replace(/\s+/g, ' ').trim()).replace(/\s+/g, ' ').trim(); return /[\p{L}\p{N}\p{P}\p{S}]/u.test(s) ? s : ''; };

  /* ================= what has become of it ================= */
  const tips = () => M.save.seenTips;
  N.text = () => (typeof M.save.note === 'string' ? M.save.note : '');
  N.ask = () => !N.text();
  /* once. Nothing written, or nothing that can be seen: the line that was on the paper goes in */
  N.write = s => { if (!N.ask()) return false; M.save.note = N.line(s) || N.LINE; M.persist(true); return true; };
  N.read = () => !!N.text() && !!tips()['cut-note'];
  /* the first ending is always the one it comes back in. Whoever had seen that before he was asked gets it with his next win */
  N.due = () => !!N.text() && !tips()['cut-note'] && (!!tips()['note-due'] || !!E && E.won() > 0 && !tips()['cut-ending']);
  N.told = () => { if (!N.due()) return; tips()['cut-note'] = 1; delete tips()['note-due']; M.persist(true); };
  /* every descent that counts ends here, watched or not, and one that was cut off by a closed page as well */
  if (E) { const finish = E.finish; E.finish = function (run) { const sum = finish.apply(this, arguments); if (run && run.won && N.text() && !tips()['cut-note']) tips()['note-due'] = 1; return sum; }; }
})(typeof window !== 'undefined' ? window : globalThis);
