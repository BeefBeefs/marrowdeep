/* Marrowdeep, the second way for every ability. Opens at ability level MD.Forms.AT, is free, and is kept as save.abil[id].w = 1 (js/meta.js: M.form, M.setForm, M.abilityDef).
   MD.Forms.of(id, w) -> the definition to use, or null for today's. js/sim.js asks it for every ability that comes along.

   set replaces fields of the definition in js/data/abilities.js, null takes one away. Everything that is not named stays: colour, element, cooldown, mana.
   Worth: a form is as good as the first way against one, two and four enemies on average. In js/sim.js a bleed, a burn and a poison are shares of the blow that left them
   (0.6, 0.9 and 0.4 of it), so a stronger one has to be paid for with power. tools/ways-test.js holds the prices and checks all 28.
   dur on a 'dot' deals its whole power over that many seconds. Only for frost and shadow: fire, poison and bleeding have strengths of their own that would count twice. */
(function (root) {
  'use strict';
  const MD = root.MD, F = MD.Forms = { AT: 10 };
  F.list = {
    /* ---------- weapon ---------- */
    shovelslam: { name: 'Edge on', line: 'You were holding it flat out of kindness.', set: { power: 2.45, ailment: null } },
    heavyblow: { name: 'Follow through', line: 'It would be a waste to stop there.', set: { power: 1.3, targets: 99 } },
    flurry: { name: 'One of each', line: 'Share and share alike.', set: { power: 0.25, targets: 99 } },
    whirl: { name: 'Pirouette', line: 'On the spot. Try not to look at the floor.', set: { power: 1, hits: 3, targets: 1, when: 'always' } },
    gutstab: { name: 'And twist', line: 'It is all in the wrist.', set: { power: 0.9, ailment: { id: 'bleed', chance: 100, mult: 4.2 } } },
    headsman: { name: 'Trainee', line: 'He is not allowed the big axe yet.', set: { power: 2.8, cd: 8, mana: 9 } },
    hamstring: { name: 'Kneecap', line: 'They will not need it where they are going.', set: { power: 1.25, ailment: { id: 'stun', chance: 40 } } },

    /* ---------- spells ---------- */
    fireball: { name: 'Handful', line: 'Tradition also throws it at crowds.', set: { power: 1.15, targets: 99, ailment: { id: 'burn', chance: 30 } } },
    emberwave: { name: 'Banked coals', line: 'Give it time. You have more than they do.', set: { power: 1.05, ailment: { id: 'burn', chance: 100 } } },
    immolate: { name: 'Quick flame', line: 'Some people cannot wait to be finished.', set: { power: 2.5, ailment: { id: 'burn', chance: 100, mult: 1.3 } } },
    frostlance: { name: 'Long thaw', line: 'It goes in and stays the winter.', set: { kind: 'dot', power: 2.8, dur: 4, ailment: { id: 'chill', chance: 100 } } },
    frostring: { name: 'Hail', line: 'It is not the size. It is the number.', set: { power: 0.5, hits: 3, ailment: { id: 'chill', chance: 100 } } },
    chainspark: { name: 'Straight down', line: 'It has picked somebody.', set: { power: 2.3, targets: 1, ailment: { id: 'shock', chance: 90 }, when: 'always' } },
    thunderclap: { name: 'After the clap', line: 'Louder. They stay awake for it.', set: { power: 2.15, ailment: null } },
    venomspit: { name: 'All in one go', line: 'Your mother would be appalled.', set: { power: 2.4, hits: 1, ailment: { id: 'poison', chance: 100, mult: 2.6 } } },
    miasma: { name: 'Closed room', line: 'Reserved seating.', set: { power: 0.7, targets: 1, ailment: { id: 'poison', chance: 100, mult: 7 }, when: 'always' } },
    gravebolt: { name: 'Slow dark', line: 'It gets there. It is the dark.', set: { kind: 'dot', power: 3.15, dur: 5 } },
    soulrend: { name: 'Second helping', line: 'You were hungry.', set: { power: 0.55, heal: 13 } },

    /* ---------- boosts and mending ---------- */
    warcry: { name: 'Under your breath', line: 'You mean it just as much.', set: { buff: { dur: 16, mods: [['allDamage', 'more', 12.5], ['stunResist', 'add', 20]] } } },
    stoneskin: { name: 'Lean on it', line: 'A smaller stone, carried longer.', set: { buff: { dur: 12, mods: [['damageTaken', 'more', -15], ['armour', 'inc', 24]] } } },
    bloodrage: { name: 'Cold rage', line: 'You are not angry. You are disappointed.', set: { buff: { dur: 8, mods: [['attackSpeed', 'more', 22], ['lifesteal', 'add', 3]] } } },
    quicken: { name: 'Double time', line: 'Left, right, left, left.', set: { buff: { dur: 8, mods: [['attackSpeed', 'more', 40], ['cooldownRate', 'more', 10], ['dodge', 'add', 10]] } } },
    lanternflare: { name: 'Half shutter', line: 'They can still see. That is their problem.', set: { ailment: null, buff: { dur: 10, mods: [['critChance', 'add', 18], ['damageTaken', 'more', -10]] } } },
    mend: { name: 'Running stitch', line: 'Small, neat, often.', set: { heal: 14, cd: 8, mana: 8 } },
    lastrites: { name: 'Short version', line: 'You skip to the end. Most do.', set: { heal: 20, wardPct: 10, buff: { dur: 8, mods: [['executeAt', 'add', 6], ['killHealPct', 'add', 5]] } } },

    /* ---------- the dead ---------- */
    // he is only called again when he has gone, so his 28 s are also his cooldown. strong: his blows against those of an ordinary one
    raisedead: { name: 'One good one', line: 'He says he can manage.', set: { count: 1, dur: 28, strong: 1.6, mana: 24 } },
    bonestorm: { name: 'One large bone', line: 'Somebody will definitely want that back.', set: { power: 1.7, hits: 1, ailment: { id: 'bleed', chance: 90 } } },
    hexmark: { name: 'General bad luck', line: 'It is not personal any more.', set: { power: 0.35, targets: 99, ailment: { id: 'shock', chance: 100, mult: 0.75 } } }
  };
  const made = {}, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  F.has = id => typeof id === 'string' && own(F.list, id) && !!(MD.DATA.abilities || {})[id];
  /* the same object every time. way: the name of the form, its line takes the place of the description, which would no longer be true */
  F.of = function (id, w) {
    if (w !== 1 || !F.has(id)) return null; const a = MD.DATA.abilities[id], f = F.list[id]; if (made[id] && made[id].from === a) return made[id].d;
    const d = Object.assign({}, a, f.set, { way: f.name, desc: f.line }); for (const k in d) if (d[k] === null) delete d[k];
    made[id] = { from: a, d }; return d;
  };
})(typeof window !== 'undefined' ? window : globalThis);
