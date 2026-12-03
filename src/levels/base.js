/* Base comun de las salas */
(function (window) {
  'use strict';



  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    var words = String(text).split(' ');
    var line = '';
    var lines = [];
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    lines.forEach(function (l, idx) {
      ctx.fillText(l, x, y + idx * lineHeight);
    });
    return lines.length;
  }

  function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

  function key(x, y) { return x + ',' + y; }

  /* ==========================================================
     Base de las salas
     ========================================================== */

  var created = 0;

  function LevelBase(def, game) {
    this.id = ++created;
    this.def = def;
    this.game = game;
    this.walls = new Set();
    this.items = [];
    this.bubbles = [];
    this.bars = [];
    this.gears = [];
    this.time = 0;
    this.routeFade = 0;
    this.hudNext = '';
    this.door = def.door ? { x: def.door.x, y: def.door.y, open: false } : null;
    this.buildWalls();
    this.build();
  }

  LevelBase.prototype.key = key;

  LevelBase.prototype.addWall = function (x, y) {
    if (x >= 1 && x <= 22 && y >= 1 && y <= 22) this.walls.add(key(x, y));
  };

  LevelBase.prototype.addWallRect = function (x1, y1, x2, y2) {
    for (var y = y1; y <= y2; y++) {
      for (var x = x1; x <= x2; x++) this.addWall(x, y);
    }
  };

  LevelBase.prototype.buildWalls = function () {
    var self = this;
    (this.def.walls || []).forEach(function (r) {
      self.addWallRect(r[0], r[1], r[2], r[3]);
    });
  };

  LevelBase.prototype.build = function () {};

  LevelBase.prototype.isWall = function (x, y) {
    if (x < 1 || x > 22 || y < 1 || y > 22) return true;
    if (this.walls.has(key(x, y))) return true;
    if (this.door && !this.door.open && this.door.x === x && this.door.y === y) return true;
    return false;
  };

  LevelBase.prototype.isHazard = function (x, y) {
    return false;
  };

  LevelBase.prototype.addItem = function (obj) {
    obj.taken = false;
    this.items.push(obj);
    return obj;
  };

  LevelBase.prototype.itemAt = function (x, y) {
    for (var i = 0; i < this.items.length; i++) {
      var it = this.items[i];
      if (!it.taken && it.x === x && it.y === y) return it;
    }
    return null;
  };

  LevelBase.prototype.onStep = function (game, x, y) {
    if (this.door && this.door.open && this.door.x === x && this.door.y === y) {
      game.completeRoom();
      return true;
    }
    var it = this.itemAt(x, y);
    if (it && it.type === 'powerup') {
      if (game.autoPilot) return false;
      this.powerCollected = true;
      game.collect(it, { points: 250, grow: 1, flash: 'big' });
      return true;
    }
    return false;
  };

  LevelBase.prototype.update = function (game, dt) {
    this.time += dt;
    if (this.routeFade > 0) this.routeFade = Math.max(0, this.routeFade - dt);
  };

  LevelBase.prototype.checkHazards = function () {};

  LevelBase.prototype.setNext = function (game, text) {
    this.hudNext = text;
    game.nextText = text;
  };

  LevelBase.prototype.openDoor = function (game) {
    if (!this.door || this.door.open) return;
    this.door.open = true;
    game.onDoorOpened();
  };

  LevelBase.prototype.getExtra = function () { return ''; };

  LevelBase.prototype.getMiniInfo = function () { return null; };

  LevelBase.prototype.getBubbleOptions = function () { return []; };

  LevelBase.prototype.drawFloor = function () {};
  LevelBase.prototype.drawUnder = function () {};
  LevelBase.prototype.drawHazards = function () {};
  LevelBase.prototype.drawOver = function () {};

  /* Utilidad de dibujo: etiquetas técnicas sobre el suelo */
  LevelBase.prototype.floorLabel = function (ctx, text, x, y, color, size, rot) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.font = '500 ' + (size || 10) + 'px "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = color || this.def.palette.soft;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var label = String(text).toUpperCase();
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '1.5px';
    ctx.fillText(label, 0, 0);
    ctx.restore();
  };

  LevelBase.prototype.demoDots = function (ctx, count, color) {
    // marcas técnicas tenues, no confeti de papel
    ctx.save();
    for (var i = 0; i < count; i++) {
      var x = ((i * 137 + 41) % 690) + 15;
      var y = ((i * 89 + 67) % 690) + 15;
      ctx.globalAlpha = 0.1 + (i % 4) * 0.025;
      ctx.fillStyle = i % 3 === 0 ? (color || this.def.palette.accent) : this.def.palette.soft;
      if (i % 4 === 0) {
        ctx.fillRect(x, y, 3, 1);
      } else {
        ctx.fillRect(x, y, 1, 3);
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  };

  window.MuseoLevelKit = { Base: LevelBase, rooms: [], key: key, dist: dist, wrapText: wrapText };
})(window);
