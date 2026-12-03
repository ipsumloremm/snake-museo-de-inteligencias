/* Marcador y efectos en pantalla */
(function (window, document) {
  'use strict';

  var UI = window.MuseoUI;

  Object.assign(UI, {
    /* ---------------- HUD ---------------- */

    updateHUD: function (game) {
      if (!game || !game.level) return;
      var def = game.level.def;
      this.updatePower(game);

      var level = game.level;
      var extra = level.getExtra ? level.getExtra() : '';
      var info = level.getMiniInfo ? level.getMiniInfo() : null;
      var signature = [game.state, game.lives, game.score, game.levelIndex, game.nextText, extra,
        game.mythsDefeated, level.phase, game.stamps.length, JSON.stringify(info)].join('|');
      if (signature === this._lastHud) return;
      this._lastHud = signature;

      var hearts = '';
      for (var i = 0; i < 3; i++) {
        hearts += '<span class="life' + (i < game.lives ? '' : ' is-lost') + '" aria-hidden="true"></span>';
      }
      this.els.hudLives.innerHTML = hearts;
      this.els.hudLives.setAttribute('aria-label', game.lives + ' vidas de 3');
      var scoreChanged = this._lastScore !== undefined && this._lastScore !== game.score;
      this.els.hudScore.textContent = game.score;
      if (scoreChanged) {
        this.els.hudScore.classList.add('is-bumped');
        window.clearTimeout(this._scoreBumpTimer);
        this._scoreBumpTimer = window.setTimeout(function () {
          UI.els.hudScore.classList.remove('is-bumped');
        }, 260);
      }
      this._lastScore = game.score;
      if (this._lastLives !== undefined && game.lives < this._lastLives) {
        this.els.hudLives.classList.add('is-hit');
        window.clearTimeout(this._livesHitTimer);
        this._livesHitTimer = window.setTimeout(function () {
          UI.els.hudLives.classList.remove('is-hit');
        }, 420);
      }
      this._lastLives = game.lives;
      this.els.hudRoom.textContent = 'SALA ' + (game.levelIndex + 1) + '/6';
      this.els.hudTitle.textContent = (window.innerWidth < 560 || window.innerHeight < 560) ? def.navTitle : def.title;
      var nextChanged = this._lastNext !== undefined && this._lastNext !== game.nextText;
      this.els.hudNext.textContent = game.nextText || def.objective;
      if (nextChanged) {
        this.els.hudNext.classList.add('is-changed');
        window.clearTimeout(this._nextTimer);
        this._nextTimer = window.setTimeout(function () {
          UI.els.hudNext.classList.remove('is-changed');
        }, 340);
      }
      this._lastNext = game.nextText;

      this.els.hudExtra.textContent = extra || '';

      if (game.levelIndex === 5) {
        this.els.hudBoss.hidden = false;
        this.els.hudBossText.textContent = 'Mito ' + ((game.level.phase || 0) + 1) + '/4 · ' + game.mythsDefeated + '/4';
      } else {
        this.els.hudBoss.hidden = true;
      }

      this.els.btnPause.disabled = !(game.state === 'playing' || game.state === 'preview' || game.state === 'paused');
      this.els.btnRestart.disabled = !(game.state === 'playing' || game.state === 'preview' || game.state === 'paused' || game.state === 'dying');

      var sig = JSON.stringify({ l: game.levelIndex, n: game.nextText, e: extra, info: info, s: game.stamps.length });
      if (sig !== this._lastMini) {
        this._lastMini = sig;
        this.renderMini(game);
      }
    },

    updatePower: function (game) {
      var el = this.els.powerBadge;
      if (!el) return;
      if (!game.power || game.powerTimer <= 0) {
        el.hidden = true;
        return;
      }
      var seconds = Math.max(1, Math.ceil(game.powerTimer / 1000));
      var powerKey = game.power.id + seconds;
      if (!el.hidden && powerKey === this._lastPower) return;
      this._lastPower = powerKey;
      el.hidden = false;
      el.style.setProperty('--power-color', game.power.color);
      this.els.powerIcon.textContent = game.power.icon;
      this.els.powerName.textContent = game.power.name;
      this.els.powerTime.textContent = seconds + 's';
      var ratio = Math.max(0, Math.min(1, game.powerTimer / game.power.duration));
      this.els.powerProgress.style.transform = 'scaleX(' + ratio.toFixed(2) + ')';
      el.classList.toggle('is-compact', game.powerTimer < game.power.duration - 2600);
    },

    wordBurst: function (text, tone) {
      var el = this.els.wordBurst;
      if (!el) return;
      el.classList.remove('is-active', 'is-gold', 'is-teal', 'is-power');
      void el.offsetWidth;
      el.textContent = text;
      el.classList.add('is-active');
      if (tone) el.classList.add(tone);
      window.clearTimeout(this._wordBurstTimer);
      this._wordBurstTimer = window.setTimeout(function () {
        el.classList.remove('is-active');
      }, 1150);
    },

    showAscii: function (label) {
      if (!this.els.asciiBanner) return;
      this.els.asciiLabel.textContent = label || 'Visualización';
      document.body.classList.add('ascii-mode');
      this.els.asciiBanner.classList.remove('is-active');
      void this.els.asciiBanner.offsetWidth;
      this.els.asciiBanner.classList.add('is-active');
    },

    hideAscii: function () {
      document.body.classList.remove('ascii-mode');
      if (this.els.asciiBanner) this.els.asciiBanner.classList.remove('is-active');
    },

    /* ---------------- Feedback ---------------- */

    toast: function (text, tone) {
      var el = this.els.toastEl;
      if (!el) return;
      window.clearTimeout(this._toastTimer);
      el.textContent = text;
      el.className = 'board-toast is-visible' + (tone === 'bad' ? ' is-bad' : tone === 'good' ? ' is-good' : ' is-info');
      this._toastTimer = window.setTimeout(function () {
        el.classList.remove('is-visible');
      }, 3400);
    },

    flash: function (kind) {
      var el = this.els.flashEl;
      if (!el) return;
      el.classList.remove('flash-good', 'flash-hurt');
      void el.offsetWidth;
      el.classList.add(kind === 'hurt' ? 'flash-hurt' : 'flash-good');
      window.clearTimeout(this._flashTimer);
      this._flashTimer = window.setTimeout(function () {
        el.classList.remove('flash-good', 'flash-hurt');
      }, 480);
    },

    confetti: function () {
      var layer = this.els.confettiLayer;
      if (!layer) return;
      layer.innerHTML = '';
      var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var count = reduced ? 10 : 34;
      var colors = ['#d9a227', '#b8432f', '#2e7d78', '#f4e7c8', '#5d7c3f', '#5c4d8f'];
      for (var i = 0; i < count; i++) {
        var bit = document.createElement('span');
        bit.className = 'confetti-bit';
        bit.style.left = (Math.random() * 100) + '%';
        bit.style.setProperty('--bit-color', colors[i % colors.length]);
        bit.style.setProperty('--bit-delay', (Math.random() * 0.5) + 's');
        bit.style.setProperty('--bit-duration', (1.8 + Math.random() * 1.8) + 's');
        bit.style.setProperty('--bit-drift', (Math.random() * 180 - 90) + 'px');
        bit.style.setProperty('--bit-rotate', (Math.random() * 180) + 'deg');
        bit.style.width = (5 + Math.random() * 6) + 'px';
        bit.style.height = (8 + Math.random() * 8) + 'px';
        layer.appendChild(bit);
      }
      window.setTimeout(function () { layer.innerHTML = ''; }, 4200);
    },

    updateSound: function (sound) {
      var labels = document.querySelectorAll('[data-sound-label]');
      labels.forEach(function (label) {
        if (label.closest('.btn--sound')) {
          label.textContent = sound ? 'Silenciar sonido' : 'Activar sonido';
        } else {
          label.textContent = sound ? 'Sonido' : 'Mudo';
        }
      });
      var icons = document.querySelectorAll('[data-sound-icon]');
      icons.forEach(function (icon) { icon.textContent = sound ? '◌' : '×'; });
      if (this.els.btnSound) {
        this.els.btnSound.setAttribute('aria-label', sound ? 'Silenciar sonido' : 'Activar sonido');
        this.els.btnSound.setAttribute('aria-pressed', sound ? 'true' : 'false');
      }
    }
  });
})(window, document);
