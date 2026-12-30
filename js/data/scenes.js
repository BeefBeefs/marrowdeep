/* What a crowd is caught at. Words and seating only: the rules of each are in js/scenes.js under the same id, the pictures in js/gfx/scenes-art.js.
   n: how many it takes. word: over their heads, every time. lines: one of them the first time in a descent, none of the last five (js/heard.js). Under 70 characters, new ones at the end.
   things: [sprite, towards him, to the side] in tiles from the middle of the crowd. seats: [towards him, to the side], by place in the crowd; none: they stand as they stood.
   pose: how they are found. first / last: how the first or the last of them is found instead. wears: what he has on or in his hand ('' nothing).
   Poses: 'lying', 'sitting', 'back', 'row', and 'box' for somebody who is not to be seen yet, because he is in the coffin, under the heap or late. */
(function (root) {
  'use strict';
  const D = root.MD.DATA;
  D.scenes = {
    asleep: { n: 1, word: 'Asleep', pose: 'lying',
      lines: ['They sleep in shifts. This is the shift.', 'He is dreaming that he has knees.', 'Somebody is snoring. Nobody here has a nose.',
        'Somebody talks in his sleep. He is giving away your position.', 'You could walk past. Nobody has ever walked past.', 'Tucked in, and neatly. Somebody’s mother must be about.', 'It is four in the afternoon. It is always four in the afternoon.', 'Put the spade down gently. No, on them.'] },
    dinner: { n: 2, word: 'At table', pose: 'sitting', things: [['scene_table', 0, 0]], seats: [[-0.62, 0], [0, 0.78], [0, -0.78], [-0.55, 0.72], [-0.55, -0.72]],
      lines: ['You were not expected. There is no fork for you.', 'It smells of onions, and of Gerald.', 'They have said grace. It was brief, and about you.',
        'Everybody has a knife. Nobody has any food yet.', 'Elbows off the table. They are not attached to anybody.', 'They have been waiting for the meat. It has brought a spade.', 'It is somebody’s turn to cook. They all look at you.', 'The soup was sent back. It went by itself.'] },
    quarrel: { n: 2, word: 'Having words', seats: [[0.1, 0.36], [0.1, -0.36], [-0.65, 0], [-0.55, 0.75], [-0.55, -0.75]],
      lines: ['He started it. In 1604.', 'It is about a ladder. It has always been about the ladder.', 'They agree on one thing, and it has just walked in.',
        'One of them is right. He has been right for centuries.', 'They are not speaking. They say so every few minutes.', 'They cannot agree on who gets you. It is not flattering.', 'Each of them wants an apology, and the other one’s arm.', 'He called his grave shallow. One does not say that.'] },
    late: { n: 2, word: 'One short', last: { pose: 'box', wears: 'scene_hat' },
      lines: ['Sorry. The stairs. You know how it is.', 'He overslept by a century.', 'His shift began when you were born.',
        'One is missing. He is on his way, in some order.', 'They have kept him a place. It is behind you.', 'He had to go back for his head.', 'There is a note from his mother. It is carved.', 'They meant to start without him. They have not the heart.'] },
    notdead: { n: 1, word: 'Nobody here', last: { pose: 'box', seat: [0.35, 0], thing: 'scene_heap' },
      lines: ['One of these is breathing. None of them should be.', 'He is lying very still. He is also humming.', 'A heap of bones. It moves its foot out of your way.',
        'That heap has sneezed. The dust down here is dreadful.', 'Count the feet. Then count them again.', 'He has shut his eyes, so that you cannot see him.', 'One of them is overdoing it. The dead do not peep.', 'It is a good heap. A little too tidy round the edges.'] },
    before: { n: 3, word: 'Already begun', things: [['scene_felled', 0.45, 0.1]], seats: [[-0.35, 0.4], [-0.35, -0.4], [-0.1, 0.9], [-0.1, -0.9]],
      lines: ['Somebody has been here. They did good work.', 'That one is not yours. You would have used the edge.', 'A spade did this. Not that one. A better one.',
        'Whoever did this has taken the best one.', 'You have been here before. They remember it better.', 'They had just finished being killed. They are not in the mood.', 'A name is scratched by the door. It is in your handwriting.', 'A boot print. It is your size, and going the other way.'] },
    wake: { n: 3, word: 'A wake', wears: 'scene_hat', things: [['scene_coffin', 0.1, 0]], seats: [[-0.5, 0.42], [-0.5, -0.42], [0, 0.95], [0, -0.95]], last: { pose: 'box', wears: '', seat: [0, 0] },
      lines: ['They were just saying how nice it was that he stayed.', 'He is the only one enjoying it.', 'He wants to hear the speeches first.',
        'Nobody has brought flowers. Somebody has brought a crowbar.', 'The lid is not nailed down. He asked them not to.', 'The one in tears was owed money.', 'He looks so natural. He is holding his breath.', 'They speak well of him. He wrote it out for them.'] },
    cards: { n: 3, word: 'Cards', pose: 'sitting', wears: 'scene_fan', things: [['scene_crate', 0, 0]], seats: [[-0.62, 0], [0, 0.78], [0, -0.78], [-0.55, 0.72], [-0.55, -0.72]], first: { wears: 'scene_hat_on' },
      lines: ['The one with the hat is winning. It is not his hat.', 'They are playing for fingers. He is up three.', 'Five aces. Nobody has said anything yet.',
        'You are in the pot. Nobody asked you.', 'He has an ace up his sleeve. The sleeve is somebody else’s.', 'It is a friendly game. They buried the last winner twice.', 'Somebody has folded. He folds in four places.', 'They play for who may go upstairs. Nobody has ever won.'] },
    queue: { n: 3, word: 'Queueing', pose: 'row', things: [['scene_rope', 0.62, 0]], seats: [[0.2, -0.34], [-0.05, 0.02], [-0.3, 0.38], [-0.55, 0.74], [-0.8, 1.1]],
      lines: ['One at a time, please. We are not animals. He is.', 'It is the first queue down here that moves.', 'The one at the back has been told it is for soup.',
        'Somebody has pushed in. He is two people now.', 'You may not go to the front. The front will come to you.', 'A rope, and people behind it. It is almost civilised.', 'They have forgotten what it is for. Nobody is leaving.', 'He was only keeping the place for a friend. The friend is you.'] },
    door: { n: 1, word: 'Wrong door', pose: 'back',
      lines: ['They were told somebody would come. Nobody said from where.', 'An ambush. It would have worked on somebody from the left.', 'They have been watching that wall since Tuesday.',
        'Somebody said knock twice. They are waiting for the second.', 'They are very quiet. You could hear a spade drop.', 'Nobody likes to say that this is a cupboard.', 'Somebody ought to cough. It would only be fair.', 'It seems a shame. It is also very convenient.'] },
    photo: { n: 2, word: 'Hold still', pose: 'row', things: [['scene_camera', 0.3, 0.42]], seats: [[-0.55, 0], [-0.55, -0.5], [-0.55, 0.5], [-0.6, -1]], last: { pose: 'back', seat: [0.72, 0.5] },
      lines: ['Nobody blink. Those who can.', 'You are in it now. You will be sent a copy.', 'It is for the family. The family is also in it.',
        'Say cheese. One of them is.', 'It takes eleven minutes, and they had got to ten.', 'The tall ones at the back, please. The rest of him as well.', 'He has left the cap on. He thinks it is night.', 'Everybody look at the bird. It is not a bird.'] },
    choir: { n: 3, word: 'Practice', pose: 'row', wears: 'scene_sheet', things: [['scene_notes', 0.2, 0.1]], seats: [[-0.2, 0], [-0.2, -0.55], [-0.2, 0.55], [-0.3, -1.1], [-0.3, 1.1]],
      lines: ['They come in together. That is new.', 'The tenor died. It improved him.', 'From the top. The top of you.',
        'Somebody is flat. A cart did it.', 'It is in four parts. So was the last visitor.', 'Please do not clap between the blows.', 'They know only the one hymn. You have dug to it.', 'They have a piece for you. It is short, and in black.'] },
    birthday: { n: 3, word: 'Many returns', wears: 'scene_paperhat', things: [['scene_cake', 0.1, 0]], seats: [[-0.5, 0], [-0.1, 0.7], [-0.1, -0.7], [-0.6, 0.75], [-0.6, -0.75]],
      lines: ['He is four hundred. He does not look a day over buried.', 'They have got him a spade. Awkward.', 'You have come without a present, unless it is you.',
        'He made a wish. You are early.', 'They are about to sing. There is still time to prevent it.', 'You may have a slice. So may they.', 'There is a card. It says “Get well soon”.', 'They ran out of candles at ninety, and of friends at forty.'] },
    lesson: { n: 3, word: 'A lesson', pose: 'back', things: [['scene_slate', -0.75, -0.2]], seats: [[-0.55, 0.55], [0.3, -0.4], [0.3, 0.25], [0.05, -0.95], [0.05, 0.9]], first: { pose: '' },
      lines: ['Today: the soft parts. A volunteer has come.', 'The one at the back is copying. He is copying the wrong man.', 'Homework is due. So are you.',
        'Nobody has done the reading. They came for the practical.', 'Page nine, the neck. Please do not touch the example.', 'The teacher died years ago. Nobody likes to mention it.', 'Eyes to the front. One of them has put his there already.', 'There will be questions. You look like an answer.'] }
  };
})(typeof window !== 'undefined' ? window : globalThis);
