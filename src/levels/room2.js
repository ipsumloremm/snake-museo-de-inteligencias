/* Sala 2: ruta mental */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var Kit = window.MuseoLevelKit;
  var LevelBase = Kit.Base;

  /* ==========================================================
     SALA 2 — Visualización mental
     ========================================================== */

  function Room2(def, game) {
    LevelBase.call(this, def, game);
  }
  Room2.prototype = Object.create(LevelBase.prototype);
  Room2.prototype.constructor = Room2;

  Room2.prototype.build = function () {
    var self = this;
    this.nextIndex = 1;
    this.stage = 'markers';
    this.appleSpot = { x: 20, y: 5 };
    this.revealed = false;
    this.route = [
      { x: 3, y: 3 }, { x: 9, y: 3 }, { x: 9, y: 9 }, { x: 15, y: 9 },
      { x: 15, y: 15 }, { x: 20, y: 15 }, { x: 20, y: 5 }
    ];

    [
      { x: 9, y: 6, order: 1 },
      { x: 15, y: 12, order: 2 },
      { x: 20, y: 9, order: 3 }
    ].forEach(function (m) {
      self.addItem({ type: 'marker', x: m.x, y: m.y, order: m.order, label: 'Recuerdo ' + m.order });
    });

    this.addItem({ type: 'powerup', power: 'map', x: 18, y: 6, label: 'Mapa mental' });

    this.setNext(this.game, 'Memoriza la ruta… y recoge el marcador 1/3.');
  };

  Room2.prototype.onStep = function (game, x, y) {
    if (LevelBase.prototype.onStep.call(this, game, x, y)) return;
    var it = this.itemAt(x, y);

    if (it && it.type === 'marker') {
      if (it.order !== this.nextIndex) {
        game.hurt('Los recuerdos deben recogerse en orden: 1, 2 y 3.');
        return;
      }
      game.collect(it, { points: 150, grow: 1, sound: 'collect' });
      this.nextIndex++;
      this.routeFade = Math.min(this.routeFade, 0);
      if (this.nextIndex > 3) {
        this.stage = 'silhouette';
        this.setNext(game, 'Ahora imagina la manzana: llega a su silueta, arriba a la derecha.');
        game.toast('La ruta se ha ido. Confía en tu imagen mental: busca la silueta.');
      } else {
        this.setNext(game, 'Recoge el marcador ' + this.nextIndex + '/3 del recorrido.');
      }
      return;
    }

    if (this.stage === 'silhouette' && x === this.appleSpot.x && y === this.appleSpot.y) {
      this.stage = 'done';
      this.revealed = true;
      var apple = this.addItem({ type: 'apple', x: x, y: y, tone: 'red', size: 'l', order: 10, label: 'manzana imaginada' });
      game.collect(apple, { points: 400, grow: 2, sound: 'golden', flash: 'big' });
      this.setNext(game, '¡La imaginaste y apareció! La puerta de la derecha está abierta.');
      game.toast('¡Visualización lograda! La manzana era real.');
      this.openDoor(game);
    }
  };

  Room2.prototype.getMiniInfo = function () {
    return { type: 'route', stage: this.stage, next: this.nextIndex };
  };

  Room2.prototype.drawFloor = function (ctx, game) {
    var p = this.def.palette;
    var CELL = game.CELL;
    this.demoDots(ctx, 30, p.accent);

    // Estrellas y constelaciones
    var stars = [];
    for (var i = 0; i < 30; i++) {
      var sx = ((i * 173 + 23) % 700) + 10;
      var sy = ((i * 97 + 31) % 700) + 10;
      stars.push({ x: sx, y: sy, r: i % 5 === 0 ? 1.6 : 0.9 });
    }
    ctx.save();
    stars.forEach(function (s, idx) {
      ctx.globalAlpha = 0.18 + (idx % 4) * 0.08;
      ctx.fillStyle = '#dff8ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fill();
    });
    ctx.globalAlpha = 0.1;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(stars[2].x, stars[2].y);
    ctx.lineTo(stars[8].x, stars[8].y);
    ctx.lineTo(stars[13].x, stars[13].y);
    ctx.lineTo(stars[19].x, stars[19].y);
    ctx.stroke();
    ctx.restore();

    // Gran signo de interrogación
    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = p.accent;
    ctx.font = '200 170px "Bahnschrift", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', CELL * 12, CELL * 12);
    ctx.restore();

    // Anillos de pensamiento
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1;
    [[330, 330, 62], [388, 300, 42], [304, 392, 28]].forEach(function (b) {
      ctx.beginPath();
      ctx.arc(b[0], b[1], b[2], 0, TAU);
      ctx.stroke();
    });
    ctx.restore();

    this.floorLabel(ctx, 'SALA 02 / VISUALIZACIÓN', CELL * 12, CELL * 1.7, 'rgba(223, 240, 255, .3)', 8, 0);
    this.floorLabel(ctx, 'MIRA · RECUERDA · IMAGINA', CELL * 8, CELL * 19.6, 'rgba(223, 240, 255, .2)', 8, 0);
  };

  Room2.prototype.drawUnder = function (ctx, game) {
    var p = this.def.palette;
    var CELL = game.CELL;
    var show = game.state === 'preview' || this.routeFade > 0 || game.hasPower('map');
    var alpha = game.state === 'preview' ? 0.9 : game.hasPower('map') ? 0.75 : (this.routeFade / 800) * 0.5;

    if (show) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.setLineDash([5, 8]);
      ctx.beginPath();
      this.route.forEach(function (pt, i) {
        var x = (pt.x + 0.5) * CELL;
        var y = (pt.y + 0.5) * CELL;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
      this.route.forEach(function (pt) {
        ctx.beginPath();
        ctx.arc((pt.x + 0.5) * CELL, (pt.y + 0.5) * CELL, 2.6, 0, TAU);
        ctx.fillStyle = p.accent;
        ctx.fill();
      });
      ctx.restore();
    }

    // Silueta de la manzana imaginada
    if (this.stage === 'silhouette') {
      ctx.save();
      ctx.globalAlpha = 0.3 + Math.sin(this.time * 0.006) * 0.12;
      ctx.translate((this.appleSpot.x + 0.5) * CELL, (this.appleSpot.y + 0.5) * CELL);
      ctx.fillStyle = 'rgba(120, 220, 255, .04)';
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 4, 12, 14, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-12, 6, 6, 7, 0.2, 0, TAU);
      ctx.ellipse(12, 6, 6, 7, -0.2, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(2, -18, 6, -20);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 0.45;
      for (var i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc((this.appleSpot.x + 0.5) * CELL - 30 + i * 13, (this.appleSpot.y + 0.5) * CELL + 28, 1.8, 0, TAU);
        ctx.fillStyle = p.accent;
        ctx.fill();
      }
      ctx.restore();
    }
  };

  Kit.rooms[1] = Room2;
})(window);
