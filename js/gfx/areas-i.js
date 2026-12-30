/* Marrowdeep: pictures of the five things the keepers leave behind (js/data/endgame.js, gift). Loads after icons.js and armoury-art.js and goes in front of them:
   an item with one of these unique ids gets its own drawing with the usual trim, everything else is handed straight on. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit; if (!K || !MD.Icons || !MD.Icons.itemCanvas) return;
  const N = 32, FLAT = { bevel: 0, edge: false, dither: 0 }, CLIP = Object.assign({ clip: true }, FLAT), n = K.noise(171), cloth = (x, y) => n(x, y) * 0.3;
  const GOLD = '#e8b44c', GOLDD = '#8f5f2a', STEEL = '#b4bccb', RED = '#c8303c', H = o => Object.assign({ bevel: 2, sheen: 0.8 }, o);
  const ART = {
    doormanshat(p) {
      p.ellipse(16, 24, 13, 3.6, '#1f5444', H()); p.part('#2f8464', g => { g.moveTo(8, 24); g.bezierCurveTo(10, 17, 8, 12, 6, 7); g.quadraticCurveTo(16, 3, 26, 7); g.bezierCurveTo(24, 12, 22, 17, 24, 24); g.quadraticCurveTo(16, 27, 8, 24); }, H({ bevel: 4 })); p.ellipse(16, 6.8, 9.6, 2, '#46a884', FLAT);
      p.part(GOLD, g => { g.moveTo(9, 18); g.quadraticCurveTo(16, 21, 23, 18); g.lineTo(23.6, 23); g.quadraticCurveTo(16, 26, 8.4, 23); g.closePath(); }, H({ bevel: 1 })); p.ellipse(11, 18, 3, 3.4, RED, { bevel: 2 }); p.px(11, 18, '#ffe08a', 1, 1); p.part('#1f5444', g => { g.lineWidth = 1.6; g.moveTo(3.4, 24.6); g.quadraticCurveTo(16, 30, 28.6, 24.6); g.stroke(); return 'stroked'; }, H({ bevel: 1 }));
    },
    lastsuit(p) {
      p.part(STEEL, g => { g.lineWidth = 1.3; g.arc(16, 4, 2, PI, 1.4); g.lineTo(16, 8); g.stroke(); return 'stroked'; }, H({ bevel: 1 })); p.line([[6, 11], [16, 7], [26, 11]], 1.8, '#a8703c');
      for (const s of [-1, 1]) p.poly([[16 + s * 7, 9], [16 + s * 12, 12], [16 + s * 13, 26], [16 + s * 9, 26.6], [16 + s * 8, 16]], '#4e4864', { bevel: 2, tex: cloth, dark: s > 0 ? 0.15 : 0 }); p.poly([[8, 9], [16, 11], [24, 9], [24.6, 29], [16, 30], [7.4, 29]], '#5a5474', { bevel: 3, tex: cloth }); for (const x of [9.6, 12, 20, 22.4]) p.line([[x, 11], [x, 29]], 0.8, '#a49cba', { clip: true });
      p.poly([[12, 8.6], [20, 8.6], [16, 20]], '#efe8e0', { bevel: 1 }); p.poly([[15, 10], [17, 10], [17.4, 16], [16, 18.6], [14.6, 16]], '#a83048', FLAT); for (const s of [-1, 1]) p.poly([[16 + s * 3.4, 8], [16 + s * 7, 10], [16 + s * 5, 15], [16, 21]], '#36304a', { bevel: 1 }); p.px(16, 23, GOLD, 1, 1); p.px(16, 26, GOLD, 1, 1);
      // the exception
      p.rect(19, 16.6, 4.4, 1.6, '#28223a', FLAT); p.poly([[19.6, 17], [20.4, 14], [21.4, 15.4], [22.4, 13.6], [23, 17]], RED, FLAT);
    },
    missingvoice(p) {
      p.part('#c8a468', g => { g.lineWidth = 1.4; g.moveTo(5, 0); g.quadraticCurveTo(6, 7, 15, 8); g.moveTo(27, 0); g.quadraticCurveTo(26, 7, 17, 8); g.stroke(); return 'stroked'; }, { bevel: 1 });
      p.rect(13.4, 5, 5.4, 5, '#b8804c', { bevel: 1 }); p.rect(12, 9, 8, 2.4, GOLD, H({ bevel: 1 })); p.blob([[13, 11], [19, 11], [19.6, 14], [25, 19], [25, 26], [21, 30], [11, 30], [7, 26], [7, 19], [12.4, 14]], '#3c6488', H({ bevel: 4, sheen: 1 }));
      p.glow(16, 22.6, 0.01, '#7cc8ff', 9); p.ellipse(16, 22.4, 5.6, 4.4, '#d85468', { bevel: 1 }); p.ellipse(16, 22.6, 4, 3, '#28081c', FLAT); p.rect(13.6, 19.8, 4.8, 1.4, '#fff4dc', FLAT); p.ellipse(16, 24.6, 2.2, 1, '#f08a94', FLAT); p.line([[9.4, 19.6], [9, 25]], 1.2, '#d0ecff', { clip: true }); p.px(10, 17, '#ffffff', 1, 2);
    },
    plumbline(p) {
      p.part('#8a4a30', g => { g.lineWidth = 6; g.moveTo(1, 6); g.quadraticCurveTo(16, 12, 31, 6); g.stroke(); return 'stroked'; }, { bevel: 2, tex: cloth }); p.part('#d8a468', g => { g.lineWidth = 0.8; g.setLineDash([1.6, 1.4]); g.moveTo(1, 4.4); g.quadraticCurveTo(16, 10.4, 31, 4.4); g.moveTo(1, 7.8); g.quadraticCurveTo(16, 13.8, 31, 7.8); g.stroke(); return 'stroked'; }, CLIP);
      p.rect(11, 4.6, 10, 8.6, GOLD, H({ sheen: 1 })); p.rect(13.4, 7, 5.2, 4, '#5a2c20', FLAT); p.line([[16, 13], [16, 18]], 1.2, '#f4e8c8', { clip: false }); p.rect(14, 16.4, 4.4, 2.6, GOLDD, H({ bevel: 1 })); p.poly([[11.6, 19], [20.6, 19], [21.6, 22], [16.1, 31], [10.6, 22]], GOLD, H({ bevel: 3, sheen: 1 })); p.poly([[14.8, 28.4], [17.4, 28.4], [16.1, 31]], STEEL, FLAT);
    },
    sparekey(p) {
      p.with({ x: 16, y: 16, rot: -0.75 }, () => {
        p.part(GOLD, g => { g.arc(0, -8, 6.6, 0, 7); g.closePath(); g.moveTo(3.4, -8); g.arc(0, -8, 3.4, 0, -7, true); g.closePath(); }, H({ sheen: 1 })); for (const s of [-1, 1]) p.ellipse(s * 6.4, -8, 1.8, 1.8, GOLD, H({ bevel: 1 })); p.ellipse(0, -15, 1.8, 1.8, GOLD, H({ bevel: 1 })); p.rect(-3, -2, 6, 2.4, GOLDD, H({ bevel: 1 })); p.rect(-1.5, -1, 3.2, 17, GOLD, H({ sheen: 1 })); p.rect(1, 9, 5, 2.4, GOLD, H({ bevel: 1 })); p.rect(1, 13, 6, 2.6, GOLD, H({ bevel: 1 })); p.rect(5, 10, 1.6, 2.6, GOLD, H({ bevel: 1 }));
      });
      // a label, and nothing on it
      p.line([[8, 8], [6, 15], [8, 19]], 1, RED, { clip: false }); p.poly([[5, 19], [8, 17], [12, 19], [13, 27], [6, 28.4]], '#efe2c2', { bevel: 1 }); p.px(8, 19, '#5a3f48', 1, 1); p.line([[7, 23], [11, 22.4]], 0.9, '#a8908c', { clip: true }); p.line([[7.4, 25.4], [10, 25]], 0.9, '#a8908c', { clip: true });
    }
  }, PI = Math.PI;

  const sprites = {}, done = {}, mine = it => !!it && typeof it.unique === 'string' && Object.prototype.hasOwnProperty.call(ART, it.unique), draw = id => sprites[id] || (sprites[id] = K.draw(N, N, ART[id]));
  /* the trim a unique gets everywhere else: haze and halo behind, brackets and glints in front */
  function canvas(it) {
    const r = MD.clamp(it.rarity | 0, 0, 4), key = it.unique + r + MD.RARITIES[r].color; if (done[key]) return done[key];
    const s = draw(it.unique), c = K.cv(N, N), x = c.getContext('2d'), rgb = K.hex(MD.RARITIES[r].color).map(Math.round).join(','), a = v => 'rgba(' + rgb + ',' + v + ')', d = s.color.getContext('2d').getImageData(0, 0, N, N).data, on = (i, j) => i >= 0 && j >= 0 && i < N && j < N && d[(j * N + i) * 4 + 3];
    const g = x.createRadialGradient(16, 17, 2, 16, 17, 17); g.addColorStop(0, a(0.16 + r * 0.07)); g.addColorStop(1, a(0)); x.fillStyle = g; x.fillRect(0, 0, N, N);
    const near = (i, j, q) => { for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) if (u * u + v * v <= q * q && on(i + u, j + v)) return true; return false; };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!on(i, j)) { const q = near(i, j, 1) ? 0.95 : near(i, j, 2) ? 0.4 : 0; if (q) { x.fillStyle = a(q); x.fillRect(i, j, 1, 1); } }
    x.drawImage(s.color, 0, 0); x.drawImage(s.glow, 0, 0);
    x.fillStyle = a(0.95); for (const [i, j, sx, sy] of [[0, 0, 1, 1], [31, 0, -1, 1], [0, 31, 1, -1], [31, 31, -1, -1]]) for (let k = 0; k < 2 + r; k++) { x.fillRect(i + sx * k, j, 1, 1); x.fillRect(i, j + sy * k, 1, 1); }
    for (const [i, j, q] of [[26, 6, 3], [5, 22, 2], [27, 26, 1]]) { x.fillStyle = a(0.9); for (let k = -q; k <= q; k++) { x.fillRect(i + k, j, 1, 1); x.fillRect(i, j + k, 1, 1); } x.fillStyle = '#fffaf0'; x.fillRect(i, j, 1, 1); if (q > 1) { x.fillRect(i - 1, j, 3, 1); x.fillRect(i, j - 1, 1, 3); } }
    return done[key] = c;
  }
  const old = { itemCanvas: MD.Icons.itemCanvas, itemSprite: MD.Icons.itemSprite, item: MD.Icons.item, itemHtml: MD.Icons.itemHtml, itemPaint: MD.Icons.itemPaint };
  Object.assign(MD.Icons, {
    itemCanvas: it => (mine(it) ? canvas(it) : old.itemCanvas.call(MD.Icons, it)),
    itemSprite: it => (mine(it) ? draw(it.unique) : old.itemSprite.call(MD.Icons, it)),
    itemPaint: it => (mine(it) ? ART[it.unique] : old.itemPaint.call(MD.Icons, it)),
    item(it) { if (!mine(it)) return old.item.call(MD.Icons, it); const c = canvas(it); return c.url || (c.url = c.toDataURL()); },
    itemHtml(it, o) { if (!mine(it)) return old.itemHtml.call(MD.Icons, it, o); o = o || {}; const s = o.size || N; return '<img class="ico-item' + (o.cls ? ' ' + o.cls : '') + '" src="' + this.item(it) + '" width="' + s + '" height="' + s + '" alt="" draggable="false" style="image-rendering:pixelated">'; }
  });
})(typeof window !== 'undefined' ? window : globalThis);
