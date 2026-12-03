/* Cambio de pantallas y menu */
(function (window, document) {
  'use strict';

  var UI = window.MuseoUI;
  var ROOM_DESCS = window.MuseoUIData.ROOM_DESCS;
  var MAP_ICONS = window.MuseoUIData.MAP_ICONS;

  Object.assign(UI, {
    /* ---------------- Pantallas ---------------- */

    showScreen: function (name) {
      var self = this;
      this.clearToast();
      Object.keys(this.screens).forEach(function (key) {
        self.screens[key].classList.toggle('is-active', key === name);
      });
      this.activeScreen = name;
      document.body.classList.toggle('menu-mode', name === 'menu');
      document.body.classList.toggle('modal-open', name !== 'menu');
      if (this.els.app) this.els.app.inert = true;
      var screen = this.screens[name];
      if (screen) {
        screen.scrollTop = 0;
        if (name !== 'menu' && name !== 'quiz') {
          var focusable = screen.querySelector('button:not([disabled]), [href], [tabindex]');
          if (focusable) {
            window.setTimeout(function () {
              try { focusable.focus({ preventScroll: true }); } catch (err) { focusable.focus(); }
            }, 60);
          }
        }
      }
    },

    hideScreens: function () {
      Object.keys(this.screens).forEach(function (key) {
        UI.screens[key].classList.remove('is-active');
      });
      this.activeScreen = null;
      document.body.classList.remove('modal-open');
      document.body.classList.remove('menu-mode');
      if (this.els.app) this.els.app.inert = false;
      this.clearToast();
    },

    clearToast: function () {
      if (!this.els.toastEl) return;
      window.clearTimeout(this._toastTimer);
      this.els.toastEl.classList.remove('is-visible');
    },

    setPlayMode: function (on) {
      document.body.classList.toggle('in-game', !!on);
      if (this.els.btnPause) this.els.btnPause.disabled = !on;
      if (this.els.btnRestart) this.els.btnRestart.disabled = !on;
    },

    showMenu: function (info) {
      this.currentInfo = info;
      this.renderMap(info);
      this.updateSound(this.game.sound);

      if (info.hasProgress) {
        this.els.btnContinue.hidden = false;
        var label = info.completed ? 'Volver al Guardián' : 'Continuar · Sala ' + (info.unlocked + 1);
        this.els.btnContinue.textContent = label;
        this.els.menuProgress.innerHTML = 'Visita guardada · <strong>' + info.stamps.length + '/6</strong> sellos · ' + info.score + ' puntos';
        this.els.menuScore.textContent = 'Récord personal · ' + info.best + ' pts';
      } else {
        this.els.btnContinue.hidden = true;
        this.els.menuProgress.textContent = 'Tres vidas por sala · el progreso se guarda en el navegador';
        this.els.menuScore.textContent = '';
      }

      this.showScreen('menu');
      this.setPlayMode(false);
    },

    requestNewGame: function () {
      if (this.currentInfo && this.currentInfo.hasProgress) {
        this.showConfirmNewGame();
      } else {
        this.game.newGame();
      }
    },

    showConfirmNewGame: function () {
      var self = this;
      this._confirmYes = function () {
        self.hideScreens();
        self.game.newGame();
      };
      this.els.screenConfirm.innerHTML =
        '<span class="tape tape--top" aria-hidden="true"></span>' +
        '<div class="modal-kicker">Antes de entrar</div>' +
        '<h2 class="modal-title">¿Empezar de cero?</h2>' +
        '<p class="confirm-text">Ya hay un recorrido guardado con <strong>' + (this.currentInfo.stamps.length) + ' sellos</strong> y <strong>' + this.currentInfo.score + ' puntos</strong>. Si empiezas de nuevo, el museo volverá a la Sala 1 y se borrarán los sellos de esta partida.</p>' +
        '<p class="confirm-text">Tu récord personal se conserva.</p>' +
        '<div class="modal-actions">' +
        '<button class="btn btn--primary" type="button" data-action="confirm-yes">Sí, empezar de nuevo</button>' +
        '<button class="btn btn--ghost" type="button" data-action="confirm-no">Cancelar</button>' +
        '</div>';
      this.showScreen('confirm');
    },

    showCredits: function (returnTo) {
      this.infoReturn = returnTo || 'menu';
      this.showScreen('credits');
    },

    infoBack: function () {
      if (this.infoReturn === 'pause' && this.game.state === 'paused') {
        this.showPause(this.game);
      } else {
        this.showMenu(this.game.progressInfo());
      }
    },

    /* ---------------- Menú / plano ---------------- */

    renderMap: function (info) {
      var self = this;
      var touchDevice = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      this.els.museumMap.innerHTML = this.game.defs.map(function (def, i) {
        var done = info.stamps.indexOf(i) !== -1;
        var locked = i > info.unlocked;
        var isBoss = i === 5;
        var status = done ? 'Sellada' : locked ? 'Bloqueada' : 'Abierta';
        var cls = 'map-room' + (isBoss ? ' is-boss' : '') + (done ? ' is-done' : '') + (locked ? ' is-locked' : ' is-open');
        var tag = touchDevice ? 'div' : 'button';
        var attributes = touchDevice
          ? ' role="group" aria-label="Sala ' + (i + 1) + ': ' + status + ' · ' + def.title + '"'
          : ' type="button" data-room="' + i + '" ' + (locked ? 'disabled aria-disabled="true"' : '') + ' aria-label="' + (locked ? 'Sala bloqueada: ' : 'Entrar en ') + def.title + '"';
        return '<' + tag + ' class="' + cls + '"' + attributes + '>' +
          '<span class="mr-icon" aria-hidden="true">' + (locked ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="6" y="10" width="12" height="9" rx="1.5"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></svg>' : MAP_ICONS[i]) + '</span>' +
          '<span class="mr-no">SALA ' + (i + 1) + '</span>' +
          '<span class="mr-name">' + def.navTitle + '</span>' +
          '<span class="mr-desc">' + ROOM_DESCS[i] + '</span>' +
          '<span class="mr-status">' + status + '</span>' +
          '</' + tag + '>';
      }).join('');
    }
  });
})(window, document);
