/* Marrowdeep enemy sprites, part D: the second wave, biomes 4 to 7. Uses the brushes sprites-c.js leaves in MD.SpriteKit.brush.
   4 Rimevault         lastwaltz mammoth underbutler chandelier | huntsman
   5 Gilded Reliquary  hymnal penitent pipeorgan cherub | saintseveral
   6 Weeping Hollow    loosenerve gallbag antibody surgeon | secondheart
   7 Black Court       jester axeman pawn taxman | heir */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit;
  if (!K || !K.brush) return;
  const { INK, GORE, BONE, FLAT, DETAIL, FIRE, WITCHFIRE, T, B1, part, shape, wash, glaze, strokes, tubes, halo, creases, dots, ovals, spikes, teeth, eye, flame, hand, skull, ribs, leaves, crystals, bolts, joint, def } = K.brush;

  /* ================= biome 4: Rimevault ================= */

  /* The band stopped four hundred years ago. Neither of them wants to be the first to say so. */
  function lastwaltz(p, o) {
    const A = o.att, red = '#c4304e', dred = '#7a1a3c', coat = '#4a3f78', gold = '#e6bc5a', his = '#93a6c4', hers = '#d9d4e2', y = o.b, lean = A ? .16 : o.alt ? .035 : -.035;
    // gown, swung out
    p.with({ rot: lean, ox: 56, oy: 112 }, () => {
      // his legs and tails
      p.limb(38, 76, 34, 104, 7, 5.5, '#3b335e', { bevel: 5, tex: T.cloth }); shape(p, '#2c2440', 'M24 112 Q26 104 36 104 L42 107 V112Z', { bevel: 3, sheen: .8 }); shape(p, coat, 'M26 60 H48 L46 96 L38 86 L30 98 L22 92Z', { bevel: 6, tex: T.cloth, dark: .1 });
      shape(p, red, A ? 'M58 62 C54 80 46 92 40 104 Q62 116 88 108 Q110 104 116 88 C98 84 84 74 80 60Z' : 'M58 62 C54 82 44 96 38 110 Q66 118 98 109 C94 94 84 78 80 62Z', { bevel: 13, tex: T.cloth, sheen: .2 });
      creases(p, dred, 1.8, A ? [[[62, 66], [58, 90], [52, 108]], [[70, 66], [72, 90], [74, 110]], [[76, 64], [88, 86], [98, 102]]] : [[[62, 66], [56, 90], [50, 111]], [[69, 66], [68, 92], [68, 113]], [[76, 66], [82, 90], [88, 110]]]);
      const n = A ? [[40, 104], [51, 109], [63, 111], [76, 111], [88, 108], [100, 103], [110, 96], [115, 89]] : [[39, 110], [49, 112], [59, 114], [69, 114], [79, 113], [89, 111], [97, 109]]; ovals(p, '#f4e2e4', n.map(q => [q[0], q[1], 6, 3.6]), { bevel: 2 }); crystals(p, (A ? [[44, 106, 1.6, 9, 2], [84, 108, 1.2, 9, 2], [108, 98, .8, 10, 2]] : [[46, 110, 1.7, 6, 2], [92, 109, 1.3, 6, 2]]), '#8fd3ea');
      p.with({ y }, () => {
        // joined arms, held out, frozen together at the hands
        const hx = A ? 14 : 12, hy = A ? 28 : 42; joint(p, [66, 44], [42, 46], [hx + 8, hy + 2], 4, 3.4, 2.6, hers, { bevel: 2.6 });
        // him
        shape(p, coat, 'M24 40 Q38 32 52 40 L50 66 Q38 72 26 66Z', { bevel: 8, tex: T.cloth }); shape(p, '#efe8dc', 'M36 36 L46 36 L45 56 L41 60 L37 54Z', { bevel: 2 }); shape(p, gold, 'M37 40 L41 42 L45 40 V45 L41 43 L37 45Z', { bevel: 1 }); dots(p, gold, [[31, 50, 2], [31, 56, 2], [31, 62, 2]]); shape(p, gold, 'M22 40 Q28 34 34 38 L32 43 Q26 40 23 45Z', { bevel: 2, sheen: .6 });
        joint(p, [28, 42], [14, 52], [hx + 1, hy + 6], 6, 5, 4, coat, { bevel: 4, tex: T.cloth }); hand(p, hx + 2, hy + 6, 3.1, .9, his, { splay: .4, len: .8 });
        crystals(p, [[hx + 2, hy, -2.4, 13, 3], [hx + 4, hy - 2, -1.5, 17, 3.4], [hx + 6, hy, -.7, 13, 3], [hx + 2, hy + 4, 2.2, 10, 2.4]], '#8fd3ea', { sheen: .4 });
        // her
        shape(p, red, 'M58 44 Q69 40 80 44 L77 58 L80 66 H58 L61 58Z', { bevel: 6, sheen: .3, tex: T.cloth }); shape(p, hers, 'M58 44 L62 36 H76 L80 44 Q69 50 58 44Z', { bevel: 3 }); shape(p, gold, 'M58 62 H80 V66 H58Z', { bevel: 1.6, sheen: .6 }); ovals(p, '#8fd3ea', [[63, 42, 1.6], [69, 44, 2], [75, 42, 1.6]], { bevel: 1, sheen: .9 });
        // his arm about her waist, rather far about
        joint(p, [48, 42], [60, 56], [78, 60], 6, 5, 4, coat, { bevel: 4, tex: T.cloth, light: .05 }); hand(p, 78, 60, -1.3, .95, his, { splay: .6, claw: '#dfeef4' });
        // her free arm: a fan of knives
        if (A) { joint(p, [80, 46], [96, 42], [100, 26], 4.2, 3.4, 2.6, hers, { bevel: 2.6 }); hand(p, 100, 26, 3.2, .8, hers, { splay: .4, len: .7 }); leaves(p, '#dfeef4', [[100, 20, -2.3, 24, 2.6], [101, 20, -1.85, 26, 2.6], [102, 20, -1.4, 26, 2.6], [103, 21, -.95, 25, 2.6], [103, 22, -.5, 24, 2.6]], { bevel: 1.6, sheen: .9 }); }
        else { joint(p, [80, 46], [94, 56], [88, 68], 4.2, 3.4, 2.6, hers, { bevel: 2.6, dark: .1 }); hand(p, 88, 67, .1, .8, hers, { splay: .4, len: .7 }); leaves(p, '#dfeef4', [[89, 76, 1.2, 20, 2.2], [88, 76, 1.45, 21, 2.2], [87, 76, 1.7, 20, 2.2]], { bevel: 1.6, sheen: .9 }); }
        // his head: bowed, moustached, icicled
        p.with({ x: 38, y: 24, rot: A ? -.12 : .1 }, () => { shape(p, his, 'M-11 -3 C-12 -13 -6 -17 0 -17 C7 -17 12 -13 11 -3 C11 6 6 13 0 14 C-6 13 -11 6 -11 -3Z', { bevel: 7, tex: T.skin }); shape(p, '#5a4a3a', 'M-12 -4 C-14 -16 -6 -20 2 -19 C10 -19 14 -12 12 -4 L9 -10 Q0 -14 -8 -10Z', { bevel: 3, sheen: .4 }); shape(p, '#dfeef4', 'M-9 -14 L-4 -19 L4 -20 L9 -15 L3 -16 L-2 -14Z', { bevel: 2 }); ovals(p, INK, [[-4.6, -3, 3.4, 3], [4.6, -3, 3.4, 3]], { bevel: 0 }); eye(p, -4.6, -3, 1.6, '#a8f4ff', o.alt, 6); eye(p, 4.6, -3, 1.6, '#a8f4ff', o.alt, 6); if (A) { shape(p, '#241430', 'M-5 6 H5 L4 13 H-4Z', { bevel: 0 }); teeth(p, -4, 6, 4, 6, 4, 3, BONE, FLAT); } tubes(p, '#5a4a3a', 2.4, .8, [[[0, 4], [-6, 5], [-11, 2]], [[0, 4], [6, 5], [11, 2]]], { bevel: 1.6 }); spikes(p, '#dfeef4', [[-7, 5, -7, 12, 2.4], [7, 5, 7, 11, 2.4], [-3, 6, -3, 11, 2]], { bevel: 1 }); });
        p.limb(69, 42, A ? 70 : 68, 30, 4.4, 3.8, hers, { bevel: 2.6, dark: .25 });
        // her head: turned the wrong way round to look at you
        p.with({ x: 69, y: 22 + (A ? 1 : 0), rot: A ? .3 : -.2 }, () => { const j = A ? 6 : 0; shape(p, '#7a4a8e', 'M-13 2 C-16 -14 -8 -21 0 -21 C9 -21 16 -14 13 2 L8 8 H-8Z', { bevel: 5, tex: T.fur }); shape(p, '#7a4a8e', 'M-6 -18 C-10 -28 0 -33 6 -29 C12 -26 10 -18 5 -17Z', { bevel: 4, tex: T.fur }); shape(p, hers, `M-10 -3 C-11 -12 -6 -15 0 -15 C6 -15 11 -12 10 -3 C10 5 5 ${12 + j} 0 ${13 + j} C-5 ${12 + j} -10 5 -10 -3Z`, { bevel: 6 }); if (A) { shape(p, '#3a0c24', 'M-5 3 Q0 0 5 3 C6 12 3 15 0 16 C-3 15 -6 12 -5 3Z', { bevel: 0 }); teeth(p, -4, 3, 4, 3, 4, 4, '#ffffff', FLAT); } else shape(p, red, 'M-3 7 Q-1 5.5 0 6.4 Q1 5.5 3 7 Q0 9.4 -3 7Z', { bevel: 1 }); ovals(p, INK, [[-4.4, -3, 3.2, 2.8], [4.4, -3, 3.2, 2.8]], { bevel: 0 }); eye(p, -4.4, -3, 1.5, '#a8f4ff', o.alt, 6); eye(p, 4.4, -3, 1.5, '#a8f4ff', o.alt, 6); creases(p, '#8fb4d8', 1, [[[-4, 0], [-4, 7]], [[4, 0], [5, 6]]]); crystals(p, [[-7, -16, -2.2, 9, 2], [0, -31, -1.6, 9, 2.2], [8, -15, -.9, 9, 2]], '#8fd3ea'); ovals(p, gold, [[-10, 3, 1.6, 2.4], [10, 3, 1.6, 2.4]], { bevel: 1, sheen: .8 }); });
      });
    });
    if (A) strokes(p, '#dfeef4', 1.4, [[[8, 100], [18, 108], [32, 111]], [[4, 90], [10, 100]], [[102, 112], [114, 104], [119, 96]]], { bevel: 0, edge: false, dither: 0 });
  }

  /* Small, for a mammoth. This is not the comfort it sounds. */
  function mammoth(p, o) {
    const A = o.att, fur = '#a4552e', dfur = '#6a3028', skin = '#c08a74', tusk = '#f2e6c4', y = o.b, cx = 66;
    // legs like bollards
    for (const [x, d] of [[34, .25], [98, .3]]) { p.limb(x, 78, x, 102, 13, 11, fur, { bevel: 9, tex: T.fur, dark: d }); }
    p.with({ y: y * .7 }, () => {
      shape(p, fur, 'M12 70 C6 40 24 12 66 10 C108 12 126 40 120 70 C118 92 100 98 66 98 C32 98 14 92 12 70Z', { bevel: 24, tex: T.fur, dark: .12 });
      const sk = []; for (let i = 0; i < 15; i++) { const t = i / 14, x = 13 + t * 106; sk.push([x, 74 + Math.sin(t * 3.14) * 12, x + (i % 2 ? 1 : -1), 94 + Math.sin(t * 3.14) * 9 + (i % 3) * 2, 10]); } spikes(p, dfur, sk, { bevel: 2.6, tex: T.fur });
      crystals(p, [[34, 20, -2.1, 14, 4], [98, 20, -1, 14, 4], [22, 34, -2.5, 12, 3.4], [110, 34, -.6, 12, 3.4]], '#8fd3ea'); shape(p, '#dfeef4', 'M28 24 Q40 10 66 9 Q92 10 104 24 L96 22 L90 27 L80 19 L70 24 L60 18 L50 25 L42 20 L36 27Z', { bevel: 3 });
      // a saddle cloth, from when it was in the procession
      shape(p, '#4f5fb0', 'M12 56 Q18 40 28 38 L36 74 L30 78 L26 74 L20 80 L14 74Z M120 56 Q114 40 104 38 L96 74 L102 78 L106 74 L112 80 L118 74Z', { bevel: 3, tex: T.cloth }); strokes(p, '#e6bc5a', 2, [[[15, 72], [21, 76], [26, 71], [33, 74]], [[117, 72], [111, 76], [106, 71], [99, 74]]], { bevel: 1.2, sheen: .5 });
    });
    // front feet
    for (const [x, d, up] of [[42, 0, A ? 0 : 0], [90, .1, 0]]) { p.limb(x, 80, x, 106, 13, 12, fur, { bevel: 9, tex: T.fur, dark: d }); shape(p, skin, `M${x - 13} 112 V106 Q${x} 101 ${x + 13} 106 V112Z`, { bevel: 3, dark: d }); ovals(p, tusk, [[x - 8, 110, 3, 3], [x, 110.5, 3.4, 3], [x + 8, 110, 3, 3]], { bevel: 1.6 }); }
    p.with({ x: cx, y: (A ? 42 : 50) + y * 1.3, rot: A ? .07 : o.alt ? .025 : -.02, sx: A ? 1.1 : 1, sy: A ? 1.1 : 1 }, () => {
      // ears
      p.mirror(0, (q, s) => { shape(p, fur, `M24 -18 C40 -26 ${A ? 56 : 48} -14 ${A ? 54 : 46} 4 C44 18 30 14 24 6Z`, { bevel: 7, tex: T.fur, dark: s < 0 ? .05 : .18 }); shape(p, skin, 'M28 -12 C38 -18 46 -10 43 2 C40 10 32 8 28 2Z', { bevel: 4, dark: .1 }); });
      // brow dome
      shape(p, fur, 'M-28 0 C-32 -22 -18 -40 0 -40 C18 -40 32 -22 28 0 C26 14 16 20 0 20 C-16 20 -26 14 -28 0Z', { bevel: 16, tex: T.fur }); spikes(p, dfur, [[-14, -32, -22, -40, 9], [-7, -36, -11, -49, 9], [0, -37, 1, -52, 10], [8, -36, 13, -48, 9], [15, -31, 24, -38, 9], [-10, -30, -13, -14, 9], [-2, -32, -3, -12, 9], [6, -31, 9, -15, 9]], { bevel: 2.4, tex: T.fur });
      if (A) { shape(p, '#4d1020', 'M-12 22 Q0 16 12 22 L10 42 Q0 50 -10 42Z', { bevel: 1 }); shape(p, '#d9707a', 'M-6 34 Q0 28 6 34 L5 42 Q0 45 -5 42Z', { bevel: 2 }); }
      // tusks: sweeping, one capped in gold, one with a scarf on
      p.tube(A ? [[-14, 14], [-30, 22], [-44, 12], [-46, -8]] : [[-14, 16], [-26, 34], [-42, 36], [-50, 20]], 6.4, 2, tusk, { bevel: 4, sheen: .3, tex: T.rings }); p.tube(A ? [[14, 14], [30, 22], [44, 12], [46, -8]] : [[14, 16], [26, 34], [42, 36], [50, 20]], 6.4, 2, tusk, { bevel: 4, sheen: .3, tex: T.rings, dark: .08 });
      ovals(p, '#e6bc5a', [A ? [-46, -8, 3.4, 4.4] : [-50, 20, 3.4, 4.4]], { bevel: 2, sheen: .8 }); shape(p, '#c4304e', A ? 'M28 12 L36 24 L30 28 L24 18Z M32 24 L38 40 L30 34Z' : 'M24 22 L34 30 L28 38 L19 29Z M26 34 L30 52 L23 46 L20 34Z', { bevel: 2, tex: T.cloth });
      // trunk
      p.tube(A ? [[0, 2], [2, 18], [-6, 4], [-14, -20], [-4, -34]] : [[0, 2], [0, 22], [-3, 40], [6, 52 + o.b], [15, 46]], 9.4, 4.4, fur, { bevel: 6, tex: (a, b) => (b % 4 === 0 ? -1.2 : T.fur(a, b) * .5), light: .08 }); ovals(p, skin, [A ? [-3, -36, 4.4, 4] : [16, 45, 4.4, 4]], { bevel: 2 }); ovals(p, INK, [A ? [-3, -37, 1.6, 1.4] : [17, 44, 1.6, 1.4]], { bevel: 0 });
      // small, wet, unforgiving eyes
      for (const s of [-1, 1]) { ovals(p, INK, [[s * 17, -6, 5.4, 4.6]], { bevel: 0 }); eye(p, s * 17, -6, 2.4, A ? '#ff5a3a' : '#a8f4ff', o.alt, 9); shape(p, dfur, s < 0 ? 'M-25 -13 L-9 -8 L-10 -4 L-24 -9Z' : 'M25 -13 L9 -8 L10 -4 L24 -9Z', { bevel: 2 }); }
    });
    if (A) { p.glow(66, 98, .01, '#dff4ff', 26); }
  }

  /* Penguins. Somebody thought it would be amusing. That somebody was served in 1412. */
  function underbutler(p, o) {
    const A = o.att, black = '#3c4470', white = '#f0ece2', orange = '#f0913a', y = o.b, cx = 48;
    // feet
    for (const [x, d, r] of A ? [[36, 0, -.3], [62, .1, .4]] : [[38, 0, 0], [58, .1, 0]]) p.with({ x, y: 95, rot: r }, () => shape(p, orange, 'M-6 -5 H6 L12 5 L6 3 L3 6 L0 3 L-3 6 L-6 3 L-12 5Z', { bevel: 2, dark: d }));
    p.with({ y: y - (A ? 3 : 0), rot: A ? -.1 : o.alt ? .04 : -.03, ox: 48, oy: 94 }, () => {
      // coat tails
      shape(p, '#2a2f54', 'M28 74 L18 98 L30 92 L38 84Z M68 74 L78 98 L66 92 L58 84Z', { bevel: 3, tex: T.cloth });
      // far flipper with the tray
      if (A) { p.tube([[66, 48], [80, 40], [84, 24]], 7, 4, black, { bevel: 4, sheen: .4, dark: .1 }); }
      shape(p, black, 'M48 28 C68 28 78 48 76 68 C74 86 64 93 48 93 C32 93 22 86 20 68 C18 48 28 28 48 28Z', { bevel: 15, sheen: .45, tex: T.skin });
      shape(p, white, 'M48 36 C60 36 67 50 66 66 C65 82 58 91 48 91 C38 91 31 82 30 66 C29 50 36 36 48 36Z', { bevel: 10 });
      // livery: stripes, silver buttons, a stain
      part(p, '#c4304e', c => { for (let i = 0; i < 6; i++) c.rect(32 + i * 6, 52, 2, 34); }, Object.assign({ alpha: .8 }, DETAIL)); shape(p, black, 'M24 50 L48 60 L72 50 L70 76 L58 86 L50 66 H46 L38 86 L26 76Z', { bevel: 3, sheen: .3, tex: T.cloth }); shape(p, '#e6bc5a', 'M36 55 L46 62 L44 66 L34 58Z M60 55 L50 62 L52 66 L62 58Z', { bevel: 1.4, sheen: .6 }); dots(p, '#e4ebf2', [[36, 66, 3], [36, 73, 3], [58, 66, 3], [58, 73, 3]]); ovals(p, '#9a1f34', [[48, 80, 4, 3], [51, 85, 2, 2]], DETAIL);
      shape(p, white, 'M36 46 Q48 54 60 46 L62 51 Q48 60 34 51Z', { bevel: 2 }); shape(p, '#c4304e', 'M48 53 L39 48 V59Z M48 53 L57 48 V59Z', { bevel: 1.8 });
      // near flipper: carving knife
      if (A) { p.tube([[30, 50], [15, 44], [10, 28]], 7, 4.4, black, { bevel: 4, sheen: .4 }); p.with({ x: 10, y: 27, rot: -.35 }, () => { shape(p, '#dbe6f0', 'M-3 -4 L-4 -34 Q4 -28 5 -4Z', { bevel: 2, sheen: 1 }); shape(p, '#8a5a34', 'M-3 -4 H5 V8 H-3Z', { bevel: 2 }); dots(p, '#9a1f34', [[-2, -26, 3, 5], [1, -18, 3, 4]]); }); }
      else { p.tube([[29, 50], [18, 62], [20, 78]], 7, 4.4, black, { bevel: 4, sheen: .4 }); p.with({ x: 18, y: 80, rot: 2.9 }, () => { shape(p, '#dbe6f0', 'M-3 -4 L-4 -30 Q4 -24 5 -4Z', { bevel: 2, sheen: 1 }); shape(p, '#8a5a34', 'M-3 -4 H5 V6 H-3Z', { bevel: 2 }); }); p.tube([[67, 50], [80, 52], [84, 44]], 7, 4.4, black, { bevel: 4, sheen: .4, dark: .1 }); }
      // tray, cloche, and what is under it
      p.with(A ? { x: 86, y: 18, rot: .3 } : { x: 84, y: 38, rot: 0 }, () => { p.ellipse(0, 2, 15, 3.4, '#aebccc', { bevel: 1.8, sheen: .9 }); if (A) { p.with({ x: 0, y: -8, sx: .5, sy: .5 }, () => skull(p, { color: '#d9d2c0', open: 5 })); eye(p, -3, -8, 1, '#a8f4ff', false, 4); eye(p, 3, -8, 1, '#a8f4ff', false, 4); } else { shape(p, '#c8d4e2', 'M-12 1 C-12 -14 12 -14 12 1Z', { bevel: 5, sheen: 1 }); ovals(p, '#e6bc5a', [[0, -11, 2.4, 2.2]], { bevel: 1.4, sheen: .8 }); } });
      // head
      p.with({ x: cx, y: 26, rot: A ? .06 : -.06 }, () => {
        shape(p, black, 'M-17 6 C-19 -10 -10 -19 0 -19 C10 -19 19 -10 17 6 C15 15 8 18 0 18 C-8 18 -15 15 -17 6Z', { bevel: 10, sheen: .5, tex: T.skin }); shape(p, white, 'M-2 0 C-8 -10 -16 -4 -13 5 C-11 13 -4 15 0 15 C4 15 11 13 13 5 C16 -4 8 -10 2 0Z', { bevel: 4 }); shape(p, orange, 'M-15 4 C-14 10 -10 14 -6 15 L-9 9Z M15 4 C14 10 10 14 6 15 L9 9Z', { bevel: 2 });
        if (A) { shape(p, '#5a1024', 'M-6 3 H6 L4 19 Q0 23 -4 19Z', { bevel: 1 }); shape(p, orange, 'M-6 13 L0 26 L6 13 L3 18 H-3Z', { bevel: 1.6 }); teeth(p, -5, 4, 5, 4, 4, 4, '#ffffff', FLAT); teeth(p, -4, 19, 4, 19, 3, -4, '#ffffff', FLAT); shape(p, orange, 'M-8 2 C-5 -5 5 -5 8 2 L4 6 H-4Z', { bevel: 3, sheen: .5 }); } else { shape(p, orange, 'M-6 2 C-4 -4 4 -4 6 2 L1 15 L-1 15Z', { bevel: 3, sheen: .5 }); creases(p, '#9a4a1e', 1, [[[-5, 4], [0, 6], [5, 4]]]); }
        ovals(p, INK, [[-7.6, -1, 4, 4], [7.6, -1, 4, 4]], { bevel: 0 }); eye(p, -7.6, -1, 2, '#a8f4ff', o.alt, 7); eye(p, 7.6, -1, 2, '#a8f4ff', o.alt, 7); shape(p, black, 'M-14 -7 L-3 -3 L-3 -6 L-12 -10Z M14 -7 L3 -3 L3 -6 L12 -10Z', { bevel: 1 });
        // powdered wig, and the ribbon that says he means it
        shape(p, '#dfe6f0', 'M-16 -8 C-18 -20 -8 -25 0 -24 C8 -25 18 -20 16 -8 Q8 -16 0 -15 Q-8 -16 -16 -8Z', { bevel: 4, tex: T.fur }); p.mirror(0, () => { ovals(p, '#dfe6f0', [[17, -5, 5, 3.6], [18, 1, 4.6, 3.4]], { bevel: 2.4 }); ovals(p, '#8f9cb8', [[17, -5, 1.6, 1.2], [18, 1, 1.4, 1]], { bevel: 0 }); });
      });
    });
  }

  /* Came down during the soup. Found it could stand. */
  function chandelier(p, o) {
    const A = o.att, gold = '#dba440', dg = '#8a5a2a', ice = '#a48af0', wax = '#f4ead0', y = o.b, cx = 60, CF = ['#6a3ad8', '#b07aff', '#e4c8ff', '#ffffff'];
    // legs: the back arms first
    const leg = (l, d) => { p.tube(l, 5, 3, gold, { bevel: 3.4, sheen: .7, dark: d }); const e = l[l.length - 1]; spikes(p, gold, [[e[0], e[1] - 2, e[0], e[1] + 6, 6]], { bevel: 2, sheen: .6, dark: d }); ovals(p, gold, [[l[1][0], l[1][1], 4.6, 4.2]], { bevel: 2.4, sheen: .8, dark: d }); };
    p.mirror(cx, (q, s) => { const d = s < 0 ? .25 : .35; leg([[74, 62], [92, 44], [102, 62], [98, 90]], d); });
    p.with({ y }, () => {
      // chain it broke
      p.tube([[60, 30], [62, 14], [74, 6], [86, 12 + y], [90, 22 + y * 2]], 2.4, 2, '#9a9ab8', { bevel: 1.6, sheen: .7, tex: T.rings });
      // baluster body
      shape(p, dg, 'M46 76 Q60 96 74 76 Q72 90 60 100 Q48 90 46 76Z', { bevel: 5, sheen: .6 });
      shape(p, gold, 'M54 24 H66 L64 32 C72 36 76 42 70 50 C82 54 90 62 86 74 C80 86 40 86 34 74 C30 62 38 54 50 50 C44 42 48 36 56 32Z', { bevel: 11, sheen: .8 }); creases(p, dg, 1.6, [[[48, 52], [60, 56], [72, 52]], [[36, 76], [60, 86], [84, 76]], [[53, 34], [60, 36], [67, 34]]]);
      // face: a rosette with opinions
      if (A) { shape(p, '#2a1030', 'M42 66 Q60 56 78 66 C78 80 70 86 60 86 C50 86 42 80 42 66Z', { bevel: 0 }); halo(p, 60, 76, 22, '#b07aff', .7); crystals(p, [[46, 65, 1.5, 11, 2.4], [53, 62, 1.55, 13, 2.6], [60, 61, 1.57, 12, 2.6], [67, 62, 1.6, 13, 2.6], [74, 65, 1.65, 11, 2.4], [52, 85, -1.5, 9, 2.4], [60, 86, -1.57, 10, 2.4], [68, 85, -1.65, 9, 2.4]], ice, { sheen: .4 }); }
      else { shape(p, '#2a1030', 'M46 72 Q60 80 74 72 Q70 80 60 80 Q50 80 46 72Z', { bevel: 0 }); crystals(p, [[52, 74, 1.57, 5, 1.6], [58, 76, 1.57, 5, 1.6], [64, 76, 1.57, 5, 1.6], [69, 74, 1.57, 5, 1.6]], ice); }
      const ey = A ? 57 : 64; for (const s of [-1, 1]) { ovals(p, '#2a1030', [[60 + s * 11, ey, 6, 4.6]], { bevel: 0 }); eye(p, 60 + s * 11, ey, 2.4, '#e4c8ff', o.alt, 9); } shape(p, gold, `M42 ${ey - 8} L57 ${ey - 3} L56 ${ey + 1} L42 ${ey - 4}Z M78 ${ey - 8} L63 ${ey - 3} L64 ${ey + 1} L78 ${ey - 4}Z`, { bevel: 1.6, sheen: .6 });
      // swags of drops
      const drops = []; for (const [x0, x1, yy, sag] of [[24, 48, 60, 14], [72, 96, 60, 14]]) for (let i = 0; i <= 5; i++) { const t = i / 5; drops.push([x0 + (x1 - x0) * t, yy + Math.sin(t * 3.14) * sag, 1.57, i === 2 || i === 3 ? 13 : 9, 2.6]); } crystals(p, drops, ice, { sheen: .5 }); crystals(p, [[60, 96, 1.57, 14, 3.6]], ice, { sheen: .5 });
    });
    // front arms, each still holding its candle up
    const arm = (l, c, d) => { p.tube(l, 5, 3.4, gold, { bevel: 3.4, sheen: .8, dark: d }); const e = l[l.length - 1]; if (c) { shape(p, gold, `M${e[0] - 7} ${e[1] - 1} Q${e[0]} ${e[1] + 6} ${e[0] + 7} ${e[1] - 1}Z`, { bevel: 2, sheen: .8 }); shape(p, wax, `M${e[0] - 3} ${e[1] - 1} V${e[1] - 13} H${e[0] + 3} V${e[1] - 1}Z`, { bevel: 2 }); dots(p, '#fffbe8', [[e[0] - 2, e[1] - 11, 1, 6]]); flame(p, e[0], e[1] - 13, 8, A ? 17 : 12, o.t + e[0], CF); } else { spikes(p, gold, [[e[0], e[1] - 2, e[0], e[1] + 6, 6]], { bevel: 2, sheen: .6, dark: d }); ovals(p, gold, [[l[1][0], l[1][1], 5, 4.6]], { bevel: 2.4, sheen: .8 }); } };
    arm([[42, 72 + y], [24, 56 + y], [16, 76], [22, 104]], 0, 0); arm([[78, 72 + y], [96, 56 + y], [104, 76], [98, 104]], 0, .1);
    if (A) { arm([[38, 60], [22, 56], [12, 42], [14, 28]], 1, 0); arm([[82, 60], [98, 56], [108, 42], [106, 28]], 1, .1); arm([[52, 40], [38, 40], [34, 28], [36, 18]], 1, 0); arm([[68, 40], [82, 40], [86, 28], [84, 18]], 1, .1); }
    else { arm([[38, 62 + y], [22, 66 + y], [10, 58 + y], [10, 46 + y]], 1, 0); arm([[82, 62 + y], [98, 66 + y], [110, 58 + y], [110, 46 + y]], 1, .1); arm([[52, 42 + y], [38, 46 + y], [30, 40 + y], [31, 30 + y]], 1, 0); arm([[68, 42 + y], [82, 46 + y], [90, 40 + y], [89, 30 + y]], 1, .1); }
  }

  /* Boss. The season opened when you came in. It does not close. */
  function huntsman(p, o) {
    const A = o.att, coat = '#b52c3c', dcoat = '#6e1a34', fur = '#7a5a48', bone = '#e8dcc0', antler = '#b58a5a', gold = '#e0b24a', y = o.b, cx = 94;
    // hooves in gaiters
    for (const [x, d, k] of [[74, 0, -1], [114, .15, 1]]) { joint(p, [x, 132], [x + k * 7, 148], [x + k * 2, 166], 12, 8, 6, fur, { bevel: 7, tex: T.fur, dark: d }); shape(p, '#3a2c44', `M${x + k * 2 - 10} 180 L${x + k * 2 - 7} 166 H${x + k * 2 + 7} L${x + k * 2 + 10} 180 L${x + k * 2} 176Z`, { bevel: 3, sheen: .5, dark: d }); strokes(p, gold, 2, [[[x + k * 2 - 7, 164], [x + k * 2 + 7, 164]]], { bevel: 1.2, sheen: .6 }); }
    // far arm
    if (A) joint(p, [128, 78], [156, 84], [148, 62], 13, 11, 8, coat, { bevel: 7, tex: T.cloth, dark: .1 });
    p.with({ y }, () => {
      // hunting coat
      shape(p, dcoat, 'M58 98 H130 L142 150 L126 144 L114 154 L94 146 L76 154 L62 144 L46 150Z', { bevel: 8, tex: T.cloth, dark: .1 });
      shape(p, coat, 'M52 72 Q94 54 136 72 L138 102 L150 144 L134 138 L124 150 L112 106 H78 L64 150 L54 138 L38 146 L50 102Z', { bevel: 13, tex: T.cloth }); creases(p, dcoat, 1.8, [[[58, 106], [52, 138]], [[130, 106], [138, 136]], [[70, 112], [64, 142]], [[118, 112], [126, 142]]]);
      // open at the front on ribs, and a pheasant he had started
      shape(p, '#241430', 'M76 66 H112 L108 112 Q94 120 80 112Z', { bevel: 3 }); p.with({ x: 94, y: 70 }, () => ribs(p, 17, 5, 7.6, bone, { width: 3.4 })); p.glow(94, 88, 3, '#ff8a4a', o.alt ? 14 : 20); strokes(p, gold, 2.6, [[[77, 66], [80, 112]], [[111, 66], [108, 112]]], { bevel: 1.4, sheen: .6 }); dots(p, gold, [[70, 82, 3], [70, 92, 3], [70, 102, 3], [116, 82, 3], [116, 92, 3], [116, 102, 3]]);
      // belt of the last few parties
      shape(p, '#5a3a2c', 'M52 110 Q94 124 136 110 V118 Q94 132 52 118Z', { bevel: 2.4 }); shape(p, gold, 'M86 116 H102 V129 H86Z M90 120 V125 H98 V120Z', { bevel: 1.8, sheen: .7 });
      p.with({ x: 64, y: 130, sx: .5, sy: .5, rot: .1 }, () => skull(p, { color: bone })); p.with({ x: 124, y: 131, sx: .5, sy: .5, rot: -.15 }, () => skull(p, { color: '#d8c8a8' })); leaves(p, '#4f8f6a', [[112, 122, 1.4, 22, 4], [108, 122, 1.65, 24, 4]], { bevel: 2 }); ovals(p, '#c4304e', [[110, 124, 4, 5]], { bevel: 2 });
      // wolf pelt round the shoulders, still disapproving
      const f = []; for (let i = 0; i < 17; i++) { const t = i / 16 * 2 - 1; f.push([cx + t * 40, 64 + t * t * 8, cx + t * 53, 80 + t * t * 6 + (i % 2) * 5, 11]); } spikes(p, '#8fa3b8', f, { bevel: 2.6, tex: T.fur }); shape(p, '#8fa3b8', 'M50 74 Q54 56 76 54 H112 Q134 56 138 74 Q94 58 50 74Z', { bevel: 7, tex: T.fur });
      p.with({ x: 130, y: 72, rot: .35, sx: .9, sy: .9 }, () => { shape(p, '#8fa3b8', 'M-10 -6 L-9 -15 L-3 -9 H3 L9 -15 L10 -6 L6 6 L2 13 H-2 L-6 6Z', { bevel: 4, tex: T.fur }); shape(p, '#dfe8f0', 'M-4 2 H4 L2 13 H-2Z', { bevel: 2 }); dots(p, INK, [[-6, -2, 3, 1], [3, -2, 3, 1], [-2, 10, 4, 2]]); });
      // horn on a cord
      strokes(p, '#e8dcc0', 2, [[[60, 60], [78, 88], [120, 104]]], { bevel: 1.2 });
    });
    // head: a stag's skull, crowned with everything he could not fit on the wall
    p.with({ x: cx, y: (A ? 48 : 52) + y * 1.4, rot: A ? .05 : o.alt ? .03 : -.03 }, () => {
      const j = A ? 9 : 0;
      p.mirror(0, (q, s) => { const r = o.alt ? 1 : 0; p.tube([[10, -20], [26, -30], [44, -30], [58, -44 + r], [60, -60 + r]], 5.4, 2, antler, { bevel: 3.6, tex: T.bark, dark: s < 0 ? 0 : .1 }); for (const [a, b, c, d, e, f2] of [[24, -29, 24, -42, 30, -53], [40, -30, 40, -42, 45, -55], [54, -39, 66, -40, 74, -49], [34, -31, 44, -22, 54, -22]]) p.tube([[a, b], [c, d], [e, f2]], 3.8, 1, antler, { bevel: 2.6, tex: T.bark, dark: s < 0 ? 0 : .1 }); });
      // trophies hung from the tines
      strokes(p, '#c4304e', 1.2, [[[-45, -52], [-45, -40]], [[72, -46], [72, -34]], [[-72, -47], [-72, -36]], [[45, -52], [46, -38]]], { bevel: 0, edge: false }); ovals(p, gold, [[-45, -36, 4, 4.4], [72, -30, 4, 4.4]], { bevel: 2, sheen: .8 }); ovals(p, '#8fd3ea', [[-72, -32, 3.6, 4.6], [46, -34, 3.6, 4.6]], { bevel: 2, sheen: .9 });
      shape(p, '#2a1020', `M-8 18 H8 L6 ${34 + j} H-6Z`, { bevel: 0 }); if (A) p.glow(0, 32, 3, '#ff8a4a', 18);
      shape(p, bone, `M-9 ${16 + j * .4} L-8 ${32 + j} Q0 ${41 + j} 8 ${32 + j} L9 ${16 + j * .4} L5 ${30 + j} Q0 ${34 + j} -5 ${30 + j}Z`, { bevel: 2.6, dark: .15 }); teeth(p, -5, 33 + j, 5, 33 + j, 4, -4, '#fff6dc', { bevel: 1 });
      p.mirror(0, () => shape(p, fur, 'M14 -12 C24 -18 34 -12 38 -6 C30 -2 22 -2 15 -4Z', { bevel: 3, tex: T.fur }));
      shape(p, bone, 'M-17 -10 C-18 -22 -8 -26 0 -26 C8 -26 18 -22 17 -10 C16 -1 11 4 10 12 L8 28 Q6 34 0 34 Q-6 34 -8 28 L-10 12 C-11 4 -16 -1 -17 -10Z', { bevel: 9, tex: T.bone }); creases(p, '#a08a6c', 1.2, [[[0, -24], [1, -10], [-1, 6]], [[-6, 8], [-4, 22]], [[6, 8], [4, 22]]]); shape(p, INK, 'M-5.6 22 Q-2 18 -1.4 28 Q-5 30 -5.6 22Z M5.6 22 Q2 18 1.4 28 Q5 30 5.6 22Z', { bevel: 0 }); teeth(p, -5, 32.6, 5, 32.6, 4, 4.4, '#fff6dc', { bevel: 1 });
      ovals(p, INK, [[-10, -7, 5.6, 5], [10, -7, 5.6, 5]], { bevel: 0 }); eye(p, -10, -6.4, 2.6, '#ff9a4a', o.alt, 11); eye(p, 10, -6.4, 2.6, '#ff9a4a', o.alt, 11);
      // riding hat, much too small
      p.with({ y: -25, rot: -.1 }, () => { shape(p, '#3b3560', 'M-11 0 C-12 -13 12 -13 11 0Z', { bevel: 5, sheen: .5 }); shape(p, '#4a4478', 'M-16 1 Q0 -5 16 1 Q0 6 -16 1Z', { bevel: 1.8, sheen: .5 }); leaves(p, '#4f8f6a', [[8, -4, -.9, 20, 3.4], [7, -4, -1.25, 23, 3.4]], { bevel: 1.8 }); });
    });
    // crossbow
    const bow = (x, yy, r, k) => p.with({ x, y: yy, rot: r, sx: k, sy: k }, () => { shape(p, '#8a5a34', 'M-4 30 V-26 H4 V30 L8 44 H-3Z', { bevel: 3, tex: T.wood }); p.tube([[-34, 0], [-22, -14], [0, -20], [22, -14], [34, 0]], 3.4, 3.4, antler, { bevel: 2.4, tex: T.bark }); strokes(p, bone, 1.4, [[[-34, 0], [0, A ? 8 : -2], [34, 0]]], { bevel: 0.8 }); strokes(p, '#dfe8f0', 2.4, [[[0, 6], [0, -34]]], { bevel: 1.4 }); crystals(p, [[0, -30, -1.57, 16, 4]], '#8fd3ea', { sheen: .5 }); shape(p, gold, 'M-6 -4 H6 V2 H-6Z', { bevel: 1.6, sheen: .7 }); });
    if (A) {
      // levelled at you: seen from the front
      joint(p, [56, 80], [34, 90], [48, 104], 14, 11, 8, coat, { bevel: 7, tex: T.cloth }); p.tube([[18, 116], [34, 100], [54, 96], [76, 104], [92, 122]], 4.4, 4.4, antler, { bevel: 3, tex: T.bark }); strokes(p, bone, 1.6, [[[18, 116], [54, 112], [92, 122]]], { bevel: 1 }); shape(p, '#8a5a34', 'M44 96 H64 V122 H44Z', { bevel: 4, tex: T.wood }); shape(p, gold, 'M42 100 H66 V105 H42Z', { bevel: 1.8, sheen: .7 }); p.ellipse(54, 110, 8, 8, '#160c18', { bevel: 0 }); crystals(p, [[54, 110, -.8, 12, 5], [54, 110, .8, 12, 5], [54, 110, 2.36, 12, 5], [54, 110, -2.36, 12, 5]], '#8fd3ea', { sheen: .6 }); p.glow(54, 110, 3, '#c8f6ff', 22); hand(p, 50, 118, -.7, 1.4, '#4a3444', { splay: .3, len: .6 });
      // horn to the teeth
      p.with({ x: 149, y: 66, rot: -.35 }, () => shape(p, gold, 'M-10 -3 H10 V4 H-10Z', { bevel: 1.8, sheen: .6 })); p.tube([[170, 41], [160, 51], [144, 52], [124, 62], [107, 79]], 9, 2.6, '#c9a46a', { bevel: 5, sheen: .5, tex: T.rings }); p.ellipse(173, 38, 5, 11.5, gold, { bevel: 2.4, sheen: .8, rot: -.75 }); p.ellipse(174, 37, 3, 8, '#2a1020', { bevel: 0, rot: -.75 }); K.grip(p, 145, 53, 1.3, 1.45, '#4a3444');
    } else {
      joint(p, [130, 80 + y], [152, 96 + y], [146, 114 + y], 13, 11, 8, coat, { bevel: 7, tex: T.cloth, dark: .1 }); p.tube([[146, 142 + y], [160, 136 + y], [164, 122 + y], [154, 112 + y]], 8, 2.4, '#c9a46a', { bevel: 5, sheen: .5, tex: T.rings }); ovals(p, gold, [[143, 143 + y, 5, 8]], { bevel: 2.4, sheen: .8 }); shape(p, gold, `M138 ${108 + y} L156 ${110 + y} L155 ${116 + y} L137 ${114 + y}Z`, { bevel: 1.8, sheen: .6 }); hand(p, 147, 116 + y, -.1, 1.3, '#4a3444', { splay: .4, len: .7 });
      bow(28, 104 + y, -.1, 1); joint(p, [58, 80 + y], [36, 94 + y], [32, 112 + y], 14, 11, 8, coat, { bevel: 7, tex: T.cloth }); shape(p, gold, `M22 ${106 + y} H42 V${112 + y} H22Z`, { bevel: 1.8, sheen: .6 }); hand(p, 31, 113 + y, 0, 1.4, '#4a3444', { splay: .3, len: .65 });
    }
  }

  def('lastwaltz', 149, 138, 1.236, '#a0b8f0', lastwaltz, 21, 8);
  def('mammoth', 136, 130, 1.18, '#9ab0e8', mammoth, 17, 2);
  def('underbutler', 120, 111, 0.8796, '#9ab8f0', underbutler, 10, 16);
  def('chandelier', 128, 126, 1.1, '#a8b8f8', chandelier, 15, 4);
  def('huntsman', 202, 201, 1.364, '#90a8e8', huntsman, 20, 15);

  /* ================= biome 5: Gilded Reliquary ================= */

  /* Number six hundred and sixty-six. All stand. */
  function hymnal(p, o) {
    const A = o.att, cover = '#2f5cb0', dc = '#1b3570', gold = '#e6b440', page = '#f4ead0', y = o.b * 3, cx = 60, cy = A ? 46 : 48 + y, f = o.alt ? 8 : 0;
    // ribbon markers trailing like a tail
    p.tube([[56, cy + 24], [50, cy + 36], [56, cy + 46], [48 + f * .5, cy + 56]], 3, 1.6, '#c8344e', { bevel: 2, tex: T.cloth }); p.tube([[62, cy + 24], [66, cy + 36], [62, cy + 48], [70 - f * .5, cy + 60]], 3, 1.4, '#e6b440', { bevel: 2, tex: T.cloth });
    // covers: they flap
    p.mirror(cx, (q, s) => {
      const k = A ? -10 : f; shape(p, cover, `M60 ${cy - 22} L98 ${cy - 34 + k} L114 ${cy - 30 + k} L112 ${cy + 16 + k} L96 ${cy + 20 + k} L60 ${cy + 28}Z`, { bevel: 4, sheen: .3, tex: T.skin, dark: s < 0 ? 0 : .12 });
      strokes(p, gold, 2.4, [[[100, cy - 31 + k], [111, cy - 28 + k], [109, cy + 13 + k], [97, cy + 17 + k]]], { bevel: 1.4, sheen: .7 }); shape(p, gold, `M102 ${cy - 35 + k} L117 ${cy - 32 + k} L116 ${cy - 21 + k}Z M101 ${cy + 21 + k} L115 ${cy + 18 + k} L114 ${cy + 8 + k}Z`, { bevel: 2, sheen: .8 });
      // clasp turned to a claw
      p.tube([[112, cy - 6 + k], [120, cy - 4 + k], [120, cy + 5 + k]], 2.6, 1, gold, { bevel: 1.8, sheen: .8 });
      // pages, several hands thick
      for (let i = 3; i >= 0; i--) { const w = 34 + i * 4, h = k * (.5 + i * .13); shape(p, page, `M60 ${cy - 20} C${70} ${cy - 34} ${60 + w * .7} ${cy - 32 + h} ${60 + w} ${cy - 24 + h - i} L${60 + w} ${cy + 14 + h + i} C${60 + w * .7} ${cy + 8 + h} 70 ${cy + 10} 60 ${cy + 24}Z`, { bevel: i ? 1 : 4, tex: T.cloth, dark: i * .14 + (s < 0 ? 0 : .08) }); }
    });
    // staves and notes, though several are teeth
    const st = []; for (const s of [-1, 1]) for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { const yy = cy + (A ? -21 : -20) + r * 27 + i * 3; if (r === 1 && A) continue; st.push([[60 + s * 9, yy - 3], [60 + s * 20, yy - 4 + (A ? -3 : f * .2)], [60 + s * 31, yy - 1 + (A ? -6 : f * .5)]]); } creases(p, '#a08468', 1, st);
    if (!A) { ovals(p, INK, [[42, cy + 6, 2.2, 1.6], [34, cy + 4 + f * .4, 2.2, 1.6], [79, cy + 7, 2.2, 1.6], [88, cy + 3 + f * .4, 2.2, 1.6]], DETAIL); strokes(p, INK, 1, [[[44, cy + 6], [44, cy - 1]], [[36, cy + 4 + f * .4], [36, cy - 3 + f * .4]], [[81, cy + 7], [81, cy]], [[90, cy + 3 + f * .4], [90, cy - 4 + f * .4]]], DETAIL); }
    // illuminated initials for eyes
    for (const s of [-1, 1]) { const ex = 60 + s * 19, ey = cy - 10 + (A ? -4 : f * .2); shape(p, s < 0 ? '#c8344e' : '#2f8a5a', `M${ex - 8} ${ey - 7} H${ex + 8} V${ey + 7} H${ex - 8}Z`, { bevel: 1.4 }); strokes(p, gold, 1.4, [[[ex - 8, ey - 7], [ex + 8, ey - 7], [ex + 8, ey + 7], [ex - 8, ey + 7], [ex - 8, ey - 7]]], { bevel: 0.8, sheen: .6 }); ovals(p, INK, [[ex, ey, 5.4, 4.6]], { bevel: 0 }); eye(p, ex, ey, 2.6, '#ffe48a', o.alt, 10); if (A) spikes(p, gold, [[ex - 9 * s, ey - 4, ex + 8 * s, ey - 12, 4]], { bevel: 1.4, sheen: .6 }); }
    // gutter: a mouth down the middle, or right across
    if (A) { shape(p, '#5c1026', `M26 ${cy + 4} Q60 ${cy - 10} 94 ${cy + 4} C92 ${cy + 22} 76 ${cy + 34} 60 ${cy + 36} C44 ${cy + 34} 28 ${cy + 22} 26 ${cy + 4}Z`, { bevel: 4 }); shape(p, '#22060f', `M38 ${cy + 8} Q60 ${cy} 82 ${cy + 8} C80 ${cy + 20} 72 ${cy + 27} 60 ${cy + 28} C48 ${cy + 27} 40 ${cy + 20} 38 ${cy + 8}Z`, { bevel: 0 }); const t = []; for (let i = 0; i < 11; i++) { const u = i / 10, x = 28 + u * 64, b = cy + 4 - Math.sin(u * 3.14) * 7; t.push([x, b, x, b + 13 - Math.abs(u - .5) * 8, 6]); } for (let i = 0; i < 8; i++) { const u = (i + .5) / 8, x = 34 + u * 52, b = cy + 18 + Math.sin(u * 3.14) * 17; t.push([x, b, x, b - 10, 5.6]); } spikes(p, page, t, { bevel: 1.2 }); shape(p, '#e0566e', `M54 ${cy + 16} Q60 ${cy + 12} 66 ${cy + 16} L70 ${cy + 40} Q66 ${cy + 50} 60 ${cy + 42} Q54 ${cy + 40} 52 ${cy + 30}Z`, { bevel: 3, sheen: .5 }); }
    else { creases(p, '#8a6a50', 2, [[[60, cy - 20], [60, cy + 24]]]); teeth(p, 48, cy + 13, 59, cy + 18, 3, 6, '#fffaf0', { bevel: 1 }); teeth(p, 61, cy + 18, 72, cy + 13, 3, 6, '#fffaf0', { bevel: 1 }); }
    // a skull boss on the spine
    p.with({ x: 60, y: cy - (A ? 27 : 23), sx: .44, sy: .44 }, () => skull(p, { color: gold }));
    if (A) for (const [x, yy, r] of [[14, 92, .4], [104, 98, -.5], [28, 108, 1], [90, 82, .2]]) p.with({ x, y: yy, rot: r }, () => { shape(p, page, 'M-7 -5 H6 L8 4 L-5 6Z', { bevel: 1 }); creases(p, '#a08468', 1, [[[-4, -1], [4, -2]], [[-4, 2], [4, 1]]]); });
    if (A) for (const [x, yy] of [[60, 20], [30, 8], [92, 6]]) p.glow(x, yy - 6, 1.4, '#ffe48a', 8);
  }

  /* Sentenced to stand in the square until sorry. He got sorry some time ago, and then past it. */
  function penitent(p, o) {
    const A = o.att, skin = '#8fa8a8', rag = '#3f6f9a', drag = '#26466a', wood = '#a87844', iron = '#6a7088', y = o.b, cx = 62;
    // legs, ball and chain
    joint(p, [54, 80], [A ? 42 : 50, 94], [A ? 36 : 48, 108], 8, 6, 4.6, skin, { bevel: 5, tex: T.skin }); joint(p, [70, 80], [A ? 82 : 74, 94], [A ? 84 : 76, 108], 8, 6, 4.6, skin, { bevel: 5, tex: T.skin, dark: .15 }); const fx = A ? 33 : 45, gx = A ? 86 : 78; shape(p, skin, `M${fx - 8} 114 Q${fx - 6} 106 ${fx + 4} 106 L${fx + 7} 114Z M${gx - 7} 114 L${gx - 4} 106 Q${gx + 6} 106 ${gx + 8} 114Z`, { bevel: 3 });
    p.tube([[gx, 104], [98, 112], [106, 106]], 2.2, 2.2, '#9a9ab8', { bevel: 1.4, sheen: .6, tex: T.rings }); p.ellipse(112, 104, 10, 10, iron, { bevel: 7, sheen: .7 }); shape(p, iron, `M${gx - 6} 101 H${gx + 5} V106 H${gx - 6}Z`, { bevel: 1.6, sheen: .6 });
    p.with({ y, rot: A ? .1 : 0, ox: 62, oy: 84 }, () => {
      // back, bent; ropes of beads; a hair shirt worn outside out
      shape(p, skin, 'M36 50 Q62 38 88 50 C90 66 82 76 80 84 H44 C42 76 34 66 36 50Z', { bevel: 13, tex: T.skin }); creases(p, '#a83a4a', 1.8, [[[42, 56], [50, 64]], [[46, 53], [55, 62]], [[82, 56], [74, 65]], [[78, 53], [70, 61]], [[58, 66], [66, 72]]]); creases(p, '#5a7280', 1.4, [[[50, 58], [62, 62], [74, 58]], [[62, 50], [62, 74]]]);
      shape(p, rag, 'M40 74 Q62 84 84 74 L90 98 L82 94 L76 104 L68 96 L62 106 L54 96 L46 104 L42 94 L34 98Z', { bevel: 7, tex: T.cloth }); creases(p, drag, 1.6, [[[50, 82], [48, 98]], [[62, 84], [62, 100]], [[74, 82], [78, 97]]]); strokes(p, '#d8b888', 3, [[[40, 75], [62, 83], [84, 75]]], { bevel: 1.6, tex: T.rings }); strokes(p, '#d8b888', 2, [[[56, 82], [54, 94], [57, 104]], [[59, 82], [60, 96]]], { bevel: 1.2, tex: T.rings });
      // bells to announce him
      ovals(p, '#e6b440', [[46, 82, 3, 3.4], [78, 82, 3, 3.4], [70, 85, 3, 3.4]], { bevel: 1.8, sheen: .8 });
    });
    // the pillory, and the parts of him it holds
    p.with({ x: A ? 64 : 62, y: (A ? 36 : 40) + y, rot: A ? -.34 : o.alt ? .05 : -.07 }, () => {
      const hw = 52;
      shape(p, '#6e4a2c', `M${-hw} -9 H${hw} L${hw + 2} 15 H${-hw - 2}Z`, { bevel: 3, tex: T.wood });
      shape(p, wood, `M${-hw - 2} -12 H${hw + 2} V11 H${-hw - 2}Z`, { bevel: 4, tex: (a, b) => T.wood(b, a) }); creases(p, '#5a3820', 1.4, [[[-hw, 0], [-20, 0]], [[20, 0], [hw, 0]], [[-46, -8], [-40, -2]], [[38, 5], [47, 9]]]);
      for (const x of [-49, 45]) shape(p, iron, `M${x} -14 h5 v27 h-5Z`, { bevel: 2, sheen: .7 }); dots(p, '#c8cede', [[-47, -10, 2], [-47, 6, 2], [47, -10, 2], [47, 6, 2]]); shape(p, '#e6b440', 'M-24 -2 h8 v8 h-8Z', { bevel: 1.8, sheen: .8 }); dots(p, INK, [[-21, 1, 2, 3]]);
      // list of offences, nailed up, continued on the back
      p.with({ x: 21, y: 12, rot: .12 }, () => { shape(p, '#f4ead0', 'M-9 -6 H9 L8 17 L3 14 L-1 18 L-5 14 L-9 17Z', { bevel: 1.6, tex: T.cloth }); creases(p, '#8a4a50', 1, [[[-6, -1], [5, -1]], [[-6, 3], [6, 3]], [[-6, 7], [4, 7]], [[-6, 11], [5, 11]]]); dots(p, iron, [[-1, -5, 2]]); });
      // hands through the holes
      for (const s of [-1, 1]) { ovals(p, '#2a1420', [[s * 36, 0, 7, 6.4]], { bevel: 0 }); hand(p, s * 36, 0, A ? s * -.2 + 3.14 : s * .3, 1.15, skin, { splay: A ? 1.4 : .5, claw: '#4a4a5a', flip: s < 0 }); }
      // neck hole and head
      ovals(p, '#2a1420', [[0, 0, 15, 9]], { bevel: 0 });
      p.with({ x: 0, y: -8, rot: A ? .3 : -.02 }, () => {
        const j = A ? 11 : 0; tubes(p, '#c8c0b4', 4, 1.2, [[[-8, 4], [-14, 16], [-10, 30 + j]], [[0, 10 + j], [-3, 24 + j], [1, 36 + j]], [[8, 4], [13, 16], [9, 28 + j]], [[-4, 10 + j], [-8, 22 + j], [-5, 33 + j]], [[4, 10 + j], [7, 22 + j], [5, 32 + j]]], { bevel: 2.6, tex: T.fur });
        shape(p, skin, `M-13 -6 C-14 6 -10 ${12 + j} 0 ${14 + j} C10 ${12 + j} 14 6 13 -6Z`, { bevel: 7, tex: T.skin }); if (A) { shape(p, '#4d0f20', 'M-8 4 Q0 0 8 4 C9 14 6 20 0 21 C-6 20 -9 14 -8 4Z', { bevel: 0 }); dots(p, '#e8dcb0', [[-6, 4, 3, 4], [1, 3, 3, 3], [4, 16, 2, 4]], FLAT); } else creases(p, '#4d2a3a', 1.6, [[[-5, 8], [0, 6], [5, 8]]]);
        shape(p, skin, 'M-13 -4 C-15 -18 -8 -24 0 -24 C8 -24 15 -18 13 -4 Q0 4 -13 -4Z', { bevel: 8, tex: T.skin }); ovals(p, INK, [[-5.6, -5, 4, 3.6], [5.6, -5, 4, 3.6]], { bevel: 0 }); shape(p, '#a8bcb8', 'M-2 -4 H2 L3 3 Q0 5 -3 3Z', { bevel: 2 }); eye(p, -5.6, -5, 1.9, A ? '#ff5a3a' : '#8ad8ff', o.alt, 8); eye(p, 5.6, -5, 1.9, A ? '#ff5a3a' : '#8ad8ff', o.alt, 8);
        // crown of nails and one candle for being good
        shape(p, iron, 'M-14 -13 Q0 -8 14 -13 V-8 Q0 -3 -14 -8Z', { bevel: 1.8, sheen: .6 }); spikes(p, '#a8b0c4', [[-11, -12, -17, -22, 3], [-6, -11, -9, -25, 3], [6, -11, 9, -25, 3], [11, -12, 17, -22, 3]], { bevel: 1, sheen: .8 }); shape(p, '#f4ead0', 'M-3 -20 V-31 H3 V-20Z', { bevel: 2 }); shape(p, '#f4ead0', 'M-7 -20 Q0 -25 7 -20 L6 -13 L3 -17 L1 -11 L-2 -16 L-5 -12Z', { bevel: 2 }); flame(p, 0, -31, 8, A ? 16 : 12, o.t, FIRE);
      });
    });
  }

  /* Plays one note. You will know it when you feel it. */
  function pipeorgan(p, o) {
    const A = o.att, wood = '#2f6aa0', dw = '#1c4068', gold = '#e6b440', pipe = '#c4ccd8', y = o.b, cx = 60;
    // claw feet
    for (const [x, d] of [[30, 0], [90, .12]]) { shape(p, gold, `M${x - 9} 100 H${x + 9} L${x + 13} 117 L${x + 6} 114 L${x} 118 L${x - 6} 114 L${x - 13} 117Z`, { bevel: 3, sheen: .7, dark: d }); }
    // pipes: ranks at the back, each with a mouth
    p.with({ y: y * .6 }, () => {
      const P2 = [[18, 44, 7], [30, 30, 7.6], [43, 16, 8.4], [60, 6, 9.4], [77, 16, 8.4], [90, 30, 7.6], [102, 44, 7]]; P2.forEach(([x, t, r], i) => { const up = A ? (i % 2 ? -5 : 2) : (o.alt && i % 2 ? -1 : 0), T0 = t + up; shape(p, pipe, `M${x - r} 72 V${T0 + 3} Q${x} ${T0 - 3} ${x + r} ${T0 + 3} V72Z`, { bevel: 5, sheen: .9, dark: Math.abs(i - 3) * .05 }); p.ellipse(x, T0 + 2, r - 1.6, 2, '#241a34', { bevel: 0 }); shape(p, '#241a34', `M${x - r * .6} ${T0 + 21} Q${x} ${T0 + 12} ${x + r * .6} ${T0 + 21} L${x + r * .4} ${T0 + 25} H${x - r * .4}Z`, { bevel: 0 }); strokes(p, gold, 1.6, [[[x - r, T0 + 30], [x, T0 + 32], [x + r, T0 + 30]]], { bevel: 1, sheen: .7 }); if (A) { p.glow(x, T0 - 1, 2.4, '#ffe48a', 14); p.glowPath('#ffe48a', c => { c.moveTo(x - r * .5, T0); c.lineTo(x, T0 - 13 - (i % 3) * 4); c.lineTo(x + r * .5, T0); c.closePath(); }); } });
      // case
      shape(p, wood, 'M12 64 Q14 56 22 58 L34 50 L46 58 L60 44 L74 58 L86 50 L98 58 Q106 56 108 64 V98 Q60 110 12 98Z', { bevel: 6, tex: T.wood }); strokes(p, gold, 2.4, [[[13, 65], [22, 59], [34, 52], [46, 60], [60, 46], [74, 60], [86, 52], [98, 59], [107, 65]]], { bevel: 1.4, sheen: .7 });
      // painted cherub panels, both rather worried
      for (const x of [23, 97]) { shape(p, '#c8344e', `M${x - 7} 72 Q${x} 64 ${x + 7} 72 V90 H${x - 7}Z`, { bevel: 1.6 }); ovals(p, '#f0c8a8', [[x, 78, 4, 4.4]], { bevel: 2.4 }); dots(p, INK, [[x - 2, 77], [x + 1, 77], [x - 1, 80, 2, 1]]); ovals(p, gold, [[x, 73, 4, 1.4]], { bevel: 1 }); }
      // eyes: two stops pulled out
      const ey = A ? 60 : 64; for (const s of [-1, 1]) { shape(p, dw, `M${60 + s * 15 - 9} ${ey - 6} H${60 + s * 15 + 9} V${ey + 6} H${60 + s * 15 - 9}Z`, { bevel: 1.6 }); ovals(p, gold, [[60 + s * 15, ey, 7, 5.6]], { bevel: 2, sheen: .8 }); ovals(p, INK, [[60 + s * 15, ey, 5, 4]], { bevel: 0 }); eye(p, 60 + s * 15, ey, 2.4, '#ffe48a', o.alt, 9); } shape(p, gold, `M34 ${ey - 9} L54 ${ey - 4} L53 ${ey - 1} L34 ${ey - 5}Z M86 ${ey - 9} L66 ${ey - 4} L67 ${ey - 1} L86 ${ey - 5}Z`, { bevel: 1.4, sheen: .7 });
    });
    // keyboards: upper jaw and lower
    const keys = (yy, h, bend, d) => { shape(p, '#f4ead0', `M28 ${yy} Q60 ${yy + bend} 92 ${yy} V${yy + h} Q60 ${yy + h + bend} 28 ${yy + h}Z`, { bevel: 2, dark: d }); const l = [], bk = []; for (let i = 1; i < 12; i++) { const x = 28 + i * 5.33, b = Math.sin(i / 12 * 3.14) * bend * .5; l.push([[x, yy + b], [x, yy + h + b]]); if (i % 7 !== 3 && i % 7 !== 0) bk.push([x - 1.4, yy + b, 3, h * .58]); } creases(p, '#8a7a78', 1, l); dots(p, '#241a34', bk); };
    if (A) { shape(p, '#3a0c1e', 'M28 72 H92 V104 Q60 114 28 104Z', { bevel: 0 }); halo(p, 60, 92, 30, '#ffb03a', .7); shape(p, '#c8344e', 'M42 104 Q60 88 78 104 Q60 112 42 104Z', { bevel: 4, sheen: .4 }); keys(70, 12, 5, 0); keys(103, 11, 6, .06); shape(p, wood, 'M24 112 Q60 122 96 112 L98 118 H22Z', { bevel: 2, tex: T.wood }); shape(p, wood, 'M22 66 Q60 76 98 66 V71 Q60 81 22 71Z', { bevel: 2, tex: T.wood }); }
    else { shape(p, '#241020', 'M28 76 H92 V96 Q60 104 28 96Z', { bevel: 0 }); keys(77 + y, 9, 5, 0); keys(89, 9, 5, .06); shape(p, wood, 'M22 97 Q60 108 98 97 L100 105 Q60 114 20 105Z', { bevel: 3, tex: T.wood }); }
    // bellows elbows: arms ending in candle brackets
    p.mirror(cx, (q, s) => { const e = A ? [116, 58] : [118, 78 + y * 2], h = A ? [112, 38] : [114, 60 + y]; joint(p, [106, 78], e, h, 5, 4, 3, gold, { bevel: 3, sheen: .7, dark: s < 0 ? 0 : .1 }); shape(p, '#f4ead0', `M${h[0] - 3} ${h[1]} V${h[1] - 11} H${h[0] + 3} V${h[1]}Z`, { bevel: 2 }); shape(p, gold, `M${h[0] - 6} ${h[1] - 1} H${h[0] + 6} L${h[0] + 4} ${h[1] + 3} H${h[0] - 4}Z`, { bevel: 1.6, sheen: .8 }); }); for (const x of [6, 114]) flame(p, x + (x < 60 ? (A ? 2 : 0) : (A ? -2 : 0)), (A ? 27 : 49 + y), 7, A ? 15 : 11, o.t + x, FIRE);
  }

  /* Love, for a given value of love, at eleven hundred feet a second. */
  function cherub(p, o) {
    const A = o.att, plaster = '#f0ddd0', crack = '#8a6a6e', wing = '#8fb8e8', sash = '#2f8a6a', gold = '#e6b440', y = o.b * 2.4, f = o.alt ? 7 : 0, cx = 56;
    // stubby wings, painted sky blue
    p.mirror(cx, (q, s) => { const k = A ? -10 : f; leaves(p, wing, [[68, 46 + y, .35 + k * .02, 26, 5], [68, 44 + y, .05 + k * .02, 32, 5.4], [68, 42 + y, -.25 + k * .02, 36, 5.6], [68, 40 + y, -.55 + k * .02, 36, 5.6], [68, 38 + y, -.85 + k * .02, 30, 5]], { dark: s < 0 ? 0 : .12 }); leaves(p, '#e4eefa', [[66, 45 + y, .2 + k * .02, 17, 4.4], [66, 43 + y, -.15 + k * .02, 20, 4.4], [66, 41 + y, -.5 + k * .02, 20, 4.4], [66, 39 + y, -.8 + k * .02, 17, 4.4]], { dark: s < 0 ? 0 : .12 }); });
    p.with({ y }, () => {
      // fat little legs, one off at the knee: wire and horsehair
      joint(p, [48, 70], [36, 80], [38, 94], 9, 7.4, 5, plaster, { bevel: 6 }); shape(p, plaster, 'M33 94 Q38 90 43 95 L42 102 Q36 104 31 101Z', { bevel: 3 });
      joint(p, [64, 70], [76, 80], [78, 84], 9, 7.4, 6.6, plaster, { bevel: 6, dark: .1 }); shape(p, '#a87a5a', 'M72 84 L84 81 L83 88 L76 90Z', { bevel: 1.4 }); strokes(p, '#6a5a6a', 1.6, [[[78, 86], [80, 96], [77, 103]], [[80, 86], [84, 94]]], { bevel: 1 });
      // tummy and a sash that has been through a lot
      shape(p, plaster, 'M40 48 Q56 42 72 48 C78 60 76 74 66 80 Q56 84 46 80 C36 74 34 60 40 48Z', { bevel: 14 }); creases(p, crack, 1.2, [[[62, 52], [66, 60], [62, 66], [67, 74]], [[66, 60], [72, 62]], [[44, 76], [48, 72]]]); dots(p, crack, [[55, 70, 2, 2]]); shape(p, sash, 'M38 50 L46 46 L78 74 L72 82 L58 78Z', { bevel: 3, tex: T.cloth }); shape(p, sash, 'M66 78 L78 74 L90 86 L84 88 L88 96 L76 90Z', { bevel: 2.4, tex: T.cloth }); shape(p, sash, 'M40 78 Q56 88 72 78 L70 88 Q58 92 44 88Z', { bevel: 3, tex: T.cloth });
      // quiver of candlesticks and somebody's crucifix
      shape(p, '#a84a3a', 'M74 36 L84 40 L78 60 L68 56Z', { bevel: 2.4, tex: T.wood }); strokes(p, gold, 2, [[[78, 38], [84, 24]], [[81, 39], [90, 28]], [[75, 37], [78, 22]]], { bevel: 1.2, sheen: .7 }); spikes(p, '#c8344e', [[84, 27, 88, 18, 6], [90, 30, 97, 24, 6], [78, 25, 79, 15, 6]], { bevel: 1.4 });
    });
    // head, too big, chipped, no longer sweet
    p.with({ x: cx, y: (A ? 30 : 29) + y, rot: A ? .1 : o.alt ? .06 : -.09 }, () => {
      const j = A ? 5 : 0; shape(p, plaster, `M-19 -2 C-21 -17 -11 -23 0 -23 C11 -23 21 -17 19 -2 C19 10 10 ${16 + j} 0 ${17 + j} C-10 ${16 + j} -19 10 -19 -2Z`, { bevel: 12 }); wash(p, '#e88a90', 'M-17 3 Q-11 -1 -8 5 Q-10 11 -15 9Z M17 3 Q11 -1 8 5 Q10 11 15 9Z', .6);
      // half the face has come away
      shape(p, '#5a3a4a', 'M4 -20 L16 -14 L19 -4 L15 4 L10 0 L12 -6 L5 -9Z', { bevel: 1.4 }); strokes(p, '#a87a5a', 1.4, [[[6, -17], [16, -8]], [[8, -12], [17, -2]]], DETAIL); creases(p, crack, 1.2, [[[4, -20], [1, -12], [5, -9]], [[10, 0], [6, 6], [9, 12]], [[-12, -16], [-8, -10]]]);
      // gilt curls
      const cu = [[-17, -8], [-15, -15], [-9, -20], [-2, -23], [4, -22], [-18, -1]]; for (const c of cu) { ovals(p, gold, [[c[0], c[1], 5, 4.6]], { bevel: 3, sheen: .7 }); } creases(p, '#9a6426', 1, cu.map(c => [[c[0] - 2, c[1] + 1], [c[0], c[1] - 2], [c[0] + 2, c[1]], [c[0], c[1] + 1]]));
      ovals(p, INK, [[-7, -2, 4.4, 4.4], [9, -4, 5, 5]], { bevel: 0 }); eye(p, -7, -2, 2, '#ffe48a', o.alt, 7); eye(p, 9, -4, 2.8, '#ff5a4a', false, 11); shape(p, gold, 'M-13 -8 L-3 -5 L-3 -7 L-11 -11Z', { bevel: 1 });
      if (A) { shape(p, '#4d0f20', 'M-7 6 Q0 3 7 6 C8 13 5 18 0 19 C-5 18 -8 13 -7 6Z', { bevel: 0 }); teeth(p, -6, 6, 6, 6, 5, 4, '#ffffff', FLAT); teeth(p, -5, 18, 5, 18, 4, -4, '#ffffff', FLAT); } else { shape(p, '#c8344e', 'M-6 7 Q-3 5 0 6.4 Q3 5 6 7 Q4 12 0 12 Q-4 12 -6 7Z', { bevel: 1.4 }); dots(p, '#ffffff', [[-3, 8, 2, 2], [1, 8, 2, 2]]); } ovals(p, plaster, [[1, 3, 3, 2.4]], { bevel: 1.8, light: .1 });
      strokes(p, gold, 2, [[[-14, -28], [0, -32], [14, -28], [0, -25], [-14, -28]]], { bevel: 1.2, sheen: .8 });
    });
    // bow
    if (A) {
      // aimed straight at you
      p.with({ x: 8, y: 56 + y, rot: -.3 }, () => { p.tube([[6, -30], [-8, -22], [-3, 0], [-8, 22], [6, 30]], 2.8, 2.8, gold, { bevel: 2, sheen: .8 }); strokes(p, '#f0e6d8', 1.2, [[[6, -30], [8, 0], [6, 30]]], { bevel: 0, edge: false }); }); joint(p, [42, 52 + y], [26, 60 + y], [13, 57 + y], 7, 6, 4.6, plaster, { bevel: 4 }); K.grip(p, 6, 56 + y, -.3, .85, plaster);
      joint(p, [70, 52 + y], [82, 66 + y], [66, 74 + y], 7, 6.4, 5.4, plaster, { bevel: 4, dark: .1 }); p.glow(57, 62 + y, 1, '#ff5a7a', 15); shape(p, '#ff5a7a', `M57 ${77 + y} C41 ${64 + y} 43 ${51 + y} 51 ${51 + y} Q57 ${51 + y} 57 ${57 + y} Q57 ${51 + y} 63 ${51 + y} C71 ${51 + y} 73 ${64 + y} 57 ${77 + y}Z`, { bevel: 4, sheen: .8 }); p.glow(55, 61 + y, 2.4, '#ffb0c0', 8); hand(p, 66, 75 + y, 1.7, 1, plaster, { splay: .5, len: .6 });
    } else {
      joint(p, [42, 52 + y], [28, 60 + y], [22, 52 + y], 7, 6, 5, plaster, { bevel: 4 }); p.with({ x: 18, y: 50 + y, rot: -.15 }, () => { p.tube([[6, -30], [-8, -22], [-3, 0], [-8, 22], [6, 30]], 2.8, 2.8, gold, { bevel: 2, sheen: .8 }); strokes(p, '#f0e6d8', 1.2, [[[6, -30], [8, 0], [6, 30]]], { bevel: 0, edge: false }); strokes(p, '#a87a5a', 2, [[[-14, 0], [14, 0]]], { bevel: 1.2 }); shape(p, '#ff5a7a', 'M-24 0 C-20 -7 -14 -6 -14 0 C-14 6 -20 7 -24 0Z', { bevel: 2, sheen: .8 }); }); hand(p, 22, 48 + y, .9, .85, plaster, { splay: .3, len: .6 }); joint(p, [70, 52 + y], [82, 60 + y], [80, 48 + y], 7, 6, 5, plaster, { bevel: 4, dark: .1 }); hand(p, 80, 47 + y, 3.3, .85, plaster, { splay: .8, len: .7 });
    }
  }

  /* Boss. Eleven saints died for this. Between them they left enough for one. */
  function saintseveral(p, o) {
    const A = o.att, robe = '#2f6a8a', drobe = '#1a3c58', gold = '#e6b440', skin = '#d8b49a', skin2 = '#8a5e4c', skin3 = '#b8c4b0', y = o.b, cx = 94;
    // rose window for a halo, torn out with some of the wall
    p.with({ x: cx, y: 62 + y * .5, rot: A ? .13 : o.alt ? .03 : 0 }, () => {
      const N = 12, R = 60, cols = ['#d8344e', '#3a72e0', '#e6b440', '#2f9a6a', '#8a4ad0', '#e87a3a']; p.ellipse(0, 0, R + 3, R + 3, '#8a7a88', { bevel: 5, tex: T.stone }); p.ellipse(0, 0, R - 3, R - 3, '#2a1a30', { bevel: 0 });
      for (let i = 0; i < N; i++) { const a = i / N * 6.283 - 1.571 - .13, b = a + .42; const c = cols[i % 6], pt = (r, t) => [Math.cos(t) * r, Math.sin(t) * r]; const path = c2 => { c2.moveTo(...pt(27, a)); c2.lineTo(...pt(44, a - .02)); c2.arc(0, 0, 54, a, b); c2.lineTo(...pt(27, b)); c2.closePath(); }; part(p, c, path, { bevel: 2, sheen: .5 }); p.glowPath(A || (i + (o.alt || 0)) % 3 ? c : '#4a2a50', c2 => { c2.moveTo(...pt(30, a + .06)); c2.arc(0, 0, 50, a + .07, b - .07); c2.lineTo(...pt(30, b - .06)); c2.closePath(); }); }
      halo(p, 0, 0, 66, '#ffd86a', A ? .5 : .25);
    });
    // six arms: the back four first
    const arm = (s, e, h, col, sl, r, d, k) => { joint(p, s, e, h, 9, 7, 5, col, { bevel: 5, tex: T.skin, dark: d }); joint(p, s, [(s[0] + e[0] * 2) / 3, (s[1] + e[1] * 2) / 3], e, 11, 10, 9.4, sl, { bevel: 6, tex: T.cloth, dark: d }); hand(p, h[0], h[1], r, k || 1.4, col, { splay: .6 }); creases(p, '#5a2430', 1.4, [[[(e[0] * 2 + h[0]) / 3 - 4, (e[1] * 2 + h[1]) / 3 - 2], [(e[0] * 2 + h[0]) / 3 + 5, (e[1] * 2 + h[1]) / 3 + 2]]]); };
    const Y = y;
    // raised pair: wheel and keys
    const up = A ? [[[62, 78], [30, 62], [22, 34]], [[126, 78], [158, 62], [166, 34]]] : [[[62, 80 + Y], [32, 76 + Y], [24, 52 + Y]], [[126, 80 + Y], [156, 76 + Y], [164, 52 + Y]]];
    p.with({ x: up[0][2][0] - 1, y: up[0][2][1] - 18, rot: o.alt ? .3 : A ? .5 : 0 }, () => { p.ellipse(0, 0, 17, 17, '#a87844', { bevel: 3, tex: T.wood }); p.ellipse(0, 0, 11.6, 11.6, '#3a1a2c', { bevel: 0 }); strokes(p, '#a87844', 3, [[[0, -14], [0, 14]], [[-14, 0], [14, 0]], [[-10, -10], [10, 10]], [[10, -10], [-10, 10]]], { bevel: 1.6 }); const sp = []; for (let i = 0; i < 8; i++) { const a = i * .785 + .39; sp.push([Math.cos(a) * 16, Math.sin(a) * 16, Math.cos(a) * 24, Math.sin(a) * 24, 5]); } spikes(p, '#c4ccd8', sp, { bevel: 1.4, sheen: .8 }); ovals(p, gold, [[0, 0, 4, 4]], { bevel: 2, sheen: .8 }); });
    arm(...up[0], skin2, '#c8344e', 3, 0); 
    p.with({ x: up[1][2][0], y: up[1][2][1] - 8, rot: .1 }, () => { for (const [r, c] of [[-.35, gold], [.3, '#c4ccd8']]) p.with({ rot: r }, () => { strokes(p, c, 3.4, [[[0, 6], [0, -24]]], { bevel: 2, sheen: .8 }); strokes(p, c, 3, [[[0, -34], [-6, -30], [0, -24], [6, -30], [0, -34]]], { bevel: 1.6, sheen: .8 }); shape(p, c, 'M1 6 H9 V9 H5 V12 H9 V15 H1Z', { bevel: 1.2, sheen: .8 }); }); }); arm(...up[1], skin3, '#e6dcc4', 3.2, .1);
    // skirts
    shape(p, drobe, 'M52 100 H136 L156 180 H32Z', { bevel: 9, tex: T.cloth }); shape(p, robe, 'M58 92 H130 L148 176 Q136 184 124 177 L116 183 L104 176 L94 183 L84 176 L72 183 L64 177 Q52 184 40 176Z', { bevel: 14, tex: T.cloth }); creases(p, drobe, 2, [[[66, 118], [54, 172]], [[78, 124], [74, 176]], [[110, 124], [114, 176]], [[122, 118], [134, 172]]]); for (const [x, yy, c] of [[60, 164, '#c8344e'], [128, 158, '#e6b440'], [76, 170, '#2f9a6a']]) { shape(p, c, `M${x - 6} ${yy - 5} L${x + 6} ${yy - 6} L${x + 7} ${yy + 6} L${x - 5} ${yy + 6}Z`, { bevel: 1.4, tex: T.cloth }); dots(p, '#f4ead0', [[x - 7, yy - 3, 2, 1], [x - 7, yy + 2, 2, 1], [x + 6, yy - 2, 2, 1], [x + 6, yy + 3, 2, 1]]); } strokes(p, gold, 2.4, [[[40, 172], [52, 178], [64, 173], [72, 178], [84, 172], [94, 178], [104, 172], [116, 178], [124, 173], [136, 178], [148, 172]]], { bevel: 1.4, sheen: .6 });
    // odd feet
    shape(p, skin2, 'M66 186 Q68 177 78 178 L82 186Z', { bevel: 3 }); shape(p, skin, 'M104 186 L107 178 Q118 177 121 186Z', { bevel: 3 });
    p.with({ y }, () => {
      // torso: a mosaic of parishes
      shape(p, skin, 'M56 80 Q94 58 132 80 L128 108 Q94 120 60 108Z', { bevel: 13, tex: T.skin }); shape(p, skin2, 'M94 66 Q118 66 132 80 L130 96 L112 92 L98 84Z', { bevel: 6, clip: true, tex: T.skin }); shape(p, skin3, 'M60 108 L62 92 L80 96 L92 116 Q74 116 60 108Z', { bevel: 5, clip: true, tex: T.skin });
      creases(p, '#7a2434', 1.6, [[[94, 66], [98, 84], [112, 92], [130, 96]], [[62, 92], [80, 96], [92, 116]]]); const st = []; for (const [x, yy, a] of [[95, 72, 0], [97, 79, 0], [104, 88, .9], [112, 92, 1.3], [121, 94, 1.4], [68, 93, 1.3], [76, 95, 1.3], [83, 101, .5], [88, 109, .5]]) st.push([[x - 4 * Math.cos(a), yy - 4 * Math.sin(a)], [x + 4 * Math.cos(a), yy + 4 * Math.sin(a)]]); creases(p, '#f4ead0', 1.2, st);
      // heart on the outside, flaming, as advertised
      shape(p, '#d8344e', 'M80 96 C68 86 70 76 77 76 Q81 76 81 81 Q82 76 87 77 C94 79 92 88 80 96Z', { bevel: 4, sheen: .7 }); flame(p, 81, 78, 9, o.alt ? 14 : 12, o.t, FIRE); strokes(p, gold, 2, [[[72, 84], [81, 88], [90, 84]]], { bevel: 1, sheen: .7 });
      strokes(p, gold, 4, [[[60, 106], [94, 118], [128, 106]]], { bevel: 2.2, sheen: .7 }); ovals(p, '#d8344e', [[94, 117, 4.4, 4]], { bevel: 2, sheen: .9 });
    });
    // three heads, one of them asked first
    const head = (x, yy, r, k, col, hair, lit, j) => p.with({ x, y: yy, rot: r, sx: k, sy: k }, () => { shape(p, col, `M-6 8 H6 L8 26 H-8Z`, { bevel: 3, dark: .2 }); shape(p, col, `M-12 -4 C-13 -16 -7 -19 0 -19 C7 -19 13 -16 12 -4 C12 7 6 ${14 + j} 0 ${15 + j} C-6 ${14 + j} -12 7 -12 -4Z`, { bevel: 8, tex: T.skin }); hair(); ovals(p, INK, [[-5, -3, 3.6, 3], [5, -3, 3.6, 3]], { bevel: 0 }); shape(p, col, 'M-1.8 -3 H1.8 L2.6 4 H-2.6Z', { bevel: 1.8, light: .1 }); if (j) { shape(p, '#4d0f20', `M-5 6 Q0 4 5 6 C6 ${10 + j} 3 ${12 + j} 0 ${12 + j} C-3 ${12 + j} -6 ${10 + j} -5 6Z`, { bevel: 0 }); teeth(p, -4, 6, 4, 6, 4, 3.4, '#ffffff', FLAT); } else creases(p, '#7a3440', 1.4, [[[-4, 9], [0, 8], [4, 9]]]); eye(p, -5, -3, 1.9, lit, o.alt && x !== cx, 7); eye(p, 5, -3, 1.9, lit, o.alt && x !== cx, 7); });
    const jw = A ? 6 : 0, hy = (A ? 44 : 48) + y;
    head(66, hy + 12, A ? -.5 : -.32, .95, skin3, () => { shape(p, '#c8a04a', 'M-13 0 C-17 -16 -8 -23 0 -22 C9 -23 16 -16 13 0 L15 14 L9 10 L10 -8 Q0 -14 -10 -8 L-9 12 L-15 14Z', { bevel: 3, tex: T.fur }); }, '#8ad8ff', jw);
    head(122, hy + 12, A ? .5 : .32, .95, skin2, () => { tubes(p, '#4a3a4a', 4, 1.6, [[[-8, 8], [-9, 18], [-4, 26]], [[0, 12], [0, 22], [2, 30]], [[8, 8], [9, 18], [6, 26]]], { bevel: 2.4, tex: T.fur }); shape(p, '#4a3a4a', 'M-12 -6 C-13 -18 13 -18 12 -6 L8 -12 H-8Z', { bevel: 2, tex: T.fur }); }, '#8affb0', jw);
    head(cx, hy, 0, 1.24, skin, () => { shape(p, '#e6dcc4', 'M-14 2 C-18 -18 -8 -24 0 -24 C8 -24 18 -18 14 2 L16 14 L10 12 L10 -6 Q0 -14 -10 -6 L-10 12 L-16 14Z', { bevel: 3, tex: T.cloth }); creases(p, '#7a2434', 1.2, [[[4, -18], [2, -8], [8, -2], [9, 6]]]); creases(p, '#f4ead0', 1, [[[0, -12], [6, -12]], [[2, -6], [8, -7]], [[6, 0], [11, -2]]]); spikes(p, gold, [[-10, -19, -14, -32, 5], [-4, -22, -6, -37, 5], [4, -22, 6, -37, 5], [10, -19, 14, -32, 5], [0, -23, 0, -41, 5]], { bevel: 1.6, sheen: .8 }); strokes(p, gold, 3, [[[-12, -17], [0, -22], [12, -17]]], { bevel: 1.6, sheen: .8 }); }, '#ffe48a', jw);
    // lower pairs
    if (A) { arm([66, 98], [36, 104], [20, 88], skin, robe, 2.5, 0, 1.7); arm([122, 98], [152, 104], [168, 88], skin2, robe, -2.5, .1, 1.7); arm([70, 108], [50, 130], [30, 136], skin3, '#e6dcc4', 1.2, 0, 1.6); arm([118, 108], [138, 130], [158, 136], skin, '#c8344e', -1.2, .1, 1.6); for (const [x, yy] of [[12, 74], [176, 74], [16, 142], [172, 142]]) p.glow(x, yy, 2.6, '#ffd86a', 14); }
    else {
      arm([66, 100 + Y], [38, 116 + Y], [34, 136 + Y], skin, robe, .1, 0, 1.4); arm([122, 100 + Y], [150, 116 + Y], [154, 136 + Y], skin2, robe, -.1, .1, 1.4);
      // eyes on a dish, which was somebody's whole reason for being painted
      p.with({ x: 156, y: 150 + Y }, () => { p.ellipse(0, 4, 16, 4.6, gold, { bevel: 2, sheen: .9 }); for (const x of [-5, 6]) { ovals(p, '#f8f0e0', [[x, 0, 5, 4.6]], { bevel: 3, sheen: .7 }); ovals(p, '#3a72e0', [[x + (o.alt ? 1.4 : 0), 0, 2, 2]], { bevel: 0 }); dots(p, INK, [[x + (o.alt ? 1 : 0), 0, 1]]); } });
      p.with({ x: 34, y: 152 + Y, rot: .1 }, () => { shape(p, '#c4ccd8', 'M-2.6 -6 L-3 30 L0 36 L3 30 L2.6 -6Z', { bevel: 1.8, sheen: .9 }); strokes(p, gold, 3, [[[-9, -6], [9, -6]]], { bevel: 1.6, sheen: .8 }); ovals(p, '#a81f3a', [[0, 24, 2, 5]], DETAIL); });
      arm([72, 110 + Y], [66, 130 + Y], [86, 134 + Y], skin3, '#e6dcc4', -1.8, 0, 1.1); arm([116, 110 + Y], [122, 130 + Y], [102, 134 + Y], skin, '#c8344e', 1.8, .1, 1.1);
    }
  }

  def('hymnal', 136, 118, 0.87, '#a0b8f8', hymnal, 4, 8);
  def('penitent', 132, 134, 1.2, '#c0b0e0', penitent, 19, 4);
  def('pipeorgan', 132, 138, 1.26, '#a0c0f8', pipeorgan, 19, 6);
  def('cherub', 122, 114, .96, '#c0c8f8', cherub, 9, 10);
  def('saintseveral', 206, 200, 1.31, '#c0b0f0', saintseveral, 13, 9);

  /* ================= biome 6: Weeping Hollow ================= */

  /* Whatever this place thinks with, a piece of it has got out. */
  function loosenerve(p, o) {
    const A = o.att, brain = '#c9c4d8', fold = '#7d76a0', nerve = '#f0d45a', dn = '#a88a30', y = o.b * 1.6, w = o.alt ? 4 : 0, cx = 54;
    // roots of it: nerve fibres doing the work of legs
    const back = [[[44, 58], [30, 66], [22 - w, 84], [10, 96]], [[64, 58], [80, 66], [88 + w, 84], [98, 96]]], front = A ? [[[50, 62], [40, 80], [44, 94], [32, 110]], [[58, 62], [70, 80], [64, 94], [78, 110]], [[54, 62], [54, 84], [50, 98], [56, 112]]] : [[[48, 62], [38 + w, 78], [42, 94], [30, 110]], [[60, 62], [70 - w, 78], [66, 94], [80, 110]], [[54, 62], [52 + w, 82], [57, 96], [53, 112]]];
    tubes(p, dn, 4.4, 1.4, back, { bevel: 3, sheen: .4 }); for (const l of back.concat(front)) { const e = l[3], k = [[[e[0], e[1] - 4], [e[0] - 8, e[1] + 2]], [[e[0], e[1] - 4], [e[0] + 8, e[1] + 2]], [[l[2][0], l[2][1]], [l[2][0] + 9, l[2][1] + 6]], [[l[1][0], l[1][1]], [l[1][0] - 9, l[1][1] + 5]]]; strokes(p, nerve, 1.6, k, { bevel: 1, dark: .1 }); }
    // arms of it
    const arms = A ? [[[38, 48], [20, 44], [12, 28], [4, 12]], [[70, 48], [88, 44], [97, 28], [104, 10]]] : [[[38, 52], [22, 56], [12, 48 + w], [6, 36]], [[70, 52], [86, 56], [97, 48 - w], [102, 38]]]; tubes(p, nerve, 4.4, 1.6, arms, { bevel: 3, sheen: .5 }); for (const l of arms) { const e = l[3], s = e[0] < cx ? -1 : 1; strokes(p, nerve, 1.8, [[[e[0], e[1] + 3], [e[0] - 6, e[1] - 6]], [[e[0], e[1] + 3], [e[0] + 6, e[1] - 6]], [[e[0], e[1] + 3], [e[0] + s * 2, e[1] - 10]]], { bevel: 1 }); p.glow(e[0], e[1] - 2, 1.6, '#7ff0ff', A ? 14 : 7); }
    tubes(p, nerve, 5, 1.6, front, { bevel: 3.4, sheen: .5 });
    // myelin beads down the fibres
    ovals(p, '#fff0b0', front.concat(arms).flatMap(l => [[l[1][0], l[1][1], 4, 3.4], [(l[1][0] + l[2][0]) / 2, (l[1][1] + l[2][1]) / 2, 3.2, 3]]), { bevel: 2, sheen: .6 });
    p.with({ y: y + (A ? -2 : 0) }, () => {
      // two halves that are not speaking
      shape(p, brain, 'M54 22 C48 10 26 12 20 24 C10 28 8 44 16 50 C20 62 40 66 54 60 C68 66 88 62 92 50 C100 44 98 28 88 24 C82 12 60 10 54 22Z', { bevel: 12, sheen: .5, tex: T.skin });
      const f = [[[24, 28], [32, 22], [40, 26], [36, 34], [44, 36], [48, 28]], [[16, 40], [24, 36], [30, 42], [24, 48], [34, 52]], [[84, 28], [76, 22], [68, 26], [72, 34], [64, 36], [60, 28]], [[92, 40], [84, 36], [78, 42], [84, 48], [74, 52]], [[38, 14], [42, 20], [50, 20]], [[70, 14], [66, 20], [58, 20]], [[36, 44], [44, 44], [48, 52]], [[72, 44], [64, 44], [60, 52]]]; strokes(p, fold, 2.6, f, DETAIL); strokes(p, '#eceaf6', 1, f.map(l => l.map(q => [q[0] - 1.4, q[1] - 1.8])), DETAIL); strokes(p, '#5a4a7a', 3, [[[54, 20], [53, 40], [54, 60]]], DETAIL);
      // red threads and the pins of an earlier examination
      creases(p, '#d8344e', 1.2, [[[20, 32], [28, 30], [30, 24]], [[88, 34], [80, 30], [78, 18]], [[46, 14], [44, 24]]]); for (const [x, yy, c, t] of [[32, 14, '#2fa08a', 12], [80, 16, '#d8344e', 14], [66, 12, '#3a72e0', 10]]) { strokes(p, '#e8ecf4', 1.4, [[[x, yy + 4], [x + (x > 54 ? 4 : -4), yy - t]]], { bevel: 1, sheen: .8 }); ovals(p, c, [[x + (x > 54 ? 4 : -4), yy - t, 3.4, 3.4]], { bevel: 2, sheen: .8 }); }
      // eyes: on their optic nerves, each looking for a face
      for (const [x, yy, r] of A ? [[34, 40, 9], [74, 40, 9]] : [[36, 44, 7.4], [73, 43, 7.4]]) { ovals(p, '#3a2a58', [[x, yy, r + 2, r + 1.6]], { bevel: 0 }); ovals(p, '#fbf4ea', [[x, yy, r, r]], { bevel: 5, sheen: .7 }); creases(p, '#d8344e', .9, [[[x - r, yy + 2], [x - r * .5, yy + 1]], [[x + r, yy - 2], [x + r * .5, yy - 1]], [[x - 2, yy + r], [x - 1, yy + r * .5]]]); if (o.alt) { shape(p, fold, `M${x - r - 1} ${yy + 1} Q${x} ${yy - r * 1.8} ${x + r + 1} ${yy + 1}Z`, { bevel: 2 }); } p.glow(x, yy + (o.alt ? 3 : 0), o.alt ? 1.6 : r * .5, '#7ff0ff', A ? 13 : 8); p.glowPath('#123048', c => c.ellipse(x, yy + (o.alt ? 3 : 0), r * .2, o.alt ? 1 : r * (A ? .16 : .24), 0, 0, 7)); }
      if (A) { shape(p, '#4d1040', 'M42 52 Q54 46 66 52 C68 62 62 70 54 70 C46 70 40 62 42 52Z', { bevel: 1 }); spikes(p, '#fff0b0', [[45, 52, 46, 60, 3], [50, 50, 50, 59, 3], [58, 50, 58, 59, 3], [63, 52, 62, 60, 3], [48, 68, 49, 61, 3], [54, 70, 54, 63, 3], [60, 68, 59, 61, 3]], FLAT); }
    });
    // thoughts
    if (A) { bolts(p, '#7ff0ff', 1.6, [[[4, 10], [14, 6], [18, 14], [28, 8], [36, 14]], [[104, 8], [92, 4], [88, 12], [78, 6], [70, 12]], [[4, 14], [10, 26], [4, 34], [12, 44]], [[104, 12], [98, 24], [104, 34], [96, 44]], [[42, 72], [34, 80], [40, 88], [30, 96]], [[66, 72], [74, 80], [68, 88], [78, 96]]]); p.glow(54, 58, .01, '#7ff0ff', 40); }
    else bolts(p, '#7ff0ff', 1, o.alt ? [[[38, 70], [44, 76], [40, 82], [46, 88]], [[90, 44], [96, 40], [94, 34]]] : [[[66, 68], [61, 74], [66, 80], [61, 86]], [[14, 46], [8, 42], [11, 36]]]);
  }

  /* Full. Has been full for some time. Is going to share. */
  function gallbag(p, o) {
    const A = o.att, bag = '#9ab83a', dbag = '#5a7a2a', bile = '#e4f04a', tube = '#3f8a7a', y = o.b, s = o.alt ? 1.03 : 1, cx = 58;
    // stubby feet with a slime skirt
    shape(p, '#c8d83a', 'M14 110 Q18 100 34 102 Q58 96 82 102 Q100 100 104 110Z', { bevel: 3, sheen: .8 }); for (const [x, d] of [[38, 0], [78, .15]]) shape(p, dbag, `M${x - 13} 110 Q${x - 13} 94 ${x} 94 Q${x + 13} 94 ${x + 14} 110Z`, { bevel: 6, sheen: .4, dark: d }); ovals(p, '#f0e0a0', [[30, 108, 3, 2.4], [38, 109, 3, 2.4], [46, 108, 3, 2.4], [71, 108, 3, 2.4], [79, 109, 3, 2.4], [87, 108, 3, 2.4]], { bevel: 1.6 });
    // ducts: tied, badly
    p.tube(A ? [[62, 26], [70, 12], [58, 4], [48, -4]] : [[62, 28], [72, 14], [86, 12], [90, 24 + y], [84, 32 + y]], 7, 5, tube, { bevel: 4.6, sheen: .6, tex: T.rings }); p.tube([[50, 28], [44, 16], [34, 14]], 6, 4.4, tube, { bevel: 4, sheen: .6, tex: T.rings, dark: .1 }); strokes(p, '#e8d8c0', 2, [[[38, 11], [36, 18]], [[34, 9], [30, 12], [32, 17]]], { bevel: 1.2 });
    p.with({ y, sx: A ? 1.05 : s, sy: A ? .96 : 1 / s, ox: 58, oy: 100 }, () => {
      // the bag, sagging
      shape(p, bag, 'M58 22 C74 22 78 36 88 48 C104 64 106 88 92 98 Q58 108 24 98 C10 88 12 64 28 48 C38 36 42 22 58 22Z', { bevel: 22, sheen: .55, tex: T.skin });
      // window where the skin has gone thin, with the contents going round
      wash(p, bile, 'M30 66 Q58 56 88 66 C98 80 90 94 78 97 Q58 102 38 97 C24 92 20 78 30 66Z', .5); halo(p, 58, 84, 34, '#d8f03a', A ? .7 : .42);
      p.with({ x: 40, y: 88, sx: .5, sy: .5, rot: -.4 }, () => skull(p, { color: '#dfe4a0' })); shape(p, '#dfe4a0', 'M70 84 L84 90 L86 88 L89 91 L86 93 L84 95 L82 92 L69 87 L66 88 L66 84 L69 82Z', { bevel: 1.6 }); ovals(p, '#f4f8a0', [[58, 92, 2.6, 2.6], [64, 76, 2, 2], [78, 76, 3, 3], [30, 78, 2, 2], [50, 80 - o.b * 3, 2.4, 2.4]], { bevel: 1.6, sheen: .8 });
      creases(p, dbag, 1.6, [[[28, 52], [24, 66], [28, 80]], [[88, 52], [94, 66], [90, 82]], [[50, 28], [48, 40]], [[66, 28], [69, 40]]]); creases(p, '#c0344e', 1.2, [[[26, 58], [36, 62], [40, 58]], [[90, 60], [82, 64], [80, 72]], [[36, 62], [38, 70]]]);
      // boils
      ovals(p, '#d8586a', [[30, 46, 4.4, 4], [88, 50, 5, 4.4], [98, 76, 4, 4], [18, 78, 4, 4], [76, 34, 3, 2.8]], { bevel: 3, sheen: .6 }); ovals(p, '#fff4b0', [[30, 45, 1.6, 1.4], [88, 49, 2, 1.6], [98, 75, 1.6, 1.4], [18, 77, 1.6, 1.4]], { bevel: 0 });
      // face: queasy, then not
      const ey = A ? 44 : 50; ovals(p, dbag, [[46, ey, 8, 7], [72, ey, 8, 7]], { bevel: 3 }); for (const [x, r] of [[46, 6], [72, 6.6]]) { ovals(p, '#f8f4d0', [[x, ey, r, r * .9]], { bevel: 4, sheen: .6 }); shape(p, bag, o.alt ? `M${x - r - 2} ${ey + 2} Q${x} ${ey - r * 2} ${x + r + 2} ${ey + 2}Z` : `M${x - r - 2} ${ey - 1} Q${x} ${ey - r * 2} ${x + r + 2} ${ey - 1}Z`, { bevel: 2, sheen: .4 }); ovals(p, INK, [[x, ey + 3, 2.2, o.alt ? 1 : 2]], { bevel: 0 }); }
      if (A) { shape(p, '#2a3a10', 'M40 56 Q59 48 78 56 C82 72 72 82 59 82 C46 82 36 72 40 56Z', { bevel: 2 }); teeth(p, 43, 55, 75, 55, 7, 6, '#f8f0c0', { bevel: 1 }); }
      else { shape(p, '#2a3a10', 'M44 64 Q52 59 59 63 Q66 59 74 64 Q70 70 59 68 Q48 70 44 64Z', { bevel: 0 }); shape(p, bile, 'M62 66 H68 V74 Q65 78 62 74Z', { bevel: 1.6, sheen: .8 }); }
    });
    // arms holding the belly, or not
    if (A) { joint(p, [24, 60], [8, 52], [6, 36], 6, 5, 4, bag, { bevel: 4, sheen: .4 }); hand(p, 6, 36, 3.2, 1.05, bag, { splay: 1.4 }); joint(p, [92, 60], [108, 52], [110, 36], 6, 5, 4, bag, { bevel: 4, sheen: .4, dark: .1 }); hand(p, 110, 36, -3.2, 1.05, bag, { splay: 1.4, flip: 1 });
      p.glowPath('#a8c82a', c => { c.moveTo(48, 62); c.bezierCurveTo(40, 80, 36, 94, 28, 113); c.lineTo(90, 113); c.bezierCurveTo(82, 94, 78, 80, 70, 62); c.closePath(); }); p.glowPath('#e4f04a', c => { c.moveTo(52, 64); c.bezierCurveTo(48, 80, 46, 96, 40, 113); c.lineTo(76, 113); c.bezierCurveTo(72, 96, 70, 80, 66, 64); c.closePath(); }); p.glowPath('#fbffb0', c => { c.moveTo(56, 66); c.lineTo(50, 113); c.lineTo(58, 113); c.lineTo(60, 66); c.closePath(); for (const [x, yy, r] of [[34, 88, 2.4], [84, 92, 2], [26, 100, 1.8], [92, 104, 2]]) { c.moveTo(x + r, yy); c.arc(x, yy, r, 0, 7); } }); }
    else { joint(p, [23, 64 + y], [8, 78 + y], [22, 90 + y], 6, 5, 4, bag, { bevel: 4, sheen: .4 }); hand(p, 22, 90 + y, -1.2, 1, bag, { splay: .8 }); joint(p, [93, 64 + y], [108, 78 + y], [96, 90 + y], 6, 5, 4, bag, { bevel: 4, sheen: .4, dark: .1 }); hand(p, 96, 90 + y, 1.2, 1, bag, { splay: .8, flip: 1 }); dots(p, bile, [[84, 40 + y * 3, 2, 4], [28, 104, 2, 3]], FLAT); }
  }

  /* On duty since you came in. You are what it is on duty about. */
  function antibody(p, o) {
    const A = o.att, shell = '#e4eef0', teal = '#2fa39a', dt = '#1d6470', y = o.b, cx = 56, r = A ? .07 : o.alt ? .02 : -.02;
    // legs: jointed, spiky, on tiptoe
    p.mirror(cx, (q, s) => { const d = s < 0 ? 0 : .12; joint(p, [62, 76], A ? [82, 82] : [78, 86], A ? [90, 104] : [74, 106], 6, 5, 2.6, teal, { bevel: 3.6, sheen: .5, dark: d }); spikes(p, shell, [[A ? 90 : 74, 100, A ? 94 : 75, 114, 8], [A ? 82 : 78, 84, A ? 92 : 88, 80, 7]], { bevel: 2, sheen: .6, dark: d }); });
    p.with({ y, rot: r, ox: 56, oy: 90 }, () => {
      // body: a fluted stem
      shape(p, dt, 'M46 48 H66 L70 72 Q56 84 42 72Z', { bevel: 6, sheen: .4 }); shape(p, shell, 'M42 46 Q56 38 70 46 L66 58 L70 66 L62 76 L56 82 L50 76 L42 66 L46 58Z', { bevel: 8, sheen: .7 }); creases(p, '#8fb0b8', 1.4, [[[48, 46], [52, 60], [50, 74]], [[64, 46], [60, 60], [62, 74]]]);
      // badge of office: your picture, crossed out
      ovals(p, '#f0b8a0', [[56, 60, 6.4, 6.4]], { bevel: 2 }); dots(p, INK, [[53, 58, 2], [57, 58, 2], [54, 62, 5, 1]]); strokes(p, '#e0344e', 1.8, [[[50, 54], [62, 66]]], DETAIL); strokes(p, '#e0344e', 1.6, [[[56, 53.4], [62.6, 60], [56, 66.6], [49.4, 60], [56, 53.4]]], DETAIL);
      // the great Y of its head
      p.mirror(cx, (q, s) => { const d = s < 0 ? 0 : .1, k = A ? -3 : 0; shape(p, shell, `M56 44 L60 34 L${78 - k} ${12 + k} L${76 - k} ${0 + k} L${90 - k} ${-4 + k} L${98 - k} ${6 + k} L${92 - k} ${18 + k} L${82 - k} ${20 + k} L70 42Z`, { bevel: 6, sheen: .8, dark: d }); shape(p, teal, `M${76 - k} ${0 + k} L${90 - k} ${-4 + k} L${98 - k} ${6 + k} L${90 - k} ${7 + k} L${86 - k} ${2 + k}Z`, { bevel: 2.4, sheen: .6, dark: d }); spikes(p, '#ff6a4a', [[82 - k, -1 + k, 79 - k, -11 + k, 6], [89 - k, -3 + k, 92 - k, -14 + k, 6], [96 - k, 5 + k, 106 - k, 2 + k, 6]], { bevel: 1.8, sheen: .5 }); shape(p, teal, `M66 32 L${78 - k} ${17 + k} L${82 - k} ${20 + k} L70 38Z`, { bevel: 2, sheen: .4, dark: d }); });
      // face sits in the fork
      shape(p, shell, 'M40 32 Q42 24 56 24 Q70 24 72 32 L68 46 Q56 54 44 46Z', { bevel: 6, sheen: .7 }); shape(p, '#103840', 'M42 33 L54 37 V41 L44 41Z M70 33 L58 37 V41 L68 41Z', { bevel: 0 });
      for (const s of [-1, 1]) { if (o.alt) p.glowPath('#ffb03a', c => c.rect(56 + s * 8 - 4, 38, 8, 1.4)); else { p.glow(56 + s * 7.4, 38, 2.2, '#ffb03a', A ? 12 : 8); } }
      if (A) { shape(p, '#103840', 'M47 43 L65 43 L62 54 Q56 58 50 54Z', { bevel: 0 }); teeth(p, 48, 43, 64, 43, 5, 5, '#ffffff', FLAT); teeth(p, 51, 55, 61, 55, 3, -4, '#ffffff', FLAT); } else shape(p, '#103840', 'M50 45 H62 L60 48 H52Z', { bevel: 0 });
      spikes(p, '#ff6a4a', [[56, 26, 56, 12, 8]], { bevel: 2, sheen: .5 });
    });
    // shield: a cell wall
    const sh = (x, yy, k, rot) => p.with({ x, y: yy, sx: k, sy: k, rot }, () => { shape(p, teal, 'M0 -22 L19 -11 V11 L0 22 L-19 11 V-11Z', { bevel: 5, sheen: .7 }); shape(p, dt, 'M0 -15 L13 -7.6 V7.6 L0 15 L-13 7.6 V-7.6Z', { bevel: 3, sheen: .3 }); shape(p, '#ff6a4a', 'M0 -8 L7 -4 V4 L0 8 L-7 4 V-4Z', { bevel: 3, sheen: .8 }); p.glow(0, 0, 2, '#ffb03a', 11); dots(p, shell, [[-1, -20, 2], [-1, 18, 2], [-18, -9, 2], [16, -9, 2], [-18, 8, 2], [16, 8, 2]]); });
    // lance with the same grudge at the end
    const lance = (x, yy, rot) => p.with({ x, y: yy, rot }, () => { p.limb(0, 34, 0, -36, 2, 2.4, shell, { bevel: 1.8, sheen: .7 }); strokes(p, shell, 4, [[[0, -34], [-9, -46]], [[0, -34], [9, -46]]], { bevel: 2.4, sheen: .7 }); spikes(p, '#ff6a4a', [[-8, -44, -14, -58, 7], [8, -44, 14, -58, 7]], { bevel: 2, sheen: .6 }); shape(p, teal, 'M-4 -30 H4 V-24 H-4Z', { bevel: 1.6 }); });
    if (A) { joint(p, [68, 50], [88, 56], [96, 48], 5, 4.4, 3.6, teal, { bevel: 3, sheen: .5, dark: .1 }); lance(94, 50, -2.55); hand(p, 97, 46, 1.2, .9, shell, { splay: .3, len: .7 }); joint(p, [44, 50], [26, 56], [22, 48], 5.4, 4.6, 4, teal, { bevel: 3, sheen: .5 }); sh(20, 50, 1.12, -.12); }
    else { joint(p, [69, 50 + y], [86, 60 + y], [92, 70 + y], 5, 4.4, 3.6, teal, { bevel: 3, sheen: .5, dark: .1 }); lance(94, 76 + y, .06); hand(p, 93, 70 + y, .2, .9, shell, { splay: .3, len: .7 }); joint(p, [43, 50 + y], [28, 60 + y], [26, 70 + y], 5.4, 4.6, 4, teal, { bevel: 3, sheen: .5 }); sh(24, 74 + y, 1, .06); }
  }

  /* Came down to operate. The patient has been very patient. */
  function surgeon(p, o) {
    const A = o.att, coat = '#5fb0a0', dc = '#2f6a6c', apron = '#efe6d2', blood = '#b81f36', skin = '#d8c4b4', steel = '#c8d2de', glove = '#c0503f', y = o.b, cx = 56;
    shape(p, '#4a3a50', 'M36 116 Q36 106 46 105 L54 108 V116Z M60 116 V108 L68 105 Q78 106 80 116Z', { bevel: 3, sheen: .5 }); shape(p, '#5a5470', 'M42 84 H55 L53 108 H42Z M60 84 H73 L74 108 H62Z', { bevel: 4, tex: T.cloth });
    // extra arms, sewn on for the long operations
    const S = A ? [[[74, 50], [96, 46], [104, 30]], [[72, 58], [94, 70], [106, 62]]] : [[[74, 52 + y], [92, 60 + y], [98, 46 + y]], [[72, 60 + y], [90, 76 + y], [96, 88 + y]]]; S.forEach((l, i) => { joint(p, ...l, 6, 5, 3.6, i ? skin : coat, { bevel: 4, tex: T.cloth, dark: .12 }); });
    // syringe in one, bone saw in the other
    p.with({ x: S[0][2][0], y: S[0][2][1] - 4, rot: A ? .35 : .1 }, () => { shape(p, '#bfe8dc', 'M-4 -8 H4 V-26 H-4Z', { bevel: 2, sheen: .9 }); shape(p, '#a8e03a', 'M-3 -9 H3 V-19 H-3Z', { bevel: 1 }); p.glow(0, -14, .6, '#c8f04a', 9); strokes(p, steel, 1.4, [[[0, -26], [0, -39]]], { bevel: 0.8, sheen: .8 }); shape(p, steel, 'M-7 -8 H7 V-5 H-7Z M-1 -5 H1 V4 H-1Z M-5 3 H5 V6 H-5Z', { bevel: 1, sheen: .8 }); }); hand(p, S[0][2][0], S[0][2][1], 3.2, .95, glove, { splay: .4, len: .75 });
    p.with({ x: S[1][2][0], y: S[1][2][1], rot: A ? 1.1 : 2.8 }, () => { shape(p, '#a87844', 'M-4 -6 H4 V8 H-4Z', { bevel: 2, tex: T.wood }); shape(p, steel, 'M-5 -6 H5 L4 -34 H-5Z', { bevel: 1.8, sheen: .9 }); const t = []; for (let i = 0; i < 7; i++) t.push([-5, -9 - i * 3.6, -9, -9 - i * 3.6, 3.6]); spikes(p, steel, t, { bevel: 0.6, sheen: .8 }); ovals(p, blood, [[-3, -28, 3, 5], [0, -16, 3, 3]], DETAIL); }); hand(p, S[1][2][0], S[1][2][1] - 3, A ? -.7 : .1, .95, glove, { splay: .3, len: .7 });
    p.with({ y }, () => {
      shape(p, coat, 'M34 46 Q56 36 78 46 L78 66 L86 98 L74 94 L38 94 L28 98 L34 66Z', { bevel: 11, tex: T.cloth }); creases(p, dc, 1.6, [[[36, 66], [33, 94]], [[77, 66], [80, 94]]]);
      // apron, telling its own story
      shape(p, apron, 'M42 44 H70 L72 62 L78 102 Q56 110 36 102 L41 62Z', { bevel: 7, tex: T.cloth }); shape(p, blood, 'M50 62 Q60 56 68 64 Q74 72 68 78 L70 90 L66 82 L62 98 L58 82 L52 88 L51 76 Q44 70 50 62Z', DETAIL); ovals(p, blood, [[44, 90, 3, 2.4], [46, 52, 2, 1.6], [72, 96, 3, 2], [40, 98, 2, 2]], DETAIL); hand(p, 47, 72, -.6, .8, blood, { splay: 1, len: .8 }); strokes(p, '#a08a7a', 1.8, [[[42, 44], [46, 38]], [[70, 44], [66, 38]], [[40, 66], [56, 70], [73, 66]]], { bevel: 1 });
      // pocket of tools
      shape(p, '#d8cab0', 'M52 86 H72 V97 H52Z', { bevel: 1.4 }); strokes(p, steel, 1.8, [[[56, 88], [55, 79]], [[61, 88], [62, 77]], [[67, 88], [69, 80]]], { bevel: 1, sheen: .9 });
    });
    // head: masked, lamped, stitched on slightly to one side
    p.with({ x: A ? 55 : 54, y: (A ? 25 : 26) + y, rot: A ? .16 : o.alt ? -.05 : .09 }, () => {
      const j = A ? 8 : 0; shape(p, skin, 'M-6 8 H6 V20 H-6Z', { bevel: 2, dark: .25 }); shape(p, skin, `M-14 -4 C-15 -16 -8 -21 0 -21 C8 -21 15 -16 14 -4 C14 8 8 ${16 + j} 0 ${17 + j} C-8 ${16 + j} -14 8 -14 -4Z`, { bevel: 8, tex: T.skin }); creases(p, blood, 1.2, [[[-13, -10], [-4, -12], [2, -18]]]); creases(p, INK, 1, [[[-11, -13], [-10, -8]], [[-7, -14], [-6, -9]], [[-3, -15], [-2, -10]]]);
      if (A) { // the mask has teeth marks from the inside
        shape(p, '#4d0f20', 'M-9 3 H9 C10 16 6 23 0 24 C-6 23 -10 16 -9 3Z', { bevel: 0 }); teeth(p, -8, 3, 8, 3, 7, 5, '#fff6e0', FLAT); teeth(p, -6, 22, 6, 22, 5, -5, '#fff6e0', FLAT); shape(p, '#a8d8cc', 'M-13 0 L-9 2 L-11 14 L-16 20 L-18 10Z M13 0 L9 2 L11 14 L17 21 L19 10Z', { bevel: 1.8, tex: T.cloth }); }
      else { shape(p, '#a8d8cc', 'M-13 1 Q0 -3 13 1 L10 13 Q0 20 -10 13Z', { bevel: 5, tex: T.cloth }); creases(p, '#5a9a98', 1.2, [[[-12, 5], [0, 3], [12, 5]], [[-11, 9], [0, 8], [11, 9]]]); creases(p, blood, 1.8, [[[-6, 10], [-2, 12], [3, 11], [7, 9]]]); }
      ovals(p, INK, [[-6, -4, 4.6, 3.6], [6, -4, 4.6, 3.6]], { bevel: 0 }); eye(p, -6, -4, 2, '#ffe45a', o.alt, 8); eye(p, 6, -4, 2, '#ffe45a', false, 8);
      shape(p, coat, 'M-15 -8 C-17 -22 -8 -28 0 -28 C8 -28 17 -22 15 -8 Q0 -16 -15 -8Z', { bevel: 6, tex: T.cloth }); creases(p, dc, 1.2, [[[-10, -14], [-6, -22]], [[10, -14], [6, -22]]]);
      // head mirror
      strokes(p, '#4a3a50', 2.4, [[[-15, -10], [0, -17], [15, -10]]], { bevel: 1.2 }); ovals(p, '#e6b440', [[3, -18, 8, 8]], { bevel: 2, sheen: .8 }); ovals(p, '#dff0f8', [[3, -18, 6, 6]], { bevel: 3, sheen: 1 }); ovals(p, INK, [[3, -18, 1.8, 1.8]], { bevel: 0 }); p.glow(1, -20, 1.2, '#ffffff', A ? 12 : 5);
    });
    // near arms: cleaver up, tongs ready
    if (A) { joint(p, [36, 50], [16, 48], [14, 30], 6.6, 5.6, 4.4, coat, { bevel: 4, tex: T.cloth }); p.with({ x: 14, y: 26, rot: -.2 }, () => { shape(p, '#a87844', 'M-2.6 -4 H2.6 V10 H-2.6Z', { bevel: 1.8 }); shape(p, steel, 'M-4 -4 H4 L16 -8 L18 -30 L-4 -28Z', { bevel: 3, sheen: .9 }); shape(p, blood, 'M10 -6 L16 -8 L18 -30 L14 -26 L12 -16Z', DETAIL); ovals(p, INK, [[12, -26, 1.6, 1.6]], { bevel: 0 }); }); hand(p, 14, 30, 3, 1.1, glove, { splay: .3, len: .7, flip: 1 }); }
    else { joint(p, [36, 50 + y], [20, 64 + y], [22, 78 + y], 6.6, 5.6, 4.4, coat, { bevel: 4, tex: T.cloth }); p.with({ x: 22, y: 84 + y, rot: 2.9 }, () => { shape(p, '#a87844', 'M-2.6 -4 H2.6 V8 H-2.6Z', { bevel: 1.8 }); shape(p, steel, 'M-4 -4 H4 L14 -7 L16 -26 L-4 -24Z', { bevel: 3, sheen: .9 }); shape(p, blood, 'M9 -5 L14 -7 L16 -26 L12 -22 L11 -14Z', DETAIL); }); hand(p, 22, 79 + y, .1, 1.1, glove, { splay: .3, len: .7 }); dots(p, blood, [[14, 108, 2, 3]], FLAT); }
  }

  /* Boss. The first one is upstairs, asking after you. */
  function secondheart(p, o) {
    const A = o.att, red = '#c8283c', dr = '#7a1430', blue = '#3a62b8', bone = '#f0e2c0', gold = '#ffb84a', y = o.b, sq = A ? 1.05 : o.alt ? 1.035 : 1, cx = 94;
    // legs of vein
    for (const [l, c, d] of [[[[70, 138], [48, 146], [38, 164], [22, 180]], blue, 0], [[[118, 138], [142, 146], [150, 164], [168, 180]], red, .15], [[[82, 142], [74, 160], [80, 172], [66, 183]], red, 0], [[[106, 142], [114, 160], [108, 172], [124, 183]], blue, .1]]) { p.tube(l, 12, 4, c, { bevel: 8, sheen: .6, dark: d }); const e = l[3]; tubes(p, c, 3.6, 1.2, [[[e[0], e[1] - 3], [e[0] - 9, e[1] - 1], [e[0] - 17, e[1] + 2]], [[e[0], e[1] - 3], [e[0] + 9, e[1] - 1], [e[0] + 17, e[1] + 2]]], { bevel: 2.4, sheen: .5, dark: d }); }
    // great vessels: chimneys, some of them singing
    const ves = (pts, r1, r2, c, d) => { p.tube(pts, r1, r2, c, { bevel: 8, sheen: .6, dark: d }); const e = pts[pts.length - 1]; p.with({ x: e[0], y: e[1], rot: Math.atan2(e[1] - pts[pts.length - 2][1], e[0] - pts[pts.length - 2][0]) + 1.571 }, () => { p.ellipse(0, 0, r2 + 3, 5.4, c, { bevel: 2.4, sheen: .7, light: .15 }); p.ellipse(0, -.6, r2 - .6, 3, '#28061a', { bevel: 0 }); }); };
    ves([[126, 52 + y], [140, 34 + y], [158, 32 + y], [168, 20 + y]], 11, 8, blue, .15); ves([[70, 50 + y], [56, 34 + y], [40, 34 + y], [30, 22 + y]], 11, 8, blue, 0); ves([[88, 50 + y], [84, 26 + y], [96, 12 + y], [116, 16 + y], [124, 6 + y]], 14, 9, red, .05); ves([[104, 48 + y], [106, 34 + y], [100, 22 + y]], 9, 7, '#a83a8a', 0); ves([[78, 48 + y], [72, 30 + y], [68, 14 + y]], 8, 7, red, .05);
    // arms: two arteries with ideas
    const arm = (l, c, d) => { p.tube(l.slice(0, 4), 10, 6, c, { bevel: 6, sheen: .6, dark: d }); const e = l[3]; hand(p, e[0], e[1], l[4], 1.9, c, { splay: A ? 1.4 : .8, claw: bone, dark: d, flip: e[0] < cx }); };
    arm(A ? [[134, 88], [160, 92], [174, 72], [170, 50], 3.1] : [[134, 90 + y], [158, 100 + y], [168, 118 + y], [162, 134 + y], .1], blue, .1);
    p.with({ y, sx: sq, sy: sq, ox: 94, oy: 96 }, () => {
      // the muscle, hung a little askew like the real ones
      shape(p, red, 'M88 46 C70 34 44 44 40 70 C36 98 56 124 84 146 Q94 152 102 144 C128 126 150 98 146 72 C142 44 112 36 96 50Z', { bevel: 26, sheen: .55, tex: T.skin });
      wash(p, dr, 'M96 50 C104 70 92 92 98 112 C102 128 98 138 92 148 L104 144 C130 126 150 98 146 72 C142 50 118 40 96 50Z', .28); shape(p, '#f0d080', 'M86 48 C96 58 110 60 124 52 C120 66 108 68 100 64 C94 78 90 70 90 62 C80 64 70 60 66 54 C74 56 82 54 86 48Z', { bevel: 3, sheen: .4 });
      // coronary tree
      strokes(p, blue, 3.4, [[[96, 62], [102, 82], [96, 104], [100, 126], [94, 142]], [[101, 78], [116, 88], [122, 104]], [[97, 102], [84, 112], [76, 122]], [[99, 118], [110, 124]]], { bevel: 2, sheen: .6, clip: true }); strokes(p, '#f0586a', 2.6, [[[58, 58], [52, 76], [60, 94], [56, 104]], [[53, 74], [66, 80]], [[134, 62], [138, 78], [130, 94]], [[60, 92], [72, 98]]], { bevel: 1.6, sheen: .6, clip: true });
      // sutures: this is not the first time it has been put back
      creases(p, INK, 1.6, [[[118, 58], [128, 72], [134, 88]]]); creases(p, bone, 1.4, [[[116, 64], [124, 60]], [[121, 71], [130, 67]], [[126, 79], [135, 74]], [[129, 87], [138, 84]]]);
      // eyes, one in each chamber
      const ey = A ? 74 : 78; for (const [x, r] of [[72, 11], [116, 10]]) { ovals(p, '#3a0820', [[x, ey, r + 3, r + 1.4]], { bevel: 0 }); ovals(p, '#fbeedc', [[x, ey, r, r * .9]], { bevel: 6, sheen: .7 }); creases(p, '#d8344e', 1, [[[x - r, ey + 2], [x - r * .4, ey + 1]], [[x + r, ey - 2], [x + r * .4, ey - 1]], [[x - 3, ey + r], [x - 2, ey + r * .4]]]); shape(p, red, o.alt ? `M${x - r - 4} ${ey + 3} Q${x} ${ey - r * 1.9} ${x + r + 4} ${ey + 3} Q${x} ${ey - 1} ${x - r - 4} ${ey + 3}Z` : x < cx ? `M${x - r - 4} ${ey - 8} L${x + r + 4} ${ey - 1} L${x + r + 1} ${ey - 12} Q${x} ${ey - 18} ${x - r - 4} ${ey - 8}Z` : `M${x + r + 4} ${ey - 8} L${x - r - 4} ${ey - 1} L${x - r - 1} ${ey - 12} Q${x} ${ey - 18} ${x + r + 4} ${ey - 8}Z`, { bevel: 3, sheen: .5 }); p.glow(x, ey + (o.alt ? 5 : 1.6), o.alt ? 2 : 4.4, gold, 16); p.glowPath('#3a0820', c => c.ellipse(x, ey + (o.alt ? 5 : 1.6), 1.4, o.alt ? 1.4 : 4, 0, 0, 7)); }
      // mouth: a valve with teeth
      if (A) { shape(p, '#4d0820', 'M64 102 Q92 86 124 100 C122 124 108 140 94 142 C78 138 64 122 64 102Z', { bevel: 4 }); halo(p, 94, 118, 30, gold, .8); p.glow(94, 118, 7, gold, 16); const t = []; for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283, cxx = 94, cyy = 117, rx = 29, ry = 21; t.push([cxx + Math.cos(a) * rx, cyy + Math.sin(a) * ry, cxx + Math.cos(a) * rx * .5, cyy + Math.sin(a) * ry * .5, 8]); } spikes(p, bone, t, { bevel: 1.8 }); }
      else { shape(p, '#4d0820', 'M68 104 Q82 112 95 107 Q108 112 122 102 Q116 122 96 124 Q76 122 68 104Z', { bevel: 1 }); teeth(p, 72, 107, 94, 110, 5, 8, bone, { bevel: 1.4 }); teeth(p, 97, 110, 119, 105, 5, 8, bone, { bevel: 1.4 }); teeth(p, 80, 121, 111, 121, 5, -6, bone, { bevel: 1.2 }); }
    });
    // the ribcage it left in, still wearing it
    p.with({ y }, () => { const o2 = A ? 13 : o.alt ? 3 : 0; p.mirror(cx, (q, s) => { for (let i = 0; i < 4; i++) { const yy = 60 + i * 21, w = [54, 58, 52, 40][i]; p.tube([[94 + w * .72, yy - 13], [94 + w + 6 + o2, yy - 3], [94 + w + 2 + o2, yy + 11], [94 + w * .58 + o2 * 1.5, yy + 15 + (A ? -4 : 0)]], 4.6, 2.4, bone, { bevel: 3, tex: T.bone, dark: s < 0 ? 0 : .12 }); } }); });
    arm(A ? [[54, 88], [28, 92], [16, 72], [20, 50], 3.1] : [[54, 90 + y], [30, 100 + y], [20, 118 + y], [28, 134 + y], -.1], red, 0);
    if (A) { for (const [x, yy, k] of [[124, -3, 1], [68, 5, 1], [168, 11, 1], [30, 13, -1]]) { ovals(p, '#d8344e', [[x + 3 * k, yy - 1, 3, 4], [x + 9 * k, yy + 3, 2.4, 2.4], [x - 5, yy - 4, 2, 2.4]], { bevel: 1.6, sheen: .9 }); } p.glowPath(gold, c => { c.lineWidth = 1.4; for (const [r, n] of [[74, 10], [84, 12]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r; c.moveTo(94 + Math.cos(a) * r, 92 + Math.sin(a) * r); c.arc(94, 92, r, a, a + 2.6 / n); } c.stroke(); return 'stroked'; }); }
    else ovals(p, '#d8344e', [[124, 2 + y * 2, 2.4, 2.4], [70, 10, 2, 2]], { bevel: 1.4, sheen: .9 });
  }

  def('loosenerve', 124, 124, 1.03, '#a0a8f8', loosenerve, 10, 8);
  def('gallbag', 134, 127, 1.124, '#a0d0c0', gallbag, 14, 9);
  def('antibody', 126, 136, 1.16, '#a0a8f0', antibody, 20, 6);
  def('surgeon', 152, 130, 1.21, '#a0b0f0', surgeon, 13, 8);
  def('secondheart', 194, 201, 1.333, '#b080e8', secondheart, 15, 3);

  /* ================= biome 7: The Black Court ================= */

  /* He has been told he may stop when somebody laughs. */
  function jester(p, o) {
    const A = o.att, red = '#d8323e', green = '#2f9a62', gold = '#f0b83a', white = '#f4ead8', y = o.b * 1.4, cx = 56;
    const pied = (path, bv) => { shape(p, red, path, { bevel: bv, tex: T.cloth }); };
    // legs: one hop, always
    const L = A ? [[[50, 76], [34, 74], [26, 90]], [[62, 76], [76, 88], [70, 108]]] : [[[50, 78], [40, 92], [48, 110]], [[62, 78], [78, 86], [64, 98]]];
    joint(p, ...L[0], 6.4, 5.4, 3.6, green, { bevel: 4, tex: T.cloth }); joint(p, ...L[1], 6.4, 5.4, 3.6, red, { bevel: 4, tex: T.cloth, dark: .08 }); for (const [q, c, s] of [[L[0][2], red, -1], [L[1][2], green, A ? 1 : -1]]) { p.tube([[q[0], q[1]], [q[0] + s * 8, q[1] + 4], [q[0] + s * 17, q[1] + 1], [q[0] + s * 17, q[1] - 6]], 4.4, 1.8, c, { bevel: 3, tex: T.cloth }); ovals(p, gold, [[q[0] + s * 17, q[1] - 8, 2.8, 2.8]], { bevel: 1.8, sheen: .8 }); }
    // tail he forgets to tuck in
    p.tube([[58, 78], [78, 74], [92, 84], [100, 72 - y]], 3.4, 1.4, '#a8323e', { bevel: 2 }); spikes(p, '#a8323e', [[100, 76 - y, 103, 62 - y, 9]], { bevel: 2 });
    p.with({ y, rot: A ? .1 : -.05, ox: 56, oy: 78 }, () => {
      // motley: two halves, dagged hem
      pied('M40 46 Q56 38 72 46 L74 64 L80 82 L72 78 L66 88 L59 79 L52 89 L46 79 L36 84 L38 64Z', 9); shape(p, green, 'M56 40 Q66 41 72 46 L74 64 L80 82 L72 78 L66 88 L59 79 L56 84Z', { bevel: 6, clip: true, tex: T.cloth });
      part(p, gold, c => { for (const [x, yy] of [[48, 56], [48, 70], [64, 56], [64, 70], [56, 63]]) { c.moveTo(x, yy - 5); c.lineTo(x + 4, yy); c.lineTo(x, yy + 5); c.lineTo(x - 4, yy); c.closePath(); } }, { bevel: 1.2, sheen: .5 }); for (const [x, yy] of [[36, 85], [52, 91], [66, 90], [80, 84]]) ovals(p, gold, [[x, yy, 2.4, 2.4]], { bevel: 1.6, sheen: .8 });
      // ruff
      const r = []; for (let i = 0; i < 11; i++) { const a = i / 10 * 3.14; r.push([56, 42, 56 - Math.cos(a) * 22, 43 + Math.sin(a) * 11, 8]); } spikes(p, white, r, { bevel: 1.8, tex: T.cloth });
    });
    // head
    p.with({ x: A ? 58 : 55, y: (A ? 24 : 28) + y, rot: A ? -.24 : o.alt ? .1 : .18 }, () => {
      const j = A ? 9 : 0;
      // cap: three horns with bells
      const w = o.alt ? 3 : 0; p.tube([[-10, -14], [-24, -26], [-38, -20 + w], [-40, -6 + w]], 8, 2.4, red, { bevel: 5, tex: T.cloth }); p.tube([[10, -14], [24, -26], [38, -20 - w], [41, -4 - w]], 8, 2.4, green, { bevel: 5, tex: T.cloth, dark: .05 }); p.tube([[0, -16], [2, -32], [14, -40 + w], [24, -34 + w]], 7, 2.4, gold, { bevel: 5, tex: T.cloth }); ovals(p, gold, [[-40, -3 + w, 3.6, 3.6], [41, -1 - w, 3.6, 3.6], [26, -31 + w, 3.6, 3.6]], { bevel: 2.4, sheen: .9 }); dots(p, INK, [[-41, -2 + w, 3, 1], [40, 0 - w, 3, 1], [25, -30 + w, 3, 1]]);
      shape(p, white, `M-16 -5 C-17 -15 -8 -18 0 -18 C8 -18 17 -15 16 -5 C16 6 10 ${14 + j} 0 ${17 + j} C-10 ${14 + j} -16 6 -16 -5Z`, { bevel: 8 });
      shape(p, red, 'M-17 -7 C-17 -21 -8 -24 0 -24 L0 -12 Q-8 -12 -17 -7Z', { bevel: 4, tex: T.cloth }); shape(p, green, 'M17 -7 C17 -21 8 -24 0 -24 L0 -12 Q8 -12 17 -7Z', { bevel: 4, tex: T.cloth });
      // paint: a diamond, a tear, a grin wider than advised
      shape(p, INK, 'M-7 -12 L-3 -4 L-7 6 L-11 -4Z M7 -12 L11 -4 L7 6 L3 -4Z', { bevel: 0 }); eye(p, -7, -4, 2.2, '#ffc83a', o.alt, 9); eye(p, 7, -4, 2.2, '#ffc83a', false, 9); shape(p, '#3a72d8', 'M8 6 L10 11 Q8 14 6 11Z', { bevel: 0.8 }); ovals(p, red, [[0, 2, 3, 2.8]], { bevel: 2, sheen: .8 });
      if (A) { shape(p, red, 'M-15 3 Q0 9 15 3 C16 16 9 26 0 27 C-9 26 -16 16 -15 3Z', { bevel: 1.4 }); shape(p, '#30081a', 'M-12 6 Q0 11 12 6 C12 16 7 23 0 24 C-7 23 -12 16 -12 6Z', { bevel: 0 }); teeth(p, -11, 7, 11, 7, 9, 5, '#fff6e0', FLAT); teeth(p, -8, 21, 8, 21, 6, -5, '#fff6e0', FLAT); }
      else { shape(p, red, 'M-15 3 Q-8 9 0 9 Q8 9 15 3 Q10 15 0 15 Q-10 15 -15 3Z', { bevel: 1 }); teeth(p, -10, 8, 10, 8, 8, 4, '#fff6e0', FLAT); }
    });
    // marotte: a smaller him, on a stick, who gets the good lines
    const mar = (x, yy, r, k) => p.with({ x, y: yy, rot: r, sx: k, sy: k }, () => { p.limb(0, 26, 0, -8, 2, 2, '#a87844', { bevel: 1.6, tex: T.wood }); spikes(p, white, [[0, -6, -9, 1, 6], [0, -6, 0, 3, 6], [0, -6, 9, 1, 6]], { bevel: 1.4 }); p.tube([[-4, -18], [-12, -24], [-16, -14]], 4, 1.6, green, { bevel: 2.4 }); p.tube([[4, -18], [12, -24], [16, -14]], 4, 1.6, red, { bevel: 2.4 }); ovals(p, gold, [[-16, -12, 2.4, 2.4], [16, -12, 2.4, 2.4]], { bevel: 1.4, sheen: .8 }); p.with({ y: -12, sx: .62, sy: .62 }, () => skull(p, { color: white, open: A ? 7 : 2 })); shape(p, gold, 'M-8 -17 Q0 -25 8 -17 L6 -15 Q0 -19 -6 -15Z', { bevel: 1.4 }); eye(p, -3, -12, 1.2, '#ffc83a', false, 5); eye(p, 3, -12, 1.2, '#ffc83a', false, 5); });
    if (A) { joint(p, [40, 50], [20, 52], [12, 40], 6, 5, 3.6, green, { bevel: 4, tex: T.cloth }); mar(12, 26, -.3, 1.15); hand(p, 12, 40, 3, .95, white, { splay: .3, len: .7 }); joint(p, [72, 50], [92, 48], [100, 36], 6, 5, 3.6, red, { bevel: 4, tex: T.cloth, dark: .06 }); hand(p, 100, 36, -2.9, 1.1, white, { splay: 1.4, flip: 1 }); for (const [x, yy, a] of [[96, 14, .4], [108, 20, 1.1], [104, 6, -.2]]) p.with({ x, y: yy, rot: a }, () => { shape(p, white, 'M-5 -7 H5 V7 H-5Z', { bevel: 1 }); shape(p, red, 'M0 5 L-3 0 L-1 -3 L0 -1 L1 -3 L3 0Z', { bevel: 0 }); }); }
    else { joint(p, [40, 50 + y], [24, 60 + y], [20, 48 + y], 6, 5, 3.6, green, { bevel: 4, tex: T.cloth }); mar(19, 38 + y, o.alt ? .14 : -.1, 1); hand(p, 20, 48 + y, 3.1, .95, white, { splay: .3, len: .7 }); joint(p, [72, 50 + y], [88, 60 + y], [80, 72 + y], 6, 5, 3.6, red, { bevel: 4, tex: T.cloth, dark: .06 }); hand(p, 80, 72 + y, 1.1, .95, white, { splay: .6, flip: 1 }); }
  }

  /* A steady job, indoors, with somebody new every day. */
  function axeman(p, o) {
    const A = o.att, skin = '#c88a74', hood = '#a82a34', dh = '#661828', leather = '#6a4a48', gold = '#f0b83a', steel = '#b8c0cc', y = o.b, cx = 62;
    joint(p, [48, 88], [A ? 38 : 44, 100], [A ? 34 : 44, 116], 12, 10, 8, '#6f7a4a', { bevel: 7, tex: T.cloth }); joint(p, [78, 88], [A ? 90 : 84, 100], [A ? 92 : 84, 116], 12, 10, 8, '#6f7a4a', { bevel: 7, tex: T.cloth, dark: .15 }); for (const [x, d] of A ? [[32, 0], [94, .1]] : [[42, 0], [86, .1]]) shape(p, '#4a3440', `M${x - 12} 126 Q${x - 11} 112 ${x} 112 Q${x + 11} 112 ${x + 12} 126Z`, { bevel: 4, sheen: .5, dark: d });
    p.with({ y }, () => {
      // belly first
      shape(p, skin, 'M32 44 Q62 28 94 44 C100 62 100 84 90 96 Q62 108 34 96 C26 84 26 62 32 44Z', { bevel: 20, tex: T.skin }); creases(p, '#8a4a48', 1.6, [[[42, 58], [54, 64], [62, 60]], [[84, 58], [72, 64], [62, 60]], [[62, 62], [62, 72]]]); creases(p, '#e8b8a0', 1.4, [[[78, 48], [88, 58]], [[76, 52], [84, 60]], [[42, 74], [50, 80]]]);
      // tally: tattooed, running out of stomach
      const t = []; for (let r = 0; r < 2; r++) for (let g = 0; g < 3; g++) { const x = 44 + g * 14, yy = 71 + r * 8; for (let i = 0; i < 4; i++) t.push([[x + i * 2.4, yy], [x + i * 2.4, yy + 5]]); t.push([[x - 1.4, yy + 5], [x + 8.6, yy]]); } creases(p, '#4a3a68', 1, t);
      // apron strap, belt, trophies
      strokes(p, leather, 5, [[[36, 44], [62, 66], [92, 92]]], { bevel: 2.4, tex: T.skin }); dots(p, gold, [[46, 52, 2], [56, 61, 2], [70, 73, 2], [80, 82, 2]]); shape(p, leather, 'M30 88 Q62 102 94 88 L98 114 L86 110 L76 118 L62 111 L48 118 L38 110 L26 114Z', { bevel: 6, tex: T.skin }); shape(p, '#4a3038', 'M30 86 Q62 100 94 86 V93 Q62 107 30 93Z', { bevel: 2 }); shape(p, gold, 'M53 93 H71 V106 H53Z M57 97 V102 H67 V97Z', { bevel: 2, sheen: .8 });
      // a crown on the belt, one careful owner
      p.with({ x: 86, y: 101, rot: .2 }, () => { shape(p, gold, 'M-9 4 L-10 -7 L-5 -2 L0 -9 L5 -2 L10 -7 L9 4Z', { bevel: 2, sheen: .8 }); ovals(p, '#2f9a62', [[0, 0, 2, 2]], { bevel: 1, sheen: .9 }); }); p.with({ x: 36, y: 103, sx: .55, sy: .55, rot: -.15 }, () => skull(p, { color: '#e8d8b8' }));
    });
    // axe
    const axe = (x, yy, r, k) => p.with({ x, y: yy, rot: r, sx: k, sy: k }, () => { p.limb(0, 62, 0, -34, 3, 3.4, '#8a5a34', { bevel: 2.4, tex: T.wood }); shape(p, steel, 'M-4 -34 C-16 -40 -26 -40 -36 -46 C-42 -26 -42 -14 -34 2 C-26 -6 -16 -8 -4 -8Z', { bevel: 6, sheen: .9 }); shape(p, '#e8eef4', 'M-36 -46 C-42 -26 -42 -14 -34 2 L-31 -3 C-37 -16 -37 -26 -32 -42Z', { bevel: 1.6, sheen: 1 }); shape(p, '#c02238', 'M-36 -40 C-41 -26 -41 -16 -35 -2 L-28 -8 L-32 -14 L-26 -20 L-33 -27Z', DETAIL); shape(p, steel, 'M4 -30 L16 -26 L16 -14 L4 -12Z', { bevel: 3, sheen: .8 }); strokes(p, gold, 2, [[[-14, -34], [-18, -22], [-14, -10]]], { bevel: 1, sheen: .6 }); spikes(p, steel, [[0, -34, 0, -48, 8]], { bevel: 2, sheen: .9 }); });
    if (A) { axe(75, 11, 1.72, 1); }
    // hood: seen from the front, a neck hole, no neck worth mentioning
    p.with({ x: 63, y: (A ? 32 : 34) + y, rot: A ? .08 : o.alt ? .03 : -.05 }, () => {
      shape(p, dh, 'M-30 18 Q-22 8 0 8 Q22 8 30 18 L24 28 L14 22 L6 32 L-4 22 L-14 30 L-22 20Z', { bevel: 4, tex: T.cloth }); shape(p, hood, 'M-17 16 C-22 -2 -18 -18 -8 -22 Q0 -25 9 -22 C19 -18 22 -2 17 16 Q0 24 -17 16Z', { bevel: 11, tex: T.cloth }); shape(p, hood, 'M4 -22 C10 -34 22 -32 26 -22 C24 -24 18 -24 14 -18Z', { bevel: 3, tex: T.cloth }); creases(p, dh, 1.6, [[[-14, 6], [-10, 14]], [[14, 6], [10, 14]], [[0, -20], [-2, -12]]]); creases(p, gold, 1.4, [[[-4, -18], [3, -16]], [[-4, -14], [2, -12]]]);
      shape(p, INK, 'M-14 -7 L-3 -3 L-4 3 L-13 1Z M14 -7 L3 -3 L4 3 L13 1Z', { bevel: 0 }); eye(p, -8, -2, 2.4, '#ffc83a', o.alt, 10); eye(p, 8, -2, 2.4, '#ffc83a', o.alt, 10);
      if (A) { shape(p, '#30081a', 'M-9 7 H9 L7 18 H-7Z', { bevel: 0 }); teeth(p, -8, 7, 8, 7, 5, 5, '#f0e0b8', FLAT); teeth(p, -6, 18, 6, 18, 4, -4, '#f0e0b8', FLAT); } else { shape(p, '#30081a', 'M-9 9 Q0 6 9 9 L7 14 Q0 12 -7 14Z', { bevel: 0 }); teeth(p, -7, 9, 7, 9, 5, 3.4, '#f0e0b8', FLAT); }
    });
    if (A) { joint(p, [34, 50], [16, 38], [33, 15], 13, 11, 8, skin, { bevel: 7, tex: T.skin }); joint(p, [92, 50], [111, 39], [83, 20], 13, 11, 8, skin, { bevel: 7, tex: T.skin, dark: .1 }); for (const [a, b] of [[24, 27], [98, 30]]) p.with({ x: a, y: b, rot: a < 60 ? .7 : -.9 }, () => shape(p, leather, 'M-10 -5 H10 V5 H-10Z', { bevel: 2.4, tex: T.skin })); K.grip(p, 33, 6, 1.72, 1.4, '#4a3440'); K.grip(p, 75, 12, 1.72, 1.4, '#4a3440'); }
    else { axe(24, 62 + y, .06, 1.02); joint(p, [35, 50 + y], [16, 62 + y], [24, 78 + y], 13, 11, 8, skin, { bevel: 7, tex: T.skin }); p.with({ x: 20, y: 72 + y, rot: -.4 }, () => shape(p, leather, 'M-10 -5 H10 V5 H-10Z', { bevel: 2.4, tex: T.skin })); hand(p, 24, 80 + y, -.3, 1.5, '#4a3440', { splay: .3, len: .65 }); joint(p, [92, 50 + y], [112, 64 + y], [104, 84 + y], 13, 11, 8, skin, { bevel: 7, tex: T.skin, dark: .1 }); p.with({ x: 107, y: 77 + y, rot: .3 }, () => shape(p, leather, 'M-10 -5 H10 V5 H-10Z', { bevel: 2.4, tex: T.skin })); hand(p, 103, 86 + y, .1, 1.5, '#4a3440', { splay: .7, len: .8 }); }
  }

  /* Can only go forwards. Has been told what happens at the other side. */
  function pawn(p, o) {
    const A = o.att, iv = '#f0e2c4', di = '#a88a68', red = '#c82c3c', steel = '#c0c8d4', y = o.b, cx = 44;
    // turned base, hopping
    p.with({ y: A ? -3 : 0, rot: A ? .12 : o.alt ? .03 : 0, ox: 44, oy: 100 }, () => {
      shape(p, red, 'M20 100 V94 Q44 88 68 94 V100 Q44 105 20 100Z', { bevel: 3, tex: T.cloth }); shape(p, iv, 'M22 95 Q20 86 27 84 H61 Q68 86 66 95 Q44 101 22 95Z', { bevel: 5, sheen: .7 }); creases(p, di, 1.4, [[[23, 90], [44, 94], [65, 90]]]);
      p.with({ y }, () => {
        // spine of the piece, with a tabard over it
        shape(p, iv, 'M28 85 C38 74 36 62 34 46 H54 C52 62 50 74 60 85Z', { bevel: 9, sheen: .7 }); shape(p, red, 'M30 46 H58 L56 64 L60 82 L52 78 L48 86 L43 78 L37 85 L34 78 L28 81 L32 64Z', { bevel: 5, tex: T.cloth }); shape(p, '#f0b83a', 'M44 52 L47 58 L53 59 L49 63 L50 70 L44 66 L38 70 L39 63 L35 59 L41 58Z', { bevel: 1.6, sheen: .6 }); shape(p, '#4a3038', 'M31 68 Q44 74 57 68 V72 Q44 78 31 72Z', { bevel: 1.4 }); creases(p, di, 1.2, [[[38, 84], [40, 78]], [[55, 84], [52, 79]]]);
        // collar disc
        shape(p, iv, 'M22 46 Q22 40 30 39 H58 Q66 40 66 46 Q44 54 22 46Z', { bevel: 4, sheen: .8 }); creases(p, di, 1.2, [[[24, 45], [44, 50], [64, 45]]]);
      });
    });
    // head: a ball that wants a face and has been issued one; helmet two sizes up
    p.with({ x: A ? 49 : 44, y: (A ? 23 : 25) + y, rot: A ? .16 : o.alt ? -.06 : .05 }, () => {
      const j = A ? 5 : 0; shape(p, iv, `M-16 -2 C-16 -14 -8 -17 0 -17 C8 -17 16 -14 16 -2 C16 9 9 ${16 + j} 0 ${16 + j} C-9 ${16 + j} -16 9 -16 -2Z`, { bevel: 10, sheen: .7 }); creases(p, di, 1.2, [[[12, 2], [8, 8], [10, 13]]]);
      shape(p, INK, A ? 'M-9 5 Q0 2 9 5 C10 14 6 19 0 19 C-6 19 -10 14 -9 5Z' : 'M-7 8 L-3 6 L1 9 L5 6 L8 9 L7 12 L3 10 L0 13 L-4 10 L-7 12Z', { bevel: 0 }); if (A) { teeth(p, -8, 5, 8, 5, 5, 4, iv, FLAT); shape(p, red, 'M-4 15 Q0 12 4 15 Q2 18 0 18 Q-2 18 -4 15Z', { bevel: 0 }); }
      ovals(p, INK, [[-6, -1, 4, 4.4], [6, -1, 4, 4.4]], { bevel: 0 }); eye(p, -6, -1, 2, '#ffc83a', o.alt, 8); eye(p, 6, -1, 2, '#ffc83a', o.alt, 8);
      shape(p, steel, 'M-20 -4 C-20 -22 -10 -25 0 -25 C10 -25 20 -22 20 -4 Q12 -10 0 -10 Q-12 -10 -20 -4Z', { bevel: 6, sheen: .9 }); shape(p, steel, 'M-2.4 -10 H2.4 L1.6 3 H-1.6Z', { bevel: 1.4, sheen: .8 }); strokes(p, '#f0b83a', 2, [[[-19, -6], [0, -12], [19, -6]]], { bevel: 1, sheen: .6 }); dots(p, '#6a7084', [[8, -20, 3, 2], [10, -18, 3, 2]]); leaves(p, red, [[0, -24, -1.9, 13, 2.6], [0, -24, -1.4, 16, 2.8], [1, -24, -.8, 13, 2.6]], { bevel: 1.6 });
    });
    // spear and a shield numbered in case of returns
    const spear = (x, yy, r) => p.with({ x, y: yy, rot: r }, () => { p.limb(0, 46, 0, -38, 1.8, 1.8, '#8a5a34', { bevel: 1.4, tex: T.wood }); shape(p, steel, 'M0 -58 L5 -42 L2 -36 H-2 L-5 -42Z', { bevel: 1.8, sheen: 1 }); shape(p, red, 'M-3 -37 H3 L6 -27 L1 -30 L-2 -25Z', { bevel: 1.4, tex: T.cloth }); });
    const sh = (x, yy, r, k) => p.with({ x, y: yy, rot: r, sx: k, sy: k }, () => { shape(p, '#2f8a5a', 'M-13 -14 Q0 -18 13 -14 V2 Q11 14 0 19 Q-11 14 -13 2Z', { bevel: 4, sheen: .4 }); strokes(p, '#f0b83a', 2, [[[-12, -13], [0, -16], [12, -13], [12, 2], [9, 11], [0, 17], [-9, 11], [-12, 2], [-12, -13]]], { bevel: 1, sheen: .6 }); shape(p, iv, 'M-5 -8 H5 V-5 L0 -1 Q6 0 5 5 Q3 10 -4 8 L-3 5 Q2 6 2 3 Q1 1 -4 1 V-1 L1 -5 H-5Z', { bevel: 0.8 }); });
    if (A) { joint(p, [30, 48], [16, 50], [16, 58], 4.4, 4, 3.4, iv, { bevel: 3, sheen: .6 }); sh(17, 60, -.2, 1.05); joint(p, [60, 46], [78, 47], [85, 54], 4.4, 4, 3.4, iv, { bevel: 3, sheen: .6, dark: .1 }); p.with({ x: 88, y: 56, rot: 2.86, sx: 1.25, sy: .8 }, () => spear(0, 6, 0)); K.grip(p, 88, 56, 2.86, .8, iv); }
    else { joint(p, [30, 47 + y], [16, 56 + y], [18, 66 + y], 4.4, 4, 3.4, iv, { bevel: 3, sheen: .6 }); sh(17, 68 + y, .08, 1); spear(74, 56 + y, .05); joint(p, [58, 47 + y], [74, 54 + y], [74, 62 + y], 4.4, 4, 3.4, iv, { bevel: 3, sheen: .6, dark: .1 }); hand(p, 74, 60 + y, .8, .8, iv, { splay: .3, len: .7 }); }
  }

  /* Death did apply. There is also the other one. */
  function taxman(p, o) {
    const A = o.att, robe = '#2f7a52', dr = '#1c4a3a', skin = '#d8473a', gold = '#f0b83a', paper = '#f4ead0', white = '#f0eee6', y = o.b, cx = 58;
    // hem and cloven shoes with buckles
    for (const [x, d] of [[44, 0], [72, .1]]) { shape(p, '#4a3440', `M${x - 10} 122 L${x - 7} 110 H${x + 7} L${x + 10} 122 L${x} 118Z`, { bevel: 3, sheen: .5, dark: d }); shape(p, gold, `M${x - 4} 111 h8 v5 h-8Z`, { bevel: 1.2, sheen: .7 }); }
    p.with({ y }, () => {
      shape(p, dr, 'M34 46 H84 L94 112 L82 108 L70 114 L58 108 L46 114 L34 108 L22 112Z', { bevel: 7, tex: T.cloth }); shape(p, robe, 'M36 42 Q58 32 82 42 L86 66 L98 108 L86 104 L76 112 L68 66 H50 L42 112 L32 104 L20 108 L32 66Z', { bevel: 11, tex: T.cloth }); shape(p, '#8a2436', 'M46 44 H72 L74 92 L60 98 L44 92Z', { bevel: 5, tex: T.cloth }); dots(p, gold, [[59, 56, 3], [59, 64, 3], [59, 72, 3], [59, 80, 3]]); strokes(p, gold, 1.8, [[[50, 76], [56, 84], [66, 84], [73, 74]]], { bevel: 1.2, sheen: .8, tex: T.rings }); creases(p, dr, 1.6, [[[34, 68], [27, 100]], [[86, 68], [92, 100]]]);
      // fur collar, somebody's
      const f = []; for (let i = 0; i < 13; i++) { const t = i / 12 * 2 - 1; f.push([58 + t * 26, 40 + t * t * 4, 58 + t * 32, 52 + t * t * 3 + (i % 2) * 3, 8]); } spikes(p, '#e8d8c0', f, { bevel: 2, tex: T.fur }); shape(p, '#e8d8c0', 'M32 46 Q36 36 58 36 Q80 36 84 46 Q58 38 32 46Z', { bevel: 4, tex: T.fur }); dots(p, INK, [[42, 44, 2, 3], [52, 43, 2, 3], [64, 43, 2, 3], [74, 44, 2, 3]]);
      // money bags on the hip
      for (const [x, yy, k] of [[34, 88, 1], [83, 92, .85]]) p.with({ x, y: yy, sx: k, sy: k }, () => { shape(p, '#b88a5a', 'M-4 -10 L-7 -15 L0 -13 L7 -15 L4 -10 C13 -4 14 12 0 13 C-14 12 -13 -4 -4 -10Z', { bevel: 6, tex: T.cloth }); strokes(p, gold, 1.8, [[[-5, -10], [5, -10]]], { bevel: 1 }); shape(p, '#5a3a2c', 'M-3 -3 H4 V-1 H-1 V1 H4 V8 H-3 V6 H1 V3 H-3Z', DETAIL); });
    });
    // head: demon, bespectacled, powdered
    p.with({ x: A ? 59 : 58, y: (A ? 25 : 26) + y, rot: A ? .1 : o.alt ? .05 : -.06 }, () => {
      const j = A ? 7 : 0; p.mirror(0, (q, s) => { p.tube([[9, -16], [20, -20], [24, -30], [18, -38]], 5, 1.4, '#4a3448', { bevel: 3.4, tex: T.rings, sheen: .4 }); }); shape(p, white, 'M-18 -4 C-22 -20 -10 -25 0 -24 C10 -25 22 -20 18 -4 L22 14 Q16 20 12 14 V-6 H-12 V14 Q-16 20 -22 14Z', { bevel: 5, tex: T.fur }); p.mirror(0, () => { ovals(p, white, [[18, 2, 5.4, 3.6], [19, 9, 5.4, 3.6], [19, 16, 5, 3.4]], { bevel: 2.4 }); ovals(p, '#a8a4b4', [[18, 2, 1.8, 1.1], [19, 9, 1.8, 1.1], [19, 16, 1.6, 1]], { bevel: 0 }); });
      shape(p, skin, `M-13 -5 C-14 -15 -7 -18 0 -18 C7 -18 14 -15 13 -5 C13 6 6 ${17 + j} 0 ${20 + j} C-6 ${17 + j} -13 6 -13 -5Z`, { bevel: 7, tex: T.skin }); creases(p, '#8a1e2a', 1.2, [[[-8, 4], [-10, 10]], [[8, 4], [10, 10]], [[-6, -13], [6, -13]]]);
      if (A) { shape(p, '#30081a', 'M-8 7 Q0 5 8 7 C8 17 4 24 0 24 C-4 24 -8 17 -8 7Z', { bevel: 0 }); teeth(p, -7, 7, 7, 7, 6, 5, gold, FLAT); teeth(p, -5, 22, 5, 22, 4, -4, '#fff6e0', FLAT); p.tube([[0, 20], [3, 27], [-3, 33]], 2.6, 1, '#e8708a', { bevel: 1.8 }); } else { creases(p, '#5a1020', 1.8, [[[-6, 11], [0, 9], [6, 11]]]); shape(p, INK, 'M-2 16 L0 26 L3 16Z', { bevel: 1 }); }
      shape(p, skin, 'M-2.6 -5 H2.6 L4 7 Q0 10 -4 7Z', { bevel: 3, light: .08 }); ovals(p, INK, [[-6.4, -4, 4.6, 4], [6.4, -4, 4.6, 4]], { bevel: 0 }); eye(p, -6.4, -4, 2.2, '#ffe07a', o.alt, 9); eye(p, 6.4, -4, 2.2, '#ffe07a', o.alt, 9); strokes(p, gold, 1.4, [[[-11.4, -4], [-6.4, 1.6], [-1.6, -3], [1.6, -3], [6.4, 1.6], [11.4, -4]]], { bevel: 0.8, sheen: .8 });
    });
    // left: ledger or scales; right: quill the size of a spear
    if (A) {
      joint(p, [38, 48], [18, 54], [14, 40], 7, 6, 4.4, robe, { bevel: 4, tex: T.cloth }); strokes(p, gold, 2, [[[14, 34], [14, 22]], [[-2, 26], [14, 21], [30, 16]]], { bevel: 1.2, sheen: .8 }); strokes(p, gold, 1, [[[-2, 26], [-7, 40]], [[-2, 26], [3, 40]], [[30, 16], [26, 28]], [[30, 16], [35, 28]]], { bevel: 0, edge: false }); shape(p, gold, 'M-9 40 H5 Q-2 48 -9 40Z M24 28 H37 Q30 35 24 28Z', { bevel: 1.8, sheen: .9 }); shape(p, '#d8344e', 'M-2 41 C-8 36 -6 32 -2 34 C2 32 4 36 -2 41Z', { bevel: 1.6 }); hand(p, 14, 38, 3.1, 1.1, skin, { splay: .3, len: .7, claw: gold });
      joint(p, [80, 48], [98, 58], [104, 74], 7, 6, 5, robe, { bevel: 4, tex: T.cloth, dark: .06 }); hand(p, 104, 76, .05, 2.2, skin, { splay: 1.1, len: 1.05, claw: gold });
      for (const [x, yy] of [[88, 98], [98, 110], [112, 104], [92, 114], [118, 90], [84, 110]]) ovals(p, gold, [[x, yy, 3.4, 2.8]], { bevel: 1.6, sheen: 1 });
    } else {
      joint(p, [80, 48 + y], [96, 62 + y], [98, 50 + y], 7, 6, 4.4, robe, { bevel: 4, tex: T.cloth, dark: .06 }); p.with({ x: 100, y: 42 + y, rot: .22 }, () => { shape(p, white, 'M0 26 C-10 6 -10 -20 6 -40 C12 -22 12 4 2 26Z', { bevel: 3, tex: T.fur }); strokes(p, '#a8a4b4', 1.4, [[[1, 28], [1, 0], [5, -34]]], { bevel: 0.6 }); shape(p, gold, 'M-1.6 24 H3.6 L1 38Z', { bevel: 1.2, sheen: .8 }); dots(p, '#b81f36', [[0, 36, 2, 4]]); }); hand(p, 99, 54 + y, 2.9, 1.1, skin, { splay: .3, len: .7, claw: gold });
      joint(p, [38, 48 + y], [20, 62 + y], [28, 74 + y], 7, 6, 4.4, robe, { bevel: 4, tex: T.cloth }); p.with({ x: 28, y: 70 + y, rot: -.14 }, () => { shape(p, '#6a3a2c', 'M-19 -15 H17 V13 H-19Z', { bevel: 2.4, tex: T.skin }); shape(p, paper, 'M-17 -13 Q-8 -17 -1 -13 Q7 -17 15 -13 V10 Q7 7 -1 11 Q-8 7 -17 10Z', { bevel: 2 }); creases(p, '#8a6a58', 1, [[[-14, -9], [-4, -9]], [[-14, -5], [-5, -5]], [[-14, -1], [-4, -1]], [[-14, 3], [-7, 3]], [[2, -9], [12, -9]], [[2, -5], [9, -5]]]); creases(p, '#d8344e', 1.4, [[[2, 1], [12, 0]], [[2, 4], [12, 3]]]); }); hand(p, 28, 80 + y, 2.8, 1.05, skin, { splay: .5, len: .75, claw: gold }); 
      // the itemised part
      p.tube([[42, 76 + y], [50, 90 + y], [44, 104], [54, 116]], 5, 4.4, paper, { bevel: 1.8, tex: T.cloth }); creases(p, '#a08a70', 1, [[[42, 84 + y], [49, 82 + y]], [[45, 92 + y], [52, 91 + y]], [[43, 100], [49, 99]], [[43, 107], [50, 105]]]);
    }
  }

  /* Boss. Next in line since the line was drawn. Teething. */
  function heir(p, o) {
    const A = o.att, skin = '#e05a48', ds = '#9a2a38', gold = '#f0b83a', gown = '#f0e6d8', horn = '#4a3850', green = '#2f9a62', y = o.b, cx = 94;
    // cushion of state
    shape(p, '#1f6a4a', 'M22 170 Q12 184 26 184 Q94 194 162 184 Q176 184 166 170 Q94 156 22 170Z', { bevel: 9, tex: T.cloth, sheen: .3 }); strokes(p, gold, 2.6, [[[24, 178], [60, 182], [94, 184], [130, 182], [164, 178]]], { bevel: 1.6, sheen: .7, tex: T.rings }); for (const x of [20, 168]) { ovals(p, gold, [[x, 180, 4, 4]], { bevel: 2, sheen: .8 }); spikes(p, gold, [[x - 2, 182, x - 5, 189, 3], [x, 182, x, 190, 3], [x + 2, 182, x + 5, 189, 3]], { bevel: 1 }); }
    // tail
    p.tube([[126, 160], [160, 158], [176, 140], [170, 118 + y * 2]], 7, 3, skin, { bevel: 5, tex: T.skin, dark: .15 }); spikes(p, ds, [[170, 122 + y * 2, 171, 100 + y * 2, 16]], { bevel: 3 }); shape(p, '#e8b0c0', 'M158 146 L172 150 L168 158 L162 154 L154 158Z M166 148 L180 142 L180 154Z', { bevel: 2, tex: T.cloth });
    // soles of its feet, coming at you
    p.with({ y }, () => {
      // christening gown, let out repeatedly
      shape(p, gown, 'M58 96 Q94 80 130 96 L142 138 L158 168 Q94 184 30 168 L46 138Z', { bevel: 18, tex: T.cloth }); creases(p, '#b8a4a8', 1.8, [[[66, 112], [54, 164]], [[80, 118], [74, 170]], [[108, 118], [114, 170]], [[122, 112], [134, 164]]]); const l = []; for (let i = 0; i <= 13; i++) l.push([32 + i * 9.6, 168 + Math.sin(i / 13 * 3.14) * 6, 6, 4.6]); ovals(p, '#ffffff', l, { bevel: 2.4 }); strokes(p, '#e87aa0', 3, [[[48, 140], [94, 150], [140, 140]]], { bevel: 1.6, tex: T.cloth });
      // bib of state
      shape(p, '#ffffff', 'M66 92 Q94 108 122 92 L118 122 Q94 138 70 122Z', { bevel: 4, tex: T.cloth }); strokes(p, gold, 2.2, [[[68, 96], [71, 121], [94, 133], [117, 121], [120, 96]]], { bevel: 1.2, sheen: .7 }); shape(p, gold, 'M82 122 L80 108 L87 114 L94 105 L101 114 L108 108 L106 122Z', { bevel: 2.4, sheen: .8 }); ovals(p, '#d8344e', [[94, 117, 2.6, 2.6]], { bevel: 1.4, sheen: .9 }); shape(p, '#a81f36', 'M74 98 Q80 100 78 110 Q74 116 74 108Z M108 100 Q114 98 114 108 L112 114Z', DETAIL);
    });
    for (const [x, r, d] of [[56, -.35, 0], [132, .35, .08]]) { p.limb(x + (x < cx ? 10 : -10), 158, x, 164, 14, 13, skin, { bevel: 8, tex: T.skin, dark: d }); p.with({ x, y: 164 + (A ? -6 : 0), rot: r, sx: A ? 1.12 : 1, sy: A ? 1.12 : 1 }, () => { shape(p, skin, 'M-13 4 C-16 -8 -13 -18 0 -19 C13 -18 16 -8 13 4 C11 16 -11 16 -13 4Z', { bevel: 7, tex: T.skin, dark: d }); shape(p, '#f0907a', 'M-7 6 C-9 -2 -6 -9 0 -9 C6 -9 9 -2 7 6 C5 11 -5 11 -7 6Z', { bevel: 3 }); ovals(p, skin, [[-12, -16, 4.4, 5], [-5, -21, 4, 4.8], [2, -22, 4, 4.6], [9, -20, 3.6, 4.4], [14, -15, 3, 3.8]], { bevel: 2.6 }); spikes(p, horn, [[-12, -20, -14, -27, 4], [-5, -25, -5, -32, 4], [2, -26, 3, -32, 4], [9, -23, 11, -30, 4]], { bevel: 1.4 }); }); }
    // little finger food: a knight, chewed
    // head: a third of it, by weight
    p.with({ x: cx, y: (A ? 58 : 60) + y * 1.4, rot: A ? .05 : o.alt ? .035 : -.045 }, () => {
      const j = A ? 10 : 0;
      p.mirror(0, (q, s) => { p.tube([[28, -28], [46, -36], [54, -50], [44, -58]], 10, 2.4, horn, { bevel: 6, tex: T.rings, sheen: .4, dark: s < 0 ? 0 : .1 }); shape(p, skin, 'M42 -6 C56 -22 72 -20 80 -14 C70 -10 68 4 46 10Z', { bevel: 5, tex: T.skin, dark: s < 0 ? 0 : .1 }); shape(p, ds, 'M48 -5 C58 -15 68 -15 74 -12 C66 -8 62 0 50 4Z', { bevel: 2 }); }); ovals(p, gold, [[-64, 0, 5, 5]], { bevel: 2, sheen: .9 }); ovals(p, INK, [[-64, 0, 2.6, 2.6]], { bevel: 0 });
      shape(p, skin, `M-46 0 C-50 -28 -28 -44 0 -44 C28 -44 50 -28 46 0 C52 18 38 ${36 + j} 0 ${39 + j} C-38 ${36 + j} -52 18 -46 0Z`, { bevel: 22, tex: T.skin }); wash(p, '#ff9a7a', 'M-42 12 Q-30 4 -24 14 Q-28 24 -38 22Z M42 12 Q30 4 24 14 Q28 24 38 22Z', .55); creases(p, ds, 1.6, [[[-14, -30], [0, -32], [14, -30]], [[-10, -26], [0, -28], [10, -26]]]);
      // one curl, combed; a crown it has been using since before it fit
      p.tube([[0, -42], [-8, -50], [2, -56], [8, -48], [2, -46]], 3.4, 1.4, '#3a2438', { bevel: 2.2, sheen: .5 }); p.with({ x: 20, y: -42, rot: .42 }, () => { shape(p, '#a81f36', 'M-11 -2 Q0 -16 11 -2Z', { bevel: 4, tex: T.cloth }); shape(p, gold, 'M-14 6 L-16 -12 L-8 -3 L0 -16 L8 -3 L16 -12 L14 6 Q0 10 -14 6Z', { bevel: 3, sheen: .9 }); ovals(p, green, [[-7, 2, 2.4, 2.4], [7, 2, 2.4, 2.4]], { bevel: 1.4, sheen: .9 }); ovals(p, '#d8344e', [[0, 2, 2.8, 2.8]], { bevel: 1.4, sheen: .9 }); ovals(p, '#fff6e0', [[-16, -13, 2.4, 2.4], [0, -17, 2.8, 2.8], [16, -13, 2.4, 2.4]], { bevel: 1.4, sheen: .8 }); });
      // enormous eyes; full attention
      const ey = A ? -10 : -5; for (const s of [-1, 1]) { ovals(p, INK, [[s * 20, ey, 13, o.alt ? 8 : 12.4]], { bevel: 0 }); if (o.alt) { p.glow(s * 20, ey + 2, 3, '#ffc83a', 15); shape(p, skin, `M${s * 20 - 14} ${ey + 1} Q${s * 20} ${ey - 18} ${s * 20 + 14} ${ey + 1}Z`, { bevel: 4, tex: T.skin }); } else { p.glow(s * 20, ey, 8.6, '#ffc83a', 22); p.glowPath('#fff4c0', c => c.arc(s * 20 - 3, ey - 3, 2.4, 0, 7)); p.glowPath('#4d0f14', c => c.ellipse(s * 20, ey, 2, A ? 6.4 : 5, 0, 0, 7)); } } shape(p, ds, A ? 'M-36 -28 L-8 -18 L-9 -13 L-34 -22Z M36 -28 L8 -18 L9 -13 L34 -22Z' : 'M-32 -23 Q-20 -26 -9 -18 L-11 -15 Q-20 -21 -31 -19Z M32 -23 Q20 -26 9 -18 L11 -15 Q20 -21 31 -19Z', { bevel: 1.6 });
      ovals(p, skin, [[0, 6, 6, 4.4]], { bevel: 3, light: .1 }); dots(p, ds, [[-3, 7, 2], [2, 7, 2]]);
      if (A) { shape(p, '#30081a', 'M-30 14 Q0 6 30 14 C32 34 18 46 0 47 C-18 46 -32 34 -30 14Z', { bevel: 2 }); halo(p, 0, 34, 28, '#ff7a2a', .75); shape(p, '#e8607a', 'M-16 40 Q0 26 16 40 Q8 47 0 47 Q-8 47 -16 40Z', { bevel: 4, sheen: .5 }); teeth(p, -28, 14, 28, 14, 9, 10, '#fff6e0', { bevel: 1.6 }); spikes(p, '#fff6e0', [[-20, 41, -17, 28, 8], [20, 41, 17, 28, 8]], { bevel: 1.6 }); }
      else { shape(p, '#30081a', 'M-20 17 Q0 24 20 17 Q14 31 0 31 Q-14 31 -20 17Z', { bevel: 1 }); shape(p, '#fff6e0', 'M-8 20 H-1 V27 H-8Z M1 20 H8 V26 H1Z', { bevel: 1.4 }); shape(p, '#a81f36', 'M-16 22 L-13 24 L-14 36 Q-16 38 -17 34Z', { bevel: 1, sheen: .7 }); }
    });
    // rattle: a skull with some teeth left in it, for the sound
    const rattle = (x, yy, r, k) => p.with({ x, y: yy, rot: r, sx: k, sy: k }, () => { p.limb(0, 24, 0, -14, 3.4, 3.4, gold, { bevel: 2.4, sheen: .8 }); ovals(p, gold, [[0, 27, 7, 6]], { bevel: 3, sheen: .8 }); ovals(p, INK, [[0, 27, 3.4, 2.6]], { bevel: 0 }); shape(p, '#e8b0c0', 'M0 -8 L-15 -14 L-13 -2Z M0 -8 L15 -14 L13 -2Z', { bevel: 2, tex: T.cloth }); p.with({ y: -26, sx: 1.3, sy: 1.3 }, () => skull(p, { color: '#f0e2c4', open: A ? 7 : 1 })); strokes(p, gold, 2.6, [[[-15, -32], [0, -40], [15, -32]]], { bevel: 1.4, sheen: .8 }); eye(p, -5, -26, 2, '#8affb0', false, 8); eye(p, 5, -26, 2, '#8affb0', false, 8); });
    const toy = (x, yy, r) => p.with({ x, y: yy, rot: r }, () => { shape(p, '#b0b8c8', 'M-7 -8 H7 L9 6 L6 20 H1 L0 12 L-1 20 H-6 L-9 6Z', { bevel: 3, sheen: .9 }); shape(p, '#b0b8c8', 'M-6 -9 C-7 -20 7 -20 6 -9Z', { bevel: 3, sheen: .9 }); dots(p, INK, [[-4, -14, 8, 2]]); leaves(p, '#d8344e', [[0, -18, -1, 12, 3]]); tubes(p, '#b0b8c8', 3, 2.4, [[[-7, -4], [-14, -12], [-16, -20]], [[7, -4], [14, -12], [18, -18]]], { bevel: 1.8, sheen: .8 }); shape(p, '#a81f36', 'M-5 0 H4 V5 H-5Z', DETAIL); });
    if (A) { joint(p, [58, 104], [28, 100], [22, 70], 15, 12, 9, skin, { bevel: 8, tex: T.skin }); shape(p, gown, 'M66 94 L44 90 L36 100 L42 118 L62 122Z', { bevel: 6, tex: T.cloth }); rattle(18, 48, -.35, 1.1); hand(p, 22, 66, 2.9, 2, skin, { splay: .3, len: .6, claw: horn }); joint(p, [130, 104], [160, 100], [166, 70], 15, 12, 9, skin, { bevel: 8, tex: T.skin, dark: .08 }); shape(p, gown, 'M122 94 L144 90 L152 100 L146 118 L126 122Z', { bevel: 6, tex: T.cloth, dark: .06 }); hand(p, 166, 66, -3, 2.3, skin, { splay: 1.4, claw: horn, flip: 1 }); toy(158, 26, .9); }
    else { joint(p, [58, 104 + y], [32, 116 + y], [26, 98 + y], 15, 12, 9, skin, { bevel: 8, tex: T.skin }); shape(p, gown, `M66 ${92 + y} L46 ${94 + y} L36 ${110 + y} L46 ${126 + y} L64 ${122 + y}Z`, { bevel: 6, tex: T.cloth }); rattle(24, 78 + y, o.alt ? .12 : -.08, 1); hand(p, 26, 95 + y, 3, 1.9, skin, { splay: .3, len: .6, claw: horn }); joint(p, [130, 104 + y], [156, 118 + y], [146, 138 + y], 15, 12, 9, skin, { bevel: 8, tex: T.skin, dark: .08 }); shape(p, gown, `M122 ${92 + y} L142 ${94 + y} L152 ${110 + y} L142 ${126 + y} L124 ${122 + y}Z`, { bevel: 6, tex: T.cloth, dark: .06 }); toy(143, 152 + y, 2.6); hand(p, 145, 138 + y, .3, 1.9, skin, { splay: .4, len: .65, claw: horn }); }
  }

  def('jester', 140, 144, 1.304, '#e08ac0', jester, 28, 19);
  def('axeman', 146, 158, 1.5, '#c08ad0', axeman, 30, 18);
  def('pawn', 112, 122, 0.9804, '#b8a0e8', pawn, 20, 6);
  def('taxman', 144, 143, 1.285, '#a8a0e8', taxman, 20, 12);
  def('heir', 222, 202, 1.31, '#c088e0', heir, 11, 20);

})(typeof window !== 'undefined' ? window : globalThis);
