/* Serpiente: posicion y movimiento */
(function (window) {
  'use strict';



  var DIRS = {
    up: { x: 0, y: -1, angle: -Math.PI / 2 },
    down: { x: 0, y: 1, angle: Math.PI / 2 },
    left: { x: -1, y: 0, angle: Math.PI },
    right: { x: 1, y: 0, angle: 0 }
  };

  function MuseoSnake() {
    this.cells = [];
    this.prev = [];
    this.dir = DIRS.up;
    this.queue = [];
    this.grow = 0;
    this.deathFlash = 0;
  }

  MuseoSnake.prototype.reset = function (x, y, dirName, length) {
    var dir = DIRS[dirName] || DIRS.up;
    this.cells = [];
    for (var i = 0; i < (length || 3); i++) {
      this.cells.push({ x: x - dir.x * i, y: y - dir.y * i });
    }
    this.prev = this.cells.map(function (c) { return { x: c.x, y: c.y }; });
    this.dir = dir;
    this.queue = [];
    this.grow = 0;
    this.deathFlash = 0;
  };

  MuseoSnake.prototype.head = function () {
    return this.cells[0] || { x: 0, y: 0 };
  };

  MuseoSnake.prototype.setDirection = function (dirName) {
    var nd = DIRS[dirName];
    if (!nd) return false;
    var last = this.queue.length ? this.queue[this.queue.length - 1] : this.dir;
    if (nd.x === -last.x && nd.y === -last.y) return false;
    if (nd.x === last.x && nd.y === last.y) return false;
    if (this.queue.length < 2) {
      this.queue.push(nd);
      return true;
    }
    return false;
  };

  MuseoSnake.prototype.nextDirection = function () {
    if (this.queue.length) this.dir = this.queue.shift();
    return this.dir;
  };

  MuseoSnake.prototype.nextCell = function () {
    return { x: this.head().x + this.dir.x, y: this.head().y + this.dir.y };
  };

  MuseoSnake.prototype.hitsSelf = function (cell) {
    var limit = this.grow > 0 ? this.cells.length : this.cells.length - 1;
    for (var i = 0; i < limit; i++) {
      if (this.cells[i].x === cell.x && this.cells[i].y === cell.y) return true;
    }
    return false;
  };

  MuseoSnake.prototype.advance = function (cell) {
    this.prev = this.cells.map(function (c) { return { x: c.x, y: c.y }; });
    this.cells.unshift({ x: cell.x, y: cell.y });
    if (this.grow > 0) {
      this.grow--;
    } else {
      this.cells.pop();
    }
  };

  MuseoSnake.prototype.addGrow = function (n) {
    this.grow += Math.max(0, n == null ? 1 : n);
  };

  MuseoSnake.prototype.pointsAt = function (t, cellSize) {
    var points = [];
    var prev = this.prev;
    var cells = this.cells;
    for (var i = 0; i < cells.length; i++) {
      var p = prev[Math.min(i, prev.length - 1)] || cells[i];
      var cx = (p.x + (cells[i].x - p.x) * t + 0.5) * cellSize;
      var cy = (p.y + (cells[i].y - p.y) * t + 0.5) * cellSize;
      points.push({ x: cx, y: cy });
    }
    return points;
  };

  window.MuseoSnake = MuseoSnake;
  window.MuseoDIRS = DIRS;
})(window);
