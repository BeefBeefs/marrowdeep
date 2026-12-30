/* What every boss says and does, for all of them but the keepers of the landings (those are in js/data/endgame.js). Words only: js/bosses.js knows how a move works and js/sim.js deals it out.
   hello: said when the fight begins. half: said at half life, when one thing about him changes for everybody to see.
   heavy: { shape, name }     the move he announces: 'slam' one heavy blow | 'sweep' one that also catches the dead at his side | 'volley' three quick ones | 'breath' two seconds of his element |
                              'grab' a blow, and he holds on (not for those with a shield, it would outlast them) | 'call' somebody comes and helps (only for those with the trait 'summoner', whose silent calling it replaces)
   turn: the picture of that change: 'flame' burns brighter | 'pale' the colour goes | 'crack' glowing cracks | 'smoke' | 'swarm' | 'blood'
   Lines stay under 60 characters. Loads after the enemies, before js/bosses.js. */
(function (root) {
  'use strict';
  const MD = root.MD, B = (MD.DATA = MD.DATA || {}).bosses = {};
  const boss = (id, shape, name, turn, hello, half) => { B[id] = { id, hello, half, heavy: { shape, name }, turn }; };

  /* floor 10: the first ones anybody meets. One thing each, easy to read */
  boss('sexton', 'slam', 'The flat of the shovel', 'pale', 'That is his shovel you are carrying.', 'He hangs up his coat. This is overtime now.');
  boss('hearse', 'slam', 'Backs up', 'flame', 'There is room for one more. It has checked.', 'Both lamps come on. It can see you now.');
  boss('pesthouse_matron', 'grab', 'Tucks you in', 'pale', 'You are late. Your bed was made up on Tuesday.', 'She takes her gloves off. That is a bad sign.');
  boss('petscorner_duchess', 'volley', 'Both paws, and one more', 'pale', 'Nine stones. The first eight are hers.', 'That was the eighth. She has one left, and knows it.');
  /* floor 20 */
  boss('oldmother', 'call', 'Calls them to dinner', 'crack', 'She says you look thin.', 'The bark splits. There is somebody in there.');
  boss('cellarman', 'slam', 'Drops a barrel', 'blood', 'He offers you a glass, and then the cellar.', 'He is leaking. It was a good year.');
  boss('apiary_queen', 'volley', 'Three stings', 'swarm', 'Eleven thousand children, and here is their uncle.', 'She opens the last cells. They were nearly ready.');
  boss('cellars_abbot', 'sweep', 'Swings the cask', 'crack', 'He asks whether you brought a cup.', 'The staves give way. He had got used to the quiet.');
  /* floor 30 */
  boss('leviathan', 'breath', 'The cold tap', 'pale', 'It remembers being small enough to flush.', 'It has stopped playing. The water goes white.');
  boss('admiral', 'volley', 'A broadside', 'smoke', 'All hands on deck. The deck is further down.', 'He orders the tenth ship sunk. You are it.');
  boss('saltmine_foreman', 'slam', 'A full swing', 'crack', 'You are four hundred years late for your shift.', 'He takes his helmet off. The rules no longer apply.');
  boss('fleet_harbourmaster', 'breath', 'The harbour light', 'flame', 'He has kept your berth warm. It is on fire.', 'He turns the light all the way up.');
  /* floor 40 */
  boss('kilnmaster', 'call', 'Fetches the next batch', 'flame', 'He holds you up to the light. Some chips. Good bone.', 'He opens the damper. This batch wants finishing.');
  boss('pilotlight', 'breath', 'Full gas', 'flame', 'It was told the job was temporary.', 'Somebody has turned it up.');
  boss('clockwork_grandfather', 'volley', 'Strikes three', 'crack', 'You are early. He will put that right.', 'The glass breaks. Some of the time gets out.');
  boss('bakery_cake', 'sweep', 'Cuts the cake', 'swarm', 'Nobody came to the wedding. You will do.', 'The top tier slides off. Something was holding it up.');
  /* floor 50 */
  boss('palequeen', 'sweep', 'Once round the floor', 'crack', 'The party goes on. You are not dressed for it.', 'The music stops. Nobody else has noticed.');
  boss('huntsman', 'call', 'Whistles for the pack', 'blood', 'He gives you a start. It is not much of one.', 'He takes off the head. It was only for show.');
  boss('theatre_impresario', 'grab', 'The hook', 'flame', 'You are on in two minutes. You have the lead.', 'The curtain is on fire. He says it is the finale.');
  boss('observatory_answer', 'breath', 'A full explanation', 'pale', 'You did ask.', 'It takes off the Astronomer Royal. He was a glove.');
  /* floor 60 */
  boss('hierophant', 'breath', 'A short sermon', 'crack', 'You are on the waiting list. He has it with him.', 'His halo slips. He leaves it where it is.');
  boss('saintseveral', 'sweep', 'A blessing all round', 'crack', 'Eleven saints, and one opinion of you.', 'One of the saints falls off. The others close ranks.');
  boss('library_librarian', 'sweep', 'All four arms', 'smoke', 'She raises a finger. She has twenty.', 'She shuts the book. You have lost your place.');
  boss('glasshouse_marrow', 'slam', 'All forty stone', 'crack', 'The judges have been. It ate them.', 'The skin splits. That will cost it points.');
  /* floor 70 */
  boss('toothmother', 'grab', 'Open wide', 'blood', 'She has already counted yours.', 'She smiles properly. There are more rows.');
  boss('secondheart', 'slam', 'A hard beat', 'blood', 'It has been asking after you, loudly.', 'It skips a beat, and then makes up for it.');
  boss('nursery_nanny', 'grab', 'Straight to bed', 'smoke', 'She is going to count to three. One.', 'She has put her knitting down. Two and a half.');
  /* floor 80 */
  boss('kingbelow', 'sweep', 'A royal decree', 'smoke', 'He does not get up. Nobody has been worth it yet.', 'He gets up.');
  boss('heir', 'volley', 'A tantrum', 'flame', 'It has waited nine hundred years. It is done waiting.', 'A new tooth comes through. It wants to show you.');
  boss('hotel_manager', 'call', 'Rings for the porters', 'pale', 'He has found your booking. There is no last night on it.', 'He takes the smile off. It belonged to the hotel.');
  /* past floor 100 */
  boss('undersides_bearer', 'slam', 'Lets go of a few', 'crack', 'It asks whether you could hold these for a minute.', 'It puts some of them down. Its hands are free now.');
  boss('waitinglist_registrar', 'slam', 'Stamps you', 'flame', 'Your number is up. He has been holding it all day.', 'He sets fire to the paperwork. Now it is personal.');
  boss('orchard_familytree', 'sweep', 'The lower branches', 'crack', 'They have kept you a branch. It is a low one.', 'The trunk opens. Great-grandfather was only resting.');
  boss('drain_blockage', 'breath', 'Brings it all up', 'swarm', 'It has your ring. It has grown attached.', 'It coughs. That was the piano.');
  /* and above ground */
  boss('parish_undertaker', 'slam', 'Puts the lid on', 'pale', 'He has your measurements. You have put on a little.', 'He takes his hat off. It was for the bereaved.');
  boss('museum_curator', 'call', 'Rings for the attendants', 'crack', 'Please stand behind the rope. You are the exhibit.', 'The jar cracks. He had been saving that air.');
  boss('luggage_clerk', 'grab', 'Holds you for collection', 'pale', 'Some form of identification, please. Not that one.', 'He takes his glasses off. He never liked the photograph.');

  /* What a boss says to somebody he has met before, instead of his own hello (js/bosses.js: greet). {He} {he} {his} {him} become she or it where that is what they are.
     A group applies when its name says so: last = it was he who killed him last time, often = three times or more and at least twice as often as he lost, even = three times or more and neither is that far ahead,
     then how often the hero has won. now = how things stand at this moment. A group may come in several pieces.
     Whatever was said last is kept in the save by its place in the list, so new lines go to the end, in a new piece. Under 60 characters */
  MD.DATA.greetings = {
    she: ['pesthouse_matron', 'petscorner_duchess', 'oldmother', 'apiary_queen', 'palequeen', 'library_librarian', 'toothmother', 'nursery_nanny'],
    it: ['hearse', 'leviathan', 'pilotlight', 'bakery_cake', 'observatory_answer', 'saintseveral', 'glasshouse_marrow', 'secondheart', 'heir', 'undersides_bearer', 'orchard_familytree', 'drain_blockage'],
    lines: [
      ['last', 'Back already. {He} had not finished chewing.', 'You left a boot here. {He} is wearing it.', 'You again. The stain is still wet.'],
      ['often', '{He} has kept your place. It is the dent.', '{He} knows which knee.'],
      ['twenty', 'Shall we just say you won?', '{He} has brought a book. Wake {him} when it is over.', 'You two should really get a table.'],
      ['five', '{He} has written {his} will. You are in it, for the blame.', '{He} sighs, and puts {his} good teeth somewhere safe.'],
      ['once', '{He} has asked for you by name. It was not a nice name.', 'Last time was a misunderstanding. {He} understands now.'],
      ['hurt', 'You look dreadful. Do sit. Do not get up.', 'Somebody has started on you already. {He} does not mind.'],
      ['whole', 'Not a scratch on you. That will be first.', 'You have come in your good skin. How thoughtful.'],
      ['early', 'You are early. {He} is not dressed.', 'You came straight down. {He} is still at breakfast.'],
      ['twenty', '{He} asks whether it could be somebody else’s turn.', 'Must it be today? {He} had plans.', '{He} has begun to lie down before you arrive.', '{He} has not unpacked since the last time.', '{He} has sent a note to say that {he} is ill.', '{He} asks to be left where the floor is soft.'],
      ['five', '{He} has moved the furniture. It will not help.', '{He} is wearing two of everything this time.', '{He} has been practising. You can see where it hurt.', '{He} would like it known that it was never personal.', '{He} has hung up a sign. It says “Closed”.'],
      ['once', '{He} remembers it quite differently.', '{He} has had it looked at. It is as good as new.', 'You owe {him} an apology, and about a pint.', '{He} has changed one thing since. {He} will not say what.'],
      ['last', 'You got up. {He} takes that as an insult.', '{He} had just finished telling everybody about it.', 'There is still some of you on {his} sleeve.'],
      ['often', '{He} calls you a regular.', 'The same again? {He} has it ready.', '{He} waves you through. {He} has seen your technique.'],
      ['even', 'You are about even. {He} says it is the best of fifty.', '{He} keeps the score on the wall. You wear yours.', 'One for you, one for {him}. This has gone on for years.', 'It is nobody’s turn in particular. {He} will start.'],
      ['hurt', 'You are dripping on {his} floor.', 'Is that all of you? {He} was told there was more.'],
      ['whole', 'You look well. {He} will see what can be done.', 'Nobody has touched you yet. {He} is honoured.'],
      ['early', 'Already. {He} was told after lunch.', 'You ran. {He} will let you get your breath, and then not.']
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
