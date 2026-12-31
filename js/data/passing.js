/* Marrowdeep, things that go on without him: sixteen small happenings in the corridors, and when it is time for one. No pay, no dice of the descent, nobody stops.
   clock(dice).step(dt, ready) is asked with every picture and says who comes now; ready() is only asked when it is time. Pictures and what they do: js/gfx/passing.js. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA;
  /* sec: how long it takes. far: how far ahead of him, in tiles. own: comes when it likes (js/snail.js), never when the clock says so */
  D.passing = {
    rat: { sec: 3.2, far: 2.6 },
    hand: { sec: 3.2, far: 2.6 },
    coffin: { sec: 3.4, far: 3.2 },
    candle: { sec: 3.4, far: 3.4 },
    mice: { sec: 3.6, far: 2.4 },
    ball: { sec: 3.4, far: 3.4 },
    lantern: { sec: 3, far: 6 },
    bucket: { sec: 3.6, far: 2.8 },
    ghost: { sec: 3.6, far: 3 },
    letter: { sec: 3, far: 2.4 },
    ladder: { sec: 4, far: 3 },
    maud: { sec: 3.4, far: 3.2 },
    snail: { sec: 3.4, far: 2.2, own: true },
    skull: { sec: 3, far: 3.2 },
    bat: { sec: 3.4, far: 2.8 },
    stone: { sec: 3.8, far: 4.4 }
  };
  const ids = Object.keys(D.passing), REST = 8, EVERY = [200, 300];      // and then the next passage that will do, which is a minute or two away

  /* the clock. dice: a function 0..1 of its own */
  function clock(dice) {
    const last = []; let t = 0, due = EVERY[0] + dice() * (EVERY[1] - EVERY[0]);
    return {
      last, get due() { return due - t; },
      /* seconds somebody has been watching; returns the id of what begins now, or null. ready: whether this is a moment for it, asked only when it is time */
      step(dt, ready) {
        t += dt; if (t < due || !ready()) return null; const free = ids.filter(i => !last.includes(i) && !D.passing[i].own), id = free[Math.min(free.length - 1, Math.floor(dice() * free.length))];
        last.push(id); if (last.length > REST) last.shift(); t = 0; due = EVERY[0] + dice() * (EVERY[1] - EVERY[0]); return id;
      },
      soon() { t = due; }
    };
  }
  /* how many cells he can see straight ahead down a passage no wider than one, or 0 when he is not in one. run.hero, run.map as in js/sim.js */
  function corridor(run) {
    const m = run.map, h = run.hero, dx = Math.round(Math.cos(h.ang)), dy = Math.round(Math.sin(h.ang)), open = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !m.cells[y * m.w + x]; if (Math.abs(dx) + Math.abs(dy) !== 1 || Math.abs(Math.sin(h.ang * 2)) > 0.2) return 0;
    let x = Math.floor(h.x), y = Math.floor(h.y), n = 0; const narrow = () => open(x, y) && !open(x + dy, y + dx) && !open(x - dy, y - dx); if (!narrow()) return 0;
    const x0 = x, y0 = y; let back = 0; for (;;) { x -= dx; y -= dy; if (back > 4 || !narrow()) break; back++; }      // it has to be longer than four in all, with three of them still before him
    for (x = x0, y = y0; ;) { x += dx; y += dy; if (!narrow()) return n >= 3 && back + 1 + n > 4 ? n : 0; n++; }
  }
  MD.Passing = { clock, corridor, ids, REST, EVERY };
})(typeof window !== 'undefined' ? window : globalThis);
