/* Muros (se dibujan una sola vez por sala) */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var roundRect = U.roundRect;
  var MuseoGame = window.MuseoGame;

  MuseoGame.prototype.drawWalls = function (ctx, p, now) {
    var CELL = this.CELL;
    var level = this.level;
    ctx.save();
    level.walls.forEach(function (k) {
      var parts = k.split(',');
      var x = Number(parts[0]);
      var y = Number(parts[1]);
      var px = x * CELL;
      var py = y * CELL;
      var rightWall = level.walls.has((x + 1) + ',' + y);
      var downWall = level.walls.has(x + ',' + (y + 1));
      var EX = 9;

      ctx.save();

      // Sombra ambiental y de contacto
      if (!downWall) {
        var sgrad = ctx.createLinearGradient(0, py + CELL, 0, py + CELL + 15);
        sgrad.addColorStop(0, 'rgba(0, 0, 0, .45)');
        sgrad.addColorStop(0.55, 'rgba(0, 0, 0, .2)');
        sgrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sgrad;
        roundRect(ctx, px + 3, py + CELL - 1, CELL + 2, 15, 4);
        ctx.fill();
      }
      if (!rightWall) {
        var rshadow = ctx.createLinearGradient(px + CELL, 0, px + CELL + 12, 0);
        rshadow.addColorStop(0, 'rgba(0, 0, 0, .38)');
        rshadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rshadow;
        roundRect(ctx, px + CELL - 1, py + 3, 13, CELL, 4);
        ctx.fill();
      }

      // Caras laterales: convierten cada vitrina en un bloque con volumen
      ctx.strokeStyle = p.wallInk;
      ctx.lineWidth = 1;
      if (!rightWall) {
        var sideGrad = ctx.createLinearGradient(px + CELL, py, px + CELL + EX, py + CELL + EX);
        sideGrad.addColorStop(0, p.wall);
        sideGrad.addColorStop(0.35, p.wallDark);
        sideGrad.addColorStop(1, p.wallInk);
        ctx.beginPath();
        ctx.moveTo(px + CELL - 1, py + 2);
        ctx.lineTo(px + CELL + EX, py + 2 + EX);
        ctx.lineTo(px + CELL + EX, py + CELL + EX);
        ctx.lineTo(px + CELL - 1, py + CELL - 1);
        ctx.closePath();
        ctx.fillStyle = sideGrad;
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, .1)';
        ctx.beginPath();
        ctx.moveTo(px + CELL + 1, py + 5);
        ctx.lineTo(px + CELL + 1, py + CELL + 1);
        ctx.stroke();
      }
      if (!downWall) {
        var frontGrad = ctx.createLinearGradient(px, py + CELL, px + CELL + EX, py + CELL + EX);
        frontGrad.addColorStop(0, p.wallDark);
        frontGrad.addColorStop(0.55, p.wallDark);
        frontGrad.addColorStop(1, p.wallInk);
        ctx.beginPath();
        ctx.moveTo(px + 2, py + CELL - 1);
        ctx.lineTo(px + 2 + EX, py + CELL + EX);
        ctx.lineTo(px + CELL + EX, py + CELL + EX);
        ctx.lineTo(px + CELL - 1, py + CELL - 1);
        ctx.closePath();
        ctx.fillStyle = frontGrad;
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, .08)';
        ctx.beginPath();
        ctx.moveTo(px + 5, py + CELL + 1);
        ctx.lineTo(px + CELL + 1, py + CELL + 1);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(0, 0, 0, .4)';
        ctx.beginPath();
        ctx.moveTo(px + 6, py + CELL + 4);
        ctx.lineTo(px + CELL + 4, py + CELL + 4);
        ctx.stroke();
      }

      // Cuerpo de la vitrina
      ctx.fillStyle = p.wall;
      roundRect(ctx, px + 1, py + 1, CELL - 2, CELL - 2, 3);
      ctx.fill();

      // Textura de metal cepillado
      ctx.save();
      roundRect(ctx, px + 1, py + 1, CELL - 2, CELL - 2, 3);
      ctx.clip();
      ctx.globalAlpha = 0.06;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.6;
      for (var b = 4; b < CELL; b += 4) {
        ctx.beginPath();
        ctx.moveTo(px + 1, py + b);
        ctx.lineTo(px + CELL - 1, py + b - 2);
        ctx.stroke();
      }
      ctx.restore();

      // Bisel superior iluminado
      ctx.strokeStyle = p.wallInk;
      ctx.lineWidth = 1.4;
      roundRect(ctx, px + 1, py + 1, CELL - 2, CELL - 2, 3);
      ctx.stroke();
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = p.wallTop;
      ctx.fillRect(px + 4, py + 2.5, CELL - 8, 1.5);
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = p.accent;
      ctx.fillRect(px + CELL / 2 - 4, py + 2.5, 8, 1.5);
      ctx.globalAlpha = 1;

      // Borde izquierdo iluminado y oclusión inferior
      ctx.fillStyle = 'rgba(255, 255, 255, .055)';
      ctx.fillRect(px + 2.2, py + 4, 1, CELL - 8);
      ctx.fillStyle = 'rgba(0, 0, 0, .22)';
      ctx.fillRect(px + 4, py + CELL - 3, CELL - 8, 1);

      // Panel de cristal interior
      ctx.fillStyle = 'rgba(255, 255, 255, .025)';
      roundRect(ctx, px + 4.5, py + 5, CELL - 9, CELL - 9, 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, .07)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Reflejo diagonal del cristal
      ctx.save();
      roundRect(ctx, px + 4.5, py + 5, CELL - 9, CELL - 9, 2);
      ctx.clip();
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(px + 4, py + CELL - 9);
      ctx.lineTo(px + CELL - 9, py + 4);
      ctx.lineTo(px + CELL - 5, py + 4);
      ctx.lineTo(px + 4, py + CELL - 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Remaches de esquina
      ctx.fillStyle = 'rgba(255, 255, 255, .16)';
      [[7, 7], [CELL - 7, 7], [7, CELL - 7], [CELL - 7, CELL - 7]].forEach(function (rv) {
        ctx.beginPath();
        ctx.arc(px + rv[0], py + rv[1], 0.85, 0, TAU);
        ctx.fill();
      });

      // Junta exterior entre bloques contiguos
      if (rightWall) {
        ctx.strokeStyle = 'rgba(0, 0, 0, .25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + CELL - 1, py + 1);
        ctx.lineTo(px + CELL - 1, py + CELL - 1);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, .045)';
        ctx.beginPath();
        ctx.moveTo(px + CELL, py + 1);
        ctx.lineTo(px + CELL, py + CELL - 1);
        ctx.stroke();
      }

      ctx.restore();
    }, this);
    ctx.restore();
  };
})(window);
