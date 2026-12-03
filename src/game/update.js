/* Avance del tiempo */
(function (window) {
  'use strict';

  var MuseoGame = window.MuseoGame;

  /* ---------------- Ciclo ---------------- */

  MuseoGame.prototype.update = function (now) {
    var dt = this.lastFrame ? Math.max(0, Math.min(48, now - this.lastFrame)) : 16;
    this.lastFrame = now;

    if (this.state === 'playing' || this.state === 'preview') {
      if (this.powerTimer > 0) {
        this.powerTimer -= dt;
        if (this.powerTimer <= 0) {
          this.powerTimer = 0;
          this.power = null;
          this.ui.updateHUD(this);
        }
      }
      if (this.asciiTimer > 0) {
        this.asciiTimer -= dt;
        if (this.asciiTimer <= 0) this.stopAscii();
      }
    }

    if (this.state === 'playing') {
      this.hudTimer -= dt;
      if (this.autoPilot) {
        this.spawnGrace = 1000000;
        this.progress = 1;
        this.level.update(this, dt);
        this.updateAutoPilot(dt);
        if (this.hudTimer <= 0) {
          this.ui.updateHUD(this);
          this.hudTimer = 120;
        }
      } else {
        this.spawnGrace = Math.max(0, this.spawnGrace - dt);
        var slow = (this.hasPower('lens') || this.hasPower('compass')) ? 1.32 : 1;
        // En el tutorial la serpiente espera hasta que el jugador decide.
        this.progress = this.level.waiting ? 0 : this.progress + dt / (this.tickMs * slow);
        var guard = 0;
        while (this.progress >= 1 && this.state === 'playing' && guard < 4) {
          this.progress -= 1;
          this.step();
          guard++;
        }
        this.level.update(this, dt);
        if (this.state === 'playing' && this.spawnGrace <= 0) {
          this.level.checkHazards(this);
        }
        if (this.hudTimer <= 0) {
          this.ui.updateHUD(this);
          this.hudTimer = 120;
        }
      }
    } else if (this.state === 'preview') {
      this.previewTimer -= dt;
      this.level.update(this, dt);
      if (this.previewTimer <= 0) {
        this.previewTimer = 0;
        this.state = 'playing';
        this.spawnGrace = 600;
        this.level.routeFade = 900;
        this.ui.toast('¡Ahora! Confía en la ruta que imaginaste.', 'info');
      }
      if (this.hudTimer <= 0) {
        this.ui.updateHUD(this);
        this.hudTimer = 120;
      }
    } else if (this.state === 'dying') {
      this.deathTimer -= dt;
      if (this.deathTimer <= 0) this.finishDeath();
    }

    this.updateEffects(dt);
  };

  MuseoGame.prototype.updateEffects = function (dt) {
    if (this.state === 'paused') return;
    this.particles.update(dt);
    this.shake *= Math.pow(0.93, dt / 16);
    if (this.shake < 0.2) this.shake = 0;
    this.flashTimer = Math.max(0, this.flashTimer - dt);
    this.floats.forEach(function (f) { f.life -= dt; });
    this.floats = this.floats.filter(function (f) { return f.life > 0; });
  };
})(window);
