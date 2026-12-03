/* Bucle bajo demanda: solo hay fotogramas mientras algo se mueve.
   En menus, fichas y pausa el juego no consume procesador. */
(function (window, document) {
  'use strict';

  var MuseoGame = window.MuseoGame;
  var ANIMATED = { playing: true, preview: true, dying: true };

  /* Cambiar de estado despierta el bucle automaticamente. */
  Object.defineProperty(MuseoGame.prototype, 'state', {
    get: function () { return this._state; },
    set: function (value) {
      this._state = value;
      this.requestFrame();
    }
  });

  MuseoGame.prototype.isAnimating = function () {
    if (this.state === 'paused' || this.state === 'menu') return false;
    return !!(ANIMATED[this.state] || this.particles && (this.particles.list.length ||
      this.shake > 0 || this.flashTimer > 0 || this.floats.length));
  };

  MuseoGame.prototype.requestFrame = function () {
    if (!this.loopReady || this.frameId || document.hidden) return;
    this.frameId = window.requestAnimationFrame(this.tickFrame);
  };

  MuseoGame.prototype.startLoop = function () {
    var self = this;
    var last = 0;

    this.tickFrame = function (now) {
      self.frameId = 0;
      var interval = 1000 / self.quality.fps;
      // Margen de 2 ms para no perder fotogramas en pantallas de 60/120 Hz.
      if (now - last < interval - 2) {
        self.requestFrame();
        return;
      }
      last = now;
      self.update(now);
      self.render(now);
      if (self.isAnimating()) self.requestFrame();
      else self.lastFrame = 0;
    };

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        window.cancelAnimationFrame(self.frameId);
        self.frameId = 0;
        window.MuseoAudio.suspend();
      } else {
        self.lastFrame = 0;
        window.MuseoAudio.resume();
        self.requestFrame();
      }
    });

    this.loopReady = true;
    this.requestFrame();
  };
})(window, document);
