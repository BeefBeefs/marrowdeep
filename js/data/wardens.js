/* Marrowdeep, wardens in office. The warden of floors 5, 15, 25 and so on is still one of the locals, but he has been given something to do and something to do it with.
   Words only: js/bosses.js gives the offices out and knows how a move works (it is the same one as for a boss), js/gfx/warden-art.js draws the things as 'warden_<id>'.
     title    what he is, without 'The'      wears   the thing in his hand
     hello, half   said when the fight begins and at half life. Under 60 characters
     heavy    { shape, name } as in js/data/bosses.js, but never 'call': nobody down here has staff
   hints: what can be noticed on the floor above a boss (js/ui/hud.js puts one under the sign). Loads after js/data/bosses.js, before js/bosses.js. */
(function (root) {
  'use strict';
  const MD = root.MD, W = (MD.DATA = MD.DATA || {}).wardens = { offices: {}, hints: [] };
  const office = (id, title, shape, name, hello, half) => { W.offices[id] = { id, title, wears: 'warden_' + id, hello, half, heavy: { shape, name } }; };

  office('keys', 'Keeper of the keys', 'volley', 'Tries all three', 'One of these is for you.', 'He has found the one that fits you.');
  office('toll', 'Toll collector', 'slam', 'Exact change', 'Two coins. Your eyes will do.', 'The price has gone up. It does that.');
  office('lamps', 'Lamp trimmer', 'breath', 'Turns it up', 'He puts out lamps. Yours is next.', 'He has lit himself. It saves the pole.');
  office('register', 'Registrar of arrivals', 'slam', 'The full register', 'Name, please. He has already written it.', 'He crosses you out in pencil. Then in ink.');
  office('rats', 'Under-ratcatcher', 'volley', 'Opens the sack', 'Forty tails a week. You will count as one.', 'The sack is empty. They are out.');
  office('bells', 'Bell ringer', 'sweep', 'Rings for supper', 'You have come between him and supper.', 'That was the second bell. There are three.');
  office('measures', 'Keeper of measures', 'slam', 'Six foot exactly', 'He has measured you from there. Six foot.', 'He takes it again. You have got shorter.');
  office('ladder', 'Ladder inspector', 'sweep', 'Both ends of the ladder', 'That is not how you hold a ladder. This is.', 'It has failed inspection. So have you.');
  office('lost', 'Head of lost property', 'grab', 'Puts a label on you', 'You were handed in on Thursday.', 'Nobody has asked for you. He keeps what is left.');
  office('wreaths', 'Wreath orderly', 'breath', 'Fresh flowers', 'Lilies. He guessed.', 'He has read out the card. It is short.');
  office('silence', 'Beadle for silence', 'slam', 'Shush', 'He would like it quieter.', 'He is shouting for silence now.');
  office('doors', 'Porter', 'grab', 'After you', 'Mind the step. There is no step.', 'He has closed the door behind you. There is no door.');
  office('soup', 'Second cook', 'breath', 'It is still hot', 'It wants salt, and you are sweating.', 'He is scraping the bottom now. You are the bottom.');
  office('spades', 'Holder of the other spade', 'volley', 'Shows you how', 'He would like a word about your edges.', 'Now he is using both hands. It is a joy to watch.');

  W.hints.push('Somebody downstairs is sharpening something. Slowly.', 'The rats are going up.', 'There is a smell of polish. Somebody expects a visitor.', 'The stairs have been swept. For you, or by the last one.',
    'A chair is being moved. A large one.', 'Someone below is clearing his throat. It takes a while.', 'There are flowers on the stairs. No card.', 'It has gone quiet. The quiet has weight.',
    'You can hear your name being practised.', 'The next floor has a doormat.', 'Something down there has stopped to listen.', 'A bell. Once. That is you announced.');
})(typeof window !== 'undefined' ? window : globalThis);
