/* Power-ups, modo ASCII y pregunta del Avion */
(function (window) {
  'use strict';

  var MuseoGame = window.MuseoGame;
  var POWER_META = window.MuseoData.POWER_META;
  var AVION_QUIZ = window.MuseoData.AVION_QUIZ;

  MuseoGame.prototype.hasPower = function (id) {
    return !!(this.power && this.power.id === id && this.powerTimer > 0);
  };

  MuseoGame.prototype.activatePower = function (id, label) {
    var spec = POWER_META[id];
    if (!spec) return;
    this.power = {
      id: id,
      name: label || spec.name,
      icon: spec.icon,
      color: spec.color,
      duration: spec.duration
    };
    this.powerTimer = spec.duration;
    this.spawnGrace = Math.max(this.spawnGrace, 500);
    this.particles.burst((this.snake.head().x + 0.5) * this.CELL, (this.snake.head().y + 0.5) * this.CELL, spec.color, 28);
    this.flashTimer = 280;
    this.flashKind = 'boss';
    window.MuseoAudio.power();
    this.ui.wordBurst(this.power.name.toUpperCase(), 'is-power');
    this.ui.toast(this.power.name + ' · ' + spec.desc, 'good');
    this.ui.flash('good');
    this.ui.updateHUD(this);
  };

  MuseoGame.prototype.clearPower = function () {
    this.power = null;
    this.powerTimer = 0;
    this.ui.updateHUD(this);
  };

  MuseoGame.prototype.consumeShield = function (reason) {
    this.power = null;
    this.powerTimer = 0;
    this.spawnGrace = Math.max(this.spawnGrace, 900);
    this.flashTimer = 320;
    this.flashKind = 'boss';
    this.shake = this.reducedMotion ? 2 : 7;
    this.escapeFromCrash();
    this.particles.burst((this.snake.head().x + 0.5) * this.CELL, (this.snake.head().y + 0.5) * this.CELL, '#b3a8ff', 30);
    window.MuseoAudio.shield();
    this.ui.flash('good');
    this.ui.wordBurst('ESCUDO', 'is-power');
    this.ui.toast('El Sello de Gardner absorbe el error. ' + (reason || ''), 'good');
    this.ui.updateHUD(this);
  };

  /* Gira hacia una casilla libre y concede un instante para reaccionar. */
  MuseoGame.prototype.escapeFromCrash = function () {
    var snake = this.snake;
    var head = snake.head();
    var dirs = window.MuseoDIRS;
    var level = this.level;
    var free = function (d) {
      var cell = { x: head.x + d.x, y: head.y + d.y };
      return !(d.x === -snake.dir.x && d.y === -snake.dir.y) && !level.isWall(cell.x, cell.y) && !snake.hitsSelf(cell);
    };
    var turn = [snake.dir, dirs.up, dirs.right, dirs.down, dirs.left].filter(free)[0];
    if (turn) snake.dir = turn;
    snake.queue = [];
    this.progress = -3;
  };

  MuseoGame.prototype.startAscii = function (label) {
    this.asciiTimer = 1100;
    this.asciiLabel = label || 'VISUALIZACIÓN';
    this.flashTimer = 320;
    this.flashKind = 'boss';
    window.MuseoAudio.ascii();
    this.ui.showAscii(this.asciiLabel);
  };

  MuseoGame.prototype.stopAscii = function () {
    if (!this.asciiTimer && !this.asciiLabel) {
      if (this.ui) this.ui.hideAscii();
      return;
    }
    this.asciiTimer = 0;
    this.asciiLabel = '';
    if (this.ui) this.ui.hideAscii();
  };

  MuseoGame.prototype.openAvionQuiz = function () {
    if (this.state !== 'playing') return;
    this.state = 'quiz';
    window.MuseoAudio.stopMusic();
    var self = this;
    this.ui.showAvionQuiz(AVION_QUIZ, function (correct) {
      self.resolveAvionQuiz(correct);
    });
  };

  MuseoGame.prototype.resolveAvionQuiz = function (correct) {
    this.ui.hideScreens();
    this.state = 'playing';
    window.MuseoAudio.startMusic(this.levelIndex);
    if (correct) {
      this.activateAvion();
    } else {
      if (this.level) this.level.avionFailed = true;
      this.flashTimer = 240;
      this.flashKind = 'red';
      this.ui.flash('hurt');
      this.ui.toast('Respuesta incorrecta. El Avión no se activa; puedes completar la sala a mano.', 'bad');
      if (window.MuseoAudio.quizFail) window.MuseoAudio.quizFail();
      this.ui.updateHUD(this);
    }
  };
})(window);
