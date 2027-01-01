/* What every boss says and does, for all of them but the keepers of the landings (those are in js/data/endgame.js). Words only: js/bosses.js knows how a move works and js/sim.js deals it out.
   hello: said when the fight begins, only with MD.cfg.quips (js/ui/hud.js)
   heavy: { shape, name }     the move he announces: 'slam' one heavy blow | 'sweep' one that also catches the dead at his side | 'volley' three quick ones | 'breath' two seconds of his element |
                              'grab' a blow, and he holds on (not for those with a shield, it would outlast them) | 'call' somebody comes and helps (only for those with the trait 'summoner', whose silent calling it replaces)
   turn: how he changes at half life: 'flame' burns brighter | 'pale' the colour goes | 'crack' glowing cracks | 'smoke' | 'swarm' | 'blood'
   Lines stay under 60 characters. Loads after the enemies, before js/bosses.js. */
(function (root) {
  'use strict';
  const MD = root.MD, B = (MD.DATA = MD.DATA || {}).bosses = {};
  const boss = (id, shape, name, turn, hello) => { B[id] = { id, hello, heavy: { shape, name }, turn }; };

  /* floor 10: the first ones anybody meets. One thing each, easy to read */
  boss('sexton', 'slam', 'Shovel blow', 'pale', 'That is his shovel you are carrying.');
  boss('hearse', 'slam', 'Rams you', 'flame', 'There is room for one more. It has checked.');
  boss('pesthouse_matron', 'grab', 'Holds you down', 'pale', 'You are late. Your bed was made up on Tuesday.');
  boss('petscorner_duchess', 'volley', 'Three claws', 'pale', 'Nine stones. The first eight are hers.');
  /* floor 20 */
  boss('oldmother', 'call', 'Calls her children', 'crack', 'She says you look thin.');
  boss('cellarman', 'slam', 'Barrel drop', 'blood', 'He offers you a glass, and then the cellar.');
  boss('apiary_queen', 'volley', 'Three stings', 'swarm', 'Eleven thousand children, and here is their uncle.');
  boss('cellars_abbot', 'sweep', 'Cask swing', 'crack', 'He asks whether you brought a cup.');
  /* floor 30 */
  boss('leviathan', 'breath', 'Cold water', 'pale', 'It remembers being small enough to flush.');
  boss('admiral', 'volley', 'Broadside', 'smoke', 'All hands on deck. The deck is further down.');
  boss('saltmine_foreman', 'slam', 'Full swing', 'crack', 'You are four hundred years late for your shift.');
  boss('fleet_harbourmaster', 'breath', 'Harbor light', 'flame', 'He has kept your berth warm. It is on fire.');
  /* floor 40 */
  boss('kilnmaster', 'call', 'Calls helpers', 'flame', 'He holds you up to the light. Some chips. Good bone.');
  boss('pilotlight', 'breath', 'Gas flame', 'flame', 'It was told the job was temporary.');
  boss('clockwork_grandfather', 'volley', 'Strikes three', 'crack', 'You are early. He will put that right.');
  boss('bakery_cake', 'sweep', 'Cake knife', 'swarm', 'Nobody came to the wedding. You will do.');
  /* floor 50 */
  boss('palequeen', 'sweep', 'Wide sweep', 'crack', 'The party goes on. You are not dressed for it.');
  boss('huntsman', 'call', 'Calls the pack', 'blood', 'He gives you a start. It is not much of one.');
  boss('theatre_impresario', 'grab', 'Stage hook', 'flame', 'You are on in two minutes. You have the lead.');
  boss('observatory_answer', 'breath', 'Long answer', 'pale', 'You did ask.');
  /* floor 60 */
  boss('hierophant', 'breath', 'Sermon', 'crack', 'You are on the waiting list. He has it with him.');
  boss('saintseveral', 'sweep', 'Blessing', 'crack', 'Eleven saints, and one opinion of you.');
  boss('library_librarian', 'sweep', 'Four arms', 'smoke', 'She raises a finger. She has twenty.');
  boss('glasshouse_marrow', 'slam', 'Body slam', 'crack', 'The judges have been. It ate them.');
  /* floor 70 */
  boss('toothmother', 'grab', 'Bites and holds', 'blood', 'She has already counted yours.');
  boss('secondheart', 'slam', 'Hard beat', 'blood', 'It has been asking after you, loudly.');
  boss('nursery_nanny', 'grab', 'Grabs you', 'smoke', 'She is going to count to three. One.');
  /* floor 80 */
  boss('kingbelow', 'sweep', 'Royal decree', 'smoke', 'He does not get up. Nobody has been worth it yet.');
  boss('heir', 'volley', 'Tantrum', 'flame', 'It has waited nine hundred years. It is done waiting.');
  boss('hotel_manager', 'call', 'Calls the porters', 'pale', 'He has found your booking. There is no last night on it.');
  /* past floor 100 */
  boss('undersides_bearer', 'slam', 'Drops a load', 'crack', 'It asks whether you could hold these for a minute.');
  boss('waitinglist_registrar', 'slam', 'Stamp', 'flame', 'Your number is up. He has been holding it all day.');
  boss('orchard_familytree', 'sweep', 'Low branches', 'crack', 'They have kept you a branch. It is a low one.');
  boss('drain_blockage', 'breath', 'Drain water', 'swarm', 'It has your ring. It has grown attached.');
  /* and above ground */
  boss('parish_undertaker', 'slam', 'Coffin lid', 'pale', 'He has your measurements. You have put on a little.');
  boss('museum_curator', 'call', 'Calls the attendants', 'crack', 'Please stand behind the rope. You are the exhibit.');
  boss('luggage_clerk', 'grab', 'Holds you fast', 'pale', 'Some form of identification, please. Not that one.');
})(typeof window !== 'undefined' ? window : globalThis);
