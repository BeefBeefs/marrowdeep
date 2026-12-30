/* Marrowdeep, what comes along from a burial, part a: ash, wet footprints, relatives, the grip, the smell, the earth, candles, leeches, a student, the rich man, a root and the band. See js/company.js.
   Each brings one small thing about once a floor, worth about one ordinary blow or a third of an ordinary kill, and works the same with nobody watching. Pictures: js/gfx/company-a.js.
   run.compA is what the pictures are told: { way, map, owed: still to come on this floor, t: when it last came, at: where he stands in the last fight, seq: how many fights, and what a way adds }. Nothing here reads them.
   Bus: 'company' { way, x, y, line, word, uids, sound }, only when somebody looks. A word with uids stands over them, without over him. */
(function (root) {
  'use strict';
  const MD = root.MD, C = MD.Company, cfg = MD.cfg; if (!C) return;
  const T = {
    word: 6,                       // a line the first time, then every so many times
    burn: 1,                       // cremated: what the ash burns for, in his own ordinary blows
    weaker: 1 / 3, blows: 3,       // mound: so many blows, so much weaker
    twice: 2,                      // arms: the first blow counts so many times
    pace: 0.45, breath: 0.6,       // bog: tiles back, and seconds in which nobody does anything but hold it
    candles: 3, light: 6, stride: 2.5, near: 1.7,      // candles: a floor, how many steps their light goes, how far he walks before the first, and how close a trap has to be before he sees it
    low: 75, back: 4,              // bled: percent of his life, below which they give back so many percent
    good: 100 / 3,                 // science: percent of the drawings that are any good
    spoon: 0.35,                   // richman: gold, in ordinary kills of that floor
    held: 1,                       // undertree and withband: so many of his own blows late
    tune: 5, step: 20              // withband: seconds, and percent faster
  };
  /* the eleven on the shelves. The picture is one of four */
  const KIN = [['Great-aunt Edith', 0], ['Uncle Morris', 1], ['Grandfather', 2], ['Cousin Agatha', 3], ['Great-uncle Basil', 1], ['Aunt Prudence', 0], ['Old Mr Pell', 2], ['Aunt Constance', 3], ['Uncle Ned', 1], ['Grandmother', 0], ['Second cousin Hugh', 2]];
  const WAYS = {
    cremated: { brings: 'the ash. The first to hit you on each floor gets it in the eyes, still hot. It burns for one blow of yours.',
      lines: ['Some of you is in his eyes now.', 'Still warm. He noticed.', 'You are getting everywhere again.', 'That was a bit of your elbow.'] },
    atsea: { brings: 'the wet footprints. The sea gives everything back, on each floor the mana of your first ability.',
      lines: ['Wet footprints, and they were here before you.', 'The tide came in and left something.', 'You drip. Somebody will have to mop that.', 'It smells of low water in here.'] },
    vault: { brings: 'one of the eleven, with an opinion. On each floor the first plain blow that would land hits them instead.',
      lines: ['“You stand like your father. He fell over as well.”', '“In my day we were hit harder. Sit up.”', '“I took that one. You may write and thank me.”', '“Is that what you are wearing?”'] },
    arms: { brings: 'the grip. You hold it the way they folded your hands, and your first blow on each floor counts twice.',
      lines: ['Both hands, the way they folded them.', 'Nobody has got it out of your hands yet.', 'The ribbon says from all of us. There were two.', 'You were buried holding this. It shows.'] },
    bog: { brings: 'the smell. The first crowd on each floor steps back a pace and spends half a second not breathing.',
      lines: ['They step back. It is not respect.', 'The flies got here first.', 'Two thousand years, and nobody opened a window.', 'One of them says it is the drains. It is kind of him.'] },
    mound: { brings: 'the earth. On each floor there is a heap to stand behind: the first three plain blows land a third weaker.',
      lines: ['Enough has come down to stand behind.', 'There is a worm in it. You have met.', 'You bring your own cover. It is heavy.', 'Some of that is still grass.'] },
    candles: { brings: 'three candles for each floor. What they light is on the map, and no trap in their light catches you.',
      lines: ['One goes here. The parish counts them.', 'You can see where you are. It does not help the place.', 'Lit, and set down. Somebody complained upstairs.', 'It drips on the floor. So does everything here.'] },
    bled: { brings: 'the leeches. Once a floor, if a fight leaves you under 75% of your life, they give 4% back.',
      lines: ['The leeches had a talk. You may have some back.', 'A little returned, with thanks.', 'It is yours. They kept it warm.', 'One of them waves. It is full.'] },
    science: { brings: 'a student who draws the dead. One drawing a floor, and every third teaches you as much as a kill.',
      lines: ['The student asks whether it could hold still. It is doing its best.', 'He has drawn the feet again. He is bad at hands.', 'He labels it carefully, and wrongly.', 'That one is for the wall. He got the liver right.'] },
    richman: { brings: 'the rich man, about his spoons. He drops one of them on each floor, worth a third of a kill in gold.',
      lines: ['“Eleven. There were twelve.”', 'He has dropped a spoon. He will say you took it.', '“Those are for soup.”', 'He is counting again. It never comes out.'] },
    undertree: { brings: 'a root. On each floor it holds one of them by the ankle, and he loses his first blow.',
      lines: ['The tree has him by the ankle. It means well.', 'A root came along. It gets lonely.', 'It has not let go of you either. It is only longer.', 'He pulls. The tree is older than he is.'] },
    withband: { brings: 'the band. On each floor 20% faster blows for 5 seconds. A boss turns round to look instead and loses a blow.',
      lines: ['The band found another door. It is the same tune.', 'Two of them hum along. They stop when they notice.', 'The tuba is late. The tuba is always late.', 'Four men, one tune. They have nearly got it.'] }
  };
  const A = MD.CompanyA = { tuning: T, WAYS, KIN }, told = {}, plain = e => !e.boss && !e.office && !e.champion;
  const beat = e => (e._slide || 0) + T.held / Math.max(0.05, e._speed || 0.6);      // until he stands there, and as long again as one blow takes him

  /* what each of them does. q: { run, api, v, hero, tell(word, uids, sound), came() } . v.owed is true on every new floor that is no landing */
  const DOES = {
    cremated: ({ run, api, v, hero, tell, came }) => ({
      struck(e, how) {
        if (!v.owed || how !== 'hit' || e.dead || run.ended || e.status.burn.t > 0 /* the hotter fire would swallow it: the next one, then */) return; const S = api.S(), blow = (S.weaponDamage + (S.ks_colossus ? 0.015 * S.maxHp : 0)) * S.attackDamage * S.allDamage;
        came(); v.uid = e.uid; api.ailment(e, 'burn', blow * T.burn / (0.9 * Math.max(0.01, S.fireDamage * S.burnPower)), 0, 1); tell('ash in the eyes', [e.uid], 'fire');
      }
    }),
    atsea: ({ api, v, hero, tell, came }) => ({
      cast(a, echo) {
        if (echo || !v.owed) return; const S = api.S(), c = (a._d && a._d.mana || 0) * S.manaCost; if (!(c > 0)) return; came();
        if (S.ks_bloodPrice) hero.hp = Math.min(hero.maxHp, hero.hp + hero.maxHp * c / 400); else hero.mana = Math.min(hero.manaMax, hero.mana + c); tell('the sea gives it back', null, 'gulp');      // paid in blood, given back in blood
      }
    }),
    vault: ({ run, api, v, tell, came }) => ({
      floor() { v.kin = ((api.seed >>> 0) % 11 + run.floor * 4) % 11; },
      bear(e, dmg, info) { if (!v.owed || info.heavy || info.again || info.blocked || !(dmg > 0)) return dmg; came(); tell(KIN[v.kin][0] + ' took that', null, 'clang'); return 0; }
    }),
    arms: ({ v, tell, came }) => ({ blow(e, raw, info) { if (!v.owed || info.src !== 'hero') return raw; came(); tell('with both hands', null, ''); return raw * T.twice; } }),
    bog: ({ run, api, v, tell, came }) => {
      let pack = null; return {
        floor() { pack = null; }, fight(p) { if (v.owed && !p.some(e => e.boss)) pack = p; }, over() { pack = null; },
        tick() {
          if (!pack || run.state !== 'combat') return; const l = pack.filter(e => !e.dead); if (!l.length) { pack = null; return; } if (l.some(e => e._slide > 0)) return; const up = l.filter(e => !e.phased && !(e.idle > 0)); if (!up.length) return; pack = null; came();      // whoever sleeps or sits (js/scenes.js) stays where he is, and if they all do it waits
          const M = api.map(), at = api.stand(), room = M._rid[Math.floor(up[0]._y) * M.w + Math.floor(up[0]._x)];
          for (const e of up) { const d = Math.hypot(e._x - at[0], e._y - at[1]) || 1, x = e._x + (e._x - at[0]) / d * T.pace, y = e._y + (e._y - at[1]) / d * T.pace; e.idle = Math.max(e.idle || 0, T.breath); if (!MD.Scenes || room >= 0 && MD.Scenes.free(M, room, x, y)) api.send(e, x, y, 0.2); }
          tell('not breathing', up.map(e => e.uid), 'whoosh');
        }
      };
    },
    mound: ({ v, tell, came }) => ({
      floor() { v.left = v.owed ? T.blows : 0; },
      bear(e, dmg, info) { if (!(v.left > 0) || info.heavy || info.again || !(dmg > 0)) return dmg; if (v.left === T.blows) { came(); tell('behind the heap', null, 'scrape'); } v.left--; v.t = v.now(); return dmg * (1 - T.weaker); }
    }),
    candles: ({ run, api, v, hero, tell, came }) => {
      let left = 0, from = null, lit = [];
      const put = () => {
        const M = api.map(), at = api.stand(), w = M.w, d = MD.MapGen.flood(M, Math.floor(at[0]), Math.floor(at[1])), inside = (x, y) => { const n = d[Math.floor(y) * w + Math.floor(x)]; return n >= 0 && n <= T.light; }; left--;
        for (let i = 0; i < d.length; i++) if (d[i] >= 0 && d[i] <= T.light && M.seen) for (let k = 0; k < 9; k++) { const j = i + (k / 3 | 0) * w - w + k % 3 - 1; if (j >= 0 && j < M.seen.length) M.seen[j] = 1; }
        for (const p of M.props) if (p.type === 'trapspikes' && (p.state === 'armed' || p.state === 'known') && !lit.includes(p) && inside(p.x, p.y)) lit.push(p);
        const s = A.beside(M, at[0], at[1], hero.ang) || at; v.lit.push({ x: s[0], y: s[1], t: run.time }); if (v.owed) { came(); tell('', null, 'shrine'); }
      };
      return {
        floor() { left = v.owed ? T.candles : 0; from = null; lit = []; v.lit = []; api.drop('company_light'); }, over() { if (left > 0 && from) put(); },
        tick() {
          const at = api.stand(); if (!from) from = at; else if (left === T.candles && run.state === 'walk' && Math.hypot(at[0] - from[0], at[1] - from[1]) >= T.stride) put();
          if (lit.length && !hero.buffs.some(b => b.id === 'company_light') && lit.some(p => (p.state === 'armed' || p.state === 'known') && Math.hypot(p.x - at[0], p.y - at[1]) < T.near)) api.addBuff('company_light', 'Seen in time', 'candle', 0.6, [['trapDodge', 'add', 100]]);
        }
      };
    },
    bled: ({ api, v, hero, tell, came }) => ({ over() { if (!v.owed || hero.hp >= hero.maxHp * T.low / 100) return; came(); api.heal(hero.maxHp * T.back / 100 / Math.max(0.01, api.S().healPower), 'leeches'); tell('a little back', null, 'mend'); } }),
    science: ({ api, v, tell, came }) => {
      let fell = []; return {
        floor() { fell = []; v.drawn = null; }, kill(e) { if (v.owed && !e.leaves) fell.push(e); },
        over() { if (!v.owed || !fell.length) return; came(); const e = api.rng.pick(fell), good = api.rng.chance(T.good); fell = []; if (good && e.family) api.count('kills_' + e.family, 1); v.drawn = { uid: e.uid, id: e.id, x: e._x, y: e._y, good }; tell(good ? 'a good likeness' : 'another blot', null, good ? 'stamp' : 'page'); }
      };
    },
    richman: ({ run, api, v, hero, tell, came }) => ({ over() { if (!v.owed) return; came(); const at = api.stand(), s = A.beside(api.map(), at[0], at[1], hero.ang, true) || at; v.spoon = { x: s[0], y: s[1] }; api.gainGold(cfg.goldPerKill(run.floor) * T.spoon); tell('a silver spoon', null, 'coin'); }, floor() { v.spoon = null; } }),
    undertree: ({ run, api, v, tell, came }) => ({
      floor() { v.uid = null; }, fight(p) { if (!v.owed) return; const l = p.filter(e => !e.dead && !e.phased && !(e.idle > 0) && plain(e)); if (!l.length) return; came(); const e = api.rng.pick(l); e.idle = Math.max(e.idle || 0, beat(e)); v.uid = e.uid; v.x = e.home.x; v.y = e.home.y; v.until = run.time + e.idle; tell('held by the ankle', [e.uid], 'scrape'); },
      kill(e) { if (e.uid === v.uid) v.until = Math.min(v.until, run.time); }
    }),
    withband: ({ run, api, v, tell, came }) => {
      let boss = false, him = null; return {
        floor() { boss = run.enemies.some(e => e.boss); him = null; },
        fight(p) {
          if (!v.owed) return; const b = p.find(e => e.boss && !e.dead); if (boss && !b) return; came(); v.until = run.time + T.tune; if (!b) { api.addBuff('company_tune', 'In step', 'angel', T.tune, [['attackSpeed', 'more', T.step]]); tell('', null, 'level'); return; }
          b.idle = Math.max(b.idle || 0, beat(b)); if (!b.pose) { b.pose = 'back'; him = b; } v.until = run.time + b.idle; tell('he turns round to look', null, 'level');      // until he has seen enough he shows his back
        },
        tick() { if (him && !(him.idle > 0)) { him.pose = ''; him = null; } }
      };
    }
  };

  /* a place for something small in front of him and to the side, on open floor: [x, y] or null. Pictures only */
  A.beside = function (M, x, y, ang, wide) {
    const c = Math.cos(ang), s = Math.sin(ang), room = M._rid[Math.floor(y) * M.w + Math.floor(x)], ok = (a, b) => { for (let k = 0; k < 4; k++) { const i = Math.floor(b + (k & 2 ? 0.1 : -0.1)) * M.w + Math.floor(a + (k & 1 ? 0.1 : -0.1)); if (M.cells[i] || M._blocked[i]) return false; } for (let t = 0.2; t < 1; t += 0.1) if (M.cells[Math.floor(y + (b - y) * t) * M.w + Math.floor(x + (a - x) * t)]) return false; return M.props.every(p => p.state === 'hidden' || Math.hypot(p.x - a, p.y - b) > 0.4); };
    const L = room >= 0 && MD.Trades && MD.Trades.layOut, q = L && L(M, 'one', 1, [[x + c * 2.4, y + s * 2.4]], x, y, ang)[0]; if (q && ok(q[0], q[1])) return q;      // in a room as js/trades.js does it: beside his way, on the side to which he turns next, so that a phone shows it
    for (const d of [2.4, 2, 2.8, 1.6, 1.2]) for (const o of wide && room >= 0 ? [0.3, -0.3, 0.5, -0.5, 0.1] : [0.32, -0.32, 0.38, -0.38, 0.24, -0.24]) if (ok(x + c * d - s * o, y + s * d + c * o)) return [x + c * d - s * o, y + s * d + c * o]; return null;
  };

  for (const id of Object.keys(WAYS)) C.add(id, { brings: WAYS[id].brings, attach(run, api) {
    const v = run.compA = { way: id, map: null, owed: false, t: -99, at: null, seq: 0, now: () => run.time }, W = WAYS[id], landing = () => !!(run.deep && run.deep.landing); if (MD.CompanyArtA) MD.CompanyArtA.hook();
    const came = () => { v.owed = false; v.t = run.time; }, line = () => { if (told[id] && !(api.wordRng() * T.word < 1)) return ''; told[id] = true; return MD.Things && MD.Things.say ? MD.Things.say('company ' + id, W.lines, api.wordRng, W.lines.length - 1) : W.lines[0]; };
    const tell = (word, uids, sound) => { if (!api.live()) return; const at = api.stand(); api.emit('company', { way: id, x: at[0], y: at[1], word, uids: uids || null, line: line(), sound }); };
    const p = DOES[id]({ run, api, v, hero: run.hero, tell, came }), floor = p.floor, fight = p.fight;
    p.floor = M => { v.map = M; v.owed = !landing(); v.at = null; if (floor) floor(M); }; p.fight = pack => { v.at = api.stand(); v.seq++; if (fight && !landing()) fight(pack); }; return p;
  } });
})(typeof window !== 'undefined' ? window : globalThis);
