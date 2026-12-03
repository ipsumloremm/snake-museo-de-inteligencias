/* Sala 5: vida diaria */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var roundRect = U.roundRect;
  var Kit = window.MuseoLevelKit;
  var LevelBase = Kit.Base;

  /* ==========================================================
     SALA 5 — Vida diaria: mapa, compuertas y profesiones
     ========================================================== */

  function Room5(def, game) {
    LevelBase.call(this, def, game);
  }
  Room5.prototype = Object.create(LevelBase.prototype);
  Room5.prototype.constructor = Room5;

  Room5.prototype.build = function () {
    this.phase = 0;
    this.phaseProgress = 0;
    this.appleSpawned = false;
    this.spawnPhase0();
  };

  Room5.prototype.spawnPhase0 = function () {
    var self = this;
    this.phase = 0;
    this.phaseProgress = 0;
    this.clearItems();
    [
      { x: 3, y: 6, order: 1 },
      { x: 20, y: 6, order: 2 },
      { x: 20, y: 18, order: 3 },
      { x: 3, y: 18, order: 4 }
    ].forEach(function (o) {
      self.addItem({ type: 'marker', x: o.x, y: o.y, order: o.order, label: 'Destino ' + o.order });
    });
    this.addItem({ type: 'powerup', power: 'compass', x: 12, y: 16, label: 'Brújula del museo' });
    this.setNext(this.game, 'Fase 1/3 · Mapa: destino 1/4.');
  };

  Room5.prototype.spawnPhase1 = function () {
    this.phase = 1;
    this.phaseProgress = 0;
    this.clearItems();
    this.addItem({ type: 'gate', shape: 'circle', order: 1, x: 8, y: 8, label: 'Círculo' });
    this.addItem({ type: 'gate', shape: 'triangle', order: 2, x: 16, y: 8, label: 'Triángulo' });
    this.addItem({ type: 'gate', shape: 'square', order: 3, x: 12, y: 13, label: 'Cuadrado' });
    this.setNext(this.game, 'Fase 2/3 · Compuertas: entra en el círculo.');
  };

  Room5.prototype.spawnPhase2 = function () {
    this.phase = 2;
    this.phaseProgress = 0;
    this.clearItems();
    [
      { x: 4, y: 11, order: 1, glyph: 'pilot', label: 'Piloto o pilota' },
      { x: 19, y: 11, order: 2, glyph: 'surgeon', label: 'Cirujano o cirujana' },
      { x: 12, y: 4, order: 3, glyph: 'engineer', label: 'Ingeniero o ingeniera' },
      { x: 12, y: 18, order: 4, glyph: 'cartographer', label: 'Cartógrafo o cartógrafa' }
    ].forEach(function (o) {
      this.addItem({ type: 'profession', x: o.x, y: o.y, order: o.order, glyph: o.glyph, label: o.label });
    }, this);
    this.setNext(this.game, 'Fase 3/3 · Profesiones: piloto (1/4).');
  };

  Room5.prototype.clearItems = function () {
    var kept = null;
    for (var i = 0; i < this.items.length; i++) {
      if (this.items[i].type === 'powerup' && !this.items[i].taken) kept = this.items[i];
    }
    this.items = [];
    if (kept) this.items.push(kept);
  };

  Room5.prototype.onStep = function (game, x, y) {
    if (LevelBase.prototype.onStep.call(this, game, x, y)) return;
    var it = this.itemAt(x, y);
    if (!it) return;

    if (it.type === 'marker') {
      if (it.order !== this.phaseProgress + 1) {
        game.hurt('El mapa marca un orden: 1, 2, 3 y 4.');
        return;
      }
      game.collect(it, { points: 120, grow: 1, sound: 'collect' });
      this.phaseProgress++;
      if (this.phaseProgress >= 4) {
        game.phaseChange('¡Mapa completado! Aparecen las compuertas de formas.');
        this.spawnPhase1();
      } else {
        this.setNext(game, 'Fase 1/3 · Mapa: destino ' + (this.phaseProgress + 1) + '/4.');
      }
    } else if (it.type === 'gate') {
      if (it.order !== this.phaseProgress + 1) {
        game.hurt('Esa compuerta no toca ahora. Sigue la secuencia: círculo, triángulo y cuadrado.');
        return;
      }
      game.collect(it, { points: 150, grow: 1, sound: 'collect' });
      this.phaseProgress++;
      if (this.phaseProgress >= 3) {
        game.phaseChange('¡Compuertas superadas! Ahora, las profesiones.');
        this.spawnPhase2();
      } else {
        var names = ['', 'círculo', 'triángulo', 'cuadrado'];
        this.setNext(game, 'Fase 2/3 · Compuertas: ' + names[this.phaseProgress + 1] + '.');
      }
    } else if (it.type === 'profession') {
      if (it.order !== this.phaseProgress + 1) {
        game.hurt('Sigue la secuencia de profesiones que marca la pared del museo.');
        return;
      }
      game.collect(it, { points: 180, grow: 1, sound: 'collect' });
      this.phaseProgress++;
      if (this.phaseProgress >= 4) {
        this.spawnApple(game);
      } else {
        var labels = ['', 'piloto', 'cirujano', 'ingeniero', 'cartógrafo'];
        this.setNext(game, 'Fase 3/3 · Profesiones: ' + labels[this.phaseProgress + 1] + ' (' + (this.phaseProgress + 1) + '/4).');
      }
    } else if (it.type === 'golden') {
      game.collect(it, { points: 600, grow: 2, sound: 'golden', flash: 'big' });
      this.setNext(game, '¡La puerta al Guardián está abierta! Cruza la salida.');
      this.openDoor(game);
    }
  };

  Room5.prototype.spawnApple = function (game) {
    if (this.appleSpawned) return;
    this.appleSpawned = true;
    this.addItem({ type: 'golden', x: 11, y: 11 });
    this.setNext(game, '¡Las tres fases están superadas! La manzana está en el centro.');
    game.toast('La inteligencia espacial está en la vida diaria. ¡La manzana apareció!');
    game.soundDoor();
  };

  Room5.prototype.getExtra = function () {
    if (this.phase === 0) return 'Fase 1 · Mapa en orden';
    if (this.phase === 1) return 'Fase 2 · Compuertas de formas';
    return 'Fase 3 · Profesiones';
  };

  Room5.prototype.getMiniInfo = function () {
    return { type: 'phases', phase: this.phase, progress: this.phaseProgress };
  };

  Room5.prototype.drawFloor = function (ctx, game) {
    var p = this.def.palette;
    var CELL = game.CELL;
    this.demoDots(ctx, 28, p.accent);

    // Rutas del mapa
    ctx.save();
    ctx.strokeStyle = 'rgba(98, 224, 209, .17)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(CELL * 2, CELL * 13);
    ctx.bezierCurveTo(CELL * 7, CELL * 9, CELL * 9, CELL * 17, CELL * 14, CELL * 12);
    ctx.bezierCurveTo(CELL * 18, CELL * 8, CELL * 19, CELL * 14, CELL * 22, CELL * 10);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(98, 224, 209, .55)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 9]);
    ctx.stroke();
    ctx.restore();

    // Rosa de los vientos
    ctx.save();
    ctx.translate(CELL * 18.5, CELL * 15.4);
    ctx.globalAlpha = 0.24;
    ctx.strokeStyle = p.accent2;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, TAU);
    ctx.stroke();
    for (var i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate(i / 8 * TAU);
      ctx.beginPath();
      ctx.moveTo(0, -36);
      ctx.lineTo(4, -44);
      ctx.lineTo(-4, -44);
      ctx.closePath();
      ctx.fillStyle = p.accent2;
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = p.accent2;
    ctx.font = '500 8px "Cascadia Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('N', 0, -48);
    ctx.restore();

    // Piezas de rompecabezas
    ctx.save();
    ctx.globalAlpha = 0.09;
    ctx.fillStyle = p.accent;
    [[CELL * 7.5, CELL * 10.5], [CELL * 15.6, CELL * 18.2], [CELL * 4.5, CELL * 14.4]].forEach(function (pt) {
      roundRect(ctx, pt[0] - 15, pt[1] - 15, 30, 30, 4);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(pt[0] + 15, pt[1], 7, 0, TAU);
      ctx.fill();
    });
    ctx.restore();

    this.floorLabel(ctx, 'SALA 05 / VIDA DIARIA', CELL * 12, CELL * 1.6, 'rgba(234, 245, 243, .28)', 8, 0);
    this.floorLabel(ctx, 'MAPA · ROMPECABEZAS · OFICIOS', CELL * 12, CELL * 22.55, 'rgba(98, 224, 209, .3)', 8, 0);
  };

  Room5.prototype.drawUnder = function (ctx, game) {
    var CELL = game.CELL;
    var p = this.def.palette;

    ctx.save();
    ctx.translate(CELL * 1.3, CELL * 1.5);
    ctx.fillStyle = 'rgba(3, 10, 8, .9)';
    ctx.strokeStyle = 'rgba(98, 224, 209, .45)';
    ctx.lineWidth = 1;
    roundRect(ctx, 0, 0, CELL * 6.2, CELL * 3.8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(98, 224, 209, .8)';
    ctx.font = '500 7px "Cascadia Mono", Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('MAPA / BOLSILLO', 7, 13);
    var pts = [[CELL * 0.9, CELL * 1.8], [CELL * 4.8, CELL * 1.7], [CELL * 4.9, CELL * 3.1], [CELL * 1.1, CELL * 3.0]];
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = 'rgba(98, 224, 209, .5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    pts.forEach(function (pt, i) {
      if (i === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    pts.forEach(function (pt, i) {
      var done = this.phase > 0 || i + 1 < this.phaseProgress + 1;
      var cur = this.phase === 0 && i + 1 === this.phaseProgress + 1;
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 7.5, 0, TAU);
      ctx.fillStyle = done ? 'rgba(98, 224, 209, .85)' : (cur ? 'rgba(243, 198, 94, .9)' : 'rgba(255, 255, 255, .06)');
      ctx.fill();
      ctx.strokeStyle = 'rgba(98, 224, 209, .4)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = done || cur ? '#04100c' : 'rgba(234, 245, 243, .45)';
      ctx.font = '600 7px "Cascadia Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), pt[0], pt[1] + 0.5);
    }, this);
    ctx.restore();
  };

  Kit.rooms[4] = Room5;
})(window);
