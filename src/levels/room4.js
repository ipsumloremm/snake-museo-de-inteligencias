/* Sala 4: planos y luz */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var roundRect = U.roundRect;
  var Kit = window.MuseoLevelKit;
  var LevelBase = Kit.Base;
  var key = Kit.key;

  /* ==========================================================
     SALA 4 — Frank Lloyd Wright: plano, llaves y luz
     ========================================================== */

  function Room4(def, game) {
    LevelBase.call(this, def, game);
  }
  Room4.prototype = Object.create(LevelBase.prototype);
  Room4.prototype.constructor = Room4;

  Room4.prototype.build = function () {
    var self = this;
    this.nextIndex = 1;
    this.lightTimer = 0;
    this.lightOn = true;
    this.goldenSpawned = false;
    this.darkCells = [];
    for (var y = 4; y <= 19; y++) {
      this.darkCells.push(key(11, y));
      this.darkCells.push(key(12, y));
    }

    [
      { x: 5, y: 9, order: 1, room: 'sala' },
      { x: 18, y: 8, order: 2, room: 'cocina' },
      { x: 8, y: 18, order: 3, room: 'dormitorio' },
      { x: 21, y: 20, order: 4, room: 'jardín' }
    ].forEach(function (k) {
      self.addItem({ type: 'key', x: k.x, y: k.y, order: k.order, label: 'Llave ' + k.order, room: k.room });
    });

    this.addItem({ type: 'powerup', power: 'light', x: 21, y: 8, label: 'Luz de Wright' });

    this.setNext(this.game, 'Llave 1/4: sala de estar.');
  };

  Room4.prototype.isDark = function (x, y) {
    return this.darkCells.indexOf(key(x, y)) !== -1;
  };

  Room4.prototype.onStep = function (game, x, y) {
    if (LevelBase.prototype.onStep.call(this, game, x, y)) return;

    if (this.isDark(x, y) && !this.lightOn) {
      var prev = game.snake.prev && game.snake.prev[0];
      var wasDark = prev ? this.isDark(prev.x, prev.y) : false;
      if (!wasDark) {
        game.hurt('El pasillo estaba oscuro. Cruza solo cuando la luz de la ventana esté encendida.');
        return;
      }
    }

    var it = this.itemAt(x, y);
    if (it && it.type === 'key') {
      if (it.order !== this.nextIndex) {
        game.hurt('Las llaves se recogen en el orden del plano: sala, cocina, dormitorio y jardín.');
        return;
      }
      game.collect(it, { points: 150, grow: 1, sound: 'collect' });
      this.nextIndex++;
      if (this.nextIndex > 4) {
        this.spawnGolden(game);
      } else {
        var names = ['', 'sala de estar', 'cocina', 'dormitorio', 'jardín'];
        this.setNext(game, 'Llave ' + this.nextIndex + '/4: ' + names[this.nextIndex] + '.');
      }
    } else if (it && it.type === 'golden') {
      game.collect(it, { points: 500, grow: 2, sound: 'golden', flash: 'big' });
      this.setNext(game, 'La puerta del jardín está abierta. ¡Sal al exterior!');
      this.openDoor(game);
    }
  };

  Room4.prototype.spawnGolden = function (game) {
    if (this.goldenSpawned) return;
    this.goldenSpawned = true;
    this.addItem({ type: 'golden', x: 11, y: 14 });
    this.setNext(game, '¡Las cuatro llaves! La manzana dorada está en el pasillo central.');
    game.toast('La casa se abre. La manzana dorada espera en el pasillo.');
    game.soundDoor();
  };

  Room4.prototype.update = function (game, dt) {
    LevelBase.prototype.update.call(this, game, dt);
    if (game.hasPower('light')) {
      this.lightOn = true;
      this.lightWarn = false;
      this.lightTimer = 0;
      return;
    }
    this.lightTimer += dt;
    var cycle = 9500;
    var t = this.lightTimer % cycle;
    this.lightOn = t < 6000;
    this.lightWarn = this.lightOn && t > 5200;
  };

  Room4.prototype.getExtra = function () {
    if (this.lightOn) {
      return this.lightWarn
        ? 'Ventana: la luz se apagará pronto'
        : 'Ventana: luz encendida · pasillo seguro';
    }
    return 'Ventana: luz apagada · no entres al pasillo';
  };

  Room4.prototype.getMiniInfo = function () {
    return { type: 'plan', next: this.nextIndex, lightOn: this.lightOn };
  };

  Room4.prototype.drawFloor = function (ctx, game) {
    var p = this.def.palette;
    var CELL = game.CELL;
    this.demoDots(ctx, 28, p.accent);

    var rooms = [
      { x: 4, y: 4, w: 6, h: 7, tint: 'rgba(217, 185, 110, .045)', label: 'SALA DE ESTAR' },
      { x: 14, y: 4, w: 6, h: 7, tint: 'rgba(217, 185, 110, .03)', label: 'COCINA' },
      { x: 4, y: 12, w: 6, h: 8, tint: 'rgba(127, 212, 180, .035)', label: 'DORMITORIO' },
      { x: 14, y: 12, w: 6, h: 4, tint: 'rgba(127, 212, 180, .05)', label: 'BAÑO' },
      { x: 14, y: 17, w: 6, h: 3, tint: 'rgba(217, 185, 110, .025)', label: 'ESTUDIO' },
      { x: 21, y: 4, w: 2, h: 18, tint: 'rgba(127, 212, 180, .04)', label: '' },
      { x: 1, y: 21, w: 22, h: 2, tint: 'rgba(127, 212, 180, .05)', label: 'JARDÍN' }
    ];
    rooms.forEach(function (r) {
      ctx.save();
      ctx.fillStyle = r.tint;
      ctx.fillRect(CELL * r.x, CELL * r.y, CELL * r.w, CELL * r.h);
      if (r.label) {
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = 'rgba(237, 243, 232, .7)';
        ctx.font = '500 7.5px "Cascadia Mono", Consolas, monospace';
        ctx.textAlign = 'center';
        if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '1.2px';
        ctx.fillText(r.label, CELL * (r.x + r.w / 2), CELL * (r.y + 0.75));
      }
      ctx.restore();
    });

    ctx.save();
    ctx.strokeStyle = 'rgba(127, 212, 180, .22)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    ctx.strokeRect(CELL * 2.5, CELL * 2.5, CELL * 19, CELL * 19);
    ctx.restore();

    this.floorLabel(ctx, 'PLANO / CASA', CELL * 12, CELL * 22.55, 'rgba(217, 185, 110, .4)', 8, 0);
  };

  Room4.prototype.drawUnder = function (ctx, game) {
    var CELL = game.CELL;
    // Ventana
    ctx.save();
    ctx.translate(CELL * 3.15, CELL * 6.2);
    ctx.fillStyle = 'rgba(4, 12, 9, .9)';
    ctx.strokeStyle = this.lightOn ? 'rgba(217, 185, 110, .85)' : 'rgba(255, 255, 255, .18)';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-9, -32, 18, 64);
    ctx.strokeRect(-9, -32, 18, 64);
    ctx.fillStyle = this.lightOn ? 'rgba(255, 229, 160, .2)' : 'rgba(255, 255, 255, .03)';
    ctx.fillRect(-5, -27, 10, 54);
    ctx.strokeStyle = 'rgba(217, 185, 110, .4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(5, 0);
    ctx.moveTo(0, -27);
    ctx.lineTo(0, 27);
    ctx.stroke();
    ctx.restore();

    if (this.lightOn) {
      ctx.save();
      var grad = ctx.createLinearGradient(CELL * 3, CELL * 6, CELL * 15, CELL * 10);
      grad.addColorStop(0, 'rgba(255, 236, 166, .16)');
      grad.addColorStop(1, 'rgba(255, 236, 166, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(CELL * 3.2, CELL * 4.2);
      ctx.lineTo(CELL * 14, CELL * 1.5);
      ctx.lineTo(CELL * 14, CELL * 16);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    this.floorLabel(ctx, 'VENTANA', CELL * 5.1, CELL * 3.65, 'rgba(217, 185, 110, .45)', 7, 0);

    if (!this.lightOn) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, .45)';
      ctx.fillRect(CELL * 11, CELL * 4, CELL * 2, CELL * 16);
      ctx.strokeStyle = 'rgba(255, 111, 94, .25)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.strokeRect(CELL * 11 + 1, CELL * 4 + 1, CELL * 2 - 2, CELL * 16 - 2);
      ctx.restore();
      ctx.save();
      ctx.fillStyle = 'rgba(255, 154, 139, .7)';
      ctx.font = '500 7px "Cascadia Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ESPERA', CELL * 12, CELL * 6);
      ctx.restore();
    } else {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 236, 166, .07)';
      ctx.fillRect(CELL * 11, CELL * 4, CELL * 2, CELL * 16);
      ctx.restore();
    }

    // Plano de bolsillo
    var px = CELL * 15.1;
    var py = CELL * 1.2;
    ctx.save();
    ctx.translate(px, py);
    ctx.fillStyle = 'rgba(3, 10, 8, .9)';
    ctx.strokeStyle = 'rgba(217, 185, 110, .5)';
    ctx.lineWidth = 1;
    roundRect(ctx, 0, 0, CELL * 6.6, CELL * 3.3, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(217, 185, 110, .8)';
    ctx.font = '500 7px "Cascadia Mono", Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('PLANO / LLAVES', 7, 12);

    var mx = 8, my = 20, mw = CELL * 6.6 - 16, mh = 50;
    ctx.strokeStyle = 'rgba(217, 185, 110, .28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(mx, my, mw, mh);
    ctx.beginPath();
    ctx.moveTo(mx + mw * 0.62, my);
    ctx.lineTo(mx + mw * 0.62, my + mh);
    ctx.moveTo(mx, my + mh * 0.55);
    ctx.lineTo(mx + mw * 0.62, my + mh * 0.55);
    ctx.moveTo(mx + mw * 0.62, my + mh * 0.6);
    ctx.lineTo(mx + mw, my + mh * 0.6);
    ctx.stroke();
    var nums = [[mx + mw * 0.3, my + mh * 0.28], [mx + mw * 0.82, my + mh * 0.28], [mx + mw * 0.3, my + mh * 0.8], [mx + mw * 0.82, my + mh * 0.85]];
    nums.forEach(function (n, i) {
      var done = i + 1 < this.nextIndex;
      var cur = i + 1 === this.nextIndex;
      ctx.beginPath();
      ctx.arc(n[0], n[1], 6, 0, TAU);
      ctx.fillStyle = done ? 'rgba(127, 212, 180, .85)' : (cur ? 'rgba(217, 185, 110, .9)' : 'rgba(255, 255, 255, .06)');
      ctx.fill();
      ctx.strokeStyle = 'rgba(217, 185, 110, .5)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = done || cur ? '#04100c' : 'rgba(237, 243, 232, .5)';
      ctx.font = '600 7px "Cascadia Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), n[0], n[1] + 0.5);
    }, this);
    ctx.restore();
  };

  Kit.rooms[3] = Room4;
})(window);
