/* Marrowdeep, what he is called. Asked once, when a new game begins, and never before a descent (js/ui/name.js). It is cut into his stone, and may be changed on the Hero page at any time.
   Only letters the mason has: what the pixel letters can draw (js/gfx/pixelfont.js). Accents are taken off, other scripts are not taken at all, and the screen says so.
   Loads in Node, after js/meta.js. save.name = '' (never asked: a save from before there were names) or the name.
   MD.Name = { MAX, WORD, typed(raw) -> the same while he is still typing, line(raw) -> a clean name or '', odd(raw) -> is there a letter in it nobody can carve?, roll(not) -> one out of the hat, text(), set(raw) -> name } */
(function (root) {
  'use strict';
  const MD = root.MD, N = MD.Name = {}, M = MD.Meta;
  N.MAX = 16; N.WORD = 14;                                 // the whole of it, and one word of it: a longer word does not go on the stone
  const ALIKE = { 'ß': 'ss', 'æ': 'ae', 'Æ': 'Ae', 'œ': 'oe', 'Œ': 'Oe', 'ø': 'o', 'Ø': 'O', 'đ': 'd', 'Đ': 'D', 'ð': 'd', 'Ð': 'D', 'þ': 'th', 'Þ': 'Th', 'ł': 'l', 'Ł': 'L', 'ı': 'i', '’': "'", '‘': "'", '`': "'", '´': "'", '–': '-', '—': '-', '‐': '-', '‑': '-' };
  const fold = raw => String(raw).slice(0, 400).normalize('NFC').replace(/[^\x20-\x7e]/g, c => ALIKE[c] || c).normalize('NFD').replace(/\p{M}/gu, '').replace(/\s/g, ' '), BAD = /[^A-Za-z0-9 '&.\-]/gu;
  N.odd = raw => typeof raw === 'string' && fold(raw).replace(BAD, '') !== fold(raw);
  /* loose: as long as it is, for whoever wants to know how much too long */
  N.typed = (raw, loose) => { if (typeof raw !== 'string') return ''; const s = fold(raw).replace(BAD, '').replace(/^ +/, '').replace(/ {2,}/g, ' '); return loose ? s : s.replace(new RegExp('(\\S{' + N.WORD + '})\\S+', 'g'), '$1').slice(0, N.MAX); };
  N.line = raw => { const s = N.typed(raw).trim(); return /[A-Za-z0-9]/.test(s) ? s : ''; };

  const FIRST = ['Ada', 'Agnes', 'Alfred', 'Barnaby', 'Bertha', 'Clement', 'Cora', 'Digby', 'Edith', 'Edmund', 'Elspeth', 'Enid', 'Ezra', 'Fergus', 'Gideon', 'Greta', 'Hester', 'Horace', 'Ida', 'Ignatius', 'Jasper', 'Mabel', 'Magnus', 'Mildred', 'Mortimer', 'Nell', 'Obadiah', 'Odette', 'Osric', 'Percival', 'Prudence', 'Rufus', 'Silas', 'Tabitha', 'Thaddeus', 'Ursula', 'Wilfred', 'Winifred'],
    LAST = ['Ash', 'Barrow', 'Bell', 'Burrow', 'Clay', 'Coffin', 'Crypt', 'Ditch', 'Dredge', 'Flint', 'Hollow', 'Loam', 'Marl', 'Mole', 'Moss', 'Mould', 'Mudd', 'Peat', 'Pitt', 'Plumb', 'Shroud', 'Sod', 'Spade', 'Stone', 'Toller', 'Tombs', 'Wormwell', 'Yew'];
  N.FIRST = FIRST; N.LAST = LAST; const pick = l => l[Math.floor(Math.random() * l.length)];
  N.roll = not => { for (let i = 0; i < 200; i++) { const s = pick(FIRST) + ' ' + pick(LAST); if (s.length <= N.MAX && s !== not) return s; } return 'Ada Clay'; };

  N.text = () => (M && M.save && typeof M.save.name === 'string' ? M.save.name : '');
  /* nothing written, or nothing that can be read: one out of the hat */
  N.set = raw => { const s = N.line(raw) || N.roll(); M.save.name = s; M.persist(true); MD.bus.emit('change', { what: 'name' }); return s; };
})(typeof window !== 'undefined' ? window : globalThis);
