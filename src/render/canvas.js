/* Tamano y densidad del lienzo */
(function (window) {
  'use strict';

  var MuseoGame = window.MuseoGame;

  /* ---------------- Canvas de alta densidad ---------------- */

  MuseoGame.prototype.setupCanvas = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, this.quality.maxDpr);
    this.layers = {};
    this.asciiLayer = null;
    this.canvas.width = Math.round(this.W * dpr);
    this.canvas.height = Math.round(this.H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;

    // En pantallas pequeñas los números y el retículo crecen para seguir
    // siendo legibles al reducirse el canvas.
    var cssWidth = this.canvas.getBoundingClientRect().width || this.W;
    var displayScale = cssWidth / this.W;
    this.labelBoost = displayScale < 0.55 ? 1.55 : displayScale < 0.78 ? 1.25 : 1;
    this.requestFrame();
  };
})(window);
