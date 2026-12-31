/* The first 28 abilities; the late ones are in js/data/vocations-more.js and js/data/abilities-more.js. Every field that is present applies, whatever the kind: a nova with a buff grants the buff too.
   power is per hit, as a multiple of the base (attack damage or ability power). Weapon strikes are cheap and steady;
   spells start weak and grow with ability power; utility pays in time rather than damage.
   Each has a second way from level 10 on, js/data/forms.js. Whoever changes a number here runs tools/ways-test.js: the two have to stay worth the same. */
(function (root) {
  'use strict';
  const MD = root.MD, A = MD.DATA.abilities = {};
  const list = [
    /* ---------- weapon ---------- */
    { id: 'shovelslam', name: 'Shovel slam', icon: 'spade', kind: 'strike', dtype: 'phys', base: 'weapon', power: 1.9, hits: 1, targets: 1, cd: 6, mana: 7, ailment: { id: 'stun', chance: 35 }, color: '#d8b98a', when: 'always',
      desc: '' },
    { id: 'heavyblow', name: 'Heavy blow', icon: 'mace', kind: 'strike', dtype: 'phys', base: 'weapon', power: 3.1, hits: 1, targets: 1, cd: 8, mana: 10, color: '#e6d2b0', when: 'always',
      desc: '' },
    { id: 'flurry', name: 'Flurry', icon: 'doubleslash', kind: 'strike', dtype: 'phys', base: 'weapon', power: 0.6, hits: 5, targets: 1, cd: 7, mana: 10, color: '#f0e6d0', when: 'always',
      desc: '' },
    { id: 'whirl', name: 'Whirl', icon: 'cleave', kind: 'strike', dtype: 'phys', base: 'weapon', power: 1.25, hits: 1, targets: 99, cd: 7, mana: 11, color: '#e8c9a0', when: 'pack',
      desc: '' },
    { id: 'gutstab', name: 'Gut stab', icon: 'dagger', kind: 'strike', dtype: 'phys', base: 'weapon', power: 1.5, hits: 1, targets: 1, cd: 5, mana: 7, ailment: { id: 'bleed', chance: 100, mult: 1.8 }, color: '#d8455a', when: 'always',
      desc: '' },
    { id: 'headsman', name: 'Headsman', icon: 'axe', kind: 'strike', dtype: 'phys', base: 'weapon', power: 4.6, hits: 1, targets: 1, cd: 13, mana: 14, color: '#f05a3c', when: 'boss',
      desc: 'Used on bosses and strong enemies.' },
    { id: 'hamstring', name: 'Hamstring', icon: 'slash', kind: 'strike', dtype: 'phys', base: 'weapon', power: 1.0, hits: 2, targets: 1, cd: 6, mana: 7, ailment: { id: 'chill', chance: 100, mult: 1.3 }, color: '#c98aa0', when: 'always',
      desc: '' },

    /* ---------- spells ---------- */
    { id: 'fireball', name: 'Fireball', icon: 'flame', kind: 'bolt', dtype: 'fire', base: 'spell', power: 2.3, hits: 1, targets: 1, cd: 5, mana: 9, ailment: { id: 'burn', chance: 60 }, color: '#ff8a3c', when: 'always',
      desc: '' },
    { id: 'emberwave', name: 'Ember wave', icon: 'embers', kind: 'nova', dtype: 'fire', base: 'spell', power: 1.4, hits: 1, targets: 99, cd: 8, mana: 14, ailment: { id: 'burn', chance: 45 }, color: '#ff6a2a', when: 'pack',
      desc: '' },
    { id: 'immolate', name: 'Immolate', icon: 'candle', kind: 'dot', dtype: 'fire', base: 'spell', power: 1.2, hits: 1, targets: 1, cd: 9, mana: 12, ailment: { id: 'burn', chance: 100, mult: 4 }, color: '#ffb04a', when: 'always',
      desc: '' },
    { id: 'frostlance', name: 'Frost lance', icon: 'shard', kind: 'bolt', dtype: 'frost', base: 'spell', power: 2.5, hits: 1, targets: 1, cd: 6, mana: 9, ailment: { id: 'chill', chance: 80 }, color: '#8ad0ff', when: 'always',
      desc: '' },
    { id: 'frostring', name: 'Frost ring', icon: 'snow', kind: 'nova', dtype: 'frost', base: 'spell', power: 1.15, hits: 1, targets: 99, cd: 9, mana: 13, ailment: { id: 'chill', chance: 100, mult: 1.4 }, color: '#b8e4ff', when: 'pack',
      desc: '' },
    { id: 'chainspark', name: 'Chain spark', icon: 'bolt', kind: 'bolt', dtype: 'storm', base: 'spell', power: 0.95, hits: 1, targets: 99, cd: 5, mana: 10, ailment: { id: 'shock', chance: 40 }, color: '#ffe85a', when: 'pack',
      desc: '' },
    { id: 'thunderclap', name: 'Thunderclap', icon: 'storm', kind: 'nova', dtype: 'storm', base: 'spell', power: 1.6, hits: 1, targets: 99, cd: 11, mana: 17, ailment: { id: 'stun', chance: 60 }, color: '#d8d0ff', when: 'pack',
      desc: '' },
    { id: 'venomspit', name: 'Venom spit', icon: 'venom', kind: 'bolt', dtype: 'venom', base: 'spell', power: 1.0, hits: 3, targets: 1, cd: 5, mana: 8, ailment: { id: 'poison', chance: 100, mult: 1.5 }, color: '#9ae04a', when: 'always',
      desc: '' },
    { id: 'miasma', name: 'Miasma', icon: 'mushroom', kind: 'dot', dtype: 'venom', base: 'spell', power: 0.5, hits: 2, targets: 99, cd: 10, mana: 15, ailment: { id: 'poison', chance: 100, mult: 3 }, color: '#6fb83a', when: 'pack',
      desc: '' },
    { id: 'gravebolt', name: 'Grave bolt', icon: 'skull', kind: 'bolt', dtype: 'shadow', base: 'spell', power: 2.9, hits: 1, targets: 1, cd: 6, mana: 10, color: '#a884ff', when: 'always',
      desc: '' },
    { id: 'soulrend', name: 'Soul rend', icon: 'ghost', kind: 'dot', dtype: 'shadow', base: 'spell', power: 0.75, hits: 4, targets: 1, cd: 10, mana: 15, heal: 8, color: '#c8a0ff', when: 'hurt',
      desc: '' },

    /* ---------- boosts and mending ---------- */
    { id: 'warcry', name: 'War cry', icon: 'burst', kind: 'buff', dtype: 'phys', base: 'weapon', power: 0, hits: 1, targets: 1, cd: 18, mana: 10, buff: { dur: 8, mods: [['allDamage', 'more', 25], ['stunResist', 'add', 40]] }, color: '#f08a4b', when: 'always',
      desc: '' },
    { id: 'stoneskin', name: 'Stoneskin', icon: 'brick', kind: 'buff', dtype: 'phys', base: 'spell', power: 0, hits: 1, targets: 1, cd: 18, mana: 12, wardPct: 12, buff: { dur: 7, mods: [['damageTaken', 'more', -25], ['armour', 'inc', 40]] }, color: '#b9aba0', when: 'always',
      desc: '' },
    { id: 'bloodrage', name: 'Blood rage', icon: 'blood', kind: 'buff', dtype: 'phys', base: 'weapon', power: 0, hits: 1, targets: 1, cd: 20, mana: 8, buff: { dur: 8, mods: [['attackSpeed', 'more', 35], ['lifesteal', 'add', 4], ['damageTaken', 'more', 12]] }, color: '#e2334a', when: 'always',
      desc: '' },
    { id: 'quicken', name: 'Quicken', icon: 'speed', kind: 'buff', dtype: 'storm', base: 'spell', power: 0, hits: 1, targets: 1, cd: 20, mana: 12, buff: { dur: 8, mods: [['attackSpeed', 'more', 20], ['cooldownRate', 'more', 40], ['dodge', 'add', 10]] }, color: '#7fe8d0', when: 'always',
      desc: '' },
    { id: 'lanternflare', name: 'Lantern flare', icon: 'lantern', kind: 'nova', dtype: 'fire', base: 'spell', power: 1.1, hits: 1, targets: 99, cd: 11, mana: 11, ailment: { id: 'stun', chance: 50 }, buff: { dur: 6, mods: [['critChance', 'add', 15], ['damageTaken', 'more', -10]] }, color: '#63d3b4', when: 'pack',
      desc: '' },
    { id: 'mend', name: 'Mend', icon: 'heart', kind: 'heal', dtype: 'phys', base: 'spell', power: 0, hits: 1, targets: 1, cd: 14, mana: 14, heal: 25, color: '#8fe09a', when: 'hurt',
      desc: '' },
    { id: 'lastrites', name: 'Last rites', icon: 'pray', kind: 'heal', dtype: 'shadow', base: 'spell', power: 0, hits: 1, targets: 1, cd: 22, mana: 14, heal: 12, wardPct: 15, buff: { dur: 8, mods: [['executeAt', 'add', 12], ['killHealPct', 'add', 5]] }, color: '#ffe9b0', when: 'hurt',
      desc: '' },

    /* ---------- the dead ---------- */
    { id: 'raisedead', name: 'Raise dead', icon: 'coffin', kind: 'summon', dtype: 'shadow', base: 'spell', power: 0, hits: 1, targets: 1, cd: 18, mana: 16, count: 2, dur: 14, color: '#9fe0c0', when: 'always',
      desc: '' },
    { id: 'bonestorm', name: 'Bone storm', icon: 'bone', kind: 'nova', dtype: 'phys', base: 'spell', power: 0.55, hits: 4, targets: 99, cd: 11, mana: 17, ailment: { id: 'bleed', chance: 25 }, color: '#efe3cf', when: 'pack',
      desc: '' },
    { id: 'hexmark', name: 'Hex mark', icon: 'eye', kind: 'debuff', dtype: 'shadow', base: 'spell', power: 0.8, hits: 1, targets: 1, cd: 10, mana: 9, ailment: { id: 'shock', chance: 100, mult: 1.75 }, color: '#d060e0', when: 'boss',
      desc: '' }
  ];
  for (const a of list) A[a.id] = a;
})(typeof window !== 'undefined' ? window : globalThis);
