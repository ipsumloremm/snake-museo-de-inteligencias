/* Dibujo de cada objeto coleccionable */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var roundRect = U.roundRect;
  var MuseoGame = window.MuseoGame;
  var POWER_META = window.MuseoData.POWER_META;

  /* ---------------- Piezas dibujadas ---------------- */

  function drawPowerUp(ctx, cx, cy, power, now) {
    var meta = POWER_META[power] || { icon: 'P', color: '#63dcc2' };
    var pulse = 0.75 + Math.sin(now * 0.006) * 0.25;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = 0.85;

    var glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
    glow.addColorStop(0, meta.color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.15 * pulse;
    ctx.fillStyle = glow;
    ctx.fillRect(-32, -32, 64, 64);
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.rotate(now * 0.0012);
    ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = i / 6 * TAU;
      var px = Math.cos(a) * 15;
      var py = Math.sin(a) * 15;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(4, 12, 10, .95)';
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = 1.4;
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = meta.color;
    ctx.font = '13px "Cascadia Mono", "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(meta.icon, 0, 1);

    // pequeña etiqueta P
    ctx.beginPath();
    ctx.arc(13, -13, 6.5, 0, TAU);
    ctx.fillStyle = 'rgba(3, 10, 8, .95)';
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = meta.color;
    ctx.font = '600 7px "Cascadia Mono", Consolas, monospace';
    ctx.fillText('P', 13, -12.5);

    ctx.fillStyle = 'rgba(233, 242, 236, .45)';
    ctx.font = '500 5.5px "Cascadia Mono", Consolas, monospace';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '1px';
    ctx.fillText('POWER', 0, 22);

    ctx.restore();
  }

  function drawNotebook(ctx, cx, cy, now) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(now * 0.002 + cx) * 0.04);
    ctx.fillStyle = 'rgba(8, 18, 30, .95)';
    ctx.strokeStyle = '#8fd3ff';
    ctx.lineWidth = 1.2;
    roundRect(ctx, -10, -12, 20, 24, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8fd3ff';
    ctx.fillRect(-10, -12, 4, 24);
    ctx.strokeStyle = 'rgba(255, 209, 102, .75)';
    ctx.lineWidth = 1;
    for (var i = -6; i <= 6; i += 5) {
      ctx.beginPath();
      ctx.moveTo(-3, i);
      ctx.lineTo(7, i);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 209, 102, .9)';
    ctx.font = '600 5.5px "Cascadia Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('N', 0, 17);
    ctx.restore();
  }

  function drawAvion(ctx, cx, cy, now) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(now * 0.003) * 0.06);
    ctx.fillStyle = 'rgba(8, 20, 30, .95)';
    ctx.strokeStyle = '#8fd3ff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-16, 5);
    ctx.lineTo(14, -10);
    ctx.lineTo(4, 7);
    ctx.lineTo(-2, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 209, 102, .8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-8, 7);
    ctx.lineTo(-16, 15);
    ctx.moveTo(-2, 9);
    ctx.lineTo(-8, 18);
    ctx.stroke();
    ctx.fillStyle = '#8fd3ff';
    ctx.font = '600 6px "Cascadia Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('AVIÓN', 0, 25);
    ctx.restore();
  }

  function drawApple(ctx, cx, cy, size, tone, now) {
    var s = size === 's' ? 0.7 : size === 'l' ? 1.08 : 0.9;
    var fill = tone === 'green' ? '#6fae4f' : tone === 'gold' ? '#e6b13d' : '#d8503f';
    var dark = tone === 'green' ? '#3e6a2d' : tone === 'gold' ? '#95671a' : '#7e2a20';
    var light = tone === 'green' ? '#b8df83' : tone === 'gold' ? '#ffe39a' : '#ff9b82';

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);

    ctx.beginPath();
    ctx.ellipse(1.5, 13, 12, 3.4, 0, 0, TAU);
    ctx.fillStyle = 'rgba(0, 0, 0, .32)';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.bezierCurveTo(-17, -18, -20, 6, -10, 15);
    ctx.bezierCurveTo(-4, 20, 4, 20, 10, 15);
    ctx.bezierCurveTo(20, 6, 17, -18, 0, -8);
    ctx.closePath();
    var grad = ctx.createRadialGradient(-6, -8, 2, 0, 2, 22);
    grad.addColorStop(0, light);
    grad.addColorStop(0.55, fill);
    grad.addColorStop(1, dark);
    ctx.fillStyle = grad;
    ctx.strokeStyle = 'rgba(2, 8, 6, .8)';
    ctx.lineWidth = 1.4;
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#4b351a';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(2, -16, 0, -19);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(7, -16, 6, 3.4, -0.45, 0, TAU);
    ctx.fillStyle = '#6e9a4a';
    ctx.strokeStyle = '#2c401e';
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(-7, -3, 3.5, 5.2, -0.5, 0, TAU);
    ctx.fillStyle = 'rgba(255, 255, 255, .4)';
    ctx.fill();
    ctx.restore();
  }

  function drawGoldenApple(ctx, cx, cy, scale, now) {
    var s = scale || 1;
    ctx.save();
    var glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 40 * s);
    glow.addColorStop(0, 'rgba(255, 229, 138, .65)');
    glow.addColorStop(1, 'rgba(255, 229, 138, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 50 * s, cy - 50 * s, 100 * s, 100 * s);

    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.ellipse(1.5, 13, 13, 4, 0, 0, TAU);
    ctx.fillStyle = 'rgba(70, 45, 10, .25)';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.bezierCurveTo(-17, -18, -20, 6, -10, 15);
    ctx.bezierCurveTo(-4, 20, 4, 20, 10, 15);
    ctx.bezierCurveTo(20, 6, 17, -18, 0, -8);
    ctx.closePath();
    var grad = ctx.createRadialGradient(-7, -8, 1, 0, 4, 24);
    grad.addColorStop(0, '#fff6c4');
    grad.addColorStop(0.4, '#f4cf62');
    grad.addColorStop(0.8, '#d9a227');
    grad.addColorStop(1, '#9a6c14');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#5a3f0d';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#6b4a10';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(2, -16, 0, -19);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(7, -16, 6, 3.4, -0.45, 0, TAU);
    ctx.fillStyle = '#7fa34d';
    ctx.strokeStyle = '#415a21';
    ctx.lineWidth = 1.2;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(-7, -3, 4, 6, -0.5, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.fill();

    // destellos
    for (var i = 0; i < 4; i++) {
      var a = now * 0.0015 + i * 1.7;
      var rad = 22 + (i % 2) * 5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * rad, Math.sin(a) * rad, 1.4, 0, TAU);
      ctx.fillStyle = 'rgba(255, 248, 206, .8)';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawKey(ctx, cx, cy, now) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.22);
    ctx.strokeStyle = '#f2b544';
    ctx.fillStyle = 'rgba(242, 181, 68, .12)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-8, 0, 5.2, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.lineTo(10, 0);
    ctx.moveTo(6, 0);
    ctx.lineTo(6, 5);
    ctx.moveTo(10, 0);
    ctx.lineTo(10, 6);
    ctx.stroke();
    ctx.fillStyle = 'rgba(3, 10, 8, .9)';
    ctx.beginPath();
    ctx.arc(-8, 0, 2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawMarker(ctx, cx, cy, now) {
    var bob = Math.sin(now * 0.005) * 1.3;
    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.bezierCurveTo(-13, -2, -10, -14, 0, -14);
    ctx.bezierCurveTo(10, -14, 13, -2, 0, 11);
    ctx.closePath();
    ctx.fillStyle = '#f2b544';
    ctx.strokeStyle = 'rgba(3, 10, 8, .9)';
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -5, 3.6, 0, TAU);
    ctx.fillStyle = '#07130f';
    ctx.fill();
    ctx.restore();
  }

  function drawPiece(ctx, cx, cy, now) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(now * 0.002 + cx) * 0.05);
    ctx.fillStyle = 'rgba(20, 16, 10, .95)';
    ctx.strokeStyle = '#e8b45a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-12, -10);
    ctx.lineTo(11, -12);
    ctx.lineTo(13, 10);
    ctx.lineTo(-9, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(232, 180, 90, .55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.quadraticCurveTo(0, -9, 6, -2);
    ctx.moveTo(-6, 3);
    ctx.lineTo(7, 1);
    ctx.moveTo(4, -7);
    ctx.lineTo(8, -4);
    ctx.stroke();
    ctx.restore();
  }

  function drawGate(ctx, cx, cy, shape, p, now) {
    ctx.save();
    ctx.translate(cx, cy);

    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = p.accent2;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-14, 14);
    ctx.lineTo(-14, -6);
    ctx.quadraticCurveTo(0, -18, 14, -6);
    ctx.lineTo(14, 14);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(3, 11, 9, .94)';
    ctx.strokeStyle = 'rgba(98, 224, 209, .8)';
    ctx.lineWidth = 1.3;
    roundRect(ctx, -10.5, -10.5, 21, 21, 3);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = p.accent2;
    ctx.lineWidth = 1.9;
    ctx.fillStyle = 'rgba(98, 224, 209, .14)';
    if (shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, 6.2, 0, TAU);
      ctx.fill();
      ctx.stroke();
    } else if (shape === 'triangle') {
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(6.5, 5.5);
      ctx.lineTo(-6.5, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.rect(-6, -6, 12, 12);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawProfession(ctx, cx, cy, glyph, now) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(3, 11, 9, .94)';
    ctx.strokeStyle = 'rgba(98, 224, 209, .55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#d9f7ef';
    ctx.fillStyle = 'rgba(98, 224, 209, .2)';
    ctx.lineWidth = 1.7;

    if (glyph === 'pilot') {
      ctx.beginPath();
      ctx.moveTo(-9, 5);
      ctx.lineTo(10, -7);
      ctx.lineTo(3, 7);
      ctx.lineTo(-1, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (glyph === 'surgeon') {
      ctx.fillRect(-2.5, -8, 5, 16);
      ctx.fillRect(-8, -2.5, 16, 5);
      ctx.strokeRect(-2.5, -8, 5, 16);
      ctx.strokeRect(-8, -2.5, 16, 5);
    } else if (glyph === 'engineer') {
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, TAU);
      ctx.stroke();
      for (var i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate(i / 8 * TAU);
        ctx.fillRect(-1.7, -10.5, 3.4, 4);
        ctx.restore();
      }
    } else if (glyph === 'cartographer') {
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(3, 0);
      ctx.lineTo(0, 9);
      ctx.lineTo(-3, 0);
      ctx.closePath();
      ctx.fill();
    } else if (glyph === 'artist') {
      ctx.beginPath();
      ctx.ellipse(0, 1, 9, 8, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e0b64b';
      ctx.beginPath(); ctx.arc(-3, -3, 1.8, 0, TAU); ctx.fill();
      ctx.fillStyle = '#bf4a35';
      ctx.beginPath(); ctx.arc(3, -4, 1.8, 0, TAU); ctx.fill();
    } else if (glyph === 'architect') {
      ctx.beginPath();
      ctx.moveTo(-9, 8);
      ctx.lineTo(0, -9);
      ctx.lineTo(9, 8);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, 3);
      ctx.lineTo(4, 3);
      ctx.stroke();
    } else if (glyph === 'athlete') {
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      for (var p = 0; p < 5; p++) {
        var ang = -Math.PI / 2 + p * TAU / 5;
        var px = Math.cos(ang) * 5;
        var py = Math.sin(ang) * 5;
        if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-5, 7);
      ctx.lineTo(-8, 12);
      ctx.moveTo(5, 7);
      ctx.lineTo(8, 12);
      ctx.stroke();
    } else if (glyph === 'designer') {
      ctx.save();
      ctx.rotate(-0.7);
      ctx.beginPath();
      ctx.moveTo(-7, -8);
      ctx.lineTo(7, -8);
      ctx.lineTo(7, 5);
      ctx.lineTo(0, 11);
      ctx.lineTo(-7, 5);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 8);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawArtifact(ctx, cx, cy, now) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(201, 161, 90, .16)';
    ctx.strokeStyle = '#c9a15a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-5, -12);
    ctx.lineTo(5, -12);
    ctx.lineTo(4, -6);
    ctx.quadraticCurveTo(12, -2, 9, 7);
    ctx.quadraticCurveTo(0, 13, -9, 7);
    ctx.quadraticCurveTo(-12, -2, -4, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 8, 7, 2.4, 0, 0, TAU);
    ctx.strokeStyle = 'rgba(201, 161, 90, .5)';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(8, -6);
    ctx.strokeStyle = 'rgba(255, 245, 205, .35)';
    ctx.stroke();
    ctx.restore();
  }

  function drawFramedApple(ctx, cx, cy, p, now) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(8, 15, 11, .96)';
    ctx.strokeStyle = 'rgba(242, 181, 68, .8)';
    ctx.lineWidth = 1.4;
    roundRect(ctx, -16, -18, 32, 36, 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(242, 181, 68, .3)';
    ctx.lineWidth = 1;
    roundRect(ctx, -12, -14, 24, 28, 1);
    ctx.stroke();
    drawApple(ctx, 0, 0, 's', 'red', now);
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.2;
    [[-16, -18, 1, 1], [16, -18, -1, 1], [-16, 18, 1, -1], [16, 18, -1, -1]].forEach(function (c) {
      ctx.beginPath();
      ctx.moveTo(c[0], c[1] + c[3] * 5);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(c[0] + c[2] * 5, c[1]);
      ctx.stroke();
    });
    ctx.restore();
  }

  window.MuseoSprites = {
    drawPowerUp: drawPowerUp,
    drawNotebook: drawNotebook,
    drawAvion: drawAvion,
    drawApple: drawApple,
    drawGoldenApple: drawGoldenApple,
    drawKey: drawKey,
    drawMarker: drawMarker,
    drawPiece: drawPiece,
    drawGate: drawGate,
    drawProfession: drawProfession,
    drawArtifact: drawArtifact,
    drawFramedApple: drawFramedApple
  };
})(window);
