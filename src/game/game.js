/* Estado de la partida, menu y construccion de salas */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var clamp = U.clamp;
  var Particles = window.MuseoParticles;

  /* ---------------- Juego ---------------- */

  function MuseoGame(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.CELL = 30;
    this.COLS = 24;
    this.ROWS = 24;
    this.W = 720;
    this.H = 720;

    this.defs = window.MuseoLevels.defs;
    this.ui = window.MuseoUI;
    this.snake = new window.MuseoSnake();
    this.level = null;
    this.layers = {};
    this.quality = window.MuseoQuality;
    this.tutorialMode = false;
    this.tutorialDone = false;
    this.levelIndex = 0;
    this.state = 'menu';
    this.pausedFrom = 'playing';

    this.lives = 3;
    this.score = 0;
    this.roomScore = 0;
    this.stamps = [];
    this.mythsDefeated = 0;
    this.unlocked = 0;
    this.currentRoom = 0;
    this.best = 0;
    this.completed = false;

    this.tickMs = 150;
    this.progress = 0;
    this.time = 0;
    this.previewTimer = 0;
    this.deathTimer = 0;
    this.deathReason = '';
    this.spawnGrace = 0;
    this.hudTimer = 0;
    this.nextText = '';
    this.power = null;
    this.powerTimer = 0;
    this.asciiTimer = 0;
    this.asciiLabel = '';
    this.autoPilot = null;

    this.shake = 0;
    this.flashTimer = 0;
    this.flashKind = 'gold';
    this.floats = [];
    this.reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.particles = new Particles(this.reducedMotion);

    this.sound = true;
    this.audioReady = false;
    this.lastFrame = 0;

    this.loadProgress();
  }

  MuseoGame.prototype.loadProgress = function () {
    var saved = window.MuseoStorage.load();
    this.sound = saved.sound !== false;
    this.unlocked = saved.unlocked;
    this.currentRoom = saved.currentRoom;
    this.score = saved.score;
    this.stamps = saved.stamps.slice();
    this.best = saved.best;
    this.completed = !!saved.completed;
    this.tutorialDone = !!saved.tutorialDone;
  };

  MuseoGame.prototype.save = function () {
    if (this.tutorialMode) return;
    this.best = Math.max(this.best, this.score);
    window.MuseoStorage.save({
      sound: this.sound,
      unlocked: this.unlocked,
      currentRoom: this.currentRoom,
      score: this.score,
      stamps: this.stamps,
      best: this.best,
      completed: this.completed,
      tutorialDone: this.tutorialDone
    });
  };

  MuseoGame.prototype.progressInfo = function () {
    var has = this.unlocked > 0 || this.score > 0 || this.stamps.length > 0 || this.completed;
    return {
      sound: this.sound,
      unlocked: this.unlocked,
      currentRoom: this.currentRoom,
      score: this.score,
      stamps: this.stamps.slice(),
      best: this.best,
      completed: this.completed,
      tutorialDone: this.tutorialDone,
      hasProgress: has
    };
  };

  MuseoGame.prototype.boot = function () {
    window.MuseoAudio.setMuted(!this.sound);
    this.ui.updateSound(this.sound);
    this.state = 'menu';
    this.ui.showMenu(this.progressInfo());
    this.ui.setPlayMode(false);
  };

  MuseoGame.prototype.userGesture = function () {
    var first = !this.audioReady;
    if (first) {
      this.audioReady = true;
      window.MuseoAudio.ensure();
    }
    if (first && this.state === 'menu' && this.sound) {
      window.MuseoAudio.startMusic(6);
    }
  };

  MuseoGame.prototype.setMuted = function (muted) {
    this.sound = !muted;
    window.MuseoAudio.setMuted(muted);
    if (!muted) {
      if (this.state === 'playing' || this.state === 'preview') {
        window.MuseoAudio.startMusic(this.levelIndex);
      } else if (this.state === 'menu') {
        window.MuseoAudio.startMusic(6);
      }
    }
    this.ui.updateSound(this.sound);
    this.save();
  };

  MuseoGame.prototype.toggleSound = function () {
    window.MuseoAudio.ensure();
    this.setMuted(this.sound);
    window.MuseoAudio.click();
  };

  MuseoGame.prototype.showMenu = function () {
    this.endTutorial();
    this.state = 'menu';
    window.MuseoAudio.stopMusic();
    if (this.audioReady && this.sound) window.MuseoAudio.startMusic(6);
    this.save();
    this.ui.setPlayMode(false);
    this.ui.showMenu(this.progressInfo());
  };

  MuseoGame.prototype.newGame = function () {
    this.score = 0;
    this.stamps = [];
    this.unlocked = 0;
    this.currentRoom = 0;
    this.completed = false;
    this.mythsDefeated = 0;
    this.best = Math.max(this.best, 0);
    this.save();
    this.startRoom(0);
  };

  MuseoGame.prototype.continueGame = function () {
    this.loadProgress();
    window.MuseoAudio.setMuted(!this.sound);
    this.ui.updateSound(this.sound);
    var room = this.completed ? 5 : this.unlocked;
    this.startRoom(clamp(room, 0, 5));
  };

  MuseoGame.prototype.buildLevel = function () {
    this.level = window.MuseoLevels.create(this.levelIndex, this);
    this.resetSnake();
    this.nextText = this.level.hudNext;
    this.tickMs = [165, 155, 150, 145, 140, 135][this.levelIndex] || 150;
    this.progress = 0;
    this.time = 0;
    this.roomScore = 0;
    this.mythsDefeated = 0;
    this.spawnGrace = 0;
    this.power = null;
    this.powerTimer = 0;
    this.autoPilot = null;
    this.stopAscii();
  };

  MuseoGame.prototype.resetSnake = function () {
    var def = this.level.def;
    var s = def.start;
    this.snake.reset(s.x, s.y, s.dir, s.length || 3);
    this.progress = 0;
  };

  window.MuseoGame = MuseoGame;
})(window);
