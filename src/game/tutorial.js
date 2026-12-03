/* Entrada, controles y salida del tutorial */
(function (window) {
  'use strict';

  var MuseoGame = window.MuseoGame;

  MuseoGame.prototype.startTutorial = function () {
    this.endTutorial();
    this.tutorialSnapshot = { score: this.score, best: this.best };
    this.tutorialMode = true;
    this.levelIndex = 0;
    this.lives = 3;
    this.level = new window.MuseoTutorial(this);
    this.resetSnake();
    this.tickMs = 210;
    this.progress = 0;
    this.spawnGrace = 0;
    this.mythsDefeated = 0;
    this.power = null;
    this.powerTimer = 0;
    this.autoPilot = null;
    this.stopAscii();
    this.particles.clear();
    this.floats = [];
    this.layers = {};
    this.audioReady = true;
    window.MuseoAudio.stopMusic();
    window.MuseoAudio.startMusic(0);
    this.ui.hideScreens();
    this.ui.setPlayMode(true);
    this.state = 'playing';
    this.level.begin(this, 0);
    this.ui.updateRoomPanel(this);
    this.ui.updateHUD(this);
  };

  /* Deja la partida real tal como estaba. */
  MuseoGame.prototype.endTutorial = function () {
    if (!this.tutorialMode) return;
    this.score = this.tutorialSnapshot.score;
    this.best = this.tutorialSnapshot.best;
    this.tutorialMode = false;
    this.power = null;
    this.powerTimer = 0;
    window.MuseoTutorialUI.hide();
  };

  MuseoGame.prototype.finishTutorial = function () {
    window.MuseoAudio.stopMusic();
    window.MuseoAudio.victory();
    this.endTutorial();
    this.tutorialDone = true;
    this.save();
    this.state = 'roomcomplete';
    this.ui.setPlayMode(false);
    this.ui.showTutorialDone(this.progressInfo());
  };

  /* Con la serpiente detenida, la direccion elegida la pone en marcha. */
  MuseoGame.prototype.steerTutorial = function (name) {
    var d = window.MuseoDIRS[name];
    if (!d || (d.x === -this.snake.dir.x && d.y === -this.snake.dir.y)) return;
    this.snake.dir = d;
    this.snake.queue = [];
    this.level.waiting = false;
    this.progress = 1;
    this.requestFrame();
  };
})(window);
