/* Sala 6: el Guardian de los Mitos */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var roundRect = U.roundRect;
  var Kit = window.MuseoLevelKit;
  var LevelBase = Kit.Base;
  var dist = Kit.dist;
  var MYTHS = window.MuseoLevelData.myths;

  /* ==========================================================
     SALA FINAL — El Guardián de los Mitos
     ========================================================== */

  function BossLevel(def, game) {
    LevelBase.call(this, def, game);
  }
  BossLevel.prototype = Object.create(LevelBase.prototype);
  BossLevel.prototype.constructor = BossLevel;

  BossLevel.prototype.build = function () {
    this.phase = 0;
    this.mythsDefeated = 0;
    this.bubbles = [];
    this.bars = [];
    this.professions = 0;
    this.mixed = 0;
    this.defeated = false;
    this.finalSpawned = false;
    this.powerCollected = false;
    this.beginPhase(0);
  };

  BossLevel.prototype.beginPhase = function (n) {
    this.phase = n;
    this.bubbles = [];
    this.bars = [];
    this.bubbleMark = 0;
    this.items = [];
    this.professions = 0;
    this.mixed = 0;
    var self = this;

    if (n === 0) {
      this.bubble(6, 5, 'VARIAS INTELIGENCIAS', 'correct', 1000);
      this.bubble(17, 6, 'SOLO UNA', 'wrong', 520);
      this.bubble(17, 17, 'UNA SOLA PARA SIEMPRE', 'wrong', 620);
      this.setNext(this.game, 'Burbujas: 1 Varias inteligencias · 2 Solo una · 3 Una sola.');
    } else if (n === 1) {
      this.bubbles = [];
      this.bars = [
        { x: 5, y: 8, len: 5, min: 2, max: 17, dir: 1, speed: 0.0017 },
        { x: 12, y: 15, len: 6, min: 2, max: 16, dir: -1, speed: 0.0021 }
      ];
      this.bubble(20, 3, 'ESPACIO Y FORMAS', 'correct', 1100, true);
      this.bubble(4, 18, 'SOLO DIBUJAR', 'wrong', 560);
      this.bubble(19, 18, 'SOLO MAPAS', 'wrong', 660);
      this.setNext(this.game, 'Burbujas: 1 Espacio y formas · 2 Solo dibujar · 3 Solo mapas.');
    } else if (n === 2) {
      this.bubbles = [];
      this.bars = [];
      [
        { x: 4, y: 4, glyph: 'artist', label: 'Artista visual', decoy: true },
        { x: 19, y: 4, glyph: 'architect', label: 'Arquitecto/a', decoy: true },
        { x: 12, y: 4, glyph: 'engineer', label: 'Ingeniero/a', target: true },
        { x: 16, y: 4, glyph: 'designer', label: 'Diseñador/a', target: true },
        { x: 4, y: 13, glyph: 'pilot', label: 'Piloto', target: true },
        { x: 19, y: 13, glyph: 'surgeon', label: 'Cirujano/a', target: true },
        { x: 12, y: 19, glyph: 'cartographer', label: 'Cartógrafo/a', target: true },
        { x: 8, y: 19, glyph: 'athlete', label: 'Deportista', target: true }
      ].forEach(function (o) {
        self.addItem(Object.assign({ type: 'profession' }, o));
      });
      this.bubble(7, 8, 'SOLO ARTISTAS', 'wrong', 650);
      this.bubble(17, 8, 'SOLO ARQUITECTOS', 'wrong', 750);
      this.setNext(this.game, 'Mito 3 · Recoge 4 iconos: avión, cruz, engranaje, brújula, medalla o lápiz.');
    } else {
      this.bubbles = [];
      this.bars = [];
      this.bubble(4, 5, 'IMÁGENES + TEXTO', 'correct', 880);
      this.bubble(19, 5, 'EXPLICACIONES', 'correct', 980);
      this.bubble(12, 18, 'EJEMPLOS Y EXPERIENCIAS', 'correct', 930);
      this.bubble(4, 18, 'SOLO IMÁGENES', 'wrong', 540);
      this.bubble(19, 18, 'SOLO DIBUJOS', 'wrong', 600);
      this.bubble(12, 6, 'SOLO FOTOS', 'wrong', 640);
      this.setNext(this.game, 'Burbujas: 1-3 mixto · 4-6 solo imágenes.');
    }

    if (!this.powerCollected) {
      this.addItem({ type: 'powerup', power: 'shield', x: 20, y: 11, label: 'Sello de Gardner' });
    }
  };

  BossLevel.prototype.bubble = function (x, y, label, kind, speed, hidden) {
    var dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
    var dir = dirs[Math.floor(Math.random() * dirs.length)];
    this.bubbleMark = (this.bubbleMark || 0) + 1;
    this.bubbles.push({
      x: x, y: y, px: x, py: y, label: label, kind: kind, speed: speed,
      dir: dir, acc: 0, hidden: !!hidden, used: false, mark: this.bubbleMark
    });
  };

  BossLevel.prototype.update = function (game, dt) {
    LevelBase.prototype.update.call(this, game, dt);
    var self = this;

    this.bubbles.forEach(function (b) {
      if (b.used) return;
      b.acc += dt;
      while (b.acc >= b.speed) {
        b.acc -= b.speed;
        b.px = b.x;
        b.py = b.y;
        var nx = b.x + b.dir.x;
        var ny = b.y + b.dir.y;
        if (self.isWall(nx, ny)) {
          // giro de rebote: elige una dirección libre
          var options = [
            { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }
          ].filter(function (d) {
            return !self.isWall(b.x + d.x, b.y + d.y) && !(d.x === b.dir.x * -1 && d.y === b.dir.y * -1);
          });
          if (options.length) b.dir = options[Math.floor(Math.random() * options.length)];
          nx = b.x + b.dir.x;
          ny = b.y + b.dir.y;
          if (self.isWall(nx, ny)) { nx = b.x; ny = b.y; }
        }
        b.x = nx;
        b.y = ny;
      }
    });

    this.bars.forEach(function (bar) {
      bar.x += bar.dir * bar.speed * dt;
      if (bar.x < bar.min) { bar.x = bar.min; bar.dir = 1; }
      if (bar.x + bar.len > bar.max) { bar.x = bar.max - bar.len; bar.dir = -1; }
    });
  };

  BossLevel.prototype.onStep = function (game, x, y) {
    if (LevelBase.prototype.onStep.call(this, game, x, y)) return;
    var it = this.itemAt(x, y);
    if (!it) return;

    if (it.type === 'profession') {
      if (it.decoy) {
        it.taken = true;
        game.score += 0;
        game.toast(it.label + ' también puede tener inteligencia espacial. Pero no es la única.');
        game.soundClick();
        game.particles.burst((x + 0.5) * game.CELL, (y + 0.5) * game.CELL, '#d9a227', 8);
        return;
      }
      game.collect(it, { points: 200, grow: 1, sound: 'collect' });
      this.professions++;
      if (this.professions >= 4) {
        game.bossCorrect();
      } else {
        this.setNext(game, 'Mito 3 · ' + this.professions + '/4 profesiones. ¡Demuestra que no es solo arte!');
      }
    } else if (it.type === 'finalgolden') {
      game.collect(it, { points: 2500, grow: 3, sound: 'golden', flash: 'big' });
      game.winGame();
    }
  };

  BossLevel.prototype.handleBubble = function (game, bubble) {
    if (bubble.used || this.defeated) return;
    bubble.used = true;
    this.bubbles = this.bubbles.filter(function (b) { return b !== bubble; });

    if (bubble.kind === 'wrong') {
      game.hurt('Esa burbuja defiende un mito. Lee con cuidado y busca la respuesta correcta.');
      return;
    }

    if (this.phase === 3) {
      this.mixed++;
      game.float((bubble.x + 0.5) * game.CELL, (bubble.y + 0.5) * game.CELL, '¡Buena mezcla!', '#8fd3d0');
      game.particles.burst((bubble.x + 0.5) * game.CELL, (bubble.y + 0.5) * game.CELL, '#8fd3d0', 16);
      game.soundCollect();
      if (this.mixed >= 3) {
        game.bossCorrect();
      } else {
        this.setNext(game, 'Mito 4 · ' + this.mixed + '/3 · burbujas 1, 2 o 3.');
      }
      return;
    }

    game.bossCorrect();
  };

  BossLevel.prototype.checkHazards = function (game) {
    if (game.state !== 'playing') return;
    var head = game.snake.head();

    for (var i = this.bubbles.length - 1; i >= 0; i--) {
      var b = this.bubbles[i];
      if (b.used) continue;
      if (b.x === head.x && b.y === head.y) {
        if (b.hidden && dist(head.x, head.y, b.x, b.y) > 4) continue;
        this.handleBubble(game, b);
        if (game.state !== 'playing') return;
      }
    }

    if (this.bars.length) {
      for (var j = 0; j < this.bars.length; j++) {
        var bar = this.bars[j];
        if (head.y === bar.y) {
          var start = Math.round(bar.x);
          if (head.x >= start && head.x <= start + bar.len - 1) {
            game.hurt('¡Los muros dibujados del mito te alcanzaron! Busca el hueco seguro.');
            return;
          }
        }
      }
    }
  };

  BossLevel.prototype.getExtra = function () {
    return 'Mito ' + (this.phase + 1) + '/4 · Sellos rotos: ' + this.game.mythsDefeated + '/4';
  };

  BossLevel.prototype.getMiniInfo = function () {
    return { type: 'myths', phase: this.phase, defeated: this.game.mythsDefeated, professions: this.professions, mixed: this.mixed };
  };

  BossLevel.prototype.getBubbleOptions = function () {
    return MYTHS[this.phase] ? MYTHS[this.phase].options : [];
  };

  BossLevel.prototype.spawnFinal = function () {
    if (this.finalSpawned) return;
    this.finalSpawned = true;
    this.defeated = true;
    this.bubbles = [];
    this.bars = [];
    this.addItem({ type: 'finalgolden', x: 11, y: 11 });
    this.setNext(this.game, 'El Guardián se ha roto. ¡Recoge la Manzana Dorada de la Inteligencia Espacial!');
  };

  BossLevel.prototype.drawFloor = function (ctx, game) {
    var p = this.def.palette;
    var CELL = game.CELL;
    this.demoDots(ctx, 55, p.accent);

    // Suelo de mármol oscuro
    ctx.save();
    ctx.strokeStyle = 'rgba(218, 193, 138, .08)';
    ctx.lineWidth = 1.5;
    for (var i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(CELL * 12, CELL * 12, CELL * (1.5 + i * 1.3), 0, TAU);
      ctx.stroke();
    }
    ctx.restore();

    // Arcos del museo
    ctx.save();
    ctx.strokeStyle = 'rgba(224, 182, 75, .12)';
    ctx.lineWidth = 3;
    for (var a = 0; a < 5; a++) {
      ctx.beginPath();
      ctx.arc(CELL * 2 + a * CELL * 5, CELL * 23, CELL * 2.4, Math.PI, TAU);
      ctx.stroke();
    }
    ctx.restore();

    this.floorLabel(ctx, 'SALA DE LOS MITOS', CELL * 12, CELL * 22.4, 'rgba(240, 226, 194, .28)', 12, 0);
    this.floorLabel(ctx, 'LA INTELIGENCIA ESPACIAL ES PARA TODAS LAS PERSONAS', CELL * 12, CELL * 1.7, 'rgba(240, 226, 194, .2)', 10, 0);

    if (this.defeated) {
      var luz = ctx.createRadialGradient(CELL * 11.5, CELL * 11.5, 30, CELL * 11.5, CELL * 11.5, 460);
      luz.addColorStop(0, 'rgba(255, 240, 182, .42)');
      luz.addColorStop(0.55, 'rgba(255, 226, 150, .16)');
      luz.addColorStop(1, 'rgba(255, 226, 150, 0)');
      ctx.fillStyle = luz;
      ctx.fillRect(0, 0, game.W, game.H);
    }
  };

  BossLevel.prototype.drawOver = function (ctx, game) {
    if (!this.defeated) return;
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(0, 0, game.W, game.H);
    ctx.restore();
  };

  BossLevel.prototype.drawUnder = function (ctx, game) {
    var CELL = game.CELL;
    var p = this.def.palette;
    var cx = CELL * 12;
    var cy = CELL * 4.7;

    ctx.save();
    ctx.globalAlpha = this.defeated ? 0.15 : 0.36;
    ctx.translate(cx, cy);

    // Sombra del Guardián: un signo de interrogación con ojos
    var grad = ctx.createRadialGradient(0, 0, 20, 0, 0, 160);
    grad.addColorStop(0, 'rgba(76, 55, 108, .95)');
    grad.addColorStop(0.7, 'rgba(48, 34, 74, .7)');
    grad.addColorStop(1, 'rgba(20, 15, 35, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 150, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = 'rgba(224, 182, 75, .65)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-45, -35);
    ctx.bezierCurveTo(-55, -95, 45, -105, 48, -50);
    ctx.bezierCurveTo(50, -22, 12, -12, 12, 22);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, 44);
    ctx.lineTo(12, 54);
    ctx.stroke();

    // Ojos del Guardián (solo quedan mientras no esté derrotado)
    if (!this.defeated) {
      [-1, 1].forEach(function (s) {
        ctx.beginPath();
        ctx.ellipse(12 + s * 22, -52, 11, 6.5, 0, 0, TAU);
        ctx.fillStyle = '#f0c75e';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(12 + s * 22, -52, 3.4, 0, TAU);
        ctx.fillStyle = '#1a1426';
        ctx.fill();
      });
    }

    // Sellos de los mitos
    for (var i = 0; i < 4; i++) {
      var broken = i < game.mythsDefeated;
      ctx.save();
      ctx.translate(-105 + i * 70, 92);
      ctx.rotate((i - 1.5) * 0.08);
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, TAU);
      ctx.fillStyle = broken ? 'rgba(255, 111, 94, .15)' : 'rgba(243, 198, 94, .12)';
      ctx.fill();
      ctx.strokeStyle = broken ? 'rgba(255, 111, 94, .4)' : 'rgba(243, 198, 94, .7)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = broken ? 'rgba(255, 111, 94, .6)' : 'rgba(243, 198, 94, .9)';
      ctx.font = '500 13px "Cascadia Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(broken ? '×' : String(i + 1), 0, 1);
      ctx.restore();
    }

    ctx.restore();

    // Trozos de papel del Guardián roto
    if (this.defeated) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      for (var d = 0; d < 22; d++) {
        var ang = d / 22 * TAU;
        var rad = 120 + (d % 5) * 22;
        ctx.save();
        ctx.translate(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.65);
        ctx.rotate(ang + d);
        ctx.fillStyle = d % 2 ? '#6c598d' : '#e0b64b';
        ctx.fillRect(-5, -3, 10, 6);
        ctx.restore();
      }
      ctx.restore();
    }
  };

  BossLevel.prototype.bubbleMainCell = function (b) {
    return { x: b.x, y: b.y };
  };

  BossLevel.prototype.drawHazards = function (ctx, game) {
    var CELL = game.CELL;
    var self = this;

    // Muros de mito que se mueven
    this.bars.forEach(function (bar, idx) {
      var x = bar.x * CELL;
      var y = bar.y * CELL;
      var w = bar.len * CELL;
      ctx.save();
      ctx.fillStyle = 'rgba(18, 12, 18, .94)';
      ctx.strokeStyle = 'rgba(255, 111, 94, .6)';
      ctx.lineWidth = 1.2;
      roundRect(ctx, x + 2, y + 2, w - 4, CELL - 4, 3);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 111, 94, .2)';
      ctx.lineWidth = 1;
      for (var k = 8; k < w - 8; k += 12) {
        ctx.beginPath();
        ctx.moveTo(x + k, y + 7);
        ctx.lineTo(x + k + 6, y + CELL - 7);
        ctx.moveTo(x + k + 6, y + 7);
        ctx.lineTo(x + k, y + CELL - 7);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255, 154, 139, .65)';
      ctx.font = '500 7px "Cascadia Mono", Consolas, monospace';
      ctx.textAlign = 'right';
      ctx.fillText('MITO', x + w - 8, y + 11);
      ctx.restore();
    });

    // Burbujas de respuestas
    this.bubbles.forEach(function (b) {
      if (b.used) return;
      var t = Math.min(1, b.acc / b.speed);
      var bx = (b.px + (b.x - b.px) * t + 0.5) * CELL;
      var by = (b.py + (b.y - b.py) * t + 0.5) * CELL;
      var alpha = 1;

      if (b.hidden) {
        var d = dist(game.snake.head().x, game.snake.head().y, b.x, b.y);
        alpha = d <= 4 ? 1 : 0.2;
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(bx, by);
      var bob = Math.sin(self.time * 0.004 + b.x) * 2;
      ctx.translate(0, bob);
      ctx.rotate(Math.sin(self.time * 0.0015 + b.y) * 0.04);


      // módulo de respuesta
      ctx.beginPath();
      ctx.ellipse(0, 0, 35, 30, 0, 0, TAU);
      ctx.fillStyle = b.hidden && alpha < 0.5 ? 'rgba(8, 18, 16, .35)' : 'rgba(4, 12, 10, .95)';
      ctx.strokeStyle = 'rgba(242, 181, 68, .55)';
      ctx.lineWidth = 1.2;
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(-8, -8, 22, 13, -0.5, 0, TAU);
      ctx.fillStyle = 'rgba(255, 255, 255, .035)';
      ctx.fill();

      // rabo
      ctx.beginPath();
      ctx.moveTo(-14, 24);
      ctx.lineTo(-22, 37);
      ctx.lineTo(-3, 28);
      ctx.closePath();
      ctx.fillStyle = 'rgba(4, 12, 10, .95)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(242, 181, 68, .4)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // cinta superior neutra
      ctx.save();
      ctx.fillStyle = 'rgba(242, 181, 68, .7)';
      ctx.fillRect(-16, -33, 32, 2);
      ctx.restore();

      // texto
      ctx.fillStyle = '#edf6f1';
      ctx.font = '500 9px "Cascadia Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var words = b.label.split(' ');
      var lines = [];
      var line = '';
      for (var i = 0; i < words.length; i++) {
        var test = line ? line + ' ' + words[i] : words[i];
        if (ctx.measureText(test).width > 58 && line) {
          lines.push(line);
          line = words[i];
        } else line = test;
      }
      if (line) lines.push(line);
      if (lines.length > 4) lines = lines.slice(0, 4);
      var startY = -(lines.length - 1) * 5.6;
      lines.forEach(function (l, i2) {
        ctx.fillText(l, 0, startY + i2 * 11.2 + 1);
      });

      // número grande
      ctx.beginPath();
      ctx.arc(29, -25, 10, 0, TAU);
      ctx.fillStyle = 'rgba(4, 12, 10, .98)';
      ctx.strokeStyle = '#f2b544';
      ctx.lineWidth = 1.2;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f2b544';
      ctx.font = '600 12px "Cascadia Mono", Consolas, monospace';
      ctx.fillText(String(b.mark || '?'), 29, -24);

      ctx.restore();
    });
  };

  Kit.rooms[5] = BossLevel;
})(window);
