/* Puerta, objetos y avisos sobre el tablero */
(function (window, document) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var clamp = U.clamp;
  var roundRect = U.roundRect;
  var alphaColor = U.alphaColor;
  var MuseoGame = window.MuseoGame;
  var drawApple = window.MuseoSprites.drawApple;
  var drawArtifact = window.MuseoSprites.drawArtifact;
  var drawAvion = window.MuseoSprites.drawAvion;
  var drawFramedApple = window.MuseoSprites.drawFramedApple;
  var drawGate = window.MuseoSprites.drawGate;
  var drawGoldenApple = window.MuseoSprites.drawGoldenApple;
  var drawKey = window.MuseoSprites.drawKey;
  var drawMarker = window.MuseoSprites.drawMarker;
  var drawNotebook = window.MuseoSprites.drawNotebook;
  var drawPiece = window.MuseoSprites.drawPiece;
  var drawPowerUp = window.MuseoSprites.drawPowerUp;
  var drawProfession = window.MuseoSprites.drawProfession;

  MuseoGame.prototype.drawDoor = function (ctx, p, now) {
    var door = this.level.door;
    if (!door) return;
    var CELL = this.CELL;
    var cx = (door.x + 0.5) * CELL;
    var cy = (door.y + 0.5) * CELL;

    ctx.save();

    if (door.open) {
      var glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 46);
      glow.addColorStop(0, 'rgba(242, 181, 68, .55)');
      glow.addColorStop(0.45, 'rgba(242, 181, 68, .14)');
      glow.addColorStop(1, 'rgba(242, 181, 68, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - 50, cy - 50, 100, 100);

      ctx.fillStyle = 'rgba(3, 10, 8, .96)';
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 1.6;
      roundRect(ctx, cx - 11, cy - 14, 22, 29, 2);
      ctx.fill();
      ctx.stroke();

      var pulse = 0.55 + Math.sin(now * 0.005) * 0.22;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = p.doorLight;
      ctx.fillRect(cx - 1.5, cy - 10, 3, 20);
      ctx.globalAlpha = 1;

      ctx.strokeStyle = 'rgba(242, 181, 68, .45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy + 15.5);
      ctx.lineTo(cx + 13, cy + 15.5);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.door;
      ctx.strokeStyle = 'rgba(255, 255, 255, .18)';
      ctx.lineWidth = 1.3;
      roundRect(ctx, cx - 11, cy - 14, 22, 29, 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, .07)';
      ctx.lineWidth = 1;
      for (var i = -8; i <= 8; i += 4) {
        ctx.beginPath();
        ctx.moveTo(cx - 11, cy + i);
        ctx.lineTo(cx + 11, cy + i + 5);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(255, 255, 255, .28)';
      ctx.beginPath();
      ctx.arc(cx + 6, cy + 1, 1.4, 0, TAU);
      ctx.fill();
    }

    // Etiqueta técnica
    ctx.save();
    ctx.translate(cx, cy - 22);
    ctx.fillStyle = 'rgba(3, 10, 8, .88)';
    ctx.strokeStyle = door.open ? 'rgba(242, 181, 68, .8)' : 'rgba(255, 255, 255, .18)';
    ctx.lineWidth = 1;
    roundRect(ctx, -22, -7, 44, 14, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = door.open ? p.accent : 'rgba(235, 242, 236, .6)';
    ctx.font = '500 6.5px "Cascadia Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(door.open ? 'SALIDA →' : 'CERRADA', 0, 0.5);
    ctx.restore();

    ctx.restore();
  };

  MuseoGame.prototype.drawItems = function (ctx, p, now) {
    var CELL = this.CELL;
    var nextOrder = this.level.nextIndex || ((this.level.phaseProgress || 0) + 1);
    var level = this.level;

    level.items.forEach(function (it) {
      if (it.taken) return;
      var cx = (it.x + 0.5) * CELL;
      var cy = (it.y + 0.5) * CELL;
      var bob = Math.sin(now * 0.003 + it.x * 0.9 + it.y * 0.6) * 2.2;
      cy += bob;

      // Sombra de contacto: el objeto flota sobre la vitrina.
      if (it.type !== 'marker') {
        var groundY = (it.y + 0.5) * CELL + CELL * 0.3;
        var shadowW = it.type === 'finalgolden' ? 16 : (it.type === 'golden' || it.type === 'framedapple' ? 13 : 11);
        ctx.drawImage(shadowSprite(), cx + 1 - shadowW, groundY - shadowW * 0.36, shadowW * 2, shadowW * 0.72);
      }

      var isNext = !!((it.order && it.order === nextOrder) || it.target);
      var isGoal = isNext || it.type === 'finalgolden' || it.type === 'golden' || it.type === 'framedapple';

      if (isGoal) {
        this.drawItemAura(ctx, cx, cy, p.accent, now, isNext ? 1 : 0.55);
      }

      if (isNext) {
        var focusScale = 1.08 + Math.sin(now * 0.006) * 0.035;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(focusScale, focusScale);
        ctx.translate(-cx, -cy);
      }

      switch (it.type) {
        case 'apple':
          drawApple(ctx, cx, cy, it.size || 'm', it.tone || 'red', now);
          break;
        case 'golden':
        case 'finalgolden':
          drawGoldenApple(ctx, cx, cy, it.type === 'finalgolden' ? 1.45 : 1.05, now);
          break;
        case 'key':
          drawKey(ctx, cx, cy, now);
          break;
        case 'marker':
          drawMarker(ctx, cx, cy, now);
          break;
        case 'piece':
          drawPiece(ctx, cx, cy, now);
          break;
        case 'gate':
          drawGate(ctx, cx, cy, it.shape, p, now);
          break;
        case 'profession':
          drawProfession(ctx, cx, cy, it.glyph, now);
          break;
        case 'artifact':
          drawArtifact(ctx, cx, cy, now);
          break;
        case 'powerup':
          drawPowerUp(ctx, cx, cy, it.power, now);
          break;
        case 'notebook':
          drawNotebook(ctx, cx, cy, now);
          break;
        case 'avion':
          drawAvion(ctx, cx, cy, now);
          break;
        case 'framedapple':
          drawFramedApple(ctx, cx, cy, p, now);
          break;
        default:
          drawApple(ctx, cx, cy, 'm', 'red', now);
      }

      if (isNext) ctx.restore();

      if (isNext) {
        this.drawFocusRing(ctx, cx, cy, p, now);
      } else if (isGoal) {
        ctx.save();
        ctx.globalAlpha = 0.42 + Math.sin(now * 0.006) * 0.14;
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(cx, cy, 16 + Math.sin(now * 0.004) * 2, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }

      var badgeBoost = this.labelBoost || 1;
      if (it.order) this.drawOrderBadge(ctx, cx + 12 * badgeBoost, cy - 14 * badgeBoost, it.order, p, isNext, badgeBoost);
    }, this);
  };

  var cache = {};

  function sprite(id, w, h, paint) {
    if (!cache[id]) {
      var c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      paint(c.getContext('2d'));
      cache[id] = c;
    }
    return cache[id];
  }

  function radial(g, color0, color1, color2) {
    var grad = g.createRadialGradient(40, 40, 0, 40, 40, 40);
    grad.addColorStop(0, color0);
    grad.addColorStop(0.45, color1);
    grad.addColorStop(1, color2);
    g.fillStyle = grad;
    g.fillRect(0, 0, 80, 80);
  }

  function shadowSprite() {
    return sprite('shadow', 80, 80, function (g) {
      radial(g, 'rgba(0,0,0,.42)', 'rgba(0,0,0,.2)', 'rgba(0,0,0,0)');
    });
  }

  MuseoGame.prototype.drawItemAura = function (ctx, cx, cy, color, now, strength) {
    var pulse = 0.55 + 0.45 * Math.sin(now * 0.006 + cx * 0.01);
    var glow = sprite('glow' + color, 80, 80, function (g) {
      radial(g, alphaColor(color, 0.34), alphaColor(color, 0.14), alphaColor(color, 0));
    });
    var radius = 30 + pulse * 7;
    ctx.save();
    ctx.globalAlpha = Math.min(1, strength);
    ctx.drawImage(glow, cx - radius, cy + 2 - radius, radius * 2, radius * 2);
    ctx.restore();
  };

  MuseoGame.prototype.drawFocusRing = function (ctx, cx, cy, p, now) {
    var pulse = 0.5 + 0.5 * Math.sin(now * 0.006);
    var boost = this.labelBoost || 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(boost, boost);

    // Aro giratorio.
    ctx.save();
    ctx.rotate(now * 0.0012);
    ctx.strokeStyle = alphaColor(p.accent, 0.92);
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -now * 0.018;
    ctx.beginPath();
    ctx.arc(0, 0, 22 + pulse * 2.5, 0, TAU);
    ctx.stroke();
    ctx.restore();

    // Esquinas de objetivo.
    var r = 26 + pulse * 2;
    var len = 6;
    ctx.strokeStyle = alphaColor(p.accent, 0.96);
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      ctx.beginPath();
      ctx.moveTo(s[0] * r - s[0] * len, s[1] * r);
      ctx.lineTo(s[0] * r, s[1] * r);
      ctx.lineTo(s[0] * r, s[1] * r - s[1] * len);
      ctx.stroke();
    });

    // Etiqueta "AHORA" sobre el objeto correcto.
    var tagY = -34 + Math.sin(now * 0.005) * 1.5;
    ctx.font = '800 10px "Nunito", "Quicksand", "Segoe UI", sans-serif';
    var label = 'AHORA';
    var tw = ctx.measureText(label).width;
    ctx.fillStyle = p.accent;
    roundRect(ctx, -tw / 2 - 6, tagY - 7, tw + 12, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#06110b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, tagY + 0.5);
    ctx.beginPath();
    ctx.moveTo(-3.5, tagY + 7);
    ctx.lineTo(3.5, tagY + 7);
    ctx.lineTo(0, tagY + 12);
    ctx.closePath();
    ctx.fillStyle = p.accent;
    ctx.fill();

    // Chispas alrededor.
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 4; i++) {
      var a = now * 0.0018 + i * 1.57;
      var rad = 27 + Math.sin(now * 0.004 + i) * 4;
      ctx.globalAlpha = 0.3 + 0.45 * (0.5 + 0.5 * Math.sin(now * 0.006 + i));
      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * rad, Math.sin(a) * rad * 0.8, 1.5, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
  };

  MuseoGame.prototype.drawOrderBadge = function (ctx, x, y, n, p, focus, boost) {
    var scale = boost || 1;
    var radius = (focus ? 13 : 11) * scale;
    ctx.save();
    ctx.translate(x, y);
    if (focus) {
    } else {
    }
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fillStyle = focus ? p.accent : 'rgba(2, 9, 7, .95)';
    ctx.fill();
    ctx.strokeStyle = focus ? '#fff2c2' : p.accent;
    ctx.lineWidth = (focus ? 2 : 1.4) * scale;
    ctx.stroke();
    ctx.fillStyle = focus ? '#08140d' : '#f5fbf7';
    ctx.font = '800 ' + ((focus ? 16 : 13) * scale) + 'px "Nunito", "Quicksand", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n), 0, 0.5);
    ctx.restore();
  };

  MuseoGame.prototype.drawGrace = function (ctx, p, now) {
    if (this.spawnGrace <= 0) return;
    var head = this.snake.head();
    var cx = (head.x + 0.5) * this.CELL;
    var cy = (head.y + 0.5) * this.CELL;
    ctx.save();
    ctx.globalAlpha = 0.3 + Math.sin(now * 0.015) * 0.15;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, TAU);
    ctx.stroke();
    ctx.restore();
  };

  MuseoGame.prototype.drawPreview = function (ctx, p, now) {
    if (this.state !== 'preview') return;
    var seconds = Math.ceil(this.previewTimer / 1000);
    ctx.save();
    ctx.translate(360, 132);
    ctx.fillStyle = 'rgba(3, 10, 8, .92)';
    ctx.strokeStyle = 'rgba(242, 181, 68, .45)';
    ctx.lineWidth = 1;
    roundRect(ctx, -150, -38, 300, 76, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(242, 181, 68, .6)';
    ctx.fillRect(-150, -38, 2, 76);
    ctx.fillStyle = p.accent;
    ctx.font = '500 9px "Cascadia Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MEMORIZA LA RUTA', 0, -13);
    ctx.fillStyle = 'rgba(235, 242, 236, .55)';
    ctx.font = '400 7.5px "Cascadia Mono", Consolas, monospace';
    ctx.fillText('LA RUTA SE OCULTARÁ EN', 0, 4);
    ctx.fillStyle = p.accent;
    ctx.font = '300 29px "Bahnschrift", "Segoe UI", sans-serif';
    ctx.fillText(String(seconds), 0, 31);
    ctx.restore();
  };

  MuseoGame.prototype.drawFloats = function (ctx) {
    this.floats.forEach(function (f) {
      var alpha = clamp(f.life / 500, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = f.color;
      ctx.strokeStyle = 'rgba(0, 0, 0, .65)';
      ctx.lineWidth = 3;
      ctx.font = '500 15px "Cascadia Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      var y = f.y - (1 - f.life / f.max) * 32;
      ctx.strokeText(f.text, f.x, y);
      ctx.fillText(f.text, f.x, y);
      ctx.restore();
    });
  };

  MuseoGame.prototype.drawMuseumFrame = function (ctx, p, now) {
    ctx.save();
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#020806';
    ctx.strokeRect(6, 6, 708, 708);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, .14)';
    ctx.strokeRect(12.5, 12.5, 695, 695);
    ctx.strokeStyle = 'rgba(255, 255, 255, .06)';
    ctx.strokeRect(19.5, 19.5, 681, 681);

    // esquinas técnicas
    ctx.strokeStyle = 'rgba(242, 181, 68, .55)';
    ctx.lineWidth = 1.5;
    var L = 24;
    [[18, 18, 1, 1], [702, 18, -1, 1], [18, 702, 1, -1], [702, 702, -1, -1]].forEach(function (c) {
      ctx.beginPath();
      ctx.moveTo(c[0], c[1] + c[3] * L);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(c[0] + c[2] * L, c[1]);
      ctx.stroke();
    });

    ctx.fillStyle = 'rgba(242, 181, 68, .4)';
    ctx.beginPath();
    ctx.arc(360, 12.5, 1.6, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  MuseoGame.prototype.drawFlash = function (ctx) {
    if (this.flashTimer <= 0) return;
    var tt = clamp(this.flashTimer / 450, 0, 1);
    ctx.save();
    if (this.flashKind === 'red') ctx.fillStyle = 'rgba(190, 60, 40,' + (tt * 0.3) + ')';
    else if (this.flashKind === 'boss') ctx.fillStyle = 'rgba(224, 182, 75,' + (tt * 0.2) + ')';
    else ctx.fillStyle = 'rgba(255, 243, 200,' + (tt * 0.2) + ')';
    ctx.fillRect(0, 0, this.W, this.H);
    ctx.restore();
  };

  MuseoGame.prototype.drawGoldenAura = function (ctx, now) {
    var CELL = this.CELL;
    ctx.save();
    ctx.translate(360, 345);
    ctx.globalAlpha = 0.25 + Math.sin(now * 0.004) * 0.08;
    for (var i = 0; i < 16; i++) {
      ctx.rotate(TAU / 16);
      ctx.fillStyle = i % 2 ? '#f1d27a' : '#fff3c5';
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(16, -200);
      ctx.lineTo(-16, -200);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };
})(window, document);
