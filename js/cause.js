/* What killed him and what would have helped, for the tombstone and the Chronicle. MD.Cause.of(run, stats) -> null, or
     { why, by, head, how, help, left: { name, pct, self } | null, text, bars: [[type name or '', percent], ...], whole, look: { tab, id } | null }
   It only reads: js/sim.js keeps run.took while he is being hurt, run.outstayed says how many seconds a fight went on past the patience of the others. stats: what he has without boons and buffs.
   One cause, the first of RULES that holds, in the order they stand in; one help with it, and that is a fact of the rules and never a promise. No page is needed: tools/cause-test.js.
   save.history[].why keeps the id of the cause, C.short(why, by) turns it into the end of 'Ended by ...'. Loads after js/data/epitaphs.js. */
(function (root) {
  'use strict';
  const MD = root.MD, C = MD.Cause = {}, cfg = MD.cfg, T = MD.DAMAGE_TYPES, RES = T.map(t => 'res' + t.charAt(0).toUpperCase() + t.slice(1)), PATIENCE = 40 /* no fight is granted less than 45 seconds */;
  const LOW = C.LOW = 40;                               // a resistance under this is worth naming
  const pct = v => Math.max(1, Math.round(v * 100)) + '%', big = s => s.charAt(0).toUpperCase() + s.slice(1);
  const whom = (by, title) => big(MD.Epitaphs && MD.Epitaphs.whom ? MD.Epitaphs.whom(by, title) : by.name);

  /* ---------- what he had against it. 'was' where a boon or a curse made it different from what he will have next time ---------- */
  const res = (S, t) => Math.min(cfg.resCap, (S[RES[t]] || 0) + (S.resAll || 0)), arm = (S, f) => Math.min(cfg.armourCap, S.armour / (S.armour + cfg.armourK(f))) * 100;
  function defence(c, t) {
    if (t === 6) return ''; if (!t) { const v = Math.round(arm(c.S, c.floor)), now = Math.abs(arm(c.base, c.floor) - v) < 1.5; return 'Your armour ' + (now ? 'stops ' : 'stopped ') + v + '% of physical damage.'; }
    const v = Math.round(res(c.S, t)), is = Math.abs(res(c.base, t) - v) < 1 ? ' is ' : ' was '; return v < 0 ? 'You t' + (is === ' is ' ? 'ake ' : 'ook ') + -v + '% more ' + T[t] + ' damage.' : 'Your ' + T[t] + ' resistance' + is + v + '%' + (v >= cfg.resCap ? ', the maximum.' : '.');
  }
  const stat = (c, t) => (!t ? 'armour' : t === 6 ? null : !c.base[RES[t]] && c.base.resAll ? 'resAll' : RES[t]);

  /* ---------- the causes, from the particular to the general. when(c), then [how, help, stat to look at] ----------
     c: kind, type and size (in whole lives) of the last blow, had: life before it, part(kind) and of(type): shares of what came off since the fight began, top: the type with most of it, foes: still standing, at: life he went in with */
  const last = (c, kind) => c.kind === kind || c.part(kind) >= 0.4, DOT = { burn: 'burning', poison: 'poison' }, dot = c => ['burn', 'poison'].find(k => c.part(k) >= 0.5);
  const RULES = C.RULES = [
    { id: 'sunrise', when: c => c.kind === 'sunrise', say: () => ['Time ran out.', 'Kills add time.'] },
    { id: 'trap', when: c => c.kind === 'trap', say: c => (c.had < 0.5 ? ['You had ' + pct(c.had) + ' of your life left.', '', 'trapDodge'] : ['It dealt ' + pct(Math.min(1, c.size)) + ' of your life.', c.S.trapDodge >= 1 ? 'You avoid ' + Math.round(c.S.trapDodge) + '% of traps.' : 'You avoid no traps.', 'trapDodge']) },
    { id: 'tenth', when: c => c.ten, say: c => ['You took the last hit allowed.', c.foes >= 3 ? c.foes + ' enemies were alive.' : 'Armour and life do not count here.', 'dodge'] },      // js/guest.js, A count of ten: neither armour nor life has a part in it
    { id: 'patience', when: c => c.fight && c.over >= 5 && c.t > c.over + PATIENCE, say: c => { const n = Math.pow(1.1, c.over); return ['The fight lasted ' + Math.round(c.t) + ' seconds.', 'After ' + Math.round(c.t - c.over) + ', enemies hit 10% harder each second, at the end ' + (n < 10 ? Math.max(1.1, n).toFixed(1) : MD.fmt(n)) + ' times as hard.']; } },
    { id: 'toll', when: c => last(c, 'toll'), say: () => ['Mostly rent.', 'Each payment takes up to 9% of your life. Armour does not reduce it.'] },
    { id: 'keeper', when: c => c.kind === 'keeper' || c.keeper && c.part('keeper') >= 0.4, say: c => ['This attack cannot be dodged or blocked.', defence(c, c.own), stat(c, c.own)] },
    { id: 'move', when: c => !!c.move && last(c, 'move'), say: c => ['With “' + c.move + '”.', 'A stun can interrupt every second one.'] },
    { id: 'element', when: c => c.top > 0 && c.top < 6 && c.of(c.top) >= 0.5 && res(c.S, c.top) < LOW, why: c => dot(c) || T[c.top], say: c => ['Mostly ' + (DOT[dot(c)] || T[c.top]) + '.', defence(c, c.top), stat(c, c.top)] },
    { id: 'dot', when: c => !!dot(c), why: dot, say: c => ['Mostly ' + DOT[dot(c)] + '.', 'It continues after the enemy dies.'] },
    { id: 'burst', when: c => c.kind === 'burst', say: () => ['It exploded when it died.', 'An explosion takes up to ' + cfg.blastCap * 100 + '% of your life.'] },
    { id: 'thorns', when: c => c.kind === 'thorns' || c.thorned && c.part('thorns') >= 0.4, say: () => ['It has thorns.', 'Each of your hits costs up to ' + cfg.reflectCap * 100 + '% of your life.'] },
    { id: 'paid', when: c => c.fight && c.paid >= 0.3, say: c => ['Your abilities cost you ' + (c.paid < 1 ? pct(c.paid) : 'over 100%') + ' of your life.', 'Blood price causes this.', 'ks_bloodPrice'] },
    { id: 'trick', when: c => c.fight && !!c.trick, say: c => MD.DATA.tricks[c.trick].why },
    { id: 'crowd', when: c => c.foes >= 3, say: c => [c.foes + ' enemies were still alive.', 'Attacks that hit all enemies help.'] },
    { id: 'blow', when: c => c.size >= 0.5, say: c => ['One hit dealt ' + (c.size < 1.5 ? pct(c.size) + ' of your life.' : (c.size < 100 ? +c.size.toFixed(1) : MD.fmt(c.size)) + ' times your life.'), defence(c, c.type), stat(c, c.type)] },
    { id: 'worn', when: c => c.at < LOW / 100, say: c => ['You started the fight with ' + pct(c.at) + ' of your life.', c.gave >= 0.15 ? 'You had just given up ' + pct(c.gave) + '.' : c.dry ? 'Healing is off in this descent.' : 'Life regeneration helps.'] },
    { id: 'plain', when: () => true, say: c => ['No single hit was large.', defence(c, c.top), stat(c, c.top)] }
  ];

  C.of = function (run, stats) {
    const q = run && run.took, e = q && q.end, by = run && run.killedBy; if (!by || !e || !run.S) return null;
    const sum = q.now.reduce((a, b) => a + b, 0) || 1e-9, lasting = e.fight || q.kind === 'burn' || q.kind === 'poison' || q.kind === 'burst', def = MD.DATA.enemies && MD.DATA.enemies[by.id];
    const c = { S: run.S, base: stats || run.S, floor: run.floor || 1, kind: q.kind, type: q.type, size: q.big, had: q.had, at: q.at, paid: q.paid, gave: q.gave, fight: e.fight, t: e.t, foes: e.foes, move: e.move, trick: e.trick, thorned: e.thorned, keeper: !!(def && def.keeper && def.boss), over: run.outstayed || 0, ten: !!(run.guest && run.guest.blowsMax), dry: !!run.guest && run.guest.rules.includes('dry'),
      own: def ? Math.max(0, T.indexOf(def.type)) : 0, top: q.now.indexOf(Math.max(...q.now)), of: t => q.now[t] / sum, part: k => q.by[k] / sum };
    const r = RULES.find(x => x.when(c)), [how, help, id] = r.say(c), b = e.boss, left = b ? { name: whom(b, b.title), pct: pct(b.left), self: b.self } : null, head = whom(by, e.title) + (left && left.self ? ', ' + left.pct + ' life left' : '');
    const more = [left && !left.self ? left.name + ' had ' + left.pct + ' life left.' : '', help].filter(Boolean).join(' '), t = lasting ? q.now : q.all, all = t.reduce((a, v) => a + v, 0) || 1;
    return { why: r.why ? r.why(c) : r.id, by: by.id, head, how, help: more, left, text: head + '. ' + how + (more ? ' ' + more : ''), whole: !lasting,
      bars: t.map((v, i) => [T[i] || '', Math.round(v / all * 100)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4), look: id ? { tab: 'hero', id } : def ? { tab: 'bestiary', id: by.id } : null };
  };

  /* ---------- one word of it, for the Chronicle ---------- */
  const SHORT = { patience: ', after a long fight', toll: ', mostly rent', keeper: ', with an attack you cannot dodge', burn: ', mostly burning', poison: ', mostly poison', burst: ', in an explosion', thorns: ', by thorns', paid: ', after ability costs', trick: ', with a trick', crowd: ' and other enemies', blow: ' in one hit', worn: ', at low life' };
  for (const t of T.slice(1)) SHORT[t] = ', mostly ' + t; SHORT.sunrise = SHORT.trap = SHORT.tenth = SHORT.plain = '';
  C.short = (why, by) => { const b = why === 'move' && MD.DATA.bosses && MD.DATA.bosses[by]; return b ? ', with “' + b.heavy.name + '”' : why === 'move' ? ', with a heavy attack' : C.known(why) ? SHORT[why] : ''; };
  C.known = why => why === 'move' || typeof why === 'string' && Object.prototype.hasOwnProperty.call(SHORT, why);
})(typeof window !== 'undefined' ? window : globalThis);
