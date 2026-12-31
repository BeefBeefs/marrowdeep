/* What a crowd is caught at. Words and seating only: the rules of each are in js/scenes.js under the same id, the pictures in js/gfx/scenes-art.js.
   n: how many it takes. word: over their heads, every time. lines: none by now. With some, one is said the first time in a descent, none of the last five (js/heard.js), under 70 characters.
   things: [sprite, towards him, to the side] in tiles from the middle of the crowd. seats: [towards him, to the side], by place in the crowd; none: they stand as they stood.
   pose: how they are found. first / last: how the first or the last of them is found instead. wears: what he has on or in his hand ('' nothing).
   Poses: 'lying', 'sitting', 'back', 'row', and 'box' for somebody who is not to be seen yet, because he is in the coffin, under the heap or late. */
(function (root) {
  'use strict';
  const D = root.MD.DATA;
  D.scenes = {
    asleep: { n: 1, word: 'Asleep', pose: 'lying',
      lines: [] },
    dinner: { n: 2, word: 'Eating', pose: 'sitting', things: [['scene_table', 0, 0]], seats: [[-0.62, 0], [0, 0.78], [0, -0.78], [-0.55, 0.72], [-0.55, -0.72]],
      lines: [] },
    quarrel: { n: 2, word: 'Arguing', seats: [[0.1, 0.36], [0.1, -0.36], [-0.65, 0], [-0.55, 0.75], [-0.55, -0.75]],
      lines: [] },
    late: { n: 2, word: 'One is late', last: { pose: 'box', wears: 'scene_hat' },
      lines: [] },
    notdead: { n: 1, word: 'Playing dead', last: { pose: 'box', seat: [0.35, 0], thing: 'scene_heap' },
      lines: [] },
    before: { n: 3, word: 'Already wounded', things: [['scene_felled', 0.45, 0.1]], seats: [[-0.35, 0.4], [-0.35, -0.4], [-0.1, 0.9], [-0.1, -0.9]],
      lines: [] },
    wake: { n: 3, word: 'A wake', wears: 'scene_hat', things: [['scene_coffin', 0.1, 0]], seats: [[-0.5, 0.42], [-0.5, -0.42], [0, 0.95], [0, -0.95]], last: { pose: 'box', wears: '', seat: [0, 0] },
      lines: [] },
    cards: { n: 3, word: 'Cards', pose: 'sitting', wears: 'scene_fan', things: [['scene_crate', 0, 0]], seats: [[-0.62, 0], [0, 0.78], [0, -0.78], [-0.55, 0.72], [-0.55, -0.72]], first: { wears: 'scene_hat_on' },
      lines: [] },
    queue: { n: 3, word: 'In a queue', pose: 'row', things: [['scene_rope', 0.62, 0]], seats: [[0.2, -0.34], [-0.05, 0.02], [-0.3, 0.38], [-0.55, 0.74], [-0.8, 1.1]],
      lines: [] },
    door: { n: 1, word: 'Facing away', pose: 'back',
      lines: [] },
    photo: { n: 2, word: 'Taking a photo', pose: 'row', things: [['scene_camera', 0.3, 0.42]], seats: [[-0.55, 0], [-0.55, -0.5], [-0.55, 0.5], [-0.6, -1]], last: { pose: 'back', seat: [0.72, 0.5] },
      lines: [] },
    choir: { n: 3, word: 'Singing', pose: 'row', wears: 'scene_sheet', things: [['scene_notes', 0.2, 0.1]], seats: [[-0.2, 0], [-0.2, -0.55], [-0.2, 0.55], [-0.3, -1.1], [-0.3, 1.1]],
      lines: [] },
    birthday: { n: 3, word: 'A birthday', wears: 'scene_paperhat', things: [['scene_cake', 0.1, 0]], seats: [[-0.5, 0], [-0.1, 0.7], [-0.1, -0.7], [-0.6, 0.75], [-0.6, -0.75]],
      lines: [] },
    lesson: { n: 3, word: 'A lesson', pose: 'back', things: [['scene_slate', -0.75, -0.2]], seats: [[-0.55, 0.55], [0.3, -0.4], [0.3, 0.25], [0.05, -0.95], [0.05, 0.9]], first: { pose: '' },
      lines: [] }
  };
})(typeof window !== 'undefined' ? window : globalThis);
