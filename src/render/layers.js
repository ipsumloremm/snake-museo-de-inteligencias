/* Capas en cache: lo que no se mueve se pinta una vez y despues solo se copia. */
(function (window, document) {
  'use strict';

  var MuseoGame = window.MuseoGame;

  function newLayer(canvas) {
    var layer = document.createElement('canvas');
    layer.width = canvas.width;
    layer.height = canvas.height;
    var ctx = layer.getContext('2d');
    ctx.setTransform(canvas.width / 720, 0, 0, canvas.height / 720, 0, 0);
    return { canvas: layer, ctx: ctx, key: '' };
  }

  var PAINTERS = {
    board: function (game, ctx, p, now) {
      game.drawFloorBase(ctx, p, now);
      game.level.drawFloor(ctx, game, now);
      game.drawGrid(ctx, p);
      game.drawLightShafts(ctx);
      game.drawWalls(ctx, p, now);
    },
    overlay: function (game, ctx, p, now) {
      game.drawMuseumFrame(ctx, p, now);
      game.drawVignette(ctx, p, now);
    }
  };

  MuseoGame.prototype.drawLayer = function (ctx, name, p, now) {
    var layer = this.layers[name] || (this.layers[name] = newLayer(this.canvas));
    var level = this.level;
    var key = [this.levelIndex, level.id, level.phase, level.walls.size, this.labelBoost].join('|');
    if (layer.key !== key) {
      layer.key = key;
      layer.ctx.clearRect(0, 0, this.W, this.H);
      PAINTERS[name](this, layer.ctx, p, now);
    }
    ctx.drawImage(layer.canvas, 0, 0, this.W, this.H);
  };

  /* La vista ASCII escribe miles de caracteres: se repinta 10 veces por segundo. */
  MuseoGame.prototype.drawAsciiCached = function (ctx, now) {
    var layer = this.asciiLayer || (this.asciiLayer = newLayer(this.canvas));
    if (!layer.time || now - layer.time > 100 || now < layer.time) {
      layer.time = now;
      this.drawAscii(layer.ctx, now);
    }
    ctx.drawImage(layer.canvas, 0, 0, this.W, this.H);
  };
})(window, document);
