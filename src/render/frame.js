/* Composicion de cada fotograma */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var clamp = U.clamp;
  var MuseoGame = window.MuseoGame;

  /* ---------------- Dibujo ---------------- */

  MuseoGame.prototype.render = function (now) {
    var ctx = this.ctx;
    if (this.state === 'menu' && this.ui.activeScreen === 'menu') {
      ctx.clearRect(0, 0, this.W, this.H);
      return;
    }
    var p = this.level ? this.palette() : this.defs[0].palette;
    ctx.save();
    ctx.clearRect(0, 0, this.W, this.H);

    var shakeX = 0, shakeY = 0;
    if (this.shake > 0.3) {
      shakeX = (Math.random() - 0.5) * this.shake;
      shakeY = (Math.random() - 0.5) * this.shake;
    }
    ctx.translate(shakeX, shakeY);

    ctx.fillStyle = p.floor;
    ctx.fillRect(-20, -20, this.W + 40, this.H + 40);

    if (!this.level) {
      this.drawIdle(ctx, now);
      ctx.restore();
      return;
    }

    this.drawLayer(ctx, 'board', p, now);
    if (!this.quality.eco) this.drawAmbient(ctx, p, now);
    this.drawDoor(ctx, p, now);
    if (this.autoPilot) this.drawAutoPath(ctx, now);
    if (this.power && (this.power.id === 'lens' || this.power.id === 'compass')) {
      this.drawPowerGuide(ctx, now);
    }
    this.level.drawUnder(ctx, this, now);
    this.drawItems(ctx, p, now);
    this.level.drawHazards(ctx, this, now);

    if (this.levelIndex === 5 && this.level.defeated) {
      this.drawGoldenAura(ctx, now);
    }

    if (this.state !== 'victory') {
      this.snake.draw(ctx, this.state === 'preview' ? 0 : this.clampedProgress(), this.CELL, p, now);
      if (this.hasPower('shield')) this.drawShield(ctx, now);
    }

    this.level.drawOver(ctx, this, now);
    this.drawGrace(ctx, p, now);
    this.drawPreview(ctx, p, now);
    this.particles.draw(ctx);
    this.drawFloats(ctx);
    this.drawLayer(ctx, 'overlay', p, now);
    if (this.asciiTimer > 0) {
      this.drawAsciiCached(ctx, now);
    }
    this.drawFlash(ctx);

    ctx.restore();
  };

  MuseoGame.prototype.clampedProgress = function () {
    return this.level && this.level.waiting ? 1 : clamp(this.progress, 0, 1);
  };

  MuseoGame.prototype.drawPowerGuide = function (ctx, now) {
    var head = this.snake.head();
    var nextOrder = this.level.nextIndex || ((this.level.phaseProgress || 0) + 1);
    var target = null;
    this.level.items.forEach(function (it) {
      if (!it.taken && it.order === nextOrder) target = it;
    });
    if (!target) {
      this.level.items.forEach(function (it) {
        if (!it.taken && (it.type === 'golden' || it.type === 'framedapple' || it.type === 'finalgolden')) target = it;
      });
    }
    if (!target) return;
    var sx = (head.x + 0.5) * this.CELL;
    var sy = (head.y + 0.5) * this.CELL;
    var tx = (target.x + 0.5) * this.CELL;
    var ty = (target.y + 0.5) * this.CELL;
    var color = this.power.color;
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 7]);
    ctx.lineDashOffset = -(now * 0.02) % 11;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(tx, ty, 13 + Math.sin(now * 0.006) * 2, 0, TAU);
    ctx.stroke();
    ctx.restore();
  };

  MuseoGame.prototype.drawShield = function (ctx, now) {
    var head = this.snake.head();
    var cx = (head.x + 0.5) * this.CELL;
    var cy = (head.y + 0.5) * this.CELL;
    var color = this.power ? this.power.color : '#b3a8ff';
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(now * 0.0012);
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(0, 0, 27, 0.4, 2.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 27, 3.5, 5.3);
    ctx.stroke();
    ctx.restore();
  };
})(window);
