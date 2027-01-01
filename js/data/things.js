/* Marrowdeep, traps and boxes: what they are and where they belong. js/things.js does the work, js/gfx/things-art.js the pictures.
   traps   type: kind of damage. killer: what the stone says. word: over his head. voice: js/audio.js
   lids    how the box is closed. name stands over what was in it, stuff is what it sounds like
   areas   one row for each: trap and lid
   sights  40 things in rooms with nothing in them. The pictures are 'sight_' + this */
(function (root) {
  'use strict';
  const MD = root.MD, G = 'Gold';
  const T = MD.DATA.things = {
    own: 70,                // of 100 traps are the area's own, the rest are spikes, which never go out of fashion
    plain: 20,              // of 100 boxes are plain chests, wherever they are
    from: 8,                // first floor with a box that behaves
    odds: { asleep: 1 / 14, locked: 1 / 12, two: 1 / 10 },
    light: { gold: 2, marrow: 3 },      // the light one of two, in ordinary kills. The heavy one is a chest like any other (8 of gold)
    empty: 1 / 3,         // rooms with nothing in them that stay so
    traps: {
      spikes: { type: 'phys', killer: 'a spike trap', word: 'Spikes', voice: '' },
      rake: { type: 'phys', killer: 'a rake', word: 'Rake', voice: 'clang' },
      block: { type: 'phys', killer: 'a wooden block', word: 'Block', voice: 'clang' },
      bucket: { type: 'phys', killer: 'a bucket', word: 'Bucket', voice: 'splash' },
      steam: { type: 'fire', killer: 'a burst of steam', word: 'Scalded', voice: 'hiss' },
      drip: { type: 'frost', killer: 'an icicle', word: 'Icicle', voice: 'crack' },
      wire: { type: 'storm', killer: 'a loose wire', word: 'Shock', voice: 'zap' },
      needle: { type: 'venom', killer: 'a needle', word: 'Needle', voice: 'pin' },
      draught: { type: 'shadow', killer: 'a cold draft', word: 'Draft', voice: 'breath' }
    },
    lids: {
      chest: { name: 'A chest', stuff: 'wood' }, coffin: { name: 'A small coffin', stuff: 'wood' }, crate: { name: 'A crate', stuff: 'wood' }, seachest: { name: 'A sea chest', stuff: 'wood' },
      strongbox: { name: 'A strongbox', stuff: 'metal' }, breadbin: { name: 'A bread bin', stuff: 'metal' }, cabinet: { name: 'A medicine cabinet', stuff: 'metal' },
      ice: { name: 'A block of ice', stuff: 'ice' }, ribcage: { name: 'A ribcage', stuff: 'wood' }, hatbox: { name: 'A hatbox', stuff: 'cloth' }, suitcase: { name: 'A suitcase', stuff: 'cloth' }
    },
    areas: {
      pottersfield: ['rake', 'coffin'], rootcellar: ['spikes', 'crate'], cisterns: ['bucket', 'seachest'],
      kilns: ['steam', 'strongbox'], rimevault: ['drip', 'ice'], reliquary: ['draught', 'coffin'],
      hollow: ['needle', 'ribcage'], blackcourt: ['draught', 'hatbox'], pesthouse: ['needle', 'cabinet'],
      apiary: ['needle', 'breadbin'], saltmine: ['drip', 'crate'], clockwork: ['steam', 'strongbox'],
      theatre: ['wire', 'hatbox'], library: ['wire', 'suitcase'], parish: ['rake', 'coffin'],
      museum: ['wire', 'suitcase'], petscorner: ['block', 'suitcase'], cellars: ['steam', 'breadbin'],
      fleet: ['bucket', 'seachest'], bakery: ['steam', 'breadbin'], observatory: ['drip', 'suitcase'],
      glasshouse: ['needle', 'cabinet'], nursery: ['block', 'suitcase'], hotel: ['steam', 'hatbox'],
      undersides: ['draught', 'ribcage'], waitinglist: ['draught', 'suitcase'], orchard: ['rake', 'crate'],
      drain: ['bucket', 'seachest'], bottom: ['spikes', 'chest'], luggage: ['draught', 'suitcase']
    },
    gold: G, rich: 'Gold and marrow',      // the boxes behind a vault door hold a little of both
    say: {
      asleep: ['Occupied', 'An elite was inside.'], locked: ['Locked', 'An enemy on this floor has the key.'], fits: ['Unlocked', ''], unasked: ['It was open', ''],
      two: 'Choose a box', key: 'Has the key', light: ['The light one', '']
    },
    cards: {
      heavy: { name: 'The heavy one', icon: 'coins', color: '#d9b25f', line: '', desc: 'Gold worth {heavy} kills.' },
      light: { name: 'The light one', icon: 'marrow', color: '#f3d9b8', line: '', desc: 'Marrow worth {marrow} kills, gold worth {gold}.' }
    },
    sights: [
      'chair', 'chair_rocking', 'chair_rope', 'chair_throne',
      'boots', 'boots_left', 'boots_in', 'boots_yours',
      'table', 'table_chess', 'table_jigsaw', 'table_tea',
      'painting', 'painting_rain', 'painting_family', 'painting_hole',
      'birdcage', 'birdcage_quiet', 'birdcage_bath',
      'bath', 'bath_candles', 'bath_duck',
      'scarecrow', 'scarecrow_spade', 'scarecrow_coat',
      'heap', 'heap_hands', 'heap_spades',
      'door', 'door_staff', 'door_painted',
      'bed', 'bed_chalk', 'bed_cot',
      'stand', 'stand_umbrellas',
      'grave', 'grave_dug', 'grave_ladder', 'grave_mouse'
    ]
  };
  T.nowhere = ['spikes', 'chest'];      // for an area that has no row yet
})(typeof window !== 'undefined' ? window : globalThis);
