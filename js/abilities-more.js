/* Marrowdeep, what the abilities learned by doing do beyond a plain definition (the fields are explained in js/data/abilities-more.js). Hangs on to a descent through the joint of js/sim.js.
   And 'As demonstrated', which is whatever killed him last: save.shown = an enemy's id, 'trap:' + the trap, 'clock', or missing. It is written at the end of a descent and holds for the next one.
   MD.Learned.of(save, w) builds its definition, and MD.Forms.of answers with it, so that pages, estimate and descent all ask the same way as for any other ability.
   No rule here needs anybody to look on. Events for the picture: 'pit' { uid, t }, 'together' {}, and 'cast' with a definition in place of an id when the bill is handed over. */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA, cfg = MD.cfg, T = MD.DAMAGE_TYPES, L = MD.Learned = {}, DEMO = L.DEMO = 'asdemonstrated', own = (o, k) => !!o && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

  /* ================= who showed him, and how ================= */
  const trapOf = s => { const l = D.things && D.things.traps, k = s.slice(5); return own(l, k) ? l[k] : null; };
  L.known = s => typeof s === 'string' && (s === 'clock' || (s.startsWith('trap:') ? !!trapOf(s) : own(D.enemies, s)));
  /* js/meta.js, on load. A save from before it: the last death that is still written down, js/meta.js does not say which trap that was */
  L.clean = function (raw, s) {
    if (L.known(raw)) return raw; if (raw !== undefined) return ''; const h = (s && s.history || []).filter(o => o.by).pop(), by = h && (h.why === 'patience' ? 'clock' : h.by === 'trap' ? 'trap:spikes' : h.by);
    return L.known(by) ? by : '';
  };
  /* js/meta.js, at the end of a descent. cause: js/cause.js. Whoever only finished what the clock had begun was not the one who taught him */
  L.finish = function (run, save, cause) {
    const by = run.killedBy; if (!by) return; let s = by.id;
    if (cause && cause.why === 'patience' || s === 'sunrise') s = 'clock';
    else if (s === 'trap') { const l = D.things && D.things.traps || {}; s = 'trap:' + (Object.keys(l).find(k => l[k].killer === by.name) || 'spikes'); }
    if (L.known(s)) save.shown = s;
  };
  /* his way of striking: the move he announces, if he has one, else what he is known for, else how large and how slow he is. A key of D.shown.how, or 'left' for what goes on afterwards */
  const MOVE = { slam: 'heavy', sweep: 'wide', volley: 'volley', breath: 'wide', grab: 'dazing', call: 'quick' };
  const TRAIT = [['exploding', 'wide'], ['swift', 'quick'], ['stunning', 'dazing'], ['draining', 'thirsty'], ['venomous', 'left'], ['burning', 'left'], ['chilling', 'left'], ['thorned', 'left'], ['cursing', 'unlucky'], ['enraging', 'heavy'], ['armoured', 'heavy']];
  L.how = function (s) {
    if (s === 'clock') return 'slow'; if (s.startsWith('trap:')) return 'left'; const e = D.enemies[s], b = D.bosses && own(D.bosses, s) && D.bosses[s].heavy, t = TRAIT.find(q => (e.traits || []).includes(q[0]));
    return b && MOVE[b.shape] || (t ? t[1] : e.speed <= 0.5 ? 'heavy' : e.speed >= 0.9 ? 'quick' : 'plain');
  };
  const who = s => (s === 'clock' ? 'the clock' : s.startsWith('trap:') ? trapOf(s).killer : MD.Epitaphs && MD.Epitaphs.whom ? MD.Epitaphs.whom({ id: s, name: D.enemies[s].name }) : D.enemies[s].name);
  const made = new Map();
  /* null: nobody has shown him yet, and the definition in the table holds */
  L.of = function (save, w) {
    const s = save && save.shown, X = D.shown, a = D.abilities[DEMO]; if (!X || !a || !L.known(s)) return null; const key = s + (w ? '/1' : ''); if (made.has(key)) return made.get(key);
    const type = s === 'clock' ? 'shadow' : s.startsWith('trap:') ? trapOf(s).type : D.enemies[s].type, k = L.how(s), h = k !== 'left' ? X.how[k] : X.left[type] || X.how.heavy, q = h.set, lasts = q.ailment && /^(bleed|burn|poison)$/.test(q.ailment.id), f = MD.Forms.list[DEMO];
    const d = Object.assign({}, a, { hits: 1, targets: 1 }, q, { dtype: type, color: X.color[type], desc: 'As demonstrated by ' + who(s) + ': ' + h.say });
    d.kind = q.kind || (type === 'phys' ? 'strike' : d.targets > 1 ? 'nova' : 'bolt');
    if (w) {      // the same in small: what is a share of the blow gets smaller with it, everything else by its chance
      const c = X.small; Object.assign(d, { power: +(q.power * c).toFixed(3), cd: a.cd * c, mana: +(a.mana * c).toFixed(1), way: f.name, desc: 'As demonstrated by ' + who(s) + ', only smaller and sooner: ' + h.say }); if (q.heal) d.heal = q.heal * c;
      if (q.ailment && !lasts) d.ailment = Object.assign({}, q.ailment, { chance: Math.round(q.ailment.chance * c) });
    }
    made.set(key, d); return d;
  };
  const of = MD.Forms.of; MD.Forms.of = (id, w) => (id === DEMO && L.of(MD.Meta && MD.Meta.save, w === 1) || of(id, w));

  /* ================= for the pages, the picture and the sums ================= */
  /* the extra facts, as js/ui/panels.js lists them. up: what his level makes of it */
  L.facts = function (a, up) {
    const f = [], pc = v => Math.round(v * up * 100) + '%';
    if (a.volley) f.push('all your dead strike at once' + (a.volley > 1 ? ', twice' : ''));
    if (a.bill) f.push('hands back ' + pc(a.bill.each) + ' of weapon damage for each blow, up to ' + a.bill.most + ' of them, shared out');
    if (a.arm) f.push('up to ' + Math.round(a.arm * cfg.armourCap * 100) + '% harder with armour');
    if (a.again) f.push('repeats the last one' + (a.again > 1 ? ' twice' : ''));
    if (a.pit) f.push((a.pit.all ? 'stuns all of them' : 'stuns the largest other one') + ' for ' + a.pit.t + 's, bosses half as long');
    if (a.rush) f.push(Math.min(100, Math.round(a.rush * up)) + '% of what is still to bleed, burn and fester, at once');
    return f;
  };
  /* the definition to draw and to hear for a cast: what went down with him, dressed as the one it looks like. Null for everybody else */
  L.look = function (id) {
    if (id && typeof id === 'object') return id; const a = own(D.abilities, id) && D.abilities[id]; if (!a || !a.learn) return null;
    const h = MD.run && MD.run.hero && MD.run.hero.abilities.find(o => o.id === id), d = h && h._d || a; return d.look ? Object.assign({}, d, d.look) : d;
  };
  /* how much harder his armour makes it (js/sums.js asks for the floor he knows) */
  L.times = (S, a, floor) => (a.arm ? 1 + a.arm * Math.min(cfg.armourCap, S.armour / (S.armour + cfg.armourK(Math.max(1, floor)))) : 1);

  /* ================= in a descent ================= */
  const HARM = { strike: 1, bolt: 1, nova: 1, dot: 1 }, FIRST = 2.5 /* a repeat with nothing to repeat */, HEAVY = 3 /* lines on the bill for a blow that was announced */;
  function attach(run, api) {
    const kit = run.hero.abilities.filter(a => D.abilities[a.id] && D.abilities[a.id].learn); if (!kit.length) return null;
    const demo = kit.find(a => a.id === DEMO); if (demo) { demo._d = L.of(api.save, !!demo._d.way) || (demo._d.way ? of(DEMO, 1) : D.abilities[DEMO]); demo.cdMax = demo._d.cd; }      // this save's own killer, whoever's page is open
    const lvl = a => 1 + cfg.abilityPerLevel / 100 * a.level, D0 = run.dealt, move = (from, to, n) => { if (n > 0 && from !== to) { D0[from] -= n; D0[to] = (D0[to] || 0) + n; } };
    let last = null, busy = false, bill = null, shout = null;

    /* one blow of his as it stands, thorns included: whoever is hard to touch has more to hand back */
    function blowOf(e) {
      const S = api.S(), wd = S.weaponDamage + (S.ks_colossus ? S.maxHp * 0.015 : 0), crit = !S.ks_perfectEdge && api.rng.chance(S.critChance);
      const v = (wd * S.physDamage + S.flatFire * S.fireDamage + S.flatFrost * S.frostDamage + S.flatStorm * S.stormDamage + S.flatShadow * S.shadowDamage) * Math.max(S.attackDamage, S.spellDamage) + (S.thorns + (S.ks_ironMaiden ? S.armour : 0)) * S.physDamage;
      return { crit, v: v * S.allDamage * (crit ? S.critMulti / 100 : 1) * (e.boss || e.champion ? S.bossDamage : 1) * (e.elite ? S.eliteDamage : 1) * api.rng.range(0.85, 1.15) };
    }
    const open = () => api.act().filter(e => !e.phased && !(e._slide > 0.12));
    function handOver() {
      const l = open(), b = bill; if (!l.length) return; bill = null; const share = b.n * b.each / l.length;      // nobody there: it is kept for the next ones
      api.emit('cast', { ability: { id: 'whirl', kind: 'strike', dtype: 'phys', hits: 1, color: '#f0e6d0' }, uids: l.map(e => e.uid), echo: true });
      for (const e of l) { if (e.dead || run.ended) continue; const h = blowOf(e); api.damage(e, h.v * share * api.through(e, 0), { type: 0, ability: 'bill', crit: h.crit }); }
    }
    /* everything still to come from what is in him already, by kind of damage */
    function rest(e) {
      const out = [0, 0, 0, 0, 0, 0], sum = l => l.reduce((n, s) => n + s.dps * Math.max(0, s.t), 0);
      out[0] = sum(e._bleeds); out[4] = sum(e._poisons) * api.through(e, 4); if (e._burn) out[1] = e._burn.dps * Math.max(0, e._burn.t) * api.through(e, 1); for (const s of e._rots) out[s.type] += s.dps * Math.max(0, s.t) * api.through(e, s.type);
      return out;
    }
    const DOES = {
      together(a) {
        for (const m of run.hero.minions) m.atk += a._d.volley; if (!shout) shout = Object.assign({}, D0);      // js/sim.js lets everybody strike who is ready, later in this same tick
        api.emit('together', {});
      },
      bill(a) { bill = { t: a._d.buff.dur * api.S().buffDuration, each: a._d.bill.each * lvl(a), most: a._d.bill.most, n: bill ? Math.min(bill.n, a._d.bill.most) : 0 }; list(); },
      sameagain(a) {
        if (!last || busy) return;
        for (let i = 0; i < a._d.again && !run.ended; i++) { const id = last.id, was = D0[id] || 0; busy = true; try { api.invoke(id, true); } finally { busy = false; } move(id, a.id, (D0[id] || 0) - was); }
      },
      opengrave(a) {
        const p = a._d.pit, l = open().filter(e => run.time >= e._stunOk), others = l.filter(e => e.uid !== run.hero.target), size = e => e.hp + e.shield;
        for (const e of p.all ? l : (others.length ? others : l).sort((x, y) => size(y) - size(x)).slice(0, 1)) { api.ailment(e, 'stun', 1, 1, p.t); if (e.status.stun.t > 0) api.emit('pit', { uid: e.uid, t: e.status.stun.t }); }
      },
      hurryalong(a) {
        const k = Math.min(1, a._d.rush / 100 * lvl(a));
        for (const e of a._d.targets > 1 ? api.act() : api.act().filter(o => o.uid === run.hero.target)) rest(e).forEach((n, type) => { if (n > 0 && !e.dead && !run.ended) api.damage(e, n * k, { type, ability: a.id }); });
      }
    };
    const list = () => { const b = bill && run.hero.buffs.find(o => o.id === 'bill'); if (b) b.stacks = bill.n; };

    return {
      blow(e, raw, info) {
        if (info.src !== 'ability') return raw; if (info.ability === 'deadweight') return raw * L.times(api.S(), run.hero.abilities.find(a => a.id === 'deadweight')._d, run.floor);
        return info.ability === 'sameagain' && !last ? raw * FIRST : raw;
      },
      cast(a, echo) { if (DOES[a.id]) DOES[a.id](a, echo); if (!busy && a.id !== 'sameagain' && HARM[a._d.kind]) last = a; },
      struck(e, how, info) { if (bill && bill.t > 0 && how !== 'dodged' && !info.again) { bill.n = Math.min(bill.most, bill.n + (info.heavy ? HEAVY : 1)); list(); } },
      tick(dt) {
        if (shout) { for (const k in D0) if (k === 'helpers' || own(D.abilities, k) && D.abilities[k].kind === 'summon') move(k, 'together', D0[k] - (shout[k] || 0)); shout = null; }      // what the shout was good for is its own
        if (bill && (bill.t > 0 && (bill.t -= dt) > 0 || run.state !== 'combat')) return; if (bill) { if (bill.n) handOver(); else bill = null; }
      }
    };
  }
  (MD.Extras = MD.Extras || []).push({ id: 'learned', attach });
})(typeof window !== 'undefined' ? window : globalThis);
