/* Marrowdeep, things that go on without him: sixteen small happenings in the corridors, and when it is time for one. No pay, no dice of the descent, nobody stops.
   clock(dice, seen).step(dt, ready) is asked with every picture and says who comes now; ready() is only asked when it is time. Pictures and what they do: js/gfx/passing.js. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA;
  /* sec: how long it takes. far: how far ahead of him, in tiles. again: other words, counted from that many times on. own: comes when it likes (js/snail.js), never when the clock says so */
  D.passing = {
    rat: { sec: 3.2, far: 2.6, line: 'A rat, better dressed than you.' },
    hand: { sec: 3.2, far: 2.6, line: 'You wave back. It was not for you.' },
    coffin: { sec: 3.4, far: 3.2, line: 'They are in a hurry. He is not.' },
    candle: { sec: 3.4, far: 3.4, line: 'Somebody very thin.' },
    mice: { sec: 3.6, far: 2.4, line: 'It is going to a good home.' },
    ball: { sec: 3.4, far: 3.4, line: 'It is looking for somebody shorter.' },
    lantern: { sec: 3, far: 6, line: 'He saw you as well.' },
    bucket: { sec: 3.6, far: 2.8, line: 'You never ask full of what.' },
    ghost: { sec: 3.6, far: 3, line: 'It must be raining there.' },
    letter: { sec: 3, far: 2.4, line: 'To the occupier. You are not the occupier yet.' },
    ladder: { sec: 4, far: 3, line: 'It is a very long ladder.' },
    maud: { sec: 3.4, far: 3.2, line: 'She has seen you. She is enjoying it.' },
    snail: { sec: 3.4, far: 2.2, line: 'A snail. It is making good time.', again: [[2, 'The snail again. It was behind you.'], [5, 'The snail has been here a while. It nods.'], [9, 'The snail. By now it would be rude not to nod back.'], [14, 'The snail, again. One of you is following the other.'], [20, 'The snail. You move over, and so does it.']], own: true },
    skull: { sec: 3, far: 3.2, line: 'He went on ahead.' },
    bat: { sec: 3.4, far: 2.8, line: 'You are on page four.' },
    stone: { sec: 3.8, far: 4.4, line: 'It does have your name on it. Best to keep walking.' }
  };
  const ids = Object.keys(D.passing), REST = 8, EVERY = [200, 300];      // and then the next passage that will do, which is a minute or two away

  /* the clock. dice: a function 0..1 of its own. seen: how often each was met before, only the snail wants to know */
  function clock(dice, seen) {
    const last = []; let t = 0, due = EVERY[0] + dice() * (EVERY[1] - EVERY[0]);
    return {
      last, get due() { return due - t; },
      /* seconds somebody has been watching; returns the id of what begins now, or null. ready: whether this is a moment for it, asked only when it is time */
      step(dt, ready) {
        t += dt; if (t < due || !ready()) return null; const free = ids.filter(i => !last.includes(i) && !D.passing[i].own), id = free[Math.min(free.length - 1, Math.floor(dice() * free.length))];
        last.push(id); if (last.length > REST) last.shift(); t = 0; due = EVERY[0] + dice() * (EVERY[1] - EVERY[0]); return id;
      },
      line(id) { const d = D.passing[id]; if (!d.again) return d.line; const n = seen[id] = (seen[id] || 0) + 1; let l = d.line; for (const [from, say] of d.again) if (n >= from) l = say; return l; },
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
