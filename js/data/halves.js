/* Marrowdeep, what else they say at half life. The first line of everybody is `half` in js/data/bosses.js and js/data/wardens.js, and the first time it is that one. These take turns with it (js/heard.js).
   Written for that one character and nobody else: read his name, his tag and his other lines first, and never tell the same joke twice, here or there. At that moment something about him changes for everybody to see
   (turn in js/data/bosses.js), so a line may speak of it, but need not. Under 60 characters. New ones go to the end of their list, because the save keeps the places.
   'office:<id>' is a warden. Some of them are women: He, he, his and him are changed by js/bosses.js, so no `his` without the thing it belongs to. Loads after js/data/wardens.js. */
(function (root) {
  'use strict';
  const MD = root.MD, H = (MD.DATA = MD.DATA || {}).halves = {}, more = (id, ...l) => { H[id] = l; };

  /* floor 10 */
  more('sexton', 'He asks who trained you. Then he remembers: nobody.', 'He wants the key to the shed as well. And the shed.', 'He has gone pale. He blames the new management.');
  more('hearse', 'The back doors are open. It is being polite.', 'Somebody in the back asks whether it is far.', 'It has stopped waiting for the horses.');
  more('pesthouse_matron', 'She has read your chart. She asks whom to write to.', 'She turns your pillow over. The other side is worse.', 'She has locked the ward. She has not kept the key.');
  more('petscorner_duchess', 'She has stopped purring. She was never purring.', 'She washes one paw. You have that long.', 'She lands on her feet. Two of them are on you.');
  /* floor 20 */
  more('oldmother', 'A branch comes down. She has eleven hundred more.', 'There is no chair left at her table. There is a plate.', 'Sap, she says. It is not sap.');
  more('cellarman', 'He wipes his mouth. He is on to the better bottles.', 'He takes a sniff of you and names a year. It is this one.', 'Somebody should have turned him now and then.');
  more('apiary_queen', 'The humming goes up by a third. So does she.', 'She introduces the rest of the children. By name.', 'She has stopped humming along. She is conducting now.');
  more('cellars_abbot', 'A hoop goes. He says grace before the next one.', 'He has found the rope they threw him. He throws it back.', 'You are up to the ankles in him. It goes to your head.');
  /* floor 30 */
  more('leviathan', 'It swims round once. It has forgotten who you are.', 'Somewhere above, a whole street has lost its water.', 'It blows a bubble. There is a boat in it.');
  more('admiral', 'He signals for help. The help went down with him.', 'Women and children first, he says. He means at you.', 'There is smoke on deck. He orders it to form a line.');
  more('saltmine_foreman', 'Something in him gives. He writes it down as your fault.', 'He blows the whistle for lunch. There is only you.', 'He has docked you a day. It would have been your last.');
  more('fleet_harbourmaster', 'He waves you in. There are rocks. He knows there are.', 'Every ship he ever called has come up to watch.', 'His eyebrows have caught. It helps in fog.');
  /* floor 40 */
  more('kilnmaster', 'A crack, he says. He can fill that with somebody else.', 'He is choosing you a glaze. You would look well in blue.', 'His thumb has gone in the kiln. It will come out lovely.');
  more('pilotlight', 'It has just asked about its pension. There is none.', 'Along the hall, the kilns have come on by themselves.', 'It has gone blue. That is the hot one.');
  more('clockwork_grandfather', 'He was running down. You have wound him up.', 'The cuckoo comes out, looks at you, and stays out.', 'He has lost an hour. He takes it out of yours.');
  more('bakery_cake', 'The little groom on the top has jumped.', 'That was marzipan. What is under it is not.', 'It has found the knife. It was in there all along.');
  /* floor 50 */
  more('palequeen', 'She asks for one more dance. The floor is cracking.', 'She drops a glove. It breaks. She has more hands.', 'A guest has thawed. She sees to him in passing.');
  more('huntsman', 'He thinks of the wall at home. There is a gap on it.', 'He is bleeding. The pack has turned to look at him.', 'He has stopped blowing the horn. He is using it.');
  more('theatre_impresario', 'He tells your understudy to get dressed.', 'He has sold your seat again. They are here for it.', 'He wants the death scene once more, with feeling.');
  more('observatory_answer', 'It would like to put a question of its own.', 'It goes on explaining. You are the second example.', 'It has gone quite white. So has the map of the sky.');
  /* floor 60 */
  more('hierophant', 'He admits to a mistake. It is you.', 'He forgives you for the next part in advance.', 'He offers you a place near the door. It is going fast.');
  more('saintseveral', 'There is some argument about whose arm that is.', 'It breaks a vow of silence. It had been saving up.', 'Ten saints forgive you. One is still thinking.');
  more('library_librarian', 'She turns to the last page. You die on it.', 'Something is smoking in the reading room. It is her.', 'She has taken off her glasses. All of them.');
  more('glasshouse_marrow', 'It is losing seeds. Next year there will be nine.', 'It rolls over. It had been on its good side.', 'Somebody has pinned a rosette on it. With a nail.');
  /* floor 70 */
  more('toothmother', 'She offers you a penny for the lot.', 'That one was loose, she says. None of them was.', 'She has bitten her tongue. It bit back.');
  more('secondheart', 'Yours has begun to keep time with it.', 'There is a murmur. It is about you.', 'It is broken now. Everybody says that it will mend.');
  more('nursery_nanny', 'She is not angry, she says. She is disappointed.', 'She has rolled up her sleeves. There is a lot of sleeve.', 'This hurts her more than you, she says. It does not.');
  /* floor 80 */
  more('kingbelow', 'He takes his crown off. It was holding him down.', 'He calls for his subjects. You buried them too well.', 'He knights you. He is not using the flat of it.');
  more('heir', 'It has tried on the crown. It fits over both of you.', 'It wants to go first. It has never once gone first.', 'It has thrown the rattle away. It was a relative.');
  more('hotel_manager', 'It is eleven. At last he says eleven what.', 'He adds something to your bill. It has teeth.', 'He has gone to fetch the manager. That was him.');
  /* past floor 100 */
  more('undersides_bearer', 'Something in its back has gone. So have the top forty.', 'The minute is up, it says. It has been very patient.', 'It has found out which of them you sent.');
  more('waitinglist_registrar', 'He moves you to the top of the list, by the collar.', 'He has found out who keeps sending you back. It is you.', 'He wants it in your own hand. He has brought a saw.');
  more('orchard_familytree', 'A cousin falls out of it. Nobody had noticed him.', 'It strikes you out of the family. Then it strikes you.', 'They have voted. Your grandmother abstained.');
  more('drain_blockage', 'It gives you back the ring. There is a finger in it.', 'It has come loose. Nobody thinks of what comes next.', 'A comb floats by. It never stood a chance.');
  /* and above ground */
  more('parish_undertaker', 'He is sorry for your loss. It has not happened yet.', 'He has left room for flowers. Not much room.', 'He shakes your hand. He does not give it back.');
  more('museum_curator', 'He corrects the label. It has a second date on it now.', 'There will be no touching, he says, and touches you.', 'He has moved you to the main hall. In two trips.');
  more('luggage_clerk', 'He has found the right form. It is the one for remains.', 'Anything to declare, he asks. You are dripping it.', 'He asks for two witnesses. He will take two halves.');

  /* wardens, floor 5 and every ten after that */
  more('office:keys', 'Wrong key. He tries it again, harder.', 'He locks up behind you, and swallows.', 'He has dropped them all. He blames you for each.');
  more('office:toll', 'He does not give change. He takes it.', 'He has thought of a second toll, for standing there.', 'He has your receipt ready. It says: one, used.');
  more('office:lamps', 'He is down to the wick, and takes it personally.', 'It is getting brighter. That is not good news down here.', 'He has singed the ceiling. He says it came like that.');
  more('office:register', 'He looks under departures, and there you are.', 'He has got your name wrong. He makes you fit it.', 'He has run out of paper. He goes on, on you.');
  more('office:rats', 'He whistles. The walls whistle back.', 'He has been bitten as well. He takes it as a compliment.', 'He asks you to run a little. They like it better.');
  more('office:bells', 'He tolls once for every year you had. It is not long.', 'He does not hear you. He last heard anybody in 1590.', 'The rope has snapped. He swings on without it.');
  more('office:measures', 'He rounds you down.', 'He has got out the small ruler. It has an edge.', 'You do not add up, he says. He starts taking away.');
  more('office:ladder', 'He goes up a rung. It is so that he can come down.', 'You have walked under it. He saw. It saw.', 'A rung has gone. He says you may have the gap.');
  more('office:lost', 'He has sewn your name into your collar.', 'He has put you down as one umbrella, broken.', 'After three months he may keep you. He says it is three.');
  more('office:wreaths', 'He is pulling off the petals. You are not loved.', 'He asks whether your mother would want the big one.', 'The lilies have turned. So has he.');
  more('office:silence', 'He has a list of noises. Your heart is at the top.', 'He takes his shoes off, so as not to hear himself.', 'Somebody is bleeding too loudly. He means you.');
  more('office:doors', 'He holds one open for you. It is in the floor.', 'He is still being polite. It has started to hurt.', 'He has wiped his feet on you. That means he is staying.');
  more('office:soup', 'He tastes it, looks at you, and reaches for the lid.', 'He has found a hair in it. It is one of yours.', 'It boils over. He asks whether you could stand in it.');
  more('office:spades', 'He has spat in his hands. He is taking you seriously.', 'His is the good spade. You can tell from the inside.', 'He marks out the corners. He does not ask your height.');
})(typeof window !== 'undefined' ? window : globalThis);
