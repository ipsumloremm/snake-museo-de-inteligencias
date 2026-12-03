/* Teclado, toques y botones */
(function (window, document) {
  'use strict';

  var UI = window.MuseoUI;

  Object.assign(UI, {
    /* ---------------- Eventos ---------------- */

    bindEvents: function () {
      var self = this;
      var activePointer = null;
      var draggedClick = null;

      // Un arrastre sobre un botón (por ejemplo, al intentar seleccionar su
      // texto) no debe convertirse en un clic que avance una pantalla o sala.
      document.addEventListener('pointerdown', function (e) {
        self.game.userGesture();
        activePointer = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          target: e.target,
          moved: false
        };
        draggedClick = null;
      }, { passive: true, capture: true });

      document.addEventListener('pointermove', function (e) {
        if (!activePointer || activePointer.id !== e.pointerId) return;
        if (Math.max(Math.abs(e.clientX - activePointer.x), Math.abs(e.clientY - activePointer.y)) > 12) {
          activePointer.moved = true;
        }
      }, { passive: true, capture: true });

      document.addEventListener('pointerup', function (e) {
        if (!activePointer || activePointer.id !== e.pointerId) return;
        if (activePointer.moved) draggedClick = { target: activePointer.target, time: Date.now() };
        activePointer = null;
      }, true);

      document.addEventListener('pointercancel', function () {
        activePointer = null;
        draggedClick = null;
      }, true);

      document.addEventListener('click', function (e) {
        if (!draggedClick || e.detail === 0) return;
        var gesture = draggedClick;
        draggedClick = null;
        if (Date.now() - gesture.time > 800) return;

        var target = e.target && e.target.nodeType === 1 ? e.target : e.target.parentElement;
        var actionEl = target && target.closest('button, [data-action], [data-room]');
        var startTarget = gesture.target;
        if (!actionEl || !startTarget || startTarget.nodeType !== 1) return;
        if (startTarget !== actionEl && !actionEl.contains(startTarget) && !startTarget.contains(actionEl)) return;

        e.preventDefault();
        e.stopImmediatePropagation();
      }, true);

      document.addEventListener('click', function (e) {
        var target = e.target && e.target.nodeType === 1 ? e.target : e.target.parentElement;
        if (!target) return;
        var actionEl = target.closest('[data-action]');
        if (actionEl) {
          e.preventDefault();
          window.MuseoAudio.ensure();
          window.MuseoAudio.click();
          self.handleAction(actionEl.getAttribute('data-action'), actionEl);
          return;
        }

        var roomEl = target.closest('[data-room]');
        if (roomEl && !roomEl.disabled) {
          e.preventDefault();
          window.MuseoAudio.ensure();
          window.MuseoAudio.click();
          self.game.startRoom(Number(roomEl.getAttribute('data-room')));
          return;
        }

      });

      this.els.brandHome.addEventListener('click', function () {
        window.MuseoAudio.click();
        if (self.game.state !== 'menu') self.game.quitToMenu();
      });

      this.els.btnSound.addEventListener('click', function () {
        window.MuseoAudio.click();
        self.game.toggleSound();
      });

      this.els.btnPause.addEventListener('click', function () {
        window.MuseoAudio.click();
        self.game.togglePause();
      });

      this.els.btnRestart.addEventListener('click', function () {
        window.MuseoAudio.click();
        if (['playing', 'preview', 'paused', 'dying'].indexOf(self.game.state) !== -1) {
          self.game.restartRoom();
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var key = (e.key || '').toLowerCase();
        var state = self.game.state;

        if (key === 'p' || key === 'escape') {
          if (state === 'playing' || state === 'preview' || state === 'paused') {
            e.preventDefault();
            self.game.togglePause();
          }
          return;
        }

        if (key === 'm') {
          self.game.toggleSound();
          return;
        }

        if (state !== 'playing' && state !== 'preview') return;
        var dir = null;
        if (key === 'arrowup' || key === 'w') dir = 'up';
        else if (key === 'arrowdown' || key === 's') dir = 'down';
        else if (key === 'arrowleft' || key === 'a') dir = 'left';
        else if (key === 'arrowright' || key === 'd') dir = 'right';
        if (dir) {
          e.preventDefault();
          self.game.handleDirection(dir);
        }
      });

      // La cruceta solo gira al completar un toque limpio, no al empezar un arrastre.
      var touchControls = document.getElementById('touchControls');
      var pressedDirection = null;
      touchControls.addEventListener('pointerdown', function (e) {
        var dirEl = e.target.closest('[data-dir]');
        if (!dirEl) return;
        e.preventDefault();
        pressedDirection = {
          id: e.pointerId,
          element: dirEl,
          direction: dirEl.getAttribute('data-dir'),
          x: e.clientX,
          y: e.clientY
        };
      });
      touchControls.addEventListener('pointerup', function (e) {
        if (!pressedDirection || pressedDirection.id !== e.pointerId) return;
        var press = pressedDirection;
        pressedDirection = null;
        var moved = Math.max(Math.abs(e.clientX - press.x), Math.abs(e.clientY - press.y));
        var releaseTarget = document.elementFromPoint(e.clientX, e.clientY);
        var releaseDir = releaseTarget && releaseTarget.closest('[data-dir]');
        if (moved <= 12 && releaseDir === press.element) self.game.handleDirection(press.direction);
      });
      touchControls.addEventListener('pointercancel', function () { pressedDirection = null; });
      document.addEventListener('pointerup', function (e) {
        if (pressedDirection && pressedDirection.id === e.pointerId) pressedDirection = null;
      });
      document.addEventListener('pointercancel', function (e) {
        if (pressedDirection && pressedDirection.id === e.pointerId) pressedDirection = null;
      });
      // Teclado sobre la cruceta (Enter / Espacio).
      document.getElementById('touchControls').addEventListener('click', function (e) {
        var dirEl = e.target.closest('[data-dir]');
        if (dirEl && e.detail === 0) self.game.handleDirection(dirEl.getAttribute('data-dir'));
      });

      // Gestos sobre el tablero: el giro ocurre mientras el dedo se mueve.
      var start = null;
      var canvas = this.els.canvas;

      canvas.addEventListener('pointerdown', function (e) {
        start = { x: e.clientX, y: e.clientY, id: e.pointerId };
        if (canvas.setPointerCapture) {
          try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* sin soporte */ }
        }
      });

      canvas.addEventListener('pointermove', function (e) {
        if (!start || start.id !== e.pointerId) return;
        var dx = e.clientX - start.x;
        var dy = e.clientY - start.y;
        // Exige un deslizamiento claro para que un toque accidental no gire la serpiente.
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 32) return;
        if (Math.abs(dx) > Math.abs(dy)) self.game.handleDirection(dx > 0 ? 'right' : 'left');
        else self.game.handleDirection(dy > 0 ? 'down' : 'up');
        // El mismo gesto permite encadenar un segundo giro.
        start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      }, { passive: true });

      function endSwipe() { start = null; }
      canvas.addEventListener('pointerup', endSwipe);
      canvas.addEventListener('pointercancel', endSwipe);

      document.addEventListener('visibilitychange', function () {
        if (document.hidden && (self.game.state === 'playing' || self.game.state === 'preview')) {
          self.game.pause();
        }
      });

      window.addEventListener('resize', function () {
        if (self.game.state !== 'menu') self.updateHUD(self.game);
      });

      window.addEventListener('pagehide', function () {
        self.game.save();
      });
    },

    handleAction: function (action, el) {
      var game = this.game;
      switch (action) {
        case 'menu-play':
          // La primera visita empieza aprendiendo.
          if (!game.tutorialDone && !(this.currentInfo && this.currentInfo.hasProgress)) game.startTutorial();
          else this.requestNewGame();
          break;
        case 'menu-continue':
          game.continueGame();
          break;
        case 'tutorial':
          game.startTutorial();
          break;
        case 'tutorial-skip':
          // Saltar tambien cuenta: no se vuelve a imponer.
          game.endTutorial();
          game.tutorialDone = true;
          game.save();
          if (game.progressInfo().hasProgress) game.quitToMenu();
          else game.newGame();
          break;
        case 'tutorial-play':
          game.newGame();
          break;
        case 'quality':
          window.MuseoQuality.cycle();
          game.setupCanvas();
          break;
        case 'menu-credits':
          this.showCredits('menu');
          break;
        case 'sound':
          game.toggleSound();
          break;
        case 'pause':
          game.togglePause();
          break;
        case 'restart':
          if (['playing', 'preview', 'paused', 'dying'].indexOf(game.state) !== -1) game.restartRoom();
          break;
        case 'info-back':
          this.infoBack();
          break;
        case 'brief-start':
          if (this._briefStart) this._briefStart();
          break;
        case 'brief-exit':
          game.quitToMenu();
          break;
        case 'myth-start':
          if (this._mythStart) this._mythStart();
          break;
        case 'just-next':
          if (this._justNext) this._justNext();
          break;
        case 'quiz-answer':
          this.answerQuiz(Number(el.getAttribute('data-index')));
          break;
        case 'quiz-continue':
          this.continueQuiz();
          break;
        case 'complete-next':
          if (this._completeNext) this._completeNext();
          break;
        case 'gameover-retry':
          game.retryAfterGameOver();
          break;
        case 'gameover-menu':
          game.quitToMenu();
          break;
        case 'victory-again':
          game.newGame();
          break;
        case 'victory-menu':
          game.quitToMenu();
          break;
        case 'pause-resume':
          game.resume();
          break;
        case 'pause-restart':
          game.restartRoom();
          break;
        case 'pause-menu':
          game.quitToMenu();
          break;
        case 'confirm-yes':
          if (this._confirmYes) this._confirmYes();
          break;
        case 'confirm-no':
          this.showMenu(game.progressInfo());
          break;
        default:
          break;
      }
    }
  });
})(window, document);
