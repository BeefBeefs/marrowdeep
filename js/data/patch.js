/* What is new, newest first. The title box of a new game (js/ui/app.js) shows the first set, and whoever comes back to a version that is new to him sees the sets he has not had yet, once. v: version, lines: [what it is about, one or two plain sentences]. For the next version put a new set on top and never take one away: they are counted. */
(function (root) {
  'use strict';
  root.MD.DATA.patch = [
    { v: '2.0', lines: [
      ['Text', 'Thousands of lines of text removed, hundreds of lines rewritten.'],
      ['Numbers', 'Bonuses rewritten to be more clear. Weapons and armor show flat number changes.'],
      ['Boons', 'New page for boons with search, sorting, and priority list. They can also be re-rolled.'],
      ['Gear', 'Upgrades are stronger. Sets are stronger.'],
      ['Mythics', 'Added special effects to mythics.'],
      ['Vocations', 'Vocations now have special rules.'],
      ['Graphics', 'Various new sprites and cutscenes.'],
      ['Tombstone', 'Reloading the page no longer automatically starts a run.'],
      ['Fixes', 'Minions no longer clip through walls.']
    ] }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
