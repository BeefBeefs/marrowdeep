/* Marrowdeep, traps, boxes and loose stones: what they are, where they belong and what is said about them. js/things.js does the work, js/gfx/things-art.js the pictures.
   traps   type: kind of damage. killer: what the stone says. word: over his head. voice: js/audio.js
   lids    how the box is closed. name stands over what was in it, stuff is what it sounds like
   areas   one row for each: trap, lid, and one thing that is only in the boxes there, or nothing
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
      needle: { type: 'venom', killer: 'a small needle', word: 'Needle', voice: 'pin' },
      draught: { type: 'shadow', killer: 'a cold draught', word: 'Draught', voice: 'breath' }
    },
    lids: {
      chest: { name: 'A chest', stuff: 'wood' }, coffin: { name: 'A small coffin', stuff: 'wood' }, crate: { name: 'A crate', stuff: 'wood' }, seachest: { name: 'A sea chest', stuff: 'wood' },
      strongbox: { name: 'A strongbox', stuff: 'metal' }, breadbin: { name: 'A bread bin', stuff: 'metal' }, cabinet: { name: 'A medicine cabinet', stuff: 'metal' },
      ice: { name: 'A block of ice', stuff: 'ice' }, ribcage: { name: 'A ribcage, with a clasp', stuff: 'wood' }, hatbox: { name: 'A hatbox', stuff: 'cloth' }, suitcase: { name: 'A suitcase', stuff: 'cloth' }
    },
    areas: {
      pottersfield: ['rake', 'coffin', ''], rootcellar: ['spikes', 'crate', 'a turnip that has seen things.'], cisterns: ['bucket', 'seachest', 'a fish, who says nothing.'],
      kilns: ['steam', 'strongbox', 'a brick, signed.'], rimevault: ['drip', 'ice', 'a snowball somebody was fond of.'], reliquary: ['draught', 'coffin', 'the finger of a saint. The ninth so far.'],
      hollow: ['needle', 'ribcage', 'something that purrs. You leave it in.'], blackcourt: ['draught', 'hatbox', 'an invitation. You are three hundred years late.'], pesthouse: ['needle', 'cabinet', ''],
      apiary: ['needle', 'breadbin', 'a very small coat, in stripes.'], saltmine: ['drip', 'crate', 'a canary’s resignation.'], clockwork: ['steam', 'strongbox', 'the missing minute.'],
      theatre: ['wire', 'hatbox', 'a bad review, folded very small.'], library: ['wire', 'suitcase', 'a book you borrowed as a boy.'], parish: ['rake', 'coffin', 'a bottle of milk, and a look from the neighbours.'],
      museum: ['wire', 'suitcase', 'a card: please do not touch. Too late.'], petscorner: ['block', 'suitcase', ''], cellars: ['steam', 'breadbin', 'a cork with teeth marks.'],
      fleet: ['bucket', 'seachest', 'a letter to a wife in every port. One letter.'], bakery: ['steam', 'breadbin', 'a bun older than the box.'], observatory: ['drip', 'suitcase', 'a star, unlabelled. It has gone off.'],
      glasshouse: ['needle', 'cabinet', 'a seed packet: grows up to nine relatives.'], nursery: ['block', 'suitcase', 'a night light. You keep it, without comment.'], hotel: ['steam', 'hatbox', 'forty small soaps.'],
      undersides: ['draught', 'ribcage', 'a shoe, sole up. It still has the foot.'], waitinglist: ['draught', 'suitcase', 'a ticket with your number on it. It has been called.'], orchard: ['rake', 'crate', 'an apple with a bite in it. The bite is recent.'],
      drain: ['bucket', 'seachest', 'a ring, and the argument it came from.'], bottom: ['spikes', 'chest', 'some earth. It is from the top.'], luggage: ['draught', 'suitcase', 'somebody’s holiday.']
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
  T.nowhere = ['spikes', 'chest', ''];      // for an area that has no row yet
})(typeof window !== 'undefined' ? window : globalThis);
