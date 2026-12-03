/* Fabrica de salas */
(function (window) {
  'use strict';

  var DEFINITIONS = window.MuseoLevelData.defs;
  var MYTHS = window.MuseoLevelData.myths;
  var LevelBase = window.MuseoLevelKit.Base;
  var CLASSES = window.MuseoLevelKit.rooms;

  /* ==========================================================
     Fábrica
     ========================================================== */


  window.MuseoLevels = {
    defs: DEFINITIONS,
    myths: MYTHS,
    create: function (index, game) {
      var Cls = CLASSES[index] || CLASSES[0];
      return new Cls(DEFINITIONS[index], game);
    },
    Base: LevelBase
  };
})(window);
