/* Marrowdeep, wardens in office. The warden of floors 5, 15, 25 and so on is still one of the locals, but he has been given something to do and something to do it with.
   Words only: js/bosses.js gives the offices out and knows how a move works (it is the same one as for a boss), js/gfx/warden-art.js draws the things as 'warden_<id>'.
     title    what he is, without 'The'      wears   the thing in his hand
     hello    said when the fight begins, only with MD.cfg.quips (js/ui/hud.js). Under 60 characters
     heavy    { shape, name } as in js/data/bosses.js, but never 'call': nobody down here has staff
   hints: what can be noticed on the floor above a boss (js/ui/hud.js puts one under the sign). Loads after js/data/bosses.js, before js/bosses.js. */
(function (root) {
  'use strict';
  const MD = root.MD, W = (MD.DATA = MD.DATA || {}).wardens = { offices: {}, hints: [] };
  const office = (id, title, shape, name, hello) => { W.offices[id] = { id, title, wears: 'warden_' + id, hello, heavy: { shape, name } }; };

  office('keys', 'Keeper of the keys', 'volley', 'Three keys', 'One of these is for you.');
  office('toll', 'Toll collector', 'slam', 'Purse swing', 'Two coins. Your eyes will do.');
  office('lamps', 'Lamp trimmer', 'breath', 'Lamp flare', 'He puts out lamps. Yours is next.');
  office('register', 'Registrar of arrivals', 'slam', 'Heavy book', 'Name, please. He has already written it.');
  office('rats', 'Under-ratcatcher', 'volley', 'Loose rats', 'Forty tails a week. You will count as one.');
  office('bells', 'Bell ringer', 'sweep', 'Bell swing', 'You have come between him and supper.');
  office('measures', 'Keeper of measures', 'slam', 'Measuring rod', 'He has measured you from there. Six foot.');
  office('ladder', 'Ladder inspector', 'sweep', 'Ladder swing', 'That is not how you hold a ladder. This is.');
  office('lost', 'Head of lost property', 'grab', 'Tags you', 'You were handed in on Thursday.');
  office('wreaths', 'Wreath orderly', 'breath', 'Rotten flowers', 'Lilies. He guessed.');
  office('silence', 'Beadle for silence', 'slam', 'Club blow', 'He would like it quieter.');
  office('doors', 'Porter', 'grab', 'Door grip', 'Mind the step. There is no step.');
  office('soup', 'Second cook', 'breath', 'Hot soup', 'It wants salt, and you are sweating.');
  office('spades', 'Holder of the other spade', 'volley', 'Three spade cuts', 'He would like a word about your edges.');

  W.hints.push('The next floor has a boss.');
})(typeof window !== 'undefined' ? window : globalThis);
