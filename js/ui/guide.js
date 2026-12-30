/* Marrowdeep guide: the menu starts almost empty. A tab turns up when there is something behind it, one at a time, and the game stops to say what it is for.
   What has been shown is kept in the save as seenTips['tab-' + id]; burials do not take it back. */
(function (root) {
  'use strict';
  const MD = root.MD, G = MD.Guide = {}, KEY = id => 'tab-' + id, save = () => MD.Meta.save, vals = o => Object.values(o || {});
  const GAP = 25, SETTLE = 5, ALONE = 30, HASTE = 1.5;      // seconds between two of them, to read the stone in peace, until one closes itself when nobody is there, and before the next descent would start without it

  const back = s => s.runs - (MD.run && !MD.run.ended ? 1 : 0);
  /* in the order they are offered. when: is there anything to see yet? now: said instead the first time, why today. says: what it does. shows: what is on the page */
  G.TABS = {
    tree: { when: s => back(s) >= 1, title: 'The skill tree', says: 'Marrow comes home with you, whatever state you are in. This is where it goes. What you buy here makes every descent stronger until you are buried. Press a node to see what it does, and press it again to buy it.',
      key: true, shows: [] },
    gear: { when: s => s.items.length > 1 || back(s) >= 2 && worthIt(s), title: 'Gear', now: gearNow, says: 'What you wear and what you carry. Finds are rare, so look at each one. Gold makes a piece better, dust rolls it again.', shows: ['Your ten slots, and the bag beside them.', 'How a find compares with what you have on.', 'It all stays between descents. Only a burial takes it.', 'The book of everything with a name you ever found. Nothing takes that.'] },
    hero: { when: s => back(s) >= 2, title: 'Your hero', says: 'This is you, in numbers.', shows: ['Life, damage and everything else that adds up.', 'Press a number to see where it comes from.'] },
    deeds: { when: s => back(s) >= 3 && vals(s.deeds).some(n => n > 0), title: 'Deeds', says: 'Things you have done that somebody thought worth writing down. Each one pays a small bonus for good.', shows: ['What is nearly done, and everything after that.', 'What each deed gives. Nothing here needs buying.'] },
    disciplines: { when: s => back(s) >= 4 && vals(s.disc).some(d => d.l > 0), title: 'Disciplines', says: 'Whatever you do down there, you get better at. Hitting, dodging, reading, dying. It happens by itself and nothing takes it back.', shows: ['Every discipline, its level and the bonus it gives.', 'What trains it, so you know what to do more of.'] },
    abilities: { when: () => MD.Meta.abilitiesKnown().some(a => a !== MD.Meta.giftAbility()), title: 'Abilities', says: 'Tricks, most of them learned from the tree. You use them by yourself, as soon as each is ready.', shows: ['Your slots, and what is in them. Press one to swap it.', 'The level of each ability. Using it raises it, and at level ten it can be done another way.', 'Your standing orders: whom you hit first.'] },
    bestiary: { when: s => back(s) >= 5 && Object.keys(s.beasts).some(id => MD.Meta.bestiary(id).rank > 0), title: 'The bestiary', says: 'Notes on everything you have killed. The more of a kind you kill, the harder you hit that kind, and its whole family a little.', shows: ['Who lives where, and what they do to you.', 'How much harder you hit each kind by now.', 'How many more it takes to reach the next rank.'] },
    vocations: { when: s => Object.keys(s.vocs).length > 1, title: 'Vocations', says: 'You were a gravedigger. You could be something else. Each trade has its own strengths, drawbacks and ability, and grows while you follow it.', shows: ['The trades open to you, and the one you follow.', 'What it takes to be let into the others.'] },
    burial: { when: s => MD.Meta.canBury().ok || s.burials > 0 || s.totals.sigils > 0, title: 'Burial', says: 'You are deep enough to be buried properly. The tree, the coin and the gear go in the ground. You get up with sigils, and those buy rites that are kept forever.', shows: ['How many sigils you would get now. Deeper pays more.', 'What goes and what stays, before you agree to anything.', 'The rites. Double and triple speed are among them, on top of what a floor does by itself once you have cleared it ten times.'] },
    door: { when: () => !!MD.EndgameUI && MD.Endgame.near() && !!MD.App.tabIcon('door'), title: 'The door', says: 'The hole has a bottom after all. There is a door in it, and something behind it knocks. On the way down there are five landings, each with somebody on it who keeps one of its bolts shut.', shows: ['Who is on each landing, and the reputation he wants before he will deal with you.', 'Which bolts you have drawn. Once drawn, they stay drawn.', 'What the last door wants to see you wearing.'] },
    chronicle: { when: s => s.runs >= 10, title: 'The chronicle', says: 'A short record of poor decisions.', shows: ['Your last twenty descents, and what ended them.', 'Records and totals.'] },
    settings: { when: () => true, title: 'Settings', says: 'Sound, movement and what you do without being asked. You can also copy your save out here, or start over.', shows: ['Sound and music.', 'What to grind up, put on and pick by itself.', 'Your save, as text to keep somewhere safe.'] }
  };
  function worthIt(s) { const w = MD.Meta.equipped('weapon'); return !!w && s.gold >= MD.Meta.enhanceCost(w); }
  /* what the Gear page is opened for: something this descent brought, else his gold, else something from before. { line, uid, smith } for MD.Panels.hold */
  const BLADE = /^(spade|sword|axe|dagger|spear|scythe|pickaxe|cleaver)$/;
  function gearNow(s) {
    const w = MD.Meta.equipped('weapon'), today = ((MD.App.summary || {}).items || []).map(i => s.items.find(q => q.uid === i.uid)).filter(Boolean).sort((a, b) => b.rarity - a.rarity)[0];
    if (!today && worthIt(s)) return { line: 'You have ' + MD.fmt(Math.floor(s.gold)) + ' gold. That ' + (BLADE.test(w.type) ? 'sharpens' : 'mends') + ' the ' + w.type + ', and you hit harder with it.', uid: w.uid, smith: true };
    const it = today || s.items.filter(i => !i.gift).pop(); return it ? { line: 'You found “' + MD.UI.itemName(it) + '”' + (Object.values(s.equip).includes(it.uid) ? ' and have it on.' : '. It is in the sack.'), uid: it.uid } : null;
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
    const m = A.modal({ title: t.title, sticky: true, cls: 'guide', html: '<div class="g-pic">' + MD.Icons.html(icon, { size: 60, color: '#efe3cf' }) + '</div>' + (fresh ? '<p class="g-new">New in the menu</p>' : '') + '<p>' + MD.esc(now ? now.line : t.says) + '</p>' + (key || t.shows.length ? '<h3>' + (key ? 'What the colours mean' : 'What you will find there') + '</h3><ul>' + (key ? MD.TreeView.key() : '') + t.shows.map(x => '<li>' + MD.esc(x) + '</li>').join('') + '</ul>' : ''),
      actions: fresh || go ? [{ label: 'Show me', primary: true, fn: () => { stop(); A.show(id); if (now) MD.Panels.hold(now.uid, now.smith); if (A.autoIn != null && A.autoIn < 12) A.autoIn = 12; } }, { label: 'Later', fn: () => { stop(); if (then) then(); } }] : [{ label: 'Got it', primary: true, fn: () => stop() }] });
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
