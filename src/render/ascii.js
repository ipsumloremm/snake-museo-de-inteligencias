/* Vista ASCII y pantalla de reposo */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var MuseoGame = window.MuseoGame;
  var POWER_META = window.MuseoData.POWER_META;
  var ASCII_MOTIFS = window.MuseoData.ASCII_MOTIFS;

  function asciiItemSprite(it) {
    var color = 'rgba(157,255,192,.95)';
    var lines;
    switch (it.type) {
      case 'apple':
        color = it.tone === 'green' ? '#9dffb0' : it.tone === 'gold' ? '#ffd166' : '#ff7b6b';
        lines = ['.-.', '(*)', "'-'"];
        break;
      case 'golden':
      case 'framedapple':
      case 'finalgolden':
        color = '#ffd166';
        lines = ['\\|/', '-$-', '/|\\'];
        break;
      case 'key':
        color = '#ffd166';
        lines = [' _ ', '|K|', ' ~ '];
        break;
      case 'marker':
        color = '#ffd166';
        lines = [' ^ ', '/|\\', ' | '];
        break;
      case 'piece':
        color = '#e8b45a';
        lines = ['[+]', ' | ', '   '];
        break;
      case 'gate':
        color = '#7dffe1';
        lines = it.shape === 'circle' ? ['.-.', '(O)', "'-'"] :
          it.shape === 'triangle' ? [' ^ ', '/A\\', '---'] : ['###', '#G#', '###'];
        break;
      case 'profession':
        color = '#7dffe1';
        lines = ['.-.', '(&)', "'-'"];
        break;
      case 'notebook':
        color = '#8fd3ff';
        lines = [' __ ', '|N |', '|__|'];
        break;
      case 'avion':
        color = '#8fd3ff';
        lines = [' ^ ', '<A>', ' v '];
        break;
      case 'powerup':
        color = POWER_META[it.power] ? POWER_META[it.power].color : '#63dcc2';
        lines = ['.-.', '|P|', "'-'"];
        break;
      default:
        lines = [' ? '];
    }
    return { lines: lines, color: color };
  }

  MuseoGame.prototype.drawAscii = function (ctx, now) {
    var SUB = 2;
    var cols = 24 * SUB;
    var rows = 24 * SUB;
    var step = this.W / cols;
    var level = this.level;
    var pal = this.palette();
    var accent = pal.accent;
    var alt = pal.accent2;
    var MONO = '"Cascadia Mono", "Consolas", monospace';
    var snakeMap = {};
    var dirs = {};

    this.snake.cells.forEach(function (c, i) {
      var prev = this.snake.cells[i - 1] || c;
      var next = this.snake.cells[i + 1] || c;
      var horizontal = (prev.y === c.y && next.y === c.y) || prev.x !== c.x;
      snakeMap[c.x + ',' + c.y] = { i: i, horizontal: horizontal, head: i === 0, tail: i === this.snake.cells.length - 1 };
      if (i === 0) dirs.head = this.snake.dir;
    }, this);

    function wallAt(x, y) {
      if (x < 0 || y < 0 || x >= 24 || y >= 24) return true;
      return x === 0 || y === 0 || x === 23 || y === 23 || level.walls.has(x + ',' + y);
    }

    ctx.save();
    ctx.fillStyle = '#020604';
    ctx.fillRect(0, 0, this.W, this.H);

    var glow = ctx.createRadialGradient(360, 336, 30, 360, 360, 520);
    glow.addColorStop(0, 'rgba(32, 122, 82, .22)');
    glow.addColorStop(0.6, 'rgba(8, 44, 30, .1)');
    glow.addColorStop(1, 'rgba(0, 0, 0, .55)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.W, this.H);

    // Marca de agua ASCII de la sala
    ctx.save();
    var motif = ASCII_MOTIFS[this.levelIndex] || ASCII_MOTIFS[0];
    var motifColors = [accent, alt, '#ffd166', '#8fd3ff', '#ff7b6b', alt];
    ctx.globalAlpha = 0.16;
    ctx.font = '24px ' + MONO;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var motifTop = 352 - (motif.lines.length - 1) * 15;
    motif.lines.forEach(function (line, i) {
      ctx.fillStyle = motifColors[i % motifColors.length];
      ctx.fillText(line, 360, motifTop + i * 30);
    });
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Rejilla ASCII de alta resolución: 48 x 48 caracteres
    for (var gy = 0; gy < 24; gy++) {
      for (var gx = 0; gx < 24; gx++) {
        var key = gx + ',' + gy;
        var wall = wallAt(gx, gy);
        var border = gx === 0 || gy === 0 || gx === 23 || gy === 23;
        var isDoor = level.door && level.door.x === gx && level.door.y === gy;
        var snake = snakeMap[key];

        // La serpiente se dibuja después, con un glifo limpio por celda.
        if (snake) continue;

        for (var v = 0; v < SUB; v++) {
          for (var u = 0; u < SUB; u++) {
            var ch = '';
            var color = '#7dffb0';
            var alpha = 1;
            var size = 12;
            var glowOn = false;

            if (wall) {
              if (border) {
                ch = (gx + gy) % 5 === 0 ? '▓' : '█';
                color = accent;
                alpha = 0.34 + ((gx + gy) % 3) * 0.05;
                size = 12;
              } else {
                var lw = wallAt(gx - 1, gy);
                var rw = wallAt(gx + 1, gy);
                var uw = wallAt(gx, gy - 1);
                var dw = wallAt(gx, gy + 1);
                if (lw && rw && uw && dw) ch = '╬';
                else if (lw && rw && !uw && !dw) ch = '═';
                else if (uw && dw && !lw && !rw) ch = '║';
                else if (rw && dw) ch = '╔';
                else if (lw && dw) ch = '╗';
                else if (rw && uw) ch = '╚';
                else if (lw && uw) ch = '╝';
                else if (uw || dw) ch = '║';
                else ch = '═';
                color = accent;
                alpha = v === 0 ? 0.6 : 0.42;
                size = 12;
              }
            } else if (isDoor) {
              ch = u === 0 ? '[' : ']';
              color = level.door.open ? '#ffd166' : '#8fd3ff';
              alpha = level.door.open ? 0.95 : 0.7;
              size = 14;
              glowOn = true;
            } else {
              var h = (gx * 73 + gy * 151 + u * 17 + v * 29 + gx * gy * 7) % 100;
              var floorChars = ['.', '.', ':', '·', ',', "'", '`', ';', '+', ' ', ' ', '.'];
              ch = floorChars[h % floorChars.length];
              if (h < 8) { color = accent; alpha = 0.36; }
              else if (h < 18) { color = '#8fd3ff'; alpha = 0.24; }
              else if (h < 52) { color = '#7dffb0'; alpha = 0.16 + (h % 4) * 0.02; }
              else if (h < 74) { color = '#7dffb0'; alpha = 0.1; }
              else ch = ' ';
            }

            if (!ch || ch === ' ') continue;

            ctx.globalAlpha = alpha;
            ctx.fillStyle = color;
            ctx.font = size + 'px ' + MONO;
            if (glowOn) {
            } else {
            }
            ctx.fillText(ch, (gx * SUB + u + 0.5) * step, (gy * SUB + v + 0.58) * step);
          }
        }
      }
    }
    ctx.globalAlpha = 1;

    // Serpiente: líneas de caja limpias, un glifo por celda
    var snakeCells = this.snake.cells;
    var snakeCount = snakeCells.length;
    var maskGlyph = function (mask) {
      if (mask === 3) return '═';
      if (mask === 12) return '║';
      if (mask === 10) return '╔';
      if (mask === 9) return '╗';
      if (mask === 6) return '╚';
      if (mask === 5) return '╝';
      return '╬';
    };
    for (var ci = 0; ci < snakeCount; ci++) {
      var sc = snakeCells[ci];
      var scx = (sc.x + 0.5) * this.CELL;
      var scy = (sc.y + 0.5) * this.CELL;
      var sch, ssize, scolor, salpha, sglow;
      if (ci === 0) {
        sch = '@';
        ssize = 23;
        scolor = '#f2fff8';
        salpha = 1;
        sglow = 18;
      } else if (ci === snakeCount - 1) {
        sch = '~';
        ssize = 19;
        scolor = alt;
        salpha = 0.72;
        sglow = 8;
      } else {
        var sp = snakeCells[ci - 1];
        var sn = snakeCells[ci + 1];
        var pm = 0, nm = 0;
        if (sp.x < sc.x) pm |= 1; else if (sp.x > sc.x) pm |= 2;
        if (sp.y < sc.y) pm |= 4; else if (sp.y > sc.y) pm |= 8;
        if (sn.x < sc.x) nm |= 1; else if (sn.x > sc.x) nm |= 2;
        if (sn.y < sc.y) nm |= 4; else if (sn.y > sc.y) nm |= 8;
        sch = maskGlyph(pm | nm);
        ssize = 21;
        scolor = alt;
        salpha = 0.96 - Math.min(0.4, ci * 0.028);
        sglow = 10;
      }
      ctx.save();
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = scolor;
      ctx.fillRect(scx - this.CELL / 2 + 3, scy - this.CELL / 2 + 3, this.CELL - 6, this.CELL - 6);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = salpha;
      ctx.fillStyle = scolor;
      ctx.font = ssize + 'px ' + MONO;
      ctx.fillText(sch, scx, scy + 1);
      ctx.restore();
    }

    // Flecha de dirección de la cabeza
    if (dirs.head) {
      var head = this.snake.head();
      var arrow = { up: '^', down: 'v', left: '<', right: '>' };
      var glyphArrow = arrow[this.snake.dir.y === -1 ? 'up' : this.snake.dir.y === 1 ? 'down' : this.snake.dir.x < 0 ? 'left' : 'right'];
      if (glyphArrow) {
        ctx.save();
        ctx.font = '11px ' + MONO;
        ctx.fillStyle = '#eafff2';
        ctx.globalAlpha = 0.9;
        var ax = (head.x + 0.5 + this.snake.dir.x * 0.72) * this.CELL;
        var ay = (head.y + 0.5 + this.snake.dir.y * 0.72) * this.CELL;
        ctx.fillText(glyphArrow, ax, ay + 1);
        ctx.restore();
      }
    }

    // Objetos con sprites ASCII detallados
    level.items.forEach(function (it) {
      if (it.taken) return;
      var sprite = asciiItemSprite(it);
      var cx = (it.x + 0.5) * SUB;
      var cy = (it.y + 0.5) * SUB;
      ctx.save();
      ctx.fillStyle = sprite.color;
      ctx.font = '12px ' + MONO;
      sprite.lines.forEach(function (line, row) {
        for (var col = 0; col < line.length; col++) {
          var ch = line.charAt(col);
          if (ch === ' ') continue;
          var px = (cx + col - (line.length - 1) / 2 + 0.5) * step;
          var py = (cy + row - (sprite.lines.length - 1) / 2 + 0.62) * step;
          ctx.fillText(ch, px, py);
        }
      });
      ctx.restore();
    });

    // Scanlines CRT
    ctx.fillStyle = 'rgba(0, 0, 0, .2)';
    for (var line = 0; line < 720; line += 3) {
      ctx.fillRect(0, line, 720, 1);
    }

    // Barrido luminoso descendente
    var scanY = (now * 0.055) % 760 - 20;
    var scan = ctx.createLinearGradient(0, scanY - 26, 0, scanY + 26);
    scan.addColorStop(0, 'rgba(125, 255, 176, 0)');
    scan.addColorStop(0.5, 'rgba(125, 255, 176, .06)');
    scan.addColorStop(1, 'rgba(125, 255, 176, 0)');
    ctx.fillStyle = scan;
    ctx.fillRect(0, scanY - 26, 720, 52);

    // Bandas de glitch
    var glitchColors = ['rgba(255,209,102,.5)', 'rgba(143,211,255,.45)', 'rgba(255,123,107,.4)', 'rgba(157,255,192,.4)'];
    for (var g = 0; g < 4; g++) {
      var gy2 = ((now * 0.05 + g * 173) % 700) + 10;
      var gh = 2 + (g % 3);
      ctx.fillStyle = glitchColors[g % glitchColors.length];
      ctx.globalAlpha = 0.06;
      ctx.fillRect(0, gy2, 720, gh);
    }
    ctx.globalAlpha = 1;

    // Marco y cabecera técnica
    ctx.strokeStyle = 'rgba(125,255,176,.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(6.5, 6.5, 707, 707);
    ctx.strokeStyle = 'rgba(125,255,176,.14)';
    ctx.strokeRect(11.5, 11.5, 697, 697);

    ctx.fillStyle = 'rgba(2, 8, 5, .86)';
    ctx.fillRect(8, 8, 704, 17);
    ctx.fillRect(8, 695, 704, 17);

    ctx.font = '8px ' + MONO;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accent;
    ctx.textAlign = 'left';
    ctx.fillText('MUSEO//ARCHIVO 06', 16, 17);
    ctx.textAlign = 'center';
    ctx.fillStyle = alt;
    ctx.fillText('SALA ' + String(this.levelIndex + 1).padStart(2, '0') + ' · ' + String(level.def.navTitle || level.def.kicker).toUpperCase(), 360, 17);
    ctx.textAlign = 'right';
    ctx.fillStyle = accent;
    ctx.fillText('PUNTOS ' + String(this.score).padStart(6, '0'), 704, 17);

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(125,255,176,.7)';
    var lifeStr = '';
    for (var lf = 0; lf < Math.max(0, this.lives); lf++) lifeStr += '♦';
    ctx.fillText('VIDAS ' + lifeStr, 16, 703);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(125,255,176,.5)';
    ctx.fillText('ASCII 48x48 · CRT · SIGNAL 0x06', 360, 703);
    ctx.textAlign = 'right';
    ctx.fillStyle = Math.floor(now / 420) % 2 === 0 ? 'rgba(125,255,176,.9)' : 'rgba(125,255,176,.35)';
    ctx.fillText('● REC', 704, 703);

    // Caracteres perdidos en los bordes
    ctx.textAlign = 'left';
    for (var q = 0; q < 9; q++) {
      var qx = (q * 137 + Math.floor(now / 90) * 13) % 680 + 20;
      var qy = 30 + (q * 97) % 640;
      ctx.fillStyle = glitchColors[q % glitchColors.length];
      ctx.globalAlpha = 0.4;
      ctx.fillText(String.fromCharCode(33 + (q * 7 + Math.floor(now / 120)) % 80), qx, qy);
    }
    ctx.globalAlpha = 1;

    // Viñeta CRT
    var vig = ctx.createRadialGradient(360, 360, 220, 360, 360, 540);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.75, 'rgba(0,0,0,.14)');
    vig.addColorStop(1, 'rgba(0,0,0,.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, 720, 720);

    // Parpadeo del fósforo
    ctx.fillStyle = 'rgba(6, 26, 16,' + (0.02 + 0.03 * (0.5 + 0.5 * Math.sin(now * 0.018))) + ')';
    ctx.fillRect(0, 0, 720, 720);

    ctx.restore();
  };

  MuseoGame.prototype.drawIdle = function (ctx, now) {
    ctx.save();
    ctx.fillStyle = '#050d0a';
    ctx.fillRect(0, 0, this.W, this.H);

    var g = ctx.createRadialGradient(360, 330, 40, 360, 360, 520);
    g.addColorStop(0, 'rgba(39, 92, 72, .18)');
    g.addColorStop(1, 'rgba(0, 0, 0, .55)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.W, this.H);

    ctx.strokeStyle = 'rgba(143, 190, 167, .045)';
    ctx.lineWidth = 1;
    for (var i = 0; i <= 24; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 30, 0);
      ctx.lineTo(i * 30, 720);
      ctx.moveTo(0, i * 30);
      ctx.lineTo(720, i * 30);
      ctx.stroke();
    }

    ctx.globalAlpha = 0.08;
    ctx.strokeStyle = '#f2b544';
    ctx.lineWidth = 1;
    [120, 190, 260].forEach(function (r) {
      ctx.beginPath();
      ctx.arc(360, 360, r, 0, TAU);
      ctx.stroke();
    });
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = '#f2b544';
    ctx.font = '200 220px "Bahnschrift", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('06', 360, 370);
    ctx.restore();
  };
})(window);
