/* Arranque del museo */
(function (window, document) {
  'use strict';

  function start() {
    var canvas = document.getElementById('gameCanvas');
    if (!canvas) return;

    var game = new window.MuseoGame(canvas);
    window.MuseoUI.init(game);
    window.MuseoTutorialUI.init(game);
    game.setupCanvas();
    game.boot();
    game.startLoop();
    window.MuseoQuality.apply();

    // API mínima para depuración desde la consola del navegador.
    window.museoGame = game;

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        game.setupCanvas();
      }, 150);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})(window, document);
