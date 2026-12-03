/* Suelo, ambiente y rejilla */
(function (window, document) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var seeded = U.seeded;
  var MuseoGame = window.MuseoGame;

  MuseoGame.prototype.buildFloorTexture = function (p) {
    var size = this.W;
    var tex = document.createElement('canvas');
    tex.width = size;
    tex.height = size;
    var g = tex.getContext('2d');
    var rnd = seeded(9173 + this.levelIndex * 733);

    g.fillStyle = p.floor;
    g.fillRect(0, 0, size, size);

    // Baldosas de piedra pulida
    var tile = this.CELL;
    for (var ty = 0; ty < 24; ty++) {
      for (var tx = 0; tx < 24; tx++) {
        var shade = rnd();
        if ((tx + ty) % 2 === 0) {
          g.fillStyle = p.floor2;
          g.globalAlpha = 0.22 + shade * 0.2;
          g.fillRect(tx * tile, ty * tile, tile, tile);
        } else {
          g.fillStyle = '#ffffff';
          g.globalAlpha = 0.006 + shade * 0.012;
          g.fillRect(tx * tile, ty * tile, tile, tile);
        }
        g.globalAlpha = 1;
      }
    }

    // Junta entre losas
    g.strokeStyle = 'rgba(0, 0, 0, 0.24)';
    g.lineWidth = 1;
    for (var i = 0; i <= 24; i++) {
      g.beginPath();
      g.moveTo(i * tile + 0.5, 0);
      g.lineTo(i * tile + 0.5, size);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i * tile + 0.5);
      g.lineTo(size, i * tile + 0.5);
      g.stroke();
    }

    // Vetas de mármol
    for (var v = 0; v < 30; v++) {
      var vx = rnd() * size;
      var vy = rnd() * size;
      g.beginPath();
      g.moveTo(vx, vy);
      g.bezierCurveTo(
        vx + (rnd() - 0.5) * 220, vy + (rnd() - 0.5) * 220,
        vx + (rnd() - 0.5) * 300, vy + (rnd() - 0.5) * 300,
        vx + (rnd() - 0.5) * 420, vy + (rnd() - 0.5) * 420
      );
      g.strokeStyle = v % 5 === 0 ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.16)';
      g.lineWidth = v % 5 === 0 ? 0.8 : 1.4;
      g.stroke();
    }

    // Motas y microtextura
    for (var d = 0; d < 1600; d++) {
      var dx = rnd() * size;
      var dy = rnd() * size;
      var r = rnd() * 1.1 + 0.25;
      g.fillStyle = rnd() > 0.55 ? 'rgba(255, 255, 255, 0.045)' : 'rgba(0, 0, 0, 0.16)';
      g.beginPath();
      g.arc(dx, dy, r, 0, TAU);
      g.fill();
    }

    // Arañazos de vitrina
    g.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    g.lineWidth = 0.6;
    for (var k = 0; k < 46; k++) {
      var sx = rnd() * size;
      var sy = rnd() * size;
      var len = 6 + rnd() * 26;
      var ang = rnd() * TAU;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
      g.stroke();
    }

    // Insignia de sala grabada en el suelo
    g.save();
    g.translate(size / 2, size / 2);
    g.globalAlpha = 0.055;
    g.strokeStyle = p.accent;
    g.lineWidth = 1;
    g.beginPath();
    g.arc(0, 0, 172, 0, TAU);
    g.stroke();
    g.beginPath();
    g.arc(0, 0, 160, 0, TAU);
    g.stroke();
    g.globalAlpha = 0.09;
    g.fillStyle = p.accent;
    g.font = '200 148px "Bahnschrift", "Segoe UI", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(this.levelIndex + 1).padStart(2, '0'), 0, 4);
    g.restore();

    return tex;
  };

  MuseoGame.prototype.drawFloorBase = function (ctx, p, now) {
    if (!this._floorTex || this._floorTexLevel !== this.levelIndex) {
      this._floorTex = this.buildFloorTexture(p);
      this._floorTexLevel = this.levelIndex;
    }
    ctx.drawImage(this._floorTex, 0, 0);

    // Luz cenital que respira sobre la sala
    ctx.save();
    var glowX = 360;
    var glowY = 300;
    var g = ctx.createRadialGradient(glowX, glowY, 26, 360, 360, 570);
    g.addColorStop(0, 'rgba(255, 255, 255, .085)');
    g.addColorStop(0.4, 'rgba(255, 255, 255, .022)');
    g.addColorStop(0.78, 'rgba(0, 0, 0, .14)');
    g.addColorStop(1, 'rgba(0, 0, 0, .38)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.W, this.H);
    ctx.restore();

    // Veta atmosférica de la sala
    ctx.save();
    ctx.globalAlpha = 0.05;
    var light = ctx.createLinearGradient(0, 0, this.W, this.H);
    light.addColorStop(0, p.wallTop);
    light.addColorStop(0.5, 'transparent');
    light.addColorStop(1, p.accent);
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, this.W, this.H);
    ctx.restore();
  };

  MuseoGame.prototype.drawLightShafts = function (ctx) {
    var W = this.W;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Haces de luz que caen desde la cúpula
    for (var s = 0; s < 4; s++) {
      var baseX = 90 + s * 185;
      var shaft = ctx.createLinearGradient(baseX, 0, baseX - 80, 640);
      shaft.addColorStop(0, 'rgba(255, 255, 255, .038)');
      shaft.addColorStop(0.55, 'rgba(255, 255, 255, .012)');
      shaft.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(baseX - 44, 0);
      ctx.lineTo(baseX + 44, 0);
      ctx.lineTo(baseX + 150, 660);
      ctx.lineTo(baseX + 24, 660);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  };

  MuseoGame.prototype.drawAmbient = function (ctx, p, now) {
    ctx.save();

    // Polvo suspendido (solo en calidad alta)
    for (var i = 0; i < 18; i++) {
      var seedX = (i * 137.5) % 700 + 10;
      var drift = Math.sin(now * 0.00035 + i * 1.3) * 14;
      var rise = ((now * 0.006 + i * 61) % 700);
      var py = 700 - rise;
      var px = seedX + drift + Math.cos(now * 0.00028 + i) * 6;
      var alpha = 0.12 + 0.16 * (0.5 + 0.5 * Math.sin(now * 0.0016 + i));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = i % 5 === 0 ? p.accent : (i % 3 === 0 ? '#ffffff' : p.accent2);
      ctx.beginPath();
      ctx.arc(px, py, i % 7 === 0 ? 1.6 : 0.9, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
  };

  MuseoGame.prototype.drawVignette = function (ctx, p, now) {
    ctx.save();
    var g = ctx.createRadialGradient(360, 350, 250, 360, 360, 520);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)');
    g.addColorStop(0.68, 'rgba(0, 0, 0, .06)');
    g.addColorStop(1, 'rgba(0, 0, 0, .38)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.W, this.H);

    var top = ctx.createLinearGradient(0, 0, 0, 90);
    top.addColorStop(0, 'rgba(0, 0, 0, .34)');
    top.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, this.W, 90);

    var bottom = ctx.createLinearGradient(0, 660, 0, 720);
    bottom.addColorStop(0, 'rgba(0, 0, 0, 0)');
    bottom.addColorStop(1, 'rgba(0, 0, 0, .32)');
    ctx.fillStyle = bottom;
    ctx.fillRect(0, 660, this.W, 60);

    // Destello de vidrio en la esquina superior
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(180, 0);
    ctx.lineTo(0, 150);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  MuseoGame.prototype.drawGrid = function (ctx, p) {
    ctx.save();
    for (var x = 1; x < 23; x++) {
      var majorX = x % 4 === 0;
      ctx.strokeStyle = majorX ? 'rgba(255,255,255,.07)' : p.grid;
      ctx.lineWidth = majorX ? 1 : 1;
      ctx.beginPath();
      ctx.moveTo(x * this.CELL, 30);
      ctx.lineTo(x * this.CELL, 690);
      ctx.stroke();
    }
    for (var y = 1; y < 23; y++) {
      var majorY = y % 4 === 0;
      ctx.strokeStyle = majorY ? 'rgba(255,255,255,.07)' : p.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(30, y * this.CELL);
      ctx.lineTo(690, y * this.CELL);
      ctx.stroke();
    }

    // Marcas de coordenadas del archivo
    ctx.fillStyle = 'rgba(255,255,255,.13)';
    ctx.font = '6px "Cascadia Mono", "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var i = 1; i < 24; i += 4) {
      var px = i * this.CELL;
      ctx.fillRect(px - 0.5, 30, 1, 4);
      ctx.fillRect(px - 0.5, 686, 1, 4);
      ctx.fillRect(30, px - 0.5, 4, 1);
      ctx.fillRect(686, px - 0.5, 4, 1);
    }

    // pequeñas cruces en intersecciones mayores
    ctx.strokeStyle = 'rgba(255,255,255,.06)';
    ctx.lineWidth = 0.7;
    for (var gx = 4; gx < 24; gx += 4) {
      for (var gy = 4; gy < 24; gy += 4) {
        var cx = gx * this.CELL;
        var cy = gy * this.CELL;
        ctx.beginPath();
        ctx.moveTo(cx - 2.5, cy);
        ctx.lineTo(cx + 2.5, cy);
        ctx.moveTo(cx, cy - 2.5);
        ctx.lineTo(cx, cy + 2.5);
        ctx.stroke();
      }
    }
    ctx.restore();
  };
})(window, document);
