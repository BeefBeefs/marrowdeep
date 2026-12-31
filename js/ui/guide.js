/* Marrowdeep guide: the menu starts almost empty. A tab turns up when there is something behind it, one at a time, and the game stops to say what it is for.
   What has been shown is kept in the save as seenTips['tab-' + id]; burials do not take it back. */
(function (root) {
  'use strict';
  const MD = root.MD, G = MD.Guide = {}, KEY = id => 'tab-' + id, save = () => MD.Meta.save, vals = o => Object.values(o || {});
  const GAP = 25, SETTLE = 5, ALONE = 30, HASTE = 1.5;      // seconds between two of them, to read the stone in peace, until one closes itself when nobody is there, and before the next descent would start without it

  const back = s => s.runs - (MD.run && !MD.run.ended ? 1 : 0);
  /* in the order they are offered. when: is there anything to see yet? now: what the page opens on the first time. says: what it does, 35 words at most. shows: more lines, if any */
  G.TABS = {
    tree: { when: s => back(s) >= 1, title: 'The skill tree', says: 'You keep marrow and skills when you die. Spend marrow here. Clearing floor 20 unlocks burial, a reset that costs both.',
      key: true, shows: [] },
    gear: { when: s => s.items.length > 1 || back(s) >= 2 && worthIt(s), title: 'Gear', now: gearNow, says: 'Equip items here. Gold upgrades an item. Dust rerolls its affixes. Burial destroys your gear.', shows: [] },
    hero: { when: s => back(s) >= 2, title: 'Your hero', says: 'All your stats. Press a stat to see its sources.', shows: [] },
    boons: { when: () => MD.Boons.count().have > 0, title: 'Boons', says: 'Every boon you are offered is listed here. Turn on the ones you want. When time runs out, the one with the highest priority is taken.', shows: [] },
    deeds: { when: s => back(s) >= 3 && vals(s.deeds).some(n => n > 0), title: 'Deeds', says: 'Goals that give permanent bonuses. The closest ones are at the top.', shows: [] },
    disciplines: { when: s => back(s) >= 4 && vals(s.disc).some(d => d.l > 0), title: 'Disciplines', says: 'Disciplines level up by use. Press one to see what trains it. Levels are permanent.', shows: [] },
    abilities: { when: () => MD.Meta.abilitiesKnown().some(a => a !== MD.Meta.giftAbility()), title: 'Abilities', says: 'Fill your slots with abilities. They are used automatically. Abilities level up by use. Level 10 unlocks a second version.', shows: [] },
    bestiary: { when: s => back(s) >= 5 && Object.keys(s.beasts).some(id => MD.Meta.bestiary(id).rank > 0), title: 'The bestiary', says: 'Kills raise your damage against that enemy and its family.', shows: [] },
    vocations: { when: s => Object.keys(s.vocs).length > 1, title: 'Vocations', says: 'Choose 1 vocation. Each has bonuses, drawbacks and an ability. It levels up while you use it.', shows: [] },
    burial: { when: s => MD.Meta.canBury().ok || s.burials > 0 || s.totals.sigils > 0, title: 'Burial', says: 'Burial gives sigils. It resets skills, marrow, gold, dust and gear. Sigils buy permanent rites. Deeper floors give more sigils.', shows: [] },
    door: { when: () => !!MD.EndgameUI && MD.Endgame.near() && !!MD.App.tabIcon('door'), title: 'The door', says: 'The last door is at the bottom and has 5 bolts. A keeper on each of 5 landings holds 1. Drawn bolts stay drawn.', shows: [] },
    chronicle: { when: s => s.runs >= 10, title: 'The chronicle', says: 'Your last 20 descents, records and totals.', shows: [] },
    settings: { when: () => true, title: 'Settings', says: 'Sound, automation and your save.', shows: [] }
  };
  function worthIt(s) { const w = MD.Meta.equipped('weapon'); return !!w && s.gold >= MD.Meta.enhanceCost(w); }
  /* what the Gear page is opened for: something this descent brought, else his gold, else something from before. { uid, smith } for MD.Panels.hold */
  function gearNow(s) {
    const w = MD.Meta.equipped('weapon'), today = ((MD.App.summary || {}).items || []).map(i => s.items.find(q => q.uid === i.uid)).filter(Boolean).sort((a, b) => b.rarity - a.rarity)[0];
    if (!today && worthIt(s)) return { uid: w.uid, smith: true };
    const it = today || s.items.filter(i => !i.gift).pop(); return it ? { uid: it.uid } : null;
  }

  G.open = id => id === 'settings' || !!save().seenTips[KEY(id)];
  /* a trade has just been opened to him and there is nowhere to look at it: that goes first. Only the tree goes before it, his first marrow lies there */
  G.next = () => { const s = save(); if (G.open('tree') && !G.open('vocations') && G.TABS.vocations.when(s)) return 'vocations'; for (const id in G.TABS) if (!G.open(id) && G.TABS[id].when(s)) return id; return null; };
  const mark = id => { save().seenTips[KEY(id)] = 1; MD.bus.emit('change', { what: 'tabs', id }); };
  /* a save from before the menu grew by itself: whatever is in use stays where it is, without ten lectures */
  G.settle = () => { const s = save(); if (!s.runs || Object.keys(s.seenTips).some(k => k.startsWith('tab-'))) return; for (const id in G.TABS) if (G.TABS[id].when(s)) s.seenTips[KEY(id)] = 1; };

  /* tells about one tab. Unlocks it if it was not. Whatever is behind stands still until it is answered. then: what he was about to do when this came in between */
  G.tell = function (id, go, then) {
    const t = G.TABS[id], A = MD.App, fresh = !G.open(id); if (!t) return; const icon = A.tabIcon(id); if (fresh) { if (!MD.run) told = save().runs; mark(id); MD.Meta.persist(); if (MD.Audio) MD.Audio.play('level'); }
    const key = t.key && MD.Meta.treeKnown(), now = fresh && t.now && t.now(save());       // the colours mean something once the page shows them as well
    const m = A.modal({ title: t.title, sticky: true, cls: 'guide', html: '<div class="g-pic">' + MD.Icons.html(icon, { size: 60, color: '#efe3cf' }) + '</div>' + (fresh ? '<p class="g-new">New page</p>' : '') + '<p>' + MD.esc(t.says) + '</p>' + (key || t.shows.length ? '<h3>' + (key ? 'Colours' : 'On this page') + '</h3><ul>' + (key ? MD.TreeView.key() : '') + t.shows.map(x => '<li>' + MD.esc(x) + '</li>').join('') + '</ul>' : ''),
      actions: fresh || go ? [{ label: 'Show me', primary: true, fn: () => { stop(); A.show(id); if (now) MD.Panels.hold(now.uid, now.smith); if (A.autoIn != null && A.autoIn < 12) A.autoIn = 12; } }, { label: 'Later', fn: () => { stop(); if (then) then(); } }] : [{ label: 'Close', primary: true, fn: () => stop() }] });
    // somebody who lets it run by itself may not be there: it waits a while, then things go on
    let left = ALONE, timer = 0; const stop = () => { clearInterval(timer); cool = GAP; };
    if (fresh && save().prefs.autoDescend) { const d = document.createElement('div'); d.className = 'g-dial'; m.el.append(d); const tick = () => { if (!d.isConnected) return stop(); MD.PixelUI.dial(d, left / ALONE, Math.ceil(left), 2); if (left-- <= 0) { stop(); m.close(); if (then) then(); } }; tick(); timer = setInterval(tick, 1000); }
  };
  let cool = 0, calm = 0, told = -1; G.hurry = () => { cool = 0; };     // for the tests
  MD.bus.on('change', d => { if (d && /^(wipe|import|restore)$/.test(d.what || '')) told = -1; });      // another game, counted from its own beginning
  /* called every frame. free: nothing else wants an answer. Only between descents, and once for each: when he has had time to read the stone, and in any case before the next descent begins by itself */
  G.step = function (dt, free) {
    if (cool > 0) cool -= dt; const A = MD.App, late = !MD.run && A.autoIn != null && A.autoIn < HASTE; calm = free && !MD.run && (late || !A.tab) ? calm + dt : 0;
    if (!calm || !late && (cool > 0 || calm < SETTLE)) return; calm = Math.min(calm, SETTLE - 0.5); if (told === save().runs) return; const id = G.next(); if (id) { calm = 0; G.tell(id); }
  };
  /* he is about to leave the stone. True: something has to be said first, and fn comes after it. asked: the tab fn would open; one that is still locked speaks for itself */
  G.before = function (fn, asked) { if (MD.run || !MD.App.summary || told === save().runs || asked && !G.open(asked)) return false; const id = G.next(); if (id) G.tell(id, false, fn); return !!id; };
  /* a press on the stone that leads nowhere: he is done reading. Unless he has just unfolded something to read */
  G.touched = reads => { if (reads) calm = 0; else if (calm > 0.4) calm = SETTLE; };
})(window);
