/* Eight places to die, and fourteen ways for the locals to be worse than usual.
   Each palette is one saturated stone hue with a light that contrasts it, so a single frame says where you are.
   music.root is a MIDI note, music.scale the semitones above it, tempo in beats per minute. */
(function (root) {
  'use strict';
  const MD = root.MD;
  MD.DATA.biomes = [
    { id: 'pottersfield', name: 'Potter’s Field', desc: 'Where the parish buries people nobody claimed. Lately they have been claiming themselves.',
      wall: '#5e4048', floor: '#4b3833', ceil: '#2c1e25', trim: '#84605c', fog: '#170d14', torch: '#63d3b4', ambient: 0.22,
      propset: ['torch', 'coffin', 'tombstone', 'bones', 'candles'], music: { root: 38, scale: [0, 2, 3, 5, 7, 8, 10], tempo: 62, mood: 'mournful' } },
    { id: 'rootcellar', name: 'Root Cellar', desc: 'The jam has gone off. So have the shelves, the walls and the staff.',
      wall: '#50602a', floor: '#5c4422', ceil: '#26290f', trim: '#93853a', fog: '#0e1407', torch: '#d6e24a', ambient: 0.24,
      propset: ['roots', 'mushrooms', 'barrel', 'torch', 'bones'], music: { root: 40, scale: [0, 1, 3, 5, 7, 8, 10], tempo: 70, mood: 'crawling' } },
    { id: 'cisterns', name: 'Drowned Cisterns', desc: 'The town still drinks from here. The town has not been told.',
      wall: '#1c6068', floor: '#16465a', ceil: '#0c2b36', trim: '#4a9a8c', fog: '#041a24', torch: '#4a9dff', ambient: 0.2,
      propset: ['pillar', 'grate', 'barrel', 'torch', 'bones'], music: { root: 36, scale: [0, 2, 3, 5, 7, 9, 10], tempo: 54, mood: 'dripping' } },
    { id: 'kilns', name: 'The Kilns', desc: 'Built to fire bricks. Bricks were never the bulk of the business.',
      wall: '#85301b', floor: '#42201a', ceil: '#2a0f0c', trim: '#c25c28', fog: '#260a04', torch: '#ff7a26', ambient: 0.26,
      propset: ['anvil', 'brazier', 'torch', 'barrel', 'bones'], music: { root: 33, scale: [0, 1, 4, 5, 7, 8, 10], tempo: 88, mood: 'hammering' } },
    { id: 'rimevault', name: 'Rimevault', desc: 'A royal tomb, chilled at great expense so the guests would keep.',
      wall: '#5f7ab0', floor: '#7890bc', ceil: '#36436f', trim: '#c2d6f0', fog: '#1a264a', torch: '#dcecff', ambient: 0.32,
      propset: ['icicle', 'statue', 'coffin', 'torch', 'pillar'], music: { root: 45, scale: [0, 2, 3, 7, 8, 11], tempo: 50, mood: 'glassy' } },
    { id: 'reliquary', name: 'Gilded Reliquary', desc: 'Every saint has a dozen skulls here. They were very holy, or somebody was very busy.',
      wall: '#93701f', floor: '#641c2e', ceil: '#3b2912', trim: '#e2b340', fog: '#1f1206', torch: '#ffd873', ambient: 0.3,
      propset: ['pews', 'statue', 'candles', 'pillar', 'torch', 'banner'], music: { root: 41, scale: [0, 2, 4, 6, 7, 9, 11], tempo: 66, mood: 'choral' } },
    { id: 'hollow', name: 'Weeping Hollow', desc: 'The walls are warm, and give slightly. Try not to think about which end you came in by.',
      wall: '#94345a', floor: '#642340', ceil: '#3c1230', trim: '#dc7a94', fog: '#28081c', torch: '#ff5f9e', ambient: 0.27,
      propset: ['gore', 'eyes', 'bones', 'torch', 'mushrooms'], music: { root: 34, scale: [0, 1, 3, 4, 6, 7, 9, 10], tempo: 74, mood: 'throbbing' } },
    { id: 'blackcourt', name: 'Black Court', desc: 'The bottom, everyone agrees. The stairs going further down are not discussed.',
      wall: '#38275a', floor: '#1c1830', ceil: '#100b1e', trim: '#8652d6', fog: '#0a0518', torch: '#a259ff', ambient: 0.2,
      propset: ['throne', 'banner', 'brazier', 'statue', 'torch', 'pillar'], music: { root: 37, scale: [0, 2, 3, 6, 7, 8, 11], tempo: 80, mood: 'regal' } }
  ];

  /* prefixes for elites and wardens, multiplied on top of cfg.eliteHpMult / eliteDmgMult */
  const M = MD.DATA.eliteMods = {};
  for (const m of [
    { id: 'bloated', name: 'Bloated', hp: 1.6, dmg: 0.95, speed: 0.85, trait: 'exploding', color: '#a8c04a' },
    { id: 'rabid', name: 'Rabid', hp: 0.9, dmg: 1.0, speed: 1.4, trait: 'enraging', color: '#e2533a' },
    { id: 'ironclad', name: 'Ironclad', hp: 1.15, dmg: 1.05, speed: 0.9, trait: 'armoured', color: '#8fa0ad' },
    { id: 'flickering', name: 'Flickering', hp: 0.9, dmg: 1.15, speed: 1.0, trait: 'phasing', color: '#b48cff' },
    { id: 'gluttonous', name: 'Gluttonous', hp: 0.95, dmg: 1.0, speed: 0.95, trait: 'draining', color: '#c43a5c' },
    { id: 'septic', name: 'Septic', hp: 1.1, dmg: 1.0, speed: 1.0, trait: 'venomous', color: '#7fd04a' },
    { id: 'smouldering', name: 'Smouldering', hp: 1.0, dmg: 1.1, speed: 1.05, trait: 'burning', color: '#ff8a3c' },
    { id: 'rimebound', name: 'Rimebound', hp: 1.2, dmg: 1.0, speed: 0.9, trait: 'chilling', color: '#9ad4ff' },
    { id: 'spiteful', name: 'Spiteful', hp: 1.25, dmg: 0.95, speed: 1.0, trait: 'thorned', color: '#c98a4a' },
    { id: 'hallowed', name: 'Hallowed', hp: 0.85, dmg: 1.05, speed: 1.0, trait: 'shielding', color: '#ffe08a' },
    { id: 'popular', name: 'Popular', hp: 0.7, dmg: 0.8, speed: 1.0, trait: 'summoner', color: '#e08ad0' },
    { id: 'slippery', name: 'Slippery', hp: 0.95, dmg: 1.1, speed: 1.15, trait: 'evasive', color: '#5ad0c8' },
    { id: 'grudging', name: 'Grudging', hp: 1.1, dmg: 1.1, speed: 0.95, trait: 'cursing', color: '#7a5fd0' },
    { id: 'colossal', name: 'Colossal', hp: 1.5, dmg: 1.25, speed: 0.75, trait: 'stunning', color: '#d9c6a4' }
  ]) M[m.id] = m;
})(typeof window !== 'undefined' ? window : globalThis);
