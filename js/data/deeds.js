/* Deeds: one-off achievements with small permanent bonuses. Staged goals are separate deeds with ids like kills_3.
   Every goal is measured on a lifetime counter (MD.COUNTERS) or one of the save-level stats
   maxFloor, bestRunKills, nodes (most owned at once is fine), disciplineLevels, burials, finds (js/finds.js), ways (js/funeral.js). */
(function (root) {
  'use strict';
  const MD = root.MD, D = MD.DATA.deeds = {};
  const num = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  let group = '';
  /* source: {counter} or {stat}; stages: [goal, name, mods, desc?]. {n} in the text becomes the goal. */
  const ladder = (id, icon, source, desc, stages, extra) => stages.forEach(([goal, name, mods, own], i) => {
    const key = stages.length > 1 ? id + '_' + (i + 1) : id;
    D[key] = Object.assign({ id: key, name, icon, desc: (own || desc).replace('{n}', num(goal)), goal, mods, group }, source, extra);
  });

  /* ---------- how deep ---------- */
  group = 'Depth';
  ladder('depth', 'stairs', { stat: 'maxFloor' }, 'Reach floor {n}.', [
    [2, 'It gets worse', [['maxHp', 'add', 3]]],
    [5, 'Past the easy ones', [['allDamage', 'inc', 4]]],
    [10, 'End of the Field', [['marrowGain', 'inc', 5]]],
    [20, 'Bottom of the garden', [['allDamage', 'inc', 6], ['maxHp', 'inc', 4]]],
    [30, 'Below the waterline', [['marrowGain', 'inc', 6]]],
    [40, 'Well done, both sides', [['resFire', 'add', 5], ['allDamage', 'inc', 6]]],
    [50, 'Cold feet', [['resFrost', 'add', 5], ['maxHp', 'inc', 6]]],
    [60, 'Among the saints', [['marrowGain', 'inc', 8]]],
    [80, 'An audience below', [['allDamage', 'more', 6], ['maxHp', 'more', 6]]],
    [100, 'Further down than down', [['marrowGain', 'more', 10], ['allDamage', 'more', 8]]],
    [150, 'Echo of an echo', [['allDamage', 'more', 10], ['maxHp', 'more', 10]]]
  ]);
  ladder('floors', 'door', { counter: 'floors' }, 'Clear {n} total floors.', [
    [25, 'Commuter', [['moveSpeed', 'inc', 3]]],
    [250, 'Season ticket', [['moveSpeed', 'inc', 4], ['restHeal', 'add', 2]]],
    [2500, 'Part of the furniture', [['startFloor', 'add', 1]]]
  ]);
  ladder('bosses', 'crown', { counter: 'bossKills' }, 'Kill {n} bosses or wardens.', [
    [1, 'Above your station', [['bossDamage', 'inc', 5]], 'Kill one boss or warden.'],
    [10, 'Vacancy at the top', [['bossDamage', 'inc', 6]]],
    [50, 'Kingbreaker', [['bossMarrow', 'inc', 12]]],
    [250, 'Regime change', [['bossDamage', 'more', 8], ['bossMarrow', 'inc', 15]]]
  ]);
  ladder('runs', 'hourglass', { counter: 'runs' }, 'Start {n} runs.', [
    [10, 'Nothing better to do', [['xpGain', 'inc', 4]]],
    [100, 'Creature of habit', [['startLevel', 'add', 1]]],
    [500, 'This is just your life now', [['xpGain', 'inc', 10], ['startLevel', 'add', 1]]]
  ]);

  /* ---------- how many ---------- */
  group = 'Slaughter';
  ladder('kills', 'skull', { counter: 'kills' }, 'Kill {n} enemies.', [
    [10, 'Getting your hand in', [['allDamage', 'inc', 2]]],
    [100, 'Row by row', [['allDamage', 'inc', 3]]],
    [1000, 'Whole parish', [['allDamage', 'inc', 5]]],
    [10000, 'Whole county', [['allDamage', 'inc', 8]]],
    [100000, 'You may need more land', [['allDamage', 'more', 8]]]
  ]);
  ladder('runkills', 'skulls', { stat: 'bestRunKills' }, 'Kill {n} enemies in one run.', [
    [3, 'Better than last time', [['maxHp', 'add', 3]]],
    [10, 'On a roll', [['attackSpeed', 'inc', 2]]],
    [40, 'Busy evening', [['attackSpeed', 'inc', 3]]],
    [120, 'Do not wait up', [['maxHp', 'inc', 6]]],
    [300, 'Mass burial', [['allDamage', 'more', 5]]],
    [1000, 'Municipal cemetery', [['allDamage', 'more', 8]]]
  ]);
  ladder('elites', 'star', { counter: 'eliteKills' }, 'Kill {n} elites.', [
    [5, 'Nothing special', [['eliteDamage', 'inc', 5]]],
    [60, 'Leveled', [['eliteDamage', 'inc', 8]]],
    [1000, 'Everyone is equal now', [['eliteDamage', 'inc', 12], ['eliteChance', 'add', 2]]]
  ]);
  ladder('undead', 'bone', { counter: 'kills_undead' }, 'Kill {n} undead.', [
    [100, 'Second funeral', [['vsUndead', 'inc', 5]]], [2500, 'Third funeral, no flowers', [['vsUndead', 'inc', 12]]]]);
  ladder('beasts', 'paw', { counter: 'kills_beast' }, 'Kill {n} beasts.', [
    [100, 'Pest control', [['vsBeast', 'inc', 5]]], [2500, 'Bad with animals', [['vsBeast', 'inc', 12]]]]);
  ladder('constructs', 'gear', { counter: 'kills_construct' }, 'Break {n} constructs.', [
    [100, 'Out of warranty', [['vsConstruct', 'inc', 5]]], [2500, 'Spare parts', [['vsConstruct', 'inc', 12]]]]);
  ladder('heretics', 'pray', { counter: 'kills_heretic' }, 'Kill {n} heretics.', [
    [100, 'Agree to disagree', [['vsHeretic', 'inc', 5]]], [2500, 'Lapsed', [['vsHeretic', 'inc', 12]]]]);
  ladder('aberrations', 'tentacle', { counter: 'kills_aberration' }, 'Kill {n} aberrations.', [
    [100, 'What was that', [['vsAberration', 'inc', 5]]], [2500, 'What were those', [['vsAberration', 'inc', 12]]]]);
  ladder('demons', 'demon', { counter: 'kills_demon' }, 'Kill {n} demons.', [
    [100, 'Early termination', [['vsDemon', 'inc', 5]]], [2500, 'Breach of contract', [['vsDemon', 'inc', 12]]]]);

  /* ---------- how ---------- */
  group = 'Craft';
  ladder('hits', 'fist', { counter: 'hits' }, 'Land {n} hits.', [
    [250, 'Repetitive strain', [['attackDamage', 'inc', 3]]],
    [5000, 'Arms like roots', [['attackDamage', 'inc', 5]]],
    [100000, 'Arms like the whole tree', [['attackSpeed', 'inc', 6]]]
  ]);
  ladder('crits', 'target', { counter: 'crits' }, 'Land {n} critical hits.', [
    [50, 'Lucky', [['critChance', 'add', 1]]],
    [2000, 'Not luck, then', [['critMulti', 'add', 8]]],
    [40000, 'Frankly rude', [['critChance', 'add', 2], ['critMulti', 'add', 12]]]
  ]);
  ladder('multikills', 'cleave', { counter: 'multikills' }, 'Kill 2+ enemies at once {n} times.', [
    [10, 'Family discount', [['cleave', 'add', 2]]],
    [500, 'Bulk order', [['cleave', 'add', 4]]]
  ]);
  ladder('overkills', 'burst', { counter: 'overkills' }, 'Overkill {n} enemies.', [
    [100, 'Closed casket', [['overkill', 'add', 3]]],
    [5000, 'No casket required', [['overkill', 'add', 8], ['physDamage', 'inc', 6]]]
  ]);
  ladder('executes', 'axe', { counter: 'executes' }, 'Execute {n} enemies.', [
    [100, 'Brisk manner', [['executeAt', 'add', 1]]],
    [3000, 'Nothing personal', [['executeAt', 'add', 2]]]
  ]);
  ladder('casts', 'scroll', { counter: 'casts' }, 'Use abilities {n} times.', [
    [50, 'Found the words', [['spellDamage', 'inc', 4]]],
    [1000, 'Will not shut up', [['mana', 'add', 6], ['spellDamage', 'inc', 4]]],
    [20000, 'Chapter and verse', [['spellDamage', 'inc', 10], ['cooldownRate', 'inc', 4]]]
  ]);
  ladder('mana', 'gem', { counter: 'manaSpent' }, 'Spend {n} mana.', [
    [2500, 'Loose change', [['manaRegen', 'inc', 6]]],
    [100000, 'Good for it', [['manaCost', 'more', -5]]]
  ]);
  ladder('opening', 'arrowup', { counter: 'firstStrikes' }, 'Strike {n} enemies at full life.', [
    [250, 'Good morning', [['openerDamage', 'inc', 8]]],
    [10000, 'And good night', [['openerDamage', 'inc', 18]]]
  ]);

  group = 'Elements';
  ladder('bleeds', 'blood', { counter: 'bleeds' }, 'Cause {n} bleeds.', [
    [200, 'Mop', [['bleedPower', 'inc', 5]]], [15000, 'Bigger mop', [['bleedPower', 'inc', 10], ['bleedChance', 'add', 3]]]]);
  ladder('burns', 'flame', { counter: 'burns' }, 'Set {n} enemies on fire.', [
    [200, 'Warm welcome', [['burnPower', 'inc', 5]]], [15000, 'Known to the fire brigade', [['burnPower', 'inc', 10], ['burnChance', 'add', 3]]]]);
  ladder('poisons', 'venom', { counter: 'poisons' }, 'Poison enemies {n} times.', [
    [200, 'House special', [['poisonPower', 'inc', 5]]], [15000, 'Banned from catering', [['poisonPower', 'inc', 10], ['poisonChance', 'add', 3]]]]);
  ladder('chills', 'snow', { counter: 'chills' }, 'Chill enemies {n} times.', [
    [200, 'Left the door open', [['frostDamage', 'inc', 5]]], [15000, 'Took the door off', [['frostDamage', 'inc', 10], ['chillChance', 'add', 3]]]]);
  ladder('shocks', 'bolt', { counter: 'shocks' }, 'Shock enemies {n} times.', [
    [200, 'Bad wiring', [['stormDamage', 'inc', 5]]], [15000, 'Certified electrician', [['stormDamage', 'inc', 10], ['shockChance', 'add', 3]]]]);
  ladder('stuns', 'helm', { counter: 'stuns' }, 'Stun enemies {n} times.', [
    [100, 'Seeing birds', [['stunChance', 'add', 1]]], [5000, 'Seeing the whole aviary', [['stunChance', 'add', 2]]]]);
  ladder('shadowhits', 'moon', { counter: 'hits_shadow' }, 'Land {n} shadow hits.', [
    [500, 'Moody', [['shadowDamage', 'inc', 5]]], [30000, 'Insists on wearing black', [['shadowDamage', 'inc', 10], ['resShadow', 'add', 5]]]]);

  /* ---------- how not to ---------- */
  group = 'Survival';
  ladder('deaths', 'tombstone', { counter: 'deaths' }, 'Die {n} times.', [
    [1, 'First of many', [['marrowGain', 'inc', 3]], 'Die once.'],
    [10, 'Getting the hang of it', [['marrowGain', 'inc', 4]]],
    [50, 'Loyalty card', [['deathMarrow', 'add', 3]]],
    [200, 'They wave when you come in', [['marrowGain', 'inc', 8], ['deathMarrow', 'add', 5]]]
  ]);
  ladder('bruises', 'chest', { counter: 'dmgTaken' }, 'Lose {n}% of your life, in total.', [
    [5000, 'Fifty lives’ worth', [['maxHp', 'inc', 3]]],
    [50000, 'Mostly bandage', [['maxHp', 'inc', 5]]],
    [500000, 'Ship of Theseus', [['maxHp', 'more', 6]]]
  ]);
  ladder('dodges', 'boots', { counter: 'dodges' }, 'Dodge {n} attacks.', [
    [100, 'Nearly', [['dodge', 'add', 1]]],
    [2500, 'Not even nearly', [['dodge', 'add', 2]]],
    [25000, 'Allegedly present', [['dodge', 'add', 3]]]
  ]);
  ladder('blocks', 'shield', { counter: 'blocks' }, 'Block {n} attacks.', [
    [100, 'Knock knock', [['block', 'add', 1]]],
    [2500, 'Nobody home', [['block', 'add', 2], ['armour', 'inc', 4]]],
    [25000, 'Moved away years ago', [['blockPower', 'add', 4], ['armour', 'inc', 8]]]
  ]);
  ladder('ward', 'candle', { counter: 'wardAbsorbed' }, 'Absorb {n}% of life with ward.', [
    [1000, 'Well lit', [['ward', 'inc', 6]]],
    [30000, 'Blinding, really', [['ward', 'inc', 14]]]
  ]);
  ladder('brink', 'heart', { counter: 'lowHpTime' }, 'Spend {n}s under 35% life.', [
    [60, 'A bad minute', [['lastStand', 'add', 2]], 'Spend 60s under 35% life.'],
    [900, 'A bad quarter of an hour', [['lastStand', 'add', 3]], 'Spend 15m under 35% life.'],
    [3600, 'A bad hour', [['desperateDamage', 'inc', 15], ['lastStand', 'add', 3]], 'Spend 60m under 35% life.']
  ]);
  ladder('flasks', 'flask', { counter: 'flasks' }, 'Drink {n} flasks.', [
    [25, 'Social drinker', [['flaskHeal', 'add', 2]]],
    [500, 'Antisocial drinker', [['flaskHeal', 'add', 5]]]
  ]);
  ladder('revives', 'angel', { counter: 'revives' }, 'Revive {n} times.', [
    [5, 'Only resting', [['reviveHp', 'add', 5]]],
    [40, 'The mourners went home', [['reviveHp', 'add', 10], ['maxHp', 'inc', 5]]]
  ]);
  ladder('thorns', 'thorn', { counter: 'thornsHits' }, 'Wound {n} attackers with thorns.', [
    [250, 'Told you not to touch', [['thorns', 'inc', 8]]],
    [10000, 'They keep touching', [['thornsPct', 'add', 10]]]
  ]);

  group = 'The dead';
  ladder('minionkills', 'coffin', { counter: 'minionKills' }, 'Have minions kill {n} enemies.', [
    [50, 'Work experience', [['minionDamage', 'inc', 5]]],
    [1000, 'Permanent position', [['minionDamage', 'inc', 8]]],
    [20000, 'Employee of the century', [['minionDamage', 'more', 10], ['minionSpeed', 'inc', 5]]]
  ]);
  ladder('minionguards', 'ghost', { counter: 'minionGuards' }, 'Have minions take {n} attacks for you.', [
    [100, 'It is what he would have wanted', [['minionGuard', 'add', 1]]],
    [3000, 'He has stopped saying so', [['minionGuard', 'add', 3]]]
  ]);
  ladder('summons', 'skulls', { counter: 'casts_summon' }, 'Summon minions {n} times.', [
    [50, 'Early riser', [['minionSpeed', 'inc', 4]]],
    [2000, 'Reunion tour', [['minionSpeed', 'inc', 8], ['buffDuration', 'inc', 6]]]
  ]);

  /* ---------- what you did on the way ---------- */
  group = 'Delving';
  ladder('steps', 'footprints', { counter: 'steps' }, 'Walk {n} steps.', [
    [1000, 'Stretching the legs', [['moveSpeed', 'inc', 2]]],
    [20000, 'New soles', [['moveSpeed', 'inc', 4]]],
    [250000, 'New feet', [['moveSpeed', 'inc', 8], ['dodge', 'add', 1]]]
  ]);
  ladder('rooms', 'lantern', { counter: 'roomsExplored' }, 'Explore {n} rooms.', [
    [100, 'Having a look', [['lightRadius', 'inc', 5]]],
    [2500, 'Having another look', [['lightRadius', 'inc', 10]]]
  ]);
  ladder('chests', 'chestbox', { counter: 'chests' }, 'Open {n} chests.', [
    [10, 'Finders', [['chestChance', 'add', 1]]],
    [150, 'Keepers', [['chestChance', 'add', 2]]],
    [1500, 'Losers, weepers, all buried', [['chestChance', 'add', 4], ['itemFind', 'inc', 8]]]
  ]);
  ladder('traps', 'trap', { counter: 'traps' }, 'Walk into {n} traps.', [
    [10, 'Ow', [['trapDodge', 'add', 2]]],
    [150, 'Ow, again', [['trapDodge', 'add', 3], ['armour', 'inc', 4]]]
  ]);
  ladder('trapsdodged', 'eye', { counter: 'trapsDodged' }, 'Avoid {n} traps.', [
    [50, 'Watching your feet', [['trapDodge', 'add', 3]]],
    [1000, 'Mild disappointment', [['trapDodge', 'add', 6], ['dodge', 'add', 1]]]
  ]);
  ladder('secrets', 'secret', { counter: 'secrets' }, 'Find {n} secrets.', [
    [5, 'Loose brick', [['secretChance', 'add', 1]]],
    [50, 'Loose wall', [['secretChance', 'add', 2]]],
    [400, 'Structural concerns', [['secretChance', 'add', 4], ['luck', 'add', 5]]]
  ]);
  ladder('shrines', 'shrine', { counter: 'shrines' }, 'Use {n} shrines.', [
    [10, 'Hedging your bets', [['shrinePower', 'inc', 5]]],
    [200, 'All denominations accepted', [['shrinePower', 'inc', 12]]]
  ]);
  ladder('time', 'clock', { counter: 'dungeonTime' }, 'Spend {n}s in runs.', [
    [3600, 'An hour you will not get back', [['disciplineGain', 'inc', 3]], 'Spend 60m in runs.'],
    [36000, 'Pale and interesting', [['disciplineGain', 'inc', 5]], 'Spend 10h in runs.'],
    [360000, 'What is a sun', [['disciplineGain', 'inc', 10]], 'Spend 100h in runs.']
  ]);

  group = 'Fortune';
  ladder('items', 'belt', { counter: 'itemsFound' }, 'Find {n} items.', [
    [3, 'Second-hand', [['itemFind', 'inc', 3]]],
    [50, 'Third-hand', [['itemFind', 'inc', 5]]],
    [1000, 'Severed-hand', [['itemFind', 'inc', 10]]]
  ]);
  ladder('rares', 'ring', { counter: 'raresFound' }, 'Find {n} rare or better items.', [
    [3, 'Good taste', [['itemRarity', 'inc', 4]]],
    [60, 'Expensive taste', [['itemRarity', 'inc', 10]]],
    [500, 'A discerning grave', [['itemRarity', 'inc', 18]]]
  ]);
  ladder('mythics', 'gem', { counter: 'mythicsFound' }, 'Find {n} mythic items.', [
    [1, 'It has a name', [['itemRarity', 'inc', 5]], 'Find one mythic item.'],
    [5, 'They all have names', [['itemRarity', 'inc', 12], ['luck', 'add', 6]]]
  ]);
  /* js/finds.js counts the book when it has loaded and sets the goals of the last two (book: the share of it) */
  ladder('finds', 'book', { stat: 'finds' }, 'Find {n} different unique or set items.', [
    [12, 'The first page is full', [['itemFind', 'inc', 6]], 'Find {n} different unique or set items.']
  ]);
  ladder('finds_half', 'book', { stat: 'finds' }, 'Fill half the book of finds.', [[100, 'Mostly labels', [['itemRarity', 'inc', 12], ['luck', 'add', 4]]]], { book: 0.5 });
  ladder('finds_all', 'book', { stat: 'finds' }, 'Fill the whole book of finds.', [[200, 'Lost property office', [['itemFind', 'inc', 15], ['itemRarity', 'inc', 20]]]], { book: 1 });
  ladder('salvage', 'dust', { counter: 'itemsSalvaged' }, 'Salvage {n} items.', [
    [10, 'Spring clean', [['dustGain', 'inc', 5]]],
    [300, 'Scorched earth', [['dustGain', 'inc', 12]]],
    [3000, 'Dust to dust', [['dustGain', 'inc', 25]]]
  ]);
  ladder('smithing', 'anvil', { counter: 'itemsEnhanced' }, 'Upgrade items {n} times.', [
    [10, 'Hit it harder', [['enhanceThrift', 'add', 2]]],
    [250, 'It was asking for it', [['enhanceThrift', 'add', 4], ['weaponDamage', 'inc', 4]]],
    [2500, 'More dent than anvil', [['weaponDamage', 'inc', 10], ['armour', 'inc', 10]]]
  ]);
  ladder('boons', 'dice', { counter: 'boonsTaken' }, 'Take {n} boons.', [
    [10, 'Yes please', [['boonRarity', 'inc', 4]]],
    [250, 'Do not mind if I do', [['boonRarity', 'inc', 8]]],
    [2000, 'All of them, please', [['boonRerolls', 'add', 1]]]
  ]);

  group = 'Study';
  ladder('nodes', 'root', { stat: 'nodes' }, 'Own {n} skills at once.', [
    [5, 'Seedling', [['marrowGain', 'inc', 3]]],
    [25, 'Sapling', [['allDamage', 'inc', 4]]],
    [75, 'Taking up the garden', [['maxHp', 'inc', 6]]],
    [150, 'The neighbors have written', [['marrowGain', 'inc', 8], ['thrift', 'add', 1]]],
    [250, 'Forest, technically', [['allDamage', 'more', 6], ['thrift', 'add', 2]]]
  ]);
  ladder('disciplines', 'quill', { stat: 'disciplineLevels' }, 'Reach {n} discipline levels in total.', [
    [25, 'Shows promise', [['disciplineGain', 'inc', 3]]],
    [150, 'Shows effort', [['disciplineGain', 'inc', 4]]],
    [500, 'Shows off', [['allDamage', 'inc', 6], ['maxHp', 'inc', 6]]],
    [1500, 'Insufferably well-rounded', [['disciplineGain', 'inc', 8], ['masteryGain', 'inc', 8]]],
    [3000, 'Nothing left to learn, sadly', [['allDamage', 'more', 8], ['maxHp', 'more', 8]]]
  ]);
  ladder('levels', 'book', { counter: 'levelsGained' }, 'Gain {n} run levels.', [
    [50, 'Learned it once', [['xpGain', 'inc', 4]]],
    [1500, 'Learned it many times', [['xpGain', 'inc', 8]]]
  ]);
  ladder('burials', 'coffin', { stat: 'burials' }, 'Bury yourself {n} times.', [
    [1, 'Rest, briefly', [['marrowGain', 'more', 8]], 'Bury yourself.'],
    [3, 'Plot number three', [['allDamage', 'more', 8]]],
    [10, 'The ground knows you', [['marrowGain', 'more', 12], ['maxHp', 'more', 10]]],
    [25, 'Landowner', [['allDamage', 'more', 12], ['disciplineGain', 'more', 10]]]
  ]);
  /* js/data/funerals.js has 24. Not on the list before anybody asks how he would like it */
  ladder('ways', 'tombstone', { stat: 'ways' }, 'Be buried in {n} different ways.', [
    [5, 'Tossing and turning', [['disciplineGain', 'inc', 4]]],
    [12, 'Fussy sleeper', [['maxHp', 'inc', 6]]],
    [24, 'Every way but out', [['allDamage', 'inc', 8], ['marrowGain', 'inc', 8]], 'Be buried in all {n} ways.']
  ], { when: 'ways' });

  /* ---------- hidden until done ---------- */
  group = 'Peculiar';
  const hidden = { hidden: true };
  ladder('odd_thirteen', 'blind', { counter: 'deaths' }, 'Die {n} times.', [[13, 'Unlucky for some', [['luck', 'add', 5]]]], hidden);
  ladder('odd_shovel', 'spade', { counter: 'hits_spade' }, 'Land {n} hits with a spade.', [[20000, 'Calling it a spade', [['physDamage', 'inc', 8], ['marrowGain', 'inc', 5]]]], hidden);
  ladder('odd_absent', 'door', { counter: 'offlineMinutes' }, 'Be away for 24h.', [[1440, 'You have a life', [['offlineRate', 'add', 1], ['offlineCap', 'add', 1]]]], hidden);
  ladder('odd_nap', 'campfire', { counter: 'rests' }, 'Rest on the stairs {n} times.', [[200, 'Blocking the stairs', [['restHeal', 'add', 5]]]], hidden);
  ladder('odd_lastlaugh', 'claw', { counter: 'lowHpKills' }, 'Kill {n} enemies while under 35% life.', [[250, 'You should see the other two hundred and fifty', [['desperateDamage', 'inc', 10], ['killHealPct', 'add', 0.5]]]], hidden);
  ladder('odd_masochist', 'plus', { counter: 'healed' }, 'Recover {n}% life.', [[66600, 'Suspiciously healthy', [['healPower', 'inc', 6]]]], hidden);
})(typeof window !== 'undefined' ? window : globalThis);
