/* Sala 3: perspectiva */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var Kit = window.MuseoLevelKit;
  var LevelBase = Kit.Base;

  /* ==========================================================
     SALA 3 — Leonardo da Vinci: perspectiva y engranajes
     ========================================================== */

  function Room3(def, game) {
    LevelBase.call(this, def, game);
  }
  Room3.prototype = Object.create(LevelBase.prototype);
  Room3.prototype.constructor = Room3;

  Room3.prototype.build = function () {
    var self = this;
    this.nextIndex = 1;
    this.assembled = 0;
    this.appleSpawned = false;
    this.notebooks = 0;
    this.notebooksTotal = 3;
    this.avionReady = false;
    this.avionSpawned = false;
    this.avionFailed = false;

    // Engranajes: su centro es un obstáculo y sus aspas son peligrosas.
    this.gears = [
      { x: 6, y: 11, index: 0, timer: 0, speed: 1550, radius: 15, dir: 1 },
      { x: 17, y: 9, index: 2, timer: 600, speed: 1750, radius: 15, dir: -1 }
    ];
    this.gears.forEach(function (g) {
      self.addWall(g.x, g.y);
    });

    [
      { x: 3, y: 3, order: 1 },
      { x: 20, y: 3, order: 2 },
      { x: 3, y: 20, order: 3 },
      { x: 20, y: 20, order: 4 },
      { x: 11, y: 21, order: 5 }
    ].forEach(function (o) {
      self.addItem({ type: 'piece', x: o.x, y: o.y, order: o.order, label: 'Pieza ' + o.order });
    });

    this.addItem({ type: 'powerup', power: 'gear', x: 12, y: 13, label: 'Compás de Leonardo' });

    [
      { x: 12, y: 19 },
      { x: 3, y: 10 },
      { x: 20, y: 10 }
    ].forEach(function (o, i) {
      self.addItem({ type: 'notebook', x: o.x, y: o.y, label: 'Cuaderno ' + (i + 1) });
    });

    this.setNext(this.game, 'Pieza 1/5 · Cuadernos 0/3. Recoge las piezas y los cuadernos de Leonardo.');
  };

  Room3.prototype.gearArms = function (gear) {
    var arms = [];
    var idx = ((gear.index % 8) + 8) % 8;
    [idx, idx + 4].forEach(function (n) {
      var a = n / 8 * TAU;
      arms.push({
        x: gear.x + Math.round(Math.cos(a)),
        y: gear.y + Math.round(Math.sin(a)),
        angle: a
      });
    });
    return arms;
  };

  Room3.prototype.onStep = function (game, x, y) {
    if (LevelBase.prototype.onStep.call(this, game, x, y)) return;
    var it = this.itemAt(x, y);

    if (it && it.type === 'notebook') {
      game.collect(it, { points: 80, grow: 1, sound: 'collect' });
      this.notebooks++;
      if (this.notebooks >= this.notebooksTotal && !this.avionReady) {
        this.spawnAvion(game);
      } else {
        this.setNext(game, 'Cuadernos ' + this.notebooks + '/' + this.notebooksTotal + ' · Pieza ' + this.nextIndex + '/5.');
        game.toast('Cuaderno ' + this.notebooks + '/' + this.notebooksTotal + ' recuperado. El Avión está más cerca.');
      }
      return;
    }

    if (it && it.type === 'avion') {
      it.taken = true;
      game.score += 200;
      game.particles.burst((it.x + 0.5) * game.CELL, (it.y + 0.5) * game.CELL, '#8fd3ff', 26);
      game.floats.push({ x: (it.x + 0.5) * game.CELL, y: (it.y + 0.5) * game.CELL - 10, text: '+200', life: 1000, max: 1000, color: '#8fd3ff' });
      game.ui.wordBurst('AVIÓN', 'is-power');
      game.ui.updateHUD(game);
      game.openAvionQuiz();
      return;
    }

    if (it && it.type === 'piece') {
      if (game.autoPilot && it.order !== this.nextIndex) return;
      if (it.order !== this.nextIndex) {
        game.hurt('Las piezas del cuaderno deben recogerse en orden.');
        return;
      }
      game.collect(it, { points: 150, grow: 1, sound: 'collect' });
      this.assembled = it.order;
      this.nextIndex++;
      if (this.nextIndex > 5) {
        this.spawnApple(game);
      } else {
        this.setNext(game, 'Pieza ' + this.assembled + '/5 · Cuadernos ' + this.notebooks + '/3. Busca la pieza ' + this.nextIndex + '.' + (this.avionReady ? ' Avión listo.' : ''));
        game.toast('El dibujo de la máquina voladora va tomando forma…');
      }
    } else if (it && it.type === 'framedapple') {
      game.collect(it, { points: 500, grow: 2, sound: 'golden', flash: 'big' });
      this.setNext(game, 'La manzana enmarcada es tuya. La puerta se ha abierto.');
      this.openDoor(game);
    }
  };

  Room3.prototype.spawnAvion = function (game) {
    if (this.avionSpawned) return;
    this.avionSpawned = true;
    this.avionReady = true;
    this.addItem({ type: 'avion', x: 12, y: 10, label: 'Avión' });
    this.setNext(game, 'Avión listo: recógelo y responde la pregunta de validación.');
    game.toast('Tres cuadernos recuperados. El Avión espera en el centro del cuaderno.');
    game.soundDoor();
  };

  Room3.prototype.spawnApple = function (game) {
    if (this.appleSpawned) return;
    this.appleSpawned = true;
    this.addItem({ type: 'framedapple', x: 12, y: 2 });
    this.setNext(game, '¡El dibujo está completo! Llega a la manzana enmarcada en el fondo en perspectiva.');
    game.toast('¡La máquina voladora está terminada! Sigue el pasillo en perspectiva.');
    game.soundDoor();
  };

  Room3.prototype.update = function (game, dt) {
    LevelBase.prototype.update.call(this, game, dt);
    if (game.hasPower('gear')) return;
    this.gears.forEach(function (g) {
      g.timer += dt;
      if (g.timer >= g.speed) {
        g.timer -= g.speed;
        g.index = (g.index + g.dir + 8) % 8;
      }
    });
  };

  Room3.prototype.isHazard = function (x, y) {
    for (var i = 0; i < this.gears.length; i++) {
      var arms = this.gearArms(this.gears[i]);
      for (var j = 0; j < arms.length; j++) {
        if (arms[j].x === x && arms[j].y === y) return true;
      }
    }
    return false;
  };

  Room3.prototype.checkHazards = function (game) {
    var head = game.snake.head();
    if (this.isHazard(head.x, head.y)) {
      game.hurt('¡Un engranaje del cuaderno! Esquiva sus aspas giratorias.');
    }
  };

  Room3.prototype.getMiniInfo = function () {
    return { type: 'pieces', next: this.nextIndex, assembled: this.assembled, notebooks: this.notebooks, notebooksTotal: this.notebooksTotal, avionReady: this.avionReady };
  };

  Room3.prototype.drawFloor = function (ctx, game) {
    var p = this.def.palette;
    var CELL = game.CELL;
    this.demoDots(ctx, 30, p.accent);

    // Líneas de perspectiva hacia el fondo
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 180, 90, .12)';
    ctx.lineWidth = 1;
    var vx = CELL * 12.5;
    var vy = CELL * 2.5;
    for (var i = 0; i < 13; i++) {
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(CELL * (i * 2), CELL * 23);
      ctx.stroke();
    }
    for (var j = 1; j < 9; j++) {
      var y = vy + (CELL * 23 - vy) * (j / 9);
      ctx.beginPath();
      ctx.moveTo(CELL, y);
      ctx.lineTo(CELL * 23, y);
      ctx.stroke();
    }
    ctx.restore();

    // Anotaciones de cuaderno técnico
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(CELL * 8.2, CELL * 8.4, 25, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(CELL * 8.2, CELL * 8.4, 14, 0.2, 2.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(CELL * 9.4, CELL * 17.2);
    ctx.quadraticCurveTo(CELL * 11.8, CELL * 14.4, CELL * 14.7, CELL * 17.2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(CELL * 4, CELL * 2.6);
    ctx.quadraticCurveTo(CELL * 8, CELL * 1.2, CELL * 11.5, CELL * 4.4);
    ctx.quadraticCurveTo(CELL * 8, CELL * 5.6, CELL * 4, CELL * 2.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(CELL * 20, CELL * 2.6);
    ctx.quadraticCurveTo(CELL * 16, CELL * 1.2, CELL * 12.5, CELL * 4.4);
    ctx.quadraticCurveTo(CELL * 16, CELL * 5.6, CELL * 20, CELL * 2.6);
    ctx.stroke();
    ctx.restore();

    this.floorLabel(ctx, 'CUADERNO / LEONARDO', CELL * 12, CELL * 22.5, 'rgba(232, 180, 90, .3)', 8, 0);
    this.floorLabel(ctx, 'PERSPECTIVA', CELL * 12, CELL * 6.3, 'rgba(241, 231, 211, .25)', 8, 0);
  };

  Room3.prototype.drawUnder = function (ctx, game) {
    var CELL = game.CELL;
    if (this.appleSpawned) {
      ctx.save();
      var grad = ctx.createLinearGradient(0, CELL * 2, 0, CELL * 9);
      grad.addColorStop(0, 'rgba(232, 180, 90, .09)');
      grad.addColorStop(1, 'rgba(232, 180, 90, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(CELL * 9, CELL * 2, CELL * 6, CELL * 7);
      ctx.restore();
    }

    if (this.assembled > 0) {
      ctx.save();
      ctx.globalAlpha = 0.1 + this.assembled * 0.055;
      ctx.strokeStyle = this.def.palette.accent;
      ctx.lineWidth = 1.2;
      ctx.translate(game.W / 2, game.CELL * 13);
      ctx.beginPath();
      ctx.moveTo(-150, 40);
      ctx.quadraticCurveTo(-80, -60, 0, 0);
      ctx.quadraticCurveTo(80, -60, 150, 40);
      ctx.stroke();
      if (this.assembled > 1) {
        ctx.beginPath();
        ctx.moveTo(-130, 40);
        ctx.lineTo(-30, 6);
        ctx.lineTo(0, 22);
        ctx.lineTo(30, 6);
        ctx.lineTo(130, 40);
        ctx.stroke();
      }
      if (this.assembled > 2) {
        ctx.beginPath();
        ctx.arc(0, 12, 22, 0, TAU);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(0, 48);
        ctx.stroke();
      }
      if (this.assembled > 3) {
        for (var i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 34, 28);
          ctx.lineTo(i * 34 + 18, 56);
          ctx.stroke();
        }
      }
      if (this.assembled > 4) {
        ctx.beginPath();
        ctx.moveTo(-150, 40);
        ctx.lineTo(-120, 80);
        ctx.moveTo(150, 40);
        ctx.lineTo(120, 80);
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  Room3.prototype.drawHazards = function (ctx, game) {
    var CELL = game.CELL;
    var frozen = game.hasPower('gear');
    this.gears.forEach(function (g) {
      var cx = (g.x + 0.5) * CELL;
      var cy = (g.y + 0.5) * CELL;
      var warn = !frozen && g.timer > g.speed - 420;
      var angle = g.index / 8 * TAU;

      ctx.save();
      ctx.translate(cx, cy);

      ctx.globalAlpha = 0.4;
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(3, 4, 22, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.rotate(angle * 0.5);
      ctx.fillStyle = frozen ? 'rgba(99, 220, 194, .16)' : (warn ? 'rgba(255, 111, 94, .2)' : 'rgba(232, 180, 90, .1)');
      ctx.strokeStyle = frozen ? '#63dcc2' : (warn ? '#ff6f5e' : '#e8b45a');
      ctx.lineWidth = 1.2;
      for (var i = 0; i < 10; i++) {
        var a = i / 10 * TAU;
        ctx.save();
        ctx.rotate(a);
        ctx.fillRect(-3.5, -26, 7, 8);
        ctx.strokeRect(-3.5, -26, 7, 8);
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate(angle);
      ctx.strokeStyle = frozen ? '#63dcc2' : (warn ? '#ff8b7d' : '#e8b45a');
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      for (var s = 0; s < 2; s++) {
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(40, 0);
        ctx.stroke();
        ctx.rotate(Math.PI);
      }
      ctx.restore();

      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, TAU);
      ctx.fillStyle = frozen ? '#bffcf0' : (warn ? '#ffb3a8' : '#f6d79a');
      ctx.strokeStyle = '#0b0905';
      ctx.lineWidth = 1.2;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  };

  Kit.rooms[2] = Room3;
})(window);
