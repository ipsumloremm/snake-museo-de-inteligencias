/* Reglas: movimiento, objetos, vidas y victoria */
(function (window) {
  'use strict';

  var MuseoGame = window.MuseoGame;
  var POWER_META = window.MuseoData.POWER_META;

  MuseoGame.prototype.handleDirection = function (dir) {
    if (this.state !== 'playing' || this.autoPilot) return;
    if (this.tutorialMode && this.level.waiting) {
      this.steerTutorial(dir);
      return;
    }
    this.snake.setDirection(dir);
  };

  MuseoGame.prototype.step = function () {
    if (this.state !== 'playing') return;
    this.snake.nextDirection();
    var next = this.snake.nextCell();

    if (this.tutorialMode && (this.level.isWall(next.x, next.y) || this.snake.hitsSelf(next))) {
      this.level.bump(this);
      return;
    }

    if (this.level.door && !this.level.door.open && next.x === this.level.door.x && next.y === this.level.door.y) {
      this.hurt('La puerta todavía está cerrada. Completa la misión de la sala.');
      return;
    }
    if (this.level.isWall(next.x, next.y)) {
      this.hurt('¡Choque contra una pared del museo!');
      return;
    }
    if (this.snake.hitsSelf(next)) {
      this.hurt('¡La serpiente se mordió la cola!');
      return;
    }

    this.snake.advance(next);
    this.time += 0;
    this.level.onStep(this, next.x, next.y);

    if (this.state === 'playing' && this.spawnGrace <= 0) {
      this.level.checkHazards(this);
    }
    this.ui.updateHUD(this);
  };

  MuseoGame.prototype.collect = function (item, opts) {
    if (!item || item.taken) return;
    opts = opts || {};
    item.taken = true;
    var points = opts.points == null ? 100 : opts.points;
    this.score += points;
    this.roomScore += points;
    this.best = Math.max(this.best, this.score);
    this.snake.addGrow(opts.grow == null ? 1 : opts.grow);

    var cx = (item.x + 0.5) * this.CELL;
    var cy = (item.y + 0.5) * this.CELL;
    var color = this.palette().accent;
    if (item.type === 'apple') {
      color = item.tone === 'green' ? '#7aa84a' : item.tone === 'gold' ? '#e0b64b' : '#bf4a35';
    }
    this.particles.burst(cx, cy, color, opts.flash === 'big' ? 26 : 14);
    this.floats.push({ x: cx, y: cy - 10, text: '+' + points, life: 1000, max: 1000, color: color });
    this.flashTimer = opts.flash === 'big' ? 380 : 170;
    this.flashKind = opts.flash === 'big' ? 'big' : 'gold';
    this.shake = Math.max(this.shake, opts.flash === 'big' ? 6 : 2);

    if (item.type === 'apple') {
      this.ui.wordBurst(String(item.label || 'MANZANA').toUpperCase(), item.tone === 'gold' ? 'is-gold' : 'is-teal');
    } else if (item.type === 'golden') {
      this.ui.wordBurst('MANZANA DORADA', 'is-gold');
      this.startAscii('MANZANA DORADA');
    } else if (item.type === 'framedapple') {
      this.ui.wordBurst('MANZANA ENMARCADA', 'is-gold');
      this.startAscii('PERSPECTIVA ENMARCADA');
    } else if (item.type === 'finalgolden') {
      this.ui.wordBurst('MANZANA DORADA', 'is-gold');
    } else if (item.type === 'powerup') {
      this.activatePower(item.power, item.label);
      var powerLabel = POWER_META[item.power] ? POWER_META[item.power].name.toUpperCase() : 'POWER-UP';
      this.startAscii(powerLabel);
    }

    if (item.type === 'powerup') {
      this.ui.updateHUD(this);
      return;
    }

    var sound = opts.sound || 'collect';
    if (window.MuseoAudio[sound]) window.MuseoAudio[sound]();
    else window.MuseoAudio.collect();

    this.ui.updateHUD(this);
  };

  MuseoGame.prototype.float = function (x, y, text, color) {
    this.floats.push({ x: x, y: y, text: text, life: 1100, max: 1100, color: color || '#f6ecd0' });
  };

  MuseoGame.prototype.toast = function (text, tone) {
    this.ui.toast(text, tone || 'info');
  };

  MuseoGame.prototype.soundCollect = function () { window.MuseoAudio.collect(); };
  MuseoGame.prototype.soundGolden = function () { window.MuseoAudio.golden(); };
  MuseoGame.prototype.soundDoor = function () { window.MuseoAudio.door(); };
  MuseoGame.prototype.soundClick = function () { window.MuseoAudio.click(); };

  MuseoGame.prototype.hurt = function (reason) {
    if (this.state !== 'playing') return;
    if (this.hasPower('shield')) {
      this.consumeShield(reason);
      return;
    }
    this.autoPilot = null;
    this.stopAscii();
    this.lives--;
    this.state = 'dying';
    this.deathTimer = 1200;
    this.deathReason = reason || '¡Cuidado!';
    this.snake.deathFlash = 1;
    this.shake = this.reducedMotion ? 3 : 16;
    this.flashTimer = 450;
    this.flashKind = 'red';
    this.particles.burst((this.snake.head().x + 0.5) * this.CELL, (this.snake.head().y + 0.5) * this.CELL, '#c14435', 26);
    window.MuseoAudio.hurt();
    window.MuseoAudio.stopMusic();
    this.ui.flash('hurt');
    this.ui.toast(this.deathReason, 'bad');
    this.ui.updateHUD(this);
  };

  MuseoGame.prototype.finishDeath = function () {
    if (this.lives <= 0) {
      this.state = 'gameover';
      this.save();
      window.MuseoAudio.gameover();
      this.ui.showGameOver({
        def: this.defs[this.levelIndex],
        room: this.levelIndex,
        score: this.score,
        best: this.best,
        reason: this.deathReason,
        myths: this.mythsDefeated
      }, this);
      return;
    }

    var bossPhase = this.levelIndex === 5 && this.level ? this.level.phase : 0;
    var keptMyths = this.mythsDefeated;
    this.buildLevel();
    this.ui.updateRoomPanel(this);
    this.ui.updateHUD(this);
    this.ui.hideScreens();
    this.ui.toast('Te quedan ' + this.lives + (this.lives === 1 ? ' vida' : ' vidas') + '. ¡Inténtalo otra vez!', 'info');

    if (this.levelIndex === 5) {
      this.mythsDefeated = keptMyths;
      this.level.mythsDefeated = keptMyths;
      this.level.beginPhase(bossPhase);
      this.nextText = this.level.hudNext;
      this.state = 'playing';
      this.spawnGrace = 1800;
      window.MuseoAudio.startMusic(5);
      this.ui.updateHUD(this);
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

  MuseoGame.prototype.onDoorOpened = function () {
    var lvl = this.level;
    if (!lvl || !lvl.door) return;
    window.MuseoAudio.door();
    this.particles.burst((lvl.door.x + 0.5) * this.CELL, (lvl.door.y + 0.5) * this.CELL, this.palette().accent, 22);
    this.ui.toast('¡La puerta se ha abierto! Cruza la salida.', 'good');
    this.ui.updateHUD(this);
  };

  MuseoGame.prototype.completeRoom = function () {
    if (this.state !== 'playing') return;
    if (this.levelIndex >= 5) {
      this.winGame();
      return;
    }
    this.state = 'roomcomplete';
    this.autoPilot = null;
    this.stopAscii();
    window.MuseoAudio.stopMusic();

    var bonus = 500 + this.lives * 100;
    this.score += bonus;
    this.best = Math.max(this.best, this.score);
    if (this.stamps.indexOf(this.levelIndex) === -1) this.stamps.push(this.levelIndex);
    this.unlocked = Math.min(5, Math.max(this.unlocked, this.levelIndex + 1));
    this.currentRoom = this.levelIndex + 1;
    this.save();

    window.MuseoAudio.door();
    this.particles.confetti(['#d9a227', '#b8432f', '#2e7d78', '#f4e7c8', '#5d7c3f']);
    this.ui.flash('good');

    var self = this;
    var isLast = this.levelIndex === 4;
    this.ui.showComplete({
      def: this.defs[this.levelIndex],
      score: this.score,
      bonus: bonus,
      lives: this.lives,
      stamp: this.defs[this.levelIndex].stamp,
      nextIsBoss: isLast,
      index: this.levelIndex
    }, function () {
      self.startRoom(self.levelIndex + 1);
    });
  };

  MuseoGame.prototype.phaseChange = function (text) {
    window.MuseoAudio.door();
    this.particles.burst(360, 360, this.palette().accent, 28);
    this.flashTimer = 300;
    this.flashKind = 'gold';
    this.ui.toast(text, 'good');
    this.ui.updateHUD(this);
  };

  MuseoGame.prototype.bossCorrect = function () {
    if (this.state !== 'playing' || !this.level || this.levelIndex !== 5) return;
    var level = this.level;
    var phase = level.phase;
    var myth = this.defs[5].myths[phase];

    level.bubbles = [];
    level.bars = [];
    this.mythsDefeated = Math.max(this.mythsDefeated, phase + 1);
    this.score += 750;
    this.best = Math.max(this.best, this.score);
    this.shake = this.reducedMotion ? 3 : 10;
    this.flashTimer = 420;
    this.flashKind = 'boss';
    this.particles.burst(360, 170, '#e0b64b', 36, 'paper');
    this.particles.burst(360, 170, '#8fd3d0', 24);
    window.MuseoAudio.bossHit();
    window.MuseoAudio.stopMusic();
    this.state = 'justification';
    this.save();

    var self = this;
    this.ui.showJustification(myth, this.mythsDefeated, function () {
      if (phase >= 3) {
        level.spawnFinal();
        self.ui.hideScreens();
        self.state = 'playing';
        self.spawnGrace = 1000;
        window.MuseoAudio.startMusic(5);
        self.ui.updateHUD(self);
        self.ui.toast('El Guardián se deshace en papel. ¡La Manzana Dorada apareció!', 'good');
        self.particles.confetti(['#e0b64b', '#f6ecd0', '#8fd3d0', '#6c598d']);
      } else {
        self.showMythIntro(phase + 1);
      }
    });
  };

  MuseoGame.prototype.winGame = function () {
    if (this.state === 'victory') return;
    this.state = 'victory';
    this.stopAscii();
    this.score += 1500;
    this.best = Math.max(this.best, this.score);
    this.stamps = [0, 1, 2, 3, 4, 5];
    this.unlocked = 5;
    this.completed = true;
    this.currentRoom = 5;
    this.save();
    window.MuseoAudio.stopMusic();
    window.MuseoAudio.victory();
    this.particles.confetti(['#e0b64b', '#f4e7c8', '#8fd3d0', '#b8432f', '#2e7d78', '#6c598d']);
    this.flashTimer = 900;
    this.flashKind = 'big';
    this.ui.flash('good');
    this.ui.confetti();

    var self = this;
    this.ui.showVictory({
      score: this.score,
      best: this.best,
      rooms: 6,
      myths: this.mythsDefeated,
      stamps: this.stamps.slice()
    }, this);
  };

  MuseoGame.prototype.palette = function () {
    return this.defs[this.levelIndex].palette;
  };

  MuseoGame.prototype.getSummary = function () {
    return {
      score: this.score,
      best: this.best,
      rooms: this.stamps.length,
      myths: this.mythsDefeated,
      stamps: this.stamps.slice()
    };
  };
})(window);
