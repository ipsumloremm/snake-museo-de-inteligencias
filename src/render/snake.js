/* Dibujo de la serpiente */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var clamp = U.clamp;
  var lerp = U.lerp;
  var MuseoSnake = window.MuseoSnake;
  var LIGHT = { x: -0.55, y: -0.84 };

  function hexA(color, alpha) {
    if (!color || color.charAt(0) !== '#') return color;
    var h = color.slice(1);
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
  }

  /* Redondea las esquinas del cuerpo sin perder los centros de celda. */
  function smooth(points, passes) {
    var out = points;
    for (var pass = 0; pass < passes; pass++) {
      if (out.length < 3) break;
      var next = [{ x: out[0].x, y: out[0].y }];
      for (var i = 0; i < out.length - 1; i++) {
        var a = out[i];
        var b = out[i + 1];
        next.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 });
        next.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
      }
      next.push({ x: out[out.length - 1].x, y: out[out.length - 1].y });
      out = next;
    }
    return out;
  }

  MuseoSnake.prototype.draw = function (ctx, t, cellSize, palette, time) {
    if (!this.cells.length) return;
    var raw = this.pointsAt(t, cellSize);
    if (raw.length < 2) return;

    var body = palette.snakeBody || '#35bfa0';
    var light = palette.snakeLight || '#a8f4df';
    var dark = palette.snakeDark || '#0b5748';
    var outline = palette.snakeOutline || '#020b08';
    var accent = palette.snakeAccent || '#f2b544';

    // Ondulación orgánica: la cabeza queda estable, la cola se mueve más.
    var wobbled = raw.map(function (p, i) {
      var amp = Math.min(3, i * 0.48);
      return {
        x: p.x + Math.sin(time * 0.0042 + i * 0.82) * amp,
        y: p.y + Math.cos(time * 0.0037 + i * 0.76) * amp * 0.85
      };
    });
    var pts = smooth(wobbled, 2);
    var n = pts.length;

    // Ancho afilado hacia la cola.
    var widths = [];
    var normals = [];
    for (var i = 0; i < n; i++) {
      var a = pts[Math.max(0, i - 1)];
      var b = pts[Math.min(n - 1, i + 1)];
      var tx = b.x - a.x;
      var ty = b.y - a.y;
      var len = Math.sqrt(tx * tx + ty * ty) || 1;
      normals.push({ x: -ty / len, y: tx / len });
      var s = n === 1 ? 0 : i / (n - 1);
      var w = cellSize * (0.6 - 0.47 * Math.pow(s, 2.25));
      if (s < 0.1) w *= 0.94;
      widths.push(Math.max(cellSize * 0.055, w));
    }

    var cum = [0];
    for (var d = 1; d < n; d++) {
      cum.push(cum[d - 1] + Math.sqrt(Math.pow(pts[d].x - pts[d - 1].x, 2) + Math.pow(pts[d].y - pts[d - 1].y, 2)));
    }
    var total = cum[n - 1] || 1;

    function pointAt(dist) {
      var lo = 0;
      var hi = n - 1;
      while (lo < hi) {
        var mid = (lo + hi) >> 1;
        if (cum[mid] < dist) lo = mid + 1; else hi = mid;
      }
      var idx = Math.max(1, lo);
      var prev = idx - 1;
      var span = cum[idx] - cum[prev] || 1;
      var f = clamp((dist - cum[prev]) / span, 0, 1);
      var p = {
        x: lerp(pts[prev].x, pts[idx].x, f),
        y: lerp(pts[prev].y, pts[idx].y, f)
      };
      var w = lerp(widths[prev], widths[idx], f);
      var a2 = pts[Math.max(0, idx - 1)];
      var b2 = pts[Math.min(n - 1, idx + 1)];
      var t2x = b2.x - a2.x;
      var t2y = b2.y - a2.y;
      var t2l = Math.sqrt(t2x * t2x + t2y * t2y) || 1;
      return { p: p, w: w, tx: t2x / t2l, ty: t2y / t2l, nx: -t2y / t2l, ny: t2x / t2l };
    }

    function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

    // Construye una cinta desplazada hacia la luz para simular un tubo.
    function ribbon(factor, scale, ox, oy) {
      var left = [];
      var right = [];
      for (var k = 0; k < n; k++) {
        var hw = widths[k] * 0.5;
        var nm = normals[k];
        var dot = nm.x * LIGHT.x + nm.y * LIGHT.y;
        var cx = pts[k].x + nm.x * hw * factor * dot + (ox || 0);
        var cy = pts[k].y + nm.y * hw * factor * dot + (oy || 0);
        var w2 = hw * scale * (0.82 + 0.18 * Math.abs(dot));
        left.push({ x: cx + nm.x * w2, y: cy + nm.y * w2 });
        right.push({ x: cx - nm.x * w2, y: cy - nm.y * w2 });
      }
      ctx.beginPath();
      ctx.moveTo(left[0].x, left[0].y);
      for (var q = 1; q < n; q++) ctx.lineTo(left[q].x, left[q].y);
      for (var r = n - 1; r >= 0; r--) ctx.lineTo(right[r].x, right[r].y);
      ctx.closePath();
    }

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Sombra proyectada: dos pasadas para dar altura y difusión.
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, .22)';
    ribbon(0, 1.16, 3.5, 7.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, .3)';
    ribbon(0, 0.9, 2, 4.5);
    ctx.fill();
    ctx.restore();

    // 2. Aura luminosa multicapa.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var g = 0; g < 3; g++) {
      var gw = [1.85, 1.35, 0.9][g];
      var ga = [0.05, 0.08, 0.13][g];
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (var gi = 1; gi < n; gi++) ctx.lineTo(pts[gi].x, pts[gi].y);
      ctx.strokeStyle = hexA(g === 2 ? light : body, ga);
      ctx.lineWidth = cellSize * gw;
      ctx.stroke();
    }
    ctx.restore();

    // 3. Cuerpo: contorno, base oscura, volumen medio y cresta especular.
    ribbon(0, 1, 0, 0);
    ctx.fillStyle = outline;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = outline;
    ctx.stroke();

    ctx.fillStyle = dark;
    ribbon(0, 0.88, 0, 0);
    ctx.fill();

    ctx.fillStyle = body;
    ribbon(0.32, 0.7, 0, 0);
    ctx.fill();

    ctx.fillStyle = hexA(light, 0.82);
    ribbon(0.52, 0.4, 0, 0);
    ctx.fill();

    ctx.fillStyle = hexA('#ffffff', 0.42);
    ribbon(0.64, 0.12, 0, 0);
    ctx.fill();

    // 4. Escamas y marcas dorsales, recortadas al cuerpo.
    ribbon(0, 1, 0, 0);
    ctx.save();
    ctx.clip();
    var step = Math.max(5, cellSize * 0.34);
    for (var sd = step; sd < total - cellSize * 0.15; sd += step) {
      var info = pointAt(sd);
      var perpX = -info.ty;
      var perpY = info.tx;
      var ang = Math.atan2(info.ty, info.tx);
      for (var side2 = -1; side2 <= 1; side2 += 2) {
        var off = side2 * info.w * 0.27;
        var sx = info.p.x + perpX * off;
        var sy = info.p.y + perpY * off;
        ctx.beginPath();
        ctx.arc(sx, sy, info.w * 0.3, ang - 0.95, ang + 0.95);
        ctx.strokeStyle = Math.floor(sd / step) % 2 === 0 ? hexA(light, 0.22) : hexA(outline, 0.26);
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }

    // Marcas en forma de rombo sobre el lomo.
    for (var md = cellSize * 1.15; md < total - cellSize * 0.3; md += cellSize * 1.9) {
      var mi = pointAt(md);
      var ma = Math.atan2(mi.ty, mi.tx);
      ctx.save();
      ctx.translate(mi.p.x, mi.p.y);
      ctx.rotate(ma);
      var mr = Math.min(3.2, mi.w * 0.2);
      ctx.beginPath();
      ctx.moveTo(0, -mr);
      ctx.lineTo(mr * 1.7, 0);
      ctx.lineTo(0, mr);
      ctx.lineTo(-mr * 1.7, 0);
      ctx.closePath();
      ctx.strokeStyle = hexA(accent, 0.3);
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.fillStyle = hexA(accent, 0.1);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 5. Nodos de energía a lo largo del cuerpo.
    for (var nd = cellSize * 0.8; nd < total - cellSize * 0.2; nd += cellSize * 1.25) {
      var ni = pointAt(nd);
      var pulse = 0.4 + 0.45 * Math.sin(time * 0.005 - nd * 0.06);
      ctx.beginPath();
      ctx.arc(ni.p.x, ni.p.y, Math.max(1.1, ni.w * 0.1), 0, TAU);
      ctx.fillStyle = accent;
      ctx.globalAlpha = pulse;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 6. Pulso de luz que recorre el lomo.
    var pd = (time * 0.075) % total;
    var pi = pointAt(pd);
    var pg = ctx.createRadialGradient(pi.p.x, pi.p.y, 0, pi.p.x, pi.p.y, pi.w * 1.25);
    pg.addColorStop(0, hexA(light, 0.7));
    pg.addColorStop(0.35, hexA(accent, 0.3));
    pg.addColorStop(1, hexA(accent, 0));
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(pi.p.x, pi.p.y, pi.w * 1.25, 0, TAU);
    ctx.fill();

    // 7. Cola luminosa.
    var tail = pts[n - 1];
    var tg = ctx.createRadialGradient(tail.x, tail.y, 0, tail.x, tail.y, cellSize * 0.55);
    tg.addColorStop(0, hexA(light, 0.55));
    tg.addColorStop(0.45, hexA(accent, 0.2));
    tg.addColorStop(1, hexA(accent, 0));
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(tail.x, tail.y, cellSize * 0.55, 0, TAU);
    ctx.fill();

    // 8. Cabeza.
    var head = pts[0];
    var neck = pts[1] || head;
    var angle;
    if (Math.abs(head.x - neck.x) < 0.3 && Math.abs(head.y - neck.y) < 0.3) {
      angle = this.dir.angle;
    } else {
      angle = Math.atan2(head.y - neck.y, head.x - neck.x);
    }

    var hr = cellSize * 0.44;

    // Sombra alargada de la cabeza.
    ctx.save();
    ctx.globalAlpha = 0.36;
    ctx.fillStyle = '#000';
    ctx.translate(head.x + 3, head.y + 6);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, 0, hr * 1.25, hr * 0.62, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Halo de la cabeza.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var hg = ctx.createRadialGradient(head.x, head.y, 1, head.x, head.y, cellSize * 1.05);
    hg.addColorStop(0, hexA(light, 0.34));
    hg.addColorStop(0.45, hexA(body, 0.16));
    hg.addColorStop(1, hexA(body, 0));
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(head.x, head.y, cellSize * 1.05, 0, TAU);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(head.x, head.y);
    ctx.rotate(angle);

    // Lengua bífida: aparece a ráfagas.
    var flick = Math.max(0, Math.sin(time * 0.0045));
    flick = flick * flick * flick;
    if (flick > 0.03) {
      ctx.strokeStyle = '#ff7f6c';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hr * 1.15, 0);
      ctx.lineTo(hr * 1.46 + 5 * flick, 0);
      ctx.lineTo(hr * 1.74 + 9 * flick, -3.4);
      ctx.moveTo(hr * 1.46 + 5 * flick, 0);
      ctx.lineTo(hr * 1.74 + 9 * flick, 3.4);
      ctx.stroke();
    }

    // Cuello: funde el cuerpo con la cabeza y oculta la costura.
    var collar = ctx.createLinearGradient(-hr * 1.35, 0, hr * 0.15, 0);
    collar.addColorStop(0, dark);
    collar.addColorStop(0.55, body);
    collar.addColorStop(1, light);
    ctx.beginPath();
    ctx.ellipse(-hr * 0.75, 0, hr * 0.62, hr * 0.52, 0, 0, TAU);
    ctx.fillStyle = collar;
    ctx.fill();
    ctx.strokeStyle = hexA(outline, 0.6);
    ctx.lineWidth = 1;
    ctx.stroke();

    // Silueta alargada, con hocico y mandíbula.
    ctx.beginPath();
    ctx.moveTo(-hr * 1.05, 0);
    ctx.bezierCurveTo(-hr * 0.98, -hr * 0.55, -hr * 0.56, -hr * 0.68, -hr * 0.14, -hr * 0.6);
    ctx.bezierCurveTo(hr * 0.34, -hr * 0.55, hr * 0.96, -hr * 0.38, hr * 1.34, -hr * 0.12);
    ctx.quadraticCurveTo(hr * 1.48, 0, hr * 1.34, hr * 0.12);
    ctx.bezierCurveTo(hr * 0.96, hr * 0.38, hr * 0.34, hr * 0.55, -hr * 0.14, hr * 0.6);
    ctx.bezierCurveTo(-hr * 0.56, hr * 0.68, -hr * 0.98, hr * 0.55, -hr * 1.05, 0);
    ctx.closePath();
    var headGrad = ctx.createRadialGradient(-hr * 0.3, -hr * 0.42, 1, 0, 0, hr * 1.8);
    headGrad.addColorStop(0, light);
    headGrad.addColorStop(0.38, body);
    headGrad.addColorStop(1, dark);
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();

    // Reflejo superior y sombra de mandíbula, recortados a la cabeza.
    ctx.save();
    ctx.clip();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.ellipse(hr * 0.12, -hr * 0.52, hr * 0.72, hr * 0.15, -0.12, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = outline;
    ctx.beginPath();
    ctx.ellipse(0, hr * 0.52, hr * 0.9, hr * 0.18, 0.05, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Cresta media y placas del cráneo.
    ctx.strokeStyle = hexA(light, 0.24);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-hr * 0.78, 0);
    ctx.quadraticCurveTo(-hr * 0.1, -hr * 0.05, hr * 0.92, 0);
    ctx.stroke();

    // Mandíbula: líneas pegadas al borde, no una sonrisa.
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      ctx.moveTo(-hr * 0.1, side * hr * 0.58);
      ctx.quadraticCurveTo(hr * 0.3, side * hr * 0.55, hr * 0.62, side * hr * 0.32);
      ctx.strokeStyle = hexA(outline, 0.45);
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(hr * 0.1, side * hr * 0.66);
      ctx.quadraticCurveTo(hr * 0.62, side * hr * 0.5, hr * 1.12, side * hr * 0.2);
      ctx.strokeStyle = hexA(outline, 0.22);
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Placa de la mejilla iluminada.
      ctx.beginPath();
      ctx.moveTo(-hr * 0.04, side * hr * 0.46);
      ctx.quadraticCurveTo(hr * 0.22, side * hr * 0.44, hr * 0.44, side * hr * 0.28);
      ctx.strokeStyle = hexA(light, 0.2);
      ctx.lineWidth = 0.8;
      ctx.stroke();
    });

    // Ojos: cuenca oscura, iris ámbar grande y pupila vertical.
    [-1, 1].forEach(function (side) {
      var ex = hr * 0.34;
      var ey = side * hr * 0.38;
      var erx = hr * 0.27;
      var ery = hr * 0.17;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(side * 0.32);

      // Cuenca hundida.
      ctx.beginPath();
      ctx.ellipse(0, 0, erx * 1.28, ery * 1.35, 0, 0, TAU);
      var socket = ctx.createRadialGradient(0, 0, erx * 0.3, 0, 0, erx * 1.3);
      socket.addColorStop(0, hexA(outline, 0.55));
      socket.addColorStop(1, hexA(outline, 0));
      ctx.fillStyle = socket;
      ctx.fill();

      // Iris en forma de almendra.
      ctx.beginPath();
      ctx.moveTo(-erx, 0);
      ctx.quadraticCurveTo(0, -ery * 1.3, erx, 0);
      ctx.quadraticCurveTo(0, ery * 1.3, -erx, 0);
      ctx.closePath();
      var iris = ctx.createLinearGradient(0, -ery, 0, ery);
      iris.addColorStop(0, '#fff0b8');
      iris.addColorStop(0.45, accent);
      iris.addColorStop(1, '#75500f');
      ctx.fillStyle = iris;
      ctx.fill();
      ctx.strokeStyle = hexA(outline, 1);
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Pupila vertical con brillo.
      ctx.beginPath();
      ctx.ellipse(0, 0, hr * 0.052, hr * 0.15, 0, 0, TAU);
      ctx.fillStyle = '#050d0a';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-hr * 0.1, -hr * 0.055, hr * 0.06, hr * 0.045, -0.4, 0, TAU);
      ctx.fillStyle = 'rgba(255, 255, 255, .92)';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-hr * 0.02, hr * 0.08, hr * 0.035, hr * 0.02, 0.2, 0, TAU);
      ctx.fillStyle = 'rgba(255, 255, 255, .5)';
      ctx.fill();
      ctx.restore();
    });

    // Fosas nasales y placa del hocico largo.
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      ctx.ellipse(hr * 1.22, side * hr * 0.09, hr * 0.06, hr * 0.035, side * 0.25, 0, TAU);
      ctx.fillStyle = hexA(outline, 0.7);
      ctx.fill();
    });
    ctx.strokeStyle = hexA(light, 0.3);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(hr * 1.04, -hr * 0.23);
    ctx.quadraticCurveTo(hr * 1.26, 0, hr * 1.04, hr * 0.23);
    ctx.stroke();
    ctx.strokeStyle = hexA(outline, 0.24);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(hr * 0.8, 0);
    ctx.lineTo(hr * 1.3, 0);
    ctx.stroke();

    // Medallón de guía: pequeño rombo dorado en la nuca.
    var med = 0.6 + 0.4 * Math.sin(time * 0.004);
    var mx = -hr * 0.6;
    ctx.save();
    ctx.translate(mx, 0);
    ctx.beginPath();
    ctx.moveTo(0, -hr * 0.15);
    ctx.lineTo(hr * 0.12, 0);
    ctx.lineTo(0, hr * 0.15);
    ctx.lineTo(-hr * 0.12, 0);
    ctx.closePath();
    var mg = ctx.createLinearGradient(0, -hr * 0.15, 0, hr * 0.15);
    mg.addColorStop(0, '#ffe6a1');
    mg.addColorStop(0.5, accent);
    mg.addColorStop(1, '#7a4f0d');
    ctx.fillStyle = mg;
    ctx.fill();
    ctx.strokeStyle = hexA(outline, 0.55);
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -hr * 0.15);
    ctx.lineTo(0, hr * 0.15);
    ctx.strokeStyle = hexA('#fff6d0', 0.5);
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
    ctx.restore();
  };

  MuseoSnake.prototype.drawEyesOnly = function () {};
})(window);
