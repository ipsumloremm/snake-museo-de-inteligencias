/* Particulas de celebracion y golpes */
(function (window) {
  'use strict';

  var U = window.MuseoUtils;
  var TAU = U.TAU;
  var clamp = U.clamp;


  /* ---------------- Partículas ---------------- */

  function Particles(reduced) {
    this.list = [];
    this.reduced = !!reduced;
  }

  Particles.prototype.clear = function () { this.list = []; };

  Particles.prototype.burst = function (x, y, color, count, kind) {
    var n = this.reduced ? Math.ceil(count * 0.4) : count;
    n = Math.max(0, Math.min(n, 120 - this.list.length));
    for (var i = 0; i < n; i++) {
      var a = Math.random() * TAU;
      var sp = 0.8 + Math.random() * 2.6;
      this.list.push({
        x: x, y: y,
        vx: Math.cos(a) * sp * (this.reduced ? 0.4 : 1),
        vy: Math.sin(a) * sp - 0.7,
        gravity: 0.0018,
        life: 620 + Math.random() * 520,
        max: 1140,
        size: 2 + Math.random() * 4,
        color: color,
        rot: Math.random() * TAU,
        vr: (Math.random() - 0.5) * 0.012,
        kind: kind || 'dot'
      });
    }
  };

  Particles.prototype.confetti = function (colors) {
    var n = this.reduced ? 26 : 70;
    for (var i = 0; i < n; i++) {
      this.list.push({
        x: Math.random() * 720,
        y: -20 - Math.random() * 160,
        vx: (Math.random() - 0.5) * 0.14,
        vy: 0.08 + Math.random() * 0.16,
        gravity: 0.00035,
        life: 3600 + Math.random() * 1800,
        max: 5400,
        size: 3 + Math.random() * 5,
        color: colors[i % colors.length],
        rot: Math.random() * TAU,
        vr: (Math.random() - 0.5) * 0.012,
        kind: 'paper'
      });
    }
  };

  Particles.prototype.update = function (dt) {
    for (var i = this.list.length - 1; i >= 0; i--) {
      var p = this.list[i];
      p.life -= dt;
      if (p.life <= 0 || p.y > 780) {
        this.list.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt * 0.06;
      p.y += p.vy * dt * 0.06;
      p.vy += p.gravity * dt;
      p.rot += p.vr * dt;
    }
  };

  Particles.prototype.draw = function (ctx) {
    for (var i = 0; i < this.list.length; i++) {
      var p = this.list[i];
      var alpha = clamp(p.life / Math.min(p.max, 700), 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.kind === 'paper') {
        ctx.fillRect(-p.size, -p.size * 0.55, p.size * 2, p.size * 1.1);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  window.MuseoParticles = Particles;
})(window);
