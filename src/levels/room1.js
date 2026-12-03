/* Sala 1: formas, tamanos y orden */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var Kit = window.MuseoLevelKit;
  var LevelBase = Kit.Base;

  /* ==========================================================
     SALA 1 — Recepción: formas, colores, tamaños y orden
     ========================================================== */

  function Room1(def, game) {
    LevelBase.call(this, def, game);
  }
  Room1.prototype = Object.create(LevelBase.prototype);
  Room1.prototype.constructor = Room1;

  Room1.prototype.build = function () {
    var self = this;
    this.nextIndex = 1;
    this.goldenSpawned = false;

    [
      { x: 3, y: 3, tone: 'red', size: 's', order: 1, label: 'pequeña roja' },
      { x: 3, y: 11, tone: 'green', size: 'm', order: 2, label: 'mediana verde' },
      { x: 20, y: 3, tone: 'red', size: 'l', order: 3, label: 'grande roja' },
      { x: 20, y: 11, tone: 'green', size: 's', order: 4, label: 'pequeña verde' },
      { x: 3, y: 20, tone: 'gold', size: 'm', order: 5, label: 'mediana dorada' },
      { x: 20, y: 20, tone: 'green', size: 'l', order: 6, label: 'grande verde' },
      { x: 16, y: 21, tone: 'gold', size: 's', order: 7, label: 'pequeña dorada' },
      { x: 11, y: 2, tone: 'red', size: 'm', order: 8, label: 'mediana roja' },
      { x: 2, y: 15, tone: 'gold', size: 'l', order: 9, label: 'grande dorada' }
    ].forEach(function (o) {
      self.addItem(Object.assign({ type: 'apple' }, o));
    });

    this.addItem({ type: 'powerup', power: 'lens', x: 16, y: 12, label: 'Lente de observación' });

    this.setNext(this.game, 'Siguiente (1/9): manzana pequeña roja');
  };

  Room1.prototype.onStep = function (game, x, y) {
    if (LevelBase.prototype.onStep.call(this, game, x, y)) return;
    var it = this.itemAt(x, y);
    if (!it) return;

    if (it.type === 'apple') {
      if (it.order !== this.nextIndex) {
        game.hurt('Ese no era el orden. Observa los números y los tamaños.');
        return;
      }
      game.collect(it, { points: 100, grow: 1, sound: 'collect' });
      this.nextIndex++;
      if (this.nextIndex > 9) {
        this.spawnGolden(game);
      } else {
        var next = this.items.filter(function (i) { return i.type === 'apple' && i.order === this.nextIndex; }, this)[0];
        this.setNext(game, 'Siguiente (' + this.nextIndex + '/9): manzana ' + (next ? next.label : ''));
      }
    } else if (it.type === 'golden') {
      game.collect(it, { points: 300, grow: 2, sound: 'golden', flash: 'big' });
      this.setNext(game, '¡La puerta está abierta! Cruza la salida de la derecha.');
      this.openDoor(game);
    }
  };

  Room1.prototype.spawnGolden = function (game) {
    this.goldenSpawned = true;
    this.addItem({ type: 'golden', x: 11, y: 12 });
    this.setNext(game, '¡Ahora la Manzana Dorada! Está en el centro de la recepción.');
    game.toast('Las nueve manzanas están en orden. ¡Aparece la Manzana Dorada!');
    game.soundDoor();
  };

  Room1.prototype.getMiniInfo = function () {
    return { type: 'sequence', next: this.nextIndex, total: 9 };
  };

  Room1.prototype.drawFloor = function (ctx, game) {
    var p = this.def.palette;
    var CELL = game.CELL;
    this.demoDots(ctx, 34, p.accent);

    // Ejes del atrio
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, .055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CELL * 11.5, CELL);
    ctx.lineTo(CELL * 11.5, CELL * 23);
    ctx.moveTo(CELL, CELL * 12.5);
    ctx.lineTo(CELL * 23, CELL * 12.5);
    ctx.stroke();
    ctx.restore();

    // Anillos concéntricos: brújula de observación
    ctx.save();
    ctx.translate(CELL * 11.5, CELL * 12.5);
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1;
    [CELL * 2.4, CELL * 1.9, CELL * 1.4].forEach(function (r, ri) {
      ctx.globalAlpha = ri === 0 ? 0.25 : 0.4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.stroke();
    });
    ctx.globalAlpha = 0.45;
    for (var i = 0; i < 24; i++) {
      var a = i / 24 * TAU;
      var r1 = CELL * 2.2;
      var r2 = i % 6 === 0 ? CELL * 2.35 : CELL * 2.27;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      ctx.stroke();
    }
    ctx.restore();

    // Mostrador de recepción: línea de luz delante de la vitrina
    ctx.save();
    ctx.strokeStyle = 'rgba(242, 181, 68, .4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CELL * 9, CELL * 9.1);
    ctx.lineTo(CELL * 15, CELL * 9.1);
    ctx.stroke();
    ctx.restore();
    this.floorLabel(ctx, 'RECEPCIÓN', CELL * 12, CELL * 9.6, 'rgba(242, 181, 68, .75)', 8, 0);

    this.floorLabel(ctx, 'ATRIO / OBSERVACIÓN', CELL * 11.5, CELL * 3.2, 'rgba(233, 242, 236, .34)', 9, 0);
    this.floorLabel(ctx, 'ENTRADA', CELL * 4, CELL * 17.5, 'rgba(233, 242, 236, .18)', 8, 0);
    this.floorLabel(ctx, 'SALIDA →', CELL * 19, CELL * 15.4, 'rgba(242, 181, 68, .5)', 8, 0);
    this.floorLabel(ctx, 'COLORES · TAMAÑOS · POSICIONES', CELL * 11.5, CELL * 22.3, 'rgba(233, 242, 236, .2)', 8, 0);
  };

  Room1.prototype.drawUnder = function (ctx, game) {
    var p = this.def.palette;
    var CELL = game.CELL;
    // Base de las vitrinas
    [[6, 6], [17, 6], [6, 17], [17, 17]].forEach(function (c) {
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc((c[0] + 0.5) * CELL, (c[1] + 0.62) * CELL, 10, 0, TAU);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.ellipse((c[0] + 0.5) * CELL, (c[1] + 0.86) * CELL, 9, 2, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    });
  };

  Kit.rooms[0] = Room1;
})(window);
