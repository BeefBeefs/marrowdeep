/* Somebody from another place in a crowd that is not his: the word over his head, and the places that send somebody (js/scenes.js decides who and where).
   The Parish and the Museum keep their own, and nobody comes back up from the bottom. */
(function (root) {
  'use strict';
  const D = root.MD.DATA;
  D.strayWord = 'Not from here';
  D.strays = {}; for (const id of ('pottersfield rootcellar cisterns kilns rimevault reliquary hollow blackcourt pesthouse apiary saltmine clockwork theatre library ' +
    'petscorner cellars fleet bakery observatory glasshouse nursery hotel undersides waitinglist orchard drain luggage').split(' ')) D.strays[id] = '';
})(typeof window !== 'undefined' ? window : globalThis);
