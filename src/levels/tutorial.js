/* Sala de practica: cada mecanica se aprende haciendola, sin perder vidas. */
(function (window) {
  'use strict';

  var Kit = window.MuseoLevelKit;
  var LevelBase = Kit.Base;
  var TAU = Math.PI * 2;

  var DEF = {
    navTitle: 'Aprende jugando',
    title: 'Aprende jugando',
    kicker: 'TUTORIAL',
    plaque: 'Aquí no se pierden vidas.',
    objective: 'Sigue las flechas.',
    palette: window.MuseoLevelData.defs[0].palette,
    start: { x: 6, y: 16, dir: 'up', length: 3 },
    door: { x: 22, y: 12 },
    walls: []
  };

  var STEPS = [
    {
      title: 'Muévete', hint: 'Ve hasta el círculo.',
      setup: function (level) { level.setGoal(6, 9); }
    },
    {
      title: 'Gira', hint: 'Cambia de dirección para llegar.',
      setup: function (level) { level.setGoal(15, 9); }
    },
    {
      title: 'Come', hint: 'Recoge la manzana: creces.',
      setup: function (level) {
        level.place({ type: 'apple', tone: 'red', size: 'm', label: 'manzana', right: true }, 15, 16);
      }
    },
    {
      title: 'Sigue el orden', hint: 'Primero la 1, luego la 2 y la 3.',
      setup: function (level) {
        level.nextIndex = 1;
        [[9, 16], [9, 6], [17, 6]].forEach(function (c, i) {
          level.place({ type: 'apple', tone: ['red', 'green', 'gold'][i], size: 'm', order: i + 1, label: 'manzana ' + (i + 1) }, c[0], c[1]);
        });
      }
    },
    {
      title: 'Rodea el muro', hint: 'Chocar quita una vida. Aquí no.',
      setup: function (level) { level.buildPracticeWall(); }
    },
    {
      title: 'Usa un poder', hint: 'Los objetos brillantes te ayudan.',
      setup: function (level) {
        level.place({ type: 'powerup', power: 'lens', label: 'Lente de observación', right: true }, 6, 6);
      }
    },
    {
      title: 'Responde', hint: 'Come la LLAVE, no la manzana.',
      setup: function (level) {
        level.place({ type: 'key', label: 'llave', right: true }, 16, 17);
        level.place({ type: 'apple', tone: 'green', size: 'm', label: 'manzana', wrong: true }, 7, 17);
      }
    },
    {
      title: 'Sal por la puerta', hint: 'Misión cumplida: cruza la salida.',
      setup: function (level, game) {
        level.openDoor(game);
        level.goal = { x: level.door.x, y: level.door.y };
      }
    }
  ];

  function Tutorial(game) {
    LevelBase.call(this, DEF, game);
    this.stepIndex = -1;
    this.waiting = true;
    this.goal = null;
    this.hint = null;
  }
  Tutorial.prototype = Object.create(LevelBase.prototype);
  Tutorial.prototype.constructor = Tutorial;
  Tutorial.prototype.total = STEPS.length;

  Tutorial.prototype.begin = function (game, index) {
    var step = STEPS[index];
    this.stepIndex = index;
    this.items = [];
    this.goal = null;
    this.nextIndex = 0;
    this.walls.clear();
    this.waiting = true;
    game.snake.queue = [];
    step.setup(this, game);
    this.setNext(game, step.hint);
    window.MuseoTutorialUI.show(step, index, STEPS.length);
    this.updateGuide(game);
  };

  Tutorial.prototype.advance = function (game) {
    game.soundDoor();
    game.particles.burst((game.snake.head().x + 0.5) * game.CELL, (game.snake.head().y + 0.5) * game.CELL, this.def.palette.accent, 24);
    this.begin(game, this.stepIndex + 1);
    window.MuseoTutorialUI.praise();
  };

  /* Casilla libre mas cercana a la deseada. */
  Tutorial.prototype.freeCell = function (x, y) {
    var self = this;
    var taken = function (cx, cy) {
      return self.isWall(cx, cy) || !!self.itemAt(cx, cy) || self.game.snake.cells.some(function (c) {
        return Math.abs(c.x - cx) + Math.abs(c.y - cy) <= 1;
      });
    };
    for (var r = 0; r < 12; r++) {
      for (var dy = -r; dy <= r; dy++) {
        for (var dx = -r; dx <= r; dx++) {
          if (!taken(x + dx, y + dy)) return { x: x + dx, y: y + dy };
        }
      }
    }
    return { x: x, y: y };
  };

  Tutorial.prototype.setGoal = function (x, y) {
    this.goal = this.freeCell(x, y);
  };

  Tutorial.prototype.place = function (item, x, y) {
    var cell = this.freeCell(x, y);
    item.x = cell.x;
    item.y = cell.y;
    this.addItem(item);
  };

  /* Muro entre la serpiente y la meta. */
  Tutorial.prototype.buildPracticeWall = function () {
    var head = this.game.snake.head();
    var side = head.x < 12 ? 1 : -1;
    var wx = head.x + side * 4;
    for (var y = head.y - 4; y <= head.y + 4; y++) this.addWall(wx, y);
    this.setGoal(head.x + side * 8, head.y);
  };

  Tutorial.prototype.target = function () {
    if (this.goal) return this.goal;
    var next = this.nextIndex;
    return this.items.filter(function (it) {
      return !it.taken && !it.wrong && (!it.order || it.order === next);
    })[0] || null;
  };

  /* Primer paso hacia la meta: se dibuja en el tablero y se ilumina en los controles. */
  Tutorial.prototype.updateGuide = function (game) {
    var snake = game.snake;
    var head = snake.head();
    var target = this.target();
    var self = this;
    var valid = function (d) {
      var cell = { x: head.x + d.x, y: head.y + d.y };
      return !(d.x === -snake.dir.x && d.y === -snake.dir.y) && !self.isWall(cell.x, cell.y) && !snake.hitsSelf(cell);
    };
    var dirs = window.MuseoDIRS;
    var names = ['up', 'right', 'down', 'left'];
    var path = target ? game.findPath(head, target) : [];
    var choices = names.filter(function (n) { return valid(dirs[n]); });
    var best = choices.filter(function (n) {
      return path.length && head.x + dirs[n].x === path[0].x && head.y + dirs[n].y === path[0].y;
    })[0];
    if (!best && target) {
      choices.sort(function (a, b) {
        var far = function (n) { return Math.abs(head.x + dirs[n].x - target.x) + Math.abs(head.y + dirs[n].y - target.y); };
        return far(a) - far(b);
      });
      best = choices[0];
    }
    this.hint = best || null;
    window.MuseoTutorialUI.setDirection(this.hint);
  };

  Tutorial.prototype.bump = function (game) {
    this.waiting = true;
    game.shake = game.reducedMotion ? 2 : 7;
    game.flashTimer = 240;
    game.flashKind = 'red';
    window.MuseoAudio.quizFail();
    game.toast('¡Bum! En una sala real perderías una vida. Elige otro camino.', 'bad');
    var head = game.snake.head();
    var self = this;
    var stuck = ['up', 'right', 'down', 'left'].every(function (n) {
      var d = window.MuseoDIRS[n];
      var cell = { x: head.x + d.x, y: head.y + d.y };
      return (d.x === -game.snake.dir.x && d.y === -game.snake.dir.y) || self.isWall(cell.x, cell.y) || game.snake.hitsSelf(cell);
    });
    if (stuck) {
      game.resetSnake();
      this.begin(game, this.stepIndex);
    } else {
      this.updateGuide(game);
    }
  };

  Tutorial.prototype.onStep = function (game, x, y) {
    if (this.door.open && x === this.door.x && y === this.door.y) {
      game.finishTutorial();
      return true;
    }
    var it = this.itemAt(x, y);
    if (it) {
      if (it.wrong || (it.order && it.order !== this.nextIndex)) {
        window.MuseoAudio.quizFail();
        game.toast(it.wrong ? 'Esa no es. Busca la llave.' : 'Todavía no: primero la ' + this.nextIndex + '.', 'bad');
      } else {
        game.collect(it, { points: 0, grow: 1 });
        if (it.order) this.nextIndex++;
        var pending = this.items.some(function (i) { return !i.taken && !i.wrong; });
        if (!pending) {
          this.advance(game);
          return true;
        }
      }
    } else if (this.goal && !this.door.open && x === this.goal.x && y === this.goal.y) {
      this.advance(game);
      return true;
    }
    this.updateGuide(game);
    return false;
  };

  /* Anillo sobre la meta y flecha delante de la cabeza. */
  Tutorial.prototype.drawOver = function (ctx, game, now) {
    var CELL = game.CELL;
    var pulse = 0.5 + 0.5 * Math.sin(now * 0.006);
    var target = this.target();
    var accent = this.def.palette.accent;
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    if (target) {
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.9 - pulse * 0.4;
      ctx.beginPath();
      ctx.arc((target.x + 0.5) * CELL, (target.y + 0.5) * CELL, 20 + pulse * 10, 0, TAU);
      ctx.stroke();
    }
    if (this.hint) {
      var d = window.MuseoDIRS[this.hint];
      var head = game.snake.head();
      var reach = 1.7 + pulse * 0.35;
      ctx.globalAlpha = this.waiting ? 1 : 0.5;
      ctx.translate((head.x + 0.5 + d.x * reach) * CELL, (head.y + 0.5 + d.y * reach) * CELL);
      ctx.rotate(Math.atan2(d.y, d.x));
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(-8, -16);
      ctx.lineTo(-8, 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  window.MuseoTutorial = Tutorial;
})(window);
