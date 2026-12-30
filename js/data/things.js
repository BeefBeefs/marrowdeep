/* Marrowdeep, traps, boxes and loose stones: what they are, where they belong and what is said about them. js/things.js does the work, js/gfx/things-art.js the pictures.
   traps   type: kind of damage. killer: what the stone says. word: over his head. voice: js/audio.js. hit: it got him. over: it did not
   lids    how the box is closed. name stands over what was in it, stuff is what it sounds like
   areas   one row for each: trap, lid, and one thing that is only in the boxes there
   sights  40 things in rooms with nothing in them. [picture, line], the pictures are 'sight_' + picture */
(function (root) {
  'use strict';
  const MD = root.MD, G = 'Gold, and ';
  const T = MD.DATA.things = {
    own: 70,                // of 100 traps are the area's own, the rest are spikes, which never go out of fashion
    plain: 20,              // of 100 boxes are plain chests, wherever they are
    from: 8,                // first floor with a box that behaves
    odds: { asleep: 1 / 14, locked: 1 / 12, two: 1 / 10 },
    light: { gold: 2, marrow: 3 },      // the light one of two, in ordinary kills. The heavy one is a chest like any other (8 of gold)
    noRepeat: 12, empty: 1 / 3,         // lines before one may come back; rooms with nothing in them that stay so
    traps: {
      spikes: { type: 'phys', killer: 'a spike trap', word: 'Spikes', voice: '', hit: ['Spikes. The classics never date.', 'Somebody sharpened these this week.', 'Eight holes in the floor. Now there are eight in you.'], over: ['Stepped over the spikes. They looked disappointed.', 'You walk between the spikes. They were set for somebody wider.'] },
      rake: { type: 'phys', killer: 'a rake', word: 'Rake', voice: 'clang', hit: ['A rake. In the face, as tradition demands.', 'Your own rake, by the feel of it.', 'You trod on one end. The other end had been waiting for that.'], over: ['Stepped over a rake. A first in the trade.', 'You lean the rake against the wall. Somebody has to.'] },
      block: { type: 'phys', killer: 'a wooden block', word: 'Block', voice: 'clang', hit: ['A for agony.', 'Barefoot would have been worse. Slightly.', 'One wooden block, corner up. Nobody admits to it.'], over: ['Walked round the toys, like a parent.', 'You see the block in time. You have been hurt before.'] },
      bucket: { type: 'phys', killer: 'a bucket', word: 'Bucket', voice: 'splash', hit: ['A bucket. It was not empty.', 'It was balanced on a door that is not there.', 'The bucket came down. The water took its time.'], over: ['Looked up in time. There was a bucket.', 'The bucket falls. You were already elsewhere.'] },
      steam: { type: 'fire', killer: 'a burst of steam', word: 'Scalded', voice: 'hiss', hit: ['Steam. You are now slightly done.', 'The grate sighed. Then it meant it.', 'Poached, from the knees up.'], over: ['Waited for the grate to finish.', 'You let the grate go first. It had been looking forward to it.'] },
      drip: { type: 'frost', killer: 'an icicle', word: 'Icicle', voice: 'crack', hit: ['An icicle. It had been waiting for a collar.', 'Cold, pointed and exactly on time.', 'It took ninety years to grow. It took no time to arrive.'], over: ['Heard it crack, and stood somewhere else.', 'The icicle misses you by a coat button.'] },
      wire: { type: 'storm', killer: 'a loose wire', word: 'Shock', voice: 'zap', hit: ['A wire. Your teeth can taste it.', 'The lights dimmed. That was you.', 'Your hair has an opinion about this.'], over: ['Stepped over the wire. It hummed at you.', 'You lift your feet over the wire, both of them, separately.'] },
      needle: { type: 'venom', killer: 'a small needle', word: 'Needle', voice: 'pin', hit: ['A small needle. This will not hurt a bit, said nobody.', 'Something went in. Something stayed in.', 'A prick in the ankle. You feel green.'], over: ['Found the needle with your spade instead.', 'The needle goes into your boot heel. The heel feels unwell.'] },
      draught: { type: 'shadow', killer: 'a cold draught', word: 'Draught', voice: 'breath', hit: ['A draught. It had fingers.', 'Something down there borrowed a year.', 'It only wanted to hold your ankle. It is not used to warm ones.'], over: ['Held your breath over the crack. It held its own.', 'A hand comes out of the crack, feels about, and goes home.'] }
    },
    lids: {
      chest: { name: 'A chest', stuff: 'wood' }, coffin: { name: 'A small coffin', stuff: 'wood' }, crate: { name: 'A crate', stuff: 'wood' }, seachest: { name: 'A sea chest', stuff: 'wood' },
      strongbox: { name: 'A strongbox', stuff: 'metal' }, breadbin: { name: 'A bread bin', stuff: 'metal' }, cabinet: { name: 'A medicine cabinet', stuff: 'metal' },
      ice: { name: 'A block of ice', stuff: 'ice' }, ribcage: { name: 'A ribcage, with a clasp', stuff: 'wood' }, hatbox: { name: 'A hatbox', stuff: 'cloth' }, suitcase: { name: 'A suitcase', stuff: 'cloth' }
    },
    areas: {
      pottersfield: ['rake', 'coffin', 'a name plate. Wrong name, right spelling.'], rootcellar: ['spikes', 'crate', 'a turnip that has seen things.'], cisterns: ['bucket', 'seachest', 'a fish, who says nothing.'],
      kilns: ['steam', 'strongbox', 'a brick, signed.'], rimevault: ['drip', 'ice', 'a snowball somebody was fond of.'], reliquary: ['draught', 'coffin', 'the finger of a saint. The ninth so far.'],
      hollow: ['needle', 'ribcage', 'something that purrs. You leave it in.'], blackcourt: ['draught', 'hatbox', 'an invitation. You are three hundred years late.'], pesthouse: ['needle', 'cabinet', 'a jar marked do not. It does not say what.'],
      apiary: ['needle', 'breadbin', 'a very small coat, in stripes.'], saltmine: ['drip', 'crate', 'a canary’s resignation.'], clockwork: ['steam', 'strongbox', 'the missing minute.'],
      theatre: ['wire', 'hatbox', 'a bad review, folded very small.'], library: ['wire', 'suitcase', 'a book you borrowed as a boy.'], parish: ['rake', 'coffin', 'a bottle of milk, and a look from the neighbours.'],
      museum: ['wire', 'suitcase', 'a card: please do not touch. Too late.'], petscorner: ['block', 'suitcase', 'a lead with nobody on it, pulling.'], cellars: ['steam', 'breadbin', 'a cork with teeth marks.'],
      fleet: ['bucket', 'seachest', 'a letter to a wife in every port. One letter.'], bakery: ['steam', 'breadbin', 'a bun older than the box.'], observatory: ['drip', 'suitcase', 'a star, unlabelled. It has gone off.'],
      glasshouse: ['needle', 'cabinet', 'a seed packet: grows up to nine relatives.'], nursery: ['block', 'suitcase', 'a night light. You keep it, without comment.'], hotel: ['steam', 'hatbox', 'forty small soaps.'],
      undersides: ['draught', 'ribcage', 'a shoe, sole up. It still has the foot.'], waitinglist: ['draught', 'suitcase', 'a ticket with your number on it. It has been called.'], orchard: ['rake', 'crate', 'an apple with a bite in it. The bite is recent.'],
      drain: ['bucket', 'seachest', 'a ring, and the argument it came from.'], bottom: ['spikes', 'chest', 'some earth. It is from the top.'], luggage: ['draught', 'suitcase', 'somebody’s holiday.']
    },
    inside: [
      'somebody’s sandwich.', 'the same sandwich. It has moved.', 'a sandwich with a flag in it. It has claimed the box.', 'an apology, addressed to somebody taller.', 'one glove. The other one is still looking.', 'a smaller chest, which is empty and knows it.',
      'a list of people who are not to have the gold.', 'a set of teeth, closed for lunch.', 'a love letter. It is to the gold.', 'a note: back in five minutes. The note is brown.', 'a wedding ring, still on.', 'the key to the box.', 'a map to this box.', 'half a deck of cards. All kings.',
      'a moth, who had been doing well.', 'a spare hat. It does not suit you. It suited him.', 'a candle labelled emergencies. It has been eaten.', 'somebody’s savings for a rainy day. It never rains here.', 'a doll with your haircut.', 'a receipt for more gold.', 'a bell. You decide against it.',
      'an ear. You lower your voice.', 'a photograph of the box.', 'a will. You are not in it, until now.', 'a very old egg. You close that part again.', 'instructions for a different box.', 'the last page of a mystery. It was the gravedigger.', 'a spoon. Always worth having a spoon.',
      'the smell of the previous owner.', 'a warning in a language that ends abruptly.'
    ],
    gold: G, rich: 'Gold, marrow, and ',      // the boxes behind a vault door hold a little of both
    say: {
      asleep: ['Occupied', 'He was sleeping in it. He has rent paid to March.'], locked: ['Locked', 'Somebody here has the key. He is about to be asked.'], fits: ['It fits', 'You did not even have to turn it. It was scared.'], unasked: ['It was open', 'Nobody had to ask for the key. It was only stuck.'],
      two: 'One key, two boxes', key: 'Has the key', light: ['The light one', 'Marrow, mostly. It has stopped knocking.']
    },
    cards: {
      heavy: { name: 'The heavy one', icon: 'coins', color: '#d9b25f', line: 'It clinks. Honest, for a box.', desc: 'Gold, as much as {heavy} kills bring.' },
      light: { name: 'The light one', icon: 'marrow', color: '#f3d9b8', line: 'It does not clink. It knocks.', desc: 'Marrow from {marrow} kills, gold from {gold}.' }
    },
    stones: [
      'A tin of buttons, counted twice.', 'A burglar’s lunch hour. He is still in it.', 'A second loose stone. Behind it, a third.', 'Rent money. The rent was not paid.', 'A child’s hiding place. She hid very well.', 'The mason’s own cut.', 'A monk’s vow of poverty, well invested.', 'A mouse with a pension.',
      'Somebody’s teeth and somebody else’s gold.', 'A note: well done. No name.', 'The good spoons.', 'A brick of marrow, wrapped as a gift.', 'A tunnel, one inch long. He tired easily.', 'Money hidden from a wife. She drew the map.', 'A draught, and a purse.', 'What the wall had been saving up.'
    ],
    sights: [
      ['chair', 'One chair, facing the wall. It is warm.'], ['chair_rocking', 'A rocking chair. It stops when you look.'], ['chair_rope', 'A chair with a rope beside it, and a second chair to talk it over.'], ['chair_throne', 'A throne for somebody very short.'],
      ['boots', 'A pair of boots, waiting to be put out.'], ['boots_left', 'Two left boots. One man, or two jokes.'], ['boots_in', 'Boots, toes to the wall. He went through.'], ['boots_yours', 'Your boots, from the last time. They had to stay.'],
      ['table', 'A table laid for two. One of them ate.'], ['table_chess', 'A game of chess. Mate in one. Neither has noticed.'], ['table_jigsaw', 'A jigsaw of this room. You are the missing piece.'], ['table_tea', 'A birthday tea, set in good time.'],
      ['painting', 'A portrait. The eyes follow you, but only out of politeness.'], ['painting_rain', 'A landscape. It is raining in it more than before.'], ['painting_family', 'A family portrait with room left at the end.'], ['painting_hole', 'A picture of a hole. Very lifelike.'],
      ['birdcage', 'An empty cage, locked from the inside.'], ['birdcage_quiet', 'A cage with a very quiet budgie. Do not poke it.'], ['birdcage_bath', 'A bird bath. No bird, one bone.'],
      ['bath', 'A bath, still running. Nobody has the heart.'], ['bath_candles', 'A bath full of candles.'], ['bath_duck', 'A rubber duck, and no water for a mile.'],
      ['scarecrow', 'A scarecrow. It works. You are both crows today.'], ['scarecrow_spade', 'A scarecrow with a spade. You are being replaced.'], ['scarecrow_coat', 'A coat on a stick. You nodded to it.'],
      ['heap', 'A heap of keys. No doors.'], ['heap_hands', 'A heap of left hands. Somebody is making pairs.'], ['heap_spades', 'A heap of spades. All blunt. You take your hat off.'],
      ['door', 'A door standing on its own. You knock, to be safe.'], ['door_staff', 'A door marked staff. You are staff. It is locked.'], ['door_painted', 'A door painted on a board. Somebody has painted a dent in it.'],
      ['bed', 'A made bed. Hospital corners. No hospital.'], ['bed_chalk', 'A bed with chalk round it.'], ['bed_cot', 'A cot with a bell on it, for the other side.'],
      ['stand', 'A coat stand with one coat. It was cold when he left. If he left.'], ['stand_umbrellas', 'Nine umbrellas. It has never rained here.'],
      ['grave', 'A very small grave. The stone says here lies the budget.'], ['grave_dug', 'A grave, dug square and true. You could weep.'], ['grave_ladder', 'A grave with a ladder in it. That is cheating.'], ['grave_mouse', 'A mouse’s grave. Better kept than yours.']
    ]
  };
  T.nowhere = ['spikes', 'chest', 'somebody’s sandwich.'];      // for an area that has no row yet
})(typeof window !== 'undefined' ? window : globalThis);
