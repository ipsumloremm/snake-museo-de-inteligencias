/* Avion de Leonardo: ruta automatica */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var MuseoGame = window.MuseoGame;

  MuseoGame.prototype.activateAvion = function () {
    this.activatePower('avion');
    this.autoPilot = { path: [], target: null, timer: 0 };
    this.spawnGrace = 1000000;
    this.progress = 1;
    this.snake.queue = [];
    this.nextText = 'Avión en vuelo: recogiendo el resto del cuaderno y la manzana…';
    this.ui.updateHUD(this);
    this.startAscii('AVIÓN / RUTA AUTOMÁTICA');
    this.ui.toast('Avión activado · recogerá las piezas restantes y la manzana enmarcada.', 'good');
  };

  MuseoGame.prototype.findPath = function (start, target) {
    if (!start || !target) return [];
    var startKey = start.x + ',' + start.y;
    var targetKey = target.x + ',' + target.y;
    if (startKey === targetKey) return [];
    var queue = [{ x: start.x, y: start.y }];
    var seen = {};
    var prev = {};
    seen[startKey] = true;
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (queue.length) {
      var c = queue.shift();
      for (var i = 0; i < dirs.length; i++) {
        var nx = c.x + dirs[i][0];
        var ny = c.y + dirs[i][1];
        var k = nx + ',' + ny;
        if (seen[k]) continue;
        if (this.level.isWall(nx, ny)) continue;
        seen[k] = true;
        prev[k] = c;
        if (k === targetKey) {
          var path = [];
          var cur = { x: nx, y: ny };
          while (cur.x + ',' + cur.y !== startKey) {
            path.push(cur);
            cur = prev[cur.x + ',' + cur.y];
            if (!cur) return [];
          }
          path.reverse();
          return path;
        }
        queue.push({ x: nx, y: ny });
      }
    }
    return [];
  };

  MuseoGame.prototype.planAutoTarget = function () {
    if (!this.autoPilot || !this.level) return;
    var target = null;
    var pieces = this.level.items.filter(function (it) { return !it.taken && it.type === 'piece'; }).sort(function (a, b) { return a.order - b.order; });
    if (pieces.length) target = pieces[0];
    if (!target) {
      target = this.level.items.filter(function (it) { return !it.taken && it.type === 'framedapple'; })[0] || null;
    }
    if (!target && this.level.door && this.level.door.open) target = this.level.door;
    if (!target) {
      this.autoPilot = null;
      this.ui.toast('El Avión no encuentra más objetivos. La sala queda en tus manos.', 'info');
      return;
    }
    var head = this.snake.head();
    if (head.x === target.x && head.y === target.y) {
      this.level.onStep(this, target.x, target.y);
      if (this.autoPilot) this.autoPilot.path = [];
      return;
    }
    var path = this.findPath(head, target);
    if (!path.length) {
      this.autoPilot = null;
      this.ui.toast('El Avión no encuentra una ruta segura. Continúa tú.', 'info');
      return;
    }
    this.autoPilot.target = target;
    this.autoPilot.path = path;
  };

  MuseoGame.prototype.updateAutoPilot = function (dt) {
    if (!this.autoPilot) return;
    var ap = this.autoPilot;
    ap.timer += dt;
    var interval = 16;
    var guard = 0;
    while (ap.timer >= interval && this.state === 'playing' && guard < 18) {
      ap.timer -= interval;
      if (!ap.path.length) this.planAutoTarget();
      if (!this.autoPilot || !ap.path.length) return;
      var cell = ap.path.shift();
      var head = this.snake.head();
      var dx = cell.x - head.x;
      var dy = cell.y - head.y;
      this.snake.dir = { x: dx, y: dy, angle: Math.atan2(dy, dx) };
      this.snake.advance(cell);
      this.progress = 1;
      this.level.onStep(this, cell.x, cell.y);
      if (guard % 2 === 0) {
        this.particles.burst((cell.x + 0.5) * this.CELL, (cell.y + 0.5) * this.CELL, '#8fd3ff', 5);
      }
      guard++;
      if (this.state !== 'playing') {
        this.autoPilot = null;
        return;
      }
    }
  };

  MuseoGame.prototype.drawAutoPath = function (ctx, now) {
    if (!this.autoPilot || !this.autoPilot.path.length) return;
    var CELL = this.CELL;
    var head = this.snake.head();
    ctx.save();
    ctx.strokeStyle = '#8fd3ff';
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 7]);
    ctx.lineDashOffset = -(now * 0.03) % 12;
    ctx.beginPath();
    ctx.moveTo((head.x + 0.5) * CELL, (head.y + 0.5) * CELL);
    this.autoPilot.path.forEach(function (c) {
      ctx.lineTo((c.x + 0.5) * CELL, (c.y + 0.5) * CELL);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    var last = this.autoPilot.path[this.autoPilot.path.length - 1];
    if (last) {
      ctx.beginPath();
      ctx.arc((last.x + 0.5) * CELL, (last.y + 0.5) * CELL, 11, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = '#8fd3ff';
      ctx.font = '12px "Cascadia Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✈', (last.x + 0.5) * CELL, (last.y + 0.5) * CELL);
    }
    ctx.restore();
  };
})(window);
