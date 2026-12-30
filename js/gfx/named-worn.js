/* Marrowdeep: pictures of relics that are worn: helms, coats, gloves, boots, belts, amulets and rings. What a def may say stands at the top of js/gfx/named.js. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit, def = MD.Named && MD.Named.def; if (!K || !def) return;
  const FLAT = { bevel: 0, edge: false, dither: 0 }, CLIP = Object.assign({ clip: true }, FLAT), H = o => Object.assign({ bevel: 2, sheen: 0.6, dither: 0.5 }, o);

  const { noise, mix } = K, n1 = noise(219), PI = Math.PI, INK = '#140b16', BONE = '#e8dcbc', GOLD = '#e2ae48', RED = '#c8303c';
  const grain = (x, y) => n1(x, y) * 0.6, dk = (c, t) => mix(c, INK, t == null ? 0.35 : t), S = o => H(Object.assign({ sheen: 0 }, o));
  /* a stroke of one width along any path */
  const cord = (p, c, w, path, o) => p.part(c, g => { g.lineWidth = w; path(g); g.stroke(); return 'stroked'; }, Object.assign({ bevel: 1 }, o)), twist = (x, y) => ((x + y) % 3 ? 0.7 : -1.5);
  const own = (name, icon) => def(name, { icon });

  /* ---------- helms ---------- */
  own('bucket', p => {      // worn the only way a bucket can be: the bail makes a chin strap
    cord(p, '#a7afba', 1.3, g => { g.moveTo(6, 21); g.bezierCurveTo(8, 30, 24, 30, 26, 21); }); p.rect(13, 26.2, 6, 2.6, '#a0683a', S({ bevel: 1 }));
    p.poly([[9, 3.6], [23, 3.6], [27, 20.6], [5, 20.6]], '#8f98a6', H({ bevel: 5 })); p.line([[9, 4], [23, 4]], 1.2, '#d6dee6', { clip: true }); p.line([[20.6, 5], [23, 19]], 0.9, '#5c6270', { clip: true }); for (const [x, y] of [[21, 6], [22, 10], [23, 17]]) p.px(x, y, '#d6dee6');
    p.poly([[10, 6], [14.6, 6.6], [15, 9], [11, 9.6]], '#6a7282', FLAT); p.line([[11, 10], [15.4, 9.4]], 0.9, '#dfe6ee');      // a dent
    cord(p, '#5c6270', 1, g => { g.moveTo(5, 18.4); g.quadraticCurveTo(16, 21.4, 27, 18.4); }, CLIP); cord(p, '#c3ccd8', 2.2, g => { g.moveTo(5, 20.4); g.quadraticCurveTo(16, 23.6, 27, 20.4); }, H({ bevel: 1 })); for (const x of [5, 25]) p.px(x, 19, '#4a505e', 2, 2);
    // two holes, made with whatever was at hand
    p.poly([[9.6, 13], [12, 12], [14, 13.6], [13.4, 16.6], [10, 16.6]], INK, FLAT); p.poly([[17.6, 13.6], [20, 11.8], [22.6, 13], [21.6, 16], [18.6, 16.6]], INK, FLAT); p.px(12, 14, '#ffe0a0'); p.px(19, 14, '#ffe0a0');
  });
  own('crowncold', p => {      // practice, practice, winter
    const ice = '#8fdcf0'; p.poly([[5.6, 14], [6, 9.6], [7.6, 10.4], [8.6, 8.6], [10.4, 14]], ice, H({ bevel: 1 })); p.poly([[21, 14], [25.4, 6], [26.6, 14]], ice, H({ bevel: 1 })); p.line([[23, 10.6], [25.6, 9.6]], 0.9, '#2f5f80', { clip: true });
    p.poly([[11.6, 14], [16, 3.2], [20.4, 14]], ice, H({ bevel: 0, dark: 0.15 })); p.poly([[11.6, 14], [16, 3.2], [16, 14]], '#d8f8ff', FLAT); p.line([[18, 9], [19, 13]], 0.8, '#5aa8cc', { clip: true });
    p.blob([[16, 11], [23, 12.6], [27, 18], [25.6, 27.6], [19.6, 28.6], [18, 22], [14, 22], [12.4, 28.6], [6.4, 27.6], [5, 18], [9, 12.6]], '#7f93b4', H({ bevel: 4 })); p.poly([[8, 18.6], [14.6, 19.6], [14, 22.4], [8.6, 21.6]], INK, FLAT); p.poly([[24, 18.6], [17.4, 19.6], [18, 22.4], [23.4, 21.6]], INK, FLAT); p.px(11, 20, '#9df6ff', 2, 1); p.px(20, 20, '#9df6ff', 2, 1);
    p.blob([[5, 15], [8, 12], [12, 13], [16, 11.6], [21, 13], [25, 12], [27.4, 15.4], [24, 16.6], [20, 16], [16, 17], [11, 16], [7, 17.4]], '#eaf6fb', S({ bevel: 2 })); for (const [x, l] of [[7.6, 5], [12, 3], [20.4, 3.4], [24.4, 6]]) p.poly([[x - 1.2, 16], [x, 16 + l], [x + 1.2, 16]], '#c6f0fa', FLAT);
  });
  own('foxmask', p => {      // one ear belongs to somebody else
    for (const s of [-1, 1]) cord(p, '#a83048', 1.5, g => { g.moveTo(16 + s * 10, 14); g.quadraticCurveTo(16 + s * 12.6, 18, 16 + s * 10.4, 25); });
    p.poly([[5, 14], [5.2, 3.4], [13.6, 9]], '#d8742c', S({ light: 0.15 })); p.poly([[7, 11], [7, 6.4], [11, 9.4]], '#4a2028', FLAT); p.poly([[27, 14], [27.4, 4.4], [25.4, 6.4], [24, 4.4], [18.4, 9]], '#8b8894', S()); p.poly([[25, 11], [24.6, 7.4], [21, 9.6]], '#3a2430', FLAT);
    p.poly([[5, 11], [11, 8.4], [21, 8.4], [27, 11], [26, 17.6], [19.6, 24], [17.6, 28.4], [14.4, 28.4], [12.4, 24], [6, 17.6]], '#de7a2e', H({ bevel: 4, sheen: 0.3 })); p.poly([[5.4, 14.6], [11, 18], [14.4, 23], [14.8, 28.4], [12.4, 24.6], [6, 18]], '#f4e8d4', FLAT); p.poly([[26.6, 14.6], [21, 18], [17.6, 23], [17.2, 28.4], [19.6, 24.6], [26, 18]], '#d8c8b8', FLAT); p.poly([[15, 9], [17, 9], [16.6, 15], [15.4, 15]], '#f4b060', FLAT);
    p.poly([[7.6, 14.4], [12.6, 15.4], [13.8, 18], [10, 17.4]], INK, FLAT); p.poly([[24.4, 14.4], [19.4, 15.4], [18.2, 18], [22, 17.4]], INK, FLAT); p.px(11, 16, '#ffd060', 1, 1); p.px(20, 16, '#ffd060', 1, 1); p.poly([[14, 26], [18, 26], [17.4, 28.6], [14.6, 28.6]], '#2a1620', { bevel: 1 }); p.px(14, 26, '#8a7480', 2, 1);
  });
  own('beak', p => {
    p.blob([[13, 9], [23, 8], [27.6, 13], [28, 22], [27, 28], [14, 28], [12.6, 20]], '#5b4c5c', H({ bevel: 4, sheen: 0.3 })); p.line([[25.6, 14], [26, 26]], 0.9, '#8a7688', { clip: true });
    // the stuffing: one part lavender
    for (const [x, y, u, v] of [[11, 20, 7.6, 26.6], [12.4, 21, 11, 28], [9, 19, 4.8, 21.4]]) { p.line([[x, y], [u, v]], 0.9, '#7c9a58'); for (let i = 0; i < 3; i++) p.px(u + (x - u) * i * 0.16 - 0.5, v + (y - v) * i * 0.24 - 1, i % 2 ? '#c9a2f0' : '#9a6ed8', 2, 1); }
    p.part('#dcc89c', g => { g.moveTo(17.6, 11); g.quadraticCurveTo(7, 12, 3.4, 24); g.quadraticCurveTo(9, 20, 18, 21.6); g.closePath(); }, H({ bevel: 3, sheen: 0.4 })); p.line([[16, 17.6], [10, 17.8], [5.4, 21.6]], 0.8, '#6e5440', { clip: true }); p.px(8, 16, '#6e5440'); p.px(11, 19, '#6e5440'); p.px(14, 19, '#6e5440');
    p.ellipse(18.4, 14.8, 4, 4, '#b8863c', H({ bevel: 1 })); p.ellipse(18.4, 14.8, 2.7, 2.7, '#a8202c', { bevel: 1, sheen: 1 }); p.px(17, 13, '#ffd8c0', 2, 1); p.line([[22, 15], [28, 17]], 1.4, '#2f2430', { clip: true });
    p.poly([[12.6, 3.6], [23.4, 3.6], [24.4, 8.4], [11.6, 8.4]], '#463a48', H({ bevel: 2 })); p.rect(11.8, 6.4, 12.6, 2, '#8a3a48', FLAT); p.ellipse(18, 9, 11.4, 1.9, '#54465a', H({ bevel: 1, light: 0.15 }));
  });
  own('widowveil', p => {      // a ring for each on the hem
    p.poly([[9, 7], [23, 7], [26, 15], [28.6, 27.6], [3.4, 27.6], [6, 15]], '#6a5a7e', H({ bevel: 4, sheen: 0.2 })); p.blob([[16, 7], [22, 10], [22.4, 16], [16, 23], [9.6, 16], [10, 10]], '#2a2034', FLAT); p.blob([[16, 8], [21, 11], [21, 15.6], [16, 21.6], [11, 15.6], [11, 11]], '#dcccc8', S({ bevel: 3 }));
    p.px(12, 13, INK, 3, 1); p.px(18, 13, INK, 3, 1); p.px(12, 12, '#8f7a86', 3, 1); p.px(18, 12, '#8f7a86', 3, 1); p.px(14, 18, '#a02c44', 4, 1); p.px(17, 17, '#a02c44', 2, 1); p.px(16, 15, '#a8949a', 1, 1);
    p.part('#b8a8d0', g => { for (let y = 9; y < 25; y++) for (let x = 5; x < 28; x++) if ((x + y) % 5 === 0 && (x - y + 60) % 5 === 0) g.rect(x, y, 1, 1); }, CLIP);
    for (const [a, b] of [[8.4, 6], [23.6, 26]]) p.line([[a, 15], [b, 25]], 0.9, '#40344e', { clip: true }); p.line([[4, 24.5], [28, 24.5]], 1, '#a898c0', { clip: true }); for (let i = 0; i < 7; i++) { const x = 4 + i * 3.6; p.px(x, 26, '#f4c85c', 2, 2); }
    p.ellipse(16, 8, 10.4, 1.9, '#3a2e48', H({ bevel: 1, light: 0.2 })); p.poly([[10.4, 3.4], [21.6, 3.4], [22.4, 7.6], [9.6, 7.6]], '#3a2e48', H({ bevel: 2 })); p.line([[10.6, 4], [19, 4]], 0.9, '#9484ac'); p.ellipse(22, 6.6, 3.2, 3, '#a8283e', { bevel: 1 }); p.px(21, 5, '#e87080', 2, 1); p.px(22, 7, '#5a1426', 2, 1);
  });
  own('papercrown', p => {      // from a cracker, kept together with tape
    const A = '#d85a92', C = '#58b8a4'; p.poly([[6, 20], [9.6, 12], [13, 18], [16, 12], [19, 18], [22.4, 12], [26, 20]], '#7a2c54', FLAT);
    const P = [[3.4, 9], [8, 16.4], [11.8, 9], [16, 16.8], [20.2, 9], [24, 16.4], [27, 12.4], [28.4, 14], [28, 25.4], [16, 28.4], [4, 25.4]]; p.poly(P, A, S({ bevel: 2 })); p.poly([[8, 16.4], [11.8, 9], [16, 16.8], [16, 29], [8, 27]], C, CLIP); p.poly([[24, 16.4], [28.6, 11], [28.6, 26], [24, 28]], C, CLIP);
    p.line([[11.8, 11], [12, 27]], 0.8, '#8fe0cc', { clip: true }); p.line([[20.2, 11], [20, 27]], 0.8, '#f4a0c4', { clip: true }); p.line([[5, 13], [5.6, 25]], 0.8, '#f4a0c4', { clip: true }); for (const x of [8, 16, 24]) p.line([[x, 17], [x, 28]], 0.8, '#6a2850', { clip: true });
    p.poly([[23.6, 16.8], [28.4, 13.6], [28, 20.4]], '#a4ecd8', FLAT); p.line([[23.6, 16.8], [28, 20.6]], 0.8, '#2c6a60');      // the tired point
    p.poly([[10.4, 21], [20.6, 18.6], [21.4, 21.8], [11, 24.2]], '#f0e4b8', FLAT); p.line([[12, 21.8], [19.6, 20]], 0.8, '#fffdf0'); p.px(10, 22, '#b8a478', 1, 2); p.px(21, 20, '#b8a478', 1, 2);
    cord(p, '#f2c04a', 1.2, g => { g.moveTo(6, 24); g.quadraticCurveTo(3.6, 26, 6, 27); g.quadraticCurveTo(8.6, 27, 7.4, 28.6); }); p.px(16, 6, '#f2c04a', 2, 2);
  });
  own('electedking', p => {      // carried by a show of hand
    p.ellipse(16, 18, 10.6, 3, '#6a4420', FLAT); const h = '#ffeab4', d = '#8a5820';
    p.poly([[3.6, 9.6], [8, 17], [10, 9], [13.6, 17], [18.4, 17], [22, 9], [24, 17], [28.4, 9.6], [27.4, 25], [16, 28], [4.6, 25]], GOLD, H({ bevel: 2, sheen: 0.8 })); for (const [x, y] of [[4, 9], [10, 8], [22, 8], [28, 9]]) p.ellipse(x, y, 1.6, 1.6, '#fff0c0', H({ bevel: 1 }));
    // the show of hand
    p.rect(14.4, 11, 3.2, 7, GOLD, H({ bevel: 1 })); p.px(14, 11, d, 4, 1); p.px(13, 3, d, 5, 4); for (const [x, y] of [[13, 4], [15, 3], [17, 4]]) p.px(x, y, h, 1, 8 - y); p.px(13, 7, h, 5, 4); p.px(18, 8, h, 1, 2); p.px(19, 6, h, 1, 3); p.px(17, 8, '#d8a850', 1, 3);
    cord(p, '#f6cc62', 3.4, g => { g.moveTo(4.6, 22.6); g.quadraticCurveTo(16, 26.8, 27.4, 22.6); }, H({ bevel: 1 })); for (const [x, y] of [[7, 22], [13, 24]]) p.px(x, y, RED, 2, 2);
    // the one vote
    p.with({ x: 21, y: 19.6, rot: 0.12 }, () => p.rect(-3, -4.6, 6.4, 8.6, '#fbf4e4', S({ bevel: 1, dither: 0 }))); for (let i = 0; i < 4; i++) { p.px(19 + i, 17 + i, RED); p.px(22 - i, 17 + i, RED); }
  });
  own('diver', p => {
    p.ellipse(16, 25.6, 12.6, 3.2, '#a8642e', H({ bevel: 2 })); p.rect(13.4, 3, 5.2, 3, '#c89048', H({ bevel: 1 })); for (const s of [-1, 1]) p.ellipse(16 + s * 11, 14.6, 1.9, 3.4, '#c89048', H({ bevel: 1 })); p.ellipse(16, 14.4, 10.6, 10, '#bd7638', H({ bevel: 6, sheen: 0.9 }));
    for (const x of [5, 9, 13, 18, 22, 26]) p.px(x, x === 5 || x === 26 ? 25 : 26, '#f4d490', 1, 1);
    p.ellipse(16, 14.8, 7.6, 7.2, '#dba354', H({ bevel: 1 })); p.ellipse(16, 14.8, 6, 5.6, '#12202e', FLAT); p.part('#2f86a8', g => { g.moveTo(8, 13.6); g.quadraticCurveTo(12, 12, 16, 13.6); g.quadraticCurveTo(20, 15, 24, 13.4); g.lineTo(21, 19.4); g.quadraticCurveTo(16, 22.6, 11, 19.4); g.closePath(); }, { bevel: 0, edge: false, dither: 0 });
    p.ellipse(16, 14.8, 0.1, 0.1, '#2f86a8', FLAT); p.line([[10.4, 13], [13, 12.4], [16, 13.6], [19, 14.2], [21.6, 13.4]], 0.9, '#a8e8f4'); p.ellipse(16.6, 17, 2.4, 1.4, '#f09040', { bevel: 1 }); p.poly([[14.6, 17], [12.4, 15.4], [12.4, 18.6]], '#f09040', FLAT); p.px(18, 16, INK); p.px(19, 15, '#d8f8ff'); p.line([[12, 10.6], [13.6, 9.8]], 0.9, '#8fb0c0');
    for (const a of [0.8, 2.35, 3.9, 5.5]) p.px(15.5 + 6.8 * Math.cos(a), 14.4 + 6.4 * Math.sin(a), '#7a4420', 1, 1); p.line([[21.6, 20], [22.4, 24]], 1.2, '#6ac8e0'); p.px(22, 27, '#a8e8f4', 1, 2);
  });
  own('cleverhat', p => {      // reads more than its owner
    p.ellipse(16, 25.4, 12.6, 3.4, '#354f9c', H({ bevel: 2, sheen: 0.2 })); p.part('#3d5cb4', g => { g.moveTo(7.6, 25); g.quadraticCurveTo(12, 17, 14.6, 8); g.lineTo(18.4, 8); g.quadraticCurveTo(20, 17, 24.4, 25); g.quadraticCurveTo(16, 28, 7.6, 25); }, H({ bevel: 4, sheen: 0.2 }));
    p.poly([[14.2, 9.4], [16.6, 2.8], [18.8, 9.4]], '#e4edf4', { bevel: 0, edge: false }); p.poly([[16.6, 2.8], [18.8, 9.4], [16.6, 9.4]], '#8c9aac', FLAT); p.rect(14, 9, 5, 1.4, GOLD, FLAT); p.px(17, 13, '#ffe28a', 1, 3); p.px(16, 14, '#ffe28a', 3, 1); p.px(13, 17, '#ffe28a'); p.px(20, 17, '#ffe28a');
    p.part('#22356e', g => { g.moveTo(8.6, 23); g.quadraticCurveTo(16, 26, 23.4, 23); g.lineTo(24.2, 25.2); g.quadraticCurveTo(16, 28, 7.8, 25.2); }, FLAT); for (const s of [-1, 1]) { p.ellipse(16 + s * 4, 21, 3.4, 3.2, '#ffe08a', FLAT); p.ellipse(16 + s * 4, 21, 2.3, 2.1, '#cfe8f4', FLAT); p.px(s < 0 ? 12 : 20, 21, INK, 1, 1); p.px(s < 0 ? 11 : 19, 20, '#ffffff', 1, 1); } p.px(15, 20, '#ffe08a', 2, 1);
  });
  own('onehole', p => {
    const c = '#b89c66', w = (x, y) => ((x + y) & 1 ? 0.3 : -0.3); p.poly([[10, 23], [22, 23], [26.4, 28.6], [21, 27.4], [17, 29], [12, 27.4], [6, 28.6]], c, S({ tex: w, dark: 0.1 }));
    p.blob([[4.6, 3.4], [10, 7], [16, 6.4], [21.6, 7.2], [27.4, 3.4], [26, 10], [27, 18], [22.4, 24], [10, 24], [5, 18], [6.4, 10]], c, S({ bevel: 5, tex: w })); p.line([[6, 5], [9, 10]], 0.9, '#7c6440', { clip: true }); p.line([[26, 5], [23, 10]], 0.9, '#7c6440', { clip: true }); for (const y of [8, 10]) p.px(15, y, '#6e5636', 3, 1); p.px(16, 7, '#6e5636', 1, 5);
    p.poly([[7, 14], [9.4, 11.4], [12.6, 11.8], [14.6, 14.6], [12.4, 18.4], [8.6, 18]], INK, FLAT); p.ellipse(11, 15, 2, 1.7, '#fbf2e2', FLAT); p.px(11, 14, '#3a6a9a', 2, 2); p.px(11, 15, INK, 1, 1); p.line([[7.4, 18], [6.8, 21]], 0.9, '#ecd8a8', { clip: true }); p.line([[13, 18.4], [13.6, 20.6]], 0.9, '#ecd8a8', { clip: true });
    for (let i = 0; i < 6; i++) { p.px(18 + i, 12 + i, '#8a2c30', 2, 1); p.px(23 - i, 12 + i, '#8a2c30', 2, 1); }      // here goes the other one
    cord(p, '#ecdcb0', 2.2, g => { g.moveTo(8, 22.8); g.quadraticCurveTo(16, 26, 24, 22.8); }, { tex: twist }); p.tube([[20, 24], [22.6, 26], [22, 28.6]], 0.9, 0.7, '#ecdcb0', { bevel: 1 });
  });

  /* ---------- chests ---------- */
  const BODY = [[10, 5], [13.4, 7.6], [18.6, 7.6], [22, 5], [26, 8.4], [24.4, 14], [24.6, 22], [25, 27.4], [16, 29], [7, 27.4], [7.4, 22], [7.6, 14], [6, 8.4]], neck = (p, y, c) => p.ellipse(16, y || 5.6, 4, 2.4, c || '#241822', FLAT);
  own('oldmail', p => {      // he locked up behind him, too
    const c = '#8c8890', rings = (x, y) => (y & 1 && (x + (y & 2)) % 4 === 0 ? -1.6 : 0.1); for (const s of [-1, 1]) p.poly([[16 + s * 6, 5], [16 + s * 12.6, 10], [16 + s * 11.6, 16.4], [16 + s * 7.6, 14.4]], c, S({ tex: rings, dark: s > 0 ? 0.3 : 0 }));
    p.poly([[10, 4.6], [22, 4.6], [24, 13], [24.6, 25.6], [22.4, 28.6], [20.4, 26], [17, 28.4], [14, 26.4], [10.6, 28.8], [7.4, 25.4], [8, 13]], c, S({ bevel: 4, tex: rings })); neck(p); cord(p, '#d4d0d8', 1.2, g => { g.moveTo(11.6, 5); g.quadraticCurveTo(16, 10.4, 20.4, 5); }, FLAT); for (const s of [-1, 1]) p.line([[16 + s * 8.4, 8], [16 + s * 7.6, 15]], 0.9, '#3c3440', { clip: true });
    p.poly([[9, 13], [12.6, 11], [14.4, 13], [13, 17], [10, 17.4]], '#3a1c22', FLAT); p.line([[9.4, 12.4], [12.4, 10.6], [14.4, 12.6]], 0.9, '#e0dce4'); p.px(10, 14, '#9a4a3a', 2, 1); p.px(12, 16, '#9a4a3a', 1, 1);
    p.line([[18, 16], [25.4, 8.6]], 1.6, '#d8a860'); p.poly([[23, 9.6], [24.6, 5.4], [27, 3.6], [28.4, 5.6], [27, 8.4], [24, 11]], '#e04c3e', FLAT); p.line([[24, 10], [27, 5.6]], 0.8, '#ffe0c0'); p.px(17, 15, INK, 2, 2);
    p.poly([[7.4, 19.4], [24.4, 19.4], [24.6, 22], [7.4, 22]], '#7a4c30', S({ bevel: 1 })); p.rect(15, 18.8, 3.4, 3.8, '#c8ccd4', H({ bevel: 1 })); p.px(16, 20, '#4a3028', 1, 1); cord(p, GOLD, 1.2, g => g.arc(11, 23, 1.8, 0, 7), FLAT); for (const x of [9, 12]) { p.px(x, 24, '#f4cc70', 1, 4); p.px(x + 1, 26, '#f4cc70', 1, 1); }
  });
  own('monument', p => {      // stone. The pigeon came with it
    const c = '#8e929c', q = { bevel: 2, tex: grain, dither: 0.5 }; p.poly(BODY, c, { bevel: 4, tex: grain, dither: 0.5 }); p.poly([[3.4, 10], [9.6, 7], [11, 10], [10, 15], [4, 15.6]], '#a2a6ae', q); p.poly([[28.6, 9], [22.4, 6], [21, 9], [22, 14.4], [28, 14]], '#7e828e', q); neck(p);
    p.rect(5, 25, 22, 3.6, '#a0a4ac', q); p.part('#5c5f6c', g => { g.moveTo(10.6, 24.6); g.lineTo(10.6, 16); g.quadraticCurveTo(10.6, 10.6, 16, 10.6); g.quadraticCurveTo(21.4, 10.6, 21.4, 16); g.lineTo(21.4, 24.6); g.closePath(); }, FLAT); p.part('#b4b8be', g => { g.moveTo(11.8, 24.6); g.lineTo(11.8, 16.4); g.quadraticCurveTo(11.8, 12, 16, 12); g.quadraticCurveTo(20.6, 12, 20.6, 16.4); g.lineTo(20.6, 24.6); g.closePath(); }, FLAT);
    for (const [y, a, b] of [[15, 14.6, 18], [17, 13.4, 19], [19, 13.4, 18], [21, 13.4, 19]]) p.line([[a, y + 0.5], [b, y + 0.5]], 0.9, '#666a78'); for (const [x, y, w, h] of [[5, 14, 4, 2], [6, 16, 2, 1], [22, 24, 5, 2], [24, 23, 2, 1], [10, 23, 3, 2], [21, 13, 3, 1]]) p.px(x, y, '#6f9a4a', w, h); p.px(6, 14, '#a0c46a', 2, 1); p.px(23, 24, '#a0c46a', 2, 1);
    p.blob([[5, 5.6], [8.4, 5.6], [11, 8.4], [8, 9], [5, 8.6], [4.4, 7]], '#6f7ea8', { bevel: 1 }); p.ellipse(5.4, 4.8, 1.9, 1.7, '#4c8a88', { bevel: 1 }); p.px(5, 4, '#ffd060'); p.px(3, 5, '#f0a040'); p.px(7, 7, '#b8c4e0', 3, 1); p.px(6, 9, '#e07060', 1, 1);
  });
  own('hangedcoat', p => {
    const c = '#7a5a3a', r = '#e4cc94'; for (const s of [-1, 1]) { p.poly([[16 + s * 6.6, 12], [16 + s * 11, 14.4], [16 + s * 12.6, 26], [16 + s * 8.8, 27], [16 + s * 7, 18]], s > 0 ? '#5a4028' : '#8a6844', S()); p.poly([[16 + s * 12.4, 23.6], [16 + s * 12.6, 26], [16 + s * 8.8, 27], [16 + s * 8.4, 24.4]], '#b08c58', S({ bevel: 1 })); }
    p.poly([[11, 11], [21, 11], [23.6, 13.6], [24, 28.6], [17, 27.6], [16, 25], [15, 27.6], [8, 28.6], [8.4, 13.6]], c, S({ bevel: 3 })); for (const s of [-1, 1]) p.line([[16 + s * 8.2, 15], [16 + s * 8.4, 26]], 0.9, '#2c1a18', { clip: true }); p.poly([[12.6, 11], [19.4, 11], [16, 19]], '#1c1018', FLAT); for (const s of [-1, 1]) p.poly([[16 + s * 3, 10.6], [16 + s * 6.6, 12], [16 + s * 5, 17], [16, 20.6]], s > 0 ? '#86663e' : '#b8925e', S({ bevel: 1 }));
    p.line([[16, 20], [16, 27]], 0.9, '#3a2418', { clip: true }); for (const y of [21, 24]) p.px(17, y, '#ffe8a8', 1, 1); for (const x of [10, 19]) { p.px(x, 23, '#3a2418', 4, 1); p.px(x, 22, '#b08c58', 4, 1); }
    cord(p, r, 2, g => { g.ellipse(16, 11.6, 5, 2.6, 0, 0, 7); }, { tex: twist, dither: 0.3 }); p.rect(14.2, 3, 3.6, 7, r, { bevel: 1, dither: 0, tex: (x, y) => (y % 2 ? 0.8 : -1.4) });
  });
  own('wolfskin', p => {
    const c = '#7d7b8c', l = '#d0cad0'; p.poly([[9, 12], [4, 14], [5, 17], [3.4, 20], [6, 20.6], [5.6, 24], [7.4, 24], [7, 28], [10, 26.6], [12, 28.8], [14, 27], [18, 27], [20, 28.8], [22, 26.6], [25, 28], [24.6, 24], [26.4, 24], [26, 20.6], [28.6, 20], [27, 17], [28, 14], [23, 12]], c, S({ bevel: 3 }));
    p.poly([[14, 16], [18, 16], [19.4, 27], [16, 28], [12.6, 27]], '#6a3a30', S({ bevel: 1 })); for (const s of [-1, 1]) p.line([[16 + s * 2.4, 17], [16 + s * 4, 27]], 1.6, l, { clip: true }); for (const s of [1, -1]) { p.limb(16 + s * 9, 16, 16 - s * 1, 22, 2, 1.9, s > 0 ? '#66647a' : '#9896a6', S()); p.ellipse(16 - s * 2.6, 22.6, 2.4, 1.8, s > 0 ? '#b0aab4' : l, S({ bevel: 1 })); for (const i of [-1, 1]) p.px(16 - s * 2.6 + i - (s > 0 ? 1 : 0), 23, INK, 1, 1); }
    // the hood still has its ears, and one opinion
    for (const s of [-1, 1]) { p.poly([[16 + s * 2, 8], [16 + s * 7.4, 3], [16 + s * 8.4, 10]], s > 0 ? '#6c6a7c' : c, S({ bevel: 1 })); p.poly([[16 + s * 5, 7.4], [16 + s * 7, 5], [16 + s * 7.2, 9]], '#4a3040', FLAT); } p.poly([[10, 7.4], [22, 7.4], [25, 12.4], [20, 14.4], [18.4, 19], [13.6, 19], [12, 14.4], [7, 12.4]], '#9a98a8', S({ bevel: 3 }));
    p.poly([[7.6, 12.4], [12, 12], [14, 18.6], [12.4, 15]], l, FLAT); p.poly([[24.4, 12.4], [20, 12], [18, 18.6], [19.6, 15]], '#b0aab4', FLAT); p.poly([[14.6, 9], [17.4, 9], [18, 16.6], [14, 16.6]], '#bcb8c4', FLAT); p.px(14, 16, INK, 4, 2); p.px(14, 16, '#6a6478', 2, 1); p.px(10, 11, INK, 3, 1); p.px(19, 11, INK, 3, 1); p.px(11, 12, '#ffd060', 2, 1); p.px(19, 12, '#ffd060', 2, 1); p.px(14, 18, '#fff8ea', 1, 2); p.px(17, 18, '#fff8ea', 1, 2);
  });
  own('emptyshroud', p => {      // it still has its arms folded
    const c = '#d8d0c4', d = '#a0949c'; p.blob([[16, 3], [21, 5.4], [22.6, 11], [26.6, 15], [27.4, 22], [28.4, 28.4], [16, 29], [3.6, 28.4], [4.6, 22], [5.4, 15], [9.4, 11], [11, 5.4]], c, S({ bevel: 5 })); p.blob([[16, 5.6], [19.4, 8], [19.6, 12], [16, 15.4], [12.4, 12], [12.6, 8]], '#1a0f1c', FLAT);
    for (const [a, b] of [[8, 6], [12, 11], [20, 21], [24.4, 26]]) p.line([[a, 22.6], [b, 28]], 0.9, d, { clip: true }); p.poly([[15.4, 22], [17, 22], [17.6, 29], [15, 29]], '#1a0f1c', CLIP);
    for (const s of [1, -1]) { p.limb(16 + s * 9, 15.6, 16 - s * 3.4, 19.8, 2.8, 2.7, s > 0 ? '#bcb2ac' : c, S({ bevel: 2 })); p.ellipse(16 - s * 4.8, 20.2, 1.5, 2, '#1a0f1c', FLAT); } p.line([[8, 14], [17, 17.6]], 0.8, '#fbf6ea', { clip: true });
    p.line([[9.6, 12], [10.6, 8], [13, 5]], 0.8, '#fbf6ea', { clip: true }); for (const [x, y] of [[6, 25], [25, 24], [21, 13]]) p.px(x, y, '#8f7f58', 2, 1);
  });
  own('spareribs', p => {      // with air in
    p.poly([[9, 6], [23, 6], [25, 13], [24, 26], [16, 28.4], [8, 26], [7, 13]], '#2c1a26', S({ bevel: 3 })); neck(p, 5.8); for (const s of [-1, 1]) p.blob([[16 + s * 1.8, 11], [16 + s * 5, 9.4], [16 + s * 8, 13], [16 + s * 8.2, 21], [16 + s * 4, 24], [16 + s * 1.8, 20]], '#d87888', { bevel: 3, sheen: 0.3, dither: 0.3, dark: s > 0 ? 0.2 : 0 }); p.px(15, 6, '#eab0b0', 2, 6);
    p.mirror(16, (q, s) => { for (let i = 0; i < 3; i++) { const y = 11 + i * 5; if (s > 0 && i === 1) continue; cord(p, BONE, 2, g => { g.moveTo(15, y + 1.4); g.quadraticCurveTo(9, y - 2.6, 5.6, y + 2); g.quadraticCurveTo(5.6, y + 4, 7.4, y + 4.6); }, { bevel: 1, dither: 0 }); } p.limb(12.6, 7.4, 5.4, 8.6, 1.4, 1.7, BONE, S({ bevel: 1 })); });
    p.limb(16, 9.6, 16, 25.4, 1.5, 1.2, BONE, S({ bevel: 1 }));
    // the spare is brass, with a screw
    cord(p, '#e8a83c', 2, g => { g.moveTo(15, 17.4); g.quadraticCurveTo(9, 13.4, 5.6, 18); g.quadraticCurveTo(5.6, 20, 7.4, 20.6); }, H({ bevel: 1, dither: 0 })); p.px(14, 16, '#7a4a20', 2, 2); p.px(9, 15, '#fff4c0', 2, 1);
    cord(p, '#a83c34', 2, g => { g.moveTo(8.4, 25.8); g.quadraticCurveTo(16, 28.8, 23.6, 25.8); }, { bevel: 1 }); p.rect(13.6, 25.4, 5, 3.2, GOLD, H({ bevel: 1 })); p.px(15, 26, '#5a2c20', 2, 1);
  });
  own('emptycage', p => {      // door open, mat used
    const w = '#e8bc60', d = '#b0803a'; p.poly([[10, 6], [22, 6], [28, 9], [27, 14], [24.4, 18], [24, 26.4], [16, 28], [8, 26.4], [7.6, 18], [5, 14], [4, 9]], '#281a2a', FLAT); neck(p, 5.8);
    for (const s of [-1, 1]) { cord(p, s < 0 ? w : d, 1.4, g => { g.moveTo(16 + s * 5.6, 7); g.quadraticCurveTo(16 + s * 11, 9, 16 + s * 9.4, 15); g.quadraticCurveTo(16 + s * 7.4, 19, 16 + s * 7.8, 26); }, H({ bevel: 0 })); cord(p, s < 0 ? w : d, 1.3, g => { g.moveTo(16 + s * 4, 9.4); g.quadraticCurveTo(16 + s * 6, 13, 16 + s * 4.4, 18); g.quadraticCurveTo(16 + s * 4, 22, 16 + s * 4.4, 27); }, H({ bevel: 0 })); }
    for (const y of [13, 25]) cord(p, d, 1.2, g => { g.moveTo(y > 20 ? 8 : 6, y); g.quadraticCurveTo(16, y + 3, y > 20 ? 24 : 26, y); }, FLAT); p.mirror(16, () => p.tube([[11.6, 5.8], [8, 6.4], [4.6, 9.4]], 1.5, 1.9, w, H({ bevel: 1 }))); cord(p, w, 1.8, g => { g.moveTo(10.6, 6); g.quadraticCurveTo(16, 13.4, 21.4, 6); }, H({ bevel: 1 }));
    p.poly([[18, 16.6], [23.4, 15], [23.4, 25.4], [18, 24]], w, H({ bevel: 1 })); p.poly([[19.6, 18], [22, 17.2], [22, 23.4], [19.6, 22.8]], '#5a3a2a', FLAT); p.px(20.6, 18, w, 1, 5);
    p.poly([[12, 26], [19, 26], [20, 28.8], [11, 28.8]], '#8f9c54', FLAT); p.px(13, 27, '#4e5a30', 5, 1); p.blob([[12.4, 24], [13, 20.6], [16, 18.4], [15.6, 22]], '#fff0b0', { bevel: 1 }); p.px(12, 24, '#fff6cc');
  });
  own('laundryday', p => {      // pegged together from four gardens
    p.line([[3, 5], [16, 7.6], [29, 5]], 1, '#d8c8a0');
    p.poly([[9, 8], [4.6, 11], [3.4, 22], [8, 23], [10.4, 14]], '#e4e8f0', S()); for (let y = 11; y < 23; y += 3) p.line([[3, y + 1], [11, y + 2.4]], 1.3, '#4a78c0', { clip: true }); p.poly([[23, 8], [27.4, 11], [28.6, 21], [24, 22.4], [21.6, 14]], '#e08ca0', S()); for (const [x, y] of [[25, 12], [26, 16], [24, 18], [26, 20], [23, 14]]) p.px(x, y, '#fff0f0', 1, 1);
    p.poly([[9, 7], [23, 7], [24.4, 16], [24.6, 28.6], [16.4, 27.6], [7.4, 28.6], [7.6, 16]], '#e9dcc2', S({ bevel: 3 })); p.part('#c84a40', g => { for (let y = 8; y < 29; y++) for (let x = 16; x < 25; x++) if ((x >> 1) + (y >> 1) & 1) g.rect(x, y, 1, 1); }, CLIP);
    for (const x of [9, 11, 13]) p.line([[x, 10], [x - 0.6, 28]], 0.8, '#7fa86a', { clip: true }); p.poly([[13, 7.4], [19, 7.4], [16, 13]], '#1c1018', FLAT); p.line([[13, 7], [16, 13], [19, 7]], 1.2, '#fffaf0'); p.line([[16, 13], [16, 28]], 0.9, '#5a4038', { clip: true }); for (const [y, c] of [[15, '#e8b040'], [19, '#4a78c0'], [23, '#5a4038']]) p.px(15, y, c, 2, 2);
    p.poly([[8, 19], [13, 19.4], [12.8, 24], [8, 23.6]], '#6d8fc8', S({ bevel: 1 })); for (const x of [8, 22]) { p.rect(x, 4, 2.2, 6, '#c08a4c', { bevel: 1 }); p.px(x, 6, '#6a4424', 2, 1); }
    p.poly([[10.4, 26], [13.4, 26], [13.4, 28.8], [8.4, 28.8], [8.4, 27.6]], '#7fb088', FLAT);
  });
  own('insideout', p => {      // every seam showing, and both pockets
    const c = '#cdb9a2', o = '#6a3f88', t = '#7a5a5c'; p.mirror(16, (q, s) => { p.poly([[10, 6], [5.4, 10], [3.4, 22], [9, 23.4], [11.4, 14]], c, S({ dark: s < 0 ? 0.12 : 0 })); p.line([[3.2, 21.6], [9.4, 23.2]], 1.8, o, { clip: true }); p.line([[7.6, 11], [6.4, 20]], 0.7, t, { clip: true }); });
    p.poly([[10, 5], [22, 5], [23.4, 15], [27, 27.6], [16, 29], [5, 27.6], [8.6, 15]], c, S({ bevel: 4, tex: grain })); p.part(o, g => { g.moveTo(5, 25.8); g.quadraticCurveTo(16, 29, 27, 25.8); g.lineTo(27, 29); g.lineTo(5, 29); }, CLIP); p.poly([[12, 5], [20, 5], [16.4, 14], [16.6, 29], [15.4, 29], [15.6, 14]], o, CLIP); p.poly([[13.4, 5], [18.6, 5], [16, 10.6]], '#22122c', FLAT);
    for (const s of [-1, 1]) for (let y = 11; y < 26; y += 2.4) p.px(16 + s * (4.4 + (y - 11) * 0.16) - (s > 0 ? 1 : 0), y, t, 1, 1); p.rect(14, 4.6, 4, 2.4, '#fff6e4', FLAT); p.px(15, 5, RED, 2, 1);
    for (const [x, y, k] of [[10.4, 20.4, 0], [21.6, 21, 1]]) { p.blob([[x - 2.6, y - 2.4], [x + 2.6, y - 2.4], [x + 3, y + 2.4], [x, y + 4], [x - 3, y + 2.4]], '#efe2cc', S({ bevel: 2 })); p.line([[x - 2.6, y - 2.4], [x + 2.6, y - 2.4]], 0.9, t); p.px(x - 1, y + 1, k ? '#7a9ac8' : '#c86a5a', 2, 2); } p.px(23, 24, GOLD, 2, 1); p.px(9, 25, '#b0a088', 1, 1);
  });

  /* ---------- gloves ---------- */
  /* a hand, back towards you. o: f = colour of each finger, t = of the thumb, cuff (false for none), up = how high each finger goes, dark, sheen */
  const FX = [9.6, 13.2, 16.9, 20.5], hand = (p, c, o) => {
    o = o || {}; const q = x => S(Object.assign({ sheen: o.sheen || 0, dark: o.dark || 0 }, x)), up = o.up || [8, 5.4, 5, 7]; FX.forEach((x, i) => p.limb(x, up[i], x + 0.2, 15, 1.7, 1.9, (o.f && o.f[i]) || c, q())); if (o.t !== null) p.limb(25.4, 13, 21, 19, 1.7, 2.5, o.t || c, q());
    p.blob([[8, 13], [22, 12.6], [23.4, 17], [20.8, 22.6], [10.6, 22.6], [8, 18]], c, q({ bevel: 4 })); if (o.cuff !== false) p.poly([[10.6, 21.4], [20.8, 21.4], [23.6, 28.6], [8, 28.6]], o.cuff || c, q({ bevel: 3 }));
  };
  own('butterfingers', p => {      // five previous owners
    const F = ['#e8b894', '#8a5a40', '#b8c0a0', '#f0d0c0'], c = '#5a4a5c'; p.with({ rot: 0.08, ox: 16, oy: 18 }, () => {
      p.limb(9.6, 9, 9.8, 15, 1.7, 1.9, F[0], S()); p.limb(13.2, 4.8, 13.4, 15, 1.9, 2.1, F[1], S()); p.tube([[17.2, 15], [17.4, 9], [20.4, 5]], 1.8, 1.5, F[2], S()); p.tube([[20.6, 15], [22, 11], [25.6, 9.6]], 1.7, 1.4, F[3], S()); p.limb(26, 15.6, 21, 20, 1.6, 2.4, '#c88a70', S());
      p.px(8, 8, '#fff0e0', 2, 1); p.px(12, 4, '#d8a890', 2, 1); p.px(20, 4, '#eef4d8', 1, 2); p.px(25, 9, '#a83050', 2, 1); p.px(12, 9, '#ffd060', 4, 1);
      p.blob([[8, 13.6], [22, 13.2], [23.4, 17.6], [20.8, 22.6], [10.6, 22.6], [8, 18]], c, H({ bevel: 4 })); p.poly([[10.6, 21.4], [20.8, 21.4], [23.6, 28.6], [8, 28.6]], c, H({ bevel: 3 }));
      for (const x of [8, 10, 12, 14, 16, 18, 20, 22]) p.px(x, 13 + (x & 2 ? 0 : 1), '#f0e0c0', 1, 2); p.px(22, 18, '#f0e0c0', 2, 1); p.px(21, 20, '#f0e0c0', 2, 1); p.line([[11, 17], [11.4, 21]], 0.8, '#a090a4', { clip: true }); p.rect(9.6, 23, 12.6, 2, '#322636', FLAT); p.rect(14, 22.6, 3.6, 3, GOLD, H({ bevel: 1 }));
    });
  });
  own('patienthands', p => {      // held still long enough for something to move in
    const c = '#9caabd', d = '#3c4456', w = '#f2f6fa'; hand(p, c, { sheen: 0.5, up: [7, 4.6, 4.4, 6], cuff: '#8896aa' }); FX.forEach((x, i) => { for (const y of [8.4, 11.6]) p.px(x - 2, y + [1.6, 0, 0, 1][i], d, 4, 1); p.px(x - 1, [6, 4, 4, 6][i], '#e4ecf4', 1, 1); }); p.line([[8, 22], [22, 22]], 1.2, d, { clip: true }); p.line([[8, 27.4], [24, 27.4]], 1.2, GOLD, { clip: true });
    // his crest
    p.poly([[11.6, 14.4], [19, 14.4], [15.8, 17.6], [19, 21], [11.6, 21], [14.8, 17.6]], '#f0e2c0', FLAT); p.px(11, 14, GOLD, 8, 1); p.px(11, 21, GOLD, 8, 1); p.px(13, 20, '#c89048', 5, 1); p.px(15, 17, '#c89048', 1, 3);
    for (const [a, b, u, v] of [[21.6, 5.6, 27, 14], [21.6, 9, 25.4, 13], [21.4, 12.6, 24, 13.6], [21.4, 6, 21.6, 14]]) p.line([[a, b], [u, v]], 0.7, w); p.line([[22, 8.6], [23.4, 8.6]], 0.7, w); p.line([[21.8, 11], [24.8, 11.4]], 0.7, w); p.line([[5.4, 9], [5.4, 19]], 0.8, w); p.line([[5.4, 9], [8.6, 7]], 0.8, w); p.ellipse(5.4, 20.4, 1.9, 2.1, '#6a4462', { bevel: 1 }); p.px(5, 20, '#e05a50', 1, 1); for (const y of [18, 22]) { p.px(3, y, '#6a4462'); p.px(7, y, '#6a4462'); } p.px(8, 25, '#6f9a4a', 4, 2); p.px(9, 24, '#a0c46a', 2, 1);
  });
  own('surgeonwraps', p => {      // boiled twice
    const c = '#dfe8e2', d = '#93aaa8'; hand(p, c, { up: [8.4, 6, 5.4, 7.4] }); FX.forEach((x, i) => { const y = [7, 4, 4, 6][i]; p.px(x - 2, y, '#b8323c', 4, i === 1 ? 4 : 2); p.px(x - 1, y, '#e87070', 1, 1); }); for (const y of [14.6, 17.4, 20.2]) p.line([[8, y + 1.4], [23, y - 0.6]], 0.9, d, { clip: true }); p.line([[10, 24], [21.6, 24]], 0.9, d, { clip: true });
    p.poly([[8.6, 26], [23, 26], [24, 28.8], [7.6, 28.8]], '#8fc0b4', S({ bevel: 1 })); p.px(13, 16, '#b8323c', 2, 2); p.px(15, 17, '#d87070', 1, 1);
    // still threaded
    cord(p, '#c42c40', 1, g => { g.moveTo(5.4, 13.6); g.bezierCurveTo(3, 20, 10, 21, 5.4, 25); g.quadraticCurveTo(4, 27, 6, 28); }, FLAT); p.line([[5.4, 13.6], [27, 9.6]], 1.2, '#f4f8fc'); p.px(26, 9, '#8c98a8', 3, 1); p.px(5, 13, '#5a6474', 1, 1);
  });
  own('hangmangrip', p => {      // a sample
    const r = '#ecd49c', c = '#8a5c40', k = '#24140f', o = { tex: twist, dither: 0.3, bevel: 1 }, lay = (x, y, h) => { for (let i = 0; i < h; i++) { p.px(x, y + i, r, 3, 1); p.px(x + (y + i) % 3, y + i, '#a8803c', 1, 1); } }; lay(10, 2, 6); cord(p, r, 2.2, g => { g.ellipse(11.5, 25.6, 5.6, 3, 0, 0, 7); }, o); lay(10, 20, 4);
    p.poly([[20, 7], [28, 5.6], [29, 21], [20, 19]], '#d0a070', S({ bevel: 3 })); p.line([[26.4, 5], [27.2, 22]], 1, '#7a5034', { clip: true }); p.blob([[10, 7.4], [18, 6], [22, 8.4], [22, 17.6], [17, 20.6], [10, 20]], c, S({ bevel: 4 })); p.line([[21.4, 6], [21.4, 20]], 1, k, { clip: true });
    for (let i = 0; i < 4; i++) { const y = 9 + i * 3, x = [7, 6, 6, 7][i]; p.px(x, y, '#a06c48', 16 - x, 2); p.px(x, y, '#e0b088', 3, 1); p.px(x + 3, y, '#b88058', 5, 1); p.px(x + 1, y + 2, k, 16 - x, 1); p.px(16, y, k, 1, 2); }
    p.limb(19.6, 12, 12, 7.6, 2.8, 2.5, k, CLIP); p.limb(19.6, 12, 12.2, 7.6, 1.9, 1.6, '#b88058', S({ bevel: 1, light: 0.15 }));
  });
  own('ninthlife', p => {      // eight crossed off
    const c = '#4a4460', d = '#e89aa8'; for (const [x, y] of [[8, 10.6], [13.2, 7], [18.8, 7], [24, 10.6]]) { p.poly([[x - 1.2, y - 1], [x + (x - 16) * 0.08, y - 5.6], [x + 1.2, y - 1]], '#f4ecd8', { bevel: 1 }); p.ellipse(x, y + 1, 2.9, 3.2, c, H({ bevel: 2, sheen: 0.3 })); }
    p.blob([[8, 12], [16, 10.6], [24, 12], [25.4, 17], [22, 22], [10, 22], [6.6, 17]], c, H({ bevel: 4, sheen: 0.3 })); for (const [x, y] of [[8, 11.4], [13.2, 8.4], [18.8, 8.4], [24, 11.4]]) p.ellipse(x, y, 1.3, 1.6, d, FLAT); p.blob([[16, 13], [20, 16.4], [20.6, 19.4], [16, 18.8], [11.4, 19.4], [12, 16.4]], d, { bevel: 2, dither: 0.3 }); p.px(14, 15, '#ffd0d8', 2, 1);
    p.poly([[9.6, 21], [22.4, 21], [24.4, 28.6], [7.6, 28.6]], '#6a4a34', S({ bevel: 2 })); p.line([[9, 21.8], [23, 21.8]], 1, '#a87a50', { clip: true }); for (let i = 0; i < 8; i++) p.px(9 + i * 1.6 + (i > 3 ? 1 : 0), 24, '#241420', 1, 3); p.line([[8.6, 26.4], [14.6, 23.6]], 0.8, '#d8c8b0'); p.line([[15.6, 26.4], [21.4, 23.6]], 0.8, '#d8c8b0'); p.px(22, 24, '#ffe070', 1, 3); p.px(6, 16, '#8a84a8', 1, 2); p.px(9, 13, '#8a84a8', 1, 1);
  });
  own('scratchmine', p => {      // and I scratch yours
    const c = '#b0703c', b = '#7a90b8', m = '#f0e8d0'; for (const [x, y] of [[5.6, 14], [9.2, 12], [13, 12], [16.6, 14]]) { p.poly([[x - 1.5, y], [x - 1, y - 7], [x + 1.5, y]], '#e8eef6', FLAT); p.limb(x, y + 0.6, 11 + (x - 11) * 0.8, 19, 1.6, 1.9, c, S({ bevel: 2 })); }
    p.blob([[4.4, 17], [11, 16], [17.8, 17], [17.6, 23], [4.8, 23]], c, S({ bevel: 4 })); p.poly([[5.2, 22.6], [17.2, 22.6], [19, 29], [3.4, 29]], '#7c4a2a', S({ bevel: 2 })); p.line([[4, 24.6], [19, 24.6]], 1, INK, { clip: true }); for (const y of [15.4, 18, 20.6]) p.line([[13.6, y], [8.4, y + 2]], 1, '#ffe0b0', { clip: true });
    // the other one, busy
    p.poly([[24, 4], [29.4, 6.6], [28.6, 12], [22.6, 9.4]], '#4c5a78', S({ bevel: 2 })); p.blob([[22, 9.4], [27, 10], [29, 14], [27, 18.4], [22.6, 16]], b, S({ bevel: 3 })); for (const [x, y, u, v] of [[23, 11.6, 19.6, 13.4], [24, 14.6, 20.4, 17], [25.4, 17.4, 21.6, 20.6]]) { p.limb(x, y, u, v, 2.6, 2.4, INK, CLIP); p.poly([[u + 0.4, v - 1.3], [u - 6, v + 2.4], [u + 1, v + 1.5]], INK, CLIP); p.limb(x, y, u, v, 1.7, 1.5, b, S({ bevel: 1, light: 0.15 })); p.poly([[u - 0.4, v - 1.2], [u - 5.4, v + 2.2], [u, v + 1.2]], m, FLAT); }
  });
  own('handshake', p => {      // both hands in it. One of them is attached
    const g1 = '#a8b4c4', f = '#f6c29c', k = '#20283a';
    p.with({ rot: 0.42, ox: 18, oy: 14 }, () => { p.rect(27, 8, 2.8, 12, '#b02a42', S({ bevel: 2 })); p.rect(25.4, 8.4, 2.2, 11.2, '#fbf4e8', S({ bevel: 1, dither: 0 })); p.blob([[12, 9], [18, 7.6], [26, 9.6], [26, 18.4], [18, 20.4], [12, 18]], f, S({ bevel: 3, dither: 0 })); });
    p.with({ rot: -0.42, ox: 14, oy: 14 }, () => { p.poly([[2.8, 7.4], [6.6, 9.6], [6.6, 18.6], [2.8, 20.6]], '#8290a8', H({ bevel: 3 })); p.rect(3.2, 6, 1.6, 17, GOLD, CLIP); p.rect(6, 7, 1.2, 14, k, CLIP); p.blob([[6.6, 9.4], [12, 8.4], [15.4, 10], [15.4, 18], [12, 20], [6.6, 18.8]], g1, H({ bevel: 3 })); });
    for (const [x, y, u, v] of [[13.6, 9.4, 19, 10.6], [14, 12.4, 19.4, 14.2], [14, 15.6, 18.8, 17.6], [13.4, 18.8, 17, 20.6]]) { p.limb(x, y, u, v, 2.3, 2.2, k, CLIP); p.limb(x, y, u, v, 1.4, 1.3, '#cad4e0', H({ bevel: 1, dither: 0, light: 0.2 })); }
    p.limb(9.6, 11, 14.4, 5.8, 2.7, 2.4, k, CLIP); p.limb(9.6, 11, 14.4, 5.8, 1.9, 1.6, '#cad4e0', H({ bevel: 1, dither: 0 }));
  });
  own('clerkfingers', p => {      // up to the elbow in it, professionally
    const c = '#d8cbb0', ink = '#2c3a78', L = '#6f86d8'; hand(p, c, { f: [ink, ink, ink, ink], t: ink }); for (const [x, y] of [[8.6, 17], [10.6, 20], [13, 16], [15, 23], [17.4, 18], [20, 21]]) p.line([[x + 0.4, 12.4], [x, y]], 1.5, ink, { clip: true }); p.poly([[8, 12], [22, 12], [22.4, 15], [8, 15.6]], ink, CLIP); FX.forEach((x, i) => p.line([[x - 0.8, [8, 5.4, 5, 7][i]], [x - 0.8, 12]], 0.9, L)); p.px(24, 13, L, 1, 2);
    p.poly([[9.4, 23], [21.8, 23], [22.6, 25.6], [8.8, 25.6]], '#a83c44', S({ bevel: 1 })); p.rect(14, 22.6, 3.4, 3.4, GOLD, H({ bevel: 1 })); p.line([[9, 27.6], [23, 27.6]], 0.9, '#a08c70', { clip: true });
    p.poly([[4.8, 21], [3.4, 13], [6, 5], [8.6, 3.4], [8, 12], [6.4, 20]], '#f6f0e4', S({ bevel: 1 })); p.line([[8, 5], [5.4, 24]], 0.8, '#a89c94'); p.px(5, 24, ink, 1, 3); p.px(5, 27, L, 1, 1);
  });

  /* ---------- boots ---------- */
  /* one boot from the side, toe to the right: about 7,3 to 27,28. The pair: the far one first, darker */
  const pair = (p, one) => { p.with({ x: 6.8, y: 1.4, sx: 0.78, sy: 0.78 }, () => one(0.7)); p.with({ x: -2.4, y: 4.4, sx: 0.84, sy: 0.84 }, () => one(0)); };
  own('deadmanboots', p => {      // the toe tag is still on them, and so is a toe
    const B = [[8, 3.4], [17.6, 3.4], [16.8, 12], [18.6, 17.4], [24.4, 19.2], [28.4, 23], [27.8, 27], [7.6, 27], [7, 16]];
    pair(p, d => { if (!d) p.with({ x: 1.4, y: -1.2 }, () => p.blob(B, INK, CLIP)); p.blob(B, d ? '#7a4a30' : '#b0703e', S({ bevel: 4, dark: d ? 0.4 : 0, dither: 0.4 })); p.rect(7.2, 3, 11, 3, d ? '#8a6040' : '#d29a64', S({ bevel: 1, dither: 0 })); p.rect(6.8, 26, 21.6, 2.6, '#4e342c', S({ bevel: 1, dither: 0 })); p.line([[13, 19], [17, 15]], 1.1, '#5a3424', { clip: true }); });
    p.px(16, 21, INK, 5, 4); p.px(18, 22, '#f2c8ae', 3, 3); p.px(18, 22, '#fff0dc', 2, 1); p.px(20, 23, '#c08a78', 1, 1);      // a hole, and who is in it
    p.line([[8.5, 5], [8.5, 11]], 1, '#f4e6c0'); p.poly([[5, 12.6], [7, 10.6], [10, 10.6], [12, 12.6], [12, 19.4], [5, 19.4]], '#f8eed0', S({ bevel: 1, dither: 0 })); p.px(8, 12, '#8a3040', 1, 1); p.px(6, 14, '#8a7468', 4, 1); p.px(6, 16, '#8a7468', 3, 1);
  });
  own('stairlover', p => {      // carpeted, for the descent
    const B = [[4, 4], [12, 4], [12, 15], [16, 15], [16, 18], [20, 18], [20, 21], [25, 21], [27.6, 23], [28.4, 27], [4, 27]], red = (c, o) => p.part(c, g => { g.rect(10, 13, 2, 2); g.rect(10, 15, 6, 2); g.rect(14, 17, 2, 1); g.rect(14, 18, 6, 2); g.rect(18, 20, 2, 1); g.rect(18, 21, 5, 2); }, o);
    p.with({ x: 6.4, y: 0, sx: 0.8, sy: 0.84 }, () => { p.poly(B, '#8694a8', H({ bevel: 3, dark: 0.7 })); p.rect(3.4, 3, 9, 3, '#8694a8', H({ bevel: 1, dark: 0.5 })); red('#74203a', CLIP); }); p.with({ x: 1.4, y: 0.4 }, () => p.poly(B, INK, CLIP));
    p.with({ y: 1.4 }, () => {
      p.poly(B, '#9aa8bc', H({ bevel: 3 })); red('#d8324c', FLAT); for (const [x, y] of [[10, 15], [14, 18], [18, 21]]) p.px(x, y, '#ffd878', 2, 1);
      p.rect(3, 3, 10, 3, '#c4d0dc', H({ bevel: 1, dither: 0 })); p.px(5, 3, INK, 6, 1); p.rect(3.4, 26, 25, 2, '#56607a', H({ bevel: 1, dither: 0 })); p.px(6, 8, '#e8f0f6', 1, 16); p.px(4, 16, '#4a5468', 6, 1); p.line([[23.6, 21.4], [23.6, 26]], 1, '#4a5468', { clip: true });
    });
  });
  own('floatingshoes', p => {      // ribbons first
    const c = '#a8d4e8', r = '#f4f8ff'; p.ellipse(16, 27, 10, 1.5, '#2c5a80', FLAT); p.ellipse(16, 26.6, 6.4, 0.9, '#6ab0d8', FLAT); p.px(3, 26, '#6ab0d8', 2, 1); p.px(27, 27, '#6ab0d8', 2, 1);
    const shoe = d => { p.blob([[4.4, 16], [7, 17.6], [11.4, 17.6], [16, 19], [18.6, 21.4], [17.4, 23], [6, 23], [4, 20.6]], c, H({ bevel: 3, dark: d, sheen: 0.8 })); p.ellipse(8.2, 17.6, 3.2, 1.1, '#2a4060', FLAT); p.line([[5, 23], [17.6, 23]], 0.9, d ? '#5a7a9a' : '#6a94b8'); if (!d) { p.poly([[11.4, 17.4], [13.4, 15.8], [13.8, 18]], r, FLAT); p.poly([[13.8, 18], [16.2, 16.8], [15.8, 19.4]], r, FLAT); p.px(13, 17, '#e87a98', 2, 2); } };
    p.with({ x: 10.4, y: -6.4 }, () => shoe(0.5)); cord(p, '#c4d0e4', 1.9, g => { g.moveTo(17, 10.4); g.bezierCurveTo(15.6, 5, 12.6, 3.6, 10.4, 6); g.bezierCurveTo(8.4, 8.2, 5.6, 7.6, 5, 3.4); }, FLAT); p.with({ x: 4, y: -2 }, () => shoe(0)); cord(p, r, 1.9, g => { g.moveTo(11, 15.4); g.bezierCurveTo(9.4, 10.6, 6.6, 10.6, 5.4, 13); g.bezierCurveTo(4.6, 15.2, 3.2, 14.6, 2.8, 11.6); }, FLAT);
  });
  own('muddytracks', p => {      // his, by the size of them
    const c = '#5f7a48', m = '#7a5434'; pair(p, d => { p.blob([[8, 3.6], [18, 3.6], [17, 13], [18.6, 17.6], [25, 19.6], [28, 24], [27, 27], [8, 27], [7, 16]], c, H({ bevel: 4, dark: d, sheen: 0.7 })); p.rect(7.4, 3, 11, 2.6, '#c8b884', S({ bevel: 1, dark: d })); if (!d) p.line([[9.4, 6], [9, 16]], 1.2, '#b4d090', { clip: true });
      p.poly([[7, 19.4], [9, 21], [10.6, 18.6], [13, 21.4], [15.6, 19.4], [18, 21.8], [21, 20.6], [24, 23], [28, 24], [28, 28.4], [6.6, 28.4]], m, S({ bevel: 2, tex: grain, dark: d })); if (!d) { p.px(11, 21, '#b08858', 2, 1); p.px(18, 23, '#b08858', 3, 1); } });
    for (const [x, y] of [[24.6, 5], [27, 10.4]]) { p.ellipse(x, y, 1.3, 1.9, m, FLAT); p.ellipse(x - 0.4, y + 3, 0.9, 0.8, m, FLAT); } p.ellipse(16, 28, 12, 1, '#5a3a26', FLAT); p.px(6, 26, '#a07a4c', 2, 1);
  });
  own('ownfuneral', p => {      // at a run, in his good pair
    const B = [[8.4, 3], [16.6, 3], [16.2, 12], [17.6, 18], [23, 20.4], [29, 25], [28, 27.2], [7.8, 27.2], [7.2, 16]], one = d => { if (!d) p.with({ x: 1.3, y: -1.1 }, () => p.blob(B, INK, CLIP)); p.blob(B, '#4a4462', H({ bevel: 4, dark: d, sheen: 1 })); p.rect(7.6, 2.4, 9.6, 2, '#6a6286', S({ bevel: 1, dark: d })); p.poly([[6, 12.4], [18, 12.4], [18.4, 17.6], [21, 19.4], [17.4, 21], [6, 19.6]], d ? '#8c8296' : '#f4ece0', Object.assign({ bevel: 2, dither: 0.3 }, { clip: true })); p.rect(6.8, 26.4, 6, 2.8, '#7a6c8c', S({ bevel: 1, dark: d })); p.line([[12, 27], [28, 27]], 1.1, '#7a6c8c'); if (!d) p.line([[21, 21.6], [26, 24.4]], 1.1, '#c4bcdc', { clip: true }); };
    p.with({ x: 8, y: 1.2, sx: 0.74, sy: 0.78 }, () => one(0.6)); p.with({ x: 0.4, y: 4.4, sx: 0.84, sy: 0.84 }, () => one(0)); for (const y of [15, 17, 19]) p.px(12, y, INK, 1, 1);
    // spurs, naturally, and the flowers he had to bring himself
    p.line([[7, 24.5], [13, 24.5]], 1.2, GOLD, { clip: true }); p.px(5, 24, GOLD, 3, 1); for (const [x, y, w, h] of [[3, 22, 1, 5], [1, 24, 5, 1], [2, 23, 3, 3]]) p.px(x, y, '#ffd878', w, h); p.px(3, 24, '#8a5a2a'); cord(p, '#6a9a50', 1.1, g => { g.moveTo(9.6, 8); g.quadraticCurveTo(9, 6, 7.6, 5); }, FLAT); p.poly([[7.8, 7.4], [3.4, 6], [4.6, 3.6], [6.8, 4.6], [8.4, 2.4], [10.2, 5]], '#fff6ea', { bevel: 1 }); p.px(6, 5, '#f0b040', 2, 1);
  });
  own('kickedit', p => {      // neither has let go
    const b = '#7e4628', m = '#9aa6b6'; p.blob([[10, 4], [18, 4], [17.4, 12], [18, 20], [9.4, 20], [9.4, 12]], b, S({ bevel: 4 })); p.poly([[8.6, 2.8], [19.4, 2.8], [19, 7], [16.4, 6], [13.8, 7.6], [11.4, 6], [8.8, 7]], '#b87440', S({ bevel: 1 })); for (const y of [8, 10]) p.line([[13, y + 0.5], [17, y + 1.5]], 1, '#ecd8a8', { clip: true });
    p.with({ rot: 0.12, ox: 14, oy: 22 }, () => {
      p.ellipse(13, 13.8, 9.4, 2.6, '#2c2834', FLAT); p.rect(9.4, 9, 8, 6.4, b, FLAT); p.part(m, g => { g.moveTo(3.4, 13.6); g.quadraticCurveTo(13, 18.6, 22.6, 13.6); g.lineTo(20.6, 27); g.quadraticCurveTo(13, 30, 6, 27); g.closePath(); }, H({ bevel: 4 })); cord(p, '#e4ebf2', 1.4, g => { g.moveTo(3.8, 13.8); g.quadraticCurveTo(13, 18.8, 22.2, 13.8); }, FLAT); cord(p, '#626c80', 1, g => { g.moveTo(4, 26); g.quadraticCurveTo(13, 29, 22, 26); }, CLIP);
      cord(p, '#3c4252', 1.1, g => { g.moveTo(4.6, 15); g.bezierCurveTo(6, 23, 14, 23, 19, 17); }, CLIP);
    });
    // out through the front, toe first
    p.poly([[13, 21], [15.4, 20.4], [17, 18.4], [18.6, 20], [22, 18.6], [22, 29], [15, 29], [14.6, 26.4], [12.6, 25], [14.4, 23.4]], INK, CLIP); p.blob([[16, 21.6], [19.6, 20.4], [23.4, 21.4], [28, 23.6], [28.8, 26.6], [16.4, 26.8]], '#96562f', S({ bevel: 3, dither: 0.3 })); p.line([[23, 21], [22.4, 27]], 1, '#5a3020', { clip: true }); p.rect(16, 26.4, 13, 1.9, '#2e1c1c', S({ bevel: 1 })); p.px(19, 22, '#d89a68', 3, 1); p.px(25, 23, '#d89a68', 2, 1);
    // the spur came out the far side
    p.px(4, 25, '#d8dce4', 3, 1); for (const [x, y, w, h] of [[3, 23, 1, 5], [1, 25, 5, 1], [2, 24, 3, 3]]) p.px(x, y, '#ffd878', w, h); p.px(3, 25, '#8a5a2a');
  });
  own('barefoot', p => {      // most of a sandal, all of a foot
    const c = '#e8b89a'; pair(p, d => { const o = S({ dark: d, bevel: 3, dither: 0.4 }); p.blob([[9.6, 3], [16.6, 3], [16, 12], [17.6, 17.6], [22, 20.4], [24.4, 23], [23.4, 27.6], [9, 27.6], [7, 24], [9.4, 14]], c, o); for (const [x, y, r] of [[24.6, 21.6, 2], [26.6, 24, 1.8], [26.2, 26.4, 1.7]]) { p.ellipse(x, y, r + 0.5, r + 0.3, d ? '#3a2028' : '#8a4a3c', FLAT); p.ellipse(x, y, r, r * 0.86, c, S({ bevel: 1, dark: d, dither: 0 })); }
      p.poly([[9.2, 8], [16.6, 8], [16.8, 12.6], [9, 12.6]], '#7e78a4', S({ bevel: 1, dark: d, dither: 0 })); p.line([[9, 10.8], [17, 9.6]], 0.9, '#3e3858', { clip: true }); p.poly([[9.4, 12], [12, 12], [10.6, 17.6], [8, 16]], '#7e78a4', S({ bevel: 1, dark: d })); if (!d) { p.poly([[8.4, 19.6], [13, 24], [11.4, 25.6], [7.4, 21]], '#fff4d8', FLAT); p.poly([[8, 24.6], [12, 20], [13.4, 21.2], [9.4, 25.6]], '#fff4d8', FLAT); p.px(10, 22, '#d8a880', 1, 1); p.px(15, 6, '#fbdcc8', 1, 1); } });
    p.line([[4.4, 28.4], [12, 28.4]], 1.3, '#7e78a4'); p.px(14, 28, '#7e78a4', 2, 1);
  });
  own('clayfeet', p => {      // fired once, badly
    const c = '#c8683c'; p.rect(3.6, 25.4, 24.8, 3.2, '#a89c94', S({ bevel: 1 })); p.px(5, 26, '#d8d0c8', 9, 1); pair(p, d => { const o = S({ dark: d, bevel: 4, dither: 0.6 }); p.poly([[8, 7], [10.4, 3.4], [12.6, 6.4], [15, 4], [18, 8], [17.4, 14], [19, 18.4], [26, 20.6], [28, 23.4], [28, 26], [7.4, 26]], c, o); p.poly([[9.6, 7], [10.6, 5.2], [12.6, 8], [15, 6], [16.6, 8.4], [13, 9.6]], '#4a1f18', FLAT);
      for (const x of [22.4, 25.2]) p.line([[x, 21.4], [x + 0.6, 26]], 1, d ? '#4a1f18' : '#7a3420', { clip: true }); if (!d) { p.line([[13, 9.6], [11.4, 13], [13.6, 15.6], [12, 19.4], [14, 22]], 1, '#5a2418', { clip: true }); p.line([[13.6, 15.6], [17, 16.6]], 0.9, '#5a2418', { clip: true }); p.line([[9.4, 9], [9, 23]], 1, '#f0a070', { clip: true }); p.poly([[8, 26], [8, 21.6], [11, 23.4], [12, 26]], '#8a4028', FLAT); } });
    for (const [x, y] of [[23, 14], [26, 12], [25, 16]]) p.poly([[x, y], [x + 2, y - 1], [x + 1.6, y + 1.2]], '#c8683c', FLAT); p.part('#6ab0d8', g => { g.ellipse(9, 28, 5, 0.9, 0, 0, 7); }, FLAT);
  });

  /* ---------- belts ---------- */
  /* the far side of the loop, then the near one: about 3 to 29 across, lowest at 16,17 */
  const loop = (p, c, w, o) => { cord(p, dk(c, 0.55), 3, g => { g.moveTo(5.4, 8.6); g.quadraticCurveTo(16, 3.4, 26.6, 8.6); }); cord(p, c, w || 6, g => { g.moveTo(6, 9.4); g.quadraticCurveTo(16, 20, 26, 9.4); }, S(Object.assign({ bevel: 3 }, o))); };
  const bottle = (p, x, y, rot, c, o) => p.with({ x, y, rot: rot || 0 }, () => { o = o || {}; const w = o.w || 2.6, h = o.h || 4.4; p.rect(-1.2, -h - 3, 2.4, 4, c, H({ bevel: 1, light: 0.2 })); p.rect(-1.6, -h - 4.4, 3.2, 2, o.cork || '#c89a64', { bevel: 1 }); if (o.round) p.ellipse(0, 0, w, h, c, H({ bevel: 3, sheen: 1 })); else p.rect(-w, -h, w * 2, h * 2, c, H({ bevel: 2, sheen: 1 })); p.rect(-w + 1, -h + 1.4, 1, h, '#fff8ec', FLAT); if (o.label) p.rect(-w + 0.4, -0.4, w * 2 - 0.8, 3, '#f0e6cc', FLAT); });

  /* ---------- amulets ---------- */
  /* round the neck and down to 16,y */
  const hang = (p, c, w, y, o) => cord(p, c, w || 1.8, g => { for (const s of [-1, 1]) { g.moveTo(16, y); g.bezierCurveTo(16 + s * 7, y - 1.4, 16 + s * 12.6, 10, 16 + s * 10, 5.6); g.quadraticCurveTo(16 + s * 7, 3.8, 16, 3.8); } }, o), chain = (p, c, y) => hang(p, c, 2, y, { tex: twist, dither: 0 });

  /* ---------- rings ---------- */
  const band = (p, c, o) => { o = o || {}; const r = o.r || 8, y = o.y || 19.4, w = o.w || 3.6; return p.part(c, g => { g.lineWidth = w; g.ellipse(o.x || 16, y, r, r * (o.q || 0.96), 0, 0, 7); g.stroke(); return 'stroked'; }, H(Object.assign({ sheen: 0.8, bevel: 2 }, o))); };
  own('butcherbelt', p => {      // hook, hook, no hook, hook
    loop(p, '#8a5632', 5.6); cord(p, '#e8c898', 0.8, g => { g.moveTo(4, 8.4); g.quadraticCurveTo(16, 19, 28, 8.4); }, CLIP); p.rect(13, 11.4, 6.4, 6, '#d2d8e0', H({ bevel: 1 })); p.rect(15, 13.2, 2.6, 2.4, '#4a2c20', FLAT);
    const y = [15, 19, 19, 15], X = [6.4, 11.4, 21, 26.4]; X.forEach((x, i) => { p.ellipse(x, y[i] - 1.4, 1.5, 1.5, GOLD, { bevel: 1 }); if (i === 2) { p.px(x - 1, y[i] - 2, '#5a3420', 1, 1); return; } cord(p, '#dbe2ea', 1.5, g => { const Y = y[i]; g.moveTo(x, Y); g.lineTo(x, Y + 6); g.bezierCurveTo(x, Y + 10.6, x - 4.4 * (i === 3 ? 1 : 1), Y + 9.6, x - (i ? 3.6 : 2), Y + 6); }, FLAT); });
    // and one still in use
    p.tube([[24, 22], [21.6, 24.4], [22, 27], [19.6, 27.4]], 1.6, 1.4, '#c8505a', { bevel: 1, sheen: 0.8, dither: 0 }); p.px(21, 19, '#8a7060', 1, 2); p.px(20, 21, '#8a7060', 3, 1);
  });
  own('tightpurse', p => {      // cut, knotted, cut, knotted
    loop(p, '#6a4a5c', 5); p.rect(5, 9.6, 3, 5, GOLD, H({ bevel: 1 })); p.rect(24, 9.6, 3, 5, GOLD, H({ bevel: 1 })); p.blob([[13.4, 17], [18.6, 17], [23, 21.6], [23.6, 26], [20.4, 28.6], [11.6, 28.6], [8.4, 26], [9, 21.6]], '#b8843c', S({ bevel: 4, sheen: 0.2, dither: 0.5 })); p.poly([[13.4, 17], [10.4, 12.4], [13.4, 13.4], [16, 11.6], [18.6, 13.4], [21.6, 12.4], [18.6, 17]], '#d09c50', S({ bevel: 1 }));
    for (const [x, u] of [[13.6, 11.6], [16, 16], [18.4, 20.4]]) p.line([[x, 18], [u, 22]], 0.9, '#6e4a20', { clip: true }); p.rect(12.4, 15.8, 7.4, 2.4, '#d8344e', { bevel: 1 });
    cord(p, '#e8506a', 1.2, g => { g.moveTo(13, 17); g.quadraticCurveTo(8, 17, 6.4, 20.6); g.moveTo(19, 17); g.quadraticCurveTo(24, 17, 25.6, 20.6); }, FLAT); for (const x of [6.4, 25.6]) { p.ellipse(x, 20.6, 1.5, 1.4, '#ff8a9a', FLAT); p.line([[x, 21], [x - 1, 24]], 0.8, '#e8506a'); p.line([[x, 21], [x + 1.2, 23.4]], 0.8, '#e8506a'); } p.px(12, 23, '#f0cc88', 1, 3); p.px(17, 25, '#7a5224', 3, 2); p.line([[17, 25], [20, 27]], 0.8, '#f0dca8');
  });
  own('lastorders', p => {      // time, gentlemen
    const c = '#3e7a5c'; loop(p, c, 6.4, { dither: 0.5 }); cord(p, '#1e4434', 0.9, g => { g.moveTo(5, 11.4); g.quadraticCurveTo(16, 21.6, 27, 11.4); }, CLIP); p.poly([[7, 14], [11, 15.6], [10, 27.4], [4.6, 26]], c, S({ bevel: 2 })); p.line([[4.8, 25], [10.2, 26.6]], 1.4, GOLD); p.ellipse(9.4, 14.6, 2.8, 2.6, '#58a07c', S());
    // one for the road
    cord(p, '#c8a060', 2, g => { g.moveTo(24.6, 20); g.quadraticCurveTo(29, 20, 27.6, 23.6); g.quadraticCurveTo(27, 26, 24, 25.6); }, H({ bevel: 1 })); p.poly([[13.6, 17], [24.6, 17], [25, 28.6], [13.2, 28.6]], '#e0982e', H({ bevel: 3, sheen: 1 })); for (const x of [16, 19.4, 22.6]) p.line([[x, 19], [x, 28]], 0.9, '#8a5418', { clip: true }); p.rect(13, 26.8, 12.2, 1.8, '#c8a060', H({ bevel: 1 })); p.blob([[12.4, 16.6], [14.4, 13.6], [17.6, 14.4], [20, 12.8], [23, 14], [26, 16.4], [24.6, 18.8], [21, 18], [18, 19.4], [16, 18.4], [13.8, 21.4], [12.6, 19]], '#fff6e0', S({ bevel: 2, dither: 0.3 })); p.px(15, 21, '#ffe09a', 1, 4);
  });
  own('oneofeach', p => {      // nobody can say which
    const c = '#74503a', st = w => g => { g.moveTo(6.4, 6.6); g.quadraticCurveTo(13, 19, 26, 25.4); }; cord(p, c, 5.6, st(), S({ bevel: 3, dither: 0.5 })); cord(p, '#d8b080', 0.8, g => { g.moveTo(4, 9); g.quadraticCurveTo(11, 21.6, 25, 27.6); }, CLIP);
    p.with({ x: 8.4, y: 9.4, rot: 0.6 }, () => { p.poly([[-2.8, 4], [0, -5], [2.8, 4]], '#58b0e0', H({ sheen: 1 })); p.rect(-1.2, -6, 2.4, 2, '#c89a64', { bevel: 1 }); p.px(-1, 0, '#f0faff', 1, 2); });
    bottle(p, 14.4, 14.6, 0.5, '#d8404c', { round: 1, w: 3.4, h: 3.4 }); bottle(p, 20.4, 18.6, 0.38, '#5caa58', { w: 2.4, h: 4.2, label: 1 }); p.with({ x: 25.6, y: 22.6, rot: 0.3 }, () => { p.rect(-1.2, -7, 2.4, 3, '#c89a64', { bevel: 1 }); p.ellipse(0, -1.4, 3, 2.8, '#ecdcb8', S({ bevel: 2 })); p.rect(-1.6, 0.6, 3.4, 2.6, '#d8c8a4', FLAT); p.px(-2, -2, INK, 1, 1); p.px(1, -2, INK, 1, 1); });
    cord(p, '#96684a', 2, g => { g.moveTo(5.6, 12); g.quadraticCurveTo(12, 23, 24.4, 28); }, { bevel: 1 }); for (const [x, y] of [[9.6, 17.6], [15.4, 23], [21.4, 26.6]]) p.px(x, y, '#ffd878', 1, 1); p.px(6, 24, '#f0e6cc', 3, 2); p.line([[6, 26], [9, 26]], 0.8, '#b0a488');      // a label, off
  });
  own('donotshake', p => {      // oh, somebody has
    const c = '#5c5470'; cord(p, c, 5.6, g => { g.moveTo(26.4, 6); g.quadraticCurveTo(18, 14, 5.8, 25.4); }, S({ bevel: 3 })); cord(p, '#a89cc0', 0.8, g => { g.moveTo(24.6, 5); g.quadraticCurveTo(16.4, 13, 4.4, 24); }, CLIP); p.with({ rot: -0.72, ox: 7.4, oy: 23.6 }, () => p.rect(5.4, 20.6, 4, 6, '#c8ccd8', H({ bevel: 1 })));
    p.rect(14, 5.6, 4.4, 6, '#ffb84a', H({ bevel: 1 })); p.rect(13, 4, 6.4, 3, '#c89a64', { bevel: 1 }); p.line([[13, 9], [16, 6.6], [19.4, 9]], 0.9, '#e8eef4'); p.ellipse(16.2, 18.4, 8, 8.2, '#f08a2c', H({ bevel: 5, sheen: 1 })); p.part('#ffe48a', g => { g.moveTo(8, 15); g.quadraticCurveTo(12, 13, 16, 15.4); g.quadraticCurveTo(20, 17, 25, 14.6); g.lineTo(24, 12); g.lineTo(9, 12); }, CLIP); for (const [x, y] of [[12, 12], [19, 11], [21, 14], [15, 13], [10, 16]]) p.px(x, y, '#fffbe4', 1, 1); p.glow(16, 14, 0.01, '#ffb84a', 9);
    p.poly([[10.4, 17.4], [22, 17.4], [22, 24], [10.4, 24]], '#fbf2dc', FLAT); for (const [x, w] of [[12, 3], [16, 2], [19, 2]]) p.px(x, 19, '#5a4048', w, 1); p.px(12, 21, RED, 9, 1); p.px(13, 23, RED, 8, 1); p.line([[21.6, 14], [22.6, 16.6]], 0.8, '#7a3a14'); for (const [a, b, u, v] of [[25.6, 14, 28, 12.6], [26.4, 19, 28.6, 19], [6.6, 12.6, 4.6, 10.6]]) p.line([[a, b], [u, v]], 0.9, '#ffe48a');
  });
  own('usedonce', p => {      // as new, bar the one hole
    loop(p, '#b8743c', 6.6, { dither: 0.4 }); for (const o of [[7.6, 0], [13.6, 0]]) cord(p, '#f0c890', 0.8, g => { g.moveTo(4, o[0] - 1); g.quadraticCurveTo(16, o[0] + 9.4, 28, o[0] - 1); }, CLIP); for (const x of [5, 7.4, 9.8]) p.px(x, 10 + (x - 5) * 0.6, '#3a1c14', 1, 1); cord(p, GOLD, 2, g => g.rect(12.6, 11.4, 7.6, 6.8), H({ bevel: 1, sheen: 1 })); p.line([[12.6, 15], [18.4, 15]], 1.2, '#fff0c0'); p.ellipse(23.4, 13.2, 1.5, 1.7, '#3a1c14', FLAT); p.line([[23.4, 15], [25, 17]], 0.8, '#3a1c14', { clip: true });
    // the previous owners, crossed out. Both of him
    p.line([[13, 17], [10, 20]], 1, '#d8344e'); p.poly([[5, 20.4], [7.6, 18.4], [17.4, 19.6], [16.6, 28.4], [4.4, 27]], '#fbf0d4', S({ bevel: 1, dither: 0 })); p.px(8, 20, INK, 1, 1); p.px(7, 23, '#7a6468', 7, 1); p.px(7, 25, '#7a6468', 6, 1); p.line([[6.4, 24], [14.6, 22.8]], 1, RED);
  });
  own('belfryrope', p => {      // the woolly end is for holding
    const r = '#d8c496'; loop(p, r, 4.4, { tex: twist, dither: 0.2, bevel: 2 }); p.limb(9.4, 14, 7.4, 26, 2.5, 2.3, '#f0e8dc', S({ bevel: 2 })); for (let i = 0; i < 3; i++) p.line([[5, 16.6 + i * 4], [12, 18.4 + i * 4]], 1.9, i === 1 ? '#3c66b0' : '#c8384a', { clip: true }); p.line([[7.6, 14], [6, 26]], 0.8, '#ffffff', { clip: true }); p.ellipse(10, 13.6, 2.4, 2.2, r, S({ tex: twist, dither: 0.2 }));
    p.line([[20, 14], [20, 17]], 1.6, r); p.part('#d09a40', g => { g.moveTo(17.6, 17); g.quadraticCurveTo(20, 15, 22.6, 17); g.quadraticCurveTo(23.6, 22, 27, 26); g.lineTo(13.4, 26); g.quadraticCurveTo(16.8, 22, 17.6, 17); }, H({ bevel: 3, sheen: 1 })); cord(p, '#8a5c24', 0.9, g => { g.moveTo(15.4, 23.4); g.quadraticCurveTo(20, 24.8, 25, 23.4); }, CLIP); p.ellipse(20.2, 27.2, 1.7, 1.5, '#8a909c', { bevel: 1 }); p.line([[13.2, 26], [27.2, 26]], 1.1, '#ffe49a');
    // who turned up
    p.poly([[24, 13], [26, 11.6], [28.4, 14], [27.4, 17], [26.4, 15.6], [25.2, 17.6], [24, 16]], '#6a5a86', FLAT); p.px(25, 14, '#ffd060'); p.px(26, 14, '#ffd060');
  });
  own('unsentletter', p => {
    chain(p, GOLD, 13); p.poly([[8, 10], [24, 9], [24.6, 20], [8, 20]], '#fff8e6', S({ bevel: 1, dither: 0 })); for (const [y, a, w] of [[11, 10, 12], [13, 10, 10], [15, 10, 5]]) p.px(a, y, '#6a5a70', w, 1); p.poly([[5, 15.4], [27, 15.4], [27.6, 28.4], [4.4, 28.4]], '#e8d2a4', S({ bevel: 2, dither: 0.3 })); p.line([[5, 28], [13, 21.6]], 1, '#a8885a', { clip: true }); p.line([[27, 28], [19, 21.6]], 1, '#a8885a', { clip: true });
    p.poly([[5, 15.4], [16, 23.6], [27, 15.4], [16, 20]], '#a8885a', FLAT); p.line([[5, 15.4], [16, 23.4], [27, 15.4]], 1, '#fff0cc'); p.ellipse(16, 23, 3.4, 3.2, RED, { bevel: 2, sheen: 0.8 }); p.px(15, 22, '#ffb0a8', 1, 1); p.px(16, 23, '#7a1424', 2, 1); p.rect(14.6, 6.6, 3, 3, GOLD, H({ bevel: 1 })); for (const [x, y] of [[4.6, 27], [26, 27]]) p.px(x, y, GOLD, 2, 2);
  });
  own('saintsknuckle', p => {      // the certificate cost extra
    chain(p, GOLD, 12); p.rect(12, 10.6, 8, 4, GOLD, H({ bevel: 1, sheen: 1 })); p.px(13, 12, '#8a5c24', 6, 1); p.poly([[14, 14], [18, 14], [17.6, 22], [14.4, 22]], '#f0e6cc', S({ bevel: 2, dither: 0.3 })); for (const x of [13.8, 18.2]) p.ellipse(x, 23.8, 2.7, 2.6, '#f0e6cc', S({ bevel: 2, dither: 0.3 })); p.ellipse(14, 15.4, 1.8, 1.4, '#f0e6cc', FLAT); p.ellipse(18, 15.4, 1.8, 1.4, '#f0e6cc', FLAT); p.px(16, 24, '#9a8468', 1, 2); p.px(15, 17, '#c8b490', 1, 3);
    p.line([[19, 12.6], [23.4, 15]], 0.9, '#d8344e'); p.poly([[21, 15], [27.6, 14], [28.4, 22.4], [21.8, 23.4]], '#fbf2da', S({ bevel: 1, dither: 0 })); for (const y of [16.4, 18.4]) p.line([[23, y], [26.6, y - 0.5]], 0.8, '#8a7468'); for (const x of [24.4, 26.6]) p.poly([[x - 0.8, 21], [x + 0.8, 21], [x + 1, 26], [x - 1, 26]], '#a82438', FLAT); p.ellipse(25.4, 21.4, 1.9, 1.8, RED, { bevel: 1, sheen: 1 });
    p.glow(16, 19, 0.01, '#ffe9a0', 8);
  });
  own('drownedpearl', p => {
    hang(p, '#4a8a5a', 1.7, 15); for (const [x, y, u, v] of [[6, 11, 4, 14], [9, 15, 8, 18], [26, 10, 28, 13], [23, 15, 25, 18]]) p.line([[x, y], [u, v]], 1.1, '#6ab06a'); for (const [x, y] of [[8, 5], [5.4, 8.6], [7.4, 13], [24, 5], [26.6, 8.6], [24.6, 13]]) { p.ellipse(x, y, 1.6, 1.6, '#dce8f0', FLAT); p.px(x - 1, y - 1, '#ffffff'); }
    const l = '#7a9cc0'; p.part(l, g => { g.moveTo(4, 21); g.quadraticCurveTo(10, 14, 13.4, 14.6); g.quadraticCurveTo(16, 16.4, 18.6, 14.6); g.quadraticCurveTo(22, 14, 28, 21); g.quadraticCurveTo(22, 28.8, 16, 28.8); g.quadraticCurveTo(10, 28.8, 4, 21); }, { bevel: 3, sheen: 0.8, dither: 0.4 }); p.part('#1a1028', g => { g.moveTo(6.4, 21); g.quadraticCurveTo(16, 14.4, 25.6, 21); g.quadraticCurveTo(16, 28.4, 6.4, 21); }, FLAT); p.px(10, 19, '#f4ecd8', 2, 2); p.px(20, 19, '#f4ecd8', 2, 2); p.px(9, 21, '#e0d4bc', 2, 1); p.px(21, 21, '#e0d4bc', 2, 1);
    p.ellipse(16, 21.2, 4, 4, '#f4eef8', H({ bevel: 3, sheen: 1, dither: 0.3 })); p.px(14, 19, '#ffffff', 2, 1); p.glow(16, 21, 0.01, '#d8e8ff', 7); p.px(16, 28, '#8fd8f0', 1, 1);
  });
  own('stoppedwatch', p => {
    chain(p, GOLD, 9); p.rect(14, 7.6, 4.2, 4, GOLD, H({ bevel: 1 })); p.ellipse(16, 20, 9.4, 8.8, GOLD, H({ bevel: 3, sheen: 1 })); p.ellipse(16, 20, 7.2, 6.8, '#fbf4e0', FLAT); p.part('#d8ccb4', g => { g.arc(16, 20, 7, 0, PI); }, CLIP); for (let i = 0; i < 12; i++) p.px(15.5 + 5.8 * Math.sin(i * PI / 6), 19.5 - 5.4 * Math.cos(i * PI / 6), i % 3 ? '#a89880' : INK, 1, 1);
    p.line([[16, 20.4], [16, 15.6]], 1.2, INK); p.line([[16, 20.4], [13.4, 18.4]], 1.2, INK); p.px(15, 20, RED, 2, 1); p.line([[22.6, 16], [19.4, 19.4], [20.6, 21.6], [18, 26]], 0.8, '#7a8ca0', { clip: true }); p.line([[19.4, 19.4], [22.8, 21.4]], 0.8, '#7a8ca0', { clip: true }); p.px(20, 18, '#ffffff', 1, 1); p.line([[9, 18], [11, 14.4]], 0.9, '#fff4cc', { clip: true });
  });
  own('borrowedteeth', p => {      // every one a different fit
    const T = ['#f4ead0', '#dcc898', '#f8f4ea', '#c8b088', '#f0e2c0'], root2 = (x, y, r, k, w) => p.with({ x, y, rot: r }, () => { w = w || 1; p.poly([[-1.8 * w, -1.6 * w], [1.8 * w, -1.6 * w], [2 * w, 1 * w], [1.4 * w, 4 * w], [0.3 * w, 1.6 * w], [-0.3 * w, 1.6 * w], [-1.4 * w, 4 * w], [-2 * w, 1 * w]], k, S({ bevel: 1, dither: 0 })); });
    hang(p, '#a03848', 1.1, 19, { bevel: 0 }); const P = [[12.6, 6, 2.7], [8, 5.8, 2.3], [5.8, 9.4, 1.7], [7, 14, 1], [10.6, 17.6, 0.5], [21.4, 17.6, -0.5], [25, 14, -1], [26.2, 9.4, -1.7], [24, 5.8, -2.3], [19.4, 6, -2.7]]; P.forEach(([x, y, r], i) => root2(x, y, r, i === 7 ? '#ffc848' : i === 3 ? '#8a6a48' : T[i % 5], 0.86));
    p.poly([[11, 17], [13.4, 15.8], [16, 17], [18.6, 15.8], [21, 17], [21.4, 21], [20, 27.6], [18.2, 28.4], [17, 23.4], [15, 23.4], [13.8, 28.4], [12, 27.6], [10.6, 21]], '#fbf4e2', S({ bevel: 2, dither: 0.3 })); p.px(14, 18, '#c8b898', 1, 1); p.px(17, 18, '#5a4438', 2, 2); p.px(12, 19, '#ffffff', 1, 2);
  });
  own('withmeals', p => {      // the spoon was optional
    hang(p, '#8a6a4c', 1.7, 9); p.rect(10.4, 7.4, 5.2, 3.4, '#c89a64', { bevel: 1 }); p.rect(11.2, 10, 3.6, 4, '#8a4420', H({ bevel: 1 })); p.poly([[8.4, 14.6], [11, 12.8], [15, 12.8], [17.8, 14.6], [18, 28.6], [8, 28.6]], '#a8541f', H({ bevel: 3, sheen: 1 })); p.rect(8, 17, 10, 8, '#f8eed6', FLAT); p.px(9, 14, '#ffd0a0', 1, 3); p.px(9, 26, '#e89a60', 1, 2);
    for (const x of [9, 12, 15]) { p.px(x + 0.5, 19, RED, 1, 1); p.px(x, 20, RED, 2, 2); } p.px(9, 23, '#a89880', 7, 1);
    p.line([[16, 8], [23, 11]], 0.9, '#8a6a4c'); p.limb(23.4, 11, 23.8, 20, 0.9, 0.9, '#d4dce4', H({ bevel: 1 })); p.ellipse(24, 23.8, 3.2, 4.4, '#d4dce4', H({ bevel: 2, sheen: 1 })); p.ellipse(24, 24.2, 1.8, 2.8, '#8a96a8', FLAT); p.px(23, 23, '#a8541f', 2, 3);
  });
  own('mixedtears', p => {      // yours are at the back
    chain(p, '#b4becc', 11); p.limb(7.4, 12, 24.6, 12, 1.4, 1.4, '#ccd6e0', H({ bevel: 1 })); const tear = (x, y, h, w, c) => { p.line([[x, 12], [x, y + 1]], 0.9, '#ccd6e0'); p.part(c, g => { g.moveTo(x, y); g.bezierCurveTo(x + 1, y + h * 0.4, x + w, y + h * 0.5, x + w, y + h - w); g.arc(x, y + h - w, w, 0, PI); g.bezierCurveTo(x - w, y + h * 0.5, x - 1, y + h * 0.4, x, y); }, H({ bevel: 3, sheen: 1, dither: 0.3 })); p.px(x - w * 0.55, y + h - w - 1, '#ffffff', 1, 2); p.rect(x - 1.2, y - 0.4, 2.4, 1.8, '#c89a64', FLAT); };
    tear(8, 14, 9, 3, '#5a9ae0'); tear(24, 14, 10, 3, '#e87a9a'); tear(16, 14.6, 14, 4.2, '#a8e4ec'); p.part('#6cc0d8', g => g.rect(11, 23.6, 10, 6), CLIP); p.px(14, 24, '#ffffff', 1, 2); p.px(12, 17, '#ffe08a', 1, 1); p.ellipse(12.2, 18.6, 1.2, 1.5, '#f0c850', FLAT); p.line([[12.2, 13], [12.2, 17]], 0.7, '#ccd6e0'); p.ellipse(20, 17.4, 1.1, 1.4, '#a884e0', FLAT); p.line([[20, 13], [20, 16]], 0.7, '#ccd6e0');
  });
  own('burnedhouse', p => {      // three rooms, no roof to speak of
    const c = '#6a565c', l = '#b49c9a', d = '#2e2028', f = '#b4b8c6'; cord(p, '#d8b488', 1.7, g => g.ellipse(16, 5.9, 4.8, 2.9, 0, 0, 7));
    p.poly([[7.4, 14.4], [16, 8], [18, 9.8], [19.4, 9], [21, 11.6], [24.6, 14.4]], d, FLAT); p.line([[7.6, 14], [15.6, 8.6]], 1.6, l); p.line([[21.4, 11.8], [24.4, 14]], 1.5, l); p.line([[18, 10], [18.4, 13]], 1, l);
    p.rect(9, 14, 14, 6, c, S({ bevel: 1, dither: 0 })); p.px(9, 14, l, 14, 1); p.px(11, 15, '#ff8a34', 3, 3); p.px(18, 15, '#ff8a34', 3, 3); p.px(12, 16, '#ffe48a', 1, 2); p.px(19, 15, '#ffe48a', 1, 2); p.px(15, 16, d, 2, 4); p.px(21, 19, d, 2, 1);
    p.rect(14, 20, 4, 9, f, H({ bevel: 1, dither: 0 })); for (const [y, w] of [[21, 5], [25, 7]]) { p.px(18, y, '#8a8ea0', w, 3); p.px(18, y, '#d8dce6', w, 1); }
  });
  own('cellarkey', p => {      // with the bow from her apron
    const c = '#8a8f9e'; hang(p, '#8a6a4c', 1.7, 5.4); p.part(c, g => { g.moveTo(16, 18.6); g.bezierCurveTo(4, 12, 8.6, 3.4, 16, 8); g.bezierCurveTo(23.4, 3.4, 28, 12, 16, 18.6); }, H({ bevel: 2 })); p.part('#140a16', g => { g.moveTo(16, 16); g.bezierCurveTo(7.4, 11.4, 11, 6.6, 16, 10); g.bezierCurveTo(21, 6.6, 24.6, 11.4, 16, 16); }, FLAT); p.px(13, 11, '#ffe070', 2, 1); p.px(17, 11, '#ffe070', 2, 1); p.px(14, 11, '#e85a3a', 1, 1); p.px(17, 11, '#e85a3a', 1, 1);
    p.limb(16, 20, 16, 27.2, 1.6, 1.5, c, H({ bevel: 2 })); p.rect(17, 22.6, 5.6, 2, c, H({ bevel: 1 })); p.rect(17, 26.4, 4.4, 2.2, c, H({ bevel: 1 })); p.rect(21, 23, 1.8, 3.4, c, FLAT);
    const g1 = '#d8e4f0'; for (const s of [-1, 1]) { p.poly([[16, 19], [16 + s * 6.4, 16], [16 + s * 7, 21.4]], g1, S({ bevel: 1, dither: 0 })); p.px(16 + s * 4 - 0.5, 18, '#d04a5a', 1, 3); p.px(16 + s * 6 - 0.5, 17, '#d04a5a', 1, 4); } p.poly([[15, 20], [12, 27.4], [9.4, 25.4], [14, 19.4]], g1, S({ bevel: 1, dither: 0 })); p.px(11, 24, '#d04a5a', 3, 1); p.ellipse(16, 19, 1.9, 1.8, '#d04a5a', { bevel: 1 });
  });
  own('wolftooth', p => {
    hang(p, '#c03a44', 1.7, 11); for (const x of [10, 22]) p.ellipse(x, 11.6, 1.5, 1.5, GOLD, H({ bevel: 1 })); p.tube([[17.6, 12], [18.6, 18], [16, 24], [10.6, 28]], 4.4, 0.6, '#f4ead0', S({ bevel: 4, sheen: 0.3, dither: 0.4 })); p.line([[15, 15], [15.6, 19], [13.4, 23.6]], 0.9, '#ffffff', { clip: true }); p.rect(12.6, 9.4, 10, 4.6, '#c8d0dc', H({ bevel: 2, sheen: 1 })); p.line([[13, 12], [22.4, 12]], 0.9, '#6a7488'); p.px(17, 10, '#d8344e', 2, 1);
    // three leaves. It was that sort of luck
    p.line([[24, 21], [25, 28]], 1, '#5a9a48'); for (const [x, y] of [[24, 16.8], [21.6, 20], [26.6, 20]]) { p.ellipse(x - 0.9, y, 1.7, 1.8, '#74c058', FLAT); p.ellipse(x + 0.9, y, 1.7, 1.8, '#58a048', FLAT); } p.px(23, 16, '#b0e890', 1, 1); p.px(21, 19, '#b0e890', 1, 1); p.px(26, 19, '#b0e890', 1, 1); p.px(12, 20, '#a84a40', 1, 1);
  });
  own('weddingband', p => {      // still in the box
    const c = '#a02c48'; p.poly([[6, 4], [26, 4], [27.4, 15], [4.6, 15]], c, S({ bevel: 2 })); p.poly([[8, 6], [24, 6], [25, 15], [7, 15]], '#f4e4d8', S({ bevel: 1, dark: 0.1 })); p.line([[9, 8], [23, 8]], 0.9, '#c8a8a8', { clip: true });
    p.poly([[4, 17], [7, 14], [25, 14], [28, 17]], '#3a1424', FLAT); band(p, '#f0b838', { y: 14, r: 5.6, w: 2.8, sheen: 1, dither: 0.3 }); p.px(12, 10, '#fff4c8', 2, 1); p.px(11, 11, '#fff4c8', 1, 2);
    p.poly([[4, 17], [28, 17], [27, 27.6], [5, 27.6]], c, S({ bevel: 3 })); p.poly([[4, 16.4], [28, 16.4], [27.8, 18.6], [4.2, 18.6]], '#d85a74', S({ bevel: 1 })); p.rect(14, 20, 4, 3, GOLD, H({ bevel: 1 })); for (const [u, v] of [[23, 17], [20.4, 11], [25, 13]]) p.line([[25.4, 6], [u, v]], 0.6, '#ffffff'); p.line([[22, 8.6], [24.6, 11.6]], 0.6, '#ffffff'); p.px(8, 25, '#701a30', 5, 1); p.px(19, 25, '#701a30', 4, 1);
  });
  own('tollring', p => {      // from both eyes
    band(p, '#a8a4b0', { y: 20.4, r: 7.2, w: 3.4 }); for (const [x, s] of [[21.4, 1], [10.6, -1]]) { p.ellipse(x, 9.4, 5.6, 5.4, s > 0 ? '#c0803c' : '#e4b04c', H({ bevel: 1, sheen: 1 })); p.ellipse(x, 9.4, 4, 3.8, s > 0 ? '#8a5424' : '#b07c2c', FLAT); p.ellipse(x, 8.8, 1.9, 1.9, '#ffe4a0', FLAT); p.px(x - 1, 11, '#ffe4a0', 3, 1); p.px(x - 1.5, 8, INK, 1, 1); p.px(x + 0.5, 8, INK, 1, 1); } p.line([[6, 7.4], [8, 5]], 0.9, '#fff4cc'); p.ellipse(16, 13.6, 1.8, 1.6, '#c8c4d0', H({ bevel: 1 })); p.px(9, 22, '#e8e4f0', 1, 3); p.px(22, 26, '#6ab0c0', 1, 2); p.px(15, 28, '#6ab0c0', 2, 1);
  });
  own('rootring', p => {      // watered, apparently
    const c = '#8a5e3a', l = '#b88652'; for (const [a, b, u, v, w, z] of [[8.6, 22, 4.4, 24, 5, 27.6], [11, 26, 9.6, 28, 7.6, 28.4], [21, 26, 23, 28, 25.4, 28], [24, 21, 27.4, 22, 27, 25.6], [8, 16, 4.6, 15, 3.8, 12]]) p.tube([[a, b], [u, v], [w, z]], 1.3, 0.5, c, S({ bevel: 1 })); for (let i = 0; i < 3; i++) { const q = i * 2.1; p.part(i === 1 ? l : i ? '#6e4830' : c, g => { g.lineWidth = i ? 1.7 : 4.4; for (let k = 0; k <= 60; k++) { const t = k / 60 * 2 * PI, r = 7.4 + (i ? 1.5 * Math.sin(t * 4 + q) : 0), x = 16 + r * Math.cos(t), y = 18.6 + r * Math.sin(t); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); return 'stroked'; }, S({ bevel: i ? 1 : 2, dither: 0.4 })); }
    cord(p, '#7ab850', 1.5, g => { g.moveTo(16, 11); g.quadraticCurveTo(14.6, 8, 16.4, 5.4); }, { bevel: 1 }); p.blob([[16.4, 7], [19, 3.6], [23.4, 3.6], [22.4, 7], [19, 8.4]], '#8fd060', { bevel: 1 }); p.blob([[15.8, 7.6], [13.6, 4.4], [9.6, 5], [11, 8], [13.6, 8.8]], '#6aac48', { bevel: 1 }); p.line([[17, 7], [21.6, 4.8]], 0.8, '#d0f4a0', { clip: true }); p.ellipse(16, 11.4, 2.6, 1.9, l, S({ bevel: 1 })); p.px(20, 14, '#74c058', 2, 1); p.px(7, 19, '#74c058', 1, 2);
  });
  own('ringofnine', p => {      // eight of them have better things to look at
    band(p, '#6a4a78', { y: 18.8, r: 8.4, w: 4.4, sheen: 0.6 }); const G = [[1, 0], [-1, 0], [0, 1], [1, 0], [0, 1], [-1, 0], [1, 0], [0, 1]]; for (let i = 0; i < 8; i++) { const a = -PI / 2 + 0.86 + i * (2 * PI - 1.72) / 7, x = Math.round(16 + 8.6 * Math.cos(a)), y = Math.round(18.8 + 8.4 * Math.sin(a)); p.ellipse(x, y, 2, 1.7, '#f4ecdc', FLAT); p.px(x - 0.5 + (G[i][0] > 0 ? 0.6 : G[i][0] < 0 ? -1 : 0), y - (G[i][1] ? 0 : 1), '#2a5a9a', 1, 2); }
    p.part('#a87ab8', g => { g.moveTo(6.4, 9); g.quadraticCurveTo(16, -1.6, 25.6, 9); g.quadraticCurveTo(16, 19.4, 6.4, 9); }, H({ bevel: 2 })); p.part('#fbf4e6', g => { g.moveTo(8.6, 9); g.quadraticCurveTo(16, 1.4, 23.4, 9); g.quadraticCurveTo(16, 16.4, 8.6, 9); }, FLAT); p.ellipse(16, 8.9, 3.4, 3.5, '#a01c24', FLAT); p.ellipse(16, 8.9, 2.6, 2.7, '#f0503a', FLAT); p.rect(15, 7, 2, 4, INK, FLAT); p.px(14, 7, '#ffffff', 1, 1);
  });
  own('quietring', p => {      // sewn, not asked
    band(p, '#b8c0d4', { y: 20.4, r: 7.4, w: 3.4 }); p.px(9, 21, '#f4f8ff', 1, 3); const l = '#c88a94'; p.part(l, g => { g.moveTo(5, 9.6); g.quadraticCurveTo(10, 4, 13.4, 4.2); g.quadraticCurveTo(16, 6, 18.6, 4.2); g.quadraticCurveTo(22, 4, 27, 9.6); g.quadraticCurveTo(21, 15.4, 16, 15.4); g.quadraticCurveTo(11, 15.4, 5, 9.6); }, { bevel: 3, sheen: 0.4, dither: 0.3 }); p.line([[6, 9.6], [12, 9], [16, 10], [20, 9], [26, 9.6]], 1.2, '#4a1c2c');
    for (const x of [9, 13, 18, 22]) { p.px(x, 7, '#2c2434', 1, 6); p.px(x - 1, 6, '#f0f4fa', 1, 1); p.px(x + 1, 12, '#f0f4fa', 1, 1); } cord(p, '#f0f4fa', 0.9, g => { g.moveTo(26, 10); g.quadraticCurveTo(29, 13, 26.6, 16); g.quadraticCurveTo(25, 19, 27.6, 21); }, FLAT); p.line([[27.6, 20], [27, 25.6]], 1, '#d8dee8'); p.px(27, 20, '#5a6478');
  });
  own('earworm', p => {      // la, la, and so on
    const c = '#e88a94'; for (const y of [23.4, 19, 14.6]) p.tube([[8, y], [11, y - 4], [16, y - 5], [21, y - 4], [24, y]], 1.6, 1.6, '#7c3a50', { bevel: 1 }); const f = [[[24, 21], [22, 25.6], [16, 27], [10, 26], [8, 23]], [[24, 17], [22, 21.4], [16, 22.8], [10, 21.8], [8, 18.6]], [[24, 13], [22, 17], [16, 18.4], [10, 17.4], [8, 14.4]]]; for (const q of f) { p.tube(q, 1.8, 1.8, c, { bevel: 2, sheen: 0.8, dither: 0.3 }); for (const [x, y] of [[12, q[2][1] - 1.6], [15, q[2][1] - 1], [18, q[2][1] - 1.2], [21, q[1][1] - 1.4]]) p.px(x, y, '#b4506a', 1, 2); }
    p.tube([[8, 14.4], [6.4, 9.6], [8.6, 6.4], [12, 7]], 1.9, 2.4, c, { bevel: 2, sheen: 0.8, dither: 0.3 }); p.px(11, 6, INK, 1, 1); p.px(13, 6, INK, 1, 1); p.ellipse(12.6, 8.4, 1.1, 0.9, '#6a1c34', FLAT); p.tube([[8, 24], [5.4, 26.4], [6, 28]], 1.6, 0.6, c, { bevel: 1 });
    const q = '#ffe48a'; for (const [x, y] of [[18, 10], [23, 9]]) { p.px(x, y, q, 3, 2); p.px(x + 2, y - 5, q, 1, 6); } p.px(20, 4, q, 6, 2);
  });
  own('deadcurrent', p => {      // do not touch the bright part
    const c = '#d8803c', r = '#c83440'; for (const y of [23, 18.6, 14.2]) p.tube([[8, y], [11, y - 4], [16, y - 5], [21, y - 4], [24, y]], 1.3, 1.3, '#6a3420', { bevel: 1 }); [[22.8, r], [18.8, c], [14.6, r]].forEach(([y, k]) => p.tube([[8, y], [11, y + 3.4], [16, y + 4.4], [21, y + 3.4], [24, y - 2]], 1.6, 1.6, k, H({ bevel: 2, sheen: 1, dither: 0.3 })));
    p.px(9, 21, '#f0b070', 1, 1); for (const x of [11, 14, 17, 20]) p.px(x, 22, '#8a4420', 1, 2); p.tube([[24, 12], [25, 8], [22, 5.6]], 1.6, 1.6, r, H({ bevel: 1 })); p.line([[22, 5.6], [18.4, 6.6]], 1.5, '#ffc080'); p.tube([[8, 14.6], [6.4, 9.6], [9, 6]], 1.6, 1.6, r, H({ bevel: 1 })); p.line([[9, 6], [12, 6.8]], 1.5, '#ffc080'); p.tube([[8, 23.6], [5.4, 26], [7, 28]], 1.5, 1.2, r, H({ bevel: 1 }));
    p.glowPath('#9fe4ff', g => { g.lineWidth = 1.2; g.moveTo(12, 6.8); g.lineTo(13.6, 9); g.lineTo(14.6, 5.4); g.lineTo(16.4, 9); g.lineTo(18.4, 6.6); g.stroke(); return 'stroked'; }); p.glow(15.2, 7, 0.6, '#dff6ff', 6); p.glowPath('#9fe4ff', g => { g.rect(13, 11, 1, 2); g.rect(17, 11, 1, 1); g.rect(15, 3, 1, 1); });
  });
  own('lastnail', p => {      // bent round a finger that wanted a shelf
    const c = '#9a8c88', o = H({ bevel: 2, sheen: 0.5, dither: 0.4 }); p.part(c, g => { g.lineWidth = 3.8; g.moveTo(21.4, 8); g.lineTo(21.8, 11.4); g.bezierCurveTo(27.6, 17, 24.4, 27, 16, 27); g.bezierCurveTo(6.6, 27, 5.6, 16.6, 11, 12.6); g.stroke(); return 'stroked'; }, o); p.poly([[8.6, 13.4], [12.6, 14.6], [18, 7.6], [18.6, 5]], c, o); p.with({ rot: -0.06, ox: 21, oy: 6 }, () => { p.rect(16.6, 3.4, 10.4, 3.4, '#b4a8a4', H({ bevel: 1, sheen: 0.8 })); p.px(18, 4, '#f0e8e4', 4, 1); }); p.line([[8.2, 18], [9, 23]], 0.9, '#e4dcd8', { clip: true }); p.line([[11, 12.4], [16, 7.6]], 0.8, '#e4dcd8', { clip: true });
    for (const [x, y, w] of [[23, 13, 2], [24, 19, 2], [20, 25, 3], [9, 16, 1], [12, 26, 2], [22, 6, 3]]) p.px(x, y, '#b45a30', w, w > 1 ? 2 : 1); p.poly([[5, 24], [8.4, 22.4], [13.4, 28], [8, 28.6], [4.4, 27.4]], '#efe6d8', S({ bevel: 1, tex: grain })); p.px(7, 25, '#b8a898', 2, 1);      // and some of the wall
  });
  own('snakeeyes', p => {      // one and one
    const c = '#5f9a58'; p.part(c, g => { g.lineWidth = 3.6; g.ellipse(16, 20, 7.6, 7.2, 0, 0, 7); g.stroke(); return 'stroked'; }, H({ bevel: 2, sheen: 0.4, dither: 0.3, tex: (x, y) => ((x + y) % 3 ? 0.3 : -1.1) })); p.tube([[8.6, 21], [6, 26], [9, 28]], 1.6, 0.6, c, { bevel: 1 }); for (const [x, r] of [[10.2, -0.14], [21.8, 0.14]]) p.with({ x, y: 9.6, rot: r }, () => { p.rect(-5, -5, 10, 10, '#f8f0e0', S({ bevel: 2, dither: 0.3 })); p.ellipse(0, 0, 1.9, 1.9, '#c82838', FLAT); p.px(-4, -4, '#ffffff', 3, 1); });
    p.poly([[13, 14], [19, 14], [18, 17.6], [14, 17.6]], '#7ab86c', { bevel: 1 }); p.line([[16, 17], [16, 20.4]], 1, '#e84050'); p.line([[16, 20], [14.4, 22.4]], 0.8, '#e84050'); p.line([[16, 20], [17.8, 22.4]], 0.8, '#e84050');
  });
  own('executor', p => {      // signed, sealed, his
    band(p, '#dca63e', { y: 20.2, r: 7.4, w: 3.2, sheen: 1 }); p.poly([[10.6, 11], [21.4, 11], [20, 15], [12, 15]], '#dca63e', H({ bevel: 1 })); p.px(8, 19, '#fff0b8', 1, 4);
    p.blob([[8.4, 8], [9.6, 4.6], [13, 3.4], [17, 3.8], [20.4, 3.4], [23, 5.4], [23.8, 9], [22.4, 12.4], [18.6, 13.8], [14.6, 13.2], [10.6, 13.6], [8.8, 11.4]], '#d0303e', { bevel: 2, sheen: 1, dither: 0.3 }); p.ellipse(16, 8.6, 4.6, 4, '#8a1830', FLAT);
    // his coat of arms: one box, everything in it
    p.poly([[14.8, 4.8], [17.2, 4.8], [18.8, 7.2], [17.4, 12.4], [14.6, 12.4], [13.2, 7.2]], '#ffc8b0', FLAT); p.px(15.5, 6, '#b83248', 1, 5); p.px(14.5, 7, '#b83248', 3, 1); p.px(10, 5, '#ffb8ac', 2, 1);
  });
  own('everyonebefore', p => {      // their hair, their names, their advice
    const C = ['#c89a50', '#7a4a30', '#a8a4b0', '#b04a30', '#4a4048', '#e4d0a0']; for (let i = 0; i < 6; i++) { const q = i * PI / 3; for (const z of [0, 0.35, -0.3]) p.part(C[i], g => { for (let k = 0; k <= 44; k++) { const t = k / 44 * 2 * PI, r = 7.8 + 1.7 * Math.sin(t * 3 + q), n = Math.sin(t), x = 16 + r * Math.cos(t), y = 18.6 + r * n; if (Math.cos(t * 3 + q) < -0.75 || (n < -0.2 ? 0.35 : n > 0.6 ? -0.3 : 0) !== z) continue; g.moveTo(x + 1, y); g.arc(x, y, 1, 0, 7); } }, { bevel: 0, edge: false, dither: 0, light: z }); }
    for (const [x, y, r, u, v] of [[6.4, 8, -0.5, 11, 12.6], [16, 5.6, 0.08, 16, 10], [25.4, 8, 0.5, 21, 12.6]]) { p.line([[u, v], [x, y]], 0.8, '#d04a5a'); p.with({ x, y, rot: r }, () => { p.poly([[-2.6, -3], [2.6, -3], [2.6, 2], [0, 3.4], [-2.6, 2]], '#fbf2da', S({ bevel: 1, dither: 0 })); p.px(-1.4, -1.6, '#8a7468', 3, 1); p.px(-1.4, 0.4, '#d04a5a', 2, 1); }); }
  });

})(typeof window !== 'undefined' ? window : globalThis);
