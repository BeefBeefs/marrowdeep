/* Marrowdeep panels: hero, disciplines, gear, abilities, vocations, bestiary, deeds, burial, chronicle, settings.
   Every panel is a list of keyed blocks of HTML. A repaint rebuilds the strings, skips blocks that did not change and
   morphs the rest in place, so scroll position, focus and running transitions survive live updates. */
(function (root) {
  'use strict';
  const MD = root.MD, esc = MD.esc, fmt = MD.fmt, clamp = MD.clamp;
  const D = MD.DATA;
  const vals = o => o ? Object.values(o) : [];
  const cap = s => s && !/^x\d/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s || '';      // a factor (x407) keeps its small x
  const plural = (n, one, many) => fmt(n) + ' ' + (n === 1 ? one : many || one + 's');
  const pct = v => Math.round(clamp(v || 0, 0, 1) * 1000) / 10;

  /* ---------- shared UI helpers (the HUD uses these too) ---------- */
  const UI = MD.UI = MD.UI || {};
  UI.BONE = '#efe3cf'; UI.DIM = '#b39d93';
  UI.TYPE = {
    phys: { name: 'physical', color: '#efe3cf' }, fire: { name: 'fire', color: '#ff9150' }, frost: { name: 'frost', color: '#93d2ff' },
    storm: { name: 'storm', color: '#f6e27a' }, venom: { name: 'venom', color: '#a9d95a' }, shadow: { name: 'shadow', color: '#c39af5' }
  };
  UI.AILMENTS = {
    bleed: { name: 'Bleeding', icon: 'blood', color: '#ef6a55' }, burn: { name: 'Burning', icon: 'flame', color: '#ff9150' },
    poison: { name: 'Poisoned', icon: 'venom', color: '#a9d95a' }, chill: { name: 'Chilled', icon: 'snow', color: '#93d2ff' },
    shock: { name: 'Shocked', icon: 'bolt', color: '#f6e27a' }, stun: { name: 'Stunned', icon: 'star', color: '#efe3cf' },
    curse: { name: 'Cursed', icon: 'eye', color: '#c39af5' }
  };
  UI.icon = function (id, size, color, cls) {
    if (MD.Icons && MD.Icons.html) return MD.Icons.html(id, { size: size || 20, color: color || UI.BONE, cls: cls || '' });
    return '<span class="ico-none ' + (cls || '') + '" style="width:' + (size || 20) + 'px;height:' + (size || 20) + 'px;background:' + (color || UI.BONE) + '"></span>';
  };
  UI.iconUrl = (id, color) => MD.Icons && MD.Icons.url ? MD.Icons.url(id, color || UI.BONE) : '';
  UI.itemUrl = function (it) {
    if (MD.Icons && MD.Icons.item) { try { const u = MD.Icons.item(it); if (u) return typeof u === 'string' ? u : u.toDataURL(); } catch (e) { /* fall through to the plain icon */ } }
    return UI.iconUrl(it.icon || 'sword', rarity(it.rarity).color);
  };
  UI.itemName = it => { try { return MD.Items && MD.Items.name ? MD.Items.name(it) : it.name; } catch (e) { return it.name || 'Something'; } };
  /* the rarity in notches, for eyes that do not tell the colours apart. Goes inside something with a position; cls 'in' puts it in a line of text */
  UI.pips = (r, cls) => (r > 0 ? '<i class="rar n' + clamp(r | 0, 1, 4) + (cls ? ' ' + cls : '') + '" aria-hidden="true"></i>' : '');
  UI.tip = html => ' data-tip="' + esc(html) + '"';
  UI.bar = (f, cls, label) => '<span class="bar ' + (cls || '') + '"' + (label ? ' role="img" aria-label="' + esc(label) + '"' : ' aria-hidden="true"') + '><i style="transform:scaleX(' + (pct(f) / 100).toFixed(3) + ')"></i></span>';
  /* the app may name its tab switch differently; fall back to showing the panel directly */
  UI.go = function (tab, focus) {
    const A = MD.App || {};
    (A.showTab || A.show || A.tab || (id => { if (id !== 'tree') MD.Panels.show(id); })).call(A, tab);
    if (tab === 'tree' && focus && MD.TreeView && MD.TreeView.focus) MD.TreeView.focus(focus);
  };
  UI.setPref = function (key, value) {
    const M = MD.Meta; if (!M) return;
    if (key === 'autoDescend' && MD.App && MD.App.setAuto) return void MD.App.setAuto(value);
    // the save only keeps on/off for sound and music, so exact volumes live beside them and are restored by syncVolume
    if (key === 'sound' || key === 'music') prefs()[key + 'Vol'] = value;
    if (key === 'autoMeet' && MD.run && !MD.run.ended) MD.run.autoMeet = !!value;      // counts from the next stranger on, not from the next descent
    if (M.setPref) M.setPref(key, value); else { prefs()[key] = value; if (M.persist) M.persist(); MD.bus.emit('change', { what: 'prefs' }); }
  };
  function syncVolume() { const p = prefs(); for (const k of ['sound', 'music']) if (typeof p[k + 'Vol'] === 'number') p[k] = p[k + 'Vol']; }
  const rarity = r => MD.RARITIES[r] || MD.RARITIES[0];
  const prefs = UI.prefs = () => { const M = MD.Meta; return (M && (M.prefs || (M.save && M.save.prefs))) || {}; };
  const sfx = UI.sfx = name => { try { if (MD.Audio && MD.Audio.play) MD.Audio.play(name); } catch (e) { /* sound is never worth an error */ } };
  const toast = UI.toast = t => { if (MD.App && MD.App.toast) MD.App.toast(t); };

  /* ---------- in-place DOM morph ---------- */
  const tpl = document.createElement('template');
  function morphEl(a, b) {
    if (a.isEqualNode(b)) return; const spr = a.dataset.spr;
    for (const at of [...b.attributes]) if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
    for (const at of [...a.attributes]) if (!b.hasAttribute(at.name)) {
      if (at.name === 'src' && spr && spr === b.dataset.spr) continue;   // lazily drawn portrait
      if (at.name === 'open' && a.nodeName === 'DETAILS') continue;
      a.removeAttribute(at.name);
    }
    if (a.nodeName === 'TEXTAREA') return;
    if (a.nodeName === 'INPUT') { if (a !== document.activeElement || a.type === 'checkbox') { a.checked = b.checked; if (a.type !== 'checkbox') a.value = b.value; } return; }
    morphKids(a, b);
    if (a.nodeName === 'SELECT' && a !== document.activeElement) { const s = b.querySelector('option[selected]'); if (s) a.value = s.value; }
  }
  function morphKids(a, b) {
    const keyed = new Map();
    for (const c of a.children) if (c.dataset.k) keyed.set(c.dataset.k, c);
    let cur = a.firstChild;
    for (const want of [...b.childNodes]) {
      const k = want.nodeType === 1 ? want.dataset.k : '';
      let have = null;
      if (k) have = keyed.get(k) || null;
      else if (cur && cur.nodeName === want.nodeName && !(cur.dataset && cur.dataset.k)) have = cur;
      if (have && have.nodeName !== want.nodeName) have = null;
      if (!have) { a.insertBefore(want, cur); continue; }
      if (have !== cur) a.insertBefore(have, cur); 
      if (have.nodeType === 1) morphEl(have, want); else if (have.data !== want.data) have.data = want.data;
      cur = have.nextSibling;
    }
    while (cur) { const n = cur.nextSibling; a.removeChild(cur); cur = n; }
  }
  /* blocks: [[key, html with one root element], ...] */
  function paintBlocks(host, blocks) {
    const cache = host._html || (host._html = new Map()), nodes = host._nodes || (host._nodes = new Map()), alive = new Set();
    const focused = host.contains(document.activeElement) ? document.activeElement : null;
    let cur = host.firstElementChild;
    for (const [key, html] of blocks) {
      if (!html) continue;
      alive.add(key);
      let n = nodes.get(key);
      if (cache.get(key) !== html) {
        tpl.innerHTML = html; const want = tpl.content.firstElementChild;
        if (n && n.nodeName === want.nodeName) morphEl(n, want);
        else { if (n) { if (n === cur) cur = n.nextElementSibling; n.remove(); } n = document.importNode(want, true); nodes.set(key, n); }
        cache.set(key, html);
      }
      if (n !== cur) host.insertBefore(n, cur); else cur = cur.nextElementSibling;
    }
    for (const [key, n] of nodes) if (!alive.has(key)) { n.remove(); nodes.delete(key); cache.delete(key); }
    if (focused && focused !== document.activeElement && host.contains(focused)) focused.focus({ preventScroll: true });
  }

  /* a creature made small once, so that every one of them has pixels of the same size: the mean of what falls into each new pixel, then a dark line round it. shade: only its shape */
  const minis = {};
  UI.mini = function (id, size, shade) {
    const key = id + '@' + size + (shade ? '?' : ''); if (minis[key]) return minis[key]; const K = MD.SpriteKit, s = MD.Sprites && MD.Sprites.get(id, 'idle0'); if (!s) return '';
    const d = K.flat(s).getContext('2d').getImageData(0, 0, s.w, s.h).data; let x0 = s.w, y0 = s.h, x1 = -1, y1 = -1; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (d[(y * s.w + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = y; } if (x1 < 0) return '';
    const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.max(1, w / (size - 2), h / (size - 1)), W = Math.floor(w / k), H = Math.floor(h / k), ox = (size - W) >> 1, oy = size - H, c = K.cv(size, size), g = c.getContext('2d'), im = g.createImageData(size, size), o = im.data, on = (x, y) => x >= 0 && y >= 0 && x < size && y < size && o[(y * size + x) * 4 + 3] === 255;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ax = x0 + x * k, ay = y0 + y * k, bx = ax + k, by = ay + k; let r = 0, v = 0, b = 0, m = 0;
      for (let j = Math.floor(ay); j < by && j <= y1; j++) for (let i = Math.floor(ax); i < bx && i <= x1; i++) { const q = (j * s.w + i) * 4, u = Math.max(0, Math.min(i + 1, bx) - Math.max(i, ax)) * Math.max(0, Math.min(j + 1, by) - Math.max(j, ay)) * d[q + 3] / 255; r += d[q] * u; v += d[q + 1] * u; b += d[q + 2] * u; m += u; }
      if (m < k * k * 0.45) continue; const p = ((oy + y) * size + ox + x) * 4, t = [r / m, v / m, b / m], l = (t[0] + t[1] + t[2]) / 3; for (let i = 0; i < 3; i++) o[p + i] = Math.max(0, Math.min(255, (l + (t[i] - l) * 1.12 - 96) * 1.14 + 102)); o[p + 3] = 255;
    }
    if (shade) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (on(x, y)) { const p = (y * size + x) * 4, rim = !on(x - 1, y) || !on(x, y - 1); o[p] = rim ? 112 : 74; o[p + 1] = rim ? 86 : 54; o[p + 2] = rim ? 92 : 60; }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) { const p = (y * size + x) * 4; o[p] = 14; o[p + 1] = 8; o[p + 2] = 11; o[p + 3] = 254; }
    g.putImageData(im, 0, 0); return (minis[key] = c.toDataURL());
  };
  /* portraits are drawn pixel by pixel, so do one a frame, and only those in or near the visible part of their panel */
  const sprQueue = []; let sprBusy = false;
  function queueSprites(host) {
    const eye = host._eye || (host._eye = new IntersectionObserver(l => {
      for (const x of l) if (x.isIntersecting) { eye.unobserve(x.target); sprQueue.push(x.target); }
      if (!sprBusy && sprQueue.length) { sprBusy = true; requestAnimationFrame(drainSprites); }
    }, { root: host, rootMargin: '300px 0px' }));
    for (const im of host.querySelectorAll('img[data-spr]:not([src])')) if (!im._q) { im._q = 1; eye.observe(im); }
  }
  function drainSprites() {
    const t0 = performance.now();
    while (sprQueue.length) {
      const im = sprQueue.shift(); im._q = 0; if (!im.offsetParent) continue;        // gone, or its panel is shut: asked for again when that opens
      const it = im.dataset.spr.startsWith('it:');      // something out of the book: small, so several a frame
      const small = /^(\w+)@(\d+)(\?)?$/.exec(im.dataset.spr);
      let u = ''; try { u = it ? MD.FindsUI.url(im.dataset.spr) : small ? UI.mini(small[1], +small[2], !!small[3]) : MD.Sprites && MD.Sprites.url(im.dataset.spr); } catch (e) { console.error(e); }
      im.src = u || UI.iconUrl('skull'); if (!it || performance.now() - t0 > 5) break;
    }
    if (sprQueue.length) requestAnimationFrame(drainSprites); else sprBusy = false;
  }

  /* ---------- words ---------- */
  const COUNTER = {
    hits: 'landing hits', crits: 'critical hits', kills: 'killing', bossKills: 'killing bosses', eliteKills: 'killing elites', overkills: 'overkill', executes: 'executions',
    multikills: 'killing several at once', doubleStrikes: 'double strikes', firstStrikes: 'striking first',
    hits_spade: 'hitting with a spade', hits_sword: 'hitting with a sword', hits_axe: 'hitting with an axe', hits_mace: 'hitting with a mace', hits_dagger: 'hitting with a dagger',
    hits_spear: 'hitting with a spear', hits_staff: 'hitting with a staff',
    kills_undead: 'killing the undead', kills_beast: 'killing beasts', kills_construct: 'breaking constructs', kills_heretic: 'killing heretics', kills_aberration: 'killing aberrations', kills_demon: 'killing demons',
    hits_phys: 'physical hits', hits_fire: 'fire hits', hits_frost: 'frost hits', hits_storm: 'storm hits', hits_venom: 'venom hits', hits_shadow: 'shadow hits',
    casts: 'using abilities', casts_strike: 'using strikes', casts_bolt: 'using bolts', casts_nova: 'using bursts', casts_buff: 'using boosts', casts_heal: 'using heals', casts_summon: 'using summons', manaSpent: 'spending mana',
    bleeds: 'causing bleeds', burns: 'setting things alight', poisons: 'poisoning', chills: 'chilling', shocks: 'shocking', stuns: 'stunning', dotTicks: 'damage over time',
    dmgTaken: 'being hurt', dodges: 'dodging', blocks: 'blocking', thornsHits: 'being hit while thorned', wardAbsorbed: 'ward soaking damage', healed: 'healing', lifestolen: 'stealing life',
    lowHpTime: 'time spent nearly dead', lowHpKills: 'killing while nearly dead', flasks: 'drinking flasks', revives: 'standing back up',
    minionHits: 'minion hits', minionKills: 'minion kills', minionGuards: 'minions taking hits for you',
    steps: 'walking', floors: 'taking stairs', bossFloors: 'clearing boss floors', roomsExplored: 'exploring rooms', chests: 'opening chests', traps: 'finding traps', trapsDodged: 'stepping over traps',
    secrets: 'finding secrets', shrines: 'praying at shrines', dungeonTime: 'time underground', rests: 'resting on stairs',
    goldEarned: 'earning gold', marrowEarned: 'earning marrow', itemsFound: 'finding items', itemsSalvaged: 'salvaging', itemsEnhanced: 'enhancing gear', raresFound: 'finding rares', mythicsFound: 'finding mythics',
    boonsTaken: 'taking boons', levelsGained: 'gaining run levels', deaths: 'dying', runs: 'going back down', nodesBought: 'buying tree nodes', burials: 'being buried', offlineMinutes: 'staying away'
  };
  const TRAITS = UI.TRAITS = {
    evasive: 'Dodges a fifth of attacks', armoured: 'Twice the armour', venomous: 'Hits poison', burning: 'Hits burn', chilling: 'Hits slow your attacks', draining: 'Heals from the damage it deals',
    splitting: 'Splits in two when killed', thorned: 'Hurts to hit', enraging: 'Faster when nearly dead', summoner: 'Calls for help', cursing: 'Curses weaken your blows', shielding: 'Raises shields',
    exploding: 'Bursts when killed', stunning: 'Hits can stun', swift: 'Strikes the moment it sees you', phasing: 'Slips out of reach now and then',
    rallying: 'Friends hit a fifth harder', mending: 'Patches up its friends', guarding: 'Friends take a quarter less', thieving: 'Steals gold until killed', snuffing: 'Hits drain mana',
    avenging: 'Faster for each friend lost', ramping: 'Hits harder every time, until stunned'
  };
  const RANKS = ['Unstudied', 'Noted', 'Studied', 'Dissected', 'Exhausted'];
  const SLOT_NAME = { weapon: 'Weapon', offhand: 'Off hand', helm: 'Helm', chest: 'Chest', gloves: 'Gloves', boots: 'Boots', belt: 'Belt', amulet: 'Amulet', ring1: 'First ring', ring2: 'Second ring', ring: 'Ring' };
  const SLOT_ICON = { weapon: 'sword', offhand: 'shield', helm: 'helm', chest: 'chest', gloves: 'gloves', boots: 'boots', belt: 'belt', amulet: 'amulet', ring1: 'ring', ring2: 'ring' };
  const ATTR_ICON = { might: 'fist', finesse: 'feather', vigor: 'heart', wit: 'book', resolve: 'anvil', luck: 'clover' };
  /* what one point of each attribute gives; mirrors ATTR in stats.js, which keeps it private */
  const ATTR = {
    might: [['physDamage', 'inc', 1], ['attackDamage', 'inc', 0.5]], finesse: [['attackSpeed', 'inc', 0.4], ['critChance', 'inc', 0.6]], vigor: [['maxHp', 'inc', 1.2], ['hpRegen', 'add', 0.05]],
    wit: [['spellDamage', 'inc', 1], ['cooldownRate', 'inc', 0.4]], resolve: [['armour', 'inc', 1], ['ward', 'inc', 1], ['mana', 'inc', 0.8]], luck: [['goldGain', 'inc', 0.6], ['itemRarity', 'inc', 0.6], ['itemFind', 'inc', 0.6]]
  };
  UI.counterText = k => COUNTER[k] || (MD.COUNTER_TEXT && MD.COUNTER_TEXT[k]) || k;

  /* ---------- state that belongs to the panels, not the save ---------- */
  const ui = {
    hero: { open: null, all: false, src: 'camp' }, disc: { open: null, group: 'all', sort: 'group' }, gear: { sel: null, slot: null, sort: 'new', bulk: 0, page: 'sack' },
    abil: { slot: 0, open: null }, asks: { all: false }, beast: { open: null }, deeds: { filter: 'open' }, burial: { first: false }, chron: { sel: null }, settings: { note: '', noteBad: false, old: null }, armed: null, way: ''
  };
  let armTimer = 0, armedAt = 0;
  /* destructive buttons need a second press within 5 seconds, a save in the box within 15, since there is a comparison to read. The two that ask with a paragraph wait to be answered */
  function arm(id) {
    clearTimeout(armTimer);
    if (ui.armed === id) { ui.armed = null; return true; }
    ui.armed = id; armedAt = performance.now(); if (!/^(bury|exhume|turn)$/.test(id)) armTimer = setTimeout(() => { ui.armed = null; dirty = true; }, id === 'import' ? 15000 : 5000); return false;
  }
  const armBtn = (id, act, label, sure, attrs, cls) => '<button type="button" class="btn ' + (cls || '') + (ui.armed === id ? ' armed' : '') + '" data-act="' + act + '" ' + (attrs || '') + '>' + (ui.armed === id ? sure : label) + '</button>';

  /* ---------- small builders ---------- */
  const head = (title, sub, right) => '<header class="p-head"><div><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (right || '') + '</header>';
  const group = (title, right) => '<div class="p-group"><h3>' + esc(title) + '</h3>' + (right ? '<span>' + right + '</span>' : '') + '</div>';
  const modLines = mods => mods && mods.length ? '<ul class="mods">' + MD.Stats.html(mods) + '</ul>' : '';
  /* sums mods with the same stat and kind so long lists read as totals */
  function merge(mods) {
    const m = new Map();
    for (const x of mods || []) {
      const k = x[0] + x[1], o = m.get(k);
      if (!o) m.set(k, [x[0], x[1], x[2]]);
      else if (x[1] === 'more') o[2] = ((1 + o[2] / 100) * (1 + x[2] / 100) - 1) * 100;
      else if (MD.STATS[x[0]] && MD.STATS[x[0]].unit === 'flag') o[2] = 1;
      else o[2] += x[2];
    }
    return [...m.values()].filter(x => Math.abs(x[2]) > 1e-9);
  }
  /* numbers first in one list, then keystone rules as sentences of their own. No full stop at the end, callers add one */
  function modText(mods) {
    const all = merge(mods), rule = m => MD.STATS[m[0]] && MD.STATS[m[0]].unit === 'flag';
    return [all.filter(m => !rule(m)).map(MD.Stats.text).join(', '), ...all.filter(rule).map(m => MD.Stats.text(m).replace(/\.$/, ''))].filter(Boolean).join('. ');
  }
  const select = (act, label, opts, val) => '<label class="pick"><span>' + esc(label) + '</span><select data-change="' + act + '">' + opts.map(o => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select></label>';
  const toggle = (key, label, sub, on) => '<label class="tog"><input type="checkbox" data-change="pref" data-pref="' + key + '"' + (on ? ' checked' : '') + '><span class="tog-box" aria-hidden="true"></span><span><b>' + esc(label) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></label>';
  const levelBar = (o, cls) => UI.bar(o && o.next && !o.capped ? o.xp / o.next : 1, cls);

  const save = () => MD.Meta.save;
  const can = k => !!MD.Meta && typeof MD.Meta[k] === 'function';
  const stats = () => MD.Meta.stats();
  const deepest = () => Math.max(1, save().maxFloorEver || (save().best && save().best.floor) || 1);

  function abilityLevel(id) { const M = MD.Meta; return (M && M.abilityLevel && M.abilityLevel(id)) || { level: 0, xp: 0, next: 1 }; }

  /* ================= hero ================= */
  /* A descent keeps the bonuses it started with, so remember those and add what it has picked up since. */
  const startedWith = new WeakMap();
  function runSources(run) {
    const from = startedWith.get(run) || MD.Meta.sources(), out = run.guest && MD.Guest ? MD.Guest.shown(run, from) : from.slice(), lvl = run.hero.level;
    if (lvl > 1) out.push({ label: 'Level ' + lvl, group: 'This descent', mods: MD.Stats.scale(MD.cfg.levelMods, lvl - 1) });
    for (const id in run.boons) { const b = D.boons[id], n = run.boons[id]; if (b && n) out.push({ label: b.name + (n > 1 ? ' x' + n : ''), group: 'This descent', mods: MD.Stats.scale(b.mods || [], n) }); }
    const at = run.place && MD.Exhume && MD.Exhume.PLACES[run.place]; if (at) out.push({ label: at.name, group: 'This descent', mods: at.mods });
    for (const b of run.hero.buffs || []) if (b._mods) out.push({ label: b.name, group: 'This descent', mods: b._mods });
    if (run.S.ks_spellblade) out.push({ label: 'Spellblade', group: 'This descent', mods: [['attackDamage', 'inc', run.S._incSpell / 2]] });
    return out;
  }
  function heroBlocks() {
    const M = MD.Meta, run = MD.run && !MD.run.ended && MD.run.S ? MD.run : null, live = ui.hero.src === 'run' && run;
    const S = live ? run.S : stats(), v = D.vocations && D.vocations[save().voc], vl = v ? M.vocationLevel(v.id) : { level: 0 };
    const floor = live ? run.floor : deepest(), est = M.estimate(S), armoured = Math.min(MD.cfg.armourCap, S.armour / (S.armour + MD.cfg.armourK(floor))), srcs = live ? runSources(run) : M.sources();
    const out = [];
    out.push(['head', '<header class="p-hero"><div class="p-hero-face px">' + UI.icon(v ? v.icon : 'spade', 60) + '</div><div><h2>' + esc(MD.Name.text() || (v ? v.name : 'Gravedigger')) + '</h2><p>' + (MD.Name.text() ? esc(v ? v.name : 'Gravedigger') + ', level ' : 'Vocation level ') + vl.level + ', deepest floor&nbsp;' + deepest() + '</p><button type="button" class="btn small p-hero-n" data-act="rename">' + (MD.Name.text() ? 'Change name' : 'Choose a name') + '</button></div>' +
      '<div class="p-power"><b>' + fmt(M.power()) + '</b><span>power</span></div></header>']);
    out.push(['est', '<dl class="tri">' +
      '<div' + UI.tip('A rough average of attacks, abilities, ailments and minions against one plain enemy.') + '><dt>Damage each second</dt><dd>' + fmt(est.dps, est.dps < 100 ? 1 : 0) + '</dd></div>' +
      '<div' + UI.tip('How much it takes to put you down, after armour, dodging, blocking and healing.') + '><dt>Toughness</dt><dd>' + fmt(est.life) + '</dd></div>' +
      '<div' + UI.tip('Physical damage stopped by your armour on floor ' + floor + '.') + '><dt>Armour stops</dt><dd>' + Math.round(armoured * 100) + '%</dd></div></dl>']);
    out.push(...fromBlocks());
    if (MD.LateUI) out.push(...MD.LateUI.hero(group));
    if (run) out.push(['src', '<div class="seg" role="group" aria-label="Which numbers">' + [['camp', 'At camp'], ['run', 'This descent']].map(o => '<button type="button" data-act="heroSrc" data-v="' + o[0] + '" aria-pressed="' + ((live ? 'run' : 'camp') === o[0]) + '">' + o[1] + '</button>').join('') + '</div>']);
    out.push(['attrs', '<div class="attrs">' + MD.ATTRS.map(a => '<button type="button" class="attr' + (ui.hero.open === a ? ' on' : '') + '" data-act="stat" data-id="' + a + '" aria-expanded="' + (ui.hero.open === a) + '">' + UI.icon(ATTR_ICON[a], 40, '#cdb8a4') + '<b>' + fmt(S[a]) + '</b><span>' + esc(MD.STATS[a].name) + '</span></button>').join('') + '</div>']);
    if (MD.ATTRS.includes(ui.hero.open)) out.push(['attrmore', statMore(ui.hero.open, srcs, S)]);
    let hidden = 0;
    for (const g of MD.STAT_GROUPS) {
      if (g === 'Attributes') continue;
      const keys = Object.keys(MD.STATS).filter(k => MD.STATS[k].group === g), rows = [];
      for (const k of keys) {
        const d = MD.STATS[k], changed = d.unit === 'flag' ? S[k] > 0 : Math.abs(S[k] - d.base) > 1e-6;
        if (!changed && !ui.hero.all && (d.base === 0 || d.unit === 'mult' || d.unit === 'flag') && ui.hero.open !== k) { hidden++; continue; }
        const open = ui.hero.open === k;
        rows.push(['s-' + k, '<div class="stat' + (changed ? '' : ' plain') + (open ? ' on' : '') + '"><button type="button" data-act="stat" data-id="' + k + '" aria-expanded="' + open + '"><span>' + esc(d.name) + '</span><b>' + esc(MD.Stats.show(k, S[k])) + '</b></button>' + (open ? statMore(k, srcs, S) : '') + '</div>']);
      }
      if (rows.length) out.push(['g-' + g, group(g)], ...rows);
    }
    // keystones he owns but has put down for now: they count for nothing, so none of the numbers above knows about them
    const put = Object.keys(save().rest || {}).map(id => D.tree && D.tree.nodes[id]).filter(n => n && can('resting') && M.resting(n.id) && M.nodeRank(n.id) > 0);
    if (put.length) out.push(['g-rest', group('Laid to rest', 'does nothing until you take it up')], ...put.map(n => ['rest-' + n.id, '<div class="stat plain"><button type="button" data-act="tree" data-id="' + esc(n.id) + '"' + UI.tip('<h3>' + esc(n.name) + '</h3><p>' + esc(modText(n.mods)) + '.</p>') + '><span>' + esc(n.name) + '</span><b>See it</b></button></div>']));
    out.push(['all', '<button type="button" class="btn ghost wide" data-act="heroAll">' + (ui.hero.all ? 'Hide what you do not have' : 'Show ' + hidden + ' more stats you have not touched') + '</button>']);
    return out;
  }
  /* what did the work on the last descent (js/sums.js). Not there before two sources have a real part in it */
  function fromBlocks() {
    const rows = MD.Sums ? MD.Sums.rows(save()) : [], open = ui.hero.from; if (!rows.length) return [];
    return [['from', '<div class="stat from' + (open ? ' on' : '') + '"><button type="button" data-act="heroFrom" aria-expanded="' + !!open + '"><span>Where it came from, last time down</span><b>' + (open ? 'Close' : 'Show') + '</b></button>' +
      (open ? '<div class="stat-more"><ul>' + rows.map(r => '<li>' + (r.icon ? UI.icon(r.icon, 20) : '<i class="from-n" aria-hidden="true"></i>') + '<span>' + esc(r.name) + '</span>' + UI.bar(r.pct / 100) + '<b>' + r.pct + '%</b></li>').join('') + '</ul><p class="fine">Only what came off their life. Hitting a dead man harder counts for nothing.</p></div>' : '') + '</div>']];
  }
  /* everything that feeds one stat, then the sum: flat amounts first, percentages added together, "more" and "less" multiplied last */
  function statMore(key, srcs, S) {
    const d = MD.STATS[key], rows = [], flag = d.unit === 'flag'; let flat = d.base, inc = 0, more = 1, last = '', n = 0;
    const line = (label, m) => { n++; if (m[1] === 'add') flat += m[2]; else if (m[1] === 'inc') inc += m[2]; else more *= 1 + m[2] / 100; return '<li><span>' + esc(label) + '</span><b class="' + (MD.Stats.isGood(m) ? 'good' : 'bad') + '">' + (flag ? (m[2] < 0 ? 'No' : 'Yes') : esc(shortMod(m))) + '</b></li>'; };
    if (!flag) rows.push('<li><span>Everyone starts with</span><b>' + esc(MD.Stats.show(key, d.base)) + '</b></li>');
    for (const a of MD.ATTRS) for (const m of ATTR[a]) if (m[0] === key) rows.push(line(MD.STATS[a].name + ', ' + (+S[a].toFixed(1)) + ' points', [key, m[1], m[2] * S[a]]));
    for (const b of srcs) {
      const mods = merge(b.mods.filter(m => m[0] === key)); if (!mods.length) continue;
      if (b.group && b.group !== last && b.group !== b.label) rows.push('<li class="sub">' + esc(cap(b.group)) + '</li>'); last = b.group;
      for (const m of mods) rows.push(line(b.label, m));
    }
    if (!n) rows.push('<li class="none">Nothing you own changes this yet.</li>');
    else if (!flag) {
      const v = flat * Math.max(0, 1 + inc / 100) * more, capped = Math.abs(v - S[key]) > 0.005 * Math.max(1, Math.abs(v)) && (v > d.max || v < d.min), times = x => '<i>&times;</i> ' + (x < 1000 ? +x.toFixed(2) : fmt(x));
      rows.push('<li class="total"><span>Together' + (inc || more !== 1 ? ' <small>' + esc(MD.Stats.show(key, flat)) + (inc ? ' ' + times(Math.max(0, 1 + inc / 100)) : '') + (more !== 1 ? ' ' + times(more) : '') + '</small>' : '') + '</span><b>' + esc(MD.Stats.show(key, S[key])) + (capped ? ', capped' : '') + '</b></li>');
    }
    return '<div class="stat-more"><p>' + esc(d.desc) + '</p><ul>' + rows.join('') + '</ul>' + (isFinite(d.max) && !flag ? '<p class="fine">Never above ' + esc(MD.Stats.show(key, d.max)) + '.</p>' : '') + '</div>';
  }
  function shortMod(m) {
    const u = MD.STATS[m[0]].unit, big = m[1] === 'add' ? null : MD.factor(m[1], m[2]); if (big) return big; const n = Math.abs(m[2]), t = n >= 1000 ? fmt(n) : String(+n.toFixed(n < 10 ? 2 : 1)), sg = m[2] < 0 ? '-' : '+';
    return m[1] === 'more' ? t + '% ' + (m[2] < 0 ? 'less' : 'more') : sg + t + (m[1] === 'inc' ? '%' : u === 'pct' ? ' points' : '');
  }

  /* ================= disciplines ================= */
  const trained = {}, lastXp = {}, levelled = [];
  function sampleDisciplines() {
    const now = Date.now(), sv = save().disc || {};
    for (const id in sv) { const v = sv[id].l * 1e9 + sv[id].x; if (lastXp[id] != null && v !== lastXp[id]) trained[id] = now; lastXp[id] = v; }
  }
  function discBlocks() {
    const M = MD.Meta, all = vals(D.disciplines), st = ui.disc, now = Date.now();
    sampleDisciplines();
    const info = {}; for (const d of all) info[d.id] = M.disc(d.id);
    const known = all.filter(d => info[d.id].level > 0).length, out = [];
    out.push(['head', head('Disciplines', 'Nobody teaches these. You get better at what you keep doing, and dying does not undo it.', '<div class="p-sum"><b>' + fmt(M.discTotal()) + '</b><span>levels in ' + known + ' of ' + all.length + '</span></div>')]);
    if (levelled.length) out.push(['late', '<div class="late"><h4>Lately improved</h4><div class="late-row">' + levelled.map(id => D.disciplines[id] ? '<button type="button" class="chip" data-k="' + id + '" data-act="discJump" data-id="' + id + '">' + UI.icon(D.disciplines[id].icon, 20) + '<span>' + esc(D.disciplines[id].name) + '</span><b>' + info[id].level + '</b></button>' : '').join('') + '</div></div>']);
    const groups = [...new Set(all.map(d => d.group))];
    out.push(['tools', '<div class="tools">' + select('discGroup', 'Show', [['all', 'Every group'], ['known', 'Only trained'], ...groups.map(g => [g, g])], st.group) + select('discSort', 'Order', [['group', 'By group'], ['recent', 'Recently trained'], ['level', 'Highest level'], ['close', 'Closest to a level'], ['name', 'Name']], st.sort) + '</div>']);
    let list = all.filter(d => st.group === 'all' || (st.group === 'known' ? info[d.id].level > 0 : d.group === st.group));
    const row = d => ['d-' + d.id, discRow(d, info[d.id], now)];
    if (st.sort === 'group') {
      for (const g of groups) {
        const l = list.filter(d => d.group === g); if (!l.length) continue;
        out.push(['g-' + g, group(g, l.filter(d => info[d.id].level > 0).length + ' of ' + l.length + ' trained')], ...l.map(row));
      }
    } else {
      // five second buckets, so the list does not shuffle under a finger mid-fight
      const key = { recent: d => Math.floor((trained[d.id] || 0) / 5000), level: d => info[d.id].level, close: d => info[d.id].capped ? 0 : info[d.id].xp / info[d.id].next, name: () => 0 }[st.sort];
      const keys = new Map(list.map(d => [d.id, key(d)]));
      if (st.sort === 'close') { if (!st.order || now - st.orderAt > 5000) { st.order = list.slice().sort((a, b) => keys.get(b.id) - keys.get(a.id)).map(d => d.id); st.orderAt = now; } list.sort((a, b) => st.order.indexOf(a.id) - st.order.indexOf(b.id)); }
      else list.sort((a, b) => keys.get(b.id) - keys.get(a.id) || a.name.localeCompare(b.name));
      out.push(['g-list', group(st.sort === 'name' ? 'All, by name' : 'All, sorted')], ...list.map(row));
    }
    if (!list.length) out.push(['none', '<p class="empty">Nothing trained yet. Go and hit something.</p>']);
    return out;
  }
  function discRow(d, o, now) {
    const open = ui.disc.open === d.id, hot = now - (trained[d.id] || 0) < 1500, mark = (d.marks || []).find(m => m.lvl > o.level);
    const cur = o.level > 0 ? modText(o.mods && o.mods.length ? o.mods : MD.Stats.scale(d.mods, o.level)) : '';
    let h = '<div class="disc' + (o.level ? '' : ' raw') + (hot ? ' hot' : '') + (open ? ' on' : '') + '"><button type="button" data-act="disc" data-id="' + d.id + '" aria-expanded="' + open + '">' +
      '<span class="disc-i">' + UI.icon(d.icon, 40, o.level ? '#efe3cf' : '#8a7068') + '</span><span class="disc-n">' + esc(d.name) + '</span><b class="disc-l">' + (o.level || '<i>0</i>') + '</b>' +
      levelBar(o, 'thin') + '<span class="disc-b">' + (cur ? esc(cap(cur)) : 'Trained by ' + esc(trainText(d))) + '</span></button>';
    if (open) {
      h += '<div class="disc-more"><p>' + esc(d.desc) + '</p><dl><dt>Trained by</dt><dd>' + esc(trainText(d)) + '</dd><dt>Each level</dt><dd>' + esc(modText(d.mods)) + '</dd><dt>Next level</dt><dd>' + (!o.capped ? fmt(o.xp) + ' of ' + fmt(o.next) : 'There is nothing left to learn') + '</dd></dl>' +
        '<ol class="marks">' + (d.marks || []).map(m => '<li class="' + (o.level >= m.lvl ? 'got' : '') + '"><b>' + m.lvl + '</b><span><em>' + esc(m.name) + '</em>' + esc(modText(m.mods)) + '</span></li>').join('') + '</ol></div>';
    } else if (mark && o.level > 0) h = h.replace('</button>', '<span class="disc-m">Level ' + mark.lvl + ': ' + esc(mark.name) + '</span></button>');
    return h + '</div>';
  }
  const trainText = d => Object.keys(d.on || {}).map(UI.counterText).join(', ');

  /* ================= gear ================= */
  const worn = slot => MD.Meta.equipped(slot);
  const slotOf = it => it.slot === 'ring' ? 'ring1' : it.slot;
  const fits = (it, slot) => it.slot === slot || (it.slot === 'ring' && /^ring/.test(slot));
  const wornSlot = uid => MD.SLOTS.find(s => { const w = worn(s); return w && w.uid === uid; });
  const cmpCache = new Map();
  const cmpKey = it => it.uid + ':' + (it.enh || 0) + ':' + (it.affixes || []).map(a => a.id + a.tier).join() + '|' + MD.SLOTS.map(s => { const w = worn(s); return w ? w.uid + '+' + w.enh : 0; }).join();
  function compare(it) {
    const key = cmpKey(it); let c = cmpCache.get(key); if (c) return c;
    if (cmpCache.size > 300) cmpCache.clear();
    try { c = MD.Meta.compare(it); } catch (e) { c = null; }
    c = c || { dps: 0, life: 0, worth: 0, better: false, held: null }; cmpCache.set(key, c); return c;
  }
  /* better than what he wears, by the one measure in js/meta.js. held: better as well, but he would not put it on by himself, and the reason is in c.held.text */
  const isBetter = it => compare(it).better, isHeld = it => !!compare(it).held;
  /* the same comparison with the find improved as far as what is worn there. null when there is nothing to make up for.
     A full sack is sixty of these, so the rows ask for them and get them over the next frames; the find that is open has its answer at once */
  const evenQ = new Map(); let evenBusy = false;
  function evened(it, now) {
    if (!can('compareAt')) return null; const key = 'at' + cmpKey(it); let c = cmpCache.get(key); if (c !== undefined) return c;
    if (!now) { evenQ.set(key, it); if (!evenBusy) { evenBusy = true; requestAnimationFrame(drainEven); } return null; }
    try { c = MD.Meta.compareAt(it); } catch (e) { c = null; } if (!c || c.equal || !isFinite(c.gold)) c = null;
    cmpCache.set(key, c); return c;
  }
  function drainEven() {
    const t0 = performance.now(); if (active !== 'gear') evenQ.clear();
    for (const [key, it] of evenQ) { evenQ.delete(key); if (key === 'at' + cmpKey(it)) evened(it, true); if (performance.now() - t0 > 6) break; }
    if (evenQ.size) requestAnimationFrame(drainEven); else { evenBusy = false; dirty = true; }
  }
  const couldBe = (it, now) => { const e = !isBetter(it) && evened(it, now); return !!e && !!e.better; };
  const couldHelp = it => isBetter(it) || couldBe(it, true);      // it has an arrow of any kind. The same as MD.Meta.arrow(it), which the grinding after a descent asks
  function arrow(it) {
    const c = compare(it), up = (id, color, t) => '<span class="up"' + UI.tip('<p>' + esc(t) + '</p>') + '>' + UI.icon(id, 20, color) + '<span class="vh">' + esc(t) + '</span></span>';
    return c.held ? up('arrowheld', '#d9b25f', 'Better than what you wear, but not put on for you. ' + c.held.text) : c.better ? up('arrowup', '#63d3b4', c.door ? 'Fit for the last door.' : 'Better than what you wear.') : couldBe(it) ? up('arrowhollow', '#63d3b4', 'Better than what you wear, once it is improved as far.') : '';
  }
  const HOLDS = 'The smith is waiting for your answer.';      // item.offer waits for an answer
  function cell(it, sel) {
    const r = rarity(it.rarity);
    return '<button type="button" class="cell px r' + it.rarity + (sel ? ' on' : '') + '" data-k="i' + esc(it.uid) + '" style="--c:' + r.color + '" data-act="item" data-uid="' + esc(it.uid) + '" aria-label="' + esc(r.name + ' ' + UI.itemName(it) + (it.enh ? ', plus ' + it.enh : '') + (it.offer ? '. ' + HOLDS : '')) + '" aria-pressed="' + !!sel + '"' + UI.tip('<h3 style="color:' + r.color + '">' + esc(UI.itemName(it)) + '</h3><p>' + esc(typeLine(it)) + '</p>') + '>' +
      '<img src="' + UI.itemUrl(it) + '" alt="">' + UI.pips(it.rarity) + label(it) + (it.offer ? '<span class="cell-o">' + UI.icon('anvil', 20, '#d9b25f') + '</span>' : '') + (it.enh ? '<span class="cell-e">+' + it.enh + '</span>' : '') + (it.locked ? '<span class="cell-k">' + UI.icon('lock', 20, '#d9b25f') + '</span>' : '') + '</button>';
  }
  /* a row in the sack: finds are rare, so each one gets its name in lights rather than a square in a grid */
  function lootRow(it, on) {
    const r = rarity(it.rarity);
    return '<button type="button" class="loot-r' + (on ? ' on' : '') + '" data-k="i' + esc(it.uid) + '" style="--c:' + r.color + '" data-act="item" data-uid="' + esc(it.uid) + '" aria-expanded="' + !!on + '"><span class="cell px"><img src="' + UI.itemUrl(it) + '" alt="">' + UI.pips(it.rarity) + label(it) + (it.enh ? '<span class="cell-e">+' + it.enh + '</span>' : '') + (it.locked ? '<span class="cell-k">' + UI.icon('lock', 20, '#d9b25f') + '</span>' : '') + '</span>' +
      '<span class="loot-t"><b>' + esc(UI.itemName(it)) + '</b><small>' + esc(typeLine(it)) + '</small></span>' + (it.fresh ? '<em class="new">New</em>' : '') + (it.offer ? '<span class="up"' + UI.tip('<p>' + HOLDS + '</p>') + '>' + UI.icon('anvil', 20, '#d9b25f') + '<span class="vh">' + HOLDS + '</span></span>' : '') + arrow(it) + '</button>';
  }
  /* things a keeper left behind say who from, and have his label on them */
  const leftBy = it => (MD.EndgameUI ? MD.EndgameUI.leftBy(it) : ''), label = it => (leftBy(it) ? '<i class="cell-tag" aria-hidden="true"></i>' : '');
  /* rarity, base type and level. Plain and Fine names already say what the thing is, so those get the slot instead */
  function typeLine(it) {
    const base = MD.Items.baseName(it), what = it.rarity > 1 && base && !UI.itemName(it).includes(base) ? base.toLowerCase() : (SLOT_NAME[it.slot] || it.slot).toLowerCase();
    const from = leftBy(it); if (from) return from + '. ' + cap((SLOT_NAME[it.slot] || it.slot).toLowerCase()) + ', level ' + it.ilvl;
    return (it.gift ? 'Borrowed ' : rarity(it.rarity).name + ' ') + what + ', level ' + it.ilvl;
  }
  const oneIn = p => { const n = 1 / p; return '1 in ' + (n < 10 ? +n.toFixed(1) : n < 1e6 ? Math.round(n).toLocaleString('en') : fmt(n)); };
  const anyDrop = () => MD.Items.dropChances(deepest(), 'normal', stats()).reduce((a, b) => a + b, 0);

  const pages = on => '<div class="seg" role="group" aria-label="Which page">' + [['sack', 'Sack'], ['book', 'Book of finds']].map(o => '<button type="button" data-act="gearPage" data-v="' + o[0] + '" aria-pressed="' + (on === o[0]) + '">' + o[1] + '</button>').join('') + '</div>';
  function gearBlocks() {
    const M = MD.Meta, sv = save(), st = ui.gear, out = [], eq = {}, wornIds = new Set(), F = MD.FindsUI, book = !!(F && F.ready && F.ready());
    if (book && st.page === 'book') return F.blocks({ head, group, select, modText, pages });
    for (const s of MD.SLOTS) { eq[s] = worn(s); if (eq[s]) wornIds.add(eq[s].uid); }
    let bag = (sv.items || []).filter(i => !wornIds.has(i.uid));
    const count = bag.length, sel = st.sel && (sv.items || []).find(i => i.uid === st.sel);
    out.push(['head', head('Gear', 'Taken from people who had finished with it.', '<div class="p-btns">' + (count ? '<button type="button" class="btn" data-act="wearBest"' + UI.tip('<p>Puts on everything with a full green arrow. Damage and toughness count the same.</p>') + '>Wear the best</button>' : '') + (smith() ? '<button type="button" class="btn" data-act="improve"' + (MD.SLOTS.some(s => eq[s] && M.enhanceCost(eq[s]) <= sv.gold) ? '' : ' disabled') + UI.tip('<p>Spends your gold on what you wear, the cheapest piece first, until it runs out.</p>') + '>Improve what I wear</button>' : '') + '</div>')]);
    if (book) out.push(['pages', pages('sack')]);
    const slot = s => {
      const it = eq[s];
      return it ? '<div class="slot">' + cell(it, st.sel === it.uid) + '</div>' : '<div class="slot"><button type="button" class="cell px void' + (st.slot === s ? ' on' : '') + '" data-act="slot" data-v="' + s + '" aria-pressed="' + (st.slot === s) + '" aria-label="' + SLOT_NAME[s] + ', empty">' + UI.icon(SLOT_ICON[s], 40, '#6b4d51') + '</button></div>';
    };
    out.push(['doll', '<div class="doll"><div class="doll-col">' + ['helm', 'chest', 'gloves', 'belt', 'boots'].map(slot).join('') + '</div><div class="doll-fig">' + MD.Doll.html(eq, nodes.gear.offsetWidth) + '</div><div class="doll-col">' + ['weapon', 'offhand', 'amulet', 'ring1', 'ring2'].map(slot).join('') + '</div></div>']);
    if (sel && wornIds.has(sel.uid)) out.push(['wornsel', itemDetail(sel, wornSlot(sel.uid))]);
    else if (st.slot && !eq[st.slot]) { const n = bag.filter(i => fits(i, st.slot)).length; out.push(['voidsel', '<p class="note">' + SLOT_NAME[st.slot] + ': nothing worn. ' + (n ? 'The sack has ' + plural(n, 'thing') + ' that would fit.' : 'Nothing in the sack fits either.') + '</p>']); }
    const setIds = MD.Items.setCounts(MD.SLOTS.map(s => eq[s]).filter(Boolean)).map(c => c.id).filter(id => !(sel && wornIds.has(sel.uid) && sel.set === id));
    if (setIds.length) out.push(['sets', '<div class="sets">' + setIds.map(id => setBlock(id, true)).join('') + '</div>']);

    if (st.slot) bag = bag.filter(i => fits(i, st.slot));
    const useful = new Map(), use = i => { let v = useful.get(i); if (!v) { const e = !isBetter(i) && evened(i, true); useful.set(i, v = [isBetter(i) ? 2 : e && e.better ? 1 : 0, (e || compare(i)).worth]); } return v; };
    const sorts = { rarity: (a, b) => b.rarity - a.rarity || b.ilvl - a.ilvl, slot: (a, b) => MD.SLOTS.indexOf(slotOf(a)) - MD.SLOTS.indexOf(slotOf(b)) || b.rarity - a.rarity, best: (a, b) => use(b)[0] - use(a)[0] || use(b)[1] - use(a)[1] };
    bag = bag.slice().reverse(); if (sorts[st.sort]) bag.sort(sorts[st.sort]);
    out.push(['g-bag', group('Sack', st.slot && count ? '<button type="button" class="linkish" data-act="slotAll">Show all ' + count + '</button>' : count + ' of ' + MD.cfg.inventoryCap + (count >= MD.cfg.inventoryCap ? ', full' : count >= MD.cfg.inventoryCap - 10 ? ', nearly full' : ''))]);
    if (count >= MD.cfg.inventoryCap - 10) out.push(['full', '<p class="note warn">Past ' + MD.cfg.inventoryCap + ' the least useful goes to dust.</p>']);
    if (count > 3) out.push(['tools', '<div class="tools">' + select('gearSlot', 'Show', [['', 'Everything'], ...MD.SLOTS.filter(s => s !== 'ring2').map(s => [s, s === 'ring1' ? 'Rings' : SLOT_NAME[s]])], st.slot === 'ring2' ? 'ring1' : st.slot || '') + select('gearSort', 'Order', [['new', 'Newest'], ['best', 'Most useful'], ['rarity', 'Rarity'], ['slot', 'Slot']], st.sort) + '</div>']);
    if (bag.length) out.push(['bag', '<div class="loot">' + bag.map(i => lootRow(i, st.sel === i.uid) + (st.sel === i.uid ? itemDetail(i, null) : '')).join('') + '</div>']);
    else if (count) out.push(['bag0', '<p class="empty">Nothing in the sack fits there.</p>']);
    else out.push(['bag0', '<p class="empty big">Empty, which is normal. An ordinary kill leaves something behind about ' + oneIn(anyDrop()) + ' times. When one does, you will see the light.</p>']);

    out.push(['g-odds', group('Odds per kill', 'on floor ' + deepest())], ['odds', oddsTable()]);

    if (count) {
      const heap = bagOf(st.bulk, wornIds), cand = ui.armed === 'bulk' && st.heap ? heap.filter(i => st.heap.has(i.uid)) : spare(heap), kept = heap.length - cand.length; let dust = 0, gold = 0; for (const i of cand) { const v = MD.Items.value(i); dust += Math.round(v.dust * stats().dustGain); gold += v.gold; }
      out.push(['g-salv', group('Salvage')]);
      out.push(['salv', '<div class="salv"><p>Grind spare gear into bone dust. Locked and worn items are left alone.</p>' + toggle('keepUseful', 'Keep what could help me', keeps() && kept ? 'Leaves out ' + kept + ' with an arrow. The same after each descent.' : 'Leaves out everything with an arrow. The same after each descent.', keeps()) + (keeps() ? '' : regret(cand)) + '<div class="tools">' + select('bulk', 'Grind down', MD.RARITIES.slice(0, 4).map((r, i) => [i, i ? r.name + ' and worse' : r.name + ' only']), st.bulk) +
        (cand.length ? armBtn('bulk', 'bulk', 'Salvage ' + plural(cand.length, 'item') + (dust ? ', ' + fmt(dust) + ' dust' : '') + (gold ? ', ' + fmt(gold) + ' gold' : ''), 'Press again to grind ' + cand.length) : '<button type="button" class="btn" disabled>Nothing to salvage</button>') + '</div></div>']);
    }
    out.push(['g-auto', group('Left to itself')], ['auto', '<div class="autos">' + toggle('autoEquip', 'Wear better finds at once', 'Everything with a full green arrow, after each descent.', prefs().autoEquip) + autoSalvage(!count) + '</div>']);
    return out;
  }
  /* what is in the heap that he might be sorry about, said before the button and not after it */
  function regret(l) {
    const now = l.filter(isBetter).length, later = l.filter(i => couldBe(i, true)).length, of = n => (n === 1 ? 'One of these is' : n + ' of these are') + ' better '; if (!now && !later) return '';
    return '<p class="warn sorry">' + UI.icon(now ? 'arrowup' : 'arrowhollow', 20, '#63d3b4') + '<span>' + (now ? of(now) + 'than what you wear' + (later ? ', ' + (later === 1 ? 'one' : later) + ' more once improved as far' : '') : of(later) + 'than what you wear, once improved as far') + '.</span></p>';
  }
  /* one button for all of it, once doing it by hand is an old habit */
  const smith = () => can('enhanceWorn') && (((save().counters || {}).itemsEnhanced || 0) >= 10 || save().burials >= 1);
  const bagOf = (max, wornIds) => (save().items || []).filter(i => i.rarity <= max && !i.locked && !wornIds.has(i.uid));
  /* what the tick 'Keep what could help me' leaves of a heap */
  const keeps = () => prefs().keepUseful !== false, spare = l => (keeps() ? l.filter(i => !couldHelp(i)) : l);
  /* shared with the settings panel. With finds this rare, switching it on deserves a word of warning. tick: the choice is not already on this page */
  function autoSalvage(tick) {
    const v = prefs().autoSalvage == null ? -1 : prefs().autoSalvage;
    return '<div class="autosalv">' + select('autoSalv', 'Grind finds after each descent', [[-1, 'Only when the sack is full'], ...MD.RARITIES.slice(0, 4).map((r, i) => [i, i ? r.name + ' and worse' : r.name + ' only'])], v) +
      (v < 0 ? '<p class="fine">The sack holds ' + MD.cfg.inventoryCap + '. Past that the least useful goes to dust, whatever you choose here.</p>' : '<p class="fine warn">Every ' + MD.RARITIES.slice(0, v + 1).map(r => r.name).join(' or ').replace(/ or (?=.* or )/g, ', ') + ' find you are not wearing goes to dust when the descent ends' + (keeps() ? ', unless it could help you' : '') + '. Nobody will ask first.</p>' + (tick ? toggle('keepUseful', 'Keep what could help me', 'Leaves out everything that has an arrow in the sack.', keeps()) : '')) + '</div>';
  }

  /* does he stand still when he finds something? Settings only (js/ui/find.js) */
  const stopFor = () => (MD.FindView && MD.FindView.MODES ? '<div class="autosalv">' + select('findStop', 'Stop for a find', MD.FindView.MODES, MD.FindView.mode()) + '</div>' : '');

  /* what the ground is likely to give up, and what makes it more generous */
  const firstFloor = i => { for (let f = 1; f <= 50; f++) if (MD.Items.dropChances(f, 'normal', null)[i] > 0) return f; return Infinity; };
  function oddsTable() {
    const S = stats(), odds = MD.Items.dropChances(deepest(), 'normal', S), m = MD.cfg.dropMult, c = save().counters || {}, found = c.itemsFound || 0;
    const from = ['Bases with nothing added', 'One prefix, one suffix or both', 'Three or four affixes', 'Five or six, or a piece of a set', 'One of a kind, with a name'];
    return '<div class="odds"><table><thead><tr><th scope="col">Rarity</th><th scope="col">What it is</th><th scope="col">Chance</th></tr></thead><tbody>' + MD.RARITIES.map((r, i) => '<tr style="--c:' + r.color + '"><th scope="row">' + r.name + UI.pips(i, 'in') + '</th><td>' + from[i] + '</td><td>' + (odds[i] > 0 ? oneIn(odds[i]) : firstFloor(i) <= deepest() ? 'not any more' : 'from floor ' + firstFloor(i)) + '</td></tr>').join('') + '</tbody></table>' +
      '<p>Better odds from elites (' + m.elite + ' times), wardens (' + m.champion + '), bosses (' + m.boss + '), chests (' + m.chest + ') and hidden caches (' + m.cache + ').</p>' +
      '<p><button type="button" class="linkish" data-act="heroStat" data-id="itemFind">Item find</button> is at ' + MD.Stats.show('itemFind', S.itemFind) + ' and lifts every row by its square root.</p><p><button type="button" class="linkish" data-act="heroStat" data-id="itemRarity">Item rarity</button> is at ' + MD.Stats.show('itemRarity', S.itemRarity) + ' and lifts Fine and up. Luck raises both.</p>' + (MD.Items.findRoom && odds.reduce((a, b) => a + b, 0) > MD.Items.findRoom * 0.98 ? '<p>The ground now gives one find in ' + Math.round(1 / MD.Items.findRoom) + ' ordinary kills, and no more. From here on better luck means better finds, and the common ones stay behind.</p>' : '') +
      '<p>' + (found ? 'So far: ' + plural(found, 'find') + ' in ' + plural(c.kills || 0, 'kill') + '.' : 'So far: nothing in ' + plural(c.kills || 0, 'kill') + '. Give it time.') + '</p></div>';
  }

  /* a set with every piece named: worn ones lit, ones in the sack half lit */
  function setBlock(id, brief) {
    const I = MD.Items, T = I.sets[id]; if (!T) return '';
    const on = new Set(MD.SLOTS.map(worn).filter(i => i && i.set === id).map(i => i.slot)), have = new Set((save().items || []).filter(i => i.set === id).map(i => i.slot));
    return '<div class="set-b"><h5>' + esc(T.name) + ' <span>' + on.size + ' of ' + Object.keys(T.pieces).length + ' worn</span></h5><ul class="set-p">' + Object.values(T.pieces).map(p => '<li class="' + (on.has(p.slot) ? 'lit' : have.has(p.slot) ? 'have' : '') + '">' + esc(p.name) + (on.has(p.slot) ? '' : '<small>' + (have.has(p.slot) ? 'in the sack' : (SLOT_NAME[p.slot] || p.slot).toLowerCase()) + '</small>') + '</li>').join('') + '</ul><ul class="set-n">' +
      Object.keys(T.bonuses).filter(n => !brief || on.size >= n || on.size === n - 1).map(n => '<li class="' + (on.size >= n ? 'lit' : '') + '"><b>' + n + ' worn</b><span>' + esc(modText(T.bonuses[n])) + '</span></li>').join('') + '</ul></div>';
  }

  /* one line per affix; its name and tier wait in the tooltip, and the side it sits on is always shown */
  function affixLines(it) {
    const I = MD.Items, top = I.affixTierAt.filter(l => l <= it.ilvl).length, max = I.affixTierAt.length, all = (it.affixes || []).map(a => Object.assign(I.affixInfo(a), { mods: a.mods || [] }));
    return ['prefix', 'suffix'].map(kind => all.filter(a => a.kind === kind).map(a => {
      const tip = '<h3>' + esc((kind === 'suffix' ? 'of ' : '') + a.name) + '</h3><p>' + cap(kind) + ', tier ' + a.tier + ' of ' + max + '.</p><p>' + (a.tier >= max ? 'It does not get better than this.' : a.tier >= top ? 'The best tier an item of level ' + it.ilvl + ' can roll.' : 'An item of level ' + it.ilvl + ' can roll up to tier ' + top + '.') + '</p>';
      return '<li tabindex="0"' + UI.tip(tip) + '><i>' + cap(kind) + '</i><span>' + a.mods.map(m => '<b class="' + (MD.Stats.isGood(m) ? 'good' : 'bad') + '">' + esc(MD.Stats.text(m)) + '</b>').join('') + '</span><em>' + 'tier ' + a.tier + '</em></li>';
    }).join('')).join('');
  }
  function itemDetail(it, slot) {
    const M = MD.Meta, I = MD.Items, r = rarity(it.rarity), gold = save().gold || 0, dust = save().dust || 0, mine = slot || null, uid = 'data-uid="' + esc(it.uid) + '"';
    const base = merge(I.implicit(it)), own = I.uniqueMods(it), by = mine && it.rarity && MD.SmithUI, goes = by && by.runs(it), two = goes ? '' : offerBlock(it, mine), aff = two ? '' : affixLines(it), lore = I.flavour(it);
    let h = '<div class="item r' + it.rarity + '" data-k="detail" style="--c:' + r.color + '"><div class="item-h"><span class="item-i px"><img src="' + UI.itemUrl(it) + '" alt="">' + UI.pips(it.rarity) + label(it) + '</span><div><h4>' + esc(UI.itemName(it)) + (it.enh ? ' <span>+' + it.enh + '</span>' : '') + '</h4><p>' + esc(typeLine(it)) + '</p></div><button type="button" class="x" data-act="close" aria-label="Close">&times;</button></div>';
    h += '<div class="item-b"><div>' + (base.length ? '<ul class="mods base">' + MD.Stats.html(base) + '</ul>' : '') + (own.length ? '<ul class="mods own">' + MD.Stats.html(own) + '</ul>' : '') + (aff ? '<ul class="aff">' + aff + '</ul>' : it.rarity || two ? '' : '<p class="fine">Nothing added to it. A smith with some dust could fix that.</p>') + '</div>';
    h += two ? '' : mine ? '<div class="vs"><h5>What it does for you</h5><p>' + gains(compare(it)) + '</p></div>' : versus(it);
    h += '</div>' + two + (it.set ? setBlock(it.set) : '') + (lore ? '<p class="lore">' + esc(lore) + '</p>' : ''); if (goes) return h + by.running() + '</div>'; h += '<div class="item-a">';
    if (mine) h += '<button type="button" class="btn" data-act="unequip" data-v="' + mine + '">Take off</button>';
    else if (it.slot === 'ring' && worn('ring1') && worn('ring2')) h += '<button type="button" class="btn primary" data-act="equip" ' + uid + ' data-v="ring1">Swap first ring</button><button type="button" class="btn primary" data-act="equip" ' + uid + ' data-v="ring2">Swap second ring</button>';
    else h += '<button type="button" class="btn primary" data-act="equip" ' + uid + '>' + (isHeld(it) ? 'Wear it anyway' : 'Wear it') + '</button>';
    const eg = M.enhanceCost(it), rd = M.reforgeCost(it), v = I.value(it);
    h += '<button type="button" class="btn" data-act="enhance" ' + uid + (eg > gold || !isFinite(eg) ? ' disabled' : '') + UI.tip('<p>Makes the item itself stronger. Affixes stay as they are.</p>') + '>' + (isFinite(eg) ? 'Enhance <em class="gold">' + fmt(eg) + ' gold</em>' : 'Fully enhanced') + '</button>';
    h += armBtn('forge' + it.uid, 'reforge', (two ? 'Reforge again' : it.rarity ? 'Reforge' : 'Make it Fine') + ' <em class="gold">' + fmt(rd) + ' dust</em>', two ? 'Lose the new one?' : 'Spend ' + fmt(rd) + ' dust?', uid + (rd > dust ? ' disabled' : '') + UI.tip('<p>' + (two ? 'He does it once more. What he holds out now goes, yours stays.' : it.rarity ? 'Rolls every affix anew and shows you both. You keep the one you like, and pay either way.' : 'Adds a prefix, a suffix or both, and turns it Fine.') + ' Dust comes from salvage.</p>'));
    if (by) h += by.button(it);
    h += '<button type="button" class="btn" data-act="lock" ' + uid + ' aria-pressed="' + !!it.locked + '"' + UI.tip('<p>Locked items are never salvaged or swapped out for you.</p>') + '>' + (it.locked ? 'Unlock' : 'Lock') + '</button>';
    if (!mine && !it.locked) h += armBtn('salv' + it.uid, 'salvage', (it.gift ? 'Throw away' : 'Salvage <em class="gold">' + fmt(Math.round(v.dust * stats().dustGain)) + ' dust</em>'), it.rarity > 1 ? 'Grind a ' + r.name + ' item?' : 'Press again to grind', uid);
    return h + '</div>' + (by ? by.choice(it) : '') + '</div>';
  }
  /* the smith holds out the same thing with other affixes (item.offer). Nothing is lost until he answers */
  function offerBlock(it, mine) {
    const next = MD.Items.offered && MD.Items.offered(it); if (!next || !can('compareOffer')) return ''; const key = 'of' + cmpKey(it) + '|' + cmpKey(next); let c = cmpCache.get(key); if (!c) cmpCache.set(key, c = MD.Meta.compareOffer(it));
    const w = !mine && worn(c.slot), uid = '" data-uid="' + esc(it.uid) + '"', named = it.rarity < 2;
    const side = (x, v, cls, title, act) => '<div class="offer-c ' + cls + '"><h5>' + title + '</h5>' + (named ? '<b class="offer-n">' + esc(UI.itemName(x)) + '</b>' : '') + '<p>' + gains(v) + '</p>' + (x.affixes.length ? '<ul class="aff">' + affixLines(x) + '</ul>' : '<p class="fine">Nothing added to it.</p>') + act + '</div>';
    return '<section class="offer" data-k="offer" role="group" tabindex="-1" aria-label="The old one and the new one"><p>' + (mine && MD.SmithUI && MD.SmithUI.told(it) || 'The smith has done it both ways. He charges for both.') + (mine ? '' : '<small>' + (w ? 'Measured against ' + esc(UI.itemName(w)) + (w.enh ? ' +' + w.enh : '') + '.' : 'You wear nothing there yet.') + '</small>') + '</p><div class="offer-b">' +
      side(it, c.was, 'was', 'As it is', '<button type="button" class="btn" data-act="offer" data-v="old' + uid + '>Keep the old</button>') + side(next, c.now, 'now', 'As it could be', '<button type="button" class="btn primary" data-act="offer" data-v="new' + uid + '>Take the new</button>') + '</div></section>';
  }
  const gain = (label, v) => '<span class="' + (v > 0.05 ? 'good' : v < -0.05 ? 'bad' : 'even') + '">' + (MD.factor('more', v) || (v > 0.05 ? '+' : v < -0.05 ? '-' : '') + +Math.abs(v).toFixed(1) + '%') + ' ' + label + '</span>';
  const gains = c => gain('damage', c.dps || 0) + gain('toughness', c.life || 0);
  /* a find comes at +0 and what is worn has been to the smith many times: the second line says what it would be worth after the same treatment */
  function even(it, w) {
    const e = w && evened(it, true); return !e ? '' : '<div class="vs-e' + (e.better ? ' up' : '') + '"><h5>Improved as far as yours' + (e.step ? ', to +' + e.step : '') + '</h5><p>' + gain('damage', e.dmg || 0) + gain('toughness', e.tough || 0) + '</p><small>The smith would want ' + fmt(e.gold) + ' gold for that.</small></div>';
  }
  function versus(it) {
    const c = compare(it), target = c.slot || slotOf(it), w = worn(target), I = MD.Items;
    const d = new Map(), add = (mods, s) => { for (const m of mods) { const k = m[0] + '|' + m[1]; d.set(k, (d.get(k) || 0) + m[2] * s); } };
    if (I && I.mods) { add(I.mods(it), 1); if (w) add(I.mods(w), -1); }
    const rows = [...d].map(([k, v]) => [...k.split('|'), v]).filter(m => Math.abs(m[2]) > 0.005 && MD.STATS[m[0]]);
    return '<div class="vs"><h5>' + (w ? 'Against ' + esc(UI.itemName(w)) + (w.enh ? ' +' + w.enh : '') : 'Nothing worn there') + '</h5><p>' + gains(c) + '</p>' + (c.held ? '<div class="sorry held">' + UI.icon('arrowheld', 20, '#d9b25f') + '<span>Not put on for you. ' + esc(c.held.text) + '</span></div>' : '') + even(it, w) + (w ? '<ul class="mods">' + rows.sort((a, b) => MD.Stats.isGood(b) - MD.Stats.isGood(a)).map(m => '<li class="' + (MD.Stats.isGood(m) ? 'good' : 'bad') + '">' + esc(MD.Stats.text(m)) + '</li>').join('') + '</ul>' : '') + '</div>';
  }

  /* ================= abilities ================= */
  const KIND = { strike: 'Strike', bolt: 'Bolt', nova: 'Burst', dot: 'Lingering', buff: 'Boost', heal: 'Heal', summon: 'Summon', debuff: 'Curse' };
  const abilColor = a => (UI.TYPE[a.dtype] || UI.TYPE.phys).color;
  let unlockMap = null;
  function unlocks() {
    if (unlockMap) return unlockMap; const m = {};
    if (D.tree) for (const n of vals(D.tree.nodes)) if (n.unlock) m[n.unlock] = { node: n, region: (D.tree.regions || []).find(r => r.id === n.region) };
    for (const v of vals(D.vocations)) if (v.ability) (m[v.ability] = m[v.ability] || {}).voc = v;
    return (unlockMap = m);
  }
  /* what an ability does the way he does it now (js/data/forms.js) */
  const abilityDef = id => (can('abilityDef') ? MD.Meta.abilityDef(id) : null) || D.abilities[id];
  const times = k => (k && k !== 1 ? ', ' + k + ' times as strong' : '');
  /* each: the numbers of a boost one by one, so that two of them can be compared */
  function abilityFacts(a, lvl, each) {
    const f = [], up = 1 + lvl * MD.cfg.abilityPerLevel / 100, ail = a.ailment && UI.AILMENTS[a.ailment.id];
    if (a.power) f.push((!each && MD.factor('total', a.power * up * 100) || MD.fmt(Math.round(a.power * up * 100)) + '% of') + ' ' + (a.base === 'spell' ? 'ability power' : 'weapon damage') + (a.hits > 1 ? ', ' + a.hits + ' times' : '') + (a.targets > 1 ? ', to everything' : '') + (a.kind === 'dot' && a.dur ? ', over ' + a.dur + 's' : ''));
    if (ail) f.push(a.ailment.chance + '% to ' + { bleed: 'cause bleeding', burn: 'burn', poison: 'poison', chill: 'chill', shock: 'shock', stun: 'stun' }[a.ailment.id] + times(a.ailment.mult));
    if (a.count) f.push('raises ' + a.count + (a.dur ? ' for ' + a.dur + 's' : '') + times(a.strong));
    if (a.heal) f.push('heals ' + Math.round(a.heal * up) + '% of life'); if (a.wardPct) f.push('ward worth ' + Math.round(a.wardPct * up) + '% of life');
    if (a.buff) { const l = a.buff.mods.map(m => [m[0], m[1], m[2] * (m[0].startsWith('ks_') ? 1 : up)]); for (const m of each ? l.map(x => [x]) : [l]) f.push(modText(m) + ' for ' + a.buff.dur + 's'); }
    if (MD.Learned) f.push(...MD.Learned.facts(a, up));
    if (a.cd) f.push((+a.cd.toFixed(1)) + 's cooldown'); if (a.mana) f.push(a.mana + ' mana');
    return f;
  }
  UI.abilityFacts = abilityFacts;
  UI.abilityName = d => esc(d.name) + (d.way ? ', <em class="way-n">' + esc(d.way.charAt(0).toLowerCase() + d.way.slice(1)) + '</em>' : '');
  /* the tip of an ability wherever its picture stands: slots here, the bar in a descent (js/ui/hud.js hands over the definition that went down with him) */
  UI.abilityTip = (d, level, more) => '<h3>' + UI.abilityName(d) + '</h3><p>' + esc(d.desc) + '</p>' + (abilityFacts(d, level).length ? '<p>' + esc(cap(abilityFacts(d, level).join(', '))) + '.</p>' : '') + '<p>Level ' + level + '</p>' + (more || '');
  /* the two ways of one ability side by side. What differs is lit. One press takes the other, one press back */
  const worthLine = (id, w) => (MD.Sums && MD.Sums.abilityLine ? MD.Sums.abilityLine(id, w, ui.abil.slot) : '');
  function wayCards(a, lvl) {
    const M = MD.Meta, w = M.form(a.id), may = M.canForm(a.id), low = lvl < MD.Forms.AT, two = MD.Forms.of(a.id, 1), facts = [a, two].map(d => abilityFacts(d, lvl, true)), worth = [0, 1].map(i => worthLine(a.id, i));
    const card = (d, i) => {
      const on = w === i, hid = i && low, off = !on && !may.ok, foot = on ? 'This is how you do it' : off ? may.why : 'Do it this way';
      return '<button type="button" class="f-way' + (on ? ' on' : '') + (hid ? ' hid' : '') + '" data-act="form" data-id="' + a.id + '" data-v="' + i + '" aria-pressed="' + on + '"' + (off ? ' aria-disabled="true"' : '') + '><b>' + (hid ? '<span class="f-cover" aria-hidden="true"></span><span class="vh">Another way</span>' : i ? esc(d.way) : 'The usual way') + '</b>' + (hid ? '' : '<i>' + esc(d.desc) + '</i>') +
        '<span class="f-facts">' + facts[i].map(x => '<span' + (facts[1 - i].includes(x) ? '' : ' class="lit"') + '>' + esc(cap(x)) + '</span>').join('') + '</span>' + (worth[i] ? '<span class="f-worth">' + esc(worth[i]) + '</span>' : '') + '<em>' + esc(foot) + '</em></button>';
    };
    return '<div class="f-ways" role="group" aria-label="Two ways to do ' + esc(a.name) + '">' + card(a, 0) + card(two, 1) + '</div>';
  }
  /* whom he hits first. It counts at once, also down there */
  function orderBlocks() {
    const F = MD.First; if (!F || !F.ORDERS || !can('setFirst')) return []; const now = F.clean(prefs().first), o = F.ORDERS[now];
    return [['g-order', group('Standing orders', 'whom you hit first')], ['order', '<div class="orders"><div class="order-b" role="group" aria-label="Whom you hit first">' + Object.keys(F.ORDERS).map(k => '<button type="button" class="btn small" data-act="first" data-v="' + k + '" aria-pressed="' + (k === now) + '"' + UI.tip('<h3>' + esc(F.ORDERS[k].name) + '</h3><p>' + esc(F.ORDERS[k].line) + '</p><p>' + esc(F.ORDERS[k].good) + '</p>') + '>' + esc(F.ORDERS[k].name) + '</button>').join('') + '</div><p>' + esc(o.line) + '</p><p class="fine">' + esc(o.good) + ' You may change it at any time.</p></div>']];
  }
  function abilBlocks() {
    const M = MD.Meta, known = M.abilitiesKnown(), lo = save().loadout || [], slots = M.slots(), gift = M.giftAbility(), st = ui.abil, out = [];
    if (st.slot >= slots) st.slot = 0;
    const all = vals(D.abilities).filter(a => heardOf(a) || known.includes(a.id)).map(a => MD.Forms && MD.Forms.of(a.id, 0) || a);      // one of them is what somebody else made of it (js/abilities-more.js)
    out.push(['head', head('Abilities', 'Used on their own when they are ready and worth the mana. They grow with use, for good.', '<div class="p-sum"><b>' + known.length + '</b><span>of ' + all.length + ' known</span></div>')]);
    out.push(['slots', '<div class="load" role="group" aria-label="Abilities you bring">' + (D.abilities[gift] ? '<span class="load-s px gift" style="--c:' + abilColor(D.abilities[gift]) + '"' + UI.tip(UI.abilityTip(abilityDef(gift), abilityLevel(gift).level, '<p>Part of the job. It always comes along and needs no slot.</p>')) + '>' + UI.icon(D.abilities[gift].icon, 40, abilColor(D.abilities[gift])) + '</span><i class="load-d"></i>' : '') + Array.from({ length: 6 }, (_, i) => {
      const a = i < slots && lo[i] && abilityDef(lo[i]);
      if (i >= slots) return '<span class="load-s locked"' + UI.tip('Another slot. Look for ability slots in the skill tree.') + '>' + UI.icon('lock', 20, '#6b4d51') + '</span>';
      return '<button type="button" class="load-s px' + (st.slot === i ? ' on' : '') + '" data-act="slotPick" data-v="' + i + '" aria-pressed="' + (st.slot === i) + '" aria-label="Slot ' + (i + 1) + ': ' + esc(a ? a.name : 'empty') + '"' + (a ? ' style="--c:' + abilColor(a) + '"' + UI.tip(UI.abilityTip(abilityDef(a.id), abilityLevel(a.id).level)) : '') + '>' + (a ? UI.icon(a.icon, 40, abilColor(a)) : UI.icon('plus', 20, '#8a7068')) + '</button>';
    }).join('') + '</div>']);
    const cur = lo[st.slot] && D.abilities[lo[st.slot]];
    out.push(['slotnote', '<p class="note">Slot ' + (st.slot + 1) + ' holds ' + (cur ? esc(cur.name) + '. <button type="button" class="linkish" data-act="slotClear">Leave it behind</button>.' : 'nothing. Pick something below.') + ' Changes count from the next descent.</p>']);
    const wait = can('waiting') ? (M.waiting() || []).filter(id => D.abilities[id]) : [];
    if (wait.length) out.push(['waits', '<p class="fine">Waiting for: ' + wait.map(id => esc(D.abilities[id].name)).join(', ') + '.</p>']);
    const mine = all.filter(a => known.includes(a.id)).sort((a, b) => (b.id === gift) - (a.id === gift) || lo.includes(b.id) - lo.includes(a.id) || abilityLevel(b.id).level - abilityLevel(a.id).level), rest = all.filter(a => !known.includes(a.id));
    out.push(...orderBlocks());
    if (mine.length) out.push(['g-known', group('Known')]);
    let dot = MD.Forms && can('form') && !save().seenTips.ways;      // one of them, until one was opened
    for (const a of mine) {
      const l = abilityLevel(a.id), d = abilityDef(a.id), ways = !!MD.Forms && can('form') && MD.Forms.has(a.id), wide = ways && st.open === a.id, mark = dot && ways && l.level >= MD.Forms.AT, at = lo.indexOf(a.id), on = at >= 0 && at < slots || a.id === gift, last = on && MD.Sums ? MD.Sums.line(save(), a.id) : '', worth = wide ? '' : worthLine(a.id), part = worth ? worth + (last ? ' ' + last + '.' : '') : last;      // with the two ways open each says it for itself
      out.push(['a-' + a.id, '<article class="abil' + (on ? ' on' : '') + '" style="--c:' + abilColor(a) + '"><div class="abil-i px">' + UI.icon(a.icon, 40, abilColor(a)) + '</div><div class="abil-t"><h4>' + UI.abilityName(d) + ' <span>level ' + l.level + '</span></h4>' + levelBar(l, 'thin') + '<p>' + esc(d.desc) + '</p><p class="fine">' + esc([KIND[d.kind], ...abilityFacts(d, l.level)].filter(Boolean).map(x => String(x).replace(/(\d) /g, '$1\u00a0')).join('\u00a0· ')) + '</p>' + (part ? '<p class="fine part">' + esc(part) + '</p>' : '') +
        (ways ? '<button type="button" class="btn small ghost way-b" data-act="ways" data-id="' + a.id + '" aria-expanded="' + wide + '" aria-label="' + (wide ? 'Close the other way: ' : 'Another way: ') + esc(a.name) + (mark ? '. Something new to choose' : '') + '"' + (mark ? UI.tip('<p>There is a second way to do this now. The choice is yours, and it can be undone.</p>') : '') + '>' + (wide ? 'Close' : 'Another way') + (mark ? '<i class="way-dot" aria-hidden="true"></i>' : '') + '</button>' : '') + '</div>' +
        (on ? '<span class="abil-in">' + (a.id === gift ? 'Always with you' : 'Slot ' + (at + 1)) + '</span>' : '<button type="button" class="btn small" data-act="bring" data-id="' + a.id + '">Bring</button>') + (wide ? wayCards(a, l.level) : '') + '</article>']);
      if (mark) dot = false;
    }
    if (!mine.length) out.push(['a-none', '<p class="empty">You know how to dig. That is all so far.</p>']);
    if (rest.length) out.push(['g-rest', group('Not yet learned', String(rest.length))]);
    for (const a of rest) {
      const u = unlocks()[a.id] || {}, p = a.learn ? Math.min(counterValue(a.learn), a.learn.goal) : 0, how = a.learn ? a.learn.text + (a.learn.goal > 1 ? ' ' + fmt(p) + ' of ' + fmt(a.learn.goal) + '.' : '') + (u.voc ? (a.learn.stat === 'voc_' + u.voc.id ? ' Until then only while you are one.' : ' Or take it up as ' + withA(u.voc.name.toLowerCase()) + '.') : '') : u.node ? 'Learned from ' + u.node.name + (u.region ? ' in ' + u.region.name : '') + '.' : u.voc ? 'Comes with the ' + u.voc.name + '.' : 'Somebody down there knows it.';
      out.push(['a-' + a.id, '<article class="abil unknown"><div class="abil-i px">' + UI.icon(a.icon, 40, '#6f5457') + '</div><div class="abil-t"><h4>' + UI.abilityName(abilityDef(a.id)) + '</h4><p>' + esc(abilityDef(a.id).desc) + '</p><p class="how">' + esc(how) + '</p></div>' + (u.node ? '<button type="button" class="btn small" data-act="tree" data-id="' + esc(u.node.id) + '">Find it</button>' : u.voc ? '<button type="button" class="btn small ghost" data-act="go" data-v="vocations">See it</button>' : '') + '</article>']);
    }
    return out;
  }

  /* ================= vocations ================= */
  function counterValue(u) {
    if (u.counter) return (save().counters || {})[u.counter] || 0;
    return MD.Meta.statValue(u.stat);
  }
  const withA = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w, heardOf = q => !q.exhume || !MD.Exhume || MD.Exhume.near() > 0;      // nothing here gives exhumation away
  function vocBlocks() {
    const M = MD.Meta, all = vals(D.vocations).filter(v => heardOf(v) || M.vocationUnlocked(v.id)), out = [], cur = save().voc, two = MD.Exhume && MD.Exhume.jobs();
    out.push(['head', head('Vocations', 'What it will say on the form. Levels are kept for each one, whatever you do next.' + (MD.Trades ? ' Afterwards is what it does, once a floor, with the dead of the largest crowd.' : ''))]);
    for (const v of all) {
      const open = M.vocationUnlocked(v.id), l = M.vocationLevel(v.id), a = D.abilities && D.abilities[v.ability], on = cur === v.id, p = !open && v.unlock ? counterValue(v.unlock) : null;
      out.push(['v-' + v.id, '<article class="voc' + (on ? ' on' : '') + (open ? '' : ' locked') + '"><div class="voc-i px">' + UI.icon(v.icon, 60, open ? '#efe3cf' : '#6f5457') + '</div><div class="voc-h"><h3>' + esc(v.name) + '</h3><p>' + (open ? 'Level ' + l.level : 'Not open to you yet') + '</p>' + (open ? levelBar(l, 'thin') : '') + '</div>' +
        '<p class="voc-d">' + esc(v.desc) + '</p><div class="voc-m"><div><h5>Always</h5>' + modLines(v.mods) + '</div><div><h5>' + (open && l.level ? 'From ' + plural(l.level, 'level') : 'Each level') + '</h5>' + modLines(open && l.level ? MD.Stats.scale(v.perLevel, l.level) : v.perLevel) + '</div></div>' +
        (v.rule ? '<div class="voc-m voc-r"><div><h5>And nobody else</h5><p>' + esc(v.rule) + '</p></div></div>' : '') + '<p class="fine">Starts with ' + withA(esc(v.weapon)) + (a ? ' and knows ' + esc(a.name) : '') + '.</p>' + (MD.Trades && MD.Trades.has(v.id) ? '<p class="fine">Afterwards: ' + esc(MD.Trades.LIST[v.id].does) + '</p>' : '') +
        (on ? '<p class="voc-on">Your current calling</p>' : open ? (two && two.id === v.id ? '<p class="voc-on">Also yours, in the evenings</p><p class="fine">The dead go to one calling on this floor and to the other on the next.' + (v.rule ? ' What nobody else can do, he only does by day.' : '') + '</p>' : '') + '<button type="button" class="btn" data-act="voc" data-id="' + v.id + '">Take it up</button>' : '<div class="voc-u"><p>' + esc(v.unlock ? v.unlock.text : 'Locked') + '</p>' + (p != null && v.unlock.goal ? UI.bar(p / v.unlock.goal, 'thin') + '<span>' + fmt(Math.min(p, v.unlock.goal)) + ' of ' + fmt(v.unlock.goal) + '</span>' : '') + '</div>') + '</article>']);
    }
    out.push(['foot', '<p class="note">A new calling counts from the next descent. Your gear and disciplines come along.</p>']);
    return out;
  }

  /* ================= bestiary ================= */
  function beastBlocks() {
    const M = MD.Meta, sv = save(), B = D.biomes || [], deep = !MD.Endgame || MD.Endgame.near(), under = b => b && (b.bottom || Array.isArray(b.deep)), all = vals(D.enemies).filter(e => (!MD.Exhume || MD.Exhume.known(e.biome)) && (deep || !(e.biome === 'landing' || under(B[e.biome])))), out = [], beasts = sv.beasts || {}, st = ui.beast;
    const seen = all.filter(e => beasts[e.id] > 0).length, ranks = all.reduce((s, e) => s + (M.bestiary(e.id).rank || 0), 0);
    out.push(['head', head('Bestiary', 'Everything you have put down, and what doing it again taught you. Every ' + MD.cfg.know.every + ' of a kind (every ' + MD.cfg.know.boss + ' of a boss) you hit that kind 1% harder, up to ' + MD.cfg.know.most + '%.', '<div class="p-sum"><b>' + seen + '</b><span>of ' + all.length + ' met,<br>' + ranks + ' ranks</span></div>')]);
    // down the hole in order, whoever stands on the landings just before the bottom, and the places that are not in the hole at all last
    const BANDS = MD.cfg.biomeFloors, order = (b, i) => (b.area ? 1000 + i : b.bottom ? 900 : b.landing ? 800 : Array.isArray(b.deep) ? b.deep[0] : b.band == null ? i : b.band), rows = []; B.forEach((b, i) => { if (b) rows.push([b, i]); }); rows.push([{ name: 'On the landings', landing: true }, 'landing']);
    const deepAt = l => 'here and there from floor ' + (Math.min(...l) * BANDS + 1);      // four or five bands of ten each: a list of them tells nobody anything
    rows.sort((p, q) => order(...p) - order(...q) || p[1] - q[1]).forEach(([b, i]) => {
      const first = b.landing && MD.Endgame ? MD.Endgame.landings[0].floor : 0, from = first || (MD.biomeFrom ? MD.biomeFrom(i) : i * BANDS + 1), needs = first || (MD.biomeNeeds ? MD.biomeNeeds(i) : from), reached = deepest() >= needs, aside = !reached && needs > from, list = all.filter(e => e.biome === i); if (!list.length) return;
      out.push(['b-' + i, '<section class="beasts">' + group(reached ? b.name : aside ? 'Somewhere else' : 'Below floor ' + (needs - 1), aside ? 'opens after floor ' + (needs - 1) : b.area ? 'any floor' : b.landing ? 'every twentieth floor from ' + from : b.bottom ? 'floor ' + from : Array.isArray(b.deep) ? deepAt(b.deep) : 'floors ' + from + ' to ' + (from + 9)) + '<div class="beast-g">' + list.map(e => {
        const o = M.bestiary(e.id), met = o.kills > 0, owed = reached && (sv.counters || {})['by_' + e.id] >= 1, open = st.open === e.id;
        return '<button type="button" class="beast px' + (met ? '' : ' unmet') + (e.boss ? ' boss' : '') + (open ? ' on' : '') + '" data-k="' + e.id + '" data-act="beast" data-id="' + e.id + '" aria-expanded="' + open + '" aria-label="' + esc(met ? e.name + ', ' + o.kills + ' killed' + (o.know ? ', you hit it ' + o.know + '% harder' : '') : owed ? 'Not put down yet' : 'Unmet creature') + '"><img data-spr="' + e.id + '@80' + (met ? '' : '?') + '" alt=""><span class="beast-l"><span class="pips" aria-hidden="true">' + [1, 2, 3, 4].map(n => '<i class="' + (o.rank >= n ? 'on' : '') + '"></i>').join('') + '</span>' + (met && o.know ? '<span class="beast-k' + (o.know >= o.knowMost ? ' full' : '') + '">+' + o.know + '%</span>' : '') + '</span><span class="beast-n">' + (met ? esc(e.name) : owed ? 'Not put down yet' : 'Unmet') + '</span></button>' + (open ? beastDetail(e, o, met, b, reached, aside) : '');
      }).join('') + '</div></section>']);
    });
    return out;
  }
  function beastDetail(e, o, met, b, reached, aside) {
    const res = Object.entries(e.res || {}).filter(r => r[1]), way = MD.EndgameUI ? MD.EndgameUI.wayOf(e.id) : '', n = Math.floor((save().counters || {})['by_' + e.id] || 0), down = !n ? '' : 'as put you down ' + (n === 1 ? 'once' : n === 2 ? 'twice' : fmt(n) + ' times');
    if (!met) return '<div class="beast-d" data-k="detail"><h4>' + (reached && down ? 'Not put down yet' : 'Unmet') + '</h4><p>' + (reached && down ? (b.landing ? 'Somebody on a landing' : 'Something in ' + esc(b.name)) + ' that h' + down + '. You have not returned the favour.' : reached && b.landing ? 'Somebody on a landing. You have not been introduced.' : reached ? 'Something in ' + esc(b.name) + ' that you have only heard so far.' : aside ? 'Not a place you have found yet. The page is still blank.' : 'Too deep. The page is still blank.') + '</p></div>';
    return '<div class="beast-d" data-k="detail"><h4>' + esc(e.name) + '</h4><p class="fine">' + esc(cap(e.tag || e.family)) + (e.tag ? ', ' + esc(e.family) : '') + '</p><p>' + esc(e.desc) + '</p>' + (down ? '<p>H' + down + '.</p>' : '') + '<ul class="facts">' +
      '<li>Deals ' + (UI.TYPE[e.type] || UI.TYPE.phys).name + ' damage</li>' + (way ? '<li>' + esc(way) + '</li>' : '') + (e.traits || []).map(t => '<li>' + esc(TRAITS[t] || t) + '</li>').join('') + (e.trick && D.tricks && D.tricks[e.trick] ? '<li>' + esc(D.tricks[e.trick].fact) + '</li>' : '') + res.map(r => '<li>' + (r[1] > 0 ? 'Resists ' + r[1] + '% of ' : 'Takes ' + -r[1] + '% more ') + (UI.TYPE[r[0]] || { name: r[0] }).name + (r[1] > 0 ? '' : ' damage') + '</li>').join('') + '</ul>' +
      '<div class="beast-r"><b>' + (o.know ? 'You hit it ' + o.know + '% harder' : 'Still a stranger') + '</b>' + UI.bar(o.know / o.knowMost, 'thin') + '<span>' + (o.knowIn ? fmt(o.knowIn) + ' more for ' + (o.know + 1) + '%' : 'all there is') + '</span></div>' +
      '<div class="beast-r"><b>' + RANKS[Math.min(4, o.rank)] + '</b>' + UI.bar(o.nextAt ? o.kills / o.nextAt : 1, 'thin') + '<span>' + exact(o.kills) + (o.nextAt ? ' of ' + exact(o.nextAt) + ' kills' : ' kills') + '</span></div>' + (o.mods && o.mods.length ? modLines(o.mods) : '<p class="fine">Kill ' + (o.nextAt || 10) + ' to learn anything useful.</p>') + '</div>';
  }

  /* ================= deeds ================= */
  /* how far along, in the unit and the digits of the sentence above it */
  const exact = n => (n < 1e6 ? Math.floor(n).toLocaleString('en-US') : fmt(n)), HOURS = { dungeonTime: 1, lowHpTime: 1, offlineMinutes: 60 };
  function farAlong(d, n, goal) {
    n = Math.min(n, goal); const s = HOURS[d.counter]; if (!s) return exact(n) + ' of ' + exact(goal); const [k, u] = goal * s <= 60 ? [1, 's'] : goal * s <= 3600 ? [60, 'min'] : [3600, 'h'], t = v => Math.floor(v * s / k + 1e-9) + '\u00a0' + u; return t(n) + ' of ' + t(goal);
  }
  function deedBlocks() {
    const M = MD.Meta, all = vals(D.deeds).filter(d => !MD.Exhume || MD.Exhume.knownDeed(d)), st = ui.deeds, out = [], info = {}; let done = 0;
    for (const d of all) { info[d.id] = M.deed(d.id); if (info[d.id].done) done++; }
    out.push(['head', head('Deeds', 'Things worth carving. Each one pays, for good.', '<div class="p-sum"><b>' + done + '</b><span>of ' + all.length + ' done</span></div>')]);
    out.push(['tools', '<div class="seg" role="group" aria-label="Filter deeds">' + [['open', 'To do'], ['done', 'Carved'], ['all', 'All']].map(o => '<button type="button" data-act="deedF" data-v="' + o[0] + '" aria-pressed="' + (st.filter === o[0]) + '">' + o[1] + '</button>').join('') + '</div>']);
    let shown = 0; const share = d => info[d.id].progress / (info[d.id].goal || d.goal || 1);
    // picked when the page opens, so that the list keeps still while it is read
    if (!st.near) st.near = all.filter(d => !info[d.id].done && !d.hidden && share(d) > 0).sort((a, b) => share(b) - share(a)).slice(0, 5).map(d => d.id);
    const near = st.filter === 'open' ? all.filter(d => st.near.includes(d.id) && !info[d.id].done).sort((a, b) => st.near.indexOf(a.id) - st.near.indexOf(b.id)) : [], card = d => {
      const o = info[d.id], hide = d.hidden && !o.done, goal = o.goal || d.goal || 1;
      return ['d-' + d.id, '<article class="deed' + (o.done ? ' done' : '') + '"><div class="deed-i">' + UI.icon(hide ? 'lock' : d.icon, 40, o.done ? '#f3d9b8' : '#8a7068') + '</div><div><h4>' + (hide ? 'Something unsaid' : esc(d.name)) + '</h4><p>' + (hide ? 'You will know it when you have done it.' : esc(d.desc)) + '</p>' +
        (o.done || hide ? '' : '<div class="deed-p">' + UI.bar(o.progress / goal, 'thin') + '<span>' + farAlong(d, o.progress, goal) + '</span></div>') + (hide ? '' : '<p class="deed-m">' + esc(cap(modText(d.mods))) + '</p>') + '</div></article>'];
    };
    if (near.length) { shown += near.length; out.push(['g-near', group('Nearly there')], ...near.map(card)); }
    for (const g of [...new Set(all.map(d => d.group))]) {
      const inG = all.filter(d => d.group === g), l = inG.filter(d => !near.includes(d)).filter(d => st.filter === 'all' || info[d.id].done === (st.filter === 'done') || !!info[d.id].done === (st.filter === 'done'));
      if (!l.length) continue; shown += l.length;
      out.push(['g-' + g, group(g, inG.filter(d => info[d.id].done).length + ' of ' + inG.length)]);
      out.push(...l.map(card));
    }
    if (!shown) out.push(['none', '<p class="empty">' + (st.filter === 'done' ? 'Nothing carved yet. The stone is patient.' : 'All of it, done. Go outside.') + '</p>']);
    return out;
  }

  /* ================= burial ================= */
  const standText = m => modText(m.filter(x => x[0] !== 'startFloor'));
  /* the real number, caps and all, not the stat */
  const skipText = to => to > 1 ? ', with a shortcut past the first ' + (to === 2 ? 'floor' : to - 1 + ' floors') : '';
  /* the ways to be buried, on the page that asks for the last time anyway. Nothing chosen is the usual way */
  function wayList() {
    const F = MD.Funeral; if (!F || !F.open()) return ''; const hand = F.hand(), on = hand.some(w => w.id === ui.way) ? ui.way : '', reg = id => { const r = MD.DATA.tree.regions.find(q => q.id === id); return r ? '<b style="color:' + r.color + '">' + esc(r.name) + '</b>' : ''; };
    const facts = w => (w.root ? '<li class="good">' + reg(w.root) + ' grew round the coffin: almost free, and counts half as much again</li>' : '') + (w.stone ? '<li class="bad">' + reg(w.stone) + ' hit the lid: costs a thousand times as much, and counts a third less</li>' : '') + (w.without || []).map(k => '<li class="' + (w.kind === 'hard' ? 'bad' : 'good') + '">' + 'The keystone “' + esc(MD.STATS[k].name) + '” does nothing in this life</li>').join('') + (w.goods && ui.armed !== 'turn' ? '<li class="good">A new relic to wear lies in the grave: ' + esc((SLOT_NAME[w.goods] || w.goods).toLowerCase()) + '</li>' : '') + MD.Stats.html(w.mods) + comes(w.id, w => '<li class="way-c">' + w + '</li>');
    // turning over never raises the pay, so only a way that lowers it says so
    const turn = ui.armed === 'turn', paid = p => (turn ? (p < save().fun.pay ? p : 0) : p === 1 ? 0 : p);
    const row = (id, icon, name, desc, pay, list) => '<button type="button" role="radio" aria-checked="' + (on === id) + '" class="way' + (on === id ? ' on' : '') + '" data-act="way" data-id="' + id + '">' + UI.icon(icon, 40, on === id ? '#f3d9b8' : '#8a7068') + '<span><b>' + esc(name) + '</b>' + (pay ? '<em class="' + (pay > 1 && !turn ? 'good' : 'bad') + '">' + Math.round(pay * 100) + '% sigils</em>' : '') + '<i>' + esc(desc) + '</i>' + (id && MD.GravesUI ? MD.GravesUI.mark(id) : '') + '</span>' + (on === id && list ? '<ul class="mods">' + list + '</ul>' : '') + '</button>';
    return '<h5>' + (ui.armed === 'turn' ? 'Another way to lie. It never raises the sigils of this life.' : 'How would you like it? It holds for the next life.') + '</h5><div class="ways" role="radiogroup" aria-label="How to be buried">' + row('', 'coffin', 'The usual', 'A hole, a box, somebody looking at the time.', paid(1), '') + hand.map(w => row(w.id, w.icon, w.name, w.desc, paid(w.pay), facts(w))).join('') + '</div>';
  }
  /* what comes along from it (js/company.js) */
  const comes = (id, put) => { const t = MD.Company ? MD.Company.brings(id) : ''; return t ? put('Comes along: ' + esc(t)) : ''; };
  const takeWay = () => { if (MD.Funeral) MD.Funeral.choose(ui.way || null); ui.way = ''; };
  const turnBox = () => { const F = MD.Funeral; if (!F || !F.open() || save().burials < 2 || !(save().maxFloorThisLife > 1)) return ''; return ui.armed === 'turn' ? '<div class="bury-a">' + wayList() + '<button type="button" class="btn primary" data-act="turn">Turn over</button><button type="button" class="btn" data-act="disarm">Lie still</button></div>' : F.canTurn() ? '<button type="button" class="btn wide" data-act="turn">Turn over in the grave</button>' : '<p class="fine">You can turn over in ' + plural(F.wait(), 'descent') + '.</p>'; };
  const regName = id => { const r = MD.DATA.tree.regions.find(q => q.id === id); return r ? r.name : ''; };
  const wayNow = () => { const w = MD.Funeral && MD.Funeral.now(); return w ? '<p class="bury-s"><b>' + esc(w.name) + '. </b>' + esc(cap(modText(w.mods))) + (w.root ? '. ' + esc(regName(w.root)) + ' grew round the coffin' : '') + (w.stone ? '. ' + esc(regName(w.stone)) + ' hit the lid' : '') + (w.without || []).map(k => '. The keystone “' + esc(MD.STATS[k].name) + '” does nothing').join('') + (save().fun.pay === 1 ? '' : '. This life pays ' + Math.round(save().fun.pay * 100) + '% of its sigils') + '.</p>' + comes(w.id, t => '<p class="fine">' + t + '</p>') : ''; };
  /* how many ranks, five at most, the sigils pay for at once, and what they come to */
  function ranksFor(s, r, have) { let n = 0, sum = 0; while (n < 5 && r + n < (s.max || 1)) { const c = Math.max(1, Math.ceil(typeof s.cost === 'function' ? s.cost(r + n) : s.cost)); if (sum + c > have) break; sum += c; n++; } return [n, sum]; }
  /* decided when the page opens, not while a finger is on its way to a button */
  const ritesFirst = () => { ui.burial.first = !!((MD.App && MD.App.risen || !MD.Meta.canBury().ok) && (save().sigils > 0 || MD.Late && MD.Late.asks())); ui.burial.start = !!MD.LateUI && MD.LateUI.begins(); };
  function burialBlocks() {
    const M = MD.Meta, sv = save(), can = M.canBury(), told = k => (typeof M[k] === 'function' && M[k]()) || '', hint = !can.ok ? '' : sv.burials && MD.Exhume && MD.Exhume.due() && M.lastDoor() < 0 ? 'It is time, but not for this. Somebody is waiting on the other page, with a shovel.' : told('buryHint').say || '', line = told('lifeLine'), sig = MD.Exhume ? MD.Exhume.cycle(sv) : sv.totals.sigils, gain = M.sigilsOnBury(), owed = MD.Errands && MD.Errands.owed ? MD.Errands.owed() : 0, glass = MD.Exhume ? MD.Exhume.unpaid() - owed : 0, out = [], life = sv.maxFloorThisLife || 0;
    out.push(['head', head('Burial', 'Lie down properly for once. You will get up lighter, and better at it.')]);
    out.push(['what', '<div class="bury"><div class="bury-g"><b>' + fmt(gain) + '</b><span>' + (gain === 1 ? 'sigil' : 'sigils') + ' if you were buried now' + (owed ? ', and ' + fmt(owed) + ' for errands' : '') + '</span><p>' + (can.ok ? 'Counted from floor ' + (life - 1) + ', the deepest you have cleared since the last burial. Deeper is worth more.' : esc(can.why || 'Clear floor ' + MD.cfg.buryFloor + ' first. You are at ' + life + '.')) + '</p></div>' + (MD.LateUI && MD.LateUI.first() || (hint || line ? '<div class="bury-h">' + (hint ? '<p>' + esc(hint) + '</p>' : '') + (line ? '<p class="fine">' + esc(line) + '</p>' : '') + '</div>' : '')) +
      (can.ok ? '' : UI.bar((life - 1) / MD.cfg.buryFloor, 'thin')) +
      '<div class="bury-c"><div><h5>Goes in the ground</h5><ul><li>The whole skill tree</li><li>Marrow, gold and dust</li><li>Everything you wear and carry</li></ul></div><div><h5>Comes back up</h5><ul><li>Disciplines</li><li>Ability and vocation levels</li><li>Bestiary and deeds</li><li>Sigils and rites</li></ul></div></div>' +
      '<p class="bury-s"><b>' + (sig ? 'Your standing: ' : 'Every sigil also counts by itself, spent or not. ') + '</b>' + (sig ? esc(standText(MD.cfg.standing(sig))) + '. ' : '') + (gain ? 'Buried now, it would be ' + esc(standText(MD.cfg.standing(sig + gain + glass + owed))) + skipText(M.startAfterBurial()) + '. That shortcut never goes deeper than a fifth of the deepest floor you have reached, or floor ' + MD.cfg.buryFloor / 2 + '.' + (!sv.burials && M.startAfterBurial() < M.startFloor() ? ' You start on floor ' + M.startFloor() + ' now. That goes in the ground too: the next life starts on floor ' + M.startAfterBurial() + '.' : '') : sig ? (M.startFloor() > 1 ? 'Your next descent starts on floor ' + M.startFloor() + '.' : '') : 'Each one: ' + esc(standText(MD.cfg.standing(1))) + '.') + '</p>' +
      wayNow() + (ui.armed === 'bury' ? '<div class="bury-a">' + wayList() + '<p>The tree, the coin and the gear all go. You gain ' + plural(gain, 'sigil') + (glass ? ', and ' + fmt(glass) + ' from the museum' : '') + (owed ? ', and ' + fmt(owed) + ' for errands' : '') + '.</p>' + (MD.LateUI ? MD.LateUI.first(true) : '') + (MD.NoteUI ? MD.NoteUI.field() : '') + '<button type="button" class="btn danger" data-act="bury">Fill in the hole</button><button type="button" class="btn" data-act="disarm">Not yet</button></div>'
        : '<button type="button" class="btn primary wide" data-act="bury"' + (can.ok ? '' : ' disabled') + '>' + (can.ok ? 'Be buried' : 'Not dead enough yet') + '</button>') + (ui.armed === 'bury' ? '' : turnBox()) + '</div>']);
    if (MD.GravesUI) out.push(...MD.GravesUI.blocks());
    const all = vals(D.sigils), got = all.reduce((s, x) => s + (M.sigilRank(x.id) || 0), 0);
    const at = out.length, was = sv.riteWas, back = was && typeof M.buyRitesAsBefore === 'function' ? Object.keys(was).filter(id => D.sigils[id] && (M.sigilRank(id) || 0) < Math.min(was[id], D.sigils[id].max || 1)) : [];
    if (MD.LateUI) out.push(...MD.LateUI.blocks({ group }));
    out.push(['g-rites', group('Rites', sv.burials ? 'buried ' + (sv.burials === 1 ? 'once' : sv.burials + ' times') + ', ' + plural(got, 'rank') : 'bought with sigils, kept forever')]);
    if (back.length) out.push(['g-again', '<button type="button" class="btn wide" data-act="ritesBack"' + (back.some(id => M.sigilCost(id) <= (sv.sigils || 0)) ? '' : ' disabled') + UI.tip('<p>The ranks you had before you were dug up, the cheapest first, as far as the sigils go.</p>') + '>Buy them as before</button>']);
    if (ui.burial.start) out.push(...MD.LateUI.starter({ modText }));
    for (const s of all) {
      const r = M.sigilRank(s.id) || 0, max = s.max || 1, full = r >= max, c = full ? 0 : M.sigilCost(s.id), ok = !full && (sv.sigils || 0) >= c, more = ok && sv.burials > 1 /* the first ten are not spent with one press */ ? ranksFor(s, r, sv.sigils) : [0, 0];
      out.push(['r-' + s.id, '<article class="rite' + (r ? ' has' : '') + (full ? ' full' : '') + '"><div class="deed-i">' + UI.icon(s.icon, 40, r ? '#e08a86' : '#8a7068') + '</div><div><h4>' + esc(s.name) + ' <span>' + (max > 99 ? 'rank ' + r : r + ' of ' + max) + '</span></h4><p>' + esc(s.desc) + '</p>' + (s.mods && s.mods.length ? '<p class="deed-m">' + (r ? 'Now ' + esc(modText(MD.Stats.scale(s.mods, r))) + (full ? '' : '. Each rank ' + esc(modText(s.mods))) : (max > 1 ? 'Each rank ' : '') + esc(max > 1 ? modText(s.mods) : cap(modText(s.mods)))) + '</p>' : '') + '</div>' +
        (full ? '<span class="abil-in">Complete</span>' : '<div class="rite-b"><button type="button" class="btn small" data-act="rite" data-id="' + s.id + '"' + (ok ? '' : ' disabled') + ' aria-label="Buy a rank of ' + esc(s.name) + ' for ' + c + ' sigils">' + UI.icon('sigil', 20, ok ? '#63d3b4' : '#8a7068') + ' <i>' + fmt(c) + '</i></button>' + (more[0] > 1 ? '<button type="button" class="btn small" data-act="rite" data-id="' + s.id + '" data-n="' + more[0] + '" aria-label="Buy ' + more[0] + ' ranks of ' + esc(s.name) + ' for ' + more[1] + ' sigils"' + UI.tip('<p>' + more[0] + ' ranks at once, for ' + fmt(more[1]) + ' sigils.</p>') + '><i>x' + more[0] + '</i> ' + UI.icon('sigil', 20, '#63d3b4') + ' <i>' + fmt(more[1]) + '</i></button>' : '') + '</div>') + '</article>']);
    }
    // sigils in hand and nothing to bury: the rites come first
    if (ui.burial.first) out.splice(1, 0, ...out.splice(at));
    return out;
  }

  /* ================= chronicle ================= */
  const aName = e => /^(Somebody|Whoever) /.test(e.name) ? e.name.charAt(0).toLowerCase() + e.name.slice(1) : e.boss || /^the /i.test(e.name) ? e.name.replace(/^The /, 'the ') : (/^[aeiou]/i.test(e.name) ? 'an ' : 'a ') + e.name.toLowerCase();
  /* the rare floors he could have met by now, ticked when he has. Nothing about them until the first */
  function oddRow(c) {
    const K = MD.MapGen ? MD.MapGen.SPECIALS : {}, l = Object.keys(K).filter(k => c['rare_' + k] || deepest() >= K[k].min), met = l.filter(k => c['rare_' + k]); if (!met.length) return '';
    return '<div><dt>Odd floors met</dt><dd class="odd" role="img" aria-label="' + met.length + ' of ' + l.length + ': ' + esc(met.map(k => K[k].name).join(', ')) + '"' + UI.tip('<ul>' + met.map(k => '<li>' + esc(K[k].name) + '</li>').join('') + '</ul>') + '>' + l.map(k => '<i' + (c['rare_' + k] ? ' class="on"' : '') + '></i>').join('') + '</dd></div>';
  }
  function chronBlocks() {
    const sv = save(), h = (sv.history || []).slice(-20), out = [], b = sv.best || {}, t = sv.totals || {}, c = sv.counters || {}, st = ui.chron, x = sv.exh;
    out.push(['head', head('Chronicle', 'A short record of poor decisions.', '<div class="p-sum"><b>' + fmt(sv.runs || 0) + '</b><span>descents</span></div>')]);
    if (h.length) {
      const top = Math.max(...h.map(x => x.floor)), max = top <= 4 ? 4 : top <= 10 ? 10 : Math.ceil(top / 10) * 10, best = h.findIndex(x => x.floor === top), first = (sv.runs || h.length) - h.length + 1;
      if (st.sel == null || st.sel >= h.length) st.sel = null;
      const sel = st.sel == null ? h.length - 1 : st.sel, s = h[sel], by = r => r.by ? (typeof r.by === 'string' ? (D.enemies && D.enemies[r.by] ? aName(D.enemies[r.by]) : r.by === 'trap' ? 'a trap' : r.by) : r.by.name) : '';
      const at = r => (MD.Exhume && MD.Exhume.PLACES[r.place]) || null, line = r => 'Floor ' + r.floor + (at(r) ? at(r).of : '') + ', ' + plural(r.kills || 0, 'kill') + ', ' + MD.fmtTime(r.time || 0);
      out.push(['chart', '<figure class="chart"><figcaption>Floor reached, last ' + (h.length === 1 ? 'descent' : h.length + ' descents') + '</figcaption><div class="chart-p"><div class="chart-y" aria-hidden="true"><span>' + max + '</span><span>' + Math.round(max / 2) + '</span><span>0</span></div><div class="chart-b">' +
        h.map((r, i) => '<button type="button" data-k="c' + (first + i) + '" class="' + (i === sel ? 'on' : '') + '" data-act="chron" data-v="' + i + '" aria-pressed="' + (i === sel) + '" aria-label="Descent ' + (first + i) + ': ' + esc(line(r)) + '"' + UI.tip('<b>Descent ' + (first + i) + '</b><br>' + esc(line(r))) + '><i style="height:' + (r.floor / max * 100).toFixed(1) + '%' + (at(r) ? ';background:' + at(r).color : '') + '">' + (i === best || i === h.length - 1 && r.floor !== top ? '<b>' + r.floor + '</b>' : '') + '</i></button>').join('') + '</div></div><div class="chart-x" aria-hidden="true"><span>older</span><span>latest</span></div></figure>']);
      const turn = (d, t) => '<button type="button" class="yard-b' + (h[sel + d] ? '' : ' off') + '" data-act="chron" data-v="' + clamp(sel + d, 0, h.length - 1) + '" data-d="' + d + '"' + (h[sel + d] ? '' : ' aria-disabled="true"') + ' aria-label="' + t + '">' + UI.icon('arrowup', 20, '#d9c6b2') + '</button>';
      out.push(['sel', '<div class="chron-s"><div class="chron-h"><h4>Descent ' + (first + sel) + '</h4>' + (h.length > 1 ? turn(-1, 'The descent before') + turn(1, 'The descent after') : '') + '</div><p>' + esc(line(s)) + '. ' + (by(s) ? 'Ended by ' + esc(by(s) + (MD.Cause ? MD.Cause.short(s.why, s.by) : '')) + '.' : s.won ? 'Got to the bottom of it.' : s.turned && MD.Endgame && MD.Endgame.get(s.turned) ? 'Turned away at ' + esc(MD.Endgame.get(s.turned).place.replace(/^T/, 't')) + '.' : 'Climbed out alive.') + '</p><p class="chron-m"><span>' + UI.icon('marrow', 20, '#f3d9b8') + ' ' + fmt(s.marrow || 0) + ' marrow</span> <span>' + UI.icon('coin', 20, '#d9b25f') + ' ' + fmt(s.gold || 0) + ' gold</span></p></div>']);
    } else out.push(['none', '<p class="empty">' + (!MD.Meta.lives().over ? 'No descents yet. The page is clean, which will not last.' : MD.Meta.live() ? 'This life is on its first descent.' : 'This life has not been down yet.') + '</p>']);
    if (MD.GravesUI) out.push(...MD.GravesUI.yard(id => (D.enemies[id] ? aName(D.enemies[id]) : id === 'trap' ? 'a trap' : '')));
    if (MD.RoadUI) out.push(...MD.RoadUI.blocks());
    const row = (k, v) => v == null ? '' : '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>', n = k => fmt(c[k] || 0);
    out.push(['g-best', group('Records')], ['best', '<dl class="ledger">' + row('Deepest floor', deepest()) + row('Most kills in one descent', fmt(b.runKills || 0)) + (b.hit ? row('Hardest hit', fmt(b.hit)) : '') + (b.runMarrow ? row('Most marrow in one descent', fmt(b.runMarrow)) : '') + (b.time ? row('Longest descent', MD.fmtTime(b.time)) : '') + row('Burials', fmt(sv.burials || 0)) + (MD.Endgame && MD.Endgame.near() ? row('Bolts drawn', MD.Endgame.bolts().filter(id => !(MD.Endgame.get(id) || {}).last).length + ' of ' + (MD.Endgame.landings.length - 1)) + (MD.Endgame.won() ? row('Knocks answered', fmt(MD.Endgame.won())) : '') : '') + (x && x.level ? row('Reputation', fmt(x.level)) + vals(MD.Exhume.PLACES).filter(p => x.area[p.id].ever).map(p => row('Deepest floor' + p.of, x.area[p.id].ever)).join('') : '') + oddRow(c) + '</dl>']);
    out.push(['g-tot', group('Totals')], ['tot', '<dl class="ledger">' + row('Marrow gathered', fmt(t.marrow || 0)) + (t.gold ? row('Gold gathered', fmt(t.gold)) : '') + row('Killed', n('kills')) + row('Bosses and wardens killed', n('bossKills')) + row('Deaths', n('deaths')) + row('Floors cleared', n('floors')) + row('Hits landed', n('hits')) + row('Critical hits', n('crits')) + row('Hits dodged', n('dodges')) + row('Hits blocked', n('blocks')) + row('Chests opened', n('chests')) + row('Secrets found', n('secrets')) + row('Items found', n('itemsFound')) + row('Time underground', MD.fmtTime(c.dungeonTime || 0)) + '</dl>']);
    return out;
  }

  /* ================= settings ================= */
  const volume = (key, label) => { const v = prefs()[key], n = v === true || v == null ? 0.7 : v === false ? 0 : v; return '<label class="vol"><span>' + label + '</span><input type="range" min="0" max="1" step="0.05" value="' + n + '" style="--v:' + n + '" data-input="' + key + '"><b>' + Math.round(n * 100) + '%</b></label>'; };
  const keyList = () => { const open = id => !MD.Guide || MD.Guide.open(id), on = (id, k, t) => (open(id) ? [[k, t]] : []); return [['An enemy', 'Press him and you go for him first', 'touch'], ['Two bars', 'Stops everything until you press them again', 'touch'], ['A find', 'Press it and you go on at once', 'touch'], ['1 to 5', 'Your own clock'], ['P', 'Pause, and carry on'], ['Enter', 'Go down again'], ...on('tree', 'T', 'Skill tree'), ...on('gear', 'G', 'Gear'), ...on('hero', 'H', 'Hero'), ...on('burial', 'B', 'Burial'), ...(save().burials >= 1 ? [['F', 'In the tree, buy all you can']] : []), ['Esc', 'Close the page']]; };
  /* copies the game keeps on its own. Read when the page opens: each one is a whole save */
  const WHY = { time: 'Kept along the way', play: 'Kept along the way', bury: 'Before a burial', burial: 'Before a burial', exhume: 'Before you were dug up', wipe: 'Before you started over', import: 'Before another save was loaded', restore: 'Before you went back' };
  const ago = t => { const m = Math.max(0, (Date.now() - t) / 60e3); return m < 2 ? 'just now' : m < 90 ? Math.round(m) + ' minutes ago' : m < 2880 ? Math.round(m / 60) + ' hours ago' : Math.round(m / 1440) + ' days ago'; };
  /* a save in one line, in the list and after a press on Copy */
  const inShort = o => 'Floor ' + (o.floor || 1) + ', ' + plural(o.burials || 0, 'burial') + ', ' + plural(Math.floor(o.hours || 0), 'hour') + ' played';
  function older() {
    const st = ui.settings; if (!st.old) { st.old = []; try { if (can('snapshots') && can('restore')) st.old = MD.Meta.snapshots() || []; } catch (e) { /* no storage, nothing to show */ } }
    return !st.old.length ? '' : '<h5>Older ones</h5><ul class="olds">' + st.old.map(o => '<li data-k="o' + o.slot + '"><span><b>' + esc(WHY[o.why] || cap(String(o.why || 'An older one'))) + '</b><small>' + esc(inShort(o) + ', ' + ago(o.at)) + '</small></span>' + armBtn('back' + o.slot, 'back', 'Go back to this one', 'Leave this life for it?', 'data-v="' + o.slot + '"', 'small') + '</li>').join('') + '</ul>';
  }
  /* taking the remembered boon at once is a skill. Until it is bought the switch is there, but it says where to look */
  let habitAt;
  function habit() {
    if (habitAt === undefined) habitAt = vals(D.tree && D.tree.nodes).find(n => (n.mods || []).some(m => m[0] === 'boonRecall')) || null;
    const name = 'Take my choice at once'; if (stats().boonRecall > 0) return toggle('autoDraft', name, 'A boon you ask for is taken as soon as it is offered. With none of them on offer the cards wait as usual.', prefs().autoDraft);
    if (!habitAt) return ''; const r = (D.tree.regions || []).find(q => q.id === habitAt.region);
    return '<div class="tog shut"><span class="tog-lock" aria-hidden="true">' + UI.icon('lock', 20, '#94796f') + '</span><span><b>' + name + '</b><small>Not learned yet. It is called ' + esc(habitAt.name) + (r ? ', in the ' + esc(r.name) + ' of the skill tree' : ', in the skill tree') + '.' + (prefs().autoDraft ? ' Your setting waits for it.' : '') + '</small></span>' + (!MD.Guide || MD.Guide.open('tree') ? '<button type="button" class="btn small" data-act="tree" data-id="' + esc(habitAt.id) + '">Find it</button>' : '') + '</div>';
  }
  /* the boons he asks for, the dearest first. js/boons.js keeps the list */
  const ASKS = 6;
  function asks() {
    const B = MD.Boons, l = B && B.list ? B.list().filter(id => D.boons[id]) : []; if (!l.length) return []; const all = ui.asks.all || l.length <= ASKS + 1, show = all ? l : l.slice(0, ASKS);
    const row = (id, i) => { const b = D.boons[id], r = rarity(b.rarity), step = (d, w, off) => '<button type="button" class="ask-m ' + w + '" data-act="ask" data-id="' + id + '" data-v="' + d + '" aria-label="' + (d < 0 ? 'Rather than the one above: ' : 'Not as dear: ') + esc(b.name) + '"' + (off ? ' aria-disabled="true"' : '') + '>' + UI.icon('arrowup', 20, off ? '#4d3a3d' : '#d9c6b2') + '</button>';
      return '<li data-k="ask-' + id + '" style="--c:' + r.color + '"><b class="ask-n">' + (i + 1) + '</b><span class="cell px">' + UI.icon(b.icon, 40, r.color) + UI.pips(b.rarity) + '</span><span class="ask-t"><b>' + esc(b.name) + '</b><small>' + esc(cap([b.says, modText(b.mods)].filter(Boolean).join(' '))) + '</small></span><span class="ask-b">' + step(-1, 'up', !i) + step(1, 'down', i === l.length - 1) + '<button type="button" class="btn small" data-act="askNot" data-id="' + id + '" aria-label="Forget ' + esc(b.name) + '">Forget</button></span></li>'; };
    return [['g-asks', group('Boons you ask for', 'the dearest first')], ['asks', '<div class="set asks"><p>When more than one of these is offered, the higher one is taken.</p><ol>' + show.map(row).join('') + '</ol><div class="tools">' + (l.length > ASKS + 1 ? '<button type="button" class="btn small" data-act="askAll">' + (all ? 'Show the first ' + ASKS : 'Show all ' + l.length) + '</button>' : '') + armBtn('asks', 'askNone', 'Forget all', 'Forget all ' + l.length + '?', '', 'small') + '</div></div>']];
  }
  /* what the browser said when it was asked to take care of the save (js/ui/savefile.js) */
  const promised = () => { const F = MD.SaveFile, w = F ? F.word() : '', who = F && F.where() === 'on this phone' ? 'This phone' : 'This browser'; return w === 'yes' ? ' ' + who + ' has promised not to clear it away.' : w === 'no' ? ' ' + who + ' would not promise to keep it when room runs short, so a file is worth having.' : ''; };
  function setBlocks() {
    const p = prefs(), st = ui.settings;
    return [
      ['head', head('Settings', 'The few things down here that do as they are told.')],
      ['g-s', group('Sound')], ['sound', '<div class="set">' + volume('sound', 'Effects') + volume('music', 'Music') + '</div>'],
      ['g-v', group('View')], ['view', '<div class="set">' + toggle('shake', 'Shake on heavy hits', '', p.shake !== false && p.shake !== 0) + toggle('reducedMotion', 'Reduced motion', 'Fewer flashes, less swaying, calmer numbers.', p.reducedMotion) + '<div class="tools">' + select('textSize', 'Text size', [[0, 'Normal'], [1, 'Large'], [2, 'Largest']], [1, 2].includes(p.textSize) ? p.textSize : 0) + '</div>' + toggle('strongRarity', 'Stronger loot colours', 'Further apart, for eyes that mix some of them up.', p.strongRarity) + toggle('calmPicture', 'Calm picture', 'Half as many pictures a second. Kinder to the battery and to whatever else is running.', p.calmPicture) + toggle('knownFloors', 'Known floors go faster', 'By themselves, on top of your own clock. Turn it off to watch.', p.knownFloors !== false) + '<h5 class="sc-h">Watch again</h5><div class="sc-again" role="group" aria-label="Watch again">' + [['intro', 'Watch the beginning'], ['bury', 'Watch the burial'], ['exhume', 'Watch the digging up'], ['ending', 'Watch the ending']].filter(q => q[0] === 'intro' || MD.Meta.save.seenTips['cut-' + q[0]]).map(q => '<button type="button" class="btn small" data-act="scene" data-id="' + q[0] + '">' + q[1] + '</button>').join('') + '</div></div>'],
      ['g-a', group('Left to itself')], ['auto', '<div class="set">' + toggle('autoDescend', 'Run again by itself', 'A short pause at the tombstone, then back down without asking.', p.autoDescend) + toggle('rememberBoon', 'Remember my choice', 'Every boon you pick becomes one you ask for. When the clock runs out it takes the dearest of them on offer, or else what suits you best.', p.rememberBoon) + habit() + toggle('autoMeet', 'Answer strangers for me', 'A sensible answer to whoever stops you on the way, and straight on.', p.autoMeet == null ? p.autoDraft : p.autoMeet) + toggle('autoEquip', 'Wear better finds at once', 'Everything with a full green arrow, after each descent.', p.autoEquip) + (save().burials >= 1 && can('buyAll') ? toggle('autoTree', 'Buy the tree by itself', 'Cheapest first, after every descent. Leaves out what you left out.', p.autoTree) : '') + (smith() ? toggle('autoEnhance', 'Improve what I wear by itself', 'Cheapest piece first, after every descent, until the gold is gone.', p.autoEnhance) : '') +
        stopFor() + autoSalvage(true) + '</div>'],
      ...asks(),
      ['g-k', group('What you can press')], ['keys', '<dl class="set keys">' + keyList().map(k => '<div' + (k[2] ? ' class="' + k[2] + '"' : '') + '><dt>' + k[0] + '</dt><dd>' + k[1] + '</dd></div>').join('') + '</dl>'],
      ['g-e', group('Your save')], ['save', '<div class="set"><p' + (MD.Meta.saved === false ? ' class="warn">This page cannot keep your save. Copy the text below before you leave.' : '>The game saves itself ' + (MD.SaveFile ? MD.SaveFile.where() : 'in this browser') + '. Keep a copy elsewhere if you are fond of it.' + promised() + (save().seenTips.filed ? ' The last file is from ' + ago(save().seenTips.filed) + '.' : '')) + '</p>' + (MD.Meta.recovered ? '<p class="warn">Your last save could not be read. This is the one from ' + ago(MD.Meta.recovered.at) + '.</p>' : '') + '<label class="save-l" for="md-save">Save text</label><textarea id="md-save" rows="4" spellcheck="false" autocomplete="off" placeholder="Press Show my save, or paste one here to load it."></textarea><div class="tools"><button type="button" class="btn" data-act="export">Show my save</button><button type="button" class="btn" data-act="copy">Copy</button>' + armBtn('import', 'import', 'Load pasted save', 'Replace my save?') + (MD.SaveFile && MD.SaveFile.can() ? '<button type="button" class="btn" data-act="keepFile">Keep as a file</button>' : '') + (MD.SaveFile && MD.SaveFile.opens() ? '<button type="button" class="btn" data-act="openFile">Open a file</button>' : '') + '</div><p class="say' + (st.noteBad ? ' bad' : '') + '" role="status">' + esc(st.note) + '</p>' + older() + '</div>'],
      ['g-w', group('Start over')], ['wipe', '<div class="set"><p>Deletes everything: tree, gear, disciplines, burials, the lot. ' + (can('snapshots') ? 'An older copy may turn up under Your save. Do not count on it.' : 'There is no way back.') + '</p>' + (ui.armed === 'wipe' ? '<div class="bury-a"><p>Last chance. Everything goes.</p><button type="button" class="btn danger" data-act="wipe">Wipe it all</button><button type="button" class="btn" data-act="disarm">Keep it</button></div>' : '<button type="button" class="btn" data-act="wipe">Wipe my save</button>') + '</div>']
    ];
  }

  /* ================= wiring ================= */
  const PANELS = { hero: heroBlocks, disciplines: discBlocks, gear: gearBlocks, abilities: abilBlocks, vocations: vocBlocks, bestiary: beastBlocks, deeds: deedBlocks, burial: () => (MD.ExhumeUI ? MD.ExhumeUI.blocks(burialBlocks, { ui, head, group, modText }) : burialBlocks()), door: () => (MD.EndgameUI ? MD.EndgameUI.blocks({ head, group }) : [['head', head('The door', 'There is nothing here yet.')]]), chronicle: chronBlocks, settings: setBlocks };
  const EVERY = { disciplines: 400 };           // ms between live repaints; the rest settle for once a second
  let host = null, active = null, dirty = true, lastPaint = 0; const nodes = {}, failed = {};

  function paint() {
    if (!host || !active) return;
    dirty = false; lastPaint = performance.now();
    try { paintBlocks(nodes[active], PANELS[active]()); failed[active] = 0; queueSprites(nodes[active]); if (active === 'gear') MD.Doll.dress(nodes.gear); if (active === 'door' && MD.EndgameUI) MD.EndgameUI.dress(nodes.door); if (active === 'chronicle' && MD.GravesUI) MD.GravesUI.dress(nodes.chronicle); if (active === 'chronicle' && MD.RoadUI) MD.RoadUI.dress(nodes.chronicle); if (/^(burial|door)$/.test(active) && MD.NoteUI) MD.NoteUI.dress(nodes[active]); }
    catch (e) { if (!failed[active]) { failed[active] = 1; console.error('[panel ' + active + ']', e); } }
  }
  /* a question with a paragraph takes the place of its button: bring it into view with the safe answer in hand, and hand the button back after a no */
  function asked(was) {
    if (MD.NameUI && MD.NameUI.up) return;                       // started over: the pen is in his hand
    const n = nodes[active], q = n && n.querySelector('.bury-a'); if (q) { q.scrollIntoView({ block: 'nearest' }); q.querySelector('[data-act=disarm]').focus({ preventScroll: true }); }
    else if (n && /^(bury|exhume|wipe|turn)$/.test(was || '') && !ui.armed) { const b = n.querySelector('[data-act=' + was + ']'), box = n.querySelector('.bury'); if (b) b.focus({ preventScroll: true }); else if (was === 'turn' && box) box.scrollIntoView({ block: 'start' }); }
  }
  function note(t, bad) { ui.settings.note = t; ui.settings.noteBad = !!bad; }
  /* the save box: what the game itself laid in it may be taken out again, what he pasted may not */
  const saveBox = () => document.getElementById('md-save'); let laid = '';
  const lay = t => { const n = saveBox(); n.value = laid = t; }, pasted = () => { const v = saveBox().value; return !!v.trim() && v !== laid; };
  function clearBox() { note(''); if (laid && saveBox() && !pasted()) lay(''); }
  /* the old way to the clipboard, out of a field of its own, so that the box keeps what is in it */
  function copyOld(text) { const n = document.createElement('textarea'), had = document.activeElement; n.value = text; n.readOnly = true; n.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;font-size:16px;opacity:0'; document.body.append(n); let ok = false; try { n.focus({ preventScroll: true }); n.setSelectionRange(0, text.length); ok = document.execCommand('copy'); } catch (e) { /* then by hand */ } n.remove(); if (had && had.focus) had.focus({ preventScroll: true }); return ok; }
  UI.copy = (text, done) => { const old = () => done(copyOld(text)); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), old); else old(); };
  const mineShort = () => { const s = save(); return inShort({ floor: s.maxFloorEver, burials: s.burials, hours: s.totals.time / 3600 }).replace(/^F/, 'f'); };
  /* a word about the save, in sight: on a low screen the line lies below the buttons */
  function tell(t, bad) { note(t, bad); paint(); const p = nodes.settings.querySelector('.say'); if (p && active === 'settings') p.scrollIntoView({ block: 'nearest' }); }
  /* what is in the box against what is in the game, before the second press. '' when it is no save at all */
  let weighed = '';
  /* why what he brought cannot be loaded, '' when it can */
  const wrong = v => { const o = MD.Meta.peek(v); return !o ? 'That is not a save. Nothing was changed.' : o.later ? 'That save comes from a later version of the game than this one. Nothing was changed.' : ''; };
  function weigh(v) {
    const o = MD.Meta.peek(v), h = save().totals.time / 3600; if (!o) return ''; const d = o.hours - h;
    return 'In the box: ' + inShort(o).replace(/^F/, 'f') + '. Yours: ' + mineShort() + '. ' + (Math.abs(d) < 0.02 ? 'Neither is further along.' : d > 0 ? 'The one in the box is further along.' : 'Yours is further along.') + ' Press again to replace yours.';
  }
  const byUid = uid => (save().items || []).find(i => String(i.uid) === uid);
  function pickItem(uid) {
    const it = byUid(uid); if (!it) return;
    ui.gear.sel = String(ui.gear.sel) === uid ? null : it.uid; it.fresh = false;
    // picking a worn piece narrows the sack to what could replace it, putting it down widens it again
    const s = wornSlot(it.uid); if (s) ui.gear.slot = !ui.gear.sel ? null : s === 'ring2' ? 'ring1' : s;
  }

  /* paint, then bring that into view and take hold of it: what was pressed may be gone */
  let offeredAt = -1e9;
  function see(sel) { paint(); const e = nodes[active] && nodes[active].querySelector('.item ' + sel); if (e) { e.scrollIntoView({ block: e.offsetHeight > nodes[active].clientHeight ? 'start' : 'nearest' }); e.focus({ preventScroll: true }); } }

  const ACT = {
    heroSrc: d => { ui.hero.src = d.v; }, heroAll: () => { ui.hero.all = !ui.hero.all; }, heroFrom: () => { ui.hero.from = !ui.hero.from; }, stat: d => { ui.hero.open = ui.hero.open === d.id ? null : d.id; },
    disc: d => { ui.disc.open = ui.disc.open === d.id ? null : d.id; },
    discJump: d => { ui.disc.open = d.id; ui.disc.group = 'all'; paint(); const n = nodes.disciplines._nodes.get('d-' + d.id); if (n) n.scrollIntoView({ block: 'center', behavior: prefs().reducedMotion ? 'auto' : 'smooth' }); },
    gearPage: d => { ui.gear.page = d.v; ui.gear.sel = null; nodes.gear.scrollTop = 0; }, ...(MD.FindsUI && MD.FindsUI.acts ? MD.FindsUI.acts(() => { nodes.gear.scrollTop = 0; }) : {}),
    ask: (d, b) => { if (b.getAttribute('aria-disabled') === 'true') return; MD.Boons.move(d.id, +d.v); }, askNot: d => { MD.Boons.forget(d.id); }, askAll: () => { ui.asks.all = !ui.asks.all; }, askNone: () => { if (arm('asks')) { MD.Boons.clear(); ui.asks.all = false; } },
    item: d => pickItem(d.uid), slot: d => { ui.gear.slot = ui.gear.slot === d.v ? null : d.v; ui.gear.sel = null; }, close: () => { ui.gear.sel = ui.gear.slot = null; }, slotAll: () => { ui.gear.slot = null; },
    equip: d => { const it = byUid(d.uid); if (it) { MD.Meta.equip(it.uid, d.v || undefined); ui.gear.sel = null; sfx('equip'); } },
    unequip: d => { MD.Meta.unequip(d.v); ui.gear.sel = null; }, wearBest: () => {
      const on = MD.Meta.autoEquip() || [], left = MD.Meta.leftAlone(), one = left.length === 1 && left[0]; ui.gear.sel = null; cmpCache.clear(); if (on.length) sfx('equip');
      toast({ icon: 'helm', title: on.length ? 'Put on ' + plural(on.length, 'item') + (left.length ? ', left ' + left.length + ' alone' : '') : one ? 'Left one alone: ' + one.brief : left.length ? 'Left ' + left.length + ' alone, their cards say why' : 'Nothing better in the sack', text: on.length ? on.map(UI.itemName).slice(0, 3).join(', ') : one ? UI.itemName(one.item) : left.map(l => UI.itemName(l.item)).slice(0, 3).join(', ') });
    },
    enhance: d => { const it = byUid(d.uid); if (it) { MD.Meta.enhance(it.uid); cmpCache.clear(); sfx('enhance'); } },
    reforge: d => {      // only a new answer that would be lost, or a Plain thing's first, is asked about
      const it = byUid(d.uid); if (!it || (it.offer || !it.rarity) && !arm('forge' + it.uid)) return; if (!MD.Meta.reforge(it.uid)) return; ui.armed = null; cmpCache.clear(); sfx('enhance'); offeredAt = performance.now(); if (it.offer) see('.offer');
    },
    offer: d => {
      const it = byUid(d.uid); if (!it || performance.now() - offeredAt < 600) return;      // the second half of a double tap on Reforge is not an answer
      if (MD.Meta.answerOffer(it.uid, d.v === 'new')) { ui.armed = null; offeredAt = performance.now(); cmpCache.clear(); if (d.v === 'new') sfx('equip'); see('[data-act=reforge]:not([disabled]),.item [data-act=lock]'); }
    },
    until: d => { MD.SmithUI.act(d, { paint, landed: two => { ui.armed = null; offeredAt = performance.now(); cmpCache.clear(); see(two ? '.offer' : '[data-act=until]'); } }); if (/^(open|0|1)/.test(d.v)) see('.until'); },
    lock: d => { const it = byUid(d.uid); if (it) MD.Meta.toggleLock(it.uid); },
    salvage: d => { const it = byUid(d.uid); if (it && arm('salv' + it.uid)) { MD.Meta.salvage(it.uid); ui.gear.sel = null; sfx('salvage'); } },
    bulk: () => {      // the heap he was asked about is the heap that goes
      const l = spare(bagOf(ui.gear.bulk, new Set(MD.SLOTS.map(s => (worn(s) || {}).uid)))); if (!arm('bulk')) { ui.gear.heap = new Set(l.map(i => i.uid)); return; }
      const heap = ui.gear.heap || new Set(); ui.gear.heap = null; MD.Meta.salvageWhere(i => heap.has(i.uid)); ui.gear.sel = null; sfx('salvage');
    },
    ways: d => { const st = ui.abil; st.open = st.open === d.id ? null : d.id; if (st.open && abilityLevel(d.id).level >= MD.Forms.AT && !save().seenTips.ways) { save().seenTips.ways = 1; MD.Meta.persist(); } },
    form: (d, b) => { if (b.getAttribute('aria-disabled') !== 'true' && MD.Meta.form(d.id) !== +d.v && MD.Meta.setForm(d.id, +d.v)) sfx('equip'); }, first: d => { MD.Meta.setFirst(d.v); },
    slotPick: d => { ui.abil.slot = +d.v; }, slotClear: () => MD.Meta.setLoadout(ui.abil.slot, null),
    bring: d => {
      const lo = save().loadout || [], n = MD.Meta.slots(); let i = ui.abil.slot;
      if (lo[i]) for (let j = 0; j < n; j++) if (!lo[j]) { i = j; break; }
      MD.Meta.setLoadout(i, d.id); for (let j = 0; j < n; j++) if (!(save().loadout || [])[j]) { ui.abil.slot = j; return; } ui.abil.slot = i;
    },
    tree: d => UI.go('tree', d.id), go: d => UI.go(d.v), voc: d => { MD.Meta.chooseVocation(d.id); sfx('equip'); },
    heroStat: d => { ui.hero.open = d.id; ui.hero.src = 'camp'; UI.go('hero'); const n = nodes.hero._nodes.get('s-' + d.id); if (n) n.scrollIntoView({ block: 'center' }); },
    beast: d => { ui.beast.open = ui.beast.open === d.id ? null : d.id; }, deedF: d => { ui.deeds.filter = d.v; nodes.deeds.scrollTop = 0; }, chron: d => { ui.chron.sel = +d.v; },
    disarm: () => { ui.armed = null; ui.way = ''; }, way: d => { ui.way = d.id; }, turn: () => { if (ui.armed !== 'turn') { ui.way = ''; return arm('turn'); } arm('turn'); MD.Funeral.turn(ui.way || null); ui.way = ''; },
    ...(MD.GravesUI ? MD.GravesUI.acts : {}), ...(MD.LateUI ? MD.LateUI.acts : {}), ...(MD.ExhumeUI ? MD.ExhumeUI.acts({ ui, arm, sfx, forget: () => { ui.gear.sel = null; cmpCache.clear(); } }) : {}),
    bury: () => { if (ui.armed !== 'bury') { ui.way = ''; return arm('bury'); } arm('bury'); ui.burial.page = 'burial'; takeWay(); if (MD.Meta.bury() && MD.NoteUI) MD.NoteUI.buried(); ui.gear.sel = null; cmpCache.clear(); sfx('bury'); if (MD.App && MD.App.afterReset) MD.App.afterReset('bury'); ritesFirst(); },
    rite: d => { if (MD.Meta.buySigil(d.id, +d.n || 1)) sfx('buy'); },
    ritesBack: () => { const n = MD.Meta.buyRitesAsBefore(), l = MD.Late ? MD.Late.again() : 0; toast({ icon: 'sigil', color: '#63d3b4', text: l ? 'And from the back page: ' + MD.Late.now().map(r => r.name).join(', ') + '.' : undefined, title: n ? plural(n, 'rank') + ' bought back' : 'Nothing you can pay for' }); },
    improve: () => { const r = MD.Meta.enhanceWorn() || {}; cmpCache.clear(); toast({ icon: 'anvil', title: r.steps ? 'Improved what you wear ' + (r.steps === 1 ? 'once' : r.steps === 2 ? 'twice' : fmt(r.steps) + ' times') : 'Nothing you can pay for', text: r.steps && r.gold ? fmt(r.gold) + ' gold spent.' : '' }); },
    back: d => {
      if (!arm('back' + d.v)) return; const ok = MD.Meta.restore(+d.v); ui.settings.old = null; const kept = ok && MD.Meta.snapshots().some(o => o.why === 'restore' && Date.now() - o.at < 1e4); note(ok ? 'Back to how it was.' + (kept ? ' The one you left is in the list as well.' : '') : 'That one cannot be read any more. Nothing was changed.', !ok);
      if (ok) { syncVolume(); cmpCache.clear(); levelled.length = 0; ui.gear.sel = null; if (MD.App && MD.App.afterReset) MD.App.afterReset('restore'); }
    },
    export: () => { const t = saveBox(); lay(MD.Meta.export()); t.focus(); t.select(); t.scrollTop = 0; note('That is all of you, in one line.'); },
    copy: () => {
      const text = MD.Meta.export(), his = pasted(), what = mineShort(); if (!his) lay(text); note('');
      UI.copy(text, ok => {
        if (ok) note('Copied: ' + what + '.' + (his ? ' What you pasted is still in the box, and not loaded.' : ''));
        else { note(his ? 'The browser would not copy. Show my save puts the text in the box instead, over what you pasted.' : 'The browser would not copy. The text is selected, copy it by hand.', true); if (!his && active === 'settings') { saveBox().focus(); saveBox().select(); } }
        paint(); const p = nodes.settings.querySelector('.say'); if (p) p.scrollIntoView({ block: 'nearest' });      // on a low screen it lies below the buttons
      });
    },
    keepFile: () => { MD.SaveFile.keep(mineShort(), tell); },
    /* laid in the box as if it had been pasted, and asked about like that */
    openFile: () => { MD.SaveFile.open((text, bad) => { if (active !== 'settings') return; ui.armed = null; if (bad || wrong(text)) return tell(bad || wrong(text), true); saveBox().value = text.trim(); laid = ''; ACT.import(); }); },
    import: () => {
      const t = document.getElementById('md-save'), v = t.value.trim();
      if (!v) { ui.armed = null; return note('Paste a save in the box first.', true); }
      if (ui.armed !== 'import' || weighed !== v) { ui.armed = null; const no = wrong(v); if (no) return note(no, true); const t = weigh(v); weighed = v; arm('import'); return tell(t); }      // what he agrees to is what he has been told about
      weighed = ''; arm('import'); const ok = MD.Meta.import(v); ui.settings.old = null; note(ok ? 'Loaded. Welcome back, whoever you were.' + (MD.Meta.unkept ? ' There was no room to keep the one before.' : '') : 'That is not a save. Nothing was changed.', !ok);
      if (ok) { syncVolume(); lay(''); cmpCache.clear(); if (MD.App && MD.App.afterReset) MD.App.afterReset('import'); }
    },
    roadAll: () => MD.RoadUI.acts.roadAll(), roadCopy: (d, b) => MD.RoadUI.acts.roadCopy(d, b),
    rename: () => MD.NameUI.change(() => MD.Panels.now()),
    scene: d => { MD.Cutscene.play(d.id, d.id === 'ending' ? how => { if (how !== 'away') MD.Cutscene.credits(); } : undefined); },
    wipe: () => { if (ui.armed !== 'wipe') return arm('wipe'); arm('wipe'); MD.Meta.wipe(); ui.settings.old = null; cmpCache.clear(); levelled.length = 0; ui.gear.sel = null; note('Gone. The ground is freshly turned.'); if (MD.App && MD.App.afterReset) MD.App.afterReset('wipe'); }
  };
  const CHANGE = {
    discGroup: v => { ui.disc.group = v; ui.disc.order = null; }, discSort: v => { ui.disc.sort = v; ui.disc.order = null; }, gearSlot: v => { ui.gear.slot = v || null; ui.gear.sel = null; }, gearSort: v => { ui.gear.sort = v; }, bulk: v => { ui.gear.bulk = +v; ui.armed = null; }, bookSlot: v => { MD.FindsUI.slot(v); }, formal: (v, el) => { MD.Endgame.setFormal(el.checked); cmpCache.clear(); sfx('equip'); },
    findStop: v => UI.setPref('findStop', v), autoSalv: v => UI.setPref('autoSalvage', +v), textSize: v => UI.setPref('textSize', +v), pref: (v, el) => { UI.setPref(el.dataset.pref, el.checked); if (el.dataset.pref === 'keepUseful') ui.armed = null; }
  };

  MD.Panels = {
    ways: wayList, way: takeWay, mine: mineShort,
    ids: Object.keys(PANELS),
    init(el) {
      host = el; el.classList.add('panels'); syncVolume();
      for (const id of Object.keys(PANELS)) {
        const n = nodes[id] = document.createElement('section'); n.className = 'pnl pnl-' + id; n.hidden = true; n.tabIndex = -1; n.setAttribute('aria-label', cap(id)); el.append(n);
      }
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-act]'); if (!b || !el.contains(b) || b.disabled) return;
        if (b.dataset.act !== 'item' && !/^(salv|forge)/.test(ui.armed || '') && ui.armed && !['bury', 'exhume', 'wipe', 'import', 'bulk', 'askNone', 'disarm', 'way', 'turn', 'back', 'graves', 'grave'].includes(b.dataset.act)) ui.armed = null;
        const act = b.dataset.act, was = ui.armed, ask = /^(bury|exhume|wipe|turn)$/; if (act === was && ask.test(act) && performance.now() - armedAt < 600) return;      // a double tap is not an answer
        const fn = ACT[act]; if (/^(offer|reforge|until|enhance|lock|equip|unequip|salvage)$/.test(act) && performance.now() - offeredAt < 600) return;      // the page has just moved under his finger: the second half of a double press means none of these
        if (fn) { fn(b.dataset, b); paint(); if (ui.armed !== was) asked(was); }
      });
      /* the chart is one field: a press or a drag takes the nearest bar, which is far narrower than a finger */
      const bar = e => { const c = active === 'chronicle' && e.buttons && e.target.closest('.chart-b'); if (!c) return; let i = 0, d = 1e9; [...c.children].forEach((b, j) => { const r = b.getBoundingClientRect(), q = Math.abs(e.clientX - (r.left + r.right) / 2); if (q < d) { d = q; i = j; } }); if (ui.chron.sel !== i) { ui.chron.sel = i; paint(); } };
      el.addEventListener('pointerdown', bar); el.addEventListener('pointermove', bar);
      el.addEventListener('change', e => { const s = e.target.closest('[data-change]'); if (s) { CHANGE[s.dataset.change](s.value, s); s.blur && s.nodeName === 'SELECT' && s.blur(); paint(); if (s.nodeName === 'SELECT') s.focus({ preventScroll: true }); } });
      el.addEventListener('input', e => { const s = e.target.closest('[data-input]'); if (s) { UI.setPref(s.dataset.input, +s.value); s.style.setProperty('--v', s.value); s.nextElementSibling.textContent = Math.round(s.value * 100) + '%'; } });
      // Escape puts down whatever is open in here first; with nothing open, app.js closes the panel
      el.addEventListener('keydown', e => {
        const w = /^Arrow/.test(e.key) && e.target.closest('.way'); if (w) { const l = [...w.parentNode.children], n = l[(l.indexOf(w) + (/Down|Right/.test(e.key) ? 1 : l.length - 1)) % l.length]; e.preventDefault(); e.stopPropagation(); n.focus(); n.click(); return; }
        if (e.key !== 'Escape') return; const was = ui.armed; if (ui.armed) ui.armed = null; else if (active === 'gear' && ui.gear.page === 'book' && MD.FindsUI.shut()) { /* put down */ } else if (active === 'gear' && ui.gear.sel) ui.gear.sel = null; else if (active === 'bestiary' && ui.beast.open) ui.beast.open = null; else if (active === 'burial' && MD.GravesUI && MD.GravesUI.shut()) { /* put down */ } else if (active === 'chronicle' && MD.GravesUI && MD.GravesUI.shutLife()) { /* put down */ } else if (active === 'abilities' && ui.abil.open) { const n = nodes.abilities.querySelector('[data-act=ways][aria-expanded=true]'); ui.abil.open = null; if (n) n.focus({ preventScroll: true }); } else return;
        e.stopPropagation(); paint(); asked(was);
      });
      for (const ev of ['change', 'discipline', 'abilityup', 'vocation', 'deed', 'unlock', 'finish', 'item', 'bolt', 'turned', 'errand']) MD.bus.on(ev, () => { dirty = true; });
      MD.bus.on('abilityup', d => { const a = D.abilities[d.id]; if (a && MD.Forms && d.level === MD.Forms.AT && MD.Forms.has(d.id)) toast({ minor: true, kind: 'way-' + d.id, icon: a.icon, color: abilColor(a), title: a.name + ' can be done another way', text: 'Level ' + d.level + '. Abilities will show you how.' }); });
      MD.bus.on('finish', () => cmpCache.clear());      // he has learned something down there, so the arrows are asked again
      MD.bus.on('descend', d => startedWith.set(d.run, MD.Meta.sources()));
      MD.bus.on('discipline', d => { const i = levelled.indexOf(d.id); if (i >= 0) levelled.splice(i, 1); levelled.unshift(d.id); if (levelled.length > 8) levelled.length = 8; });
      setInterval(() => {
        if (!active || document.hidden || !host.offsetParent) return;
        const t = performance.now() - lastPaint;
        if (t > (dirty ? 220 : EVERY[active] || 1000)) paint();
      }, 120);
    },
    show(id) {
      if (!host) return; if (active === 'gear' && id !== 'gear') MD.Meta.markSeen();
      const anew = active !== id; active = PANELS[id] ? id : null; ui.armed = null; if (active === 'gear') cmpCache.clear(); if (active === 'deeds') ui.deeds.near = null; if (active === 'settings') { ui.settings.old = null; if (anew) clearBox(); } if (active === 'burial') ritesFirst();
      for (const k in nodes) nodes[k].hidden = k !== active;
      if (active === 'gear' && ui.gear.page === 'book') { ui.gear.page = 'sack'; nodes.gear.scrollTop = 0; }      // a find on the tombstone leads here, and it lies in the sack
      if (active === 'door' && MD.EndgameUI) MD.EndgameUI.shown(); if (active === 'gear') MD.Doll.still();
      if (active) paint();
    },
    /* one thing held up on the Gear page. smith: with the price of improving it in view, else from the top of its card */
    hold(uid, smith) {
      if (active !== 'gear' || !byUid(String(uid))) return; ui.gear.sel = ui.gear.slot = null; pickItem(String(uid)); paint();
      const n = nodes.gear, c = n.querySelector('.item'), b = smith && c && c.querySelector('[data-act=enhance]'); if (!c) return; c.scrollIntoView({ block: c.offsetHeight > n.clientHeight ? 'start' : 'nearest' }); if (b) b.scrollIntoView({ block: 'nearest' });
    },
    /* closed, or the tree took its place */
    hide() { if (active === 'gear') MD.Meta.markSeen(); active = null; ui.armed = null; },
    get active() { return active; }, now: () => paint(),
    refresh() { dirty = true; if (host && active && host.offsetParent && performance.now() - lastPaint > 100) paint(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
