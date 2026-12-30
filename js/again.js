/* The knight who has found work. Whoever helped the wounded knight twice, in all his lives together (save.met['@knight'], js/data/encounters-again.js), meets him one day as the warden of a floor.
   He has the life, the blows and the pay of the warden who would have stood there, no move of his own and none of the local habits. At half his life he kneels, the others lie down out of solidarity, and all of them are paid for in full.
   That happens once a save (save.met['@warden']). If he wins, or if somebody turns back, he is still in office the next time. Loads after js/bosses.js, which has handed out the offices by then, and before js/sim.js, also in Node.

   On him: e.looks = the sprite he is drawn with, e.leaves = true once he has knelt: nobody dies there, a kneeling man (a prop of type 'friend') stands in his place.
   Bus: 'kneel' { uid, x, y, title, sub }, only when somebody looks. */
(function (root) {
  'use strict';
  const MD = root.MD, A = MD.Again = {
    tuning: { helped: 2, floor: 15, chance: 40 },      // how often he was helped, the first floor he may have, and the odds on each floor that has a warden: he turns up on the second or third of them
    office: { id: 'friend', title: 'Warden you bandaged', wears: 'warden_friend', hello: 'He looks at the scarf, then at you. “Oh no,” he says.', half: '', heavy: null },
    name: 'The knight from the puddle', looks: 'scarfknight',
    kneels: { title: 'He kneels', sub: '“That will do,” he says. “I tell everybody it was a draw.”' }
  };
  /* is he waiting for a floor? */
  A.due = met => !!met && !met['@warden'] && met['@knight'] >= A.tuning.helped && !met['#knight'];

  (MD.Extras = MD.Extras || []).push({ id: 'again', attach(run, api) {
    let him = null, mat = null, side = 0, home = null;
    const met = () => (api.save && api.save.met && typeof api.save.met === 'object' ? api.save.met : null);
    /* he can be brought down to half of his life and not a point further, whatever it is that hits him. js/sim.js takes no more than _room at a time */
    const hold = () => { him._pace = him._pace || 1; him._room = Math.max(0, him.hp + him.shield - him.maxHp / 2); };
    function kneel() {
      const e = him, info = { src: 'friend', type: 0 }, m = met(); him = null; m['@warden'] = 1; e.leaves = true;
      if (mat) { mat.x = e._x; mat.y = e._y; mat.state = ''; home = [e._x, e._y]; }
      api.emit('kneel', Object.assign({ uid: e.uid, x: e._x, y: e._y }, A.kneels));
      const l = [e].concat(run.enemies.filter(o => o !== e && o.active && !o.dead)); for (const q of l) q._f = Object.assign({}, q._f, { splitting: false, exploding: false });      // all of them first: one that lies down can take another with it (ks_shatter)
      for (const q of l) { if (run.ended) return; if (q.dead) continue; q.hp = 0; api.kill(q, info, 0); }
    }
    /* he is on his knees, but he knows where the stairs are, and that somebody is on the way there */
    function shuffle(dt) {
      const h = run.hero, c = Math.cos(h.ang), s = Math.sin(h.ang), x = mat.x - h.x, y = mat.y - h.y, on = x * c + y * s, off = y * c - x * s; if (on < -0.3 || on > 2.2 || Math.abs(off) > 0.8 || run.state === 'combat') return;
      const free = k => { const M = run.map, a = mat.x - s * k * 0.45, b = mat.y + c * k * 0.45; return M.cells[Math.floor(b) * M.w + Math.floor(a)] !== 1 && Math.hypot(mat.x - s * k * 0.1 - home[0], mat.y + c * k * 0.1 - home[1]) < 1.25; };
      if (!side) side = off < 0 ? -1 : 1; if (!free(side)) { if (!free(-side)) return; side = -side; } mat.x -= s * side * dt * 1.6; mat.y += c * side * dt * 1.6;
    }
    return {
      floor(M) {
        him = mat = null; side = 0; const T = A.tuning; if (run.floor < T.floor || run.floor % 10 !== 5 || !A.due(met())) return;
        const e = run.enemies.find(q => q.champion && q.office && !q.boss && !q.errand && !q.dead); if (!e || !api.rng.chance(T.chance)) return;
        him = e; e.office = Object.assign({}, A.office); e.wears = e.office.wears; e.name = A.name; e.looks = A.looks; e.family = 'undead'; e.type = 'phys'; e.traits = []; e._f = {};
        M.props.push(mat = { id: M.props.reduce((n, p) => Math.max(n, +p.id || 0), 0) + 1, type: 'friend', look: 'friend_kneels', state: 'hidden', x: e.x, y: e.y, ang: 0 });      // there from the beginning, so that it is painted in time
      },
      fight() { if (him && him.active) hold(); },
      tick(dt) { if (mat && mat.state === '') shuffle(dt); if (!him || !him.active) return; if (him.dead) { him = null; return; } if (him.hp <= him.maxHp / 2 * (1 + 1e-9)) kneel(); else hold(); }
    };
  } });
})(typeof window !== 'undefined' ? window : globalThis);
