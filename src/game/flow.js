/* Entrar, pausar y reiniciar salas */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var clamp = U.clamp;
  var MuseoGame = window.MuseoGame;

  MuseoGame.prototype.startRoom = function (index, opts) {
    opts = opts || {};
    this.endTutorial();
    this.levelIndex = clamp(index, 0, 5);
    this.currentRoom = this.levelIndex;
    this.lives = 3;
    this.buildLevel();
    this.particles.clear();
    this.floats = [];
    this.ui.setPlayMode(true);
    this.ui.updateRoomPanel(this);
    this.ui.updateHUD(this);
    this.save();

    if (opts.skipBriefing) {
      this.beginRoomDirect();
      return;
    }

    this.state = 'briefing';
    window.MuseoAudio.stopMusic();
    var self = this;
    this.ui.showBriefing(this.defs[this.levelIndex], this.levelIndex, function () {
      self.beginRoomDirect();
    });
  };

  MuseoGame.prototype.beginRoomDirect = function () {
    this.ui.hideScreens();
    this.ui.setPlayMode(true);
    if (this.levelIndex === 5) {
      this.showMythIntro(0);
      return;
    }
    this.state = this.levelIndex === 1 ? 'preview' : 'playing';
    if (this.state === 'preview') {
      this.previewTimer = 3000;
      this.level.routeFade = 0;
      this.ui.toast('Memoriza la ruta. Tienes 3 segundos…', 'info');
    } else {
      this.spawnGrace = 700;
    }
    this.progress = 0;
    this.audioReady = true;
    window.MuseoAudio.startMusic(this.levelIndex);
    this.ui.updateHUD(this);
  };

  MuseoGame.prototype.showMythIntro = function (phase) {
    var self = this;
    this.state = 'myth';
    this.level.phase = phase;
    window.MuseoAudio.stopMusic();
    this.ui.showMythIntro(this.defs[5], phase, function () {
      self.ui.hideScreens();
      self.level.beginPhase(phase);
      self.state = 'playing';
      self.progress = 0;
      self.spawnGrace = 1600;
      self.nextText = self.level.hudNext;
      window.MuseoAudio.startMusic(5);
      self.ui.updateHUD(self);
    });
  };

  MuseoGame.prototype.pause = function () {
    if (this.state !== 'playing' && this.state !== 'preview') return;
    this.pausedFrom = this.state;
    this.state = 'paused';
    window.MuseoAudio.stopMusic();
    this.save();
    this.ui.showPause(this);
  };

  MuseoGame.prototype.resume = function () {
    if (this.state !== 'paused') return;
    this.state = this.pausedFrom || 'playing';
    this.ui.hideScreens();
    window.MuseoAudio.startMusic(this.levelIndex);
  };

  MuseoGame.prototype.togglePause = function () {
    if (this.state === 'paused') this.resume();
    else this.pause();
  };

  MuseoGame.prototype.restartRoom = function () {
    if (this.levelIndex == null) return;
    if (this.tutorialMode) {
      this.startTutorial();
      return;
    }
    this.lives = 3;
    this.buildLevel();
    this.ui.setPlayMode(true);
    this.ui.updateRoomPanel(this);
    this.ui.updateHUD(this);
    this.ui.hideScreens();
    this.ui.toast('Sala reiniciada. Tienes 3 vidas.', 'info');
    if (this.levelIndex === 5) {
      this.showMythIntro(0);
    } else if (this.levelIndex === 1) {
      this.state = 'preview';
      this.previewTimer = 3000;
      window.MuseoAudio.startMusic(1);
    } else {
      this.state = 'playing';
      this.spawnGrace = 700;
      window.MuseoAudio.startMusic(this.levelIndex);
    }
  };

  MuseoGame.prototype.retryAfterGameOver = function () {
    this.lives = 3;
    this.buildLevel();
    this.ui.setPlayMode(true);
    this.ui.updateRoomPanel(this);
    this.ui.updateHUD(this);
    this.ui.hideScreens();
    if (this.levelIndex === 5) {
      this.showMythIntro(0);
    } else if (this.levelIndex === 1) {
      this.state = 'preview';
      this.previewTimer = 3000;
      window.MuseoAudio.startMusic(1);
    } else {
      this.state = 'playing';
      this.spawnGrace = 900;
      window.MuseoAudio.startMusic(this.levelIndex);
    }
  };

  MuseoGame.prototype.quitToMenu = function () {
    this.endTutorial();
    this.save();
    this.state = 'menu';
    window.MuseoAudio.stopMusic();
    if (this.audioReady && this.sound) window.MuseoAudio.startMusic(6);
    this.ui.hideScreens();
    this.ui.setPlayMode(false);
    this.ui.showMenu(this.progressInfo());
  };
})(window);
